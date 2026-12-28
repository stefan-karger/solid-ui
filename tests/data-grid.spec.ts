import { expect, test, type Page } from "@playwright/test"

async function example(page: Page, slug: string, name: string) {
  await page.goto(`/docs/components/${slug}/`)
  const island = page
    .locator(
      `article [data-slot="component-preview"] astro-island[props*="${name}"]`
    )
    .first()
  await island.scrollIntoViewIfNeeded()
  await expect(island).not.toHaveAttribute("ssr", "")
  return island
}

test("edits, copies, fills and undoes cells @smoke", async ({
  page,
  context
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const grid = await example(page, "data-grid", "data-grid-editing")
  const cell = (row: number, column: number) =>
    grid.locator("tbody tr").nth(row).getByRole("gridcell").nth(column)
  const [company, stage, date, value] = [1, 2, 3, 4]

  await cell(0, value).click()
  await page.keyboard.type("1500")
  await page.keyboard.press("Enter")
  await expect(cell(0, value)).toHaveText("$1,500")
  await expect(cell(1, value)).toBeFocused()

  // A column with options opens a list, which takes the first key as a search.
  await cell(0, stage).click()
  await page.keyboard.type("wo")
  await page.keyboard.press("Enter")
  await expect(cell(0, stage)).toHaveText("Won")
  await expect(cell(1, stage)).toBeFocused()
  await page.keyboard.type("le")
  await page.keyboard.press("Tab")
  await expect(cell(1, stage)).toHaveText("Lead")
  await expect(cell(1, stage + 1)).toBeFocused()

  // A calendar starts at the day of the cell.
  await expect(cell(0, date)).toHaveText("Nov 1, 2027")
  await cell(0, date).click()
  await page.keyboard.press("Enter")
  await expect(page.locator('[data-slot="calendar-day"]:focus')).toHaveText("1")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Enter")
  await expect(cell(0, date)).toHaveText("Nov 2, 2027")
  await expect(cell(0, date)).toBeFocused()

  // A day can be cleared, but takes no other text.
  await cell(1, date).click()
  await page.keyboard.press("Delete")
  await expect(cell(1, date)).toHaveText("")
  await cell(0, company).click()
  await page.keyboard.press("ControlOrMeta+c")
  await cell(0, date).click()
  await page.keyboard.press("ControlOrMeta+v")
  await expect(cell(0, date)).toHaveText("Nov 2, 2027")

  await cell(0, value).click()
  await page.keyboard.press("ControlOrMeta+c")
  await cell(2, value).click()
  await page.keyboard.press("Shift+ArrowDown")
  await page.keyboard.press("ControlOrMeta+v")
  await expect(cell(2, value)).toHaveText("$1,500")
  await expect(cell(3, value)).toHaveText("$1,500")
  await expect(grid.getByText("Sum: $3,000")).toBeVisible()

  const last = await cell(3, value).boundingBox()
  await page.mouse.move(last!.x + last!.width - 2, last!.y + last!.height - 2)
  await page.mouse.down()
  const target = await cell(5, value).boundingBox()
  await page.mouse.move(target!.x + 20, target!.y + 10, { steps: 4 })
  await page.mouse.up()
  await expect(cell(5, value)).toHaveText("$1,500")
  await page.keyboard.press("ControlOrMeta+z")
  await expect(cell(5, value)).not.toHaveText("$1,500")
  await expect(cell(3, value)).toHaveText("$1,500")

  const name = await cell(0, company).innerText()
  await cell(0, company).click()
  await page.keyboard.press("Delete")
  await expect(cell(0, company)).toHaveText("")
  await page.keyboard.press("ControlOrMeta+z")
  await expect(cell(0, company)).toHaveText(name)
})

test("keeps the focus in a virtual grid while its cell is out of view", async ({
  page
}) => {
  await page.goto("/view/data-grid-pipeline/")
  const scroller = page.locator('[data-slot="data-grid-viewport"]')
  const focused = page.locator('[role="gridcell"]:focus')
  const cell = page.getByRole("gridcell", { name: /^\$/ }).first()
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0)

  await cell.click()
  await page.keyboard.press("ControlOrMeta+End")
  await expect(focused).toBeInViewport()
  await expect(page.locator("tr:has(:focus)")).toHaveAttribute(
    "aria-rowindex",
    "2001"
  )
  await page.keyboard.press("ControlOrMeta+Home")
  await expect(page.locator("tr:has(:focus)")).toHaveAttribute(
    "aria-rowindex",
    "2"
  )

  await scroller.evaluate((element) => element.scrollTo(0, 20_000))
  await expect(focused).toHaveCount(0)
  await page.keyboard.press("ArrowDown")
  await expect(page.locator("tr:has(:focus)")).toHaveAttribute(
    "aria-rowindex",
    "3"
  )
})

test("follows a row that a paste sorts away, and undoes a delete", async ({
  page,
  context
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/view/data-grid-pipeline/")
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0)
  const row = page.locator("tbody tr[data-row-id]").nth(1)
  const id = await row.getAttribute("data-row-id")
  await row.getByRole("gridcell", { name: /^\$/ }).first().click()
  await page.evaluate(() => navigator.clipboard.writeText("100"))
  await page.keyboard.press("ControlOrMeta+v")
  await expect(row).not.toHaveAttribute("data-row-id", id!)
  await page.keyboard.press("F2")
  await expect(
    page.locator(`tr[data-row-id="${id}"]`).getByRole("textbox")
  ).toHaveValue("100")
  await page.keyboard.press("Escape")

  const count = page.getByText(/ of [\d,]+ deals$/)
  await page.getByRole("checkbox", { name: "Select row" }).first().click()
  await page.getByRole("button", { name: "Delete" }).click()
  await expect(count).toHaveText("1,999 of 1,999 deals")
  await page.keyboard.press("ControlOrMeta+z")
  await expect(count).toHaveText("2,000 of 2,000 deals")
})

