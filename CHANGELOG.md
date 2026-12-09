# 2026-12-09

Added Tree, a project extension on UI SDK's tree, with single and multiple selection,
checkboxes, navigation links and children loaded when a branch opens.
The registry contains 76 UI components and 546 examples.

Added Autocomplete, a project extension on UI SDK's autocomplete, with grouped suggestions,
match highlighting, inline completion and suggestions loaded while typing.
The registry contains 75 UI components and 541 examples.

# 2026-12-08

Added Kanban, a project extension on UI SDK's `createTransfer`, with cards that move within
and between columns by pointer and keyboard, handles and column limits.
The registry contains 74 UI components and 535 examples.

Added Sortable, a project extension on UI SDK's `createReorder`, for lists, rows and grids,
with a handle, a dragged copy and keyboard moves.
The registry contains 73 UI components and 532 examples.

Added Color Picker, a project extension on UI SDK's color picker, with an area, channel
sliders and inputs, presets, an eyedropper and OKLCH.
The registry contains 72 UI components and 529 examples.

Added Time Picker, a project extension on UI SDK's time input and listbox, with a typed
field, columns in a popover, minute steps and time limits.
The registry contains 71 UI components and 523 examples.

Added Timeline, a project extension on UI SDK's timeline, vertical or horizontal, with a
status for each event and dots, icons or avatars on the line.
The registry contains 70 UI components and 518 examples.

Added Rating, a project extension on UI SDK's rating, with whole and half stars, partial
fills for averages and custom icons.
The registry contains 69 UI components and 512 examples.

Signature Pad can redo, and exports PNG, JPEG, SVG and path data without a dependency.
Images are cropped to the signature. `signatureToSvg` and `signatureToBlob` do the same
for a saved value. A pen takes over from a palm that touched the pad first, and the
context menu no longer interrupts a stroke. The undo example shows keyboard shortcuts.
Its form example is gone.

Added Stepper, File Upload and Number Field, project extensions without an upstream
counterpart. Each has a docs page with examples and an API reference. File Upload
wraps UI SDK's file input and reuses Attachment, Button and the Empty styles. Number
Field wraps UI SDK's number input and reuses Input Group. UI SDK has no stepper, so
Stepper is a primitive of its own, built with `definePrimitive` and `createParts`, with
styles for all eight themes. No dependency was added. The registry contains 68 UI
components and 506 examples.

`llms-full.txt` leaves out manual installation, migration prompts and table padding. It
goes from 452k to 354k characters, so new pages fit under its 450k limit.

# 2026-12-07

Added Signature Pad, a project extension without an upstream counterpart. It has a
docs page with five examples and an API reference, and styles for all eight themes. Its
value is SVG path data in the area's own units. The drawing uses pointer events
instead of UI SDK's `bindDrag`, which reports at most one move per frame, and adds no
dependency. The registry contains 65 UI components and 491 examples.

Updated Solid, its web runtime and signals to 2.0.5 and both compiler backends to
2.0.4, the patch released with it. Updated Astro to 7.4.14, Vite to 8.4.1,
tailwind-merge to 3.7.3, Valibot to 1.6.0 and the root tooling. UI SDK stays on
beta.24, its newest build. The Astro packages from PR #17891 are rebuilt with the
dependency versions Astro 7.4.14 uses; their source and patches are unchanged. The
official packages follow once Astro's hydration fix (withastro/astro#18923) is on npm.

On Yarn 2 or later, the commands the CLI suggests use `yarn dlx` instead of `npx`.

The test suite drops tests of UI SDK, Solid, Astro and browser behavior, style and
copy pins, duplicates, and checks the types or the registry build already make. Unit
tests went from 190 to 96 and browser tests from 145 to 25. The browser run takes
42 seconds instead of 2m25s, on one CI runner instead of three. Every component and AI
element page is still hydrated, now in five tests that also fail when hydration
replaces server nodes. They replace the adapter fixture app and its dev and
production servers. Playwright traces are off by default.

# 2026-11-25

Moved the project into the Solid UI repository as v2. The v1 state is
tagged `v1-final`. The v1 docs and root tooling were removed, and
solid-ui-next was merged with its history. The CLI now builds, lints and
typechecks with the workspace tooling. Its Tailwind prefix transformer no
longer throws, and it declares its own valibot dependency. CI runs
`pnpm validate`, and the release workflow uses Node 24 and pnpm 12. A
Changeset versions the docs from 0.5.1 to 1.0.0. Changesets 3 needs
`privatePackages.version` for that.

