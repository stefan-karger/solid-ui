import { createSignal, For, Show } from "solid-js"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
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
              fallback={<IconPlaceholder lucide="EyeIcon" solar="EyeIcon" />}
            >
              <IconPlaceholder lucide="EyeOffIcon" solar="EyeOffIcon" />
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
                {met() ? (
                  <IconPlaceholder
                    lucide="CheckIcon"
                    solar="CheckIcon"
                    class="size-3.5 shrink-0"
                  />
                ) : (
                  <IconPlaceholder
                    lucide="MinusIcon"
                    solar="MinusIcon"
                    class="size-3.5 shrink-0"
                  />
                )}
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
