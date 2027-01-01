// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import { announce, bindDrag, isRTL } from "@ui-sdk/core"
import {
  addDays,
  addMonths,
  daysBetween,
  firstDayOfWeek,
  formatDate,
  formatDateRange,
  startOfMonth,
  startOfWeek,
  todayDate,
  weekday
} from "@ui-sdk/core/date"
import { createTooltipController } from "@ui-sdk/solid/tooltip"
import * as WaterfallPrimitive from "@ui-sdk/solid/waterfall"
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  omit,
  onCleanup,
  onFlush,
  onSettled,
  Show,
  useContext,
  type Accessor
} from "solid-js"

import { cn } from "~/lib/utils"
import { useIsMobile } from "~/registry/hooks/use-mobile"
import { useRangeDrag, type Range } from "~/registry/lib/range-drag"
import { Button } from "~/registry/ui/button"
import { ToggleGroup, ToggleGroupItem } from "~/registry/ui/toggle-group"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/registry/ui/tooltip"

type GanttScale = "day" | "week" | "month" | "quarter" | "year"

type GanttTask = {
  id: string
  title: string
  /** The first day, like "2026-12-29". A task without dates has no bar. */
  start?: string
  /** The day after the last one. A milestone ends on the day it starts. */
  end?: string
  /** The dates it was planned for, like `start` and `end`. */
  baselineStart?: string
  baselineEnd?: string
  /**
   * How much is done, from 0 to 100. A task with parts defaults to theirs, where
   * longer ones count more.
   */
  progress?: number
  /** Any CSS color. Defaults to the primary color. */
  color?: string
  /** Keeps the task from being moved and resized. */
  disabled?: boolean
  /** The ids of the tasks that this one waits for. */
  dependencies?: string[]
  /** Its parts. They set the dates of the task. */
  children?: GanttTask[]
  /** Shows its parts as bars in its own row, like the bookings of a room. */
  inline?: boolean
}

type GanttChange = {
  /** The task that changed, as it is now. */
  task: GanttTask
  /** `"schedule"` gives dates to a task that had none. */
  action: "move" | "resize" | "schedule"
}

type GanttColumn<T extends GanttTask = GanttTask> = {
  id: string
  header: string
  /** Any CSS length. Defaults to `6rem`. */
  width?: string
  /** What it shows for a task. */
  cell: (task: T) => JSX.Element
}

type Dates = { start: string; end: string }

/** Parts to show, so an empty list is none. */
const partsOf = ({ children }: GanttTask) =>
  children?.length ? children : undefined

/** The parts that have rows of their own. */
const rowsOf = (task: GanttTask) => (task.inline ? undefined : partsOf(task))
/** The parts that are bars in the row of a task. */
const inlineOf = (task: GanttTask) =>
  (task.inline && partsOf(task)?.filter((part) => datesOf(part))) || []

/** The bars in a cell by their start. */
const barsIn = (cell: Element) => {
  const isBack = isRTL(cell)
  const startOf = ({ offsetLeft, offsetWidth }: HTMLElement) =>
    isBack ? -(offsetLeft + offsetWidth) : offsetLeft
  return [...cell.querySelectorAll("button")].sort(
    (a, b) => startOf(a) - startOf(b)
  )
}

const datesOf = (task: GanttTask): Dates | undefined => {
  const { start, end } = task
  if (!partsOf(task))
    return start && end ? { start, end: end < start ? start : end } : undefined
  const parts = task.children!.flatMap((child) => datesOf(child) ?? [])
  if (parts.length === 0) return undefined
  return {
    start: parts.map(({ start }) => start).reduce((a, b) => (b < a ? b : a)),
    end: parts.map(({ end }) => end).reduce((a, b) => (b > a ? b : a))
  }
}

const baselineOf = ({ baselineStart, baselineEnd }: GanttTask) =>
  baselineStart && baselineEnd && baselineEnd >= baselineStart
    ? { start: baselineStart, end: baselineEnd }
    : undefined

const progressOf = (task: GanttTask): number | undefined => {
  const parts = partsOf(task)
  if (task.progress !== undefined || !parts) return task.progress
  let [done, days, isKnown] = [0, 0, false]
  for (const part of parts) {
    const [progress, dates] = [progressOf(part), datesOf(part)]
    if (!dates) continue
    // A milestone counts as a day.
    const length = Math.max(daysBetween(dates.start, dates.end), 1)
    done += (progress ?? 0) * length
    days += length
    isKnown ||= progress !== undefined
  }
  return isKnown ? Math.round(done / days) : undefined
}

const isMilestone = (task: GanttTask) => {
  const dates = datesOf(task)
  return !partsOf(task) && dates !== undefined && dates.start === dates.end
}

const flatten = (tasks: GanttTask[]): GanttTask[] =>
  tasks.flatMap((task) => [task, ...flatten(task.children ?? [])])

const replaceTask = (tasks: GanttTask[], next: GanttTask): GanttTask[] =>
  tasks.map((task) => {
    if (task.id === next.id) return next
    if (!task.children) return task
    // Tasks that stay the same keep their identity, so their rows do too.
    const children = replaceTask(task.children, next)
    const isSame = children.every(
      (part, index) => part === task.children![index]
    )
    return isSame ? task : { ...task, children }
  })

/** The edges of a bar as it is drawn, in rem from the start of the plan. */
const edgesOf = (
  task: GanttTask,
  { start, end }: Range,
  dayWidth: number
): Range => {
  // The diamond of a milestone is in the middle of its day.
  const middle = (start + 0.5) * dayWidth
  return isMilestone(task)
    ? { start: middle - 0.625, end: middle + 0.625 }
    : {
        start: start * dayWidth,
        end: Math.max(end * dayWidth, start * dayWidth + MIN_BAR)
      }
}

/** Puts the bars that share a row below each other where they overlap. */
const packLanes = (bars: (Range & { id: string })[]) => {
  const ends: number[] = []
  const lanes = new Map<string, number>()
  for (const { id, start, end } of bars.toSorted((a, b) => a.start - b.start)) {
    const free = ends.findIndex((last) => last <= start)
    const lane = free < 0 ? ends.length : free
    ends[lane] = end
    lanes.set(id, lane)
  }
  return { lanes, count: Math.max(ends.length, 1) }
}

const toItems = (tasks: GanttTask[]): WaterfallPrimitive.WaterfallData =>
  tasks.map((task) => ({
    value: task.id,
    label: task.title,
    start: 0,
    duration: 0,
    ...(rowsOf(task) && { children: toItems(rowsOf(task)!) })
  }))

type Unit = GanttScale

/** `width` is that of a day in rem, and `days` is the least that shows. */
const scales: Record<
  GanttScale,
  {
    width: number
    days: number
    unit: Unit
    label?: Intl.DateTimeFormatOptions
    group?: Unit
    groupLabel?: Intl.DateTimeFormatOptions
    title: Intl.DateTimeFormatOptions
  }
