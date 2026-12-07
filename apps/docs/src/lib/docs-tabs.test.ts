import { afterEach, describe, expect, it, vi } from "vitest"

import { initializeDocsTabs } from "./docs-tabs"

const tabs = `
  <div data-docs-tabs data-default-value="cli" data-storage-key="installation">
    <button data-tabs-trigger data-value="cli">CLI</button>
    <button data-tabs-trigger data-value="manual">Manual</button>
    <div data-tabs-content data-value="cli"></div>
    <div data-tabs-content data-value="manual"></div>
  </div>`

function render(count: number) {
  document.body.innerHTML = tabs.repeat(count)
  initializeDocsTabs()
  return [...document.querySelectorAll<HTMLElement>("[data-docs-tabs]")]
}

const selectManual = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("button[data-value=manual]")!.click()

// The browser tests cover the default tab and the arrow keys.
describe("initializeDocsTabs", () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it("persists a selection and synchronizes roots sharing its key", () => {
    const roots = render(2)
    selectManual(roots[0]!)
    expect(roots.map((root) => root.dataset.value)).toEqual([
      "manual",
      "manual"
    ])
    expect(render(1)[0]!.dataset.value).toBe("manual")
  })

  it("continues to work when storage access throws", () => {
    for (const method of ["getItem", "setItem"] as const)
      vi.spyOn(localStorage, method).mockImplementation(() => {
        throw new DOMException("denied")
      })
    const root = render(1)[0]!
    selectManual(root)
    expect(root.dataset.value).toBe("manual")
  })
})
