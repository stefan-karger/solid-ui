import { For } from "solid-js"

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList
} from "~/registry/ui/autocomplete"

const domains = [
  "gmail.com",
  "googlemail.com",
  "hotmail.com",
  "icloud.com",
  "outlook.com",
  "proton.me",
  "yahoo.com"
]

export default function AutocompleteInline() {
  return (
    <Autocomplete inlineComplete>
      <AutocompleteInput
        aria-label="Email domain"
        placeholder="e.g. gmail.com"
        class="w-full max-w-xs"
      />
      <AutocompleteContent>
        <AutocompleteList>
          <For each={domains}>
            {(domain) => (
              <AutocompleteItem value={domain}>{domain}</AutocompleteItem>
            )}
          </For>
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}
