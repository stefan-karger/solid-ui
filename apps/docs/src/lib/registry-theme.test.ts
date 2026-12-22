// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

import { createThemeCss } from "@solid-ui/registry/css"
import { MENU_TRANSLUCENT_CLASSES } from "@solid-ui/registry/menu"
import { defaultPreset } from "@solid-ui/registry/preset"
import { describe, expect, it } from "vitest"

import { styles } from "./appearance"

describe("registry themes", () => {
  const styleCss = (style: string) =>
    readFileSync(
      resolve(`apps/docs/src/registry/styles/style-${style}.css`),
      "utf8"
    )

  it("writes parent variants before dark:", () => {
    // Nested theme scopes compile `dark:group-*` to a selector that never matches.
    for (const style of styles)
      expect({
        style,
        variants: styleCss(style).match(/\sdark:(?:group|peer|in)-\S+/g) ?? []
      }).toEqual({ style, variants: [] })
  })

  it("defines the grid and filter classes in every style", () => {
    // The export drops a class that a style lacks without a word.
    const used = new Set(
      ["data-grid", "data-grid-cells", "data-grid-controls", "filters"]
        .map((name) =>
          readFileSync(resolve(`apps/docs/src/registry/ui/${name}.tsx`), "utf8")
        )
        .join("\n")
        .match(/\bcn-(?:data-grid|filter|command-flush)[a-z-]*/g)
    )
    expect(used.size).toBeGreaterThan(5)
    for (const style of styles) {
      const css = styleCss(style)
      expect({
        style,
        missing: [...used].filter((name) => !css.includes(`.${name} {`))
      }).toEqual({ style, missing: [] })
    }
  })

  it("uses the CLI's translucent menu classes", () => {
    for (const style of styles) {
      const css = styleCss(style)
      const rule = css.slice(css.indexOf(".cn-menu-translucent {"))
      expect({
        style,
        classes: rule.match(/@apply\s+([^;]+);/)?.[1]?.trim()
      }).toEqual({ style, classes: MENU_TRANSLUCENT_CLASSES })
    }
  })

  it("maps every theme color the registry components use", () => {
    const docsTokens = [
      ...readFileSync(
        resolve("apps/docs/src/styles/global.css"),
        "utf8"
      ).matchAll(/--color-([a-z0-9-]+):/g)
    ].map((match) => match[1]!)
    const installed = new Set(
      [...createThemeCss(defaultPreset).matchAll(/--color-([a-z0-9-]+):/g)].map(
        (match) => match[1]!
      )
    )
    const sources = [
      ...styles.map(styleCss),
      ...["ui", "lib", "hooks", "components"].flatMap((dir) =>
        readdirSync(resolve(`apps/docs/src/registry/${dir}`))
          .filter((file) => /\.(?:tsx?|css)$/.test(file))
          .map((file) =>
            readFileSync(
              resolve(`apps/docs/src/registry/${dir}/${file}`),
              "utf8"
            )
          )
      )
    ].join("\n")
    const prefix =
      "(?:bg|text|border|border-[trblxyse]|ring|ring-offset|outline|fill|stroke|from|via|to|shadow|divide|caret|accent|decoration|placeholder)"
    const used = docsTokens.filter((token) =>
      new RegExp(`(?:^|[\\s:"'\`!(])${prefix}-${token}(?![a-z0-9-])`).test(
        sources
      )
    )
    expect(used.length).toBeGreaterThan(10)
    expect(used.filter((token) => !installed.has(token))).toEqual([])
  })
})
