---
"docs": minor
---

Button renders UI SDK's `Button`. An `onClick` that returns a Promise keeps the button pending until it settles, with `aria-busy` and `data-pending`, so a form can't submit twice; `focusableWhenDisabled` keeps a disabled button focusable. A Button that another part renders, like a dialog close or a combobox clear, keeps that part's `data-slot`.

**Breaking changes**

- `Button` and `AttachmentAction` take `render` instead of `as`: `<Button render={(part) => <a {...part} href="/login" />}>`.
- `ButtonProps` is no longer generic, and `aria-pressed` takes `"true"`, `"false"` or `"mixed"` instead of a boolean.
