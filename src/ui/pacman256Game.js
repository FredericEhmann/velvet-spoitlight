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
import { getActiveSeasonTheme } from '../engine/seasonThemes.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const COLS = 27;
const TILE = 36;
const W = 1320;
const H = 680;
const MAZE_W = COLS * TILE; // 972px panoramic ultra-wide PAC-MAN 256 mega-maze!
const MAZE_X = Math.floor((W - MAZE_W) / 2); // 174px sleek HUD panels on left & right!

// Direction vectors (world row r increases UPWARD! col c increases RIGHTWARD!)
const DIRS = {
  up:    { dc: 0,  dr: 1,  ang: -Math.PI * 0.5 },
  down:  { dc: 0,  dr: -1, ang: Math.PI * 0.5 },
  left:  { dc: -1, dr: 0,  ang: Math.PI },
  right: { dc: 1,  dr: 0,  ang: 0 }
};
const DIR_LIST = ['up', 'down', 'left', 'right'];
const OPPOSITE_DIR = { up: 'down', down: 'up', left: 'right', right: 'left' };

// Handcrafted 27-col ULTRA-WIDE symmetrical PAC-MAN 256 maze chunks!
// Every row is strictly 27 chars wide with 7 continuous vertical highways (cols 1, 5, 9, 13, 17, 21, 25) + warp tunnels!
const MAZE_CHUNKS = [
  [
    '#.........................#',
    '#.###.###.###.###.###.###.#',
    '#.#.......#.....#.......#.#',
    '#.##..###.##...##.###..##.#',
    '#.........................#',
    '###.#.###.##...##.###.#.###'
  ],
  [
    '#.........................#',
    '#.###.#.###.#.#.###.#.###.#',
    '...........................', // Panoramic wrap-around horizontal warp tunnel!
    '#.###.#.###.#.#.###.#.###.#',
    '#...#####...#.#...#####...#',
    '###.#.###.##...##.###.#.###'
  ],
  [
    '#.........................#',
    '#.##..###.##...##.###..##.#',
    '#..#....#...#.#...#....#..#',
    '#.#.###.#.#.#.#.#.#.###.#.#',
    '#.........................#',
    '#.###.###.###.###.###.###.#'
  ],
  [
    '#.........................#',
    '#.###.###.###.###.###.###.#',
    '#.........................#',
    '###.#.###.##...##.###.#.###',
    '#.#.......#.....#.......#.#',
    '#...#####...#.#...#####...#'
  ],
  [
    '#.........................#',
    '#.#.###.#.#.#.#.#.#.###.#.#',
    '#.........................#',
    '#.##..###.##...##.###..##.#',
    '#.........................#',
    '#.###.#.###.#.#.###.#.###.#'
  ],
  [
    '#.........................#',
    '#...#####...#.#...#####...#',
    '...........................', // Panoramic wrap-around horizontal warp tunnel!
    '#.#.......#.....#.......#.#',
    '#.........................#',
    '#.###.###.###.###.###.###.#'
  ]
];

// 10 MAX-LEVEL OVERPOWERED 20s+ INVINCIBLE GOD-MODE PAC-MAN 256 POWER-UPS!
const POWERUPS = [
  { id: 'laser',     icon: '⚡', name: 'HYPER LASER',  col: '#38bdf8', dur: 22.0 },
  { id: 'fire',      icon: '🔥', name: 'INFERNO NOVA', col: '#fb923c', dur: 22.0 },
  { id: 'freeze',    icon: '❄️', name: 'ZERO FREEZE',  col: '#67e8f9', dur: 20.0 },
  { id: 'tornado',   icon: '🌪️', name: '5× HURRICANE', col: '#a78bfa', dur: 22.0 },
  { id: 'bomb',      icon: '💣', name: 'MEGA NUKE',    col: '#f43f5e', dur: 20.0 },
  { id: 'magnet',    icon: '🧲', name: 'BLACK HOLE',   col: '#facc15', dur: 24.0 },
  { id: 'giant',     icon: '🌟', name: 'GIANT TITAN',  col: '#fde047', dur: 22.0 },
  { id: 'lightning', icon: '🌩️', name: 'CHAIN BOLT',   col: '#22d3ee', dur: 22.0 },
  { id: 'blitz',     icon: '🛡️', name: 'PLASMA BLITZ', col: '#4ade80', dur: 22.0 },
  { id: 'meteor',    icon: '☄️', name: 'METEOR RAIN',  col: '#f97316', dur: 22.0 }
];

const FRUITS = [
  { icon: '🍒', name: 'Cherry',     pts: 250, col: '#fb7185' },
  { icon: '🍓', name: 'Strawberry', pts: 400, col: '#f43f5e' },
  { icon: '🍊', name: 'Orange',     pts: 600, col: '#fb923c' },
  { icon: '🍎', name: 'Apple',      pts: 800, col: '#ef4444' },
  { icon: '🍇', name: 'Grapes',     pts: 1200, col: '#c084fc' }
];

