import { render } from "@solidjs/web"
import { settle } from "@ui-sdk/core/testing"
import { expect, it, vi } from "vitest"

import {
  SignaturePad,
  SignaturePadRedo,
  SignaturePadUndo,
  signatureToSvg,
  useSignaturePad
} from "./signature-pad"

it("resets to defaultValue and leaves a controlled pad to its parent", async () => {
  const saved = "M10 10L20 20M30 30L40 40"
  const change = vi.fn()
  const host = document.createElement("div")
  document.body.append(host)
  const dispose = render(
    () => (
      <form>
        <SignaturePad name="own" defaultValue={saved}>
          <SignaturePadUndo />
        </SignaturePad>
        <SignaturePad name="controlled" value={saved} onValueChange={change}>
          <SignaturePadUndo />
        </SignaturePad>
      </form>
    ),
    host
  )
  try {
    await settle()
    const form = host.querySelector("form")!
    const submitted = () => Object.fromEntries(new FormData(form))
    for (const undo of host.querySelectorAll("button")) undo.click()
    await settle()
    expect(submitted()).toEqual({ own: "M10 10L20 20", controlled: saved })
    expect(change.mock.calls).toEqual([["M10 10L20 20"]])
    form.reset()
    await settle()
    expect(submitted()).toEqual({ own: saved, controlled: saved })
    expect(change).toHaveBeenCalledOnce()
  } finally {
    dispose()
    host.remove()
  }
})

it("submits to a form elsewhere and keeps its ink when a reset is canceled", async () => {
  const host = document.createElement("div")
  document.body.append(host)
  const dispose = render(
    () => (
      <>
        <form id="contract" />
        <SignaturePad
          name="signature"
          form="contract"
          defaultValue="M1 1L2 2M3 3L4 4"
        >
          <SignaturePadUndo />
        </SignaturePad>
      </>
    ),
    host
  )
  try {
    await settle()
    const form = host.querySelector("form")!
    const submitted = () => new FormData(form).get("signature")
    host.querySelector("button")!.click()
    await settle()
    expect(submitted()).toBe("M1 1L2 2")
    // The page's own handler runs after the pad's.
    form.addEventListener("reset", (event) => event.preventDefault(), {
      once: true
    })
    form.reset()
    await settle()
    expect(submitted()).toBe("M1 1L2 2")
    form.reset()
    await settle()
    expect(submitted()).toBe("M1 1L2 2M3 3L4 4")
  } finally {
    dispose()
    host.remove()
  }
})

it("takes focus for a missing required signature with a ref of its own", async () => {
  const host = document.createElement("div")
  document.body.append(host)
  let pad!: HTMLDivElement
  const dispose = render(
    () => <SignaturePad required ref={(el) => (pad = el)} />,
    host
  )
  try {
    await settle()
    host.querySelector("input")!.focus()
    expect(document.activeElement).toBe(pad)
  } finally {
    dispose()
    host.remove()
  }
})

it("redoes strokes in order until the value changes", async () => {
  const host = document.createElement("div")
  document.body.append(host)
  let pad!: ReturnType<typeof useSignaturePad>
  const Probe = () => {
    pad = useSignaturePad()
    return null
  }
  const dispose = render(
    () => (
      <SignaturePad defaultValue="M1 1L2 2M3 3L4 4">
        <SignaturePadUndo />
        <SignaturePadRedo />
        <Probe />
      </SignaturePad>
    ),
    host
  )
  try {
    const [undo, redo] = host.querySelectorAll("button")
    const click = async (button: HTMLButtonElement | undefined) => {
      button!.click()
      await settle()
      return pad.value()
    }
    await settle()
    await click(undo)
    expect(await click(undo)).toBe("")
    expect(await click(redo)).toBe("M1 1L2 2")
    expect(await click(redo)).toBe("M1 1L2 2M3 3L4 4")
    expect(pad.canRedo()).toBe(false)
    await click(undo)
    pad.setValue("M5 5L6 6")
    await settle()
    expect(await click(redo)).toBe("M5 5L6 6")
    // Back at the value of the last undo, its stroke stays gone.
    expect(await click(undo)).toBe("")
    pad.setValue("M7 7L8 8")
    await settle()
    pad.setValue("")
    await settle()
    expect(await click(redo)).toBe("")
  } finally {
    dispose()
    host.remove()
  }
})

it("crops the SVG to the visible ink and keeps markup out of it", () => {
  // 8 of padding and half of the 2.5 stroke, up to the edge of the pad.
  expect(signatureToSvg("M100 50L450 60")).toContain('viewBox="90 40 310 30"')
  expect(signatureToSvg("M100 50L450 60", { crop: false })).toContain(
    'viewBox="0 0 400 160"'
  )
  expect(signatureToSvg('M1 1"/><script>')).toContain('d="M1 1/script"')
})
