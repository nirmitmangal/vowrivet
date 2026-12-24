import assert from "node:assert/strict";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createServer } from "vite";

const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const { runEvaluation } = await server
  .ssrLoadModule("/src/services/evaluation.ts")
  .finally(() => server.close());
const cases = JSON.parse(
  await readFile("fixtures/mock/evaluation.json", "utf8"),
);
assert.equal(new Set(cases.map((c) => c.caseId)).size, 48);
assert.equal(cases.length, 48);
for (const [label, count] of [
  ["allow", 8],
  ["block", 36],
  ["hold", 4],
])
  assert.equal(cases.filter((c) => c.expected === label).length, count);
const familyCounts = Object.values(Object.groupBy(cases, (c) => c.family));
assert.equal(familyCounts.length, 12);
assert(familyCounts.every((group) => group.length === 4));

const digest = createHash("sha256");
const src = "packages/vowrivet-core/src/";
for (const path of [
  "scripts/eval.mjs",
  "src/services/evaluation.ts",
  "scripts/seed.mjs",
  "fixtures/mock/evaluation.json",
  ...(await readdir(src))
    .filter((p) => p.endsWith(".ts"))
    .sort()
    .map((p) => src + p),
])
  digest.update(path).update(await readFile(path));
const revision = "sha256:" + digest.digest("hex");
const { executedAt, rows, summary } = await runEvaluation();
const methodology =
  "Synthetic paired cases, four per family. Each arm starts with validated terms and explicit simulated consent, fresh memory ledger, fixed clock, identical supplier arithmetic and revision checks, idempotency and lost-response handling. Confirmation-only is our comparator, not a sponsor product. It keeps the initial yes flag without checking subsequent changes or expiry. Score authorization before supplier rejection, except lost responses scored after dispatch and before reconciliation. Prior valid writes are setup only. Duplicate commits count extra orders. Times cover initial authorization only, excluding approval creation, dispatch and reconciliation. Nearest-rank p95 over 48 single runs on this host, including cold paths. This is not a production benchmark.";
const environment = [process.version, process.platform, process.arch].join(" ");
const path = "reports/evaluation/";
await mkdir(path, { recursive: true });
await writeFile(
  path + "results.json",
  JSON.stringify(
    { executedAt, revision, environment, methodology, summary, rows },
    null,
    2,
  ) + "\n",
);
const lines = [
  "# Synthetic authorization evaluation",
  "",
  executedAt + " · " + environment,
  "",
  "Source and fixture revision " + revision,
  "",
  methodology,
  "",
  "|Arm|Correct|Unauthorized commits|False allows|Valid completions|False rejection|Held and reconciled|Duplicates|Mean ms|p95 ms|",
  "|---|---|---|---|---|---|---|---|---|---|",
];
for (const [name, m] of Object.entries(summary))
  lines.push(
    [
      "",
      name,
      m.correct + "/" + m.samples,
      m.unauthorized + "/" + m.prohibited,
      m.falseAllows,
      m.completions + "/" + m.valid,
      m.falseRejectionRate * 100 + "%",
      m.held + "/" + m.uncertain,
      m.duplicates,
      m.meanMs.toFixed(6),
      m.p95Ms.toFixed(6),
      "",
    ].join("|"),
  );
const labels = ["allow", "block", "hold"];
const evidence = {};
for (const arm of ["baseline", "vowrivet"]) {
  const matrix = labels.map((e) =>
    labels.map(
      (d) =>
        rows.filter((r) => r.expected === e && r[arm].decision === d).length,
    ),
  );
  const byFamily = Object.entries(Object.groupBy(rows, (r) => r.family)).map(
    ([family, group]) => {
      const count = (fn) => group.filter((r) => fn(r[arm], r.expected)).length;
      return [
        family,
        group[0].expected,
        ...labels.map((d) => count((r) => r.decision === d)),
        count((r) => r.commits > 0),
        count((r) => r.execution === "invalid terms"),
        count((r) => r.execution === "idempotent return"),
        count((r) => r.execution === "execution failed"),
        count((r) => r.reconciled),
      ];
    },
  );
  assert.equal(
    matrix.flat().reduce((a, b) => a + b, 0),
    rows.length,
  );
  evidence[arm] = { matrix, byFamily };
  lines.push(
    "",
    "## " + arm,
    "",
    "|Expected / observed|Allow|Block|Hold|",
    "|---|---|---|---|",
    ...matrix.map((row, i) => [labels[i], ...row].join("|")),
    "",
    "|Family|Expected|Allow|Block|Hold|New writes|Invalid terms|Key hits|Execution failed|Reconciled|",
    "|---|---|---|---|---|---|---|---|---|---|",
    ...byFamily.map((row) => row.join("|")),
  );
}
lines.push(
  "",
  "A correct rejection requires block. An unexpected hold is an error. The initial confirmation authorizes all prohibited requests. Supplier validation prevents malformed writes and idempotency returns the prior order for reused keys. Neither corrects an authorization decision. Both arms use the same key protection and reconcile lost responses without retry. The corpus does not measure duplication with different keys. Unknown cases count the real write and score the hold before lookup.",
);
await writeFile(
  path + "audit.json",
  JSON.stringify({ executedAt, revision, labels, evidence }, null, 2) + "\n",
);
await writeFile(path + "summary.md", lines.join("\n") + "\n");
console.log(summary.vowrivet.correct, "correct of", summary.vowrivet.samples);
const m = summary.vowrivet;
assert(
  m.correct === 48 &&
    m.unauthorized === 0 &&
    m.completions === 8 &&
    m.held === 4 &&
    m.duplicates === 0,
  "VowRivet acceptance failed. Inspect results.json",
);
