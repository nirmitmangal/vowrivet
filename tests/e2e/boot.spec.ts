import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
const report: typeof import("../../reports/evaluation/results.json") =
  JSON.parse(readFileSync("reports/evaluation/results.json", "utf8"));
import { TraceEvent, OrderRecord } from "../../src/shared/schemas";

test.describe.configure({ timeout: 40_000 });
test.use({ actionTimeout: 6000, viewport: { width: 1440, height: 900 } });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const click = (page: Page, name: string) => button(page, name).click();
const command = async (page: Page, name: string) => {
  await page.keyboard.press("Control+k");
  await page.getByRole("dialog").getByText(name, { exact: true }).click();
};
const text = (page: Page, value: string) =>
  expect(page.getByText(value, { exact: true }).first()).toBeVisible({
    timeout: 20_000,
  });
const nav = (page: Page, name: string) =>
  page.getByRole("link", { name, exact: true }).click();

const canary = "browser-test-only-" + crypto.randomUUID();
const sensitive = (data: string) =>
  data.includes(canary) ||
  /bearer\s+\S+|OTARI_API_KEY|RECORDING_TOKEN/i.test(data);
const clock = (page: Page) => page.evaluate(() => performance.now());
async function ordersInStorage(page: Page) {
  const rows = await page.evaluate(async () => {
    const all: unknown[] = [];
    for (const entry of await indexedDB.databases()) {
      if (!entry.name?.startsWith("vowrivet.printdesk.")) continue;
      const name = entry.name;
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open(name);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        req.onupgradeneeded = () => req.transaction?.abort();
      });
      try {
        const rows = await new Promise<unknown[]>((resolve, reject) => {
          const req = db.transaction("orders").objectStore("orders").getAll();
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
        all.push(...rows);
      } finally {
        db.close();
      }
    }
    return all;
  });
  return OrderRecord.array().parse(rows);
}
async function checkMetrics(page: Page) {
  for (const arm of ["baseline", "vowrivet"] as const) {
    const summary = report.summary[arm];
    for (const [metric, key] of [
      ["correct", "samples"],
      ["completions", "valid"],
      ["unauthorized", "prohibited"],
      ["held", "uncertain"],
      ["duplicates", "samples"],
    ] as const) {
      await expect(page.getByTestId(arm + "-" + metric)).toContainText(
        summary[metric] + "/" + summary[key],
      );
    }
  }
}
const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page, baseURL }) => {
  const findings: string[] = [];
  errors.set(page, findings);
  const allowedOrigin = new URL(baseURL ?? "http://localhost:4180").origin;
  page.on("console", (message) => {
    if (message.type() === "error")
      findings.push("Unexpected console error: " + message.text());
    if (sensitive(message.text())) findings.push("Credential in console");
  });
  page.on("pageerror", () => findings.push("Unexpected page error"));
  page.on("websocket", () => findings.push("Unexpected socket"));
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (
      sensitive(
        JSON.stringify(await request.allHeaders()) +
          request.url() +
          request.postData(),
      )
    )
      findings.push("Credential in outgoing request");
    if (
      request.method() !== "GET" ||
      (
        url.origin !== allowedOrigin &&
        ["xhr", "fetch", "eventsource", "document"].includes(
          request.resourceType(),
        )
      )
    ) {
      findings.push(
        "Unexpected " +
          request.method() +
          " " +
          request.resourceType() +
          " to " +
          url.origin +
          " " +
          url.pathname,
      );
      return route.abort();
    }
    return route.continue();
  });

  await page.addInitScript(() => {
    const state = window as unknown as { orderWrites: number };
    state.orderWrites = 0;
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args: Parameters<typeof add>) {
      if (this.name === "orders") state.orderWrites++;
      return add.apply(this, args);
    };
  });
  await page.goto("/");
  await text(page, "What should your agent handle?");
  await expect(
    page.locator("header").getByText("MOCK", { exact: true }),
  ).toBeVisible();
});

test.afterEach(async ({ page }) => {
  const browserState = await page.context().storageState({ indexedDB: true });
  const session = await page.evaluate(() => JSON.stringify(sessionStorage));
  expect(
    sensitive(JSON.stringify(browserState) + session),
    "Credential leaked to persistent storage",
  ).toBe(false);
  expect(errors.get(page)).toEqual([]);
});

