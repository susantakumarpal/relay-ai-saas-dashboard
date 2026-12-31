# Explain your work, checks and limitations

## Work

Relay helps an agent prioritize unresolved customer issues, create tickets and review AI-written drafts. The dashboard derives counts from the same queue used for filtering. The browser handles display and interaction. Server routes control sign-in, data writes and provider requests. Every write includes the last queue revision to avoid silently overwriting a colleague's changes.

## Local test report

Clean installation with npm ci, Node 24.24.0, Next 16.5.3 and production webpack build. Chromium 158 ran headless on Linux. The app used the local JSON adapter and fictional data. Screenshots linked in DESIGN.md came from the browser suite.

| Check | Result | Evidence |
| --- | --- | --- |
| Dependency install, Next build and strict TypeScript | Passed | Production routes compiled |
| Vitest logic | 3 passed | Customer and status filter, oldest order, field constraints |
| React Testing Library | 1 passed | Urgent count and clicking Open |
| Vitest Gemini adapter | 5 passed | Simulated draft, aggregate briefing, incomplete output, quota error and missing key |
| Playwright authorization | 1 passed | Anonymous GET and protected POSTs return 401 |
| Playwright workflows | 3 passed | 1440, 820 and 375 CSS pixels wide |
| Playwright input and concurrency | 1 passed | Invalid password, bad status, valid update and stale revision |
| Vitest additions | 4 passed | CSV quoting, spreadsheet protection, metrics and ID validation |
| Playwright additions | 2 passed | Viewer restrictions, filtered CSV, print layout and AI failure |
| Live provider, Netlify Blobs, hosted CI and public URL | Pending | Requires owner configuration |

Each browser workflow covers redirection, sign-in, initial layout width, pagination, filter controls, empty search, missing key, draft save and reload, creation, navigation and logout. The suite also checks for uncaught page errors and console messages containing Content Security Policy. See test-output.txt for the final run. Rerun the commands in README after changes.

## Limits and operational decisions

- One workspace with shared agent and optional viewer passwords. No per-agent audit trail, SSO, password reset or tenant isolation. Sign-out clears the browser cookie. Rotate SESSION_SECRET to invalidate issued sessions.
- Use synthetic data for assessment. Before public use with real customers, add account-level permissions, abuse limits on login and AI endpoints, provider spending controls, backups and privacy review.
- This small queue is capped at 200 records. Pagination is client-side. Storage rewrites the queue and detects competing revisions. Local files are for single-process development only. Local tickets do not migrate to Netlify automatically.
- Drafts are saved internally. There is no email delivery or inbox import. AI can be wrong. Missing credentials, quota, unsupported models or provider failures can prevent generation.
- Browser coverage is Chromium with emulated viewport sizes. No real device, Safari, Firefox, screen reader, formal performance score or independent security audit is claimed.

## Hosted acceptance checklist

- [ ] Check the production build log, HTTPS login and protected routes in a private window.
- [ ] Create a fictional issue. Reload and open a second signed-in browser to confirm hosted persistence.
- [ ] Draft two different saved issues. Verify the replies address each issue and show no invented action. Record redacted screenshots and confirm provider usage.
- [ ] Edit and save a draft, reload, change its status and confirm counts. Check sign-out and anonymous API denial.
- [ ] Inspect console and network errors at phone and desktop widths. Verify the key is absent from client requests.
- [ ] Review all code, GitHub Actions results, repository access and Netlify URL. Present the demo and explain remaining gaps before submitting.
