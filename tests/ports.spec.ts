import { expect, test, type Locator, type Page } from "@playwright/test"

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

test("signature pad draws, undoes, submits and resets a signature", async ({
  page
}) => {
  const draw = async (ink: Locator, x: number, y: number) => {
    await ink.scrollIntoViewIfNeeded()
    const box = (await ink.boundingBox())!
    await page.mouse.move(box.x + box.width * x, box.y + box.height * y)
    await page.mouse.down()
    await page.mouse.move(
      box.x + box.width * (x + 0.3),
      box.y + box.height * (y + 0.2),
      { steps: 8 }
    )
    await page.mouse.up()
  }

  const undo = await example(page, "signature-pad", "signature-pad-undo")
  const ink = undo.getByRole("img")
  const path = ink.locator("path")
  await draw(ink, 0.25, 0.5)
  // The value uses the 400 by 160 drawing, whatever size the pad has on screen.
  await expect(path).toHaveAttribute(
    "d",
    /^M(99|100)(\.\d)? (79|80)(\.\d)?Q[^M]+$/
  )
  const first = (await path.getAttribute("d"))!
  await draw(ink, 0.5, 0.2)
  await expect(path).toHaveAttribute("d", /^M[^M]+M[^M]+$/)
  await undo.getByRole("button", { name: "Undo" }).click()
  await expect(path).toHaveAttribute("d", first)
  await undo.getByRole("button", { name: "Clear" }).click()
  await expect(ink).toHaveAccessibleName("Not signed")

  const form = page.locator(
    'astro-island[props*="examples/signature-pad-form"]'
  )
  await form.scrollIntoViewIfNeeded()
  await expect(form).not.toHaveAttribute("ssr", "")
  const input = form.locator('input[name="signature"]')
  const submit = form.getByRole("button", { name: "Sign agreement" })
  await form.getByLabel("Full name").fill("Ada Lovelace")
  await submit.click()
  await expect(input).toBeFocused()
  await page.keyboard.type("x")
  await expect(input).toHaveValue("")
  await draw(form.getByRole("img"), 0.25, 0.5)
  await expect(input).toHaveValue(/^M/)
  await submit.click()
  await expect(form.getByRole("status")).toHaveText("Signed by Ada Lovelace.")
  await form.getByRole("button", { name: "Reset" }).click()
  await expect(form.getByRole("img")).toHaveAccessibleName("Not signed")
  await expect(input).toHaveValue("")
})
