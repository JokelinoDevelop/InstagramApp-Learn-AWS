import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    name: "api",
    // Isolate tests from each other: undo vi.spyOn/vi.fn and vi.stubEnv after each test.
    restoreMocks: true,
    unstubEnvs: true,
  },
});
