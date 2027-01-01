export async function request(
  path: string,
  data?: unknown,
  method: "POST" | "DELETE" = "POST"
) {
  const res = await fetch(
    "/api/" + path,
    data
      ? {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  if (res.status === 401 && path !== "session") location.assign("/login");
  const value = await res.json();
  if (!res.ok) throw new Error(value.message || "Request failed.");
  return value;
}
