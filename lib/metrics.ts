import type { Ticket } from "./desk";
export function metrics(rows: Ticket[]) {
  const active = rows.filter((t) => t.status !== "Resolved");
  const resolved = rows.length - active.length;
  return {
    total: rows.length,
    unresolved: active.length,
    resolved,
    resolvedPercent: rows.length
      ? Math.round((100 * resolved) / rows.length)
      : 0,
    pending: rows.filter((t) => t.status === "Pending").length,
    highPriorityActive: active.filter((t) => t.priority === "High").length,
    activeWithoutDraft: active.filter((t) => !t.draft.trim()).length,
  };
}
