// Velvet & Spotlight — ⚔️🔥 VELVET CALIBUR 3D (DREAMCAST SOULCALIBUR 1 · 1v1 & 2v2 WEAPON FIGHTER)
// Hardware-Accelerated WebGL 3D 8-Way Run Weapon Fighter optimized for Xbox / PS5 / Switch Controllers!
//   • Modes: ⚔️ 1v1 Classic Dreamcast Duel (First to 3 Rounds), ⚔️⚔️ 2v2 Team Soul Arena (Simultaneous 4-Fighter 3D!),
//     and 🎮 1v1 Local Couch Versus (Pad 1 vs Pad 2)!
//   • 10 Iconic SoulCalibur-Style Weapon Masters (+ 🎲 Random): Taki, Cervantes, Mitsurugi, Sophitia,
//     Xianghua, Nightmare, Kilik, Ivy, Astaroth & Yoshimitsu — each with custom 3D sculpted weapons & A+B Soul Arts!
//   • Authentic Dreamcast 4-Button Weapon Combat:
//       - 8-Way Run 3D Sidestepping (dodges Verticals!)
//       - [X/□] A = Horizontal Slash (Tracks sidesteps · A,A,A · ↓A Low Sweep)
//       - [Y/△] B = Vertical Slash (Heavy damage · ↓B Launcher · →B Piercer · sidesteppable!)
//       - [B/○] K = Fast Kick (Interrupts · ↓K Low Poke · →K Ring-Out Boot)
//       - [A/✕] G = Guard & GUARD IMPACT (→+G right before hit parries & staggers foe!)
//       - [RB/R1] A+B = Signature Soul Art (Taki Fire Seal Teleport, Cervantes Geo Da Ray Pistol Shot, etc.)
//       - [RT/R2] A+G = Weapon Throw (Breaks Guards & hurls foes toward Ring-Out!)
//       - [LB/L1] Soul Charge (+40% Damage & Guard Crush aura!)
//       - [LT/L2] 2v2 Target Switch & Team Cross-Slash Assist!
//   • 4 Iconic 3D Dreamcast Stages with REAL RING-OUT Ledges & WebGL Splitscreen for 2 Controllers!

import { audio } from '../engine/audio.js';
import { renderGameAudioToggleButtonsHtml } from '../engine/minigameAssists.js';
import { gamepad } from '../engine/gamepad.js';
import { VelvetWebGL3D, hexToRgb, mat4 } from '../engine/velvetWebGl3d.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { createAllyHypeSession, announceOpponentReaction } from '../engine/allyHypeAnnouncer.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import {
  applyWebGlSplitViewport,
  drawSplitscreenDividerOverlay,
  getXboxSplitscreenBadgeText,
  isXboxSplitscreenActive,
  readXboxSplitPad,
  resetWebGlFullViewport,
  toggleXboxSplitscreen
} from '../engine/xboxSplitscreen.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function normAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function lerpAngle(a, b, t) {
  return a + normAngle(b - a) * t;
}

// =========================================================================
// 1. ICONIC SOULCALIBUR 1 DREAMCAST ROSTER (10 WEAPON MASTERS)
// =========================================================================
export const SC_FIGHTERS = [
  {
    id: 'taki',
    name: 'Taki',
    title: 'Shadow of Fu-Ma',
    icon: '🥷',
    weaponName: 'Rekki-Maru & Mekki-Maru',
    weaponType: 'dual_kodachi',
    specialName: 'Possession Demon Seal',
    specialDesc: 'Ninja flame teleport dash into explosive Mekki-Maru kunai burst!',
    specialKind: 'teleport_flame',
    throwName: 'Izuna Ring Drop',
    speed: 10, power: 7, reach: 6,
    moveSpd: 6.9, reachMult: 0.92, dmgMult: 0.96, hpMax: 235, scale: 0.96,
    suitHex: '#b91c1c', armorHex: '#1e1b4b', trimHex: '#fbbf24', skinHex: '#f1c7a8', hairHex: '#18181b',
    bladeHex: '#f97316', trailHex: '#fb7185',
    quote: 'My demon-slaying kodachi never miss in the moonlight.'
  },
  {
    id: 'cervantes',
    name: 'Cervantes',
    title: 'Dread Captain of the Adrian',
    icon: '🏴‍☠️',
    weaponName: 'Acheron & Nirvana Pistol-Sword',
    weaponType: 'twin_pirate',
    specialName: 'Geo Da Ray & Dread Charge',
    specialDesc: 'Fires a lightning pistol-sword bolt then lunges with Soul Edge twin blades!',
    specialKind: 'pistol_charge',
    throwName: 'Soul Drain Impale',
    speed: 8, power: 9, reach: 8,
    moveSpd: 6.1, reachMult: 1.08, dmgMult: 1.12, hpMax: 255, scale: 1.08,
    suitHex: '#7f1d1d', armorHex: '#1c1917', trimHex: '#f59e0b', skinHex: '#cbd5e1', hairHex: '#e2e8f0',
    bladeHex: '#ef4444', trailHex: '#f59e0b',
    quote: 'Your soul belongs to Soul Edge—walk the plank!'
  },
  {
    id: 'mitsurugi',
    name: 'Mitsurugi',
    title: 'Swordsman of the Dawn',
    icon: '⚔️',
    weaponName: 'Damascus Katana',
    weaponType: 'katana',
    specialName: 'Relic Crimson Cleave',
    specialDesc: 'Drawing-stance iaido crimson arc that crushes guards!',
    specialKind: 'wave_cleave',
    throwName: 'Samurai Shoulder Toss',
    speed: 8, power: 8, reach: 8,
    moveSpd: 6.1, reachMult: 1.06, dmgMult: 1.05, hpMax: 250, scale: 1.02,
    suitHex: '#1d4ed8', armorHex: '#0f172a', trimHex: '#facc15', skinHex: '#e7ba95', hairHex: '#1c1917',
    bladeHex: '#e2e8f0', trailHex: '#38bdf8',
    quote: 'Show me a blade worthy of my steel!'
  },
  {
    id: 'sophitia',
    name: 'Sophitia',
    title: 'Holy Maiden of Athens',
    icon: '🛡️',
    weaponName: 'Omega Sword & Elk Shield',
    weaponType: 'sword_shield',
    specialName: 'Twin Angel Lightning',
    specialDesc: 'Sacred golden lunge & shield thunder shockwave!',
    specialKind: 'holy_dash',
    throwName: 'Heavenly Shield Flip',
    speed: 9, power: 7, reach: 7,
    moveSpd: 6.5, reachMult: 0.96, dmgMult: 0.98, hpMax: 245, scale: 0.96,
    suitHex: '#f8fafc', armorHex: '#1d4ed8', trimHex: '#facc15', skinHex: '#f5cfb2', hairHex: '#eab308',
    bladeHex: '#fef08a', trailHex: '#fde047',
    quote: 'By Hephaestus\' blessing, I will shatter this evil!'
  },
  {
    id: 'xianghua',
    name: 'Xianghua',
    title: 'Blade of the Ming',
    icon: '⚡',
    weaponName: 'Krita-Yuga Jian',
    weaponType: 'jian',
    specialName: 'Quake Blossom Flurry',
    specialDesc: 'Blinding acrobatic three-slash turquoise sword dance!',
    specialKind: 'flurry_dance',
    throwName: 'Silk Ribbon Vault',
    speed: 9, power: 7, reach: 7,
    moveSpd: 6.7, reachMult: 0.97, dmgMult: 0.96, hpMax: 235, scale: 0.94,
    suitHex: '#0891b2', armorHex: '#f8fafc', trimHex: '#fde047', skinHex: '#f5d0b5', hairHex: '#1e1b4b',
    bladeHex: '#67e8f9', trailHex: '#22d3ee',
    quote: 'Just kidding—watch out for the next slash!'
  },
  {
    id: 'nightmare',
    name: 'Nightmare',
    title: 'Azure Knight of Soul Edge',
    icon: '💀',
    weaponName: 'Soul Edge Greatsword',
    weaponType: 'greatsword',
    specialName: 'Crimson Soul Wave',
    specialDesc: 'Colossal demonic greatsword wave with monstrous Ring-Out force!',
    specialKind: 'soul_wave',
    throwName: 'Azure Soul Slam',
    speed: 6, power: 10, reach: 10,
    moveSpd: 5.5, reachMult: 1.28, dmgMult: 1.20, hpMax: 270, scale: 1.16,
    suitHex: '#1e3a8a', armorHex: '#1e40af', trimHex: '#dc2626', skinHex: '#7f1d1d', hairHex: '#facc15',
    bladeHex: '#ef4444', trailHex: '#dc2626',
    quote: 'Souls... give me MORE SOULS!'
  },
  {
    id: 'kilik',
    name: 'Kilik',
    title: 'Wielder of Kali-Yuga',
    icon: '🐉',
    weaponName: 'Kali-Yuga Bo Staff',
    weaponType: 'staff',
    specialName: 'Monument Phoenix Spin',
    specialDesc: 'Whirling 360° scarlet bo-staff cyclone with immense range!',
    specialKind: 'cyclone_spin',
    throwName: 'Bo Vault Launch',
    speed: 8, power: 8, reach: 10,
    moveSpd: 6.3, reachMult: 1.24, dmgMult: 1.02, hpMax: 245, scale: 1.01,
    suitHex: '#dc2626', armorHex: '#f8fafc', trimHex: '#f59e0b', skinHex: '#ecc29f', hairHex: '#27272a',
    bladeHex: '#f87171', trailHex: '#fb923c',
    quote: 'Focus your spirit—Kali-Yuga strikes as one!'
  },
  {
    id: 'ivy',
    name: 'Ivy',
    title: 'Alchemist of the Valentine',
    icon: '⛓️',
    weaponName: 'Valentine Snake Whip-Sword',
    weaponType: 'whip_sword',
    specialName: 'Calamity Whip Lash',
    specialDesc: 'Extends glowing segmented blade-whip across half the stage!',
    specialKind: 'whip_lash',
    throwName: 'Summon Suffering Slam',
    speed: 7, power: 8, reach: 10,
    moveSpd: 5.9, reachMult: 1.32, dmgMult: 1.06, hpMax: 245, scale: 1.02,
    suitHex: '#581c87', armorHex: '#1e1b4b', trimHex: '#e879f9', skinHex: '#f6d5c0', hairHex: '#e2e8f0',
    bladeHex: '#c084fc', trailHex: '#e879f9',
    quote: 'Kneel before Valentine\'s serpent blade!'
  },
  {
    id: 'astaroth',
    name: 'Astaroth',
    title: 'Golem of Ares',
    icon: '🪓',
    weaponName: 'Kulutues Giant Axe',
    weaponType: 'giant_axe',
    specialName: 'Hades Ring-Out Quake',
    specialDesc: 'Earth-shattering unblockable axe slam that sends foes flying off stage!',
    specialKind: 'quake_slam',
    throwName: 'Titan Ring-Out Hurl',
    speed: 5, power: 10, reach: 10,
    moveSpd: 5.2, reachMult: 1.26, dmgMult: 1.24, hpMax: 280, scale: 1.22,
    suitHex: '#475569', armorHex: '#7f1d1d', trimHex: '#eab308', skinHex: '#94a3b8', hairHex: '#1e293b',
    bladeHex: '#fbbf24', trailHex: '#f97316',
    quote: 'SQUIRM, WORMS! FLY OFF THIS LEDGE!'
  },
  {
    id: 'yoshimitsu',
    name: 'Yoshimitsu',
    title: 'Phantom of the Manji',
    icon: '🌟',
    weaponName: 'Manji Katana & Sashimono',
    weaponType: 'manji_katana',
    specialName: 'Dragonfly Helicopter Slash',
    specialDesc: 'Whirling spinning katana vortex that shreds guards & teleports!',
    specialKind: 'cyclone_spin',
    throwName: 'Soul Siphon Twist',
    speed: 9, power: 8, reach: 8,
    moveSpd: 6.4, reachMult: 1.04, dmgMult: 1.02, hpMax: 240, scale: 1.02,
    suitHex: '#047857', armorHex: '#1c1917', trimHex: '#facc15', skinHex: '#a7f3d0', hairHex: '#facc15',
    bladeHex: '#34d399', trailHex: '#4ade80',
    quote: 'Namu-amida-butsu! Behold the Manji blade!'
  }
];

function getFighterById(id) {
  return SC_FIGHTERS.find((f) => f.id === id) || SC_FIGHTERS[0];
}

// =========================================================================
// 2. 4 ICONIC DREAMCAST STAGES WITH REAL RING-OUT BOUNDARIES
// =========================================================================
const SC_STAGES = [
  {
    id: 'ostrheinsburg',
    name: 'Ostrheinsburg Battlements',
    icon: '🏛️',
    desc: 'Stormy castle stone octagon high above the abyss — open Ring-Out cliffs!',
    shape: 'octagon',
    radius: 8.8,
    floorPrimary: '#475569',
    floorAccent: '#334155',
    trimHex: '#eab308',
    skyRgb: [0.10, 0.14, 0.25],
    sunColor: [1.05, 0.92, 0.78],
    fogColor: [0.09, 0.12, 0.22],
    ringOutKind: 'cliff',
    pillars: 4
  },
  {
    id: 'adrian_galleon',
    name: 'Galleon "Adrian" (Cervantes)',
    icon: '⛵',
    desc: 'Haunted golden-sunset pirate ship deck — knock foes overboard into the sea!',
    shape: 'rect',
    halfW: 8.6,
    halfD: 6.4,
    floorPrimary: '#78350f',
    floorAccent: '#5c280b',
    trimHex: '#f59e0b',
    skyRgb: [0.28, 0.14, 0.18],
    sunColor: [1.18, 0.78, 0.45],
    fogColor: [0.22, 0.13, 0.18],
    ringOutKind: 'ocean',
    pillars: 2
  },
  {
    id: 'fuma_shrine',
    name: 'Crimson Shrine of Fu-Ma (Taki)',
    icon: '⛩️',
    desc: 'Moonlit lacquered wood shrine platform with glowing torii & cherry blossoms!',
    shape: 'octagon',
    radius: 8.6,
    floorPrimary: '#7f1d1d',
    floorAccent: '#450a0a',
    trimHex: '#fb7185',
    skyRgb: [0.08, 0.06, 0.18],
    sunColor: [0.85, 0.88, 1.12],
    fogColor: [0.10, 0.07, 0.20],
    ringOutKind: 'mist',
    pillars: 4
  },
  {
    id: 'athens_acropolis',
    name: 'Athens Acropolis Temple',
    icon: '🏺',
    desc: 'Sun-drenched Mediterranean marble temple plaza high over the Aegean sky!',
    shape: 'octagon',
    radius: 9.0,
    floorPrimary: '#cbd5e1',
    floorAccent: '#94a3b8',
    trimHex: '#facc15',
    skyRgb: [0.22, 0.44, 0.74],
    sunColor: [1.16, 1.08, 0.92],
    fogColor: [0.26, 0.46, 0.72],
    ringOutKind: 'sky',
    pillars: 6
  }
];

function getStageById(id) {
  return SC_STAGES.find((s) => s.id === id) || SC_STAGES[0];
}

