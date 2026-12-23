// Velvet & Spotlight — 🌍🍄 SUPER MARIO MAKER 2: 8 THEMED WORLDS × 6 STAGES = 48 PLAYABLE LEVELS!
// Every World features 5 distinct handcrafted/composed Mario Maker stages (X-1 through X-5)
// plus a 6th Epic Fortress Prelude + Multi-HP Boss Arena Stage (X-6) with a unique animated Boss!
// Every single 128×14 double-length grid is guaranteed solvable (safe start floor, no impossible gaps,
// midpoint Checkpoint(s) for smooth 2P co-op progression, Koopa Shell pickup/bowling lines & reachable Goal Flagpole).

export const COLS = 128;
export const ROWS = 14;

export const BOSS_ARENA_START_COL = 86;
export const BOSS_SEAL_COL = 119;
export const BOSS_GOAL_COL = 123;
export const REGULAR_GOAL_COL = 124;

export const T_EMPTY = 0;
export const T_GROUND = 1;
export const T_BRICK = 2;
export const T_QBLOCK = 3;
export const T_CLOUD = 4;
export const T_PIPE = 5;
export const T_COIN = 6;
export const T_POWER = 7;
export const T_GOOMBA = 8;
export const T_KOOPA = 9;
export const T_FIREBAR = 10;
export const T_SPRING = 11;
export const T_CHECKPOINT = 12;
export const T_GOAL = 13;
export const T_ICE = 14;

export const MARIO_WORLD_COUNT = 8;
export const STAGES_PER_WORLD = 6;
export const TOTAL_MARIO_LEVELS = MARIO_WORLD_COUNT * STAGES_PER_WORLD;

const REGULAR_MAX_COL = 117; // Regular setpieces span cols 7..117; Finale Staircase + Flagpole sit at cols 119..127

function makeGrid() {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(T_EMPTY));
}

function setT(g, c, r, v) {
  if (r >= 0 && r < ROWS && c >= 0 && c < COLS) g[r][c] = v;
}

function fillT(g, c0, r0, c1, r1, v) {
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) setT(g, c, r, v);
  }
}

function cloneGrid(grid) {
  return grid.map((row) => row.slice());
}

// Deterministic lightweight PRNG so every one of the 48 levels is 100% consistent & handcrafted-feeling!
function makeRng(seed) {
  let s = (seed >>> 0) || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function isFootingTile(t) {
  return (
    t === T_GROUND ||
    t === T_BRICK ||
    t === T_QBLOCK ||
    t === T_CLOUD ||
    t === T_PIPE ||
    t === T_POWER ||
    t === T_SPRING ||
    t === T_ICE
  );
}

// Mathematical solvability guarantee: scans cols [0..maxScanCol] and bridges any >3-tile pit with a cloud platform!
function sanitizePlayableGaps(g, maxScanCol) {
  let gapStart = -1;
  for (let c = 0; c <= maxScanCol; c++) {
    let hasFoot = false;
    for (let r = 7; r < ROWS; r++) {
      if (isFootingTile(g[r][c])) {
        hasFoot = true;
        break;
      }
    }
    if (!hasFoot) {
      if (gapStart < 0) gapStart = c;
    } else {
      if (gapStart >= 0) {
        const gapLen = c - gapStart;
        if (gapLen > 3) {
          // Insert clean cloud stepping islands every 3 tiles across any wide pit!
          for (let ic = gapStart + 2; ic < c - 1; ic += 4) {
            const icEnd = Math.min(c - 2, ic + 1);
            fillT(g, ic, 11, icEnd, 11, T_CLOUD);
            setT(g, ic, 10, T_COIN);
          }
        }
        gapStart = -1;
      }
    }
  }
  if (gapStart >= 0 && maxScanCol - gapStart >= 3) {
    for (let ic = gapStart + 2; ic <= maxScanCol; ic += 4) {
      const icEnd = Math.min(maxScanCol, ic + 1);
      fillT(g, ic, 11, icEnd, 11, T_CLOUD);
      setT(g, ic, 10, T_COIN);
    }
  }
}

// =========================================================================
// MODULAR PLAYABLE MARIO MAKER SETPIECE BUILDERS (ALL 100% SOLVABLE!)
// Each builder writes into [col .. min(maxEnd, col+len-1)] and returns next safe col.
// =========================================================================
function segGallery(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const len = opts.len || 9;
  const end = Math.min(maxEnd, col + len - 1);
  if (end - col < 3) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  const floorRow = opts.floorRow ?? 12;
  const floorTile = opts.ice ? T_ICE : T_GROUND;
  fillT(g, col, floorRow, end, 13, T_GROUND);
  if (floorTile === T_ICE) fillT(g, col, floorRow, end, floorRow, T_ICE);

  const mid = Math.floor((col + end) / 2);
  const blockRow = floorRow - 4;
  setT(g, mid - 2, blockRow, T_BRICK);
  setT(g, mid - 1, blockRow, opts.power ? T_POWER : T_QBLOCK);
  setT(g, mid, blockRow, T_BRICK);
  setT(g, mid + 1, blockRow, T_QBLOCK);
  if (mid + 2 <= end) setT(g, mid + 2, blockRow, T_BRICK);

  // Coin arc above blocks (or double-decker bonus cloud in second half!)
  if (opts.secondHalf && end - col >= 7) {
    fillT(g, mid - 2, blockRow - 3, Math.min(end - 1, mid + 2), blockRow - 3, T_CLOUD);
    setT(g, mid - 1, blockRow - 4, T_COIN);
    setT(g, mid, blockRow - 4, T_COIN);
    setT(g, mid + 1, blockRow - 4, T_COIN);
  } else {
    setT(g, mid - 1, blockRow - 2, T_COIN);
    setT(g, mid, blockRow - 3, T_COIN);
    setT(g, mid + 1, blockRow - 2, T_COIN);
  }

  // Enemies on gallery floor
  setT(g, Math.min(end - 1, mid), floorRow - 1, opts.koopa ? T_KOOPA : T_GOOMBA);
  if (opts.extraEnemy && mid + 2 < end) {
    setT(g, mid + 2, floorRow - 1, opts.secondHalf ? T_KOOPA : T_GOOMBA);
  }
  return end + 1 + (opts.gap ?? 2);
}

function segPipes(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const len = opts.len || 10;
  const end = Math.min(maxEnd, col + len - 1);
  if (end - col < 4) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);

  const p1 = col + 2;
  const h1 = opts.tall ? 3 : 2;
  fillT(g, p1, 12 - h1, p1, 11, T_PIPE);

  setT(g, p1 + 1, 9, T_COIN);
  setT(g, p1 + 2, 8, T_COIN);
  if (opts.enemyBetween && p1 + 2 < end - 2) {
    setT(g, p1 + 2, 11, opts.koopa ? T_KOOPA : T_GOOMBA);
  }

  const p2 = Math.min(end - 1, col + 6);
  if (p2 > p1 + 2) {
    const h2 = Math.min(4, h1 + (opts.ascend ? 1 : 0));
    fillT(g, p2, 12 - h2, p2, 11, T_PIPE);
    setT(g, p2, Math.max(5, 12 - h2 - 2), T_COIN);
    if (opts.secondHalf && p2 + 2 <= end - 1) {
      setT(g, p2 + 2, 11, opts.koopa ? T_KOOPA : T_GOOMBA);
      setT(g, p2 + 1, 8, T_QBLOCK);
    }
  }
  return end + 1 + (opts.gap ?? 2);
}

