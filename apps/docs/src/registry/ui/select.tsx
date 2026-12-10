// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import * as SelectPrimitive from "@ui-sdk/solid/select"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
const Select = SelectPrimitive.Select
const SelectGroup = (
  props: Omit<
    ComponentProps<typeof SelectPrimitive.SelectGroup>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <SelectPrimitive.SelectGroup
    {...props}
    class={cn("cn-select-group", props.class)}
  />
)
const SelectLabel = (
  props: Omit<
    ComponentProps<typeof SelectPrimitive.SelectGroupLabel>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <SelectPrimitive.SelectGroupLabel
    {...props}
    class={cn("cn-select-label", props.class)}
  />
)
const SelectValue = (
  props: Omit<ComponentProps<typeof SelectPrimitive.SelectValue>, "class"> & {
    class?: string
  }
) => (
  <SelectPrimitive.SelectValue
    {...props}
    class={cn("cn-select-value", props.class)}
  />
)
type SelectTriggerProps = Omit<
  ComponentProps<typeof SelectPrimitive.SelectTrigger>,
  "class"
> & {
  class?: string
  size?: "sm" | "default"
}
const SelectTrigger = (props: SelectTriggerProps) => {
  const rest = omit(props, "class", "size", "children")
  return (
    <SelectPrimitive.SelectTrigger
      {...rest}
      data-size={props.size ?? "default"}
      class={cn(
        "cn-select-trigger flex w-fit items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
    >
      {props.children}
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
        class="cn-select-trigger-icon pointer-events-none"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </SelectPrimitive.SelectTrigger>
  )
}
const SelectContent = (
  props: Omit<
    ComponentProps<typeof SelectPrimitive.SelectContent>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => {
  const rest = omit(props, "class", "children")
  return (
    <SelectPrimitive.SelectContent
      sideOffset={4}
      align="center"
      {...rest}
      class={cn(
        "cn-select-content cn-menu-target cn-menu-translucent relative z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto",
        props.class
      )}
    >
      <SelectPrimitive.SelectList class="cn-select-list">
        {props.children}
      </SelectPrimitive.SelectList>
    </SelectPrimitive.SelectContent>
  )
}
const SelectItem = (
  props: Omit<
    ComponentProps<typeof SelectPrimitive.SelectItem>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => {
  const rest = omit(props, "class", "children")
  return (
    <SelectPrimitive.SelectItem
      {...rest}
      class={cn(
        "cn-select-item relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
    >
      <SelectPrimitive.SelectItemText class="cn-select-item-text shrink-0 whitespace-nowrap">
        {props.children}
      </SelectPrimitive.SelectItemText>
      <SelectPrimitive.SelectItemIndicator class="cn-select-item-indicator">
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
          class="cn-select-item-indicator-icon pointer-events-none"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </SelectPrimitive.SelectItemIndicator>
    </SelectPrimitive.SelectItem>
  )
}
const SelectSeparator = (
  props: Omit<
    ComponentProps<typeof SelectPrimitive.SelectSeparator>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <SelectPrimitive.SelectSeparator
    {...props}
    class={cn("cn-select-separator pointer-events-none", props.class)}
  />
)
export {
  Select,
  SelectGroup,
  SelectLabel,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectSeparator
}
