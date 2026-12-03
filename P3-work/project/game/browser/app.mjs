// Supplied browser hint flow. Moves are applied locally by the rule evaluator; advice is display data.
import { evaluate, initialState, REFERENCE_BOARD } from '/dist/rules.js';
import { generateHintDisplay } from '/dist/hint-display.js';
import { askForHint } from './client.mjs';

const board = REFERENCE_BOARD;
let state = initialState(board);
let stateVersion = 0; // changes whenever the player's state changes (accepted move or reset)

const $ = (selector) => document.querySelector(selector);
const hintButton = $('#hint');

const icons = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16"/>',
  leaf: '<path d="M20 3C10 2 3 6 4 13c1 6 10 8 14 1 2-4 2-8 2-11ZM3 21 15 9"/>',
  footprints: '<ellipse cx="8" cy="7" rx="3" ry="5" transform="rotate(-20 8 7)"/><path d="m7 15 3-1 1 4-3 1"/><ellipse cx="17" cy="13" rx="3" ry="5" transform="rotate(20 17 13)"/><path d="m15 20 3 1"/>',
  north: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  east: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  south: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
  west: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  sparkles: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5ZM20 2v4m-2-2h4"/>',
  reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
};

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
}

for (const element of document.querySelectorAll('[data-icon]')) {
  element.innerHTML = icon(element.dataset.icon);
}

const tileArt = {
  P: '<ellipse cx="50" cy="82" rx="23" ry="7" fill="#9ba77a" opacity=".35"/><path d="m38 62-4 19h12l5-16 4 16h12l-7-22" fill="#3c5445"/><rect x="28" y="44" width="17" height="25" rx="6" fill="#897d4b"/><path d="M38 43h23l7 22-33 1Z" fill="#bd7253"/><path d="m37 50-8 12m34-12 9 11" stroke="#d49d73" stroke-width="8" stroke-linecap="round"/><rect x="40" y="27" width="21" height="22" rx="9" fill="#e1b78a"/><path d="M37 24q14-21 27 1l2 8H34Z" fill="#bd9b59"/><path d="M35 28h30v6H35" fill="#6b704a"/><ellipse cx="49" cy="34" rx="23" ry="5" fill="#d2b776"/><circle cx="56" cy="40" r="1.5" fill="#3b4937"/><path d="m72 54 3 28" stroke="#7e6b44" stroke-width="3" stroke-linecap="round"/>',
  T: '<ellipse cx="50" cy="78" rx="30" ry="7" fill="#a5a66f" opacity=".3"/><path d="M24 43q2-19 25-19t27 19v28H24Z" fill="#a77736" stroke="#796132" stroke-width="2"/><path d="M24 44h52v27H24Z" fill="#c69a43"/><path d="M32 29v42m34-41v41" stroke="#e9ce76" stroke-width="6"/><path d="M24 47h52" stroke="#796132" stroke-width="3"/><rect x="44" y="43" width="12" height="15" rx="2" fill="#f3dc8a"/><circle cx="50" cy="49" r="2" fill="#856632"/><path d="m50 49 1 5h-2Z" fill="#856632"/><path d="M18 22v10m-5-5h10M78 14v12m-6-6h12" stroke="#c09e42" stroke-width="2" stroke-linecap="round"/>',
  '#': '<ellipse cx="50" cy="80" rx="35" ry="7" fill="#8a9b78" opacity=".25"/><path d="m16 56 10-17 26-4 17 14 14 12-4 17H16Z" fill="#899881"/><path d="m27 39 5-18 25-4 17 16-5 16-17-14Z" fill="#a4af96"/><path d="m32 21 17 6 8-10m-8 10 3 8m17 14-10 14 20 15M16 56l24-4 19 11-4 15" fill="none" stroke="#718269" stroke-width="2"/><path d="m24 37 10-5 8 4-6 7Zm30 28 12-6 10 7-8 6Z" fill="#718e59"/><path d="m15 75-4-10m5 7 6-9m51-32 4-12m-3 8-6-7" stroke="#638251" stroke-width="2" stroke-linecap="round"/>',
  E: '<ellipse cx="50" cy="81" rx="31" ry="6" fill="#8c9f72" opacity=".3"/><path d="M24 78V40a26 26 0 0 1 52 0v38H64V40a14 14 0 0 0-28 0v38Z" fill="#9aaa88" stroke="#788c6b" stroke-width="2"/><path d="M36 78V42a14 14 0 0 1 28 0v36Z" fill="#536f51"/><path d="M43 40v38m14-38v38M36 55h28" stroke="#a9ba8a" stroke-width="2"/><path d="M23 51h13m28 0h13M25 67h11m28 0h12M31 22l9 8m20 0 9-8M50 14v12" stroke="#788c6b" stroke-width="2"/><path d="m24 36-8 8 6 8-7 11m60-32 9 8-6 9 7 11" fill="none" stroke="#63824e" stroke-width="3"/><circle cx="52" cy="61" r="3" fill="#ddc478"/>',
  '.': '<path d="m23 72-3-7m5 7 4-6m41-40 1-7m2 8 5-5" stroke="#a6b88c" stroke-width="2" stroke-linecap="round"/><ellipse cx="59" cy="68" rx="5" ry="2.5" fill="#ccd3b4"/><ellipse cx="39" cy="37" rx="3" ry="2" fill="#d6dabc"/>',
};
const cellNames = { P: 'Explorer', T: 'Treasure t1', '#': 'Stone wall', E: 'Exit gate', '.': 'Open path' };
const cellClasses = { P: 'player', T: 'treasure', '#': 'wall', E: 'exit', '.': 'path' };

