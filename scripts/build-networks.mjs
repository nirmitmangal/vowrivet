import { execFileSync } from "node:child_process";
import {
  accessSync,
  existsSync,
  cpSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { build } from "vite";
const root = resolve("vendor/agentic-web");
const skill = join(root, "skills/agentify-website");
const generator = join(skill, "scripts/build_network.mjs");
accessSync(generator);
const git = (...args) =>
  execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
const revision = git("rev-parse", "HEAD");
if (
  !/^[a-f0-9]{40}$/.test(revision) ||
  revision !== process.env.AGENTIC_WEB_REVISION ||
  git("status", "--porcelain") ||
  resolve(git("rev-parse", "--show-toplevel")) !== root
)
  throw Error(
    "Require a clean, reviewed Agentic Web checkout matching AGENTIC_WEB_REVISION",
  );
const origin = process.env.APP_ORIGIN ?? "http://localhost:8080";
if (
  origin !== "http://localhost:8080" &&
  (new URL(origin).origin !== origin || !origin.startsWith("https://"))
)
  throw Error("Expected an exact HTTPS origin");
const output = mkdtempSync(resolve("networks/generated-"));
const env = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot };
for (const name of ["vowrivet", "printdesk"]) {
  const dir = name === "printdesk" ? join(output, "peer") : output;
  mkdirSync(dir, { recursive: true });
  const source = join(dir, name + ".hocon"),
    manifest = join(dir, "agent-manifest.json");
  for (const [input, path] of [
    [".hocon", source],
    [".manifest.json", manifest],
  ]) {
    const raw = readFileSync("networks/" + name + input, "utf8");
    writeFileSync(
      path,
      raw.replaceAll("http://localhost:8080", () => origin),
    );
  }
  writeFileSync(
    join(dir, "links.json"),
    JSON.stringify(
      {
        version: 1,
        networks: {
          [name]:
            name === "vowrivet"
              ? { printdesk: origin + "/peer/printdesk" }
              : {},
        },
      },
      null,
      2,
    ),
  );
  if (existsSync(join(root, "NOTICE")))
    cpSync(join(root, "NOTICE"), join(dir, "AGENTIC-WEB-NOTICE"));
  cpSync(join(skill, "runtime"), join(dir, "runtime"), { recursive: true });
  cpSync(join(root, "LICENSE"), join(dir, "AGENTIC-WEB-LICENSE"));
  await build({
    configFile: false,
    publicDir: false,
    envFile: false,
    build: {
      outDir: dir,
      emptyOutDir: false,
      lib: {
        entry: resolve("src/runtime/bootstrap.ts"),
        formats: ["es"],
        fileName: () => "site-actions.js",
      },
    },
  });
  if (name === "printdesk") {
    await build({
      configFile: false,
      publicDir: false,
      envFile: false,
      build: {
        outDir: join(dir, "bridge"),
        emptyOutDir: false,
        lib: {
          entry: resolve("src/runtime/peer.ts"),
          formats: ["es"],
          fileName: () => "bridge-actions.js",
        },
      },
    });
    writeFileSync(
      join(dir, "index.html"),
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PrintDesk</title><main><h1>PrintDesk</h1><p>MOCK supplier. Read-only synthetic catalog. Model requests can incur charges.</p><div id="agent-app"></div><script type="module" src="./peer.js"></script></main></html>',
    );
    writeFileSync(
      join(dir, "peer.js"),
      `import { bootNetwork } from "./site-actions.js";
bootNetwork()
  .then(() => {
    const root = document.getElementById("agent-app");
    if (!root) return;
    const mark = () => {
      const input = root.querySelector("textarea:not([data-agent-check])") ?? root.querySelector('input:not([data-agent-check]):not([type="password"])');
      input?.setAttribute("data-agent-check", "input");
      const send = root.querySelector('button[type="submit"]:not([data-agent-check])') ?? root.querySelector("button:not([disabled]):not([data-agent-check])");
      send?.setAttribute("data-agent-check", "send");
    };
    mark();
    new MutationObserver(mark).observe(root, { childList: true, subtree: true });
  })
  .catch(() => {
    document.getElementById("agent-app").textContent = "Network unavailable.";
  });`,
    );
  }
  const args = [generator, source, "--manifest", manifest];
  for (const flags of [[], ["--check"]])
    execFileSync(process.execPath, [...args, ...flags], {
      stdio: "inherit",
      env,
    });
  JSON.parse(readFileSync(join(dir, name + ".network.json"), "utf8"));
}
writeFileSync(join(output, "UPSTREAM_REVISION"), revision + "\n");
console.log("Local staging only", output);
