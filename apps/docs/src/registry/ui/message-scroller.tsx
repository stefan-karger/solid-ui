// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import * as ScrollAreaPrimitive from "@ui-sdk/solid/scroll-area"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import { Button } from "~/registry/ui/button"

export { createScrollAreaController as createMessageScrollerController } from "@ui-sdk/solid/scroll-area"
export function MessageScroller(
  props: Omit<
    ComponentProps<typeof ScrollAreaPrimitive.ScrollArea>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <ScrollAreaPrimitive.ScrollArea
      stickToEnd
      {...props}
      class={cn(
        "cn-message-scroller relative min-h-0 min-w-0 overflow-hidden",
        props.class
      )}
    />
  )
}
export function MessageScrollerViewport(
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
        "cn-message-scroller-viewport size-full overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-ring",
        props.class
      )}
    />
  )
}
export function MessageScrollerContent(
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
      class={cn(
        "cn-message-scroller-content flex min-w-0 flex-col",
        props.class
      )}
    />
  )
}
export function MessageScrollerItem(props: ComponentProps<"div">) {
  return (
    <div
      {...props}
      data-slot="message-scroller-item"
      class={cn("cn-message-scroller-item min-w-0", props.class)}
    />
  )
}
export function MessageScrollerButton(
  props: Omit<
    ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollToEnd>,
    "class"
  > & {
    class?: string
  }
) {
  const rest = omit(props, "class", "children")
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollToEnd
      aria-label="Scroll to end"
      render={(p) => <Button {...p} variant="outline" size="icon-sm" />}
      {...rest}
      class={cn(
        "cn-message-scroller-button absolute start-1/2 bottom-4 -translate-x-1/2 bg-background not-data-visible:pointer-events-none not-data-visible:opacity-0 hover:bg-muted rtl:translate-x-1/2 dark:bg-background dark:hover:bg-muted",
        props.class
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
          <path d="M12 5v14" />
          <path d="m19 12-7 7-7-7" />
        </svg>
      )}
    </ScrollAreaPrimitive.ScrollAreaScrollToEnd>
  )
}
