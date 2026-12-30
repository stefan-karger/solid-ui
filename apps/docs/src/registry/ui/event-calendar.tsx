// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import { isRTL, stackSpans, type Span } from "@ui-sdk/core"
import {
  addDays,
  addMonths,
  dateFormatter,
  daysBetween,
  firstDayOfWeek,
  formatDate,
  formatDateRange,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  todayDate,
  weekday
} from "@ui-sdk/core/date"
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  Match,
  merge,
  omit,
  onFlush,
  onSettled,
  Show,
  Switch,
  useContext,
  type Accessor,
  type Component
} from "solid-js"

import { cn } from "~/lib/utils"
import {
  drawnRange,
  useRangeDrag,
  type RangeDraft
} from "~/registry/lib/range-drag"
import { expandEvents, idOf } from "~/registry/lib/recurrence"
import {
  isInstant,
  toClock,
  toClocks,
  toInstants
} from "~/registry/lib/time-zone"
import { Button } from "~/registry/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "~/registry/ui/toggle-group"

type EventCalendarView =
  | "month"
  | "week"
  | "days"
  | "day"
  | "resources"
  | "agenda"

/** Something that events belong to, like a person or a room. */
type EventCalendarResource = { id: string; title: string }

/**
 * Times are what a clock on the wall shows, like "2026-12-29T09:30". With
 * `timeZone`, they can also be instants, like "2026-12-29T08:30:00Z". All-day
 * events have plain dates, like "2026-12-29". `end` is the first moment after
 * the event, so an all-day event ends on the next day.
 */
type EventCalendarRange = {
  start: string
  end: string
  /** The resource it belongs to. */
  resourceId?: string | undefined
}

type EventCalendarEvent = EventCalendarRange & {
  id: string
  title: string
  /** Any CSS color. Defaults to the primary color. */
  color?: string
  /** Keeps the event from being moved, resized and deleted. */
  disabled?: boolean
  /** How it repeats: a rule of iCalendar, like "FREQ=WEEKLY;BYDAY=MO,WE". */
  recurrence?: string | undefined
  /** The starts of the occurrences that are left out. */
  exdates?: string[] | undefined
  /** The time zone it repeats in. Defaults to the one that shows. */
  timeZone?: string | undefined
  /** The event that this is an occurrence of, and when that one started. */
  recurringEventId?: string | undefined
  originalStart?: string | undefined
}

type EventCalendarChange = {
  /** The event that changed, as it is now. */
  event: EventCalendarEvent
  action: "move" | "resize" | "delete"
}

const DAY = 1440

const pad = (value: number) => String(value).padStart(2, "0")
const dayOf = (time: string) => time.slice(0, 10)
const minutesOf = (time: string) =>
  Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16))
const toTime = (day: string, time: number) => {
  const minutes = Math.round(time)
  const rest = ((minutes % DAY) + DAY) % DAY
  const date = addDays(day, Math.floor(minutes / DAY))
  return `${date}T${pad(Math.floor(rest / 60))}:${pad(rest % 60)}`
}
const isDate = (time: string) => time.length === 10
const shift = (time: string, minutes: number) =>
  isDate(time)
    ? addDays(time, Math.round(minutes / DAY))
    : toTime(dayOf(time), minutesOf(time) + minutes)

const minutesFrom = (day: string, time: string) =>
  daysBetween(day, dayOf(time)) * DAY + minutesOf(time)

// All-day events and those of a day or more run across the days as bars.
const isBar = ({ start, end }: EventCalendarRange) =>
  isDate(start) || minutesFrom(dayOf(start), end) - minutesOf(start) >= DAY

const lastDay = ({ start, end }: EventCalendarRange) => {
  const last = minutesOf(end) > 0 ? dayOf(end) : addDays(dayOf(end), -1)
  return last > dayOf(start) ? last : dayOf(start)
}

/** The part of an event on one track: a day, or a row of days. */
type Segment = Span & {
  event: EventCalendarEvent
  isStart: boolean
  isEnd: boolean
}

// Cuts bars at the ends of the weeks they cross. A week is named after its
// first day, and all weeks are `count` days long.
const toBars = (events: EventCalendarEvent[], weeks: string[], count: number) =>
  events.flatMap((event) => {
    const first = dayOf(event.start)
    // A short event that runs past midnight stays on the day it starts.
    const last = isBar(event) ? lastDay(event) : first
    return toSegments(event, weeks, count, (week) => [
      daysBetween(week, first),
      daysBetween(week, last) + 1
    ])
  })

// Cuts events at midnight, or at the first and the last hour that show.
const toBlocks = (
  events: EventCalendarEvent[],
  tracks: string[],
  first: number,
  length: number,
  /** The day of a track, if the event belongs on it. */
  dayFor: (event: EventCalendarEvent, track: string) => string | undefined
) =>
  events.flatMap((event) =>
    toSegments(event, tracks, length, (track) => {
      const day = dayFor(event, track)
      if (!day) return [0, 0]
      const start = minutesFrom(day, event.start) - first
      const end = minutesFrom(day, event.end) - first
      // An event without a length still needs a place to click.
      const least = start < 0 ? end : Math.min(start + 15, length)
      return [start, Math.max(end, least)]
    })
  )

const toSegments = (
  event: EventCalendarEvent,
  tracks: string[],
  length: number,
  place: (track: string) => [start: number, end: number]
) => {
  const segments: Segment[] = []
  for (const track of tracks) {
    const [start, end] = place(track)
    if (start >= length || end <= 0) continue
    segments.push({
      id: `${event.id}:${segments.length}`,
      track,
      start: Math.max(start, 0),
      end: Math.min(end, length),
      event,
      isStart: start >= 0,
      isEnd: end <= length
    })
  }
  return segments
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
  view: "View",
  month: "Month",
  week: "Week",
  days: (count: number) => `${count} days`,
  day: "Day",
  resources: "Resources",
  agenda: "Agenda",
  allDay: "All day",
  newEvent: "New event",
  deleted: "Deleted",
  refused: "Not possible here",
  instructions:
    "Arrow keys move, Shift with an arrow key resizes, Delete removes.",
  noEvents: "No events",
  more: (count: number) => `+${count} more`
}
type EventCalendarLabels = typeof defaultLabels

