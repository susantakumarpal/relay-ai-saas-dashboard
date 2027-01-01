import { load, put } from "./storage";
type Budget = {
  day: number;
  minute: number;
  total: number;
  burst: number;
  clients: Record<string, number>;
};
// One server-side counter across all demo sessions, including after re-entry.
export async function reserve(scope: string, now = Date.now()) {
  if (scope === "private") return true;
  const day = Math.floor(now / 86400000),
    minute = Math.floor(now / 60000);
  for (let i = 0; i < 4; i++) {
    const old = await load<Budget>("demo-ai");
    const b: Budget =
      old?.data.day === day
        ? old.data
        : { day, minute, total: 0, burst: 0, clients: {} };
    if (b.minute !== minute) {
      b.minute = minute;
      b.burst = 0;
    }
    const count = b.clients[scope] ?? 0;
    if (b.total >= 100 || b.burst >= 10 || count >= 15) return false;
    b.clients[scope] = count + 1;
    b.total++;
    b.burst++;
    if (await put("demo-ai", b, old?.revision ?? "initial")) return true;
  }
  return false;
}
