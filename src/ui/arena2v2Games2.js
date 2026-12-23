// Velvet & Spotlight — ⚔️ Flagship 2v2 Xbox-Mapped Kawaii-Evil Arena Games (Part 2)
//   4. 👶🧩 Baby Puzzle Fighter 2v2 (Super Puzzle Fighter Style — Cute Baby-Chibi Heroes vs Evil Babies!)
//   5. ⚔️🏰 Velvet Legends 2v2 (One-Lane Mobile Legends / ARAM MOBA with Xbox Twin-Stick Controls!)
//   6. 🎨📐 Velvet Territory 2v2 (Paper.io 2 Style 2v2 Territory Capture with 360° Analog Steer!)

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { mapClientToCanvas } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getArenaAiProfile } from '../engine/teamArenaMmr.js';
import { getActiveP2SeatBadge, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { cleanupVelvetLegendsMoba, mountVelvetLegendsMoba } from './velvetLegendsMoba.js';
import { cleanupPuzzleFighter2v2, mountPuzzleFighter2v2 } from './puzzleFighter2v2Game.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  drawAnimeSpeedLines,
  drawCuteFace,
  drawCuteHeart,
  drawFairyLightGarland,
  drawFloatingScorePop,
  drawKawaiiAccessory,
  drawKawaiiCandyBlock,
  drawOutlinedCallout,
  drawSakuraPetals,
  drawShockwaveRing,
  drawSparkBurst,
  drawSparkleStar
} from './kawaiiArcadeArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let activeArena2Cleanup = null;
export function cleanupArena2v2Part2() {
  gamepad.setMinigameHandler(null);
  cleanupVelvetLegendsMoba();
  cleanupPuzzleFighter2v2();
  if (typeof activeArena2Cleanup === 'function') {
    try { activeArena2Cleanup(); } catch {}
    activeArena2Cleanup = null;
  }
}

// =========================================================================
// 4. 💎⚔️ SUPER PUZZLE FIGHTER 2v2 — AUTHENTIC 4 SEPARATE WELLS CO-OP!
//    Delegates to puzzleFighter2v2Game.js (Separate P1 & P2 Boards + Rivals!)
// =========================================================================
export function mountBabyPuzzleFighter2v2(container, opts = {}) {
  cleanupArena2v2Part2();
  mountPuzzleFighter2v2(container, opts);
}

