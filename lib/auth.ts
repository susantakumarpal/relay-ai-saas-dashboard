import { cookies } from "next/headers";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
export const error = (message: string, status: number) =>
  Response.json({ message }, { status });
export const configured = () =>
  (process.env.SESSION_SECRET?.length || 0) >= 32 &&
  (process.env.DESK_PASSWORD?.length || 0) >= 12;
export function equal(a: string, b: string) {
  const digest = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(digest(a), digest(b));
}
type Role = "agent" | "viewer";
export function viewerEnabled() {
  const v = process.env.VIEWER_PASSWORD;
  return !!v && v.length >= 20 && v !== process.env.DESK_PASSWORD;
}
export function token(end: number, user: Role) {
  const prefix = end + "." + user;
  const key =
    user === "agent" ? process.env.DESK_PASSWORD : process.env.VIEWER_PASSWORD;
  return (
    prefix +
    "." +
    createHmac("sha256", process.env.SESSION_SECRET!)
      .update(prefix + ":" + key)
      .digest("hex")
  );
}
export async function role(): Promise<Role | null> {
  const value = (await cookies()).get("relay")?.value || "";
  const [expires, user] = value.split(".");
  const end = Number(expires);
  if (
    !configured() ||
    !Number.isSafeInteger(end) ||
    end <= Date.now() ||
    (user !== "agent" && user !== "viewer") ||
    (user === "viewer" && !viewerEnabled())
  )
    return null;
  return equal(value, token(end, user)) ? user : null;
}
export async function authorized() {
  return (await role()) === "agent";
}
export async function input(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return null;
  const text = await req.text();
  return text.length <= 20000 ? JSON.parse(text) : null;
}
