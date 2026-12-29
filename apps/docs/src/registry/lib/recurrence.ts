import {
  addDays,
  addMonths,
  daysBetween,
  daysInMonth,
  startOfMonth,
  startOfWeek,
  weekday
} from "@ui-sdk/core/date"

import { isInstant, toClocks, toInstants } from "~/registry/lib/time-zone"

// Finds the times of an event that repeats by a rule of iCalendar (RFC 5545),
// like "FREQ=WEEKLY;BYDAY=MO,WE".

type Repeating = {
  id: string
  start: string
  end: string
  recurrence?: string | undefined
  exdates?: string[] | undefined
  timeZone?: string | undefined
  recurringEventId?: string | undefined
  originalStart?: string | undefined
}

const weekdays = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"]
const parts = [
  "FREQ",
  "INTERVAL",
  "COUNT",
  "UNTIL",
  "BYDAY",
  "BYMONTHDAY",
  "BYMONTH",
  "BYSETPOS",
  "WKST"
]

const parseRule = (text: string) => {
  const values = new Map(
    text
      .replace(/^RRULE:/i, "")
      .toUpperCase()
      .split(";")
      .filter(Boolean)
      .map((part) => part.split("=") as [string, string])
  )
  const interval = Number(values.get("INTERVAL") ?? 1)
  const count = Number(values.get("COUNT") ?? Infinity)
  const until = values.get("UNTIL")
  const isValid =
    Number.isInteger(interval) &&
    interval > 0 &&
    (count === Infinity || Number.isInteger(count)) &&
    (!until || /^\d{8}(?:T\d{6}Z?)?$/.test(until)) &&
    [...values.keys()].every((name) => parts.includes(name))
  if (!isValid) throw new Error(`"${text}" isn't a rule that is supported.`)
  const numbers = (name: string) => values.get(name)?.split(",").map(Number)
  const [, year, month, day, hour, minute, second] =
    until?.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d))?/) ?? []
  return {
    freq: values.get("FREQ"),
    interval,
    count,
    until:
      year &&
      `${year}-${month}-${day}${hour ? `T${hour}:${minute}:${second}` : ""}`,
    isUntilInstant: until?.endsWith("Z") === true,
    byDay: values
      .get("BYDAY")
      ?.split(",")
      .map((value) => ({
        weekday: weekdays.indexOf(value.slice(-2)),
        nth: Number(value.slice(0, -2))
      })),
    byMonthDay: numbers("BYMONTHDAY"),
    byMonth: numbers("BYMONTH")?.sort((a, b) => a - b),
    bySetPos: numbers("BYSETPOS"),
    weekStartsOn: Math.max(weekdays.indexOf(values.get("WKST") ?? "MO"), 0)
  }
}
type Rule = ReturnType<typeof parseRule>

const daysFrom = (first: string, count: number) =>
  Array.from({ length: count }, (_, index) => addDays(first, index))
const monthOf = (day: string) => Number(day.slice(5, 7))
const dateOf = (day: string) => Number(day.slice(8, 10))
const lengthOf = (month: string) =>
  daysInMonth(Number(month.slice(0, 4)), monthOf(month))

/** The days that a rule picks from the days of a week, a month or a year. */
const pick = (days: string[], { byDay, byMonth, byMonthDay }: Rule) =>
  days.filter((day, index) => {
    if (byMonth && !byMonth.includes(monthOf(day))) return false
    const date = dateOf(day)
    const isDate =
      !byMonthDay ||
      byMonthDay.includes(date) ||
      byMonthDay.includes(date - lengthOf(day) - 1)
    const isWeekday =
      !byDay ||
      byDay.some(
        ({ weekday: other, nth }) =>
          other === weekday(day) &&
          (nth === 0 ||
            nth === Math.ceil((index + 1) / 7) ||
            nth === -Math.ceil((days.length - index) / 7))
      )
    return isDate && isWeekday
  })

