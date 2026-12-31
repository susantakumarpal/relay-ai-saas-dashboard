import type { Ticket } from "./desk";

export function ticketCSV(rows: Ticket[]) {
  const quote = (s: string) => {
    const safe = /^[\s\uFEFF]*[=+@\-]/.test(s) ? "'" + s : s;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  return (
    "\uFEFF" +
    [
      "ID,Subject,Status,Priority",
      ...rows.map((t) =>
        [String(t.id), t.subject, t.status, t.priority].map(quote).join(","),
      ),
    ].join("\r\n")
  );
}

export function downloadCSV(rows: Ticket[]) {
  const url = URL.createObjectURL(
    new Blob([ticketCSV(rows)], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "relay-tickets.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