type CalendarContext = {
  /** The events with the times that a clock shows. */
  events: Accessor<EventCalendarEvent[]>
  /** An event as the app has it, with an instant if it had one. */
  toApp: (event: EventCalendarEvent) => EventCalendarEvent
  view: Accessor<EventCalendarView>
  setView: (view: EventCalendarView) => void
  date: Accessor<string>
  setDate: (date: string) => void
  /** The days that show of the week around the date. */
  week: Accessor<string[]>
  /** The weeks of the month. */
  weeks: Accessor<string[][]>
  /** The days that show in the other views. */
  days: Accessor<string[]>
  /** Whether a day shows, now or after a step to another week. */
  isShown: (day: string) => boolean
  settings: Accessor<EventCalendarSettings>
  resources: Accessor<EventCalendarResource[]>
  /** The resources that show side by side, in their view. */
  columns: Accessor<string[] | undefined>
  locale: Accessor<string>
  labels: Accessor<EventCalendarLabels>
  /** The minutes that times snap to. */
  step: Accessor<number>
  /** The time now, once the page runs in a browser. */
  now: Accessor<string | undefined>
  today: () => string
  change: Accessor<((details: EventCalendarChange) => void) | undefined>
  canChange: (change: EventCalendarChange) => boolean
  create: Accessor<((range: EventCalendarRange) => void) | undefined>
  canCreate: (range: EventCalendarRange) => boolean
  open: Accessor<((event: EventCalendarEvent) => void) | undefined>
  time: (time: string, options?: Intl.DateTimeFormatOptions) => string
  describe: (event: EventCalendarEvent) => string
}
type EventCalendarSettings = {
  /** How many days of a week show. */
  weekLength: number
  /** How many days the "days" view shows. */
  dayCount: number
  /** How many days the agenda lists. Defaults to the month. */
  agendaDays?: number | undefined
  /** The hours that show where the view has hours. */
  startHour: number
  endHour: number
  /** The hour at the top when such a view opens. */
  scrollToHour: number
  /** The minutes from line to line, and how long a click makes an event. */
  interval: number
  /** How many events a day of the month shows before the rest is counted. */
  maxEvents: number
  /** Shows six weeks for every month. */
  fixedWeeks: boolean
  /** Shows the numbers of the weeks in the month view. */
  weekNumbers: boolean
  /** Marks days without work, like a weekend or a holiday. */
  isOffDay?: ((day: string) => boolean) | undefined
}

// Days that stay the same keep their elements when something else changes.
const byDays = { equals: (a: unknown, b: unknown) => String(a) === String(b) }

const EventCalendarContext = createContext<CalendarContext>()

type EventCalendarProps<T extends EventCalendarEvent> = Omit<
  ComponentProps<"div">,
  "class"
> &
  Partial<EventCalendarSettings> & {
    class?: string
    events: T[]
    /** Runs when an event is moved, resized or deleted. Without it, they stay. */
    onEventsChange?:
      | ((events: T[], details: EventCalendarChange & { event: T }) => void)
      | undefined
    /** Whether a change can happen. It also runs while an event is dragged. */
    canChange?: (details: EventCalendarChange & { event: T }) => boolean
    /** Runs when people draw a time or click an empty one. */
    onEventCreate?: ((range: EventCalendarRange) => void) | undefined
    /** Whether people can create an event at a time. */
    canCreate?: (range: EventCalendarRange) => boolean
    onEventClick?: (event: T) => void
    /** The people, rooms or the like that the "resources" view shows for a day. */
    resources?: EventCalendarResource[]
    view?: EventCalendarView
    defaultView?: EventCalendarView
    onViewChange?: (view: EventCalendarView) => void
    /** A day in the time that shows, like "2026-12-29". */
    date?: string
    /** Defaults to today. Pass it when the page is rendered on a server. */
    defaultDate?: string
    onDateChange?: (date: string) => void
    /** Runs with the days that show, to load their events. `end` is the day after. */
    onRangeChange?: (range: { start: string; end: string }) => void
    /**
     * The time zone that shows, like "Europe/Berlin". Events with instants move
     * to its clock, and new and changed ones are instants again.
     */
    timeZone?: string | undefined
    /** The language of dates and times. */
    locale?: string
    /** 0 is Sunday. Defaults to the first day of the week in the locale. */
    weekStartsOn?: number
    /** The minutes that times snap to. */
    step?: number
    labels?: Partial<EventCalendarLabels>
  }

