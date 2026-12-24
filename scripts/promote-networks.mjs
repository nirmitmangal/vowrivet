import {
  cpSync,
  existsSync,
  readFileSync,
  realpathSync,
  lstatSync,
  readdirSync,
} from "node:fs";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
const [folder, revision, origin] = process.argv.slice(2);
assert(
  /^generated-[a-zA-Z0-9]+$/.test(folder) && /^[a-f0-9]{40}$/.test(revision),
);
assert(
  origin === "http://localhost:8080" ||
    (new URL(origin).origin === origin && origin.startsWith("https://")),
);
const root = resolve("networks", folder);
assert.equal(realpathSync(root), root);
assert.equal(
  readFileSync(join(root, "UPSTREAM_REVISION"), "utf8").trim(),
  revision,
);
const jobs = [];
assert.equal(realpathSync("public"), resolve("public"));
function collect(rel) {
  const file = join(root, rel);
  const stat = lstatSync(file);
  assert(!stat.isSymbolicLink() && realpathSync(file) === file);
  if (stat.isDirectory()) {
    for (const child of readdirSync(file)) collect(join(rel, child));
    return;
  }
  assert(
    stat.isFile() && !/\.hocon$|\.env|\.pem$|\.key$|\.map$/i.test(rel),
    rel,
  );
  const dest = resolve("public", rel);
  for (
    let dir = resolve(dest, "..");
    dir !== resolve("public");
    dir = resolve(dir, "..")
  ) {
    if (existsSync(dir)) assert.equal(realpathSync(dir), dir);
  }
  if (existsSync(dest))
    assert(
      realpathSync(dest) === dest &&
        readFileSync(dest).equals(readFileSync(file)),
      "Refusing to overwrite " + dest + ". Use a clean extraction.",
    );
  jobs.push([file, dest]);
}
for (const site of ["", "peer"]) {
  const name = site ? "printdesk" : "vowrivet";
  for (const file of [
    "agent-manifest.json",
    "links.json",
    "agent-mcp.json",
    name + ".network.json",
    "bridge",
    "runtime",
    ".well-known",
    "site-actions.js",
    "AGENTIC-WEB-LICENSE",
    ...(site ? ["index.html", "peer.js"] : []),
  ])
    collect(join(site, file));
  if (existsSync(join(root, site, "AGENTIC-WEB-NOTICE")))
    collect(join(site, "AGENTIC-WEB-NOTICE"));
}
assert.equal(
  JSON.parse(readFileSync(join(root, "links.json"), "utf8")).networks.vowrivet
    .printdesk,
  origin + "/peer/printdesk",
);
assert(
  readFileSync(join(root, "vowrivet.network.json"), "utf8").includes(
    origin + "/peer/printdesk",
  ),
);
if (origin.startsWith("https:")) {
  for (const [file] of jobs) {
    if (file.endsWith(".json") && !file.includes(join("runtime", "/"))) {
      const json = JSON.parse(readFileSync(file, "utf8"));
      assert(
        !/localhost|127\.0\.0\.1|\[::1\]/i.test(JSON.stringify(json)),
        "Loopback reference: " + file,
      );
    }
  }
}
collect("UPSTREAM_REVISION");
for (const [src, dest] of jobs) cpSync(src, dest, { force: false });
console.log("Copied reviewed assets:", jobs.length);
