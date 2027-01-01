import { expect, test, type Locator, type Page } from "@playwright/test"

import { styles } from "../packages/registry/src/styles"
import { switchAppearance } from "./appearance"

// What the registry components add to UI SDK, which tests its own keyboard,
// focus and state handling.

async function example(page: Page, slug: string, name = "") {
  await page.goto(`/docs/components/${slug}/`)
  return shown(page, name || slug)
}

// Another example on the page that is open.
async function shown(page: Page, name: string) {
  const island = page
    .locator(
      `article [data-slot="component-preview"] astro-island[props*="${name}"]`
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
  await switchAppearance(page, "mira", "dark")
  const radius = await page.evaluate(() => {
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

test("input group addon focuses its control but leaves an open menu alone", async ({
  page
}) => {
  await page.goto("/docs/ai-elements/model-selector/")
  const demo = await shown(page, "model-selector-demo")
  await demo.getByRole("button", { name: /^Model:/ }).click()
  const menu = page.getByRole("menu")
  await menu.getByText("OpenAI", { exact: true }).click()
  await expect(menu).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(menu).toBeHidden()
  // The gap between the Attach button and the model menu.
  const attach = (await demo
    .getByRole("button", { name: "Attach" })
    .boundingBox())!
  await page.mouse.click(
    attach.x + attach.width + 20,
    attach.y + attach.height / 2
  )
  await expect(demo.getByRole("textbox")).toBeFocused()

  // The whole group can sit in a popover itself.
  const command = await example(page, "command", "command-basic")
  await command.getByRole("button").first().click()
  const dialog = page.getByRole("dialog")
  await dialog.locator('[data-slot="input-group-addon"]').click()
  await expect(dialog.getByRole("combobox")).toBeFocused()
})

test("signature pad draws, undoes and exports a signature", async ({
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
  const both = (await path.getAttribute("d"))!
  await undo.getByRole("button", { name: "Undo" }).click()
  await expect(path).toHaveAttribute("d", first)
  await page.keyboard.press("ControlOrMeta+Shift+Z")
  await expect(path).toHaveAttribute("d", both)
  await undo.getByRole("button", { name: "Clear" }).click()
  await expect(ink).toHaveAccessibleName("Not signed")

  // A pen draws while a palm rests on the pad.
  await ink.evaluate((svg) => {
    const box = svg.getBoundingClientRect()
    svg.setPointerCapture = () => {}
    const send = (type: string, pointerType: string, x: number) =>
      svg.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: pointerType === "pen" ? 12 : 11,
          pointerType,
          clientX: box.x + box.width * x,
          clientY: box.y + box.height / 2
        })
      )
    send("pointerdown", "touch", 0.75)
    send("pointerdown", "pen", 0.25)
    send("pointerup", "pen", 0.5)
    send("pointerup", "touch", 0.75)
  })
  await expect(path).toHaveAttribute("d", /^M(99|100)[^M]+$/)

  const exported = page.locator(
    'astro-island[props*="examples/signature-pad-export"]'
  )
  await exported.scrollIntoViewIfNeeded()
  await expect(exported).not.toHaveAttribute("ssr", "")
  await draw(exported.getByRole("img"), 0.25, 0.5)
  for (const [name, file] of [
    ["PNG", "signature.png"],
    ["JPEG", "signature.jpg"]
  ] as const) {
    const download = page.waitForEvent("download")
    await exported.getByRole("button", { name }).click()
    expect((await download).suggestedFilename()).toBe(file)
  }
})

test("number field keeps its colors with a button at its bound", async ({
  page
}) => {
  const demo = await example(page, "number-field", "number-field-demo")
  const decrease = demo.getByRole("button", { name: "Decrease" })
  await decrease.click()
  await expect(demo.getByLabel("Guests")).toHaveValue("1")
  await expect(decrease).toBeDisabled()
  // Themes dim an input group that contains a natively disabled control.
  await expect(demo.locator('[data-slot="number-input-group"]')).toHaveCSS(
    "opacity",
    "1"
  )
})

test("file upload lists and removes the chosen files", async ({ page }) => {
  const demo = await example(page, "file-upload", "file-upload-demo")
  const file = (name: string) => ({
    name,
    mimeType: "application/pdf",
    buffer: Buffer.from("pdf")
  })
  const items = demo.getByRole("listitem")
  const picker = page.waitForEvent("filechooser")
  await demo.getByRole("button", { name: "Browse Files" }).click()
  await (await picker).setFiles([file("bill.pdf"), file("old.pdf")])
  await expect(items).toHaveCount(2)
  await demo.getByRole("button", { name: "Remove old.pdf" }).click()
  await expect(items).toHaveText([/bill.pdf/])
})

test("stepper moves focus when Next disappears with its panel", async ({
  page
}) => {
  const preview = await example(page, "stepper", "stepper-vertical")
  await preview.getByRole("button", { name: "Next" }).click()
  await expect(
    preview.getByRole("group", { name: "Connect a repository" })
  ).toBeFocused()
})

test("rating fills its icons up to the score in both directions", async ({
  page
}) => {
  const preview = await example(page, "rating", "rating-read-only")
  const fills = preview.locator('[data-slot="rating-item"] > span')
  await expect(fills.nth(3)).toHaveCSS("clip-path", "inset(0px 0% 0px 0px)")
  await expect(fills.nth(4)).toHaveCSS(
    "clip-path",
    /^inset\(0px 80% 0px 0px\)$/
  )
  await page.evaluate(() => (document.documentElement.dir = "rtl"))
  await expect(fills.nth(4)).toHaveCSS(
    "clip-path",
    /^inset\(0px 0px 0px 80%\)$/
  )
})

test("time picker takes a time from its columns and the keyboard", async ({
  page
}) => {
  const preview = await example(page, "time-picker", "time-picker-range")
  await preview.getByRole("button", { name: "Choose time" }).click()
  await expect(preview.getByRole("option", { name: "8" })).toBeDisabled()
  await preview.getByRole("option", { name: "9" }).click()
  await preview.getByRole("option", { name: "45" }).click()
  await preview.getByRole("option", { name: "PM" }).click()
  const hour = preview.getByRole("spinbutton", { name: "hour" })
  const minute = preview.getByRole("spinbutton", { name: "minute" })
  await expect(hour).toHaveValue("05")
  await expect(minute).toHaveValue("30")

  await page.keyboard.press("Escape")
  await hour.click()
  await page.keyboard.type("0215")
  await expect(hour).toHaveValue("02")
  await expect(minute).toHaveValue("15")

  const visit = await shown(page, "time-picker-blocked")
  const visitHour = visit.getByRole("spinbutton", { name: "hour" })
  const problem = () =>
    visitHour.evaluate((input: HTMLInputElement) => input.validationMessage)
  await visitHour.click()
  await page.keyboard.type("0930A")
  await expect.poll(problem).toBe("This visit is already booked.")
  await visitHour.click()
  await page.keyboard.press("Backspace")
  await page.keyboard.type("11")
  await expect.poll(problem).toBe("")
})

test("sortable moves an item with its handle, by keyboard and pointer", async ({
  page
}) => {
  const preview = await example(page, "sortable", "sortable-demo")
  const titles = preview.locator('[data-slot="item-title"]')
  const outline = preview.getByRole("button", {
    name: "Move Write the outline"
  })
  await outline.focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Space")
  await expect(titles).toHaveText([
    "Draft the article",
    "Write the outline",
    "Ask for a review"
  ])
  await expect(outline).toBeFocused()

  await outline.dragTo(preview.getByRole("listitem").last(), {
    targetPosition: { x: 20, y: 55 },
    steps: 5
  })
  await expect(titles).toHaveText([
    "Draft the article",
    "Ask for a review",
    "Write the outline"
  ])
})

test("kanban moves cards between columns up to a column's limit", async ({
  page
}) => {
  const preview = await example(page, "kanban", "kanban-limit")
  const ada = preview.getByRole("button", { name: "Ada" })
  const desk = preview.getByRole("list", { name: "At the desk" })
  await ada.dragTo(desk, { steps: 5 })
  await expect(desk.getByRole("listitem")).toHaveCount(2)

  await preview.getByRole("button", { name: "Grace" }).focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Space")
  await expect(desk.getByRole("listitem")).toHaveCount(2)

  await ada.focus()
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("Space")
  await expect(desk.getByRole("listitem")).toHaveText(["Linus"])
  await expect(ada).toBeFocused()
})

test("sortable tree moves an item only where it's accepted", async ({
  page
}) => {
  const preview = await example(page, "sortable-tree", "sortable-tree-files")
  const budget = preview.getByRole("treeitem", { name: "budget.csv" })
  await expect(budget).toHaveAttribute("aria-level", "1")
  await budget.focus()

  // A file takes no items, so it stays at the top level.
  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Space")
  await expect(budget).toHaveAttribute("aria-level", "1")

  await page.keyboard.press("Space")
  await page.keyboard.press("ArrowUp")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Space")
  await expect(budget).toHaveAttribute("aria-level", "2")
  await expect(
    preview.getByRole("treeitem", { name: "Archive" })
  ).toHaveAttribute("aria-expanded", "true")
  await expect(budget).toBeFocused()
})

test("tree turns, spins and lines up its indicators and checkboxes", async ({
  page
}) => {
  const lazy = await example(page, "tree", "tree-lazy")
  const users = lazy.getByRole("treeitem", { name: "users" })
  const icons = users
    .locator('[data-slot="tree-indicator"]')
    .first()
    .locator("svg")
  await expect(icons.first()).toHaveCSS("rotate", "none")
  await users.getByText("users", { exact: true }).click()
  await expect(icons.last()).toBeVisible()
  await expect(icons.first()).toBeHidden()
  const id = users.getByRole("treeitem", { name: "id" })
  await expect(id).toBeVisible()
  await expect(icons.first()).toBeVisible()
  await expect(icons.first()).toHaveCSS("rotate", "90deg")
  await lazy.evaluate((island) =>
    island.closest("[dir]")?.setAttribute("dir", "rtl")
  )
  await expect(icons.first()).toHaveCSS("rotate", "-90deg")
  await expect(icons.first()).toHaveCSS("scale", "-1 1")
  await expect(id.locator('[data-slot="tree-indicator"]')).toHaveCSS(
    "visibility",
    "hidden"
  )

  const checks = page.locator(
    'article [data-slot="component-preview"] astro-island[props*="tree-checkboxes"]'
  )
  await checks.scrollIntoViewIfNeeded()
  await expect(checks).not.toHaveAttribute("ssr", "")
  const projects = checks.getByRole("treeitem", {
    name: "Projects",
    exact: true
  })
  const box = projects.locator('[data-slot="tree-checkbox"]').first()
  await expect(projects).toHaveAttribute("aria-checked", "mixed")
  await expect(box.locator("svg").last()).toBeVisible()
  await box.click()
  await expect(projects).toHaveAttribute("aria-checked", "true")
  await expect(box.locator("svg").first()).toBeVisible()
  await expect(box.locator("svg").last()).toBeHidden()
})

test("autocomplete fills in a suggestion and keeps any other text", async ({
  page
}) => {
  const preview = await example(page, "autocomplete", "autocomplete-demo")
  const input = preview.getByRole("combobox", { name: "Job title" })
  await input.pressSequentially("prod")
  await expect(page.getByRole("option")).toHaveText([
    "Product Designer",
    "Product Manager"
  ])
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(input).toHaveValue("Product Designer")
  await expect(page.getByRole("option")).toHaveCount(0)

  await input.fill("Chief of Staff")
  await page.keyboard.press("Escape")
  await expect(input).toHaveValue("Chief of Staff")
})

test("combobox popup searches right away and leaves the focus where you click", async ({
  page
}) => {
  const preview = await example(page, "combobox", "combobox-popup")
  const trigger = preview.getByRole("button", { name: "Country" })
  await trigger.click()
  await page.keyboard.type("germ")
  await expect(page.getByRole("option")).toHaveText(["Germany"])
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()

  await trigger.click()
  await expect(page.getByRole("option").first()).toBeVisible()
  const other = page.getByRole("combobox", { name: "Timezone" }).last()
  await other.click()
  await expect(trigger).toHaveAttribute("aria-expanded", "false")
  await expect(other).toBeFocused()
})

test("a select finds and shows items by their text", async ({ page }) => {
  const preview = await example(page, "select", "select-search")
  const trigger = preview.getByRole("combobox", {
    name: "Language",
    exact: true
  })
  await trigger.click()
  await page.keyboard.type("ger")
  await expect(page.getByRole("option")).toHaveText(["German"])
  await page.keyboard.press("Enter")
  await expect(trigger).toHaveText("German")
})

test("an invalid select shows its focus in every style", async ({ page }) => {
  await page.goto("/docs/components/select/")
  const trigger = page.locator('[data-slot="select-trigger"][aria-invalid]')
  // Sera changes its border, the other styles their ring.
  const look = () =>
    trigger.evaluate((element) => {
      element.style.transition = "none"
      const { borderColor, boxShadow } = getComputedStyle(element)
      return `${borderColor} ${boxShadow}`
    })

  for (const style of styles)
    for (const mode of ["light", "dark"] as const) {
      await switchAppearance(page, style, mode)
      await trigger.blur()
      const atRest = await look()
      await trigger.focus()
      expect(await look(), `${style} ${mode}`).not.toBe(atRest)
    }
})

test("forced colors outline the focused control and the highlighted item", async ({
  page
}) => {
  await page.emulateMedia({ forcedColors: "active" })
  const select = await example(page, "select")
  const trigger = select.locator('[data-slot="select-trigger"]')
  await expect(trigger).toHaveCSS("outline-style", "none")
  await trigger.press("Enter")
  await page.keyboard.press("ArrowDown")
  const color = (item: Locator) =>
    item.first().evaluate((element) => getComputedStyle(element).outlineColor)
  const items = page.getByRole("option")
  expect(await color(items.and(page.locator("[data-highlighted]")))).not.toBe(
    await color(items.and(page.locator(":not([data-highlighted])")))
  )
  await page.keyboard.press("Escape")
  await expect(trigger).toHaveCSS("outline-style", "solid")

  // The focused button of a choice is invisible, so the choice shows it.
  const form = await example(page, "questionnaire")
  const choice = form.locator('[data-slot="questionnaire-choice"]').first()
  await choice.getByRole("radio").focus()
  await expect(choice).toHaveCSS("outline-style", "solid")
})

test("forced colors mark what is chosen", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" })
  const background = (element: Locator) =>
    element.first().evaluate((node) => getComputedStyle(node).backgroundColor)

  const calendar = await example(page, "calendar")
  const day = calendar.locator('[data-slot="calendar-day"]')
  expect(await background(day.and(page.locator("[data-selected]")))).not.toBe(
    await background(day.and(page.locator(":not([data-selected])")))
  )

  const radios = await example(page, "radio-group")
  const radio = radios.getByRole("radio", { checked: true })
  expect(
    await background(radio.locator('[data-slot="radio-indicator"] > span'))
  ).not.toBe(await background(radio))

  const pagination = await example(page, "pagination")
  const link = pagination.locator('[data-slot="pagination-link"]')
  expect(await background(link.and(page.locator("[aria-current]")))).not.toBe(
    await background(link.and(page.locator(":not([aria-current])")))
  )
})

test("phone input formats a number and follows its country", async ({
  page
}) => {
  const preview = await example(page, "phone-input", "phone-input-demo")
  const number = preview.getByLabel("Phone", { exact: true })
  const country = preview.getByRole("combobox", { name: /^Country: / })
  const saved = preview.locator('[data-slot="field-description"]')

  // The bracket and dash of the format don't stop deleting.
  await number.click()
  await page.keyboard.press("End")
  for (let i = 0; i < 14; i++) await page.keyboard.press("Backspace")
  await expect(number).toHaveValue("")
  await page.keyboard.type("4155550132x")
  await expect(number).toHaveValue("(415) 555-0132")

  // Typing in the middle keeps the caret there.
  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("Backspace")
  await page.keyboard.type("9")
  await expect(saved).toHaveText("Saved as +14155950132")

  await number.fill("+49 1512 3456789")
  await expect(country).toHaveAccessibleName("Country: Germany")
  await country.click()
  await page.keyboard.type("+43")
  await expect(page.getByRole("option")).toContainText("Austria+43")
  await page.keyboard.press("Enter")
  await expect(number).toBeFocused()
  await expect(saved).toHaveText("Saved as +4315123456789")

  // The search is emptied once the list has closed.
  const list = page.getByRole("listbox")
  await expect(list).toBeHidden()
  await country.click()
  await list.hover()
  await page.mouse.wheel(0, 400)
  await expect
    .poll(() => list.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0)
})

test("token input menu lists groups from data and inserts the choice as text", async ({
  page
}) => {
  const preview = await example(page, "token-input", "token-input-text")
  const field = preview.getByRole("textbox")
  const menu = page.getByRole("listbox")

  await field.click()
  await page.keyboard.type("Fix #")
  await expect(menu.getByRole("group", { name: "Priority" })).toBeVisible()
  await page.keyboard.type("urg")
  await expect(menu.getByRole("option")).toHaveText(["urgent"])
  await page.keyboard.press("Enter")
  await expect(preview.getByText("Text: Fix #urgent")).toBeVisible()
  await expect(field.locator('[data-slot="token-input-token"]')).toHaveCount(0)
  await expect(menu).toBeHidden()
})

test("token input in an input group takes mentions and focus from its addon", async ({
  page
}) => {
  const preview = await example(page, "token-input", "token-input-group")
  const editor = preview.getByRole("textbox", { name: "Reply" })
  const token = editor.locator('[data-slot="token-input-token"]')
  const send = preview.getByRole("button", { name: "Send" })

  const box = (await send.boundingBox())!
  await page.mouse.click(box.x - 20, box.y + box.height / 2)
  await expect(editor).toBeFocused()

  await preview.getByRole("button", { name: "Mention someone" }).click()
  await page.keyboard.type("gra")
  await page.keyboard.press("Enter")
  await expect(token).toHaveText("Grace Hopper")
  await expect(send).toBeEnabled()
  await page.keyboard.press("Enter")
  await expect(token).toHaveCount(0)
  await expect(send).toBeDisabled()
})

test("event calendar moves events across weeks, by pointer and keyboard", async ({
  page
}) => {
  const preview = await example(page, "event-calendar", "event-calendar-demo")
  const event = (name: string) =>
    preview.getByRole("button", { name: new RegExp(`^${name}, `) })
  const drag = async (from: Locator, x: number, y: number) => {
    const box = (await from.boundingBox())!
    const [startX, startY] = [box.x + 20, box.y + 8]
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + x, startY + y, { steps: 8 })
    await page.mouse.up()
  }

  // An hour is 4rem high.
  await drag(event("Design review"), 0, 64)
  await expect(event("Design review")).toHaveAccessibleName(
    "Design review, Wednesday, December 9, 2026, 11:00 AM – 12:30 PM"
  )

  await preview.getByRole("button", { name: "Month", exact: true }).click()
  const week = preview.locator('[data-slot="event-calendar-days"]').first()
  const { width } = (await week.boundingBox())!
  // From Thursday to Saturday, so most of it is in the next week.
  await drag(event("Conference").first(), (width / 7) * 2, 0)
  await expect(event("Conference")).toHaveCount(2)
  await expect(event("Conference").first()).toHaveAccessibleName(
    "Conference, Dec 12 – 16, 2026"
  )

  await event("Conference").first().focus()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Shift+ArrowRight")
  await expect(event("Conference").first()).toHaveAccessibleName(
    "Conference, Dec 19 – 24, 2026"
  )
  await expect(event("Conference").first()).toBeFocused()

  // A click on a day makes an event, but one on the list of the others doesn't.
  await preview.getByRole("button", { name: /^\+1 more/ }).click()
  const more = page.getByRole("dialog")
  await expect(more).toContainText("Call with Lisbon")
  await more.getByText("Wednesday, December 9, 2026").click()
  await expect(event("New event")).toHaveCount(0)
})

