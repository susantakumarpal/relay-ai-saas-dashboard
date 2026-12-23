import React from "react";
import { states, Ticket } from "../lib/desk";
export function Summary({
  rows,
  choose,
}: {
  rows: Ticket[];
  choose: (s: string) => void;
}) {
  const urgent = rows.filter(
    (t) => t.priority === "High" && t.status !== "Resolved",
  ).length;
  return (
    <section className="summary">
      <div className="hero">
        <span className="eyebrow">PRIORITY WATCH</span>
        <h2>{urgent} high priority</h2>
        <p>
          {urgent === 1 ? "Ticket needs attention" : "Tickets need attention"}
        </p>
        <button onClick={() => choose("urgent")}>Review tickets ↗</button>
        <svg aria-hidden="true" viewBox="0 0 200 200">
          {Array.from({ length: 17 }, (_, i) => (
            <ellipse
              key={i}
              cx={102 + i * 2}
              cy={105 - i}
              rx="90"
              ry="39"
              fill="none"
              stroke="currentColor"
              transform={"rotate(" + (-62 + i * 5) + " 100 100)"}
            />
          ))}
        </svg>
      </div>
      <div className="panel">
        <h2>Queue breakdown</h2>
        <p>{rows.length} tickets in this workspace</p>
        <div className="bar">
          {states.map((s, i) => (
            <svg
              key={s}
              width={
                (100 * rows.filter((t) => t.status === s).length) /
                  rows.length +
                "%"
              }
              height="14"
            >
              <rect
                width="100%"
                height="14"
                fill={["#197960", "#e7ab50", "#b1c0be"][i]}
              />
            </svg>
          ))}
        </div>
        <div className="flex justify-between">
          {states.map((s) => (
            <button key={s} onClick={() => choose(s)} className="stat">
              <span>
                <i className={s} />
                {s}
              </span>
              <b>{rows.filter((t) => t.status === s).length}</b>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
