import { isValidPhoneNumber } from "libphonenumber-js"
import { createSignal, Show } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel
} from "~/registry/ui/field"
import { PhoneInput } from "~/registry/ui/phone-input"

export default function PhoneInputForm() {
  const [phone, setPhone] = createSignal("")
  const [isChecked, setIsChecked] = createSignal(false)
  const [saved, setSaved] = createSignal("")
  const isInvalid = () => isChecked() && !isValidPhoneNumber(phone())

  return (
    <form
      novalidate
      class="w-full max-w-xs"
      onSubmit={(event) => {
        event.preventDefault()
        setIsChecked(true)
        setSaved(isValidPhoneNumber(phone()) ? phone() : "")
      }}
    >
      <FieldGroup>
        <Field data-invalid={isInvalid() || undefined}>
          <FieldLabel for="phone-input-form">Mobile number</FieldLabel>
          <PhoneInput
            id="phone-input-form"
            name="phone"
            required
            defaultCountry="DE"
            aria-invalid={isInvalid() ? "true" : undefined}
            aria-describedby="phone-input-form-message"
            value={phone()}
            onValueChange={setPhone}
          />
          <div id="phone-input-form-message">
            <Show
              when={isInvalid()}
              fallback={
                <FieldDescription>
                  {saved()
                    ? `We'll text ${saved()}.`
                    : "We'll text you a code."}
                </FieldDescription>
              }
            >
              <FieldError>Enter a complete phone number.</FieldError>
            </Show>
          </div>
        </Field>
        <Button type="submit">Send code</Button>
      </FieldGroup>
    </form>
  )
}