function cellLabel(x, y) {
  if (state.position.x === x && state.position.y === y) return 'P';
  if (board.walls.some((w) => w.x === x && w.y === y)) return '#';
  const treasure = board.treasures.find((t) => t.x === x && t.y === y);
  if (treasure && !state.collected.includes(treasure.id)) return 'T';
  if (board.exit.x === x && board.exit.y === y) return 'E';
  return '.';
}

function displayAllowedMoves(hintDisplay) {
  if (!hintDisplay || !hintDisplay.allowedMoves) return;
  
  const movesList = hintDisplay.allowedMoves
    .map(m => `<li><strong>${m.direction}</strong>${m.details || 'Open path. A legal next step.'}</li>`)
    .join('');
  
  const html = `
    <div class="allowed-moves-container">
      <p class="current-goal">${hintDisplay.currentStatus}</p>
      <ul class="allowed-moves" aria-label="Legal next steps">${movesList}</ul>
      ${hintDisplay.recommendation ? `<p class="recommendation">${hintDisplay.recommendation}</p>` : ''}
    </div>
  `;
  
  $('#allowed-moves').innerHTML = html;
}

function clearAllowedMoves() {
  $('#allowed-moves').innerHTML = '';
}

function render(message) {
  const rows = [];
  for (let y = 0; y < board.height; y += 1) {
    const cells = [];
    for (let x = 0; x < board.width; x += 1) {
      const label = cellLabel(x, y);
      const location = `${cellNames[label]}, column ${x + 1}, row ${y + 1}`;
      cells.push(`<td class="cell-${cellClasses[label]}"><span class="sr-only">${location}</span><span class="cell-mark" aria-hidden="true">${label === '.' ? '' : label === '#' ? '' : label}</span><svg class="tile-art" viewBox="0 0 100 100" aria-hidden="true">${tileArt[label]}</svg></td>`);
    }
    rows.push(`<tr>${cells.join('')}</tr>`);
  }
  $('#board').innerHTML = rows.join('');
  $('#state').textContent = JSON.stringify(state, null, 2);
  const collected = board.treasures.every(t => state.collected.includes(t.id));
  const playing = state.status === 'playing';
  $('#objective').textContent = state.status === 'won' ? 'A treasure well earned.' : state.status === 'lost' ? 'Every trail teaches you.' : collected ? 'Now, find your way out.' : 'First, find the treasure.';
  $('#status').textContent = `Status: ${state.status} | moves remaining: ${state.movesRemaining} | score: ${state.score}`;
  $('#moves-count').textContent = state.movesRemaining;
  $('#score-count').textContent = state.score;
  $('#treasure-count').textContent = state.collected.length;
  $('#move-pips').innerHTML = Array.from({ length: board.initialMoves }, (_, i) =>
    `<i class="${i >= state.movesRemaining ? 'spent' : state.movesRemaining === 1 ? 'last-move' : ''}"></i>`).join('');
  $('.board-stage').dataset.phase = state.status;
  $('#map-caption').textContent = state.status === 'won' ? 'Treasure found. Adventure complete!' : state.status === 'lost' ? 'Out of moves. A new trail awaits.' : collected ? 'Treasure secured. Head to the gate.' : 'Find the treasure, then the gate';
  $('#treasure-step').classList.toggle('done', collected);
  $('#treasure-step .step-status').textContent = collected ? 'COLLECTED' : 'TO FIND';
  $('#exit-step').classList.toggle('done', state.status === 'won');
  $('#exit-step .step-status').textContent = state.status === 'won' ? 'REACHED' : collected ? 'OPEN' : 'LOCKED';
  for (const button of document.querySelectorAll('[data-move]')) button.disabled = !playing;
  if (message !== undefined) $('#message').textContent = message;
}

