import { expect, it } from "vitest"

import { toClock, toInstant, toInstants } from "./time-zone"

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

it("keeps the length of an event when the clock changes in it", () => {
  // From 2:30 to 3:00 on the day that has no 2:30.
  expect(
    toInstants({ start: "2026-03-29T02:30", end: "2026-03-29T03:00" }, zone)
  ).toEqual({
    start: "2026-03-29T01:30:00.000Z",
    end: "2026-03-29T02:00:00.000Z"
  })
  // It starts later now, at the 2:30 that the day doesn't have.
  expect(
    toInstants({ start: "2026-03-29T02:30", end: "2026-03-29T03:30" }, zone, {
      start: "2026-03-29T00:00:00Z",
      end: "2026-03-29T01:30:00Z"
    })
  ).toEqual({
    start: "2026-03-29T01:30:00.000Z",
    end: "2026-03-29T02:30:00.000Z"
  })
  // From the first 2:45 to the second 2:15, a day later.
  expect(
    toInstants({ start: "2026-10-26T02:45", end: "2026-10-26T02:15" }, zone, {
      start: "2026-10-25T00:45:00Z",
      end: "2026-10-25T01:15:00Z"
    })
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
