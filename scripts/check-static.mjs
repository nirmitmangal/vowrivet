import assert from "node:assert/strict";
import { preview } from "vite";
import { existsSync, readFileSync } from "node:fs";
const server = await preview({
  preview: { host: "localhost", port: 4182, strictPort: true },
});
const origin = "http://localhost:4182";
try {
  const html = await (await fetch(origin)).text();
  assert(html.includes("VowRivet"));
  const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((x) => x[1]);
  assert(urls.some((url) => url.endsWith(".js")));
  for (const url of urls) {
    const asset = new URL(url, origin);
    assert.equal(asset.origin, origin);
    const response = await fetch(asset, { redirect: "error" });
    assert(response.ok);
    if (url.endsWith(".js"))
      assert.match(response.headers.get("content-type"), /javascript/);
    if (url.endsWith(".css"))
      assert.match(response.headers.get("content-type"), /text\/css/);
  }
  assert.equal(
    (await fetch(origin + "/__dev/recording", { method: "POST" })).status,
    404,
  );
  console.log("Built site assets and MIME checks passed. No recording route.");
  const missing = [];
  for (const [prefix, network] of [
    ["/", "vowrivet"],
    ["/peer/", "printdesk"],
  ]) {
    for (const file of [
      "agent-manifest.json",
      network + ".network.json",
      "links.json",
      "agent-mcp.json",
      "site-actions.js",
      "runtime/index.js",
      "runtime/sandbox-worker.js",
      "bridge/action-bridge.html",
      ...(prefix === "/peer/"
        ? ["index.html", "peer.js", "bridge/bridge-actions.js"]
        : []),
    ]) {
      const path = prefix + file;
      if (!existsSync("dist" + path)) {
        missing.push(path);
        continue;
      }
      const response = await fetch(origin + path, {
        headers: { Origin: "https://unrelated.example" },
        redirect: "error",
      });
      assert(response.ok, path);
      if (
        ![
          "index.html",
          "site-actions.js",
          "bridge/action-bridge.html",
          "peer.js",
          "bridge/bridge-actions.js",
        ].includes(file)
      )
        assert.equal(
          response.headers.get("access-control-allow-origin"),
          "*",
          path,
        );
      const mime = response.headers.get("content-type") || "";
      assert(
        mime.includes(
          file.endsWith(".json")
            ? "application/json"
            : file.endsWith(".js")
              ? "javascript"
              : "text/html",
        ),
        path + " MIME " + mime,
      );
      const data = Buffer.from(await response.arrayBuffer());
      assert.deepEqual(data, readFileSync("public" + path));
      if (file.endsWith(".json")) {
        const obj = JSON.parse(data.toString("utf8"));
        if (file === "agent-manifest.json")
          assert(obj.networks.some((n) => n.name === network));
        if (network === "vowrivet" && file === "vowrivet.network.json")
          assert(data.toString().includes("/peer/printdesk"));
      }
    }
  }
  if (missing.length)
    throw Error("Incomplete official resources: " + missing.join(", "));
  console.log(
    "Local public asset checks passed. External HTTPS and cross-origin behavior still require deployment.",
  );
} finally {
  await server.close();
}
