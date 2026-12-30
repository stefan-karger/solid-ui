// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { Show } from "solid-js"

import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  type TokenInputValue
} from "~/registry/ui/token-input"

const draft: TokenInputValue = [
  "Ask ",
  { type: "person", value: "ada", label: "Ada Lovelace" },
  " about ",
  { type: "file", value: "docs/notes.md", label: "notes.md" },
  " and ",
  { type: "file", value: "draft.md", label: "draft.md", status: "unresolved" }
]

export default function TokenInputCustom() {
  return (
    <div class="w-full max-w-sm">
      <TokenInput
        defaultValue={draft}
        renderToken={(token) => (
          <TokenInputToken>
            <Show when={token.type === "file"} fallback="@">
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
                <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />
                <path d="M14 2v5a1 1 0 0 0 1 1h5" />
              </svg>
            </Show>
            <span class="line-clamp-1 break-all whitespace-normal">
              {token.label}
            </span>
            <TokenInputTokenRemove />
          </TokenInputToken>
        )}
      >
        <TokenInputEditor aria-label="Note" />
      </TokenInput>
    </div>
  )
}
