import { Field, FieldLabel } from "~/registry/ui/field"
import { Progress } from "~/registry/ui/progress"

export default function ProgressWithLabel() {
  return (
    <Field class="w-full max-w-sm">
      <FieldLabel>
        <span id="progress-upload-label">Upload progress</span>
        <span class="ml-auto">66%</span>
      </FieldLabel>
      <Progress value={66} aria-labelledby="progress-upload-label" />
    </Field>
  )
}
