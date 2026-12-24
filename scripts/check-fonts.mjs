import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
const site = await preview({
  preview: { host: "localhost", port: 4184, strictPort: true },
});
try {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const external = [],
      fonts = [];
    await page.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== "http://localhost:4184") {
        external.push(u.origin);
        return r.abort();
      }
      if (r.request().resourceType() === "font") fonts.push(u.pathname);
      return r.continue();
    });
    await page.goto("http://localhost:4184/");
    await page.locator("textarea").waitFor();
    const loaded = await page.evaluate(async () =>
      Promise.all(
        ["Newsreader", "IBM Plex Sans", "IBM Plex Mono"].map(async (name) => [
          name,
          (await document.fonts.load('400 16px "' + name + '"', "VowRivet"))
            .length,
        ]),
      ),
    );
    console.log({ loaded, fonts, external });
    assert.deepEqual(external, []);
    assert(
      loaded.every(([, n]) => n > 0) && fonts.length >= 3,
      "Local font faces missing",
    );
  } finally {
    await browser.close();
  }
} finally {
  await site.close();
}
