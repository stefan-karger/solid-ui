import { expect, test } from "@playwright/test"

test("Create edits the preview in place and shuffles around locks", async ({
  page
}) => {
  await page.goto("/create/?preset=b2Whd5Ob2")
  const frame = page.frameLocator('iframe[title="Preset preview"]')
  const root = frame.locator("html")
  await expect(root).toHaveClass(/style-sera/)
  const notes = frame.getByRole("textbox", { name: "Notes", exact: true })
  // A card hydrates once it scrolls into view.
  await notes.scrollIntoViewIfNeeded()
  await expect(
    notes.locator("xpath=ancestor::astro-island")
  ).not.toHaveAttribute("ssr", "")
  await notes.fill("Keep this after editing")
  const value = (picker: string) =>
    page.locator(`[data-create-picker="${picker}"] [data-create-value]`)
  const foreground = () =>
    root.evaluate((node) =>
      getComputedStyle(node).getPropertyValue("--foreground")
    )
  const original = await foreground()

  await page.getByRole("button", { name: "Lock Theme", exact: true }).click()
  // The trigger's name is its visible label and value, as in "Base Color Neutral".
  await page.getByRole("button", { name: /^Base Color / }).click()
  const stone = page.getByRole("menuitemradio", { name: "Stone", exact: true })
  // Hovering previews a color without choosing it.
  const opened = page.url()
  await stone.hover()
  await expect.poll(foreground).not.toBe(original)
  expect(page.url()).toBe(opened)
  await stone.click()
  await page.keyboard.press("Escape")
  await expect(value("Base Color")).toHaveText("Stone")
  await expect(value("Chart Color")).toHaveText("Stone")
  await expect(value("Theme")).toHaveText("Cyan")

  // Cards that hydrate after the switch show the chosen library too.
  await page.getByRole("button", { name: /^Icon Library / }).click()
  await page.getByRole("menuitemradio", { name: "Solar", exact: true }).click()
  await page.keyboard.press("Escape")
  await expect(value("Icon Library")).toHaveText("Solar")
  const options = frame.getByRole("button", { name: "Account options" })
  await options.scrollIntoViewIfNeeded()
  await expect(options.locator("svg.solar")).toBeVisible()

  const edited = page.url()
  await page.getByRole("button", { name: "Shuffle", exact: true }).click()
  await expect.poll(() => page.url()).not.toBe(edited)
  await expect(value("Theme")).toHaveText("Cyan")
  await expect(notes).toHaveValue("Keep this after editing")
})

test("Create opens and copies a preset code", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/create/")
  await expect(page.locator("[data-create-ready]")).toBeVisible()
  await page.getByRole("button", { name: "Open Preset", exact: true }).click()
  const dialog = page.getByRole("dialog", { name: "Open Preset" })
  const input = dialog.getByRole("textbox", { name: "Preset code" })
  await input.fill("a0")
  await expect(
    dialog.getByRole("button", { name: "Open", exact: true })
  ).toBeDisabled()
  await input.fill("--preset b2Whd5Ob2")
  await input.press("Enter")
  await expect(page).toHaveURL(/preset=b2Whd5Ob2$/)
  await expect(
    page.frameLocator('iframe[title="Preset preview"]').locator("html")
  ).toHaveClass(/style-sera/)
  await page.getByRole("button", { name: "Copy preset" }).click()
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe("--preset b2Whd5Ob2")
})

test("a preset link themes the cards and top-layer menus", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/preview?preset=b8OmeHVSIb")
  await expect(page.locator("#preset-notice")).toBeHidden()
  await expect(
    page.locator('[data-preset-card] [data-slot="card-title"]').first()
  ).toHaveCSS("font-family", /Instrument Serif/)
  const options = page.getByRole("button", { name: "Account options" })
  await options.scrollIntoViewIfNeeded()
  await expect(
    options.locator("xpath=ancestor::astro-island")
  ).not.toHaveAttribute("ssr", "")
  await options.click()
  // This preset inverts its menus, so they open dark on the light page.
  await expect(page.locator("body")).toHaveCSS("background-color", /^oklch\(1 /)
  await expect(page.getByRole("menu")).toHaveCSS(
    "background-color",
    /^oklch\(0\.[12]/
  )

  await page.goto("/preview?preset=a0")
  await expect(page.locator("#preset-notice")).toBeVisible()
})

test("the site starts light whatever the system mode, and its toggle updates an embedded preset preview", async ({
  page
}) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/docs/")
  const toggle = page.getByRole("button", { name: "Toggle theme" })
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "light")
  await expect(toggle).toHaveAttribute("aria-pressed", "false")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-pressed", "true")

  await page.evaluate(() => {
    const iframe = document.createElement("iframe")
    iframe.title = "Preset preview"
    iframe.src = "/preview?preset=b2Whd5Ob2"
    document.body.append(iframe)
  })
  const root = page
    .frameLocator('iframe[title="Preset preview"]')
    .locator("html")
  await expect(root).toHaveAttribute("data-color-mode", "dark")
  await expect(root).toHaveClass(/style-sera/)
  await toggle.click()
  await expect(root).toHaveAttribute("data-color-mode", "light")
  await expect(root).toHaveClass("style-sera")
})
