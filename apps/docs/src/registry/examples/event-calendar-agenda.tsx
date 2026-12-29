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

const events: EventCalendarEvent[] = [
  {
    id: "standup",
    title: "Standup",
    start: "2026-12-14T09:00",
    end: "2026-12-14T09:15",
    recurrence: "FREQ=WEEKLY;BYDAY=MO,WE,FR"
  },
  {
    id: "fair",
    title: "Book fair",
    start: "2026-12-15",
    end: "2026-12-17",
    color: "var(--chart-4)"
  },
  {
    id: "dentist",
    title: "Dentist",
    start: "2026-12-17T15:30",
    end: "2026-12-17T16:15",
    color: "var(--chart-2)"
  }
]

export default function EventCalendarAgenda() {
  return (
    <EventCalendar
      events={events}
      defaultView="agenda"
      agendaDays={7}
      defaultDate="2026-12-14"
      class="h-96 w-full max-w-md"
    >
      <EventCalendarHeader>
        <EventCalendarTitle />
        <EventCalendarPrevious class="ms-auto" />
        <EventCalendarNext />
        <EventCalendarViews views={["agenda", "day"]} />
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
