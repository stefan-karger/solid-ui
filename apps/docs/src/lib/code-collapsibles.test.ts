import { afterEach, describe, expect, it } from "vitest"

import { initializeCodeCollapsibles } from "./code-collapsibles"

function renderCollapsible(variant: "preview" | "source") {
  // A preview has no top control: once open, its code stays open.
  const top =
    variant === "source"
      ? `<div data-code-control data-code-top-control>
          <button data-code-toggle data-code-top-toggle type="button">
            <span data-code-label-collapsed>Expand</span>
            <span data-code-label-expanded hidden>Collapse</span>
          </button>
        </div>`
      : ""
  document.body.innerHTML = `
    <div data-code-collapsible data-variant="${variant}">
      <div data-code-content>
        <button data-copy-button type="button">Copy code</button>
      </div>
      ${top}
      <div data-code-control data-code-reveal>
        <button data-code-toggle data-code-reveal-toggle type="button">
          Expand
        </button>
      </div>
    </div>
  `
  initializeCodeCollapsibles()
  const root = document.querySelector<HTMLElement>("[data-code-collapsible]")!
  return {
    root,
    content: root.querySelector<HTMLElement>("[data-code-content]")!,
    copy: root.querySelector<HTMLButtonElement>("[data-copy-button]")!,
    top: root.querySelector<HTMLButtonElement>("[data-code-top-toggle]"),
    reveal: root.querySelector<HTMLButtonElement>("[data-code-reveal-toggle]")!
  }
}

function activate(button: HTMLButtonElement) {
  button.focus()
  button.click()
}

describe("initializeCodeCollapsibles", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  it("moves focus to the visible control when the reveal overlay hides", () => {
    const preview = renderCollapsible("preview")
    activate(preview.reveal)
    expect(preview.root.dataset.expanded).toBe("true")
    expect(document.activeElement).toBe(preview.copy)

    // A style change disables the copy button until its source loads.
    const loading = renderCollapsible("preview")
    loading.copy.disabled = true
    activate(loading.reveal)
    expect(document.activeElement).toBe(loading.content)

    const source = renderCollapsible("source")
    activate(source.reveal)
    expect(source.root.dataset.expanded).toBe("true")
    expect(document.activeElement).toBe(source.top)
  })

  it("keeps both controls' ARIA state in sync and initializes once", () => {
    const { root, content, top, reveal } = renderCollapsible("source")
    initializeCodeCollapsibles()

    reveal.click()
    expect(root.dataset.expanded).toBe("true")
    for (const toggle of [top!, reveal]) {
      expect(toggle.getAttribute("aria-controls")).toBe(content.id)
      expect(toggle.getAttribute("aria-expanded")).toBe("true")
    }
    expect(
      root.querySelector<HTMLElement>("[data-code-label-expanded]")!.hidden
    ).toBe(false)

    top!.click()
    expect(root.dataset.expanded).toBe("false")
  })
})