const EventCalendar = <T extends EventCalendarEvent>(
  props: EventCalendarProps<T>
) => {
  const others = omit(
    props,
    "agendaDays",
    "canChange",
    "canCreate",
    "class",
    "date",
    "dayCount",
    "defaultDate",
    "defaultView",
    "endHour",
    "events",
    "fixedWeeks",
    "interval",
    "isOffDay",
    "labels",
    "locale",
    "maxEvents",
    "onDateChange",
    "onEventClick",
    "onEventCreate",
    "onEventsChange",
    "onRangeChange",
    "onViewChange",
    "resources",
    "scrollToHour",
    "startHour",
    "step",
    "timeZone",
    "view",
    "weekLength",
    "weekNumbers",
    "weekStartsOn"
  )
  const [view, setView] = createSignal<EventCalendarView>(
    () => props.view ?? props.defaultView ?? "month"
  )
  const [date, setDate] = createSignal<string>(
    // Another time zone keeps the day.
    (last) =>
      props.date ?? last ?? props.defaultDate ?? todayDate(props.timeZone)
  )
  const [instant, setInstant] = createSignal<string>()
  const now = createMemo(() => {
    const time = instant()
    return time && toClock(time, props.timeZone)
  })
  onSettled(() => {
    const tick = () => setInstant(new Date().toISOString())
    tick()
    const timer = setInterval(tick, 30_000)
    return () => clearInterval(timer)
  })

  const locale = () => props.locale ?? "en-US"
  const weekStartsOn = () => props.weekStartsOn ?? firstDayOfWeek(locale())
  const time = (
    value: string,
    options: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" }
  ) =>
    dateFormatter(locale(), options).format(new Date(`${value.slice(0, 16)}Z`))
  const settings = createMemo<EventCalendarSettings>(() => ({
    weekLength: props.weekLength ?? 7,
    dayCount: props.dayCount ?? 3,
    agendaDays: props.agendaDays,
    startHour: props.startHour ?? 0,
    endHour: props.endHour ?? 24,
    scrollToHour: props.scrollToHour ?? 7.5,
    interval: props.interval ?? 60,
    maxEvents: props.maxEvents ?? 3,
    fixedWeeks: props.fixedWeeks ?? false,
    weekNumbers: props.weekNumbers ?? false,
    isOffDay: props.isOffDay
  }))
  const daysFrom = (first: string, count: number) =>
    Array.from({ length: count }, (_, index) => addDays(first, index))
  const isInMonth = (day: string) => isSameMonth(day, date())
  const week = createMemo(
    () => daysFrom(startOfWeek(date(), weekStartsOn()), settings().weekLength),
    byDays
  )
  const weeks = createMemo(() => {
    const { fixedWeeks, weekLength } = settings()
    const first = startOfWeek(startOfMonth(date()), weekStartsOn())
    const all = Array.from({ length: 7 }, (_, index) =>
      daysFrom(addDays(first, index * 7), weekLength)
    )
    // The month can start on a weekend that is hidden.
    const start = all[0]!.some(isInMonth) ? 0 : 1
    return all
      .slice(start, start + 6)
      .filter((week) => fixedWeeks || week.some(isInMonth))
  }, byDays)
  const days = createMemo(() => {
    const { agendaDays, dayCount } = settings()
    if (view() === "month") return weeks().flat()
    if (view() === "week") return week()
    if (view() === "day" || view() === "resources") return [date()]
    if (view() === "days") return daysFrom(date(), dayCount)
    return agendaDays
      ? daysFrom(date(), agendaDays)
      : daysFrom(startOfMonth(date()), 31).filter(isInMonth)
  }, byDays)
  const range = createMemo(
    () => ({ start: days()[0]!, end: addDays(days().at(-1)!, 1) }),
    { equals: (a, b) => a.start === b.start && a.end === b.end }
  )
  const occurrences = createMemo<EventCalendarEvent[]>(() =>
    props.events.some((event) => event.recurrence)
      ? expandEvents(props.events, range(), props.timeZone)
      : props.events
  )
  // Bars go above the timed events of a day, which go by their start.
  const events = createMemo(() =>
    occurrences()
      .map((event) => {
        // An occurrence keeps its element when the app stores it with a new id.
        const id = idOf(event)
        const zone = isInstant(event.start) ? props.timeZone : undefined
        if (zone) return merge(event, toClocks(event, zone), { id })
        if (id === event.id) return event
        return merge(event, { id })
      })
      .sort(
        (a, b) =>
          Number(isBar(b)) - Number(isBar(a)) ||
          Number(a.start > b.start) - Number(a.start < b.start)
      )
  )
  const sources = createMemo(
    () => new Map(occurrences().map((event) => [idOf(event), event]))
  )
  const toApp = (event: EventCalendarEvent): EventCalendarEvent => {
    const source = sources().get(event.id)
    if (!source || source === event) return event
    const zone = isInstant(source.start) ? props.timeZone : undefined
    const last = zone ? toClocks(source, zone) : source
    const { resourceId } = event
    const isMoved = event.start !== last.start || event.end !== last.end
    if (!isMoved && resourceId === source.resourceId) return source
    const { start, end } = !isMoved
      ? source
      : zone
        ? toInstants(event, zone, source)
        : event
    return {
      ...source,
      start,
      end,
      ...(resourceId !== undefined && { resourceId })
    }
  }
  const toAppRange = (range: EventCalendarRange) =>
    props.timeZone && !isDate(range.start)
      ? { ...range, ...toInstants(range, props.timeZone) }
      : range
  // The same days have other events in another time zone, so that is a new range.
  createEffect(
    () => ({ next: range(), timeZone: props.timeZone }),
    ({ next }) => {
      props.onRangeChange?.({ ...next })
    }
  )
  const labels = createMemo(() => ({ ...defaultLabels, ...props.labels }))
  const change = ({ event: next, action }: EventCalendarChange) => {
    const event = toApp(next) as T
    const { id, originalStart, recurringEventId } = event
    const isDelete = action === "delete"
    const isStored = props.events.some((other) => other.id === id)
    const events = props.events.flatMap((other) => {
      if (other.id === id) return isDelete ? [] : event
      // The event it repeats would show it again.
      return isDelete && originalStart && other.id === recurringEventId
        ? { ...other, exdates: [...(other.exdates ?? []), originalStart] }
        : other
    })
    // A changed occurrence is an event of its own from now on.
    if (!isStored && !isDelete) events.push(event)
    props.onEventsChange?.(events, { event, action })
  }
  const create = (range: EventCalendarRange) =>
    props.onEventCreate?.(toAppRange(range))
  const open = (event: EventCalendarEvent) =>
    props.onEventClick?.(toApp(event) as T)
  const resources = () => props.resources ?? []
  const columns = createMemo(
    () =>
      view() === "resources" ? resources().map(({ id }) => id) : undefined,
    byDays
  )
  const context: CalendarContext = {
    events,
    resources,
    columns,
    toApp,
    week,
    weeks,
    days,
    isShown: (day) =>
      (view() !== "month" && view() !== "week") ||
      daysBetween(startOfWeek(day, weekStartsOn()), day) <
        settings().weekLength,
    settings,
    labels,
    view,
    setView(next) {
      if (props.view === undefined) setView(next)
      props.onViewChange?.(next)
    },
    date,
    setDate(next) {
      if (props.date === undefined) setDate(next)
      props.onDateChange?.(next)
    },
    locale,
    step: () => props.step ?? 15,
    now,
    today: () => todayDate(props.timeZone),
    change: () => (props.onEventsChange ? change : undefined),
    canChange: ({ event, action }) =>
      props.canChange?.({ event: toApp(event) as T, action }) ?? true,
    create: () => (props.onEventCreate ? create : undefined),
    canCreate: (range) => props.canCreate?.(toAppRange(range)) ?? true,
    open: () => (props.onEventClick ? open : undefined),
    time,
    describe(event) {
      const { start, end } = event
      const resource =
        columns() && resources().find(({ id }) => id === event.resourceId)
      const title = resource ? `${event.title}, ${resource.title}` : event.title
      if (isDate(start))
        return `${title}, ${formatDateRange(start, lastDay(event), locale())}`
      const from = `${formatDate(dayOf(start), locale())}, ${time(start)}`
      return dayOf(start) === dayOf(end)
        ? `${title}, ${from} – ${time(end)}`
        : `${title}, ${from} – ${formatDate(dayOf(end), locale())}, ${time(end)}`
    }
  }

  return (
    <EventCalendarContext value={context}>
      <div
        data-slot="event-calendar"
        {...others}
        class={cn(
          "cn-event-calendar flex min-h-0 min-w-0 flex-col",
          props.class
        )}
      />
    </EventCalendarContext>
  )
}