test("event calendar refuses overlaps, and a held finger moves an event", async ({
  browser
}) => {
  const context = await browser.newContext({ hasTouch: true })
  const page = await context.newPage()
  const preview = await example(page, "event-calendar", "event-calendar-rules")
  const event = preview.getByRole("button", { name: /^Interview, / })
  const touch = await context.newCDPSession(page)
  const move = async (x: number, y: number) => {
    await event.scrollIntoViewIfNeeded()
    const box = (await event.boundingBox())!
    const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    const send = (type: "touchStart" | "touchMove", step = 0) =>
      touch.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: [
          { x: from.x + (x * step) / 8, y: from.y + (y * step) / 8 }
        ]
      })
    await send("touchStart")
    await expect(event).toHaveAttribute("data-action", "move")
    for (let step = 1; step <= 8; step++) await send("touchMove", step)
  }
  const drop = () =>
    touch.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: []
    })
  const { width } = (await event.boundingBox())!

  // The workshop of the next day starts at 10, half an hour before this ends.
  await move(width, 0)
  await expect(event).toHaveAttribute("data-refused", "")
  await drop()
  await expect(event).toHaveAccessibleName(/, December 15, 2026, 9:00 AM/)

  // Its element is another one on another day, and the drag goes on.
  await move(-width, 64)
  await drop()
  await expect(event).toHaveAccessibleName(/, December 14, 2026, 10:00 AM/)
  await context.close()
})

