// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { createSignal, For, Show } from "solid-js"

import { cn } from "~/lib/utils"
import { Field, FieldDescription, FieldLabel } from "~/registry/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from "~/registry/ui/input-group"

const rules = [
  { label: "At least 12 characters", test: /.{12,}/ },
  {
    label: "A lowercase and an uppercase letter",
    test: /(?=.*[a-z])(?=.*[A-Z])/
  },
  { label: "A number", test: /\d/ },
  { label: "A symbol", test: /[^A-Za-z0-9\s]/ }
]
const strengths = ["Too weak", "Weak", "Fair", "Good", "Strong"]

export default function InputPassword() {
  const [password, setPassword] = createSignal("")
  const [visible, setVisible] = createSignal(false)
  const score = () => rules.filter((rule) => rule.test.test(password())).length

  return (
    <Field class="max-w-xs">
      <FieldLabel for="input-password">New password</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="input-password"
          type={visible() ? "text" : "password"}
          autocomplete="new-password"
          aria-describedby="input-password-strength input-password-rules"
          value={password()}
          onValueChange={setPassword}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={visible() ? "Hide password" : "Show password"}
            onClick={() => setVisible((value) => !value)}
          >
            <Show
              when={visible()}
              fallback={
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
                  <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              }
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
                <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                <path d="m2 2 20 20" />
              </svg>
            </Show>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <div aria-hidden="true" class="flex gap-1">
        <For each={rules}>
          {(_, index) => (
            <div
              class={cn(
                "h-1 flex-1 rounded-full bg-muted transition-colors",
                index() < score() && "bg-primary"
              )}
            />
          )}
        </For>
      </div>
      <FieldDescription id="input-password-strength" aria-live="polite">
        {password() ? strengths[score()] : "Enter a password"}
      </FieldDescription>
      <ul id="input-password-rules" class="grid gap-1 text-sm">
        <For each={rules}>
          {(rule) => {
            const met = () => rule.test.test(password())
            return (
              <li
                class={cn(
                  "flex items-center gap-2",
                  !met() && "text-muted-foreground"
                )}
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
                  class="size-3.5 shrink-0"
                >
                  <path d={met() ? "M20 6 9 17l-5-5" : "M5 12h14"} />
                </svg>
                {rule.label}
                <span class="sr-only">{met() ? "(met)" : "(not met)"}</span>
              </li>
            )
          }}
        </For>
      </ul>
    </Field>
  )
}
