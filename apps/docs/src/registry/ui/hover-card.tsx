type HoverCardProps = ComponentProps<typeof HoverCardPrimitive.HoverCard>
import { type ComponentProps } from "@solidjs/web"
import * as HoverCardPrimitive from "@ui-sdk/solid/hover-card"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
const HoverCard = (props: HoverCardProps) => (
  <HoverCardPrimitive.HoverCard {...props} />
)
type HoverCardTriggerProps = Omit<
  ComponentProps<typeof HoverCardPrimitive.HoverCardTrigger>,
  "class"
> & {
  class?: string
}
const HoverCardTrigger = (props: HoverCardTriggerProps) => (
  <HoverCardPrimitive.HoverCardTrigger {...props} />
)
type HoverCardContentProps = Omit<
  ComponentProps<typeof HoverCardPrimitive.HoverCardContent>,
  "class"
> & {
  class?: string
}
const HoverCardContent = (props: HoverCardContentProps) => {
  const others = omit(props, "class", "children")
  return (
    <>
      <HoverCardPrimitive.HoverCardContent
        class={cn(
          "cn-hover-card-content z-50 origin-(--transform-origin) outline-hidden",
          props.class
        )}
        {...others}
      >
        {props.children}
      </HoverCardPrimitive.HoverCardContent>
    </>
  )
}
export { HoverCard, HoverCardContent, HoverCardTrigger }
