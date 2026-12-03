---
"docs": minor
---

A new Forms section shows how to build forms with Formisch and Valibot, with examples for inputs, textareas, selects, checkboxes, radio groups, switches, arrays and a complex form. TanStack Form follows once it supports Solid 2.

`FieldError` accepts `errors={undefined}`, so `field.errors?.map(...)` passes straight through, and a `Field` shows its invalid styles whenever `data-invalid` is present, so `data-invalid={!!field.errors}` works with Solid 2's boolean attributes.
