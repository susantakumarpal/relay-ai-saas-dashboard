import { test, expect } from "@playwright/test";
test("demo edits survive reload but are isolated from another visitor, password session and re-entry", async ({
  page,
  browser,
}) => {
  await page.goto("/login");
  const enter = async () => {
    await page.getByText("Open demo as agent").click();
    await expect(
      page.getByRole("button", { name: "New ticket" }),
    ).toBeEnabled();
  };
  await enter();
  const api = page.request;
  const subject = "Test only " + Date.now();
  const ticket = {
    id: 0,
    name: "Example",
    subject,
    body: "Example request",
    priority: "Normal",
    status: "Open",
    draft: "",
  };
  const r = await api.post("/api/tickets", {
    data: { revision: "initial", ticket },
  });
  expect(r.status()).toBe(200);
  await page.reload();
  const rows = async (client: typeof api) =>
    (await (await client.get("/api/tickets")).json()).rows;
  expect((await rows(api))[0].subject).toBe(subject);
  const second = await browser.newContext();
  try {
    for (const data of [
      { demo: "agent" },
      { password: process.env.TEST_DESK_PASS },
    ]) {
      expect(
        (await second.request.post("/api/session", { data })).ok(),
      ).toBeTruthy();
      expect(JSON.stringify(await rows(second.request))).not.toContain(subject);
    }
  } finally {
    await second.close();
  }
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login/);
  await enter();
  expect(JSON.stringify(await rows(api))).not.toContain(subject);
});
test("viewer demo sees analytics only", async ({ page }) => {
  await page.goto("/login");
  await page.getByText(/Explore as viewer/).click();
  await expect(page).toHaveURL(/analytics/);
  expect((await page.request.get("/api/tickets")).status()).toBe(403);
  for (const path of ["tickets", "draft", "assistant"])
    expect(
      (await page.request.post("/api/" + path, { data: {} })).status(),
    ).toBe(403);
});
