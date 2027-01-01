export const states = ["Open", "Pending", "Resolved"];
export const levels = ["High", "Normal", "Low"];
export type Ticket = {
  created?: number;
  updated?: number;
  resolved?: number;
  id: number;
  name: string;
  subject: string;
  body: string;
  status: string;
  priority: string;
  draft: string;
};
const examples = [
  [
    "Mira Chen",
    "Export stuck at 90%",
    "Our monthly CSV has been processing for 30 minutes. Can you help us get the file today?",
  ],
  [
    "Noah Patel",
    "Change billing contact",
    "Please move invoices to our finance team. Where do I edit the billing contact?",
  ],
  [
    "Leah Kim",
    "Invite link expired",
    "My team invitation expired yesterday. Can I request a fresh link?",
  ],
  [
    "Eli Brooks",
    "Sync fails after reconnect",
    "I reconnected the calendar but new meetings still do not appear.",
  ],
  [
    "Asha Roy",
    "Add a second workspace",
    "Can I manage two studios with the same sign-in?",
  ],
  [
    "Finn Park",
    "Missing receipt",
    "My receipt arrived after I updated the billing address. Thank you!",
  ],
  [
    "Zara Lee",
    "Restore archived project",
    "I archived a project yesterday by mistake. How can I undo this?",
  ],
  [
    "Luca Bell",
    "Dark mode preference",
    "Where can I switch the theme for my account?",
  ],
  [
    "Anya Shah",
    "Update company name",
    "The new company name is showing now. Thanks!",
  ],
  [
    "Sam Ward",
    "Duplicate notifications",
    "Every comment triggers two notifications on my phone.",
  ],
  [
    "Ada Watts",
    "Pause subscription",
    "Can I pause billing while our studio is closed?",
  ],
  [
    "Owen Bai",
    "Reset password",
    "The new reset link worked. I can log in again.",
  ],
];
export const seed: Ticket[] = examples.map(([name, subject, body], i) => ({
  name,
  subject,
  body,
  created:
    Date.now() -
    [1, 4, 9, 28, 39, 68, 88, 110, 144, 202, 281, 490][i] * 3600000,
  updated:
    Date.now() - [1, 4, 9, 28, 39, 7, 88, 110, 52, 202, 281, 172][i] * 3600000,
  resolved: [5, 8, 11].includes(i)
    ? Date.now() -
      ({ 5: 7, 8: 52, 11: 172 } as Record<number, number>)[i] * 3600000
    : undefined,
  id: 1042 - i,
  status: states[[0, 1, 0, 0, 1, 2, 0, 1, 2, 0, 0, 2][i]],
  priority: levels[[0, 1, 1, 0, 2, 2, 1, 2, 1, 1, 1, 2][i]],
  draft: "",
}));
export function selectTickets(
  rows: Ticket[],
  q: string,
  status: string,
  sort: string,
) {
  return rows
    .filter(
      (t) =>
        (!status || status === t.status) &&
        [t.name, t.subject, "#" + t.id]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Priority"
        ? levels.indexOf(a.priority) - levels.indexOf(b.priority)
        : sort === "Oldest"
          ? a.id - b.id
          : b.id - a.id,
    );
}
export function valid(t: Ticket) {
  return (
    !!t &&
    Number.isSafeInteger(t.id) &&
    t.id >= 0 &&
    [t.name, t.subject, t.body, t.draft].every(
      (x, i) =>
        typeof x === "string" &&
        x.length <= [70, 120, 2000, 4000][i] &&
        (i === 3 || x.trim().length > 0),
    ) &&
    states.includes(t.status) &&
    levels.includes(t.priority)
  );
}
