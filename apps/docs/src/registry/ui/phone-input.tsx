// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode
} from "libphonenumber-js"
import { createMemo, createSignal, For, omit, Show } from "solid-js"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger
} from "~/registry/ui/combobox"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from "~/registry/ui/input-group"

type Phone = { country: CountryCode; text: string }

const toNumber = (phone: Phone): string => {
  const typed = new AsYouType(phone.country)
  typed.input(phone.text)
  return typed.getNumberValue() ?? ""
}

// Writes the number as people in its country do.
const toNational = ({ country, text }: Phone) => {
  const number = parsePhoneNumberFromString(text, country)
  return number && (number.country ?? country) === country
    ? number.formatNational()
    : new AsYouType(country).input(text)
}

const fromNumber = (number: string, fallback: CountryCode): Phone => {
  const typed = new AsYouType(fallback)
  typed.input(number)
  const country = typed.getCountry() ?? fallback
  return { country, text: toNational({ country, text: number }) }
}

// Windows has no flag emoji and shows the two letters of the country instead.
const toFlag = (country: CountryCode) =>
  String.fromCodePoint(
    ...[...country].map((letter) => letter.charCodeAt(0) + 0x1f1a5)
  )

type PhoneInputProps = Omit<
  ComponentProps<typeof InputGroupInput>,
  "class" | "defaultValue" | "onValueChange" | "type" | "value"
> & {
  class?: string
  /** The number in E.164 form, like "+12015550123", or "" while it's empty. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The country of a number typed without its calling code. */
  defaultCountry: CountryCode
  /** The countries to choose from, in this order. Defaults to all by name. */
  countries?: CountryCode[]
  /** The language of the country names. */
  locale?: string
  labels?: { country: string; search: string; empty: string }
}

const PhoneInput = (props: PhoneInputProps) => {
  const others = omit(
    props,
    "class",
    "countries",
    "defaultCountry",
    "defaultValue",
    "form",
    "labels",
    "locale",
    "name",
    "onValueChange",
    "value"
  )
  const [group, setGroup] = createSignal<HTMLDivElement | null>(null)
  const [query, setQuery] = createSignal("")
  let trigger: HTMLButtonElement | undefined
  let hasPicked = false

  const initial = () =>
    fromNumber(props.defaultValue ?? "", props.defaultCountry)
  const [phone, setPhone] = createSignal<Phone>((shown?: Phone) => {
    if (props.value === undefined) return shown ?? initial()
    // The number that was just typed keeps its text.
    if (shown && toNumber(shown) === props.value) return shown
    return fromNumber(props.value, shown?.country ?? props.defaultCountry)
  })
  const change = (next: Phone) => {
    const value = toNumber(next)
    const isNew = value !== toNumber(phone())
    setPhone(next)
    if (isNew) props.onValueChange?.(value)
  }

  const type = (text: string, event: Event | undefined) => {
    const typed = new AsYouType(phone().country)
    const formatted = typed.input(text)
    // Formatting would move the caret from the middle of the number, and put
    // back a bracket that was just deleted.
    const input = event?.target as HTMLInputElement | null | undefined
    const caret = input?.selectionEnd
    const isEditing =
      (event as InputEvent | undefined)?.inputType?.startsWith("delete") ||
      (caret ?? text.length) < text.length
    const country = typed.getCountry() ?? phone().country
    // A letter leaves the text as it was, so nothing else would remove it.
    if (input && !isEditing) input.value = formatted
    change({
      text: isEditing ? text : formatted,
      country: isListed(country) ? country : phone().country
    })
  }

  const pick = (country: CountryCode) => {
    const typed = new AsYouType(phone().country)
    typed.input(phone().text)
    const text = typed.isInternational()
      ? typed.getNationalNumber()
      : phone().text
    hasPicked = true
    change({ country, text: toNational({ country, text }) })
  }

  const isListed = (country: CountryCode) =>
    props.countries?.includes(country) ?? true
  const names = createMemo(
    () => new Intl.DisplayNames([props.locale ?? "en"], { type: "region" })
  )
  const nameOf = (country: CountryCode) => names().of(country) ?? country
  const countries = createMemo(() => {
    if (props.countries) return props.countries
    const { compare } = new Intl.Collator(props.locale ?? "en")
    return getCountries()
      .map((country) => ({ country, name: nameOf(country) }))
      .sort((a, b) => compare(a.name, b.name))
      .map(({ country }) => country)
  })
  const labels = () =>
    props.labels ?? {
      country: "Country",
      search: "Search countries",
      empty: "No country found."
    }

  return (
    <Combobox<CountryCode>
      itemToLabel={nameOf}
      value={phone().country}
      onValueChange={(country) => country && pick(country)}
      query={query()}
      onQueryChange={setQuery}
      onOpenChange={(open) => {
        if (!open) return
        hasPicked = false
        setQuery("")
      }}
      onOpenChangeComplete={(open) => {
        // Another field that was clicked keeps the focus.
        if (open || document.activeElement !== document.body) return
        if (hasPicked) group()?.querySelector("input")?.focus()
        else trigger?.focus()
      }}
      disabled={!!props.disabled}
      readOnly={!!props.readonly}
    >
      <InputGroup
        ref={setGroup}
        class={props.class}
        onFocusOut={() =>
          setPhone((shown) => ({ ...shown, text: toNational(shown) }))
        }
      >
        <InputGroupAddon>
          <ComboboxTrigger
            ref={(el: HTMLButtonElement) => (trigger = el)}
            aria-label={`${labels().country}: ${nameOf(phone().country)}`}
            render={(part) => <InputGroupButton {...part} size="xs" />}
          >
            <span aria-hidden="true">{toFlag(phone().country)}</span>
            <span dir="ltr">+{getCountryCallingCode(phone().country)}</span>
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
              class="cn-combobox-trigger-icon"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </ComboboxTrigger>
        </InputGroupAddon>
        <InputGroupInput
          autocomplete="tel"
          dir="ltr"
          {...others}
          type="tel"
          class="rtl:text-right"
          value={phone().text}
          defaultValue={initial().text}
          onValueChange={(text, details) => {
            if (details.reason === "reset") change(initial())
            else type(text, details.event)
          }}
        />
        <Show when={props.name}>
          <input
            type="hidden"
            name={props.name}
            form={props.form}
            disabled={!!props.disabled}
            value={toNumber(phone())}
          />
        </Show>
      </InputGroup>
      <ComboboxContent anchor={group()}>
        <ComboboxInput
          autofocus
          showTrigger={false}
          placeholder={labels().search}
          aria-label={labels().search}
        />
        <ComboboxEmpty>{labels().empty}</ComboboxEmpty>
        <ComboboxList>
          <For each={countries()}>
            {(country) => (
              <ComboboxItem
                value={country}
                label={nameOf(country)}
                keywords={[country, `+${getCountryCallingCode(country)}`]}
              >
                <span aria-hidden="true">{toFlag(country)}</span>
                <span class="truncate">{nameOf(country)}</span>
                <span dir="ltr" class="text-muted-foreground">
                  +{getCountryCallingCode(country)}
                </span>
              </ComboboxItem>
            )}
          </For>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

export { PhoneInput, type PhoneInputProps }
