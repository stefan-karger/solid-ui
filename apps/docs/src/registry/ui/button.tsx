import { type ComponentProps } from "@solidjs/web"
import * as ButtonPrimitive from "@ui-sdk/solid/button"
import { cva, type VariantProps } from "class-variance-authority"
import { merge, omit } from "solid-js"

import { cn } from "~/lib/utils"
const buttonVariants = cva(
  "group/button cn-button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cn-button-variant-default",
        outline: "cn-button-variant-outline",
        secondary: "cn-button-variant-secondary",
        ghost: "cn-button-variant-ghost",
        destructive: "cn-button-variant-destructive",
        link: "cn-button-variant-link"
      },
      size: {
        default: "cn-button-size-default",
        xs: "cn-button-size-xs",
        sm: "cn-button-size-sm",
        lg: "cn-button-size-lg",
        icon: "cn-button-size-icon",
        "icon-xs": "cn-button-size-icon-xs",
        "icon-sm": "cn-button-size-icon-sm",
        "icon-lg": "cn-button-size-icon-lg"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
)
type ButtonProps = Omit<
  ComponentProps<typeof ButtonPrimitive.Button>,
  "class"
> &
  VariantProps<typeof buttonVariants> & {
    class?: string
  }

// UI SDK gives every part its own data-slot. A Button that another part
// renders, like a dialog close, keeps that part's slot, which its styles and
// behavior read.
const Button = (props: ButtonProps) => {
  const rest = omit(props, "class", "variant", "size", "render")
  return (
    <ButtonPrimitive.Button
      data-variant={props.variant ?? "default"}
      data-size={props.size ?? "default"}
      {...rest}
      class={cn(
        buttonVariants({ variant: props.variant, size: props.size }),
        // A focusable disabled button keeps its pointer events for a tooltip.
        !props.focusableWhenDisabled && "data-disabled:pointer-events-none",
        props.class
      )}
      render={(part, state) => {
        const slotted = merge(part, {
          get "data-slot"() {
            return props["data-slot"] ?? part["data-slot"]
          }
        })
        return props.render ? (
          props.render(slotted, state)
        ) : (
          <button {...slotted} />
        )
      }}
    />
  )
}
export { Button, buttonVariants, type ButtonProps }
