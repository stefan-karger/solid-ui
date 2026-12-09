import { For } from "solid-js"

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList
} from "~/registry/ui/autocomplete"
import { Field, FieldDescription, FieldLabel } from "~/registry/ui/field"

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

export default function AutocompleteDemo() {
  return (
    <Field class="w-full max-w-xs">
      <FieldLabel for="autocomplete-demo">Job title</FieldLabel>
      <Autocomplete>
        <AutocompleteInput id="autocomplete-demo" placeholder="e.g. Designer" />
        <AutocompleteContent>
          <AutocompleteEmpty>No suggestions.</AutocompleteEmpty>
          <AutocompleteList>
            <For each={titles}>
              {(title) => (
                <AutocompleteItem value={title}>{title}</AutocompleteItem>
              )}
            </For>
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      <FieldDescription>Pick a suggestion or write your own.</FieldDescription>
    </Field>
  )
}
