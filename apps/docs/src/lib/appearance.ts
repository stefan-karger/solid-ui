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

export function applyAppearance(style: DocsStyle, mode: ColorMode) {
  const root = document.documentElement
  for (const name of styles)
    root.classList.toggle(`style-${name}`, name === style)
  applyColorMode(mode)
  root.dataset.docsStyle = style
  window.dispatchEvent(
    new CustomEvent("solid-ui:appearance", { detail: { style, mode } })
  )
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
  const styleScript = `
    const styles = ${JSON.stringify(styles)};
    const style = styles.includes(saved?.style)
      ? saved.style
      : ${JSON.stringify(defaultStyle)};
    for (const name of styles) root.classList.toggle("style-" + name, name === style);
    root.dataset.docsStyle = style;`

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
