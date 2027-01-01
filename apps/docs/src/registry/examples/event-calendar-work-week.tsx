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

export default function EventCalendarWorkWeek() {
  const [events, setEvents] = createSignal<EventCalendarEvent[]>([
    {
      id: "checkup",
      title: "Checkup",
      start: "2026-12-14T09:00",
      end: "2026-12-14T09:30"
    },
    {
      id: "vaccination",
      title: "Vaccination",
      start: "2026-12-15T10:30",
      end: "2026-12-15T11:00"
    },
    {
      id: "surgery",
      title: "Surgery",
      start: "2026-12-17T13:00",
      end: "2026-12-17T16:00",
      color: "var(--chart-4)"
    }
  ])

  return (
    <EventCalendar
      events={events()}
      onEventsChange={(next) => setEvents(next)}
      onEventCreate={(range) =>
        setEvents((all) => [
          ...all,
          { ...range, id: crypto.randomUUID(), title: "Appointment" }
        ])
      }
      weekStartsOn={1}
      weekLength={5}
      startHour={8}
      endHour={18}
      interval={30}
      defaultView="week"
      defaultDate="2026-12-15"
      class="h-144 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
        <EventCalendarViews views={["week", "days", "day"]} class="ms-auto" />
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
