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
  FileUploadImage,
  FileUploadItem,
  FileUploadItemRemove,
  FileUploadList,
  FileUploadTrigger,
  formatFileSize
} from "~/registry/ui/file-upload"

export default function FileUploadImages() {
  return (
    <FileUpload multiple accept="image/*" class="max-w-md">
      <FileUploadDropzone>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconPlaceholder
              lucide="UploadIcon"
              solar="UploadMinimalisticIcon"
            />
          </EmptyMedia>
          <EmptyTitle>Drop images here</EmptyTitle>
          <EmptyDescription>PNG, JPG, GIF or WebP.</EmptyDescription>
        </EmptyHeader>
        <FileUploadTrigger size="sm">Browse Images</FileUploadTrigger>
      </FileUploadDropzone>
      <FileUploadList aria-label="Images" class="flex-row flex-wrap">
        <FileUploadItem orientation="vertical">
          {(item) => (
            <>
              <AttachmentMedia variant="image">
                <FileUploadImage file={item.file} />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{item.file.name}</AttachmentTitle>
                <AttachmentDescription>
                  {formatFileSize(item.file.size)}
                </AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <FileUploadItemRemove variant="secondary" />
              </AttachmentActions>
            </>
          )}
        </FileUploadItem>
      </FileUploadList>
    </FileUpload>
  )
}
