// Velvet & Spotlight — 🍄🛠️ VELVET MAKER 2P (FULL SUPER MARIO MAKER 2 STUDIO + 8 WORLDS + COURSE WORLD!)
// Complete Super Mario Maker 2 Experience:
//   • 🛠️ MAKE LEVEL EDITOR: 128×14 double-length grid, 15 interactive blocks & enemies, 8 Themes, Quick-Start Blank / Starter Floor /
//     Random / Clear, 25-Step Undo, 3 Custom Slots, Max 2 Checkpoints, Instant ▶ Test Play & Authentic Clear-Check Upload!
//   • 🌍 8 THEMED WORLDS × 6 STAGES = 48 DOUBLE-LENGTH PLAYABLE LEVELS: 5 handcrafted stages + 6th Multi-HP Boss Arena per World!
//     (Velvet Grasslands, Sunbaked Desert, Crystal Cavern, Cloudtop Sky, Sakura Forest, Frostbite Glacier, Neon Ghost House, Crimson Lava Castle)
//   • 🌐 COMMUNITY COURSE WORLD: Browse, play, beat, like & remix courses uploaded by players via /api/mario-maker/courses*
//     with Authentic Mario Maker 2 Clear-Check from START + EVERY CHECKPOINT before upload!
//   • ▶ NINTENDO-TIGHT 2P CO-OP PLATFORMER: Variable Jump, Coyote Time, Jump Buffer, 🌀 Spin Jump, 🧱 Wall Slide & Wall Jump,
//     ✨ Mid-Air Twirl, 💥 MIDAIR GROUND-POUND / STOMP, 🐢 KOOPA SHELL PICKUP, CARRY, SHIELD, KICK & UP-THROW!,
//     Individual 3-Heart Health + 4s KO Rescue Bubbles, Smart Co-Op P2 AI!
// Full Cross-Device Ergonomics: Xbox Controller (1P & 2P Couch Co-Op), PC Mouse + Keyboard, and Phone Floating Analog Joystick + ⬇ STOMP!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { applyGameOrientation, mapClientToCanvas, mapClientToLocalZone, releaseGameOrientation } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml,
  safeFrameDt
} from '../engine/minigameAssists.js';
import { getArenaAiProfile, getUniversalMmrDifficulty } from '../engine/teamArenaMmr.js';
import { getActiveP2SeatBadge, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { drawSplitscreenDividerOverlay, isXboxSplitscreenActive } from '../engine/xboxSplitscreen.js';
import {
  COLS,
  ROWS,
  BOSS_ARENA_START_COL,
  BOSS_SEAL_COL,
  BOSS_GOAL_COL,
  REGULAR_GOAL_COL,
  T_EMPTY,
  T_GROUND,
  T_BRICK,
  T_QBLOCK,
  T_CLOUD,
  T_PIPE,
  T_COIN,
  T_POWER,
  T_GOOMBA,
  T_KOOPA,
  T_FIREBAR,
  T_SPRING,
  T_CHECKPOINT,
  T_GOAL,
  T_ICE,
  MARIO_WORLDS,
  TOTAL_MARIO_LEVELS,
  getMarioWorldLevel
} from '../data/marioMakerWorlds.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  drawCuteFace,
  drawCuteHeart,
  drawKawaiiAccessory,
  drawKawaiiCloud,
  drawOutlinedCallout,
  drawShockwaveRing,
  drawSparkleStar
} from './kawaiiArcadeArt.js';

// =========================================================================
// CONSTANTS, TILE CATALOG & 8 SUPER MARIO MAKER 2 VISUAL THEMES
// =========================================================================
const TILE = 38;
const W = 960;
const H = ROWS * TILE; // 532 (16:9 widescreen!)
const WORLD_W = COLS * TILE; // 4864 (Double-length 128-column courses!)
const MAX_CAM_X = WORLD_W - W;
const T_USED = 99; // Runtime-only spent ? / Power block
const MAX_PLAYER_HEARTS = 3;
const MAX_CHECKPOINTS = 2;

const STORAGE_KEY = 'velvet_mario_maker_courses_v1';
const WORLDS_PROGRESS_KEY = 'velvet_mario_worlds_progress_v1';
const COURSE_WORLD_CACHE_KEY = 'velvet_mario_course_world_cache_v1';

const PALETTE_TILES = [
  { id: T_EMPTY, icon: '🧹', name: 'Eraser', short: 'Erase', key: '0', col: '#475569' },
  { id: T_GROUND, icon: '🟩', name: 'Ground', short: 'Ground', key: '1', col: '#22c55e' },
  { id: T_BRICK, icon: '🧱', name: 'Brick', short: 'Brick', key: '2', col: '#d97706' },
  { id: T_QBLOCK, icon: '❓', name: '? Block', short: '? Blk', key: '3', col: '#eab308' },
  { id: T_CLOUD, icon: '☁️', name: 'Cloud Semi', short: 'Semi', key: '4', col: '#f9a8d4' },
  { id: T_PIPE, icon: '🟢', name: 'Warp Pipe', short: 'Pipe', key: '5', col: '#16a34a' },
  { id: T_COIN, icon: '🪙', name: 'Coin', short: 'Coin', key: '6', col: '#facc15' },
  { id: T_POWER, icon: '🍄', name: 'Power Block', short: 'Power', key: '7', col: '#ec4899' },
  { id: T_GOOMBA, icon: '🍄😈', name: 'Goomba', short: 'Goomba', key: '8', col: '#b45309' },
  { id: T_KOOPA, icon: '🐢', name: 'Koopa', short: 'Koopa', key: '9', col: '#10b981' },
  { id: T_FIREBAR, icon: '🔥', name: 'Firebar', short: 'Fire', key: '', col: '#ef4444' },
  { id: T_SPRING, icon: '🌀', name: 'Spring', short: 'Spring', key: '', col: '#f43f5e' },
  { id: T_CHECKPOINT, icon: '🚩', name: 'Checkpoint (Max 2)', short: 'Check', key: '', col: '#fb7185' },
  { id: T_GOAL, icon: '🏁', name: 'Flagpole', short: 'Goal', key: '', col: '#fde047' },
  { id: T_ICE, icon: '🧊', name: 'Ice Boost', short: 'Ice', key: '', col: '#38bdf8' }
];

const SAKURA_THEME = {
  id: 'sakura',
  label: '☁️ Cloudtop Sky',
  short: '☁️ Sky',
  skyTop: '#7c3aed',
  skyMid: '#f472b6',
  skyBot: '#fef9c3',
  hillBack: '#fbcfe8',
  hillFront: '#f9a8d4',
  groundFill: '#f472b6',
  groundDark: '#be185d',
  groundTop: '#fff1f7',
  groundTopHi: '#ffffff',
  brickA: '#ec4899',
  brickB: '#9d174d',
  brickMortar: '#fff1f7',
  accent: '#fbcfe8'
};

const THEMES = {
  overworld: {
    id: 'overworld',
    label: '🌿 Overworld',
    short: '🌿 Grass',
    skyTop: '#2563eb',
    skyMid: '#60a5fa',
    skyBot: '#fef3c7',
    hillBack: '#4ade80',
    hillFront: '#16a34a',
    groundFill: '#c26d38',
    groundDark: '#92400e',
    groundTop: '#22c55e',
    groundTopHi: '#86efac',
    brickA: '#ea580c',
    brickB: '#9a3412',
    brickMortar: '#fef3c7',
    accent: '#fde047'
  },
  desert: {
    id: 'desert',
    label: '🏜️ Desert Dunes',
    short: '🏜️ Desert',
    skyTop: '#c2410c',
    skyMid: '#f59e0b',
    skyBot: '#fef08a',
    hillBack: '#eab308',
    hillFront: '#ca8a04',
    groundFill: '#d97706',
    groundDark: '#92400e',
    groundTop: '#fde047',
    groundTopHi: '#fef9c3',
    brickA: '#c2410c',
    brickB: '#7c2d12',
    brickMortar: '#fde68a',
    accent: '#fef08a'
  },
  cavern: {
    id: 'cavern',
    label: '💎 Crystal Cavern',
    short: '💎 Cavern',
    skyTop: '#09071a',
    skyMid: '#1e1b4b',
    skyBot: '#312e81',
    hillBack: '#4338ca',
    hillFront: '#1e1b4b',
    groundFill: '#334155',
    groundDark: '#0f172a',
    groundTop: '#38bdf8',
    groundTopHi: '#bae6fd',
    brickA: '#2563eb',
    brickB: '#1e3a8a',
    brickMortar: '#7dd3fc',
    accent: '#38bdf8'
  },
  sakura: SAKURA_THEME,
  sky: SAKURA_THEME,
  forest: {
    id: 'forest',
    label: '🌸 Twilight Forest',
    short: '🌸 Forest',
    skyTop: '#2e1065',
    skyMid: '#831843',
    skyBot: '#fda4af',
    hillBack: '#115e59',
    hillFront: '#064e3b',
    groundFill: '#5b3a29',
    groundDark: '#3b2316',
    groundTop: '#10b981',
    groundTopHi: '#6ee7b7',
    brickA: '#b45309',
    brickB: '#78350f',
    brickMortar: '#fda4af',
    accent: '#fda4af'
  },
  ice: {
    id: 'ice',
    label: '❄️ Frostbite Glacier',
    short: '❄️ Ice',
    skyTop: '#0c2340',
    skyMid: '#0369a1',
    skyBot: '#bae6fd',
    hillBack: '#7dd3fc',
    hillFront: '#38bdf8',
    groundFill: '#475569',
    groundDark: '#1e293b',
    groundTop: '#f0f9ff',
    groundTopHi: '#ffffff',
    brickA: '#0ea5e9',
    brickB: '#0369a1',
    brickMortar: '#e0f2fe',
    accent: '#67e8f9'
  },
  ghost: {
    id: 'ghost',
    label: '👻 Neon Ghost House',
    short: '👻 Ghost',
    skyTop: '#0f051d',
    skyMid: '#2e1065',
    skyBot: '#581c87',
    hillBack: '#3b0764',
    hillFront: '#1e0936',
    groundFill: '#3b204d',
    groundDark: '#1f0e2b',
    groundTop: '#a855f7',
    groundTopHi: '#e9d5ff',
    brickA: '#6b21a8',
    brickB: '#3b0764',
    brickMortar: '#d8b4fe',
    accent: '#e879f9'
  },
  castle: {
    id: 'castle',
    label: '🌋 Lava Castle',
    short: '🌋 Castle',
    skyTop: '#16071c',
    skyMid: '#3b0d2c',
    skyBot: '#991b1b',
    hillBack: '#2d1832',
    hillFront: '#1e1124',
    groundFill: '#475569',
    groundDark: '#1e293b',
    groundTop: '#64748b',
    groundTopHi: '#cbd5e1',
    brickA: '#64748b',
    brickB: '#334155',
    brickMortar: '#0f172a',
    accent: '#fb923c'
  }
};

const THEME_ORDER = ['overworld', 'desert', 'cavern', 'sakura', 'forest', 'ice', 'ghost', 'castle'];

function resolveThemeKey(key) {
  if (key === 'sky') return 'sakura';
  return THEMES[key] ? key : 'overworld';
}

function getThemeDef(key) {
  return THEMES[resolveThemeKey(key)] || THEMES.overworld;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function makeEmptyGrid() {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(T_EMPTY));
}

function cloneGrid(grid) {
  return grid.map((row) => row.slice());
}

function normalizeGrid(rawGrid) {
  if (!Array.isArray(rawGrid) || rawGrid.length !== ROWS) return makeEmptyGrid();
  const out = rawGrid.map((row) => {
    const dest = new Array(COLS).fill(T_EMPTY);
    if (Array.isArray(row)) {
      const copyLen = Math.min(row.length, COLS);
      for (let c = 0; c < copyLen; c++) {
        dest[c] = clamp(Math.round(Number(row[c]) || 0), 0, 14);
      }
    }
    return dest;
  });
  // Backward compatibility: cleanly pad legacy shorter courses (e.g. 64-col saved/community courses) to 128 cols!
  const origLen = Array.isArray(rawGrid[0]) ? rawGrid[0].length : COLS;
  if (origLen > 0 && origLen < COLS) {
    const edgeFloor = out[12][origLen - 1];
    if (edgeFloor === T_GROUND || edgeFloor === T_ICE) {
      for (let c = origLen; c < Math.min(COLS, origLen + 6); c++) {
        out[12][c] = T_GROUND;
        out[13][c] = T_GROUND;
      }
    }
  }
  return out;
}

function setTileSafe(g, c, r, val) {
  if (r >= 0 && r < ROWS && c >= 0 && c < COLS) g[r][c] = val;
}

function fillRectTile(g, c0, r0, c1, r1, val) {
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) setTileSafe(g, c, r, val);
  }
}

function makeBlankCanvasGrid() {
  const g = makeEmptyGrid();
  fillRectTile(g, 0, 12, 6, 13, T_GROUND);
  fillRectTile(g, COLS - 8, 12, COLS - 1, 13, T_GROUND);
  setTileSafe(g, REGULAR_GOAL_COL, 11, T_GOAL);
  return g;
}

function makeStarterFloorGrid() {
  const g = makeEmptyGrid();
  fillRectTile(g, 0, 12, COLS - 1, 13, T_GROUND);
  setTileSafe(g, 5, 8, T_POWER);
  setTileSafe(g, 6, 8, T_QBLOCK);
  setTileSafe(g, Math.floor(COLS * 0.5), 11, T_CHECKPOINT);
  setTileSafe(g, REGULAR_GOAL_COL, 11, T_GOAL);
  return g;
}

function computeGridHash(grid, theme) {
  let h = 2166136261;
  const th = String(theme || 'overworld');
  for (let i = 0; i < th.length; i++) {
    h ^= th.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let r = 0; r < ROWS; r++) {
    const row = grid[r];
    for (let c = 0; c < COLS; c++) {
      h ^= (row?.[c] || 0) + r * 31 + c;
      h = Math.imul(h, 16777619);
    }
  }
  return `${th}_${h >>> 0}`;
}

function getEditorCheckpoints(grid) {
  const list = [];
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      if (grid[r][c] === T_CHECKPOINT) list.push({ col: c, row: r });
    }
  }
  return list;
}

function hasGoalTile(grid) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c] === T_GOAL) return true;
    }
  }
  return false;
}

function ensurePlayableAnchors(g) {
  for (let c = 0; c <= 4; c++) {
    setTileSafe(g, c, 12, T_GROUND);
    setTileSafe(g, c, 13, T_GROUND);
    setTileSafe(g, c, 11, T_EMPTY);
    setTileSafe(g, c, 10, T_EMPTY);
  }
  if (!hasGoalTile(g)) {
    fillRectTile(g, COLS - 7, 12, COLS - 1, 13, T_GROUND);
    setTileSafe(g, REGULAR_GOAL_COL, 11, T_GOAL);
  }
  return g;
}

function formatMsShort(ms) {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return '--';
  const secs = n / 1000;
  if (secs < 60) return `${secs.toFixed(2)}s`;
  const m = Math.floor(secs / 60);
  const s = (secs % 60).toFixed(1).padStart(4, '0');
  return `${m}:${s}`;
}

// =========================================================================
// PROCEDURAL FUN COURSE GENERATOR + STORAGE HELPERS
// =========================================================================
function generateRandomFunCourse() {
  const g = makeEmptyGrid();
  const theme = THEME_ORDER[Math.floor(Math.random() * THEME_ORDER.length)];
  const segLimit = COLS - 11; // 117
  fillRectTile(g, 0, 12, 7, 13, T_GROUND);
  setTileSafe(g, 4, 8, T_POWER);
  setTileSafe(g, 5, 8, T_QBLOCK);

  let col = 8;
  let checkpointPlaced = false;
  let secondPowerPlaced = false;
  while (col < segLimit - 2) {
    if (!checkpointPlaced && col >= 58) {
      const cpEnd = Math.min(segLimit, col + 6);
      fillRectTile(g, col, 12, cpEnd, 13, T_GROUND);
      setTileSafe(g, col + 2, 11, T_CHECKPOINT);
      setTileSafe(g, Math.min(cpEnd - 1, col + 4), 8, T_POWER);
      setTileSafe(g, col + 3, 8, T_COIN);
      checkpointPlaced = true;
      col = cpEnd + 2;
      continue;
    }
    const kind = Math.floor(Math.random() * 7);
    const givePow = checkpointPlaced && !secondPowerPlaced && col >= 88;
    if (givePow) secondPowerPlaced = true;

    if (kind === 0) {
      const len = 7 + Math.floor(Math.random() * 4);
      const end = Math.min(segLimit, col + len - 1);
      fillRectTile(g, col, 12, end, 13, T_GROUND);
      const mid = Math.floor((col + end) / 2);
      setTileSafe(g, mid - 1, 8, T_BRICK);
      setTileSafe(g, mid, 8, givePow ? T_POWER : T_QBLOCK);
      setTileSafe(g, mid + 1, 8, T_BRICK);
      setTileSafe(g, mid, 5, T_COIN);
      setTileSafe(g, mid + 1, 11, Math.random() < 0.45 ? T_KOOPA : T_GOOMBA);
      col = end + 2;
    } else if (kind === 1) {
      const end = Math.min(segLimit, col + 9);
      fillRectTile(g, col, 12, Math.min(end, col + 2), 13, T_GROUND);
      setTileSafe(g, col + 1, 11, T_SPRING);
      setTileSafe(g, col + 3, 7, T_COIN);
      setTileSafe(g, col + 4, 6, T_COIN);
      setTileSafe(g, col + 5, 7, T_COIN);
      fillRectTile(g, col + 4, 9, end, 9, T_CLOUD);
      fillRectTile(g, Math.min(end, col + 5), 12, end, 13, T_GROUND);
      setTileSafe(g, Math.min(end - 1, col + 6), 8, givePow ? T_POWER : T_GOOMBA);
      col = end + 2;
    } else if (kind === 2) {
      const end = Math.min(segLimit, col + 8);
      fillRectTile(g, col, 12, end, 13, T_GROUND);
      const p1 = col + 2;
      const p2 = Math.min(end - 1, col + 6);
      setTileSafe(g, p1, 10, T_PIPE);
      setTileSafe(g, p1, 11, T_PIPE);
      setTileSafe(g, p1 + 1, 8, T_COIN);
      setTileSafe(g, p1 + 2, 8, T_COIN);
      if (p2 > p1 + 2) {
        setTileSafe(g, p1 + 2, 11, Math.random() < 0.5 ? T_KOOPA : T_GOOMBA);
        setTileSafe(g, p2, 9, T_PIPE);
        setTileSafe(g, p2, 10, T_PIPE);
        setTileSafe(g, p2, 11, T_PIPE);
      }
      col = end + 2;
    } else if (kind === 3) {
      const end = Math.min(segLimit, col + 8);
      fillRectTile(g, col, 12, end, 12, T_ICE);
      fillRectTile(g, col, 13, end, 13, T_GROUND);
      const mid = Math.floor((col + end) / 2);
      setTileSafe(g, mid, 10, T_FIREBAR);
      fillRectTile(g, col + 1, 7, Math.min(end - 1, col + 6), 7, T_CLOUD);
      setTileSafe(g, mid, 6, T_COIN);
      setTileSafe(g, mid + 1, 6, T_COIN);
      col = end + 2;
    } else if (kind === 4) {
      // Ground-Pound Brick Vault!
      const end = Math.min(segLimit, col + 8);
      fillRectTile(g, col, 12, end, 13, T_GROUND);
      setTileSafe(g, col + 1, 11, T_GROUND);
      setTileSafe(g, col + 1, 10, T_GROUND);
      fillRectTile(g, col + 2, 9, Math.min(end - 1, col + 5), 9, T_BRICK);
      setTileSafe(g, col + 4, 9, givePow ? T_POWER : T_QBLOCK);
      for (let c = col + 2; c <= Math.min(end - 1, col + 5); c++) setTileSafe(g, c, 11, T_COIN);
      col = end + 2;
    } else if (kind === 5) {
      // Koopa Shell Bowling & Up-Throw Alley!
      const end = Math.min(segLimit, col + 10);
      fillRectTile(g, col, 12, end, 13, T_GROUND);
      setTileSafe(g, col + 2, 11, T_KOOPA);
      if (col + 5 < end) setTileSafe(g, col + 5, 11, T_GOOMBA);
      if (col + 7 < end) setTileSafe(g, col + 7, 11, T_GOOMBA);
      const mid = Math.floor((col + end) / 2);
      setTileSafe(g, mid - 1, 7, T_BRICK);
      setTileSafe(g, mid, 7, givePow ? T_POWER : T_QBLOCK);
      setTileSafe(g, mid + 1, 7, T_BRICK);
      setTileSafe(g, mid, 5, T_COIN);
      col = end + 2;
    } else {
      const end = Math.min(segLimit, col + 7);
      fillRectTile(g, col, 11, end, 11, T_CLOUD);
      fillRectTile(g, col + 1, 7, Math.min(segLimit, end - 1), 7, T_CLOUD);
      setTileSafe(g, col + 2, 6, T_COIN);
      setTileSafe(g, col + 3, 6, givePow ? T_POWER : T_QBLOCK);
      setTileSafe(g, col + 4, 10, T_KOOPA);
      col = end + 2;
    }
  }

  // Ensure smooth connection into the Finale Staircase (cols 119..127)
  let lastSolid = 115;
  for (let c = segLimit; c >= 108; c--) {
    if (g[12][c] !== T_EMPTY || g[11][c] !== T_EMPTY) {
      lastSolid = c;
      break;
    }
  }
  if (119 - lastSolid > 3) {
    fillRectTile(g, lastSolid + 2, 11, segLimit, 11, T_CLOUD);
    setTileSafe(g, Math.min(segLimit, lastSolid + 3), 10, T_COIN);
  }

  fillRectTile(g, 119, 12, COLS - 1, 13, T_GROUND);
  setTileSafe(g, 119, 11, T_GROUND);
  fillRectTile(g, 120, 10, 120, 11, T_GROUND);
  fillRectTile(g, 121, 9, 121, 11, T_GROUND);
  setTileSafe(g, REGULAR_GOAL_COL, 11, T_GOAL);
  const nouns = ['Rainbow', 'Velvet', 'Starlight', 'Iloilo', 'Mango', 'Sakura', 'Turbo', 'Crystal', 'Frost'];
  const ends = ['Express', 'Dash', 'Kingdom', 'Hop', 'Gauntlet', 'Run', 'Vault'];
  const title = `${nouns[Math.floor(Math.random() * nouns.length)]} ${ends[Math.floor(Math.random() * ends.length)]}`;
  return { id: 'random', name: title, theme, grid: g, builtin: false };
}

function loadCustomSlots() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 3) {
        return parsed.map((slot, idx) => {
          if (!slot || !Array.isArray(slot.grid) || slot.grid.length !== ROWS) return null;
          return {
            id: `custom_${idx + 1}`,
            name: String(slot.name || `My Course ${idx + 1}`).slice(0, 36),
            theme: resolveThemeKey(slot.theme),
            grid: normalizeGrid(slot.grid),
            builtin: false
          };
        });
      }
    }
  } catch {}
  return [null, null, null];
}

function saveCustomSlots(slots) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  } catch {}
}

