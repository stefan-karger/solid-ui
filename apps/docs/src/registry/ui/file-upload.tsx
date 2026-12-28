// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import * as FileInputPrimitive from "@ui-sdk/solid/file-input"
import { createMemo, omit, onCleanup } from "solid-js"

import { cn } from "~/lib/utils"
import { Attachment, AttachmentAction } from "~/registry/ui/attachment"
import { Button, type ButtonProps } from "~/registry/ui/button"

type FileUploadProps = Omit<
  ComponentProps<typeof FileInputPrimitive.FileInput>,
  "class"
> & {
  class?: string
}

const FileUpload = (props: FileUploadProps) => (
  <FileInputPrimitive.FileInput
    {...props}
    class={cn("relative flex w-full min-w-0 flex-col gap-3", props.class)}
  />
)

type FileUploadTriggerProps = Omit<
  ComponentProps<typeof FileInputPrimitive.FileInputTrigger>,
  "class" | "render"
> &
  Pick<ButtonProps, "variant" | "size"> & {
    class?: string
  }

const FileUploadTrigger = (props: FileUploadTriggerProps) => {
  const others = omit(props, "variant", "size")
  return (
    <FileInputPrimitive.FileInputTrigger
      {...others}
      render={(part) => (
        <Button
          {...part}
          variant={props.variant ?? "outline"}
          size={props.size ?? "default"}
        />
      )}
    />
  )
}

type FileUploadDropzoneProps = Omit<
  ComponentProps<typeof FileInputPrimitive.FileInputDropzone>,
  "class"
> & {
  class?: string
}

const FileUploadDropzone = (props: FileUploadDropzoneProps) => (
  <FileInputPrimitive.FileInputDropzone
    {...props}
    class={cn(
      "cn-empty flex w-full min-w-0 flex-col items-center justify-center border text-center text-balance transition-colors has-aria-invalid:border-destructive data-drag-accept:border-ring data-drag-accept:bg-muted/50 data-drag-reject:border-destructive data-drag-reject:bg-destructive/5 data-disabled:opacity-50",
      props.class
    )}
  />
)

type FileUploadListProps = Omit<
  ComponentProps<typeof FileInputPrimitive.FileInputList>,
  "class"
> & {
  class?: string
}

const FileUploadList = (props: FileUploadListProps) => (
  <FileInputPrimitive.FileInputList
    {...props}
    class={cn("flex min-w-0 flex-col gap-2 empty:hidden", props.class)}
  />
)

type FileUploadItemProps = Omit<
  ComponentProps<typeof FileInputPrimitive.FileInputItem>,
  "class" | "render"
> &
  Pick<
    ComponentProps<typeof Attachment>,
    "state" | "size" | "orientation" | "class"
  >

const FileUploadItem = (props: FileUploadItemProps) => {
  const others = omit(props, "state", "size", "orientation")
  return (
    <FileInputPrimitive.FileInputItem
      {...others}
      class={cn(
        "outline-none data-[orientation=horizontal]:w-full",
        props.class
      )}
      render={(part) => (
        <Attachment
          {...part}
          state={props.state ?? "done"}
          size={props.size ?? "default"}
          orientation={props.orientation ?? "horizontal"}
        />
      )}
    />
  )
}

type FileUploadItemRemoveProps = Omit<
  ComponentProps<typeof FileInputPrimitive.FileInputItemRemove>,
  "class" | "children" | "render"
> &
  Pick<ButtonProps, "variant" | "size"> & {
    class?: string
    children?: JSX.Element
  }

const FileUploadItemRemove = (props: FileUploadItemRemoveProps) => {
  const others = omit(props, "children", "variant", "size")
  return (
    <FileInputPrimitive.FileInputItemRemove
      {...others}
      render={(part) => (
        <AttachmentAction
          {...part}
          variant={props.variant ?? "ghost"}
          size={props.size ?? "icon-xs"}
        />
      )}
    >
      {props.children ?? (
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
      )}
    </FileInputPrimitive.FileInputItemRemove>
  )
}

type FileUploadImageProps = Omit<ComponentProps<"img">, "src"> & {
  file: File
}

const FileUploadImage = (props: FileUploadImageProps) => {
  const others = omit(props, "file")
  const url = createMemo(() => {
    const next = URL.createObjectURL(props.file)
    onCleanup(() => URL.revokeObjectURL(next))
    return next
  })
  return <img alt="" data-slot="file-upload-image" {...others} src={url()} />
}

export {
  createFileInputController as createFileUploadController,
  formatFileSize,
  relativePath
} from "@ui-sdk/solid/file-input"
export {
  FileUpload,
  FileUploadDropzone,
  FileUploadImage,
  FileUploadItem,
  FileUploadItemRemove,
  FileUploadList,
  FileUploadTrigger,
  type FileUploadDropzoneProps,
  type FileUploadImageProps,
  type FileUploadItemProps,
  type FileUploadItemRemoveProps,
  type FileUploadListProps,
  type FileUploadProps,
  type FileUploadTriggerProps
}
