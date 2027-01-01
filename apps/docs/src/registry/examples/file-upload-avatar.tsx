import { createSignal, Show } from "solid-js"

import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
import { Button } from "~/registry/ui/button"
import {
  FileUpload,
  FileUploadImage,
  FileUploadTrigger
} from "~/registry/ui/file-upload"

export default function FileUploadAvatar() {
  const [files, setFiles] = createSignal<File[]>([])

  return (
    <FileUpload
      accept="image/*"
      value={files()}
      onValueChange={(next) => setFiles(next)}
      class="w-fit flex-row items-center gap-4"
    >
      <Avatar class="size-16">
        <Show when={files()[0]} fallback={<AvatarFallback>AL</AvatarFallback>}>
          {(file) => (
            <FileUploadImage
              file={file()}
              alt="Your new avatar"
              class="size-full rounded-full object-cover"
            />
          )}
        </Show>
      </Avatar>
      <div class="flex flex-wrap gap-2">
        <FileUploadTrigger size="sm">
          {files().length ? "Replace" : "Upload Photo"}
        </FileUploadTrigger>
        <Show when={files().length}>
          <Button size="sm" variant="ghost" onClick={() => setFiles([])}>
            Remove
          </Button>
        </Show>
      </div>
    </FileUpload>
  )
}
