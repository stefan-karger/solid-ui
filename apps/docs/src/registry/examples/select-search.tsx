import { For } from "solid-js"

import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectInput,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "~/registry/ui/select"

const languages = [
  { value: "ar", label: "Arabic" },
  { value: "zh", label: "Chinese" },
  { value: "da", label: "Danish" },
  { value: "nl", label: "Dutch" },
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "it", label: "Italian" },
  { value: "ja", label: "Japanese" },
  { value: "pt", label: "Portuguese" },
  { value: "es", label: "Spanish" },
  { value: "tr", label: "Turkish" }
]

export default function SelectSearch() {
  return (
    <Select placeholder="Select a language">
      <SelectTrigger aria-label="Language" class="w-full max-w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        search={
          <>
            <SelectInput placeholder="Search" aria-label="Search languages" />
            <SelectEmpty>No language found.</SelectEmpty>
          </>
        }
      >
        <For each={languages}>
          {(language) => (
            <SelectItem value={language.value}>{language.label}</SelectItem>
          )}
        </For>
      </SelectContent>
    </Select>
  )
}