> = {
  day: {
    width: 2.25,
    days: 56,
    unit: "day",
    label: { day: "numeric" },
    group: "month",
    groupLabel: { month: "long", year: "numeric" },
    title: { month: "long", year: "numeric" }
  },
  week: {
    width: 0.75,
    days: 182,
    unit: "week",
    label: { day: "numeric", month: "short" },
    group: "month",
    groupLabel: { month: "long", year: "numeric" },
    title: { month: "long", year: "numeric" }
  },
  month: {
    width: 0.1875,
    days: 730,
    unit: "month",
    label: { month: "short" },
    group: "year",
    groupLabel: { year: "numeric" },
    title: { month: "long", year: "numeric" }
  },
  quarter: {
    width: 0.05,
    days: 1460,
    unit: "quarter",
    group: "year",
    groupLabel: { year: "numeric" },
    title: { year: "numeric" }
  },
  year: {
    width: 0.0125,
    days: 5475,
    unit: "year",
    label: { year: "numeric" },
    title: { year: "numeric" }
  }
}

const quarterOf = (day: string) => Math.ceil(Number(day.slice(5, 7)) / 3)

const unitStart = (unit: Unit, day: string, weekStartsOn: number) =>
  ({
    day,
    week: startOfWeek(day, weekStartsOn),
    month: startOfMonth(day),
    quarter: `${day.slice(0, 4)}-${String(quarterOf(day) * 3 - 2).padStart(2, "0")}-01`,
    year: `${day.slice(0, 4)}-01-01`
  })[unit]

const nextUnit = (unit: Unit, day: string) =>
  ({
    day: addDays(day, 1),
    week: addDays(day, 7),
    month: addMonths(day, 1),
    quarter: addMonths(day, 3),
    year: addMonths(day, 12)
  })[unit]

/** The units of a stretch of days, cut at its ends. */
const toUnits = (unit: Unit, { start, end }: Dates, weekStartsOn: number) => {
  const units: Dates[] = []
  let day = unitStart(unit, start, weekStartsOn)
  while (day < end) {
    const next = nextUnit(unit, day)
    units.push({
      start: day < start ? start : day,
      end: next < end ? next : end
    })
    day = next
  }
  return units
}

// The ISO number of a week, which is that of its Thursday.
const weekNumber = (first: string) => {
  const thursday = addDays(first, (11 - weekday(first)) % 7)
  return (
    Math.floor(daysBetween(`${thursday.slice(0, 4)}-01-01`, thursday) / 7) + 1
  )
}

const defaultLabels = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  scale: "Scale",
  day: "Day",
  week: "Week",
  month: "Month",
  quarter: "Quarter",
  year: "Year",
  quarterNumber: (number: number) => `Q${number}`,
  plan: "Plan",
  task: "Task",
  timeline: "Timeline",
  done: "done",
  planned: "planned",
  noTasks: "No tasks",
  refused: "Not possible here",
  edit: "Enter goes to the bar to change its dates.",
  schedule: "Enter gives it dates.",
  bars: (count: number) => (count === 1 ? "1 bar" : `${count} bars`),
  enter: "Enter goes to the bars, and up and down from one to another.",
  create: "Enter adds a bar.",
  resizeNames: "Width of the names",
  instructions:
    "Left and right arrow keys move, with Shift they resize. Escape goes back to the plan."
}
type GanttLabels = typeof defaultLabels

type GanttContextValue = {
  tasks: Accessor<GanttTask[]>
  scale: Accessor<GanttScale>
  setScale: (scale: GanttScale) => void
  collapsed: Accessor<string[]>
  setCollapsed: (ids: string[]) => void
  /** The stretch of days that the timeline runs. */
  plan: Accessor<Dates>
  weekStartsOn: Accessor<number>
  locale: Accessor<string>
  labels: Accessor<GanttLabels>
  /** Today, once the page runs in a browser. */
  today: Accessor<string | undefined>
  /** The first and the last day in view, once the page runs in a browser. */
  shown: Accessor<Dates | undefined>
  /** The months or years of those days. */
  title: Accessor<string | undefined>
  setShown: (days: Dates) => void
  isOffDay: Accessor<((day: string) => boolean) | undefined>
  weekNumbers: Accessor<boolean>
  change: Accessor<
    ((tasks: GanttTask[], details: GanttChange) => void) | undefined
  >
  canChange: (change: GanttChange) => boolean
  open: Accessor<((task: GanttTask) => void) | undefined>
  create: Accessor<((dates: Dates, task: GanttTask) => void) | undefined>
  /** Scrolls the timeline to a day, or by as much as shows. The content sets it. */
  timeline: { show?: (day: string) => void; step?: (by: 1 | -1) => void }
}
const GanttContext = createContext<GanttContextValue>()

type GanttProps<T extends GanttTask> = Omit<ComponentProps<"div">, "class"> & {
  class?: string
  tasks: T[]
  /** Runs when a task is moved, resized or gets dates. Without it, they stay. */
  onTasksChange?: (tasks: T[], details: GanttChange & { task: T }) => void
  /** Whether a change can happen. It also runs while a task is dragged. */
  canChange?: (details: GanttChange & { task: T }) => boolean
  onTaskClick?: (task: T) => void
  /** Runs when people draw a bar on the row of a task with `inline`. */
  onCreate?: (dates: { start: string; end: string }, task: T) => void
  scale?: GanttScale
  defaultScale?: GanttScale
  onScaleChange?: (scale: GanttScale) => void
  /** The ids of the tasks whose parts are hidden. */
  collapsed?: string[]
  defaultCollapsed?: string[]
  onCollapsedChange?: (collapsed: string[]) => void
  /** Marks days without work in the scales of days and weeks. */
  isOffDay?: (day: string) => boolean
  /** Shows the numbers of the weeks in the scale of weeks. */
  weekNumbers?: boolean
  /** The language of dates. */
  locale?: string
  /** 0 is Sunday. Defaults to the first day of the week in the locale. */
  weekStartsOn?: number
  labels?: Partial<GanttLabels>
}

