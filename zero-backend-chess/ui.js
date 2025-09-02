// @ts-nocheck
// @ts-nocheck
export * from './ui2.js';
/*


boardEl, game) {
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

{ type, color }) {
  const white = { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' };
  const black = { p: '♟︎', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
  return (color === 'w' ? white : black)[type];
}

boardEl, game, onMove = () => {}) {
  let from = null;

  const clearHighlights = () => {
    boardEl.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    boardEl.querySelectorAll('.legal').forEach(el => el.classList.remove('legal'));
  };

  boardEl.addEventListener('click', e => {
    const sq = e.target.dataset.square;
    if (!sq) return;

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

    const piece = game.get(sq);
    if (!piece || piece.color !== game.turn()) return;

    from = sq;
    clearHighlights();
    boardEl.querySelector(`[data-square="${sq}"]`)?.classList.add('selected');

    game.moves({ square: sq, verbose: true }).forEach(m => {
      boardEl.querySelector(`[data-square="${m.to}"]`)?.classList.add('legal');
    });
  });
}


boardEl, game) {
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

{ type, color }) {
  const white = { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' };
  const black = { p: '♟︎', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
  return (color === 'w' ? white : black)[type];
}

boardEl, game, onMove = () => {}) {
  let from = null;

  const clearHighlights = () => {
    boardEl.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    boardEl.querySelectorAll('.legal').forEach(el => el.classList.remove('legal'));
  };

  boardEl.addEventListener('click', e => {
    const sq = e.target.dataset.square;
    if (!sq) return;

    // Second click: try move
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

    // First click: select a piece of current player
    const piece = game.get(sq);
    if (!piece || piece.color !== game.turn()) return;

    from = sq;
    clearHighlights();
    boardEl.querySelector(`[data-square="${sq}"]`)?.classList.add('selected');

    const moves = game.moves({ square: sq, verbose: true });
    moves.forEach(m => {
      boardEl.querySelector(`[data-square="${m.to}"]`)?.classList.add('legal');
    });
  });
}
boardEl, game) {
  boardEl.innerHTML = '';
  const fen = game.fen().split(' ')[0];
  const rows = fen.split('/');
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const squareEl = document.createElement('div');
      squareEl.className = 'square ' + ((r + f) % 2 ? 'dark' : 'light');
      squareEl.dataset.square = FILES[f] + (8 - r);
      boardEl.appendChild(squareEl);
    }
  }
  fillPieces(boardEl, game);
}

function fillPieces(boardEl, game) {
  game.board().forEach((row, r) => {
    row.forEach((piece, f) => {
      if (!piece) return;
      const sqEl = boardEl.children[r * 8 + f];
      sqEl.textContent = unicode(piece);
    });
  });
}

{ type, color }) {
  const white = { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' };
  const black = { p: '♟︎', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
  return (color === 'w' ? white : black)[type];
}

boardEl, game, onMove = () => {}) {
  let from = null;

  function clearHighlights() {
    boardEl.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
    boardEl.querySelectorAll('.legal').forEach(el => el.classList.remove('legal'));
  }

  boardEl.addEventListener('click', e => {
    const sq = e.target.dataset.square;
    if (!sq) return;

    // Second click: attempt move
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

    // First click: ensure piece belongs to current player
    const piece = game.get(sq);
    if (!piece || piece.color !== game.turn()) return;

    from = sq;
    clearHighlights();
    const fromEl = boardEl.querySelector(`[data-square="${sq}"]`);
    if (fromEl) fromEl.classList.add('selected');

    // Highlight legal destinations
    const moves = game.moves({ square: sq, verbose: true });
    moves.forEach(m => {
      const targetEl = boardEl.querySelector(`[data-square="${m.to}"]`);
      if (targetEl) targetEl.classList.add('legal');
    });
  });
}('.selected').forEach(el => el.classList.remove('selected'));
    boardEl.querySelectorAll('.legal').forEach(el => el.classList.remove('legal'));
  }

  boardEl.addEventListener('click', e => {
    const sq = e.target.dataset.square;
    if (!sq) return;

    // Second click: attempt move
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

    // First click: pick a piece of the side to move
    const piece = game.get(sq);
    if (!piece || piece.color !== game.turn()) return;

    from = sq;
    clearHighlights();
    const fromEl = boardEl.querySelector(`[data-square="${sq}"]`);
    if (fromEl) fromEl.classList.add('selected');

    // Highlight legal targets
    const moves = game.moves({ square: sq, verbose: true });
    moves.forEach(m => {
      const targetEl = boardEl.querySelector(`[data-square="${m.to}"]`);
      if (targetEl) targetEl.classList.add('legal');
    });
  });

    const sq = e.target.dataset.square;
    if (!sq) return;
    if (!from) {
      from = sq;
    } else {
      const move = game.move({ from, to: sq });
      clearHighlights();
      handleMove(move);
*/
