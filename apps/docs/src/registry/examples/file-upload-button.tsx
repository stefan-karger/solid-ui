import { Field, FieldLabel } from "~/registry/ui/field"
import { FileUpload, FileUploadTrigger } from "~/registry/ui/file-upload"

export default function FileUploadButton() {
  return (
    <Field class="w-full max-w-xs">
      <FieldLabel for="file-upload-button">Resume</FieldLabel>
      <FileUpload accept=".pdf" class="flex-row items-center">
        {(upload) => (
          <>
            <FileUploadTrigger id="file-upload-button">
              Choose PDF
            </FileUploadTrigger>
            <span class="min-w-0 truncate text-sm text-muted-foreground">
              {upload.value[0]?.name ?? "No file chosen"}
            </span>
          </>
        )}
      </FileUpload>
    </Field>
  )
}
