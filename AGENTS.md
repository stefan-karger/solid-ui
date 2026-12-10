# Project instructions

Before using UI SDK, follow the ui-sdk skill if installed and read
`apps/docs/node_modules/@ui-sdk/solid/docs/llms.txt`. Read the relevant component
pages under `docs/components`. For a new primitive, search `docs/core.md` by heading
and read `docs/rendering.md`.

Keep `solid-js`, `@solidjs/web` and the signals package at `2.0.5`, and both compiler
backends at `2.0.4`, the patch released with it. The docs and pinned upstream Astro
packages must use the same versions.
Build the Astro PR packages with `pnpm astro:build`; `pnpm astro:check` verifies
the source hashes and reproducible archives. See `vendor/astro-solid/README.md`.

Import each SDK part module as a namespace, `import * as DialogPrimitive from
"@ui-sdk/solid/dialog"`, and use its parts by their SDK names
(`DialogPrimitive.DialogTrigger`), as shadcn's UI SDK base does. Helper modules
without parts (`primitive`, `shortcuts`, `async-options`) and `@ui-sdk/core`
keep named imports. Compose the parts directly rather than introducing
`Primitive.Root` maps. Use SDK `render` for
composition and explicit collection children. Edit the theme CSS directly in
`apps/docs/src/registry/styles`. The docs and registry source export both use
these styles. Shared Tailwind utilities live in
`apps/docs/src/registry/lib/style-utilities.css`.

Whenever changing the Solid 2 Astro adapter, compare its implementation and tests
with Astro's official integration and renderer:

- https://github.com/withastro/astro/tree/main/packages/integrations/solid
- https://github.com/withastro/astro/tree/main/packages/renderers/solid-js
- https://github.com/withastro/astro/tree/main/packages/astro/test

Record the upstream revision and intentional Solid 2 differences in `vendor/astro-solid/README.md`. Add a failing regression test before fixing adapter behavior. Run
`pnpm validate:full` before handing back an adapter change.

## Validation

`pnpm validate` is the fast loop (about half a minute): Astro hashes, format, lint,
types, unit tests and builds run in parallel, then the browser tests tagged `@smoke`
against the built docs. Run it after each step. Run a single browser spec with
`pnpm test:e2e tests/<name>.spec.ts` after a build. Run `pnpm validate:full`, which
runs every browser test (about a minute with a cached build), once at the end of a
plan, a larger task or a loop, and before handing back changes to the adapter, the
themes or shared docs rendering. Tag a browser test `@smoke` in its title only
when it guards a core path in a few seconds. A browser test loads each page once:
check every state in place rather than reloading per case.

Add a test only when it catches a plausible break in this repo's own code that
types, lint and the build miss. Don't test UI SDK, Solid, Astro or browser
behavior, and don't pin pixels, colors, copy, class lists or versions that change
on purpose. `tests/docs.spec.ts` already loads every component page and fails on
console errors, islands that don't hydrate and replaced server nodes.

## solidui-cli

The CLI never changes the version of a package a project already has without
asking. `--yes` is the consent only where the components need it: the
requirements below their tested ranges and the exact UI SDK beta. Any other
installed version outside a tested range is kept with a warning.

init checks two requirements, `solid-js` and `tailwindcss`. Their ranges
start at the pin's minor, `^major.minor.0`: older patches are fine, a minor
can add features the components use. `@solidjs/web` follows `solid-js`, and a
Solid 2 app comes with Vite 8 and its plugin, so they aren't checked. Packages
the CLI installs start at the pin, `^<pin>`; UI SDK betas stay pinned to one
build. All of it comes from `packages/registry/src/versions/compute.ts`; run
`pnpm sync:versions` after changing a pin.

Test CLI changes against the local registry: run `pnpm --filter docs dev`, then
`SOLID_UI_REGISTRY_URL=http://localhost:4321 node packages/cli/dist/index.js init`
in a Solid 2 app after `pnpm --filter solidui-cli build`. REGISTRY.md describes
the shared package, the CLI and the registry format.
