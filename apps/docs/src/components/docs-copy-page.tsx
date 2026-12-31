import { CheckIcon, ChevronDownIcon, CopyIcon } from "@lucide/solid"
import { createSignal, For, onCleanup, onSettled, Show } from "solid-js"

import { copyToClipboard } from "~/lib/clipboard"
import { Button } from "~/registry/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "~/registry/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "~/registry/ui/dropdown-menu"

const menuItems: { icon: string; label: string; service?: string }[] = [
  { icon: "markdown", label: "View as Markdown" },
  {
    icon: "chatgpt",
    label: "Open in ChatGPT",
    service: "https://chatgpt.com/"
  },
  { icon: "claude", label: "Open in Claude", service: "https://claude.ai/new" },
  { icon: "scira", label: "Open in Scira", service: "https://scira.ai/" }
]

function promptUrl(service: string, pageUrl: string) {
  const url = new URL(service)
  url.searchParams.set(
    "q",
    `I’m looking at this Solid UI documentation: ${pageUrl}. Help me understand how to use it. Explain concepts, give examples, or help debug based on this page.`
  )
  return url.href
}

export default function DocsCopyPage(props: {
  markdown: string
  pagePath: string
}) {
  const [origin, setOrigin] = createSignal("")
  const [status, setStatus] = createSignal("")
  let resetTimer: ReturnType<typeof setTimeout> | undefined

  onSettled(() => {
    setOrigin(window.location.origin)
  })
  onCleanup(() => clearTimeout(resetTimer))

  async function copyPage() {
    const copied = await copyToClipboard(props.markdown)
    clearTimeout(resetTimer)
    setStatus(copied ? "Page copied" : "Could not copy page")
    resetTimer = setTimeout(() => setStatus(""), 2000)
  }

  return (
    <>
      <ButtonGroup>
        <Button type="button" variant="secondary" onClick={copyPage}>
          <Show when={status() === "Page copied"} fallback={<CopyIcon />}>
            <CheckIcon />
          </Show>
          Copy Page
        </Button>
        <ButtonGroupSeparator class="bg-foreground/10" />
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Copy Page options"
            render={(part) => (
              <Button {...part} variant="secondary" size="icon" />
            )}
          >
            <ChevronDownIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" class="w-max">
            <For each={menuItems}>
              {(item) => (
                <DropdownMenuItem
                  render={(part) => (
                    <a
                      {...part}
                      href={
                        item.service
                          ? promptUrl(
                              item.service,
                              `${origin()}${props.pagePath}`
                            )
                          : `${props.pagePath}.md`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  )}
                >
                  <svg
                    class="size-4 text-muted-foreground"
                    fill="none"
                    aria-hidden="true"
                  >
                    <use href={`/docs-copy-icons.svg#${item.icon}`} />
                  </svg>
                  {item.label}
                </DropdownMenuItem>
              )}
            </For>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>
      <span class="sr-only" role="status">
        {status()}
      </span>
    </>
  )
}