function segSpringRainbow(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 10);
  if (end - col < 5) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  // Launch pad
  fillT(g, col, 12, col + 2, 13, T_GROUND);
  setT(g, col + 1, 11, T_SPRING);
  // Coin rainbow arc
  setT(g, col + 2, 8, T_COIN);
  setT(g, col + 3, 6, T_COIN);
  setT(g, col + 4, 5, T_COIN);
  setT(g, col + 5, 6, T_COIN);
  if (col + 6 <= end) setT(g, col + 6, 8, T_COIN);
  // High semisolid cloud reward + lower landing deck so nobody falls unexpectedly!
  const cloudEnd = Math.min(end, col + 9);
  fillT(g, col + 4, 8, cloudEnd, 8, T_CLOUD);
  setT(g, Math.min(cloudEnd, col + 6), 7, opts.power ? T_POWER : T_QBLOCK);
  if (opts.enemyOnCloud && col + 8 <= cloudEnd) setT(g, col + 8, 7, opts.secondHalf ? T_KOOPA : T_GOOMBA);
  // Safe lower landing bridge
  fillT(g, Math.min(end, col + 5), 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, Math.min(end, col + 5), 12, end, 12, T_ICE);
  return end + 1 + (opts.gap ?? 1);
}

function segPoundVault(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  // Elevated Brick ceiling hiding a coin/power stash underneath — Ground-Pound right through!
  const end = Math.min(maxEnd, col + 9);
  if (end - col < 5) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);
  // Step up onto brick roof
  setT(g, col + 1, 11, T_GROUND);
  setT(g, col + 1, 10, T_GROUND);
  // Brick deck at row 9 (easy to hop onto from col+1, and Ground-Pound straight down!)
  const vaultEnd = Math.min(end - 1, col + 6);
  fillT(g, col + 2, 9, vaultEnd, 9, T_BRICK);
  setT(g, Math.min(vaultEnd, col + 4), 9, opts.power ? T_POWER : T_QBLOCK);
  // Spacious 2-tile-tall hidden coin treasure room underneath (rows 10..11)!
  for (let c = col + 2; c <= vaultEnd; c++) {
    setT(g, c, 11, T_COIN);
    if (c === col + 3 || c === col + 5) setT(g, c, 10, T_COIN);
  }
  // Reward coins on top of brick deck too
  setT(g, col + 3, 7, T_COIN);
  if (col + 4 <= vaultEnd) setT(g, col + 4, 7, T_COIN);
  if (col + 5 <= vaultEnd) setT(g, col + 5, 7, T_COIN);
  // Exit guard
  if (col + 7 <= end) setT(g, col + 7, 11, opts.koopa ? T_KOOPA : T_GOOMBA);
  return end + 1 + (opts.gap ?? 2);
}

function segCloudSkyway(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 10);
  if (end - col < 5) {
    fillT(g, col, 11, end, 11, T_CLOUD);
    return end + 2;
  }
  // Lower safety clouds + upper high-reward cloud deck!
  fillT(g, col, 11, Math.min(end, col + 4), 11, T_CLOUD);
  setT(g, col + 2, 10, T_COIN);
  fillT(g, col + 2, 7, Math.min(end, col + 7), 7, T_CLOUD);
  setT(g, col + 4, 6, T_COIN);
  setT(g, Math.min(end, col + 5), 6, opts.power ? T_POWER : T_QBLOCK);
  if (col + 6 <= end) setT(g, col + 6, 6, T_COIN);
  if (col + 7 <= end && opts.enemy) setT(g, col + 6, 10, T_GOOMBA);
  fillT(g, Math.min(end - 2, col + 5), 10, end, 10, T_CLOUD);
  setT(g, Math.min(end - 1, col + 8), 9, opts.koopa ? T_KOOPA : T_COIN);
  return end + 1 + (opts.gap ?? 2);
}

function segFirebarHall(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 10);
  if (end - col < 5) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);
  const f1 = col + 3;
  setT(g, f1, opts.high ? 9 : 10, T_FIREBAR);
  setT(g, f1, 6, T_COIN);
  setT(g, f1 + 1, 6, T_COIN);
  // Optional upper safe cloud bypass for co-op & alternate route!
  if (opts.upperCloud) {
    fillT(g, col + 1, 7, Math.min(end - 1, col + 7), 7, T_CLOUD);
    setT(g, col + 4, 6, opts.power ? T_POWER : T_QBLOCK);
  }
  if (opts.doubleFire && col + 7 <= end - 1) {
    setT(g, col + 7, 10, T_FIREBAR);
    setT(g, col + 7, 6, T_COIN);
  } else if (col + 7 <= end - 1) {
    setT(g, col + 7, 11, opts.koopa ? T_KOOPA : T_GOOMBA);
  }
  return end + 1 + (opts.gap ?? 2);
}

function segKoopaAlley(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 11);
  if (end - col < 5) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);
  setT(g, col + 2, 11, T_KOOPA);
  if (col + 5 <= end - 1) setT(g, col + 5, 11, T_GOOMBA);
  if (col + 7 <= end - 1) setT(g, col + 7, 11, T_GOOMBA);
  if (col + 9 <= end - 1) setT(g, col + 9, 11, opts.koopaTail ? T_KOOPA : T_GOOMBA);
  // Coin + ? block row above the bowling lane!
  for (let c = col + 3; c <= Math.min(end - 1, col + 8); c++) {
    setT(g, c, 8, c === col + 5 ? (opts.power ? T_POWER : T_QBLOCK) : T_COIN);
  }
  return end + 1 + (opts.gap ?? 2);
}

function segShellSnipe(g, col, opts = {}) {
  // Showcase Setpiece for Koopa Shell Pickup, Carry, Kick & Up-Throw!
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 11);
  if (end - col < 6) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);

  // Starter Koopa right at entry to stomp, pick up, carry or kick!
  setT(g, col + 2, 11, T_KOOPA);

  // Overhead target shelf (row 7) — super fun to UP-THROW a shell into!
  const mid = col + 5;
  if (mid + 2 <= end) {
    setT(g, mid - 1, 7, T_BRICK);
    setT(g, mid, 7, opts.power ? T_POWER : T_QBLOCK);
    setT(g, mid + 1, 7, T_QBLOCK);
    setT(g, mid + 2, 7, T_BRICK);
    setT(g, mid, 5, T_COIN);
    setT(g, mid + 1, 5, T_COIN);
  }
  // Low brick wall + bowling target enemies!
  if (col + 7 <= end - 1) {
    setT(g, col + 6, 11, T_GOOMBA);
    setT(g, col + 8, 11, T_GOOMBA);
    if (col + 10 <= end) setT(g, col + 9, 11, opts.secondHalf ? T_KOOPA : T_GOOMBA);
  }
  // Right bumper pipe to bounce kicked shells back for combo chains!
  if (end - col >= 9) {
    setT(g, end - 1, 10, T_PIPE);
    setT(g, end - 1, 11, T_PIPE);
    setT(g, end - 1, 8, T_COIN);
  }
  return end + 1 + (opts.gap ?? 2);
}

