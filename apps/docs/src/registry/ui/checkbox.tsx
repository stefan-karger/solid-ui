import type { ComponentProps } from "@solidjs/web"
import * as CheckboxPrimitive from "@ui-sdk/solid/checkbox"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
type CheckboxProps = Omit<
  ComponentProps<typeof CheckboxPrimitive.Checkbox>,
  "class"
> & {
  class?: string
}
const Checkbox = (props: CheckboxProps) => {
  const rest = omit(props, "class", "children")
  return (
    <CheckboxPrimitive.Checkbox
      {...rest}
      class={cn(
        "cn-checkbox group/checkbox peer relative shrink-0 outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        props.class
      )}
    >
      <CheckboxPrimitive.CheckboxIndicator class="cn-checkbox-indicator">
        <IconPlaceholder
          lucide="CheckIcon"
          solar="CheckIcon"
          class="group-data-indeterminate/checkbox:hidden"
        />
        <IconPlaceholder
          lucide="MinusIcon"
          solar="MinusIcon"
          class="hidden group-data-indeterminate/checkbox:block"
        />
      </CheckboxPrimitive.CheckboxIndicator>
    </CheckboxPrimitive.Checkbox>
  )
}
export { Checkbox, type CheckboxProps }