/** The events of a view, as they look while one is drawn, moved or resized. */
const useEventDrag = (options: {
  axis: "x" | "y"
  /** The first day of each track. */
  tracks: Accessor<string[]>
  /** How many days a track is long. */
  days: Accessor<number>
}) => {
  const calendar = useContext(EventCalendarContext)
  const isDays = options.axis === "x"
  const origin = () =>
    calendar.columns() ? calendar.date() : options.tracks()[0]!
  // The hours that show, in minutes.
  const first = () => (isDays ? 0 : calendar.settings().startHour * 60)
  const length = () =>
    isDays ? options.days() * DAY : calendar.settings().endHour * 60 - first()
  const find = (id: string) =>
    calendar.events().find((event) => event.id === id)
  // The hours of a resource start some days after those of the one before it, so
  // a time that runs past its day stays closer to its own. Its all-day events
  // are one day long, since only the resource can change.
  const every = () => {
    if (calendar.columns()) return isDays ? DAY : 4 * DAY
    return isDays ? 7 * DAY : DAY
  }
  const columnAt = (start: number) =>
    calendar.columns() ? Math.round(start / every()) : 0
  const columnOf = ({ resourceId }: EventCalendarRange) =>
    calendar.columns()?.indexOf(resourceId!) ?? 0
  const toRange = (event: EventCalendarRange) => {
    const from = columnOf(event) * every()
    if (calendar.columns() && isDays) return { start: from, end: from + DAY }
    return {
      start: from + minutesFrom(origin(), event.start) - first(),
      end: from + minutesFrom(origin(), event.end) - first()
    }
  }
  const toDrawn = (range: { start: number; end: number }) => {
    const column = columnAt(range.start)
    const at = (time: number) => {
      const minutes = time - column * every()
      return isDays
        ? addDays(origin(), minutes / DAY)
        : toTime(origin(), minutes + first())
    }
    return {
      start: at(range.start),
      end: at(range.end),
      ...(calendar.columns() && { resourceId: calendar.columns()![column] })
    }
  }
  // Moves the ends by what changed, so all-day events keep plain dates.
  const place = (
    event: EventCalendarEvent,
    range: { start: number; end: number }
  ) => {
    const { start, end } = toRange(event)
    const column = columnAt(range.start)
    const across = (column - columnOf(event)) * every()
    return {
      ...event,
      start: shift(event.start, range.start - start - across),
      end: shift(event.end, range.end - end - across),
      ...(across !== 0 && { resourceId: calendar.columns()![column] })
    }
  }

  // The days that show a part of a range, now or after a step to another week.
  const shownDays = (rangeStart: number, rangeEnd: number) => {
    const column = columnAt(rangeStart) * every()
    const [start, end] = [rangeStart - column, rangeEnd - column]
    const from = Math.floor((start + first()) / DAY)
    const to = Math.floor((end + first() - 1) / DAY)
    return Array.from({ length: to - from + 1 }, (_, index) => from + index)
      .filter((day) => start < day * DAY + length() && end > day * DAY)
      .map((day) => addDays(origin(), day))
      .filter(calendar.isShown)
  }

  const drag = useRangeDrag({
    axis: options.axis,
    tracks: options.tracks,
    length,
    // The all-day events of all resources are one track.
    every: () => (isDays && calendar.columns() ? 0 : every()),
    step: () => (isDays ? DAY : calendar.step()),
    size: () =>
      isDays ? DAY : Math.min(calendar.settings().interval, length()),
    // An event of a day would turn into a bar and leave the hours.
    max: () => {
      if (!isDays) return DAY - calendar.step()
      return calendar.columns() ? DAY : Infinity
    },
    range(id) {
      const event = find(id)
      return event && columnOf(event) >= 0 ? toRange(event) : undefined
    },
    isLocked: (id) => !calendar.change() || find(id)?.disabled === true,
    // Days can't change the length of an event that is shorter than one.
    canResize: (id) => !isDays || (!calendar.columns() && isBar(find(id)!)),
    settle({ start, end }, by, action) {
      const isResize = action === "resize"
      if (isDays && (isResize || calendar.columns())) return { start, end }
      // Across days, the day it starts on has to show. An end that grows stays
      // at the hours that show, and else a part of the event does.
      const from = !isDays && isResize && by > 0 ? end - 1 : start
      const to = isDays ? start + 1 : Math.max(end, start + 1)
      const isShownAt = (move: number) =>
        shownDays(from + move, to + move).length > 0
      if (Math.abs(by) < DAY) return isShownAt(0) ? { start, end } : undefined
      let move = 0
      while (!isShownAt(move)) move += Math.sign(by) * DAY
      return { start: start + move, end: end + move }
    },
    onChange(id, range, action) {
      const before = find(id)!
      const { start } = before
      const event = place(before, range)
      calendar.change()?.({ event, action })
      const end = isDays && !isBar(event) ? range.start + 1 : range.end
      const shown = shownDays(range.start, Math.max(end, range.start + 1))
      const isOut = !shown.some((day) => calendar.days().includes(day))
      if (action !== "move" || !isOut || !shown[0]) return
      // Follows the event, unless the app refused the change.
      onFlush(() => {
        if ((find(id)?.start ?? start) !== start) calendar.setDate(shown[0]!)
      })
    },
    isAllowed(id, range, action) {
      const columns = calendar.columns()
      if (columns && columns[columnAt(range.start)] === undefined) return false
      return action === "draw"
        ? calendar.canCreate(toDrawn(range))
        : calendar.canChange({ event: place(find(id)!, range), action })
    },
    onDraw: () => {
      const create = calendar.create()
      return create && ((range) => create(toDrawn(range)))
    },
    message(id) {
      const event = find(id)
      return event ? calendar.describe(event) : calendar.labels().deleted
    },
    refusal: () => calendar.labels().refused
  })

  const show = (draft: RangeDraft) =>
    draft.action === "draw"
      ? [
          ...calendar.events(),
          {
            ...toDrawn(draft),
            id: drawnRange,
            title: calendar.labels().newEvent
          }
        ]
      : calendar
          .events()
          .map((event) => (event.id === draft.id ? place(event, draft) : event))
  const events = createMemo(() => {
    const draft = drag.draft()
    return draft ? show(draft) : calendar.events()
  })
  return { ...drag, events }
}
type EventDrag = ReturnType<typeof useEventDrag>

type EventContent = (
  event: EventCalendarEvent,
  view: EventCalendarView
) => JSX.Element

/** The app's content of an event. One that is being drawn isn't the app's yet. */
const contentOf = (
  content: EventContent | undefined,
  event: EventCalendarEvent,
  view: EventCalendarView
) => (event.id === drawnRange ? undefined : content?.(event, view))

const EventTime = (props: {
  event: EventCalendarEvent
  hasEnd?: boolean
  class: string
}) => {
  const calendar = useContext(EventCalendarContext)
  const time = (value: string) =>
    calendar.time(value, {
      ...(props.hasEnd &&
        isBar(props.event) && { month: "short", day: "numeric" }),
      hour: "numeric",
      minute: "2-digit"
    })
  return (
    <span class={cn("tabular-nums opacity-75", props.class)}>
      {time(props.event.start)}
      {props.hasEnd && ` – ${time(props.event.end)}`}
    </span>
  )
}

const colorOf = (event: EventCalendarEvent) => event.color ?? "var(--primary)"

const EventDot = () => (
  <span
    aria-hidden="true"
    class="size-2 shrink-0 rounded-full bg-(--event-color)"
  />
)

