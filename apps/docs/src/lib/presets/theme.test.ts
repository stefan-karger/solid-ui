// @vitest-environment node
import { presetOptions } from "@solid-ui/registry/preset"
import { describe, expect, it } from "vitest"

import { fontGroups } from "./theme"

describe("create picker data", () => {
  it("groups every supported font once", () => {
    const grouped = fontGroups.flatMap((group) => group.fonts)
    expect([...grouped].sort()).toEqual([...presetOptions.font].sort())
  })
})
