import { cookies } from "next/headers";
import {
  configured,
  demoEnabled,
  equal,
  error,
  input,
  token,
  viewerEnabled,
} from "../../../lib/auth";
export async function POST(req: Request) {
  const body = await input(req).catch(() => null);
  if (!body) return error("Invalid request", 400);
  const jar = await cookies();
  if (body.logout) {
    jar.delete("relay");
    return Response.json({ ok: true });
  }
  console.log("Environment check", {
  passwordConfigured: (process.env.DESK_PASSWORD?.length ?? 0) >= 12,
  sessionConfigured: (process.env.SESSION_SECRET?.length ?? 0) >= 32,
});
  if (!configured())
    return error("Configure the desk password and session secret first.", 503);
  const password = typeof body.password === "string" ? body.password : "";
  const demo = body.demo !== undefined;
  if (demo && (!demoEnabled() || !["agent", "viewer"].includes(body.demo)))
    return error("Demo unavailable", 401);
  const user =
    demo && body.demo === "agent"
      ? "agent"
      : demo && body.demo === "viewer"
        ? "viewer"
        : equal(password, process.env.DESK_PASSWORD!)
          ? "agent"
          : viewerEnabled() && equal(password, process.env.VIEWER_PASSWORD!)
            ? "viewer"
            : null;
  if (!user) return error("Incorrect desk password.", 401);
  jar.set(
    "relay",
    token(
      Date.now() + 8 * 3600000,
      user,
      demo ? crypto.randomUUID().replaceAll("-", "") : "private",
    ),
    {
      httpOnly: true,
      sameSite: "strict",
      secure:
        new URL(req.url).protocol === "https:" ||
        process.env.DESK_STORAGE === "blobs",
      path: "/",
      maxAge: 28800,
    },
  );
  return Response.json({ ok: true, role: user });
}