const SegmentButton = (props: {
  segment: Segment
  drag: EventDrag
  style: JSX.CSSProperties
  class: string
  /** The direction that people can pull its ends in. */
  edges?: "days" | "hours" | undefined
  children: JSX.Element
}) => {
  const calendar = useContext(EventCalendarContext)
  const isLocked = () =>
    !calendar.change() || props.segment.event.disabled === true
  const draft = () => {
    const draft = props.drag.draft()
    return draft?.id === props.segment.event.id ? draft : undefined
  }
  // Its props hold a press, so they stay while the event itself changes.
  const id = createMemo(() => props.segment.event.id)
  const track = createMemo(() => props.segment.track)
  const item = createMemo(() => props.drag.item(id(), track()))
  return (
    <button
      type="button"
      data-slot="event-calendar-event"
      data-disabled={isLocked() ? "" : undefined}
      aria-label={calendar.describe(props.segment.event)}
      aria-description={isLocked() ? undefined : calendar.labels().instructions}
      onClick={() => calendar.open()?.(props.segment.event)}
      data-action={draft()?.action}
      data-refused={draft()?.isRefused ? "" : undefined}
      {...item()}
      style={{ ...props.style, "--event-color": colorOf(props.segment.event) }}
      class={cn(
        "cn-event-calendar-event group/event absolute flex overflow-hidden border-2 border-transparent bg-clip-padding text-start outline-none focus-visible:z-10 focus-visible:border-ring data-action:z-20 data-refused:cursor-not-allowed data-refused:opacity-60 data-refused:ring-2 data-refused:ring-destructive data-[action=draw]:opacity-70 data-[action=move]:shadow-lg",
        props.class
      )}
    >
      {props.children}
      <Show when={!isLocked()}>
        <Show when={props.edges && props.segment.isStart}>
          <span
            data-range-edge="start"
            class={cn(
              "absolute start-0 top-0",
              props.edges === "days"
                ? "bottom-0 w-1.5 max-w-1/4 cursor-ew-resize pointer-coarse:w-3"
                : "end-0 h-1.5 max-h-1/4 cursor-ns-resize pointer-coarse:h-3"
            )}
          />
        </Show>
        <Show when={props.edges && props.segment.isEnd}>
          <span
            data-range-edge="end"
            class={cn(
              "absolute end-0 bottom-0",
              props.edges === "days"
                ? "top-0 w-1.5 max-w-1/4 cursor-ew-resize pointer-coarse:w-3"
                : "start-0 h-1.5 max-h-1/4 cursor-ns-resize pointer-coarse:h-3"
            )}
          />
        </Show>
      </Show>
    </button>
  )
}

const filled =
  "bg-[color-mix(in_oklab,var(--event-color)_20%,var(--background))]"

type DayCellProps = {
  day: string
  /** How many events have no lane. */
  hidden: number
  content: EventContent | undefined
}

/** One row of days with its events as bars. */
const BarTrack = (props: {
  drag: EventDrag
  segments: Segment[]
  days: string[]
  lanes: Map<string, { lane: number }>
  /** How many lanes show before the rest is counted. */
  max: number
  /** The space above the bars, in rem. */
  top: number
  content: EventContent | undefined
  class: string
  /** What a day shows behind its events. */
  cell: Component<DayCellProps>
}) => {
  const { view } = useContext(EventCalendarContext)
  const week = () => props.days[0]!
  const segments = createMemo(() =>
    props.segments.filter((segment) => segment.track === week())
  )
  // The one that moves always shows, and the others stay in their lanes.
  const laneOf = ({ id, event }: Segment) => {
    const isMoving = event.id === props.drag.draft()?.id
    const lane = props.lanes.get(isMoving ? `${event.id}:0` : id)?.lane ?? 0
    return isMoving ? Math.min(lane, props.max - 1) : lane
  }
  const percent = (days: number) => `${(days / props.days.length) * 100}%`
  return (
    <div
      data-slot="event-calendar-days"
      {...props.drag.track(week())}
      class={cn("relative grid select-none", props.class)}
      style={{
        "grid-template-columns": `repeat(${props.days.length}, minmax(0, 1fr))`
      }}
    >
      <For each={props.days}>
        {(day, index) => (
          <props.cell
            day={day}
            content={props.content}
            hidden={
              segments().filter(
                (segment) =>
                  segment.start <= index() &&
                  segment.end > index() &&
                  laneOf(segment) >= props.max
              ).length
            }
          />
        )}
      </For>
      <For
        each={segments().filter((segment) => laneOf(segment) < props.max)}
        keyed={(segment) => segment.id}
      >
        {(segment) => (
          <SegmentButton
            segment={segment()}
            drag={props.drag}
            style={{
              "inset-inline-start": percent(segment().start),
              width: percent(segment().end - segment().start),
              top: `${props.top + laneOf(segment()) * 1.5}rem`
            }}
            class={cn(
              "h-6 items-center gap-1 px-1.5",
              isBar(segment().event)
                ? filled
                : "hover:bg-muted data-action:bg-background",
              !segment().isStart && "rounded-s-none",
              !segment().isEnd && "rounded-e-none"
            )}
            edges={
              isBar(segment().event) && view() !== "resources"
                ? "days"
                : undefined
            }
          >
            <Show when={!isBar(segment().event)}>
              <EventDot />
            </Show>
            {contentOf(props.content, segment().event, view()) ?? (
              <>
                <Show when={!isDate(segment().event.start)}>
                  <EventTime
                    event={segment().event}
                    class="hidden shrink-0 @4xl/calendar:inline"
                  />
                </Show>
                <span class="truncate font-medium">
                  {segment().event.title}
                </span>
              </>
            )}
          </SegmentButton>
        )}
      </For>
    </div>
  )
}

/** Opens a day. The days of a view are one tab stop, and arrow keys move on. */
const DayButton = (props: {
  day: string
  isAlone?: boolean
  children: JSX.Element
}) => {
  const calendar = useContext(EventCalendarContext)
  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
    const { currentTarget: button, key } = event
    const root = button.closest("[data-slot=event-calendar-content]")!
    const forward = isRTL(button) ? -1 : 1
    const by = {
      ArrowLeft: -forward,
      ArrowRight: forward,
      ArrowUp: -7,
      ArrowDown: 7
    }[key]
    if (!by || props.isAlone) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    let day = addDays(props.day, by)
    while (!calendar.isShown(day)) day = addDays(day, Math.sign(by))
    // These days start at the date, so it only moves on past the last one.
    if (calendar.view() !== "days" || !calendar.days().includes(day))
      calendar.setDate(day)
    onFlush(() =>
      root.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus()
    )
  }
  // One day is a stop for Tab, also when the weekend with the date is hidden.
  const isStop = () => {
    const [days, date] = [calendar.days(), calendar.date()]
    return props.day === (days.includes(date) ? date : days[0])
  }
  return (
    <button
      type="button"
      data-slot="event-calendar-day"
      data-day={props.day}
      tabindex={props.isAlone || isStop() ? 0 : -1}
      onKeyDown={onKeyDown}
      aria-label={formatDate(props.day, calendar.locale())}
      aria-current={
        calendar.now()?.startsWith(props.day) === true ? "date" : undefined
      }
      class="cn-event-calendar-day inline-flex h-6 min-w-6 items-center justify-center gap-1 px-1 tabular-nums outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=date]:bg-primary aria-[current=date]:text-primary-foreground"
      onClick={() => {
        calendar.setDate(props.day)
        calendar.setView("day")
      }}
    >
      {props.children}
    </button>
  )
}

