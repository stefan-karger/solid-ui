import { fileURLToPath } from "node:url"

import solid from "@solidjs/vite-plugin"
import { defineProject } from "vitest/config"

export default defineProject({
  resolve: {
    alias: {
      "~": fileURLToPath(new URL("./apps/docs/src", import.meta.url))
    }
  },
  plugins: [
    solid({
      refresh: false,
      ssr: false
    })
  ],
  ssr: {
    resolve: {
      conditions: ["browser", "development"]
    }
  },
  test: {
    name: "dom",
    // `pnpm validate` runs the suite beside the builds and type checks.
    testTimeout: 15_000,
    environment: "happy-dom",
    setupFiles: ["./tests/setup-dom.ts"],
    include: ["apps/**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/dist/**"],
    server: {
      deps: {
        // Keep UI SDK and the tests on the same Solid instance.
        inline: [
          "@astrojs/solid-js",
          "@astrojs/solid-js-renderer",
          "solid-js",
          "@solidjs/web",
          "@solidjs/signals",
          "@ui-sdk/solid",
          "@ui-sdk/core",
          /[/\\]@solid-primitives[/\\]/
        ]
      }
    }
  }
})
