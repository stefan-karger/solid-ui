import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "~/registry/ui/collapsible"

export default function CollapsibleBasic() {
  return (
    <Collapsible class="w-full max-w-sm rounded-md border" defaultOpen>
      <CollapsibleTrigger class="group/collapsible-trigger flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium hover:bg-muted/50">
        <span>Can I use this component in my project?</span>
        <IconPlaceholder
          lucide="ChevronDownIcon"
          solar="AltArrowDownIcon"
          class="size-4 shrink-0 text-muted-foreground transition-transform group-data-open/collapsible-trigger:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent class="px-4 pb-4 text-sm text-muted-foreground">
        Yes. It is built with UI SDK components, so it supports keyboard
        navigation and controlled or uncontrolled state.
      </CollapsibleContent>
    </Collapsible>
  )
}
