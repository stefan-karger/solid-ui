import * as CalendarPrimitive from "@ui-sdk/solid/calendar"

import {
  Calendar,
  CalendarDayButton,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday
} from "~/registry/ui/calendar"

function isWeekend(date: string) {
  return [0, 6].includes(new Date(date).getUTCDay())
}

export default function CalendarCustomDays() {
  return (
    <Calendar
      mode="range"
      defaultValue={["2026-11-15", "2026-11-22"]}
      defaultMonth="2026-11"
      class="rounded-lg border"
    >
      <div class="flex items-center">
        <CalendarPrevious />
        <CalendarHeading />
        <CalendarNext />
      </div>
      <CalendarGrid>
        <CalendarPrimitive.CalendarWeekdays>
          {(index) => <CalendarWeekday index={index} />}
        </CalendarPrimitive.CalendarWeekdays>
        <CalendarPrimitive.CalendarWeeks>
          {(cell) => (
            <CalendarDayButton
              value={cell.date}
              class={isWeekend(cell.date) ? "text-destructive" : ""}
            />
          )}
        </CalendarPrimitive.CalendarWeeks>
      </CalendarGrid>
    </Calendar>
  )
}