// Legacy unused helper placeholder removed cleanly above.
function _unusedLegacyRemoved() {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', skillCalibration = null, onComplete } = {};
  void charDef; void coop; void p1Name; void p2Name; void skillCalibration; void onComplete;

  const first = (charDef?.name || 'Marisol').split(' ')[0];
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_baby_puzzle', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || 1000);

  const COLS = 6;
  const ROWS = 11;
  const CELL = 32;
  const W = 820;
  const PLAY_H = 414;
  const BAR_H = 26;
  const H = PLAY_H + BAR_H;
  const LEFT_X = 34;
  const RIGHT_X = W - 34 - COLS * CELL;
  const TOP_Y = 50;
  const COLORS = ['#fb5c7a', '#facc15', '#34d399', '#60a5fa'];
  const COLOR_NAMES = ['Red', 'Gold', 'Green', 'Blue'];
  const WALL_KICK_OFFSETS = [[0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1], [-2, 0], [2, 0]];

  const makeWell = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  const blueWell = makeWell();
  const redWell = makeWell();

  const spawnPair = () => ({
    x: 2,
    y: 0,
    rot: 0, // 0: b above a, 1: b right, 2: b below, 3: b left
    a: { col: Math.floor(Math.random() * COLORS.length), crash: Math.random() < 0.32, counter: 0 },
    b: { col: Math.floor(Math.random() * COLORS.length), crash: Math.random() < 0.3, counter: 0 },
    lastBlockedRotTs: 0
  });

  let activePair = spawnPair();
  const MAX_BABY_HP = 100;
  const babies = {
    p1: { hp: MAX_BABY_HP, maxHp: MAX_BABY_HP, name: p1Name },
    p2: { hp: MAX_BABY_HP, maxHp: MAX_BABY_HP, name: coop ? p2Name : first },
    e1: { hp: MAX_BABY_HP, maxHp: MAX_BABY_HP, name: evil1.short },
    e2: { hp: MAX_BABY_HP, maxHp: MAX_BABY_HP, name: evil2.short }
  };
  const getBlueTotalHp = () => babies.p1.hp + babies.p2.hp;
  const getRedTotalHp = () => babies.e1.hp + babies.e2.hp;
  function damageBabyTeam(team, dmg) {
    const pair = team === 'blue' ? [babies.p1, babies.p2] : [babies.e1, babies.e2];
    const target = pair[0].hp > 0 ? pair[0] : pair[1];
    if (!target || target.hp <= 0) return;
    const overflow = Math.max(0, dmg - target.hp);
    target.hp = Math.max(0, target.hp - dmg);
    if (target.hp <= 0) {
      callouts.push({
        text: `😵 BABY ${target.name.slice(0, 7).toUpperCase()} KO!`,
        x: W / 2 + (team === 'blue' ? -58 : 58),
        y: 200,
        col: team === 'blue' ? '#fda4af' : '#fef08a',
        life: 1.35
      });
    }
    if (overflow > 0 && target === pair[0] && pair[1].hp > 0) {
      pair[1].hp = Math.max(0, pair[1].hp - overflow);
    }
  }
  let babyAttackAnim = 0; // >0 Blue Baby leaps right, <0 Evil Baby leaps left!
  let tantrumCharge = 40;
  let dropAcc = 0;
  let animT = 0;
  let paused = false;
  let finished = false;
  let lastTs = performance.now();
  let raf = null;
  let sparks = [];
  let attackArcs = []; // { sx, sy, ex, ey, t, col }
  let popLightningArcs = []; // { x1, y1, x2, y2, col, life, maxLife, seed }
  let flyingCounterOrbs = []; // { sx, sy, ex, ey, targetTeam, targetCol, colorIdx, counterVal, t, colHex, trail }
  let combatBanner = { text: '', col: '#fef08a', timer: 0 };
  let squeezeHintT = 0;
  let callouts = [];
  // Visible AI Partner & Enemy AI States so EVERY move is 100% crystal-clear!
  const partnerName = coop ? p2Name : first;
  const allyBot = {
    phase: 'watch',
    col: 2,
    color: 0,
    isCrash: true,
    dropY: 0,
    timer: 1.5,
    intent: '👀 Watching Stack',
    status: `🎀 ${partnerName}: Watching your stacks for a Crash combo!`
  };
  const evilBot = {
    phase: 'watch',
    actorIdx: 0, // 0 = Evil 1, 1 = Evil 2
    col: 3,
    color: 0,
    isCrash: false,
    dropY: 0,
    timer: 1.25,
    intent: '🎯 Planning Move'
  };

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

  // Classic Capcom Super Puzzle Fighter II Turbo Wall-Kick + 1-Column Tunnel 180° Double-Tap Flip!
  function tryRotatePair(well, pair, dir = 1) {
    const nr = (pair.rot + dir + 4) % 4;
    for (let i = 0; i < WALL_KICK_OFFSETS.length; i++) {
      const [kx, ky] = WALL_KICK_OFFSETS[i];
      // Prevent ±2 kicks from phasing through a solid stack wall (preserves 1-column tunnel 180° flip!)
      if (Math.abs(kx) === 2) {
        const midX = pair.x + Math.sign(kx);
        const midY = pair.y + ky;
        if (midX < 0 || midX >= COLS || (midY >= 0 && midY < ROWS && well[midY][midX])) continue;
      }
      if (pairValid(well, pair.x + kx, pair.y + ky, nr)) {
        pair.x += kx;
        pair.y += ky;
        pair.rot = nr;
        pair.lastBlockedRotTs = 0;
        return { rotated: true, kicked: kx !== 0 || ky !== 0, flipped180: false };
      }
    }
    // Blocked on both sides (e.g. squeezed inside a 1-column tunnel): quick double-tap executes a 180° swap!
    const now = performance.now();
    if (pair.lastBlockedRotTs > 0 && now - pair.lastBlockedRotTs <= 500) {
      const tmp = pair.a;
      pair.a = pair.b;
      pair.b = tmp;
      pair.lastBlockedRotTs = 0;
      squeezeHintT = 0;
      return { rotated: true, kicked: false, flipped180: true };
    }
    pair.lastBlockedRotTs = now;
    squeezeHintT = 0.65;
    return { rotated: false, kicked: false, flipped180: false, primed180: true };
  }

  function applyGravity(well) {
    for (let c = 0; c < COLS; c++) {
      let writeR = ROWS - 1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (well[r][c]) {
          well[writeR][c] = well[r][c];
          if (writeR !== r) well[r][c] = null;
          writeR -= 1;
        }
      }
    }
  }

  // Find contiguous 2x2+ same-color Normal Gem blocks to render as fused glossy Power Gems!
  function findPowerGemRects(well) {
    const used = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const rects = [];
    const isNormalOf = (r, c, col) => {
      const cell = well[r]?.[c];
      return Boolean(cell && !cell.crash && !(cell.counter > 0) && cell.col === col && !used[r][c]);
    };
    while (true) {
      let best = null;
      for (let r = 0; r < ROWS - 1; r++) {
        for (let c = 0; c < COLS - 1; c++) {
          const cell = well[r][c];
          if (!cell || cell.crash || cell.counter > 0 || used[r][c]) continue;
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
              if (!best || area > best.area) {
                best = { r, c, w: curW, h, col, area };
              }
            }
          }
        }
      }
      if (!best) break;
      for (let rr = best.r; rr < best.r + best.h; rr++) {
        for (let cc = best.c; cc < best.c + best.w; cc++) {
          used[rr][cc] = true;
        }
      }
      rects.push(best);
    }
    return { rects, used };
  }

  function tickCounterGems(well, ox) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = well[r][c];
        if (cell && cell.counter > 0) {
          cell.counter -= 1;
          if (cell.counter === 0) {
            for (let i = 0; i < 4; i++) {
              sparks.push({
                x: ox + c * CELL + CELL / 2,
                y: TOP_Y + r * CELL + CELL / 2,
                vx: (Math.random() - 0.5) * 140,
                vy: -50 - Math.random() * 80,
                col: '#fef08a',
                size: 4.5,
                life: 0.85
              });
            }
          }
        }
      }
    }
  }

  function dropCounterGemIntoWell(well, targetCol, colorIdx, counterVal, ox) {
    let col = Math.max(0, Math.min(COLS - 1, targetCol));
    if (well[0][col]) {
      // Pick any open column if target column top is already full
      const openCols = [];
      for (let c = 0; c < COLS; c++) {
        if (!well[0][c]) openCols.push(c);
      }
      if (openCols.length === 0) return;
      col = openCols[Math.floor(Math.random() * openCols.length)];
    }
    well[0][col] = { col: colorIdx, crash: false, counter: counterVal };
    applyGravity(well);
    let landR = 0;
    while (landR < ROWS - 1 && !well[landR][col]) landR += 1;
    const cx = ox + col * CELL + CELL / 2;
    const cy = TOP_Y + landR * CELL + CELL / 2;
    for (let i = 0; i < 3; i++) {
      sparks.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 110, vy: -40 - Math.random() * 60, col: COLORS[colorIdx], size: 4, life: 0.7 });
    }
  }

  function resolveCrashes(well, ownerTeam, actorTag = '') {
    applyGravity(well);
    let totalPopped = 0;
    let powerBonusCells = 0;
    let dominantColor = 0;
    let maxColorCount = 0;
    const colorTallies = [0, 0, 0, 0];
    let sumPopX = 0;
    let sumPopY = 0;
    let guard = 0;
    const ox = ownerTeam === 'blue' ? LEFT_X : RIGHT_X;

    while (guard < 5) {
      guard += 1;
      const { used: powerMask } = findPowerGemRects(well);
      const toPop = new Set();
      const clusterLinks = []; // [{ sr, sc, nr, nc, col }]

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = well[r][c];
          if (!cell || !cell.crash || cell.counter > 0) continue;
          const col = cell.col;
          // BFS connected same-color unlocked gems (Counter Gems with counter > 0 stay locked!)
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
              if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !vis.has(k) && nb && nb.col === col && !(nb.counter > 0)) {
                vis.add(k);
                q.push([nr, nc]);
                edges.push({ sr: cr, sc: cc, nr, nc, col });
              }
            });
          }
          if (vis.size >= 2) {
            vis.forEach((k) => toPop.add(k));
            edges.forEach((ed) => clusterLinks.push(ed));
          }
        }
      }
      if (toPop.size === 0) break;
      totalPopped += toPop.size;

      // Spawn bright electric lightning arcs connecting every popping gem in the chain!
      clusterLinks.forEach((ed) => {
        popLightningArcs.push({
          x1: ox + ed.sc * CELL + CELL / 2,
          y1: TOP_Y + ed.sr * CELL + CELL / 2,
          x2: ox + ed.nc * CELL + CELL / 2,
          y2: TOP_Y + ed.nr * CELL + CELL / 2,
          col: COLORS[ed.col],
          life: 0.56,
          maxLife: 0.56,
          seed: Math.random() * 100
        });
      });

      toPop.forEach((k) => {
        const [r, c] = k.split(',').map(Number);
        const cIdx = well[r][c]?.col || 0;
        colorTallies[cIdx] += 1;
        if (colorTallies[cIdx] > maxColorCount) {
          maxColorCount = colorTallies[cIdx];
          dominantColor = cIdx;
        }
        if (powerMask[r][c]) powerBonusCells += 1;
        const cx = ox + c * CELL + CELL / 2;
        const cy = TOP_Y + r * CELL + CELL / 2;
        sumPopX += cx;
        sumPopY += cy;
        const colHex = COLORS[cIdx];
        for (let i = 0; i < 4; i++) {
          sparks.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 210, vy: -85 - Math.random() * 105, col: colHex, size: 5.5, life: 1 });
        }
        well[r][c] = null;
      });
      applyGravity(well);
    }

    if (totalPopped > 0) {
      const dmg = Math.round(totalPopped * 9 + (totalPopped >= 5 ? 16 : 0) + powerBonusCells * 3);
      const colorName = COLOR_NAMES[dominantColor].toUpperCase();
      const originX = sumPopX / totalPopped;
      const originY = sumPopY / totalPopped;
      audio.playArcadeFoley('tetris_clear', Math.min(4, Math.ceil(totalPopped / 2)));
      screenPunch();

      if (ownerTeam === 'blue') {
        const sentCount = Math.min(6, Math.max(1, totalPopped - 1 + (powerBonusCells >= 4 ? 1 : 0)));
        damageBabyTeam('red', dmg);
        tantrumCharge = Math.min(100, tantrumCharge + totalPopped * 10);
        babyAttackAnim = 1;
        attackArcs.push({ sx: originX, sy: originY, ex: W / 2 + 64, ey: 225, t: 0, col: '#fef08a' });
        // Launch visible glowing Counter Gem Orbs flying across the arena onto the Evil Board!
        for (let i = 0; i < sentCount; i++) {
          const targetCol = Math.floor(Math.random() * COLS);
          const sendColorIdx = i % 2 === 0 ? dominantColor : Math.floor(Math.random() * COLORS.length);
          flyingCounterOrbs.push({
            sx: originX,
            sy: originY,
            ex: RIGHT_X + targetCol * CELL + CELL / 2,
            ey: TOP_Y + CELL * 0.8,
            targetTeam: 'red',
            targetCol,
            colorIdx: sendColorIdx,
            counterVal: 5,
            t: -i * 0.08,
            colHex: COLORS[sendColorIdx],
            trail: []
          });
        }
        const msg = actorTag === 'ALLY'
          ? `🤝 ALLY CRASHED ${totalPopped} ${colorName} → SENT +${sentCount} GEMS!`
          : `👑 YOU CRASHED ${totalPopped} ${colorName} → SENT +${sentCount} GEMS!`;
        combatBanner = { text: msg, col: actorTag === 'ALLY' ? '#fbcfe8' : '#fef08a', timer: 2.35 };
        callouts.push({ text: `💥 ${actorTag === 'ALLY' ? 'ALLY' : 'YOU'} POP ×${totalPopped}! +${sentCount} COUNTER!`, x: W / 2, y: 158, col: '#fef08a', life: 1.45 });
      } else {
        const sentCount = Math.min(4, Math.max(1, Math.floor(totalPopped * 0.65)));
        const eDmg = Math.round(dmg * 0.72);
        damageBabyTeam('blue', eDmg);
        babyAttackAnim = -1;
        attackArcs.push({ sx: originX, sy: originY, ex: W / 2 - 64, ey: 225, t: 0, col: '#fb7185' });
        // Launch visible glowing Counter Gem Orbs flying across the arena onto Blue Board!
        for (let i = 0; i < sentCount; i++) {
          const targetCol = Math.floor(Math.random() * COLS);
          const sendColorIdx = i % 2 === 0 ? dominantColor : Math.floor(Math.random() * COLORS.length);
          flyingCounterOrbs.push({
            sx: originX,
            sy: originY,
            ex: LEFT_X + targetCol * CELL + CELL / 2,
            ey: TOP_Y + CELL * 0.8,
            targetTeam: 'blue',
            targetCol,
            colorIdx: sendColorIdx,
            counterVal: 5,
            t: -i * 0.09,
            colHex: COLORS[sendColorIdx],
            trail: []
          });
        }
        const who = actorTag || 'ENEMY';
        const msg = `😈 ${who} SMASHED ${totalPopped} ${colorName} → INCOMING +${sentCount}!`;
        combatBanner = { text: msg, col: '#fda4af', timer: 2.35 };
        callouts.push({ text: `😈 ${who} POP ×${totalPopped} → +${sentCount} INCOMING!`, x: W / 2, y: 194, col: '#fda4af', life: 1.45 });
      }
      updateHud();
      if (getBlueTotalHp() <= 0 || getRedTotalHp() <= 0) setTimeout(finish, 460);
    }
  }

  function lockActivePair() {
    const [ox, oy] = pairOffsets(activePair.rot);
    if (activePair.y >= 0) blueWell[activePair.y][activePair.x] = activePair.a;
    if (activePair.y + oy >= 0) blueWell[activePair.y + oy][activePair.x + ox] = activePair.b;
    tickCounterGems(blueWell, LEFT_X);
    resolveCrashes(blueWell, 'blue', 'YOU');
    activePair = spawnPair();
    if (!pairValid(blueWell, activePair.x, activePair.y, activePair.rot)) {
      damageBabyTeam('blue', 45);
      blueWell.splice(0, 3);
      while (blueWell.length < ROWS) blueWell.unshift(Array(COLS).fill(null));
      updateHud();
      if (getBlueTotalHp() <= 0) setTimeout(finish, 460);
    }
  }

  function triggerBabyTantrum() {
    if (finished || paused || tantrumCharge < 100) return;
    tantrumCharge = 0;
    damageBabyTeam('red', 44);
    babyAttackAnim = 1.2;
    screenAuraFlash('gold');
    audio.playArcadeFoley('hyper_beam');
    combatBanner = { text: '🧸 SUPER BABY TEDDY BEAM -44 DMG!!', col: '#fef08a', timer: 2.0 };
    callouts.push({ text: '🧸 SUPER BABY TEDDY BEAM -44!!', x: W / 2, y: 132, col: '#fef08a', life: 1.4 });
    updateHud();
    if (getRedTotalHp() <= 0) setTimeout(finish, 460);
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(255,148,200,0.78);background:linear-gradient(155deg, rgba(44,14,54,0.99), rgba(14,8,28,0.99));">
      <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-crimson">👶🧩 BABY PUZZLE FIGHTER 2v2 · SUPER CUTE GEM-CRASH BATTLER!</span>
            <span class="tag tag-emerald" id="bp-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
            <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
          </div>
          <h2 style="margin-top:3px;">Baby ${esc(p1Name)} &amp; Baby ${esc(coop ? p2Name : first)} vs. 😈 Evil Babies ${esc(evil1.short)} &amp; ${esc(evil2.short)}!</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button id="bp-finish-now" class="btn btn-ghost btn-xs">✓ Wrap Bout</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:6px;">
        <div class="metric-pill">🍼 P1 HP: <strong id="bp-p1hp" style="color:#9cf5d2;">100</strong> · 🎀 P2 HP: <strong id="bp-p2hp" style="color:#fbcfe8;">100</strong></div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">😈 Evil Babies: <strong id="bp-e1hp" style="color:#ff85a2;">100</strong> / <strong id="bp-e2hp" style="color:#d8b4fe;">100</strong></div>
        <div class="metric-pill">🧸 Teddy Meter: <strong id="bp-sup" style="color:var(--gold-soft);">40%</strong></div>
      </div>

      <canvas id="babypuz-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(255,148,200,0.62);"></canvas>

      <div class="between" style="margin-top:7px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;">
          <button type="button" id="bp-l" class="btn btn-ghost btn-xs">◀</button>
          <button type="button" id="bp-rot" class="btn btn-gold btn-xs">⟳ Rot [A/B]</button>
          <button type="button" id="bp-r" class="btn btn-ghost btn-xs">▶</button>
          <button type="button" id="bp-slam" class="btn btn-primary btn-xs">⬇ Slam [Up/Space]</button>
          <button type="button" id="bp-super" class="btn btn-gold btn-xs">🧸 Teddy Super [Y]</button>
        </div>
        <div class="dim" style="font-size:0.71rem;">💥 Round Crash Orb pops matching Square Gems → Sends Counter Gems to hurt Evil Babies! · Auto Wall-Kick + Double-Tap 180° Flip!</div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('babypuz-canvas');
  const ctx = canvas.getContext('2d');
  const p1hpEl = document.getElementById('bp-p1hp');
  const p2hpEl = document.getElementById('bp-p2hp');
  const e1hpEl = document.getElementById('bp-e1hp');
  const e2hpEl = document.getElementById('bp-e2hp');
  const supEl = document.getElementById('bp-sup');

  const bpSeatEl = document.getElementById('bp-p2-seat');
  let p2BpHumanTs = 0;

  function updateHud() {
    if (p1hpEl) p1hpEl.textContent = babies.p1.hp > 0 ? String(Math.round(babies.p1.hp)) : 'KO';
    if (p2hpEl) p2hpEl.textContent = babies.p2.hp > 0 ? String(Math.round(babies.p2.hp)) : 'KO';
    if (e1hpEl) e1hpEl.textContent = babies.e1.hp > 0 ? String(Math.round(babies.e1.hp)) : 'KO';
    if (e2hpEl) e2hpEl.textContent = babies.e2.hp > 0 ? String(Math.round(babies.e2.hp)) : 'KO';
    if (supEl) supEl.textContent = `${Math.round(tantrumCharge)}%`;
    if (bpSeatEl) bpSeatEl.textContent = getActiveP2SeatBadge(aiProf.mmr);
  }

  function finish() {
    if (finished) return;
    finished = true;
    cleanupArena2v2Part2();
    const bTotal = getBlueTotalHp();
    const rTotal = getRedTotalHp();
    const won = bTotal >= rTotal;
    const pct = Math.min(100, Math.max(44, Math.round((won ? 78 : 44) + (bTotal / (MAX_BABY_HP * 2)) * 22)));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 28);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Blue Babies won the Puzzle Clash (${Math.round(babies.p1.hp)} & ${Math.round(babies.p2.hp)} HP left)!`
        : `Evil Babies won this round (${Math.round(rTotal)} HP left) — line up big Crash Orbs next match!`,
      streak: won ? 3 : 1,
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_baby_puzzle',
    gameTitle: 'Baby Puzzle Fighter 2v2',
    charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountBabyPuzzleFighter2v2(container, opts),
    onTeamBoost: () => { tantrumCharge = 100; triggerBabyTantrum(); }
  });

  const movePair = (dx, dy) => {
    if (finished || paused) return false;
    if (pairValid(blueWell, activePair.x + dx, activePair.y + dy, activePair.rot)) {
      activePair.x += dx;
      activePair.y += dy;
      if (dx !== 0) activePair.lastBlockedRotTs = 0;
      return true;
    }
    if (dy > 0) lockActivePair();
    return false;
  };
  const rotPair = (dir = 1) => {
    if (finished || paused) return;
    const res = tryRotatePair(blueWell, activePair, dir);
    if (res.rotated) {
      audio.playArcadeFoley('tetris_rotate');
      if (res.flipped180) {
        const cx = LEFT_X + activePair.x * CELL + CELL / 2;
        const cy = TOP_Y + Math.max(0, activePair.y) * CELL + CELL / 2;
        for (let i = 0; i < 4; i++) {
          sparks.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 120, vy: -50 - Math.random() * 50, col: '#fef08a', size: 4, life: 0.65 });
        }
      }
    } else if (res.primed180) {
      audio.playClick();
    }
  };
  const slamPair = () => {
    if (finished || paused) return;
    while (movePair(0, 1)) {}
  };

  document.getElementById('bp-l')?.addEventListener('click', () => movePair(-1, 0));
  document.getElementById('bp-r')?.addEventListener('click', () => movePair(1, 0));
  document.getElementById('bp-rot')?.addEventListener('click', () => rotPair(1));
  document.getElementById('bp-slam')?.addEventListener('click', slamPair);
  document.getElementById('bp-super')?.addEventListener('click', triggerBabyTantrum);
  document.getElementById('bp-finish-now')?.addEventListener('click', finish);

  const onKey = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'a' || e.key === 'ArrowLeft') movePair(-1, 0);
    else if (k === 'd' || e.key === 'ArrowRight') movePair(1, 0);
    else if (k === 's' || e.key === 'ArrowDown') movePair(0, 1);
    else if (k === 'w' || k === 'q') rotPair(-1);
    else if (k === 'e') rotPair(1);
    else if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); slamPair(); }
    else if (k === 'f') triggerBabyTantrum();
  };
  window.addEventListener('keydown', onKey);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (slot === 1) p2BpHumanTs = performance.now();
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      if (btn === 'LEFT') movePair(-1, 0);
      else if (btn === 'RIGHT') movePair(1, 0);
      else if (btn === 'DOWN') movePair(0, 1);
      else if (btn === 'UP') slamPair();
      else if (btn === 'A' || btn === 'X') rotPair(-1);
      else if (btn === 'B') rotPair(1);
      else if (btn === 'Y' || btn === 'RT') triggerBabyTantrum();
    },
    { dasMs: 135, arrMs: 42, noRepeatDirs: ['UP'] }
  );
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    p2BpHumanTs = performance.now();
    if (btn === 'A' || btn === 'X') rotPair(-1);
    else if (btn === 'B') rotPair(1);
    else if (btn === 'Y') slamPair();
    else if (btn === 'LT' || btn === 'RT') triggerBabyTantrum();
  });

  function getLandingRow(well, col) {
    if (col < 0 || col >= COLS) return -1;
    let r = ROWS - 1;
    while (r >= 0 && well[r][col]) r -= 1;
    return r;
  }

  // Exact landing positions for BOTH gems of a falling pair (accounting for independent column gravity!)
  function getPairGhostTargets(well, pair) {
    const [ox, oy] = pairOffsets(pair.rot);
    if (ox === 0) {
      const landBottom = getLandingRow(well, pair.x);
      if (landBottom < 0) return [];
      if (oy === -1) {
        return [
          { cx: pair.x, cy: landBottom, cell: pair.a, fromY: pair.y },
          { cx: pair.x, cy: landBottom - 1, cell: pair.b, fromY: pair.y + oy }
        ].filter((t) => t.cy >= 0);
      }
      return [
        { cx: pair.x, cy: landBottom, cell: pair.b, fromY: pair.y + oy },
        { cx: pair.x, cy: landBottom - 1, cell: pair.a, fromY: pair.y }
      ].filter((t) => t.cy >= 0);
    }
    const rA = getLandingRow(well, pair.x);
    const rB = getLandingRow(well, pair.x + ox);
    const out = [];
    if (rA >= 0) out.push({ cx: pair.x, cy: rA, cell: pair.a, fromY: pair.y });
    if (rB >= 0) out.push({ cx: pair.x + ox, cy: rB, cell: pair.b, fromY: pair.y + oy });
    return out;
  }

  // Find all unlocked cells in well that WILL POP if a crash orb of color `colorIdx` lands at `(landR, col)`!
  function getPreviewPopCells(well, col, colorIdx, forcedLandR = null) {
    let landR = forcedLandR !== null ? forcedLandR : getLandingRow(well, col);
    if (landR < 0 || landR >= ROWS) return { landR: -1, cells: new Set() };
    const vis = new Set();
    const q = [];
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
      const nr = landR + dr;
      const nc = col + dc;
      const nb = well[nr]?.[nc];
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && nb && nb.col === colorIdx && !(nb.counter > 0)) {
        const k = `${nr},${nc}`;
        if (!vis.has(k)) { vis.add(k); q.push([nr, nc]); }
      }
    });
    while (q.length) {
      const [cr, cc] = q.shift();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
        const nr = cr + dr;
        const nc = cc + dc;
        const k = `${nr},${nc}`;
        const nb = well[nr]?.[nc];
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !vis.has(k) && nb && nb.col === colorIdx && !(nb.counter > 0)) {
          vis.add(k);
          q.push([nr, nc]);
        }
      });
    }
    return { landR, cells: vis };
  }

  // Unmistakable Pulsing Round Bomb/Starburst Crash Gem Orb (💥) with Animated Shimmer Ring!
  function drawCrashOrb(cx, cy, colorHex, alpha = 1) {
    const pulse = 1 + Math.sin(animT * 9.5) * 0.1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    // Warm outer shimmer halo
    const halo = ctx.createRadialGradient(0, 0, CELL * 0.16, 0, 0, CELL * 0.56);
    halo.addColorStop(0, '#ffffff');
    halo.addColorStop(0.55, colorHex);
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.globalAlpha = alpha * (0.42 + Math.sin(animT * 7) * 0.18);
    ctx.beginPath(); ctx.arc(0, 0, CELL * 0.54, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = alpha;

    // Animated spinning shimmer ring!
    ctx.save();
    ctx.rotate(animT * 3.1);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4.5, 3]);
    ctx.beginPath(); ctx.arc(0, 0, CELL * 0.46, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Pulsing round bomb/starburst orb core
    ctx.scale(pulse, pulse);
    const orbG = ctx.createRadialGradient(-4, -5, 2, 0, 0, CELL * 0.4);
    orbG.addColorStop(0, '#ffffff');
    orbG.addColorStop(0.38, colorHex);
    orbG.addColorStop(1, '#1e0b2e');
    ctx.fillStyle = orbG;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, CELL * 0.37, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Bright starburst + crisp 💥 center emblem
    drawSparkleStar(ctx, 0, 0, 9.5, '#fef08a', animT * 4.2);
    drawSparkleStar(ctx, 0, 0, 6.2, '#ffffff', -animT * 3.5);
    ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💥', 0, 0.5);
    ctx.restore();
  }

  // Dark-rimmed Counter Gem with large bold countdown number (5..1)!
  function drawCounterGem(px, py, colorHex, count) {
    const cx = px + CELL / 2;
    const cy = py + CELL / 2;
    const urgent = count <= 1;
    ctx.save();
    // Heavy dark obsidian rim
    ctx.fillStyle = '#181026';
    ctx.strokeStyle = urgent ? '#fef08a' : '#4b3d63';
    ctx.lineWidth = urgent ? 2.6 : 2.2;
    ctx.beginPath();
    ctx.roundRect(px + 1.5, py + 1.5, CELL - 3, CELL - 3, 7);
    ctx.fill();
    ctx.stroke();

    // Dimmed color-tinted armored inner plate
    ctx.fillStyle = colorHex;
    ctx.globalAlpha = urgent ? 0.58 + Math.sin(animT * 10) * 0.16 : 0.44;
    ctx.beginPath();
    ctx.roundRect(px + 4.5, py + 4.5, CELL - 9, CELL - 9, 5);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Corner lock rivets
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    [[px + 5, py + 5], [px + CELL - 5, py + 5], [px + 5, py + CELL - 5], [px + CELL - 5, py + CELL - 5]].forEach(([rx, ry]) => {
      ctx.beginPath(); ctx.arc(rx, ry, 1.3, 0, Math.PI * 2); ctx.fill();
    });

    // Large bold countdown number (5, 4, 3, 2, 1)!
    ctx.font = '900 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(10, 6, 18, 0.95)';
    ctx.strokeText(String(count), cx, cy + 1);
    ctx.fillStyle = urgent ? '#fef08a' : '#ffffff';
    ctx.fillText(String(count), cx, cy + 1);
    ctx.restore();
  }

  // Glossy Fused 2x2+ Power Gem with Golden Border!
  function drawPowerGem(ox, rect) {
    const px = ox + rect.c * CELL + 1.5;
    const py = TOP_Y + rect.r * CELL + 1.5;
    const pw = rect.w * CELL - 3;
    const ph = rect.h * CELL - 3;
    const colorHex = COLORS[rect.col];
    const cx = px + pw / 2;
    const cy = py + ph / 2;
    ctx.save();
    const pg = ctx.createRadialGradient(px + pw * 0.32, py + ph * 0.25, 4, cx, cy, Math.max(pw, ph) * 0.72);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.24, colorHex);
    pg.addColorStop(0.88, colorHex);
    pg.addColorStop(1, 'rgba(24, 8, 36, 0.92)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 10);
    ctx.fill();

    // Glossy glass sheen
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.ellipse(px + pw * 0.36, py + ph * 0.2, pw * 0.28, ph * 0.11, -0.18, 0, Math.PI * 2);
    ctx.fill();

    // Shimmering Golden Power Gem Border!
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px + 1, py + 1, pw - 2, ph - 2, 9);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.45 + Math.sin(animT * 6 + rect.c) * 0.35})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(px + 3.5, py + 3.5, pw - 7, ph - 7, 7);
    ctx.stroke();

    // Big adorable power gem face in center!
    drawCuteFace(ctx, cx, cy + 2, {
      blink: Math.sin(animT * 1.4 + rect.r * 2 + rect.c) > 0.96,
      mood: 'grin',
      scale: Math.min(1.55, Math.min(pw, ph) / 42),
      eyeSpread: 7.5
    });
    drawSparkleStar(ctx, px + pw - 9, py + 9, 5.5, '#fef08a', animT * 3 + rect.r);
    ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#fef9c3';
    ctx.fillText(`★${rect.w}×${rect.h}`, px + pw - 5, py + ph - 3);
    ctx.restore();
  }

  // Translucent Ghost Gem Preview (dashed outline + soft tint so drop targets are unmistakable!)
  function drawGhostGem(px, py, cell, accentCol) {
    const cx = px + CELL / 2;
    const cy = py + CELL / 2;
    ctx.save();
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    if (cell.crash) {
      ctx.fillStyle = COLORS[cell.col];
      ctx.globalAlpha = 0.26;
      ctx.beginPath(); ctx.arc(cx, cy, CELL * 0.39, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(cx, cy, CELL * 0.42, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef08a';
      ctx.fillText('💥', cx, cy + 0.5);
    } else {
      ctx.fillStyle = COLORS[cell.col];
      ctx.globalAlpha = 0.24;
      ctx.beginPath(); ctx.roundRect(px + 2, py + 2, CELL - 4, CELL - 4, 7); ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.roundRect(px + 2, py + 2, CELL - 4, CELL - 4, 7); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Crisp glowing Lane Ownership Pill Header + Intent Tag above each board!
  function drawBoardHeader(ox, leftLabel, leftCol, rightLabel, rightCol, intentText, intentCol) {
    const bw = COLS * CELL;
    const halfW = bw / 2 - 3;
    // Left lane pill
    ctx.save();
    ctx.fillStyle = 'rgba(14, 8, 28, 0.9)';
    ctx.strokeStyle = leftCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(ox - 2, 10, halfW, 18, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = leftCol;
    ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(leftLabel, ox - 2 + halfW / 2, 19.5);

    // Right lane pill
    ctx.fillStyle = 'rgba(14, 8, 28, 0.9)';
    ctx.strokeStyle = rightCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(ox + bw / 2 + 5, 10, halfW, 18, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rightCol;
    ctx.fillText(rightLabel, ox + bw / 2 + 5 + halfW / 2, 19.5);

    // Live AI Intent Micro-Pill directly below lane ownership
    ctx.fillStyle = 'rgba(20, 10, 38, 0.92)';
    ctx.strokeStyle = intentCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(ox + 2, 30, bw - 4, 15, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = intentCol;
    ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(intentText.slice(0, 32), ox + bw / 2, 38);
    ctx.restore();
  }

  function drawWell(well, ox, col, highlightCells = null) {
    ctx.fillStyle = 'rgba(18, 8, 30, 0.92)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(ox - 4, TOP_Y - 4, COLS * CELL + 8, ROWS * CELL + 8, 12);
    ctx.fill();
    ctx.stroke();

    // Subtle column grid lines for crisp alignment readability
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      ctx.beginPath(); ctx.moveTo(ox + c * CELL, TOP_Y); ctx.lineTo(ox + c * CELL, TOP_Y + ROWS * CELL); ctx.stroke();
    }

    const { rects: powerRects, used: powerMask } = findPowerGemRects(well);

    // Draw fused 2x2+ Power Gems first
    powerRects.forEach((rect) => drawPowerGem(ox, rect));

    // Draw remaining individual cells (Normal Candy Gems, Crash Orbs, and Countdown Counter Gems!)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = well[r][c];
        if (!cell) continue;
        const px = ox + c * CELL;
        const py = TOP_Y + r * CELL;
        if (!powerMask[r][c]) {
          if (cell.counter > 0) {
            drawCounterGem(px, py, COLORS[cell.col], cell.counter);
          } else if (cell.crash) {
            drawCrashOrb(px + CELL / 2, py + CELL / 2, COLORS[cell.col]);
          } else {
            drawKawaiiCandyBlock(ctx, px, py, CELL, COLORS[cell.col], { face: (r + c) % 3 === 0 ? 'happy' : 'none', animT, seed: r * 5 + c });
          }
        }
        if (highlightCells && highlightCells.has(`${r},${c}`)) {
          ctx.save();
          ctx.strokeStyle = `rgba(254, 240, 138, ${0.65 + Math.sin(animT * 12) * 0.35})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(px + 2, py + 2, CELL - 4, CELL - 4, 6);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  function drawBabyChibi(cx, cy, colA, colB, isEvil, leapDir, babyState, intentTag = '') {
    const isKo = babyState && babyState.hp <= 0;
    ctx.save();
    const bob = isKo ? 0 : Math.sin(animT * 5 + (isEvil ? 2 : 0)) * 5;
    ctx.translate(cx + (isKo ? 0 : leapDir * 34), cy + bob);
    if (isKo) ctx.globalAlpha = 0.48;
    // Baby bib!
    ctx.fillStyle = '#fff5fa';
    ctx.beginPath();
    ctx.arc(0, 20, 16, 0, Math.PI);
    ctx.fill();
    // Big adorable baby head!
    const bg = ctx.createRadialGradient(-7, -10, 4, 0, 0, 28);
    bg.addColorStop(0, colA);
    bg.addColorStop(1, colB);
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute baby curl or devil horns!
    if (isEvil) {
      ctx.fillStyle = '#e11d48';
      ctx.beginPath(); ctx.moveTo(-12, -20); ctx.lineTo(-18, -32); ctx.lineTo(-5, -23); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -20); ctx.lineTo(18, -32); ctx.lineTo(5, -23); ctx.fill();
    } else {
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -27, 6, 0.2, Math.PI * 1.6); ctx.stroke();
    }
    drawCuteFace(ctx, 0, -2, { blink: isKo || Math.sin(animT * 1.4) > 0.95, mood: isKo ? 'worried' : isEvil ? 'fierce' : 'grin', scale: 1.05, eyeSpread: 7.5 });
    // Cute pacifier!
    ctx.fillStyle = isEvil ? '#c084fc' : '#ff7eb6';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 10, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Individual Baby HP Bar
    if (babyState) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,0.78)';
      ctx.fillRect(-22, -41, 44, 6);
      ctx.fillStyle = isEvil ? '#fb7185' : (babyState.hp > babyState.maxHp * 0.35 ? '#34d399' : '#facc15');
      ctx.fillRect(-21, -40, Math.max(0, 42 * (babyState.hp / babyState.maxHp)), 4);
      if (isKo) {
        drawOutlinedCallout(ctx, 'KO', 0, -50, '#fda4af', 10, 1, 1);
      } else if (intentTag) {
        drawOutlinedCallout(ctx, intentTag, 0, -51, isEvil ? '#fda4af' : '#fbcfe8', 8.5, 1, 0.95);
      }
    }
    ctx.restore();
  }

  let lastBpSeat = '';
  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupArena2v2Part2(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.045, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;
    if (babyAttackAnim > 0) babyAttackAnim = Math.max(0, babyAttackAnim - dt * 2.5);
    if (babyAttackAnim < 0) babyAttackAnim = Math.min(0, babyAttackAnim + dt * 2.5);
    if (combatBanner.timer > 0) combatBanner.timer = Math.max(0, combatBanner.timer - dt);
    if (squeezeHintT > 0) squeezeHintT = Math.max(0, squeezeHintT - dt);

    if (!paused) {
      dropAcc += dt;
      if (dropAcc >= 0.72) { dropAcc = 0; movePair(0, 1); }

      const p2Ctrl = getSeat2LiveControl({ p2HumanTs: p2BpHumanTs });
      if (p2Ctrl.isHuman) p2BpHumanTs = performance.now();
      const seatLabel = getActiveP2SeatBadge(aiProf.mmr);
      if (bpSeatEl && seatLabel !== lastBpSeat) {
        lastBpSeat = seatLabel;
        bpSeatEl.textContent = seatLabel;
      }

      // 🤖 VISIBLE Same-MMR AI Partner: clearly aims over your best stack with dashed guide + ghost + intent tag!
      if (!p2Ctrl.isHuman && performance.now() - p2BpHumanTs > 4500) {
        allyBot.timer -= dt;
        if (allyBot.phase === 'watch' && allyBot.timer <= 0) {
          // 1) Look for the BIGGEST matching color cluster to CRASH!
          let bestCol = -1;
          let bestColor = 0;
          let bestCount = 0;
          for (let c = 0; c < COLS; c++) {
            if (blueWell[0][c]) continue;
            for (let r = 1; r < ROWS; r++) {
              if (blueWell[r][c]) {
                if (!(blueWell[r][c].counter > 0)) {
                  const colIdx = blueWell[r][c].col;
                  const prev = getPreviewPopCells(blueWell, c, colIdx);
                  if (prev.cells.size > bestCount) {
                    bestCount = prev.cells.size;
                    bestCol = c;
                    bestColor = colIdx;
                  }
                }
                break;
              }
            }
          }
          if (bestCol >= 0 && bestCount >= 2) {
            allyBot.phase = 'aiming';
            allyBot.col = bestCol;
            allyBot.color = bestColor;
            allyBot.isCrash = true;
            allyBot.dropY = TOP_Y - 8;
            allyBot.timer = 1.35;
            allyBot.intent = `💥 CRASHING ${COLOR_NAMES[bestColor].toUpperCase()}!`;
            allyBot.status = `🎀 ${partnerName}: 💥 CRASHING ${COLOR_NAMES[bestColor].toUpperCase()} in Col ${bestCol + 1} (×${bestCount + 1} pop!)`;
          } else {
            // 2) Otherwise help BUILD a matching color stack (making 2x2 Power Gems!)
            let buildCol = -1;
            let buildColor = Math.floor(Math.random() * COLORS.length);
            for (let c = 0; c < COLS; c++) {
              if (blueWell[0][c] || blueWell[1][c]) continue;
              const lr = getLandingRow(blueWell, c);
              if (lr >= 2 && lr < ROWS - 1 && blueWell[lr + 1][c] && !(blueWell[lr + 1][c].counter > 0)) {
                buildCol = c;
                buildColor = blueWell[lr + 1][c].col;
                break;
              }
            }
            if (buildCol >= 0) {
              allyBot.phase = 'aiming';
              allyBot.col = buildCol;
              allyBot.color = buildColor;
              allyBot.isCrash = false;
              allyBot.dropY = TOP_Y - 8;
              allyBot.timer = 1.25;
              allyBot.intent = `🎯 Building ${COLOR_NAMES[buildColor]}`;
              allyBot.status = `🎀 ${partnerName}: 🎯 Building ${COLOR_NAMES[buildColor]} stack in Col ${buildCol + 1} for your next Crash!`;
            } else {
              allyBot.timer = 1.05;
              allyBot.intent = '👀 Watching Stack';
              allyBot.status = `🎀 ${partnerName}: Stack 2+ same-color gems and I'll drop a 💥 Crash Orb!`;
            }
          }
        } else if (allyBot.phase === 'aiming' && allyBot.timer <= 0) {
          allyBot.phase = 'dropping';
          allyBot.dropY = TOP_Y;
          allyBot.intent = allyBot.isCrash ? '⚔️ Attacking!' : `🎯 Dropping ${COLOR_NAMES[allyBot.color]}`;
        } else if (allyBot.phase === 'dropping') {
          const landR = getLandingRow(blueWell, allyBot.col);
          const targetY = TOP_Y + Math.max(0, landR) * CELL + CELL / 2;
          allyBot.dropY += dt * 420;
          if (allyBot.dropY >= targetY) {
            if (landR >= 0 && !blueWell[0][allyBot.col]) {
              blueWell[0][allyBot.col] = { col: allyBot.color, crash: allyBot.isCrash, counter: 0 };
              resolveCrashes(blueWell, 'blue', 'ALLY');
            }
            allyBot.phase = 'watch';
            allyBot.timer = Math.max(1.85, 3.6 - aiProf.skill * 1.35);
            allyBot.intent = '👀 Scanning Next';
            allyBot.status = `🎀 ${partnerName}: Nice setup! Scanning for our next combo…`;
          }
        }
      } else {
        allyBot.phase = 'watch';
        allyBot.intent = '🎮 P2 Live Co-Op!';
        allyBot.status = `🎮 ${partnerName} (Player 2) helping live!`;
      }

      // 😈 VISIBLE Evil Baby AI (alternating Evil 1 & Evil 2 with telegraph, ghost preview & intent!)
      evilBot.timer -= dt;
      const evilRate = Math.max(0.85, 2.2 - aiProf.skill * 1.15);
      if (evilBot.phase === 'watch' && evilBot.timer <= 0) {
        // Pick active living Evil Baby
        if (babies.e1.hp <= 0 && babies.e2.hp > 0) evilBot.actorIdx = 1;
        else if (babies.e2.hp <= 0 && babies.e1.hp > 0) evilBot.actorIdx = 0;
        else evilBot.actorIdx = (evilBot.actorIdx + 1) % 2;

        // Check if Evil board has a juicy cluster to crash
        let eCol = -1;
        let eColor = Math.floor(Math.random() * COLORS.length);
        let eCrash = Math.random() < 0.28 + aiProf.skill * 0.2;
        let eBestPop = 0;
        for (let c = 0; c < COLS; c++) {
          if (redWell[0][c]) continue;
          const lr = getLandingRow(redWell, c);
          if (lr >= 0 && lr < ROWS - 1 && redWell[lr + 1][c] && !(redWell[lr + 1][c].counter > 0)) {
            const cIdx = redWell[lr + 1][c].col;
            const pv = getPreviewPopCells(redWell, c, cIdx, lr);
            if (pv.cells.size > eBestPop) {
              eBestPop = pv.cells.size;
              eCol = c;
              eColor = cIdx;
            }
          }
        }
        if (eCol >= 0 && eBestPop >= 2 && Math.random() < 0.55 + aiProf.skill * 0.3) {
          eCrash = true;
        } else {
          const openCols = [];
          for (let c = 0; c < COLS; c++) if (!redWell[0][c]) openCols.push(c);
          eCol = openCols.length ? openCols[Math.floor(Math.random() * openCols.length)] : Math.floor(Math.random() * COLS);
        }
        evilBot.col = eCol;
        evilBot.color = eColor;
        evilBot.isCrash = eCrash;
        evilBot.dropY = TOP_Y - 8;
        evilBot.phase = 'aiming';
        evilBot.timer = Math.max(0.45, evilRate * 0.45);
        evilBot.intent = eCrash
          ? `💥 CRASHING ${COLOR_NAMES[eColor].toUpperCase()}!`
          : `🎯 Building ${COLOR_NAMES[eColor]}`;
      } else if (evilBot.phase === 'aiming' && evilBot.timer <= 0) {
        evilBot.phase = 'dropping';
        evilBot.dropY = TOP_Y;
        evilBot.intent = evilBot.isCrash ? '⚔️ Attacking!' : `🎯 Building ${COLOR_NAMES[evilBot.color]}`;
      } else if (evilBot.phase === 'dropping') {
        const landR = getLandingRow(redWell, evilBot.col);
        const targetY = TOP_Y + Math.max(0, landR) * CELL + CELL / 2;
        evilBot.dropY += dt * 440;
        if (evilBot.dropY >= targetY) {
          if (landR >= 0 && !redWell[0][evilBot.col]) {
            redWell[0][evilBot.col] = { col: evilBot.color, crash: evilBot.isCrash, counter: 0 };
            tickCounterGems(redWell, RIGHT_X);
            resolveCrashes(redWell, 'red', evilBot.actorIdx === 0 ? 'EVIL 1' : 'EVIL 2');
          } else {
            // Board topped out slightly — trim top row to keep action going
            redWell.splice(0, 2);
            while (redWell.length < ROWS) redWell.unshift(Array(COLS).fill(null));
          }
          evilBot.phase = 'watch';
          evilBot.timer = Math.max(0.35, evilRate * 0.55);
          evilBot.intent = '😈 Plotting…';
        }
      }

      // Advance flying Counter Gem Orbs and drop them into target board on arrival!
      for (let i = flyingCounterOrbs.length - 1; i >= 0; i--) {
        const orb = flyingCounterOrbs[i];
        orb.t += dt * 1.95;
        if (orb.t >= 0) {
          const u = Math.min(1, orb.t);
          const px = orb.sx + (orb.ex - orb.sx) * u;
          const py = orb.sy + (orb.ey - orb.sy) * u - Math.sin(u * Math.PI) * 95;
          orb.trail.push({ x: px, y: py });
          if (orb.trail.length > 7) orb.trail.shift();
          if (orb.t >= 1) {
            const tgtWell = orb.targetTeam === 'red' ? redWell : blueWell;
            const tgtOx = orb.targetTeam === 'red' ? RIGHT_X : LEFT_X;
            dropCounterGemIntoWell(tgtWell, orb.targetCol, orb.colorIdx, orb.counterVal, tgtOx);
            flyingCounterOrbs.splice(i, 1);
          }
        }
      }
    }

    const bg = ctx.createLinearGradient(0, 0, W, PLAY_H);
    bg.addColorStop(0, '#290f40'); bg.addColorStop(0.5, '#42164e'); bg.addColorStop(1, '#240b30');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, PLAY_H);
    drawSakuraPetals(ctx, W, PLAY_H, animT, 8, 0.3);
    drawFairyLightGarland(ctx, 20, W - 20, 4, animT, 12);

    // Compute exact P1 Ghost Preview targets & live Crash Pop highlights!
    const [ox, oy] = pairOffsets(activePair.rot);
    const ghostTargets = getPairGhostTargets(blueWell, activePair);
    const highlightCells = new Set();
    let previewPopCount = 0;
    ghostTargets.forEach((gt) => {
      if (gt.cell.crash && gt.cx >= 0 && gt.cx < COLS) {
        const res = getPreviewPopCells(blueWell, gt.cx, gt.cell.col, gt.cy);
        res.cells.forEach((k) => highlightCells.add(k));
        previewPopCount = Math.max(previewPopCount, res.cells.size);
      }
    });
    if (
      activePair.a.col === activePair.b.col &&
      (activePair.a.crash || activePair.b.crash) &&
      ghostTargets.length === 2 &&
      Math.abs(ghostTargets[0].cx - ghostTargets[1].cx) + Math.abs(ghostTargets[0].cy - ghostTargets[1].cy) === 1
    ) {
      previewPopCount = Math.max(previewPopCount, 1);
    }

    // Draw Glowing Lane Ownership Labels + Live Intent Tags above BOTH Boards!
    const isP2Live = performance.now() - p2BpHumanTs <= 4500;
    drawBoardHeader(
      LEFT_X,
      '👑 YOU (P1)',
      '#fef08a',
      isP2Live ? '🎮 P2 LIVE' : '🎀 ALLY AI',
      '#ff9ec4',
      allyBot.intent,
      allyBot.phase === 'aiming' || allyBot.phase === 'dropping' ? '#ff9ec4' : '#fde68a'
    );
    drawBoardHeader(
      RIGHT_X,
      '😈 EVIL 1',
      '#fda4af',
      '😈 EVIL 2',
      '#d8b4fe',
      `${evilBot.actorIdx === 0 ? 'EVIL 1' : 'EVIL 2'}: ${evilBot.intent}`,
      evilBot.actorIdx === 0 ? '#fda4af' : '#d8b4fe'
    );

    drawWell(blueWell, LEFT_X, '#ffd996', highlightCells);
    drawWell(redWell, RIGHT_X, '#fb7185');

    // Crisp Dashed Target-Column Guide + Ghost Preview for YOUR Active Pair (P1)!
    ghostTargets.forEach((gt) => {
      const gx = LEFT_X + gt.cx * CELL;
      const gy = TOP_Y + gt.cy * CELL;
      const startY = TOP_Y + Math.max(0, gt.fromY) * CELL + CELL / 2;
      ctx.save();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.06)';
      ctx.fillRect(gx, TOP_Y, CELL, ROWS * CELL);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(gx + CELL / 2, startY);
      ctx.lineTo(gx + CELL / 2, gy + CELL / 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      drawGhostGem(gx, gy, gt.cell, '#fef08a');
    });

    // Show live "💥 WILL POP ×N!" floating hint when P1's Crash Orb is lined up!
    if (previewPopCount >= 1) {
      drawOutlinedCallout(ctx, `💥 DROP TO POP ×${previewPopCount + 1}!`, LEFT_X + (COLS * CELL) / 2, TOP_Y + 18, '#fef08a', 12, 1, 1);
    }

    // Active falling pair in Blue Well (P1)
    [[activePair.x, activePair.y, activePair.a], [activePair.x + ox, activePair.y + oy, activePair.b]].forEach(([cx, cy, cell]) => {
      if (cy < 0) return;
      const px = LEFT_X + cx * CELL;
      const py = TOP_Y + cy * CELL;
      if (cell.crash) {
        drawCrashOrb(px + CELL / 2, py + CELL / 2, COLORS[cell.col]);
      } else {
        drawKawaiiCandyBlock(ctx, px, py, CELL, COLORS[cell.col], { face: 'happy', animT, seed: cx + cy });
      }
    });
    // Tiny "👑 YOU" micro-marker above active pair & 180° flip hint when squeezed in a 1-col tunnel!
    if (activePair.y >= 0) {
      const mx = LEFT_X + activePair.x * CELL + CELL / 2;
      const my = TOP_Y + Math.max(0, Math.min(activePair.y, activePair.y + oy)) * CELL - 8;
      if (squeezeHintT > 0) {
        drawOutlinedCallout(ctx, '⟳ Tap again: 180°!', mx, Math.max(TOP_Y + 12, my), '#fef08a', 9.5, 1, 1);
      }
    }

    // VISIBLE ALLY AI GUIDE + GHOST PREVIEW + FALLING PIECE!
    if (allyBot.phase === 'aiming' || allyBot.phase === 'dropping') {
      const ax = LEFT_X + allyBot.col * CELL + CELL / 2;
      const ay = allyBot.phase === 'aiming' ? TOP_Y + 12 + Math.sin(animT * 10) * 4 : allyBot.dropY;
      const allyLandR = getLandingRow(blueWell, allyBot.col);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 126, 182, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, TOP_Y);
      ctx.lineTo(ax, allyLandR >= 0 ? TOP_Y + allyLandR * CELL + CELL / 2 : TOP_Y + ROWS * CELL);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      if (allyLandR >= 0) {
        drawGhostGem(LEFT_X + allyBot.col * CELL, TOP_Y + allyLandR * CELL, { col: allyBot.color, crash: allyBot.isCrash }, '#ff9ec4');
      }
      if (allyBot.isCrash) {
        drawCrashOrb(ax, ay, COLORS[allyBot.color]);
      } else {
        drawKawaiiCandyBlock(ctx, ax - CELL / 2, ay - CELL / 2, CELL, COLORS[allyBot.color], { face: 'happy', animT, seed: allyBot.col + 9 });
      }
      drawOutlinedCallout(ctx, `🎀 ALLY`, ax, ay - 20, '#ff9ec4', 9.5, 1, 1);
    }

    // VISIBLE ENEMY AI GUIDE + GHOST PREVIEW + FALLING PIECE on Red Board!
    if (evilBot.phase === 'aiming' || evilBot.phase === 'dropping') {
      const ex = RIGHT_X + evilBot.col * CELL + CELL / 2;
      const ey = evilBot.phase === 'aiming' ? TOP_Y + 12 + Math.sin(animT * 9) * 3 : evilBot.dropY;
      const eLandR = getLandingRow(redWell, evilBot.col);
      const eAccent = evilBot.actorIdx === 0 ? '#fda4af' : '#d8b4fe';
      ctx.save();
      ctx.strokeStyle = eAccent;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ex, TOP_Y);
      ctx.lineTo(ex, eLandR >= 0 ? TOP_Y + eLandR * CELL + CELL / 2 : TOP_Y + ROWS * CELL);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      if (eLandR >= 0) {
        drawGhostGem(RIGHT_X + evilBot.col * CELL, TOP_Y + eLandR * CELL, { col: evilBot.color, crash: evilBot.isCrash }, eAccent);
      }
      if (evilBot.isCrash) {
        drawCrashOrb(ex, ey, COLORS[evilBot.color]);
      } else {
        drawKawaiiCandyBlock(ctx, ex - CELL / 2, ey - CELL / 2, CELL, COLORS[evilBot.color], { face: 'none', animT, seed: evilBot.col + 3 });
      }
      drawOutlinedCallout(ctx, evilBot.actorIdx === 0 ? '😈 E1' : '😈 E2', ex, ey - 20, eAccent, 9.5, 1, 1);
    }

    // Center Stage Live Combat Feed / Ally Status Banner!
    const showCombat = combatBanner.timer > 0;
    ctx.fillStyle = showCombat ? 'rgba(34, 10, 44, 0.94)' : 'rgba(18, 8, 34, 0.85)';
    ctx.strokeStyle = showCombat ? combatBanner.col : 'rgba(255, 148, 200, 0.55)';
    ctx.lineWidth = showCombat ? 2.2 : 1.6;
    ctx.beginPath(); ctx.roundRect(W / 2 - 178, 48, 356, 36, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = showCombat ? combatBanner.col : '#ffdfee';
    ctx.font = showCombat ? '900 10.5px "Plus Jakarta Sans", sans-serif' : '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((showCombat ? combatBanner.text : allyBot.status).slice(0, 56), W / 2, 66);

    drawBabyChibi(W / 2 - 74, 224, '#fef08a', '#f59e0b', false, Math.max(0, babyAttackAnim), babies.p1, '👑 YOU');
    drawBabyChibi(W / 2 - 42, 314, '#fbcfe8', '#ec4899', false, Math.max(0, babyAttackAnim), babies.p2, allyBot.intent.slice(0, 16));
    drawBabyChibi(W / 2 + 74, 224, '#fda4af', '#e11d48', true, Math.min(0, babyAttackAnim), babies.e1, evilBot.actorIdx === 0 ? evilBot.intent.slice(0, 16) : '');
    drawBabyChibi(W / 2 + 42, 314, '#d8b4fe', '#7e22ce', true, Math.min(0, babyAttackAnim), babies.e2, evilBot.actorIdx === 1 ? evilBot.intent.slice(0, 16) : '');
    drawOutlinedCallout(ctx, 'VS', W / 2, 260, '#fef08a', 22, 1 + Math.sin(animT * 5) * 0.08, 1);

    // Bright Animated Chain-Pop Lightning / Beam Arcs linking popping gems!
    popLightningArcs = popLightningArcs.filter((arc) => arc.life > 0.03);
    popLightningArcs.forEach((arc) => {
      arc.life -= dt;
      const alpha = Math.max(0, arc.life / arc.maxLife);
      const mx = (arc.x1 + arc.x2) / 2 + Math.sin(animT * 45 + arc.seed) * 7;
      const my = (arc.y1 + arc.y2) / 2 + Math.cos(animT * 42 + arc.seed) * 7;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Outer colored electric glow
      ctx.strokeStyle = arc.col;
      ctx.lineWidth = 6 * alpha + 1.5;
      ctx.beginPath(); ctx.moveTo(arc.x1, arc.y1); ctx.lineTo(mx, my); ctx.lineTo(arc.x2, arc.y2); ctx.stroke();
      // Crisp white-hot lightning core
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4 * alpha + 0.8;
      ctx.beginPath(); ctx.moveTo(arc.x1, arc.y1); ctx.lineTo(mx, my); ctx.lineTo(arc.x2, arc.y2); ctx.stroke();
      ctx.restore();
    });

    // Flying Crash Attack Star Arcs!
    attackArcs = attackArcs.filter((ar) => ar.t < 1);
    attackArcs.forEach((ar) => {
      ar.t += dt * 2.4;
      const u = Math.min(1, ar.t);
      const px = ar.sx + (ar.ex - ar.sx) * u;
      const py = ar.sy + (ar.ey - ar.sy) * u - Math.sin(u * Math.PI) * 75;
      drawSparkleStar(ctx, px, py, 14, ar.col, animT * 10);
    });

    // Visible Glowing Counter Gem Orbs flying across the arena from smashing board to opposing board!
    flyingCounterOrbs.forEach((orb) => {
      if (orb.t < 0) return;
      const u = Math.min(1, orb.t);
      const px = orb.sx + (orb.ex - orb.sx) * u;
      const py = orb.sy + (orb.ey - orb.sy) * u - Math.sin(u * Math.PI) * 95;
      ctx.save();
      // Glowing comet trail
      orb.trail.forEach((pt, idx) => {
        const frac = (idx + 1) / orb.trail.length;
        ctx.globalAlpha = frac * 0.55;
        ctx.fillStyle = orb.colHex;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 3 + frac * 6.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      // Glowing Counter Orb with countdown "5"
      ctx.fillStyle = '#181026';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(px, py, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = orb.colHex;
      ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.arc(px, py, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(orb.counterVal), px, py + 0.5);
      ctx.restore();
    });

    if (Math.abs(babyAttackAnim) > 0.2) drawAnimeSpeedLines(ctx, W, PLAY_H, animT, Math.abs(babyAttackAnim) * 0.85, babyAttackAnim > 0 ? '#fef08a' : '#fb7185');
    sparks = sparks.filter((s) => s.life > 0.04);
    sparks.forEach((s, i) => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 300 * dt; s.life -= dt * 2; drawSparkleStar(ctx, s.x, s.y, s.size, s.col, animT * 6 + i); });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => { co.y -= dt * 30; co.life -= dt * 1.0; drawFloatingScorePop(ctx, co.text, co.x, co.y, co.col, co.life, 14.5); });

    // Short 1-Line Crystal-Clear Visual Legend right below the boards!
    ctx.fillStyle = 'rgba(12, 8, 26, 0.94)';
    ctx.fillRect(0, PLAY_H, W, BAR_H);
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '💥 Round Crash Orb pops matching Square Gems → Sends Counter Gems to hurt Evil Babies!  ·  [A/B] Wall-Kick Rotate  ·  [Up] Slam  ·  [Y] Super',
      W / 2,
      PLAY_H + BAR_H / 2
    );

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ BABY PUZZLE PAUSED', subtitle: '[Start / P] Menu · [R] Restart', accent: '#ff7eb6' });
    raf = requestAnimationFrame(frame);
  }

  updateHud();
  raf = requestAnimationFrame(frame);
  activeArena2Cleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    unsubRemoteP2();
    unbindQol();
  };
}

