import { readdirSync } from "node:fs"

import { expect, test, type Page } from "@playwright/test"

type HydrationWindow = Window & {
  hydrateVisibleIslands: () => void
  serverNodes: HTMLElement[]
}

const pages = [
  "/",
  "/blocks/",
  "/create/",
  "/preview",
  "/docs/forms/formisch/",
  ...["components", "ai-elements"].flatMap((section) =>
    readdirSync(`apps/docs/dist/docs/${section}`, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => `/docs/${section}/${entry.name}/`)
      .sort()
  )
]

// `pnpm validate` hydrates these representative pages; `validate:full` all of
// them. Label serializes lazy data before Astro's own hydration bootstrap.
const smoke = [
  "/docs/components/button/",
  "/docs/components/combobox/",
  "/docs/components/dialog/",
  "/docs/components/label/",
  "/docs/ai-elements/prompt-input/"
]

// Records the server nodes and holds client:visible islands back until the test
// starts them all, without scrolling through the page.
async function recordServerNodes(page: Page) {
  await page.addInitScript(() => {
    const held: VoidFunction[] = []
    let released = false
    const NativeObserver = window.IntersectionObserver
    window.IntersectionObserver = class extends NativeObserver {
      #callback: IntersectionObserverCallback
      constructor(
        callback: IntersectionObserverCallback,
        options?: IntersectionObserverInit
      ) {
        super(callback, options)
        this.#callback = callback
      }
      override observe(target: Element) {
        if (!target.parentElement?.matches("astro-island[ssr]"))
          return super.observe(target)
        const enter = () =>
          this.#callback(
            [{ isIntersecting: true, target } as IntersectionObserverEntry],
            this
          )
        if (released) enter()
        else held.push(enter)
      }
    }
    // Runs before any module script, so before the first island hydrates.
    document.addEventListener("readystatechange", () => {
      if (document.readyState === "interactive")
        Object.assign(window, {
          serverNodes: [
            ...document.querySelectorAll("astro-island[ssr] [data-slot]")
          ]
        })
    })
    Object.assign(window, {
      hydrateVisibleIslands() {
        released = true
        for (const enter of held) enter()
      }
    })
  })
}

// One page visits the whole group, so shared scripts load and compile once.
async function expectHydration(page: Page, paths: string[], baseURL: string) {
  const problems: string[] = []
  let path = ""
  page.on("pageerror", ({ message }) => problems.push(`${path} ${message}`))
  page.on("console", (message) => {
    // Examples load avatars and photos from other sites, which can be down.
    const { url } = message.location()
    if (url.startsWith("http") && !url.startsWith(baseURL)) return
    if (message.type() === "error") problems.push(`${path} ${message.text()}`)
  })
  await recordServerNodes(page)

  for (path of paths) {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" })
    expect(response?.status(), path).toBe(200)
    const recorded = await page.evaluate(() => {
      const view = window as unknown as HydrationWindow
      view.hydrateVisibleIslands()
      return view.serverNodes.length
    })
    expect(recorded, `${path} has server-rendered islands`).toBeGreaterThan(0)
    await expect(
      page.locator("astro-island[ssr]"),
      `${path} hydrates every island`
    ).toHaveCount(0, { timeout: 30_000 })
    // Hydration has to claim the server's nodes, not render new ones. Avatar
    // fallbacks do go away, once their image loads, and a Token Input draws its
    // tokens itself.
    const replaced = await page.evaluate(() =>
      (window as unknown as HydrationWindow).serverNodes
        .filter((node) => !node.isConnected)
        .map((node) => node.dataset.slot)
        .filter(
          (slot) => slot !== "avatar-fallback" && slot !== "token-input-host"
        )
    )
    if (replaced.length)
      problems.push(`${path} replaced ${[...new Set(replaced)].join(", ")}`)
    if (
      await page.getByText("The component preview could not be loaded.").count()
    )
      problems.push(`${path} has a preview that failed to load`)
  }
  expect(problems).toEqual([])
}

test("hydrates representative docs pages @smoke", async ({ page, baseURL }) => {
  await expectHydration(page, smoke, baseURL!)
})

const groups = 4
const rest = pages.filter((path) => !smoke.includes(path))
for (let group = 0; group < groups; group++)
  test(`hydrates every other page (${group + 1}/${groups})`, async ({
    page,
    baseURL
  }) => {
    test.setTimeout(180_000)
    await expectHydration(
      page,
      rest.filter((_, index) => index % groups === group),
      baseURL!
    )
  })
