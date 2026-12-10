// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { type ComponentProps } from "@solidjs/web"
import * as MenuPrimitive from "@ui-sdk/solid/menu"
import * as MenubarPrimitive from "@ui-sdk/solid/menubar"
import { createUniqueId, omit } from "solid-js"

import { cn } from "~/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from "~/registry/ui/dropdown-menu"
type MenubarProps = Omit<
  ComponentProps<typeof MenubarPrimitive.Menubar>,
  "class"
> & {
  class?: string
}
const Menubar = (props: MenubarProps) => (
  <MenubarPrimitive.Menubar
    {...props}
    class={cn("cn-menubar flex items-center", props.class)}
  />
)
type MenubarMenuProps = ComponentProps<typeof DropdownMenu>
const MenubarMenu = (props: MenubarMenuProps) => <DropdownMenu {...props} />
type MenubarTriggerProps = ComponentProps<typeof DropdownMenuTrigger>
const MenubarTrigger = (props: MenubarTriggerProps) => (
  <DropdownMenuTrigger
    {...props}
    class={cn(
      "cn-menubar-trigger flex items-center outline-hidden select-none",
      props.class
    )}
  />
)
type MenubarContentProps = ComponentProps<typeof DropdownMenuContent>
const MenubarContent = (props: MenubarContentProps) => (
  <DropdownMenuContent
    {...props}
    class={cn("cn-menubar-content", props.class)}
  />
)
type MenubarGroupProps = ComponentProps<typeof DropdownMenuGroup>
const MenubarGroup = (props: MenubarGroupProps) => (
  <DropdownMenuGroup {...props} />
)
type MenubarItemProps = ComponentProps<typeof DropdownMenuItem>
const MenubarItem = (props: MenubarItemProps) => (
  <DropdownMenuItem
    {...props}
    class={cn("cn-menubar-item group/menubar-item", props.class)}
  />
)
type MenubarCheckboxItemProps = Omit<
  Omit<ComponentProps<typeof MenuPrimitive.MenuCheckboxItem>, "value"> & {
    value?: string
  },
  "class"
> & {
  class?: string
}
const MenubarCheckboxItem = (props: MenubarCheckboxItemProps) => {
  const others = omit(props, "class", "children", "value")
  const value = createUniqueId()
  return (
    <MenuPrimitive.MenuCheckboxItem
      value={props.value ?? value}
      class={cn(
        "cn-menubar-checkbox-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
      {...others}
    >
      <span
        data-slot="menubar-checkbox-item-indicator"
        class="cn-menubar-checkbox-item-indicator pointer-events-none absolute flex items-center justify-center"
      >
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
type MenubarRadioGroupProps = ComponentProps<typeof DropdownMenuRadioGroup>
const MenubarRadioGroup = (props: MenubarRadioGroupProps) => (
  <DropdownMenuRadioGroup {...props} />
)
type MenubarRadioItemProps = Omit<
  ComponentProps<typeof MenuPrimitive.MenuRadioItem>,
  "class"
> & {
  class?: string
}
const MenubarRadioItem = (props: MenubarRadioItemProps) => {
  const others = omit(props, "class", "children")
  return (
    <MenuPrimitive.MenuRadioItem
      class={cn(
        "cn-menubar-radio-item relative flex cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
      {...others}
    >
      <span
        data-slot="menubar-radio-item-indicator"
        class="cn-menubar-radio-item-indicator pointer-events-none absolute flex items-center justify-center"
      >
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
type MenubarLabelProps = ComponentProps<typeof DropdownMenuLabel>
const MenubarLabel = (props: MenubarLabelProps) => (
  <DropdownMenuLabel {...props} class={cn("cn-menubar-label", props.class)} />
)
type MenubarSeparatorProps = ComponentProps<typeof DropdownMenuSeparator>
const MenubarSeparator = (props: MenubarSeparatorProps) => (
  <DropdownMenuSeparator
    {...props}
    class={cn("cn-menubar-separator -mx-1 my-1 h-px", props.class)}
  />
)
type MenubarShortcutProps = ComponentProps<typeof DropdownMenuShortcut>
const MenubarShortcut = (props: MenubarShortcutProps) => (
  <DropdownMenuShortcut
    data-slot="menubar-shortcut"
    {...props}
    class={cn("cn-menubar-shortcut ml-auto", props.class)}
  />
)
type MenubarSubProps = ComponentProps<typeof DropdownMenuSub>
const MenubarSub = (props: MenubarSubProps) => <DropdownMenuSub {...props} />
type MenubarSubTriggerProps = ComponentProps<typeof DropdownMenuSubTrigger>
const MenubarSubTrigger = (props: MenubarSubTriggerProps) => (
  <DropdownMenuSubTrigger
    {...props}
    class={cn("cn-menubar-sub-trigger", props.class)}
  />
)
type MenubarSubContentProps = ComponentProps<typeof DropdownMenuSubContent>
const MenubarSubContent = (props: MenubarSubContentProps) => (
  <DropdownMenuSubContent
    {...props}
    class={cn("cn-menubar-sub-content", props.class)}
  />
)
export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger
}
