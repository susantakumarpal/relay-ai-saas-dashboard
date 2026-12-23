import { cookies } from "next/headers";
import { configured, equal, error, input, token } from "../../../lib/auth";
export async function POST(req: Request) {
  const body = await input(req).catch(() => null);
  if (!body) return error("Invalid request", 400);
  const jar = await cookies();
  if (body.logout) {
    jar.delete("relay");
    return Response.json({ ok: true });
  }
  if (!configured())
    return error("Configure the desk password and session secret first.", 503);
  if (
    typeof body.password !== "string" ||
    !equal(body.password, process.env.DESK_PASSWORD!)
  )
    return error("Incorrect desk password.", 401);
  jar.set("relay", token(Date.now() + 8 * 3600000), {
    httpOnly: true,
    sameSite: "strict",
    secure:
      new URL(req.url).protocol === "https:" ||
      process.env.DESK_STORAGE === "blobs",
    path: "/",
    maxAge: 28800,
  });
  return Response.json({ ok: true });
}
