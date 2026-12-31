import { createSignal } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton
} from "~/registry/ui/input-group"
import {
  toLabel,
  TokenInput,
  TokenInputEditor,
  TokenInputMenu,
  type TokenInputTrigger,
  type TokenInputValue
} from "~/registry/ui/token-input"

const triggers: TokenInputTrigger[] = [
  {
    char: "@",
    type: "file",
    items: [
      { value: "src/app.tsx", label: "app.tsx" },
      { value: "src/routes.ts", label: "routes.ts" },
      { value: "src/styles.css", label: "styles.css" }
    ]
  },
  {
    char: "/",
    type: "skill",
    boundary: "start",
    items: [
      { value: "review", label: "/review" },
      { value: "explain", label: "/explain" },
      { value: "test", label: "/test" }
    ]
  }
]

export default function PromptInputMentions() {
  const [value, setValue] = createSignal<TokenInputValue>([])
  const canSend = () => toLabel(value()).trim().length > 0

  function send() {
    if (canSend()) {
      setValue([])
    }
  }

  return (
    <div class="mx-auto w-full max-w-lg py-6">
      <TokenInput value={value()} onValueChange={setValue} onSubmit={send}>
        <InputGroup>
          <TokenInputEditor
            aria-label="Message"
            placeholder="Type @ for files or / for skills"
            class="p-3"
          />
          <InputGroupAddon align="block-end">
            <InputGroupButton
              size="icon-sm"
              variant="default"
              class="ml-auto rounded-full"
              aria-label="Send"
              disabled={!canSend()}
              onClick={send}
            >
              <IconPlaceholder lucide="ArrowUpIcon" solar="ArrowUpIcon" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <TokenInputMenu triggers={triggers} />
      </TokenInput>
    </div>
  )
}