const dayNumber = (day: string) => Number(day.slice(8))

/** Marks a day without work. */
const offDay = (calendar: CalendarContext, day: string) => ({
  "data-off": calendar.settings().isOffDay?.(day) ? "" : undefined
})

const MonthDay = (props: DayCellProps) => {
  const calendar = useContext(EventCalendarContext)
  return (
    <div
      {...offDay(calendar, props.day)}
      class={cn(
        "flex flex-col items-center justify-between p-1 not-first:border-s data-off:bg-muted/60",
        !isSameMonth(props.day, calendar.date()) &&
          "bg-muted/30 text-muted-foreground"
      )}
    >
      <DayButton day={props.day}>{dayNumber(props.day)}</DayButton>
      <Show when={props.hidden > 0}>
        <DayPopover
          day={props.day}
          count={props.hidden}
          content={props.content}
        />
      </Show>
    </div>
  )
}

const AllDay = (props: DayCellProps) => {
  const calendar = useContext(EventCalendarContext)
  return (
    <span
      {...offDay(calendar, calendar.columns() ? calendar.date() : props.day)}
      class="border-s data-off:bg-muted/60"
    />
  )
}

const MonthView = (props: { content: EventContent | undefined }) => {
  const calendar = useContext(EventCalendarContext)
  const firstDays = createMemo(() => calendar.weeks().map((week) => week[0]!))
  const length = () => calendar.settings().weekLength
  const max = () => calendar.settings().maxEvents
  const drag = useEventDrag({ axis: "x", tracks: firstDays, days: length })
  const segments = createMemo(() =>
    toBars(drag.events(), firstDays(), length())
  )
  const lanes = createMemo(() =>
    stackSpans(toBars(calendar.events(), firstDays(), length()))
  )
  const hasNumbers = () => calendar.settings().weekNumbers
  return (
    <>
      <div
        aria-hidden="true"
        class="flex border-b text-center text-xs text-muted-foreground"
      >
        <Show when={hasNumbers()}>
          <span class="w-8 shrink-0 border-e" />
        </Show>
        <For each={calendar.week()}>
          {(day) => (
            <span class="min-w-0 flex-1 truncate py-2">
              {formatDate(day, calendar.locale(), { weekday: "short" })}
            </span>
          )}
        </For>
      </div>
      <div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <For each={calendar.weeks()}>
          {(week) => (
            <div
              class="flex flex-1 not-last:border-b"
              // The day, its events and the count of the others.
              style={{ "min-height": `${max() * 1.5 + 4}rem` }}
            >
              <Show when={hasNumbers()}>
                <span class="w-8 shrink-0 border-e py-2 text-center text-xs text-muted-foreground tabular-nums">
                  <span class="sr-only">{calendar.labels().week} </span>
                  {weekNumber(week[0]!)}
                </span>
              </Show>
              <BarTrack
                drag={drag}
                segments={segments()}
                days={week}
                lanes={lanes()}
                max={max()}
                top={2}
                content={props.content}
                class="min-w-0 flex-1"
                cell={MonthDay}
              />
            </div>
          )}
        </For>
      </div>
    </>
  )
}

const isOn = (event: EventCalendarEvent, day: string) =>
  dayOf(event.start) <= day &&
  (isBar(event) ? lastDay(event) : dayOf(event.start)) >= day

const EventRow = (props: {
  event: EventCalendarEvent
  content: EventContent | undefined
}) => {
  const calendar = useContext(EventCalendarContext)
  return (
    <button
      type="button"
      data-slot="event-calendar-event"
      aria-label={calendar.describe(props.event)}
      style={{ "--event-color": colorOf(props.event) }}
      class="cn-event-calendar-event flex w-full items-center gap-2 p-1.5 text-start outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => calendar.open()?.(props.event)}
    >
      <EventDot />
      <Show
        when={!isDate(props.event.start)}
        fallback={
          <span class="shrink-0 opacity-75">{calendar.labels().allDay}</span>
        }
      >
        <EventTime event={props.event} hasEnd class="shrink-0" />
      </Show>
      {props.content?.(props.event, calendar.view()) ?? (
        <span class="truncate font-medium">{props.event.title}</span>
      )}
    </button>
  )
}

const DayPopover = (props: {
  day: string
  count: number
  content: EventContent | undefined
}) => {
  const calendar = useContext(EventCalendarContext)
  const name = () => formatDate(props.day, calendar.locale())
  return (
    <Popover>
      <PopoverTrigger
        class="cn-event-calendar-event max-w-full truncate px-1 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${calendar.labels().more(props.count)}, ${name()}`}
      >
        {calendar.labels().more(props.count)}
      </PopoverTrigger>
      <PopoverContent
        class="max-h-(--available-height) gap-1 overflow-y-auto p-2"
        aria-label={name()}
      >
        <p class="px-1.5 py-1 text-sm font-medium">{name()}</p>
        <For
          each={calendar.events().filter((event) => isOn(event, props.day))}
          keyed={(event) => event.id}
        >
          {(event) => <EventRow event={event()} content={props.content} />}
        </For>
      </PopoverContent>
    </Popover>
  )
}

