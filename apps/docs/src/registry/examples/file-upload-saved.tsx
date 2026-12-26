// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { createSignal, For } from "solid-js"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentTitle
} from "~/registry/ui/attachment"
import {
  FileUpload,
  FileUploadItem,
  FileUploadItemRemove,
  FileUploadList,
  FileUploadTrigger,
  formatFileSize
} from "~/registry/ui/file-upload"

// Stands in for the files your server already has.
const stored = [
  { id: "f1", name: "contract.pdf", size: 184_320 },
  { id: "f2", name: "floor-plan.png", size: 921_600 }
]

export default function FileUploadSaved() {
  const [saved, setSaved] = createSignal(stored)

  return (
    <FileUpload multiple class="max-w-md">
      <ul aria-label="Saved files" class="flex flex-col gap-2 empty:hidden">
        <For each={saved()}>
          {(file) => (
            <li>
              <Attachment class="w-full">
                <AttachmentContent>
                  <AttachmentTitle>{file.name}</AttachmentTitle>
                  <AttachmentDescription>
                    {formatFileSize(file.size)} · Saved
                  </AttachmentDescription>
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction
                    aria-label={`Remove ${file.name}`}
                    onClick={() =>
                      setSaved((files) => files.filter((f) => f.id !== file.id))
                    }
                  >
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
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            </li>
          )}
        </For>
      </ul>
      <FileUploadList aria-label="New files">
        <FileUploadItem>
          {(item) => (
            <>
              <AttachmentContent>
                <AttachmentTitle>{item.file.name}</AttachmentTitle>
                <AttachmentDescription>
                  {formatFileSize(item.file.size)} · New
                </AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <FileUploadItemRemove />
              </AttachmentActions>
            </>
          )}
        </FileUploadItem>
      </FileUploadList>
      <FileUploadTrigger class="self-start">Add Files</FileUploadTrigger>
    </FileUpload>
  )
}
