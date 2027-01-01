import { reserve } from "../../../lib/budget";
import { session } from "../../../lib/auth";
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
  if (!process.env.GEMINI_API_KEY?.trim())
    return error(
      "AI unavailable. Add GEMINI_API_KEY on the server. You can still write a reply.",
      503,
    );
  try {
    const active = await session();
    if (!active || !(await reserve(active.scope)))
      return error("Demo AI limit reached. Try again later.", 429);
    const { rows } = await read();
    if (body.summary === true)
      return Response.json({
        draft: await generate("", JSON.stringify(metrics(rows)), true),
      });
    const t = rows.find((t) => t.id === body.id);
    if (!t) return error("Ticket not found.", 404);
    return Response.json({ draft: await generate(t.subject, t.body) });
  } catch (e) {
    if (e instanceof Error && e.message === "quota")
      return error(
        "Gemini request limit reached. Check your free quota or try later.",
        429,
      );
    if (e instanceof Error && e.name === "TimeoutError")
      return error("Gemini timed out. Try again later.", 504);
    if (e instanceof Error && e.message === "incomplete")
      return error(
        "No complete Gemini response. Revise the input or try again.",
        502,
      );
    return error(
      "Draft unavailable. Check provider access, quota and connection, then retry.",
      502,
    );
  }
}
