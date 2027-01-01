type TooltipProps = ComponentProps<typeof TooltipPrimitive.Tooltip>
import { type ComponentProps } from "@solidjs/web"
import * as TooltipPrimitive from "@ui-sdk/solid/tooltip"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
const Tooltip = (props: TooltipProps) => <TooltipPrimitive.Tooltip {...props} />
type TooltipTriggerProps = Omit<
  ComponentProps<typeof TooltipPrimitive.TooltipTrigger>,
  "class"
> & {
  class?: string
}
const TooltipTrigger = (props: TooltipTriggerProps) => (
  <TooltipPrimitive.TooltipTrigger {...props} />
)
type TooltipContentProps = Omit<
  ComponentProps<typeof TooltipPrimitive.TooltipContent>,
  "class"
> & {
  class?: string
}
const TooltipContent = (props: TooltipContentProps) => {
  const others = omit(props, "class", "children")
  return (
    <>
      <TooltipPrimitive.TooltipContent
        class={cn(
          "cn-tooltip-content z-50 w-fit max-w-xs origin-(--transform-origin) bg-foreground text-background outline-hidden",
          props.class
        )}
        {...others}
      >
        {props.children}
        <TooltipPrimitive.TooltipArrow class="cn-tooltip-arrow z-50 bg-foreground fill-foreground" />
      </TooltipPrimitive.TooltipContent>
    </>
  )
}
export { Tooltip, TooltipContent, TooltipTrigger }
