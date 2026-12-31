import { TimePicker } from "~/registry/ui/time-picker"

export default function TimePicker24Hour() {
  return (
    <TimePicker
      aria-label="Departure"
      hourCycle={24}
      defaultValue="18:45"
      class="max-w-40"
    />
  )
}
