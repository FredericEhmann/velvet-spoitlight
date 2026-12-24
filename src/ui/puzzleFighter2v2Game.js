// Velvet & Spotlight — 💎⚔️ SUPER PUZZLE FIGHTER 2v2 (AUTHENTIC 4-WELL CAPCOM-STYLE CO-OP!)
// Clean, real console-grade Super Puzzle Fighter II Turbo 2v2!
//   • 4 COMPLETELY SEPARATE 6×12 PUZZLE WELLS:
//       - P1 (Freder Seric) has his OWN well, OWN falling gem pair, OWN Next preview & OWN controls!
//       - P2 (GraxDRE on 2 Controllers, or Smart Same-MMR AI Partner in Solo) has her OWN separate well,
//         OWN separate falling gem pair, OWN Next preview & OWN controls — ZERO shared-piece mess!
//       - Rival 1 & Rival 2 each play on their own separate 6×12 wells on the right side!
//   • Authentic Capcom Mechanics:
//       - 4 Crisp Faceted Jewel Colors (Ruby, Sapphire, Emerald, Topaz)
//       - Fused 2×2+ Power Gems with golden shimmer borders for HUGE attack multipliers!
//       - Pulsing Round Crash Orbs (💥) + Rare Rainbow Diamond Gems (💎) that wipe an entire color!
//       - Multi-Step Gravity Chain Combos (CHAIN ×2, ×3, ×4+!) with animated cascade steps!
//       - Team Counter-Offset Shielding: Your combos cancel incoming Counter Gems for BOTH teammates first,
//         then blast numbered Counter Gems (5→4→3→2→1) onto the Rival Duo's boards!
//       - Clean Capcom Wall-Kicks + 1-Column Tunnel Double-Tap 180° Flip + Full Ghost Drop Previews!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getArenaAiProfile } from '../engine/teamArenaMmr.js';
import { getActiveArenaMatch, getActiveP2SeatBadge, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import { getActiveSeasonTheme } from '../engine/seasonThemes.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const COLS = 6;
const ROWS = 12;
const WALL_KICK_OFFSETS = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0]];

const GEM_PALETTE = [
  { id: 0, name: 'RUBY',    hi: '#fca5a5', mid: '#ef4444', lo: '#991b1b', glow: '#f87171' },
  { id: 1, name: 'SAPPHIRE',hi: '#93c5fd', mid: '#3b82f6', lo: '#1d4ed8', glow: '#60a5fa' },
  { id: 2, name: 'EMERALD', hi: '#86efac', mid: '#22c55e', lo: '#15803d', glow: '#4ade80' },
  { id: 3, name: 'TOPAZ',   hi: '#fef08a', mid: '#eab308', lo: '#a16207', glow: '#facc15' }
];

let activePfCleanup = null;
export function cleanupPuzzleFighter2v2() {
  gamepad.setMinigameHandler(null);
  if (typeof activePfCleanup === 'function') {
    try { activePfCleanup(); } catch {}
    activePfCleanup = null;
  }
}