test("event calendar keeps events in the days and hours that show", async ({
  page
}) => {
  const preview = await example(
    page,
    "event-calendar",
    "event-calendar-work-week"
  )
  const event = (name: string) =>
    preview.getByRole("button", { name: new RegExp(`^${name}, `) })

  // Half an hour is 2rem high, and the day starts at 8.
  const checkup = (await event("Checkup").boundingBox())!
  await page.mouse.click(checkup.x + 20, checkup.y - 48)
  await expect(event("Appointment")).toHaveAccessibleName(
    "Appointment, Monday, December 14, 2026, 8:00 AM – 8:30 AM"
  )
  await event("Appointment").focus()
  // It stops when nothing of it would show.
  for (let press = 0; press < 3; press++) await page.keyboard.press("ArrowUp")
  await expect(event("Appointment")).toHaveAccessibleName(
    "Appointment, Monday, December 14, 2026, 7:45 AM – 8:15 AM"
  )

  // The weekend doesn't show, so Monday comes after Friday.
  await event("Surgery").focus()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowRight")
  await expect(event("Surgery")).toHaveAccessibleName(
    "Surgery, Monday, December 21, 2026, 1:00 PM – 4:00 PM"
  )
  await expect(event("Surgery")).toBeFocused()
  // Its end stays at the hours that show, and the day ends at 6.
  for (let press = 0; press < 10; press++)
    await page.keyboard.press("Shift+ArrowDown")
  await expect(event("Surgery")).toHaveAccessibleName(
    "Surgery, Monday, December 21, 2026, 1:00 PM – 6:00 PM"
  )
})

