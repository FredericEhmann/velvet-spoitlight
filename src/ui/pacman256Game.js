// Velvet & Spotlight — 🟡👻 PAC-MAN 256 · 2-PLAYER CO-OP ENDLESS GLITCH MAZE!
// Authentic console-grade PAC-MAN 256 experience for 2 Controllers (Freder Seric & GraxDRE),
// 1 Controller + Smart AI Co-Op Partner, PC Keyboard (WASD + Arrows), and Phone Touch!
//   • Endless vertically scrolling neon cobalt maze with wrap-around side tunnels & smooth corner-buffered steering!
//   • Iconic Rising 256 Glitch Wave devouring the bottom of the screen in garbled multi-color ASCII/hex pixel blocks!
//   • 256-Dot Chain Counter with ascending waka-waka pitch → hit 256 in a row to trigger the 💥 256 GLITCH NUKE!!
//   • 6 Iconic Pac-Man 256 Power-Ups: ⚡ Laser · 🔥 Fire Trail · ❄️ Freeze · 🌪️ Tornado · 💣 Bomb · 🧲 Magnet
//     + Classic 🔵 Power Pellets & 🍒🍓🍊🍎🍇 Bonus Fruits!
//   • Distinct Ghost Roster: Blinky (Chase), Pinky (Line-of-Sight Dash), Inky (Patrol), Sue (Lane March),
//     Funky (Squad), and Spunky (Sleeping Sleeper Ghost)!
//   • True 2P Co-Op Revive Hearts: If one player goes down, a glowing 💖 Revive Heart spawns ahead so your partner
//     can bring you right back into the chase!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml,
  safeFrameDt
} from '../engine/minigameAssists.js';
import { getActiveArenaMatch, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { getUniversalMmrDifficulty, recordMatchStreakOutcome } from '../engine/teamArenaMmr.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const COLS = 15;
const TILE = 40;
const W = 1040;
const H = 620;
const MAZE_W = COLS * TILE; // 600
const MAZE_X = Math.floor((W - MAZE_W) / 2); // 220 (clean side panels on left & right for P1 & P2 HUD!)

// Direction vectors (world row r increases UPWARD! col c increases RIGHTWARD!)
const DIRS = {
  up:    { dc: 0,  dr: 1,  ang: -Math.PI * 0.5 },
  down:  { dc: 0,  dr: -1, ang: Math.PI * 0.5 },
  left:  { dc: -1, dr: 0,  ang: Math.PI },
  right: { dc: 1,  dr: 0,  ang: 0 }
};
const DIR_LIST = ['up', 'down', 'left', 'right'];
const OPPOSITE_DIR = { up: 'down', down: 'up', left: 'right', right: 'left' };

// Handcrafted 15-col symmetrical PAC-MAN 256 maze chunks (guaranteed open vertical trunks at cols 1, 4, 7, 10, 13!)
// '#' = neon wall, '.' = dot corridor, ' ' = open empty space, '=' = warp tunnel row
const MAZE_CHUNKS = [
  [
    '#.............#',
    '#.###.###.###.#',
    '#.#.........#.#',
    '#.#.###.###.#.#',
    '#.............#',
    '###.#.###.#.###'
  ],
  [
    '#.............#',
    '#.###.#.#.###.#',
    '...............', // Wrap-around horizontal warp tunnel!
    '#.###.#.#.###.#',
    '#...#.....#...#',
    '###.#.###.#.###'
  ],
  [
    '#.............#',
    '#.##.#####.##.#',
    '#..#...#...#..#',
    '#.##.#.#.#.##.#',
    '#....#...#....#',
    '####.#.#.#.####'
  ],
  [
    '#.............#',
    '#.###.###.###.#',
    '#.............#',
    '###.#.###.#.###',
    '#...#.....#...#',
    '#.#.#######.#.#'
  ],
  [
    '#.............#',
    '#.##.##.##.##.#',
    '#.............#',
    '#.##.#####.##.#',
    '#.............#',
    '###..##.##..###'
  ],
  [
    '#.............#',
    '#.#.#######.#.#',
    '...............', // Wrap-around horizontal warp tunnel!
    '#.#.###.###.#.#',
    '#.............#',
    '#.###.#.#.###.#'
  ]
];

const POWERUPS = [
  { id: 'laser',   icon: '⚡', name: 'LASER',      col: '#38bdf8', dur: 6.5 },
  { id: 'fire',    icon: '🔥', name: 'FIRE TRAIL', col: '#fb923c', dur: 7.0 },
  { id: 'freeze',  icon: '❄️', name: 'FREEZE',     col: '#67e8f9', dur: 5.5 },
  { id: 'tornado', icon: '🌪️', name: 'TORNADO',    col: '#a78bfa', dur: 6.5 },
  { id: 'bomb',    icon: '💣', name: 'BOMB BLAST', col: '#f43f5e', dur: 0.4 },
  { id: 'magnet',  icon: '🧲', name: 'DOT MAGNET', col: '#facc15', dur: 8.0 }
];

const FRUITS = [
  { icon: '🍒', name: 'Cherry',     pts: 250, col: '#fb7185' },
  { icon: '🍓', name: 'Strawberry', pts: 400, col: '#f43f5e' },
  { icon: '🍊', name: 'Orange',     pts: 600, col: '#fb923c' },
  { icon: '🍎', name: 'Apple',      pts: 800, col: '#ef4444' },
  { icon: '🍇', name: 'Grapes',     pts: 1200, col: '#c084fc' }
];

const GHOST_TYPES = {
  blinky: { id: 'blinky', name: 'Blinky', col: '#ef4444', speed: 3.45 },
  pinky:  { id: 'pinky',  name: 'Pinky',  col: '#f472b6', speed: 3.25 },
  inky:   { id: 'inky',   name: 'Inky',   col: '#22d3ee', speed: 3.25 },
  sue:    { id: 'sue',    name: 'Sue',    col: '#a855f7', speed: 3.05 },
  funky:  { id: 'funky',  name: 'Funky',  col: '#4ade80', speed: 3.35 },
  spunky: { id: 'spunky', name: 'Spunky', col: '#94a3b8', speed: 3.35 }
};

const GLITCH_CHARS = ['2', '5', '6', '0', 'F', 'A', '▓', '▒', '░', '■', '◆', 'Æ', '§', 'Ψ', 'X'];
const GLITCH_COLORS = ['#ef4444', '#facc15', '#38bdf8', '#c084fc', '#4ade80', '#fb7185', '#ffffff'];

const BEST_SCORE_KEY = 'velvet_pacman256_best_v1';

// Retro WebAudio Pac-Man 256 Synthesizer (ascending 256 waka-waka, power pellet, laser, ghost chomp, 256 nuke!)
function createPacAudioSynth() {
  let ac = null;
  let wakaFlip = false;
  const ctx = () => {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ac = new AC();
      }
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    } catch { return null; }
  };

  const playWaka = (chain = 1) => {
    const c = ctx(); if (!c) return;
    const now = c.currentTime;
    wakaFlip = !wakaFlip;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    const base = 240 + Math.min(420, chain * 2.2);
    o.frequency.setValueAtTime(wakaFlip ? base : base * 1.24, now);
    o.frequency.exponentialRampToValueAtTime(wakaFlip ? base * 1.38 : base * 0.86, now + 0.065);
    g.gain.setValueAtTime(0.085, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    o.connect(g).connect(c.destination);
    o.start(now); o.stop(now + 0.08);
  };

  const playGhostChomp = (combo = 1) => {
    const c = ctx(); if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sawtooth';
    const f0 = 320 + combo * 95;
    o.frequency.setValueAtTime(f0, now);
    o.frequency.exponentialRampToValueAtTime(f0 * 2.1, now + 0.14);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    o.connect(g).connect(c.destination);
    o.start(now); o.stop(now + 0.17);
  };

  const playPowerUp = () => {
    const c = ctx(); if (!c) return;
    const now = c.currentTime;
    [523, 659, 784, 1046].forEach((f, idx) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(f, now + idx * 0.045);
      g.gain.setValueAtTime(0.08, now + idx * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.11);
      o.connect(g).connect(c.destination);
      o.start(now + idx * 0.045); o.stop(now + idx * 0.045 + 0.12);
    });
  };

  const playLaser = () => {
    const c = ctx(); if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(1180, now);
    o.frequency.exponentialRampToValueAtTime(220, now + 0.12);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    o.connect(g).connect(c.destination);
    o.start(now); o.stop(now + 0.14);
  };

  const playNuke256 = () => {
    const c = ctx(); if (!c) return;
    const now = c.currentTime;
    [220, 330, 440, 660, 880, 1320].forEach((f, idx) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now + idx * 0.04);
      o.frequency.exponentialRampToValueAtTime(f * 1.5, now + idx * 0.04 + 0.25);
      g.gain.setValueAtTime(0.11, now + idx * 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.28);
      o.connect(g).connect(c.destination);
      o.start(now + idx * 0.04); o.stop(now + idx * 0.04 + 0.30);
    });
  };

  const playKo = () => {
    const c = ctx(); if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(480, now);
    o.frequency.exponentialRampToValueAtTime(78, now + 0.42);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    o.connect(g).connect(c.destination);
    o.start(now); o.stop(now + 0.46);
  };

  return { playWaka, playGhostChomp, playPowerUp, playLaser, playNuke256, playKo };
}

