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
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemRemove,
  FileUploadList,
  FileUploadTrigger,
  formatFileSize
} from "~/registry/ui/file-upload"

export default function FileUploadDemo() {
  return (
    <FileUpload multiple class="max-w-md">
      <FileUploadDropzone>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconPlaceholder
              lucide="UploadIcon"
              solar="UploadMinimalisticIcon"
            />
          </EmptyMedia>
          <EmptyTitle>Drop files here</EmptyTitle>
          <EmptyDescription>
            Or paste them from your clipboard.
          </EmptyDescription>
        </EmptyHeader>
        <FileUploadTrigger size="sm">Browse Files</FileUploadTrigger>
      </FileUploadDropzone>
      <FileUploadList aria-label="Files">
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
