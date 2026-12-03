import { expect, test, type Page } from "@playwright/test"

import { hydrateAll } from "./hydrate"

function example(page: Page, name: string) {
  return page.locator(
    `article [data-slot="component-preview"] astro-island[props*="${name}"]`
  )
}

test("validates, submits and resets every Formisch example", async ({
  page
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.goto("/docs/forms/formisch/")
  await hydrateAll(page)
  const toasts = page.locator("[data-sonner-toast]")

  // Demo: errors, invalid states and focus on submit, then a valid submit.
  const demo = example(page, "form-formisch-demo")
  const title = demo.getByLabel("Bug Title")
  const description = demo.getByLabel("Description")
  await demo.getByRole("button", { name: "Submit" }).click()
  await expect(title).toHaveAttribute("aria-invalid", "true")
  await expect(title).toBeFocused()
  await expect(
    title.locator("xpath=ancestor::*[@data-slot='field'][1]")
  ).toHaveAttribute("data-invalid", "")
  const destructive = await page.evaluate(() => {
    const probe = document.createElement("div")
    probe.style.color = "var(--destructive)"
    document.body.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  })
  await expect(demo.getByText("Bug Title", { exact: true })).toHaveCSS(
    "color",
    destructive
  )
  await expect(demo.locator('[data-slot="field-error"]')).toHaveText([
    "Bug title must be at least 5 characters.",
    "Description must be at least 20 characters."
  ])
  await title.fill("Login button broken")
  await description.fill("The login button does nothing on mobile.")
  await expect(demo.locator('[data-slot="field-error"]')).toHaveCount(0)
  await expect(title).not.toHaveAttribute("aria-invalid")
  await expect(demo.getByText("40/100 characters")).toBeVisible()
  await demo.getByRole("button", { name: "Submit" }).click()
  await expect(
    toasts.filter({ hasText: '"title": "Login button broken"' })
  ).toHaveCount(1)
  await demo.getByRole("button", { name: "Reset" }).click()
  await expect(title).toHaveValue("")

  // Input: regex validation and revalidation on input.
  const input = example(page, "form-formisch-input")
  const username = input.getByLabel("Username")
  await username.fill("a b")
  await input.getByRole("button", { name: "Save" }).click()
  await expect(input.locator('[data-slot="field-error"]')).toHaveText(
    "Username can only contain letters, numbers, and underscores."
  )
  await username.fill("solid_ui")
  await expect(input.locator('[data-slot="field-error"]')).toHaveCount(0)

  // Select: a schema check on the value, then a valid choice.
  const select = example(page, "form-formisch-select")
  const language = select.getByRole("combobox", { name: "Spoken Language" })
  await select.getByRole("button", { name: "Save" }).click()
  await expect(select.locator('[data-slot="field-error"]')).toHaveText(
    "Please select your spoken language."
  )
  await expect(language).toHaveAttribute("aria-invalid", "true")
  await language.click()
  await page.getByRole("option", { name: "Auto" }).click()
  await expect(select.locator('[data-slot="field-error"]')).toHaveText(
    "Auto-detection is not allowed. Please select a specific language."
  )
  await language.click()
  await page.getByRole("option", { name: "German" }).click()
  await expect(select.locator('[data-slot="field-error"]')).toHaveCount(0)
  await expect(language).toContainText("German")

  // Checkbox: an array value built from several checkboxes.
  const checkbox = example(page, "form-formisch-checkbox")
  await checkbox.getByRole("button", { name: "Save" }).click()
  await expect(checkbox.locator('[data-slot="field-error"]')).toHaveText(
    "Please select at least one notification type."
  )
  await checkbox.getByRole("checkbox", { name: "Email notifications" }).click()
  await expect(checkbox.locator('[data-slot="field-error"]')).toHaveCount(0)
  await checkbox.getByRole("button", { name: "Save" }).click()
  await expect(toasts.filter({ hasText: '"email"' })).toHaveCount(1)

  // Radio group and switch: component values through field.onInput.
  const radio = example(page, "form-formisch-radiogroup")
  await radio.getByRole("button", { name: "Save" }).click()
  await expect(radio.locator('[data-slot="field-error"]')).toHaveText(
    "You must select a subscription plan to continue."
  )
  await radio.getByRole("radio", { name: /^Pro/ }).click()
  await expect(radio.locator('[data-slot="field-error"]')).toHaveCount(0)

  const toggle = example(page, "form-formisch-switch")
  await toggle.getByRole("button", { name: "Save" }).click()
  await expect(toggle.locator('[data-slot="field-error"]')).toHaveText(
    "It is highly recommended to enable two-factor authentication."
  )
  await toggle.getByRole("switch").click()
  await expect(toggle.locator('[data-slot="field-error"]')).toHaveCount(0)

  // Array: per-item errors, adding up to the limit and removing.
  const array = example(page, "form-formisch-array")
  const emails = array.getByRole("textbox")
  await emails.nth(0).fill("ada@example.com")
  await emails.nth(1).fill("not-an-email")
  await array.getByRole("button", { name: "Save" }).click()
  await expect(array.locator('[data-slot="field-error"]')).toHaveText(
    "Enter a valid email address."
  )
  const add = array.getByRole("button", { name: "Add Email Address" })
  for (let count = 3; count <= 5; count++) {
    await add.click()
    await expect(emails).toHaveCount(count)
  }
  await expect(add).toBeDisabled()
  await array.getByRole("button", { name: "Remove email 2" }).click()
  await expect(emails).toHaveCount(4)
  await expect(
    array.getByRole("textbox", { name: "Email address 4", exact: true })
  ).toBeVisible()
  // After the first submit, the added empty items are validated as well.
  await expect(emails.nth(0)).toHaveValue("ada@example.com")
  await expect(emails.nth(0)).not.toHaveAttribute("aria-invalid")
  await expect(emails.nth(1)).toHaveValue("")
  await expect(emails.nth(1)).toHaveAttribute("aria-invalid", "true")
  await expect(array.locator('[data-slot="field-error"]')).toHaveCount(3)

  // Complex: every control type in one form.
  const complex = example(page, "form-formisch-complex")
  const save = complex.getByRole("button", { name: "Save Preferences" })
  await save.click()
  await expect(complex.locator('[data-slot="field-error"]')).toHaveText([
    "Please select a billing period",
    "Please select at least one add-on"
  ])
  await complex.getByRole("radio", { name: /^Pro/ }).click()
  await complex.getByRole("combobox", { name: "Billing Period" }).click()
  await page.getByRole("option", { name: "Yearly" }).click()
  await complex.getByRole("checkbox", { name: "Backup" }).click()
  await complex.getByRole("switch", { name: "Email Notifications" }).click()
  await save.click()
  await expect(
    toasts.filter({ hasText: '"billingPeriod": "yearly"' })
  ).toHaveCount(1)

  expect(errors).toEqual([])
})
