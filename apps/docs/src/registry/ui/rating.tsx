// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps, JSX } from "@solidjs/web"
import * as RatingPrimitive from "@ui-sdk/solid/rating"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"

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

const StarIcon = () => (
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
    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
  </svg>
)

// The icon renders twice: an outline, and a filled copy clipped to the score.
// UI SDK only hydrates the content of an item when it's a function.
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
      {() => (
        <>
          {props.children ?? <StarIcon />}
          <span
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 text-primary [clip-path:inset(0_calc(100%-var(--rating-fill)*100%)_0_0)] rtl:[clip-path:inset(0_0_0_calc(100%-var(--rating-fill)*100%))] [&_svg]:fill-current"
          >
            {props.children ?? <StarIcon />}
          </span>
        </>
      )}
    </RatingPrimitive.RatingItem>
  )
}

export { createRatingController } from "@ui-sdk/solid/rating"
export { Rating, RatingItem, type RatingItemProps, type RatingProps }
