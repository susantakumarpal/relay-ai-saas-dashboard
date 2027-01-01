import { request } from "./request";
import React from "react";
import { Ticket } from "../lib/desk";
import {
  Inbox,
  Clock3,
  TriangleAlert,
  CircleCheck,
  Sparkles,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";
export function Summary({
  rows,
  choose,
  open,
}: {
  rows: Ticket[];
  choose: (v: string) => void;
  open?: (t: Ticket) => void;
}) {
  const palette = ["#5549ed", "#f59e42", "#0eb79c"];
  const [days, range] = React.useState(30),
    [busy, wait] = React.useState(false),
    [text, reply] = React.useState(""),
    [bars, mode] = React.useState(false);
  async function brief() {
    wait(true);
    reply("");
    try {
      reply((await request("draft", { summary: true })).draft);
    } catch (e) {
      reply((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const now = Date.now(),
    start = now - days * 86400000;
  const ends = Array.from(
    { length: 8 },
    (_, i) => start + ((now - start) * (i + 1)) / 8,
  );
  const series = (["created", "resolved"] as const).map((k) =>
    ends.map(
      (end) =>
        rows.filter((t) => {
          const v = t[k];
          return v !== undefined && v > start && v <= end;
        }).length,
    ),
  );
  const scale = Math.max(1, Math.ceil(Math.max(...series.flat()) / 4));
  const date = (value: number) =>
    new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  const counts = ["Open", "Pending", "Resolved"].map(
    (status) => rows.filter((t) => t.status === status).length,
  );
  const percent = (n: number) => (100 * n) / Math.max(1, rows.length);
  const urgent = rows.filter(
    (t) => t.priority === "High" && t.status !== "Resolved",
  ).length;
  let offset = 0;
  const stops = counts
    .map((n, i) => {
      const a = offset;
      offset += percent(n);
      return palette[i] + " " + a + "% " + offset + "%";
    })
    .join(",");
  return (
    <div className="insights">
      <div className="kpis">
        {["Open", "Pending", "High priority", "Resolved"].map((name, i) => {
          const Icon = [Inbox, Clock3, TriangleAlert, CircleCheck][i];
          return (
            <button
              className="panel kpi"
              key={name}
              onClick={() => choose(i === 2 ? "urgent" : name)}
              aria-label={"Filter " + name}
            >
              <span>{name}</span>
              <Icon />
              <strong>{[counts[0], counts[1], urgent, counts[2]][i]}</strong>
              <small>
                {
                  [
                    Math.round(percent(counts[0])) + "% of tickets",
                    "Awaiting reply",
                    "Needs attention",
                    Math.round(percent(counts[2])) + "% of tickets",
                  ][i]
                }
              </small>
            </button>
          );
        })}
      </div>
      <div className="brief panel">
        <Sparkles />
        <div>
          <h2>AI queue briefing</h2>
          <p>
            Get a summary of urgent tickets and suggested next steps with
            Gemini.
          </p>
        </div>
        <button className="primary" disabled={busy} onClick={brief}>
          <RefreshCw />
          {busy ? "Working…" : "Generate briefing"}
        </button>
      </div>
      {text && (
        <p className="panel whitespace-pre-wrap" role="status">
          {text}
        </p>
      )}
      <div className="plots">
        <section className="panel">
          <header>
            <h2>Cumulative tickets</h2>
            <div className="period">
              {[7, 30, 90, 365].map((n) => (
                <button
                  key={n}
                  aria-pressed={days === n}
                  onClick={() => range(n)}
                >
                  {n === 365 ? "12M" : n + "D"}
                </button>
              ))}
              <button onClick={() => mode(!bars)}>
                {bars ? "Line" : "Bar"}
              </button>
            </div>
          </header>
          <p>
            <em /> Created　 <em style={{ background: palette[2] }} /> Resolved
          </p>
          <svg
            role="img"
            aria-label={
              days +
              " days, " +
              series[0][7] +
              " created and " +
              series[1][7] +
              " resolved"
            }
            viewBox="-6 0 630 190"
            width="100%"
          >
            <defs>
              <linearGradient id="fill" x2="0" y2="1">
                <stop stopColor="#6256fc" stopOpacity=".19" />
                <stop offset="1" stopColor="#6256fc" stopOpacity=".01" />
              </linearGradient>
            </defs>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <path
                  d={"M30 " + (15 + 35 * i) + "h565"}
                  stroke="#dfe4ef"
                  strokeDasharray="4 4"
                />
                <text x="4" y={19 + 35 * i}>
                  {(4 - i) * scale}
                </text>
              </g>
            ))}
            {series.map((a, i) => {
              const d = a
                .map(
                  (n, j) =>
                    (j ? "L" : "M") +
                    (30 + j * 80) +
                    " " +
                    (155 - (n * 35) / scale),
                )
                .join(" ");
              if (bars)
                return (
                  <g key={i}>
                    {a.map((n, j) => (
                      <rect
                        key={j}
                        x={16 + j * 80 + i * 15}
                        width="13"
                        y={155 - (n * 35) / scale}
                        height={(n * 35) / scale}
                        fill={palette[i * 2]}
                      >
                        <title>{date(ends[j]) + " · " + n}</title>
                      </rect>
                    ))}
                  </g>
                );
              return (
                <g key={i}>
                  {!i && <path d={d + "V155H30Z"} fill="url(#fill)" />}
                  <path
                    d={d}
                    stroke={palette[i * 2]}
                    strokeWidth="3"
                    fill="none"
                    strokeLinejoin="round"
                  />
                  {a.map((n, j) => (
                    <circle
                      key={j}
                      cx={30 + j * 80}
                      cy={155 - (n * 35) / scale}
                      r="4"
                      fill="white"
                      stroke={palette[i * 2]}
                      strokeWidth="2"
                    >
                      <title>{date(ends[j]) + " · " + n}</title>
                    </circle>
                  ))}
                </g>
              );
            })}
            {[0, 2, 4, 6, 7]
              .map((i) => date(ends[i]))
              .map((s, i) => (
                <text
                  key={s}
                  x={[30, 190, 350, 510, 584][i]}
                  y="183"
                  textAnchor="middle"
                >
                  {s}
                </text>
              ))}
          </svg>
          {rows.some((t) => !t.created) && (
            <small>Undated tickets are excluded from trends.</small>
          )}
        </section>
        <section className="panel">
          <h2>Ticket status</h2>
          <div className="mix">
            <div
              className="donut"
              style={{
                background: rows.length
                  ? "conic-gradient(" + stops + ")"
                  : "#eee",
              }}
            >
              <div>
                <strong>{rows.length}</strong>
                <p>Tickets</p>
              </div>
            </div>
            <div>
              {["Open", "Pending", "Resolved"].map((s, i) => (
                <p key={s}>
                  <em style={{ background: palette[i] }} />
                  {s}
                  <b>{counts[i]}</b>
                </p>
              ))}
            </div>
          </div>
        </section>
      </div>
      <section className="panel recent">
        <header>
          <h2>Recent activity</h2>
          <a href="/queue">
            View all tickets <ArrowUpRight />
          </a>
        </header>
        {[...rows]
          .sort((a, b) => (b.updated || 0) - (a.updated || 0))
          .slice(0, 4)
          .map((t) => (
            <button key={t.id} onClick={() => open?.(t)}>
              <em
                style={{
                  background:
                    palette[["Open", "Pending", "Resolved"].indexOf(t.status)],
                }}
              />
              <span>#{t.id}</span>
              {t.subject}
              <small>
                {t.updated
                  ? new Date(t.updated).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : "Undated"}
              </small>
              <span className={"pill " + t.status}>{t.status}</span>
            </button>
          ))}
      </section>
    </div>
  );
}
