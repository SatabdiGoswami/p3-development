# P3 - Reviewed Game with Contextual Hints

A browser-based treasure hunt with contextual move explanations, validated hints,
and deterministic fallback when advice fails. Built with TypeScript, Node.js,
and plain HTML, CSS, and JavaScript.

All hint responses use deterministic local stubs. No live model provider, API
key, cloud account, or external service is required. A response labelled
`source: model` means the local adapter accepted the stub response, not that a
real AI model was contacted.

## Screenshots

The current desktop interface, with a permitted hint and unchanged move budget:

![P3 desktop game with contextual hints](P3-work/project/game/evidence/screenshots/02-desktop-hint.png)

See the [screenshot gallery](P3-work/project/game/evidence/screenshots/README.md)
for the initial board, mobile layout, completed game, validation and timeout
fallback, unavailable advice, loading, and stale-response handling.
Captured on **2026-12-07** from the running local game, not design mockups.
The gallery includes browser-check results and matching local request events.

## Features

- Explore a 3 x 3 board, collect the treasure, and reach the exit within six moves.
- Move using the directional buttons or arrow keys; restart at any time.
- Request hints without changing position, score, or the move budget.
- See permitted moves, contextual explanations, and a goal-oriented recommendation.
- Reject malformed or illegal advice and use a deterministic permitted fallback.
- Keep playing if advice is unavailable; discard outdated advice after a state change.
- Record local hint events with request ID, latency, outcome, and fallback status.

## Requirements

- Node.js **22.23.2 or newer**, as specified in the game package.
- npm and Git.

## Quick start

From PowerShell:

```powershell
git clone --branch feature/p3-project https://github.com/SatabdiGoswami/p3-development.git
Set-Location p3-development\P3-work\project\game
npm ci
npm run serve
```

Open **http://127.0.0.1:4310**. The serve command compiles TypeScript before
starting the local host. Stop it with **Ctrl+C**.

If you already cloned the repository, navigate to
`P3-work\project\game` from its root, install dependencies with `npm ci`, and run
`npm run serve`.

### How to play

1. Use the arrows to move around the central wall.
2. Collect the treasure in the top-right corner.
3. Reach the exit in the bottom-right corner before the move budget runs out.
4. Select **Ask for a hint** to view advice and legal next steps.

A winning route from a new game is **east, east, south, south**. Advice is
display-only: the player must choose and apply each move.

## Build and test

Run these commands from `P3-work\project\game`:

| Command | Purpose |
| --- | --- |
| `npm run build` | Compile TypeScript into the generated output directory. |
| `npm test` | Run the supplied evaluation and instrumentation test files. |
| `npm run test:all` | Run every test file, including the P3 hint-flow tests. |
| `npm run fixtures` | Verify the reference game-rule fixtures. |
| `npm run serve` | Build and start the browser app and API on port 4310. |

Before the initial repository upload, `npm run test:all` passed **41 tests** and
`npm run fixtures` passed **13 fixture checks**. These automated results do not
replace the manual browser checks recorded in the evidence folder.

## Simulate advice failures

Stop any host you started on port 4310 before selecting another mode:

```powershell
npm run serve -- --mode timeout
```

| Mode | Behaviour |
| --- | --- |
| `success` | Return a permitted move from the local stub; this is the default. |
| `validation` | Offer an illegal move to exercise rejection and fallback. |
| `timeout` | Simulate a client that does not respond before the deadline. |
| `malformed` | Return malformed JSON to exercise fallback. |
| `provider-failure` | Simulate a provider error without contacting a provider. |
| `irrelevant` | Return a legal action with an unhelpful explanation. |

The `irrelevant` mode demonstrates that legal advice is not necessarily useful.
The server fallback selects the first permitted move in north, east, south, west
order, or returns a null hint when no action is available.

### Use another port

The npm serve script supplies port 4310. To choose a different port, build and
start the compiled host directly:

```powershell
npm run build
node .\dist\server.js --mode success --port 4311
```

Then open **http://127.0.0.1:4311**. The host binds only to `127.0.0.1`.

### Save local events

From the game directory, with your previous host stopped:

```powershell
npm run build
New-Item -ItemType Directory -Force .\run | Out-Null
node .\dist\server.js --mode timeout --events-file .\run\events.jsonl
```

Hint events are printed to the terminal and appended to the selected file.
These are local diagnostic records, not hosted monitoring evidence.

## Repository layout

| Location | Contents |
| --- | --- |
| [P3-work/project/game](P3-work/project/game) | Runnable game, package scripts, and dependency lockfile. |
| [src](P3-work/project/game/src) | Rules, hint presentation, server adapter, validation, and instrumentation. |
| [browser](P3-work/project/game/browser) | Browser interface, styling, and hint API client. |
| [tests](P3-work/project/game/tests) | Evaluation, hint-flow, browser-module boot, and instrumentation checks. |
| [fixtures](P3-work/project/game/fixtures) | Synthetic board and reference rule cases. |
| [evidence](P3-work/project/game/evidence) | Evaluation, browser checks, review, and assistance records. |
| [P3-work](P3-work) | Existing milestone checklists and project status documents. |
| [p3](p3) | Learner manual, project brief, and starter evidence templates. |

Installed dependencies, compiled output, local run logs, and attempt artifacts
are excluded by the game's [ignore rules](P3-work/project/game/.gitignore).
Use `npm ci` and the build scripts to recreate dependencies and output.

## Architecture

The browser applies player moves through the pure rule evaluator. A hint
request sends the current state to the same-origin `POST /api/hint` endpoint.
The server derives permitted actions, validates the local stub's response, and
returns accepted advice or deterministic fallback. The browser displays the
result without applying a move and checks whether the state changed while the
request was pending.

The local host also provides:

- `GET /healthz` - basic host health.
- `GET /api/boards/reference` - the synthetic reference board.

## Evidence and limitations

- [Project evidence](P3-work/project/game/evidence/evidence.md)
- [Evaluation record](P3-work/project/game/evidence/evaluation-record.md)
- [Browser checks](P3-work/project/game/evidence/browser-checks.md)
- [Review record](P3-work/project/game/evidence/review-record.md)
- [Assistance record](P3-work/project/game/evidence/assistance-record.md)

Existing status documents are historical milestone snapshots and may report
older progress or test counts. Run the commands above for the current automated
results. This repository is a local learning project; live-model quality,
cloud deployment, and production readiness are not established by its tests.
