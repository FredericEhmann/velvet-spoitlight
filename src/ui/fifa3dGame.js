// Velvet & Spotlight — ⚽🏟️ VELVET FIFA 3D: 11v11 CHAMPIONS & PLAYABLE TRAINER MODE!
// True hardware-accelerated WebGL 3D realistic stadium, 22 articulated 3D footballers + 10 bench subs
// + 2 animated 3D touchline Trainers + 3D Referee — cast from our 222 Velvet & Spotlight characters!
// Features:
//   • 3 Play Modes: [⚽ Play On Pitch + Auto-Sub Trainer] | [📋 Play As The Trainer (Live Calls & Subs!)] | [⭐ Hybrid Player-Manager]
//   • Automatic Smart Substitutions by BOTH Team Trainers (up to 5 subs/team) with TV 4th-Official board & voiced calls!
//   • 5 Live Formations (4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 5-3-2), 5 Pressing Mentalities & 4 Voiced Touchline Shouts!
//   • Multi-Angle 3D Broadcast / Pro-Follow / Touchline Coach Cameras, Curved 3D Ball Physics, Diving Goalkeepers & Goal Celebrations!
//   • Full PC Keyboard, Xbox 1P/2P Controller & Landscape Phone Touch HUD + MMR Ranked + Control Remapping!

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
import { VOICE_PRIORITY, rollVoicePan, voice } from '../engine/voice.js';
import { getActiveAiCompanion, getActivePartyContext, isRandomAiAllyMode, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  VelvetWebGL3D,
  createFifaPitchCanvasTexture,
  createSoccerBallCanvasTexture,
  drawRealisticHumanoid3D,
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

function findClosestOutfield(teamArr, bx, bz) {
  let best = null;
  let bestD = Infinity;
  for (let i = 0; i < teamArr.length; i++) {
    const p = teamArr[i];
    if (!p || p.isGk) continue;
    const d = Math.hypot(p.x - bx, p.z - bz);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

// =========================================================================
// 1. KITS, STADIUMS, FORMATIONS (11 POSITIONS) & TACTICAL MENTALITIES
// =========================================================================
const CLUB_KITS = [
  { id: 'velvet_royal', name: 'Velvet Royal FC', jersey: '#2563eb', shorts: '#f8fafc', gk: '#facc15', badge: '💙' },
  { id: 'madrid_gold',  name: 'Real Spotlight',  jersey: '#f8fafc', shorts: '#eab308', gk: '#10b981', badge: '👑' },
  { id: 'munich_red',   name: 'FC Bayern Velvet',jersey: '#dc2626', shorts: '#fef2f2', gk: '#38bdf8', badge: '🔴' },
  { id: 'paris_navy',   name: 'Paris Velour SG', jersey: '#1e1b4b', shorts: '#e11d48', gk: '#22c55e', badge: '🗼' },
  { id: 'brasil_gold',  name: 'Seleção Canary',  jersey: '#facc15', shorts: '#1d4ed8', gk: '#0f172a', badge: '🇧🇷' },
  { id: 'sakura_noir',  name: 'Tokyo Sakura SC', jersey: '#ec4899', shorts: '#18181b', gk: '#fde047', badge: '🌸' }
];

const STADIUM_PRESETS = [
  {
    id: 'champions_night',
    name: 'Champions Floodlit Night',
    icon: '🌙✨',
    env: {
      sunDir: [0.35, 0.92, 0.25],
      sunColor: [1.05, 1.02, 0.98],
      skyColor: [0.16, 0.22, 0.42],
      groundColor: [0.09, 0.18, 0.10],
      fogColor: [0.06, 0.09, 0.18],
      fogStart: 95,
      fogEnd: 290
    }
  },
  {
    id: 'golden_bernabeu',
    name: 'Golden Sunset Arena',
    icon: '🌅🏟️',
    env: {
      sunDir: [0.72, 0.52, -0.45],
      sunColor: [1.18, 0.88, 0.64],
      skyColor: [0.68, 0.56, 0.72],
      groundColor: [0.18, 0.24, 0.14],
      fogColor: [0.32, 0.24, 0.34],
      fogStart: 105,
      fogEnd: 310
    }
  },
  {
    id: 'daylight_wembley',
    name: 'Classic Sunlit Stadium',
    icon: '☀️⚽',
    env: {
      sunDir: [0.48, 0.84, 0.30],
      sunColor: [1.12, 1.08, 0.98],
      skyColor: [0.46, 0.72, 0.98],
      groundColor: [0.18, 0.32, 0.16],
      fogColor: [0.42, 0.62, 0.84],
      fogStart: 120,
      fogEnd: 340
    }
  }
];

// Normalized home coordinates: x in [-1 (own goal) .. +1 (enemy goal)], z in [-1 (top touchline) .. +1 (bottom touchline)]
const FORMATIONS = {
  '4-3-3': {
    label: '4-3-3 Attack',
    slots: [
      { role: 'GK',  x: -0.92, z:  0.00 },
      { role: 'LB',  x: -0.58, z: -0.72 },
      { role: 'LCB', x: -0.64, z: -0.26 },
      { role: 'RCB', x: -0.64, z:  0.26 },
      { role: 'RB',  x: -0.58, z:  0.72 },
      { role: 'LCM', x: -0.18, z: -0.44 },
      { role: 'CDM', x: -0.32, z:  0.00 },
      { role: 'RCM', x: -0.18, z:  0.44 },
      { role: 'LW',  x:  0.42, z: -0.68 },
      { role: 'ST',  x:  0.54, z:  0.00 },
      { role: 'RW',  x:  0.42, z:  0.68 }
    ]
  },
  '4-4-2': {
    label: '4-4-2 Classic',
    slots: [
      { role: 'GK',  x: -0.92, z:  0.00 },
      { role: 'LB',  x: -0.60, z: -0.72 },
      { role: 'LCB', x: -0.66, z: -0.25 },
      { role: 'RCB', x: -0.66, z:  0.25 },
      { role: 'RB',  x: -0.60, z:  0.72 },
      { role: 'LM',  x: -0.08, z: -0.74 },
      { role: 'LCM', x: -0.18, z: -0.24 },
      { role: 'RCM', x: -0.18, z:  0.24 },
      { role: 'RM',  x: -0.08, z:  0.74 },
      { role: 'LST', x:  0.48, z: -0.26 },
      { role: 'RST', x:  0.48, z:  0.26 }
    ]
  },
  '4-2-3-1': {
    label: '4-2-3-1 Control',
    slots: [
      { role: 'GK',  x: -0.92, z:  0.00 },
      { role: 'LB',  x: -0.60, z: -0.72 },
      { role: 'LCB', x: -0.66, z: -0.25 },
      { role: 'RCB', x: -0.66, z:  0.25 },
      { role: 'RB',  x: -0.60, z:  0.72 },
      { role: 'LDM', x: -0.32, z: -0.26 },
      { role: 'RDM', x: -0.32, z:  0.26 },
      { role: 'LAM', x:  0.18, z: -0.62 },
      { role: 'CAM', x:  0.22, z:  0.00 },
      { role: 'RAM', x:  0.18, z:  0.62 },
      { role: 'ST',  x:  0.56, z:  0.00 }
    ]
  },
  '3-5-2': {
    label: '3-5-2 Wing Blitz',
    slots: [
      { role: 'GK',  x: -0.92, z:  0.00 },
      { role: 'LCB', x: -0.64, z: -0.48 },
      { role: 'CB',  x: -0.68, z:  0.00 },
      { role: 'RCB', x: -0.64, z:  0.48 },
      { role: 'LWB', x: -0.10, z: -0.82 },
      { role: 'LCM', x: -0.24, z: -0.30 },
      { role: 'CAM', x:  0.12, z:  0.00 },
      { role: 'RCM', x: -0.24, z:  0.30 },
      { role: 'RWB', x: -0.10, z:  0.82 },
      { role: 'LST', x:  0.50, z: -0.26 },
      { role: 'RST', x:  0.50, z:  0.26 }
    ]
  },
  '5-3-2': {
    label: '5-3-2 Fortress',
    slots: [
      { role: 'GK',  x: -0.92, z:  0.00 },
      { role: 'LWB', x: -0.52, z: -0.78 },
      { role: 'LCB', x: -0.68, z: -0.40 },
      { role: 'CB',  x: -0.72, z:  0.00 },
      { role: 'RCB', x: -0.68, z:  0.40 },
      { role: 'RWB', x: -0.52, z:  0.78 },
      { role: 'LCM', x: -0.20, z: -0.36 },
      { role: 'CDM', x: -0.32, z:  0.00 },
      { role: 'RCM', x: -0.20, z:  0.36 },
      { role: 'LST', x:  0.44, z: -0.28 },
      { role: 'RST', x:  0.44, z:  0.28 }
    ]
  }
};

const MENTALITIES = [
  { id: 'ultra_attack', label: '🔥 Ultra Attack', push: 0.24, press: 1.25, drain: 1.38, shootBias: 1.35 },
  { id: 'high_press',   label: '⚡ Gegenpress',   push: 0.14, press: 1.20, drain: 1.25, shootBias: 1.15 },
  { id: 'balanced',     label: '⚖️ Balanced',     push: 0.00, press: 1.00, drain: 1.00, shootBias: 1.00 },
  { id: 'counter',      label: '💨 Counter',      push: -0.14, press: 0.90, drain: 0.88, shootBias: 1.10 },
  { id: 'park_bus',     label: '🧱 Lock Down',    push: -0.26, press: 0.78, drain: 0.76, shootBias: 0.80 }
];

const TRAINER_SHOUTS = [
  { id: 'demand_more',   key: '1', icon: '📣', label: 'Demand More!',   desc: '+18% Sprint & Press Burst (10s)', dur: 10, cd: 16, callout: 'Push harder! Leave everything on the pitch right now!' },
  { id: 'shoot_sight',   key: '2', icon: '🎯', label: 'Shoot On Sight!',desc: 'Attackers unleash early power shots (10s)', dur: 10, cd: 16, callout: 'Test the keeper! Pull the trigger whenever you see space!' },
  { id: 'tiki_taka',     key: '3', icon: '🤝', label: 'Tiki-Taka!',     desc: 'Rapid 1-touch passing & pinpoint accuracy (10s)', dur: 10, cd: 16, callout: 'Quick triangles! Move the ball fast and slice them open!' },
  { id: 'tight_marking', key: '4', icon: '🛡️', label: 'Tight Marking!', desc: 'Defenders lock down & intercept shots (10s)', dur: 10, cd: 16, callout: 'Stay glued to your markers! Nobody gets a free shot!' }
];

const PITCH_HALF_X = 46; // 92m total length
const PITCH_HALF_Z = 30; // 60m total width
const GOAL_HALF_Z = 5.0; // 10m goal width (exciting arcade-realistic scoring!)
const GOAL_HEIGHT = 3.2;

// =========================================================================
// 2. SYNTHESIZED STADIUM AUDIO (REFEREE WHISTLE, KICK THUMP, CROWD ROAR!)
// =========================================================================
function playStadiumWhistle(kind = 'kickoff') {
  try {
    const ctx = audio?.ctx || (window.AudioContext ? new window.AudioContext() : null);
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const playPeep = (start, dur, baseHz = 2780) => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseHz, start);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(36, start);
      lfoGain.gain.setValueAtTime(110, start);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start); lfo.start(start);
      osc.stop(start + dur + 0.02); lfo.stop(start + dur + 0.02);
    };
    if (kind === 'fulltime') {
      playPeep(now, 0.24, 2820);
      playPeep(now + 0.30, 0.24, 2820);
      playPeep(now + 0.62, 0.65, 2760);
    } else if (kind === 'sub') {
      playPeep(now, 0.20, 2640);
    } else {
      playPeep(now, 0.38, 2800);
    }
  } catch {}
}

