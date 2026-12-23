// Velvet & Spotlight — ♟️🔢🧹 2v2 BUGHOUSE CHESS + 2v2 SPEED SUDOKU + 2v2 CHORE RUSH CO-OP!
// Full Cross-Device (PC Mouse+KB, 1 or 2 Controllers [PS5/Xbox/Switch/HID], Phone Touch) + MMR Scaling!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { bindMgQolToolbar, renderMgQolToolbarHtml, safeFrameDt } from '../engine/minigameAssists.js';
import { getUniversalMmrDifficulty, recordMatchStreakOutcome } from '../engine/teamArenaMmr.js';
import { getActiveAiCompanion } from '../engine/partyManager.js';
import { createAllyHypeSession } from '../engine/allyHypeAnnouncer.js';
import { readXboxSplitPad } from '../engine/xboxSplitscreen.js';
import { burstGoldConfetti, screenAuraFlash } from './juice.js';
import { gradeFromScore } from './minigames.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

let activeCleanup = null;
export function cleanupChessSudokuChoreGames() {
  if (typeof activeCleanup === 'function') {
    const fn = activeCleanup;
    activeCleanup = null;
    try { fn(); } catch {}
  }
}

function getFinishCb(opts) {
  return typeof opts?.onComplete === 'function' ? opts.onComplete : (typeof opts?.onFinish === 'function' ? opts.onFinish : () => {});
}

