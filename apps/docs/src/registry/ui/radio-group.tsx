import type { ComponentProps } from "@solidjs/web"
import * as RadioPrimitive from "@ui-sdk/solid/radio"

import { cn } from "~/lib/utils"
type RadioGroupProps = Omit<
  ComponentProps<typeof RadioPrimitive.RadioGroup>,
  "class"
> & {
  class?: string
}
const RadioGroup = (props: RadioGroupProps) => (
  <RadioPrimitive.RadioGroup
    {...props}
    class={cn("cn-radio-group w-full", props.class)}
  />
)
type RadioGroupItemProps = Omit<
  ComponentProps<typeof RadioPrimitive.Radio>,
  "class"
> & {
  class?: string
}
const RadioGroupItem = (props: RadioGroupItemProps) => (
  <RadioPrimitive.Radio
    {...props}
    class={cn(
      "cn-radio-group-item peer relative aspect-square shrink-0 border outline-none data-disabled:opacity-50",
      props.class
    )}
  >
    <RadioPrimitive.RadioIndicator class="cn-radio-group-indicator">
      <span class="cn-radio-group-indicator-icon forced-colors:bg-[CanvasText]" />
    </RadioPrimitive.RadioIndicator>
  </RadioPrimitive.Radio>
)
export {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupItemProps,
  type RadioGroupProps
}
