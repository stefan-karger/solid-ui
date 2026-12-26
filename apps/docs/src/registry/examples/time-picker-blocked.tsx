import { Field, FieldDescription, FieldTitle } from "~/registry/ui/field"
import { TimePicker } from "~/registry/ui/time-picker"

const booked = ["09:30", "10:00", "14:30"]

export default function TimePickerBlocked() {
  return (
    <Field class="max-w-56">
      <FieldTitle id="visit-time">Visit</FieldTitle>
      <TimePicker
        aria-labelledby="visit-time"
        aria-describedby="visit-hours"
        min="09:00"
        max="16:30"
        minuteStep={30}
        isTimeDisabled={(time) => {
          if (time.startsWith("12:")) return "The studio closes at noon."
          return booked.includes(time) && "This visit is already booked."
        }}
      />
      <FieldDescription id="visit-hours">
        Open from 9:00 AM to 5:00 PM, closed from 12:00 to 1:00 PM.
      </FieldDescription>
    </Field>
  )
}
