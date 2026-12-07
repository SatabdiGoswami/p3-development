# P3 screenshot gallery

Captured **2026-12-07** from the running Verdant Vault game in Chromium.
These are actual UI captures, not mockups. Desktop viewport: **1440 x 1000**;
mobile viewport: **390 x 844**. Images include the full page.

## 1. Initial desktop game

Nine map cells, six moves, no treasure collected, and score zero.

![Initial desktop game](01-desktop-start.png)

## 2. Contextual hint

East and south are legal; east is recommended toward the treasure. Requesting
advice leaves position, moves, score, collected treasure, and status unchanged.
`source: model` here means an accepted **local stub**, not a live AI call.

![Desktop contextual hint](02-desktop-hint.png)

## 3. Mobile layout

The same hint flow at 390 pixels wide. The browser check found no horizontal
page overflow.

<img src="03-mobile-hint.png" alt="Mobile game and contextual hint" width="390">

## 4. Completed game

Route: east, east, south, south. Score: 10; moves remaining: 2.
Movement is disabled after winning; a terminal hint reports no permitted action.

![Completed game with terminal hint](04-completed-game.png)

## 5. Illegal advice rejected

The real host's `validation` mode returns an illegal stub move. The adapter
rejects it and supplies legal east fallback. A subsequent player move was
verified to work.

Request **hint-8da3f78f** maps to `validation-failure`, `fallback: true` in
[validation-events.jsonl](../validation-events.jsonl).

![Validation failure with legal fallback](05-validation-fallback.png)

## 6. Timeout fallback

The real host's `timeout` mode exceeds its deadline. Legal east fallback keeps
play available without consuming a move.

Request **hint-0a6025f4** maps to `timeout`, `fallback: true` in
[timeout-events.jsonl](../timeout-events.jsonl). This is distinct from validation
failure even though the user-facing fallback is the same.

![Timeout with legal fallback](06-timeout-fallback.png)

## 7. Advice unavailable

The API request was aborted using Playwright to simulate network failure.
The UI explicitly reports unavailable advice, keeps local legal moves visible,
and permits continued play. This check did not stop the server.

![Advice unavailable with usable move controls](07-advice-unavailable.png)

## 8. Loading advice

A real success response was held by browser automation. The pending request
disables the hint button, sets the advice region busy, and shows legal moves.

![Loading hint with repeat requests disabled](08-loading-hint.png)

## 9. Outdated advice discarded

Reset was clicked while the response above was held. Releasing that response
produced the stale-state message instead of displaying old advice.
The fresh initial state was preserved and the old legal-moves list was empty.

![Stale hint discarded after reset](09-stale-hint-discarded.png)

## Supporting checks

| Evidence | Result |
| --- | --- |
| `npm run test:all` | 41 passed; 0 failed; includes TypeScript compilation |
| `npm run fixtures` | 13 fixture checks passed |
| [Capture assertions](../screenshot-checks.json) | Nine captured scenarios, actual viewports, states, and advice |
| [Browser-check record](../browser-checks.md) | Interaction results and simulation boundaries |
| [Success events](../success-events.jsonl) | Accepted advice and terminal-state request outcomes |
| [Validation events](../validation-events.jsonl) | Rejected illegal advice and fallback |
| [Timeout events](../timeout-events.jsonl) | Timeout outcome and fallback |

The event files include earlier capture setup requests as well as the final
captures. Match the displayed request ID rather than relying on line order.
These are local diagnostics, not Grafana evidence. A screenshot alone does not
prove interaction behavior; the capture assertions and browser record describe
what was exercised. Human usefulness evaluation remains separate in the
[evaluation record](../evaluation-record.md).

## Reproduce the UI states

From `P3-work\project\game`, install dependencies if needed with `npm ci`, then:

```powershell
npm run serve
```

Open <http://127.0.0.1:4310>. Ask for a hint from the initial state, resize to a
mobile viewport, or play east, east, south, south and request a terminal hint.
To demonstrate server fallback, stop your own host and restart with one mode:

```powershell
npm run serve -- --mode validation
# Or, after stopping the previous host:
npm run serve -- --mode timeout
```

For unavailable advice, stop your own host after the page has loaded and ask
for a hint without reloading. For loading and stale-state behavior, delay the
API response using browser network throttling, request advice, and reset before
the response arrives. The captures used Playwright response holding rather
than throttling for deterministic timing.

Capture hosts ran locally on ports 4320-4322 and were stopped afterward.
No application behavior was changed for these screenshots.
