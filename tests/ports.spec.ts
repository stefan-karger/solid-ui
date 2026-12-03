import { expect, test, type Page } from "@playwright/test"

function namedExample(page: Page, name: string) {
  return page.locator(
    `article [data-slot="component-preview"] astro-island[props*="${name}"]`
  )
}

async function example(page: Page, slug: string) {
  await page.goto(`/docs/components/${slug}/`)
  const island = page
    .locator('article [data-slot="component-preview"] astro-island')
    .first()
  await island.scrollIntoViewIfNeeded()
  await expect(island).not.toHaveAttribute("ssr", "")
  await expect(island).not.toContainText(
    "The component preview could not be loaded."
  )
  return island
}

test("dims disabled accordion triggers and skips them when tabbing", async ({
  page
}) => {
  await page.goto("/docs/components/accordion/")
  const preview = namedExample(page, "accordion-disabled")
  await preview.scrollIntoViewIfNeeded()
  await expect(preview).not.toHaveAttribute("ssr", "")
  const disabled = preview.getByRole("button", {
    name: "Premium feature information"
  })
  const enabled = preview.getByRole("button", {
    name: "Can I access my account history?"
  })
  const next = preview.getByRole("button", {
    name: "How do I update my email address?"
  })

  await expect(disabled).toHaveAttribute("aria-disabled", "true")
  await expect(disabled).toHaveCSS("opacity", "0.5")
  await expect(enabled).toHaveCSS("opacity", "1")
  await disabled.press("Enter")
  await expect(disabled).toHaveAttribute("aria-expanded", "false")
  await enabled.focus()
  await page.keyboard.press("Tab")
  await expect(next).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(enabled).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(enabled).toHaveAttribute("aria-expanded", "true")
})

test("keeps the Select popup at trigger width in both alignment modes @smoke", async ({
  page
}) => {
  await page.goto("/docs/components/select/")
  const preview = namedExample(page, "select-align-item")
  await preview.scrollIntoViewIfNeeded()
  await expect(preview).not.toHaveAttribute("ssr", "")
  const trigger = preview.getByRole("combobox")
  const popup = preview.locator('[data-slot="select-content"][data-open]')

  await trigger.click()
  await expect(popup).toHaveCSS(
    "width",
    await trigger.evaluate((el) => getComputedStyle(el).width)
  )
  await popup.getByRole("option", { name: "Pineapple", exact: true }).click()
  await expect(trigger).toHaveText("Pineapple")
  await trigger.click()
  await expect(popup).toHaveCSS(
    "width",
    await trigger.evaluate((el) => getComputedStyle(el).width)
  )

  await page.keyboard.press("Escape")
  await expect(popup).toBeHidden()
  await preview.getByRole("switch", { name: "Align Item" }).uncheck()
  await trigger.click()
  await expect(popup).toHaveCSS(
    "width",
    await trigger.evaluate((el) => getComputedStyle(el).width)
  )
})

test("calendar selects dates with keys and enforces unavailable days", async ({
  page
}) => {
  const calendar = await example(page, "calendar")
  const selected = calendar.locator(
    '[data-slot="calendar-day"][aria-selected="true"]'
  )
  await selected.focus()
  await selected.press("ArrowRight")
  await page.keyboard.press("Enter")
  await expect(calendar.locator("output")).toHaveText("2026-11-18")
  const unavailable = page
    .locator("article astro-island")
    .filter({ hasText: "Booked dates are unavailable." })
  await unavailable.scrollIntoViewIfNeeded()
  await expect(unavailable).not.toHaveAttribute("ssr", "")
  await expect(
    unavailable.locator('[data-slot="calendar-day"]').filter({ hasText: /^7$/ })
  ).toHaveAttribute("aria-disabled", "true")

  const caption = namedExample(page, "calendar-caption")
  await caption.scrollIntoViewIfNeeded()
  await expect(caption).not.toHaveAttribute("ssr", "")
  const month = caption.getByRole("combobox", { name: "Month" })
  await month.selectOption({ label: "March" })
  await expect(month.locator("..")).toContainText("March")
  await expect(caption.locator('[data-value="2026-03-15"]')).toBeVisible()
})

