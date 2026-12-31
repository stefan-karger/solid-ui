import { Calendar } from "~/registry/ui/calendar"

export default function CalendarCaption() {
  return (
    <Calendar
      aria-label="Choose date"
      defaultMonth="2026-11"
      captionLayout="dropdown"
      class="rounded-lg border"
    />
  )
}
