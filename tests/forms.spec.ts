import { expect, test, type Page } from "@playwright/test"

async function example(page: Page, name: string) {
  const island = page.locator(
    `article [data-slot="component-preview"] astro-island[props*="${name}"]`
  )
  await island.scrollIntoViewIfNeeded()
  await expect(island).not.toHaveAttribute("ssr", "")
  return island
}

test("binds the components to Formisch", async ({ page }) => {
  await page.goto("/docs/forms/formisch/")
  const toasts = page.locator("[data-sonner-toast]")

  // Text fields: invalid state, errors and the submitted values.
  const demo = await example(page, "form-formisch-demo")
  const title = demo.getByLabel("Bug Title")
  const submit = demo.getByRole("button", { name: "Submit" })
  await submit.click()
  await expect(title).toHaveAttribute("aria-invalid", "true")
  await expect(demo.locator('[data-slot="field-error"]')).toHaveCount(2)
  await title.fill("Login button broken")
  await demo
    .getByLabel("Description")
    .fill("The login button does nothing on mobile.")
  await expect(demo.locator('[data-slot="field-error"]')).toHaveCount(0)
  await submit.click()
  await expect(
    toasts.filter({ hasText: '"title": "Login button broken"' })
  ).toHaveCount(1)

  // Radio, select, checkbox and switch values go through field.onInput.
  const complex = await example(page, "form-formisch-complex")
  await complex.getByRole("radio", { name: /^Pro/ }).click()
  await complex.getByRole("combobox", { name: "Billing Period" }).click()
  await page.getByRole("option", { name: "Yearly" }).click()
  await complex.getByRole("checkbox", { name: "Backup" }).click()
  await complex.getByRole("switch", { name: "Email Notifications" }).click()
  await complex.getByRole("button", { name: "Save Preferences" }).click()
  await expect(
    toasts.filter({ hasText: '"billingPeriod": "yearly"' })
  ).toHaveCount(1)
})
