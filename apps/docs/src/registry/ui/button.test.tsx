import { render } from "@solidjs/web"
import { afterEach, expect, it } from "vitest"

import { AttachmentAction } from "./attachment"
import { Button } from "./button"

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

it("styles a disabled link and keeps pointer events on a focusable one", () => {
  const host = document.createElement("div")
  document.body.append(host)
  dispose = render(
    () => (
      <>
        <Button disabled render={(part) => <a {...part} href="#docs" />} />
        <Button
          disabled
          focusableWhenDisabled
          render={(part) => <a {...part} href="#docs" />}
        />
      </>
    ),
    host
  )
  const links = [...host.querySelectorAll("a[data-disabled]")]
  expect(links).toHaveLength(2)
  const [link, focusable] = links.map((element) => element.className)
  expect(link).toContain("data-disabled:opacity-50")
  expect(link).toContain("data-disabled:pointer-events-none")
  expect(focusable).toContain("data-disabled:opacity-50")
  expect(focusable).not.toContain("data-disabled:pointer-events-none")
})
