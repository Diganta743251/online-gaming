const FILES = ['a','b','c','d','e','f','g','h'];

export function renderBoard(boardEl, game) {
  boardEl.innerHTML = '';
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sqEl = document.createElement('div');
      sqEl.className = 'square ' + ((r + f) % 2 ? 'dark' : 'light');
      sqEl.dataset.square = FILES[f] + (8 - r);
      boardEl.appendChild(sqEl);
    }
  }
  fillPieces(boardEl, game);
}

function fillPieces(boardEl, game) {
  game.board().forEach((row, r) => {
    row.forEach((piece, f) => {
      if (!piece) return;
      boardEl.children[r * 8 + f].textContent = unicode(piece);
    });
  });
}

function unicode({ type, color }) {
  const white = { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' };
  const black = { p: '♟︎', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
  return (color === 'w' ? white : black)[type];
}

export function bindEvents(boardEl, game, getPlayerColor, onMove = () => {}) {
  let from = null;

  const clearHighlights = () => {
    boardEl.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    boardEl.querySelectorAll('.legal').forEach(el => el.classList.remove('legal'));
  };

  boardEl.addEventListener('click', e => {
    const sq = e.target.dataset.square;
    if (!sq) return;

    // Second click: attempt the move
    if (from) {
      const move = game.move({ from, to: sq });
      clearHighlights();
      if (move) {
        renderBoard(boardEl, game);
        onMove(move);
      }
      from = null;
      return;
    }

    // First click: ensure it's human's turn and piece belongs to human
    const piece = game.get(sq);
    const human = getPlayerColor();
    if (!piece || piece.color !== human || game.turn() !== human) return;

    from = sq;
    clearHighlights();
    boardEl.querySelector(`[data-square="${sq}"]`)?.classList.add('selected');

    const moves = game.moves({ square: sq, verbose: true });
    moves.forEach(m => {
      boardEl.querySelector(`[data-square="${m.to}"]`)?.classList.add('legal');
    });
  });
}
