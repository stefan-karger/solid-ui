// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import { pageLocale } from "@ui-sdk/core"
import * as ListboxPrimitive from "@ui-sdk/solid/listbox"
import * as TimeInputPrimitive from "@ui-sdk/solid/time-input"
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  omit,
  Show,
  useContext
} from "solid-js"

import { Button, type ButtonProps } from "~/registry/ui/button"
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
  const others = omit(props, "aria-invalid", "class", "children")
  const isMarkedInvalid = () => String(props["aria-invalid"]) === "true"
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
                aria-invalid={
                  state.invalid || isMarkedInvalid() ? "true" : undefined
                }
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

type TimePickerState = {
  value: () => string | null
  setValue: (time: string | null) => void
  /** Cuts a time to what the picker shows, like `"09:30"` without seconds. */
  format: (time: string) => string
  clamp: (time: string) => string
  isBlocked: (time: string) => boolean
}

const TimePickerContext = createContext<TimePickerState>()

// Times are strings like "09:30", so they compare in order. On a 12-hour clock
// the hours are 0 to 11, and the last column adds 0 or 12.
const TimePickerColumns = (props: { picker: TimePickerProps }) => {
  const state = useContext(TimePickerContext)
  const locale = () => props.picker.locale ?? pageLocale()
  const period = (hour: number) =>
    new Intl.DateTimeFormat(locale(), {
      hour: "numeric",
      hour12: props.picker.hourCycle && props.picker.hourCycle === 12,
      timeZone: "UTC"
    })
      .formatToParts(Date.UTC(2000, 0, 1, hour))
      .find((part) => part.type === "dayPeriod")?.value

  const isHour12 = createMemo(() => period(0) !== undefined)
  const names = createMemo(
    () => new Intl.DisplayNames(locale(), { type: "dateTimeField" })
  )
  const time = () => (state.value() ?? state.clamp("00:00:00")) + ":00"
  const hour = () => Number(time().slice(0, 2))
  const minute = () => time().slice(3, 5)
  const second = () => time().slice(6, 8)
  const half = () => (isHour12() && hour() >= 12 ? 12 : 0)
  const selected = (option: string) => (state.value() ? option : null)

  const minutes = createMemo(() =>
    props.picker.granularity === "hour"
      ? ["00"]
      : steps(60, props.picker.minuteStep ?? 5)
  )
  const seconds = createMemo(() =>
    props.picker.granularity === "second"
      ? steps(60, props.picker.secondStep ?? 5)
      : ["00"]
  )
  // The first time of an option that can be chosen, else undefined.
  const firstFree = (hours: number[], minutes: string[], seconds: string[]) => {
    for (const hour of hours)
      for (const minute of minutes)
        for (const second of seconds) {
          const time = `${pad(hour)}:${minute}:${second}`
          const next = state.clamp(time)
          // A limit can move the time, but not out of the option.
          const isOption =
            hours.includes(Number(next.slice(0, 2))) &&
            (minutes.length > 1 || next.slice(3, 5) === minute) &&
            (seconds.length > 1 || next === state.format(time))
          if (isOption && !state.isBlocked(next)) return next
        }
  }
  const inHour = (option: string) => {
    const hour = Number(option) + half()
    // Saves going through the minutes of an hour outside the limits.
    if (!state.clamp(`${pad(hour)}:00:00`).startsWith(pad(hour))) return
    return firstFree([hour], [minute(), ...minutes()], [second(), ...seconds()])
  }
  const inMinute = (option: string) =>
    firstFree([hour()], [option], [second(), ...seconds()])
  const inSecond = (option: string) => firstFree([hour()], [minute()], [option])
  const inHalf = (option: string) =>
    firstFree(
      [hour() % 12, ...Array(12).keys()].map((hour) => hour + Number(option)),
      [minute(), ...minutes()],
      [second(), ...seconds()]
    )
  const column = (find: (option: string) => string | undefined) => ({
    isDisabled: (option: string) => find(option) === undefined,
    onSelect: (option: string) => state.setValue(find(option)!)
  })

  return (
    <div class="flex h-64 gap-1">
      <TimePickerColumn
        label={names().of("hour")}
        options={steps(isHour12() ? 12 : 24)}
        value={selected(pad(hour() - half()))}
        format={(option) =>
          isHour12() ? String(Number(option) || 12) : option
        }
        {...column(inHour)}
      />
      <Show when={props.picker.granularity !== "hour"}>
        <TimePickerColumn
          label={names().of("minute")}
          options={minutes()}
          value={selected(minute())}
          format={(option) => option}
          {...column(inMinute)}
        />
      </Show>
      <Show when={props.picker.granularity === "second"}>
        <TimePickerColumn
          label={names().of("second")}
          options={seconds()}
          value={selected(second())}
          format={(option) => option}
          {...column(inSecond)}
        />
      </Show>
      <Show when={isHour12()}>
        <TimePickerColumn
          label={names().of("dayPeriod")}
          options={["00", "12"]}
          value={selected(pad(half()))}
          format={(option) => period(Number(option)) ?? ""}
          {...column(inHalf)}
        />
      </Show>
    </div>
  )
}

