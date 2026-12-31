// @vitest-environment node
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { expect, it } from "vitest"

const read = (path: string) =>
  JSON.parse(readFileSync(resolve(path), "utf8")) as Record<
    "dependencies" | "devDependencies",
    Record<string, string>
  >

it("tests with the Solid and UI SDK builds the docs ship", () => {
  const { devDependencies } = read("package.json")
  const { dependencies } = read("apps/docs/package.json")
  for (const name of ["solid-js", "@solidjs/web"])
    expect(devDependencies[name]).toBe(dependencies[name])
  expect(dependencies["@solidjs/web"]).toBe(dependencies["solid-js"])
  // An override for another solid-js or plugin version silently stops applying.
  const workspace = readFileSync(resolve("pnpm-workspace.yaml"), "utf8")
  const solid = dependencies["solid-js"]
  expect(workspace).toContain(
    `"solid-js@${solid}>@solidjs/signals": "${solid}"`
  )
  const plugin = devDependencies["@solidjs/vite-plugin"]
  const [compiler, babel] = ["compiler", "babel-plugin"].map(
    (name) =>
      workspace
        .split(`"@solidjs/vite-plugin@${plugin}>@solidjs/${name}": `)[1]
        ?.split("\n")[0]
  )
  expect(compiler).toBeDefined()
  expect(compiler).toBe(babel)
  expect(dependencies["@ui-sdk/core"]).toBe(dependencies["@ui-sdk/solid"])
})
