import {
  ColorPicker,
  ColorPickerChannelInput,
  ColorPickerSlider
} from "~/registry/ui/color-picker"

export default function ColorPickerChannels() {
  return (
    <ColorPicker
      aria-label="Text color"
      space="srgb"
      format="hex"
      defaultValue="#6366f1"
      class="max-w-64"
    >
      <div class="flex items-center gap-3">
        <ColorPickerSlider channel="red" class="flex-1" />
        <ColorPickerChannelInput channel="red" class="w-20" />
      </div>
      <div class="flex items-center gap-3">
        <ColorPickerSlider channel="green" class="flex-1" />
        <ColorPickerChannelInput channel="green" class="w-20" />
      </div>
      <div class="flex items-center gap-3">
        <ColorPickerSlider channel="blue" class="flex-1" />
        <ColorPickerChannelInput channel="blue" class="w-20" />
      </div>
    </ColorPicker>
  )
}
