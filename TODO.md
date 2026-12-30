# Remaining registry work

The current registry has 86 components, 623 examples and one block. Docs include responsive navigation, a page TOC, persistent light/dark mode, and eight styles. See [REGISTRY.md](./REGISTRY.md) for theme maintenance and SDK conventions.

Calendar, date picker, carousel, drawer, OTP, resizable panels, scroll area, and notifications now use UI SDK. The chat, attachment, code block, trace, and questionnaire families have examples, registry metadata, and docs.

Chart remains excluded. The upstream implementation uses React Recharts, and UI SDK has no chart engine. TanStack Charts is the candidate: its Solid 2 adapter is the open PR [TanStack/charts#246](https://github.com/TanStack/charts/pull/246). Port [shadcn's Chart](https://ui.shadcn.com/docs/components/chart) once that is released.

Data Grid, Filters and the Data Table guide run on TanStack Table's open Solid 2 port, [TanStack/table#6648](https://github.com/TanStack/table/pull/6648), as a pnpm patch. The npm package still targets Solid 1, so **don't release them before the port is published**. Then:

- [ ] Update `@tanstack/solid-table`, delete `patches/@tanstack__solid-table@9.3.1.patch`, and declare the released version as the registry dependency.
- [ ] Check that `FlexRender` still hydrates: the patch wraps its bare function child in a memo, because the server and the client otherwise count different hydration keys ([TanStack/table#6728](https://github.com/TanStack/table/issues/6728)).
- [ ] Check that the adapter's `SERVER_WRITE` warning in development is gone.

The Forms section covers Formisch. TanStack Form follows once `@tanstack/solid-form` ships a release with a `solid-js` 2 peer; the port is [TanStack/form#2464](https://github.com/TanStack/form/pull/2464). Then add the nine `form-tanstack-*` examples, `/docs/forms/tanstack-form`, and enable its card on `/docs/forms`.

Further example coverage can add the remaining historical variants and optional product-specific chat integrations. The current examples exercise the exported components and their supported behavior. Do not add React, Kobalte, or Corvu compatibility layers for those variants.

## Component candidates

From comparing coss ui, Spectrum UI and Beautiful UI on 2026-12-30. Nothing here is decided or started. Each group is sorted by expected value.

### Most useful

- [ ] **Blocks.** Move the `/blocks` page and its viewer out of the data grid PR (#286), since they don't need TanStack Table. Then port login, signup and some sidebars from [shadcn's blocks](https://ui.shadcn.com/blocks). The dashboard block also needs Chart and Data Table.
- [ ] **Segmented Control.** Pick one of a few options, with an indicator that slides to the choice. Built on [UI SDK's Segmented Control](https://ui-sdk.dev/docs/solid/components/segmented-control); compare [coss ui's](https://coss.com/ui/docs/components/segmented-control).

### Worthwhile

- [ ] **Date Input.** Type a date part by part, in the order of the user's locale. Built on [UI SDK's Date Input](https://ui-sdk.dev/docs/solid/components/date-input).
- [ ] **Overlay examples.** Nested drawers, snap points, an action sheet, a menu that becomes a drawer on phones, and one popover or tooltip for several triggers. A dialog as a sheet on phones stays opt-in; `DialogContent` centers itself with fixed classes, which has to change first. See UI SDK's [Drawer](https://ui-sdk.dev/docs/solid/components/drawer), [Dialog](https://ui-sdk.dev/docs/solid/components/dialog) and [Popover](https://ui-sdk.dev/docs/solid/components/popover); compare [coss ui's Drawer](https://coss.com/ui/docs/components/drawer) and its [adaptive menu](https://github.com/cosscom/ui/blob/main/apps/ui/registry/default/particles/p-drawer-13.tsx).
- [ ] **AI examples.** Edit a plan before it runs ([Beautiful UI](https://github.com/slev12397/beautiful-ui/blob/main/components/primitives/TaskRowsPlan.tsx)), stop, retry and regenerate an answer ([Spectrum UI](https://github.com/arihantcodes/spectrum-ui/tree/main/components/spectrumui/blocks/ai-assistants)), and accept or reject single changes ([Beautiful UI](https://github.com/slev12397/beautiful-ui/blob/main/components/primitives/DiffTable.tsx)).
- [ ] **Right to left.** The `rtl` setting in `components.json` has no effect, and the style files use many physical classes like `pl-8` and `ml-auto`. Decide first between logical classes in the source and a transform at install, as in [shadcn's RTL support](https://ui.shadcn.com/docs/rtl).
- [ ] **Larger touch areas.** Give small controls a hit area of at least 44 px with `pointer-coarse`, without changing how they look and without overlaps in groups. Compare [coss ui's Button](https://github.com/cosscom/ui/blob/main/apps/ui/registry/default/ui/button.tsx).
- [ ] **Toolbar.** Buttons, toggles, menus and fields in one tab stop with arrow keys. Built on [UI SDK's Toolbar](https://ui-sdk.dev/docs/solid/components/toolbar); compare [coss ui's](https://coss.com/ui/docs/components/toolbar).
- [ ] **Button and Combobox examples.** A button that waits for an async action ([UI SDK](https://ui-sdk.dev/docs/solid/components/button), [Spectrum UI's Morph Button](https://ui.spectrumhq.in/docs/morph-button)), and a combobox with async search and `maxSelected` ([UI SDK](https://ui-sdk.dev/docs/solid/components/combobox), [Spectrum UI's Multiple Selector](https://ui.spectrumhq.in/docs/multiple-selector)).

### Rated differently by the reviewers

- [ ] **Image Cropper.** Choose the part of a photo to keep, with a fixed ratio, zoom, rotate and flip, by pointer and keyboard. It would complete the avatar example of File Upload. Built on [UI SDK's Image Cropper](https://ui-sdk.dev/docs/solid/components/image-cropper); compare [Origin UI's cropper](https://github.com/cosscom/ui/blob/main/apps/origin/registry/default/ui/cropper.tsx).
- [ ] **Password Input.** A password field with a show and hide button that keeps the caret in place, warns about Caps Lock and hides the password again on submit. The `input-password` example builds a simpler one by hand, with a strength meter. Built on [UI SDK's Password Input](https://ui-sdk.dev/docs/solid/components/password-input); compare Spectrum UI's [Password Strength](https://ui.spectrumhq.in/docs/password-strength).
- [ ] **Checkbox Group.** One value for several checkboxes and a parent checkbox that selects all and shows the mixed state. The `checkbox-group` and `checkbox-table` examples cover the looks and wire the state by hand. Built on [the group in UI SDK's Checkbox](https://ui-sdk.dev/docs/solid/components/checkbox); compare [coss ui's Checkbox Group](https://coss.com/ui/docs/components/checkbox-group).
- [ ] **Agent skill.** An installable skill that teaches coding agents our components and Solid 2 conventions, on top of `llms.txt`. Compare [coss ui's skills](https://github.com/cosscom/ui/tree/main/apps/ui/skills).

### Only if people ask

- [ ] **Chat parts.** Reactions, replies, typing and read receipts, as in [coss ui's chat](https://coss.com/ui/docs/chat).
- [ ] **Data grid extras.** Quick filters with counts and "select all matching" across pages, after #286. Compare [Spectrum UI's Data Table](https://ui.spectrumhq.in/docs/data-table).
- [ ] **Larger examples.** From coss ui: [weekly availability](https://github.com/cosscom/ui/blob/main/apps/ui/registry/default/particles/p-switch-7.tsx), [price range with a histogram](https://github.com/cosscom/ui/blob/main/apps/ui/registry/default/particles/p-slider-22.tsx) and [a command palette with AI answers](https://github.com/cosscom/ui/blob/main/apps/ui/registry/default/particles/p-command-2.tsx).

## Solid 2 migration cleanup

Work through these items independently as official releases support the workspace's Solid 2 version. Keep the behavioral regression tests and run `pnpm validate` after each dependency change.

- [ ] **Solid runtime and compiler.** Keep `solid-js`, `@solidjs/web`, the signals package, and both compiler backends aligned across docs and tests. Drop the pnpm overrides once the supported runtime and Vite plugin resolve compatible versions themselves. Verify the lockfile and keep the version-alignment test.
- [ ] **Icon library.** Components, examples, and the docs site inline Lucide icons as SVG because `lucide-solid` 1.79.0 still requires Solid 1. Once an official icon library supports Solid 2, decide whether to switch back to imports. Registry items would declare the package as a dependency, and the preset already reserves bits for the icon library. Keep the registry test that rejects unlabeled visible icons. [Inline icons](./REGISTRY.md#publishing-the-registry)
- [ ] **UI SDK and release-age exceptions.** Update `@ui-sdk/core` and `@ui-sdk/solid` together. Recheck the `@ui-sdk/core` Vite prebundling exclusion against the release's setup requirements and with `pnpm dev`. Remove migration-only `minimumReleaseAgeExclude` entries as the selected versions meet the workspace's normal release-age policy.
- [ ] **v1 registry.** `apps/docs/public/registry` serves the static v1 registry to `solidui-cli` 0.7. Once the v2 CLI installs from `/r/styles/<style>/` and the announced transition period ends, delete the folder, its oxfmt ignore, and its HTTP assertions. Keep the v2 `/r/` registry and verify the replacement CLI against it. [Registry publishing](./REGISTRY.md#publishing-the-registry)

## solidui-cli

- [ ] **Exact UI SDK version.** The CLI asks for one exact UI SDK beta, but npm saves it as `^0.1.0-beta.26`, so a later update can bring a newer beta. Save it without the `^`, for npm with `--save-exact`, and check what pnpm, Yarn and Bun write. Low priority: the lockfile keeps the installed version until someone updates.

## Docs performance

- [ ] **Bare default code tokens.** About a third of the highlighted tokens have exactly the style of their block, so a Shiki `line` transformer in `apps/docs/src/lib/highlight-code.ts` could leave them as bare text that inherits it. On Formisch that drops the DOM from 10,881 to 7,616 nodes, but saves little time or Brotli size. Compare a token's whole style with the block's, without its background, rather than only its colours. A colour-only check drops italic, bold and underline tokens in 36 of the 65 bundled Shiki themes, our GitHub themes included. The whole-style comparison matched all 65 themes in every `defaultColor` mode. Add `[data-line]` to the `[data-line] span` colour rule in `global.css`, and pixel-diff light and dark, character highlights included. After a theme change, delete `apps/docs/node_modules/.astro/data-store.json` before building, or the MDX code blocks keep the old theme.

## Accessibility

- [ ] **Choice-card controls without a name.** Where `FieldLabel for` wraps the `Field` that holds a `RadioGroupItem`, Chrome's accessibility tree gives the radio an empty name, so Lighthouse reports `button-name`: the Field choice card, `radio-group-choice-card` and the Formisch radio group. The Checkbox page has five unnamed checkboxes too. Playwright's own name computation finds the label, so `getByRole` tests pass anyway: check Chrome's tree (`Accessibility.getFullAXTree`) and NVDA, compare shadcn/ui upstream, and fix the pattern rather than adding an `aria-label` to each example.
- [ ] **Code Block contrast.** On the Code Block page, the error title and code (`#e7000b` on `#fef2f3`, 4.36:1), dimmed tokens at 50 % opacity (3.1:1) and red tokens on removed lines (`#cf222e` on `#f4dee2`, 4.18:1) stay below 4.5:1.
