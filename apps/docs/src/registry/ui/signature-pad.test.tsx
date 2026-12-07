import { render } from "@solidjs/web"
import { settle } from "@ui-sdk/core/testing"
import { expect, it, vi } from "vitest"

import { SignaturePad, SignaturePadUndo } from "./signature-pad"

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
