---
"docs": minor
---

**Trigger Menu** is now part of **Token Input**, so there is one field with suggestions instead of two components. `TokenInputMenu` takes the place of `TriggerMenu` with a `TriggerMenuContent`.

Each trigger decides what a choice becomes: a token your app can read, or plain text with `insert`. For a field that holds only a string, pass `codec={plainTextCodec}`.

A menu that loads its first suggestions now shows its loading message.

**Breaking changes**

- The `trigger-menu` item is gone. A `trigger-menu.tsx` you already have keeps working. For suggestions in a native `<input>` or `<textarea>`, use [UI SDK's Trigger Menu](https://ui-sdk.dev/docs/solid/components/trigger-menu).
