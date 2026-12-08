import { Field, FieldLabel } from "~/registry/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput
} from "~/registry/ui/number-field"

export default function NumberFieldAlign() {
  return (
    <Field class="w-full max-w-48">
      <FieldLabel for="number-field-align">Quantity</FieldLabel>
      <NumberField defaultValue={1} min={0}>
        <NumberFieldGroup>
          <NumberFieldInput id="number-field-align" class="text-start" />
          <NumberFieldDecrement align="inline-end" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </Field>
  )
}
