import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider
} from "~/registry/ui/color-picker"

export default function ColorPickerDisabled() {
  return (
    <ColorPicker
      aria-label="Brand color"
      defaultValue="#0ea5e9"
      disabled
      class="max-w-64"
    >
      <ColorPickerArea />
      <ColorPickerSlider channel="hue" />
      <ColorPickerInput aria-label="Hex" />
    </ColorPicker>
  )
}
