import { build } from "vite";
import { join } from "node:path";
import { existsSync } from "node:fs";

const installed = join(
  process.env.USERPROFILE || "",
  "AppData/Local/ms-playwright",
);
if (process.platform === "win32" && existsSync(installed))
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= installed;
const { chromium } = await import("@playwright/test");
const assets = await build({
  configFile: false,
  logLevel: "error",
  build: {
    target: "esnext",
    write: false,
    lib: {
      entry: "tests/integration/ledger.ts",
      name: "LedgerChecks",
      formats: ["iife"],
    },
  },
});
const chunk = (Array.isArray(assets) ? assets[0] : assets).output.find(
  (item) => item.type === "chunk",
);
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  await page.route("**/*", (r) =>
    r.request().url() === "http://localhost:8080/"
      ? r.fulfill({
          contentType: "text/html",
          body: "<!doctype html><title>Ledger integration</title>",
        })
      : r.abort(),
  );
  await page.goto("http://localhost:8080/");
  await page.addScriptTag({ content: chunk.code });
  const result = await page.evaluate(() => window.LedgerChecks.testLedger());
  if (errors.length) throw errors[0];
  console.log(JSON.stringify(result));
} finally {
  await browser.close();
}
