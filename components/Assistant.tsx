"use client";
import { useState, useRef, useEffect } from "react";
import { Sparkles, ArrowUp, X } from "lucide-react";
import { request } from "./request";
import { snapshot } from "../lib/assistant";
import styles from "./Assistant.module.css";
type Turn = { q: string; reply: string; failed?: boolean };
const prompts = [
  "Summarize the dashboard",
  "Which tickets are pending?",
  "What should I handle first?",
];
export default function Assistant() {
  const dialog = useRef<HTMLDialogElement>(null),
    log = useRef<HTMLDivElement>(null),
    field = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState(""),
    [busy, wait] = useState(false),
    [turns, update] = useState<Turn[]>([]),
    [stats, setStats] = useState("");
  async function refresh() {
    try {
      const m = snapshot((await request("tickets")).rows);
      setStats(
        m.total +
          " total · " +
          m.open +
          " open · " +
          m.pending +
          " pending · " +
          m.resolved +
          " resolved",
      );
    } catch {
      setStats("Queue snapshot unavailable");
    }
  }
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
    if (!busy && dialog.current?.open) field.current?.focus();
  }, [turns, busy]);
  async function ask(value: string) {
    const q = value.trim();
    if (!q || busy) return;
    wait(true);
    setQuestion("");
    void refresh();
    const next = [...turns.slice(-9), { q, reply: "" }];
    update(next);
    try {
      const data = await request("assistant", {
        question: q,
        previous: turns
          .filter((t) => !t.failed)
          .slice(-2)
          .map((t) => t.q),
      });
      update([...next.slice(0, -1), { q, reply: data.answer }]);
    } catch (e) {
      update([
        ...next.slice(0, -1),
        { q, reply: (e as Error).message, failed: true },
      ]);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <button
        className={styles.launch}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          field.current?.focus();
          void refresh();
        }}
      >
        <Sparkles />
        Ask AI
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="ask-title"
        className={styles.window}
      >
        <div className={styles.top}>
          <Sparkles />
          <h2 id="ask-title">Relay AI</h2>
          <button
            disabled={busy || !turns.length}
            onClick={() => {
              update([]);
              setQuestion("");
            }}
          >
            Clear
          </button>
          <button
            aria-label="Close assistant"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className={styles.stats}>{stats || "Reading saved tickets…"}</div>
        <div
          ref={log}
          role="log"
          aria-label="Dashboard conversation"
          className={styles.log}
        >
          {!turns.length && (
            <>
              <h2>What needs attention?</h2>
              <p>Ask about all saved tickets, across every page and filter.</p>
              {prompts.map((q) => (
                <button className={styles.chip} key={q} onClick={() => ask(q)}>
                  {q}
                </button>
              ))}
            </>
          )}
          {turns.map((t, i) => (
            <div key={i}>
              <div className={styles.question}>{t.q}</div>
              <div className={styles.reply}>
                {t.failed ? (
                  <>
                    <p role="alert">{t.reply}</p>
                    <button disabled={busy} onClick={() => ask(t.q)}>
                      Retry
                    </button>
                  </>
                ) : (
                  t.reply || "Checking with Gemini…"
                )}
              </div>
            </div>
          ))}
        </div>
        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            void ask(question);
          }}
        >
          <input
            ref={field}
            name="question"
            aria-label="Ask about the dashboard"
            placeholder="Ask about your queue…"
            maxLength={500}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button
            aria-label="Send question"
            disabled={busy || !question.trim()}
          >
            <ArrowUp />
          </button>
        </form>
        <small className={styles.note}>
          Gemini receives questions and ticket IDs, status, priority and draft
          flags. Omit private details. Verify answers.
        </small>
      </dialog>
    </>
  );
}
