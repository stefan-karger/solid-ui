import { createSignal } from "solid-js"

import { Field, FieldDescription, FieldTitle } from "~/registry/ui/field"
import {
  plainTextCodec,
  toLabel,
  TokenInput,
  TokenInputEditor,
  TokenInputMenu,
  type TokenInputTrigger
} from "~/registry/ui/token-input"

const triggers: TokenInputTrigger[] = [
  {
    char: "#",
    items: [
      { type: "group", label: "Type", items: ["bug", "docs", "feature"] },
      { type: "group", label: "Priority", items: ["low", "high", "urgent"] }
    ],
    insert: (item) => `#${item.label} `
  }
]

export default function TokenInputText() {
  const [text, setText] = createSignal("")

  return (
    <Field class="w-full max-w-sm">
      <FieldTitle id="token-input-text">Task</FieldTitle>
      <TokenInput
        codec={plainTextCodec}
        value={[text()]}
        onValueChange={(value) => setText(toLabel(value))}
      >
        <TokenInputEditor
          aria-labelledby="token-input-text"
          placeholder="Type # to add a label"
        />
        <TokenInputMenu triggers={triggers} />
      </TokenInput>
      <FieldDescription class="whitespace-pre-wrap">
        {`Text: ${text()}`}
      </FieldDescription>
    </Field>
  )
}
