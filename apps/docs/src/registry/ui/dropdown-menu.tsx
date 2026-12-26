// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { type ComponentProps } from "@solidjs/web"
import * as MenuPrimitive from "@ui-sdk/solid/menu"
import { createUniqueId, merge, omit } from "solid-js"

import { cn } from "~/lib/utils"
type DropdownMenuProps = ComponentProps<typeof MenuPrimitive.Menu>
const DropdownMenu = (props: DropdownMenuProps) => (
  <MenuPrimitive.Menu {...props} />
)
type DropdownMenuTriggerProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuTrigger>,
  "class"
> & {
  class?: string
}
const DropdownMenuTrigger = (props: DropdownMenuTriggerProps) => (
  <MenuPrimitive.MenuTrigger {...props} class={props.class} />
)
type DropdownMenuContentProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuContent>,
  "class"
> & {
  class?: string
}
const DropdownMenuContent = (props: DropdownMenuContentProps) => (
  <>
    <MenuPrimitive.MenuContent
      {...props}
      class={cn(
        "cn-dropdown-menu-content cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) min-w-32 origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden",
        props.class
      )}
    />
  </>
)
type DropdownMenuGroupProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuGroup>,
  "class"
> & {
  class?: string
}
const DropdownMenuGroup = (props: DropdownMenuGroupProps) => (
  <MenuPrimitive.MenuGroup {...props} class={props.class} />
)
type DropdownMenuLabelProps = (Omit<
  ComponentProps<typeof MenuPrimitive.MenuGroupLabel>,
  "class"
> & {
  class?: string
}) & {
  inset?: boolean
}
const DropdownMenuLabel = (props: DropdownMenuLabelProps) => {
  const others = omit(props, "class", "inset")
  return (
    <MenuPrimitive.MenuGroupLabel
      data-inset={props.inset}
      class={cn("cn-dropdown-menu-label data-inset:ps-8", props.class)}
      {...others}
    />
  )
}
type DropdownMenuItemProps = (Omit<
  ComponentProps<typeof MenuPrimitive.MenuItem>,
  "class"
> & {
  class?: string
}) & {
  inset?: boolean
  variant?: "default" | "destructive"
}
const DropdownMenuItem = (rawProps: DropdownMenuItemProps) => {
  const local = merge(
    { variant: "default" } as DropdownMenuItemProps,
    rawProps
  ) as DropdownMenuItemProps
  const others = omit(rawProps, "class", "inset", "variant")
  return (
    <MenuPrimitive.MenuItem
      data-inset={local.inset}
      data-variant={local.variant}
      class={cn(
        "cn-dropdown-menu-item group/dropdown-menu-item relative flex cursor-default items-center outline-hidden select-none data-inset:ps-8 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        local.class
      )}
      {...others}
    />
  )
}
type DropdownMenuSubProps = ComponentProps<typeof MenuPrimitive.MenuSub>
const DropdownMenuSub = (props: DropdownMenuSubProps) => (
  <MenuPrimitive.MenuSub {...props} />
)
type DropdownMenuSubTriggerProps = (Omit<
  ComponentProps<typeof MenuPrimitive.MenuSubTrigger>,
  "class"
> & {
  class?: string
}) & {
  inset?: boolean
}
const DropdownMenuSubTrigger = (props: DropdownMenuSubTriggerProps) => {
  const others = omit(props, "class", "inset", "children")
  return (
    <MenuPrimitive.MenuSubTrigger
      data-inset={props.inset}
      class={cn(
        "cn-dropdown-menu-sub-trigger flex cursor-default items-center outline-hidden select-none data-inset:ps-8 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
      {...others}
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
        class="ms-auto rtl:rotate-180"
      >
        <path d="m9 18 6-6-6-6" />
      </svg>
    </MenuPrimitive.MenuSubTrigger>
  )
}
type DropdownMenuSubContentProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuSubContent>,
  "class"
> & {
  class?: string
}
const DropdownMenuSubContent = (props: DropdownMenuSubContentProps) => (
  <>
    <MenuPrimitive.MenuSubContent
      {...props}
      class={cn(
        "cn-dropdown-menu-sub-content cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) min-w-32 origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden",
        props.class
      )}
    />
  </>
)
type DropdownMenuCheckboxItemProps = Omit<
  Omit<ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>, "value"> & {
    value?: string
  },
  "class"
> & {
  class?: string
}
const DropdownMenuCheckboxItem = (props: DropdownMenuCheckboxItemProps) => {
  const others = omit(props, "class", "children", "value")
  const value = createUniqueId()
  return (
    <MenuPrimitive.MenuCheckboxItem
      value={props.value ?? value}
      class={cn(
        "cn-dropdown-menu-checkbox-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
      {...others}
    >
      <span class="cn-dropdown-menu-item-indicator pointer-events-none">
        <MenuPrimitive.MenuItemIndicator>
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
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {props.children}
    </MenuPrimitive.MenuCheckboxItem>
  )
}
type DropdownMenuRadioGroupProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuRadioGroup>,
  "class"
> & {
  class?: string
}
const DropdownMenuRadioGroup = (props: DropdownMenuRadioGroupProps) => (
  <MenuPrimitive.MenuRadioGroup {...props} class={props.class} />
)
type DropdownMenuRadioItemProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuRadioItem>,
  "class"
> & {
  class?: string
}
const DropdownMenuRadioItem = (props: DropdownMenuRadioItemProps) => {
  const others = omit(props, "class", "children")
  return (
    <MenuPrimitive.MenuRadioItem
      class={cn(
        "cn-dropdown-menu-radio-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
      {...others}
    >
      <span class="cn-dropdown-menu-item-indicator pointer-events-none">
        <MenuPrimitive.MenuItemIndicator>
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
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </MenuPrimitive.MenuItemIndicator>
      </span>
      {props.children}
    </MenuPrimitive.MenuRadioItem>
  )
}
type DropdownMenuSeparatorProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuSeparator>,
  "class"
> & {
  class?: string
}
const DropdownMenuSeparator = (props: DropdownMenuSeparatorProps) => (
  <MenuPrimitive.MenuSeparator
    {...props}
    class={cn("cn-dropdown-menu-separator", props.class)}
  />
)
type DropdownMenuShortcutProps = ComponentProps<"span">
const DropdownMenuShortcut = (props: DropdownMenuShortcutProps) => (
  <span {...props} class={cn("cn-dropdown-menu-shortcut", props.class)} />
)
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
}
