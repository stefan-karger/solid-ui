// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import { Rating, RatingItem } from "~/registry/ui/rating"

export default function RatingIcon() {
  return (
    <Rating
      aria-label="How much do you like it?"
      defaultValue={3}
      getValueLabel={(value, max) => `${value} of ${max} hearts`}
    >
      <RatingItem class="size-7">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
        </svg>
      </RatingItem>
    </Rating>
  )
}
