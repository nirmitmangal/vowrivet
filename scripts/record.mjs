import { createServer } from "vite";
import { parseEnv } from "node:util";
import { readFile } from "node:fs/promises";
const [mode, sample] = process.argv.slice(2);
if (
  !["--live", "--verify"].includes(mode) ||
  !["poster", "badge"].includes(sample) ||
  process.argv.length !== 4
) {
  console.error(
    "Usage: npm run record -- --verify poster|badge (or --live with explicit authorization)",
  );
  process.exitCode = 1;
} else {
  let vite;
  try {
    const env =
      mode === "--live" ? parseEnv(await readFile(".env", "utf8")) : {};
    if (process.env.NODE_ENV === "production")
      throw Error("RECORDING_DISABLED");
    vite = await createServer({
      configFile: false,
      envFile: false,
      logLevel: "silent",
      server: { middlewareMode: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true },
    });
    const { run } = await vite.ssrLoadModule(
      "/tooling/recording-middleware.ts",
    );
    const result = await run(mode, sample, env);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    const codes = [
      "RECORDING_UNAVAILABLE",
      "RECORDING_INVALID",
      "RECORDING_DISABLED",
      "PROVIDER_FAILURE",
      "RECORDING_FAILURE",
      "PROVIDER_CONFIGURATION",
    ];
    console.error(
      codes.includes(error.message) ? error.message : "RECORDING_FAILURE",
    );
    process.exitCode = 1;
  } finally {
    await vite?.close();
  }
}