// 8 Authentic PAC-MAN 256 Ghosts with exact colors, speeds & predictability profiles!
const GHOST_TYPES = {
  inky:    { id: 'inky',    name: 'Inky',    col: '#22d3ee', speed: 3.10 }, // Cyan — 100% Fixed single-block CW/CCW looper
  funky:   { id: 'funky',   name: 'Funky',   col: '#4ade80', speed: 3.25 }, // Green (Group of 4) — 100% Fixed horizontal marcher
  pinky:   { id: 'pinky',   name: 'Pinky',   col: '#f472b6', speed: 3.35 }, // Pink — Trigger-Based LOS charger
  spunky:  { id: 'spunky',  name: 'Spunky',  col: '#94a3b8', speed: 3.70 }, // Gray — Trigger-Based 4-dot sleep / 6s chase
  sue:     { id: 'sue',     name: 'Sue',     col: '#a855f7', speed: 2.35 }, // Purple (Group of 3) — Reactive horizontal blocker
  clyde:   { id: 'clyde',   name: 'Clyde',   col: '#fb923c', speed: 3.15 }, // Orange — Reactive downward-locked pursuer
  blinky:  { id: 'blinky',  name: 'Blinky',  col: '#ef4444', speed: 4.55 }, // Red — Direct Pursuit (patrols loop -> locks on)
  glitchy: { id: 'glitchy', name: 'Glitchy', col: '#e879f9', speed: 2.55 }  // Multicolored — Slow chase + glitch charge + upward teleport
};
const CW_DIRS = ['up', 'right', 'down', 'left'];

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
  let fireTiles = []; // { c, r, life, owner }
  let tornados = [];  // { c, r, life, vc, vr, owner }
  let shockwaves = []; // { c, r, rad, maxRad, col, life, maxLife }
  let lightningArcs = []; // { pts: [{c,r}], col, life, maxLife }
  let meteors = []; // { c, r, startC, startR, t, dur, owner }
  let reviveHeart = null; // { c, r, forSlot }
  let sparks = [];
  let callouts = [];
  let laserFlash = []; // { c, r, dir, len, life }
  let nukeFlashT = 0;
  let ghostIdSeq = 1;

  function ensureMazeUpTo(targetRow) {
    while (highestGenRow < targetRow) {
      if (highestGenRow < 0) {
        // Safe crisp 27-col ultra-wide starting plaza (rows 0..5) with open corridors & starter OP Power-Up!
        const startPattern = [
          '###########################',
          '#.........................#',
          '#.###.###.###.###.###.###.#',
          '#.........................#',
          '#.###.###.#.....#.###.###.#',
          '#.........................#'
        ];
        for (let i = 0; i < startPattern.length; i++) {
          const rIdx = ++highestGenRow;
          const cells = startPattern[i].split('').map((ch, cIdx) => ({
            wall: ch === '#',
            dot: ch === '.' && rIdx >= 2 && !(rIdx === 3 && (cIdx === 9 || cIdx === 17)),
            pellet: false,
            powerup: null,
            fruit: null
          }));
          mazeRows.set(rIdx, cells);
        }
        // Welcoming overpowered power-up right ahead in center boulevard!
        const welcomeCell = mazeRows.get(5)?.[Math.floor(COLS / 2)];
        if (welcomeCell && !welcomeCell.wall) {
          welcomeCell.dot = false;
          welcomeCell.powerup = POWERUPS[Math.floor(Math.random() * POWERUPS.length)];
        }
        continue;
      }

      const chunk = MAZE_CHUNKS[chunkCounter % MAZE_CHUNKS.length];
      chunkCounter += 1;
      const startR = highestGenRow + 1;
      const walkableLeft = [];
      const walkableRight = [];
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
          if (!isWall && c >= 1 && c <= COLS - 2) {
            const spot = { r: rIdx, c };
            walkableTiles.push(spot);
            if (c < COLS / 2) walkableLeft.push(spot);
            else walkableRight.push(spot);
          }
        }
        mazeRows.set(rIdx, cells);
      }

      const pickOpenFrom = (arr) => {
        if (!arr.length) return null;
        const idx = Math.floor(Math.random() * arr.length);
        const picked = arr.splice(idx, 1)[0];
        const mainIdx = walkableTiles.indexOf(picked);
        if (mainIdx >= 0) walkableTiles.splice(mainIdx, 1);
        return picked;
      };
      const pickOpen = () => {
        if (!walkableTiles.length) return null;
        const idx = Math.floor(Math.random() * walkableTiles.length);
        return walkableTiles.splice(idx, 1)[0];
      };

      // Spawn 2 OVERPOWERED Power-Ups EVERY SINGLE CHUNK (one left wing, one right wing for 2P chaos!!)!
      [walkableLeft, walkableRight].forEach((sideArr) => {
        const pt = pickOpenFrom(sideArr);
        if (pt) {
          const pu = POWERUPS[Math.floor(Math.random() * POWERUPS.length)];
          const cell = mazeRows.get(pt.r)[pt.c];
          cell.dot = false;
          cell.powerup = pu;
        }
      });

      // Classic Power Pellet every chunk!
      const pelletSpot = pickOpen();
      if (pelletSpot) {
        const cell = mazeRows.get(pelletSpot.r)[pelletSpot.c];
        cell.dot = false;
        cell.pellet = true;
      }

      // 1-2 Bonus Fruits across the wide arena!
      const fruitCount = Math.random() < 0.55 ? 2 : 1;
      for (let f = 0; f < fruitCount; f++) {
        const ft = pickOpen();
        if (ft) {
          const fr = FRUITS[Math.min(FRUITS.length - 1, Math.floor(startR / 16) + (Math.random() < 0.45 ? 1 : 0))];
          const cell = mazeRows.get(ft.r)[ft.c];
          cell.dot = false;
          cell.fruit = fr;
        }
      }

      // Spawn Authentic PAC-MAN 256 Ghost Squads across the wide 27-col maze!
      // Includes Group of 4 Funky (Green) & Group of 3 Sue (Purple) + Inky, Pinky, Spunky, Clyde, Blinky & Glitchy!
      if (startR >= 8) {
        const ghostCycle = ['inky', 'funky', 'pinky', 'spunky', 'sue', 'clyde', 'blinky', 'glitchy'];
        const spdScale = Math.min(1.14, 0.94 + (diff.enemySpeedMult - 1) * 0.25 + startR * 0.0014);

        const findHorizontalLine = (lenNeeded) => {
          // Prefer wide open boulevard rows inside this chunk so Funky(4) & Sue(3) have great horizontal lanes!
          const candidateRows = [];
          for (let r = startR; r <= highestGenRow; r++) {
            const row = mazeRows.get(r);
            if (!row) continue;
            let run = 0;
            for (let c = 1; c <= COLS - 2; c++) {
              if (!row[c].wall) {
                run += 1;
                if (run >= lenNeeded + 2) {
                  candidateRows.push({ r, cStart: c - lenNeeded });
                  break;
                }
              } else {
                run = 0;
              }
            }
          }
          if (!candidateRows.length) return null;
          return candidateRows[Math.floor(Math.random() * candidateRows.length)];
        };

        const findWallAdjacentSpot = () => {
          const adj = walkableTiles.filter((pt) => {
            const row = mazeRows.get(pt.r);
            const up = mazeRows.get(pt.r + 1);
            const dn = mazeRows.get(pt.r - 1);
            return (
              row?.[pt.c - 1]?.wall ||
              row?.[pt.c + 1]?.wall ||
              up?.[pt.c]?.wall ||
              dn?.[pt.c]?.wall
            );
          });
          if (!adj.length) return pickOpen();
          const chosen = adj[Math.floor(Math.random() * adj.length)];
          const idx = walkableTiles.indexOf(chosen);
          if (idx >= 0) walkableTiles.splice(idx, 1);
          return chosen;
        };

        const makeGhost = (kind, c, r, extra = {}) => {
          const gDef = GHOST_TYPES[kind];
          // Blinky stays slightly slower than Pac-Man (5.45) even at high MMR/altitude!
          const effSpeed = kind === 'blinky' ? Math.min(4.85, gDef.speed * spdScale) : gDef.speed * spdScale;
          return {
            id: ghostIdSeq++,
            type: kind,
            col: gDef.col,
            c,
            r,
            dir: extra.dir || 'down',
            queuedDir: extra.dir || 'down',
            speed: effSpeed,
            frightT: 0,
            frozenT: 0,
            asleep: kind === 'spunky',
            awakeT: 0,
            sleepCooldown: 0,
            dashing: false,
            chargingDir: null,
            chargeCooldown: 0,
            lookPhase: Math.random() * 6,
            loopCw: extra.loopCw ?? (Math.random() < 0.5),
            lockedOn: false,
            squadId: extra.squadId || 0,
            formationOffset: extra.formationOffset || 0,
            teleportCd: 3.8 + Math.random() * 2.6,
            teleportChargeT: 0,
            homeRow: r,
            homeCol: c
          };
        };

        const spawnsThisChunk = startR > 26 ? 2 : 1;
        for (let g = 0; g < spawnsThisChunk; g++) {
          const kind = ghostCycle[(chunkCounter * 2 + g) % ghostCycle.length];
          if (kind === 'funky') {
            // 🟢 FUNKY — Group of 4 Green ghosts marching tightly horizontally, bouncing off walls!
            const lane = findHorizontalLine(4);
            if (lane) {
              const sqId = ghostIdSeq * 10;
              const startDir = Math.random() < 0.5 ? 'right' : 'left';
              const baseC = Math.max(2, Math.min(COLS - 6, lane.cStart));
              for (let k = 0; k < 4; k++) {
                ghosts.push(makeGhost('funky', baseC + k, lane.r, { dir: startDir, squadId: sqId, formationOffset: k }));
              }
            }
          } else if (kind === 'sue') {
            // 🟣 SUE — Group of 3 Purple ghosts sliding horizontally to match Pac-Man's column & block upward paths!
            const lane = findHorizontalLine(3);
            if (lane) {
              const sqId = ghostIdSeq * 10;
              const baseC = Math.max(3, Math.min(COLS - 5, lane.cStart));
              for (let k = 0; k < 3; k++) {
                ghosts.push(makeGhost('sue', baseC + k, lane.r, { dir: 'right', squadId: sqId, formationOffset: k - 1 }));
              }
            }
          } else if (kind === 'inky' || kind === 'blinky') {
            // 🩵 INKY (100% Fixed loop) & ❤️ BLINKY (patrols loop -> locks on when close!)
            const spot = findWallAdjacentSpot();
            if (spot) {
              const startDir = CW_DIRS.find((d) => isWalkable(spot.c + DIRS[d].dc, spot.r + DIRS[d].dr)) || 'right';
              ghosts.push(makeGhost(kind, spot.c, spot.r, { dir: startDir, loopCw: Math.random() < 0.5 }));
            }
          } else {
            const spot = pickOpen();
            if (spot) {
              ghosts.push(makeGhost(kind, spot.c, spot.r, { dir: kind === 'clyde' ? 'down' : 'left' }));
            }
          }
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
      powerMaxT: 20,
      laserCd: 0,
      fireDropAcc: 0,
      fireNovaCd: 0,
      tornadoWaveCd: 0,
      bombDropCd: 0,
      boltCd: 0,
      meteorCd: 0,
      score: 0,
      dots: 0,
      ghostsEaten: 0,
      bodyCol,
      accentCol,
      isMs,
      aiCd: 0
    };
  }

  ensureMazeUpTo(28);
  const players = [
    makePlayer(0, p1Short, 9, 3, '#facc15', '#38bdf8', false),
    makePlayer(1, p2Short, 17, 3, '#fb7185', '#34d399', true)
  ];

  let p2HumanTs = twoPadsInit ? performance.now() : 0;
  let cameraRow = 5.5;
  let glitchRow = -4.8;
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
        const c = (Math.floor(COLS / 2) + (dc % 2 === 0 ? Math.floor(dc / 2) : -Math.ceil(dc / 2)) + COLS) % COLS;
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

    // Wipe EVERY visible ghost on the entire 27-col wide screen + push Glitch Wave back!
    ghosts.forEach((g) => {
      if (Math.abs(g.r - cameraRow) < 16) {
        spawnSparksWorld(g.c, g.r, '#fef08a', 14);
        teamScore += 256;
      }
    });
    ghosts = ghosts.filter((g) => Math.abs(g.r - cameraRow) >= 16);
    glitchRow -= 6.0;
    players.forEach((p) => { if (p.alive) p.invulnT = Math.max(p.invulnT, 4.0); });
    shockwaves.push({ c: pl.c, r: pl.r, rad: 1.0, maxRad: 15.0, col: '#fef08a', life: 0.75, maxLife: 0.75 });
    addCallout('💥 256 GLITCH NUKE!! +2560!!', Math.floor(COLS / 2), pl.r + 1.5, '#fef08a', 26);
  }

  function detonateBombAt(pl, bc, br, radius = 9.5, label = '💣 MEGA NUKE +600!') {
    screenPunch(radius >= 8 ? 7 : 4);
    gamepad.rumble(radius >= 8 ? 'big' : 'tap');
    spawnSparksWorld(bc, br, '#fb7185', radius >= 8 ? 36 : 20);
    shockwaves.push({ c: bc, r: br, rad: 0.8, maxRad: radius, col: '#f43f5e', life: 0.55, maxLife: 0.55 });
    // Obliterate EVERY ghost inside the massive blast radius! (Snapshot-safe against recursive chain-shatter!)
    killGhostsInRadius(bc, br, radius, pl, label);
    // Also vacuum every dot & fruit inside the blast crater for insane chain combos!
    const rInt = Math.ceil(radius * 0.72);
    for (let dr = -rInt; dr <= rInt; dr++) {
      for (let dc = -rInt; dc <= rInt; dc++) {
        if (Math.hypot(dc, dr) <= radius * 0.72) {
          const row = mazeRows.get(Math.round(br) + dr);
          const cc = ((Math.round(bc) + dc) % COLS + COLS) % COLS;
          const cell = row?.[cc];
          if (cell && (cell.dot || cell.fruit)) eatTileItem(pl, cc, Math.round(br) + dr);
        }
      }
    }
  }

  function killGhostByRef(gObj, byPlayer, bonusLabel = '') {
    if (!gObj) return;
    const idx = ghosts.indexOf(gObj);
    if (idx >= 0) killGhost(idx, byPlayer, bonusLabel);
  }

  function killGhostsInRadius(cx, cy, radius, byPlayer, bonusLabel = '') {
    const victims = ghosts.filter((g) => g && Math.hypot(g.c - cx, g.r - cy) <= radius);
    victims.forEach((v) => killGhostByRef(v, byPlayer, bonusLabel));
  }

  function killGhost(gIdx, byPlayer, bonusLabel = '') {
    const g = ghosts[gIdx];
    if (!g) return;
    const wasFrozen = g.frozenT > 0;
    const gx = g.c, gy = g.r;
    chompCombo = Math.min(6, chompCombo + 1);
    const pts = 250 * Math.pow(2, Math.min(4, chompCombo - 1));
    teamScore += pts;
    if (byPlayer) {
      byPlayer.score += pts;
      byPlayer.ghostsEaten += 1;
    }
    synth.playGhostChomp(chompCombo);
    spawnSparksWorld(g.c, g.r, g.col, 16);
    addCallout(bonusLabel || `+${pts}!`, g.c, g.r, '#fef08a', 15);
    ghosts.splice(gIdx, 1);

    // OVERPOWERED ZERO FREEZE CHAIN SHATTER: shattering a frozen ghost blasts nearby ghosts in massive 8.0-tile ice nova!
    if (wasFrozen) {
      shockwaves.push({ c: gx, r: gy, rad: 0.6, maxRad: 8.0, col: '#67e8f9', life: 0.45, maxLife: 0.45 });
      killGhostsInRadius(gx, gy, 8.0, byPlayer, '❄️ MEGA ICE SHATTER!');
    }
  }

  function activatePowerup(pl, pu) {
    synth.playPowerUp();
    teamScore += 350;
    pl.score += 350;
    screenAuraFlash('gold');
    addCallout(`${pu.icon} ${pu.name} · ${Math.round(pu.dur)}s GOD MODE!!`, pl.c, pl.r + 0.8, pu.col, 21);
    pl.powerId = pu.id;
    pl.powerT = pu.dur;
    pl.powerMaxT = pu.dur;
    pl.invulnT = Math.max(pl.invulnT, 2.5);
    pl.boltCd = 0.04;
    pl.meteorCd = 0.06;
    pl.fireNovaCd = 0.6;
    pl.tornadoWaveCd = 4.2;

    if (pu.id === 'bomb') {
      detonateBombAt(pl, pl.c, pl.r, 14.0, '💣 THERMONUCLEAR KO!!');
      glitchRow -= 2.5;
      pl.bombDropCd = 1.0;
      return;
    }
    if (pu.id === 'freeze') {
      globalFreezeT = pu.dur;
      shockwaves.push({ c: pl.c, r: pl.r, rad: 1.0, maxRad: 18.0, col: '#67e8f9', life: 0.7, maxLife: 0.7 });
      ghosts.forEach((g) => { if (Math.abs(g.r - cameraRow) < 20) g.frozenT = pu.dur; });
    }
    if (pu.id === 'tornado') {
      // Unleash FIVE (5) giant supersonic homing hurricanes across the entire 27-col maze!
      [-4, -2, 0, 2, 4].forEach((offset) => {
        tornados.push({ c: (pl.c + offset + COLS) % COLS, r: pl.r + 0.5, life: pu.dur, vc: offset * 1.4, vr: 6.2, owner: pl });
      });
    }
  }

  // =========================================================================
  // CLEAN ARCADE SHELL HTML
  // =========================================================================
  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1380px;padding:10px 12px;border-color:rgba(250,204,21,0.72);background:linear-gradient(155deg,#070b22,#140826);">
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
      // 🌟 OVERPOWERED GIANT TITAN SMASHES 3-WIDE TUNNELS STRAIGHT THROUGH INTERIOR NEON WALLS!!
      const wrapAheadC = ((aheadC % COLS) + COLS) % COLS;
      const aheadRow = mazeRows.get(aheadR);
      if (isPlayer && ent.powerId === 'giant' && aheadR >= 1 && wrapAheadC >= 1 && wrapAheadC <= COLS - 2 && aheadRow?.[wrapAheadC]?.wall) {
        for (let sdr = -1; sdr <= 1; sdr++) {
          for (let sdc = -1; sdc <= 1; sdc++) {
            const sc = wrapAheadC + sdc;
            const sr = aheadR + sdr;
            if (sr >= 1 && sc >= 1 && sc <= COLS - 2 && mazeRows.get(sr)?.[sc]?.wall) {
              mazeRows.get(sr)[sc].wall = false;
              spawnSparksWorld(sc, sr, '#60a5fa', 5);
            }
          }
        }
        teamScore += 100;
        ent.score += 100;
        screenPunch(2);
      } else {
        ent.c = rc;
        ent.r = rr;
        if (isPlayer && ent.queuedDir && ent.queuedDir !== ent.dir) {
          const qv = DIRS[ent.queuedDir];
          if (isWalkable(rc + qv.dc, rr + qv.dr)) ent.dir = ent.queuedDir;
        }
        return;
      }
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
        if (Math.abs(g.r - cameraRow) < 20) {
          g.frightT = 18.0;
          g.asleep = false;
          g.dir = OPPOSITE_DIR[g.dir] || 'down';
        }
      });
      addCallout('🔵 18s SUPER POWER PELLET!!', tc, tr + 0.5, '#60a5fa', 18);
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

        const spdBoost =
          pl.powerId === 'blitz' ? 1.55
          : pl.powerId === 'fire' ? 1.42
          : pl.powerId === 'magnet' ? 1.38
          : pl.powerId === 'giant' ? 1.35
          : pl.powerId ? 1.24
          : 1.0;
        stepPacEntity(pl, dt, baseSpeed * spdBoost, true);
        pl.mouthPhase += dt * (pl.powerId === 'blitz' ? 26 : pl.powerId ? 20 : 16);

        const tc = Math.round(pl.c);
        const tr = Math.round(pl.r);
        if (tr > maxAltitude) maxAltitude = tr;
        eatTileItem(pl, tc, tr);

        // 🧲 GOD-TIER BLACK-HOLE SINGULARITY (24s): 11-tile vortex vacuums half the map & pulls ghosts straight to their doom!
        if (pl.powerId === 'magnet') {
          for (let dr = -9; dr <= 9; dr++) {
            for (let dc = -11; dc <= 11; dc++) {
              if (Math.hypot(dc, dr) <= 10.5) {
                const row = mazeRows.get(tr + dr);
                const cc = ((tc + dc) % COLS + COLS) % COLS;
                const cell = row?.[cc];
                if (cell && (cell.dot || cell.fruit || cell.pellet)) eatTileItem(pl, cc, tr + dr);
              }
            }
          }
          const magPull = ghosts.slice();
          magPull.forEach((g) => {
            if (!g || !ghosts.includes(g)) return;
            const gd = Math.hypot(g.c - pl.c, g.r - pl.r);
            if (gd <= 2.4) {
              killGhostByRef(g, pl, '🧲 SINGULARITY KO!!');
            } else if (gd < 10.5) {
              g.frightT = Math.max(g.frightT, 2.0);
              const pull = Math.atan2(pl.r - g.r, pl.c - g.c);
              g.c += Math.cos(pull) * 7.5 * dt;
              g.r += Math.sin(pull) * 7.5 * dt;
            }
          });
        }

        // 🌟 GOD-TIER GIANT TITAN (22s): 5-lane-wide dot carpet + 4.5-tile earthquake stomp crusher!
        if (pl.powerId === 'giant') {
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              eatTileItem(pl, tc + dc, tr + dr);
            }
          }
          killGhostsInRadius(pl.c, pl.r, 4.5, pl, '🌟 TITAN EARTHQUAKE!!');
        }

        // 🛡️ GOD-TIER PLASMA BLITZ (22s): 6 giant orbiting plasma saw-blades shred every ghost within 5.2 tiles + vacuum dots!
        if (pl.powerId === 'blitz') {
          for (let dr = -4; dr <= 4; dr++) {
            for (let dc = -4; dc <= 4; dc++) {
              if (Math.hypot(dc, dr) <= 4.2) eatTileItem(pl, tc + dc, tr + dr);
            }
          }
          killGhostsInRadius(pl.c, pl.r, 5.2, pl, '🛡️ PLASMA SHRED!!');
        }

        // 💣 GOD-TIER MEGA NUKE (20s): drops a 9.0-tile thermonuclear cluster blast EVERY 1.0s for all 20s!
        if (pl.powerId === 'bomb') {
          pl.bombDropCd -= dt;
          if (pl.bombDropCd <= 0) {
            pl.bombDropCd = 1.0;
            detonateBombAt(pl, pl.c, pl.r, 9.0, '💣 NUKE WAVE!!');
          }
        }

        // 🌪️ GOD-TIER 5× HURRICANE (22s): keeps spawning extra homing hurricanes every 4.2s!
        if (pl.powerId === 'tornado') {
          pl.tornadoWaveCd -= dt;
          if (pl.tornadoWaveCd <= 0) {
            pl.tornadoWaveCd = 4.2;
            [-2, 2].forEach((offset) => {
              tornados.push({ c: (pl.c + offset + COLS) % COLS, r: pl.r + 0.5, life: Math.max(4.5, pl.powerT), vc: offset, vr: 6.5, owner: pl });
            });
          }
        }

        // 🔥 GOD-TIER INFERNO NOVA (22s): massive 5×5 lava wake + periodic fiery nova shockwaves!
        if (pl.powerId === 'fire') {
          pl.fireDropAcc += dt;
          if (pl.fireDropAcc >= 0.08) {
            pl.fireDropAcc = 0;
            for (let fdr = -2; fdr <= 2; fdr++) {
              for (let fdc = -2; fdc <= 2; fdc++) {
                if (Math.abs(fdr) + Math.abs(fdc) <= 2) {
                  fireTiles.push({ c: ((tc + fdc) + COLS) % COLS, r: tr + fdr, life: 7.5, owner: pl });
                }
              }
            }
            if (fireTiles.length > 140) fireTiles.splice(0, fireTiles.length - 140);
          }
          pl.fireNovaCd -= dt;
          if (pl.fireNovaCd <= 0) {
            pl.fireNovaCd = 1.15;
            shockwaves.push({ c: pl.c, r: pl.r, rad: 0.8, maxRad: 6.5, col: '#fb923c', life: 0.45, maxLife: 0.45 });
            killGhostsInRadius(pl.c, pl.r, 6.5, pl, '🔥 INFERNO NOVA!!');
          }
        }

        // ⚡ GOD-TIER HYPER LASER (22s): 5-LANE-WIDE 26-TILE FULL-SCREEN WALL-PIERCING OMEGA CANNON!
        if (pl.powerId === 'laser') {
          pl.laserCd -= dt;
          if (pl.laserCd <= 0) {
            pl.laserCd = 0.11;
            const dv = DIRS[pl.dir];
            const perpC = dv.dr !== 0 ? 1 : 0;
            const perpR = dv.dc !== 0 ? 1 : 0;
            const beamLen = 26;
            [-2, -1, 0, 1, 2].forEach((lane) => {
              const oc = pl.c + perpC * lane;
              const or = pl.r + perpR * lane;
              for (let step = 1; step <= beamLen; step++) {
                const bc = ((Math.round(oc) + dv.dc * step) % COLS + COLS) % COLS;
                const br = Math.round(or) + dv.dr * step;
                const row = mazeRows.get(br);
                if (row?.[bc]?.dot || row?.[bc]?.fruit) eatTileItem(pl, bc, br);
                killGhostsInRadius(bc, br, 1.35, pl, '⚡ OMEGA LASER!!');
              }
              laserFlash.push({ c: oc, r: or, dir: pl.dir, len: beamLen, life: 0.16, thick: lane === 0 ? 22 : Math.abs(lane) === 1 ? 12 : 7 });
            });
            synth.playLaser();
          }
        }

        // 🌩️ GOD-TIER CHAIN LIGHTNING STORM (22s): full-screen Tesla arcs chaining up to 10 ghosts within 20 tiles!
        if (pl.powerId === 'lightning') {
          pl.boltCd -= dt;
          if (pl.boltCd <= 0) {
            pl.boltCd = 0.22;
            const targets = ghosts
              .map((g) => ({ g, d: Math.hypot(g.c - pl.c, g.r - pl.r) }))
              .filter((x) => x.g && x.d <= 20.0)
              .sort((a, b) => a.d - b.d)
              .slice(0, 10);
            if (targets.length > 0) {
              const pts = [{ c: pl.c, r: pl.r }, ...targets.map((t) => ({ c: t.g.c, r: t.g.r }))];
              lightningArcs.push({ pts, col: '#22d3ee', life: 0.28, maxLife: 0.28 });
              synth.playLaser();
              targets.forEach((t) => killGhostByRef(t.g, pl, '🌩️ TESLA WIPE!!'));
            }
          }
        }

        // ☄️ GOD-TIER METEOR APOCALYPSE (22s): rains 2 giant homing meteors EVERY 0.24s across the entire 27-col screen!
        if (pl.powerId === 'meteor') {
          pl.meteorCd -= dt;
          if (pl.meteorCd <= 0) {
            pl.meteorCd = 0.24;
            const visibleGhosts = ghosts.filter((g) => Math.abs(g.r - cameraRow) < 14);
            for (let mc = 0; mc < 2; mc++) {
              const target = visibleGhosts.length
                ? visibleGhosts[Math.floor(Math.random() * visibleGhosts.length)]
                : { c: 2 + Math.random() * (COLS - 4), r: cameraRow - 4 + Math.random() * 12 };
              meteors.push({
                c: target.c,
                r: target.r,
                startC: target.c + (Math.random() - 0.5) * 6,
                startR: target.r + 10,
                t: 0,
                dur: 0.30,
                owner: pl
              });
            }
          }
        }

        if (pl.powerT > 0) {
          pl.powerT -= dt;
          if (pl.powerT <= 0) {
            pl.powerT = 0;
            pl.powerId = null;
            // Generous 2.5s post-powerup grace invulnerability so you NEVER get cheap-shotted when god-mode ends!
            pl.invulnT = Math.max(pl.invulnT, 2.5);
          }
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

      // 2. Smooth Camera Follow + Infinite Maze Expansion + Super-Chill Rising 256 Glitch Wave!
      const alivePlayers = players.filter((p) => p.alive);
      if (alivePlayers.length > 0) {
        const leadRow = Math.max(...alivePlayers.map((p) => p.r));
        const trailRow = Math.min(...alivePlayers.map((p) => p.r));
        const desiredCam = Math.max(leadRow - 4.5, (leadRow + trailRow) * 0.5);
        const targetCam = Math.max(cameraRow, desiredCam);
        cameraRow += (targetCam - cameraRow) * Math.min(1, dt * 4.5);
        ensureMazeUpTo(Math.ceil(cameraRow) + 18);
      }

      if (globalFreezeT <= 0) {
        const anyGodActive = players.some((p) => p.alive && Boolean(p.powerId));
        // Much slower, relaxed rising killzone (~3.5x slower base, 50% slower during god-mode!)
        const glitchSpeed = Math.min(0.85, 0.34 + maxAltitude * 0.003) * (anyGodActive ? 0.5 : 1.0);
        const trailRow = alivePlayers.length ? Math.min(...alivePlayers.map((p) => p.r)) : cameraRow;
        // Never rubber-band the killzone forward into a trailing co-op partner!
        const safeLeash = Math.min(cameraRow - 10.5, trailRow - 8.0);
        glitchRow = Math.max(glitchRow + glitchSpeed * dt, safeLeash);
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
        killGhostsInRadius(f.c, f.r, 1.55, f.owner, '🔥 INCINERATED!');
        return true;
      });

      tornados = tornados.filter((t) => {
        t.life -= dt;
        if (t.life <= 0) return false;
        // Supersonic homing hurricane hunts ghosts across the entire 27-col maze AND vacuums huge swaths of dots/fruits!
        let nearG = null, bestD = 99;
        for (const g of ghosts) {
          const d = Math.hypot(g.c - t.c, g.r - t.r);
          if (d < bestD) { bestD = d; nearG = g; }
        }
        if (nearG) {
          const ang = Math.atan2(nearG.r - t.r, nearG.c - t.c);
          t.c += Math.cos(ang) * 11.5 * dt;
          t.r += Math.sin(ang) * 11.5 * dt;
        } else {
          t.r += 6.8 * dt;
          t.c += Math.sin(animT * 3 + t.life) * 4.5 * dt;
        }
        t.c = ((t.c % COLS) + COLS) % COLS;
        const trc = Math.round(t.c), trr = Math.round(t.r);
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            if (Math.hypot(dc, dr) <= 2.3) {
              const row = mazeRows.get(trr + dr);
              const cc = ((trc + dc) % COLS + COLS) % COLS;
              if (row?.[cc]?.dot || row?.[cc]?.fruit) eatTileItem(t.owner, cc, trr + dr);
            }
          }
        }
        killGhostsInRadius(t.c, t.r, 2.65, t.owner, '🌪️ HURRICANE KO!');
        return true;
      });

      // Update Falling Meteors!
      meteors = meteors.filter((m) => {
        m.t += dt;
        if (m.t >= m.dur) {
          shockwaves.push({ c: m.c, r: m.r, rad: 0.6, maxRad: 5.5, col: '#f97316', life: 0.48, maxLife: 0.48 });
          spawnSparksWorld(m.c, m.r, '#fb923c', 22);
          screenPunch(3);
          killGhostsInRadius(m.c, m.r, 5.5, m.owner, '☄️ METEOR WIPE!!');
          for (let dr = -3; dr <= 3; dr++) {
            for (let dc = -3; dc <= 3; dc++) {
              if (Math.hypot(dc, dr) <= 3.6) {
                const row = mazeRows.get(Math.round(m.r) + dr);
                const cc = ((Math.round(m.c) + dc) % COLS + COLS) % COLS;
                if (row?.[cc]?.dot || row?.[cc]?.fruit) eatTileItem(m.owner, cc, Math.round(m.r) + dr);
              }
            }
          }
          return false;
        }
        return true;
      });

      // Helper: unobstructed straight-line sightline check for Pinky!
      const hasClearLineOfSight = (c1, r1, c2, r2) => {
        const rc1 = Math.round(c1), rr1 = Math.round(r1);
        const rc2 = Math.round(c2), rr2 = Math.round(r2);
        if (rc1 === rc2 && rr1 === rr2) return null;
        if (Math.abs(r1 - r2) < 0.52 && rc1 !== rc2 && Math.abs(c1 - c2) <= 15) {
          const step = rc2 > rc1 ? 1 : -1;
          for (let x = rc1 + step; step > 0 ? x < rc2 : x > rc2; x += step) {
            if (!isWalkable(x, rr1)) return null;
          }
          return step > 0 ? 'right' : 'left';
        }
        if (Math.abs(c1 - c2) < 0.52 && rr1 !== rr2 && Math.abs(r1 - r2) <= 13) {
          const step = rr2 > rr1 ? 1 : -1;
          for (let y = rr1 + step; step > 0 ? y < rr2 : y > rr2; y += step) {
            if (!isWalkable(rc1, y)) return null;
          }
          return step > 0 ? 'up' : 'down';
        }
        return null;
      };

      // Helper: exact CW or CCW wall-hugging single-block looper (for Inky & patrolling Blinky!)
      const pickWallLoopDir = (rc, rr, curDir, clockwise) => {
        const idx = Math.max(0, CW_DIRS.indexOf(curDir));
        const hugTurn = clockwise ? CW_DIRS[(idx + 1) % 4] : CW_DIRS[(idx + 3) % 4];
        const oppTurn = clockwise ? CW_DIRS[(idx + 3) % 4] : CW_DIRS[(idx + 1) % 4];
        const revDir = CW_DIRS[(idx + 2) % 4];
        const canHug = isWalkable(rc + DIRS[hugTurn].dc, rr + DIRS[hugTurn].dr);
        const canStraight = isWalkable(rc + DIRS[curDir].dc, rr + DIRS[curDir].dr);
        const canOpp = isWalkable(rc + DIRS[oppTurn].dc, rr + DIRS[oppTurn].dr);
        // Turn tightly around the corner of the hugged block if a wall was just behind on our hugging side!
        const behindHugWall = !isWalkable(
          rc + DIRS[hugTurn].dc - DIRS[curDir].dc,
          rr + DIRS[hugTurn].dr - DIRS[curDir].dr
        );
        if (canHug && (behindHugWall || !canStraight)) return hugTurn;
        if (canStraight) return curDir;
        if (canOpp) return oppTurn;
        return revDir;
      };

      // Synchronize Funky (Group of 4) squads when any marching member meets a wall!
      const funkySquadFlip = new Set();
      ghosts.forEach((fg) => {
        if (fg.type !== 'funky' || fg.frightT > 0 || fg.frozenT > 0) return;
        const frc = Math.round(fg.c), frr = Math.round(fg.r);
        const fdv = DIRS[fg.dir === 'left' ? 'left' : 'right'];
        if (Math.abs(fg.c - frc) < 0.16 && !isWalkable(frc + fdv.dc, frr)) {
          if (fg.squadId) funkySquadFlip.add(fg.squadId);
          else { fg.dir = fg.dir === 'left' ? 'right' : 'left'; fg.queuedDir = fg.dir; }
        }
      });
      if (funkySquadFlip.size > 0) {
        ghosts.forEach((fg) => {
          if (fg.type === 'funky' && funkySquadFlip.has(fg.squadId) && fg.frightT <= 0 && fg.frozenT <= 0) {
            fg.dir = fg.dir === 'left' ? 'right' : 'left';
            fg.queuedDir = fg.dir;
          }
        });
      }

      // 4. Update All 8 Authentic PAC-MAN 256 Ghosts & Collisions! (Snapshot-safe against recursive chain-shatter!)
      const ghostSnapshot = ghosts.slice();
      for (let si = 0; si < ghostSnapshot.length; si++) {
        const g = ghostSnapshot[si];
        const gi = ghosts.indexOf(g);
        if (!g || gi < 0) continue;
        if (g.r < glitchRow - 1.5) { ghosts.splice(gi, 1); continue; }
        if (g.frightT > 0) g.frightT = Math.max(0, g.frightT - dt);
        if (g.frozenT > 0) g.frozenT = Math.max(0, g.frozenT - dt);
        if (g.sleepCooldown > 0) g.sleepCooldown = Math.max(0, g.sleepCooldown - dt);
        if (g.chargeCooldown > 0) g.chargeCooldown = Math.max(0, g.chargeCooldown - dt);

        // Closest living player
        let targetPl = null, minD = 999;
        for (const pl of alivePlayers) {
          const d = Math.hypot(pl.c - g.c, pl.r - g.r);
          if (d < minD) { minD = d; targetPl = pl; }
        }

        // 🩶 SPUNKY (Gray): Sleeps in place until Pac-Man enters a 4-dot radius (even through walls!),
        // then chases directly for 6 seconds before falling right back asleep!
        if (g.type === 'spunky') {
          if (g.asleep) {
            if (g.frightT <= 0 && g.sleepCooldown <= 0 && minD <= 4.2) {
              g.asleep = false;
              g.awakeT = 6.0;
              addCallout('❗ SPUNKY WOKE UP! (6s)', g.c, g.r + 0.7, '#cbd5e1', 13);
            }
          } else {
            g.awakeT -= dt;
            if (g.awakeT <= 0) {
              g.asleep = true;
              g.awakeT = 0;
              g.sleepCooldown = 1.6;
              addCallout('💤 SPUNKY SLEPT', g.c, g.r + 0.6, '#94a3b8', 11);
            }
          }
        }

        // ❤️ BLINKY (Red): Patrols wall loop until Pac-Man gets close, then locks on for direct pursuit!
        if (g.type === 'blinky' && !g.lockedOn && g.frightT <= 0 && minD <= 7.5) {
          g.lockedOn = true;
          addCallout('🎯 BLINKY LOCKED ON!', g.c, g.r + 0.7, '#f87171', 13);
        }

        if (!g.asleep && g.frozenT <= 0) {
          const rc = Math.round(g.c);
          const rr = Math.round(g.r);
          const atCenter = Math.hypot(g.c - rc, g.r - rr) < 0.16;

          // 🌈 GLITCHY (Multicolored): Slow chase + freezes to emit glitch particles before teleporting upward!
          let glitchFrozenForWarp = false;
          if (g.type === 'glitchy' && g.frightT <= 0 && targetPl) {
            if (g.teleportChargeT > 0) {
              glitchFrozenForWarp = true;
              g.teleportChargeT -= dt;
              if (Math.random() < 0.45) {
                spawnSparksWorld(g.c, g.r, GLITCH_COLORS[Math.floor(Math.random() * GLITCH_COLORS.length)], 2);
              }
              if (g.teleportChargeT <= 0) {
                // Teleport upward to a walkable tile near or ahead of Pac-Man (safely >= 3.2 tiles away!)
                const destRowBase = Math.round(targetPl.r) + 4 + Math.floor(Math.random() * 4);
                ensureMazeUpTo(destRowBase + 6);
                let landed = null;
                for (let tries = 0; tries < 24; tries++) {
                  const tc = Math.max(1, Math.min(COLS - 2, Math.round(targetPl.c + (Math.random() - 0.5) * 10)));
                  const tr = destRowBase + Math.floor(Math.random() * 3) - 1;
                  if (isWalkable(tc, tr) && Math.hypot(tc - targetPl.c, tr - targetPl.r) >= 3.2) {
                    landed = { c: tc, r: tr };
                    break;
                  }
                }
                if (landed) {
                  spawnSparksWorld(g.c, g.r, '#e879f9', 10);
                  g.c = landed.c;
                  g.r = landed.r;
                  spawnSparksWorld(g.c, g.r, '#38bdf8', 12);
                  addCallout('👾 GLITCHY WARPED!', g.c, g.r + 0.7, '#e879f9', 12);
                }
                g.teleportCd = 4.2 + Math.random() * 2.8;
              }
            } else {
              g.teleportCd -= dt;
              if (g.teleportCd <= 0 && Math.abs(g.r - cameraRow) < 12) {
                g.teleportChargeT = 1.15;
                glitchFrozenForWarp = true;
                addCallout('⚡ GLITCHING...', g.c, g.r + 0.7, '#f0abfc', 11);
              }
            }
          }

          // 🩷 PINKY (Pink): Stands still looking around until Pac-Man enters exact horizontal/vertical LOS,
          // then charges in a straight line until slamming into a wall!
          if (glitchFrozenForWarp) {
            // Glitchy holds position while charging its upward teleport (still vulnerable to god-mode & freeze!)
          } else if (g.type === 'pinky' && g.frightT <= 0) {
            if (!g.chargingDir) {
              g.dashing = false;
              g.lookPhase += dt * 3.2;
              g.dir = CW_DIRS[Math.floor(g.lookPhase) % 4];
              if (g.chargeCooldown <= 0) {
                for (const pl of alivePlayers) {
                  const losDir = hasClearLineOfSight(g.c, g.r, pl.c, pl.r);
                  if (losDir) {
                    g.chargingDir = losDir;
                    g.dir = losDir;
                    g.queuedDir = losDir;
                    g.dashing = true;
                    addCallout('❗ PINKY CHARGE!', g.c, g.r + 0.7, '#f472b6', 13);
                    break;
                  }
                }
              }
              if (!g.chargingDir) {
                // Stands completely still scanning!
                // (Still run collision & freeze checks below!)
              }
            }
            if (g.chargingDir) {
              g.dir = g.chargingDir;
              g.queuedDir = g.chargingDir;
              g.dashing = true;
              const dv = DIRS[g.chargingDir];
              const aheadWalkable = isWalkable(rc + dv.dc, rr + dv.dr);
              if (atCenter && !aheadWalkable) {
                g.c = rc;
                g.r = rr;
                g.chargingDir = null;
                g.dashing = false;
                g.chargeCooldown = 0.55;
                spawnSparksWorld(g.c, g.r, '#f472b6', 6);
              } else {
                stepPacEntity(g, dt, g.speed * 1.85, false);
              }
            }
          } else {
            // Standard movement step for all other ghosts (plus frightened Pinky!)
            let spd = g.frightT > 0 ? g.speed * 0.62 : g.speed;
            let shouldMove = true;

            if (g.frightT > 0) {
              if (atCenter && targetPl) {
                const validDirs = DIR_LIST.filter((d) => isWalkable(rc + DIRS[d].dc, rr + DIRS[d].dr));
                const nonRev = validDirs.filter((d) => d !== OPPOSITE_DIR[g.dir]);
                const choices = nonRev.length ? nonRev : validDirs;
                choices.sort((a, b) =>
                  Math.hypot(rc + DIRS[b].dc - targetPl.c, rr + DIRS[b].dr - targetPl.r) -
                  Math.hypot(rc + DIRS[a].dc - targetPl.c, rr + DIRS[a].dr - targetPl.r)
                );
                if (choices.length) g.queuedDir = choices[0];
              }
            } else if (g.type === 'inky') {
              // 🩵 INKY (Cyan, 100% Fixed): Loops endlessly CW or CCW around a single maze block; ignores Pac-Man completely!
              if (atCenter) {
                g.queuedDir = pickWallLoopDir(rc, rr, g.dir, g.loopCw);
              }
            } else if (g.type === 'funky') {
              // 🟢 FUNKY (Green ×4, 100% Fixed): Marches strictly horizontally, bouncing back & forth between walls; ignores Pac-Man!
              if (g.dir !== 'left' && g.dir !== 'right') g.dir = 'right';
              g.queuedDir = g.dir;
              const fdv = DIRS[g.dir];
              if (atCenter && !isWalkable(rc + fdv.dc, rr)) {
                g.dir = g.dir === 'left' ? 'right' : 'left';
                g.queuedDir = g.dir;
              }
            } else if (g.type === 'sue') {
              // 🟣 SUE (Purple ×3, Axis-Locked Horizontal Blocker): Moves ONLY horizontally, matching Pac-Man's column to block upward paths!
              if (targetPl) {
                const desiredC = Math.max(1, Math.min(COLS - 2, targetPl.c + g.formationOffset));
                const diffC = desiredC - g.c;
                if (Math.abs(diffC) <= 0.22) {
                  shouldMove = false;
                } else {
                  const wantDir = diffC > 0 ? 'right' : 'left';
                  if (isWalkable(rc + DIRS[wantDir].dc, rr)) {
                    g.dir = wantDir;
                    g.queuedDir = wantDir;
                  } else {
                    shouldMove = false;
                  }
                }
              } else {
                shouldMove = false;
              }
            } else if (g.type === 'clyde') {
              // 🟠 CLYDE (Orange, Downward-Locked): Prioritizes moving DOWN while shifting horizontally toward Pac-Man's column;
              // ONLY moves upward if completely blocked by a dead-end wall!
              if (atCenter) {
                const canDown = isWalkable(rc, rr - 1);
                const canLeft = isWalkable(rc - 1, rr);
                const canRight = isWalkable(rc + 1, rr);
                const canUp = isWalkable(rc, rr + 1);
                const wantH = targetPl && Math.abs(targetPl.c - rc) >= 0.9
                  ? (targetPl.c > rc ? 'right' : 'left')
                  : null;
                const canWantH = wantH ? isWalkable(rc + DIRS[wantH].dc, rr) : false;

                if (canDown && (!canWantH || g.dir !== 'down')) {
                  g.queuedDir = 'down';
                } else if (canWantH) {
                  g.queuedDir = wantH;
                } else if (canDown) {
                  g.queuedDir = 'down';
                } else if (canLeft && g.dir !== 'right') {
                  g.queuedDir = 'left';
                } else if (canRight && g.dir !== 'left') {
                  g.queuedDir = 'right';
                } else if (canLeft) {
                  g.queuedDir = 'left';
                } else if (canRight) {
                  g.queuedDir = 'right';
                } else if (canUp) {
                  g.queuedDir = 'up';
                }
              }
            } else if (g.type === 'blinky') {
              // ❤️ BLINKY (Red): Patrols a wall loop until Pac-Man gets close, then locks on & chases directly!
              if (atCenter) {
                if (!g.lockedOn) {
                  g.queuedDir = pickWallLoopDir(rc, rr, g.dir, g.loopCw);
                } else if (targetPl) {
                  const validDirs = DIR_LIST.filter((d) => isWalkable(rc + DIRS[d].dc, rr + DIRS[d].dr));
                  const nonRev = validDirs.filter((d) => d !== OPPOSITE_DIR[g.dir]);
                  const choices = nonRev.length ? nonRev : validDirs;
                  choices.sort((a, b) =>
                    Math.hypot(rc + DIRS[a].dc - targetPl.c, rr + DIRS[a].dr - targetPl.r) -
                    Math.hypot(rc + DIRS[b].dc - targetPl.c, rr + DIRS[b].dr - targetPl.r)
                  );
                  if (choices.length) g.queuedDir = choices[0];
                }
              }
            } else {
              // 🩶 SPUNKY (awake 6s direct chase) & 🌈 GLITCHY (slow direct chase between warps)
              if (atCenter && targetPl) {
                const validDirs = DIR_LIST.filter((d) => isWalkable(rc + DIRS[d].dc, rr + DIRS[d].dr));
                const nonRev = validDirs.filter((d) => d !== OPPOSITE_DIR[g.dir]);
                const choices = nonRev.length ? nonRev : validDirs;
                choices.sort((a, b) =>
                  Math.hypot(rc + DIRS[a].dc - targetPl.c, rr + DIRS[a].dr - targetPl.r) -
                  Math.hypot(rc + DIRS[b].dc - targetPl.c, rr + DIRS[b].dr - targetPl.r)
                );
                if (choices.length) g.queuedDir = choices[0];
              }
            }

            if (shouldMove) stepPacEntity(g, dt, spd, false);
          }
        }

        if (globalFreezeT > 0 && Math.abs(g.r - cameraRow) < 20) {
          g.frozenT = Math.max(g.frozenT, globalFreezeT);
        }

        // Check collision against living players!
        // EVERY ACTIVE POWER-UP GRANTS 100% INVULNERABILITY + INSTANT GHOST KILL ON CONTACT!
        for (const pl of alivePlayers) {
          const hasGodPower = Boolean(pl.powerId && pl.powerT > 0);
          const hitRad = pl.powerId === 'giant' ? 2.5 : hasGodPower ? 1.55 : 0.76;
          if (Math.hypot(pl.c - g.c, pl.r - g.r) < hitRad) {
            if (g.frightT > 0 || g.frozenT > 0 || hasGodPower) {
              killGhostByRef(g, pl, g.frozenT > 0 ? '❄️ MEGA SHATTER!' : hasGodPower ? '💥 INVINCIBLE KO!!' : '');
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

    // 1. Draw Season-Themed Neon Maze Walls + Glowing Dots, Pellets, Fruits & Power-Ups!
    const pacSeason = getActiveSeasonTheme()?.pacman;
    for (let r = minVisR; r <= maxVisR; r++) {
      const row = mazeRows.get(r);
      if (!row) continue;
      for (let c = 0; c < COLS; c++) {
        const cell = row[c];
        const pt = worldToScreen(c, r);
        const tx = pt.x - TILE / 2;
        const ty = pt.y - TILE / 2;

        if (cell.wall) {
          // Season-themed 3D-extruded glowing neon wall tile (Winter Frost Ice / Sakura / Tropical / Autumn / Classic!)
          ctx.fillStyle = pacSeason?.wallGlow || 'rgba(59, 130, 246, 0.16)';
          ctx.fillRect(tx, ty, TILE, TILE);
          ctx.fillStyle = pacSeason?.wallLo || '#0d1842';
          ctx.fillRect(tx + 2, ty + 2, TILE - 4, TILE - 4);
          const wallGrad = ctx.createLinearGradient(tx + 3, ty + 3, tx + 3, ty + TILE - 4);
          wallGrad.addColorStop(0, pacSeason?.wallTop || '#2563eb');
          wallGrad.addColorStop(0.45, pacSeason?.wallMid || '#1e3a8a');
          wallGrad.addColorStop(1, pacSeason?.wallLo || '#111d4a');
          ctx.fillStyle = wallGrad;
          ctx.fillRect(tx + 3, ty + 3, TILE - 6, TILE - 8);
          ctx.strokeStyle = pacSeason?.wallBorder || '#60a5fa';
          ctx.lineWidth = 2;
          ctx.strokeRect(tx + 3.5, ty + 3.5, TILE - 7, TILE - 7);
          // Sparkling fresh snow cap on top of walls during Winter Christmas!
          ctx.fillStyle = pacSeason?.hat === 'santa' ? 'rgba(240, 249, 255, 0.72)' : 'rgba(191, 219, 254, 0.36)';
          ctx.fillRect(tx + 4, ty + 3.5, TILE - 8, pacSeason?.hat === 'santa' ? 4.5 : 3.5);
        } else {
          if (cell.dot) {
            // Bright warm Pac-Dot with glowing seasonal ornament halo!
            const hot = dotChain >= 80;
            ctx.fillStyle = hot ? 'rgba(250, 204, 21, 0.28)' : (pacSeason?.dotGlow || 'rgba(253, 230, 138, 0.18)');
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, hot ? 9.5 : 7.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = hot ? '#fde047' : (pacSeason?.dotCol || '#fef08a');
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
      ctx.globalAlpha = Math.min(1, lf.life / 0.16);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = lf.thick || 16;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(4, (lf.thick || 16) * 0.36);
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      ctx.restore();
      return true;
    });

    // Expanding Mega-Bomb, Ice Shatter & Meteor Shockwaves!
    shockwaves = shockwaves.filter((sw) => {
      sw.life -= dt;
      if (sw.life <= 0) return false;
      const prog = 1 - sw.life / sw.maxLife;
      const radPx = (sw.rad + (sw.maxRad - sw.rad) * prog) * TILE;
      const pt = worldToScreen(sw.c, sw.r);
      ctx.save();
      ctx.globalAlpha = (1 - prog) * 0.75;
      ctx.strokeStyle = sw.col;
      ctx.lineWidth = 6 * (1 - prog) + 2;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, radPx, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = (1 - prog) * 0.16;
      ctx.fillStyle = sw.col;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, radPx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return true;
    });

    // Jagged Chain Lightning Bolts!
    lightningArcs = lightningArcs.filter((arc) => {
      arc.life -= dt;
      if (arc.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = Math.min(1, arc.life / arc.maxLife);
      for (let i = 0; i < arc.pts.length - 1; i++) {
        const a = worldToScreen(arc.pts[i].c, arc.pts[i].r);
        const b = worldToScreen(arc.pts[i + 1].c, arc.pts[i + 1].r);
        const mx = (a.x + b.x) * 0.5 + (Math.random() - 0.5) * 26;
        const my = (a.y + b.y) * 0.5 + (Math.random() - 0.5) * 26;
        ctx.strokeStyle = arc.col;
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.restore();
      return true;
    });

    // Blazing Falling Meteors + Target Reticles!
    meteors.forEach((m) => {
      const u = Math.min(1, m.t / m.dur);
      const curC = m.startC + (m.c - m.startC) * u;
      const curR = m.startR + (m.r - m.startR) * u;
      const targetPt = worldToScreen(m.c, m.r);
      const curPt = worldToScreen(curC, curR);
      ctx.save();
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(targetPt.x, targetPt.y, 18 * (1.2 - u * 0.4), 0, Math.PI * 2); ctx.stroke();
      const mg = ctx.createRadialGradient(curPt.x, curPt.y, 2, curPt.x, curPt.y, 20);
      mg.addColorStop(0, '#ffffff'); mg.addColorStop(0.4, '#fef08a'); mg.addColorStop(0.75, '#f97316'); mg.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(curPt.x, curPt.y, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    tornados.forEach((t) => {
      const pt = worldToScreen(t.c, t.r);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(animT * 16);
      ctx.fillStyle = 'rgba(167, 139, 250, 0.22)';
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 1.45); ctx.stroke();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI, Math.PI * 2.5); ctx.stroke();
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

    // 4. All 8 Authentic PAC-MAN 256 Ghosts with Distinct Colors, Accessories & Behavioral Tells!
    ghosts.forEach((g) => {
      const pt = worldToScreen(g.c, g.r);
      if (pt.y < -40 || pt.y > H + 40) return;
      ctx.save();
      const isGlitchy = g.type === 'glitchy';
      const jitterX = isGlitchy && g.teleportChargeT > 0 ? (Math.random() - 0.5) * 9 : (isGlitchy && Math.random() < 0.2 ? (Math.random() - 0.5) * 3 : 0);
      const jitterY = isGlitchy && g.teleportChargeT > 0 ? (Math.random() - 0.5) * 9 : 0;
      ctx.translate(pt.x + jitterX, pt.y + jitterY);
      const isFright = g.frightT > 0;
      const isFrozen = g.frozenT > 0;
      const glitchHueCol = GLITCH_COLORS[Math.floor(animT * 12 + g.id * 3) % GLITCH_COLORS.length];
      const bodyCol = isFrozen
        ? '#67e8f9'
        : isFright
        ? (g.frightT < 2 && Math.floor(animT * 10) % 2 === 0 ? '#ffffff' : '#2563eb')
        : isGlitchy
        ? glitchHueCol
        : g.col;
      const r = 15.0;

      // Special aura tells: Pinky charge trail, Blinky lock-on ring, Glitchy warp charge ring!
      if (!isFright && !isFrozen) {
        if (g.type === 'pinky' && g.dashing) {
          ctx.strokeStyle = '#fbcfe8';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2); ctx.stroke();
        } else if (g.type === 'blinky' && g.lockedOn) {
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.72)';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(0, 0, r * 1.38 + Math.sin(animT * 14) * 2, 0, Math.PI * 2); ctx.stroke();
        } else if (isGlitchy && g.teleportChargeT > 0) {
          ctx.strokeStyle = GLITCH_COLORS[Math.floor(animT * 24) % GLITCH_COLORS.length];
          ctx.lineWidth = 3;
          ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
      }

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

      // Multicolored RGB horizontal glitch scan-bands on Glitchy!
      if (isGlitchy && !isFright && !isFrozen) {
        ctx.fillStyle = GLITCH_COLORS[(Math.floor(animT * 16) + 2) % GLITCH_COLORS.length];
        ctx.fillRect(-r + 2, -6 + Math.sin(animT * 25 + g.id) * 4, r * 1.6, 3.5);
        ctx.fillStyle = GLITCH_COLORS[(Math.floor(animT * 16) + 4) % GLITCH_COLORS.length];
        ctx.fillRect(-r + 4, 3 + Math.cos(animT * 20 + g.id) * 3, r * 1.4, 3);
      }

      if (isFrozen) {
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(-r - 2, -r - 3, r * 2 + 4, r * 2 + 4);
      }

      // Expressive Ghost Eyes & Signature PAC-MAN 256 Personality Tells!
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
      } else if (g.type === 'funky') {
        // Funky (Green ×4): iconic sporty dark shades!
        ctx.fillStyle = '#090d16';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-11, -8, 10, 6.5, 2);
        ctx.roundRect(1, -8, 10, 6.5, 2);
        ctx.fill(); ctx.stroke();
        ctx.fillRect(-2, -6, 4, 2);
      } else {
        const dv = DIRS[g.dir] || DIRS.down;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(-5.5, -4, 4.4, 5.2, 0, 0, Math.PI * 2); ctx.ellipse(5.5, -4, 4.4, 5.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-5.5 + dv.dc * 2, -4 - dv.dr * 2, 2.2, 0, Math.PI * 2);
        ctx.arc(5.5 + dv.dc * 2, -4 - dv.dr * 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        // Blinky fierce lock-on eyebrows / Spunky awake timer / Pinky charge glint!
        if (g.type === 'blinky' && g.lockedOn) {
          ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(-2, -7); ctx.moveTo(10, -10); ctx.lineTo(2, -7); ctx.stroke();
        } else if (g.type === 'sue') {
          // Cute purple lash/glint for Sue trio!
          ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-8, -6); ctx.moveTo(10, -8); ctx.lineTo(8, -6); ctx.stroke();
        } else if (g.type === 'spunky' && g.awakeT > 0) {
          ctx.fillStyle = '#fef08a';
          ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${Math.ceil(g.awakeT)}s`, 0, -19);
        }
      }
      // Cute festive Christmas reindeer antlers & glowing Rudolph nose on Ghosts in Winter!
      if (pacSeason?.hat === 'santa' && !isFright && !isFrozen && (g.type === 'blinky' || g.type === 'pinky' || g.type === 'clyde')) {
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-7, -14); ctx.lineTo(-12, -23); ctx.moveTo(-10, -19); ctx.lineTo(-6, -22);
        ctx.moveTo(7, -14); ctx.lineTo(12, -23); ctx.moveTo(10, -19); ctx.lineTo(6, -22);
        ctx.stroke();
        if (g.type === 'blinky') {
          ctx.fillStyle = '#ff2a55';
          ctx.beginPath(); ctx.arc(0, 1, 2.7, 0, Math.PI * 2); ctx.fill();
        }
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

      // Glowing INVINCIBLE GOD-MODE aura ring + Special Orbiting Plasma Blades & Black-Hole Magnet Vortex!
      const isGiant = pl.powerId === 'giant';
      const bodyScale = isGiant ? 2.45 : 1.0;
      if (pl.powerId === 'magnet') {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.36)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        ctx.beginPath(); ctx.arc(0, 0, 4.4 * TILE + Math.sin(animT * 10) * 8, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (pl.powerId === 'blitz') {
        // 6 huge spinning neon emerald plasma saw-blades orbiting the player!
        for (let b = 0; b < 6; b++) {
          const ba = animT * 11 + (b * Math.PI) / 3;
          const bx = Math.cos(ba) * 3.1 * TILE;
          const by = Math.sin(ba) * 3.1 * TILE;
          ctx.fillStyle = 'rgba(74, 222, 128, 0.36)';
          ctx.beginPath(); ctx.arc(bx, by, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#4ade80';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      if (pl.powerId) {
        const pObj = POWERUPS.find((p) => p.id === pl.powerId);
        const pctLeft = Math.max(0, Math.min(1, pl.powerT / (pl.powerMaxT || 20)));
        const shieldR = (22 + Math.sin(animT * 12) * 2.5) * bodyScale;
        // Golden invincible outer glow + live countdown timer arc!
        ctx.fillStyle = pObj?.col || '#fef08a';
        ctx.globalAlpha = 0.16;
        ctx.beginPath(); ctx.arc(0, 0, shieldR + 7, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, shieldR + 4, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = pObj?.col || '#fef08a';
        ctx.lineWidth = isGiant ? 5 : 3.8;
        ctx.beginPath();
        ctx.arc(0, 0, shieldR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * pctLeft);
        ctx.stroke();
      } else {
        ctx.strokeStyle = pl.accentCol;
        ctx.lineWidth = 2;
        ctx.globalAlpha *= 0.65;
        ctx.beginPath(); ctx.arc(0, 0, 17.5, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = pl.invulnT > 0 && Math.floor(animT * 14) % 2 === 0 ? 0.55 : 1;
      }

      ctx.save();
      ctx.scale(bodyScale, bodyScale);
      ctx.rotate(dv.ang);
      const bite = 0.14 + Math.abs(Math.sin(pl.mouthPhase)) * 0.58;
      // Glossy 3D spherical arcade Pac-Man body!
      const pg = ctx.createRadialGradient(-5, -6, 2, 0, 0, 16.5);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.32, isGiant ? '#fde047' : pl.bodyCol);
      pg.addColorStop(1, pl.slot === 0 ? '#d97706' : '#db2777');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 14.5, bite, Math.PI * 2 - bite);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isGiant ? '#ffffff' : 'rgba(255,255,255,0.48)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Glossy specular sheen + expressive eye
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.ellipse(-5, -7, 4.5, 2.3, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(2, -7.5, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(2.8, -8.3, 0.9, 0, Math.PI * 2); ctx.fill();
      // Stylish Pink Ribbon Bow for P2 Ms. Pac-Man (GraxDRE)!
      if (pl.isMs) {
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-6, -12); ctx.lineTo(-14, -18); ctx.lineTo(-12, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-6, -12); ctx.lineTo(1, -19); ctx.lineTo(-1, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // Festive Seasonal Accessory right on top of Pac-Man & Ms. Pac-Man! (Santa Hat in Winter/Christmas!)
      if (pacSeason?.hat === 'santa') {
        ctx.save();
        ctx.scale(bodyScale, bodyScale);
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-10, -12); ctx.lineTo(2, -26); ctx.lineTo(10, -12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(-11, -14, 22, 4.5, 2.5); ctx.fill();
        ctx.beginPath(); ctx.arc(4, -26, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (pacSeason?.hat === 'flower') {
        ctx.save();
        ctx.scale(bodyScale, bodyScale);
        ctx.fillStyle = '#f9a8d4';
        for (let fp = 0; fp < 5; fp++) {
          const fa = (fp * Math.PI * 2) / 5;
          ctx.beginPath(); ctx.arc(Math.cos(fa) * 4.5, -16 + Math.sin(fa) * 4.5, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(0, -16, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Tiny clear P1 / P2 nameplate pill above character!
      ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = pl.accentCol;
      ctx.strokeStyle = 'rgba(4,6,18,0.9)';
      ctx.lineWidth = 3;
      const nameY = isGiant ? -42 : -22;
      ctx.strokeText(pl.slot === 0 ? `P1 ${pl.name}` : `P2 ${pl.name}`, 0, nameY);
      ctx.fillText(pl.slot === 0 ? `P1 ${pl.name}` : `P2 ${pl.name}`, 0, nameY);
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
    // SLEEK COMPACT LEFT & RIGHT HUD RAILS (MAXIMIZES 27-COL ULTRA-WIDE MAZE!)
    // =========================================================================
    const lx = 10;
    const lw = MAZE_X - 20;
    ctx.save();
    ctx.fillStyle = 'rgba(12, 16, 38, 0.92)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(lx, 16, lw, 160, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`👑 P1 · ${p1Short}`, lx + 12, 38);
    ctx.fillStyle = players[0].alive ? '#4ade80' : '#fb7185';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(players[0].alive ? '● ALIVE & CHOMPING' : '💖 DOWN — GRAB HEART!', lx + 12, 56);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${players[0].score.toLocaleString()}`, lx + 12, 86);
    const p1Pu = players[0].powerId ? POWERUPS.find((p) => p.id === players[0].powerId) : null;
    ctx.fillStyle = p1Pu ? p1Pu.col : '#94a3b8';
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(p1Pu ? `${p1Pu.icon} ${p1Pu.name}` : 'Power-Up: Ready', lx + 12, 114);
    if (p1Pu) {
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`🛡️ ${players[0].powerT.toFixed(1)}s GOD MODE!`, lx + 12, 130);
    }
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Dots: ${players[0].dots} · KO: ${players[0].ghostsEaten}`, lx + 12, 156);

    // 256 Chain Gauge (Left Lower!)
    ctx.fillStyle = 'rgba(18, 10, 36, 0.94)';
    ctx.strokeStyle = dotChain >= 200 ? '#facc15' : 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(lx, 190, lw, 166, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('⚡ 256 DOT CHAIN', lx + 12, 214);
    ctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = dotChain >= 150 ? '#fb923c' : '#ffffff';
    ctx.fillText(`${dotChain}`, lx + 12, 254);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`/ 256 NUKE`, lx + 78, 252);
    const cw = lw - 24;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.roundRect(lx + 12, 274, cw, 11, 6); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.roundRect(lx + 12, 274, cw * Math.min(1, dotChain / 256), 11, 6); ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Best: ${bestChain} · Nukes: ${nukesTriggered}`, lx + 12, 306);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`27-COL ULTRA WIDE`, lx + 12, 334);

    // Right Panel: P2 Card + Team Score & All 10 OP Power-Ups Legend!
    const rx = MAZE_X + MAZE_W + 10;
    const rw = W - rx - 10;
    ctx.fillStyle = 'rgba(28, 12, 34, 0.92)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rx, 16, rw, 160, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6ee7b7';
    ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`🎀 P2 · ${p2Short}`, rx + 12, 38);
    ctx.fillStyle = players[1].alive ? '#4ade80' : '#fb7185';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(players[1].alive ? '● ALIVE & CHOMPING' : '💖 DOWN — GRAB HEART!', rx + 12, 56);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${players[1].score.toLocaleString()}`, rx + 12, 86);
    const p2Pu = players[1].powerId ? POWERUPS.find((p) => p.id === players[1].powerId) : null;
    ctx.fillStyle = p2Pu ? p2Pu.col : '#94a3b8';
    ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(p2Pu ? `${p2Pu.icon} ${p2Pu.name}` : 'Power-Up: Ready', rx + 12, 114);
    if (p2Pu) {
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`🛡️ ${players[1].powerT.toFixed(1)}s GOD MODE!`, rx + 12, 130);
    }
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Dots: ${players[1].dots} · KO: ${players[1].ghostsEaten}`, rx + 12, 156);

    // Team Score & All 10 OP Power-Ups Quick Key (Right Lower!)
    ctx.fillStyle = 'rgba(14, 10, 28, 0.94)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(rx, 190, rw, 344, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('🏆 TEAM SCORE', rx + 12, 212);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${teamScore.toLocaleString()}`, rx + 12, 240);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Altitude: Row ${maxAltitude}`, rx + 12, 260);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('20s+ GOD POWER-UPS:', rx + 12, 286);
    POWERUPS.forEach((pu, idx) => {
      ctx.fillStyle = pu.col;
      ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${pu.icon} ${pu.name}`, rx + 12, 306 + idx * 21.5);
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
