import type { ComponentProps, JSX } from "@solidjs/web"
import * as RatingPrimitive from "@ui-sdk/solid/rating"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"

type RatingProps = Omit<
  ComponentProps<typeof RatingPrimitive.Rating>,
  "class"
> & {
  class?: string
}

const Rating = (props: RatingProps) => {
  const others = omit(props, "class", "children")
  return (
    <RatingPrimitive.Rating
      {...others}
      class={cn(
        "group/rating cn-rating inline-flex w-fit items-center data-disabled:opacity-50",
        props.class
      )}
    >
      {props.children ?? <RatingItem />}
    </RatingPrimitive.Rating>
  )
}

type RatingItemProps = Omit<
  ComponentProps<typeof RatingPrimitive.RatingItem>,
  "class" | "children"
> & {
  class?: string
  children?: JSX.Element
}

// The icon renders twice: an outline, and a filled copy clipped to the score.
const RatingItem = (props: RatingItemProps) => {
  const others = omit(props, "class", "children")
  return (
    <RatingPrimitive.RatingItem
      {...others}
      class={cn(
        "cn-rating-item relative inline-flex shrink-0 text-muted-foreground group-aria-invalid/rating:text-destructive **:data-[slot=rating-radio]:absolute **:data-[slot=rating-radio]:inset-0 **:data-[slot=rating-radio]:cursor-pointer **:data-[slot=rating-radio]:outline-none group-data-disabled/rating:**:data-[slot=rating-radio]:cursor-not-allowed [&_svg]:size-full",
        props.class
      )}
    >
      {props.children ?? <IconPlaceholder lucide="StarIcon" solar="StarIcon" />}
      <span
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 text-primary [clip-path:inset(0_calc(100%-var(--rating-fill)*100%)_0_0)] rtl:[clip-path:inset(0_0_0_calc(100%-var(--rating-fill)*100%))] [&_svg]:fill-current"
      >
        {props.children ?? (
          <IconPlaceholder lucide="StarIcon" solar="StarIcon" />
        )}
      </span>
    </RatingPrimitive.RatingItem>
  )
}

export { createRatingController } from "@ui-sdk/solid/rating"
export { Rating, RatingItem, type RatingItemProps, type RatingProps }
