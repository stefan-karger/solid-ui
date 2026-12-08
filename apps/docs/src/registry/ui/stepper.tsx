// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  createChange,
  createRovingFocus,
  definePrimitive,
  idPart,
  type ChangeDetails
} from "@ui-sdk/core"
import { createParts } from "@ui-sdk/solid/primitive"
import { omit, Show } from "solid-js"

import { cn } from "~/lib/utils"
import { buttonVariants, type ButtonProps } from "~/registry/ui/button"

type StepperChangeReason =
  | "item-press"
  | "next-press"
  | "previous-press"
  | "imperative"

type StepperOptions = {
  steps: readonly string[]
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?:
    | ((value: string, details: ChangeDetails<StepperChangeReason>) => void)
    | undefined
  completed?: readonly string[] | undefined
  linear?: boolean | undefined
  orientation?: "horizontal" | "vertical" | undefined
}

type StepperState = {
  steps: readonly string[]
  value: string
  completed: readonly string[] | undefined
  linear: boolean
  orientation: "horizontal" | "vertical"
  focused: string | null
}

type StepState = { completed: boolean; current: boolean; index: number }

const configure = (options: StepperOptions) => ({
  steps: options.steps,
  completed: options.completed,
  linear: options.linear ?? false,
  orientation: options.orientation ?? ("horizontal" as const)
})

// Without `completed`, every step before the current one counts as completed.
function stepState(state: StepperState, step: string): StepState {
  const index = state.steps.indexOf(step)
  return {
    index,
    current: step === state.value,
    completed: state.completed
      ? state.completed.includes(step)
      : index < state.steps.indexOf(state.value)
  }
}

function isReachable(state: StepperState, step: string) {
  const index = state.steps.indexOf(step)
  return (
    !state.linear ||
    index <= state.steps.indexOf(state.value) ||
    state.steps.slice(0, index).every((key) => stepState(state, key).completed)
  )
}

// Without `completed`, moving on completes the current step.
function adjacentStep(state: StepperState, by: 1 | -1) {
  const step = state.steps[state.steps.indexOf(state.value) + by]
  return step !== undefined && (!state.completed || isReachable(state, step))
    ? step
    : undefined
}

const stepAttrs = (state: StepperState, step: string) => {
  const { completed, current } = stepState(state, step)
  return {
    "data-completed": completed ? "" : undefined,
    "data-current": current ? "" : undefined
  }
}

const moveAttrs = (disabled: boolean) => ({
  type: "button",
  "aria-disabled": disabled ? "true" : undefined,
  "data-disabled": disabled ? "" : undefined
})

