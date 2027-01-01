import { createSignal } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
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
            <IconPlaceholder
              lucide="UploadIcon"
              solar="UploadMinimalisticIcon"
            />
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
                <IconPlaceholder lucide="FileIcon" solar="FileIcon" />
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
