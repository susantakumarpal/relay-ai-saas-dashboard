# AI integration and development record

## Assistant workflow

ChatGPT Codex generated the implementation, ran local checks and revised the code. The user supplied requirements in stages. These are reusable summaries of the engineering tasks, not a claim that the owner personally executed prompts in other coding tools.

| Example prompt | Review and improvement |
| --- | --- |
| Build a fresh React and Next.js dashboard that can run on Netlify with working AI. | Chose a support queue. Kept local files for development and added Netlify Blobs for persistence across function calls. |
| Review authentication and data mutations. What happens when two tabs overwrite one ticket? | Checked each protected handler. Added a revision check and conditional writes. Invalid fields return 400 and stale edits return 409. |
| Test the phone layout and AI provider failure without billing the user. | Scoped the error assertion to the dialog to avoid matching the framework route announcer. Removed an unsupported arrow glyph found in Chromium. |

## Runtime prompt and data flow

Read lib/ai.ts for the exact instructions. The prompt asks for a short, empathetic reply based on the subject and message. It limits clarifying questions and discourages unsupported promises. The two fields are serialized separately from developer instructions. Customer names, IDs, drafts and passwords are excluded as separate fields. Anything typed inside a message can still reach the provider.

Draft with AI calls POST /api/draft after sign-in. It retrieves the saved ticket from storage and requests fresh text using Gemini generateContent with an 18-second timeout and a 1,024-token output limit. The feature renders the complete dynamic response. It does not stream. Partial output, provider errors and missing keys produce user-facing errors. Existing draft replacement requires confirmation. Saving writes the agent's reviewed text only to the desk.

## Owner review before submission

1. Trace the protected page, the API check and the edit form. Explain why the browser cannot choose a provider key.
2. Run the live checks in CHECKS.md. Test two different fictional issues. Record sanitized evidence of output relevance and one manual correction.
3. Inspect code changes and commit your own reviewed improvements. Disclose AI assistance accurately. Do not present simulated responses as live evidence.

## Analytics extension

Example development prompt summary: add role-based analytics, validate ticket identifiers, and verify that a viewer cannot request tickets or model output. Review found the original single password gave all signed-in users the same access. The updated signed role and server checks restrict viewers to aggregate analytics. Browser tests assert HTTP 403 for restricted actions.

Generate briefing uses the same configured Gemini model as the draft action (default gemini-3.1-flash-lite). The server computes counts from saved rows and asks for two sentences and a triage action without inventing trends. No ticket text is sent for this action. Compare the result with the snapshot after refreshing. Live provider verification remains pending.

## Gemini setup and privacy

Use https://aistudio.google.com/apikey with an eligible Free Tier project. Confirm the tier before creating the key. A paid project can incur charges. Requests go to the Google Gemini generateContent endpoint with a server-only x-goog-api-key header. There is no alternate provider or automatic retry. Use fictional tickets only. Never include credentials or personal information. On a quota error, check the project's limits and wait before retrying.

For a live check, sign in as an agent, select an existing ticket, generate and edit a draft, save and reload it. Open Analytics and select Generate briefing. Compare the response with the current counts. Check Gemini usage in AI Studio, and verify that a viewer cannot access either action.

## Ask AI across the dashboard

Agent accounts can open Ask AI on Overview, Tickets and Analytics. Opening it displays a calculated snapshot without invoking Gemini. Sending a question calls POST /api/assistant. The server validates the signed agent role, loads the full saved queue regardless of filters, and sends only totals, ticket IDs, status, priority, draft presence, the current question and up to two previous successful questions. No names, subjects, messages or draft text are pulled into this prompt. Never type sensitive data in questions. The assistant cannot edit tickets. Counts describe current state, not trends. Responses are dynamic and non-streaming.

Example: ask "How many tickets are pending?" then "Which of these have high priority?" Check the IDs against Tickets. Clear resets the in-page conversation. The UI keeps at most ten turns in memory and resets on navigation. The same Gemini key and project quota apply to all three AI features. Use a Free Tier project with billing off if you want to avoid paid use. There is no automatic fallback provider or retry.

Development prompt summary: add a floating assistant to all agent screens and preserve the existing viewer boundary. Review led to a server-generated snapshot and a test that excludes private fields instead of trusting ticket counts supplied by a browser.

## Overview release

The Overview and Analytics briefing buttons share the same summary endpoint. Counts apply to the full saved queue regardless of table filters. Time-range changes affect the local chart only. Example review task — preserve the active priority filter when an agent resolves a ticket. A browser regression test now checks that the active count drops and the resolved count increases.

## Evaluator access

Demo sessions use the same Gemini features on separate sample data. The server reserves budget before each provider call. See README for limits. Chat remains non-streaming. Real provider verification is pending.
