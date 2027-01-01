import { type ComponentProps } from "@solidjs/web"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"

// The icon libraries type these three differently; size and color it with classes.
type SpinnerProps = Omit<ComponentProps<"svg">, "width" | "height" | "color">

const Spinner = (props: SpinnerProps) => (
  <IconPlaceholder
    lucide="LoaderCircleIcon"
    solar="LoaderIcon"
    role="status"
    aria-label="Loading"
    data-slot="spinner"
    {...props}
    class={cn("cn-spinner size-4 animate-spin", props.class)}
  />
)

export { Spinner, type SpinnerProps }