type TimePickerProps = Omit<TimeInputProps, "children"> & {
  minuteStep?: number
  secondStep?: number
  /** Turns off times, like booked ones. Return a string to say why. */
  isTimeDisabled?: (time: string) => boolean | string
  /** Buttons under the columns, like `TimePickerNow`. */
  children?: JSX.Element
}

const TimePicker = (props: TimePickerProps) => {
  const others = omit(
    props,
    "children",
    "isTimeDisabled",
    "minuteStep",
    "secondStep"
  )
  const own = TimeInputPrimitive.createTimeInputController()
  const controller = () => props.controller ?? own
  const [value, setValue] = createSignal(
    () => (props.value === undefined ? props.defaultValue : props.value) ?? null
  )
  // A limit can come with or without seconds.
  const format = (time: string) =>
    props.granularity === "hour"
      ? `${time.slice(0, 2)}:00`
      : `${time}:00`.slice(0, props.granularity === "second" ? 8 : 5)
  const min = () => format(props.min || "00:00")
  const max = () => format(props.max || "23:59:59")
  const state: TimePickerState = {
    value,
    setValue: (time) => controller().setValue(time),
    format,
    clamp(time) {
      const next = format(time)
      return next < min() ? min() : next > max() ? max() : next
    },
    isBlocked: (time) =>
      time !== state.clamp(time) || !!props.isTimeDisabled?.(time)
  }

  // Like a time outside the limits, one that was typed stops the form.
  let addon!: HTMLDivElement
  let problem = ""
  const reason = createMemo(() => {
    const time = value()
    const isDisabled =
      time !== null &&
      time === state.clamp(time) &&
      props.isTimeDisabled?.(time)
    return isDisabled === true ? "Choose another time." : isDisabled || ""
  })
  const report = (next: string) => {
    const input = addon.parentElement!.querySelector<HTMLInputElement>(
      "[data-slot=time-input-segment]"
    )!
    if (!next && input.validationMessage !== problem) return
    input.setCustomValidity(next)
    problem = next
  }
  createEffect(
    () => ({ time: value(), reason: reason() }),
    (next) => report(next.reason)
  )
  return (
    <TimePickerContext value={state}>
      <Popover>
        <TimeInput
          {...others}
          controller={controller()}
          aria-invalid={reason() ? "true" : props["aria-invalid"]}
          onValueChange={(next, details) => {
            props.onValueChange?.(next, details)
            if (details.canceled) return
            // Before the time input sets its own message, or it keeps this one.
            report("")
            if (props.value === undefined) setValue(next)
          }}
        >
          <InputGroupAddon
            ref={(el) => {
              addon = el
            }}
            align="inline-end"
          >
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
          class="cn-time-picker-content w-auto"
        >
          <TimePickerColumns picker={props} />
          <Show when={props.children}>
            {(footer) => <div class="flex justify-between">{footer()}</div>}
          </Show>
        </PopoverContent>
      </Popover>
    </TimePickerContext>
  )
}

type TimePickerActionProps = Omit<ButtonProps, "onClick" | "type">

/** Takes the current time. It is disabled while that time is. */
const TimePickerNow = (props: TimePickerActionProps) => {
  const picker = useContext(TimePickerContext)
  const now = () => picker.format(new Date().toTimeString().slice(0, 8))
  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="time-picker-now"
      {...props}
      type="button"
      focusableWhenDisabled
      disabled={props.disabled || picker.isBlocked(now())}
      // The time went on since the button showed.
      onClick={() => {
        const time = now()
        if (!picker.isBlocked(time)) picker.setValue(time)
      }}
    >
      {props.children ?? "Now"}
    </Button>
  )
}

const TimePickerClear = (props: TimePickerActionProps) => {
  const picker = useContext(TimePickerContext)
  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="time-picker-clear"
      {...props}
      type="button"
      focusableWhenDisabled
      disabled={props.disabled || picker.value() === null}
      onClick={() => picker.setValue(null)}
    >
      {props.children ?? "Clear"}
    </Button>
  )
}

export { createTimeInputController } from "@ui-sdk/solid/time-input"
export {
  TimeInput,
  TimePicker,
  TimePickerClear,
  TimePickerNow,
  type TimeInputProps,
  type TimePickerActionProps,
  type TimePickerProps
}