const Gantt = <T extends GanttTask>(props: GanttProps<T>) => {
  const others = omit(
    props,
    "canChange",
    "class",
    "collapsed",
    "defaultCollapsed",
    "defaultScale",
    "isOffDay",
    "labels",
    "locale",
    "onCollapsedChange",
    "onScaleChange",
    "onCreate",
    "onTaskClick",
    "onTasksChange",
    "scale",
    "tasks",
    "weekNumbers",
    "weekStartsOn"
  )
  const [scale, setScale] = createSignal<GanttScale>(
    () => props.scale ?? props.defaultScale ?? "week"
  )
  const [collapsed, setCollapsed] = createSignal<string[]>(
    () => props.collapsed ?? props.defaultCollapsed ?? []
  )
  const [today, setToday] = createSignal<string>()
  const [shown, setShown] = createSignal<Dates | undefined>(undefined, {
    equals: (a, b) => a?.start === b?.start && a?.end === b?.end
  })
  onSettled(() => {
    setToday(todayDate())
  })

  const locale = () => props.locale ?? "en-US"
  const title = () => {
    const days = shown()
    const options = scales[scale()].title
    return days && formatDateRange(days.start, days.end, locale(), options)
  }
  const weekStartsOn = () => props.weekStartsOn ?? firstDayOfWeek(locale())
  const labels = createMemo(() => ({ ...defaultLabels, ...props.labels }))
  // Leaves a unit free on both sides, so tasks can move out of the plan.
  const plan = createMemo(() => {
    const { unit, days, width } = scales[scale()]
    const tasks = flatten(props.tasks)
    const planned = tasks.flatMap((task) => {
      const baseline = baselineOf(task)
      return baseline ? { id: "", title: "", ...baseline } : []
    })
    const all = datesOf({
      id: "",
      title: "",
      children: [...props.tasks, ...planned]
    })
    const free = unit === "day" ? "week" : unit
    const first = unitStart(
      free,
      all?.start ?? today() ?? "2000-01-01",
      weekStartsOn()
    )
    const last = unitStart(free, all?.end ?? first, weekStartsOn())
    const start = unitStart(free, addDays(first, -1), weekStartsOn())
    // The title beside the last bar needs room too.
    const longest = Math.max(0, ...tasks.map(({ title }) => title.length))
    const room = Math.ceil((longest * 0.5 + 2) / width)
    const ends = [
      nextUnit(free, nextUnit(free, last)),
      addDays(start, days),
      addDays(all?.end ?? start, room)
    ]
    return { start, end: ends.reduce((a, b) => (b > a ? b : a)) }
  })
  const context: GanttContextValue = {
    tasks: () => props.tasks,
    scale,
    setScale(next) {
      if (props.scale === undefined) setScale(next)
      props.onScaleChange?.(next)
    },
    collapsed,
    setCollapsed(next) {
      if (props.collapsed === undefined) setCollapsed(next)
      props.onCollapsedChange?.(next)
    },
    plan,
    weekStartsOn,
    locale,
    labels,
    today,
    shown,
    title,
    setShown: (days) => setShown(days),
    isOffDay: () => props.isOffDay,
    weekNumbers: () => props.weekNumbers ?? false,
    change: () =>
      props.onTasksChange as ReturnType<GanttContextValue["change"]>,
    canChange: (change) =>
      props.canChange?.(change as Parameters<typeof props.canChange>[0]) ??
      true,
    open: () => props.onTaskClick as ReturnType<GanttContextValue["open"]>,
    create: () => props.onCreate as ReturnType<GanttContextValue["create"]>,
    timeline: {}
  }

  return (
    <GanttContext value={context}>
      <div
        data-slot="gantt"
        {...others}
        class={cn("cn-gantt flex min-h-0 min-w-0 flex-col", props.class)}
      />
    </GanttContext>
  )
}

const ROW = 2.25
// The shortest bar, so people still see it and can press it.
const MIN_BAR = 0.25
const track = "timeline"

type GanttContentProps<T extends GanttTask> = Omit<
  ComponentProps<"div">,
  "children" | "class"
> & {
  class?: string
  /** What the first column shows for a task. Defaults to its title. */
  children?: (task: T) => JSX.Element
  /** More columns after the first one, on screens with room for them. */
  columns?: GanttColumn<T>[]
  /** What the bar of a task shows. Defaults to its title. */
  bar?: (task: T) => JSX.Element
}

