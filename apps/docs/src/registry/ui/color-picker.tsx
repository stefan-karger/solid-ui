import type { ComponentProps } from "@solidjs/web"
import * as ColorPickerPrimitive from "@ui-sdk/solid/color-picker"
import { omit } from "solid-js"

import { cn } from "~/lib/utils"
import { IconPlaceholder } from "~/registry/icons/icon-placeholder"
import { buttonVariants } from "~/registry/ui/button"

type WithClass<T> = Omit<T, "class"> & { class?: string }

type ColorPickerProps = WithClass<
  ComponentProps<typeof ColorPickerPrimitive.ColorPicker>
>

const ColorPicker = (props: ColorPickerProps) => (
  <ColorPickerPrimitive.ColorPicker
    {...props}
    class={cn("cn-color-picker flex w-full flex-col", props.class)}
  />
)

const thumbClass =
  "cn-color-picker-thumb size-4 border-2 border-white bg-(--color-picker-color) shadow-[0_0_0_1px_rgb(0_0_0/0.4)] outline-none data-out-of-gamut:border-dashed"

type ColorPickerAreaProps = WithClass<
  ComponentProps<typeof ColorPickerPrimitive.ColorPickerArea>
>

const ColorPickerArea = (props: ColorPickerAreaProps) => {
  const others = omit(props, "class", "children")
  return (
    <ColorPickerPrimitive.ColorPickerArea
      {...others}
      class={cn(
        "cn-color-picker-area relative h-40 cursor-crosshair touch-none bg-(image:--color-area-background) forced-color-adjust-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        props.class
      )}
    >
      {props.children}
      <ColorPickerPrimitive.ColorPickerAreaThumb
        class={cn(thumbClass, "-translate-1/2 rtl:translate-x-1/2")}
      />
    </ColorPickerPrimitive.ColorPickerArea>
  )
}

type ColorPickerAreaCanvasProps = WithClass<
  ComponentProps<typeof ColorPickerPrimitive.ColorPickerAreaCanvas>
>

const ColorPickerAreaCanvas = (props: ColorPickerAreaCanvasProps) => (
  <ColorPickerPrimitive.ColorPickerAreaCanvas
    {...props}
    class={cn("block size-full rounded-[inherit]", props.class)}
  />
)

type ColorPickerSliderProps = Omit<
  WithClass<ComponentProps<typeof ColorPickerPrimitive.ColorPickerSlider>>,
  "children"
>

// The thumb shifts by its own position, so it stays inside the track.
const ColorPickerSlider = (props: ColorPickerSliderProps) => (
  <ColorPickerPrimitive.ColorPickerSlider
    {...props}
    class={cn(
      "cn-color-picker-slider relative h-4 touch-none bg-[image:var(--color-slider-background),repeating-conic-gradient(#ccc_0_25%,#fff_0_50%)] bg-size-[auto,8px_8px] forced-color-adjust-none data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-4 data-disabled:opacity-50",
      props.class
    )}
  >
    <ColorPickerPrimitive.ColorPickerSliderThumb
      class={cn(
        thumbClass,
        "data-[orientation=horizontal]:top-0 data-[orientation=horizontal]:translate-x-[calc(var(--color-slider-thumb-position)*-1)] data-[orientation=vertical]:left-0 data-[orientation=vertical]:translate-y-(--color-slider-thumb-position) rtl:data-[orientation=horizontal]:translate-x-(--color-slider-thumb-position)"
      )}
    />
  </ColorPickerPrimitive.ColorPickerSlider>
)

const swatchClass =
  "cn-color-picker-swatch shrink-0 forced-color-adjust-none bg-[image:linear-gradient(var(--color-picker-color),var(--color-picker-color)),repeating-conic-gradient(#ccc_0_25%,#fff_0_50%)] bg-size-[auto,8px_8px] inset-ring inset-ring-foreground/15"

type ColorPickerSwatchProps = WithClass<
  ComponentProps<typeof ColorPickerPrimitive.ColorPickerSwatch>
>

const ColorPickerSwatch = (props: ColorPickerSwatchProps) => (
  <ColorPickerPrimitive.ColorPickerSwatch
    {...props}
    class={cn(swatchClass, props.class)}
  />
)

type ColorPickerSwatchesProps = WithClass<
  ComponentProps<typeof ColorPickerPrimitive.ColorPickerSwatches>
>

const ColorPickerSwatches = (props: ColorPickerSwatchesProps) => (
  <ColorPickerPrimitive.ColorPickerSwatches
    {...props}
    class={cn("flex flex-wrap gap-2", props.class)}
  />
)

type ColorPickerSwatchItemProps = WithClass<
  ComponentProps<typeof ColorPickerPrimitive.ColorPickerSwatchItem>
>

const ColorPickerSwatchItem = (props: ColorPickerSwatchItemProps) => (
  <ColorPickerPrimitive.ColorPickerSwatchItem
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
  ComponentProps<typeof ColorPickerPrimitive.ColorPickerInput>
>

const ColorPickerInput = (props: ColorPickerInputProps) => (
  <ColorPickerPrimitive.ColorPickerInput
    {...props}
    class={cn(inputClass, props.class)}
  />
)

type ColorPickerChannelInputProps = WithClass<
  ComponentProps<typeof ColorPickerPrimitive.ColorPickerChannelInput>
>

const ColorPickerChannelInput = (props: ColorPickerChannelInputProps) => (
  <ColorPickerPrimitive.ColorPickerChannelInput
    {...props}
    class={cn(inputClass, "tabular-nums", props.class)}
  />
)

type ColorPickerEyeDropperProps = WithClass<
  ComponentProps<typeof ColorPickerPrimitive.ColorPickerEyeDropper>
>

const ColorPickerEyeDropper = (props: ColorPickerEyeDropperProps) => {
  const others = omit(props, "class", "children")
  return (
    <ColorPickerPrimitive.ColorPickerEyeDropper
      aria-label="Pick from screen"
      {...others}
      class={cn(
        buttonVariants({ variant: "outline", size: "icon" }),
        "data-unsupported:hidden",
        props.class
      )}
    >
      {props.children ?? (
        <IconPlaceholder lucide="PipetteIcon" solar="PipetteIcon" />
      )}
    </ColorPickerPrimitive.ColorPickerEyeDropper>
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
