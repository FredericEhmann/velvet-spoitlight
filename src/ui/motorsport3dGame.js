// Velvet & Spotlight — 🏎️🏁 3D REALISTIC MOTORSPORT ENGINE:
//   1. 🏎️🌟 VELVET GRAN TURISMO 3D — 3-Race GT3 Team Championship (12 Live 3D Supercars · 6 Two-Car Teams!)
//   2. 🏎️💨 VELVET FORMULA 1 3D    — 3-Race F1 Constructors World Grand Prix (12 Live 3D F1 Cars · Halo · Animated DRS · ERS · Pirelli Tires & Pit Stops!)
// Powered by our zero-dependency WebGL 3D PBR GPU Engine (`velvetWebGl3d.js`) with closed 3D spline elevation circuits,
// metallic clearcoat car paint, dynamic engine synthesis (GT V8 vs F1 V6-Hybrid), Team Orders & voiced Team Radio!

import { CHARACTERS } from '../data/characters.js';
import { filterCharactersBySpokenLanguages } from '../engine/languagePreferences.js';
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
import { createAllyHypeSession, renderAiFlirtBannerCardHtml } from '../engine/allyHypeAnnouncer.js';
import { getActiveAiCompanion, getActivePartyContext, isRandomAiAllyMode, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import { burstGoldConfetti, screenAuraFlash } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  VelvetWebGL3D,
  buildSplineTrackData,
  createTrackAsphaltCanvasTexture,
  drawFormula1Car3D,
  drawGtSupercar3D,
  hexToRgb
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

const FIA_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1, 0, 0];

// =========================================================================
// 1. CONSTRUCTOR TEAMS & 3-RACE GRAND PRIX CIRCUITS (GRAN TURISMO vs F1!)
// =========================================================================
const GT_CONSTRUCTORS = [
  { id: 'gt_gtr',   name: 'Velvet Nismo GT-R',   short: 'NISMO',  body: '#e11d48', accent: '#facc15', badge: '🇯🇵' },
  { id: 'gt_488',   name: 'Scuderia Rosso 488',  short: 'ROSSO',  body: '#dc2626', accent: '#fef08a', badge: '🇮🇹' },
  { id: 'gt_911',   name: 'Stuttgart 911 RSR',   short: '911RSR', body: '#f8fafc', accent: '#2563eb', badge: '🇩🇪' },
  { id: 'gt_aston', name: 'Silverstone Vantage', short: 'ASTON',  body: '#059669', accent: '#bef264', badge: '🇬🇧' },
  { id: 'gt_m4',    name: 'Bavaria M4 GT3',      short: 'BAVAR',  body: '#1d4ed8', accent: '#38bdf8', badge: '🇩🇪' },
  { id: 'gt_nsx',   name: 'Kyoto Apex NSX',      short: 'KYOTO',  body: '#f97316', accent: '#18181b', badge: '🇯🇵' }
];

const F1_CONSTRUCTORS = [
  { id: 'f1_ferrari',  name: 'Scuderia Velour Rosso', short: 'FER', body: '#dc2626', accent: '#facc15', badge: '🇮🇹' },
  { id: 'f1_redbull',  name: 'Velvet Bull Racing',    short: 'VBR', body: '#1e295b', accent: '#ef4444', badge: '🇦🇹' },
  { id: 'f1_merc',     name: 'Silver Arrows GP',      short: 'MER', body: '#94a3b8', accent: '#14b8a6', badge: '🇩🇪' },
  { id: 'f1_mclaren',  name: 'Papaya Apex F1',        short: 'MCL', body: '#f97316', accent: '#38bdf8', badge: '🇬🇧' },
  { id: 'f1_aston',    name: 'Emerald Aston F1',      short: 'AMR', body: '#047857', accent: '#a3e635', badge: '🇬🇧' },
  { id: 'f1_sakura',   name: 'Sakura Alpha GP',       short: 'SAK', body: '#ec4899', accent: '#f8fafc', badge: '🇯🇵' }
];

const TIRE_COMPOUNDS = [
  { id: 'soft',   name: 'Soft 🔴',   grip: 1.07, speed: 1.03, wearRate: 1.55, rgb: [0.95, 0.16, 0.18, 1] },
  { id: 'medium', name: 'Medium 🟡', grip: 1.00, speed: 1.00, wearRate: 1.00, rgb: [0.98, 0.82, 0.14, 1] },
  { id: 'hard',   name: 'Hard ⚪',   grip: 0.95, speed: 0.98, wearRate: 0.62, rgb: [0.94, 0.96, 0.98, 1] }
];

// Closed 3D Catmull-Rom Spline Control Points: [x, y (elevation!), z, bankRad]
const GT_CIRCUITS = [
  {
    id: 'fuji_sunset',
    raceNum: 1,
    name: 'Mount Fuji Sunset Circuit',
    country: '🇯🇵 Japan',
    laps: 2,
    roadHalfWidth: 10.2,
    kerbA: '#dc2626',
    kerbB: '#f8fafc',
    groundRgb: [0.16, 0.30, 0.14, 1],
    wallRgb: [0.76, 0.78, 0.84, 1],
    scenery: 'fuji',
    env: { sunDir: [0.72, 0.36, -0.58], sunColor: [1.22, 0.82, 0.56], skyColor: [0.78, 0.48, 0.52], groundColor: [0.22, 0.20, 0.16], fogColor: [0.36, 0.22, 0.28], fogStart: 120, fogEnd: 460 },
    pts: [
      [0, 0, 0, 0], [0, 0, 120, 0], [38, 3, 215, 0.05], [135, 7, 240, 0.08],
      [215, 5, 175, 0.06], [195, 2, 75, -0.05], [260, 0, -25, 0.06],
      [210, 4, -135, 0.07], [95, 2, -165, 0.04], [15, 0, -105, 0.02]
    ]
  },
  {
    id: 'nurburg_alpine',
    raceNum: 2,
    name: 'Nurburg Alpine Forest Ring',
    country: '🇩🇪 Germany',
    laps: 2,
    roadHalfWidth: 9.8,
    kerbA: '#eab308',
    kerbB: '#1e293b',
    groundRgb: [0.12, 0.28, 0.12, 1],
    wallRgb: [0.68, 0.72, 0.76, 1],
    scenery: 'alpine',
    env: { sunDir: [0.46, 0.82, 0.34], sunColor: [1.10, 1.06, 0.96], skyColor: [0.44, 0.70, 0.96], groundColor: [0.16, 0.28, 0.15], fogColor: [0.42, 0.60, 0.78], fogStart: 125, fogEnd: 480 },
    pts: [
      [0, 0, 0, 0], [0, 4, 130, 0], [65, 12, 225, 0.08], [165, 16, 200, 0.10],
      [235, 8, 110, 0.06], [175, 4, 15, -0.08], [240, 2, -95, 0.08],
      [155, -2, -185, 0.07], [48, 0, -160, 0.04], [-18, 0, -90, 0.02]
    ]
  },
  {
    id: 'tokyo_midnight',
    raceNum: 3,
    name: 'Tokyo Bay Midnight Expressway',
    country: '🇯🇵 Japan · Night',
    laps: 2,
    roadHalfWidth: 10.6,
    kerbA: '#38bdf8',
    kerbB: '#f43f5e',
    groundRgb: [0.04, 0.08, 0.14, 1],
    wallRgb: [0.24, 0.30, 0.44, 1],
    scenery: 'tokyo',
    env: { sunDir: [0.25, 0.88, 0.40], sunColor: [0.92, 0.90, 1.15], skyColor: [0.12, 0.16, 0.34], groundColor: [0.06, 0.08, 0.16], fogColor: [0.05, 0.07, 0.16], fogStart: 110, fogEnd: 430 },
    pts: [
      [0, 0, 0, 0], [0, 2, 145, 0], [52, 6, 245, 0.07], [158, 6, 255, 0.06],
      [245, 3, 165, 0.06], [245, 0, 20, 0], [185, 2, -110, 0.06],
      [92, 4, -175, 0.05], [10, 1, -115, 0.03]
    ]
  }
];

const F1_CIRCUITS = [
  {
    id: 'monaco_riviera',
    raceNum: 1,
    name: 'Circuit de Monte Velvet',
    country: '🇲🇨 Monaco',
    laps: 2,
    roadHalfWidth: 9.2,
    kerbA: '#dc2626',
    kerbB: '#ffffff',
    groundRgb: [0.08, 0.36, 0.56, 1], // Turquoise Mediterranean Riviera Harbor!
    wallRgb: [0.85, 0.87, 0.90, 1],
    scenery: 'monaco',
    drsZones: [[0.04, 0.22], [0.54, 0.72]],
    env: { sunDir: [0.55, 0.78, -0.28], sunColor: [1.14, 1.06, 0.92], skyColor: [0.42, 0.74, 0.98], groundColor: [0.14, 0.32, 0.44], fogColor: [0.48, 0.72, 0.90], fogStart: 120, fogEnd: 470 },
    pts: [
      [0, 0, 0, 0], [0, 3, 115, 0], [42, 8, 195, 0.05], [135, 10, 215, 0.07],
      [205, 5, 145, 0.06], [155, 1, 65, -0.07], [218, 0, -45, 0.07],
      [155, 0, -148, 0.06], [52, 0, -152, 0.05], [-8, 0, -82, 0.02]
    ]
  },
  {
    id: 'monza_speed',
    raceNum: 2,
    name: 'Autodromo di Monza Velour',
    country: '🇮🇹 Italy',
    laps: 2,
    roadHalfWidth: 10.6,
    kerbA: '#16a34a',
    kerbB: '#ef4444',
    groundRgb: [0.16, 0.32, 0.14, 1],
    wallRgb: [0.82, 0.84, 0.88, 1],
    scenery: 'monza',
    drsZones: [[0.03, 0.26], [0.48, 0.70]],
    env: { sunDir: [0.62, 0.70, 0.35], sunColor: [1.18, 1.05, 0.86], skyColor: [0.48, 0.72, 0.96], groundColor: [0.18, 0.28, 0.14], fogColor: [0.52, 0.68, 0.86], fogStart: 140, fogEnd: 520 },
    pts: [
      [0, 0, 0, 0], [0, 0, 175, 0], [32, 1, 275, 0.06], [135, 2, 295, 0.07],
      [235, 2, 230, 0.05], [250, 0, 75, 0], [235, 0, -95, 0.04],
      [165, 1, -185, 0.09], [45, 0, -175, 0.06], [0, 0, -95, 0]
    ]
  },
  {
    id: 'yas_twilight',
    raceNum: 3,
    name: 'Yas Velvet Twilight Finale',
    country: '🇦🇪 Twilight Night',
    laps: 2,
    roadHalfWidth: 10.4,
    kerbA: '#38bdf8',
    kerbB: '#f8fafc',
    groundRgb: [0.14, 0.12, 0.18, 1],
    wallRgb: [0.22, 0.56, 0.86, 1],
    scenery: 'yas',
    drsZones: [[0.05, 0.24], [0.52, 0.74]],
    env: { sunDir: [-0.45, 0.65, 0.60], sunColor: [1.12, 0.92, 1.05], skyColor: [0.22, 0.16, 0.44], groundColor: [0.12, 0.10, 0.20], fogColor: [0.12, 0.09, 0.24], fogStart: 115, fogEnd: 460 },
    pts: [
      [0, 0, 0, 0], [0, 1, 140, 0], [45, 3, 240, 0.06], [150, 2, 250, 0.07],
      [225, 0, 165, 0.05], [180, 1, 55, -0.06], [248, 2, -55, 0.07],
      [165, 1, -172, 0.07], [55, 0, -162, 0.05], [-10, 0, -88, 0.02]
    ]
  }
];

