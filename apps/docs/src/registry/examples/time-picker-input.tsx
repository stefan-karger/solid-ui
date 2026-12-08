import { TimeInput } from "~/registry/ui/time-picker"

export default function TimePickerInput() {
  return (
    <TimeInput
      aria-label="Lap time"
      granularity="second"
      hourCycle={24}
      defaultValue="00:01:24"
      class="max-w-40"
    />
  )
}
