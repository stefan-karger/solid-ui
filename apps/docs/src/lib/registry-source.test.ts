// @vitest-environment node
import { globSync, readFileSync } from "node:fs"

import { prepareRegistrySource } from "@solid-ui/registry/source"
import { expect, it } from "vitest"

// build-registry.ts prepares every registry file in every style and fails on
// leftover markers, so this only checks what the output looks like.
it("rewrites aliases and expands style classes, also from nested blocks", async () => {
  const { code } = await prepareRegistrySource(
    `import { Button } from "~/registry/ui/button"\r\nexport default () => <Button class="flex cn-missing cn-button gap-2" />\r\n`,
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
    `import { Button } from "~/components/ui/button"\nexport default () => <Button class="flex rounded-md text-sm [&_svg:not([class*='size-'])]:size-4 gap-2" />`
  )
})

it("keeps the last of two conflicting utilities from style classes", async () => {
  const { code } = await prepareRegistrySource(
    `// The group's ring
<input class="cn-input cn-group-input" />
// the input's`,
    {
      registryPath: "ui/demo.tsx",
      styleName: "test",
      styleCss: `
.cn-input { @apply h-8 focus-visible:ring-3; }
.cn-group-input { @apply focus-visible:ring-0; }`
    }
  )
  expect(code).toBe(`// The group's ring
<input class="h-8 focus-visible:ring-0" />
// the input's`)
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