/** The tasks and their bars on the timeline. */
const GanttContent = <T extends GanttTask>(props: GanttContentProps<T>) => {
  const gantt = useContext(GanttContext)
  const others = omit(props, "bar", "children", "class", "columns")
  let scroller!: HTMLDivElement
  let timeline!: HTMLDivElement
  let pane!: HTMLDivElement
  let names!: HTMLDivElement
  // Hidden cells would stop the arrow keys, so small screens leave them out.
  const isMobile = useIsMobile()
  const columns = () => ((!isMobile() && props.columns) || []) as GanttColumn[]
  const [namesWidth, setNamesWidth] = createSignal<number>()
  const [namesRange, setNamesRange] = createSignal<{
    now: number
    most: number
  }>()
  const measureNames = () => {
    const now = names.offsetWidth
    const others = pane.offsetWidth - now
    // Some of the timeline always shows.
    const most = Math.max(scroller.clientWidth - others - 128, namesLeast)
    setNamesRange({ now, most })
  }

  const start = () => gantt.plan().start
  const days = () => daysBetween(start(), gantt.plan().end)
  const width = () => `${days() * scales[gantt.scale()].width}rem`
  const percent = (count: number) => `${(count / days()) * 100}%`
  const at = (day: string) => percent(daysBetween(start(), day))
  const cells = createMemo(() => {
    const { unit } = scales[gantt.scale()]
    return toUnits(unit, gantt.plan(), gantt.weekStartsOn())
  })
  const groups = createMemo(() => {
    const { group } = scales[gantt.scale()]
    return group ? toUnits(group, gantt.plan(), gantt.weekStartsOn()) : []
  })
  const cellLabel = (day: string) => {
    const { label } = scales[gantt.scale()]
    return label
      ? formatDate(day, gantt.locale(), label)
      : gantt.labels().quarterNumber(quarterOf(day))
  }
  // Days off that follow each other are one stripe.
  const offDays = createMemo(() => {
    const isOffDay = gantt.isOffDay()
    if (!isOffDay || !["day", "week"].includes(gantt.scale())) return []
    const stripes: Dates[] = []
    for (const day of toUnits("day", gantt.plan(), 0)) {
      if (!isOffDay(day.start)) continue
      const last = stripes.at(-1)
      if (last?.end === day.start) last.end = day.end
      else stripes.push(day)
    }
    return stripes
  })

  const saved = createMemo(
    () => new Map(flatten(gantt.tasks()).map((task) => [task.id, task]))
  )
  const isLocked = (task: GanttTask) =>
    !gantt.change() || task.disabled === true
  // As long as a cell of the scale, like from one day of a month to the next.
  const sizeAt = (day: number) => {
    const from = addDays(start(), day)
    return daysBetween(from, nextUnit(scales[gantt.scale()].unit, from))
  }
  const canSchedule = (task: GanttTask) =>
    !task.inline && !isLocked(task) && !partsOf(task) && !datesOf(task)
  const canCreate = (task: GanttTask) =>
    task.inline === true && !task.disabled && gantt.create() !== undefined
  const formatDates = (dates: Dates) => {
    const last = addDays(dates.end, -1)
    return last > dates.start
      ? formatDateRange(dates.start, last, gantt.locale())
      : formatDate(dates.start, gantt.locale())
  }
  const describe = (task: GanttTask) => {
    const [dates, baseline] = [datesOf(task), baselineOf(task)]
    const progress = progressOf(task)
    return [
      task.title,
      ...(dates ? [formatDates(dates)] : []),
      ...(task.inline ? [gantt.labels().bars(inlineOf(task).length)] : []),
      ...(baseline
        ? [`${gantt.labels().planned} ${formatDates(baseline)}`]
        : []),
      ...(dates && progress !== undefined
        ? [`${progress}% ${gantt.labels().done}`]
        : [])
    ].join(", ")
  }
  // One tooltip for every bar. It holds the id of a task.
  const tooltip = createTooltipController<string>()
  const [hovered, setHovered] = createSignal<string>()
  const tip = () => {
    const task = tasks().get(hovered() ?? "")
    return task && describe(task)
  }

  const toRange = ({ start: from, end }: Dates) => ({
    start: daysBetween(start(), from),
    end: daysBetween(start(), end)
  })
  const place = (task: GanttTask, range: Range): GanttTask => ({
    ...task,
    start: addDays(start(), range.start),
    end: addDays(start(), range.end)
  })
  const drag = useRangeDrag({
    axis: "x",
    tracks: () => [track],
    length: days,
    step: () => 1,
    // A click gives a task a day, a week or whatever a cell shows.
    size: sizeAt,
    range(id) {
      const task = saved().get(id)
      const dates = task && datesOf(task)
      return dates && toRange(dates)
    },
    isLocked: (id) => isLocked(saved().get(id)!),
    // A milestone has no length to change.
    canResize: (id) => !isMilestone(saved().get(id)!),
    onChange(id, range, action) {
      if (action === "delete") return
      const task = place(saved().get(id)!, range)
      gantt.change()?.(replaceTask(gantt.tasks(), task), { task, action })
    },
    isAllowed(id, range, action) {
      const task = saved().get(id)
      if (!task || action === "delete") return false
      if (task.inline && action === "draw") return true
      return gantt.canChange({
        task: place(task, range),
        action: action === "draw" ? "schedule" : action
      })
    },
    onDraw(id) {
      const task = saved().get(id)
      if (!task) return undefined
      if (canCreate(task)) return (range) => create(id, range)
      return canSchedule(task) ? (range) => schedule(id, range) : undefined
    },
    inset(el) {
      if (el !== scroller) return undefined
      const width = pane.offsetWidth
      return isRTL(el) ? { right: width } : { left: width }
    },
    message(id) {
      const task = saved().get(id)
      return task ? describe(task) : ""
    },
    refusal: () => gantt.labels().refused
  })
  const create = (id: string, { start: from, end }: Range) =>
    gantt.create()?.(
      { start: addDays(start(), from), end: addDays(start(), end) },
      saved().get(id)!
    )
  const schedule = (id: string, range: Range) => {
    const task = place(saved().get(id)!, range)
    gantt.change()?.(replaceTask(gantt.tasks(), task), {
      task,
      action: "schedule"
    })
  }
  const trackProps = drag.track(track)
  createEffect(
    () => Boolean(drag.draft()),
    (isDragged) => {
      if (isDragged) tooltip.close()
    }
  )
  // The tasks as they look while one is dragged, so its parent follows.
  const tasks = createMemo(() => {
    const draft = drag.draft()
    const moved = draft && saved().get(draft.id)
    // What people draw in a row with bars is no task yet.
    if (!moved || (moved.inline && draft.action === "draw")) return saved()
    const next = replaceTask(gantt.tasks(), place(moved, draft))
    return new Map(flatten(next).map((task) => [task.id, task]))
  })

  const items = createMemo(() => toItems(gantt.tasks()))
  const hasParts = () => gantt.tasks().some(rowsOf)
  const expanded = createMemo(() =>
    [...saved().values()]
      .filter((task) => rowsOf(task) && !gantt.collapsed().includes(task.id))
      .map(({ id }) => id)
  )
  const rows = createMemo(() =>
    WaterfallPrimitive.visibleWaterfallRows(items(), expanded())
  )
  // Where each task starts from the top, and how high its row is, in lanes.
  const layout = createMemo(() => {
    const [tops, heights] = [
      new Map<string, number>(),
      new Map<string, number>()
    ]
    const dayWidth = scales[gantt.scale()].width
    let top = 0
    for (const { item } of rows()) {
      const task = tasks().get(item.value)!
      const { lanes, count } = packLanes(
        inlineOf(task).map((part) => ({
          id: part.id,
          ...edgesOf(part, toRange(datesOf(part)!), dayWidth)
        }))
      )
      tops.set(item.value, top)
      heights.set(item.value, count)
      for (const [id, lane] of lanes) tops.set(id, top + lane)
      top += count
    }
    return { tops, heights, height: top }
  })

  // The first day that shows. It stays when the scale or the plan changes, and
  // while the Gantt is hidden, like in a tab, where the timeline has no width.
  let first = 0
  const daysInView = () =>
    (Math.max(scroller.clientWidth - pane.offsetWidth, 0) /
      (timeline.offsetWidth || Infinity)) *
    days()
  const look = () => {
    if (!timeline.offsetWidth) return
    // Browsers round where they scroll to.
    const from = Math.floor(first + 0.1)
    const to = Math.min(Math.ceil(first + daysInView()), days())
    gantt.setShown({
      start: addDays(start(), from),
      end: addDays(start(), Math.max(to, from + 1) - 1)
    })
  }
  const remember = () => {
    if (timeline.offsetWidth)
      first = (Math.abs(scroller.scrollLeft) / timeline.offsetWidth) * days()
    look()
  }
  const restore = (count: number) => {
    const left = (first / count) * timeline.offsetWidth
    scroller.scrollLeft = isRTL(scroller) ? -left : left
    remember()
  }
  // Gives a task dates in view: today, if it shows, or the nearest that it can have.
  const scheduleInView = (id: string) => {
    const [now, shown] = [daysBetween(start(), todayDate()), daysInView()]
    const isShown = now >= first && now < first + shown
    const from = isShown ? now : Math.ceil(first + shown / 3)
    if (canCreate(saved().get(id)!))
      return create(id, { start: from, end: from + sizeAt(from) })
    const inView = Array.from(
      { length: Math.floor(shown) },
      (_, index) => Math.ceil(first) + index
    )
    // The days before it come last, from the latest.
    const before = inView.filter((day) => day < from).reverse()
    for (const day of [...inView.filter((day) => day >= from), ...before]) {
      const range = { start: day, end: day + sizeAt(day) }
      const task = place(saved().get(id)!, range)
      if (gantt.canChange({ task, action: "schedule" }))
        return schedule(id, range)
    }
    announce(gantt.labels().refused)
  }
  createEffect(
    () => ({ start: start(), days: days(), scale: gantt.scale() }),
    (now, before) => {
      if (!before) return
      first += daysBetween(now.start, before.start)
      restore(now.days)
    }
  )
  onSettled(() => {
    gantt.timeline.show = (day) => {
      first = Math.max(daysBetween(start(), day) - daysInView() / 3, 0)
      restore(days())
    }
    gantt.timeline.step = (by) => {
      first = Math.max(first + by * daysInView(), 0)
      restore(days())
    }
    const today = todayDate()
    if (today >= start() && today < gantt.plan().end) gantt.timeline.show(today)

    let isHidden = !timeline.offsetWidth
    const observer = new ResizeObserver(() => {
      const wasHidden = isHidden
      isHidden = !timeline.offsetWidth
      if (wasHidden && !isHidden) restore(days())
      look()
      measureNames()
    })
    observer.observe(timeline)
    observer.observe(scroller)
    observer.observe(pane)
    return () => observer.disconnect()
  })

  return (
    <div
      data-slot="gantt-content"
      {...others}
      ref={scroller}
      onScroll={remember}
      class={cn(
        "cn-gantt-content min-h-0 flex-1 overflow-auto border bg-background [--gantt-names:min(12rem,35vw)]",
        props.class
      )}
    >
      <Tooltip
        controller={tooltip}
        onPayloadChange={(id) => setHovered(id as string)}
      >
        <WaterfallPrimitive.Waterfall
          aria-label={gantt.labels().plan}
          items={items()}
          locale={gantt.locale()}
          getBarLabel={({ value }) => describe(tasks().get(value)!)}
          expanded={expanded()}
          onExpandedChange={(next) =>
            gantt.setCollapsed(
              [...saved().values()]
                .filter((task) => rowsOf(task) && !next.includes(task.id))
                .map(({ id }) => id)
            )
          }
          value={null}
          onValueChange={(id, details) => {
            // A row opens its task and never stays selected.
            details.cancel()
            gantt.open()?.(saved().get(id!)!)
          }}
          style={{
            "--gantt-columns": `calc(0rem ${columns()
              .map((column) => `+ ${column.width ?? "6rem"}`)
              .join(" ")})`,
            "--gantt-names":
              namesWidth() &&
              `${Math.min(namesWidth()!, namesRange()?.most ?? Infinity)}px`
          }}
          class="relative w-max min-w-full select-none [--gantt-pane:var(--gantt-names)] md:[--gantt-pane:calc(var(--gantt-names)+var(--gantt-columns))]"
        >
          <WaterfallPrimitive.WaterfallHeaderRow class="cn-gantt-header-row sticky top-0 z-40 flex border-b bg-background">
            <div
              ref={pane}
              role="none"
              class="sticky start-0 z-10 flex w-(--gantt-pane) shrink-0 border-e bg-background font-medium"
            >
              <WaterfallPrimitive.WaterfallColumnHeader
                ref={names}
                aria-label={gantt.labels().task}
                class="cn-gantt-name relative flex w-(--gantt-names) shrink-0 items-end pb-1"
              >
                {gantt.labels().task}
                <NamesHandle
                  range={namesRange()}
                  width={namesWidth()}
                  onWidthChange={(width) => setNamesWidth(width)}
                />
              </WaterfallPrimitive.WaterfallColumnHeader>
              <For each={columns()} keyed={(column) => column.id}>
                {(column) => (
                  <WaterfallPrimitive.WaterfallColumnHeader
                    class="cn-gantt-name flex shrink-0 items-end pb-1 max-md:hidden"
                    style={{ width: column().width ?? "6rem" }}
                  >
                    <span class="truncate">{column().header}</span>
                  </WaterfallPrimitive.WaterfallColumnHeader>
                )}
              </For>
            </div>
            <WaterfallPrimitive.WaterfallColumnHeader
              aria-label={gantt.labels().timeline}
              class="relative h-12 shrink-0"
              style={{ width: width() }}
            >
              <For each={groups()} keyed={(unit) => unit.start}>
                {(unit) => (
                  <span
                    aria-hidden="true"
                    class="absolute top-0 h-6 border-s"
                    style={{
                      "inset-inline-start": at(unit().start),
                      width: percent(daysBetween(unit().start, unit().end))
                    }}
                  >
                    <span class="sticky start-(--gantt-pane) inline-block max-w-full truncate px-2 leading-6 font-medium">
                      {formatDate(
                        unit().start,
                        gantt.locale(),
                        scales[gantt.scale()].groupLabel
                      )}
                    </span>
                  </span>
                )}
              </For>
              <For each={cells()} keyed={(unit) => unit.start}>
                {(unit) => (
                  <span
                    aria-hidden="true"
                    class="absolute bottom-0 h-6 truncate text-center leading-6 text-muted-foreground tabular-nums"
                    style={{
                      "inset-inline-start": at(unit().start),
                      width: percent(daysBetween(unit().start, unit().end))
                    }}
                  >
                    <Show
                      when={gantt.weekNumbers() && gantt.scale() === "week"}
                    >
                      <span class="me-1.5 opacity-60">
                        {weekNumber(unit().start)}
                      </span>
                    </Show>
                    {cellLabel(unit().start)}
                  </span>
                )}
              </For>
            </WaterfallPrimitive.WaterfallColumnHeader>
          </WaterfallPrimitive.WaterfallHeaderRow>
          <div
            ref={(el) => {
              timeline = el
              trackProps.ref(el)
            }}
            aria-hidden="true"
            class="pointer-events-none absolute start-(--gantt-pane) top-12 bottom-0"
            style={{ width: width() }}
          >
            <For each={offDays()} keyed={(stripe) => stripe.start}>
              {(stripe) => (
                <span
                  data-slot="gantt-off-days"
                  class="absolute inset-y-0 bg-muted/60"
                  style={{
                    "inset-inline-start": at(stripe().start),
                    width: percent(daysBetween(stripe().start, stripe().end))
                  }}
                />
              )}
            </For>
            <For each={cells()} keyed={(unit) => unit.start}>
              {(unit) => (
                <span
                  class="absolute inset-y-0 border-s border-border/50"
                  style={{ "inset-inline-start": at(unit().start) }}
                />
              )}
            </For>
            <Show
              when={
                gantt.today() !== undefined &&
                gantt.today()! >= start() &&
                gantt.today()! < gantt.plan().end
              }
            >
              <span
                class="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-destructive rtl:translate-x-1/2 forced-colors:bg-[CanvasText]"
                style={{
                  "inset-inline-start": percent(
                    daysBetween(start(), gantt.today()!) + 0.5
                  )
                }}
              />
            </Show>
            <Dependencies
              tasks={tasks()}
              layout={layout()}
              days={days()}
              toRange={toRange}
            />
          </div>
          <For each={rows()} keyed={(row) => row.item.value}>
            {(row) => {
              const id = createMemo(() => row().item.value)
              const task = createMemo(() => tasks().get(id())!)
              // Its name waits for the drop, so your own content stays as it is.
              const named = createMemo(() => saved().get(id())!)
              const dates = () => datesOf(task())
              const isEmpty = () => canSchedule(named()) || canCreate(named())
              const bars = () => (task().inline ? inlineOf(task()) : [task()])
              const canEnter = () =>
                task().inline
                  ? bars().some((bar) => !partsOf(bar))
                  : dates() !== undefined &&
                    !isLocked(task()) &&
                    !partsOf(task())
              // A drag changes the layout, but few rows and lanes with it.
              const height = createMemo(() => layout().heights.get(id()) ?? 1)
              const laneOf = (bar: string) =>
                (layout().tops.get(bar) ?? 0) - (layout().tops.get(id()) ?? 0)
              const drawn = () => {
                const draft = drag.draft()
                return task().inline && draft?.id === id() ? draft : undefined
              }
              // These hold a press, so they stay while the task itself changes.
              const area = createMemo(() => drag.area(track, id()))
              return (
                <WaterfallPrimitive.WaterfallRow
                  value={row().item.value}
                  class="group/row relative flex outline-none after:pointer-events-none after:absolute after:inset-0 after:z-30 after:ring-ring after:ring-inset focus-visible:after:ring-2"
                  style={{
                    height: `${height() * ROW}rem`
                  }}
                >
                  <div
                    role="none"
                    class="sticky start-0 z-20 flex w-(--gantt-pane) shrink-0 border-e bg-background"
                  >
                    <WaterfallPrimitive.WaterfallRowHeader class="cn-gantt-name flex w-(--gantt-names) shrink-0 items-center gap-1 border-b outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                      <Show when={hasParts()}>
                        <WaterfallPrimitive.WaterfallIndicator class="ms-[calc((var(--waterfall-level)-1)*1rem)] flex size-5 shrink-0 items-center justify-center text-muted-foreground not-data-branch:invisible data-expanded:[&_svg]:rotate-90 rtl:data-expanded:[&_svg]:-rotate-90">
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                            class="size-4 transition-transform rtl:-scale-x-100"
                          >
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </WaterfallPrimitive.WaterfallIndicator>
                      </Show>
                      {props.children?.(named() as T) ?? (
                        <span class="truncate">{named().title}</span>
                      )}
                    </WaterfallPrimitive.WaterfallRowHeader>
                    <For each={columns()} keyed={(column) => column.id}>
                      {(column) => (
                        <WaterfallPrimitive.WaterfallCell
                          class="cn-gantt-name flex shrink-0 items-center border-b outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset max-md:hidden"
                          style={{ width: column().width ?? "6rem" }}
                        >
                          <span class="min-w-0 truncate">
                            {column().cell(named())}
                          </span>
                        </WaterfallPrimitive.WaterfallCell>
                      )}
                    </For>
                  </div>
                  <WaterfallPrimitive.WaterfallBar
                    {...area()}
                    aria-description={
                      canEnter()
                        ? gantt.labels()[task().inline ? "enter" : "edit"]
                        : isEmpty()
                          ? gantt.labels()[
                              task().inline ? "create" : "schedule"
                            ]
                          : undefined
                    }
                    onClick={(event) => {
                      if (!isEmpty()) return
                      event.stopPropagation()
                      area().onClick(event)
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return
                      if (!canEnter() && !isEmpty()) return
                      event.preventDefault()
                      event.stopPropagation()
                      const cell = event.currentTarget
                      if (!canEnter()) scheduleInView(id())
                      // The bar is there once the app has given the task dates.
                      onFlush(() => barsIn(cell)[0]?.focus())
                    }}
                    data-empty={isEmpty() ? "" : undefined}
                    class="relative shrink-0 overflow-x-clip border-b outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-empty:cursor-cell"
                    style={{ width: width() }}
                  >
                    <For each={bars()} keyed={(bar) => bar.id}>
                      {(bar) => {
                        const lane = createMemo(() => laneOf(bar().id))
                        return (
                          // It is as wide as the plan, so the bars below stay in reach.
                          <div
                            class="pointer-events-none absolute inset-x-0"
                            style={{
                              top: `${lane() * ROW}rem`,
                              height: `${ROW}rem`
                            }}
                          >
                            <Show when={baselineOf(bar())}>
                              {(planned) => (
                                <span
                                  data-slot="gantt-baseline"
                                  class="absolute bottom-0.5 h-1 rounded-full bg-muted-foreground/50"
                                  style={{
                                    "inset-inline-start": at(planned().start),
                                    width: `max(${percent(daysBetween(planned().start, planned().end))}, ${percent(1)}, ${MIN_BAR}rem)`
                                  }}
                                />
                              )}
                            </Show>
                            <Show when={datesOf(bar())}>
                              {(shown) => (
                                <GanttBar
                                  task={bar()}
                                  content={
                                    props.bar as GanttBarContent | undefined
                                  }
                                  dates={formatDates(shown())}
                                  days={daysBetween(shown().start, shown().end)}
                                  isInline={task().inline === true}
                                  isLocked={isLocked(bar())}
                                  label={describe(bar())}
                                  start={at(shown().start)}
                                  width={percent(
                                    daysBetween(shown().start, shown().end)
                                  )}
                                  day={percent(1)}
                                  drag={drag}
                                />
                              )}
                            </Show>
                          </div>
                        )
                      }}
                    </For>
                    <Show when={drawn()}>
                      {(draft) => (
                        <span
                          data-slot="gantt-draft"
                          class="cn-gantt-bar pointer-events-none absolute inset-y-1 z-10 bg-primary/20 ring-1 ring-primary"
                          style={{
                            "inset-inline-start": percent(draft().start),
                            width: percent(draft().end - draft().start)
                          }}
                        />
                      )}
                    </Show>
                  </WaterfallPrimitive.WaterfallBar>
                </WaterfallPrimitive.WaterfallRow>
              )
            }}
          </For>
        </WaterfallPrimitive.Waterfall>
        <Show when={rows().length === 0}>
          <p class="sticky start-0 p-8 text-center text-sm text-muted-foreground">
            {gantt.labels().noTasks}
          </p>
        </Show>
        <TooltipContent>{tip()}</TooltipContent>
      </Tooltip>
    </div>
  )
}

