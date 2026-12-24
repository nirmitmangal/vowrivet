import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
async function scan(dir) {
  for (const f of await readdir(dir, { withFileTypes: true })) {
    if (
      [
        ".git",
        "node_modules",
        ".vrtemp",
        "test-results",
        "playwright-report",
      ].includes(f.name) ||
      f.isSymbolicLink()
    )
      continue;
    const path = join(dir, f.name);
    if (f.isDirectory()) {
      if (
        path.replaceAll(String.fromCharCode(92), "/") === "vendor/agentic-web"
      )
        continue;
      await scan(path);
      continue;
    }
    if (f.name.startsWith(".env") && f.name !== ".env.example" && dir === ".")
      continue;
    if (/\.(png|woff2)$/.test(path)) continue;
    if (
      /runtime[\\/]generated[\\/]agent-runner\.bundle\.js$/.test(path)
    ) continue;
    const content = await readFile(path, "utf8");
    if (
      (/^(dist|public|fixtures|submission)[\\/]/.test(path) &&
        /Bearer\s+[a-zA-Z0-9._~-]{12,}|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(
          content,
        )) ||
      /^\.env(?!\.example)/.test(f.name) ||
      /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|(?:sk-|ghp_)[\w-]{24,}|(?:OTARI_API_KEY|RECORDING_TOKEN)[ \t]*[:=][ \t]*["']?[a-zA-Z0-9_-]{8,}|VITE_\w*(?:SECRET|API_KEY|TOKEN)/.test(
        content,
      )
    ) {
      console.error("Potential secret:", path);
      process.exitCode = 1;
    }
  }
}
await scan(".");
