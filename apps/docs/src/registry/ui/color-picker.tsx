// Inline SVG icons from Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors.
import type { ComponentProps } from "@solidjs/web"
import {
  ColorPicker as SdkColorPicker,
  ColorPickerArea as SdkColorPickerArea,
  ColorPickerAreaCanvas as SdkColorPickerAreaCanvas,
  ColorPickerAreaThumb as SdkColorPickerAreaThumb,
  ColorPickerChannelInput as SdkColorPickerChannelInput,
  ColorPickerEyeDropper as SdkColorPickerEyeDropper,
  ColorPickerInput as SdkColorPickerInput,
  ColorPickerSlider as SdkColorPickerSlider,
  ColorPickerSliderThumb as SdkColorPickerSliderThumb,
  ColorPickerSwatch as SdkColorPickerSwatch,
  ColorPickerSwatches as SdkColorPickerSwatches,
  ColorPickerSwatchItem as SdkColorPickerSwatchItem
} from "@ui-sdk/solid/color-picker"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import { buttonVariants } from "~/registry/ui/button"

type WithClass<T> = Omit<T, "class"> & { class?: string }

type ColorPickerProps = WithClass<ComponentProps<typeof SdkColorPicker>>

const ColorPicker = (props: ColorPickerProps) => (
  <SdkColorPicker
    {...props}
    class={cn("cn-color-picker flex w-full flex-col", props.class)}
  />
)

const thumbClass =
  "cn-color-picker-thumb size-4 border-2 border-white bg-(--color-picker-color) shadow-[0_0_0_1px_rgb(0_0_0/0.4)] outline-none data-out-of-gamut:border-dashed"

type ColorPickerAreaProps = WithClass<ComponentProps<typeof SdkColorPickerArea>>

const ColorPickerArea = (props: ColorPickerAreaProps) => {
  const others = omit(props, "class", "children")
  return (
    <SdkColorPickerArea
      {...others}
      class={cn(
        "cn-color-picker-area relative h-40 cursor-crosshair touch-none bg-(image:--color-area-background) data-disabled:cursor-not-allowed data-disabled:opacity-50",
        props.class
      )}
    >
      {props.children}
      <SdkColorPickerAreaThumb
        class={cn(thumbClass, "-translate-1/2 rtl:translate-x-1/2")}
      />
    </SdkColorPickerArea>
  )
}

type ColorPickerAreaCanvasProps = WithClass<
  ComponentProps<typeof SdkColorPickerAreaCanvas>
>

const ColorPickerAreaCanvas = (props: ColorPickerAreaCanvasProps) => (
  <SdkColorPickerAreaCanvas
    {...props}
    class={cn("block size-full rounded-[inherit]", props.class)}
  />
)

type ColorPickerSliderProps = Omit<
  WithClass<ComponentProps<typeof SdkColorPickerSlider>>,
  "children"
>

// The thumb shifts by its own position, so it stays inside the track.
const ColorPickerSlider = (props: ColorPickerSliderProps) => (
  <SdkColorPickerSlider
    {...props}
    class={cn(
      "cn-color-picker-slider relative h-4 touch-none bg-[image:var(--color-slider-background),repeating-conic-gradient(#ccc_0_25%,#fff_0_50%)] bg-size-[auto,8px_8px] data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-4 data-disabled:opacity-50",
      props.class
    )}
  >
    <SdkColorPickerSliderThumb
      class={cn(
        thumbClass,
        "data-[orientation=horizontal]:top-0 data-[orientation=horizontal]:translate-x-[calc(var(--color-slider-thumb-position)*-1)] data-[orientation=vertical]:left-0 data-[orientation=vertical]:translate-y-(--color-slider-thumb-position) rtl:data-[orientation=horizontal]:translate-x-(--color-slider-thumb-position)"
      )}
    />
  </SdkColorPickerSlider>
)

const swatchClass =
  "cn-color-picker-swatch shrink-0 bg-[image:linear-gradient(var(--color-picker-color),var(--color-picker-color)),repeating-conic-gradient(#ccc_0_25%,#fff_0_50%)] bg-size-[auto,8px_8px] inset-ring inset-ring-foreground/15"

type ColorPickerSwatchProps = WithClass<
  ComponentProps<typeof SdkColorPickerSwatch>
>

const ColorPickerSwatch = (props: ColorPickerSwatchProps) => (
  <SdkColorPickerSwatch {...props} class={cn(swatchClass, props.class)} />
)

type ColorPickerSwatchesProps = WithClass<
  ComponentProps<typeof SdkColorPickerSwatches>
>

const ColorPickerSwatches = (props: ColorPickerSwatchesProps) => (
  <SdkColorPickerSwatches
    {...props}
    class={cn("flex flex-wrap gap-2", props.class)}
  />
)

type ColorPickerSwatchItemProps = WithClass<
  ComponentProps<typeof SdkColorPickerSwatchItem>
>

const ColorPickerSwatchItem = (props: ColorPickerSwatchItemProps) => (
  <SdkColorPickerSwatchItem
    {...props}
    class={cn(
      swatchClass,
      "outline-offset-2 data-selected:outline-2 data-selected:outline-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
      props.class
    )}
  />
)

const inputClass =
  "cn-input w-full min-w-0 outline-none disabled:cursor-not-allowed disabled:opacity-50"

type ColorPickerInputProps = WithClass<
  ComponentProps<typeof SdkColorPickerInput>
>

const ColorPickerInput = (props: ColorPickerInputProps) => (
  <SdkColorPickerInput {...props} class={cn(inputClass, props.class)} />
)

type ColorPickerChannelInputProps = WithClass<
  ComponentProps<typeof SdkColorPickerChannelInput>
>

const ColorPickerChannelInput = (props: ColorPickerChannelInputProps) => (
  <SdkColorPickerChannelInput
    {...props}
    class={cn(inputClass, "tabular-nums", props.class)}
  />
)

type ColorPickerEyeDropperProps = WithClass<
  ComponentProps<typeof SdkColorPickerEyeDropper>
>

const ColorPickerEyeDropper = (props: ColorPickerEyeDropperProps) => {
  const others = omit(props, "class", "children")
  return (
    <SdkColorPickerEyeDropper
      aria-label="Pick from screen"
      {...others}
      class={cn(
        buttonVariants({ variant: "outline", size: "icon" }),
        "data-unsupported:hidden",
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
        >
          <path d="m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12" />
          <path d="m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z" />
          <path d="m2 22 .414-.414" />
        </svg>
      )}
    </SdkColorPickerEyeDropper>
  )
}

export { createColorPickerController } from "@ui-sdk/solid/color-picker"
export {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
  type ColorPickerAreaCanvasProps,
  type ColorPickerAreaProps,
  type ColorPickerChannelInputProps,
  type ColorPickerEyeDropperProps,
  type ColorPickerInputProps,
  type ColorPickerProps,
  type ColorPickerSliderProps,
  type ColorPickerSwatchesProps,
  type ColorPickerSwatchItemProps,
  type ColorPickerSwatchProps
}
