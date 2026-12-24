import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  globalSetup: "./tests/preview.ts",
  use: { baseURL: "http://localhost:4180" },
});
