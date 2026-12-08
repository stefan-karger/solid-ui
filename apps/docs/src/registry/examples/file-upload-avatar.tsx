import { Show } from "solid-js"

import { Avatar, AvatarFallback } from "~/registry/ui/avatar"
import { Button } from "~/registry/ui/button"
import {
  createFileUploadController,
  FileUpload,
  FileUploadImage,
  FileUploadTrigger
} from "~/registry/ui/file-upload"

export default function FileUploadAvatar() {
  const avatar = createFileUploadController()

  return (
    <FileUpload
      accept="image/*"
      controller={avatar}
      class="w-fit flex-row items-center gap-4"
    >
      {(upload) => (
        <>
          <Avatar class="size-16">
            <Show
              when={upload.value[0]}
              fallback={<AvatarFallback>AL</AvatarFallback>}
            >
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
              {upload.value.length ? "Replace" : "Upload Photo"}
            </FileUploadTrigger>
            <Show when={upload.value.length}>
              <Button size="sm" variant="ghost" onClick={() => avatar.clear()}>
                Remove
              </Button>
            </Show>
          </div>
        </>
      )}
    </FileUpload>
  )
}