test("event calendar changes one occurrence of an event", async ({ page }) => {
  const preview = await example(
    page,
    "event-calendar",
    "event-calendar-recurring"
  )
  const planning = (day: string) =>
    preview.getByRole("button", { name: `Planning, Monday, ${day}, ` })
  await expect(planning("December 21, 2026")).toHaveCount(0)
  await planning("December 7, 2026").press("ArrowRight")
  const moved = preview.getByRole("button", {
    name: "Planning, Tuesday, December 8, 2026, 9:00 AM – 10:00 AM"
  })
  await expect(moved).toBeFocused()
  await expect(planning("December 7, 2026")).toHaveCount(0)
  await planning("December 14, 2026").press("Delete")
  await expect(planning("December 14, 2026")).toHaveCount(0)
  // Without the one that moved, its event doesn't show there again.
  await moved.press("Delete")
  await expect(moved).toHaveCount(0)
  await expect(planning("December 7, 2026")).toHaveCount(0)
  await expect(planning("December 28, 2026")).toBeVisible()

  await preview.getByRole("button", { name: "Next" }).click()
  await expect(planning("January 4, 2027")).toBeVisible()
  await expect(
    preview.getByRole("button", { name: "Demo day, Jan 28, 2027" })
  ).toBeVisible()
})