// =========================================================================
// 2. CONTINUOUS SYNTHESIZED ENGINE AUDIO (GT V8 GROWL vs F1 V6 SCREAM!)
// =========================================================================
class MotorsportEngineAudio {
  constructor(isF1 = false) {
    this.isF1 = isF1;
    this.running = false;
    this.osc1 = null;
    this.osc2 = null;
    this.gain = null;
    this.filter = null;
  }

  start() {
    if (this.running || audio?.muted) return;
    try {
      const ctx = audio?.ctx;
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      this.osc1 = ctx.createOscillator();
      this.osc2 = ctx.createOscillator();
      this.filter = ctx.createBiquadFilter();
      this.gain = ctx.createGain();

      this.osc1.type = this.isF1 ? 'sawtooth' : 'sawtooth';
      this.osc2.type = this.isF1 ? 'triangle' : 'square';
      this.filter.type = 'lowpass';
      this.filter.frequency.value = this.isF1 ? 1400 : 560;
      this.gain.gain.value = 0.001;

      this.osc1.connect(this.filter);
      this.osc2.connect(this.filter);
      this.filter.connect(this.gain);
      this.gain.connect(ctx.destination);
      this.osc1.start();
      this.osc2.start();
      this.running = true;
    } catch {}
  }

  update(rpmNorm = 0.2, throttle = 0, boost = false) {
    if (!this.running || !this.osc1 || !this.gain) return;
    if (audio?.muted) {
      this.gain.gain.value = 0.0001;
      return;
    }
    try {
      const ctx = audio?.ctx;
      const now = ctx.currentTime;
      const baseHz = this.isF1 ? (115 + rpmNorm * 340 + (boost ? 48 : 0)) : (54 + rpmNorm * 165 + (boost ? 22 : 0));
      this.osc1.frequency.setTargetAtTime(baseHz, now, 0.04);
      this.osc2.frequency.setTargetAtTime(baseHz * (this.isF1 ? 1.50 : 0.50), now, 0.04);
      this.filter.frequency.setTargetAtTime(this.isF1 ? (950 + rpmNorm * 2400) : (320 + rpmNorm * 920), now, 0.05);
      const vol = 0.022 + throttle * 0.032 + (boost ? 0.016 : 0);
      this.gain.gain.setTargetAtTime(vol, now, 0.05);
    } catch {}
  }

  stop() {
    this.running = false;
    try { this.osc1?.stop(); } catch {}
    try { this.osc2?.stop(); } catch {}
    try { this.gain?.disconnect(); } catch {}
    this.osc1 = this.osc2 = this.gain = this.filter = null;
  }
}

function playStartLightBeep(go = false) {
  try {
    const ctx = audio?.ctx;
    if (!ctx || audio?.muted) return;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = go ? 880 : 440;
    g.gain.setValueAtTime(0.14, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (go ? 0.42 : 0.18));
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + (go ? 0.44 : 0.20));
  } catch {}
}

// =========================================================================
// 3. SHARED MOTORSPORT 3D GRAND PRIX MOUNT ENGINE (GRAN TURISMO & F1!)
// =========================================================================
let activeMotoCleanup = null;
export function cleanupMotorsport3d() {
  gamepad.setMinigameHandler(null);
  if (typeof activeMotoCleanup === 'function') {
    try { activeMotoCleanup(); } catch {}
    activeMotoCleanup = null;
  }
}

