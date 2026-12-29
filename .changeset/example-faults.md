---
"docs": patch
---

Correct faults in five examples:

- **Combobox**: the search field in the popup takes the focus as it opens, so you can type right away. Clicking another field closes the popup without pulling the focus back.
- **Collapsible** and **Sidebar**: chevrons turn and menu buttons stay highlighted while they're open.
- **Input Group** and the AI message example: the copy buttons no longer say "Copied" when the browser has no clipboard, as on plain `http`.
