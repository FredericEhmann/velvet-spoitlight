// Velvet & Spotlight — ⚔️ Flagship 2v2 Xbox-Mapped Kawaii-Evil Arena Games (Part 1)
//   1. 🐞💣 Bug Bomber 2v2 (90s Amiga/DOS Tribute! Energy=HP+Cost, Eggs Hatch Helper Bugs, Multi-Button Xbox!)
//   2. ⚡🥊 Velvet vs. Shadow 2v2 (Marvel vs. Capcom 2 Style — ALL 4 Fighters in Arena Simultaneously!)
//   3. 🔫🔥 Contra Velvet 2v2 (8-Way Run-and-Gun, Weapon Capsules S/L/R/F vs Evil Commando Squad + Mecha Boss!)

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
import {
  getActiveP2SeatBadge,
  getSeat2LiveControl,
  onRemoteP2Button
} from '../engine/arenaSeatInput.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  announceAiHeroPickFlirt,
  announceAiLobbyFlirt,
  createAllyHypeSession,
  renderAiFlirtBannerCardHtml
} from '../engine/allyHypeAnnouncer.js';
import { getActivePartyContext, onAiCompanionChange } from '../engine/partyManager.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import {
  drawAnimeSpeedLines,
  drawCuteFace,
  drawCuteHeart,
  drawFairyLightGarland,
  drawFloatingScorePop,
  drawHitFlash,
  drawKawaiiAccessory,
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

let activeArena1Cleanup = null;
export function cleanupArena2v2Part1() {
  gamepad.setMinigameHandler(null);
  if (typeof activeArena1Cleanup === 'function') {
    try { activeArena1Cleanup(); } catch {}
    activeArena1Cleanup = null;
  }
}