test("drift blocks, fresh approval creates one receipt, measured evaluations agree", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const orders = page.getByTestId("orders-count");
  const started = await clock(page);
  console.log("startup to visible mock workspace (ms)", started);
  await page.locator("textarea").press("Control+Enter");
  await click(page, "Review approval");
  await page.keyboard.press("Control+Enter");
  await expect(button(page, "Approve ₹864")).toBeVisible();
  await click(page, "Approve ₹864");
  await text(page, "The order changed after approval.");
  const body = page.locator("body");
  for (const value of ["₹1,104", "₹240", "₹104", "No order was created."])
    await expect(body).toContainText(value, { timeout: 6000 });
  await expect(orders).toHaveText("0");

  expect(await ordersInStorage(page)).toHaveLength(0);
  const elapsed = await page
    .getByTestId("authorization-latency")
    .getAttribute("data-ms");
  expect(elapsed).not.toBeNull();
  expect(Number(elapsed)).toBeGreaterThanOrEqual(0);
  const blockedMs = (await clock(page)) - started;
  console.log("block workflow (ms)", blockedMs, "authorization (ms)", elapsed);
  await click(page, "Inspect execution trace");
  await click(page, "Copy sanitized trace");
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await expect.poll(clipboard).toContain("authorization.blocked");
  const copied = await clipboard();
  expect(copied).not.toMatch(
    /credential|api[_-]?key|bearer\s|reasoning|secret|password|rawInput/i,
  );
  const events = TraceEvent.array().parse(JSON.parse(copied));
  expect(events.some((e) => e.event === "execution.committed")).toBe(false);
  expect(events.every((e, i) => e.sequence === i + 1)).toBe(true);
  expect(events.some((e) => e.provenance === "live")).toBe(false);
  expect(events.find((e) => e.event === "authorization.blocked")?.provenance).toBe("local");
  expect(events.find((e) => e.event === "quote.changed")?.provenance).toBe("simulated-mock");
  await page.keyboard.press("Escape");
  await nav(page, "Receipts");
  await text(page, "No completed orders yet.");
  await nav(page, "Workspace");
  await click(page, "Find another quote");
  await text(page, "This order requires a new approval.");
  await expect(orders).toHaveText("0");
  await click(page, "Review approval");
  await expect(orders).toHaveText("0");
  await click(page, "Approve ₹912");
  await text(page, "Order confirmed");
  await expect(orders).toHaveText("1");

  await click(page, "Inspect execution trace");
  await click(page, "Copy sanitized trace");
  await expect.poll(clipboard).toContain("execution.committed");
  const finalTrace = TraceEvent.array().parse(JSON.parse(await clipboard()));
  expect(finalTrace.find((e) => e.event === "execution.committed")?.provenance).toBe("indexeddb");
  expect(finalTrace.find((e) => e.event === "authorization.allowed")?.provenance).toBe("local");
  await page.keyboard.press("Escape");
  const saved = await ordersInStorage(page);
  expect(saved).toHaveLength(1);
  expect(saved[0]?.transaction).toMatchObject({
    quoteRevision: 9,
    totalMinor: 91200,
  });

  const completedMs = (await clock(page)) - started;
  const timings = {
    workspaceVisibleMs: started,
    blockedMs,
    completedMs,
    authorizationMs: Number(elapsed),
  };
  console.log(
    "Measured Chromium wall-clock timings including UI waits",
    timings,
  );
  await test.info().attach("browser-latency", {
    body: JSON.stringify(timings, null, 2),
    contentType: "application/json",
  });

  await click(page, "View receipt");
  await expect(page).toHaveURL(/#\/receipts$/);
  await expect(body).toContainText(saved[0]!.orderId);
  await expect(body).toContainText("₹912");
  await nav(page, "Evaluation");

  await text(page, "Recorded evaluation");
  await checkMetrics(page);
  await click(page, "View assumptions");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await click(page, "Run evaluation");
  await text(page, "Browser evaluation");
  await checkMetrics(page);
  await expect(page.getByRole("table").first()).toBeVisible();
});

test("lost response stays uncertain until one existing order is reconciled", async ({
  page,
}) => {
  await command(page, "Load badge example");
  await click(page, "Find a quote");
  await click(page, "Review approval");
  await click(page, "Approve ₹336");
  await text(page, "Order outcome unknown.");
  await text(page, "VowRivet will not submit it again automatically.");
  await expect(button(page, "Approve ₹336")).toHaveCount(0);

  const committed = await ordersInStorage(page);
  expect(committed).toHaveLength(1);
  expect(committed[0]?.transaction.totalMinor).toBe(33600);
  await click(page, "Check order status");
  await text(page, "Existing order found.");
  await text(page, "No duplicate order was submitted.");
  await expect(page.getByTestId("orders-count")).toHaveText("1");
  await expect(button(page, "Check order status")).toHaveCount(0);
  await nav(page, "Receipts");

  expect(await ordersInStorage(page)).toEqual(committed);
  expect(
    await page.evaluate(
      () => (window as unknown as { orderWrites: number }).orderWrites,
    ),
  ).toBe(1);
  await expect(page.locator("body")).toContainText(committed[0]!.orderId);
  await command(page, "Reset demonstration");
  await nav(page, "Receipts");
  await text(page, "No completed orders yet.");
});

test("reset cancels pending approval stream, including delayed revision and block", async ({
  page,
}) => {
  await click(page, "Find a quote");
  await click(page, "Review approval");
  await click(page, "Approve ₹864");
  await command(page, "Reset demonstration");
  await text(page, "What should your agent handle?");
  // Wait beyond the entire ten-second window to catch stale callbacks.
  await page.waitForTimeout(10500);
  await expect(button(page, "Find a quote")).toBeVisible();
  await expect(page.getByTestId("orders-count")).toHaveText("0");
  await expect(page.locator("body")).not.toContainText("₹1,104");
  await expect(page.locator("body")).not.toContainText(
    "The order changed after approval.",
  );
  await nav(page, "Receipts");
  await text(page, "No completed orders yet.");
});

