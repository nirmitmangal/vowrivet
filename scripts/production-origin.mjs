import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (host || process.env.VERCEL === "1") {
  assert(host && /^[a-z0-9.-]+[.][a-z]{2,}$/i.test(host), "Missing or invalid production hostname");
  const origin = new URL("https://" + host).origin;
  const updated = new Map();
  for (const name of ["links.json","agent-manifest.json","vowrivet.network.json","peer/links.json","peer/agent-manifest.json","peer/printdesk.network.json"]) {
    const path = "dist/" + name;
    const raw = readFileSync(path,"utf8").replaceAll("http://localhost:8080",origin);
    assert(!/localhost|127[.]0[.]0[.]1|\[::1\]/i.test(raw),path);
    updated.set(path,raw);
    JSON.parse(raw);
  }
  const peer = origin + "/peer/printdesk";
  assert.equal(JSON.parse(updated.get("dist/links.json")).networks.vowrivet.printdesk,peer);
  assert.deepEqual(JSON.parse(updated.get("dist/agent-manifest.json")).allowed_peers,[origin]);
  assert(updated.get("dist/vowrivet.network.json").includes(peer));
  for (const [path,raw] of updated) writeFileSync(path,raw);
  console.log("Verified network origin",origin);
}