test("saves an edit in its own row when the rows change meanwhile", async ({
  page
}) => {
  await page.goto("/view/data-grid-pipeline/")
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0)
  const row = page.locator("tbody tr[data-row-id]").nth(1)
  const id = await row.getAttribute("data-row-id")
  await page.getByRole("checkbox", { name: "Select row" }).first().click()
  await row.getByRole("gridcell").nth(1).click()
  await page.keyboard.type("Half")
  // Deletes the row above without a press, which would end the edit.
  await page
    .getByRole("button", { name: "Delete" })
    .evaluate((button: HTMLElement) => button.click())
  await expect(page.getByText("1,999 of 1,999 deals")).toBeVisible()
  await page.keyboard.type(" typed")
  await page.keyboard.press("Enter")
  await expect(page.locator(`tr[data-row-id="${id}"]`)).toContainText(
    "Half typed"
  )
})

test("adds a filter by keyboard and drops one left without a value", async ({
  page
}) => {
  const preview = await example(page, "filters", "filters-data-grid")
  const chips = preview.locator('[data-slot="filter-chip"]')
  const add = preview.getByRole("button", { name: "Add Filter" })
  await expect(chips).toHaveCount(1)

  await add.press("Enter")
  await expect(page.getByPlaceholder("Search fields...")).toBeFocused()
  await page.keyboard.type("company")
  await page.keyboard.press("Enter")
  await expect(preview.getByPlaceholder("Northwind")).toBeFocused()
  await page.keyboard.type("optics")
  await page.keyboard.press("Enter")
  await expect(chips).toHaveCount(2)
  for (const row of await preview.locator("tbody tr").all())
    await expect(row).toContainText("Optics")

  // The arrow keys move over the chips, and Delete drops one.
  await add.press("Shift+Tab")
  await expect(
    chips.nth(0).getByRole("button", { name: /^Condition/ })
  ).toBeFocused()
  await page.keyboard.press("End")
  await page.keyboard.press("Delete")
  await expect(chips).toHaveCount(1)
  await expect(add).toBeFocused()

  await add.press("Enter")
  await page.keyboard.type("value")
  await page.keyboard.press("Enter")
  await expect(preview.getByPlaceholder("50000")).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(chips).toHaveCount(1)

  // Clicking the value of another chip opens it, and only the new chip goes.
  await add.press("Enter")
  await page.keyboard.type("value")
  await page.keyboard.press("Enter")
  await expect(preview.getByPlaceholder("50000")).toBeFocused()
  await chips
    .nth(0)
    .getByRole("button", { name: /^Value for/ })
    .click()
  await expect(chips).toHaveCount(1)
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")

  await preview.getByRole("button", { name: "Clear" }).click()
  await expect(chips).toHaveCount(0)
  await expect(add).toBeFocused()
})

test("resizes a column by its edge, and keeps it on Escape", async ({
  page
}) => {
  const grid = await example(page, "data-grid", "data-grid-demo")
  const head = grid.getByRole("columnheader").nth(1)
  const width = async () => Math.round((await head.boundingBox())!.width)
  const drag = async (key?: string) => {
    const box = (await head.boundingBox())!
    await page.mouse.move(box.x + box.width - 1, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width - 41, box.y + 10, { steps: 4 })
    if (key) await page.keyboard.press(key)
    await page.mouse.up()
  }
  const before = await width()
  await drag("Escape")
  expect(await width()).toBe(before)
  await drag()
  await expect.poll(width).toBe(before - 40)
})

test("keeps the focus in the grid when the selection bar goes", async ({
  page
}) => {
  const grid = await example(page, "data-grid", "data-grid-selection")
  const bar = grid.locator('[data-slot="data-grid-selection-bar"]')
  await bar.getByRole("button", { name: "Clear" }).click()
  await expect(bar).toHaveCount(0)
  await expect(grid.locator('[data-slot="data-grid-viewport"]')).toBeFocused()
})

test("sorts a reversed range and keeps an invalid filter value open", async ({
  page
}) => {
  const preview = await example(page, "filters", "filters-validation")
  const chips = preview.locator('[data-slot="filter-chip"]')
  const save = preview.getByRole("button", { name: "Save View" })
  await expect(save).toBeDisabled()

  await chips
    .nth(0)
    .getByRole("button", { name: /^Value for/ })
    .click()
  await page.getByLabel("Value from").fill("900")
  await page.getByLabel("Value to").fill("500")
  await page.keyboard.press("Enter")
  await expect(chips.nth(0)).toContainText("500 to 900")

  const value = chips.nth(1).getByRole("button", { name: /^Value for/ })
  await value.click()
  const popup = page.getByRole("dialog", { name: "Value for Probability" })
  const input = popup.getByRole("spinbutton")
  await input.fill("150")
  await input.press("Enter")
  await expect(popup.getByRole("alert")).toBeVisible()
  await expect(input).toBeFocused()
  await input.fill("80")
  await input.press("Enter")
  await expect(popup).toBeHidden()
  await expect(value).not.toHaveAttribute("aria-invalid")
  await expect(save).toBeEnabled()

  // An erased value leaves the chip, and Escape brings the value back.
  await value.click()
  await input.fill("")
  await input.press("Escape")
  await expect(popup).toBeHidden()
  await expect(value).toContainText("80")
  await value.click()
  await input.fill("")
  await input.press("Enter")
  await expect(popup).toBeHidden()
  await expect(value).toContainText("Choose value")
  await expect(save).toBeDisabled()
})
