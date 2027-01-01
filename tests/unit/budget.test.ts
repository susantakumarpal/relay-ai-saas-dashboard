import { it, expect, vi } from "vitest";
import { reserve } from "../../lib/budget";
vi.mock("../../lib/storage", () => {
  let data: unknown;
  return {
    load: async () => (data ? { data: structuredClone(data) } : null),
    put: async (_: string, value: unknown) => {
      data = value;
      return true;
    },
  };
});
it("caps demo requests across sessions, respects private access and resets daily", async () => {
  for (let i = 0; i < 10; i++) expect(await reserve("a", 0)).toBe(true);
  expect(await reserve("b", 0)).toBe(false);
  for (let i = 0; i < 5; i++) expect(await reserve("a", 60000)).toBe(true);
  expect(await reserve("a", 60000)).toBe(false);
  for (let i = 0; i < 85; i++)
    expect(await reserve("other" + i, (i + 2) * 60000)).toBe(true);
  expect(await reserve("new", 8000000)).toBe(false);
  expect(await reserve("private", 8000000)).toBe(true);
  expect(await reserve("new", 86400000)).toBe(true);
});
