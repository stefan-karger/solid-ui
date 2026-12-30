// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { createSignal } from "solid-js"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton
} from "~/registry/ui/input-group"
import {
  toLabel,
  TokenInput,
  TokenInputEditor,
  type TokenInputValue
} from "~/registry/ui/token-input"
import {
  TriggerMenu,
  TriggerMenuContent,
  type TriggerDefinition
} from "~/registry/ui/trigger-menu"

const triggers: TriggerDefinition[] = [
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
                <path d="m5 12 7-7 7 7" />
                <path d="M12 19V5" />
              </svg>
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <TriggerMenu triggers={triggers}>
          <TriggerMenuContent />
        </TriggerMenu>
      </TokenInput>
    </div>
  )
}
