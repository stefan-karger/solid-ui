import { isStyle, styles, type Style } from "@solid-ui/registry/styles"

export { styles }
export type DocsStyle = Style
export type ColorMode = "light" | "dark"
export const appearanceKey = "solid-ui-appearance"

export const isDocsStyle = isStyle

// Until a visitor picks otherwise, the docs show Rhea in light mode,
// whatever the system's color scheme.
export const defaultStyle: DocsStyle = "rhea"
export const defaultMode: ColorMode = "light"

// Each style is its own stylesheet, and a page loads only the chosen one:
// with all of them, every style recalculation matched each element against
// the rules of all eight styles.
const themeUrls = import.meta.glob<string>("../styles/themes/*.css", {
  query: "?url",
  import: "default",
  eager: true
})
export const themeStylesheets = Object.fromEntries(
  Object.entries(themeUrls).map(([path, url]) => [
    path.slice(path.lastIndexOf("/") + 1, -".css".length),
    url
  ])
) as Record<DocsStyle, string>

export function readAppearance(storage: Pick<Storage, "getItem">): {
  style: DocsStyle
  mode: ColorMode
} {
  try {
    const saved = JSON.parse(storage.getItem(appearanceKey) ?? "null")
    return {
      style: isDocsStyle(saved?.style) ? saved.style : defaultStyle,
      mode:
        saved?.mode === "dark" || saved?.mode === "light"
          ? saved.mode
          : defaultMode
    }
  } catch {
    return { style: defaultStyle, mode: defaultMode }
  }
}

export function applyColorMode(mode: ColorMode) {
  const root = document.documentElement
  root.classList.toggle("dark", mode === "dark")
  root.style.colorScheme = mode
  root.dataset.colorMode = mode
}

// Fetches every style's stylesheet into the cache ahead of a switch. Calls
// after the first find the links in place and add nothing.
export function prefetchThemeStylesheets() {
  for (const href of Object.values(themeStylesheets)) {
    if (document.head.querySelector(`link[href="${href}"]`)) continue
    const link = document.createElement("link")
    link.rel = "prefetch"
    link.href = href
    document.head.append(link)
  }
}

// Resolves with whether the style's stylesheet is in the page, so its class
// never applies before its rules. A failed link leaves, and the next request
// tries again.
export function loadThemeStylesheet(style: DocsStyle) {
  const href = themeStylesheets[style]
  let link = document.querySelector<HTMLLinkElement>(
    `link[data-docs-theme][href="${href}"]`
  )
  if (link?.sheet) return Promise.resolve(true)
  if (!link) {
    link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = href
    link.dataset.docsTheme = ""
    document.head.append(link)
  }
  const loading = link
  return new Promise<boolean>((resolve) => {
    loading.addEventListener("load", () => resolve(true), { once: true })
    loading.addEventListener(
      "error",
      () => {
        loading.remove()
        resolve(false)
      },
      { once: true }
    )
  })
}

// Swaps the style's class in and every other style's stylesheet out.
export function switchThemeStylesheet(style: DocsStyle) {
  const root = document.documentElement
  for (const link of document.querySelectorAll("link[data-docs-theme]"))
    if (link.getAttribute("href") !== themeStylesheets[style]) link.remove()
  for (const name of styles)
    root.classList.toggle(`style-${name}`, name === style)
}

let requestedStyle: DocsStyle | undefined

export function applyAppearance(style: DocsStyle, mode: ColorMode) {
  applyColorMode(mode)
  requestedStyle = style
  void loadThemeStylesheet(style).then((loaded) => {
    // A later choice wins over one whose stylesheet loaded after it, and a
    // style whose stylesheet failed keeps the current one.
    if (!loaded || requestedStyle !== style) return
    switchThemeStylesheet(style)
    document.documentElement.dataset.docsStyle = style
    window.dispatchEvent(
      new CustomEvent("solid-ui:appearance", { detail: { style, mode } })
    )
  })
}

export function saveAppearance(style: DocsStyle, mode: ColorMode) {
  try {
    localStorage.setItem(appearanceKey, JSON.stringify({ style, mode }))
  } catch {
    /* Storage may be disabled by the browser. */
  }
  applyAppearance(style, mode)
}

function createAppearanceBootstrap(includeStyle: boolean) {
  // document.write inserts the link while the parser runs, so the chosen
  // style blocks the first paint in every browser and no other style loads.
  const styleScript = `
    const stylesheets = ${JSON.stringify(themeStylesheets)};
    const style = Object.hasOwn(stylesheets, saved?.style)
      ? saved.style
      : ${JSON.stringify(defaultStyle)};
    for (const name in stylesheets) root.classList.toggle("style-" + name, name === style);
    root.dataset.docsStyle = style;
    document.write('<link rel="stylesheet" data-docs-theme href="' + stylesheets[style] + '">');`

  return `(() => {
    const root = document.documentElement;
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(${JSON.stringify(appearanceKey)}) || "null");
    } catch {}
    const mode = saved?.mode === "light" || saved?.mode === "dark"
      ? saved.mode
      : ${JSON.stringify(defaultMode)};
    ${includeStyle ? styleScript : ""}
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
    root.dataset.colorMode = mode;
  })()`
}

export const appearanceBootstrap = createAppearanceBootstrap(true)
export const colorModeBootstrap = createAppearanceBootstrap(false)
