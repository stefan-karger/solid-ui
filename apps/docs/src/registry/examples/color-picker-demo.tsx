import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch
} from "~/registry/ui/color-picker"

export default function ColorPickerDemo() {
  return (
    <ColorPicker
      aria-label="Brand color"
      defaultValue="#0ea5e9"
      class="max-w-64"
    >
      <ColorPickerArea />
      <ColorPickerSlider channel="hue" />
      <ColorPickerSlider channel="alpha" />
      <div class="flex items-center gap-2">
        <ColorPickerSwatch />
        <ColorPickerInput aria-label="Hex" />
        <ColorPickerEyeDropper />
      </div>
    </ColorPicker>
  )
}