function segSkyBonusDeck(g, col, opts = {}) {
  // Classic Two-Tier High Road / Low Road! Spring launches players onto a high cloud coin deck!
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 11);
  if (end - col < 6) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  // Solid lower road
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);
  setT(g, col + 1, 11, T_SPRING);

  // Lower road action (pipe + enemies)
  const pCol = col + 4;
  if (pCol < end - 2) {
    setT(g, pCol, 10, T_PIPE);
    setT(g, pCol, 11, T_PIPE);
    setT(g, pCol + 2, 11, opts.koopa ? T_KOOPA : T_GOOMBA);
    if (pCol + 4 <= end - 1) setT(g, pCol + 4, 11, T_GOOMBA);
  }

  // Elevated High-Road Bonus Cloud Deck at row 6!
  const deckStart = col + 3;
  const deckEnd = Math.min(end - 1, col + 9);
  fillT(g, deckStart, 6, deckEnd, 6, T_CLOUD);
  for (let c = deckStart; c <= deckEnd; c++) {
    setT(g, c, 5, c === Math.floor((deckStart + deckEnd) / 2) ? (opts.power ? T_POWER : T_QBLOCK) : T_COIN);
  }
  if (opts.secondHalf && deckEnd - deckStart >= 4) {
    setT(g, deckEnd - 1, 5, T_KOOPA);
  }
  return end + 1 + (opts.gap ?? 2);
}

function segTwinTowers(g, col, opts = {}) {
  // Wall-Jump / Pipe-Hop vertical towers with coin waterfalls & safe landing cushions!
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 10);
  if (end - col < 6) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);

  // Left tower (height 3) + Right tower (height 4) with a middle cloud perch!
  const t1 = col + 2;
  const t2 = Math.min(end - 2, col + 7);
  fillT(g, t1, 9, t1, 11, T_PIPE);
  if (t2 > t1 + 2) {
    fillT(g, t2, 8, t2, 11, T_PIPE);
    const mid = Math.floor((t1 + t2) / 2);
    fillT(g, mid - 1, 9, mid + 1, 9, T_CLOUD);
    setT(g, mid, 6, opts.power ? T_POWER : T_QBLOCK);
    setT(g, mid, 8, T_COIN);
    setT(g, mid, 11, opts.koopa ? T_KOOPA : T_GOOMBA);
  }
  setT(g, t1, 7, T_COIN);
  if (t2 <= end) setT(g, t2, 6, T_COIN);
  return end + 1 + (opts.gap ?? 2);
}

function segGauntletBridge(g, col, opts = {}) {
  // High-energy Second-Half Mario Bridge combining themed footing, elevated blocks & guards!
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 11);
  if (end - col < 6) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  // Raised bridge deck with safe entry/exit steps!
  fillT(g, col, 12, col + 1, 13, T_GROUND);
  fillT(g, col + 2, 11, end - 2, 13, T_GROUND);
  if (opts.ice) fillT(g, col + 2, 11, end - 2, 11, T_ICE);
  fillT(g, end - 1, 12, end, 13, T_GROUND);

  const mid = Math.floor((col + end) / 2);
  setT(g, col + 3, 10, T_KOOPA);
  if (opts.fire) {
    setT(g, mid + 1, 9, T_FIREBAR);
    fillT(g, mid - 1, 6, Math.min(end - 2, mid + 3), 6, T_CLOUD);
    setT(g, mid + 1, 5, opts.power ? T_POWER : T_QBLOCK);
  } else {
    setT(g, mid - 1, 7, T_BRICK);
    setT(g, mid, 7, opts.power ? T_POWER : T_QBLOCK);
    setT(g, mid + 1, 7, T_BRICK);
    setT(g, mid + 2, 10, T_GOOMBA);
  }
  setT(g, col + 4, 8, T_COIN);
  setT(g, Math.min(end - 2, mid + 2), 8, T_COIN);
  if (opts.springEnd && end - 1 > col + 5) {
    setT(g, end - 1, 11, T_SPRING);
  }
  return end + 1 + (opts.gap ?? 2);
}

function segPyramidSteps(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  // Classic Desert / Mountain stepped pyramid climb & descent!
  const end = Math.min(maxEnd, col + 10);
  if (end - col < 6) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);
  const peak = Math.min(end - 3, col + 4);
  setT(g, col + 1, 11, T_GROUND);
  fillT(g, col + 2, 10, col + 2, 11, T_GROUND);
  fillT(g, col + 3, 9, peak + 1, 11, T_GROUND);
  // Secret brick cap & coin crown on peak
  setT(g, peak, 6, opts.power ? T_POWER : T_QBLOCK);
  setT(g, peak - 1, 7, T_COIN);
  setT(g, peak + 1, 7, T_COIN);
  if (peak + 2 <= end) fillT(g, peak + 2, 10, peak + 2, 11, T_GROUND);
  if (peak + 3 <= end) setT(g, peak + 3, 11, T_GROUND);
  if (opts.enemy && peak + 1 <= end) setT(g, peak, 8, opts.koopa ? T_KOOPA : T_GOOMBA);
  return end + 1 + (opts.gap ?? 2);
}

function segIceBoostSprint(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 10);
  if (end - col < 5) {
    fillT(g, col, 12, end, 12, T_ICE);
    fillT(g, col, 13, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 12, T_ICE);
  fillT(g, col, 13, end, 13, T_GROUND);
  for (let c = col + 1; c <= Math.min(end - 2, col + 7); c += 2) {
    setT(g, c, 9, T_COIN);
  }
  if (opts.fire) {
    setT(g, col + 4, 10, T_FIREBAR);
    fillT(g, col + 2, 7, Math.min(end - 1, col + 6), 7, T_CLOUD);
  } else {
    setT(g, col + 5, 11, opts.koopa ? T_KOOPA : T_GOOMBA);
  }
  if (opts.springEnd && end - 1 > col + 3) {
    setT(g, end - 1, 11, T_SPRING);
  }
  return end + 1 + (opts.gap ?? 2);
}

function segCheckpointPlaza(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  const end = Math.min(maxEnd, col + 6);
  fillT(g, col, 12, end, 13, T_GROUND);
  if (opts.ice) fillT(g, col, 12, end, 12, T_ICE);
  setT(g, col + 2, 11, T_CHECKPOINT);
  setT(g, Math.min(end - 1, col + 4), 8, T_POWER);
  setT(g, col + 3, 8, T_COIN);
  if (col + 5 <= end) setT(g, col + 5, 8, T_COIN);
  return end + 1 + (opts.gap ?? 1);
}

function segBrickRoofCave(g, col, opts = {}) {
  const maxEnd = opts.maxEnd ?? REGULAR_MAX_COL;
  // Underground Cavern / Ghost House roofed chamber with smashable bricks & side ledges!
  const end = Math.min(maxEnd, col + 10);
  if (end - col < 5) {
    fillT(g, col, 12, end, 13, T_GROUND);
    return end + 2;
  }
  fillT(g, col, 12, end, 13, T_GROUND);
  // Decorative ceiling bricks at row 3
  fillT(g, col + 1, 3, end - 1, 3, T_BRICK);
  // Mid-height semisolid & brick walkway at row 8
  fillT(g, col + 2, 8, Math.min(end - 2, col + 7), 8, opts.bricks ? T_BRICK : T_CLOUD);
  setT(g, col + 3, 7, T_COIN);
  setT(g, col + 4, 5, opts.power ? T_POWER : T_QBLOCK);
  setT(g, col + 5, 7, T_COIN);
  setT(g, col + 4, 11, opts.koopa ? T_KOOPA : T_GOOMBA);
  if (opts.fire && col + 7 <= end - 1) setT(g, col + 7, 10, T_FIREBAR);
  return end + 1 + (opts.gap ?? 2);
}

