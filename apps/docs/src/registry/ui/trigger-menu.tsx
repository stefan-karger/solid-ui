import type { ComponentProps } from "@solidjs/web"
import * as TriggerMenuPrimitive from "@ui-sdk/solid/trigger-menu"
import { createMemo, For, Show } from "solid-js"

import { cn } from "~/lib/utils"
import { Textarea } from "~/registry/ui/textarea"

type WithClass<T> = Omit<T, "class"> & { class?: string }

const TriggerMenu = TriggerMenuPrimitive.TriggerMenu

type TriggerMenuInputProps = ComponentProps<
  typeof TriggerMenuPrimitive.TriggerMenuInput
>

const TriggerMenuInput = (props: TriggerMenuInputProps) => (
  <TriggerMenuPrimitive.TriggerMenuInput
    render={(part) => <Textarea {...part} />}
    {...props}
  />
)

type TriggerMenuContentProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuContent>
>

const TriggerMenuContent = (props: TriggerMenuContentProps) => (
  <TriggerMenuPrimitive.TriggerMenuContent
    sideOffset={6}
    align="start"
    {...props}
    class={cn(
      "cn-trigger-menu-content cn-menu-target cn-menu-translucent group/trigger-menu-content relative z-50 max-h-(--available-height) max-w-(--available-width) origin-(--transform-origin) [--list-height:var(--available-height)]",
      props.class
    )}
  >
    {props.children ?? <TriggerMenuList />}
  </TriggerMenuPrimitive.TriggerMenuContent>
)

const TriggerMenuDataItems = (props: {
  items: TriggerMenuPrimitive.TriggerMenuData<unknown>
}) => (
  <For each={props.items}>
    {(entry) => {
      if (typeof entry === "string") {
        return (
          <TriggerMenuItem value={entry}>
            <span class="truncate">{entry}</span>
          </TriggerMenuItem>
        )
      }
      if ("value" in entry) {
        return (
          <TriggerMenuItem
            value={entry.value}
            label={entry.label}
            disabled={entry.disabled === true}
          >
            <span class="truncate">{entry.label}</span>
          </TriggerMenuItem>
        )
      }
      if (entry.type === "separator") {
        return <TriggerMenuSeparator />
      }
      return (
        <TriggerMenuGroup>
          <Show when={entry.label}>
            {(label) => <TriggerMenuLabel>{label()}</TriggerMenuLabel>}
          </Show>
          <TriggerMenuDataItems items={entry.items} />
        </TriggerMenuGroup>
      )
    }}
  </For>
)

// Keeps the matches while the menu closes. Choosing one clears the query, which
// would show every item for a moment.
const TriggerMenuDefaultItems = (props: {
  state: TriggerMenuPrimitive.TriggerMenuContentState
}) => {
  const items = createMemo<TriggerMenuPrimitive.TriggerMenuData<unknown>>(
    (shown) => (props.state.open || !shown ? props.state.items : shown)
  )
  return <TriggerMenuDataItems items={items()} />
}

type TriggerMenuListProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuList>
>

const TriggerMenuList = (props: TriggerMenuListProps) => (
  <TriggerMenuPrimitive.TriggerMenuList
    {...props}
    class={cn(
      "cn-trigger-menu-list overflow-y-auto overscroll-contain transition-opacity aria-busy:opacity-50",
      props.class
    )}
  >
    {props.children ??
      ((state: TriggerMenuPrimitive.TriggerMenuContentState) => (
        <TriggerMenuDefaultItems state={state} />
      ))}
  </TriggerMenuPrimitive.TriggerMenuList>
)

type TriggerMenuItemProps<T = string> = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuItem<T>>
>

const TriggerMenuItem = <T = string,>(props: TriggerMenuItemProps<T>) => (
  <TriggerMenuPrimitive.TriggerMenuItem
    {...props}
    class={cn(
      "cn-trigger-menu-item relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      props.class
    )}
  />
)

type TriggerMenuItemIconProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuItemIcon>
>

const TriggerMenuItemIcon = (props: TriggerMenuItemIconProps) => (
  <TriggerMenuPrimitive.TriggerMenuItemIcon
    {...props}
    class={cn("flex shrink-0 items-center justify-center", props.class)}
  />
)

type TriggerMenuGroupProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuGroup>
>

const TriggerMenuGroup = (props: TriggerMenuGroupProps) => (
  <TriggerMenuPrimitive.TriggerMenuGroup
    {...props}
    class={cn("cn-trigger-menu-group", props.class)}
  />
)

type TriggerMenuLabelProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuGroupLabel>
>

const TriggerMenuLabel = (props: TriggerMenuLabelProps) => (
  <TriggerMenuPrimitive.TriggerMenuGroupLabel
    {...props}
    class={cn("cn-trigger-menu-label", props.class)}
  />
)

type TriggerMenuSeparatorProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuSeparator>
>

const TriggerMenuSeparator = (props: TriggerMenuSeparatorProps) => (
  <TriggerMenuPrimitive.TriggerMenuSeparator
    {...props}
    class={cn("cn-trigger-menu-separator", props.class)}
  />
)

type TriggerMenuEmptyProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuEmpty>
>

const TriggerMenuEmpty = (props: TriggerMenuEmptyProps) => (
  <TriggerMenuPrimitive.TriggerMenuEmpty
    {...props}
    class={cn("cn-trigger-menu-empty", props.class)}
  />
)

type TriggerMenuStatusProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuStatus>
>

const TriggerMenuStatus = (props: TriggerMenuStatusProps) => (
  <TriggerMenuPrimitive.TriggerMenuStatus
    {...props}
    class={cn("sr-only", props.class)}
  />
)

type TriggerMenuHintProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuHint>
>

const TriggerMenuHint = (props: TriggerMenuHintProps) => (
  <TriggerMenuPrimitive.TriggerMenuHint
    {...props}
    class={cn(
      "cn-trigger-menu-hint pointer-events-none w-auto! whitespace-pre text-muted-foreground",
      props.class
    )}
  />
)

export {
  createTriggerMenuController,
  type TriggerDefinition,
  type TriggerMenuData,
  type TriggerMenuDataItem,
  type TriggerMenuProps
} from "@ui-sdk/solid/trigger-menu"
export {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuGroup,
  TriggerMenuHint,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuLabel,
  TriggerMenuList,
  TriggerMenuSeparator,
  TriggerMenuStatus,
  type TriggerMenuContentProps,
  type TriggerMenuEmptyProps,
  type TriggerMenuGroupProps,
  type TriggerMenuHintProps,
  type TriggerMenuInputProps,
  type TriggerMenuItemIconProps,
  type TriggerMenuItemProps,
  type TriggerMenuLabelProps,
  type TriggerMenuListProps,
  type TriggerMenuSeparatorProps,
  type TriggerMenuStatusProps
}
