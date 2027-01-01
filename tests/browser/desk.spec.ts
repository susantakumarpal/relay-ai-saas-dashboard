import { rmSync } from "node:fs";
import { test, expect } from "@playwright/test";
test("protect every endpoint", async ({ request }) => {
  for (const path of ["tickets", "draft"])
    expect((await request.post("/api/" + path)).status()).toBe(401);
  expect((await request.get("/api/tickets")).status()).toBe(401);
});
for (const width of [1440, 820, 375]) {
  test("agent workflow at " + width, async ({ page }) => {
    rmSync(".data/test.json", { force: true });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.text().includes("Content Security Policy")) errors.push(m.text());
    });
    await page.setViewportSize({ width, height: 930 });
    await page.goto("/queue");
    if (width === 1440)
      await page.screenshot({ path: "test-results/login.png" });
    await expect(page).toHaveURL(/login/);
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    await page.getByLabel("Desk password").fill(process.env.TEST_DESK_PASS!);
    await button("Sign in").click();
    await expect(button("New ticket")).toBeEnabled();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: "test-results/overview-" + width + ".png",
      fullPage: true,
    });
    await button("Next page").click();
    await expect(page.getByText(/Page 2 of/)).toBeVisible();
    await page.getByLabel("Sort tickets").selectOption("Priority");
    await page.getByLabel("Filter status").selectOption("Open");
    const search = page.getByLabel("Search tickets");
    await search.fill("xyzabc");
    await expect(button("Clear filters")).toBeVisible();
    await search.fill("Mira");
    await button("Export stuck at 90%").click();
    await page.getByLabel("Reply draft").fill("");
    if (width === 1440)
      await page.screenshot({ path: "test-results/editor.png" });
    await button("Draft with AI").click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "AI unavailable",
    );
    await page.getByLabel("Reply draft").fill("Please share the file size.");
    await button("Save changes").click();
    await expect(page.getByText("Changes saved.")).toBeVisible();
    await page.reload();
    await search.fill("Mira");
    await button("Export stuck at 90%").click();
    await expect(page.getByLabel("Reply draft")).toHaveValue(
      "Please share the file size.",
    );
    await button("Close").click();
    await button("New ticket").click();
    await page.getByLabel("Customer", { exact: true }).fill("Test user");
    await page.getByLabel("Subject", { exact: true }).fill("Example " + width);
    await page.getByLabel("Message").fill("Where can I find settings?");
    await button("Create ticket").click();
    await expect(button("Example " + width)).toBeVisible();
    await page.getByRole("link", { name: "Tickets", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "All tickets" }),
    ).toBeVisible();
    await button("Sign out").click();
    await expect(page).toHaveURL(/login/);
    expect(errors).toEqual([]);
  });
}
test("reject invalid credentials, invalid data and stale writes", async ({
  request,
}) => {
  const auth = "/api/session",
    api = "/api/tickets";
  expect(
    (await request.post(auth, { data: { password: "invalid" } })).status(),
  ).toBe(401);
  expect(
    (
      await request.post(auth, {
        data: { password: process.env.TEST_DESK_PASS },
      })
    ).ok(),
  ).toBe(true);
  const { rows, revision } = await (await request.get(api)).json();
  const ticket = rows[0];
  expect(
    (
      await request.post(api, {
        data: { revision, ticket: { ...ticket, status: "invalid" } },
      })
    ).status(),
  ).toBe(400);
  expect((await request.post(api, { data: { revision, ticket } })).ok()).toBe(
    true,
  );
  expect(
    (await request.post(api, { data: { revision, ticket } })).status(),
  ).toBe(409);
});
test("viewer sees only aggregate analytics", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Desk password").fill(process.env.TEST_VIEWER_PASS!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/analytics/);
  await expect(page.getByText("Resolved share")).toBeVisible();
  expect((await page.request.get("/api/tickets")).status()).toBe(403);
  for (const endpoint of ["tickets", "draft"])
    expect(
      (
        await page.request.post("/api/" + endpoint, { data: { summary: true } })
      ).status(),
    ).toBe(403);
  await expect(page.getByText("Generate briefing")).toHaveCount(0);
});
test("filtered export, analytics and missing provider", async ({ page }) => {
  rmSync(".data/test.json", { force: true });
  await page.request.post("/api/session", {
    data: { password: process.env.TEST_DESK_PASS },
  });
  await page.goto("/");
  await page.getByLabel("Search tickets").fill("Mira");
  const download = page.waitForEvent("download");
  await page.getByText("Export CSV").click();
  const csv = await (await download).path();
  const { readFileSync } = await import("node:fs");
  expect(readFileSync(csv, "utf8").split("\r\n")).toHaveLength(2);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".paper tbody tr")).toHaveCount(1);
  await expect(page.locator(".paper")).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await page.getByText("Analytics", { exact: true }).click();
  await expect(page.getByText("25%")).toBeVisible();
  await page.screenshot({ path: "test-results/analytics.png", fullPage: true });
  await page.getByText("Generate briefing").click();
  await expect(
    page.getByRole("alert").filter({ hasText: "AI unavailable" }),
  ).toBeVisible();
});
test("overview connects time ranges, filters, briefing and saved edits", async ({
  page,
}) => {
  rmSync(".data/test.json", { force: true });
  expect(
    (
      await page.request.post("/api/session", { data: { demo: "admin" } })
    ).status(),
  ).toBe(401);
  await page.request.post("/api/session", {
    data: { password: process.env.TEST_DESK_PASS },
  });
  await page.goto("/");
  await page.getByRole("button", { name: "7D", exact: true }).click();
  await expect(page.locator(".plots svg")).toHaveAttribute(
    "aria-label",
    /^7 days/,
  );
  await page.getByText("Bar", { exact: true }).click();
  await expect(page.locator(".plots rect")).toHaveCount(16);
  await page.getByText("Generate briefing").click();
  await expect(page.getByText(/AI unavailable/)).toBeVisible();
  await page.getByLabel("Filter High priority").click();
  await expect(page.locator(".tablePanel tbody tr")).toHaveCount(2);
  await page.locator(".tablePanel tbody button").first().click();
  await page.getByRole("dialog").getByLabel("Status").selectOption("Resolved");
  await page.getByText("Save changes").click();
  await expect(page.getByLabel("Filter Resolved").locator("strong")).toHaveText(
    "4",
  );
  await expect(page.locator(".tablePanel tbody tr")).toHaveCount(1);
  await page.getByLabel("Toggle theme").click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/night/);
  await expect(page.locator(".donut strong")).toHaveText("12");
});
