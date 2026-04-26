// ── DIFFICULTY CONFIG ──────────────────────────────────────────────
const DIFFICULTY = {
  easy:   { remove: 30, hints: 5 },
  medium: { remove: 45, hints: 3 },
  hard:   { remove: 54, hints: 2 },
  expert: { remove: 62, hints: 1 },
};

// ── STATE ──────────────────────────────────────────────────────────
let solution   = [];   // full solved grid
let puzzle     = [];   // puzzle with 0s for empty cells
let board      = [];   // current player grid
let given      = [];   // boolean grid: true = pre-filled clue
let selected   = null; // { row, col }
let difficulty = 'easy';
let hintsLeft  = DIFFICULTY['easy'].hints;
let timerSec   = 0;
let timerInterval = null;
let gameOver   = false;

// ── SUDOKU GENERATOR ───────────────────────────────────────────────
function emptyGrid() {
  return Array.from({ length: 9 }, () => Array(9).fill(0));
}

function isValid(grid, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num) return false;
    if (grid[i][col] === num) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (grid[r][c] === num) return false;
  return true;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fillGrid(grid) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        const nums = shuffle([1,2,3,4,5,6,7,8,9]);
        for (const num of nums) {
          if (isValid(grid, row, col, num)) {
            grid[row][col] = num;
            if (fillGrid(grid)) return true;
            grid[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function removeCells(grid, count) {
  const puzzle = grid.map(r => [...r]);
  let removed = 0;
  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9])
  );
  for (const [r, c] of positions) {
    if (removed >= count) break;
    puzzle[r][c] = 0;
    removed++;
  }
  return puzzle;
}

function generateGame(diff) {
  const sol = emptyGrid();
  fillGrid(sol);
  solution = sol.map(r => [...r]);
  puzzle   = removeCells(sol, DIFFICULTY[diff].remove);
  board    = puzzle.map(r => [...r]);
  given    = puzzle.map(r => r.map(v => v !== 0));
  hintsLeft = DIFFICULTY[diff].hints;
}

// ── TIMER ──────────────────────────────────────────────────────────
function startTimer() {
  clearInterval(timerInterval);
  timerSec = 0;
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    timerSec++;
    updateTimerDisplay();
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function updateTimerDisplay() {
  const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
  const s = String(timerSec % 60).padStart(2, '0');
  document.getElementById('timer').textContent = `⏱ ${m}:${s}`;
}

function formatTime() {
  const m = Math.floor(timerSec / 60);
  const s = timerSec % 60;
  return m > 0 ? `${m} мин ${s} сек` : `${s} секунд`;
}

// ── RENDER ─────────────────────────────────────────────────────────
function renderBoard() {
  const boardEl = document.getElementById('board');
  boardEl.innerHTML = '';

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = r;
      cell.dataset.col = c;

      if (given[r][c]) {
        cell.classList.add('given');
        cell.textContent = board[r][c];
      } else if (board[r][c] !== 0) {
        cell.classList.add('user-input');
        cell.textContent = board[r][c];
      }

      cell.addEventListener('click', () => selectCell(r, c));
      boardEl.appendChild(cell);
    }
  }

  applyHighlights();
}

function applyHighlights() {
  const cells = document.querySelectorAll('.cell');

  cells.forEach(cell => {
    cell.classList.remove('selected', 'related', 'same-number', 'error');
  });

  if (!selected) return;

  const { row, col } = selected;
  const selNum = board[row][col];

  cells.forEach(cell => {
    const r = +cell.dataset.row;
    const c = +cell.dataset.col;

    if (r === row && c === col) {
      cell.classList.add('selected');
      return;
    }

    const sameRow = r === row;
    const sameCol = c === col;
    const sameBox = Math.floor(r/3) === Math.floor(row/3) &&
                    Math.floor(c/3) === Math.floor(col/3);

    if (sameRow || sameCol || sameBox) {
      cell.classList.add('related');
    }

    if (selNum !== 0 && board[r][c] === selNum) {
      cell.classList.add('same-number');
    }
  });
}

function getCellEl(r, c) {
  return document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
}

function updateCell(r, c) {
  const cell = getCellEl(r, c);
  if (!cell) return;
  cell.classList.remove('user-input', 'given', 'error');

  if (given[r][c]) {
    cell.classList.add('given');
    cell.textContent = board[r][c];
  } else if (board[r][c] !== 0) {
    cell.classList.add('user-input');
    cell.textContent = board[r][c];
  } else {
    cell.textContent = '';
  }

  applyHighlights();
}

// ── INPUT ──────────────────────────────────────────────────────────
function selectCell(r, c) {
  selected = { row: r, col: c };
  applyHighlights();
}

