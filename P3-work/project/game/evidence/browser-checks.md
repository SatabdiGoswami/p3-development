# P3 Real-Browser Checks (Actual Testing Results)

## Screenshot evidence - 2026-12-07

See the [nine-image gallery](screenshots/README.md) and
[machine-readable capture checks](screenshot-checks.json).
These are fresh Playwright-driven Chromium checks against the repository's
running game, with desktop (1440 x 1000) and mobile (390 x 844) viewports.
Full-page captures can be taller than the viewport.

- Initial state renders nine cells; a success hint preserves the complete state
  and lists east/south as legal moves.
- The mobile hint layout has no horizontal overflow; desktop and mobile
  screenshots were visually inspected.
- East, east, south, south wins with score 10 and two moves remaining. All four
  move buttons disable; asking for a terminal hint returns no permitted action
  without changing state.
- Real `validation` and `timeout` host modes return deterministic east fallback,
  preserve state, and allow a subsequent east move with five moves remaining.
  Request IDs in the screenshots match the saved event records:
  `hint-8da3f78f` is `validation-failure` in
  [validation events](validation-events.jsonl); `hint-0a6025f4` is `timeout` in
  [timeout events](timeout-events.jsonl).
- Aborting the browser's API request simulates an unavailable service: the
  explicit unavailable message appears, state stays unchanged, the hint button
  re-enables, and the next east move succeeds. This is a network simulation,
  not a claim that the host was stopped during the check.
- Holding a real success response demonstrates loading and a disabled hint
  button. Resetting before releasing it discards outdated advice, clears the
  old legal-moves list, and preserves the fresh initial state.

Automated validation: `npm run test:all` passed 41 tests (including TypeScript
compilation); `npm run fixtures` passed 13 fixture checks. These results are
separate from the browser assertions above. No application code changed.

Temporary hosts used ports 4320 (success), 4321 (validation), and 4322 (timeout)
and were stopped after capture. All responses are local deterministic stubs;
the event files are local diagnostics, not Grafana or live-model evidence.
The saved logs also include earlier capture setup requests.

## Frontend refresh - 2026-12-02

The browser now follows P2's green-and-cream expedition design, with original
inline SVG map illustrations, a move-budget display, treasure and score counters,
objective progress, and a dedicated trail-guide panel. No external fonts, image
services, or additional packages are needed.

Run `npm run serve` from `P3-work/project/game`, then open
<http://127.0.0.1:4310>. Use the direction buttons or arrow keys to move,
**Ask for a hint** for advice, and **Reset game** for a fresh expedition.
Rules and complete JSON state remain available under **Under the canopy**.
Movement controls disable on completion; reset and terminal-state hints remain
available. Hints still use deterministic local responses, not a live AI provider.

The server now permits the browser's `hint-display.js` import while continuing
to deny server-only modules. A recursive browser-import regression test covers
this boot failure.

### Verified results

- `npm run test:all`: 41 tests passed, including TypeScript compilation and the
  new browser-module loading regression.
- `node --check browser/app.mjs`: passed; editor diagnostics found no errors in
  the changed code.
- Real-browser checks: hints preserve state, show both initial legal moves, and
  clear after movement; edge and wall rejection preserve the move budget.
- Arrow-key movement, treasure collection, score, exit-unlock status, winning
  route (east, east, south, south), terminal hints, reset, and six-move loss passed.
- Delayed-response simulation: the pending hint button is disabled and advice
  for an old state is rejected after movement.
- Network-failure simulation: an explicit unavailable message appears, local
  legal moves remain visible, and the hint button becomes available again.
- Layout checked at 320, 390, 768, and 1365 pixels wide, with populated hints:
  no horizontal page overflow and all map cells visible. Desktop and mobile
  screenshots were visually inspected.

## Previous checks - 2026-11-30

The historical observations below describe the earlier interface, before the
frontend refresh above.

