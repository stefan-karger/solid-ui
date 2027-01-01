# @solid-ui/cli

## 1.1.0

### Minor Changes

- [#243](https://github.com/stefan-karger/solid-ui/pull/243) [`a295099`](https://github.com/stefan-karger/solid-ui/commit/a29509946e2679508ecd76b897ebae1e4ebcb703) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Choose your icon library: Lucide, through its Solid 2 package `@lucide/solid`, or [Solar](https://solar-icons.dev), through `@solar-icons/solid-v2`.

  **Breaking changes**

  - The registry names icons with an `IconPlaceholder` instead of inlining them as SVG, so components need this release: solidui-cli 1.0 would copy the placeholders unresolved. Run `npx solidui-cli@latest add`.
  - Components with icons import them from the icon library, so `add` installs its package alongside them.

  **init**

  - Asks which icon library to use after a named preset, saves it as `iconLibrary` in `components.json` and installs it. A preset code from the Create page carries its icon library.
  - Explains what is missing when the `--css` file doesn't import Tailwind CSS, instead of crashing after the dependencies are installed.

  **add**

  - Resolves each icon to the project's library, as in `import { ChevronDownIcon } from "@lucide/solid"` or `import { AltArrowDownIcon } from "@solar-icons/solid-v2/linear"`. Projects set up with solidui-cli 1.0 have no `iconLibrary` and get Lucide.

  Solar's original icons are by 480 Design under CC BY 4.0, which asks you to credit them.

## 1.0.3

### Patch Changes

- [#316](https://github.com/stefan-karger/solid-ui/pull/316) [`9810621`](https://github.com/stefan-karger/solid-ui/commit/9810621fb9144e04f2e6db0872f2ec6eed628875) Thanks [@stefan-karger](https://github.com/stefan-karger)! - New installs pin UI SDK 0.1.0-beta.26, the build the components are tested with.

## 1.0.2

### Patch Changes

- [#284](https://github.com/stefan-karger/solid-ui/pull/284) [`bcb88c1`](https://github.com/stefan-karger/solid-ui/commit/bcb88c13cb1f614937341da61d2aff3692925f87) Thanks [@stefan-karger](https://github.com/stefan-karger)! - New installs start at `tw-animate-css` 1.5.0 and the current Fontsource and Shiki releases, the versions the components are tested with.

## 1.0.1

### Patch Changes

- [#253](https://github.com/stefan-karger/solid-ui/pull/253) [`d777b59`](https://github.com/stefan-karger/solid-ui/commit/d777b5920780184d44c2b98e28be9bc21ea48c05) Thanks [@stefan-karger](https://github.com/stefan-karger)! - On Yarn 2 or later, the commands the CLI suggests use `yarn dlx` instead of `npx`. New installs start at `tailwind-merge` 3.7.3, the version the components are tested with.

## 1.0.0

### Major Changes

- [#240](https://github.com/stefan-karger/solid-ui/pull/240) [`efcf6b6`](https://github.com/stefan-karger/solid-ui/commit/efcf6b6377d99d0edef2378c5c541ffaefbc7d36) Thanks [@stefan-karger](https://github.com/stefan-karger)! - solidui-cli 1.0 sets up Solid UI for Solid 2. Projects on Solid 1 keep using `solidui-cli@0.7.2`, which installs from the previous registry; the [migration guide](https://www.solid-ui.com/docs/migration) walks through the move.

  **Breaking changes**

  - Requires Solid 2, Vite with `@solidjs/vite-plugin`, Tailwind CSS 4.3 or later and TypeScript. On Solid 1 or Tailwind CSS 3, init stops and points to 0.7.2 and the migration guide.
  - `components.json` replaces `ui.config.json`. A project that still has `ui.config.json` is pointed to 0.7.2.
  - Components come from the per-style registry at `/r/` and are built with UI SDK instead of Kobalte and Corvu.
  - No `tailwind.config`, Tailwind prefix or JavaScript output: the theme lives in a generated `solid-ui.css`.

  **init**

  - Starts from one of eight presets or a preset code from the Create page (`--preset`) and writes `components.json`, `solid-ui.css` with the theme tokens, fonts and shared utilities, and the `cn` helper.
  - Installs the project's dependencies when they aren't installed yet, with the package manager that runs it.
  - Checks `solid-js` and `tailwindcss` against the tested ranges and offers to update older minors. It only changes an installed version after asking, or with `--yes` where the components need it.
  - Sets up the import alias (`~` by default, `--alias` for another prefix) in `tsconfig.json` and `vite.config`.
  - `--force` switches the preset and keeps your components and aliases.

  **add**

  - Adds components with the components they use, rewrites their imports to your aliases and applies your preset's menu color.
  - Keeps files you changed unless you pass `--overwrite`, and installs the exact UI SDK build the components are tested with.
  - `SOLID_UI_REGISTRY_URL` points the CLI at another registry host, such as a local docs server.

## 0.7.2

### Patch Changes

- [#181](https://github.com/stefan-karger/solid-ui/pull/181) [`ebf3265`](https://github.com/stefan-karger/solid-ui/commit/ebf3265c861fa4fc36f35489600e725763163976) Thanks [@torres-engineer](https://github.com/torres-engineer)! - feat: support deno

- [#159](https://github.com/stefan-karger/solid-ui/pull/159) [`127912d`](https://github.com/stefan-karger/solid-ui/commit/127912d8bc647249098578d7088ffe7841be71fd) Thanks [@iAverages](https://github.com/iAverages)! - fix buggy rendering in component add command due to lots of items

## 0.7.1

### Patch Changes

- [`c047e03`](https://github.com/stefan-karger/solid-ui/commit/c047e0330cb0887e11bcd8a80c568e3d2c1604d9) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Huge Update: Blocks, Sidebar, DataTable, DatePicker !!!

- [`c047e03`](https://github.com/stefan-karger/solid-ui/commit/c047e0330cb0887e11bcd8a80c568e3d2c1604d9) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add: date picker using ark-ui

## 0.7.0

### Minor Changes

- [#108](https://github.com/stefan-karger/solid-ui/pull/108) [`67e19e6`](https://github.com/stefan-karger/solid-ui/commit/67e19e63901c6ed86aae2bd683ecb4a120b46ae1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - complete rework of the add command to be more inline with shadcn/ui & others

- [#108](https://github.com/stefan-karger/solid-ui/pull/108) [`67e19e6`](https://github.com/stefan-karger/solid-ui/commit/67e19e63901c6ed86aae2bd683ecb4a120b46ae1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - complete rework of the init command to be more inline with shadcn/ui & others

### Patch Changes

- [`9f688f6`](https://github.com/stefan-karger/solid-ui/commit/9f688f61c1193dfcd4648e2fe6e0f2866c4cc502) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix(number-field): fixed blinking focus ring problems (#126)

- [`48b9b23`](https://github.com/stefan-karger/solid-ui/commit/48b9b238ad4f52f01bf7d17ffdbc115e03cfd66d) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add option for custom prev/next children

## 0.6.8

### Patch Changes

- [#131](https://github.com/stefan-karger/solid-ui/pull/131) [`9dc00cd`](https://github.com/stefan-karger/solid-ui/commit/9dc00cd9599426b248721748d0bc40a3b0f895b0) Thanks [@thednp](https://github.com/thednp)! - Navigation Menu sub menus don't use the content-show and content-hide animations

- [#109](https://github.com/stefan-karger/solid-ui/pull/109) [`946eed2`](https://github.com/stefan-karger/solid-ui/commit/946eed2b0df3137614b669356282bc81cd70431d) Thanks [@daelmaak](https://github.com/daelmaak)! - It makes dialog content vertically scrollable should it overflow the vertical space given by the viewport.

## 0.6.7

### Patch Changes

- [#113](https://github.com/stefan-karger/solid-ui/pull/113) [`d090b6c`](https://github.com/stefan-karger/solid-ui/commit/d090b6c614eddaf27a26e72b1d626e5b4ccff08e) Thanks [@GiyoMoon](https://github.com/GiyoMoon)! - Properly pass component generic to corvu types

- [`23d8130`](https://github.com/stefan-karger/solid-ui/commit/23d813025fa3310ca56328254e86cdc9a27e2e7c) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add sonner component

- [`02f6136`](https://github.com/stefan-karger/solid-ui/commit/02f6136ac4158345843bb7b588455480ecafb44b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - update: switch progress style to be more in line with the rest

## 0.6.6

### Patch Changes

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add navigation-menu

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add breadcrumb

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: checkbox focus-visible error (#103)

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add aspect-ratio

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: switch from input & textarea to text-field

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add mail example

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add input-otp

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - update to @kobalte/core v0.13.2

- [#98](https://github.com/stefan-karger/solid-ui/pull/98) [`9254f7f`](https://github.com/stefan-karger/solid-ui/commit/9254f7fa521dd0fb55d568910a4a811b3490dc50) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add bar-list

## 0.6.5

### Patch Changes

- [#94](https://github.com/stefan-karger/solid-ui/pull/94) [`0ed72e2`](https://github.com/stefan-karger/solid-ui/commit/0ed72e2bea154f3faf7f82d63856dbffbdccdf9c) Thanks [@GiyoMoon](https://github.com/GiyoMoon)! - Update `@corvu/drawer` and `@corvu/resizable` to `0.2.0`

## 0.6.4

### Patch Changes

- [#93](https://github.com/stefan-karger/solid-ui/pull/93) [`18bc06b`](https://github.com/stefan-karger/solid-ui/commit/18bc06b290e7c5953cf3c05681312d39b3ef4ff7) Thanks [@GiyoMoon](https://github.com/GiyoMoon)! - Use new corvu type system and separate packages

- [#87](https://github.com/stefan-karger/solid-ui/pull/87) [`d638f1b`](https://github.com/stefan-karger/solid-ui/commit/d638f1bcfccf47937299d35091db0e1c4a437e7b) Thanks [@stefan-karger](https://github.com/stefan-karger)! - update to kobalte 0.13 (no more asChild, seperate imports, ToggleGroup)

## 0.6.3

### Patch Changes

- [#85](https://github.com/stefan-karger/solid-ui/pull/85) [`6b36e0b`](https://github.com/stefan-karger/solid-ui/commit/6b36e0bd5b36d8e28ebe4ba55e143953009cfea2) Thanks [@wesleycoder](https://github.com/wesleycoder)! - Improve package manager detection using @antfu/ni

## 0.6.2

### Patch Changes

- [`8263629`](https://github.com/stefan-karger/solid-ui/commit/82636296ef9414f47d6d8ed17a87cb9dc98da2af) Thanks [@stefan-karger](https://github.com/stefan-karger)! - remove font setup from tailwind config

- [`a19848f`](https://github.com/stefan-karger/solid-ui/commit/a19848ffc175653d03fc821d8ad700d79db5a70a) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add succes/warning/error variants to toast & showToastPromise()

## 0.6.1

### Patch Changes

- [`f49337f`](https://github.com/stefan-karger/solid-ui/commit/f49337f62546618d873c69eed7f6509185bafbe6) Thanks [@stefan-karger](https://github.com/stefan-karger)! - switch from div to kobalte skeleton primitive

- [`f49337f`](https://github.com/stefan-karger/solid-ui/commit/f49337f62546618d873c69eed7f6509185bafbe6) Thanks [@stefan-karger](https://github.com/stefan-karger)! - inlined icons to get rid of huge solid-icon package

## 0.6.0

### Minor Changes

- [`c9c4eda`](https://github.com/stefan-karger/solid-ui/commit/c9c4eda96deda495801cdf35a595157f53a11d61) Thanks [@stefan-karger](https://github.com/stefan-karger)! - tailwind preset moved back into config & dark-mode fix for root.css

## 0.5.0

### Minor Changes

- [#54](https://github.com/stefan-karger/solid-ui/pull/54) [`8e2e401`](https://github.com/stefan-karger/solid-ui/commit/8e2e4019d04cd0f62b50e453c10250e4e2fcd342) Thanks [@stefan-karger](https://github.com/stefan-karger)! - cli update

- [`4d115f1`](https://github.com/stefan-karger/solid-ui/commit/4d115f1498579e447ac2bef35f228a6682f455b1) Thanks [@stefan-karger](https://github.com/stefan-karger)! - all eslint/prettier problems are finally fixed & update to tailwind 3.4 (for size-x)

### Patch Changes

- [#56](https://github.com/stefan-karger/solid-ui/pull/56) [`2662d33`](https://github.com/stefan-karger/solid-ui/commit/2662d3346f39982f251f0b3afb1c18dfd64dbd3e) Thanks [@m3rashid](https://github.com/m3rashid)! - fix(packages/cli): pacakge manager yarn error

## 0.4.0

### Minor Changes

- [`124f247`](https://github.com/stefan-karger/solid-ui/commit/124f247bbf506d9142575ad6c7cbe86bb7b85ac4) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: add Pagination component

## 0.3.0

### Minor Changes

- [`6c935ed`](https://github.com/stefan-karger/solid-ui/commit/6c935ed5ded57937770a7e025424b8368f997b7a) Thanks [@stefan-karger](https://github.com/stefan-karger)! - switch from windows linebreaks (\r\n) to unix linebreaks (\n)

## 0.2.1

### Patch Changes

- [`abdde22`](https://github.com/stefan-karger/solid-ui/commit/abdde223f6b83690c9d18787b26976a57af30a38) Thanks [@stefan-karger](https://github.com/stefan-karger)! - chore: bump valibot from 0.18 to 0.21

## 0.2.0

### Minor Changes

- [`de9ae50`](https://github.com/stefan-karger/solid-ui/commit/de9ae5010cb009d4b4ee82f687f91d1f6be663c8) Thanks [@stefan-karger](https://github.com/stefan-karger)! - feat: changed preset name & added animations for dropdown

### Patch Changes

- [`d9cafce`](https://github.com/stefan-karger/solid-ui/commit/d9cafcef3966bafc5ff315636efe1fad2d8eb155) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: no more event bubbling on dropdown menu on mobile (#4)

## 0.1.6

### Patch Changes

- [`fb2d859`](https://github.com/stefan-karger/solid-ui/commit/fb2d8590ca452eeb9319a7adc621f54d941225f7) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: trying to read a malformed tsconfig.json now exits and shows a better error message

## 0.1.5

### Patch Changes

- [`df3a959`](https://github.com/stefan-karger/solid-ui/commit/df3a959c56a670a534b6c773e06828b922c0ccc8) Thanks [@stefan-karger](https://github.com/stefan-karger)! - change url for data fetching to solid-ui.com

- [#32](https://github.com/stefan-karger/solid-ui/pull/32) [`6049563`](https://github.com/stefan-karger/solid-ui/commit/6049563beea11c2308765e17f73ad1acc9dd1b50) Thanks [@atilafassina](https://github.com/atilafassina)! - update command suggestion on CLI

## 0.1.4

### Patch Changes

- [`6345488`](https://github.com/stefan-karger/solid-ui/commit/6345488ffd33a6a39a33e9827d9afc9528eaa556) Thanks [@stefan-karger](https://github.com/stefan-karger)! - add readme & workflow/package.json changes

## 0.1.3

### Patch Changes

- [`cdb3cb1`](https://github.com/stefan-karger/solid-ui/commit/cdb3cb12116790a170b64186432340d91821157e) Thanks [@stefan-karger](https://github.com/stefan-karger)! - fix: fixing release workflow

## 0.1.2

### Patch Changes

- [#26](https://github.com/stefan-karger/solid-ui/pull/26) [`c283e78`](https://github.com/stefan-karger/solid-ui/commit/c283e78feeba71a3cfcd3dac0464bd66ad8d6c29) Thanks [@stefan-karger](https://github.com/stefan-karger)! - Changes:

  - add examples to docs frontpage
  - add npmjs publishing to workflow

## 0.1.1

### Patch Changes

- [`27f2321`](https://github.com/stefan-karger/solid-ui/commit/27f23214bf912ab4ea828a04298503643094f6c6) Thanks [@stefan-karger](https://github.com/stefan-karger)! - changed changeset PR title

## 0.1.0

### Minor Changes

- [#19](https://github.com/stefan-karger/solid-ui-components/pull/19) [`7e69fac`](https://github.com/stefan-karger/solid-ui-components/commit/7e69fac95dc6e3e90ca8f0271ae9a2c5751df0de) Thanks [@stefan-karger](https://github.com/stefan-karger)! - initial release
