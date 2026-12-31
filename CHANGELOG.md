# 2026-12-11

Docs pages no longer hold their copy buttons, tabs, accordions, table of contents and sidebar
scroll position until the shared script chunk arrives: on slow 4G they work 0.9 to 1.7 s
earlier. Create fetches the other styles' stylesheets only once the settings are reached,
8 requests and about 125 KB less per visit.

Code samples meet WCAG AA contrast: comments and function names in the GitHub themes take
the shades GitHub's current themes use, in the docs and in the registry highlighter.
Create's pickers name themselves by their visible label and value, such as "Style Rhea".

# 2026-12-10

Code Block renders each line and token once instead of several times while hydrating.
Carousel, Progress, Input Group, Select and Tooltip examples name every carousel,
progress bar and trigger for screen readers.

Components import each UI SDK part module as a namespace (`import * as DialogPrimitive`),
like shadcn/ui's UI SDK base, instead of aliasing every part as `SdkXxx`. The bundle
stays the same size.

# 2026-12-09

Added Tree, a project extension on UI SDK's tree, with single and multiple selection,
checkboxes, navigation links and children loaded when a branch opens.
The registry contains 76 UI components and 546 examples.

Added Autocomplete, a project extension on UI SDK's autocomplete, with grouped suggestions,
match highlighting, inline completion and suggestions loaded while typing.
The registry contains 75 UI components and 541 examples.

A docs page loads a median of 26 script files instead of about 96. Modules that 10 or
more entries share go into one common chunk, for 18% more JavaScript (250 instead of
212 KB gzip). `CHUNKING.md` records the measurements, the variants that break hydration
and how to measure again.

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
production servers. Playwright traces are off by default. Unit tests fail on UI SDK
development warnings.

Released solidui-cli 1.0.1 and versioned the docs as 1.1.1.

# 2026-12-06

A disabled Button that renders a link looks disabled and no longer reacts to hover, since
the styles also match UI SDK's `data-disabled`. A Button with `focusableWhenDisabled` is
dimmed too, but keeps its pointer events so a tooltip can say why it's disabled.

# 2026-12-03

Aligned the components with shadcn's UI SDK base and updated UI SDK to beta.24. Button
and Input render UI SDK's `Button` and `Input`. A Button `onClick` that returns a Promise
keeps the button pending with `aria-busy` and `data-pending`. Button and AttachmentAction
take `render` instead of `as`, `ButtonProps` is no longer generic, and `aria-pressed`
takes a string. An Input `value` makes it controlled: pair it with `onValueChange`, or use
`defaultValue`. Menubar builds on the Dropdown Menu components. Calendar takes
`captionLayout="dropdown"` with styled month and year selects, and Carousel exports
`createCarouselController`.

Added the Forms section on Formisch and Valibot, whose `@formisch/solid/v2` entry supports
Solid 2. `/docs/forms/formisch` follows shadcn/ui's guide with nine examples, from inputs
to arrays and a complex form. TanStack Form shows as coming soon until
`@tanstack/solid-form` supports Solid 2. Solid 2 renders `true` as an empty attribute, so
`Field` now styles any `data-invalid` and invalid fields turn red again. `FieldError`
accepts `errors={undefined}`. The registry contains 64 UI components and 486 examples.

Sonner toasts follow the selected style's radius, which now wins over Sonner's unlayered
CSS, and use the app font instead of Sonner's system font stack.

Versioned the docs as 1.1.0.

# 2026-11-29

Added Sonner on solid-sonner 1.0, which supports Solid 2, next to the UI SDK Toast. The
Toaster follows shadcn/ui's with the theme tokens, Lucide icons and toast radius, and takes
its theme from the `.dark` class. The Sonner and Toast pages mount the Toaster in a Solid
app's `App.tsx` instead of an Astro layout. The registry contains 64 UI components and 477
examples.

Closing a Dialog or Alert Dialog no longer flashes the backdrop back in before it goes.
UI SDK beta.20 keeps `data-ending-style` on every part until the last exit ends, and the
overlay and content hold their exit end state in every style.

The installation page, the README and the CLI README open with a "Built for Solid 2.0"
section that names the required solid-js, @solidjs/web and tailwindcss ranges, with a
note for projects still on Solid 1.x. The beta warning is gone.

