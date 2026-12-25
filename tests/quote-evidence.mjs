import test from "node:test";
import assert from "node:assert/strict";
import { observeQuote } from "../src/runtime/quote-evidence.ts";
import { TraceBus } from "../public/runtime/trace.js";

test("only a completed nonmock OpenRouter quote call within one active run qualifies", () => {
  const bus = new TraceBus();
  const take = observeQuote(bus, new AbortController().signal);
  const run = bus.start("run");
  const agent = bus.start("agent", {parent:run});
  const tool = () => bus.start("tool", {parent:agent, tool:"website_get_print_quote", toolKind:"website"});
  const call = (overrides = {}) => {
    const id = bus.start("model_call", { parent: agent, routerHost: "openrouter.ai" });
    bus.end(id, { verifiedReal: true, mock: false, respModel: "example/model:free",
      toolCalls: ["website_get_print_quote"], content: "discard", ...overrides });
  };
  for (const invalid of [{mock:true},{verifiedReal:false},{status:"error"},
    {routerHost:"other"},{respModel:"unsafe value"},{toolCalls:[]},{parent:null}]) {
    call(invalid);
    tool();
    assert.equal(take(), undefined);
  }
  call();
  assert.equal(take(), undefined);
  call();
  tool();
  const evidence = take();
  assert.ok(evidence.latencyMs >= 0);
  assert.deepEqual(Object.keys(evidence).sort(), ["capturedAt","latencyMs","model","provider"]);
  assert.equal(take(), undefined);
  call();
  tool();
  bus.end(run);
  assert.equal(take(), undefined);
});

import { workflowOrigin } from "../src/runtime/workflow-origin.ts";
test("mixed provenance distinguishes uncertainty, local decisions and verified storage", () => {
  for (const event of ["authorization.allowed", "authorization.blocked", "execution.started", "execution.unknown"])
    assert.equal(workflowOrigin(event, "place_print_order").provenance, "local");
  for (const event of ["execution.committed", "execution.reconciled"])
    assert.equal(workflowOrigin(event, null).provenance, "indexeddb");
  for (const event of ["quote.received", "quote.changed", "tool.completed"])
    assert.equal(workflowOrigin(event, "get_print_quote").provenance, "simulated-mock");
  assert.equal(workflowOrigin("tool.completed", "get_print_quote", true).provenance, "browser-tool");
});

test("synthetic SSE through the bundled client requires the matching website tool span", async (t) => {
  const { LlmClient } = await import("../public/runtime/llm.js");
  const bus = new TraceBus();
  const controller = new AbortController();
  const take = observeQuote(bus, controller.signal);
  const parent = bus.start("agent", {parent:bus.start("run")});
  const name = "website_get_print_quote";
  const model = "example/model:free";
  const delta = { tool_calls: [{index:0,id:"test",type:"function",function:{name,arguments:"{}"}}] };
  const chunk = JSON.stringify({model,choices:[{delta,finish_reason:"tool_calls"}]});
  t.mock.method(globalThis, "fetch", async () => new Response("data: " + chunk + "\n\ndata: [DONE]\n\n"));
  const client = new LlmClient({trace:bus,baseUrl:"https://openrouter.ai/api/v1",apiKey:"offline-test"});
  await client.chat({model,messages:[],tools:[],parentSpan:parent});
  bus.start("tool", {parent,tool:name,toolKind:"website"});
  assert.equal(take()?.model,model);
  controller.abort();
  assert.equal(take(),undefined);
});
