import { test, expect, type Page } from "@playwright/test";
import axe from "axe-core";

test.describe.configure({ timeout: 120_000 });
test.use({ reducedMotion: "reduce" });

async function audit(page: Page, state: string) {
  const failures = await page.evaluate(async () => {
    await document.fonts.ready;
    const engine = (window as unknown as Window & { axe: typeof axe }).axe;
    const results = await engine.run();
    return results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes
        .slice(0, 5)
        .map((n) => ({ target: n.target, reason: n.failureSummary })),
    }));
  });
  expect.soft(failures, state).toEqual([]);
  expect
    .soft(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
      state,
    )
    .toBeLessThanOrEqual(0);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator("textarea").waitFor();
  await page.addScriptTag({ content: axe.source });
});

test("reduced motion, keyboard navigation, focus trap, axe including contrast", async ({
  page,
}) => {
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await audit(page, "composer");
  const composer = page.locator("textarea");
  await composer.focus();
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Tab");
  await expect
    .poll(() => dialog.evaluate((d) => d.contains(document.activeElement)))
    .toBe(true);
  await audit(page, "palette");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(composer).toBeFocused();
  await page.keyboard.press("Control+Enter");
  await button("Review approval").waitFor();
  await audit(page, "quote");
  await button("Review approval").focus();
  await page.keyboard.press("Enter");
  await button("Approve ₹864").waitFor();
  await audit(page, "approval");
  await button("Approve ₹864").focus();
  await page.keyboard.press("Space");
  await button("Find another quote").waitFor({ timeout: 20000 });
  await audit(page, "comparison");
  expect(
    await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.playState === "running")
        .map((a) => a.id),
    ),
  ).toEqual([]);
  await button("Inspect execution trace").click();
  await page.getByTestId("trace").first().waitFor();
  await audit(page, "trace");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Evaluation", exact: true }).click();
  await page
    .getByText("Recorded evaluation", { exact: true })
    .first()
    .waitFor();
  await audit(page, "evaluation");
  await button("Run evaluation").click();
  await page.getByText("Browser evaluation", { exact: true }).waitFor();
  await audit(page, "browser results");
});

test("compact layout and 200% text zoom reflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await audit(page, "compact");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addStyleTag({ content: "html { zoom: 2; }" });
  await audit(page, "200 percent zoom");
  await page.getByRole("button", { name: "Find a quote", exact: true }).click();
  await page
    .getByRole("button", { name: "Review approval", exact: true })
    .waitFor();
  await audit(page, "zoomed quote");
});
