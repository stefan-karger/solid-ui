import { createSignal, For } from "solid-js"

import {
  Combobox,
  ComboboxChip,
  ComboboxChipInput,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxCreate,
  ComboboxItem,
  ComboboxList,
  ComboboxValue
} from "~/registry/ui/combobox"

// Stands in for a request to your server.
const saveLabel = (name: string) =>
  new Promise<string>((resolve) => setTimeout(() => resolve(name), 600))

export default function ComboboxCreateExample() {
  const [labels, setLabels] = createSignal(["Bug", "Feature", "Design"])
  const [value, setValue] = createSignal(["Bug"])

  const create = async (name: string) => {
    const label = await saveLabel(name)
    setLabels((list) => [...list, label])
    setValue((list) => [...list, label])
  }

  return (
    <Combobox<string, true> multiple value={value()} onValueChange={setValue}>
      <ComboboxChips class="w-full max-w-xs">
        <ComboboxValue>
          {(state) => (
            <For each={state.value as string[]}>
              {(label) => (
                <ComboboxChip value={label}>
                  {label}
                  <ComboboxChipRemove aria-label={`Remove ${label}`} />
                </ComboboxChip>
              )}
            </For>
          )}
        </ComboboxValue>
        <ComboboxChipInput
          aria-label="Labels"
          placeholder="Add or create a label"
        />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxList>
          <For each={labels()}>
            {(label) => (
              <ComboboxItem value={label} label={label}>
                {label}
              </ComboboxItem>
            )}
          </For>
          <ComboboxCreate minLength={2} onCreate={create} />
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
