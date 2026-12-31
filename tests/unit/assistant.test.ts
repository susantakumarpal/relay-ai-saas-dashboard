import { expect, it } from "vitest";
import { seed } from "../../lib/desk";
import { snapshot } from "../../lib/assistant";
it("separates open, pending and resolved and omits private fields", () => {
  const result = snapshot(seed.map((t) => ({ ...t, draft: "private" })));
  expect(result).toMatchObject({
    total: 12,
    pending: 3,
    open: 6,
    resolved: 3,
    activeWithoutDraft: 0,
  });
  expect(result.tickets[0]).toEqual({
    id: 1042,
    status: "Open",
    priority: "High",
    hasDraft: true,
  });
  expect(JSON.stringify(result)).not.toContain("private");
});
