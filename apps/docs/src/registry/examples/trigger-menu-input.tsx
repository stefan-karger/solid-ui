import { Field, FieldLabel } from "~/registry/ui/field"
import { Input } from "~/registry/ui/input"
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuStatus
} from "~/registry/ui/trigger-menu"

export default function TriggerMenuInputExample() {
  return (
    <Field class="w-full max-w-xs">
      <FieldLabel for="trigger-menu-input">Task</FieldLabel>
      <TriggerMenu
        autoHighlight={false}
        triggers={[{ char: "#", items: ["bug", "docs", "feature", "chore"] }]}
      >
        <TriggerMenuInput
          id="trigger-menu-input"
          placeholder="Type # to add a label"
          render={(props) => <Input {...props} />}
        />
        <TriggerMenuStatus />
        <TriggerMenuContent>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </Field>
  )
}
