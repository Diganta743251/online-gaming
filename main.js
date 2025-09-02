import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@0.13.4/+esm';
import { renderBoard, bindEvents } from './ui2.js';

// Create AI worker (depth 3 search) – add cache-buster so updates reload
const aiWorker = new Worker(`./ai-worker.js?cb=${Date.now()}`, { type: 'module' });
// Track which side the human is currently playing ('w' or 'b')
let playerColor = 'w';
let thinking = false;
let vsAI = true;
function isGameOver(gameObj){
  if (typeof gameObj.game_over === 'function') return gameObj.game_over();
  if (typeof gameObj.isGameOver === 'function') return gameObj.isGameOver();
  return false;
}

function updateStatus() {
  if (isGameOver(game)) {
    let text = 'Game over: ';
    if (game.in_checkmate()) text += game.turn() === 'w' ? 'Black mates' : 'White mates';
    else if (game.in_stalemate()) text += 'Stalemate';
    else if (game.in_draw()) text += 'Draw';
    else text += 'Result unknown';
    statusEl.textContent = text;
    return;
  }
  statusEl.textContent = (game.turn() === 'w' ? 'White' : 'Black') + (game.in_check() ? ' in check' : '') + ' to move';
}
function updateMovesList() {
  movesEl.innerHTML = '';
  const history = game.history();
  for (let i = 0; i < history.length; i += 2) {
    const li = document.createElement('li');
    li.textContent = `${Math.floor(i / 2) + 1}. ${history[i]}${history[i + 1] ? '  ' + history[i + 1] : ''}`;
    movesEl.appendChild(li);
  }
}

const game = new Chess();
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const movesEl = document.getElementById('moves');
const movesSection = document.getElementById('movesSection');
// Timer elements
const timerDisplay = document.getElementById('timerDisplay');
const whiteClockEl = document.getElementById('whiteClock');
const blackClockEl = document.getElementById('blackClock');
const aiTimerWrapper = document.getElementById('aiTimerWrapper');
const moveTimeInput = document.getElementById('moveTime');
const aiMaxGameMinInput = document.getElementById('aiMaxGameMin');
const friendTimerWrapper = document.getElementById('friendTimerWrapper');
const enableTimerChk = document.getElementById('enableTimer');
const friendTimerSettings = document.getElementById('friendTimerSettings');
const whiteIndicator = document.getElementById('whiteIndicator');
const blackIndicator = document.getElementById('blackIndicator');
const whiteCountdownEl = document.getElementById('whiteCountdown');
const blackCountdownEl = document.getElementById('blackCountdown');
const friendMoveTimeInput = document.getElementById('friendMoveTime');
const maxGameMinInput = document.getElementById('maxGameMin');

// Timer state vars
let turnStartTime = null;
let whiteTotal = 0;
let blackTotal = 0;
let timerInterval = null;
let moveLimitSecs = null; // per-move limit
let maxGameSecs = null; // per-side total limit
const depthSel = document.getElementById('depth');
const flipBtn = null; // flip feature removed
const diffWrap = document.getElementById('difficultyWrapper');
const startBtn = document.getElementById('start');
const restartBtn = document.getElementById('restart');
const endBtn = document.getElementById('end');
const undoBtn = document.getElementById('undo');
const modeSel = document.getElementById('mode');
const colorSel = document.getElementById('color');
const modeWrap = document.getElementById('modeWrapper');
const colorWrap = document.getElementById('colorWrapper');

function adjustSetupVisibility(){
  const aiMode = modeSel.value === 'ai';
  diffWrap.style.display = aiMode ? 'inline-block' : 'none';
  colorWrap.style.display = aiMode ? 'inline-block' : 'none';
  // AI move timer and game time settings visible only when Hard selected
  const showAITimer = aiMode && depthSel.value === '4';
  aiTimerWrapper.style.display = showAITimer ? 'block' : 'none';
  // Friend timer options
  friendTimerWrapper.style.display = aiMode ? 'none' : 'block';
}

// update selectors when mode or difficulty changes
modeSel.addEventListener('change', adjustSetupVisibility);
depthSel.addEventListener('change', adjustSetupVisibility);
// friend timer checkbox
enableTimerChk.addEventListener('change', () => {
  friendTimerSettings.style.display = enableTimerChk.checked ? 'block' : 'none';
});


function showPreGame() {
  // Reset orientation to white bottom
  boardEl.classList.remove('flipped');
  boardEl.style.display = 'none';
  timerDisplay.style.display = 'none';
  whiteClockEl.textContent = '0:00';
  blackClockEl.textContent = '0:00';
  if(timerInterval){clearInterval(timerInterval);}
  movesSection.style.display = 'none';
  startBtn.style.display = 'block';
  modeWrap.style.display = 'inline-block';
    adjustSetupVisibility();
  // flip removed

  restartBtn.style.display = 'none';
  endBtn.style.display = 'none';
  undoBtn.style.display = 'none';
}

function showInGame() {
  boardEl.style.display = 'grid';
  timerDisplay.style.display = 'block';
  movesSection.style.display = 'block';
  startBtn.style.display = 'none';
  modeWrap.style.display = 'none';
  colorWrap.style.display = 'none';
  diffWrap.style.display = 'none';
  // flip removed

  restartBtn.style.display = 'block';
  endBtn.style.display = 'block';
  undoBtn.style.display = 'block';
}