function mountMotorsport3dSeries(container, opts = {}, series = 'gt') {
  cleanupMotorsport3d();
  const isF1 = series === 'f1';
  const gameId = isF1 ? 'arcade_f1_3d' : 'arcade_gt_3d';
  applyGameOrientation(gameId);

  const {
    charDef,
    p1Name = 'Freder',
    arenaMatch = null,
    skillCalibration = null,
    onComplete = null
  } = opts;

  const baseMmr = Number(arenaMatch?.mmr || skillCalibration?.mmr || 1000);
  let activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId });
  let evilDuo = Array.isArray(arenaMatch?.rivals) && arenaMatch.rivals.length >= 2
    ? arenaMatch.rivals
    : getEvilRivalDuo(gameId, activeAlly?.id || charDef?.id || 'graxdre');
  let mmrMatchup = opts.mmrMatchup || rollDynamicOpponentMmr({ teamMmr: baseMmr, gameId });
  let enemyMmr = Number(mmrMatchup?.enemyMmr || baseMmr);
  let aiProf = getArenaAiProfile(enemyMmr);
  setActiveMatchMmrBanner(mmrMatchup);

  const devProf = getDeviceProfile();
  const isPhone = devProf.id === 'phone' || devProf.id === 'tablet' || document.body.classList.contains('device-phone');

  const constructors = isF1 ? F1_CONSTRUCTORS : GT_CONSTRUCTORS;
  const baseCircuits = isF1 ? F1_CIRCUITS : GT_CIRCUITS;
  const MOTO_PREFS_KEY = `velvet_moto_prefs_${series}_v1`;
  let savedMotoPrefs = {};
  try { savedMotoPrefs = JSON.parse(localStorage.getItem(MOTO_PREFS_KEY) || '{}') || {}; } catch {}
  let trackOffset = Math.max(0, Number(savedMotoPrefs.trackOffset) || 0) % baseCircuits.length;
  let circuits = baseCircuits.map((_, idx) => baseCircuits[(idx + trackOffset) % baseCircuits.length]);
  const titleStr = isF1 ? 'Velvet Formula 1 3D · Team World Grand Prix' : 'Velvet Gran Turismo 3D · GT3 Team Championship';
  const badgeIcon = isF1 ? '🏎️💨' : '🏎️🌟';

  // Championship State across all 3 Grand Prix Races (supports 'random' team/setup so Requeue rolls fresh each time!)
  let teamPref = savedMotoPrefs.teamIdx === 'random' ? 'random' : clamp(Number(savedMotoPrefs.teamIdx) || 0, 0, constructors.length - 1);
  let selectedTeamIdx = teamPref === 'random' ? Math.floor(Math.random() * constructors.length) : teamPref;
  let tirePref = savedMotoPrefs.tireId === 'random' || TIRE_COMPOUNDS.some((t) => t.id === savedMotoPrefs.tireId) ? savedMotoPrefs.tireId : 'soft';
  let selectedTireId = tirePref === 'random' ? TIRE_COMPOUNDS[Math.floor(Math.random() * TIRE_COMPOUNDS.length)].id : tirePref;
  let setupPref = ['random', 'balanced', 'downforce', 'topspeed'].includes(savedMotoPrefs.setupId) ? savedMotoPrefs.setupId : 'balanced';
  let selectedSetupId = setupPref === 'random' ? ['balanced', 'downforce', 'topspeed'][Math.floor(Math.random() * 3)] : setupPref;
  const resolveMotoRandomPicks = () => {
    if (teamPref === 'random') {
      const alt = constructors.map((_, i) => i).filter((i) => i !== selectedTeamIdx);
      selectedTeamIdx = (alt.length ? alt : [0])[Math.floor(Math.random() * (alt.length || 1))];
    } else {
      selectedTeamIdx = teamPref;
    }
    if (tirePref === 'random') {
      selectedTireId = TIRE_COMPOUNDS[Math.floor(Math.random() * TIRE_COMPOUNDS.length)].id;
    } else {
      selectedTireId = tirePref;
    }
    if (setupPref === 'random') {
      const sOpts = ['balanced', 'downforce', 'topspeed'];
      selectedSetupId = sOpts[Math.floor(Math.random() * sOpts.length)];
    } else {
      selectedSetupId = setupPref;
    }
  };
  const saveMotoPrefs = () => {
    try {
      localStorage.setItem(MOTO_PREFS_KEY, JSON.stringify({
        teamIdx: teamPref,
        tireId: tirePref,
        setupId: setupPref,
        trackOffset
      }));
    } catch {}
  };
  let destroyed = false;
  let rafId = null;
  let unbindToolbar = null;
  let glEngine = null;
  let engineSfx = null;
  let hype = null;
  let keyCleanup = null;
  let paused = false;

  // Persistent 3-Race Grand Prix Standings
  let gp = null;

  activeMotoCleanup = () => {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (engineSfx) { try { engineSfx.stop(); } catch {} engineSfx = null; }
    if (typeof unbindToolbar === 'function') { try { unbindToolbar(); } catch {} }
    if (typeof keyCleanup === 'function') { try { keyCleanup(); } catch {} }
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
    clearActiveMatchMmrBanner();
    releaseGameOrientation();
  };

  function buildGrandPrixRoster() {
    const used = new Set(['freder', activeAlly?.id]);
    const rivalChars = [
      ...(evilDuo || []),
      ...filterCharactersBySpokenLanguages(CHARACTERS).filter((c) => c && !used.has(c.id)).sort(() => Math.random() - 0.5)
    ].filter(Boolean);

    const teams = constructors.map((con, tIdx) => ({
      ...con,
      tIdx,
      isPlayerTeam: tIdx === selectedTeamIdx,
      points: 0,
      raceWins: 0,
      drivers: []
    }));

    let rCursor = 0;
    const drivers = [];
    teams.forEach((team) => {
      if (team.isPlayerTeam) {
        const d1 = {
          id: 'player_1',
          name: p1Name,
          short: String(p1Name).slice(0, 3).toUpperCase(),
          flag: '⭐',
          isHuman: true,
          isTeammate: false,
          teamIdx: team.tIdx,
          team,
          carNum: 1,
          points: 0,
          helmetRgb: [0.98, 0.85, 0.20, 1],
          skill: 1.0
        };
        const d2 = {
          id: activeAlly?.id || 'teammate_2',
          name: (activeAlly?.name || 'Ally').split(' ')[0],
          fullName: activeAlly?.name || 'Teammate',
          short: String(activeAlly?.name || 'ALY').slice(0, 3).toUpperCase(),
          flag: activeAlly?.flag || '💙',
          isHuman: false,
          isTeammate: true,
          teamIdx: team.tIdx,
          team,
          carNum: 2,
          points: 0,
          helmetRgb: [0.22, 0.78, 0.98, 1],
          skill: clamp(0.95 + aiProf.skill * 0.08, 0.92, 1.05)
        };
        team.drivers.push(d1, d2);
        drivers.push(d1, d2);
      } else {
        for (let di = 0; di < 2; di++) {
          const ch = rivalChars[rCursor++] || CHARACTERS[(rCursor + 3) % CHARACTERS.length];
          const nm = (ch?.name || `Rival ${rCursor}`).split(' ')[0];
          const d = {
            id: ch?.id || `rival_${team.tIdx}_${di}`,
            name: nm,
            fullName: ch?.name || nm,
            short: nm.slice(0, 3).toUpperCase(),
            flag: ch?.flag || team.badge,
            isHuman: false,
            isTeammate: false,
            teamIdx: team.tIdx,
            team,
            carNum: team.tIdx * 10 + di + 3,
            points: 0,
            helmetRgb: hexToRgb(di === 0 ? team.accent : '#f8fafc'),
            skill: clamp(0.86 + aiProf.skill * 0.14 + (Math.random() * 0.09 - 0.03), 0.84, 1.04)
          };
          team.drivers.push(d);
          drivers.push(d);
        }
      }
    });

    return {
      raceIdx: 0, // 0, 1, 2 (3-Race Team Grand Prix!)
      teams,
      drivers,
      raceHistory: [],
      finishedChampionship: false
    };
  }

  // =========================================================================
  // PRE-CHAMPIONSHIP TEAM GARAGE & 3-RACE GRAND PRIX LOBBY
  // =========================================================================
  function renderGarageLobby() {
    const chosenTeam = constructors[selectedTeamIdx] || constructors[0];
    container.innerHTML = `
      <div class="modal-card mg-cute-stage stack" style="max-width:1080px;gap:10px;padding:14px 16px;background:linear-gradient(155deg,rgba(14,16,30,0.98),rgba(8,10,20,0.99));border-color:${isF1 ? 'rgba(239,68,68,0.65)' : 'rgba(250,204,21,0.6)'};">
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-gold">${badgeIcon} 3D REALISTIC WEBGL · 12 CARS · 6 TEAMS</span>
              <span class="tag tag-emerald">🏆 3-RACE TEAM GRAND PRIX</span>
              <span class="tag tag-violet">🏅 ${baseMmr} MMR vs ${enemyMmr} MMR</span>
            </div>
            <h2 style="margin:4px 0 2px;font-size:1.25rem;color:#fff7fb;">${esc(titleStr)}</h2>
            <p class="muted" style="margin:0;font-size:0.75rem;">
              ${isF1
                ? 'Race all 3 World Grand Prix rounds with your Teammate! Animated DRS Rear Wing, ERS Hybrid Boost, Pirelli Tire Strategy, 2.2s Pit Stops & Constructors Championship!'
                : 'Conquer all 3 GT3 Team Championship circuits with your Teammate! Realistic GT3 supercars, trail-brake corners, slipstream drafting, nitro surge & Team Points!'}
            </p>
          </div>
          <div class="row" style="gap:6px;align-items:center;">
            ${renderAiCompanionInlinePillHtml({ compact: true, label: 'Teammate' })}
            <button type="button" class="btn btn-ghost btn-xs" data-close-modal>✕ Exit</button>
          </div>
        </div>

        <!-- 3-Race Grand Prix Calendar Strip -->
        <div class="grid-3" style="gap:8px;">
          ${circuits.map((cir, idx) => `
            <div class="mini-card stack" style="gap:3px;padding:8px 10px;border-color:rgba(250,204,21,0.32);background:rgba(20,24,42,0.75);">
              <div class="between"><span class="tag tag-gold" style="font-size:0.62rem;">RACE ${idx + 1} / 3</span><span style="font-size:0.72rem;color:#93c5fd;">${esc(cir.country)}</span></div>
              <strong style="font-size:0.84rem;color:#fff7fb;">🏁 ${esc(cir.name)}</strong>
              <span class="dim" style="font-size:0.68rem;">${cir.laps} Laps · 12 Cars · FIA Team Points (25-18-15…)</span>
            </div>
          `).join('')}
        </div>

        <!-- Choose Your 2-Car Constructor Team -->
        <div class="mini-card stack" style="gap:8px;padding:10px 12px;">
          <div class="between" style="flex-wrap:wrap;gap:6px;">
            <strong style="font-size:0.84rem;color:#fde68a;">🏁 Choose Your 2-Car Constructor Team (You + ${esc((activeAlly?.name || 'Teammate').split(' ')[0])})</strong>
            <span class="tag" style="font-size:0.68rem;">Team Points = Your Points + Teammate Points across all 3 Races!</span>
          </div>
          <div class="grid-3" style="gap:7px;">
            <button type="button" class="mini-card between" data-moto-team="random" style="padding:8px 10px;cursor:pointer;border-color:${teamPref === 'random' ? '#facc15' : 'rgba(250,204,21,0.42)'};background:${teamPref === 'random' ? 'rgba(250,204,21,0.2)' : 'linear-gradient(135deg, rgba(88,28,135,0.45), rgba(30,58,138,0.4))'};">
              <div class="row" style="gap:8px;align-items:center;">
                <span style="display:grid;place-items:center;width:24px;height:28px;border-radius:6px;background:radial-gradient(circle,#facc15,#581c87);font-size:1rem;">🎲</span>
                <div style="text-align:left;">
                  <div style="font-weight:800;font-size:0.8rem;color:#fef08a;">🎲 Random Team</div>
                  <div class="dim" style="font-size:0.65rem;">New team every GP &amp; Requeue!</div>
                </div>
              </div>
              ${teamPref === 'random' ? '<span class="tag tag-gold" style="font-size:0.6rem;">PICKED</span>' : ''}
            </button>
            ${constructors.map((con, idx) => `
              <button type="button" class="mini-card between" data-moto-team="${idx}" style="padding:8px 10px;cursor:pointer;border-color:${teamPref === idx ? '#facc15' : 'rgba(255,255,255,0.14)'};background:${teamPref === idx ? 'rgba(250,204,21,0.16)' : 'rgba(15,23,42,0.72)'};">
                <div class="row" style="gap:8px;align-items:center;">
                  <span style="display:inline-block;width:16px;height:28px;border-radius:4px;background:linear-gradient(180deg,${con.body} 65%,${con.accent} 65%);border:1px solid rgba(255,255,255,0.4);"></span>
                  <div style="text-align:left;">
                    <div style="font-weight:800;font-size:0.8rem;color:#fff7fb;">${con.badge} ${esc(con.name)}</div>
                    <div class="dim" style="font-size:0.66rem;">[${con.short}] · 2-Car Factory Squad</div>
                  </div>
                </div>
                ${teamPref === idx ? '<span class="tag tag-gold" style="font-size:0.6rem;">PICKED</span>' : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- F1 Tire Compound OR GT3 Chassis Setup -->
        <div class="mini-card between" style="padding:8px 12px;gap:8px;flex-wrap:wrap;">
          ${isF1 ? `
            <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
              <strong style="font-size:0.78rem;color:#93c5fd;">🛞 Starting Pirelli Compound:</strong>
              <button type="button" class="btn ${tirePref === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-moto-tire="random">🎲 Random</button>
              ${TIRE_COMPOUNDS.map((tc) => `
                <button type="button" class="btn ${tirePref === tc.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-moto-tire="${tc.id}">${tc.name}</button>
              `).join('')}
            </div>
          ` : `
            <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
              <strong style="font-size:0.78rem;color:#93c5fd;">🔧 GT3 Aero &amp; Gear Trim:</strong>
              <button type="button" class="btn ${setupPref === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-moto-setup="random">🎲 Random</button>
              ${[
                { id: 'balanced', label: '⚖️ Balanced GT3' },
                { id: 'downforce', label: '🌀 High Downforce Grip' },
                { id: 'topspeed', label: '⚡ Low-Drag Top Speed' }
              ].map((st) => `
                <button type="button" class="btn ${setupPref === st.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-moto-setup="${st.id}">${st.label}</button>
              `).join('')}
            </div>
          `}
          <button type="button" class="btn btn-gold" id="moto-start-gp-btn" style="font-weight:900;padding:10px 22px;font-size:0.94rem;">🏁 START 3-RACE GRAND PRIX (${teamPref === 'random' ? '🎲 RANDOM' : esc(chosenTeam.short)}) ⟶</button>
        </div>

        ${renderAiFlirtBannerCardHtml({ mode: 'select', compact: true })}
        <div class="dim" style="font-size:0.71rem;">
          🎮 Controls: W/↑ Gas · S/↓ Brake · A/D Steer · [Space/Shift] ${isF1 ? 'ERS Hybrid Boost · [E] DRS Wing · [P] Pit Stop' : 'GT Overboost / Slipstream Surge'} · [T] Team Order · [C] 3D Camera (Chase / T-Cam / Cockpit)!
        </div>
      </div>
    `;

    container.querySelectorAll('[data-moto-team]').forEach((b) => b.addEventListener('click', () => {
      const raw = b.getAttribute('data-moto-team');
      teamPref = raw === 'random' ? 'random' : clamp(Number(raw) || 0, 0, constructors.length - 1);
      if (teamPref !== 'random') selectedTeamIdx = teamPref;
      audio.playClick();
      renderGarageLobby();
    }));
    container.querySelectorAll('[data-moto-tire]').forEach((b) => b.addEventListener('click', () => {
      const raw = b.getAttribute('data-moto-tire') || 'soft';
      tirePref = raw;
      if (raw !== 'random') selectedTireId = raw;
      audio.playClick();
      renderGarageLobby();
    }));
    container.querySelectorAll('[data-moto-setup]').forEach((b) => b.addEventListener('click', () => {
      const raw = b.getAttribute('data-moto-setup') || 'balanced';
      setupPref = raw;
      if (raw !== 'random') selectedSetupId = raw;
      audio.playClick();
      renderGarageLobby();
    }));
    container.querySelector('#moto-start-gp-btn')?.addEventListener('click', () => {
      audio.playSpark();
      resolveMotoRandomPicks();
      saveMotoPrefs();
      gp = buildGrandPrixRoster();
      startGrandPrixRace(0);
    });
  }

  function requeueGrandPrix({ alreadyRolledAlly = false } = {}) {
    audio.playSpark();
    // Re-roll any 'random' team/setup preference + rotate starting track to NEXT circuit!
    resolveMotoRandomPicks();
    trackOffset = (trackOffset + 1) % baseCircuits.length;
    circuits = baseCircuits.map((_, idx) => baseCircuits[(idx + trackOffset) % baseCircuits.length]);
    saveMotoPrefs();
    const liveParty = getActivePartyContext();
    if (!alreadyRolledAlly && !liveParty.hasHumanPartner && isRandomAiAllyMode()) {
      const rolled = rollRandomAiAllyForGame({ gameId, playerMmr: baseMmr });
      if (rolled?.companion) activeAlly = rolled.companion;
    } else {
      activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId });
    }
    evilDuo = getEvilRivalDuo(gameId, activeAlly?.id || charDef?.id || 'graxdre');
    mmrMatchup = rollDynamicOpponentMmr({ teamMmr: baseMmr, gameId });
    enemyMmr = Number(mmrMatchup?.enemyMmr || baseMmr);
    aiProf = getArenaAiProfile(enemyMmr);
    setActiveMatchMmrBanner(mmrMatchup);
    gp = buildGrandPrixRoster();
    startGrandPrixRace(0);
  }

  // =========================================================================
  // LIVE 3D RACE STAGE (RACE 1, RACE 2, OR RACE 3 OF THE GRAND PRIX!)
  // =========================================================================
  function startGrandPrixRace(raceIdx) {
    if (rafId) cancelAnimationFrame(rafId);
    if (engineSfx) { try { engineSfx.stop(); } catch {} engineSfx = null; }
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
    if (typeof keyCleanup === 'function') { try { keyCleanup(); } catch {} }
    paused = false;

    gp.raceIdx = raceIdx;
    const circuit = circuits[raceIdx] || circuits[0];
    const track = buildSplineTrackData(circuit.pts, 20, circuit.roadHalfWidth);
    const totalLaps = circuit.laps;

    // Starting grid order: Race 1 = P5/P6 for exciting overtakes; Race 2-3 = Reverse Championship order for thrilling packs!
    const orderedDrivers = [...gp.drivers].sort((a, b) => {
      if (raceIdx === 0) return (a.isHuman ? 5 : a.isTeammate ? 4 : a.carNum) - (b.isHuman ? 5 : b.isTeammate ? 4 : b.carNum);
      return a.points - b.points;
    });

    const tireDef = TIRE_COMPOUNDS.find((t) => t.id === selectedTireId) || TIRE_COMPOUNDS[0];
    const racers = orderedDrivers.map((drv, gridPos) => {
      const startS = (track.totalLen - 16 - gridPos * 8.5 + track.totalLen) % track.totalLen;
      const latSign = gridPos % 2 === 0 ? -1 : 1;
      const dTire = drv.isHuman ? tireDef : TIRE_COMPOUNDS[gridPos % 3];
      return {
        drv,
        s: startS,
        totalDist: -16 - gridPos * 8.5,
        lat: latSign * 2.8,
        headingOffset: 0, // True manual heading angle relative to road tangent (NO auto-steering!)
        speed: 0, // m/s (GT3 max ~78 m/s = 280 km/h; F1 max ~98 m/s = 353 km/h!)
        steer: 0,
        roll: 0,
        pitch: 0,
        wheelSpin: 0,
        braking: false,
        boosting: false,
        drsOpen: false,
        drsAvail: false,
        ers: 100, // 0..100% battery / nitro
        tire: dTire,
        tireWear: 100, // 100% fresh -> 15% worn
        pitTimer: 0,
        lap: 1,
        bestLapSec: 999,
        lapStartSec: 0,
        finished: false,
        finishTime: 0,
        aiTargetLat: latSign * (1.2 + Math.random() * 2.2),
        aiLatTimer: 1.5 + Math.random() * 2.5,
        bodyRgb: hexToRgb(drv.team.body),
        accentRgb: hexToRgb(drv.team.accent)
      };
    });

    const playerRacer = racers.find((r) => r.drv.isHuman) || racers[0];
    const mateRacer = racers.find((r) => r.drv.isTeammate) || racers[1];

    const race = {
      circuit,
      track,
      totalLaps,
      racers,
      player: playerRacer,
      mate: mateRacer,
      phase: 'countdown', // 'countdown' | 'racing' | 'podium'
      countdownT: 3.4,
      lastBeep: 4,
      raceClock: 0,
      camMode: 0, // 0=Chase 3D, 1=T-Cam/Hood, 2=Cockpit/Bumper
      camPos: [0, 6, -12],
      camTgt: [0, 1, 10],
      camPos2: [0, 6, -12],
      camTgt2: [0, 1, 10],
      teamOrder: 'push', // 'push' | 'defend_tow'
      radioMsg: null,
      lapBanner: null,
      pitRequested: false,
      sceneryProps: buildCircuitSceneryProps(track, circuit.scenery)
    };

    if (hype) hype.destroy();
    hype = createAllyHypeSession({
      allyName: activeAlly?.name || 'Teammate',
      allyIcon: activeAlly?.flag || '🏎️',
      allyCharId: activeAlly?.id || null,
      enemyName: evilDuo?.[0]?.name || 'Rival Driver',
      enemyIcon: evilDuo?.[0]?.flag || '😈',
      enemyCharId: evilDuo?.[0]?.voiceCharId || evilDuo?.[0]?.id || null,
      enemies: evilDuo,
      isAiAlly: true,
      gameId,
      announceStart: raceIdx === 0
    });

    container.innerHTML = `
      <div class="aaa-studio-stage" style="display:flex;flex-direction:column;gap:6px;width:100%;max-width:1180px;margin:0 auto;">
        ${renderMgQolToolbarHtml({
          gameId,
          title: `${badgeIcon} GP Race ${raceIdx + 1}/3 · ${circuit.name}`,
          showCoopBar: false,
          extraButtonsHtml: `
            <button type="button" class="btn btn-ghost btn-xs" id="moto-cam-btn">🎥 Cam [C]</button>
            <button type="button" class="btn btn-primary btn-xs" id="moto-order-btn">📻 Team: PUSH [T]</button>
            ${isF1 ? `<button type="button" class="btn btn-gold btn-xs" id="moto-pit-btn">🛞 Box Pit [P]</button>` : ''}
          `
        })}

        <div style="position:relative;width:100%;aspect-ratio:16/9;max-height:67vh;border-radius:14px;overflow:hidden;border:1.5px solid ${isF1 ? 'rgba(239,68,68,0.6)' : 'rgba(250,204,21,0.55)'};background:#070a14;box-shadow:0 18px 50px rgba(0,0,0,0.7);">
          <canvas id="moto-gl-canvas" width="1120" height="630" style="width:100%;height:100%;display:block;"></canvas>
          <canvas id="moto-hud-canvas" width="1120" height="630" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"></canvas>
          <div id="moto-podium-overlay" style="display:none;position:absolute;inset:0;z-index:25;background:rgba(8,10,20,0.90);backdrop-filter:blur(7px);padding:14px;overflow-y:auto;"></div>
          ${isPhone ? `
            <div style="position:absolute;left:12px;bottom:12px;z-index:12;display:flex;gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" id="moto-touch-left" style="min-width:56px;min-height:48px;">◀</button>
              <button type="button" class="btn btn-primary btn-sm" id="moto-touch-right" style="min-width:56px;min-height:48px;">▶</button>
            </div>
            <div style="position:absolute;right:12px;bottom:12px;z-index:12;display:flex;gap:6px;">
              <button type="button" class="btn btn-gold btn-sm" id="moto-touch-boost">⚡ ${isF1 ? 'ERS/DRS' : 'BOOST'}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="moto-touch-brake">🛑 Brake</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    const glCanvas = container.querySelector('#moto-gl-canvas');
    const hudCanvas = container.querySelector('#moto-hud-canvas');
    const hudCtx = hudCanvas.getContext('2d');

    glEngine = new VelvetWebGL3D(glCanvas);
    glEngine.setEnvironment(circuit.env);
    glEngine.uploadCanvasTexture('asphalt', createTrackAsphaltCanvasTexture({ kerbA: circuit.kerbA, kerbB: circuit.kerbB }), { repeat: true });
    const roadMesh = glEngine.uploadMesh(track.roadGeom);
    const wallMesh = glEngine.uploadMesh(track.wallGeom);

    engineSfx = new MotorsportEngineAudio(isF1);

    if (typeof unbindToolbar === 'function') { try { unbindToolbar(); } catch {} }
    unbindToolbar = bindMgQolToolbar(container, {
      gameId,
      gameTitle: `${circuit.name} (Race ${raceIdx + 1}/3)`,
      onPauseToggle: () => {
        paused = !paused;
        if (paused) engineSfx?.update(0, 0, false);
        return paused;
      },
      onRestart: () => startGrandPrixRace(raceIdx),
      onQuit: () => {
        cleanupMotorsport3d();
        document.querySelector('[data-close-modal]')?.click();
      }
    });

    // Lock ALL controller inputs strictly to driving so Left Stick / B Brake / RB never jump to top menu!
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

    const toggleTeamOrder = () => {
      race.teamOrder = race.teamOrder === 'push' ? 'defend_tow' : 'push';
      const btn = container.querySelector('#moto-order-btn');
      if (btn) btn.textContent = race.teamOrder === 'push' ? '📻 Team: PUSH [T]' : '📻 Team: TOW/DEF [T]';
      race.radioMsg = {
        sender: race.mate.drv.name,
        text: race.teamOrder === 'push' ? '"Copy! Full attack mode — hunting down the podium!"' : '"Copy! Holding up rivals & giving you clean slipstream!"',
        timer: 3.6
      };
      audio.playSpark();
      hype?.onGoodMove?.({ kind: 'good_move', customText: race.radioMsg.text });
    };

    const triggerPitBox = () => {
      if (!isF1 || race.phase !== 'racing' || race.player.pitTimer > 0) return;
      race.player.pitTimer = 2.2;
      race.player.tire = TIRE_COMPOUNDS[(TIRE_COMPOUNDS.indexOf(race.player.tire) + 1) % TIRE_COMPOUNDS.length];
      race.player.tireWear = 100;
      race.radioMsg = { sender: 'Race Engineer', text: `"BOX, BOX! 2.2s Express Stop — Fresh ${race.player.tire.name} fitted!"`, timer: 3.8 };
      audio.playSpark();
    };

    container.querySelector('#moto-cam-btn')?.addEventListener('click', () => { race.camMode = (race.camMode + 1) % 3; audio.playClick(); });
    container.querySelector('#moto-order-btn')?.addEventListener('click', toggleTeamOrder);
    container.querySelector('#moto-pit-btn')?.addEventListener('click', triggerPitBox);

    const keys = new Set();
    let touchBoost = false, touchBrake = false, touchLeft = false, touchRight = false;
    container.querySelector('#moto-touch-left')?.addEventListener('touchstart', () => { touchLeft = true; });
    container.querySelector('#moto-touch-left')?.addEventListener('touchend', () => { touchLeft = false; });
    container.querySelector('#moto-touch-right')?.addEventListener('touchstart', () => { touchRight = true; });
    container.querySelector('#moto-touch-right')?.addEventListener('touchend', () => { touchRight = false; });
    container.querySelector('#moto-touch-boost')?.addEventListener('touchstart', () => { touchBoost = true; });
    container.querySelector('#moto-touch-boost')?.addEventListener('touchend', () => { touchBoost = false; });
    container.querySelector('#moto-touch-brake')?.addEventListener('touchstart', () => { touchBrake = true; });
    container.querySelector('#moto-touch-brake')?.addEventListener('touchend', () => { touchBrake = false; });

    const onKeyDown = (e) => {
      if (destroyed) return;
      keys.add(e.code);
      if (e.code === 'Space') e.preventDefault();
      if (e.code === 'KeyC') { race.camMode = (race.camMode + 1) % 3; audio.playClick(); }
      else if (e.code === 'KeyT') toggleTeamOrder();
      else if (e.code === 'KeyP' && isF1) triggerPitBox();
      else if (e.code === 'KeyE' && isF1 && race.player.drsAvail) {
        race.player.drsOpen = true;
      }
    };
    const onKeyUp = (e) => { keys.delete(e.code); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    keyCleanup = () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };

    // =========================================================================
    // RACE PHYSICS & 12-CAR AI UPDATE
    // =========================================================================
    function updateRace(dt) {
      if (paused || race.phase === 'podium') return;
      if (race.radioMsg) { race.radioMsg.timer -= dt; if (race.radioMsg.timer <= 0) race.radioMsg = null; }
      if (race.lapBanner) { race.lapBanner.timer -= dt; if (race.lapBanner.timer <= 0) race.lapBanner = null; }

      if (race.phase === 'countdown') {
        race.countdownT -= dt;
        const sec = Math.ceil(race.countdownT);
        if (sec < race.lastBeep && sec >= 1 && sec <= 3) {
          race.lastBeep = sec;
          playStartLightBeep(false);
        }
        if (race.countdownT <= 0) {
          race.phase = 'racing';
          playStartLightBeep(true);
          engineSfx?.start();
          race.radioMsg = { sender: isF1 ? 'Race Engineer' : 'Team Chief', text: '"LIGHTS OUT! Clean launch — bring home maximum Team Points!"', timer: 3.2 };
        }
        return;
      }

      race.raceClock += dt;

      // Sort current race positions
      const sorted = [...race.racers].sort((a, b) => b.totalDist - a.totalDist);
      const rankMap = new Map(sorted.map((r, i) => [r, i + 1]));

      // Read player input (Keyboard + Xbox Controller + Phone Touch)
      let throttle = (keys.has('KeyW') || keys.has('ArrowUp')) ? 1 : 0;
      let brake = (keys.has('KeyS') || keys.has('ArrowDown') || touchBrake) ? 1 : 0;
      let steerIn = (keys.has('KeyD') || keys.has('ArrowRight') || touchRight ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') || touchLeft ? 1 : 0);
      let boostIn = keys.has('Space') || keys.has('ShiftLeft') || keys.has('ShiftRight') || touchBoost;
      let drsIn = keys.has('KeyE');

      const pad = gamepad.getLivePad ? gamepad.getLivePad(0) : null;
      if (pad && pad.connected) {
        if (Math.abs(pad.lx) > 0.10) steerIn = pad.lx;
        if (pad.rtVal > 0.1 || pad.rt || pad.a) throttle = Math.max(throttle, pad.rtVal || 1);
        if (pad.ltVal > 0.1 || pad.lt || pad.b) brake = Math.max(brake, pad.ltVal || 1);
        if (pad.x) boostIn = true;
        if (pad.y) drsIn = true;
        if (pad.rb && !race._padPrevRb) { race.camMode = (race.camMode + 1) % 3; audio.playClick(); }
        if (pad.lb && !race._padPrevLb && isF1) triggerPitBox();
        race._padPrevRb = pad.rb; race._padPrevLb = pad.lb;
      }
      if (isPhone && brake === 0) throttle = 1; // Auto-accelerate on mobile touch for effortless thumb steering!

      // Xbox 2-Controller Splitscreen P2 Input (Drives Your Matching-Livery Teammate Car!)
      const splitActive = isXboxSplitscreenActive();
      const pad2 = splitActive ? readXboxSplitPad(1) : null;
      let throttle2 = keys.has('KeyI') ? 1 : 0;
      let brake2 = keys.has('KeyK') ? 1 : 0;
      let steerIn2 = (keys.has('KeyL') ? 1 : 0) - (keys.has('KeyJ') ? 1 : 0);
      let boostIn2 = keys.has('KeyU') || keys.has('Enter');
      let drsIn2 = keys.has('KeyO');
      if (pad2 && pad2.connected) {
        if (Math.abs(pad2.lx) > 0.10) steerIn2 = pad2.lx;
        if (pad2.rt || pad2.a) throttle2 = 1;
        if (pad2.lt || pad2.b) brake2 = 1;
        if (pad2.x) boostIn2 = true;
        if (pad2.y) drsIn2 = true;
      }

      const setupTopMult = !isF1 && selectedSetupId === 'topspeed' ? 1.04 : !isF1 && selectedSetupId === 'downforce' ? 0.98 : 1.0;
      const setupGripMult = !isF1 && selectedSetupId === 'downforce' ? 1.10 : !isF1 && selectedSetupId === 'topspeed' ? 0.94 : 1.0;

      race.racers.forEach((r) => {
        const sp = track.sampleAtS(r.s);
        const absCurv = Math.abs(sp.curvature);
        const baseTopSpd = isF1 ? 94 : 76; // m/s (F1 ~340 km/h, GT3 ~274 km/h)
        const maxTrackLat = track.roadHalfWidth - 1.25;

        // Check slipstream draft (car within 4m..28m ahead & laterally close)
        let inSlipstream = false;
        for (const other of race.racers) {
          if (other === r) continue;
          const gapD = other.totalDist - r.totalDist;
          if (gapD > 4 && gapD < 28 && Math.abs(other.lat - r.lat) < 2.6) {
            inSlipstream = true;
            break;
          }
        }

        // Check F1 DRS Zone eligibility
        const normS = sp.s / track.totalLen;
        const inDrsZone = isF1 && (circuit.drsZones || []).some(([a, b]) => normS >= a && normS <= b);
        const rank = rankMap.get(r) || 1;
        const carAhead = rank > 1 ? sorted[rank - 2] : null;
        const gapAheadSec = carAhead ? (carAhead.totalDist - r.totalDist) / Math.max(25, r.speed) : 99;
        r.drsAvail = Boolean(inDrsZone && gapAheadSec < 1.8 && r.lap >= 1);

        if (r.pitTimer > 0) {
          r.pitTimer = Math.max(0, r.pitTimer - dt);
          r.speed = Math.min(r.speed, 22);
          r.lat += (maxTrackLat - 0.6 - r.lat) * dt * 4;
          r.headingOffset *= Math.pow(0.05, dt);
          r.braking = true;
          r.boosting = false;
          r.drsOpen = false;
        } else if ((r.drv.isHuman || (splitActive && r === race.mate)) && !r.finished) {
          const isP2Car = !r.drv.isHuman && splitActive && r === race.mate;
          const rThrottle = isP2Car ? throttle2 : throttle;
          const rBrake = isP2Car ? brake2 : brake;
          const rSteer = isP2Car ? steerIn2 : steerIn;
          const rBoost = isP2Car ? boostIn2 : boostIn;
          const rDrs = isP2Car ? drsIn2 : drsIn;
          const wearGrip = isF1 ? (0.76 + 0.24 * (r.tireWear / 100)) * r.tire.grip : setupGripMult;
          const drsBonus = isF1 && r.drsAvail && (rDrs || rBoost) ? 9.5 : 0;
          r.drsOpen = drsBonus > 0;
          const canBoost = rBoost && r.ers > 4 && rThrottle > 0.2;
          r.boosting = canBoost || inSlipstream;
          if (canBoost) r.ers = Math.max(0, r.ers - dt * 24);
          else r.ers = Math.min(100, r.ers + dt * (rBrake > 0.2 ? 22 : 7.5));

          const topSpd = (baseTopSpd * (isF1 ? r.tire.speed : setupTopMult)) + drsBonus + (canBoost ? (isF1 ? 9 : 8) : 0) + (inSlipstream ? 6.5 : 0);
          const accel = (isF1 ? 42 : 30) * (canBoost ? 1.28 : 1.0);
          const brakeDecel = isF1 ? 68 : 50;

          if (rThrottle > 0) r.speed += accel * rThrottle * dt * (1 - clamp(r.speed / (topSpd * 1.15), 0, 0.85));
          else r.speed -= 9.5 * dt;
          if (rBrake > 0) r.speed -= brakeDecel * rBrake * dt;
          r.braking = rBrake > 0.2;

          // Off-track grass/gravel slowdown & tire scrub when cornering hard
          const offTrack = Math.abs(r.lat) > track.roadHalfWidth - 0.6;
          if (offTrack) r.speed *= Math.pow(0.46, dt);
          if (Math.abs(rSteer) > 0.2 && r.speed > 28) {
            r.speed -= Math.abs(rSteer) * (isF1 ? 4.2 : 5.4) * dt;
          }
          r.speed = clamp(r.speed, 0, topSpd);

          // 100% MANUAL STEERING & TRUE WORLD-HEADING PHYSICS (ZERO AUTO-STEERING!)
          // If you don't steer, the car drives straight off the curve into the gravel/barrier!
          const dsStep = r.speed * Math.cos(r.headingOffset) * dt;
          const speedTurnFactor = clamp(r.speed / 11, 0, 1) * (1.0 - clamp((r.speed - 44) / 150, 0, 0.36));
          const manualTurnRate = (isF1 ? 2.25 : 1.95) * wearGrip * (rBrake > 0.2 ? 1.14 : 1.0) * (offTrack ? 0.72 : 1.0);
          const manualYawRate = -rSteer * manualTurnRate * speedTurnFactor;
          // Road turns underneath the car by +sp.curvature * dsStep -> car's relative heading shifts by -sp.curvature * dsStep!
          r.headingOffset = clamp(r.headingOffset + manualYawRate * dt - sp.curvature * dsStep, -1.12, 1.12);
          // True kinematic lateral travel from car's manual heading!
          r.lat += -r.speed * Math.sin(r.headingOffset) * dt;

          // Guardrail impact & deflection (prevents getting wedged sideways while punishing wall hits!)
          const barrierLim = track.roadHalfWidth + 1.5;
          if (r.lat > barrierLim) {
            r.lat = barrierLim;
            if (r.headingOffset < 0) {
              r.speed *= 0.72;
              r.headingOffset = Math.max(0.05, -r.headingOffset * 0.22);
            }
          } else if (r.lat < -barrierLim) {
            r.lat = -barrierLim;
            if (r.headingOffset > 0) {
              r.speed *= 0.72;
              r.headingOffset = Math.min(-0.05, -r.headingOffset * 0.22);
            }
          }

          // Visual front-wheel steering, suspension roll & pitch!
          r.steer += (-rSteer * 0.44 - r.steer) * Math.min(1, dt * 13);
          r.roll += ((-rSteer * 0.09 - sp.bank) - r.roll) * Math.min(1, dt * 8);
          r.pitch += ((rBrake > 0.2 ? 0.045 : canBoost ? -0.035 : 0) - r.pitch) * Math.min(1, dt * 8);

          // Tire wear (F1)
          if (isF1 && r.speed > 15) {
            r.tireWear = Math.max(15, r.tireWear - dt * (0.48 + (absCurv * 10 + Math.abs(rSteer) * 0.35)) * r.tire.wearRate);
          }

          // Engine audio sweep (P1 primary)
          if (!isP2Car) {
            const gears = isF1 ? 8 : 6;
            const speedFrac = clamp(r.speed / topSpd, 0, 1);
            const gearFloat = speedFrac * gears;
            const rpmNorm = clamp((gearFloat - Math.floor(gearFloat)) * 0.65 + speedFrac * 0.35, 0.12, 1.0);
            engineSfx?.update(rpmNorm, rThrottle, canBoost || r.drsOpen);
          }
        } else {
          // Smart 11-Driver AI (including your Teammate executing live Team Orders!)
          const paceBias = r.drv.isTeammate
            ? (race.teamOrder === 'push' ? 1.04 : 0.99)
            : r.drv.skill;
          const cornerTargetSpd = absCurv > 0.012 ? baseTopSpd * clamp(1.0 - absCurv * 14, 0.56, 0.96) : baseTopSpd;
          // Gentle rubber-band keeps pack thrilling without feeling artificial
          const playerGap = race.player.totalDist - r.totalDist;
          const packComp = clamp(playerGap * 0.00055, -0.055, 0.065);
          const targetSpd = cornerTargetSpd * (paceBias + packComp) + (r.drsAvail ? 6 : 0) + (inSlipstream ? 4.5 : 0);
          r.drsOpen = r.drsAvail;
          r.boosting = inSlipstream || r.drsAvail;
          r.braking = r.speed > targetSpd + 6;
          r.speed += (targetSpd - r.speed) * Math.min(1, dt * (r.braking ? 3.5 : 2.1));

          r.aiLatTimer -= dt;
          if (r.aiLatTimer <= 0) {
            r.aiLatTimer = 1.6 + Math.random() * 2.4;
            if (r.drv.isTeammate && race.teamOrder === 'defend_tow' && Math.abs(race.player.totalDist - r.totalDist) < 40) {
              r.aiTargetLat = clamp(race.player.lat, -maxTrackLat * 0.7, maxTrackLat * 0.7);
            } else {
              // Apex hugging!
              r.aiTargetLat = absCurv > 0.01 ? clamp(-Math.sign(sp.curvature) * (maxTrackLat * 0.55), -maxTrackLat * 0.75, maxTrackLat * 0.75) : (Math.random() - 0.5) * maxTrackLat * 1.1;
            }
          }
          const latDelta = r.aiTargetLat - r.lat;
          r.lat = clamp(r.lat + clamp(latDelta * 2.2, -7.5, 7.5) * dt, -maxTrackLat, maxTrackLat);
          r.steer = clamp(latDelta * 0.08, -0.35, 0.35);
          r.roll = -r.steer * 0.14 - sp.bank;
        }

        // Advance along 3D Spline + Lap Counting!
        const prevLap = Math.floor(Math.max(0, r.totalDist) / track.totalLen) + 1;
        const isManualRacer = (r.drv.isHuman || (splitActive && r === race.mate)) && !r.finished;
        const forwardStep = isManualRacer
          ? Math.max(0, r.speed * Math.cos(r.headingOffset) * dt)
          : r.speed * dt;
        r.totalDist += forwardStep;
        r.s = ((r.totalDist % track.totalLen) + track.totalLen) % track.totalLen;
        r.wheelSpin += r.speed * dt * 2.6;

        const newLap = Math.floor(Math.max(0, r.totalDist) / track.totalLen) + 1;
        if (newLap > prevLap && !r.finished) {
          const lapTime = race.raceClock - r.lapStartSec;
          if (prevLap >= 1 && lapTime > 8 && lapTime < r.bestLapSec) r.bestLapSec = lapTime;
          r.lapStartSec = race.raceClock;
          r.lap = newLap;
          if (r.drv.isHuman) {
            if (newLap > totalLaps) {
              r.finished = true;
              r.finishTime = race.raceClock;
              finishCurrentGpRace();
            } else {
              race.lapBanner = { text: newLap === totalLaps ? '🏁 FINAL LAP!!' : `LAP ${newLap} / ${totalLaps}`, timer: 2.5 };
              audio.playSpark();
            }
          } else if (newLap > totalLaps) {
            r.finished = true;
            r.finishTime = race.raceClock;
          }
        }
      });

      // Soft car-to-car side bump prevention (clean wheel-to-wheel racing!)
      for (let i = 0; i < race.racers.length; i++) {
        for (let j = i + 1; j < race.racers.length; j++) {
          const a = race.racers[i], b = race.racers[j];
          if (Math.abs(a.totalDist - b.totalDist) < 4.8 && Math.abs(a.lat - b.lat) < 2.2) {
            const push = (2.2 - Math.abs(a.lat - b.lat)) * 0.35;
            const sign = a.lat >= b.lat ? 1 : -1;
            a.lat += sign * push;
            b.lat -= sign * push;
          }
        }
      }
    }

    function finishCurrentGpRace() {
      if (race.phase === 'podium') return;
      race.phase = 'podium';
      gamepad.setMinigameHandler(null);
      engineSfx?.stop();

      // Award Official FIA / GT Points to ALL 12 Drivers AND their 6 Constructor Teams!
      const finalOrder = [...race.racers].sort((a, b) => b.totalDist - a.totalDist);
      let fastestRacer = finalOrder[0];
      finalOrder.forEach((r) => { if (r.bestLapSec < fastestRacer.bestLapSec) fastestRacer = r; });

      finalOrder.forEach((r, idx) => {
        const pts = FIA_POINTS[idx] || 0;
        const flBonus = r === fastestRacer && idx < 10 ? 1 : 0;
        r.racePos = idx + 1;
        r.racePts = pts + flBonus;
        r.drv.points += r.racePts;
        r.drv.team.points += r.racePts;
        if (idx === 0) r.drv.team.raceWins += 1;
      });

      const playerPos = finalOrder.indexOf(race.player) + 1;
      const matePos = finalOrder.indexOf(race.mate) + 1;
      const teamRacePts = (race.player.racePts || 0) + (race.mate.racePts || 0);
      const isFinalRace = gp.raceIdx >= circuits.length - 1;
      const sortedTeams = [...gp.teams].sort((a, b) => b.points - a.points || b.raceWins - a.raceWins);
      const playerTeamRank = sortedTeams.findIndex((t) => t.isPlayerTeam) + 1;

      const goodResult = playerPos <= 3 || playerTeamRank <= 2;
      if (goodResult) {
        audio.playSuccess?.();
        screenAuraFlash?.('gold');
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 38);
      } else {
        audio.playWarning?.();
      }
      if (isFinalRace) {
        const champWon = playerTeamRank <= 2;
        recordMatchStreakOutcome(gameId, champWon);
        if (champWon) hype?.onVictory?.();
        else hype?.onDefeat?.();
      } else {
        hype?.onGoodMove?.({
          kind: goodResult ? 'big_play' : 'good_move',
          customText: `Race ${gp.raceIdx + 1} done! You took P${playerPos}, I took P${matePos} — +${teamRacePts} Team Points! Ready for ${circuits[gp.raceIdx + 1]?.name}!`
        });
      }

      const podEl = container.querySelector('#moto-podium-overlay');
      if (podEl) {
        podEl.style.display = 'block';
        podEl.innerHTML = `
          <div class="mini-card stack" style="max-width:860px;margin:0 auto;gap:10px;padding:16px;border-color:${goodResult ? '#facc15' : '#38bdf8'};background:rgba(12,16,30,0.97);">
            <div class="between" style="flex-wrap:wrap;gap:8px;">
              <div>
                <span class="tag tag-gold">${isFinalRace ? '🏆 GRAND PRIX CHAMPIONSHIP FINALE' : `🏁 RACE ${gp.raceIdx + 1} / 3 COMPLETE`}</span>
                <h2 style="margin:4px 0 0;font-size:1.22rem;color:#fff7fb;">${esc(circuit.name)} — P${playerPos} &amp; P${matePos} (+${teamRacePts} Team Pts!)</h2>
              </div>
              <div class="tag ${playerTeamRank === 1 ? 'tag-gold' : 'tag-emerald'}" style="font-size:0.82rem;padding:6px 12px;">
                🏆 Team Constructors Standing: <strong>P${playerTeamRank} / 6</strong>
              </div>
            </div>

            <div class="grid-2" style="gap:10px;">
              <!-- Race Classification -->
              <div class="mini-card stack" style="gap:4px;padding:9px 10px;">
                <strong style="font-size:0.78rem;color:#93c5fd;">🏁 Race ${gp.raceIdx + 1} Results (Top 8)</strong>
                ${finalOrder.slice(0, 8).map((r, i) => `
                  <div class="between" style="font-size:0.72rem;padding:3px 6px;border-radius:6px;background:${r.drv.team.isPlayerTeam ? 'rgba(250,204,21,0.16)' : 'rgba(255,255,255,0.03)'};">
                    <span><strong>P${i + 1}</strong> ${r.drv.flag} ${esc(r.drv.name)} <span class="dim">[${r.drv.team.short}]</span>${r === fastestRacer ? ' ⚡FL' : ''}</span>
                    <strong style="color:#fde68a;">+${r.racePts} pts</strong>
                  </div>
                `).join('')}
              </div>

              <!-- Team Constructors Championship Table -->
              <div class="mini-card stack" style="gap:5px;padding:9px 10px;border-color:rgba(250,204,21,0.45);">
                <strong style="font-size:0.78rem;color:#fde68a;">🏆 3-Race Team Constructors' Championship</strong>
                ${sortedTeams.map((t, ti) => `
                  <div class="between" style="font-size:0.75rem;padding:5px 8px;border-radius:7px;background:${t.isPlayerTeam ? 'rgba(37,99,235,0.3)' : 'rgba(255,255,255,0.04)'};border:1px solid ${t.isPlayerTeam ? '#facc15' : 'transparent'};">
                    <span><strong>#${ti + 1}</strong> ${t.badge} <strong>${esc(t.name)}</strong> ${t.isPlayerTeam ? '⭐ YOU' : ''}</span>
                    <strong style="color:#4ade80;">${t.points} PTS</strong>
                  </div>
                `).join('')}
              </div>
            </div>

            ${renderAiFlirtBannerCardHtml({ mode: isFinalRace ? (playerTeamRank <= 2 ? 'victory' : 'defeat') : 'good_move', compact: true })}

            <div class="between" style="gap:8px;flex-wrap:wrap;">
              ${!isFinalRace ? `
                <span class="dim" style="font-size:0.74rem;">Next Up: <strong>Race ${gp.raceIdx + 2}/3 — ${esc(circuits[gp.raceIdx + 1].name)}</strong> (${esc(circuits[gp.raceIdx + 1].country)})</span>
                <button type="button" class="btn btn-gold" id="moto-next-gp-race" style="font-weight:900;">🏁 START RACE ${gp.raceIdx + 2} / 3 ⟶</button>
              ` : `
                <button type="button" class="btn btn-gold" id="moto-requeue-btn" style="font-weight:900;" title="Same Constructor Team & Setup · Next Starting Track · New Rivals & Random AI Teammate!">🔁 Requeue (Next Track · Same Team)</button>
                <button type="button" class="btn btn-primary btn-sm" id="moto-new-gp-btn">🔄 Change Team / Setup</button>
                <button type="button" class="btn btn-ghost btn-sm" id="moto-finish-gp-btn">🏆 Claim Championship MMR</button>
              `}
            </div>
          </div>
        `;
        podEl.querySelector('#moto-next-gp-race')?.addEventListener('click', () => startGrandPrixRace(gp.raceIdx + 1));
        podEl.querySelector('#moto-requeue-btn')?.addEventListener('click', () => requeueGrandPrix());
        podEl.querySelector('#moto-new-gp-btn')?.addEventListener('click', () => renderGarageLobby());
        podEl.querySelector('#moto-finish-gp-btn')?.addEventListener('click', () => {
          if (!gp.finishedChampionship && typeof onComplete === 'function') {
            gp.finishedChampionship = true;
            const won = playerTeamRank <= 2;
            const myTeam = sortedTeams.find((t) => t.isPlayerTeam);
            const pct = clamp(Math.round(98 - (playerTeamRank - 1) * 14), 35, 100);
            onComplete({
              pct,
              grade: gradeFromScore(pct),
              won,
              teamMmr: baseMmr,
              opponentMmr: enemyMmr,
              alreadyVoicedOutcome: true,
              outcomeSummary: `${titleStr}: ${myTeam?.name} finished P${playerTeamRank}/6 in the 3-Race Constructors' Championship (${myTeam?.points} Team Pts)!`
            });
          } else {
            document.querySelector('[data-close-modal]')?.click();
          }
        });
      }
    }

    // =========================================================================
    // 3D WEBGL CIRCUIT, SCENERY & 12-CAR RENDER PASS
    // =========================================================================
    function renderRaceFrame(dt) {
      if (!glEngine) return;
      const splitActive = isXboxSplitscreenActive();

      const updateCamForCar = (car, camPosArr, camTgtArr) => {
        const sp = track.sampleAtS(car.s);
        const px = sp.x + sp.rx * car.lat;
        const py = sp.y + Math.sin(sp.bank || 0) * car.lat;
        const pz = sp.z + sp.rz * car.lat;
        const camYaw = sp.yaw + car.headingOffset * (race.camMode === 0 ? 0.78 : 1.0);
        const cfx = Math.sin(camYaw);
        const cfz = Math.cos(camYaw);
        const crx = -cfz;
        const crz = cfx;
        let wantEye, wantTgt;
        if (race.camMode === 1) {
          wantEye = [px - cfx * 1.6, py + (isF1 ? 2.15 : 2.35), pz - cfz * 1.6];
          wantTgt = [px + cfx * 28, py + 1.0, pz + cfz * 28];
        } else if (race.camMode === 2) {
          wantEye = [px + cfx * 0.6, py + (isF1 ? 1.08 : 1.25), pz + cfz * 0.6];
          wantTgt = [px + cfx * 35, py + 0.85, pz + cfz * 35];
        } else {
          const distBack = isF1 ? 8.2 : 8.6;
          wantEye = [px - cfx * distBack - crx * (car.steer * 1.2), py + 3.45, pz - cfz * distBack - crz * (car.steer * 1.2)];
          wantTgt = [px + cfx * 18, py + 1.15, pz + cfz * 18];
        }
        const lf = race.camMode === 0 ? Math.min(1, dt * 8.5) : 1.0;
        for (let i = 0; i < 3; i++) {
          camPosArr[i] += (wantEye[i] - camPosArr[i]) * lf;
          camTgtArr[i] += (wantTgt[i] - camTgtArr[i]) * lf;
        }
        return (isF1 ? 54 : 50) + clamp(car.speed / 95, 0, 1) * 14 + (car.boosting ? 4 : 0);
      };

      const drawMotorsport3dScene = () => {
        // 1. Wide Ground Terrain / Displaced Flow-Map Harbor Water + Textured 3D Spline Asphalt Road!
        const isHarbor = circuit.scenery === 'monaco' || circuit.scenery === 'tokyo';
        glEngine.drawPart(isHarbor ? 'planeHi' : 'plane', 120, -4.5, 40, 0, 0, 0, 1400, 1, 1400, {
          color: circuit.groundRgb,
          roughness: isHarbor ? 0.14 : 0.92,
          metalness: isHarbor ? 0.62 : 0.04,
          displacement: isHarbor ? 0.55 : 0.0,
          flow: isHarbor ? 1.0 : 0.0,
          procTex: isHarbor ? 4.0 : 1.0,
          planarRefl: isHarbor ? 0.86 : 0.16
        });
        glEngine.drawMesh(roadMesh, glEngine.tmpMat.fill(0) && (glEngine.tmpMat[0] = glEngine.tmpMat[5] = glEngine.tmpMat[10] = glEngine.tmpMat[15] = 1, glEngine.tmpMat), {
          color: [1, 1, 1, 1],
          roughness: circuit.scenery === 'tokyo' ? 0.26 : 0.58,
          metalness: circuit.scenery === 'tokyo' ? 0.28 : 0.08,
          texKey: 'asphalt',
          uvScale: [1, 1],
          procTex: 1.0,
          planarRefl: circuit.scenery === 'tokyo' ? 0.62 : 0.36
        });
        glEngine.drawMesh(wallMesh, glEngine.tmpMat, { color: circuit.wallRgb, roughness: 0.42, metalness: 0.35 });

        // 2. Start/Finish Overhead Gantry + Checkered Banner + Circuit Landmarks
        const sf = track.sampleAtS(0);
        const sfMat = { color: [0.16, 0.18, 0.24, 1], metalness: 0.6 };
        glEngine.drawPart('box', sf.x - sf.rx * (track.roadHalfWidth + 2), sf.y + 4.5, sf.z - sf.rz * (track.roadHalfWidth + 2), 0, sf.yaw, 0, 1.2, 9, 1.2, sfMat);
        glEngine.drawPart('box', sf.x + sf.rx * (track.roadHalfWidth + 2), sf.y + 4.5, sf.z + sf.rz * (track.roadHalfWidth + 2), 0, sf.yaw, 0, 1.2, 9, 1.2, sfMat);
        glEngine.drawPart('box', sf.x, sf.y + 8.6, sf.z, 0, sf.yaw, 0, track.roadHalfWidth * 2 + 5, 1.8, 1.4, {
          color: isF1 ? [0.88, 0.12, 0.18, 1] : [0.96, 0.76, 0.16, 1],
          emissive: 0.55
        });

        race.sceneryProps.forEach((prop) => {
          glEngine.drawPart(prop.mesh, prop.x, prop.y, prop.z, 0, prop.yaw || 0, 0, prop.sx, prop.sy, prop.sz, prop.mat);
        });

        // 3. Draw ALL 12 Live 3D Race Cars
        race.racers.forEach((r) => {
          const rsp = track.sampleAtS(r.s);
          const rx = rsp.x + rsp.rx * r.lat;
          const ry = rsp.y + Math.sin(rsp.bank || 0) * r.lat;
          const rz = rsp.z + rsp.rz * r.lat;
          const isManualCar = r.drv.isHuman || (splitActive && r === race.mate);
          if (isF1) {
            drawFormula1Car3D(glEngine, {
              x: rx, y: ry, z: rz,
              yaw: rsp.yaw + (isManualCar ? r.headingOffset : -r.steer * 0.16),
              pitch: rsp.pitch + r.pitch,
              roll: r.roll,
              steer: r.steer,
              wheelSpin: r.wheelSpin,
              braking: r.braking,
              drsOpen: r.drsOpen,
              ersActive: r.boosting,
              tireColorRgb: r.tire.rgb,
              bodyRgb: r.bodyRgb,
              accentRgb: r.accentRgb,
              helmetRgb: r.drv.helmetRgb
            });
          } else {
            drawGtSupercar3D(glEngine, {
              x: rx, y: ry, z: rz,
              yaw: rsp.yaw + (isManualCar ? r.headingOffset : -r.steer * 0.18),
              pitch: rsp.pitch + r.pitch,
              roll: r.roll,
              steer: r.steer,
              wheelSpin: r.wheelSpin,
              braking: r.braking,
              boosting: r.boosting,
              bodyRgb: r.bodyRgb,
              accentRgb: r.accentRgb
            });
          }
        });
      };

      const p = race.player;
      const fov1 = updateCamForCar(p, race.camPos, race.camTgt);
      if (splitActive && race.mate) {
        const vp1 = applyWebGlSplitViewport(glEngine.gl, glCanvas, 0, 'stacked');
        glEngine.beginFrame(race.camPos, race.camTgt, { fovDeg: fov1, near: 0.35, far: 640, splitViewport: vp1 });
        drawMotorsport3dScene();

        const fov2 = updateCamForCar(race.mate, race.camPos2, race.camTgt2);
        const vp2 = applyWebGlSplitViewport(glEngine.gl, glCanvas, 1, 'stacked');
        glEngine.beginFrame(race.camPos2, race.camTgt2, { fovDeg: fov2, near: 0.35, far: 640, splitViewport: vp2 });
        drawMotorsport3dScene();
        resetWebGlFullViewport(glEngine.gl, glCanvas);
        glEngine.endFrame();
      } else {
        resetWebGlFullViewport(glEngine.gl, glCanvas);
        glEngine.beginFrame(race.camPos, race.camTgt, { fovDeg: fov1, near: 0.35, far: 640 });
        drawMotorsport3dScene();
        glEngine.endFrame();
      }

      // =========================================================================
      // 2D BROADCAST MOTORSPORT TELEMETRY HUD OVERLAY
      // =========================================================================
      const W = hudCanvas.width, H = hudCanvas.height;
      hudCtx.clearRect(0, 0, W, H);
      if (splitActive && race.mate) {
        drawSplitscreenDividerOverlay(hudCtx, W, H, {
          mode: 'stacked',
          p1Label: `P1 ${p.drv.name} (${Math.round(p.speed * 3.6)} km/h)`,
          p2Label: `P2 ${race.mate.drv.name} (${Math.round(race.mate.speed * 3.6)} km/h)`
        });
      }

      const sorted = [...race.racers].sort((a, b) => b.totalDist - a.totalDist);
      const pRank = sorted.indexOf(p) + 1;
      const kmh = Math.round(p.speed * 3.6);
      const gear = clamp(Math.ceil((p.speed / (isF1 ? 98 : 80)) * (isF1 ? 8 : 6)), 1, isF1 ? 8 : 6);

      // 1. Live Broadcast Position Tower (Left Side!)
      hudCtx.fillStyle = 'rgba(10,14,26,0.84)';
      hudCtx.fillRect(14, 14, 198, 224);
      hudCtx.fillStyle = isF1 ? '#dc2626' : '#eab308';
      hudCtx.fillRect(14, 14, 198, 26);
      hudCtx.fillStyle = '#ffffff';
      hudCtx.font = '900 12px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`${isF1 ? 'F1' : 'GT3'} GP ${gp.raceIdx + 1}/3 · LAP ${Math.min(p.lap, totalLaps)}/${totalLaps}`, 22, 31);
      sorted.slice(0, 8).forEach((r, idx) => {
        const y = 56 + idx * 22;
        if (r.drv.team.isPlayerTeam) {
          hudCtx.fillStyle = r.drv.isHuman ? 'rgba(250,204,21,0.24)' : 'rgba(56,189,248,0.20)';
          hudCtx.fillRect(16, y - 14, 194, 20);
        }
        hudCtx.fillStyle = r.drv.team.body;
        hudCtx.fillRect(18, y - 11, 4, 14);
        hudCtx.fillStyle = '#f8fafc';
        hudCtx.font = '800 12px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`P${idx + 1}`, 26, y);
        hudCtx.fillText(`${r.drv.flag} ${r.drv.short}`, 52, y);
        const gapSec = idx === 0 ? 'LEAD' : `+${((sorted[0].totalDist - r.totalDist) / Math.max(30, sorted[0].speed)).toFixed(1)}s`;
        hudCtx.fillStyle = idx === 0 ? '#facc15' : '#94a3b8';
        hudCtx.fillText(gapSec, 152, y);
      });

      // 2. Speedometer + Gear + DRS / ERS / Tire Telemetry Cluster (Bottom-Right!)
      const bx = W - 268, by = H - 114;
      hudCtx.fillStyle = 'rgba(10,14,26,0.88)';
      hudCtx.fillRect(bx, by, 254, 100);
      hudCtx.strokeStyle = p.drsOpen ? '#4ade80' : p.boosting ? '#38bdf8' : 'rgba(250,204,21,0.5)';
      hudCtx.lineWidth = 2;
      hudCtx.strokeRect(bx, by, 254, 100);

      hudCtx.fillStyle = '#fef08a';
      hudCtx.font = '900 38px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`${kmh}`, bx + 14, by + 44);
      hudCtx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillStyle = '#94a3b8';
      hudCtx.fillText('KM/H', bx + 98, by + 42);

      // Gear box
      hudCtx.fillStyle = isF1 ? '#dc2626' : '#2563eb';
      hudCtx.fillRect(bx + 194, by + 12, 46, 40);
      hudCtx.fillStyle = '#ffffff';
      hudCtx.font = '900 24px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`G${gear}`, bx + 202, by + 40);

      // ERS / Boost Bar
      hudCtx.fillStyle = 'rgba(255,255,255,0.12)';
      hudCtx.fillRect(bx + 14, by + 60, 226, 10);
      hudCtx.fillStyle = p.boosting ? '#38bdf8' : '#facc15';
      hudCtx.fillRect(bx + 14, by + 60, 226 * (p.ers / 100), 10);

      hudCtx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillStyle = '#e2e8f0';
      if (isF1) {
        hudCtx.fillText(`ERS ${Math.round(p.ers)}% · ${p.tire.name} ${Math.round(p.tireWear)}%`, bx + 14, by + 88);
        if (p.drsOpen || p.drsAvail) {
          hudCtx.fillStyle = p.drsOpen ? '#4ade80' : '#facc15';
          hudCtx.fillText(p.drsOpen ? 'DRS OPEN!' : '[E] DRS READY', bx + 168, by + 88);
        }
      } else {
        hudCtx.fillText(`OVERBOOST ${Math.round(p.ers)}% · POS P${pRank}/12`, bx + 14, by + 88);
        if (p.boosting) {
          hudCtx.fillStyle = '#38bdf8';
          hudCtx.fillText('SLIPSTREAM!', bx + 166, by + 88);
        }
      }

      // 3. Live 12-Car Mini Circuit Track Map (Top-Right!)
      const mx = W - 156, my = 14, mw = 142, mh = 114;
      hudCtx.fillStyle = 'rgba(10,14,26,0.78)';
      hudCtx.fillRect(mx, my, mw, mh);
      hudCtx.strokeStyle = 'rgba(255,255,255,0.45)';
      hudCtx.lineWidth = 3;
      hudCtx.beginPath();
      track.minimap.forEach((pt, i) => {
        const tx = mx + 14 + pt.nx * (mw - 28);
        const ty = my + 14 + pt.nz * (mh - 28);
        if (i === 0) hudCtx.moveTo(tx, ty);
        else hudCtx.lineTo(tx, ty);
      });
      hudCtx.closePath();
      hudCtx.stroke();
      race.racers.forEach((r) => {
        const rsp = track.sampleAtS(r.s);
        const mp = track.minimap[rsp.idx % track.minimap.length];
        const cx = mx + 14 + mp.nx * (mw - 28);
        const cy = my + 14 + mp.nz * (mh - 28);
        hudCtx.fillStyle = r.drv.isHuman ? '#facc15' : r.drv.isTeammate ? '#38bdf8' : r.drv.team.body;
        hudCtx.beginPath();
        hudCtx.arc(cx, cy, r.drv.team.isPlayerTeam ? 4.8 : 3.2, 0, Math.PI * 2);
        hudCtx.fill();
      });

      // 4. Countdown Starting Gantry Lights!
      if (race.phase === 'countdown') {
        const lit = clamp(4 - Math.ceil(race.countdownT), 1, 3);
        hudCtx.fillStyle = 'rgba(10,14,24,0.9)';
        hudCtx.fillRect(W * 0.5 - 125, H * 0.24, 250, 74);
        for (let i = 0; i < 3; i++) {
          hudCtx.fillStyle = i < lit ? '#ef4444' : '#334155';
          hudCtx.beginPath();
          hudCtx.arc(W * 0.5 - 64 + i * 64, H * 0.24 + 37, 19, 0, Math.PI * 2);
          hudCtx.fill();
        }
      }

      // 5. Team Radio Banner / Pit Stop / Final Lap Banner
      if (race.player.pitTimer > 0) {
        hudCtx.fillStyle = 'rgba(15,23,42,0.92)';
        hudCtx.fillRect(W * 0.5 - 170, H * 0.22, 340, 48);
        hudCtx.fillStyle = '#4ade80';
        hudCtx.font = '900 18px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'center';
        hudCtx.fillText(`🛞 EXPRESS PIT STOP: ${race.player.pitTimer.toFixed(1)}s`, W * 0.5, H * 0.22 + 31);
        hudCtx.textAlign = 'left';
      } else if (race.lapBanner) {
        hudCtx.fillStyle = 'rgba(15,23,42,0.86)';
        hudCtx.fillRect(W * 0.5 - 150, H * 0.20, 300, 46);
        hudCtx.fillStyle = '#fef08a';
        hudCtx.font = '900 22px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'center';
        hudCtx.fillText(race.lapBanner.text, W * 0.5, H * 0.20 + 31);
        hudCtx.textAlign = 'left';
      }
      if (race.radioMsg) {
        hudCtx.fillStyle = 'rgba(10,16,30,0.90)';
        hudCtx.fillRect(14, H - 62, 470, 48);
        hudCtx.fillStyle = '#38bdf8';
        hudCtx.fillRect(14, H - 62, 5, 48);
        hudCtx.font = '800 11px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`📻 TEAM RADIO · ${race.radioMsg.sender.toUpperCase()}`, 26, H - 44);
        hudCtx.fillStyle = '#f8fafc';
        hudCtx.font = '700 12px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(race.radioMsg.text, 26, H - 24);
      }
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (destroyed) return;
      const dt = safeFrameDt ? safeFrameDt(now - lastTs) : Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      updateRace(dt);
      renderRaceFrame(dt);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  if (opts.requeue) {
    requeueGrandPrix({ alreadyRolledAlly: true });
  } else {
    renderGarageLobby();
  }
}

