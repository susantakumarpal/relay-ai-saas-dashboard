import { test, expect } from "@playwright/test";
import { rmSync } from "node:fs";
test("check access and validation before Gemini calls", async ({ request }) => {
  const ask = (question: string) =>
    request.post("/api/assistant", { data: { question } });
  expect((await ask("Summary")).status()).toBe(401);
  for (const [password, status] of [
    [process.env.TEST_VIEWER_PASS, 403],
    [process.env.TEST_DESK_PASS, 503],
  ] as const) {
    await request.post("/api/session", { data: { password } });
    expect((await ask("Summary")).status()).toBe(status);
  }
  for (const question of ["  ", "q".repeat(501)])
    expect((await ask(question)).status()).toBe(400);
});
test("agent can open the assistant across the desk and use the snapshot without a key", async ({
  page,
}) => {
  rmSync(".data/test.json", { force: true });
  await page.request.post("/api/session", {
    data: { password: process.env.TEST_DESK_PASS },
  });
  for (const path of ["/", "/queue", "/analytics"]) {
    await page.setViewportSize({
      width: path === "/queue" ? 375 : 1280,
      height: 840,
    });
    await page.goto(path);
    await page.getByRole("button", { name: "Ask AI" }).click();
    const panel = page.getByRole("dialog", { name: "Relay AI" });
    await expect(panel.getByText(/12 total/)).toBeVisible();
    if (path === "/")
      await page.screenshot({ path: "test-results/assistant.png" });
    expect(await panel.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
      true,
    );
    await panel.getByText("Summarize the dashboard").click();
    await expect(panel.getByRole("alert")).toContainText("not configured");
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  }
});
test("simulated responses keep question context until clear", async ({
  page,
}) => {
  await page.request.post("/api/session", {
    data: { password: process.env.TEST_DESK_PASS },
  });
  let previous: string[] = [];
  await page.route("**/api/assistant", async (route) => {
    previous = route.request().postDataJSON().previous;
    await route.fulfill({
      json: { answer: "Test response " + previous.length },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Ask AI" }).click();
  const box = page.getByLabel("Ask about the dashboard");
  for (const [i, q] of ["Pending?", "Which first?"].entries()) {
    await box.fill(q);
    await box.press("Enter");
    await expect(page.getByText("Test response " + i)).toBeVisible();
  }
  expect(previous).toEqual(["Pending?"]);
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.getByText("What needs attention?")).toBeVisible();
});