const stepper = definePrimitive({
  name: "stepper",
  options: {
    steps: "list",
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    completed: "list",
    linear: "boolean",
    orientation: "string"
  },
  controlled: ["value"],
  state: (options: StepperOptions): StepperState => ({
    ...configure(options),
    value: options.value ?? options.defaultValue ?? options.steps[0] ?? "",
    focused: null
  }),
  sync: (options) => ({
    ...configure(options),
    ...(options.value === undefined ? {} : { value: options.value })
  }),
  api: (context) => {
    const { store } = context
    const change = createChange(context)
    const roving = createRovingFocus(context, {
      slot: "trigger",
      key: "focused",
      remember: false,
      orientation: () => store.get().orientation,
      disabled: (item) => !isReachable(store.get(), item.key),
      preferred: (item) => item.key === store.get().value,
      claims: (state, item) => item.key === state.value
    })
    const move = (
      by: 1 | -1,
      reason: "next-press" | "previous-press" | "imperative",
      event?: Event
    ) => {
      const step = adjacentStep(store.get(), by)
      return step !== undefined && change("value", step, { reason, event })
    }

    // The button that changed the step may disappear with its panel, so focus
    // moves to the new panel. It stays on a trigger and outside the stepper.
    let { value } = store.get()
    let frame = 0
    const unsubscribe = store.subscribe(() => {
      if (store.get().value === value) return
      value = store.get().value
      cancelAnimationFrame(frame)
      const active = document.activeElement
      if (
        !active?.closest('[data-slot="stepper-trigger"]') &&
        context.element("root")?.contains(active)
      )
        frame = requestAnimationFrame(() =>
          context.element("panel", value)?.focus()
        )
    })
    context.onDestroy(() => {
      unsubscribe()
      if (frame) cancelAnimationFrame(frame)
    })

    return {
      roving,
      setValue: (step: string, event?: Event) =>
        isReachable(store.get(), step) &&
        change("value", step, {
          reason: event ? "item-press" : "imperative",
          event
        }),
      next: (event?: Event) =>
        move(1, event ? "next-press" : "imperative", event),
      previous: (event?: Event) =>
        move(-1, event ? "previous-press" : "imperative", event)
    }
  },
  slots: (slot) => ({
    root: slot<object, StepperState>({
      state: (state) => state,
      attrs: (state) => ({ "data-orientation": state.orientation })
    }),
    list: slot({
      role: "list",
      attrs: (state) => ({
        "aria-label": "Steps",
        "data-orientation": state.orientation
      })
    }),
    item: slot<{ value: string }, StepState>({
      props: { value: "string" },
      role: "listitem",
      state: (state, { props }) => stepState(state, props.value),
      attrs: (state, { props }) => ({
        ...stepAttrs(state, props.value),
        "data-orientation": state.orientation
      })
    }),
    trigger: slot<{ value?: string }, StepState>({
      props: { value: { kind: "string", from: "item", required: true } },
      state: (state, { key }) => stepState(state, key),
      attrs: (state, part) => ({
        ...moveAttrs(!isReachable(state, part.key)),
        ...stepAttrs(state, part.key),
        "aria-current": part.key === state.value ? "step" : undefined,
        tabindex: part.api.roving.tabIndex(state, part)
      }),
      press: ({ api, key }, event) => api.setValue(key, event),
      on: {
        keydown: (event, { el, api }) => {
          if (el) api.roving.keydown(event, el)
        }
      },
      bind: (el, part) => part.api.roving.bind(el, part)
    }),
    status: slot<{ value?: string }, StepState>({
      props: { value: { kind: "string", from: "item", required: true } },
      state: (state, { key }) => stepState(state, key),
      attrs: (state, { key }) => ({
        ...stepAttrs(state, key),
        "aria-current": key === state.value ? "step" : undefined
      })
    }),
    indicator: slot<{ value?: string }, StepState>({
      props: { value: { kind: "string", from: "item", required: true } },
      state: (state, { key }) => stepState(state, key),
      attrs: (state, { key }) => stepAttrs(state, key)
    }),
    title: slot<{ value?: string }>({
      props: { value: { kind: "string", from: "item", required: true } },
      attrs: (_state, { id, key }) => ({
        id: `${id}-title-${idPart(key)}`
      })
    }),
    panel: slot<{ value: string }>({
      props: { value: "string" },
      role: "group",
      attrs: (state, { id, props }) => ({
        "aria-labelledby": `${id}-title-${idPart(props.value)}`,
        tabindex: "-1",
        hidden: props.value === state.value ? undefined : ""
      })
    }),
    previous: slot({
      attrs: (state) => moveAttrs(adjacentStep(state, -1) === undefined),
      press: ({ api }, event) => api.previous(event)
    }),
    next: slot({
      attrs: (state) => moveAttrs(adjacentStep(state, 1) === undefined),
      press: ({ api }, event) => api.next(event)
    })
  }),
  agent: { actions: ["setValue", "next", "previous"], closed: true }
})

const {
  Root: StepperRoot,
  List: StepperListPart,
  Item: StepperItemPart,
  Trigger: StepperTriggerPart,
  Status: StepperStatusPart,
  Indicator: StepperIndicatorPart,
  Title: StepperTitlePart,
  Panel: StepperPanelPart,
  Previous: StepperPreviousPart,
  Next: StepperNextPart
} = createParts(stepper, {
  root: "div",
  list: "ol",
  item: "li",
  trigger: "button",
  status: "div",
  indicator: "span",
  title: "span",
  panel: "div",
  previous: "button",
  next: "button"
})

type WithClass<T> = Omit<T, "class"> & { class?: string }

type StepperProps = WithClass<ComponentProps<typeof StepperRoot>>

const Stepper = (props: StepperProps) => (
  <StepperRoot
    {...props}
    class={cn(
      "cn-stepper @container/stepper flex w-full min-w-0 flex-col",
      props.class
    )}
  />
)

type StepperListProps = WithClass<ComponentProps<typeof StepperListPart>>

const StepperList = (props: StepperListProps) => (
  <StepperListPart
    {...props}
    class={cn(
      "cn-stepper-list flex w-full min-w-0 data-[orientation=horizontal]:items-center data-[orientation=vertical]:flex-col",
      props.class
    )}
  />
)

type StepperItemProps = WithClass<ComponentProps<typeof StepperItemPart>>

const StepperItem = (props: StepperItemProps) => (
  <StepperItemPart
    {...props}
    class={cn(
      "group/stepper-item cn-stepper-item relative flex data-[orientation=horizontal]:items-center data-[orientation=horizontal]:not-last:flex-1 data-[orientation=vertical]:min-w-0 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-start",
      props.class
    )}
  />
)

