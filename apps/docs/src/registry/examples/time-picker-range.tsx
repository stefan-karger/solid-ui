import { Field, FieldDescription, FieldTitle } from "~/registry/ui/field"
import { TimePicker } from "~/registry/ui/time-picker"

export default function TimePickerRange() {
  return (
    <Field class="max-w-56">
      <FieldTitle id="pickup-time">Pickup time</FieldTitle>
      <TimePicker
        aria-labelledby="pickup-time"
        aria-describedby="pickup-hours"
        min="09:00"
        max="17:30"
        minuteStep={15}
      />
      <FieldDescription id="pickup-hours">
        We're open from 9:00 AM to 5:30 PM.
      </FieldDescription>
    </Field>
  )
}
