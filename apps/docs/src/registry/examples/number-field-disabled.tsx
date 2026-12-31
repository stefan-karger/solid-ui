import { Field, FieldDescription, FieldLabel } from "~/registry/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput
} from "~/registry/ui/number-field"

export default function NumberFieldDisabled() {
  return (
    <Field data-disabled="true" class="w-full max-w-48">
      <FieldLabel for="number-field-disabled">Tickets</FieldLabel>
      <NumberField defaultValue={2} disabled>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput id="number-field-disabled" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>This event is sold out.</FieldDescription>
    </Field>
  )
}