`apps/docs/public/registry` holds the v1 registry from `v1-final` as static
files, so solidui-cli 0.7 keeps installing v1 components into Solid 1 and
Tailwind 3 projects until they switch.

Examples, MDX pages and the docs site inline their Lucide icons as SVG,
like the components. Examples that pass icons as values declare local
icon components. lucide-solid, its compatibility patch and its peer-range
exception are gone. The Spinner customization snippet uses Solid 2.

Updated the root tooling, the docs dependencies outside the pinned
stack, and the CLI to Babel 8, ts-morph 28, commander 15, clack 1,
valibot 1 and tsup 9. The CLI requires Node ^22.18 or >=24.11. Solid
2.0.1, Astro with PR #17891, UI SDK beta.10 and TypeScript 6.0.3 stay
pinned.

# 2026-11-24

Installable components inline their icons as SVG. They no longer depend
on lucide-solid, and a registry test rejects unlabeled visible icons.
Expanding a collapsed preview moves focus to a Collapse control, and
collapsing returns it to View Code. Failed code and command copies say
"Copy failed" and announce the failure.

The registry publishes every item, examples included, per style under
`/r/styles/<style>/` with `styles/index.json` and a catalog per style,
following shadcn's own registry layout. The docs load style-specific
source from there, which replaces the separate registry-source route.

Added the Create page and the preset preview. Questionnaire gets choice
shortcuts and radio dots. Select groups, Combobox popups, translucent
menus, Nova and Luma/Rhea code blocks, and Mira calendar weekdays match
upstream. Dark group variants stay scoped to their theme, and Sera
examples wrap instead of clipping. The docs describe the UI SDK
primitives instead of React libraries, and links to unported guides are
gone. The test suite keeps only tests with real regression value. Unit
tests went from 154 to 84 and browser tests from 220 to 171. The Astro
config drops redundant aliases.

# 2026-11-23

Ported the AI Elements pages and their examples, and streamlined the
registry build.

# 2026-11-22

Published a registry per style and simplified the docs themes. The
vendored shadcn style sources are no longer needed.

# 2026-11-20

Aligned component documentation and previews, polished the site and its
Solid branding, and balanced the header divider spacing.

# 2026-11-19

Aligned 65 component docs and 435 preview placements with the pinned shadcn Radix
catalog. The registry contains 63 UI components and 442 examples. Date Picker
composes Calendar and Popover. Toast uses the SDK toast queue.

The docs define the Solid colors in the shared light and dark tokens.
The header uses the Solid UI favicon. Browser coverage
checks the colors of the page and preview buttons before hydration.

# 2026-11-18

Updated Solid, its web runtime, signals and compiler backends to 2.0.1, the Vite
plugin to 3.0.1, and UI SDK Core and Solid to beta.10. Replaced the private Astro
adapter with reproducible packages built from official PR #17891 at `bbf9faa`.
Source hashes and archive reproduction are checked during validation.

Tested the unmodified PR first. Added a separate pnpm renderer patch for two
reproduced client regressions: later islands recreating SDK server DOM after an
earlier hydration pass, and client-only named slots not matching server slot
normalization. Kept only the reproduced startup sequencing fix, using the public hydration hook.
Removed the extra Loading wrapper, custom asset
resolver. The Label docs regression also requires a head bootstrap so serialized
lazy data cannot run before Solid initializes hydration. Contract tests now target the upstream packages,
including SSR errors, Proxy components, lazy CSS and real Astro slot handling.

# 2026-11-17

Added the docs sidebar, header, responsive navigation, and active page contents. Style and light/dark choices persist across docs pages and iframe previews. Registry source and copy buttons follow the selected style. Added the pinned Sera and Rhea inputs; the selector follows shadcn order. Switch thumbs preserve upstream corner shapes and align in both directions, including Sera's one-pixel inset.

Added 17 supported component families and 27 examples, bringing the registry to 65 components and 311 examples. Native SDK behavior replaces the React-only engines for calendar, date picker, carousel, drawer, OTP, resizable panels, scroll area, notifications, and message following. Added chat presentation, code blocks, trace, and questionnaire components with registry metadata and documentation. Charts remain excluded because the upstream implementation needs Recharts.

Migrated the registered components and examples from Kobalte to UI SDK beta.6.
The docs, Astro adapter, signals, and both compiler backends now target Solid
2.0.0-rc.14. Updated Astro to 7.4.12, Vite to 8.3.8, MDX to 8.1.6, the Markdown
processor to 7.3.9, and Tailwind to 4.3.5. Release-age exceptions for UI SDK, Astro,
and Solid are scoped in the workspace configuration.

