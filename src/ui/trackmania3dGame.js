// Velvet & Spotlight — 🏁⚡🚀 VELVET TRACKMANIA 3D (WEBGL 3D STUNT TIME-ATTACK & TEAM CUP!)
// Authentic 3D Trackmania Nations / Stadium stunt-racing powered by our zero-dependency WebGL 3D Engine (`velvetWebGl3d.js`)!
// Features:
//   • 4 Hand-Crafted 3D Stunt Tracks: A01 Stadium Sprint, B04 Skyway Mega-Ramp & Wallride,
//     C08 Midnight Neon Tech Drift, and D12 Canyon Fullspeed Overdrive!
//   • Real Trackmania Controls & Physics: Zero autosteering, crisp arcade steering, high-speed Neo-Drift
//     powerslides (tap Brake while turning), Mid-Air Pitch & Air-Brake stabilization, Yellow-Orange Turbo
//     Boost Strips, Cyan Reactor Hover Rings, Mega-Jump Ramps & Banked Wallrides!
//   • Instant Checkpoint Respawn (`Backspace` / `B` / `Y`) & Instant 0.00s Full Track Restart (`R` / `LB`)!
//   • Live Split-Delta HUD (`-0.38s` Ahead / `+0.14s` Behind), Live 3D Translucent Pace/PB Ghost Car,
//     and 4 Persisted Medals per Track (🥉 Bronze · 🥈 Silver · 🥇 Gold · 💚 Author Trackmaster)!
//   • 2v2 Ranked Team Time-Attack Cup (Combined Team Time vs MMR Rivals in non-colliding Trackmania Ghost Mode!)
//     OR Solo Medal Hunt, plus Full 1P/2P Splitscreen & Landscape Phone Touch Controls!

import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { bindMgQolToolbar, renderMgQolToolbarHtml, safeFrameDt } from '../engine/minigameAssists.js';
import {
  clearActiveMatchMmrBanner,
  getArenaAiProfile,
  recordMatchStreakOutcome,
  rollDynamicOpponentMmr,
  setActiveMatchMmrBanner
} from '../engine/teamArenaMmr.js';
import { getActiveMmrDeviceKey, getMmrDeviceMeta } from '../engine/difficulty.js';
import { createAllyHypeSession, renderAiFlirtBannerCardHtml } from '../engine/allyHypeAnnouncer.js';
import { getActiveAiCompanion, getActivePartyContext, isRandomAiAllyMode, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  VelvetWebGL3D,
  buildSplineTrackData,
  createTrackAsphaltCanvasTexture,
  hexToRgb,
  mat4
} from '../engine/velvetWebGl3d.js';
import {
  applyWebGlSplitViewport,
  drawSplitscreenDividerOverlay,
  isXboxSplitscreenActive,
  readXboxSplitPad,
  resetWebGlFullViewport
} from '../engine/xboxSplitscreen.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function fmtTmTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  const whole = Math.floor(rem);
  const hund = Math.floor((rem - whole) * 100);
  return `${mins > 0 ? `${mins}:` : ''}${String(whole).padStart(mins > 0 ? 2 : 1, '0')}.${String(hund).padStart(2, '0')}`;
}

const TM_LIVERY_KEY = 'velvet_tm3d_livery_v1';
const TM_TRACK_KEY = 'velvet_tm3d_track_v1';
const TM_MODE_KEY = 'velvet_tm3d_mode_v1';
const TM_RECORDS_KEY = 'velvet_tm3d_records_v1';

const TM_LIVERIES = [
  { id: 'tm_velvet', name: 'Velvet Gold', flag: '👑', body: '#facc15', accent: '#1e1b4b' },
  { id: 'tm_germany', name: 'Team Germany', flag: '🇩🇪', body: '#18181b', accent: '#ef4444' },
  { id: 'tm_philippines', name: 'Team Philippines', flag: '🇵🇭', body: '#2563eb', accent: '#facc15' },
  { id: 'tm_france', name: 'Team France', flag: '🇫🇷', body: '#1d4ed8', accent: '#f8fafc' },
  { id: 'tm_japan', name: 'Team Sakura JP', flag: '🇯🇵', body: '#f8fafc', accent: '#ec4899' },
  { id: 'tm_cyber', name: 'Neon Trackmaster', flag: '⚡', body: '#06b6d4', accent: '#a855f7' }
];

// 4 Iconic Hand-Crafted 3D Trackmania Courses!
// Each feature uses normalized progress `u` in [0..1] along the 3D closed spline!
const TM_TRACKS = [
  {
    id: 'a01_stadium',
    code: 'A01',
    name: 'Velvet Stadium Sprint',
    style: 'Stadium Classic · Fast & Flowing',
    icon: '🏟️',
    laps: 2,
    roadHalfWidth: 11.2,
    kerbA: '#22c55e',
    kerbB: '#f8fafc',
    groundRgb: [0.14, 0.34, 0.16, 1],
    wallRgb: [0.82, 0.86, 0.92, 1],
    scenery: 'stadium',
    medals: { author: 35.5, gold: 39.5, silver: 45.0, bronze: 54.0 },
    turbos: [0.06, 0.31, 0.62, 0.87],
    reactors: [0.46],
    ramps: [{ u: 0.35, kickVy: 17.5, boostSpd: 14 }, { u: 0.72, kickVy: 15.0, boostSpd: 10 }],
    checkpoints: [0.24, 0.50, 0.76],
    env: { sunDir: [0.46, 0.86, 0.32], sunColor: [1.14, 1.10, 0.98], skyColor: [0.38, 0.72, 1.0], groundColor: [0.16, 0.34, 0.16], fogColor: [0.42, 0.68, 0.92], fogStart: 145, fogEnd: 520 },
    pts: [
      [0, 0, 0, 0], [0, 0, 115, 0], [42, 5, 225, 0.12], [148, 12, 260, 0.16],
      [240, 18, 195, 0.14], [250, 8, 82, -0.06], [190, 4, -18, 0.12],
      [255, 10, -130, 0.18], [160, 14, -220, 0.14], [48, 6, -185, 0.08], [-12, 1, -98, 0.03]
    ]
  },
  {
    id: 'b04_skyway',
    code: 'B04',
    name: 'Skyway Mega-Ramp & Wallride',
    style: 'Acrobatic Jumps · 40° Banked Bowl',
    icon: '🌇',
    laps: 2,
    roadHalfWidth: 11.6,
    kerbA: '#f97316',
    kerbB: '#facc15',
    groundRgb: [0.18, 0.24, 0.38, 1],
    wallRgb: [0.95, 0.76, 0.32, 1],
    scenery: 'skyway',
    medals: { author: 41.0, gold: 45.5, silver: 52.0, bronze: 62.0 },
    turbos: [0.05, 0.22, 0.44, 0.68, 0.90],
    reactors: [0.27, 0.71],
    ramps: [
      { u: 0.25, kickVy: 22.0, boostSpd: 18 },
      { u: 0.56, kickVy: 18.0, boostSpd: 14 },
      { u: 0.74, kickVy: 21.0, boostSpd: 16 }
    ],
    checkpoints: [0.20, 0.48, 0.78],
    env: { sunDir: [0.74, 0.42, -0.52], sunColor: [1.22, 0.84, 0.54], skyColor: [0.78, 0.48, 0.54], groundColor: [0.22, 0.20, 0.26], fogColor: [0.38, 0.26, 0.38], fogStart: 150, fogEnd: 540 },
    pts: [
      [0, 12, 0, 0], [0, 16, 135, 0], [65, 28, 255, 0.22], [185, 36, 280, 0.34],
      [295, 26, 200, 0.38], [305, 16, 70, 0.14], [215, 22, -45, -0.14],
      [285, 32, -165, 0.26], [175, 22, -265, 0.20], [55, 14, -210, 0.12], [-16, 12, -110, 0.04]
    ]
  },
  {
    id: 'c08_neon_tech',
    code: 'C08',
    name: 'Midnight Neon Tech Drift',
    style: 'Technical Drifts · Tokyo Floodlights',
    icon: '🌃',
    laps: 2,
    roadHalfWidth: 10.6,
    kerbA: '#38bdf8',
    kerbB: '#ec4899',
    groundRgb: [0.04, 0.07, 0.16, 1],
    wallRgb: [0.24, 0.36, 0.58, 1],
    scenery: 'neon',
    medals: { author: 42.5, gold: 47.0, silver: 54.0, bronze: 64.0 },
    turbos: [0.07, 0.29, 0.53, 0.81],
    reactors: [0.56],
    ramps: [{ u: 0.57, kickVy: 18.5, boostSpd: 14 }, { u: 0.84, kickVy: 14.5, boostSpd: 12 }],
    checkpoints: [0.25, 0.51, 0.77],
    env: { sunDir: [0.25, 0.88, 0.38], sunColor: [0.96, 0.92, 1.18], skyColor: [0.10, 0.16, 0.36], groundColor: [0.05, 0.08, 0.18], fogColor: [0.05, 0.07, 0.18], fogStart: 120, fogEnd: 460 },
    pts: [
      [0, 0, 0, 0], [0, 2, 130, 0], [72, 8, 225, 0.10], [165, 6, 200, -0.10],
      [198, 12, 110, 0.14], [285, 10, 45, 0.18], [260, 4, -85, 0.15],
      [155, 2, -140, -0.12], [115, 8, -235, 0.16], [12, 4, -205, 0.12], [-22, 0, -105, 0.04]
    ]
  },
  {
    id: 'd12_fullspeed',
    code: 'D12',
    name: 'Canyon Fullspeed Overdrive',
    style: '400+ KM/H Chain Turbos · Massive Airtime',
    icon: '🌋',
    laps: 2,
    roadHalfWidth: 12.2,
    kerbA: '#ef4444',
    kerbB: '#fde047',
    groundRgb: [0.34, 0.18, 0.12, 1],
    wallRgb: [0.76, 0.54, 0.38, 1],
    scenery: 'canyon',
    medals: { author: 43.0, gold: 47.5, silver: 54.5, bronze: 65.0 },
    turbos: [0.04, 0.16, 0.32, 0.48, 0.64, 0.80, 0.92],
    reactors: [0.34, 0.66],
    ramps: [
      { u: 0.19, kickVy: 20.5, boostSpd: 20 },
      { u: 0.51, kickVy: 23.0, boostSpd: 22 },
      { u: 0.83, kickVy: 19.0, boostSpd: 18 }
    ],
    checkpoints: [0.24, 0.49, 0.74],
    env: { sunDir: [0.68, 0.58, -0.44], sunColor: [1.24, 0.94, 0.70], skyColor: [0.84, 0.56, 0.42], groundColor: [0.30, 0.16, 0.10], fogColor: [0.46, 0.28, 0.22], fogStart: 155, fogEnd: 560 },
    pts: [
      [0, 6, 0, 0], [0, 10, 155, 0], [72, 22, 295, 0.24], [215, 32, 330, 0.30],
      [345, 24, 225, 0.32], [355, 14, 70, 0.16], [285, 20, -90, 0.24],
      [215, 28, -245, 0.28], [75, 16, -275, 0.18], [-22, 8, -165, 0.08]
    ]
  }
];

