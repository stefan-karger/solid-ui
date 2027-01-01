---
"solidui-cli": minor
"@solid-ui/registry": minor
---

Choose your icon library: Lucide, through its Solid 2 package `@lucide/solid`, or [Solar](https://solar-icons.dev), through `@solar-icons/solid-v2`.

**Breaking changes**

- The registry names icons with an `IconPlaceholder` instead of inlining them as SVG, so components need this release: solidui-cli 1.0 would copy the placeholders unresolved. Run `npx solidui-cli@latest add`.
- Components with icons import them from the icon library, so `add` installs its package alongside them.

**init**

- Asks which icon library to use after a named preset, saves it as `iconLibrary` in `components.json` and installs it. A preset code from the Create page carries its icon library.
- Explains what is missing when the `--css` file doesn't import Tailwind CSS, instead of crashing after the dependencies are installed.

**add**

- Resolves each icon to the project's library, as in `import { ChevronDownIcon } from "@lucide/solid"` or `import { AltArrowDownIcon } from "@solar-icons/solid-v2/linear"`. Projects set up with solidui-cli 1.0 have no `iconLibrary` and get Lucide.

Solar's original icons are by 480 Design under CC BY 4.0, which asks you to credit them.
