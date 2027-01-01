// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import * as ComboboxPrimitive from "@ui-sdk/solid/combobox"
import { omit, Show } from "solid-js"

import { cn } from "~/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton
} from "~/registry/ui/input-group"
const Combobox = ComboboxPrimitive.Combobox
const ComboboxValue = ComboboxPrimitive.ComboboxValue
type ComboboxInputProps = Omit<
  ComponentProps<typeof ComboboxPrimitive.ComboboxInput>,
  "class"
> & {
  class?: string
  children?: JSX.Element
  showTrigger?: boolean
  showClear?: boolean
}
const ComboboxInput = (props: ComboboxInputProps) => {
  const rest = omit(props, "class", "children", "showTrigger", "showClear")
  return (
    <InputGroup class={cn("cn-combobox-input w-auto", props.class)}>
      <ComboboxPrimitive.ComboboxInput
        {...rest}
        data-ui="input-group-control"
        class={cn(
          "cn-input cn-input-group-input w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
        )}
      />
      <InputGroupAddon align="inline-end">
        <Show when={props.showTrigger !== false}>
          <ComboboxTrigger
            disabled={props.disabled}
            class="group-has-data-[slot=combobox-clear]/input-group:hidden"
          />
        </Show>
        <Show when={props.showClear}>
          <ComboboxClear disabled={props.disabled} />
        </Show>
      </InputGroupAddon>
      {props.children}
    </InputGroup>
  )
}
const ComboboxTrigger = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxTrigger>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxTrigger
    aria-label="Show options"
    render={(partProps) => (
      <InputGroupButton {...partProps} size="icon-xs" variant="ghost" />
    )}
    {...props}
    class={cn("cn-combobox-trigger", props.class)}
  >
    {props.children ?? (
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
        class="cn-combobox-trigger-icon pointer-events-none"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    )}
  </ComboboxPrimitive.ComboboxTrigger>
)
const ComboboxClear = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxClear>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxClear
    aria-label="Clear selection"
    render={(partProps) => (
      <InputGroupButton {...partProps} size="icon-xs" variant="ghost" />
    )}
    {...props}
    class={cn("cn-combobox-clear", props.class)}
  >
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
      class="cn-combobox-clear-icon pointer-events-none"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  </ComboboxPrimitive.ComboboxClear>
)
const ComboboxContent = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxContent>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxContent
    sideOffset={6}
    align="start"
    {...props}
    class={cn(
      "cn-combobox-content cn-menu-target cn-menu-translucent group/combobox-content relative z-50 max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) outline-hidden [--list-height:var(--available-height)] [[data-slot=combobox-chips]~&]:min-w-(--anchor-width)",
      props.class
    )}
  />
)
const ComboboxList = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxList>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxList
    {...props}
    class={cn(
      "cn-combobox-list overflow-y-auto overscroll-contain",
      props.class
    )}
  />
)
const itemClass =
  "cn-combobox-item relative flex w-full cursor-default items-center outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0"
const ComboboxItem = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxItem>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxItem {...props} class={cn(itemClass, props.class)}>
    {props.children}
    <ComboboxPrimitive.ComboboxItemIndicator class="cn-combobox-item-indicator">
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
        class="cn-combobox-item-indicator-icon pointer-events-none"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </ComboboxPrimitive.ComboboxItemIndicator>
  </ComboboxPrimitive.ComboboxItem>
)
const ComboboxItemText = ComboboxPrimitive.ComboboxItemText
const ComboboxSelectAll = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxSelectAll>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxSelectAll
    {...props}
    class={cn(itemClass, props.class)}
  >
    {(state) => (
      <>
        {props.children ?? "Select all"}
        <Show when={state.checked || state.indeterminate}>
          <span class="cn-combobox-item-indicator">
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
              class="cn-combobox-item-indicator-icon pointer-events-none"
            >
              <path d={state.checked ? "M20 6 9 17l-5-5" : "M5 12h14"} />
            </svg>
          </span>
        </Show>
      </>
    )}
  </ComboboxPrimitive.ComboboxSelectAll>
)
const ComboboxCreate = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxCreate>,
    "class"
  > & {
    class?: string
  }
) => (
  <ComboboxPrimitive.ComboboxCreate
    {...props}
    class={cn(itemClass, "data-pending:opacity-50", props.class)}
  >
    {props.children ??
      ((state) => (
        <>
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
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          Create “{state.query}”
        </>
      ))}
  </ComboboxPrimitive.ComboboxCreate>
)
const ComboboxGroup = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxGroup>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxGroup
    {...props}
    class={cn("cn-combobox-group", props.class)}
  />
)
const ComboboxLabel = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxGroupLabel>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxGroupLabel
    {...props}
    class={cn("cn-combobox-label", props.class)}
  />
)
const ComboboxEmpty = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxEmpty>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxEmpty
    {...props}
    class={cn("cn-combobox-empty", props.class)}
  />
)
const ComboboxSeparator = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxSeparator>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxSeparator
    {...props}
    class={cn("cn-combobox-separator", props.class)}
  />
)
const ComboboxChips = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxChips>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxChips
    render={InputGroup}
    {...props}
    class={cn(
      "cn-combobox-chips flex-wrap has-data-[slot=combobox-chips-overflow]:flex-nowrap has-data-[slot=combobox-chips-overflow]:overflow-hidden",
      props.class
    )}
  />
)
const ComboboxChip = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxChip>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxChip
    {...props}
    class={cn("cn-combobox-chip", props.class)}
  />
)
const ComboboxChipRemove = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxChipRemove>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxChipRemove
    aria-label="Remove selection"
    {...props}
    class={cn(
      "cn-combobox-chip-remove inline-flex items-center justify-center",
      props.class
    )}
  >
    {props.children ?? (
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
        class="cn-combobox-chip-indicator-icon size-3"
      >
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    )}
  </ComboboxPrimitive.ComboboxChipRemove>
)
const ComboboxChipsOverflow = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxChipsOverflow>,
    "class"
  > & {
    class?: string
  }
) => (
  <ComboboxPrimitive.ComboboxChipsOverflow
    {...props}
    class={cn("cn-combobox-chip shrink-0", props.class)}
  >
    {props.children ?? ((state) => `+${state.count}`)}
  </ComboboxPrimitive.ComboboxChipsOverflow>
)
const ComboboxChipInput = (
  props: Omit<
    ComponentProps<typeof ComboboxPrimitive.ComboboxInput>,
    "class" | "children"
  > & {
    class?: string
    children?: JSX.Element
  }
) => (
  <ComboboxPrimitive.ComboboxInput
    data-ui="input-group-control"
    {...props}
    class={cn(
      "min-w-24 flex-1 outline-none placeholder:text-muted-foreground",
      props.class
    )}
  />
)
export {
  Combobox,
  ComboboxValue,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxClear,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxItemText,
  ComboboxSelectAll,
  ComboboxCreate,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChipsOverflow,
  ComboboxChipInput
}
