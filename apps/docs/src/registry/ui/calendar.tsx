// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import * as CalendarPrimitive from "@ui-sdk/solid/calendar"
import { For, omit, Show } from "solid-js"

import { cn } from "~/lib/utils"

export function CalendarRoot(
  props: Omit<ComponentProps<typeof CalendarPrimitive.Calendar>, "class"> & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.Calendar
      {...props}
      class={cn("cn-calendar w-fit", props.class)}
    />
  )
}

export function CalendarPrevious(
  props: Omit<
    ComponentProps<typeof CalendarPrimitive.CalendarPrevious>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.CalendarPrevious
      {...props}
      class={cn(
        "inline-flex size-(--cell-size) items-center justify-center rounded-md hover:bg-muted disabled:opacity-50",
        props.class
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
          class="size-4 rtl:rotate-180"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      )}
    </CalendarPrimitive.CalendarPrevious>
  )
}

export function CalendarNext(
  props: Omit<
    ComponentProps<typeof CalendarPrimitive.CalendarNext>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.CalendarNext
      {...props}
      class={cn(
        "inline-flex size-(--cell-size) items-center justify-center rounded-md hover:bg-muted disabled:opacity-50",
        props.class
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
          class="size-4 rtl:rotate-180"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </CalendarPrimitive.CalendarNext>
  )
}

export function CalendarHeading(
  props: Omit<
    ComponentProps<typeof CalendarPrimitive.CalendarHeading>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.CalendarHeading
      {...props}
      class={cn(
        "cn-calendar-caption-label flex-1 text-center text-sm font-medium",
        props.class
      )}
    />
  )
}

function renderCalendarSelect(
  select: Record<string, unknown>,
  state: CalendarPrimitive.CalendarSelectState
) {
  return (
    <span class="cn-calendar-dropdown-root relative rounded-(--cell-radius) has-focus-visible:outline-hidden">
      <select {...select} />
      <span
        aria-hidden="true"
        class="cn-calendar-caption-label flex items-center gap-1 rounded-(--cell-radius) text-sm font-medium select-none [&>svg]:size-3.5 [&>svg]:text-muted-foreground"
      >
        {state.options.find((option) => option.value === state.value)?.label ??
          state.value}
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
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </span>
  )
}

export function CalendarMonthSelect(
  props: Omit<
    ComponentProps<typeof CalendarPrimitive.CalendarMonthSelect>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.CalendarMonthSelect
      aria-label="Month"
      render={renderCalendarSelect}
      {...props}
      class={cn("absolute inset-0 bg-popover opacity-0", props.class)}
    />
  )
}

export function CalendarYearSelect(
  props: Omit<
    ComponentProps<typeof CalendarPrimitive.CalendarYearSelect>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.CalendarYearSelect
      aria-label="Year"
      render={renderCalendarSelect}
      {...props}
      class={cn("absolute inset-0 bg-popover opacity-0", props.class)}
    />
  )
}

export function CalendarGrid(
  props: Omit<
    ComponentProps<typeof CalendarPrimitive.CalendarGrid>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.CalendarGrid
      {...props}
      class={cn("w-full border-collapse", props.class)}
    />
  )
}

export function CalendarWeekday(
  props: Omit<
    ComponentProps<typeof CalendarPrimitive.CalendarWeekday>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.CalendarWeekday
      {...props}
      class={cn(
        "cn-calendar-weekday h-(--cell-size) font-normal text-muted-foreground",
        props.class
      )}
    />
  )
}

export function CalendarDayButton(
  props: Omit<ComponentProps<typeof CalendarPrimitive.CalendarDay>, "class"> & {
    class?: string
  }
) {
  return (
    <CalendarPrimitive.CalendarDay
      {...props}
      class={cn(
        "size-(--cell-size) rounded-(--cell-radius) text-center text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-outside:text-muted-foreground data-range-end:not-data-range-start:rounded-s-none data-range-middle:rounded-none data-range-start:not-data-range-end:rounded-e-none data-today:font-bold data-[selected]:bg-primary data-[selected]:text-primary-foreground data-disabled:opacity-40",
        props.class
      )}
    />
  )
}

export function CalendarMonth(props: { offset?: number }) {
  return (
    <CalendarGrid offset={props.offset ?? 0}>
      <CalendarPrimitive.CalendarWeekdays>
        {(index) => <CalendarWeekday index={index} />}
      </CalendarPrimitive.CalendarWeekdays>
      <CalendarPrimitive.CalendarWeeks>
        {(cell) => <CalendarDayButton value={cell.date} />}
      </CalendarPrimitive.CalendarWeeks>
    </CalendarGrid>
  )
}

export function Calendar(
  props: ComponentProps<typeof CalendarRoot> & {
    captionLayout?: "label" | "dropdown"
  }
) {
  const rest = omit(props, "children", "captionLayout")
  return (
    <CalendarRoot {...rest}>
      {props.children ?? (
        <>
          <div class="flex items-center">
            <CalendarPrevious />
            <Show
              when={props.captionLayout === "dropdown"}
              fallback={<CalendarHeading />}
            >
              <div class="flex flex-1 items-center justify-center gap-1.5">
                <CalendarMonthSelect />
                <CalendarYearSelect />
              </div>
            </Show>
            <CalendarNext />
          </div>
          <div class="flex flex-col gap-4 sm:flex-row">
            <For each={Array.from({ length: props.months ?? 1 }, (_, i) => i)}>
              {(offset) => <CalendarMonth offset={offset} />}
            </For>
          </div>
        </>
      )}
    </CalendarRoot>
  )
}
