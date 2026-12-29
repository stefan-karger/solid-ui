// Turns instants, like "2026-12-29T08:30:00Z", into what a clock in a time zone
// shows, like "2026-12-29T09:30", and back.

const DAY = 86_400_000

const formatters = new Map<string | undefined, Intl.DateTimeFormat>()

const formatterOf = (timeZone: string | undefined) => {
  let formatter = formatters.get(timeZone)
  if (!formatter) {
    // Swedish writes dates and times like ISO does.
    formatter = new Intl.DateTimeFormat("sv-SE", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    })
    formatters.set(timeZone, formatter)
  }
  return formatter
}

const clockAt = (time: number, timeZone: string | undefined) =>
  formatterOf(timeZone).format(time).replace(" ", "T")

const offsetAt = (time: number, timeZone: string) => {
  const minute = Math.floor(time / 60_000) * 60_000
  return Date.parse(`${clockAt(minute, timeZone)}Z`) - minute
}

const addTo = (instant: string, length: number) =>
  new Date(Date.parse(instant) + length).toISOString()

/** Whether a time says its offset from UTC, like "Z" or "+01:00". */
const isInstant = (time: string) => /T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(time)

/** What a clock shows at an instant, in a time zone or in that of the device. */
const toClock = (instant: string, timeZone?: string) =>
  clockAt(Date.parse(instant), timeZone)

/**
 * The instant when a clock in a time zone shows a time. A clock that is set
 * back shows some times twice: this is the first, or the one with the offset of
 * `near`. A time that the clock skips moves on by as much as it skips.
 */
const toInstant = (clock: string, timeZone: string, near?: string) => {
  if (near && toClock(near, timeZone) === clock)
    return new Date(near).toISOString()
  const time = Date.parse(`${clock}Z`)
  const before = offsetAt(time - DAY, timeZone)
  const offsets = [before, offsetAt(time + DAY, timeZone)]
  if (near) offsets.unshift(offsetAt(Date.parse(near), timeZone))
  const offset = offsets.find(
    (offset) => clockAt(time - offset, timeZone) === clock.slice(0, 16)
  )
  return new Date(time - (offset ?? before)).toISOString()
}

type Times = { start: string; end: string }

/**
 * What a clock shows from a start to an end. When the clock is set back in
 * between and the end would come first, it shows the length instead.
 */
const toClocks = ({ start, end }: Times, timeZone: string): Times => {
  const from = toClock(start, timeZone)
  const to = toClock(end, timeZone)
  if (to > from) return { start: from, end: to }
  const length = Date.parse(end) - Date.parse(start)
  return { start: from, end: addTo(`${from}Z`, length).slice(0, 16) }
}

/** The instants of a start and an end, near those that they had. */
const toInstants = (
  { start, end }: Times,
  timeZone: string,
  near?: Times
): Times => {
  const from = toInstant(start, timeZone, near?.start)
  const to = toInstant(end, timeZone, near?.end)
  const last = near && toClocks(near, timeZone)
  // The length counts when the clock skips the start, unless only that changed,
  // and when it already did in what the clock showed.
  const isSkipped = toClock(from, timeZone) !== start && last?.end !== end
  const isLength = near && last?.end !== toClock(near.end, timeZone)
  if (!isSkipped && !isLength && Date.parse(to) > Date.parse(from))
    return { start: from, end: to }
  const length = Date.parse(`${end}Z`) - Date.parse(`${start}Z`)
  return { start: from, end: addTo(from, length) }
}

export { isInstant, toClock, toClocks, toInstant, toInstants }
