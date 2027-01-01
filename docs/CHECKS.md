# Relay release checks

## Work and evidence

Implemented a ticket dashboard with role-aware access, data-driven indicators, cumulative range charts, activity, filtered exports and Gemini assistance. The ticket API records creation, last edit and current resolution times. Reopening clears the resolution timestamp. This means the trend is a snapshot from saved tickets and cannot reconstruct earlier resolutions. Undated legacy rows remain searchable. The sample queue uses fictional timestamps relative to initialization.

## Local verification

| Check | Result |
| --- | --- |
| Node.js 24 production build with TypeScript | Passed |
| Vitest | 14 passed across four suites |
| Playwright against the production server | 11 passed in Chromium |
| Layout | Browser widths 1440, 820 and 375 px. No horizontal page overflow on Overview |
| Ticket flow | Search, sort, filter, pagination, draft persistence, creation, status changes and stale writes |
| Overview regression | Resolve a high-priority ticket. The filtered queue drops from two to one and the resolved card increases from three to four |
| Controls | Range switching, bar rendering, theme persistence, filtered CSV and print selection |
| Access | Production blocks development shortcuts. Viewer requests for agent data and AI actions fail |
| Gemini | Simulated replies, context handling, validation and missing-key errors. No live credentials used |

The test environment used a local Chromium binary and a Node network-interface compatibility shim for sandbox startup. These are outside the project. Windows and hosted checks remain separate. See README.md for repeatable commands. CI is configured but has not run on a remote repository here.

## Before a public demonstration

- Set the server secrets, deploy the Next.js runtime and check login in a private browser window. Keep temporary credentials separate from the repository.
- Save a fictional ticket, reload in a second session and verify persistence on Netlify Blobs. Recheck viewer restrictions.
- With a valid Gemini key and quota, try a draft, a briefing and a follow-up question. Review generated text before saving.
- Check keyboard navigation and contrast on your target devices. Recheck Figma import. The design archive was decoded and image hashes were checked locally.
- Check GitHub visibility and enter the actual repository and deployment URLs in the assessment.

## Limits

The desk is a demonstration with shared role passwords and a 200-ticket cap. It does not send email. It has no user registration, multi-tenant isolation, billing automation or server-side usage quotas. Add individual accounts, rate limiting and monitoring before handling real customer data. The app loads the queue on entry and refresh, with updates after saves. AI replies are non-streaming.
