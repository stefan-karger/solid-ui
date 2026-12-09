import { For, Show } from "solid-js"

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteSeparator
} from "~/registry/ui/autocomplete"

const countries = [
  { name: "Germany", cities: ["Berlin", "Hamburg", "Munich"] },
  { name: "France", cities: ["Lyon", "Marseille", "Paris"] },
  { name: "Spain", cities: ["Barcelona", "Madrid", "Valencia"] }
]

export default function AutocompleteGroups() {
  return (
    <Autocomplete>
      <AutocompleteInput
        aria-label="City"
        placeholder="e.g. Paris"
        class="w-full max-w-xs"
      />
      <AutocompleteContent>
        <AutocompleteEmpty>No cities found.</AutocompleteEmpty>
        <AutocompleteList>
          <For each={countries}>
            {(country, index) => (
              <>
                <Show when={index() > 0}>
                  <AutocompleteSeparator />
                </Show>
                <AutocompleteGroup>
                  <AutocompleteLabel>{country.name}</AutocompleteLabel>
                  <For each={country.cities}>
                    {(city) => (
                      <AutocompleteItem value={city}>{city}</AutocompleteItem>
                    )}
                  </For>
                </AutocompleteGroup>
              </>
            )}
          </For>
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}