function buildCircuitSceneryProps(track, sceneryKind = 'fuji') {
  const props = [];
  const step = 12;
  for (let i = 0; i < track.pts.length; i += step) {
    const p = track.pts[i];
    const side = (i / step) % 2 === 0 ? 1 : -1;
    const dist = track.roadHalfWidth + 14 + ((i * 7) % 16);
    const sx = p.x + p.rx * side * dist;
    const sz = p.z + p.rz * side * dist;
    const sy = p.y;

    if (sceneryKind === 'tokyo' || sceneryKind === 'yas') {
      const h = 16 + ((i * 13) % 34);
      const col = sceneryKind === 'tokyo'
        ? (i % 24 === 0 ? [0.16, 0.22, 0.42, 1] : [0.12, 0.14, 0.24, 1])
        : [0.18, 0.16, 0.30, 1];
      props.push({ mesh: 'box', x: sx, y: sy + h * 0.5 - 2, z: sz, yaw: p.yaw, sx: 10, sy: h, sz: 10, mat: { color: col, roughness: 0.35, metalness: 0.55 } });
      props.push({ mesh: 'box', x: sx, y: sy + h - 2.2, z: sz, yaw: p.yaw, sx: 10.4, sy: 0.8, sz: 10.4, mat: { color: i % 24 === 0 ? [0.2, 0.85, 1.0, 1] : [0.96, 0.28, 0.58, 1], emissive: 1.5 } });
    } else if (sceneryKind === 'monaco') {
      if (side > 0) {
        // Luxury Mediterranean Yachts in the harbor!
        props.push({ mesh: 'box', x: sx + 8, y: -3.2, z: sz + 8, yaw: p.yaw, sx: 5.5, sy: 2.2, sz: 14, mat: { color: [0.96, 0.97, 0.99, 1], roughness: 0.25 } });
        props.push({ mesh: 'box', x: sx + 8, y: -1.4, z: sz + 8, yaw: p.yaw, sx: 3.6, sy: 1.8, sz: 7.5, mat: { color: [0.12, 0.24, 0.42, 1], roughness: 0.15, metalness: 0.7 } });
      } else {
        // Riviera cliffside pastel hotels & grandstands
        const h = 14 + ((i * 9) % 18);
        props.push({ mesh: 'box', x: sx, y: sy + h * 0.5 - 1, z: sz, yaw: p.yaw, sx: 12, sy: h, sz: 9, mat: { color: [0.92, 0.82, 0.68, 1], roughness: 0.75 } });
      }
    } else {
      // Grandstands near start/finish, pine / cherry trees around the circuit!
      if (i < 36 || i > track.pts.length - 36) {
        props.push({ mesh: 'box', x: sx, y: sy + 4.5, z: sz, yaw: p.yaw, sx: 8, sy: 9, sz: 18, mat: { color: [0.22, 0.24, 0.32, 1], roughness: 0.65 } });
      } else {
        props.push({ mesh: 'cyl', x: sx, y: sy + 2.5, z: sz, sx: 1.0, sy: 5, sz: 1.0, mat: { color: [0.34, 0.22, 0.14, 1], roughness: 0.9 } });
        const leafCol = sceneryKind === 'fuji' ? [0.96, 0.64, 0.78, 1] : [0.12, 0.42, 0.18, 1];
        props.push({ mesh: 'cone', x: sx, y: sy + 7.5, z: sz, sx: 5.8, sy: 8.5, sz: 5.8, mat: { color: leafCol, roughness: 0.82 } });
      }
    }
  }
  if (sceneryKind === 'fuji') {
    // Iconic snow-capped Mount Fuji cone on the sunset horizon!
    props.push({ mesh: 'cone', x: 140, y: 52, z: 420, sx: 220, sy: 125, sz: 220, mat: { color: [0.24, 0.20, 0.34, 1], roughness: 0.9 } });
    props.push({ mesh: 'cone', x: 140, y: 98, z: 420, sx: 78, sy: 38, sz: 78, mat: { color: [0.98, 0.92, 0.94, 1], roughness: 0.5 } });
  }
  return props;
}

export function mountGranTurismo3dGame(container, opts = {}) {
  return mountMotorsport3dSeries(container, opts, 'gt');
}

export function mountFormula13dGame(container, opts = {}) {
  return mountMotorsport3dSeries(container, opts, 'f1');
}