// =========================================================================
// 1. ♟️👑 2v2 BUGHOUSE TEAM CHESS (TWIN BOARDS + CAPTURED PIECE DROPS!)
// =========================================================================
export function mountChess2v2(container, opts = {}) {
  cleanupChessSudokuChoreGames();
  const finishCb = getFinishCb(opts);
  const p1Name = opts.p1Name || 'You';
  const allyComp = getActiveAiCompanion();
  const p2Name = opts.p2Name || allyComp?.name?.split(' ')[0] || 'Partner';
  const mmr = Number(opts.teamMmr || opts.skillCalibration?.mmr || 1000);
  const diff = getUniversalMmrDifficulty(mmr);
  const chessHype = createAllyHypeSession({
    allyName: allyComp?.name || p2Name,
    allyIcon: allyComp?.flag || '♟️',
    allyCharId: allyComp?.id || null,
    isAiAlly: true,
    hasOpponents: true,
    gameId: 'arcade_chess_2v2',
    announceStart: true
  });

  const GLYPHS = {
    wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
    bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟'
  };
  const VALS = { K: 99, Q: 9, R: 5, B: 3, N: 3, P: 1 };

  function freshBoard() {
    const back = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
    const g = Array.from({ length: 8 }, () => Array(8).fill(null));
    for (let c = 0; c < 8; c++) {
      g[0][c] = `b${back[c]}`;
      g[1][c] = 'bP';
      g[6][c] = 'wP';
      g[7][c] = `w${back[c]}`;
    }
    return g;
  }

  function getLegalMoves(board, r, c) {
    const p = board[r]?.[c];
    if (!p) return [];
    const col = p[0];
    const kind = p[1];
    const moves = [];
    const inB = (rr, cc) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8;
    const addSlide = (dirs) => {
      for (const [dr, dc] of dirs) {
        let nr = r + dr; let nc = c + dc;
        while (inB(nr, nc)) {
          const t = board[nr][nc];
          if (!t) moves.push([nr, nc]);
          else { if (t[0] !== col) moves.push([nr, nc]); break; }
          nr += dr; nc += dc;
        }
      }
    };
    if (kind === 'P') {
      const dir = col === 'w' ? -1 : 1;
      const startRow = col === 'w' ? 6 : 1;
      if (inB(r + dir, c) && !board[r + dir][c]) {
        moves.push([r + dir, c]);
        if (r === startRow && !board[r + dir * 2][c]) moves.push([r + dir * 2, c]);
      }
      for (const dc of [-1, 1]) {
        if (inB(r + dir, c + dc) && board[r + dir][c + dc] && board[r + dir][c + dc][0] !== col) {
          moves.push([r + dir, c + dc]);
        }
      }
    } else if (kind === 'N') {
      for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
        const nr = r + dr; const nc = c + dc;
        if (inB(nr, nc) && (!board[nr][nc] || board[nr][nc][0] !== col)) moves.push([nr, nc]);
      }
    } else if (kind === 'B') addSlide([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
    else if (kind === 'R') addSlide([[-1, 0], [1, 0], [0, -1], [0, 1]]);
    else if (kind === 'Q') addSlide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]);
    else if (kind === 'K') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          const nr = r + dr; const nc = c + dc;
          if (inB(nr, nc) && (!board[nr][nc] || board[nr][nc][0] !== col)) moves.push([nr, nc]);
        }
      }
    }
    return moves;
  }

  // Board A: You (White) vs Rival 1 (Black) · Board B: Partner/P2 (Black) vs Rival 2 (White)
  const boardA = freshBoard();
  const boardB = freshBoard();
  const reserveP1 = []; // Pieces captured by Partner on Board B -> YOU can drop them as White on Board A!
  const reserveP2 = []; // Pieces captured by You on Board A -> Partner drops them as Black on Board B!
  let turnA = 'w';
  let turnB = 'b';
  let selA = null; // { r, c }
  let dropIdxA = -1;
  let cursorA = { r: 6, c: 4 };
  let finished = false;
  let paused = false;
  let movesMade = 0;
  let statusMsg = '♟️ Your Move on Board A (White)! Captures go straight to your Partner\'s Reserve!';

  function applyMove(board, fromR, fromC, toR, toC, targetReserve) {
    const piece = board[fromR][fromC];
    const cap = board[toR][toC];
    board[toR][toC] = piece;
    board[fromR][fromC] = null;
    // Pawn promotion -> Queen!
    if (piece === 'wP' && toR === 0) board[toR][toC] = 'wQ';
    if (piece === 'bP' && toR === 7) board[toR][toC] = 'bQ';
    if (cap && cap[1] !== 'K' && targetReserve) {
      targetReserve.push(cap[1]);
      if (targetReserve.length > 8) targetReserve.shift();
    }
    return cap;
  }

  function runSmartChessAi(board, sideColor, targetReserve) {
    const all = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c]?.[0] === sideColor) {
          for (const [nr, nc] of getLegalMoves(board, r, c)) {
            const cap = board[nr][nc];
            const score = (cap ? VALS[cap[1]] * 12 : 0) + (3.5 - Math.abs(3.5 - nr) - Math.abs(3.5 - nc)) * 0.6 + Math.random() * (2.6 - diff.skill * 1.8);
            all.push({ r, c, nr, nc, score });
          }
        }
      }
    }
    if (!all.length) return null;
    all.sort((a, b) => b.score - a.score);
    const pick = all[0];
    return applyMove(board, pick.r, pick.c, pick.nr, pick.nc, targetReserve);
  }

  function checkVictory(cap, byBlueTeam) {
    if (cap && cap[1] === 'K') {
      finished = true;
      recordMatchStreakOutcome('arcade_chess_2v2', byBlueTeam);
      if (byBlueTeam) { burstGoldConfetti(); screenAuraFlash('gold'); chessHype.onVictory(); }
      else { chessHype.onDefeat(); }
      const pct = byBlueTeam ? clamp(82 + Math.min(18, Math.round(30 - movesMade * 0.4)), 76, 100) : 34;
      statusMsg = byBlueTeam ? '👑 CHECKMATE KING CAPTURE! YOUR 2v2 TEAM WINS BUGHOUSE CHESS!' : '💀 Enemy Team captured a King!';
      renderBoards();
      setTimeout(() => {
        finishCb({
          won: byBlueTeam, score: pct, pct, grade: gradeFromScore(pct), streakRecorded: true,
          mmrTaskId: 'arcade_chess_2v2',
          outcomeSummary: byBlueTeam
            ? `♟️👑 Won 2v2 Bughouse Team Chess with ${p2Name} in ${movesMade} moves!`
            : `♟️ Fell in 2v2 Bughouse Team Chess after ${movesMade} moves.`
        });
      }, 900);
      return true;
    }
    return false;
  }

  // Partner Board B plays live automatically every 2.2s feeding pieces into YOUR Bughouse Reserve!
  const boardBTimer = setInterval(() => {
    if (finished || paused) return;
    if (turnB === 'b') {
      // Partner drops a captured piece if they have one!
      if (reserveP2.length && Math.random() < 0.45) {
        const dropType = reserveP2.shift();
        const empty = [];
        for (let r = 2; r <= 5; r++) for (let c = 0; c < 8; c++) if (!boardB[r][c]) empty.push([r, c]);
        if (empty.length) {
          const [dr, dc] = empty[Math.floor(Math.random() * empty.length)];
          boardB[dr][dc] = `b${dropType}`;
          turnB = 'w';
          renderBoards();
          return;
        }
      }
      const cap = runSmartChessAi(boardB, 'b', reserveP1);
      if (cap) {
        statusMsg = `🎁 ${p2Name} captured ${GLYPHS[`w${cap[1]}`] || cap[1]} on Board B → Added to YOUR Drop Reserve!`;
        if (VALS[cap[1]] >= 3) chessHype.tactical('chess_check', { cooldownMs: 14000 });
      }
      if (checkVictory(cap, true)) return;
      turnB = 'w';
    } else {
      const cap = runSmartChessAi(boardB, 'w', null);
      if (checkVictory(cap, false)) return;
      turnB = 'b';
    }
    renderBoards();
  }, 2200);

  function renderBoardHtml(board, boardId, interactive) {
    const legalSet = new Set();
    if (interactive && selA) {
      getLegalMoves(boardA, selA.r, selA.c).forEach(([lr, lc]) => legalSet.add(`${lr},${lc}`));
    }
    let html = `<div style="display:grid;grid-template-columns:repeat(8,1fr);border:2px solid ${interactive ? '#facc15' : '#f472b6'};border-radius:8px;overflow:hidden;aspect-ratio:1/1;">`;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const dark = (r + c) % 2 === 1;
        const p = board[r][c];
        const isSel = interactive && selA && selA.r === r && selA.c === c;
        const isLegal = interactive && legalSet.has(`${r},${c}`);
        const isCur = interactive && cursorA.r === r && cursorA.c === c;
        const bg = isSel ? '#eab308' : isLegal ? (p ? '#ef4444' : '#22c55e') : dark ? '#3b2e5a' : '#d8cfe8';
        const fg = p?.[0] === 'w' ? '#ffffff' : '#0f172a';
        const shadow = p?.[0] === 'w' ? '0 1px 3px #000' : '0 1px 2px rgba(255,255,255,0.6)';
        html += `<button type="button" ${interactive ? `data-ch-sq="${r},${c}"` : 'disabled'} style="padding:0;border:${isCur ? '2px solid #38bdf8' : '0'};background:${bg};color:${fg};text-shadow:${shadow};font-size:clamp(1.05rem,2.4vw,1.7rem);display:flex;align-items:center;justify-content:center;cursor:${interactive ? 'pointer' : 'default'};aspect-ratio:1/1;">${p ? GLYPHS[p] : (isLegal ? '•' : '')}</button>`;
      }
    }
    html += '</div>';
    return html;
  }

  function handleSquareClick(r, c) {
    if (finished || paused || turnA !== 'w') return;
    // Bughouse Piece Drop Mode!
    if (dropIdxA >= 0 && reserveP1[dropIdxA]) {
      if (!boardA[r][c] && !(reserveP1[dropIdxA] === 'P' && (r === 0 || r === 7))) {
        const kind = reserveP1.splice(dropIdxA, 1)[0];
        boardA[r][c] = `w${kind}`;
        dropIdxA = -1;
        movesMade += 1;
        turnA = 'b';
        audio.playSuccess();
        chessHype.onGoodMove({ kind: 'big_play', forceFlirt: true });
        renderBoards();
        triggerEnemyAMove();
      }
      return;
    }
    const clicked = boardA[r][c];
    if (selA) {
      const legal = getLegalMoves(boardA, selA.r, selA.c);
      if (legal.some(([lr, lc]) => lr === r && lc === c)) {
        const cap = applyMove(boardA, selA.r, selA.c, r, c, reserveP2);
        selA = null;
        movesMade += 1;
        audio.playClick();
        if (checkVictory(cap, true)) return;
        if (cap) {
          if (VALS[cap[1]] >= 5) chessHype.onKill({ count: 1, victimName: cap[1] === 'Q' ? 'Enemy Queen' : 'Enemy Rook', allowSingleFlirt: true });
          else chessHype.onGoodMove({ kind: 'good_move' });
        }
        turnA = 'b';
        renderBoards();
        triggerEnemyAMove();
        return;
      }
    }
    if (clicked && clicked[0] === 'w') {
      selA = { r, c };
      audio.playClick();
      renderBoards();
    } else {
      selA = null;
      renderBoards();
    }
  }

  function triggerEnemyAMove() {
    setTimeout(() => {
      if (finished) return;
      const cap = runSmartChessAi(boardA, 'b', null);
      if (checkVictory(cap, false)) return;
      if (cap && VALS[cap[1]] >= 3) chessHype.onPlayerHurt({ amount: VALS[cap[1]] * 2 });
      turnA = 'w';
      renderBoards();
    }, 480);
  }

  function renderBoards() {
    const slot = container.querySelector('#ch2-root');
    if (!slot) return;
    slot.innerHTML = `
      <div class="dim" style="font-size:0.78rem;color:#fde68a;font-weight:700;margin-bottom:6px;">${esc(statusMsg)}</div>
      <div class="grid-2" style="gap:12px;align-items:start;">
        <div class="stack" style="gap:6px;">
          <div class="between"><strong style="color:#38bdf8;">Board A · ${esc(p1Name)} (White) vs Rival 1</strong><span class="tag ${turnA === 'w' ? 'tag-emerald' : 'tag-crimson'}">${turnA === 'w' ? 'YOUR TURN' : 'RIVAL THINKING…'}</span></div>
          ${renderBoardHtml(boardA, 'A', true)}
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.7rem;">🎁 Your Bughouse Drop Bank (from ${esc(p2Name)}):</span>
            ${reserveP1.length ? reserveP1.map((k, i) => `<button type="button" class="btn ${dropIdxA === i ? 'btn-gold' : 'btn-primary'} btn-xs" data-ch-drop="${i}" style="font-size:1rem;padding:2px 8px;">${GLYPHS[`w${k}`]}</button>`).join('') : '<span class="dim" style="font-size:0.68rem;">Waiting for partner captures…</span>'}
          </div>
        </div>
        <div class="stack" style="gap:6px;">
          <div class="between"><strong style="color:#f472b6;">Board B · ${esc(p2Name)} (Black) vs Rival 2</strong><span class="tag tag-violet">LIVE TEAM BOARD</span></div>
          ${renderBoardHtml(boardB, 'B', false)}
          <div class="dim" style="font-size:0.7rem;">🎁 ${esc(p2Name)}'s Reserve (from your captures): ${reserveP2.map((k) => GLYPHS[`b${k}`]).join(' ') || 'None yet'}</div>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="modal-card mg-cute-stage stack" style="max-width:1040px;gap:8px;padding:12px 14px;background:linear-gradient(155deg,#1d1230,#090614);border-color:#facc15;">
      ${renderMgQolToolbarHtml({ gameId: 'arcade_chess_2v2', title: '♟️👑 2v2 Bughouse Team Chess (Twin Boards + Piece Drops)', showCoopBar: false })}
      <div id="ch2-root"></div>
    </div>
  `;

  const onChessContainerClick = (e) => {
    const dBtn = e.target.closest('[data-ch-drop]');
    if (dBtn) {
      dropIdxA = dropIdxA === Number(dBtn.getAttribute('data-ch-drop')) ? -1 : Number(dBtn.getAttribute('data-ch-drop'));
      selA = null;
      audio.playSpark();
      renderBoards();
      return;
    }
    const sq = e.target.closest('[data-ch-sq]');
    if (sq) {
      const [r, c] = sq.getAttribute('data-ch-sq').split(',').map(Number);
      cursorA = { r, c };
      handleSquareClick(r, c);
    }
  };
  container.addEventListener('click', onChessContainerClick);

  gamepad.setMinigameHandler((slot, btn) => {
    if (slot !== 0 || finished || paused) return;
    if (btn === 'UP') cursorA.r = (cursorA.r + 7) % 8;
    else if (btn === 'DOWN') cursorA.r = (cursorA.r + 1) % 8;
    else if (btn === 'LEFT') cursorA.c = (cursorA.c + 7) % 8;
    else if (btn === 'RIGHT') cursorA.c = (cursorA.c + 1) % 8;
    else if (btn === 'A') handleSquareClick(cursorA.r, cursorA.c);
    else if (btn === 'B') { selA = null; dropIdxA = -1; }
    else if (btn === 'Y' && reserveP1.length) { dropIdxA = (dropIdxA + 1) % reserveP1.length; selA = null; }
    renderBoards();
  });

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_chess_2v2',
    gameTitle: '2v2 Bughouse Chess',
    onPauseToggle: () => { paused = !paused; return paused; },
    onRestart: () => mountChess2v2(container, opts)
  });
  activeCleanup = () => {
    finished = true;
    clearInterval(boardBTimer);
    container.removeEventListener('click', onChessContainerClick);
    gamepad.setMinigameHandler(null);
    try { chessHype.destroy(); } catch {}
    try { unbindQol(); } catch {}
  };
  renderBoards();
}

