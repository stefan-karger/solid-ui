// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import * as TokenInputPrimitive from "@ui-sdk/solid/token-input"

import { cn } from "~/lib/utils"

type WithClass<T> = Omit<T, "class"> & { class?: string }

const TokenInput = (props: TokenInputPrimitive.TokenInputProps) => (
  <TokenInputPrimitive.TokenInput
    renderToken={(token) => (
      <TokenInputToken>
        <span class="line-clamp-1 break-all whitespace-normal">
          {token.label}
        </span>
      </TokenInputToken>
    )}
    {...props}
  />
)

type TokenInputEditorProps = WithClass<
  ComponentProps<typeof TokenInputPrimitive.TokenInputEditor>
>

const TokenInputEditor = (props: TokenInputEditorProps) => (
  <TokenInputPrimitive.TokenInputEditor
    {...props}
    class={cn(
      "cn-textarea cn-token-input-editor relative min-h-16 w-full cursor-text wrap-break-word whitespace-pre-wrap outline-none data-empty:flow-root data-empty:before:pointer-events-none data-empty:before:float-start data-empty:before:-me-[100%] data-empty:before:w-full data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)] data-disabled:cursor-not-allowed data-disabled:opacity-50",
      props.class
    )}
  />
)

/** The editor inside an `InputGroup`, which draws the border and focus ring. */
const InputGroupTokenInputEditor = (props: TokenInputEditorProps) => (
  <TokenInputEditor
    data-ui="input-group-control"
    {...props}
    class={cn("cn-input-group-textarea flex-1", props.class)}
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
  InputGroupTokenInputEditor,
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  type TokenInputEditorProps,
  type TokenInputTokenProps,
  type TokenInputTokenRemoveProps
}
