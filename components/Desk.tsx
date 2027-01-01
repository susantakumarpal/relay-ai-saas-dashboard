"use client";
import { Bell, Moon, ChartNoAxesCombined } from "lucide-react";
import Assistant from "./Assistant";
import { downloadCSV } from "../lib/export";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import {
  Layers,
  LayoutGrid,
  Inbox,
  LogOut,
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  X,
  RefreshCw,
} from "lucide-react";
import { levels, states, Ticket, selectTickets } from "../lib/desk";
import { request } from "./request";
import { Summary } from "./Summary";
const blank: Ticket = {
  id: 0,
  name: "",
  subject: "",
  body: "",
  status: "Open",
  priority: "Normal",
  draft: "",
};
export default function Desk({ queue }: { queue: boolean }) {
  const [data, setData] = useState<{ rows: Ticket[]; revision: string }>(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(""),
    [edit, set] = useState<Ticket | null>(null),
    [q, search] = useState(""),
    [status, filter] = useState(""),
    [sort, order] = useState("Newest"),
    [page, go] = useState(0),
    [note, notify] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  async function run(task: string, fn: () => Promise<void>) {
    setBusy(task);
    setError("");
    notify("");
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }
  function load() {
    return run("Loading", async () => setData(await request("tickets")));
  }
  useEffect(() => {
    void load();
  }, []);
  function choose(s: string) {
    filter(s);
    document.querySelector(".tablePanel")?.scrollIntoView({ block: "start" });
    go(0);
    search("");
  }
  function open(t: Ticket) {
    setError("");
    notify("");
    set(t);
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
    set(null);
    setError("");
  }
  const rows = data?.rows || [],
    list = selectTickets(
      rows,
      q,
      status === "urgent" ? "" : status,
      sort,
    ).filter(
      (t) =>
        status !== "urgent" ||
        (t.priority === "High" && t.status !== "Resolved"),
    );
  const size = queue ? 10 : 5,
    last = Math.max(0, Math.ceil(list.length / size) - 1),
    current = Math.min(last, page);
  const alert = error && <p role="alert">{error}</p>;
  return (
    <div className="shell">
      <aside>
        <strong className="brand">
          <Layers />
          Relay
        </strong>
        <nav>
          <Link href="/" aria-current={!queue ? "page" : undefined}>
            <LayoutGrid />
            Overview
          </Link>
          <Link href="/queue" aria-current={queue ? "page" : undefined}>
            <Inbox />
            Tickets
          </Link>
          <Link href="/analytics">
            <ChartNoAxesCombined />
            Analytics
          </Link>
        </nav>
        <button
          aria-label="Sign out"
          disabled={!!busy}
          onClick={() =>
            run("Leaving", async () => {
              await request("session", { logout: true });
              location.replace("/login");
            })
          }
        >
          <LogOut />
          <span>Sign out</span>
        </button>
      </aside>
      <main className="desk">
        <div className="topline">
          <button
            onClick={() =>
              document
                .querySelector<HTMLInputElement>("input[name=search]")
                ?.focus()
            }
          >
            <Search /> Search tickets
          </button>
          <span>Agent</span>
          <button
            aria-label="Review priority alerts"
            onClick={() => choose("urgent")}
          >
            <Bell />
            {
              rows.filter(
                (t) => t.priority === "High" && t.status !== "Resolved",
              ).length
            }
          </button>
          <button
            aria-label="Toggle theme"
            onClick={() => {
              document.documentElement.classList.toggle("night");
              localStorage.setItem("theme", document.documentElement.className);
            }}
          >
            <Moon />
          </button>
        </div>
        <header>
          <div>
            <p className="eyebrow">SUPPORT DESK</p>
            <h1>{queue ? "All tickets" : "Overview"}</h1>
          </div>
          <Assistant />
          <button
            className="primary"
            disabled={!!busy || !data}
            onClick={() => open(blank)}
          >
            <Plus />
            New ticket
          </button>
        </header>
        <section className="paper">
          <h1>Relay | Ticket report</h1>
          <p>
            {list.length} matching tickets · {sort}
          </p>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Priority</th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td>
                  <td>{t.subject}</td>
                  <td>{t.status}</td>
                  <td>{t.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        {!edit && alert}
        <div role="status">{note || (!edit && busy ? busy + "…" : "")}</div>
        {data && !queue && (
          <Summary
            key={data.revision}
            rows={rows}
            choose={choose}
            open={open}
          />
        )}
        <section className="panel tablePanel">
          <div className="tools">
            <h2>Ticket queue</h2>
            <label className="search">
              <Search />
              <input
                name="search"
                aria-label="Search tickets"
                placeholder="Search tickets"
                value={q}
                onChange={(e) => {
                  search(e.target.value);
                  go(0);
                }}
              />
            </label>
            <select
              name="statusFilter"
              aria-label="Filter status"
              value={status}
              onChange={(e) => {
                filter(e.target.value);
                go(0);
              }}
            >
              <option value="">All statuses</option>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
              <option value="urgent">High priority active</option>
            </select>
            <select
              name="order"
              aria-label="Sort tickets"
              value={sort}
              onChange={(e) => {
                order(e.target.value);
                go(0);
              }}
            >
              {["Newest", "Oldest", "Priority"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              aria-label="Refresh tickets"
              disabled={!!busy}
              onClick={load}
            >
              <RefreshCw />
            </button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Customer</th>
                <th>Priority</th>
                <th>Status</th>
                <th aria-label="Details" />
              </tr>
            </thead>
            <tbody>
              {list.slice(current * size, (current + 1) * size).map((t) => (
                <tr key={t.id} onClick={() => !busy && open(t)}>
                  <td>
                    <button
                      disabled={!!busy}
                      onClick={(e) => {
                        e.stopPropagation();
                        open(t);
                      }}
                    >
                      {t.subject}
                    </button>
                    <small>
                      #{t.id} {t.draft && " · Draft saved"}
                    </small>
                  </td>
                  <td>
                    <span className="avatar">
                      {t.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                    {t.name}
                  </td>
                  <td className={t.priority}>{t.priority}</td>
                  <td>
                    <span className={"pill " + t.status}>
                      <i className={t.status} />
                      {t.status}
                    </span>
                  </td>
                  <td>
                    
<ChevronRight />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data && !list.length && (
            <div className="p-6">
              No matching tickets.{" "}
              <button onClick={() => choose("")}>Clear filters</button>
            </div>
          )}
          <footer>
            <span>
              {list.length} results · Page {current + 1} of {last + 1}
            </span>
            <button
              aria-label="Previous page"
              disabled={!current}
              onClick={() => go(current - 1)}
            >
              <ChevronLeft />
            </button>
            <button
              aria-label="Next page"
              disabled={current === last}
              onClick={() => go(current + 1)}
            >
              <ChevronRight />
            </button>
          </footer>
        </section>
        <div className="reports">
          <a href="/Relay-Guide.pdf" download>
            Guide (PDF)
          </a>
          <button
            disabled={!!busy || !list.length}
            onClick={() => downloadCSV(list)}
          >
            Export CSV
          </button>
          <button
            disabled={!!busy || !list.length}
            onClick={() => window.print()}
          >
            Print / PDF
          </button>
        </div>
      </main>
      <dialog
        aria-labelledby="editor"
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) close();
        }}
      >
        {edit && (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void run("Saving", async () => {
                setData(
                  await request("tickets", {
                    ticket: edit,
                    revision: data?.revision,
                  }),
                );
                close();
                if (!edit.id) {
                  choose("");
                  order("Newest");
                }
                notify(edit.id ? "Changes saved." : "Ticket created.");
              });
            }}
          >
            <header>
              <h2 id="editor">
                {edit.id ? "Ticket #" + edit.id : "New ticket"}
              </h2>
              <button
                type="button"
                aria-label="Close"
                disabled={!!busy}
                onClick={close}
              >
                <X />
              </button>
            </header>
            {edit.id ? (
              <article>
                <b>{edit.subject}</b>
                <p>{edit.name}</p>
                <p className="mt-3 whitespace-pre-wrap">{edit.body}</p>
              </article>
            ) : (
              <>
                <label>
                  Customer
                  <input
                    name="name"
                    required
                    maxLength={70}
                    onChange={(e) => set({ ...edit, name: e.target.value })}
                  />
                </label>
                <label>
                  Subject
                  <input
                    name="subject"
                    required
                    maxLength={120}
                    onChange={(e) => set({ ...edit, subject: e.target.value })}
                  />
                </label>
                <label>
                  Message
                  <textarea
                    name="body"
                    required
                    maxLength={2000}
                    onChange={(e) => set({ ...edit, body: e.target.value })}
                  />
                </label>
              </>
            )}
            <div className="grid grid-cols-2 gap-3">
              {(["status", "priority"] as const).map((k) => (
                <label key={k} className="capitalize">
                  {k}
                  <select
                    disabled={!!busy}
                    name={k}
                    value={edit[k]}
                    onChange={(e) => set({ ...edit, [k]: e.target.value })}
                  >
                    {(k === "status" ? states : levels).map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {!!edit.id && (
              <>
                <label>
                  Reply draft
                  <textarea
                    name="draft"
                    disabled={!!busy}
                    rows={6}
                    maxLength={4000}
                    value={edit.draft}
                    onChange={(e) => set({ ...edit, draft: e.target.value })}
                  />
                </label>
                <button
                  type="button"
                  className="ai"
                  disabled={!!busy}
                  onClick={() => {
                    if (edit.draft && !confirm("Replace the current draft?"))
                      return;
                    void run("Drafting", async () =>
                      set({
                        ...edit,
                        draft: (await request("draft", { id: edit.id })).draft,
                      }),
                    );
                  }}
                >
                  <Sparkles />
                  {busy === "Drafting" ? "Drafting…" : "Draft with AI"}
                </button>
                <small>
                  AI sends the subject and message to Gemini. Review for
                  accuracy. Saving does not send email.
                </small>
              </>
            )}
            {alert}
            <button className="primary" disabled={!!busy}>
              {edit.id ? "Save changes" : "Create ticket"}
            </button>
            {edit.id > 0 && (
  <button
    type="button"
    className="text-red-600 hover:text-red-800"
    disabled={!!busy}
    onClick={() => {
      if (!window.confirm(`Delete ticket #${edit.id}?`))
        return;

      void run("Deleting", async () => {
        setData(
          await request(
            "tickets",
            {
              id: edit.id,
              revision: data?.revision,
            },
            "DELETE"
          )
        );
        close();
        notify("Ticket deleted successfully.");
      });
    }}
  >
    Delete Ticket
  </button>
)}
          </form>
        )}
      </dialog>
    </div>
  );
}