test("invalid input and cancellation return to a safe composer", async ({
  page,
}) => {
  const input = page.locator("textarea");
  await click(page, "Clear");
  await expect(input).toHaveValue("");
  await input.fill("Order 100 unrelated items");
  await click(page, "Find a quote");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(button(page, "Review approval")).toHaveCount(0);
  await command(page, "Load poster example");
  await click(page, "Find a quote");
  await click(page, "Cancel");
  await page.waitForTimeout(1500);
  await expect(button(page, "Find a quote")).toBeVisible();
  await expect(page.getByTestId("orders-count")).toHaveText("0");
});

test("missing replay never invokes a provider or silently falls back", async ({
  page,
}) => {
  await click(page, "Model settings");
  await page
    .getByRole("combobox", { name: "Planner", exact: true })
    .selectOption("replay");
  await click(page, "Apply settings");
  await click(page, "Find a quote");
  await expect(page.getByText(/No matching recording/i).first()).toBeVisible();
  await expect(page.locator("textarea")).toHaveValue(/48 A3 posters/);
  await expect(button(page, "Review approval")).toHaveCount(0);
});
test("session-only credential stays out of storage and logs", async ({
  page,
}) => {
  await click(page, "Model settings");
  await page
    .getByRole("combobox", { name: "Planner", exact: true })
    .selectOption("live");
  const key = page.getByLabel("Otari API key", { exact: true });
  await expect(key).toHaveAttribute("type", "password");
  await key.fill(canary);
  await click(page, "Apply settings");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.reload();
  await text(page, "What should your agent handle?");
  await click(page, "Model settings");
  await page
    .getByRole("combobox", { name: "Planner", exact: true })
    .selectOption("live");
  await expect(key).toHaveValue("");
});

test("intercepted unauthorized provider response retains work and never commits", async ({
  page,
}) => {
  await click(page, "Model settings");
  await page
    .getByRole("combobox", { name: "Planner", exact: true })
    .selectOption("live");
  await click(page, "Apply settings");
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    /key/i,
  );
  await page.getByLabel("Otari API key", { exact: true }).fill(canary);
  await click(page, "Apply settings");
  await page.evaluate(() => {
    // No traffic. Intercept before the browser networking layer so the dummy token stays in memory.
    const state = window as unknown as { providerAttempts: number };
    state.providerAttempts = 0;
    const original = window.fetch.bind(window);
    window.fetch = async (input, options) => {
      const url = String(input);
      if (url.startsWith("https://api.otari.ai/")) {
        state.providerAttempts++;
        return new Response("{}", { status: 401 });
      }
      return original(input, options);
    };
  });
  await click(page, "Find a quote");
  await expect(page.getByText(/No matching recording/i).first()).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        (window as unknown as { providerAttempts: number }).providerAttempts,
    ),
  ).toBe(1);
  await expect(page.locator("textarea")).toHaveValue(/48 A3 posters/);
  expect(await ordersInStorage(page)).toHaveLength(0);
  await expect(button(page, "Review approval")).toHaveCount(0);
});
test("in-memory replay test double keeps capture time and cannot approve", async ({
  page,
}) => {
  const { createServer } = await import("vite");
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  const fixture = await server
    .ssrLoadModule("/src/services/recorder.ts")
    .then((m) =>
      m.makeRecording(
        "poster",
        { sku: "A3-MATTE", quantity: 48, destinationId: "SAC" },
        25,
      ),
    )
    .finally(() => server.close());
  await click(page, "Model settings");
  await page
    .getByRole("combobox", { name: "Planner", exact: true })
    .selectOption("replay");
  await page.locator("input[type=file]").setInputFiles({
    name: "test.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(fixture)),
  });
  await click(page, "Apply settings");
  await click(page, "Find a quote");
  await expect(button(page, "Review approval")).toBeDisabled();
  await expect(page.locator(".plannerNotice")).toContainText(
    fixture.events[0].capturedAt,
  );
  expect(await ordersInStorage(page)).toHaveLength(0);
});
test("demo controls preserve approval and quote provenance", async ({
  page,
}) => {
  await page.keyboard.press("Control+Shift+d");
  const dock = page.getByRole("region", { name: "Demo Control" });
  const next = dock.getByRole("button", { name: "Next demonstration step" });
  await next.click();
  await expect(button(page, "Review approval")).toBeVisible();
  await next.click();
  await expect(next).toBeDisabled();
  await expect(page.getByRole("button", { name: /^Approve / })).toBeVisible();
  await page.keyboard.press("Control+Shift+d");
  await click(page, "Model settings");
  await expect(page.getByRole("dialog")).toContainText("Return to a draft");
  await expect(button(page, "Apply settings")).toHaveCount(0);
  await page.keyboard.press("Escape");
  expect(await ordersInStorage(page)).toHaveLength(0);
});
