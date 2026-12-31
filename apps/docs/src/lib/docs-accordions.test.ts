import { expect, it } from "vitest"

import { initializeDocsAccordions } from "./docs-accordions"

it("toggles a collapsible accordion and keeps its ARIA state in sync", () => {
  document.body.innerHTML = `
    <div data-docs-accordion data-type="single" data-collapsible>
      <div data-accordion-item data-value="one">
        <h3><button data-accordion-trigger>One</button></h3>
        <div data-accordion-content>Answer</div>
      </div>
    </div>`
  // The layout runs this on load and again on astro:page-load.
  initializeDocsAccordions()
  initializeDocsAccordions()
  const trigger = document.querySelector("button")!
  const panel = document.querySelector<HTMLElement>("[data-accordion-content]")!
  expect(panel.hidden).toBe(true)
  expect(trigger.getAttribute("aria-controls")).toBe(panel.id)

  trigger.click()
  expect(panel.hidden).toBe(false)
  expect(trigger.getAttribute("aria-expanded")).toBe("true")
  trigger.click()
  expect(panel.hidden).toBe(true)
  expect(trigger.getAttribute("aria-expanded")).toBe("false")
})
