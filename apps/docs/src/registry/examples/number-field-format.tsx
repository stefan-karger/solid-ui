import { For } from "solid-js"

import { Field, FieldGroup, FieldLabel } from "~/registry/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput
} from "~/registry/ui/number-field"

const fields = [
  {
    id: "price",
    label: "Price",
    defaultValue: 19.99,
    step: 0.01,
    format: { style: "currency", currency: "EUR" }
  },
  {
    id: "discount",
    label: "Discount",
    defaultValue: 0.15,
    step: 0.01,
    format: { style: "percent" }
  },
  {
    id: "weight",
    label: "Weight",
    defaultValue: 2.5,
    step: 0.1,
    format: { style: "unit", unit: "kilogram" }
  }
] as const

export default function NumberFieldFormat() {
  return (
    <FieldGroup class="w-full max-w-48">
      <For each={fields}>
        {(field) => (
          <Field>
            <FieldLabel for={`number-field-format-${field.id}`}>
              {field.label}
            </FieldLabel>
            <NumberField
              defaultValue={field.defaultValue}
              min={0}
              step={field.step}
              format={field.format}
              locale="en-IE"
            >
              <NumberFieldGroup>
                <NumberFieldDecrement />
                <NumberFieldInput id={`number-field-format-${field.id}`} />
                <NumberFieldIncrement />
              </NumberFieldGroup>
            </NumberField>
          </Field>
        )}
      </For>
    </FieldGroup>
  )
}
