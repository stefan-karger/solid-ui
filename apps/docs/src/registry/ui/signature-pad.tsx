import type { ComponentProps } from "@solidjs/web"
import {
  createContext,
  createSignal,
  merge,
  omit,
  onSettled,
  untrack,
  useContext
} from "solid-js"

import { cn } from "~/lib/utils"
import { Button, type ButtonProps } from "~/registry/ui/button"

type SignaturePadState = {
  value: () => string
  isEmpty: () => boolean
  isLocked: () => boolean
  setValue: (value: string) => void
  clear: () => void
  undo: () => void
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
    "required",
    "disabled",
    "readOnly"
  )
  const [value, setValue] = createSignal(
    untrack(() => props.defaultValue ?? "")
  )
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
    clear: () => state.setValue(""),
    undo: () =>
      state.setValue(state.value().slice(0, state.value().lastIndexOf("M")))
  }

  onSettled(() => {
    const form = input.form
    const reset = () => {
      // Like UI SDK's controls, a controlled pad only resets to a defaultValue.
      if (props.value === undefined || props.defaultValue !== undefined)
        state.setValue(props.defaultValue ?? "")
    }
    form?.addEventListener("reset", reset)
    return () => form?.removeEventListener("reset", reset)
  })

  return (
    <SignaturePadContext value={state}>
      <div
        role="group"
        aria-label="Signature"
        data-slot="signature-pad"
        data-empty={state.isEmpty() ? "" : undefined}
        data-disabled={props.disabled ? "" : undefined}
        data-readonly={props.readOnly ? "" : undefined}
        class={cn(
          "group/signature-pad cn-signature-pad relative flex w-full flex-col text-foreground data-disabled:opacity-50",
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
          name={props.name}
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
  const local = merge({ width: 400, height: 160, strokeWidth: 2.5 }, props)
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

  return (
    <div
      data-slot="signature-pad-area"
      class={cn(
        "cn-signature-pad-area relative w-full overflow-hidden",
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
          !pad.isLocked() && "cursor-crosshair touch-none select-none"
        )}
        onPointerDown={(event) => {
          if (pad.isLocked() || pointerId !== undefined || event.button !== 0)
            return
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
        onPointerCancel={(event) => {
          if (event.pointerId !== pointerId) return
          pointerId = undefined
          setDraft("")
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

export {
  SignaturePad,
  SignaturePadArea,
  SignaturePadClear,
  SignaturePadLine,
  SignaturePadUndo,
  useSignaturePad,
  type SignaturePadActionProps,
  type SignaturePadAreaProps,
  type SignaturePadLineProps,
  type SignaturePadProps
}
