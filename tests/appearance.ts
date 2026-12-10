import { expect, type Page } from "@playwright/test"

// Picks a style and color mode as the header does in another tab, and waits
// until the style's stylesheet is in and its class applies.
export async function switchAppearance(
  page: Page,
  style: string,
  mode: "light" | "dark" = "light"
) {
  await page.evaluate(
    ([style, mode]) => {
      localStorage.setItem(
        "solid-ui-appearance",
        JSON.stringify({ style, mode })
      )
      window.dispatchEvent(new StorageEvent("storage"))
    },
    [style, mode]
  )
  await expect(page.locator("html")).toHaveAttribute("data-docs-style", style)
}