const stepClass =
  "cn-stepper-step flex min-w-0 items-center text-start group-data-[orientation=vertical]/stepper-item:items-start text-muted-foreground data-completed:text-foreground data-current:text-foreground"

type StepperTriggerProps = WithClass<ComponentProps<typeof StepperTriggerPart>>

const StepperTrigger = (props: StepperTriggerProps) => (
  <StepperTriggerPart
    {...props}
    class={cn(
      stepClass,
      "cn-stepper-trigger transition-colors outline-none not-data-disabled:hover:text-foreground data-disabled:cursor-not-allowed",
      props.class
    )}
  />
)

type StepperStatusProps = WithClass<ComponentProps<typeof StepperStatusPart>>

const StepperStatus = (props: StepperStatusProps) => (
  <StepperStatusPart {...props} class={cn(stepClass, props.class)} />
)

type StepperIndicatorProps = Omit<
  ComponentProps<typeof StepperIndicatorPart>,
  "class" | "children"
> & {
  class?: string
  children?: JSX.Element
}

const StepperIndicator = (props: StepperIndicatorProps) => {
  const others = omit(props, "class", "children")
  return (
    <StepperIndicatorPart
      {...others}
      class={cn(
        "cn-stepper-indicator flex shrink-0 items-center justify-center border border-border bg-background tabular-nums transition-colors data-completed:border-primary data-completed:bg-primary data-completed:text-primary-foreground data-current:border-primary data-current:bg-primary data-current:text-primary-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        props.class
      )}
    >
      {(step) => (
        <>
          <span aria-hidden="true" class="contents">
            {props.children ?? (
              <Show when={step.completed} fallback={step.index + 1}>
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
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </Show>
            )}
          </span>
          <Show when={step.completed}>
            <span class="sr-only">Completed</span>
          </Show>
        </>
      )}
    </StepperIndicatorPart>
  )
}

type StepperContentProps = ComponentProps<"span"> & { class?: string }

const StepperContent = (props: StepperContentProps) => (
  <span
    data-slot="stepper-content"
    {...props}
    class={cn(
      "cn-stepper-content flex min-w-0 flex-col @max-sm/stepper:group-not-data-current/stepper-item:group-data-[orientation=horizontal]/stepper-item:sr-only",
      props.class
    )}
  />
)

type StepperTitleProps = WithClass<ComponentProps<typeof StepperTitlePart>>

const StepperTitle = (props: StepperTitleProps) => (
  <StepperTitlePart {...props} class={cn("cn-stepper-title", props.class)} />
)

type StepperDescriptionProps = ComponentProps<"span"> & { class?: string }

const StepperDescription = (props: StepperDescriptionProps) => (
  <span
    data-slot="stepper-description"
    {...props}
    class={cn("cn-stepper-description text-muted-foreground", props.class)}
  />
)

type StepperSeparatorProps = ComponentProps<"span"> & { class?: string }

const StepperSeparator = (props: StepperSeparatorProps) => (
  <span
    aria-hidden="true"
    data-slot="stepper-separator"
    {...props}
    class={cn(
      "cn-stepper-separator bg-border transition-colors group-last/stepper-item:hidden group-data-completed/stepper-item:bg-primary group-data-[orientation=horizontal]/stepper-item:h-px group-data-[orientation=horizontal]/stepper-item:min-w-4 group-data-[orientation=horizontal]/stepper-item:flex-1 group-data-[orientation=vertical]/stepper-item:absolute group-data-[orientation=vertical]/stepper-item:w-px",
      props.class
    )}
  />
)

type StepperPanelProps = WithClass<ComponentProps<typeof StepperPanelPart>>

const StepperPanel = (props: StepperPanelProps) => (
  <StepperPanelPart
    {...props}
    class={cn("cn-stepper-panel min-w-0 outline-none", props.class)}
  />
)

type StepperMoveProps = WithClass<ComponentProps<typeof StepperNextPart>> &
  Pick<ButtonProps, "variant" | "size">

const StepperPrevious = (props: StepperMoveProps) => {
  const others = omit(props, "class", "children", "variant", "size")
  return (
    <StepperPreviousPart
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
    </StepperPreviousPart>
  )
}

const StepperNext = (props: StepperMoveProps) => {
  const others = omit(props, "class", "children", "variant", "size")
  return (
    <StepperNextPart
      {...others}
      class={cn(
        buttonVariants({ variant: props.variant, size: props.size }),
        props.class
      )}
    >
      {props.children ?? "Next"}
    </StepperNextPart>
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
  StepperStatus,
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
  type StepperStatusProps,
  type StepperTitleProps,
  type StepperTriggerProps
}