test("event calendar moves events between resources", async ({ page }) => {
  const preview = await example(
    page,
    "event-calendar",
    "event-calendar-resources"
  )
  const event = (name: string) =>
    preview.getByRole("button", { name: new RegExp(`^${name}, `) })
  const drag = async (name: string, columns: number, y: number) => {
    const box = (await event(name).boundingBox())!
    const from = { x: box.x + box.width / 2, y: box.y + 12 }
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(from.x + box.width * columns, from.y + y, {
      steps: 6
    })
    await page.mouse.up()
  }

  // An hour is 4rem high.
  await drag("Interview", 2, 64)
  await expect(event("Interview")).toHaveAccessibleName(
    "Interview, Studio, Tuesday, December 15, 2026, 10:00 AM – 11:00 AM"
  )
  await event("Interview").press("ArrowLeft")
  await expect(event("Interview")).toHaveAccessibleName(/^Interview, Library, /)
  await expect(event("Interview")).toBeFocused()

  // An event of three days keeps them and only changes its room.
  await drag("Closed for painting", -2, 0)
  await expect(event("Closed for painting")).toHaveAccessibleName(
    /^Closed for painting, Garden room, Dec 14 – 16, 2026$/
  )
  // There is no room before the first, and nothing above or below.
  await event("Closed for painting").press("ArrowLeft")
  await event("Closed for painting").press("ArrowDown")
  await expect(event("Closed for painting")).toHaveAccessibleName(/Garden room/)

  const box = (await event("Workshop").boundingBox())!
  await page.mouse.click(box.x - 20, box.y + 40)
  await expect(event("Booking")).toHaveAccessibleName(
    /^Booking, Garden room, Tuesday, December 15, 2026, 10:00 AM/
  )
})