let activePacCleanup = null;
export function cleanupPacman256() {
  gamepad.setMinigameHandler(null);
  if (typeof activePacCleanup === 'function') {
    try { activePacCleanup(); } catch {}
    activePacCleanup = null;
  }
}

export function mountPacman256Game(container, opts = {}) {
  cleanupPacman256();
  applyGameOrientation('arcade_pacman_256');
  gamepad.clearFocus?.();

  const {
    charDef = null,
    coop: rawCoop = false,
    p1Name: rawP1 = 'Freder Seric',
    p2Name: rawP2 = 'GraxDRE',
    skillCalibration = null,
    onComplete = null
  } = opts;

  const isTwoPads = () =>
    (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 ||
    getActiveArenaMatch?.()?.mode === 'xbox_2pad';

  const twoPadsInit = isTwoPads();
  const coop = Boolean(rawCoop || twoPadsInit);
  const firstAlly = (charDef?.name || 'GraxDRE').split(' ')[0];
  const p1Name = twoPadsInit ? 'Freder Seric' : (String(rawP1 || 'Freder Seric').trim() || 'Freder Seric');
  const p2Name = twoPadsInit ? 'GraxDRE' : (coop ? (String(rawP2 || 'GraxDRE').trim() || 'GraxDRE') : firstAlly);
  const p1Short = p1Name.split(/\s+/)[0].slice(0, 9);
  const p2Short = p2Name.split(/\s+/)[0].slice(0, 9);

  const mmr = Math.round(Number(skillCalibration?.mmr || opts?.teamMmr || 1000));
  const diff = getUniversalMmrDifficulty(mmr);
  const devProf = getDeviceProfile({ gamepadCount: gamepad?.getCount ? gamepad.getCount() : 0 });
  const isTouchDev = Boolean(devProf?.isTouch);
  const synth = createPacAudioSynth();

  let bestScore = 0;
  try { bestScore = Math.max(0, Number(localStorage.getItem(BEST_SCORE_KEY)) || 0); } catch {}

  // =========================================================================
  // INFINITE PROCEDURAL PAC-MAN 256 MAZE STORE (Map<rowIndex, RowObj>)
  // =========================================================================
  const mazeRows = new Map();
  let highestGenRow = -1;
  let chunkCounter = 0;
  let ghosts = [];
  let fireTiles = []; // { c, r, life, ownerSlot }
  let tornados = [];  // { c, r, life, vx, vy }
  let reviveHeart = null; // { c, r, forSlot }
  let sparks = [];
  let callouts = [];
  let laserFlash = []; // { c, r, dir, len, life }
  let nukeFlashT = 0;
  let ghostIdSeq = 1;

  function ensureMazeUpTo(targetRow) {
    while (highestGenRow < targetRow) {
      if (highestGenRow < 0) {
        // Safe crisp starting lobby plaza (rows 0..5) with open corridors & welcoming dots!
        const startPattern = [
          '###############',
          '#.............#',
          '#.###.###.###.#',
          '#.............#',
          '#.###.#.#.###.#',
          '#.............#'
        ];
        for (let i = 0; i < startPattern.length; i++) {
          const rIdx = ++highestGenRow;
          const cells = startPattern[i].split('').map((ch, cIdx) => ({
            wall: ch === '#',
            dot: ch === '.' && rIdx >= 2 && !(rIdx === 3 && (cIdx === 5 || cIdx === 9)),
            pellet: false,
            powerup: null,
            fruit: null
          }));
          mazeRows.set(rIdx, cells);
        }
        continue;
      }

      const chunk = MAZE_CHUNKS[chunkCounter % MAZE_CHUNKS.length];
      chunkCounter += 1;
      const startR = highestGenRow + 1;
      // Pick 1 walkable tile in this chunk for a Power-Up, 1 for a Power Pellet, 1 for a Fruit, and spawn 1-2 ghosts!
      const walkableTiles = [];
      for (let i = 0; i < chunk.length; i++) {
        const rIdx = ++highestGenRow;
        const line = chunk[i];
        const cells = [];
        for (let c = 0; c < COLS; c++) {
          const ch = line[c] || '#';
          const isWall = ch === '#';
          cells.push({
            wall: isWall,
            dot: !isWall && ch === '.',
            pellet: false,
            powerup: null,
            fruit: null
          });
          if (!isWall && c >= 1 && c <= COLS - 2) walkableTiles.push({ r: rIdx, c });
        }
        mazeRows.set(rIdx, cells);
      }

      const pickOpen = () => {
        if (!walkableTiles.length) return null;
        const idx = Math.floor(Math.random() * walkableTiles.length);
        return walkableTiles.splice(idx, 1)[0];
      };

      // Guarantee fun Pac-Man 256 power-ups & pellets regularly!
      if (chunkCounter % 2 === 1) {
        const pt = pickOpen();
        if (pt) {
          const pu = POWERUPS[Math.floor(Math.random() * POWERUPS.length)];
          const cell = mazeRows.get(pt.r)[pt.c];
          cell.dot = false;
          cell.powerup = pu;
        }
      }
      if (chunkCounter % 2 === 0) {
        const pt = pickOpen();
        if (pt) {
          const cell = mazeRows.get(pt.r)[pt.c];
          cell.dot = false;
          cell.pellet = true;
        }
      }
      if (Math.random() < 0.72) {
        const ft = pickOpen();
        if (ft) {
          const fr = FRUITS[Math.min(FRUITS.length - 1, Math.floor(startR / 18) + (Math.random() < 0.4 ? 1 : 0))];
          const cell = mazeRows.get(ft.r)[ft.c];
          cell.dot = false;
          cell.fruit = fr;
        }
      }

      // Spawn Ghosts ahead in the new chunk (scales nicely with altitude & MMR!)
      if (startR >= 9) {
        const ghostPool = ['blinky', 'pinky', 'inky', 'sue', 'funky', 'spunky'];
        const count = startR > 35 ? 2 : (chunkCounter % 2 === 0 ? 2 : 1);
        for (let g = 0; g < count; g++) {
          const gtSpot = pickOpen();
          if (!gtSpot) break;
          const kind = ghostPool[(chunkCounter + g * 2 + Math.floor(Math.random() * 2)) % ghostPool.length];
          const gDef = GHOST_TYPES[kind];
          ghosts.push({
            id: ghostIdSeq++,
            type: kind,
            col: gDef.col,
            c: gtSpot.c,
            r: gtSpot.r,
            dir: kind === 'funky' ? 'right' : 'down',
            speed: gDef.speed * Math.min(1.26, 0.92 + (diff.enemySpeedMult - 1) * 0.35 + startR * 0.0022),
            frightT: 0,
            frozenT: 0,
            asleep: kind === 'spunky',
            dashing: false,
            homeRow: gtSpot.r,
            homeCol: gtSpot.c
          });
        }
      }
    }
  }

  function isWalkable(c, r) {
    const wrappedC = ((c % COLS) + COLS) % COLS;
    const row = mazeRows.get(r);
    if (!row) return false;
    return !row[wrappedC]?.wall;
  }

  // =========================================================================
  // PLAYERS STATE (P1 = Classic Gold Pac-Man, P2 = Ribbon Rose Ms. Pac-Man!)
  // =========================================================================
  function makePlayer(slot, name, startC, startR, bodyCol, accentCol, isMs) {
    return {
      slot,
      name,
      c: startC,
      r: startR,
      dir: 'up',
      queuedDir: 'up',
      mouthPhase: slot * 1.5,
      alive: true,
      invulnT: 2.0,
      powerId: null,
      powerT: 0,
      laserCd: 0,
      fireDropAcc: 0,
      score: 0,
      dots: 0,
      ghostsEaten: 0,
      bodyCol,
      accentCol,
      isMs,
      aiCd: 0
    };
  }

  ensureMazeUpTo(26);
  const players = [
    makePlayer(0, p1Short, 5, 3, '#facc15', '#38bdf8', false),
    makePlayer(1, p2Short, 9, 3, '#fb7185', '#34d399', true)
  ];

  let p2HumanTs = twoPadsInit ? performance.now() : 0;
  let cameraRow = 5.5;
  let glitchRow = -2.2;
  let globalFreezeT = 0;
  let teamScore = 0;
  let dotChain = 0;
  let bestChain = 0;
  let nukesTriggered = 0;
  let chainGraceT = 0;
  let chompCombo = 0;
  let maxAltitude = 3;
  let animT = 0;
  let lastTs = performance.now();
  let paused = false;
  let finished = false;
  let raf = null;

  function isP2Human() {
    if (isTwoPads()) return true;
    const s2 = getSeat2LiveControl({ p2HumanTs });
    if (s2.isHuman) { p2HumanTs = performance.now(); return true; }
    return p2HumanTs > 0 && performance.now() - p2HumanTs < 12000;
  }

  function addCallout(text, worldC, worldR, col = '#fef08a', size = 16) {
    if (callouts.length >= 18) callouts.shift();
    callouts.push({ text, c: worldC, r: worldR, col, size, life: 1.3, maxLife: 1.3 });
  }

  function spawnSparksWorld(worldC, worldR, col, count = 10) {
    const room = Math.max(0, 120 - sparks.length);
    const n = Math.min(count, room);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * 6.5;
      sparks.push({ c: worldC, r: worldR, vc: Math.cos(a) * sp, vr: Math.sin(a) * sp, col, sz: 3 + Math.random() * 3.5, life: 0.55 + Math.random() * 0.25 });
    }
  }

  function spawnReviveHeartFor(downSlot) {
    const other = players[downSlot === 0 ? 1 : 0];
    if (!other || !other.alive) return;
    const targetR = Math.round(other.r) + 6;
    ensureMazeUpTo(targetR + 8);
    // Find nearest open tile around targetR
    for (let dr = 0; dr <= 4; dr++) {
      const row = mazeRows.get(targetR + dr);
      if (!row) continue;
      for (let dc = 0; dc < COLS; dc++) {
        const c = (7 + (dc % 2 === 0 ? Math.floor(dc / 2) : -Math.ceil(dc / 2)) + COLS) % COLS;
        if (!row[c].wall) {
          reviveHeart = { c, r: targetR + dr, forSlot: downSlot };
          addCallout(`💖 REVIVE ${players[downSlot].name} AHEAD!`, c, targetR + dr, '#ff9ec4', 15);
          return;
        }
      }
    }
  }

  function knockOutPlayer(pl, reason = 'ghost') {
    if (!pl.alive || pl.invulnT > 0) return;
    pl.alive = false;
    pl.powerId = null;
    pl.powerT = 0;
    synth.playKo();
    screenPunch(5);
    gamepad.rumble('big');
    spawnSparksWorld(pl.c, pl.r, pl.bodyCol, 22);
    addCallout(reason === 'glitch' ? `👾 ${pl.name} GLITCHED!` : `👻 ${pl.name} CAUGHT!`, pl.c, pl.r, '#fb7185', 16);

    const aliveCount = players.filter((p) => p.alive).length;
    if (aliveCount === 0) {
      setTimeout(finishRun, 680);
    } else {
      spawnReviveHeartFor(pl.slot);
    }
  }

  function trigger256Nuke(pl) {
    nukesTriggered += 1;
    dotChain = 0;
    nukeFlashT = 0.85;
    teamScore += 2560;
    pl.score += 2560;
    synth.playNuke256();
    screenAuraFlash('gold');
    screenPunch(7);
    burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 34);
    gamepad.rumble('big');

    // Wipe EVERY visible ghost on screen!
    ghosts.forEach((g) => {
      if (Math.abs(g.r - cameraRow) < 12) {
        spawnSparksWorld(g.c, g.r, '#fef08a', 14);
        teamScore += 256;
      }
    });
    ghosts = ghosts.filter((g) => Math.abs(g.r - cameraRow) >= 12);
    addCallout('💥 256 GLITCH NUKE!! +2560!!', 7, pl.r + 1.5, '#fef08a', 24);
  }

  function killGhost(gIdx, byPlayer, bonusLabel = '') {
    const g = ghosts[gIdx];
    if (!g) return;
    chompCombo = Math.min(4, chompCombo + 1);
    const pts = 200 * Math.pow(2, chompCombo - 1);
    teamScore += pts;
    if (byPlayer) {
      byPlayer.score += pts;
      byPlayer.ghostsEaten += 1;
    }
    synth.playGhostChomp(chompCombo);
    spawnSparksWorld(g.c, g.r, g.col, 14);
    addCallout(bonusLabel || `+${pts}!`, g.c, g.r, '#fef08a', 14);
    ghosts.splice(gIdx, 1);
  }

  function activatePowerup(pl, pu) {
    synth.playPowerUp();
    teamScore += 150;
    pl.score += 150;
    addCallout(`${pu.icon} ${pu.name}!!`, pl.c, pl.r + 0.6, pu.col, 17);
    if (pu.id === 'bomb') {
      screenPunch(5);
      spawnSparksWorld(pl.c, pl.r, '#fb7185', 26);
      for (let i = ghosts.length - 1; i >= 0; i--) {
        const g = ghosts[i];
        if (Math.hypot(g.c - pl.c, g.r - pl.r) <= 4.8) {
          killGhost(i, pl, '💣 BOOM +400!');
        }
      }
      return;
    }
    if (pu.id === 'freeze') {
      globalFreezeT = pu.dur;
      ghosts.forEach((g) => { if (Math.abs(g.r - cameraRow) < 12) g.frozenT = pu.dur; });
    }
    if (pu.id === 'tornado') {
      tornados.push({ c: pl.c, r: pl.r, life: pu.dur, vc: 0, vr: 3.5, owner: pl });
    }
    pl.powerId = pu.id;
    pl.powerT = pu.dur;
  }

  // =========================================================================
  // CLEAN ARCADE SHELL HTML
  // =========================================================================
  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1180px;padding:10px 12px;border-color:rgba(250,204,21,0.72);background:linear-gradient(155deg,#070b22,#140826);">
      <div class="between" style="margin-bottom:5px;gap:8px;flex-wrap:wrap;align-items:center;">
        <div class="row" style="gap:7px;flex-wrap:wrap;align-items:center;">
          <strong style="font-size:1.08rem;color:#fef08a;">🟡👻 PAC-MAN 256 · 2-PLAYER CO-OP</strong>
          <span class="tag tag-emerald" id="pac-seat-badge" style="font-size:0.65rem;">${twoPadsInit ? '🎮🎮 2 Controllers · Freder Seric & GraxDRE' : `💙 ${esc(p1Short)} & ${esc(p2Short)}`}</span>
          <span class="tag tag-gold" style="font-size:0.65rem;">🏆 Best: <strong id="pac-best">${bestScore}</strong></span>
        </div>
        <div class="row" style="gap:6px;">
          <button id="pac-finish-btn" class="btn btn-ghost btn-xs">✓ Finish Run</button>
          <button class="btn btn-ghost btn-xs" data-close-modal>✕ Exit</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml({ showCoopBar: false })}

      <div style="position:relative;width:100%;margin-top:5px;">
        <canvas id="pac256-canvas" class="mg-canvas" width="${W}" height="${H}" style="width:100%;height:auto;display:block;border-radius:12px;border:2px solid rgba(56,189,248,0.55);background:#040614;"></canvas>
        ${isTouchDev ? `
          <div style="position:absolute;right:14px;bottom:14px;display:grid;grid-template-columns:repeat(3,52px);gap:6px;z-index:5;">
            <div></div>
            <button type="button" class="btn btn-gold" data-pac-dir="up" style="height:52px;font-size:1.1rem;opacity:0.86;">▲</button>
            <div></div>
            <button type="button" class="btn btn-gold" data-pac-dir="left" style="height:52px;font-size:1.1rem;opacity:0.86;">◀</button>
            <button type="button" class="btn btn-gold" data-pac-dir="down" style="height:52px;font-size:1.1rem;opacity:0.86;">▼</button>
            <button type="button" class="btn btn-gold" data-pac-dir="right" style="height:52px;font-size:1.1rem;opacity:0.86;">▶</button>
          </div>
        ` : ''}
      </div>

      <div class="between" style="margin-top:6px;gap:8px;flex-wrap:wrap;font-size:0.71rem;color:#cbd5e1;">
        <span>🎮 <strong>2-Player Controls:</strong> Pad 1 / <code>WASD</code> = <strong>${esc(p1Short)}</strong> · Pad 2 / <code>Arrow Keys</code> = <strong>${esc(p2Short)}</strong></span>
        <span>💥 Outrun the <strong>256 Glitch</strong> · Chain <strong>256 Dots</strong> for a Screen-Clearing Nuke · Grab <strong>💖 Revive Hearts</strong> to rescue your partner!</span>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#pac256-canvas');
  const ctx = canvas.getContext('2d');
  const seatBadgeEl = container.querySelector('#pac-seat-badge');

  function finishRun() {
    if (finished) return;
    finished = true;
    cleanupPacman256();
    if (teamScore > bestScore) {
      bestScore = teamScore;
      try { localStorage.setItem(BEST_SCORE_KEY, String(bestScore)); } catch {}
    }
    const targetPts = Math.round(2400 + (mmr - 900) * 2.2);
    const won = teamScore >= targetPts || bestChain >= 64 || maxAltitude >= 38;
    const pct = Math.min(100, Math.max(38, Math.round(45 + (teamScore / Math.max(1500, targetPts)) * 45 + nukesTriggered * 10)));
    try { recordMatchStreakOutcome('arcade_pacman_256', won); } catch {}
    if (won) {
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 28);
      screenAuraFlash('gold');
      audio.playSuccess();
    } else {
      audio.playWarning();
    }
    onComplete?.({
      kind: 'arcade_pacman_256',
      mmrTaskId: 'arcade_pacman_256',
      won,
      pct,
      score: teamScore,
      grade: gradeFromScore(pct),
      scoreMargin: Math.round((teamScore - targetPts) / 120),
      streakRecorded: true,
      coopBonus: true,
      outcomeSummary: `🟡👻 PAC-MAN 256: ${teamScore.toLocaleString()} PTS · Best Chain ${bestChain}/256 · Altitude Row ${maxAltitude}${nukesTriggered ? ` · ${nukesTriggered}× 256 NUKE!!` : ''}!`
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_pacman_256',
    gameTitle: 'PAC-MAN 256 · 2-Player Co-Op',
    charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountPacman256Game(container, opts)
  });

  container.querySelector('#pac-finish-btn')?.addEventListener('click', finishRun);

  // Touch D-Pad + Swipe Steering for Phone
  container.querySelectorAll('[data-pac-dir]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      players[0].queuedDir = btn.getAttribute('data-pac-dir');
    });
  });
  let swipeX = 0, swipeY = 0;
  const onTouchDown = (e) => { if (e.pointerType === 'touch') { swipeX = e.clientX; swipeY = e.clientY; } };
  const onTouchUp = (e) => {
    if (e.pointerType !== 'touch') return;
    const dx = e.clientX - swipeX, dy = e.clientY - swipeY;
    if (Math.hypot(dx, dy) < 22) return;
    players[0].queuedDir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  };
  canvas.addEventListener('pointerdown', onTouchDown);
  canvas.addEventListener('pointerup', onTouchUp);

  // Keyboard (P1 WASD, P2 Arrows!)
  const onKey = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'p') { paused = !paused; return; }
    if (paused) return;
    if (k === 'w') { e.preventDefault(); players[0].queuedDir = 'up'; }
    else if (k === 's') { e.preventDefault(); players[0].queuedDir = 'down'; }
    else if (k === 'a') { e.preventDefault(); players[0].queuedDir = 'left'; }
    else if (k === 'd') { e.preventDefault(); players[0].queuedDir = 'right'; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); p2HumanTs = performance.now(); players[1].queuedDir = 'up'; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); p2HumanTs = performance.now(); players[1].queuedDir = 'down'; }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); p2HumanTs = performance.now(); players[1].queuedDir = 'left'; }
    else if (e.key === 'ArrowRight') { e.preventDefault(); p2HumanTs = performance.now(); players[1].queuedDir = 'right'; }
  };
  window.addEventListener('keydown', onKey);

  // Dual Controller D-Pad / Stick Handler!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      if (paused) return;
      const p = players[slot === 1 ? 1 : 0];
      if (slot === 1) p2HumanTs = performance.now();
      if (btn === 'UP') p.queuedDir = 'up';
      else if (btn === 'DOWN') p.queuedDir = 'down';
      else if (btn === 'LEFT') p.queuedDir = 'left';
      else if (btn === 'RIGHT') p.queuedDir = 'right';
    },
    { dasMs: 95, arrMs: 55 }
  );

  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    if (finished || paused) return;
    p2HumanTs = performance.now();
    if (btn === 'UP') players[1].queuedDir = 'up';
    else if (btn === 'DOWN') players[1].queuedDir = 'down';
    else if (btn === 'LEFT') players[1].queuedDir = 'left';
    else if (btn === 'RIGHT') players[1].queuedDir = 'right';
  });

  // Smooth Pac-Man Tile-Center Movement Engine (silky cornering — NEVER gets stuck on corners!)
  function stepPacEntity(ent, dt, speed, isPlayer = true) {
    const step = speed * dt;
    const rc = Math.round(ent.c);
    const rr = Math.round(ent.r);

    // Instant 180° reversal allowed anywhere along a corridor!
    if (ent.queuedDir && ent.queuedDir === OPPOSITE_DIR[ent.dir]) {
      ent.dir = ent.queuedDir;
    }

    // Check smooth corner turn whenever close to a tile center!
    const distCenter = Math.hypot(ent.c - rc, ent.r - rr);
    if (ent.queuedDir && ent.queuedDir !== ent.dir && distCenter <= Math.max(0.24, step * 1.45)) {
      const qv = DIRS[ent.queuedDir];
      if (isWalkable(rc + qv.dc, rr + qv.dr)) {
        ent.c = rc;
        ent.r = rr;
        ent.dir = ent.queuedDir;
      }
    }

    const dv = DIRS[ent.dir];
    const nextC = ent.c + dv.dc * step;
    const nextR = ent.r + dv.dr * step;

    // Wrap-around left/right warp tunnel!
    if (nextC < -0.45 && isWalkable(COLS - 1, rr)) {
      ent.c = COLS - 0.55;
      ent.r = rr;
      return;
    }
    if (nextC > COLS - 0.55 && isWalkable(0, rr)) {
      ent.c = -0.45;
      ent.r = rr;
      return;
    }

    // Check ahead tile wall
    const aheadC = rc + dv.dc;
    const aheadR = rr + dv.dr;
    const passingCenter =
      (dv.dc > 0 && nextC > rc) ||
      (dv.dc < 0 && nextC < rc) ||
      (dv.dr > 0 && nextR > rr) ||
      (dv.dr < 0 && nextR < rr);

    if (passingCenter && !isWalkable(aheadC, aheadR)) {
      ent.c = rc;
      ent.r = rr;
      if (isPlayer && ent.queuedDir && ent.queuedDir !== ent.dir) {
        const qv = DIRS[ent.queuedDir];
        if (isWalkable(rc + qv.dc, rr + qv.dr)) ent.dir = ent.queuedDir;
      }
      return;
    }

    // Gently keep centered on perpendicular axis so corners feel crisp!
    if (dv.dc !== 0) ent.r += (rr - ent.r) * Math.min(1, dt * 16);
    if (dv.dr !== 0) ent.c += (rc - ent.c) * Math.min(1, dt * 16);
    ent.c = nextC;
    ent.r = nextR;
  }

  // Smart Co-Op AI steering for P2 when playing Solo!
  function steerSoloAiPartner(pl, dt) {
    pl.aiCd -= dt;
    if (pl.aiCd > 0) return;
    pl.aiCd = 0.08;
    const rc = Math.round(pl.c);
    const rr = Math.round(pl.r);
    let bestDir = pl.dir;
    let bestScore = -1e9;
    for (const d of DIR_LIST) {
      const v = DIRS[d];
      const nc = ((rc + v.dc) + COLS) % COLS;
      const nr = rr + v.dr;
      if (!isWalkable(nc, nr)) continue;
      let sc = (nr - glitchRow) * 1.4; // Stay safely above the 256 Glitch!
      if (d === OPPOSITE_DIR[pl.dir]) sc -= 3.5;
      const cell = mazeRows.get(nr)?.[nc];
      if (cell?.dot) sc += 5.5;
      if (cell?.powerup) sc += 14;
      if (cell?.pellet) sc += 11;
      if (cell?.fruit) sc += 9;
      if (reviveHeart && reviveHeart.forSlot === 0) {
        sc -= Math.hypot(nc - reviveHeart.c, nr - reviveHeart.r) * 3.8;
      } else if (players[0].alive) {
        // Stay comfortably close to P1's altitude!
        sc -= Math.abs(nr - (players[0].r + 1)) * 1.1;
      }
      // Dodge active dangerous ghosts!
      for (const g of ghosts) {
        if (g.frightT > 0 || g.frozenT > 0) {
          if (Math.hypot(nc - g.c, nr - g.r) < 3.5) sc += 7;
        } else {
          const gd = Math.hypot(nc - g.c, nr - g.r);
          if (gd < 3.6) sc -= (4.0 - gd) * 18;
        }
      }
      if (sc > bestScore) { bestScore = sc; bestDir = d; }
    }
    pl.queuedDir = bestDir;
  }

  function eatTileItem(pl, tc, tr) {
    const row = mazeRows.get(tr);
    if (!row) return;
    const cell = row[((tc % COLS) + COLS) % COLS];
    if (!cell) return;
    if (cell.dot) {
      cell.dot = false;
      dotChain += 1;
      chainGraceT = 1.65;
      bestChain = Math.max(bestChain, dotChain);
      const pts = 10 + Math.min(40, Math.floor(dotChain / 12) * 5);
      teamScore += pts;
      pl.score += pts;
      pl.dots += 1;
      synth.playWaka(dotChain);
      if (dotChain >= 256) trigger256Nuke(pl);
    }
    if (cell.pellet) {
      cell.pellet = false;
      chompCombo = 0;
      teamScore += 100;
      pl.score += 100;
      synth.playPowerUp();
      ghosts.forEach((g) => {
        if (Math.abs(g.r - cameraRow) < 12) {
          g.frightT = 7.0;
          g.asleep = false;
          g.dir = OPPOSITE_DIR[g.dir] || 'down';
        }
      });
      addCallout('🔵 POWER PELLET!!', tc, tr + 0.5, '#60a5fa', 16);
    }
    if (cell.powerup) {
      const pu = cell.powerup;
      cell.powerup = null;
      activatePowerup(pl, pu);
    }
    if (cell.fruit) {
      const fr = cell.fruit;
      cell.fruit = null;
      teamScore += fr.pts;
      pl.score += fr.pts;
      synth.playPowerUp();
      addCallout(`${fr.icon} +${fr.pts}!`, tc, tr + 0.5, fr.col, 16);
    }
  }

  // Convert world (c, r) to canvas screen (x, y)
  function worldToScreen(c, r) {
    return {
      x: MAZE_X + c * TILE + TILE / 2,
      y: H * 0.56 - (r - cameraRow) * TILE
    };
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupPacman256(); return; }
    const dt = safeFrameDt(ts, lastTs) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;
    if (nukeFlashT > 0) nukeFlashT = Math.max(0, nukeFlashT - dt);

    // Poll analog sticks continuously for ultra-responsive 2-controller steering!
    if (!paused) {
      const gps = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
      gps.slice(0, 2).forEach((gp, idx) => {
        const ax = Number(gp.axes?.[0] || 0);
        const ay = Number(gp.axes?.[1] || 0);
        if (Math.hypot(ax, ay) > 0.36) {
          if (idx === 1) p2HumanTs = performance.now();
          players[idx].queuedDir = Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'right' : 'left') : (ay < 0 ? 'up' : 'down');
        }
      });

      const p2Live = isP2Human();
      if (seatBadgeEl) {
        seatBadgeEl.textContent = p2Live ? `🎮🎮 2P Co-Op · ${p1Short} & ${p2Short}` : `💙 ${p1Short} + 🤖 AI ${p2Short}`;
      }

      if (globalFreezeT > 0) globalFreezeT = Math.max(0, globalFreezeT - dt);
      if (chainGraceT > 0) {
        chainGraceT -= dt;
        if (chainGraceT <= 0 && dotChain > 0) dotChain = 0;
      }

      // 1. Update Players
      const baseSpeed = 5.45;
      players.forEach((pl) => {
        if (!pl.alive) return;
        if (pl.invulnT > 0) pl.invulnT = Math.max(0, pl.invulnT - dt);
        if (pl.slot === 1 && !p2Live) steerSoloAiPartner(pl, dt);

        const spdBoost = pl.powerId === 'fire' || pl.powerId === 'magnet' ? 1.12 : 1.0;
        stepPacEntity(pl, dt, baseSpeed * spdBoost, true);
        pl.mouthPhase += dt * 16;

        const tc = Math.round(pl.c);
        const tr = Math.round(pl.r);
        if (tr > maxAltitude) maxAltitude = tr;
        eatTileItem(pl, tc, tr);

        // Magnet Power-Up vacuums nearby dots & fruits in 3.2-tile radius!
        if (pl.powerId === 'magnet') {
          for (let dr = -3; dr <= 3; dr++) {
            for (let dc = -3; dc <= 3; dc++) {
              if (Math.hypot(dc, dr) <= 3.2) eatTileItem(pl, tc + dc, tr + dr);
            }
          }
        }

        // Fire Trail drops scorching flames behind you!
        if (pl.powerId === 'fire') {
          pl.fireDropAcc += dt;
          if (pl.fireDropAcc >= 0.14) {
            pl.fireDropAcc = 0;
            fireTiles.push({ c: tc, r: tr, life: 2.8, owner: pl });
            if (fireTiles.length > 32) fireTiles.shift();
          }
        }

        // Laser Beam fires continuously down the corridor ahead!
        if (pl.powerId === 'laser') {
          pl.laserCd -= dt;
          if (pl.laserCd <= 0) {
            pl.laserCd = 0.22;
            const dv = DIRS[pl.dir];
            let beamLen = 0;
            for (let step = 1; step <= 7; step++) {
              const bc = ((tc + dv.dc * step) + COLS) % COLS;
              const br = tr + dv.dr * step;
              if (!isWalkable(bc, br)) break;
              beamLen = step;
              for (let gi = ghosts.length - 1; gi >= 0; gi--) {
                if (Math.hypot(ghosts[gi].c - bc, ghosts[gi].r - br) < 0.85) {
                  killGhost(gi, pl, '⚡ ZAPPED!');
                }
              }
            }
            if (beamLen > 0) {
              laserFlash.push({ c: pl.c, r: pl.r, dir: pl.dir, len: beamLen, life: 0.16 });
              synth.playLaser();
            }
          }
        }

        if (pl.powerT > 0) {
          pl.powerT -= dt;
          if (pl.powerT <= 0) { pl.powerT = 0; pl.powerId = null; }
        }

        // Check Co-Op Revive Heart pickup!
        if (reviveHeart && Math.hypot(pl.c - reviveHeart.c, pl.r - reviveHeart.r) < 0.95) {
          const revived = players[reviveHeart.forSlot];
          if (revived && !revived.alive) {
            revived.alive = true;
            revived.c = pl.c;
            revived.r = pl.r;
            revived.dir = pl.dir;
            revived.queuedDir = pl.dir;
            revived.invulnT = 2.8;
            synth.playPowerUp();
            screenAuraFlash('gold');
            addCallout(`💖 ${revived.name} REVIVED!!`, pl.c, pl.r + 1, '#ff9ec4', 18);
          }
          reviveHeart = null;
        }
      });

      // 2. Smooth Camera Follow + Infinite Maze Expansion + Rising 256 Glitch Wave!
      const alivePlayers = players.filter((p) => p.alive);
      if (alivePlayers.length > 0) {
        const leadRow = Math.max(...alivePlayers.map((p) => p.r));
        const targetCam = Math.max(cameraRow, leadRow - 0.8);
        cameraRow += (targetCam - cameraRow) * Math.min(1, dt * 5.2);
        ensureMazeUpTo(Math.ceil(cameraRow) + 18);
      }

      if (globalFreezeT <= 0) {
        const glitchSpeed = Math.min(2.65, 1.18 + maxAltitude * 0.012);
        glitchRow = Math.max(glitchRow + glitchSpeed * dt, cameraRow - 8.2);
      }

      // Cull old rows far below glitch to keep RAM feather-light!
      const cullRow = Math.floor(glitchRow) - 6;
      for (const k of mazeRows.keys()) {
        if (k < cullRow) mazeRows.delete(k);
      }

      // Check 256 Glitch swallowing players!
      players.forEach((pl) => {
        if (pl.alive && pl.r <= glitchRow + 0.35) {
          knockOutPlayer(pl, 'glitch');
        }
      });

      // 3. Update Fire Tiles & Autonomous Hunting Tornados!
      fireTiles = fireTiles.filter((f) => {
        f.life -= dt;
        if (f.life <= 0) return false;
        for (let gi = ghosts.length - 1; gi >= 0; gi--) {
          if (Math.hypot(ghosts[gi].c - f.c, ghosts[gi].r - f.r) < 0.85) {
            killGhost(gi, f.owner, '🔥 BURNED!');
          }
        }
        return true;
      });

      tornados = tornados.filter((t) => {
        t.life -= dt;
        if (t.life <= 0) return false;
        // Steer gently toward closest ghost!
        let nearG = null, bestD = 99;
        for (const g of ghosts) {
          const d = Math.hypot(g.c - t.c, g.r - t.r);
          if (d < bestD) { bestD = d; nearG = g; }
        }
        if (nearG) {
          const ang = Math.atan2(nearG.r - t.r, nearG.c - t.c);
          t.c += Math.cos(ang) * 5.4 * dt;
          t.r += Math.sin(ang) * 5.4 * dt;
        } else {
          t.r += 3.5 * dt;
        }
        for (let gi = ghosts.length - 1; gi >= 0; gi--) {
          if (Math.hypot(ghosts[gi].c - t.c, ghosts[gi].r - t.r) < 1.1) {
            killGhost(gi, t.owner, '🌪️ LAUNCHED!');
          }
        }
        return true;
      });

      // 4. Update Ghosts & Player-Ghost Collisions!
      for (let gi = ghosts.length - 1; gi >= 0; gi--) {
        const g = ghosts[gi];
        if (g.r < glitchRow - 1.5) { ghosts.splice(gi, 1); continue; }
        if (g.frightT > 0) g.frightT = Math.max(0, g.frightT - dt);
        if (g.frozenT > 0) g.frozenT = Math.max(0, g.frozenT - dt);

        // Closest living player
        let targetPl = null, minD = 999;
        for (const pl of alivePlayers) {
          const d = Math.hypot(pl.c - g.c, pl.r - g.r);
          if (d < minD) { minD = d; targetPl = pl; }
        }

        // Spunky wakes up when a player comes near!
        if (g.asleep && minD < 4.5) {
          g.asleep = false;
          addCallout('❗ SPUNKY WOKE UP!', g.c, g.r + 0.6, '#cbd5e1', 12);
        }

        if (!g.asleep && g.frozenT <= 0) {
          // Pinky dashes if lined up horizontally/vertically with a player!
          let spd = g.frightT > 0 ? g.speed * 0.62 : g.speed;
          g.dashing = false;
          if (g.type === 'pinky' && g.frightT <= 0 && targetPl) {
            if (Math.abs(targetPl.r - g.r) < 0.45 && Math.abs(targetPl.c - g.c) < 6) {
              g.queuedDir = targetPl.c > g.c ? 'right' : 'left';
              spd *= 1.65;
              g.dashing = true;
            } else if (Math.abs(targetPl.c - g.c) < 0.45 && Math.abs(targetPl.r - g.r) < 6) {
              g.queuedDir = targetPl.r > g.r ? 'up' : 'down';
              spd *= 1.65;
              g.dashing = true;
            }
          }

          // Decide ghost direction at intersections
          const rc = Math.round(g.c);
          const rr = Math.round(g.r);
          if (Math.hypot(g.c - rc, g.r - rr) < 0.14) {
            const validDirs = DIR_LIST.filter((d) => isWalkable(rc + DIRS[d].dc, rr + DIRS[d].dr));
            const nonRev = validDirs.filter((d) => d !== OPPOSITE_DIR[g.dir]);
            const choices = nonRev.length ? nonRev : validDirs;
            if (choices.length && targetPl) {
              if (g.frightT > 0) {
                // Run away from closest player!
                choices.sort((a, b) =>
                  Math.hypot(rc + DIRS[b].dc - targetPl.c, rr + DIRS[b].dr - targetPl.r) -
                  Math.hypot(rc + DIRS[a].dc - targetPl.c, rr + DIRS[a].dr - targetPl.r)
                );
                g.queuedDir = choices[0];
              } else if (g.type === 'blinky' || g.type === 'spunky') {
                choices.sort((a, b) =>
                  Math.hypot(rc + DIRS[a].dc - targetPl.c, rr + DIRS[a].dr - targetPl.r) -
                  Math.hypot(rc + DIRS[b].dc - targetPl.c, rr + DIRS[b].dr - targetPl.r)
                );
                g.queuedDir = choices[0];
              } else if (g.type === 'funky') {
                g.queuedDir = choices.includes(g.dir) ? g.dir : choices[Math.floor(Math.random() * choices.length)];
              } else {
                // Organic patrol + occasional chase
                if (Math.random() < 0.52) {
                  choices.sort((a, b) =>
                    Math.hypot(rc + DIRS[a].dc - targetPl.c, rr + DIRS[a].dr - targetPl.r) -
                    Math.hypot(rc + DIRS[b].dc - targetPl.c, rr + DIRS[b].dr - targetPl.r)
                  );
                  g.queuedDir = choices[0];
                } else {
                  g.queuedDir = choices[Math.floor(Math.random() * choices.length)];
                }
              }
            }
          }
          stepPacEntity(g, dt, spd, false);
        }

        // Check collision against living players!
        for (const pl of alivePlayers) {
          if (Math.hypot(pl.c - g.c, pl.r - g.r) < 0.72) {
            if (g.frightT > 0 || g.frozenT > 0) {
              killGhost(gi, pl, g.frozenT > 0 ? '❄️ SHATTERED!' : '');
              break;
            } else if (pl.invulnT <= 0) {
              knockOutPlayer(pl, 'ghost');
            }
          }
        }
      }
    }

    // =========================================================================
    // CRISP NEON RETRO-ARCADE RENDERING!
    // =========================================================================
    ctx.fillStyle = '#040614';
    ctx.fillRect(0, 0, W, H);

    // Subtle arcade side-bezel panels
    const sideGradL = ctx.createLinearGradient(0, 0, MAZE_X, 0);
    sideGradL.addColorStop(0, '#0a0820'); sideGradL.addColorStop(1, '#0d1438');
    ctx.fillStyle = sideGradL;
    ctx.fillRect(0, 0, MAZE_X - 4, H);
    const sideGradR = ctx.createLinearGradient(MAZE_X + MAZE_W, 0, W, 0);
    sideGradR.addColorStop(0, '#1e0a2e'); sideGradR.addColorStop(1, '#0a0820');
    ctx.fillStyle = sideGradR;
    ctx.fillRect(MAZE_X + MAZE_W + 4, 0, W - (MAZE_X + MAZE_W + 4), H);

    // Clip central Pac-Man 256 maze viewport cleanly
    ctx.save();
    ctx.beginPath();
    ctx.rect(MAZE_X, 0, MAZE_W, H);
    ctx.clip();

    // Maze Background Grid Sheen
    ctx.fillStyle = '#030510';
    ctx.fillRect(MAZE_X, 0, MAZE_W, H);

    const minVisR = Math.floor(cameraRow - 10);
    const maxVisR = Math.ceil(cameraRow + 12);

    // 1. Draw Neon Cobalt Maze Walls + Glowing Dots, Pellets, Fruits & Power-Ups!
    for (let r = minVisR; r <= maxVisR; r++) {
      const row = mazeRows.get(r);
      if (!row) continue;
      for (let c = 0; c < COLS; c++) {
        const cell = row[c];
        const pt = worldToScreen(c, r);
        const tx = pt.x - TILE / 2;
        const ty = pt.y - TILE / 2;

        if (cell.wall) {
          // Iconic Pac-Man 256 3D-extruded glowing cobalt neon wall tile!
          ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
          ctx.fillRect(tx, ty, TILE, TILE);
          ctx.fillStyle = '#0d1842';
          ctx.fillRect(tx + 2, ty + 2, TILE - 4, TILE - 4);
          const wallGrad = ctx.createLinearGradient(tx + 3, ty + 3, tx + 3, ty + TILE - 4);
          wallGrad.addColorStop(0, '#2563eb');
          wallGrad.addColorStop(0.45, '#1e3a8a');
          wallGrad.addColorStop(1, '#111d4a');
          ctx.fillStyle = wallGrad;
          ctx.fillRect(tx + 3, ty + 3, TILE - 6, TILE - 8);
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 2;
          ctx.strokeRect(tx + 3.5, ty + 3.5, TILE - 7, TILE - 7);
          ctx.fillStyle = 'rgba(191, 219, 254, 0.36)';
          ctx.fillRect(tx + 5, ty + 4.5, TILE - 10, 3.5);
        } else {
          if (cell.dot) {
            // Bright warm Pac-Dot with glowing neon halo (blazes golden on high chain!)
            const hot = dotChain >= 80;
            ctx.fillStyle = hot ? 'rgba(250, 204, 21, 0.28)' : 'rgba(253, 230, 138, 0.18)';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, hot ? 9.5 : 7.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = hot ? '#fde047' : '#fef08a';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, hot ? 5.0 : 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(pt.x - 1.1, pt.y - 1.1, 1.4, 0, Math.PI * 2);
            ctx.fill();
          } else if (cell.pellet) {
            const pr = 9.5 + Math.sin(animT * 9) * 2.2;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.26)';
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pr + 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(250, 204, 21, 0.38)';
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pr + 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pr, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(pt.x - 2.8, pt.y - 2.8, pr * 0.36, 0, Math.PI * 2); ctx.fill();
          } else if (cell.powerup) {
            const pu = cell.powerup;
            const bob = Math.sin(animT * 6 + c) * 3;
            ctx.fillStyle = pu.col;
            ctx.globalAlpha = 0.26;
            ctx.beginPath(); ctx.arc(pt.x, pt.y + bob, 17, 0, Math.PI * 2); ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = pu.col;
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.arc(pt.x, pt.y + bob, 14, 0, Math.PI * 2); ctx.stroke();
            ctx.font = '900 18px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(pu.icon, pt.x, pt.y + bob + 1);
          } else if (cell.fruit) {
            ctx.font = '900 20px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(cell.fruit.icon, pt.x, pt.y + Math.sin(animT * 5 + r) * 2.5);
          }
        }
      }
    }

    // 2. Fire Trail Tiles & Laser Beams & Swirling Tornados!
    fireTiles.forEach((f) => {
      const pt = worldToScreen(f.c, f.r);
      const a = Math.min(1, f.life);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      const g = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, 18);
      g.addColorStop(0, '#fef08a'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    laserFlash = laserFlash.filter((lf) => {
      lf.life -= dt;
      if (lf.life <= 0) return false;
      const p0 = worldToScreen(lf.c, lf.r);
      const dv = DIRS[lf.dir];
      const p1 = worldToScreen(lf.c + dv.dc * lf.len, lf.r + dv.dr * lf.len);
      ctx.save();
      ctx.globalAlpha = lf.life / 0.16;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      ctx.restore();
      return true;
    });

    tornados.forEach((t) => {
      const pt = worldToScreen(t.c, t.r);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(animT * 14);
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 1.4); ctx.stroke();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, Math.PI * 2.5); ctx.stroke();
      ctx.restore();
    });

    // 3. Pulsing Co-Op Revive Heart!
    if (reviveHeart) {
      const pt = worldToScreen(reviveHeart.c, reviveHeart.r);
      const sc = 1 + Math.sin(animT * 8) * 0.16;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(244, 114, 182, 0.34)';
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
      ctx.font = '900 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('💖', 0, 1);
      ctx.restore();
    }

    // 4. Crisp Classic Ghosts!
    ghosts.forEach((g) => {
      const pt = worldToScreen(g.c, g.r);
      if (pt.y < -40 || pt.y > H + 40) return;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      const isFright = g.frightT > 0;
      const isFrozen = g.frozenT > 0;
      const bodyCol = isFrozen
        ? '#67e8f9'
        : isFright
        ? (g.frightT < 2 && Math.floor(animT * 10) % 2 === 0 ? '#ffffff' : '#2563eb')
        : g.col;
      const r = 15.5;
      // Soft glowing ghost aura
      ctx.fillStyle = bodyCol;
      ctx.globalAlpha = 0.22;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.38, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      // Glossy radial ghost dome + wavy skirt
      const gg = ctx.createRadialGradient(-5, -8, 2, 0, 2, r * 1.25);
      gg.addColorStop(0, '#ffffff');
      gg.addColorStop(0.28, bodyCol);
      gg.addColorStop(1, bodyCol);
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(0, -2, r, Math.PI, 0);
      ctx.lineTo(r, r - 2);
      for (let i = 2; i >= -2; i--) {
        ctx.lineTo((i / 2) * r, r - 2 - (Math.abs(i) % 2 === 1 ? 5 : 0));
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      if (isFrozen) {
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(-r - 2, -r - 3, r * 2 + 4, r * 2 + 4);
      }

      // Expressive Ghost Eyes (or ZzZ when Spunky sleeps!)
      if (g.asleep) {
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, -3); ctx.lineTo(-2, -3);
        ctx.moveTo(2, -3); ctx.lineTo(8, -3);
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Zz', 12, -16 + Math.sin(animT * 4) * 3);
      } else if (isFright) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(-5, -3, 2.5, 0, Math.PI * 2); ctx.arc(5, -3, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-7, 5); ctx.lineTo(-3, 3); ctx.lineTo(0, 5); ctx.lineTo(3, 3); ctx.lineTo(7, 5); ctx.stroke();
      } else {
        const dv = DIRS[g.dir] || DIRS.down;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(-5.5, -4, 4.4, 5.2, 0, 0, Math.PI * 2); ctx.ellipse(5.5, -4, 4.4, 5.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-5.5 + dv.dc * 2, -4 - dv.dr * 2, 2.2, 0, Math.PI * 2);
        ctx.arc(5.5 + dv.dc * 2, -4 - dv.dr * 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 5. Chomping Pac-Man (P1 Gold) & Ribbon Ms. Pac-Man (P2 Rose)!
    players.forEach((pl) => {
      if (!pl.alive) return;
      const pt = worldToScreen(pl.c, pl.r);
      const dv = DIRS[pl.dir] || DIRS.up;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      if (pl.invulnT > 0 && Math.floor(animT * 14) % 2 === 0) ctx.globalAlpha = 0.55;

      // Glowing power-up aura ring!
      if (pl.powerId) {
        const pObj = POWERUPS.find((p) => p.id === pl.powerId);
        ctx.strokeStyle = pObj?.col || '#fef08a';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 21 + Math.sin(animT * 12) * 2, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.strokeStyle = pl.accentCol;
        ctx.lineWidth = 2;
        ctx.globalAlpha *= 0.65;
        ctx.beginPath(); ctx.arc(0, 0, 18.5, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = pl.invulnT > 0 && Math.floor(animT * 14) % 2 === 0 ? 0.55 : 1;
      }

      ctx.save();
      ctx.rotate(dv.ang);
      const bite = 0.14 + Math.abs(Math.sin(pl.mouthPhase)) * 0.58;
      // Glossy 3D spherical arcade Pac-Man body!
      const pg = ctx.createRadialGradient(-5, -6, 2, 0, 0, 16.5);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.32, pl.bodyCol);
      pg.addColorStop(1, pl.slot === 0 ? '#d97706' : '#db2777');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 15.5, bite, Math.PI * 2 - bite);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.48)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Glossy specular sheen + expressive eye
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(-5, -7, 4.5, 2.3, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(2, -8, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(2.8, -8.8, 0.9, 0, Math.PI * 2); ctx.fill();
      // Stylish Pink Ribbon Bow for P2 Ms. Pac-Man (GraxDRE)!
      if (pl.isMs) {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-6, -13); ctx.lineTo(-14, -19); ctx.lineTo(-12, -9); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, -13); ctx.lineTo(1, -20); ctx.lineTo(-1, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // Tiny clear P1 / P2 nameplate pill above character!
      ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = pl.accentCol;
      ctx.strokeStyle = 'rgba(4,6,18,0.9)';
      ctx.lineWidth = 3;
      ctx.strokeText(pl.slot === 0 ? `P1 ${pl.name}` : `P2 ${pl.name}`, 0, -23);
      ctx.fillText(pl.slot === 0 ? `P1 ${pl.name}` : `P2 ${pl.name}`, 0, -23);
      ctx.restore();
    });

    // 6. THE ICONIC RISING 256 GLITCH WAVE!!
    const glitchScreenY = worldToScreen(0, glitchRow).y;
    if (glitchScreenY < H + 40) {
      const startRowG = Math.floor(glitchRow) + 1;
      for (let gr = startRowG; gr >= startRowG - 8; gr--) {
        for (let gc = 0; gc < COLS; gc++) {
          const jitter = Math.sin(gc * 13.7 + gr * 7.3 + Math.floor(animT * 10) * 1.9);
          if (gr === startRowG && jitter < -0.15) continue; // jagged glitch frontier!
          const pt = worldToScreen(gc, gr);
          const colIdx = Math.abs(Math.floor(jitter * 97 + gc * 3)) % GLITCH_COLORS.length;
          const chIdx = Math.abs(Math.floor(jitter * 53 + gr * 11)) % GLITCH_CHARS.length;
          ctx.fillStyle = gr === startRowG ? 'rgba(15, 6, 30, 0.85)' : '#060312';
          ctx.fillRect(pt.x - TILE / 2, pt.y - TILE / 2, TILE, TILE);
          ctx.fillStyle = globalFreezeT > 0 ? '#67e8f9' : GLITCH_COLORS[colIdx];
          ctx.globalAlpha = gr === startRowG ? 0.92 : 0.78;
          ctx.font = '900 22px monospace';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(GLITCH_CHARS[chIdx], pt.x, pt.y);
          ctx.globalAlpha = 1;
        }
      }
      // Neon Glitch frontier warning strip with glowing bloom + CRT scanlines!
      ctx.fillStyle = globalFreezeT > 0 ? 'rgba(103,232,249,0.28)' : 'rgba(244,63,94,0.32)';
      ctx.fillRect(MAZE_X, glitchScreenY - 12, MAZE_W, 20);
      ctx.fillStyle = globalFreezeT > 0 ? '#67e8f9' : '#f43f5e';
      ctx.fillRect(MAZE_X, glitchScreenY - 3, MAZE_W, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let sy = Math.max(0, Math.floor(glitchScreenY)); sy < H; sy += 6) {
        ctx.fillRect(MAZE_X, sy, MAZE_W, 2);
      }
    }

    // 7. Sparks, Callouts & 256 Nuke Golden Flash!
    sparks = sparks.filter((s) => {
      s.c += s.vc * dt; s.r += s.vr * dt; s.life -= dt;
      if (s.life <= 0) return false;
      const pt = worldToScreen(s.c, s.r);
      ctx.save(); ctx.globalAlpha = Math.max(0, s.life * 1.5);
      ctx.fillStyle = s.col;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, s.sz, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    });

    callouts = callouts.filter((co) => {
      co.r += dt * 1.4; co.life -= dt;
      if (co.life <= 0) return false;
      const pt = worldToScreen(co.c, co.r);
      ctx.save();
      ctx.globalAlpha = Math.min(1, co.life * 2);
      ctx.font = `900 ${co.size}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(4,6,18,0.95)'; ctx.lineWidth = 4.5;
      ctx.strokeText(co.text, pt.x, pt.y);
      ctx.fillStyle = co.col;
      ctx.fillText(co.text, pt.x, pt.y);
      ctx.restore();
      return true;
    });

    if (nukeFlashT > 0) {
      ctx.fillStyle = `rgba(254, 240, 138, ${nukeFlashT * 0.55})`;
      ctx.fillRect(MAZE_X, 0, MAZE_W, H);
    }

    ctx.restore(); // End maze clip

    // Neon Borders framing the Maze!
    ctx.strokeStyle = globalFreezeT > 0 ? '#67e8f9' : '#3b82f6';
    ctx.lineWidth = 3;
    ctx.strokeRect(MAZE_X, 1, MAZE_W, H - 2);

    // =========================================================================
    // CRISP LEFT & RIGHT SIDE ARCADE HUD PANELS (ZERO OBSTRUCTION ON MAZE!)
    // =========================================================================
    // Left Panel: P1 Card + Live 256 Chain Meter!
    ctx.save();
    ctx.fillStyle = 'rgba(12, 16, 38, 0.92)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(14, 18, MAZE_X - 30, 162, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`👑 P1 · ${p1Short}`, 28, 42);
    ctx.fillStyle = players[0].alive ? '#4ade80' : '#fb7185';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(players[0].alive ? '● ALIVE & CHOMPING' : '💖 DOWN — GRAB HEART!', 28, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${players[0].score.toLocaleString()}`, 28, 92);
    const p1Pu = players[0].powerId ? POWERUPS.find((p) => p.id === players[0].powerId) : null;
    ctx.fillStyle = p1Pu ? p1Pu.col : '#94a3b8';
    ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(p1Pu ? `${p1Pu.icon} ${p1Pu.name} (${players[0].powerT.toFixed(1)}s)` : 'Power-Up: Ready', 28, 122);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Dots: ${players[0].dots} · Ghosts: ${players[0].ghostsEaten}`, 28, 148);

    // 256 Chain Gauge (Left Lower!)
    ctx.fillStyle = 'rgba(18, 10, 36, 0.94)';
    ctx.strokeStyle = dotChain >= 200 ? '#facc15' : 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(14, 198, MAZE_X - 30, 152, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('⚡ 256 DOT CHAIN', 28, 224);
    ctx.font = '900 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = dotChain >= 150 ? '#fb923c' : '#ffffff';
    ctx.fillText(`${dotChain}`, 28, 266);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`/ 256 FOR NUKE!`, 96, 264);
    // Progress bar
    const cw = MAZE_X - 58;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.roundRect(28, 290, cw, 12, 6); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.roundRect(28, 290, cw * Math.min(1, dotChain / 256), 12, 6); ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Best Chain: ${bestChain} · Nukes: ${nukesTriggered}`, 28, 326);

    // Right Panel: P2 Card + Team Score & Power-Up Legend!
    const rx = MAZE_X + MAZE_W + 16;
    const rw = W - rx - 14;
    ctx.fillStyle = 'rgba(28, 12, 34, 0.92)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rx, 18, rw, 162, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`🎀 P2 · ${p2Short}`, rx + 14, 42);
    ctx.fillStyle = players[1].alive ? '#4ade80' : '#fb7185';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(players[1].alive ? '● ALIVE & CHOMPING' : '💖 DOWN — GRAB HEART!', rx + 14, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${players[1].score.toLocaleString()}`, rx + 14, 92);
    const p2Pu = players[1].powerId ? POWERUPS.find((p) => p.id === players[1].powerId) : null;
    ctx.fillStyle = p2Pu ? p2Pu.col : '#94a3b8';
    ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(p2Pu ? `${p2Pu.icon} ${p2Pu.name} (${players[1].powerT.toFixed(1)}s)` : 'Power-Up: Ready', rx + 14, 122);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Dots: ${players[1].dots} · Ghosts: ${players[1].ghostsEaten}`, rx + 14, 148);

    // Team Score & Power-Up Quick Key (Right Lower!)
    ctx.fillStyle = 'rgba(14, 10, 28, 0.94)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rx, 198, rw, 260, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('🏆 TEAM SCORE', rx + 14, 222);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${teamScore.toLocaleString()}`, rx + 14, 254);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Altitude: Row ${maxAltitude}`, rx + 14, 276);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('POWER-UPS:', rx + 14, 304);
    POWERUPS.forEach((pu, idx) => {
      ctx.fillStyle = pu.col;
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${pu.icon} ${pu.name}`, rx + 14, 326 + idx * 21);
    });
    ctx.restore();

    if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸️ PAC-MAN 256 PAUSED',
        subtitle: 'Press [Start] or [P] to resume!',
        accent: '#facc15'
      });
    }

    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  activePacCleanup = () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointerdown', onTouchDown);
    canvas.removeEventListener('pointerup', onTouchUp);
    gamepad.setMinigameHandler(null);
    releaseGameOrientation();
    try { unsubRemoteP2?.(); } catch {}
    try { unbindQol?.(); } catch {}
  };
}
