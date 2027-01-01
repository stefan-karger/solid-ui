import type { ComponentProps } from "@solidjs/web"
import * as OTPInputPrimitive from "@ui-sdk/solid/otp-input"

import { cn } from "~/lib/utils"

export function InputOTP(
  props: Omit<ComponentProps<typeof OTPInputPrimitive.OTPInput>, "class"> & {
    class?: string
  }
) {
  return (
    <OTPInputPrimitive.OTPInput
      {...props}
      class={cn(
        "cn-input-otp flex items-center gap-2 has-disabled:opacity-50",
        props.class
      )}
    />
  )
}

export function InputOTPGroup(
  props: Omit<
    ComponentProps<typeof OTPInputPrimitive.OTPInputGroup>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <OTPInputPrimitive.OTPInputGroup
      {...props}
      class={cn("cn-input-otp-group flex items-center", props.class)}
    />
  )
}

export function InputOTPSlot(
  props: Omit<
    ComponentProps<typeof OTPInputPrimitive.OTPInputSlot>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <OTPInputPrimitive.OTPInputSlot
      {...props}
      class={cn(
        "cn-input-otp-slot relative flex items-center justify-center data-fake-caret:after:absolute data-fake-caret:after:h-4 data-fake-caret:after:w-px data-fake-caret:after:animate-caret-blink data-fake-caret:after:bg-current forced-colors:data-fake-caret:after:bg-[CanvasText] data-active:z-10 forced-colors:data-active:outline-2 forced-colors:data-active:outline-solid",
        props.class
      )}
    />
  )
}

export function InputOTPSeparator(
  props: Omit<
    ComponentProps<typeof OTPInputPrimitive.OTPInputSeparator>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <OTPInputPrimitive.OTPInputSeparator
      {...props}
      class={cn("cn-input-otp-separator", props.class)}
    />
  )
}