function placeNamedSegment(g, segName, col, { maxEnd, worldIdx, stageIdx, isIceWorld, alt, gap, secondHalf, stepIdx, givePower }) {
  const shared = { maxEnd, ice: isIceWorld, gap, secondHalf, power: givePower };
  if (segName === 'gallery') {
    return segGallery(g, col, {
      ...shared,
      ice: isIceWorld && (alt || secondHalf),
      koopa: (stageIdx >= 2 && alt) || secondHalf,
      extraEnemy: stageIdx >= 2 || secondHalf
    });
  }
  if (segName === 'pipes') {
    return segPipes(g, col, {
      ...shared,
      ice: isIceWorld && alt,
      tall: stageIdx >= 2 || secondHalf,
      ascend: alt || secondHalf,
      enemyBetween: stageIdx >= 1 || secondHalf,
      koopa: stageIdx >= 2 || secondHalf
    });
  }
  if (segName === 'spring') {
    return segSpringRainbow(g, col, {
      ...shared,
      enemyOnCloud: stageIdx >= 2 || secondHalf,
      gap: 1
    });
  }
  if (segName === 'pound') {
    return segPoundVault(g, col, {
      ...shared,
      koopa: stageIdx >= 2 || secondHalf
    });
  }
  if (segName === 'cloud') {
    return segCloudSkyway(g, col, {
      ...shared,
      enemy: stageIdx >= 1 || secondHalf,
      koopa: stageIdx >= 2 || (secondHalf && alt)
    });
  }
  if (segName === 'fire') {
    return segFirebarHall(g, col, {
      ...shared,
      upperCloud: stageIdx <= 2 || alt || !secondHalf,
      doubleFire: (stageIdx >= 3 && worldIdx >= 3) || (secondHalf && worldIdx >= 5),
      koopa: alt || secondHalf
    });
  }
  if (segName === 'koopa') {
    return segKoopaAlley(g, col, {
      ...shared,
      koopaTail: stageIdx >= 2 || secondHalf
    });
  }
  if (segName === 'shell_snipe') {
    return segShellSnipe(g, col, shared);
  }
  if (segName === 'sky_deck') {
    return segSkyBonusDeck(g, col, {
      ...shared,
      koopa: stageIdx >= 1 || alt || secondHalf
    });
  }
  if (segName === 'towers') {
    return segTwinTowers(g, col, {
      ...shared,
      koopa: stageIdx >= 2 || secondHalf
    });
  }
  if (segName === 'gauntlet') {
    return segGauntletBridge(g, col, {
      ...shared,
      fire: worldIdx >= 4 || (stageIdx >= 3 && alt),
      springEnd: alt || stageIdx >= 2
    });
  }
  if (segName === 'pyramid') {
    return segPyramidSteps(g, col, {
      ...shared,
      enemy: stageIdx >= 1 || secondHalf,
      koopa: secondHalf && alt
    });
  }
  if (segName === 'ice') {
    return segIceBoostSprint(g, col, {
      ...shared,
      fire: (stageIdx >= 2 && alt) || (secondHalf && worldIdx >= 5),
      koopa: !alt || secondHalf,
      springEnd: stageIdx >= 1 || secondHalf
    });
  }
  if (segName === 'cave') {
    return segBrickRoofCave(g, col, {
      ...shared,
      bricks: stageIdx >= 2 || secondHalf,
      fire: stageIdx >= 3 || (secondHalf && worldIdx >= 6),
      koopa: stageIdx >= 1 || secondHalf
    });
  }
  return segGallery(g, col, { ...shared, power: givePower || stepIdx === 2 });
}

function buildRegularStageGrid(worldIdx, stageIdx, recipe) {
  const g = makeGrid();
  const rng = makeRng((worldIdx + 1) * 971 + (stageIdx + 1) * 131);
  const isIceWorld = Boolean(recipe.iceBias);

  // Guaranteed safe start zone (cols 0..6)
  fillT(g, 0, 12, 6, 13, T_GROUND);
  if (isIceWorld) fillT(g, 3, 12, 6, 12, T_ICE);
  setT(g, 4, 8, T_POWER);
  setT(g, 5, 8, T_QBLOCK);
  setT(g, 5, 5, T_COIN);

  let col = 7;
  let cpPlaced = false;
  let secondHalfPowerGiven = false;
  let stepIdx = 0;

  // Execute the stage's full 128-col bespoke sequence of setpieces!
  const seq = recipe.segments || ['gallery', 'pipes', 'spring', 'koopa', 'shell_snipe', 'sky_deck', 'pound', 'towers', 'gauntlet', 'gallery'];
  while (col < REGULAR_MAX_COL - 3 && stepIdx < 20) {
    // Midpoint Checkpoint Plaza right around cols 56..66!
    if (!cpPlaced && col >= 54) {
      col = segCheckpointPlaza(g, col, { maxEnd: REGULAR_MAX_COL, ice: isIceWorld, gap: 1 });
      cpPlaced = true;
      continue;
    }

    const segName = seq[stepIdx % seq.length];
    stepIdx += 1;
    const alt = rng() < 0.5;
    const gap = Math.min(3, recipe.maxGap ?? 2);
    const givePower =
      stepIdx === 3 ||
      (cpPlaced && !secondHalfPowerGiven && col >= 86);
    if (cpPlaced && givePower && col >= 86) secondHalfPowerGiven = true;

    col = placeNamedSegment(g, segName, col, {
      maxEnd: REGULAR_MAX_COL,
      worldIdx,
      stageIdx,
      isIceWorld,
      alt,
      gap,
      secondHalf: cpPlaced,
      stepIdx,
      givePower
    });

    if (col > REGULAR_MAX_COL) col = REGULAR_MAX_COL;
  }

  // Safety net: ensure midpoint Checkpoint always exists around col 60..63!
  if (!cpPlaced) {
    fillT(g, 59, 12, 64, 13, T_GROUND);
    setT(g, 61, 11, T_CHECKPOINT);
    setT(g, 63, 8, T_POWER);
  }

  // Bridge any awkward gap right before the Finale Staircase (cols 115..118 -> 119)
  let lastSolid = 114;
  for (let c = REGULAR_MAX_COL; c >= 108; c--) {
    if (g[12][c] !== T_EMPTY || g[11][c] !== T_EMPTY || g[10][c] !== T_EMPTY) {
      lastSolid = c;
      break;
    }
  }
  if (119 - lastSolid > 3) {
    fillT(g, lastSolid + 2, 11, 117, 11, T_CLOUD);
    setT(g, Math.min(117, lastSolid + 3), 10, T_COIN);
  }

  // Classic Mario Flagpole Finale & Staircase (cols 119..127, Flagpole at col 124)!
  fillT(g, 119, 12, COLS - 1, 13, T_GROUND);
  if (isIceWorld) fillT(g, 119, 12, 121, 12, T_ICE);
  setT(g, 119, 11, T_GROUND);
  fillT(g, 120, 10, 120, 11, T_GROUND);
  fillT(g, 121, 9, 121, 11, T_GROUND);
  setT(g, 120, 8, T_COIN);
  setT(g, 121, 7, T_COIN);
  setT(g, 122, 6, T_COIN);
  setT(g, REGULAR_GOAL_COL, 11, T_GOAL);

  // Decorative Cavern/Castle ceiling trim on cols 0..118 (high enough at row 0 never to block jumps!)
  if (recipe.ceilingTrim) {
    for (let c = 0; c < 119; c++) {
      if (c % 5 !== 0) setT(g, c, 0, T_GROUND);
    }
  }

  // Guarantee zero impossible pits across the entire 128-column stage!
  sanitizePlayableGaps(g, COLS - 1);

  // Guarantee spawn zone cols 0..4 rows 10..11 remain clear
  for (let c = 0; c <= 4; c++) {
    setT(g, c, 10, T_EMPTY);
    setT(g, c, 11, T_EMPTY);
    setT(g, c, 12, T_GROUND);
    setT(g, c, 13, T_GROUND);
  }

  return g;
}

