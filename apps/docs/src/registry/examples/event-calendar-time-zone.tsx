import { createSignal, For } from "solid-js"

import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  type EventCalendarEvent
} from "~/registry/ui/event-calendar"
import { NativeSelect, NativeSelectOption } from "~/registry/ui/native-select"

const zones = [
  "America/New_York",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Tokyo"
]

export default function EventCalendarTimeZone() {
  const [timeZone, setTimeZone] = createSignal("Europe/Berlin")
  const [events, setEvents] = createSignal<EventCalendarEvent[]>([
    {
      id: "planning",
      title: "Team planning",
      start: "2026-12-15T13:00:00Z",
      end: "2026-12-15T14:00:00Z"
    },
    {
      id: "release",
      title: "Release",
      start: "2026-12-16T15:30:00Z",
      end: "2026-12-16T17:00:00Z",
      color: "var(--chart-2)"
    },
    {
      id: "offsite",
      title: "Offsite",
      start: "2026-12-17",
      end: "2026-12-19",
      color: "var(--chart-4)"
    }
  ])

  return (
    <EventCalendar
      timeZone={timeZone()}
      events={events()}
      onEventsChange={(next) => setEvents(next)}
      onEventCreate={(range) =>
        setEvents((all) => [
          ...all,
          { ...range, id: crypto.randomUUID(), title: "Call" }
        ])
      }
      defaultView="week"
      scrollToHour={11}
      defaultDate="2026-12-15"
      class="h-144 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
        <NativeSelect
          aria-label="Time zone"
          class="ms-auto"
          value={timeZone()}
          onChange={(event) => setTimeZone(event.currentTarget.value)}
        >
          <For each={zones}>
            {(zone) => (
              <NativeSelectOption value={zone}>
                {zone.replace("_", " ")}
              </NativeSelectOption>
            )}
          </For>
        </NativeSelect>
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
