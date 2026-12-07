import { describe, expect, it } from "vitest"

import { appearanceKey, colorModeBootstrap, readAppearance } from "./appearance"

describe("documentation appearance", () => {
  it("falls back when the saved appearance is missing, corrupt or blocked", () => {
    expect(readAppearance({ getItem: () => null }, true)).toEqual({
      style: "nova",
      mode: "dark"
    })
    const fallback = { style: "nova", mode: "light" }
    for (const saved of ['{"style":"unknown","mode":"oops"}', "broken"])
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
