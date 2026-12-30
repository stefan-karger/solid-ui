import { createSignal } from "solid-js"

import { Field, FieldDescription, FieldTitle } from "~/registry/ui/field"
import {
  TokenInput,
  TokenInputEditor,
  TokenInputMenu,
  toText,
  type TokenInputTrigger,
  type TokenInputValue
} from "~/registry/ui/token-input"

const triggers: TokenInputTrigger[] = [
  {
    char: "@",
    type: "person",
    items: [
      { value: "ada", label: "Ada Lovelace" },
      { value: "alan", label: "Alan Turing" },
      { value: "grace", label: "Grace Hopper" },
      { value: "katherine", label: "Katherine Johnson" },
      { value: "margaret", label: "Margaret Hamilton" }
    ]
  },
  {
    char: ":",
    items: ["🎉 tada", "👍 thumbs up", "👀 eyes"],
    insert: (item) => `${item.label.split(" ")[0]} `
  }
]

const draft: TokenInputValue = [
  "Thanks ",
  { type: "person", value: "grace", label: "Grace Hopper" },
  " for the review 🎉 "
]

export default function TokenInputDemo() {
  const [value, setValue] = createSignal(draft)

  return (
    <Field class="w-full max-w-sm">
      <FieldTitle id="token-input-demo">Comment</FieldTitle>
      <TokenInput defaultValue={draft} onValueChange={setValue}>
        <TokenInputEditor
          aria-labelledby="token-input-demo"
          placeholder="Type @ for people or : for emoji"
        />
        <TokenInputMenu triggers={triggers} />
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