Compared the private adapter with Astro upstream and recorded the revision and
Solid 2 differences in its README. Added dependency discovery, escaped and
normalized slots, prop-update and cleanup regressions, queued-unmount cancellation,
and serialized hydration startup. The head bootstrap precedes Solid 2 lazy data.
Browser tests check DOM reuse, interactions, dev and production builds, and every
component docs page. Registry metadata and manual source instructions include the
shared helpers. Updated the six themes for UI SDK states and CSS variables.

Astro still has no published Solid 2 integration. Lucide still targets Solid 1,
so its existing patch remains. TypeScript stays on 6.0.3 during this runtime
migration. The initial migration identified seven unported components and their SDK replacements.
The subsequent ports above leave Chart as the remaining module.

# 2026-10-19

Updated the project toolchain to pnpm 12 and a pinned Node.js 24.22 runtime. Oxfmt now formats
Astro through its bundled Prettier plugin, and ESLint replaces Oxlint for TypeScript, Astro,
accessibility, SolidJS 2, and test linting. Updated Astro and its Markdown integrations,
the test tooling, and supporting documentation packages. Retained the original Solid rc.6 and
Kobalte alpha.2 versions without runtime modifications. Their published peer-version warnings remain visible.
Kept Kobalte and its primitives on one Solid instance in DOM tests. Compile the lazy preview
fixture during test collection so its render timeout
measures rendering. The regular preview test also checks that its button renders on the server.
Replaced the legacy Vite wrapper with `@solidjs/vite-plugin` so the compiler matches the Solid runtime.
The Astro/test toolchain pins both compiler backends to rc.6. Solid and Kobalte are consumed without
runtime patches or runtime dependency overrides.
The private Astro renderer forwards Solid streaming errors so failed previews fail the build.
Added coverage for real preview SSR, dialog dismissal, pointer blocking, and unmount cleanup.
Validation passes formatting, linting, type checks, SSR tests, and the 52-page production build.
The dialog regression test still fails. Production Chrome confirms missing modal pointer blocking
and Escape dismissal for dialogs and dropdown menus with the retained runtime versions.
Combobox suggestions also trigger a client hydration mismatch, despite correct SSR markup.

## Affected files

- `package.json`, `pnpm-workspace.yaml`, and `pnpm-lock.yaml`
- `apps/docs/package.json` and `packages/astro-solid2/package.json`
- `eslint.config.mjs`, `oxfmt.config.ts`, `.gitattributes`, and `.vscode/*`
- `README.md` and `packages/astro-solid2/README.md`
- `vitest.dom.config.ts` and the Solid preview, component, and example sources
- `patches/README.md` and the SSR and Dialog regression tests

# 2026-09-11

Kept Combobox and Command keyboard highlighting synchronized with filtered collections, so the
replacement first result remains announced and selectable when filtering removes the previous
focus. Added DOM coverage for active-descendant state, Enter activation, and closing behavior.

## Affected files

- `apps/docs/src/registry/ui/{combobox,command}.tsx`
- `apps/docs/src/registry/ui/auto-highlight.test.tsx`

# 2026-09-11

Added registry-backed component documentation with live and isolated previews, consumer-ready source
views, component navigation, and interactive MDX widgets for tabs, accordions, callouts, steps, code,
images, and the registry directory. Extended the Solid 2 Astro renderer to resolve lazy preview assets and added broad rendering, navigation, source-transformation, and interaction coverage.

## Affected files

- `README.md`
- `apps/docs/public/images/*.png`
- `apps/docs/src/components/**/*.astro`
- `apps/docs/src/components/registry-preview.tsx`
- `apps/docs/src/content/docs/**/*.mdx`
- `apps/docs/src/layouts/*.astro`
- `apps/docs/src/lib/*.{ts,test.ts}`
- `apps/docs/src/pages/{docs,view}/**/*.astro`
- `apps/docs/src/registry/examples/{_registry,button-interactive,button-rtl}.tsx`
- `apps/docs/src/registry/{index,schema}.ts`
- `packages/astro-solid2/src/{index,server,server.test}.ts`
- `patches/lucide-solid@1.41.0.patch`

# 2026-09-08

Ported all 283 examples supported by the current UI registry, registered them with the docs app, and migrated their SolidJS, Kobalte, DOM, and icon usage to the 2.x-compatible APIs. Added a dependency-grouped compatibility checklist for the seven blocked components and their 50 remaining examples.

## Affected files

- `apps/docs/src/registry/examples/_registry.ts`
- `apps/docs/src/registry/examples/*.tsx`
- `apps/docs/src/registry/index.ts`
- `TODO.md`

