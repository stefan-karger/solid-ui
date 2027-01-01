import { TimePicker } from "~/registry/ui/time-picker"

export default function TimePickerSeconds() {
  return (
    <TimePicker
      aria-label="Start of the recording"
      granularity="second"
      secondStep={15}
      hourCycle={24}
      defaultValue="18:45:30"
      class="max-w-40"
    />
  )
}
