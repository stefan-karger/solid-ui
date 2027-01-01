import { type ComponentProps } from "@solidjs/web"
import * as CollapsiblePrimitive from "@ui-sdk/solid/collapsible"
import { omit } from "solid-js"
type CollapsibleProps = Omit<
  ComponentProps<typeof CollapsiblePrimitive.Collapsible>,
  "class"
> & {
  class?: string
}
const Collapsible = (props: CollapsibleProps) => (
  <CollapsiblePrimitive.Collapsible {...props} class={props.class} />
)
type CollapsibleTriggerProps = Omit<
  ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>,
  "class"
> & {
  class?: string
}
const CollapsibleTrigger = (props: CollapsibleTriggerProps) => {
  const others = omit(props, "class", "children")
  return (
    <CollapsiblePrimitive.CollapsibleTrigger class={props.class} {...others}>
      {props.children}
    </CollapsiblePrimitive.CollapsibleTrigger>
  )
}
type CollapsibleContentProps = Omit<
  ComponentProps<typeof CollapsiblePrimitive.CollapsiblePanel>,
  "class"
> & {
  class?: string
}
const CollapsibleContent = (props: CollapsibleContentProps) => {
  const others = omit(props, "class", "children")
  return (
    <CollapsiblePrimitive.CollapsiblePanel class={props.class} {...others}>
      {props.children}
    </CollapsiblePrimitive.CollapsiblePanel>
  )
}
export { Collapsible, CollapsibleContent, CollapsibleTrigger }