test("event calendar shows and changes instants in a time zone", async ({
  page
}) => {
  const preview = await example(
    page,
    "event-calendar",
    "event-calendar-time-zone"
  )
  const planning = preview.getByRole("button", { name: /^Team planning, / })
  const zone = preview.getByRole("combobox", { name: "Time zone" })
  await expect(planning).toHaveAccessibleName(
    "Team planning, Tuesday, December 15, 2026, 2:00 PM – 3:00 PM"
  )
  await zone.selectOption("Asia/Tokyo")
  await expect(planning).toHaveAccessibleName(/, 10:00 PM – 11:00 PM$/)
  await planning.press("ArrowDown")
  await expect(planning).toHaveAccessibleName(/, 10:15 PM – 11:15 PM$/)
  await zone.selectOption("America/New_York")
  await expect(planning).toHaveAccessibleName(/, 8:15 AM – 9:15 AM$/)

  // Another zone keeps the days that show.
  await preview.getByRole("button", { name: "Next" }).click()
  await zone.selectOption("Europe/Berlin")
  await expect(preview.getByRole("heading")).toHaveText("Dec 20 – 26, 2026")
})

test("event calendar loads the events of the days that show", async ({
  page
}) => {
  const preview = await example(
    page,
    "event-calendar",
    "event-calendar-loading"
  )
  // A shift every third day, from the first day of the range.
  const shift = (day: string) =>
    preview.getByRole("button", { name: `Shift, ${day}, ` })
  await expect(shift("Sunday, November 29, 2026")).toBeVisible()
  await preview.getByRole("button", { name: "Agenda" }).click()
  await expect(shift("Tuesday, December 1, 2026")).toBeVisible()
  await expect(shift("Thursday, December 31, 2026")).toHaveCount(1)

  const next = preview.getByRole("button", { name: "Next" })
  await next.click()
  await next.click()
  await expect(shift("Monday, February 1, 2027")).toBeVisible()
  await expect(shift("Friday, January 1, 2027")).toHaveCount(0)
})