# 2026-09-07

Preserved exact command and highlighted code-block markup to prevent formatting and hydration differences in the docs. Added a hydrated registry button to the MDX component showcase and updated Kobalte to the compatible alpha release.

## Affected files

- `apps/docs/src/components/code-block-command.astro`
- `apps/docs/src/components/docs/pre.astro`
- `apps/docs/src/components/test-button.tsx`
- `apps/docs/src/content/docs/mdx-components.mdx`

# 2026-09-07

Added the initial Solid UI component registry with schemas, dependency metadata, shared utilities, a responsive mobile hook, and a broad set of Kobalte-based UI components. Updated the docs workspace to consume the registry through the new source alias, added Solid 2 compatibility adjustments for Lucide icons, and standardized TypeScript and Astro formatting across the repository.

## Affected files

- `apps/docs/src/components/**/*.astro`
- `apps/docs/src/components/mdx-components.ts`
- `apps/docs/src/content.config.ts`
- `apps/docs/src/content/docs/mdx-components.mdx`
- `apps/docs/src/layouts/docs-layout.astro`
- `apps/docs/src/lib/*.ts`
- `apps/docs/src/pages/docs/[...slug].astro`
- `apps/docs/src/registry/hooks/*.ts`
- `apps/docs/src/registry/lib/*.ts`
- `apps/docs/src/registry/ui/*.tsx`
- `apps/docs/src/registry/index.ts`
- `apps/docs/src/registry/schema.ts`
- `packages/astro-solid2/src/*.ts`

# 2026-09-07

Removed the end-to-end suite and the counter fixtures now that the Astro Solid 2 integration is stable. Replaced the hydration playground at the root route with a minimal Hello World page.

## Affected files

- `apps/docs/src/components/client-*-counter.tsx`
- `apps/docs/src/components/client-*-counter.test.tsx`
- `apps/docs/src/components/server-counter.tsx`
- `apps/docs/src/components/server-counter.test.tsx`
- `apps/docs/src/pages/index.astro`
- `tests/e2e/hydration.spec.ts`
- `tests/e2e/mdx-components.spec.ts`

# 2026-09-07

Modernized documentation code-block copying around the Clipboard API, centralized regular copy-button initialization, and added temporary success and failure logging until toast notifications are available. Improved multiple-block behavior with isolated copy feedback and synchronized package-manager tabs, and moved command-block detection to the surrounding `pre` element through a Rehype metadata pass so the generated HTML remains valid.

## Affected files

- `apps/docs/astro.config.ts`
- `apps/docs/src/components/code-block-command.astro`
- `apps/docs/src/components/copy-button.astro`
- `apps/docs/src/components/docs/code.astro`
- `apps/docs/src/components/docs/pre.astro`
- `apps/docs/src/content/docs/mdx-components.mdx`
- `apps/docs/src/layouts/docs-layout.astro`
- `apps/docs/src/lib/clipboard.ts`
- `apps/docs/src/lib/command-metadata.ts`
- `apps/docs/src/lib/copy-buttons.ts`
- `tests/e2e/mdx-components.spec.ts`

# 2026-09-04

Added an MDX-powered documentation route with custom prose components, syntax highlighting, copy controls, and accessible package-manager command tabs. Expanded the docs design foundation with multiple themes and typography tokens, refreshed the Astro/Solid playground, normalized component filenames, and added end-to-end coverage for the new experience.

## Affected files

- `apps/docs/astro.config.ts`
- `apps/docs/src/components/client-*-counter.tsx`
- `apps/docs/src/components/client-*-counter.test.tsx`
- `apps/docs/src/components/server-counter.tsx`
- `apps/docs/src/components/server-counter.test.tsx`
- `apps/docs/src/components/code-block-command.astro`
- `apps/docs/src/components/copy-button.astro`
- `apps/docs/src/components/docs/*.astro`
- `apps/docs/src/components/mdx-components.ts`
- `apps/docs/src/content.config.ts`
- `apps/docs/src/content/docs/mdx-components.mdx`
- `apps/docs/src/layouts/docs-layout.astro`
- `apps/docs/src/lib/highlight-code.ts`
- `apps/docs/src/lib/utils.ts`
- `apps/docs/src/pages/docs/[...slug].astro`
- `apps/docs/src/pages/index.astro`
- `apps/docs/src/styles/global.css`
- `apps/docs/src/registry/styles/*.css`
- `playwright.config.ts`
- `tests/e2e/mdx-components.spec.ts`
