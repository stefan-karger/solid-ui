import { createSignal, For } from "solid-js"

import { Button } from "~/registry/ui/button"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue
} from "~/registry/ui/combobox"

const countries = [
  { code: "", value: "", continent: "", label: "Select country" },
  {
    code: "ar",
    value: "argentina",
    label: "Argentina",
    continent: "South America"
  },
  { code: "au", value: "australia", label: "Australia", continent: "Oceania" },
  { code: "br", value: "brazil", label: "Brazil", continent: "South America" },
  { code: "ca", value: "canada", label: "Canada", continent: "North America" },
  { code: "cn", value: "china", label: "China", continent: "Asia" },
  {
    code: "co",
    value: "colombia",
    label: "Colombia",
    continent: "South America"
  },
  { code: "eg", value: "egypt", label: "Egypt", continent: "Africa" },
  { code: "fr", value: "france", label: "France", continent: "Europe" },
  { code: "de", value: "germany", label: "Germany", continent: "Europe" },
  { code: "it", value: "italy", label: "Italy", continent: "Europe" },
  { code: "jp", value: "japan", label: "Japan", continent: "Asia" },
  { code: "ke", value: "kenya", label: "Kenya", continent: "Africa" },
  { code: "mx", value: "mexico", label: "Mexico", continent: "North America" },
  {
    code: "nz",
    value: "new-zealand",
    label: "New Zealand",
    continent: "Oceania"
  },
  { code: "ng", value: "nigeria", label: "Nigeria", continent: "Africa" },
  {
    code: "za",
    value: "south-africa",
    label: "South Africa",
    continent: "Africa"
  },
  { code: "kr", value: "south-korea", label: "South Korea", continent: "Asia" },
  {
    code: "gb",
    value: "united-kingdom",
    label: "United Kingdom",
    continent: "Europe"
  },
  {
    code: "us",
    value: "united-states",
    label: "United States",
    continent: "North America"
  }
]

export default function ComboboxPopup() {
  const [button, setButton] = createSignal<HTMLButtonElement | null>(null)
  const [query, setQuery] = createSignal("")

  return (
    <>
      <Combobox<(typeof countries)[number]>
        itemToLabel={(country) => country.label}
        itemToValue={(country) => country.value}
        defaultValue={countries[0]!}
        query={query()}
        onQueryChange={setQuery}
        onOpenChange={(open) => open && setQuery("")}
        onOpenChangeComplete={(open) => {
          // Another field that was clicked keeps the focus.
          if (!open && document.activeElement === document.body) {
            button()?.focus()
          }
        }}
      >
        <ComboboxTrigger
          ref={setButton}
          aria-label="Country"
          render={(part) => (
            <Button
              {...part}
              variant="outline"
              class="w-64 justify-between font-normal"
            />
          )}
        >
          <ComboboxValue />
        </ComboboxTrigger>
        <ComboboxContent anchor={button()}>
          <ComboboxInput
            autofocus
            showTrigger={false}
            placeholder="Search"
            aria-label="Search"
          />
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            <For each={countries.filter((country) => country.code !== "")}>
              {(item) => (
                <ComboboxItem value={item} label={item.label}>
                  {item.label}
                </ComboboxItem>
              )}
            </For>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </>
  )
}
