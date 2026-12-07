import { Field, FieldTitle } from "~/registry/ui/field"
import {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine
} from "~/registry/ui/signature-pad"

export default function SignaturePadDemo() {
  return (
    <Field class="max-w-sm">
      <FieldTitle id="signature-pad-demo-label">Sign here</FieldTitle>
      <SignaturePad aria-labelledby="signature-pad-demo-label">
        <SignaturePadArea>
          <SignaturePadLine />
          <SignaturePadClear class="absolute end-1.5 top-1.5" />
        </SignaturePadArea>
      </SignaturePad>
    </Field>
  )
}
