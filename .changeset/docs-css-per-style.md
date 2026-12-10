---
"docs": patch
---

The docs respond faster. They load only the chosen style's CSS instead of all eight: every style recalculation matched each element against the rules of all of them, so opening a dialog or the search, or switching the color mode, took about twice as long. A page now downloads about 68 KB of CSS instead of 192 KB, compressed, and a style you switch to loads before it applies. The browser also skips the style and layout of code blocks off screen, which make up most of a page's elements, and the search list mounts when the pointer or focus reaches the search button, so it opens without a wait. On the home page and in Create, each example card hydrates once it scrolls into view, and cards hidden at the current width never do, which takes about half the work off loading the home page. The fonts presets can choose load only in Create, so the other pages leave out 111 font declarations, about 9 KB of compressed CSS.
