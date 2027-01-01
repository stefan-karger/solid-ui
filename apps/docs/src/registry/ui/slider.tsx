import type { ComponentProps } from "@solidjs/web"
import * as SliderPrimitive from "@ui-sdk/solid/slider"
import { createMemo, For, merge, omit } from "solid-js"

import { cn } from "~/lib/utils"
type SliderProps = Omit<
  ComponentProps<typeof SliderPrimitive.Slider<number[]>>,
  "class"
> & {
  class?: string
  thumbLabels?: readonly string[]
}
const Slider = (props: SliderProps) => {
  const local = merge({ min: 0, max: 100, defaultValue: [50] }, props)
  const rest = omit(props, "thumbLabels")

  const thumbCount = createMemo(
    () => (local.value ?? local.defaultValue).length
  )
  return (
    <SliderPrimitive.Slider<number[]>
      defaultValue={local.defaultValue}
      min={local.min}
      max={local.max}
      {...rest}
      class={cn(
        "w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto",
        props.class
      )}
    >
      <SliderPrimitive.SliderControl class="cn-slider relative flex w-full touch-none items-center select-none data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col data-disabled:opacity-50">
        <SliderPrimitive.SliderTrack class="cn-slider-track relative grow select-none forced-colors:outline">
          <SliderPrimitive.SliderIndicator class="cn-slider-range data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full forced-colors:bg-[Highlight]" />
          <For each={Array.from({ length: thumbCount() }, (_, index) => index)}>
            {(index) => (
              <SliderPrimitive.SliderThumb
                index={index}
                aria-label={props.thumbLabels?.[index] ?? `Value ${index + 1}`}
                class="cn-slider-thumb block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 forced-colors:bg-[CanvasText]"
              />
            )}
          </For>
        </SliderPrimitive.SliderTrack>
      </SliderPrimitive.SliderControl>
    </SliderPrimitive.Slider>
  )
}
export { Slider, type SliderProps }
