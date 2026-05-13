import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["src/**/*.test.ts"],
    typecheck: {
      tsconfig: "./tsconfig.test.json"
    }
  }
});
