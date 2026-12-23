# Remaining registry work

The current registry has 80 components, 568 examples and one block. Docs include responsive navigation, a page TOC, persistent light/dark mode, and eight styles. See [REGISTRY.md](./REGISTRY.md) for theme maintenance and SDK conventions.

Calendar, date picker, carousel, drawer, OTP, resizable panels, scroll area, and notifications now use UI SDK. The chat, attachment, code block, trace, and questionnaire families have examples, registry metadata, and docs.

Chart remains excluded. The upstream implementation uses React Recharts, and UI SDK has no chart engine. Select a Solid 2-compatible chart library before porting that component.

Data Grid, Filters and the Data Table guide run on TanStack Table's open Solid 2 port, [TanStack/table#6648](https://github.com/TanStack/table/pull/6648), as a pnpm patch. The npm package still targets Solid 1, so **don't release them before the port is published**. Then:

- [ ] Update `@tanstack/solid-table`, delete `patches/@tanstack__solid-table@9.3.1.patch`, and declare the released version as the registry dependency.
- [ ] Check that `FlexRender` still hydrates: the patch wraps its bare function child in a memo, because the server and the client otherwise count different hydration keys ([TanStack/table#6728](https://github.com/TanStack/table/issues/6728)).
- [ ] Check that the adapter's `SERVER_WRITE` warning in development is gone.
- [ ] Compare Data Grid and Filters with ReUI's UI SDK edition once it is out.

The Forms section covers Formisch. TanStack Form follows once `@tanstack/solid-form` ships a release with a `solid-js` 2 peer; the port is [TanStack/form#2464](https://github.com/TanStack/form/pull/2464). Then add the nine `form-tanstack-*` examples, `/docs/forms/tanstack-form`, and enable its card on `/docs/forms`.

Further example coverage can add the remaining historical variants and optional product-specific chat integrations. The current examples exercise the exported components and their supported behavior. Do not add React, Kobalte, or Corvu compatibility layers for those variants.

## Solid 2 migration cleanup

Work through these items independently as official releases support the workspace's Solid 2 version. Keep the behavioral regression tests and run `pnpm validate` after each dependency change.

- [ ] **Solid runtime and compiler.** Keep `solid-js`, `@solidjs/web`, the signals package, and both compiler backends aligned across docs and tests. Drop the pnpm overrides once the supported runtime and Vite plugin resolve compatible versions themselves. Verify the lockfile and keep the version-alignment test.
- [ ] **Icon library.** Components, examples, and the docs site inline Lucide icons as SVG because `lucide-solid` 1.79.0 still requires Solid 1. Once an official icon library supports Solid 2, decide whether to switch back to imports. Registry items would declare the package as a dependency, and the preset already reserves bits for the icon library. Keep the registry test that rejects unlabeled visible icons. [Inline icons](./REGISTRY.md#publishing-the-registry)
- [ ] **UI SDK and release-age exceptions.** Update `@ui-sdk/core` and `@ui-sdk/solid` together. Recheck the `@ui-sdk/core` Vite prebundling exclusion against the release's setup requirements and with `pnpm dev`. Remove migration-only `minimumReleaseAgeExclude` entries as the selected versions meet the workspace's normal release-age policy.
- [ ] **v1 registry.** `apps/docs/public/registry` serves the static v1 registry to `solidui-cli` 0.7. Once the v2 CLI installs from `/r/styles/<style>/` and the announced transition period ends, delete the folder, its oxfmt ignore, and its HTTP assertions. Keep the v2 `/r/` registry and verify the replacement CLI against it. [Registry publishing](./REGISTRY.md#publishing-the-registry)

## Docs performance

- [ ] **Bare default code tokens.** About a third of the highlighted tokens have exactly the style of their block, so a Shiki `line` transformer in `apps/docs/src/lib/highlight-code.ts` could leave them as bare text that inherits it. On Formisch that drops the DOM from 10,881 to 7,616 nodes, but saves little time or Brotli size. Compare a token's whole style with the block's, without its background, rather than only its colours. A colour-only check drops italic, bold and underline tokens in 36 of the 65 bundled Shiki themes, our GitHub themes included. The whole-style comparison matched all 65 themes in every `defaultColor` mode. Add `[data-line]` to the `[data-line] span` colour rule in `global.css`, and pixel-diff light and dark, character highlights included. After a theme change, delete `apps/docs/node_modules/.astro/data-store.json` before building, or the MDX code blocks keep the old theme.

## Accessibility

- [ ] **Choice-card controls without a name.** Where `FieldLabel for` wraps the `Field` that holds a `RadioGroupItem`, Chrome's accessibility tree gives the radio an empty name, so Lighthouse reports `button-name`: the Field choice card, `radio-group-choice-card` and the Formisch radio group. The Checkbox page has five unnamed checkboxes too. Playwright's own name computation finds the label, so `getByRole` tests pass anyway: check Chrome's tree (`Accessibility.getFullAXTree`) and NVDA, compare shadcn/ui upstream, and fix the pattern rather than adding an `aria-label` to each example.
- [ ] **Code Block contrast.** On the Code Block page, the error title and code (`#e7000b` on `#fef2f3`, 4.36:1), dimmed tokens at 50 % opacity (3.1:1) and red tokens on removed lines (`#cf222e` on `#f4dee2`, 4.18:1) stay below 4.5:1.
