// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { weekday } from "@ui-sdk/core/date"
import { createSignal } from "solid-js"

import { Button } from "~/registry/ui/button"
import { Calendar } from "~/registry/ui/calendar"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger
} from "~/registry/ui/dropdown-menu"
import {
  EventCalendar,
  EventCalendarContent,
  EventCalendarHeader,
  EventCalendarNext,
  EventCalendarPrevious,
  EventCalendarTitle,
  type EventCalendarEvent
} from "~/registry/ui/event-calendar"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"

const holidays = ["2026-12-25", "2026-12-26", "2027-01-01"]

const events: EventCalendarEvent[] = [
  {
    id: "party",
    title: "Holiday party",
    start: "2026-12-17T18:00",
    end: "2026-12-17T22:00"
  },
  {
    id: "inventory",
    title: "Inventory",
    start: "2026-12-28",
    end: "2026-12-31",
    color: "var(--chart-2)"
  }
]

export default function EventCalendarSettings() {
  const [date, setDate] = createSignal("2026-12-15")
  const [isOpen, setIsOpen] = createSignal(false)
  const [hasWeekends, setHasWeekends] = createSignal(true)
  const [hasNumbers, setHasNumbers] = createSignal(true)

  return (
    <EventCalendar
      events={events}
      date={date()}
      onDateChange={(next) => setDate(next)}
      weekStartsOn={1}
      weekLength={hasWeekends() ? 7 : 5}
      weekNumbers={hasNumbers()}
      isOffDay={(day) =>
        [0, 6].includes(weekday(day)) || holidays.includes(day)
      }
      class="h-176 w-full"
    >
      <EventCalendarHeader>
        <EventCalendarPrevious />
        <EventCalendarNext />
        <Popover open={isOpen()} onOpenChange={(open) => setIsOpen(open)}>
          <PopoverTrigger
            render={(part) => <Button {...part} variant="ghost" size="icon" />}
            aria-label="Go to a date"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M8 2v4M16 2v4M3 10h18" />
              <rect width="18" height="18" x="3" y="4" rx="2" />
            </svg>
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0" align="start">
            <Calendar
              aria-label="Go to a date"
              weekStartsOn={1}
              value={date()}
              onValueChange={(next) => {
                if (typeof next === "string") setDate(next)
                setIsOpen(false)
              }}
            />
          </PopoverContent>
        </Popover>
        <EventCalendarTitle />
        <DropdownMenu>
          <DropdownMenuTrigger
            render={(part) => <Button {...part} variant="outline" />}
            class="ms-auto"
          >
            Show
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="min-w-40">
            <DropdownMenuCheckboxItem
              checked={hasWeekends()}
              onCheckedChange={(checked) => setHasWeekends(checked)}
            >
              Weekends
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={hasNumbers()}
              onCheckedChange={(checked) => setHasNumbers(checked)}
            >
              Week numbers
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </EventCalendarHeader>
      <EventCalendarContent />
    </EventCalendar>
  )
}