# 2026-11-28

The docs publish `/llms.txt` and `/llms-full.txt`, generated from the docs at build time.
`llms.txt` links each page's Markdown version, grouped like the navigation, and the
Markdown pages include the component source. Docs pages announce their Markdown version
with a `rel="alternate"` link. `llms-full.txt` holds the text of every page and names the
code instead of repeating it: 393 KB instead of 1.75 MB, so it fits a 200k-token context.
A browser test keeps it under 450 KB.

# 2026-11-27

Shortened the README and added a contributing guide.

`pnpm validate` went from about 1m43s to 25s and `pnpm validate:full` from about 7m to
2m10s, with every check of real behavior kept. Theme checks load each page once and
switch the styles in place, and the docs sweep hydrates a page's previews together. The
fast loop runs only the smoke tests against the built docs; the adapter fixture moves to
`validate:full`.

# 2026-11-26

The link preview image has a content-hashed URL, so X and other sites stop showing the
cached v1 image. On mobile, the open menu trigger keeps its background, and search and the
GitHub link hide below `sm` so the style select and mode toggle fit. A calendar range's
start and end days round only their outer side, in RTL too, so they join the band of
middle days. LICENSE is plain MIT with an SPDX identifier, so GitHub detects it again; the
Lucide and Feather notices moved to `THIRD_PARTY_NOTICES.md`.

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

Updated the toolchain to pnpm 12 and Node.js 24.22. Oxfmt formats Astro through its
bundled Prettier plugin, and ESLint replaces Oxlint for TypeScript, Astro, accessibility,
Solid 2 and test linting. Updated Astro, its Markdown integrations, the test tooling and
the docs packages. `@solidjs/vite-plugin` replaces the legacy Vite wrapper, so the
compiler matches the Solid runtime, and both compiler backends are pinned to rc.6. Solid
rc.6 and Kobalte alpha.2 stay without runtime patches or overrides; their peer-version
warnings remain.

The private Astro renderer forwards Solid streaming errors, so a failed preview fails the
build. New tests cover preview SSR, dialog dismissal, pointer blocking and unmount
cleanup, and DOM tests keep Kobalte on one Solid instance. The dialog regression test
still fails: with these versions, dialogs and dropdown menus neither block the pointer nor
close on Escape, and Combobox suggestions cause a hydration mismatch.

# 2026-09-11

Combobox and Command keep their keyboard highlight in sync with the filtered collection,
so the first remaining result stays announced and selectable when filtering removes the
focused one. DOM tests cover the active descendant, Enter and closing.

Added registry-backed component docs with live and isolated previews, ready-to-copy
source, component navigation, and MDX widgets for tabs, accordions, callouts, steps,
code, images and the registry directory. The Solid 2 Astro renderer resolves lazy
preview assets. Tests cover rendering, navigation, source transformation and
interaction.

# 2026-09-08

Ported all 283 examples the UI registry supported and registered them in the docs, with
their Solid, Kobalte, DOM and icon code moved to the 2.x APIs. `TODO.md` listed the seven
blocked components and their 50 remaining examples by dependency.

# 2026-09-07

Code and command blocks keep their exact markup, so formatting doesn't shift and
hydration doesn't mismatch. The MDX showcase gained a hydrated registry button, and
Kobalte moved to its compatible alpha.

Added the first component registry with schemas, dependency metadata, shared utilities, a
mobile hook and a broad set of Kobalte-based components. The docs load it through a new
source alias. Lucide icons got Solid 2 adjustments, and TypeScript and Astro share one
formatting across the repository.

Removed the end-to-end suite and the counter fixtures, since the Astro Solid 2
integration was stable. A minimal Hello World page replaced the hydration playground at
the root route.

Code blocks copy through the Clipboard API with one shared copy-button setup. Each block
shows its own copy feedback, and package-manager tabs stay in sync. A Rehype pass marks
command blocks on the surrounding `pre`, so the HTML stays valid. Copy results were logged
until toasts were available.

# 2026-09-04

Added an MDX docs route with custom prose components, syntax highlighting, copy controls
and accessible package-manager tabs. Added several themes and typography tokens,
refreshed the Astro and Solid playground, normalized the component filenames and added
end-to-end tests.