function showAdvice(text) {
  $('#advice').textContent = text;
  $('#guide-intro').hidden = text.length > 0;
}

// Only the player's move action invokes the rule evaluator to update state.
function move(direction) {
  const result = evaluate(board, state, { type: 'move', direction });
  if (result.accepted) {
    state = result.state;
    stateVersion += 1;
  }
  render(result.accepted ? `Moved ${direction}.` : `Rejected (${result.reason}); state unchanged.`);
  showAdvice('');
  clearAllowedMoves();
}

function reset() {
  state = initialState(board); // restart is a fresh initial state, never a mutated completed one
  stateVersion += 1;
  render('New game.');
  showAdvice('');
  clearAllowedMoves();
}

// Optional lab controls (W3.09 scenario and wait) are sent only when the page provides them.
function controls() {
  const scenario = $('#scenario');
  const wait = $('#wait');
  return scenario && wait ? { scenario: scenario.value, waitMs: Number(wait.value) } : undefined;
}

async function onHint() {
  const version = stateVersion;           // saved before the request
  const snapshot = structuredClone(state); // copy at request time
  hintButton.disabled = true;
  $('#hint-label').textContent = 'Finding your way...';
  $('#allowed-moves').setAttribute('aria-busy', 'true');
  showAdvice('Loading advice...');
  
  // Always show allowed moves, even before model request
  const hintDisplay = generateHintDisplay(board, snapshot);
  displayAllowedMoves(hintDisplay);
  
  try {
    const envelope = await askForHint({ boardId: board.id, state: snapshot, stateVersion: version, control: controls() });
    if (version !== stateVersion) {
      showAdvice('State changed while waiting; request fresh advice.');
      return;
    }
    if (envelope.hint === null) {
      showAdvice(`No permitted action. (source: ${envelope.source}, request ID: ${envelope.requestId})`);
    } else {
      showAdvice(`Suggested: ${envelope.hint.action.direction} - ${envelope.hint.explanation} (source: ${envelope.source}, request ID: ${envelope.requestId})`);
    }
  } catch {
    showAdvice('Advice unavailable; keep playing.');
  } finally {
    hintButton.disabled = false; // re-enabled on either path
    $('#hint-label').textContent = 'Ask for a hint';
    $('#allowed-moves').setAttribute('aria-busy', 'false');
  }
}

for (const button of document.querySelectorAll('[data-move]')) {
  button.addEventListener('click', () => move(button.dataset.move));
}
$('#reset').addEventListener('click', reset);
hintButton.addEventListener('click', onHint);
document.addEventListener('keydown', (event) => {
  const directions = { ArrowUp: 'north', ArrowRight: 'east', ArrowDown: 'south', ArrowLeft: 'west' };
  if (!Object.hasOwn(directions, event.key) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest('input, textarea, select, summary'))) return;
  event.preventDefault();
  if (!event.repeat && state.status === 'playing') move(directions[event.key]);
});
render('Use the arrows to explore the garden.');