const TimeGrid = (props: { content: EventContent | undefined }) => {
  const calendar = useContext(EventCalendarContext)
  // The days side by side, or the resources of one day.
  const tracks = createMemo(() => calendar.columns() ?? calendar.days())
  const isResources = () => calendar.columns() !== undefined
  const dayOfTrack = (track: string) =>
    isResources() ? calendar.date() : track
  const first = () => calendar.settings().startHour * 60
  const length = () => calendar.settings().endHour * 60 - first()
  const interval = () => calendar.settings().interval
  const lines = createMemo(() =>
    Array.from(
      { length: Math.ceil(length() / interval()) },
      (_, index) => first() + index * interval()
    )
  )
  // An hour has 4rem, or more when its lines come close.
  const slot = () => Math.max(interval() / 15, 1.5)
  const dayHeight = () => `${(length() / interval()) * slot()}rem`
  const firstTrack = createMemo(() => tracks().slice(0, 1))
  const barDrag = useEventDrag({
    axis: "x",
    tracks: firstTrack,
    days: () => tracks().length
  })
  const toDayBars = (all: EventCalendarEvent[]) => {
    const events = all.filter(isBar)
    if (!isResources()) return toBars(events, firstTrack(), tracks().length)
    return events
      .filter((event) => isOn(event, calendar.date()))
      .flatMap((event) => {
        const column = tracks().indexOf(event.resourceId!)
        const place = (): [number, number] => [column, column + 1]
        return toSegments(event, firstTrack(), tracks().length, place)
      })
  }
  const bars = createMemo(() => toDayBars(barDrag.events()))
  const lanes = createMemo(() => stackSpans(toDayBars(calendar.events())))
  const height = () =>
    Math.max(1, ...[...lanes().values()].map(({ lane }) => lane + 1)) * 1.5 +
    0.5

  const drag = useEventDrag({ axis: "y", tracks, days: () => 1 })
  const blocks = createMemo(() =>
    toBlocks(
      drag.events().filter((event) => !isBar(event)),
      tracks(),
      first(),
      length(),
      (event, track) =>
        isResources() && event.resourceId !== track
          ? undefined
          : dayOfTrack(track)
    )
  )
  const lanesOfBlocks = createMemo(() => stackSpans(blocks()))
  const styleOf = ({ id, start, end }: Segment): JSX.CSSProperties => {
    const { lane, lanes } = lanesOfBlocks().get(id)!
    return {
      top: `${(start / length()) * 100}%`,
      height: `${((end - start) / length()) * 100}%`,
      "inset-inline-start": `${(lane / lanes) * 100}%`,
      width: `${100 / lanes}%`
    }
  }

  const isNow = (day: string) => {
    const now = calendar.now()
    if (!now?.startsWith(day)) return false
    const time = minutesOf(now) - first()
    return time >= 0 && time < length()
  }

  let hours!: HTMLDivElement
  onSettled(() => {
    const scroller = hours.closest("[data-slot=event-calendar-times]")!
    const top = calendar.settings().scrollToHour * 60 - first()
    scroller.scrollTop = (hours.clientHeight / length()) * top
  })

  return (
    <div
      data-slot="event-calendar-times"
      class="min-h-0 flex-1 overflow-auto"
      style={{ "--slot": `${slot()}rem` }}
    >
      <div
        class={cn("grid", !isResources() && tracks().length > 1 && "min-w-xl")}
        style={{
          "grid-template-columns": `4rem repeat(${Math.max(tracks().length, 1)}, minmax(0, 1fr))`,
          "min-width": isResources()
            ? `${tracks().length * 7 + 4}rem`
            : undefined
        }}
      >
        <div class="sticky top-0 z-30 col-span-full grid grid-cols-subgrid border-b bg-background text-xs">
          <span class="sticky start-0 z-30 bg-background" />
          <For
            each={calendar.columns() ? calendar.resources() : []}
            keyed={(resource) => resource.id}
          >
            {(resource) => (
              <span class="truncate px-2 py-2.5 text-center font-medium">
                {resource().title}
              </span>
            )}
          </For>
          <For each={calendar.columns() ? [] : tracks()}>
            {(day) => (
              <div class="flex justify-center py-1.5">
                <DayButton day={day}>
                  <span class="font-normal opacity-75">
                    {formatDate(day, calendar.locale(), { weekday: "short" })}
                  </span>
                  {dayNumber(day)}
                </DayButton>
              </div>
            )}
          </For>
          <span class="sticky start-0 z-30 col-start-1 border-t bg-background px-2 py-1.5 text-end text-muted-foreground">
            {calendar.labels().allDay}
          </span>
          <div
            class="border-t"
            style={{ "grid-column": "2 / -1", height: `${height()}rem` }}
          >
            <Show when={tracks().length > 0 && tracks()} keyed>
              {(row) => (
                <BarTrack
                  drag={barDrag}
                  segments={bars()}
                  days={row}
                  lanes={lanes()}
                  max={Infinity}
                  top={0.25}
                  content={props.content}
                  class="h-full"
                  cell={AllDay}
                />
              )}
            </Show>
          </div>
        </div>
        <div
          ref={hours}
          aria-hidden="true"
          class="sticky start-0 z-20 overflow-hidden bg-background"
          style={{ height: dayHeight() }}
        >
          <For each={lines()}>
            {(line, index) => (
              <div class="h-(--slot) ps-1 pe-2 text-end text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                <Show when={line > 0}>
                  <span class={cn("block", index() > 0 && "-translate-y-1/2")}>
                    {calendar.time(toTime(calendar.date(), line), {
                      hour: "numeric",
                      ...(line % 60 > 0 && { minute: "2-digit" })
                    })}
                  </span>
                </Show>
              </div>
            )}
          </For>
        </div>
        <For each={tracks()}>
          {(track) => {
            const trackProps = drag.track(track)
            return (
              <div
                data-slot="event-calendar-times-day"
                {...trackProps}
                {...offDay(calendar, dayOfTrack(track))}
                class="relative border-s bg-[linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[100%_var(--slot)] select-none data-off:bg-muted/60"
                style={{ height: dayHeight() }}
              >
                <For
                  each={blocks().filter((segment) => segment.track === track)}
                  keyed={(segment) => segment.id}
                >
                  {(segment) => (
                    <SegmentButton
                      segment={segment()}
                      drag={drag}
                      style={styleOf(segment())}
                      class={cn(
                        "flex-wrap content-start gap-x-1.5 px-2 leading-3.5 before:absolute before:inset-y-0 before:start-0 before:w-0.75 before:bg-(--event-color)",
                        filled,
                        !segment().isStart && "rounded-t-none",
                        !segment().isEnd && "rounded-b-none"
                      )}
                      edges="hours"
                    >
                      {contentOf(
                        props.content,
                        segment().event,
                        calendar.view()
                      ) ?? (
                        <>
                          <span class="max-w-full truncate font-medium">
                            {segment().event.title}
                          </span>
                          <EventTime
                            event={segment().event}
                            hasEnd
                            class="max-w-full truncate"
                          />
                        </>
                      )}
                    </SegmentButton>
                  )}
                </For>
                <Show when={isNow(dayOfTrack(track))}>
                  <span
                    aria-hidden="true"
                    class="pointer-events-none absolute inset-x-0 z-10 h-0.5 -translate-y-1/2 bg-destructive"
                    style={{
                      top: `${((minutesOf(calendar.now()!) - first()) / length()) * 100}%`
                    }}
                  />
                </Show>
              </div>
            )
          }}
        </For>
      </div>
    </div>
  )
}