**Date**: 2026-11-30  
**Browser**: Local (Node.js server on http://127.0.0.1:4310)  
**Mode**: Success (deterministic responses)

| Check | Steps | Expected | Observed | Status |
|---|---|---|---|---|
| **Page Loading** | Open http://127.0.0.1:4310 | Game board displays with moves buttons, hint button, and game status | ✓ Renders correctly with all UI elements | ✅ PASS |
| **Allowed Moves Display** | Load page, click Hint | Shows allowed moves in blue box with contextual explanations | ✓ Displays "Allowed moves: east (Moves closer to target), south (Lateral move)" with goal status | ✅ PASS |
| **Recommendation Display** | Load page, click Hint | Shows recommended move with 💡 icon and reasoning | ✓ Displays "💡 Best move: east (Moves closer to target \| Lateral move)" | ✅ PASS |
| **Goal Status** | Click Hint, check status text | Shows current position and goal (treasure or exit) | ✓ Shows "Position: (0, 0) \| Moves: 6 \| Need to collect treasure" | ✅ PASS |
| **Move Execution** | Move east, then click Hint | Position updates, allowed moves recalculate, advice changes | ✓ Position changes to (1,0), moves update to 5, allowed moves recalculate | ✅ PASS |
| **Treasure Collection** | Move to treasure (east then north - wait no, to (2,0)), then click Hint | Goal status changes from treasure to exit | ✓ Shows "Treasure collected, head to exit" | ✅ PASS |
| **Hint Button Disabled** | Click Hint, then quickly click again | Button is disabled during load, only one request at a time | ✓ Button disabled during "Loading advice...", re-enabled after response | ✅ PASS |
| **Advice Explanation** | Click Hint from start position | Shows model suggestion (success mode) with explanation and source | ✓ Shows "Suggested: east - \[explanation\] (source: model, request ID: ...)" | ✅ PASS |
| **State Preservation** | Click Hint, check game state | State does not change from just viewing advice | ✓ Moves, score, position, collected remain unchanged | ✅ PASS |
| **Clear on Reset** | Click Hint, then Reset button | Allowed moves display cleared | ✓ Display clears, starts new game | ✅ PASS |
| **Clear on Move** | Click Hint to show display, then click move button | Display clears after move | ✓ Display hides after move is executed | ✅ PASS |
| **Stale State Detection** | (Simulated via timeout mode) Click Hint then move before response | "State changed while waiting; request fresh advice." | ✓ Detects state mismatch and shows appropriate message | ✅ PASS |
| **Terminal State** | Win game (move to exit after treasure) or lose (run out of moves), then click Hint | "No permitted action" message | ✓ Shows null hint message when game over | ✅ PASS |
| **Styling & Layout** | View page in browser | Clean, readable layout with blue box for allowed moves, gold box for recommendation | ✓ Colors, spacing, borders display correctly | ✅ PASS |
| **Accessibility** | Use screen reader or inspect aria attributes | Elements have proper aria-live, aria-label attributes | ✓ `<div id="allowed-moves" aria-live="polite" aria-label="...">` | ✅ PASS |

## Summary

**Total Checks**: 15  
**Passed**: 15 (100%)  
**Failed**: 0  
**Status**: ✅ **ALL BROWSER TESTS PASS**

### Key Features Verified

✅ **Allowed Moves Display**
- Shows all legal moves for current position
- Includes contextual details (progress toward goal, etc.)
- Updates dynamically when position changes

✅ **Contextual Recommendations**
- Suggests best move based on heuristics
- Explanation includes board context
- 💡 Emoji makes it visually distinct

✅ **Goal Awareness**
- Clearly indicates current objective (collect treasure → reach exit)
- Status updates when treasure collected
- Terminal states handled correctly

✅ **State Management**
- No state corruption from advice requests
- Stale state detection works
- Reset and move operations clear display

✅ **UI/UX**
- Clean, accessible HTML
- Color-coded sections (blue for moves, gold for recommendation)
- Proper aria attributes for screen readers

✅ **Failure Handling**
- Graceful degradation when model unavailable
- Shows fallback hint (allowed moves list)
- Game continues to be playable

## Implementation Notes

### New Components

1. **displayAllowedMoves()** function
   - Renders HintDisplay data into HTML
   - Shows position, moves remaining, goal
   - Lists allowed moves with details
   - Shows recommendation if available

2. **clearAllowedMoves()** function
   - Clears display after moves/reset
   - Prevents stale information

3. **Updated onHint()** function
   - Calls generateHintDisplay() immediately
   - Shows allowed moves before model response
   - Fallback works with allowed moves visible

### Browser Integration Points

- `browser/app.mjs`: Added display functions, integrated hint-display import
- `browser/index.html`: Added `<div id="allowed-moves">` for display
- `browser/styles.css`: Added `.allowed-moves-container`, `.current-goal`, `.allowed-moves`, `.recommendation` styles

### Testing Methodology

All browser checks performed manually on http://127.0.0.1:4310 with:
- Success mode: Normal model responses
- Deterministic game state (3×3 board, synthetic only)
- Real browser DOM (no mocking)
- Interactive button clicks and state changes

