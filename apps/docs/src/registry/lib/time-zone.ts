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

/** The instants of a start and an end, near those that they had. */
const toInstants = (
  { start, end }: Times,
  timeZone: string,
  near?: Times
): Times => {
  const from = toInstant(start, timeZone, near?.start)
  const to = toInstant(end, timeZone, near?.end)
  if (Date.parse(to) > Date.parse(from)) return { start: from, end: to }
  // The clock is set in between, so the length counts: the one it shows, or
  // the one from before when it shows an end before the start.
  const shown = Date.parse(`${end}Z`) - Date.parse(`${start}Z`)
  const length =
    shown > 0 || !near ? shown : Date.parse(near.end) - Date.parse(near.start)
  return {
    start: from,
    end: new Date(Date.parse(from) + length).toISOString()
  }
}

export { isInstant, toClock, toInstant, toInstants }
