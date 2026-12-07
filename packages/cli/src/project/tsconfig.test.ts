import path from "node:path"

import { describe, expect, it } from "vitest"

import { createProject, TEMPLATE_TSCONFIG } from "../../test/project"
import { findAppTsConfig, resolveAlias } from "./tsconfig"

describe("tsconfig", () => {
  it("follows a solution-style tsconfig to the one that includes src", () => {
    const cwd = createProject({
      files: {
        "tsconfig.json": `{
  "files": [],
  "references": [{ "path": "./tsconfig.node.json" }, { "path": "./tsconfig.app.json" }]
}`,
        "tsconfig.node.json": `{ "include": ["vite.config.ts"] }`,
        "tsconfig.app.json": TEMPLATE_TSCONFIG.replace(
          '  "compilerOptions"',
          '  "include": ["src"],\n  "compilerOptions"'
        )
      }
    })
    expect(path.basename(findAppTsConfig(cwd)!.path)).toBe("tsconfig.app.json")
  })

  it("resolves aliases against baseUrl when a project still sets it", () => {
    const cwd = createProject({
      files: {
        "tsconfig.json": `{ "compilerOptions": { "baseUrl": "src", "paths": { "@/*": ["*"] } } }`
      }
    })
    expect(resolveAlias(findAppTsConfig(cwd)!, "@/lib/utils")).toBe(
      path.join(cwd, "src", "lib", "utils")
    )
    expect(resolveAlias(findAppTsConfig(cwd)!, "~/lib/utils")).toBeNull()
  })
})
