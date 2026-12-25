---
"docs": minor
---

Stepper is built on UI SDK's stepper instead of a primitive of its own, so its logic, keyboard handling and accessibility come from UI SDK and follow its API. The steps run in the order they render, so `steps` is gone. `completed` moves from the root to each `StepperItem`, which can also be `disabled`. A stepper is linear by default, and only the current step's panel is in the page unless it sets `keepMounted`. `StepperTrigger` holds only the indicator, with `StepperContent` beside it, and the title and description name and describe the step's button. The state attributes are UI SDK's: `data-complete`, `data-current`, `data-upcoming` and `data-disabled`. Name the stepper with `aria-label` on `Stepper` instead of `StepperList`. `StepperStatus` is gone: use a Timeline for progress people can't change. Focus no longer moves to the new panel, so put `StepperPrevious` and `StepperNext` after the list. A new example checks a step's fields before moving on.
