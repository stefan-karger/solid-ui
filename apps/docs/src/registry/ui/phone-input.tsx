// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import * as SelectPrimitive from "@ui-sdk/solid/select"
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode
} from "libphonenumber-js"
import { createMemo, createSignal, For, omit, Show } from "solid-js"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from "~/registry/ui/input-group"
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectInput,
  SelectItem
} from "~/registry/ui/select"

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
    "labels",
    "locale",
    "name",
    "onValueChange",
    "value"
  )
  const [group, setGroup] = createSignal<HTMLDivElement | null>(null)
  let isPicked = false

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
    change({ country, text: toNational({ country, text }) })
  }

  const isListed = (country: CountryCode) =>
    props.countries?.includes(country) ?? true
  const names = createMemo(
    () => new Intl.DisplayNames([props.locale ?? "en"], { type: "region" })
  )
  const nameOf = (country: CountryCode) => names().of(country) ?? country
  const items = createMemo(() => {
    const countries = (props.countries ?? getCountries()).map((country) => ({
      value: country,
      label: nameOf(country),
      keywords: [country, `+${getCountryCallingCode(country)}`]
    }))
    if (props.countries) return countries
    const { compare } = new Intl.Collator(props.locale ?? "en")
    return countries.sort((a, b) => compare(a.label, b.label))
  })
  const labels = () =>
    props.labels ?? {
      country: "Country",
      search: "Search countries",
      empty: "No country found."
    }

  return (
    <Select<CountryCode>
      items={items()}
      value={phone().country}
      onValueChange={(country) => country && pick(country)}
      onOpenChange={(_, details) =>
        (isPicked = details.reason === "item-press")
      }
      modal={false}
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
          <SelectPrimitive.SelectTrigger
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
          </SelectPrimitive.SelectTrigger>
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
      <SelectContent
        anchor={group()}
        finalFocus={() => (isPicked ? group()?.querySelector("input") : null)}
        search={
          <>
            <SelectInput
              placeholder={labels().search}
              aria-label={labels().search}
            />
            <SelectEmpty>{labels().empty}</SelectEmpty>
          </>
        }
      >
        <For each={items()}>
          {({ value, label }) => (
            <SelectItem value={value} label={label}>
              <span aria-hidden="true">{toFlag(value)}</span>
              <span class="truncate">{label}</span>
              <span dir="ltr" class="text-muted-foreground">
                +{getCountryCallingCode(value)}
              </span>
            </SelectItem>
          )}
        </For>
      </SelectContent>
    </Select>
  )
}

export { PhoneInput, type PhoneInputProps }
