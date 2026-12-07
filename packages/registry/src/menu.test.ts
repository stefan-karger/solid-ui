import { describe, expect, it } from "vitest"

import { MENU_TRANSLUCENT_CLASSES, transformMenu } from "./menu.ts"

const source = `export const content = cn(
  "cn-menu-target cn-menu-translucent z-50 rounded-lg bg-popover animate-in",
  props.class
)`

describe("transformMenu", () => {
  it("removes both markers for the default menu color", () => {
    expect(transformMenu(source, "default")).toContain(
      '"z-50 rounded-lg bg-popover animate-in"'
    )
  })

  it("merges the surface of an inverted translucent menu over its background", () => {
    const output = transformMenu(source, "inverted-translucent")
    expect(output).toContain('"dark z-50 rounded-lg')
    for (const name of MENU_TRANSLUCENT_CLASSES.split(" "))
      expect(output).toContain(name)
    expect(output).not.toMatch(/\sbg-popover\s|cn-menu/)
  })
})
