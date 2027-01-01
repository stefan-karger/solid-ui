import { existsSync, readdirSync } from "node:fs"
import { readFile } from "node:fs/promises"

import { expect, test, type Locator } from "@playwright/test"

import {
  registryItemSchema,
  registryIndexSchema,
  registrySchema
} from "../packages/registry/src/schema"
import { styles } from "../packages/registry/src/styles"
import { supportedRange } from "../packages/registry/src/versions"
import { switchAppearance } from "./appearance"

test("publishes the v2 registry and the static v1 CLI registry in the production build @smoke", async ({
  request
}) => {
  async function json(path: string): Promise<unknown> {
    const response = await request.get(path)
    expect(response.ok(), path).toBe(true)
    expect(response.headers()["content-type"]).toContain("application/json")
    const body = await response.text()
    expect(body).toBe(await readFile(`apps/docs/public${path}`, "utf8"))
    return JSON.parse(body)
  }

  // Everything the CLI can install depends only on other installable items.
  const index = registryIndexSchema.parse(await json("/r/index.json"))
  const names = new Set(index.map(({ name }) => name))
  for (const item of index)
    for (const dependency of item.registryDependencies ?? [])
      expect(names, `${item.name} needs ${dependency}`).toContain(dependency)

  for (const style of styles)
    registrySchema.parse(await json(`/r/styles/${style}/registry.json`))
  await json("/r/styles/index.json")
  await json("/schema.json")

  const [nova, vega, menu, utilities] = await Promise.all(
    [
      "nova/button",
      "vega/button",
      "nova/dropdown-menu",
      "nova/style-utilities"
    ].map(async (path) =>
      registryItemSchema.parse(await json(`/r/styles/${path}.json`))
    )
  )
  expect(nova?.files?.[0]?.content).not.toBe(vega?.files?.[0]?.content)
  expect(nova?.dependencies).toContain(
    `@ui-sdk/solid@${supportedRange("@ui-sdk/solid")}`
  )
  expect(nova?.registryDependencies).toContain("utils")
  // The CLI resolves the menu markers from the project's menu color and puts
  // the utilities into solid-ui.css.
  expect(menu?.files?.[0]?.content).toContain(
    "cn-menu-target cn-menu-translucent"
  )
  expect(utilities?.files?.[0]?.content).toContain("@utility shimmer")

  // solidui-cli 0.7 keeps receiving the static v1 registry.
  expect(await json("/registry/index.json")).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: "button", type: "ui" })
    ])
  )
  expect(await json("/registry/ui/button.json")).toMatchObject({
    name: "button",
    files: [{ content: expect.stringContaining("@kobalte/core") }]
  })
})

test("gives pages a link preview image that exists @smoke", async ({
  request
}) => {
  const html = await (await request.get("/docs/components/button/")).text()
  const image = /<meta property="og:image" content="([^"]*)"/.exec(html)?.[1]
  expect(image).toMatch(/^https:\/\/www\.solid-ui\.com\/.+\.png$/)
  expect((await request.get(new URL(image!).pathname)).ok()).toBe(true)
})

// Cloudflare redirects a page URL that ends with a slash.
test("links pages without a trailing slash", async () => {
  const dist = "apps/docs/dist"
  const pages = readdirSync(dist, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".html"))
    .map((file) => file.replaceAll("\\", "/"))
  const slashed = new Set<string>()
  for (const file of pages) {
    const html = await readFile(`${dist}/${file}`, "utf8")
    for (const [, url] of html.matchAll(
      /\b(?:href|src|content)="(?:https:\/\/www\.solid-ui\.com)?(\/[^"#?]+)\/[#?"]/g
    ))
      if (existsSync(`${dist}${url}/index.html`))
        slashed.add(`${url}/ in /${file}`)
  }
  expect([...slashed]).toEqual([])
})

