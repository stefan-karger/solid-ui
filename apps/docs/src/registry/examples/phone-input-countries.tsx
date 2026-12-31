import { Field, FieldLabel } from "~/registry/ui/field"
import { PhoneInput } from "~/registry/ui/phone-input"

export default function PhoneInputCountries() {
  return (
    <Field lang="de" class="max-w-xs">
      <FieldLabel for="phone-input-countries">Telefon</FieldLabel>
      <PhoneInput
        id="phone-input-countries"
        defaultCountry="DE"
        countries={["DE", "AT", "CH", "LI"]}
        locale="de"
        labels={{
          country: "Land",
          search: "Land suchen",
          empty: "Kein Land gefunden."
        }}
      />
    </Field>
  )
}
