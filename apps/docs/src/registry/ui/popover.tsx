import { type ComponentProps } from "@solidjs/web"
import * as PopoverPrimitive from "@ui-sdk/solid/popover"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
type PopoverProps = ComponentProps<typeof PopoverPrimitive.Popover>
const Popover = (props: PopoverProps) => <PopoverPrimitive.Popover {...props} />
type PopoverTriggerProps = Omit<
  ComponentProps<typeof PopoverPrimitive.PopoverTrigger>,
  "class"
> & {
  class?: string
}
const PopoverTrigger = (props: PopoverTriggerProps) => (
  <PopoverPrimitive.PopoverTrigger {...props} />
)
type PopoverContentProps = Omit<
  ComponentProps<typeof PopoverPrimitive.PopoverContent>,
  "class"
> & {
  class?: string
}
const PopoverContent = (props: PopoverContentProps) => {
  const others = omit(props, "class", "children")
  return (
    <>
      <PopoverPrimitive.PopoverContent
        class={cn(
          "cn-popover-content z-50 w-72 origin-(--transform-origin) outline-hidden",
          props.class
        )}
        {...others}
      >
        {props.children}
      </PopoverPrimitive.PopoverContent>
    </>
  )
}
type PopoverCloseButtonProps = Omit<
  ComponentProps<typeof PopoverPrimitive.PopoverClose>,
  "class"
> & {
  class?: string
}
const PopoverCloseButton = (props: PopoverCloseButtonProps) => (
  <PopoverPrimitive.PopoverClose {...props} class={cn(props.class)} />
)
type PopoverHeaderProps = ComponentProps<"div"> & {
  class?: string | undefined
}
const PopoverHeader = (props: PopoverHeaderProps) => (
  <div
    data-slot="popover-header"
    {...props}
    class={cn("cn-popover-header", props.class)}
  />
)
type PopoverTitleProps = Omit<
  ComponentProps<typeof PopoverPrimitive.PopoverTitle>,
  "class"
> & {
  class?: string
}
const PopoverTitle = (props: PopoverTitleProps) => (
  <PopoverPrimitive.PopoverTitle
    {...props}
    class={cn("cn-popover-title", props.class)}
  />
)
type PopoverDescriptionProps = Omit<
  ComponentProps<typeof PopoverPrimitive.PopoverDescription>,
  "class"
> & {
  class?: string
}
const PopoverDescription = (props: PopoverDescriptionProps) => (
  <PopoverPrimitive.PopoverDescription
    {...props}
    class={cn("cn-popover-description", props.class)}
  />
)
type PopoverArrowProps = Omit<
  ComponentProps<typeof PopoverPrimitive.PopoverArrow>,
  "class"
> & {
  class?: string
}
const PopoverArrow = (props: PopoverArrowProps) => (
  <PopoverPrimitive.PopoverArrow {...props} class={cn(props.class)} />
)
export {
  Popover,
  PopoverArrow,
  PopoverCloseButton,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger
}
