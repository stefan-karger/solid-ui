import { createSignal } from "solid-js"

import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  type EventCalendarEvent,
  type EventCalendarRange
} from "~/registry/ui/event-calendar"

// An all-day event starts at midnight.
const at = (time: string) => (time.length === 10 ? `${time}T00:00` : time)

export default function EventCalendarRules() {
  const [bookings, setBookings] = createSignal<EventCalendarEvent[]>([
    {
      id: "interview",
      title: "Interview",
      start: "2026-12-15T09:00",
      end: "2026-12-15T10:30"
    },
    {
      id: "workshop",
      title: "Workshop",
      start: "2026-12-16T10:00",
      end: "2026-12-16T13:00"
    },
    {
      id: "cleaning",
      title: "Cleaning",
      start: "2026-12-17T08:00",
      end: "2026-12-17T09:00",
      disabled: true
    }
  ])
  const isFree = (range: EventCalendarRange, id?: string) =>
    bookings().every(
      (other) =>
        other.id === id ||
        at(range.end) <= at(other.start) ||
        at(range.start) >= at(other.end)
    )

  return (
    <EventCalendar
      events={bookings()}
      onEventsChange={(next) => setBookings(next)}
      canChange={({ event }) => isFree(event, event.id)}
      onEventCreate={(range) =>
        setBookings((all) => [
          ...all,
          { ...range, id: crypto.randomUUID(), title: "Booked" }
        ])
      }
      canCreate={(range) => isFree(range)}
      defaultView="week"
      defaultDate="2026-12-15"
      class="h-128 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
