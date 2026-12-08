// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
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
        {(zone) => (
          <>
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
              <EmptyTitle>
                {zone.dragReject ? "Images only" : "Drop images here"}
              </EmptyTitle>
              <EmptyDescription>PNG, JPG, GIF or WebP.</EmptyDescription>
            </EmptyHeader>
            <FileUploadTrigger size="sm">Browse Images</FileUploadTrigger>
          </>
        )}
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
