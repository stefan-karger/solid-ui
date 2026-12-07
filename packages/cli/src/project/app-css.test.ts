import { describe, expect, it } from "vitest"

import { patchAppCss } from "./app-css"

describe("patchAppCss", () => {
  it("is idempotent and keeps the app's own styles, @charset and CRLF line endings", () => {
    const css = `@charset "utf-8";\r\n@import url("tailwindcss") source(none);\r\n\r\nbody { margin: 0; }\r\n`
    const once = patchAppCss(css)
    expect(once).toBe(
      `@charset "utf-8";\r\n@layer ui-sdk;\r\n\r\n@import url("tailwindcss") source(none);\r\n@import "./solid-ui.css";\r\n\r\nbody { margin: 0; }\r\n`
    )
    expect(patchAppCss(once)).toBe(once)
  })

  it("keeps the import a formatter rewrote with single quotes", () => {
    const css = `@layer ui-sdk;\n@import "tailwindcss";\n@import './solid-ui.css';\n`
    expect(patchAppCss(css)).toBe(css)
  })
})
