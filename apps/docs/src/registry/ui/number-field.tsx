// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import * as NumberInputPrimitive from "@ui-sdk/solid/number-input"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  type InputGroupAddonProps
} from "~/registry/ui/input-group"

type NumberFieldProps = Omit<
  ComponentProps<typeof NumberInputPrimitive.NumberInput>,
  "class"
> & {
  class?: string
}

const NumberField = (props: NumberFieldProps) => (
  <NumberInputPrimitive.NumberInput
    {...props}
    class={cn("flex w-full flex-col gap-2", props.class)}
  />
)

type NumberFieldGroupProps = Omit<
  ComponentProps<typeof NumberInputPrimitive.NumberInputGroup>,
  "class" | "render"
> & {
  class?: string
}

const NumberFieldGroup = (props: NumberFieldGroupProps) => (
  <NumberInputPrimitive.NumberInputGroup
    {...props}
    render={(part) => <InputGroup {...part} />}
  />
)

type NumberFieldInputProps = Omit<
  ComponentProps<typeof NumberInputPrimitive.NumberInputControl>,
  "class"
> & {
  class?: string
}

const NumberFieldInput = (props: NumberFieldInputProps) => (
  <NumberInputPrimitive.NumberInputControl
    {...props}
    data-ui="input-group-control"
    class={cn(
      "cn-input cn-input-group-input w-full min-w-0 flex-1 text-center tabular-nums outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
      props.class
    )}
  />
)

type NumberFieldStepProps = Omit<
  ComponentProps<typeof NumberInputPrimitive.NumberInputIncrement>,
  "class" | "children" | "render"
> & {
  class?: string
  children?: JSX.Element
  align?: InputGroupAddonProps["align"]
}

// A button at its bound is only aria-disabled: a natively disabled one would
// dim the whole input group.
const NumberFieldDecrement = (props: NumberFieldStepProps) => {
  const others = omit(props, "children", "align")
  return (
    <InputGroupAddon align={props.align ?? "inline-start"}>
      <NumberInputPrimitive.NumberInputDecrement
        aria-label="Decrease"
        {...others}
        render={(part) => (
          <InputGroupButton {...part} size="icon-xs" focusableWhenDisabled />
        )}
      >
        {props.children ?? (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
          </svg>
        )}
      </NumberInputPrimitive.NumberInputDecrement>
    </InputGroupAddon>
  )
}

const NumberFieldIncrement = (props: NumberFieldStepProps) => {
  const others = omit(props, "children", "align")
  return (
    <InputGroupAddon align={props.align ?? "inline-end"}>
      <NumberInputPrimitive.NumberInputIncrement
        aria-label="Increase"
        {...others}
        render={(part) => (
          <InputGroupButton {...part} size="icon-xs" focusableWhenDisabled />
        )}
      >
        {props.children ?? (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
        )}
      </NumberInputPrimitive.NumberInputIncrement>
    </InputGroupAddon>
  )
}

type NumberFieldScrubAreaProps = Omit<
  ComponentProps<typeof NumberInputPrimitive.NumberInputScrubArea>,
  "class" | "children"
> & {
  class?: string
  children?: JSX.Element
}

const NumberFieldScrubArea = (props: NumberFieldScrubAreaProps) => (
  <NumberInputPrimitive.NumberInputScrubArea
    {...props}
    class={cn(
      "w-fit cursor-ew-resize touch-none select-none data-readonly:cursor-default data-[orientation=vertical]:cursor-ns-resize data-disabled:cursor-default [&_label]:cursor-[inherit]",
      props.class
    )}
  >
    {props.children}
    {/* Pointer lock hides the real cursor during a drag. */}
    <NumberInputPrimitive.NumberInputScrubAreaCursor class="-mt-3 -ml-3 size-6 text-foreground drop-shadow-sm">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        class={props.orientation === "vertical" ? "rotate-90" : undefined}
      >
        <path d="m18 8 4 4-4 4" />
        <path d="M2 12h20" />
        <path d="m6 8-4 4 4 4" />
      </svg>
    </NumberInputPrimitive.NumberInputScrubAreaCursor>
  </NumberInputPrimitive.NumberInputScrubArea>
)

export { createNumberInputController as createNumberFieldController } from "@ui-sdk/solid/number-input"
export {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
  type NumberFieldGroupProps,
  type NumberFieldInputProps,
  type NumberFieldProps,
  type NumberFieldScrubAreaProps,
  type NumberFieldStepProps
}
