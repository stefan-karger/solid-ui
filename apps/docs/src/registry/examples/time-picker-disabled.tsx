import { TimePicker } from "~/registry/ui/time-picker"

export default function TimePickerDisabled() {
  return (
    <TimePicker
      aria-label="Meeting time"
      defaultValue="09:30"
      disabled
      class="max-w-40"
    />
  )
}
