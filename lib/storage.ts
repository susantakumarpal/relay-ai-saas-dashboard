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
  if (process.env.DESK_STORAGE === "local") return local<T>(key);
  const start = Date.now();
  const controller = new AbortController();
  let attempt = 0;
  const fetchBlob: typeof fetch = async (url, init) => {
    controller.signal.throwIfAborted();
    const n = ++attempt;
    try {
      const response = await fetch(url, {
        ...init,
        cache: "no-store",
        signal: init?.signal
          ? AbortSignal.any([init.signal, controller.signal])
          : controller.signal,
      });
      console.info("Relay: Blob HTTP", {
        attempt: n,
        status: response.status,
        ms: Date.now() - start,
      });
      return response;
    } catch (error) {
      const code = (error as { cause?: { code?: unknown } })?.cause?.code;
      const reason =
        typeof code === "string" &&
        /^(EAI_AGAIN|ENOTFOUND|ETIMEDOUT|ECONNRESET|ECONNREFUSED|UND_ERR_[A-Z_]+)$/.test(
          code,
        )
          ? code
          : controller.signal.aborted
            ? "Timeout"
            : "Network error";
      console.warn("Relay: Blob network", { attempt: n, reason });
      throw error;
    }
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new Error("Blob read timeout"));
      }, 8000);
    });
    const reader = getStore({
      name: "relay-desk",
      consistency: "strong",
      fetch: fetchBlob,
    });
    const value = await Promise.race([
      reader.getWithMetadata(key, { type: "json" }),
      timeout,
    ]);
    console.info("Relay: Blob read completed", { ms: Date.now() - start });
    return value ? { data: value.data as T, revision: value.etag! } : null;
  } catch (error) {
    console.error("Relay: Blob read failed", {
      attempt,
      reason: controller.signal.aborted
        ? "Timeout"
        : error instanceof SyntaxError
          ? "Invalid JSON"
          : attempt === 0
            ? "Store setup"
            : "Storage error",
    });
    throw error;
  } finally {
    clearTimeout(timer);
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
