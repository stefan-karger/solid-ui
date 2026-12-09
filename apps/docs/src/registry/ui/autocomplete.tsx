// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import {
  Autocomplete as SdkAutocomplete,
  AutocompleteClear as SdkAutocompleteClear,
  AutocompleteContent as SdkAutocompleteContent,
  AutocompleteEmpty as SdkAutocompleteEmpty,
  AutocompleteGroup as SdkAutocompleteGroup,
  AutocompleteGroupLabel as SdkAutocompleteGroupLabel,
  AutocompleteInput as SdkAutocompleteInput,
  AutocompleteItem as SdkAutocompleteItem,
  AutocompleteItemText as SdkAutocompleteItemText,
  AutocompleteList as SdkAutocompleteList,
  AutocompleteSeparator as SdkAutocompleteSeparator,
  AutocompleteStatus as SdkAutocompleteStatus,
  AutocompleteTrigger as SdkAutocompleteTrigger
} from "@ui-sdk/solid/autocomplete"
import { omit, Show } from "solid-js"

import { cn } from "~/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton
} from "~/registry/ui/input-group"

type WithClass<T> = Omit<T, "class"> & { class?: string }

const Autocomplete = SdkAutocomplete

type AutocompleteInputProps = WithClass<
  ComponentProps<typeof SdkAutocompleteInput>
> & {
  /** Addons for the input group around the field. */
  children?: JSX.Element
  showTrigger?: boolean
  showClear?: boolean
}

const AutocompleteInput = (props: AutocompleteInputProps) => {
  const others = omit(props, "class", "children", "showTrigger", "showClear")
  return (
    <InputGroup class={cn("cn-autocomplete-input w-auto", props.class)}>
      <SdkAutocompleteInput
        {...others}
        data-ui="input-group-control"
        class="cn-input cn-input-group-input w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
      />
      <Show when={props.showTrigger || props.showClear}>
        <InputGroupAddon align="inline-end">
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
  Omit<ComponentProps<typeof SdkAutocompleteTrigger>, "render">
>

const AutocompleteTrigger = (props: AutocompleteTriggerProps) => (
  <SdkAutocompleteTrigger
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
  </SdkAutocompleteTrigger>
)

type AutocompleteClearProps = WithClass<
  Omit<ComponentProps<typeof SdkAutocompleteClear>, "render">
>

const AutocompleteClear = (props: AutocompleteClearProps) => (
  <SdkAutocompleteClear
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
  </SdkAutocompleteClear>
)

type AutocompleteContentProps = WithClass<
  ComponentProps<typeof SdkAutocompleteContent>
>

const AutocompleteContent = (props: AutocompleteContentProps) => (
  <SdkAutocompleteContent
    sideOffset={6}
    align="start"
    {...props}
    class={cn(
      "cn-autocomplete-content cn-menu-target cn-menu-translucent group/autocomplete-content relative z-50 max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin)",
      props.class
    )}
  />
)

type AutocompleteListProps = WithClass<
  ComponentProps<typeof SdkAutocompleteList>
>

const AutocompleteList = (props: AutocompleteListProps) => (
  <SdkAutocompleteList
    {...props}
    class={cn(
      "cn-autocomplete-list overflow-y-auto overscroll-contain",
      props.class
    )}
  />
)

type AutocompleteItemProps = WithClass<
  ComponentProps<typeof SdkAutocompleteItem>
>

const AutocompleteItem = (props: AutocompleteItemProps) => (
  <SdkAutocompleteItem
    {...props}
    class={cn(
      "cn-autocomplete-item relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      props.class
    )}
  />
)

type AutocompleteItemTextProps = WithClass<
  ComponentProps<typeof SdkAutocompleteItemText>
>

const AutocompleteItemText = (props: AutocompleteItemTextProps) => (
  <SdkAutocompleteItemText
    {...props}
    class={cn(
      "min-w-0 truncate **:[mark]:bg-transparent **:[mark]:font-semibold **:[mark]:text-current",
      props.class
    )}
  />
)

type AutocompleteGroupProps = WithClass<
  ComponentProps<typeof SdkAutocompleteGroup>
>

const AutocompleteGroup = (props: AutocompleteGroupProps) => (
  <SdkAutocompleteGroup
    {...props}
    class={cn("cn-autocomplete-group", props.class)}
  />
)

type AutocompleteLabelProps = WithClass<
  ComponentProps<typeof SdkAutocompleteGroupLabel>
>

const AutocompleteLabel = (props: AutocompleteLabelProps) => (
  <SdkAutocompleteGroupLabel
    {...props}
    class={cn("cn-autocomplete-label", props.class)}
  />
)

type AutocompleteSeparatorProps = WithClass<
  ComponentProps<typeof SdkAutocompleteSeparator>
>

const AutocompleteSeparator = (props: AutocompleteSeparatorProps) => (
  <SdkAutocompleteSeparator
    {...props}
    class={cn("cn-autocomplete-separator", props.class)}
  />
)

type AutocompleteEmptyProps = WithClass<
  ComponentProps<typeof SdkAutocompleteEmpty>
>

const AutocompleteEmpty = (props: AutocompleteEmptyProps) => (
  <SdkAutocompleteEmpty
    {...props}
    class={cn("cn-autocomplete-empty", props.class)}
  />
)

type AutocompleteStatusProps = WithClass<
  ComponentProps<typeof SdkAutocompleteStatus>
>

const AutocompleteStatus = (props: AutocompleteStatusProps) => (
  <SdkAutocompleteStatus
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
