let collapsibleId = 0

function initializeCodeCollapsible(root: HTMLElement) {
  if (root.dataset.initialized === "true") return
  root.dataset.initialized = "true"

  const content = root.querySelector<HTMLElement>("[data-code-content]")
  const toggles = root.querySelectorAll<HTMLButtonElement>("[data-code-toggle]")
  if (!content || !toggles.length) return

  content.id ||= `code-collapsible-${++collapsibleId}`

  const setExpanded = (expanded: boolean) => {
    root.dataset.expanded = expanded ? "true" : "false"
    for (const toggle of toggles) {
      toggle.setAttribute("aria-controls", content.id)
      toggle.setAttribute("aria-expanded", String(expanded))
    }
    for (const label of root.querySelectorAll<HTMLElement>(
      "[data-code-label-collapsed]"
    )) {
      label.hidden = expanded
    }
    for (const label of root.querySelectorAll<HTMLElement>(
      "[data-code-label-expanded]"
    )) {
      label.hidden = !expanded
    }
  }

  setExpanded(false)
  root.dataset.codeEnhanced = "true"

  const top = root.querySelector<HTMLButtonElement>("[data-code-top-toggle]")
  const reveal = root.querySelector<HTMLButtonElement>(
    "[data-code-reveal-toggle]"
  )

  for (const toggle of toggles) {
    toggle.addEventListener("click", () => {
      const expanded = root.dataset.expanded !== "true"
      const hadFocus = document.activeElement === toggle
      setExpanded(expanded)
      if (!hadFocus || !expanded || toggle !== reveal) return
      // The reveal overlay hides while expanded, so focus moves to the top
      // control. A preview has none, so it takes the copy button, or the code
      // while a style change disables that button.
      const copy = root.querySelector<HTMLButtonElement>("[data-copy-button]")
      const target = top ?? (copy && !copy.disabled ? copy : content)
      if (target === content) content.tabIndex = -1
      target.focus()
    })
  }
}

export function initializeCodeCollapsibles() {
  for (const root of document.querySelectorAll<HTMLElement>(
    "[data-code-collapsible]"
  )) {
    initializeCodeCollapsible(root)
  }
}
