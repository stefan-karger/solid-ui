import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    projects: ["./vitest.dom.config.ts", "./packages/*/vitest.config.ts"]
  }
})
