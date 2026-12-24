import { test, expect } from "@playwright/test";
import { createServer } from "vite";
test("registered agent action hands off a proposal without granting authority", async ({
  page,
}) => {
  test.setTimeout(90000);
  const server = await createServer({
    configFile: false,
    envFile: false,
    esbuild: { jsx: "automatic" },
    server: {
      host: "localhost",
      port: 8080,
      strictPort: true,
      hmr: false,
      watch: null,
    },
  });
  try {
    await server.listen();
    await page.goto("http://localhost:8080/#/workspace");
    await page.locator("textarea").waitFor();
    const result = await page.evaluate(async () => {
      const load = (path: string) => import(path);
      const { bindActions, registerActions } = await load(
        "/src/runtime/bootstrap.ts",
      );
      const { workspaceActions } = await load("/src/runtime/handoff.ts");
      const map = new Map<string, (a: unknown) => Promise<unknown>>();
      const session = new AbortController();
      bindActions(workspaceActions(session.signal));
      registerActions({
        register: ({
          name,
          execute,
        }: {
          name: string;
          execute: (a: unknown) => Promise<unknown>;
        }) => map.set(name, execute),
      });
      const get = map.get("get_print_quote")!;
      const put = map.get("place_print_order")!;
      const input = { sku: "BADGE-54", quantity: 24, destinationId: "VOL" };
      const bad = await get({ ...input, approvalId: "invented" });
      const [quote, duplicate] = await Promise.all([get(input), get(input)]);
      const forged = await put({
        approvalId: "invented",
        idempotencyKey: "invented",
        expectedQuoteRevision: 3,
        quoteId: "Q-BDG-024",
      });
      Object.assign(window, { oldQuote: () => get(input) });
      return { bad, quote, duplicate, forged };
    });
    expect(result.bad).toMatchObject({ ok: false });
    expect(result.quote).toMatchObject({ totalMinor: 33600, quoteRevision: 3 });
    expect(result.duplicate).toMatchObject({ ok: false });
    expect(result.forged).toMatchObject({ ok: false });
    await page.getByRole("button", { name: "Review approval" }).click();
    const approve = page.getByRole("button", { name: /Approve .*336/ });
    await approve.evaluate((el) => (el as HTMLElement).click());
    await expect(approve).toBeVisible();
    await expect(page.getByTestId("orders-count")).toHaveText("0");
    await approve.click();
    await expect(
      page.getByText("Order outcome unknown.", { exact: true }).first(),
    ).toBeVisible();
    await page.getByRole("button", { name: "Check order status" }).click();
    await expect(page.getByTestId("orders-count")).toHaveText("1");
    await page.keyboard.press("Control+k");
    await page
      .getByRole("dialog")
      .getByText("Reset demonstration", { exact: true })
      .click();
    expect(
      await page.evaluate(() =>
        (window as unknown as { oldQuote: () => Promise<unknown> }).oldQuote(),
      ),
    ).toMatchObject({ ok: false });
    await expect(
      page.getByRole("button", { name: "Find a quote" }),
    ).toBeVisible();
    await page.reload();
    await page.locator("textarea").waitFor();
    await page.evaluate(async () => {
      const load = (path: string) => import(path);
      const { bindActions, registerActions } = await load(
        "/src/runtime/bootstrap.ts",
      );
      const { workspaceActions } = await load("/src/runtime/handoff.ts");
      const { useWorkflow } = await load("/src/state/workflow-store.ts");
      const map = new Map<string, (args: unknown) => Promise<unknown>>();
      bindActions(workspaceActions(new AbortController().signal));
      registerActions({
        register: ({
          name,
          execute,
        }: {
          name: string;
          execute: (args: unknown) => Promise<unknown>;
        }) => map.set(name, execute),
      });
      await map.get("get_print_quote")!({
        sku: "A3-MATTE",
        quantity: 48,
        destinationId: "SAC",
      });
      Object.assign(window, {
        verifyReceipt: async () => {
          const state = useWorkflow.getState();
          const { approvalId, quote } = state.activeReceipt;
          const args = {
            approvalId,
            idempotencyKey: approvalId,
            quoteId: "Q-EXH-048",
            expectedQuoteRevision: quote.revision,
          };
          const put = map.get("place_print_order")!;
          return [
            await put({ ...args, expectedQuoteRevision: 7 }),
            await put(args),
            await put(args),
            state.activeReceipt.orderId,
          ];
        },
      });
    });
    await page.getByRole("button", { name: "Review approval" }).click();
    await page.getByRole("button", { name: /Approve .*864/ }).click();
    await expect(
      page
        .getByText("The order changed after approval.", { exact: true })
        .first(),
    ).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("orders-count")).toHaveText("0");
    await page.getByRole("button", { name: "Find another quote" }).click();
    await page.getByRole("button", { name: "Review approval" }).click();
    await page.getByRole("button", { name: /Approve .*912/ }).click();
    await expect(page.getByTestId("orders-count")).toHaveText("1");
    const [wrong, verified, reuse, orderId] = await page.evaluate(() =>
      (
        window as unknown as { verifyReceipt: () => Promise<unknown[]> }
      ).verifyReceipt(),
    );
    expect(wrong).toMatchObject({ ok: false });
    expect(verified).toMatchObject({ orderId, outcome: "committed" });
    expect(reuse).toMatchObject({ ok: false });
    await expect(page.getByTestId("orders-count")).toHaveText("1");
  } finally {
    await server.close();
  }
});