function playKickThump(power = 0.7) {
  try {
    const ctx = audio?.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(130 + power * 55, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.13);
    g.gain.setValueAtTime(0.24 + power * 0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } catch {}
}

function playCrowdRoar(duration = 1.8, intensity = 0.16) {
  try {
    const ctx = audio?.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const len = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(750, ctx.currentTime);
    filt.frequency.linearRampToValueAtTime(1250, ctx.currentTime + 0.35);
    filt.Q.value = 0.85;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(intensity, ctx.currentTime + 0.18);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start();
  } catch {}
}

// =========================================================================
// 3. CHARACTER -> 3D FOOTBALLER APPEARANCE & SQUAD BUILDER (11 + 5 BENCH!)
// =========================================================================
function deriveAppearanceFromChar(c, seedIdx = 0) {
  const txt = `${c?.origin || ''} ${c?.country || ''} ${c?.countryCode || ''} ${c?.bio || ''} ${c?.tagline || ''}`.toLowerCase();
  let skin = '#e6b89c';
  if (/(nigeria|ghana|kenya|ethiopia|senegal|ivory|cameroon|uganda|angola|tanzania|rwanda|botswana|namibia|south africa|african|za|ng|gh|ke|et|sn|ci|cm)/.test(txt)) {
    skin = seedIdx % 2 === 0 ? '#7c4a2d' : '#945d3b';
  } else if (/(brazil|argentina|colombia|mexico|spain|morocco|egypt|lebanon|india|sri lanka|nepal|philippines|indonesia|thailand|vietnam|malaysia)/.test(txt)) {
    skin = seedIdx % 2 === 0 ? '#c8916b' : '#d6a47f';
  } else if (/(korea|japan|china|taiwan|mongolia|kazakhstan|germany|russia|poland|sweden|uk|france|usa)/.test(txt)) {
    skin = seedIdx % 2 === 0 ? '#f0cbb1' : '#e4b79a';
  }
  const hairPalette = ['#18120e', '#3b2414', '#c59246', '#7c2d12', '#1f2937', '#a855f7', '#dc2626', '#e5c158'];
  const hair = /(blonde|gold|supergirl|marlene|lena|freya)/.test(txt)
    ? '#e6c263'
    : /(red|ginger|crimson|widow|scarlet|jean|poison|ivy|fire)/.test(txt)
    ? '#b91c1c'
    : /(white|silver|storm|frost|lunar)/.test(txt)
    ? '#e2e8f0'
    : hairPalette[Math.abs((c?.id || '').split('').reduce((a, ch) => a * 17 + ch.charCodeAt(0), seedIdx)) % 5];

  return {
    skinRgb: hexToRgb(skin),
    hairRgb: hexToRgb(hair),
    bootsRgb: hexToRgb(['#facc15', '#38bdf8', '#f43f5e', '#4ade80', '#f8fafc'][seedIdx % 5])
  };
}

function build16SquadFromCast({ trainerChar, starChar, starSlotIdx = 9, excludeIds = new Set(), team = 'home', formationKey = '4-3-3', mmrBoost = 0 } = {}) {
  const allowedFifaChars = filterCharactersBySpokenLanguages(CHARACTERS);
  const pool = allowedFifaChars.filter((c) => c && !excludeIds.has(c.id) && c.id !== trainerChar?.id && c.id !== starChar?.id);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const picked = [];
  for (const c of shuffled) {
    if (picked.length >= 16) break;
    if (!picked.some((p) => p.id === c.id)) picked.push(c);
  }
  if (starChar && !excludeIds.has(starChar.id) && starChar.id !== trainerChar?.id) {
    const safeSlot = clamp(Math.round(starSlotIdx), 1, 10);
    picked.splice(safeSlot, 0, starChar);
    if (picked.length > 16) picked.length = 16;
  }

  const form = FORMATIONS[formationKey] || FORMATIONS['4-3-3'];
  const shirtNums = [1, 3, 4, 5, 2, 8, 6, 10, 11, 9, 7, 14, 17, 19, 21, 23];

  const makePlayer = (charObj, slotIdx, isBench = false) => {
    const slot = isBench ? { role: ['ST', 'RW', 'CM', 'CB', 'LW'][slotIdx - 11] || 'CM', x: 0, z: 0 } : form.slots[slotIdx];
    const baseOvr = clamp(Math.round(78 + (mmrBoost * 6) + (slotIdx === 9 ? 5 : slotIdx === 7 ? 4 : 0) + (Math.random() * 8 - 2)), 72, 95);
    const app = deriveAppearanceFromChar(charObj, slotIdx);
    const dir = team === 'home' ? 1 : -1;
    const homeX = slot.x * PITCH_HALF_X * 0.92 * dir;
    const homeZ = slot.z * PITCH_HALF_Z * 0.88 * dir;
    return {
      uid: `${team}_${slotIdx}_${charObj?.id || slotIdx}`,
      charId: charObj?.id || `p_${slotIdx}`,
      name: (charObj?.name || `Star ${slotIdx + 1}`).split(' ')[0],
      fullName: charObj?.name || `Star ${slotIdx + 1}`,
      flag: charObj?.flag || '⚽',
      portrait: charObj?.portrait || '',
      number: shirtNums[slotIdx] || (slotIdx + 1),
      team,
      slotIdx,
      role: slot.role,
      isGk: slot.role === 'GK',
      ovr: baseOvr,
      pace: clamp(baseOvr + (slot.role.includes('W') || slot.role.includes('ST') ? 5 : 0), 70, 97),
      shooting: clamp(baseOvr + (slot.role.includes('ST') || slot.role.includes('AM') ? 6 : -6), 60, 97),
      passing: clamp(baseOvr + (slot.role.includes('M') ? 5 : 0), 66, 96),
      defending: clamp(baseOvr + (slot.role.includes('B') || slot.role === 'CDM' ? 7 : -12), 55, 96),
      stamina: 100,
      rating: 6.5,
      goals: 0,
      assists: 0,
      x: isBench ? (team === 'home' ? -14 + (slotIdx - 11) * 2.2 : 6 + (slotIdx - 11) * 2.2) : homeX * 0.55,
      z: isBench ? -PITCH_HALF_Z - 3.6 : homeZ,
      vx: 0,
      vz: 0,
      yaw: team === 'home' ? Math.PI * 0.5 : -Math.PI * 0.5,
      runPhase: Math.random() * Math.PI * 2,
      kickT: 0,
      diveSide: 0,
      diveT: 0,
      celebrateT: 0,
      tackleCd: 0,
      subbedIn: false,
      subbedOut: false,
      ...app
    };
  };

  const starters = [];
  const bench = [];
  for (let i = 0; i < 11; i++) starters.push(makePlayer(picked[i], i, false));
  for (let i = 11; i < 16; i++) bench.push(makePlayer(picked[i], i, true));
  return { starters, bench };
}

// =========================================================================
// 4. MAIN MOUNT FUNCTION: VELVET FIFA 3D (11v11 + PLAYABLE TRAINER!)
// =========================================================================
let activeFifaCleanup = null;
export function cleanupFifa3d() {
  gamepad.setMinigameHandler(null);
  if (typeof activeFifaCleanup === 'function') {
    try { activeFifaCleanup(); } catch {}
    activeFifaCleanup = null;
  }
}

export function mountFifa3dGame(container, opts = {}) {
  cleanupFifa3d();
  applyGameOrientation('arcade_fifa_3d');

  const {
    charDef,
    coop = false,
    p1Name = 'Freder',
    p2Name = 'GraxDRE',
    arenaMatch = null,
    skillCalibration = null,
    onComplete = null
  } = opts;

  const partyCtx = getActivePartyContext();
  const baseMmr = Number(arenaMatch?.mmr || skillCalibration?.mmr || 1000);
  let activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_fifa_3d' });
  let evilDuo = Array.isArray(arenaMatch?.rivals) && arenaMatch.rivals.length >= 2
    ? arenaMatch.rivals
    : getEvilRivalDuo('arcade_fifa_3d', activeAlly?.id || charDef?.id || 'graxdre');
  let mmrMatchup = opts.mmrMatchup || rollDynamicOpponentMmr({ teamMmr: baseMmr, gameId: 'arcade_fifa_3d' });
  let enemyMmr = Number(mmrMatchup?.enemyMmr || baseMmr);
  let aiProf = getArenaAiProfile(enemyMmr);
  setActiveMatchMmrBanner(mmrMatchup);

  const devProf = getDeviceProfile();
  const isPhone = devProf.id === 'phone' || devProf.id === 'tablet' || document.body.classList.contains('device-phone');

  const FIFA_PREFS_KEY = 'velvet_fifa_prefs_v1';
  let savedFifa = {};
  try { savedFifa = JSON.parse(localStorage.getItem(FIFA_PREFS_KEY) || '{}') || {}; } catch {}
  // Pre-match user config (persisted for instant Requeue — supports 'random' for club/formation/position/stadium!)
  let playMode = ['player', 'trainer', 'hybrid'].includes(savedFifa.playMode) ? savedFifa.playMode : 'player';
  let homeKitPref = savedFifa.homeKitId === 'random' || CLUB_KITS.some((k) => k.id === savedFifa.homeKitId) ? savedFifa.homeKitId : 'velvet_royal';
  let homeKitId = homeKitPref === 'random' ? CLUB_KITS[Math.floor(Math.random() * CLUB_KITS.length)].id : homeKitPref;
  let awayKitId = CLUB_KITS.find((k) => k.id !== homeKitId && k.id === savedFifa.awayKitId)?.id
    || CLUB_KITS.find((k) => k.id !== homeKitId && k.id === 'munich_red')?.id
    || CLUB_KITS.find((k) => k.id !== homeKitId).id;
  let stadiumId = STADIUM_PRESETS.some((s) => s.id === savedFifa.stadiumId) ? savedFifa.stadiumId : 'champions_night';
  let homeFormationPref = savedFifa.homeFormation === 'random' || FORMATIONS[savedFifa.homeFormation] ? savedFifa.homeFormation : '4-3-3';
  let homeFormation = homeFormationPref === 'random' ? Object.keys(FORMATIONS)[Math.floor(Math.random() * Object.keys(FORMATIONS).length)] : homeFormationPref;
  let awayFormation = '4-4-2';
  let matchRealSeconds = [150, 180, 240].includes(Number(savedFifa.matchRealSeconds)) ? Number(savedFifa.matchRealSeconds) : 180;
  let trainerCharId = (!isRandomAiAllyMode() && savedFifa.trainerCharId) ? savedFifa.trainerCharId : (activeAlly?.id || 'graxdre');
  let autoSubEnabled = savedFifa.autoSubEnabled !== undefined ? Boolean(savedFifa.autoSubEnabled) : true;
  let playerSlotPref = savedFifa.playerSlotIdx === 'random' ? 'random' : clamp(Number(savedFifa.playerSlotIdx) || 9, 1, 10);
  let playerSlotIdx = playerSlotPref === 'random' ? (1 + Math.floor(Math.random() * 10)) : playerSlotPref;
  const resolveFifaRandomPicks = () => {
    if (homeKitPref === 'random') {
      const pool = CLUB_KITS.filter((k) => k.id !== homeKitId);
      homeKitId = (pool.length ? pool : CLUB_KITS)[Math.floor(Math.random() * (pool.length || CLUB_KITS.length))].id;
    } else {
      homeKitId = homeKitPref;
    }
    if (awayKitId === homeKitId) {
      awayKitId = CLUB_KITS.find((k) => k.id !== homeKitId)?.id || awayKitId;
    }
    if (homeFormationPref === 'random') {
      const fKeys = Object.keys(FORMATIONS);
      const fPool = fKeys.filter((k) => k !== homeFormation);
      homeFormation = (fPool.length ? fPool : fKeys)[Math.floor(Math.random() * (fPool.length || fKeys.length))];
    } else {
      homeFormation = homeFormationPref;
    }
    if (playerSlotPref === 'random') {
      const nextSlot = 1 + Math.floor(Math.random() * 10);
      playerSlotIdx = nextSlot === playerSlotIdx ? ((nextSlot % 10) + 1) : nextSlot;
    } else {
      playerSlotIdx = playerSlotPref;
    }
  };
  const saveFifaPrefs = () => {
    try {
      localStorage.setItem(FIFA_PREFS_KEY, JSON.stringify({
        playMode, homeKitId: homeKitPref, awayKitId, stadiumId, homeFormation: homeFormationPref, matchRealSeconds, trainerCharId, autoSubEnabled, playerSlotIdx: playerSlotPref
      }));
    } catch {}
  };

  let destroyed = false;
  let rafId = null;
  let unbindToolbar = null;
  let glEngine = null;
  let hype = null;
  let keyCleanup = null;
  let paused = false;
  let match = null;
  let subDrawerOpen = false;
  let selectedStarterUid = null;

  activeFifaCleanup = () => {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (typeof unbindToolbar === 'function') { try { unbindToolbar(); } catch {} }
    if (typeof keyCleanup === 'function') { try { keyCleanup(); } catch {} }
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
    clearActiveMatchMmrBanner();
    releaseGameOrientation();
  };

  function getTrainerChar() {
    return CHARACTERS.find((c) => c.id === trainerCharId) || activeAlly || CHARACTERS[0];
  }

  // =========================================================================
  // PRE-MATCH STADIUM & ROLE LOBBY
  // =========================================================================
  function renderLobby() {
    const tr = getTrainerChar();
    const oppCoach = evilDuo?.[0] || CHARACTERS[1];
    const trainerChoices = [
      activeAlly,
      ...filterCharactersBySpokenLanguages(CHARACTERS).filter((c) => c && c.id !== activeAlly?.id).slice(0, 18)
    ].filter(Boolean);

    container.innerHTML = `
      <div class="modal-card mg-cute-stage stack" style="max-width:1080px;gap:10px;padding:14px 16px;background:linear-gradient(155deg,rgba(12,24,38,0.98),rgba(8,12,24,0.99));border-color:rgba(56,189,248,0.55);">
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-gold">⚽ 3D REALISTIC WEBGL · 11 vs 11</span>
              <span class="tag tag-emerald">📋 AUTO-SUB &amp; PLAYABLE TRAINER</span>
              <span class="tag tag-violet">🏅 ${baseMmr} MMR vs ${enemyMmr} MMR</span>
            </div>
            <h2 style="margin:4px 0 2px;font-size:1.25rem;color:#fff7fb;">Velvet FIFA 3D — Champions 11v11 &amp; Touchline Manager</h2>
            <p class="muted" style="margin:0;font-size:0.76rem;">Full 22 animated 3D players on a floodlit stadium pitch + 5 bench subs per team + live touchline Trainers calling plays &amp; executing substitutions!</p>
          </div>
          <div class="row" style="gap:6px;align-items:center;">
            ${renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Partner' })}
            <button type="button" class="btn btn-ghost btn-xs" data-close-modal>✕ Exit</button>
          </div>
        </div>

        <!-- 1. Choose Your Role (On-Pitch vs Play As Trainer vs Hybrid!) -->
        <div class="grid-3" style="gap:8px;">
          ${[
            { id: 'player',  icon: '⚽🏃', title: 'Be-A-Pro Single Player Lock', desc: 'Play strictly ONE footballer (no switching!) while all 10 teammates & 11 rivals play autonomously! Call for passes [J/E/K] & let your AI Trainer handle subs!' },
            { id: 'trainer', icon: '📋🎙️', title: 'Play As The Trainer (Coach!)', desc: 'Command all 11 3D footballers from the touchline! Change formations, call pressing tactics, fire voiced shouts [1–4] & manage live substitutions!' },
            { id: 'hybrid',  icon: '⭐👑', title: 'Single Player + Live Trainer', desc: 'Stay locked to YOUR single character on the pitch AND call Trainer formations, touchline shouts & manual/auto substitutions anytime!' }
          ].map((m) => `
            <button type="button" class="mini-card stack" data-fifa-mode="${m.id}" style="text-align:left;gap:4px;padding:10px 12px;cursor:pointer;border-color:${playMode === m.id ? '#facc15' : 'rgba(255,255,255,0.16)'};background:${playMode === m.id ? 'rgba(37,99,235,0.28)' : 'rgba(15,23,42,0.72)'};">
              <div style="font-weight:900;font-size:0.88rem;color:${playMode === m.id ? '#fef08a' : '#f8fafc'};">${m.icon} ${m.title}</div>
              <div style="font-size:0.71rem;color:#cbd5e1;line-height:1.35;">${m.desc}</div>
            </button>
          `).join('')}
        </div>

        <!-- 2. Club Kit, Formation, Stadium & Trainer Picker -->
        <div class="grid-2" style="gap:10px;">
          <div class="mini-card stack" style="gap:8px;padding:10px 12px;">
            <strong style="font-size:0.82rem;color:#fde68a;">👕 Club Kit &amp; Starting Formation</strong>
            <div class="row" style="gap:5px;flex-wrap:wrap;">
              <button type="button" class="btn ${homeKitPref === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-fifa-kit="random">🎲 Random Club</button>
              ${CLUB_KITS.map((k) => `
                <button type="button" class="btn ${homeKitPref === k.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-fifa-kit="${k.id}">${k.badge} ${esc(k.name)}</button>
              `).join('')}
            </div>
            <div class="row" style="gap:5px;flex-wrap:wrap;">
              <button type="button" class="btn ${homeFormationPref === 'random' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-fifa-form="random">🎲 Random Form</button>
              ${Object.entries(FORMATIONS).map(([fk, fv]) => `
                <button type="button" class="btn ${homeFormationPref === fk ? 'btn-primary' : 'btn-ghost'} btn-xs" data-fifa-form="${fk}">${esc(fv.label)}</button>
              `).join('')}
            </div>
            <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
              <strong style="font-size:0.74rem;color:#fef08a;">🎯 Your Locked Position:</strong>
              <button type="button" class="btn ${playerSlotPref === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-fifa-slot="random" style="padding:2px 7px;font-size:0.68rem;">🎲 Random</button>
              ${(FORMATIONS[homeFormation]?.slots || FORMATIONS['4-3-3'].slots).map((sl, si) => si === 0 ? '' : `
                <button type="button" class="btn ${playerSlotPref === si ? 'btn-gold' : 'btn-ghost'} btn-xs" data-fifa-slot="${si}" style="padding:2px 7px;font-size:0.68rem;">${esc(sl.role)}</button>
              `).join('')}
            </div>
            <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
              <strong style="font-size:0.74rem;color:#93c5fd;">🏟️ Stadium:</strong>
              ${STADIUM_PRESETS.map((st) => `
                <button type="button" class="btn ${stadiumId === st.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-fifa-stad="${st.id}">${st.icon} ${esc(st.name)}</button>
              `).join('')}
            </div>
          </div>

          <div class="mini-card stack" style="gap:8px;padding:10px 12px;">
            <div class="between">
              <strong style="font-size:0.82rem;color:#86efac;">📋 Head Trainer Character</strong>
              <label style="font-size:0.72rem;display:flex;align-items:center;gap:5px;cursor:pointer;color:#fde68a;">
                <input type="checkbox" id="fifa-autosub-chk" ${autoSubEnabled ? 'checked' : ''} />
                Auto-Substitutions
              </label>
            </div>
            <div class="row" style="gap:8px;align-items:center;">
              ${tr?.portrait ? `<img src="${esc(tr.portrait)}" alt="${esc(tr.name)}" style="width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #facc15;" onerror="this.style.display='none'" />` : ''}
              <div style="flex:1;min-width:0;">
                <div style="font-weight:800;font-size:0.84rem;color:#fff7fb;">${esc(tr?.flag || '📋')} ${esc(tr?.name || 'Head Trainer')}</div>
                <div class="dim" style="font-size:0.69rem;">vs Rival Manager: ${esc(oppCoach?.flag || '😈')} ${esc(oppCoach?.name || 'Rival Coach')} (${enemyMmr} MMR)</div>
              </div>
              <select id="fifa-trainer-select" style="background:#0f172a;color:#fef08a;border:1px solid rgba(250,204,21,0.45);border-radius:8px;padding:4px 8px;font-size:0.74rem;max-width:170px;">
                ${trainerChoices.map((c) => `<option value="${esc(c.id)}" ${c.id === trainerCharId ? 'selected' : ''}>${esc(c.flag || '')} ${esc(c.name)}</option>`).join('')}
              </select>
            </div>
            <div class="row" style="gap:6px;align-items:center;">
              <span class="dim" style="font-size:0.72rem;">⏱️ Match Length:</span>
              <button type="button" class="btn ${matchRealSeconds === 150 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-fifa-len="150">2.5 Min Blitz</button>
              <button type="button" class="btn ${matchRealSeconds === 180 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-fifa-len="180">3 Min Standard</button>
              <button type="button" class="btn ${matchRealSeconds === 240 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-fifa-len="240">4 Min Classic</button>
            </div>
          </div>
        </div>

        ${renderAiFlirtBannerCardHtml({ mode: 'select', compact: true })}

        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <span class="dim" style="font-size:0.72rem;">🎮 PC: WASD/Arrows Move YOUR Locked Player · [Space] Shoot/Tackle · [J/E] Pass / Call For Pass · [K] Lob / Call Through-Ball · [Shift] Sprint · [1-4] Trainer Calls · [C] Camera</span>
          <button type="button" class="btn btn-gold" id="fifa-kickoff-btn" style="font-weight:900;padding:10px 24px;font-size:0.95rem;">⚽ KICK OFF 11v11 MATCH ⟶</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-fifa-mode]').forEach((b) => b.addEventListener('click', () => {
      playMode = b.getAttribute('data-fifa-mode') || 'player';
      if (playMode === 'trainer') autoSubEnabled = false;
      else autoSubEnabled = true;
      audio.playClick();
      renderLobby();
    }));
    container.querySelectorAll('[data-fifa-kit]').forEach((b) => b.addEventListener('click', () => {
      const v = b.getAttribute('data-fifa-kit') || 'velvet_royal';
      homeKitPref = v;
      if (v !== 'random') {
        homeKitId = v;
        awayKitId = CLUB_KITS.find((k) => k.id !== homeKitId && k.id === 'munich_red')?.id || CLUB_KITS.find((k) => k.id !== homeKitId).id;
      }
      audio.playClick();
      renderLobby();
    }));
    container.querySelectorAll('[data-fifa-form]').forEach((b) => b.addEventListener('click', () => {
      const v = b.getAttribute('data-fifa-form') || '4-3-3';
      homeFormationPref = v;
      if (v !== 'random') homeFormation = v;
      audio.playClick();
      renderLobby();
    }));
    container.querySelectorAll('[data-fifa-slot]').forEach((b) => b.addEventListener('click', () => {
      const raw = b.getAttribute('data-fifa-slot');
      playerSlotPref = raw === 'random' ? 'random' : clamp(Number(raw) || 9, 1, 10);
      if (playerSlotPref !== 'random') playerSlotIdx = playerSlotPref;
      audio.playClick();
      renderLobby();
    }));
    container.querySelectorAll('[data-fifa-stad]').forEach((b) => b.addEventListener('click', () => {
      stadiumId = b.getAttribute('data-fifa-stad') || 'champions_night';
      audio.playClick();
      renderLobby();
    }));
    container.querySelectorAll('[data-fifa-len]').forEach((b) => b.addEventListener('click', () => {
      matchRealSeconds = Number(b.getAttribute('data-fifa-len')) || 180;
      audio.playClick();
      renderLobby();
    }));
    container.querySelector('#fifa-autosub-chk')?.addEventListener('change', (ev) => {
      autoSubEnabled = Boolean(ev.target.checked);
    });
    container.querySelector('#fifa-trainer-select')?.addEventListener('change', (ev) => {
      trainerCharId = ev.target.value;
      renderLobby();
    });
    container.querySelector('#fifa-kickoff-btn')?.addEventListener('click', () => {
      audio.playSpark();
      resolveFifaRandomPicks();
      saveFifaPrefs();
      startLiveMatch();
    });
  }

  // =========================================================================
  // LIVE 3D 11v11 MATCH SIMULATION & WEBGL RENDERER
  // =========================================================================
  function startLiveMatch() {
    if (rafId) cancelAnimationFrame(rafId);
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
    if (typeof keyCleanup === 'function') { try { keyCleanup(); } catch {} }
    paused = false;
    subDrawerOpen = false;
    selectedStarterUid = null;

    const homeKit = CLUB_KITS.find((k) => k.id === homeKitId) || CLUB_KITS[0];
    const awayKit = CLUB_KITS.find((k) => k.id === awayKitId && k.id !== homeKit.id) || CLUB_KITS[2];
    const stadium = STADIUM_PRESETS.find((s) => s.id === stadiumId) || STADIUM_PRESETS[0];
    const homeTrainer = getTrainerChar();
    const awayTrainer = evilDuo?.[0] || CHARACTERS.find((c) => c.id !== homeTrainer?.id) || CHARACTERS[1];

    const usedIds = new Set([homeTrainer?.id, awayTrainer?.id]);
    const homeSquad = build16SquadFromCast({
      trainerChar: homeTrainer,
      starChar: CHARACTERS.find((c) => c.id === 'freder') || activeAlly,
      starSlotIdx: playerSlotIdx,
      excludeIds: usedIds,
      team: 'home',
      formationKey: homeFormation,
      mmrBoost: 0.4
    });
    if (homeSquad.starters[playerSlotIdx] && p1Name) {
      homeSquad.starters[playerSlotIdx].name = p1Name.split(' ')[0];
      homeSquad.starters[playerSlotIdx].fullName = p1Name;
    }
    homeSquad.starters.concat(homeSquad.bench).forEach((p) => usedIds.add(p.charId));
    const awaySquad = build16SquadFromCast({
      trainerChar: awayTrainer,
      starChar: evilDuo?.[1] || null,
      excludeIds: usedIds,
      team: 'away',
      formationKey: awayFormation,
      mmrBoost: (enemyMmr - 1000) / 300
    });

    match = {
      phase: 'playing', // 'playing' | 'goal_celebration' | 'fulltime'
      clockSec: 0,
      matchRealSeconds,
      homeScore: 0,
      awayScore: 0,
      homeKit,
      awayKit,
      stadium,
      homeTrainer: { char: homeTrainer, ...deriveAppearanceFromChar(homeTrainer, 1), x: -8, z: -PITCH_HALF_Z - 2.6, gestureT: 0 },
      awayTrainer: { char: awayTrainer, ...deriveAppearanceFromChar(awayTrainer, 4), x: 8, z: -PITCH_HALF_Z - 2.6, gestureT: 0 },
      referee: { x: 0, z: -8, yaw: 0, runPhase: 0 },
      homeFormation,
      awayFormation,
      homeMentality: 'balanced',
      awayMentality: 'balanced',
      homePlayers: homeSquad.starters,
      homeBench: homeSquad.bench,
      awayPlayers: awaySquad.starters,
      awayBench: awaySquad.bench,
      homeSubsUsed: 0,
      awaySubsUsed: 0,
      maxSubs: 5,
      autoSubEnabled,
      activeShout: null, // { id, label, timer }
      shoutCooldowns: {},
      tacticalDirective: null, // { kind: 'flank'|'cross_box'|'press', timer }
      pitchRadioBanner: null,  // { player, text, shortTag, team, timer }
      nextAutoPitchCallT: 2.8,
      subBanner: null,   // { team, inPlayer, outPlayer, timer }
      goalBanner: null,  // { team, scorer, minute, timer }
      camMode: playMode === 'trainer' ? 2 : 0, // 0=Broadcast 3D, 1=Pro Behind, 2=Touchline Trainer Cam
      camPos: [0, 26, 42],
      camTgt: [0, 1, 0],
      camPos2: [0, 26, 42],
      camTgt2: [0, 1, 0],
      controlledIdx: clamp(playerSlotIdx, 1, 10), // STRICTLY LOCKED TO YOUR SINGLE CHARACTER — NEVER SWITCHES!
      p2ControlledIdx: clamp(playerSlotIdx, 1, 10) === 9 ? 8 : 9, // Locked P2 Teammate Footballer for Xbox Splitscreen!
      callPassT: 0,
      shotCharge: 0,
      chargingShot: false,
      ball: {
        x: 0, y: 0.35, z: 0,
        vx: 0, vy: 0, vz: 0,
        spinX: 0, spinY: 0,
        owner: null,
        lastTouchTeam: 'home',
        lastTouchPlayer: null,
        pickupLock: 0
      },
      kickoffTeam: 'home',
      nextAutoSubCheck: 14,
      shotsHome: 0,
      shotsAway: 0,
      possHome: 1,
      possAway: 1,
      crowdExcitement: 0,
      finishSent: false
    };

    if (hype) hype.destroy();
    hype = createAllyHypeSession({
      allyName: homeTrainer?.name || 'Head Trainer',
      allyIcon: homeTrainer?.flag || '📋',
      allyCharId: homeTrainer?.id || null,
      enemyName: awayTrainer?.name || 'Rival Coach',
      enemyIcon: awayTrainer?.flag || '😈',
      enemyCharId: awayTrainer?.voiceCharId || awayTrainer?.id || null,
      enemies: evilDuo,
      isAiAlly: true,
      gameId: 'arcade_fifa_3d',
      announceStart: true
    });

    container.innerHTML = `
      <div class="aaa-studio-stage" style="display:flex;flex-direction:column;gap:6px;width:100%;max-width:1180px;margin:0 auto;">
        ${renderMgQolToolbarHtml({
          gameId: 'arcade_fifa_3d',
          title: '⚽ Velvet FIFA 3D (11v11 + Trainer)',
          showCoopBar: false,
          extraButtonsHtml: `
            <button type="button" class="btn btn-ghost btn-xs" id="fifa-cam-btn">🎥 Cam [C]</button>
            <button type="button" class="btn btn-gold btn-xs" id="fifa-sub-btn">🔁 Subs (5) [Tab]</button>
            <button type="button" class="btn btn-ghost btn-xs" id="fifa-mode-toggle">${playMode === 'trainer' ? '📋 Trainer Mode' : playMode === 'hybrid' ? '⭐ Hybrid' : '⚽ Pitch Mode'}</button>
          `
        })}

        <div style="position:relative;width:100%;aspect-ratio:16/9;max-height:66vh;border-radius:14px;overflow:hidden;border:1.5px solid rgba(56,189,248,0.5);background:#07121e;box-shadow:0 18px 50px rgba(0,0,0,0.65);">
          <canvas id="fifa-gl-canvas" width="1120" height="630" style="width:100%;height:100%;display:block;"></canvas>
          <canvas id="fifa-hud-canvas" width="1120" height="630" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"></canvas>
          <div id="fifa-sub-drawer" style="display:none;position:absolute;inset:8px;z-index:20;background:rgba(10,16,30,0.95);border:1.5px solid rgba(250,204,21,0.6);border-radius:12px;padding:12px;overflow-y:auto;"></div>
          <div id="fifa-ft-overlay" style="display:none;position:absolute;inset:0;z-index:25;background:rgba(8,12,24,0.86);backdrop-filter:blur(6px);align-items:center;justify-content:center;padding:16px;"></div>
          ${isPhone ? `
            <div style="position:absolute;left:12px;bottom:12px;z-index:12;display:flex;gap:6px;" id="fifa-touch-pad">
              <button type="button" class="btn btn-primary btn-sm" data-ftouch="pass">🤝 Pass</button>
              <button type="button" class="btn btn-gold btn-sm" data-ftouch="shoot">⚽ Shoot</button>
              <button type="button" class="btn btn-ghost btn-sm" data-ftouch="through">🎯 Lob</button>
            </div>
          ` : ''}
        </div>

        <!-- LIVE TRAINER & ON-PITCH PLAYER CALLS BAR -->
        <div class="mini-card between" style="padding:7px 10px;gap:8px;flex-wrap:wrap;background:rgba(14,22,40,0.92);border-color:rgba(250,204,21,0.42);">
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-gold" style="font-size:0.66rem;">📋 ${esc(homeTrainer?.flag || '')} ${esc((homeTrainer?.name || 'Coach').split(' ')[0])} CALLS:</span>
            ${TRAINER_SHOUTS.map((sh) => `
              <button type="button" class="btn btn-ghost btn-xs" data-fifa-shout="${sh.id}" title="${esc(sh.desc)}">[${sh.key}] ${sh.icon} ${esc(sh.label)}</button>
            `).join('')}
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-emerald" style="font-size:0.66rem;">🗣️ PITCH CALLS:</span>
            <button type="button" class="btn btn-ghost btn-xs" data-fifa-pcall="pass_me" title="Shout for a pass from your teammate right now!">[5] 📣 Pass Me</button>
            <button type="button" class="btn btn-ghost btn-xs" data-fifa-pcall="flank_ready" title="Order wingers & fullbacks to overlap down the flank!">[6] ⚡ Flank Run</button>
            <button type="button" class="btn btn-ghost btn-xs" data-fifa-pcall="cross_box" title="Call teammates into the penalty box for a cross!">[7] 🎯 Cross Box</button>
            <button type="button" class="btn btn-ghost btn-xs" data-fifa-pcall="defend_press" title="Call teammates to press the opposition high!">[8] 🔥 High Press</button>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <select id="fifa-live-form" style="background:#0f172a;color:#fef08a;border:1px solid rgba(250,204,21,0.45);border-radius:7px;padding:3px 7px;font-size:0.72rem;font-weight:700;">
              ${Object.entries(FORMATIONS).map(([fk, fv]) => `<option value="${fk}" ${fk === homeFormation ? 'selected' : ''}>📐 ${esc(fv.label)}</option>`).join('')}
            </select>
            <select id="fifa-live-ment" style="background:#0f172a;color:#93c5fd;border:1px solid rgba(56,189,248,0.45);border-radius:7px;padding:3px 7px;font-size:0.72rem;font-weight:700;">
              ${MENTALITIES.map((mt) => `<option value="${mt.id}" ${mt.id === 'balanced' ? 'selected' : ''}>${esc(mt.label)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-primary btn-xs" id="fifa-quick-sub-btn" title="Trainer immediately subs the most fatigued player for the best fresh bench star!">⚡ Smart Sub</button>
          </div>
        </div>
      </div>
    `;

    const glCanvas = container.querySelector('#fifa-gl-canvas');
    const hudCanvas = container.querySelector('#fifa-hud-canvas');
    const hudCtx = hudCanvas.getContext('2d');

    // Initialize WebGL 3D GPU Engine + Procedural FIFA Stadium Textures!
    glEngine = new VelvetWebGL3D(glCanvas);
    glEngine.setEnvironment(stadium.env);
    glEngine.uploadCanvasTexture('pitch', createFifaPitchCanvasTexture(), { repeat: false });
    glEngine.uploadCanvasTexture('ball', createSoccerBallCanvasTexture(), { repeat: true });

    // Toolbar binding
    if (typeof unbindToolbar === 'function') { try { unbindToolbar(); } catch {} }
    unbindToolbar = bindMgQolToolbar(container, {
      gameId: 'arcade_fifa_3d',
      title: 'Velvet FIFA 3D (11v11)',
      onPauseChange: (p) => { paused = p; },
      onRestart: () => startLiveMatch(),
      onQuit: () => {
        cleanupFifa3d();
        document.querySelector('[data-close-modal]')?.click();
      }
    });

    // Live UI listeners
    container.querySelector('#fifa-cam-btn')?.addEventListener('click', () => {
      match.camMode = (match.camMode + 1) % 3;
      audio.playClick();
    });
    container.querySelector('#fifa-sub-btn')?.addEventListener('click', () => {
      subDrawerOpen = !subDrawerOpen;
      renderSubDrawer();
      audio.playClick();
    });
    container.querySelector('#fifa-mode-toggle')?.addEventListener('click', (ev) => {
      playMode = playMode === 'player' ? 'trainer' : playMode === 'trainer' ? 'hybrid' : 'player';
      if (playMode === 'trainer') match.camMode = 2;
      else if (match.camMode === 2) match.camMode = 0;
      ev.currentTarget.textContent = playMode === 'trainer' ? '📋 Trainer Mode' : playMode === 'hybrid' ? '⭐ Hybrid' : '⚽ Pitch Mode';
      audio.playClick();
    });
    container.querySelectorAll('[data-fifa-shout]').forEach((b) => b.addEventListener('click', () => {
      triggerTrainerShout(b.getAttribute('data-fifa-shout'));
    }));
    container.querySelectorAll('[data-fifa-pcall]').forEach((b) => b.addEventListener('click', () => {
      triggerPlayerPitchCall(b.getAttribute('data-fifa-pcall'));
    }));
    container.querySelector('#fifa-live-form')?.addEventListener('change', (ev) => {
      match.homeFormation = ev.target.value;
      match.homeTrainer.gestureT = 2.0;
      audio.playSpark();
      hype?.onGoodMove?.({ kind: 'tactic', customText: `Switching to ${FORMATIONS[match.homeFormation]?.label}! Hold your shape!` });
    });
    container.querySelector('#fifa-live-ment')?.addEventListener('change', (ev) => {
      match.homeMentality = ev.target.value;
      match.homeTrainer.gestureT = 2.0;
      audio.playClick();
    });
    container.querySelector('#fifa-quick-sub-btn')?.addEventListener('click', () => {
      performAutoSubstitution('home', { manual: true });
    });

    // Input State
    const keys = new Set();
    const onKeyDown = (e) => {
      if (destroyed || !match || match.phase === 'fulltime') return;
      const code = e.code;
      keys.add(code);
      if (code === 'KeyC') { match.camMode = (match.camMode + 1) % 3; audio.playClick(); }
      else if (code === 'Tab') { e.preventDefault(); subDrawerOpen = !subDrawerOpen; renderSubDrawer(); }
      else if (code === 'Digit1') triggerTrainerShout('demand_more');
      else if (code === 'Digit2') triggerTrainerShout('shoot_sight');
      else if (code === 'Digit3') triggerTrainerShout('tiki_taka');
      else if (code === 'Digit4') triggerTrainerShout('tight_marking');
      else if (code === 'Digit5') triggerPlayerPitchCall('pass_me');
      else if (code === 'Digit6') triggerPlayerPitchCall('flank_ready');
      else if (code === 'Digit7') triggerPlayerPitchCall('cross_box');
      else if (code === 'Digit8') triggerPlayerPitchCall('defend_press');
      else if (playMode !== 'trainer') {
        const myPlayer = match.homePlayers[match.controlledIdx];
        if (code === 'Space' || code === 'KeyL') {
          e.preventDefault();
          if (myPlayer && match.ball.owner === myPlayer) {
            match.chargingShot = true;
          } else {
            attemptPlayerTackle();
          }
        } else if (code === 'KeyJ' || code === 'KeyE' || code === 'KeyX') {
          if (myPlayer && match.ball.owner === myPlayer) executeControlledPass(false);
          else callForPassFromTeammate(false);
        } else if (code === 'KeyK' || code === 'KeyQ') {
          if (myPlayer && match.ball.owner === myPlayer) executeControlledPass(true);
          else callForPassFromTeammate(true);
        }
      }
    };
    const onKeyUp = (e) => {
      keys.delete(e.code);
      if ((e.code === 'Space' || e.code === 'KeyL') && match?.chargingShot) {
        releaseControlledShot();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    gamepad.clearFocus?.();
    gamepad.setMinigameHandler(
      (slot, btn) => {
        if (btn === 'PAUSE') container.querySelector('[data-xbox-menu-open], [data-mg-qol-pause]')?.click();
      },
      { consumeRb: true, suppressRightStickScroll: true }
    );
    keyCleanup = () => {
      gamepad.setMinigameHandler(null);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };

    container.querySelectorAll('[data-ftouch]').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.getAttribute('data-ftouch');
        const myPlayer = match.homePlayers[match.controlledIdx];
        if (act === 'pass') {
          if (myPlayer && match.ball.owner === myPlayer) executeControlledPass(false);
          else callForPassFromTeammate(false);
        } else if (act === 'through') {
          if (myPlayer && match.ball.owner === myPlayer) executeControlledPass(true);
          else if (match.ball.owner && match.ball.owner.team === 'home') callForPassFromTeammate(true);
          else attemptPlayerTackle();
        } else if (act === 'shoot') {
          if (myPlayer && match.ball.owner === myPlayer) {
            match.shotCharge = 0.72;
            releaseControlledShot();
          } else attemptPlayerTackle();
        }
      });
    });

    // Helper functions
    function getTeamFormationSlot(team, slotIdx) {
      const fKey = team === 'home' ? match.homeFormation : match.awayFormation;
      const form = FORMATIONS[fKey] || FORMATIONS['4-3-3'];
      return form.slots[slotIdx] || form.slots[0];
    }

    function getTeamMentality(team) {
      const mId = team === 'home' ? match.homeMentality : match.awayMentality;
      return MENTALITIES.find((m) => m.id === mId) || MENTALITIES[2];
    }

    function triggerTrainerShout(shoutId) {
      const sh = TRAINER_SHOUTS.find((s) => s.id === shoutId);
      if (!sh || !match || match.phase !== 'playing') return;
      const cdLeft = match.shoutCooldowns[shoutId] || 0;
      if (cdLeft > 0) { audio.playWarning(); return; }
      match.activeShout = { id: sh.id, icon: sh.icon, label: sh.label, timer: sh.dur };
      match.shoutCooldowns[shoutId] = sh.cd;
      match.homeTrainer.gestureT = 2.6;
      audio.playSpark();
      playCrowdRoar(0.85, 0.08);
      hype?.onGoodMove?.({ kind: 'big_play', forceFlirt: false, customText: sh.callout });
    }

    function executeSubstitution(team, starterIdx, benchIdx, { isAuto = false } = {}) {
      const starters = team === 'home' ? match.homePlayers : match.awayPlayers;
      const bench = team === 'home' ? match.homeBench : match.awayBench;
      const used = team === 'home' ? match.homeSubsUsed : match.awaySubsUsed;
      if (used >= match.maxSubs) return false;
      const outP = starters[starterIdx];
      const inP = bench[benchIdx];
      if (!outP || !inP || outP.isGk || inP.subbedIn) return false;

      // Transfer tactical slot & pitch entry from touchline!
      inP.slotIdx = outP.slotIdx;
      inP.role = outP.role;
      inP.isGk = false;
      inP.stamina = 100;
      inP.x = clamp(outP.x, -16, 16);
      inP.z = -PITCH_HALF_Z + 0.8;
      inP.vx = 0; inP.vz = 4.5;
      inP.subbedIn = true;
      outP.subbedOut = true;
      outP.x = team === 'home' ? -14 : 14;
      outP.z = -PITCH_HALF_Z - 3.6;

      if (match.ball.owner === outP) match.ball.owner = null;
      starters[starterIdx] = inP;
      bench[benchIdx] = outP;
      if (team === 'home') {
        match.homeSubsUsed += 1;
        match.homeTrainer.gestureT = 3.2;
      } else {
        match.awaySubsUsed += 1;
        match.awayTrainer.gestureT = 3.2;
      }

      match.subBanner = {
        team,
        inPlayer: inP,
        outPlayer: outP,
        trainerName: team === 'home' ? match.homeTrainer.char?.name : match.awayTrainer.char?.name,
        isAuto,
        timer: 4.6
      };
      playStadiumWhistle('sub');
      playCrowdRoar(1.0, 0.09);
      const subBtn = container.querySelector('#fifa-sub-btn');
      if (subBtn && team === 'home') subBtn.textContent = `🔁 Subs (${match.maxSubs - match.homeSubsUsed}) [Tab]`;
      if (team === 'home') {
        hype?.onGoodMove?.({
          kind: 'good_move',
          customText: `Substitution! Fresh legs — ${inP.name} coming on for ${outP.name}! Go change this match!`
        });
      }
      if (subDrawerOpen) renderSubDrawer();
      return true;
    }

    function performAutoSubstitution(team, { manual = false } = {}) {
      const starters = team === 'home' ? match.homePlayers : match.awayPlayers;
      const bench = team === 'home' ? match.homeBench : match.awayBench;
      const used = team === 'home' ? match.homeSubsUsed : match.awaySubsUsed;
      if (used >= match.maxSubs) return false;

      // Find most fatigued outfield starter (NEVER auto-sub off the player's own locked character!)
      let worstIdx = -1;
      let worstStam = 999;
      starters.forEach((p, idx) => {
        if (p.isGk) return;
        if (team === 'home' && playMode !== 'trainer' && idx === match.controlledIdx) return;
        if (p.stamina < worstStam) {
          worstStam = p.stamina;
          worstIdx = idx;
        }
      });
      // In auto mode, only sub if starter is genuinely tired (< 58% stamina) or trailing late (< 72% after 60')
      const matchMin = (match.clockSec / match.matchRealSeconds) * 90;
      const trailing = team === 'home' ? match.homeScore < match.awayScore : match.awayScore < match.homeScore;
      const threshold = trailing && matchMin >= 55 ? 74 : 58;
      if (!manual && (worstIdx < 0 || worstStam > threshold)) return false;
      if (worstIdx < 0) return false;

      // Pick freshest highest-OVR available bench sub
      let bestBenchIdx = -1;
      let bestScore = -1;
      bench.forEach((bp, bi) => {
        if (bp.subbedOut || bp.subbedIn) return;
        const sc = bp.ovr + bp.pace * 0.3;
        if (sc > bestScore) { bestScore = sc; bestBenchIdx = bi; }
      });
      if (bestBenchIdx < 0) return false;
      return executeSubstitution(team, worstIdx, bestBenchIdx, { isAuto: !manual });
    }

    function renderSubDrawer() {
      const el = container.querySelector('#fifa-sub-drawer');
      if (!el) return;
      if (!subDrawerOpen) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      const subsLeft = match.maxSubs - match.homeSubsUsed;
      el.innerHTML = `
        <div class="between" style="margin-bottom:8px;">
          <div>
            <strong style="color:#fef08a;font-size:0.95rem;">📋 Trainer Substitution Board (${subsLeft} of ${match.maxSubs} Subs Left)</strong>
            <div class="dim" style="font-size:0.72rem;">Click a tired Starter on the left, then click a fresh Bench Sub on the right — or hit Smart Sub!</div>
          </div>
          <div class="row" style="gap:6px;">
            <button type="button" class="btn btn-gold btn-xs" id="fifa-drawer-smart-sub" ${subsLeft <= 0 ? 'disabled' : ''}>⚡ Instant Smart Sub</button>
            <button type="button" class="btn btn-ghost btn-xs" id="fifa-drawer-close">✕ Resume Pitch</button>
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="stack" style="gap:4px;">
            <strong style="font-size:0.76rem;color:#93c5fd;">🏃 On-Pitch Starting XI (Select Outfield Player to Sub Off)</strong>
            ${match.homePlayers.map((p, idx) => {
              const isLockedYou = playMode !== 'trainer' && idx === match.controlledIdx;
              const disabledSub = p.isGk || isLockedYou;
              return `
              <button type="button" class="mini-card between" data-sub-out="${idx}" ${disabledSub ? 'disabled' : ''} style="padding:5px 8px;cursor:${disabledSub ? 'not-allowed' : 'pointer'};border-color:${selectedStarterUid === p.uid ? '#facc15' : isLockedYou ? '#38bdf8' : 'rgba(255,255,255,0.12)'};background:${selectedStarterUid === p.uid ? 'rgba(250,204,21,0.2)' : 'rgba(15,23,42,0.75)'};">
                <span><strong>#${p.number} ${esc(p.flag)} ${esc(p.name)}</strong> <span class="tag" style="font-size:0.6rem;">${p.role}</span> ${isLockedYou ? '<span class="tag tag-gold" style="font-size:0.56rem;">⭐ YOU</span>' : ''} <span class="dim" style="font-size:0.66rem;">OVR ${p.ovr}</span></span>
                <span style="font-size:0.72rem;font-weight:800;color:${p.stamina < 45 ? '#fb7185' : p.stamina < 70 ? '#fde047' : '#4ade80'};">⚡ ${Math.round(p.stamina)}%</span>
              </button>`;
            }).join('')}
          </div>
          <div class="stack" style="gap:6px;">
            <strong style="font-size:0.76rem;color:#86efac;">🪑 Fresh Substitutes Bench (100% Stamina)</strong>
            ${match.homeBench.map((bp, bi) => `
              <button type="button" class="mini-card between" data-sub-in="${bi}" ${bp.subbedOut || subsLeft <= 0 ? 'disabled' : ''} style="padding:7px 9px;cursor:${bp.subbedOut || subsLeft <= 0 ? 'not-allowed' : 'pointer'};opacity:${bp.subbedOut ? 0.4 : 1};border-color:rgba(74,222,128,0.45);background:rgba(12,34,26,0.72);">
                <span><strong>#${bp.number} ${esc(bp.flag)} ${esc(bp.name)}</strong> <span class="tag tag-emerald" style="font-size:0.6rem;">${bp.role}</span> <span class="dim" style="font-size:0.68rem;">OVR ${bp.ovr} · PAC ${bp.pace}</span></span>
                <span style="font-size:0.72rem;font-weight:800;color:#4ade80;">${bp.subbedOut ? 'OFF' : '⚡ 100%'}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
      el.querySelector('#fifa-drawer-close')?.addEventListener('click', () => { subDrawerOpen = false; renderSubDrawer(); });
      el.querySelector('#fifa-drawer-smart-sub')?.addEventListener('click', () => { performAutoSubstitution('home', { manual: true }); });
      el.querySelectorAll('[data-sub-out]').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-sub-out'));
        selectedStarterUid = match.homePlayers[idx]?.uid || null;
        renderSubDrawer();
      }));
      el.querySelectorAll('[data-sub-in]').forEach((b) => b.addEventListener('click', () => {
        const bi = Number(b.getAttribute('data-sub-in'));
        let sIdx = match.homePlayers.findIndex((p) => p.uid === selectedStarterUid);
        if (sIdx < 0) {
          // Default to most tired outfield player if user clicked bench directly!
          let minS = 999;
          match.homePlayers.forEach((p, idx) => { if (!p.isGk && p.stamina < minS) { minS = p.stamina; sIdx = idx; } });
        }
        if (sIdx >= 0 && executeSubstitution('home', sIdx, bi, { isAuto: false })) {
          selectedStarterUid = null;
          subDrawerOpen = false;
          renderSubDrawer();
        }
      }));
    }

    function kickBall(player, targetX, targetZ, speed, loft = 0.0, spin = 0) {
      const b = match.ball;
      const dx = targetX - b.x;
      const dz = targetZ - b.z;
      const dist = Math.hypot(dx, dz) || 1;
      b.owner = null;
      b.lastTouchTeam = player.team;
      b.lastTouchPlayer = player;
      b.pickupLock = 0.22;
      b.vx = (dx / dist) * speed;
      b.vz = (dz / dist) * speed;
      b.vy = loft;
      b.spinY = spin;
      player.kickT = 1.0;
      playKickThump(clamp(speed / 36, 0.3, 1.0));
    }

    const PITCH_CALLOUTS = {
      pass_me: {
        short: '📣 PASS ME!',
        en: [
          "Pass me the ball! I'm wide open!",
          "Here! Play it to my feet, I've got space!",
          "Switch it to me — I'm completely unmarked!",
          "Give me the ball! Let's break their line!"
        ],
        de: [
          'Spiel ab! Ich bin komplett frei!',
          'Hier her! Pass in den Fuß, ich hab Platz!',
          'Verlager auf mich — keiner deckt mich!',
          'Gib mir den Ball! Jetzt geht’s ab!'
        ]
      },
      flank_ready: {
        short: '⚡ FLANK RUN!',
        en: [
          "Get ready to flank! I'm overlapping down the wing!",
          "Send me wide on the flank — tons of room out here!",
          "Hold it a second, I'm bombing down the touchline!",
          "Open up the flank! Overlap coming on the outside!"
        ],
        de: [
          'Bereit für die Flanke — ich überlaufe außen!',
          'Schick mich über den Flügel, ich hab riesig Platz!',
          'Warte kurz, ich ziehe außen an der Linie durch!',
          'Mach die Außenbahn auf — Überlappung kommt!'
        ]
      },
      cross_box: {
        short: '🎯 CROSS IT!',
        en: [
          "Whip the cross in! I'm attacking the far post!",
          "Float it into the box — I've got the header!",
          "Cut it back into the penalty area! I'm arriving now!",
          "Swing the cross in! Back post is wide open!"
        ],
        de: [
          'Flanke in den Strafraum! Ich geh auf den zweiten Pfosten!',
          'Bring den Ball hoch rein — ich mach den Kopfball!',
          'Flach in den Rückraum legen, ich lauf ein!',
          'Zieh die Flanke rein, hinten bin ich völlig frei!'
        ]
      },
      through_ball: {
        short: '🚀 THROUGH BALL!',
        en: [
          "Through ball! I'm beating the offside trap!",
          "Play it in behind — I'm sprinting past the defender!",
          "Thread the needle! Put it into the channel!"
        ],
        de: [
          'Steilpass in die Gasse — ich starte durch!',
          'Spiel tief hinter die Kette, ich bin schneller!',
          'Steck ihn durch die Lücke, ich geh drauf!'
        ]
      },
      shoot_now: {
        short: '🔥 SHOOT!',
        en: [
          "Take the shot! Smash it top corner!",
          "Hit it now! Keeper's off the line!",
          "You've got the angle — pull the trigger!"
        ],
        de: [
          'Schieß! Zieh einfach voll ab!',
          'Hau drauf — der Torwart steht zu weit vorn!',
          'Perfekter Winkel — rein in den Winkel damit!'
        ]
      },
      man_on: {
        short: '⚠️ MAN ON!',
        en: [
          "Man on! Watch your back!",
          "Turn quick — defender closing fast!",
          "Careful, pressure right behind you — one-touch pass!"
        ],
        de: [
          'Hintermann! Achtung, Druck im Rücken!',
          'Dreh dich schnell — Gegenspieler kommt von hinten!',
          'Vorsicht, direkt abspielen — er greift an!'
        ]
      },
      defend_press: {
        short: '🔥 PRESS!',
        en: [
          "Press them high! Cut off the passing lane!",
          "Drop back and track the winger!",
          "Squeeze the midfield — don't let them turn!",
          "Close them down right now! Win it back!"
        ],
        de: [
          'Hoch anlaufen! Passwege zustellen!',
          'Zurückfallen und den Flügel dichtmachen!',
          'Mittelfeld eng machen — nicht umdrehen lassen!',
          'Sofort draufgehen! Holen wir uns den Ball zurück!'
        ]
      },
      keeper_call: {
        short: '🧤 KEEPER!',
        en: [
          "Keeper's ball! Leave it to me!",
          "Push up the back line — I've got the box!"
        ],
        de: [
          'Torwart! Meiner — rausrücken!',
          'Kette vorschieben, ich hab den Strafraum!'
        ]
      }
    };

    let lastPitchCallVoiceTs = 0;

    function emitPitchCallout(player, callType, { isPlayerOrder = false } = {}) {
      if (!player || !match || match.phase !== 'playing') return;
      const spec = PITCH_CALLOUTS[callType] || PITCH_CALLOUTS.pass_me;
      const isDe = Boolean(player.char?.speaksGerman);
      const pool = isDe ? spec.de : spec.en;
      const line = pool[Math.floor(Math.random() * pool.length)];

      player.calloutText = spec.short;
      player.calloutTimer = 3.1;
      match.pitchRadioBanner = {
        player,
        text: line,
        shortTag: spec.short,
        team: player.team,
        timer: 3.6
      };

      const now = performance.now();
      if (isPlayerOrder || now - lastPitchCallVoiceTs >= 2600) {
        lastPitchCallVoiceTs = now;
        try {
          const charId = player.char?.id || (player.team === 'home' ? 'elena' : 'damien');
          const pan = player.team === 'home' ? rollVoicePan('ally') : rollVoicePan('enemy');
          voice.speak(charId, line, {
            fast: true,
            priority: isPlayerOrder ? VOICE_PRIORITY.HIGH : VOICE_PRIORITY.NORMAL,
            pan,
            queueTag: 'fifa_pitch_call'
          });
        } catch {}
      }
    }

    function triggerPlayerPitchCall(callType) {
      if (!match || match.phase !== 'playing') return;
      const myPlayer = match.homePlayers[match.controlledIdx] || match.homePlayers[9];
      if (!myPlayer) return;
      audio.playSpark?.();
      emitPitchCallout(myPlayer, callType, { isPlayerOrder: true });

      if (callType === 'pass_me') {
        callForPassFromTeammate(false, { silentCallout: true });
      } else if (callType === 'flank_ready') {
        match.tacticalDirective = { kind: 'flank', timer: 7.5 };
        // Also have a winger acknowledge the flank run!
        const winger = match.homePlayers.find((p) => p !== myPlayer && !p.isGk && /LW|RW|LM|RM|LB|RB/.test(p.role));
        if (winger) {
          winger.calloutText = '⚡ ON THE FLANK!';
          winger.calloutTimer = 3.4;
        }
      } else if (callType === 'cross_box') {
        match.tacticalDirective = { kind: 'cross_box', timer: 7.5 };
        const striker = match.homePlayers.find((p) => p !== myPlayer && !p.isGk && /ST|CF|CAM|RW|LW/.test(p.role));
        if (striker) {
          striker.calloutText = '🎯 CRASHING BOX!';
          striker.calloutTimer = 3.4;
        }
      } else if (callType === 'defend_press') {
        match.tacticalDirective = { kind: 'press', timer: 7.5 };
      }
    }

    function maybeTriggerAutoPitchCallout() {
      if (!match || match.phase !== 'playing') return;
      const b = match.ball;
      const myPlayer = match.homePlayers[match.controlledIdx];
      const owner = b.owner;

      if (owner && owner.team === 'home') {
        // 1. Defender right behind carrier -> teammate yells MAN ON!
        const closeOpp = match.awayPlayers.find((o) => Math.hypot(o.x - owner.x, o.z - owner.z) < 5.0);
        if (closeOpp && Math.random() < 0.45) {
          const warner = match.homePlayers.find((p) => p !== owner && !p.isGk && Math.hypot(p.x - owner.x, p.z - owner.z) < 22);
          if (warner) { emitPitchCallout(warner, 'man_on'); return; }
        }
        // 2. Carrier wide near the touchline in attacking half -> striker calls for a CROSS INTO THE BOX!
        if (owner.x > 10 && Math.abs(owner.z) > 11) {
          const boxTarget = match.homePlayers.find((p) => p !== owner && !p.isGk && /ST|CF|CAM|RW|LW/.test(p.role));
          if (boxTarget) { emitPitchCallout(boxTarget, 'cross_box'); return; }
        }
        // 3. Carrier in shooting range -> teammate shouts SHOOT!
        if (owner.x > 26 && Math.abs(owner.z) < 14 && Math.random() < 0.45) {
          const hypeMate = match.homePlayers.find((p) => p !== owner && !p.isGk && p.x > 10);
          if (hypeMate) { emitPitchCallout(hypeMate, 'shoot_now'); return; }
        }
        // 4. Winger ready to overlap on the flank -> shouts GET READY TO FLANK!
        const flanker = match.homePlayers.find((p) => p !== owner && !p.isGk && /LW|RW|LM|RM|LB|RB/.test(p.role) && Math.abs(p.z) > 10);
        if (flanker && Math.random() < 0.48) {
          emitPitchCallout(flanker, 'flank_ready');
          return;
        }
        // 5. Open forward teammate asks for PASS or THROUGH BALL!
        const openForward = match.homePlayers
          .filter((p) => p !== owner && !p.isGk && p.x > owner.x - 4)
          .sort((a, c) => c.x - a.x)[0];
        if (openForward) {
          emitPitchCallout(openForward, openForward.x > owner.x + 7 ? 'through_ball' : 'pass_me');
          return;
        }
      } else if (owner && owner.team === 'away') {
        // Mix of Home defensive calls & Away attacking calls!
        if (Math.random() < 0.58) {
          if (b.x < -28 && Math.random() < 0.35 && match.homePlayers[0]) {
            emitPitchCallout(match.homePlayers[0], 'keeper_call');
            return;
          }
          const defender = match.homePlayers.find((p) => !p.isGk && p !== myPlayer && /CB|CDM|LB|RB|CM/.test(p.role));
          if (defender) { emitPitchCallout(defender, 'defend_press'); return; }
        } else {
          const awayCaller = match.awayPlayers.find((p) => p !== owner && !p.isGk && /LW|RW|ST|CAM/.test(p.role));
          if (awayCaller) {
            emitPitchCallout(awayCaller, Math.abs(awayCaller.z) > 11 ? 'flank_ready' : 'pass_me');
            return;
          }
        }
      }
    }

    function callForPassFromTeammate(isLob = false, { silentCallout = false } = {}) {
      const myPlayer = match.homePlayers[match.controlledIdx];
      if (!myPlayer) return;
      match.callPassT = 1.1;
      if (!silentCallout) {
        emitPitchCallout(myPlayer, isLob ? 'through_ball' : 'pass_me', { isPlayerOrder: true });
      }
      const carrier = match.ball.owner;
      if (!carrier || carrier.team !== 'home' || carrier === myPlayer) {
        // Off-ball wave / call out without switching away from your single character!
        audio.playClick?.();
        return;
      }
      const lead = isLob ? 5.2 : 2.2;
      const tx = clamp(myPlayer.x + myPlayer.vx * 0.48 + lead, -PITCH_HALF_X + 2, PITCH_HALF_X - 2);
      const tz = clamp(myPlayer.z + myPlayer.vz * 0.48, -PITCH_HALF_Z + 2, PITCH_HALF_Z - 2);
      const speed = isLob ? 26 : 24;
      kickBall(carrier, tx, tz, speed, isLob ? 8.2 : 0.7, 0);
      audio.playSpark?.();
    }

    function executeControlledPass(isLob = false) {
      const myPlayer = match.homePlayers[match.controlledIdx];
      const p = match.ball.owner;
      if (!p || !myPlayer || p !== myPlayer) return;
      const dirX = Math.sin(p.yaw);
      const dirZ = Math.cos(p.yaw);
      let bestMate = null;
      let bestScore = -1e9;
      match.homePlayers.forEach((m) => {
        if (m === p || m.isGk) return;
        const dx = m.x - p.x;
        const dz = m.z - p.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 4 || dist > 48) return;
        const align = (dx * dirX + dz * dirZ) / dist;
        const sc = align * 30 - Math.abs(dist - 18) * 0.45 + (m.x > p.x ? 6 : 0);
        if (sc > bestScore) { bestScore = sc; bestMate = m; }
      });
      const lead = isLob ? 5.5 : 2.5;
      const tx = bestMate ? bestMate.x + bestMate.vx * 0.45 + lead : p.x + dirX * 18;
      const tz = bestMate ? bestMate.z + bestMate.vz * 0.45 : p.z + dirZ * 18;
      const speed = isLob ? 25 : 23;
      kickBall(p, tx, tz, speed, isLob ? 8.5 : 0.8, 0);
      // STRICT SINGLE-CHARACTER LOCK: NEVER switch controlledIdx after passing!
    }

    function releaseControlledShot() {
      const myPlayer = match.homePlayers[match.controlledIdx];
      const p = match.ball.owner;
      const charge = clamp(match.shotCharge, 0.25, 1.0);
      match.chargingShot = false;
      match.shotCharge = 0;
      if (!p || !myPlayer || p !== myPlayer) return;
      const aimZ = clamp(Math.cos(p.yaw) * 4.5 + (Math.random() - 0.5) * 1.4, -GOAL_HALF_Z + 0.6, GOAL_HALF_Z - 0.6);
      const speed = 26 + charge * 15;
      const loft = 3.2 + charge * 5.2;
      kickBall(p, PITCH_HALF_X + 3, aimZ, speed, loft, (Math.random() - 0.5) * 5.5);
      match.shotsHome += 1;
    }

    function attemptPlayerTackle() {
      const p = match.homePlayers[match.controlledIdx];
      if (!p || p.tackleCd > 0) return;
      p.tackleCd = 0.7;
      p.kickT = 0.9;
      const b = match.ball;
      const d = Math.hypot(p.x - b.x, p.z - b.z);
      if (d < 3.4) {
        b.owner = p;
        b.lastTouchTeam = 'home';
        b.lastTouchPlayer = p;
        b.pickupLock = 0.25;
        playKickThump(0.5);
      }
    }

    function resetPositionsForKickoff(kickTeam = 'home') {
      match.ball.x = 0; match.ball.y = 0.35; match.ball.z = 0;
      match.ball.vx = 0; match.ball.vy = 0; match.ball.vz = 0;
      match.ball.owner = null;
      match.ball.pickupLock = 0.35;
      [match.homePlayers, match.awayPlayers].forEach((teamArr) => {
        teamArr.forEach((p) => {
          const slot = getTeamFormationSlot(p.team, p.slotIdx);
          const dir = p.team === 'home' ? 1 : -1;
          p.x = slot.x * PITCH_HALF_X * 0.52 * dir - (p.team === 'home' ? 4 : -4);
          if (p.isGk) p.x = -0.92 * PITCH_HALF_X * dir;
          p.z = slot.z * PITCH_HALF_Z * 0.82 * dir;
          p.vx = 0; p.vz = 0;
          p.celebrateT = 0;
          p.diveT = 0; p.diveSide = 0;
        });
      });
      const kicker = (kickTeam === 'home' ? match.homePlayers : match.awayPlayers)[9];
      if (kicker) {
        kicker.x = kickTeam === 'home' ? -0.9 : 0.9;
        kicker.z = 0;
        match.ball.owner = kicker;
      }
      playStadiumWhistle('kickoff');
    }

    function scoreGoal(scoringTeam) {
      if (match.phase !== 'playing') return;
      const scorer = match.ball.lastTouchPlayer || (scoringTeam === 'home' ? match.homePlayers[9] : match.awayPlayers[9]);
      if (scoringTeam === 'home') match.homeScore += 1;
      else match.awayScore += 1;
      if (scorer) {
        scorer.goals += 1;
        scorer.rating = Math.min(10, scorer.rating + 1.1);
        scorer.celebrateT = 3.2;
      }
      const teamArr = scoringTeam === 'home' ? match.homePlayers : match.awayPlayers;
      teamArr.forEach((p) => { if (!p.isGk) p.celebrateT = 2.6; });
      const minute = Math.min(90, Math.max(1, Math.round((match.clockSec / match.matchRealSeconds) * 90)));
      match.goalBanner = { team: scoringTeam, scorer, minute, timer: 3.2 };
      match.phase = 'goal_celebration';
      match.kickoffTeam = scoringTeam === 'home' ? 'away' : 'home';
      match.crowdExcitement = 1.0;

      playCrowdRoar(2.4, 0.24);
      if (scoringTeam === 'home') {
        audio.playSuccess?.();
        screenAuraFlash?.('gold');
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 36);
        match.homeTrainer.gestureT = 3.5;
        hype?.onDamage?.({ amount: 12, isFace: true, sourceName: scorer?.name || 'Striker' });
      } else {
        audio.playWarning?.();
        screenPunch?.();
        match.awayTrainer.gestureT = 3.5;
        hype?.onPlayerHurt?.({ amount: 10, myHp: 50, myMaxHp: 100, sourceName: scorer?.name || 'Rival' });
      }
    }

    function finishFullTime() {
      if (match.phase === 'fulltime') return;
      match.phase = 'fulltime';
      playStadiumWhistle('fulltime');
      playCrowdRoar(2.2, 0.18);
      const won = match.homeScore > match.awayScore || (match.homeScore === match.awayScore && match.shotsHome >= match.shotsAway);
      const draw = match.homeScore === match.awayScore;
      recordMatchStreakOutcome('arcade_fifa_3d', Boolean(won));
      if (won) {
        hype?.onVictory?.();
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.38, 42);
      } else {
        hype?.onDefeat?.();
      }

      const ftEl = container.querySelector('#fifa-ft-overlay');
      if (ftEl) {
        ftEl.style.display = 'flex';
        const possPct = Math.round((match.possHome / Math.max(1, match.possHome + match.possAway)) * 100);
        ftEl.innerHTML = `
          <div class="mini-card stack" style="max-width:560px;width:100%;text-align:center;gap:10px;padding:18px;border-color:${won ? '#facc15' : '#fb7185'};background:rgba(12,18,34,0.96);">
            <div style="font-size:2rem;">${won ? '🏆⚽✨' : draw ? '🤝⚽' : '💔🏟️'}</div>
            <h2 style="margin:0;">${won ? 'FULL-TIME VICTORY!' : draw ? 'FULL-TIME DRAW (PENALTIES WON!)' : 'FULL-TIME DEFEAT'}</h2>
            <div style="font-size:2rem;font-weight:900;color:#fef08a;">${esc(match.homeKit.badge)} ${match.homeScore} — ${match.awayScore} ${esc(match.awayKit.badge)}</div>
            <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;font-size:0.76rem;">
              <span class="tag tag-gold">🎯 Shots: ${match.shotsHome} vs ${match.shotsAway}</span>
              <span class="tag tag-emerald">⚽ Possession: ${possPct}%</span>
              <span class="tag tag-violet">🔁 Subs Used: ${match.homeSubsUsed} vs ${match.awaySubsUsed}</span>
            </div>
            ${renderAiFlirtBannerCardHtml({ mode: won ? 'victory' : 'defeat', compact: true })}
            <div class="row" style="justify-content:center;gap:8px;margin-top:4px;flex-wrap:wrap;">
              <button type="button" class="btn btn-gold btn-sm" id="fifa-rematch-btn" title="Same club, role & formation · Next stadium, new rival club & new random AI partner!">🔁 Requeue (Same Squad · New Foe)</button>
              <button type="button" class="btn btn-primary btn-sm" id="fifa-setup-btn">📋 Change Role / Squad</button>
              <button type="button" class="btn btn-ghost btn-sm" id="fifa-complete-btn">✓ Claim MMR &amp; Finish</button>
            </div>
          </div>
        `;
        ftEl.querySelector('#fifa-rematch-btn')?.addEventListener('click', () => requeueSameSquad());
        ftEl.querySelector('#fifa-setup-btn')?.addEventListener('click', () => renderLobby());
        ftEl.querySelector('#fifa-complete-btn')?.addEventListener('click', () => {
          if (!match.finishSent && typeof onComplete === 'function') {
            match.finishSent = true;
            const score = clamp(won ? 76 + (match.homeScore - match.awayScore) * 7 : 44 + match.homeScore * 6, 30, 100);
            onComplete({
              pct: score,
              grade: gradeFromScore(score),
              won,
              teamMmr: baseMmr,
              opponentMmr: enemyMmr,
              alreadyVoicedOutcome: true,
              outcomeSummary: `Velvet FIFA 3D 11v11 (${playMode === 'trainer' ? 'Trainer Mode' : 'On-Pitch'}): ${match.homeKit.name} ${match.homeScore}-${match.awayScore} ${match.awayKit.name} (${match.homeSubsUsed} subs).`
            });
          } else {
            document.querySelector('[data-close-modal]')?.click();
          }
        });
      }
    }

    // =========================================================================
    // SIMULATION UPDATE (60FPS 22-PLAYER POSITIONAL AI + BALL PHYSICS!)
    // =========================================================================
    function updateMatch(dt) {
      if (paused || subDrawerOpen || !match || match.phase === 'fulltime') return;

      // Update timers
      Object.keys(match.shoutCooldowns).forEach((k) => {
        if (match.shoutCooldowns[k] > 0) match.shoutCooldowns[k] = Math.max(0, match.shoutCooldowns[k] - dt);
      });
      if (match.activeShout) {
        match.activeShout.timer -= dt;
        if (match.activeShout.timer <= 0) match.activeShout = null;
      }
      if (match.subBanner) {
        match.subBanner.timer -= dt;
        if (match.subBanner.timer <= 0) match.subBanner = null;
      }
      if (match.homeTrainer.gestureT > 0) match.homeTrainer.gestureT = Math.max(0, match.homeTrainer.gestureT - dt);
      if (match.awayTrainer.gestureT > 0) match.awayTrainer.gestureT = Math.max(0, match.awayTrainer.gestureT - dt);
      if (match.callPassT > 0) match.callPassT = Math.max(0, match.callPassT - dt);
      if (match.tacticalDirective) {
        match.tacticalDirective.timer -= dt;
        if (match.tacticalDirective.timer <= 0) match.tacticalDirective = null;
      }
      if (match.pitchRadioBanner) {
        match.pitchRadioBanner.timer -= dt;
        if (match.pitchRadioBanner.timer <= 0) match.pitchRadioBanner = null;
      }
      [...match.homePlayers, ...match.awayPlayers].forEach((p) => {
        if (p.calloutTimer > 0) p.calloutTimer = Math.max(0, p.calloutTimer - dt);
      });
      match.nextAutoPitchCallT -= dt;
      if (match.nextAutoPitchCallT <= 0) {
        match.nextAutoPitchCallT = 3.6 + Math.random() * 1.9;
        maybeTriggerAutoPitchCallout();
      }
      match.crowdExcitement = Math.max(0, match.crowdExcitement - dt * 0.35);

      if (match.phase === 'goal_celebration') {
        if (match.goalBanner) {
          match.goalBanner.timer -= dt;
          [...match.homePlayers, ...match.awayPlayers].forEach((p) => {
            if (p.celebrateT > 0) { p.celebrateT -= dt; p.runPhase += dt * 11; }
          });
          if (match.goalBanner.timer <= 0) {
            match.goalBanner = null;
            match.phase = 'playing';
            resetPositionsForKickoff(match.kickoffTeam);
          }
        }
        return;
      }

      // Advance match clock
      match.clockSec += dt;
      if (match.clockSec >= match.matchRealSeconds) {
        finishFullTime();
        return;
      }

      // Automatic Substitutions check (BOTH Trainers monitor stamina & scoreline!)
      match.nextAutoSubCheck -= dt;
      if (match.nextAutoSubCheck <= 0) {
        match.nextAutoSubCheck = 11;
        if (match.autoSubEnabled) performAutoSubstitution('home', { isAuto: true });
        performAutoSubstitution('away', { isAuto: true });
        // Opponent AI Trainer adapts mentality when trailing late!
        const min = (match.clockSec / match.matchRealSeconds) * 90;
        if (match.awayScore < match.homeScore && min > 52) match.awayMentality = 'ultra_attack';
        else if (match.awayScore > match.homeScore && min > 72) match.awayMentality = 'park_bus';
        else match.awayMentality = 'balanced';
      }

      const b = match.ball;
      if (b.pickupLock > 0) b.pickupLock = Math.max(0, b.pickupLock - dt);
      if (b.owner?.team === 'home') match.possHome += dt;
      else if (b.owner?.team === 'away') match.possAway += dt;

      // Shot charging (only while YOUR locked character has the ball!)
      const myLockedPlayer = playMode !== 'trainer' ? match.homePlayers[match.controlledIdx] : null;
      if (match.chargingShot) {
        if (!myLockedPlayer || b.owner !== myLockedPlayer) {
          match.chargingShot = false;
          match.shotCharge = 0;
        } else {
          match.shotCharge = Math.min(1.0, match.shotCharge + dt * 1.45);
          if (match.shotCharge >= 1.0) releaseControlledShot();
        }
      }

      // STRICT SINGLE-CHARACTER BE-A-PRO MODE:
      // You ALWAYS stay on your single locked character (match.controlledIdx) — NEVER switch!
      // All other 10 home teammates + 11 opponents play autonomously like real footballers.

      // Update ALL 22 Players (11 Home + 11 Away)
      const allPlayers = [...match.homePlayers, ...match.awayPlayers];
      const homeAiOutfield = playMode !== 'trainer'
        ? match.homePlayers.filter((_, idx) => idx !== match.controlledIdx)
        : match.homePlayers;
      const homeChaser = findClosestOutfield(homeAiOutfield, b.x, b.z);
      const awayChaser = findClosestOutfield(match.awayPlayers, b.x, b.z);

      // Read Gamepad + Keyboard input for human-controlled single footballer
      let moveX = 0, moveZ = 0, sprinting = false;
      if (playMode !== 'trainer') {
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveZ += 1;
        if (keys.has('KeyW') || keys.has('ArrowUp')) moveZ -= 1;
        sprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
        const pad = gamepad.getLivePad ? gamepad.getLivePad(0) : null;
        if (pad && pad.connected) {
          if (Math.abs(pad.lx) > 0.14) moveX = pad.lx;
          if (Math.abs(pad.ly) > 0.14) moveZ = pad.ly;
          if (pad.rtVal > 0.3 || pad.rt) sprinting = true;
          if (pad.a && !match._padPrevA) {
            if (myLockedPlayer && match.ball.owner === myLockedPlayer) executeControlledPass(false);
            else callForPassFromTeammate(false);
          }
          if (pad.y && !match._padPrevY) {
            if (myLockedPlayer && match.ball.owner === myLockedPlayer) executeControlledPass(true);
            else callForPassFromTeammate(true);
          }
          if (pad.b) {
            if (myLockedPlayer && match.ball.owner === myLockedPlayer) match.chargingShot = true;
            else if (!match._padPrevB) attemptPlayerTackle();
          } else if (match._padPrevB && match.chargingShot) {
            releaseControlledShot();
          }
          if (pad.x && !match._padPrevX) attemptPlayerTackle();
          if (pad.rb && !match._padPrevRb) { match.camMode = (match.camMode + 1) % 3; audio.playClick(); }
          if (pad.lb && !match._padPrevLb) performAutoSubstitution('home', { manual: true });
          match._padPrevA = pad.a; match._padPrevB = pad.b; match._padPrevX = pad.x;
          match._padPrevY = pad.y; match._padPrevLb = pad.lb; match._padPrevRb = pad.rb;
        }
      }

      // Read Gamepad + Keyboard input for P2 Splitscreen locked teammate footballer!
      const splitActive = isXboxSplitscreenActive() && playMode !== 'trainer';
      let moveX2 = 0, moveZ2 = 0, sprinting2 = false;
      const p2LockedPlayer = splitActive ? match.homePlayers[match.p2ControlledIdx] : null;
      if (splitActive && p2LockedPlayer) {
        if (keys.has('KeyL')) moveX2 += 1;
        if (keys.has('KeyJ')) moveX2 -= 1;
        if (keys.has('KeyK')) moveZ2 += 1;
        if (keys.has('KeyI')) moveZ2 -= 1;
        const pad2 = readXboxSplitPad(1);
        if (pad2.connected) {
          if (Math.abs(pad2.lx) > 0.14) moveX2 = pad2.lx;
          if (Math.abs(pad2.ly) > 0.14) moveZ2 = pad2.ly;
          if (pad2.rt) sprinting2 = true;
          if ((pad2.a || pad2.b || pad2.x) && match.ball.owner === p2LockedPlayer) {
            const isShot = Boolean(pad2.b);
            const aimX = isShot ? PITCH_HALF_X : (myLockedPlayer?.x ?? PITCH_HALF_X * 0.5);
            const aimZ = isShot ? clamp(p2LockedPlayer.z * 0.25, -GOAL_HALF_Z + 1, GOAL_HALF_Z - 1) : (myLockedPlayer?.z ?? 0);
            const dx = aimX - p2LockedPlayer.x;
            const dz = aimZ - p2LockedPlayer.z;
            const d = Math.hypot(dx, dz) || 1;
            const spd = isShot ? 34 : 23;
            match.ball.owner = null;
            match.ball.vx = (dx / d) * spd;
            match.ball.vz = (dz / d) * spd;
            match.ball.vy = isShot ? 6.5 : 3.2;
            match.ball.pickupLock = 0.26;
            p2LockedPlayer.kickT = 1.0;
            audio.playSpark();
          }
        }
      }

      const homeMent = getTeamMentality('home');
      const awayMent = getTeamMentality('away');
      const shoutId = match.activeShout?.id || null;

      allPlayers.forEach((p, globalIdx) => {
        if (p.kickT > 0) p.kickT = Math.max(0, p.kickT - dt * 3.4);
        if (p.tackleCd > 0) p.tackleCd = Math.max(0, p.tackleCd - dt);
        if (p.diveT > 0) { p.diveT = Math.max(0, p.diveT - dt * 1.8); if (p.diveT <= 0) p.diveSide = 0; }

        const isHome = p.team === 'home';
        const dir = isHome ? 1 : -1;
        const ment = isHome ? homeMent : awayMent;
        const isHumanControlled = playMode !== 'trainer' && isHome && match.homePlayers[match.controlledIdx] === p;
        const isP2HumanControlled = splitActive && isHome && match.homePlayers[match.p2ControlledIdx] === p;
        const stamFactor = 0.72 + 0.28 * (p.stamina / 100);
        const shoutPace = isHome && shoutId === 'demand_more' ? 1.18 : 1.0;
        const aiSkill = isHome ? 1.04 : (0.86 + aiProf.skill * 0.28);
        const maxSpd = (7.4 + (p.pace - 70) * 0.115) * stamFactor * shoutPace * ((isHumanControlled || isP2HumanControlled) ? 1.08 : aiSkill);

        let tx = p.x, tz = p.z, wantSpeed = 0;

        if (isHumanControlled || isP2HumanControlled) {
          const mxIn = isP2HumanControlled ? moveX2 : moveX;
          const mzIn = isP2HumanControlled ? moveZ2 : moveZ;
          const spIn = isP2HumanControlled ? sprinting2 : sprinting;
          const mag = Math.hypot(mxIn, mzIn);
          if (mag > 0.08) {
            const nx = mxIn / mag;
            const nz = mzIn / mag;
            const spd = maxSpd * (spIn ? 1.24 : 0.96);
            p.vx += (nx * spd - p.vx) * Math.min(1, dt * 11);
            p.vz += (nz * spd - p.vz) * Math.min(1, dt * 11);
            p.yaw = Math.atan2(p.vx, p.vz);
            if (spIn) p.stamina = Math.max(12, p.stamina - dt * 4.4);
          } else {
            p.vx *= 0.82; p.vz *= 0.82;
          }
        } else if (p.isGk) {
          // Goalkeeper tracks ball across goal mouth & dives for incoming shots!
          const goalX = -dir * (PITCH_HALF_X - 2.6);
          const targetZ = clamp(b.z * 0.48, -GOAL_HALF_Z + 0.8, GOAL_HALF_Z - 0.8);
          const dx = goalX - p.x;
          const dz = targetZ - p.z;
          p.vx = clamp(dx * 5, -7, 7);
          p.vz = clamp(dz * 5.8, -8.8, 8.8);
          p.yaw = Math.atan2(b.x - p.x, b.z - p.z);
          // Dive save attempt if fast shot approaches!
          const ballDist = Math.hypot(b.x - p.x, b.z - p.z);
          if (!b.owner && ballDist < 5.2 && Math.sign(b.vx) === -dir && Math.abs(b.vx) > 12) {
            p.diveSide = b.z > p.z ? 1 : -1;
            p.diveT = 1.0;
            if (ballDist < 2.8 && b.y < 2.9 && Math.random() < 0.68) {
              // Dramatic GK fingertip parry!
              b.vx = dir * 16;
              b.vz = (Math.random() - 0.5) * 14;
              b.vy = 4.5;
              b.pickupLock = 0.25;
              playKickThump(0.8);
              playCrowdRoar(0.9, 0.11);
            }
          }
        } else {
          // Smart 11v11 Outfield AI!
          const slot = getTeamFormationSlot(p.team, p.slotIdx);
          const teamHasBall = b.owner?.team === p.team;
          const ballShiftX = clamp(b.x / PITCH_HALF_X, -0.8, 0.8) * 18;
          const pushX = (ment.push + (teamHasBall ? 0.14 : -0.10)) * PITCH_HALF_X * dir;

          tx = clamp(slot.x * PITCH_HALF_X * 0.88 * dir + ballShiftX * 0.62 + pushX, -PITCH_HALF_X + 4, PITCH_HALF_X - 4);
          tz = clamp(slot.z * PITCH_HALF_Z * 0.86 * dir + b.z * 0.22, -PITCH_HALF_Z + 2.5, PITCH_HALF_Z - 2.5);

          // Honor active Home Pitch Tactical Calls (Flank Run / Cross Into Box / High Press)!
          const dirTact = isHome ? match.tacticalDirective?.kind : null;
          if (dirTact === 'flank' && /LW|RW|LM|RM|LB|RB/.test(p.role)) {
            tx = clamp(tx + 14, -PITCH_HALF_X + 5, PITCH_HALF_X - 4);
            tz = (slot.z >= 0 ? 1 : -1) * (PITCH_HALF_Z - 3.5);
          } else if (dirTact === 'cross_box' && /ST|CF|CAM|RW|LW/.test(p.role)) {
            tx = clamp(PITCH_HALF_X - 10, -PITCH_HALF_X + 5, PITCH_HALF_X - 4);
            tz = clamp(slot.z * 9, -8, 8);
          } else if (dirTact === 'press' && !teamHasBall) {
            tx = clamp(tx + 10, -PITCH_HALF_X + 5, PITCH_HALF_X - 4);
          }

          const isChaser = (isHome && p === homeChaser) || (!isHome && p === awayChaser);
          if (b.owner === p) {
            // AI Ball Carrier: Dribble toward enemy goal, pass to open forward mate, or shoot!
            const enemyGoalX = dir * PITCH_HALF_X;
            const distToGoal = Math.hypot(enemyGoalX - p.x, 0 - p.z);
            tx = enemyGoalX;
            tz = clamp(p.z * 0.7, -10, 10);
            wantSpeed = maxSpd * 0.94;

            const shootRange = (21 + (p.shooting - 75) * 0.35) * ment.shootBias * (isHome && shoutId === 'shoot_sight' ? 1.32 : 1.0);
            const passRate = (isHome && shoutId === 'tiki_taka' ? 0.055 : 0.022) * (dt * 60);
            const opponents = isHome ? match.awayPlayers : match.homePlayers;
            const pressured = opponents.some((opp) => Math.hypot(opp.x - p.x, opp.z - p.z) < 4.5);

            if (distToGoal < shootRange && Math.random() < 0.065 * (dt * 60)) {
              const aimZ = (Math.random() - 0.5) * (GOAL_HALF_Z * 1.72);
              const shotSpd = 28 + (p.shooting / 100) * 10;
              kickBall(p, enemyGoalX + dir * 3, aimZ, shotSpd, 3.6 + Math.random() * 3.8, (Math.random() - 0.5) * 4.5);
              if (isHome) match.shotsHome += 1;
              else match.shotsAway += 1;
            } else if ((pressured || Math.random() < passRate) && Math.random() < 0.14 * (dt * 60)) {
              // Smart progressive pass to open teammate!
              const mates = isHome ? match.homePlayers : match.awayPlayers;
              let bestM = null, bestSc = -999;
              mates.forEach((m) => {
                if (m === p || m.isGk) return;
                const d = Math.hypot(m.x - p.x, m.z - p.z);
                if (d < 6 || d > 36) return;
                const adv = (m.x - p.x) * dir;
                const sc = adv * 1.4 - Math.abs(d - 16) * 0.4 + Math.random() * 4;
                if (sc > bestSc) { bestSc = sc; bestM = m; }
              });
              if (bestM) {
                kickBall(p, bestM.x + bestM.vx * 0.35 + dir * 2.5, bestM.z + bestM.vz * 0.35, 22, 0.6, 0);
              }
            }
          } else if (isChaser && (!b.owner || b.owner.team !== p.team)) {
            // Press the ball!
            tx = b.x; tz = b.z;
            wantSpeed = maxSpd * (isHome && shoutId === 'tight_marking' ? 1.16 : 1.05 * ment.press);
          } else {
            // Move smoothly to tactical formation anchor
            const dHome = Math.hypot(tx - p.x, tz - p.z);
            wantSpeed = dHome > 3 ? maxSpd * 0.85 : dHome * 1.6;
          }

          const dx = tx - p.x;
          const dz = tz - p.z;
          const dist = Math.hypot(dx, dz) || 1;
          const tvx = (dx / dist) * wantSpeed;
          const tvz = (dz / dist) * wantSpeed;
          p.vx += (tvx - p.vx) * Math.min(1, dt * 6.5);
          p.vz += (tvz - p.vz) * Math.min(1, dt * 6.5);
          if (Math.hypot(p.vx, p.vz) > 0.6) p.yaw = Math.atan2(p.vx, p.vz);
          else p.yaw = Math.atan2(b.x - p.x, b.z - p.z);
        }

        // Apply movement & pitch clamping
        p.x = clamp(p.x + p.vx * dt, -PITCH_HALF_X + 0.6, PITCH_HALF_X - 0.6);
        p.z = clamp(p.z + p.vz * dt, -PITCH_HALF_Z + 0.6, PITCH_HALF_Z - 0.6);
        const curSpd = Math.hypot(p.vx, p.vz);
        p.runPhase += curSpd * dt * 1.35;

        // Realistic stamina drain so Trainers genuinely need substitutions around 50'-75'!
        if (!p.isGk) {
          const drainRate = (0.38 + (curSpd / 10) * 0.58) * ment.drain;
          p.stamina = Math.max(12, p.stamina - drainRate * dt);
        }

        // Ball pickup / interception!
        if (b.pickupLock <= 0 && b.y < 1.9) {
          const bd = Math.hypot(p.x - b.x, p.z - b.z);
          if (!b.owner && bd < 1.55) {
            b.owner = p;
            b.lastTouchTeam = p.team;
            b.lastTouchPlayer = p;
            if (p.isGk) {
              // GK immediately distributes upfield!
              setTimeout(() => {
                if (!destroyed && match?.ball?.owner === p) {
                  kickBall(p, p.x + dir * 28, (Math.random() - 0.5) * 18, 25, 6.2, 0);
                }
              }, 450);
            }
          } else if (b.owner && b.owner.team !== p.team && bd < 1.32 && p.tackleCd <= 0) {
            const defBonus = (p.team === 'home' && shoutId === 'tight_marking' ? 0.16 : 0) + (p.defending - 75) * 0.005;
            if (Math.random() < (0.28 + defBonus) * (dt * 12)) {
              b.owner = p;
              b.lastTouchTeam = p.team;
              b.lastTouchPlayer = p;
              b.pickupLock = 0.30;
              p.tackleCd = 0.9;
              p.kickT = 0.85;
              playKickThump(0.45);
            }
          }
        }
      });

      // Soft player-player separation so 22 footballers never overlap into a clump!
      for (let i = 0; i < allPlayers.length; i++) {
        for (let j = i + 1; j < allPlayers.length; j++) {
          const a = allPlayers[i], c = allPlayers[j];
          const dx = c.x - a.x, dz = c.z - a.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.01 && d < 1.45) {
            const push = (1.45 - d) * 0.35;
            const nx = dx / d, nz = dz / d;
            a.x -= nx * push; a.z -= nz * push;
            c.x += nx * push; c.z += nz * push;
          }
        }
      }

      // Referee follows play cleanly
      const ref = match.referee;
      const rdx = clamp(b.x * 0.72, -32, 32) - ref.x;
      const rdz = clamp(b.z * 0.65 - 6, -24, 24) - ref.z;
      ref.x += rdx * dt * 1.4;
      ref.z += rdz * dt * 1.4;
      ref.yaw = Math.atan2(b.x - ref.x, b.z - ref.z);
      ref.runPhase += Math.hypot(rdx, rdz) * dt * 0.8;

      // Update 3D Ball Physics
      if (b.owner) {
        const o = b.owner;
        b.x = o.x + Math.sin(o.yaw) * 0.95;
        b.z = o.z + Math.cos(o.yaw) * 0.95;
        b.y = 0.35;
        b.vx = o.vx; b.vz = o.vz; b.vy = 0;
        b.spinX += Math.hypot(o.vx, o.vz) * dt * 2.2;
      } else {
        // Magnus lateral curve on spinning shots!
        if (Math.abs(b.spinY) > 0.1) {
          b.vz += b.spinY * dt * 2.4;
          b.spinY *= Math.pow(0.5, dt);
        }
        b.x += b.vx * dt;
        b.z += b.vz * dt;
        b.y += b.vy * dt;
        b.vy -= 18.5 * dt; // gravity
        if (b.y <= 0.35) {
          b.y = 0.35;
          if (b.vy < -2.2) b.vy = -b.vy * 0.56;
          else b.vy = 0;
          const drag = Math.pow(0.32, dt);
          b.vx *= drag;
          b.vz *= drag;
        }
        b.spinX += Math.hypot(b.vx, b.vz) * dt * 2.4;

        // Touchline bounces (keep arcade tempo brisk!)
        if (Math.abs(b.z) > PITCH_HALF_Z) {
          b.z = Math.sign(b.z) * PITCH_HALF_Z;
          b.vz = -b.vz * 0.72;
        }
        // Goal detection & Goal-line bounce!
        if (Math.abs(b.x) > PITCH_HALF_X) {
          if (Math.abs(b.z) < GOAL_HALF_Z && b.y < GOAL_HEIGHT + 0.4) {
            scoreGoal(b.x > 0 ? 'home' : 'away');
            return;
          }
          b.x = Math.sign(b.x) * PITCH_HALF_X;
          b.vx = -b.vx * 0.65;
        }
      }
    }

    // =========================================================================
    // 3D WEBGL STADIUM + 22 HUMANOIDS + 2 TRAINERS RENDER PASS
    // =========================================================================
    function renderFrame(dt) {
      if (!glEngine || !match) return;
      const b = match.ball;
      const ctrl = match.homePlayers[match.controlledIdx] || match.homePlayers[9];

      // Smooth 3D broadcast / pro / touchline trainer camera tracking!
      let wantEye, wantTgt;
      if (match.camMode === 1 && ctrl) {
        // Pro behind-player cinematic chase cam
        wantEye = [ctrl.x - 16, 8.5, ctrl.z + 10];
        wantTgt = [b.x * 0.7 + ctrl.x * 0.3 + 4, 1.3, b.z * 0.7 + ctrl.z * 0.3];
      } else if (match.camMode === 2) {
        // Authentic Touchline Trainer Broadcast Tactical Cam (elevated from technical area!)
        wantEye = [b.x * 0.42, 19.5, -PITCH_HALF_Z - 14];
        wantTgt = [b.x * 0.68, 0.8, b.z * 0.55 + 4];
      } else {
        // Classic FIFA 3D TV Broadcast Stadium Cam!
        wantEye = [b.x * 0.58, 25.5, PITCH_HALF_Z + 17];
        wantTgt = [b.x * 0.78, 0.6, b.z * 0.55];
      }
      const lerpF = Math.min(1, dt * 4.5);
      for (let i = 0; i < 3; i++) {
        match.camPos[i] += (wantEye[i] - match.camPos[i]) * lerpF;
        match.camTgt[i] += (wantTgt[i] - match.camTgt[i]) * lerpF;
      }

      const splitActive = isXboxSplitscreenActive() && playMode !== 'trainer';
      const ctrl2 = match.homePlayers[match.p2ControlledIdx] || match.homePlayers[8];

      const drawPitch3dScene = () => {
        // 1. Surrounding Stadium Apron & Textured Mowed FIFA Grass Pitch!
        glEngine.drawPart('plane', 0, -0.06, 0, 0, 0, 0, 175, 1, 130, { color: [0.10, 0.24, 0.14, 1], roughness: 0.95, procTex: 1.0 });
        glEngine.drawPart('plane', 0, 0.0, 0, 0, 0, 0, PITCH_HALF_X * 2.15, 1, PITCH_HALF_Z * 2.16, {
          color: [1, 1, 1, 1],
          roughness: 0.72,
          texKey: 'pitch',
          uvScale: [1, 1],
          procTex: 1.0,
          planarRefl: 0.30
        });

        // 2. Both 3D White Goal Frames + Alpha-Masked Displaced Rippling Nets!
        [-1, 1].forEach((side) => {
          const gx = side * PITCH_HALF_X;
          const postMat = { color: [0.97, 0.98, 1.0, 1], roughness: 0.22, metalness: 0.45, procTex: 2.0 };
          const netMat = { color: [0.94, 0.98, 1.0, 0.56], roughness: 0.85, alphaMask: 2.0, displacement: 0.14, flow: 0.65 };
          glEngine.drawPart('cyl', gx, GOAL_HEIGHT * 0.5, -GOAL_HALF_Z, 0, 0, 0, 0.22, GOAL_HEIGHT, 0.22, postMat);
          glEngine.drawPart('cyl', gx, GOAL_HEIGHT * 0.5, GOAL_HALF_Z, 0, 0, 0, 0.22, GOAL_HEIGHT, 0.22, postMat);
          glEngine.drawPart('cyl', gx, GOAL_HEIGHT, 0, Math.PI * 0.5, 0, 0, 0.22, GOAL_HALF_Z * 2, 0.22, postMat);
          glEngine.drawPart('box', gx + side * 2.6, GOAL_HEIGHT * 0.5, 0, 0, 0, 0, 0.12, GOAL_HEIGHT, GOAL_HALF_Z * 2, netMat);
          glEngine.drawPart('box', gx + side * 1.3, GOAL_HEIGHT, 0, 0, 0, 0, 2.6, 0.08, GOAL_HALF_Z * 2, netMat);
        });

        // 3. LED Pitch-Side Ad Boards, 4 Tiered Grandstands, Cheering Crowd & Corner Floodlight Masts!
        const ledGlow = 0.65 + Math.sin(match.clockSec * 3.5) * 0.25;
        glEngine.drawPart('box', 0, 0.6, -PITCH_HALF_Z - 5.8, 0, 0, 0, PITCH_HALF_X * 2.0, 1.2, 0.4, { color: [0.15, 0.55, 0.98, 1], emissive: ledGlow });
        glEngine.drawPart('box', 0, 0.6, PITCH_HALF_Z + 5.8, 0, 0, 0, PITCH_HALF_X * 2.0, 1.2, 0.4, { color: [0.94, 0.28, 0.52, 1], emissive: ledGlow });

        const standMat = { color: [0.18, 0.20, 0.28, 1], roughness: 0.72 };
        const crowdBounce = match.crowdExcitement * Math.abs(Math.sin(match.clockSec * 14)) * 0.5;
        [
          [0, 5.5, -PITCH_HALF_Z - 14, 114, 11, 14],
          [0, 5.5, PITCH_HALF_Z + 14, 114, 11, 14],
          [-PITCH_HALF_X - 15, 5.5, 0, 14, 11, 76],
          [PITCH_HALF_X + 15, 5.5, 0, 14, 11, 76]
        ].forEach(([sx, sy, sz, sw, sh, sd], idx) => {
          glEngine.drawPart('box', sx, sy, sz, 0, 0, 0, sw, sh, sd, standMat);
          const cCol = idx % 2 === 0 ? hexToRgb(match.homeKit.jersey) : hexToRgb(match.awayKit.jersey);
          glEngine.drawPart('box', sx, sy + 2.6 + crowdBounce, sz + (idx === 0 ? 4.2 : idx === 1 ? -4.2 : 0), 0, 0, 0, sw * 0.92, 2.2, sd * 0.45, { color: cCol, roughness: 0.85 });
        });

        [[-56, -38], [56, -38], [-56, 38], [56, 38]].forEach(([fx, fz]) => {
          glEngine.drawPart('cyl', fx, 16, fz, 0, 0, 0, 1.2, 32, 1.2, { color: [0.35, 0.38, 0.45, 1], metalness: 0.65 });
          glEngine.drawPart('box', fx, 32.5, fz, 0, 0, 0, 5.5, 2.6, 2.4, { color: [1.0, 0.98, 0.92, 1], emissive: 1.9 });
        });

        [-10, 10].forEach((dx) => {
          glEngine.drawPart('box', dx, 1.1, -PITCH_HALF_Z - 4.4, 0, 0, 0, 9.5, 2.2, 1.8, { color: [0.15, 0.18, 0.26, 0.85], roughness: 0.4 });
        });
        drawRealisticHumanoid3D(glEngine, {
          x: match.homeTrainer.x + Math.sin(match.clockSec * 1.4) * 1.8,
          z: match.homeTrainer.z,
          yaw: 0,
          gesture: match.homeTrainer.gestureT,
          speedRatio: 0.25,
          runPhase: match.clockSec * 2.5,
          jerseyRgb: [0.10, 0.12, 0.18, 1],
          shortsRgb: [0.12, 0.14, 0.20, 1],
          skinRgb: match.homeTrainer.skinRgb,
          hairRgb: match.homeTrainer.hairRgb,
          bootsRgb: [0.08, 0.08, 0.10, 1],
          isTrainer: true,
          scale: 1.08
        });
        drawRealisticHumanoid3D(glEngine, {
          x: match.awayTrainer.x + Math.cos(match.clockSec * 1.3) * 1.8,
          z: match.awayTrainer.z,
          yaw: 0,
          gesture: match.awayTrainer.gestureT,
          speedRatio: 0.25,
          runPhase: match.clockSec * 2.4,
          jerseyRgb: [0.22, 0.08, 0.12, 1],
          shortsRgb: [0.14, 0.14, 0.18, 1],
          skinRgb: match.awayTrainer.skinRgb,
          hairRgb: match.awayTrainer.hairRgb,
          bootsRgb: [0.08, 0.08, 0.10, 1],
          isTrainer: true,
          scale: 1.08
        });

        // 4. All 22 Articulated 3D Footballers + 3D Referee!
        const homeJ = hexToRgb(match.homeKit.jersey);
        const homeS = hexToRgb(match.homeKit.shorts);
        const homeGk = hexToRgb(match.homeKit.gk);
        const awayJ = hexToRgb(match.awayKit.jersey);
        const awayS = hexToRgb(match.awayKit.shorts);
        const awayGk = hexToRgb(match.awayKit.gk);

        match.homePlayers.forEach((p, idx) => {
          if (playMode !== 'trainer' && idx === match.controlledIdx) {
            glEngine.drawPart('cyl', p.x, 0.05, p.z, 0, 0, 0, 2.2, 0.03, 2.2, { color: [0.98, 0.85, 0.20, 0.72], emissive: 0.75 });
          } else if (splitActive && idx === match.p2ControlledIdx) {
            glEngine.drawPart('cyl', p.x, 0.05, p.z, 0, 0, 0, 2.2, 0.03, 2.2, { color: [0.96, 0.45, 0.71, 0.82], emissive: 0.85 });
          }
          drawRealisticHumanoid3D(glEngine, {
            x: p.x, z: p.z, yaw: p.yaw,
            runPhase: p.runPhase,
            speedRatio: Math.hypot(p.vx, p.vz) / 10,
            kickT: p.kickT,
            diveSide: p.diveSide * (p.diveT > 0 ? 1 : 0),
            celebrate: p.celebrateT > 0 ? match.clockSec : 0,
            jerseyRgb: p.isGk ? homeGk : homeJ,
            shortsRgb: homeS,
            skinRgb: p.skinRgb,
            hairRgb: p.hairRgb,
            bootsRgb: p.bootsRgb
          });
        });

        match.awayPlayers.forEach((p) => {
          drawRealisticHumanoid3D(glEngine, {
            x: p.x, z: p.z, yaw: p.yaw,
            runPhase: p.runPhase,
            speedRatio: Math.hypot(p.vx, p.vz) / 10,
            kickT: p.kickT,
            diveSide: p.diveSide * (p.diveT > 0 ? 1 : 0),
            celebrate: p.celebrateT > 0 ? match.clockSec : 0,
            jerseyRgb: p.isGk ? awayGk : awayJ,
            shortsRgb: awayS,
            skinRgb: p.skinRgb,
            hairRgb: p.hairRgb,
            bootsRgb: p.bootsRgb
          });
        });

        drawRealisticHumanoid3D(glEngine, {
          x: match.referee.x, z: match.referee.z, yaw: match.referee.yaw,
          runPhase: match.referee.runPhase, speedRatio: 0.4,
          jerseyRgb: [0.95, 0.90, 0.16, 1], shortsRgb: [0.08, 0.08, 0.10, 1],
          skinRgb: [0.85, 0.68, 0.55, 1], hairRgb: [0.15, 0.12, 0.10, 1], bootsRgb: [0.1, 0.1, 0.1, 1]
        });

        // 5. Realistic 3D Spinning Soccer Ball + Ground Shadow!
        glEngine.drawPart('cyl', b.x, 0.04, b.z, 0, 0, 0, 0.72 + b.y * 0.08, 0.02, 0.72 + b.y * 0.08, { color: [0, 0, 0, 0.45] });
        glEngine.drawPart('sphere', b.x, b.y, b.z, b.spinX, b.spinY, 0, 0.74, 0.74, 0.74, {
          color: [1, 1, 1, 1],
          roughness: 0.35,
          metalness: 0.1,
          texKey: 'ball',
          uvScale: [1, 1]
        });
      };

      if (splitActive && ctrl && ctrl2) {
        const eye1 = [ctrl.x - 16, 11.5, ctrl.z + 14];
        const tgt1 = [b.x * 0.45 + ctrl.x * 0.55 + 3, 1.1, b.z * 0.45 + ctrl.z * 0.55];
        const eye2 = [ctrl2.x - 16, 11.5, ctrl2.z + 14];
        const tgt2 = [b.x * 0.45 + ctrl2.x * 0.55 + 3, 1.1, b.z * 0.45 + ctrl2.z * 0.55];
        for (let i = 0; i < 3; i++) {
          match.camPos[i] += (eye1[i] - match.camPos[i]) * lerpF;
          match.camTgt[i] += (tgt1[i] - match.camTgt[i]) * lerpF;
          match.camPos2[i] += (eye2[i] - match.camPos2[i]) * lerpF;
          match.camTgt2[i] += (tgt2[i] - match.camTgt2[i]) * lerpF;
        }
        const vp1 = applyWebGlSplitViewport(glEngine.gl, glCanvas, 0, 'side');
        glEngine.beginFrame(match.camPos, match.camTgt, { fovDeg: 48, near: 0.5, far: 420, splitViewport: vp1 });
        drawPitch3dScene();

        const vp2 = applyWebGlSplitViewport(glEngine.gl, glCanvas, 1, 'side');
        glEngine.beginFrame(match.camPos2, match.camTgt2, { fovDeg: 48, near: 0.5, far: 420, splitViewport: vp2 });
        drawPitch3dScene();
        resetWebGlFullViewport(glEngine.gl, glCanvas);
        glEngine.endFrame();
      } else {
        resetWebGlFullViewport(glEngine.gl, glCanvas);
        glEngine.beginFrame(match.camPos, match.camTgt, { fovDeg: 46, near: 0.5, far: 420 });
        drawPitch3dScene();
        glEngine.endFrame();
      }

      // =========================================================================
      // 2D BROADCAST TV HUD OVERLAY (Scorebug, Radar, Overhead Names, Sub Board!)
      // =========================================================================
      const W = hudCanvas.width, H = hudCanvas.height;
      hudCtx.clearRect(0, 0, W, H);
      if (splitActive && ctrl && ctrl2) {
        drawSplitscreenDividerOverlay(hudCtx, W, H, {
          mode: 'side',
          p1Label: `P1 ${ctrl.name} (${ctrl.role})`,
          p2Label: `P2 ${ctrl2.name} (${ctrl2.role})`
        });
      }

      // 1. Authentic Champions Broadcast Scorebug (Top-Left)
      const matchMin = Math.min(90, Math.floor((match.clockSec / match.matchRealSeconds) * 90));
      const matchSec = Math.floor(((match.clockSec / match.matchRealSeconds) * 90 - matchMin) * 60);
      const clockStr = `${String(matchMin).padStart(2, '0')}:${String(matchSec).padStart(2, '0')}`;
      hudCtx.fillStyle = 'rgba(10,16,30,0.88)';
      hudCtx.fillRect(16, 14, 344, 42);
      hudCtx.fillStyle = match.homeKit.jersey;
      hudCtx.fillRect(16, 14, 6, 42);
      hudCtx.fillStyle = match.awayKit.jersey;
      hudCtx.fillRect(354, 14, 6, 42);
      hudCtx.font = '800 15px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillStyle = '#f8fafc';
      hudCtx.fillText(`${match.homeKit.name.slice(0, 10).toUpperCase()}`, 28, 40);
      hudCtx.fillStyle = '#facc15';
      hudCtx.font = '900 20px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`${match.homeScore} - ${match.awayScore}`, 142, 42);
      hudCtx.font = '800 15px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillStyle = '#f8fafc';
      hudCtx.fillText(`${match.awayKit.name.slice(0, 9).toUpperCase()}`, 204, 40);
      hudCtx.fillStyle = '#38bdf8';
      hudCtx.fillText(clockStr, 304, 40);

      // Active Shout Pill & Live Pitch Radio Callout Banner!
      if (match.activeShout) {
        hudCtx.fillStyle = 'rgba(250,204,21,0.92)';
        hudCtx.fillRect(16, 62, 260, 26);
        hudCtx.fillStyle = '#0f172a';
        hudCtx.font = '800 13px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`${match.activeShout.icon} TRAINER CALL: ${match.activeShout.label} (${Math.ceil(match.activeShout.timer)}s)`, 24, 79);
      }
      if (match.pitchRadioBanner) {
        const rb = match.pitchRadioBanner;
        const pName = `${rb.player.flag || ''} #${rb.player.number} ${rb.player.name} (${rb.player.role})`;
        const msg = `${rb.shortTag}  ${pName}: "${rb.text}"`;
        hudCtx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
        const bw = Math.min(W - 44, Math.max(320, hudCtx.measureText(msg).width + 26));
        const bx = (W - bw) * 0.5;
        const by = 14;
        hudCtx.fillStyle = rb.team === 'home' ? 'rgba(8,32,56,0.90)' : 'rgba(62,12,24,0.90)';
        hudCtx.fillRect(bx, by, bw, 28);
        hudCtx.strokeStyle = rb.team === 'home' ? '#38bdf8' : '#fb7185';
        hudCtx.lineWidth = 1.6;
        hudCtx.strokeRect(bx, by, bw, 28);
        hudCtx.fillStyle = rb.team === 'home' ? '#e0f2fe' : '#ffe4e6';
        hudCtx.fillText(msg, bx + 12, by + 18);
      }

      // 3D-Projected Floating Speech Bubbles above any shouting player on the pitch!
      [...match.homePlayers, ...match.awayPlayers].forEach((sp) => {
        if (!sp || !(sp.calloutTimer > 0) || !sp.calloutText) return;
        const pt = glEngine.project(sp.x, 3.05, sp.z);
        if (!pt) return;
        hudCtx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
        const txt = `${sp.calloutText} (${sp.name})`;
        const tw = hudCtx.measureText(txt).width + 14;
        hudCtx.fillStyle = sp.team === 'home' ? 'rgba(16,185,129,0.94)' : 'rgba(225,29,72,0.92)';
        hudCtx.fillRect(pt.x - tw * 0.5, pt.y - 24, tw, 20);
        hudCtx.strokeStyle = '#fef08a';
        hudCtx.lineWidth = 1.2;
        hudCtx.strokeRect(pt.x - tw * 0.5, pt.y - 24, tw, 20);
        hudCtx.fillStyle = '#04121b';
        hudCtx.fillText(txt, pt.x - tw * 0.5 + 7, pt.y - 10);
      });

      // Projected Player Nameplate for Ball Owner & YOUR Locked Single Character
      const highlightPlayers = [match.ball.owner, playMode !== 'trainer' ? ctrl : null].filter(Boolean);
      const seenProj = new Set();
      highlightPlayers.forEach((hp) => {
        if (seenProj.has(hp.uid)) return;
        seenProj.add(hp.uid);
        const pt = glEngine.project(hp.x, 2.35, hp.z);
        if (!pt) return;
        const isYou = playMode !== 'trainer' && hp === ctrl;
        hudCtx.fillStyle = isYou ? 'rgba(202,138,4,0.92)' : hp.team === 'home' ? 'rgba(15,23,42,0.84)' : 'rgba(69,10,10,0.84)';
        const callTag = isYou && match.callPassT > 0 ? ' · 📣 PASS!' : '';
        const lbl = `${isYou ? '⭐ YOU ' : ''}#${hp.number} ${hp.name} (${Math.round(hp.stamina)}%)${callTag}`;
        hudCtx.font = '700 12px "Plus Jakarta Sans", sans-serif';
        const tw = hudCtx.measureText(lbl).width + 14;
        hudCtx.fillRect(pt.x - tw * 0.5, pt.y - 22, tw, 19);
        hudCtx.fillStyle = isYou ? '#0f172a' : hp.team === 'home' ? '#fef08a' : '#fda4af';
        hudCtx.fillText(lbl, pt.x - tw * 0.5 + 7, pt.y - 8);
      });

      // Shot Charge Meter
      if (match.chargingShot && ctrl) {
        const pt = glEngine.project(ctrl.x, 0.2, ctrl.z);
        if (pt) {
          hudCtx.fillStyle = 'rgba(0,0,0,0.75)';
          hudCtx.fillRect(pt.x - 32, pt.y + 10, 64, 9);
          hudCtx.fillStyle = match.shotCharge > 0.78 ? '#ef4444' : '#facc15';
          hudCtx.fillRect(pt.x - 31, pt.y + 11, 62 * match.shotCharge, 7);
        }
      }

      // 2. 22-Player Live Pitch Radar Minimap (Bottom-Center!)
      const rw = 192, rh = 114;
      const rx = (W - rw) * 0.5, ry = H - rh - 10;
      hudCtx.fillStyle = 'rgba(14,48,26,0.82)';
      hudCtx.fillRect(rx, ry, rw, rh);
      hudCtx.strokeStyle = 'rgba(255,255,255,0.6)';
      hudCtx.lineWidth = 1.5;
      hudCtx.strokeRect(rx, ry, rw, rh);
      hudCtx.beginPath(); hudCtx.moveTo(rx + rw * 0.5, ry); hudCtx.lineTo(rx + rw * 0.5, ry + rh); hudCtx.stroke();
      const mapDot = (wx, wz, col, r = 3.6) => {
        const mx = rx + ((wx + PITCH_HALF_X) / (PITCH_HALF_X * 2)) * rw;
        const my = ry + ((wz + PITCH_HALF_Z) / (PITCH_HALF_Z * 2)) * rh;
        hudCtx.fillStyle = col;
        hudCtx.beginPath(); hudCtx.arc(mx, my, r, 0, Math.PI * 2); hudCtx.fill();
      };
      match.homePlayers.forEach((p, idx) => mapDot(p.x, p.z, idx === match.controlledIdx && playMode !== 'trainer' ? '#facc15' : '#38bdf8', 3.6));
      match.awayPlayers.forEach((p) => mapDot(p.x, p.z, '#fb7185', 3.6));
      mapDot(b.x, b.z, '#ffffff', 4.4);

      // 3. Official TV 4th-Official Substitution Graphic!
      if (match.subBanner) {
        const sb = match.subBanner;
        const bx = W - 360, by = 14;
        hudCtx.fillStyle = 'rgba(10,16,30,0.94)';
        hudCtx.fillRect(bx, by, 344, 62);
        hudCtx.strokeStyle = '#facc15';
        hudCtx.lineWidth = 2;
        hudCtx.strokeRect(bx, by, 344, 62);
        hudCtx.font = '800 12px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillStyle = '#fde68a';
        hudCtx.fillText(`🔁 ${sb.isAuto ? 'AUTO ' : ''}SUBSTITUTION · Coach ${(sb.trainerName || '').split(' ')[0]}`, bx + 10, by + 18);
        hudCtx.fillStyle = '#4ade80';
        hudCtx.fillText(`⬆️ IN  #${sb.inPlayer.number} ${sb.inPlayer.flag} ${sb.inPlayer.name} (${sb.inPlayer.role} · 100%⚡)`, bx + 10, by + 37);
        hudCtx.fillStyle = '#fb7185';
        hudCtx.fillText(`⬇️ OUT #${sb.outPlayer.number} ${sb.outPlayer.flag} ${sb.outPlayer.name} (${Math.round(sb.outPlayer.stamina)}%⚡)`, bx + 10, by + 54);
      }

      // 4. Dramatic TV GOAL!! Celebration Overlay!
      if (match.goalBanner) {
        const gb = match.goalBanner;
        hudCtx.fillStyle = gb.team === 'home' ? 'rgba(30,64,175,0.88)' : 'rgba(159,18,57,0.88)';
        hudCtx.fillRect(W * 0.22, H * 0.28, W * 0.56, 108);
        hudCtx.strokeStyle = '#facc15';
        hudCtx.lineWidth = 3;
        hudCtx.strokeRect(W * 0.22, H * 0.28, W * 0.56, 108);
        hudCtx.textAlign = 'center';
        hudCtx.font = '900 42px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillStyle = '#fef08a';
        hudCtx.fillText('⚽ GOOOAAAL!!', W * 0.5, H * 0.28 + 54);
        hudCtx.font = '800 18px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillStyle = '#ffffff';
        hudCtx.fillText(`${gb.scorer?.flag || ''} #${gb.scorer?.number || 9} ${gb.scorer?.fullName || 'Superstar'} (${gb.minute}')`, W * 0.5, H * 0.28 + 86);
        hudCtx.textAlign = 'left';
      }
    }

    resetPositionsForKickoff('home');
    let lastTs = performance.now();
    const tick = (now) => {
      if (destroyed) return;
      const dt = safeFrameDt ? safeFrameDt(now - lastTs) : Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      updateMatch(dt);
      renderFrame(dt);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function requeueSameSquad({ alreadyRolledAlly = false } = {}) {
    // Re-roll any slot set to 'random' so Random gives a fresh combo every requeue; keep locked choices intact!
    resolveFifaRandomPicks();
    const curStadIdx = Math.max(0, STADIUM_PRESETS.findIndex((s) => s.id === stadiumId));
    stadiumId = STADIUM_PRESETS[(curStadIdx + 1) % STADIUM_PRESETS.length].id;
    const altKits = CLUB_KITS.filter((k) => k.id !== homeKitId && k.id !== awayKitId);
    const kitPool = altKits.length ? altKits : CLUB_KITS.filter((k) => k.id !== homeKitId);
    awayKitId = kitPool[Math.floor(Math.random() * kitPool.length)]?.id || awayKitId;
    const formKeys = Object.keys(FORMATIONS);
    awayFormation = formKeys[Math.floor(Math.random() * formKeys.length)] || '4-4-2';
    const liveParty = getActivePartyContext();
    if (!alreadyRolledAlly && !liveParty.hasHumanPartner && isRandomAiAllyMode()) {
      const rolled = rollRandomAiAllyForGame({ gameId: 'arcade_fifa_3d', playerMmr: baseMmr });
      if (rolled?.companion) {
        activeAlly = rolled.companion;
        trainerCharId = activeAlly.id;
      }
    } else if (isRandomAiAllyMode() && !liveParty.hasHumanPartner) {
      activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_fifa_3d' });
      if (activeAlly?.id) trainerCharId = activeAlly.id;
    }
    evilDuo = getEvilRivalDuo('arcade_fifa_3d', activeAlly?.id || charDef?.id || 'graxdre');
    mmrMatchup = rollDynamicOpponentMmr({ teamMmr: baseMmr, gameId: 'arcade_fifa_3d' });
    enemyMmr = Number(mmrMatchup?.enemyMmr || baseMmr);
    aiProf = getArenaAiProfile(enemyMmr);
    setActiveMatchMmrBanner(mmrMatchup);
    saveFifaPrefs();
    startLiveMatch();
  }

  if (opts.requeue) {
    requeueSameSquad({ alreadyRolledAlly: true });
  } else {
    renderLobby();
  }
}
