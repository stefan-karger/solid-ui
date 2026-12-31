import { Field, FieldTitle } from "~/registry/ui/field"
import { TimePicker } from "~/registry/ui/time-picker"

export default function TimePickerDemo() {
  return (
    <Field class="max-w-40">
      <FieldTitle id="meeting-time">Meeting time</FieldTitle>
      <TimePicker aria-labelledby="meeting-time" defaultValue="09:30" />
    </Field>
  )
}
