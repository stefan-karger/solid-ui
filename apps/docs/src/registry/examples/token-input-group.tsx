import { createSignal } from "solid-js"

import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton
} from "~/registry/ui/input-group"
import {
  createTokenInputMenuController,
  toLabel,
  TokenInput,
  TokenInputEditor,
  TokenInputMenu,
  type TokenInputValue
} from "~/registry/ui/token-input"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "alan", label: "Alan Turing" },
  { value: "grace", label: "Grace Hopper" },
  { value: "katherine", label: "Katherine Johnson" },
  { value: "margaret", label: "Margaret Hamilton" }
]

export default function TokenInputGroup() {
  const menu = createTokenInputMenuController()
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
              <IconPlaceholder lucide="AtSignIcon" solar="MentionCircleIcon" />
            </InputGroupButton>
            <InputGroupButton
              size="icon-sm"
              variant="default"
              class="ml-auto"
              aria-label="Send"
              disabled={!canSend()}
              onClick={send}
            >
              <IconPlaceholder lucide="ArrowUpIcon" solar="ArrowUpIcon" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <TokenInputMenu
          controller={menu}
          triggers={[{ char: "@", type: "person", items: people }]}
        />
      </TokenInput>
    </div>
  )
}
