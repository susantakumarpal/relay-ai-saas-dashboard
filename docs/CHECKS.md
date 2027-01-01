# Relay release checks

## Work and evidence

Implemented a ticket dashboard with role-aware access, data-driven indicators, cumulative range charts, activity, filtered exports and Gemini assistance. The ticket API records creation, last edit and current resolution times. Reopening clears the resolution timestamp. This means the trend is a snapshot from saved tickets and cannot reconstruct earlier resolutions. Undated legacy rows remain searchable. The sample queue uses fictional timestamps relative to initialization.

## Local verification

| Check | Result |
| --- | --- |
| Node.js 24 production build with TypeScript | Passed |
| Vitest | 15 passed across five suites |
| Playwright against the production server | 13 passed in Chromium 158 |
| Layout | Browser widths 1440, 820 and 375 px. No horizontal page overflow on Overview |
| Ticket flow | Search, sort, filter, pagination, draft persistence, creation, status changes and stale writes |
| Overview regression | Resolve a high-priority ticket. The filtered queue drops from two to one and the resolved card increases from three to four |
| Controls | Range switching, bar rendering, theme persistence, filtered CSV and print selection |
| Access | PUBLIC_DEMO=1 tested on a local production build. Agent edits survive reload, stay isolated across browser contexts and reset on re-entry. Viewer ticket and AI requests return 403 |
| Gemini | Simulated replies, context handling, validation and missing-key errors. No live credentials used |

The local run used Node 24 and a separate Chromium 158 executable via CHROME_PATH. A mocked storage test verified AI caps and daily reset. These are outside the project. Windows and hosted checks remain separate. See README.md for repeatable commands. CI is configured but has not run on a remote repository here.

With PUBLIC_DEMO=0 on the local production server, the login page omitted the agent shortcut and the demo POST returned 401.

## Before a public demonstration

- Set the server secrets, deploy the Next.js runtime and check login in a private browser window. Enable PUBLIC_DEMO=1 for review. Keep private credentials off the repository.
- Save a fictional ticket and reload in the same session to verify persistence on Netlify Blobs. Confirm a second demo session does not see it. Recheck viewer restrictions.
- With a valid Gemini key and quota, try a draft, a briefing and a follow-up question. Review generated text before saving.
- Check keyboard navigation and contrast on your target devices. Recheck Figma import. The design archive was decoded and image hashes were checked locally.
- Check GitHub visibility and enter the actual repository and deployment URLs in the assessment.

## Limits

The desk is a demonstration with shared role passwords and a 200-ticket cap. It does not send email. It has no user registration, individual tenant accounts, billing automation or general traffic throttling. Add individual accounts, rate limiting and monitoring before handling real customer data. The app loads the queue on entry and refresh, with updates after saves. AI replies are non-streaming.
