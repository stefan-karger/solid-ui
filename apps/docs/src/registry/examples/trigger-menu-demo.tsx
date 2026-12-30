import { Field, FieldDescription, FieldLabel } from "~/registry/ui/field"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuInput,
  type TriggerDefinition
} from "~/registry/ui/trigger-menu"

const triggers: TriggerDefinition[] = [
  {
    char: "@",
    items: [
      { value: "ada", label: "Ada Lovelace" },
      { value: "alan", label: "Alan Turing" },
      { value: "grace", label: "Grace Hopper" },
      { value: "katherine", label: "Katherine Johnson" },
      { value: "margaret", label: "Margaret Hamilton" }
    ]
  },
  { char: "/", items: ["assign", "close", "remind", "summarize"] }
]

export default function TriggerMenuDemo() {
  return (
    <Field class="w-full max-w-sm">
      <FieldLabel for="trigger-menu-demo">Comment</FieldLabel>
      <TriggerMenu triggers={triggers}>
        <TriggerMenuInput
          id="trigger-menu-demo"
          placeholder="Type @ for people or / for commands"
        />
        <TriggerMenuContent />
      </TriggerMenu>
      <FieldDescription>The choice goes into the text.</FieldDescription>
    </Field>
  )
}