export function mountPuzzleFighter2v2(container, opts = {}) {
  cleanupPuzzleFighter2v2();
  gamepad.clearFocus?.();

  const {
    charDef = null,
    coop: rawCoop = false,
    p1Name: rawP1Prop = 'Freder Seric',
    p2Name: rawP2Prop = 'GraxDRE',
    skillCalibration = null,
    onComplete = null
  } = opts;

  const isTwoPads = () =>
    (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 ||
    getActiveArenaMatch?.()?.mode === 'xbox_2pad';

  const twoPadsInit = isTwoPads();
  const coop = Boolean(rawCoop || twoPadsInit);
  const firstAlly = (charDef?.name || 'GraxDRE').split(' ')[0];
  const p1Name = twoPadsInit ? 'Freder Seric' : (String(rawP1Prop || 'Freder Seric').trim() || 'Freder Seric');
  const p2Name = twoPadsInit ? 'GraxDRE' : (coop ? (String(rawP2Prop || 'GraxDRE').trim() || 'GraxDRE') : firstAlly);
  const p1Short = p1Name.split(/\s+/)[0].slice(0, 9);
  const p2Short = p2Name.split(/\s+/)[0].slice(0, 9);

  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_baby_puzzle', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || 1000);

  // Crisp 1200×570 Widescreen Arcade Layout:
  // [P1 Well (192w)] [P1 Next]  [P2 Well (192w)] [P2 Next]  [CENTER FIGHTER ARENA (196w)]  [R1 Next] [R1 Well] [R2 Next] [R2 Well]
  const W = 1200;
  const H = 568;
  const CELL = 34;
  const WELL_W = COLS * CELL; // 204
  const WELL_H = ROWS * CELL; // 408
  const TOP_Y = 92;

  const WELL_POS = [
    { x: 24,  nextX: 234, label: p1Short, accent: '#38bdf8', team: 'blue', slot: 0, isHumanInit: true },
    { x: 298, nextX: 508, label: p2Short, accent: '#34d399', team: 'blue', slot: 1, isHumanInit: twoPadsInit },
    { x: 698, nextX: 636, label: (evil1?.short || 'Rival 1').slice(0, 9), accent: '#fb7185', team: 'red', slot: 0, isHumanInit: false },
    { x: 972, nextX: 910, label: (evil2?.short || 'Rival 2').slice(0, 9), accent: '#c084fc', team: 'red', slot: 1, isHumanInit: false }
  ];

  // Shared fair piece generator helper per board so every board gets balanced Crash Gems & occasional Diamonds!
  function makePairBag(board) {
    board.dropCount += 1;
    // Every 24th drop grants a special Rainbow Diamond Gem!
    const isDiamond = board.dropCount > 0 && board.dropCount % 24 === 0;
    const crashBias = board.sinceCrash >= 3 ? 0.65 : 0.27;
    const aCrash = !isDiamond && Math.random() < crashBias;
    const bCrash = !isDiamond && !aCrash && Math.random() < crashBias;
    if (aCrash || bCrash || isDiamond) board.sinceCrash = 0;
    else board.sinceCrash += 1;

    return {
      x: 2,
      y: 0,
      rot: 0, // 0: b above a, 1: b right, 2: b below, 3: b left
      a: { col: Math.floor(Math.random() * 4), crash: aCrash, diamond: false, counter: 0 },
      b: { col: Math.floor(Math.random() * 4), crash: bCrash, diamond: isDiamond, counter: 0 },
      lastBlockedRotTs: 0,
      lockTimer: 0
    };
  }

  function makeBoard(cfg, idx) {
    const b = {
      idx,
      team: cfg.team,
      slot: cfg.slot,
      label: cfg.label,
      accent: cfg.accent,
      x: cfg.x,
      nextX: cfg.nextX,
      well: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
      active: null,
      next: null,
      dropCount: 0,
      sinceCrash: 0,
      dropAcc: 0,
      incomingQueue: [], // [{ col, counter }] waiting to drop after this board's next lock
      chainCount: 0,
      chainPauseT: 0,
      pendingPopMeta: null,
      koFlashT: 0,
      squeezeHintT: 0,
      score: 0,
      maxChain: 1,
      gemsCleared: 0,
      aiPlan: null,
      aiMoveCd: 0
    };
    b.active = makePairBag(b);
    b.next = makePairBag(b);
    return b;
  }

  const boards = WELL_POS.map((cfg, idx) => makeBoard(cfg, idx));
  const TEAM_MAX_HP = 250;
  let blueHp = TEAM_MAX_HP;
  let redHp = TEAM_MAX_HP;
  let blueScore = 0;
  let redScore = 0;
  let fighterAnim = { dir: 0, t: 0, label: '', color: '#fef08a' };
  let p2HumanTs = twoPadsInit ? performance.now() : 0;

  let animT = 0;
  let lastTs = performance.now();
  let paused = false;
  let finished = false;
  let raf = null;

  let sparks = [];
  let lightningArcs = [];
  let flyingOrbs = [];
  let callouts = [];

  function isP2Human() {
    if (isTwoPads()) return true;
    const s2 = getSeat2LiveControl({ p2HumanTs });
    if (s2.isHuman) {
      p2HumanTs = performance.now();
      return true;
    }
    return p2HumanTs > 0 && performance.now() - p2HumanTs < 12000;
  }

  function pairOffsets(rot) {
    if (rot === 0) return [0, -1];
    if (rot === 1) return [1, 0];
    if (rot === 2) return [0, 1];
    return [-1, 0];
  }

  function pairValid(well, x, y, rot) {
    const [ox, oy] = pairOffsets(rot);
    const pts = [[x, y], [x + ox, y + oy]];
    return pts.every(([cx, cy]) => cx >= 0 && cx < COLS && cy >= -1 && cy < ROWS && (cy < 0 || !well[cy][cx]));
  }

  function getLandingRow(well, col) {
    if (col < 0 || col >= COLS) return -1;
    let r = ROWS - 1;
    while (r >= 0 && well[r][col]) r -= 1;
    return r;
  }

  function applyGravity(well) {
    let moved = false;
    for (let c = 0; c < COLS; c++) {
      let writeR = ROWS - 1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (well[r][c]) {
          if (writeR !== r) {
            well[writeR][c] = well[r][c];
            well[r][c] = null;
            moved = true;
          }
          writeR -= 1;
        }
      }
    }
    return moved;
  }

  function findPowerGemRects(well) {
    const used = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const rects = [];
    const isNormalOf = (r, c, col) => {
      const cell = well[r]?.[c];
      return Boolean(cell && !cell.crash && !cell.diamond && !(cell.counter > 0) && cell.col === col && !used[r][c]);
    };
    while (true) {
      let best = null;
      for (let r = 0; r < ROWS - 1; r++) {
        for (let c = 0; c < COLS - 1; c++) {
          const cell = well[r][c];
          if (!cell || cell.crash || cell.diamond || cell.counter > 0 || used[r][c]) continue;
          const col = cell.col;
          let maxW = 0;
          while (c + maxW < COLS && isNormalOf(r, c + maxW, col)) maxW += 1;
          if (maxW < 2) continue;
          let curW = maxW;
          for (let h = 1; r + h - 1 < ROWS; h++) {
            let rowW = 0;
            while (rowW < curW && isNormalOf(r + h - 1, c + rowW, col)) rowW += 1;
            curW = rowW;
            if (curW < 2) break;
            if (h >= 2) {
              const area = curW * h;
              if (!best || area > best.area) best = { r, c, w: curW, h, col, area };
            }
          }
        }
      }
      if (!best) break;
      for (let rr = best.r; rr < best.r + best.h; rr++) {
        for (let cc = best.c; cc < best.c + best.w; cc++) used[rr][cc] = true;
      }
      rects.push(best);
    }
    return { rects, used };
  }

  function spawnPopSparks(cx, cy, colHex, count = 5) {
    const room = Math.max(0, 140 - sparks.length);
    const n = Math.min(count, room);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 75 + Math.random() * 165;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 55,
        col: colHex,
        size: 3 + Math.random() * 3.5,
        life: 0.72 + Math.random() * 0.28
      });
    }
  }

  function addCallout(text, x, y, col = '#fef08a', size = 15) {
    if (callouts.length >= 16) callouts.shift();
    callouts.push({ text, x, y, col, size, life: 1.35, maxLife: 1.35 });
  }

  function tryRotateBoard(board, dir = 1) {
    if (finished || paused || !board.active || board.chainPauseT > 0) return false;
    const pair = board.active;
    const nr = (pair.rot + dir + 4) % 4;
    for (let i = 0; i < WALL_KICK_OFFSETS.length; i++) {
      const [kx, ky] = WALL_KICK_OFFSETS[i];
      if (Math.abs(kx) === 2) {
        const midX = pair.x + Math.sign(kx);
        const midY = pair.y + ky;
        if (midX < 0 || midX >= COLS || (midY >= 0 && midY < ROWS && board.well[midY][midX])) continue;
      }
      if (pairValid(board.well, pair.x + kx, pair.y + ky, nr)) {
        pair.x += kx;
        pair.y += ky;
        pair.rot = nr;
        pair.lastBlockedRotTs = 0;
        if (board.team === 'blue') audio.playArcadeFoley('tetris_rotate');
        return true;
      }
    }
    // 1-Column tunnel 180° quick double-tap flip!
    const now = performance.now();
    if (pair.lastBlockedRotTs > 0 && now - pair.lastBlockedRotTs <= 500) {
      const tmp = pair.a;
      pair.a = pair.b;
      pair.b = tmp;
      pair.lastBlockedRotTs = 0;
      board.squeezeHintT = 0;
      if (board.team === 'blue') audio.playArcadeFoley('tetris_rotate');
      return true;
    }
    pair.lastBlockedRotTs = now;
    board.squeezeHintT = 0.65;
    return false;
  }

  function moveBoardPair(board, dx, dy) {
    if (finished || paused || !board.active || board.chainPauseT > 0) return false;
    const pair = board.active;
    if (pairValid(board.well, pair.x + dx, pair.y + dy, pair.rot)) {
      pair.x += dx;
      pair.y += dy;
      if (dx !== 0) pair.lastBlockedRotTs = 0;
      return true;
    }
    if (dy > 0) {
      lockBoardPair(board);
    }
    return false;
  }

  function hardDropBoard(board) {
    if (finished || paused || !board.active || board.chainPauseT > 0) return;
    while (pairValid(board.well, board.active.x, board.active.y + 1, board.active.rot)) {
      board.active.y += 1;
    }
    lockBoardPair(board);
  }

  function tickBoardCounters(board) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = board.well[r][c];
        if (cell && cell.counter > 0) {
          cell.counter -= 1;
          if (cell.counter === 0) {
            spawnPopSparks(board.x + c * CELL + CELL / 2, TOP_Y + r * CELL + CELL / 2, '#fef08a', 3);
          }
        }
      }
    }
  }

  function dropQueuedCounters(board) {
    if (!board.incomingQueue.length) return;
    const dropNow = board.incomingQueue.splice(0, 6); // Max 1 full row per turn so games stay fair & playable!
    dropNow.forEach((item, i) => {
      const col = (i + Math.floor(Math.random() * COLS)) % COLS;
      let targetC = col;
      if (board.well[0][targetC]) {
        const open = [];
        for (let c = 0; c < COLS; c++) if (!board.well[0][c]) open.push(c);
        if (!open.length) return;
        targetC = open[Math.floor(Math.random() * open.length)];
      }
      board.well[0][targetC] = { col: item.col, crash: false, diamond: false, counter: item.counter || 5 };
      applyGravity(board.well);
    });
  }

  function sendCounterAttack(fromBoard, count, dominantCol, damage, chainStep) {
    const oppBoards = boards.filter((b) => b.team !== fromBoard.team);
    const allyBoards = boards.filter((b) => b.team === fromBoard.team);
    let remaining = count;

    // 1. TRUE 2v2 TEAM SHIELDING: First offset/cancel incoming Counter Gems queued against YOUR team!
    let cancelled = 0;
    for (const ab of allyBoards) {
      while (remaining > 0 && ab.incomingQueue.length > 0) {
        ab.incomingQueue.shift();
        remaining -= 1;
        cancelled += 1;
      }
    }
    if (cancelled > 0) {
      addCallout(`🛡️ COUNTERED ${cancelled}!`, fromBoard.x + WELL_W / 2, TOP_Y + 38, '#38bdf8', 13);
    }

    // 2. Apply Team HP damage & fly glowing Counter Orbs across to opposing team's boards!
    if (fromBoard.team === 'blue') {
      redHp = Math.max(0, redHp - damage);
      blueScore += damage * 10;
      fighterAnim = {
        dir: 1,
        t: 0.95,
        label: chainStep >= 2 ? `⚡ ${fromBoard.label} CHAIN ×${chainStep}!!` : `💥 ${fromBoard.label} CRASH -${damage}!`,
        color: '#fef08a'
      };
    } else {
      blueHp = Math.max(0, blueHp - damage);
      redScore += damage * 10;
      fighterAnim = {
        dir: -1,
        t: 0.95,
        label: chainStep >= 2 ? `😈 ${fromBoard.label} CHAIN ×${chainStep}!` : `😈 ${fromBoard.label} HIT -${damage}!`,
        color: '#fb7185'
      };
    }

    if (remaining > 0 && oppBoards.length > 0) {
      const originX = fromBoard.x + WELL_W / 2;
      const originY = TOP_Y + WELL_H * 0.42;
      for (let i = 0; i < remaining; i++) {
        const tgt = oppBoards[i % oppBoards.length];
        const colIdx = i % 2 === 0 ? dominantCol : Math.floor(Math.random() * 4);
        flyingOrbs.push({
          sx: originX,
          sy: originY,
          ex: tgt.x + WELL_W / 2,
          ey: TOP_Y - 12,
          targetBoard: tgt,
          colIdx,
          t: -i * 0.06,
          hex: GEM_PALETTE[colIdx].mid
        });
      }
    }

    updateHud();
    if (blueHp <= 0 || redHp <= 0) {
      setTimeout(finishMatch, 520);
    }
  }

  // Runs ONE animated step of Crash / Diamond detonation (so multi-step chains animate visibly!)
  function stepBoardCrash(board) {
    const well = board.well;
    applyGravity(well);
    const { used: powerMask } = findPowerGemRects(well);
    const toPop = new Set();
    const links = [];

    // 1. Check Diamond Gem detonation first!
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = well[r][c];
        if (!cell || !cell.diamond) continue;
        toPop.add(`${r},${c}`);
        const below = r + 1 < ROWS ? well[r + 1][c] : null;
        if (below) {
          const tgtCol = below.col;
          for (let rr = 0; rr < ROWS; rr++) {
            for (let cc = 0; cc < COLS; cc++) {
              const g = well[rr][cc];
              if (g && g.col === tgtCol && !(g.counter > 0)) {
                toPop.add(`${rr},${cc}`);
                links.push({ x1: board.x + c * CELL + CELL / 2, y1: TOP_Y + r * CELL + CELL / 2, x2: board.x + cc * CELL + CELL / 2, y2: TOP_Y + rr * CELL + CELL / 2, col: GEM_PALETTE[tgtCol].glow });
              }
            }
          }
        }
      }
    }

    // 2. Check all Crash Orb detonations!
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = well[r][c];
        if (!cell || !cell.crash || cell.counter > 0) continue;
        const col = cell.col;
        const q = [[r, c]];
        const vis = new Set([`${r},${c}`]);
        const edges = [];
        while (q.length) {
          const [cr, cc] = q.shift();
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
            const nr = cr + dr;
            const nc = cc + dc;
            const k = `${nr},${nc}`;
            const nb = well[nr]?.[nc];
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !vis.has(k) && nb && nb.col === col && !(nb.counter > 0) && !nb.diamond) {
              vis.add(k);
              q.push([nr, nc]);
              edges.push({
                x1: board.x + cc * CELL + CELL / 2,
                y1: TOP_Y + cr * CELL + CELL / 2,
                x2: board.x + nc * CELL + CELL / 2,
                y2: TOP_Y + nr * CELL + CELL / 2,
                col: GEM_PALETTE[col].glow
              });
            }
          });
        }
        if (vis.size >= 2) {
          vis.forEach((k) => toPop.add(k));
          edges.forEach((e) => links.push(e));
        }
      }
    }

    if (toPop.size === 0) return false;

    board.chainCount += 1;
    board.maxChain = Math.max(board.maxChain, board.chainCount);
    let powerCells = 0;
    const tallies = [0, 0, 0, 0];
    let domCol = 0;

    toPop.forEach((k) => {
      const [r, c] = k.split(',').map(Number);
      const cell = well[r][c];
      if (!cell) return;
      tallies[cell.col] = (tallies[cell.col] || 0) + 1;
      if (tallies[cell.col] > tallies[domCol]) domCol = cell.col;
      if (powerMask[r][c]) powerCells += 1;
      const cx = board.x + c * CELL + CELL / 2;
      const cy = TOP_Y + r * CELL + CELL / 2;
      spawnPopSparks(cx, cy, GEM_PALETTE[cell.col].hi, 5);
      well[r][c] = null;
    });

    links.forEach((ln) => {
      lightningArcs.push({ ...ln, life: 0.36, maxLife: 0.36 });
    });

    applyGravity(well);
    board.gemsCleared += toPop.size;
    board.score += toPop.size * 50 * board.chainCount + powerCells * 40;

    const chainMult = 1 + (board.chainCount - 1) * 0.75;
    const rawDmg = Math.round((toPop.size * 4.5 + powerCells * 3.5) * chainMult);
    const sendCount = Math.min(10, Math.max(1, Math.round((toPop.size - 1) * 0.65 * chainMult + (powerCells >= 4 ? 2 : 0))));

    if (board.team === 'blue') {
      audio.playArcadeFoley('tetris_clear', Math.min(4, board.chainCount));
      if (board.chainCount >= 2 || toPop.size >= 6) {
        screenPunch(3);
        gamepad.rumble(board.chainCount >= 2 ? 'big' : 'tap');
      }
    } else {
      audio.playClick();
    }

    const popLabel = board.chainCount >= 2
      ? `🔥 CHAIN ×${board.chainCount}!! (+${toPop.size})`
      : powerCells >= 4
      ? `💎 POWER CRASH ×${toPop.size}!`
      : `💥 CRASH ×${toPop.size}!`;
    addCallout(popLabel, board.x + WELL_W / 2, TOP_Y + 86, board.chainCount >= 2 ? '#fde047' : board.accent, board.chainCount >= 2 ? 17 : 13);

    sendCounterAttack(board, sendCount, domCol, rawDmg, board.chainCount);
    board.chainPauseT = 0.28; // Crisp pause so next gravity chain step is clearly visible!
    return true;
  }

  function finishTurnAfterResolve(board) {
    // Only drop waiting Counter Gems if this turn did NOT trigger a crash (classic Puzzle Fighter rule!)
    if (board.chainCount === 0) {
      dropQueuedCounters(board);
    }
    board.chainCount = 0;
    board.active = board.next;
    board.next = makePairBag(board);
    board.dropAcc = 0;
    board.aiPlan = null;

    // Top-out check on spawn columns (cols 2..3)!
    if (!pairValid(board.well, board.active.x, board.active.y, board.active.rot)) {
      board.koFlashT = 1.2;
      addCallout(`💀 ${board.label} TOPPED OUT!!`, board.x + WELL_W / 2, TOP_Y + 120, '#fb7185', 16);
      audio.playWarning();
      screenPunch(5);
      // Huge KO damage & clear top 5 rows so game stays crisp until Team HP hits 0!
      if (board.team === 'blue') {
        blueHp = Math.max(0, blueHp - 85);
      } else {
        redHp = Math.max(0, redHp - 95);
      }
      for (let r = 0; r < 5; r++) board.well[r].fill(null);
      applyGravity(board.well);
      updateHud();
      if (blueHp <= 0 || redHp <= 0) {
        setTimeout(finishMatch, 520);
      }
    }
  }

  function lockBoardPair(board) {
    const pair = board.active;
    if (!pair) return;
    const [ox, oy] = pairOffsets(pair.rot);
    if (pair.y >= 0 && pair.y < ROWS) board.well[pair.y][pair.x] = pair.a;
    if (pair.y + oy >= 0 && pair.y + oy < ROWS) board.well[pair.y + oy][pair.x + ox] = pair.b;
    board.active = null;
    applyGravity(board.well);
    tickBoardCounters(board);
    board.chainCount = 0;
    const popped = stepBoardCrash(board);
    if (!popped) {
      finishTurnAfterResolve(board);
    }
  }

  // Smart, clean AI planner for Rival 1, Rival 2, and Solo P2 Ally (each plays their OWN real falling pair!)
  function computeAiPlacement(board, skill = 0.6) {
    const pair = board.active;
    if (!pair) return null;
    let best = null;
    for (let rot = 0; rot < 4; rot++) {
      const [ox, oy] = pairOffsets(rot);
      for (let x = 0; x < COLS; x++) {
        const bx = x + ox;
        if (bx < 0 || bx >= COLS) continue;
        // Simulate landing rows for A & B
        let rA = getLandingRow(board.well, x);
        let rB = getLandingRow(board.well, bx);
        if (ox === 0) {
          if (oy === -1) { rB = rA - 1; } else { rA = rB - 1; }
        }
        if (rA < 0 || rB < 0) continue;

        let score = 0;
        // Prefer lower stack height (avoid topping out col 2/3!)
        score += (rA + rB) * 1.4;
        if (x === 2 || x === 3) score -= (ROWS - Math.min(rA, rB)) * 0.9;

        const evalGem = (gx, gy, g) => {
          let s = 0;
          let sameAdj = 0;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
            const nb = board.well[gy + dr]?.[gx + dc];
            if (nb && !(nb.counter > 0) && nb.col === g.col) sameAdj += 1;
          });
          if (g.diamond) {
            const below = board.well[gy + 1]?.[gx];
            if (below) {
              let cnt = 0;
              for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (board.well[r][c]?.col === below.col) cnt += 1;
              s += cnt * 9;
            }
          } else if (g.crash) {
            s += sameAdj > 0 ? sameAdj * 16 + 10 : -4;
          } else {
            s += sameAdj * 7.5;
          }
          return s;
        };

        score += evalGem(x, rA, pair.a) + evalGem(bx, rB, pair.b);
        if (pair.a.col === pair.b.col && (pair.a.crash || pair.b.crash)) score += 9;
        // Slight organic skill noise so lower-MMR rivals play authentically human
        score += (Math.random() - 0.5) * (1.2 - skill) * 18;
        if (!best || score > best.score) best = { x, rot, score };
      }
    }
    return best || { x: 2, rot: 0, score: 0 };
  }

  function stepAiBoard(board, dt, skill) {
    if (!board.active || board.chainPauseT > 0) return;
    if (!board.aiPlan) board.aiPlan = computeAiPlacement(board, skill);
    board.aiMoveCd -= dt;
    if (board.aiMoveCd > 0) return;
    const stepDelay = Math.max(0.11, 0.34 - skill * 0.20);
    board.aiMoveCd = stepDelay;

    const plan = board.aiPlan;
    if (board.active.rot !== plan.rot) {
      tryRotateBoard(board, 1);
      return;
    }
    if (board.active.x < plan.x) {
      if (!moveBoardPair(board, 1, 0)) plan.x = board.active.x;
      return;
    }
    if (board.active.x > plan.x) {
      if (!moveBoardPair(board, -1, 0)) plan.x = board.active.x;
      return;
    }
    // Aligned! Drop smoothly down toward target!
    if (skill >= 0.65 && Math.random() < 0.45) {
      hardDropBoard(board);
    } else {
      moveBoardPair(board, 0, 1);
    }
  }

  // =========================================================================
  // BUILD CLEAN, FULL-WIDTH ARCADE UI SHELL
  // =========================================================================
  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;padding:10px 12px;border-color:rgba(56,189,248,0.68);background:linear-gradient(155deg,#120926,#070514);">
      <div class="between" style="margin-bottom:5px;gap:8px;flex-wrap:wrap;align-items:center;">
        <div class="row" style="gap:7px;flex-wrap:wrap;align-items:center;">
          <strong style="font-size:1.06rem;color:#fef08a;">💎⚔️ SUPER PUZZLE FIGHTER 2v2</strong>
          <span class="tag tag-emerald" id="pf-seat-badge" style="font-size:0.65rem;">${twoPadsInit ? '🎮🎮 2 Controllers · Separate P1 & P2 Boards!' : esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
          <span class="tag ${aiProf.tierCls}" style="font-size:0.65rem;">${esc(aiProf.badge)}</span>
        </div>
        <div class="row" style="gap:6px;">
          <button id="pf-finish-now" class="btn btn-ghost btn-xs">✓ Wrap Bout</button>
          <button class="btn btn-ghost btn-xs" data-close-modal>✕ Exit</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml({ showCoopBar: false })}

      <div style="position:relative;width:100%;margin-top:5px;">
        <canvas id="pf2v2-canvas" class="mg-canvas" width="${W}" height="${H}" style="width:100%;height:auto;display:block;border-radius:12px;border:2px solid rgba(56,189,248,0.45);"></canvas>
      </div>

      <div class="between" style="margin-top:6px;gap:8px;flex-wrap:wrap;font-size:0.71rem;color:#cbd5e1;">
        <span>🎮 <strong>Separate P1 &amp; P2 Wells:</strong> Stick/D-Pad Move · <strong>[A/X]</strong> Rotate CCW · <strong>[B]</strong> Rotate CW · <strong>[Up/RB/Space]</strong> Hard Drop · <strong>[Down]</strong> Soft Drop</span>
        <span>💥 Match <strong>Round Crash Orbs</strong> to same-color <strong>Jewels &amp; 2×2 Power Gems</strong> → Cancel Team Counters &amp; Blast Rivals!</span>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#pf2v2-canvas');
  const ctx = canvas.getContext('2d');
  const seatBadgeEl = container.querySelector('#pf-seat-badge');

  function updateHud() {
    if (seatBadgeEl) {
      seatBadgeEl.textContent = isP2Human()
        ? `🎮🎮 2P Separate Boards · ${p1Short} & ${p2Short}`
        : getActiveP2SeatBadge(aiProf.mmr);
    }
  }

  function finishMatch() {
    if (finished) return;
    finished = true;
    cleanupPuzzleFighter2v2();
    const won = blueHp >= redHp;
    const hpRatio = blueHp / TEAM_MAX_HP;
    const pct = Math.min(100, Math.max(42, Math.round((won ? 76 : 42) + hpRatio * 24)));
    const margin = Math.round(blueHp - redHp);
    if (won) {
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 32);
      screenAuraFlash('gold');
      audio.playSuccess();
    } else {
      audio.playWarning();
    }
    onComplete?.({
      kind: 'arcade_baby_puzzle',
      pct,
      grade: gradeFromScore(pct),
      won,
      scoreMargin: margin,
      teamScore: Math.round(blueHp),
      enemyScore: Math.round(redHp),
      outcomeSummary: won
        ? `💎🏆 ${p1Short} & ${p2Short} WON Super Puzzle Fighter 2v2 (${Math.round(blueHp)} HP left · Max Chain ×${Math.max(boards[0].maxChain, boards[1].maxChain)})!`
        : `😈 ${evil1?.short || 'Rival 1'} & ${evil2?.short || 'Rival 2'} took the bout (${Math.round(redHp)} HP left) — build 2×2 Power Gems & chains!`,
      streak: won ? 3 : 1,
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_baby_puzzle',
    gameTitle: 'Super Puzzle Fighter 2v2',
    charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountPuzzleFighter2v2(container, opts)
  });

  container.querySelector('#pf-finish-now')?.addEventListener('click', finishMatch);

  // Clean Independent Keyboard Controls (P1 WASD+Space, P2 Arrows+Enter/Shift!)
  const onKey = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'p') { paused = !paused; return; }
    if (paused) return;
    // P1 Board (Board 0)
    if (k === 'a') { e.preventDefault(); moveBoardPair(boards[0], -1, 0); }
    else if (k === 'd') { e.preventDefault(); moveBoardPair(boards[0], 1, 0); }
    else if (k === 's') { e.preventDefault(); moveBoardPair(boards[0], 0, 1); }
    else if (k === 'w' || k === 'q') { e.preventDefault(); tryRotateBoard(boards[0], -1); }
    else if (k === 'e') { e.preventDefault(); tryRotateBoard(boards[0], 1); }
    else if (e.code === 'Space') { e.preventDefault(); hardDropBoard(boards[0]); }
    // P2 Board (Board 1 — lets 2 keyboard players OR P2 human play independently!)
    else if (e.key === 'ArrowLeft') { e.preventDefault(); p2HumanTs = performance.now(); moveBoardPair(boards[1], -1, 0); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); p2HumanTs = performance.now(); moveBoardPair(boards[1], 1, 0); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); p2HumanTs = performance.now(); moveBoardPair(boards[1], 0, 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); p2HumanTs = performance.now(); tryRotateBoard(boards[1], 1); }
    else if (e.code === 'Enter' || e.key === '/') { e.preventDefault(); p2HumanTs = performance.now(); hardDropBoard(boards[1]); }
    else if (e.code === 'ShiftRight') { e.preventDefault(); p2HumanTs = performance.now(); tryRotateBoard(boards[1], -1); }
  };
  window.addEventListener('keydown', onKey);

  // Clean Independent 2-Controller Handler! Slot 0 -> Board 0 (P1), Slot 1 -> Board 1 (P2)!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      if (paused) return;
      const bIdx = slot === 1 ? 1 : 0;
      if (slot === 1) p2HumanTs = performance.now();
      const targetBoard = boards[bIdx];
      if (btn === 'LEFT') moveBoardPair(targetBoard, -1, 0);
      else if (btn === 'RIGHT') moveBoardPair(targetBoard, 1, 0);
      else if (btn === 'DOWN') moveBoardPair(targetBoard, 0, 1);
      else if (btn === 'UP' || btn === 'RB') hardDropBoard(targetBoard);
      else if (btn === 'A' || btn === 'X') tryRotateBoard(targetBoard, -1);
      else if (btn === 'B' || btn === 'Y') tryRotateBoard(targetBoard, 1);
    },
    { dasMs: 130, arrMs: 42, noRepeatDirs: ['UP'] }
  );

  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    if (finished || paused) return;
    p2HumanTs = performance.now();
    const b = boards[1];
    if (btn === 'LEFT') moveBoardPair(b, -1, 0);
    else if (btn === 'RIGHT') moveBoardPair(b, 1, 0);
    else if (btn === 'DOWN') moveBoardPair(b, 0, 1);
    else if (btn === 'A' || btn === 'X') tryRotateBoard(b, -1);
    else if (btn === 'B') tryRotateBoard(b, 1);
    else if (btn === 'Y' || btn === 'UP') hardDropBoard(b);
  });

  // Touch drag/tap support on P1 board for phone players!
  let touchStartX = 0;
  let touchStartY = 0;
  const onPointerDown = (e) => {
    if (finished || paused || e.pointerType !== 'touch') return;
    touchStartX = e.clientX;
    touchStartY = e.clientY;
  };
  const onPointerUp = (e) => {
    if (finished || paused || e.pointerType !== 'touch') return;
    const dx = e.clientX - touchStartX;
    const dy = e.clientY - touchStartY;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) tryRotateBoard(boards[0], 1);
    else if (Math.abs(dx) > Math.abs(dy)) moveBoardPair(boards[0], dx > 0 ? 1 : -1, 0);
    else if (dy > 28) hardDropBoard(boards[0]);
  };
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);

  // =========================================================================
  // CRISP CAPCOM-GRADE FACETED GEM, POWER GEM & CRASH ORB RENDERING!
  // =========================================================================
  function drawFacetedGem(px, py, size, colIdx) {
    const pal = GEM_PALETTE[colIdx] || GEM_PALETTE[0];
    const pad = 2;
    const s = size - pad * 2;
    const x = px + pad;
    const y = py + pad;
    const b = Math.max(4, s * 0.22);
    ctx.save();
    // Rich 4-quadrant jewel bevel cut (Capcom arcade crystal style!)
    const g = ctx.createLinearGradient(x, y, x + s, y + s);
    g.addColorStop(0, pal.hi);
    g.addColorStop(0.45, pal.mid);
    g.addColorStop(1, pal.lo);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, 6);
    ctx.fill();

    // Top bright crown bevel & left catchlight bevel
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + s - 2, y + 2);
    ctx.lineTo(x + s - b, y + b);
    ctx.lineTo(x + b, y + b);
    ctx.closePath();
    ctx.fill();

    // Bottom deep jewel refraction bevel
    ctx.fillStyle = 'rgba(8, 4, 22, 0.30)';
    ctx.beginPath();
    ctx.moveTo(x + b, y + s - b);
    ctx.lineTo(x + s - b, y + s - b);
    ctx.lineTo(x + s - 2, y + s - 2);
    ctx.lineTo(x + 2, y + s - 2);
    ctx.closePath();
    ctx.fill();

    // Inner gleaming crystal table facet
    const tg = ctx.createLinearGradient(x + b, y + b, x + s - b, y + s - b);
    tg.addColorStop(0, 'rgba(255,255,255,0.38)');
    tg.addColorStop(0.55, 'rgba(255,255,255,0.12)');
    tg.addColorStop(1, 'rgba(255,255,255,0.26)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.roundRect(x + b, y + b, s - b * 2, s - b * 2, 3);
    ctx.fill();

    // Top-left specular highlight + tiny crisp crystal star dot
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 3, s * 0.44, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + s * 0.78, y + s * 0.24, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, 6);
    ctx.stroke();
    ctx.restore();
  }

  function drawPowerGemRect(ox, rect) {
    const pal = GEM_PALETTE[rect.col];
    const px = ox + rect.c * CELL + 2;
    const py = TOP_Y + rect.r * CELL + 2;
    const pw = rect.w * CELL - 4;
    const ph = rect.h * CELL - 4;
    const shimmer = 0.5 + Math.sin(animT * 6.5 + rect.c + rect.r) * 0.5;
    ctx.save();
    // Outer soft power gem aura
    ctx.fillStyle = pal.glow;
    ctx.globalAlpha = 0.16 + shimmer * 0.12;
    ctx.beginPath();
    ctx.roundRect(px - 3, py - 3, pw + 6, ph + 6, 11);
    ctx.fill();
    ctx.globalAlpha = 1;

    const g = ctx.createLinearGradient(px, py, px + pw, py + ph);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.18, pal.hi);
    g.addColorStop(0.55, pal.mid);
    g.addColorStop(1, pal.lo);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 9);
    ctx.fill();

    // Inner gleaming crystal table + diagonal light sweep!
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.beginPath();
    ctx.roundRect(px + 8, py + 8, pw - 16, ph - 16, 5);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 2, pw - 4, ph - 4, 8);
    ctx.clip();
    const sweepX = px - pw + ((animT * 90 + rect.c * 35) % (pw * 2.6));
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.beginPath();
    ctx.moveTo(sweepX, py);
    ctx.lineTo(sweepX + 18, py);
    ctx.lineTo(sweepX - 8, py + ph);
    ctx.lineTo(sweepX - 26, py + ph);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Shimmering Gold Power Border
    ctx.strokeStyle = shimmer > 0.5 ? '#fef08a' : '#facc15';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(px + 1, py + 1, pw - 2, ph - 2, 8);
    ctx.stroke();

    // Size Multiplier badge (2×2, 3×2, etc.)
    ctx.fillStyle = '#fef9c3';
    ctx.font = '900 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.88)';
    ctx.shadowBlur = 5;
    ctx.fillText(`★${rect.w}×${rect.h}`, px + pw / 2, py + ph / 2);
    ctx.restore();
  }

  function drawCrashOrb(cx, cy, size, colIdx, alpha = 1) {
    const pal = GEM_PALETTE[colIdx] || GEM_PALETTE[0];
    const r = size * 0.40;
    const pulse = 1 + Math.sin(animT * 9) * 0.08;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    // Outer radiant orb glow
    const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.35);
    halo.addColorStop(0, '#ffffff');
    halo.addColorStop(0.55, pal.glow);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Crisp spherical orb
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 2, 0, 0, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, pal.hi);
    g.addColorStop(0.85, pal.mid);
    g.addColorStop(1, pal.lo);
    ctx.fillStyle = g;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner rotating sparkle cross
    ctx.rotate(animT * 3.2);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, 0); ctx.lineTo(r * 0.55, 0);
    ctx.moveTo(0, -r * 0.55); ctx.lineTo(0, r * 0.55);
    ctx.stroke();
    ctx.restore();
  }

  function drawDiamondGem(cx, cy, size) {
    const r = size * 0.44;
    const hue = (animT * 180) % 360;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = `hsl(${hue}, 92%, 72%)`;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.9, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.42, 0);
    ctx.lineTo(0, r * 0.55);
    ctx.lineTo(-r * 0.42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCounterBlock(px, py, size, colIdx, count) {
    const pal = GEM_PALETTE[colIdx] || GEM_PALETTE[0];
    const urgent = count <= 1;
    ctx.save();
    ctx.fillStyle = '#141224';
    ctx.strokeStyle = urgent ? '#fde047' : pal.mid;
    ctx.lineWidth = urgent ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 2, size - 4, size - 4, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.lo;
    ctx.globalAlpha = urgent ? 0.72 : 0.48;
    ctx.beginPath();
    ctx.roundRect(px + 5, py + 5, size - 10, size - 10, 4);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.font = '900 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = urgent ? '#fef08a' : '#ffffff';
    ctx.fillText(String(count), px + size / 2, py + size / 2 + 1);
    ctx.restore();
  }

  function drawGemCell(px, py, size, cell) {
    if (cell.diamond) drawDiamondGem(px + size / 2, py + size / 2, size);
    else if (cell.counter > 0) drawCounterBlock(px, py, size, cell.col, cell.counter);
    else if (cell.crash) drawCrashOrb(px + size / 2, py + size / 2, size, cell.col);
    else drawFacetedGem(px, py, size, cell.col);
  }

  function drawSingleBoard(board) {
    const ox = board.x;
    const isDanger = Boolean(board.well[2]?.[2] || board.well[2]?.[3]);

    // Header Badge directly above well (Player Name + Seat Mode + Incoming Counter Alert!)
    ctx.save();
    const isHumanSeat = board.team === 'blue' && (board.slot === 0 || isP2Human());
    const seatTag = board.team === 'blue'
      ? (board.slot === 0 ? `👑 P1 · ${board.label}` : isHumanSeat ? `🎮 P2 · ${board.label}` : `🤖 AI · ${board.label}`)
      : `😈 ${board.label}`;
    ctx.fillStyle = 'rgba(12, 10, 28, 0.92)';
    ctx.strokeStyle = board.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(ox, 42, WELL_W, 38, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = board.accent;
    ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(seatTag, ox + WELL_W / 2, 55);

    // Incoming Counter Warning Bar right under player name!
    const qCnt = board.incomingQueue.length;
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = qCnt > 0 ? '#fda4af' : '#94a3b8';
    ctx.fillText(
      qCnt > 0 ? `⚠️ ${qCnt} COUNTER${qCnt > 1 ? 'S' : ''} INCOMING!` : `SCORE: ${board.score}`,
      ox + WELL_W / 2,
      71
    );
    ctx.restore();

    // Crisp Dark Arcade Well Frame with outer neon halo glow
    ctx.save();
    ctx.strokeStyle = board.koFlashT > 0 ? 'rgba(239,68,68,0.45)' : board.accent;
    ctx.globalAlpha = isDanger ? 0.42 : 0.22;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(ox - 4, TOP_Y - 4, WELL_W + 8, WELL_H + 8, 12);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const wellBg = ctx.createLinearGradient(ox, TOP_Y, ox, TOP_Y + WELL_H);
    wellBg.addColorStop(0, 'rgba(10, 8, 26, 0.96)');
    wellBg.addColorStop(1, 'rgba(16, 12, 36, 0.96)');
    ctx.fillStyle = wellBg;
    ctx.strokeStyle = board.koFlashT > 0 ? '#ef4444' : isDanger ? `rgba(248, 113, 113, ${0.55 + Math.sin(animT * 12) * 0.45})` : board.accent;
    ctx.lineWidth = isDanger ? 3.2 : 2.4;
    ctx.beginPath();
    ctx.roundRect(ox - 3, TOP_Y - 3, WELL_W + 6, WELL_H + 6, 10);
    ctx.fill();
    ctx.stroke();

    // Subtle column guides + Spawn Column X danger markers on top row (cols 2 & 3)
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      ctx.beginPath(); ctx.moveTo(ox + c * CELL, TOP_Y); ctx.lineTo(ox + c * CELL, TOP_Y + WELL_H); ctx.stroke();
    }
    ctx.fillStyle = isDanger ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(ox + 2 * CELL, TOP_Y, CELL * 2, CELL);

    // Draw Fused Power Gems & Individual Cells
    const { rects, used } = findPowerGemRects(board.well);
    rects.forEach((r) => drawPowerGemRect(ox, r));
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = board.well[r][c];
        if (!cell || used[r][c]) continue;
        drawGemCell(ox + c * CELL, TOP_Y + r * CELL, CELL, cell);
      }
    }

    // Draw Ghost Drop Preview & Active Falling Pair!
    if (board.active && board.chainPauseT <= 0) {
      const pair = board.active;
      const [gOx, gOy] = pairOffsets(pair.rot);
      // Ghost landing targets
      const targets = [];
      if (gOx === 0) {
        const lb = getLandingRow(board.well, pair.x);
        if (lb >= 0) {
          if (gOy === -1) {
            targets.push({ cx: pair.x, cy: lb, cell: pair.a });
            if (lb - 1 >= 0) targets.push({ cx: pair.x, cy: lb - 1, cell: pair.b });
          } else {
            targets.push({ cx: pair.x, cy: lb, cell: pair.b });
            if (lb - 1 >= 0) targets.push({ cx: pair.x, cy: lb - 1, cell: pair.a });
          }
        }
      } else {
        const rA = getLandingRow(board.well, pair.x);
        const rB = getLandingRow(board.well, pair.x + gOx);
        if (rA >= 0) targets.push({ cx: pair.x, cy: rA, cell: pair.a });
        if (rB >= 0) targets.push({ cx: pair.x + gOx, cy: rB, cell: pair.b });
      }

      // Subtle ghost preview outline
      targets.forEach((gt) => {
        const gx = ox + gt.cx * CELL;
        const gy = TOP_Y + gt.cy * CELL;
        ctx.save();
        ctx.globalAlpha = 0.28;
        drawGemCell(gx, gy, CELL, gt.cell);
        ctx.globalAlpha = 0.72;
        ctx.strokeStyle = board.accent;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(gx + 3, gy + 3, CELL - 6, CELL - 6);
        ctx.restore();
      });

      // Actual falling pair
      [[pair.x, pair.y, pair.a], [pair.x + gOx, pair.y + gOy, pair.b]].forEach(([cx, cy, cell]) => {
        if (cy < 0) return;
        drawGemCell(ox + cx * CELL, TOP_Y + cy * CELL, CELL, cell);
      });
    }

    // Compact NEXT Piece Box right beside each well!
    const nx = board.nextX;
    const ny = TOP_Y + 4;
    ctx.fillStyle = 'rgba(14, 12, 30, 0.90)';
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(nx, ny, 52, 86, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEXT', nx + 26, ny + 12);
    if (board.next) {
      drawGemCell(nx + 10, ny + 18, 30, board.next.b);
      drawGemCell(nx + 10, ny + 50, 30, board.next.a);
    }
    ctx.restore();
  }

  function drawCenterArena() {
    const cx = W / 2;
    ctx.save();
    // Sleek Center Clash Panel between Blue Team (Left) & Red Team (Right)
    ctx.fillStyle = 'rgba(18, 10, 36, 0.86)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 56, TOP_Y + 24, 112, WELL_H - 48, 14);
    ctx.fill();
    ctx.stroke();

    // VS Crest
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VS', cx, TOP_Y + 62);

    // Blue Team Vertical HP Gauge (Left bar)
    const barH = 210;
    const barTop = TOP_Y + 94;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.roundRect(cx - 34, barTop, 22, barH, 8); ctx.fill();
    const bFill = Math.max(0, (blueHp / TEAM_MAX_HP) * barH);
    const bgB = ctx.createLinearGradient(0, barTop + barH - bFill, 0, barTop + barH);
    bgB.addColorStop(0, '#38bdf8'); bgB.addColorStop(1, '#2563eb');
    ctx.fillStyle = bgB;
    ctx.beginPath(); ctx.roundRect(cx - 34, barTop + barH - bFill, 22, bFill, 8); ctx.fill();

    // Red Team Vertical HP Gauge (Right bar)
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.roundRect(cx + 12, barTop, 22, barH, 8); ctx.fill();
    const rFill = Math.max(0, (redHp / TEAM_MAX_HP) * barH);
    const bgR = ctx.createLinearGradient(0, barTop + barH - rFill, 0, barTop + barH);
    bgR.addColorStop(0, '#fb7185'); bgR.addColorStop(1, '#be123c');
    ctx.fillStyle = bgR;
    ctx.beginPath(); ctx.roundRect(cx + 12, barTop + barH - rFill, 22, rFill, 8); ctx.fill();

    ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(`${Math.round(blueHp)}`, cx - 23, barTop + barH + 16);
    ctx.fillStyle = '#fda4af';
    ctx.fillText(`${Math.round(redHp)}`, cx + 23, barTop + barH + 16);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BLUE', cx - 23, barTop - 10);
    ctx.fillText('RED', cx + 23, barTop - 10);

    // Animated Super Clash Beam Flash!
    if (fighterAnim.t > 0) {
      const a = Math.min(1, fighterAnim.t * 1.4);
      ctx.globalAlpha = a;
      ctx.fillStyle = fighterAnim.color;
      ctx.font = '900 14px "Plus Jakarta Sans", sans-serif';
      ctx.strokeStyle = 'rgba(8,6,20,0.92)';
      ctx.lineWidth = 4;
      ctx.strokeText(fighterAnim.label, cx, TOP_Y + WELL_H - 12);
      ctx.fillText(fighterAnim.label, cx, TOP_Y + WELL_H - 12);
    }
    ctx.restore();
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupPuzzleFighter2v2(); return; }
    const raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(raw) || raw <= 0 || raw > 0.25 ? 0.016 : Math.min(0.045, raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;

    if (fighterAnim.t > 0) fighterAnim.t = Math.max(0, fighterAnim.t - dt);

    if (!paused) {
      const p2Live = isP2Human();
      const fallInterval = Math.max(0.46, 0.78 - aiProf.skill * 0.16);
      const rivalSkill = Math.max(0.28, Math.min(0.92, aiProf.skill));
      const allySkill = Math.max(0.55, Math.min(0.90, aiProf.skill + 0.08));

      boards.forEach((b) => {
        if (b.koFlashT > 0) b.koFlashT = Math.max(0, b.koFlashT - dt);
        if (b.squeezeHintT > 0) b.squeezeHintT = Math.max(0, b.squeezeHintT - dt);

        // Multi-step chain cascade pause!
        if (b.chainPauseT > 0) {
          b.chainPauseT -= dt;
          if (b.chainPauseT <= 0) {
            const another = stepBoardCrash(b);
            if (!another) finishTurnAfterResolve(b);
          }
          return;
        }

        // Gravity drop tick on EVERY board independently!
        b.dropAcc += dt;
        const speedMul = b.team === 'red' ? (0.85 + rivalSkill * 0.35) : 1.0;
        if (b.dropAcc >= fallInterval / speedMul) {
          b.dropAcc = 0;
          moveBoardPair(b, 0, 1);
        }

        // AI plays Board 1 ONLY in Solo (when P2 isn't human) + Rival Boards 2 & 3!
        if (b.team === 'blue' && b.slot === 1 && !p2Live) {
          stepAiBoard(b, dt, allySkill);
        } else if (b.team === 'red') {
          stepAiBoard(b, dt, rivalSkill);
        }
      });

      // Flying Counter Orbs travel smoothly to target board's incoming counter queue!
      for (let i = flyingOrbs.length - 1; i >= 0; i--) {
        const orb = flyingOrbs[i];
        orb.t += dt * 2.2;
        if (orb.t >= 1) {
          orb.targetBoard.incomingQueue.push({ col: orb.colIdx, counter: 5 });
          flyingOrbs.splice(i, 1);
        }
      }
    }

    // 1. Season-Themed Arcade Background + Animated Stage Spotlights & Crystal/Snow Motes!
    const pfSeason = getActiveSeasonTheme()?.puzzle;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, pfSeason?.bg0 || '#0a1026');
    bg.addColorStop(0.5, pfSeason?.bg1 || '#170c30');
    bg.addColorStop(1, pfSeason?.bg2 || '#260a1e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    const beamSway = Math.sin(animT * 0.7) * 90;
    const beamL = ctx.createLinearGradient(120, 0, 260 + beamSway, H);
    beamL.addColorStop(0, pfSeason?.beamL || 'rgba(56, 189, 248, 0.10)');
    beamL.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = beamL;
    ctx.beginPath();
    ctx.moveTo(60, 0); ctx.lineTo(200, 0); ctx.lineTo(390 + beamSway, H); ctx.lineTo(130 + beamSway, H); ctx.closePath();
    ctx.fill();
    const beamR = ctx.createLinearGradient(W - 120, 0, W - 260 - beamSway, H);
    beamR.addColorStop(0, pfSeason?.beamR || 'rgba(244, 63, 94, 0.10)');
    beamR.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = beamR;
    ctx.beginPath();
    ctx.moveTo(W - 200, 0); ctx.lineTo(W - 60, 0); ctx.lineTo(W - 130 - beamSway, H); ctx.lineTo(W - 390 - beamSway, H); ctx.closePath();
    ctx.fill();
    for (let mi = 0; mi < 16; mi++) {
      const mx = ((mi * 173 + animT * 14) % W);
      const my = ((mi * 97 - animT * (10 + (mi % 3) * 5)) % H + H) % H;
      ctx.fillStyle = mi % 2 === 0 ? (pfSeason?.moteA || 'rgba(125,211,252,0.22)') : (pfSeason?.moteB || 'rgba(253,224,71,0.20)');
      ctx.beginPath();
      ctx.arc(mx, my, 1.5 + (mi % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Top Team Matchup Score Banner
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 24, 0.88)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(24, 8, W - 48, 26, 8); ctx.fill(); ctx.stroke();
    ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(`💙 BLUE TEAM: ${p1Short} & ${p2Short} · HP ${Math.round(blueHp)} / ${TEAM_MAX_HP}`, 38, 21);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fda4af';
    ctx.fillText(`😈 RED TEAM: ${(evil1?.short || 'Rival 1')} & ${(evil2?.short || 'Rival 2')} · HP ${Math.round(redHp)} / ${TEAM_MAX_HP}`, W - 38, 21);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('💎 4 SEPARATE WELLS · REAL 2v2 PUZZLE FIGHTER', W / 2, 21);
    ctx.restore();

    // 2. Render all 4 crisp independent Puzzle Wells + Center Battle Gauge!
    boards.forEach(drawSingleBoard);
    drawCenterArena();

    // 3. Lightning Chain Arcs, Flying Counter Orbs, Sparks & Callouts!
    lightningArcs = lightningArcs.filter((a) => {
      a.life -= dt;
      if (a.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = a.life / a.maxLife;
      ctx.strokeStyle = a.col;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(a.x1, a.y1); ctx.lineTo(a.x2, a.y2); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(a.x1, a.y1); ctx.lineTo(a.x2, a.y2); ctx.stroke();
      ctx.restore();
      return true;
    });

    flyingOrbs.forEach((orb) => {
      if (orb.t < 0) return;
      const u = Math.min(1, orb.t);
      const px = orb.sx + (orb.ex - orb.sx) * u;
      const py = orb.sy + (orb.ey - orb.sy) * u - Math.sin(u * Math.PI) * 90;
      ctx.save();
      ctx.fillStyle = orb.hex;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('5', px, py + 0.5);
      ctx.restore();
    });

    sparks = sparks.filter((s) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 320 * dt;
      s.life -= dt;
      if (s.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.col;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    });

    callouts = callouts.filter((c) => {
      c.y -= dt * 26;
      c.life -= dt;
      if (c.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = Math.min(1, c.life * 2.2);
      ctx.font = `900 ${c.size}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(8, 5, 20, 0.94)';
      ctx.lineWidth = 4.5;
      ctx.strokeText(c.text, c.x, c.y);
      ctx.fillStyle = c.col;
      ctx.fillText(c.text, c.x, c.y);
      ctx.restore();
      return true;
    });

    // Bottom clean Legend bar
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 22, 0.85)';
    ctx.fillRect(24, H - 36, W - 48, 26);
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `🟦 P1 (${p1Short}) Left Well   ·   🟩 P2 (${p2Short}) 2nd Well   ·   💥 Match Round Crash Orb to Square Gems   ·   💎 Rainbow Diamond Clears All of Landing Color!`,
      W / 2,
      H - 23
    );
    ctx.restore();

    if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸️ PUZZLE FIGHTER PAUSED',
        subtitle: 'Press [Start] or [P] to resume!',
        accent: '#38bdf8'
      });
    }

    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  activePfCleanup = () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', onPointerUp);
    gamepad.setMinigameHandler(null);
    try { unsubRemoteP2?.(); } catch {}
    try { unbindQol?.(); } catch {}
  };
}