/** The steps of a rule: when each starts, how long it is at most, its days. */
const stepsOf = (start: string, given: Rule) => {
  const rule = { ...given }
  const { freq, interval } = rule
  const month = startOfMonth(start)
  if (freq === "DAILY")
    return {
      at: (step: number) => addDays(start, step * interval),
      most: interval,
      days: (first: string) => pick([first], rule)
    }
  if (freq === "WEEKLY") {
    rule.byDay ??= [{ weekday: weekday(start), nth: 0 }]
    const week = startOfWeek(start, rule.weekStartsOn)
    return {
      at: (step: number) => addDays(week, step * interval * 7),
      most: interval * 7,
      days: (first: string) => pick(daysFrom(first, 7), rule)
    }
  }
  const isYear = freq === "YEARLY"
  if (!isYear && freq !== "MONTHLY")
    throw new Error(`"FREQ=${freq}" isn't supported.`)
  if (!rule.byDay && !rule.byMonthDay) {
    rule.byMonthDay = [dateOf(start)]
    if (isYear) rule.byMonth ??= [monthOf(start)]
  }
  if (!isYear)
    return {
      at: (step: number) => addMonths(month, step * interval),
      most: interval * 31,
      days: (first: string) => pick(daysFrom(first, lengthOf(first)), rule)
    }
  const january = `${start.slice(0, 4)}-01-01`
  return {
    at: (step: number) => addMonths(january, step * interval * 12),
    most: interval * 366,
    // "The second Monday" is one of the month if the rule names months.
    days: (first: string) =>
      rule.byMonth
        ? rule.byMonth.flatMap((number) => {
            const month = addMonths(first, number - 1)
            return pick(daysFrom(month, lengthOf(month)), rule)
          })
        : pick(daysFrom(first, daysBetween(first, addMonths(first, 12))), rule)
  }
}

/** The days between two others on which an event starts again. */
const startsBetween = (
  start: string,
  rule: Rule,
  until: string | undefined,
  from: string,
  to: string
) => {
  const first = start.slice(0, 10)
  const { at, days, most } = stepsOf(first, rule)
  const starts: string[] = []
  let count = 0
  // Without a count, it can skip the time before.
  const skipped = Math.floor(daysBetween(at(0), from) / most) - 1
  for (
    let step = rule.count === Infinity ? Math.max(skipped, 0) : 0;
    at(step) <= to;
    step++
  ) {
    const all = days(at(step))
    for (const [index, day] of all.entries()) {
      const isPicked =
        !rule.bySetPos ||
        rule.bySetPos.includes(index + 1) ||
        rule.bySetPos.includes(index - all.length)
      if (!isPicked || day < first) continue
      if (day > to || ++count > rule.count) return starts
      if (until && `${day}${start.slice(10)}`.slice(0, until.length) > until)
        return starts
      if (day >= from) starts.push(day)
    }
  }
  return starts
}

const keyOf = (time: string) =>
  isInstant(time) ? Date.parse(time) : time.slice(0, 16)

/**
 * The id of an event in the calendar. A changed occurrence keeps the one it had
 * when the app stores it with another.
 */
const idOf = ({ id, originalStart, recurringEventId }: Repeating) =>
  originalStart ? `${recurringEventId}@${keyOf(originalStart)}` : id

/**
 * Replaces events that repeat by their occurrences around a range of days.
 * Events with `recurringEventId` and `originalStart` stand for one of them.
 */
const expandEvents = <T extends Repeating>(
  events: T[],
  range: { start: string; end: string },
  zone?: string
): T[] => {
  const changed = new Set(
    events.filter((event) => event.originalStart).map(idOf)
  )
  return events.flatMap((event) => {
    if (!event.recurrence) return event
    const { exdates, recurrence, ...rest } = event
    const rule = parseRule(recurrence)
    // It repeats at the time that a clock in its own time zone shows.
    const timeZone = isInstant(event.start)
      ? (event.timeZone ?? zone)
      : undefined
    const { start, end } = timeZone ? toClocks(event, timeZone) : event
    // An instant is compared as one, since the clock can show it twice.
    const last =
      rule.until && rule.isUntilInstant && isInstant(event.start)
        ? Date.parse(`${rule.until}Z`)
        : undefined
    const until = last ? undefined : rule.until
    const length = daysBetween(start.slice(0, 10), end.slice(0, 10))
    // Another time zone can be more than a day away.
    const from = addDays(range.start, -length - 2)
    const most = last ? addDays(rule.until!.slice(0, 10), 1) : "9999"
    const to = [addDays(range.end, 1), most].sort()[0]!
    const left = new Set(exdates?.map(keyOf))
    return startsBetween(start, rule, until, from, to).flatMap((day) => {
      const clocks = {
        start: `${day}${start.slice(10)}`,
        end: `${addDays(day, length)}${end.slice(10)}`
      }
      // The first keeps its instants, since the clock can show them twice.
      const times =
        clocks.start === start
          ? { start: event.start, end: event.end }
          : timeZone
            ? toInstants(clocks, timeZone)
            : clocks
      const key = keyOf(times.start)
      if (last && Number(key) > last) return []
      if (left.has(key) || changed.has(`${event.id}@${key}`)) return []
      return {
        ...rest,
        ...times,
        id: `${event.id}@${times.start}`,
        recurringEventId: event.id,
        originalStart: times.start
      } as unknown as T
    })
  })
}

export { expandEvents, idOf }
