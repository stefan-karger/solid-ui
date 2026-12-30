import { Field, FieldDescription, FieldLabel } from "~/registry/ui/field"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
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

export default function TriggerMenuDemo() {
  return (
    <Field class="w-full max-w-sm">
      <FieldLabel for="trigger-menu-demo">Comment</FieldLabel>
      <TriggerMenu triggers={[{ char: "@", items: people }]}>
        <TriggerMenuInput
          id="trigger-menu-demo"
          placeholder="Type @ to mention someone"
        />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuEmpty>No people found.</TriggerMenuEmpty>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
      <FieldDescription>The name goes into the text.</FieldDescription>
    </Field>
  )
}
