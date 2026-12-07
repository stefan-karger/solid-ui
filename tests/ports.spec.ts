import { expect, test, type Page } from "@playwright/test"

// What the registry components add to UI SDK, which tests its own keyboard,
// focus and state handling.

async function example(page: Page, slug: string, name = "") {
  await page.goto(`/docs/components/${slug}/`)
  const island = page
    .locator(
      `article [data-slot="component-preview"] astro-island[props*="${name || slug}"]`
    )
    .first()
  await island.scrollIntoViewIfNeeded()
  await expect(island).not.toHaveAttribute("ssr", "")
  return island
}

test("skips disabled accordion triggers when tabbing", async ({ page }) => {
  const preview = await example(page, "accordion", "accordion-disabled")
  await preview
    .getByRole("button", { name: "Can I access my account history?" })
    .focus()
  await page.keyboard.press("Tab")
  await expect(
    preview.getByRole("button", { name: "How do I update my email address?" })
  ).toBeFocused()
})

test("keeps the Select popup at trigger width in both alignment modes @smoke", async ({
  page
}) => {
  const preview = await example(page, "select", "select-align-item")
  const trigger = preview.getByRole("combobox")
  const popup = preview.locator('[data-slot="select-content"][data-open]')
  const width = await trigger.evaluate((el) => getComputedStyle(el).width)

  await trigger.click()
  await expect(popup).toHaveCSS("width", width)
  await page.keyboard.press("Escape")
  await expect(popup).toBeHidden()
  await preview.getByRole("switch", { name: "Align Item" }).uncheck()
  await trigger.click()
  await expect(popup).toHaveCSS("width", width)
})

test("calendar dropdowns show and open the chosen month", async ({ page }) => {
  const caption = await example(page, "calendar", "calendar-caption")
  const month = caption.getByRole("combobox", { name: "Month" })
  await month.selectOption({ label: "March" })
  await expect(month.locator("..")).toContainText("March")
  await expect(caption.locator('[data-value="2026-03-15"]')).toBeVisible()
})

test("alert dialog backdrop stays faded while a longer content exit ends", async ({
  page
}) => {
  const preview = await example(page, "alert-dialog")
  await preview.getByRole("button", { name: "Show Dialog" }).click()
  const dialog = page.getByRole("alertdialog")
  await expect(dialog).toBeVisible()

  // A child exit that outlasts the backdrop's, like a button's transition
  // that starts as the dialog closes.
  const samples = await dialog.evaluate(async (content) => {
    const style = document.createElement("style")
    style.textContent =
      "@keyframes long-exit { to { outline-color: red } } [data-ending-style] [data-long-exit] { animation: long-exit 300ms }"
    document.head.append(style)
    const child = document.createElement("span")
    child.dataset.longExit = ""
    content.append(child)
    const overlay = document.querySelector(".cn-alert-dialog-overlay")!
    const opacities: number[] = []
    content
      .querySelector<HTMLButtonElement>("[data-slot=alert-dialog-close]")!
      .click()
    while (overlay.isConnected) {
      opacities.push(Number(getComputedStyle(overlay).opacity))
      await new Promise(requestAnimationFrame)
    }
    style.remove()
    return opacities
  })

  const faded = samples.findIndex((opacity) => opacity < 0.1)
  expect(faded).toBeGreaterThan(-1)
  expect(Math.max(...samples.slice(faded))).toBeLessThan(0.1)
})

test("sonner follows the selected style, app font and color mode", async ({
  page
}) => {
  const preview = await example(page, "sonner")
  await preview.getByRole("button", { name: "Show Toast" }).click()
  const toast = page.locator("[data-sonner-toast]")
  await expect(toast).toHaveCount(1)
  // Hovering keeps the toast open.
  await toast.hover()
  // Sonner's own unlayered CSS must not override the selected style.
  const radius = await page.evaluate(() => {
    const root = document.documentElement
    for (const name of [...root.classList])
      if (name.startsWith("style-")) root.classList.remove(name)
    root.classList.add("style-mira", "dark")
    const probe = document.createElement("div")
    probe.className = "rounded-md"
    document.body.append(probe)
    const value = getComputedStyle(probe).borderTopLeftRadius
    probe.remove()
    return value
  })
  await expect(toast).toHaveCSS("border-top-left-radius", radius)
  await expect(toast).toHaveCSS(
    "font-family",
    await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  )
  await expect(page.locator("[data-sonner-toaster]").first()).toHaveAttribute(
    "data-sonner-theme",
    "dark"
  )
})

test("code block wraps and copies its code", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const code = await example(page, "code-block")
  const content = code.locator('[data-slot="code-block-content"]')
  const overflows = () =>
    content.evaluate((element) => element.scrollWidth > element.clientWidth)
  await expect.poll(overflows).toBe(true)
  await code.getByRole("button", { name: "Wrap lines" }).click()
  await expect.poll(overflows).toBe(false)
  await code.getByRole("button", { name: "Copy code" }).click()
  await expect(code.getByRole("button", { name: "Copied" })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "return result.toUIMessageStreamResponse()"
  )
})

test("questionnaire validates and preserves answers across steps", async ({
  page
}) => {
  const form = await example(page, "questionnaire")
  const next = form.getByRole("button", { name: "Next", exact: true })
  await next.click()
  await expect(form.getByRole("alert")).toContainText("Please answer")
  await form.getByRole("radio", { name: /Tool call timeline/ }).check()
  await next.click()
  const progress = form.getByRole("checkbox", { name: "Progress", exact: true })
  await progress.check()
  await next.click()
  await expect(progress).toBeHidden()
  await form.getByRole("button", { name: "Previous" }).click()
  await expect(progress).toBeChecked()
})