const namesLeast = 96
/** Changes how wide the first column is, in pixels. */
const NamesHandle = (props: {
  range: { now: number; most: number } | undefined
  width: number | undefined
  onWidthChange: (width: number | undefined) => void
}) => {
  const gantt = useContext(GanttContext)
  let handle!: HTMLDivElement
  let stop: (() => void) | undefined
  onCleanup(() => stop?.())
  const measure = () => handle.parentElement!.offsetWidth
  const change = (width: number) => {
    const most = props.range?.most ?? namesLeast
    props.onWidthChange(Math.round(Math.min(Math.max(width, namesLeast), most)))
  }
  return (
    <div
      ref={handle}
      role="separator"
      tabindex="0"
      data-slot="gantt-names-handle"
      aria-label={gantt.labels().resizeNames}
      aria-orientation="vertical"
      aria-valuenow={props.range?.now}
      aria-valuemin={namesLeast}
      aria-valuemax={props.range?.most}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        const [from, before] = [measure(), props.width]
        const sign = isRTL(handle) ? -1 : 1
        stop?.()
        stop = bindDrag(handle, event, {
          cancelOnEscape: true,
          onMove: ({ x }) => change(from + (x - event.clientX) * sign),
          onEnd: (_event, isCanceled) => {
            if (isCanceled) props.onWidthChange(before)
          }
        })
      }}
      onDblClick={() => props.onWidthChange(undefined)}
      onKeyDown={(event) => {
        const by = { ArrowLeft: -16, ArrowRight: 16 }[event.key]
        if (!by) return
        event.preventDefault()
        event.stopPropagation()
        change(measure() + (isRTL(handle) ? -by : by))
      }}
      class="absolute inset-y-0 -end-1 z-10 w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-0 after:start-1/2 after:w-0.5 after:-translate-x-1/2 hover:after:bg-ring focus-visible:after:bg-ring rtl:after:translate-x-1/2"
    />
  )
}