function loadWorldsProgress() {
  try {
    const raw = localStorage.getItem(WORLDS_PROGRESS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveWorldsProgress(prog) {
  try {
    localStorage.setItem(WORLDS_PROGRESS_KEY, JSON.stringify(prog));
  } catch {}
}

function loadCachedCourseWorld() {
  try {
    const raw = localStorage.getItem(COURSE_WORLD_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCachedCourseWorld(list) {
  try {
    localStorage.setItem(COURSE_WORLD_CACHE_KEY, JSON.stringify(list.slice(0, 80)));
  } catch {}
}

// =========================================================================
// CLEANUP LIFECYCLE HANDLE
// =========================================================================
let activeMarioCleanup = null;
export function cleanupMarioMakerCoop() {
  gamepad.setMinigameHandler(null);
  if (typeof activeMarioCleanup === 'function') {
    try { activeMarioCleanup(); } catch {}
    activeMarioCleanup = null;
  }
}

// =========================================================================
// MAIN MOUNT: SUPER MARIO MAKER 2 STUDIO + 8 WORLDS + COURSE WORLD!
// =========================================================================
export function mountMarioMakerCoop(container, opts = {}) {
  const {
    charDef = null,
    coop = false,
    p1Name = 'Freder',
    p2Name = 'GraxDRE',
    skillCalibration = null,
    onComplete = null
  } = opts;

  cleanupMarioMakerCoop();

  const partnerLabel = coop ? (p2Name || 'GraxDRE') : (charDef?.name ? charDef.name.split(' ')[0] : (p2Name || 'GraxDRE'));
  const aiProf = getArenaAiProfile(skillCalibration?.mmr || 1000);
  const makerMmrDiff = getUniversalMmrDifficulty(skillCalibration?.mmr || 1000);
  const devProf = getDeviceProfile({ gamepadCount: gamepad.getCount ? gamepad.getCount() : 0 });
  const isTouchInitial =
    devProf.id === 'phone' ||
    devProf.id === 'tablet' ||
    (typeof window !== 'undefined' && ('ontouchstart' in window || (navigator?.maxTouchPoints || 0) > 0));

  // Progress & Course Libraries
  let worldProgress = loadWorldsProgress();
  let customSlots = loadCustomSlots();
  let activeSlotIdx = 0;
  let selectedWorldIdx = 0; // 0..7 in 8-World Map
  let selectedStageIdx = 0; // 0..5 in 8-World Map (Xbox / Keyboard selection)

  // Community Course World State
  let courseWorldList = loadCachedCourseWorld();
  let courseWorldOnline = false;
  let courseWorldLoading = false;
  let courseWorldSort = 'newest'; // 'newest' | 'likes' | 'plays'

  // Active Loaded Course Metadata & Source
  const initialLevel = getMarioWorldLevel(0, 0);
  let courseName = initialLevel.name;
  let courseTheme = resolveThemeKey(initialLevel.theme);
  let editorGrid = cloneGrid(initialLevel.grid);
  let activeBossSpec = initialLevel.boss || null;
  let activeSource = {
    type: 'world', // 'world' | 'editor' | 'course_world'
    worldIdx: 0,
    stageIdx: 0,
    levelId: initialLevel.id,
    course: null,
    startTs: performance.now(),
    liked: false
  };
  let undoStack = [];

  // Authentic Mario Maker 2 Clear-Check State!
  let clearCheckVerifiedHash = '';
  let clearCheckTimeMs = 0;
  let clearCheck = null;
  // clearCheck shape when active:
  // { active: true, stages: [{ idx, label, from: 'start' | {col,row}, total }], stageIdx, totalMs, stageStartTs,
  //   transitionTimer, failTimer, title, author, theme, gridSnapshot, checkpoints, uploading }

  // Hub & Studio Mode State
  let studioTab = 'worlds'; // 'make' | 'worlds' | 'course_world'
  let mode = 'play'; // 'play' | 'edit'
  let openOverlay = 'welcome'; // 'none' | 'welcome' | 'worlds' | 'course_world'
  let selectedTile = T_QBLOCK;
  let editCursorCol = 10;
  let editCursorRow = 8;
  let mouseHoverCol = -1;
  let mouseHoverRow = -1;
  let isPainting = false;
  let paintValue = T_GROUND;
  let paintPtrId = null;
  let panHoldDir = 0;
  let padEditBrushActive = false;
  let padEditEraseActive = false;
  let padEditRequireReleaseA = false;
  let isScrubbingMinimap = false;

  // Play Mode Runtime State
  let playGrid = cloneGrid(editorGrid);
  let bumpMap = new Map();
  let springMap = new Map();
  let enemies = [];
  let items = [];
  let firebars = [];
  let bossProjectiles = [];
  let activeBoss = null;
  let bossSealCol = BOSS_SEAL_COL;
  let bossVictoryAutoTimer = 0;
  let particles = [];
  let callouts = [];
  let shockwaves = [];

  let camX = 0;
  let coins = 0;
  let score = 0;
  let stomps = 0;
  let timeLeft = 300;
  let checkpointX = 76;
  let checkpointY = 10 * TILE;
  let checkpointReached = false;
  let reachedCheckpoints = new Set();
  let coursesClearedCount = 0;
  let paused = false;
  let finished = false;
  let victoryState = null;
  let goalSlide = null;
  let teamDownTimer = 0;
  let coinPitchStreak = 0;
  let coinPitchTimer = 0;
  let animT = 0;
  let lastTs = performance.now();
  let raf = null;
  let p2HumanTs = 0;
  let lastHudSig = '';
  let statusMsg = '';
  let statusTimer = 0;

  // Input State (PC Keyboard + Touch Floating Analog Stick + Xbox + Remote P2)
  const keys = {};
  const touchPlay = { jump: false, spin: false, twirl: false, run: false, pound: false, grab: false };
  const touchStick = { ptrId: null, originX: 0, originY: 0, lx: 0, ly: 0, lastTs: 0 };
  const activeTouchPtrs = new Map();
  const prevPadA = [false, false];
  const prevPadX = [false, false];
  const prevDownHeld = [false, false];
  const prevGrabHold = [false, false];
  const padXDownAt = [0, 0];
  const padXUsedForShell = [false, false];
  const spinQueued = [false, false];
  const twirlQueued = [false, false];
  const poundQueued = [false, false];
  const grabTapQueued = [false, false];
  let remoteP2JumpQueued = false;
  let remoteP2WarpQueued = false;
  let remoteP2SpinQueued = false;
  let remoteP2TwirlQueued = false;
  let remoteP2PoundQueued = false;
  let remoteP2GrabQueued = false;

  // Players P1 & P2 (INDIVIDUAL 3 HEARTS EACH + GROUND-POUND STATE!)
  const makePlayer = (idx, name, isPartner) => ({
    idx,
    name,
    isPartner,
    x: idx === 0 ? 96 : 56,
    y: 10.5 * TILE,
    vx: 0,
    vy: 0,
    w: 24,
    h: 30,
    facing: 1,
    hearts: MAX_PLAYER_HEARTS,
    onGround: false,
    onIce: false,
    coyote: 0,
    jumpBuf: 0,
    spinBuf: 0,
    jumpHeld: false,
    spinHeld: false,
    isSpinJumping: false,
    spinAngle: 0,
    twirlT: 0,
    twirlsLeft: 2,
    twirlCd: 0,
    poundState: 'none', // 'none' | 'hang' | 'dive' | 'land'
    poundT: 0,
    poundAngle: 0,
    poundCooldown: 0,
    poundTrail: [],
    wallSlideDir: 0,
    wallCoyoteT: 0,
    wallCoyoteDir: 0,
    wallJumpLockT: 0,
    wallDustCd: 0,
    crouching: false,
    firebarBounceCd: 0,
    big: false,
    starTimer: 0,
    invuln: 0,
    bubble: false,
    bubbleKo: false,
    bubbleTimer: 0,
    rescueLockT: 0.42,
    squashX: 1,
    squashY: 1,
    runPhase: 0,
    stompCombo: 0,
    heldShell: null,
    heldViaHold: false,
    heldTime: 0,
    grabCooldown: 0,
    grabHoldActive: false,
    aiJumpCd: 0,
    aiDecisionT: 0
  });

  const p1 = makePlayer(0, p1Name, false);
  const p2 = makePlayer(1, partnerLabel, true);
  const players = [p1, p2];

  function getActivePlayers() {
    return clearCheck?.active ? [p1] : players;
  }

  // =========================================================================
  // MARIO-FLAVORED SYNTH AUDIO HELPERS (INCLUDING GROUND-POUND & BOSS!)
  // =========================================================================
  function sfxJump(big = false) {
    audio.playArcadeFoley('jump_boing');
    if (big) audio.playTone(520, 0.08, 'triangle', 0.1, 0.02, 3200);
  }

  function sfxSpinJump() {
    audio.playSweep({ f0: 360, f1: 920, duration: 0.12, type: 'triangle', volume: 0.17, cutoff: 4200 });
    audio.playTone(784, 0.075, 'sine', 0.1, 0.025, 4200);
    audio.playTone(1174.66, 0.09, 'triangle', 0.09, 0.06, 4600);
  }

  function sfxTwirl() {
    audio.playSweep({ f0: 540, f1: 1140, duration: 0.13, type: 'sine', volume: 0.12, cutoff: 4600 });
    audio.playTone(1318.51, 0.09, 'triangle', 0.08, 0.04, 4800);
  }

  function sfxWallJump() {
    audio.playArcadeFoley('jump_boing');
    audio.playSweep({ f0: 420, f1: 980, duration: 0.12, type: 'triangle', volume: 0.15, cutoff: 4400 });
    audio.playTone(880, 0.08, 'sine', 0.1, 0.03, 4600);
  }

  function sfxGroundPoundHang() {
    audio.playSweep({ f0: 640, f1: 260, duration: 0.14, type: 'triangle', volume: 0.18, cutoff: 3800 });
    audio.playTone(880, 0.06, 'sine', 0.1, 0, 4200);
  }

  function sfxGroundPoundLand() {
    audio.playArcadeFoley('squash_slam');
    audio.playSweep({ f0: 195, f1: 48, duration: 0.22, type: 'triangle', volume: 0.28, cutoff: 950 });
    audio.playSweep({ f0: 320, f1: 88, duration: 0.12, type: 'square', volume: 0.09, cutoff: 1200 });
  }

  function sfxBossHit(heavy = false) {
    audio.playArcadeFoley('squash_slam');
    audio.playSweep({
      f0: heavy ? 220 : 320,
      f1: heavy ? 680 : 540,
      duration: heavy ? 0.22 : 0.14,
      type: 'sawtooth',
      volume: heavy ? 0.18 : 0.13,
      cutoff: 2600
    });
    if (heavy) audio.playTone(110, 0.18, 'triangle', 0.22, 0, 800);
  }

  function sfxBossRoar() {
    audio.playSweep({ f0: 180, f1: 72, duration: 0.38, type: 'sawtooth', volume: 0.18, cutoff: 1100 });
    audio.playSweep({ f0: 260, f1: 110, duration: 0.3, type: 'triangle', volume: 0.16, delay: 0.06, cutoff: 1400 });
  }

  function sfxSpinBounce() {
    audio.playSweep({ f0: 600, f1: 1460, duration: 0.13, type: 'square', volume: 0.09, cutoff: 4200 });
    audio.playTone(1567.98, 0.11, 'triangle', 0.11, 0.04, 4800);
  }

  function sfxCoin() {
    coinPitchStreak = coinPitchTimer > 0 ? Math.min(8, coinPitchStreak + 1) : 1;
    coinPitchTimer = 0.85;
    const mult = 1 + (coinPitchStreak - 1) * 0.035;
    audio.playTone(987.77 * mult, 0.07, 'square', 0.09, 0, 3800);
    audio.playTone(1318.51 * mult, 0.22, 'square', 0.1, 0.06, 4400);
  }

  function sfxPowerup() {
    audio.playSuccess();
    [392, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
      audio.playTone(f, 0.12, 'triangle', 0.12, i * 0.045, 4200);
    });
  }

  function sfxBump() {
    audio.playSweep({ f0: 210, f1: 88, duration: 0.085, type: 'triangle', volume: 0.2, cutoff: 1400 });
  }

  function sfxBrickSmash() {
    audio.playArcadeFoley('vase_smash');
  }

  function sfxStomp(combo = 1) {
    audio.playArcadeFoley('squash_slam');
    const base = 360 + Math.min(6, combo) * 75;
    audio.playSweep({ f0: base, f1: base * 1.65, duration: 0.11, type: 'triangle', volume: 0.14, delay: 0.03, cutoff: 4200 });
  }

  function sfxSpring() {
    audio.playArcadeFoley('jump_boing');
    audio.playSweep({ f0: 230, f1: 960, duration: 0.22, type: 'sine', volume: 0.2, cutoff: 4400 });
  }

  function sfxBubblePop() {
    audio.playSweep({ f0: 420, f1: 1020, duration: 0.09, type: 'sine', volume: 0.17, cutoff: 4600 });
  }

  function sfxHurt() {
    audio.playWarning();
    audio.playSweep({ f0: 360, f1: 110, duration: 0.24, type: 'sawtooth', volume: 0.14, cutoff: 1200 });
  }

  function sfxShellGrab() {
    audio.playSweep({ f0: 320, f1: 760, duration: 0.085, type: 'triangle', volume: 0.16, cutoff: 4000 });
    audio.playTone(880, 0.06, 'sine', 0.1, 0.03, 4400);
  }

  function sfxShellThrow(upThrow = false) {
    audio.playSweep({
      f0: upThrow ? 380 : 280,
      f1: upThrow ? 1180 : 720,
      duration: upThrow ? 0.15 : 0.11,
      type: 'triangle',
      volume: 0.18,
      cutoff: 4400
    });
    audio.playArcadeFoley('move');
  }

  function sfxPaint(erasing = false) {
    if (erasing) {
      audio.playSweep({ f0: 420, f1: 220, duration: 0.045, type: 'triangle', volume: 0.08, cutoff: 2200 });
    } else {
      audio.playArcadeFoley('move');
    }
  }

  // =========================================================================
  // PARTICLES, FLOATING CALLOUTS & STATUS BANNER
  // =========================================================================
  function showStatus(msg, secs = 2.6) {
    statusMsg = msg;
    statusTimer = secs;
  }

  function addCallout(text, x, y, col = '#fef08a', size = 15) {
    callouts.push({ text, x, y, col, size, life: 1.2 });
  }

  function spawnParticles(x, y, col, count = 10, kind = 'spark') {
    if (particles.length > 160) particles.splice(0, count);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = kind === 'brick' ? 95 + Math.random() * 195 : kind === 'dust' ? 20 + Math.random() * 48 : 55 + Math.random() * 175;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (kind === 'brick' ? 195 : kind === 'dust' ? 28 : 75),
        col,
        size: kind === 'brick' ? 6 + Math.random() * 4 : kind === 'dust' ? 4.5 + Math.random() * 3.5 : 3.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        kind,
        life: kind === 'brick' ? 0.95 : kind === 'dust' ? 0.54 : 0.78
      });
    }
  }

  function spawnShockwave(x, y, col = '#fef08a', maxR = 46) {
    shockwaves.push({ x, y, col, r: 8, maxR, life: 1 });
  }

  function spawnFireworkBurst(x, y) {
    const cols = ['#fde047', '#ff7eb6', '#38bdf8', '#4ade80', '#c084fc'];
    const c = cols[Math.floor(Math.random() * cols.length)];
    spawnParticles(x, y, c, 18, 'spark');
    spawnShockwave(x, y, c, 64);
    audio.playArcadeFoley('jewel_match', 3);
  }

  // =========================================================================
  // CLEAR-CHECK DIRTY TRACKER + EDITOR UNDO / QUICK-START / SAVE HELPERS
  // =========================================================================
  function isClearCheckVerifiedNow() {
    return Boolean(clearCheckVerifiedHash && clearCheckVerifiedHash === computeGridHash(editorGrid, courseTheme));
  }

  function invalidateClearCheck() {
    clearCheckVerifiedHash = '';
  }

  function pushUndoSnapshot() {
    undoStack.push({ grid: cloneGrid(editorGrid), theme: courseTheme, name: courseName });
    if (undoStack.length > 25) undoStack.shift();
    syncToolbarUi();
  }

  function performUndo() {
    if (!undoStack.length) {
      showStatus('Nothing to Undo yet!', 1.5);
      audio.playWarning();
      return;
    }
    const prev = undoStack.pop();
    editorGrid = prev.grid;
    courseTheme = resolveThemeKey(prev.theme);
    courseName = prev.name;
    invalidateClearCheck();
    audio.playClick();
    showStatus(`↩️ Undid last edit (${undoStack.length} left)`, 1.8);
    syncToolbarUi();
  }

  function applyEditorQuickStart(kind) {
    pushUndoSnapshot();
    activeBossSpec = null;
    activeSource = { type: 'editor', worldIdx: -1, stageIdx: -1, levelId: null, course: null, startTs: performance.now(), liked: false };
    if (kind === 'blank') {
      editorGrid = makeBlankCanvasGrid();
      courseName = `My Blank Course`;
      showStatus('📄 Fresh Blank Canvas! Start & Flagpole ready — paint away!', 2.4);
    } else if (kind === 'floor') {
      editorGrid = makeStarterFloorGrid();
      courseName = `My Mario Stage`;
      showStatus('🧱 Starter Floor ready with Checkpoint & Flagpole!', 2.4);
    } else if (kind === 'clear') {
      editorGrid = makeBlankCanvasGrid();
      showStatus('🧹 Cleared canvas (Start + Goal Flagpole kept safe!)', 2.2);
    } else if (kind === 'random') {
      const rnd = generateRandomFunCourse();
      editorGrid = rnd.grid;
      courseTheme = resolveThemeKey(rnd.theme);
      courseName = rnd.name;
      showStatus(`🎲 Generated "${courseName}"! Test Play or tweak it!`, 2.6);
    }
    invalidateClearCheck();
    camX = 0;
    audio.playSpark();
    if (mode === 'play') resetPlayFromEditor({ keepCheckpoint: false });
    syncToolbarUi();
  }

  function loadWorldStage(worldIdx, stageIdx, { startPlay = true } = {}) {
    const lvl = getMarioWorldLevel(worldIdx, stageIdx);
    selectedWorldIdx = lvl.worldIdx;
    courseName = lvl.name;
    courseTheme = resolveThemeKey(lvl.theme);
    editorGrid = cloneGrid(lvl.grid);
    activeBossSpec = lvl.isBoss && lvl.boss ? { ...lvl.boss } : null;
    activeSource = {
      type: 'world',
      worldIdx: lvl.worldIdx,
      stageIdx: lvl.stageIdx,
      levelId: lvl.id,
      course: null,
      startTs: performance.now(),
      liked: false
    };
    undoStack = [];
    clearCheck = null;
    invalidateClearCheck();
    camX = 0;
    studioTab = 'worlds';
    openOverlay = 'none';
    if (startPlay) {
      mode = 'play';
      resetPlayFromEditor({ keepCheckpoint: false });
      audio.playSuccess();
      showStatus(
        lvl.isBoss
          ? `👑 BOSS STAGE ${lvl.code}: ${lvl.boss.name}! Ground-Pound (⬇ in air) for 2× DMG!`
          : `🌍 ${lvl.name}! Ground-Pound (⬇ in air) smashes Bricks & Enemies!`,
        3.2
      );
    }
    syncToolbarUi();
  }

  function loadCustomSlot(slotIdx, enterEdit = true) {
    const idx = clamp(slotIdx, 0, 2);
    activeSlotIdx = idx;
    const found = customSlots[idx];
    activeBossSpec = null;
    activeSource = { type: 'editor', worldIdx: -1, stageIdx: -1, levelId: `custom_${idx + 1}`, course: null, startTs: performance.now(), liked: false };
    clearCheck = null;
    if (found) {
      courseName = found.name;
      courseTheme = resolveThemeKey(found.theme);
      editorGrid = cloneGrid(found.grid);
      showStatus(`📂 Loaded Slot ${idx + 1}: ${courseName}`, 2.2);
    } else {
      courseName = `Custom Course ${idx + 1}`;
      courseTheme = 'overworld';
      editorGrid = makeStarterFloorGrid();
      showStatus(`✨ Started fresh Starter Floor in Slot ${idx + 1}!`, 2.2);
    }
    undoStack = [];
    invalidateClearCheck();
    camX = 0;
    if (enterEdit) {
      studioTab = 'make';
      openOverlay = 'none';
      mode = 'edit';
      hideVictoryOverlay();
    } else {
      resetPlayFromEditor({ keepCheckpoint: false });
    }
    audio.playClick();
    syncToolbarUi();
  }

  function saveCurrentToSlot(slotIdx = activeSlotIdx) {
    const idx = clamp(slotIdx, 0, 2);
    activeSlotIdx = idx;
    const typedTitle = (titleInputEl?.value || courseName || `Custom Course ${idx + 1}`).trim().slice(0, 36);
    courseName = typedTitle || `Custom Course ${idx + 1}`;
    const saved = {
      id: `custom_${idx + 1}`,
      name: courseName,
      theme: courseTheme,
      grid: cloneGrid(editorGrid),
      builtin: false
    };
    customSlots[idx] = saved;
    saveCustomSlots(customSlots);
    audio.playSuccess();
    showStatus(`💾 Saved "${courseName}" to Custom Slot ${idx + 1}!`, 2.4);
    syncToolbarUi();
  }

  // =========================================================================
  // COMMUNITY COURSE WORLD API CLIENT (WITH LOCAL FALLBACK CACHE!)
  // =========================================================================
  function mergeCourseWorldItem(course) {
    if (!course || !course.id) return;
    const idx = courseWorldList.findIndex((c) => c.id === course.id);
    if (idx >= 0) courseWorldList[idx] = { ...courseWorldList[idx], ...course };
    else courseWorldList.unshift(course);
    saveCachedCourseWorld(courseWorldList);
  }

  async function fetchCourseWorldCourses(silent = false) {
    courseWorldLoading = true;
    renderCourseWorldPanel();
    try {
      const resp = await fetch('/api/mario-maker/courses', { cache: 'no-store' });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && Array.isArray(data.courses)) {
          courseWorldOnline = true;
          // Preserve any offline-only local uploads while prioritizing live server courses
          const serverIds = new Set(data.courses.map((c) => c.id));
          const localOnly = courseWorldList.filter((c) => c.localOnly && !serverIds.has(c.id));
          courseWorldList = [...data.courses, ...localOnly];
          saveCachedCourseWorld(courseWorldList);
        }
      } else {
        courseWorldOnline = false;
      }
    } catch {
      courseWorldOnline = false;
      if (!silent) showStatus('💾 Course World offline — showing local saved courses!', 2.2);
    } finally {
      courseWorldLoading = false;
      renderCourseWorldPanel();
    }
  }

  async function reportCoursePlay(courseId) {
    if (!courseId) return;
    const local = courseWorldList.find((c) => c.id === courseId);
    if (local) {
      local.plays = (Number(local.plays) || 0) + 1;
      saveCachedCourseWorld(courseWorldList);
    }
    try {
      const resp = await fetch('/api/mario-maker/courses/play', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.ok && data.course) mergeCourseWorldItem(data.course);
      }
    } catch {}
  }

  async function reportCourseClear(courseId, timeMs, liked = false) {
    if (!courseId) return null;
    const local = courseWorldList.find((c) => c.id === courseId);
    if (local) {
      if (!liked) {
        local.clears = (Number(local.clears) || 0) + 1;
        if (!local.wrTimeMs || timeMs < local.wrTimeMs) {
          local.wrTimeMs = timeMs;
          local.wrHolder = p1Name;
        }
      } else {
        local.likes = (Number(local.likes) || 0) + 1;
      }
      saveCachedCourseWorld(courseWorldList);
    }
    try {
      const resp = await fetch('/api/mario-maker/courses/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          playerName: p1Name,
          timeMs: Math.max(500, Math.round(timeMs)),
          liked: Boolean(liked)
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.ok && data.course) {
          mergeCourseWorldItem(data.course);
          return data.course;
        }
      }
    } catch {}
    return local || null;
  }

  async function uploadVerifiedCourseToServer(payload) {
    const body = {
      title: String(payload.title || courseName || 'Untitled Course').slice(0, 42),
      author: String(payload.author || p1Name || 'Maker').slice(0, 28),
      theme: resolveThemeKey(payload.theme || courseTheme),
      grid: normalizeGrid(payload.grid),
      checkpoints: Number(payload.checkpoints) || 0,
      clearTimeMs: Math.max(1000, Math.round(Number(payload.clearTimeMs) || 5000)),
      clearChecksPassed: true
    };
    let uploadedCourse = null;
    let onlineOk = false;
    try {
      const resp = await fetch('/api/mario-maker/courses/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.ok && data.course) {
          uploadedCourse = data.course;
          onlineOk = true;
          courseWorldOnline = true;
        }
      }
    } catch {}

    if (!uploadedCourse) {
      uploadedCourse = {
        id: `local_${Date.now().toString(36)}`,
        ...body,
        plays: 0,
        clears: 0,
        wrTimeMs: body.clearTimeMs,
        wrHolder: body.author,
        likes: 0,
        createdAt: new Date().toISOString(),
        localOnly: true
      };
    }
    mergeCourseWorldItem(uploadedCourse);
    audio.playArcadeFoley('victory_fanfare');
    burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.32, 36);
    screenAuraFlash('gold');
    showStatus(
      onlineOk
        ? `☁️ UPLOADED "${uploadedCourse.title}" to Course World! (${formatMsShort(body.clearTimeMs)})`
        : `💾 CLEAR-CHECKED & SAVED "${uploadedCourse.title}" to Local Course World!`,
      4.0
    );
    clearCheck = null;
    studioTab = 'course_world';
    openOverlay = 'course_world';
    mode = 'play';
    syncToolbarUi();
    fetchCourseWorldCourses(true);
  }

  function playCourseWorldCourse(course) {
    if (!course || !Array.isArray(course.grid)) return;
    courseName = String(course.title || 'Community Course');
    courseTheme = resolveThemeKey(course.theme);
    editorGrid = normalizeGrid(course.grid);
    activeBossSpec = null;
    activeSource = {
      type: 'course_world',
      worldIdx: -1,
      stageIdx: -1,
      levelId: course.id,
      course: { ...course },
      startTs: performance.now(),
      liked: false
    };
    clearCheck = null;
    undoStack = [];
    studioTab = 'course_world';
    openOverlay = 'none';
    mode = 'play';
    resetPlayFromEditor({ keepCheckpoint: false });
    reportCoursePlay(course.id);
    audio.playSuccess();
    showStatus(`🌐 Playing "${courseName}" by ${course.author || 'Maker'}!`, 2.8);
    syncToolbarUi();
  }

  function remixCourseWorldCourse(course) {
    if (!course || !Array.isArray(course.grid)) return;
    courseName = `${String(course.title || 'Course').slice(0, 28)} Remix`;
    courseTheme = resolveThemeKey(course.theme);
    editorGrid = normalizeGrid(course.grid);
    activeBossSpec = null;
    activeSource = { type: 'editor', worldIdx: -1, stageIdx: -1, levelId: null, course: null, startTs: performance.now(), liked: false };
    clearCheck = null;
    invalidateClearCheck();
    undoStack = [];
    camX = 0;
    studioTab = 'make';
    openOverlay = 'none';
    mode = 'edit';
    hideVictoryOverlay();
    audio.playSpark();
    showStatus(`✏️ Loaded "${course.title}" as Remix! Edit & Clear-Check to upload!`, 3.0);
    syncToolbarUi();
  }

  // =========================================================================
  // AUTHENTIC MARIO MAKER 2 CLEAR-CHECK GAUNTLET (START + EVERY CHECKPOINT!)
  // =========================================================================
  function startClearCheckUpload() {
    if (!hasGoalTile(editorGrid)) {
      selectedTile = T_GOAL;
      audio.playWarning();
      showStatus('🏁 Place at least 1 Goal Flagpole before uploading!', 3.0);
      syncToolbarUi();
      return;
    }

    const title = String(titleInputEl?.value || courseName || 'My Mario Course').trim().slice(0, 42) || 'My Mario Course';
    courseName = title;
    const cps = getEditorCheckpoints(editorGrid);

    // If ALREADY clear-checked with zero edits since, upload straight away!
    if (isClearCheckVerifiedNow()) {
      uploadVerifiedCourseToServer({
        title,
        author: p1Name,
        theme: courseTheme,
        grid: editorGrid,
        checkpoints: cps.length,
        clearTimeMs: clearCheckTimeMs || 8000
      });
      return;
    }

    const stages = [
      { idx: 0, label: 'START', from: 'start', total: 1 + cps.length },
      ...cps.map((cp, i) => ({ idx: i + 1, label: `CHECKPOINT ${i + 1}`, from: cp, total: 1 + cps.length }))
    ];

    clearCheck = {
      active: true,
      stages,
      stageIdx: 0,
      totalMs: 0,
      stageStartTs: performance.now(),
      transitionTimer: 0,
      failTimer: 0,
      title,
      author: p1Name,
      theme: courseTheme,
      gridSnapshot: cloneGrid(editorGrid),
      checkpoints: cps.length,
      uploading: false
    };

    activeBossSpec = null;
    activeSource = { type: 'editor', worldIdx: -1, stageIdx: -1, levelId: null, course: null, startTs: performance.now(), liked: false };
    openOverlay = 'none';
    mode = 'play';
    launchClearCheckStage(0);
    audio.playSpark();
    syncToolbarUi();
  }

  function launchClearCheckStage(stageIdx) {
    if (!clearCheck) return;
    clearCheck.stageIdx = stageIdx;
    clearCheck.transitionTimer = 0;
    clearCheck.failTimer = 0;
    const st = clearCheck.stages[stageIdx];
    const forcedSpawn = st.from === 'start' ? null : { x: st.from.col * TILE + TILE * 0.5, y: st.from.row * TILE + 6 };
    resetPlayFromEditor({ keepCheckpoint: false, forcedSpawn });
    if (st.from !== 'start') {
      reachedCheckpoints.add(`${st.from.row},${st.from.col}`);
    }
    clearCheck.stageStartTs = performance.now();
    showStatus(`🏁 CLEAR CHECK ${stageIdx + 1}/${st.total}: Beat from ${st.label} without dying!`, 3.4);
    syncToolbarUi();
  }

  function handleClearCheckDeath(reason = 'KO') {
    if (!clearCheck || !clearCheck.active || clearCheck.failTimer > 0 || clearCheck.transitionTimer > 0) return;
    clearCheck.failTimer = 1.15;
    audio.playArcadeFoley('defeat_sting');
    const st = clearCheck.stages[clearCheck.stageIdx];
    showStatus(`💥 Clear-Check Failed (${reason}) from ${st.label}! Retrying…`, 2.0);
    syncToolbarUi();
  }

  function cancelClearCheckToEditor() {
    clearCheck = null;
    mode = 'edit';
    studioTab = 'make';
    openOverlay = 'none';
    goalSlide = null;
    victoryState = null;
    hideVictoryOverlay();
    audio.playClick();
    showStatus('🛠️ Returned to Editor — tweak your course & retry Clear-Check!', 2.5);
    syncToolbarUi();
  }

  // =========================================================================
  // BOSS SPAWNER & 8-BOSS AI ENGINE (STAGE X-6!)
  // =========================================================================
  function spawnBossFromSpec(spec) {
    if (!spec) return null;
    const floorY = 12 * TILE;
    const startY = spec.id === 'baron_lakitu' ? 4.4 * TILE : spec.id === 'king_boo' ? 6.5 * TILE : floorY - 34;
    const scaledBossHp = Math.max(4, Math.round((spec.hp || 6) * makerMmrDiff.enemyHpMult));
    return {
      ...spec,
      maxHp: scaledBossHp,
      hp: scaledBossHp,
      x: (BOSS_SEAL_COL - 9) * TILE,
      y: startY,
      vx: 0,
      vy: 0,
      w: spec.id === 'shadow_bowser' ? 72 : spec.id === 'pharaoh_pokey' ? 54 : 62,
      h: spec.id === 'pharaoh_pokey' ? 78 : spec.id === 'shadow_bowser' ? 74 : 62,
      facing: -1,
      awake: false,
      defeated: false,
      defeatTimer: 0,
      invuln: 0,
      flashT: 0,
      state: 'patrol',
      stateT: 1.1,
      phase: 1,
      armored: spec.id === 'buzzy_titan',
      armorCrackedT: 0,
      alpha: 1,
      tpTargetX: (BOSS_ARENA_START_COL + 8) * TILE,
      tpTargetY: 6.5 * TILE,
      squashX: 1,
      squashY: 1,
      arenaMinX: (BOSS_ARENA_START_COL + 2) * TILE,
      arenaMaxX: (BOSS_SEAL_COL - 1.5) * TILE,
      floorY
    };
  }

  function damageBoss(boss, dmg, attacker, viaGroundPound = false) {
    if (!boss || boss.defeated || boss.invuln > 0) return;

    // Buzzy Shell Titan special: Armored shell cracked by Ground-Pound (or hits cleanly when dizzy/cracked!)
    if (boss.id === 'buzzy_titan' && boss.armored && boss.armorCrackedT <= 0 && boss.state !== 'dizzy') {
      if (viaGroundPound) {
        boss.armorCrackedT = 5.5;
        boss.state = 'dizzy';
        boss.stateT = 2.6;
        boss.vx = 0;
        addCallout('💎 SHELL CRACKED! 2× DMG!', boss.x, boss.y - 54, '#7dd3fc', 18);
      } else {
        // Safe bounce-off + clear visual tip!
        attacker.vy = -440;
        attacker.twirlsLeft = 2;
        sfxBump();
        spawnShockwave(boss.x, boss.y - 26, '#7dd3fc', 42);
        addCallout('🛡️ ARMORED! GROUND-POUND (⬇)!', boss.x, boss.y - 52, '#bae6fd', 15);
        return;
      }
    }

    boss.hp = Math.max(0, boss.hp - dmg);
    boss.invuln = 0.72;
    boss.flashT = 0.45;
    boss.squashX = 1.38;
    boss.squashY = 0.62;
    score += viaGroundPound ? 500 : 250;
    stomps += 1;
    sfxBossHit(viaGroundPound);
    screenPunch();
    gamepad.rumble?.(viaGroundPound ? 'heavy' : 'light');

    spawnShockwave(boss.x, boss.y - 10, viaGroundPound ? '#fde047' : '#ff7eb6', viaGroundPound ? 78 : 54);
    spawnParticles(boss.x, boss.y - 14, viaGroundPound ? '#fde047' : boss.accent || '#fde047', viaGroundPound ? 20 : 12, 'spark');
    addCallout(
      viaGroundPound ? `💥 GROUND POUND -${dmg} HP!` : `👟 STOMP -${dmg} HP!`,
      boss.x,
      boss.y - 46,
      viaGroundPound ? '#fde047' : '#fbcfe8',
      viaGroundPound ? 18 : 15
    );

    // Phase 2 Rage trigger at <= 50% HP!
    if (boss.hp > 0 && boss.phase === 1 && boss.hp <= Math.ceil(boss.maxHp * 0.5)) {
      boss.phase = 2;
      sfxBossRoar();
      screenAuraFlash('crimson');
      spawnShockwave(boss.x, boss.y, '#ef4444', 96);
      addCallout(`🔥 ${boss.name.toUpperCase()} ENRAGED!`, boss.x, boss.y - 72, '#fb923c', 17);
    }

    if (boss.hp <= 0) {
      boss.defeated = true;
      boss.defeatTimer = 0;
      bossProjectiles = [];
      enemies = enemies.filter((e) => e.x < BOSS_ARENA_START_COL * TILE);
      score += 2000;
      bossVictoryAutoTimer = 3.6;
      sfxBossRoar();
      audio.playArcadeFoley('victory_fanfare');
      screenAuraFlash('gold');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 36);
      spawnFireworkBurst(boss.x, boss.y - 20);
      spawnFireworkBurst(bossSealCol * TILE, 10 * TILE);
      addCallout(`👑 ${boss.name} DEFEATED! +2000!`, boss.x, boss.y - 54, '#fde047', 20);
      addCallout('🏁 FLAGPOLE UNLOCKED ▶', (bossSealCol + 1.5) * TILE, 8.5 * TILE, '#9cf5d2', 17);
      showStatus(`👑 ${boss.name} VANQUISHED! Grab the unlocked Goal Flagpole ▶!`, 3.6);
    }
  }

  function stepBossAndProjectiles(dt) {
    // Update Boss Projectiles
    for (let i = bossProjectiles.length - 1; i >= 0; i--) {
      const pr = bossProjectiles[i];
      pr.life -= dt;
      if (pr.gravity) pr.vy += pr.gravity * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      if (pr.kind === 'wave') {
        pr.y = 12 * TILE - pr.r;
      }
      if (pr.life <= 0 || pr.x < (BOSS_ARENA_START_COL - 2) * TILE || pr.x > (BOSS_SEAL_COL + 2) * TILE || pr.y > H + 40) {
        bossProjectiles.splice(i, 1);
        continue;
      }
      for (const p of getActivePlayers()) {
        if (p.bubble || p.invuln > 0) continue;
        if (Math.hypot(p.x - pr.x, p.y - pr.y) < pr.r + 12) {
          if (p.starTimer > 0) {
            spawnParticles(pr.x, pr.y, '#fde047', 8, 'spark');
            bossProjectiles.splice(i, 1);
          } else {
            hurtPlayer(p);
            bossProjectiles.splice(i, 1);
          }
          break;
        }
      }
    }

    if (!activeBoss) return;
    const b = activeBoss;
    b.squashX += (1 - b.squashX) * Math.min(1, dt * 10);
    b.squashY += (1 - b.squashY) * Math.min(1, dt * 10);
    b.invuln = Math.max(0, b.invuln - dt);
    b.flashT = Math.max(0, b.flashT - dt);
    if (b.armorCrackedT > 0) b.armorCrackedT = Math.max(0, b.armorCrackedT - dt);

    if (b.defeated) {
      b.defeatTimer += dt;
      if (b.defeatTimer < 1.2 && Math.random() < dt * 8) {
        spawnFireworkBurst(b.x + (Math.random() - 0.5) * 70, b.y + (Math.random() - 0.5) * 60);
      }
      if (bossVictoryAutoTimer > 0 && !goalSlide && !victoryState) {
        bossVictoryAutoTimer -= dt;
        if (bossVictoryAutoTimer <= 0) {
          // Auto-trigger flagpole celebration if players are celebrating in arena!
          triggerFlagpoleClear(p1, BOSS_GOAL_COL, 11);
        }
      }
      return;
    }

    // Wake up Boss as soon as any player enters the Arena!
    const alivePs = getActivePlayers().filter((p) => !p.bubble);
    const targetP = alivePs.length
      ? alivePs.reduce((best, cur) => (Math.abs(cur.x - b.x) < Math.abs(best.x - b.x) ? cur : best), alivePs[0])
      : p1;

    if (!b.awake) {
      if (getActivePlayers().some((p) => p.x > (BOSS_ARENA_START_COL + 1.2) * TILE)) {
        b.awake = true;
        b.stateT = 0.8;
        sfxBossRoar();
        screenPunch();
        addCallout(`👑 ${b.name}!`, b.x, b.y - 62, '#fde047', 20);
        showStatus(`👑 ${b.name}: ${b.hint}`, 4.0);
      }
      return;
    }

    const pace = b.phase === 2 ? 1.28 : 1.0;
    const dxToP = targetP.x - b.x;
    if (b.state !== 'attack' && Math.abs(dxToP) > 10) {
      b.facing = dxToP >= 0 ? 1 : -1;
    }
    b.stateT -= dt * pace;

    // Flying bosses vs Grounded bosses!
    const isFlyer = b.id === 'baron_lakitu' || b.id === 'king_boo';

    if (b.id === 'goomba_king') {
      // Hops high, slams shockwaves & summons mini-goombas!
      if (b.state === 'patrol') {
        b.vx = b.facing * 88 * pace;
        if (b.stateT <= 0) {
          b.state = 'telegraph';
          b.stateT = 0.48;
          b.vx = 0;
          b.squashX = 1.28;
          b.squashY = 0.74;
        }
      } else if (b.state === 'telegraph') {
        if (b.stateT <= 0) {
          b.state = 'attack';
          b.vy = -640;
          b.vx = b.facing * (185 * pace);
          b.stateT = 1.4;
          sfxJump(true);
        }
      } else if (b.state === 'attack') {
        if (b.y + b.h * 0.5 >= b.floorY - 1 && b.vy >= 0) {
          screenPunch();
          sfxGroundPoundLand();
          spawnShockwave(b.x, b.floorY, '#fde047', 86);
          // Summon mini-Goomba (cap 3 in arena)
          const arenaMinis = enemies.filter((e) => e.x > BOSS_ARENA_START_COL * TILE && e.state !== 'dead').length;
          if (arenaMinis < 3) {
            enemies.push({
              kind: 'goomba',
              x: clamp(b.x + b.facing * 36, b.arenaMinX + 20, b.arenaMaxX - 20),
              y: b.floorY - 16,
              vx: b.facing * 92,
              vy: -220,
              w: 28,
              h: 28,
              state: 'walk',
              squishT: 0,
              stepPhase: 0
            });
          }
          b.state = 'patrol';
          b.stateT = 1.55;
        }
      }
    } else if (b.id === 'pharaoh_pokey') {
      // Lunges forward & throws arcing sand fireballs!
      if (b.state === 'patrol') {
        b.vx = b.facing * 100 * pace;
        if (b.stateT <= 0) {
          b.state = 'telegraph';
          b.stateT = 0.5;
          b.vx = 0;
          b.squashX = 1.25;
          b.squashY = 0.8;
        }
      } else if (b.state === 'telegraph') {
        if (b.stateT <= 0) {
          b.state = 'attack';
          b.vx = b.facing * 245 * pace;
          b.stateT = 0.75;
          // Throw 2-3 sand fireballs
          const count = b.phase === 2 ? 3 : 2;
          for (let k = 0; k < count; k++) {
            bossProjectiles.push({
              x: b.x + b.facing * 24,
              y: b.y - 22,
              vx: b.facing * (190 + k * 75),
              vy: -(240 + k * 55),
              r: 10,
              col: '#f59e0b',
              glow: '#fef08a',
              kind: 'orb',
              gravity: 540,
              life: 3.4
            });
          }
          sfxBump();
        }
      } else if (b.state === 'attack') {
        if (b.stateT <= 0) {
          b.vx *= 0.2;
          b.state = 'patrol';
          b.stateT = 1.5;
        }
      }
    } else if (b.id === 'buzzy_titan') {
      // Armored Shell Dash -> Bonks wall & Flips Dizzy! Ground-Pound cracks shell anytime!
      if (b.state === 'dizzy') {
        b.vx *= 0.88;
        if (b.stateT <= 0) {
          b.state = 'patrol';
          b.stateT = 1.2;
        }
      } else if (b.state === 'patrol') {
        b.vx = b.facing * 95 * pace;
        if (b.stateT <= 0) {
          b.state = 'telegraph';
          b.stateT = 0.52;
          b.vx = 0;
          b.squashX = 1.3;
          b.squashY = 0.72;
        }
      } else if (b.state === 'telegraph') {
        if (b.stateT <= 0) {
          b.state = 'attack';
          b.vx = b.facing * (355 * pace);
          b.stateT = 2.0;
          sfxSpinJump();
        }
      } else if (b.state === 'attack') {
        if (b.x <= b.arenaMinX + 4 || b.x >= b.arenaMaxX - 4 || b.stateT <= 0) {
          screenPunch();
          sfxBump();
          spawnShockwave(b.x, b.y, '#7dd3fc', 64);
          b.vx = -b.facing * 60;
          b.vy = -210;
          b.state = 'dizzy';
          b.stateT = 2.2;
        }
      }
    } else if (b.id === 'baron_lakitu') {
      // Swoops overhead dropping spiky orbs, then dips low for players to stomp/pound!
      if (b.state === 'patrol') {
        const hoverY = 4.2 * TILE + Math.sin(animT * 3.2) * 20;
        b.vx += ((dxToP >= 0 ? 1 : -1) * 190 * pace - b.vx) * Math.min(1, dt * 3.5);
        b.y += (hoverY - b.y) * Math.min(1, dt * 4);
        if (b.stateT <= 0) {
          // Drop spiky orb!
          bossProjectiles.push({
            x: b.x,
            y: b.y + 24,
            vx: (Math.random() - 0.5) * 90,
            vy: 60,
            r: 11,
            col: '#ec4899',
            glow: '#fde047',
            kind: 'spiky',
            gravity: 480,
            life: 2.8
          });
          sfxBump();
          b.state = 'attack'; // Low swoop pass!
          b.stateT = 2.2;
        }
      } else if (b.state === 'attack') {
        const lowY = 8.9 * TILE + Math.sin(animT * 6) * 10;
        b.y += (lowY - b.y) * Math.min(1, dt * 4.5);
        b.vx += ((dxToP >= 0 ? 1 : -1) * 155 - b.vx) * Math.min(1, dt * 2.5);
        if (b.stateT <= 0) {
          b.state = 'patrol';
          b.stateT = 1.6;
        }
      }
    } else if (b.id === 'piranha_empress') {
      // Lunges forward & spits arcing flame volleys!
      if (b.state === 'patrol') {
        b.vx = b.facing * 80 * pace;
        if (b.stateT <= 0) {
          b.state = 'telegraph';
          b.stateT = 0.48;
          b.vx = 0;
          b.squashX = 0.82;
          b.squashY = 1.25;
        }
      } else if (b.state === 'telegraph') {
        if (b.stateT <= 0) {
          b.state = 'attack';
          b.vy = -460;
          b.vx = b.facing * 165 * pace;
          b.stateT = 1.1;
          const cnt = b.phase === 2 ? 4 : 3;
          for (let k = 0; k < cnt; k++) {
            bossProjectiles.push({
              x: b.x + b.facing * 20,
              y: b.y - 24,
              vx: b.facing * (145 + k * 65),
              vy: -(270 + k * 45),
              r: 10,
              col: '#ef4444',
              glow: '#fde047',
              kind: 'orb',
              gravity: 520,
              life: 3.2
            });
          }
          sfxBossRoar();
        }
      } else if (b.state === 'attack') {
        if (b.stateT <= 0 && b.y + b.h * 0.5 >= b.floorY - 2) {
          b.vx = 0;
          b.state = 'patrol';
          b.stateT = 1.65;
        }
      }
    } else if (b.id === 'cryo_koopa') {
      // Ice-sliding shell charges + leaping twin frost shockwaves!
      if (b.state === 'patrol') {
        b.vx = b.facing * 125 * pace;
        if (b.stateT <= 0) {
          b.state = 'telegraph';
          b.stateT = 0.46;
          b.vx = 0;
          b.squashX = 1.28;
          b.squashY = 0.74;
        }
      } else if (b.state === 'telegraph') {
        if (b.stateT <= 0) {
          const doLeap = Math.random() < 0.5;
          b.state = doLeap ? 'attack' : 'charge';
          if (doLeap) {
            b.vy = -600;
            b.vx = b.facing * 145;
            b.stateT = 1.4;
            sfxJump(true);
          } else {
            b.vx = b.facing * 350 * pace;
            b.stateT = 1.2;
            sfxSpinJump();
          }
        }
      } else if (b.state === 'charge') {
        if (b.x <= b.arenaMinX + 4 || b.x >= b.arenaMaxX - 4 || b.stateT <= 0) {
          b.vx *= -0.2;
          b.state = 'patrol';
          b.stateT = 1.4;
        }
      } else if (b.state === 'attack') {
        if (b.y + b.h * 0.5 >= b.floorY - 1 && b.vy >= 0) {
          screenPunch();
          sfxGroundPoundLand();
          spawnShockwave(b.x, b.floorY, '#67e8f9', 88);
          // Twin ground-hugging frost shockwaves!
          [-1, 1].forEach((dir) => {
            bossProjectiles.push({
              x: b.x + dir * 24,
              y: b.floorY - 12,
              vx: dir * (250 * pace),
              vy: 0,
              r: 13,
              col: '#38bdf8',
              glow: '#e0f2fe',
              kind: 'wave',
              gravity: 0,
              life: 2.4
            });
          });
          b.state = 'patrol';
          b.stateT = 1.6;
        }
      }
    } else if (b.id === 'king_boo') {
      // Teleports + throws expanding purple fire rings + glides low!
      if (b.state === 'patrol') {
        b.alpha = 1;
        const swoopY = 8.4 * TILE + Math.sin(animT * 3.5) * 28;
        b.y += (swoopY - b.y) * Math.min(1, dt * 3.5);
        b.vx += (b.facing * 125 * pace - b.vx) * Math.min(1, dt * 2.5);
        if (b.stateT <= 0) {
          b.state = 'teleport';
          b.stateT = 0.75;
          b.vx = 0;
          const arenaMidX = (b.arenaMinX + b.arenaMaxX) * 0.5;
          b.tpTargetX = targetP.x > arenaMidX ? b.arenaMinX + 4.5 * TILE : b.arenaMaxX - 4.5 * TILE;
          b.tpTargetY = 6.2 * TILE;
          spawnShockwave(b.x, b.y, '#c084fc', 54);
        }
      } else if (b.state === 'teleport') {
        b.alpha = clamp(b.stateT / 0.75, 0.15, 1);
        if (b.stateT <= 0) {
          b.x = b.tpTargetX;
          b.y = b.tpTargetY;
          b.alpha = 1;
          spawnShockwave(b.x, b.y, '#e879f9', 68);
          // Purple Fire Ring (6 orbs with generous safe gaps!)
          const count = b.phase === 2 ? 7 : 5;
          for (let k = 0; k < count; k++) {
            const ang = (k / count) * Math.PI * 2 + animT;
            bossProjectiles.push({
              x: b.x,
              y: b.y,
              vx: Math.cos(ang) * (155 * pace),
              vy: Math.sin(ang) * (155 * pace),
              r: 10,
              col: '#a855f7',
              glow: '#f0abfc',
              kind: 'orb',
              gravity: 0,
              life: 2.9
            });
          }
          sfxSparkOrChime();
          b.state = 'patrol';
          b.stateT = 2.25;
        }
      }
    } else {
      // World 8 Final Boss: Empress Shadow-Bowser (Multi-phase Fire Breath + Leap Ground-Slam Shockwaves!)
      if (b.state === 'patrol') {
        b.vx = b.facing * 112 * pace;
        if (b.stateT <= 0) {
          b.state = 'telegraph';
          b.stateT = 0.5;
          b.vx = 0;
          b.squashX = 1.3;
          b.squashY = 0.74;
        }
      } else if (b.state === 'telegraph') {
        if (b.stateT <= 0) {
          const r = Math.random();
          if (r < 0.52) {
            // Fire Breath Volley!
            b.state = 'fire';
            b.stateT = 0.85;
            const n = b.phase === 2 ? 4 : 3;
            for (let k = 0; k < n; k++) {
              const spread = (k - (n - 1) * 0.5) * 58;
              bossProjectiles.push({
                x: b.x + b.facing * 32,
                y: b.y - 12,
                vx: b.facing * (250 * pace),
                vy: spread - 25,
                r: 12,
                col: b.phase === 2 ? '#c026d3' : '#ef4444',
                glow: '#fde047',
                kind: 'orb',
                gravity: 80,
                life: 2.8
              });
            }
            sfxBossRoar();
          } else {
            // Towering Leap + Twin Fiery Ground-Slam Shockwaves!
            b.state = 'attack';
            b.vy = -660;
            b.vx = b.facing * 190 * pace;
            b.stateT = 1.5;
            sfxJump(true);
          }
        }
      } else if (b.state === 'fire') {
        if (b.stateT <= 0) {
          b.state = 'patrol';
          b.stateT = 1.4;
        }
      } else if (b.state === 'attack') {
        if (b.y + b.h * 0.5 >= b.floorY - 1 && b.vy >= 0) {
          screenPunch();
          sfxGroundPoundLand();
          spawnShockwave(b.x, b.floorY, '#f97316', 96);
          [-1, 1].forEach((dir) => {
            bossProjectiles.push({
              x: b.x + dir * 28,
              y: b.floorY - 13,
              vx: dir * (265 * pace),
              vy: 0,
              r: 14,
              col: '#ef4444',
              glow: '#fde047',
              kind: 'wave',
              gravity: 0,
              life: 2.5
            });
          });
          b.state = 'patrol';
          b.stateT = 1.5;
        }
      }
    }

    // Apply Boss movement & arena bounds
    if (!isFlyer) {
      b.vy = Math.min(720, b.vy + 1350 * dt);
      b.y += b.vy * dt;
      if (b.y + b.h * 0.5 >= b.floorY) {
        b.y = b.floorY - b.h * 0.5;
        b.vy = 0;
      }
    }
    b.x += b.vx * dt;
    if (b.x < b.arenaMinX) {
      b.x = b.arenaMinX;
      b.vx = Math.abs(b.vx);
      b.facing = 1;
    } else if (b.x > b.arenaMaxX) {
      b.x = b.arenaMaxX;
      b.vx = -Math.abs(b.vx);
      b.facing = -1;
    }

    // Player vs Boss Collisions (Stomp = 1 DMG, Ground-Pound = 2× HEAVY DMG!)
    if (b.state === 'teleport') return;
    for (const p of getActivePlayers()) {
      if (p.bubble) continue;
      if (Math.abs(p.x - b.x) < (p.w + b.w) * 0.46 && Math.abs(p.y - b.y) < (p.h + b.h) * 0.46) {
        const isGroundPoundHit = p.poundState === 'dive';
        const isTopStomp = (p.vy > -20 && p.y + p.h * 0.2 < b.y - b.h * 0.06) || isGroundPoundHit;
        if (isGroundPoundHit) {
          p.poundState = 'none';
          p.poundT = 0;
          p.vy = -510;
          p.vx = (p.x <= b.x ? -1 : 1) * 170;
          p.invuln = Math.max(p.invuln, 0.35);
          p.twirlsLeft = 2;
          damageBoss(b, 2, p, true);
        } else if (isTopStomp) {
          p.vy = p.jumpHeld || p.spinHeld ? -540 : -435;
          p.vx = (p.x <= b.x ? -1 : 1) * 140;
          p.invuln = Math.max(p.invuln, 0.3);
          p.twirlsLeft = 2;
          damageBoss(b, 1, p, false);
        } else if (p.starTimer > 0) {
          damageBoss(b, 1, p, false);
          p.vy = -340;
        } else if (b.invuln <= 0) {
          hurtPlayer(p);
        }
      }
    }
  }

  function sfxSparkOrChime() {
    audio.playSpark();
  }

  // =========================================================================
  // RUNTIME PLAY MODE INITIALIZER
  // =========================================================================
  function findSafeSpawnPoint() {
    for (let c = 1; c <= 6; c++) {
      for (let r = 2; r < ROWS - 1; r++) {
        const below = playGrid[r + 1]?.[c];
        const here = playGrid[r]?.[c];
        if ((below === T_GROUND || below === T_BRICK || below === T_CLOUD || below === T_ICE) && here === T_EMPTY) {
          return { x: c * TILE + TILE * 0.5, y: r * TILE + TILE * 0.5 };
        }
      }
    }
    return { x: 88, y: 10.5 * TILE };
  }

  function resetPlayFromEditor({ keepCheckpoint = false, forcedSpawn = null } = {}) {
    playGrid = ensurePlayableAnchors(cloneGrid(editorGrid));
    bumpMap.clear();
    springMap.clear();
    enemies = [];
    items = [];
    firebars = [];
    bossProjectiles = [];
    particles = [];
    callouts = [];
    shockwaves = [];
    victoryState = null;
    goalSlide = null;
    teamDownTimer = 0;
    bossVictoryAutoTimer = 0;
    activeBoss = !clearCheck?.active && activeBossSpec ? spawnBossFromSpec(activeBossSpec) : null;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = playGrid[r][c];
        if (t === T_GOOMBA) {
          playGrid[r][c] = T_EMPTY;
          enemies.push({
            kind: 'goomba',
            x: c * TILE + TILE * 0.5,
            y: r * TILE + TILE - 15,
            vx: -68,
            vy: 0,
            w: 28,
            h: 28,
            state: 'walk',
            squishT: 0,
            stepPhase: c * 0.7
          });
        } else if (t === T_KOOPA) {
          playGrid[r][c] = T_EMPTY;
          enemies.push({
            kind: 'koopa',
            x: c * TILE + TILE * 0.5,
            y: r * TILE + TILE - 17,
            vx: -Math.round(72 * makerMmrDiff.enemySpeedMult),
            vy: 0,
            w: 28,
            h: 32,
            state: 'walk',
            holder: null,
            upThrown: false,
            shellGrace: 0,
            kickCombo: 0,
            stepPhase: c * 0.9
          });
        } else if (t === T_FIREBAR) {
          firebars.push({
            col: c,
            row: r,
            cx: c * TILE + TILE * 0.5,
            cy: r * TILE + TILE * 0.5,
            angle: (c * 0.9) % (Math.PI * 2),
            dir: c % 2 === 0 ? 1 : -1
          });
        }
      }
    }

    const sp = findSafeSpawnPoint();
    if (!keepCheckpoint) {
      checkpointX = sp.x;
      checkpointY = sp.y;
      checkpointReached = false;
      reachedCheckpoints.clear();
      coins = 0;
      score = 0;
      stomps = 0;
      activeSource.startTs = performance.now();
      activeSource.liked = false;
    }
    timeLeft = Math.max(165, Math.round(300 * makerMmrDiff.timerPressureMult));

    const spawnX = forcedSpawn ? forcedSpawn.x : keepCheckpoint && checkpointReached ? checkpointX : sp.x;
    const spawnY = forcedSpawn ? forcedSpawn.y : keepCheckpoint && checkpointReached ? checkpointY : sp.y;

    players.forEach((p, idx) => {
      p.x = clamp(spawnX + (idx === 0 ? 10 : -20), 24, WORLD_W - 40);
      p.y = spawnY;
      p.vx = 0;
      p.vy = 0;
      p.h = 30;
      p.hearts = MAX_PLAYER_HEARTS;
      p.big = false;
      p.starTimer = 0;
      p.invuln = 1.2;
      p.bubble = false;
      p.bubbleKo = false;
      p.bubbleTimer = 0;
      p.rescueLockT = 0.42;
      p.onGround = false;
      p.coyote = 0;
      p.jumpBuf = 0;
      p.spinBuf = 0;
      p.jumpHeld = false;
      p.spinHeld = false;
      p.isSpinJumping = false;
      p.spinAngle = 0;
      p.twirlT = 0;
      p.twirlsLeft = 2;
      p.twirlCd = 0;
      p.poundState = 'none';
      p.poundT = 0;
      p.poundAngle = 0;
      p.poundCooldown = 0;
      p.poundTrail = [];
      p.wallSlideDir = 0;
      p.wallCoyoteT = 0;
      p.wallCoyoteDir = 0;
      p.wallJumpLockT = 0;
      p.wallDustCd = 0;
      p.crouching = false;
      p.firebarBounceCd = 0;
      p.squashX = 1;
      p.squashY = 1;
      p.stompCombo = 0;
      p.heldShell = null;
      p.heldViaHold = false;
      p.heldTime = 0;
      p.grabCooldown = 0;
      p.grabHoldActive = false;
      p.facing = 1;
    });

    spinQueued[0] = false;
    spinQueued[1] = false;
    twirlQueued[0] = false;
    twirlQueued[1] = false;
    poundQueued[0] = false;
    poundQueued[1] = false;
    grabTapQueued[0] = false;
    grabTapQueued[1] = false;
    prevGrabHold[0] = false;
    prevGrabHold[1] = false;
    padXUsedForShell[0] = false;
    padXUsedForShell[1] = false;

    camX = clamp(spawnX - W * 0.3, 0, MAX_CAM_X);
    hideVictoryOverlay();
    syncToolbarUi();
  }

  function enterMakeLevelEditor({ freshBlank = false } = {}) {
    clearCheck = null;
    studioTab = 'make';
    openOverlay = 'none';
    mode = 'edit';
    isPainting = false;
    paintPtrId = null;
    isScrubbingMinimap = false;
    padEditBrushActive = false;
    padEditEraseActive = false;
    padEditRequireReleaseA = Boolean(gamepad.getLivePad(0).a);
    paused = false;
    victoryState = null;
    goalSlide = null;
    activeBossSpec = null;
    releaseAllTouchPlay();
    hideVictoryOverlay();
    if (freshBlank) {
      editorGrid = makeStarterFloorGrid();
      courseName = 'My Mario Stage';
      courseTheme = 'overworld';
      activeSource = { type: 'editor', worldIdx: -1, stageIdx: -1, levelId: null, course: null, startTs: performance.now(), liked: false };
      undoStack = [];
      invalidateClearCheck();
      camX = 0;
    }
    editCursorCol = clamp(Math.floor((camX + W * 0.35) / TILE), 0, COLS - 1);
    editCursorRow = clamp(editCursorRow, 0, ROWS - 1);
    audio.playClick();
    showStatus('🛠️ MAKE LEVEL (128 Cols!): Paint blocks, add up to 2 🚩 Checkpoints, Test Play & ☁️ Upload!', 3.0);
    syncToolbarUi();
  }

  function openWorldsSelectorClean() {
    clearCheck = null;
    paused = false;
    victoryState = null;
    goalSlide = null;
    isPainting = false;
    paintPtrId = null;
    isScrubbingMinimap = false;
    padEditBrushActive = false;
    padEditEraseActive = false;
    releaseAllTouchPlay();
    hideVictoryOverlay();
    studioTab = 'worlds';
    openOverlay = 'worlds';
    renderWorldsMapPanel();
    audio.playClick();
    syncToolbarUi();
  }

  function openCourseWorldClean() {
    clearCheck = null;
    paused = false;
    victoryState = null;
    goalSlide = null;
    isPainting = false;
    paintPtrId = null;
    isScrubbingMinimap = false;
    padEditBrushActive = false;
    padEditEraseActive = false;
    releaseAllTouchPlay();
    hideVictoryOverlay();
    studioTab = 'course_world';
    openOverlay = 'course_world';
    renderCourseWorldPanel();
    fetchCourseWorldCourses(true);
    audio.playClick();
    syncToolbarUi();
  }

  function switchMode(nextMode) {
    if (clearCheck?.active && nextMode === 'edit') {
      cancelClearCheckToEditor();
      return;
    }
    if (nextMode === 'edit') {
      enterMakeLevelEditor();
      return;
    }
    openOverlay = 'none';
    mode = 'play';
    isPainting = false;
    paintPtrId = null;
    padEditBrushActive = false;
    padEditEraseActive = false;
    paused = false;
    releaseAllTouchPlay();
    resetPlayFromEditor({ keepCheckpoint: false });
    audio.playSuccess();
    showStatus(`▶ PLAY 2P: ${courseName}! Press ⬇ in midair to 💥 Ground-Pound!`, 2.6);
    syncToolbarUi();
  }

  function openHubTab(tab) {
    if (tab === 'worlds' && openOverlay === 'worlds') {
      openOverlay = 'none';
      audio.playClick();
      syncToolbarUi();
      return;
    }
    if (tab === 'course_world' && openOverlay === 'course_world') {
      openOverlay = 'none';
      audio.playClick();
      syncToolbarUi();
      return;
    }
    studioTab = tab;
    releaseAllTouchPlay();
    if (tab === 'make') {
      enterMakeLevelEditor();
      return;
    }
    clearCheck = null;
    paused = false;
    hideVictoryOverlay();
    if (tab === 'worlds') {
      openOverlay = 'worlds';
      renderWorldsMapPanel();
    } else if (tab === 'course_world') {
      openOverlay = 'course_world';
      renderCourseWorldPanel();
      fetchCourseWorldCourses(true);
    }
    audio.playClick();
    syncToolbarUi();
  }

  // =========================================================================
  // BUILD DOM UI (3-TAB SUPER MARIO MAKER 2 HUB + EDITOR + 8 WORLDS + COURSE WORLD!)
  // =========================================================================
  container.innerHTML = `
    <style id="mm-coop-styles">
      .mm-stage {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 5px;
        max-width: 1280px;
        border-color: rgba(250, 204, 21, 0.78) !important;
        background: linear-gradient(155deg, rgba(28, 12, 46, 0.99), rgba(10, 8, 22, 0.99)) !important;
      }
      .mm-hub-bar, .mm-top-bar, .mm-palette-bar {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        width: 100%;
        box-sizing: border-box;
      }
      .mm-hub-bar {
        justify-content: space-between;
        flex-wrap: nowrap !important;
        overflow-x: auto;
        overflow-y: hidden;
        height: 36px;
        min-height: 36px;
        max-height: 36px;
        flex: 0 0 36px;
        padding: 3px 7px;
        border-radius: 10px;
        background: linear-gradient(90deg, rgba(234, 179, 8, 0.18), rgba(236, 72, 153, 0.16), rgba(56, 189, 248, 0.16));
        border: 1.5px solid rgba(250, 204, 21, 0.45);
        scrollbar-width: none;
      }
      .mm-hub-bar::-webkit-scrollbar { display: none; }
      .mm-hub-tabs {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: nowrap;
        flex-shrink: 0;
      }
      .mm-hub-bar .metric-pill {
        white-space: nowrap;
        flex-shrink: 0;
        font-variant-numeric: tabular-nums;
      }
      #mm-hud-time, #mm-hud-coins, #mm-hud-score {
        display: inline-block;
        min-width: 2.2em;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      #mm-hud-hearts {
        display: inline-block;
        min-width: 112px;
        white-space: nowrap;
      }
      .mm-tab-btn {
        font-weight: 900 !important;
        letter-spacing: 0.02em;
        border-radius: 99px !important;
        padding: 4px 11px !important;
      }
      .mm-title-input {
        background: rgba(15, 8, 28, 0.92);
        border: 1.5px solid rgba(250, 204, 21, 0.48);
        color: #fef08a;
        border-radius: 8px;
        padding: 3px 8px;
        font-size: 0.72rem;
        font-weight: 800;
        width: 146px;
        outline: none;
      }
      .mm-title-input:focus {
        border-color: #fde047;
        box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.28);
      }
      .mm-palette-bar {
        flex-wrap: nowrap;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        padding: 4px 6px;
        border-radius: 10px;
        background: rgba(15, 8, 28, 0.88);
        border: 1px solid rgba(250, 204, 21, 0.35);
        scrollbar-width: thin;
      }
      .mm-tile-btn {
        flex: 0 0 auto;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-width: 48px;
        padding: 3px 5px;
        border-radius: 9px;
        border: 1.5px solid rgba(255, 255, 255, 0.16);
        background: rgba(28, 16, 46, 0.88);
        color: #f8fafc;
        font-size: 0.6rem;
        font-weight: 800;
        cursor: pointer;
        line-height: 1.1;
        gap: 2px;
        transition: transform 0.1s ease, border-color 0.1s ease;
      }
      .mm-tile-btn .mm-t-ico { font-size: 1rem; line-height: 1; }
      .mm-tile-btn.is-active {
        border-color: #fde047;
        background: linear-gradient(155deg, rgba(250, 204, 21, 0.34), rgba(236, 72, 153, 0.3));
        transform: translateY(-2px);
        color: #fef08a;
      }
      .mm-stage-wrap {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        flex: 1 1 0;
        min-height: 220px;
        overflow: hidden;
        border-radius: 10px;
        background: #0b0616;
      }
      .mm-stage-wrap canvas {
        display: block;
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
        object-fit: contain !important;
        border-radius: 8px;
        border: 1.5px solid rgba(250, 204, 21, 0.45);
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }
      /* CLEAR-CHECK LIVE BANNER OVERLAY */
      .mm-clearcheck-bar {
        position: absolute;
        top: 8px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 22;
        display: none;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-radius: 99px;
        background: linear-gradient(90deg, rgba(180, 83, 9, 0.96), rgba(219, 39, 119, 0.94));
        border: 2px solid #fde047;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.55);
        color: #fffbeb;
        font-size: 0.76rem;
        font-weight: 900;
        max-width: 94%;
        white-space: nowrap;
      }
      .mm-clearcheck-bar.is-open { display: flex; }
      /* MODAL OVERLAYS INSIDE STAGE WRAP (WORKS ON DESKTOP + PHONE + XBOX TV!) */
      .mm-stage-overlay {
        position: absolute;
        inset: 0;
        z-index: 24;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 10px;
        background: rgba(9, 4, 20, 0.8);
        backdrop-filter: blur(4px);
      }
      .mm-stage-overlay.is-open { display: flex; }
      .mm-panel-card {
        width: min(96%, 820px);
        max-height: 94%;
        overflow-y: auto;
        padding: 14px 16px;
        border-radius: 16px;
        border: 2px solid rgba(250, 204, 21, 0.75);
        background: linear-gradient(160deg, rgba(34, 14, 56, 0.98), rgba(12, 6, 24, 0.99));
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: #f8fafc;
      }
      .mm-welcome-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }
      .mm-welcome-tile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 14px 10px;
        border-radius: 14px;
        border: 2px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.06);
        color: #fff;
        cursor: pointer;
        text-align: center;
        transition: transform 0.12s ease, border-color 0.12s ease;
      }
      .mm-welcome-tile:hover { transform: translateY(-2px); border-color: #fde047; }
      .mm-welcome-tile.is-make { border-color: #fde047; background: linear-gradient(155deg, rgba(234, 179, 8, 0.28), rgba(236, 72, 153, 0.22)); }
      .mm-welcome-tile.is-worlds { border-color: #4ade80; background: linear-gradient(155deg, rgba(34, 197, 94, 0.24), rgba(14, 165, 233, 0.22)); }
      .mm-welcome-tile.is-cw { border-color: #38bdf8; background: linear-gradient(155deg, rgba(56, 189, 248, 0.24), rgba(168, 85, 247, 0.24)); }
      .mm-welcome-ico { font-size: 2rem; line-height: 1; }
      .mm-welcome-title { font-size: 0.96rem; font-weight: 900; color: #fef08a; }
      .mm-welcome-sub { font-size: 0.68rem; color: #e2e8f0; line-height: 1.3; }
      /* 8-WORLD STORY MAP STYLES */
      .mm-world-pills {
        display: grid;
        grid-template-columns: repeat(8, minmax(0, 1fr));
        gap: 5px;
      }
      .mm-world-pill {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 6px 4px;
        border-radius: 10px;
        border: 1.5px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.05);
        color: #f8fafc;
        cursor: pointer;
        font-size: 0.66rem;
        font-weight: 800;
        gap: 2px;
      }
      .mm-world-pill.is-active {
        border-color: #fde047;
        background: linear-gradient(155deg, rgba(250, 204, 21, 0.34), rgba(236, 72, 153, 0.24));
        color: #fef08a;
      }
      .mm-stages-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .mm-stage-card {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        padding: 9px 10px;
        border-radius: 12px;
        border: 1.5px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.06);
        color: #fff;
        cursor: pointer;
        text-align: left;
        transition: transform 0.1s ease, border-color 0.1s ease;
      }
      .mm-stage-card:hover { transform: translateY(-2px); border-color: #fde047; }
      .mm-stage-card.is-boss {
        border-color: #f97316;
        background: linear-gradient(145deg, rgba(220, 38, 38, 0.34), rgba(147, 51, 234, 0.26));
      }
      .mm-stage-card.is-cleared {
        border-color: #4ade80;
      }
      .mm-stage-card.is-selected {
        border-color: #fde047 !important;
        box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.45), 0 4px 16px rgba(250, 204, 21, 0.25);
        transform: translateY(-2px);
      }
      /* COURSE WORLD CARDS */
      .mm-cw-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .mm-cw-card {
        padding: 10px 12px;
        border-radius: 12px;
        border: 1.5px solid rgba(56, 189, 248, 0.35);
        background: rgba(15, 23, 42, 0.78);
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .mm-cw-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        font-size: 0.68rem;
        color: #cbd5e1;
      }
      /* TOUCH DOCK + FLOATING JOYSTICK + NEW ⬇ STOMP GROUND-POUND BUTTON! */
      .mm-touch-dock {
        position: absolute;
        inset: 0;
        pointer-events: none;
        display: none;
        z-index: 15;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }
      .mm-touch-dock.is-visible { display: block; }
      .mm-stick-zone {
        position: absolute;
        left: 0;
        bottom: 0;
        width: 38%;
        height: 56%;
        pointer-events: auto;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }
      .mm-stick-base {
        position: absolute;
        left: 74px;
        top: calc(100% - 72px);
        width: 108px;
        height: 108px;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        background: radial-gradient(circle, rgba(250, 204, 21, 0.14), rgba(18, 10, 34, 0.48));
        border: 2.5px solid rgba(250, 204, 21, 0.58);
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.24), inset 0 0 14px rgba(255, 255, 255, 0.12);
        pointer-events: none;
        opacity: 0.8;
        transition: opacity 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
      }
      .mm-stick-base.is-active { opacity: 1; border-color: #fde047; }
      .mm-stick-base.is-sprint { border-color: #ff7eb6; }
      .mm-stick-ring {
        position: absolute;
        inset: 14px;
        border-radius: 50%;
        border: 1.5px dashed rgba(254, 240, 138, 0.34);
        pointer-events: none;
      }
      .mm-stick-dir {
        position: absolute;
        font-size: 0.6rem;
        font-weight: 900;
        color: rgba(254, 240, 138, 0.62);
        pointer-events: none;
        line-height: 1;
      }
      .mm-stick-dir.mm-dir-w { left: 7px; top: 50%; transform: translateY(-50%); }
      .mm-stick-dir.mm-dir-e { right: 7px; top: 50%; transform: translateY(-50%); }
      .mm-stick-dir.mm-dir-s { bottom: 6px; left: 50%; transform: translateX(-50%); }
      .mm-stick-knob {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 46px;
        height: 46px;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        background: radial-gradient(circle at 34% 30%, #fffbeb, #fde047 45%, #f59e0b 84%, #b45309 100%);
        border: 2.5px solid #ffffff;
        box-shadow: 0 4px 14px rgba(245, 158, 11, 0.58), inset 0 2px 6px rgba(255, 255, 255, 0.72);
        pointer-events: none;
      }
      .mm-right-arc {
        position: absolute;
        right: 12px;
        bottom: 8px;
        width: 224px;
        height: 186px;
        pointer-events: none;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }
      .mm-touch-btn {
        position: absolute;
        pointer-events: auto;
        width: 58px;
        height: 58px;
        border-radius: 50%;
        border: 2.5px solid rgba(255, 255, 255, 0.76);
        background: rgba(18, 10, 34, 0.58);
        color: #ffffff;
        font-size: 1.15rem;
        font-weight: 900;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        line-height: 1;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        cursor: pointer;
        padding: 0;
        transition: transform 0.08s ease, background 0.08s ease;
      }
      .mm-touch-btn small { font-size: 0.48rem; margin-top: 2px; letter-spacing: 0.04em; pointer-events: none; }
      .mm-touch-btn.is-jump {
        right: 6px;
        bottom: 6px;
        width: 72px;
        height: 72px;
        font-size: 1.28rem;
        border-color: #fde047;
        background: radial-gradient(circle at 35% 30%, rgba(254, 240, 138, 0.52), rgba(234, 179, 8, 0.46));
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.42);
      }
      .mm-touch-btn.is-run {
        right: 92px;
        bottom: 10px;
        width: 60px;
        height: 60px;
        font-size: 1.08rem;
        border-color: #4ade80;
        background: radial-gradient(circle at 35% 30%, rgba(134, 239, 172, 0.46), rgba(22, 163, 74, 0.56));
      }
      .mm-touch-btn.is-run.is-carrying {
        border-color: #fde047;
        background: radial-gradient(circle at 35% 30%, rgba(254, 240, 138, 0.85), rgba(34, 197, 94, 0.85));
        color: #052e16;
        box-shadow: 0 0 20px rgba(250, 204, 21, 0.85);
      }
      .mm-touch-btn.is-spin {
        right: 12px;
        bottom: 92px;
        width: 56px;
        height: 56px;
        font-size: 1.06rem;
        border-color: #38bdf8;
        background: radial-gradient(circle at 35% 30%, rgba(125, 211, 252, 0.44), rgba(14, 116, 144, 0.52));
      }
      .mm-touch-btn.is-pound {
        right: 84px;
        bottom: 84px;
        width: 54px;
        height: 54px;
        font-size: 1.04rem;
        border-color: #fb923c;
        background: radial-gradient(circle at 35% 30%, rgba(251, 146, 60, 0.55), rgba(194, 65, 12, 0.56));
      }
      .mm-touch-btn.is-twirl,
      .mm-touch-btn.is-warp,
      .mm-touch-btn.is-grab {
        display: none !important;
      }
      .mm-touch-btn.is-down {
        transform: scale(0.91);
        background: rgba(250, 204, 21, 0.86);
        color: #160a14;
        border-color: #ffffff;
      }
      .mm-victory-overlay {
        position: absolute;
        inset: 0;
        z-index: 26;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 12px;
        background: rgba(10, 4, 22, 0.76);
      }
      .mm-victory-overlay.is-open { display: flex; }
      .mm-victory-card {
        width: min(94%, 490px);
        padding: 16px 18px;
        border-radius: 18px;
        border: 2.5px solid #fde047;
        background: linear-gradient(160deg, rgba(42, 16, 62, 0.98), rgba(14, 7, 28, 0.99));
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .mm-victory-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 7px;
      }
      .mm-victory-stat {
        padding: 7px 6px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.14);
        font-size: 0.72rem;
      }
      .mm-victory-stat strong { display: block; font-size: 1rem; color: #fef08a; margin-top: 2px; }
      .mm-hidden { display: none !important; }
      /* Keep Mario Maker stage & HUD rock-steady & maximized on Xbox TV AND Phone/Tablet! */
      body.device-xbox .modal-card.mg-cute-stage.mm-stage > .mm-stage-wrap,
      body.tv-mode .modal-card.mg-cute-stage.mm-stage > .mm-stage-wrap,
      body.device-phone .modal-card.mg-cute-stage.mm-stage > .mm-stage-wrap,
      body.device-tablet .modal-card.mg-cute-stage.mm-stage > .mm-stage-wrap {
        display: flex !important;
        flex: 1 1 0 !important;
        height: 0 !important;
        min-height: 0 !important;
        width: 100% !important;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage,
      body.device-tablet .modal-card.mg-cute-stage.mm-stage,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage {
        gap: 2px !important;
        padding: 2px 4px !important;
        justify-content: flex-start !important;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-hub-bar,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-hub-bar {
        height: 30px !important;
        min-height: 30px !important;
        max-height: 30px !important;
        flex: 0 0 30px !important;
        padding: 2px 6px !important;
        padding-right: 78px !important;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-tab-btn,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-tab-btn {
        padding: 2px 7px !important;
        font-size: 0.62rem !important;
        white-space: nowrap !important;
      }
      body.device-phone .mm-welcome-grid,
      body.velvet-virtual-landscape .mm-welcome-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }
      body.device-phone .mm-world-pills,
      body.velvet-virtual-landscape .mm-world-pills {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      body.device-phone .mm-stages-grid,
      body.velvet-virtual-landscape .mm-stages-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      body.device-phone .mm-cw-grid,
      body.velvet-virtual-landscape .mm-cw-grid {
        grid-template-columns: 1fr;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-tile-btn,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-tile-btn {
        min-width: 40px;
        padding: 3px 4px;
        font-size: 0.55rem;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-stick-base,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-stick-base {
        width: 94px;
        height: 94px;
        left: 62px;
        top: calc(100% - 60px);
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-stick-knob,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-stick-knob {
        width: 38px;
        height: 38px;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-right-arc,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-right-arc {
        right: 8px;
        bottom: 6px;
        width: 156px;
        height: 152px;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-touch-btn.is-jump,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-touch-btn.is-jump {
        right: 2px; bottom: 2px; width: 66px; height: 66px; font-size: 1.15rem;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-touch-btn.is-run,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-touch-btn.is-run {
        right: 80px; bottom: 6px; width: 56px; height: 56px; font-size: 1rem;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-touch-btn.is-spin,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-touch-btn.is-spin {
        right: 8px; bottom: 82px; width: 52px; height: 52px; font-size: 0.96rem;
      }
      body.device-phone .modal-card.mg-cute-stage.mm-stage .mm-touch-btn.is-pound,
      body.velvet-virtual-landscape .modal-card.mg-cute-stage.mm-stage .mm-touch-btn.is-pound {
        right: 76px; bottom: 76px; width: 50px; height: 50px; font-size: 0.94rem;
      }
      body.device-xbox .mm-touch-dock,
      body.tv-mode .mm-touch-dock {
        display: none !important;
      }
    </style>

    <div class="modal-card mg-card mm-stage">
      <div class="between" style="gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-gold">🍄🛠️ SUPER MARIO MAKER 2 · 8 WORLDS + BOSSES + COURSE WORLD!</span>
            <span class="tag tag-crimson" id="mm-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
          </div>
          <h2 style="margin-top:3px;">Build Levels, Conquer 48 Stages &amp; Share to Course World!</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button type="button" id="mm-finish-now" class="btn btn-ghost btn-xs">✓ Collect Rewards</button>
          <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <!-- 3-TAB SUPER MARIO MAKER 2 HUB BAR (INSTANT 1-CLICK MAKE LEVEL / 8 WORLDS / COURSE WORLD!) -->
      <div class="mg-hud mm-hub-bar" id="mm-hub-bar">
        <div class="mm-hub-tabs">
          <button type="button" id="mm-tab-make" class="btn btn-ghost btn-xs mm-tab-btn" title="Start Making a Level immediately! [Y]">🛠️ Make Level</button>
          <button type="button" id="mm-tab-worlds" class="btn btn-gold btn-xs mm-tab-btn" title="Browse all 8 Themed Worlds & 48 Levels (with Bosses!)">🌍 8 Worlds (48)</button>
          <button type="button" id="mm-tab-cw" class="btn btn-ghost btn-xs mm-tab-btn" title="Play & Remix Levels uploaded by players!">🌐 Course World</button>
        </div>

        <!-- LIVE PLAY MODE HUD PILLS (INDIVIDUAL P1 & P2 HEARTS!) -->
        <div class="row" id="mm-play-pills" style="gap:5px;flex-wrap:nowrap;align-items:center;">
          <button type="button" id="mm-btn-quick-edit" class="btn btn-primary btn-xs" title="Edit this Course [Y]">🛠️ Edit [Y]</button>
          <div class="metric-pill" id="mm-hud-hearts-wrap">❤️ <strong id="mm-hud-hearts" style="color:#ff85c0;">P1 ❤️❤️❤️ · P2 ❤️❤️❤️</strong></div>
          <div class="metric-pill">🪙 <strong id="mm-hud-coins" style="color:#fde047;">0</strong></div>
          <div class="metric-pill">⭐ <strong id="mm-hud-score" style="color:#9cf5d2;">0</strong></div>
          <div class="metric-pill">⏱ <strong id="mm-hud-time">300</strong></div>
        </div>

        <!-- LIVE EDITOR ACTION BAR -->
        <div class="row mm-hidden" id="mm-edit-tools" style="gap:4px;flex-wrap:wrap;align-items:center;">
          <input type="text" id="mm-title-input" class="mm-title-input" maxlength="38" placeholder="Course Title…" value="${esc(courseName)}" />
          <button type="button" id="mm-btn-testplay" class="btn btn-gold btn-xs" title="Test Play your level [Y]">▶ Test Play</button>
          <button type="button" id="mm-btn-upload" class="btn btn-primary btn-xs" title="Beat Clear-Check (Start + Every Checkpoint) & Upload to Course World!">☁️ Upload Level</button>
          <button type="button" id="mm-btn-theme" class="btn btn-ghost btn-xs" title="Cycle 8 Course Themes">🌿 Overworld</button>
          <button type="button" id="mm-btn-blank" class="btn btn-ghost btn-xs" title="Quick-Start Blank Canvas">📄 Blank</button>
          <button type="button" id="mm-btn-floor" class="btn btn-ghost btn-xs" title="Quick-Start Full Floor">🧱 Floor</button>
          <button type="button" id="mm-btn-random" class="btn btn-ghost btn-xs" title="Random Playable Level">🎲 Rand</button>
          <button type="button" id="mm-btn-clear" class="btn btn-ghost btn-xs" title="Clear Grid">🧹 Clear</button>
          <button type="button" id="mm-btn-undo" class="btn btn-ghost btn-xs" title="Undo [Z]">↩️ 0</button>
          <button type="button" id="mm-btn-pan-l" class="btn btn-ghost btn-xs" title="Scroll Left (Hold)">◀</button>
          <button type="button" id="mm-btn-pan-r" class="btn btn-ghost btn-xs" title="Scroll Right (Hold)">▶</button>
          <button type="button" id="mm-btn-save" class="btn btn-ghost btn-xs" title="Save to Active Slot">💾 S1</button>
          <button type="button" class="btn btn-ghost btn-xs" data-mm-load-slot="0" title="Load Custom Slot 1">L1</button>
          <button type="button" class="btn btn-ghost btn-xs" data-mm-load-slot="1" title="Load Custom Slot 2">L2</button>
          <button type="button" class="btn btn-ghost btn-xs" data-mm-load-slot="2" title="Load Custom Slot 3">L3</button>
        </div>
      </div>

      <!-- EDIT MODE SCROLLABLE 15-TILE PALETTE RIBBON -->
      <div class="mg-hud mm-palette-bar mm-hidden" id="mm-palette-bar" role="toolbar" aria-label="Mario Maker Tile Palette">
        ${PALETTE_TILES.map(
          (t) => `
          <button type="button" class="mm-tile-btn ${t.id === selectedTile ? 'is-active' : ''}" data-mm-tile="${t.id}" title="${esc(t.name)}${t.key ? ` [${t.key}]` : ''}">
            <span class="mm-t-ico">${t.icon}</span>
            <span>${esc(t.short)}</span>
          </button>`
        ).join('')}
      </div>

      <!-- 16:9 WIDESCREEN CANVAS STAGE + OVERLAYS + PLAY-ONLY PHONE TOUCH DOCK -->
      <div class="mm-stage-wrap" id="mm-stage-wrap">
        <canvas id="mm-canvas" width="${W}" height="${H}"></canvas>

        <!-- AUTHENTIC MARIO MAKER 2 CLEAR-CHECK LIVE HUD BANNER -->
        <div class="mm-clearcheck-bar" id="mm-clearcheck-bar">
          <span id="mm-clearcheck-text">🏁 CLEAR CHECK 1/1: Beat from START without dying!</span>
          <button type="button" id="mm-clearcheck-back" class="btn btn-ghost btn-xs" style="padding:2px 8px;background:rgba(15,8,28,0.75);color:#fff;">✏️ Back to Editor</button>
        </div>

        <!-- SUPER MARIO MAKER 2 INSTANT ENTRY HUB OVERLAY (1-CLICK MAKE / 8 WORLDS / COURSE WORLD!) -->
        <div class="mm-stage-overlay is-open" id="mm-welcome-overlay">
          <div class="mm-panel-card" style="max-width:680px;text-align:center;">
            <span class="tag tag-gold" style="align-self:center;font-size:0.78rem;">🍄 SUPER MARIO MAKER 2 · CO-OP STUDIO</span>
            <h3 style="margin:0;font-size:1.22rem;color:#fff8dc;">What do you want to jump into first?</h3>
            <div class="mm-welcome-grid">
              <button type="button" class="mm-welcome-tile is-make" id="mm-wel-make">
                <span class="mm-welcome-ico">🛠️</span>
                <span class="mm-welcome-title">Start Making a Level</span>
                <span class="mm-welcome-sub">Instant Level Editor · 8 Themes · 15 Tiles · Clear-Check &amp; Upload! [Y]</span>
              </button>
              <button type="button" class="mm-welcome-tile is-worlds" id="mm-wel-worlds">
                <span class="mm-welcome-ico">🌍</span>
                <span class="mm-welcome-title">Play 8 Worlds (48)</span>
                <span class="mm-welcome-sub">8 Themed Worlds · 5 Stages + 👑 Multi-HP Boss every World! [X]</span>
              </button>
              <button type="button" class="mm-welcome-tile is-cw" id="mm-wel-cw">
                <span class="mm-welcome-ico">🌐</span>
                <span class="mm-welcome-title">Course World</span>
                <span class="mm-welcome-sub">Play, Like &amp; Remix courses uploaded by other players! [B]</span>
              </button>
            </div>
            <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;">
              <button type="button" id="mm-wel-play11" class="btn btn-gold btn-sm">▶ Quick Play World 1-1 Now! [A]</button>
              <span style="font-size:0.7rem;color:#fde68a;">🐢 <b>NEW:</b> Double-Length 128-Col Stages! Hold <b>[X/RB] / [Shift/F] / [🐢 GRAB]</b> to Pick Up, Carry &amp; Throw Koopa Shells (+⬆ Up-Throw!) · <b>⬇ in Air</b> Ground-Pounds!</span>
            </div>
          </div>
        </div>

        <!-- 8-WORLD STORY MAP OVERLAY (48 PLAYABLE LEVELS + ⭐ CLEAR STARS!) -->
        <div class="mm-stage-overlay" id="mm-worlds-overlay">
          <div class="mm-panel-card">
            <div class="between" style="gap:8px;flex-wrap:wrap;">
              <div>
                <span class="tag tag-gold" id="mm-worlds-stars-tag">⭐ 0 / 48 LEVELS CLEARED</span>
                <h3 style="margin:3px 0 0;font-size:1.06rem;color:#fff8dc;">🌍 8-World Story Adventure (Choose Any World or Boss!)</h3>
              </div>
              <div class="row" style="gap:6px;">
                <button type="button" id="mm-worlds-go-make" class="btn btn-primary btn-xs">🛠️ Make Your Own Level</button>
                <button type="button" id="mm-worlds-close" class="btn btn-ghost btn-xs">▶ Resume Canvas</button>
              </div>
            </div>
            <div class="mm-world-pills" id="mm-world-pills"></div>
            <div id="mm-world-banner" style="padding:7px 10px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);font-size:0.76rem;"></div>
            <div class="mm-stages-grid" id="mm-stages-grid"></div>
          </div>
        </div>

        <!-- COMMUNITY COURSE WORLD OVERLAY -->
        <div class="mm-stage-overlay" id="mm-cw-overlay">
          <div class="mm-panel-card">
            <div class="between" style="gap:8px;flex-wrap:wrap;">
              <div>
                <span class="tag tag-gold" id="mm-cw-status-tag">🌐 COMMUNITY COURSE WORLD</span>
                <h3 style="margin:3px 0 0;font-size:1.06rem;color:#fff8dc;">Play, Like &amp; Remix Player-Created Courses!</h3>
              </div>
              <div class="row" style="gap:5px;flex-wrap:wrap;">
                <select id="mm-cw-sort" class="btn btn-ghost btn-xs" style="padding:3px 7px;">
                  <option value="newest">🕒 Newest</option>
                  <option value="likes">❤️ Most Liked</option>
                  <option value="plays">🎮 Most Played</option>
                </select>
                <button type="button" id="mm-cw-refresh" class="btn btn-ghost btn-xs">🔄 Refresh</button>
                <button type="button" id="mm-cw-build" class="btn btn-gold btn-xs">🛠️ Build &amp; Upload!</button>
                <button type="button" id="mm-cw-close" class="btn btn-ghost btn-xs">✕</button>
              </div>
            </div>
            <div id="mm-cw-list" class="mm-cw-grid"></div>
          </div>
        </div>

        <!-- SLEEK FLOATING ANALOG JOYSTICK + ACTION ARC WITH ⬇ STOMP GROUND-POUND (PLAY MODE ONLY!) -->
        <div class="mm-touch-dock" id="mm-touch-dock">
          <div class="mm-stick-zone" data-mm-stick-zone aria-label="Analog Move Joystick">
            <div class="mm-stick-base" data-mm-stick-base>
              <div class="mm-stick-ring"></div>
              <span class="mm-stick-dir mm-dir-w">◀</span>
              <span class="mm-stick-dir mm-dir-e">▶</span>
              <span class="mm-stick-dir mm-dir-s">▼</span>
              <div class="mm-stick-knob" data-mm-stick-knob></div>
            </div>
          </div>
          <div class="mm-right-arc">
            <button type="button" class="mm-touch-btn is-pound" data-mm-touch="pound" aria-label="Midair Ground-Pound Stomp">⬇<small>STOMP</small></button>
            <button type="button" class="mm-touch-btn is-spin" data-mm-touch="spin" aria-label="Spin Jump on Ground or Twirl in Air">🌀<small>SPIN</small></button>
            <button type="button" class="mm-touch-btn is-run" data-mm-touch="run" aria-label="Run and Grab or Throw Shell">💨<small>RUN/GRAB</small></button>
            <button type="button" class="mm-touch-btn is-jump" data-mm-touch="jump" aria-label="Jump and Wall Jump">⬆<small>JUMP</small></button>
          </div>
        </div>

        <!-- COURSE CLEAR CELEBRATION OVERLAY -->
        <div class="mm-victory-overlay" id="mm-victory-overlay">
          <div class="mm-victory-card">
            <span class="tag tag-gold" id="mm-vic-rank" style="align-self:center;font-size:0.78rem;">🏆 COURSE CLEAR! · S RANK</span>
            <h2 id="mm-vic-title" style="margin:0;color:#fff8dc;font-size:1.22rem;">1-1 Sunny Meadow Stroll</h2>
            <div class="mm-victory-stats">
              <div class="mm-victory-stat">Score<strong id="mm-vic-score">0</strong></div>
              <div class="mm-victory-stat">Coins<strong id="mm-vic-coins">0 🪙</strong></div>
              <div class="mm-victory-stat">Clear Time<strong id="mm-vic-time">0.0s</strong></div>
            </div>
            <div class="row" style="gap:7px;justify-content:center;flex-wrap:wrap;margin-top:4px;">
              <button type="button" id="mm-vic-like" class="btn btn-primary btn-sm mm-hidden">❤️ Like this Course!</button>
              <button type="button" id="mm-vic-next" class="btn btn-gold btn-sm">▶ Next Stage [A]</button>
              <button type="button" id="mm-vic-worlds" class="btn btn-ghost btn-sm">🌍 World Map</button>
              <button type="button" id="mm-vic-edit" class="btn btn-ghost btn-sm">🛠️ Edit Level [Y]</button>
              <button type="button" id="mm-vic-collect" class="btn btn-ghost btn-sm">✓ Collect [X]</button>
            </div>
          </div>
        </div>
      </div>

      <div class="mg-feedback" id="mm-controls-hint" style="text-align:center;font-size:0.72rem;color:#f5e6f8;">
        ▶ PLAY 2P: 🎮 Stick Run · [A] Jump/Wall-Jump · [X/RB] 🐢 Grab/Carry/Throw Shell (+⬆ Up-Throw / +⬇ Drop) · [⬇ in Air] 💥 Ground-Pound · [LB] ✨ Twirl · [B] Warp · [Y] Edit | ⌨️ P1: WASD+Space · [Shift/F] 🐢 Grab/Throw · [Z/E/C] Spin
      </div>
    </div>
  `;

  // DOM Element References
  const canvas = container.querySelector('#mm-canvas');
  const ctx = canvas.getContext('2d');
  const tabMakeBtn = container.querySelector('#mm-tab-make');
  const tabWorldsBtn = container.querySelector('#mm-tab-worlds');
  const tabCwBtn = container.querySelector('#mm-tab-cw');
  const btnQuickEdit = container.querySelector('#mm-btn-quick-edit');
  const playPillsEl = container.querySelector('#mm-play-pills');
  const editToolsEl = container.querySelector('#mm-edit-tools');
  const paletteBarEl = container.querySelector('#mm-palette-bar');
  const titleInputEl = container.querySelector('#mm-title-input');
  const btnTestPlay = container.querySelector('#mm-btn-testplay');
  const btnUpload = container.querySelector('#mm-btn-upload');
  const btnTheme = container.querySelector('#mm-btn-theme');
  const btnBlank = container.querySelector('#mm-btn-blank');
  const btnFloor = container.querySelector('#mm-btn-floor');
  const btnRandom = container.querySelector('#mm-btn-random');
  const btnClear = container.querySelector('#mm-btn-clear');
  const btnUndo = container.querySelector('#mm-btn-undo');
  const btnPanL = container.querySelector('#mm-btn-pan-l');
  const btnPanR = container.querySelector('#mm-btn-pan-r');
  const btnSave = container.querySelector('#mm-btn-save');
  const finishNowBtn = container.querySelector('#mm-finish-now');
  const hudHeartsEl = container.querySelector('#mm-hud-hearts');
  const hudCoinsEl = container.querySelector('#mm-hud-coins');
  const hudScoreEl = container.querySelector('#mm-hud-score');
  const hudTimeEl = container.querySelector('#mm-hud-time');
  const p2SeatEl = container.querySelector('#mm-p2-seat');
  const touchDockEl = container.querySelector('#mm-touch-dock');
  const stickZoneEl = container.querySelector('[data-mm-stick-zone]');
  const stickBaseEl = container.querySelector('[data-mm-stick-base]');
  const stickKnobEl = container.querySelector('[data-mm-stick-knob]');
  const controlsHintEl = container.querySelector('#mm-controls-hint');

  const clearCheckBarEl = container.querySelector('#mm-clearcheck-bar');
  const clearCheckTextEl = container.querySelector('#mm-clearcheck-text');
  const clearCheckBackBtn = container.querySelector('#mm-clearcheck-back');

  const welcomeOverlayEl = container.querySelector('#mm-welcome-overlay');
  const worldsOverlayEl = container.querySelector('#mm-worlds-overlay');
  const worldsStarsTagEl = container.querySelector('#mm-worlds-stars-tag');
  const worldPillsEl = container.querySelector('#mm-world-pills');
  const worldBannerEl = container.querySelector('#mm-world-banner');
  const stagesGridEl = container.querySelector('#mm-stages-grid');

  const cwOverlayEl = container.querySelector('#mm-cw-overlay');
  const cwStatusTagEl = container.querySelector('#mm-cw-status-tag');
  const cwSortEl = container.querySelector('#mm-cw-sort');
  const cwListEl = container.querySelector('#mm-cw-list');

  const vicOverlayEl = container.querySelector('#mm-victory-overlay');
  const vicRankEl = container.querySelector('#mm-vic-rank');
  const vicTitleEl = container.querySelector('#mm-vic-title');
  const vicScoreEl = container.querySelector('#mm-vic-score');
  const vicCoinsEl = container.querySelector('#mm-vic-coins');
  const vicTimeEl = container.querySelector('#mm-vic-time');
  const vicLikeBtn = container.querySelector('#mm-vic-like');
  const vicNextBtn = container.querySelector('#mm-vic-next');
  const vicWorldsBtn = container.querySelector('#mm-vic-worlds');
  const vicEditBtn = container.querySelector('#mm-vic-edit');
  const vicCollectBtn = container.querySelector('#mm-vic-collect');

  let showTouchDock = isTouchInitial;

  // Bind Universal QoL Toolbar BEFORE adding .mg-canvas!
  function togglePause() {
    if (finished || victoryState || openOverlay !== 'none') return paused;
    paused = !paused;
    lastTs = performance.now();
    return paused;
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_mario_maker',
    gameTitle: 'Super Mario Maker 2',
    charId: charDef?.id || '',
    onPauseToggle: togglePause,
    onRestart: () => {
      paused = false;
      if (clearCheck?.active) launchClearCheckStage(clearCheck.stageIdx);
      else if (mode === 'edit') switchMode('play');
      else resetPlayFromEditor({ keepCheckpoint: false });
    },
    extraMenuActions: () => {
      if (mode === 'edit') {
        return [
          {
            label: '🆕 Start Fresh Blank Level',
            cls: 'btn-gold',
            resumeOnClose: true,
            onClick: () => {
              paused = false;
              openOverlay = 'none';
              studioTab = 'make';
              mode = 'edit';
              padEditRequireReleaseA = Boolean(gamepad.getLivePad(0).a);
              applyEditorQuickStart('blank');
            }
          },
          {
            label: '▶ Test Play My Level',
            cls: 'btn-primary',
            style: 'background:linear-gradient(135deg,#16a34a,#15803d);border-color:#86efac;',
            resumeOnClose: true,
            onClick: () => {
              paused = false;
              prevPadA[0] = true;
              switchMode('play');
            }
          },
          {
            label: '🌍 Play 8 Worlds (World Select)',
            cls: 'btn-primary',
            style: 'background:linear-gradient(135deg,#0284c7,#1d4ed8);border-color:#7dd3fc;',
            resumeOnClose: true,
            onClick: () => {
              paused = false;
              openWorldsSelectorClean();
            }
          },
          {
            label: '🌐 Community Course World',
            cls: 'btn-ghost',
            style: 'border-color:rgba(56,189,248,0.65);color:#bae6fd;',
            resumeOnClose: true,
            onClick: () => {
              paused = false;
              openCourseWorldClean();
            }
          }
        ];
      }
      return [
        {
          label: '✏️ Create New Level (Level Editor)',
          cls: 'btn-gold',
          resumeOnClose: true,
          onClick: () => {
            paused = false;
            enterMakeLevelEditor({ freshBlank: true });
          }
        },
        {
          label: '🌍 Play 8 Worlds (World Select)',
          cls: 'btn-primary',
          style: 'background:linear-gradient(135deg,#16a34a,#0284c7);border-color:#86efac;',
          resumeOnClose: true,
          onClick: () => {
            paused = false;
            openWorldsSelectorClean();
          }
        },
        {
          label: '🌐 Community Course World',
          cls: 'btn-ghost',
          style: 'border-color:rgba(56,189,248,0.65);color:#bae6fd;',
          resumeOnClose: true,
          onClick: () => {
            paused = false;
            openCourseWorldClean();
          }
        }
      ];
    },
    onTeamBoost: (pulse) => {
      if (finished || mode !== 'play' || clearCheck?.active) return;
      score += 250;
      players.forEach((p) => {
        p.hearts = Math.min(MAX_PLAYER_HEARTS, p.hearts + 1);
        p.starTimer = Math.max(p.starTimer, 5.5);
        if (!p.big) {
          p.big = true;
          p.y -= 2.5;
          p.h = 35;
        }
      });
      addCallout(`⚡ ${pulse?.fromName || partnerLabel} STAR BOOST!`, p1.x, p1.y - 34, '#fde047', 17);
      screenAuraFlash('gold');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.36, 18);
      sfxPowerup();
    }
  });

  canvas.classList.add('mg-canvas');
  applyGameOrientation('landscape');

  // =========================================================================
  // RENDER 8-WORLD STORY MAP & COMMUNITY COURSE WORLD PANELS
  // =========================================================================
  function countTotalClearedLevels() {
    let n = 0;
    MARIO_WORLDS.forEach((w) => {
      w.levels.forEach((l) => {
        if (worldProgress[l.id]?.cleared) n += 1;
      });
    });
    return n;
  }

  function renderWorldsMapPanel() {
    if (!worldPillsEl || !stagesGridEl) return;
    const totalCleared = countTotalClearedLevels();
    if (worldsStarsTagEl) {
      worldsStarsTagEl.textContent = `⭐ ${totalCleared} / ${TOTAL_MARIO_LEVELS} LEVELS CLEARED`;
    }

    worldPillsEl.innerHTML = MARIO_WORLDS.map((w, idx) => {
      const wCleared = w.levels.filter((l) => worldProgress[l.id]?.cleared).length;
      return `
        <button type="button" class="mm-world-pill ${idx === selectedWorldIdx ? 'is-active' : ''}" data-mm-world-idx="${idx}" title="World ${w.worldNum}: ${esc(w.name)}">
          <span style="font-size:1.15rem;line-height:1;">${w.icon}</span>
          <span>W${w.worldNum}</span>
          <span style="font-size:0.58rem;color:#fde047;">${wCleared}/6 ⭐</span>
        </button>`;
    }).join('');

    const curW = MARIO_WORLDS[selectedWorldIdx] || MARIO_WORLDS[0];
    if (worldBannerEl) {
      worldBannerEl.innerHTML = `
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div>
            <strong style="color:${curW.accent};font-size:0.9rem;">${curW.icon} World ${curW.worldNum}: ${esc(curW.name)}</strong>
            <span style="color:#cbd5e1;margin-left:8px;">${esc(curW.tagline)}</span>
          </div>
          <span class="tag tag-crimson" style="font-size:0.66rem;">👑 Boss ${curW.worldNum}-6: ${curW.boss.icon} ${esc(curW.boss.name)} (${curW.boss.hp} HP)</span>
        </div>`;
    }

    stagesGridEl.innerHTML = curW.levels
      .map((lvl, si) => {
        const cleared = Boolean(worldProgress[lvl.id]?.cleared);
        const bestScore = worldProgress[lvl.id]?.bestScore || 0;
        return `
          <button type="button" class="mm-stage-card ${lvl.isBoss ? 'is-boss' : ''} ${cleared ? 'is-cleared' : ''} ${si === selectedStageIdx ? 'is-selected' : ''}" data-mm-stage-idx="${si}">
            <div class="between" style="width:100%;font-size:0.7rem;">
              <span style="font-weight:900;color:${lvl.isBoss ? '#fde047' : curW.accent};">${esc(lvl.code)}${lvl.isBoss ? ' · BOSS' : ''}</span>
              <span>${cleared ? '⭐ CLEARED' : lvl.isBoss ? '👑 FIGHT' : '▶ PLAY'}</span>
            </div>
            <div style="font-size:0.82rem;font-weight:900;color:#fff8dc;">${esc(lvl.shortName)}</div>
            <div style="font-size:0.65rem;color:#cbd5e1;">
              ${lvl.isBoss ? `${lvl.boss.icon} ${lvl.boss.hp} HP · ${esc(lvl.boss.hint.slice(0, 44))}` : bestScore ? `Best: ${bestScore} pts` : '5 Regular + Boss Adventure'}
            </div>
          </button>`;
      })
      .join('');
  }

  function renderCourseWorldPanel() {
    if (!cwListEl) return;
    if (cwStatusTagEl) {
      cwStatusTagEl.textContent = courseWorldLoading
        ? '🌐 LOADING COURSE WORLD…'
        : courseWorldOnline
        ? `🌐 COURSE WORLD · 📡 ONLINE (${courseWorldList.length} Courses)`
        : `🌐 COURSE WORLD · 💾 LOCAL CACHE (${courseWorldList.length} Courses)`;
    }

    const sorted = [...courseWorldList].sort((a, b) => {
      if (courseWorldSort === 'likes') return (Number(b.likes) || 0) - (Number(a.likes) || 0);
      if (courseWorldSort === 'plays') return (Number(b.plays) || 0) - (Number(a.plays) || 0);
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });

    if (!sorted.length) {
      cwListEl.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:24px 12px;color:#cbd5e1;">
          <div style="font-size:2rem;">🌟</div>
          <div style="font-weight:900;color:#fef08a;margin:4px 0;">No Community Courses Uploaded Yet!</div>
          <div style="font-size:0.76rem;margin-bottom:10px;">Build your first level in 🛠️ Make Level, beat the Clear-Check from Start + every Checkpoint, and publish it here!</div>
          <button type="button" class="btn btn-gold btn-sm" data-mm-cw-empty-make>🛠️ Start Making First Course!</button>
        </div>`;
      return;
    }

    cwListEl.innerHTML = sorted
      .map((c) => {
        const th = getThemeDef(c.theme);
        const plays = Number(c.plays) || 0;
        const clears = Number(c.clears) || 0;
        const clearRate = plays > 0 ? `${Math.round((clears / plays) * 100)}% (${clears}/${plays})` : 'NEW!';
        const wrText = c.wrTimeMs ? `🏆 WR ${formatMsShort(c.wrTimeMs)} (${esc(String(c.wrHolder || c.author || 'Maker').slice(0, 12))})` : '🏆 Open WR';
        const cps = Number(c.checkpoints) || 0;
        return `
          <div class="mm-cw-card">
            <div class="between" style="gap:6px;">
              <strong style="color:#fef08a;font-size:0.86rem;">${esc(c.title || 'Untitled Course')}</strong>
              <span class="tag tag-gold" style="font-size:0.62rem;">${esc(th.short)}</span>
            </div>
            <div class="mm-cw-meta">
              <span>✍️ <b>${esc(c.author || 'Maker')}</b></span>
              <span>🎯 ${clearRate}</span>
              <span>🚩 ${cps} CP</span>
              <span>❤️ ${Number(c.likes) || 0}</span>
            </div>
            <div style="font-size:0.67rem;color:#9cf5d2;">${wrText}</div>
            <div class="row" style="gap:6px;margin-top:2px;">
              <button type="button" class="btn btn-gold btn-xs" data-mm-cw-play="${esc(c.id)}">▶ Play Course</button>
              <button type="button" class="btn btn-ghost btn-xs" data-mm-cw-remix="${esc(c.id)}">✏️ Remix Copy</button>
            </div>
          </div>`;
      })
      .join('');
  }

  // =========================================================================
  // UI SYNCHRONIZATION HELPERS
  // =========================================================================
  function hideVictoryOverlay() {
    vicOverlayEl?.classList.remove('is-open');
  }

  function openVictoryOverlay(v) {
    victoryState = v;
    releaseAllTouchPlay();
    if (vicRankEl) vicRankEl.textContent = `🏆 COURSE CLEAR! · ${v.grade.rank} RANK (${v.grade.title})`;
    if (vicTitleEl) vicTitleEl.textContent = courseName;
    if (vicScoreEl) vicScoreEl.textContent = String(v.total);
    if (vicCoinsEl) vicCoinsEl.textContent = `${v.coins} 🪙`;
    if (vicTimeEl) vicTimeEl.textContent = formatMsShort(v.runTimeMs);

    const isCw = activeSource.type === 'course_world' && activeSource.course;
    if (vicLikeBtn) {
      vicLikeBtn.classList.toggle('mm-hidden', !isCw);
      vicLikeBtn.disabled = Boolean(activeSource.liked);
      vicLikeBtn.textContent = activeSource.liked ? '💖 Course Liked!' : '❤️ Like this Course!';
    }
    if (vicNextBtn) {
      if (activeSource.type === 'world') {
        const hasNext = !(activeSource.worldIdx === MARIO_WORLDS.length - 1 && activeSource.stageIdx === 5);
        vicNextBtn.textContent = hasNext ? '▶ Next Stage [A]' : '🏆 Back to 1-1 [A]';
      } else if (isCw) {
        vicNextBtn.textContent = '🌐 More Courses [A]';
      } else {
        vicNextBtn.textContent = '▶ Replay [A]';
      }
    }
    vicOverlayEl?.classList.add('is-open');
    syncToolbarUi();
  }

  function syncToolbarUi() {
    const isEdit = mode === 'edit';
    const isClearChecking = Boolean(clearCheck?.active);

    tabMakeBtn?.classList.toggle('btn-gold', studioTab === 'make' && isEdit);
    tabMakeBtn?.classList.toggle('btn-ghost', !(studioTab === 'make' && isEdit));
    tabWorldsBtn?.classList.toggle('btn-gold', studioTab === 'worlds' || openOverlay === 'worlds');
    tabWorldsBtn?.classList.toggle('btn-ghost', !(studioTab === 'worlds' || openOverlay === 'worlds'));
    tabCwBtn?.classList.toggle('btn-gold', studioTab === 'course_world' || openOverlay === 'course_world');
    tabCwBtn?.classList.toggle('btn-ghost', !(studioTab === 'course_world' || openOverlay === 'course_world'));

    playPillsEl?.classList.toggle('mm-hidden', isEdit);
    editToolsEl?.classList.toggle('mm-hidden', !isEdit);
    paletteBarEl?.classList.toggle('mm-hidden', !isEdit);

    if (btnQuickEdit) {
      btnQuickEdit.textContent = isClearChecking ? '✏️ Cancel Check' : '🛠️ Edit [Y]';
    }
    if (titleInputEl && document.activeElement !== titleInputEl) {
      titleInputEl.value = courseName;
    }
    if (btnTheme) btnTheme.textContent = getThemeDef(courseTheme).short;
    if (btnUndo) btnUndo.textContent = `↩️ ${undoStack.length}`;
    if (btnSave) btnSave.textContent = `💾 S${activeSlotIdx + 1}`;
    if (btnUpload) {
      const cps = getEditorCheckpoints(editorGrid).length;
      btnUpload.textContent = isClearCheckVerifiedNow()
        ? '☁️ Upload ✅'
        : cps > 0
        ? `☁️ Check (${1 + cps}) & Upload`
        : '☁️ Upload Level';
    }

    paletteBarEl?.querySelectorAll('[data-mm-tile]').forEach((b) => {
      const tid = Number(b.getAttribute('data-mm-tile'));
      b.classList.toggle('is-active', tid === selectedTile);
    });

    welcomeOverlayEl?.classList.toggle('is-open', openOverlay === 'welcome');
    worldsOverlayEl?.classList.toggle('is-open', openOverlay === 'worlds');
    cwOverlayEl?.classList.toggle('is-open', openOverlay === 'course_world');

    if (clearCheckBarEl) {
      clearCheckBarEl.classList.toggle('is-open', isClearChecking && mode === 'play');
      if (isClearChecking && clearCheckTextEl) {
        const st = clearCheck.stages[clearCheck.stageIdx];
        if (clearCheck.uploading) {
          clearCheckTextEl.textContent = '☁️ ALL CHECKS PASSED! Publishing to Course World…';
        } else if (clearCheck.transitionTimer > 0) {
          const nextSt = clearCheck.stages[clearCheck.stageIdx + 1];
          clearCheckTextEl.textContent = `✅ ${st.label} CLEAR! Next: Beat from ${nextSt?.label || 'GOAL'}!`;
        } else if (clearCheck.failTimer > 0) {
          clearCheckTextEl.textContent = `💥 FAILED (${st.label}) — Retrying Clear-Check…`;
        } else {
          clearCheckTextEl.textContent = `🏁 CLEAR CHECK ${clearCheck.stageIdx + 1}/${st.total}: Beat from ${st.label} without dying!`;
        }
      }
    }

    const touchVisible = showTouchDock && mode === 'play' && openOverlay === 'none' && !victoryState;
    touchDockEl?.classList.toggle('is-visible', touchVisible);
    if (!touchVisible) releaseAllTouchPlay();

    if (controlsHintEl) {
      controlsHintEl.textContent = isEdit
        ? '🛠️ MAKE LEVEL (128 Cols): Click/Drag Paint · Right-Click Erase · Drag Top Minimap or Wheel/◀▶ Pan · 0–9 Tiles · Max 2 🚩 Checkpoints | 🎮 Xbox: Stick · [A] Paint · [B] Erase · [LB/RB] Tile · [LT/RT] Fast Pan · [Y] Test Play!'
        : `▶ PLAY 2P: 🎮 Stick Run · [A] Jump/Wall-Jump · [X/RB] 🐢 Grab/Carry/Throw Shell (+⬆ Up-Throw / +⬇ Drop) · [⬇ in Air] 💥 Ground-Pound · [LB] ✨ Twirl · [B] Warp · [Y] Edit | ⌨️ P1: WASD+Space · [Shift/F] 🐢 Grab/Throw · [S in Air] Stomp · [Z/E/C] Spin | P2: Arrows+Enter · [RShift/./RCtrl] 🐢 Grab/Throw`;
    }
  }

  function collectAndComplete() {
    if (finished) return;
    finished = true;
    const clearedTotal = Math.max(coursesClearedCount, countTotalClearedLevels());
    const baseScore = victoryState ? victoryState.total : score + coins * 50 + coursesClearedCount * 600;
    const won = Boolean(victoryState || coursesClearedCount > 0 || score >= 800);
    const pct = clamp(
      Math.round((won ? 78 : 56) + Math.min(18, baseScore / 260) + Math.min(6, coursesClearedCount * 4)),
      50,
      100
    );
    const grade = gradeFromScore(pct);
    const summary = `Super Mario Maker 2 · ${courseName} · ${clearedTotal}/48 World Stars · ${coins} coins · ${baseScore} pts`;
    cleanupMarioMakerCoop();
    onComplete?.({
      pct,
      grade,
      streak: Math.max(coursesClearedCount, coins),
      coopBonus: true,
      won,
      outcomeSummary: summary,
      practiceMode: Boolean(getMinigameAssists().practiceMode)
    });
  }

  function advanceAfterVictory() {
    hideVictoryOverlay();
    if (activeSource.type === 'world') {
      let wi = activeSource.worldIdx;
      let si = activeSource.stageIdx + 1;
      if (si >= 6) {
        si = 0;
        wi = (wi + 1) % MARIO_WORLDS.length;
      }
      loadWorldStage(wi, si, { startPlay: true });
    } else if (activeSource.type === 'course_world') {
      openHubTab('course_world');
    } else {
      resetPlayFromEditor({ keepCheckpoint: false });
    }
  }

  // =========================================================================
  // EDITOR TILE PAINTING (MAX 2 CHECKPOINTS + SINGLE GOAL + DIRTY INVALIDATE)
  // =========================================================================
  function paintTileAt(col, row, tileId) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
    if (editorGrid[row][col] === tileId) return false;

    if (tileId === T_GOAL) {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (editorGrid[r][c] === T_GOAL) editorGrid[r][c] = T_EMPTY;
        }
      }
    } else if (tileId === T_CHECKPOINT) {
      const existing = getEditorCheckpoints(editorGrid);
      if (existing.length >= MAX_CHECKPOINTS) {
        const oldest = existing[0];
        editorGrid[oldest.row][oldest.col] = T_EMPTY;
        showStatus(`🚩 Max ${MAX_CHECKPOINTS} Checkpoints! Moved oldest flag here.`, 2.0);
      }
    }

    editorGrid[row][col] = tileId;
    invalidateClearCheck();
    sfxPaint(tileId === T_EMPTY);
    const wx = col * TILE + TILE * 0.5;
    const wy = row * TILE + TILE * 0.5;
    const meta = PALETTE_TILES.find((t) => t.id === tileId);
    spawnParticles(wx, wy, meta?.col || '#fde047', 5, 'spark');
    return true;
  }

  function selectPaletteTile(tileId) {
    const idx = PALETTE_TILES.findIndex((t) => t.id === tileId);
    if (idx < 0) return;
    selectedTile = PALETTE_TILES[idx].id;
    audio.playClick();
    syncToolbarUi();
    const btn = paletteBarEl?.querySelector(`[data-mm-tile="${selectedTile}"]`);
    btn?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }

  function stepPaletteTile(delta) {
    const cur = PALETTE_TILES.findIndex((t) => t.id === selectedTile);
    const next = (cur + delta + PALETTE_TILES.length) % PALETTE_TILES.length;
    selectPaletteTile(PALETTE_TILES[next].id);
  }

  // =========================================================================
  // PHYSICS COLLISION, GROUND-POUND SMASH & BLOCK INTERACTIONS
  // =========================================================================
  function isSolidTile(t) {
    return (
      t === T_GROUND ||
      t === T_BRICK ||
      t === T_QBLOCK ||
      t === T_PIPE ||
      t === T_POWER ||
      t === T_FIREBAR ||
      t === T_SPRING ||
      t === T_ICE ||
      t === T_USED
    );
  }

  function isWallSlideTile(t) {
    return (
      t === T_GROUND ||
      t === T_BRICK ||
      t === T_QBLOCK ||
      t === T_PIPE ||
      t === T_POWER ||
      t === T_ICE ||
      t === T_USED
    );
  }

  function tileAt(c, r) {
    if (c < 0 || c >= COLS) return T_GROUND;
    if (r < 0 || r >= ROWS) return T_EMPTY;
    return playGrid[r][c];
  }

  function triggerBlockBump(col, row, actor, { fromAbove = false } = {}) {
    const t = tileAt(col, row);
    const key = `${row},${col}`;
    const bx = col * TILE + TILE * 0.5;
    const by = row * TILE + TILE * 0.5;

    if (!fromAbove) {
      enemies.forEach((en) => {
        if (en.state === 'dead' || en.state === 'squished' || en.state === 'held') return;
        if (Math.abs(en.x - bx) < TILE * 0.72 && Math.abs(en.y + en.h * 0.5 - row * TILE) < 18) {
          en.state = 'dead';
          en.vy = -340;
          score += 200;
          stomps += 1;
          addCallout('💥 BUMP KO +200!', en.x, en.y - 18, '#fde047');
          spawnParticles(en.x, en.y, '#fde047', 10, 'spark');
          sfxStomp(2);
        }
      });
    }

    if (t === T_QBLOCK || t === T_POWER) {
      playGrid[row][col] = T_USED;
      bumpMap.set(key, { t: 1 });
      const wantsPower = t === T_POWER || !actor.big;
      if (wantsPower) {
        const spawnStar = t === T_POWER && actor.big;
        items.push({
          kind: spawnStar ? 'star' : 'mushroom',
          x: bx + (fromAbove ? actor.facing * 18 : 0),
          y: row * TILE - (fromAbove ? 22 : 14),
          vx: (fromAbove ? actor.facing : 1) * (spawnStar ? 140 : 95),
          vy: fromAbove ? -260 : spawnStar ? -320 : -150,
          r: 13,
          emerge: fromAbove ? 0 : 0.22
        });
        audio.playSpark();
        addCallout(
          spawnStar ? '⭐ STAR!' : fromAbove ? '💥 POUND POWER-UP!' : '🍄 POWER-UP!',
          bx,
          row * TILE - 26,
          spawnStar ? '#fde047' : '#ff85c0'
        );
      } else {
        coins += 1;
        score += 100;
        sfxCoin();
        spawnParticles(bx, row * TILE - 12, '#fde047', 8, 'spark');
        addCallout(fromAbove ? '💥 +100 🪙' : '+100 🪙', bx, row * TILE - 20, '#fef08a');
      }
    } else if (t === T_BRICK) {
      if (actor.big || actor.starTimer > 0 || fromAbove) {
        playGrid[row][col] = T_EMPTY;
        score += 50;
        sfxBrickSmash();
        screenPunch();
        const th = getThemeDef(courseTheme);
        spawnParticles(bx, by, th.brickA, 12, 'brick');
        addCallout(fromAbove ? '💥 POUND SMASH +50' : '🧱 SMASH +50', bx, by - 14, '#fdba74', 13);
      } else {
        bumpMap.set(key, { t: 1 });
        sfxBump();
        spawnParticles(bx, row * TILE + TILE, '#fef3c7', 4, 'spark');
      }
    } else if (t === T_USED || t === T_GROUND || t === T_ICE) {
      sfxBump();
    }
  }

  function executeGroundPoundImpact(p, impactY) {
    screenPunch();
    sfxGroundPoundLand();
    gamepad.rumble?.('heavy');
    spawnShockwave(p.x, impactY, '#fde047', 82);
    spawnShockwave(p.x, impactY, '#fb923c', 50);
    spawnParticles(p.x, impactY, '#fde047', 14, 'spark');
    spawnParticles(p.x, impactY, '#ffffff', 9, 'dust');

    // Squash any enemy within smash radius!
    let smashed = 0;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const en = enemies[i];
      if (en.state === 'dead' || en.state === 'squished' || en.state === 'held') continue;
      if (Math.abs(en.x - p.x) < 82 && Math.abs(en.y - impactY) < 62) {
        en.state = 'dead';
        en.vy = -360;
        en.vx = (en.x >= p.x ? 1 : -1) * 165;
        smashed += 1;
        score += 200;
        stomps += 1;
        spawnParticles(en.x, en.y, '#fde047', 12, 'spark');
        addCallout('💥 POUND KO +200!', en.x, en.y - 22, '#fde047', 15);
      }
    }
    if (smashed > 0) sfxStomp(smashed + 2);

    // Shockwave stagger on nearby grounded boss!
    if (activeBoss && activeBoss.awake && !activeBoss.defeated && activeBoss.invuln <= 0) {
      if (Math.abs(activeBoss.x - p.x) < 92 && Math.abs(activeBoss.y + activeBoss.h * 0.5 - impactY) < 54) {
        damageBoss(activeBoss, 1, p, true);
      }
    }

    p.poundState = 'land';
    p.poundT = 0.085;
    p.poundCooldown = 0.14;
    p.poundTrail = [];
    p.squashX = 1.46;
    p.squashY = 0.56;
  }

  // =========================================================================
  // 🐢 AUTHENTIC KOOPA SHELL PICKUP, CARRY, FRONT-SHIELD, KICK & UP-THROW!
  // =========================================================================
  function findNearbyIdleShell(p, maxDistX = 48, maxDistY = 38) {
    if (!p || p.bubble) return null;
    let best = null;
    let bestD = Infinity;
    for (const en of enemies) {
      if (en.kind !== 'koopa' || en.state !== 'shell' || en.shellGrace > 0) continue;
      const dx = Math.abs(en.x - p.x);
      const dy = Math.abs(en.y - p.y);
      if (dx <= maxDistX && dy <= maxDistY) {
        const d = dx + dy * 1.2;
        if (d < bestD) {
          bestD = d;
          best = en;
        }
      }
    }
    return best;
  }

  function syncHeldShellPosition(p) {
    const en = p?.heldShell;
    if (!en) return;
    if (en.state !== 'held' || en.holder !== p) {
      p.heldShell = null;
      p.heldViaHold = false;
      p.heldTime = 0;
      return;
    }
    en.x = clamp(p.x + p.facing * 20, 14, WORLD_W - 14);
    en.y = p.y - 4 + (p.crouching ? 4 : 0);
    en.vx = p.vx;
    en.vy = p.vy;
  }

  function pickupShell(p, en, { viaHold = false } = {}) {
    if (!p || !en || en.kind !== 'koopa' || en.state !== 'shell') return false;
    if (p.heldShell || p.bubble || p.poundState !== 'none' || p.grabCooldown > 0) return false;
    en.state = 'held';
    en.holder = p;
    en.upThrown = false;
    en.vx = 0;
    en.vy = 0;
    en.shellGrace = 0;
    p.heldShell = en;
    p.heldViaHold = Boolean(viaHold);
    p.heldTime = 0;
    p.squashX = 1.18;
    p.squashY = 0.86;
    syncHeldShellPosition(p);
    sfxShellGrab();
    spawnShockwave(en.x, en.y, '#4ade80', 34);
    spawnParticles(en.x, en.y, '#fde047', 10, 'spark');
    addCallout('🐢 GRABBED!', en.x, en.y - 24, '#86efac', 14);
    return true;
  }

  function releaseHeldShell(p, { up = false, down = false, gentleDrop = false } = {}) {
    const en = p?.heldShell;
    if (!en) return false;
    p.heldShell = null;
    p.heldViaHold = false;
    p.heldTime = 0;
    p.grabCooldown = 0.18;
    en.holder = null;
    en.kickCombo = 0;

    if (en.state !== 'held') return false;

    const dir = p.facing || 1;
    // Prevent spawning embedded inside a solid wall right in front of the player!
    let launchX = clamp(p.x + dir * 20, 16, WORLD_W - 16);
    const probeCol = Math.floor((launchX + dir * (en.w * 0.45)) / TILE);
    const probeRow = Math.floor(p.y / TILE);
    if (isSolidTile(tileAt(probeCol, probeRow))) {
      launchX = clamp(p.x + dir * 6, 16, WORLD_W - 16);
    }

    if (gentleDrop || down) {
      en.state = 'shell';
      en.upThrown = false;
      en.x = launchX;
      en.y = p.y + p.h * 0.5 - en.h * 0.5;
      en.vx = 0;
      en.vy = -45;
      en.shellGrace = 0.34;
      sfxBump();
      spawnParticles(en.x, en.y, '#86efac', 6, 'dust');
      if (!gentleDrop) addCallout('🐢 SET DOWN', en.x, en.y - 22, '#bbf7d0', 13);
      return true;
    }

    if (up) {
      // Authentic Super Mario World UP-THROW! Snipes overhead ? blocks, bricks & flying hazards!
      en.state = 'sliding';
      en.upThrown = true;
      en.x = clamp(p.x + dir * 8, 16, WORLD_W - 16);
      en.y = Math.max(20, p.y - p.h * 0.5 - 6);
      en.vx = clamp(p.vx * 0.5 + dir * 48, -195, 195);
      en.vy = -695;
      en.shellGrace = 0.32;
      p.squashX = 0.84;
      p.squashY = 1.24;
      sfxShellThrow(true);
      spawnShockwave(en.x, en.y, '#fde047', 42);
      spawnParticles(en.x, en.y, '#4ade80', 12, 'spark');
      addCallout('🐢⬆ UP-THROW!', en.x, en.y - 26, '#fde047', 15);
      return true;
    }

    // Crisp forward Shell Throw / Kick!
    en.state = 'sliding';
    en.upThrown = false;
    en.x = launchX;
    en.y = p.y + 2;
    en.vx = dir * (425 + Math.min(95, Math.abs(p.vx) * 0.35));
    en.vy = -68;
    en.shellGrace = 0.28;
    p.squashX = 1.22;
    p.squashY = 0.84;
    sfxShellThrow(false);
    spawnShockwave(en.x, en.y, '#4ade80', 38);
    spawnParticles(en.x, en.y, '#86efac', 10, 'spark');
    addCallout('🐢 SHELL THROW!', en.x, en.y - 22, '#86efac', 15);
    return true;
  }

  function updatePlayerHeldShellControl(p, ctrl, dt) {
    p.grabCooldown = Math.max(0, p.grabCooldown - dt);
    p.grabHoldActive = Boolean(ctrl.grabHold);

    if (p.heldShell) {
      if (!enemies.includes(p.heldShell) || p.heldShell.state !== 'held') {
        p.heldShell = null;
        p.heldViaHold = false;
        p.heldTime = 0;
        return;
      }
      p.heldTime += dt;
      // If picked up via tap AND the player keeps holding Grab/Run past 0.26s, smoothly promote to Hold-to-Carry!
      if (!p.heldViaHold && ctrl.grabHold && p.heldTime >= 0.26) {
        p.heldViaHold = true;
      }
      // Throw/Kick on button release (Hold mode) OR second tap (Tap mode)!
      const releasedHold = p.heldViaHold && !ctrl.grabHold;
      const tappedToThrow = ctrl.grabTap && p.heldTime > 0.08;
      if (releasedHold || tappedToThrow) {
        releaseHeldShell(p, { up: Boolean(ctrl.upHeld), down: Boolean(ctrl.crouch) });
      }
    } else if (ctrl.grabTap && p.grabCooldown <= 0 && p.poundState === 'none') {
      const nearShell = findNearbyIdleShell(p);
      if (nearShell) {
        pickupShell(p, nearShell, { viaHold: false });
      }
    }
  }

  function enterBubble(p, { isKo = false, duration = 0.42, silent = false } = {}) {
    if (p.bubble || goalSlide || victoryState) return;
    if (p.heldShell) releaseHeldShell(p, { gentleDrop: true });
    p.bubble = true;
    p.bubbleKo = isKo;
    p.bubbleTimer = 0;
    p.rescueLockT = duration;
    p.vx = 0;
    p.vy = 0;
    p.isSpinJumping = false;
    p.twirlT = 0;
    p.poundState = 'none';
    p.poundT = 0;
    p.poundTrail = [];
    p.wallSlideDir = 0;
    p.wallCoyoteT = 0;
    p.wallJumpLockT = 0;
    p.crouching = false;
    p.y = clamp(p.y, 44, H - 72);
    spawnShockwave(p.x, p.y, isKo ? '#fda4af' : '#fbcfe8', 48);
    if (!silent) {
      sfxBubblePop();
      addCallout(isKo ? `🫧 ${p.name.slice(0, 6)} KO! 4s BUBBLE` : '🫧 BUBBLE WARP!', p.x, p.y - 26, isKo ? '#fda4af' : '#fbcfe8', 14);
    }
  }

  function hurtPlayer(p, { fromPit = false } = {}) {
    if (p.bubble || goalSlide || victoryState) return;
    if (!fromPit && (p.invuln > 0 || p.starTimer > 0)) return;
    if (p.heldShell) releaseHeldShell(p, { gentleDrop: true });

    // Clear-Check Mode: Pit falls or losing all hearts immediately retry Clear-Check stage!
    if (clearCheck?.active) {
      if (fromPit) {
        p.hearts = 0;
        handleClearCheckDeath('Pit Fall');
        return;
      }
      if (p.big) {
        p.big = false;
        p.y += 2.5;
        p.h = 30;
        p.invuln = 1.8;
        p.vy = -280;
        sfxHurt();
        screenPunch();
        addCallout('🛡️ SHIELD SAVED!', p.x, p.y - 26, '#fde047');
        return;
      }
      p.hearts = Math.max(0, p.hearts - 1);
      sfxHurt();
      screenPunch();
      if (p.hearts <= 0) {
        handleClearCheckDeath('0 Hearts');
      } else {
        p.invuln = 1.8;
        p.vy = -270;
        addCallout(`💔 ${p.hearts}/${MAX_PLAYER_HEARTS} ❤️`, p.x, p.y - 26, '#fda4af', 15);
      }
      return;
    }

    // Normal 2P Co-Op Play: Individual 3 Hearts + 4s KO Rescue Bubble if partner is alive!
    if (!fromPit && p.big) {
      p.big = false;
      p.y += 2.5;
      p.h = 30;
      p.invuln = 1.8;
      p.vy = -280;
      sfxHurt();
      screenPunch();
      addCallout('🛡️ SHIELD SAVED!', p.x, p.y - 26, '#fde047');
      spawnParticles(p.x, p.y, '#ff85c0', 10, 'spark');
      return;
    }

    p.hearts = Math.max(0, p.hearts - 1);
    sfxHurt();
    screenPunch();

    if (p.hearts > 0) {
      if (fromPit) {
        enterBubble(p, { isKo: false, duration: 0.42, silent: true });
        addCallout(`🫧 PIT SAVE! ${'❤️'.repeat(p.hearts)}`, p.x, Math.min(H - 64, p.y - 24), '#fda4af', 15);
      } else {
        p.invuln = 1.85;
        p.vy = -275;
        p.poundState = 'none';
        p.squashX = 1.25;
        p.squashY = 0.78;
        addCallout(`💔 ${p.name.slice(0, 6)} ${'❤️'.repeat(p.hearts)}`, p.x, p.y - 26, '#fda4af', 15);
      }
      return;
    }

    // Player reached 0 hearts -> Check if partner is still alive!
    const partner = p === p1 ? p2 : p1;
    if (partner.hearts > 0) {
      enterBubble(p, { isKo: true, duration: 4.0 });
    } else {
      // Both players are down!
      teamDownTimer = 1.65;
      audio.playArcadeFoley('defeat_sting');
    }
  }

  function popBubble(p) {
    if (!p.bubble) return;
    const wasKo = p.bubbleKo;
    p.bubble = false;
    p.bubbleKo = false;
    if (wasKo || p.hearts <= 0) p.hearts = MAX_PLAYER_HEARTS;
    p.vy = -310;
    p.invuln = 1.8;
    p.isSpinJumping = false;
    p.twirlT = 0;
    p.twirlsLeft = 2;
    p.poundState = 'none';
    p.wallSlideDir = 0;
    p.wallCoyoteT = 0;
    p.wallJumpLockT = 0;
    p.squashX = 1.3;
    p.squashY = 0.72;
    sfxBubblePop();
    spawnShockwave(p.x, p.y, wasKo ? '#4ade80' : '#fbcfe8', 50);
    spawnParticles(p.x, p.y, wasKo ? '#fde047' : '#fbcfe8', 14, 'spark');
    addCallout(wasKo ? '✨ REVIVED ❤️❤️❤️!' : '✨ RESCUED!', p.x, p.y - 28, '#9cf5d2', 15);
  }

  function triggerFlagpoleClear(winner, poleCol, poleRow) {
    if (goalSlide || victoryState) return;
    players.forEach((pl) => {
      if (pl.heldShell) releaseHeldShell(pl, { gentleDrop: true });
    });
    const poleX = poleCol * TILE + TILE * 0.5;
    const poleBotY = poleRow * TILE + TILE;
    const poleTopY = Math.max(TILE * 1.5, poleBotY - TILE * 5.2);
    const heightRatio = clamp((poleBotY - winner.y) / Math.max(40, poleBotY - poleTopY), 0, 1);
    const poleBonus = Math.round(200 + heightRatio * 800);
    score += poleBonus;

    // Special Clear-Check Flow!
    if (clearCheck?.active) {
      const stageMs = Math.max(400, performance.now() - clearCheck.stageStartTs);
      clearCheck.totalMs += stageMs;
      const curSt = clearCheck.stages[clearCheck.stageIdx];
      audio.playSuccess();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 24);
      screenAuraFlash('gold');

      if (clearCheck.stageIdx + 1 < clearCheck.stages.length) {
        clearCheck.transitionTimer = 1.35;
        const nextSt = clearCheck.stages[clearCheck.stageIdx + 1];
        addCallout(`✅ ${curSt.label} CLEAR!`, poleX, Math.max(52, winner.y - 38), '#4ade80', 19);
        showStatus(`✅ ${curSt.label} Clear! Now beat from ${nextSt.label}!`, 2.6);
        syncToolbarUi();
      } else {
        // ALL CLEAR CHECKS PASSED (Start + Every Checkpoint)!
        clearCheckVerifiedHash = computeGridHash(clearCheck.gridSnapshot, clearCheck.theme);
        clearCheckTimeMs = Math.max(1000, Math.round(clearCheck.totalMs));
        clearCheck.uploading = true;
        addCallout('🏆 ALL CLEAR CHECKS PASSED!', poleX, Math.max(52, winner.y - 40), '#fde047', 20);
        syncToolbarUi();
        uploadVerifiedCourseToServer({
          title: clearCheck.title,
          author: clearCheck.author,
          theme: clearCheck.theme,
          grid: clearCheck.gridSnapshot,
          checkpoints: clearCheck.checkpoints,
          clearTimeMs: clearCheckTimeMs
        });
      }
      return;
    }

    coursesClearedCount += 1;
    goalSlide = {
      timer: 0,
      winner,
      poleX,
      poleTopY,
      poleBotY,
      startY: clamp(winner.y, poleTopY + 12, poleBotY - 18),
      bonus: poleBonus,
      fwCount: 0
    };
    winner.x = poleX - 8;
    winner.vx = 0;
    winner.vy = 0;
    winner.isSpinJumping = false;
    winner.twirlT = 0;
    winner.poundState = 'none';
    winner.wallSlideDir = 0;
    winner.bubble = false;
    const other = winner === p1 ? p2 : p1;
    if (other.bubble) other.bubble = false;
    audio.playArcadeFoley('victory_fanfare');
    gamepad.rumble?.('trophy');
    screenAuraFlash('gold');
    burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 32);
    addCallout(
      heightRatio > 0.75 ? `★ TOP OF POLE +${poleBonus}!` : `🏁 FLAGPOLE +${poleBonus}!`,
      poleX,
      Math.max(46, winner.y - 36),
      '#fde047',
      20
    );
  }

  // =========================================================================
  // SMART CO-OP AI CONTROLLER FOR P2 (BOSS-AWARE + GROUND-POUND CAPABLE!)
  // =========================================================================
  function computeAiControlsForP2(dt) {
    const out = {
      moveX: 0,
      jumpDown: false,
      jumpPressed: false,
      sprint: false,
      spinPressed: false,
      spinDown: false,
      twirlPressed: false,
      poundPressed: false,
      crouch: false,
      grabHold: false,
      grabTap: false,
      upHeld: false
    };
    p2.aiJumpCd = Math.max(0, p2.aiJumpCd - dt);

    if (p2.bubble) {
      if (!p2.bubbleKo && Math.hypot(p1.x - p2.x, p1.y - p2.y) < 62 && !p1.bubble) {
        out.jumpPressed = true;
      }
      return out;
    }

    let targetX = p1.x + 36;
    let targetY = p1.y;
    if (p1.bubble) {
      targetX = p1.x;
      targetY = p1.y;
    } else if (activeBoss && activeBoss.awake && !activeBoss.defeated) {
      // Smart boss-arena positioning: dodge when close on ground, hop above boss to stomp!
      targetX = activeBoss.x + (p2.x < activeBoss.x ? -95 : 95);
      targetY = activeBoss.y - 54;
    } else {
      const nearItem = items.find((it) => Math.hypot(it.x - p2.x, it.y - p2.y) < 150);
      if (nearItem) {
        targetX = nearItem.x;
        targetY = nearItem.y;
      } else if (p1.x > p2.x + 420 && p1.onGround) {
        enterBubble(p2, { isKo: false, duration: 0.42 });
        return out;
      }
    }

    const dx = targetX - p2.x;
    if (Math.abs(dx) > 16) {
      out.moveX = dx > 0 ? 1 : -1;
      out.sprint = Math.abs(dx) > 110 || aiProf.skill > 0.65;
    } else if (!p1.bubble && p1.vx > 60) {
      out.moveX = 1;
    }

    const dir = out.moveX !== 0 ? Math.sign(out.moveX) : p2.facing;
    const myCol = Math.floor(p2.x / TILE);
    const footRow = Math.floor((p2.y + p2.h * 0.5 + 3) / TILE);
    const bodyRow = Math.floor(p2.y / TILE);

    if (!p2.onGround) {
      if ((p2.wallSlideDir !== 0 || p2.wallCoyoteT > 0) && p2.aiJumpCd <= 0 && (p2.y > H - 180 || targetY < p2.y - 20)) {
        out.jumpPressed = true;
        out.jumpDown = true;
        p2.aiJumpCd = 0.22;
        return out;
      }
      if (p2.vy > 30 && p2.y > H - 170) {
        const wallR = myCol + 1 < COLS && isWallSlideTile(tileAt(myCol + 1, bodyRow));
        const wallL = myCol - 1 >= 0 && isWallSlideTile(tileAt(myCol - 1, bodyRow));
        if (wallR) out.moveX = 1;
        else if (wallL) out.moveX = -1;
      }
      if (p2.vy > 135 && p2.twirlsLeft > 0 && p2.twirlCd <= 0) {
        let floorBelow = false;
        for (let rr = footRow; rr < ROWS; rr++) {
          const tt = tileAt(myCol, rr);
          if (isSolidTile(tt) || tt === T_CLOUD) {
            floorBelow = true;
            break;
          }
        }
        if (!floorBelow || p2.y > H - 140) {
          out.twirlPressed = true;
          return out;
        }
      }
      // Opportunistic AI Ground-Pound directly above a Boss!
      if (
        activeBoss &&
        activeBoss.awake &&
        !activeBoss.defeated &&
        p2.poundState === 'none' &&
        Math.abs(p2.x - activeBoss.x) < 28 &&
        p2.y < activeBoss.y - 54 &&
        Math.random() < 0.08
      ) {
        out.poundPressed = true;
        return out;
      }
    }

    const wallAhead = isSolidTile(tileAt(myCol + dir, bodyRow)) || isSolidTile(tileAt(myCol + dir, footRow - 1));
    let pitAhead = true;
    for (let rr = footRow; rr <= Math.min(ROWS - 1, footRow + 2); rr++) {
      const tt = tileAt(myCol + dir, rr);
      if (isSolidTile(tt) || tt === T_CLOUD) {
        pitAhead = false;
        break;
      }
    }

    const enemyAhead = enemies.some(
      (en) =>
        en.state !== 'dead' &&
        en.state !== 'squished' &&
        en.state !== 'held' &&
        (en.x - p2.x) * dir > 0 &&
        Math.abs(en.x - p2.x) < 76 &&
        Math.abs(en.y - p2.y) < 42
    );
    const firebarAhead = firebars.some(
      (fb) => (fb.cx - p2.x) * dir > -10 && Math.abs(fb.cx - p2.x) < 88 && Math.abs(fb.cy - p2.y) < 82
    );
    const projAhead = bossProjectiles.some((pr) => Math.hypot(pr.x - p2.x, pr.y - p2.y) < 78);
    const hazardAhead = enemyAhead || firebarAhead || projAhead;
    const qAbove = tileAt(myCol, bodyRow - 2) === T_QBLOCK || tileAt(myCol, bodyRow - 2) === T_POWER;

    const wantJump =
      p2.onGround &&
      p2.aiJumpCd <= 0 &&
      (wallAhead || pitAhead || hazardAhead || (qAbove && Math.random() < 0.08) || (targetY < p2.y - 54 && Math.abs(dx) < 120));

    if (wantJump) {
      if (firebarAhead) {
        out.spinPressed = true;
        out.spinDown = true;
        p2.aiJumpCd = 0.28;
      } else {
        out.jumpPressed = true;
        out.jumpDown = true;
        p2.aiJumpCd = 0.24;
      }
    } else if (!p2.onGround && p2.vy < -40) {
      out.jumpDown = true;
      if (p2.isSpinJumping) out.spinDown = true;
    }
    return out;
  }

  // =========================================================================
  // UPDATE PHYSICS FOR ONE PLAYER (WITH MIDAIR GROUND-POUND / STOMP!)
  // =========================================================================
  function triggerWallJump(p, wDir, viaSpin = false) {
    p.vx = -wDir * 345;
    p.vy = -565;
    p.facing = -wDir;
    p.onGround = false;
    p.coyote = 0;
    p.jumpBuf = 0;
    p.spinBuf = 0;
    p.wallSlideDir = 0;
    p.wallCoyoteT = 0;
    p.wallCoyoteDir = 0;
    p.wallJumpLockT = 0.14;
    p.twirlT = 0;
    p.twirlsLeft = 2;
    p.poundState = 'none';
    p.isSpinJumping = viaSpin;
    p.spinAngle = 0;
    p.stompCombo = 0;
    p.squashX = 0.72;
    p.squashY = 1.32;
    const contactX = p.x + wDir * (p.w * 0.5);
    sfxWallJump();
    spawnShockwave(contactX, p.y, viaSpin ? '#38bdf8' : '#fde047', 44);
    spawnParticles(contactX, p.y, '#fde047', 10, 'spark');
    spawnParticles(contactX, p.y, '#ffffff', 6, 'dust');
    addCallout(viaSpin ? '🌀 WALL SPIN!' : '🧱 WALL JUMP!', p.x, p.y - 26, viaSpin ? '#7dd3fc' : '#fef08a', 14);
  }

  function triggerSpinJump(p) {
    p.vy = -515;
    p.onGround = false;
    p.coyote = 0;
    p.jumpBuf = 0;
    p.spinBuf = 0;
    p.isSpinJumping = true;
    p.spinAngle = 0;
    p.twirlT = 0;
    p.twirlsLeft = 2;
    p.poundState = 'none';
    p.wallSlideDir = 0;
    p.wallCoyoteT = 0;
    p.stompCombo = 0;
    p.squashX = 0.8;
    p.squashY = 1.24;
    sfxSpinJump();
    spawnShockwave(p.x, p.y + p.h * 0.35, '#38bdf8', 38);
    spawnParticles(p.x, p.y + p.h * 0.4, '#fde047', 7, 'spark');
    spawnParticles(p.x, p.y + p.h * 0.4, '#38bdf8', 5, 'spark');
  }

  function triggerMidAirTwirl(p) {
    if (p.twirlsLeft <= 0 || p.twirlCd > 0) return false;
    p.twirlT = 0.34;
    p.twirlsLeft -= 1;
    p.twirlCd = 0.12;
    p.spinBuf = 0;
    p.wallSlideDir = 0;
    p.vy = Math.min(p.vy, -135);
    p.squashX = 1.18;
    p.squashY = 0.86;
    sfxTwirl();
    spawnShockwave(p.x, p.y + 4, '#fbcfe8', 34);
    spawnParticles(p.x, p.y, '#fbcfe8', 7, 'spark');
    spawnParticles(p.x, p.y, '#7dd3fc', 5, 'spark');
    return true;
  }

  function stepPlayer(p, ctrl, dt) {
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 13);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 13);
    p.invuln = Math.max(0, p.invuln - dt);
    p.starTimer = Math.max(0, p.starTimer - dt);
    p.twirlT = Math.max(0, p.twirlT - dt);
    p.twirlCd = Math.max(0, p.twirlCd - dt);
    p.poundCooldown = Math.max(0, p.poundCooldown - dt);
    p.wallCoyoteT = Math.max(0, p.wallCoyoteT - dt);
    p.wallJumpLockT = Math.max(0, p.wallJumpLockT - dt);
    p.firebarBounceCd = Math.max(0, p.firebarBounceCd - dt);
    if (p.wallCoyoteT <= 0 && p.wallSlideDir === 0) p.wallCoyoteDir = 0;

    // Rescue Bubble Float Logic (Normal Warp OR 4-Second KO Rescue Bubble!)
    if (p.bubble) {
      p.bubbleTimer += dt;
      const partner = p === p1 ? p2 : p1;
      const tx = partner.bubble ? checkpointX : partner.x;
      const ty = partner.bubble ? checkpointY - 36 : partner.y - 36;
      p.x += (tx - p.x) * Math.min(1, dt * 3.4);
      p.y += (ty - p.y) * Math.min(1, dt * 3.4) + Math.sin(animT * 5 + p.idx) * 24 * dt;
      p.x = clamp(p.x, 24, WORLD_W - 24);
      p.y = clamp(p.y, 32, H - 56);

      const partnerDist = Math.hypot(partner.x - p.x, partner.y - p.y);
      if (p.bubbleKo) {
        // 4s KO Rescue Bubble: auto-pops at 4.0s OR partner touch rescues after 0.8s!
        if (p.bubbleTimer >= 4.0 || (!partner.bubble && partnerDist < 38 && p.bubbleTimer > 0.8)) {
          popBubble(p);
        }
      } else if (
        (p.bubbleTimer > p.rescueLockT && (ctrl.jumpPressed || ctrl.spinPressed || ctrl.twirlPressed)) ||
        (!partner.bubble && partnerDist < 36 && p.bubbleTimer > 0.35) ||
        (partner.bubble && p.bubbleTimer > 1.2)
      ) {
        if (partner.bubble) {
          p.x = clamp(checkpointX, 40, WORLD_W - 60);
          p.y = Math.min(H - 90, checkpointY - 24);
        }
        popBubble(p);
      }
      return;
    }

    // 🐢 Koopa Shell Pickup / Carry / Throw / Set-Down Controls!
    updatePlayerHeldShellControl(p, ctrl, dt);

    // Coyote Time, Jump Buffer & Spin Buffer
    p.coyote = p.onGround ? 0.11 : Math.max(0, p.coyote - dt);
    if (ctrl.jumpPressed) p.jumpBuf = 0.12;
    else p.jumpBuf = Math.max(0, p.jumpBuf - dt);
    if (ctrl.spinPressed) p.spinBuf = 0.12;
    else p.spinBuf = Math.max(0, p.spinBuf - dt);

    // =========================================================================
    // 💥 MIDAIR GROUND-POUND / STOMP TRIGGER & STATE MACHINE!
    // =========================================================================
    if (
      !p.onGround &&
      p.coyote <= 0 &&
      p.poundState === 'none' &&
      p.poundCooldown <= 0 &&
      ctrl.poundPressed
    ) {
      if (p.heldShell) releaseHeldShell(p, { gentleDrop: true });
      p.poundState = 'hang';
      p.poundT = 0.15;
      p.poundAngle = 0;
      p.poundTrail = [];
      p.vx = 0;
      p.vy = -25;
      p.isSpinJumping = false;
      p.twirlT = 0;
      p.wallSlideDir = 0;
      p.wallCoyoteT = 0;
      p.wallJumpLockT = 0;
      p.squashX = 0.84;
      p.squashY = 0.84;
      sfxGroundPoundHang();
      spawnShockwave(p.x, p.y, '#fde047', 38);
      spawnParticles(p.x, p.y, '#fde047', 8, 'spark');
    }

    if (p.poundState === 'hang') {
      p.poundT -= dt;
      p.vx = 0;
      p.vy = 0;
      const prog = clamp(1 - p.poundT / 0.15, 0, 1);
      p.poundAngle = prog * Math.PI * 2 * p.facing;
      if (p.poundT <= 0) {
        p.poundState = 'dive';
        p.poundAngle = 0;
        p.vy = 760;
        p.squashX = 0.72;
        p.squashY = 1.38;
        spawnShockwave(p.x, p.y, '#fb923c', 42);
      }
      return;
    }

    if (p.poundState === 'land') {
      p.poundT -= dt;
      // Super crisp jump-out or instant movement release after Ground-Pound landing!
      if (p.poundT <= 0 || p.jumpBuf > 0 || p.spinBuf > 0 || Math.abs(ctrl.moveX) > 0.28) {
        p.poundState = 'none';
        p.poundT = 0;
      }
    }

    const isDiving = p.poundState === 'dive';

    if (isDiving) {
      p.vx = 0;
      p.vy = 760;
      p.crouching = false;
      p.poundTrail.push({ x: p.x, y: p.y });
      if (p.poundTrail.length > 7) p.poundTrail.shift();
      if (Math.random() < dt * 45) {
        spawnParticles(p.x + (Math.random() - 0.5) * 16, p.y - 10, Math.random() < 0.55 ? '#fde047' : '#fb923c', 1, 'spark');
      }
    } else {
      // Crouch on Ground
      p.crouching = Boolean(p.onGround && ctrl.crouch);

      // Horizontal Movement
      const starBoost = p.starTimer > 0 ? 1.22 : 1.0;
      const maxSpeed = (p.crouching ? 95 : ctrl.sprint ? 340 : 235) * starBoost;
      const accel = p.onGround ? (p.onIce ? 620 : p.crouching ? 520 : 1620) : p.twirlT > 0 ? 1320 : 1080;
      const friction = p.onGround ? (p.onIce ? 135 : p.crouching ? 640 : 1520) : 180;

      if (p.wallJumpLockT > 0) {
        if (Math.abs(ctrl.moveX) > 0.12 && Math.sign(ctrl.moveX) === Math.sign(p.vx)) {
          const targetVx = ctrl.moveX * Math.max(maxSpeed, 345);
          if (Math.abs(targetVx) > Math.abs(p.vx)) {
            p.vx += Math.sign(targetVx) * accel * 0.5 * dt;
          }
        }
      } else if (Math.abs(ctrl.moveX) > 0.08 && !p.crouching) {
        const targetVx = ctrl.moveX * maxSpeed;
        const dv = targetVx - p.vx;
        const step = accel * dt;
        if (Math.abs(dv) <= step) p.vx = targetVx;
        else p.vx += Math.sign(dv) * step;
        p.facing = ctrl.moveX > 0 ? 1 : -1;
        if (p.onGround) {
          p.runPhase += dt * (Math.abs(p.vx) * 0.055);
          if (p.onIce && Math.random() < 0.25) {
            spawnParticles(p.x, p.y + p.h * 0.5, '#bae6fd', 1, 'spark');
          }
        }
      } else {
        const step = friction * dt;
        if (Math.abs(p.vx) <= step) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * step;
      }

      // 1) Wall Jump
      const canWallJump = !p.onGround && p.coyote <= 0 && (p.wallSlideDir !== 0 || p.wallCoyoteT > 0);
      if (canWallJump && (p.jumpBuf > 0 || p.spinBuf > 0)) {
        const wDir = p.wallSlideDir !== 0 ? p.wallSlideDir : p.wallCoyoteDir;
        triggerWallJump(p, wDir, p.spinBuf > 0);
      } else if (p.spinBuf > 0 && p.coyote > 0) {
        // 2) Ground / Coyote Spin Jump
        triggerSpinJump(p);
      } else if (p.jumpBuf > 0 && p.coyote > 0) {
        // 3) Standard Jump
        const speedBonus = Math.min(42, Math.abs(p.vx) * 0.12);
        p.vy = -(518 + speedBonus);
        p.onGround = false;
        p.coyote = 0;
        p.jumpBuf = 0;
        p.isSpinJumping = false;
        p.twirlT = 0;
        p.twirlsLeft = 2;
        p.squashX = 0.76;
        p.squashY = 1.28;
        p.stompCombo = 0;
        sfxJump(p.big);
        spawnParticles(p.x, p.y + p.h * 0.5, '#ffffff', 5, 'spark');
      } else if (!p.onGround && p.coyote <= 0 && (ctrl.twirlPressed || ctrl.spinPressed)) {
        // 4) Mid-Air Twirl
        triggerMidAirTwirl(p);
      } else if (p.onGround && ctrl.twirlPressed && p.twirlCd <= 0) {
        p.twirlT = 0.22;
        p.twirlCd = 0.24;
        sfxTwirl();
        spawnParticles(p.x, p.y + 4, '#fbcfe8', 6, 'spark');
      }

      // Spin & Twirl Visual Rotation + Sparkle Trails
      if (p.isSpinJumping) {
        p.spinAngle += dt * 24 * p.facing;
        if (Math.random() < dt * 22) {
          spawnParticles(p.x + (Math.random() - 0.5) * 16, p.y + (Math.random() - 0.5) * 14, Math.random() < 0.5 ? '#fde047' : '#38bdf8', 1, 'spark');
        }
      } else if (p.twirlT > 0) {
        p.spinAngle += dt * 19 * p.facing;
        if (Math.random() < dt * 20) {
          const cols = ['#fbcfe8', '#7dd3fc', '#fef08a'];
          spawnParticles(p.x + (Math.random() - 0.5) * 18, p.y + (Math.random() - 0.5) * 14, cols[Math.floor(Math.random() * cols.length)], 1, 'spark');
        }
      } else {
        p.spinAngle = 0;
      }

      // Variable-Height Jump Gravity + Twirl Float
      p.jumpHeld = Boolean(ctrl.jumpDown);
      p.spinHeld = Boolean(ctrl.spinDown);
      let grav = p.vy < 0 && (ctrl.jumpDown || (p.isSpinJumping && ctrl.spinDown)) ? 970 : 1480;
      if (p.twirlT > 0 && !p.onGround) grav *= 0.55;
      const maxFall = p.wallSlideDir !== 0 ? 118 : p.twirlT > 0 ? 310 : 760;
      p.vy = Math.min(maxFall, p.vy + grav * dt);
    }

    // Move Horizontal & Resolve Solid Tile Collisions + Boss Seal Gate!
    const halfW = p.w * 0.5;
    const halfH = p.h * 0.5;
    p.x += p.vx * dt;

    const minLeft = Math.max(14, camX - 28);
    if (p.x - halfW < minLeft) {
      p.x = minLeft + halfW;
      if (p.vx < 0) p.vx = 0;
    }
    const maxRight =
      activeBoss && !activeBoss.defeated ? bossSealCol * TILE - 4 : WORLD_W - 10;
    if (p.x + halfW > maxRight) {
      p.x = maxRight - halfW;
      if (p.vx > 0) p.vx = 0;
    }

    const rTop = Math.floor((p.y - halfH + 3) / TILE);
    const rBot = Math.floor((p.y + halfH - 3) / TILE);
    if (p.vx > 0) {
      const cRight = Math.floor((p.x + halfW) / TILE);
      for (let r = rTop; r <= rBot; r++) {
        if (isSolidTile(tileAt(cRight, r))) {
          p.x = cRight * TILE - halfW - 0.01;
          p.vx = 0;
          break;
        }
      }
    } else if (p.vx < 0) {
      const cLeft = Math.floor((p.x - halfW) / TILE);
      for (let r = rTop; r <= rBot; r++) {
        if (isSolidTile(tileAt(cLeft, r))) {
          p.x = (cLeft + 1) * TILE + halfW + 0.01;
          p.vx = 0;
          break;
        }
      }
    }

    // Move Vertical & Resolve Solid + Cloud + Spring + Spin Brick Smash + 💥 GROUND-POUND SMASH!
    const prevBottom = p.y + halfH;
    const wasOnGround = p.onGround;
    p.y += p.vy * dt;
    p.onGround = false;
    p.onIce = false;

    const cLeft = Math.floor((p.x - halfW + 2) / TILE);
    const cRight = Math.floor((p.x + halfW - 2) / TILE);

    if (p.vy >= 0) {
      const rFoot = Math.floor((p.y + halfH) / TILE);

      // 💥 GROUND-POUND DIVE LANDING: Shatter Bricks + Trigger ? / Power Blocks from above!
      if (isDiving && rFoot >= 0 && rFoot < ROWS) {
        const tileTop = rFoot * TILE;
        let hitSpringCol = -1;
        let smashedBrick = false;
        let hasSolidStopper = false;

        for (let c = cLeft; c <= cRight; c++) {
          const t = tileAt(c, rFoot);
          if (t === T_SPRING) {
            hitSpringCol = c;
          } else if (t === T_BRICK) {
            triggerBlockBump(c, rFoot, p, { fromAbove: true });
            smashedBrick = true;
          } else if (t === T_QBLOCK || t === T_POWER) {
            triggerBlockBump(c, rFoot, p, { fromAbove: true });
            hasSolidStopper = true;
          } else if (isSolidTile(t) || (t === T_CLOUD && prevBottom <= tileTop + 18)) {
            hasSolidStopper = true;
          }
        }

        if (hitSpringCol >= 0) {
          p.y = tileTop - halfH;
          p.vy = -900;
          p.onGround = false;
          p.poundState = 'none';
          p.poundTrail = [];
          p.twirlsLeft = 2;
          p.squashX = 0.66;
          p.squashY = 1.44;
          springMap.set(`${rFoot},${hitSpringCol}`, { t: 1 });
          sfxSpring();
          screenPunch();
          spawnShockwave(hitSpringCol * TILE + TILE * 0.5, tileTop, '#fde047', 66);
          addCallout('💥 MEGA BOING!', p.x, p.y - 28, '#fde047', 16);
        } else if (smashedBrick && !hasSolidStopper) {
          // Pierced right through the Brick bridge — keep diving smoothly into hidden vault!
          spawnShockwave(p.x, tileTop, '#fb923c', 52);
          p.vy = 640;
        } else if (hasSolidStopper) {
          p.y = tileTop - halfH;
          p.vy = 0;
          p.onGround = true;
          p.stompCombo = 0;
          p.twirlsLeft = 2;
          p.wallSlideDir = 0;
          p.wallCoyoteT = 0;
          p.wallCoyoteDir = 0;
          p.wallJumpLockT = 0;
          if (tileAt(clamp(Math.floor(p.x / TILE), cLeft, cRight), rFoot) === T_ICE) p.onIce = true;
          executeGroundPoundImpact(p, tileTop);
        }
      } else {
        // Signature Spin-Jump Brick Shatter when Big/Super or Star
        if (p.isSpinJumping && (p.big || p.starTimer > 0) && p.vy > 40) {
          const centerCol = clamp(Math.floor(p.x / TILE), cLeft, cRight);
          const centerSolid = isSolidTile(tileAt(centerCol, rFoot));
          const brickCol =
            tileAt(centerCol, rFoot) === T_BRICK
              ? centerCol
              : !centerSolid && tileAt(cLeft, rFoot) === T_BRICK
              ? cLeft
              : !centerSolid && tileAt(cRight, rFoot) === T_BRICK
              ? cRight
              : -1;
          if (brickCol >= 0) {
            const tileTop = rFoot * TILE;
            const bx = brickCol * TILE + TILE * 0.5;
            const by = rFoot * TILE + TILE * 0.5;
            playGrid[rFoot][brickCol] = T_EMPTY;
            p.y = tileTop - halfH - 1;
            p.vy = ctrl.jumpDown || ctrl.spinDown ? -420 : -345;
            p.onGround = false;
            p.twirlsLeft = 2;
            p.squashX = 1.24;
            p.squashY = 0.78;
            score += 50;
            sfxBrickSmash();
            screenPunch();
            const th = getThemeDef(courseTheme);
            spawnParticles(bx, by, th.brickA, 12, 'brick');
            spawnShockwave(bx, by, '#38bdf8', 44);
            addCallout('🌀 SPIN SMASH +50!', bx, by - 16, '#7dd3fc', 14);
          }
        }

        if (p.vy >= 0) {
          for (let c = cLeft; c <= cRight; c++) {
            const t = tileAt(c, rFoot);
            const tileTop = rFoot * TILE;
            const solidLanding = isSolidTile(t);
            const cloudLanding = t === T_CLOUD && prevBottom <= tileTop + 10;
            if (solidLanding || cloudLanding) {
              p.y = tileTop - halfH;
              if (!wasOnGround && p.vy > 180) {
                p.squashX = 1.24;
                p.squashY = 0.78;
              }
              p.vy = 0;
              p.onGround = true;
              p.stompCombo = 0;
              p.twirlsLeft = 2;
              p.wallSlideDir = 0;
              p.wallCoyoteT = 0;
              p.wallCoyoteDir = 0;
              p.wallJumpLockT = 0;
              if (t === T_ICE) p.onIce = true;
              if (t === T_SPRING) {
                p.vy = ctrl.jumpDown || ctrl.spinDown ? -865 : -750;
                p.onGround = false;
                p.twirlT = 0;
                p.twirlsLeft = 2;
                p.squashX = 0.7;
                p.squashY = 1.38;
                springMap.set(`${rFoot},${c}`, { t: 1 });
                sfxSpring();
                spawnShockwave(c * TILE + TILE * 0.5, tileTop, '#fde047', 40);
                spawnParticles(c * TILE + TILE * 0.5, tileTop, '#ff7eb6', 10, 'spark');
                addCallout('🌀 BOING!', p.x, p.y - 26, '#fde047', 14);
              } else {
                p.isSpinJumping = false;
                if (!wasOnGround) p.twirlT = 0;
              }
              break;
            }
          }
        }
      }
    } else if (p.vy < 0) {
      const rHead = Math.floor((p.y - halfH) / TILE);
      let bonked = false;
      for (let c = cLeft; c <= cRight; c++) {
        if (isSolidTile(tileAt(c, rHead))) {
          bonked = true;
          break;
        }
      }
      if (bonked) {
        p.y = (rHead + 1) * TILE + halfH + 0.01;
        p.vy = 30;
        const centerCol = clamp(Math.floor(p.x / TILE), cLeft, cRight);
        const targetCol = isSolidTile(tileAt(centerCol, rHead)) ? centerCol : isSolidTile(tileAt(cLeft, rHead)) ? cLeft : cRight;
        triggerBlockBump(targetCol, rHead, p, { fromAbove: false });
      }
    }

    // Wall-Slide Detection (disabled while Ground-Pounding)
    if (!p.onGround && !isDiving && p.vy > 20 && p.wallJumpLockT <= 0) {
      const cProbeL = Math.floor((p.x - halfW - 2.5) / TILE);
      const cProbeR = Math.floor((p.x + halfW + 2.5) / TILE);
      const rMidTop = Math.floor((p.y - halfH * 0.55) / TILE);
      const rMidBot = Math.floor((p.y + halfH * 0.45) / TILE);
      const touchL = cProbeL >= 0 && (isWallSlideTile(tileAt(cProbeL, rMidTop)) || isWallSlideTile(tileAt(cProbeL, rMidBot)));
      const touchR = cProbeR < COLS && (isWallSlideTile(tileAt(cProbeR, rMidTop)) || isWallSlideTile(tileAt(cProbeR, rMidBot)));
      if (touchL && ctrl.moveX < -0.15) {
        p.wallSlideDir = -1;
        p.wallCoyoteDir = -1;
        p.wallCoyoteT = 0.14;
        p.vy = Math.min(p.vy, 118);
        p.isSpinJumping = false;
        p.twirlT = 0;
      } else if (touchR && ctrl.moveX > 0.15) {
        p.wallSlideDir = 1;
        p.wallCoyoteDir = 1;
        p.wallCoyoteT = 0.14;
        p.vy = Math.min(p.vy, 118);
        p.isSpinJumping = false;
        p.twirlT = 0;
      } else {
        p.wallSlideDir = 0;
      }
    } else {
      p.wallSlideDir = 0;
    }

    if (p.wallSlideDir !== 0) {
      p.wallDustCd -= dt;
      if (p.wallDustCd <= 0) {
        p.wallDustCd = 0.085;
        spawnParticles(p.x + p.wallSlideDir * (halfW - 1), p.y + 2, 'rgba(255, 255, 255, 0.85)', 2, 'dust');
      }
    }

    // Collectibles & Triggers (Coins, Checkpoints, Goal Flagpole!)
    const oc0 = clamp(Math.floor((p.x - halfW) / TILE), 0, COLS - 1);
    const oc1 = clamp(Math.floor((p.x + halfW) / TILE), 0, COLS - 1);
    const or0 = clamp(Math.floor((p.y - halfH) / TILE), 0, ROWS - 1);
    const or1 = clamp(Math.floor((p.y + halfH) / TILE), 0, ROWS - 1);
    for (let r = or0; r <= or1; r++) {
      for (let c = oc0; c <= oc1; c++) {
        const t = playGrid[r][c];
        if (t === T_COIN) {
          playGrid[r][c] = T_EMPTY;
          coins += 1;
          score += 50;
          sfxCoin();
          spawnParticles(c * TILE + TILE * 0.5, r * TILE + TILE * 0.5, '#fde047', 7, 'spark');
        } else if (t === T_CHECKPOINT) {
          const cpKey = `${r},${c}`;
          if (!reachedCheckpoints.has(cpKey)) {
            reachedCheckpoints.add(cpKey);
            if (!clearCheck?.active) {
              checkpointReached = true;
              checkpointX = c * TILE + TILE * 0.5;
              checkpointY = r * TILE;
            }
            getActivePlayers().forEach((pl) => {
              pl.hearts = Math.min(MAX_PLAYER_HEARTS, pl.hearts + 1);
            });
            score += 300;
            audio.playSpark();
            audio.playSuccess();
            spawnShockwave(c * TILE + TILE * 0.5, r * TILE + TILE * 0.5, '#fde047', 65);
            spawnParticles(c * TILE + TILE * 0.5, r * TILE + TILE * 0.5, '#ff7eb6', 18, 'spark');
            addCallout('🚩 CHECKPOINT! +1 ❤️', c * TILE + TILE * 0.5, r * TILE - 22, '#9cf5d2', 17);
          }
        }
      }
    }

    // Goal Flagpole Check
    for (let r = 0; r < ROWS; r++) {
      for (let c = Math.max(0, oc0 - 1); c <= Math.min(COLS - 1, oc1 + 1); c++) {
        if (playGrid[r][c] === T_GOAL) {
          const poleX = c * TILE + TILE * 0.5;
          const poleBot = r * TILE + TILE;
          const poleTop = poleBot - TILE * 5.4;
          if (Math.abs(p.x - poleX) < 22 && p.y + halfH >= poleTop && p.y - halfH <= poleBot) {
            triggerFlagpoleClear(p, c, r);
            return;
          }
        }
      }
    }

    // Keep any carried Koopa Shell smoothly locked in front of the player's hands!
    if (p.heldShell) syncHeldShellPosition(p);

    // Pit Fall
    if (p.y > H + 42) {
      hurtPlayer(p, { fromPit: true });
    }
  }

  // =========================================================================
  // ENEMIES, ITEMS, FIREBARS, BOSS & CO-OP INTERACTIONS UPDATE
  // =========================================================================
  function stepWorldEntities(dt) {
    bumpMap.forEach((v, k) => {
      v.t -= dt * 5.2;
      if (v.t <= 0) bumpMap.delete(k);
    });
    springMap.forEach((v, k) => {
      v.t -= dt * 4.5;
      if (v.t <= 0) springMap.delete(k);
    });

    const actPs = getActivePlayers();

    // Friendly Co-Op Head-Bounce between P1 and P2!
    if (actPs.length === 2 && !p1.bubble && !p2.bubble) {
      [
        [p1, p2],
        [p2, p1]
      ].forEach(([topP, botP]) => {
        if (
          topP.vy > 85 &&
          topP.poundState !== 'dive' &&
          Math.abs(topP.x - botP.x) < 24 &&
          Math.abs(topP.y + topP.h * 0.5 - (botP.y - botP.h * 0.5)) < 14
        ) {
          topP.vy = topP.jumpHeld ? -590 : -465;
          topP.twirlsLeft = 2;
          topP.squashX = 0.74;
          topP.squashY = 1.3;
          botP.squashX = 1.3;
          botP.squashY = 0.72;
          score += 75;
          sfxJump(true);
          spawnParticles(topP.x, botP.y - botP.h * 0.5, '#ff7eb6', 10, 'spark');
          addCallout('💖 CO-OP BOUNCE!', topP.x, topP.y - 26, '#fbcfe8', 14);
        }
      });
    }

    // Power-Up Items
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.emerge > 0) {
        it.emerge -= dt;
        it.y -= 54 * dt;
        continue;
      }
      it.vy = Math.min(620, it.vy + 1180 * dt);
      it.x += it.vx * dt;
      const cSide = Math.floor((it.x + Math.sign(it.vx) * it.r) / TILE);
      const rMid = Math.floor(it.y / TILE);
      if (isSolidTile(tileAt(cSide, rMid))) {
        it.vx *= -1;
        it.x += Math.sign(it.vx) * 3;
      }
      it.y += it.vy * dt;
      const rFoot = Math.floor((it.y + it.r) / TILE);
      const cMid = Math.floor(it.x / TILE);
      if (it.vy > 0 && (isSolidTile(tileAt(cMid, rFoot)) || tileAt(cMid, rFoot) === T_CLOUD)) {
        it.y = rFoot * TILE - it.r;
        it.vy = it.kind === 'star' ? -410 : 0;
      }
      if (it.y > H + 60) {
        items.splice(i, 1);
        continue;
      }
      let picked = false;
      for (const p of actPs) {
        if (p.bubble) continue;
        if (Math.hypot(p.x - it.x, p.y - it.y) < 28) {
          picked = true;
          if (it.kind === 'mushroom') {
            if (!p.big) {
              p.big = true;
              p.y -= 2.5;
              p.h = 35;
            } else {
              p.hearts = Math.min(MAX_PLAYER_HEARTS, p.hearts + 1);
            }
            p.squashX = 1.3;
            p.squashY = 1.3;
            score += 250;
            sfxPowerup();
            spawnShockwave(p.x, p.y, '#ff7eb6', 50);
            addCallout('🍄 SUPER BIG! +250', p.x, p.y - 32, '#fde047', 15);
          } else {
            p.starTimer = 10.0;
            if (!p.big) {
              p.big = true;
              p.y -= 2.5;
              p.h = 35;
            }
            score += 400;
            sfxPowerup();
            screenAuraFlash('gold');
            spawnShockwave(p.x, p.y, '#fde047', 58);
            addCallout('⭐ SUPER STAR!!', p.x, p.y - 34, '#fde047', 17);
          }
          break;
        }
      }
      if (picked) items.splice(i, 1);
    }

    // 🐢 Carried Koopa Shell Live Front Shield Pass (runs BEFORE enemy vs player damage!)
    for (const p of actPs) {
      const sh = p.heldShell;
      if (!sh) continue;
      if (p.bubble || !enemies.includes(sh) || sh.state !== 'held') {
        if (sh && sh.state === 'held') releaseHeldShell(p, { gentleDrop: true });
        else p.heldShell = null;
        continue;
      }
      syncHeldShellPosition(p);
      sh.stepPhase += dt * 10;

      // Shield collides with another enemy -> knocks out BOTH enemy AND carried shell with juicy sparks & bonus!
      let shieldBroken = false;
      for (const other of enemies) {
        if (other === sh || other.state === 'dead' || other.state === 'squished' || other.state === 'held') continue;
        if (Math.hypot(sh.x - other.x, sh.y - other.y) < 31) {
          other.state = 'dead';
          other.vy = -370;
          other.vx = p.facing * 165;
          sh.state = 'dead';
          sh.holder = null;
          sh.vy = -340;
          sh.vx = -p.facing * 125;
          p.heldShell = null;
          p.heldViaHold = false;
          p.heldTime = 0;
          p.grabCooldown = 0.22;
          p.invuln = Math.max(p.invuln, 0.38);
          score += 300;
          stomps += 1;
          sfxStomp(3);
          screenPunch();
          spawnShockwave(sh.x, sh.y, '#4ade80', 54);
          spawnParticles(sh.x, sh.y, '#fde047', 16, 'spark');
          addCallout('🛡️ SHELL SHIELD KO +300!', sh.x, sh.y - 24, '#fde047', 16);
          shieldBroken = true;
          break;
        }
      }

      // Shield clash against awake Boss -> cracks shell, protects player & deals 1 HP to Boss!
      if (!shieldBroken && activeBoss && activeBoss.awake && !activeBoss.defeated && activeBoss.state !== 'teleport') {
        if (
          Math.abs(sh.x - activeBoss.x) < (sh.w + activeBoss.w) * 0.48 &&
          Math.abs(sh.y - activeBoss.y) < (sh.h + activeBoss.h) * 0.48
        ) {
          sh.state = 'dead';
          sh.holder = null;
          sh.vy = -340;
          sh.vx = -p.facing * 150;
          p.heldShell = null;
          p.heldViaHold = false;
          p.heldTime = 0;
          p.grabCooldown = 0.24;
          p.invuln = Math.max(p.invuln, 0.5);
          p.vx = -p.facing * 170;
          p.vy = -260;
          damageBoss(activeBoss, 1, p, false);
        }
      }
    }

    // Goombas & Koopas
    for (let i = enemies.length - 1; i >= 0; i--) {
      const en = enemies[i];
      if (en.state === 'held') {
        // Safety guard: if holder disappeared or lost reference, drop cleanly into idle shell!
        if (!en.holder || en.holder.heldShell !== en || en.holder.bubble) {
          en.holder = null;
          en.state = 'shell';
          en.vx = 0;
          en.vy = 0;
          en.shellGrace = 0.25;
        }
        continue;
      }
      if (en.state === 'squished') {
        en.squishT -= dt;
        if (en.squishT <= 0) enemies.splice(i, 1);
        continue;
      }
      if (en.state === 'dead') {
        en.vy += 1200 * dt;
        en.y += en.vy * dt;
        en.x += (en.vx || 45) * dt;
        if (en.y > H + 80) enemies.splice(i, 1);
        continue;
      }
      if (en.shellGrace > 0) en.shellGrace -= dt;
      if (Math.abs(en.x - (camX + W * 0.5)) > W * 0.92 && en.state !== 'sliding') continue;

      en.stepPhase += dt * (en.state === 'sliding' ? 18 : 7);
      en.vy = Math.min(680, en.vy + 1320 * dt);

      if (en.state !== 'shell') {
        en.x += en.vx * dt;
        const dir = Math.sign(en.vx) || 1;
        const cFront = Math.floor((en.x + dir * (en.w * 0.5)) / TILE);
        const rMid = Math.floor(en.y / TILE);
        if (isSolidTile(tileAt(cFront, rMid))) {
          en.x = dir > 0 ? cFront * TILE - en.w * 0.5 - 0.5 : (cFront + 1) * TILE + en.w * 0.5 + 0.5;
          en.vx *= en.upThrown ? -0.65 : -1;
          if (en.state === 'sliding') {
            sfxBump();
            const hitT = tileAt(cFront, rMid);
            if (hitT === T_BRICK || hitT === T_QBLOCK || hitT === T_POWER) {
              triggerBlockBump(cFront, rMid, { big: true, starTimer: 1, facing: dir });
            }
          }
        }
      }

      en.y += en.vy * dt;
      const cCenter = Math.floor(en.x / TILE);

      // Up-Thrown Shell overhead block snipe! Triggers ? Blocks, Power Blocks & shatters Bricks from below!
      if (en.state === 'sliding' && en.upThrown && en.vy < 0) {
        const rHead = Math.floor((en.y - en.h * 0.5) / TILE);
        const hitTopT = tileAt(cCenter, rHead);
        if (isSolidTile(hitTopT)) {
          en.y = (rHead + 1) * TILE + en.h * 0.5 + 0.5;
          en.vy = 55;
          sfxBump();
          if (hitTopT === T_BRICK || hitTopT === T_QBLOCK || hitTopT === T_POWER) {
            triggerBlockBump(cCenter, rHead, { big: true, starTimer: 1, facing: Math.sign(en.vx) || 1 });
            addCallout('🐢💥 SNIPE!', cCenter * TILE + TILE * 0.5, rHead * TILE - 16, '#fde047', 15);
          }
        }
      }

      const rFoot = Math.floor((en.y + en.h * 0.5) / TILE);
      if (en.vy >= 0 && (isSolidTile(tileAt(cCenter, rFoot)) || tileAt(cCenter, rFoot) === T_CLOUD)) {
        en.y = rFoot * TILE - en.h * 0.5;
        en.vy = 0;
        if (en.state === 'sliding' && en.upThrown) {
          // Authentic SMW: up-thrown shell settles neatly into a stationary catchable/kickable shell on landing!
          en.upThrown = false;
          en.state = 'shell';
          en.vx = 0;
          en.shellGrace = 0.14;
          spawnParticles(en.x, en.y + 8, '#86efac', 6, 'dust');
        } else if (en.state === 'walk') {
          const dir = Math.sign(en.vx) || -1;
          const nextC = Math.floor((en.x + dir * 16) / TILE);
          const belowAhead = tileAt(nextC, rFoot);
          if (!isSolidTile(belowAhead) && belowAhead !== T_CLOUD) {
            en.vx *= -1;
          }
        }
      }

      if (en.y > H + 70) {
        enemies.splice(i, 1);
        continue;
      }

      if (en.state === 'sliding') {
        for (const other of enemies) {
          if (other === en || other.state === 'dead' || other.state === 'squished' || other.state === 'held') continue;
          if (Math.hypot(en.x - other.x, en.y - other.y) < 28) {
            other.state = 'dead';
            other.vy = -360;
            other.vx = (Math.sign(en.vx) || 1) * 145;
            en.kickCombo += 1;
            const pts = 200 * Math.min(5, en.kickCombo);
            score += pts;
            stomps += 1;
            sfxStomp(en.kickCombo + 1);
            spawnParticles(other.x, other.y, '#4ade80', 12, 'spark');
            addCallout(`🎳 SHELL STRIKE +${pts}!`, other.x, other.y - 22, '#9cf5d2', 15);
          }
        }
        // Thrown/Sliding Koopa Shell vs Awake Boss!
        if (activeBoss && activeBoss.awake && !activeBoss.defeated && activeBoss.state !== 'teleport') {
          if (
            Math.abs(en.x - activeBoss.x) < (en.w + activeBoss.w) * 0.5 &&
            Math.abs(en.y - activeBoss.y) < (en.h + activeBoss.h) * 0.5
          ) {
            en.state = 'dead';
            en.vy = -340;
            en.vx = -(Math.sign(en.vx) || 1) * 180;
            damageBoss(activeBoss, 2, p1, false);
            continue;
          }
        }
      }

      for (const p of actPs) {
        if (p.bubble) continue;
        if (Math.abs(p.x - en.x) < (p.w + en.w) * 0.48 && Math.abs(p.y - en.y) < (p.h + en.h) * 0.48) {
          // 💥 Ground-Pound Dive obliterates enemies straight through!
          if (p.poundState === 'dive') {
            en.state = 'dead';
            en.vy = -360;
            en.vx = (en.x >= p.x ? 1 : -1) * 160;
            score += 200;
            stomps += 1;
            sfxStomp(4);
            spawnShockwave(en.x, en.y, '#fde047', 48);
            spawnParticles(en.x, en.y, '#fde047', 14, 'spark');
            addCallout('💥 POUND CRUSH +200!', en.x, en.y - 22, '#fde047', 15);
            break;
          }
          if (p.starTimer > 0) {
            en.state = 'dead';
            en.vy = -380;
            en.vx = p.facing * 180;
            score += 200;
            stomps += 1;
            sfxStomp(3);
            spawnParticles(en.x, en.y, '#fde047', 14, 'spark');
            addCallout('⭐ STAR KO +200!', en.x, en.y - 24, '#fde047');
            break;
          }
          const isSpinStomp = p.isSpinJumping && p.vy > -20 && p.y + p.h * 0.35 < en.y + 4;
          if (isSpinStomp) {
            p.stompCombo += 1;
            p.vy = p.jumpHeld || p.spinHeld ? -540 : -430;
            p.twirlsLeft = 2;
            p.squashX = 1.28;
            p.squashY = 0.74;
            const pts = 150 * Math.min(8, Math.pow(2, p.stompCombo - 1));
            score += pts;
            stomps += 1;
            sfxSpinBounce();
            spawnShockwave(en.x, en.y, '#38bdf8', 46);
            spawnParticles(en.x, en.y, '#fde047', 14, 'spark');
            addCallout(`🌀 SPIN CRUSH +${pts}!`, en.x, en.y - 22, '#7dd3fc', 15);
            enemies.splice(i, 1);
            break;
          }
          if (en.kind === 'koopa' && en.state === 'shell') {
            if (en.shellGrace <= 0) {
              // Holding Run/Grab picks up & carries the stationary shell!
              if (p.grabHoldActive && !p.heldShell && p.grabCooldown <= 0) {
                pickupShell(p, en, { viaHold: true });
                break;
              }
              // Walking into an idle shell WITHOUT holding Run/Grab kicks it normally!
              en.state = 'sliding';
              en.upThrown = false;
              en.vx = (p.x <= en.x ? 1 : -1) * 395;
              en.shellGrace = 0.22;
              en.kickCombo = 0;
              sfxBump();
              spawnParticles(en.x, en.y, '#4ade80', 8, 'spark');
              addCallout('🐢 SHELL KICK!', en.x, en.y - 22, '#86efac', 14);
            }
            continue;
          }
          const isStomp = p.vy > 0 && p.y + p.h * 0.25 < en.y;
          if (isStomp) {
            p.stompCombo += 1;
            p.vy = p.jumpHeld ? -535 : -390;
            p.twirlsLeft = 2;
            p.squashX = 1.24;
            p.squashY = 0.78;
            const pts = 100 * Math.min(8, Math.pow(2, p.stompCombo - 1));
            score += pts;
            stomps += 1;
            sfxStomp(p.stompCombo);
            if (en.kind === 'goomba') {
              en.state = 'squished';
              en.squishT = 0.42;
              spawnParticles(en.x, en.y, '#fbbf24', 10, 'spark');
              addCallout(`👟 SQUISH +${pts}!`, en.x, en.y - 20, '#fde047', 15);
            } else {
              const wasSliding = en.state === 'sliding';
              en.state = 'shell';
              en.upThrown = false;
              en.vx = 0;
              en.h = 24;
              en.shellGrace = 0.24;
              spawnParticles(en.x, en.y, '#4ade80', 10, 'spark');
              addCallout(wasSliding ? '🐢 STOPPED!' : `🐢 SHELL +${pts}!`, en.x, en.y - 20, '#9cf5d2', 15);
            }
          } else if (!(en.kind === 'koopa' && en.shellGrace > 0)) {
            hurtPlayer(p);
          }
        }
      }
    }

    // Spinning Firebars (rotation tempo scales cleanly with live Mario Maker MMR!)
    firebars.forEach((fb) => {
      fb.angle += fb.dir * 2.05 * makerMmrDiff.enemySpeedMult * dt;
      for (let k = 1; k <= 3; k++) {
        const fx = fb.cx + Math.cos(fb.angle) * (k * 18);
        const fy = fb.cy + Math.sin(fb.angle) * (k * 18);
        for (const p of actPs) {
          if (p.bubble || p.starTimer > 0) continue;
          if (Math.hypot(p.x - fx, p.y - fy) < 17) {
            if (p.isSpinJumping) {
              if (p.firebarBounceCd <= 0) {
                p.vy = p.jumpHeld || p.spinHeld ? -585 : -495;
                p.firebarBounceCd = 0.22;
                p.twirlsLeft = 2;
                p.squashX = 1.26;
                p.squashY = 0.76;
                score += 150;
                sfxSpinBounce();
                spawnShockwave(fx, fy, '#fde047', 46);
                spawnParticles(fx, fy, '#38bdf8', 10, 'spark');
                addCallout('🌀 FIRE BOUNCE +150!', p.x, p.y - 26, '#7dd3fc', 15);
              }
            } else if (p.firebarBounceCd <= 0) {
              hurtPlayer(p);
            }
          }
        }
      }
    });

    // Multi-HP Boss + Boss Projectiles!
    stepBossAndProjectiles(dt);
  }

  // =========================================================================
  // GAMEPAD, KEYBOARD, MOUSE & TOUCH INPUT WIRING
  // =========================================================================
  const onKeyDown = (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) {
      e.preventDefault();
    }
    const wasDown = e.code ? Boolean(keys[e.code]) : Boolean(keys[k]);
    keys[k] = true;
    if (e.code) keys[e.code] = true;

    if (
      k === 'ArrowLeft' ||
      k === 'ArrowRight' ||
      k === 'ArrowUp' ||
      k === 'ArrowDown' ||
      k === 'Enter' ||
      e.code === 'ShiftRight' ||
      e.code === 'ControlRight' ||
      k === '.' ||
      k === '/'
    ) {
      p2HumanTs = performance.now();
    }

    if (openOverlay === 'welcome') {
      if (k === ' ' || k === 'Enter') {
        loadWorldStage(0, 0, { startPlay: true });
        return;
      }
      if (k === 'm' || k === 'M' || k === 'Tab') {
        e.preventDefault();
        enterMakeLevelEditor({ freshBlank: true });
        return;
      }
    }

    if (k === 'p' || k === 'P') {
      if (mode === 'play' && !victoryState && openOverlay === 'none') togglePause();
      return;
    }
    if (k === 'r' || k === 'R') {
      if (mode === 'play' && openOverlay === 'none') {
        if (clearCheck?.active) launchClearCheckStage(clearCheck.stageIdx);
        else resetPlayFromEditor({ keepCheckpoint: false });
      }
      return;
    }
    if (k === 'Tab' || k === 'm' || k === 'M') {
      e.preventDefault();
      switchMode(mode === 'edit' ? 'play' : 'edit');
      return;
    }

    if (mode === 'edit') {
      if (k >= '0' && k <= '9') {
        selectPaletteTile(Number(k));
        return;
      }
      if (k === 'q' || k === 'Q') {
        stepPaletteTile(-1);
        return;
      }
      if (k === 'e' || k === 'E') {
        stepPaletteTile(1);
        return;
      }
      if ((k === 'z' || k === 'Z') && !wasDown) {
        performUndo();
        return;
      }
      if (k === ' ' || k === 'Enter') {
        switchMode('play');
        return;
      }
    } else if (victoryState) {
      if (k === ' ' || k === 'Enter') {
        advanceAfterVictory();
        return;
      }
    } else if (openOverlay === 'none') {
      if ((k === ' ' || k === 'w' || k === 'W') && !wasDown) {
        p1.jumpBuf = 0.12;
        if (p1.bubble && !p1.bubbleKo && p1.bubbleTimer > 0.35) popBubble(p1);
      }
      if ((k === 's' || k === 'S') && !wasDown && !p1.onGround) {
        poundQueued[0] = true;
      }
      if ((k === 'z' || k === 'Z' || k === 'e' || k === 'E' || k === 'c' || k === 'C') && !wasDown) {
        spinQueued[0] = true;
        if (p1.bubble && !p1.bubbleKo && p1.bubbleTimer > 0.35) popBubble(p1);
      }
      if ((k === 'f' || k === 'F') && !wasDown) {
        grabTapQueued[0] = true;
      }
      if ((k === 'ArrowUp' || k === 'Enter') && !wasDown) {
        p2.jumpBuf = 0.12;
        if (p2.bubble && !p2.bubbleKo && p2.bubbleTimer > 0.35) popBubble(p2);
      }
      if (k === 'ArrowDown' && !wasDown && !p2.onGround) {
        poundQueued[1] = true;
      }
      if ((e.code === 'ControlRight' || k === '.') && !wasDown) {
        grabTapQueued[1] = true;
      }
      if ((e.code === 'ShiftRight' || k === '/') && !wasDown) {
        if (p2.heldShell || findNearbyIdleShell(p2)) {
          grabTapQueued[1] = true;
        } else {
          spinQueued[1] = true;
          if (p2.bubble && !p2.bubbleKo && p2.bubbleTimer > 0.35) popBubble(p2);
        }
      }
      if ((k === 'q' || k === 'Q' || k === 'b' || k === 'B') && !wasDown && !clearCheck?.active) {
        if (!p1.bubble) enterBubble(p1, { isKo: false, duration: 0.42 });
        else if (!p1.bubbleKo && p1.bubbleTimer > 0.35) popBubble(p1);
      }
      if (k === 'Backspace' && !wasDown && !clearCheck?.active) {
        if (!p2.bubble) enterBubble(p2, { isKo: false, duration: 0.42 });
        else if (!p2.bubbleKo && p2.bubbleTimer > 0.35) popBubble(p2);
      }
    }
  };

  const onKeyUp = (e) => {
    keys[e.key] = false;
    if (e.code) keys[e.code] = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    const b = String(btn || '').toUpperCase();
    if (b === 'A' || b === 'UP' || b === 'JUMP') remoteP2JumpQueued = true;
    if (b === 'B' || b === 'WARP') remoteP2WarpQueued = true;
    if (b === 'SPIN' || b === 'RB' || b === 'RT' || b === 'X') remoteP2SpinQueued = true;
    if (b === 'TWIRL' || b === 'LB') remoteP2TwirlQueued = true;
    if (b === 'DOWN' || b === 'POUND' || b === 'STOMP') remoteP2PoundQueued = true;
    if (b === 'GRAB' || b === 'THROW' || b === 'SHELL') remoteP2GrabQueued = true;
  });

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      if (slot === 1) p2HumanTs = performance.now();

      if (openOverlay === 'welcome') {
        if (btn === 'A') loadWorldStage(0, 0, { startPlay: true });
        else if (btn === 'Y') enterMakeLevelEditor({ freshBlank: true });
        else if (btn === 'X') openHubTab('worlds');
        else if (btn === 'B') openHubTab('course_world');
        return;
      }

      if (openOverlay === 'worlds') {
        if (btn === 'LB') {
          selectedWorldIdx = (selectedWorldIdx + MARIO_WORLDS.length - 1) % MARIO_WORLDS.length;
          selectedStageIdx = 0;
          audio.playClick();
          renderWorldsMapPanel();
        } else if (btn === 'RB') {
          selectedWorldIdx = (selectedWorldIdx + 1) % MARIO_WORLDS.length;
          selectedStageIdx = 0;
          audio.playClick();
          renderWorldsMapPanel();
        } else if (btn === 'LEFT') {
          if (selectedStageIdx > 0) {
            selectedStageIdx -= 1;
          } else {
            selectedWorldIdx = (selectedWorldIdx + MARIO_WORLDS.length - 1) % MARIO_WORLDS.length;
            selectedStageIdx = 5;
          }
          audio.playClick();
          renderWorldsMapPanel();
        } else if (btn === 'RIGHT') {
          if (selectedStageIdx < 5) {
            selectedStageIdx += 1;
          } else {
            selectedWorldIdx = (selectedWorldIdx + 1) % MARIO_WORLDS.length;
            selectedStageIdx = 0;
          }
          audio.playClick();
          renderWorldsMapPanel();
        } else if (btn === 'UP') {
          selectedStageIdx = (selectedStageIdx + 3) % 6;
          audio.playClick();
          renderWorldsMapPanel();
        } else if (btn === 'DOWN') {
          selectedStageIdx = (selectedStageIdx + 3) % 6;
          audio.playClick();
          renderWorldsMapPanel();
        } else if (btn === 'A') {
          loadWorldStage(selectedWorldIdx, selectedStageIdx, { startPlay: true });
        } else if (btn === 'Y') {
          enterMakeLevelEditor({ freshBlank: true });
        } else if (btn === 'B') {
          openOverlay = 'none';
          syncToolbarUi();
        }
        return;
      }

      if (openOverlay === 'course_world') {
        if (btn === 'B') {
          openOverlay = 'none';
          syncToolbarUi();
        } else if (btn === 'Y') {
          enterMakeLevelEditor();
        } else if (btn === 'A' && courseWorldList[0]) {
          playCourseWorldCourse(courseWorldList[0]);
        }
        return;
      }

      if (btn === 'Y') {
        switchMode(mode === 'edit' ? 'play' : 'edit');
        return;
      }

      if (victoryState) {
        if (btn === 'A') advanceAfterVictory();
        else if (btn === 'X') collectAndComplete();
        return;
      }

      if (mode === 'edit') {
        if (btn === 'LEFT') editCursorCol = clamp(editCursorCol - 1, 0, COLS - 1);
        else if (btn === 'RIGHT') editCursorCol = clamp(editCursorCol + 1, 0, COLS - 1);
        else if (btn === 'UP') editCursorRow = clamp(editCursorRow - 1, 0, ROWS - 1);
        else if (btn === 'DOWN') editCursorRow = clamp(editCursorRow + 1, 0, ROWS - 1);
        else if (btn === 'LB') stepPaletteTile(-1);
        else if (btn === 'RB') stepPaletteTile(1);
        else if (btn === 'X') applyEditorQuickStart('random');
        else if (btn === 'A') {
          if (!padEditBrushActive) {
            pushUndoSnapshot();
            padEditBrushActive = true;
          }
          paintTileAt(editCursorCol, editCursorRow, selectedTile);
        } else if (btn === 'B') {
          if (!padEditEraseActive) {
            pushUndoSnapshot();
            padEditEraseActive = true;
          }
          paintTileAt(editCursorCol, editCursorRow, T_EMPTY);
        }
        const cx = editCursorCol * TILE;
        if (cx < camX + TILE * 2) camX = clamp(cx - TILE * 2, 0, MAX_CAM_X);
        if (cx > camX + W - TILE * 3) camX = clamp(cx - (W - TILE * 3), 0, MAX_CAM_X);
        return;
      }

      const pIdx = slot === 1 ? 1 : 0;
      const targetP = pIdx === 1 ? p2 : p1;
      if (btn === 'A') {
        targetP.jumpBuf = 0.12;
        if (targetP.bubble && !targetP.bubbleKo && targetP.bubbleTimer > 0.35) popBubble(targetP);
      } else if (btn === 'DOWN') {
        if (!targetP.onGround) poundQueued[pIdx] = true;
      } else if (btn === 'RB') {
        // RB grabs/throws nearby or carried Koopa Shell (and spins normally otherwise!)
        if (targetP.heldShell || findNearbyIdleShell(targetP)) {
          grabTapQueued[pIdx] = true;
        } else {
          spinQueued[pIdx] = true;
          if (targetP.bubble && !targetP.bubbleKo && targetP.bubbleTimer > 0.35) popBubble(targetP);
        }
      } else if (btn === 'RT') {
        spinQueued[pIdx] = true;
        if (targetP.bubble && !targetP.bubbleKo && targetP.bubbleTimer > 0.35) popBubble(targetP);
      } else if (btn === 'LB') {
        twirlQueued[pIdx] = true;
        if (targetP.bubble && !targetP.bubbleKo && targetP.bubbleTimer > 0.35) popBubble(targetP);
      } else if (btn === 'B' && !clearCheck?.active) {
        if (!targetP.bubble) enterBubble(targetP, { isKo: false, duration: 0.42 });
        else if (!targetP.bubbleKo && targetP.bubbleTimer > 0.35) popBubble(targetP);
      } else if (btn === 'PAUSE') {
        togglePause();
      }
    },
    { dasMs: 150, arrMs: 55, consumeRb: true, suppressRightStickScroll: true }
  );

  // Canvas Pointer Painting (PC Mouse + Phone Touch — Rotation-Aware!)
  function canvasEventToGrid(e) {
    const pt = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    const col = Math.floor((pt.x + camX) / TILE);
    const row = Math.floor(pt.y / TILE);
    return { col, row, x: pt.x, y: pt.y };
  }

  const onCanvasContextMenu = (e) => e.preventDefault();

  const MINIMAP_BAR_W = 240;
  const MINIMAP_BAR_X = W * 0.5 - MINIMAP_BAR_W * 0.5;
  const MINIMAP_BAR_Y = 14;

  function tryScrubEditorMinimap(px, py) {
    if (clearCheck?.active) return false;
    if (px >= MINIMAP_BAR_X - 8 && px <= MINIMAP_BAR_X + MINIMAP_BAR_W + 8 && py >= MINIMAP_BAR_Y - 8 && py <= MINIMAP_BAR_Y + 24) {
      const frac = clamp((px - MINIMAP_BAR_X) / MINIMAP_BAR_W, 0, 1);
      camX = clamp(frac * WORLD_W - W * 0.5, 0, MAX_CAM_X);
      return true;
    }
    return false;
  }

  const onCanvasPointerDown = (e) => {
    if (e.pointerType === 'touch') {
      showTouchDock = true;
      syncToolbarUi();
    }
    if (mode !== 'edit' || openOverlay !== 'none') return;
    e.preventDefault();
    const { col, row, x, y } = canvasEventToGrid(e);
    if (tryScrubEditorMinimap(x, y)) {
      isScrubbingMinimap = true;
      paintPtrId = e.pointerId;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      return;
    }
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    const isRightClick = e.button === 2;
    paintValue = isRightClick ? T_EMPTY : selectedTile;
    isPainting = true;
    paintPtrId = e.pointerId;
    editCursorCol = col;
    editCursorRow = row;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    pushUndoSnapshot();
    paintTileAt(col, row, paintValue);
  };

  const onCanvasPointerMove = (e) => {
    if (mode !== 'edit' || openOverlay !== 'none') return;
    const { col, row, x } = canvasEventToGrid(e);
    mouseHoverCol = col;
    mouseHoverRow = row;
    if (isScrubbingMinimap && e.pointerId === paintPtrId) {
      e.preventDefault();
      const frac = clamp((x - MINIMAP_BAR_X) / MINIMAP_BAR_W, 0, 1);
      camX = clamp(frac * WORLD_W - W * 0.5, 0, MAX_CAM_X);
      return;
    }
    if (isPainting && e.pointerId === paintPtrId) {
      e.preventDefault();
      if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
        editCursorCol = col;
        editCursorRow = row;
        paintTileAt(col, row, paintValue);
      }
    }
  };

  const endCanvasPaint = (e) => {
    if (!isPainting && !isScrubbingMinimap) return;
    if (e && e.pointerId !== undefined && e.pointerId !== paintPtrId) return;
    isPainting = false;
    isScrubbingMinimap = false;
    paintPtrId = null;
  };

  const onCanvasWheel = (e) => {
    if (mode !== 'edit' || openOverlay !== 'none') return;
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    camX = clamp(camX + delta * 1.15, 0, MAX_CAM_X);
  };

  canvas.addEventListener('contextmenu', onCanvasContextMenu);
  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  canvas.addEventListener('pointermove', onCanvasPointerMove);
  canvas.addEventListener('pointerup', endCanvasPaint);
  canvas.addEventListener('pointercancel', endCanvasPaint);
  canvas.addEventListener('wheel', onCanvasWheel, { passive: false });

  // =========================================================================
  // HUB TABS, EDITOR BUTTONS, 8-WORLD MAP & COURSE WORLD EVENT WIRING
  // =========================================================================
  tabMakeBtn?.addEventListener('click', () => openHubTab('make'));
  tabWorldsBtn?.addEventListener('click', () => openHubTab('worlds'));
  tabCwBtn?.addEventListener('click', () => openHubTab('course_world'));
  btnQuickEdit?.addEventListener('click', () => switchMode('edit'));

  container.querySelector('#mm-wel-make')?.addEventListener('click', () => enterMakeLevelEditor({ freshBlank: true }));
  container.querySelector('#mm-wel-worlds')?.addEventListener('click', () => openHubTab('worlds'));
  container.querySelector('#mm-wel-cw')?.addEventListener('click', () => openHubTab('course_world'));
  container.querySelector('#mm-wel-play11')?.addEventListener('click', () => loadWorldStage(0, 0, { startPlay: true }));

  container.querySelector('#mm-worlds-go-make')?.addEventListener('click', () => enterMakeLevelEditor({ freshBlank: true }));
  container.querySelector('#mm-worlds-close')?.addEventListener('click', () => {
    openOverlay = 'none';
    syncToolbarUi();
  });

  worldPillsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mm-world-idx]');
    if (!btn) return;
    selectedWorldIdx = Number(btn.getAttribute('data-mm-world-idx')) || 0;
    selectedStageIdx = 0;
    audio.playClick();
    renderWorldsMapPanel();
  });

  stagesGridEl?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-mm-stage-idx]');
    if (!card) return;
    const si = Number(card.getAttribute('data-mm-stage-idx')) || 0;
    selectedStageIdx = si;
    loadWorldStage(selectedWorldIdx, si, { startPlay: true });
  });

  cwSortEl?.addEventListener('change', () => {
    courseWorldSort = cwSortEl.value || 'newest';
    renderCourseWorldPanel();
  });
  container.querySelector('#mm-cw-refresh')?.addEventListener('click', () => fetchCourseWorldCourses(false));
  container.querySelector('#mm-cw-build')?.addEventListener('click', () => enterMakeLevelEditor({ freshBlank: true }));
  container.querySelector('#mm-cw-close')?.addEventListener('click', () => {
    openOverlay = 'none';
    syncToolbarUi();
  });

  cwListEl?.addEventListener('click', (e) => {
    if (e.target.closest('[data-mm-cw-empty-make]')) {
      enterMakeLevelEditor({ freshBlank: true });
      return;
    }
    const playBtn = e.target.closest('[data-mm-cw-play]');
    if (playBtn) {
      const id = playBtn.getAttribute('data-mm-cw-play');
      const found = courseWorldList.find((c) => String(c.id) === String(id));
      if (found) playCourseWorldCourse(found);
      return;
    }
    const remixBtn = e.target.closest('[data-mm-cw-remix]');
    if (remixBtn) {
      const id = remixBtn.getAttribute('data-mm-cw-remix');
      const found = courseWorldList.find((c) => String(c.id) === String(id));
      if (found) remixCourseWorldCourse(found);
    }
  });

  clearCheckBackBtn?.addEventListener('click', cancelClearCheckToEditor);

  titleInputEl?.addEventListener('input', () => {
    courseName = titleInputEl.value.slice(0, 38) || 'My Mario Course';
  });
  btnTestPlay?.addEventListener('click', () => switchMode('play'));
  btnUpload?.addEventListener('click', startClearCheckUpload);
  btnTheme?.addEventListener('click', () => {
    pushUndoSnapshot();
    const curIdx = THEME_ORDER.indexOf(resolveThemeKey(courseTheme));
    courseTheme = THEME_ORDER[(curIdx + 1) % THEME_ORDER.length];
    invalidateClearCheck();
    audio.playClick();
    showStatus(`🎨 Theme: ${getThemeDef(courseTheme).label}`, 1.8);
    syncToolbarUi();
  });
  btnBlank?.addEventListener('click', () => applyEditorQuickStart('blank'));
  btnFloor?.addEventListener('click', () => applyEditorQuickStart('floor'));
  btnRandom?.addEventListener('click', () => applyEditorQuickStart('random'));
  btnClear?.addEventListener('click', () => applyEditorQuickStart('clear'));
  btnUndo?.addEventListener('click', performUndo);
  btnSave?.addEventListener('click', () => saveCurrentToSlot(activeSlotIdx));
  editToolsEl?.querySelectorAll('[data-mm-load-slot]').forEach((b) => {
    b.addEventListener('click', () => {
      const idx = Number(b.getAttribute('data-mm-load-slot'));
      loadCustomSlot(idx, true);
    });
  });
  finishNowBtn?.addEventListener('click', collectAndComplete);

  vicLikeBtn?.addEventListener('click', async () => {
    if (activeSource.type !== 'course_world' || !activeSource.course || activeSource.liked) return;
    activeSource.liked = true;
    vicLikeBtn.disabled = true;
    vicLikeBtn.textContent = '💖 Course Liked!';
    audio.playSuccess();
    burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.4, 16);
    await reportCourseClear(activeSource.course.id, victoryState?.runTimeMs || 10000, true);
  });
  vicNextBtn?.addEventListener('click', advanceAfterVictory);
  vicWorldsBtn?.addEventListener('click', () => openHubTab('worlds'));
  vicEditBtn?.addEventListener('click', () => switchMode('edit'));
  vicCollectBtn?.addEventListener('click', collectAndComplete);

  const bindHoldPan = (btn, dir) => {
    if (!btn) return;
    const start = (e) => {
      e.preventDefault();
      panHoldDir = dir;
      camX = clamp(camX + dir * TILE * 5, 0, MAX_CAM_X);
    };
    const stop = () => {
      if (panHoldDir === dir) panHoldDir = 0;
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('pointerleave', stop);
  };
  bindHoldPan(btnPanL, -1);
  bindHoldPan(btnPanR, 1);

  paletteBarEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mm-tile]');
    if (!btn) return;
    selectPaletteTile(Number(btn.getAttribute('data-mm-tile')));
  });

  // =========================================================================
  // MULTI-TOUCH FLOATING ANALOG THUMBSTICK + ACTION ARC (WITH ⬇ STOMP!)
  // =========================================================================
  const STICK_MAX_R = 44;
  const STICK_DEADZONE = 0.12;

  function resetTouchStick() {
    touchStick.ptrId = null;
    touchStick.lx = 0;
    touchStick.ly = 0;
    touchStick.lastTs = 0;
    if (stickBaseEl) {
      stickBaseEl.classList.remove('is-active', 'is-sprint');
      stickBaseEl.style.left = '';
      stickBaseEl.style.top = '';
    }
    if (stickKnobEl) stickKnobEl.style.transform = 'translate(-50%, -50%)';
  }

  let touchGrabToggle = false;
  const touchGrabBtnEl =
    touchDockEl?.querySelector('[data-mm-touch="grab"]') ||
    touchDockEl?.querySelector('[data-mm-touch="run"]');

  function syncTouchGrabButtonVisual() {
    if (!touchGrabBtnEl) return;
    const carrying = Boolean(p1.heldShell);
    const isUnifiedRun = touchGrabBtnEl.getAttribute('data-mm-touch') === 'run';
    touchGrabBtnEl.classList.toggle('is-carrying', carrying || touchGrabToggle);
    const smallEl = touchGrabBtnEl.querySelector('small');
    if (smallEl) {
      smallEl.textContent = carrying
        ? 'THROW'
        : touchGrabToggle
        ? 'READY'
        : isUnifiedRun
        ? 'RUN/GRAB'
        : 'GRAB';
    }
  }

  function releaseAllTouchPlay() {
    resetTouchStick();
    activeTouchPtrs.clear();
    touchPlay.jump = false;
    touchPlay.spin = false;
    touchPlay.twirl = false;
    touchPlay.run = false;
    touchPlay.pound = false;
    touchPlay.grab = false;
    touchGrabToggle = false;
    panHoldDir = 0;
    isPainting = false;
    isScrubbingMinimap = false;
    paintPtrId = null;
    touchDockEl?.querySelectorAll('[data-mm-touch]').forEach((b) => b.classList.remove('is-down'));
    syncTouchGrabButtonVisual();
  }

  function recomputeTouchFlags() {
    touchPlay.jump = false;
    touchPlay.spin = false;
    touchPlay.twirl = false;
    touchPlay.run = false;
    touchPlay.pound = false;
    touchPlay.grab = false;
    activeTouchPtrs.forEach((act) => {
      if (act === 'jump') touchPlay.jump = true;
      else if (act === 'spin') touchPlay.spin = true;
      else if (act === 'twirl') touchPlay.twirl = true;
      else if (act === 'run') touchPlay.run = true;
      else if (act === 'pound') touchPlay.pound = true;
      else if (act === 'grab') touchPlay.grab = true;
    });
    touchDockEl?.querySelectorAll('[data-mm-touch]').forEach((b) => {
      const a = b.getAttribute('data-mm-touch');
      const down =
        (a === 'jump' && touchPlay.jump) ||
        (a === 'spin' && touchPlay.spin) ||
        (a === 'twirl' && touchPlay.twirl) ||
        (a === 'run' && touchPlay.run) ||
        (a === 'pound' && touchPlay.pound) ||
        (a === 'grab' && touchPlay.grab);
      b.classList.toggle('is-down', down);
    });
    syncTouchGrabButtonVisual();
  }

  const onBlockTouchMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    return false;
  };
  const onBlockTouchCallout = (e) => {
    if (e.cancelable) e.preventDefault();
  };

  const onStickPointerDown = (e) => {
    if (touchStick.ptrId !== null && performance.now() - touchStick.lastTs > 900) resetTouchStick();
    if (touchStick.ptrId !== null || !stickZoneEl) return;
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    touchStick.ptrId = e.pointerId;
    touchStick.lastTs = performance.now();
    try { stickZoneEl.setPointerCapture(e.pointerId); } catch {}
    const rect = stickZoneEl.getBoundingClientRect();
    const loc = mapClientToLocalZone(rect, e.clientX, e.clientY);
    touchStick.originX = clamp(loc.x, 44, Math.max(48, loc.width - 44));
    touchStick.originY = clamp(loc.y, 44, Math.max(48, loc.height - 44));
    touchStick.lx = 0;
    touchStick.ly = 0;
    if (stickBaseEl) {
      stickBaseEl.style.left = `${touchStick.originX}px`;
      stickBaseEl.style.top = `${touchStick.originY}px`;
      stickBaseEl.classList.add('is-active');
      stickBaseEl.classList.remove('is-sprint');
    }
    if (stickKnobEl) stickKnobEl.style.transform = 'translate(-50%, -50%)';
  };

  const updateStickFromEvent = (e) => {
    if (touchStick.ptrId === null || e.pointerId !== touchStick.ptrId || !stickZoneEl) return;
    touchStick.lastTs = performance.now();
    const rect = stickZoneEl.getBoundingClientRect();
    const loc = mapClientToLocalZone(rect, e.clientX, e.clientY);
    const dx = loc.x - touchStick.originX;
    const dy = loc.y - touchStick.originY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(STICK_MAX_R, dist);
    const kx = dist > 0.5 ? (dx / dist) * clamped : 0;
    const ky = dist > 0.5 ? (dy / dist) * clamped : 0;
    if (stickKnobEl) {
      stickKnobEl.style.transform = `translate(calc(-50% + ${kx.toFixed(1)}px), calc(-50% + ${ky.toFixed(1)}px))`;
    }
    const mag = clamped / STICK_MAX_R;
    if (mag < STICK_DEADZONE) {
      touchStick.lx = 0;
      touchStick.ly = 0;
    } else {
      const smooth = (mag - STICK_DEADZONE) / (1 - STICK_DEADZONE);
      touchStick.lx = (dx / dist) * smooth;
      touchStick.ly = (dy / dist) * smooth;
    }
    stickBaseEl?.classList.toggle('is-sprint', Math.abs(touchStick.lx) > 0.78);
  };

  const onStickPointerEnd = (e) => {
    if (touchStick.ptrId === null) return;
    if (e && e.pointerId !== undefined && e.pointerId !== touchStick.ptrId) return;
    resetTouchStick();
  };

  stickZoneEl?.addEventListener('pointerdown', onStickPointerDown);
  stickZoneEl?.addEventListener('pointermove', updateStickFromEvent);
  stickZoneEl?.addEventListener('pointerup', onStickPointerEnd);
  stickZoneEl?.addEventListener('pointercancel', onStickPointerEnd);
  stickZoneEl?.addEventListener('lostpointercapture', onStickPointerEnd);

  touchDockEl?.addEventListener('contextmenu', onBlockTouchMenu);
  touchDockEl?.addEventListener('selectstart', onBlockTouchMenu);
  touchDockEl?.addEventListener('touchstart', onBlockTouchCallout, { passive: false });

  touchDockEl?.querySelectorAll('[data-mm-touch]').forEach((btn) => {
    const act = btn.getAttribute('data-mm-touch');
    btn.addEventListener('contextmenu', onBlockTouchMenu);
    btn.addEventListener('pointerdown', (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (act === 'warp') {
        if (clearCheck?.active) return;
        if (!p1.bubble) enterBubble(p1, { isKo: false, duration: 0.42 });
        else if (!p1.bubbleKo) popBubble(p1);
        return;
      }
      activeTouchPtrs.set(e.pointerId, act);
      try { btn.setPointerCapture(e.pointerId); } catch {}
      if (act === 'jump') {
        p1.jumpBuf = 0.12;
        if (p1.bubble && !p1.bubbleKo && p1.bubbleTimer > 0.35) popBubble(p1);
      } else if (act === 'spin') {
        if (p1.onGround) spinQueued[0] = true;
        else twirlQueued[0] = true;
        if (p1.bubble && !p1.bubbleKo && p1.bubbleTimer > 0.35) popBubble(p1);
      } else if (act === 'run') {
        if (p1.heldShell || findNearbyIdleShell(p1)) {
          grabTapQueued[0] = true;
        }
      } else if (act === 'twirl') {
        twirlQueued[0] = true;
        if (p1.bubble && !p1.bubbleKo && p1.bubbleTimer > 0.35) popBubble(p1);
      } else if (act === 'pound') {
        poundQueued[0] = true;
      } else if (act === 'grab') {
        if (p1.heldShell || findNearbyIdleShell(p1)) {
          grabTapQueued[0] = true;
          touchGrabToggle = false;
        } else {
          touchGrabToggle = !touchGrabToggle;
          audio.playClick();
        }
      }
      recomputeTouchFlags();
    });
    const endBtn = (e) => {
      if (!activeTouchPtrs.has(e.pointerId)) return;
      activeTouchPtrs.delete(e.pointerId);
      recomputeTouchFlags();
    };
    btn.addEventListener('pointerup', endBtn);
    btn.addEventListener('pointercancel', endBtn);
    btn.addEventListener('lostpointercapture', endBtn);
  });

  const onWindowPointerMove = (e) => {
    if (touchStick.ptrId !== null && e.pointerId === touchStick.ptrId) updateStickFromEvent(e);
  };

  const onWindowPointerEnd = (e) => {
    if (e.pointerId !== undefined && e.pointerId === touchStick.ptrId) resetTouchStick();
    if (e.pointerId !== undefined && activeTouchPtrs.has(e.pointerId)) {
      activeTouchPtrs.delete(e.pointerId);
      recomputeTouchFlags();
    }
    if (e.pointerId === paintPtrId) endCanvasPaint(e);
    panHoldDir = 0;
  };
  window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
  window.addEventListener('pointerup', onWindowPointerEnd);
  window.addEventListener('pointercancel', onWindowPointerEnd);
  window.addEventListener('blur', releaseAllTouchPlay);

  // =========================================================================
  // KAWAII 60FPS CANVAS RENDERING (ALL 8 THEMES + 8 BOSSES + GROUND-POUND!)
  // =========================================================================
  function drawSkyAndBackdrop() {
    const thKey = resolveThemeKey(courseTheme);
    const th = getThemeDef(thKey);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, th.skyTop);
    sky.addColorStop(0.55, th.skyMid);
    sky.addColorStop(1, th.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    if (thKey === 'overworld') {
      const sx = W - 110 - ((camX * 0.04) % 120);
      const sy = 76;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
      ctx.beginPath(); ctx.arc(sx, sy, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(sx, sy, 28, 0, Math.PI * 2); ctx.fill();
      drawCuteFace(ctx, sx, sy + 2, { blink: Math.sin(animT * 1.1) > 0.96, mood: 'happy', scale: 0.72, eyeSpread: 6 });

      for (let i = 0; i < 6; i++) {
        const cx = ((((i * 230 - camX * 0.18 + animT * 8) % (W + 180)) + W + 180) % (W + 180)) - 90;
        const cy = 62 + (i % 3) * 44;
        drawKawaiiCloud(ctx, cx, cy, 0.85 + (i % 2) * 0.2, i % 2 === 0);
      }
      for (let i = 0; i < 7; i++) {
        const hx = ((((i * 260 - camX * 0.3) % (W + 260)) + W + 260) % (W + 260)) - 130;
        const hr = 75 + (i % 3) * 28;
        ctx.fillStyle = i % 2 === 0 ? th.hillBack : th.hillFront;
        ctx.beginPath(); ctx.arc(hx, H - 24, hr, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#14532d';
        ctx.fillRect(hx - 10, H - 24 - hr * 0.45, 4, 10);
        ctx.fillRect(hx + 6, H - 24 - hr * 0.45, 4, 10);
      }
    } else if (thKey === 'desert') {
      // Glowing Desert Sun + Golden Pyramids + Shimmering Sand Motes!
      const sx = W - 125 - ((camX * 0.03) % 100);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      ctx.beginPath(); ctx.arc(sx, 82, 54, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(sx, 82, 32, 0, Math.PI * 2); ctx.fill();
      drawCuteFace(ctx, sx, 84, { blink: false, mood: 'grin', scale: 0.72, eyeSpread: 6 });
      for (let i = 0; i < 6; i++) {
        const px = ((((i * 280 - camX * 0.24) % (W + 280)) + W + 280) % (W + 280)) - 140;
        const ph = 130 + (i % 3) * 42;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(180, 83, 9, 0.55)' : 'rgba(217, 119, 6, 0.62)';
        ctx.beginPath();
        ctx.moveTo(px - ph, H - 24);
        ctx.lineTo(px, H - 24 - ph);
        ctx.lineTo(px + ph, H - 24);
        ctx.closePath();
        ctx.fill();
      }
      for (let i = 0; i < 16; i++) {
        const mx = ((i * 93 + animT * 42) % W + W) % W;
        const my = 120 + ((i * 47 + Math.sin(animT * 2 + i) * 18) % (H - 160));
        ctx.fillStyle = 'rgba(254, 243, 199, 0.65)';
        ctx.fillRect(mx, my, 4, 2);
      }
    } else if (thKey === 'cavern') {
      // Glowing Crystal Spires & Twinkling Starlight Geodes!
      for (let i = 0; i < 9; i++) {
        const cx = ((((i * 190 - camX * 0.22) % (W + 190)) + W + 190) % (W + 190)) - 95;
        const h = 80 + (i % 3) * 38;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.26)' : 'rgba(192, 132, 252, 0.28)';
        ctx.beginPath();
        ctx.moveTo(cx - 24, H);
        ctx.lineTo(cx, H - h);
        ctx.lineTo(cx + 24, H);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - 16, 0);
        ctx.lineTo(cx, h * 0.55);
        ctx.lineTo(cx + 16, 0);
        ctx.closePath();
        ctx.fill();
      }
      for (let i = 0; i < 20; i++) {
        const sx = (i * 83 + 29) % W;
        const sy = (i * 59 + 40) % (H - 80);
        if (Math.sin(animT * 3 + i) > 0.2) drawSparkleStar(ctx, sx, sy, 4, i % 2 === 0 ? '#7dd3fc' : '#e879f9', animT + i);
      }
    } else if (thKey === 'sakura') {
      const rx = W * 0.52 - camX * 0.08;
      const rCols = ['rgba(251,113,133,0.28)', 'rgba(251,191,36,0.28)', 'rgba(74,222,128,0.26)', 'rgba(56,189,248,0.28)'];
      rCols.forEach((rc, idx) => {
        ctx.strokeStyle = rc;
        ctx.lineWidth = 11;
        ctx.beginPath(); ctx.arc(rx, H - 20, 290 - idx * 12, Math.PI, 0); ctx.stroke();
      });
      for (let i = 0; i < 8; i++) {
        const cx = ((((i * 190 - camX * 0.2 + animT * 11) % (W + 160)) + W + 160) % (W + 160)) - 80;
        const cy = 58 + (i % 4) * 56;
        drawKawaiiCloud(ctx, cx, cy, 0.8 + (i % 3) * 0.16, true);
      }
      for (let i = 0; i < 16; i++) {
        const px = ((i * 89 + animT * 28) % (W + 30)) - 15;
        const py = ((i * 61 + animT * 22) % (H + 20)) - 10;
        ctx.save(); ctx.translate(px, py); ctx.rotate(animT * 1.4 + i);
        ctx.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fef08a';
        ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (thKey === 'forest') {
      // Twilight Blossom Canopy + Glowing Fireflies!
      for (let i = 0; i < 8; i++) {
        const tx = ((((i * 200 - camX * 0.24) % (W + 200)) + W + 200) % (W + 200)) - 100;
        ctx.fillStyle = 'rgba(46, 16, 48, 0.62)';
        ctx.fillRect(tx - 16, 170, 32, H - 170);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 114, 182, 0.36)' : 'rgba(16, 185, 129, 0.34)';
        ctx.beginPath(); ctx.arc(tx, 168, 66, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 18; i++) {
        const fx = ((i * 97 + Math.sin(animT * 1.6 + i) * 36) % W + W) % W;
        const fy = 90 + ((i * 67 + Math.cos(animT * 1.9 + i) * 26) % (H - 140));
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fda4af';
        ctx.beginPath(); ctx.arc(fx, fy, 2.8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (thKey === 'ice') {
      // Aurora Borealis Ribbons + Glacier Peaks + Snowflakes!
      for (let b = 0; b < 3; b++) {
        ctx.strokeStyle = b === 0 ? 'rgba(52, 211, 153, 0.24)' : b === 1 ? 'rgba(56, 189, 248, 0.24)' : 'rgba(192, 132, 252, 0.22)';
        ctx.lineWidth = 22;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 48) {
          const ay = 68 + b * 28 + Math.sin(animT * 1.5 + x * 0.01 + b) * 18;
          if (x === 0) ctx.moveTo(x, ay);
          else ctx.lineTo(x, ay);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const mx = ((((i * 240 - camX * 0.26) % (W + 240)) + W + 240) % (W + 240)) - 120;
        const mh = 150 + (i % 3) * 38;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(125, 211, 252, 0.42)' : 'rgba(224, 242, 254, 0.35)';
        ctx.beginPath();
        ctx.moveTo(mx - 120, H - 20);
        ctx.lineTo(mx, H - 20 - mh);
        ctx.lineTo(mx + 120, H - 20);
        ctx.closePath();
        ctx.fill();
      }
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 73 + Math.sin(animT + i) * 24) % W + W) % W;
        const sy = ((i * 49 + animT * 36) % H + H) % H;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath(); ctx.arc(sx, sy, 2 + (i % 3) * 0.8, 0, Math.PI * 2); ctx.fill();
      }
    } else if (thKey === 'ghost') {
      // Glowing Neon Moon + Haunted Mansion Windows + Spirit Wisps!
      const mx = W - 120;
      ctx.fillStyle = 'rgba(233, 213, 255, 0.22)';
      ctx.beginPath(); ctx.arc(mx, 84, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5d0fe';
      ctx.beginPath(); ctx.arc(mx, 84, 30, 0, Math.PI * 2); ctx.fill();
      drawCuteFace(ctx, mx, 86, { blink: false, mood: 'grin', scale: 0.7, eyeSpread: 6 });
      for (let i = 0; i < 7; i++) {
        const ax = ((((i * 210 - camX * 0.22) % (W + 210)) + W + 210) % (W + 210)) - 105;
        ctx.fillStyle = 'rgba(88, 28, 135, 0.48)';
        ctx.fillRect(ax, 130, 38, H - 130);
        ctx.fillStyle = 'rgba(232, 121, 249, 0.16)';
        ctx.beginPath(); ctx.roundRect(ax + 70, 150, 52, 92, [26, 26, 4, 4]); ctx.fill();
      }
      for (let i = 0; i < 14; i++) {
        const wx = ((i * 107 + Math.sin(animT * 1.4 + i) * 32) % W + W) % W;
        const wy = 90 + ((i * 71 + Math.cos(animT * 2 + i) * 28) % (H - 130));
        ctx.fillStyle = 'rgba(232, 121, 249, 0.32)';
        ctx.beginPath(); ctx.arc(wx, wy, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f5d0fe';
        ctx.beginPath(); ctx.arc(wx, wy, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Lava Castle Gothic Arches & Embers!
      for (let i = 0; i < 7; i++) {
        const ax = ((((i * 210 - camX * 0.25) % (W + 210)) + W + 210) % (W + 210)) - 105;
        ctx.fillStyle = 'rgba(30, 12, 34, 0.72)';
        ctx.fillRect(ax, 120, 44, H - 120);
        ctx.beginPath();
        ctx.arc(ax + 105, 195, 62, Math.PI, 0);
        ctx.lineTo(ax + 167, H);
        ctx.lineTo(ax + 43, H);
        ctx.closePath();
        ctx.fillStyle = 'rgba(18, 6, 22, 0.55)';
        ctx.fill();
      }
      for (let i = 0; i < 18; i++) {
        const ex = ((i * 97 + Math.sin(animT * 2 + i) * 26) % W + W) % W;
        const ey = H - ((i * 53 + animT * 46) % (H - 30));
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.beginPath(); ctx.arc(ex, ey, 2.2 + (i % 3) * 0.8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function drawCastleLavaBottom() {
    if (resolveThemeKey(courseTheme) !== 'castle') return;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.88)';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const wy = H - 14 + Math.sin(animT * 5 + (x + camX) * 0.04) * 4;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const wy = H - 14 + Math.sin(animT * 5 + (x + camX) * 0.04) * 4;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  function drawTile(gridRef, c, r, t, isEditPreview = false) {
    if (t === T_EMPTY) return;
    const th = getThemeDef(courseTheme);
    const key = `${r},${c}`;
    const bump = !isEditPreview && bumpMap.get(key) ? Math.sin(bumpMap.get(key).t * Math.PI) * 11 : 0;
    const x = c * TILE;
    const y = r * TILE - bump;
    const s = TILE;

    if (t === T_GROUND) {
      const hasTopNeighbor = r > 0 && gridRef[r - 1][c] === T_GROUND;
      ctx.fillStyle = th.groundFill;
      ctx.fillRect(x, y, s, s);
      ctx.fillStyle = th.groundDark;
      ctx.fillRect(x + 4, y + s - 7, s - 8, 4);
      ctx.fillRect(x + 8, y + 16, 6, 5);
      ctx.fillRect(x + 22, y + 20, 8, 5);
      if (!hasTopNeighbor) {
        ctx.fillStyle = th.groundTop;
        ctx.beginPath(); ctx.roundRect(x, y, s, 12, [5, 5, 3, 3]); ctx.fill();
        ctx.fillStyle = th.groundTopHi;
        ctx.fillRect(x + 4, y + 2, s - 8, 3);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
      return;
    }

    if (t === T_BRICK) {
      ctx.fillStyle = th.brickA;
      ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 4); ctx.fill();
      ctx.fillStyle = th.brickB;
      ctx.fillRect(x + 2, y + s * 0.5, s - 4, s * 0.45);
      ctx.strokeStyle = th.brickMortar;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + s * 0.5); ctx.lineTo(x + s - 1, y + s * 0.5);
      ctx.moveTo(x + s * 0.5, y + 1); ctx.lineTo(x + s * 0.5, y + s * 0.5);
      ctx.moveTo(x + s * 0.25, y + s * 0.5); ctx.lineTo(x + s * 0.25, y + s - 1);
      ctx.moveTo(x + s * 0.75, y + s * 0.5); ctx.lineTo(x + s * 0.75, y + s - 1);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.32)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x + 1.5, y + 1.5, s - 3, s - 3);
      return;
    }

    if (t === T_QBLOCK || t === T_POWER) {
      const isPow = t === T_POWER;
      const pulse = Math.sin(animT * 5 + c * 0.6) * 0.5 + 0.5;
      const bg = ctx.createLinearGradient(x, y, x, y + s);
      if (isPow) {
        bg.addColorStop(0, '#fbcfe8'); bg.addColorStop(0.45, '#ec4899'); bg.addColorStop(1, '#9d174d');
      } else {
        bg.addColorStop(0, '#fef08a'); bg.addColorStop(0.5, '#f59e0b'); bg.addColorStop(1, '#b45309');
      }
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, s - 3, s - 3, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(120, 53, 15, 0.55)';
      [[6, 6], [s - 6, 6], [6, s - 6], [s - 6, s - 6]].forEach(([rx, ry]) => {
        ctx.beginPath(); ctx.arc(x + rx, y + ry, 2, 0, Math.PI * 2); ctx.fill();
      });
      const bob = Math.sin(animT * 6 + c) * 1.8;
      if (isPow) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(x + s * 0.5, y + s * 0.45 + bob, 9, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(x + s * 0.5, y + s * 0.37 + bob, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath(); ctx.roundRect(x + s * 0.5 - 5.5, y + s * 0.45 + bob, 11, 8, 3); ctx.fill();
        if (pulse > 0.72) drawSparkleStar(ctx, x + s - 8, y + 9, 4.5, '#fef08a', animT * 3);
      } else {
        ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#78350f';
        ctx.fillText('?', x + s * 0.5 + 1.5, y + s * 0.54 + bob + 1.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('?', x + s * 0.5, y + s * 0.54 + bob);
      }
      return;
    }

    if (t === T_USED) {
      ctx.fillStyle = '#78563a';
      ctx.strokeStyle = '#452b18';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, s - 3, s - 3, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#452b18';
      [[7, 7], [s - 7, 7], [7, s - 7], [s - 7, s - 7]].forEach(([rx, ry]) => {
        ctx.beginPath(); ctx.arc(x + rx, y + ry, 2, 0, Math.PI * 2); ctx.fill();
      });
      return;
    }

    if (t === T_CLOUD) {
      const cg = ctx.createLinearGradient(0, y, 0, y + 20);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.65, '#fbcfe8'); cg.addColorStop(1, '#f472b6');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(x, y + 1, s, 17, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(x + 10, y + 4, 6, Math.PI, 0);
      ctx.arc(x + 20, y + 3, 7, Math.PI, 0);
      ctx.arc(x + 30, y + 4, 6, Math.PI, 0);
      ctx.fill();
      return;
    }

    if (t === T_PIPE) {
      const isTop = r === 0 || gridRef[r - 1][c] !== T_PIPE;
      const pg = ctx.createLinearGradient(x, 0, x + s, 0);
      pg.addColorStop(0, '#15803d'); pg.addColorStop(0.28, '#4ade80');
      pg.addColorStop(0.5, '#22c55e'); pg.addColorStop(0.85, '#166534'); pg.addColorStop(1, '#052e16');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 2;
      if (isTop) {
        ctx.fillRect(x + 4, y + 14, s - 8, s - 14);
        ctx.strokeRect(x + 4, y + 14, s - 8, s - 14);
        ctx.beginPath(); ctx.roundRect(x, y, s, 15, 4); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.fillRect(x + 8, y + 3, 5, 9);
      } else {
        ctx.fillRect(x + 4, y, s - 8, s);
        ctx.strokeRect(x + 4, y, s - 8, s);
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.fillRect(x + 10, y, 5, s);
      }
      return;
    }

    if (t === T_COIN) {
      const spin = Math.max(0.22, Math.abs(Math.cos(animT * 4.5 + c * 0.55)));
      const cy = y + s * 0.5 + Math.sin(animT * 5 + c) * 2.5;
      ctx.save();
      ctx.translate(x + s * 0.5, cy);
      ctx.scale(spin, 1);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-2.5, -6, 5, 12);
      ctx.restore();
      if (Math.sin(animT * 4 + c * 1.7) > 0.8) drawSparkleStar(ctx, x + s * 0.72, y + s * 0.25, 4.5, '#ffffff', animT * 3);
      return;
    }

    if (t === T_SPRING) {
      const spAnim = !isEditPreview && springMap.get(key) ? Math.sin(springMap.get(key).t * Math.PI) : 0;
      const comp = spAnim * 9;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + s - 2);
      ctx.lineTo(x + s - 8, y + s - 9 + comp * 0.4);
      ctx.lineTo(x + 8, y + s - 16 + comp * 0.7);
      ctx.lineTo(x + s - 8, y + 14 + comp);
      ctx.stroke();
      const sg = ctx.createLinearGradient(0, y + comp, 0, y + 16 + comp);
      sg.addColorStop(0, '#fef08a'); sg.addColorStop(0.45, '#f43f5e'); sg.addColorStop(1, '#be123c');
      ctx.fillStyle = sg;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + 2, y + 2 + comp, s - 4, 14, 7); ctx.fill(); ctx.stroke();
      drawCuteHeart(ctx, x + s * 0.5, y + 9 + comp, 4.5, '#ffffff', null, false);
      return;
    }

    if (t === T_FIREBAR) {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + 2, y + 2, s - 4, s - 4, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.arc(x + s * 0.5, y + s * 0.5, 6, 0, Math.PI * 2); ctx.fill();
      if (isEditPreview || mode === 'edit') {
        const ang = animT * 2 + c;
        for (let k = 1; k <= 3; k++) {
          const fx = x + s * 0.5 + Math.cos(ang) * (k * 18);
          const fy = y + s * 0.5 + Math.sin(ang) * (k * 18);
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      return;
    }

    if (t === T_CHECKPOINT) {
      const lit = !isEditPreview && mode === 'play' && reachedCheckpoints.has(key);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + s * 0.44, y - 18, 5, s + 18);
      ctx.fillStyle = lit ? '#fde047' : '#f472b6';
      ctx.beginPath(); ctx.arc(x + s * 0.44 + 2.5, y - 20, 6, 0, Math.PI * 2); ctx.fill();
      const wave = Math.sin(animT * 6) * 3;
      ctx.fillStyle = lit ? '#facc15' : '#fb7185';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + s * 0.44 + 5, y - 16);
      ctx.lineTo(x + s + 12, y - 7 + wave);
      ctx.lineTo(x + s * 0.44 + 5, y + 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawCuteHeart(ctx, x + s * 0.44 + 14, y - 6 + wave * 0.4, 4.5, '#ffffff', null, false);
      return;
    }

    if (t === T_GOAL) {
      const poleX = x + s * 0.5;
      const botY = y + s;
      const topY = Math.max(24, botY - s * 5.2);
      const castX = poleX + 34;
      const castW = 84;
      const castH = 92;
      const castY = botY - castH;
      const cg = ctx.createLinearGradient(castX, castY, castX, botY);
      cg.addColorStop(0, resolveThemeKey(courseTheme) === 'castle' ? '#64748b' : '#f9a8d4');
      cg.addColorStop(1, resolveThemeKey(courseTheme) === 'castle' ? '#1e293b' : '#be185d');
      ctx.fillStyle = cg;
      ctx.strokeStyle = '#fff1f7';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(castX, castY + 14, castW, castH - 14, [6, 6, 0, 0]); ctx.fill(); ctx.stroke();
      for (let m = 0; m < 4; m++) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(castX + 5 + m * 20, castY + 4, 13, 12);
      }
      ctx.fillStyle = '#1e102c';
      ctx.beginPath();
      ctx.arc(castX + castW * 0.5, botY - 22, 16, Math.PI, 0);
      ctx.lineTo(castX + castW * 0.5 + 16, botY);
      ctx.lineTo(castX + castW * 0.5 - 16, botY);
      ctx.closePath();
      ctx.fill();
      drawCuteHeart(ctx, castX + castW * 0.5, castY + 34, 8, '#fde047', '#ffffff', true);

      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(poleX - 13, botY - 16, 26, 16, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(poleX - 3, topY, 6, botY - 16 - topY);
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(poleX, topY, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const slideFrac = goalSlide ? clamp(goalSlide.timer / 0.85, 0, 1) : 0;
      const flagY = topY + 12 + slideFrac * (botY - 56 - topY);
      ctx.fillStyle = '#ec4899';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(poleX - 3, flagY);
      ctx.lineTo(poleX - 42, flagY + 13 + Math.sin(animT * 6) * 2.5);
      ctx.lineTo(poleX - 3, flagY + 26);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawSparkleStar(ctx, poleX - 18, flagY + 13, 6, '#fef08a', animT * 2);
      return;
    }

    if (t === T_ICE) {
      const ig = ctx.createLinearGradient(x, y, x + s, y + s);
      ig.addColorStop(0, '#e0f2fe'); ig.addColorStop(0.5, '#38bdf8'); ig.addColorStop(1, '#0284c7');
      ctx.fillStyle = ig;
      ctx.strokeStyle = '#f0f9ff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 4); ctx.lineTo(x + 16, y + 4);
      ctx.lineTo(x + 8, y + s - 5); ctx.lineTo(x + 3, y + s - 5);
      ctx.closePath(); ctx.fill();
      return;
    }

    if (t === T_GOOMBA) drawGoombaSprite(x + s * 0.5, y + s - 15, animT * 4, 'walk');
    else if (t === T_KOOPA) drawKoopaSprite(x + s * 0.5, y + s - 17, -1, animT * 4, 'walk');
  }

  function drawGoombaSprite(x, y, phase, state) {
    ctx.save();
    ctx.translate(x, y);
    if (state === 'squished') { ctx.translate(0, 10); ctx.scale(1.38, 0.36); }
    else if (state === 'dead') ctx.scale(1, -1);
    const waddle = state === 'walk' ? Math.sin(phase) * 3 : 0;
    ctx.fillStyle = '#291509';
    ctx.beginPath();
    ctx.ellipse(-7, 12 + waddle, 6, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(7, 12 - waddle, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.roundRect(-8, 1, 16, 11, 5); ctx.fill();
    const mg = ctx.createRadialGradient(-4, -8, 2, 0, -3, 18);
    mg.addColorStop(0, '#f59e0b'); mg.addColorStop(0.55, '#b45309'); mg.addColorStop(1, '#78350f');
    ctx.fillStyle = mg; ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-15, 3);
    ctx.quadraticCurveTo(-16, -15, 0, -16);
    ctx.quadraticCurveTo(16, -15, 15, 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    drawCuteFace(ctx, 0, -3, { blink: false, mood: 'fierce', scale: 0.72, eyeSpread: 5.5 });
    ctx.restore();
  }

  function drawKoopaSprite(x, y, dir, phase, state, nearPickup = false) {
    ctx.save();
    ctx.translate(x, y);
    if (state === 'dead') ctx.scale(1, -1);
    const isShell = state === 'shell' || state === 'sliding' || state === 'held';
    const waddle = state === 'walk' ? Math.sin(phase) * 3.5 : 0;

    // Vivid emerald-gold glow & grab sparkle when CARRIED by a player!
    if (state === 'held') {
      const pulse = 0.5 + 0.5 * Math.sin(animT * 12);
      ctx.fillStyle = `rgba(74, 222, 128, ${0.26 + pulse * 0.16})`;
      ctx.beginPath();
      ctx.arc(0, 1, 20 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 1, 17, 0, Math.PI * 2);
      ctx.stroke();
    } else if (state === 'shell' && nearPickup) {
      // Subtle inviting pickup ring when standing right next to a stationary idle shell!
      const pulse = 0.5 + 0.5 * Math.sin(animT * 9);
      ctx.strokeStyle = `rgba(253, 224, 71, ${0.48 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 2, 17 + pulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!isShell) {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(-6, 14 + waddle, 5.5, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(6, 14 - waddle, 5.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#854d0e'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(dir * 10, -7, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.beginPath(); ctx.arc(dir * 13, -9, 2.1, 0, Math.PI * 2); ctx.fill();
    }

    const sg = ctx.createRadialGradient(-4, -3, 2, 0, 2, 16);
    if (state === 'held') {
      sg.addColorStop(0, '#dcfce7');
      sg.addColorStop(0.45, '#4ade80');
      sg.addColorStop(1, '#15803d');
    } else {
      sg.addColorStop(0, '#86efac');
      sg.addColorStop(0.55, '#16a34a');
      sg.addColorStop(1, '#14532d');
    }
    ctx.fillStyle = sg;
    ctx.strokeStyle = state === 'held' ? '#fef08a' : '#ffffff';
    ctx.lineWidth = state === 'held' ? 2.4 : 1.8;
    ctx.beginPath(); ctx.ellipse(0, isShell ? 2 : 3, 14, isShell ? 11 : 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Animated spinning stripe when sliding fast!
    if (state === 'sliding') {
      const spinOffset = Math.sin(phase * 1.4) * 8;
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(spinOffset, -7);
      ctx.lineTo(spinOffset, 9);
      ctx.stroke();
    }

    ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-12, isShell ? 6 : 8); ctx.lineTo(12, isShell ? 6 : 8); ctx.stroke();

    if (state === 'held') {
      const sx = Math.cos(animT * 7) * 14;
      const sy = -10 + Math.sin(animT * 7) * 4;
      drawSparkleStar(ctx, sx, sy, 5.5, '#fef08a', animT * 4);
    }
    ctx.restore();
  }

  function drawItemSprite(it) {
    ctx.save();
    ctx.translate(it.x, it.y);
    if (it.kind === 'mushroom') {
      ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-8, 0, 16, 12, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 2, 14, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -6, 4, 0, Math.PI * 2);
      ctx.arc(-8, -3, 2.8, 0, Math.PI * 2);
      ctx.arc(8, -3, 2.8, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, 0, 6, { blink: false, mood: 'happy', scale: 0.55, eyeSpread: 4.5 });
    } else {
      const hue = (animT * 240) % 360;
      ctx.rotate(Math.sin(animT * 8) * 0.18);
      ctx.fillStyle = `hsla(${hue}, 96%, 68%, 0.34)`;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? 15 : 7.5;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawCuteFace(ctx, 0, 1, { blink: false, mood: 'grin', scale: 0.56, eyeSpread: 4.8 });
    }
    ctx.restore();
  }

  // =========================================================================
  // 8 UNIQUE HAND-ILLUSTRATED MULTI-HP BOSSES + BOSS SEAL GATE + HP BAR!
  // =========================================================================
  function drawBossSprite(b) {
    if (!b || (b.defeated && b.defeatTimer > 1.25)) return;
    ctx.save();
    if (b.state === 'teleport') {
      // Destination shimmer warning ring!
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.tpTargetX, b.tpTargetY, 26 + Math.sin(animT * 18) * 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(b.x, b.y);
    if (b.defeated) {
      ctx.globalAlpha = clamp(1 - b.defeatTimer / 1.25, 0, 1);
      ctx.rotate(b.defeatTimer * 9);
    } else {
      ctx.globalAlpha = b.alpha ?? 1;
    }

    // Phase 2 Rage Aura!
    if (b.phase === 2 && !b.defeated) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
      ctx.beginPath(); ctx.arc(0, 0, 48 + Math.sin(animT * 12) * 5, 0, Math.PI * 2); ctx.fill();
    }
    // Hit flash tint
    const hitFlash = b.flashT > 0 && Math.floor(animT * 24) % 2 === 0;
    ctx.scale(b.squashX, b.squashY);

    if (b.id === 'goomba_king') {
      // Mega Goomba King with Royal Crown!
      ctx.fillStyle = '#291509';
      ctx.beginPath();
      ctx.ellipse(-16, 26, 13, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(16, 26, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.roundRect(-18, 2, 36, 24, 9); ctx.fill();
      ctx.fillStyle = hitFlash ? '#ffffff' : '#b45309';
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-34, 8);
      ctx.quadraticCurveTo(-36, -34, 0, -34);
      ctx.quadraticCurveTo(36, -34, 34, 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawKawaiiAccessory(ctx, 0, -38, 'crown', 1.55);
      drawCuteFace(ctx, b.facing * 4, -8, { blink: false, mood: 'fierce', scale: 1.3, eyeSpread: 11 });
    } else if (b.id === 'pharaoh_pokey') {
      // Stacked Golden Cactus-Pharaoh Segments!
      for (let seg = 0; seg < 4; seg++) {
        const sy = 22 - seg * 18;
        const sw = 20 - seg * 1.2;
        ctx.fillStyle = hitFlash ? '#ffffff' : seg === 3 ? '#f59e0b' : '#eab308';
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(Math.sin(animT * 5 + seg) * 3, sy, sw, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Pharaoh Headdress stripes
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.roundRect(-24, -44, 48, 16, 6); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-20, -40, 40, 4);
      drawSparkleStar(ctx, 0, -48, 8, '#fef08a', animT * 3);
      drawCuteFace(ctx, b.facing * 3, -32, { blink: false, mood: 'fierce', scale: 1.0, eyeSpread: 9 });
    } else if (b.id === 'buzzy_titan') {
      // Crystal-Spiked Buzzy Shell Titan!
      if (b.state === 'dizzy') ctx.scale(1, -1);
      ctx.fillStyle = hitFlash ? '#ffffff' : b.armorCrackedT > 0 ? '#38bdf8' : '#0369a1';
      ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 4, 32, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Crystal armor spikes when armored!
      if (b.armorCrackedT <= 0 && b.state !== 'dizzy') {
        ctx.fillStyle = '#7dd3fc';
        [-18, 0, 18].forEach((sx) => {
          ctx.beginPath(); ctx.moveTo(sx - 6, -16); ctx.lineTo(sx, -34); ctx.lineTo(sx + 6, -16); ctx.closePath(); ctx.fill();
        });
      }
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(b.facing * 20, 8, 11, 0, Math.PI * 2); ctx.fill();
      drawCuteFace(ctx, b.facing * 22, 8, { blink: b.state === 'dizzy', mood: 'fierce', scale: 0.78, eyeSpread: 6 });
    } else if (b.id === 'baron_lakitu') {
      // Storm Cloud + Dapper Baron Lakitu!
      ctx.fillStyle = '#4c1d95';
      ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-18, 12, 16, 0, Math.PI * 2);
      ctx.arc(0, 16, 20, 0, Math.PI * 2);
      ctx.arc(18, 12, 16, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = hitFlash ? '#ffffff' : '#fde047';
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, -10, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Storm Goggles
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-14, -17, 11, 8);
      ctx.fillRect(3, -17, 11, 8);
      drawKawaiiAccessory(ctx, 0, -32, 'crown', 1.15);
    } else if (b.id === 'piranha_empress') {
      // Giant Crimson-Sakura Blossom Piranha!
      ctx.fillStyle = '#15803d';
      ctx.fillRect(-10, 0, 20, 30);
      ctx.fillStyle = hitFlash ? '#ffffff' : '#e11d48';
      ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -10, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // White polka spots
      ctx.fillStyle = '#fff1f2';
      [[-14, -18], [14, -18], [-16, 0], [16, 0]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
      });
      drawKawaiiAccessory(ctx, 0, -40, 'crown', 1.35);
      drawCuteFace(ctx, b.facing * 4, -8, { blink: false, mood: 'fierce', scale: 1.1, eyeSpread: 10 });
    } else if (b.id === 'cryo_koopa') {
      // Cryo-Koopa General with Glacier Spikes & Visor!
      ctx.fillStyle = hitFlash ? '#ffffff' : '#0891b2';
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 6, 28, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      [-14, 0, 14].forEach((sx) => {
        ctx.beginPath(); ctx.moveTo(sx - 5, -16); ctx.lineTo(sx, -29); ctx.lineTo(sx + 5, -16); ctx.closePath(); ctx.fill();
      });
      ctx.fillStyle = '#cffafe';
      ctx.beginPath(); ctx.arc(b.facing * 18, -14, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(b.facing * 18 - 10, -18, 20, 6);
      drawKawaiiAccessory(ctx, b.facing * 16, -32, 'crown', 1.1);
    } else if (b.id === 'king_boo') {
      // Glowing Neon King Boo Phantom!
      ctx.fillStyle = 'rgba(192, 132, 252, 0.34)';
      ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hitFlash ? '#ffffff' : '#f5f3ff';
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 31, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawKawaiiAccessory(ctx, 0, -35, 'crown', 1.45);
      // Glowing Neon Eyes + Playful Tongue!
      ctx.fillStyle = '#a855f7';
      ctx.beginPath(); ctx.arc(b.facing * 6 - 9, -6, 5.5, 0, Math.PI * 2); ctx.arc(b.facing * 6 + 9, -6, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ec4899';
      ctx.beginPath(); ctx.ellipse(b.facing * 6, 12, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      // World 8 Final Boss: Empress Shadow-Bowser!
      ctx.fillStyle = hitFlash ? '#ffffff' : '#7f1d1d';
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(-b.facing * 6, 6, 34, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Golden Shell Spikes
      ctx.fillStyle = '#fde047';
      [-20, -4, 12].forEach((sy) => {
        ctx.beginPath();
        ctx.moveTo(-b.facing * 26, sy - 6);
        ctx.lineTo(-b.facing * 44, sy);
        ctx.lineTo(-b.facing * 26, sy + 6);
        ctx.closePath(); ctx.fill();
      });
      // Royal Dragon Head + Crimson Horns!
      ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
      ctx.beginPath(); ctx.arc(b.facing * 16, -16, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.moveTo(b.facing * 6, -32); ctx.lineTo(b.facing * -4, -48); ctx.lineTo(b.facing * 16, -34); ctx.closePath(); ctx.fill();
      drawKawaiiAccessory(ctx, b.facing * 16, -40, 'crown', 1.45);
      drawCuteFace(ctx, b.facing * 20, -14, { blink: false, mood: 'fierce', scale: 1.15, eyeSpread: 9 });
    }

    // Telegraph "!" Indicator right before attack!
    if (b.state === 'telegraph') {
      drawOutlinedCallout(ctx, '⚠️!', 0, -56, '#fde047', 18, 1, 1);
    } else if (b.state === 'dizzy') {
      drawOutlinedCallout(ctx, '💫 DIZZY! STOMP!', 0, -54, '#7dd3fc', 13, 1, 1);
    }
    ctx.restore();
  }

  function drawBossSealGate() {
    if (!activeBoss || activeBoss.defeated) return;
    const gx = bossSealCol * TILE;
    ctx.save();
    const pulse = 0.55 + Math.sin(animT * 7) * 0.25;
    ctx.fillStyle = `rgba(239, 68, 68, ${pulse * 0.45})`;
    ctx.fillRect(gx - 4, 0, 12, 12 * TILE);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(gx + 2, 0); ctx.lineTo(gx + 2, 12 * TILE); ctx.stroke();
    drawOutlinedCallout(ctx, '🔒 BOSS', gx + 2, 6.5 * TILE, '#fde047', 12, 1, 1);
    ctx.restore();
  }

  function drawBossHudBar() {
    if (!activeBoss || !activeBoss.awake || activeBoss.defeated) return;
    const b = activeBoss;
    const bw = 320;
    const bx = W * 0.5 - bw * 0.5;
    const by = 40;
    ctx.save();
    ctx.fillStyle = 'rgba(14, 6, 26, 0.86)';
    ctx.strokeStyle = b.phase === 2 ? '#ef4444' : '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx - 12, by - 6, bw + 24, 38, 12); ctx.fill(); ctx.stroke();

    ctx.font = '900 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${b.icon} ${b.name}${b.phase === 2 ? ' 🔥' : ''}`, bx, by + 5);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fda4af';
    ctx.fillText(`${b.hp} / ${b.maxHp} HP`, bx + bw, by + 5);

    // Segmented HP Bar
    const frac = clamp(b.hp / Math.max(1, b.maxHp), 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.roundRect(bx, by + 16, bw, 10, 99); ctx.fill();
    const hg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    hg.addColorStop(0, b.phase === 2 ? '#ef4444' : '#f43f5e');
    hg.addColorStop(1, '#fde047');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.roundRect(bx, by + 16, bw * frac, 10, 99); ctx.fill();
    ctx.restore();
  }

  function drawPlumberPlayer(p) {
    if (p.invuln > 0 && Math.floor(animT * 18) % 2 === 0 && !p.bubble) return;

    // 💥 Golden Shock-Trail behind Ground-Pounding Player!
    if (p.poundState === 'dive' && p.poundTrail.length > 0) {
      ctx.save();
      p.poundTrail.forEach((pt, idx) => {
        const frac = (idx + 1) / p.poundTrail.length;
        ctx.fillStyle = `rgba(253, 224, 71, ${frac * 0.42})`;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, 14 * frac, 22 * frac, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x - 10, p.y - 34); ctx.lineTo(p.x - 10, p.y + 8);
      ctx.moveTo(p.x + 10, p.y - 34); ctx.lineTo(p.x + 10, p.y + 8);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.starTimer > 0) {
      const hue = (animT * 320 + p.idx * 90) % 360;
      ctx.fillStyle = `hsla(${hue}, 98%, 68%, 0.32)`;
      ctx.beginPath(); ctx.arc(0, 0, p.big ? 30 : 25, 0, Math.PI * 2); ctx.fill();
      drawSparkleStar(ctx, Math.cos(animT * 6) * 22, Math.sin(animT * 6) * 22, 5.5, '#ffffff', animT * 4);
    }

    // 💥 Ground-Pound Hang Halo / Dive Impact Glow!
    if (p.poundState === 'hang') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(p.poundAngle);
    } else if (p.poundState === 'dive') {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.36)';
      ctx.beginPath(); ctx.arc(0, 8, 24, 0, Math.PI * 2); ctx.fill();
    }

    if (p.isSpinJumping && !p.bubble) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(0, 3, 24, 9, Math.sin(animT * 14) * 0.16, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.ellipse(0, -2, 20, 7, -Math.sin(animT * 14) * 0.16, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    if (p.twirlT > 0 && !p.bubble) {
      const twFrac = clamp(p.twirlT / 0.34, 0, 1);
      ctx.save();
      ctx.globalAlpha = 0.35 + twFrac * 0.65;
      ctx.strokeStyle = '#fbcfe8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 4, 24, 8.5, 0.12, p.spinAngle, p.spinAngle + Math.PI * 1.35); ctx.stroke();
      ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, -3, 21, 7, -0.14, p.spinAngle + Math.PI, p.spinAngle + Math.PI * 2.25); ctx.stroke();
      ctx.restore();
    }

    const scaleGrow = p.big ? 1.18 : 0.96;
    if (p.wallSlideDir !== 0 && !p.bubble) {
      ctx.translate(p.wallSlideDir * 2.5, 0);
      ctx.rotate(p.wallSlideDir * -0.18);
    } else if (p.crouching && p.onGround && !p.bubble) {
      ctx.translate(0, 4.5);
      ctx.scale(1.16, 0.78);
    }
    ctx.scale(p.squashX * scaleGrow, p.squashY * scaleGrow);

    if ((p.isSpinJumping || p.twirlT > 0) && !p.bubble) {
      const spinCos = Math.cos(p.spinAngle);
      const spinFlip = (spinCos >= 0 ? 1 : -1) * Math.max(0.32, Math.abs(spinCos));
      ctx.scale(spinFlip, 1);
    }

    const drawFacing = p.wallSlideDir !== 0 && !p.bubble ? -p.wallSlideDir : p.facing;

    if (Math.abs(p.vx) > 150) {
      const fl = Math.sin(animT * 18) * 4;
      ctx.fillStyle = p.isPartner ? '#f472b6' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(-drawFacing * 5, 2);
      ctx.quadraticCurveTo(-drawFacing * 18, 4 + fl, -drawFacing * 24, 10 + fl);
      ctx.lineTo(-drawFacing * 10, 11);
      ctx.closePath(); ctx.fill();
    }

    const kick = p.wallSlideDir !== 0 ? 2.5 : !p.onGround ? 4 : Math.abs(p.vx) > 20 ? Math.sin(p.runPhase * 2) * 4.5 : 0;
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(-5.5, 14 + kick, 5.2, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(5.5, 14 - kick, 5.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    const shirtCol = p.isPartner ? '#ff5ca8' : '#ef4444';
    const overallCol = p.isPartner ? '#0d9488' : '#2563eb';
    ctx.fillStyle = shirtCol; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-12, -2, 24, 16, 7); ctx.fill(); ctx.stroke();

    ctx.fillStyle = overallCol;
    ctx.beginPath(); ctx.roundRect(-10, 4, 20, 10, 4); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(-5, 6.5, 2, 0, Math.PI * 2); ctx.arc(5, 6.5, 2, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#fde6ce'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, -7, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = shirtCol; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -10, 11.8, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = p.isPartner ? '#2dd4bf' : '#facc15';
    ctx.beginPath(); ctx.ellipse(drawFacing * 7, -10, 8, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    drawKawaiiAccessory(ctx, 0, -21, p.isPartner ? 'bow' : 'crown', 0.85);

    const blink = Math.sin(animT * 1.4 + p.idx * 2.1) > 0.96;
    drawCuteFace(ctx, drawFacing * 2.2, -5.5, {
      blink,
      mood:
        p.poundState === 'dive' || p.wallSlideDir !== 0
          ? 'fierce'
          : p.starTimer > 0 || p.isSpinJumping || p.twirlT > 0 || !p.onGround
          ? 'grin'
          : 'happy',
      scale: 0.72,
      eyeSpread: 5.5
    });

    if (p.heldShell && !p.bubble) {
      // Cute gloved hands extended forward cradling the carried Koopa Shell!
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(drawFacing * 13, 1, 4.2, 0, Math.PI * 2);
      ctx.arc(drawFacing * 14, -5, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (p.bubble) {
      const bg = ctx.createRadialGradient(-8, -10, 3, 0, 0, 28);
      bg.addColorStop(0, 'rgba(255,255,255,0.65)');
      bg.addColorStop(0.55, p.bubbleKo ? 'rgba(251,113,133,0.3)' : 'rgba(249,168,212,0.24)');
      bg.addColorStop(1, 'rgba(192,132,252,0.52)');
      ctx.fillStyle = bg; ctx.strokeStyle = p.bubbleKo ? '#fda4af' : '#fbcfe8'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -2, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.beginPath(); ctx.ellipse(-9, -13, 6, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();

    const tagY = p.y - (p.big ? 43 : 37);
    const badgeTxt = p.bubble
      ? p.bubbleKo
        ? `🫧 REVIVE ${Math.ceil(Math.max(0.1, 4.0 - p.bubbleTimer))}s`
        : `🫧 POP ${p.name.slice(0, 6)}!`
      : `${p.isPartner ? '🎀' : '👑'} ${p.name.slice(0, 7)} ${'❤️'.repeat(p.hearts)}${p.heldShell ? ' 🐢' : ''}`;
    drawOutlinedCallout(ctx, badgeTxt, p.x, tagY, p.isPartner ? '#fbcfe8' : '#fef08a', 10.5, 1, 1);
  }

  function drawEditorOverlay() {
    const startCol = Math.max(0, Math.floor(camX / TILE));
    const endCol = Math.min(COLS - 1, Math.ceil((camX + W) / TILE));

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = startCol; c <= endCol + 1; c++) {
      ctx.moveTo(c * TILE, 0); ctx.lineTo(c * TILE, H);
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.moveTo(startCol * TILE, r * TILE); ctx.lineTo((endCol + 1) * TILE, r * TILE);
    }
    ctx.stroke();

    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    for (let c = startCol; c <= endCol; c++) {
      if (c % 8 === 0) ctx.fillText(`${c}`, c * TILE + 4, 4);
    }

    const spX = 1.5 * TILE;
    const spY = 10.6 * TILE;
    ctx.fillStyle = 'rgba(56, 211, 153, 0.25)';
    ctx.strokeStyle = '#6ee7b7'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(spX - 18, spY - 14, 52, 46, 10); ctx.fill(); ctx.stroke();
    drawOutlinedCallout(ctx, 'START P1+P2', spX + 8, spY - 22, '#9cf5d2', 10, 1, 1);

    const curCol = mouseHoverCol >= 0 && mouseHoverCol < COLS && !gamepad.getLivePad(0).connected ? mouseHoverCol : editCursorCol;
    const curRow = mouseHoverRow >= 0 && mouseHoverRow < ROWS && !gamepad.getLivePad(0).connected ? mouseHoverRow : editCursorRow;

    if (curCol >= 0 && curCol < COLS && curRow >= 0 && curRow < ROWS) {
      const gx = curCol * TILE;
      const gy = curRow * TILE;
      if (selectedTile !== T_EMPTY) {
        ctx.save(); ctx.globalAlpha = 0.52;
        drawTile(editorGrid, curCol, curRow, selectedTile, true);
        ctx.restore();
      }
      const pulse = 1.5 + Math.sin(animT * 8) * 1.5;
      ctx.strokeStyle = selectedTile === T_EMPTY ? '#fb7185' : '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(gx - pulse, gy - pulse, TILE + pulse * 2, TILE + pulse * 2, 7); ctx.stroke();
    }
  }

  function drawWorldAndEntities() {
    drawSkyAndBackdrop();

    ctx.save();
    ctx.translate(-Math.round(camX), 0);

    const gridToDraw = mode === 'edit' ? editorGrid : playGrid;
    const cStart = Math.max(0, Math.floor(camX / TILE) - 2);
    const cEnd = Math.min(COLS - 1, Math.ceil((camX + W) / TILE) + 2);

    for (let r = 0; r < ROWS; r++) {
      for (let c = cStart; c <= cEnd; c++) {
        const t = gridToDraw[r][c];
        if (t !== T_EMPTY) drawTile(gridToDraw, c, r, t, mode === 'edit');
      }
    }

    if (mode === 'edit') {
      drawEditorOverlay();
    } else {
      drawBossSealGate();

      firebars.forEach((fb) => {
        if (fb.cx < camX - 110 || fb.cx > camX + W + 110) return;
        for (let k = 1; k <= 3; k++) {
          const fx = fb.cx + Math.cos(fb.angle) * (k * 18);
          const fy = fb.cy + Math.sin(fb.angle) * (k * 18);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.32)';
          ctx.beginPath(); ctx.arc(fx, fy, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f97316';
          ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(fx, fy, 4, 0, Math.PI * 2); ctx.fill();
        }
      });

      items.forEach((it) => drawItemSprite(it));

      enemies.forEach((en) => {
        if (en.state === 'held') return;
        if (en.x < camX - 60 || en.x > camX + W + 60) return;
        if (en.kind === 'goomba') {
          drawGoombaSprite(en.x, en.y, en.stepPhase, en.state);
        } else {
          const nearPickup =
            en.state === 'shell' &&
            en.shellGrace <= 0 &&
            getActivePlayers().some((pl) => !pl.bubble && !pl.heldShell && Math.abs(pl.x - en.x) <= 52 && Math.abs(pl.y - en.y) <= 42);
          drawKoopaSprite(en.x, en.y, en.vx >= 0 ? 1 : -1, en.stepPhase, en.state, nearPickup);
        }
      });

      // Draw Boss & Boss Projectiles!
      drawBossSprite(activeBoss);
      bossProjectiles.forEach((pr) => {
        ctx.fillStyle = pr.glow || '#fde047';
        ctx.globalAlpha = 0.35;
        ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r + 5, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = pr.col || '#ef4444';
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * 0.45, 0, Math.PI * 2); ctx.fill();
      });

      // Draw Active Players
      if (!clearCheck?.active) drawPlumberPlayer(p2);
      drawPlumberPlayer(p1);

      // Draw Carried Koopa Shells vividly right in front of the player's hands!
      getActivePlayers().forEach((pl) => {
        if (pl.heldShell && pl.heldShell.state === 'held' && !pl.bubble) {
          drawKoopaSprite(pl.heldShell.x, pl.heldShell.y, pl.facing, pl.heldShell.stepPhase, 'held', false);
        }
      });
    }

    shockwaves.forEach((sw) => drawShockwaveRing(ctx, sw.x, sw.y, sw.r, sw.col, sw.life, 3.5));
    particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = clamp(pt.life * 1.2, 0, 1);
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      if (pt.kind === 'brick') {
        ctx.fillStyle = pt.col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
        ctx.fillRect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
        ctx.strokeRect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
      } else if (pt.kind === 'dust') {
        const puffR = pt.size * (1.25 - clamp(pt.life, 0, 1) * 0.35);
        ctx.fillStyle = pt.col;
        ctx.beginPath(); ctx.arc(0, 0, puffR, 0, Math.PI * 2); ctx.fill();
      } else {
        drawSparkleStar(ctx, 0, 0, pt.size * 1.35, pt.col, pt.rot);
      }
      ctx.restore();
    });
    callouts.forEach((co) => {
      drawOutlinedCallout(ctx, co.text, co.x, co.y, co.col, co.size, 1, clamp(co.life * 1.3, 0, 1));
    });

    ctx.restore();

    drawCastleLavaBottom();

    // Top-Left Course Tag + Minimap Progress Bar (hidden when Clear-Check banner occupies top-center)
    if (!clearCheck?.active) {
      ctx.save();
      ctx.fillStyle = 'rgba(14, 6, 26, 0.72)';
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(10, 10, 248, 25, 99); ctx.fill(); ctx.stroke();
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(`${mode === 'edit' ? '🛠️' : '▶'} ${courseName.slice(0, 26)}`, 20, 23);

      const barW = MINIMAP_BAR_W;
      const barX = MINIMAP_BAR_X;
      const barY = MINIMAP_BAR_Y;
      ctx.fillStyle = 'rgba(14, 6, 26, 0.76)';
      ctx.beginPath(); ctx.roundRect(barX, barY, barW, 14, 99); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 1.2; ctx.stroke();

      // Checkpoint & Goal Flagpole landmarks on the 128-col Minimap Strip!
      const mapGrid = mode === 'edit' ? editorGrid : playGrid;
      for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS; r++) {
          const mt = mapGrid[r][c];
          if (mt === T_CHECKPOINT) {
            const mx = barX + ((c + 0.5) / COLS) * barW;
            ctx.fillStyle = reachedCheckpoints.has(`${r},${c}`) ? '#fde047' : '#fb7185';
            ctx.fillRect(mx - 1.5, barY + 2, 3, 10);
          } else if (mt === T_GOAL) {
            const mx = barX + ((c + 0.5) / COLS) * barW;
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(mx - 2, barY + 1, 4, 12);
          }
        }
      }

      if (mode === 'edit') {
        const vpX = barX + (camX / WORLD_W) * barW;
        const vpW = Math.max(16, (W / WORLD_W) * barW);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.52)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(vpX, barY + 1.5, vpW, 11, 99); ctx.fill(); ctx.stroke();
      } else {
        const p1Dot = barX + clamp(p1.x / WORLD_W, 0, 1) * barW;
        const p2Dot = barX + clamp(p2.x / WORLD_W, 0, 1) * barW;
        ctx.fillStyle = '#ff7eb6';
        ctx.beginPath(); ctx.arc(p2Dot, barY + 7, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(p1Dot, barY + 7, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    drawBossHudBar();

    if (statusTimer > 0 && statusMsg && openOverlay === 'none') {
      drawOutlinedCallout(ctx, statusMsg, W * 0.5, H - 28, '#fef08a', 14.5, 1, clamp(statusTimer * 1.4, 0, 1));
    }

    if (teamDownTimer > 0) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '💔 BOTH PLAYERS DOWN!',
        subtitle: checkpointReached ? 'Respawning at Checkpoint Flag with fresh ❤️❤️❤️ each…' : 'Respawning at Course Start…',
        accent: '#fb7185'
      });
    } else if (paused && mode === 'play' && openOverlay === 'none') {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸ PAUSED',
        subtitle: 'Press [P] or Start to Resume · [Y] Switch to Level Editor',
        accent: '#fde047'
      });
    }
  }

  // =========================================================================
  // MAIN 60FPS ANIMATION LOOP
  // =========================================================================
  function frame(ts) {
    if (finished) return;
    try {
      const rawDt = safeFrameDt(ts, lastTs, 0.045);
      lastTs = ts;
      const speedMult = getAssistSpeedMult();
      const dt = rawDt * speedMult;
      animT += rawDt;
      statusTimer = Math.max(0, statusTimer - rawDt);
      coinPitchTimer = Math.max(0, coinPitchTimer - rawDt);

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * rawDt;
        pt.y += pt.vy * rawDt;
        pt.vy += (pt.kind === 'brick' ? 980 : pt.kind === 'dust' ? -55 : 320) * rawDt;
        pt.rot += pt.vrot * rawDt;
        pt.life -= rawDt * (pt.kind === 'brick' ? 1.15 : pt.kind === 'dust' ? 2.1 : 1.7);
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, rawDt * 12);
        sw.life -= rawDt * 2.6;
        if (sw.life <= 0) shockwaves.splice(i, 1);
      }
      for (let i = callouts.length - 1; i >= 0; i--) {
        const co = callouts[i];
        co.y -= rawDt * 38;
        co.life -= rawDt * 1.15;
        if (co.life <= 0) callouts.splice(i, 1);
      }

      const pad0 = gamepad.getLivePad(0);

      if (mode === 'edit' && openOverlay === 'none') {
        let panVx = panHoldDir * 760;
        if (keys['a'] || keys['A'] || keys['ArrowLeft']) panVx -= 720;
        if (keys['d'] || keys['D'] || keys['ArrowRight']) panVx += 720;
        if (pad0.lt) panVx -= 880;
        if (pad0.rt) panVx += 880;
        if (panVx !== 0) camX = clamp(camX + panVx * rawDt, 0, MAX_CAM_X);

        if (padEditRequireReleaseA) {
          if (!pad0.a) padEditRequireReleaseA = false;
        } else if (pad0.a) {
          if (!padEditBrushActive) {
            pushUndoSnapshot();
            padEditBrushActive = true;
          }
          paintTileAt(editCursorCol, editCursorRow, selectedTile);
        } else {
          padEditBrushActive = false;
        }
        if (pad0.b) {
          if (!padEditEraseActive) {
            pushUndoSnapshot();
            padEditEraseActive = true;
          }
          paintTileAt(editCursorCol, editCursorRow, T_EMPTY);
        } else {
          padEditEraseActive = false;
        }
      } else if (mode === 'play' && openOverlay === 'none' && !paused && !victoryState) {
        // Clear-Check Stage Transition / Retry Timers!
        if (clearCheck?.active && clearCheck.failTimer > 0) {
          clearCheck.failTimer -= rawDt;
          if (clearCheck.failTimer <= 0) launchClearCheckStage(clearCheck.stageIdx);
        } else if (clearCheck?.active && clearCheck.transitionTimer > 0) {
          clearCheck.transitionTimer -= rawDt;
          if (clearCheck.transitionTimer <= 0) launchClearCheckStage(clearCheck.stageIdx + 1);
        } else if (clearCheck?.active && clearCheck.uploading) {
          // Wait gracefully for upload promise completion
        } else if (teamDownTimer > 0) {
          teamDownTimer -= rawDt;
          if (teamDownTimer <= 0) resetPlayFromEditor({ keepCheckpoint: checkpointReached });
        } else if (goalSlide) {
          goalSlide.timer += rawDt;
          const frac = clamp(goalSlide.timer / 0.85, 0, 1);
          goalSlide.winner.y = goalSlide.startY + (goalSlide.poleBotY - goalSlide.winner.h * 0.5 - goalSlide.startY) * frac;
          const other = goalSlide.winner === p1 ? p2 : p1;
          other.x += (goalSlide.poleX - 38 - other.x) * Math.min(1, rawDt * 5);
          other.y += (goalSlide.poleBotY - other.h * 0.5 - other.y) * Math.min(1, rawDt * 5);

          if (goalSlide.timer > 0.35 && goalSlide.fwCount < 4 && Math.floor(goalSlide.timer * 3) > goalSlide.fwCount) {
            goalSlide.fwCount += 1;
            spawnFireworkBurst(goalSlide.poleX + (Math.random() - 0.5) * 190, Math.max(54, goalSlide.poleTopY + Math.random() * 90));
          }

          if (goalSlide.timer >= 1.65) {
            const runTimeMs = Math.max(1000, Math.round(performance.now() - activeSource.startTs));
            const timeBonus = Math.round(Math.max(0, timeLeft) * 10);
            const total = score + timeBonus + coins * 25;
            const pct = clamp(Math.round(78 + Math.min(22, total / 240)), 74, 100);

            // Persist World Level Clear Star!
            if (activeSource.type === 'world' && activeSource.levelId) {
              const prev = worldProgress[activeSource.levelId] || {};
              worldProgress[activeSource.levelId] = {
                cleared: true,
                bestScore: Math.max(prev.bestScore || 0, total),
                bestTimeMs: prev.bestTimeMs ? Math.min(prev.bestTimeMs, runTimeMs) : runTimeMs
              };
              saveWorldsProgress(worldProgress);
            } else if (activeSource.type === 'course_world' && activeSource.course?.id) {
              // Report clear to Community Course World backend!
              reportCourseClear(activeSource.course.id, runTimeMs, false);
            }

            openVictoryOverlay({
              score,
              coins,
              timeBonus,
              runTimeMs,
              total,
              pct,
              grade: gradeFromScore(pct),
              poleBonus: goalSlide.bonus
            });
          }
        } else {
          timeLeft = Math.max(0, timeLeft - rawDt);

          // Gather P1 Controls (Phone Stick + Touch Arc + Xbox 1 + Keyboard!)
          const pad0Move = Math.abs(pad0.lx) > 0.12 ? pad0.lx : (pad0.right ? 1 : 0) - (pad0.left ? 1 : 0);
          const kb1Move = (keys['d'] || keys['D'] ? 1 : 0) - (keys['a'] || keys['A'] ? 1 : 0);
          const stick1Move = Math.abs(touchStick.lx) > 0.01 ? touchStick.lx : 0;
          const p1MoveX = Math.abs(pad0Move) > 0.1 ? pad0Move : Math.abs(stick1Move) > 0.01 ? stick1Move : kb1Move;
          const p1DownNow = Boolean(touchStick.ly > 0.62 || pad0.ly > 0.62 || pad0.down || keys['s'] || keys['S'] || touchPlay.pound);
          const p1UpNow = Boolean(touchStick.ly < -0.55 || pad0.ly < -0.55 || pad0.up || keys['w'] || keys['W']);
          const p1DownEdge = p1DownNow && !prevDownHeld[0];
          prevDownHeld[0] = p1DownNow;

          const p1JumpDown = Boolean(pad0.a || keys[' '] || keys['w'] || keys['W'] || touchPlay.jump);
          const p1JumpPressed = Boolean(pad0.a && !prevPadA[0]);
          const p1SpinDown = Boolean(
            pad0.rb || pad0.rt || touchPlay.spin || keys['z'] || keys['Z'] || keys['e'] || keys['E'] || keys['c'] || keys['C']
          );
          const nowMs = performance.now();
          if (pad0.x && !prevPadX[0]) {
            padXDownAt[0] = nowMs;
            if (p1.heldShell || findNearbyIdleShell(p1)) {
              grabTapQueued[0] = true;
              padXUsedForShell[0] = true;
            } else {
              padXUsedForShell[0] = false;
              if (!p1.onGround && p1.coyote <= 0) spinQueued[0] = true;
            }
          } else if (!pad0.x && prevPadX[0]) {
            if (!padXUsedForShell[0] && !p1.heldShell && nowMs - padXDownAt[0] < 220 && (p1.onGround || p1.coyote > 0)) {
              spinQueued[0] = true;
            }
            padXUsedForShell[0] = false;
          }
          prevPadX[0] = pad0.x;
          prevPadA[0] = pad0.a;

          const p1SpinPressed = spinQueued[0];
          const p1TwirlPressed = twirlQueued[0];
          const p1PoundPressed = Boolean(poundQueued[0] || p1DownEdge);
          const p1GrabTap = grabTapQueued[0];
          spinQueued[0] = false;
          twirlQueued[0] = false;
          poundQueued[0] = false;
          grabTapQueued[0] = false;

          const p1KbShift = Boolean(keys['ShiftLeft'] || (keys['Shift'] && !keys['ShiftRight']));
          const p1KbGrab = Boolean(p1KbShift || keys['f'] || keys['F']);
          const p1Sprint = Boolean(
            pad0.x || pad0.lt || Math.abs(touchStick.lx) > 0.78 || Math.abs(pad0.lx) > 0.84 || p1KbShift || touchPlay.run
          );
          const p1GrabHold = Boolean(pad0.x || pad0.rb || p1KbGrab || touchPlay.grab || touchPlay.run || touchGrabToggle);
          if (p1.heldShell && touchGrabToggle) {
            // Picked up via phone toggle -> keep carried until player taps THROW!
            p1.heldViaHold = false;
            touchGrabToggle = false;
          }

          stepPlayer(
            p1,
            {
              moveX: p1MoveX,
              jumpDown: p1JumpDown,
              jumpPressed: p1JumpPressed,
              sprint: p1Sprint,
              spinPressed: p1SpinPressed,
              spinDown: p1SpinDown,
              twirlPressed: p1TwirlPressed,
              poundPressed: p1PoundPressed,
              crouch: p1DownNow,
              upHeld: p1UpNow,
              grabHold: p1GrabHold,
              grabTap: p1GrabTap
            },
            dt
          );
          syncTouchGrabButtonVisual();

          // Gather & Step P2 ONLY outside Solo Clear-Check Mode!
          if (!clearCheck?.active) {
            const pad1 = gamepad.getLivePad(1);
            if (pad1.connected && (pad1.rb || pad1.lb || pad1.lt)) p2HumanTs = nowMs;
            const seat2 = getSeat2LiveControl({ keys, p2HumanTs });
            let p2Ctrl;
            if (seat2.isHuman) {
              const p2JumpDown = Boolean(seat2.a || pad1.a || keys['ArrowUp'] || keys['Enter']);
              const p2JumpPressed = Boolean((pad1.a && !prevPadA[1]) || remoteP2JumpQueued);
              const p2DownNow = Boolean(seat2.ly > 0.62 || pad1.down || keys['ArrowDown']);
              const p2UpNow = Boolean(seat2.ly < -0.55 || pad1.up || keys['ArrowUp']);
              const p2DownEdge = p2DownNow && !prevDownHeld[1];
              prevDownHeld[1] = p2DownNow;

              if (pad1.x && !prevPadX[1]) {
                padXDownAt[1] = nowMs;
                if (p2.heldShell || findNearbyIdleShell(p2)) {
                  grabTapQueued[1] = true;
                  padXUsedForShell[1] = true;
                } else {
                  padXUsedForShell[1] = false;
                  if (!p2.onGround && p2.coyote <= 0) spinQueued[1] = true;
                }
              } else if (!pad1.x && prevPadX[1]) {
                if (!padXUsedForShell[1] && !p2.heldShell && nowMs - padXDownAt[1] < 220 && (p2.onGround || p2.coyote > 0)) {
                  spinQueued[1] = true;
                }
                padXUsedForShell[1] = false;
              }
              prevPadX[1] = pad1.x;
              prevPadA[1] = pad1.a;
              if (remoteP2WarpQueued) {
                remoteP2WarpQueued = false;
                enterBubble(p2, { isKo: false, duration: 0.42 });
              }
              const p2SpinPressed = Boolean(spinQueued[1] || remoteP2SpinQueued);
              const p2TwirlPressed = Boolean(twirlQueued[1] || remoteP2TwirlQueued);
              const p2PoundPressed = Boolean(poundQueued[1] || remoteP2PoundQueued || p2DownEdge);
              const p2GrabTap = Boolean(grabTapQueued[1] || remoteP2GrabQueued);
              spinQueued[1] = false;
              twirlQueued[1] = false;
              poundQueued[1] = false;
              grabTapQueued[1] = false;
              remoteP2JumpQueued = false;
              remoteP2SpinQueued = false;
              remoteP2TwirlQueued = false;
              remoteP2PoundQueued = false;
              remoteP2GrabQueued = false;
              p2Ctrl = {
                moveX: seat2.lx,
                jumpDown: p2JumpDown,
                jumpPressed: p2JumpPressed,
                sprint: Boolean(seat2.x || pad1.lt || Math.abs(seat2.lx) > 0.84 || keys['ShiftRight'] || keys['/']),
                spinPressed: p2SpinPressed,
                spinDown: Boolean(pad1.rb || pad1.rt || keys['ShiftRight'] || keys['/']),
                twirlPressed: p2TwirlPressed,
                poundPressed: p2PoundPressed,
                crouch: p2DownNow,
                upHeld: p2UpNow,
                grabHold: Boolean(seat2.x || pad1.x || pad1.rb || keys['ShiftRight'] || keys['ControlRight'] || keys['.'] || keys['/']),
                grabTap: p2GrabTap
              };
            } else {
              prevPadA[1] = false;
              prevPadX[1] = false;
              prevDownHeld[1] = false;
              spinQueued[1] = false;
              twirlQueued[1] = false;
              poundQueued[1] = false;
              grabTapQueued[1] = false;
              p2Ctrl = computeAiControlsForP2(dt);
            }
            stepPlayer(p2, p2Ctrl, dt);
          }

          stepWorldEntities(dt);

          // Smooth Camera Tracking (frames Boss Arena cleanly between BOSS_ARENA_START_COL..BOSS_SEAL_COL during Boss Fights!)
          let targetCamX;
          if (activeBoss && activeBoss.awake && !activeBoss.defeated) {
            const arenaFocus = p1.x * 0.62 + activeBoss.x * 0.38 - W * 0.5;
            targetCamX = clamp(
              arenaFocus,
              (BOSS_ARENA_START_COL + 0.5) * TILE,
              Math.min(MAX_CAM_X, (BOSS_SEAL_COL + 0.5) * TILE - W)
            );
          } else {
            const actPs = getActivePlayers();
            const activeXs = actPs.filter((p) => !p.bubble).map((p) => p.x);
            const leadX = activeXs.length ? Math.max(...activeXs) : p1.x;
            const midX = activeXs.length === 2 ? p1.x * 0.55 + p2.x * 0.45 : leadX;
            targetCamX = clamp(midX * 0.6 + leadX * 0.4 - W * 0.38, 0, MAX_CAM_X);
          }
          camX += (targetCamX - camX) * Math.min(1, rawDt * 7.5);
        }

        // Throttled Individual-Hearts DOM HUD Sync
        const tInt = Math.ceil(timeLeft);
        const h1 = p1.bubbleKo ? '🫧' : p1.hearts > 0 ? '❤️'.repeat(p1.hearts) : '💔';
        const h2 = p2.bubbleKo ? '🫧' : p2.hearts > 0 ? '❤️'.repeat(p2.hearts) : '💔';
        const heartsStr = clearCheck?.active ? `P1 ${h1}` : `P1 ${h1} · P2 ${h2}`;
        const hudSig = `${heartsStr}|${coins}|${score}|${tInt}`;
        if (hudSig !== lastHudSig) {
          lastHudSig = hudSig;
          if (hudHeartsEl) hudHeartsEl.textContent = heartsStr;
          if (hudCoinsEl) hudCoinsEl.textContent = String(coins);
          if (hudScoreEl) hudScoreEl.textContent = String(score);
          if (hudTimeEl) hudTimeEl.textContent = String(tInt);
          if (p2SeatEl) p2SeatEl.textContent = getActiveP2SeatBadge(aiProf.mmr);
        }
      }

      if (mode === 'play' && !clearCheck?.active && isXboxSplitscreenActive()) {
        const savedCamX = camX;
        const halfW = Math.floor(W * 0.5);
        // Left Half: P1 Camera!
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, halfW, H);
        ctx.clip();
        camX = clamp(p1.x - halfW * 0.5, 0, Math.max(0, WORLD_W - halfW));
        drawWorldAndEntities();
        ctx.restore();
        // Right Half: P2 Camera!
        ctx.save();
        ctx.beginPath();
        ctx.rect(halfW, 0, W - halfW, H);
        ctx.clip();
        ctx.translate(halfW, 0);
        camX = clamp(p2.x - (W - halfW) * 0.5, 0, Math.max(0, WORLD_W - (W - halfW)));
        drawWorldAndEntities();
        ctx.restore();
        camX = savedCamX;
        drawSplitscreenDividerOverlay(ctx, W, H, {
          mode: 'side',
          p1Label: `P1 ${p1Name}`,
          p2Label: `P2 ${p2Name}`
        });
      } else {
        drawWorldAndEntities();
      }
    } catch (err) {
      console.error('[MarioMaker2]', err);
    }
    raf = requestAnimationFrame(frame);
  }

  // Boot ready on World 1-1 backdrop with the crisp 3-Tab Instant Entry Hub!
  resetPlayFromEditor({ keepCheckpoint: false });
  renderWorldsMapPanel();
  syncToolbarUi();
  fetchCourseWorldCourses(true);
  raf = requestAnimationFrame(frame);

  // Bulletproof Full Cleanup Hook
  activeMarioCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    gamepad.setMinigameHandler(null);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('pointermove', onWindowPointerMove);
    window.removeEventListener('pointerup', onWindowPointerEnd);
    window.removeEventListener('pointercancel', onWindowPointerEnd);
    window.removeEventListener('blur', releaseAllTouchPlay);
    canvas.removeEventListener('contextmenu', onCanvasContextMenu);
    canvas.removeEventListener('pointerdown', onCanvasPointerDown);
    canvas.removeEventListener('pointermove', onCanvasPointerMove);
    canvas.removeEventListener('pointerup', endCanvasPaint);
    canvas.removeEventListener('pointercancel', endCanvasPaint);
    canvas.removeEventListener('wheel', onCanvasWheel);
    stickZoneEl?.removeEventListener('pointerdown', onStickPointerDown);
    stickZoneEl?.removeEventListener('pointermove', updateStickFromEvent);
    stickZoneEl?.removeEventListener('pointerup', onStickPointerEnd);
    stickZoneEl?.removeEventListener('pointercancel', onStickPointerEnd);
    stickZoneEl?.removeEventListener('lostpointercapture', onStickPointerEnd);
    touchDockEl?.removeEventListener('contextmenu', onBlockTouchMenu);
    touchDockEl?.removeEventListener('selectstart', onBlockTouchMenu);
    touchDockEl?.removeEventListener('touchstart', onBlockTouchCallout);
    try { unsubRemoteP2?.(); } catch {}
    try { unbindQol?.(); } catch {}
    releaseGameOrientation();
  };
}
