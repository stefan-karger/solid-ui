// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import * as AutocompletePrimitive from "@ui-sdk/solid/autocomplete"
import {
  createContext,
  createSignal,
  omit,
  Show,
  useContext,
  type Accessor
} from "solid-js"

import { cn } from "~/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton
} from "~/registry/ui/input-group"

type WithClass<T> = Omit<T, "class"> & { class?: string }

// The suggestions line up with the whole field, addons and buttons included.
const AutocompleteField = createContext<{
  field: Accessor<HTMLElement | undefined>
  setField: (field: HTMLElement) => void
}>()

const Autocomplete = (
  props: ComponentProps<typeof AutocompletePrimitive.Autocomplete>
) => {
  const [field, setField] = createSignal<HTMLElement>()
  return (
    <AutocompleteField value={{ field, setField }}>
      <AutocompletePrimitive.Autocomplete {...props} />
    </AutocompleteField>
  )
}

type AutocompleteInputProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteInput>
> & {
  /** Addons for the input group around the field. */
  children?: JSX.Element
  showTrigger?: boolean
  showClear?: boolean
}

const AutocompleteInput = (props: AutocompleteInputProps) => {
  const others = omit(props, "class", "children", "showTrigger", "showClear")
  const { setField } = useContext(AutocompleteField)
  return (
    <InputGroup
      ref={setField}
      class={cn("cn-autocomplete-input w-auto", props.class)}
    >
      <AutocompletePrimitive.AutocompleteInput
        {...others}
        data-ui="input-group-control"
        class="cn-input cn-input-group-input w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
      />
      <Show when={props.showTrigger || props.showClear}>
        <InputGroupAddon align="inline-end" class="empty:hidden">
          <Show when={props.showClear}>
            <AutocompleteClear />
          </Show>
          <Show when={props.showTrigger}>
            <AutocompleteTrigger />
          </Show>
        </InputGroupAddon>
      </Show>
      {props.children}
    </InputGroup>
  )
}

type AutocompleteTriggerProps = WithClass<
  Omit<
    ComponentProps<typeof AutocompletePrimitive.AutocompleteTrigger>,
    "render"
  >
>

const AutocompleteTrigger = (props: AutocompleteTriggerProps) => (
  <AutocompletePrimitive.AutocompleteTrigger
    aria-label="Show suggestions"
    {...props}
    render={(part) => (
      <InputGroupButton {...part} size="icon-xs" variant="ghost" />
    )}
    class={cn("cn-autocomplete-button", props.class)}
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
        class="cn-autocomplete-button-icon pointer-events-none"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    )}
  </AutocompletePrimitive.AutocompleteTrigger>
)

type AutocompleteClearProps = WithClass<
  Omit<ComponentProps<typeof AutocompletePrimitive.AutocompleteClear>, "render">
>

const AutocompleteClear = (props: AutocompleteClearProps) => (
  <AutocompletePrimitive.AutocompleteClear
    aria-label="Clear"
    {...props}
    render={(part) => (
      <InputGroupButton {...part} size="icon-xs" variant="ghost" />
    )}
    class={cn("cn-autocomplete-button", props.class)}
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
        class="cn-autocomplete-button-icon pointer-events-none"
      >
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    )}
  </AutocompletePrimitive.AutocompleteClear>
)

type AutocompleteContentProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteContent>
>

const AutocompleteContent = (props: AutocompleteContentProps) => {
  const { field } = useContext(AutocompleteField)
  return (
    <AutocompletePrimitive.AutocompleteContent
      sideOffset={6}
      align="start"
      anchor={field() ?? null}
      {...props}
      class={cn(
        "cn-autocomplete-content cn-menu-target cn-menu-translucent group/autocomplete-content relative z-50 max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) outline-hidden [--list-height:var(--available-height)]",
        props.class
      )}
    />
  )
}

type AutocompleteListProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteList>
>

const AutocompleteList = (props: AutocompleteListProps) => (
  <AutocompletePrimitive.AutocompleteList
    {...props}
    class={cn(
      "cn-autocomplete-list overflow-y-auto overscroll-contain",
      props.class
    )}
  />
)

type AutocompleteItemProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteItem>
>

const AutocompleteItem = (props: AutocompleteItemProps) => (
  <AutocompletePrimitive.AutocompleteItem
    {...props}
    class={cn(
      "cn-autocomplete-item relative flex w-full cursor-default items-center outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      props.class
    )}
  />
)

type AutocompleteItemTextProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteItemText>
>

const AutocompleteItemText = (props: AutocompleteItemTextProps) => (
  <AutocompletePrimitive.AutocompleteItemText
    {...props}
    class={cn(
      "min-w-0 truncate **:[mark]:bg-transparent **:[mark]:font-semibold **:[mark]:text-current",
      props.class
    )}
  />
)

type AutocompleteGroupProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteGroup>
>

const AutocompleteGroup = (props: AutocompleteGroupProps) => (
  <AutocompletePrimitive.AutocompleteGroup
    {...props}
    class={cn("cn-autocomplete-group", props.class)}
  />
)

type AutocompleteLabelProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteGroupLabel>
>

const AutocompleteLabel = (props: AutocompleteLabelProps) => (
  <AutocompletePrimitive.AutocompleteGroupLabel
    {...props}
    class={cn("cn-autocomplete-label", props.class)}
  />
)

type AutocompleteSeparatorProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteSeparator>
>

const AutocompleteSeparator = (props: AutocompleteSeparatorProps) => (
  <AutocompletePrimitive.AutocompleteSeparator
    {...props}
    class={cn("cn-autocomplete-separator", props.class)}
  />
)

type AutocompleteEmptyProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteEmpty>
>

const AutocompleteEmpty = (props: AutocompleteEmptyProps) => (
  <AutocompletePrimitive.AutocompleteEmpty
    {...props}
    class={cn("cn-autocomplete-empty", props.class)}
  />
)

type AutocompleteStatusProps = WithClass<
  ComponentProps<typeof AutocompletePrimitive.AutocompleteStatus>
>

const AutocompleteStatus = (props: AutocompleteStatusProps) => (
  <AutocompletePrimitive.AutocompleteStatus
    {...props}
    class={cn("cn-autocomplete-status", props.class)}
  />
)

export { useAsyncOptions } from "@ui-sdk/solid/async-options"
export { createAutocompleteController } from "@ui-sdk/solid/autocomplete"
export {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemText,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteSeparator,
  AutocompleteStatus,
  AutocompleteTrigger,
  type AutocompleteClearProps,
  type AutocompleteContentProps,
  type AutocompleteEmptyProps,
  type AutocompleteGroupProps,
  type AutocompleteInputProps,
  type AutocompleteItemProps,
  type AutocompleteItemTextProps,
  type AutocompleteLabelProps,
  type AutocompleteListProps,
  type AutocompleteSeparatorProps,
  type AutocompleteStatusProps,
  type AutocompleteTriggerProps
}