function loadTmRecords() {
  try {
    const raw = JSON.parse(localStorage.getItem(TM_RECORDS_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function saveTmRecord(trackId, timeSec, ghostSamples = null) {
  const recs = loadTmRecords();
  const prev = recs[trackId];
  const isNewPb = !prev || timeSec < Number(prev.bestTime || Infinity);
  if (isNewPb) {
    recs[trackId] = {
      bestTime: Number(timeSec.toFixed(3)),
      ghost: Array.isArray(ghostSamples) ? ghostSamples.slice(0, 480) : prev?.ghost || null,
      updatedAt: Date.now()
    };
    try { localStorage.setItem(TM_RECORDS_KEY, JSON.stringify(recs)); } catch {}
  }
  return { isNewPb, bestTime: recs[trackId]?.bestTime || timeSec };
}

function getMedalForTime(track, timeSec) {
  if (!Number.isFinite(timeSec) || timeSec <= 0) return null;
  if (timeSec <= track.medals.author) return { id: 'author', icon: '💚', name: 'AUTHOR TRACKMASTER', color: '#4ade80' };
  if (timeSec <= track.medals.gold) return { id: 'gold', icon: '🥇', name: 'GOLD MEDAL', color: '#facc15' };
  if (timeSec <= track.medals.silver) return { id: 'silver', icon: '🥈', name: 'SILVER MEDAL', color: '#e2e8f0' };
  if (timeSec <= track.medals.bronze) return { id: 'bronze', icon: '🥉', name: 'BRONZE MEDAL', color: '#fb923c' };
  return { id: 'finish', icon: '🏁', name: 'FINISHED', color: '#94a3b8' };
}

// =========================================================================
// CUSTOM 3D TRACKMANIA STADIUM FORMULA BUGGY (WITH REAR-WING LED SPEED BAR!)
// =========================================================================
const _tmCarMat = mat4.create();

function drawTrackmaniaCar3D(engine, {
  x, y, z, yaw, pitch = 0, roll = 0, steer = 0, wheelSpin = 0,
  speedKmh = 0, braking = false, turboing = false, reactoring = false,
  bodyRgb = [0.98, 0.80, 0.14, 1], accentRgb = [0.12, 0.14, 0.24, 1],
  alpha = 1.0
}) {
  if (alpha >= 0.9) {
    engine.drawPart('box', x, Math.max(0.05, y - 0.02), z, 0, yaw, 0, 2.35, 0.02, 4.9, {
      color: [0.02, 0.02, 0.04, 0.50],
      roughness: 1.0
    });
  }

  mat4.fromTRS(_tmCarMat, x, y + 0.36, z, pitch, yaw, roll, 1, 1, 1);
  const paintMat = { color: [bodyRgb[0], bodyRgb[1], bodyRgb[2], alpha], roughness: 0.16, metalness: 0.72, emissive: alpha < 0.8 ? 0.35 : 0.0 };
  const accentMat = { color: [accentRgb[0], accentRgb[1], accentRgb[2], alpha], roughness: 0.24, metalness: 0.55, emissive: alpha < 0.8 ? 0.3 : 0.0 };
  const carbonMat = { color: [0.09, 0.10, 0.13, alpha], roughness: 0.36, metalness: 0.45 };

  // Sculpted Trackmania Stadium Open-Wheel Tub & Sidepods
  engine.drawChild('box', _tmCarMat, 0, 0.12, 0.0, 0, 0, 0, 0.86, 0.36, 4.15, paintMat);
  engine.drawChild('box', _tmCarMat, 0, 0.10, 1.72, 0.12, 0, 0, 0.54, 0.22, 1.25, paintMat); // pointed stadium nose
  engine.drawChild('box', _tmCarMat, -0.66, 0.14, -0.32, 0, -0.08, 0, 0.52, 0.32, 2.05, paintMat);
  engine.drawChild('box', _tmCarMat, 0.66, 0.14, -0.32, 0, 0.08, 0, 0.52, 0.32, 2.05, paintMat);
  engine.drawChild('box', _tmCarMat, 0, 0.34, 0.12, 0, 0, 0, 0.62, 0.14, 2.85, accentMat);
  // Stadium Rollbar + Driver Helmet
  engine.drawChild('sphere', _tmCarMat, 0, 0.52, 0.05, 0, steer * 0.8, 0, 0.32, 0.32, 0.34, { color: [0.98, 0.98, 1.0, alpha], roughness: 0.14, metalness: 0.6 });
  engine.drawChild('box', _tmCarMat, 0, 0.58, -0.58, -0.14, 0, 0, 0.34, 0.42, 0.95, paintMat);

  // Front Wing
  engine.drawChild('box', _tmCarMat, 0, -0.02, 2.34, 0.08, 0, 0, 2.16, 0.07, 0.46, accentMat);
  // Iconic Trackmania Rear Wing WITH LIVE GLOWING LED SPEED/BRAKE BAR!
  engine.drawChild('box', _tmCarMat, -0.64, 0.58, -2.06, 0, 0, 0, 0.07, 0.56, 0.44, carbonMat);
  engine.drawChild('box', _tmCarMat, 0.64, 0.58, -2.06, 0, 0, 0, 0.07, 0.56, 0.44, carbonMat);
  engine.drawChild('box', _tmCarMat, 0, 0.84, -2.10, -0.10, 0, 0, 1.48, 0.08, 0.38, carbonMat);
  // Glowing LED bar on rear of wing (turns Red under braking, Cyan on Reactor, Gold on Turbo!)
  const speedFrac = clamp(speedKmh / 420, 0.12, 1.0);
  const ledCol = braking
    ? [1.0, 0.10, 0.14, alpha]
    : reactoring
    ? [0.18, 0.92, 1.0, alpha]
    : turboing
    ? [1.0, 0.86, 0.16, alpha]
    : [0.22, 0.95, 0.55, alpha];
  engine.drawChild('box', _tmCarMat, 0, 0.84, -2.30, 0, 0, 0, 1.32 * speedFrac, 0.10, 0.06, { color: ledCol, emissive: 2.0 });

  // Turbo / Reactor Twin Plasma Exhaust Jets!
  if (turboing || reactoring) {
    const fLen = (reactoring ? 2.4 : 1.7) + Math.random() * 0.7;
    const fCol = reactoring ? [0.22, 0.92, 1.0, 0.92 * alpha] : [1.0, 0.72, 0.12, 0.92 * alpha];
    engine.drawChild('cone', _tmCarMat, -0.32, 0.14, -2.18 - fLen * 0.4, -Math.PI * 0.5, 0, 0, 0.32, fLen, 0.32, { color: fCol, emissive: 2.1 });
    engine.drawChild('cone', _tmCarMat, 0.32, 0.14, -2.18 - fLen * 0.4, -Math.PI * 0.5, 0, 0, 0.32, fLen, 0.32, { color: fCol, emissive: 2.1 });
  }

  // Exposed Suspension & 4 Open Stadium Racing Slicks
  const tireMat = { color: [0.09, 0.09, 0.11, alpha], roughness: 0.85, metalness: 0.08 };
  const rimMat = { color: [accentRgb[0], accentRgb[1], accentRgb[2], alpha], roughness: 0.22, metalness: 0.86, emissive: reactoring ? 0.7 : 0.15 };
  [
    [-1.08, -0.02, 1.54, true, 0.76, 0.42],
    [1.08, -0.02, 1.54, true, 0.76, 0.42],
    [-1.12, 0.02, -1.48, false, 0.86, 0.50],
    [1.12, 0.02, -1.48, false, 0.86, 0.50]
  ].forEach(([wx, wy, wz, isFront, diam, wid]) => {
    const sy = isFront ? steer : 0;
    engine.drawChild('wheel', _tmCarMat, wx, wy, wz, wheelSpin, sy, Math.PI * 0.5, diam, wid, diam, tireMat);
    engine.drawChild('wheel', _tmCarMat, wx + (wx > 0 ? 0.04 : -0.04), wy, wz, wheelSpin, sy, Math.PI * 0.5, diam * 0.56, wid * 0.94, diam * 0.56, rimMat);
  });
}

// Trackmania Dynamic Engine & Turbo Pad WebAudio Synth
function createTrackmaniaSynth() {
  let ctx = null;
  let engOsc = null;
  let engGain = null;
  let started = false;

  const ensure = () => {
    if (started) return Boolean(ctx);
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = audio?.ctx || new AC();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      engGain = ctx.createGain();
      engGain.gain.value = 0.0001;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 920;
      engOsc = ctx.createOscillator();
      engOsc.type = 'sawtooth';
      engOsc.frequency.value = 88;
      engOsc.connect(lp);
      lp.connect(engGain);
      engGain.connect(ctx.destination);
      engOsc.start();
      started = true;
      return true;
    } catch {
      return false;
    }
  };

  return {
    updateEngine(kmh, turbo = false, air = false) {
      if (kmh > 8 && !started) ensure();
      if (!started || !ctx || !engGain || !engOsc) return;
      const now = ctx.currentTime;
      const gearPitch = ((kmh % 82) / 82) * 145;
      const freq = 75 + clamp(kmh * 0.45, 0, 175) + gearPitch + (turbo ? 85 : 0) + (air ? 40 : 0);
      engOsc.frequency.setTargetAtTime(freq, now, 0.045);
      engGain.gain.setTargetAtTime(kmh > 3 ? (turbo ? 0.055 : 0.036) : 0.0001, now, 0.06);
    },
    playTurboPad(isReactor = false) {
      try {
        if (!ctx) ensure();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = isReactor ? 'sawtooth' : 'triangle';
        const now = ctx.currentTime;
        osc.frequency.setValueAtTime(isReactor ? 260 : 320, now);
        osc.frequency.exponentialRampToValueAtTime(isReactor ? 980 : 840, now + 0.28);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.32);
      } catch {}
    },
    stop() {
      try { if (engGain && ctx) engGain.gain.setValueAtTime(0.0001, ctx.currentTime); } catch {}
      try { engOsc?.stop(); } catch {}
      engOsc = null;
      engGain = null;
      started = false;
    }
  };
}

// =========================================================================
// MAIN EXPORT: MOUNT VELVET TRACKMANIA 3D
// =========================================================================
let _activeTmCleanup = null;
export function cleanupTrackmania3d() {
  if (typeof _activeTmCleanup === 'function') {
    try { _activeTmCleanup(); } catch {}
    _activeTmCleanup = null;
  }
}

export function mountTrackmania3dGame(container, opts = {}) {
  cleanupTrackmania3d();
  const {
    charDef,
    coop = false,
    p1Name = 'Freder',
    p2Name = 'GraxDRE',
    arenaMatch = null,
    skillCalibration = null,
    getComboMmr = null,
    getTopComboMmrs = null,
    getGlobalTopComboMmrs = null,
    onComplete = null
  } = opts;

  applyGameOrientation('arcade_trackmania_3d');

  let destroyed = false;
  let rafId = 0;
  let glEngine = null;
  let hype = null;
  let unbindToolbar = null;
  let unbindRaceInputs = null;
  let tmSynth = null;

  let activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_trackmania_3d' });
  let rivalDuo =
    Array.isArray(arenaMatch?.rivals) && arenaMatch.rivals.length >= 2
      ? arenaMatch.rivals
      : getEvilRivalDuo('arcade_trackmania_3d', activeAlly?.id || charDef?.id || 'graxdre');

  const devMeta = getMmrDeviceMeta(getActiveMmrDeviceKey());
  const baseMmr = Number(arenaMatch?.mmr || skillCalibration?.mmr || 1000);

  let trackPref = 'a01_stadium';
  let liveryPref = 'tm_velvet';
  let modePref = 'team_cup'; // 'team_cup' (2v2 Ranked Team Time-Attack!) | 'time_attack' (Solo Medal Hunt!)
  try {
    const st = localStorage.getItem(TM_TRACK_KEY);
    if (st === 'random' || TM_TRACKS.some((t) => t.id === st)) trackPref = st;
    const sl = localStorage.getItem(TM_LIVERY_KEY);
    if (sl === 'random' || TM_LIVERIES.some((l) => l.id === sl)) liveryPref = sl;
    const sm = localStorage.getItem(TM_MODE_KEY);
    if (sm === 'team_cup' || sm === 'time_attack') modePref = sm;
  } catch {}

  let activeTrackId = trackPref === 'random' ? TM_TRACKS[0].id : trackPref;
  let activeLiveryId = liveryPref === 'random' ? TM_LIVERIES[0].id : liveryPref;
  let mmrMatchup = opts.mmrMatchup || null;

  function saveTmPrefs() {
    try {
      localStorage.setItem(TM_TRACK_KEY, trackPref);
      localStorage.setItem(TM_LIVERY_KEY, liveryPref);
      localStorage.setItem(TM_MODE_KEY, modePref);
    } catch {}
  }

  function resolveSelections({ rotateNextTrack = false } = {}) {
    if (rotateNextTrack) {
      const idx = TM_TRACKS.findIndex((t) => t.id === activeTrackId);
      activeTrackId = TM_TRACKS[(idx + 1 + TM_TRACKS.length) % TM_TRACKS.length].id;
    } else if (trackPref === 'random') {
      const pool = TM_TRACKS.filter((t) => t.id !== activeTrackId);
      activeTrackId = (pool[Math.floor(Math.random() * pool.length)] || TM_TRACKS[0]).id;
    } else {
      activeTrackId = trackPref;
    }

    if (liveryPref === 'random') {
      const pool = TM_LIVERIES.filter((l) => l.id !== activeLiveryId);
      activeLiveryId = (pool[Math.floor(Math.random() * pool.length)] || TM_LIVERIES[0]).id;
    } else {
      activeLiveryId = liveryPref;
    }

    return {
      trackDef: TM_TRACKS.find((t) => t.id === activeTrackId) || TM_TRACKS[0],
      livery: TM_LIVERIES.find((l) => l.id === activeLiveryId) || TM_LIVERIES[0]
    };
  }

  function getComboInfo(tId = null, lId = null) {
    const tr = TM_TRACKS.find((t) => t.id === (tId || (trackPref === 'random' ? activeTrackId : trackPref))) || TM_TRACKS[0];
    const lv = TM_LIVERIES.find((l) => l.id === (lId || (liveryPref === 'random' ? activeLiveryId : liveryPref))) || TM_LIVERIES[0];
    const key = `${tr.id}+${lv.id}`;
    const label = `${tr.icon} ${tr.code} ${tr.name} · ${lv.flag} ${lv.name}`;
    const entry = typeof getComboMmr === 'function' ? getComboMmr(key, label) : null;
    const mmr = Number(entry?.mmr || baseMmr || 1000);
    const wins = Math.max(0, Number(entry?.wins) || 0);
    const matches = Math.max(wins, Number(entry?.matches) || 0);
    return { key, label, mmr, wins, matches, tr, lv };
  }

  function cleanupRaceResources() {
    gamepad.setMinigameHandler(null);
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (unbindRaceInputs) { try { unbindRaceInputs(); } catch {} unbindRaceInputs = null; }
    if (tmSynth) { try { tmSynth.stop(); } catch {} tmSynth = null; }
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
  }

  function fullExit(result = { cancelled: true }) {
    if (destroyed) return;
    destroyed = true;
    _activeTmCleanup = null;
    cleanupRaceResources();
    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    clearActiveMatchMmrBanner();
    releaseGameOrientation();
    onComplete?.({ kind: 'arcade_trackmania_3d', ...result });
  }

  _activeTmCleanup = () => {
    destroyed = true;
    cleanupRaceResources();
    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    clearActiveMatchMmrBanner();
    releaseGameOrientation();
  };

  // =========================================================================
  // TRACKMANIA STADIUM CAMPAIGN LOBBY (Scrollable + Medals + Top 3 MMR!)
  // =========================================================================
  function renderLobby() {
    cleanupRaceResources();
    const recs = loadTmRecords();
    const combo = getComboInfo();
    const sig = `${combo.key}:${combo.mmr}:${combo.wins}:${combo.matches}`;
    if (!mmrMatchup || mmrMatchup._sig !== sig) {
      mmrMatchup = rollDynamicOpponentMmr({
        teamMmr: combo.mmr,
        gameId: 'arcade_trackmania_3d',
        teamWins: combo.wins,
        teamMatches: combo.matches
      });
      mmrMatchup._sig = sig;
    }
    setActiveMatchMmrBanner(mmrMatchup);
    const oppDiff = (mmrMatchup.enemyMmr || combo.mmr) - combo.mmr;

    container.innerHTML = `
      <div class="modal-card stack" style="max-width:1200px;gap:10px;border-color:rgba(74,222,128,0.68);background:linear-gradient(155deg, rgba(8,22,30,0.99), rgba(14,10,30,0.99));">
        ${renderMgQolToolbarHtml({ showCoopBar: false })}
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:1.12rem;color:#fef08a;">🏁⚡🚀 VELVET TRACKMANIA 3D</strong>
            <span class="tag tag-gold">${esc(devMeta.icon)} ${esc(devMeta.label)} · <strong>${combo.mmr} MMR</strong></span>
            <span class="tag tag-crimson">😈 vs <strong>${mmrMatchup.enemyMmr} MMR</strong> (${oppDiff >= 0 ? '+' : ''}${oppDiff})</span>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally' })}
            <button type="button" class="btn btn-ghost btn-xs" id="tm-exit-btn">✕ Exit</button>
          </div>
        </div>

        <div class="lobby-select-with-top3">
          <div class="stack" style="gap:9px;min-width:0;">
            <!-- Mode Selector -->
            <div class="mini-card between" style="padding:8px 11px;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:0.8rem;color:#86efac;">🏆 Race Format:</strong>
              <div class="row" style="gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-xs ${modePref === 'team_cup' ? 'btn-gold' : 'btn-ghost'}" data-tm-mode="team_cup">⚔️ 2v2 Ranked Team Cup (Ghost Mode)</button>
                <button type="button" class="btn btn-xs ${modePref === 'time_attack' ? 'btn-gold' : 'btn-ghost'}" data-tm-mode="time_attack">⏱️ Solo Medal Hunt (Infinite [R] Restarts)</button>
              </div>
            </div>

            <!-- Trackmania Campaign Grid (Shows Personal Best & Medal!) -->
            <div class="mini-card stack" style="gap:7px;padding:10px 12px;">
              <div class="between" style="flex-wrap:wrap;gap:6px;">
                <strong style="font-size:0.82rem;color:#fde68a;">🏟️ Choose 3D Stunt Course (Author / Gold / Silver / Bronze Medals):</strong>
                <button type="button" class="btn btn-xs ${trackPref === 'random' ? 'btn-gold' : 'btn-ghost'}" data-tm-track="random">🎲 Random Track</button>
              </div>
              <div class="grid-2" style="gap:7px;">
                ${TM_TRACKS.map((t) => {
                  const rec = recs[t.id];
                  const med = rec?.bestTime ? getMedalForTime(t, rec.bestTime) : null;
                  const picked = trackPref === t.id;
                  return `
                    <button type="button" class="mini-card stack" data-tm-track="${t.id}" style="gap:4px;padding:9px 11px;text-align:left;cursor:pointer;border-color:${picked ? '#4ade80' : 'rgba(255,255,255,0.16)'};background:${picked ? 'rgba(34,197,94,0.16)' : 'rgba(12,20,34,0.78)'};">
                      <div class="between" style="gap:4px;">
                        <strong style="font-size:0.84rem;color:#fff7fb;">${t.icon} [${t.code}] ${esc(t.name)}</strong>
                        ${med ? `<span class="tag tag-gold" style="font-size:0.6rem;">${med.icon} ${fmtTmTime(rec.bestTime)}</span>` : '<span class="tag" style="font-size:0.6rem;">NEW</span>'}
                      </div>
                      <span class="dim" style="font-size:0.68rem;">${esc(t.style)} · ${t.laps} Laps</span>
                      <div class="row" style="gap:6px;font-size:0.64rem;color:#cbd5e1;flex-wrap:wrap;">
                        <span style="color:#4ade80;">💚 Author ${fmtTmTime(t.medals.author)}</span>
                        <span style="color:#facc15;">🥇 Gold ${fmtTmTime(t.medals.gold)}</span>
                        <span>🥈 ${fmtTmTime(t.medals.silver)}</span>
                      </div>
                    </button>`;
                }).join('')}
              </div>
            </div>

            <!-- Team Livery + Launch -->
            <div class="mini-card between" style="padding:8px 11px;gap:8px;flex-wrap:wrap;">
              <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
                <strong style="font-size:0.78rem;color:#93c5fd;">🏎️ Car Skin:</strong>
                <button type="button" class="btn btn-xs ${liveryPref === 'random' ? 'btn-gold' : 'btn-ghost'}" data-tm-livery="random">🎲 Random</button>
                ${TM_LIVERIES.map((lv) => `
                  <button type="button" class="btn btn-xs ${liveryPref === lv.id ? 'btn-gold' : 'btn-ghost'}" data-tm-livery="${lv.id}">${lv.flag} ${esc(lv.name)}</button>
                `).join('')}
              </div>
              <button type="button" class="btn btn-gold" id="tm-start-btn" style="font-weight:900;padding:10px 22px;font-size:0.95rem;background:linear-gradient(90deg,#22c55e,#06b6d4,#facc15);color:#090d1a;">
                🏁 LAUNCH TRACKMANIA 3D! ⟶
              </button>
            </div>

            ${renderAiFlirtBannerCardHtml({ mode: 'select', compact: true })}

            <div class="mini-card" style="padding:8px 11px;font-size:0.71rem;color:#cbd5e1;line-height:1.45;">
              <strong style="color:#86efac;">🎮 AUTHENTIC TRACKMANIA CONTROLS:</strong><br/>
              <strong>Keyboard:</strong> <code>W/↑</code> Full Gas · <code>A/D</code> or <code>←/→</code> Precision Steer · <code>S/↓/Space</code> <strong>Drift Brake &amp; Mid-Air Brake</strong> · <code>Backspace</code> <strong>Instant Checkpoint Respawn</strong> · <code>R</code> <strong>Instant 0.00s Restart</strong> · <code>C</code> Camera (Chase / Hood / Cam 1)<br/>
              <strong>Xbox / PS5 (1P &amp; 2P Splitscreen):</strong> <code>RT/A</code> Gas · <code>L-Stick</code> Steer · <code>LT/X</code> Drift &amp; Air-Brake · <code>B / ○</code> <strong>CP Respawn</strong> · <code>LB / L1</code> <strong>Instant Restart</strong>
            </div>
          </div>

          ${renderTopComboMmrSidebarHtml({
            combos: typeof getTopComboMmrs === 'function' ? getTopComboMmrs(3) : [],
            globalCombos: typeof getGlobalTopComboMmrs === 'function' ? getGlobalTopComboMmrs(3) : [],
            activeComboKey: combo.key,
            dataAttr: 'data-tm-top-combo',
            fallbackCombos: [
              { comboKey: 'a01_stadium+tm_velvet', comboLabel: '🏟️ A01 Velvet Stadium Sprint · 👑 Velvet Gold', mmr: 1000 },
              { comboKey: 'b04_skyway+tm_germany', comboLabel: '🌇 B04 Skyway Mega-Ramp · 🇩🇪 Team Germany', mmr: 1000 },
              { comboKey: 'c08_neon_tech+tm_cyber', comboLabel: '🌃 C08 Midnight Neon Tech · ⚡ Neon', mmr: 1000 }
            ]
          })}
        </div>
      </div>
    `;

    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    unbindToolbar = bindMgQolToolbar(container, { gameId: 'arcade_trackmania_3d', gameTitle: 'Velvet Trackmania 3D' });

    container.querySelector('#tm-exit-btn')?.addEventListener('click', () => fullExit({ cancelled: true }));
    container.querySelectorAll('[data-tm-mode]').forEach((b) => b.addEventListener('click', () => {
      modePref = b.getAttribute('data-tm-mode') || 'team_cup';
      saveTmPrefs(); audio.playClick(); renderLobby();
    }));
    container.querySelectorAll('[data-tm-track]').forEach((b) => b.addEventListener('click', () => {
      trackPref = b.getAttribute('data-tm-track') || 'a01_stadium';
      if (trackPref !== 'random') activeTrackId = trackPref;
      saveTmPrefs(); audio.playClick(); renderLobby();
    }));
    container.querySelectorAll('[data-tm-livery]').forEach((b) => b.addEventListener('click', () => {
      liveryPref = b.getAttribute('data-tm-livery') || 'tm_velvet';
      if (liveryPref !== 'random') activeLiveryId = liveryPref;
      saveTmPrefs(); audio.playClick(); renderLobby();
    }));
    container.querySelectorAll('[data-tm-top-combo]').forEach((b) => b.addEventListener('click', () => {
      const [tid, lid] = (b.getAttribute('data-tm-top-combo') || '').split('+');
      if (TM_TRACKS.some((t) => t.id === tid)) { trackPref = tid; activeTrackId = tid; }
      if (TM_LIVERIES.some((l) => l.id === lid)) { liveryPref = lid; activeLiveryId = lid; }
      saveTmPrefs(); audio.playSpark(); renderLobby();
    }));
    container.querySelector('#tm-start-btn')?.addEventListener('click', () => {
      audio.playSpark();
      startTrackRun({ fromRematch: false });
    });
  }

  // =========================================================================
  // LIVE 3D TRACKMANIA RUN!
  // =========================================================================
  function startTrackRun({ fromRematch = false, rotateNextTrack = false, alreadyRolledAlly = false } = {}) {
    cleanupRaceResources();
    const { trackDef, livery } = resolveSelections({ rotateNextTrack });
    const combo = getComboInfo(trackDef.id, livery.id);

    if (fromRematch && !alreadyRolledAlly && isRandomAiAllyMode()) {
      const rolled = rollRandomAiAllyForGame({ gameId: 'arcade_trackmania_3d', playerMmr: combo.mmr });
      if (rolled?.companion) activeAlly = rolled.companion;
    } else {
      activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_trackmania_3d' }) || activeAlly;
    }
    if (fromRematch) {
      rivalDuo = getEvilRivalDuo('arcade_trackmania_3d', activeAlly?.id || charDef?.id || 'graxdre');
    }

    mmrMatchup = rollDynamicOpponentMmr({
      teamMmr: combo.mmr,
      gameId: 'arcade_trackmania_3d',
      teamWins: combo.wins,
      teamMatches: combo.matches
    });
    setActiveMatchMmrBanner(mmrMatchup);
    const aiProf = getArenaAiProfile(mmrMatchup.enemyMmr || combo.mmr);
    const enemySkill = clamp(Number(aiProf?.skill ?? 0.56), 0.25, 0.96);
    const allySkill = clamp(enemySkill + 0.05, 0.44, 0.94);

    if (hype) { try { hype.destroy(); } catch {} }
    hype = createAllyHypeSession({
      allyName: activeAlly?.name || p2Name,
      allyIcon: '🏁',
      allyCharId: activeAlly?.id || charDef?.id || null,
      enemyName: rivalDuo?.[0]?.name || 'Rival',
      enemyCharId: rivalDuo?.[0]?.voiceCharId || rivalDuo?.[0]?.id || null,
      enemies: rivalDuo,
      isAiAlly: !isXboxSplitscreenActive({ coopHint: coop }),
      gameId: 'arcade_trackmania_3d',
      announceStart: true
    });

    const isTouchDev = getDeviceProfile({ gamepadCount: gamepad.getCount ? gamepad.getCount() : 0 }).isTouch;
    const savedRec = loadTmRecords()[trackDef.id] || null;
    const targetRefTime = savedRec?.bestTime || trackDef.medals.gold;

    container.innerHTML = `
      <div class="modal-card stack" style="max-width:1280px;gap:6px;padding:8px;border-color:rgba(74,222,128,0.72);background:linear-gradient(160deg,#06131c,#110824);">
        ${renderMgQolToolbarHtml({ showCoopBar: false })}
        <div class="between" style="gap:6px;flex-wrap:wrap;">
          <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
            <strong style="color:#fef08a;font-size:0.92rem;">${trackDef.icon} [${trackDef.code}] ${esc(trackDef.name)}</strong>
            <span class="tag tag-gold" style="font-size:0.65rem;">${livery.flag} ${esc(livery.name)} · ${combo.mmr} MMR</span>
            <span class="tag tag-emerald" style="font-size:0.65rem;">💚 Author ${fmtTmTime(trackDef.medals.author)} · 🥇 Gold ${fmtTmTime(trackDef.medals.gold)}</span>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-xs" id="tm-cp-btn" title="Instant Checkpoint Respawn [Backspace / B]">↩ CP Respawn</button>
            <button type="button" class="btn btn-gold btn-xs" id="tm-restart-btn" title="Instant 0.00s Track Restart [R / LB]">🔄 Restart [R]</button>
            <button type="button" class="btn btn-ghost btn-xs" id="tm-cam-btn">🎥 Cam [C]</button>
            <button type="button" class="btn btn-ghost btn-xs" id="tm-lobby-btn">🏟️ Tracks</button>
            <button type="button" class="btn btn-ghost btn-xs" id="tm-quit-btn">✕ Exit</button>
          </div>
        </div>

        <div id="tm-stage-wrap" style="position:relative;width:100%;aspect-ratio:16/9;max-height:74vh;border-radius:12px;overflow:hidden;border:1px solid rgba(74,222,128,0.45);background:#050b16;touch-action:none;">
          <canvas id="tm-gl-canvas" style="width:100%;height:100%;display:block;"></canvas>
          <canvas id="tm-hud-canvas" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"></canvas>

          <!-- Landscape Phone Touch Controls (Auto-Gas + Crisp Left/Right Steer + Drift/Air-Brake + Instant CP/Restart!) -->
          <div id="tm-touch-controls" style="display:${isTouchDev ? 'flex' : 'none'};position:absolute;inset:0;pointer-events:none;justify-content:space-between;align-items:flex-end;padding:12px 14px;">
            <div style="pointer-events:auto;display:flex;gap:10px;">
              <button type="button" id="tm-t-left" style="width:76px;height:72px;border-radius:16px;background:rgba(15,23,42,0.78);border:2px solid #38bdf8;color:#fff;font-weight:900;font-size:1.4rem;touch-action:none;">◀</button>
              <button type="button" id="tm-t-right" style="width:76px;height:72px;border-radius:16px;background:rgba(15,23,42,0.78);border:2px solid #38bdf8;color:#fff;font-weight:900;font-size:1.4rem;touch-action:none;">▶</button>
            </div>
            <div style="pointer-events:auto;display:flex;gap:8px;align-items:flex-end;">
              <button type="button" id="tm-t-cp" style="width:62px;height:52px;border-radius:14px;background:rgba(15,23,42,0.8);border:2px solid #facc15;color:#fef08a;font-weight:900;font-size:0.72rem;touch-action:none;">↩ CP</button>
              <button type="button" id="tm-t-rst" style="width:62px;height:52px;border-radius:14px;background:rgba(15,23,42,0.8);border:2px solid #4ade80;color:#bbf7d0;font-weight:900;font-size:0.72rem;touch-action:none;">🔄 0.0s</button>
              <button type="button" id="tm-t-brake" style="width:86px;height:72px;border-radius:16px;background:linear-gradient(145deg,rgba(239,68,68,0.88),rgba(185,28,28,0.92));border:2px solid #fecaca;color:#fff;font-weight:900;font-size:0.8rem;touch-action:none;">🛑 DRIFT</button>
            </div>
          </div>

          <div id="tm-post-overlay" style="display:none;position:absolute;inset:0;background:rgba(6,10,24,0.88);backdrop-filter:blur(6px);place-items:center;padding:16px;z-index:10;"></div>
        </div>
      </div>
    `;

    const glCanvas = container.querySelector('#tm-gl-canvas');
    const hudCanvas = container.querySelector('#tm-hud-canvas');
    const stageWrap = container.querySelector('#tm-stage-wrap');
    const hudCtx = hudCanvas.getContext('2d');
    const postOverlay = container.querySelector('#tm-post-overlay');

    function syncCanvasSizes() {
      const rect = stageWrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const cw = Math.max(480, Math.round(rect.width * dpr));
      const ch = Math.max(270, Math.round(rect.height * dpr));
      if (glCanvas.width !== cw || glCanvas.height !== ch) {
        glCanvas.width = cw;
        glCanvas.height = ch;
        hudCanvas.width = cw;
        hudCanvas.height = ch;
      }
    }
    syncCanvasSizes();

    const track = buildSplineTrackData(trackDef.pts, 22, trackDef.roadHalfWidth);
    const totalRaceLen = track.totalLen * trackDef.laps;

    try {
      glEngine = new VelvetWebGL3D(glCanvas);
      glEngine.uploadCanvasTexture('tm_road', createTrackAsphaltCanvasTexture(trackDef.kerbA, trackDef.kerbB), { repeat: true });
      glEngine.setEnvironment(trackDef.env);
    } catch (err) {
      container.innerHTML = `<div class="modal-card stack"><p>WebGL 3D unavailable: ${esc(err?.message || err)}</p><button class="btn btn-primary" id="tm-err-close">Back</button></div>`;
      container.querySelector('#tm-err-close')?.addEventListener('click', () => fullExit({ cancelled: true }));
      return;
    }

    const roadMesh = glEngine.uploadMesh(track.roadGeom);
    const wallMesh = glEngine.uploadMesh(track.wallGeom);
    const sceneryProps = buildTmScenery(track, trackDef);
    const identityMat = mat4.create();
    tmSynth = createTrackmaniaSynth();

    // Feature arc-lengths on each lap
    const cpArcs = trackDef.checkpoints.map((u) => u * track.totalLen);
    const turboArcs = trackDef.turbos.map((u) => u * track.totalLen);
    const reactorArcs = trackDef.reactors.map((u) => u * track.totalLen);
    const rampObjs = trackDef.ramps.map((r) => ({ ...r, s: r.u * track.totalLen }));

    const splitActive = isXboxSplitscreenActive({ coopHint: coop });

    // Build Racers (P1 + Teammate + 2 Rival Ghost Cars + PB/Gold Pace Ghost!)
    const makeRacer = ({ id, name, team, isHuman, slotIdx, bodyHex, accentHex, skill, alpha = 1.0 }) => ({
      id, name, team, isHuman, slotIdx,
      bodyRgb: hexToRgb(bodyHex, 1),
      accentRgb: hexToRgb(accentHex, 1),
      alpha,
      skill,
      s: 0,
      lat: 0,
      speed: 0,      // m/s (1 m/s ≈ 3.6 km/h -> 110 m/s ≈ 396 km/h!)
      headingOffset: 0, // TRUE world heading relative to road tangent (ZERO autosteering!)
      airY: 0,       // Height above track spline surface!
      vy: 0,
      airPitch: 0,
      yawSlip: 0,    // Visual drift slip angle!
      steerVis: 0,
      wheelSpin: 0,
      drifting: false,
      braking: false,
      turboTimer: 0,
      reactorTimer: 0,
      lastRampKey: '',
      lastTurboKey: '',
      lastReactorKey: '',
      cpIndex: 0,
      lastCpS: 0,
      lastCpLat: 0,
      lastCpSpeed: 42,
      finished: false,
      finishTime: null,
      recordedGhost: [],
      ghostSampleTimer: 0,
      camMode: 0, // 0: Chase, 1: Far Chase, 2: Hood/Cam1
      camEye: [0, 6, -15],
      camTgt: [0, 2, 15],
      prevCpBtn: false,
      prevRstBtn: false
    });

    const racers = [];
    racers.push(makeRacer({
      id: 'p1', name: p1Name, team: 'blue', isHuman: true, slotIdx: 0,
      bodyHex: livery.body, accentHex: livery.accent, skill: 1.0, alpha: 1.0
    }));
    if (modePref === 'team_cup' || splitActive) {
      racers.push(makeRacer({
        id: 'p2', name: splitActive ? p2Name : (activeAlly?.name || p2Name), team: 'blue',
        isHuman: splitActive, slotIdx: 1,
        bodyHex: '#38bdf8', accentHex: livery.body, skill: allySkill, alpha: splitActive ? 1.0 : 0.62
      }));
    }
    if (modePref === 'team_cup') {
      racers.push(makeRacer({
        id: 'e1', name: rivalDuo?.[0]?.name || 'Rival Alpha', team: 'red',
        isHuman: false, slotIdx: -1, bodyHex: '#ef4444', accentHex: '#facc15',
        skill: clamp(enemySkill + 0.04, 0.30, 0.96), alpha: 0.56
      }));
      racers.push(makeRacer({
        id: 'e2', name: rivalDuo?.[1]?.name || 'Rival Shadow', team: 'red',
        isHuman: false, slotIdx: -1, bodyHex: '#a855f7', accentHex: '#f43f5e',
        skill: clamp(enemySkill - 0.04, 0.25, 0.92), alpha: 0.56
      }));
    }

    const race = {
      phase: 'countdown', // 'countdown' | 'racing' | 'finished'
      countdownT: 1.65,   // Crisp Trackmania 3-2-1 fast start!
      elapsed: 0,
      paused: false,
      splitBanner: null,
      turboBanner: null
    };

    function resetRacerToStart(r, latOff = 0) {
      r.s = 2;
      r.lat = latOff;
      r.speed = 0;
      r.headingOffset = 0;
      r.airY = 0;
      r.vy = 0;
      r.airPitch = 0;
      r.yawSlip = 0;
      r.drifting = false;
      r.braking = false;
      r.turboTimer = 0;
      r.reactorTimer = 0;
      r.lastRampKey = '';
      r.lastTurboKey = '';
      r.lastReactorKey = '';
      r.cpIndex = 0;
      r.lastCpS = 2;
      r.lastCpLat = latOff;
      r.lastCpSpeed = 40;
      r.finished = false;
      r.finishTime = null;
      r.recordedGhost = [];
      r.ghostSampleTimer = 0;
      const sp = track.sampleAtS(r.s);
      r.camEye = [sp.x - sp.fx * 12, sp.y + 4.8, sp.z - sp.fz * 12];
      r.camTgt = [sp.x + sp.fx * 22, sp.y + 1.8, sp.z + sp.fz * 22];
    }

    function lockTmGamepad() {
      gamepad.clearFocus?.();
      try { document.activeElement?.blur?.(); } catch {}
      gamepad.setMinigameHandler(
        (slot, btn) => {
          if (btn === 'PAUSE') {
            container.querySelector('[data-xbox-menu-open]')?.click();
          }
        },
        { consumeRb: true, suppressRightStickScroll: true }
      );
    }

    function instantFullRestart() {
      postOverlay.style.display = 'none';
      lockTmGamepad();
      race.phase = 'countdown';
      race.countdownT = 1.5;
      race.elapsed = 0;
      race.splitBanner = null;
      race.turboBanner = { text: '🔄 INSTANT RESTART — GO FOR AUTHOR MEDAL!', color: '#4ade80', t: 1.35 };
      racers.forEach((r, idx) => resetRacerToStart(r, idx === 0 ? 0 : (idx % 2 === 0 ? -3.4 : 3.4)));
      audio.playClick();
    }

    function instantCheckpointRespawn(r) {
      if (!r || r.finished || race.phase !== 'racing') return;
      r.s = Math.max(2, r.lastCpS);
      r.lat = clamp(r.lastCpLat, -track.roadHalfWidth * 0.45, track.roadHalfWidth * 0.45);
      r.speed = Math.min(r.lastCpSpeed || 45, 58); // Flying Trackmania CP respawn!
      r.headingOffset = 0;
      r.airY = 0.2;
      r.vy = 0;
      r.airPitch = 0;
      r.yawSlip = 0;
      r.turboTimer = 0;
      r.reactorTimer = 0;
      r.lastRampKey = '';
      audio.playClick();
      race.turboBanner = { text: '↩ CHECKPOINT RESPAWN!', color: '#facc15', t: 1.1 };
    }

    instantFullRestart();
    race.turboBanner = null;

    // =========================================================================
    // INPUTS (Zero Autosteering — Pure Crisp Trackmania Controls!)
    // =========================================================================
    const keys = {};
    const touchIn = { left: false, right: false, brake: false };

    const onKeyDown = (e) => {
      if (destroyed) return;
      keys[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'KeyR') instantFullRestart();
      else if (e.code === 'Backspace') instantCheckpointRespawn(racers[0]);
      else if (e.code === 'KeyC') {
        racers[0].camMode = (racers[0].camMode + 1) % 3;
        audio.playClick();
      }
    };
    const onKeyUp = (e) => { keys[e.code] = false; };
    const onResize = () => syncCanvasSizes();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);

    const bindTouchHold = (sel, key) => {
      const el = container.querySelector(sel);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); touchIn[key] = true; });
      const off = () => { touchIn[key] = false; };
      el.addEventListener('pointerup', off);
      el.addEventListener('pointercancel', off);
      el.addEventListener('pointerleave', off);
    };
    bindTouchHold('#tm-t-left', 'left');
    bindTouchHold('#tm-t-right', 'right');
    bindTouchHold('#tm-t-brake', 'brake');
    container.querySelector('#tm-t-cp')?.addEventListener('pointerdown', (e) => { e.preventDefault(); instantCheckpointRespawn(racers[0]); });
    container.querySelector('#tm-t-rst')?.addEventListener('pointerdown', (e) => { e.preventDefault(); instantFullRestart(); });

    container.querySelector('#tm-cp-btn')?.addEventListener('click', () => instantCheckpointRespawn(racers[0]));
    container.querySelector('#tm-restart-btn')?.addEventListener('click', () => instantFullRestart());
    container.querySelector('#tm-cam-btn')?.addEventListener('click', () => { racers[0].camMode = (racers[0].camMode + 1) % 3; audio.playClick(); });
    container.querySelector('#tm-lobby-btn')?.addEventListener('click', () => { audio.playClick(); renderLobby(); });
    container.querySelector('#tm-quit-btn')?.addEventListener('click', () => fullExit({ cancelled: true }));

    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    unbindToolbar = bindMgQolToolbar(container, {
      gameId: 'arcade_trackmania_3d',
      gameTitle: 'Velvet Trackmania 3D',
      onPauseToggle: () => { race.paused = !race.paused; return race.paused; },
      onRestart: () => instantFullRestart()
    });

    unbindRaceInputs = () => {
      gamepad.setMinigameHandler(null);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
    };

    function readHumanTmInput(r) {
      if (container.querySelector('.xbox-start-menu-overlay[data-open="1"]')) {
        return { gas: 0, brake: false, steer: 0 };
      }
      const pad = readXboxSplitPad(r.slotIdx);
      let gas = 0;
      let brake = false;
      let steer = 0;
      let cpBtn = false;
      let rstBtn = false;

      const padSteer = Math.abs(pad.lx) > 0.02 ? pad.lx : ((pad.dpadRight ? 1 : 0) - (pad.dpadLeft ? 1 : 0));
      const padGas = pad.rtVal > 0.05 ? pad.rtVal : (pad.rt || pad.a ? 1 : 0);

      if (r.slotIdx === 0) {
        const kbGas = keys.KeyW || keys.ArrowUp ? 1 : 0;
        const kbBrake = Boolean(keys.KeyS || keys.ArrowDown || keys.Space);
        const kbSteer = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        const tSteer = (touchIn.right ? 1 : 0) - (touchIn.left ? 1 : 0);
        gas = isTouchDev && !touchIn.brake ? 1 : clamp(kbGas + padGas, 0, 1);
        brake = kbBrake || Boolean(pad.lt || pad.ltVal > 0.15 || pad.x) || touchIn.brake;
        steer = clamp(kbSteer + padSteer + tSteer, -1, 1);
        cpBtn = Boolean(pad.b || pad.y);
        rstBtn = Boolean(pad.lb);
      } else {
        gas = clamp((keys.KeyI ? 1 : 0) + padGas, 0, 1);
        brake = Boolean(keys.KeyK || pad.lt || pad.ltVal > 0.15 || pad.x);
        steer = clamp(((keys.KeyL ? 1 : 0) - (keys.KeyJ ? 1 : 0)) + padSteer, -1, 1);
        cpBtn = Boolean(pad.b || pad.y);
      }

      if (cpBtn && !r.prevCpBtn) instantCheckpointRespawn(r);
      if (rstBtn && !r.prevRstBtn && r.slotIdx === 0) instantFullRestart();
      r.prevCpBtn = cpBtn;
      r.prevRstBtn = rstBtn;
      return { gas, brake, steer };
    }

    function updateRacer(r, dt) {
      if (r.finished) return;
      const sp = track.sampleAtS(r.s);
      const spAhead = track.sampleAtS(r.s + 26);

      let inp;
      if (r.isHuman) {
        inp = race.phase === 'racing' ? readHumanTmInput(r) : { gas: 0, brake: false, steer: 0 };
      } else {
        // AI Ghost Racers steer cleanly using the EXACT same manual heading physics (no cheating!)
        const wantLat = clamp(-Math.sign(spAhead.curvature || 0) * track.roadHalfWidth * 0.42, -track.roadHalfWidth * 0.55, track.roadHalfWidth * 0.55);
        const wantHeading = clamp(-(wantLat - r.lat) * 0.045 + spAhead.curvature * 12, -0.55, 0.55);
        const headErr = wantHeading - r.headingOffset;
        const steer = clamp(-headErr * 2.8, -1, 1);
        const sharpCorner = Math.abs(spAhead.curvature) > 0.011 && r.speed > 76;
        inp = race.phase === 'racing' ? { gas: 1, brake: sharpCorner && r.skill > 0.5, steer } : { gas: 0, brake: false, steer: 0 };
      }

      // Front wheels visually turn into the direction you steer (-inp.steer in WebGL Y-up coordinates)
      r.steerVis += (-inp.steer * 0.44 - r.steerVis) * Math.min(1, dt * 16);
      r.braking = inp.brake;
      if (r.turboTimer > 0) r.turboTimer = Math.max(0, r.turboTimer - dt);
      if (r.reactorTimer > 0) r.reactorTimer = Math.max(0, r.reactorTimer - dt);

      const inAir = r.airY > 0.18;
      const baseMaxSpeed = r.isHuman ? 98.0 : (76.0 + r.skill * 25.0); // ~353 km/h normal, ~460+ km/h on turbos!
      const boostBonus = (r.turboTimer > 0 ? 32.0 : 0) + (r.reactorTimer > 0 ? 22.0 : 0);
      const maxSpd = baseMaxSpeed + boostBonus;

      // Advance forward along spline using true projected world velocity!
      const dsStep = Math.max(0, r.speed * Math.cos(r.headingOffset) * dt);

      if (!inAir) {
        // Authentic Trackmania Neo-Drift: tapping Brake while steering above 180 km/h kicks out a controlled speed-keeping drift!
        r.drifting = Boolean(inp.brake && Math.abs(inp.steer) > 0.25 && r.speed > 50);

        const accel = (r.turboTimer > 0 ? 78 : r.reactorTimer > 0 ? 64 : 44) * (r.isHuman ? 1.0 : 0.86 + r.skill * 0.18);
        if (inp.gas > 0) {
          r.speed += accel * inp.gas * dt;
        } else {
          r.speed -= 14 * dt;
        }
        if (inp.brake && !r.drifting) {
          r.speed -= 58 * dt;
        } else if (r.drifting) {
          r.speed -= 7.5 * dt; // Drifting scrubs far less speed while carving tight hairpins!
        }

        // Aerodynamic drag & cap
        if (r.speed > maxSpd) {
          r.speed -= (r.speed - maxSpd) * Math.min(1, 2.2 * dt);
        }
        r.speed = clamp(r.speed, 0, 136);

        // =========================================================================
        // 100% REAL MANUAL DRIVING PHYSICS (ZERO AUTOSTEERING!)
        //   • Steer LEFT (inp.steer < 0)  -> +yaw -> car curves LEFT (-lat) into left turns!
        //   • Steer RIGHT (inp.steer > 0) -> -yaw -> car curves RIGHT (+lat) into right turns!
        //   • No Steering (inp.steer = 0) -> car travels STRAIGHT in world space toward the OUTSIDE of every curve!
        // =========================================================================
        const bankGripBonus = 1.0 + Math.abs(sp.bank || 0) * 0.45;
        const speedTurnFactor = clamp(r.speed / 12, 0, 1) * (1.0 - clamp((r.speed - 56) / 190, 0, 0.30));
        const manualTurnRate = (r.drifting ? 2.85 : 2.18) * bankGripBonus;
        const manualYawRate = -inp.steer * manualTurnRate * speedTurnFactor;

        // Track turns underneath the car by +sp.curvature * dsStep -> with 0 steering, relative heading shifts by -sp.curvature * dsStep (car goes STRAIGHT to OUTSIDE wall!)
        r.headingOffset = clamp(r.headingOffset + manualYawRate * dt - sp.curvature * dsStep, -1.16, 1.16);
        r.lat += -r.speed * Math.sin(r.headingOffset) * dt;

        // Crisp visual Neo-Drift slip angle & level out air roll on landing
        const wantSlip = r.drifting ? -inp.steer * 0.24 : 0;
        r.yawSlip += (wantSlip - r.yawSlip) * Math.min(1, dt * 10);
        r.airPitch *= Math.max(0, 1 - dt * 12);
        r.airRoll = (r.airRoll || 0) * Math.max(0, 1 - dt * 12);

        // Side barrier scrape & deflection (never wedges sideways, punishes wall hits cleanly!)
        const maxLat = track.roadHalfWidth + 1.1;
        if (r.lat > maxLat) {
          r.lat = maxLat;
          if (r.headingOffset < 0) {
            r.speed *= 0.84;
            r.headingOffset = Math.max(0.04, -r.headingOffset * 0.20);
            if (r.isHuman && r.speed > 40) audio.playHit();
          }
        } else if (r.lat < -maxLat) {
          r.lat = -maxLat;
          if (r.headingOffset > 0) {
            r.speed *= 0.84;
            r.headingOffset = Math.min(-0.04, -r.headingOffset * 0.20);
            if (r.isHuman && r.speed > 40) audio.playHit();
          }
        }
      } else {
        // TRUE 3D TRACKMANIA AIR TRAJECTORY WITH FULL MID-AIR TURNING & AIR-BRAKING!
        r.drifting = false;
        const airGrav = r.reactorTimer > 0 ? 15.5 : 26.5;
        r.vy -= airGrav * dt;
        r.airY += r.vy * dt;

        // Responsive Mid-Air Turning: steer LEFT/RIGHT cleanly rotates car yaw & banks through the air to line up landings!
        const airTurnRate = r.reactorTimer > 0 ? 2.45 : 1.95;
        r.headingOffset = clamp(r.headingOffset - inp.steer * airTurnRate * dt - sp.curvature * dsStep, -1.24, 1.24);
        r.airRoll = (r.airRoll || 0) + (-inp.steer * 0.34 - (r.airRoll || 0)) * Math.min(1, dt * 10);
        r.yawSlip *= Math.max(0, 1 - dt * 8);
        r.lat = clamp(r.lat - r.speed * Math.sin(r.headingOffset) * dt, -(track.roadHalfWidth + 2.4), track.roadHalfWidth + 2.4);

        // Air-Brake (pressing Brake in mid-air kills pitch wobble and flattens car for a clean landing!)
        if (inp.brake) {
          r.airPitch *= Math.max(0, 1 - dt * 11);
        } else {
          r.airPitch = clamp(r.airPitch + ((inp.gas ? 0.45 : -0.35) - r.vy * 0.025) * dt, -0.55, 0.45);
        }

        if (r.airY <= 0) {
          r.airY = 0;
          if (r.vy < -10 && r.isHuman) {
            audio.playHit();
            screenPunch(stageWrap, 4);
          }
          r.vy = 0;
          r.airPitch = 0;
          r.airRoll = 0;
        }
      }

      const prevS = r.s;
      r.s += dsStep;
      r.wheelSpin += r.speed * dt * 1.15;

      // Lap-local arc length for Turbos, Reactors, Ramps & Checkpoints!
      const curLap = Math.floor(r.s / track.totalLen);
      const lapS = r.s % track.totalLen;
      const prevLapS = prevS % track.totalLen;

      // 1. Yellow-Orange Turbo Boost Strips!
      for (let i = 0; i < turboArcs.length; i++) {
        const ts = turboArcs[i];
        const key = `${curLap}_${i}`;
        if (Math.abs(lapS - ts) < 6.5 && !inAir && r.lastTurboKey !== key) {
          r.lastTurboKey = key;
          r.turboTimer = 1.65;
          r.speed = Math.min(132, r.speed + 28);
          if (r.isHuman) {
            tmSynth?.playTurboPad(false);
            screenPunch(stageWrap, 4);
            race.turboBanner = { text: '⚡ TURBO BOOST PAD!!', color: '#facc15', t: 1.0 };
          }
        }
      }

      // 2. Cyan/Gold Reactor Hover Boost Rings!
      for (let i = 0; i < reactorArcs.length; i++) {
        const rs = reactorArcs[i];
        const key = `${curLap}_${i}`;
        if (Math.abs(lapS - rs) < 7.5 && r.lastReactorKey !== key) {
          r.lastReactorKey = key;
          r.reactorTimer = 2.6;
          r.speed = Math.min(136, r.speed + 24);
          if (r.isHuman) {
            tmSynth?.playTurboPad(true);
            race.turboBanner = { text: '🚀 REACTOR BOOST ACTIVE!!', color: '#38bdf8', t: 1.4 };
          }
        }
      }

      // 3. 3D Mega-Jump Launch Ramps!
      for (let i = 0; i < rampObjs.length; i++) {
        const rm = rampObjs[i];
        const key = `${curLap}_${i}`;
        if (Math.abs(lapS - rm.s) < 6.5 && !inAir && r.speed > 34 && r.lastRampKey !== key) {
          r.lastRampKey = key;
          r.airY = 0.35;
          r.vy = rm.kickVy * clamp(r.speed / 72, 0.72, 1.38);
          r.speed = Math.min(136, r.speed + rm.boostSpd);
          r.airPitch = -0.32;
          if (r.isHuman) {
            tmSynth?.playTurboPad(true);
            race.turboBanner = { text: '🛫 MEGA JUMP!! (Steer Mid-Air · Brake to Air-Brake!)', color: '#c084fc', t: 1.3 };
          }
        }
      }

      // 4. Glowing Checkpoint Arches & Live Split-Delta Calculation!
      for (let i = 0; i < cpArcs.length; i++) {
        const cpS = cpArcs[i];
        const crossed = prevLapS < cpS && lapS >= cpS;
        if (crossed) {
          const globalCp = curLap * cpArcs.length + i + 1;
          if (globalCp > r.cpIndex) {
            r.cpIndex = globalCp;
            r.lastCpS = curLap * track.totalLen + cpS + 1;
            r.lastCpLat = r.lat;
            r.lastCpSpeed = Math.max(46, r.speed);
            if (r.isHuman && r.slotIdx === 0) {
              audio.playSpark();
              const frac = r.s / totalRaceLen;
              const expectedT = targetRefTime * frac;
              const delta = race.elapsed - expectedT;
              race.splitBanner = {
                cp: `CP ${globalCp}/${cpArcs.length * trackDef.laps}`,
                delta,
                t: 2.1
              };
            }
          }
        }
      }

      // Record PB Ghost sample (5 Hz)
      if (r.isHuman && r.slotIdx === 0 && race.phase === 'racing') {
        r.ghostSampleTimer += dt;
        if (r.ghostSampleTimer >= 0.2) {
          r.ghostSampleTimer = 0;
          r.recordedGhost.push([Number(race.elapsed.toFixed(2)), Number(r.s.toFixed(1)), Number(r.lat.toFixed(1)), Number(r.airY.toFixed(1))]);
        }
      }

      // 5. FINISH LINE CHECK!
      if (r.s >= totalRaceLen && !r.finished) {
        r.finished = true;
        r.finishTime = race.elapsed;
        if (r.isHuman && r.slotIdx === 0) {
          finishTrackRun();
        }
      }
    }

    function finishTrackRun() {
      if (race.phase === 'finished') return;
      race.phase = 'finished';
      gamepad.setMinigameHandler(null);
      tmSynth?.stop();

      const p1 = racers[0];
      const p1Time = p1.finishTime || race.elapsed;
      const medal = getMedalForTime(trackDef, p1Time);
      const { isNewPb, bestTime } = saveTmRecord(trackDef.id, p1Time, p1.recordedGhost);

      // Estimate remaining finish times for AI racers still on track!
      racers.forEach((r) => {
        if (!r.finished) {
          const rem = Math.max(0, totalRaceLen - r.s);
          const avgSpd = Math.max(60, r.speed || 78);
          r.finishTime = race.elapsed + rem / avgSpd;
          r.finished = true;
        }
      });

      let won = medal.id === 'author' || medal.id === 'gold' || medal.id === 'silver';
      let teamSummary = `${medal.icon} ${medal.name} · ${fmtTmTime(p1Time)}${isNewPb ? ' (NEW PB!)' : ''}`;

      if (modePref === 'team_cup') {
        const blueRacers = racers.filter((r) => r.team === 'blue');
        const redRacers = racers.filter((r) => r.team === 'red');
        const blueAvg = blueRacers.reduce((s, r) => s + (r.finishTime || 99), 0) / Math.max(1, blueRacers.length);
        const redAvg = redRacers.reduce((s, r) => s + (r.finishTime || 99), 0) / Math.max(1, redRacers.length);
        won = blueAvg <= redAvg;
        teamSummary = `${won ? '🏆 TEAM CUP WIN' : '💔 TEAM CUP LOSS'} · Blue Avg ${fmtTmTime(blueAvg)} vs Red Avg ${fmtTmTime(redAvg)} · ${medal.icon} ${fmtTmTime(p1Time)}`;
      }

      recordMatchStreakOutcome('arcade_trackmania_3d', won);
      if (won) {
        audio.playFanfare();
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 36);
        hype?.onVictory();
      } else {
        audio.playWarning();
        hype?.onDefeat();
      }

      const pct = medal.id === 'author' ? 100 : medal.id === 'gold' ? 92 : medal.id === 'silver' ? 82 : medal.id === 'bronze' ? 70 : 54;
      const payload = {
        won,
        pct,
        score: pct,
        grade: gradeFromScore(pct),
        coopBonus: splitActive,
        mmrComboKey: combo.key,
        mmrComboLabel: combo.label,
        teamMmr: combo.mmr,
        opponentMmr: mmrMatchup.enemyMmr || combo.mmr,
        alreadyVoicedOutcome: true,
        outcomeSummary: teamSummary,
        summary: teamSummary
      };

      const sorted = [...racers].sort((a, b) => (a.finishTime || 999) - (b.finishTime || 999));

      postOverlay.style.display = 'grid';
      postOverlay.innerHTML = `
        <div class="modal-card stack" style="max-width:560px;gap:10px;text-align:center;border-color:${medal.color};">
          <div class="tag tag-gold" style="align-self:center;font-size:0.75rem;">${trackDef.icon} [${trackDef.code}] ${esc(trackDef.name)}</div>
          <h2 style="margin:0;color:${medal.color};">${medal.icon} ${esc(medal.name)}! ${isNewPb ? '✨ NEW PB!' : ''}</h2>
          <div style="font-size:2.1rem;font-weight:900;color:#fef08a;">⏱️ ${fmtTmTime(p1Time)}</div>
          <div class="dim" style="font-size:0.76rem;">Personal Best: <strong>${fmtTmTime(bestTime)}</strong> · 💚 Author: ${fmtTmTime(trackDef.medals.author)} · 🥇 Gold: ${fmtTmTime(trackDef.medals.gold)}</div>
          ${modePref === 'team_cup' ? `
            <div class="mini-card stack" style="gap:4px;padding:8px 10px;text-align:left;font-size:0.76rem;">
              ${sorted.map((r, i) => `
                <div class="between">
                  <span style="color:${r.team === 'blue' ? '#93c5fd' : '#fda4af'};font-weight:${r.isHuman ? 900 : 600};">P${i + 1} · ${r.team === 'blue' ? '💙' : '❤️'} ${esc(r.name)}</span>
                  <strong>${fmtTmTime(r.finishTime)}</strong>
                </div>
              `).join('')}
            </div>
          ` : ''}
          ${renderAiFlirtBannerCardHtml({ mode: won ? 'victory' : 'defeat', compact: true })}
          <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-sm" id="tm-retry-same-btn">🔄 Retry Same Track [R]</button>
            <button type="button" class="btn btn-gold btn-sm" id="tm-next-track-btn">⏭️ Requeue Next Track</button>
            <button type="button" class="btn btn-primary btn-sm" id="tm-claim-btn">🏆 Claim MMR &amp; Continue</button>
          </div>
        </div>
      `;
      postOverlay.querySelector('#tm-retry-same-btn')?.addEventListener('click', () => instantFullRestart());
      postOverlay.querySelector('#tm-next-track-btn')?.addEventListener('click', () => {
        audio.playSpark();
        startTrackRun({ fromRematch: true, rotateNextTrack: true });
      });
      postOverlay.querySelector('#tm-claim-btn')?.addEventListener('click', () => fullExit(payload));
    }

    function samplePbGhostAtTime(t) {
      const g = savedRec?.ghost;
      if (Array.isArray(g) && g.length >= 2) {
        for (let i = 0; i < g.length - 1; i++) {
          if (t >= g[i][0] && t <= g[i + 1][0]) {
            const frac = (t - g[i][0]) / Math.max(0.01, g[i + 1][0] - g[i][0]);
            return {
              s: g[i][1] + (g[i + 1][1] - g[i][1]) * frac,
              lat: g[i][2] + (g[i + 1][2] - g[i][2]) * frac,
              airY: g[i][3] + (g[i + 1][3] - g[i][3]) * frac,
              label: 'PB GHOST'
            };
          }
        }
      }
      // Synthetic smooth Gold Medal pace ghost if no PB ghost recorded yet!
      const s = clamp((t / trackDef.medals.gold) * totalRaceLen, 0, totalRaceLen);
      return { s, lat: 0, airY: 0, label: 'GOLD GHOST' };
    }

    function drawTrackmaniaWorld(tSec) {
      // Ground plain below track
      glEngine.drawPart('plane', 130, -4, 30, 0, 0, 0, 1400, 1, 1400, {
        color: trackDef.groundRgb,
        roughness: 0.92
      });

      // 3D Spline Asphalt Road & Stadium Barriers (Procedural Asphalt + Planar Reflection!)
      glEngine.drawMesh(roadMesh, identityMat, {
        color: [1, 1, 1, 1],
        texKey: 'tm_road',
        uvScale: [1, 1],
        roughness: 0.48,
        procTex: 1.0,
        planarRefl: 0.44
      });
      glEngine.drawMesh(wallMesh, identityMat, {
        color: trackDef.wallRgb,
        roughness: 0.44,
        metalness: 0.35
      });

      // Start / Finish Glowing Trackmania Gantry Arch!
      const sf = track.sampleAtS(0);
      const hw = track.roadHalfWidth + 1.4;
      glEngine.drawPart('box', sf.x - sf.rx * hw, sf.y + 5.2, sf.z - sf.rz * hw, 0, sf.yaw, 0, 1.3, 10.4, 1.3, { color: [0.14, 0.18, 0.28, 1], metalness: 0.6 });
      glEngine.drawPart('box', sf.x + sf.rx * hw, sf.y + 5.2, sf.z + sf.rz * hw, 0, sf.yaw, 0, 1.3, 10.4, 1.3, { color: [0.14, 0.18, 0.28, 1], metalness: 0.6 });
      glEngine.drawPart('box', sf.x, sf.y + 10.0, sf.z, 0, sf.yaw, 0, hw * 2 + 1.5, 1.6, 1.6, { color: [0.98, 0.84, 0.16, 1], emissive: 1.45 });

      // Glowing Blue Checkpoint Arches!
      cpArcs.forEach((cs) => {
        const cp = track.sampleAtS(cs);
        glEngine.drawPart('box', cp.x - cp.rx * hw, cp.y + 4.4, cp.z - cp.rz * hw, 0, cp.yaw, 0, 0.95, 8.8, 0.95, { color: [0.16, 0.62, 1.0, 1], emissive: 0.95 });
        glEngine.drawPart('box', cp.x + cp.rx * hw, cp.y + 4.4, cp.z + cp.rz * hw, 0, cp.yaw, 0, 0.95, 8.8, 0.95, { color: [0.16, 0.62, 1.0, 1], emissive: 0.95 });
        glEngine.drawPart('box', cp.x, cp.y + 8.6, cp.z, 0, cp.yaw, 0, hw * 2 + 1.0, 1.0, 1.0, { color: [0.22, 0.82, 1.0, 1], emissive: 1.55 });
      });

      // Glowing Yellow-Orange Flow-Map Turbo Boost Strips!
      turboArcs.forEach((ts) => {
        const tp = track.sampleAtS(ts);
        const pulse = 1.4 + Math.sin(tSec * 9 + ts) * 0.4;
        glEngine.drawPart('box', tp.x, tp.y + 0.14, tp.z, tp.pitch, tp.yaw, tp.bank, track.roadHalfWidth * 1.45, 0.14, 10.5, {
          color: [1.0, 0.68, 0.08, 0.95],
          emissive: pulse,
          flow: 1.0,
          procTex: 4.0,
          displacement: 0.08
        });
      });

      // Cyan/Gold Flow-Map Reactor Hover Rings!
      reactorArcs.forEach((rs) => {
        const rp = track.sampleAtS(rs);
        glEngine.drawPart('box', rp.x, rp.y + 5.8, rp.z, 0, rp.yaw, 0, hw * 1.9, 0.75, 0.9, { color: [0.18, 0.96, 1.0, 0.95], emissive: 1.9, flow: 0.95, procTex: 4.0 });
        glEngine.drawPart('box', rp.x - rp.rx * (hw * 0.9), rp.y + 3.0, rp.z - rp.rz * (hw * 0.9), 0, rp.yaw, 0, 0.75, 6.0, 0.9, { color: [0.18, 0.96, 1.0, 0.95], emissive: 1.8, flow: 0.95, procTex: 4.0 });
        glEngine.drawPart('box', rp.x + rp.rx * (hw * 0.9), rp.y + 3.0, rp.z + rp.rz * (hw * 0.9), 0, rp.yaw, 0, 0.75, 6.0, 0.9, { color: [0.18, 0.96, 1.0, 0.95], emissive: 1.8, flow: 0.95, procTex: 4.0 });
      });

      // 3D Mega-Jump Launch Ramp Wedges!
      rampObjs.forEach((rm) => {
        const rp = track.sampleAtS(rm.s);
        glEngine.drawPart('box', rp.x, rp.y + 0.85, rp.z, rp.pitch - 0.24, rp.yaw, rp.bank, track.roadHalfWidth * 1.6, 0.42, 11.5, {
          color: [0.76, 0.34, 1.0, 0.95],
          emissive: 1.25,
          flow: 0.85,
          procTex: 4.0
        });
      });

      // Track Scenery Props
      for (let i = 0; i < sceneryProps.length; i++) {
        const pr = sceneryProps[i];
        glEngine.drawPart(pr.mesh, pr.x, pr.y, pr.z, 0, pr.yaw || 0, 0, pr.sx, pr.sy, pr.sz, pr.mat);
      }

      // Live 3D Translucent Pace / Personal Best Ghost Car!
      if (race.phase === 'racing') {
        const gh = samplePbGhostAtTime(race.elapsed);
        const gsp = track.sampleAtS(gh.s);
        const bankLift = Math.sin(gsp.bank || 0) * gh.lat;
        drawTrackmaniaCar3D(glEngine, {
          x: gsp.x + gsp.rx * gh.lat,
          y: gsp.y + bankLift + gh.airY,
          z: gsp.z + gsp.rz * gh.lat,
          yaw: gsp.yaw,
          pitch: gsp.pitch,
          roll: gsp.bank || 0,
          speedKmh: 280,
          bodyRgb: [0.35, 1.0, 0.75, 1],
          accentRgb: [1.0, 1.0, 1.0, 1],
          alpha: 0.38
        });
      }

      // All Live Racers (P1 + Teammate + Rival Ghost Cars!)
      racers.forEach((r) => {
        const sp = track.sampleAtS(r.s);
        const bankLift = Math.sin(sp.bank || 0) * r.lat;
        drawTrackmaniaCar3D(glEngine, {
          x: sp.x + sp.rx * r.lat,
          y: sp.y + bankLift + r.airY,
          z: sp.z + sp.rz * r.lat,
          yaw: sp.yaw + r.headingOffset + r.yawSlip,
          pitch: r.airY > 0.15 ? r.airPitch : sp.pitch,
          roll: -(sp.bank || 0) + (r.airY > 0.15 ? (r.airRoll || 0) : (r.drifting ? r.steerVis * 0.14 : 0)),
          steer: r.steerVis,
          wheelSpin: r.wheelSpin,
          speedKmh: r.speed * 3.6,
          braking: r.braking,
          turboing: r.turboTimer > 0,
          reactoring: r.reactorTimer > 0,
          bodyRgb: r.bodyRgb,
          accentRgb: r.accentRgb,
          alpha: r.alpha
        });
      });
    }

    function updateAndRender(dt, tSec) {
      if (!race.paused && race.phase !== 'finished') {
        if (race.splitBanner) { race.splitBanner.t -= dt; if (race.splitBanner.t <= 0) race.splitBanner = null; }
        if (race.turboBanner) { race.turboBanner.t -= dt; if (race.turboBanner.t <= 0) race.turboBanner = null; }

        if (race.phase === 'countdown') {
          const prev = Math.ceil(race.countdownT * 2);
          race.countdownT -= dt;
          const cur = Math.ceil(race.countdownT * 2);
          if (cur !== prev && cur >= 1) audio.playClick();
          if (race.countdownT <= 0) {
            race.phase = 'racing';
            audio.playSpark();
          }
        } else if (race.phase === 'racing') {
          race.elapsed += dt;
        }

        racers.forEach((r) => updateRacer(r, dt));
        const p1 = racers[0];
        if (p1) tmSynth?.updateEngine(p1.speed * 3.6, p1.turboTimer > 0 || p1.reactorTimer > 0, p1.airY > 0.2);

        // Smooth Chase / Hood Camera following the car's TRUE world heading!
        racers.forEach((r) => {
          if (!r.isHuman) return;
          const sp = track.sampleAtS(r.s);
          const bankLift = Math.sin(sp.bank || 0) * r.lat;
          const cx = sp.x + sp.rx * r.lat;
          const cy = sp.y + bankLift + r.airY;
          const cz = sp.z + sp.rz * r.lat;
          const camYaw = sp.yaw + r.headingOffset * (r.camMode === 2 ? 1.0 : 0.72);
          const cfx = Math.sin(camYaw);
          const cfz = Math.cos(camYaw);

          const backDist = r.camMode === 2 ? -0.4 : r.camMode === 1 ? 14.5 : 10.2;
          const camH = r.camMode === 2 ? 1.55 : r.camMode === 1 ? 5.2 : 3.9;
          const wantEye = [cx - cfx * backDist, cy + camH, cz - cfz * backDist];
          const wantTgt = [cx + cfx * 28, cy + 1.5 + sp.fy * 12, cz + cfz * 28];
          const k = Math.min(1, dt * 11);
          for (let i = 0; i < 3; i++) {
            r.camEye[i] += (wantEye[i] - r.camEye[i]) * k;
            r.camTgt[i] += (wantTgt[i] - r.camTgt[i]) * k;
          }
        });
      }

      // Render WebGL 3D (Supports Stacked 1P/2P Splitscreen!)
      const W = hudCanvas.width;
      const H = hudCanvas.height;
      const splitNow = isXboxSplitscreenActive({ coopHint: coop }) && racers.length >= 2 && racers[1].isHuman;

      if (splitNow) {
        [0, 1].forEach((pIdx) => {
          const vp = applyWebGlSplitViewport(glEngine.gl, glCanvas, pIdx, 'stacked');
          const r = racers[pIdx];
          const fov = clamp(56 + (r.speed / 130) * 18, 56, 76);
          glEngine.beginFrame(r.camEye, r.camTgt, { fovDeg: fov, splitViewport: vp });
          drawTrackmaniaWorld(tSec);
        });
        resetWebGlFullViewport(glEngine.gl, glCanvas);
        glEngine.endFrame();
      } else {
        const r = racers[0];
        const fov = clamp(56 + (r.speed / 130) * 18, 56, 76);
        glEngine.beginFrame(r.camEye, r.camTgt, { fovDeg: fov });
        drawTrackmaniaWorld(tSec);
        glEngine.endFrame();
      }

      // Trackmania Crisp Minimal Telemetry HUD!
      hudCtx.clearRect(0, 0, W, H);
      if (splitNow) {
        drawSplitscreenDividerOverlay(hudCtx, W, H, { mode: 'stacked', p1Label: p1Name, p2Label: p2Name });
      }

      const p1 = racers[0];
      const kmh = Math.round(p1.speed * 3.6);
      const lapCur = Math.min(trackDef.laps, Math.floor(p1.s / track.totalLen) + 1);
      const gear = clamp(Math.floor(kmh / 72) + 1, 1, 6);

      // Top-Center Live Stopwatch + Lap + Checkpoint Progress
      hudCtx.fillStyle = 'rgba(6, 12, 26, 0.84)';
      hudCtx.beginPath();
      hudCtx.roundRect(W * 0.5 - 120, 10, 240, 46, 10);
      hudCtx.fill();
      hudCtx.strokeStyle = 'rgba(74,222,128,0.65)';
      hudCtx.lineWidth = 2;
      hudCtx.stroke();
      hudCtx.textAlign = 'center';
      hudCtx.fillStyle = '#fef08a';
      hudCtx.font = '900 24px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(fmtTmTime(race.elapsed), W * 0.5, 34);
      hudCtx.fillStyle = '#94a3b8';
      hudCtx.font = '800 10px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`LAP ${lapCur}/${trackDef.laps}  ·  CP ${p1.cpIndex}/${cpArcs.length * trackDef.laps}`, W * 0.5, 49);

      // Bottom-Right Trackmania Speedometer & Gear Gauge
      if (!isTouchDev) {
        const bx = W - 188, by = H - 84;
        hudCtx.fillStyle = 'rgba(6, 12, 26, 0.84)';
        hudCtx.beginPath();
        hudCtx.roundRect(bx, by, 174, 70, 10);
        hudCtx.fill();
        hudCtx.strokeStyle = p1.reactorTimer > 0 ? '#38bdf8' : p1.turboTimer > 0 ? '#facc15' : 'rgba(74,222,128,0.5)';
        hudCtx.lineWidth = 2;
        hudCtx.stroke();

        hudCtx.textAlign = 'left';
        hudCtx.fillStyle = p1.reactorTimer > 0 ? '#38bdf8' : p1.turboTimer > 0 ? '#facc15' : '#ffffff';
        hudCtx.font = '900 34px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`${kmh}`, bx + 14, by + 39);
        hudCtx.fillStyle = '#94a3b8';
        hudCtx.font = '800 11px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText('KM/H', bx + 98, by + 36);
        hudCtx.fillStyle = '#4ade80';
        hudCtx.font = '900 20px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`G${gear}`, bx + 136, by + 36);
        hudCtx.fillStyle = p1.drifting ? '#facc15' : p1.airY > 0.2 ? '#c084fc' : '#cbd5e1';
        hudCtx.font = '800 10px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(p1.airY > 0.2 ? '🛫 AIRBORNE · [S] AIR-BRAKE' : p1.drifting ? '💨 NEO-DRIFTING!' : '[Backspace] CP · [R] Restart', bx + 12, by + 59);
      }

      // Top-Right Minimap
      const mx = W - 140, my = 12, mw = 126, mh = 100;
      hudCtx.fillStyle = 'rgba(6, 12, 26, 0.78)';
      hudCtx.beginPath();
      hudCtx.roundRect(mx, my, mw, mh, 8);
      hudCtx.fill();
      hudCtx.strokeStyle = 'rgba(255,255,255,0.45)';
      hudCtx.lineWidth = 2.6;
      hudCtx.beginPath();
      track.minimap.forEach((pt, i) => {
        const px = mx + 12 + pt.nx * (mw - 24);
        const py = my + 12 + pt.nz * (mh - 24);
        if (i === 0) hudCtx.moveTo(px, py);
        else hudCtx.lineTo(px, py);
      });
      hudCtx.closePath();
      hudCtx.stroke();
      racers.forEach((r) => {
        const sp = track.sampleAtS(r.s);
        const mp = track.minimap[sp.idx % track.minimap.length];
        hudCtx.fillStyle = r.isHuman ? '#facc15' : r.team === 'blue' ? '#38bdf8' : '#ef4444';
        hudCtx.beginPath();
        hudCtx.arc(mx + 12 + mp.nx * (mw - 24), my + 12 + mp.nz * (mh - 24), r.isHuman ? 4.8 : 3.4, 0, Math.PI * 2);
        hudCtx.fill();
      });

      // Live Trackmania Checkpoint Split-Delta Banner (Blue = Ahead, Crimson = Behind!)
      if (race.splitBanner) {
        const ahead = race.splitBanner.delta <= 0;
        const txt = `${ahead ? '' : '+'}${race.splitBanner.delta.toFixed(2)}s`;
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = ahead ? 'rgba(14, 116, 144, 0.90)' : 'rgba(159, 18, 57, 0.90)';
        hudCtx.beginPath();
        hudCtx.roundRect(W * 0.5 - 110, 66, 220, 40, 10);
        hudCtx.fill();
        hudCtx.fillStyle = '#ffffff';
        hudCtx.font = '900 22px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`${race.splitBanner.cp}  ${txt}`, W * 0.5, 93);
      }

      if (race.turboBanner) {
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = race.turboBanner.color;
        hudCtx.font = '900 18px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(race.turboBanner.text, W * 0.5, H * 0.28);
      }

      if (race.phase === 'countdown') {
        const n = Math.max(1, Math.ceil(race.countdownT * 2));
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = '#fef08a';
        hudCtx.font = '900 62px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(n >= 3 ? '3' : n === 2 ? '2' : '1', W * 0.5, H * 0.42);
      }
      hudCtx.textAlign = 'left';
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (destroyed) return;
      const dt = safeFrameDt ? safeFrameDt(now - lastTs) : Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      updateAndRender(dt, now * 0.001);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  if (opts.requeue) {
    startTrackRun({ fromRematch: true, rotateNextTrack: true, alreadyRolledAlly: true });
  } else {
    renderLobby();
  }
}

