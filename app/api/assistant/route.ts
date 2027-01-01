import { reserve } from "../../../lib/budget";
import { session } from "../../../lib/auth";
import { role, error, input } from "../../../lib/auth";
import { read } from "../../../lib/store";
import {
  snapshot,
  instructions,
  preference,
  questionForModel,
} from "../../../lib/assistant";
import { gemini } from "../../../lib/ai";
export async function POST(req: Request) {
  const user = await role();
  if (!user) return error("Sign in again.", 401);
  if (user !== "agent") return error("Agent access required.", 403);
  const body = await input(req).catch(() => null);
  const q = body?.question;
  const previous = body?.previous ?? [];
  if (
    typeof q !== "string" ||
    !q.trim() ||
    q.length > 500 ||
    !Array.isArray(previous) ||
    previous.length > 2 ||
    previous.some((x) => typeof x !== "string" || x.length > 500)
  )
    return error("Ask a question in 1–500 characters.", 400);
  const data = await read().catch(() => null);
  if (!data) return error("Cannot load the queue. Please retry.", 503);
  const queue = snapshot(data.rows);
  if (!process.env.GEMINI_API_KEY?.trim())
    return error(
      "Gemini is not configured. Set GEMINI_API_KEY on the server and restart. The queue snapshot is still available.",
      503,
    );
  try {
    const active = await session();
    if (!active || !(await reserve(active.scope)))
      return error("Demo AI limit reached. Try again later.", 429);
    const answer = await gemini(
      instructions(q),
      JSON.stringify({
        queue,
        previous,
        question: questionForModel(q, previous),
        responseLanguage: preference(q).language || undefined,
      }),
    );
    if (preference(q).language === "Hindi" && !/[ऀ-ॿ]/u.test(answer))
      return error(
        "हिंदी में उत्तर नहीं मिला। कृपया अपना सवाल हिंदी में जवाब देने के निर्देश के साथ दोबारा भेजें।",
        502,
      );
    return Response.json(
      { answer },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    if (e instanceof Error && e.message === "quota")
      return error(
        "Gemini limit reached. Check your quota or retry later.",
        429,
      );
    if (e instanceof Error && e.name === "TimeoutError")
      return error("Gemini timed out. Please retry.", 504);
    return error(
      "No complete answer. Check Gemini access or rephrase your question.",
      502,
    );
  }
}
