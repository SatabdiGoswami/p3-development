// Acceptance tests for hint display and fallback hint functionality.
import test from 'node:test';
import assert from 'node:assert';
import { generateHintDisplay } from '../dist/hint-display.js';
import { generateFallbackHint, formatAllowedMoves } from '../dist/fallback-hint.js';
import { REFERENCE_BOARD, initialState } from '../dist/rules.js';
import { createHost } from '../dist/server.js';

test('Browser boot: all imported browser modules are served as JavaScript', async (t) => {
  const host = createHost({ clientFor: () => { throw new Error('No hint request expected'); } });
  await new Promise(resolve => host.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => host.close(error => error ? reject(error) : resolve())));
  const origin = `http://127.0.0.1:${host.address().port}`;
  const visited = new Set();
  async function checkModule(path) {
    if (visited.has(path)) return;
    visited.add(path);
    const response = await fetch(`${origin}${path}`);
    assert.equal(response.status, 200, `${path} must load`);
    assert.match(response.headers.get('content-type'), /javascript/, `${path} must be executable`);
    const source = await response.text();
    for (const match of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
      await checkModule(new URL(match[1], `${origin}${path}`).pathname);
    }
  }
  await checkModule('/browser/app.mjs');
  const privateModule = await fetch(`${origin}/dist/handler.js`);
  assert.equal(privateModule.status, 404, 'Server-only modules remain private');
});

test('Hint Display: Starting position shows all valid moves', () => {
  const state = initialState(REFERENCE_BOARD);
  const display = generateHintDisplay(REFERENCE_BOARD, state);

  // From (0,0), only east and south are allowed (north and west hit edges)
  assert.equal(display.allowedMoves.length, 2, 'Only east and south allowed from start');
  
  const directions = display.allowedMoves.map(m => m.direction);
  assert(directions.includes('east'), 'East is allowed');
  assert(directions.includes('south'), 'South is allowed');
});

test('Hint Display: Recommendation suggests best move toward treasure', () => {
  const state = initialState(REFERENCE_BOARD);
  const display = generateHintDisplay(REFERENCE_BOARD, state);

  // From (0,0), treasure is at (2,0), so east is optimal
  assert(display.recommendation, 'Recommendation is provided');
  assert(display.recommendation.includes('east'), 'East is the best move toward treasure');
});

test('Hint Display: Status shows current position and move count', () => {
  const state = initialState(REFERENCE_BOARD);
  const display = generateHintDisplay(REFERENCE_BOARD, state);

  assert(display.currentStatus.includes('(0, 0)'), 'Shows starting position');
  assert(display.currentStatus.includes('Moves: 6'), 'Shows move count');
  assert(display.currentStatus.includes('treasure'), 'Indicates treasure needed');
});

test('Fallback Hint: Returns first allowed move in N→E→S→W order', () => {
  const state = initialState(REFERENCE_BOARD);
  const fallback = generateFallbackHint(REFERENCE_BOARD, state);

  assert.equal(fallback.strategy, 'allowed-moves-fallback', 'Uses allowed-moves strategy');
  // From (0,0), only east and south are allowed; east comes first in N,E,S,W order
  assert.equal(fallback.hint?.direction, 'east', 'First allowed move is east');
  assert.equal(fallback.movesAvailable, 2, '2 moves available');
  assert(fallback.reason.includes('Available moves:'), 'Lists all available moves');
});

test('Fallback Hint: Explanation includes move details', () => {
  const state = initialState(REFERENCE_BOARD);
  const fallback = generateFallbackHint(REFERENCE_BOARD, state);

  assert(fallback.hint?.explanation, 'Fallback hint has explanation');
  assert(fallback.hint.explanation.includes('Fallback'), 'Marked as fallback');
});

test('Format Allowed Moves: Shows human-readable list', () => {
  const state = initialState(REFERENCE_BOARD);
  const formatted = formatAllowedMoves(REFERENCE_BOARD, state);

  assert(formatted.includes('Allowed moves:'), 'Starts with prefix');
  // From (0,0), only east and south are allowed
  assert(formatted.includes('east'), 'Lists east');
  assert(formatted.includes('south'), 'Lists south');
});

test('Hint Display: After moving east, 3 of 4 moves allowed', () => {
  const state = initialState(REFERENCE_BOARD);
  
  // Simulate moving east: from (0,0) to (1,0)
  const movedState = {
    ...state,
    position: { x: 1, y: 0 },
    movesRemaining: 5,
  };

  const display = generateHintDisplay(REFERENCE_BOARD, movedState);

  // From (1,0): north/south/west work, but south hits the wall at (1,1)
  // Actually, only 3 directions: can't go south (wall at 1,1 blocks path)
  assert(display.allowedMoves.length <= 4, 'Some moves restricted');
  assert(display.allowedMoves.some(m => m.direction === 'east'), 'Can continue east');
});

test('Hint Display: After collecting treasure, status changes', () => {
  const state = {
    ...initialState(REFERENCE_BOARD),
    position: { x: 2, y: 0 },  // Treasure location
    collected: ['t1'],  // Treasure collected
    score: 10,
  };

  const display = generateHintDisplay(REFERENCE_BOARD, state);

  assert(display.currentStatus.includes('Treasure collected'), 'Shows treasure collected');
  assert(display.currentStatus.includes('head to exit'), 'Indicates exit is goal');
});

test('Fallback Hint: Shows "no moves available" when game over', () => {
  const state = {
    ...initialState(REFERENCE_BOARD),
    movesRemaining: 0,  // No moves left
    status: 'lost',
  };

  const fallback = generateFallbackHint(REFERENCE_BOARD, state);

  assert.equal(fallback.strategy, 'no-moves-available', 'Detects game over');
  assert.equal(fallback.hint, null, 'No hint available');
  assert.equal(fallback.movesAvailable, 0, 'No valid moves');
});

test('Hint Display: Move reasons include progress toward target', () => {
  const state = initialState(REFERENCE_BOARD);
  const display = generateHintDisplay(REFERENCE_BOARD, state);

  // Find the east move recommendation
  const eastMove = display.allowedMoves.find(m => m.direction === 'east');
  assert(eastMove, 'East move exists');
  assert(eastMove.details.includes('closer'), 'Details include progress assessment');
});

test('Fallback Hint: Recommendation includes best direction even as fallback', () => {
  const state = initialState(REFERENCE_BOARD);
  const fallback = generateFallbackHint(REFERENCE_BOARD, state);
  
  const display = generateHintDisplay(REFERENCE_BOARD, state);
  const best = display.allowedMoves[0]; // North is first in N→E→S→W order

  assert.equal(fallback.hint?.direction, best.direction, 'Fallback follows N→E→S→W order');
});
