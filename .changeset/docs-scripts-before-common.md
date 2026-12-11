---
"docs": patch
---

Docs pages are ready sooner on slow connections. Copy buttons, code tabs, accordions, the table of contents and the sidebar's scroll position no longer wait for the shared script chunk: on a slow 4G connection they work 0.9 to 1.7 seconds earlier. Registry sources follow the chosen style once the appearance control loads. Create fetches the other styles' stylesheets once the pointer or focus reaches its settings instead of on every visit, which saves 8 requests and about 125 KB on a visit that leaves the style alone.