// =========================================================================
// 3. SOULCALIBUR 4-BUTTON MOVE TABLE (HORIZONTAL / VERTICAL / KICK / SPECIAL / THROW)
// =========================================================================
const MOVE_DEFS = {
  // Horizontal (A) — WIDE tracking cone catches 8-Way Run sidesteppers!
  A1: {
    name: 'Horizontal Slash', cat: 'A', level: 'high', tracking: true,
    startup: 0.16, active: 0.11, recovery: 0.24,
    dmg: 22, guardDmg: 14, range: 2.85, arcDeg: 84, push: 2.2, launchY: 0,
    next: 'A2', anim: 'horiz_r', trailCol: '#38bdf8'
  },
  A2: {
    name: 'Cross Slash', cat: 'A', level: 'mid', tracking: true,
    startup: 0.15, active: 0.11, recovery: 0.27,
    dmg: 25, guardDmg: 18, range: 2.95, arcDeg: 88, push: 2.8, launchY: 0,
    next: 'A3', anim: 'horiz_l', trailCol: '#38bdf8'
  },
  A3: {
    name: 'Soul Finisher Sweep', cat: 'A', level: 'mid', tracking: true,
    startup: 0.19, active: 0.13, recovery: 0.34,
    dmg: 34, guardDmg: 24, range: 3.15, arcDeg: 105, push: 5.4, launchY: 2.2,
    next: null, anim: 'spin_slash', trailCol: '#facc15'
  },
  LOW_A: {
    name: 'Low Ankle Sweep', cat: 'A', level: 'low', tracking: true,
    startup: 0.20, active: 0.12, recovery: 0.30,
    dmg: 24, guardDmg: 16, range: 3.0, arcDeg: 92, push: 2.6, launchY: 1.6,
    next: null, anim: 'low_sweep', trailCol: '#fb7185'
  },
  RUN_A: {
    name: '8-Way Run Cyclone', cat: 'A', level: 'mid', tracking: true,
    startup: 0.18, active: 0.13, recovery: 0.30,
    dmg: 30, guardDmg: 22, range: 3.2, arcDeg: 112, push: 4.8, launchY: 1.5,
    next: null, anim: 'spin_slash', trailCol: '#22d3ee'
  },

  // Vertical (B) — High damage, long reach, narrow cone (Sidesteppable via 8-Way Run!)
  B1: {
    name: 'Vertical Cleave', cat: 'B', level: 'mid', tracking: false,
    startup: 0.21, active: 0.12, recovery: 0.29,
    dmg: 32, guardDmg: 26, range: 3.35, arcDeg: 30, push: 2.9, launchY: 0,
    next: 'B2', anim: 'vert_down', trailCol: '#facc15'
  },
  B2: {
    name: 'Heaven Splitter', cat: 'B', level: 'mid', tracking: false,
    startup: 0.20, active: 0.13, recovery: 0.36,
    dmg: 40, guardDmg: 34, range: 3.45, arcDeg: 32, push: 5.6, launchY: 3.4,
    next: null, anim: 'vert_slam', trailCol: '#f97316'
  },
  LOW_B: {
    name: 'Rising Sky Launcher', cat: 'B', level: 'mid', tracking: false,
    startup: 0.22, active: 0.12, recovery: 0.34,
    dmg: 28, guardDmg: 20, range: 3.1, arcDeg: 34, push: 1.8, launchY: 6.2,
    next: null, anim: 'vert_up', trailCol: '#c084fc'
  },
  FWD_B: {
    name: 'Lunging Soul Thrust', cat: 'B', level: 'mid', tracking: false,
    startup: 0.20, active: 0.13, recovery: 0.33,
    dmg: 35, guardDmg: 28, range: 3.75, arcDeg: 26, push: 6.4, launchY: 1.8,
    lungeSpd: 6.2, next: null, anim: 'thrust', trailCol: '#facc15'
  },

  // Kick (K) — Fast startup interrupt & Ring-Out boot!
  K1: {
    name: 'Snap Kick', cat: 'K', level: 'high', tracking: false,
    startup: 0.12, active: 0.09, recovery: 0.19,
    dmg: 16, guardDmg: 10, range: 2.35, arcDeg: 45, push: 2.4, launchY: 0,
    next: 'K2', anim: 'kick_mid', trailCol: '#4ade80'
  },
  K2: {
    name: 'Spinning Heel Kick', cat: 'K', level: 'mid', tracking: true,
    startup: 0.16, active: 0.11, recovery: 0.27,
    dmg: 25, guardDmg: 18, range: 2.6, arcDeg: 75, push: 5.8, launchY: 2.4,
    next: null, anim: 'kick_spin', trailCol: '#4ade80'
  },
  LOW_K: {
    name: 'Shin Check', cat: 'K', level: 'low', tracking: true,
    startup: 0.14, active: 0.09, recovery: 0.22,
    dmg: 15, guardDmg: 10, range: 2.4, arcDeg: 62, push: 1.4, launchY: 0,
    next: null, anim: 'kick_low', trailCol: '#4ade80'
  },
  FWD_K: {
    name: 'Ring-Out Sparta Boot', cat: 'K', level: 'mid', tracking: false,
    startup: 0.17, active: 0.11, recovery: 0.28,
    dmg: 24, guardDmg: 22, range: 2.65, arcDeg: 42, push: 8.2, launchY: 2.6,
    lungeSpd: 3.4, next: null, anim: 'kick_front', trailCol: '#38bdf8'
  },

  // Signature A+B Soul Art (Custom per fighter!)
  SPECIAL: {
    name: 'Soul Art', cat: 'SP', level: 'mid', tracking: true, unblockable: false, guardCrush: true,
    startup: 0.24, active: 0.16, recovery: 0.40,
    dmg: 48, guardDmg: 58, range: 3.9, arcDeg: 105, push: 8.4, launchY: 4.5,
    lungeSpd: 7.5, next: null, anim: 'special', trailCol: '#f43f5e'
  },

  // Weapon Throw (A+G) — Beats Guard! Hurls opponent toward Ring-Out!
  THROW: {
    name: 'Weapon Throw', cat: 'TH', level: 'throw', tracking: true, beatsGuard: true,
    startup: 0.15, active: 0.10, recovery: 0.34,
    dmg: 38, guardDmg: 0, range: 2.45, arcDeg: 78, push: 9.6, launchY: 4.2,
    next: null, anim: 'throw', trailCol: '#f59e0b'
  }
};

