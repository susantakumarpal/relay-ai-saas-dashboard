import { role, error, input } from "../../../lib/auth";
import { metrics } from "../../../lib/metrics";
import { read } from "../../../lib/store";
import { generate } from "../../../lib/ai";
export async function POST(req: Request) {
  const user = await role();
  if (user === "viewer") return error("Agent access required.", 403);
  if (!user) return error("Sign in again.", 401);
  const body = await input(req).catch(() => null);
  if (
    body?.summary !== true &&
    (!Number.isSafeInteger(body?.id) || body.id <= 0)
  )
    return error("Select a ticket.", 400);
  if (!process.env.OPENAI_API_KEY)
    return error(
      "AI unavailable. Add OPENAI_API_KEY on the server. You can still write a reply.",
      503,
    );
  try {
    const { rows } = await read();
    if (body.summary === true)
      return Response.json({
        draft: await generate("", JSON.stringify(metrics(rows)), true),
      });
    const t = rows.find((t) => t.id === body.id);
    if (!t) return error("Ticket not found.", 404);
    return Response.json({ draft: await generate(t.subject, t.body) });
  } catch {
    return error(
      "Draft unavailable. Check provider access, quota and connection, then retry.",
      502,
    );
  }
}
