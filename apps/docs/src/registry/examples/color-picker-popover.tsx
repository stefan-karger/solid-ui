import { Button } from "~/registry/ui/button"
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch
} from "~/registry/ui/color-picker"
import { Popover, PopoverContent, PopoverTrigger } from "~/registry/ui/popover"

export default function ColorPickerPopover() {
  return (
    <ColorPicker aria-label="Background" defaultValue="#22c55e" class="w-fit">
      <Popover>
        <PopoverTrigger
          render={(part) => <Button {...part} variant="outline" />}
        >
          <ColorPickerSwatch class="size-4" />
          Background
        </PopoverTrigger>
        <PopoverContent class="w-64">
          <ColorPickerArea />
          <ColorPickerSlider channel="hue" />
          <ColorPickerInput aria-label="Hex" />
        </PopoverContent>
      </Popover>
    </ColorPicker>
  )
}
