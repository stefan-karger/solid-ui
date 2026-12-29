import { expect, it } from "vitest"

import { toClock, toClocks, toInstant, toInstants } from "./time-zone"

const zone = "Europe/Berlin"

it("reads clocks on both sides of a day and of a half-hour offset", () => {
  expect(toClock("2026-12-29T23:30:00Z", zone)).toBe("2026-12-30T00:30")
  expect(toClock("2026-12-29T23:30:00Z", "Asia/Kolkata")).toBe(
    "2026-12-30T05:00"
  )
  expect(toInstant("2026-12-30T05:00", "Asia/Kolkata")).toBe(
    "2026-12-29T23:30:00.000Z"
  )
})

it("moves a time on that the clock skips", () => {
  const instant = toInstant("2026-03-29T02:30", zone)
  expect(instant).toBe("2026-03-29T01:30:00.000Z")
  expect(toClock(instant, zone)).toBe("2026-03-29T03:30")
})

it("takes the first of two equal times, or the one with the offset it had", () => {
  expect(toInstant("2026-10-25T02:30", zone)).toBe("2026-10-25T00:30:00.000Z")
  expect(toInstant("2026-10-25T02:30", zone, "2026-10-25T01:15:00Z")).toBe(
    "2026-10-25T01:30:00.000Z"
  )
  // An offset from another season doesn't fit.
  expect(toInstant("2026-07-01T09:00", zone, "2026-12-29T08:00:00Z")).toBe(
    "2026-07-01T07:00:00.000Z"
  )
})

it("keeps the length of events that start at a time the clock skips", () => {
  const near = { start: "2026-03-29T00:00:00Z", end: "2026-03-29T01:30:00Z" }
  const at = (start: string, end: string, last?: typeof near) =>
    toInstants(
      { start: `2026-03-29T${start}`, end: `2026-03-29T${end}` },
      zone,
      last
    )
  for (const [end, instant] of [
    ["03:00", "02:00"],
    ["03:30", "02:30"],
    ["03:45", "02:45"]
  ] as const)
    expect(at("02:30", end)).toEqual({
      start: "2026-03-29T01:30:00.000Z",
      end: `2026-03-29T${instant}:00.000Z`
    })
  // Only the start changed, so the end stays, unless it would come first.
  expect(
    at("02:30", "05:00", { ...near, end: "2026-03-29T03:00:00Z" }).end
  ).toBe("2026-03-29T03:00:00.000Z")
  expect(at("02:30", "03:30", near).end).toBe("2026-03-29T02:30:00.000Z")
})

it("shows and changes the length of an event when the clock is set back in it", () => {
  // From the first 2:45 to the second 2:15.
  const event = { start: "2026-10-25T00:45:00Z", end: "2026-10-25T01:15:00Z" }
  expect(toClocks(event, zone)).toEqual({
    start: "2026-10-25T02:45",
    end: "2026-10-25T03:15"
  })
  // It ends 15 minutes sooner, and then moves on by a day.
  expect(
    toInstants(
      { start: "2026-10-25T02:45", end: "2026-10-25T03:00" },
      zone,
      event
    )
  ).toEqual({
    start: "2026-10-25T00:45:00.000Z",
    end: "2026-10-25T01:00:00.000Z"
  })
  expect(
    toInstants(
      { start: "2026-10-26T02:45", end: "2026-10-26T03:15" },
      zone,
      event
    )
  ).toEqual({
    start: "2026-10-26T01:45:00.000Z",
    end: "2026-10-26T02:15:00.000Z"
  })
})

it("follows the clock on the days it changes", () => {
  for (const day of ["2026-03-29", "2026-10-25"])
    for (const time of ["00:00", "01:59", "03:00", "23:45"]) {
      expect(toInstant(`${day}T${time}:00`, zone)).toBe(
        toInstant(`${day}T${time}`, zone)
      )
      expect(toClock(toInstant(`${day}T${time}`, zone), zone)).toBe(
        `${day}T${time}`
      )
    }
})
