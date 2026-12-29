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
  monthGrid,
  startOfMonth,
  startOfWeek,
  todayDate
} from "@ui-sdk/core/date"
import {
  createContext,
  createMemo,
  createSignal,
  For,
  Match,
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
import { Button } from "~/registry/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"
import { ToggleGroup, ToggleGroupItem } from "~/registry/ui/toggle-group"

type EventCalendarView = "month" | "week" | "day" | "agenda"

/**
 * Times are what a clock on the wall shows, like "2026-12-29T09:30", without a
 * time zone. All-day events have plain dates, like "2026-12-29". `end` is the
 * first moment after the event, so an all-day event ends on the next day.
 */
type EventCalendarRange = { start: string; end: string }

type EventCalendarEvent = EventCalendarRange & {
  id: string
  title: string
  /** Any CSS color. Defaults to the primary color. */
  color?: string
  /** Keeps the event from being moved, resized and deleted. */
  disabled?: boolean
}

type EventCalendarChange = {
  /** The event that changed, as it is now. */
  event: EventCalendarEvent
  action: "move" | "resize" | "delete"
}

const DAY = 1440
const HOURS = Array.from({ length: 24 }, (_, hour) => hour)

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

// Cuts events at midnight.
const toBlocks = (events: EventCalendarEvent[], days: string[]) =>
  events.flatMap((event) =>
    toSegments(event, days, DAY, (day) => {
      const start = minutesFrom(day, event.start)
      const end = minutesFrom(day, event.end)
      // An event without a length still needs a place to click.
      return [start, start < 0 ? end : Math.max(end, Math.min(start + 15, DAY))]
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

const defaultLabels = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  view: "View",
  month: "Month",
  week: "Week",
  day: "Day",
  agenda: "Agenda",
  allDay: "All day",
  newEvent: "New event",
  deleted: "Deleted",
  refused: "Not possible here",
  instructions:
    "Arrow keys move, Shift with an arrow key resizes, Delete removes.",
  noEvents: "No events this month.",
  more: (count: number) => `+${count} more`
}
type EventCalendarLabels = typeof defaultLabels

type CalendarContext = {
  events: Accessor<EventCalendarEvent[]>
  view: Accessor<EventCalendarView>
  setView: (view: EventCalendarView) => void
  date: Accessor<string>
  setDate: (date: string) => void
  /** Days of the week around the date. */
  week: Accessor<string[]>
  weekStartsOn: Accessor<number>
  locale: Accessor<string>
  labels: Accessor<EventCalendarLabels>
  /** The minutes that times snap to. */
  step: Accessor<number>
  /** The time now, once the page runs in a browser. */
  now: Accessor<string | undefined>
  change: Accessor<
    | ((events: EventCalendarEvent[], details: EventCalendarChange) => void)
    | undefined
  >
  canChange: (change: EventCalendarChange) => boolean
  create: Accessor<((range: EventCalendarRange) => void) | undefined>
  canCreate: (range: EventCalendarRange) => boolean
  open: Accessor<((event: EventCalendarEvent) => void) | undefined>
  time: (time: string, options?: Intl.DateTimeFormatOptions) => string
  describe: (event: EventCalendarEvent) => string
}
const EventCalendarContext = createContext<CalendarContext>()

type EventCalendarProps<T extends EventCalendarEvent> = Omit<
  ComponentProps<"div">,
  "class"
> & {
  class?: string
  events: T[]
  /** Runs when an event is moved, resized or deleted. Without it, they stay. */
  onEventsChange?: (
    events: T[],
    details: EventCalendarChange & { event: T }
  ) => void
  /** Whether a change can happen. It also runs while an event is dragged. */
  canChange?: (details: EventCalendarChange & { event: T }) => boolean
  /** Runs when people draw a time or click an empty one. */
  onEventCreate?: (range: EventCalendarRange) => void
  /** Whether people can create an event at a time. */
  canCreate?: (range: EventCalendarRange) => boolean
  onEventClick?: (event: T) => void
  view?: EventCalendarView
  defaultView?: EventCalendarView
  onViewChange?: (view: EventCalendarView) => void
  /** A day in the time that shows, like "2026-12-29". */
  date?: string
  /** Defaults to today. Pass it when the page is rendered on a server. */
  defaultDate?: string
  onDateChange?: (date: string) => void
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
    "canChange",
    "canCreate",
    "class",
    "date",
    "defaultDate",
    "defaultView",
    "events",
    "labels",
    "locale",
    "onDateChange",
    "onEventClick",
    "onEventCreate",
    "onEventsChange",
    "onViewChange",
    "step",
    "view",
    "weekStartsOn"
  )
  const [view, setView] = createSignal<EventCalendarView>(
    () => props.view ?? props.defaultView ?? "month"
  )
  const [date, setDate] = createSignal(
    () => props.date ?? props.defaultDate ?? todayDate()
  )
  const [now, setNow] = createSignal<string>()
  onSettled(() => {
    const tick = () => {
      const time = new Date()
      setNow(toTime(todayDate(), time.getHours() * 60 + time.getMinutes()))
    }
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
  // Bars go above the timed events of a day, which go by their start.
  const events = createMemo(() =>
    [...props.events].sort(
      (a, b) =>
        Number(isBar(b)) - Number(isBar(a)) ||
        Number(a.start > b.start) - Number(a.start < b.start)
    )
  )
  const week = createMemo(() => {
    const first = startOfWeek(date(), weekStartsOn())
    return Array.from({ length: 7 }, (_, index) => addDays(first, index))
  })
  const labels = createMemo(() => ({ ...defaultLabels, ...props.labels }))
  const context: CalendarContext = {
    events,
    week,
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
    weekStartsOn,
    locale,
    step: () => props.step ?? 15,
    now,
    change: () => props.onEventsChange as ReturnType<CalendarContext["change"]>,
    canChange: (change) =>
      props.canChange?.(change as Parameters<typeof props.canChange>[0]) ??
      true,
    create: () => props.onEventCreate,
    canCreate: (range) => props.canCreate?.(range) ?? true,
    open: () => props.onEventClick as ReturnType<CalendarContext["open"]>,
    time,
    describe(event) {
      const { start, end, title } = event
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
  const origin = () => options.tracks()[0]!
  const find = (id: string) =>
    calendar.events().find((event) => event.id === id)
  const toRange = ({ start, end }: EventCalendarRange) => ({
    start: minutesFrom(origin(), start),
    end: minutesFrom(origin(), end)
  })
  const toDrawn = (range: { start: number; end: number }) => {
    const at = (minutes: number) =>
      isDays ? addDays(origin(), minutes / DAY) : toTime(origin(), minutes)
    return { start: at(range.start), end: at(range.end) }
  }
  // Moves the ends by what changed, so all-day events keep plain dates.
  const place = (
    event: EventCalendarEvent,
    range: { start: number; end: number }
  ) => {
    const { start, end } = toRange(event)
    return {
      ...event,
      start: shift(event.start, range.start - start),
      end: shift(event.end, range.end - end)
    }
  }

  const drag = useRangeDrag({
    axis: options.axis,
    tracks: options.tracks,
    length: () => options.days() * DAY,
    step: () => (isDays ? DAY : calendar.step()),
    size: () => (isDays ? DAY : 60),
    // An event of a day would turn into a bar and leave the hours.
    max: () => (isDays ? Infinity : DAY - calendar.step()),
    range(id) {
      const event = find(id)
      return event && toRange(event)
    },
    isLocked: (id) => !calendar.change() || find(id)?.disabled === true,
    // Days can't change the length of an event that is shorter than one.
    canResize: (id) => !isDays || isBar(find(id)!),
    onChange(id, range, action) {
      const before = find(id)!
      const event = place(before, range)
      calendar.change()?.(
        calendar
          .events()
          .flatMap((other) =>
            other !== before ? other : action === "delete" ? [] : event
          ),
        { event, action }
      )
      const after = addDays(options.tracks().at(-1)!, options.days())
      const isOut = lastDay(event) < origin() || dayOf(event.start) >= after
      if (action !== "move" || !isOut) return
      // Follows the event, unless the app refused the change.
      onFlush(() => {
        if (find(id)?.start === event.start)
          calendar.setDate(dayOf(event.start))
      })
    },
    isAllowed: (id, range, action) =>
      action === "draw"
        ? calendar.canCreate(toDrawn(range))
        : calendar.canChange({ event: place(find(id)!, range), action }),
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
            edges={isBar(segment().event) ? "days" : undefined}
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
    const day = addDays(props.day, by)
    calendar.setDate(day)
    onFlush(() =>
      root.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus()
    )
  }
  return (
    <button
      type="button"
      data-slot="event-calendar-day"
      data-day={props.day}
      tabindex={props.isAlone || props.day === calendar.date() ? 0 : -1}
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

const MonthDay = (props: DayCellProps) => {
  const calendar = useContext(EventCalendarContext)
  return (
    <div
      class={cn(
        "flex flex-col items-center justify-between p-1 not-nth-7:border-e",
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

const AllDay = () => <span class="border-s" />

const MonthView = (props: { content: EventContent | undefined }) => {
  const calendar = useContext(EventCalendarContext)
  const weeks = createMemo(() =>
    monthGrid(startOfMonth(calendar.date()), {
      weekStartsOn: calendar.weekStartsOn(),
      fixedWeeks: false
    })
  )
  const firstDays = createMemo(() => weeks().map((week) => week[0]!))
  const drag = useEventDrag({ axis: "x", tracks: firstDays, days: () => 7 })
  const segments = createMemo(() => toBars(drag.events(), firstDays(), 7))
  const lanes = createMemo(() =>
    stackSpans(toBars(calendar.events(), firstDays(), 7))
  )
  return (
    <>
      <div
        aria-hidden="true"
        class="grid grid-cols-7 border-b text-center text-xs text-muted-foreground"
      >
        <For each={calendar.week()}>
          {(day) => (
            <span class="truncate py-2">
              {formatDate(day, calendar.locale(), { weekday: "short" })}
            </span>
          )}
        </For>
      </div>
      <div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <For each={weeks()}>
          {(week) => (
            <BarTrack
              drag={drag}
              segments={segments()}
              days={week}
              lanes={lanes()}
              max={3}
              top={2}
              content={props.content}
              class="min-h-34 flex-1 not-last:border-b"
              cell={MonthDay}
            />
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
        <For each={calendar.events().filter((event) => isOn(event, props.day))}>
          {(event) => <EventRow event={event} content={props.content} />}
        </For>
      </PopoverContent>
    </Popover>
  )
}

const TimeGrid = (props: { content: EventContent | undefined }) => {
  const calendar = useContext(EventCalendarContext)
  const days = createMemo(() =>
    calendar.view() === "day" ? [calendar.date()] : calendar.week()
  )
  const firstDay = createMemo(() => [days()[0]!])
  const barDrag = useEventDrag({
    axis: "x",
    tracks: firstDay,
    days: () => days().length
  })
  const toDayBars = (events: EventCalendarEvent[]) =>
    toBars(events.filter(isBar), firstDay(), days().length)
  const bars = createMemo(() => toDayBars(barDrag.events()))
  const lanes = createMemo(() => stackSpans(toDayBars(calendar.events())))
  const height = () =>
    Math.max(1, ...[...lanes().values()].map(({ lane }) => lane + 1)) * 1.5 +
    0.5

  const drag = useEventDrag({ axis: "y", tracks: days, days: () => 1 })
  const blocks = createMemo(() =>
    toBlocks(
      drag.events().filter((event) => !isBar(event)),
      days()
    )
  )
  const lanesOfBlocks = createMemo(() => stackSpans(blocks()))
  const styleOf = ({ id, start, end }: Segment): JSX.CSSProperties => {
    const { lane, lanes } = lanesOfBlocks().get(id)!
    return {
      top: `${(start / DAY) * 100}%`,
      height: `${((end - start) / DAY) * 100}%`,
      "inset-inline-start": `${(lane / lanes) * 100}%`,
      width: `${100 / lanes}%`
    }
  }

  let hours!: HTMLDivElement
  onSettled(() => {
    // Shows the day from half past seven.
    const scroller = hours.closest("[data-slot=event-calendar-times]")!
    scroller.scrollTop = (hours.clientHeight / 24) * 7.5
  })

  return (
    <div
      data-slot="event-calendar-times"
      class="min-h-0 flex-1 overflow-auto [--hour:4rem]"
    >
      <div
        class={cn("grid", days().length > 1 && "min-w-xl")}
        style={{
          "grid-template-columns": `4rem repeat(${days().length}, minmax(0, 1fr))`
        }}
      >
        <div class="sticky top-0 z-30 col-span-full grid grid-cols-subgrid border-b bg-background text-xs">
          <span class="sticky start-0 z-30 bg-background" />
          <For each={days()}>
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
          <span class="sticky start-0 z-30 border-t bg-background px-2 py-1.5 text-end text-muted-foreground">
            {calendar.labels().allDay}
          </span>
          <div
            class="border-t"
            style={{ "grid-column": "2 / -1", height: `${height()}rem` }}
          >
            <Show when={days()} keyed>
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
          class="sticky start-0 z-20 bg-background"
        >
          <For each={HOURS}>
            {(hour) => (
              <div class="h-(--hour) px-2 text-end text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                <Show when={hour > 0}>
                  <span class="block -translate-y-1/2">
                    {calendar.time(toTime(days()[0]!, hour * 60), {
                      hour: "numeric"
                    })}
                  </span>
                </Show>
              </div>
            )}
          </For>
        </div>
        <For each={days()}>
          {(day) => (
            <div
              data-slot="event-calendar-times-day"
              {...drag.track(day)}
              class="relative border-s bg-[linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[100%_var(--hour)] select-none"
            >
              <For
                each={blocks().filter((segment) => segment.track === day)}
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
              <Show when={calendar.now()?.startsWith(day)}>
                <span
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-x-0 z-10 h-0.5 -translate-y-1/2 bg-destructive"
                  style={{
                    top: `${(minutesOf(calendar.now()!) / DAY) * 100}%`
                  }}
                />
              </Show>
            </div>
          )}
        </For>
      </div>
    </div>
  )
}

const AgendaView = (props: { content: EventContent | undefined }) => {
  const calendar = useContext(EventCalendarContext)
  const days = createMemo(() =>
    monthGrid(startOfMonth(calendar.date()), { fixedWeeks: false })
      .flat()
      .filter((day) => isSameMonth(day, calendar.date()))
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
                  day: "numeric"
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

/** The month, week, day or agenda. */
const EventCalendarContent = <T extends EventCalendarEvent>(
  props: EventCalendarContentProps<T>
) => {
  const calendar = useContext(EventCalendarContext)
  const others = omit(props, "children", "class")
  const content = () => props.children as EventContent | undefined
  return (
    <div
      data-slot="event-calendar-content"
      data-view={calendar.view()}
      {...others}
      class={cn(
        "cn-event-calendar-content @container/calendar flex min-h-0 flex-1 flex-col overflow-hidden border bg-background",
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
    const [date, locale] = [calendar.date(), calendar.locale()]
    if (calendar.view() === "day") return formatDate(date, locale)
    if (calendar.view() === "week")
      return formatDateRange(calendar.week()[0]!, calendar.week()[6]!, locale)
    return formatDate(date, locale, { month: "long", year: "numeric" })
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
      onClick={() => calendar.setDate(todayDate())}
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
  const { date, setDate, view } = useContext(EventCalendarContext)
  const step = () => {
    if (view() === "week") setDate(addDays(date(), 7 * props.by))
    else if (view() === "day") setDate(addDays(date(), props.by))
    else setDate(addMonths(date(), props.by))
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

/** Goes back a month, a week or a day, as the view shows. */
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

/** Goes on a month, a week or a day, as the view shows. */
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

type EventCalendarViewsProps = Omit<
  ComponentProps<typeof ToggleGroup>,
  "defaultValue" | "onValueChange" | "value"
> & {
  /** The views to choose from. */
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
      <For each={props.views ?? allViews}>
        {(view) => (
          <ToggleGroupItem value={view}>
            {calendar.labels()[view]}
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
  type EventCalendarView,
  type EventCalendarViewsProps
}
