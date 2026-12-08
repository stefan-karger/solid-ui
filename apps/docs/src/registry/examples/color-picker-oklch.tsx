import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerInput,
  ColorPickerSlider
} from "~/registry/ui/color-picker"

export default function ColorPickerOklch() {
  return (
    <ColorPicker
      aria-label="Accent"
      space="oklch"
      defaultValue="oklch(0.62 0.19 259)"
      class="max-w-64"
    >
      <ColorPickerArea>
        <ColorPickerAreaCanvas />
      </ColorPickerArea>
      <ColorPickerSlider channel="hue" />
      <ColorPickerInput aria-label="OKLCH" />
    </ColorPicker>
  )
}