test("attachment triggers compose with links and dialogs, and the shimmer respects reduced motion", async ({
  page
}) => {
  await page.goto("/docs/components/attachment/")
  const image = namedExample(page, "attachment-image")
  await expect(
    image.getByRole("link", { name: /^Open / }).first()
  ).toHaveAttribute("data-slot", "attachment-trigger")
  const preview = namedExample(page, "attachment-trigger")
  await preview.scrollIntoViewIfNeeded()
  await expect(preview).not.toHaveAttribute("ssr", "")
  const trigger = preview.getByRole("button", {
    name: "Preview research-summary.pdf"
  })
  await trigger.press("Enter")
  await expect(
    preview.getByRole("dialog", { name: "research-summary.pdf" })
  ).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()

  const states = page
    .locator("article astro-island")
    .filter({ hasText: "market-research.pdf" })
  await states.scrollIntoViewIfNeeded()
  await expect(states).not.toHaveAttribute("ssr", "")
  const title = states.locator(
    '[data-state="processing"] [data-slot="attachment-title"]'
  )
  await expect(title).toHaveCSS("animation-name", "tw-shimmer")
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(title).toHaveCSS("animation-name", "none")
  expect(
    await title.evaluate((n) => getComputedStyle(n).webkitTextFillColor)
  ).not.toBe("rgba(0, 0, 0, 0)")
})