// Start Game button handler
startBtn.onclick = () => {
  thinking = false;
  game.reset();
  vsAI = modeSel.value === 'ai';
  playerColor = vsAI ? colorSel.value : 'w';

  // reset orientation
  boardEl.classList.remove('flipped');
  if (vsAI && playerColor === 'b') {
    boardEl.classList.add('flipped');
  }

  showInGame();
  renderBoard(boardEl, game);
  updateStatus();
  updateMovesList();

  // Reset timer state
  whiteTotal = 0;
  blackTotal = 0;
  moveLimitSecs = null;
  maxGameSecs = null;
  stopTurnTimer();
  updateClockDisplay();
  
  // Set timer settings based on game mode
  if (vsAI) {
    moveLimitSecs = depthSel.value === '4' ? parseInt(moveTimeInput.value) : null;
    maxGameSecs = depthSel.value === '4' ? parseInt(aiMaxGameMinInput.value) * 60 : null;
  } else if (enableTimerChk.checked) {
    moveLimitSecs = parseInt(friendMoveTimeInput.value);
    maxGameSecs = parseInt(maxGameMinInput.value) * 60;
  }
  whiteTotal = 0; blackTotal = 0;
  startTurnTimer();
  // If AI should move first
  maybeCallAI();
};

// initial UI state
showPreGame();

renderBoard(boardEl, game);
// Human (white) vs AI (black)
bindEvents(boardEl, game, () => (vsAI ? playerColor : game.turn()), onHumanMove);

function maybeCallAI() {
  // Trigger AI if it's the AI's turn and game not over
  if (vsAI && game.turn() !== playerColor && !isGameOver(game)) {
    thinking = true;
    const depth = parseInt(depthSel.value, 10);
    console.debug('Sending position to AI', game.fen(), 'depth', depth);
aiWorker.postMessage({ fen: game.fen(), depth });
  }
}

function onHumanMove() {
  afterMove();
  updateStatus();
  updateMovesList();
  maybeCallAI();
}

const flipElement = document.getElementById('flip');
if (flipElement) flipElement.onclick = () => {
  boardEl.classList.toggle('flipped');
  // Switch the side the human controls
  playerColor = playerColor === 'w' ? 'b' : 'w';
  renderBoard(boardEl, game);
  // If after flipping it is now AI's turn, let the AI move
  maybeCallAI();
};

document.getElementById('undo').onclick = () => {
  thinking = false; // cancel any pending AI result
  game.undo();
  renderBoard(boardEl, game);
  if (game.history().length === 0){
    showPreGame();
  }
};

// Game control buttons
 restartBtn.onclick = () => {
  game.reset();
  thinking = false;
  showInGame();
  renderBoard(boardEl, game);
  updateStatus();
  updateMovesList();
  maybeCallAI();
};

// End Game button handler
endBtn.onclick = () => {
  thinking = false;
  game.reset();
  showPreGame();
  updateStatus();
  updateMovesList();
};

function formatTime(sec){
  const m=Math.floor(sec/60);
  const s=sec%60;
  return `${m}:${s.toString().padStart(2,'0')}`;
}
function updateClockDisplay(additionalWhite=0,additionalBlack=0){
  whiteClockEl.textContent = formatTime(whiteTotal+additionalWhite);
  blackClockEl.textContent = formatTime(blackTotal+additionalBlack);
}
function checkTimer(){
  const elapsed = Math.floor((Date.now()-turnStartTime)/1000);
  const side = game.turn();

  // Update total clocks
  if(side==='w') updateClockDisplay(elapsed,0); else updateClockDisplay(0,elapsed);

  // Active turn indicator
  whiteIndicator.classList.toggle('active', side==='w');
  blackIndicator.classList.toggle('active', side==='b');

  // Per-move countdown display
  if(moveLimitSecs){
    const remaining = Math.max(0, moveLimitSecs - elapsed);
    if(side==='w'){
      whiteCountdownEl.textContent = `(${remaining})`;
      blackCountdownEl.textContent = '';
    }else{
      blackCountdownEl.textContent = `(${remaining})`;
      whiteCountdownEl.textContent = '';
    }
    if(remaining === 0){
      onTimeout(side);
      return;
    }
  }else{
    whiteCountdownEl.textContent = '';
    blackCountdownEl.textContent = '';
  }

  // Total game limit
  if(maxGameSecs){
    const totalSoFar = (side==='w'?whiteTotal:blackTotal)+elapsed;
    if(totalSoFar>=maxGameSecs) onTimeout(side);
  }
}
function startTurnTimer(){
  if(timerInterval) clearInterval(timerInterval);
  turnStartTime = Date.now();
  checkTimer(); // immediate UI update
  timerInterval = setInterval(checkTimer,1000);
}
function stopTurnTimer(){
  if(!turnStartTime) return;
  const elapsed = Math.floor((Date.now()-turnStartTime)/1000);
  if(game.turn()==='w'){
    // about to switch turn, so current side is opposite
    blackTotal+=elapsed;
  }else{
    whiteTotal+=elapsed;
  }
  updateClockDisplay();
  turnStartTime=null;
  clearInterval(timerInterval);
}
function afterMove(){
  stopTurnTimer();
  if(!isGameOver(game)) startTurnTimer();
}
function onTimeout(side){
  clearInterval(timerInterval);
  timerInterval=null;
  const winner = side==='w'?'Black':'White';
  statusEl.textContent = `${winner} wins on time`;
}

// Listen for AI worker response
aiWorker.onmessage = ({ data }) => {
  const { move } = data;
  if (!move) return;
  console.debug('AI move received', move);
  let applied = game.move(move);
  if (!applied && typeof move === 'string' && move.length >= 4) {
    // interpret as coordinate string e2e4
    applied = game.move({ from: move.slice(0, 2), to: move.slice(2, 4), promotion: 'q' });
  }
  if (!applied) {
    console.error('AI move could not be applied', move);
    thinking = false;
    return;
  }
  renderBoard(boardEl, game);
  updateStatus();
  updateMovesList();
  thinking = false;
  afterMove();
};

aiWorker.onerror = (e) => {
  console.error('AI worker error', e.message, e);
  thinking = false;
};
