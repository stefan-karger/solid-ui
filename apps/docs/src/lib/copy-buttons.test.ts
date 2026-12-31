import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { initializeCopyButtons } from "./copy-buttons"

const icons = `
  <svg data-copy-icon></svg>
  <svg class="hidden" data-check-icon></svg>
`

function renderCopyButton() {
  document.body.innerHTML = `
    <figure>
      <button aria-label="Copy code" data-copy-button type="button">
        ${icons}
        <span aria-live="polite" data-copy-status></span>
      </button>
      <code><span data-line>pnpm dev</span></code>
    </figure>
  `
  initializeCopyButtons()
  return document.querySelector<HTMLButtonElement>("[data-copy-button]")!
}

function feedback(root: HTMLElement, button: HTMLButtonElement) {
  return {
    state: button.dataset.copyState,
    label: button.getAttribute("aria-label"),
    status: root.querySelector("[data-copy-status]")?.textContent,
    copyHidden: root
      .querySelector("[data-copy-icon]")
      ?.classList.contains("hidden"),
    checkHidden: root
      .querySelector("[data-check-icon]")
      ?.classList.contains("hidden")
  }
}

const idle = {
  state: "idle",
  label: "Copy code",
  status: "",
  copyHidden: false,
  checkHidden: true
}

// Lets the awaited clipboard call settle without advancing fake timers.
async function settle() {
  for (let tick = 0; tick < 10; tick++) await Promise.resolve()
}

function mockClipboard(writeText: () => Promise<void>) {
  vi.spyOn(console, "error").mockImplementation(() => {})
  vi.spyOn(console, "info").mockImplementation(() => {})
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: vi.fn(writeText) }
  })
}

describe("copy buttons", () => {
  const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard")

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    if (clipboard) Object.defineProperty(navigator, "clipboard", clipboard)
    else Reflect.deleteProperty(navigator, "clipboard")
    document.body.innerHTML = ""
  })

  it("announces a successful copy and resets after two seconds", async () => {
    mockClipboard(() => Promise.resolve())
    const button = renderCopyButton()

    button.click()
    await settle()
    expect(feedback(button, button)).toEqual({
      state: "success",
      label: "Code copied",
      status: "Code copied",
      copyHidden: true,
      checkHidden: false
    })
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("pnpm dev")

    vi.advanceTimersByTime(2000)
    expect(feedback(button, button)).toEqual(idle)
  })

  it("announces a rejected copy without showing success", async () => {
    mockClipboard(() => Promise.reject(new Error("no")))
    const button = renderCopyButton()

    button.click()
    await settle()
    expect(feedback(button, button)).toEqual({
      state: "error",
      label: "Copy failed",
      status: "Could not copy code",
      copyHidden: false,
      checkHidden: true
    })

    vi.advanceTimersByTime(2000)
    expect(feedback(button, button)).toEqual(idle)
  })
})
