import { describe, expect, it } from "vitest"

import {
  appearanceBootstrap,
  appearanceKey,
  colorModeBootstrap,
  readAppearance,
  styles,
  themeStylesheets
} from "./appearance"

describe("documentation appearance", () => {
  it("has a stylesheet for every style", () => {
    expect(Object.keys(themeStylesheets).toSorted()).toEqual(styles.toSorted())
  })

  it("bootstraps the saved style's stylesheet and class", () => {
    const root = document.documentElement
    localStorage.setItem(appearanceKey, '{"style":"mira","mode":"dark"}')
    new Function(appearanceBootstrap)()
    expect(root.classList.value).toBe("style-mira dark")
    expect(
      document.querySelector("link[data-docs-theme]")?.getAttribute("href")
    ).toBe(themeStylesheets.mira)
  })

  it("falls back when the saved appearance is missing, corrupt or blocked", () => {
    const fallback = { style: "rhea", mode: "light" }
    for (const saved of [null, '{"style":"unknown","mode":"oops"}', "broken"])
      expect(readAppearance({ getItem: () => saved })).toEqual(fallback)
    expect(
      readAppearance({
        getItem: () => {
          throw new Error("blocked")
        }
      })
    ).toEqual(fallback)
  })

  it("bootstraps the saved color mode without switching the preset style", () => {
    const root = document.documentElement
    root.classList.add("dark", "style-sera")
    localStorage.setItem(appearanceKey, '{"style":"mira","mode":"light"}')
    new Function(colorModeBootstrap)()
    expect(root.classList.value).toBe("style-sera")
    expect(root.dataset.colorMode).toBe("light")
  })
})
