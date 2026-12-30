---
"docs": minor
---

**Token Input** and **Trigger Menu** take less code:

- `TokenInputEditor` fits into an Input Group by itself. It replaces `InputGroupTokenInputEditor`, which is gone.
- `<TriggerMenuContent />` lists the suggestions without any children, and `TriggerMenuStatus` is only needed for your own wording.
- `TokenInputTokenText` cuts off a long label in a custom token.

Long suggestions end with an ellipsis, a command's hint has the size of the text beside it, and tokens keep their place while the page loads. Tokens look like the chips of a Combobox. The examples are shorter, and both pages explain which of the two to use.
