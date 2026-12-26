// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import { pageLocale } from "@ui-sdk/core"
import * as ListboxPrimitive from "@ui-sdk/solid/listbox"
import * as TimeInputPrimitive from "@ui-sdk/solid/time-input"
import { createMemo, createSignal, For, omit, Show } from "solid-js"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton
} from "~/registry/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"

type TimeInputProps = Omit<
  ComponentProps<typeof TimeInputPrimitive.TimeInput>,
  "class" | "children" | "render"
> & {
  class?: string
  /** Addons for the input group around the time. */
  children?: JSX.Element
}

const TimeInput = (props: TimeInputProps) => {
  const others = omit(props, "class", "children")
  return (
    <InputGroup class={props.class}>
      <TimeInputPrimitive.TimeInput
        {...others}
        class="cn-input cn-input-group-input flex min-w-0 flex-1 cursor-text items-center tabular-nums"
      >
        {(state) => (
          <For each={state.segments} keyed={(segment) => segment.key}>
            {(segment) => (
              <TimeInputPrimitive.TimeInputSegment
                segment={segment()}
                data-ui="input-group-control"
                class="cn-time-input-segment w-[calc(2ch+4px)] bg-transparent text-center caret-transparent outline-none selection:bg-transparent selection:text-current placeholder:text-muted-foreground focus:bg-primary focus:text-primary-foreground focus:placeholder:text-primary-foreground data-[type=dayPeriod]:w-[calc(3ch+4px)] data-[type=literal]:w-auto data-[type=literal]:whitespace-pre data-[type=literal]:text-muted-foreground"
              />
            )}
          </For>
        )}
      </TimeInputPrimitive.TimeInput>
      {props.children}
    </InputGroup>
  )
}

type TimePickerColumnProps = {
  label: string | undefined
  options: string[]
  value: string | null
  format: (option: string) => string
  isDisabled: (option: string) => boolean
  onSelect: (option: string) => void
}

const TimePickerColumn = (props: TimePickerColumnProps) => (
  <ListboxPrimitive.Listbox
    aria-label={props.label}
    value={props.value}
    onValueChange={(option) => option !== null && props.onSelect(option)}
    class="cn-time-picker-column no-scrollbar flex-1 overflow-y-auto overscroll-contain"
  >
    <For each={props.options}>
      {(option) => (
        <ListboxPrimitive.ListboxItem
          value={option}
          disabled={props.isDisabled(option)}
          class="cn-time-picker-item flex cursor-default items-center justify-center tabular-nums select-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current data-selected:bg-primary data-selected:text-primary-foreground data-disabled:pointer-events-none data-disabled:opacity-50"
        >
          {props.format(option)}
        </ListboxPrimitive.ListboxItem>
      )}
    </For>
  </ListboxPrimitive.Listbox>
)

const pad = (value: number) => String(value).padStart(2, "0")

const steps = (end: number, step = 1) =>
  Array.from({ length: Math.ceil(end / step) }, (_, index) => pad(index * step))

type TimePickerColumnsProps = {
  picker: TimePickerProps
  value: string | null
  onSelect: (time: string) => void
}

// Times are strings like "09:30", so they compare in order. On a 12-hour clock
// the hours are 0 to 11, and the third column adds 0 or 12.
const TimePickerColumns = (props: TimePickerColumnsProps) => {
  const period = (hour: number) =>
    new Intl.DateTimeFormat(props.picker.locale ?? pageLocale(), {
      hour: "numeric",
      hour12: props.picker.hourCycle && props.picker.hourCycle === 12,
      timeZone: "UTC"
    })
      .formatToParts(Date.UTC(2000, 0, 1, hour))
      .find((part) => part.type === "dayPeriod")?.value

  const isHour12 = createMemo(() => period(0) !== undefined)
  const time = () => props.value ?? min()
  const hour = () => Number(time().slice(0, 2))
  const minute = () => time().slice(3, 5)
  const half = () => (isHour12() && hour() >= 12 ? 12 : 0)
  const selected = (option: string) => (props.value ? option : null)
  // A limit can come with seconds, like one from a database.
  const min = () => props.picker.min?.slice(0, 5) || "00:00"
  const max = () => props.picker.max?.slice(0, 5) || "23:59"
  const isOutside = (first: string, last = first) =>
    last < min() || first > max()
  const select = (next: string) =>
    props.onSelect(next < min() ? min() : next > max() ? max() : next)
  const names = createMemo(
    () =>
      new Intl.DisplayNames(props.picker.locale ?? pageLocale(), {
        type: "dateTimeField"
      })
  )

  return (
    <>
      <TimePickerColumn
        label={names().of("hour")}
        options={steps(isHour12() ? 12 : 24)}
        value={selected(pad(hour() - half()))}
        format={(option) =>
          isHour12() ? String(Number(option) || 12) : option
        }
        isDisabled={(option) => {
          const start = pad(Number(option) + half())
          return isOutside(`${start}:00`, `${start}:59`)
        }}
        onSelect={(option) =>
          select(`${pad(Number(option) + half())}:${minute()}`)
        }
      />
      <TimePickerColumn
        label={names().of("minute")}
        options={steps(60, props.picker.minuteStep ?? 5)}
        value={selected(minute())}
        format={(option) => option}
        isDisabled={(option) => isOutside(`${pad(hour())}:${option}`)}
        onSelect={(option) => select(`${pad(hour())}:${option}`)}
      />
      <Show when={isHour12()}>
        <TimePickerColumn
          label={names().of("dayPeriod")}
          options={["00", "12"]}
          value={selected(pad(half()))}
          format={(option) => period(Number(option)) ?? ""}
          isDisabled={(option) =>
            option === "00"
              ? isOutside("00:00", "11:59")
              : isOutside("12:00", "23:59")
          }
          onSelect={(option) =>
            select(`${pad((hour() % 12) + Number(option))}:${minute()}`)
          }
        />
      </Show>
    </>
  )
}

type TimePickerProps = Omit<TimeInputProps, "children" | "granularity"> & {
  minuteStep?: number
}

const TimePicker = (props: TimePickerProps) => {
  const others = omit(props, "minuteStep")
  const controller = TimeInputPrimitive.createTimeInputController()
  const [value, setValue] = createSignal(
    () => (props.value === undefined ? props.defaultValue : props.value) ?? null
  )
  return (
    <Popover>
      <TimeInput
        controller={controller}
        {...others}
        onValueChange={(next, details) => {
          props.onValueChange?.(next, details)
          if (props.value === undefined && !details.canceled) setValue(next)
        }}
      >
        <InputGroupAddon align="inline-end">
          <PopoverTrigger
            aria-label="Choose time"
            disabled={Boolean(props.disabled || props.readOnly)}
            render={(part) => <InputGroupButton {...part} size="icon-xs" />}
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
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </PopoverTrigger>
        </InputGroupAddon>
      </TimeInput>
      <PopoverContent
        aria-label="Choose time"
        align="end"
        class="cn-time-picker-content h-64 w-auto flex-row"
      >
        <TimePickerColumns
          value={value()}
          picker={props}
          onSelect={(time) => (props.controller ?? controller).setValue(time)}
        />
      </PopoverContent>
    </Popover>
  )
}

export { createTimeInputController } from "@ui-sdk/solid/time-input"
export { TimeInput, TimePicker, type TimeInputProps, type TimePickerProps }
