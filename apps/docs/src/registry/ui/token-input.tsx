// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import * as TokenInputPrimitive from "@ui-sdk/solid/token-input"
import * as TriggerMenuPrimitive from "@ui-sdk/solid/trigger-menu"
import { For, omit, Show } from "solid-js"

import { cn } from "~/lib/utils"

type WithClass<T> = Omit<T, "class"> & { class?: string }

const TokenInput = (props: TokenInputPrimitive.TokenInputProps) => (
  <TokenInputPrimitive.TokenInput
    renderToken={(token) => (
      <TokenInputToken>
        <TokenInputTokenText>{token.label}</TokenInputTokenText>
      </TokenInputToken>
    )}
    {...props}
  />
)

// For a field without tokens. A token pasted into it becomes its label.
const plainTextCodec: TokenInputPrimitive.TokenCodec = {
  format: (token) => token.label,
  parse: (text) => [
    TokenInputPrimitive.toLabel(TokenInputPrimitive.fromText(text))
  ]
}

type TokenInputEditorProps = WithClass<
  ComponentProps<typeof TokenInputPrimitive.TokenInputEditor>
>

const TokenInputEditor = (props: TokenInputEditorProps) => (
  <TokenInputPrimitive.TokenInputEditor
    data-ui="input-group-control"
    {...props}
    class={cn(
      "cn-textarea cn-token-input-editor relative min-h-16 w-full cursor-text wrap-break-word whitespace-pre-wrap outline-none data-empty:flow-root data-empty:before:pointer-events-none data-empty:before:float-start data-empty:before:-me-[100%] data-empty:before:w-full data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)] data-disabled:cursor-not-allowed data-disabled:opacity-50",
      // An input group draws the border and focus ring itself.
      "in-data-[slot=input-group]:flex-1 in-data-[slot=input-group]:rounded-none in-data-[slot=input-group]:border-0 in-data-[slot=input-group]:bg-transparent! in-data-[slot=input-group]:shadow-none! in-data-[slot=input-group]:ring-0!",
      props.class
    )}
  />
)

type TokenInputTokenProps = WithClass<
  ComponentProps<typeof TokenInputPrimitive.TokenInputToken>
>

const TokenInputToken = (props: TokenInputTokenProps) => (
  <TokenInputPrimitive.TokenInputToken
    {...props}
    class={cn(
      "cn-token-input-token relative -top-px inline-flex max-w-full items-center whitespace-nowrap select-none data-pending:motion-safe:animate-pulse [&_svg]:pointer-events-none [&_svg]:shrink-0",
      props.class
    )}
  />
)

type TokenInputTokenTextProps = WithClass<ComponentProps<"span">>

const TokenInputTokenText = (props: TokenInputTokenTextProps) => (
  <span
    data-slot="token-input-token-text"
    {...props}
    class={cn("line-clamp-1 break-all whitespace-normal", props.class)}
  />
)

type TokenInputTokenRemoveProps = WithClass<
  ComponentProps<typeof TokenInputPrimitive.TokenInputTokenRemove>
>

const TokenInputTokenRemove = (props: TokenInputTokenRemoveProps) => (
  <TokenInputPrimitive.TokenInputTokenRemove
    {...props}
    class={cn(
      "cn-token-input-token-remove inline-flex shrink-0 cursor-pointer items-center justify-center data-readonly:hidden data-disabled:hidden",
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
      >
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    )}
  </TokenInputPrimitive.TokenInputTokenRemove>
)

type TokenInputMenuProps<T = string> =
  TriggerMenuPrimitive.TriggerMenuProps<T> & {
    class?: string
  }

const TokenInputMenu = <T = string,>(props: TokenInputMenuProps<T>) => {
  const rest = omit(props, "class", "children")

  return (
    <TriggerMenuPrimitive.TriggerMenu {...rest}>
      <TriggerMenuPrimitive.TriggerMenuHint class="cn-token-input-menu-hint pointer-events-none w-auto! whitespace-pre text-muted-foreground" />
      <TriggerMenuPrimitive.TriggerMenuContent
        sideOffset={6}
        align="start"
        class={cn(
          "cn-token-input-menu cn-menu-target cn-menu-translucent group/token-input-menu relative z-50 max-h-(--available-height) max-w-(--available-width) origin-(--transform-origin) [--list-height:var(--available-height)]",
          props.class
        )}
      >
        {props.children ?? <TokenInputMenuList />}
      </TriggerMenuPrimitive.TriggerMenuContent>
    </TriggerMenuPrimitive.TriggerMenu>
  )
}

