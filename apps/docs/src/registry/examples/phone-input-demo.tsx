import { createSignal } from "solid-js"

import { Field, FieldDescription, FieldLabel } from "~/registry/ui/field"
import { PhoneInput } from "~/registry/ui/phone-input"

export default function PhoneInputDemo() {
  const [phone, setPhone] = createSignal("+12015550123")

  return (
    <Field class="max-w-xs">
      <FieldLabel for="phone-input-demo">Phone</FieldLabel>
      <PhoneInput
        id="phone-input-demo"
        defaultCountry="US"
        value={phone()}
        onValueChange={setPhone}
      />
      <FieldDescription>Saved as {phone() || "nothing"}</FieldDescription>
    </Field>
  )
}
