// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
// Ported from ReUI (https://github.com/keenthemes/reui), MIT License, Copyright (c) 2025 Keenthemes Inc.
import type { ComponentProps, JSX } from "@solidjs/web"
import * as StepperPrimitive from "@ui-sdk/solid/stepper"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import { buttonVariants, type ButtonProps } from "~/registry/ui/button"

type WithClass<T> = Omit<T, "class"> & { class?: string }

type StepperProps = WithClass<ComponentProps<typeof StepperPrimitive.Stepper>>

const Stepper = (props: StepperProps) => (
  <StepperPrimitive.Stepper
    {...props}
    class={cn(
      "cn-stepper @container/stepper flex w-full min-w-0 flex-col",
      props.class
    )}
  />
)

type StepperListProps = WithClass<
  ComponentProps<typeof StepperPrimitive.StepperList>
>

const StepperList = (props: StepperListProps) => (
  <StepperPrimitive.StepperList
    {...props}
    class={cn(
      "cn-stepper-list flex w-full min-w-0 [counter-reset:step] data-[orientation=horizontal]:items-center data-[orientation=vertical]:flex-col",
      props.class
    )}
  />
)

type StepperItemProps = WithClass<
  ComponentProps<typeof StepperPrimitive.StepperItem>
>

const StepperItem = (props: StepperItemProps) => (
  <StepperPrimitive.StepperItem
    {...props}
    class={cn(
      "group/stepper-item cn-stepper-item relative flex min-w-0 [counter-increment:step] data-[orientation=horizontal]:items-center data-[orientation=horizontal]:not-last:flex-1 data-[orientation=vertical]:flex-wrap data-[orientation=vertical]:items-start",
      props.class
    )}
  />
)

type StepperTriggerProps = WithClass<
  ComponentProps<typeof StepperPrimitive.StepperTrigger>
>

const StepperTrigger = (props: StepperTriggerProps) => (
  <StepperPrimitive.StepperTrigger
    {...props}
    class={cn(
      "cn-stepper-trigger flex shrink-0 transition-[color,box-shadow] outline-none not-data-disabled:hover:*:data-upcoming:bg-accent data-disabled:cursor-not-allowed",
      props.class
    )}
  />
)

type StepperIndicatorProps = Omit<
  ComponentProps<typeof StepperPrimitive.StepperIndicator>,
  "class" | "children"
> & {
  class?: string
  children?: JSX.Element
}

const StepperIndicator = (props: StepperIndicatorProps) => {
  const others = omit(props, "class", "children")
  return (
    <StepperPrimitive.StepperIndicator
      {...others}
      class={cn(
        "group/stepper-indicator cn-stepper-indicator flex shrink-0 items-center justify-center border border-border bg-background text-muted-foreground tabular-nums transition-colors data-complete:border-primary data-complete:bg-primary data-complete:text-primary-foreground data-current:border-primary data-current:bg-primary data-current:text-primary-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
    >
      <span aria-hidden="true" class="contents">
        {props.children ?? (
          <>
            <span class="group-data-complete/stepper-indicator:hidden before:content-[counter(step)]" />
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
              class="hidden group-data-complete/stepper-indicator:block"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </>
        )}
      </span>
      <span class="sr-only group-not-data-complete/stepper-indicator:hidden">
        Completed
      </span>
    </StepperPrimitive.StepperIndicator>
  )
}

type StepperContentProps = ComponentProps<"div"> & { class?: string }

const StepperContent = (props: StepperContentProps) => (
  <div
    data-slot="stepper-content"
    {...props}
    class={cn(
      "cn-stepper-content flex min-w-0 flex-col group-data-[orientation=vertical]/stepper-item:flex-1 @max-sm/stepper:group-not-data-current/stepper-item:group-data-[orientation=horizontal]/stepper-item:sr-only",
      props.class
    )}
  />
)

type StepperTitleProps = WithClass<
  ComponentProps<typeof StepperPrimitive.StepperTitle>
>

// The trigger takes its name from the title, so the title also says when its
// step is completed.
const StepperTitle = (props: StepperTitleProps) => {
  const others = omit(props, "class", "children")
  return (
    <StepperPrimitive.StepperTitle
      {...others}
      class={cn(
        "group/stepper-title cn-stepper-title text-muted-foreground transition-colors data-complete:text-foreground data-current:text-foreground",
        props.class
      )}
    >
      {props.children}
      <span class="sr-only group-not-data-complete/stepper-title:hidden">
        {" "}
        Completed
      </span>
    </StepperPrimitive.StepperTitle>
  )
}

type StepperDescriptionProps = WithClass<
  ComponentProps<typeof StepperPrimitive.StepperDescription>
>

const StepperDescription = (props: StepperDescriptionProps) => (
  <StepperPrimitive.StepperDescription
    {...props}
    class={cn("cn-stepper-description text-muted-foreground", props.class)}
  />
)

type StepperSeparatorProps = WithClass<
  ComponentProps<typeof StepperPrimitive.StepperSeparator>
>

const StepperSeparator = (props: StepperSeparatorProps) => (
  <StepperPrimitive.StepperSeparator
    {...props}
    class={cn(
      "cn-stepper-separator bg-border transition-colors group-last/stepper-item:hidden data-complete:bg-primary data-[orientation=horizontal]:h-px data-[orientation=horizontal]:min-w-4 data-[orientation=horizontal]:flex-1 data-[orientation=vertical]:absolute data-[orientation=vertical]:w-px",
      props.class
    )}
  />
)

type StepperPanelProps = WithClass<
  ComponentProps<typeof StepperPrimitive.StepperPanel>
>

const StepperPanel = (props: StepperPanelProps) => (
  <StepperPrimitive.StepperPanel
    {...props}
    class={cn("cn-stepper-panel min-w-0 outline-none", props.class)}
  />
)

type StepperMoveProps = WithClass<
  ComponentProps<typeof StepperPrimitive.StepperNext>
> &
  Pick<ButtonProps, "variant" | "size">

const StepperPrevious = (props: StepperMoveProps) => {
  const others = omit(props, "class", "children", "variant", "size")
  return (
    <StepperPrimitive.StepperPrevious
      {...others}
      class={cn(
        buttonVariants({
          variant: props.variant ?? "outline",
          size: props.size
        }),
        props.class
      )}
    >
      {props.children ?? "Previous"}
    </StepperPrimitive.StepperPrevious>
  )
}

const StepperNext = (props: StepperMoveProps) => {
  const others = omit(props, "class", "children", "variant", "size")
  return (
    <StepperPrimitive.StepperNext
      {...others}
      class={cn(
        buttonVariants({ variant: props.variant, size: props.size }),
        props.class
      )}
    >
      {props.children ?? "Next"}
    </StepperPrimitive.StepperNext>
  )
}

export {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  type StepperContentProps,
  type StepperDescriptionProps,
  type StepperIndicatorProps,
  type StepperItemProps,
  type StepperListProps,
  type StepperMoveProps,
  type StepperPanelProps,
  type StepperProps,
  type StepperSeparatorProps,
  type StepperTitleProps,
  type StepperTriggerProps
}
