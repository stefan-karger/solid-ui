import type { ComponentProps } from "@solidjs/web"
import {
  createContext,
  createEffect,
  createSignal,
  merge,
  omit,
  onSettled,
  untrack,
  useContext
} from "solid-js"

import { cn } from "~/lib/utils"
import { Button, type ButtonProps } from "~/registry/ui/button"

type SignatureSize = { width: number; height: number; strokeWidth: number }

const defaultSize: SignatureSize = { width: 400, height: 160, strokeWidth: 2.5 }

type SignatureImageOptions = Partial<SignatureSize> & {
  crop?: boolean
  padding?: number
  color?: string
  background?: string
}

type SignatureFormat = "png" | "jpeg" | "svg" | "path"

type SignatureBlobOptions = SignatureImageOptions & {
  format?: SignatureFormat
  scale?: number
}

// The part of the drawing an image shows. Every number in the value is an x or
// a y, and the curves stay between their points.
function getFrame(value: string, options: SignatureImageOptions) {
  const {
    width = defaultSize.width,
    height = defaultSize.height,
    strokeWidth = defaultSize.strokeWidth
  } = options
  const numbers = value.match(/-?[\d.]+/g)?.map(Number)
  if (!numbers || options.crop === false) return { x: 0, y: 0, width, height }
  const space = (options.padding ?? 8) + strokeWidth / 2
  const range = (axis: 0 | 1, size: number) => {
    const ink = numbers.filter((_, index) => index % 2 === axis)
    // Ink past the edge of the pad was never visible, so the image ends there.
    const start = Math.max(Math.floor(Math.min(...ink) - space), 0)
    const end = Math.min(Math.ceil(Math.max(...ink) + space), size)
    return [start, end - start] as const
  }
  const [x, frameWidth] = range(0, width)
  const [y, frameHeight] = range(1, height)
  return { x, y, width: frameWidth, height: frameHeight }
}