// =========================================================================
// 4. PROCEDURAL DREAMCAST STAGE TEXTURES
// =========================================================================
function createStageFloorTexture(stage) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = stage.floorPrimary;
  g.fillRect(0, 0, 512, 512);

  if (stage.id === 'adrian_galleon') {
    // Rich weathered pirate ship deck planks
    for (let y = 0; y < 512; y += 32) {
      g.fillStyle = (y / 32) % 2 === 0 ? '#78350f' : '#6b2f0d';
      g.fillRect(0, y, 512, 30);
      g.fillStyle = '#291005';
      g.fillRect(0, y + 30, 512, 2);
      for (let x = ((y * 3) % 128); x < 512; x += 128) {
        g.fillRect(x, y, 2, 30);
        g.fillStyle = '#d97706';
        g.fillRect(x + 6, y + 13, 3, 3);
        g.fillStyle = '#291005';
      }
    }
  } else {
    // Ornate carved stone/shrine/marble tiles with inlaid compass rosette
    const step = 64;
    for (let y = 0; y < 512; y += step) {
      for (let x = 0; x < 512; x += step) {
        g.fillStyle = ((x + y) / step) % 2 === 0 ? stage.floorPrimary : stage.floorAccent;
        g.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
    g.strokeStyle = stage.trimHex;
    g.lineWidth = 4;
    g.globalAlpha = 0.45;
    g.beginPath();
    g.arc(256, 256, 175, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(256, 256, 120, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  }
  return c;
}

// =========================================================================
// 5. PERSISTED USER SELECTIONS & ACTIVE CLEANUP HANDLE
// =========================================================================
const SC_PREF_KEY = 'velvet_soul_calibur_pref_v1';
function loadScPref() {
  try {
    const raw = JSON.parse(localStorage.getItem(SC_PREF_KEY) || '{}');
    return {
      mode: ['1v1', '2v2', '1v1_versus'].includes(raw.mode) ? raw.mode : '1v1',
      p1Id: raw.p1Id || 'taki',
      p2Id: raw.p2Id || 'cervantes',
      stageId: raw.stageId || 'ostrheinsburg'
    };
  } catch {
    return { mode: '1v1', p1Id: 'taki', p2Id: 'cervantes', stageId: 'ostrheinsburg' };
  }
}
function saveScPref(p) {
  try { localStorage.setItem(SC_PREF_KEY, JSON.stringify(p)); } catch {}
}

let activeSoulCaliburCleanup = null;
export function cleanupSoulCalibur3d() {
  if (typeof activeSoulCaliburCleanup === 'function') {
    try { activeSoulCaliburCleanup(); } catch {}
    activeSoulCaliburCleanup = null;
  }
}

// =========================================================================
// 6. ARTICULATED 3D WEAPON MASTER RENDERER (SCULPTED WEAPONS + STANCES!)
// =========================================================================
const _fRoot = mat4.create();
const _rArmMat = mat4.create();
const _lArmMat = mat4.create();

function drawFighter3D(engine, f, nowSec) {
  const def = f.def;
  const s = def.scale || 1.0;
  const suit = hexToRgb(def.suitHex);
  const armor = hexToRgb(def.armorHex);
  const trim = hexToRgb(def.trimHex);
  const skin = hexToRgb(def.skinHex);
  const hair = hexToRgb(def.hairHex);
  const blade = hexToRgb(def.bladeHex);
  const teamGlow = f.team === 'blue' ? [0.22, 0.74, 0.98, 1] : [0.96, 0.25, 0.37, 1];

  const isHit = f.hitstun > 0;
  const isGuard = f.guarding && !f.attack;
  const isSoulCharge = f.soulChargeTimer > 0;
  const isDown = f.ko && !f.ringOut;
  const runAmp = clamp(f.moveSpeedMag / 6.0, 0, 1);
  const stride = Math.sin(f.runPhase) * runAmp * 0.72;
  const idleBob = Math.sin(nowSec * 3.8 + f.idx * 1.4) * 0.04;

  // Compute combat pose angles
  let torsoTwist = 0;
  let torsoLean = runAmp * 0.14;
  let rArmX = -0.55;
  let rArmY = 0.2;
  let rArmZ = -0.22;
  let lArmX = -0.45;
  let lArmY = -0.25;
  let lArmZ = 0.24;
  let rLegX = stride;
  let lLegX = -stride;
  let extraYaw = 0;

  if (f.attack) {
    const m = f.attack.move;
    const total = m.startup + m.active + m.recovery;
    const p = clamp(f.attack.elapsed / Math.max(0.01, total), 0, 1);
    const swing = p < 0.35 ? p / 0.35 : p < 0.65 ? 1.0 : Math.max(0, 1 - (p - 0.65) / 0.35);
    const sweepT = clamp((f.attack.elapsed - m.startup * 0.6) / Math.max(0.05, m.active * 1.3), 0, 1);

    if (m.anim === 'horiz_r' || m.anim === 'low_sweep') {
      torsoTwist = -0.9 + sweepT * 1.9;
      rArmX = m.anim === 'low_sweep' ? -0.25 : -1.25;
      rArmY = -1.1 + sweepT * 2.3;
      rArmZ = -1.15;
      if (m.anim === 'low_sweep') torsoLean = 0.42;
    } else if (m.anim === 'horiz_l') {
      torsoTwist = 0.9 - sweepT * 1.9;
      rArmX = -1.25;
      rArmY = 1.1 - sweepT * 2.3;
      rArmZ = 1.15;
    } else if (m.anim === 'spin_slash') {
      extraYaw = sweepT * Math.PI * 2;
      rArmX = -1.4;
      rArmZ = -1.45;
      lArmX = -1.2;
      lArmZ = 1.3;
    } else if (m.anim === 'vert_down' || m.anim === 'vert_slam') {
      torsoLean = -0.2 + sweepT * 0.58;
      rArmX = -2.85 + sweepT * 2.75;
      lArmX = -2.2 + sweepT * 2.0;
    } else if (m.anim === 'vert_up') {
      torsoLean = 0.25 - sweepT * 0.5;
      rArmX = 0.35 - sweepT * 2.65;
    } else if (m.anim === 'thrust') {
      torsoLean = 0.35 * swing;
      rArmX = -1.55;
      rArmZ = 0;
    } else if (m.anim === 'kick_mid' || m.anim === 'kick_front' || m.anim === 'kick_low') {
      torsoLean = -0.24 * swing;
      rLegX = m.anim === 'kick_low' ? -0.95 * swing : -1.55 * swing;
      lLegX = 0.25 * swing;
    } else if (m.anim === 'kick_spin') {
      extraYaw = sweepT * Math.PI * 2;
      rLegX = -1.45 * swing;
    } else if (m.anim === 'special') {
      extraYaw = (def.specialKind === 'cyclone_spin' || def.specialKind === 'flurry_dance') ? sweepT * Math.PI * 4 : 0;
      torsoLean = 0.32 * swing;
      rArmX = -2.4 + sweepT * 2.2;
      lArmX = -1.6 + sweepT * 1.4;
    } else if (m.anim === 'throw') {
      torsoTwist = -0.6 + sweepT * 1.6;
      rArmX = -1.45;
      lArmX = -1.45;
    }
  } else if (isGuard) {
    torsoLean = -0.08;
    rArmX = -1.25; rArmY = 0.65; rArmZ = 0.45;
    lArmX = -1.15; lArmY = -0.55; lArmZ = -0.45;
  } else if (isHit) {
    torsoLean = -0.42;
    rArmX = -0.8; rArmZ = -0.9;
    lArmX = -0.8; lArmZ = 0.9;
  } else if (f.giStagger > 0) {
    torsoLean = -0.55;
    rArmX = -0.4; rArmZ = -1.2;
    lArmX = -0.4; lArmZ = 1.2;
  }

  // Ground contact shadow (only while over stage)
  if (!f.ringOut && f.y >= -0.4) {
    const shadowScale = clamp(1.1 - f.y * 0.14, 0.45, 1.1) * s;
    engine.drawPart('cyl', f.x, 0.04, f.z, 0, 0, 0, shadowScale, 0.02, shadowScale, {
      color: [0.02, 0.02, 0.05, 0.55],
      roughness: 1.0
    });
    // Crisp team base aura ring
    engine.drawPart('cyl', f.x, 0.055, f.z, 0, 0, 0, (isSoulCharge ? 1.42 : 1.12) * s, 0.02, (isSoulCharge ? 1.42 : 1.12) * s, {
      color: isSoulCharge ? [1.0, 0.84, 0.22, 0.55] : [teamGlow[0], teamGlow[1], teamGlow[2], 0.32],
      emissive: isSoulCharge ? 0.9 : 0.45,
      roughness: 0.4
    });
  }

  const fallPitch = f.ringOut ? f.ringOutSpin * 2.4 : isDown ? -1.48 : torsoLean;
  const baseY = isDown ? 0.26 : f.y + idleBob + (f.crouching ? -0.28 : 0);
  mat4.fromTRS(_fRoot, f.x, baseY, f.z, fallPitch, f.yaw + torsoTwist + extraYaw, f.ringOut ? f.ringOutSpin : 0, s, s, s);

  const flashEmissive = isHit ? 0.55 : isSoulCharge ? 0.35 : f.giFlash > 0 ? 0.85 : 0.04;
  const hitTint = isHit ? [1.0, 0.45, 0.45, 1] : f.giFlash > 0 ? [0.45, 1.0, 0.65, 1] : null;
  const cSuit = hitTint || suit;
  const cArmor = hitTint || armor;

  // Legs
  engine.drawChild('box', _fRoot, -0.18, 0.48, 0, rLegX, 0, 0, 0.20, 0.82, 0.22, { color: cSuit, roughness: 0.6, emissive: flashEmissive * 0.5 });
  engine.drawChild('box', _fRoot,  0.18, 0.48, 0, lLegX, 0, 0, 0.20, 0.82, 0.22, { color: cSuit, roughness: 0.6, emissive: flashEmissive * 0.5 });
  // Boots / Greaves
  engine.drawChild('box', _fRoot, -0.18, 0.14, 0.04, rLegX * 0.4, 0, 0, 0.22, 0.28, 0.32, { color: cArmor, metalness: 0.45, roughness: 0.35 });
  engine.drawChild('box', _fRoot,  0.18, 0.14, 0.04, lLegX * 0.4, 0, 0, 0.22, 0.28, 0.32, { color: cArmor, metalness: 0.45, roughness: 0.35 });

  // Torso + Armor Cuirass + Belt Trim
  engine.drawChild('box', _fRoot, 0, 1.18, 0, 0, 0, 0, 0.54, 0.68, 0.32, { color: cSuit, roughness: 0.52, emissive: flashEmissive });
  engine.drawChild('box', _fRoot, 0, 1.24, 0.03, 0, 0, 0, 0.58, 0.44, 0.34, { color: cArmor, metalness: 0.5, roughness: 0.32, emissive: flashEmissive * 0.6 });
  engine.drawChild('box', _fRoot, 0, 0.86, 0, 0, 0, 0, 0.56, 0.12, 0.35, { color: trim, metalness: 0.72, roughness: 0.25, emissive: 0.12 });

  // Pauldrons (wider on Nightmare / Astaroth / Mitsurugi!)
  const pScale = (def.id === 'nightmare' || def.id === 'astaroth') ? 1.45 : 1.0;
  engine.drawChild('sphere', _fRoot, -0.37 * pScale, 1.46, 0, 0, 0, 0, 0.22 * pScale, 0.20 * pScale, 0.22 * pScale, {
    color: def.id === 'nightmare' ? [0.78, 0.12, 0.18, 1] : cArmor,
    metalness: 0.6, roughness: 0.28
  });
  engine.drawChild('sphere', _fRoot, 0.37 * pScale, 1.46, 0, 0, 0, 0, 0.22 * pScale, 0.20 * pScale, 0.22 * pScale, {
    color: cArmor, metalness: 0.6, roughness: 0.28
  });

  // Head + Hair / Helmet / Ninja Mask
  engine.drawChild('sphere', _fRoot, 0, 1.72, 0, 0, 0, 0, 0.23, 0.25, 0.23, { color: skin, roughness: 0.65 });
  if (def.id === 'taki') {
    // Crimson/navy ninja mask + flowing high ponytail
    engine.drawChild('box', _fRoot, 0, 1.66, 0.09, 0, 0, 0, 0.24, 0.14, 0.18, { color: armor, roughness: 0.4 });
    engine.drawChild('cone', _fRoot, 0, 1.84, -0.22, -1.1, 0, 0, 0.14, 0.52, 0.14, { color: hair, roughness: 0.6 });
  } else if (def.id === 'cervantes') {
    // Dread Captain tricorne pirate hat + silver mane + glowing eyes!
    engine.drawChild('cyl', _fRoot, 0, 1.88, 0, 0, 0, 0, 0.52, 0.07, 0.44, { color: armor, roughness: 0.5 });
    engine.drawChild('box', _fRoot, 0, 1.98, 0, 0, 0, 0, 0.34, 0.18, 0.30, { color: suit, roughness: 0.5 });
    engine.drawChild('box', _fRoot, 0, 1.73, 0.20, 0, 0, 0, 0.16, 0.04, 0.04, { color: [1.0, 0.72, 0.15, 1], emissive: 1.0 });
  } else if (def.id === 'nightmare') {
    // Horned Azure Knight Helm + crimson plume!
    engine.drawChild('sphere', _fRoot, 0, 1.75, 0, 0, 0, 0, 0.26, 0.27, 0.26, { color: armor, metalness: 0.75, roughness: 0.22 });
    engine.drawChild('cone', _fRoot, -0.18, 2.02, 0, 0, 0, 0.42, 0.10, 0.42, 0.10, { color: trim, metalness: 0.7, roughness: 0.25 });
    engine.drawChild('cone', _fRoot,  0.18, 2.02, 0, 0, 0, -0.42, 0.10, 0.42, 0.10, { color: trim, metalness: 0.7, roughness: 0.25 });
  } else if (def.id === 'yoshimitsu') {
    // Manji samurai-demon mask + back sashimono flag!
    engine.drawChild('sphere', _fRoot, 0, 1.75, 0, 0, 0, 0, 0.26, 0.26, 0.26, { color: trim, metalness: 0.75, roughness: 0.25 });
    engine.drawChild('cyl', _fRoot, 0, 1.9, -0.30, -0.15, 0, 0, 0.05, 1.5, 0.05, { color: [0.25, 0.18, 0.12, 1] });
    engine.drawChild('box', _fRoot, 0, 2.35, -0.44, 0, 0, 0, 0.04, 0.65, 0.32, { color: [0.06, 0.72, 0.50, 1], emissive: 0.2 });
  } else {
    // Styled hair crown
    engine.drawChild('sphere', _fRoot, 0, 1.80, -0.04, 0, 0, 0, 0.25, 0.20, 0.26, { color: hair, roughness: 0.7 });
  }

  // Right Arm + Primary Weapon (Hierarchical!)
  mat4.fromTRS(engine.tmpMat, -0.38, 1.42, 0, rArmX, rArmY, rArmZ, 1, 1, 1);
  mat4.multiply(_rArmMat, _fRoot, engine.tmpMat);
  const rArmCol = def.id === 'nightmare' ? [0.85, 0.14, 0.22, 1] : cSuit;
  engine.drawChild('box', _rArmMat, 0, -0.26, 0, 0, 0, 0, 0.18, 0.56, 0.18, { color: rArmCol, roughness: 0.5 });

  // Draw sculpted 3D Weapon attached to Right Hand!
  const wEm = isSoulCharge || (f.attack && f.attack.move.cat === 'SP') ? 0.95 : 0.28;
  if (def.weaponType === 'dual_kodachi') {
    // Taki Rekki-Maru (reverse-grip crimson-glowing ninja kodachi)
    engine.drawChild('box', _rArmMat, 0, -0.52, 0.16, 0.2, 0, 0, 0.06, 0.08, 0.92, { color: blade, metalness: 0.85, roughness: 0.18, emissive: wEm + 0.25 });
    engine.drawChild('box', _rArmMat, 0, -0.52, -0.26, 0, 0, 0, 0.14, 0.14, 0.05, { color: trim, metalness: 0.8 });
  } else if (def.weaponType === 'twin_pirate') {
    // Cervantes Acheron cutlass with glowing Soul Edge core
    engine.drawChild('box', _rArmMat, 0, -0.52, 0.65, 0, 0, 0, 0.07, 0.13, 1.52, { color: blade, metalness: 0.85, roughness: 0.18, emissive: wEm + 0.2 });
    engine.drawChild('box', _rArmMat, 0, -0.52, -0.05, 0, 0, 0, 0.22, 0.22, 0.08, { color: trim, metalness: 0.85 });
  } else if (def.weaponType === 'greatsword') {
    // Nightmare giant Soul Edge blade with glowing golden eye!
    engine.drawChild('box', _rArmMat, 0, -0.54, 1.05, 0, 0, 0, 0.11, 0.34, 2.35, { color: blade, metalness: 0.72, roughness: 0.22, emissive: wEm + 0.3 });
    engine.drawChild('sphere', _rArmMat, 0, -0.54, 0.38, 0, 0, 0, 0.16, 0.18, 0.16, { color: [1.0, 0.82, 0.12, 1], emissive: 1.0 });
  } else if (def.weaponType === 'staff') {
    // Kilik Kali-Yuga full-length bo staff
    engine.drawChild('cyl', _rArmMat, 0, -0.52, 0.45, Math.PI * 0.5, 0, 0, 0.07, 2.75, 0.07, { color: blade, metalness: 0.45, roughness: 0.32, emissive: wEm * 0.6 });
    engine.drawChild('cyl', _rArmMat, 0, -0.52, 1.78, Math.PI * 0.5, 0, 0, 0.09, 0.22, 0.09, { color: trim, metalness: 0.88 });
  } else if (def.weaponType === 'whip_sword') {
    // Ivy Valentine segmented whip-blade (extends dynamically during attacks!)
    const segs = f.attack ? 6 : 3;
    for (let i = 0; i < segs; i++) {
      const zOff = 0.35 + i * (f.attack ? 0.42 : 0.32);
      const wave = f.attack ? Math.sin(nowSec * 22 + i * 1.1) * 0.14 : 0;
      engine.drawChild('box', _rArmMat, wave, -0.52, zOff, 0, 0, 0, 0.06, 0.11, 0.26, { color: blade, metalness: 0.85, roughness: 0.15, emissive: wEm + 0.35 });
    }
  } else if (def.weaponType === 'giant_axe') {
    // Astaroth Kulutues colossal executioner axe
    engine.drawChild('cyl', _rArmMat, 0, -0.54, 0.85, Math.PI * 0.5, 0, 0, 0.08, 2.35, 0.08, { color: [0.32, 0.22, 0.14, 1] });
    engine.drawChild('box', _rArmMat, 0, -0.54, 1.72, 0, 0, 0, 0.10, 0.72, 0.56, { color: blade, metalness: 0.85, roughness: 0.2, emissive: wEm });
  } else {
    // Katana / Jian / Omega Broadsword / Manji Katana
    const len = def.weaponType === 'sword_shield' ? 1.25 : 1.78;
    engine.drawChild('box', _rArmMat, 0, -0.52, len * 0.48, 0, 0, 0, 0.055, 0.11, len, { color: blade, metalness: 0.9, roughness: 0.15, emissive: wEm });
    engine.drawChild('box', _rArmMat, 0, -0.52, -0.02, 0, 0, 0, 0.20, 0.20, 0.05, { color: trim, metalness: 0.85 });
  }

  // Left Arm + Offhand Weapon / Shield (Taki 2nd Kodachi, Cervantes Nirvana Pistol-Sword, Sophitia Elk Shield!)
  mat4.fromTRS(engine.tmpMat, 0.38, 1.42, 0, lArmX, lArmY, lArmZ, 1, 1, 1);
  mat4.multiply(_lArmMat, _fRoot, engine.tmpMat);
  engine.drawChild('box', _lArmMat, 0, -0.26, 0, 0, 0, 0, 0.17, 0.54, 0.17, { color: cSuit, roughness: 0.5 });

  if (def.weaponType === 'dual_kodachi') {
    // Taki Mekki-Maru fiery offhand kodachi
    engine.drawChild('box', _lArmMat, 0, -0.50, 0.14, -0.2, 0, 0, 0.06, 0.08, 0.88, { color: [1.0, 0.38, 0.12, 1], metalness: 0.8, roughness: 0.15, emissive: 0.65 });
  } else if (def.weaponType === 'twin_pirate') {
    // Cervantes Nirvana Pistol-Sword!
    engine.drawChild('box', _lArmMat, 0, -0.50, 0.58, 0, 0, 0, 0.07, 0.13, 1.38, { color: [0.95, 0.72, 0.18, 1], metalness: 0.88, roughness: 0.18, emissive: wEm + 0.2 });
    engine.drawChild('cyl', _lArmMat, 0, -0.44, 0.22, Math.PI * 0.5, 0, 0, 0.08, 0.36, 0.08, { color: [0.22, 0.24, 0.30, 1], metalness: 0.9 });
  } else if (def.weaponType === 'sword_shield') {
    // Sophitia Golden Elk Shield
    engine.drawChild('cyl', _lArmMat, 0.08, -0.42, 0.16, 0, 0, Math.PI * 0.5, 0.62, 0.09, 0.62, { color: trim, metalness: 0.82, roughness: 0.2, emissive: 0.15 });
    engine.drawChild('sphere', _lArmMat, 0.14, -0.42, 0.16, 0, 0, 0, 0.20, 0.20, 0.12, { color: [0.2, 0.52, 0.98, 1], metalness: 0.6 });
  }

  // Guard Shield Bubble VFX when actively Guarding!
  if (isGuard) {
    const gc = f.giWindow > 0 ? [0.25, 1.0, 0.55, 0.42] : [0.35, 0.82, 1.0, 0.26];
    engine.drawPart('sphere', f.x + Math.sin(f.yaw) * 0.55, f.y + 1.15, f.z + Math.cos(f.yaw) * 0.55, 0, 0, 0, 0.78, 0.92, 0.28, {
      color: gc, emissive: 0.8, roughness: 0.15
    });
  }
}

// =========================================================================
// 7. MAIN MOUNT FUNCTION (DREAMCAST LOBBY -> 60 FPS 3D ARENA)
// =========================================================================
export function mountSoulCalibur3dGame(root, opts = {}) {
  cleanupSoulCalibur3d();
  if (!root) return;

  applyGameOrientation('landscape');

  const pref = loadScPref();
  const isPhone = getDeviceProfile({ gamepadCount: gamepad.getCount ? gamepad.getCount() : 0 }).id === 'phone';
  let mode = pref.mode || '1v1'; // '1v1' | '2v2' | '1v1_versus'
  let selP1 = pref.p1Id || 'taki';
  let selP2 = pref.p2Id || 'cervantes';
  let selStage = pref.stageId || 'ostrheinsburg';

  const onFinish = opts.onComplete || opts.onFinish || (() => {});
  const allyName = opts.charDef?.name || opts.p2Name || 'Partner';
  const p1DisplayName = opts.p1Name || 'Player 1';
  const enemyMmr = Number(opts.enemyMmr || opts.skillCalibration?.enemyMmr || 1000);
  const teamMmr = Number(opts.teamMmr || opts.skillCalibration?.teamMmr || 1000);
  const aiSkillScale = clamp(0.45 + ((enemyMmr - 700) / 1400) * 0.75, 0.35, 1.25);

  const pickRandomFighter = (excludeId = null) => {
    const pool = SC_FIGHTERS.filter((f) => f.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || SC_FIGHTERS[0];
  };

  let lobbyCleanup = null;
  let matchCleanup = null;

  function teardownAll() {
    if (lobbyCleanup) { try { lobbyCleanup(); } catch {} lobbyCleanup = null; }
    if (matchCleanup) { try { matchCleanup(); } catch {} matchCleanup = null; }
    gamepad.setMinigameHandler(null);
    releaseGameOrientation();
  }
  activeSoulCaliburCleanup = teardownAll;

  // -----------------------------------------------------------------------
  // PHASE A: DREAMCAST CHARACTER SELECT LOBBY (FULL CONTROLLER NAV!)
  // -----------------------------------------------------------------------
  function renderLobby() {
    if (matchCleanup) { try { matchCleanup(); } catch {} matchCleanup = null; }
    if (lobbyCleanup) { try { lobbyCleanup(); } catch {} lobbyCleanup = null; }

    const g0 = gamepad.getButtonGlyphs ? gamepad.getButtonGlyphs(0) : { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT' };
    const padFamily = gamepad.getControllerLabel ? gamepad.getControllerLabel(0) : 'Controller';
    const padCount = gamepad.getCount ? gamepad.getCount() : 0;
    const f1 = selP1 === 'random' ? null : getFighterById(selP1);
    const f2 = selP2 === 'random' ? null : getFighterById(selP2);
    const activeComboKey = mode === '2v2' ? `${selP1}+${selP2}` : selP1;

    const topPersonal = typeof opts.getTopComboMmrs === 'function' ? opts.getTopComboMmrs(3) : [];
    const topGlobal = typeof opts.getGlobalTopComboMmrs === 'function' ? opts.getGlobalTopComboMmrs(3) : [];
    const fallbackCombos = [
      { comboKey: 'taki+cervantes', comboLabel: '🥷 Taki + 🏴‍☠️ Cervantes', mmr: 1000 },
      { comboKey: 'nightmare+sophitia', comboLabel: '💀 Nightmare + 🛡️ Sophitia', mmr: 1000 },
      { comboKey: 'mitsurugi+ivy', comboLabel: '⚔️ Mitsurugi + ⛓️ Ivy', mmr: 1000 }
    ];

    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1180px;width:96vw;max-height:92vh;overflow-y:auto;gap:12px;padding:16px 18px;background:radial-gradient(circle at top,#1c1038 0%,#0b0718 65%,#05040b 100%);border:2px solid rgba(250,204,21,0.55);">
        <div class="between" style="gap:10px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-gold">⚔️ DREAMCAST 3D WEAPON FIGHTER</span>
              <span class="tag tag-violet">🎮 ${esc(padFamily)} Ready${padCount >= 2 ? ' · 🎮🎮 2 Pads Detected!' : ''}</span>
              <span class="tag tag-emerald">🏅 Team ${teamMmr} vs Opp ${enemyMmr} MMR</span>
            </div>
            <h2 style="margin:4px 0 2px;font-size:1.35rem;color:#fef3c7;letter-spacing:0.03em;">
              VELVET CALIBUR 3D · A Tale of Souls &amp; Swords
            </h2>
            <p class="muted" style="margin:0;font-size:0.78rem;">
              True 8-Way Run 3D arena, Guard Impacts (→+${esc(g0.a)}), Signature Soul Arts (${esc(g0.rb)}), Weapon Throws (${esc(g0.rt)}) &amp; Ring-Outs!
            </p>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${renderGameAudioToggleButtonsHtml({ size: 'sm' })}
            <button type="button" class="btn btn-ghost btn-sm" id="sc-exit-btn">✕ Exit</button>
          </div>
        </div>

        <!-- Mode & Stage Selector Strip -->
        <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:9px 12px;border-radius:12px;background:rgba(15,23,42,0.72);border:1px solid rgba(250,204,21,0.28);">
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="dim" style="font-size:0.74rem;font-weight:700;">MODE (${esc(g0.lb)}/${esc(g0.rb)}):</span>
            <button type="button" class="btn ${mode === '1v1' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-sc-mode="1v1">⚔️ 1v1 Classic Duel</button>
            <button type="button" class="btn ${mode === '2v2' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-sc-mode="2v2">⚔️⚔️ 2v2 Team Arena</button>
            <button type="button" class="btn ${mode === '1v1_versus' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-sc-mode="1v1_versus">🎮🎮 1v1 Couch Versus (2 Pads)</button>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.72rem;">STAGE:</span>
            ${SC_STAGES.map((st) => `
              <button type="button" class="btn ${selStage === st.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-sc-stage="${st.id}">${st.icon} ${esc(st.name.split(' ')[0])}</button>
            `).join('')}
            <button type="button" class="btn ${selStage === 'random' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-sc-stage="random">🎲 Random</button>
          </div>
        </div>

        <!-- Main Lobby Layout: Fighter Select + Top 3 MMR Sidebar -->
        <div style="display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:12px;align-items:start;">
          <div class="stack" style="gap:10px;">
            <!-- P1 & Partner/Rival Preview Banner -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="mini-card stack" style="gap:4px;padding:10px 12px;border-color:rgba(56,189,248,0.65);background:linear-gradient(135deg,rgba(14,116,144,0.22),rgba(15,23,42,0.88));">
                <div class="between">
                  <span class="tag tag-emerald">BLUE P1 · ${esc(p1DisplayName)}</span>
                  <span class="dim" style="font-size:0.7rem;">${f1 ? esc(f1.weaponName) : 'Surprise Fighter!'}</span>
                </div>
                <div style="font-size:1.12rem;font-weight:900;color:#e0f2fe;">
                  ${f1 ? `${f1.icon} ${esc(f1.name)} <small style="font-weight:500;color:#93c5fd;">— ${esc(f1.title)}</small>` : '🎲 Random Weapon Master'}
                </div>
                ${f1 ? `
                  <div class="row" style="gap:10px;font-size:0.72rem;color:#cbd5e1;">
                    <span>⚡ SPD <strong>${f1.speed}</strong></span>
                    <span>💥 PWR <strong>${f1.power}</strong></span>
                    <span>📏 RCH <strong>${f1.reach}</strong></span>
                  </div>
                  <div class="dim" style="font-size:0.7rem;color:#fde68a;">🔥 ${esc(g0.rb)} Soul Art: <strong>${esc(f1.specialName)}</strong> — ${esc(f1.specialDesc)}</div>
                ` : `<div class="dim" style="font-size:0.72rem;">Picks a fresh random Dreamcast fighter every match &amp; requeue!</div>`}
              </div>

              <div class="mini-card stack" style="gap:4px;padding:10px 12px;border-color:${mode === '2v2' ? 'rgba(192,132,252,0.65)' : 'rgba(244,63,94,0.65)'};background:linear-gradient(135deg,${mode === '2v2' ? 'rgba(107,33,168,0.24)' : 'rgba(159,18,57,0.24)'},rgba(15,23,42,0.88));">
                <div class="between">
                  <span class="tag ${mode === '2v2' ? 'tag-violet' : 'tag-crimson'}">${mode === '2v2' ? `BLUE P2 / ALLY · ${esc(allyName)}` : mode === '1v1_versus' ? 'RED P2 (PAD 2)' : 'RED RIVAL (AI)'}</span>
                  <span class="dim" style="font-size:0.7rem;">${f2 ? esc(f2.weaponName) : 'Surprise Fighter!'}</span>
                </div>
                <div style="font-size:1.12rem;font-weight:900;color:#ffe4e6;">
                  ${f2 ? `${f2.icon} ${esc(f2.name)} <small style="font-weight:500;color:#fda4af;">— ${esc(f2.title)}</small>` : '🎲 Random Weapon Master'}
                </div>
                ${f2 ? `
                  <div class="row" style="gap:10px;font-size:0.72rem;color:#cbd5e1;">
                    <span>⚡ SPD <strong>${f2.speed}</strong></span>
                    <span>💥 PWR <strong>${f2.power}</strong></span>
                    <span>📏 RCH <strong>${f2.reach}</strong></span>
                  </div>
                  <div class="dim" style="font-size:0.7rem;color:#fde68a;">🔥 ${esc(g0.rb)} Soul Art: <strong>${esc(f2.specialName)}</strong></div>
                ` : `<div class="dim" style="font-size:0.72rem;">Random partner/opponent rolled every match!</div>`}
              </div>
            </div>

            <!-- 10-Fighter + Random Roster Grid -->
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:7px;">
              <button type="button" class="mini-card stack" data-sc-pick-p1="random" style="text-align:left;padding:8px 10px;gap:2px;cursor:pointer;border-color:${selP1 === 'random' ? '#facc15' : 'rgba(255,255,255,0.16)'};background:${selP1 === 'random' ? 'rgba(250,204,21,0.18)' : 'rgba(15,23,42,0.75)'};">
                <div style="font-weight:900;font-size:0.86rem;color:#fef08a;">🎲 Random</div>
                <div class="dim" style="font-size:0.66rem;">Fresh master every match!</div>
              </button>
              ${SC_FIGHTERS.map((ft) => {
                const isP1 = selP1 === ft.id;
                const isP2 = selP2 === ft.id;
                return `
                  <div class="mini-card stack" style="padding:8px 9px;gap:4px;border-color:${isP1 ? '#38bdf8' : isP2 ? '#f43f5e' : 'rgba(255,255,255,0.14)'};background:${isP1 ? 'rgba(14,116,144,0.28)' : isP2 ? 'rgba(159,18,57,0.24)' : 'rgba(15,23,42,0.75)'};">
                    <div class="between" style="gap:4px;">
                      <strong style="font-size:0.85rem;color:#fff7fb;">${ft.icon} ${esc(ft.name)}</strong>
                      <span style="display:inline-block;width:9px;height:9px;border-radius:999px;background:${ft.bladeHex};box-shadow:0 0 8px ${ft.bladeHex};"></span>
                    </div>
                    <div class="dim" style="font-size:0.64rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ft.weaponName)}</div>
                    <div class="row" style="gap:4px;margin-top:2px;">
                      <button type="button" class="btn ${isP1 ? 'btn-primary' : 'btn-ghost'} btn-xs" data-sc-pick-p1="${ft.id}" style="flex:1;font-size:0.65rem;padding:2px 4px;">P1</button>
                      <button type="button" class="btn ${isP2 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-sc-pick-p2="${ft.id}" style="flex:1;font-size:0.65rem;padding:2px 4px;">${mode === '2v2' ? 'Ally' : 'P2'}</button>
                    </div>
                  </div>`;
              }).join('')}
            </div>

            <!-- Controller Layout Cheat Sheet + Launch CTA -->
            <div class="mini-card between" style="gap:10px;flex-wrap:wrap;padding:10px 14px;border-color:rgba(250,204,21,0.55);background:linear-gradient(90deg,rgba(250,204,21,0.12),rgba(244,63,94,0.12));">
              <div style="font-size:0.73rem;color:#e2e8f0;line-height:1.45;">
                <strong>🎮 ${esc(padFamily)} Dreamcast Controls:</strong>
                <strong>L-Stick</strong> 8-Way Run ·
                <strong>[${esc(g0.x)}]</strong> A Horiz (Track) ·
                <strong>[${esc(g0.y)}]</strong> B Vert (Heavy) ·
                <strong>[${esc(g0.b)}]</strong> K Kick ·
                <strong>[${esc(g0.a)}]</strong> Guard / <strong>→+${esc(g0.a)}</strong> Impact ·
                <strong>[${esc(g0.rb)}]</strong> Soul Art ·
                <strong>[${esc(g0.rt)}]</strong> Throw ·
                <strong>[${esc(g0.lb)}]</strong> Soul Charge
              </div>
              <button type="button" class="btn btn-gold" id="sc-launch-btn" style="font-weight:900;font-size:0.95rem;padding:10px 22px;box-shadow:0 0 22px rgba(250,204,21,0.45);">
                ⚔️ FIGHT NOW! [${esc(g0.a)} / Enter]
              </button>
            </div>
          </div>

          <!-- Top 3 Personal & Global MMR Combos -->
          <div>
            ${renderTopComboMmrSidebarHtml({
              combos: topPersonal,
              globalCombos: topGlobal,
              fallbackCombos,
              activeComboKey,
              dataAttr: 'data-sc-top-combo',
              title: '🏆 Top 3 Calibur MMR',
              subtitle: 'Tap to equip fighter duo!'
            })}
          </div>
        </div>
      </div>
    `;

    const onClick = (e) => {
      const mBtn = e.target.closest('[data-sc-mode]');
      if (mBtn) {
        audio.playClick();
        mode = mBtn.getAttribute('data-sc-mode');
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
        return;
      }
      const stBtn = e.target.closest('[data-sc-stage]');
      if (stBtn) {
        audio.playClick();
        selStage = stBtn.getAttribute('data-sc-stage');
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
        return;
      }
      const p1Btn = e.target.closest('[data-sc-pick-p1]');
      if (p1Btn) {
        audio.playClick();
        selP1 = p1Btn.getAttribute('data-sc-pick-p1');
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
        return;
      }
      const p2Btn = e.target.closest('[data-sc-pick-p2]');
      if (p2Btn) {
        audio.playClick();
        selP2 = p2Btn.getAttribute('data-sc-pick-p2');
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
        return;
      }
      const topBtn = e.target.closest('[data-sc-top-combo]');
      if (topBtn) {
        audio.playSpark();
        const ck = topBtn.getAttribute('data-sc-top-combo') || '';
        const parts = ck.split('+');
        if (parts[0] && SC_FIGHTERS.some((x) => x.id === parts[0])) selP1 = parts[0];
        if (parts[1] && SC_FIGHTERS.some((x) => x.id === parts[1])) {
          selP2 = parts[1];
          mode = '2v2';
        }
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
        return;
      }
      if (e.target.closest('#sc-launch-btn')) {
        audio.playSuccess();
        startBattle();
        return;
      }
      if (e.target.closest('#sc-exit-btn')) {
        audio.playClick();
        teardownAll();
        onFinish({ cancelled: true });
      }
    };
    root.addEventListener('click', onClick);

    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        audio.playSuccess();
        startBattle();
      } else if (e.key === 'Escape') {
        teardownAll();
        onFinish({ cancelled: true });
      }
    };
    window.addEventListener('keydown', onKey);

    // Full Gamepad Lobby Navigation (zero mouse needed on Xbox/PS5/Switch!)
    gamepad.setMinigameHandler((slot, btn) => {
      if (slot !== 0) return;
      const allIds = ['random', ...SC_FIGHTERS.map((f) => f.id)];
      const curIdx = Math.max(0, allIds.indexOf(selP1));
      if (btn === 'RIGHT' || btn === 'DOWN') {
        selP1 = allIds[(curIdx + 1) % allIds.length];
        audio.playClick();
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
      } else if (btn === 'LEFT' || btn === 'UP') {
        selP1 = allIds[(curIdx - 1 + allIds.length) % allIds.length];
        audio.playClick();
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
      } else if (btn === 'LB' || btn === 'RB') {
        const modes = ['1v1', '2v2', '1v1_versus'];
        mode = modes[(modes.indexOf(mode) + 1) % modes.length];
        audio.playClick();
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
      } else if (btn === 'X' || btn === 'Y') {
        const stIds = [...SC_STAGES.map((s) => s.id), 'random'];
        selStage = stIds[(stIds.indexOf(selStage) + 1) % stIds.length];
        audio.playClick();
        saveScPref({ mode, p1Id: selP1, p2Id: selP2, stageId: selStage });
        renderLobby();
      } else if (btn === 'A' || btn === 'START') {
        audio.playSuccess();
        startBattle();
      } else if (btn === 'B') {
        teardownAll();
        onFinish({ cancelled: true });
      }
    });

    lobbyCleanup = () => {
      root.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
      gamepad.setMinigameHandler(null);
    };
  }

  // -----------------------------------------------------------------------
  // PHASE B: LIVE 60 FPS WEBGL 3D SOULCALIBUR ARENA (1v1 & 2v2!)
  // -----------------------------------------------------------------------
  function startBattle() {
    if (lobbyCleanup) { try { lobbyCleanup(); } catch {} lobbyCleanup = null; }
    if (matchCleanup) { try { matchCleanup(); } catch {} matchCleanup = null; }

    const p1Def = selP1 === 'random' ? pickRandomFighter() : getFighterById(selP1);
    const p2Def = selP2 === 'random' ? pickRandomFighter(p1Def.id) : getFighterById(selP2);
    const stageDef = selStage === 'random'
      ? SC_STAGES[Math.floor(Math.random() * SC_STAGES.length)]
      : getStageById(selStage);

    const g0 = gamepad.getButtonGlyphs ? gamepad.getButtonGlyphs(0) : { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT' };
    const padFamily = gamepad.getControllerLabel ? gamepad.getControllerLabel(0) : 'Controller';
    const is2v2 = mode === '2v2';
    const isVersus2p = mode === '1v1_versus';
    const roundsToWin = is2v2 ? 2 : 3; // Classic Bo5 in 1v1, snappy Bo3 in 2v2!

    const hypeSession = createAllyHypeSession({
      gameId: 'arcade_soulcalibur_3d',
      gameTitle: is2v2 ? 'Velvet Calibur 2v2' : 'Velvet Calibur 1v1',
      allyName,
      allyCharId: opts.charDef?.id || null,
      isAiAlly: is2v2 && (gamepad.getCount ? gamepad.getCount() < 2 : true)
    });

    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1280px;width:98vw;padding:8px 10px;gap:6px;background:#06040e;border:2px solid rgba(250,204,21,0.5);">
        <!-- Top Dreamcast Controls & Stage Strip -->
        <div class="between" style="gap:6px;flex-wrap:wrap;font-size:0.74rem;">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-gold">⚔️ ${is2v2 ? '2v2 TEAM ARENA' : isVersus2p ? '1v1 COUCH VERSUS' : '1v1 DREAMCAST DUEL'}</span>
            <span class="tag tag-violet">${stageDef.icon} ${esc(stageDef.name)}</span>
            <span class="tag tag-emerald">🏅 ${teamMmr} vs ${enemyMmr} MMR</span>
            ${is2v2 ? `<button type="button" class="btn btn-ghost btn-xs" id="sc-split-btn">${esc(getXboxSplitscreenBadgeText())}</button>` : ''}
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${renderGameAudioToggleButtonsHtml({ size: 'xs' })}
            <button type="button" class="btn btn-ghost btn-xs" id="sc-back-lobby">🥋 Roster</button>
            <button type="button" class="btn btn-ghost btn-xs" id="sc-quit-btn">✕ Exit</button>
          </div>
        </div>

        <!-- Hardware WebGL 3D Canvas + 2D HUD Overlay Stack -->
        <div id="sc-stage-wrap" style="position:relative;width:100%;aspect-ratio:16/9;max-height:76vh;border-radius:12px;overflow:hidden;background:#070512;border:1px solid rgba(250,204,21,0.35);">
          <canvas id="sc-gl-canvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;"></canvas>
          <canvas id="sc-hud-canvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>

          <!-- Clean Phone / Touch Controls (Auto-shown on touchscreens!) -->
          <div id="sc-touch-pad" style="display:${isPhone ? 'flex' : 'none'};position:absolute;inset:0;pointer-events:none;justify-content:space-between;align-items:flex-end;padding:12px 14px;">
            <div id="sc-touch-stick" style="pointer-events:auto;width:118px;height:118px;border-radius:999px;background:rgba(15,23,42,0.52);border:2px solid rgba(250,204,21,0.5);position:relative;touch-action:none;">
              <div id="sc-touch-knob" style="width:44px;height:44px;border-radius:999px;background:rgba(250,204,21,0.88);position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);box-shadow:0 0 14px rgba(250,204,21,0.7);"></div>
            </div>
            <div style="pointer-events:auto;display:grid;grid-template-columns:repeat(3,62px);gap:8px;touch-action:none;">
              <button type="button" data-sc-btn="B" style="height:56px;border-radius:14px;background:rgba(250,204,21,0.85);color:#0b0718;font-weight:900;border:2px solid #fff;">B<br><small style="font-size:9px;">VERT</small></button>
              <button type="button" data-sc-btn="SP" style="height:56px;border-radius:14px;background:rgba(244,63,94,0.9);color:#fff;font-weight:900;border:2px solid #fde047;">A+B<br><small style="font-size:9px;">SOUL</small></button>
              <button type="button" data-sc-btn="TH" style="height:56px;border-radius:14px;background:rgba(249,115,22,0.88);color:#fff;font-weight:900;border:2px solid #fff;">A+G<br><small style="font-size:9px;">THROW</small></button>
              <button type="button" data-sc-btn="A" style="height:56px;border-radius:14px;background:rgba(56,189,248,0.88);color:#0b0718;font-weight:900;border:2px solid #fff;">A<br><small style="font-size:9px;">HORIZ</small></button>
              <button type="button" data-sc-btn="G" style="height:56px;border-radius:14px;background:rgba(74,222,128,0.88);color:#062312;font-weight:900;border:2px solid #fff;">G<br><small style="font-size:9px;">GUARD</small></button>
              <button type="button" data-sc-btn="K" style="height:56px;border-radius:14px;background:rgba(168,85,247,0.88);color:#fff;font-weight:900;border:2px solid #fff;">K<br><small style="font-size:9px;">KICK</small></button>
            </div>
          </div>
        </div>

        <!-- Compact Controller Legend Bar -->
        <div class="between dim" style="font-size:0.7rem;flex-wrap:wrap;gap:6px;padding:0 4px;">
          <span>🎮 <strong>L-Stick</strong> 8-Way Run · <strong>[${esc(g0.x)}]</strong> A Horiz · <strong>[${esc(g0.y)}]</strong> B Vert · <strong>[${esc(g0.b)}]</strong> K Kick · <strong>[${esc(g0.a)}]</strong> Guard / <strong>→+${esc(g0.a)}</strong> Guard Impact · <strong>[${esc(g0.rb)}]</strong> Soul Art · <strong>[${esc(g0.rt)}]</strong> Throw · <strong>[${esc(g0.lb)}]</strong> Soul Charge${is2v2 ? ` · <strong>[${esc(g0.lt)}]</strong> Target` : ''}</span>
          <span>⌨️ <strong>WASD</strong> Run · <strong>J/K/L</strong> A/B/K · <strong>Space</strong> Guard · <strong>U</strong> Soul Art · <strong>I</strong> Throw · <strong>O</strong> Charge</span>
        </div>
      </div>
    `;

    const glCanvas = root.querySelector('#sc-gl-canvas');
    const hudCanvas = root.querySelector('#sc-hud-canvas');
    const hudCtx = hudCanvas.getContext('2d');

    let engine = null;
    try {
      engine = new VelvetWebGL3D(glCanvas);
      engine.setEnvironment({
        sunDir: [0.48, 0.86, 0.36],
        sunColor: stageDef.sunColor,
        skyColor: [0.65, 0.78, 0.98],
        groundColor: [0.20, 0.18, 0.24],
        fogColor: stageDef.fogColor,
        fogStart: 28,
        fogEnd: 95
      });
      engine.uploadCanvasTexture('floor', createStageFloorTexture(stageDef), { repeat: true });
    } catch (err) {
      root.innerHTML = `<div class="modal-card stack"><p>WebGL unavailable: ${esc(err?.message || err)}</p><button class="btn btn-gold" data-close-modal>Close</button></div>`;
      return;
    }

    function syncSizes() {
      const wrap = root.querySelector('#sc-stage-wrap');
      if (!wrap) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(320, Math.round(wrap.clientWidth * dpr));
      const h = Math.max(180, Math.round(wrap.clientHeight * dpr));
      if (glCanvas.width !== w || glCanvas.height !== h) {
        glCanvas.width = w;
        glCanvas.height = h;
        hudCanvas.width = w;
        hudCanvas.height = h;
      }
    }
    syncSizes();

    // ---------------------------------------------------------------------
    // FIGHTER ENTITY FACTORY
    // ---------------------------------------------------------------------
    function makeFighter(idx, def, team, control, startX, startZ, startYaw, label) {
      return {
        idx,
        def,
        team,
        control, // 'p1' | 'p2' | 'ai'
        label,
        x: startX,
        y: 0,
        z: startZ,
        vx: 0,
        vy: 0,
        vz: 0,
        yaw: startYaw,
        hp: def.hpMax,
        hpMax: def.hpMax,
        guardHp: 100,
        soulMeter: 50,
        soulChargeTimer: 0,
        guarding: false,
        crouching: false,
        giWindow: 0,
        giCooldown: 0,
        giFlash: 0,
        giStagger: 0,
        hitstun: 0,
        ko: false,
        ringOut: false,
        ringOutSpin: 0,
        attack: null,
        bufferBtn: null,
        bufferTimer: 0,
        comboHits: 0,
        comboTimer: 0,
        lastAttackerIdx: -1,
        lastHitAt: 0,
        moveSpeedMag: 0,
        runPhase: 0,
        targetIdx: -1,
        aiThinkTimer: 0.25 + Math.random() * 0.25,
        aiStrafeDir: Math.random() < 0.5 ? 1 : -1,
        aiGuardTimer: 0,
        prevPad: { a: false, b: false, x: false, y: false, lb: false, rb: false, lt: false, rt: false }
      };
    }

    // Build Roster for 1v1 or 2v2
    const red1Def = is2v2 ? pickRandomFighter(p1Def.id) : p2Def;
    const red2Def = is2v2 ? pickRandomFighter(red1Def.id) : null;

    let fighters = [];
    let blueRounds = 0;
    let redRounds = 0;
    let roundNum = 1;
    let roundTimer = 60.0;
    let phase = 'intro'; // 'intro' | 'fight' | 'round_over' | 'match_over'
    let phaseTimer = 1.65;
    let hitstopTimer = 0;
    let slowMoTimer = 0;
    let camShake = 0;
    let bannerText = 'BATTLE 1';
    let bannerSub = 'READY YOUR WEAPONS...';
    let bannerColor = '#fde047';
    let totalDamageDealt = 0;
    let totalGuardImpacts = 0;
    let totalRingOuts = 0;
    let maxCombo = 0;
    let projectiles = [];
    let particles = [];
    let callouts = [];

    function spawnRound() {
      projectiles = [];
      particles = [];
      callouts = [];
      roundTimer = 60.0;
      hitstopTimer = 0;
      slowMoTimer = 0;

      const padCount = gamepad.getCount ? gamepad.getCount() : 0;
      if (is2v2) {
        const p2Ctrl = padCount >= 2 ? 'p2' : 'ai';
        fighters = [
          makeFighter(0, p1Def, 'blue', 'p1', -3.6, -2.0, Math.PI * 0.5, p1DisplayName),
          makeFighter(1, p2Def, 'blue', p2Ctrl, -3.6, 2.0, Math.PI * 0.5, p2Ctrl === 'p2' ? 'P2 (Pad 2)' : `${allyName} (AI)`),
          makeFighter(2, red1Def, 'red', 'ai', 3.6, -2.0, -Math.PI * 0.5, `${red1Def.name} (Foe)`),
          makeFighter(3, red2Def, 'red', 'ai', 3.6, 2.0, -Math.PI * 0.5, `${red2Def.name} (Foe)`)
        ];
        fighters[0].targetIdx = 2;
        fighters[1].targetIdx = 3;
        fighters[2].targetIdx = 0;
        fighters[3].targetIdx = 1;
      } else {
        const p2Ctrl = isVersus2p ? 'p2' : 'ai';
        fighters = [
          makeFighter(0, p1Def, 'blue', 'p1', -3.5, 0, Math.PI * 0.5, p1DisplayName),
          makeFighter(1, red1Def, 'red', p2Ctrl, 3.5, 0, -Math.PI * 0.5, isVersus2p ? 'Player 2 (Pad 2)' : `${red1Def.name} (AI)`)
        ];
        fighters[0].targetIdx = 1;
        fighters[1].targetIdx = 0;
      }

      phase = 'intro';
      phaseTimer = 1.55;
      bannerText = `BATTLE ${roundNum}`;
      bannerSub = roundNum === 1 ? 'A TALE OF SOULS & SWORDS, ETERNALLY RETOLD!' : `BLUE ${blueRounds} — ${redRounds} RED`;
      bannerColor = '#fde047';
      audio.playSpark();
      if (roundNum === 1) {
        announceOpponentReaction({ event: 'match_start', gameId: 'arcade_soulcalibur_3d', force: false });
      }
    }

    function addCallout(worldX, worldY, worldZ, text, color = '#fde047', size = 20) {
      if (callouts.length >= 28) callouts.shift();
      callouts.push({ x: worldX, y: worldY, z: worldZ, text, color, size, life: 1.05, maxLife: 1.05 });
    }

    function spawnSparks(x, y, z, colorHex, count = 14, spd = 6.5) {
      const rgb = hexToRgb(colorHex);
      const room = Math.max(0, 160 - particles.length);
      const n = Math.min(count, room);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const up = 1.5 + Math.random() * spd * 0.7;
        const r = 1.2 + Math.random() * spd;
        particles.push({
          x, y, z,
          vx: Math.cos(a) * r,
          vy: up,
          vz: Math.sin(a) * r,
          rgb,
          size: 0.08 + Math.random() * 0.14,
          life: 0.32 + Math.random() * 0.25,
          maxLife: 0.55
        });
      }
    }

    function getTargetFighter(f) {
      const enemies = fighters.filter((o) => o.team !== f.team && !o.ko);
      if (!enemies.length) return fighters.find((o) => o.team !== f.team) || fighters[0];
      const cur = fighters[f.targetIdx];
      if (cur && cur.team !== f.team && !cur.ko) return cur;
      // Pick closest living enemy
      let best = enemies[0];
      let bestD = Infinity;
      enemies.forEach((e) => {
        const d = Math.hypot(e.x - f.x, e.z - f.z);
        if (d < bestD) { bestD = d; best = e; }
      });
      f.targetIdx = best.idx;
      return best;
    }

    function cycleTarget(f) {
      const enemies = fighters.filter((o) => o.team !== f.team && !o.ko);
      if (enemies.length <= 1) return;
      const curPos = enemies.findIndex((e) => e.idx === f.targetIdx);
      const next = enemies[(curPos + 1) % enemies.length];
      f.targetIdx = next.idx;
      audio.playClick();
      addCallout(next.x, 2.3, next.z, '🎯 LOCKED', '#38bdf8', 15);
    }

    function getEdgeDistance(x, z) {
      if (stageDef.shape === 'rect') {
        const dx = stageDef.halfW - Math.abs(x);
        const dz = stageDef.halfD - Math.abs(z);
        return Math.min(dx, dz);
      }
      // Octagon distance to nearest face
      const r = stageDef.radius;
      const ax = Math.abs(x);
      const az = Math.abs(z);
      const d1 = r - ax;
      const d2 = r - az;
      const d3 = r * 1.38 - (ax + az);
      return Math.min(d1, d2, d3 * 0.707);
    }

    // ---------------------------------------------------------------------
    // KEYBOARD + TOUCH + CONTROLLER INPUT COLLECTOR
    // ---------------------------------------------------------------------
    const keys = {};
    const touchState = { lx: 0, ly: 0, G: false, just: {} };

    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      if (!keys[k]) {
        if (k === 'j') touchState.just.A = true;
        if (k === 'k') touchState.just.B = true;
        if (k === 'l') touchState.just.K = true;
        if (k === ' ' || k === 'shift') touchState.just.G = true;
        if (k === 'u') touchState.just.SP = true;
        if (k === 'i') touchState.just.TH = true;
        if (k === 'o') touchState.just.SC = true;
        if (k === 'tab') { e.preventDefault(); touchState.just.TGT = true; }
      }
      keys[k] = true;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    };
    const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Touch Stick & 6-Button SoulCalibur Pad bindings
    const stickEl = root.querySelector('#sc-touch-stick');
    const knobEl = root.querySelector('#sc-touch-knob');
    let stickPtr = null;
    const onStickDown = (e) => {
      stickPtr = e.pointerId;
      try { stickEl.setPointerCapture(e.pointerId); } catch {}
      updateStick(e);
    };
    const updateStick = (e) => {
      if (stickPtr !== e.pointerId || !stickEl) return;
      const r = stickEl.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width * 0.42);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height * 0.42);
      const len = Math.hypot(dx, dy);
      const cl = Math.min(1, len);
      touchState.lx = len > 0.05 ? (dx / len) * cl : 0;
      touchState.ly = len > 0.05 ? (dy / len) * cl : 0;
      if (knobEl) knobEl.style.transform = `translate(calc(-50% + ${touchState.lx * 34}px), calc(-50% + ${touchState.ly * 34}px))`;
    };
    const onStickUp = (e) => {
      if (stickPtr !== e.pointerId) return;
      stickPtr = null;
      touchState.lx = 0;
      touchState.ly = 0;
      if (knobEl) knobEl.style.transform = 'translate(-50%, -50%)';
    };
    stickEl?.addEventListener('pointerdown', onStickDown);
    stickEl?.addEventListener('pointermove', updateStick);
    stickEl?.addEventListener('pointerup', onStickUp);
    stickEl?.addEventListener('pointercancel', onStickUp);

    root.querySelectorAll('[data-sc-btn]').forEach((btn) => {
      const code = btn.getAttribute('data-sc-btn');
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        touchState.just[code] = true;
        if (code === 'G') touchState.G = true;
      });
      const rel = () => { if (code === 'G') touchState.G = false; };
      btn.addEventListener('pointerup', rel);
      btn.addEventListener('pointercancel', rel);
    });

    // Suppress default menu navigation while inside SoulCalibur match & lock focus!
    let matchPaused = false;
    gamepad.clearFocus?.();
    try { document.activeElement?.blur?.(); } catch {}
    gamepad.setMinigameHandler(
      (slot, btn) => {
        if (btn === 'PAUSE') {
          matchPaused = !matchPaused;
          audio.playClick();
        }
      },
      { consumeRb: true, suppressRightStickScroll: true }
    );

    function readFighterInput(f) {
      if (f.control === 'ai') return null;
      const slot = f.control === 'p1' ? 0 : 1;
      const pad = readXboxSplitPad(slot);
      const prev = f.prevPad;

      let mx = 0;
      let my = 0;
      let guardHold = false;
      let pressA = false;
      let pressB = false;
      let pressK = false;
      let pressG = false;
      let pressSP = false;
      let pressTH = false;
      let pressSC = false;
      let pressTGT = false;

      if (pad.connected) {
        mx = pad.lx || (pad.dpadRight ? 1 : pad.dpadLeft ? -1 : 0);
        my = pad.ly || (pad.dpadDown ? 1 : pad.dpadUp ? -1 : 0);
        guardHold = pad.a;
        pressA = pad.x && !prev.x;
        pressB = pad.y && !prev.y;
        pressK = pad.b && !prev.b;
        pressG = pad.a && !prev.a;
        pressSP = (pad.rb && !prev.rb) || (pad.x && pad.y && (!prev.x || !prev.y));
        pressTH = (pad.rt && !prev.rt) || (pad.x && pad.a && (!prev.x || !prev.a));
        pressSC = pad.lb && !prev.lb;
        pressTGT = pad.lt && !prev.lt;
      }
      prev.a = pad.a; prev.b = pad.b; prev.x = pad.x; prev.y = pad.y;
      prev.lb = pad.lb; prev.rb = pad.rb; prev.lt = pad.lt; prev.rt = pad.rt;

      if (f.control === 'p1') {
        const kx = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0);
        const ky = (keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0);
        if (Math.abs(kx) > 0 || Math.abs(ky) > 0) { mx = kx; my = ky; }
        if (Math.hypot(touchState.lx, touchState.ly) > 0.1) { mx = touchState.lx; my = touchState.ly; }
        if (keys[' '] || keys['shift'] || touchState.G) guardHold = true;
        if (touchState.just.A) pressA = true;
        if (touchState.just.B) pressB = true;
        if (touchState.just.K) pressK = true;
        if (touchState.just.G) pressG = true;
        if (touchState.just.SP) pressSP = true;
        if (touchState.just.TH) pressTH = true;
        if (touchState.just.SC) pressSC = true;
        if (touchState.just.TGT) pressTGT = true;
        touchState.just = {};
      }
      return { mx, my, guardHold, pressA, pressB, pressK, pressG, pressSP, pressTH, pressSC, pressTGT };
    }

    // ---------------------------------------------------------------------
    // COMBAT ENGINE (START ATTACKS, GUARD IMPACT, LAUNCHERS, RING-OUT!)
    // ---------------------------------------------------------------------
    function startMove(f, moveKey) {
      const m = MOVE_DEFS[moveKey];
      if (!m) return;
      if (moveKey === 'SPECIAL') {
        if (f.soulMeter < 35) return;
        f.soulMeter = Math.max(0, f.soulMeter - 35);
      }
      const tgt = getTargetFighter(f);
      if (tgt) f.yaw = Math.atan2(tgt.x - f.x, tgt.z - f.z);

      f.attack = {
        key: moveKey,
        move: m,
        elapsed: 0,
        hitIds: new Set(),
        spawnedProj: false,
        teleported: false
      };
      f.guarding = false;

      if (m.lungeSpd) {
        f.vx = Math.sin(f.yaw) * m.lungeSpd;
        f.vz = Math.cos(f.yaw) * m.lungeSpd;
      }

      if (moveKey === 'SPECIAL') {
        audio.playSpark();
        addCallout(f.x, 2.35, f.z, `🔥 ${f.def.specialName.toUpperCase()}!`, f.def.trailHex, 16);
        if (f.def.specialKind === 'teleport_flame' && tgt) {
          // Taki Possession Dash Teleport behind/beside target in fiery smoke!
          spawnSparks(f.x, 1.1, f.z, '#f97316', 18, 7.5);
          const ang = Math.atan2(f.x - tgt.x, f.z - tgt.z);
          f.x = clamp(tgt.x + Math.sin(ang) * 2.1, -8.2, 8.2);
          f.z = clamp(tgt.z + Math.cos(ang) * 2.1, -8.2, 8.2);
          f.yaw = Math.atan2(tgt.x - f.x, tgt.z - f.z);
          spawnSparks(f.x, 1.1, f.z, '#fb7185', 22, 8.5);
        }
      } else {
        audio.playClick();
      }
    }

    function triggerActionButton(f, btn, forwardAmt, sideAmt, isRunning) {
      // Allow combo chaining inside active/recovery window!
      if (f.attack) {
        const m = f.attack.move;
        if (m.next && ((btn === 'A' && m.cat === 'A') || (btn === 'B' && m.cat === 'B') || (btn === 'K' && m.cat === 'K'))) {
          f.bufferBtn = m.next;
          f.bufferTimer = 0.24;
        }
        return;
      }
      if (f.hitstun > 0 || f.giStagger > 0 || f.ko) return;

      if (btn === 'SP') { startMove(f, 'SPECIAL'); return; }
      if (btn === 'TH') { startMove(f, 'THROW'); return; }
      if (btn === 'A') {
        if (f.crouching || forwardAmt < -0.45) startMove(f, 'LOW_A');
        else if (isRunning && Math.abs(sideAmt) > 0.5) startMove(f, 'RUN_A');
        else startMove(f, 'A1');
      } else if (btn === 'B') {
        if (f.crouching || forwardAmt < -0.45) startMove(f, 'LOW_B');
        else if (forwardAmt > 0.45) startMove(f, 'FWD_B');
        else startMove(f, 'B1');
      } else if (btn === 'K') {
        if (f.crouching || forwardAmt < -0.45) startMove(f, 'LOW_K');
        else if (forwardAmt > 0.45) startMove(f, 'FWD_K');
        else startMove(f, 'K1');
      }
    }

    function resolveHit(atk, defF, move, isProjectile = false) {
      if (!atk || !defF || !move || defF.ko || defF.ringOut) return;

      // 1. CHECK GUARD IMPACT (Dreamcast →+G Parry!)
      if (!move.beatsGuard && defF.giWindow > 0) {
        defF.giWindow = 0;
        defF.giFlash = 0.42;
        defF.soulMeter = Math.min(100, defF.soulMeter + 26);
        atk.attack = null;
        atk.giStagger = 0.72;
        atk.vx = -Math.sin(atk.yaw) * 4.2;
        atk.vz = -Math.cos(atk.yaw) * 4.2;
        hitstopTimer = 0.16;
        camShake = 0.45;
        if (defF.control === 'p1' || defF.control === 'p2') totalGuardImpacts += 1;
        audio.playSuccess();
        gamepad.rumble('big');
        spawnSparks((atk.x + defF.x) * 0.5, 1.25, (atk.z + defF.z) * 0.5, '#4ade80', 26, 9.5);
        addCallout(defF.x, 2.5, defF.z, '⚡ GUARD IMPACT!!', '#4ade80', 24);
        return;
      }

      // 2. CHECK STANDING / CROUCH GUARD
      const canBlock = defF.guarding && !move.beatsGuard && !move.unblockable && (
        move.level !== 'low' || defF.crouching
      );
      if (canBlock) {
        const gDmg = move.guardDmg * (atk.soulChargeTimer > 0 ? 1.65 : 1.0);
        defF.guardHp = Math.max(0, defF.guardHp - gDmg);
        const chip = Math.round(move.dmg * 0.14);
        defF.hp = Math.max(1, defF.hp - chip);
        const dirX = Math.sin(atk.yaw);
        const dirZ = Math.cos(atk.yaw);
        defF.vx += dirX * move.push * 0.52;
        defF.vz += dirZ * move.push * 0.52;
        atk.soulMeter = Math.min(100, atk.soulMeter + 8);
        defF.soulMeter = Math.min(100, defF.soulMeter + 10);
        hitstopTimer = 0.05;
        audio.playClick();
        gamepad.rumble('tap');
        spawnSparks(defF.x, 1.2, defF.z, '#38bdf8', 10, 5.5);

        if (defF.guardHp <= 0 || (move.guardCrush && atk.soulChargeTimer > 0)) {
          defF.guardHp = 65;
          defF.guarding = false;
          defF.giStagger = 0.65;
          atk.soulChargeTimer = 0;
          hitstopTimer = 0.13;
          camShake = 0.35;
          gamepad.rumble('big');
          addCallout(defF.x, 2.45, defF.z, '💥 GUARD CRUSH!!', '#f97316', 22);
        } else {
          addCallout(defF.x, 2.1, defF.z, '🛡️ GUARD', '#7dd3fc', 14);
        }
        return;
      }

      // 3. CLEAN HIT / COUNTER HIT / 2v2 TEAM CROSS-SLASH!
      const isCounter = Boolean(defF.attack || defF.giStagger > 0);
      const nowMs = performance.now();
      const isCrossSlash = is2v2 && defF.lastAttackerIdx !== -1 && defF.lastAttackerIdx !== atk.idx && (nowMs - defF.lastHitAt) < 1300;
      const isSoulBoost = atk.soulChargeTimer > 0;

      let dmg = move.dmg * atk.def.dmgMult;
      if (isCounter) dmg *= 1.22;
      if (isSoulBoost) { dmg *= 1.40; atk.soulChargeTimer = 0; }
      if (isCrossSlash) dmg *= 1.25;
      dmg = Math.round(dmg);

      defF.hp = Math.max(0, defF.hp - dmg);
      defF.hitstun = move.launchY > 3.5 ? 0.52 : 0.34;
      defF.attack = null;
      defF.giStagger = 0;
      defF.lastAttackerIdx = atk.idx;
      defF.lastHitAt = nowMs;

      if (atk.control === 'p1' || atk.control === 'p2') {
        totalDamageDealt += dmg;
      }
      atk.comboHits = (atk.comboTimer > 0 ? atk.comboHits : 0) + 1;
      atk.comboTimer = 1.65;
      if (atk.team === 'blue' && atk.comboHits > maxCombo) maxCombo = atk.comboHits;

      atk.soulMeter = Math.min(100, atk.soulMeter + 16);
      defF.soulMeter = Math.min(100, defF.soulMeter + 14);

      // Cervantes Soul Drain Throw heals +16 HP!
      if (move.cat === 'TH' && atk.def.id === 'cervantes') {
        atk.hp = Math.min(atk.hpMax, atk.hp + 18);
        addCallout(atk.x, 2.35, atk.z, '+18 SOUL DRAIN', '#4ade80', 14);
      }

      const pushAngle = isProjectile ? Math.atan2(defF.x - atk.x, defF.z - atk.z) : atk.yaw;
      const pushMult = isSoulBoost ? 1.38 : isCounter ? 1.18 : 1.0;
      defF.vx = Math.sin(pushAngle) * move.push * pushMult;
      defF.vz = Math.cos(pushAngle) * move.push * pushMult;
      if (move.launchY > 0) {
        defF.vy = Math.max(defF.vy, move.launchY * (isSoulBoost ? 1.2 : 1.0));
      }

      hitstopTimer = move.dmg >= 34 || isCounter ? 0.095 : 0.055;
      camShake = move.dmg >= 34 ? 0.38 : 0.20;
      audio.playArcadeFoley ? audio.playArcadeFoley(move.cat === 'K' ? 'hit' : 'slash') : audio.playSpark();
      gamepad.rumble(move.dmg >= 34 || isCounter ? 'big' : 'tap');
      spawnSparks(defF.x, defF.y + 1.2, defF.z, atk.def.trailHex, move.dmg >= 34 ? 22 : 14, 7.5);

      if (isCrossSlash) {
        addCallout(defF.x, 2.65, defF.z, `⚡ CROSS-SLASH -${dmg}!`, '#fde047', 22);
        if (atk.team === 'blue') hypeSession?.onGoodMove?.({ kind: 'big_play', bannerTitle: '⚡ TEAM CROSS-SLASH!', bannerSub: `${dmg} damage combo!`, bannerTone: 'gold' });
      } else if (isCounter) {
        addCallout(defF.x, 2.45, defF.z, `🔥 COUNTER -${dmg}!`, '#fb7185', 20);
      } else if (move.cat === 'TH') {
        addCallout(defF.x, 2.45, defF.z, `💥 ${atk.def.throwName.toUpperCase()} -${dmg}`, '#f59e0b', 18);
      } else {
        addCallout(defF.x, 2.15, defF.z, `-${dmg}`, '#fef08a', 17);
      }

      if (defF.hp <= 0) {
        defF.ko = true;
        defF.vy = 4.2;
        slowMoTimer = 0.72;
        camShake = 0.55;
        gamepad.rumble('trophy');
        spawnSparks(defF.x, 1.2, defF.z, '#facc15', 30, 10);
        addCallout(defF.x, 2.7, defF.z, '💥 K.O.!!', '#fde047', 30);
      }
    }

    // ---------------------------------------------------------------------
    // SMART MMR-SCALED AI BRAIN (8-WAY RUN, GUARD IMPACTS & COMBOS!)
    // ---------------------------------------------------------------------
    function stepAiFighter(f, dt) {
      const tgt = getTargetFighter(f);
      if (!tgt || tgt.ko) return { mx: 0, my: 0, guardHold: false };
      const dx = tgt.x - f.x;
      const dz = tgt.z - f.z;
      const dist = Math.hypot(dx, dz) || 0.01;
      const edgeDist = getEdgeDistance(f.x, f.z);

      f.aiThinkTimer -= dt;
      f.aiGuardTimer = Math.max(0, f.aiGuardTimer - dt);

      // Pull back from Ring-Out danger!
      if (edgeDist < 1.8) {
        const toCenterYaw = Math.atan2(-f.x, -f.z);
        f.vx += Math.sin(toCenterYaw) * 12 * dt;
        f.vz += Math.cos(toCenterYaw) * 12 * dt;
      }

      const guardHold = f.aiGuardTimer > 0;
      let fwd = 0;
      let strafe = 0;
      const idealRange = 2.65 * f.def.reachMult;

      if (dist > idealRange + 0.5) fwd = 0.85;
      else if (dist < idealRange - 0.9) fwd = -0.45;
      else strafe = f.aiStrafeDir * 0.72;

      if (f.aiThinkTimer <= 0) {
        f.aiThinkTimer = clamp(0.46 - aiSkillScale * 0.24, 0.14, 0.45) + Math.random() * 0.18;
        if (Math.random() < 0.32) f.aiStrafeDir *= -1;

        // React to incoming enemy attack with Guard or Guard Impact!
        if (tgt.attack && dist < 4.2 && Math.random() < 0.34 + aiSkillScale * 0.32) {
          f.aiGuardTimer = 0.38;
          if (Math.random() < aiSkillScale * 0.24 && f.giCooldown <= 0) {
            f.giWindow = 0.22;
            f.giCooldown = 1.2;
          }
        } else if (dist < idealRange + 1.1 && !f.attack && f.hitstun <= 0 && f.giStagger <= 0) {
          const r = Math.random();
          if (f.soulMeter >= 45 && r < 0.16 * aiSkillScale) {
            startMove(f, 'SPECIAL');
          } else if (tgt.guarding && dist < 2.5 && r < 0.48) {
            startMove(f, 'THROW');
          } else if (r < 0.34) {
            startMove(f, Math.random() < 0.28 ? 'LOW_A' : 'A1');
          } else if (r < 0.64) {
            startMove(f, Math.random() < 0.35 ? 'LOW_B' : Math.random() < 0.5 ? 'FWD_B' : 'B1');
          } else if (r < 0.88) {
            startMove(f, dist < 2.5 && getEdgeDistance(tgt.x, tgt.z) < 2.8 ? 'FWD_K' : 'K1');
          } else if (f.soulMeter >= 30 && f.soulChargeTimer <= 0) {
            f.soulMeter -= 25;
            f.soulChargeTimer = 2.6;
          }
        }
      }

      // Chain combo follow-ups smoothly
      if (f.attack && f.attack.move.next && f.attack.elapsed > f.attack.move.startup + 0.05 && Math.random() < 0.08 * aiSkillScale) {
        f.bufferBtn = f.attack.move.next;
        f.bufferTimer = 0.22;
      }

      return { fwd, strafe, guardHold, isAi: true };
    }

    // ---------------------------------------------------------------------
    // MAIN SIMULATION UPDATE (FIXED-STYLE CLAMPED DT)
    // ---------------------------------------------------------------------
    let lastTs = performance.now();
    let rafId = 0;
    let finishTid = null;
    let cleanedUp = false;
    let finished = false;
    let camYaw = 0;
    let camPos = [0, 5.2, 12.5];
    let camLook = [0, 1.2, 0];

    function updateSim(rawDt) {
      if (matchPaused) return;
      const timeScale = slowMoTimer > 0 ? 0.28 : 1.0;
      if (slowMoTimer > 0) slowMoTimer = Math.max(0, slowMoTimer - rawDt);
      if (camShake > 0) camShake = Math.max(0, camShake - rawDt * 1.8);

      if (hitstopTimer > 0) {
        hitstopTimer = Math.max(0, hitstopTimer - rawDt);
        return;
      }
      const dt = rawDt * timeScale;

      // Update Particles & Callouts
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.vy -= 14 * dt;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = callouts.length - 1; i >= 0; i--) {
        const c = callouts[i];
        c.life -= rawDt;
        c.y += rawDt * 0.65;
        if (c.life <= 0) callouts.splice(i, 1);
      }

      // Update Projectiles (Cervantes Geo Da Ray Pistol Bolt & Nightmare Crimson Wave!)
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        pr.life -= dt;
        pr.x += pr.vx * dt;
        pr.z += pr.vz * dt;
        if (Math.random() < 0.6) spawnSparks(pr.x, pr.y, pr.z, pr.hex, 1, 2.2);
        let hitSomething = false;
        fighters.forEach((ft) => {
          if (ft.team !== pr.team && !ft.ko && !pr.hitIds.has(ft.idx)) {
            if (Math.hypot(ft.x - pr.x, ft.z - pr.z) < pr.radius) {
              pr.hitIds.add(ft.idx);
              resolveHit(pr.owner, ft, pr.move, true);
              hitSomething = true;
            }
          }
        });
        if (pr.life <= 0 || (hitSomething && !pr.pierce)) projectiles.splice(i, 1);
      }

      // Round Phase State Machine
      if (phase === 'intro') {
        phaseTimer -= rawDt;
        if (phaseTimer <= 0.45 && bannerText !== 'FIGHT!!') {
          bannerText = 'FIGHT!!';
          bannerSub = 'TRANSGRESS HISTORY & STRIKE!';
          bannerColor = '#4ade80';
          audio.playSuccess();
        }
        if (phaseTimer <= 0) {
          phase = 'fight';
          bannerText = '';
          bannerSub = '';
        }
        return;
      }

      if (phase === 'round_over') {
        phaseTimer -= rawDt;
        // Let ring-out falls continue dramatically
        fighters.forEach((f) => {
          if (f.ringOut) {
            f.vy -= 18 * dt;
            f.y += f.vy * dt;
            f.x += f.vx * dt;
            f.z += f.vz * dt;
            f.ringOutSpin += dt * 4.5;
          }
        });
        if (phaseTimer <= 0) {
          if (blueRounds >= roundsToWin || redRounds >= roundsToWin) {
            phase = 'match_over';
            finishMatch();
          } else {
            roundNum += 1;
            spawnRound();
          }
        }
        return;
      }

      if (phase === 'match_over') return;

      // Active Round Timer
      roundTimer = Math.max(0, roundTimer - dt);

      // Step every Fighter
      fighters.forEach((f) => {
        if (f.giWindow > 0) f.giWindow = Math.max(0, f.giWindow - dt);
        if (f.giCooldown > 0) f.giCooldown = Math.max(0, f.giCooldown - dt);
        if (f.giFlash > 0) f.giFlash = Math.max(0, f.giFlash - dt);
        if (f.giStagger > 0) f.giStagger = Math.max(0, f.giStagger - dt);
        if (f.hitstun > 0) f.hitstun = Math.max(0, f.hitstun - dt);
        if (f.soulChargeTimer > 0) f.soulChargeTimer = Math.max(0, f.soulChargeTimer - dt);
        if (f.comboTimer > 0) f.comboTimer = Math.max(0, f.comboTimer - dt);
        if (f.bufferTimer > 0) f.bufferTimer = Math.max(0, f.bufferTimer - dt);
        if (!f.guarding && f.guardHp < 100) f.guardHp = Math.min(100, f.guardHp + dt * 11);
        f.soulMeter = Math.min(100, f.soulMeter + dt * 3.8);

        if (f.ringOut) {
          f.vy -= 18 * dt;
          f.y += f.vy * dt;
          f.x += f.vx * dt;
          f.z += f.vz * dt;
          f.ringOutSpin += dt * 4.5;
          return;
        }
        if (f.ko) {
          f.vy -= 18 * dt;
          f.y = Math.max(0, f.y + f.vy * dt);
          f.x += f.vx * dt;
          f.z += f.vz * dt;
          f.vx *= Math.pow(0.05, dt);
          f.vz *= Math.pow(0.05, dt);
          return;
        }

        const tgt = getTargetFighter(f);
        const toTgtYaw = tgt ? Math.atan2(tgt.x - f.x, tgt.z - f.z) : f.yaw;
        if (!f.attack && f.hitstun <= 0) {
          f.yaw = lerpAngle(f.yaw, toTgtYaw, clamp(dt * 12, 0, 1));
        }

        const inp = f.control === 'ai' ? stepAiFighter(f, dt) : readFighterInput(f);

        // Process Human Controller / Keyboard Inputs
        if (inp && !inp.isAi) {
          if (inp.pressTGT && is2v2) cycleTarget(f);
          if (inp.pressSC && f.soulMeter >= 25 && f.soulChargeTimer <= 0 && !f.attack) {
            f.soulMeter -= 25;
            f.soulChargeTimer = 2.8;
            audio.playSpark();
            gamepad.rumble('tap');
            spawnSparks(f.x, 1.1, f.z, '#facc15', 18, 6);
            addCallout(f.x, 2.4, f.z, '✨ SOUL CHARGE!', '#fde047', 19);
          }

          // Convert Screen/Camera-Relative Stick into Fighter-Relative Forward & 8-Way Sidestep!
          const refCamYaw = (is2v2 && isXboxSplitscreenActive({ coopHint: true }))
            ? (toTgtYaw + Math.PI * 0.5)
            : camYaw;
          const fwdX = Math.sin(toTgtYaw);
          const fwdZ = Math.cos(toTgtYaw);
          const camRightX = Math.cos(refCamYaw);
          const camRightZ = -Math.sin(refCamYaw);
          const camFwdX = -Math.sin(refCamYaw);
          const camFwdZ = -Math.cos(refCamYaw);

          const worldInX = inp.mx * camRightX - inp.my * camFwdX;
          const worldInZ = inp.mx * camRightZ - inp.my * camFwdZ;
          const forwardAmt = worldInX * fwdX + worldInZ * fwdZ;
          const sideAmt = worldInX * (-fwdZ) + worldInZ * fwdX;
          const mag = Math.hypot(inp.mx, inp.my);

          // GUARD & GUARD IMPACT (→+G or ←+G!)
          f.guarding = Boolean(inp.guardHold && !f.attack && f.hitstun <= 0 && f.giStagger <= 0);
          f.crouching = Boolean(f.guarding && inp.my > 0.45);
          if (inp.pressG && Math.abs(forwardAmt) > 0.35 && f.giCooldown <= 0 && !f.attack && f.hitstun <= 0) {
            f.giWindow = 0.24;
            f.giCooldown = 0.72;
            audio.playClick();
            spawnSparks(f.x + fwdX * 0.6, 1.2, f.z + fwdZ * 0.6, '#4ade80', 8, 4.0);
          }

          // Attack buttons
          if (inp.pressSP) triggerActionButton(f, 'SP', forwardAmt, sideAmt, mag > 0.65);
          else if (inp.pressTH) triggerActionButton(f, 'TH', forwardAmt, sideAmt, mag > 0.65);
          else if (inp.pressA) triggerActionButton(f, 'A', forwardAmt, sideAmt, mag > 0.65);
          else if (inp.pressB) triggerActionButton(f, 'B', forwardAmt, sideAmt, mag > 0.65);
          else if (inp.pressK) triggerActionButton(f, 'K', forwardAmt, sideAmt, mag > 0.65);

          // True 8-Way Run Movement (Full 3D Stage Freedom!)
          if (!f.attack && f.hitstun <= 0 && f.giStagger <= 0) {
            const spd = f.def.moveSpd * (f.guarding ? 0.34 : 1.0);
            if (mag > 0.14) {
              const normX = worldInX / Math.max(0.01, Math.hypot(worldInX, worldInZ));
              const normZ = worldInZ / Math.max(0.01, Math.hypot(worldInX, worldInZ));
              f.vx = normX * spd * Math.min(1, mag);
              f.vz = normZ * spd * Math.min(1, mag);
            } else {
              f.vx *= Math.pow(0.001, dt);
              f.vz *= Math.pow(0.001, dt);
            }
          }
        } else if (inp && inp.isAi) {
          f.guarding = Boolean(inp.guardHold && !f.attack && f.hitstun <= 0 && f.giStagger <= 0);
          if (!f.attack && f.hitstun <= 0 && f.giStagger <= 0) {
            const spd = f.def.moveSpd * (f.guarding ? 0.35 : 0.88);
            const fwdX = Math.sin(toTgtYaw);
            const fwdZ = Math.cos(toTgtYaw);
            const rx = -fwdZ;
            const rz = fwdX;
            f.vx = (fwdX * inp.fwd + rx * inp.strafe) * spd;
            f.vz = (fwdZ * inp.fwd + rz * inp.strafe) * spd;
          }
        }

        // Step Active Attack Hitbox Frame Window
        if (f.attack) {
          const atkState = f.attack;
          const m = atkState.move;
          atkState.elapsed += dt;
          f.vx *= Math.pow(0.04, dt);
          f.vz *= Math.pow(0.04, dt);

          // Spawn Special Projectiles (Cervantes Geo Da Ray Pistol Shot / Nightmare Crimson Soul Wave!)
          if (atkState.key === 'SPECIAL' && !atkState.spawnedProj && atkState.elapsed >= m.startup * 0.85) {
            atkState.spawnedProj = true;
            if (f.def.specialKind === 'pistol_charge' || f.def.specialKind === 'soul_wave' || f.def.specialKind === 'wave_cleave') {
              const spd = f.def.specialKind === 'pistol_charge' ? 18.5 : 13.0;
              if (projectiles.length >= 16) projectiles.shift();
              projectiles.push({
                owner: f,
                team: f.team,
                x: f.x + Math.sin(f.yaw) * 1.1,
                y: 1.15,
                z: f.z + Math.cos(f.yaw) * 1.1,
                vx: Math.sin(f.yaw) * spd,
                vz: Math.cos(f.yaw) * spd,
                radius: f.def.specialKind === 'soul_wave' ? 1.45 : 0.95,
                hex: f.def.trailHex,
                pierce: f.def.specialKind === 'soul_wave',
                life: 0.72,
                hitIds: new Set(),
                move: { ...m, dmg: Math.round(m.dmg * 0.78) }
              });
            }
          }

          // Active strike hit-detection (Respects 8-Way Run Sidestepping on Verticals!)
          if (f.attack === atkState && atkState.elapsed >= m.startup && atkState.elapsed <= m.startup + m.active) {
            const effRange = m.range * f.def.reachMult;
            const halfArcRad = ((m.arcDeg * Math.PI) / 180) * 0.5;
            for (let oi = 0; oi < fighters.length; oi++) {
              // Guard Impact inside resolveHit() clears f.attack to null — exit hit loop immediately!
              if (f.attack !== atkState) break;
              const other = fighters[oi];
              if (!other || other.team === f.team || other.ko || atkState.hitIds.has(other.idx)) continue;
              const dx = other.x - f.x;
              const dz = other.z - f.z;
              const d = Math.hypot(dx, dz);
              if (d <= effRange) {
                const angToOther = Math.atan2(dx, dz);
                const diff = Math.abs(normAngle(angToOther - f.yaw));
                if (diff <= halfArcRad) {
                  atkState.hitIds.add(other.idx);
                  resolveHit(f, other, m, false);
                } else if (!m.tracking && diff < 1.05 && other.moveSpeedMag > 2.2 && !atkState.hitIds.has(-other.idx - 10)) {
                  // Clear Dreamcast feedback when 8-Way Run cleanly dodges a Vertical slash!
                  atkState.hitIds.add(-other.idx - 10);
                  addCallout(other.x, 2.3, other.z, '💨 8-WAY SIDESTEP!', '#38bdf8', 15);
                }
              }
            }
          }

          // Combo chain cancel or attack finish (ONLY if attack wasn't Guard-Impacted / interrupted!)
          if (f.attack === atkState) {
            if (f.bufferBtn && f.bufferTimer > 0 && atkState.elapsed >= m.startup + m.active * 0.7) {
              const nxt = f.bufferBtn;
              f.bufferBtn = null;
              f.bufferTimer = 0;
              startMove(f, nxt);
            } else if (atkState.elapsed >= m.startup + m.active + m.recovery) {
              f.attack = null;
            }
          }
        }

        // Integrate Physics (Gravity + Knockback Drag)
        if (f.hitstun > 0 || f.giStagger > 0) {
          f.vx *= Math.pow(0.08, dt);
          f.vz *= Math.pow(0.08, dt);
        }
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        if (!Number.isFinite(f.x) || !Number.isFinite(f.z) || !Number.isFinite(f.yaw)) {
          f.x = 0; f.y = 0; f.z = 0; f.vx = 0; f.vy = 0; f.vz = 0; f.yaw = 0;
        }
        if (f.y > 0 || f.vy > 0) {
          f.vy -= 18 * dt;
          f.y = Math.max(0, f.y + f.vy * dt);
          if (f.y <= 0) f.vy = 0;
        }
        f.moveSpeedMag = Math.hypot(f.vx, f.vz);
        if (f.moveSpeedMag > 0.3 && f.y <= 0.05) {
          f.runPhase += dt * f.moveSpeedMag * 2.1;
        }

        // Prevent Fighter-Fighter Body Overlap
        fighters.forEach((other) => {
          if (other.idx <= f.idx || other.ko || other.ringOut) return;
          const dx = other.x - f.x;
          const dz = other.z - f.z;
          const dist = Math.hypot(dx, dz) || 0.001;
          const minDist = 1.05;
          if (dist < minDist) {
            const push = (minDist - dist) * 0.5;
            const nx = dx / dist;
            const nz = dz / dist;
            f.x -= nx * push; f.z -= nz * push;
            other.x += nx * push; other.z += nz * push;
          }
        });

        // REAL SOULCALIBUR RING OUT CHECK!!
        const edgeDist = getEdgeDistance(f.x, f.z);
        if (edgeDist < -0.35) {
          // Only trigger Ring-Out if pushed/knocked or running boldly off edge
          if (f.hitstun > 0 || f.giStagger > 0 || f.y > 0.05 || edgeDist < -0.75) {
            f.ringOut = true;
            f.ko = true;
            f.hp = 0;
            f.vy = Math.max(2.6, f.vy);
            slowMoTimer = 0.85;
            camShake = 0.6;
            if (f.team === 'red') totalRingOuts += 1;
            audio.playArcadeFoley ? audio.playArcadeFoley('explosion') : audio.playSuccess();
            gamepad.rumble('trophy');
            spawnSparks(f.x, 0.5, f.z, stageDef.ringOutKind === 'ocean' ? '#38bdf8' : '#facc15', 34, 11);
            addCallout(f.x, 2.5, f.z, '🌊 RING OUT!!', '#facc15', 30);
            if (f.team === 'red') hypeSession?.onGoodMove?.({ kind: 'big_play', bannerTitle: '🌊 RING OUT!!', bannerSub: 'Launched straight off the stage!', bannerTone: 'gold', forceFlirt: true });
          } else {
            // Subtle ledge toe-catch while walking neutrally unless knocked
            const backYaw = Math.atan2(-f.x, -f.z);
            f.x += Math.sin(backYaw) * 0.14;
            f.z += Math.cos(backYaw) * 0.14;
          }
        }
      });

      // Check Round Victory Condition
      const blueAlive = fighters.filter((f) => f.team === 'blue' && !f.ko).length;
      const redAlive = fighters.filter((f) => f.team === 'red' && !f.ko).length;
      if (blueAlive === 0 || redAlive === 0 || roundTimer <= 0) {
        phase = 'round_over';
        phaseTimer = 2.35;
        let blueWonRound = false;
        if (redAlive === 0 && blueAlive > 0) blueWonRound = true;
        else if (blueAlive === 0 && redAlive > 0) blueWonRound = false;
        else {
          const bHp = fighters.filter((f) => f.team === 'blue').reduce((s, f) => s + f.hp / f.hpMax, 0);
          const rHp = fighters.filter((f) => f.team === 'red').reduce((s, f) => s + f.hp / f.hpMax, 0);
          blueWonRound = bHp >= rHp;
        }

        const wasRingOut = fighters.some((f) => f.ringOut);
        if (blueWonRound) {
          blueRounds += 1;
          bannerText = wasRingOut ? 'RING OUT!! BLUE WINS!' : roundTimer <= 0 ? 'TIME OVER — BLUE!' : 'K.O.!! BLUE WINS!';
          bannerColor = '#4ade80';
          burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 22);
        } else {
          redRounds += 1;
          bannerText = wasRingOut ? 'RING OUT!! RED WINS!' : roundTimer <= 0 ? 'TIME OVER — RED!' : 'K.O.!! RED WINS!';
          bannerColor = '#fb7185';
          screenPunch();
        }
        bannerSub = `ROUNDS: BLUE ${blueRounds} — ${redRounds} RED (First to ${roundsToWin})`;
      }
    }

    function finishMatch() {
      if (finished) return;
      finished = true;
      const won = blueRounds >= roundsToWin;
      const hpRatio = fighters.filter((f) => f.team === 'blue').reduce((s, f) => s + f.hp / f.hpMax, 0) / Math.max(1, fighters.filter((f) => f.team === 'blue').length);
      const pct = clamp(
        Math.round((won ? 76 : 36) + (blueRounds - redRounds) * 5 + totalGuardImpacts * 4 + totalRingOuts * 6 + hpRatio * 10),
        18,
        100
      );
      const comboKey = is2v2 ? `${p1Def.id}+${p2Def.id}` : p1Def.id;
      const comboLabel = is2v2 ? `${p1Def.icon} ${p1Def.name} + ${p2Def.icon} ${p2Def.name}` : `${p1Def.icon} ${p1Def.name}`;
      const summary = `${won ? '⚔️ SOUL VICTORY!' : '💔 DEFEATED'} (${blueRounds}-${redRounds} Rounds · ${totalRingOuts} Ring-Outs · ${totalGuardImpacts} Guard Impacts · Max ${maxCombo}-Hit Combo!)`;

      screenAuraFlash(won ? 'gold' : 'crimson');
      if (won) hypeSession?.onVictory?.();
      else hypeSession?.onDefeat?.();
      finishTid = setTimeout(() => {
        finishTid = null;
        if (cleanedUp) return;
        teardownAll();
        onFinish({
          won,
          pct,
          score: pct,
          streak: maxCombo,
          mmrComboKey: comboKey,
          mmrComboLabel: comboLabel,
          alreadyVoicedOutcome: true,
          outcomeSummary: summary
        });
      }, 950);
    }

    // ---------------------------------------------------------------------
    // HARDWARE WEBGL 3D SCENE RENDERER (SINGLE OR TRUE 2-PAD SPLITSCREEN!)
    // ---------------------------------------------------------------------
    function drawStageEnvironment(nowSec) {
      // Main Fighting Platform
      if (stageDef.shape === 'rect') {
        engine.drawPart('box', 0, -0.5, 0, 0, 0, 0, stageDef.halfW * 2, 1.0, stageDef.halfD * 2, {
          color: [1, 1, 1, 1], texKey: 'floor', uvScale: [3, 2], roughness: 0.52, procTex: 1.0, planarRefl: 0.36
        });
        // Ship Gunwale Rails & Glowing Brass Corners (with open Ring-Out gaps!)
        const hw = stageDef.halfW;
        const hd = stageDef.halfD;
        engine.drawPart('box', 0, 0.14, -hd - 0.12, 0, 0, 0, hw * 1.1, 0.28, 0.24, { color: hexToRgb(stageDef.trimHex), metalness: 0.72, procTex: 2.0 });
        engine.drawPart('box', 0, 0.14,  hd + 0.12, 0, 0, 0, hw * 1.1, 0.28, 0.24, { color: hexToRgb(stageDef.trimHex), metalness: 0.72, procTex: 2.0 });
        // Pirate Mast & Vertex-Displaced Flow-Map Sunset Ocean Waves below!
        engine.drawPart('cyl', 0, 5.5, -hd - 1.5, 0, 0, 0, 0.48, 12.0, 0.48, { color: [0.35, 0.18, 0.08, 1], roughness: 0.75 });
        engine.drawPart('box', 0, 8.2, -hd - 1.4, 0, 0, 0, 9.0, 0.28, 0.28, { color: [0.38, 0.20, 0.10, 1] });
        engine.drawPart('planeHi', 0, -4.5 + Math.sin(nowSec * 1.6) * 0.22, 0, 0, 0, 0, 130, 1, 130, {
          color: [0.06, 0.18, 0.34, 0.94], roughness: 0.16, metalness: 0.45,
          displacement: 0.65, flow: 1.0, procTex: 4.0, planarRefl: 0.88
        });
      } else {
        const r = stageDef.radius;
        // Polished Octagonal Stone/Shrine/Marble Platform with Planar Reflection!
        engine.drawPart('cyl', 0, -0.55, 0, 0, Math.PI * 0.125, 0, r * 2.06, 1.1, r * 2.06, {
          color: [1, 1, 1, 1], texKey: 'floor', uvScale: [2.5, 2.5], roughness: 0.44, procTex: 3.0, planarRefl: 0.56
        });
        // Glowing Golden Ring-Out Rim Ring (sits slightly below floor top & wider so stone tiles show cleanly!)
        engine.drawPart('cyl', 0, -0.07, 0, 0, Math.PI * 0.125, 0, r * 2.15, 0.08, r * 2.15, {
          color: hexToRgb(stageDef.trimHex), metalness: 0.78, roughness: 0.24, emissive: 0.32, procTex: 2.0
        });
        // Vertex-Displaced Swirling Mist / Abyss Sea Far Below!
        engine.drawPart('planeHi', 0, -10.5, 0, 0, 0, 0, 140, 1, 140, {
          color: [stageDef.fogColor[0] * 0.9, stageDef.fogColor[1] * 0.9, stageDef.fogColor[2] * 1.1, 1],
          roughness: 0.75, displacement: 0.72, flow: 0.85, procTex: 4.0
        });
      }

      // Dramatic Background Pillars / Torii Gates / Torch Braziers outside the Ring-Out drop!
      const pCount = stageDef.pillars || 4;
      for (let i = 0; i < pCount; i++) {
        const ang = (i / pCount) * Math.PI * 2 + Math.PI * 0.25;
        const dist = (stageDef.radius || 9.0) + 4.8;
        const px = Math.cos(ang) * dist;
        const pz = Math.sin(ang) * dist;
        const col = stageDef.id === 'fuma_shrine'
          ? [0.78, 0.12, 0.16, 1]
          : stageDef.id === 'athens_acropolis'
          ? [0.92, 0.90, 0.86, 1]
          : [0.30, 0.34, 0.42, 1];
        engine.drawPart('cyl', px, 2.2, pz, 0, 0, 0, 0.85, 8.8, 0.85, { color: col, roughness: 0.58, procTex: 3.0 });
        // Vertex-Displaced Flickering Flow-Map Torch Flame Beacon atop each pillar!
        const fl = 0.55 + Math.sin(nowSec * 9 + i * 2) * 0.15;
        engine.drawPart('sphere', px, 6.9, pz, 0, 0, 0, fl, fl * 1.4, fl, {
          color: [1.0, 0.58, 0.14, 0.95], emissive: 1.35, displacement: 0.20, flow: 1.0, procTex: 4.0
        });
      }

      // Danger Edge Warning Ring around fighters close to Ring-Out!
      fighters.forEach((f) => {
        if (f.ko || f.ringOut) return;
        const ed = getEdgeDistance(f.x, f.z);
        if (ed < 1.85) {
          const pulse = 0.45 + Math.sin(nowSec * 14) * 0.35;
          engine.drawPart('cyl', f.x, 0.08, f.z, 0, 0, 0, 1.75, 0.03, 1.75, {
            color: [1.0, 0.22, 0.18, pulse], emissive: 0.95
          });
        }
      });

      // Draw All 3D Weapon Masters
      fighters.forEach((f) => drawFighter3D(engine, f, nowSec));

      // Draw Glowing Projectiles (Cervantes Pistol Bolt / Nightmare Soul Wave!)
      projectiles.forEach((pr) => {
        engine.drawPart('sphere', pr.x, pr.y, pr.z, 0, 0, 0, pr.radius * 0.65, pr.radius * 0.5, pr.radius * 0.95, {
          color: hexToRgb(pr.hex), emissive: 1.0, roughness: 0.1
        });
      });

      // Draw Hit Sparks & Fire Particles
      particles.forEach((p) => {
        const a = clamp(p.life / p.maxLife, 0, 1);
        engine.drawPart('sphere', p.x, p.y, p.z, 0, 0, 0, p.size * a, p.size * a, p.size * a, {
          color: [p.rgb[0], p.rgb[1], p.rgb[2], a], emissive: 1.0
        });
      });
    }

    function render2dOverlay(nowSec, splitActive) {
      const W = hudCanvas.width;
      const H = hudCanvas.height;
      hudCtx.clearRect(0, 0, W, H);

      // Draw Projectiles / Weapon Slash Arcs & Floating 3D Callouts
      const drawProjectedCallouts = (vp = null) => {
        callouts.forEach((c) => {
          const pt = engine.project(c.x, c.y, c.z, vp);
          if (!pt) return;
          const a = clamp(c.life / c.maxLife, 0, 1);
          hudCtx.save();
          hudCtx.globalAlpha = a;
          hudCtx.font = `900 ${Math.round(c.size * (W / 1100))}px "Plus Jakarta Sans", sans-serif`;
          hudCtx.textAlign = 'center';
          hudCtx.lineWidth = 4;
          hudCtx.strokeStyle = 'rgba(6,4,14,0.92)';
          hudCtx.strokeText(c.text, pt.x, pt.y);
          hudCtx.fillStyle = c.color;
          hudCtx.fillText(c.text, pt.x, pt.y);
          hudCtx.restore();
        });

        // Floating Fighter Edge Danger & Target Reticle
        fighters.forEach((f) => {
          if (f.ko || f.ringOut) return;
          const pt = engine.project(f.x, f.y + 2.35, f.z, vp);
          if (!pt) return;
          const isTgt = fighters[0]?.targetIdx === f.idx && is2v2;
          const ed = getEdgeDistance(f.x, f.z);
          hudCtx.save();
          hudCtx.textAlign = 'center';
          hudCtx.font = `800 ${Math.max(11, Math.round(12 * (W / 1100)))}px "Plus Jakarta Sans", sans-serif`;
          const tag = `${f.def.icon} ${f.def.name}${isTgt ? ' 🎯' : ''}`;
          hudCtx.fillStyle = 'rgba(8,6,18,0.72)';
          hudCtx.fillRect(pt.x - 52, pt.y - 14, 104, 18);
          hudCtx.fillStyle = f.team === 'blue' ? '#7dd3fc' : '#fda4af';
          hudCtx.fillText(tag, pt.x, pt.y - 1);
          if (ed < 1.85) {
            hudCtx.fillStyle = '#fde047';
            hudCtx.fillText('⚠️ RING EDGE!', pt.x, pt.y - 19);
          }
          hudCtx.restore();
        });
      };

      if (!splitActive) drawProjectedCallouts(null);
      else {
        drawSplitscreenDividerOverlay(hudCtx, W, H, {
          mode: 'side',
          p1Label: `P1 ${p1Def.name}`,
          p2Label: `P2 ${p2Def.name}`,
          accent1: '#38bdf8',
          accent2: '#f472b6'
        });
      }

      // CLASSIC DREAMCAST SOULCALIBUR TOP HEALTH & GUARD BARS!
      const barW = Math.min(W * 0.38, 430);
      const barH = Math.max(16, Math.round(H * 0.032));
      const topY = Math.round(H * 0.03);
      const midX = W * 0.5;

      // Center Dreamcast Round Clock Medallion
      hudCtx.save();
      hudCtx.beginPath();
      hudCtx.arc(midX, topY + barH * 1.1, Math.max(26, barH * 1.65), 0, Math.PI * 2);
      hudCtx.fillStyle = 'rgba(12,8,28,0.92)';
      hudCtx.fill();
      hudCtx.lineWidth = 3;
      hudCtx.strokeStyle = '#facc15';
      hudCtx.stroke();
      hudCtx.fillStyle = roundTimer <= 10 ? '#fb7185' : '#fef08a';
      hudCtx.font = `900 ${Math.max(18, Math.round(barH * 1.25))}px "Playfair Display", serif`;
      hudCtx.textAlign = 'center';
      hudCtx.textBaseline = 'middle';
      hudCtx.fillText(String(Math.ceil(roundTimer)).padStart(2, '0'), midX, topY + barH * 1.1);
      hudCtx.restore();

      // Render Team Bars (1 per side in 1v1, 2 stacked per side in 2v2!)
      const blueFighters = fighters.filter((f) => f.team === 'blue');
      const redFighters = fighters.filter((f) => f.team === 'red');

      const drawFighterBar = (f, side, rowIdx) => {
        const y = topY + rowIdx * (barH + 24);
        const h = is2v2 ? Math.round(barH * 0.84) : barH;
        const x = side === 'left' ? midX - 44 - barW : midX + 44;
        const hpFrac = clamp(f.hp / f.hpMax, 0, 1);
        const guardFrac = clamp(f.guardHp / 100, 0, 1);
        const soulFrac = clamp(f.soulMeter / 100, 0, 1);

        // Background track
        hudCtx.fillStyle = 'rgba(10,8,22,0.86)';
        hudCtx.fillRect(x, y, barW, h);
        // HP Fill (drains toward center just like SoulCalibur!)
        const fillW = barW * hpFrac;
        const hpCol = hpFrac > 0.5 ? '#22c55e' : hpFrac > 0.25 ? '#eab308' : '#ef4444';
        hudCtx.fillStyle = hpCol;
        if (side === 'left') hudCtx.fillRect(x + (barW - fillW), y + 2, fillW, h - 4);
        else hudCtx.fillRect(x, y + 2, fillW, h - 4);
        hudCtx.strokeStyle = f.soulChargeTimer > 0 ? '#fde047' : 'rgba(255,255,255,0.65)';
        hudCtx.lineWidth = 2;
        hudCtx.strokeRect(x, y, barW, h);

        // Guard Gauge + Soul Art Meter thin bars right underneath
        const subY = y + h + 3;
        hudCtx.fillStyle = 'rgba(15,23,42,0.85)';
        hudCtx.fillRect(x, subY, barW * 0.48, 5);
        hudCtx.fillStyle = guardFrac > 0.45 ? '#38bdf8' : '#f97316';
        hudCtx.fillRect(x, subY, barW * 0.48 * guardFrac, 5);

        const sx = x + barW * 0.52;
        hudCtx.fillStyle = 'rgba(15,23,42,0.85)';
        hudCtx.fillRect(sx, subY, barW * 0.48, 5);
        hudCtx.fillStyle = f.soulMeter >= 35 ? '#facc15' : '#a855f7';
        hudCtx.fillRect(sx, subY, barW * 0.48 * soulFrac, 5);

        // Fighter Name & Weapon
        hudCtx.font = `800 ${Math.max(11, Math.round(h * 0.68))}px "Plus Jakarta Sans", sans-serif`;
        hudCtx.fillStyle = '#fff7fb';
        hudCtx.textAlign = side === 'left' ? 'left' : 'right';
        hudCtx.fillText(`${f.def.icon} ${f.def.name}${f.soulMeter >= 35 ? ' 🔥' : ''}`, side === 'left' ? x + 4 : x + barW - 4, y - 5);
      };

      blueFighters.forEach((f, i) => drawFighterBar(f, 'left', i));
      redFighters.forEach((f, i) => drawFighterBar(f, 'right', i));

      // Round Victory Orbs (Classic SoulCalibur Glowing Gold Spheres!)
      const orbY = topY + (is2v2 ? 2 : 1) * (barH + 24) + 6;
      for (let i = 0; i < roundsToWin; i++) {
        hudCtx.beginPath();
        hudCtx.arc(midX - 58 - i * 20, orbY, 7, 0, Math.PI * 2);
        hudCtx.fillStyle = i < blueRounds ? '#facc15' : 'rgba(255,255,255,0.22)';
        hudCtx.fill();
        hudCtx.strokeStyle = '#fde047';
        hudCtx.lineWidth = 1.5;
        hudCtx.stroke();

        hudCtx.beginPath();
        hudCtx.arc(midX + 58 + i * 20, orbY, 7, 0, Math.PI * 2);
        hudCtx.fillStyle = i < redRounds ? '#f43f5e' : 'rgba(255,255,255,0.22)';
        hudCtx.fill();
        hudCtx.strokeStyle = '#fb7185';
        hudCtx.stroke();
      }

      // Live Combo Counter Badge
      if (fighters[0]?.comboHits >= 2 && fighters[0]?.comboTimer > 0) {
        hudCtx.save();
        hudCtx.font = `900 ${Math.max(22, Math.round(W * 0.026))}px "Playfair Display", serif`;
        hudCtx.fillStyle = '#fde047';
        hudCtx.strokeStyle = 'rgba(0,0,0,0.85)';
        hudCtx.lineWidth = 5;
        hudCtx.textAlign = 'left';
        const txt = `${fighters[0].comboHits} HITS!!`;
        hudCtx.strokeText(txt, 26, H * 0.38);
        hudCtx.fillText(txt, 26, H * 0.38);
        hudCtx.restore();
      }

      // Giant Dreamcast Announcer Banner (PAUSED / BATTLE 1 / FIGHT!! / K.O.!! / RING OUT!!)
      const showBanner = matchPaused ? '⏸ PAUSED' : bannerText;
      const showSub = matchPaused ? 'Press [Start] to Resume · Click Roster or Exit above' : bannerSub;
      if (showBanner) {
        hudCtx.save();
        hudCtx.fillStyle = 'rgba(6,4,16,0.56)';
        hudCtx.fillRect(0, H * 0.40, W, H * 0.21);
        hudCtx.textAlign = 'center';
        hudCtx.font = `900 ${Math.max(28, Math.round(W * 0.048))}px "Playfair Display", serif`;
        hudCtx.lineWidth = 7;
        hudCtx.strokeStyle = 'rgba(0,0,0,0.92)';
        hudCtx.strokeText(showBanner, W * 0.5, H * 0.50);
        hudCtx.fillStyle = matchPaused ? '#fef08a' : bannerColor;
        hudCtx.fillText(showBanner, W * 0.5, H * 0.50);
        if (showSub) {
          hudCtx.font = `700 ${Math.max(13, Math.round(W * 0.014))}px "Plus Jakarta Sans", sans-serif`;
          hudCtx.fillStyle = '#e2e8f0';
          hudCtx.fillText(showSub, W * 0.5, H * 0.565);
        }
        hudCtx.restore();
      }
    }

    const onContextLost = (e) => { e.preventDefault(); };
    glCanvas.addEventListener('webglcontextlost', onContextLost);

    function frame(ts) {
      if (cleanedUp) return;
      try {
        const rawDt = clamp((ts - lastTs) / 1000, 0.001, 0.05);
        lastTs = ts;
        const nowSec = ts / 1000;
        syncSizes();
        updateSim(rawDt);

        const splitActive = is2v2 && isXboxSplitscreenActive({ coopHint: true });
        const shakeX = camShake > 0 ? (Math.random() - 0.5) * camShake * 0.7 : 0;
        const shakeY = camShake > 0 ? (Math.random() - 0.5) * camShake * 0.5 : 0;

        if (!engine.gl.isContextLost?.()) {
          if (splitActive && fighters.length >= 2) {
            // TRUE HARDWARE WEBGL 3D SIDE-BY-SIDE SPLITSCREEN FOR 2 CONTROLLERS IN 2v2!!
            [0, 1].forEach((pIdx) => {
              const me = fighters[pIdx];
              const tgt = me ? getTargetFighter(me) : null;
              if (!me || !tgt) return;
              const vp = applyWebGlSplitViewport(engine.gl, glCanvas, pIdx, 'side');
              const mx = (me.x + tgt.x) * 0.5;
              const mz = (me.z + tgt.z) * 0.5;
              const sep = Math.max(4.5, Math.hypot(tgt.x - me.x, tgt.z - me.z));
              const lineYaw = Math.atan2(tgt.x - me.x, tgt.z - me.z);
              const sideYaw = lineYaw + Math.PI * 0.5;
              const dist = clamp(sep * 1.15 + 3.2, 7.2, 14.5);
              const eye = [mx + Math.sin(sideYaw) * dist + shakeX, 3.6 + dist * 0.16 + shakeY, mz + Math.cos(sideYaw) * dist];
              engine.beginFrame(eye, [mx, 1.15, mz], { fovDeg: 52, clearRgb: stageDef.skyRgb, splitViewport: vp });
              drawStageEnvironment(nowSec);
            });
            resetWebGlFullViewport(engine.gl, glCanvas);
            engine.endFrame();
          } else if (fighters.length > 0) {
            // Classic Smooth SoulCalibur 1 Dynamic Orbital 3D Duel Camera!
            const active = fighters.filter((f) => !f.ringOut);
            const list = active.length ? active : fighters;
            let avgX = 0; let avgZ = 0;
            list.forEach((f) => { avgX += f.x; avgZ += f.z; });
            avgX /= list.length;
            avgZ /= list.length;
            let maxSpread = 3.5;
            list.forEach((f) => { maxSpread = Math.max(maxSpread, Math.hypot(f.x - avgX, f.z - avgZ) * 2); });

            // Compute ideal camera angle perpendicular to P1 <-> Target line!
            const p1 = fighters[0];
            const t1 = getTargetFighter(p1);
            const desiredCamYaw = t1 ? Math.atan2(t1.x - p1.x, t1.z - p1.z) + Math.PI * 0.5 : 0;
            camYaw = lerpAngle(camYaw, desiredCamYaw, clamp(rawDt * 2.6, 0, 1));

            const camDist = clamp(maxSpread * 1.05 + 4.4, 8.2, 16.5);
            const idealEye = [
              avgX + Math.sin(camYaw) * camDist + shakeX,
              3.5 + camDist * 0.19 + shakeY,
              avgZ + Math.cos(camYaw) * camDist
            ];
            camPos[0] += (idealEye[0] - camPos[0]) * clamp(rawDt * 6, 0, 1);
            camPos[1] += (idealEye[1] - camPos[1]) * clamp(rawDt * 6, 0, 1);
            camPos[2] += (idealEye[2] - camPos[2]) * clamp(rawDt * 6, 0, 1);
            camLook[0] += (avgX - camLook[0]) * clamp(rawDt * 7, 0, 1);
            camLook[1] += (1.18 - camLook[1]) * clamp(rawDt * 7, 0, 1);
            camLook[2] += (avgZ - camLook[2]) * clamp(rawDt * 7, 0, 1);

            engine.beginFrame(camPos, camLook, { fovDeg: 50, clearRgb: stageDef.skyRgb });
            drawStageEnvironment(nowSec);
            engine.endFrame();
          }
        }

        render2dOverlay(nowSec, splitActive);
      } catch (err) {
        console.warn('[SoulCalibur3D] Frame error recovered:', err);
      }
      if (!cleanedUp) {
        rafId = requestAnimationFrame(frame);
      }
    }

    const onBtnClick = (e) => {
      if (e.target.closest('#sc-split-btn')) {
        toggleXboxSplitscreen();
        const b = root.querySelector('#sc-split-btn');
        if (b) b.textContent = getXboxSplitscreenBadgeText();
        audio.playClick();
      } else if (e.target.closest('#sc-back-lobby')) {
        audio.playClick();
        renderLobby();
      } else if (e.target.closest('#sc-quit-btn')) {
        audio.playClick();
        teardownAll();
        onFinish({ cancelled: true });
      }
    };
    root.addEventListener('click', onBtnClick);

    spawnRound();
    rafId = requestAnimationFrame(frame);

    matchCleanup = () => {
      cleanedUp = true;
      if (finishTid) { clearTimeout(finishTid); finishTid = null; }
      cancelAnimationFrame(rafId);
      glCanvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      root.removeEventListener('click', onBtnClick);
      hypeSession?.destroy?.();
      gamepad.setMinigameHandler(null);
      try { engine?.dispose?.(); } catch {}
    };
  }

  // Instant Requeue support (rolls fresh Random fighter if Random was chosen!)
  if (opts.requeue || opts.skipLobby) startBattle();
  else renderLobby();
}
