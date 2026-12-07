import { createSignal } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle
} from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"
import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine
} from "~/registry/ui/signature-pad"

export default function SignaturePadForm() {
  const [status, setStatus] = createSignal("")

  return (
    <form
      class="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setStatus(`Signed by ${String(data.get("name"))}.`)
      }}
      onReset={() => setStatus("")}
    >
      <FieldGroup>
        <Field>
          <FieldLabel for="signature-pad-form-name">Full name</FieldLabel>
          <Input
            id="signature-pad-form-name"
            name="name"
            autocomplete="name"
            required
          />
        </Field>
        <Field>
          <FieldTitle id="signature-pad-form-label">Signature</FieldTitle>
          <SignaturePad
            name="signature"
            required
            aria-labelledby="signature-pad-form-label"
            aria-describedby="signature-pad-form-description"
          >
            <SignaturePadArea>
              <SignaturePadLine />
              <SignaturePadClear class="absolute end-1.5 top-1.5" />
            </SignaturePadArea>
          </SignaturePad>
          <FieldDescription id="signature-pad-form-description">
            By signing, you accept the rental agreement.
          </FieldDescription>
        </Field>
        <Field orientation="horizontal">
          <Button type="submit">Sign agreement</Button>
          <Button type="reset" variant="outline">
            Reset
          </Button>
          <output class="text-sm text-muted-foreground">{status()}</output>
        </Field>
      </FieldGroup>
    </form>
  )
}
