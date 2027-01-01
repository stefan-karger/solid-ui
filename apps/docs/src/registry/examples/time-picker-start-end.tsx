import { createSignal } from "solid-js"

import { Field, FieldGroup, FieldTitle } from "~/registry/ui/field"
import { TimePicker } from "~/registry/ui/time-picker"

export default function TimePickerStartEnd() {
  const [start, setStart] = createSignal<string | null>("09:00")

  return (
    <FieldGroup class="max-w-sm flex-row">
      <Field>
        <FieldTitle id="meeting-start">Start</FieldTitle>
        <TimePicker
          aria-labelledby="meeting-start"
          value={start()}
          onValueChange={(next) => setStart(next)}
        />
      </Field>
      <Field>
        <FieldTitle id="meeting-end">End</FieldTitle>
        <TimePicker
          aria-labelledby="meeting-end"
          min={start() ?? "00:00"}
          defaultValue="10:30"
        />
      </Field>
    </FieldGroup>
  )
}
