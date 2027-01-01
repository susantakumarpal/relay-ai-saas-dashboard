import type { Ticket } from "../../lib/desk";

export default function AnalyticsCharts({ rows }: { rows: Ticket[] }) {
  const total = rows.length;

  const statuses = [
    { label: "Open", color: "#8b5cf6",
      count: rows.filter(t => t.status !== "Pending" && t.status !== "Resolved").length },
    { label: "Pending", color: "#f59e0b",
      count: rows.filter(t => t.status === "Pending").length },
    { label: "Resolved", color: "#14b8a6",
      count: rows.filter(t => t.status === "Resolved").length },
  ];

  const priorities = Array.from(
    new Set(["High", ...rows.map(t => t.priority), "Low"])
  ).sort((a, b) => {
    const rank = (p: string) => p === "High" ? 0 : p === "Low" ? 2 : 1;
    return rank(a) - rank(b);
  }).map(label => ({
    label,
    count: rows.filter(t => t.priority === label).length,
    color: label === "High" ? "#f87171" :
           label === "Low" ? "#38bdf8" : "#8b5cf6",
  }));

  const max = Math.max(1, ...priorities.map(p => p.count));

  return (
    <section className="mt-6 mb-6 grid gap-5 lg:grid-cols-2">
      <article className="panel p-6">
        <h2 className="text-xl font-bold">Ticket status</h2>

        <div className="mt-6 flex flex-wrap items-center justify-around gap-6">
          <div className="relative h-44 w-44">
            <svg viewBox="0 0 100 100" aria-hidden="true"
              className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="40"
                fill="none" stroke="#e2e8f0" strokeWidth="14" />

              {total > 0 && statuses.map((s, i) => {
                const percent = (s.count / total) * 100;
                const offset = statuses.slice(0, i)
                  .reduce((sum, item) => sum + item.count, 0)
                  / total * 100;

                return (
                  <circle key={s.label}
                    cx="50" cy="50" r="40"
                    fill="none"
                    stroke={s.color}
                    strokeWidth="14"
                    pathLength="100"
                    strokeDasharray={`${percent} ${100 - percent}`}
                    strokeDashoffset={-offset}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-3xl">{total}</strong>
              <span className="text-sm">Tickets</span>
            </div>
          </div>

          <div className="min-w-32 space-y-4">
            {statuses.map(s => (
              <div key={s.label} className="flex items-center gap-3">
                <svg width="12" height="12" aria-hidden="true">
                  <circle cx="6" cy="6" r="6" fill={s.color} />
                </svg>
                <span>{s.label}</span>
                <strong className="ml-auto">{s.count}</strong>
              </div>
            ))}
          </div>
        </div>
      </article>

      <article className="panel p-6">
        <h2 className="text-xl font-bold">Priority breakdown</h2>

        <div className="mt-8 space-y-7">
          {priorities.map(p => (
            <div key={p.label} className="flex items-center gap-4">
              <span className="w-20 text-sm font-medium">{p.label}</span>

              <svg width="100%" height="14" aria-hidden="true"
                className="min-w-0 flex-1">
                <rect width="100%" height="14" rx="7" fill="#e2e8f0" />
                <rect width={`${(p.count / max) * 100}%`}
                  height="14" rx="7" fill={p.color} />
              </svg>

              <strong>{p.count}</strong>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
