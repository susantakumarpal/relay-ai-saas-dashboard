// @vitest-environment jsdom
import React from "react";
import { expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Summary } from "../../components/Summary";
import { seed, valid, selectTickets } from "../../lib/desk";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("filters by customer and status", () =>
  expect(selectTickets(seed, "MIRA", "Open", "Newest")).toEqual([seed[0]]));
it("sorts oldest first", () =>
  expect(selectTickets(seed, "", "", "Oldest")[0].id).toBe(1031));
it("validates content and status", () => {
  expect(valid(seed[0])).toBe(true);
  for (const change of [
    { subject: " " },
    { status: "unknown" },
    { draft: "a".repeat(4001) },
  ])
    expect(valid({ ...seed[0], ...change })).toBe(false);
});
it("shows active priorities and applies clicked filter", () => {
  const choose = vi.fn();
  render(<Summary rows={seed} choose={choose} />);
  fireEvent.click(screen.getByLabelText("Filter Open"));
  expect(choose).toHaveBeenCalledWith("Open");
  expect(screen.getByLabelText("Filter High priority").textContent).toContain(
    "2",
  );
});
