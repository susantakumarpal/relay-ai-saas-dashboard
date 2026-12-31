# Relay design system

The agent's first decision is which unresolved ticket to open. The overview puts that count first. The status breakdown doubles as a filter. Ticket IDs stay visible alongside subjects, and saved drafts carry a text label.

| Element | Specification |
| --- | --- |
| Workspace | Deep green #103A30 navigation, #F4F6F3 canvas and white surfaces |
| Emphasis | #CEF294 for active navigation and priority panel, #12664F primary actions |
| Text | Arial with sans-serif fallback, 14px body, 20px sections, 27–38px page title |
| Layout | 4px base, 20–28px section gaps and panels, 9–10px control radii |
| Interaction | Native buttons and selectors, visible blue focus, named fields, text and color status, Escape to close an idle dialog |
| Responsive | Side navigation becomes a top row at 1050px. At 760px cards stack and priority moves to the ticket dialog. |

## Screen references

- [Login](login.png) accepts the private workspace password.
- [Overview](overview-1440.png) shows active priorities and the queue.
- [Tablet](overview-820.png) and [phone](overview-375.png) show the responsive changes.
- [Editor](editor.png) shows the review step before saving.
- All tickets uses the same table with ten rows per page. Overview shows five.

The inline SVG illustration scales without an image request. The status bar has corresponding text counts. Loading, empty results, API errors and save confirmation remain visible in context. A full assistive technology audit remains pending.

## Analytics and reports

[Analytics](analytics.png) uses six labelled progress bars and visible numeric values. Each count uses the whole queue as its denominator. The briefing is agent-only. The overview links to a public [illustrated guide](../public/Relay-Guide.pdf). CSV and print use the complete filtered list. The screenshots and specifications provide equivalent design documentation. [Relay.fig](Relay.fig) contains seven frames with editable text over image backgrounds. The file was checked with OpenPencil. Import into Figma Design and check font alignment before sharing.

[Ask AI](assistant.png) uses a persistent agent button, a keyboard-accessible dialog, a saved queue summary and suggested questions. Escape dismisses the panel. Clear removes the conversation.
