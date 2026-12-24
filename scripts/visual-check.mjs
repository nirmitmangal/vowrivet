import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { check } from "./browser.mjs";
const directory = "reports/screenshots";
await mkdir(directory, { recursive: true });
const timings = await check(
  [
    [1440, 900],
    [1920, 1080],
    [1024, 768],
    [390, 844],
  ],
  true,
);
for (const [target, source] of Object.entries({
  "hero-workspace": "workspace",
  "approval-document": "approval",
  "price-change-blocked": "blocked",
  "execution-trace": "blocked-trace",
  "verified-receipt": "receipt",
  evaluation: "browser-evaluation",
  "mobile-workspace": "workspace",
})) {
  const size = target === "mobile-workspace" ? "390x844" : "1920x1080";
  await copyFile(
    directory + "/" + source + "-" + size + ".png",
    directory + "/" + target + ".png",
  );
}
const report = {
  completedAt: new Date().toISOString(),
  method:
    "Chromium, four parallel viewports, MOCK supplier, local authorization. Milliseconds after reset from first scenario action through expanded receipt, reconciled order or rendered browser result. Includes automation and intermediate screenshot overhead. The 1920 run includes Pitch Mode and trace inspection.",
  timings,
};
await writeFile(
  directory + "/timings.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.table(timings);
