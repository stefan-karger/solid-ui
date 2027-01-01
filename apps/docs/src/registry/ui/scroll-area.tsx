import type { ComponentProps } from "@solidjs/web"
import * as ScrollAreaPrimitive from "@ui-sdk/solid/scroll-area"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"

export function ScrollAreaRoot(
  props: Omit<
    ComponentProps<typeof ScrollAreaPrimitive.ScrollArea>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <ScrollAreaPrimitive.ScrollArea
      {...props}
      class={cn("cn-scroll-area relative", props.class)}
    />
  )
}

export function ScrollAreaViewport(
  props: Omit<
    ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaViewport>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <ScrollAreaPrimitive.ScrollAreaViewport
      {...props}
      class={cn(
        "cn-scroll-area-viewport size-full rounded-[inherit] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        props.class
      )}
    />
  )
}

export function ScrollAreaContent(
  props: Omit<
    ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaContent>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <ScrollAreaPrimitive.ScrollAreaContent
      {...props}
      class={cn("min-w-0", props.class)}
    />
  )
}

export function ScrollBar(
  props: Omit<
    ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      {...props}
      class={cn(
        "cn-scroll-area-scrollbar absolute flex touch-none p-px select-none data-[orientation=horizontal]:inset-x-0 data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:h-2.5 data-[orientation=vertical]:inset-y-0 data-[orientation=vertical]:end-0 data-[orientation=vertical]:w-2.5",
        props.class
      )}
    >
      <ScrollAreaThumb />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export function ScrollAreaThumb(
  props: Omit<
    ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaThumb>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <ScrollAreaPrimitive.ScrollAreaThumb
      {...props}
      class={cn(
        "cn-scroll-area-thumb relative flex-1 rounded-full bg-border forced-colors:bg-[CanvasText]",
        props.class
      )}
    />
  )
}

export function ScrollArea(props: ComponentProps<typeof ScrollAreaRoot>) {
  const rest = omit(props, "children")
  return (
    <ScrollAreaRoot {...rest}>
      <ScrollAreaViewport>
        <ScrollAreaContent>{props.children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollBar />
      <ScrollAreaPrimitive.ScrollAreaCorner />
    </ScrollAreaRoot>
  )
}
