import { getStore } from "@netlify/blobs";
import {
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  renameSync,
} from "node:fs";
const store = () => getStore({ name: "relay-desk", consistency: "strong" });
function path(key: string) {
  const prefix =
    process.env.DESK_TEST === "1"
      ? key === "queue"
        ? "test"
        : "test-" + key
      : key;
  return ".data/" + prefix + ".json";
}
function local<T>(key: string): { data: T; revision: string } | null {
  const file = path(key);
  if (!existsSync(file)) return null;
  const value = JSON.parse(readFileSync(file, "utf8"));
  return { data: value.rows, revision: value.revision };
}
export async function load<T>(key: string) {
  if (process.env.DESK_STORAGE === "local") {
    return local<T>(key);
  }

  const start = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;

  console.info("Relay: Blob read started");

  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error("Blob read timeout"));
      }, 8000);
    });

    const value = await Promise.race([
      store().getWithMetadata(key, { type: "json" }),
      timeout,
    ]);

    console.info("Relay: Blob read completed", {
      durationMs: Date.now() - start,
    });

    return value
      ? { data: value.data as T, revision: value.etag! }
      : null;

  } catch (error) {
    console.error("Relay: Blob read failed", {
      durationMs: Date.now() - start,
      reason:
        error instanceof Error &&
        error.message === "Blob read timeout"
          ? "Timeout"
          : "Storage error",
    });

    throw error;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
export async function put(key: string, rows: unknown, revision: string) {
  if (process.env.DESK_STORAGE === "local") {
    if ((local(key)?.revision ?? "initial") !== revision) return false;
    mkdirSync(".data", { recursive: true });
    const file = path(key);
    writeFileSync(
      file + ".tmp",
      JSON.stringify({ rows, revision: crypto.randomUUID() }),
    );
    renameSync(file + ".tmp", file);
    return true;
  }
  return (
    await store().setJSON(
      key,
      rows,
      revision === "initial" ? { onlyIfNew: true } : { onlyIfMatch: revision },
    )
  ).modified;
}
