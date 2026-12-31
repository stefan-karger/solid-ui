import { Field, FieldTitle } from "~/registry/ui/field"
import {
  TimePicker,
  TimePickerClear,
  TimePickerNow
} from "~/registry/ui/time-picker"

export default function TimePickerActions() {
  return (
    <Field class="max-w-40">
      <FieldTitle id="arrival-time">Arrival</FieldTitle>
      <TimePicker aria-labelledby="arrival-time">
        <TimePickerNow />
        <TimePickerClear />
      </TimePicker>
    </Field>
  )
}
