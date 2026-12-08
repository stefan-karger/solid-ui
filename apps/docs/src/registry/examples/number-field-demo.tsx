import { Field, FieldDescription, FieldLabel } from "~/registry/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput
} from "~/registry/ui/number-field"

export default function NumberFieldDemo() {
  return (
    <Field class="w-full max-w-48">
      <FieldLabel for="number-field-demo">Guests</FieldLabel>
      <NumberField defaultValue={2} min={1} max={8}>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput id="number-field-demo" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Tables seat 1 to 8 guests.</FieldDescription>
    </Field>
  )
}
