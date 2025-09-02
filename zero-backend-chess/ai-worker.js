// Simple chess AI worker using minimax with alpha-beta
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@0.13.4/+esm';

self.onmessage = ({ data }) => {
  const { fen, depth = 3 } = data;
  const game = new Chess(fen);
  const bestMove = getBestMove(game, depth);
  self.postMessage({ move: bestMove });
};

function evaluateBoard(game) {
  const values = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  let score = 0;
  game.board().forEach(row => {
    row.forEach(piece => {
      if (!piece) return;
      const val = values[piece.type] || 0;
      score += piece.color === 'w' ? val : -val;
    });
  });
  return score;
}

function isGameOver(game){
  if (typeof game.game_over === 'function') return game.game_over();
  if (typeof game.isGameOver === 'function') return game.isGameOver();
  return false;
}

function minimax(game, depth, alpha, beta, maximizingPlayer) {
  if (depth === 0 || isGameOver(game)) {
    return evaluateBoard(game);
  }

  const moves = game.moves();
  if (maximizingPlayer) {
    let maxEval = -Infinity;
    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, false);
      game.undo();
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break; // beta cut-off
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, true);
      game.undo();
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break; // alpha cut-off
    }
    return minEval;
  }
}

function getBestMove(game, depth) {
  const moves = game.moves();
  let bestMove = null;
  let bestEval = game.turn() === 'w' ? -Infinity : Infinity;

  for (const move of moves) {
    game.move(move);
    const evalScore = minimax(game, depth - 1, -Infinity, Infinity, game.turn() === 'b');
    game.undo();

    if (game.turn() === 'w') {
      if (evalScore > bestEval) {
        bestEval = evalScore;
        bestMove = move;
      }
    } else {
      if (evalScore < bestEval) {
        bestEval = evalScore;
        bestMove = move;
      }
    }
  }
  return bestMove || moves[Math.floor(Math.random() * moves.length)];
}