const AgendaView = (props: { content: EventContent | undefined }) => {
  const calendar = useContext(EventCalendarContext)
  const days = createMemo(() =>
    calendar
      .days()
      .map((day) => ({
        day,
        events: calendar.events().filter((event) => isOn(event, day))
      }))
      .filter(({ events }) => events.length > 0)
  )
  return (
    <div class="min-h-0 flex-1 overflow-y-auto text-sm">
      <For
        each={days()}
        fallback={
          <p class="p-8 text-center text-muted-foreground">
            {calendar.labels().noEvents}
          </p>
        }
      >
        {({ day, events }) => (
          <section
            aria-label={formatDate(day, calendar.locale())}
            class="flex gap-2 p-2 not-last:border-b"
          >
            <h3 class="w-24 shrink-0 text-xs">
              <DayButton day={day} isAlone>
                {formatDate(day, calendar.locale(), {
                  weekday: "short",
                  day: "numeric",
                  ...(calendar.settings().agendaDays && { month: "short" })
                })}
              </DayButton>
            </h3>
            <ul class="min-w-0 flex-1">
              <For each={events}>
                {(event) => (
                  <li>
                    <EventRow event={event} content={props.content} />
                  </li>
                )}
              </For>
            </ul>
          </section>
        )}
      </For>
    </div>
  )
}

type EventCalendarContentProps<T extends EventCalendarEvent> = Omit<
  ComponentProps<"div">,
  "children" | "class"
> & {
  class?: string
  /** What shows inside an event. Defaults to its title and time. */
  children?: (event: T, view: EventCalendarView) => JSX.Element
}

/** The view that shows. Set `aria-busy` while its events load. */
const EventCalendarContent = <T extends EventCalendarEvent>(
  props: EventCalendarContentProps<T>
) => {
  const calendar = useContext(EventCalendarContext)
  const others = omit(props, "children", "class")
  const render: EventContent = (event, view) =>
    props.children?.(calendar.toApp(event) as T, view)
  const content = () => (props.children ? render : undefined)
  return (
    <div
      data-slot="event-calendar-content"
      data-view={calendar.view()}
      {...others}
      class={cn(
        "cn-event-calendar-content @container/calendar flex min-h-0 flex-1 flex-col overflow-hidden border bg-background transition-opacity aria-busy:pointer-events-none aria-busy:opacity-60",
        props.class
      )}
    >
      <Switch fallback={<TimeGrid content={content()} />}>
        <Match when={calendar.view() === "month"}>
          <MonthView content={content()} />
        </Match>
        <Match when={calendar.view() === "agenda"}>
          <AgendaView content={content()} />
        </Match>
      </Switch>
    </div>
  )
}

const EventCalendarHeader = (
  props: ComponentProps<"div"> & { class?: string }
) => (
  <div
    data-slot="event-calendar-header"
    {...props}
    class={cn(
      "cn-event-calendar-header flex flex-wrap items-center",
      props.class
    )}
  />
)

const EventCalendarTitle = (
  props: ComponentProps<"h2"> & { class?: string }
) => {
  const calendar = useContext(EventCalendarContext)
  const title = () => {
    const { date, days, locale, settings, view } = calendar
    if (view() === "day" || view() === "resources")
      return formatDate(date(), locale())
    if (view() === "month" || (view() === "agenda" && !settings().agendaDays))
      return formatDate(date(), locale(), { month: "long", year: "numeric" })
    return formatDateRange(days()[0]!, days().at(-1)!, locale())
  }
  return (
    <h2
      data-slot="event-calendar-title"
      aria-live="polite"
      {...props}
      class={cn("font-medium", props.class)}
    >
      {title()}
    </h2>
  )
}

type ButtonProps = ComponentProps<typeof Button>

/** Goes to today. */
const EventCalendarToday = (props: ButtonProps) => {
  const calendar = useContext(EventCalendarContext)
  return (
    <Button
      variant="outline"
      onClick={() => calendar.setDate(calendar.today())}
      {...props}
    >
      {props.children ?? calendar.labels().today}
    </Button>
  )
}

const StepButton = (
  props: ButtonProps & { by: 1 | -1; label: string; icon: string }
) => {
  const others = omit(props, "by", "children", "icon", "label")
  const { date, setDate, settings, view } = useContext(EventCalendarContext)
  const step = () => {
    const { agendaDays, dayCount } = settings()
    const days = {
      month: undefined,
      week: 7,
      days: dayCount,
      day: 1,
      resources: 1,
      agenda: agendaDays
    }[view()]
    setDate(
      days ? addDays(date(), days * props.by) : addMonths(date(), props.by)
    )
  }
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={props.label}
      onClick={step}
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

/** Goes back by as much as the view shows. */
const EventCalendarPrevious = (props: ButtonProps) => {
  const calendar = useContext(EventCalendarContext)
  return (
    <StepButton
      {...props}
      by={-1}
      label={calendar.labels().previous}
      icon="m15 18-6-6 6-6"
    />
  )
}

/** Goes on by as much as the view shows. */
const EventCalendarNext = (props: ButtonProps) => {
  const calendar = useContext(EventCalendarContext)
  return (
    <StepButton
      {...props}
      by={1}
      label={calendar.labels().next}
      icon="m9 18 6-6-6-6"
    />
  )
}

const allViews: EventCalendarView[] = ["month", "week", "day", "agenda"]
const resourceViews: EventCalendarView[] = [
  "month",
  "week",
  "day",
  "resources",
  "agenda"
]

type EventCalendarViewsProps = Omit<
  ComponentProps<typeof ToggleGroup>,
  "defaultValue" | "onValueChange" | "value"
> & {
  /**
   * The views to choose from. Defaults to all but "days", and "resources" only
   * when there are some.
   */
  views?: EventCalendarView[]
}

const EventCalendarViews = (props: EventCalendarViewsProps) => {
  const others = omit(props, "views")
  const calendar = useContext(EventCalendarContext)
  return (
    <ToggleGroup
      variant="outline"
      aria-label={calendar.labels().view}
      {...others}
      deselectable={false}
      value={[calendar.view()]}
      onValueChange={([view]) => calendar.setView(view as EventCalendarView)}
    >
      <For
        each={
          props.views ??
          (calendar.resources().length > 0 || calendar.view() === "resources"
            ? resourceViews
            : allViews)
        }
      >
        {(view) => (
          <ToggleGroupItem value={view}>
            {view === "days"
              ? calendar.labels().days(calendar.settings().dayCount)
              : calendar.labels()[view]}
          </ToggleGroupItem>
        )}
      </For>
    </ToggleGroup>
  )
}

export {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  EventCalendarToday,
  EventCalendarViews,
  type EventCalendarChange,
  type EventCalendarContentProps,
  type EventCalendarEvent,
  type EventCalendarLabels,
  type EventCalendarProps,
  type EventCalendarRange,
  type EventCalendarResource,
  type EventCalendarView,
  type EventCalendarViewsProps
}