test("copies a page and serves its Markdown with the source code", async ({
  context,
  page,
  request
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/docs/components/button/")
  const actions = page.locator("[data-docs-copy-page]")
  const copy = actions.getByRole("button", { name: "Copy Page", exact: true })
  await expect(
    copy.locator("xpath=ancestor::astro-island")
  ).not.toHaveAttribute("ssr", "")
  await copy.click()
  await expect(actions.getByRole("status")).toHaveText("Page copied")
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'title: "Button"'
  )

  // The Expand bar sits next to the copy button of an open preview and of a
  // source block, and must leave it clickable.
  const preview = page.locator("[data-slot=component-preview]").first()
  await preview.getByRole("button", { name: "View Code" }).click()
  await preview.getByRole("button", { name: "Copy code" }).click()
  await expect(
    preview.getByRole("button", { name: "Code copied" })
  ).toBeVisible()
  await page.getByRole("tab", { name: "Manual", exact: true }).first().click()
  const source = page.locator("[data-code-collapsible][data-variant=source]")
  await source.getByRole("button", { name: "Copy code" }).first().click()
  await expect(
    source.getByRole("button", { name: "Code copied" }).first()
  ).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "buttonVariants"
  )

  const markdown = await (
    await request.get("/docs/components/button.md")
  ).text()
  expect(markdown).toContain('```tsx title="components/ui/button.tsx"')
  expect(markdown).not.toMatch(/<Component(?:Preview|Source)/)
})

test("indexes every docs page in llms.txt and collects them in llms-full.txt", async ({
  page,
  request
}) => {
  const text = await (await request.get("/llms.txt")).text()
  const links = Array.from(
    text.matchAll(
      /^- \[[^\]]+\]\((https:\/\/www\.solid-ui\.com\/[^)]+)\): \S/gm
    ),
    ([, url]) => new URL(url!).pathname
  )

  await page.goto("/docs/", { waitUntil: "domcontentloaded" })
  const sidebar = await page
    .getByRole("navigation", { name: "Documentation", exact: true })
    .getByRole("link")
    .evaluateAll((anchors) =>
      anchors.map(
        (anchor) => new URL((anchor as HTMLAnchorElement).href).pathname
      )
    )
  expect(sidebar.length).toBeGreaterThan(80)
  for (const path of sidebar)
    expect(links).toContain(`${path.replace(/\/$/, "")}.md`)

  const full = await (await request.get("/llms-full.txt")).text()
  // About 100k tokens, so the whole file fits a 200k-token context. Don't raise
  // the limit for new pages: leave more to each page's Markdown instead.
  expect(full.length).toBeLessThan(450_000)
  expect(full).not.toMatch(/<(?:Component(?:Preview|Source)|CodeTabs)/)
  expect(full).toContain("[Example: button-demo]")
  await Promise.all(
    links.map(async (path) => {
      expect((await request.get(path)).ok(), path).toBe(true)
      expect(full).toContain(`Source: https://www.solid-ui.com${path}\n`)
    })
  )
})

test("finds every sidebar page in the command palette", async ({ page }) => {
  await page.goto("/docs/components/button/")
  await expect(
    page
      .getByRole("button", { name: "Search documentation" })
      .locator("xpath=ancestor::astro-island")
  ).not.toHaveAttribute("ssr", "")
  const sidebarLinks = await page
    .getByRole("navigation", { name: "Documentation", exact: true })
    .getByRole("link")
    .allTextContents()
  await page.keyboard.press("ControlOrMeta+k")
  const dialog = page.getByRole("dialog", { name: "Search documentation" })
  const search = dialog.getByRole("combobox")
  await expect(search).toBeFocused()
  expect(
    (await dialog.getByRole("option").allTextContents()).map((text) =>
      text.trim()
    )
  ).toEqual(sidebarLinks.map((text) => text.trim()))
  await search.fill("calendar")
  await expect(
    dialog.getByRole("option", { name: "Calendar", exact: true })
  ).toBeVisible()
  await search.press("Enter")
  await expect(
    page.getByRole("heading", { name: "Calendar", level: 1 })
  ).toBeVisible()
})

test("switches installation tabs with the keyboard", async ({ page }) => {
  await page.goto("/docs/components/attachment/")
  const installation = page.locator("article [data-slot='code-tabs']")
  const command = installation.locator("[data-command-panel]:visible")
  await expect(command).toHaveText("pnpm dlx solidui-cli@latest add attachment")
  await installation.getByRole("tab", { name: "Command", exact: true }).focus()
  await page.keyboard.press("ArrowRight")
  // The manual steps list the components this one needs, then its source.
  await expect(command).toHaveText("pnpm dlx solidui-cli@latest add button")
  await expect(
    installation.locator('[data-registry-path="ui/attachment.tsx"]')
  ).toBeVisible()
})

