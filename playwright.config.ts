import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  timeout: 60_000,
  // Static previews take four local workers; CI runners have fewer cores.
  workers: process.env.CI ? 2 : 4,
  // Traces slow these large pages by half. Debug a failure with `--trace on`.
  use: { headless: true, baseURL: "http://127.0.0.1:4324" },
  webServer: {
    command:
      "pnpm --filter docs exec astro preview --host 127.0.0.1 --port 4324",
    url: "http://127.0.0.1:4324",
    timeout: 120_000
  }
})
