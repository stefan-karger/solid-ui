import type { ComponentProps } from "@solidjs/web"
import * as CarouselPrimitive from "@ui-sdk/solid/carousel"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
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
        <IconPlaceholder
          lucide="ChevronLeftIcon"
          solar="AltArrowLeftIcon"
          class="size-4 rtl:group-data-[orientation=horizontal]/carousel:rotate-180"
        />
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
        <IconPlaceholder
          lucide="ChevronRightIcon"
          solar="AltArrowRightIcon"
          class="size-4 rtl:group-data-[orientation=horizontal]/carousel:rotate-180"
        />
      )}
    </CarouselPrimitive.CarouselNext>
  )
}
