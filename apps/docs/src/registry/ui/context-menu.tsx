// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { type ComponentProps } from "@solidjs/web"
import * as MenuPrimitive from "@ui-sdk/solid/menu"
import { createUniqueId, merge, omit } from "solid-js"

import { cn } from "~/lib/utils"
type ContextMenuProps = ComponentProps<typeof MenuPrimitive.Menu>
const ContextMenu = (props: ContextMenuProps) => (
  <MenuPrimitive.Menu {...props} />
)
type ContextMenuTriggerProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuContextTrigger>,
  "class"
> & {
  class?: string
}
const ContextMenuTrigger = (props: ContextMenuTriggerProps) => (
  <MenuPrimitive.MenuContextTrigger
    {...props}
    class={cn("cn-context-menu-trigger select-none", props.class)}
  />
)
type ContextMenuContentProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuContent>,
  "class"
> & {
  class?: string
}
const ContextMenuContent = (props: ContextMenuContentProps) => (
  <>
    <MenuPrimitive.MenuContent
      {...props}
      class={cn(
        "cn-context-menu-content cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none",
        props.class
      )}
    />
  </>
)
type ContextMenuGroupProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuGroup>,
  "class"
> & {
  class?: string
}
const ContextMenuGroup = (props: ContextMenuGroupProps) => (
  <MenuPrimitive.MenuGroup {...props} class={props.class} />
)
type ContextMenuLabelProps = (Omit<
  ComponentProps<typeof MenuPrimitive.MenuGroupLabel>,
  "class"
> & {
  class?: string
}) & {
  inset?: boolean
}
const ContextMenuLabel = (props: ContextMenuLabelProps) => {
  const others = omit(props, "class", "inset")
  return (
    <MenuPrimitive.MenuGroupLabel
      class={cn("cn-context-menu-label data-inset:pl-8", props.class)}
      data-inset={props.inset}
      {...others}
    />
  )
}
type ContextMenuItemProps = (Omit<
  ComponentProps<typeof MenuPrimitive.MenuItem>,
  "class"
> & {
  class?: string
}) & {
  inset?: boolean
  variant?: "default" | "destructive"
}
const ContextMenuItem = (rawProps: ContextMenuItemProps) => {
  const local = merge(
    { variant: "default" } as ContextMenuItemProps,
    rawProps
  ) as ContextMenuItemProps
  const others = omit(rawProps, "class", "inset", "variant")
  return (
    <MenuPrimitive.MenuItem
      class={cn(
        "group/context-menu-item cn-context-menu-item relative flex cursor-default items-center outline-hidden select-none data-inset:pl-8 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        local.class
      )}
      data-inset={local.inset}
      data-variant={local.variant}
      {...others}
    />
  )
}
type ContextMenuSubProps = ComponentProps<typeof MenuPrimitive.MenuSub>
const ContextMenuSub = (props: ContextMenuSubProps) => (
  <MenuPrimitive.MenuSub {...props} />
)
type ContextMenuSubTriggerProps = (Omit<
  ComponentProps<typeof MenuPrimitive.MenuSubTrigger>,
  "class"
> & {
  class?: string
}) & {
  inset?: boolean
}
const ContextMenuSubTrigger = (props: ContextMenuSubTriggerProps) => {
  const others = omit(props, "class", "children", "inset")
  return (
    <MenuPrimitive.MenuSubTrigger
      class={cn(
        "cn-context-menu-sub-trigger flex cursor-default items-center outline-hidden select-none data-inset:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
      data-inset={props.inset}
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
        class="ml-auto"
      >
        <path d="m9 18 6-6-6-6" />
      </svg>
    </MenuPrimitive.MenuSubTrigger>
  )
}
type ContextMenuSubContentProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuSubContent>,
  "class"
> & {
  class?: string
}
const ContextMenuSubContent = (props: ContextMenuSubContentProps) => (
  <>
    <MenuPrimitive.MenuSubContent
      {...props}
      class={cn(
        "cn-context-menu-content cn-context-menu-sub-content cn-context-menu-subcontent cn-menu-target cn-menu-translucent z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none",
        props.class
      )}
    />
  </>
)
type ContextMenuCheckboxItemProps = Omit<
  Omit<ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>, "value"> & {
    value?: string
  },
  "class"
> & {
  class?: string
}
const ContextMenuCheckboxItem = (props: ContextMenuCheckboxItemProps) => {
  const others = omit(props, "class", "children", "value")
  const value = createUniqueId()
  return (
    <MenuPrimitive.MenuCheckboxItem
      value={props.value ?? value}
      class={cn(
        "cn-context-menu-checkbox-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
      {...others}
    >
      <span class="cn-context-menu-item-indicator pointer-events-none">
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
type ContextMenuRadioGroupProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuRadioGroup>,
  "class"
> & {
  class?: string
}
const ContextMenuRadioGroup = (props: ContextMenuRadioGroupProps) => (
  <MenuPrimitive.MenuRadioGroup {...props} class={props.class} />
)
type ContextMenuRadioItemProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuRadioItem>,
  "class"
> & {
  class?: string
}
const ContextMenuRadioItem = (props: ContextMenuRadioItemProps) => {
  const others = omit(props, "class", "children")
  return (
    <MenuPrimitive.MenuRadioItem
      class={cn(
        "cn-context-menu-radio-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
      {...others}
    >
      <span class="cn-context-menu-item-indicator pointer-events-none">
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
type ContextMenuSeparatorProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuSeparator>,
  "class"
> & {
  class?: string
}
const ContextMenuSeparator = (props: ContextMenuSeparatorProps) => (
  <MenuPrimitive.MenuSeparator
    {...props}
    class={cn("cn-context-menu-separator", props.class)}
  />
)
type ContextMenuShortcutProps = ComponentProps<"span">
const ContextMenuShortcut = (props: ContextMenuShortcutProps) => (
  <span {...props} class={cn("cn-context-menu-shortcut", props.class)} />
)
export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger
}