type GanttBarContent = (task: GanttTask) => JSX.Element

const GanttBar = (props: {
  task: GanttTask
  content: GanttBarContent | undefined
  label: string
  dates: string
  /** How many days it's long. */
  days: number
  /** Whether other bars share its row, so there's no room beside it. */
  isInline: boolean
  isLocked: boolean
  start: string
  width: string
  /** How wide a day is. */
  day: string
  drag: ReturnType<typeof useRangeDrag>
}) => {
  const gantt = useContext(GanttContext)
  const cellOf = (bar: Element) => bar.closest<HTMLElement>("[role=gridcell]")!
  const color = () => ({
    "--gantt-color": props.task.color
  })
  // Its props hold a press, so they stay while the task itself changes.
  const id = createMemo(() => props.task.id)
  const item = createMemo(() => props.drag.item(id(), track))
  const draft = createMemo(() => {
    const draft = props.drag.draft()
    return draft?.id === id() ? draft : undefined
  })
  const width = () =>
    isMilestone(props.task) ? props.day : `max(${props.width}, ${MIN_BAR}rem)`
  const done = () => `${progressOf(props.task) ?? 0}%`
  const variance = () => {
    const [dates, baseline] = [datesOf(props.task), baselineOf(props.task)]
    if (!dates || !baseline) return undefined
    if (dates.end === baseline.end) return "on-time"
    return dates.end > baseline.end ? "late" : "early"
  }
  // A letter is about 0.4rem wide. A text that doesn't fit goes beside the bar.
  const fits = (text: string) =>
    !isMilestone(props.task) &&
    text.length * 0.4 + 1 <= props.days * scales[gantt.scale()].width
  const isOutside = () =>
    !props.isInline &&
    (isMilestone(props.task) || (!props.content && !fits(props.task.title)))
  const areDatesOutside = () => !fits(`${props.task.title}    ${props.dates}`)
  const draftDates = () => (
    <span class="inline-block rounded-md bg-foreground px-1.5 py-0.5 font-normal text-background tabular-nums">
      {props.dates}
    </span>
  )
  return (
    <Show
      when={!partsOf(props.task)}
      fallback={
        <span
          data-slot="gantt-summary"
          class="absolute top-1/2 h-2 min-w-2 -translate-y-1/2 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--gantt-color)_30%,var(--background))] [--gantt-color:var(--primary)] forced-colors:outline"
          style={{
            ...color(),
            "inset-inline-start": props.start,
            // One with nothing but a milestone has no length of its own.
            width: `max(${props.width}, ${props.day})`
          }}
        >
          <span
            class="block h-full bg-(--gantt-color) forced-colors:bg-[CanvasText]"
            style={{ width: done() }}
          />
        </span>
      }
    >
      <TooltipTrigger
        payload={id()}
        // The cell around it is a stop for the arrow keys, and Enter goes in.
        tabindex={-1}
        // The tooltip only repeats its name, so it isn't its description too.
        render={(part) => (
          <button
            {...part}
            data-slot="gantt-bar"
            aria-describedby={undefined}
          />
        )}
        data-variance={variance()}
        data-baseline={baselineOf(props.task) ? "" : undefined}
        data-milestone={isMilestone(props.task) ? "" : undefined}
        data-action={draft()?.action}
        data-refused={draft()?.isRefused ? "" : undefined}
        aria-label={props.label}
        aria-description={
          props.isLocked ? undefined : gantt.labels().instructions
        }
        {...item()}
        onClick={(event) => {
          event.stopPropagation()
          // Without dates to change, the arrow keys go on through the plan.
          if (props.isLocked) cellOf(event.currentTarget).focus()
          gantt.open()?.(props.task)
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") cellOf(event.currentTarget).focus()
          else if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
            const bar = event.currentTarget
            item().onKeyDown(event)
            onFlush(() =>
              bar.scrollIntoView({ block: "nearest", inline: "nearest" })
            )
          } else if (["ArrowUp", "ArrowDown"].includes(event.key)) {
            // They go to the other bars of its row.
            const all = barsIn(cellOf(event.currentTarget))
            const by = event.key === "ArrowUp" ? -1 : 1
            const next = all[all.indexOf(event.currentTarget) + by]
            if (!next) return
            event.preventDefault()
            next.focus()
          } else if (event.key !== "Enter" && event.key !== " ") return
          event.stopPropagation()
        }}
        style={{
          ...color(),
          "inset-inline-start": props.start,
          width: width()
        }}
        class="cn-gantt-bar group/bar pointer-events-auto absolute inset-y-1 flex scroll-ms-[calc(var(--gantt-pane)+1rem)] items-center overflow-clip bg-[color-mix(in_oklab,var(--gantt-color)_25%,var(--background))] text-start outline-none [--gantt-color:var(--primary)] focus-visible:ring-2 focus-visible:ring-ring data-action:z-10 data-baseline:bottom-2 data-milestone:justify-center data-milestone:overflow-visible data-milestone:bg-transparent data-refused:cursor-not-allowed data-refused:opacity-60 data-refused:ring-destructive data-refused:not-data-milestone:ring-2 data-[action=move]:shadow-lg forced-colors:not-data-milestone:border"
      >
        <Show
          when={!isMilestone(props.task)}
          fallback={
            <span class="size-3.5 shrink-0 rotate-45 rounded-[2px] bg-(--gantt-color) group-data-refused/bar:ring-2 group-data-refused/bar:ring-destructive forced-colors:bg-[CanvasText]" />
          }
        >
          <span
            class="absolute inset-y-0 start-0 bg-[color-mix(in_oklab,var(--gantt-color)_35%,transparent)] forced-colors:bg-[Highlight]"
            style={{ width: done() }}
          />
          <Show when={!isOutside()}>
            <span class="sticky start-(--gantt-pane) truncate px-2 font-medium">
              {props.content?.(props.task) ?? props.task.title}
              <Show when={draft() && !areDatesOutside()}>
                <span class="ms-2">{draftDates()}</span>
              </Show>
            </span>
          </Show>
          <Show when={!props.isLocked}>
            <span
              data-range-edge="start"
              class="absolute inset-y-0 start-0 w-1.5 max-w-1/4 cursor-ew-resize pointer-coarse:w-3"
            />
            <span
              data-range-edge="end"
              class="absolute inset-y-0 end-0 w-1.5 max-w-1/4 cursor-ew-resize pointer-coarse:w-3"
            />
          </Show>
        </Show>
      </TooltipTrigger>
      <Show when={isOutside() || (draft() && areDatesOutside())}>
        <span
          aria-hidden="true"
          data-slot="gantt-bar-label"
          class="pointer-events-none absolute inset-y-1 z-10 ms-1 flex items-center gap-1 text-xs whitespace-nowrap data-milestone:ms-2.5"
          data-milestone={isMilestone(props.task) ? "" : undefined}
          style={{
            "inset-inline-start": `calc(${props.start} + ${width()})`
          }}
        >
          <Show when={isOutside()}>
            <span class="rounded-sm bg-background/80 px-1 font-medium">
              {props.task.title}
            </span>
          </Show>
          <Show when={draft() && areDatesOutside()}>{draftDates()}</Show>
        </span>
      </Show>
    </Show>
  )
}

