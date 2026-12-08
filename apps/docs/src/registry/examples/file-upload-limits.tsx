// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { createSignal } from "solid-js"

import {
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle
} from "~/registry/ui/attachment"
import {
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "~/registry/ui/empty"
import { FieldError } from "~/registry/ui/field"
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemRemove,
  FileUploadList,
  FileUploadTrigger,
  formatFileSize
} from "~/registry/ui/file-upload"

const messages: Record<string, string> = {
  "file-type": "isn't a PDF or an image",
  "file-too-large": "is larger than 2 MB",
  "too-many-files": "is over the limit of 3 files"
}

export default function FileUploadLimits() {
  const [errors, setErrors] = createSignal<{ message: string }[]>([])

  return (
    <FileUpload
      multiple
      accept={["image/*", ".pdf"]}
      maxFiles={3}
      maxSize={2_000_000}
      onValueChange={() => setErrors([])}
      onReject={(rejected) =>
        setErrors(
          rejected.map(({ file, reasons }) => ({
            message: `${file.name} ${messages[reasons[0]!] ?? "was rejected"}.`
          }))
        )
      }
      class="max-w-md"
    >
      <FileUploadDropzone>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v12" />
              <path d="m17 8-5-5-5 5" />
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            </svg>
          </EmptyMedia>
          <EmptyTitle>Drop your receipts here</EmptyTitle>
          <EmptyDescription>
            Up to 3 PDFs or images, 2 MB each.
          </EmptyDescription>
        </EmptyHeader>
        <FileUploadTrigger size="sm">Browse Files</FileUploadTrigger>
      </FileUploadDropzone>
      <FieldError errors={errors()} />
      <FileUploadList aria-label="Receipts">
        <FileUploadItem>
          {(item) => (
            <>
              <AttachmentMedia>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
                  <path d="M14 2v5a1 1 0 0 0 1 1h5" />
                </svg>
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{item.file.name}</AttachmentTitle>
                <AttachmentDescription>
                  {formatFileSize(item.file.size)}
                </AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <FileUploadItemRemove />
              </AttachmentActions>
            </>
          )}
        </FileUploadItem>
      </FileUploadList>
    </FileUpload>
  )
}
