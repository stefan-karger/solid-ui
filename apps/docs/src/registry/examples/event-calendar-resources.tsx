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

const rooms = [
  { id: "garden", title: "Garden room" },
  { id: "library", title: "Library" },
  { id: "studio", title: "Studio" }
]

export default function EventCalendarResources() {
  const [events, setEvents] = createSignal<EventCalendarEvent[]>([
    {
      id: "interview",
      resourceId: "garden",
      title: "Interview",
      start: "2026-12-15T09:00",
      end: "2026-12-15T10:00"
    },
    {
      id: "workshop",
      resourceId: "library",
      title: "Workshop",
      start: "2026-12-15T09:30",
      end: "2026-12-15T12:00",
      color: "var(--chart-2)"
    },
    {
      id: "painting",
      resourceId: "studio",
      title: "Closed for painting",
      start: "2026-12-14",
      end: "2026-12-17",
      color: "var(--chart-4)"
    }
  ])

  return (
    <EventCalendar
      resources={rooms}
      events={events()}
      onEventsChange={(next) => setEvents(next)}
      onEventCreate={(range) =>
        setEvents((all) => [
          ...all,
          { ...range, id: crypto.randomUUID(), title: "Booking" }
        ])
      }
      defaultView="resources"
      defaultDate="2026-12-15"
      class="h-144 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
        <EventCalendarViews views={["resources", "week"]} class="ms-auto" />
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
