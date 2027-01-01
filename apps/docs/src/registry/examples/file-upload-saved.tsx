import { createSignal, For } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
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
                    <IconPlaceholder lucide="XIcon" solar="CloseIcon" />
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
