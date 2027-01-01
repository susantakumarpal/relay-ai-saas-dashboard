import Assistant from "../../components/Assistant";
import { role } from "../../lib/auth";
import { read } from "../../lib/store";
import { redirect } from "next/navigation";
import { metrics } from "../../lib/metrics";
import Link from "next/link";
import Controls from "./Controls";
import AnalyticsCharts from "./AnalyticsCharts";
export default async function Analytics() {
  const user = await role();
  if (!user) redirect("/login");
  const { rows } = await read();
  const m = metrics(rows);
  return (
    <main className="desk">
      <header>
        <div>
          <p className="eyebrow">RELAY / {user.toUpperCase()}</p>
          <h1>Analytics</h1>
        </div>
        {user === "agent" && <Link href="/">Overview</Link>}
      </header>
      <p>
        Snapshot of all {m.total} saved tickets. Refresh to see the latest
        changes.
      </p>
      <section className="grid gap-4 mt-6 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries({
          Unresolved: m.unresolved,
          Pending: m.pending,
          Resolved: m.resolved,
          "High priority unresolved": m.highPriorityActive,
          "Unresolved without a draft": m.activeWithoutDraft,
          "Resolved share": m.resolvedPercent + "%",
        }).map(([label, n]) => (
          <div key={label} className="panel p-6">
            <p>{label}</p>
            <h2 className="text-3xl my-2">{n}</h2>
            <progress
              aria-label={label}
              className="w-full accent-indigo-600"
              max={typeof n === "string" ? 100 : m.total || 1}
              value={parseInt(String(n))}
            />
          </div>
        ))}
      </section>
      <AnalyticsCharts rows={rows} />
      {user === "agent" && <Assistant />}
      <Controls
        agent={user === "agent"}
        model={process.env.GEMINI_MODEL || "gemini-3.1-flash-lite"}
      />
    </main>
  );
}

