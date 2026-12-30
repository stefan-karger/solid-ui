import { createSignal } from "solid-js"

import { Field, FieldDescription, FieldTitle } from "~/registry/ui/field"
import {
  TokenInput,
  TokenInputEditor,
  toText,
  type TokenInputValue
} from "~/registry/ui/token-input"
import { TriggerMenu, TriggerMenuContent } from "~/registry/ui/trigger-menu"

const files = [
  { value: "src/app.tsx", label: "app.tsx" },
  { value: "src/routes.ts", label: "routes.ts" },
  { value: "src/styles.css", label: "styles.css" }
]

const draft: TokenInputValue = [
  "Move the routes from ",
  { type: "file", value: "src/app.tsx", label: "app.tsx" },
  " to "
]

export default function TokenInputDemo() {
  const [value, setValue] = createSignal(draft)

  return (
    <Field class="w-full max-w-sm">
      <FieldTitle id="token-input-demo">Task</FieldTitle>
      <TokenInput defaultValue={draft} onValueChange={setValue}>
        <TokenInputEditor
          aria-labelledby="token-input-demo"
          placeholder="Type @ to add a file"
        />
        <TriggerMenu triggers={[{ char: "@", type: "file", items: files }]}>
          <TriggerMenuContent />
        </TriggerMenu>
      </TokenInput>
      <FieldDescription>
        Saved as
        <code class="block wrap-anywhere whitespace-pre-wrap">
          {toText(value())}
        </code>
      </FieldDescription>
    </Field>
  )
}
