---
"docs": patch
---

The docs load only the chosen style's CSS instead of all eight. Every style recalculation matched each element against the rules of all of them, so opening a dialog or the search, or switching the color mode, took about twice as long. A page now downloads about 68 KB of CSS instead of 192 KB, compressed, and a style you switch to loads before it applies.
