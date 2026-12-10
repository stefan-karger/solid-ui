// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import * as CheckboxPrimitive from "@ui-sdk/solid/checkbox"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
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
          class="group-data-indeterminate/checkbox:hidden"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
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
          class="hidden group-data-indeterminate/checkbox:block"
        >
          <path d="M5 12h14" />
        </svg>
      </CheckboxPrimitive.CheckboxIndicator>
    </CheckboxPrimitive.Checkbox>
  )
}
export { Checkbox, type CheckboxProps }