function enterNumber(num) {
  if (!selected || gameOver) return;
  const { row, col } = selected;
  if (given[row][col]) return;

  board[row][col] = num;
  updateCell(row, col);
  applyHighlights();

  if (num !== 0 && board[row][col] !== solution[row][col]) {
    const cell = getCellEl(row, col);
    cell.classList.add('error');
  }

  checkWin();
}

// ── CHECK WIN ──────────────────────────────────────────────────────
function checkWin() {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (board[r][c] !== solution[r][c]) return;

  stopTimer();
  gameOver = true;

  const diff = { easy: 'Лёгкий', medium: 'Средний', hard: 'Сложный', expert: 'Эксперт' };
  document.getElementById('win-message').textContent =
    `Сложность: ${diff[difficulty]} · Время: ${formatTime()}`;
  document.getElementById('win-modal').classList.remove('hidden');
}

// ── CHECK BUTTON ───────────────────────────────────────────────────
function checkErrors() {
  const cells = document.querySelectorAll('.cell');
  let hasError = false;
  cells.forEach(cell => {
    const r = +cell.dataset.row;
    const c = +cell.dataset.col;
    cell.classList.remove('error');
    if (!given[r][c] && board[r][c] !== 0 && board[r][c] !== solution[r][c]) {
      cell.classList.add('error');
      hasError = true;
    }
  });
  if (!hasError) {
    // brief green flash on all correct filled cells
    cells.forEach(cell => {
      const r = +cell.dataset.row;
      const c = +cell.dataset.col;
      if (!given[r][c] && board[r][c] !== 0) {
        cell.style.background = 'rgba(67,170,139,0.3)';
        setTimeout(() => { cell.style.background = ''; applyHighlights(); }, 600);
      }
    });
  }
}

// ── HINT ───────────────────────────────────────────────────────────
function giveHint() {
  if (hintsLeft <= 0 || gameOver) return;

  // find empty or wrong cells
  const candidates = [];
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (!given[r][c] && board[r][c] !== solution[r][c])
        candidates.push({ r, c });

  if (candidates.length === 0) return;

  const { r, c } = candidates[Math.floor(Math.random() * candidates.length)];
  board[r][c] = solution[r][c];
  given[r][c] = true;
  hintsLeft--;

  document.getElementById('hint-count').textContent = `(${hintsLeft})`;
  if (hintsLeft === 0) document.getElementById('hint-btn').disabled = true;

  updateCell(r, c);
  selected = { row: r, col: c };

  const cell = getCellEl(r, c);
  cell.classList.add('hint-flash');
  setTimeout(() => cell.classList.remove('hint-flash'), 600);

  applyHighlights();
  checkWin();
}

// ── NEW GAME ───────────────────────────────────────────────────────
function newGame() {
  gameOver = false;
  selected = null;
  document.getElementById('win-modal').classList.add('hidden');
  document.getElementById('hint-btn').disabled = false;
  generateGame(difficulty);
  document.getElementById('hint-count').textContent = `(${hintsLeft})`;
  renderBoard();
  startTimer();
}

// ── INIT ───────────────────────────────────────────────────────────
document.querySelectorAll('.diff-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    difficulty = btn.dataset.diff;
    newGame();
  });
});

document.getElementById('numpad').addEventListener('click', e => {
  const btn = e.target.closest('.num-btn');
  if (!btn) return;
  const num = +btn.dataset.num;
  document.querySelectorAll('.num-btn').forEach(b => b.classList.remove('active-num'));
  if (num !== 0) btn.classList.add('active-num');
  enterNumber(num);
});

document.getElementById('hint-btn').addEventListener('click', giveHint);
document.getElementById('check-btn').addEventListener('click', checkErrors);
document.getElementById('new-game-btn').addEventListener('click', newGame);
document.getElementById('play-again-btn').addEventListener('click', newGame);

document.addEventListener('keydown', e => {
  if (e.key >= '1' && e.key <= '9') {
    const num = +e.key;
    document.querySelectorAll('.num-btn').forEach(b => {
      b.classList.toggle('active-num', +b.dataset.num === num);
    });
    enterNumber(num);
  }
  if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
    document.querySelectorAll('.num-btn').forEach(b => b.classList.remove('active-num'));
    enterNumber(0);
  }
  // Arrow key navigation
  if (!selected) return;
  const moves = { ArrowUp: [-1,0], ArrowDown: [1,0], ArrowLeft: [0,-1], ArrowRight: [0,1] };
  if (moves[e.key]) {
    e.preventDefault();
    const [dr, dc] = moves[e.key];
    const nr = Math.max(0, Math.min(8, selected.row + dr));
    const nc = Math.max(0, Math.min(8, selected.col + dc));
    selectCell(nr, nc);
  }
});

// Start!
newGame();
