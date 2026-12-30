// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { createSignal, For, Show } from "solid-js"

import { Bubble, BubbleContent } from "~/registry/ui/bubble"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton
} from "~/registry/ui/input-group"
import { Message, MessageContent } from "~/registry/ui/message"
import {
  createTokenInputController,
  InputGroupTokenInputEditor,
  toLabel,
  TokenInput,
  TokenInputToken,
  TokenInputTokenRemove,
  type Token,
  type TokenInputValue
} from "~/registry/ui/token-input"
import {
  createTriggerMenuController,
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuHint,
  TriggerMenuList,
  TriggerMenuStatus,
  type TriggerDefinition
} from "~/registry/ui/trigger-menu"

const triggers: TriggerDefinition[] = [
  {
    char: "@",
    type: "file",
    items: [
      { value: "src/app.tsx", label: "app.tsx", keywords: ["src"] },
      { value: "src/routes.ts", label: "routes.ts", keywords: ["src"] },
      { value: "src/styles.css", label: "styles.css", keywords: ["src"] },
      { value: "README.md", label: "README.md" }
    ]
  },
  {
    char: "/",
    type: "skill",
    boundary: "start",
    items: [
      { value: "review", label: "review" },
      { value: "explain", label: "explain" },
      {
        value: "search",
        label: "search",
        arguments: [{ name: "query", hint: "<query>", required: true }]
      }
    ]
  }
]

const text = (token: Token) =>
  token.type === "skill" ? `/${token.label}` : token.label

// Stands in for reading the file before it can be sent.
const readFile = () => new Promise<void>((resolve) => setTimeout(resolve, 800))

export default function PromptInputMentions() {
  const prompt = createTokenInputController()
  const menu = createTriggerMenuController()
  const [value, setValue] = createSignal<TokenInputValue>([])
  const [sent, setSent] = createSignal<TokenInputValue>([
    { type: "skill", value: "review", label: "review" },
    " the routes in ",
    { type: "file", value: "src/routes.ts", label: "routes.ts" }
  ])

  const isPending = () =>
    value().some(
      (part) => typeof part !== "string" && part.status === "pending"
    )
  const canSend = () => !isPending() && toLabel(value()).trim().length > 0

  function send() {
    if (!canSend()) {
      return
    }
    setSent(value())
    prompt.clear()
  }

  return (
    <div class="mx-auto flex w-full max-w-lg flex-col gap-6 py-6">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>
              <For each={sent()}>
                {(part) =>
                  typeof part === "string" ? (
                    part
                  ) : (
                    <span class="font-medium text-primary">{text(part)}</span>
                  )
                }
              </For>
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <TokenInput
        controller={prompt}
        value={value()}
        onValueChange={setValue}
        onSubmit={send}
        renderToken={(token) => (
          <TokenInputToken>
            <Show when={token.type === "file"}>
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
              {text(token)}
            </span>
            <TokenInputTokenRemove />
          </TokenInputToken>
        )}
      >
        <InputGroup>
          <InputGroupTokenInputEditor
            aria-label="Message"
            placeholder="Type @ for files or / for skills"
            class="p-3"
          />
          <InputGroupAddon align="block-end">
            <InputGroupButton
              size="icon-sm"
              variant="outline"
              class="rounded-full"
              aria-label="Add a file"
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
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </svg>
            </InputGroupButton>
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
        <TriggerMenu
          controller={menu}
          triggers={triggers}
          onSelect={(_, details) =>
            details.trigger === "@" ? readFile() : undefined
          }
        >
          <TriggerMenuHint />
          <TriggerMenuStatus />
          <TriggerMenuContent>
            <TriggerMenuEmpty>No matches.</TriggerMenuEmpty>
            <TriggerMenuList />
          </TriggerMenuContent>
        </TriggerMenu>
      </TokenInput>
    </div>
  )
}
