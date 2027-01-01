import { type ComponentProps } from "@solidjs/web"
import * as SeparatorPrimitive from "@ui-sdk/solid/separator"
import { merge, omit } from "solid-js"

import { cn } from "~/lib/utils"
type SeparatorProps = Omit<
  ComponentProps<typeof SeparatorPrimitive.Separator>,
  "class"
> & {
  class?: string
  "data-slot"?: string
}
const Separator = (props: SeparatorProps) => {
  const others = omit(props, "render", "data-slot")
  const renderSeparator: SeparatorProps["render"] = (part, state) => {
    const attributes = merge(part, () => ({
      "data-slot": props["data-slot"] ?? "separator"
    }))
    return props.render ? (
      props.render(attributes, state)
    ) : (
      <div {...attributes} />
    )
  }
  return (
    <SeparatorPrimitive.Separator
      {...others}
      orientation={props.orientation ?? "horizontal"}
      class={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch forced-colors:bg-[CanvasText]",
        props.class
      )}
      render={renderSeparator}
    />
  )
}
export { Separator, type SeparatorProps }
