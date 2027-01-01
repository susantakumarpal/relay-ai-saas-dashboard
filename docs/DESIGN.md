# Relay interface

Support agents need to move from workload to action without losing a ticket. A viewer needs a safe summary of the same desk. An indigo header action, white panels and a pale canvas connect the sign-in, queue, editor and reporting views.

## Overview

1. Choose an Open, Pending, High priority or Resolved card to filter the queue. High priority counts only active tickets. The bell opens the same urgent filter.
2. Generate a briefing from saved counts. Ask AI handles ticket-level questions using the same server integration.
3. Compare cumulative created and resolved counts across eight intervals. Choose a rolling 7, 30, 90 or 365 days and switch between lines and paired bars. Hover for values. The donut always shows current status across the whole queue.
4. Search, filter, sort or page through tickets. Open a subject to edit. A new ticket resets the list to newest. Saving an existing ticket preserves the filter.
5. Review activity by last update. Each entry returns to the original ticket.

## System

| Element | Specification | Use |
| --- | --- | --- |
| Primary | #5245E9 | Ask AI, create, submit |
| Ink | #121933 | Titles and counts |
| Secondary | #65738C | Supporting text |
| Surface | #FFFFFF on #F6F8FC | Panels, table, shell |
| Status | Indigo, orange, teal | Open, pending, resolved with text labels |
| Type | Arial, 32 / 18 / 14 px | Desktop title, panel heading, body |
| Rhythm | 18 px gaps, 22 px insets, 17 px radius | Desktop cards |
| Focus | Visible outline, labeled controls, native dialogs | Keyboard operation |

The small layout uses two cards per row, stacked charts and a compact queue. The editor exposes priority on narrow screens. The moon button persists the theme on the current browser.

## Design handoff

Relay.fig has eight frames built from the rendered UI. Main headings and KPI numbers are text layers over captured backgrounds. Editor and assistant are flattened images. The file is a visual reference with limited editability. Use the adjacent PNG files and Presentation.html as an independent reference if importing the file fails.

The login frame is a flattened capture of the evaluator-enabled build. Without PUBLIC_DEMO=1 a production build only offers password access.