test("persists style and color mode and offers matching registry source @smoke", async ({
  page
}) => {
  await page.goto("/docs/components/switch/")
  const root = page.locator("html")
  const header = page.locator("[data-docs-header]")
  const toggle = header.getByRole("button", { name: "Toggle theme" })
  await expect(header.locator("astro-island[ssr]")).toHaveCount(0)
  await header.getByRole("combobox", { name: "Preview style" }).click()
  await page.getByRole("option", { name: /^lyra$/i }).click()
  await toggle.click()
  await expect(
    page.locator('[data-registry-path="ui/switch.tsx"]')
  ).toHaveAttribute("data-source-style", "lyra")

  await page.goto("/docs/components/button/")
  await expect(root).toHaveAttribute("data-docs-style", "lyra")
  await expect(root).toHaveClass(/dark/)
  await expect(toggle).toHaveAttribute("aria-pressed", "true")
  // The saved style reaches the source when the appearance control mounts.
  const source = page.locator('[data-registry-path="ui/button.tsx"]')
  await expect(source).toHaveAttribute("data-source-style", "lyra")

  // On a slow connection a source can arrive after that, in the default style.
  await source.evaluate((figure) => {
    figure.dataset.sourceStyle = "rhea"
    document.dispatchEvent(new Event("DOMContentLoaded"))
  })
  await expect(source).toHaveAttribute("data-source-style", "lyra")
  await expect(source.locator("[data-copy-button]")).toBeEnabled()
})

test("loads only the chosen style's stylesheet, before the first paint @smoke", async ({
  page
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "solid-ui-appearance",
      JSON.stringify({ style: "lyra", mode: "light" })
    )
  )
  await page.goto("/docs/components/button/")
  const themeSheets = await page.evaluate((names) => {
    const theme = new RegExp(`/(${names.join("|")})\\.[^/]*\\.css$`)
    return performance.getEntriesByType("resource").flatMap((entry) => {
      const match = new URL(entry.name).pathname.match(theme)
      return match
        ? [
            {
              style: match[1],
              blocking: (entry as PerformanceResourceTiming)
                .renderBlockingStatus
            }
          ]
        : []
    })
  }, styles)
  expect(themeSheets).toEqual([{ style: "lyra", blocking: "blocking" }])

  const header = page.locator("[data-docs-header]")
  // A click before hydration opens nothing.
  await expect(header.locator("astro-island[ssr]")).toHaveCount(0)
  await header.getByRole("combobox", { name: "Preview style" }).click()
  await page.getByRole("option", { name: /^vega$/i }).click()
  await expect(page.locator("html")).toHaveAttribute("data-docs-style", "vega")
  // The new style's stylesheet replaces the old one.
  const links = page.locator("link[data-docs-theme]")
  await expect(links).toHaveCount(1)
  await expect(links).toHaveAttribute("href", /\/vega\.[^/]*\.css$/)

  // A style whose stylesheet fails to load keeps the current one.
  await page.route(/\/nova\.[^/]*\.css$/, (route) => route.abort())
  const failed = page.waitForEvent("requestfailed")
  await page
    .locator("[data-docs-header]")
    .getByRole("combobox", { name: "Preview style" })
    .click()
  await page.getByRole("option", { name: /^nova$/i }).click()
  await failed
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve))
  )
  await expect(page.locator("html")).toHaveClass(/style-vega/)
  await expect(links).toHaveCount(1)
  await expect(links).toHaveAttribute("href", /\/vega\.[^/]*\.css$/)
})

