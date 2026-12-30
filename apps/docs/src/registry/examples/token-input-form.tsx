import { createSignal } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldTitle
} from "~/registry/ui/field"
import { TokenInput, TokenInputEditor } from "~/registry/ui/token-input"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuList,
  TriggerMenuStatus
} from "~/registry/ui/trigger-menu"

const fields = [
  { value: "first-name", label: "First name" },
  { value: "company", label: "Company" },
  { value: "plan", label: "Plan" }
]

export default function TokenInputForm() {
  const [saved, setSaved] = createSignal("")

  return (
    <form
      class="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault()
        setSaved(
          String(new FormData(event.currentTarget).get("greeting") ?? "")
        )
      }}
    >
      <FieldGroup>
        <Field>
          <FieldTitle id="token-input-form">Greeting</FieldTitle>
          <TokenInput
            name="greeting"
            required
            submitShortcut="mod+enter"
            defaultValue={[
              "Hello ",
              { type: "field", value: "first-name", label: "First name" },
              ","
            ]}
          >
            <TokenInputEditor
              aria-labelledby="token-input-form"
              placeholder="Type { to insert a field"
            />
            <TriggerMenu
              triggers={[{ char: "{", type: "field", items: fields }]}
            >
              <TriggerMenuStatus />
              <TriggerMenuContent>
                <TriggerMenuEmpty>No fields found.</TriggerMenuEmpty>
                <TriggerMenuList />
              </TriggerMenuContent>
            </TriggerMenu>
          </TokenInput>
          <FieldDescription>
            {saved() ? `Saved ${saved()}` : "Type { to insert a field."}
          </FieldDescription>
        </Field>
        <Button type="submit" class="self-start">
          Save
        </Button>
      </FieldGroup>
    </form>
  )
}
