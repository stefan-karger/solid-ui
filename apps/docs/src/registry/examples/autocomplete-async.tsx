import { For } from "solid-js"

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  useAsyncOptions
} from "~/registry/ui/autocomplete"

const cities = [
  "Amsterdam",
  "Athens",
  "Barcelona",
  "Berlin",
  "Brussels",
  "Budapest",
  "Copenhagen",
  "Dublin",
  "Lisbon",
  "London",
  "Madrid",
  "Paris",
  "Prague",
  "Rome",
  "Vienna"
]

function searchCities(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const text = query.trim().toLowerCase()
      resolve(cities.filter((city) => city.toLowerCase().startsWith(text)))
    }, 400)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

export default function AutocompleteAsync() {
  const results = useAsyncOptions(searchCities, { debounce: 200 })

  return (
    <Autocomplete
      filter={false}
      status={results.status}
      onValueChange={(value) => results.setQuery(value)}
    >
      <AutocompleteInput
        aria-label="City"
        placeholder="e.g. Berlin"
        class="w-full max-w-xs"
      />
      <AutocompleteContent>
        <AutocompleteEmpty>
          {results.status === "loading" ? "Searching…" : "No cities found."}
        </AutocompleteEmpty>
        <AutocompleteList>
          <For each={results.items}>
            {(city) => <AutocompleteItem value={city}>{city}</AutocompleteItem>}
          </For>
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}
