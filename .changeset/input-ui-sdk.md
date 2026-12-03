---
"docs": minor
---

Input renders UI SDK's `Input`, which adds `onValueChange`, `defaultValue`, a `controller` and the `data-filled`, `data-disabled`, `data-readonly` and `data-required` attributes.

**Breaking changes**

- A `value` makes the input controlled: pair it with `onValueChange`, since an `onInput` handler reads the value after the input has restored it. Use `defaultValue` for a starting value the user edits.
