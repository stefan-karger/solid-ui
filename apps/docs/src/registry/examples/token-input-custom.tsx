import { Show } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  TokenInput,
  TokenInputEditor,
  TokenInputToken,
  TokenInputTokenRemove,
  TokenInputTokenText,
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
              <IconPlaceholder lucide="FileIcon" solar="FileIcon" />
            </Show>
            <TokenInputTokenText>{token.label}</TokenInputTokenText>
            <TokenInputTokenRemove />
          </TokenInputToken>
        )}
      >
        <TokenInputEditor aria-label="Note" />
      </TokenInput>
    </div>
  )
}
