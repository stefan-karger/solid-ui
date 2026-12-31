import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"

const CustomSpinner = (props: { class?: string }) => (
  <IconPlaceholder
    lucide="LoaderIcon"
    solar="Star2Icon"
    role="status"
    aria-label="Loading"
    class={cn("size-4 animate-spin", props.class)}
  />
)

export default function SpinnerCustom() {
  return (
    <div class="flex items-center gap-4">
      <CustomSpinner />
    </div>
  )
}