/** Arrows from the end of a task to the start of those that wait for it. */
const Dependencies = (props: {
  tasks: Map<string, GanttTask>
  /** Where the tasks that show start from the top, in rows. */
  layout: { tops: Map<string, number>; height: number }
  days: number
  toRange: (dates: Dates) => Range
}) => {
  const gantt = useContext(GanttContext)
  // In pixels at the default text size. The view box scales them.
  const row = ROW * 16
  const day = () => scales[gantt.scale()].width * 16
  const boxOf = (id: string) => {
    const index = props.layout.tops.get(id)
    const task = props.tasks.get(id)
    const dates = task && datesOf(task)
    if (index === undefined || !dates) return undefined
    const { width } = scales[gantt.scale()]
    const { start, end } = edgesOf(task, props.toRange(dates), width)
    return {
      from: start * 16,
      to: end * 16,
      y: (index + 0.5) * row,
      top: index * row
    }
  }
  const lines = () =>
    [...props.tasks.values()].flatMap(({ id, dependencies = [] }) =>
      dependencies.flatMap((other) => {
        const [a, b] = [boxOf(other), boxOf(id)]
        if (!a || !b) return []
        const turn =
          b.from - a.to >= 16
            ? `H${b.from - 8}`
            : `h8V${b.y > a.y ? b.top : b.top + row}H${b.from - 8}`
        return `M${a.to} ${a.y}${turn}V${b.y}h7m-4-4l4 4l-4 4`
      })
    )
  return (
    <svg
      aria-hidden="true"
      data-slot="gantt-dependencies"
      width="100%"
      viewBox={`0 0 ${props.days * day()} ${Math.max(props.layout.height, 1) * row}`}
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linejoin="round"
      class="absolute inset-x-0 top-0 text-muted-foreground rtl:-scale-x-100"
    >
      <path d={lines().join("")} />
    </svg>
  )
}

