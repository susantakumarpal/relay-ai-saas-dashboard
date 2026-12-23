import { getStore } from "@netlify/blobs";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
} from "node:fs";
import { seed, Ticket } from "./desk";
const file =
  process.env.DESK_TEST === "1" ? ".data/test.json" : ".data/queue.json";
type Snapshot = { rows: Ticket[]; revision: string };
function local(): Snapshot {
  return existsSync(file)
    ? JSON.parse(readFileSync(file, "utf8"))
    : { rows: seed, revision: "initial" };
}
const store = () => getStore({ name: "relay-desk", consistency: "strong" });
export async function read(): Promise<Snapshot> {
  if (process.env.DESK_STORAGE === "local") return local();
  const record = await store().getWithMetadata("queue", { type: "json" });
  return record
    ? { rows: record.data, revision: record.etag! }
    : { rows: seed, revision: "initial" };
}
export async function save(rows: Ticket[], revision: string) {
  if (process.env.DESK_STORAGE === "local") {
    if (local().revision !== revision) return false;
    mkdirSync(".data", { recursive: true });
    writeFileSync(
      file + ".tmp",
      JSON.stringify({ rows, revision: crypto.randomUUID() }),
    );
    renameSync(file + ".tmp", file);
    return true;
  }
  return (
    await store().setJSON(
      "queue",
      rows,
      revision === "initial" ? { onlyIfNew: true } : { onlyIfMatch: revision },
    )
  ).modified;
}
