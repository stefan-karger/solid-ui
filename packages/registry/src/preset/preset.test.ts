import { describe, expect, it } from "vitest"

import { resolvePresetTheme } from "../theme/index.ts"
import { decodePreset, defaultPreset, encodePreset } from "./codec.ts"
import { DEFAULT_PRESETS } from "./defaults.ts"
import { normalizePreset } from "./normalize.ts"

describe("shadcn presets", () => {
  it("decodes the upstream example, reading other icon libraries as Lucide", () => {
    const preset = decodePreset("b2Whd5Ob2")
    expect(preset).toEqual({
      iconLibrary: "lucide",
      style: "sera",
      baseColor: "mist",
      theme: "cyan",
      chartColor: "fuchsia",
      font: "geist",
      fontHeading: "inherit",
      radius: "none",
      menuAccent: "subtle",
      menuColor: "default"
    })
    expect(decodePreset("b2Whd5fe4")).toEqual(preset)
  })

  it("keeps Solar apart from the libraries in shadcn's codes", () => {
    const solar = { ...defaultPreset, iconLibrary: "solar" } as const
    expect(decodePreset(encodePreset(solar))).toEqual(solar)
  })

  it("accepts the zero code and rejects unsupported or malformed codes", () => {
    expect(decodePreset("b0")).toEqual(defaultPreset)
    for (const code of [
      "",
      "b",
      "a0",
      "c0",
      "b2+W",
      "bzzzzzzzzz",
      "b0000000000"
    ])
      expect(decodePreset(code)).toBeNull()
  })

  it("keeps translucent accents subtle and applies the radius limits of each style", () => {
    const config = {
      ...defaultPreset,
      theme: "blue",
      menuAccent: "bold",
      menuColor: "inverted-translucent"
    } as const
    const theme = resolvePresetTheme(config)
    expect(theme.translucentMenu).toBe(true)
    expect(theme.light.accent).not.toBe(theme.light.primary)
    expect(
      resolvePresetTheme({ ...config, style: "lyra", radius: "large" }).radius
    ).toBe("0px")
    expect(
      resolvePresetTheme({ ...config, style: "rhea", radius: "large" }).radius
    ).toBe("0.625rem")
  })

  it("uses the selected base when a palette isn't available for it", () => {
    const mist = { ...defaultPreset, baseColor: "mist" } as const
    expect(
      resolvePresetTheme({ ...mist, theme: "gray", chartColor: "stone" }).light
    ).toEqual(
      resolvePresetTheme({ ...mist, theme: "mist", chartColor: "mist" }).light
    )
  })
})

describe("preset input", () => {
  it("normalizes colors, radius and menu accent like the Create page", () => {
    expect(
      normalizePreset({
        ...defaultPreset,
        style: "lyra",
        baseColor: "gray",
        theme: "stone",
        chartColor: "gray",
        radius: "large",
        menuColor: "default-translucent",
        menuAccent: "bold"
      })
    ).toMatchObject({
      baseColor: "neutral",
      theme: "neutral",
      chartColor: "neutral",
      radius: "none",
      menuAccent: "subtle"
    })
  })
})

describe("default presets", () => {
  it("has one normalized preset per style that survives a round trip", () => {
    for (const [style, { preset }] of Object.entries(DEFAULT_PRESETS)) {
      expect(preset.style).toBe(style)
      expect(normalizePreset(preset)).toEqual(preset)
      expect(decodePreset(encodePreset(preset))).toEqual(preset)
    }
  })
})
