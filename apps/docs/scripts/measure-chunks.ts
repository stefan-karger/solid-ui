// Loads every page of a docs build in Chromium, scrolls to the end and reports
// the requests, the gzipped JS and the islands left unhydrated per page.
// Usage: node apps/docs/scripts/measure-chunks.ts [apps/docs/dist]
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { extname, join, relative, sep } from "node:path"
import { gzipSync } from "node:zlib"

import { chromium, type Browser } from "@playwright/test"

const dist = process.argv[2] ?? "apps/docs/dist"
const ORIGIN = "http://docs.test"
const TYPES: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2"
}

function pages(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return pages(path)
    if (entry.name !== "index.html") return []
    const route = relative(dist, dir).split(sep).join("/")
    return [route ? `/${route}/` : "/"]
  })
}

function fileOf(pathname: string) {
  const path = decodeURIComponent(pathname)
  const candidates = path.endsWith("/")
    ? [`${path}index.html`]
    : [path, `${path}/index.html`]
  return candidates
    .map((candidate) => join(dist, candidate))
    .find((file) => existsSync(file) && statSync(file).isFile())
}

const gzipped = new Map<string, number>()
function gzipSize(file: string) {
  let size = gzipped.get(file)
  if (size === undefined) {
    size = gzipSync(readFileSync(file), { level: 9 }).length
    gzipped.set(file, size)
  }
  return size
}

async function measure(browser: Browser, route: string) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 }
  })
  const page = await context.newPage()
  const files = new Set<string>()
  const errors: string[] = []
  let lastRequest: number
  await page.route("**/*", async (request) => {
    lastRequest = Date.now()
    const url = new URL(request.request().url())
    if (url.origin !== ORIGIN) return request.abort()
    const file = fileOf(url.pathname)
    if (!file) return request.fulfill({ status: 404, body: "" })
    files.add(file)
    return request.fulfill({
      body: readFileSync(file),
      contentType: TYPES[extname(file)] ?? "application/octet-stream"
    })
  })
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto(ORIGIN + route, { waitUntil: "load" })
  // Off-screen code blocks take their real height once reached, so the page
  // grows while it scrolls.
  let height = 0
  for (let y = 0; y <= height; y += 700) {
    height = await page.evaluate((top) => {
      window.scrollTo(0, top)
      return document.body.scrollHeight
    }, y)
    await page.waitForTimeout(60)
  }
  lastRequest = Date.now()
  while (Date.now() - lastRequest < 800) await page.waitForTimeout(100)
  // The home page hides some showcase columns at this width. Their islands
  // hydrate once the window is wide enough to show them.
  const unhydrated = await page.evaluate(
    () =>
      [...document.querySelectorAll("astro-island[ssr]")].filter((island) =>
        island.firstElementChild?.checkVisibility()
      ).length
  )
  await context.close()
  const js = [...files].filter((file) => file.endsWith(".js"))
  return {
    errors,
    jsKb: js.reduce((sum, file) => sum + gzipSize(file), 0) / 1024,
    requests: files.size,
    route,
    unhydrated
  }
}

function stats(values: number[]) {
  const sorted = values.toSorted((a, b) => a - b)
  const at = (q: number) =>
    Math.round(sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)] ?? 0)
  return `min ${at(0)} · median ${at(0.5)} · p90 ${at(0.9)} · p99 ${at(0.99)} · max ${at(1)}`
}

const routes = pages(dist).sort()
const browser = await chromium.launch()
const results: Awaited<ReturnType<typeof measure>>[] = []
let next = 0
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (next < routes.length) {
      const route = routes[next++]
      if (route) results.push(await measure(browser, route))
    }
  })
)
await browser.close()

console.log(`${results.length} pages in ${dist}`)
console.log(`Requests per page: ${stats(results.map((r) => r.requests))}`)
console.log(`JS per page, KB gzip: ${stats(results.map((r) => r.jsKb))}`)
console.log(
  `Islands left unhydrated: ${results.reduce((sum, r) => sum + r.unhydrated, 0)}`
)
for (const result of results.filter((r) => r.errors.length > 0))
  console.log(`${result.route}: ${result.errors.join(" | ")}`)
