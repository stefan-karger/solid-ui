# Client chunking

By default Rolldown gives every combination of entries that share a module its
own chunk. The docs have hundreds of entries (islands and lazily loaded
examples), so a page loaded about 96 files, most of them under 2 KB. Vercel
counts each file as an edge request.

`astro.config.ts` therefore puts every module shared by at least
`minShareCount` entries into one `common` chunk. The option sits under
`vite.environments.client`: under `vite.build` it would also reach Astro's
prerender build.

## Favourites

Measured on 2026-12-09 on main (Astro 7.4.14, Vite 8.4, Rolldown 1.3.4), 112
pages, cold cache. Requests count HTML, CSS, fonts and JS; sizes are gzip
level 9. A session is 3 or 5 random pages, with files cached after the
first load.

| Variant                                     | Requests per page min / median / p90 / p99 / max | JS per page KB gzip median / p99 | 3 pages: requests / KB | 5 pages: requests / KB |
| ------------------------------------------- | ------------------------------------------------ | -------------------------------- | ---------------------- | ---------------------- |
| Rolldown default                            | 66 / 96 / 103 / 121 / 125                        | 212 / 256                        | 116 / 565              | 136 / 652              |
| `minShareCount: 3`                          | 9 / 20 / 27 / 32 / 42                            | 366 / 383                        | 33 / 708               | 45 / 783               |
| `minShareCount: 3`, `maxModuleSize: 50_000` | 9 / 20 / 27 / 32 / 42                            | 356 / 376                        | 33 / 698               | 45 / 773               |
| `minShareCount: 10` (used)                  | 14 / 26 / 32 / 38 / 49                           | 250 / 271                        | 40 / 596               | 54 / 674               |

A higher `minShareCount` trades requests for bytes: 3 gives the fewest
requests, 10 the least extra JS, and 30 (measured earlier) loads less JS than
the default at about 35 requests. All 986 islands hydrate in every variant.

Keep the group on a host without a request limit too. Measured on 2027-01-01
over HTTP/2 with six pages, the time until every visible island is hydrated:

| Variant                    | Requests | Cable, first / next page | 4G phone, first / next page |
| -------------------------- | -------- | ------------------------ | --------------------------- |
| Rolldown default           | 103      | 764 / 481 ms             | 2.61 / 1.57 s               |
| `minShareCount: 30`        | 33       | 672 / 460 ms             | 2.64 / 1.49 s               |
| `minShareCount: 10` (used) | 23       | 679 / 421 ms             | 2.44 / 1.38 s               |

The docs start with 10. If Vercel's edge requests still run short, switch the
group in `astro.config.ts` to one of the other favourites:

```ts
// 20 requests, 366 KB
codeSplitting: {
  groups: [{ name: "common", minShareCount: 3 }]
}
// 20 requests, 356 KB: modules over 50 KB stay in their own chunks
codeSplitting: {
  groups: [{ name: "common", minShareCount: 3, maxModuleSize: 50_000 }]
}
```

## Page scripts

Astro `<script>` blocks run as module scripts, in document order. One that
reaches the `common` chunk, by importing Solid or by a dynamic `import()`
(Vite's preload helper lives there), holds every later page script until the
chunk arrives: on slow 4G, about two seconds after the first paint. Keep page
scripts free of both, and start code that needs Solid from an island, as
`docs-appearance.tsx` does for the registry source themes.

## Variants that break the docs

Tried on 2026-12-09 together with 25 other variants:

- `maxSize` on a group: no island hydrates. Under `vite.build` the prerender
  build fails too.
- `entriesAware` on a group without `test`: hydration fails on almost every
  page.
- `experimentalInlineCommonChunks`: needs `preserveEntrySignatures: false`,
  which Astro pins for the client build. Forced through a plugin, it throws no
  error but hydrates no island.
- One group for `node_modules`, `packages` and `src/registry` (suggested on
  X): about 21 requests, but every page loads a 564 KB chunk.

## Measuring again

Build the docs, then load every page and check hydration:

```sh
pnpm --filter docs build
node apps/docs/scripts/measure-chunks.ts apps/docs/dist
```

Compare the default by commenting out `codeSplitting` and building again. A
variant is only usable when no island is left unhydrated: broken chunking can
fail without an error.