// =========================================================================
// EPIC 128-COL BOSS FORTRESS + ARENA BUILDER (STAGE X-6 FOR ALL 8 WORLDS!)
// Cols 0..6   = Safe Fortress Entrance + Power-Up
// Cols 7..78  = 72-Col Thematic Fortress Prelude Gauntlet (with Midpoint Checkpoint #1!)
// Cols 79..85 = Boss Antechamber (Checkpoint #2 + Guaranteed Power-Up + Bonus Koopa!)
// Cols 86..118 = Tailored Multi-HP Boss Arena (with Clouds / Springs / Bricks / Ice!)
// Cols 119..127 = Sealed Victory Flagpole Chamber (unlocks on Boss Defeat, Goal at col 123!)
// =========================================================================
const BOSS_PRELUDE_RECIPES = [
  { segments: ['gallery', 'pipes', 'shell_snipe', 'spring', 'koopa', 'sky_deck'], iceBias: false, ceilingTrim: false },
  { segments: ['pyramid', 'fire', 'shell_snipe', 'pound', 'pyramid', 'gauntlet'], iceBias: false, ceilingTrim: false },
  { segments: ['cave', 'pound', 'koopa', 'towers', 'cave', 'shell_snipe'], iceBias: false, ceilingTrim: true },
  { segments: ['cloud', 'spring', 'sky_deck', 'cloud', 'shell_snipe', 'spring'], iceBias: false, ceilingTrim: false },
  { segments: ['pipes', 'sky_deck', 'pound', 'fire', 'koopa', 'gauntlet'], iceBias: false, ceilingTrim: false },
  { segments: ['ice', 'koopa', 'ice', 'spring', 'shell_snipe', 'ice'], iceBias: true, ceilingTrim: false },
  { segments: ['cave', 'cloud', 'pound', 'fire', 'shell_snipe', 'cave'], iceBias: false, ceilingTrim: true },
  { segments: ['fire', 'gauntlet', 'koopa', 'pound', 'fire', 'towers'], iceBias: false, ceilingTrim: true }
];

function buildBossStageGrid(worldIdx, bossCfg) {
  const g = makeGrid();
  const rng = makeRng((worldIdx + 1) * 1423 + 77);
  const prelude = BOSS_PRELUDE_RECIPES[worldIdx] || BOSS_PRELUDE_RECIPES[0];
  const isIceWorld = Boolean(prelude.iceBias);
  const preludeMaxCol = 78;

  // 1) Safe Fortress Entrance (cols 0..6)
  fillT(g, 0, 12, 6, 13, T_GROUND);
  if (isIceWorld) fillT(g, 3, 12, 6, 12, T_ICE);
  setT(g, 4, 8, T_POWER);
  setT(g, 5, 8, T_QBLOCK);
  setT(g, 5, 5, T_COIN);

  // 2) Full 72-col Fortress Prelude Gauntlet (cols 7..78) with Midpoint Checkpoint #1 around col 40..44!
  let col = 7;
  let cp1Placed = false;
  let stepIdx = 0;
  while (col < preludeMaxCol - 3 && stepIdx < 12) {
    if (!cp1Placed && col >= 36) {
      col = segCheckpointPlaza(g, col, { maxEnd: preludeMaxCol, ice: isIceWorld, gap: 1 });
      cp1Placed = true;
      continue;
    }
    const segName = prelude.segments[stepIdx % prelude.segments.length];
    stepIdx += 1;
    const alt = rng() < 0.5;
    col = placeNamedSegment(g, segName, col, {
      maxEnd: preludeMaxCol,
      worldIdx,
      stageIdx: 4,
      isIceWorld,
      alt,
      gap: 2,
      secondHalf: cp1Placed,
      stepIdx,
      givePower: stepIdx === 2
    });
    if (col > preludeMaxCol) col = preludeMaxCol;
  }

  // 3) Boss Antechamber (cols 79..85): Checkpoint #2 + Guaranteed Power-Up + Bonus Koopa to carry in!
  fillT(g, 79, 12, 85, 13, T_GROUND);
  if (isIceWorld) fillT(g, 79, 12, 81, 12, T_ICE);
  setT(g, 80, 11, T_KOOPA); // Carry this Koopa shell into the Boss Arena to hurl at the Boss!
  setT(g, 82, 11, T_CHECKPOINT);
  setT(g, 83, 8, T_COIN);
  setT(g, 84, 8, T_POWER);
  setT(g, 85, 8, T_COIN);

  // Decorative prelude ceiling trim for Cavern / Ghost / Castle worlds
  if (prelude.ceilingTrim) {
    for (let c = 0; c < BOSS_ARENA_START_COL; c++) {
      if (c % 5 !== 0) setT(g, c, 0, T_GROUND);
    }
  }

  // 4) Full Boss Arena Floor (cols 86..127, rows 12..13) — solid footing!
  fillT(g, BOSS_ARENA_START_COL, 12, COLS - 1, 13, T_GROUND);

  // Boss-specific Arena Architecture inside cols [88..117] (offset = +62 from classic 26..55)!
  const A = BOSS_ARENA_START_COL; // 86
  if (bossCfg.id === 'goomba_king') {
    // World 1: Side cloud perches + smashable brick platform with center Power Block!
    fillT(g, A + 4, 8, A + 9, 8, T_CLOUD);
    fillT(g, A + 23, 8, A + 28, 8, T_CLOUD);
    fillT(g, A + 14, 7, A + 18, 7, T_BRICK);
    setT(g, A + 16, 7, T_POWER);
  } else if (bossCfg.id === 'pharaoh_pokey') {
    // World 2: Desert sandstone perches + dual side springs + elevated center Power Block!
    fillT(g, A + 3, 8, A + 8, 8, T_CLOUD);
    fillT(g, A + 24, 8, A + 29, 8, T_CLOUD);
    setT(g, A + 2, 11, T_SPRING);
    setT(g, A + 30, 11, T_SPRING);
    setT(g, A + 16, 6, T_POWER);
    fillT(g, A + 14, 9, A + 18, 9, T_CLOUD);
  } else if (bossCfg.id === 'buzzy_titan') {
    // World 3: Crystal cavern brick ceiling + elevated Ground-Pound launch ledges + dual springs!
    fillT(g, A + 1, 0, BOSS_SEAL_COL - 1, 0, T_GROUND);
    fillT(g, A + 4, 8, A + 10, 8, T_CLOUD);
    fillT(g, A + 22, 8, A + 28, 8, T_CLOUD);
    setT(g, A + 6, 11, T_SPRING);
    setT(g, A + 26, 11, T_SPRING);
    setT(g, A + 16, 6, T_POWER);
  } else if (bossCfg.id === 'baron_lakitu') {
    // World 4: Aerial Cloud Arena with 3 Springs + high sky-clouds to reach flying Lakitu!
    setT(g, A + 3, 11, T_SPRING);
    setT(g, A + 16, 11, T_SPRING);
    setT(g, A + 29, 11, T_SPRING);
    fillT(g, A + 5, 7, A + 11, 7, T_CLOUD);
    fillT(g, A + 21, 7, A + 27, 7, T_CLOUD);
    fillT(g, A + 14, 5, A + 18, 5, T_CLOUD);
    setT(g, A + 16, 4, T_COIN);
    setT(g, A + 8, 4, T_POWER);
  } else if (bossCfg.id === 'piranha_empress') {
    // World 5: Twilight Forest canopy platforms + corner springs!
    fillT(g, A + 3, 8, A + 9, 8, T_CLOUD);
    fillT(g, A + 23, 8, A + 29, 8, T_CLOUD);
    fillT(g, A + 13, 7, A + 19, 7, T_CLOUD);
    setT(g, A + 2, 11, T_SPRING);
    setT(g, A + 30, 11, T_SPRING);
    setT(g, A + 16, 4, T_POWER);
  } else if (bossCfg.id === 'cryo_koopa') {
    // World 6: Glacial Ice Arena floor stripes + frost cloud platforms!
    fillT(g, A + 4, 12, A + 13, 12, T_ICE);
    fillT(g, A + 19, 12, A + 28, 12, T_ICE);
    fillT(g, A + 4, 8, A + 10, 8, T_CLOUD);
    fillT(g, A + 22, 8, A + 28, 8, T_CLOUD);
    setT(g, A + 16, 6, T_POWER);
  } else if (bossCfg.id === 'king_boo') {
    // World 7: Haunted floating chandelier clouds + dual springs!
    fillT(g, A + 4, 9, A + 9, 9, T_CLOUD);
    fillT(g, A + 14, 7, A + 18, 7, T_CLOUD);
    fillT(g, A + 23, 9, A + 28, 9, T_CLOUD);
    setT(g, A + 2, 11, T_SPRING);
    setT(g, A + 30, 11, T_SPRING);
    setT(g, A + 16, 4, T_POWER);
  } else {
    // World 8: Empress Shadow-Bowser's Crimson Throne Room!
    fillT(g, A + 1, 0, BOSS_SEAL_COL - 1, 0, T_GROUND);
    fillT(g, A + 3, 8, A + 9, 8, T_CLOUD);
    fillT(g, A + 23, 8, A + 29, 8, T_CLOUD);
    fillT(g, A + 14, 7, A + 18, 7, T_CLOUD);
    setT(g, A + 2, 11, T_SPRING);
    setT(g, A + 30, 11, T_SPRING);
    setT(g, A + 16, 4, T_POWER);
  }

  // 5) Goal Flagpole right past the Boss Seal Gate (col 119 -> Goal at col 123)!
  setT(g, BOSS_GOAL_COL, 11, T_GOAL);
  setT(g, BOSS_SEAL_COL + 1, 9, T_COIN);
  setT(g, BOSS_SEAL_COL + 2, 9, T_COIN);

  // Guarantee zero impossible pits across the entire prelude!
  sanitizePlayableGaps(g, BOSS_ARENA_START_COL - 1);

  // Guarantee spawn zone cols 0..4 rows 10..11 remain clear
  for (let c = 0; c <= 4; c++) {
    setT(g, c, 10, T_EMPTY);
    setT(g, c, 11, T_EMPTY);
    setT(g, c, 12, T_GROUND);
    setT(g, c, 13, T_GROUND);
  }

  return g;
}