const TokenInputMenuDataItems = (props: {
  items: TriggerMenuPrimitive.TriggerMenuData<unknown>
}) => (
  <For each={props.items}>
    {(entry) => {
      if (typeof entry === "string") {
        return (
          <TokenInputMenuItem value={entry}>
            <span class="truncate">{entry}</span>
          </TokenInputMenuItem>
        )
      }
      if ("value" in entry) {
        return (
          <TokenInputMenuItem
            value={entry.value}
            label={entry.label}
            disabled={entry.disabled === true}
          >
            <span class="truncate">{entry.label}</span>
          </TokenInputMenuItem>
        )
      }
      if (entry.type === "separator") {
        return <TokenInputMenuSeparator />
      }
      return (
        <TokenInputMenuGroup>
          <Show when={entry.label}>
            {(label) => <TokenInputMenuLabel>{label()}</TokenInputMenuLabel>}
          </Show>
          <TokenInputMenuDataItems items={entry.items} />
        </TokenInputMenuGroup>
      )
    }}
  </For>
)

type TokenInputMenuListProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuList>
>

const TokenInputMenuList = (props: TokenInputMenuListProps) => (
  <TriggerMenuPrimitive.TriggerMenuList
    {...props}
    class={cn(
      "cn-token-input-menu-list overflow-y-auto overscroll-contain transition-opacity aria-busy:opacity-50",
      props.class
    )}
  >
    {props.children ??
      ((state: TriggerMenuPrimitive.TriggerMenuContentState) => (
        <TokenInputMenuDataItems items={state.items} />
      ))}
  </TriggerMenuPrimitive.TriggerMenuList>
)

type TokenInputMenuItemProps<T = string> = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuItem<T>>
>

const TokenInputMenuItem = <T = string,>(props: TokenInputMenuItemProps<T>) => (
  <TriggerMenuPrimitive.TriggerMenuItem
    {...props}
    class={cn(
      "cn-token-input-menu-item relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      props.class
    )}
  />
)

type TokenInputMenuGroupProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuGroup>
>

const TokenInputMenuGroup = (props: TokenInputMenuGroupProps) => (
  <TriggerMenuPrimitive.TriggerMenuGroup
    {...props}
    class={cn("cn-token-input-menu-group", props.class)}
  />
)

type TokenInputMenuLabelProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuGroupLabel>
>

const TokenInputMenuLabel = (props: TokenInputMenuLabelProps) => (
  <TriggerMenuPrimitive.TriggerMenuGroupLabel
    {...props}
    class={cn("cn-token-input-menu-label", props.class)}
  />
)

type TokenInputMenuSeparatorProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuSeparator>
>

const TokenInputMenuSeparator = (props: TokenInputMenuSeparatorProps) => (
  <TriggerMenuPrimitive.TriggerMenuSeparator
    {...props}
    class={cn("cn-token-input-menu-separator", props.class)}
  />
)

type TokenInputMenuEmptyProps = WithClass<
  ComponentProps<typeof TriggerMenuPrimitive.TriggerMenuEmpty>
>

const TokenInputMenuEmpty = (props: TokenInputMenuEmptyProps) => (
  <TriggerMenuPrimitive.TriggerMenuEmpty
    {...props}
    class={cn("cn-token-input-menu-empty", props.class)}
  />
)

export {
  createTokenInputController,
  fromText,
  toLabel,
  toText,
  type Token,
  type TokenCodec,
  type TokenDeletion,
  type TokenInputProps,
  type TokenInputValue
} from "@ui-sdk/solid/token-input"
export {
  createTriggerMenuController as createTokenInputMenuController,
  type TokenInsert,
  type TriggerDefinition as TokenInputTrigger
} from "@ui-sdk/solid/trigger-menu"
export {
  plainTextCodec,
  TokenInput,
  TokenInputEditor,
  TokenInputMenu,
  TokenInputMenuEmpty,
  TokenInputMenuGroup,
  TokenInputMenuItem,
  TokenInputMenuLabel,
  TokenInputMenuList,
  TokenInputMenuSeparator,
  TokenInputToken,
  TokenInputTokenRemove,
  TokenInputTokenText,
  type TokenInputEditorProps,
  type TokenInputMenuProps,
  type TokenInputMenuEmptyProps,
  type TokenInputMenuGroupProps,
  type TokenInputMenuItemProps,
  type TokenInputMenuLabelProps,
  type TokenInputMenuListProps,
  type TokenInputMenuSeparatorProps,
  type TokenInputTokenProps,
  type TokenInputTokenRemoveProps,
  type TokenInputTokenTextProps
}
