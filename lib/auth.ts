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
export function token(end: number) {
  return (
    end +
    "." +
    createHmac("sha256", process.env.SESSION_SECRET!)
      .update(end + ":" + process.env.DESK_PASSWORD)
      .digest("hex")
  );
}
export async function authorized() {
  const value = (await cookies()).get("relay")?.value || "";
  const end = Number(value.split(".")[0]);
  return configured() && end > Date.now() && equal(value, token(end));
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
