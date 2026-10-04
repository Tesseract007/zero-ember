import { test, expect, type Page } from "@playwright/test";

async function open(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.locator("#how-it-works").waitFor();
  await page.evaluate(() => document.fonts.ready);
  return errors;
}

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`composition and states at ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors = await open(page);
    await expect(page.locator("h1")).toHaveCount(1);
    await page.screenshot({ path: info.outputPath(`hero-${width}.png`) });
    for (const id of ["how-it-works", "pilot", "why-zero-ember", "audit"]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
    }
    const section = page.locator("#how-it-works");
    await expect(section).toHaveAttribute("data-approved", "false");
    await page.getByRole("button", { name: "Restriction or uncertainty" }).click();
    await expect(section).toHaveAttribute("data-state", "held");
    await expect(section.getByRole("status")).toContainText("Stop: opt-out. Hold: uncertainty.");
    await expect(page.locator(".follow-route")).toHaveCSS("opacity", "0");
    await page.getByRole("button", { name: "Quiet estimate", exact: true }).click();
    await page.getByRole("button", { name: "Show client approval" }).click();
    await expect(section).toHaveAttribute("data-approved", "true");
    await expect(page.locator(".follow-route")).toHaveCSS("stroke-dashoffset", "0px");
    await page.getByRole("button", { name: "Interested reply", exact: true }).click();
    await expect(section).toHaveAttribute("data-state", "reply");
    await expect(section.getByText("Original inquiry", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Restriction or uncertainty" }).click();
    await page.getByRole("button", { name: "Interested reply", exact: true }).click();
    await page.getByRole("button", { name: "Quiet estimate", exact: true }).click();
    await expect(section).toHaveAttribute("data-approved", "false");
    await expect(page.locator(".follow-route")).toHaveCSS("opacity", "0");
    await expect(page.locator("textarea")).toHaveCSS("font-size", "16px");
    expect((await page.locator("textarea").boundingBox())!.height).toBeGreaterThan(100);
    await page.screenshot({ path: info.outputPath(`full-page-${width}.png`), fullPage: true });
    expect(errors).toEqual([]);
  });
}

test("keyboard, mobile menu, anchors and privacy direct reload", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.locator("summary[aria-label='Navigation menu']").press("Enter");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.locator("summary[aria-label='Navigation menu']").press("Escape");
  await expect(page.locator(".mobile-navigation")).not.toHaveAttribute("open");
  await page.locator("summary[aria-label='Navigation menu']").press("Enter");
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "The work", exact: true })
    .click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(page.locator(".mobile-navigation")).not.toHaveAttribute("open");
  await page.getByRole("button", { name: "Restriction or uncertainty" }).press("Enter");
  await expect(page.locator("#how-it-works")).toHaveAttribute("data-state", "held");
  await expect(page.locator("#how-it-works")).toHaveAttribute("data-instant", "true");
  await page.goto("/privacy");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Privacy Notice", exact: true })).toBeVisible();
  await expect(page.locator("main")).toContainText("Google Workspace");
  await page.locator("summary[aria-label='Navigation menu']").click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "The pilot", exact: true })
    .click();
  await expect(page).toHaveURL(/\/#pilot$/);
  const broken = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((a) => a.getAttribute("href")!)
        .filter((href) => href.length > 1 && !document.getElementById(href.slice(1))),
    );
  expect(broken).toEqual([]);
});

test("reduced motion preserves state and information", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await page.getByRole("button", { name: "Show client approval" }).click();
  await expect(page.locator(".follow-route")).toHaveCSS("transition-duration", "0s");
  await expect(page.locator(".follow-route")).toHaveCSS("stroke-dashoffset", "0px");
  await page.getByRole("button", { name: "Interested reply", exact: true }).click();
  await expect(page.getByText("Original inquiry", { exact: true })).toBeVisible();
  await expect(page.locator(".hero-object")).toHaveCSS("transform", "none");
});

test("form native validation sends nothing", async ({ page }) => {
  let requests = 0;
  await page.route("https://formspree.io/**", (route) => {
    requests++;
    return route.abort();
  });
  await open(page);
  await page.getByRole("button", { name: "Request a Free Recovery Audit", exact: true }).click();
  await expect(page.getByLabel("Name *", { exact: true })).toBeFocused();
  expect(requests).toBe(0);
});

for (const result of ["success", "field", "rate", "network"]) {
  test(`form ${result} response is accessible (mock only)`, async ({ page }) => {
    let requests = 0;
    let payload: Record<string, unknown> = {};
    await page.route("https://formspree.io/**", async (route) => {
      requests++;
      const request = route.request();
      const body = request.postDataBuffer();
      const data = await new Response(body ? new Uint8Array(body) : null, {
        headers: { "content-type": request.headers()["content-type"] },
      }).formData();
      payload = Object.fromEntries(data.entries());
      if (result === "network") return route.abort("failed");
      await route.fulfill({
        status: result === "success" ? 200 : result === "rate" ? 429 : 422,
        contentType: "application/json",
        body: JSON.stringify(
          result === "success"
            ? { next: "/thanks" }
            : {
                errors:
                  result === "rate"
                    ? [{ code: "TOO_MANY_REQUESTS", message: "Too many requests" }]
                    : [{ field: "email", code: "TYPE_EMAIL", message: "Enter a valid work email" }],
              },
        ),
      });
    });
    await open(page);
    await page.getByLabel("Name *", { exact: true }).fill("Browser QA");
    await page.getByLabel("Company *", { exact: true }).fill("Synthetic QA company");
    await page.getByLabel("Work email *", { exact: true }).fill("qa@example.com");
    await page.getByRole("button", { name: "Request a Free Recovery Audit", exact: true }).click();
    if (result === "success") {
      await expect(page.locator(".form-success")).toContainText("Request received.");
      await expect(page.locator(".form-success")).toBeFocused();
    } else {
      await expect(page.locator(".form-error-summary")).toBeVisible();
      await expect(page.locator(".form-error-summary")).toBeFocused();
      await expect(
        page.getByRole("button", { name: "Request a Free Recovery Audit", exact: true }),
      ).toBeEnabled();
      if (result === "field")
        await expect(page.getByLabel("Work email *", { exact: true })).toHaveAttribute(
          "aria-invalid",
          "true",
        );
      if (result === "rate")
        await expect(page.locator(".form-error-summary")).toContainText("Too many requests");
      if (result === "network")
        await expect(page.locator(".form-error-summary")).toContainText("couldn’t confirm");
    }
    expect(requests).toBe(1);
    expect(payload).toMatchObject({
      name: "Browser QA",
      company: "Synthetic QA company",
      email: "qa@example.com",
      volume: "Not sure yet",
      _gotcha: "",
    });
  });
}

test("no JavaScript retains navigation, readable model and email fallback", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(page.locator(".js-audit-form")).toBeHidden();
  await expect(page.locator(".audit-card noscript p")).toBeVisible();
  await expect(page.locator(".audit-card noscript p")).toContainText("This form needs JavaScript");
  await expect(page.locator(".operating-noscript")).toBeVisible();
  await page.locator("summary[aria-label='Navigation menu']").click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await context.close();
});
