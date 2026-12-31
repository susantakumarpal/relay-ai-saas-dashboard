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
| Ask AI | 1 unit and 3 browser/API tests passed | Snapshot privacy, access, validation, missing key, simulated chat and clear |
| Live provider, Netlify Blobs, hosted CI and public URL | Pending | Requires owner configuration |

Each browser workflow covers redirection, sign-in, initial layout width, pagination, filter controls, empty search, missing key, draft save and reload, creation, navigation and logout. The suite also checks for uncaught page errors and console messages containing Content Security Policy. See the local test log below. Rerun the commands in README after changes.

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


- [ ] Ask Gemini for the pending count and priority IDs. Compare both with saved tickets. Test Clear and sign out.

## Local test log

```text
npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

> test
> vitest run tests/unit


 RUN  v4.1.12 relay


 Test Files  4 passed (4)
      Tests  14 passed (14)
   Start at  17:19:15
   Duration  2.27s (transform 845ms, setup 0ms, import 1.26s, tests 104ms, environment 1.44s)

npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

> build
> next build --webpack

▲ Next.js 16.5.3 (webpack)
✓ Running next.config took 26ms

  Creating an optimized production build ...
✓ Compiled successfully in 10.7s
  Running TypeScript ...
  Finished TypeScript in 4.7s ...
  Collecting page data using 8 workers ...
  Generating static pages using 8 workers (0/5) ...
  Generating static pages using 8 workers (1/5) 
  Generating static pages using 8 workers (2/5) 
  Generating static pages using 8 workers (3/5) 
✓ Generating static pages using 8 workers (5/5) in 193ms
  Finalizing page optimization ...
  Collecting build traces ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /analytics
├ ƒ /api/assistant
├ ƒ /api/draft
├ ƒ /api/session
├ ƒ /api/tickets
├ ƒ /login
└ ƒ /queue


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.

> e2e
> playwright test

[WebServer] (node:43) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] npm warn Unknown env config "http-proxy". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
[WebServer] (node:56) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 10 tests using 1 worker

(node:68) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   1 tests/browser/assistant.spec.ts:3:1 › check access and validation before Gemini calls (226ms)
  ✓   2 tests/browser/assistant.spec.ts:17:1 › agent can open the assistant across the desk and use the snapshot without a key (2.0s)
  ✓   3 tests/browser/assistant.spec.ts:44:1 › simulated responses keep question context until clear (658ms)
  ✓   4 tests/browser/desk.spec.ts:3:1 › protect every endpoint (42ms)
  ✓   5 tests/browser/desk.spec.ts:9:3 › agent workflow at 1440 (2.3s)
  ✓   6 tests/browser/desk.spec.ts:9:3 › agent workflow at 820 (2.0s)
  ✓   7 tests/browser/desk.spec.ts:9:3 › agent workflow at 375 (1.9s)
  ✓   8 tests/browser/desk.spec.ts:74:1 › reject invalid credentials, invalid data and stale writes (63ms)
  ✓   9 tests/browser/desk.spec.ts:105:1 › viewer sees only aggregate analytics (458ms)
  ✓  10 tests/browser/desk.spec.ts:120:1 › filtered export, analytics and missing provider (892ms)

  10 passed (13.1s)
PASS: simulated Gemini endpoint, server-side snapshot, field exclusion, Hindi question and quota handling
```
