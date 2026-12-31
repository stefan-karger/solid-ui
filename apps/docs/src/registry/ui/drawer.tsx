import type { ComponentProps } from "@solidjs/web"
import * as DrawerPrimitive from "@ui-sdk/solid/drawer"

import { cn } from "~/lib/utils"

export const Drawer = DrawerPrimitive.Drawer
export const DrawerTrigger = DrawerPrimitive.DrawerTrigger
export const DrawerClose = DrawerPrimitive.DrawerClose
export function DrawerOverlay(
  props: Omit<
    ComponentProps<typeof DrawerPrimitive.DrawerBackdrop>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <DrawerPrimitive.DrawerBackdrop
      {...props}
      class={cn("cn-drawer-overlay", props.class)}
    />
  )
}
export function DrawerContent(
  props: Omit<ComponentProps<typeof DrawerPrimitive.DrawerContent>, "class"> & {
    class?: string
  }
) {
  // The SDK positions and moves the sheet. Only its contents and appearance are styled here.
  return (
    <>
      <DrawerOverlay />
      <DrawerPrimitive.DrawerContent
        {...props}
        class={cn(
          "cn-drawer-content flex max-h-[90svh] flex-col data-[side=left]:max-w-sm data-[side=right]:max-w-sm",
          props.class
        )}
      />
    </>
  )
}
export function DrawerHandle(
  props: Omit<ComponentProps<typeof DrawerPrimitive.DrawerHandle>, "class"> & {
    class?: string
  }
) {
  return (
    <DrawerPrimitive.DrawerHandle
      aria-label="Resize drawer"
      {...props}
      class={cn(
        "mx-auto my-3 block h-1 w-24 shrink-0 rounded-full bg-muted",
        props.class
      )}
    />
  )
}
export function DrawerTitle(
  props: Omit<ComponentProps<typeof DrawerPrimitive.DrawerTitle>, "class"> & {
    class?: string
  }
) {
  return (
    <DrawerPrimitive.DrawerTitle
      {...props}
      class={cn("cn-drawer-title", props.class)}
    />
  )
}
export function DrawerDescription(
  props: Omit<
    ComponentProps<typeof DrawerPrimitive.DrawerDescription>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <DrawerPrimitive.DrawerDescription
      {...props}
      class={cn("cn-drawer-description", props.class)}
    />
  )
}
export function DrawerHeader(props: ComponentProps<"div">) {
  return (
    <div
      {...props}
      data-slot="drawer-header"
      class={cn("cn-drawer-header flex flex-col", props.class)}
    />
  )
}
export function DrawerFooter(props: ComponentProps<"div">) {
  return (
    <div
      {...props}
      data-slot="drawer-footer"
      class={cn("cn-drawer-footer mt-auto flex flex-col", props.class)}
    />
  )
}