// Stored values and colors can hold anything, so keep them from closing the
// attribute they're in.
const attribute = (text: string) => text.replace(/[^\w\s.,#%()/-]/g, "")

function signatureToSvg(value: string, options: SignatureImageOptions = {}) {
  const { x, y, width, height } = getFrame(value, options)
  const {
    color = "#000",
    background,
    strokeWidth = defaultSize.strokeWidth
  } = options
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Signature" viewBox="${x} ${y} ${width} ${height}" width="${width}" height="${height}">` +
    (background
      ? `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${attribute(background)}"/>`
      : "") +
    `<path d="${attribute(value)}" fill="none" stroke="${attribute(color)}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  )
}

async function signatureToBlob(
  value: string,
  options: SignatureBlobOptions = {}
) {
  const {
    format = "png",
    scale = 3,
    color = "#000",
    strokeWidth = defaultSize.strokeWidth
  } = options
  if (format === "path") return new Blob([value], { type: "text/plain" })
  if (format === "svg")
    return new Blob([signatureToSvg(value, options)], { type: "image/svg+xml" })

  const { x, y, width, height } = getFrame(value, options)
  // JPEG has no transparency and would turn it black.
  const background =
    options.background ?? (format === "jpeg" ? "#fff" : undefined)
  const canvas = document.createElement("canvas")
  canvas.width = width * scale
  canvas.height = height * scale
  const context = canvas.getContext("2d")!
  context.scale(scale, scale)
  context.translate(-x, -y)
  if (background) {
    context.fillStyle = background
    context.fillRect(x, y, width, height)
  }
  context.strokeStyle = color
  context.lineWidth = strokeWidth
  context.lineCap = "round"
  context.lineJoin = "round"
  context.stroke(new Path2D(value))
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("The image is too large")),
      `image/${format}`
    )
  )
}

type SignaturePadState = {
  value: () => string
  isEmpty: () => boolean
  isLocked: () => boolean
  canRedo: () => boolean
  setValue: (value: string) => void
  clear: () => void
  undo: () => void
  redo: () => void
  toBlob: (options?: SignatureBlobOptions) => Promise<Blob>
  setSize: (size: SignatureSize) => void
}

const SignaturePadContext = createContext<SignaturePadState>()

function useSignaturePad() {
  const context = useContext(SignaturePadContext)
  if (!context) throw new Error("SignaturePad parts require a SignaturePad")
  return context
}

// The value is SVG path data with one `M` per stroke, or "" for an empty pad.
type SignaturePadProps = ComponentProps<"div"> & {
  class?: string | undefined
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((value: string) => void) | undefined
  name?: string | undefined
  /** The id of a form elsewhere on the page. */
  form?: string | undefined
  required?: boolean | undefined
  disabled?: boolean | undefined
  readOnly?: boolean | undefined
}

const SignaturePad = (props: SignaturePadProps) => {
  const others = omit(
    props,
    "class",
    "children",
    "value",
    "defaultValue",
    "onValueChange",
    "name",
    "form",
    "required",
    "disabled",
    "readOnly"
  )
  const [value, setValue] = createSignal(
    untrack(() => props.defaultValue ?? "")
  )
  // The strokes to redo belong to the value they were undone from.
  const [undone, setUndone] = createSignal({
    value: "",
    strokes: [] as string[]
  })
  let size = defaultSize
  let input!: HTMLInputElement
  const state: SignaturePadState = {
    value: () => props.value ?? value(),
    isEmpty: () => !state.value(),
    isLocked: () => !!(props.disabled || props.readOnly),
    setValue(next) {
      if (next === state.value()) return
      setValue(next)
      props.onValueChange?.(next)
    },
    clear() {
      if (!state.isLocked()) state.setValue("")
    },
    canRedo: () =>
      undone().value === state.value() && undone().strokes.length > 0,
    undo() {
      if (state.isLocked() || state.isEmpty()) return
      const start = state.value().lastIndexOf("M")
      const strokes = state.canRedo() ? undone().strokes : []
      const stroke = state.value().slice(start)
      const next = state.value().slice(0, start)
      state.setValue(next)
      setUndone({ value: next, strokes: [stroke, ...strokes] })
    },
    redo() {
      if (state.isLocked() || !state.canRedo()) return
      const [stroke, ...strokes] = undone().strokes
      const next = state.value() + stroke
      state.setValue(next)
      setUndone({ value: next, strokes })
    },
    toBlob: (options) =>
      signatureToBlob(state.value(), {
        width: size.width,
        height: size.height,
        strokeWidth: size.strokeWidth,
        ...options
      }),
    setSize(next) {
      size = next
    }
  }

  // Any other change, also one from the parent, ends the redo history. The next
  // person to sign can't bring back the ink of the last one.
  createEffect(state.value, (next) => {
    setUndone((last) =>
      last.value === next ? last : { value: next, strokes: [] }
    )
  })

  onSettled(() => {
    // The form can mount later or change with `form`.
    const root = input.getRootNode()
    // Waits, since a handler that runs later can still cancel the reset.
    const reset = (event: Event) =>
      setTimeout(() => {
        // Like UI SDK's controls, a controlled pad only resets to a defaultValue.
        if (
          input.isConnected &&
          event.target === input.form &&
          !event.defaultPrevented &&
          (props.value === undefined || props.defaultValue !== undefined)
        )
          state.setValue(props.defaultValue ?? "")
      })
    root.addEventListener("reset", reset)
    return () => root.removeEventListener("reset", reset)
  })

  return (
    <SignaturePadContext value={state}>
      <div
        role="group"
        aria-label="Signature"
        tabindex={-1}
        data-slot="signature-pad"
        data-empty={state.isEmpty() ? "" : undefined}
        data-disabled={props.disabled ? "" : undefined}
        data-readonly={props.readOnly ? "" : undefined}
        class={cn(
          "group/signature-pad cn-signature-pad relative flex w-full flex-col text-foreground outline-none has-[>input:disabled]:opacity-50",
          props.class
        )}
        {...others}
      >
        {/* Submits the value and anchors the browser's `required` message. */}
        <input
          ref={(el) => {
            input = el
          }}
          aria-hidden="true"
          tabindex={-1}
          autocomplete="off"
          inputmode="none"
          class="pointer-events-none absolute inset-0 size-full opacity-0"
          // The browser focuses a `required` pad without ink.
          onFocus={(event) => event.currentTarget.parentElement!.focus()}
          name={props.name}
          form={props.form}
          required={props.required}
          disabled={props.disabled}
          readonly={props.readOnly}
          defaultValue={state.value()}
          onBeforeInput={(event) => event.preventDefault()}
        />
        {props.children}
      </div>
    </SignaturePadContext>
  )
}

type SignaturePadAreaProps = ComponentProps<"div"> & {
  class?: string | undefined
  width?: number
  height?: number
  strokeWidth?: number
}

// Closer points only add the pixel steps of a slow mouse to the line.
const minDistance = 2

const round = (value: number) => Math.round(value * 10) / 10

function toPoint(event: PointerEvent, svg: SVGSVGElement) {
  const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    svg.getScreenCTM()!.inverse()
  )
  return { x: round(x), y: round(y) }
}

const SignaturePadArea = (props: SignaturePadAreaProps) => {
  const pad = useSignaturePad()
  const local = merge(defaultSize, props)
  pad.setSize(local)
  const others = omit(
    props,
    "class",
    "children",
    "width",
    "height",
    "strokeWidth"
  )
  const [draft, setDraft] = createSignal("")
  let pointerId: number | undefined
  let curve = ""
  let last = { x: 0, y: 0 }
  const stroke = () => `${curve}L${last.x} ${last.y}`
  const cancel = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return
    pointerId = undefined
    setDraft("")
  }

  return (
    <div
      data-slot="signature-pad-area"
      class={cn(
        "cn-signature-pad-area relative w-full overflow-hidden select-none",
        props.class
      )}
      {...others}
    >
      <svg
        role="img"
        aria-label={pad.isEmpty() ? "Not signed" : "Signed"}
        viewBox={`0 0 ${local.width} ${local.height}`}
        fill="none"
        stroke="currentColor"
        stroke-width={local.strokeWidth}
        stroke-linecap="round"
        stroke-linejoin="round"
        data-slot="signature-pad-ink"
        data-drawer-no-drag=""
        class={cn(
          "block size-full",
          !pad.isLocked() && "cursor-crosshair touch-none"
        )}
        onPointerDown={(event) => {
          if (pad.isLocked() || event.button !== 0) return
          // The browser knows whether a `fieldset` disables the pad.
          if (
            event.currentTarget.closest(
              "[data-slot=signature-pad]:has(> input:disabled)"
            )
          )
            return
          // A second finger is ignored. A pen takes over from a resting palm.
          if (pointerId !== undefined && event.pointerType === "touch") return
          event.currentTarget.setPointerCapture(event.pointerId)
          pointerId = event.pointerId
          last = toPoint(event, event.currentTarget)
          curve = `M${last.x} ${last.y}`
          setDraft(stroke())
        }}
        onPointerMove={(event) => {
          if (event.pointerId !== pointerId) return
          // Browsers merge fast moves into one event. Safari lists them since 18.2.
          const moves = event.getCoalescedEvents?.() ?? []
          for (const move of moves.length ? moves : [event]) {
            const next = toPoint(move, event.currentTarget)
            if (Math.hypot(next.x - last.x, next.y - last.y) < minDistance)
              continue
            curve += `Q${last.x} ${last.y} ${round((last.x + next.x) / 2)} ${round((last.y + next.y) / 2)}`
            last = next
          }
          setDraft(stroke())
        }}
        onPointerUp={(event) => {
          if (event.pointerId !== pointerId) return
          pointerId = undefined
          last = toPoint(event, event.currentTarget)
          setDraft("")
          pad.setValue(pad.value() + stroke())
        }}
        onPointerCancel={cancel}
        // A system gesture can take the pointer away without a cancel.
        onLostPointerCapture={cancel}
        // A long press or Ctrl+click would open the menu in the middle of a stroke.
        onContextMenu={(event) => {
          if (!pad.isLocked()) event.preventDefault()
        }}
      >
        <path d={pad.value() + draft()} />
      </svg>
      {props.children}
    </div>
  )
}

type SignaturePadLineProps = ComponentProps<"div"> & {
  class?: string | undefined
}

const SignaturePadLine = (props: SignaturePadLineProps) => (
  <div
    aria-hidden="true"
    data-slot="signature-pad-line"
    {...props}
    class={cn(
      "cn-signature-pad-line pointer-events-none absolute inset-x-[5%] bottom-[20%] border-b border-dashed",
      props.class
    )}
  />
)

type SignaturePadActionProps = Omit<ButtonProps, "onClick">

const SignaturePadUndo = (props: SignaturePadActionProps) => {
  const pad = useSignaturePad()
  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="signature-pad-undo"
      {...props}
      type="button"
      focusableWhenDisabled
      disabled={props.disabled || pad.isLocked() || pad.isEmpty()}
      onClick={() => pad.undo()}
    >
      {props.children ?? "Undo"}
    </Button>
  )
}

const SignaturePadRedo = (props: SignaturePadActionProps) => {
  const pad = useSignaturePad()
  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="signature-pad-redo"
      {...props}
      type="button"
      focusableWhenDisabled
      disabled={props.disabled || pad.isLocked() || !pad.canRedo()}
      onClick={() => pad.redo()}
    >
      {props.children ?? "Redo"}
    </Button>
  )
}

const SignaturePadClear = (props: SignaturePadActionProps) => {
  const pad = useSignaturePad()
  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="signature-pad-clear"
      {...props}
      type="button"
      focusableWhenDisabled
      disabled={props.disabled || pad.isLocked() || pad.isEmpty()}
      onClick={() => pad.clear()}
    >
      {props.children ?? "Clear"}
    </Button>
  )
}

type SignaturePadExportProps = SignaturePadActionProps & {
  format?: SignatureFormat
  fileName?: string
  options?: Omit<SignatureBlobOptions, "format">
  onExport?: (blob: Blob) => void | Promise<void>
}

const formats = {
  png: { label: "PNG", extension: "png" },
  jpeg: { label: "JPEG", extension: "jpg" },
  svg: { label: "SVG", extension: "svg" },
  path: { label: "Path", extension: "txt" }
}

const SignaturePadExport = (props: SignaturePadExportProps) => {
  const pad = useSignaturePad()
  const others = omit(props, "format", "fileName", "options", "onExport")
  const format = () => props.format ?? "png"
  const save = async () => {
    const { extension } = formats[format()]
    const name = `${props.fileName ?? "signature"}.${extension}`
    const onExport = props.onExport
    const blob = await pad.toBlob({ ...props.options, format: format() })
    if (onExport) return onExport(blob)
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = name
    link.click()
    // Safari reads the file after the click.
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  }
  return (
    <Button
      variant="outline"
      size="sm"
      data-slot="signature-pad-export"
      {...others}
      type="button"
      focusableWhenDisabled
      disabled={props.disabled || pad.isEmpty()}
      onClick={() => save()}
    >
      {props.children ?? formats[format()].label}
    </Button>
  )
}

export {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadExport,
  SignaturePadLine,
  SignaturePadRedo,
  SignaturePadUndo,
  signatureToBlob,
  signatureToSvg,
  useSignaturePad,
  type SignatureBlobOptions,
  type SignatureFormat,
  type SignatureImageOptions,
  type SignaturePadActionProps,
  type SignaturePadAreaProps,
  type SignaturePadExportProps,
  type SignaturePadLineProps,
  type SignaturePadProps
}
