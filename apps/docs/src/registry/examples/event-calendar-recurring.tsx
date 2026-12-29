import { createSignal } from "solid-js"

import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  EventCalendarViews,
  type EventCalendarEvent
} from "~/registry/ui/event-calendar"

export default function EventCalendarRecurring() {
  const [events, setEvents] = createSignal<EventCalendarEvent[]>([
    {
      id: "planning",
      title: "Planning",
      start: "2026-11-30T09:00",
      end: "2026-11-30T10:00",
      recurrence: "FREQ=WEEKLY;BYDAY=MO",
      // A day off
      exdates: ["2026-12-21T09:00"]
    },
    {
      id: "training",
      title: "Training",
      start: "2026-12-02T12:00",
      end: "2026-12-02T13:00",
      recurrence: "FREQ=WEEKLY;INTERVAL=2;BYDAY=WE",
      color: "var(--chart-2)"
    },
    {
      id: "demo",
      title: "Demo day",
      start: "2026-01-29",
      end: "2026-01-30",
      recurrence: "FREQ=MONTHLY;BYDAY=-1TH",
      color: "var(--chart-4)"
    }
  ])

  return (
    <EventCalendar
      events={events()}
      onEventsChange={(next) => setEvents(next)}
      defaultDate="2026-12-15"
      class="h-176 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
        <EventCalendarViews class="ms-auto" />
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
