# Relay | AI-assisted support desk

Relay gives a small support team one password-protected queue for triage and reply review. It starts with 12 fictional tickets. You can add tickets, prioritize, search, sort, paginate, save drafts and mark issues resolved. The AI proposes text. A person decides what to keep.

[Overview](docs/overview-1440.png) · [Guide](public/Relay-Guide.pdf) · [Walkthrough](docs/Walkthrough.mp4)

Extract into a separate folder. This release uses the saved project history. No computer-specific edits, credentials or ticket data have been imported.

## Windows and local development

Use Node.js 24 and npm. Extract the ZIP first. Open the relay folder containing package.json in VS Code and run in PowerShell.

```powershell
npm ci
node setup.mjs  # First run only
npm run dev
```

Open the address printed by Next.js, normally http://127.0.0.1:3000. Choose Open demo as agent, Explore as viewer or enter the generated desk password. Development shortcuts require LOCAL_DEMO=1 and local storage. Keep the server bound to loopback and set LOCAL_DEMO=0 when using a real key or private data. Production always requires a password. The workspace uses shared role passwords, with no self-registration. Setup writes .env.local once and refuses to overwrite it. Add a [Google AI Studio](https://aistudio.google.com/apikey) Free Tier project key to GEMINI_API_KEY in that file and restart the server for AI. Adjust GEMINI_MODEL if your account uses another Gemini-compatible text model. Never paste secrets in chat or commit them. Use fictional tickets only.

For a production check, stop development with Ctrl+C and run the following.

```powershell
npm test
npm run build
npx playwright install chromium
npm run e2e
npm start
```

Tests use an isolated local test file, generated credentials and no live AI key. The dev queue lives in .data/queue.json. A clean workspace uses the sample queue until its first write.

## Architecture

- Next.js App Router and React with strict TypeScript. app/page.tsx and app/queue/page.tsx verify the session at render time. app/login/page.tsx handles sign-in.
- components/Desk.tsx owns interaction state and native modal forms. Summary displays live counts. request.ts centralizes fetch errors and expired sessions. lib/desk.ts holds shared validation and selectors. Tailwind handles layout utilities alongside reusable CSS in app/globals.css.
- POST /api/session issues an eight-hour signed HttpOnly cookie. Send a JSON password to sign in or logout set to true to clear it. lib/auth.ts checks the signature and expiry on every protected route. proxy.ts applies a per-request script nonce.
- GET /api/tickets returns rows and revision. POST accepts ticket and revision. Set id to zero to create. Existing edits only update status, priority and draft. A stale revision yields 409. Copy unsaved text before closing and refreshing. lib/store.ts uses conditional writes on Netlify Blobs or a local development file.
- POST /api/draft accepts a saved ticket ID. The server retrieves the message and subject and calls Gemini generateContent. The browser receives only a draft or a safe error. See docs/AI.md.

## GitHub and Netlify

Open the extracted relay folder in VS Code. The included .git directory contains the project history. Check it with git log --oneline. If you have edited the project, review and commit your changes first. Create an empty repository on GitHub, replace OWNER and REPO below and run these commands from the same folder.

```powershell
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```

1. In Netlify import the repository, select main and leave the base at the repository root. netlify.toml sets Node 24, npm run build and .next. Use the Next.js runtime with functions. A static drag-and-drop upload will omit the API.
2. Set these environment variables in Netlify for the production runtime including Functions. Keep secrets out of netlify.toml and preview builds. Generate two independent values with a password manager. Avoid reusing your local password.

| Name | Production value |
| --- | --- |
| DESK_STORAGE | blobs |
| DESK_PASSWORD | Random private desk password, at least 20 characters |
| SESSION_SECRET | Independent random secret, at least 32 characters |
| GEMINI_API_KEY | Private Gemini project key with available quota |
| GEMINI_MODEL | gemini-3.1-flash-lite or another enabled compatible model |

3. Deploy after configuring the variables. Redeploy after changing them. GitHub Actions runs tests on push and pull request. Netlify handles deployment on connected branch pushes. Require passing checks before merging to main in GitHub if you need a release gate.
4. Follow docs/CHECKS.md on the live domain. Share the public URL and GitHub link with evaluators. Arrange temporary sign-in privately and rotate both desk credentials afterwards. Keep repository secrets and provider credentials private.

## Evaluation materials

The [Figma design file](docs/Relay.fig) includes eight frames. Selected headings and KPI values are editable. Editor and assistant are flattened. Direct Figma import has not been verified.

Open docs/Presentation.html in a browser and use Page Down. See docs/DESIGN.md for UI choices, docs/AI.md for the AI workflow and docs/CHECKS.md for work, evidence and limitations. Review every file before submission.

References: [Next.js on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/), [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/), [Gemini generateContent](https://ai.google.dev/api/generate-content).

## Access and analytics

- DESK_PASSWORD signs in an agent who can manage tickets, export filtered results and request AI drafts or briefings. VIEWER_PASSWORD is an optional separate random value of at least 20 characters. Set it in Netlify Functions to enable read-only analytics. A viewer cannot call ticket or AI endpoints. Neither password belongs in Git.
- The /analytics server page reads the full queue. lib/metrics.ts computes six snapshot metrics. POST /api/draft with {"summary":true} sends only aggregate counts. Request bodies must be JSON. API errors include 400 for invalid input, 401 for anonymous access, 403 for a restricted role, 409 for stale data and 502/503 for unavailable services.
- Guide (PDF) downloads public/Relay-Guide.pdf. It contains only fictional examples. Export CSV and Print / PDF use all filtered tickets with ID, subject, status and priority. Check subjects for sensitive content. Use Save as PDF in the print dialog.
- docs/Walkthrough.mp4 is a captioned sequence of local browser captures covering triage, charts, roles, AI and setup. Open docs/Presentation.html beside its images. docs/CHECKS.md lists outstanding hosted checks.

### Submission

Review code and AI suggestions, test the hosted flows, add your actual repository and live URLs to the submission and check evaluator access before the deadline. Share credentials separately. Do not submit broken links or private keys.

## Ask AI

Open **Ask AI** in the header of Overview or Tickets, or at the bottom right of Analytics as an agent. Check the saved queue totals without a key. For questions, configure GEMINI_API_KEY in .env.local and restart the dev server. The default gemini-3.1-flash-lite uses the quota of the key's project. Choose a Free Tier project and keep billing disabled for free use. See [AI details](docs/AI.md) and [assistant screenshot](docs/assistant.png). Never enter sensitive data in chat.