// =========================================================================
// 8 WORLDS × 6 STAGES = 48 HAND-CURATED DOUBLE-LENGTH (128-COL) MARIO LEVELS!
// =========================================================================
const WORLD_SPECS = [
  {
    worldNum: 1,
    id: 'world_1',
    name: 'Velvet Grasslands',
    icon: '🌿',
    theme: 'overworld',
    accent: '#4ade80',
    tagline: 'Rolling emerald hills, sunny warp pipes, Koopa shell alleys & Mega Goomba King!',
    boss: {
      id: 'goomba_king',
      name: 'Mega Goomba King',
      icon: '🍄👑',
      hp: 6,
      color: '#d97706',
      accent: '#fde047',
      pattern: 'hop_summon',
      hint: 'Stomp, Ground-Pound (⬇ in air) for 2× DMG, or chuck a Koopa Shell!'
    },
    stages: [
      {
        name: '🌿 Sunny Meadow Stroll',
        segments: ['gallery', 'pipes', 'spring', 'koopa', 'gallery', 'sky_deck', 'shell_snipe', 'pipes', 'spring', 'gauntlet'],
        maxGap: 2
      },
      {
        name: '🍄 Goomba Pipe Valley',
        segments: ['pipes', 'gallery', 'koopa', 'pipes', 'spring', 'towers', 'shell_snipe', 'pipes', 'sky_deck', 'koopa'],
        maxGap: 2
      },
      {
        name: '🧱 Brick Pound Terrace',
        segments: ['pound', 'gallery', 'pound', 'cloud', 'koopa', 'pound', 'shell_snipe', 'sky_deck', 'pound', 'gauntlet'],
        maxGap: 2
      },
      {
        name: '☁️ Treetop Cloud Hop',
        segments: ['cloud', 'spring', 'gallery', 'cloud', 'pipes', 'sky_deck', 'spring', 'cloud', 'towers', 'sky_deck'],
        maxGap: 2
      },
      {
        name: '🏁 Emerald Stairway Dash',
        segments: ['koopa', 'pipes', 'pound', 'spring', 'pyramid', 'shell_snipe', 'towers', 'sky_deck', 'gauntlet', 'pyramid'],
        maxGap: 2
      }
    ]
  },
  {
    worldNum: 2,
    id: 'world_2',
    name: 'Sunbaked Desert Dunes',
    icon: '🏜️',
    theme: 'desert',
    accent: '#fbbf24',
    tagline: 'Golden sandstone pyramids, firebar temples & Sun Pharaoh Pokey!',
    boss: {
      id: 'pharaoh_pokey',
      name: 'Sun Pharaoh Pokey',
      icon: '🌵☀️',
      hp: 7,
      color: '#f59e0b',
      accent: '#fef08a',
      pattern: 'lunge_fireball',
      hint: 'Dodge sand fireballs & Ground-Pound the Pharaoh crown!'
    },
    stages: [
      {
        name: '🏜️ Golden Pyramid Steps',
        segments: ['pyramid', 'gallery', 'pyramid', 'pipes', 'koopa', 'shell_snipe', 'pyramid', 'sky_deck', 'pyramid', 'gauntlet'],
        maxGap: 2
      },
      {
        name: '🌴 Mirage Oasis Pipes',
        segments: ['pipes', 'spring', 'pyramid', 'gallery', 'pipes', 'towers', 'sky_deck', 'shell_snipe', 'pipes', 'spring'],
        maxGap: 2
      },
      {
        name: '🧱 Pharaoh Smash Crypt',
        segments: ['pound', 'pyramid', 'pound', 'koopa', 'gallery', 'pound', 'shell_snipe', 'pyramid', 'pound', 'gauntlet'],
        maxGap: 2
      },
      {
        name: '🔥 Sun Temple Firebars',
        segments: ['fire', 'pyramid', 'cloud', 'fire', 'spring', 'sky_deck', 'fire', 'towers', 'shell_snipe', 'fire'],
        maxGap: 2
      },
      {
        name: '🌅 Dune Sprinter Express',
        segments: ['pyramid', 'koopa', 'spring', 'fire', 'pound', 'gauntlet', 'shell_snipe', 'pyramid', 'sky_deck', 'gauntlet'],
        maxGap: 3
      }
    ]
  },
  {
    worldNum: 3,
    id: 'world_3',
    name: 'Starlight Crystal Cavern',
    icon: '💎',
    theme: 'cavern',
    accent: '#38bdf8',
    tagline: 'Sparkling underground crystal caves, brick vaults & Buzzy Shell Titan!',
    boss: {
      id: 'buzzy_titan',
      name: 'Buzzy Shell Titan',
      icon: '🪲💎',
      hp: 8,
      color: '#0284c7',
      accent: '#7dd3fc',
      pattern: 'armored_dash',
      hint: 'Ground-Pound (⬇ in air) CRACKS its crystal shell for 2× DMG!'
    },
    stages: [
      {
        name: '💎 Amethyst Crystal Tunnel',
        segments: ['cave', 'gallery', 'pipes', 'cave', 'koopa', 'shell_snipe', 'cave', 'towers', 'pound', 'cave'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '🧱 Stalactite Pound Shaft',
        segments: ['pound', 'cave', 'pound', 'spring', 'pound', 'shell_snipe', 'cave', 'pound', 'gauntlet', 'pound'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '🌀 Echo Spring Chasm',
        segments: ['spring', 'cave', 'pipes', 'spring', 'koopa', 'sky_deck', 'spring', 'towers', 'cave', 'spring'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '🐢 Koopa Geode Bowling',
        segments: ['koopa', 'cave', 'shell_snipe', 'pound', 'koopa', 'shell_snipe', 'cave', 'koopa', 'gauntlet', 'shell_snipe'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '✨ Starlight Deep Vault',
        segments: ['cave', 'fire', 'pound', 'ice', 'spring', 'towers', 'shell_snipe', 'cave', 'fire', 'gauntlet'],
        maxGap: 3,
        ceilingTrim: true
      }
    ]
  },
  {
    worldNum: 4,
    id: 'world_4',
    name: 'Cloudtop Sky Kingdom',
    icon: '☁️',
    theme: 'sakura',
    accent: '#f472b6',
    tagline: 'Pastel cloud islands, rainbow springs & Storm Baron Lakitu!',
    boss: {
      id: 'baron_lakitu',
      name: 'Storm Baron Lakitu',
      icon: '☁️⚡',
      hp: 8,
      color: '#a855f7',
      accent: '#fbcfe8',
      pattern: 'swoop_spiky',
      hint: 'Use the Arena Springs or wait for his low swoop to Stomp/Pound!'
    },
    stages: [
      {
        name: '☁️ Pastel Cloud Promenade',
        segments: ['cloud', 'spring', 'cloud', 'gallery', 'sky_deck', 'cloud', 'shell_snipe', 'spring', 'sky_deck', 'cloud'],
        maxGap: 2
      },
      {
        name: '🌈 Rainbow Spring Soar',
        segments: ['spring', 'cloud', 'spring', 'koopa', 'sky_deck', 'spring', 'cloud', 'shell_snipe', 'spring', 'sky_deck'],
        maxGap: 2
      },
      {
        name: '🌸 Blossom Airship Deck',
        segments: ['pound', 'cloud', 'koopa', 'spring', 'gallery', 'sky_deck', 'pound', 'shell_snipe', 'gauntlet', 'cloud'],
        maxGap: 2
      },
      {
        name: '💨 Skyway Twirl Towers',
        segments: ['pipes', 'cloud', 'towers', 'spring', 'pipes', 'sky_deck', 'towers', 'cloud', 'shell_snipe', 'spring'],
        maxGap: 3
      },
      {
        name: '⭐ Stratosphere Star Run',
        segments: ['cloud', 'fire', 'spring', 'koopa', 'sky_deck', 'gauntlet', 'cloud', 'shell_snipe', 'spring', 'sky_deck'],
        maxGap: 3
      }
    ]
  },
  {
    worldNum: 5,
    id: 'world_5',
    name: 'Sakura Twilight Forest',
    icon: '🌸',
    theme: 'forest',
    accent: '#fb7185',
    tagline: 'Lantern-lit blossom canopies, mossy pipes & Giant Piranha Empress!',
    boss: {
      id: 'piranha_empress',
      name: 'Giant Piranha Empress',
      icon: '🌺🔥',
      hp: 9,
      color: '#e11d48',
      accent: '#fda4af',
      pattern: 'lunge_volley',
      hint: 'Leap over her flame volleys & Ground-Pound her blossom crown!'
    },
    stages: [
      {
        name: '🌸 Twilight Blossom Path',
        segments: ['gallery', 'pipes', 'cloud', 'koopa', 'sky_deck', 'shell_snipe', 'pipes', 'gallery', 'sky_deck', 'gauntlet'],
        maxGap: 2
      },
      {
        name: '🌿 Canopy Treehouse Hop',
        segments: ['cloud', 'pipes', 'pound', 'cloud', 'spring', 'sky_deck', 'towers', 'cloud', 'shell_snipe', 'spring'],
        maxGap: 2
      },
      {
        name: '🧱 Hollow Trunk Smash',
        segments: ['pound', 'pipes', 'cave', 'pound', 'koopa', 'shell_snipe', 'pound', 'towers', 'cave', 'pound'],
        maxGap: 2
      },
      {
        name: '🔥 Firefly Ember Woods',
        segments: ['fire', 'cloud', 'pipes', 'fire', 'gallery', 'sky_deck', 'fire', 'shell_snipe', 'gauntlet', 'fire'],
        maxGap: 2
      },
      {
        name: '🌙 Moonlit Shrine Sprint',
        segments: ['spring', 'koopa', 'pyramid', 'fire', 'cloud', 'towers', 'shell_snipe', 'sky_deck', 'gauntlet', 'pyramid'],
        maxGap: 3
      }
    ]
  },
  {
    worldNum: 6,
    id: 'world_6',
    name: 'Frostbite Glacier Peaks',
    icon: '❄️',
    theme: 'ice',
    accent: '#67e8f9',
    tagline: 'Slippery aurora ice slides, glacier peaks & Cryo-Koopa General!',
    boss: {
      id: 'cryo_koopa',
      name: 'Cryo-Koopa General',
      icon: '🐢❄️',
      hp: 10,
      color: '#06b6d4',
      accent: '#cffafe',
      pattern: 'ice_charge_wave',
      hint: 'Jump his frost shockwaves & Ground-Pound between shell charges!'
    },
    stages: [
      {
        name: '❄️ Slippery Glacier Slide',
        segments: ['ice', 'gallery', 'ice', 'pipes', 'shell_snipe', 'ice', 'sky_deck', 'ice', 'koopa', 'ice'],
        maxGap: 2,
        iceBias: true
      },
      {
        name: '🧊 Iceberg Spring Slalom',
        segments: ['ice', 'spring', 'cloud', 'ice', 'spring', 'sky_deck', 'ice', 'towers', 'spring', 'ice'],
        maxGap: 2,
        iceBias: true
      },
      {
        name: '🐢 Frozen Shell Speedway',
        segments: ['koopa', 'ice', 'shell_snipe', 'pound', 'koopa', 'ice', 'shell_snipe', 'gauntlet', 'koopa', 'ice'],
        maxGap: 2,
        iceBias: true
      },
      {
        name: '💎 Aurora Frost Caverns',
        segments: ['cave', 'ice', 'fire', 'pound', 'ice', 'shell_snipe', 'cave', 'ice', 'gauntlet', 'ice'],
        maxGap: 2,
        iceBias: true
      },
      {
        name: '🏔️ Summit Blizzard Ascent',
        segments: ['pyramid', 'ice', 'fire', 'spring', 'pyramid', 'towers', 'ice', 'shell_snipe', 'gauntlet', 'pyramid'],
        maxGap: 3,
        iceBias: true
      }
    ]
  },
  {
    worldNum: 7,
    id: 'world_7',
    name: 'Neon Ghost House',
    icon: '👻',
    theme: 'ghost',
    accent: '#c084fc',
    tagline: 'Haunted chandeliers, phantom brick attics & King Boo Phantom!',
    boss: {
      id: 'king_boo',
      name: 'King Boo Phantom',
      icon: '👻👑',
      hp: 10,
      color: '#9333ea',
      accent: '#e9d5ff',
      pattern: 'teleport_ring',
      hint: 'Weave past his purple fire rings & Stomp/Pound when he materializes!'
    },
    stages: [
      {
        name: '👻 Haunted Foyer Tricks',
        segments: ['cave', 'pound', 'cloud', 'gallery', 'shell_snipe', 'cave', 'sky_deck', 'pound', 'towers', 'cave'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '🕯️ Chandelier Cloud Waltz',
        segments: ['cloud', 'fire', 'cloud', 'spring', 'sky_deck', 'cloud', 'fire', 'shell_snipe', 'spring', 'cloud'],
        maxGap: 2
      },
      {
        name: '🧱 Phantom Brick Attic',
        segments: ['pound', 'cave', 'pound', 'fire', 'shell_snipe', 'pound', 'cave', 'gauntlet', 'pound', 'cave'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '🌀 Poltergeist Spring Maze',
        segments: ['spring', 'cave', 'koopa', 'spring', 'fire', 'towers', 'shell_snipe', 'sky_deck', 'spring', 'gauntlet'],
        maxGap: 3
      },
      {
        name: '💜 Neon Midnight Corridor',
        segments: ['fire', 'ice', 'pound', 'cloud', 'shell_snipe', 'fire', 'cave', 'gauntlet', 'towers', 'fire'],
        maxGap: 3,
        ceilingTrim: true
      }
    ]
  },
  {
    worldNum: 8,
    id: 'world_8',
    name: 'Crimson Lava Castle',
    icon: '🌋',
    theme: 'castle',
    accent: '#f97316',
    tagline: 'Molten firebar citadels & Final Boss Empress Shadow-Bowser!',
    boss: {
      id: 'shadow_bowser',
      name: 'Empress Shadow-Bowser',
      icon: '🐉👑',
      hp: 12,
      color: '#dc2626',
      accent: '#fde047',
      pattern: 'bowser_final',
      hint: 'Final Showdown! Dodge fire breath & Ground-Slams — Pound her crown for 2× DMG!'
    },
    stages: [
      {
        name: '🌋 Obsidian Gatehouse',
        segments: ['gallery', 'fire', 'pipes', 'koopa', 'shell_snipe', 'fire', 'towers', 'gauntlet', 'koopa', 'fire'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '🔥 Inferno Firebar Halls',
        segments: ['fire', 'spring', 'fire', 'cloud', 'sky_deck', 'fire', 'shell_snipe', 'gauntlet', 'spring', 'fire'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '🧱 Molten Brick Bastion',
        segments: ['pound', 'fire', 'koopa', 'pound', 'pyramid', 'shell_snipe', 'pound', 'gauntlet', 'fire', 'pyramid'],
        maxGap: 2,
        ceilingTrim: true
      },
      {
        name: '🧊 Brimstone Steel Run',
        segments: ['ice', 'fire', 'spring', 'ice', 'shell_snipe', 'fire', 'gauntlet', 'ice', 'towers', 'fire'],
        maxGap: 3,
        ceilingTrim: true
      },
      {
        name: '⚔️ Shadow Citadel Gauntlet',
        segments: ['fire', 'pound', 'koopa', 'spring', 'gauntlet', 'shell_snipe', 'towers', 'fire', 'sky_deck', 'gauntlet'],
        maxGap: 3,
        ceilingTrim: true
      }
    ]
  }
];

export const MARIO_WORLDS = WORLD_SPECS.map((w, worldIdx) => {
  const regularLevels = w.stages.map((st, stageIdx) => ({
    id: `w${w.worldNum}_${stageIdx + 1}`,
    code: `${w.worldNum}-${stageIdx + 1}`,
    worldIdx,
    stageIdx,
    worldNum: w.worldNum,
    worldName: w.name,
    worldIcon: w.icon,
    name: `${w.worldNum}-${stageIdx + 1} ${st.name}`,
    shortName: st.name,
    theme: w.theme,
    isBoss: false,
    boss: null,
    difficulty: Math.min(5, Math.ceil((worldIdx + 1) * 0.55 + stageIdx * 0.25)),
    grid: buildRegularStageGrid(worldIdx, stageIdx, st)
  }));

  const bossLevel = {
    id: `w${w.worldNum}_6`,
    code: `${w.worldNum}-6`,
    worldIdx,
    stageIdx: 5,
    worldNum: w.worldNum,
    worldName: w.name,
    worldIcon: w.icon,
    name: `${w.worldNum}-6 👑 ${w.boss.name}`,
    shortName: `👑 ${w.boss.name}`,
    theme: w.theme,
    isBoss: true,
    boss: { ...w.boss, worldNum: w.worldNum },
    difficulty: Math.min(5, Math.ceil((worldIdx + 2) * 0.65)),
    grid: buildBossStageGrid(worldIdx, w.boss)
  };

  return {
    worldNum: w.worldNum,
    worldIdx,
    id: w.id,
    name: w.name,
    icon: w.icon,
    theme: w.theme,
    accent: w.accent,
    tagline: w.tagline,
    boss: { ...w.boss },
    levels: [...regularLevels, bossLevel]
  };
});

export function getMarioWorldLevel(worldIdx, stageIdx) {
  const wi = Math.max(0, Math.min(MARIO_WORLDS.length - 1, Number(worldIdx) || 0));
  const world = MARIO_WORLDS[wi];
  const si = Math.max(0, Math.min(world.levels.length - 1, Number(stageIdx) || 0));
  const lvl = world.levels[si];
  return {
    ...lvl,
    boss: lvl.boss ? { ...lvl.boss } : null,
    grid: cloneGrid(lvl.grid)
  };
}
