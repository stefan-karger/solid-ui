// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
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
            class="size-3.5"
          >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </TooltipTrigger>
        <TooltipContent>Available on the Business plan</TooltipContent>
      </Tooltip>
    </Field>
  )
}
