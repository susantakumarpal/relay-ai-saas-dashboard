import { session } from "./auth";
import { seed, Ticket } from "./desk";
import { load, put } from "./storage";
type Demo = { owner: string; expires: number; rows: Ticket[] };
async function workspace() {
  const user = await session();
  if (!user) throw new Error("Expired session");
  if (user.scope === "private") return { ...user, key: "queue" };
  // Reclaim expired slots on demand. Never expose a different session's rows.
  const start = parseInt(user.scope.slice(0, 6), 16);
  let free;
  for (let i = 0; i < 6; i++) {
    const key = "sample-" + ((start + i) % 2048);
    const record = await load<Demo>(key);
    if (record?.data.owner === user.scope) return { ...user, key, record };
    if (!record) return free ?? { ...user, key, record };
    if (record.data.expires <= Date.now()) free ??= { ...user, key, record };
  }
  if (free) return free;
  throw new Error("Demo capacity reached");
}
export async function read() {
  const w = await workspace();
  if ("record" in w) {
    const r = w.record;
    return r && r.data.owner === w.scope
      ? { rows: r.data.rows, revision: r.revision }
      : { rows: seed, revision: "initial" };
  }
  const r = await load<Ticket[]>("queue");
  return { rows: r?.data ?? seed, revision: r?.revision ?? "initial" };
}
export async function save(rows: Ticket[], revision: string) {
  const w = await workspace();
  if (w.user !== "agent") return false;
  if (!("record" in w)) return put("queue", rows, revision);
  const r = w.record;
  if ((r?.data.owner === w.scope ? r.revision : "initial") !== revision)
    return false;
  return put(
    w.key,
    { owner: w.scope, expires: w.end, rows },
    r?.revision ?? "initial",
  );
}
