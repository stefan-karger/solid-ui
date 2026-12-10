---
"docs": patch
---

Components import each UI SDK part module as a namespace, `import * as DialogPrimitive from "@ui-sdk/solid/dialog"`, like shadcn/ui's UI SDK base, instead of aliasing every part as `SdkXxx`. The components behave and look the same; a copied component shows a larger diff when you update it.
