import { createSignal } from "solid-js"

import { Rating } from "~/registry/ui/rating"

export default function RatingHalf() {
  const [value, setValue] = createSignal<number | null>(3.5)

  return (
    <div class="flex items-center gap-3">
      <Rating
        aria-label="Rate this film"
        step={0.5}
        value={value()}
        onValueChange={(next) => setValue(next)}
      />
      <span class="w-8 text-sm text-muted-foreground tabular-nums">
        {value()?.toFixed(1)}
      </span>
    </div>
  )
}