// =========================================================================
// 1. 🐞💣 BUG BOMBER 2v2 — TRUE 90s AMIGA / DOS TACTICAL EGG-ARMY REBUILD!
//    [A] Bomb · [B] Painter Egg (paints enemy eggs!) · [Y] Fighter Egg (strong!)
//    [X] Wall-Eater Egg (ONLY one that chews walls!) · [LB] Energy Factory (fragile!)
//    [LT] Walkable Turret (blocked by walls!) · [RT] Build Wall · [RB] Blink Dash!
// =========================================================================
export function mountBugBomber2v2(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', skillCalibration = null, onComplete } = opts;
  cleanupArena2v2Part1();

  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_bug_bomber', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000);

  const COLS = 17;
  const ROWS = 11;
  const CELL = 50;
  const W = COLS * CELL;
  const BAR_H = 26; // Slim on-canvas Xbox button legend strip so you always see all 8 buttons in fullscreen!
  const H = ROWS * CELL + BAR_H;
  const PLAY_H = ROWS * CELL;

  // Grid: 0 = open grass, 1 = indestructible mossy pillar, 2 = destructible soft wall/crate
  const grid = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c) => {
      if (r % 2 === 1 && c % 2 === 1) return 1;
      const inSpawn =
        (r <= 2 && c <= 2) ||
        (r >= ROWS - 3 && c <= 2) ||
        (r <= 2 && c >= COLS - 3) ||
        (r >= ROWS - 3 && c >= COLS - 3);
      if (inSpawn) return 0;
      return Math.random() < 0.54 ? 2 : 0;
    })
  );

  const cellCtr = (r, c) => ({ x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 });
  const posToCell = (x, y) => ({
    r: Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL))),
    c: Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL)))
  });

  // Strict wall raycast: returns true ONLY if no wall (grid !== 0) lies between (x1,y1) and (x2,y2)!
  function hasLineOfSight(x1, y1, x2, y2) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(2, Math.ceil(dist / 12));
    for (let i = 1; i < steps; i++) {
      const px = x1 + ((x2 - x1) * i) / steps;
      const py = y1 + ((y2 - y1) * i) / steps;
      const { r, c } = posToCell(px, py);
      if (grid[r][c] !== 0) return false;
    }
    return true;
  }

  const EGG_SPEC = {
    painter: {
      icon: '🎨',
      label: 'PAINTER',
      cost: 22,
      hatchSec: 8.5,
      eggHp: 42,
      hp: 115,
      dmg: 22,
      spd: 128,
      life: 48,
      blueCol: '#38bdf8',
      redCol: '#e879f9'
    },
    eater: {
      icon: '🦷',
      label: 'WALL-EATER',
      cost: 28,
      hatchSec: 13.0,
      eggHp: 54,
      hp: 165,
      dmg: 34,
      spd: 114,
      life: 58,
      blueCol: '#4ade80',
      redCol: '#fb923c'
    },
    fighter: {
      icon: '⚔️',
      label: 'FIGHTER',
      cost: 36,
      hatchSec: 18.5,
      eggHp: 70,
      hp: 250,
      dmg: 48,
      spd: 142,
      life: 72,
      blueCol: '#facc15',
      redCol: '#fb7185'
    }
  };
  const SKILL_COST = {
    bomb: 16,
    factory: 32,
    turret: 24,
    wall: 14,
    mine: 20
  };
  // True EXPONENTIAL cost multiplier per currently active/owned unit or structure of THAT exact type!
  // ZERO hard caps on eggs, creatures, turrets, energy generators, mines, bombs, or walls —
  // stacking lots of any type escalates exponentially into ridiculously high energy costs!
  const DYNAMIC_COST_MULT = {
    bomb: 1.9,
    painter: 1.8,
    eater: 1.85,
    fighter: 1.9,
    factory: 2.2,
    turret: 2.1,
    wall: 1.6,
    mine: 1.85
  };
  const FACTORY_GEN_INTERVAL = 2.4;
  const FACTORY_GEN_ENERGY = 24;

  // Natural passive regeneration ONLY occurs while below BASE_MAX_ENERGY (150).
  // Auto-picked-up Energy Generator orbs & map nectar pickups OVERCHARGE freely above 150 with NO cap!
  const BASE_MAX_ENERGY = 150;

  const makeBug = (id, team, r, c, colA, colB, name, acc) => {
    const p = cellCtr(r, c);
    return {
      id,
      team,
      x: p.x,
      y: p.y,
      vx: 0,
      vy: 0,
      energy: BASE_MAX_ENERGY, // Individual Energy IS Individual HP per bug (NOT shared, uncapped on pickups/factories!)
      maxEnergy: BASE_MAX_ENERGY,
      alive: true,
      eliminated: false,
      deathX: p.x,
      deathY: p.y,
      invulnT: 0,
      slowT: 0,
      bombCd: 0,
      eggCd: 0,
      buildCd: 0,
      mineCd: 0,
      facingX: team === 'blue' ? 1 : -1,
      facingY: 0,
      colA,
      colB,
      name,
      acc,
      aiCd: 0.4 + Math.random() * 0.5,
      aiDir: { x: 0, y: 0 }
    };
  };

  const bugs = [
    makeBug('p1', 'blue', 1, 0, '#fef08a', '#f59e0b', p1Name, 'crown'),
    makeBug('p2', 'blue', ROWS - 2, 0, '#fbcfe8', '#ec4899', partnerLabel, 'bow'),
    makeBug('e1', 'red', 1, COLS - 1, '#fda4af', '#be123c', evil1.short, 'horns'),
    makeBug('e2', 'red', ROWS - 2, COLS - 1, '#d8b4fe', '#6b21a8', evil2.short, 'horns')
  ];

  // Fair-Fight Multi-Device Party Scaling (3v3, 4v4, 5v5, 6v6 — adds matching extra Blue & Red bugs!)
  const bbParty = getActivePartyContext();
  if (bbParty.extraOpponents > 0) {
    const extraRows = [5, 3, 7, 0];
    for (let i = 2; i < bbParty.teamSize; i++) {
      const rr = extraRows[(i - 2) % extraRows.length];
      // Ensure open spawn pockets so extra bugs never spawn trapped inside walls!
      grid[rr][0] = 0;
      if (grid[rr][1] === 2) grid[rr][1] = 0;
      if (rr > 0 && grid[rr - 1][0] === 2) grid[rr - 1][0] = 0;
      grid[rr][COLS - 1] = 0;
      if (grid[rr][COLS - 2] === 2) grid[rr][COLS - 2] = 0;
      if (rr > 0 && grid[rr - 1][COLS - 1] === 2) grid[rr - 1][COLS - 1] = 0;
      bugs.push(
        makeBug(`p${i + 1}`, 'blue', rr, 0, '#a7f3d0', '#10b981', bbParty.allyNames?.[i - 2] || `Party Ally ${i + 1}`, 'bow'),
        makeBug(`e${i + 1}`, 'red', rr, COLS - 1, '#fed7aa', '#ea580c', bbParty.extraEnemyNames?.[i - 2] || `Shadow Rival ${i + 1}`, 'horns')
      );
    }
  }

  let bombs = [];       // { r, c, team, ownerId, fuse, range, chained } — SOLID once stepped off! chain-detonates!
  let mines = [];       // { r, c, x, y, team, ownerId, armT, placerLeft, chainT, range } — explodes when enemy walks over or chained!
  let blasts = [];      // { r, c, team, life }
  let eggs = [];        // { id, x, y, r, c, team, ownerId, kind, hatchT, maxHatchT, hp, maxHp }
  let critters = [];    // { x, y, team, ownerId, kind, hp, maxHp, life, atkCd, mood, moodT, dirX, dirY, bob, chewCd }
  let factories = [];   // { r, c, x, y, team, ownerId, hp, maxHp, genT, genInterval, pulseT, chainExploding, chainT, chainTeam, chainOwnerId } — SOLID & chain-explodes!
  let genOrbs = [];     // { sx, sy, x, y, val, team, targetId, t, dur, arcH, col } — auto-pickup homing energy orbs from generators!
  let turrets = [];     // { r, c, x, y, team, ownerId, hp, maxHp, fireCd, ang, chainExploding, chainT, chainTeam, chainOwnerId } — SOLID & chain-explodes! Cannot shoot through walls!
  let turretShots = []; // { x, y, vx, vy, team, col, life }
  let nectarPods = [];  // { x, y, val, bob }
  const wallOwners = new Map(); // "r,c" -> ownerId for player-built walls
  let sparks = [];
  let bbRings = [];
  let bbBursts = [];
  let bbSpeedLines = 0;
  let callouts = [];
  let lastGenSoundTs = 0;
  let matchEnding = false;

  function getOwnedCount(bug, kind) {
    if (!bug) return 0;
    const ownerId = bug.id;
    if (kind === 'bomb') return bombs.filter((b) => b.ownerId === ownerId).length;
    if (kind === 'mine') return mines.filter((m) => m.ownerId === ownerId).length;
    if (kind === 'painter' || kind === 'eater' || kind === 'fighter') {
      const ownEggs = eggs.filter((eg) => eg.ownerId === ownerId && eg.kind === kind && !eg.chainExploding).length;
      const ownCritters = critters.filter((cr) => cr.ownerId === ownerId && cr.kind === kind && cr.hp > 0).length;
      return ownEggs + ownCritters;
    }
    if (kind === 'factory') return factories.filter((f) => f.ownerId === ownerId && f.hp > 0 && !f.chainExploding).length;
    if (kind === 'turret') return turrets.filter((t) => t.ownerId === ownerId && t.hp > 0 && !t.chainExploding).length;
    if (kind === 'wall') {
      let count = 0;
      for (const [k, owner] of wallOwners.entries()) {
        const [rStr, cStr] = k.split(',');
        const r = Number(rStr);
        const c = Number(cStr);
        if (grid[r]?.[c] !== 2) {
          wallOwners.delete(k);
          continue;
        }
        if (owner === ownerId) count += 1;
      }
      return count;
    }
    return 0;
  }

  function getLiveCost(bug, kind) {
    const base = EGG_SPEC[kind]?.cost ?? SKILL_COST[kind] ?? 20;
    const mult = DYNAMIC_COST_MULT[kind] || 1;
    if (mult <= 1) return base;
    const owned = getOwnedCount(bug, kind);
    if (owned <= 0) return base;
    return Math.min(999999, Math.round(base * Math.pow(mult, owned)));
  }

  function fmtCostNum(cost) {
    if (cost >= 10000) return `${(cost / 1000).toFixed(1)}k`;
    return String(cost);
  }

  let eggSeq = 1;
  let blueKills = 0;
  let redKills = 0;
  let score = 0;
  let timeLeft = 120;
  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  const keys = {};
  const bbHype = createAllyHypeSession({
    allyName: charDef?.name || p2Name || 'Partner',
    allyIcon: '🐞',
    allyCharId: charDef?.id || null,
    enemyName: evil1?.name || 'Elena Vance',
    enemyIcon: evil1?.flag || '⚔️',
    enemyCharId: evil1?.voiceCharId || evil1?.id || null,
    enemies: [evil1, evil2],
    isAiAlly: !coop,
    gameId: 'arcade_bug_bomber',
    rapidWindowMs: 8500
  });

  function addCallout(text, x, y, col = '#fff8dc') {
    callouts.push({ text, x, y, col, life: 1.25 });
  }
  function addSparks(x, y, col, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 165;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, col, size: 3.5 + Math.random() * 3.5, life: 1 });
    }
    if (sparks.length > 140) sparks.splice(0, sparks.length - 140);
  }

  // Initial glowing nectar pods spread across the expanded 17×11 arena
  for (let i = 0; i < 6; i++) {
    const rr = i % 3 === 0 ? 5 : i % 3 === 1 ? 2 : ROWS - 3;
    const cc = 3 + i * 2;
    if (grid[rr]?.[cc] === 0) nectarPods.push({ ...cellCtr(rr, cc), val: 26, bob: i });
  }

  function spendEnergy(bug, cost) {
    if (!bug.alive || bug.energy <= cost + 6) return false;
    bug.energy = Math.max(6, bug.energy - cost);
    return true;
  }

  function damageBug(bug, amount, attackerTeam) {
    if (!bug.alive || bug.invulnT > 0) return;
    bug.energy = Math.max(0, bug.energy - amount);
    if (bug.id === 'p1' && attackerTeam === 'blue') {
      bbHype.coach('coach_bomber_self_hit', { cooldownMs: 22000 });
    }
    bug.invulnT = 0.52;
    addSparks(bug.x, bug.y, '#fb7185', 14);
    addCallout(`-${amount} ⚡`, bug.x, bug.y - 22, '#fda4af');
    audio.playWarning();
    if (bug.energy <= 0) {
      // 1-LIFE ELIMINATION — once you die in Bug Bomber, you are OUT for that match!
      bug.alive = false;
      bug.eliminated = true;
      bug.deathX = bug.x;
      bug.deathY = bug.y;
      screenPunch();
      bbRings.push({ x: bug.x, y: bug.y, r: 12, maxR: 145, col: bug.team === 'red' ? '#fef08a' : '#fb7185', life: 1 });
      bbBursts.push({ x: bug.x, y: bug.y, p: 0, col: bug.team === 'red' ? '#fef08a' : '#fb7185' });
      bbSpeedLines = 0.9;
      audio.playArcadeFoley('ko_boom');
      if (bug.team === 'red') {
        blueKills += 1;
        score += 320;
        addCallout(`💀 ${bug.name.slice(0, 7).toUpperCase()} ELIMINATED!`, bug.x, bug.y - 34, '#fef08a');
        const redAliveLeft = bugs.filter((b) => b.team === 'red' && b.alive).length;
        bbHype.setAllyInfo({ isAi: !coop && performance.now() - p2HumanTs > 6000 });
        bbHype.onKill({ count: 1, wipe: redAliveLeft === 0, victimName: bug.name, killerName: p1Name });
      } else {
        redKills += 1;
        addCallout(`💀 ${bug.name.slice(0, 7).toUpperCase()} ELIMINATED!`, bug.x, bug.y - 34, '#ff7eb6');
      }
      updateHud();
      const blueAlive = bugs.filter((b) => b.team === 'blue' && b.alive).length;
      const redAlive = bugs.filter((b) => b.team === 'red' && b.alive).length;
      if ((blueAlive === 0 || redAlive === 0) && !matchEnding) {
        matchEnding = true;
        setTimeout(() => finish(), 700);
      }
    }
  }

  // [A] Lay Bomb (SOLID obstacle once stepped off · Exponential cost · Chain-explodes bombs/mines/turrets/generators!)
  function actBomb(bug) {
    if (finished || paused || !bug.alive || bug.bombCd > 0) return;
    const { r, c } = posToCell(bug.x, bug.y);
    if (grid[r][c] !== 0) return;
    if (bombs.some((b) => b.r === r && b.c === c) || factories.some((f) => f.r === r && f.c === c) || turrets.some((t) => t.r === r && t.c === c)) return;
    const liveCost = getLiveCost(bug, 'bomb');
    if (!spendEnergy(bug, liveCost)) {
      if (bug.id === 'p1') addCallout(`Need ${fmtCostNum(liveCost + 6)}⚡ Bomb!`, bug.x, bug.y - 20, '#fde047');
      return;
    }
    bug.bombCd = 0.45;
    bombs.push({ r, c, team: bug.team, ownerId: bug.id, fuse: 1.75, range: 2, chained: false });
    addCallout(`⚡-${fmtCostNum(liveCost)}`, bug.x, bug.y - 20, '#fde047');
    audio.playArcadeFoley('bomb_plant');
    updateHud();
  }

  // [B] Painter Egg · [Y] Fighter Egg · [X] Wall-Eater Egg
  // ZERO max eggs or max army cap — exponential cost counts BOTH eggs + hatched creatures of that type!
  function actLayEgg(bug, kind = 'fighter') {
    if (finished || paused || !bug.alive || bug.eggCd > 0) return;
    const spec = EGG_SPEC[kind] || EGG_SPEC.fighter;
    const liveCost = getLiveCost(bug, kind);
    if (!spendEnergy(bug, liveCost)) {
      if (bug.id === 'p1') addCallout(`Need ${fmtCostNum(liveCost + 6)}⚡ ${spec.label}!`, bug.x, bug.y - 20, '#fde047');
      return;
    }
    bug.eggCd = 0.42;
    const { r, c } = posToCell(bug.x, bug.y);
    eggs.push({
      id: eggSeq++,
      x: bug.x,
      y: bug.y,
      r,
      c,
      team: bug.team,
      ownerId: bug.id,
      kind,
      hatchT: spec.hatchSec,
      maxHatchT: spec.hatchSec,
      hp: spec.eggHp || 48,
      maxHp: spec.eggHp || 48,
      chainExploding: false,
      chainT: 0,
      chainTeam: bug.team,
      chainOwnerId: bug.id
    });
    addCallout(`${spec.icon} ${spec.label} ⚡-${fmtCostNum(liveCost)}`, bug.x, bug.y - 24, bug.team === 'blue' ? '#bbf7d0' : '#f5d0fe');
    audio.playArcadeFoley('egg_hatch');
    updateHud();
  }

  // [LB] Build Energy Generator (ZERO max cap! SOLID obstacle · Fragile 30 HP · Chain-explodes when blown up! Auto-sends UNCAPPED +⚡!)
  function actBuildFactory(bug) {
    if (finished || paused || !bug.alive || bug.buildCd > 0) return;
    const { r, c } = posToCell(bug.x, bug.y);
    if (grid[r][c] !== 0) return;
    if (factories.some((f) => f.r === r && f.c === c) || turrets.some((t) => t.r === r && t.c === c) || bombs.some((b) => b.r === r && b.c === c)) return;
    const liveCost = getLiveCost(bug, 'factory');
    if (!spendEnergy(bug, liveCost)) {
      if (bug.id === 'p1') addCallout(`Need ${fmtCostNum(liveCost + 6)}⚡ Generator!`, bug.x, bug.y - 20, '#fde047');
      return;
    }
    bug.buildCd = 0.9;
    const ctr = cellCtr(r, c);
    factories.push({
      r,
      c,
      x: ctr.x,
      y: ctr.y,
      team: bug.team,
      ownerId: bug.id,
      hp: 30,
      maxHp: 30,
      genT: 1.2,
      genInterval: FACTORY_GEN_INTERVAL,
      pulseT: 0.4,
      chainExploding: false,
      chainT: 0,
      chainTeam: bug.team,
      chainOwnerId: bug.id
    });
    bbRings.push({ x: ctr.x, y: ctr.y, r: 8, maxR: 54, col: '#4ade80', life: 0.9 });
    addCallout(`🏭 GEN ⚡-${fmtCostNum(liveCost)}`, ctr.x, ctr.y - 24, '#86efac');
    audio.playArcadeFoley('tetris_hold');
    updateHud();
  }

  // [LT] Build Static Defensive Turret (ZERO max cap! SOLID obstacle · Chain-explodes when blown up! CANNOT shoot through walls!)
  function actBuildTurret(bug) {
    if (finished || paused || !bug.alive || bug.buildCd > 0) return;
    const { r, c } = posToCell(bug.x, bug.y);
    if (grid[r][c] !== 0) return;
    if (turrets.some((t) => t.r === r && t.c === c) || factories.some((f) => f.r === r && f.c === c) || bombs.some((b) => b.r === r && b.c === c)) return;
    const liveCost = getLiveCost(bug, 'turret');
    if (!spendEnergy(bug, liveCost)) {
      if (bug.id === 'p1') addCallout(`Need ${fmtCostNum(liveCost + 6)}⚡ Turret!`, bug.x, bug.y - 20, '#fde047');
      return;
    }
    bug.buildCd = 0.85;
    const ctr = cellCtr(r, c);
    turrets.push({
      r,
      c,
      x: ctr.x,
      y: ctr.y,
      team: bug.team,
      ownerId: bug.id,
      hp: 42,
      maxHp: 42,
      fireCd: 0.5,
      ang: bug.team === 'blue' ? 0 : Math.PI,
      chainExploding: false,
      chainT: 0,
      chainTeam: bug.team,
      chainOwnerId: bug.id
    });
    bbRings.push({ x: ctr.x, y: ctr.y, r: 8, maxR: 56, col: '#38bdf8', life: 0.9 });
    addCallout(`🗼 TURRET ⚡-${fmtCostNum(liveCost)}`, ctr.x, ctr.y - 24, '#bae6fd');
    audio.playArcadeFoley('tetris_rotate');
    updateHud();
  }

  // [RT] Build Soft Wall on adjacent tile in facing direction (escalates per owned active wall!)
  function actBuildWall(bug) {
    if (finished || paused || !bug.alive || bug.buildCd > 0) return;
    const cur = posToCell(bug.x, bug.y);
    const stepC = Math.abs(bug.facingX) >= Math.abs(bug.facingY) ? Math.sign(bug.facingX || (bug.team === 'blue' ? 1 : -1)) : 0;
    const stepR = stepC === 0 ? Math.sign(bug.facingY || 1) : 0;
    const candidates = [
      { r: cur.r + stepR, c: cur.c + stepC },
      { r: cur.r - stepR, c: cur.c - stepC },
      { r: cur.r + 1, c: cur.c },
      { r: cur.r - 1, c: cur.c }
    ];
    const spot = candidates.find(({ r, c }) => {
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
      if (grid[r][c] !== 0) return false;
      const ctr = cellCtr(r, c);
      if (bugs.some((b) => b.alive && Math.hypot(b.x - ctr.x, b.y - ctr.y) < CELL * 0.65)) return false;
      if (factories.some((f) => f.r === r && f.c === c) || turrets.some((t) => t.r === r && t.c === c) || bombs.some((b) => b.r === r && b.c === c)) return false;
      return true;
    });
    if (!spot) return;
    const liveCost = getLiveCost(bug, 'wall');
    if (!spendEnergy(bug, liveCost)) {
      if (bug.id === 'p1') addCallout(`Need ${fmtCostNum(liveCost + 6)}⚡ Wall!`, bug.x, bug.y - 20, '#fde047');
      return;
    }
    bug.buildCd = 0.5;
    grid[spot.r][spot.c] = 2;
    wallOwners.set(`${spot.r},${spot.c}`, bug.id);
    const ctr = cellCtr(spot.r, spot.c);
    addSparks(ctr.x, ctr.y, '#fde68a', 8);
    addCallout(`🧱 WALL ⚡-${fmtCostNum(liveCost)}`, ctr.x, ctr.y - 16, '#fde68a');
    audio.playArcadeFoley('tetris_drop');
    updateHud();
  }

  // [RB] Proximity Landmine (ZERO max cap · Exponential cost · Explodes when an enemy walks over it OR in chain blasts!)
  function actMine(bug) {
    if (finished || paused || !bug.alive || bug.mineCd > 0) return;
    const { r, c } = posToCell(bug.x, bug.y);
    if (grid[r][c] !== 0) return;
    if (
      mines.some((m) => m.r === r && m.c === c) ||
      bombs.some((b) => b.r === r && b.c === c) ||
      factories.some((f) => f.r === r && f.c === c) ||
      turrets.some((t) => t.r === r && t.c === c)
    ) return;
    const liveCost = getLiveCost(bug, 'mine');
    if (!spendEnergy(bug, liveCost)) {
      if (bug.id === 'p1') addCallout(`Need ${fmtCostNum(liveCost + 6)}⚡ Mine!`, bug.x, bug.y - 20, '#fde047');
      return;
    }
    bug.mineCd = 0.55;
    const ctr = cellCtr(r, c);
    mines.push({
      r,
      c,
      x: ctr.x,
      y: ctr.y,
      team: bug.team,
      ownerId: bug.id,
      armT: 0.45,
      placerLeft: false,
      chainT: 0,
      range: 2
    });
    addSparks(ctr.x, ctr.y, '#fb923c', 9);
    addCallout(`🧨 MINE ⚡-${fmtCostNum(liveCost)}`, ctr.x, ctr.y - 22, '#fed7aa');
    bbRings.push({ x: ctr.x, y: ctr.y, r: 6, maxR: 42, col: '#fb923c', life: 0.75 });
    audio.playArcadeFoley('bomb_plant');
    updateHud();
  }

  // Unified Cross-Blast + Cascading Chain-Explosion Engine!
  // Blowing up ANY bomb, mine, turret, or energy generator triggers a 0.11s staggered domino chain reaction!
  function triggerExplosion({ r, c, team, ownerId = '', range = 2, dmgBug = 36, selfDmg = 16, dmgUnit = 46, label = '', chainCol = '' }) {
    const dirs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    const hitCells = [];
    dirs.forEach(([dr, dc]) => {
      const steps = dr === 0 && dc === 0 ? 1 : range;
      for (let s = 1; s <= steps; s++) {
        const nr = r + dr * s * (dr === 0 && dc === 0 ? 0 : 1);
        const nc = c + dc * s * (dr === 0 && dc === 0 ? 0 : 1);
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) break;
        if (grid[nr][nc] === 1) break;
        hitCells.push({ r: nr, c: nc });
        blasts.push({ r: nr, c: nc, team, life: 0.46 });
        if (grid[nr][nc] === 2) {
          grid[nr][nc] = 0;
          wallOwners.delete(`${nr},${nc}`);
          const p = cellCtr(nr, nc);
          addSparks(p.x, p.y, '#fdba74', 10);
          if (Math.random() < 0.44) nectarPods.push({ x: p.x, y: p.y, val: 24, bob: Math.random() * 6 });
          if (team === 'blue') score += 20;
          break;
        }
      }
    });
    const bCtr = cellCtr(r, c);
    const ringCol = chainCol || (team === 'blue' ? '#fef08a' : '#fb7185');
    bbRings.push({ x: bCtr.x, y: bCtr.y, r: 10, maxR: range <= 1 ? 66 : 104, col: ringCol, life: 1 });
    bbBursts.push({ x: bCtr.x, y: bCtr.y, p: 0, col: ringCol });
    if (label) addCallout(label, bCtr.x, bCtr.y - 24, ringCol);
    audio.playArcadeFoley('bomb_boom');
    screenPunch();

    // FULL FRIENDLY FIRE: Blast damages ALL bugs, critters, eggs (both teams!) AND chains into every bomb, mine, egg, generator & turret!
    hitCells.forEach(({ r: hr, c: hc }) => {
      const ctr = cellCtr(hr, hc);
      bugs.forEach((bg) => {
        if (bg.alive && Math.hypot(bg.x - ctr.x, bg.y - ctr.y) < CELL * 0.65) {
          damageBug(bg, dmgBug, team);
        }
      });
      critters.forEach((cr) => {
        if (cr.hp > 0 && Math.hypot(cr.x - ctr.x, cr.y - ctr.y) < CELL * 0.65) cr.hp -= dmgUnit;
      });
      // CHAIN BLOW UP Eggs (ANY team's egg caught in a blast blows up & chain-explodes!)
      eggs.forEach((eg) => {
        if (!eg.chainExploding && Math.hypot(eg.x - ctr.x, eg.y - ctr.y) < CELL * 0.65) {
          eg.hp = 0;
          eg.chainExploding = true;
          eg.chainT = 0.11;
          eg.chainTeam = team;
          eg.chainOwnerId = ownerId;
        }
      });
      // CHAIN DETONATE nearby bombs!
      bombs.forEach((ob) => {
        if (ob.r === hr && ob.c === hc) {
          ob.fuse = Math.min(ob.fuse, 0.11);
          ob.chained = true;
        }
      });
      // CHAIN DETONATE nearby mines!
      mines.forEach((om) => {
        if (om.r === hr && om.c === hc) {
          om.chainT = om.chainT > 0 ? Math.min(om.chainT, 0.11) : 0.11;
          om.chainTeam = team;
          om.chainOwnerId = ownerId;
        }
      });
      // CHAIN BLOW UP Energy Generators (ANY team caught in blast explodes in a chain blast!)
      factories.forEach((f) => {
        if (f.r === hr && f.c === hc && !f.chainExploding) {
          f.hp = 0;
          f.chainExploding = true;
          f.chainT = 0.11;
          f.chainTeam = team;
          f.chainOwnerId = ownerId;
        }
      });
      // CHAIN BLOW UP Turrets (ANY team caught in blast explodes in a chain blast!)
      turrets.forEach((t) => {
        if (t.r === hr && t.c === hc && !t.chainExploding) {
          t.hp = 0;
          t.chainExploding = true;
          t.chainT = 0.11;
          t.chainTeam = team;
          t.chainOwnerId = ownerId;
        }
      });
    });
  }

  function detonateBomb(b) {
    triggerExplosion({
      r: b.r,
      c: b.c,
      team: b.team,
      ownerId: b.ownerId,
      range: b.chained ? 1 : (b.range || 2),
      dmgBug: 36,
      selfDmg: 16,
      dmgUnit: 46,
      label: b.chained ? '💥 CHAIN BOMB!' : ''
    });
  }

  // SOLID OBSTACLE COLLISION:
  // - Players, Painters & Fighters CANNOT pass walls (ONLY Wall-Eaters chomp soft walls).
  // - NOBODY (players OR critters) can walk through Bombs, Turrets, or Energy Generators!
  //   (Classic Bomberman grace rule: if you JUST placed a bomb/turret/generator under your feet,
  //    you can walk smoothly OFF that tile, and the instant you clear it, it becomes 100% solid!)
  // - Proximity Mines ARE walkable (so stepping onto an enemy mine explodes it!).
  function overlapsTile(px, py, tr, tc, rad) {
    const half = rad * 0.72;
    const minC = Math.floor((px - half) / CELL);
    const maxC = Math.floor((px + half) / CELL);
    const minR = Math.floor((py - half) / CELL);
    const maxR = Math.floor((py + half) / CELL);
    return tr >= minR && tr <= maxR && tc >= minC && tc <= maxC;
  }

  function moveEntitySafe(ent, dx, dy, rad = 16, canEatSoftWalls = false) {
    const canStand = (nx, ny) => {
      if (nx < rad || nx > W - rad || ny < rad || ny > PLAY_H - rad) return false;
      const pts = [
        [nx - rad * 0.72, ny - rad * 0.72],
        [nx + rad * 0.72, ny - rad * 0.72],
        [nx - rad * 0.72, ny + rad * 0.72],
        [nx + rad * 0.72, ny + rad * 0.72]
      ];
      const wallsOk = pts.every(([px, py]) => {
        const { r, c } = posToCell(px, py);
        const cell = grid[r][c];
        return cell === 0 || (canEatSoftWalls && cell === 2);
      });
      if (!wallsOk) return false;
      // Block entry into any solid Bomb, Energy Generator, or Turret (unless already overlapping to walk off it!)
      for (let i = 0; i < bombs.length; i++) {
        const b = bombs[i];
        if (overlapsTile(nx, ny, b.r, b.c, rad) && !overlapsTile(ent.x, ent.y, b.r, b.c, rad)) return false;
      }
      for (let i = 0; i < factories.length; i++) {
        const f = factories[i];
        if (f.hp > 0 && !f.chainExploding && overlapsTile(nx, ny, f.r, f.c, rad) && !overlapsTile(ent.x, ent.y, f.r, f.c, rad)) return false;
      }
      for (let i = 0; i < turrets.length; i++) {
        const t = turrets[i];
        if (t.hp > 0 && !t.chainExploding && overlapsTile(nx, ny, t.r, t.c, rad) && !overlapsTile(ent.x, ent.y, t.r, t.c, rad)) return false;
      }
      return true;
    };
    let moved = false;
    if (canStand(ent.x + dx, ent.y)) { ent.x += dx; moved = true; }
    if (canStand(ent.x, ent.y + dy)) { ent.y += dy; moved = true; }
    return moved;
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(74,222,128,0.72);background:linear-gradient(155deg, rgba(16,34,26,0.99), rgba(16,8,24,0.99));">
      <div class="between" style="margin-bottom:4px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-emerald">🐞💣 BUG BOMBER 2v2 · 1-LIFE CHAIN-BLAST EDITION!</span>
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
          <span class="tag tag-gold" id="bb-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
        </div>
        <div class="row" style="gap:6px;">
          <button id="bb-finish-now" class="btn btn-ghost btn-xs">✓ End Match</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:4px;">
        <div class="metric-pill">💎 Blue Alive: <strong id="bb-blue" style="color:#9cf5d2;">2 / 2</strong></div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.55);">😈 Evil Alive: <strong id="bb-red" style="color:#ff85a2;">2 / 2</strong></div>
        <div class="metric-pill">⚡ P1: <strong id="bb-p1e" style="color:var(--gold-soft);">150/150</strong> · 🎀 P2: <strong id="bb-p2e" style="color:#fbcfe8;">150/150</strong></div>
        <div class="metric-pill">🥚 Army: <strong id="bb-crit">0</strong> · 🏭<strong id="bb-fac">0</strong> · 🗼<strong id="bb-tur">0</strong></div>
        <div class="metric-pill">⏱ <strong id="bb-time">${timeLeft}s</strong></div>
      </div>

      <canvas id="bugbomber-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(74,222,128,0.62);"></canvas>

      <div class="between" style="margin-top:5px;gap:6px;flex-wrap:wrap;">
        <div class="row" style="gap:4px;flex-wrap:wrap;">
          <button type="button" id="bb-btn-bomb" class="btn btn-gold btn-xs">💣 Bomb [A] (${SKILL_COST.bomb}⚡)</button>
          <button type="button" id="bb-btn-painter" class="btn btn-primary btn-xs">🎨 Painter [B] (${EGG_SPEC.painter.cost}⚡)</button>
          <button type="button" id="bb-btn-fighter" class="btn btn-gold btn-xs">⚔️ Fighter [Y] (${EGG_SPEC.fighter.cost}⚡)</button>
          <button type="button" id="bb-btn-eater" class="btn btn-primary btn-xs">🦷 Eater [X] (${EGG_SPEC.eater.cost}⚡)</button>
          <button type="button" id="bb-btn-factory" class="btn btn-ghost btn-xs">🏭 Factory [LB] (${SKILL_COST.factory}⚡)</button>
          <button type="button" id="bb-btn-turret" class="btn btn-ghost btn-xs">🗼 Turret [LT] (${SKILL_COST.turret}⚡)</button>
          <button type="button" id="bb-btn-wall" class="btn btn-ghost btn-xs">🧱 Wall [RT] (${SKILL_COST.wall}⚡)</button>
          <button type="button" id="bb-btn-mine" class="btn btn-ghost btn-xs">🧨 Mine [RB] (${SKILL_COST.mine}⚡)</button>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('bugbomber-canvas');
  const ctx = canvas.getContext('2d');
  const blueEl = document.getElementById('bb-blue');
  const redEl = document.getElementById('bb-red');
  const p1eEl = document.getElementById('bb-p1e');
  const p2eEl = document.getElementById('bb-p2e');
  const critEl = document.getElementById('bb-crit');
  const facEl = document.getElementById('bb-fac');
  const turEl = document.getElementById('bb-tur');
  const timeEl = document.getElementById('bb-time');
  const p2SeatEl = document.getElementById('bb-p2-seat');
  const btnBombEl = document.getElementById('bb-btn-bomb');
  const btnPainterEl = document.getElementById('bb-btn-painter');
  const btnFighterEl = document.getElementById('bb-btn-fighter');
  const btnEaterEl = document.getElementById('bb-btn-eater');
  const btnFactoryEl = document.getElementById('bb-btn-factory');
  const btnTurretEl = document.getElementById('bb-btn-turret');
  const btnWallEl = document.getElementById('bb-btn-wall');
  const btnMineEl = document.getElementById('bb-btn-mine');

  let lastHudSig = '';
  function formatBugEnergyLabel(bug) {
    if (!bug.alive) return { text: '💀 ELIMINATED', over: false, dead: true };
    const val = Math.round(bug.energy);
    if (val > BASE_MAX_ENERGY) {
      return { text: `⚡ ${val} ✨ OVERCHARGE!`, over: true, dead: false };
    }
    return { text: `${val}/${BASE_MAX_ENERGY}`, over: false, dead: false };
  }
  function fmtCostBtn(icon, label, keyTag, kind) {
    const cost = getLiveCost(bugs[0], kind);
    const owned = getOwnedCount(bugs[0], kind);
    return owned > 0 ? `${icon} ${label} [${keyTag}] (${fmtCostNum(cost)}⚡ · ×${owned})` : `${icon} ${label} [${keyTag}] (${fmtCostNum(cost)}⚡)`;
  }
  function updateHud() {
    const e1 = formatBugEnergyLabel(bugs[0]);
    const e2 = formatBugEnergyLabel(bugs[1]);
    const blueAlive = bugs.filter((b) => b.team === 'blue' && b.alive).length;
    const redAlive = bugs.filter((b) => b.team === 'red' && b.alive).length;
    const eggCnt = eggs.filter((e) => e.team === 'blue').length;
    const critCnt = critters.filter((c) => c.team === 'blue').length;
    const cCnt = `${eggCnt}🥚+${critCnt}🐛`;
    const fCnt = factories.filter((f) => f.team === 'blue' && !f.chainExploding).length;
    const tCnt = turrets.filter((t) => t.team === 'blue' && !t.chainExploding).length;
    const sec = Math.ceil(Math.max(0, timeLeft));
    const seatTxt = getActiveP2SeatBadge(aiProf.mmr);
    const costSig = [
      getLiveCost(bugs[0], 'bomb'),
      getLiveCost(bugs[0], 'painter'),
      getLiveCost(bugs[0], 'fighter'),
      getLiveCost(bugs[0], 'eater'),
      getLiveCost(bugs[0], 'factory'),
      getLiveCost(bugs[0], 'turret'),
      getLiveCost(bugs[0], 'wall'),
      getLiveCost(bugs[0], 'mine')
    ].join(',');
    const sig = `${blueAlive}|${redAlive}|${e1.text}|${e2.text}|${cCnt}|${fCnt}|${tCnt}|${sec}|${seatTxt}|${costSig}`;
    if (sig === lastHudSig) return;
    lastHudSig = sig;
    if (blueEl) blueEl.textContent = `${blueAlive} / 2`;
    if (redEl) redEl.textContent = `${redAlive} / 2`;
    if (p1eEl) {
      p1eEl.textContent = e1.text;
      p1eEl.style.color = e1.dead ? '#fb7185' : e1.over ? '#fde047' : 'var(--gold-soft)';
      p1eEl.style.textShadow = e1.over ? '0 0 10px rgba(250,204,21,0.92)' : 'none';
    }
    if (p2eEl) {
      p2eEl.textContent = e2.text;
      p2eEl.style.color = e2.dead ? '#fb7185' : e2.over ? '#fde047' : '#fbcfe8';
      p2eEl.style.textShadow = e2.over ? '0 0 10px rgba(250,204,21,0.92)' : 'none';
    }
    if (critEl) critEl.textContent = String(cCnt);
    if (facEl) facEl.textContent = String(fCnt);
    if (turEl) turEl.textContent = String(tCnt);
    if (timeEl) timeEl.textContent = `${sec}s`;
    if (p2SeatEl) p2SeatEl.textContent = seatTxt;
    if (btnBombEl) btnBombEl.textContent = fmtCostBtn('💣', 'Bomb', 'A', 'bomb');
    if (btnPainterEl) btnPainterEl.textContent = fmtCostBtn('🎨', 'Painter', 'B', 'painter');
    if (btnFighterEl) btnFighterEl.textContent = fmtCostBtn('⚔️', 'Fighter', 'Y', 'fighter');
    if (btnEaterEl) btnEaterEl.textContent = fmtCostBtn('🦷', 'Eater', 'X', 'eater');
    if (btnFactoryEl) btnFactoryEl.textContent = fmtCostBtn('🏭', 'Factory', 'LB', 'factory');
    if (btnTurretEl) btnTurretEl.textContent = fmtCostBtn('🗼', 'Turret', 'LT', 'turret');
    if (btnWallEl) btnWallEl.textContent = fmtCostBtn('🧱', 'Wall', 'RT', 'wall');
    if (btnMineEl) btnMineEl.textContent = fmtCostBtn('🧨', 'Mine', 'RB', 'mine');
  }

  function finish() {
    if (finished) return;
    finished = true;
    cleanupArena2v2Part1();
    const blueAlive = bugs.filter((b) => b.team === 'blue' && b.alive).length;
    const redAlive = bugs.filter((b) => b.team === 'red' && b.alive).length;
    const blueEnergySum = bugs.filter((b) => b.team === 'blue' && b.alive).reduce((s, b) => s + b.energy, 0);
    const redEnergySum = bugs.filter((b) => b.team === 'red' && b.alive).reduce((s, b) => s + b.energy, 0);
    const won = blueAlive !== redAlive ? blueAlive > redAlive : blueEnergySum >= redEnergySum;
    const pct = Math.min(100, Math.max(44, Math.round((won ? 76 : 44) + blueKills * 10 - redKills * 5 + Math.min(12, score / 200))));
    if (won) {
      bbHype.onVictory();
      screenAuraFlash('gold');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 28);
    }
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? (redAlive === 0 ? `Blue Team eliminated BOTH rivals (${blueAlive} survivor${blueAlive === 1 ? '' : 's'} left)!` : `Blue Team won on survivors (${blueAlive} vs ${redAlive}) in Bug Bomber 2v2!`)
        : (blueAlive === 0 ? `Both Blue Bugs were eliminated (${redAlive} Evil survivor${redAlive === 1 ? '' : 's'} left)!` : `Evil Squad took the round (${redAlive} vs ${blueAlive} alive)!`),
      streak: blueKills,
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_bug_bomber',
    gameTitle: 'Bug Bomber 2v2',
    charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountBugBomber2v2(container, opts),
    onTeamBoost: () => {
      bugs.filter((b) => b.team === 'blue').forEach((b) => {
        if (!b.alive) return; // 1-life elimination: boost only living survivors!
        b.energy = Math.max(b.energy + 75, BASE_MAX_ENERGY);
      });
      addCallout('⚡ SURVIVORS OVERCHARGE BOOST!', W / 2, PLAY_H / 2, '#fef08a');
    }
  });

  document.getElementById('bb-btn-bomb')?.addEventListener('click', () => actBomb(bugs[0]));
  document.getElementById('bb-btn-painter')?.addEventListener('click', () => actLayEgg(bugs[0], 'painter'));
  document.getElementById('bb-btn-fighter')?.addEventListener('click', () => actLayEgg(bugs[0], 'fighter'));
  document.getElementById('bb-btn-eater')?.addEventListener('click', () => actLayEgg(bugs[0], 'eater'));
  document.getElementById('bb-btn-factory')?.addEventListener('click', () => actBuildFactory(bugs[0]));
  document.getElementById('bb-btn-turret')?.addEventListener('click', () => actBuildTurret(bugs[0]));
  document.getElementById('bb-btn-wall')?.addEventListener('click', () => actBuildWall(bugs[0]));
  document.getElementById('bb-btn-mine')?.addEventListener('click', () => actMine(bugs[0]));
  document.getElementById('bb-finish-now')?.addEventListener('click', finish);

  const onKeyDown = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'p') { e.preventDefault(); container.querySelector('[data-mg-qol-pause]')?.click(); return; }
    if (k === 'r') { e.preventDefault(); mountBugBomber2v2(container, opts); return; }
    keys[k] = true;
    keys[e.key] = true;
    if (e.code === 'Space') { e.preventDefault(); actBomb(bugs[0]); }
    else if (k === '1' || k === 'q') { e.preventDefault(); actLayEgg(bugs[0], 'painter'); }
    else if (k === '2' || k === 'e') { e.preventDefault(); actLayEgg(bugs[0], 'fighter'); }
    else if (k === '3' || k === 'c') { e.preventDefault(); actLayEgg(bugs[0], 'eater'); }
    else if (k === 'f') { e.preventDefault(); actBuildFactory(bugs[0]); }
    else if (k === 't') { e.preventDefault(); actBuildTurret(bugs[0]); }
    else if (k === 'v') { e.preventDefault(); actBuildWall(bugs[0]); }
    else if (e.key === 'Shift' || k === 'm') { e.preventDefault(); actMine(bugs[0]); }
    else if (e.code === 'Enter') { e.preventDefault(); p2HumanTs = performance.now(); actBomb(bugs[1]); }
    else if (e.key.startsWith('Arrow')) { p2HumanTs = performance.now(); }
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // EXACT XBOX TACTICAL BUG BOMBER CONTROLS:
  // [A] Bomb · [B] Painter Egg · [Y] Fighter Egg · [X] Wall-Eater Egg
  // [LB] Energy Generator · [LT] Defensive Turret · [RT] Build Wall · [RB] Proximity Landmine!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      const actor = slot === 1 ? bugs[1] : bugs[0];
      if (slot === 1) p2HumanTs = performance.now();
      if (btn === 'A') actBomb(actor);
      else if (btn === 'B') actLayEgg(actor, 'painter');
      else if (btn === 'Y') actLayEgg(actor, 'fighter');
      else if (btn === 'X') actLayEgg(actor, 'eater');
      else if (btn === 'LB') actBuildFactory(actor);
      else if (btn === 'LT') actBuildTurret(actor);
      else if (btn === 'RT') actBuildWall(actor);
      else if (btn === 'RB') actMine(actor);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: true }
  );
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    if (btn === 'A') actBomb(bugs[1]);
    else if (btn === 'B') actLayEgg(bugs[1], 'painter');
    else if (btn === 'Y') actLayEgg(bugs[1], 'fighter');
    else if (btn === 'X') actLayEgg(bugs[1], 'eater');
    else if (btn === 'LB') actBuildFactory(bugs[1]);
    else if (btn === 'LT') actBuildTurret(bugs[1]);
    else if (btn === 'RT') actBuildWall(bugs[1]);
    else if (btn === 'RB') actMine(bugs[1]);
  });

  function stepBugAi(bug, dt) {
    bug.aiCd -= dt;
    const dangerBomb = bombs.find((b) => {
      const p = cellCtr(b.r, b.c);
      return Math.abs(p.x - bug.x) < CELL * 1.75 && Math.abs(p.y - bug.y) < CELL * 1.75;
    });
    if (dangerBomb) {
      const bp = cellCtr(dangerBomb.r, dangerBomb.c);
      const dx = bug.x - bp.x || 1;
      const dy = bug.y - bp.y || 1;
      const d = Math.hypot(dx, dy) || 1;
      bug.aiDir = { x: dx / d, y: dy / d };
      return;
    }
    const dangerMine = mines.find((m) => m.team !== bug.team && Math.hypot(m.x - bug.x, m.y - bug.y) < CELL * 1.15);
    if (dangerMine && Math.random() < 0.78 * aiProf.skill) {
      const dx = bug.x - dangerMine.x || 1;
      const dy = bug.y - dangerMine.y || 1;
      const d = Math.hypot(dx, dy) || 1;
      bug.aiDir = { x: dx / d, y: dy / d };
      return;
    }
    if (bug.aiCd <= 0) {
      bug.aiCd = Math.max(0.32, aiProf.thinkInterval * (bug.team === 'blue' ? 0.92 : 1));
      const nearestPod = nectarPods.length
        ? nectarPods.slice().sort((a, b) => Math.hypot(a.x - bug.x, a.y - bug.y) - Math.hypot(b.x - bug.x, b.y - bug.y))[0]
        : null;
      const enemyFac = factories.find((f) => f.team !== bug.team && !f.chainExploding);
      const foes = bugs.filter((o) => o.team !== bug.team && o.alive);
      const tgt = (nearestPod && Math.hypot(nearestPod.x - bug.x, nearestPod.y - bug.y) < 260) ? nearestPod : (enemyFac || foes[0] || nearestPod);
      if (tgt) {
        const dx = tgt.x - bug.x;
        const dy = tgt.y - bug.y;
        const d = Math.hypot(dx, dy) || 1;
        bug.aiDir = { x: dx / d + (Math.random() - 0.5) * 0.55, y: dy / d + (Math.random() - 0.5) * 0.55 };

        // Uncapped Exponential Same-MMR AI: NO hard caps on generators, turrets, mines, or eggs!
        const safetyReserve = 40;
        const foeEggs = eggs.filter((eg) => eg.team !== bug.team).length;
        const bombCost = getLiveCost(bug, 'bomb');
        const facCost = getLiveCost(bug, 'factory');
        const turCost = getLiveCost(bug, 'turret');
        const wallCost = getLiveCost(bug, 'wall');
        const mineCost = getLiveCost(bug, 'mine');
        const nearOwnStruct =
          factories.some((f) => f.team === bug.team && Math.hypot(f.x - bug.x, f.y - bug.y) < CELL * 2.2) ||
          eggs.some((eg) => eg.team === bug.team && Math.hypot(eg.x - bug.x, eg.y - bug.y) < CELL * 2.0) ||
          bugs.some((al) => al.team === bug.team && al.id !== bug.id && al.alive && Math.hypot(al.x - bug.x, al.y - bug.y) < CELL * 2.0);
        if (d < CELL * 1.9 && !nearOwnStruct && bug.energy > bombCost + safetyReserve && Math.random() < aiProf.aggression) {
          actBomb(bug);
        } else if (d < CELL * 3.0 && bug.energy > mineCost + safetyReserve && Math.random() < 0.16 * aiProf.skill) {
          actMine(bug);
        } else if (bug.energy > facCost + safetyReserve && Math.random() < 0.24 * aiProf.skill) {
          actBuildFactory(bug);
        } else if (bug.energy > turCost + safetyReserve && Math.random() < 0.16 * aiProf.skill) {
          actBuildTurret(bug);
        } else if (Math.random() < 0.28 * aiProf.skill) {
          const pick = foeEggs > 0 && Math.random() < 0.55 ? 'painter' : Math.random() < 0.52 ? 'fighter' : 'eater';
          if (bug.energy > getLiveCost(bug, pick) + safetyReserve) actLayEgg(bug, pick);
        } else if (d < CELL * 2.5 && bug.energy > wallCost + safetyReserve && Math.random() < 0.12 * aiProf.skill) {
          actBuildWall(bug);
        }
      }
    }
  }

  // Independent "Mind of Their Own" Creature Personality State Machine!
  function stepCreatureMind(cr, dt) {
    cr.atkCd = Math.max(0, cr.atkCd - dt);
    cr.chewCd = Math.max(0, cr.chewCd - dt);
    cr.moodT -= dt;

    // Reflex: step away from ticking bombs nearby
    const nearBomb = bombs.find((b) => {
      const bp = cellCtr(b.r, b.c);
      return Math.hypot(bp.x - cr.x, bp.y - cr.y) < CELL * 1.45;
    });
    if (nearBomb) {
      const bp = cellCtr(nearBomb.r, nearBomb.c);
      const dx = cr.x - bp.x || 1;
      const dy = cr.y - bp.y || 1;
      const d = Math.hypot(dx, dy) || 1;
      cr.dirX = dx / d;
      cr.dirY = dy / d;
      moveEntitySafe(cr, cr.dirX * cr.spd * 1.15 * dt, cr.dirY * cr.spd * 1.15 * dt, 11, cr.kind === 'eater');
      return;
    }

    // Re-pick personality mood every 1.4–2.9s so creatures wander curiously & don't blindly beeline!
    if (cr.moodT <= 0) {
      cr.moodT = 1.4 + Math.random() * 1.6;
      const roll = Math.random();
      if (roll < 0.34) {
        cr.mood = 'wander';
        const ang = Math.random() * Math.PI * 2;
        cr.dirX = Math.cos(ang);
        cr.dirY = Math.sin(ang);
      } else if (roll < 0.48) {
        cr.mood = 'guard';
      } else {
        cr.mood = 'objective';
      }
    }

    let tx = null;
    let ty = null;

    if (cr.mood === 'guard') {
      const anchor = factories.find((f) => f.team === cr.team) || eggs.find((e) => e.team === cr.team) || bugs.find((b) => b.team === cr.team && b.alive);
      if (anchor) {
        tx = anchor.x + Math.cos(animT * 1.6 + cr.bob) * 44;
        ty = anchor.y + Math.sin(animT * 1.6 + cr.bob) * 44;
      }
    } else if (cr.mood === 'objective') {
      if (cr.kind === 'painter') {
        // Painter loves hunting UNHATCHED ENEMY EGGS to paint & steal them!
        const foeEgg = eggs
          .filter((e) => e.team !== cr.team)
          .sort((a, b) => Math.hypot(a.x - cr.x, a.y - cr.y) - Math.hypot(b.x - cr.x, b.y - cr.y))[0];
        if (foeEgg) { tx = foeEgg.x; ty = foeEgg.y; }
        else {
          const foeBug = bugs.find((b) => b.team !== cr.team && b.alive);
          if (foeBug) { tx = foeBug.x; ty = foeBug.y; }
        }
      } else if (cr.kind === 'eater') {
        // Wall-Eater sniffs out nearby soft walls (2) to tunnel through, OR enemy factories!
        let bestWall = null;
        let bestD = 9999;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (grid[r][c] === 2) {
              const p = cellCtr(r, c);
              const d = Math.hypot(p.x - cr.x, p.y - cr.y);
              if (d < bestD) { bestD = d; bestWall = p; }
            }
          }
        }
        const foeFac = factories.find((f) => f.team !== cr.team);
        if (bestWall && (bestD < 210 || !foeFac)) { tx = bestWall.x; ty = bestWall.y; }
        else if (foeFac) { tx = foeFac.x; ty = foeFac.y; }
        else {
          const foeBug = bugs.find((b) => b.team !== cr.team && b.alive);
          if (foeBug) { tx = foeBug.x; ty = foeBug.y; }
        }
      } else {
        // Fighter: strong brawler hunting enemy bugs, enemy factories, turrets, or enemy fighters!
        const targets = [
          ...factories.filter((f) => f.team !== cr.team),
          ...turrets.filter((t) => t.team !== cr.team),
          ...bugs.filter((b) => b.team !== cr.team && b.alive),
          ...critters.filter((c) => c.team !== cr.team && c.hp > 0)
        ];
        targets.sort((a, b) => Math.hypot(a.x - cr.x, a.y - cr.y) - Math.hypot(b.x - cr.x, b.y - cr.y));
        if (targets[0]) { tx = targets[0].x; ty = targets[0].y; }
      }
    }

    if (tx !== null && ty !== null) {
      const dx = tx - cr.x;
      const dy = ty - cr.y;
      const d = Math.hypot(dx, dy) || 1;
      // Add organic playful wobble so movement feels alive
      cr.dirX = dx / d + Math.sin(animT * 3.5 + cr.bob) * 0.22;
      cr.dirY = dy / d + Math.cos(animT * 3.2 + cr.bob) * 0.22;
    }

    const dLen = Math.hypot(cr.dirX, cr.dirY) || 1;
    const mx = (cr.dirX / dLen) * cr.spd * dt;
    const my = (cr.dirY / dLen) * cr.spd * dt;
    const moved = moveEntitySafe(cr, mx, my, 11, cr.kind === 'eater');
    if (!moved) {
      // Bounce smoothly into an open corridor direction if hitting a wall!
      const alt = Math.atan2(cr.dirY, cr.dirX) + (Math.random() < 0.5 ? 1.57 : -1.57);
      cr.dirX = Math.cos(alt);
      cr.dirY = Math.sin(alt);
    }

    // Wall-Eater chews right through soft walls & heals from chomping!
    if (cr.kind === 'eater' && cr.chewCd <= 0) {
      const { r, c } = posToCell(cr.x, cr.y);
      if (grid[r][c] === 2) {
        grid[r][c] = 0;
        wallOwners.delete(`${r},${c}`);
        cr.chewCd = 0.36;
        cr.hp = Math.min(cr.maxHp, cr.hp + 12);
        const p = cellCtr(r, c);
        addSparks(p.x, p.y, '#86efac', 12);
        addCallout('🦷 NOM!', p.x, p.y - 16, '#bbf7d0');
        audio.playArcadeFoley('vase_smash');
        if (Math.random() < 0.5) nectarPods.push({ x: p.x, y: p.y, val: 20, bob: animT });
        if (cr.team === 'blue') score += 25;
      }
    }

    // Painter paints unhatched enemy eggs to STEAL THEM for your team!
    if (cr.kind === 'painter' && cr.atkCd <= 0) {
      const foeEgg = eggs.find((eg) => eg.team !== cr.team && Math.hypot(eg.x - cr.x, eg.y - cr.y) < 30);
      if (foeEgg) {
        foeEgg.team = cr.team;
        foeEgg.ownerId = cr.ownerId || (cr.team === 'blue' ? 'p1' : 'e1');
        foeEgg.hatchT = Math.max(1.2, foeEgg.hatchT - 1.5);
        cr.atkCd = 0.75;
        bbRings.push({ x: foeEgg.x, y: foeEgg.y, r: 8, maxR: 60, col: '#38bdf8', life: 0.95 });
        addSparks(foeEgg.x, foeEgg.y, cr.team === 'blue' ? '#38bdf8' : '#e879f9', 16);
        addCallout('🎨 EGG STOLEN!', foeEgg.x, foeEgg.y - 24, '#bae6fd');
        audio.playArcadeFoley('jewel_match', 3);
        if (cr.team === 'blue') score += 80;
      }
    }

    // Combat interactions with enemy bugs, factories, turrets, and rival critters!
    if (cr.atkCd <= 0) {
      const foeBug = bugs.find((b) => b.team !== cr.team && b.alive && Math.hypot(b.x - cr.x, b.y - cr.y) < (cr.kind === 'fighter' ? 30 : 27));
      if (foeBug) {
        cr.atkCd = cr.kind === 'fighter' ? 0.85 : cr.kind === 'eater' ? 1.05 : 1.15;
        damageBug(foeBug, cr.dmg, cr.team);
        if (cr.kind === 'painter') { foeBug.slowT = 2.8; addCallout('🎨 SLOWED!', foeBug.x, foeBug.y - 34, '#bae6fd'); }
        bbBursts.push({ x: foeBug.x, y: foeBug.y, p: 0, col: cr.team === 'blue' ? '#fef08a' : '#fb7185' });
        audio.playArcadeFoley('melee_hit', cr.kind === 'fighter' ? 3 : 2);
        return;
      }
      const foeFac = factories.find((f) => f.team !== cr.team && !f.chainExploding && Math.hypot(f.x - cr.x, f.y - cr.y) < 42);
      if (foeFac) {
        cr.atkCd = cr.kind === 'fighter' ? 0.82 : 0.95;
        foeFac.hp -= cr.dmg;
        if (foeFac.hp <= 0 && !foeFac.chainExploding) {
          foeFac.chainExploding = true;
          foeFac.chainT = 0.04;
          foeFac.chainTeam = cr.team;
          foeFac.chainOwnerId = cr.ownerId || '';
        }
        addSparks(foeFac.x, foeFac.y, '#fb7185', 10);
        audio.playArcadeFoley('melee_hit', 2);
        return;
      }
      const foeTur = turrets.find((t) => t.team !== cr.team && !t.chainExploding && Math.hypot(t.x - cr.x, t.y - cr.y) < 42);
      if (foeTur) {
        cr.atkCd = cr.kind === 'fighter' ? 0.82 : 0.95;
        foeTur.hp -= cr.dmg;
        if (foeTur.hp <= 0 && !foeTur.chainExploding) {
          foeTur.chainExploding = true;
          foeTur.chainT = 0.04;
          foeTur.chainTeam = cr.team;
          foeTur.chainOwnerId = cr.ownerId || '';
        }
        addSparks(foeTur.x, foeTur.y, '#fb7185', 10);
        audio.playArcadeFoley('melee_hit', 2);
        return;
      }
      const foeCr = critters.find((o) => o.team !== cr.team && o.hp > 0 && Math.hypot(o.x - cr.x, o.y - cr.y) < 26);
      if (foeCr) {
        cr.atkCd = cr.kind === 'fighter' ? 0.85 : 0.95;
        foeCr.hp -= cr.dmg;
        addSparks(foeCr.x, foeCr.y, '#fef08a', 9);
        audio.playArcadeFoley('melee_hit', cr.kind === 'fighter' ? 3 : 1);
      }
    }
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupArena2v2Part1(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;
    if (bbRings.length > 28) bbRings.splice(0, bbRings.length - 28);
    if (callouts.length > 16) callouts.splice(0, callouts.length - 16);

    if (!paused) {
      timeLeft -= dt;
      if (timeLeft <= 0) { finish(); return; }

      const pad0 = gamepad.getLivePad(0);
      const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
      if (p2Ctrl.isHuman) p2HumanTs = performance.now();

      // Update Energy Generators: SOLID obstacles that auto-send homing orbs AND CHAIN-EXPLODE when blown up!
      for (let fi = factories.length - 1; fi >= 0; fi--) {
        const fac = factories[fi];
        if (fac.chainExploding || fac.hp <= 0) {
          if (fac.chainExploding && fac.chainT > 0) {
            fac.chainT -= dt;
            continue;
          }
          factories.splice(fi, 1);
          triggerExplosion({
            r: fac.r,
            c: fac.c,
            team: fac.chainTeam || (fac.team === 'blue' ? 'red' : 'blue'),
            ownerId: fac.chainOwnerId || '',
            range: 1,
            dmgBug: 36,
            selfDmg: 22,
            dmgUnit: 46,
            label: '💥 GEN CHAIN BOOM!',
            chainCol: '#4ade80'
          });
          continue;
        }
        fac.pulseT = Math.max(0, (fac.pulseT || 0) - dt);
        fac.genT -= dt;
        if (fac.genT <= 0) {
          const targetBug = bugs.find((b) => b.id === fac.ownerId && b.alive) || bugs.find((b) => b.team === fac.team && b.alive);
          if (!targetBug) {
            fac.genT = 0.4;
            continue;
          }
          fac.genT = fac.genInterval || FACTORY_GEN_INTERVAL;
          fac.pulseT = 0.45;
          if (genOrbs.length < 48) {
            genOrbs.push({
              sx: fac.x,
              sy: fac.y,
              x: fac.x,
              y: fac.y,
              val: FACTORY_GEN_ENERGY,
              team: fac.team,
              targetId: targetBug.id,
              t: 0,
              dur: 0.46,
              arcH: 18 + Math.random() * 14,
              col: fac.team === 'blue' ? '#86efac' : '#fda4af'
            });
          } else {
            targetBug.energy += FACTORY_GEN_ENERGY;
          }
          addSparks(fac.x, fac.y, '#fef08a', 5);
        }
      }

      // Animate & Auto-Collect Homing Generator Energy Orbs straight into their owner (Uncapped Overcharge!)
      for (let gi = genOrbs.length - 1; gi >= 0; gi--) {
        const orb = genOrbs[gi];
        let tgt = bugs.find((b) => b.id === orb.targetId && b.alive);
        if (!tgt) {
          tgt = bugs.find((b) => b.team === orb.team && b.alive);
          if (tgt) orb.targetId = tgt.id;
        }
        if (!tgt) {
          // Both team bugs died mid-flight -> leave as a wild nectar pod where it was
          nectarPods.push({ x: orb.x, y: orb.y, val: orb.val, bob: animT });
          genOrbs.splice(gi, 1);
          continue;
        }
        orb.t = Math.min(1, orb.t + dt / orb.dur);
        const ease = 1 - Math.pow(1 - orb.t, 2.2);
        orb.x = orb.sx + (tgt.x - orb.sx) * ease;
        orb.y = orb.sy + (tgt.y - orb.sy) * ease - Math.sin(orb.t * Math.PI) * orb.arcH;
        if (orb.t >= 1) {
          tgt.energy += orb.val;
          const isOver = tgt.energy > BASE_MAX_ENERGY;
          addSparks(tgt.x, tgt.y, isOver ? '#facc15' : '#86efac', isOver ? 8 : 5);
          if (tgt.team === 'blue' || callouts.length < 10) {
            addCallout(
              isOver ? `+${orb.val}⚡✨` : `+${orb.val}⚡`,
              tgt.x + (Math.random() - 0.5) * 18,
              tgt.y - 22,
              isOver ? '#fde047' : '#86efac'
            );
          }
          if (tgt.id === 'p1' && ts - lastGenSoundTs > 380) {
            lastGenSoundTs = ts;
            audio.playArcadeFoley('jewel_match', isOver ? 3 : 1);
          }
          genOrbs.splice(gi, 1);
        }
      }

      // Update Static Defensive Turrets: SOLID obstacles that CANNOT shoot through walls & CHAIN-EXPLODE when blown up!
      for (let ti = turrets.length - 1; ti >= 0; ti--) {
        const tur = turrets[ti];
        if (tur.chainExploding || tur.hp <= 0) {
          if (tur.chainExploding && tur.chainT > 0) {
            tur.chainT -= dt;
            continue;
          }
          turrets.splice(ti, 1);
          triggerExplosion({
            r: tur.r,
            c: tur.c,
            team: tur.chainTeam || (tur.team === 'blue' ? 'red' : 'blue'),
            ownerId: tur.chainOwnerId || '',
            range: 1,
            dmgBug: 36,
            selfDmg: 22,
            dmgUnit: 46,
            label: '💥 TURRET CHAIN BOOM!',
            chainCol: '#38bdf8'
          });
          continue;
        }
        tur.fireCd = Math.max(0, tur.fireCd - dt);
        const foePool = [
          ...bugs.filter((b) => b.team !== tur.team && b.alive),
          ...critters.filter((c) => c.team !== tur.team && c.hp > 0),
          ...eggs.filter((e) => e.team !== tur.team)
        ];
        const visibleFoe = foePool
          .filter((t) => Math.hypot(t.x - tur.x, t.y - tur.y) < 260 && hasLineOfSight(tur.x, tur.y, t.x, t.y))
          .sort((a, b) => Math.hypot(a.x - tur.x, a.y - tur.y) - Math.hypot(b.x - tur.x, b.y - tur.y))[0];
        if (visibleFoe) {
          tur.ang = Math.atan2(visibleFoe.y - tur.y, visibleFoe.x - tur.x);
          if (tur.fireCd <= 0) {
            tur.fireCd = 0.92;
            turretShots.push({
              x: tur.x + Math.cos(tur.ang) * 22,
              y: tur.y + Math.sin(tur.ang) * 22,
              vx: Math.cos(tur.ang) * 340,
              vy: Math.sin(tur.ang) * 340,
              srcR: tur.r,
              srcC: tur.c,
              team: tur.team,
              col: tur.team === 'blue' ? '#38bdf8' : '#fb7185',
              life: 1.4
            });
            audio.playArcadeFoley('laser_fire');
          }
        }
      }

      // Update Turret Bolts (stopped immediately by ANY wall! FULL FRIENDLY FIRE if any ally/egg/structure is in line of fire!)
      for (let si = turretShots.length - 1; si >= 0; si--) {
        const sh = turretShots[si];
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.life -= dt;
        const { r, c } = posToCell(sh.x, sh.y);
        if (sh.life <= 0 || sh.x < 0 || sh.x > W || sh.y < 0 || sh.y > PLAY_H || grid[r][c] !== 0) {
          if (sh.x > 0 && sh.x < W && sh.y > 0 && sh.y < PLAY_H && grid[r][c] !== 0) addSparks(sh.x, sh.y, sh.col, 4);
          turretShots.splice(si, 1);
          continue;
        }
        const hitBug = bugs.find((b) => b.alive && Math.hypot(b.x - sh.x, b.y - sh.y) < 20);
        if (hitBug) {
          damageBug(hitBug, 13, sh.team);
          turretShots.splice(si, 1);
          continue;
        }
        const hitCr = critters.find((cr) => cr.hp > 0 && Math.hypot(cr.x - sh.x, cr.y - sh.y) < 18);
        if (hitCr) {
          hitCr.hp -= 18;
          addSparks(sh.x, sh.y, sh.col, 6);
          turretShots.splice(si, 1);
          continue;
        }
        const hitEgg = eggs.find((eg) => !eg.chainExploding && Math.hypot(eg.x - sh.x, eg.y - sh.y) < 18);
        if (hitEgg) {
          hitEgg.hp -= 18;
          addSparks(sh.x, sh.y, sh.col, 6);
          turretShots.splice(si, 1);
          continue;
        }
        const hitFac = factories.find((f) => !f.chainExploding && (f.r !== sh.srcR || f.c !== sh.srcC) && Math.hypot(f.x - sh.x, f.y - sh.y) < 19);
        if (hitFac) {
          hitFac.hp -= 16;
          addSparks(sh.x, sh.y, sh.col, 6);
          turretShots.splice(si, 1);
          continue;
        }
        const hitTur = turrets.find((t) => !t.chainExploding && (t.r !== sh.srcR || t.c !== sh.srcC) && Math.hypot(t.x - sh.x, t.y - sh.y) < 19);
        if (hitTur) {
          hitTur.hp -= 16;
          addSparks(sh.x, sh.y, sh.col, 6);
          turretShots.splice(si, 1);
        }
      }

      // Tick Individual Bug Energy/HP Regen (1-LIFE ELIMINATION — dead bugs stay dead for this match!)
      bugs.forEach((b, idx) => {
        if (!b.alive) return;
        // Natural passive regen ONLY ticks while under BASE_MAX_ENERGY (150), NEVER clamping overcharged energy down!
        if (b.energy < BASE_MAX_ENERGY) {
          b.energy = Math.min(BASE_MAX_ENERGY, b.energy + dt * 6.0);
        }
        if (idx === 0 && b.energy >= 245) {
          bbHype.coach('coach_bomber_hoarding_energy', { cooldownMs: 32000 });
        } else if (idx === 0 && b.energy >= 195) {
          bbHype.tactical('bomber_energy_high', { cooldownMs: 30000 });
        }
        b.invulnT = Math.max(0, b.invulnT - dt);
        b.slowT = Math.max(0, b.slowT - dt);
        b.bombCd = Math.max(0, b.bombCd - dt);
        b.eggCd = Math.max(0, b.eggCd - dt);
        b.buildCd = Math.max(0, b.buildCd - dt);
        b.mineCd = Math.max(0, b.mineCd - dt);

        let ix = 0; let iy = 0;
        if (idx === 0) {
          ix = pad0.lx || ((keys['d'] || (!coop && keys['ArrowRight']) ? 1 : 0) - (keys['a'] || (!coop && keys['ArrowLeft']) ? 1 : 0));
          iy = pad0.ly || ((keys['s'] || (!coop && keys['ArrowDown']) ? 1 : 0) - (keys['w'] || (!coop && keys['ArrowUp']) ? 1 : 0));
        } else if (idx === 1 && p2Ctrl.isHuman) {
          ix = p2Ctrl.lx; iy = p2Ctrl.ly;
        } else {
          stepBugAi(b, dt);
          ix = b.aiDir.x * (b.team === 'red' ? aiProf.speedMult : 0.95);
          iy = b.aiDir.y * (b.team === 'red' ? aiProf.speedMult : 0.95);
        }

        const spd = b.slowT > 0 ? 115 : 215;
        b.vx = ix * spd;
        b.vy = iy * spd;
        if (Math.hypot(ix, iy) > 0.12) { b.facingX = ix; b.facingY = iy; }
        const moved = moveEntitySafe(b, b.vx * dt, b.vy * dt, 16, false);
        if (!moved && idx !== 0 && !(idx === 1 && p2Ctrl.isHuman)) {
          // Help AI steer around solid bombs/turrets/generators smoothly
          const turn = Math.atan2(b.aiDir.y, b.aiDir.x) + (Math.random() < 0.5 ? 1.45 : -1.45);
          b.aiDir = { x: Math.cos(turn), y: Math.sin(turn) };
        }

        // Pick up Nectar Energy Pods -> UNCAPPED OVERCHARGE into this bug's individual Energy/HP!
        for (let ni = nectarPods.length - 1; ni >= 0; ni--) {
          const pod = nectarPods[ni];
          if (Math.hypot(b.x - pod.x, b.y - pod.y) < 26) {
            b.energy += pod.val;
            const isOver = b.energy > BASE_MAX_ENERGY;
            addCallout(
              isOver ? `+${pod.val} ⚡ OVERCHARGE!` : `+${pod.val} ⚡`,
              pod.x,
              pod.y - 16,
              isOver ? '#fde047' : '#fef08a'
            );
            addSparks(pod.x, pod.y, isOver ? '#facc15' : '#fef08a', isOver ? 14 : 8);
            nectarPods.splice(ni, 1);
            audio.playArcadeFoley('jewel_match', isOver ? 3 : 2);
          }
        }
      });

      // Update Proximity Mines: explode IMMEDIATELY when an enemy bug or critter walks over them, or in chain blasts!
      for (let mi = mines.length - 1; mi >= 0; mi--) {
        const mn = mines[mi];
        if (mn.chainT > 0) {
          mn.chainT -= dt;
          if (mn.chainT <= 0) {
            mines.splice(mi, 1);
            triggerExplosion({
              r: mn.r,
              c: mn.c,
              team: mn.chainTeam || mn.team,
              ownerId: mn.chainOwnerId || mn.ownerId,
              range: 1,
              dmgBug: 42,
              selfDmg: 20,
              dmgUnit: 52,
              label: '💥 MINE CHAIN BOOM!',
              chainCol: '#fb923c'
            });
          }
          continue;
        }
        mn.armT = Math.max(0, mn.armT - dt);
        if (!mn.placerLeft) {
          const placer = bugs.find((b) => b.id === mn.ownerId);
          if (!placer || !placer.alive || Math.hypot(placer.x - mn.x, placer.y - mn.y) > CELL * 0.62) {
            mn.placerLeft = true;
          }
        }
        const armed = mn.armT <= 0;
        if (armed) {
          // Mines ONLY trigger on walkover for ENEMY bugs or ENEMY critters (allies can walk over them safely;
          // blasts still chain-detonate ANY mine and still have full friendly fire once detonated!).
          const steppedBug = bugs.find(
            (b) => b.alive && b.team !== mn.team && Math.hypot(b.x - mn.x, b.y - mn.y) < CELL * 0.46
          );
          const steppedCr = !steppedBug && critters.find((cr) => cr.hp > 0 && cr.team !== mn.team && Math.hypot(cr.x - mn.x, cr.y - mn.y) < CELL * 0.44);
          if (steppedBug || steppedCr) {
            mines.splice(mi, 1);
            triggerExplosion({
              r: mn.r,
              c: mn.c,
              team: mn.team,
              ownerId: mn.ownerId,
              range: mn.range || 2,
              dmgBug: 42,
              selfDmg: 42,
              dmgUnit: 52,
              label: '🧨 MINE BOOM!!',
              chainCol: '#fb923c'
            });
          }
        }
      }

      // Update Bombs & Blasts
      for (let i = bombs.length - 1; i >= 0; i--) {
        bombs[i].fuse -= dt;
        if (bombs[i].fuse <= 0) detonateBomb(bombs.splice(i, 1)[0]);
      }
      blasts = blasts.filter((bl) => { bl.life -= dt; return bl.life > 0; });

      // Hatch Slow-Growing Strong Eggs (Blowing up ANY egg triggers an EGG CHAIN-EXPLOSION!)
      for (let i = eggs.length - 1; i >= 0; i--) {
        const eg = eggs[i];
        if (eg.chainExploding || eg.hp <= 0) {
          if (eg.chainExploding && eg.chainT > 0) {
            eg.chainT -= dt;
            continue;
          }
          eggs.splice(i, 1);
          if (eg.chainExploding) {
            const egCell = posToCell(eg.x, eg.y);
            triggerExplosion({
              r: egCell.r,
              c: egCell.c,
              team: eg.chainTeam || (eg.team === 'blue' ? 'red' : 'blue'),
              ownerId: eg.chainOwnerId || '',
              range: 1,
              dmgBug: 36,
              selfDmg: 36,
              dmgUnit: 46,
              label: '🥚💥 EGG CHAIN BOOM!',
              chainCol: '#fde047'
            });
          } else {
            addSparks(eg.x, eg.y, '#fda4af', 10);
            addCallout('🍳 CRACKED!', eg.x, eg.y - 18, '#fda4af');
          }
          continue;
        }
        eg.hatchT -= dt;
        if (eg.hatchT <= 0) {
          eggs.splice(i, 1);
          const spec = EGG_SPEC[eg.kind] || EGG_SPEC.fighter;
          const ang = Math.random() * Math.PI * 2;
          critters.push({
            x: eg.x,
            y: eg.y,
            team: eg.team,
            ownerId: eg.ownerId,
            kind: eg.kind,
            hp: spec.hp,
            maxHp: spec.hp,
            dmg: spec.dmg,
            spd: spec.spd,
            life: spec.life || 55,
            atkCd: 0.3,
            chewCd: 0.15,
            mood: 'objective',
            moodT: 1.5 + Math.random() * 1.4,
            dirX: Math.cos(ang),
            dirY: Math.sin(ang),
            bob: Math.random() * 6
          });
          const bigHatch = eg.kind === 'fighter';
          bbRings.push({ x: eg.x, y: eg.y, r: 8, maxR: bigHatch ? 84 : 62, col: eg.team === 'blue' ? spec.blueCol : spec.redCol, life: 1.0 });
          addSparks(eg.x, eg.y, eg.team === 'blue' ? spec.blueCol : spec.redCol, bigHatch ? 22 : 16);
          addCallout(bigHatch ? '⚔️ TITAN FIGHTER!!' : `${spec.icon} ${spec.label}!`, eg.x, eg.y - 24, '#fef08a');
          audio.playArcadeFoley(bigHatch ? 'boss_smash' : 'egg_hatch');
          if (bigHatch) screenPunch();
        }
      }

      // Update Hatched Creatures with Independent Personalities!
      for (let i = critters.length - 1; i >= 0; i--) {
        const cr = critters[i];
        cr.life -= dt;
        if (cr.hp <= 0 || cr.life <= 0) {
          addSparks(cr.x, cr.y, '#fde68a', 8);
          critters.splice(i, 1);
          continue;
        }
        stepCreatureMind(cr, dt);
      }

      // Bloom fresh Nectar Pods periodically
      if (nectarPods.length < 5 && Math.random() < dt * 0.55) {
        const rr = Math.floor(Math.random() * ROWS);
        const cc = Math.floor(Math.random() * COLS);
        if (grid[rr][cc] === 0) nectarPods.push({ ...cellCtr(rr, cc), val: 24, bob: animT });
      }
      updateHud();
    }

    // --- RENDER BUG BOMBER GARDEN ARENA ---
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * CELL;
        const y = r * CELL;
        ctx.fillStyle = (r + c) % 2 === 0 ? '#276b41' : '#1f5935';
        ctx.fillRect(x, y, CELL, CELL);
        if (grid[r][c] === 1) {
          const sg = ctx.createLinearGradient(x, y, x, y + CELL);
          sg.addColorStop(0, '#64748b'); sg.addColorStop(1, '#334155');
          ctx.fillStyle = sg; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(x + 4, y + 4, CELL - 8, CELL - 8, 10); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#4ade80';
          ctx.beginPath(); ctx.ellipse(x + 16, y + 12, 8, 4, -0.3, 0, Math.PI * 2); ctx.fill();
        } else if (grid[r][c] === 2) {
          const cg = ctx.createLinearGradient(x, y, x, y + CELL);
          cg.addColorStop(0, '#f59e0b'); cg.addColorStop(1, '#92400e');
          ctx.fillStyle = cg; ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.roundRect(x + 5, y + 5, CELL - 10, CELL - 10, 9); ctx.fill(); ctx.stroke();
          drawCuteHeart(ctx, x + CELL / 2, y + CELL / 2, 7, '#fde68a', null, false);
        }
      }
    }

    // Energy Generators (walkable, fragile glowing generators with charge ring & auto-pickup orb pulse!)
    factories.forEach((f) => {
      const chargePct = Math.max(0, Math.min(1, 1 - f.genT / (f.genInterval || FACTORY_GEN_INTERVAL)));
      const pulse = (f.pulseT || 0) > 0 ? 1 + (f.pulseT / 0.45) * 0.25 : 1;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.fillStyle = f.team === 'blue' ? 'rgba(52, 211, 153, 0.25)' : 'rgba(244, 63, 94, 0.25)';
      ctx.beginPath(); ctx.arc(0, 0, (22 + Math.sin(animT * 5) * 2) * pulse, 0, Math.PI * 2); ctx.fill();
      // Live generation progress ring
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = f.team === 'blue' ? '#fde047' : '#fda4af'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 20, -Math.PI / 2, -Math.PI / 2 + chargePct * Math.PI * 2); ctx.stroke();
      ctx.fillStyle = f.team === 'blue' ? '#10b981' : '#be123c';
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-13, -13, 26, 26, 8); ctx.fill(); ctx.stroke();
      drawSparkleStar(ctx, 0, 0, 8 * pulse, '#fef08a', animT * 4);
      // Tiny fragile HP bar
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(-15, 16, 30, 4);
      ctx.fillStyle = '#86efac'; ctx.fillRect(-14, 17, 28 * Math.max(0, f.hp / f.maxHp), 2);
      ctx.restore();
    });

    // Homing Auto-Pickup Energy Orbs flying straight from Generators into their owner!
    genOrbs.forEach((orb) => {
      ctx.save();
      ctx.strokeStyle = orb.team === 'blue' ? 'rgba(253, 224, 71, 0.45)' : 'rgba(251, 113, 133, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(orb.sx, orb.sy);
      ctx.lineTo(orb.x, orb.y);
      ctx.stroke();
      ctx.fillStyle = orb.team === 'blue' ? 'rgba(250, 204, 21, 0.35)' : 'rgba(251, 113, 133, 0.35)';
      ctx.beginPath(); ctx.arc(orb.x, orb.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(orb.x, orb.y, 6.5, 0, Math.PI * 2); ctx.fill();
      drawSparkleStar(ctx, orb.x, orb.y, 5.5, '#ffffff', animT * 12);
      ctx.restore();
    });

    // Proximity Landmines (walkable pressure plates that blow up when an enemy steps over them!)
    mines.forEach((mn) => {
      const armed = mn.armT <= 0 || mn.placerLeft;
      const blink = 0.55 + Math.sin(animT * (mn.chainT > 0 ? 34 : 10)) * 0.45;
      ctx.save();
      ctx.translate(mn.x, mn.y);
      ctx.fillStyle = mn.team === 'blue' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(244, 63, 94, 0.22)';
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = mn.team === 'blue' ? '#1e293b' : '#3f1022';
      ctx.strokeStyle = mn.team === 'blue' ? '#38bdf8' : '#fb7185';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Little spiky pressure pins
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.6;
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 10, Math.sin(ang) * 10);
        ctx.lineTo(Math.cos(ang) * 14, Math.sin(ang) * 14);
        ctx.moveTo(-Math.cos(ang) * 10, -Math.sin(ang) * 10);
        ctx.lineTo(-Math.cos(ang) * 14, -Math.sin(ang) * 14);
        ctx.stroke();
      }
      // Armed pulsing center LED
      ctx.fillStyle = armed ? (mn.team === 'blue' ? `rgba(253, 224, 71, ${blink})` : `rgba(251, 113, 133, ${blink})`) : '#94a3b8';
      ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Solid Defensive Turrets (impassable armored star-cannons — chain-explode when blown up!)
    turrets.forEach((t) => {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.fillStyle = t.team === 'blue' ? '#0f294a' : '#4a0f24';
      ctx.strokeStyle = t.chainExploding ? '#fde047' : t.team === 'blue' ? '#38bdf8' : '#fb7185';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.rotate(t.ang);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.roundRect(0, -4.5, 19, 9, 3); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(t.x - 14, t.y + 18, 28, 4);
      ctx.fillStyle = t.team === 'blue' ? '#38bdf8' : '#fb7185'; ctx.fillRect(t.x - 13, t.y + 19, 26 * Math.max(0, t.hp / t.maxHp), 2);
    });

    // Nectar Pods (60fps lightweight glow — zero shadowBlur lag!)
    nectarPods.forEach((pod) => {
      const py = pod.y + Math.sin(animT * 5 + pod.bob) * 3.5;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.beginPath(); ctx.arc(pod.x, py, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(pod.x, py, 9.5, 0, Math.PI * 2); ctx.fill();
      drawSparkleStar(ctx, pod.x, py, 7.5, '#ffffff', animT * 3);
    });

    // Slow-Hatching Speckled Eggs (with Radial Hatch Progress Ring, Team Color & Live Countdown!)
    eggs.forEach((eg) => {
      const spec = EGG_SPEC[eg.kind] || EGG_SPEC.fighter;
      const pct = 1 - Math.max(0, eg.hatchT / eg.maxHatchT);
      const wob = Math.sin(animT * (8 + pct * 28)) * (0.06 + pct * 0.18);
      const col = eg.team === 'blue' ? spec.blueCol : spec.redCol;
      const eggScale = eg.kind === 'fighter' ? 1.15 : eg.kind === 'eater' ? 1.06 : 0.96;
      ctx.save();
      ctx.translate(eg.x, eg.y);
      // Hatching radial ring
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, 19 * eggScale, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, 19 * eggScale, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2); ctx.stroke();
      ctx.save();
      ctx.rotate(wob);
      ctx.fillStyle = col; ctx.strokeStyle = eg.team === 'blue' ? '#ffffff' : '#4c0519'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 11 * eggScale, 14 * eggScale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = `${Math.round(12 * eggScale)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(spec.icon, 0, 1);
      ctx.restore();
      // Crisp countdown badge below egg so both teams feel the Painter egg-stealing tension!
      ctx.fillStyle = 'rgba(8, 12, 22, 0.84)';
      ctx.beginPath(); ctx.roundRect(-15, 15, 30, 13, 6); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.ceil(eg.hatchT)}s`, 0, 21.8);
      ctx.restore();
    });

    // Ticking Bombs
    bombs.forEach((b) => {
      const p = cellCtr(b.r, b.c);
      const sc = 1 + Math.sin(animT * 18) * 0.12;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.scale(sc, sc);
      ctx.fillStyle = b.team === 'blue' ? '#1e293b' : '#4c0519';
      ctx.strokeStyle = b.team === 'blue' ? '#fde047' : '#fb7185'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 2, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawSparkleStar(ctx, 8, -14, 7, '#fef08a', animT * 9);
      ctx.restore();
    });

    // Blasts & Turret Bolts (zero shadowBlur overhead)
    blasts.forEach((bl) => {
      const p = cellCtr(bl.r, bl.c);
      ctx.save();
      ctx.globalAlpha = Math.min(1, bl.life * 2);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.45)';
      ctx.beginPath(); ctx.roundRect(p.x - CELL * 0.48, p.y - CELL * 0.48, CELL * 0.96, CELL * 0.96, 14); ctx.fill();
      ctx.fillStyle = bl.team === 'blue' ? '#fef08a' : '#fb7185';
      ctx.beginPath(); ctx.roundRect(p.x - CELL * 0.41, p.y - CELL * 0.41, CELL * 0.82, CELL * 0.82, 10); ctx.fill();
      ctx.restore();
    });
    turretShots.forEach((sh) => {
      ctx.fillStyle = sh.col;
      ctx.beginPath(); ctx.arc(sh.x, sh.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(sh.x, sh.y, 2.5, 0, Math.PI * 2); ctx.fill();
    });

    // Distinct Hatched Creatures: 🎨 Painters, ⚔️ Mighty Fighters, 🦷 Chompy Wall-Eaters!
    critters.forEach((cr) => {
      const spec = EGG_SPEC[cr.kind] || EGG_SPEC.fighter;
      const col = cr.team === 'blue' ? spec.blueCol : spec.redCol;
      const rad = cr.kind === 'fighter' ? 16 : cr.kind === 'eater' ? 13.5 : 12;
      ctx.save();
      ctx.translate(cr.x, cr.y + Math.sin(animT * 10 + cr.bob) * 2.8);
      if (cr.kind === 'fighter') {
        // Golden powerhouse aura around hatched Titan Fighters!
        ctx.strokeStyle = cr.team === 'blue' ? 'rgba(253, 224, 71, 0.72)' : 'rgba(251, 113, 133, 0.72)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, rad + 4 + Math.sin(animT * 8 + cr.bob) * 1.5, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.strokeStyle = cr.team === 'blue' ? '#ffffff' : '#fda4af';
      ctx.lineWidth = cr.kind === 'fighter' ? 2.8 : 2.1;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (cr.kind === 'painter') {
        // Adorable beret + paintbrush tip!
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.ellipse(0, -11.5, 9.5, 4.2, -0.2, 0, Math.PI * 2); ctx.fill();
      } else if (cr.kind === 'fighter') {
        // Strong knight crest!
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(0, -24); ctx.lineTo(8, -14); ctx.fill();
      } else if (cr.kind === 'eater') {
        // Chompy little white teeth!
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-6, 5, 3.5, 4.5); ctx.fillRect(2.5, 5, 3.5, 4.5);
      }
      drawCuteFace(ctx, 0, 0, { blink: false, mood: cr.kind === 'fighter' ? 'fierce' : 'grin', scale: cr.kind === 'fighter' ? 0.64 : 0.56, eyeSpread: 5.5 });
      // HP bar above creature
      const bw = cr.kind === 'fighter' ? 32 : 26;
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(-bw / 2, -rad - 9, bw, 4.5);
      ctx.fillStyle = cr.team === 'blue' ? '#4ade80' : '#fb7185';
      ctx.fillRect(-bw / 2 + 1, -rad - 8, (bw - 2) * Math.max(0, cr.hp / cr.maxHp), 2.5);
      ctx.restore();
    });

    // Eliminated Bug Markers (1-Life Elimination: dead bugs stay out for the match!)
    bugs.forEach((b) => {
      if (b.alive) return;
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.strokeStyle = b.team === 'blue' ? '#93c5fd' : '#fb7185';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(b.deathX - 15, b.deathY - 14, 30, 28, 9); ctx.fill(); ctx.stroke();
      ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💀', b.deathX, b.deathY + 1);
      drawOutlinedCallout(ctx, `${b.name.slice(0, 7)} OUT`, b.deathX, b.deathY - 22, b.team === 'blue' ? '#bae6fd' : '#fda4af', 9.5, 1, 1);
      ctx.restore();
    });
    if (!bugs[0].alive && bugs[1].alive) {
      drawOutlinedCallout(ctx, `💀 ELIMINATED — SPECTATING ${bugs[1].name.slice(0, 9).toUpperCase()}!`, W / 2, 24, '#fde047', 14, 1, 1);
    }

    // Draw the 4 Main Bugs (with glowing Golden OVERCHARGE shimmer when energy > BASE_MAX_ENERGY!)
    bugs.forEach((b) => {
      if (!b.alive) return;
      const isOver = b.energy > BASE_MAX_ENERGY;
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.invulnT > 0 && Math.floor(animT * 18) % 2 === 0) ctx.globalAlpha = 0.55;
      if (isOver) {
        const pulseR = 23 + Math.sin(animT * 10 + b.x * 0.05) * 3;
        ctx.strokeStyle = `rgba(253, 224, 71, ${0.55 + Math.sin(animT * 12) * 0.3})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, pulseR, 0, Math.PI * 2); ctx.stroke();
        drawSparkleStar(ctx, 18, -14, 5.5, '#fef08a', animT * 8);
      }
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -15); ctx.quadraticCurveTo(-11, -24, -14, -22);
      ctx.moveTo(6, -15); ctx.quadraticCurveTo(11, -24, 14, -22);
      ctx.stroke();
      const bg = ctx.createRadialGradient(-5, -6, 3, 0, 0, 20);
      bg.addColorStop(0, b.colA); bg.addColorStop(1, b.colB);
      ctx.fillStyle = bg; ctx.strokeStyle = isOver ? '#fde047' : b.team === 'blue' ? '#ffffff' : '#fda4af'; ctx.lineWidth = isOver ? 2.8 : 2.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (b.acc === 'horns') {
        ctx.fillStyle = '#e11d48';
        ctx.beginPath(); ctx.moveTo(-11, -10); ctx.lineTo(-16, -22); ctx.lineTo(-4, -14); ctx.fill();
        ctx.beginPath(); ctx.moveTo(11, -10); ctx.lineTo(16, -22); ctx.lineTo(4, -14); ctx.fill();
      }
      drawCuteFace(ctx, Math.sign(b.facingX) * 2, 1, {
        blink: Math.sin(animT * 1.4 + b.x) > 0.96,
        mood: b.team === 'red' ? 'fierce' : 'happy',
        scale: 0.78,
        eyeSpread: 5.5
      });
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.beginPath(); ctx.roundRect(-20, 19, 40, 7, 3.5); ctx.fill();
      if (isOver) {
        const og = ctx.createLinearGradient(-19, 20, 19, 20);
        og.addColorStop(0, '#f59e0b');
        og.addColorStop(0.5 + Math.sin(animT * 9) * 0.28, '#fef9c3');
        og.addColorStop(1, '#facc15');
        ctx.fillStyle = og;
        ctx.beginPath(); ctx.roundRect(-19, 20, 38, 5, 2.5); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-20, 19, 40, 7, 3.5); ctx.stroke();
        drawOutlinedCallout(ctx, `⚡${Math.round(b.energy)}`, 0, 33, '#fde047', 9.5, 1, 1);
      } else {
        const ratio = Math.max(0, Math.min(1, b.energy / BASE_MAX_ENERGY));
        ctx.fillStyle = b.energy > BASE_MAX_ENERGY * 0.35 ? (b.team === 'blue' ? '#4ade80' : '#fb7185') : '#facc15';
        ctx.beginPath(); ctx.roundRect(-19, 20, Math.max(2, 38 * ratio), 5, 2.5); ctx.fill();
      }
      drawOutlinedCallout(ctx, b.name.slice(0, 7), 0, -26, b.team === 'blue' ? '#fef9c3' : '#fecdd3', 10, 1, 1);
      ctx.restore();
    });

    // FX Layer
    bbSpeedLines = Math.max(0, bbSpeedLines - dt * 1.4);
    bbRings = bbRings.filter((rg) => rg.life > 0.04);
    bbRings.forEach((rg) => {
      rg.life -= dt * 2.5;
      rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 9);
      drawShockwaveRing(ctx, rg.x, rg.y, rg.r, rg.col, rg.life, 4);
    });
    bbBursts = bbBursts.filter((sb) => sb.p < 1);
    bbBursts.forEach((sb) => {
      sb.p += dt * 3.5;
      drawSparkBurst(ctx, sb.x, sb.y, sb.p, sb.col, 8);
    });
    if (bbSpeedLines > 0.03) drawAnimeSpeedLines(ctx, W, PLAY_H, animT, bbSpeedLines, '#fef08a');
    sparks = sparks.filter((s) => s.life > 0.04);
    sparks.forEach((s, idx) => {
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 2.2;
      ctx.save(); ctx.globalAlpha = Math.max(0, s.life);
      drawSparkleStar(ctx, s.x, s.y, s.size * 1.4, s.col, animT * 6 + idx);
      ctx.restore();
    });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => {
      co.y -= dt * 34; co.life -= dt * 1.1;
      drawFloatingScorePop(ctx, co.text, co.x, co.y, co.col, co.life, 14);
    });

    // Sleek On-Canvas Xbox Tactical Button Legend Strip with LIVE Exponential Costs (auto-fits width!)
    ctx.fillStyle = 'rgba(10, 14, 24, 0.94)';
    ctx.fillRect(0, PLAY_H, W, BAR_H);
    ctx.fillStyle = bugs[0].energy > BASE_MAX_ENERGY ? '#fde047' : '#fef08a';
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const p1OverTag = bugs[0].energy > BASE_MAX_ENERGY ? `✨⚡${Math.round(bugs[0].energy)} OVER! · ` : '';
    ctx.fillText(
      `${p1OverTag}[A] 💣 ${fmtCostNum(getLiveCost(bugs[0], 'bomb'))}⚡ · [B] 🎨 ${fmtCostNum(getLiveCost(bugs[0], 'painter'))}⚡ · [Y] ⚔️ ${fmtCostNum(getLiveCost(bugs[0], 'fighter'))}⚡ · [X] 🦷 ${fmtCostNum(getLiveCost(bugs[0], 'eater'))}⚡ · [LB] 🏭 ${fmtCostNum(getLiveCost(bugs[0], 'factory'))}⚡ · [LT] 🗼 ${fmtCostNum(getLiveCost(bugs[0], 'turret'))}⚡ · [RT] 🧱 ${fmtCostNum(getLiveCost(bugs[0], 'wall'))}⚡ · [RB] 🧨 ${fmtCostNum(getLiveCost(bugs[0], 'mine'))}⚡`,
      W / 2,
      PLAY_H + BAR_H / 2,
      W - 14
    );

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ BUG BOMBER PAUSED', subtitle: '[Start / P] Menu · [R] Restart', accent: '#4ade80' });
    raf = requestAnimationFrame(frame);
  }

  updateHud();
  raf = requestAnimationFrame(frame);
  activeArena1Cleanup = () => {
    finished = true;
    try { bbHype.destroy(); } catch {}
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    unsubRemoteP2();
    unbindQol();
  };
}

// =========================================================================
// 2. ⚡🥊 VELVET VS. SHADOW 2v2 — MARVEL VS. CAPCOM 2 ALL-4-IN-ARENA FIGHTER!
//    Full 14-Fighter 2v2 Character Select Screen (Mouse / Keyboard / Xbox Controller!)
//    Shared Team HP (mvcTeamHp) · Classic Ryu Motion Inputs & Fighter-Themed Specials!
//    [↓ ↘ → + X/Y] 🔥 Projectile · [→ ↓ ↘ + X] 🐉 Uppercut · [↓ ↙ ← + B/X] 🌪️ Spin
//    [↓ + X] 🦵 Sweep · [→ + B close] 🤼 Throw · [Hold Back] 🛡️ Block/Parry · [RB] ⚡ Hyper!
// =========================================================================
const MVC2_FIGHTER_ROSTER = [
  {
    id: 'ryu_freder',
    charId: 'freder',
    name: 'Ryu-Freder',
    short: 'RyuFred',
    evilName: 'Evil Ryu-Freder',
    evilShort: 'DreadRyu',
    role: 'Balanced Shoto',
    icon: '🥋',
    portrait: 'assets/images/freder.jpg',
    tagline: 'Hadouken · Shoryuken · Tatsu',
    colA: '#fef08a',
    colB: '#d97706',
    accent: '#e11d48',
    projCol: '#38bdf8',
    hyperCol: '#38bdf8',
    acc: 'headband_crown',
    spd: 1.04,
    dmg: 1.05,
    jump: 1.02,
    projSpd: 1.06,
    maxJumps: 2,
    projName: '🔥 HADOUKEN!',
    exProjName: '🔥 EX HADOUKEN!!',
    dpName: '🐉 SHORYUKEN!!',
    tatsuName: '🌪️ TATSUMAKI!!',
    hyperName: '⚡ SHINKU HADOUKEN HYPER!!'
  },
  {
    id: 'graxdre',
    charId: 'graxdre',
    name: 'GraxDRE',
    short: 'GraxDRE',
    evilName: 'Grax-Nightshade',
    evilShort: 'EvilGrax',
    role: 'Speed + Heal',
    icon: '💖',
    portrait: 'assets/images/graxdre.jpg',
    tagline: 'Velvet Beam · Team Heal Spark',
    colA: '#fbcfe8',
    colB: '#ec4899',
    accent: '#fde047',
    projCol: '#ff7eb6',
    hyperCol: '#ff7eb6',
    acc: 'bow',
    spd: 1.15,
    dmg: 0.98,
    jump: 1.08,
    projSpd: 1.14,
    maxJumps: 2,
    healOnHyper: 48,
    projName: '💖 VELVET BEAM!',
    exProjName: '✨ EX VELVET NOVA!!',
    dpName: '🌟 ANGEL UPPERCUT!!',
    tatsuName: '🎀 RIBBON CYCLONE!!',
    hyperName: '💖 VELVET HEAL HYPER BEAM!!'
  },
  {
    id: 'deadpool',
    name: 'Deadpool',
    short: 'Deadpool',
    evilName: 'Dreadpool',
    evilShort: 'Dreadpl',
    role: 'Dual-Shot Trickster',
    icon: '⚔️',
    portrait: '',
    tagline: 'Fast Dual-Shot · Teleport Slice',
    colA: '#f87171',
    colB: '#991b1b',
    accent: '#111827',
    projCol: '#fbbf24',
    hyperCol: '#ef4444',
    acc: 'mask_dp',
    spd: 1.14,
    dmg: 1.02,
    jump: 1.06,
    projSpd: 1.28,
    maxJumps: 2,
    dualShot: true,
    teleportDash: true,
    projName: '🔫 BANG BANG!',
    exProjName: '💥 CHIMICHANGA VOLLEY!!',
    dpName: '⚔️ KATANA RISING!!',
    tatsuName: '🌀 TELEPORT SLICE!!',
    hyperName: '💥 4TH-WALL HYPER BARRAGE!!'
  },
  {
    id: 'wolverine',
    name: 'Wolverine',
    short: 'Wolvie',
    evilName: 'Weapon-Zero',
    evilShort: 'DarkWolv',
    role: 'Rushdown Claws',
    icon: '🐾',
    portrait: '',
    tagline: 'Blistering Claw Barrage',
    colA: '#fde047',
    colB: '#ca8a04',
    accent: '#1d4ed8',
    projCol: '#fde047',
    hyperCol: '#facc15',
    acc: 'claws',
    spd: 1.24,
    dmg: 1.12,
    jump: 1.05,
    projSpd: 1.15,
    maxJumps: 2,
    meleeReach: 1.16,
    projName: '⚡ CLAW SLASH WAVE!',
    exProjName: '🐾 ADAMANTIUM SLASH!!',
    dpName: '🔥 TORNADO CLAW!!',
    tatsuName: '⚔️ BERSERKER BARRAGE!!',
    hyperName: '🐾 WEAPON X HYPER!!'
  },
  {
    id: 'thor',
    name: 'Thor',
    short: 'Thor',
    evilName: 'Storm-Dread Thor',
    evilShort: 'DarkThor',
    role: 'Heavy Thunder',
    icon: '🔨',
    portrait: '',
    tagline: 'Heavy Lightning Hammer',
    colA: '#bae6fd',
    colB: '#1e40af',
    accent: '#ef4444',
    projCol: '#38bdf8',
    hyperCol: '#60a5fa',
    acc: 'wings_helm',
    spd: 0.90,
    dmg: 1.24,
    jump: 0.96,
    projSpd: 1.02,
    maxJumps: 2,
    heavyProj: true,
    projName: '🔨 MJOLNIR THROW!',
    exProjName: '⚡ MIGHTY SPARK!!',
    dpName: '⚡ THUNDER UPPER!!',
    tatsuName: '🌪️ MIGHTY STRIKE!!',
    hyperName: '⚡ BIFROST THUNDER HYPER!!'
  },
  {
    id: 'thanos',
    name: 'Thanos',
    short: 'Thanos',
    evilName: 'Omega Thanos',
    evilShort: 'OmegaTh',
    role: 'Titan Powerhouse',
    icon: '💎',
    portrait: '',
    tagline: 'Titan Power Stone Beam',
    colA: '#d8b4fe',
    colB: '#6b21a8',
    accent: '#facc15',
    projCol: '#c084fc',
    hyperCol: '#a855f7',
    acc: 'titan_crown',
    spd: 0.88,
    dmg: 1.28,
    jump: 0.94,
    projSpd: 1.08,
    maxJumps: 2,
    heavyProj: true,
    projName: '💜 POWER STONE BLAST!',
    exProjName: '💎 REALITY SURGE!!',
    dpName: '👊 TITAN CRUSH!!',
    tatsuName: '🌀 SPACE WARP SPIN!!',
    hyperName: '💎 INFINITY GAUNTLET BEAM!!'
  },
  {
    id: 'dr_doom',
    name: 'Dr. Doom',
    short: 'Dr.Doom',
    evilName: 'Emperor Doom',
    evilShort: 'EmpDoom',
    role: 'Plasma Zoner',
    icon: '🛡️',
    portrait: '',
    tagline: 'Foot Dive · Plasma Beam',
    colA: '#86efac',
    colB: '#166534',
    accent: '#cbd5e1',
    projCol: '#38bdf8',
    hyperCol: '#4ade80',
    acc: 'hood_mask',
    spd: 0.98,
    dmg: 1.12,
    jump: 1.08,
    projSpd: 1.25,
    maxJumps: 2,
    projName: '⚡ PLASMA BEAM!',
    exProjName: '💚 MOLECULAR SURGE!!',
    dpName: '🚀 FOOT DIVE UPPER!!',
    tatsuName: '🦶 FOOT DIVE RUSH!!',
    hyperName: '💚 PHOTON ARRAY HYPER!!'
  },
  {
    id: 'jenny_bat',
    name: 'Jenny the Bat',
    short: 'JennyBat',
    evilName: 'Nightmare Jenny',
    evilShort: 'DarkBat',
    role: 'Aerial Sonic',
    icon: '🦇',
    portrait: '',
    tagline: 'Aerial Sonic Dive · 3× Jump',
    colA: '#e9d5ff',
    colB: '#581c87',
    accent: '#f472b6',
    projCol: '#e879f9',
    hyperCol: '#d946ef',
    acc: 'bat',
    spd: 1.20,
    dmg: 1.00,
    jump: 1.18,
    projSpd: 1.16,
    maxJumps: 3,
    projName: '🦇 SONIC SCREECH!',
    exProjName: '💜 ECHO WAVE!!',
    dpName: '🦇 MIDNIGHT ASCEND!!',
    tatsuName: '🌪️ AERIAL SONIC DIVE!!',
    hyperName: '🦇 ECLIPSE SONIC HYPER!!'
  },
  {
    id: 'elena',
    charId: 'elena',
    name: 'Elena',
    short: 'Elena',
    evilName: 'Empress Malena',
    evilShort: 'Malena',
    role: 'Crimson Diva',
    icon: '🔥',
    portrait: 'assets/images/elena.jpg',
    tagline: 'Crimson Diva Fireball',
    colA: '#fda4af',
    colB: '#be123c',
    accent: '#fde047',
    projCol: '#fb7185',
    hyperCol: '#f43f5e',
    acc: 'crown',
    spd: 1.06,
    dmg: 1.10,
    jump: 1.03,
    projSpd: 1.12,
    maxJumps: 2,
    projName: '🔥 DIVA FIREBALL!',
    exProjName: '🌹 CRIMSON ENCORE!!',
    dpName: '🔥 SPOTLIGHT RISING!!',
    tatsuName: '💃 VELVET PIROUETTE!!',
    hyperName: '🔥 CRIMSON OVATION HYPER!!'
  },
  {
    id: 'camille',
    charId: 'camille',
    name: 'Camille',
    short: 'Camille',
    evilName: 'Countess Noir',
    evilShort: 'NoirCam',
    role: 'Parisian Striker',
    icon: '🩰',
    portrait: 'assets/images/camille.jpg',
    tagline: 'Parisian Whip-Kick',
    colA: '#f5d0fe',
    colB: '#9d174d',
    accent: '#fde68a',
    projCol: '#f472b6',
    hyperCol: '#ec4899',
    acc: 'bow',
    spd: 1.16,
    dmg: 1.04,
    jump: 1.12,
    projSpd: 1.10,
    maxJumps: 2,
    meleeReach: 1.14,
    projName: '🎀 SILK RIBBON WAVE!',
    exProjName: '💫 ÉTOILE SLASH!!',
    dpName: '🩰 GRAND JETÉ UPPER!!',
    tatsuName: '🌪️ PARISIAN WHIP-KICK!!',
    hyperName: '🩰 MOULIN HYPER FINALE!!'
  },
  {
    id: 'imani',
    charId: 'imani',
    name: 'Imani',
    short: 'Imani',
    evilName: 'Eclipse Imani',
    evilShort: 'DarkIma',
    role: 'Soul-Wave Star',
    icon: '✨',
    portrait: 'assets/images/imani.jpg',
    tagline: 'Golden Afro-Soul Wave',
    colA: '#fde68a',
    colB: '#b45309',
    accent: '#f59e0b',
    projCol: '#fbbf24',
    hyperCol: '#f59e0b',
    acc: 'crown',
    spd: 1.08,
    dmg: 1.08,
    jump: 1.04,
    projSpd: 1.18,
    maxJumps: 2,
    projName: '✨ AFRO-SOUL WAVE!',
    exProjName: '☀️ GOLDEN GROOVE!!',
    dpName: '🌟 SOUL RISING!!',
    tatsuName: '🌀 RHYTHM CYCLONE!!',
    hyperName: '☀️ GOLDEN SOUL SYMPHONY!!'
  },
  {
    id: 'adaeze',
    charId: 'adaeze',
    name: 'Adaeze',
    short: 'Adaeze',
    evilName: 'Countess Adaeze',
    evilShort: 'DarkAda',
    role: 'Crimson Rush',
    icon: '🌹',
    portrait: 'assets/images/adaeze.jpg',
    tagline: 'Crimson Silk Rush',
    colA: '#fecdd3',
    colB: '#9f1239',
    accent: '#fbbf24',
    projCol: '#fb7185',
    hyperCol: '#e11d48',
    acc: 'crown',
    spd: 1.18,
    dmg: 1.06,
    jump: 1.06,
    projSpd: 1.10,
    maxJumps: 2,
    projName: '🌹 SILK PETAL SHOT!',
    exProjName: '💎 ROYAL VELVET FLARE!!',
    dpName: '🔥 CATWALK UPPER!!',
    tatsuName: '🌹 CRIMSON SILK RUSH!!',
    hyperName: '🌹 EMPRESS RUNWAY HYPER!!'
  },
  {
    id: 'tigrael',
    name: 'Tigrael',
    short: 'Tigrael',
    evilName: 'Dark Paladin Tigrael',
    evilShort: 'DarkTig',
    role: 'Armored Tank',
    icon: '🛡️',
    portrait: '',
    tagline: 'Armored Shield Bash · Steel Guard',
    colA: '#dbeafe',
    colB: '#1d4ed8',
    accent: '#fbbf24',
    projCol: '#60a5fa',
    hyperCol: '#3b82f6',
    acc: 'paladin_crest',
    spd: 0.92,
    dmg: 1.20,
    jump: 0.96,
    projSpd: 1.00,
    maxJumps: 2,
    blockChipMult: 0.12,
    projName: '🔨 ATTACK WAVE!',
    exProjName: '🛡️ DAWN FISSURE!!',
    dpName: '🛡️ SACRED HAMMER!!',
    tatsuName: '⚔️ SHIELD BASH RUSH!!',
    hyperName: '🌟 IMPLOSION DAWN HYPER!!'
  },
  {
    id: 'gord',
    name: 'Gord',
    short: 'Gord',
    evilName: 'Void-Mage Gord',
    evilShort: 'VoidGord',
    role: 'Mystic Laser',
    icon: '🔮',
    portrait: '',
    tagline: 'Mystic Laser Beam · Hover Drift',
    colA: '#bae6fd',
    colB: '#0284c7',
    accent: '#fde047',
    projCol: '#38bdf8',
    hyperCol: '#0ea5e9',
    acc: 'mystic_halo',
    spd: 1.06,
    dmg: 1.10,
    jump: 1.10,
    projSpd: 1.32,
    maxJumps: 2,
    projName: '🔵 MYSTIC ORB!',
    exProjName: '⚡ ARCANE SURGE!!',
    dpName: '🌀 HOVER NOVA!!',
    tatsuName: '🛹 HOVERBOARD DRIFT!!',
    hyperName: '🔥 MYSTIC GUSH LASER!!'
  }
];

function renderMvcAvatarHtml(spec, size = 44, isEvil = false) {
  const bg = isEvil
    ? `radial-gradient(circle at 32% 28%, ${spec.colA}, #881337 72%, #3b0764)`
    : `radial-gradient(circle at 32% 28%, ${spec.colA}, ${spec.colB})`;
  const border = isEvil ? '#fb7185' : spec.accent || '#fef08a';
  const fallback = `<div style="display:${spec.portrait ? 'none' : 'flex'};width:100%;height:100%;align-items:center;justify-content:center;background:${bg};font-size:${Math.round(size * 0.5)}px;line-height:1;">${spec.icon}</div>`;
  const img = spec.portrait
    ? `<img src="${esc(spec.portrait)}" alt="${esc(spec.name)}" style="width:100%;height:100%;object-fit:cover;${isEvil ? 'filter:saturate(1.25) contrast(1.12) hue-rotate(-18deg);' : ''}" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';" />`
    : '';
  const evilDot = isEvil
    ? `<span style="position:absolute;right:-3px;bottom:-3px;font-size:${Math.max(10, Math.round(size * 0.28))}px;line-height:1;filter:drop-shadow(0 1px 2px #000);">😈</span>`
    : '';
  return `<div style="position:relative;width:${size}px;height:${size}px;border-radius:50%;overflow:visible;flex-shrink:0;">
    <div style="width:100%;height:100%;border-radius:50%;overflow:hidden;border:2px solid ${border};box-shadow:0 0 10px ${isEvil ? 'rgba(225,29,72,0.5)' : 'rgba(251,191,36,0.38)'};background:${bg};">${img}${fallback}</div>
    ${evilDot}
  </div>`;
}

function drawMvcFighterAccessory(ctx, f, animT) {
  const acc = f.acc;
  if (acc === 'headband_crown') {
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(-18, -15, 36, 5);
    ctx.beginPath();
    ctx.moveTo(-f.facing * 18, -13);
    ctx.lineTo(-f.facing * 28, -17 + Math.sin(animT * 10) * 2.5);
    ctx.lineTo(-f.facing * 26, -10 + Math.sin(animT * 10) * 2.5);
    ctx.closePath();
    ctx.fill();
    drawKawaiiAccessory(ctx, 0, -23, 'crown', 0.85);
  } else if (acc === 'mask_dp') {
    // Deadpool black eye patches + twin katana hilts
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -20); ctx.lineTo(-20, -30);
    ctx.moveTo(12, -20); ctx.lineTo(20, -30);
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(-6 + f.facing * 2, -5, 5.5, 6.5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(6 + f.facing * 2, -5, 5.5, 6.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (acc === 'claws') {
    // Wolverine blue cowl ears + adamantium claws
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(-14, -17); ctx.lineTo(-21, -29); ctx.lineTo(-6, -21); ctx.fill();
    ctx.moveTo(14, -17); ctx.lineTo(21, -29); ctx.lineTo(6, -21); ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.2;
    [-4, 0, 4].forEach((oy) => {
      ctx.beginPath();
      ctx.moveTo(f.facing * 16, 4 + oy);
      ctx.lineTo(f.facing * 31, 1 + oy);
      ctx.stroke();
    });
  } else if (acc === 'wings_helm') {
    // Thor winged silver helmet + lightning glint
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-15, -18); ctx.lineTo(-26, -28); ctx.lineTo(-10, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(15, -18); ctx.lineTo(26, -28); ctx.lineTo(10, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (acc === 'titan_crown') {
    // Thanos golden helm crest + Infinity gem dots
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-14, -18); ctx.lineTo(0, -30); ctx.lineTo(14, -18); ctx.closePath();
    ctx.fill();
    const gems = ['#ef4444', '#38bdf8', '#a855f7', '#4ade80', '#facc15'];
    gems.forEach((gc, gi) => {
      ctx.fillStyle = gc;
      ctx.beginPath();
      ctx.arc(f.facing * 15, -2 + gi * 3.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (acc === 'hood_mask') {
    // Dr. Doom emerald hood + iron visor
    ctx.fillStyle = '#15803d';
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -14, 19, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-10, -11, 20, 12);
  } else if (acc === 'bat') {
    // Jenny the Bat wings + pointed ears
    const flap = Math.sin(animT * 14) * 4;
    ctx.fillStyle = '#581c87';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.5;
    [-1, 1].forEach((d) => {
      ctx.beginPath();
      ctx.moveTo(d * 15, -4);
      ctx.lineTo(d * 32, -16 + flap);
      ctx.lineTo(d * 26, 5 + flap * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath();
    ctx.moveTo(-11, -18); ctx.lineTo(-15, -31); ctx.lineTo(-4, -21); ctx.fill();
    ctx.moveTo(11, -18); ctx.lineTo(15, -31); ctx.lineTo(4, -21); ctx.fill();
  } else if (acc === 'paladin_crest') {
    // Tigrael paladin crest + glowing Dawn shield
    drawKawaiiAccessory(ctx, 0, -23, 'crown', 0.9);
    ctx.fillStyle = '#1d4ed8';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(f.facing * 18, 2, 7, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (acc === 'mystic_halo') {
    // Gord floating arcane halo + hoverboard glow
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -26, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, 22, 22, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (acc === 'bow') {
    drawKawaiiAccessory(ctx, 0, -23, 'bow', 0.92);
  } else if (acc === 'crown') {
    drawKawaiiAccessory(ctx, 0, -23, 'crown', 0.88);
  }
  if (f.team === 'red') {
    drawKawaiiAccessory(ctx, 0, -26, 'horns', 0.96);
  }
}

export function mountMvc2Arena2v2(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', skillCalibration = null, getComboMmr = null, onComplete, _mvcSelection = null } = opts;
  cleanupArena2v2Part1();

  const baseMvcMmr = skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000;
  let aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || baseMvcMmr);

  const MVC2_LAST_PAIR_KEY = 'velvet_mvc2_last_pair_v1';

  function pickRandomEvilPair(avoidA, avoidB) {
    const pool = MVC2_FIGHTER_ROSTER.map((_, i) => i).filter((i) => i !== avoidA && i !== avoidB);
    const list = pool.length >= 2 ? pool : MVC2_FIGHTER_ROSTER.map((_, i) => i);
    const i1 = list[Math.floor(Math.random() * list.length)];
    const rem = list.filter((i) => i !== i1);
    const i2 = rem[Math.floor(Math.random() * rem.length)] ?? ((i1 + 1) % MVC2_FIGHTER_ROSTER.length);
    return [i1, i2];
  }

  // If restarted with an existing fighter selection, launch straight into rematch!
  if (_mvcSelection && _mvcSelection.p1 && _mvcSelection.p2 && _mvcSelection.e1 && _mvcSelection.e2) {
    startMvc2Battle(_mvcSelection);
    return;
  }

  // Instant Requeue: keep your exact P1 + P2 fighter duo (or roll fresh random fighters if 'random'!) & roll fresh Evil rivals!
  if (opts.requeue) {
    let savedP1 = 0;
    let savedP2 = 1;
    try {
      const saved = JSON.parse(localStorage.getItem(MVC2_LAST_PAIR_KEY) || '{}');
      const randIdx = (avoid = []) => {
        const pool = MVC2_FIGHTER_ROSTER.map((_, i) => i).filter((i) => !avoid.includes(i));
        const src = pool.length ? pool : [0];
        return src[Math.floor(Math.random() * src.length)];
      };
      if (saved?.p1Id === 'random') savedP1 = randIdx([saved?.lastRolledP1]);
      else {
        const i1 = MVC2_FIGHTER_ROSTER.findIndex((f) => f.id === saved?.p1Id);
        if (i1 >= 0) savedP1 = i1;
      }
      if (saved?.p2Id === 'random') savedP2 = randIdx([savedP1, saved?.lastRolledP2]);
      else {
        const i2 = MVC2_FIGHTER_ROSTER.findIndex((f) => f.id === saved?.p2Id);
        if (i2 >= 0 && i2 !== savedP1) savedP2 = i2;
      }
      localStorage.setItem(MVC2_LAST_PAIR_KEY, JSON.stringify({
        p1Id: saved?.p1Id || MVC2_FIGHTER_ROSTER[savedP1].id,
        p2Id: saved?.p2Id || MVC2_FIGHTER_ROSTER[savedP2].id,
        lastRolledP1: savedP1,
        lastRolledP2: savedP2
      }));
    } catch {}
    const [re1, re2] = pickRandomEvilPair(savedP1, savedP2);
    startMvc2Battle({
      p1: MVC2_FIGHTER_ROSTER[savedP1],
      p2: MVC2_FIGHTER_ROSTER[savedP2],
      e1: MVC2_FIGHTER_ROSTER[re1],
      e2: MVC2_FIGHTER_ROSTER[re2]
    });
    return;
  }

  // =========================================================================
  // MvC2 2-FIGHTER CHARACTER SELECTION SCREEN (Mouse / Keyboard / Xbox Pad!)
  // Crisp 7x2 Grid · Fits 100% on Xbox/TV Screen · Zero-Flash In-Place DOM Updates!
  // =========================================================================
  const GRID_COLS = 7;
  const charMatchIdx = MVC2_FIGHTER_ROSTER.findIndex((f) => f.charId && f.charId === charDef?.id);
  const defaultP1Idx = charMatchIdx >= 0 ? charMatchIdx : 0; // Ryu-Freder or active Cast Star
  const defaultP2Idx = defaultP1Idx === 1 ? 0 : 1; // GraxDRE (or Ryu-Freder if GraxDRE is P1!)

  let [e1Idx, e2Idx] = pickRandomEvilPair(defaultP1Idx, defaultP2Idx);
  let p1Pick = null;
  let p2Pick = null;
  let activeSlot = 'p1'; // 'p1' | 'p2' | 'e1' | 'e2'
  let cursor = defaultP1Idx;
  let selectClosed = false;

  const statPct = (v, min, max) => Math.max(18, Math.min(100, Math.round(((v - min) / (max - min)) * 100)));

  const slotMeta = {
    p1: { label: `P1 · ${p1Name.toUpperCase()}`, isEvil: false },
    p2: { label: `P2 · ${(coop ? p2Name : 'PARTNER').toUpperCase()}`, isEvil: false },
    e1: { label: '😈 EVIL 1 [LB]', isEvil: true },
    e2: { label: '😈 EVIL 2 [RB]', isEvil: true }
  };

  let promptEl = null;
  let undoBtnEl = null;
  let inspectorEl = null;
  let gridElRef = null;
  const slotCardEls = {};
  const slotSigs = {};
  const tileEls = [];
  const tileBadgeEls = [];
  const tileCursorEls = [];
  const tileBadgeSigs = [];
  let lastInspectorIdx = -1;

  function renderSlotInnerHtml(label, fighterIdx, isLocked, isActive, isEvil) {
    const f = MVC2_FIGHTER_ROSTER[fighterIdx];
    const statusBadge = isActive
      ? `<span class="tag ${isEvil ? 'tag-crimson' : 'tag-gold'}" style="font-size:0.58rem;padding:1px 6px;">${isEvil ? '😈 PICK' : '▶ PICK'}</span>`
      : isLocked
      ? `<span class="tag tag-emerald" style="font-size:0.58rem;padding:1px 6px;">✓ LOCK</span>`
      : `<span class="tag tag-violet" style="font-size:0.58rem;padding:1px 6px;">${isEvil ? 'RIVAL' : 'NEXT'}</span>`;
    return `
      <div class="between" style="gap:4px;margin-bottom:3px;min-width:0;">
        <span style="font-size:0.62rem;font-weight:800;color:${isEvil ? '#fda4af' : '#fef08a'};letter-spacing:0.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(label)}</span>
        ${statusBadge}
      </div>
      <div class="row" style="gap:7px;align-items:center;min-width:0;">
        ${renderMvcAvatarHtml(f, 34, isEvil)}
        <div style="min-width:0;flex:1;">
          <div style="font-weight:900;font-size:0.78rem;line-height:1.15;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(isEvil ? f.evilName : f.name)}</div>
          <div style="font-size:0.62rem;line-height:1.15;color:${isEvil ? '#fecdd3' : '#bae6fd'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(f.role)}</div>
          <div style="display:flex;gap:5px;margin-top:2px;font-size:0.58rem;color:#e2e8f0;line-height:1;">
            <span>⚡${statPct(f.spd, 0.82, 1.28)}</span>
            <span>💥${statPct(f.dmg, 0.92, 1.32)}</span>
            <span>🦘${statPct(f.jump, 0.90, 1.22)}</span>
          </div>
        </div>
      </div>
    `;
  }

  function launchFromSelect(forceQuick = false) {
    if (selectClosed) return;
    const chosenP1 = p1Pick !== null ? p1Pick : (forceQuick && activeSlot === 'p1' ? cursor : defaultP1Idx);
    let chosenP2 = p2Pick !== null ? p2Pick : (activeSlot === 'p2' ? cursor : defaultP2Idx);
    if (chosenP2 === chosenP1 && p2Pick === null) {
      chosenP2 = (chosenP1 + 1) % MVC2_FIGHTER_ROSTER.length;
    }
    const selection = {
      p1: MVC2_FIGHTER_ROSTER[chosenP1],
      p2: MVC2_FIGHTER_ROSTER[chosenP2],
      e1: MVC2_FIGHTER_ROSTER[e1Idx],
      e2: MVC2_FIGHTER_ROSTER[e2Idx]
    };
    try {
      localStorage.setItem(MVC2_LAST_PAIR_KEY, JSON.stringify({ p1Id: selection.p1.id, p2Id: selection.p2.id }));
    } catch {}
    teardownSelect();
    audio.playArcadeFoley('hyper_beam');
    startMvc2Battle(selection);
  }

  function confirmCursorPick(idx = cursor, fromP2Slot = false) {
    if (selectClosed) return;
    const targetIdx = ((idx % MVC2_FIGHTER_ROSTER.length) + MVC2_FIGHTER_ROSTER.length) % MVC2_FIGHTER_ROSTER.length;
    if (fromP2Slot && p1Pick !== null) {
      p2Pick = targetIdx;
      audio.playArcadeFoley('lead_change');
      launchFromSelect(false);
      return;
    }
    if (activeSlot === 'p1') {
      p1Pick = targetIdx;
      activeSlot = 'p2';
      cursor = targetIdx === defaultP2Idx ? (targetIdx + 1) % MVC2_FIGHTER_ROSTER.length : defaultP2Idx;
      audio.playArcadeFoley('jewel_match', 2);
      syncSelectUi();
    } else if (activeSlot === 'p2') {
      p2Pick = targetIdx;
      audio.playArcadeFoley('lead_change');
      launchFromSelect(false);
    } else if (activeSlot === 'e1') {
      e1Idx = targetIdx;
      activeSlot = p1Pick === null ? 'p1' : 'p2';
      audio.playClick();
      syncSelectUi();
    } else if (activeSlot === 'e2') {
      e2Idx = targetIdx;
      activeSlot = p1Pick === null ? 'p1' : 'p2';
      audio.playClick();
      syncSelectUi();
    }
  }

  function undoSelectStep() {
    if (selectClosed) return;
    if (activeSlot === 'e1' || activeSlot === 'e2') {
      activeSlot = p1Pick === null ? 'p1' : 'p2';
      audio.playClick();
      syncSelectUi();
      return;
    }
    if (p1Pick !== null) {
      cursor = p1Pick;
      p1Pick = null;
      p2Pick = null;
      activeSlot = 'p1';
      audio.playClick();
      syncSelectUi();
    }
  }

  function randomizeEvilDuo() {
    if (selectClosed) return;
    const [n1, n2] = pickRandomEvilPair(p1Pick ?? defaultP1Idx, p2Pick ?? defaultP2Idx);
    e1Idx = n1;
    e2Idx = n2;
    audio.playSpark();
    syncSelectUi();
  }

  function getLiveGridCols() {
    const gridEl = gridElRef || document.getElementById('mvc-roster-grid');
    if (!gridEl) return GRID_COLS;
    const tpl = getComputedStyle(gridEl).gridTemplateColumns.trim();
    if (!tpl) return GRID_COLS;
    return Math.max(1, tpl.split(/\s+/).length);
  }

  function moveSelectCursor(dir) {
    if (selectClosed) return;
    const total = MVC2_FIGHTER_ROSTER.length;
    const cols = getLiveGridCols();
    const row = Math.floor(cursor / cols);
    const col = cursor % cols;
    const rowStart = row * cols;
    const rowEnd = Math.min(total - 1, rowStart + cols - 1);

    if (dir === 'LEFT') {
      cursor = cursor > rowStart ? cursor - 1 : rowEnd;
    } else if (dir === 'RIGHT') {
      cursor = cursor < rowEnd ? cursor + 1 : rowStart;
    } else if (dir === 'UP') {
      if (cursor - cols >= 0) {
        cursor -= cols;
      } else {
        const lastRow = Math.floor((total - 1) / cols);
        let target = lastRow * cols + col;
        if (target >= total) target -= cols;
        cursor = Math.max(0, target);
      }
    } else if (dir === 'DOWN') {
      if (cursor + cols < total) {
        cursor += cols;
      } else {
        cursor = col < total ? col : 0;
      }
    }
    audio.playClick();
    syncSelectUi();
  }

  function syncSelectUi() {
    if (selectClosed) return;
    const total = MVC2_FIGHTER_ROSTER.length;
    const p1Show = p1Pick !== null ? p1Pick : (activeSlot === 'p1' ? cursor : defaultP1Idx);
    const p2Show = p2Pick !== null ? p2Pick : (activeSlot === 'p2' ? cursor : (p1Show === defaultP2Idx ? (p1Show + 1) % total : defaultP2Idx));
    const e1Show = activeSlot === 'e1' ? cursor : e1Idx;
    const e2Show = activeSlot === 'e2' ? cursor : e2Idx;
    const isEvilActive = activeSlot === 'e1' || activeSlot === 'e2';

    if (promptEl) {
      promptEl.textContent =
        activeSlot === 'p1'
          ? '🟡 STEP 1 OF 2: PICK P1 POINT FIGHTER — Click or press [A / Enter]'
          : activeSlot === 'p2'
          ? '💖 STEP 2 OF 2: PICK P2 PARTNER FIGHTER — Click or press [A / Enter] to FIGHT!'
          : activeSlot === 'e1'
          ? '😈 PICKING EVIL RIVAL 1 — Click or press [A] on any fighter!'
          : '😈 PICKING EVIL RIVAL 2 — Click or press [A] on any fighter!';
      promptEl.classList.toggle('is-evil', isEvilActive);
    }

    if (undoBtnEl) {
      undoBtnEl.style.display = (p1Pick !== null || isEvilActive) ? '' : 'none';
    }

    const slotStates = {
      p1: { idx: p1Show, locked: p1Pick !== null, active: activeSlot === 'p1' },
      p2: { idx: p2Show, locked: p2Pick !== null, active: activeSlot === 'p2' },
      e1: { idx: e1Show, locked: true, active: activeSlot === 'e1' },
      e2: { idx: e2Show, locked: true, active: activeSlot === 'e2' }
    };
    Object.keys(slotStates).forEach((key) => {
      const el = slotCardEls[key];
      if (!el) return;
      const st = slotStates[key];
      const meta = slotMeta[key];
      const sig = `${st.idx}|${st.locked ? 1 : 0}|${st.active ? 1 : 0}`;
      if (slotSigs[key] !== sig) {
        slotSigs[key] = sig;
        el.innerHTML = renderSlotInnerHtml(meta.label, st.idx, st.locked, st.active, meta.isEvil);
        el.classList.toggle('is-active', st.active);
        el.classList.toggle('is-evil', meta.isEvil);
        el.classList.toggle('is-locked', st.locked && !st.active);
      }
    });

    const cursorTagText =
      activeSlot === 'p1' ? 'P1▶' : activeSlot === 'p2' ? 'P2▶' : activeSlot === 'e1' ? 'E1▶' : 'E2▶';

    for (let idx = 0; idx < total; idx++) {
      const tile = tileEls[idx];
      if (!tile) continue;
      const isCur = idx === cursor;
      const isP1 = p1Pick === idx;
      const isP2 = p2Pick === idx;
      const isE1 = e1Idx === idx;
      const isE2 = e2Idx === idx;
      tile.classList.toggle('is-cur', isCur);
      tile.classList.toggle('is-cur-evil', isCur && isEvilActive);
      tile.classList.toggle('is-picked', !isCur && (isP1 || isP2));
      tile.setAttribute('aria-selected', isCur ? 'true' : 'false');

      const curEl = tileCursorEls[idx];
      if (curEl) {
        if (isCur) {
          curEl.textContent = cursorTagText;
          curEl.style.display = 'inline-block';
        } else {
          curEl.style.display = 'none';
        }
      }

      const bSig = `${isP1 ? 1 : 0}${isP2 ? 1 : 0}${isE1 ? 1 : 0}${isE2 ? 1 : 0}`;
      if (tileBadgeSigs[idx] !== bSig) {
        tileBadgeSigs[idx] = bSig;
        const badges = [];
        if (isP1) badges.push('<span class="mvc2-b mvc2-b-p1">P1</span>');
        if (isP2) badges.push('<span class="mvc2-b mvc2-b-p2">P2</span>');
        if (isE1) badges.push('<span class="mvc2-b mvc2-b-e1">E1</span>');
        if (isE2) badges.push('<span class="mvc2-b mvc2-b-e2">E2</span>');
        if (tileBadgeEls[idx]) tileBadgeEls[idx].innerHTML = badges.join('');
      }
    }

    if (inspectorEl && lastInspectorIdx !== cursor) {
      lastInspectorIdx = cursor;
      const focused = MVC2_FIGHTER_ROSTER[cursor];
      inspectorEl.innerHTML = `
        <span class="tag tag-gold" style="font-size:0.66rem;padding:2px 8px;">${focused.icon} ${esc(focused.name)}</span>
        <span style="font-size:0.7rem;color:#fef08a;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(focused.projName)} · ${esc(focused.dpName)} · ${esc(focused.tatsuName)} · ${esc(focused.hyperName)}</span>
        ${focused.healOnHyper ? '<span class="tag tag-emerald" style="font-size:0.6rem;padding:1px 6px;">💖 +48 Team Heal</span>' : ''}
        ${focused.dualShot ? '<span class="tag tag-crimson" style="font-size:0.6rem;padding:1px 6px;">🔫 Dual-Shot + Tele</span>' : ''}
        ${focused.maxJumps >= 3 ? '<span class="tag tag-violet" style="font-size:0.6rem;padding:1px 6px;">🦇 3× Air Jump</span>' : ''}
        ${focused.blockChipMult ? '<span class="tag tag-emerald" style="font-size:0.6rem;padding:1px 6px;">🛡️ Armor Guard</span>' : ''}
      `;
    }
  }

  function mountSelectScreen() {
    if (selectClosed) return;
    container.innerHTML = `
      <div class="modal-card mg-card mg-cute-stage mvc2-select-card" style="animation:none !important;">
        <style>
          .modal-card.mg-cute-stage.mvc2-select-card,
          body.velvet-fs-active .modal-card.mg-cute-stage.mvc2-select-card,
          body.velvet-immersive-fs .modal-card.mg-cute-stage.mvc2-select-card {
            animation: none !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            gap: 6px !important;
            width: min(98vw, 1280px) !important;
            max-width: min(98vw, 1280px) !important;
            max-height: none !important;
            padding: 9px 14px 10px !important;
            overflow: visible !important;
            box-sizing: border-box !important;
            border: 2px solid rgba(251, 191, 36, 0.84) !important;
            background: linear-gradient(155deg, rgba(36, 10, 56, 0.99), rgba(10, 8, 28, 0.99)) !important;
          }
          body.device-xbox .modal-card.mg-cute-stage.mvc2-select-card,
          body.tv-mode .modal-card.mg-cute-stage.mvc2-select-card {
            width: 100vw !important;
            max-width: 100vw !important;
            height: 100dvh !important;
            max-height: 100dvh !important;
            margin: 0 !important;
            padding: 10px clamp(16px, 2.5vw, 36px) 12px !important;
            border-radius: 0 !important;
            border: none !important;
            justify-content: center !important;
            justify-content: safe center !important;
            gap: 6px !important;
          }
          .mvc2-select-card .btn-xs,
          .mvc2-select-card .btn-sm {
            min-height: 26px !important;
            padding: 3px 10px !important;
            font-size: 0.72rem !important;
            line-height: 1.15 !important;
          }
          .mvc2-prompt-bar {
            text-align: center;
            padding: 4px 10px;
            border-radius: 8px;
            background: rgba(250, 204, 21, 0.14);
            border: 1px solid rgba(250, 204, 21, 0.48);
            font-size: 0.74rem;
            font-weight: 800;
            color: #fef08a;
            flex-shrink: 0;
          }
          .mvc2-prompt-bar.is-evil {
            background: rgba(225, 29, 72, 0.18);
            border-color: rgba(251, 113, 133, 0.58);
            color: #fecdd3;
          }
          .mvc2-vs-bar {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto minmax(0, 1fr) minmax(0, 1fr);
            gap: 6px;
            align-items: stretch;
            flex-shrink: 0;
          }
          .mvc2-slot-card {
            cursor: pointer;
            min-width: 0;
            padding: 5px 8px;
            border-radius: 10px;
            border: 2px solid rgba(255, 255, 255, 0.18);
            background: rgba(16, 8, 30, 0.78);
            transition: border-color 0.12s ease, background 0.12s ease;
          }
          .mvc2-slot-card.is-locked {
            border-color: #4ade80;
          }
          .mvc2-slot-card.is-active {
            border-color: #fde047;
            background: rgba(234, 179, 8, 0.22);
            box-shadow: 0 0 12px rgba(250, 204, 21, 0.32);
          }
          .mvc2-slot-card.is-active.is-evil {
            border-color: #fb7185;
            background: rgba(159, 18, 57, 0.34);
            box-shadow: 0 0 12px rgba(244, 63, 94, 0.38);
          }
          .mvc2-roster-grid {
            display: grid;
            grid-template-columns: repeat(7, minmax(0, 1fr));
            gap: 6px;
            width: 100%;
            flex-shrink: 0;
          }
          .mvc2-tile {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            min-width: 0;
            padding: 6px 4px 5px;
            border-radius: 10px;
            border: 1.5px solid rgba(255, 255, 255, 0.16);
            background: linear-gradient(155deg, rgba(30, 14, 52, 0.9), rgba(14, 8, 30, 0.94));
            cursor: pointer;
            text-align: center;
            color: #fff;
            font-family: inherit;
            outline: none;
            transition: transform 0.08s ease, border-color 0.08s ease, box-shadow 0.08s ease;
          }
          .mvc2-tile.is-picked {
            border-color: #4ade80;
            border-width: 2px;
          }
          .mvc2-tile.is-cur {
            border: 2.5px solid #fde047;
            background: linear-gradient(155deg, rgba(250, 204, 21, 0.28), rgba(91, 33, 182, 0.56));
            box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.32), 0 0 16px rgba(250, 204, 21, 0.52);
            transform: scale(1.035);
            z-index: 2;
          }
          .mvc2-tile.is-cur.is-cur-evil {
            border-color: #fb7185;
            background: linear-gradient(155deg, rgba(244, 63, 94, 0.32), rgba(88, 28, 135, 0.56));
            box-shadow: 0 0 0 2px rgba(251, 113, 133, 0.35), 0 0 16px rgba(244, 63, 94, 0.58);
          }
          .mvc2-tile-av > div {
            width: clamp(34px, 5.6dvh, 46px) !important;
            height: clamp(34px, 5.6dvh, 46px) !important;
          }
          .mvc2-tile-cur {
            position: absolute;
            top: 3px;
            left: 3px;
            display: none;
            padding: 0 4px;
            border-radius: 4px;
            background: #fde047;
            color: #14081c;
            font-size: 0.54rem;
            font-weight: 900;
            line-height: 1.3;
            letter-spacing: 0.02em;
          }
          .mvc2-tile.is-cur-evil .mvc2-tile-cur {
            background: #fb7185;
            color: #fff;
          }
          .mvc2-tile-badges {
            position: absolute;
            top: 3px;
            right: 3px;
            display: flex;
            gap: 2px;
          }
          .mvc2-b {
            padding: 0 4px;
            border-radius: 4px;
            font-size: 0.54rem;
            font-weight: 900;
            line-height: 1.3;
          }
          .mvc2-b-p1 { background: #facc15; color: #111; }
          .mvc2-b-p2 { background: #ec4899; color: #fff; }
          .mvc2-b-e1 { background: #e11d48; color: #fff; }
          .mvc2-b-e2 { background: #9333ea; color: #fff; }
          .mvc2-tile-name {
            font-weight: 900;
            font-size: clamp(0.64rem, 0.95vw, 0.74rem);
            line-height: 1.12;
            color: #fff8dc;
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .mvc2-tile-role {
            font-size: clamp(0.54rem, 0.78vw, 0.61rem);
            color: #c4b5fd;
            line-height: 1.08;
            max-width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .mvc2-footer-bar {
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 6px 10px;
            border-radius: 9px;
            background: rgba(12, 6, 26, 0.88);
            border: 1px solid rgba(251, 191, 36, 0.34);
            flex-shrink: 0;
          }
          @media (max-width: 720px) {
            .mvc2-vs-bar { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .mvc2-vs-mid { display: none !important; }
          }
          @media (max-width: 680px) {
            .mvc2-roster-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; }
          }
        </style>

        <div class="between" style="gap:6px;flex-wrap:wrap;flex-shrink:0;">
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-gold" style="font-size:0.68rem;">⚡🥊 MARVEL VS. CAPCOM 2 · 14-FIGHTER 2v2</span>
            <span class="tag ${aiProf.tierCls}" style="font-size:0.64rem;">${esc(aiProf.badge)}</span>
            <span class="tag tag-emerald" style="font-size:0.64rem;">💖 Shared Team HP (440)</span>
            <span id="mvc-ai-pill-slot">${
              getActivePartyContext().hasHumanPartner
                ? `<span class="tag tag-emerald" style="font-size:0.64rem;">🌐 Party ${esc(getActivePartyContext().formatLabel)}</span>`
                : renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally' })
            }</span>
          </div>
          <div class="row" style="gap:5px;">
            <button type="button" id="mvc-quick-fight" class="btn btn-gold btn-sm" style="font-weight:900;box-shadow:0 0 12px rgba(250,204,21,0.5);">⚡ Fight [Start / Y]</button>
            <button type="button" id="mvc-rand-my-duo" class="btn btn-gold btn-xs" title="Play Random Fighters — rolls brand-new random P1 & P2 fighters now AND on every Requeue!">🎲 Random Fighters</button>
            <button type="button" id="mvc-rand-evil" class="btn btn-primary btn-xs">🎲 Rand Evil [X]</button>
            <button type="button" id="mvc-undo-pick" class="btn btn-ghost btn-xs" style="display:none;">↩ Undo [B]</button>
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div id="mvc-select-prompt" class="mvc2-prompt-bar"></div>
        ${!getActivePartyContext().hasHumanPartner ? `<div style="flex-shrink:0;">${renderAiFlirtBannerCardHtml({ mode: 'select', compact: true })}</div>` : ''}

        <!-- COMPACT 4-SLOT VS BANNER (NEVER WRAPS ON XBOX/TV/DESKTOP!) -->
        <div class="mvc2-vs-bar">
          <div id="mvc-slot-p1" data-mvc-slot="p1" class="mvc2-slot-card"></div>
          <div id="mvc-slot-p2" data-mvc-slot="p2" class="mvc2-slot-card"></div>
          <div class="mvc2-vs-mid" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 4px;">
            <div style="font-size:1.1rem;font-weight:900;color:#fde047;text-shadow:0 0 10px rgba(250,204,21,0.85);line-height:1;">VS</div>
            <div style="font-size:0.58rem;color:#cbd5e1;font-weight:800;">2v2</div>
          </div>
          <div id="mvc-slot-e1" data-mvc-slot="e1" class="mvc2-slot-card"></div>
          <div id="mvc-slot-e2" data-mvc-slot="e2" class="mvc2-slot-card"></div>
        </div>

        <!-- ALL 14 FIGHTERS IN A CRISP 7x2 ARCADE GRID (100% VISIBLE AT ONCE ON XBOX!) -->
        <div id="mvc-roster-grid" class="mvc2-roster-grid" role="listbox" aria-label="Marvel vs Capcom 2 Fighters">
          ${MVC2_FIGHTER_ROSTER.map((f, idx) => `
            <button type="button" class="mvc2-tile" data-mvc-idx="${idx}" role="option" aria-selected="false">
              <span class="mvc2-tile-cur"></span>
              <div class="mvc2-tile-badges"></div>
              <div class="mvc2-tile-av">${renderMvcAvatarHtml(f, 44, false)}</div>
              <div class="mvc2-tile-name">${f.icon} ${esc(f.name)}</div>
              <div class="mvc2-tile-role">${esc(f.role)}</div>
            </button>
          `).join('')}
        </div>

        <!-- SLIM BOTTOM FIGHTER DETAIL + XBOX CONTROLS STRIP -->
        <div class="mvc2-footer-bar">
          <div id="mvc-focused-kit" class="row" style="gap:6px;align-items:center;flex-wrap:wrap;min-width:0;"></div>
          <div style="font-size:0.65rem;color:#cbd5e1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
            <span>🎮 <strong>D-Pad / L-Stick</strong> 7×2 Grid · <strong>[A / Enter]</strong> Pick · <strong>[B / Bksp]</strong> Undo · <strong>[X]</strong> Random Evil · <strong>[LB/RB]</strong> Cycle Evil · <strong>[Start / Y]</strong> ⚡ Fight!</span>
          </div>
        </div>
      </div>
    `;

    // Cache DOM refs ONCE for zero-flash in-place updates
    promptEl = document.getElementById('mvc-select-prompt');
    undoBtnEl = document.getElementById('mvc-undo-pick');
    inspectorEl = document.getElementById('mvc-focused-kit');
    gridElRef = document.getElementById('mvc-roster-grid');
    slotCardEls.p1 = document.getElementById('mvc-slot-p1');
    slotCardEls.p2 = document.getElementById('mvc-slot-p2');
    slotCardEls.e1 = document.getElementById('mvc-slot-e1');
    slotCardEls.e2 = document.getElementById('mvc-slot-e2');

    tileEls.length = 0;
    tileBadgeEls.length = 0;
    tileCursorEls.length = 0;
    tileBadgeSigs.length = 0;
    container.querySelectorAll('[data-mvc-idx]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-mvc-idx'));
      tileEls[idx] = btn;
      tileBadgeEls[idx] = btn.querySelector('.mvc2-tile-badges');
      tileCursorEls[idx] = btn.querySelector('.mvc2-tile-cur');
      tileBadgeSigs[idx] = '';
      btn.addEventListener('mouseenter', () => {
        if (!selectClosed && cursor !== idx) {
          cursor = idx;
          syncSelectUi();
        }
      });
      btn.addEventListener('click', () => {
        cursor = idx;
        confirmCursorPick(idx, false);
        if (!getActivePartyContext().hasHumanPartner) {
          announceAiHeroPickFlirt({ heroName: MVC2_FIGHTER_ROSTER[idx]?.name || '' });
        }
      });
    });

    container.querySelectorAll('[data-mvc-slot]').forEach((el) => {
      const slotKey = el.getAttribute('data-mvc-slot');
      el.addEventListener('click', () => {
        if (slotKey === 'p1') { p1Pick = null; activeSlot = 'p1'; }
        else if (slotKey === 'p2') { p2Pick = null; activeSlot = 'p2'; }
        else if (slotKey === 'e1') { activeSlot = 'e1'; cursor = e1Idx; }
        else if (slotKey === 'e2') { activeSlot = 'e2'; cursor = e2Idx; }
        audio.playClick();
        syncSelectUi();
      });
    });

    document.getElementById('mvc-quick-fight')?.addEventListener('click', () => launchFromSelect(true));
    document.getElementById('mvc-rand-my-duo')?.addEventListener('click', () => {
      if (selectClosed) return;
      const i1 = Math.floor(Math.random() * MVC2_FIGHTER_ROSTER.length);
      const pool2 = MVC2_FIGHTER_ROSTER.map((_, i) => i).filter((i) => i !== i1);
      const i2 = pool2[Math.floor(Math.random() * pool2.length)] ?? ((i1 + 1) % MVC2_FIGHTER_ROSTER.length);
      const [ne1, ne2] = pickRandomEvilPair(i1, i2);
      try {
        localStorage.setItem(MVC2_LAST_PAIR_KEY, JSON.stringify({ p1Id: 'random', p2Id: 'random', lastRolledP1: i1, lastRolledP2: i2 }));
      } catch {}
      teardownSelect();
      audio.playArcadeFoley('hyper_beam');
      startMvc2Battle({
        p1: MVC2_FIGHTER_ROSTER[i1],
        p2: MVC2_FIGHTER_ROSTER[i2],
        e1: MVC2_FIGHTER_ROSTER[ne1],
        e2: MVC2_FIGHTER_ROSTER[ne2]
      });
    });
    document.getElementById('mvc-rand-evil')?.addEventListener('click', randomizeEvilDuo);
    undoBtnEl?.addEventListener('click', undoSelectStep);

    syncSelectUi();
  }

  const onSelectKeyDown = (e) => {
    if (selectClosed) return;
    const k = e.key.toLowerCase();
    if (e.key === 'ArrowLeft' || k === 'a') { e.preventDefault(); moveSelectCursor('LEFT'); }
    else if (e.key === 'ArrowRight' || k === 'd') { e.preventDefault(); moveSelectCursor('RIGHT'); }
    else if (e.key === 'ArrowUp' || k === 'w') { e.preventDefault(); moveSelectCursor('UP'); }
    else if (e.key === 'ArrowDown' || k === 's') { e.preventDefault(); moveSelectCursor('DOWN'); }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); confirmCursorPick(cursor, false); }
    else if (e.key === 'Backspace') { e.preventDefault(); undoSelectStep(); }
    else if (k === 'r' || k === 'x') { e.preventDefault(); randomizeEvilDuo(); }
    else if (k === 'y' || k === 'f') { e.preventDefault(); launchFromSelect(true); }
  };
  window.addEventListener('keydown', onSelectKeyDown);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (selectClosed) return;
      if (btn === 'LEFT' || btn === 'RIGHT' || btn === 'UP' || btn === 'DOWN') {
        moveSelectCursor(btn);
      } else if (btn === 'A') {
        confirmCursorPick(cursor, slot === 1);
      } else if (btn === 'B') {
        undoSelectStep();
      } else if (btn === 'X') {
        randomizeEvilDuo();
      } else if (btn === 'LB') {
        e1Idx = (e1Idx + 1) % MVC2_FIGHTER_ROSTER.length;
        audio.playClick();
        syncSelectUi();
      } else if (btn === 'RB') {
        e2Idx = (e2Idx + 1) % MVC2_FIGHTER_ROSTER.length;
        audio.playClick();
        syncSelectUi();
      } else if (btn === 'Y' || btn === 'PAUSE') {
        launchFromSelect(true);
      }
    },
    { dasMs: 220, arrMs: 95, consumeRb: true, suppressRightStickScroll: true }
  );

  const unsubMvcAiComp = onAiCompanionChange(() => {
    const slot = document.getElementById('mvc-ai-pill-slot');
    if (slot && !getActivePartyContext().hasHumanPartner) {
      slot.innerHTML = renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally' });
    }
  });

  function teardownSelect() {
    if (selectClosed) return;
    selectClosed = true;
    try { unsubMvcAiComp(); } catch {}
    window.removeEventListener('keydown', onSelectKeyDown);
    gamepad.setMinigameHandler(null);
  }

  activeArena1Cleanup = () => {
    teardownSelect();
  };

  mountSelectScreen();
  if (!getActivePartyContext().hasHumanPartner) {
    announceAiLobbyFlirt({ gameTitle: 'Velvet vs Shadow' });
  }

  // =========================================================================
  // MvC2 2v2 LIVE ARENA BATTLE (KEEPS SHARED TEAM HEALTH `mvcTeamHp` INTACT!)
  // =========================================================================
  function startMvc2Battle(selection) {
    const p1Spec = selection.p1 || MVC2_FIGHTER_ROSTER[0];
    const p2Spec = selection.p2 || MVC2_FIGHTER_ROSTER[1];
    const e1Spec = selection.e1 || MVC2_FIGHTER_ROSTER[5];
    const e2Spec = selection.e2 || MVC2_FIGHTER_ROSTER[6];
    const mvcComboKey = `${p1Spec.id || p1Spec.name}+${p2Spec.id || p2Spec.name}`;
    const mvcComboLabel = `${p1Spec.icon || '⚡'} ${p1Spec.name} + ${p2Spec.icon || '⚡'} ${p2Spec.name}`;
    const mvcComboEntry = typeof getComboMmr === 'function' ? getComboMmr(mvcComboKey, mvcComboLabel) : null;
    const mvcTeamMmr = Math.round(Number(mvcComboEntry?.mmr || baseMvcMmr));
    const mvcDelta = Number(opts?.mmrMatchup?.delta || 0);
    aiProf = getArenaAiProfile(Math.max(600, Math.min(2400, mvcTeamMmr + mvcDelta)));

    const W = 880;
    const PLAY_H = 398;
    const BAR_H = 26;
    const H = PLAY_H + BAR_H;
    const FLOOR_Y = 352;

    // Classic Arcade Neutral Spacing Physics Constants (crisp, deliberate SF / MvC pacing!)
    const MVC_GROUND_SPEED = 218;
    const MVC_AIR_SPEED = 186;
    const MVC_JUMP_VY = 460;
    const MVC_AI_JUMP_VY = 448;
    const MVC_GRAVITY = 980;
    const MVC_DASH_SPEED = 350;
    const MVC_TELEPORT_DIST = 96;
    const MVC_TATSU_SPEED = 268;
    const MVC_DP_VX = 130;
    const MVC_DP_VY = 530;

    const MAX_MVC_TEAM_HP = 440;
    const mvcTeamHp = { blue: MAX_MVC_TEAM_HP, red: MAX_MVC_TEAM_HP };

    const makeFighter = (id, team, x, spec, displayName) => ({
      id,
      team,
      x,
      y: FLOOR_Y,
      vx: 0,
      vy: 0,
      facing: team === 'blue' ? 1 : -1,
      hp: MAX_MVC_TEAM_HP,
      maxHp: MAX_MVC_TEAM_HP,
      atkT: 0,
      atkKind: '',
      hitStun: 0,
      invulnT: 0,
      dashCd: 0,
      projCd: 0,
      shoryuT: 0,
      tatsuT: 0,
      tatsuHitCd: 0,
      blocking: false,
      blockStartTs: 0,
      dirHist: [],
      lastDir: 5,
      jumps: spec.maxJumps || 2,
      maxJumps: spec.maxJumps || 2,
      colA: team === 'red' ? '#fda4af' : spec.colA,
      colB: team === 'red' ? (id === 'e1' ? '#be123c' : '#6b21a8') : spec.colB,
      accent: spec.accent || '#fef08a',
      projCol: team === 'red' ? '#f43f5e' : spec.projCol || '#38bdf8',
      hyperCol: team === 'red' ? '#e11d48' : spec.hyperCol || '#38bdf8',
      spdMult: spec.spd || 1,
      dmgMult: spec.dmg || 1,
      jumpMult: spec.jump || 1,
      projSpd: spec.projSpd || 1,
      meleeReach: spec.meleeReach || 1,
      dualShot: Boolean(spec.dualShot),
      heavyProj: Boolean(spec.heavyProj),
      teleportDash: Boolean(spec.teleportDash),
      blockChipMult: spec.blockChipMult ?? 0.28,
      healOnHyper: spec.healOnHyper || 0,
      projName: spec.projName || '🔥 HADOUKEN!',
      exProjName: spec.exProjName || '🔥 EX HADOUKEN!!',
      dpName: spec.dpName || '🐉 SHORYUKEN!!',
      tatsuName: spec.tatsuName || '🌪️ TATSUMAKI!!',
      hyperName: spec.hyperName || '⚡ SHINKU HADOUKEN HYPER!!',
      spec,
      name: displayName,
      acc: spec.acc || 'crown',
      aiCd: 0.35 + Math.random() * 0.4
    });

    const fighters = [
      makeFighter('p1', 'blue', 190, p1Spec, p1Spec.short || p1Spec.name),
      makeFighter('p2', 'blue', 120, p2Spec, p2Spec.short || p2Spec.name),
      makeFighter('e1', 'red', 690, e1Spec, e1Spec.evilShort || e1Spec.evilName),
      makeFighter('e2', 'red', 760, e2Spec, e2Spec.evilShort || e2Spec.evilName)
    ];

    function syncMvcTeamHp() {
      fighters.forEach((f) => {
        f.hp = mvcTeamHp[f.team];
        f.maxHp = MAX_MVC_TEAM_HP;
      });
    }
    function damageMvcTeam(team, dmg) {
      mvcTeamHp[team] = Math.max(0, mvcTeamHp[team] - dmg);
      syncMvcTeamHp();
    }

    // Numpad motion-input buffer relative to facing (6=Fwd, 4=Back, 2=Down, 3=Down-Fwd, 1=Down-Back, 8=Up)
    function recordDir(f, ix, iy, now) {
      const fx = ix * f.facing;
      let d = 5;
      if (iy > 0.35) d = fx > 0.3 ? 3 : fx < -0.3 ? 1 : 2;
      else if (iy < -0.35) d = fx > 0.3 ? 9 : fx < -0.3 ? 7 : 8;
      else d = fx > 0.3 ? 6 : fx < -0.3 ? 4 : 5;
      if (d !== f.lastDir) {
        f.lastDir = d;
        f.dirHist.push({ d, ts: now });
        if (f.dirHist.length > 14) f.dirHist.shift();
        if (d === 4 || d === 1) f.blockStartTs = now;
      }
      f.blocking = (d === 4 || d === 1) && f.y >= FLOOR_Y - 2 && f.atkT <= 0 && f.tatsuT <= 0 && f.shoryuT <= 0;
    }

    function hasMotion(f, seq, windowMs = 460) {
      const now = performance.now();
      const recent = f.dirHist.filter((e) => now - e.ts <= windowMs).map((e) => e.d);
      let si = 0;
      for (let i = 0; i < recent.length; i++) {
        if (recent[i] === seq[si]) {
          si += 1;
          if (si === seq.length) return true;
        }
      }
      return false;
    }

    let blueHyper = 35;
    let redHyper = 20;
    let comboCount = 0;
    let comboTimer = 0;
    let hitstopT = 0;
    let projectiles = []; // { x, y, vx, team, col, big, dmg, life }
    let hyperBeams = []; // { y, team, col, life }
    let sparks = [];
    let callouts = [];
    let animT = 0;
    let paused = false;
    let finished = false;
    let p2HumanTs = 0;
    let lastTs = performance.now();
    let raf = null;
    const keys = {};

    function addSpark(x, y, col, n = 10) {
      for (let i = 0; i < n; i++) {
        if (sparks.length > 64) sparks.shift();
        const a = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 230;
        sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 50, col, size: 3.5 + Math.random() * 3.5, life: 1 });
      }
    }
    function addCall(text, x, y, col = '#fef08a') {
      callouts.push({ text, x, y, col, life: 1.15 });
    }

    let mvcRings = [];
    let mvcBursts = [];
    let mvcSpeedLines = 0;
    let mvcHitFlash = 0;
    const [mvcEvil1, mvcEvil2] = getEvilRivalDuo('arcade_mvc2', charDef?.id || 'graxdre');
    const mvcHype = createAllyHypeSession({
      allyName: charDef?.name || p2Name || p2Spec.name,
      allyIcon: '🥊',
      allyCharId: charDef?.id || null,
      enemyName: mvcEvil1?.name || e1Spec?.name || 'Elena Vance',
      enemyIcon: mvcEvil1?.flag || e1Spec?.icon || '⚔️',
      enemyCharId: mvcEvil1?.voiceCharId || mvcEvil1?.id || null,
      enemies: [mvcEvil1, mvcEvil2],
      isAiAlly: !coop,
      gameId: 'arcade_mvc2',
      rapidWindowMs: 7000
    });

    function applyFighterHit(attacker, foe, rawDmg, kbX, kbY, label, stunSec = 0.26, unblockable = false) {
      if (foe.hp <= 0 || foe.invulnT > 0) return false;
      const now = performance.now();
      // Classic Street Fighter Block / Perfect Parry!
      if (!unblockable && foe.blocking) {
        const parry = now - foe.blockStartTs < 200;
        if (parry) {
          if (foe.team === 'blue') blueHyper = Math.min(100, blueHyper + 18);
          else redHyper = Math.min(100, redHyper + 14);
          mvcRings.push({ x: foe.x, y: foe.y - 26, r: 8, maxR: 72, col: '#38bdf8', life: 0.95 });
          addCall('🛡️ PERFECT PARRY!!', foe.x, foe.y - 54, '#bae6fd');
          if (foe.team === 'blue') {
            mvcHype.setAllyInfo({ isAi: !coop && performance.now() - p2HumanTs > 6000 });
            mvcHype.onGoodMove({ kind: 'block', bannerTitle: '🛡️ PERFECT PARRY!!', bannerSub: 'Frame-perfect guard!', bannerTone: 'emerald' });
          }
          audio.playArcadeFoley('parry_clang');
          hitstopT = 0.05;
          return true;
        }
        damageMvcTeam(foe.team, Math.max(2, Math.round(rawDmg * (foe.blockChipMult ?? 0.28))));
        foe.vx = attacker.facing * 90;
        addSpark(foe.x, foe.y - 24, '#93c5fd', 6);
        addCall(foe.blockChipMult <= 0.15 ? '🛡️ ARMOR GUARD!' : '🛡️ BLOCKED', foe.x, foe.y - 44, '#93c5fd');
        audio.playClick();
        return true;
      }

      damageMvcTeam(foe.team, rawDmg);
      foe.hitStun = stunSec;
      foe.vx = kbX;
      foe.vy = kbY;
      hitstopT = Math.max(hitstopT, rawDmg >= 28 ? 0.055 : 0.025);
      const hitCol = attacker.team === 'blue' ? (attacker.projCol || '#fef08a') : '#fb7185';
      addSpark(foe.x, foe.y - 24, hitCol, rawDmg >= 26 ? 16 : 10);
      mvcRings.push({ x: foe.x, y: foe.y - 24, r: 8, maxR: rawDmg >= 26 ? 88 : 64, col: hitCol, life: 0.9 });
      mvcBursts.push({ x: foe.x, y: foe.y - 24, p: 0, col: hitCol });
      if (attacker.team === 'blue') {
        comboCount += 1;
        comboTimer = 2.2;
        const prevHyper = blueHyper;
        blueHyper = Math.min(100, blueHyper + (rawDmg >= 26 ? 18 : 13));
        if (prevHyper < 100 && blueHyper >= 100) {
          mvcHype.tactical('mvc_hyper_ready', { cooldownMs: 18000 });
        }
        if (comboCount >= 4) mvcSpeedLines = Math.max(mvcSpeedLines, 0.72);
        addCall(label || (comboCount >= 4 ? `⚡ ${comboCount} HIT COMBO!` : '💥 POW!'), foe.x, foe.y - 50, '#fef08a');
        if (comboCount === 5 || comboCount === 8 || comboCount === 12 || comboCount === 16) {
          mvcHype.setAllyInfo({ isAi: !coop && performance.now() - p2HumanTs > 6000 });
          mvcHype.onGoodMove({
            kind: 'combo',
            bannerTitle: comboCount >= 12 ? `🔥 ${comboCount}-HIT ULTRA COMBO!!` : `⚡ ${comboCount}-HIT COMBO!!`,
            bannerSub: `${p1Spec.name} & ${p2Spec.name} tearing up the arena!`,
            bannerTone: comboCount >= 12 ? 'legendary' : 'gold',
            forceFlirt: true
          });
        } else if (rawDmg >= 28) {
          mvcHype.setAllyInfo({ isAi: !coop && performance.now() - p2HumanTs > 6000 });
          mvcHype.onDamage({ amount: rawDmg, isFace: true, sourceName: attacker.name, singleThreshold: 28, burstThreshold: 55, massiveThreshold: 80 });
        }
      } else {
        redHyper = Math.min(100, redHyper + 11);
        if (foe.team === 'blue' && rawDmg >= 16) {
          mvcHype.coach('coach_mvc_unblocked_combo', { cooldownMs: 20000 });
        } else if (blueHyper >= 100) {
          mvcHype.coach('coach_mvc_holding_hyper', { cooldownMs: 24000 });
        }
      }
      screenPunch();
      return true;
    }

    // 🐉 Rising Uppercut / Shoryuken (→ ↓ ↘ + X/Y, or Up+Forward+X, or LB): Themed per Fighter!
    function doShoryuken(f) {
      if (finished || paused || f.hp <= 0 || f.hitStun > 0 || f.shoryuT > 0) return;
      f.shoryuT = 0.46;
      f.atkT = 0.44;
      f.atkKind = 'shoryu';
      f.invulnT = 0.34;
      f.vx = f.facing * Math.round(MVC_DP_VX * f.spdMult);
      f.vy = -Math.round(MVC_DP_VY * f.jumpMult);
      f.dirHist = [];
      const dpCol = f.team === 'blue' ? (f.projCol || '#fb923c') : '#fb7185';
      mvcSpeedLines = Math.max(mvcSpeedLines, 0.78);
      mvcRings.push({ x: f.x, y: f.y - 24, r: 10, maxR: 115, col: dpCol, life: 1.0 });
      addSpark(f.x, f.y - 26, dpCol, 16);
      addCall(f.dpName, f.x, f.y - 62, dpCol);
      audio.playArcadeFoley('shoryuken');
      const dpDmg = Math.round(35 * f.dmgMult);
      fighters.forEach((foe) => {
        if (foe.team !== f.team && foe.hp > 0 && Math.abs(foe.x - (f.x + f.facing * 32)) < 74 * f.meleeReach && Math.abs(foe.y - f.y) < 94) {
          applyFighterHit(f, foe, dpDmg, f.facing * 175, -420, f.dpName, 0.42);
        }
      });
    }

    // 🔥 Fighter-Themed Projectile / Hadouken (↓ ↘ → + X/Y, or quick Y)
    function fireHadou(f, isEx = false) {
      if (finished || paused || f.hp <= 0 || f.projCd > 0 || f.hitStun > 0) return;
      f.projCd = (isEx ? 0.56 : 0.68) / Math.max(0.85, Math.min(1.25, f.projSpd));
      f.atkT = 0.24;
      f.atkKind = 'hadou';
      f.dirHist = [];
      const pCol = isEx ? '#facc15' : f.projCol;
      const pSpd = (isEx ? 455 : 385) * f.projSpd;
      const baseDmg = Math.round((isEx ? 27 : 20) * f.dmgMult);
      if (f.dualShot) {
        // Deadpool rapid twin bullets!
        projectiles.push({
          x: f.x + f.facing * 34, y: f.y - 31, vx: f.facing * pSpd,
          team: f.team, col: pCol, big: isEx, dmg: Math.round(baseDmg * 0.62), life: 2.05
        });
        projectiles.push({
          x: f.x + f.facing * 14, y: f.y - 19, vx: f.facing * (pSpd * 1.06),
          team: f.team, col: '#fef08a', big: false, dmg: Math.round(baseDmg * 0.58), life: 2.05
        });
      } else {
        projectiles.push({
          x: f.x + f.facing * 32,
          y: f.y - 26,
          vx: f.facing * pSpd,
          team: f.team,
          col: pCol,
          big: isEx || f.heavyProj,
          dmg: baseDmg,
          life: 2.2
        });
      }
      mvcRings.push({ x: f.x + f.facing * 24, y: f.y - 26, r: 6, maxR: isEx || f.heavyProj ? 66 : 44, col: pCol, life: 0.75 });
      addCall(isEx ? f.exProjName : f.projName, f.x, f.y - 54, isEx ? '#fef08a' : pCol);
      audio.playArcadeFoley('hadouken');
    }

    // 🌪️ Fighter-Themed Hurricane Spin / Rush (↓ ↙ ← + B/X, or Back+B, or LT)
    function doTatsumaki(f) {
      if (finished || paused || f.hp <= 0 || f.hitStun > 0 || f.tatsuT > 0) return;
      f.tatsuT = 0.58;
      f.tatsuHitCd = 0;
      f.atkT = 0.58;
      f.atkKind = 'tatsu';
      f.vy = Math.min(f.vy, -96 * f.jumpMult);
      f.dirHist = [];
      addCall(f.tatsuName, f.x, f.y - 56, f.projCol || '#c4b5fd');
      audio.playArcadeFoley('tatsumaki');
    }

    // 🤼 SHOULDER THROW (Close + Forward + B)
    function tryThrow(f) {
      const foe = fighters.find((o) => o.team !== f.team && o.hp > 0 && Math.abs(o.x - f.x) < 62 && Math.abs(o.y - f.y) < 42);
      if (!foe) return false;
      f.atkT = 0.34;
      f.atkKind = 'throw';
      foe.x = Math.max(40, Math.min(W - 40, f.x + f.facing * 72));
      applyFighterHit(f, foe, Math.round(28 * f.dmgMult), f.facing * 270, -280, '🤼 SHOULDER THROW!', 0.4, true);
      audio.playArcadeFoley('melee_hit', 4);
      return true;
    }

    function strikeMelee(f) {
      if (finished || paused || f.hp <= 0 || f.atkT > 0 || f.hitStun > 0) return;
      // Check authentic Ryu Motion Inputs first!
      if (hasMotion(f, [6, 2, 3]) || hasMotion(f, [6, 2, 6]) || f.lastDir === 9) {
        doShoryuken(f);
        return;
      }
      if (hasMotion(f, [2, 3, 6]) || hasMotion(f, [2, 6])) {
        fireHadou(f, true);
        return;
      }
      if (hasMotion(f, [2, 1, 4]) || hasMotion(f, [2, 4])) {
        doTatsumaki(f);
        return;
      }

      // Crouch Sweep (Down + X) or Classic Air-Launcher Combo!
      const isSweep = f.lastDir === 2 || f.lastDir === 3 || f.lastDir === 1;
      f.atkT = isSweep ? 0.3 : 0.22;
      f.atkKind = isSweep ? 'sweep' : 'melee';
      const reach = f.meleeReach || 1;
      const hitX = f.x + f.facing * (isSweep ? 50 : 42) * reach;
      let landed = false;
      fighters.forEach((foe) => {
        if (foe.team !== f.team && foe.hp > 0 && Math.abs(foe.x - hitX) < 58 * reach && Math.abs(foe.y - f.y) < 62) {
          landed = true;
          applyFighterHit(
            f,
            foe,
            Math.round((isSweep ? 22 : 18) * f.dmgMult),
            f.facing * (isSweep ? 225 : 165),
            isSweep ? -160 : -250,
            isSweep ? '🦵 CR.HK SWEEP!' : null,
            isSweep ? 0.36 : 0.25
          );
          audio.playArcadeFoley('melee_hit', comboCount);
        }
      });
      if (!landed) audio.playArcadeFoley('dash_whoosh');
    }

    function dashOrKick(f) {
      if (finished || paused || f.hp <= 0 || f.hitStun > 0) return;
      if (hasMotion(f, [2, 1, 4]) || hasMotion(f, [2, 4]) || f.lastDir === 4 || f.lastDir === 1) {
        doTatsumaki(f);
        return;
      }
      if (f.lastDir === 6 && tryThrow(f)) return;
      if (f.dashCd > 0) return;
      f.dashCd = 0.85;
      if (f.teleportDash) {
        // Deadpool signature BAMF! teleport dash!
        addSpark(f.x, f.y - 20, '#f43f5e', 12);
        f.x = Math.max(40, Math.min(W - 40, f.x + f.facing * MVC_TELEPORT_DIST));
        f.invulnT = Math.max(f.invulnT, 0.26);
        addCall('💨 BAMF!', f.x, f.y - 46, '#fde047');
        mvcRings.push({ x: f.x, y: f.y - 20, r: 8, maxR: 58, col: '#f43f5e', life: 0.85 });
      } else {
        f.vx = f.facing * Math.round(MVC_DASH_SPEED * f.spdMult);
        addSpark(f.x, f.y - 20, f.colA, 8);
        mvcRings.push({ x: f.x, y: f.y - 20, r: 6, maxR: 48, col: f.colA, life: 0.8 });
      }
      audio.playArcadeFoley('dash_whoosh');
    }

    function triggerTeamHyper(team) {
      if (finished || paused) return;
      if (team === 'blue' && blueHyper < 100) return;
      if (team === 'red' && redHyper < 100) return;
      if (team === 'blue') blueHyper = 0;
      else redHyper = 0;

      const teamMembers = fighters.filter((f) => f.team === team && f.hp > 0);
      const lead = teamMembers[0];
      if (!lead) return;
      const beamCol = lead.hyperCol || (team === 'blue' ? '#38bdf8' : '#e11d48');
      hyperBeams.push({ y: lead.y - 26, team, col: beamCol, life: 0.85 });
      mvcSpeedLines = 1.45;
      mvcHitFlash = 0.65;
      hitstopT = 0.08;
      mvcRings.push({ x: lead.x, y: lead.y - 26, r: 16, maxR: 220, col: beamCol, life: 1.1 });
      screenPunch();
      screenAuraFlash(team === 'blue' ? 'gold' : 'crimson');
      audio.playArcadeFoley('hyper_beam');
      addCall(team === 'blue' ? lead.hyperName : `😈 DARK ${lead.hyperName}`, W / 2, 124, '#fef08a');
      if (team === 'blue') {
        mvcHype.setAllyInfo({ isAi: !coop && performance.now() - p2HumanTs > 6000 });
        mvcHype.onGoodMove({
          kind: 'big_play',
          bannerTitle: `⚡ ${lead.hyperName}!!`,
          bannerSub: 'TEAM HYPER COMBO FINISH!',
          bannerTone: 'legendary',
          forceFlirt: true
        });
      }

      // Team Heal Spark passive (e.g. GraxDRE heals Shared Team HP on Hyper!)
      const totalHeal = teamMembers.reduce((sum, m) => sum + (m.healOnHyper || 0), 0);
      if (totalHeal > 0) {
        mvcTeamHp[team] = Math.min(MAX_MVC_TEAM_HP, mvcTeamHp[team] + totalHeal);
        syncMvcTeamHp();
        addCall(`💖 +${totalHeal} TEAM HEAL SPARK!`, lead.x, lead.y - 68, '#86efac');
      }

      const foeTeam = team === 'blue' ? 'red' : 'blue';
      const hyperDmg = Math.round(92 * (0.6 + lead.dmgMult * 0.4));
      damageMvcTeam(foeTeam, hyperDmg);
      fighters.forEach((foe) => {
        if (foe.team !== team && foe.hp > 0) {
          foe.vy = -345;
          foe.hitStun = 0.5;
          addSpark(foe.x, foe.y - 24, '#fef08a', 18);
        }
      });
    }

    container.innerHTML = `
      <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(251,191,36,0.78);background:linear-gradient(155deg, rgba(38,10,48,0.99), rgba(12,6,26,0.99));">
        <div class="between" style="margin-bottom:5px;gap:8px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
              <span class="tag tag-gold">⚡🥊 MARVEL VS. CAPCOM 2 · ALL-4-IN-ARENA 2v2!</span>
              <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
              <span class="tag tag-emerald" id="mvc-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
            </div>
            <div class="row" style="gap:8px;align-items:center;margin-top:4px;flex-wrap:wrap;">
              ${renderMvcAvatarHtml(p1Spec, 28, false)}
              ${renderMvcAvatarHtml(p2Spec, 28, false)}
              <h2 style="margin:0;font-size:1.05rem;">${esc(p1Spec.name)} &amp; ${esc(p2Spec.name)} <span style="color:#fde047;">vs.</span> 😈 ${esc(e1Spec.evilName)} &amp; ${esc(e2Spec.evilName)}</h2>
              ${renderMvcAvatarHtml(e1Spec, 28, true)}
              ${renderMvcAvatarHtml(e2Spec, 28, true)}
            </div>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" id="mvc-change-team" class="btn btn-primary btn-xs">🎭 Change Fighters</button>
            <button type="button" id="mvc-finish-now" class="btn btn-ghost btn-xs">✓ Wrap Bout</button>
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        ${renderMgQolToolbarHtml()}

        <div class="mg-hud" style="margin-bottom:5px;">
          <div class="metric-pill">💖 Shared Blue HP: <strong id="mvc-bhp" style="color:#9cf5d2;">440</strong></div>
          <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">😈 Shared Evil HP: <strong id="mvc-rhp" style="color:#ff85a2;">440</strong></div>
          <div class="metric-pill">⚡ Shared Hyper: <strong id="mvc-hyp" style="color:var(--gold-soft);">35%</strong></div>
          <div class="metric-pill">🔥 Combo: <strong id="mvc-combo">0</strong></div>
        </div>

        <canvas id="mvc2-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(251,191,36,0.62);"></canvas>

        <div class="between" style="margin-top:6px;gap:6px;flex-wrap:wrap;">
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <button type="button" id="mvc-b-atk" class="btn btn-gold btn-xs">🥊 Combo / Sweep [X/J]</button>
            <button type="button" id="mvc-b-proj" class="btn btn-primary btn-xs">${esc(p1Spec.projName)} [↓↘→+X / Y]</button>
            <button type="button" id="mvc-b-dp" class="btn btn-gold btn-xs">${esc(p1Spec.dpName)} [→↓↘+X / LB]</button>
            <button type="button" id="mvc-b-tatsu" class="btn btn-primary btn-xs">${esc(p1Spec.tatsuName)} [↓↙←+B / LT]</button>
            <button type="button" id="mvc-b-hyper" class="btn btn-gold btn-xs">${esc(p1Spec.hyperName)} [RB / Space]</button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('mvc2-canvas');
    const ctx = canvas.getContext('2d');
    const bhpEl = document.getElementById('mvc-bhp');
    const rhpEl = document.getElementById('mvc-rhp');
    const hypEl = document.getElementById('mvc-hyp');
    const comboEl = document.getElementById('mvc-combo');
    const mvcSeatEl = document.getElementById('mvc-p2-seat');
    let lastMvcHudSig = '';

    function finish() {
      if (finished) return;
      finished = true;
      cleanupArena2v2Part1();
      const bTotal = mvcTeamHp.blue;
      const rTotal = mvcTeamHp.red;
      const won = bTotal >= rTotal;
      const pct = Math.min(100, Math.max(44, Math.round((won ? 76 : 44) + (bTotal / MAX_MVC_TEAM_HP) * 24)));
      if (won) {
        mvcHype.onVictory();
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 30);
      }
      onComplete?.({
        pct,
        grade: gradeFromScore(pct),
        won,
        mmrComboKey: mvcComboKey,
        mmrComboLabel: mvcComboLabel,
        outcomeSummary: won
          ? `${p1Spec.name} & ${p2Spec.name} KO'd ${e1Spec.evilName} & ${e2Spec.evilName} (${comboCount}-hit combo, ${Math.round(bTotal)} HP left)!`
          : `${e1Spec.evilName} & ${e2Spec.evilName} survived with ${Math.round(rTotal)} HP — time for a rematch!`,
        streak: comboCount,
        coopBonus: true,
        practiceMode: getMinigameAssists().practiceMode
      });
    }

    const unbindQol = bindMgQolToolbar(container, {
      gameId: 'arcade_mvc2',
      gameTitle: `MvC2 2v2: ${p1Spec.name} & ${p2Spec.name}`,
      charId: charDef?.id || '',
      onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
      onRestart: () => mountMvc2Arena2v2(container, { ...opts, _mvcSelection: selection }),
      onTeamBoost: () => {
        mvcTeamHp.blue = Math.min(MAX_MVC_TEAM_HP, mvcTeamHp.blue + 80);
        syncMvcTeamHp();
        blueHyper = 100;
        triggerTeamHyper('blue');
      }
    });

    document.getElementById('mvc-change-team')?.addEventListener('click', () => {
      mountMvc2Arena2v2(container, { ...opts, _mvcSelection: null });
    });
    document.getElementById('mvc-b-atk')?.addEventListener('click', () => strikeMelee(fighters[0]));
    document.getElementById('mvc-b-proj')?.addEventListener('click', () => fireHadou(fighters[0], true));
    document.getElementById('mvc-b-dp')?.addEventListener('click', () => doShoryuken(fighters[0]));
    document.getElementById('mvc-b-tatsu')?.addEventListener('click', () => doTatsumaki(fighters[0]));
    document.getElementById('mvc-b-hyper')?.addEventListener('click', () => triggerTeamHyper('blue'));
    document.getElementById('mvc-finish-now')?.addEventListener('click', finish);

    const onKeyDown = (e) => {
      if (finished) return;
      const k = e.key.toLowerCase();
      if (k === 'p') { e.preventDefault(); container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      keys[k] = true; keys[e.key] = true;
      if (k === 'w') { if (fighters[0].jumps > 0) { fighters[0].vy = -Math.round(MVC_JUMP_VY * fighters[0].jumpMult); fighters[0].jumps -= 1; audio.playArcadeFoley('jump_boing'); } }
      else if (k === 'j') strikeMelee(fighters[0]);
      else if (k === 'k') fireHadou(fighters[0], hasMotion(fighters[0], [2, 3, 6]) || hasMotion(fighters[0], [2, 6]));
      else if (k === 'u') doShoryuken(fighters[0]);
      else if (k === 'i') doTatsumaki(fighters[0]);
      else if (k === 'l') dashOrKick(fighters[0]);
      else if (e.code === 'Space') { e.preventDefault(); triggerTeamHyper('blue'); }
      else if (e.key === 'ArrowUp') { p2HumanTs = performance.now(); if (fighters[1].jumps > 0) { fighters[1].vy = -Math.round(MVC_JUMP_VY * fighters[1].jumpMult); fighters[1].jumps -= 1; } }
      else if (e.code === 'Enter') { p2HumanTs = performance.now(); strikeMelee(fighters[1]); }
    };
    const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    gamepad.setMinigameHandler(
      (slot, btn) => {
        if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
        const actor = slot === 1 ? fighters[1] : fighters[0];
        if (slot === 1) p2HumanTs = performance.now();
        if (btn === 'A' && actor.jumps > 0) { actor.vy = -Math.round(MVC_JUMP_VY * actor.jumpMult); actor.jumps -= 1; audio.playArcadeFoley('jump_boing'); }
        else if (btn === 'X') strikeMelee(actor);
        else if (btn === 'Y') {
          if (hasMotion(actor, [6, 2, 3]) || hasMotion(actor, [6, 2, 6])) doShoryuken(actor);
          else fireHadou(actor, hasMotion(actor, [2, 3, 6]) || hasMotion(actor, [2, 6]));
        }
        else if (btn === 'B') dashOrKick(actor);
        else if (btn === 'LB') doShoryuken(actor);
        else if (btn === 'LT') doTatsumaki(actor);
        else if (btn === 'RB' || btn === 'RT') triggerTeamHyper('blue');
      },
      { dasMs: 9999, arrMs: 9999, consumeRb: true }
    );
    const unsubRemoteP2 = onRemoteP2Button((btn) => {
      p2HumanTs = performance.now();
      const actor = fighters[1];
      if (btn === 'A' && actor.jumps > 0) { actor.vy = -Math.round(MVC_JUMP_VY * actor.jumpMult); actor.jumps -= 1; }
      else if (btn === 'X') strikeMelee(actor);
      else if (btn === 'Y') fireHadou(actor, true);
      else if (btn === 'B') dashOrKick(actor);
      else if (btn === 'LB') doShoryuken(actor);
      else if (btn === 'LT') doTatsumaki(actor);
      else if (btn === 'RB' || btn === 'RT') triggerTeamHyper('blue');
    });

    function frame(ts) {
      if (finished) return;
      if (!canvas || !canvas.isConnected) { cleanupArena2v2Part1(); return; }
      const _raw = (ts - lastTs) / 1000;
      const rawDt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
      lastTs = ts;
      animT += rawDt;
      if (mvcRings.length > 28) mvcRings.splice(0, mvcRings.length - 28);
      if (sparks.length > 64) sparks.splice(0, sparks.length - 64);

      if (!paused) {
        if (hitstopT > 0) {
          hitstopT = Math.max(0, hitstopT - rawDt);
        } else {
          const dt = rawDt;
          if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) comboCount = 0; }
          const pad0 = gamepad.getLivePad(0);
          const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
          if (p2Ctrl.isHuman) p2HumanTs = performance.now();

          fighters.forEach((f, idx) => {
            if (f.hp <= 0) return;
            f.atkT = Math.max(0, f.atkT - dt);
            f.hitStun = Math.max(0, f.hitStun - dt);
            f.invulnT = Math.max(0, f.invulnT - dt);
            f.dashCd = Math.max(0, f.dashCd - dt);
            f.projCd = Math.max(0, f.projCd - dt);
            f.shoryuT = Math.max(0, f.shoryuT - dt);
            f.tatsuHitCd = Math.max(0, f.tatsuHitCd - dt);

            const onGround = f.y >= FLOOR_Y - 1.5;

            // Active Hurricane Kick / Signature Rush horizontal spin!
            if (f.tatsuT > 0) {
              f.tatsuT = Math.max(0, f.tatsuT - dt);
              f.vx = f.facing * Math.round(MVC_TATSU_SPEED * f.spdMult);
              f.vy = Math.min(0, f.vy * 0.85);
              if (f.tatsuHitCd <= 0) {
                fighters.forEach((foe) => {
                  if (foe.team !== f.team && foe.hp > 0 && Math.abs(foe.x - f.x) < 54 * f.meleeReach && Math.abs(foe.y - f.y) < 60) {
                    f.tatsuHitCd = 0.17;
                    applyFighterHit(f, foe, Math.round(14 * f.dmgMult), f.facing * 155, -185, f.tatsuName, 0.22);
                    audio.playArcadeFoley('melee_hit', comboCount + 1);
                  }
                });
              }
            } else if (f.hitStun <= 0 && f.shoryuT <= 0) {
              let ix = 0;
              let iy = 0;
              if (idx === 0) {
                ix = pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
                iy = pad0.ly || ((keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0));
                recordDir(f, ix, iy, ts);
              } else if (idx === 1 && p2Ctrl.isHuman) {
                ix = p2Ctrl.lx;
                iy = p2Ctrl.ly;
                recordDir(f, ix, iy, ts);
              } else {
                // Smart 2v2 Fighting AI (uses Uppercuts, Projectiles, Spins & Blocks!)
                const foe = fighters.find((o) => o.team !== f.team && o.hp > 0);
                if (foe) {
                  const dx = foe.x - f.x;
                  f.facing = dx >= 0 ? 1 : -1;
                  if (Math.abs(dx) > 64) ix = Math.sign(dx) * (f.team === 'red' ? aiProf.speedMult * 0.76 : 0.8);
                  f.aiCd -= dt;
                  if (f.aiCd <= 0) {
                    f.aiCd = Math.max(0.36, aiProf.thinkInterval * 0.86);
                    if (Math.abs(dx) < 66 && foe.y < FLOOR_Y - 35 && Math.random() < 0.45 * aiProf.skill) doShoryuken(f);
                    else if (Math.abs(dx) < 68) strikeMelee(f);
                    else if (Math.abs(dx) < 190 && Math.random() < 0.25 * aiProf.skill) doTatsumaki(f);
                    else if (Math.random() < 0.46 * aiProf.aggression) fireHadou(f, Math.random() < 0.35);
                    else if (Math.random() < 0.22 && f.jumps > 0) { f.vy = -Math.round(MVC_AI_JUMP_VY * f.jumpMult); f.jumps -= 1; }
                    if (f.team === 'red' && redHyper >= 100 && Math.random() < 0.5) triggerTeamHyper('red');
                  }
                }
              }
              if (Math.abs(ix) > 0.08) {
                const moveSpd = (onGround ? MVC_GROUND_SPEED : MVC_AIR_SPEED) * f.spdMult;
                const accel = onGround ? 14 : 9.5;
                f.vx += (ix * moveSpd - f.vx) * Math.min(1, dt * accel);
                // Auto-face nearest enemy when holding back to block!
                const nearestFoe = fighters.find((o) => o.team !== f.team && o.hp > 0);
                if (!f.blocking || !nearestFoe) f.facing = ix > 0 ? 1 : -1;
                else f.facing = nearestFoe.x >= f.x ? 1 : -1;
              } else {
                f.vx *= Math.pow(onGround ? 0.004 : 0.18, dt);
                const nearestFoe = fighters.find((o) => o.team !== f.team && o.hp > 0);
                if (nearestFoe) f.facing = nearestFoe.x >= f.x ? 1 : -1;
              }
            } else if (f.hitStun > 0) {
              // Smooth arcade knockback drag so hits stay in clean combo range
              f.vx *= Math.pow(onGround ? 0.08 : 0.42, dt);
            } else if (f.shoryuT > 0) {
              f.vx *= Math.pow(0.35, dt);
            }

            f.vy += MVC_GRAVITY * dt;
            f.x = Math.max(36, Math.min(W - 36, f.x + f.vx * dt));
            f.y += f.vy * dt;
            if (f.y >= FLOOR_Y) {
              f.y = FLOOR_Y;
              f.vy = 0;
              f.jumps = f.maxJumps;
            }
          });

          // Fighter-Themed Projectiles (Tatsumaki spins cleanly over/through projectiles!)
          for (let i = projectiles.length - 1; i >= 0; i--) {
            const pr = projectiles[i];
            pr.x += pr.vx * dt;
            pr.life -= dt;
            if (pr.x < -30 || pr.x > W + 30 || pr.life <= 0) { projectiles.splice(i, 1); continue; }
            const hit = fighters.find((f) => f.team !== pr.team && f.hp > 0 && f.tatsuT <= 0 && Math.abs(f.x - pr.x) < (pr.big ? 36 : 30) && Math.abs(f.y - 24 - pr.y) < 38);
            if (hit) {
              const owner = fighters.find((o) => o.team === pr.team) || fighters[0];
              applyFighterHit(owner, hit, pr.dmg || 18, Math.sign(pr.vx) * 135, -125, pr.big ? '🔥 EX HIT!' : null, 0.2);
              projectiles.splice(i, 1);
            }
          }
          hyperBeams = hyperBeams.filter((hb) => { hb.life -= dt; return hb.life > 0; });

          const bTotal = Math.round(mvcTeamHp.blue);
          const rTotal = Math.round(mvcTeamHp.red);
          const hypPct = Math.round(blueHyper);
          const seatTxt = getActiveP2SeatBadge(aiProf.mmr);
          const hudSig = `${bTotal}|${rTotal}|${hypPct}|${comboCount}|${seatTxt}`;
          if (hudSig !== lastMvcHudSig) {
            lastMvcHudSig = hudSig;
            if (bhpEl) bhpEl.textContent = String(bTotal);
            if (rhpEl) rhpEl.textContent = String(rTotal);
            if (hypEl) hypEl.textContent = `${hypPct}%`;
            if (comboEl) comboEl.textContent = String(comboCount);
            if (mvcSeatEl) mvcSeatEl.textContent = seatTxt;
          }

          if (bTotal <= 0 || rTotal <= 0) {
            setTimeout(finish, 460);
            return;
          }
        }
      }

      // --- RENDER KAWAII ANIME ROOFTOP ARENA (60FPS LAG-FREE!) ---
      const bg = ctx.createLinearGradient(0, 0, 0, PLAY_H);
      bg.addColorStop(0, '#1e0b3a');
      bg.addColorStop(0.65, '#4b1a5c');
      bg.addColorStop(1, '#260d2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, PLAY_H);
      drawFairyLightGarland(ctx, 20, W - 20, 14, animT, 12);
      drawSakuraPetals(ctx, W, PLAY_H, animT, 8, 0.32);

      // Stage floor
      ctx.fillStyle = '#2d1240';
      ctx.fillRect(0, FLOOR_Y + 2, W, PLAY_H - FLOOR_Y);
      ctx.strokeStyle = '#ffd996';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_Y + 2);
      ctx.lineTo(W, FLOOR_Y + 2);
      ctx.stroke();

      // Fighter-Themed Hyper Beams!
      hyperBeams.forEach((hb) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, hb.life * 2);
        const hg = ctx.createLinearGradient(0, hb.y - 44, 0, hb.y + 44);
        hg.addColorStop(0, 'transparent');
        hg.addColorStop(0.28, hb.col || (hb.team === 'blue' ? '#38bdf8' : '#e11d48'));
        hg.addColorStop(0.5, '#ffffff');
        hg.addColorStop(0.72, hb.team === 'blue' ? '#fef08a' : '#fb7185');
        hg.addColorStop(1, 'transparent');
        ctx.fillStyle = hg;
        ctx.fillRect(0, hb.y - 44, W, 88);
        ctx.restore();
      });

      // Glowing Soul-Link Tether Between Blue Team Partners (Shared HP & Hyper!)
      if (mvcTeamHp.blue > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 190, 224, 0.34)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(fighters[0].x, fighters[0].y - 24);
        ctx.lineTo(fighters[1].x, fighters[1].y - 24);
        ctx.stroke();
        ctx.setLineDash([]);
        drawCuteHeart(ctx, (fighters[0].x + fighters[1].x) / 2, (fighters[0].y + fighters[1].y) / 2 - 24, 6.5, '#ff7eb6', '#ffffff', false);
        ctx.restore();
      }

      // Draw ALL 4 Selected Chibi Fighters Simultaneously!
      fighters.forEach((f) => {
        if (f.hp <= 0) return;
        ctx.save();
        ctx.translate(f.x, f.y - 24);
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(0, FLOOR_Y - f.y + 24, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Special Move Visual Auras
        if (f.shoryuT > 0) {
          ctx.fillStyle = 'rgba(251, 146, 60, 0.55)';
          ctx.beginPath(); ctx.ellipse(0, -4, 28, 42, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = f.projCol || '#fef08a'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(f.facing * 8, -14, 34, -Math.PI, 0); ctx.stroke();
        } else if (f.tatsuT > 0) {
          ctx.strokeStyle = f.projCol || '#c4b5fd'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(0, 0, 38, 12, Math.sin(animT * 28) * 0.25, 0, Math.PI * 2); ctx.stroke();
          ctx.rotate(animT * 26 * f.facing);
        } else if (f.blocking) {
          ctx.strokeStyle = f.blockChipMult <= 0.15 ? '#fbbf24' : '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(f.facing * 12, 0, 28, -1.0, 1.0); ctx.stroke();
        } else if (f.atkT > 0) {
          ctx.strokeStyle = f.atkKind === 'sweep' ? '#38bdf8' : f.team === 'blue' ? (f.projCol || '#fef08a') : '#fb7185';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(f.facing * 24, f.atkKind === 'sweep' ? 14 : 0, 32 * f.meleeReach, -0.9, 0.9);
          ctx.stroke();
        }

        const fg = ctx.createRadialGradient(-5, -8, 3, 0, 0, 26);
        fg.addColorStop(0, f.colA);
        fg.addColorStop(1, f.colB);
        ctx.fillStyle = f.hitStun > 0 ? '#ffffff' : fg;
        ctx.strokeStyle = f.team === 'blue' ? '#ffffff' : '#fda4af';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-18, -22, 36, 42, 15);
        ctx.fill();
        ctx.stroke();

        // Distinct Fighter Accessories & Emblems!
        drawMvcFighterAccessory(ctx, f, animT);

        drawCuteFace(ctx, f.facing * 3, -4, { blink: false, mood: f.team === 'red' ? 'fierce' : f.atkT > 0 ? 'grin' : 'happy', scale: 0.92, eyeSpread: 6 });
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(-24, -38, 48, 6);
        ctx.fillStyle = f.team === 'blue' ? '#34d399' : '#fb7185';
        ctx.fillRect(-23, -37, Math.max(0, 46 * (f.hp / f.maxHp)), 4);
        drawOutlinedCallout(ctx, f.name.slice(0, 8), 0, -47, f.team === 'blue' ? '#fef9c3' : '#fecdd3', 10, 1, 1);
        ctx.restore();
      });

      // Themed Ki Fireballs / Plasma / Hammers / Dual-Shots!
      projectiles.forEach((pr) => {
        const r = pr.big ? 16 : 12;
        ctx.fillStyle = pr.big ? 'rgba(250, 204, 21, 0.35)' : 'rgba(56, 189, 248, 0.32)';
        ctx.beginPath(); ctx.ellipse(pr.x - Math.sign(pr.vx) * 10, pr.y, r * 1.7, r * 1.1, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pr.col;
        ctx.beginPath(); ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(pr.x, pr.y, r * 0.55, 0, Math.PI * 2); ctx.fill();
      });

      mvcSpeedLines = Math.max(0, mvcSpeedLines - rawDt * 1.45);
      mvcHitFlash = Math.max(0, mvcHitFlash - rawDt * 1.8);
      mvcRings = mvcRings.filter((rg) => rg.life > 0.04);
      mvcRings.forEach((rg) => {
        rg.life -= rawDt * 2.6;
        rg.r += (rg.maxR - rg.r) * Math.min(1, rawDt * 9.5);
        drawShockwaveRing(ctx, rg.x, rg.y, rg.r, rg.col, rg.life, 4.2);
      });
      mvcBursts = mvcBursts.filter((sb) => sb.p < 1);
      mvcBursts.forEach((sb) => {
        sb.p += rawDt * 3.8;
        drawSparkBurst(ctx, sb.x, sb.y, sb.p, sb.col, 10);
      });
      if (mvcSpeedLines > 0.03) drawAnimeSpeedLines(ctx, W, PLAY_H, animT, mvcSpeedLines, '#fef08a');
      if (mvcHitFlash > 0.02) drawHitFlash(ctx, W, PLAY_H, mvcHitFlash, '#fef08a');
      sparks = sparks.filter((s) => s.life > 0.04);
      sparks.forEach((s, idx) => {
        s.x += s.vx * rawDt; s.y += s.vy * rawDt; s.vy += 320 * rawDt; s.life -= rawDt * 2.2;
        ctx.save(); ctx.globalAlpha = Math.max(0, s.life);
        drawSparkleStar(ctx, s.x, s.y, s.size * 1.35, s.col, animT * 6 + idx);
        ctx.restore();
      });
      callouts = callouts.filter((co) => co.life > 0.04);
      callouts.forEach((co) => {
        co.y -= rawDt * 38; co.life -= rawDt * 1.1;
        drawFloatingScorePop(ctx, co.text, co.x, co.y, co.col, co.life, 18);
      });

      // On-Canvas Special Inputs Strip (always visible in Fullscreen Xbox Mode!)
      ctx.fillStyle = 'rgba(12, 8, 26, 0.94)';
      ctx.fillRect(0, PLAY_H, W, BAR_H);
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `[↓↘→+X / Y] ${p1Spec.projName} · [→↓↘+X / LB] ${p1Spec.dpName} · [↓↙←+B / LT] ${p1Spec.tatsuName} · [Hold Back] 🛡️ Block/Parry · [RB] ⚡ Hyper`,
        W / 2,
        PLAY_H + BAR_H / 2
      );

      if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ MvC2 ARENA PAUSED', subtitle: '[Start / P] Menu · [R] Restart', accent: '#facc15' });
      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    activeArena1Cleanup = () => {
      finished = true;
      try { mvcHype.destroy(); } catch {}
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      unsubRemoteP2();
      unbindQol();
    };
  }
}

