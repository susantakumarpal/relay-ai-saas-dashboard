"use client";
import { useState } from "react";
import { request } from "../../components/request";
export default function Controls({
  agent,
  model,
}: {
  agent: boolean;
  model: string;
}) {
  const [text, set] = useState(""),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  async function act(exit: boolean) {
    wait(true);
    fail("");
    set("");
    try {
      if (exit) {
        await request("session", { logout: true });
        location.replace("/login");
        return;
      }
      const result = await request("draft", { summary: true });
      set(result.draft);
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <section className="panel mt-6 p-6">
      {agent ? (
        <>
          <h2>AI queue briefing</h2>
          <p className="my-3">
            Sends current counts only to {model}. Review the recommendation
            before acting.
          </p>
          <button
            className="primary"
            disabled={busy}
            onClick={() => act(false)}
          >
            Generate briefing
          </button>
          <p role="status" className="whitespace-pre-wrap">
            {busy ? "Working…" : text}
          </p>
        </>
      ) : (
        <p>
          Read-only access to aggregate counts. Ticket details are restricted.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="reports">
        <a download href="/Relay-Guide.pdf">
          Guide (PDF)
        </a>
        <button disabled={busy} onClick={() => act(true)}>
          Sign out
        </button>
      </div>
    </section>
  );
}
