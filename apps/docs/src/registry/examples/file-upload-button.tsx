import { createSignal } from "solid-js"

import { Field, FieldLabel } from "~/registry/ui/field"
import { FileUpload, FileUploadTrigger } from "~/registry/ui/file-upload"

export default function FileUploadButton() {
  const [files, setFiles] = createSignal<File[]>([])

  return (
    <Field class="w-full max-w-xs">
      <FieldLabel for="file-upload-button">Resume</FieldLabel>
      <FileUpload
        accept=".pdf"
        value={files()}
        onValueChange={(next) => setFiles(next)}
        class="flex-row items-center"
      >
        <FileUploadTrigger id="file-upload-button">
          Choose PDF
        </FileUploadTrigger>
        <span class="min-w-0 truncate text-sm text-muted-foreground">
          {files()[0]?.name ?? "No file chosen"}
        </span>
      </FileUpload>
    </Field>
  )
}
