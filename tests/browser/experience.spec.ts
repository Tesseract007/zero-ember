import { test, expect } from "@playwright/test";

test("pointer recenters, idle pauses offscreen and reduced motion stays composed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const hero = page.locator(".hero");
  await expect(hero).toHaveAttribute("data-running", "true");
  await page.mouse.move(1300, 400);
  await expect.poll(() => page.locator(".field-near").getAttribute("style")).toContain("translate");
  await page.mouse.move(50, 20);
  await expect
    .poll(() =>
      page.locator(".hero-object").evaluate((el) => {
        const matrix = new DOMMatrix(getComputedStyle(el).transform);
        return Math.abs(matrix.m13) + Math.abs(matrix.m23);
      }),
    )
    .toBeLessThan(0.001);
  await page.locator("#pilot").scrollIntoViewIfNeeded();
  await expect(hero).toHaveAttribute("data-running", "false");
  await expect(page.locator(".field-drift")).toHaveCSS("animation-play-state", "paused");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.mouse.move(1300, 400);
  await expect(page.locator(".hero-object")).toHaveCSS("transform", "none");
  await expect(page.locator(".field-drift")).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("rapid approval reversal never leaves outreach visible in a held state", async ({ page }) => {
  await page.goto("/#how-it-works");
  const op = page.locator("#how-it-works");
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Show client approval" }).click();
    await page.getByRole("button", { name: "Restriction or uncertainty" }).click();
    await expect(page.locator(".carried-context")).toHaveCSS("opacity", "0");
    await expect(page.locator(".follow-route")).toHaveCSS("opacity", "0");
    await page.getByRole("button", { name: "Interested reply", exact: true }).click();
    await page.getByRole("button", { name: "Quiet estimate", exact: true }).click();
  }
  await expect(op).toHaveAttribute("data-approved", "false");
  await expect(op.getByRole("status")).toContainText("No outreach");
});

test("pilot works by keyboard and touch with stable section height", async ({ page }) => {
  for (const width of [1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#pilot");
    const pilot = page.locator("#pilot");
    const initialHeight = (await pilot.boundingBox())!.height;
    await pilot.getByRole("button", { name: "Start small. Stay involved." }).press("Enter");
    await expect(pilot.getByRole("status")).toContainText("Opt-outs stay excluded");
    await expect(pilot).toHaveAttribute("data-instant", "true");
    await pilot.getByRole("button", { name: "Close with context." }).click();
    await expect(pilot.getByRole("status")).toContainText("continuation is agreed separately");
    expect(Math.abs((await pilot.boundingBox())!.height - initialHeight)).toBeLessThan(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test("chapter reload and history preserve navigation without scroll interception", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#pilot");
  await page.reload();
  await expect(page.locator("#pilot")).toBeInViewport();
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "The pilot", exact: true }),
  ).toHaveAttribute("aria-current", "location");
  await page.goto("/privacy");
  await page.goBack();
  await expect(page).toHaveURL(/#pilot$/);
  await expect(page.locator("#pilot")).toBeInViewport();
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Privacy Notice", exact: true })).toBeVisible();
});
