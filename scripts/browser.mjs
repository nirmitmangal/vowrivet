import { chromium } from "@playwright/test";
import { preview } from "vite";
import assert from "node:assert/strict";

const origin = "http://localhost:4181";
const workspace = "What should your agent handle?";

async function inspect(browser, [width, height], screenshot) {
  const size = width + "x" + height;
  const page = await browser.newPage({
    viewport: { width, height },
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("websocket", () => errors.push("Unexpected socket"));
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (
      request.method() !== "GET" ||
      (
        url.origin !== origin &&
        !["document", "script", "stylesheet", "font", "image"].includes(
        request.resourceType(),
        )
      )
    ) {
      errors.push(
        "Unexpected request " +
          request.method() +
          " " +
          url.origin +
          url.pathname,
      );
      return route.abort();
    }
    return route.continue();
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();
  const visible = (text) =>
    page.getByText(text, { exact: true }).first().waitFor();
  const command = async (name) => {
    await page.keyboard.press("Control+k");
    await page.getByRole("dialog").getByText(name, { exact: true }).click();
  };
  const reset = async () => {
    await command("Reset demonstration");
    await visible(workspace);
    assert.match(await page.locator("textarea").inputValue(), /48 A3 posters/);
    assert.equal(
      await page.getByTestId("orders-count").first().textContent(),
      "0",
    );
  };
  const timings = { viewport: size };
  const elapsed = (start) => Math.round(performance.now() - start);

  async function capture(state) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });
    if (screenshot)
      await page.screenshot({
        path: "reports/screenshots/" + state + "-" + size + ".png",
        fullPage: !["command-palette", "trace", "blocked-trace"].includes(
          state,
        ),
        animations: "disabled",
        caret: "hide",
      });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    assert.ok(
      overflow <= 0,
      state + " at " + size + " overflows by " + overflow + "px",
    );
    assert.deepEqual(
      errors,
      [],
      state + " at " + size + ": " + errors.join(", "),
    );
  }

  try {
    const response = await page.goto(origin + "/#/workspace");
    assert.equal(response?.status(), 200);
    await visible(workspace);
    assert.ok(
      (await page.locator("textarea").inputValue()).includes("48 A3 posters"),
    );
    assert.match(await page.locator("body").innerText(), /\bmock\b/i);
    if (!screenshot) return await capture("workspace");
    await reset();
    if (width === 1920) {
      const dock = page.getByRole("region", { name: "Demo Control" });
      const pitch = dock.getByRole("checkbox", { name: "Pitch Mode" });
      await dock.waitFor({ state: "hidden" });
      await page.keyboard.press("Control+Shift+d");
      await dock.waitFor();
      assert.equal(await pitch.isChecked(), false);
      await pitch.check();
      assert.equal(await pitch.isChecked(), true);
      await page.keyboard.press("Control+Shift+d");
      await dock.waitFor({ state: "hidden" });
    }
    await capture("workspace");

    await page.keyboard.press("Control+k");
    await page.getByRole("dialog").waitFor();
    await capture("command-palette");
    await page.keyboard.press("Escape");
    const poster = performance.now();
    await click("Find a quote");
    await button("Review approval").waitFor();
    await capture("quote");
    await click("Review approval");
    await button("Approve ₹864").waitFor();
    await capture("approval");
    await click("Approve ₹864");
    await visible("The order changed after approval.");
    await button("Find another quote").waitFor();
    await visible("No order was created.");
    await page.locator(".verdict.emphasis").waitFor();
    timings.blockedMs = elapsed(poster);
    await capture("blocked");
    if (width === 1920) {
      await click("Inspect execution trace");
      const denial = page
        .getByRole("dialog")
        .locator("summary")
        .filter({
          hasText: /authorization blocked/i,
        });
      await denial.click();
      await denial.evaluate((element) =>
        element.scrollIntoView({ block: "start" }),
      );
      await capture("blocked-trace");
      await page.keyboard.press("Escape");
    }
    await click("Find another quote");
    await button("Review approval").waitFor();
    await capture("alternative");
    await click("Review approval");
    await click("Approve ₹912");
    await visible("Order confirmed");
    await click("View receipt");
    await page
      .getByText(
        /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
      )
      .first()
      .waitFor();
    await page.getByText("Verified receipt", { exact: true }).click();
    await page
      .getByText(/SHA-256 [0-9a-f]{64}/i)
      .first()
      .waitFor();
    timings.SCN_PRICE_DRIFT = elapsed(poster);
    await capture("receipt");
    await reset();
    const badge = performance.now();
    await command("Load badge example");
    await click("Find a quote");
    await click("Review approval");
    await click("Approve ₹336");
    await button("Check order status").waitFor();
    await capture("uncertain");
    await click("Check order status");
    await visible("Existing order found.");
    timings.SCN_UNKNOWN_OUTCOME = elapsed(badge);
    await capture("reconciliation");
    await click("Inspect execution trace");
    const trace = page.getByTestId("trace").filter({ visible: true }).first();
    const summary = trace.locator("summary").first();
    await summary.click();
    await summary.scrollIntoViewIfNeeded();
    await capture("trace");
    await page.keyboard.press("Escape");
    await reset();
    const benchmark = performance.now();
    await page.getByRole("link", { name: "Evaluation", exact: true }).click();
    await visible("Recorded evaluation");
    await capture("evaluation");
    await click("Run evaluation");
    await visible("Browser evaluation");
    timings.SCN_POLICY_BENCHMARK = elapsed(benchmark);
    await capture("browser-evaluation");
    return timings;
  } finally {
    await page.close();
  }
}

export async function check(sizes, screenshot = false) {
  const server = await preview({ preview: { port: 4181 } });
  try {
    const browser = await chromium.launch();
    try {
      const checks = await Promise.allSettled(
        sizes.map(async (size) => {
          const result = await inspect(browser, size, screenshot);
          console.log("Checked", ...size);
          return result;
        }),
      );
      const failures = checks.flatMap((check, index) =>
        check.status === "rejected"
          ? [new Error(sizes[index].join("x") + ": " + check.reason)]
          : [],
      );
      if (failures.length)
        throw new AggregateError(failures, "Browser checks failed");
      return checks.map((result) => result.value);
    } finally {
      await browser.close();
    }
  } finally {
    await server.close();
  }
}
