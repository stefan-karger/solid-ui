import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { Rating, RatingItem } from "~/registry/ui/rating"

export default function RatingIcon() {
  return (
    <Rating
      aria-label="How much do you like it?"
      defaultValue={3}
      getValueLabel={(value, max) => `${value} of ${max} hearts`}
    >
      <RatingItem class="size-7">
        <IconPlaceholder lucide="HeartIcon" solar="HeartIcon" />
      </RatingItem>
    </Rating>
  )
}
