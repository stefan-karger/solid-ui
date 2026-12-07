# docs

## 1.1.1

### Patch Changes

- [#252](https://github.com/stefan-karger/solid-ui/pull/252) [`c2b28bb`](https://github.com/stefan-karger/solid-ui/commit/c2b28bb506ddd28c8715b2d126b78395775ec781) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A disabled Button that renders a link looks disabled and no longer reacts to hover. A disabled Button with `focusableWhenDisabled` is dimmed too and keeps its pointer events, so it can still show a tooltip.

- [#253](https://github.com/stefan-karger/solid-ui/pull/253) [`d777b59`](https://github.com/stefan-karger/solid-ui/commit/d777b5920780184d44c2b98e28be9bc21ea48c05) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components are built and tested with Solid 2.0.5. Projects on an earlier Solid 2.0 patch don't need to update.

- [#249](https://github.com/stefan-karger/solid-ui/pull/249) [`744455e`](https://github.com/stefan-karger/solid-ui/commit/744455ea3d271547d5bba2804f62af9671ae8983) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Sonner toasts follow the selected style: each style's toast radius now wins over Sonner's own CSS, and toasts use the app's font instead of Sonner's system font stack.

## 1.1.0

### Minor Changes

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Button renders UI SDK's `Button`. An `onClick` that returns a Promise keeps the button pending until it settles, with `aria-busy` and `data-pending`, so a form can't submit twice; `focusableWhenDisabled` keeps a disabled button focusable. A Button that another part renders, like a dialog close or a combobox clear, keeps that part's `data-slot`.

  **Breaking changes**

  - `Button` and `AttachmentAction` take `render` instead of `as`: `<Button render={(part) => <a {...part} href="/login" />}>`.
  - `ButtonProps` is no longer generic, and `aria-pressed` takes `"true"`, `"false"` or `"mixed"` instead of a boolean.

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Calendar takes `captionLayout="dropdown"` to show styled month and year selects in place of the heading, and exports `CalendarMonthSelect` and `CalendarYearSelect` for custom layouts. The Month and Year Selector and Date of Birth examples use it.

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - The Carousel component exports `createCarouselController`, so a carousel can be paged from anywhere without importing from `@ui-sdk/solid/carousel`.

- [#246](https://github.com/stefan-karger/solid-ui/pull/246) [`cca76b7`](https://github.com/stefan-karger/solid-ui/commit/cca76b7cc2b3c85238664becb3113551771e9cbf) Thanks [@stefan-karger](https://github.com/stefan-karger)! - A new Forms section shows how to build forms with Formisch and Valibot, with examples for inputs, textareas, selects, checkboxes, radio groups, switches, arrays and a complex form. TanStack Form follows once it supports Solid 2.

  `FieldError` accepts `errors={undefined}`, so `field.errors?.map(...)` passes straight through, and a `Field` shows its invalid styles whenever `data-invalid` is present, so `data-invalid={!!field.errors}` works with Solid 2's boolean attributes.

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Input renders UI SDK's `Input`, which adds `onValueChange`, `defaultValue`, a `controller` and the `data-filled`, `data-disabled`, `data-readonly` and `data-required` attributes.

  **Breaking changes**

  - A `value` makes the input controlled: pair it with `onValueChange`, since an `onInput` handler reads the value after the input has restored it. Use `defaultValue` for a starting value the user edits.

### Patch Changes

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Menubar builds on the Dropdown Menu components, so adding it also adds `dropdown-menu`. A Menubar label now has the muted color of a Dropdown Menu label.

- [#247](https://github.com/stefan-karger/solid-ui/pull/247) [`cab2361`](https://github.com/stefan-karger/solid-ui/commit/cab236135722460fa4e1cfb9e96bcf163c0d7b7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Components run on UI SDK 0.1.0-beta.24.

## 1.0.0

### Major Changes

- [#240](https://github.com/stefan-karger/solid-ui/pull/240) [`c5622a0`](https://github.com/stefan-karger/solid-ui/commit/c5622a071fc78e332ee2af021c309d652a4c1dec) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Solid UI v2: the docs and registry move to Solid 2 and UI SDK.

  - Components compose UI SDK primitives instead of Kobalte and Corvu, and examples use Solid 2 APIs.
  - The docs are rebuilt with Astro, MDX and Tailwind CSS 4, with eight visual styles, light and dark mode, and a preset editor.
  - The registry is published per style under `/r/styles/<style>/`. For a transition period, `/registry/` keeps serving the unchanged v1 components to `solidui-cli` 0.7.
  - Icons are inlined as SVG from Lucide, so components and examples no longer depend on `lucide-solid`.
  - New Installation, Vite, CLI and Migration pages, and the Shared Styles section shows the `solid-ui.css` that `solidui-cli` 1.0 generates.

### Patch Changes

- Updated dependencies [[`b99fde1`](https://github.com/stefan-karger/solid-ui/commit/b99fde1f55c44cf6dca7e6f5b54aa80ce95176f8)]:
  - @solid-ui/registry@0.1.0

## 0.5.1

### Patch Changes

- [`eeed205`](https://github.com/stefan-karger/solid-ui/commit/eeed205c4d8fa63e61d33d4ee8539b5d4a84b50e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: isMobile now works correctly (#156)

- [`54b920c`](https://github.com/stefan-karger/solid-ui/commit/54b920c0f61c7da176a6ab728d4049dc6d12cb1c) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: delta-bar indicator know matches bar color

- [`27e6838`](https://github.com/stefan-karger/solid-ui/commit/27e6838c0a9c7262bd0f3e77a67a486036abd862) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: removed remaining ?? in favor of show

- [`cf9bf5b`](https://github.com/stefan-karger/solid-ui/commit/cf9bf5b42913d5428b538a665ee959e3b9133569) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add label,etc.. to select exports

- [`520da18`](https://github.com/stefan-karger/solid-ui/commit/520da188398055deba86dff75838f2c75775b4b3) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: remove bg blur from dialog (#160)

## 0.5.0

### Minor Changes

- [`c047e03`](https://github.com/stefan-karger/solid-ui/commit/c047e0330cb0887e11bcd8a80c568e3d2c1604d9) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Huge Update: Blocks, Sidebar, DataTable, DatePicker !!!

### Patch Changes

- [#147](https://github.com/stefan-karger/solid-ui/pull/147) [`185cf99`](https://github.com/stefan-karger/solid-ui/commit/185cf99f108c831b81ee896858497c998b7d216a) Thanks [@daelmaak](https://github.com/daelmaak)! - prevent layout bugs due to checkbox's positioning

## 0.4.3

### Patch Changes

- [#135](https://github.com/stefan-karger/solid-ui/pull/135) [`9cac3d4`](https://github.com/stefan-karger/solid-ui/commit/9cac3d472ba9ca39342bb8732e5e134b02a04b94) Thanks [@daelmaak](https://github.com/daelmaak)! - add: indeterminate state for checkbox

## 0.4.2

### Patch Changes

- [#129](https://github.com/stefan-karger/solid-ui/pull/129) [`529ed65`](https://github.com/stefan-karger/solid-ui/commit/529ed6509886441b95f4dd00d267c0657f6311d5) Thanks [@daelmaak](https://github.com/daelmaak)! - It makes sheet content vertically scrollable should it overflow the vertical space given by the viewport.

## 0.4.1

### Patch Changes

- [#96](https://github.com/stefan-karger/solid-ui/pull/96) [`d757250`](https://github.com/stefan-karger/solid-ui/commit/d757250c5d178531607e67b5e040f424876676d2) Thanks [@GiyoMoon](https://github.com/GiyoMoon)! - fix hydration issue in drawer-dialog example

## 0.4.0

### Minor Changes

- [`c9c4eda`](https://github.com/stefan-karger/solid-ui/commit/c9c4eda96deda495801cdf35a595157f53a11d61) Thanks [@stefan-karger](https://github.com/stefan-karger)! - tailwind preset moved back into config & dark-mode fix for root.css

## 0.3.0

### Minor Changes

- [`4d115f1`](https://github.com/stefan-karger/solid-ui/commit/4d115f1498579e447ac2bef35f228a6682f455b1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - all eslint/prettier problems are finally fixed & update to tailwind 3.4 (for size-x)

### Patch Changes

- [#60](https://github.com/stefan-karger/solid-ui/pull/60) [`d3d24a9`](https://github.com/stefan-karger/solid-ui/commit/d3d24a9baf94c963af53938b00d993c9a8f7ff52) Thanks [@GiyoMoon](https://github.com/GiyoMoon)! - Add transitions to the drawer component

## 0.2.0

### Minor Changes

- [`124f247`](https://github.com/stefan-karger/solid-ui/commit/124f247bbf506d9142575ad6c7cbe86bb7b85ac4) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add Pagination component

## 0.1.7

### Patch Changes

- [`6c935ed`](https://github.com/stefan-karger/solid-ui/commit/6c935ed5ded57937770a7e025424b8368f997b7a) Thanks [@stefan-karger](https://github.com/stefan-karger)! - switch from windows linebreaks (\r\n) to unix linebreaks (\n)

## 0.1.6

### Patch Changes

- [`fb995e4`](https://github.com/stefan-karger/solid-ui/commit/fb995e4ce48774a5551ba17c06a253c5be769977) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: added RadioGroupItemLabel

- [`d9cafce`](https://github.com/stefan-karger/solid-ui/commit/d9cafcef3966bafc5ff315636efe1fad2d8eb155) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: no more event bubbling on dropdown menu on mobile (#4)

## 0.1.5

### Patch Changes

- [#37](https://github.com/stefan-karger/solid-ui/pull/37) [`807b417`](https://github.com/stefan-karger/solid-ui/commit/807b4171e2c0aaad3e08858082f2fa76eb47a875) Thanks [@michaelessiet](https://github.com/michaelessiet)! - fix: changed search api url

- [#37](https://github.com/stefan-karger/solid-ui/pull/37) [`807b417`](https://github.com/stefan-karger/solid-ui/commit/807b4171e2c0aaad3e08858082f2fa76eb47a875) Thanks [@michaelessiet](https://github.com/michaelessiet)! - feat: add more examples

## 0.1.4

### Patch Changes

- [`cdb3cb1`](https://github.com/stefan-karger/solid-ui/commit/cdb3cb12116790a170b64186432340d91821157e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: fixing release workflow

## 0.1.3

### Patch Changes

- [#26](https://github.com/stefan-karger/solid-ui/pull/26) [`c283e78`](https://github.com/stefan-karger/solid-ui/commit/c283e78feeba71a3cfcd3dac0464bd66ad8d6c29) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Changes:

  - add examples to docs frontpage
  - add npmjs publishing to workflow

## 0.1.2

### Patch Changes

- [`49f64c1`](https://github.com/stefan-karger/solid-ui/commit/49f64c1a0fcc1f079d885582922abd7de84509d1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add alert component

- [`9c2fc7d`](https://github.com/stefan-karger/solid-ui/commit/9c2fc7d8599b326ba156e22d16ce139de4058de9) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add alert-dialog component

- [`27f2321`](https://github.com/stefan-karger/solid-ui/commit/27f23214bf912ab4ea828a04298503643094f6c6) Thanks [@stefan-karger](https://github.com/stefan-karger)! - changed changeset PR title

- [`2267718`](https://github.com/stefan-karger/solid-ui/commit/2267718ad3a423b89ca972fda9452099b84da1a1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - added collapsible docs

- [`2b4c429`](https://github.com/stefan-karger/solid-ui/commit/2b4c429eb8e093a6f07b66f6190b6c22b5b7d163) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add hover-card component

- [`b7df68c`](https://github.com/stefan-karger/solid-ui/commit/b7df68cd68ec60653f7bfe7edc9f09555e43361e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add context-menu component

- [`7ab72bc`](https://github.com/stefan-karger/solid-ui/commit/7ab72bc34a5639c08661a7f191efd2201a768c18) Thanks [@stefan-karger](https://github.com/stefan-karger)! - finish combobox component

- [`d2c27aa`](https://github.com/stefan-karger/solid-ui/commit/d2c27aaa50aa57655875c45409fe3db03b3da218) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add slider component

## 0.1.1

### Patch Changes

- [`55162eb`](https://github.com/stefan-karger/solid-ui/commit/55162eb29c0e48b65ae1687b69bb9474832ce8e1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fixing small bugs
