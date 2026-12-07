// @vitest-environment node
import { globSync, readFileSync } from "node:fs"

import { prepareRegistrySource } from "@solid-ui/registry/source"
import { expect, it } from "vitest"

// build-registry.ts prepares every registry file in every style and fails on
// leftover markers, so this only checks what the output looks like.
it("rewrites aliases and expands style classes, also from nested blocks", async () => {
  const { code } = await prepareRegistrySource(
    `import { Button } from "~/registry/ui/button"\r\nexport default () => <Button class="flex cn-missing cn-button grid" />\r\n`,
    {
      registryPath: "examples/demo.tsx",
      styleName: "test",
      styleCss: `
@layer components {
  .cn-button {
    @supports (color: red) { color: red; }
    @apply rounded-md;
    @apply text-sm [&_svg:not([class*='size-'])]:size-4;
  }
}`
    }
  )
  expect(code).toBe(
    `import { Button } from "~/components/ui/button"\nexport default () => <Button class="flex rounded-md text-sm [&_svg:not([class*='size-'])]:size-4 grid" />`
  )
})

it("hides inline icons from assistive technology unless they are named", () => {
  const files = globSync("apps/docs/src/registry/**/*.tsx", {
    exclude: ["**/*.test.tsx"]
  })
  expect(files.length).toBeGreaterThan(100)
  const unlabeled = files.filter((file) =>
    [...readFileSync(file, "utf8").matchAll(/<svg\b[^>]*>/g)].some(
      ([svg]) => !/aria-hidden="true"|aria-label=|\{\.\.\.props\}/.test(svg)
    )
  )
  expect(unlabeled).toEqual([])
})
