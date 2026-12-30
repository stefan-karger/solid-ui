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
  createTriggerMenuController,
  TriggerMenu,
  TriggerMenuContent
} from "~/registry/ui/trigger-menu"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "alan", label: "Alan Turing" },
  { value: "grace", label: "Grace Hopper" },
  { value: "katherine", label: "Katherine Johnson" },
  { value: "margaret", label: "Margaret Hamilton" }
]

export default function TokenInputGroup() {
  const menu = createTriggerMenuController()
  const [value, setValue] = createSignal<TokenInputValue>([])

  const canSend = () => toLabel(value()).trim().length > 0

  function send() {
    if (canSend()) {
      setValue([])
    }
  }

  return (
    <div class="w-full max-w-sm">
      <TokenInput value={value()} onValueChange={setValue} onSubmit={send}>
        <InputGroup>
          <TokenInputEditor aria-label="Reply" placeholder="Write a reply" />
          <InputGroupAddon align="block-end">
            <InputGroupButton
              size="icon-sm"
              aria-label="Mention someone"
              onClick={() => void menu.open({ trigger: "@" })}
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
                <circle cx="12" cy="12" r="4" />
                <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
              </svg>
            </InputGroupButton>
            <InputGroupButton
              size="icon-sm"
              variant="default"
              class="ml-auto"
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
        <TriggerMenu
          controller={menu}
          triggers={[{ char: "@", type: "person", items: people }]}
        >
          <TriggerMenuContent />
        </TriggerMenu>
      </TokenInput>
    </div>
  )
}
