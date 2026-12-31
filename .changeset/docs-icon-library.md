---
"docs": minor
---

Components and examples get their icons from an icon library: Lucide or [Solar](https://solar-icons.dev).

**Breaking changes**

- Registry items name icons with an `IconPlaceholder` instead of inline SVG and need solidui-cli with icon library support to install.
- The component code on the docs imports its icons from `@lucide/solid`; the manual installation steps list it.

**Docs**

- The Create page has an Icon Library picker that switches the preview, and preset codes carry the icon library.
- The home page and preview cards show Lucide icons instead of Hugeicons.
- The Code Block examples label the wrap button "Wrap", and the Breadcrumb examples use "•" as a separator.