// =========================================================================
// 2. 🔢⚡ 2v2 CO-OP SPEED SUDOKU RACE (DUAL CURSORS VS EVIL 2v2 TEAM!)
// =========================================================================
export function mountSudoku2v2(container, opts = {}) {
  cleanupChessSudokuChoreGames();
  const finishCb = getFinishCb(opts);
  const p1Name = opts.p1Name || 'Player 1';
  const sudAlly = getActiveAiCompanion();
  const p2Name = opts.p2Name || sudAlly?.name?.split(' ')[0] || 'Partner';
  const mmr = Number(opts.teamMmr || opts.skillCalibration?.mmr || 1000);
  const diff = getUniversalMmrDifficulty(mmr);
  const sudokuHype = createAllyHypeSession({
    allyName: sudAlly?.name || p2Name,
    allyIcon: sudAlly?.flag || '🔢',
    allyCharId: sudAlly?.id || null,
    isAiAlly: true,
    hasOpponents: true,
    gameId: 'arcade_sudoku_2v2',
    announceStart: true
  });
  let sudStreak = 0;

  // Guaranteed-valid randomized 9x9 Sudoku generator via Latin base + band/stack/digit permutations!
  const perm = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  const solution = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (_, c) => perm[(r * 3 + Math.floor(r / 3) + c) % 9])
  );
  // Swap rows inside bands & cols inside stacks for fresh layouts every single match
  for (let b = 0; b < 3; b++) {
    const r1 = b * 3 + Math.floor(Math.random() * 3);
    const r2 = b * 3 + Math.floor(Math.random() * 3);
    [solution[r1], solution[r2]] = [solution[r2], solution[r1]];
  }
  const totalBlanks = clamp(Math.round(30 + (mmr - 850) / 40), 26, 48);
  const grid = solution.map((row) => [...row]);
  const locked = Array.from({ length: 9 }, () => Array(9).fill(true));
  const coords = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) coords.push([r, c]);
  coords.sort(() => Math.random() - 0.5);
  for (let i = 0; i < totalBlanks; i++) {
    const [r, c] = coords[i];
    grid[r][c] = 0;
    locked[r][c] = false;
  }

  let sel = { r: coords[0][0], c: coords[0][1] };
  let sel2 = { r: coords[1][0], c: coords[1][1] };
  let mistakes = 0;
  let hintsLeft = 3;
  let enemyProgress = 0; // 0..100%
  let paused = false;
  let finished = false;

  function countSolved() {
    let done = 0;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (!locked[r][c] && grid[r][c] === solution[r][c]) done += 1;
    return done;
  }

  function placeDigit(r, c, digit, byPartner = false) {
    if (finished || paused || locked[r][c]) return;
    if (digit === 0) { grid[r][c] = 0; renderSudoku(); return; }
    grid[r][c] = digit;
    if (digit === solution[r][c]) {
      locked[r][c] = true;
      audio.playSpark();
      if (!byPartner) {
        sudStreak += 1;
        if (sudStreak % 5 === 0) sudokuHype.onKill({ count: 1, allowSingleFlirt: true });
        else if (sudStreak % 3 === 0) sudokuHype.onGoodMove({ kind: 'good_move' });
      }
      if (countSolved() >= totalBlanks) endSudoku(true);
    } else {
      if (!byPartner) {
        mistakes += 1;
        sudStreak = 0;
        if (mistakes % 2 === 0) sudokuHype.coach('coach_universal_mistake', { detail: 'arcade_sudoku_2v2', cooldownMs: 14000 });
        else sudokuHype.onPlayerHurt({ amount: 5 });
      }
      audio.playWarning();
    }
    renderSudoku();
  }

  function endSudoku(won) {
    if (finished) return;
    finished = true;
    recordMatchStreakOutcome('arcade_sudoku_2v2', won);
    if (won) { burstGoldConfetti(); screenAuraFlash('gold'); sudokuHype.onVictory(); }
    else { sudokuHype.onDefeat(); }
    const solvedPct = Math.round((countSolved() / totalBlanks) * 100);
    const pct = clamp(won ? Math.max(76, 100 - mistakes * 4) : Math.min(60, Math.round(solvedPct * 0.65)), 20, 100);
    setTimeout(() => {
      finishCb({
        won, score: pct, pct, grade: gradeFromScore(pct), streakRecorded: true,
        mmrTaskId: 'arcade_sudoku_2v2',
        outcomeSummary: won
          ? `🔢✨ Solved 2v2 Speed Sudoku with ${p2Name} before the Evil Team (${mistakes} errors)!`
          : `🔢 Evil Team finished first — your squad solved ${solvedPct}% of the board!`
      });
    }, 700);
  }

  // Partner AI helps solve open cells & Evil 2v2 team races live!
  const tickTimer = setInterval(() => {
    if (finished || paused) return;
    enemyProgress = Math.min(100, enemyProgress + (0.65 + diff.enemySpeedMult * 0.45));
    if (enemyProgress >= 100) { endSudoku(false); return; }
    // Smart AI Partner fills one open cell every ~4.5s if Pad 2 isn't connected!
    if ((gamepad.getCount ? gamepad.getCount() : 0) < 2 && Math.random() < 0.24) {
      const open = [];
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (!locked[r][c]) open.push([r, c]);
      if (open.length > 1) {
        const [rr, cc] = open[Math.floor(Math.random() * open.length)];
        sel2 = { r: rr, c: cc };
        placeDigit(rr, cc, solution[rr][cc], true);
        return;
      }
    }
    renderSudoku();
  }, 1000);

  function renderSudoku() {
    const root = container.querySelector('#sud-root');
    if (!root) return;
    const solved = countSolved();
    const teamPct = Math.round((solved / totalBlanks) * 100);
    let cellsHtml = '';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = grid[r][c];
        const isP1 = sel.r === r && sel.c === c;
        const isP2 = sel2.r === r && sel2.c === c;
        const isErr = val > 0 && val !== solution[r][c];
        const bRight = (c === 2 || c === 5) ? '2.5px solid #facc15' : '1px solid rgba(148,163,184,0.28)';
        const bBot = (r === 2 || r === 5) ? '2.5px solid #facc15' : '1px solid rgba(148,163,184,0.28)';
        const bg = isErr ? 'rgba(239,68,68,0.42)' : isP1 ? 'rgba(56,189,248,0.38)' : isP2 ? 'rgba(244,114,182,0.32)' : locked[r][c] ? 'rgba(30,22,52,0.85)' : 'rgba(12,10,24,0.9)';
        cellsHtml += `<button type="button" data-sud-cell="${r},${c}" style="border:0;border-right:${bRight};border-bottom:${bBot};background:${bg};color:${isErr ? '#fecdd3' : locked[r][c] ? '#e2e8f0' : '#fde047'};font-weight:900;font-size:clamp(0.95rem,2.2vw,1.35rem);aspect-ratio:1/1;cursor:pointer;padding:0;">${val || ''}</button>`;
      }
    }
    root.innerHTML = `
      <div class="grid-2" style="gap:10px;margin-bottom:8px;">
        <div class="mini-card" style="padding:7px 10px;">
          <div class="between" style="font-size:0.75rem;"><strong style="color:#38bdf8;">💙 Your 2v2 Team (${esc(p1Name)} &amp; ${esc(p2Name)})</strong><strong>${teamPct}% (${solved}/${totalBlanks})</strong></div>
          <div class="stat-bar-track" style="height:8px;margin-top:4px;"><div class="stat-bar-fill emerald" style="width:${teamPct}%;"></div></div>
        </div>
        <div class="mini-card" style="padding:7px 10px;">
          <div class="between" style="font-size:0.75rem;"><strong style="color:#fb7185;">😈 Evil 2v2 Team Race</strong><strong>${Math.round(enemyProgress)}%</strong></div>
          <div class="stat-bar-track" style="height:8px;margin-top:4px;"><div class="stat-bar-fill" style="width:${Math.round(enemyProgress)}%;background:#f43f5e;"></div></div>
        </div>
      </div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:center;">
        <div style="display:grid;grid-template-columns:repeat(9,1fr);width:min(92vw,420px);border:2.5px solid #facc15;border-radius:10px;overflow:hidden;">${cellsHtml}</div>
        <div class="stack" style="gap:8px;min-width:190px;">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button type="button" class="btn btn-primary" data-sud-num="${d}" style="font-size:1.15rem;font-weight:900;padding:10px 0;">${d}</button>`).join('')}
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" class="btn btn-gold btn-sm" id="sud-hint-btn" style="flex:1;" ${hintsLeft <= 0 ? 'disabled' : ''}>💡 Hint (${hintsLeft})</button>
            <button type="button" class="btn btn-ghost btn-sm" data-sud-num="0">⌫ Clear</button>
          </div>
          <div class="dim" style="font-size:0.7rem;">Errors: ${mistakes} · Tap cell + number · PC Keys 1–9 · Dual Controllers Supported!</div>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="modal-card mg-cute-stage stack" style="max-width:860px;gap:8px;padding:12px 14px;background:linear-gradient(155deg,#181034,#080614);border-color:#38bdf8;">
      ${renderMgQolToolbarHtml({ gameId: 'arcade_sudoku_2v2', title: '🔢⚡ 2v2 Speed Sudoku Race', showCoopBar: false })}
      <div id="sud-root"></div>
    </div>
  `;

  const onSudContainerClick = (e) => {
    const cBtn = e.target.closest('[data-sud-cell]');
    if (cBtn) {
      const [r, c] = cBtn.getAttribute('data-sud-cell').split(',').map(Number);
      sel = { r, c };
      audio.playClick();
      renderSudoku();
      return;
    }
    const nBtn = e.target.closest('[data-sud-num]');
    if (nBtn) {
      placeDigit(sel.r, sel.c, Number(nBtn.getAttribute('data-sud-num')));
      return;
    }
    if (e.target.closest('#sud-hint-btn') && hintsLeft > 0) {
      hintsLeft -= 1;
      const target = !locked[sel.r][sel.c] ? [sel.r, sel.c] : null;
      if (target) placeDigit(target[0], target[1], solution[target[0]][target[1]]);
    }
  };
  container.addEventListener('click', onSudContainerClick);
  const onKeyDown = (e) => {
    if (finished || paused) return;
    if (e.key >= '1' && e.key <= '9') placeDigit(sel.r, sel.c, Number(e.key));
    else if (e.key === 'Backspace' || e.key === '0') placeDigit(sel.r, sel.c, 0);
    else if (e.key === 'ArrowUp') { sel.r = (sel.r + 8) % 9; renderSudoku(); }
    else if (e.key === 'ArrowDown') { sel.r = (sel.r + 1) % 9; renderSudoku(); }
    else if (e.key === 'ArrowLeft') { sel.c = (sel.c + 8) % 9; renderSudoku(); }
    else if (e.key === 'ArrowRight') { sel.c = (sel.c + 1) % 9; renderSudoku(); }
  };
  window.addEventListener('keydown', onKeyDown);
  let padDigit = 1;
  gamepad.setMinigameHandler((slot, btn) => {
    const cur = slot === 1 ? sel2 : sel;
    if (btn === 'UP') cur.r = (cur.r + 8) % 9;
    else if (btn === 'DOWN') cur.r = (cur.r + 1) % 9;
    else if (btn === 'LEFT') cur.c = (cur.c + 8) % 9;
    else if (btn === 'RIGHT') cur.c = (cur.c + 1) % 9;
    else if (btn === 'RB') padDigit = (padDigit % 9) + 1;
    else if (btn === 'LB') padDigit = ((padDigit + 7) % 9) + 1;
    else if (btn === 'A') placeDigit(cur.r, cur.c, padDigit);
    else if (btn === 'Y' && hintsLeft > 0 && !locked[cur.r][cur.c]) { hintsLeft -= 1; placeDigit(cur.r, cur.c, solution[cur.r][cur.c]); }
    renderSudoku();
  });

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_sudoku_2v2',
    gameTitle: '2v2 Speed Sudoku',
    onPauseToggle: () => { paused = !paused; return paused; },
    onRestart: () => mountSudoku2v2(container, opts)
  });
  activeCleanup = () => {
    finished = true;
    clearInterval(tickTimer);
    window.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('click', onSudContainerClick);
    gamepad.setMinigameHandler(null);
    try { sudokuHype.destroy(); } catch {}
    try { unbindQol(); } catch {}
  };
  renderSudoku();
}

// =========================================================================
// 3. 🧹✨ 2v2 CHORE RUSH CO-OP (TIDYING & CLEANING ROOM ARENA!)
// =========================================================================
export function mountChoreRush2v2(container, opts = {}) {
  cleanupChessSudokuChoreGames();
  const finishCb = getFinishCb(opts);
  const p1Name = opts.p1Name || 'Player 1';
  const choreAlly = getActiveAiCompanion();
  const p2Name = opts.p2Name || choreAlly?.name?.split(' ')[0] || 'Partner';
  const mmr = Number(opts.teamMmr || opts.skillCalibration?.mmr || 1000);
  const diff = getUniversalMmrDifficulty(mmr);
  const choreHype = createAllyHypeSession({
    allyName: choreAlly?.name || p2Name,
    allyIcon: choreAlly?.flag || '🧹',
    allyCharId: choreAlly?.id || null,
    isAiAlly: true,
    hasOpponents: true,
    gameId: 'arcade_chore_2v2',
    announceStart: true
  });
  let choreMilestone = 0;
  let choreLowTimeCalled = false;

  const W = 940;
  const H = 520;
  // Drop Stations inside the cozy apartment!
  const STATIONS = [
    { id: 'hamper',    name: 'Laundry Hamper', icon: '🧺', x: 95,      y: 95,      col: '#38bdf8' },
    { id: 'sink',      name: 'Kitchen Sink',   icon: '🚰', x: W - 95,  y: 95,      col: '#4ade80' },
    { id: 'bookshelf', name: 'Bookshelf',      icon: '📚', x: 95,      y: H - 90,  col: '#facc15' },
    { id: 'trash',     name: 'Recycling Bin',  icon: '♻️', x: W - 95,  y: H - 90,  col: '#c084fc' }
  ];
  const MESS_TYPES = [
    { kind: 'laundry', icon: '👕', target: 'hamper',    pts: 10, instant: false, label: 'Laundry → Hamper' },
    { kind: 'dish',    icon: '🍽️', target: 'sink',      pts: 10, instant: false, label: 'Dish → Sink' },
    { kind: 'book',    icon: '📖', target: 'bookshelf', pts: 10, instant: false, label: 'Book → Shelf' },
    { kind: 'wrapper', icon: '🥤', target: 'trash',     pts: 9,  instant: false, label: 'Cup → Recycling' },
    { kind: 'dust',    icon: '💨', target: null,        pts: 8,  instant: true,  label: 'Vacuum Dust!' },
    { kind: 'spill',   icon: '💦', target: null,        pts: 9,  instant: true,  label: 'Mop Spill!' }
  ];

  const p1 = { x: W * 0.42, y: H * 0.5, carry: null, col: '#38bdf8', name: p1Name };
  const p2 = { x: W * 0.58, y: H * 0.5, carry: null, col: '#f472b6', name: p2Name };
  const messes = [];
  const sparkles = [];
  let teamSparkle = 0; // 0..100%!
  let enemySparkle = 0;
  let bedMade = false;
  let clockLeft = 75;
  let paused = false;
  let finished = false;
  let rafId = 0;
  let pointerGoal = null;

  function spawnMess(count = 1) {
    for (let i = 0; i < count; i++) {
      const m = MESS_TYPES[Math.floor(Math.random() * MESS_TYPES.length)];
      messes.push({
        ...m,
        x: 165 + Math.random() * (W - 330),
        y: 120 + Math.random() * (H - 240)
      });
    }
  }
  spawnMess(12);

  container.innerHTML = `
    <div class="modal-card mg-cute-stage stack" style="max-width:1020px;gap:8px;padding:12px 14px;background:linear-gradient(155deg,#1d1430,#090714);border-color:#4ade80;">
      ${renderMgQolToolbarHtml({ gameId: 'arcade_chore_2v2', title: '🧹✨ 2v2 Chore Rush Co-Op — Clean & Tidy The Room!', showCoopBar: false })}
      <div class="between mg-hud" style="gap:8px;flex-wrap:wrap;font-size:0.8rem;">
        <div class="row" style="gap:8px;flex-wrap:wrap;">
          <span class="tag tag-emerald" id="ch-team">✨ Your Room: 0% Clean</span>
          <span class="tag tag-crimson" id="ch-enemy">😈 Rival Team: 0% Clean</span>
          <span class="tag tag-gold" id="ch-clock">⏱️ 75s</span>
        </div>
        <span class="dim" style="font-size:0.7rem;">Walk over 💨/💦 to Clean · Pick up 👕/🍽️/📖/🥤 &amp; drop at matching corner · Make 🛏️ Bed (+14%)!</span>
      </div>
      <div style="position:relative;width:100%;aspect-ratio:940/520;max-height:64vh;border-radius:12px;overflow:hidden;border:1.5px solid rgba(74,222,128,0.5);background:#2c2238;">
        <canvas id="ch-canvas" class="mg-canvas" width="${W}" height="${H}" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>
      </div>
    </div>
  `;
  applyGameOrientation('landscape', 'arcade_chore_2v2');
  const canvas = container.querySelector('#ch-canvas');
  const ctx = canvas.getContext('2d');
  const keys = {};
  const onKeyDown = (e) => { keys[e.code] = true; };
  const onKeyUp = (e) => { keys[e.code] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    pointerGoal = { x: ((e.clientX - r.left) / Math.max(1, r.width)) * W, y: ((e.clientY - r.top) / Math.max(1, r.height)) * H };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons > 0 || e.pointerType === 'touch') {
      const r = canvas.getBoundingClientRect();
      pointerGoal = { x: ((e.clientX - r.left) / Math.max(1, r.width)) * W, y: ((e.clientY - r.top) / Math.max(1, r.height)) * H };
    }
  });

  gamepad.clearFocus?.();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { paused = !paused; audio.playClick(); }
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_chore_2v2',
    gameTitle: '2v2 Chore Rush Co-Op',
    onPauseToggle: () => { paused = !paused; return paused; },
    onRestart: () => mountChoreRush2v2(container, opts)
  });
  activeCleanup = () => {
    finished = true;
    gamepad.setMinigameHandler(null);
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    try { choreHype.destroy(); } catch {}
    try { unbindQol(); } catch {}
    releaseGameOrientation();
  };

  function addSparkle(x, y, text) {
    sparkles.push({ x, y, text, life: 1.0 });
  }

  function stepCleanerInteractions(pl) {
    // Check unmade center bed!
    if (!bedMade && Math.hypot(pl.x - W * 0.5, pl.y - 90) < 48) {
      bedMade = true;
      teamSparkle = Math.min(100, teamSparkle + 14);
      addSparkle(W * 0.5, 72, '🛏️ BED MADE +14%!');
      audio.playSuccess();
      choreHype.onGoodMove({ kind: 'big_play', forceFlirt: true });
    }
    // Check drop station if carrying
    if (pl.carry) {
      const st = STATIONS.find((s) => s.id === pl.carry.target);
      if (st && Math.hypot(pl.x - st.x, pl.y - st.y) < 54) {
        teamSparkle = Math.min(100, teamSparkle + pl.carry.pts);
        addSparkle(st.x, st.y - 18, `✨ +${pl.carry.pts}%!`);
        pl.carry = null;
        audio.playSuccess();
        if (messes.length < 7) spawnMess(2);
      }
      return;
    }
    // Otherwise pick up or clean nearest mess!
    for (let i = messes.length - 1; i >= 0; i--) {
      const m = messes[i];
      if (Math.hypot(pl.x - m.x, pl.y - m.y) < 34) {
        if (m.instant) {
          teamSparkle = Math.min(100, teamSparkle + m.pts);
          addSparkle(m.x, m.y - 10, `✨ CLEAN +${m.pts}%`);
          messes.splice(i, 1);
          audio.playSpark();
          if (messes.length < 7) spawnMess(2);
        } else {
          pl.carry = m;
          messes.splice(i, 1);
          audio.playClick();
        }
        break;
      }
    }
  }

  function endChore(won) {
    if (finished) return;
    finished = true;
    gamepad.setMinigameHandler(null);
    recordMatchStreakOutcome('arcade_chore_2v2', won);
    if (won) { burstGoldConfetti(); screenAuraFlash('gold'); choreHype.onVictory(); }
    else { choreHype.onDefeat(); }
    const pct = clamp(won ? Math.round(78 + (clockLeft / 75) * 22) : Math.round(teamSparkle * 0.62), 20, 100);
    setTimeout(() => {
      finishCb({
        won, score: pct, pct, playerScore: Math.round(teamSparkle), opponentScore: Math.round(enemySparkle), grade: gradeFromScore(pct), streakRecorded: true,
        mmrTaskId: 'arcade_chore_2v2',
        outcomeSummary: won
          ? `🧹✨ 100% SPARKLE CLEAN! Your team tidied the whole room with ${Math.ceil(clockLeft)}s left!`
          : `🧹 Room reached ${Math.round(teamSparkle)}% Clean vs Rival ${Math.round(enemySparkle)}%`
      });
    }, 650);
  }

  let lastTs = performance.now();
  function tick(now) {
    if (finished) return;
    rafId = requestAnimationFrame(tick);
    const dt = safeFrameDt(now, lastTs);
    lastTs = now;

    if (!paused) {
      clockLeft = Math.max(0, clockLeft - dt);
      enemySparkle = Math.min(100, enemySparkle + (1.25 + diff.enemySpeedMult * 0.55) * dt);

      // P1 Move (WASD + Pad 0 Stick & D-Pad + Dash [B/Shift] + Touch/Click Goal)
      const pad0 = readXboxSplitPad(0);
      let vx1 = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
      let vy1 = (keys['KeyS'] ? 1 : 0) - (keys['KeyW'] ? 1 : 0);
      const p0x = pad0.connected ? (Math.abs(pad0.lx) > 0.14 ? pad0.lx : ((pad0.dpadRight ? 1 : 0) - (pad0.dpadLeft ? 1 : 0))) : 0;
      const p0y = pad0.connected ? (Math.abs(pad0.ly) > 0.14 ? pad0.ly : ((pad0.dpadDown ? 1 : 0) - (pad0.dpadUp ? 1 : 0))) : 0;
      if (Math.hypot(p0x, p0y) > 0.1) { vx1 = p0x; vy1 = p0y; pointerGoal = null; }
      else if (Math.hypot(vx1, vy1) > 0.1) pointerGoal = null;
      else if (pointerGoal) {
        const dx = pointerGoal.x - p1.x; const dy = pointerGoal.y - p1.y; const d = Math.hypot(dx, dy);
        if (d > 10) { vx1 = dx / d; vy1 = dy / d; } else pointerGoal = null;
      }
      const spd1 = (pad0.b || keys['ShiftLeft'] || keys['ShiftRight']) ? 380 : 285;
      const m1 = Math.hypot(vx1, vy1) || 1;
      if (Math.hypot(vx1, vy1) > 0.05) {
        p1.x = clamp(p1.x + (vx1 / Math.max(1, m1)) * spd1 * dt, 36, W - 36);
        p1.y = clamp(p1.y + (vy1 / Math.max(1, m1)) * spd1 * dt, 36, H - 36);
      }

      // P2 Move (Pad 1 Stick & D-Pad + Arrows/IJKL + Smart Tidy AI Ally!)
      const pad1 = readXboxSplitPad(1);
      let vx2 = (keys['ArrowRight'] || keys['KeyL'] ? 1 : 0) - (keys['ArrowLeft'] || keys['KeyJ'] ? 1 : 0);
      let vy2 = (keys['ArrowDown'] || keys['KeyK'] ? 1 : 0) - (keys['ArrowUp'] || keys['KeyI'] ? 1 : 0);
      const p1x = pad1.connected ? (Math.abs(pad1.lx) > 0.14 ? pad1.lx : ((pad1.dpadRight ? 1 : 0) - (pad1.dpadLeft ? 1 : 0))) : 0;
      const p1y = pad1.connected ? (Math.abs(pad1.ly) > 0.14 ? pad1.ly : ((pad1.dpadDown ? 1 : 0) - (pad1.dpadUp ? 1 : 0))) : 0;
      if (Math.hypot(p1x, p1y) > 0.1) { vx2 = p1x; vy2 = p1y; }
      const spd2 = pad1.b ? 380 : 285;
      if (Math.hypot(vx2, vy2) > 0.08 || pad1.connected) {
        const m2 = Math.hypot(vx2, vy2) || 1;
        p2.x = clamp(p2.x + (vx2 / Math.max(1, m2)) * spd2 * dt, 36, W - 36);
        p2.y = clamp(p2.y + (vy2 / Math.max(1, m2)) * spd2 * dt, 36, H - 36);
      } else {
        // Smart AI Ally tidies up right beside you!
        let goal = null;
        if (p2.carry) goal = STATIONS.find((s) => s.id === p2.carry.target);
        else if (!bedMade) goal = { x: W * 0.5, y: 90 };
        else goal = messes.sort((a, b) => Math.hypot(a.x - p2.x, a.y - p2.y) - Math.hypot(b.x - p2.x, b.y - p2.y))[0];
        if (goal) {
          const dx = goal.x - p2.x; const dy = goal.y - p2.y; const d = Math.hypot(dx, dy) || 1;
          p2.x = clamp(p2.x + (dx / d) * 205 * dt, 36, W - 36);
          p2.y = clamp(p2.y + (dy / d) * 205 * dt, 36, H - 36);
        }
      }

      stepCleanerInteractions(p1);
      stepCleanerInteractions(p2);
      for (let i = sparkles.length - 1; i >= 0; i--) { sparkles[i].life -= dt; sparkles[i].y -= 28 * dt; if (sparkles[i].life <= 0) sparkles.splice(i, 1); }

      if (teamSparkle >= 35 && choreMilestone < 1) { choreMilestone = 1; choreHype.onKill({ count: 1, allowSingleFlirt: true }); }
      else if (teamSparkle >= 70 && choreMilestone < 2) { choreMilestone = 2; choreHype.onKill({ count: 2, allowSingleFlirt: true }); }
      if (clockLeft <= 10 && !choreLowTimeCalled) { choreLowTimeCalled = true; choreHype.tactical('match_low_time'); }

      if (teamSparkle >= 100) { endChore(true); return; }
      if (enemySparkle >= 100 || clockLeft <= 0) { endChore(teamSparkle >= enemySparkle); return; }
    }

    // Draw Cozy Hardwood Apartment Floor
    ctx.fillStyle = '#362742';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // Cozy Center Rug
    ctx.fillStyle = 'rgba(244,114,182,0.14)';
    ctx.strokeStyle = 'rgba(250,204,21,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 150, H * 0.5 - 80, 300, 160, 18); ctx.fill(); ctx.stroke();

    // Bed at Top Center
    ctx.fillStyle = bedMade ? 'rgba(34,197,94,0.35)' : 'rgba(244,63,94,0.35)';
    ctx.strokeStyle = bedMade ? '#4ade80' : '#fb7185'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 56, 56, 112, 62, 10); ctx.fill(); ctx.stroke();
    ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🛏️', W * 0.5, 82);
    ctx.font = '800 10px sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(bedMade ? 'TIDY ✓' : 'MAKE BED!', W * 0.5, 106);

    // 4 Corner Stations
    for (const st of STATIONS) {
      const highlight = p1.carry?.target === st.id || p2.carry?.target === st.id;
      ctx.fillStyle = highlight ? 'rgba(250,204,21,0.35)' : 'rgba(15,23,42,0.78)';
      ctx.strokeStyle = highlight ? '#fde047' : st.col; ctx.lineWidth = highlight ? 3 : 2;
      ctx.beginPath(); ctx.roundRect(st.x - 52, st.y - 34, 104, 68, 12); ctx.fill(); ctx.stroke();
      ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(st.icon, st.x, st.y - 6);
      ctx.font = '800 10px sans-serif'; ctx.fillStyle = '#f8fafc';
      ctx.fillText(st.name, st.x, st.y + 19);
    }

    // Scattered Messes
    for (const m of messes) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath(); ctx.arc(m.x, m.y, 18, 0, Math.PI * 2); ctx.fill();
      ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(m.icon, m.x, m.y);
    }

    // Cleaners P1 & P2
    for (const pl of [p1, p2]) {
      ctx.fillStyle = pl.col;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(pl.x, pl.y, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(pl.carry ? pl.carry.icon : '🧹', pl.x, pl.y);
      ctx.font = '800 10px sans-serif'; ctx.fillStyle = '#fff';
      ctx.fillText(pl.name.slice(0, 8), pl.x, pl.y + 30);
    }

    // Floating Sparkles
    for (const sp of sparkles) {
      ctx.globalAlpha = clamp(sp.life, 0, 1);
      ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
      ctx.fillText(sp.text, sp.x, sp.y);
    }
    ctx.globalAlpha = 1;

    const tEl = container.querySelector('#ch-team');
    const eEl = container.querySelector('#ch-enemy');
    const cEl = container.querySelector('#ch-clock');
    if (tEl) tEl.textContent = `✨ Your Room: ${Math.round(teamSparkle)}% Clean`;
    if (eEl) eEl.textContent = `😈 Rival Team: ${Math.round(enemySparkle)}% Clean`;
    if (cEl) cEl.textContent = `⏱️ ${Math.ceil(clockLeft)}s`;
  }
  rafId = requestAnimationFrame(tick);
}
