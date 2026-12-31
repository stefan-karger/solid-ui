import { Field, FieldLabel } from "~/registry/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea
} from "~/registry/ui/number-field"

export default function NumberFieldScrub() {
  return (
    <Field class="w-full max-w-48">
      <NumberField
        defaultValue={45}
        min={0}
        max={360}
        format={{ style: "unit", unit: "degree", unitDisplay: "narrow" }}
        locale="en"
      >
        <NumberFieldScrubArea>
          <FieldLabel for="number-field-scrub">Rotation</FieldLabel>
        </NumberFieldScrubArea>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput id="number-field-scrub" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </Field>
  )
}