test("shapes the docs controls like the style's own buttons", async ({
  page
}) => {
  await page.goto("/docs/components/button/")
  await expect(
    page.locator("[data-docs-header] astro-island[ssr]")
  ).toHaveCount(0)
  await expect(
    page.locator("[data-docs-copy-page] astro-island[ssr]")
  ).toHaveCount(0)
  // Read the settled values, not a frame of the buttons' transition.
  await page.addStyleTag({ content: "* { transition: none !important }" })
  const previews = page.locator("[data-slot=component-preview]")
  const sizes = previews.nth(1)
  const shape = (locator: Locator) =>
    locator.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        height: style.height,
        padding: style.paddingInlineStart,
        radius: style.borderTopLeftRadius
      }
    })
  // Each docs control next to the example button of the same size.
  const groups = [
    {
      example: previews.first().getByRole("button", { name: "Button" }),
      controls: [
        page.getByRole("button", { name: "Search documentation" }),
        page.getByRole("link", { name: /^Solid UI on GitHub/ }),
        page.getByRole("button", { name: "Copy Page", exact: true }),
        page.getByRole("button", { name: "View Code" }).first()
      ]
    },
    {
      example: previews.first().getByRole("button", { name: "Submit" }),
      controls: [
        page.getByRole("button", { name: "Toggle theme" }),
        page.getByRole("link", { name: /^Next page/ }).first()
      ]
    },
    {
      example: sizes.locator("[data-size=sm]"),
      controls: [page.getByRole("tab", { name: "pnpm" }).first()]
    },
    {
      example: sizes.locator("[data-size=icon-sm]"),
      controls: [
        page.getByRole("button", { name: "Copy command" }).first(),
        page
          .getByRole("button", { name: "Copy code" })
          .filter({ visible: true })
          .first()
      ]
    }
  ]

  for (const style of styles) {
    await switchAppearance(page, style)
    for (const { example, controls } of groups) {
      const expected = await shape(example)
      for (const control of controls)
        expect(await shape(control), style).toEqual(expected)
    }
    // Its left corners sit inside the Copy Page group.
    expect(
      (await shape(page.getByRole("button", { name: "Copy Page options" })))
        .height,
      style
    ).toBe((await shape(groups[1]!.example)).height)
  }
})

test("draws the docs frames, tabs and inline code like the style's parts", async ({
  page
}) => {
  await page.goto("/docs/components/tabs/")
  await page.addStyleTag({ content: "* { transition: none !important }" })
  // A bare Kbd reads the style's Kbd radius straight from the theme CSS.
  const kbd = page.locator("#kbd-probe")
  await page.evaluate(() => {
    const probe = document.createElement("kbd")
    probe.id = "kbd-probe"
    probe.className = "cn-kbd"
    document.body.append(probe)
  })
  const inlineCode = page.locator("article p code").first()
  const previews = page.locator("[data-slot=component-preview]")
  const preview = previews.first()
  const card = preview.locator("[data-slot=card]").first()
  const lineTab = previews.nth(1).getByRole("tab", { selected: true })
  const docsTab = page
    .locator("[data-slot=code-tabs][data-tabs-enhanced=true]")
    .getByRole("tab", { name: "Command", selected: true })
  const tab = (locator: Locator) =>
    locator.evaluate((element) => {
      const style = getComputedStyle(element)
      return [style.height, style.paddingInlineStart, style.fontSize]
    })
  const frames = [
    preview,
    // A code block on its own; inside a preview it sits flush.
    page
      .locator(
        "xpath=//figure[@data-rehype-pretty-code-figure][not(ancestor::*[@data-slot='component-preview'])]"
      )
      .filter({ visible: true })
      .first()
  ]
  const radius = (locator: Locator) =>
    locator.evaluate((element) => getComputedStyle(element).borderTopLeftRadius)

  for (const style of styles) {
    await switchAppearance(page, style)
    const expected = await radius(card)
    for (const frame of frames)
      expect(await radius(frame), style).toBe(expected)
    expect(await tab(docsTab), style).toEqual(await tab(lineTab))
    expect(await radius(inlineCode), style).toBe(await radius(kbd))
  }
})

test("opens a link to a heading below off-screen code on that heading", async ({
  page
}) => {
  // The browser skips code blocks off screen and estimates their height.
  await page.goto("/docs/components/sidebar/#theming")
  const top = () =>
    page
      .locator("#theming")
      .evaluate((heading) => heading.getBoundingClientRect().top)
  await expect.poll(top).toBeGreaterThan(0)
  expect(await top()).toBeLessThan(200)
})

test("fits a phone and opens the mobile navigation", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  for (const path of ["/create/", "/preview", "/docs/components/button/"]) {
    await page.goto(path)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth), {
        message: `${path} has no horizontal overflow`
      })
      .toBe(360)
  }
  await expect(
    page.locator("[data-docs-header] astro-island[ssr]")
  ).toHaveCount(0)
  await page.getByRole("button", { name: "Toggle menu" }).click()
  await page
    .getByRole("navigation", { name: "Mobile documentation" })
    .getByRole("link", { name: "Switch", exact: true })
    .click()
  await expect(
    page.getByRole("heading", { name: "Switch", level: 1 })
  ).toBeVisible()
})
