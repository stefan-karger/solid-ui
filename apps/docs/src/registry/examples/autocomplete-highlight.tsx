import { For } from "solid-js"

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemText,
  AutocompleteList
} from "~/registry/ui/autocomplete"

const components = [
  "Accordion",
  "Alert Dialog",
  "Autocomplete",
  "Calendar",
  "Color Picker",
  "Combobox",
  "Date Picker",
  "Dropdown Menu",
  "File Upload",
  "Number Field",
  "Time Picker",
  "Toggle Group"
]

export default function AutocompleteHighlight() {
  return (
    <Autocomplete>
      <AutocompleteInput
        aria-label="Search components"
        placeholder="Search components…"
        class="w-full max-w-xs"
      />
      <AutocompleteContent>
        <AutocompleteEmpty>No components found.</AutocompleteEmpty>
        <AutocompleteList>
          <For each={components}>
            {(component) => (
              <AutocompleteItem value={component}>
                <AutocompleteItemText />
              </AutocompleteItem>
            )}
          </For>
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}