test("gantt moves tasks with their parent, by pointer and keyboard", async ({
  page
}) => {
  const preview = await example(page, "gantt", "gantt-demo")
  const plan = preview.getByRole("treegrid")
  const bar = (name: string) =>
    plan.getByRole("button", { name: new RegExp(`^${name}, `) })

  // A day is 0.75rem wide.
  await bar("API").scrollIntoViewIfNeeded()
  const box = (await bar("API").boundingBox())!
  const [x, y] = [box.x + box.width - 30, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 24, y, { steps: 6 })
  await page.mouse.up()
  await expect(bar("API")).toHaveAccessibleName(/^API, Dec 12, 2026 – Jan 6/)
  await expect(
    plan.getByRole("gridcell", { name: /^Build, Dec 12, 2026/ })
  ).toBeVisible()

  // From the cell of a bar, Enter goes into the bar and Escape back out.
  await page.keyboard.press("Escape")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Shift+ArrowRight")
  await expect(bar("App")).toHaveAccessibleName(/^App, Dec 22, 2026 – Jan 24/)
  await expect(bar("App")).toBeFocused()

  // Another scale keeps the place in the plan.
  const isShown = () => expect(bar("App")).toBeInViewport()
  await preview.getByRole("button", { name: "Month", exact: true }).click()
  await isShown()
  await preview.getByRole("button", { name: "Day", exact: true }).click()
  await isShown()
})

