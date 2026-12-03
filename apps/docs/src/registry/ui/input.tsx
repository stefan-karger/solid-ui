import { type ComponentProps } from "@solidjs/web"
import { Input as SdkInput } from "@ui-sdk/solid/input"

import { cn } from "~/lib/utils"

type InputProps = Omit<ComponentProps<typeof SdkInput>, "class"> & {
  class?: string
}

const Input = (props: InputProps) => (
  <SdkInput
    {...props}
    class={cn(
      "cn-input w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
      props.class
    )}
  />
)

export { Input, type InputProps }
