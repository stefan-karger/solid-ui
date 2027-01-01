import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { ToggleGroup, ToggleGroupItem } from "~/registry/ui/toggle-group"

export default function ToggleGroupVertical() {
  return (
    <ToggleGroup
      multiple
      orientation="vertical"
      spacing={1}
      defaultValue={["bold", "italic"]}
    >
      <ToggleGroupItem value="bold" aria-label="Toggle bold">
        <IconPlaceholder lucide="LetterBIcon" solar="TextBoldIcon" />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Toggle italic">
        <IconPlaceholder lucide="ItalicIcon" solar="TextItalicIcon" />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Toggle underline">
        <IconPlaceholder lucide="UnderlineIcon" solar="TextUnderlineIcon" />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