test("gantt names the dates in view and shows those of a dragged bar", async ({
  page
}) => {
  // Today is in the plan, so there's room to go on and back.
  await page.clock.setFixedTime("2026-12-29T12:00:00")
  const preview = await example(page, "gantt", "gantt-demo")
  const title = preview.getByRole("heading")
  await preview.getByRole("button", { name: "Today" }).click()
  const now = (await title.textContent())!
  expect(now).not.toBe("")
  for (let i = 0; i < 3; i++)
    await preview.getByRole("button", { name: "Next" }).click()
  await expect(title).not.toHaveText(now)
  for (let i = 0; i < 3; i++)
    await preview.getByRole("button", { name: "Previous" }).click()
  await expect(title).toHaveText(now)

  const bar = preview.getByRole("button", { name: /^API, / })
  await bar.scrollIntoViewIfNeeded()
  await bar.hover()
  const tooltip = page.getByRole("tooltip")
  await expect(tooltip).toContainText("Dec 14, 2026")
  const box = (await bar.boundingBox())!
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 24, box.y + 10, { steps: 4 })
  await expect(tooltip).toBeHidden()
  await expect(bar).toContainText("Dec 16, 2026")
  await page.mouse.up()
})

test("gantt gives dates to a task by pointer and keyboard", async ({
  page
}) => {
  const preview = await example(page, "gantt", "gantt-columns")
  const plan = preview.getByRole("treegrid")
  const cell = (name: string) =>
    plan.getByRole("gridcell", { name: new RegExp(`^${name}`) })
  const bar = (name: string) =>
    plan.getByRole("button", { name: new RegExp(`^${name}, .* 202`) })

  // The names and the columns cover the start of the cell.
  const row = (await cell("Write the texts").boundingBox())!
  const content = (await preview
    .locator('[data-slot="gantt-content"]')
    .boundingBox())!
  const [x, y] = [content.x + content.width - 100, row.y + row.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 48, y, { steps: 6 })
  await page.mouse.up()
  await expect(bar("Write the texts")).toHaveCount(1)

  await cell("Book the ads").focus()
  await page.keyboard.press("Enter")
  await expect(bar("Book the ads")).toBeFocused()
})

test("gantt puts bars that overlap below each other and adds one", async ({
  page
}) => {
  const preview = await example(page, "gantt", "gantt-team")
  const plan = preview.getByRole("treegrid")
  const cell = (name: string) =>
    plan.getByRole("gridcell", { name: new RegExp(`^${name}, `) })
  const top = async (name: string) =>
    (await plan
      .getByRole("button", { name: new RegExp(`^${name}, `) })
      .boundingBox())!.y

  expect(await top("Support")).toBeGreaterThan(await top("Online shop"))
  await cell("Leo").focus()
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowDown")
  // Two weeks later, it fits beside the other one.
  for (let i = 0; i < 14; i++) await page.keyboard.press("ArrowRight")
  await expect
    .poll(async () => (await top("Support")) - (await top("Online shop")))
    .toBe(0)

  // A bar in the same lane doesn't cover the ones before it.
  const online = plan.getByRole("button", { name: /^Online shop, / })
  const box = (await online.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + 10)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 - 24, box.y + 10, { steps: 4 })
  await page.mouse.up()
  await expect(online).toHaveAccessibleName(/Dec 15, 2026/)

  await cell("Ada").focus()
  await page.keyboard.press("Enter")
  await expect(plan.getByRole("button", { name: /^New work, / })).toBeFocused()
})
