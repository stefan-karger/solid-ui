import { For } from "solid-js"

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList
} from "~/registry/ui/autocomplete"

const titles = [
  "Account Manager",
  "Backend Engineer",
  "Data Analyst",
  "Designer",
  "Engineering Manager",
  "Frontend Engineer",
  "Marketing Manager",
  "Product Designer",
  "Product Manager",
  "Sales Manager",
  "Support Engineer"
]

export default function AutocompleteButtons() {
  return (
    <Autocomplete defaultValue="Product Designer">
      <AutocompleteInput
        aria-label="Job title"
        showTrigger
        showClear
        class="w-full max-w-xs"
      />
      <AutocompleteContent>
        <AutocompleteList>
          <For each={titles}>
            {(title) => (
              <AutocompleteItem value={title}>{title}</AutocompleteItem>
            )}
          </For>
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}
