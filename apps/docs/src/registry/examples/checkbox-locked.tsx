import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { Checkbox } from "~/registry/ui/checkbox"
import { Field, FieldLabel } from "~/registry/ui/field"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/registry/ui/tooltip"

export default function CheckboxLocked() {
  return (
    <Field orientation="horizontal" data-disabled class="w-auto">
      <Checkbox id="checkbox-locked" disabled />
      <FieldLabel for="checkbox-locked">Require single sign-on</FieldLabel>
      {/* Outside the label, so it can be focused while the checkbox is disabled. */}
      <Tooltip>
        <TooltipTrigger
          aria-label="Why this is unavailable"
          class="text-muted-foreground"
        >
          <IconPlaceholder
            lucide="LockIcon"
            solar="LockIcon"
            class="size-3.5"
          />
        </TooltipTrigger>
        <TooltipContent>Available on the Business plan</TooltipContent>
      </Tooltip>
    </Field>
  )
}
