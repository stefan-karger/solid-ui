import { createSignal, For } from "solid-js"

import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  type EventCalendarEvent
} from "~/registry/ui/event-calendar"
import { ToggleGroup, ToggleGroupItem } from "~/registry/ui/toggle-group"

type Shift = EventCalendarEvent & { person: string }

const people = ["Ada", "Grace", "Linus"]
const colors = ["var(--chart-2)", "var(--chart-4)", "var(--chart-1)"]

const initial = [14, 15, 16, 17, 18].flatMap((day, index): Shift[] =>
  people.map((person, at) => {
    const start = 8 + ((index + at) % 3) * 3
    const toTime = (hour: number) =>
      `2026-12-${day}T${String(hour).padStart(2, "0")}:00`
    return {
      id: `${day}-${person}`,
      title: "Support",
      person,
      start: toTime(start),
      end: toTime(start + 3),
      color: colors[at]!
    }
  })
)

export default function EventCalendarPeople() {
  const [shifts, setShifts] = createSignal(initial)
  const [shown, setShown] = createSignal(people)

  return (
    <EventCalendar
      events={shifts().filter(({ person }) => shown().includes(person))}
      onEventsChange={(_, { event, action }) => {
        // Shifts move, but the plan can't lose one.
        if (action !== "delete")
          setShifts((all) =>
            all.map((shift) => (shift.id === event.id ? event : shift))
          )
      }}
      defaultDate="2026-12-16"
      defaultView="week"
      step={30}
      class="h-144 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarPrevious />
        <EventCalendarNext />
        <EventCalendarTitle />
        <ToggleGroup
          multiple
          variant="outline"
          aria-label="People"
          value={shown()}
          onValueChange={setShown}
          class="ms-auto"
        >
          <For each={people}>
            {(person) => (
              <ToggleGroupItem value={person}>{person}</ToggleGroupItem>
            )}
          </For>
        </ToggleGroup>
      </EventCalendarHeader>
      <EventCalendarContent>
        {(shift: Shift) => (
          <span class="flex min-w-0 items-center gap-1.5 pt-1">
            <Avatar size="sm" class="size-5">
              <AvatarFallback>{shift.person[0]}</AvatarFallback>
            </Avatar>
            <span class="truncate font-medium">{shift.person}</span>
          </span>
        )}
      </EventCalendarContent>
    </EventCalendar>
  )
}
