"use strict";

const cells = Array.from(document.querySelectorAll(".cell"));
const statusEl = document.getElementById("status");
const resetBtn = document.getElementById("reset");
const modePvpBtn = document.getElementById("mode-pvp");
const modeAiBtn = document.getElementById("mode-ai");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreTieEl = document.getElementById("score-tie");

const WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

let board = Array(9).fill("");
let current = "X";
let gameOver = false;
let vsAi = false;
let scores = { X: 0, O: 0, tie: 0 };

function winner(bd) {
  for (const line of WINS) {
    const [a, b, c] = line;
    if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) {
      return { mark: bd[a], line };
    }
  }
  if (bd.every((v) => v)) return { mark: "tie", line: null };
  return null;
}

function updateStatus() {
  if (gameOver) return;
  const name = vsAi
    ? current === "X" ? "התור שלך (X)" : "תור המחשב (O)"
    : `תור ${current}`;
  statusEl.textContent = name;
}

function updateScores() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreTieEl.textContent = scores.tie;
}

function finish(result) {
  gameOver = true;
  cells.forEach((c) => (c.disabled = true));
  if (result.mark === "tie") {
    scores.tie++;
    statusEl.textContent = "תיקו!";
  } else {
    scores[result.mark]++;
    statusEl.textContent = `${result.mark} ניצח!`;
    result.line.forEach((i) => cells[i].classList.add("win"));
  }
  updateScores();
}

function play(i) {
  if (gameOver || board[i]) return;
  board[i] = current;
  cells[i].textContent = current;
  cells[i].classList.add(current.toLowerCase());
  cells[i].disabled = true;
  const result = winner(board);
  if (result) return finish(result);
  current = current === "X" ? "O" : "X";
  updateStatus();
  if (vsAi && current === "O" && !gameOver) {
    setTimeout(aiMove, 350);
  }
}

function aiMove() {
  if (gameOver) return;
  const best = bestMove(board.slice());
  play(best);
}

// Minimax with depth preference: wins fast, loses slow.
function bestMove(bd) {
  let bestScore = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (bd[i]) continue;
    bd[i] = "O";
    const score = minimax(bd, 0, false);
    bd[i] = "";
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

function minimax(bd, depth, isMax) {
  const result = winner(bd);
  if (result) {
    if (result.mark === "O") return 10 - depth;
    if (result.mark === "X") return depth - 10;
    return 0;
  }
  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (bd[i]) continue;
      bd[i] = "O";
      best = Math.max(best, minimax(bd, depth + 1, false));
      bd[i] = "";
    }
    return best;
  }
  let best = Infinity;
  for (let i = 0; i < 9; i++) {
    if (bd[i]) continue;
    bd[i] = "X";
    best = Math.min(best, minimax(bd, depth + 1, true));
    bd[i] = "";
  }
  return best;
}

function resetGame() {
  board = Array(9).fill("");
  current = "X";
  gameOver = false;
  cells.forEach((c) => {
    c.textContent = "";
    c.disabled = false;
    c.classList.remove("x", "o", "win");
  });
  updateStatus();
}

function setMode(ai) {
  vsAi = ai;
  modePvpBtn.classList.toggle("active", !ai);
  modeAiBtn.classList.toggle("active", ai);
  scores = { X: 0, O: 0, tie: 0 };
  updateScores();
  resetGame();
}

cells.forEach((c) =>
  c.addEventListener("click", () => {
    if (vsAi && current === "O") return;
    play(Number(c.dataset.i));
  })
);

resetBtn.addEventListener("click", resetGame);
modePvpBtn.addEventListener("click", () => setMode(false));
modeAiBtn.addEventListener("click", () => setMode(true));

updateStatus();
