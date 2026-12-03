// Display hint information: allowed moves, reasons, and contextual help.
import type { Board, Direction, GameState, MoveAction, MoveResult } from './rules.js';
import { evaluate, DIRECTION_ORDER } from './rules.js';

export interface AllowedMove {
  direction: Direction;
  reason: string;
  details: string;
}

export interface HintDisplay {
  allowedMoves: AllowedMove[];
  currentStatus: string;
  recommendation?: string;
}

// Explanation for why a specific move is allowed/recommended
function explainMove(board: Board, state: GameState, direction: Direction): AllowedMove | null {
  const result = evaluate(board, state, { type: 'move', direction });
  
  if (!result.accepted) {
    return null;
  }

  // Build detailed explanation based on game state changes
  const newState = result.state;
  const details: string[] = [];

  // Check if treasure is collected
  if (newState.collected.length > state.collected.length) {
    details.push('Collects treasure (t1)');
  }

  // Check if treasure was required but not yet collected
  if (state.collected.length === 0 && newState.position.x === board.treasures[0].x && newState.position.y === board.treasures[0].y) {
    details.push('Reaches treasure location');
  }

  // Check if at exit (but need treasure first)
  if (newState.position.x === board.exit.x && newState.position.y === board.exit.y) {
    if (newState.collected.length > 0) {
      details.push('Reaches exit (treasure collected)');
    } else {
      details.push('Reaches exit (need treasure first)');
    }
  }

  // Check if move saves moves
  if (newState.movesRemaining > state.movesRemaining) {
    details.push('Increases moves remaining');
  }

  // Check move efficiency (heuristic)
  const treasurePos = board.treasures[0];
  const exitPos = board.exit;
  const targetPos = state.collected.length === 0 ? treasurePos : exitPos;
  
  const newDist = Math.abs(newState.position.x - targetPos.x) + Math.abs(newState.position.y - targetPos.y);
  const oldDist = Math.abs(state.position.x - targetPos.x) + Math.abs(state.position.y - targetPos.y);
  
  if (newDist < oldDist) {
    details.push('Moves closer to target');
  } else if (newDist === oldDist) {
    details.push('Lateral move (no progress)');
  }

  const reason = details.length > 0 ? details.join(', ') : 'Valid move';

  return {
    direction,
    reason: `${direction.charAt(0).toUpperCase() + direction.slice(1)}: ${reason}`,
    details: details.join(' | '),
  };
}

// Generate the complete hint display for current game state
export function generateHintDisplay(board: Board, state: GameState): HintDisplay {
  const allowed: AllowedMove[] = [];

  for (const direction of DIRECTION_ORDER) {
    const move = explainMove(board, state, direction);
    if (move) {
      allowed.push(move);
    }
  }

  // Build status message
  let currentStatus = `Position: (${state.position.x}, ${state.position.y}) | `;
  currentStatus += `Moves: ${state.movesRemaining} | `;
  currentStatus += `Score: ${state.score}`;

  if (state.collected.length === 0) {
    currentStatus += ' | Need to collect treasure';
  } else {
    currentStatus += ' | Treasure collected, head to exit';
  }

  // Build recommendation
  let recommendation: string | undefined;
  if (allowed.length === 0) {
    recommendation = 'No valid moves available. Game over.';
  } else if (allowed.length === 1) {
    recommendation = `Only one move available: ${allowed[0].direction}`;
  } else {
    // Find the move that gets closest to target
    const targetPos = state.collected.length === 0 
      ? board.treasures[0] 
      : board.exit;
    
    const best = allowed.reduce((prev, curr) => {
      const currResult = evaluate(board, state, { type: 'move', direction: curr.direction });
      const prevResult = evaluate(board, state, { type: 'move', direction: prev.direction });
      
      if (!currResult.accepted || !prevResult.accepted) return prev;
      
      const currDist = Math.abs(currResult.state.position.x - targetPos.x) + 
                       Math.abs(currResult.state.position.y - targetPos.y);
      const prevDist = Math.abs(prevResult.state.position.x - targetPos.x) + 
                       Math.abs(prevResult.state.position.y - targetPos.y);
      
      return currDist < prevDist ? curr : prev;
    });

    recommendation = `Best move: ${best.direction} (${best.details})`;
  }

  return {
    allowedMoves: allowed,
    currentStatus,
    recommendation,
  };
}
