import type { ComponentProps } from "@solidjs/web"
import * as SwitchPrimitive from "@ui-sdk/solid/switch"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
type SwitchProps = Omit<
  ComponentProps<typeof SwitchPrimitive.Switch>,
  "class"
> & {
  class?: string
  size?: "sm" | "default"
}
const Switch = (props: SwitchProps) => {
  const rest = omit(props, "class", "children", "size")
  return (
    <SwitchPrimitive.Switch
      {...rest}
      data-size={props.size ?? "default"}
      class={cn(
        "cn-switch peer group/switch relative inline-flex items-center justify-start p-0 transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        props.class
      )}
    >
      <SwitchPrimitive.SwitchThumb
        class={cn(
          "cn-switch-thumb pointer-events-none block rounded-[inherit] ring-0 transition-transform forced-colors:bg-[CanvasText]!"
        )}
      />
    </SwitchPrimitive.Switch>
  )
}
export { Switch, type SwitchProps }