// =========================================================================
// 5. ⚔️🌸 VELVET LEGENDS 2v2 — FULL KAWAII MOBILE LEGENDS MOBA!
//    Delegates to velvetLegendsMoba.js (6 Kawaii Heroes, Drag-to-Aim MLBB GUI!)
// =========================================================================
export function mountVelvetMoba2v2(container, opts = {}) {
  cleanupArena2v2Part2();
  mountVelvetLegendsMoba(container, opts);
}

// =========================================================================
// 6. 🎨📐 VELVET TERRITORY 2v2 — PAPER.IO 2 STYLE 360° TERRITORY CAPTURE!
// =========================================================================
export function mountPaperIo2v2(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', skillCalibration = null, onComplete } = opts;
  cleanupArena2v2Part2();

  const first = (charDef?.name || 'Marisol').split(' ')[0];
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_paperio', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || 1000);

  const GW = 56;
  const GH = 32;
  const CELL = 14;
  const W = GW * CELL;
  const H = GH * CELL;
  const TOTAL_CELLS = GW * GH;

  // 0 = neutral, 1 = blue territory, 2 = red territory
  const territory = new Uint8Array(TOTAL_CELLS);
  // Trail ownership: 0 = none, 1..4 = runner index + 1
  const trails = new Uint8Array(TOTAL_CELLS);

  // Offscreen Territory Cache Canvas -> Renders 1,792 cells in 1 GPU drawImage call for buttery 60fps!
  const terrCanvas = document.createElement('canvas');
  terrCanvas.width = W;
  terrCanvas.height = H;
  const tctx = terrCanvas.getContext('2d');
  let territoryDirty = true;

  function redrawTerritoryCache() {
    tctx.fillStyle = '#1b102b';
    tctx.fillRect(0, 0, W, H);
    tctx.strokeStyle = 'rgba(255,255,255,0.045)';
    tctx.lineWidth = 1;
    for (let x = 0; x < GW; x += 2) { tctx.beginPath(); tctx.moveTo(x * CELL, 0); tctx.lineTo(x * CELL, H); tctx.stroke(); }
    for (let y = 0; y < GH; y += 2) { tctx.beginPath(); tctx.moveTo(0, y * CELL); tctx.lineTo(W, y * CELL); tctx.stroke(); }
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        const terr = territory[y * GW + x];
        if (terr === 1) {
          tctx.fillStyle = (x + y) % 2 === 0 ? '#3b82f6' : '#60a5fa';
          tctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        } else if (terr === 2) {
          tctx.fillStyle = (x + y) % 2 === 0 ? '#e11d48' : '#fb7185';
          tctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    }
    territoryDirty = false;
  }

  const stampBase = (cx, cy, teamCode) => {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < GW && y >= 0 && y < GH) territory[y * GW + x] = teamCode;
      }
    }
    territoryDirty = true;
  };

  // Individual per-player life, personal energy & individual escalating respawn timers!
  // Every personal KO increases ONLY that player's respawn wait (+2.5s per KO: 2.5s -> 5.0s -> 7.5s -> ... -> 18.0s!)
  const MAX_PIO_HP = 100;
  const MAX_PIO_ENERGY = 100;

  function getEscalatingRespawnSec(deathsCount) {
    return Math.min(18, 2.5 + Math.max(0, deathsCount - 1) * 2.5);
  }

  const makePainter = (id, idx, teamCode, gx, gy, ang, colA, colB, name) => {
    stampBase(gx, gy, teamCode);
    return {
      id, idx, teamCode, x: gx * CELL + CELL / 2, y: gy * CELL + CELL / 2,
      hp: MAX_PIO_HP, maxHp: MAX_PIO_HP,
      energy: MAX_PIO_ENERGY, maxEnergy: MAX_PIO_ENERGY,
      alive: true, deaths: 0, respawnT: 0, maxRespawnT: 0,
      ang, dashT: 0, dashCd: 0, shieldT: 0, shieldCd: 0, outside: false,
      homeX: gx, homeY: gy, colA, colB, name,
      aiTurnCd: 0.4, aiState: 'expand', aiTurnSign: idx % 2 === 0 ? 1 : -1, aiTrailLen: 0, aiStepT: 0
    };
  };

  const runners = [
    makePainter('p1', 1, 1, 9, 9, 0, '#fef08a', '#3b82f6', p1Name),
    makePainter('p2', 2, 1, 9, GH - 10, 0, '#fbcfe8', '#ec4899', coop ? p2Name : first),
    makePainter('e1', 3, 2, GW - 10, 9, Math.PI, '#fda4af', '#e11d48', evil1.short),
    makePainter('e2', 4, 2, GW - 10, GH - 10, Math.PI, '#d8b4fe', '#9333ea', evil2.short)
  ];

  let bluePct = 10;
  let redPct = 10;
  let cuts = 0;
  let timeLeft = 68;
  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  let callouts = [];
  const keys = {};

  function clearTrail(runnerIdx) {
    for (let i = 0; i < TOTAL_CELLS; i++) {
      if (trails[i] === runnerIdx) trails[i] = 0;
    }
  }

  // Flood-fill claim when a runner returns to their own team territory!
  function claimEnclosedTerritory(runner) {
    let converted = 0;
    for (let i = 0; i < TOTAL_CELLS; i++) {
      if (trails[i] === runner.idx) {
        trails[i] = 0;
        territory[i] = runner.teamCode;
        converted += 1;
      }
    }
    if (converted === 0) return;

    // Exterior flood-fill from arena borders to find all enclosed pockets!
    const outside = new Uint8Array(TOTAL_CELLS);
    const q = [];
    const pushIfOpen = (x, y) => {
      const idx = y * GW + x;
      if (!outside[idx] && territory[idx] !== runner.teamCode) {
        outside[idx] = 1;
        q.push(idx);
      }
    };
    for (let x = 0; x < GW; x++) { pushIfOpen(x, 0); pushIfOpen(x, GH - 1); }
    for (let y = 0; y < GH; y++) { pushIfOpen(0, y); pushIfOpen(GW - 1, y); }
    while (q.length) {
      const cur = q.pop();
      const cx = cur % GW;
      const cy = Math.floor(cur / GW);
      if (cx > 0) pushIfOpen(cx - 1, cy);
      if (cx < GW - 1) pushIfOpen(cx + 1, cy);
      if (cy > 0) pushIfOpen(cx, cy - 1);
      if (cy < GH - 1) pushIfOpen(cx, cy + 1);
    }
    for (let i = 0; i < TOTAL_CELLS; i++) {
      if (!outside[i] && territory[i] !== runner.teamCode) {
        territory[i] = runner.teamCode;
        converted += 1;
      }
    }
    territoryDirty = true;
    runner.aiTrailLen = 0;
    if (converted >= 8 && runner.teamCode === 1) {
      audio.playSpark();
      callouts.push({ text: `🎨 +${converted} LAND!`, x: runner.x, y: runner.y - 20, col: '#fef08a', life: 1.1 });
    }
  }

  function eliminateRunner(victim, killerTeam) {
    if (!victim.alive || victim.shieldT > 0) return;

    // Individual Runner KO -> ONLY the snipped runner goes off-board with their own escalating respawn timer!
    victim.hp = 0;
    victim.alive = false;
    victim.deaths += 1;
    const waitSec = getEscalatingRespawnSec(victim.deaths);
    victim.respawnT = waitSec;
    victim.maxRespawnT = waitSec;
    clearTrail(victim.idx);
    victim.outside = false;
    victim.x = victim.homeX * CELL + CELL / 2;
    victim.y = victim.homeY * CELL + CELL / 2;
    screenPunch();

    if (killerTeam === 1) {
      cuts += 1;
      audio.playArcadeFoley('ko_boom');
      callouts.push({
        text: `✂️ ${victim.name.slice(0, 7).toUpperCase()} KO #${victim.deaths}! (${waitSec.toFixed(1)}s)`,
        x: Math.max(95, Math.min(W - 95, victim.x)),
        y: Math.max(42, victim.y - 22),
        col: '#9cf5d2',
        life: 1.5
      });
    } else {
      audio.playWarning();
      callouts.push({
        text: `✂️ ${victim.name.slice(0, 7).toUpperCase()} SNIPPED #${victim.deaths}! (${waitSec.toFixed(1)}s)`,
        x: Math.max(95, Math.min(W - 95, victim.x)),
        y: Math.max(42, victim.y - 22),
        col: '#fda4af',
        life: 1.5
      });
    }
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(192,132,252,0.75);background:linear-gradient(155deg, rgba(28,12,48,0.99), rgba(10,12,28,0.99));">
      <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-violet">🎨📐 VELVET TERRITORY 2v2 · PAPER.IO 2 CAPTURE!</span>
            <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
            <span class="tag tag-gold">Loop Back to Claim Land · Snip Evil Trails!</span>
          </div>
          <h2 style="margin-top:3px;">Paint the Stage Blue — First to 60% or Highest Area Wins!</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button id="pio-finish-now" class="btn btn-ghost btn-xs">✓ Wrap Match</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:6px;">
        <div class="metric-pill">💎 Blue: <strong id="pio-blue" style="color:#9cf5d2;">10%</strong></div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">😈 Evil: <strong id="pio-red" style="color:#ff85a2;">10%</strong></div>
        <div class="metric-pill">👑 P1: <strong id="pio-p1" style="color:#9cf5d2;">ALIVE</strong> · ⚡<strong id="pio-eng" style="color:var(--gold-soft);">100%</strong></div>
        <div class="metric-pill">🎀 P2: <strong id="pio-p2" style="color:#fbcfe8;">ALIVE</strong></div>
        <div class="metric-pill">✂️ Cuts: <strong id="pio-cuts" style="color:var(--gold-soft);">0</strong> · ⏳<strong id="pio-rsp" style="color:#c4b5fd;">2.5s</strong></div>
        <div class="metric-pill">⏱ <strong id="pio-time">68s</strong></div>
      </div>

      <canvas id="paperio-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:pointer;border-color:rgba(192,132,252,0.62);"></canvas>

      <div class="between" style="margin-top:7px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;">
          <button type="button" id="pio-dash" class="btn btn-gold btn-xs">💨 Speed Dash [A / Space]</button>
          <button type="button" id="pio-shield" class="btn btn-primary btn-xs">🛡️ Ribbon Shield [B / Shift]</button>
        </div>
        <div class="dim" style="font-size:0.71rem;">Xbox: Left Stick 360° Smooth Steer · [A/RT] Dash · [B] Shield · Mouse/Touch Drag Steer!</div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('paperio-canvas');
  const ctx = canvas.getContext('2d');
  const blueEl = document.getElementById('pio-blue');
  const redEl = document.getElementById('pio-red');
  const p1El = document.getElementById('pio-p1');
  const p2El = document.getElementById('pio-p2');
  const engEl = document.getElementById('pio-eng');
  const cutsEl = document.getElementById('pio-cuts');
  const rspEl = document.getElementById('pio-rsp');
  const timeEl = document.getElementById('pio-time');

  function finish() {
    if (finished) return;
    finished = true;
    cleanupArena2v2Part2();
    const won = bluePct >= redPct;
    const pct = Math.min(100, Math.max(44, Math.round((won ? 72 : 44) + Math.min(26, bluePct * 0.45) + cuts * 3)));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 30);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Blue Team painted ${bluePct}% vs ${redPct}% with ${cuts} trail snips!`
        : `Evil Team claimed ${redPct}% vs your ${bluePct}% — snip their trails to slow them down!`,
      streak: cuts,
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_paperio',
    gameTitle: 'Velvet Territory 2v2 (Paper.io 2)',
    charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountPaperIo2v2(container, opts),
    onTeamBoost: () => {
      [runners[0], runners[1]].forEach((r) => {
        r.hp = MAX_PIO_HP;
        r.energy = MAX_PIO_ENERGY;
        r.alive = true;
        r.respawnT = 0;
        r.shieldT = 2.0;
      });
      stampBase(Math.floor(runners[0].x / CELL), Math.floor(runners[0].y / CELL), 1);
      audio.playSuccess();
    }
  });

  // Personal Energy powers Speed Dash (22⚡) and personal Ribbon Shield (36⚡)
  const trigDash = (r) => {
    if (!r.alive || r.dashCd > 0 || r.energy < 22) return;
    r.energy = Math.max(0, r.energy - 22);
    r.dashT = 0.65;
    r.dashCd = 0.7;
    audio.playArcadeFoley('dash_whoosh');
  };
  const trigShield = (r) => {
    if (!r.alive || r.shieldCd > 0 || r.energy < 36) return;
    r.energy = Math.max(0, r.energy - 36);
    r.shieldT = 2.4;
    r.shieldCd = 2.6;
    callouts.push({ text: '🛡️ RIBBON SHIELD!', x: r.x, y: r.y - 24, col: '#9cf5d2', life: 1.0 });
    audio.playSpark();
  };
  document.getElementById('pio-dash')?.addEventListener('click', () => trigDash(runners[0]));
  document.getElementById('pio-shield')?.addEventListener('click', () => trigShield(runners[0]));
  document.getElementById('pio-finish-now')?.addEventListener('click', finish);

  let pointerSteer = null;
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons === 0 && e.pointerType === 'touch') return;
    pointerSteer = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
  });

  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true; keys[e.key] = true; pointerSteer = null;
    if (e.code === 'Space') { e.preventDefault(); trigDash(runners[0]); }
    else if (e.key === 'Shift') trigShield(runners[0]);
    else if (e.key.startsWith('Arrow')) p2HumanTs = performance.now();
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const unsubRemotePio = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    if (btn === 'A' || btn === 'RT') trigDash(runners[1]);
    else if (btn === 'B') trigShield(runners[1]);
  });

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      const r = slot === 1 ? runners[1] : runners[0];
      if (slot === 1) p2HumanTs = performance.now();
      if (btn === 'A' || btn === 'RT') trigDash(r);
      else if (btn === 'B') trigShield(r);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: false }
  );

  // Helper: locate nearest owned territory cell for smart AI return-to-base!
  function findNearestOwnCell(r) {
    const gx = Math.floor(r.x / CELL);
    const gy = Math.floor(r.y / CELL);
    let bestX = r.homeX * CELL + CELL / 2;
    let bestY = r.homeY * CELL + CELL / 2;
    let bestD2 = Infinity;
    for (let y = 0; y < GH; y += 2) {
      for (let x = 0; x < GW; x += 2) {
        if (territory[y * GW + x] === r.teamCode) {
          const d2 = (x - gx) * (x - gx) + (y - gy) * (y - gy);
          if (d2 < bestD2) {
            bestD2 = d2;
            bestX = x * CELL + CELL / 2;
            bestY = y * CELL + CELL / 2;
          }
        }
      }
    }
    return { x: bestX, y: bestY, dist: Math.sqrt(bestD2) * CELL };
  }

  // Helper: scan for exposed ENEMY trails to actively hunt & snip!
  function findNearestEnemyTrail(r, maxRangePx) {
    let best = null;
    let bestD2 = maxRangePx * maxRangePx;
    const enemyMin = r.teamCode === 1 ? 3 : 1;
    const enemyMax = r.teamCode === 1 ? 4 : 2;
    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        const tr = trails[y * GW + x];
        if (tr >= enemyMin && tr <= enemyMax) {
          const px = x * CELL + CELL / 2;
          const py = y * CELL + CELL / 2;
          const d2 = (px - r.x) * (px - r.x) + (py - r.y) * (py - r.y);
          if (d2 < bestD2) {
            bestD2 = d2;
            best = { x: px, y: py, dist: Math.sqrt(d2) };
          }
        }
      }
    }
    return best;
  }

  let lastPioHudSig = '';
  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupArena2v2Part2(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;

    if (!paused) {
      timeLeft -= dt;
      if (timeLeft <= 0) { finish(); return; }

      const pad0 = gamepad.getLivePad(0);
      const seat2 = getSeat2LiveControl({ keys, p2HumanTs });
      if (seat2.isHuman) p2HumanTs = performance.now();

      // Tick Individual Energy Regen & Escalating Individual Respawn Timers!
      runners.forEach((r) => {
        if (!r.alive) {
          r.respawnT = Math.max(0, r.respawnT - dt);
          if (r.respawnT <= 0) {
            r.alive = true;
            r.hp = r.maxHp;
            r.energy = r.maxEnergy;
            r.x = r.homeX * CELL + CELL / 2;
            r.y = r.homeY * CELL + CELL / 2;
            r.shieldT = 2.0;
            r.outside = false;
            stampBase(r.homeX, r.homeY, r.teamCode);
            callouts.push({
              text: `✨ ${r.name.slice(0, 7).toUpperCase()} BACK!`,
              x: Math.max(80, Math.min(W - 80, r.x)),
              y: Math.max(36, r.y - 22),
              col: r.teamCode === 1 ? '#fef08a' : '#fda4af',
              life: 1.15
            });
            audio.playSpark();
          }
        } else {
          r.energy = Math.min(r.maxEnergy, r.energy + dt * 24);
        }
      });

      runners.forEach((r, idx) => {
        if (!r.alive) return;
        r.dashT = Math.max(0, r.dashT - dt);
        r.dashCd = Math.max(0, r.dashCd - dt);
        r.shieldT = Math.max(0, r.shieldT - dt);
        r.shieldCd = Math.max(0, r.shieldCd - dt);

        let tx = 0; let ty = 0;
        if (idx === 0) {
          tx = pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
          ty = pad0.ly || ((keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0));
          if (tx === 0 && ty === 0 && pointerSteer) {
            tx = pointerSteer.x - r.x; ty = pointerSteer.y - r.y;
          }
        } else if (idx === 1 && seat2.isHuman) {
          tx = seat2.lx;
          ty = seat2.ly;
        } else {
          // 🧠 SMART TACTICAL PAPER.IO 2 AI (Trail-Hunting, Nearest-Edge Retreat, Clean Loops & Shield/Dash!)
          const foes = runners.filter((o) => o.teamCode !== r.teamCode && o.alive);
          const nearFoeDist = foes.reduce((best, o) => Math.min(best, Math.hypot(o.x - r.x, o.y - r.y)), 999);
          const preyTrail = findNearestEnemyTrail(r, 195 + aiProf.skill * 145);
          const ownEdge = r.outside ? findNearestOwnCell(r) : null;
          const maxLoopLen = 13 + Math.round(aiProf.skill * 11);

          // 1. Emergency Shield if enemy is about to cut our trail!
          if (r.outside && nearFoeDist < 78 && r.energy >= 45 && r.shieldT <= 0) {
            trigShield(r);
          }

          // 2. Opportunistic Trail-Hunt: aggressively rush & Dash into exposed enemy trails!
          if (preyTrail && (!r.outside || r.aiTrailLen < 11) && preyTrail.dist < 220) {
            r.aiState = 'hunt';
            tx = preyTrail.x - r.x;
            ty = preyTrail.y - r.y;
            if (preyTrail.dist < 130 && r.energy >= 35) trigDash(r);
          } else if (r.outside && (r.aiTrailLen >= maxLoopLen || nearFoeDist < 135 || (ownEdge && ownEdge.dist > 155))) {
            // 3. Smart Return to NEAREST owned territory edge (never blind corner wandering!)
            r.aiState = 'return';
            tx = (ownEdge ? ownEdge.x : r.homeX * CELL) - r.x;
            ty = (ownEdge ? ownEdge.y : r.homeY * CELL) - r.y;
            if (nearFoeDist < 115 && r.energy >= 30) trigDash(r);
          } else {
            // 4. Clean Rectangular/Curved Territory Expansion Loops!
            r.aiState = 'expand';
            r.aiTurnCd -= dt;
            if (r.aiTurnCd <= 0) {
              if (!r.outside) {
                // Launch outward toward arena center / rival side cleanly!
                const aimX = W * 0.5 + (Math.random() - 0.5) * 260;
                const aimY = H * 0.5 + (Math.random() - 0.5) * 180;
                tx = aimX - r.x;
                ty = aimY - r.y;
                r.aiTurnSign = Math.random() < 0.5 ? 1 : -1;
                r.aiTurnCd = 0.65 + Math.random() * 0.45;
              } else {
                // Smooth 75°–95° loop turn to enclose big territory chunks!
                r.ang += r.aiTurnSign * (1.25 + Math.random() * 0.35);
                r.aiTurnCd = 0.55 + Math.random() * 0.42;
              }
            }
          }

          // 5. Look-ahead Arena Wall & Self-Trail Safety Avoidance!
          const lookX = r.x + Math.cos(r.ang) * 26;
          const lookY = r.y + Math.sin(r.ang) * 26;
          if (lookX < 28 || lookX > W - 28 || lookY < 28 || lookY > H - 28) {
            tx = W / 2 - r.x;
            ty = H / 2 - r.y;
          } else {
            const lgx = Math.max(0, Math.min(GW - 1, Math.floor(lookX / CELL)));
            const lgy = Math.max(0, Math.min(GH - 1, Math.floor(lookY / CELL)));
            if (trails[lgy * GW + lgx] === r.idx) {
              r.ang += r.aiTurnSign * 0.8;
            }
          }
        }

        if (Math.hypot(tx, ty) > 0.12) {
          const targetAng = Math.atan2(ty, tx);
          let diff = targetAng - r.ang;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          r.ang += Math.sign(diff) * Math.min(Math.abs(diff), dt * 6.5);
        }

        const spd = (r.dashT > 0 ? 205 : 138) * (r.teamCode === 2 ? Math.min(1.15, aiProf.speedMult) : 1);
        r.x = Math.max(8, Math.min(W - 8, r.x + Math.cos(r.ang) * spd * dt));
        r.y = Math.max(8, Math.min(H - 8, r.y + Math.sin(r.ang) * spd * dt));

        const gx = Math.max(0, Math.min(GW - 1, Math.floor(r.x / CELL)));
        const gy = Math.max(0, Math.min(GH - 1, Math.floor(r.y / CELL)));
        const ci = gy * GW + gx;

        // Check if we cut an ENEMY's exposed trail!
        const trOwner = trails[ci];
        if (trOwner > 0 && trOwner !== r.idx) {
          const victim = runners.find((o) => o.idx === trOwner);
          if (victim && victim.teamCode !== r.teamCode) {
            eliminateRunner(victim, r.teamCode);
          }
        }

        if (territory[ci] === r.teamCode) {
          if (r.outside) {
            claimEnclosedTerritory(r);
            r.outside = false;
            r.aiTrailLen = 0;
          }
        } else {
          r.outside = true;
          if (trails[ci] !== r.idx) r.aiTrailLen = (r.aiTrailLen || 0) + 1;
          trails[ci] = r.idx;
        }
      });

      // Compute Territory %
      let bCnt = 0; let rCnt = 0;
      for (let i = 0; i < TOTAL_CELLS; i++) {
        if (territory[i] === 1) bCnt += 1;
        else if (territory[i] === 2) rCnt += 1;
      }
      bluePct = Math.round((bCnt / TOTAL_CELLS) * 100);
      redPct = Math.round((rCnt / TOTAL_CELLS) * 100);
      const p1Txt = runners[0].alive ? 'ALIVE' : `⏳ ${runners[0].respawnT.toFixed(1)}s`;
      const p2Txt = runners[1].alive ? 'ALIVE' : `⏳ ${runners[1].respawnT.toFixed(1)}s`;
      const engTxt = `${Math.round(runners[0].energy)}%`;
      const downed = runners.find((r) => !r.alive);
      const rspTxt = downed
        ? `${downed.name.slice(0, 5)} ${downed.respawnT.toFixed(1)}s (#${downed.deaths})`
        : `Next ${getEscalatingRespawnSec(runners[0].deaths + 1).toFixed(1)}s`;
      const secTxt = `${Math.ceil(timeLeft)}s`;
      const pSig = `${bluePct}|${redPct}|${p1Txt}|${p2Txt}|${engTxt}|${cuts}|${rspTxt}|${secTxt}`;
      if (pSig !== lastPioHudSig) {
        lastPioHudSig = pSig;
        if (blueEl) blueEl.textContent = `${bluePct}%`;
        if (redEl) redEl.textContent = `${redPct}%`;
        if (p1El) p1El.textContent = p1Txt;
        if (p2El) p2El.textContent = p2Txt;
        if (engEl) engEl.textContent = engTxt;
        if (cutsEl) cutsEl.textContent = String(cuts);
        if (rspEl) rspEl.textContent = rspTxt;
        if (timeEl) timeEl.textContent = secTxt;
      }
      if (bluePct >= 60 || redPct >= 60) { setTimeout(finish, 400); return; }
    }

    // --- 60FPS CACHED TERRITORY STAMP + ACTIVE TRAILS ONLY! ---
    if (territoryDirty) redrawTerritoryCache();
    ctx.drawImage(terrCanvas, 0, 0);

    for (let y = 0; y < GH; y++) {
      const rowOff = y * GW;
      for (let x = 0; x < GW; x++) {
        const tr = trails[rowOff + x];
        if (tr > 0) {
          ctx.fillStyle = tr <= 2 ? 'rgba(254, 240, 138, 0.82)' : 'rgba(244, 114, 182, 0.82)';
          ctx.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
        }
      }
    }

    // Cute Chibi Painter Heads OR Individual Pulsing Escalating Respawn Countdown Rings!
    runners.forEach((r) => {
      ctx.save();
      ctx.translate(r.x, r.y);
      if (!r.alive) {
        const pct = r.maxRespawnT > 0 ? 1 - r.respawnT / r.maxRespawnT : 0;
        ctx.fillStyle = 'rgba(12, 8, 28, 0.84)';
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = r.teamCode === 1 ? '#fef08a' : '#fb7185'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 20, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2); ctx.stroke();
        drawOutlinedCallout(ctx, `${r.respawnT.toFixed(1)}s`, 0, 1, '#ffffff', 12, 1, 1);
        drawOutlinedCallout(ctx, `⏳ KO #${r.deaths}`, 0, -28, r.teamCode === 1 ? '#fef08a' : '#fda4af', 10, 1, 1);
        ctx.restore();
        return;
      }
      if (r.shieldT > 0) {
        ctx.strokeStyle = '#9cf5d2'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = r.colA; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawKawaiiAccessory(ctx, 0, -14, r.teamCode === 2 ? 'horns' : r.id === 'p2' ? 'bow' : 'crown', 0.72);
      drawCuteFace(ctx, 0, 1, { blink: false, mood: r.teamCode === 2 ? 'fierce' : 'happy', scale: 0.62, eyeSpread: 5 });
      drawOutlinedCallout(ctx, r.name.slice(0, 7), 0, -25, '#ffffff', 10, 1, 1);
      ctx.restore();
    });

    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => { co.y -= dt * 32; co.life -= dt * 1.1; drawOutlinedCallout(ctx, co.text, co.x, co.y, co.col, 14, 1, Math.min(1, co.life)); });

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ PAPER.IO PAUSED', subtitle: '[P]/Start Resume', accent: '#c084fc' });
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeArena2Cleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    unsubRemotePio();
    unbindQol();
    terrCanvas.width = 0;
    terrCanvas.height = 0;
  };
}
