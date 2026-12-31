import { For } from "solid-js"

import {
  ColorPicker,
  ColorPickerSwatches,
  ColorPickerSwatchItem
} from "~/registry/ui/color-picker"

const presets = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#0ea5e9",
  "#6366f1",
  "#a855f7",
  "#ec4899"
]

export default function ColorPickerSwatchesExample() {
  return (
    <ColorPicker aria-label="Label color" defaultValue="#0ea5e9" class="w-fit">
      <ColorPickerSwatches aria-label="Presets">
        <For each={presets}>
          {(preset) => <ColorPickerSwatchItem value={preset} />}
        </For>
      </ColorPickerSwatches>
    </ColorPicker>
  )
}
