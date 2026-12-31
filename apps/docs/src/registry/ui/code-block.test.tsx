import { render } from "@solidjs/web"
import { afterEach, expect, it, vi } from "vitest"

import {
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine
} from "./code-block"

let dispose: VoidFunction | undefined
afterEach(() => {
  dispose?.()
  document.body.innerHTML = ""
  vi.restoreAllMocks()
})
it("reports clipboard rejection without announcing a successful copy", async () => {
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
    new Error("Clipboard denied")
  )
  const host = document.createElement("div")
  document.body.append(host)
  dispose = render(
    () => <CodeBlockCopyButton value="const secret = false" />,
    host
  )
  host.querySelector("button")!.click()
  await vi.waitFor(() =>
    expect(host.querySelector("button")!.getAttribute("aria-label")).toBe(
      "Copy failed"
    )
  )
  expect(host.querySelector("[aria-live]")!.textContent).toBe("Copy failed")
  expect(host.querySelector("[data-copied]")).toBeNull()
})

// Solid 2 renders children again on every read of `props.children`, which
// hydration reports as missing keys for each extra copy.
it("renders its lines and tokens once", () => {
  let renders = 0
  const Token = () => {
    renders++
    return <span>const</span>
  }
  const host = document.createElement("div")
  document.body.append(host)
  dispose = render(
    () => (
      <CodeBlockContent lineNumbers>
        <CodeBlockLine>
          <Token />
        </CodeBlockLine>
      </CodeBlockContent>
    ),
    host
  )
  expect(renders).toBe(1)
  expect(host.querySelectorAll("[data-slot=code-block-line]")).toHaveLength(1)
})
