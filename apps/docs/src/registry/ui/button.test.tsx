import { render } from "@solidjs/web"
import { afterEach, expect, it } from "vitest"

import { AttachmentAction } from "./attachment"

let dispose: VoidFunction | undefined
afterEach(() => {
  dispose?.()
  document.body.innerHTML = ""
})

it("keeps a composed slot and its variants on the element Button renders", () => {
  const host = document.createElement("div")
  document.body.append(host)
  dispose = render(
    () => (
      <AttachmentAction render={(part) => <a {...part} href="#file" />}>
        Download
      </AttachmentAction>
    ),
    host
  )
  const action = host.querySelector("a")
  expect(action?.dataset.slot).toBe("attachment-action")
  expect(action?.dataset.variant).toBe("ghost")
  expect(action?.dataset.size).toBe("icon-xs")
  expect(action?.getAttribute("href")).toBe("#file")
})
