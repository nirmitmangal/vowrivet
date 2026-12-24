import { mkdirSync, writeFileSync, appendFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { once } from "node:events";
import { preview } from "vite";
const checker = "vendor/agentic-web/conformance/check_site.mjs";
mkdirSync("reports/conformance", { recursive: true });
const log = "reports/conformance/scripted.txt";
writeFileSync(log, new Date().toISOString() + " scripted only\n");
if (!existsSync(checker))
  appendFileSync(log, "NOT RUN: official checker absent. No model test.\n");
const server = await preview({
  preview: { port: 8080, host: "localhost", strictPort: true },
});
try {
  const root = "http://localhost:8080/";
  const response = await fetch(root);
  if (!response.ok || !(await response.text()).includes("VowRivet"))
    throw Error("Production preview failed");
  if (!existsSync(checker))
    throw Error(
      "Official checker missing. Restore reviewed vendor/agentic-web checkout. No conformance or live model test ran.",
    );
  const env = Object.fromEntries(
    [
      "PATH",
      "HOME",
      "USERPROFILE",
      "TEMP",
      "TMP",
      "SystemRoot",
      "LOCALAPPDATA",
      "CHROME",
      "PLAYWRIGHT_BROWSERS_PATH",
    ]
      .filter((key) => process.env[key])
      .map((key) => [key, process.env[key]]),
  );
  for (const route of ["", "peer/"]) {
    appendFileSync(log, root + route + "\n");
    const child = spawn(
      process.execPath,
      [
        "conformance/check_site.mjs",
        root + route,
        "--local-site",
        "--scripted-only",
      ],
      { cwd: "vendor/agentic-web", stdio: ["ignore", "pipe", "pipe"], env },
    );
    for (const stream of [child.stdout, child.stderr])
      stream.on("data", (chunk) => {
        process.stdout.write(chunk);
        appendFileSync(log, chunk);
      });
    const [exit] = await once(child, "close");
    appendFileSync(log, "exit " + exit + "\n");
    if (exit !== 0) process.exitCode = 1;
  }
} finally {
  await server.close();
}