test("date picker opens a native calendar and restores trigger focus", async ({
  page
}) => {
  const picker = await example(page, "date-picker")
  const trigger = picker.getByRole("button", { name: "Pick a date" })
  const triggerElement = await trigger.elementHandle()
  await trigger.click()
  await expect(picker.getByRole("grid")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(picker.getByRole("grid")).toBeHidden()
  await expect(trigger).toBeFocused()
  expect(await triggerElement!.evaluate((element) => element.isConnected)).toBe(
    true
  )
  const editable = namedExample(page, "date-picker-input")
  await editable.scrollIntoViewIfNeeded()
  await expect(editable).not.toHaveAttribute("ssr", "")
  const input = editable.getByRole("textbox", { name: "Subscription Date" })
  await input.fill("11/20/2026")
  await input.press("Tab")
  await editable.getByRole("button", { name: "Select date" }).click()
  await expect(
    editable.locator('[data-slot="calendar-day"][aria-selected="true"]')
  ).toHaveText("20")
})

test("carousel pages through explicit slides and supports keyboard navigation", async ({
  page
}) => {
  const carousel = await example(page, "carousel")
  await carousel.getByRole("button", { name: "Next slide" }).click()
  await expect(
    carousel.locator('[data-slot="carousel-item"][data-active]')
  ).toHaveText("2")
  await carousel.locator('[data-slot="carousel-viewport"]').focus()
  await page.keyboard.press("ArrowRight")
  await expect(
    carousel.locator('[data-slot="carousel-item"][data-active]')
  ).toHaveText("3")
})

test("OTP edits one native field and updates every visual slot", async ({
  page
}) => {
  const otp = await example(page, "input-otp")
  const input = otp.getByRole("textbox", { name: "Verification code" })
  await input.fill("123456")
  await expect(otp.locator("output")).toHaveText("123456")
  await expect(otp.locator('[data-slot="otp-input-slot"]')).toHaveText([
    "1",
    "2",
    "3",
    "4",
    "5",
    "6"
  ])
  await input.press("End")
  await input.press("Backspace")
  await expect(otp.locator("output")).toHaveText("12345")
  await expect(
    otp.locator('[data-slot="otp-input-slot"][data-fake-caret]')
  ).toHaveCount(1)
})

test("resizable handles change panel geometry with keys and pointer", async ({
  page
}) => {
  const group = await example(page, "resizable")
  const panel = group.locator('[data-slot="resizable-panel"]').first()
  const handle = group.getByRole("separator", { name: "Resize files" })
  const before = await panel.evaluate((n) => n.getBoundingClientRect().width)
  await handle.focus()
  await handle.press("ArrowRight")
  await expect
    .poll(() => panel.evaluate((n) => n.getBoundingClientRect().width))
    .toBeGreaterThan(before)
  const rect = await handle.boundingBox()
  await page.mouse.move(rect!.x + rect!.width / 2, rect!.y + rect!.height / 2)
  await page.mouse.down()
  await page.mouse.move(rect!.x + 60, rect!.y + rect!.height / 2, { steps: 10 })
  await page.mouse.up()
  await expect
    .poll(() => panel.evaluate((n) => n.getBoundingClientRect().width))
    .toBeGreaterThan(before + 30)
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

test("drawer dismisses and restores focus", async ({ page }) => {
  const drawer = await example(page, "drawer")
  const trigger = drawer.getByRole("button", { name: "Open drawer" })
  const triggerElement = await trigger.elementHandle()
  await trigger.click()
  const dialog = drawer.getByRole("dialog", { name: "Move goal" })
  await expect(dialog).toBeVisible()
  await dialog.getByRole("button", { name: "Save goal" }).click()
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  expect(await triggerElement!.evaluate((element) => element.isConnected)).toBe(
    true
  )
})

test("toast actions, stacking, promises, and Escape use the native queue", async ({
  page
}) => {
  const preview = await example(page, "toast")
  const showToast = preview.getByRole("button", { name: "Show Toast" })
  await showToast.click()
  const region = preview.getByRole("region", { name: /Notifications/ })
  const toasts = region.locator('[data-slot="toast"]')
  await expect(region).toContainText("Event has been created")
  await region.getByRole("button", { name: "Undo" }).click()
  await expect(region).toContainText("Event removed")
  await showToast.click()
  await expect(toasts).toHaveCount(2)
  await expect(toasts.first()).toContainText("Event has been created")
  await expect
    .poll(() =>
      toasts.evaluateAll((nodes) => {
        const boxes = nodes
          .map((node) => node.getBoundingClientRect())
          .sort((a, b) => a.top - b.top)
        return boxes.length === 2 && boxes[0]!.bottom <= boxes[1]!.top
      })
    )
    .toBe(true)
  await toasts.first().press("Escape")
  await expect(region).not.toContainText("Event has been created")

  const types = namedExample(page, "toast-types")
  await types.scrollIntoViewIfNeeded()
  await expect(types).not.toHaveAttribute("ssr", "")
  await types.getByRole("button", { name: "Promise" }).click()
  const promiseRegion = types.getByRole("region", { name: /Notifications/ })
  const promiseToast = promiseRegion.locator('[data-slot="toast"]')
  await expect(promiseToast).toHaveAttribute("data-type", "loading")
  await expect(promiseToast).toContainText("Event has been created")
  await expect(promiseToast).toHaveAttribute("data-type", "success")
})

test("sonner shows themed toasts from every example in the page Toaster", async ({
  page
}) => {
  const preview = await example(page, "sonner")
  await preview.getByRole("button", { name: "Show Toast" }).click()
  const toaster = page.locator("[data-sonner-toaster]").first()
  const toast = toaster.locator("[data-sonner-toast]")
  await expect(toast).toHaveCount(1)
  await expect(toast).toContainText("Sunday, December 03, 2023 at 9:00 AM")
  await expect(toast).toHaveClass(/cn-toast/)
  await expect(toast).toHaveCSS(
    "background-color",
    await page.evaluate(() => {
      const probe = document.createElement("div")
      probe.style.backgroundColor = "var(--popover)"
      document.body.append(probe)
      const color = getComputedStyle(probe).backgroundColor
      probe.remove()
      return color
    })
  )
  // Sonner's own unlayered CSS must not override the selected style.
  await toast.hover()
  const radius = (style: string, utility: string) =>
    page.evaluate(
      ([style, utility]) => {
        const root = document.documentElement
        for (const name of [...root.classList])
          if (name.startsWith("style-")) root.classList.remove(name)
        root.classList.add(`style-${style}`)
        const probe = document.createElement("div")
        probe.className = utility
        document.body.append(probe)
        const value = getComputedStyle(probe).borderTopLeftRadius
        probe.remove()
        return value
      },
      [style, utility]
    )
  for (const [style, utility] of [
    ["lyra", "rounded-none"],
    ["mira", "rounded-md"],
    ["vega", "rounded-2xl"]
  ]) {
    await expect(toast).toHaveCSS(
      "border-top-left-radius",
      await radius(style, utility)
    )
  }
  await expect(toast).toHaveCSS(
    "font-family",
    await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  )
  await toast.getByRole("button", { name: "Undo" }).click()
  await expect(toaster).toContainText("Event removed")

  await page.evaluate(() => document.documentElement.classList.add("dark"))
  await expect(toaster).toHaveAttribute("data-sonner-theme", "dark")

  const types = namedExample(page, "sonner-types")
  await types.scrollIntoViewIfNeeded()
  await expect(types).not.toHaveAttribute("ssr", "")
  await types.getByRole("button", { name: "Promise" }).click()
  const promise = page.locator('[data-sonner-toast][data-promise="true"]')
  await expect(promise).toHaveAttribute("data-type", "loading")
  await expect(promise).toHaveAttribute("data-type", "success")
  await expect(promise).toContainText("Event has been created")

  const positions = namedExample(page, "sonner-position")
  await positions.scrollIntoViewIfNeeded()
  await expect(positions).not.toHaveAttribute("ssr", "")
  await positions.getByRole("button", { name: "Top Left" }).click()
  await expect(
    page.locator(
      '[data-sonner-toaster][data-y-position="top"][data-x-position="left"] [data-sonner-toast]'
    )
  ).toHaveCount(1)
})

test("message scroller releases and resumes following growing content", async ({
  page
}) => {
  const chat = await example(page, "message-scroller")
  const viewport = chat.locator('[data-slot="scroll-area-viewport"]')
  const transcript = chat.getByRole("log")
  const send = chat.getByRole("button", { name: "Send", exact: true })
  const atEnd = () =>
    viewport.evaluate(
      (n) => Math.abs(n.scrollHeight - n.clientHeight - n.scrollTop) < 2
    )
  await expect(chat.getByText("Morning, Alex!")).toBeVisible()
  await send.click()
  await expect(transcript).toHaveAttribute("aria-busy", "false")
  await send.click()
  await expect(transcript).toHaveAttribute("aria-busy", "false")
  await expect.poll(atEnd).toBe(true)
  await viewport.evaluate((n) => {
    n.scrollTop = 0
    n.dispatchEvent(new Event("scroll"))
  })
  const resume = chat.getByRole("button", { name: "Scroll to end" })
  await expect(resume).toBeVisible()
  await send.click()
  await expect(transcript).toHaveAttribute("aria-busy", "false")
  await expect(transcript).toContainText("scrolling up is a deliberate opt-out")
  expect(await viewport.evaluate((n) => n.scrollTop)).toBe(0)
  await resume.click()
  await expect.poll(atEnd).toBe(true)
})

test("code block fades overflow, wraps, copies, and preserves its line variants", async ({
  page,
  context
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const code = await example(page, "code-block")
  const block = code.locator('[data-slot="code-block"]')
  const content = block.locator('[data-slot="code-block-content"]')
  const wrap = block.getByRole("button", { name: "Wrap lines" })
  const overflows = () =>
    content.evaluate((element) => element.scrollWidth > element.clientWidth)
  const mask = () =>
    content.evaluate((element) => getComputedStyle(element).maskImage)
  await expect(content).toHaveCSS(
    "mask-image",
    /linear-gradient\(to right.*min\(/
  )
  await expect.poll(overflows).toBe(true)
  const startMask = await mask()
  await content.evaluate(
    (element) => (element.scrollLeft = element.scrollWidth)
  )
  await expect.poll(mask).not.toBe(startMask)
  await wrap.click()
  await expect(wrap).toHaveAttribute("aria-pressed", "true")
  await expect(content).toHaveCSS(
    "mask-image",
    /linear-gradient\((?:to bottom|rgba)/
  )
  await expect.poll(overflows).toBe(false)
  await code.getByRole("button", { name: "Copy code" }).click()
  await expect(code.getByRole("button", { name: "Copied" })).toBeVisible()
  expect(
    (await page.evaluate(() => navigator.clipboard.readText())).replaceAll(
      "\r\n",
      "\n"
    )
  ).toContain("return result.toUIMessageStreamResponse()\n")
  const diff = page
    .locator("article astro-island")
    .filter({ hasText: "components/greeting.tsx" })
  await expect(
    diff.locator('[data-slot="code-block-line"][data-variant="added"]')
  ).toHaveText([
    'return <p class="text-sm text-muted-foreground">',
    "Hello, {name}!",
    "</p>"
  ])
})

test("trace disclosures toggle details with keyboard", async ({ page }) => {
  const trace = await example(page, "trace")
  const trigger = trace.getByRole("button", { name: "Used 2 sources" })
  const reference = trace.getByRole("link", { name: /^Continuous Integration/ })
  await trigger.focus()
  await trigger.press("Enter")
  await expect(trigger).toHaveAttribute("aria-expanded", "true")
  await expect(reference).toBeVisible()
  await trigger.press("Space")
  await expect(reference).toBeHidden()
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
  await expect(
    form
      .locator("fieldset")
      .filter({ hasText: "What should every progress update include?" })
  ).toBeVisible()
  await form.getByRole("checkbox", { name: "Progress", exact: true }).check()
  await form.getByRole("checkbox", { name: "Decisions", exact: true }).check()
  await next.click()
  await form.getByRole("button", { name: "Previous" }).click()
  await expect(
    form.getByRole("checkbox", { name: "Progress", exact: true })
  ).toBeChecked()
  await expect(
    form.getByRole("checkbox", { name: "Decisions", exact: true })
  ).toBeChecked()
})
