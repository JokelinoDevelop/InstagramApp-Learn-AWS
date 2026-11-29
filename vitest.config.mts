import { defineConfig } from "vitest/config";

// Root config: runs every workspace package as its own Vitest project and owns
// cross-project settings (coverage can only be configured here).
export default defineConfig({
  test: {
    coverage: {
      exclude: ["**/*.test.ts"],
      include: ["packages/*/src/**/*.ts"],
      provider: "v8",
      reporter: ["text", "html"],
    },
    projects: ["packages/*"],
  },
});