// =========================================================================
// 3. 🔫🔥 CONTRA VELVET 2v2 — TWIN-STICK 360° RUN-AND-GUN + MECHA FORTRESS BOSS!
//    Xbox Twin-Stick: L-Stick Move · R-Stick Aim · [RT] Fire · [LT] Jump · [RB] Dash · [LB] Spread Special
// =========================================================================
export function mountContra2v2(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', skillCalibration = null, onComplete } = opts;
  cleanupArena2v2Part1();

  const first = (charDef?.name || 'Marisol').split(' ')[0];
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_contra', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || 1000);
  const contraHype = createAllyHypeSession({
    allyName: charDef?.name || p2Name || first,
    allyIcon: '🔫',
    allyCharId: charDef?.id || null,
    enemyName: evil1?.name || 'Elena Vance',
    enemyIcon: evil1?.flag || '⚔️',
    enemyCharId: evil1?.voiceCharId || evil1?.id || null,
    enemies: [evil1, evil2],
    isAiAlly: !coop,
    gameId: 'arcade_contra_2v2',
    rapidWindowMs: 8500
  });
  const W = 880;
  const PLAY_H = 398;
  const BAR_H = 26;
  const H = PLAY_H + BAR_H;
  const FLOOR_Y = 362;

  const plats = [
    { x: 56, y: 274, w: 220 },
    { x: 330, y: 214, w: 220 },
    { x: 604, y: 274, w: 220 },
    { x: 205, y: 146, w: 140 }
  ];

  const MAX_CONTRA_HP = 240;

  const makeCommando = (id, team, x, col, name) => ({
    id, team, x, y: FLOOR_Y, vx: 0, vy: 0, aimX: team === 'blue' ? 1 : -1, aimY: 0,
    hp: MAX_CONTRA_HP, maxHp: MAX_CONTRA_HP, energy: 100, respawnT: 0, spawnX: x,
    weapon: 'R', fireCd: 0, muzzleT: 0,
    rollT: 0, invulnT: 0, dropThroughT: 0, onGround: true, col, name, aiCd: 0.4
  });

  const units = [
    makeCommando('p1', 'blue', 120, '#f59e0b', p1Name),
    makeCommando('p2', 'blue', 70, '#ec4899', coop ? p2Name : first),
    makeCommando('e1', 'red', 720, '#e11d48', evil1.short),
    makeCommando('e2', 'red', 785, '#9333ea', evil2.short)
  ];

  function triggerContraRoll(u) {
    if (finished || paused || u.hp <= 0 || u.rollT > 0) return;
    if (u.team === 'blue') {
      if (u.energy < 16) return;
      u.energy = Math.max(0, u.energy - 16);
    }
    u.rollT = 0.42;
    u.invulnT = Math.max(u.invulnT, 0.42);
    const dashDir = Math.abs(u.vx) > 20 ? Math.sign(u.vx) : (u.aimX >= 0 ? 1 : -1);
    u.vx = dashDir * 395;
    conRings.push({ x: u.x, y: u.y - 20, r: 6, maxR: 44, col: '#93c5fd', life: 0.75 });
    callouts.push({ text: '💨 DASH ROLL!', x: u.x, y: u.y - 36, col: '#bae6fd', life: 0.75 });
    audio.playArcadeFoley('dash_whoosh');
  }
  function triggerSpreadBoost(u) {
    if (finished || paused || u.hp <= 0) return;
    if (u.team === 'blue') {
      if (u.energy < 22) return;
      u.energy = Math.max(0, u.energy - 22);
      u.weapon = 'S';
      const len = Math.hypot(u.aimX, u.aimY) || 1;
      const baseAng = Math.atan2(u.aimY / len, u.aimX / len);
      const mx = u.x + (u.aimX / len) * 20;
      const my = u.y - 20 + (u.aimY / len) * 20;
      [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42].forEach((off) => {
        bullets.push({
          x: mx,
          y: my,
          vx: Math.cos(baseAng + off) * 580,
          vy: Math.sin(baseAng + off) * 580,
          team: u.team,
          dmg: 15,
          col: '#fde047',
          r: 6.5,
          kind: 'S'
        });
      });
      u.muzzleT = 0.14;
      conRings.push({ x: u.x, y: u.y - 20, r: 10, maxR: 68, col: '#fde047', life: 0.9 });
      callouts.push({ text: '⭐ SPREAD HYPER BURST!!', x: u.x, y: u.y - 38, col: '#fef08a', life: 1.05 });
    } else {
      u.weapon = 'S';
    }
    audio.playArcadeFoley('lead_change');
  }

  // Multi-Phase Mecha-Critic Fortress Boss!
  const boss = { x: W - 102, y: 112, hp: 420, maxHp: 420, fireCd: 1.6, hitFlash: 0, laserCharge: 0, laserAng: Math.PI };
  let capsules = [{ x: 40, y: 88, vx: 96, kind: 'S' }];
  let bullets = [];
  let shells = [];
  let sparks = [];
  let conRings = [];
  let callouts = [];
  let score = 0;
  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  let pointerAim = null;
  let pointerDown = false;
  const keys = {};

  function fireGun(u) {
    if (finished || paused || u.hp <= 0 || u.fireCd > 0) return;
    const len = Math.hypot(u.aimX, u.aimY) || 1;
    const dx = u.aimX / len;
    const dy = u.aimY / len;
    const baseAng = Math.atan2(dy, dx);
    const mx = u.x + dx * 20;
    const my = u.y - 20 + dy * 20;
    u.muzzleT = 0.08;

    if (shells.length < 36) {
      shells.push({ x: u.x, y: u.y - 20, vx: -dx * 75 + (Math.random() - 0.5) * 50, vy: -140 - Math.random() * 60, life: 0.7 });
    }

    if (u.weapon === 'S') {
      u.fireCd = 0.23;
      [-0.28, -0.14, 0, 0.14, 0.28].forEach((off) => {
        bullets.push({ x: mx, y: my, vx: Math.cos(baseAng + off) * 540, vy: Math.sin(baseAng + off) * 540, team: u.team, dmg: 12, col: '#fef08a', r: 5.5, kind: 'S' });
      });
    } else if (u.weapon === 'L') {
      u.fireCd = 0.26;
      bullets.push({ x: mx, y: my, vx: dx * 760, vy: dy * 760, team: u.team, dmg: 26, col: '#38bdf8', r: 7, kind: 'L', pierce: true });
    } else if (u.weapon === 'F') {
      u.fireCd = 0.2;
      bullets.push({ x: mx, y: my, vx: dx * 450, vy: dy * 450, team: u.team, dmg: 20, col: '#fb923c', r: 8.5, kind: 'F' });
    } else {
      u.fireCd = 0.14;
      bullets.push({ x: mx, y: my, vx: dx * 590, vy: dy * 590, team: u.team, dmg: 13, col: u.team === 'blue' ? '#86efac' : '#fb7185', r: 5, kind: 'R' });
    }
    if (u.team === 'blue') audio.playArcadeFoley('laser_fire');
    else audio.playTone(300, 0.04, 'square', 0.03);
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(251,146,60,0.75);background:linear-gradient(155deg, rgba(34,14,32,0.99), rgba(10,12,26,0.99));">
      <div class="between" style="margin-bottom:5px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-crimson">🔫🔥 CONTRA VELVET 2v2 · TWIN-STICK 360° RUN &amp; GUN!</span>
            <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
            <span class="tag tag-gold">Xbox Twin-Stick: L-Stick Move · R-Stick Aim · [RT] Fire · [LT] Jump · [RB] Dash · [LB] Spread Special</span>
          </div>
          <h2 style="margin-top:3px;">Blue Commando Squad vs. 😈 Evil Squad &amp; Mecha-Critic Boss!</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button id="con-finish-now" class="btn btn-ghost btn-xs">✓ Extract</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:5px;">
        <div class="metric-pill">💖 P1 HP: <strong id="con-p1hp" style="color:#9cf5d2;">240</strong> · 🎀 P2 HP: <strong id="con-p2hp" style="color:#fbcfe8;">240</strong></div>
        <div class="metric-pill">🔫 Gun: <strong id="con-gun" style="color:#fef08a;">[R]</strong> · ⚡<strong id="con-eng" style="color:var(--gold-soft);">100%</strong></div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">🤖 Evil Boss + Squad HP: <strong id="con-ehp" style="color:#ff85a2;">900</strong></div>
        <div class="metric-pill">⭐ Score: <strong id="con-score">0</strong></div>
      </div>

      <canvas id="contra-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:crosshair;border-color:rgba(251,146,60,0.62);"></canvas>

      <div class="between" style="margin-top:6px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button type="button" id="con-b-fire" class="btn btn-primary btn-xs">🔥 Fire [RT / X / J]</button>
          <button type="button" id="con-b-jump" class="btn btn-gold btn-xs">⬆ Jump [LT / A / Space]</button>
          <button type="button" id="con-b-roll" class="btn btn-ghost btn-xs">💨 Dash Roll [RB / B / Shift]</button>
          <button type="button" id="con-b-spread" class="btn btn-gold btn-xs">⭐ Spread Special [LB / Y / Q]</button>
        </div>
        <div class="dim" style="font-size:0.7rem;">Xbox Twin-Stick: L-Stick Move · R-Stick Aim · [RT] Fire · [LT] Jump · [RB] Dash · [LB] Spread Special</div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('contra-canvas');
  const ctx = canvas.getContext('2d');
  const p1hpEl = document.getElementById('con-p1hp');
  const p2hpEl = document.getElementById('con-p2hp');
  const engEl = document.getElementById('con-eng');
  const gunEl = document.getElementById('con-gun');
  const ehpEl = document.getElementById('con-ehp');
  const scoreEl = document.getElementById('con-score');
  let lastConHudSig = '';

  function finish() {
    if (finished) return;
    finished = true;
    cleanupArena2v2Part1();
    const blueHp = Math.max(0, units[0].hp) + Math.max(0, units[1].hp);
    const evilHp = Math.max(0, boss.hp) + Math.max(0, units[2].hp) + Math.max(0, units[3].hp);
    const won = evilHp <= 0 || (blueHp > 0 && blueHp >= evilHp * 0.45);
    const pct = Math.min(100, Math.max(44, Math.round((won ? 76 : 44) + Math.min(24, score / 35))));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 30);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Mission Accomplished! Mecha-Critic Fortress smashed with ${score} pts!`
        : `Squad overwhelmed (${Math.round(evilHp)} Evil HP left) — lock & load for a rematch!`,
      streak: Math.round(score / 100),
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_contra',
    gameTitle: 'Contra Velvet 2v2 (Twin-Stick)',
    charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountContra2v2(container, opts),
    onTeamBoost: () => {
      [units[0], units[1]].forEach((u) => {
        u.hp = Math.min(MAX_CONTRA_HP, (u.hp <= 0 ? 120 : u.hp) + 80);
        u.respawnT = 0;
        u.energy = 100;
        u.weapon = 'S';
        u.invulnT = 1.2;
      });
      callouts.push({ text: '💖 SQUAD HEAL + SPREAD!!', x: W / 2, y: 150, col: '#fef08a', life: 1.3 });
    }
  });

  const doJump = (u, downHeld = false) => {
    if (u.hp <= 0 || !u.onGround) return;
    if (downHeld && u.y < FLOOR_Y - 10) {
      u.dropThroughT = 0.25;
      u.onGround = false;
      u.y += 10;
      return;
    }
    u.vy = -575;
    u.onGround = false;
    audio.playArcadeFoley('jump_boing');
  };

  canvas.addEventListener('pointermove', (e) => {
    pointerAim = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
  });
  canvas.addEventListener('pointerdown', (e) => {
    pointerDown = true;
    pointerAim = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    if (units[0].hp > 0) {
      units[0].aimX = pointerAim.x - units[0].x;
      units[0].aimY = pointerAim.y - (units[0].y - 20);
      fireGun(units[0]);
    }
  });
  const onPointerUp = () => { pointerDown = false; };
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  document.getElementById('con-b-jump')?.addEventListener('click', () => doJump(units[0], false));
  document.getElementById('con-b-fire')?.addEventListener('click', () => fireGun(units[0]));
  document.getElementById('con-b-roll')?.addEventListener('click', () => triggerContraRoll(units[0]));
  document.getElementById('con-b-spread')?.addEventListener('click', () => triggerSpreadBoost(units[0]));
  document.getElementById('con-finish-now')?.addEventListener('click', finish);

  const onKeyDown = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    keys[k] = true; keys[e.key] = true;
    if (e.code === 'Space') { e.preventDefault(); doJump(units[0], Boolean(keys['s'])); }
    else if (k === 'j') fireGun(units[0]);
    else if (e.key === 'Shift') triggerContraRoll(units[0]);
    else if (k === 'q') triggerSpreadBoost(units[0]);
    else if (e.key.startsWith('Arrow')) p2HumanTs = performance.now();
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Xbox Twin-Stick Controls on L/R Shoulders & Triggers (+ A/X/B/Y secondary aliases!):
  // [RT] Fire (continuous hold!) · [LT] Jump · [RB] Dash / Invincible Roll · [LB] Spread / Hyper Burst Special!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      const u = slot === 1 ? units[1] : units[0];
      const live = gamepad.getLivePad(slot);
      if (slot === 1) p2HumanTs = performance.now();
      if (btn === 'LT' || btn === 'A') doJump(u, live.down);
      else if (btn === 'RT' || btn === 'X') fireGun(u);
      else if (btn === 'RB' || btn === 'B') triggerContraRoll(u);
      else if (btn === 'LB' || btn === 'Y') triggerSpreadBoost(u);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: true, suppressRightStickScroll: true }
  );
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    const u = units[1];
    if (btn === 'LT' || btn === 'A') doJump(u, false);
    else if (btn === 'RT' || btn === 'X') fireGun(u);
    else if (btn === 'RB' || btn === 'B') triggerContraRoll(u);
    else if (btn === 'LB' || btn === 'Y') triggerSpreadBoost(u);
  });

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupArena2v2Part1(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;
    if (bullets.length > 90) bullets.splice(0, bullets.length - 90);

    if (!paused) {
      const pad0 = gamepad.getLivePad(0);
      const pad1 = gamepad.getLivePad(1);
      const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
      if (p2Ctrl.isHuman) p2HumanTs = performance.now();

      // True Twin-Stick 360° Aim (Right Stick) + Smooth 60fps Continuous Rapid-Fire while holding [RT]!
      const p1RsMag = Math.hypot(pad0.rx, pad0.ry);
      if (units[0].hp > 0) {
        if (p1RsMag > 0.18) {
          units[0].aimX = pad0.rx;
          units[0].aimY = pad0.ry;
        } else if (pointerAim && !pad0.connected) {
          units[0].aimX = pointerAim.x - units[0].x;
          units[0].aimY = pointerAim.y - (units[0].y - 20);
        }
        if (pad0.rt || pad0.rtVal > 0.22 || pad0.x || keys['j'] || pointerDown) {
          fireGun(units[0]);
        }
      }

      const p2RsMag = pad1.connected ? Math.hypot(pad1.rx, pad1.ry) : 0;
      const p2PadActive = pad1.connected && (p2RsMag > 0.18 || pad1.rt || pad1.rtVal > 0.22 || pad1.lt || pad1.rb || pad1.lb);
      if (p2PadActive) p2HumanTs = performance.now();
      if (units[1].hp > 0) {
        if (p2RsMag > 0.18) {
          units[1].aimX = pad1.rx;
          units[1].aimY = pad1.ry;
        }
        if ((pad1.connected && (pad1.rt || pad1.rtVal > 0.22 || pad1.x)) || (p2Ctrl.isHuman && (p2Ctrl.x || p2Ctrl.rt))) {
          fireGun(units[1]);
        }
      }

      units.forEach((u, idx) => {
        if (u.hp <= 0) {
          // Individual 4.5s teammate respawn if partner is still alive!
          if (u.team === 'blue' && u.respawnT > 0) {
            const partner = units[idx === 0 ? 1 : 0];
            if (partner.hp > 0) {
              u.respawnT = Math.max(0, u.respawnT - dt);
              if (u.respawnT <= 0) {
                u.hp = Math.round(MAX_CONTRA_HP * 0.75);
                u.energy = 100;
                u.x = Math.max(46, Math.min(W - 46, partner.x + (idx === 0 ? -36 : 36)));
                u.y = Math.min(FLOOR_Y, partner.y - 24);
                u.vx = 0; u.vy = 0;
                u.invulnT = 1.8;
                conRings.push({ x: u.x, y: u.y - 20, r: 10, maxR: 62, col: '#9cf5d2', life: 0.9 });
                callouts.push({ text: `🪂 ${u.name.slice(0, 7).toUpperCase()} DROPPED IN!`, x: u.x, y: u.y - 42, col: '#9cf5d2', life: 1.2 });
                audio.playSpark();
              }
            }
          }
          return;
        }
        u.energy = Math.min(100, u.energy + dt * 24);
        u.fireCd = Math.max(0, u.fireCd - dt);
        u.muzzleT = Math.max(0, u.muzzleT - dt);
        u.rollT = Math.max(0, u.rollT - dt);
        u.invulnT = Math.max(0, u.invulnT - dt);
        u.dropThroughT = Math.max(0, u.dropThroughT - dt);
        let ix = 0; let iy = 0;
        if (idx === 0) {
          ix = pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
          iy = pad0.ly || ((keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0));
          if (p1RsMag <= 0.18 && (Math.abs(ix) > 0.12 || Math.abs(iy) > 0.12)) { u.aimX = ix; u.aimY = iy; }
        } else if (idx === 1 && (p2Ctrl.isHuman || p2PadActive)) {
          ix = p2Ctrl.isHuman ? p2Ctrl.lx : pad1.lx;
          iy = p2Ctrl.isHuman ? p2Ctrl.ly : pad1.ly;
          if (p2RsMag <= 0.18 && (Math.abs(ix) > 0.12 || Math.abs(iy) > 0.12)) { u.aimX = ix; u.aimY = iy; }
        } else {
          const foe = u.team === 'blue'
            ? (boss.hp > 0 ? boss : units.find((o) => o.team === 'red' && o.hp > 0))
            : units
                .filter((o) => o.team === 'blue' && o.hp > 0)
                .sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
          if (foe) {
            const dx = foe.x - u.x;
            const dy = (foe === boss ? foe.y : foe.y - 10) - (u.y - 20);
            u.aimX = dx; u.aimY = dy;
            if (Math.abs(dx) > 220) ix = Math.sign(dx) * 0.72;
            else if (Math.abs(dx) < 115) ix = -Math.sign(dx) * 0.6;
            u.aiCd -= dt;
            if (u.aiCd <= 0) {
              u.aiCd = Math.max(0.3, aiProf.thinkInterval * 0.78);
              fireGun(u);
              if (Math.random() < 0.28 && u.onGround) { u.vy = -550; u.onGround = false; }
            }
          }
        }
        if (u.rollT <= 0) u.vx = ix * 265;
        u.vy += 1290 * dt;
        const prevY = u.y;
        u.x = Math.max(26, Math.min(W - 26, u.x + u.vx * dt));
        u.y += u.vy * dt;
        u.onGround = false;
        if (u.dropThroughT <= 0) {
          plats.forEach((pl) => {
            if (u.x > pl.x && u.x < pl.x + pl.w && u.vy >= 0 && prevY <= pl.y + 10 && u.y >= pl.y) {
              u.y = pl.y; u.vy = 0; u.onGround = true;
            }
          });
        }
        if (u.y >= FLOOR_Y) { u.y = FLOOR_Y; u.vy = 0; u.onGround = true; }
      });

      // Flying Winged Weapon Capsules!
      if (capsules.length === 0 && Math.random() < dt * 0.28) {
        capsules.push({ x: -20, y: 76 + Math.random() * 82, vx: 112, kind: ['S', 'L', 'F'][Math.floor(Math.random() * 3)] });
      }
      for (let i = capsules.length - 1; i >= 0; i--) {
        const cap = capsules[i];
        cap.x += cap.vx * dt;
        if (cap.x > W + 40) capsules.splice(i, 1);
      }

      // Multi-Phase Mecha-Critic Boss Attack Pattern
      if (boss.hp > 0) {
        boss.hitFlash = Math.max(0, boss.hitFlash - dt * 6);
        boss.fireCd -= dt;
        if (boss.fireCd <= 0) {
          const phase2 = boss.hp < boss.maxHp * 0.5;
          boss.fireCd = Math.max(0.95, (phase2 ? 1.8 : 2.3) - aiProf.skill * 0.9);
          const aliveBlues = units.filter((u) => u.team === 'blue' && u.hp > 0);
          const tgt = aliveBlues[Math.floor(animT * 0.5) % Math.max(1, aliveBlues.length)];
          if (tgt) {
            const ang = Math.atan2((tgt.y - 20) - boss.y, tgt.x - boss.x);
            const spread = phase2 ? [-0.28, -0.14, 0, 0.14, 0.28] : [-0.18, 0, 0.18];
            spread.forEach((off) => {
              bullets.push({ x: boss.x - 24, y: boss.y, vx: Math.cos(ang + off) * 300, vy: Math.sin(ang + off) * 300, team: 'red', dmg: 13, col: '#f43f5e', r: 7, kind: 'boss' });
            });
            conRings.push({ x: boss.x - 24, y: boss.y, r: 6, maxR: 48, col: '#fb7185', life: 0.75 });
          }
        }
      }

      // Update Bullets
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < -20 || b.x > W + 20 || b.y < -20 || b.y > PLAY_H + 20) { bullets.splice(i, 1); continue; }
        if (b.team === 'blue') {
          const ci = capsules.findIndex((c) => Math.hypot(c.x - b.x, c.y - b.y) < 28);
          if (ci >= 0) {
            const cap = capsules.splice(ci, 1)[0];
            units[0].weapon = cap.kind;
            units[1].weapon = cap.kind;
            score += 90;
            conRings.push({ x: cap.x, y: cap.y, r: 8, maxR: 64, col: '#fef08a', life: 0.9 });
            callouts.push({ text: `🔫 WEAPON [${cap.kind}]!`, x: cap.x, y: cap.y, col: '#fef08a', life: 1.3 });
            audio.playSuccess();
            bullets.splice(i, 1);
            continue;
          }
          if (boss.hp > 0 && Math.hypot(boss.x - b.x, boss.y - b.y) < 44) {
            boss.hp = Math.max(0, boss.hp - b.dmg);
            boss.hitFlash = 1;
            score += 22;
            if (sparks.length < 56) sparks.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 180, vy: -90, col: '#fef08a', size: 5, life: 0.7 });
            if (boss.hp <= 0) {
              conRings.push({ x: boss.x, y: boss.y, r: 16, maxR: 185, col: '#fef08a', life: 1.2 });
              callouts.push({ text: '💥 MECHA-BOSS DESTROYED!!', x: boss.x - 40, y: boss.y, col: '#fef08a', life: 1.6 });
              audio.playArcadeFoley('ko_boom');
              screenPunch();
              contraHype.onKill({ count: 1, wipe: units[2].hp <= 0 && units[3].hp <= 0, victimName: 'MECHA-BOSS', killerName: p1Name });
            }
            if (!b.pierce) bullets.splice(i, 1);
            continue;
          }
        }
        const hit = units.find((u) => u.team !== b.team && u.hp > 0 && u.rollT <= 0 && u.invulnT <= 0 && Math.hypot(u.x - b.x, (u.y - 20) - b.y) < 22);
        if (hit) {
          hit.hp = Math.max(0, hit.hp - b.dmg);
          hit.invulnT = 0.2;
          if (b.team === 'blue') score += 35;
          if (sparks.length < 56) sparks.push({ x: b.x, y: b.y, vx: (Math.random() - 0.5) * 160, vy: -80, col: b.col, size: 5, life: 0.7 });
          if (hit.hp <= 0) {
            conRings.push({ x: hit.x, y: hit.y - 20, r: 10, maxR: 78, col: hit.team === 'blue' ? '#fda4af' : '#fef08a', life: 1.0 });
            if (hit.team === 'blue') {
              const partner = units[hit.id === 'p1' ? 1 : 0];
              if (partner.hp > 0) {
                hit.respawnT = 4.5;
                callouts.push({ text: `⏳ ${hit.name.slice(0, 7).toUpperCase()} DOWN! (4.5s)`, x: hit.x, y: hit.y - 38, col: '#fda4af', life: 1.4 });
              } else {
                callouts.push({ text: '💔 SQUAD WIPED!', x: W / 2, y: PLAY_H * 0.42, col: '#fda4af', life: 1.5 });
              }
              audio.playWarning();
            } else {
              score += 120;
              callouts.push({ text: `💥 ${hit.name.slice(0, 7).toUpperCase()} KO +120!`, x: hit.x, y: hit.y - 38, col: '#fef08a', life: 1.35 });
              audio.playArcadeFoley('ko_boom');
              screenPunch();
              contraHype.onKill({
                count: 1,
                wipe: boss.hp <= 0 && units[2].hp <= 0 && units[3].hp <= 0,
                victimName: hit.name,
                killerName: p1Name
              });
            }
          }
          if (!b.pierce) bullets.splice(i, 1);
        }
      }

      const p1Txt = units[0].hp > 0 ? String(Math.round(units[0].hp)) : units[0].respawnT > 0 ? `⏳ ${units[0].respawnT.toFixed(1)}s` : 'KO';
      const p2Txt = units[1].hp > 0 ? String(Math.round(units[1].hp)) : units[1].respawnT > 0 ? `⏳ ${units[1].respawnT.toFixed(1)}s` : 'KO';
      const bothBlueDown = units[0].hp <= 0 && units[1].hp <= 0;
      const eHp = Math.round(Math.max(0, boss.hp) + Math.max(0, units[2].hp) + Math.max(0, units[3].hp));
      const engPct = Math.round(units[0].hp > 0 ? units[0].energy : units[1].energy);
      const sig = `${p1Txt}|${p2Txt}|${engPct}|${units[0].weapon}|${eHp}|${score}`;
      if (sig !== lastConHudSig) {
        lastConHudSig = sig;
        if (p1hpEl) p1hpEl.textContent = p1Txt;
        if (p2hpEl) p2hpEl.textContent = p2Txt;
        if (engEl) engEl.textContent = `${engPct}%`;
        if (gunEl) gunEl.textContent = `[${units[0].weapon}]`;
        if (ehpEl) ehpEl.textContent = String(eHp);
        if (scoreEl) scoreEl.textContent = String(score);
      }
      if (bothBlueDown || eHp <= 0) { setTimeout(finish, 450); return; }
    }

    // --- RENDER POLISHED CYBER-FORTRESS CONTRA STAGE (60FPS!) ---
    const bg = ctx.createLinearGradient(0, 0, 0, PLAY_H);
    bg.addColorStop(0, '#0c0a24'); bg.addColorStop(0.6, '#27123c'); bg.addColorStop(1, '#3b153c');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, PLAY_H);
    // Parallax fortress skyline towers
    ctx.fillStyle = 'rgba(20, 12, 42, 0.75)';
    for (let i = 0; i < 11; i++) {
      const bx = i * 88 - 10;
      const bh = 90 + ((i * 47) % 120);
      ctx.fillRect(bx, FLOOR_Y - bh, 66, bh);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
      ctx.fillRect(bx + 12, FLOOR_Y - bh + 18, 10, 10);
      ctx.fillRect(bx + 36, FLOOR_Y - bh + 44, 10, 10);
      ctx.fillStyle = 'rgba(20, 12, 42, 0.75)';
    }
    drawFairyLightGarland(ctx, 18, W - 18, 10, animT, 12);

    // Metallic Industrial Catwalks
    plats.forEach((pl) => {
      ctx.fillStyle = '#311a47'; ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(pl.x, pl.y, pl.w, 13, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      for (let rx = pl.x + 12; rx < pl.x + pl.w - 10; rx += 28) ctx.fillRect(rx, pl.y + 4, 10, 4);
    });
    ctx.fillStyle = '#1d0d2e'; ctx.fillRect(0, FLOOR_Y, W, PLAY_H - FLOOR_Y);
    ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, FLOOR_Y); ctx.lineTo(W, FLOOR_Y); ctx.stroke();

    // Flying Winged Weapon Capsules
    capsules.forEach((cap) => {
      const cy = cap.y + Math.sin(animT * 6) * 8;
      ctx.save(); ctx.translate(cap.x, cy);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.ellipse(-18, -6, 10, 5, -0.4, 0, Math.PI * 2); ctx.ellipse(18, -6, 10, 5, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e11d48'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawOutlinedCallout(ctx, cap.kind, 0, 1, '#fef08a', 14, 1, 1);
      ctx.restore();
    });

    // Multi-Phase Mecha-Critic Turret Boss!
    if (boss.hp > 0) {
      const by = boss.y + Math.sin(animT * 3.2) * 7;
      ctx.save(); ctx.translate(boss.x, by);
      // Hover thruster jets
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.moveTo(-22, 30); ctx.lineTo(-14, 48 + Math.sin(animT * 30) * 6); ctx.lineTo(-6, 30); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, 30); ctx.lineTo(14, 48 + Math.cos(animT * 30) * 6); ctx.lineTo(22, 30); ctx.fill();
      ctx.fillStyle = boss.hitFlash > 0.2 ? '#ffffff' : '#9f1239';
      ctx.strokeStyle = boss.hp < boss.maxHp * 0.5 ? '#fef08a' : '#fda4af'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-42, -34, 84, 68, 18); ctx.fill(); ctx.stroke();
      drawKawaiiAccessory(ctx, 0, -35, 'horns', 1.25);
      // Glowing vulnerable star-heart reactor core
      ctx.fillStyle = `rgba(250, 204, 21, ${0.55 + Math.sin(animT * 10) * 0.35})`;
      ctx.beginPath(); ctx.arc(-26, 4, 11, 0, Math.PI * 2); ctx.fill();
      drawSparkleStar(ctx, -26, 4, 7, '#ffffff', animT * 8);
      drawCuteFace(ctx, 4, -2, { blink: false, mood: 'fierce', scale: 1.22, eyeSpread: 9 });
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(-38, -46, 76, 8);
      ctx.fillStyle = '#fb7185'; ctx.fillRect(-37, -45, 74 * (boss.hp / boss.maxHp), 6);
      drawOutlinedCallout(ctx, boss.hp < boss.maxHp * 0.5 ? '🔥 MECHA-BOSS ENRAGED!' : '😈 MECHA-BOSS', 0, -56, '#fecdd3', 10, 1, 1);
      ctx.restore();
    }

    // Individual Respawn Indicator if one Blue Commando is parachuting back in
    [units[0], units[1]].forEach((u) => {
      if (u.hp <= 0 && u.respawnT > 0) {
        drawOutlinedCallout(ctx, `🪂 ${u.name.slice(0, 7)} RESPAWNING: ${u.respawnT.toFixed(1)}s`, u.id === 'p1' ? W * 0.35 : W * 0.65, 58, '#fef08a', 14, 1, 1);
      }
    });

    // Commando Units with 360° Laser Sight, Individual HP Bars & Rotating Blaster Barrel!
    units.forEach((u) => {
      if (u.hp <= 0) return;
      const aimAng = Math.atan2(u.aimY, u.aimX);
      ctx.save();
      ctx.translate(u.x, u.y - 20);
      if (u.team === 'blue') {
        // Subtle neon laser aiming sightline!
        ctx.strokeStyle = 'rgba(134, 239, 172, 0.32)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(Math.cos(aimAng) * 18, Math.sin(aimAng) * 18);
        ctx.lineTo(Math.cos(aimAng) * 135, Math.sin(aimAng) * 135);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (u.rollT > 0) ctx.rotate(animT * 18);
      ctx.fillStyle = u.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-14, -18, 28, 36, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = u.team === 'blue' ? '#ff7eb6' : '#e11d48';
      ctx.fillRect(-14, -12, 28, 5);
      drawKawaiiAccessory(ctx, 0, -19, u.team === 'red' ? 'horns' : u === units[1] ? 'bow' : 'crown', 0.8);
      drawCuteFace(ctx, u.aimX >= 0 ? 2 : -2, -2, { blink: false, mood: u.team === 'red' ? 'fierce' : 'happy', scale: 0.72, eyeSpread: 5 });
      // Rotating blaster barrel + bright muzzle flash!
      if (u.rollT <= 0) {
        ctx.save();
        ctx.rotate(aimAng);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(6, -3.5, 17, 7);
        if (u.muzzleT > 0) {
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(25, 0, 8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(-20, -29, 40, 5);
      ctx.fillStyle = u.team === 'blue' ? (u.hp > u.maxHp * 0.35 ? '#34d399' : '#facc15') : '#fb7185';
      ctx.fillRect(-19, -28, Math.max(0, 38 * (u.hp / u.maxHp)), 3);
      drawOutlinedCallout(ctx, u.name.slice(0, 7), 0, -37, '#fff8dc', 10, 1, 1);
      ctx.restore();
    });

    // Shell casings, Bullets (zero shadowBlur!) & FX
    shells = shells.filter((sh) => sh.life > 0);
    shells.forEach((sh) => {
      sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.vy += 680 * dt; sh.life -= dt;
      ctx.fillStyle = '#facc15'; ctx.fillRect(sh.x, sh.y, 4, 2.5);
    });
    bullets.forEach((b) => {
      if (b.kind === 'L') {
        const ang = Math.atan2(b.vy, b.vx);
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(ang);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(-16, -3.5, 32, 7);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-12, -1.5, 24, 3);
        ctx.restore();
      } else {
        ctx.fillStyle = b.col;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2); ctx.fill();
      }
    });
    conRings = conRings.filter((rg) => rg.life > 0.04);
    conRings.forEach((rg) => {
      rg.life -= dt * 2.6; rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 10);
      drawShockwaveRing(ctx, rg.x, rg.y, rg.r, rg.col, rg.life, 4);
    });
    sparks = sparks.filter((s) => s.life > 0.04);
    sparks.forEach((s, i) => { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 2; drawSparkleStar(ctx, s.x, s.y, s.size, s.col, animT * 6 + i); });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => { co.y -= dt * 32; co.life -= dt * 1.1; drawOutlinedCallout(ctx, co.text, co.x, co.y, co.col, 15, 1, Math.min(1, co.life)); });

    // On-Canvas Twin-Stick Legend Strip
    ctx.fillStyle = 'rgba(12, 8, 24, 0.94)';
    ctx.fillRect(0, PLAY_H, W, BAR_H);
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'Xbox Twin-Stick: L-Stick Move · R-Stick Aim · [RT] Fire · [LT] Jump · [RB] Dash · [LB] Spread Special',
      W / 2,
      PLAY_H + BAR_H / 2
    );

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ CONTRA PAUSED', subtitle: '[Start / P] Menu · [R] Restart', accent: '#fb923c' });
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeArena1Cleanup = () => {
    finished = true;
    try { contraHype.destroy(); } catch {}
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    unsubRemoteP2();
    unbindQol();
  };
}
