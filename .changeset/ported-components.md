---
"docs": patch
---

Fix five components that UI SDK had no part for when they were built, and add what they lacked:

- **Signature Pad**: `form` submits it with a form elsewhere on the page. A canceled reset keeps the ink, a `fieldset disabled` stops drawing, a lost pointer no longer blocks the next stroke, and a missing required signature focuses the pad.
- **Time Picker**: `min` and `max` with seconds, like `09:00:00`, no longer rule out the first minute. The columns are named in the picker's language.
- **Autocomplete**: the suggestions are as wide as the whole field, with its addons and buttons.
- **Color Picker**: the colors stay visible in Windows contrast themes.
- **Sortable** and **Kanban**: `message` translates what screen readers hear.
- **Tree**, **Number Field** and **File Upload** export UI SDK's controllers and helpers.
- New examples: movable Kanban columns, start and end times, typing a signature, and files that are already saved.
