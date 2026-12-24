import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const out = "public/fonts";
mkdirSync(out, { recursive: true });
let css = "";
for (const [slug, name] of [
  ["newsreader", "Newsreader"],
  ["ibm-plex-sans", "IBM Plex Sans"],
  ["ibm-plex-mono", "IBM Plex Mono"],
]) {
  const root = join("node_modules", "@fontsource", slug);
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(pkg.name, "@fontsource/" + slug);
  assert.equal(pkg.license, "OFL-1.1");
  copyFileSync(join(root, "LICENSE"), join(out, slug + "-LICENSE.txt"));
  for (const weight of [400, 500, 600, 700]) {
    const file = slug + "-latin-" + weight + "-normal.woff2";
    const bytes = readFileSync(join(root, "files", file));
    assert.equal(bytes.subarray(0, 4).toString(), "wOF2");
    writeFileSync(join(out, file), bytes);
    css +=
      '@font-face{font-family:"' +
      name +
      '";font-style:normal;font-weight:' +
      weight +
      ';font-display:swap;src:url("./' +
      file +
      '") format("woff2")}\n';
  }
}
writeFileSync(join(out, "local.css"), css);
const html = readFileSync("index.html", "utf8");
if (!html.includes("/fonts/local.css"))
  writeFileSync(
    "index.html",
    html.replace(
      "</head>",
      '<link rel="stylesheet" href="/fonts/local.css">\n  </head>',
    ),
  );
