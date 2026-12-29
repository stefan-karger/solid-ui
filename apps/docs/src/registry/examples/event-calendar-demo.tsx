import { createSignal } from "solid-js"

import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  EventCalendarToday,
  EventCalendarViews,
  type EventCalendarEvent
} from "~/registry/ui/event-calendar"

const initial: EventCalendarEvent[] = [
  {
    id: "standup",
    title: "Standup",
    start: "2026-12-07T09:00",
    end: "2026-12-07T09:30"
  },
  {
    id: "review",
    title: "Design review",
    start: "2026-12-09T10:00",
    end: "2026-12-09T11:30",
    color: "var(--chart-2)"
  },
  {
    id: "interview",
    title: "Interview",
    start: "2026-12-09T11:00",
    end: "2026-12-09T12:00",
    color: "var(--chart-4)"
  },
  {
    id: "lunch",
    title: "Team lunch",
    start: "2026-12-09T12:30",
    end: "2026-12-09T13:30"
  },
  {
    id: "call",
    title: "Call with Lisbon",
    start: "2026-12-09T16:00",
    end: "2026-12-09T16:45",
    color: "var(--chart-2)"
  },
  {
    id: "conference",
    title: "Conference",
    start: "2026-12-10",
    end: "2026-12-15",
    color: "var(--chart-4)"
  },
  {
    id: "deploy",
    title: "Night deploy",
    start: "2026-12-10T22:00",
    end: "2026-12-11T01:00",
    color: "var(--destructive)"
  },
  {
    id: "holidays",
    title: "Office closed",
    start: "2026-12-24",
    end: "2027-01-02",
    disabled: true
  }
]

export default function EventCalendarDemo() {
  const [events, setEvents] = createSignal(initial)
  let created = 0

  return (
    <EventCalendar
      events={events()}
      onEventsChange={(next) => setEvents(next)}
      onEventCreate={(range) =>
        setEvents((all) => [
          ...all,
          { ...range, id: `new-${++created}`, title: "New event" }
        ])
      }
      defaultDate="2026-12-09"
      defaultView="week"
      class="h-144 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarToday />
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
        <EventCalendarViews class="ms-auto" />
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
