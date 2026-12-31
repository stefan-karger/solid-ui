import { Rating } from "~/registry/ui/rating"

export default function RatingReadOnly() {
  return (
    <div class="flex items-center gap-2 text-sm">
      <Rating
        value={4.2}
        readOnly
        getValueLabel={(value, max) => `Rated ${value} out of ${max}`}
      />
      <span aria-hidden="true" class="font-medium">
        4.2
      </span>
      <span class="text-muted-foreground">128 reviews</span>
    </div>
  )
}