const GanttHeader = (props: ComponentProps<"div"> & { class?: string }) => (
  <div
    data-slot="gantt-header"
    {...props}
    class={cn("cn-gantt-header flex flex-wrap items-center", props.class)}
  />
)

/** Tells screen readers what shows after a button scrolled the timeline. */
const announceTitle = (gantt: GanttContextValue) => {
  onFlush(() => announce(gantt.title() ?? ""))
}

/** Scrolls to today. */
const GanttToday = (props: ComponentProps<typeof Button>) => {
  const gantt = useContext(GanttContext)
  return (
    <Button
      variant="outline"
      onClick={() => {
        gantt.timeline.show?.(todayDate())
        announceTitle(gantt)
      }}
      {...props}
    >
      {props.children ?? gantt.labels().today}
    </Button>
  )
}

/** The dates in view. */
const GanttTitle = (props: ComponentProps<"h2"> & { class?: string }) => {
  const gantt = useContext(GanttContext)
  return (
    <h2
      data-slot="gantt-title"
      {...props}
      class={cn("font-medium", props.class)}
    >
      {gantt.title()}
    </h2>
  )
}

const StepButton = (
  props: ComponentProps<typeof Button> & {
    by: 1 | -1
    label: string
    icon: string
  }
) => {
  const others = omit(props, "by", "children", "icon", "label")
  const gantt = useContext(GanttContext)
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={props.label}
      onClick={() => {
        gantt.timeline.step?.(props.by)
        announceTitle(gantt)
      }}
      {...others}
    >
      {props.children ?? (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class="rtl:rotate-180"
        >
          <path d={props.icon} />
        </svg>
      )}
    </Button>
  )
}

/** Goes back by as much as is in view. */
const GanttPrevious = (props: ComponentProps<typeof Button>) => {
  const gantt = useContext(GanttContext)
  return (
    <StepButton
      {...props}
      by={-1}
      label={gantt.labels().previous}
      icon="m15 18-6-6 6-6"
    />
  )
}

/** Goes on by as much as is in view. */
const GanttNext = (props: ComponentProps<typeof Button>) => {
  const gantt = useContext(GanttContext)
  return (
    <StepButton
      {...props}
      by={1}
      label={gantt.labels().next}
      icon="m9 18 6-6-6-6"
    />
  )
}

const defaultScales: GanttScale[] = ["day", "week", "month"]

type GanttScalesProps = Omit<
  ComponentProps<typeof ToggleGroup>,
  "defaultValue" | "onValueChange" | "value"
> & {
  /** The scales to choose from. Defaults to days, weeks and months. */
  scales?: GanttScale[]
}

const GanttScales = (props: GanttScalesProps) => {
  const others = omit(props, "scales")
  const gantt = useContext(GanttContext)
  return (
    <ToggleGroup
      variant="outline"
      aria-label={gantt.labels().scale}
      {...others}
      deselectable={false}
      value={[gantt.scale()]}
      onValueChange={([scale]) => gantt.setScale(scale as GanttScale)}
    >
      <For each={props.scales ?? defaultScales}>
        {(scale) => (
          <ToggleGroupItem value={scale}>
            {gantt.labels()[scale]}
          </ToggleGroupItem>
        )}
      </For>
    </ToggleGroup>
  )
}

export {
  Gantt,
  GanttContent,
  GanttHeader,
  GanttNext,
  GanttPrevious,
  GanttScales,
  GanttTitle,
  GanttToday,
  type GanttChange,
  type GanttColumn,
  type GanttContentProps,
  type GanttLabels,
  type GanttProps,
  type GanttScale,
  type GanttScalesProps,
  type GanttTask
}
