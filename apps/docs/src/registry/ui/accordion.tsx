import type { JSX } from "@solidjs/web"
import { type ComponentProps } from "@solidjs/web"
import * as AccordionPrimitive from "@ui-sdk/solid/accordion"
import { merge, omit } from "solid-js"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
type AccordionProps = Omit<
  ComponentProps<typeof AccordionPrimitive.Accordion>,
  "class" | "children"
> & {
  children?: JSX.Element
  class?: string
}
const Accordion = (props: AccordionProps) => (
  <AccordionPrimitive.Accordion
    {...props}
    class={cn("cn-accordion flex w-full flex-col", props.class)}
  />
)
type AccordionItemProps = Omit<
  ComponentProps<typeof AccordionPrimitive.AccordionItem>,
  "class" | "children"
> & {
  children?: JSX.Element
  class?: string
}
const AccordionItem = (props: AccordionItemProps) => (
  <AccordionPrimitive.AccordionItem
    {...props}
    class={cn("cn-accordion-item", props.class)}
  />
)
type AccordionTriggerProps = Omit<
  ComponentProps<typeof AccordionPrimitive.AccordionTrigger>,
  "class" | "children"
> & { children?: JSX.Element; class?: string }
const AccordionTrigger = (props: AccordionTriggerProps) => {
  const others = omit(props, "class", "children", "render")
  const renderTrigger: AccordionTriggerProps["render"] = (part, state) => {
    const attributes = merge(part, () => ({
      tabindex: state.disabled ? -1 : part.tabindex
    }))
    return props.render ? (
      props.render(attributes, state)
    ) : (
      <button {...attributes} />
    )
  }
  return (
    <AccordionPrimitive.AccordionHeader class="flex">
      <AccordionPrimitive.AccordionTrigger
        class={cn(
          "group/accordion-trigger cn-accordion-trigger relative flex flex-1 items-start justify-between border border-transparent transition-all outline-none disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50",
          props.class
        )}
        {...others}
        render={renderTrigger}
      >
        {props.children}
        <IconPlaceholder
          lucide="ChevronDownIcon"
          solar="AltArrowDownIcon"
          class="cn-accordion-trigger-icon pointer-events-none shrink-0 duration-300 group-aria-expanded/accordion-trigger:rotate-180"
          data-slot="accordion-trigger-icon"
        />
      </AccordionPrimitive.AccordionTrigger>
    </AccordionPrimitive.AccordionHeader>
  )
}
type AccordionContentProps = Omit<
  ComponentProps<typeof AccordionPrimitive.AccordionPanel>,
  "class" | "children"
> & { children?: JSX.Element; class?: string }
const AccordionContent = (props: AccordionContentProps) => {
  const others = omit(props, "class", "children")
  return (
    <AccordionPrimitive.AccordionPanel
      class="cn-accordion-content overflow-hidden"
      {...others}
    >
      <div
        class={cn(
          "cn-accordion-content-inner h-(--accordion-panel-height) [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
          props.class
        )}
        data-slot="accordion-content-inner"
      >
        {props.children}
      </div>
    </AccordionPrimitive.AccordionPanel>
  )
}
export { Accordion, AccordionContent, AccordionItem, AccordionTrigger }
