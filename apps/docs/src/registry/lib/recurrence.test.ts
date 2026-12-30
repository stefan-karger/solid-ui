import { expect, it } from "vitest"

import { expandEvents } from "./recurrence"

const starts = (
  start: string,
  recurrence: string,
  range: [string, string],
  more: object = {},
  zone?: string
) =>
  expandEvents(
    [{ id: "a", start, end: start, recurrence, ...more }],
    { start: range[0], end: range[1] },
    zone
  )
    .map((event) => event.start)
    // The days around the range are there for other time zones.
    .filter((day) => day >= range[0] && day < range[1])

it.each([
  ["2026-12-29", "FREQ=DAILY;INTERVAL=2", ["2026-12-29", "2026-12-31"]],
  ["2026-12-14", "FREQ=WEEKLY", ["2026-12-14", "2026-12-21", "2026-12-28"]],
  [
    "2026-12-16",
    "RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;COUNT=3",
    ["2026-12-16", "2026-12-28", "2026-12-30"]
  ],
  // Months without a 31st are left out.
  ["2026-08-31", "FREQ=MONTHLY", ["2026-08-31", "2026-10-31", "2026-12-31"]],
  ["2026-11-01", "FREQ=MONTHLY;BYMONTHDAY=-1", ["2026-11-30", "2026-12-31"]],
  ["2026-11-01", "FREQ=MONTHLY;BYDAY=2TU", ["2026-11-10", "2026-12-08"]],
  ["2026-11-01", "FREQ=MONTHLY;BYDAY=-1FR", ["2026-11-27", "2026-12-25"]],
  [
    "2026-11-01",
    "FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1",
    ["2026-11-30", "2026-12-31"]
  ],
  ["2024-02-29", "FREQ=YEARLY", []],
  ["2020-01-01", "FREQ=YEARLY;BYMONTH=11;BYDAY=4TH", ["2026-11-26"]],
  [
    "2026-12-28",
    "FREQ=DAILY;UNTIL=20261230",
    ["2026-12-28", "2026-12-29", "2026-12-30"]
  ]
])("finds the days from %s with %s", (start, rule, days) => {
  expect(starts(start, rule, ["2026-01-01", "2027-01-01"])).toEqual(days)
})

it("counts from the start, also when that is long before the range", () => {
  const range: [string, string] = ["2026-01-05", "2026-01-12"]
  expect(starts("2025-12-01", "FREQ=WEEKLY;COUNT=6", range)).toEqual([
    "2026-01-05"
  ])
  expect(starts("2025-12-01", "FREQ=WEEKLY;COUNT=5", range)).toEqual([])
  expect(starts("1990-01-01", "FREQ=WEEKLY", range)).toEqual(["2026-01-05"])
})

it("repeats at the same time of its own time zone", () => {
  // New York sets its clock three weeks before Berlin does.
  const event = { end: "2026-03-02T14:30:00Z", timeZone: "America/New_York" }
  expect(
    starts(
      "2026-03-02T14:00:00Z",
      "FREQ=WEEKLY;UNTIL=20260316T130000Z",
      ["2026-03-01", "2026-04-01"],
      event,
      "Europe/Berlin"
    )
  ).toEqual([
    "2026-03-02T14:00:00Z",
    "2026-03-09T13:00:00.000Z",
    "2026-03-16T13:00:00.000Z"
  ])
})

it("stops at an instant in the hour that a clock shows twice", () => {
  const event = { end: "2026-10-18T01:00:00Z", timeZone: "Europe/Berlin" }
  expect(
    starts(
      "2026-10-18T00:30:00Z",
      "FREQ=WEEKLY;UNTIL=20261025T010000Z",
      ["2026-10-01", "2026-12-01"],
      event
    )
  ).toEqual(["2026-10-18T00:30:00Z", "2026-10-25T00:30:00.000Z"])
  expect(
    starts("2026-12-01T14:00:30Z", "FREQ=DAILY;UNTIL=20261202T140059Z", [
      "2026-12-01",
      "2026-12-31"
    ])
  ).toHaveLength(2)
})

it("keeps the first occurrence in the hour that a clock shows twice", () => {
  const start = "2026-10-25T01:30:00Z"
  const range: [string, string] = ["2026-10-25", "2026-10-26"]
  const more = { end: "2026-10-25T02:30:00Z", timeZone: "Europe/Berlin" }
  expect(starts(start, "FREQ=DAILY", range, more)).toEqual([start])
  expect(
    starts(start, "FREQ=DAILY", range, { ...more, exdates: [start] })
  ).toEqual([])
})

it.each([
  "FREQ=DAILY;UNTIL=2026-12-30",
  "FREQ=DAILY;INTERVAL=0",
  "FREQ=HOURLY"
])("refuses %s", (rule) => {
  expect(() =>
    starts("2026-12-01", rule, ["2026-12-01", "2027-01-01"])
  ).toThrow(rule)
})

it("leaves out dates and gives way to a changed occurrence", () => {
  const range = { start: "2026-12-07", end: "2026-12-28" }
  const events = expandEvents(
    [
      {
        id: "a",
        start: "2026-12-07T09:00",
        end: "2026-12-07T10:00",
        recurrence: "FREQ=WEEKLY",
        exdates: ["2026-12-14T09:00"]
      },
      {
        id: "b",
        start: "2026-12-22T11:00",
        end: "2026-12-22T12:00",
        recurringEventId: "a",
        originalStart: "2026-12-21T09:00"
      }
    ],
    range
  )
  expect(events.map(({ start }) => start)).toEqual([
    "2026-12-07T09:00",
    "2026-12-28T09:00",
    "2026-12-22T11:00"
  ])
  expect(events[0]).toEqual({
    id: "a@2026-12-07T09:00",
    start: "2026-12-07T09:00",
    end: "2026-12-07T10:00",
    recurringEventId: "a",
    originalStart: "2026-12-07T09:00"
  })
})
