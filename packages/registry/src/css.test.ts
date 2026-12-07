import { describe, expect, it } from "vitest"

import { createSolidUiCss, createThemeCss, solidUiCssPackages } from "./css.ts"
import { decodePreset } from "./preset/codec.ts"

const utilitiesCss = `/*! license */\r\n@custom-variant data-open (&:where([data-open]));\r\n`

describe("createThemeCss", () => {
  it("follows the preset's colors, radius, heading font and menu accent", () => {
    const preset = decodePreset("b8OmeHVSIb")!
    const css = createThemeCss(preset)
    expect(css).toContain("--radius: 0.875rem;")
    expect(css).toContain(".dark {\n  --background:")
    expect(css).toContain(
      '--font-heading: "Instrument Serif", ui-serif, Georgia, serif;'
    )
    const accent = css.match(/:root \{[^}]*\n {2}--accent: ([^;]+);/)?.[1]
    const primary = css.match(/:root \{[^}]*\n {2}--primary: ([^;]+);/)?.[1]
    expect(accent).toBe(primary)
  })
})

describe("createSolidUiCss", () => {
  it("imports its packages first and embeds the utilities unchanged", () => {
    const preset = decodePreset("b8OmeHVSIb")!
    const css = createSolidUiCss({
      preset,
      utilitiesCss,
      appCss: "src/App.css"
    })
    expect(solidUiCssPackages(preset)).toEqual([
      "tw-animate-css",
      "@fontsource-variable/inter",
      "@fontsource/instrument-serif"
    ])
    const firstRule = css.indexOf("@custom-variant")
    expect(css.lastIndexOf("@import")).toBeLessThan(firstRule)
    expect(css).toContain(
      "/*! license */\n@custom-variant data-open (&:where([data-open]));\n\n:root {"
    )
  })
})