function buildTmScenery(track, trackDef) {
  const props = [];
  const step = 11;
  for (let i = 0; i < track.pts.length; i += step) {
    const p = track.pts[i];
    const side = (i / step) % 2 === 0 ? 1 : -1;
    const dist = track.roadHalfWidth + 14 + ((i * 7) % 14);
    const sx = p.x + p.rx * side * dist;
    const sz = p.z + p.rz * side * dist;
    const sy = p.y;

    if (trackDef.scenery === 'neon') {
      const h = 20 + ((i * 13) % 36);
      props.push({ mesh: 'box', x: sx, y: sy + h * 0.5 - 4, z: sz, yaw: p.yaw, sx: 10, sy: h, sz: 10, mat: { color: [0.10, 0.14, 0.28, 1], roughness: 0.35, metalness: 0.6 } });
      props.push({ mesh: 'box', x: sx, y: sy + h - 4.2, z: sz, yaw: p.yaw, sx: 10.6, sy: 0.9, sz: 10.6, mat: { color: i % 22 === 0 ? [0.20, 0.90, 1.0, 1] : [0.96, 0.26, 0.64, 1], emissive: 1.7 } });
    } else if (trackDef.scenery === 'canyon') {
      const h = 18 + ((i * 11) % 30);
      props.push({ mesh: 'cone', x: sx, y: sy + h * 0.5 - 6, z: sz, sx: 18, sy: h, sz: 18, mat: { color: [0.56, 0.28, 0.18, 1], roughness: 0.9 } });
    } else if (trackDef.scenery === 'skyway') {
      // Towering floating Trackmania skyway support pylons & banners!
      props.push({ mesh: 'box', x: sx, y: sy - 2, z: sz, yaw: p.yaw, sx: 2.2, sy: 24, sz: 2.2, mat: { color: [0.76, 0.82, 0.92, 1], metalness: 0.65 } });
      props.push({ mesh: 'box', x: sx, y: sy + 10, z: sz, yaw: p.yaw, sx: 6.5, sy: 2.4, sz: 0.8, mat: { color: [0.98, 0.68, 0.14, 1], emissive: 1.2 } });
    } else {
      // Classic Trackmania Nations Stadium Pylons & Floodlight Towers!
      props.push({ mesh: 'box', x: sx, y: sy + 6, z: sz, yaw: p.yaw, sx: 3.4, sy: 14, sz: 8.0, mat: { color: [0.84, 0.88, 0.94, 1], roughness: 0.5 } });
      props.push({ mesh: 'box', x: sx, y: sy + 13.5, z: sz, yaw: p.yaw, sx: 3.8, sy: 0.9, sz: 8.2, mat: { color: [0.22, 0.88, 0.45, 1], emissive: 1.3 } });
    }
  }
  return props;
}
