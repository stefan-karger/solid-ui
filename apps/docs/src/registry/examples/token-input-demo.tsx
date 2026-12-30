import { Field, FieldDescription, FieldTitle } from "~/registry/ui/field"
import {
  TokenInput,
  TokenInputEditor,
  type TokenInputValue
} from "~/registry/ui/token-input"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuList,
  TriggerMenuStatus
} from "~/registry/ui/trigger-menu"

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "alan", label: "Alan Turing" },
  { value: "grace", label: "Grace Hopper" },
  { value: "katherine", label: "Katherine Johnson" },
  { value: "margaret", label: "Margaret Hamilton" }
]

const draft: TokenInputValue = [
  "Thanks ",
  { type: "person", value: "grace", label: "Grace Hopper" },
  " for the review."
]

export default function TokenInputDemo() {
  return (
    <Field class="w-full max-w-sm">
      <FieldTitle id="token-input-demo">Comment</FieldTitle>
      <TokenInput defaultValue={draft}>
        <TokenInputEditor
          aria-labelledby="token-input-demo"
          placeholder="Type @ to mention someone"
        />
        <TriggerMenu triggers={[{ char: "@", type: "person", items: people }]}>
          <TriggerMenuStatus />
          <TriggerMenuContent>
            <TriggerMenuEmpty>No people found.</TriggerMenuEmpty>
            <TriggerMenuList />
          </TriggerMenuContent>
        </TriggerMenu>
      </TokenInput>
      <FieldDescription>
        Backspace deletes a mention as a whole.
      </FieldDescription>
    </Field>
  )
}
