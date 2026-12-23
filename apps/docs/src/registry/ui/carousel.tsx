// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import * as CarouselPrimitive from "@ui-sdk/solid/carousel"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import { Button } from "~/registry/ui/button"

export { createCarouselController } from "@ui-sdk/solid/carousel"

export function Carousel(
  props: Omit<ComponentProps<typeof CarouselPrimitive.Carousel>, "class"> & {
    class?: string
  }
) {
  return (
    <CarouselPrimitive.Carousel
      {...props}
      class={cn("group/carousel relative w-full", props.class)}
    />
  )
}

export function CarouselViewport(
  props: Omit<
    ComponentProps<typeof CarouselPrimitive.CarouselViewport>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CarouselPrimitive.CarouselViewport
      {...props}
      class={cn("min-w-0 overflow-hidden", props.class)}
    />
  )
}

export function CarouselContent(
  props: Omit<
    ComponentProps<typeof CarouselPrimitive.CarouselContent>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CarouselPrimitive.CarouselContent
      {...props}
      class={cn("flex data-[orientation=vertical]:flex-col", props.class)}
    />
  )
}

export function CarouselItem(
  props: Omit<
    ComponentProps<typeof CarouselPrimitive.CarouselItem>,
    "class"
  > & {
    class?: string
  }
) {
  return (
    <CarouselPrimitive.CarouselItem
      {...props}
      class={cn("min-w-0 shrink-0 grow-0 basis-full", props.class)}
    />
  )
}

export function CarouselPrevious(
  props: Omit<
    ComponentProps<typeof CarouselPrimitive.CarouselPrevious>,
    "class"
  > & {
    class?: string
  }
) {
  const rest = omit(props, "class", "children")
  return (
    <CarouselPrimitive.CarouselPrevious
      aria-label="Previous slide"
      render={(p) => <Button {...p} variant="outline" size="icon" />}
      {...rest}
      class={cn(
        "cn-carousel-previous absolute start-2 top-1/2 -translate-y-1/2 group-data-[orientation=vertical]/carousel:start-1/2 group-data-[orientation=vertical]/carousel:-top-12 group-data-[orientation=vertical]/carousel:-translate-x-1/2 group-data-[orientation=vertical]/carousel:translate-y-0 group-data-[orientation=vertical]/carousel:rotate-90 rtl:group-data-[orientation=vertical]/carousel:translate-x-1/2",
        props.class
      )}
    >
      {props.children ?? (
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
          class="size-4 rtl:group-data-[orientation=horizontal]/carousel:rotate-180"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      )}
    </CarouselPrimitive.CarouselPrevious>
  )
}

export function CarouselNext(
  props: Omit<
    ComponentProps<typeof CarouselPrimitive.CarouselNext>,
    "class"
  > & {
    class?: string
  }
) {
  const rest = omit(props, "class", "children")
  return (
    <CarouselPrimitive.CarouselNext
      aria-label="Next slide"
      render={(p) => <Button {...p} variant="outline" size="icon" />}
      {...rest}
      class={cn(
        "cn-carousel-next absolute end-2 top-1/2 -translate-y-1/2 group-data-[orientation=vertical]/carousel:start-1/2 group-data-[orientation=vertical]/carousel:end-auto group-data-[orientation=vertical]/carousel:top-auto group-data-[orientation=vertical]/carousel:-bottom-12 group-data-[orientation=vertical]/carousel:-translate-x-1/2 group-data-[orientation=vertical]/carousel:translate-y-0 group-data-[orientation=vertical]/carousel:rotate-90 rtl:group-data-[orientation=vertical]/carousel:translate-x-1/2",
        props.class
      )}
    >
      {props.children ?? (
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
          class="size-4 rtl:group-data-[orientation=horizontal]/carousel:rotate-180"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </CarouselPrimitive.CarouselNext>
  )
}
