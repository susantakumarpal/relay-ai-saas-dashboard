import { test, expect } from "vitest";
import { ticketCSV } from "../../lib/export";
const ticket = {
  id: 7,
  subject: 'A, "B"',
  name: "private",
  body: "private",
  draft: "private",
  status: "Open",
  priority: "High",
};
test("quote CSV and omit private fields", () => {
  expect(ticketCSV([ticket])).toContain('"A, ""B"""');
  expect(ticketCSV([ticket])).not.toContain("private");
});
test("protect spreadsheet cells", () => {
  expect(ticketCSV([{ ...ticket, subject: " =1+1" }])).toContain("' =1+1");
});
import { metrics } from "../../lib/metrics";
import { seed, valid } from "../../lib/desk";
test("analytics snapshot uses active tickets only", () => {
  expect(metrics(seed)).toEqual({
    total: 12,
    unresolved: 9,
    resolved: 3,
    resolvedPercent: 25,
    pending: 3,
    highPriorityActive: 2,
    activeWithoutDraft: 9,
  });
  expect(metrics([]).resolvedPercent).toBe(0);
});
test("ticket IDs must be nonnegative integers", () => {
  expect(valid({ ...seed[0], id: -1 })).toBe(false);
  expect(valid({ ...seed[0], id: 0.5 })).toBe(false);
});
