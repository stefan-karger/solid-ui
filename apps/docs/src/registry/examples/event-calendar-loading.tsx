import { addDays } from "@ui-sdk/core/date"
import { createSignal } from "solid-js"

import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  EventCalendarViews,
  type EventCalendarEvent,
  type EventCalendarRange
} from "~/registry/ui/event-calendar"

// Stands in for a request to your server.
const loadEvents = async ({ start, end }: EventCalendarRange) => {
  await new Promise((resolve) => setTimeout(resolve, 800))
  const events: EventCalendarEvent[] = []
  for (let day = start; day < end; day = addDays(day, 3))
    events.push({
      id: day,
      title: "Shift",
      start: `${day}T09:00`,
      end: `${day}T12:00`
    })
  return events
}

export default function EventCalendarLoading() {
  const [events, setEvents] = createSignal<EventCalendarEvent[]>([])
  const [isLoading, setIsLoading] = createSignal(false)
  let shown: EventCalendarRange | undefined

  const load = async (range: EventCalendarRange) => {
    shown = range
    setIsLoading(true)
    const next = await loadEvents(range)
    // People can be on another page by now.
    if (shown !== range) return
    setEvents(next)
    setIsLoading(false)
  }

  return (
    <EventCalendar
      events={events()}
      // The events that arrive would undo a change.
      onEventsChange={isLoading() ? undefined : (next) => setEvents(next)}
      onRangeChange={(range) => void load(range)}
      defaultDate="2026-12-15"
      class="h-144 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
        <EventCalendarViews views={["month", "agenda"]} class="ms-auto" />
      </EventCalendarHeader>
      <EventCalendarContent aria-busy={isLoading() ? "true" : "false"} />
    </EventCalendar>
  )
}
