import { role, error, input } from "../../../lib/auth";
import { valid, Ticket } from "../../../lib/desk";
import { read, save } from "../../../lib/store";
const conflict = () =>
  error("Queue changed. Refresh before editing again.", 409);
const failure = () =>
  error("Storage unavailable. Check DESK_STORAGE and retry.", 503);
export async function GET() {
  const user = await role();
  if (user === "viewer") return error("Agent access required.", 403);
  if (!user) return error("Sign in again.", 401);
  try {
    return Response.json(await read(), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return failure();
  }
}
export async function POST(req: Request) {
  const user = await role();
  if (user === "viewer") return error("Agent access required.", 403);
  if (!user) return error("Sign in again.", 401);
  const body = await input(req).catch(() => null);
  if (!valid(body?.ticket)) return error("Check all fields and lengths.", 400);
  try {
    const { rows, revision } = await read();
    if (revision !== body.revision) return conflict();
    const {
      id,
      name,
      subject,
      body: message,
      status,
      priority,
      draft,
    } = body.ticket as Ticket;
    const old = rows.find((t) => t.id === id);
    if (id !== 0 && !old) return error("Ticket not found.", 404);
    if (!old && rows.length >= 200)
      return error("Workspace limit reached.", 422);
    const now = Date.now();
    const times = {
      updated: now,
      resolved: status === "Resolved" ? (old?.resolved ?? now) : undefined,
    };
    const item = old
      ? { ...old, ...times, status, priority, draft }
      : {
          created: now,
          ...times,
          id: (rows[0]?.id ?? 0) + 1,
          name,
          subject,
          body: message,
          status,
          priority,
          draft,
        };
    if (
      !(await save(
        old ? rows.map((t) => (t.id === id ? item : t)) : [item, ...rows],
        revision,
      ))
    )
      return conflict();
    return GET();
  } catch {
    return failure();
  }
}
export async function DELETE(req: Request) {
  const user = await role();

  if (user === "viewer")
    return error("Agent access required.", 403);

  if (!user)
    return error("Sign in again.", 401);

  const body = await input(req).catch(() => null);

  if (!Number.isSafeInteger(body?.id) || body.id <= 0)
    return error("Invalid ticket ID.", 400);

  try {
    const { rows, revision } = await read();

    if (revision !== body.revision)
      return conflict();

    const updated = rows.filter((t) => t.id !== body.id);

    if (updated.length === rows.length)
      return error("Ticket not found.", 404);

    if (!(await save(updated, revision)))
      return conflict();

    return GET();
  } catch {
    return failure();
  }
}