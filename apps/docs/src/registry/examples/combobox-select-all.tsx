import { For } from "solid-js"

import {
  Combobox,
  ComboboxChip,
  ComboboxChipInput,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxChipsOverflow,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSelectAll,
  ComboboxValue
} from "~/registry/ui/combobox"

const regions = [
  { name: "Americas", cities: ["New York", "Chicago", "São Paulo"] },
  { name: "Europe", cities: ["London", "Paris", "Berlin", "Madrid"] },
  { name: "Asia Pacific", cities: ["Tokyo", "Singapore", "Sydney"] }
]

export default function ComboboxSelectAllExample() {
  return (
    <Combobox<string, true> multiple defaultValue={["Paris", "Berlin"]}>
      <ComboboxChips class="w-full max-w-xs">
        <ComboboxValue>
          {(state) => (
            <For each={state.value as string[]}>
              {(city) => (
                <ComboboxChip value={city}>
                  {city}
                  <ComboboxChipRemove aria-label={`Remove ${city}`} />
                </ComboboxChip>
              )}
            </For>
          )}
        </ComboboxValue>
        <ComboboxChipsOverflow />
        <ComboboxChipInput aria-label="Offices" placeholder="Add an office" />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>No offices found.</ComboboxEmpty>
        <ComboboxList>
          <ComboboxSelectAll>All offices</ComboboxSelectAll>
          <For each={regions}>
            {(region) => (
              <ComboboxGroup>
                <ComboboxLabel>{region.name}</ComboboxLabel>
                <ComboboxSelectAll>All in {region.name}</ComboboxSelectAll>
                <For each={region.cities}>
                  {(city) => (
                    <ComboboxItem value={city} label={city}>
                      {city}
                    </ComboboxItem>
                  )}
                </For>
              </ComboboxGroup>
            )}
          </For>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
