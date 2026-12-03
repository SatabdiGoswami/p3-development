// Fallback hint strategy when model is unavailable or fails validation.
import type { Board, GameState, MoveAction } from './rules.js';
import { generateHintDisplay } from './hint-display.js';
import { DIRECTION_ORDER } from './rules.js';

export interface FallbackHintInfo {
  strategy: string;
  hint: { direction: string; explanation: string } | null;
  movesAvailable: number;
  reason: string;
}

// Provide contextual fallback hint based on game state
// Strategy: Show all allowed moves and recommend the best one
export function generateFallbackHint(board: Board, state: GameState): FallbackHintInfo {
  const display = generateHintDisplay(board, state);

  if (display.allowedMoves.length === 0) {
    return {
      strategy: 'no-moves-available',
      hint: null,
      movesAvailable: 0,
      reason: 'Game is over; no valid moves available.',
    };
  }

  // Get the first allowed move (deterministic fallback)
  const firstMove = display.allowedMoves[0];
  
  return {
    strategy: 'allowed-moves-fallback',
    hint: {
      direction: firstMove.direction,
      explanation: `Fallback: ${firstMove.details || 'Valid move available'}`,
    },
    movesAvailable: display.allowedMoves.length,
    reason: `Showing fallback hint. Available moves: ${display.allowedMoves.map(m => m.direction).join(', ')}`,
  };
}

// Format a human-readable list of allowed moves
export function formatAllowedMoves(board: Board, state: GameState): string {
  const display = generateHintDisplay(board, state);
  
  if (display.allowedMoves.length === 0) {
    return 'No valid moves available.';
  }

  const moveList = display.allowedMoves
    .map(m => `${m.direction} (${m.details})`)
    .join(', ');
  
  return `Allowed moves: ${moveList}`;
}
