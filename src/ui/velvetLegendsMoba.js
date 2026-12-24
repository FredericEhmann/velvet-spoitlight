// Velvet & Spotlight — ⚔️🏰 VELVET LEGENDS 2v2 (AUTHENTIC MOBILE LEGENDS LAND-OF-DAWN EDITION!)
// Features:
//   • INDIVIDUAL HP, MANA, SHIELD, LEVEL, KDA & RESPAWN per Hero (no shared HP/energy!)
//   • Authentic MLBB Targeting: ⚔️ ATK (Hero Priority), 👾 Minion (Wave Clear), 🏰 Tower (Push Turret!)
//   • 10 Iconic Heroes with Real Signature Mechanics & Hand-Illustrated Land-of-Dawn Sprites:
//     1. Balmog (Balmond)   2. Gordian (Gord)    3. Estelle (Estes)   4. Tigreon (Tigreal: Fearless 4-Stack Immunity,
//        3-Stage Earth Fissure Attack Wave, TRUE 2-Phase Sacred Hammer Shove + Knock-Up, & Golden-Chain Implosion + Ult-Flicker!)
//     5. Raphaela (Rafaela) 6. Odetta (Odette)   7. Zhaskor (Zhask)   8. Pharsia (Pharsa)  9. Valen (Vale)  10. Esmeral (Esmeralda)
//   • Progressive Enemy AI Ranks (🌱 Warrior Easy Start -> 🥉 Elite -> 🥈 Master -> 🥇 Legend -> 👑 Mythic)
//   • Upgraded Land-of-Dawn Graphics & 60fps Animations: Animated River Shimmer, Flickering Torch Flames,
//     Rotating Base Runes, Melee Slash Crescents, Airborne Launch Physics, Dash Afterimages & Floating Damage Numbers!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  safeFrameDt
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getArenaAiProfile, rollDynamicOpponentMmr, setActiveMatchMmrBanner } from '../engine/teamArenaMmr.js';
import { getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { drawSplitscreenDividerOverlay, isXboxSplitscreenActive } from '../engine/xboxSplitscreen.js';
import { mountMlbbTouchHud } from '../engine/mobileTouchHud.js';
import { applyGameOrientation, mapClientToLocalZone, releaseGameOrientation } from '../engine/screenOrientation.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { getActiveMmrDeviceKey, getMmrDeviceMeta } from '../engine/difficulty.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import { KAWAII_HERO_CLASSES, getSelectedKawaiiHeroId, setSelectedKawaiiHeroId } from '../data/kawaiiHeroClasses.js';
import { burstGoldConfetti, screenPunch as rawScreenPunch } from './juice.js';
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
  drawCuteFace,
  drawCuteHeart,
  drawOutlinedCallout,
  drawShockwaveRing,
  drawSparkleStar
} from './kawaiiArcadeArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// =========================================================================
// ⚔️ 10 ICONIC MOBILE LEGENDS-STYLE HEROES (AUTHENTIC INDIVIDUAL STATS & KITS!)
// =========================================================================
export const MOBA_HERO_ROSTER = [
  {
    id: 'tigreon',
    name: 'Tigreon',
    title: 'Warrior of Dawn Paladin',
    role: 'Tank',
    badgeCol: '#60a5fa',
    colA: '#dbeafe',
    colB: '#1d4ed8',
    accent: '#fbbf24',
    look: 'tigreal',
    melee: true,
    maxHp: 880,
    speed: 200,
    range: 132,
    aaDmg: 30,
    aaCd: 0.52,
    s1: { name: 'Attack Wave', icon: '🔨', color: '#60a5fa', cd: 4.0, cost: 14, kind: 'tigreal_wave', range: 290, dmg: 44, slow: 2.2, desc: 'Slams Dawn Hammer unleashing 3 rolling earth fissures that slow foes!' },
    s2: { name: 'Sacred Hammer', icon: '🛡️', color: '#fbbf24', cd: 5.8, cost: 16, kind: 'tigreal_shove', range: 215, dmg: 52, shield: 85, desc: '2-PHASE: Charges SHOVING all foes with shield → Tap again to KNOCK UP airborne!' },
    ult: { name: 'Implosion', icon: '🌟', color: '#fde047', cd: 11.0, cost: 26, kind: 'tigreal_implosion', range: 195, radius: 195, dmg: 132, stun: 1.85, shield: 145, desc: 'Golden chains YANK all nearby foes onto you (Ult+Flicker works!) then STUN SLAM!' }
  },
  {
    id: 'balmog',
    name: 'Balmog',
    title: 'Bloody Axe Berserker',
    role: 'Fighter',
    badgeCol: '#ef4444',
    colA: '#fca5a5',
    colB: '#b91c1c',
    accent: '#fbbf24',
    look: 'balmond',
    melee: true,
    maxHp: 750,
    speed: 214,
    range: 136,
    aaDmg: 34,
    aaCd: 0.44,
    s1: { name: 'Soul Lock', icon: '🪓', color: '#f87171', cd: 4.0, cost: 10, kind: 'dash_dmg', range: 195, dmg: 58, slow: 1.8, desc: 'Charges forward with axe, slamming & slowing enemies!' },
    s2: { name: 'Cyclone', icon: '🌪️', color: '#ef4444', cd: 5.0, cost: 12, kind: 'whirlwind', range: 115, radius: 108, dmg: 26, dur: 2.8, desc: 'Spins giant battleaxe for 2.8s shredding everyone nearby!' },
    ult: { name: 'Lethal Axe', icon: '💥', color: '#facc15', cd: 9.5, cost: 20, kind: 'execute_cone', range: 245, dmg: 142, desc: 'Giant crimson axe smash dealing HUGE Execute bonus to low-HP foes!' }
  },
  {
    id: 'gordian',
    name: 'Gordian',
    title: 'Mystic Hoverboard Mage',
    role: 'Mage',
    badgeCol: '#38bdf8',
    colA: '#bae6fd',
    colB: '#0284c7',
    accent: '#fde047',
    look: 'gord',
    melee: false,
    maxHp: 530,
    speed: 210,
    range: 285,
    aaDmg: 24,
    aaCd: 0.44,
    s1: { name: 'Mystic Orb', icon: '🔵', color: '#38bdf8', cd: 3.4, cost: 14, kind: 'stun_orb', range: 350, radius: 74, dmg: 64, stun: 1.25, desc: 'Bounces a mystic arcane orb that explodes & STUNS!' },
    s2: { name: 'Energy Field', icon: '🌀', color: '#60a5fa', cd: 4.8, cost: 16, kind: 'dot_zone', range: 315, radius: 92, dmg: 21, dur: 3.2, desc: 'Conjures a persistent blue arcane field melting enemies inside!' },
    ult: { name: 'Mystic Gush', icon: '🔥', color: '#38bdf8', cd: 10.5, cost: 28, kind: 'channel_beam', range: 435, dmg: 32, dur: 2.4, desc: 'Fires a sustained sweeping mega-laser (steer with stick!)' }
  },
  {
    id: 'estelle',
    name: 'Estelle',
    title: 'Moon Elf Healer King',
    role: 'Support',
    badgeCol: '#34d399',
    colA: '#d1fae5',
    colB: '#059669',
    accent: '#fef08a',
    look: 'estes',
    melee: false,
    maxHp: 610,
    speed: 204,
    range: 265,
    aaDmg: 22,
    aaCd: 0.46,
    s1: { name: 'Moon Heal', icon: '💚', color: '#34d399', cd: 3.6, cost: 14, kind: 'ally_heal_link', range: 285, heal: 140, shield: 55, desc: 'Links an emerald Moonbeam healing both YOU and your Ally!' },
    s2: { name: 'Moon Domain', icon: '🌕', color: '#a7f3d0', cd: 5.0, cost: 15, kind: 'dot_zone', range: 310, radius: 102, dmg: 18, slow: 2.6, dur: 3.0, desc: 'Drops a radiant lunar circle that heavily slows & damages foes!' },
    ult: { name: 'Moon Bless', icon: '✨', color: '#fde047', cd: 11.0, cost: 26, kind: 'sanctuary_heal', range: 220, radius: 190, heal: 240, shield: 110, dur: 3.2, desc: 'Unleashes an immense emerald-gold healing sanctuary for your team!' }
  },
  {
    id: 'raphaela',
    name: 'Raphaela',
    title: 'Seraphim Wings of Dawn',
    role: 'Support',
    badgeCol: '#fde047',
    colA: '#fefce8',
    colB: '#eab308',
    accent: '#bae6fd',
    look: 'rafaela',
    melee: false,
    maxHp: 590,
    speed: 212,
    range: 270,
    aaDmg: 23,
    aaCd: 0.44,
    s1: { name: 'Holy Light', icon: '✨', color: '#fef08a', cd: 2.8, cost: 12, kind: 'homing_smite', range: 315, dmg: 58, slow: 2.0, desc: 'Smites up to 3 nearby enemies with heavenly light bolts + slow!' },
    s2: { name: 'Angel Wings', icon: '🕊️', color: '#86efac', cd: 4.8, cost: 15, kind: 'ally_heal_speed', range: 240, heal: 125, speedBuff: 3.2, desc: 'Heals you & nearby ally + bursts movement speed with angel feathers!' },
    ult: { name: 'Holy Baptism', icon: '🌟', color: '#fde047', cd: 10.0, cost: 26, kind: 'stun_beam', range: 395, dmg: 140, stun: 1.7, desc: 'Unleashes a wide golden angel beam STUNNING every enemy in line!' }
  },
  {
    id: 'odetta',
    name: 'Odetta',
    title: 'Swan Lake Princess',
    role: 'Mage',
    badgeCol: '#93c5fd',
    colA: '#f0f9ff',
    colB: '#3b82f6',
    accent: '#fbcfe8',
    look: 'odette',
    melee: false,
    maxHp: 545,
    speed: 204,
    range: 280,
    aaDmg: 24,
    aaCd: 0.43,
    s1: { name: 'Swan Spirit', icon: '🦢', color: '#93c5fd', cd: 3.2, cost: 14, kind: 'line', range: 375, dmg: 68, slow: 2.2, desc: 'Sends a graceful glowing blue Swan spirit piercing & slowing foes!' },
    s2: { name: 'Blue Nova', icon: '🎶', color: '#60a5fa', cd: 4.8, cost: 15, kind: 'stun_orb', range: 345, radius: 86, dmg: 66, stun: 1.4, desc: 'Fires splitting magic orbs that immobilize enemies in harmony!' },
    ult: { name: 'Swan Song', icon: '💃', color: '#93c5fd', cd: 11.0, cost: 28, kind: 'swan_song', range: 190, radius: 185, dmg: 28, shield: 175, dur: 3.2, desc: 'Huge sparkling musical Swan Dance dome pulsing massive AoE + shield!' }
  },
  {
    id: 'zhaskor',
    name: 'Zhaskor',
    title: 'King of Swarms',
    role: 'Summoner',
    badgeCol: '#a855f7',
    colA: '#f3e8ff',
    colB: '#7e22ce',
    accent: '#facc15',
    look: 'zhask',
    melee: false,
    maxHp: 550,
    speed: 206,
    range: 275,
    aaDmg: 23,
    aaCd: 0.44,
    s1: { name: 'Spawn Turret', icon: '👁️', color: '#c084fc', cd: 4.5, cost: 15, kind: 'summon_spawn', range: 295, dmg: 26, desc: 'Summons a live Nightmaric Spawn turret that zaps foes with death-rays!' },
    s2: { name: 'Mind Eater', icon: '💜', color: '#e879f9', cd: 3.6, cost: 14, kind: 'mind_eater', range: 365, dmg: 66, stun: 0.9, desc: 'Fires a piercing psychic beam from BOTH you AND your Nightmare Spawn!' },
    ult: { name: 'Mega Spawn', icon: '👑', color: '#a855f7', cd: 11.5, cost: 28, kind: 'mega_spawn', range: 295, shield: 160, desc: 'Super-evolves your Nightmaric Spawn into a GIANT BOSS-SLAYING MONSTER!' }
  },
  {
    id: 'pharsia',
    name: 'Pharsia',
    title: 'Wings of Vengeance',
    role: 'Artillery Mage',
    badgeCol: '#f43f5e',
    colA: '#ffe4e6',
    colB: '#9f1239',
    accent: '#fbbf24',
    look: 'pharsa',
    melee: false,
    maxHp: 520,
    speed: 208,
    range: 295,
    aaDmg: 24,
    aaCd: 0.44,
    s1: { name: 'Crow Mark', icon: '🪶', color: '#fb7185', cd: 3.4, cost: 13, kind: 'aoe', range: 335, radius: 94, dmg: 58, stun: 1.05, desc: 'Swoops raven feathers in an area, marking & stunning foes!' },
    s2: { name: 'Energy Bolt', icon: '⚡', color: '#f43f5e', cd: 3.0, cost: 14, kind: 'line', range: 415, dmg: 82, desc: 'Blasts a long-range scarlet-gold piercing beam down the lane!' },
    ult: { name: 'Air Strike', icon: '☄️', color: '#fbbf24', cd: 11.0, cost: 28, kind: 'air_strike', range: 385, radius: 148, dmg: 56, dur: 3.2, desc: 'Calls down 4 devastating sky meteors inside a crimson bombardment ring!' }
  },
  {
    id: 'valen',
    name: 'Valen',
    title: 'Windtalker of the Dunes',
    role: 'Wind Mage',
    badgeCol: '#2dd4bf',
    colA: '#ccfbf1',
    colB: '#0d9488',
    accent: '#fde047',
    look: 'vale',
    melee: false,
    maxHp: 540,
    speed: 222,
    range: 280,
    aaDmg: 24,
    aaCd: 0.42,
    s1: { name: 'Wind Blade', icon: '💨', color: '#2dd4bf', cd: 2.8, cost: 13, kind: 'twin_wind', range: 345, dmg: 52, desc: 'Unleashes twin turquoise wind sickles slicing from both sides!' },
    s2: { name: 'Windblow', icon: '🌪️', color: '#5eead4', cd: 4.5, cost: 15, kind: 'tornado', range: 375, dmg: 68, stun: 1.15, desc: 'Sends a roaring tornado forward launching enemies AIRBORNE!' },
    ult: { name: 'Windstorm', icon: '🌀', color: '#14b8a6', cd: 10.5, cost: 28, kind: 'windstorm', range: 335, radius: 145, dmg: 165, dur: 1.25, desc: 'Summons a huge pulling cyclone that explodes in a giant turquoise blast!' }
  },
  {
    id: 'esmeral',
    name: 'Esmeral',
    title: 'Astrologer Shield Dancer',
    role: 'Tank / Mage',
    badgeCol: '#c084fc',
    colA: '#f5d0fe',
    colB: '#6d28d9',
    accent: '#fbbf24',
    look: 'esmeralda',
    melee: true,
    maxHp: 740,
    speed: 218,
    range: 170,
    aaDmg: 28,
    aaCd: 0.38,
    s1: { name: 'Frost Shield', icon: '🛡️', color: '#a855f7', cd: 4.2, cost: 12, kind: 'shield_surge', range: 165, shield: 165, speedBuff: 3.0, desc: 'Steals enemy shields + wraps you in a thick cosmic shield & dance speed!' },
    s2: { name: 'Stardust', icon: '💫', color: '#f472b6', cd: 3.2, cost: 13, kind: 'stardust_spin', range: 128, radius: 125, dmg: 76, shield: 55, desc: 'Whips glowing purple & gold scarves around you (cuts S1 cooldown!)' },
    ult: { name: 'Starmoon', icon: '🌠', color: '#fde047', cd: 10.0, cost: 26, kind: 'leap_aoe', range: 325, radius: 135, dmg: 152, stun: 1.35, shield: 110, desc: 'Leaps through starlight crashing down with a Starmoon explosion & root!' }
  }
];

const BASE_MLBB_HERO_IDS = new Set(MOBA_HERO_ROSTER.map((h) => h.id));
// Merge all 29 Kawaii Hero Classes right into MOBA (Jeny the Bat, Ninja, Defect, Deadpool, Wolverine, Thanos, Dr. Doom, Thor, Coder, El Dictador, etc.!)
KAWAII_HERO_CLASSES.forEach((kh) => {
  if (BASE_MLBB_HERO_IDS.has(kh.id) || !kh.mobaKit) return;
  MOBA_HERO_ROSTER.push({
    id: kh.id,
    name: kh.name,
    title: kh.title,
    role: kh.role,
    badgeCol: kh.badgeCol,
    colA: kh.colA,
    colB: kh.colB,
    accent: kh.accent,
    look: kh.look,
    melee: Boolean(kh.melee),
    maxHp: kh.mobaHp || 620,
    speed: kh.mobaKit.speed || 210,
    range: kh.mobaKit.range || 240,
    aaDmg: kh.mobaKit.aaDmg || 25,
    aaCd: kh.mobaKit.aaCd || 0.44,
    s1: kh.mobaKit.s1,
    s2: kh.mobaKit.s2,
    ult: kh.mobaKit.ult
  });
});

let lastPickedHeroId = getSelectedKawaiiHeroId();
let lastPickedAllyId = 'estelle';
let lastRolledMobaP1 = '';
let lastRolledMobaP2 = '';
let lastDraftTab = 'all'; // 'mlbb' | 'all'

// =========================================================================
// 🧠 PROGRESSIVE MLBB ENEMY AI TIERS (SEPARATE PER DEVICE: PC vs XBOX vs PHONE!)
// =========================================================================
function getMobaProgressKey() {
  const bucket = getActiveMmrDeviceKey();
  return `velvet_legends_moba_progress_v1_${bucket}`;
}

function readMobaProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(getMobaProgressKey()) || '{}');
    return {
      wins: Math.max(0, Math.floor(Number(raw.wins) || 0)),
      lossStreak: Math.max(0, Math.floor(Number(raw.lossStreak) || 0))
    };
  } catch {
    return { wins: 0, lossStreak: 0 };
  }
}

function recordMobaMatchResult(won, realMatch) {
  const prev = readMobaProgress();
  const prevTier = getMobaEnemyTier(prev.wins);
  let wins = prev.wins;
  let lossStreak = prev.lossStreak;
  if (won && realMatch) {
    wins += 1;
    lossStreak = 0;
  } else if (!won && realMatch) {
    lossStreak += 1;
    if (lossStreak >= 2 && wins >= 3) {
      wins = Math.max(2, wins - 1);
      lossStreak = 0;
    }
  }
  try {
    localStorage.setItem(getMobaProgressKey(), JSON.stringify({ wins, lossStreak }));
  } catch {}
  const nextTier = getMobaEnemyTier(wins);
  return { wins, prevTier, nextTier, rankedUp: nextTier.level > prevTier.level };
}

function getMobaEnemyTier(wins = 0) {
  if (wins < 2) {
    return {
      level: 1, name: 'Warrior', badge: `🌱 Warrior Bots (${wins}W · Easy Start)`, tagCls: 'tag-emerald',
      sub: 'Chill beginner bots — learn combos & crush them!',
      hpMult: 0.78, dmgMult: 0.52, speedMult: 0.72, thinkCd: 1.55, aimJitter: 0.42,
      s1Chance: 0.12, s2Chance: 0.04, ultChance: 0.0, retreatHp: 0.0, wanderChance: 0.26,
      dodgeZones: false, contestOrb: false, useSpells: false, turretHp: 1450
    };
  }
  if (wins < 3) {
    return {
      level: 2, name: 'Elite', badge: `🥉 Elite Bots (${wins}W · Warm-Up)`, tagCls: 'tag-emerald',
      sub: 'Friendly warm-up bots — starting to use skills!',
      hpMult: 0.90, dmgMult: 0.70, speedMult: 0.83, thinkCd: 1.05, aimJitter: 0.26,
      s1Chance: 0.22, s2Chance: 0.10, ultChance: 0.04, retreatHp: 0.14, wanderChance: 0.12,
      dodgeZones: false, contestOrb: false, useSpells: false, turretHp: 1600
    };
  }
  if (wins < 5) {
    return {
      level: 3, name: 'Master', badge: `🥈 Master Bots (${wins}W · Smart)`, tagCls: 'tag-gold',
      sub: 'Smart Land-of-Dawn rivals — watch their skillshots!',
      hpMult: 1.0, dmgMult: 0.88, speedMult: 0.94, thinkCd: 0.66, aimJitter: 0.14,
      s1Chance: 0.34, s2Chance: 0.20, ultChance: 0.11, retreatHp: 0.24, wanderChance: 0.03,
      dodgeZones: true, contestOrb: true, useSpells: false, turretHp: 1750
    };
  }
  if (wins < 8) {
    return {
      level: 4, name: 'Legend', badge: `🥇 Legend Bots (${wins}W · Tactical)`, tagCls: 'tag-pink',
      sub: 'Tactical Legend squad — dodges AoE, kits & chains combos!',
      hpMult: 1.08, dmgMult: 1.02, speedMult: 1.02, thinkCd: 0.42, aimJitter: 0.06,
      s1Chance: 0.48, s2Chance: 0.34, ultChance: 0.22, retreatHp: 0.30, wanderChance: 0,
      dodgeZones: true, contestOrb: true, useSpells: true, turretHp: 1920
    };
  }
  return {
    level: 5, name: 'Mythic', badge: `👑 Mythic Bots (${wins}W · Pro AI)`, tagCls: 'tag-pink',
    sub: 'Mythic Glory pro squad — full kiting, dodging & spell combos!',
    hpMult: 1.16, dmgMult: 1.12, speedMult: 1.08, thinkCd: 0.30, aimJitter: 0.02,
    s1Chance: 0.62, s2Chance: 0.46, ultChance: 0.32, retreatHp: 0.34, wanderChance: 0,
    dodgeZones: true, contestOrb: true, useSpells: true, turretHp: 2100
  };
}

// =========================================================================
// 📱 PHONE BIG MAP vs 🖥️🎮 SMALL ARENA MODE DETECTOR
// =========================================================================
function isPhoneBigMapMode() {
  try {
    const tvMode = typeof document !== 'undefined' && Boolean(document.body?.classList?.contains('tv-mode'));
    const gpCount = gamepad.getCount ? gamepad.getCount() : 0;
    if (tvMode || gpCount > 0) return false;
    if (typeof document !== 'undefined' && document.body?.classList?.contains('device-phone')) return true;
    const prof = getDeviceProfile({ gamepadCount: gpCount, tvMode });
    if (prof?.id) return prof.id === 'phone';
  } catch {}
  return false;
}

// =========================================================================
// 🗺️ 1-LANE + MASSIVE JUNGLE LAND OF DAWN GEOMETRY (PHONE: 2800 × 1760)
// Shared by Baked Map Art, Wall Collision, 1-Lane Minions, Jungler AI & Minimap!
// =========================================================================
const BIG_MAP_W = 2800;
const BIG_MAP_H = 1760;
const BIG_MID_Y = BIG_MAP_H / 2;

const BIG_LANE_PATHS = {
  mid: [
    [160, BIG_MID_Y], [550, BIG_MID_Y], [1015, BIG_MID_Y], [1400, BIG_MID_Y],
    [1785, BIG_MID_Y], [2250, BIG_MID_Y], [2640, BIG_MID_Y]
  ]
};

const BIG_LANE_PATHS_RED = {
  mid: [...BIG_LANE_PATHS.mid].reverse()
};

// Interconnected Sandstone Jungle Corridor Trails across the Giant North & South Jungle!
const BIG_JUNGLE_TRAILS = [
  // Blue North Deep Jungle Loop (Base -> Shadow Wolf -> Crystal Beetle -> EXP Crab -> Mid Gank)
  [[260, 745], [320, 520], [430, 315], [685, 118], [920, 215], [1125, 340], [1125, 485], [1015, 784]],
  // Blue North Inner Sanctuary (Base -> Blue Golem -> EXP Crab)
  [[320, 565], [530, 565], [740, 565], [965, 565], [1125, 485]],
  // Blue North River & Turtle Approach
  [[1125, 485], [1265, 590], [1400, 590], [1400, 325]],
  // Blue South Deep Jungle Loop (Base -> Emerald Raptor -> Molten Rockursa -> Gold Crab -> Mid Gank)
  [[260, 1015], [320, 1240], [430, 1445], [685, 1642], [920, 1545], [1125, 1420], [1125, 1275], [1015, 976]],
  // Blue South Inner Sanctuary (Base -> Red Fury Lizard -> Gold Crab)
  [[320, 1195], [530, 1195], [740, 1195], [965, 1195], [1125, 1275]],
  // Blue South River & Dawn Lord Approach
  [[1125, 1275], [1265, 1170], [1400, 1170], [1400, 1435]],
  // Red North Deep Jungle Loop (Base -> Emerald Raptor -> Crystal Beetle -> EXP Crab -> Mid Gank)
  [[2540, 745], [2480, 520], [2370, 315], [2115, 118], [1880, 215], [1675, 340], [1675, 485], [1785, 784]],
  // Red North Inner Sanctuary (Base -> Red Fury Lizard -> EXP Crab)
  [[2480, 565], [2270, 565], [2060, 565], [1835, 565], [1675, 485]],
  // Red North River Approach
  [[1675, 485], [1535, 590], [1400, 590]],
  // Red South Deep Jungle Loop (Base -> Shadow Wolf -> Molten Rockursa -> Gold Crab -> Mid Gank)
  [[2540, 1015], [2480, 1240], [2370, 1445], [2115, 1642], [1880, 1545], [1675, 1420], [1675, 1275], [1785, 976]],
  // Red South Inner Sanctuary (Base -> Blue Golem -> Gold Crab)
  [[2480, 1195], [2270, 1195], [2060, 1195], [1835, 1195], [1675, 1275]],
  // Red South River Approach
  [[1675, 1275], [1535, 1170], [1400, 1170]],
  // Far North & South Back-Pit Stealth Passages (behind Turtle & Dawn Lord Pits!)
  [[920, 215], [1150, 96], [1400, 96], [1650, 96], [1880, 215]],
  [[920, 1545], [1150, 1664], [1400, 1664], [1650, 1664], [1880, 1545]]
];

// 18 Sculpted Emerald-Moss Stone Jungle Walls (42px thick -> Flicker/Dash/Leap hoppable!)
// Frames Inner Buffs, Deep Outer Jungle Groves, and U-Shaped Turtle & Dawn Lord Boss Pits!
const BIG_JUNGLE_WALLS = [
  // Blue North Inner Buff Sanctuary (framing Blue Golem at 740, 565)
  { x: 615, y: 425, w: 230, h: 42, side: 'blue' },
  { x: 650, y: 668, w: 225, h: 42, side: 'blue' },
  // Blue South Inner Buff Sanctuary (framing Red Fury Lizard at 740, 1195)
  { x: 650, y: 1050, w: 225, h: 42, side: 'blue' },
  { x: 615, y: 1293, w: 230, h: 42, side: 'blue' },
  // Red North Inner Buff Sanctuary (framing Red Fury Lizard at 2060, 565)
  { x: 1955, y: 425, w: 230, h: 42, side: 'red' },
  { x: 1925, y: 668, w: 225, h: 42, side: 'red' },
  // Red South Inner Buff Sanctuary (framing Blue Golem at 2060, 1195)
  { x: 1925, y: 1050, w: 225, h: 42, side: 'red' },
  { x: 1955, y: 1293, w: 230, h: 42, side: 'red' },
  // Deep Outer Jungle Quadrant Dividers (separating Wolf/Raptor from Crystal Beetle/Rockursa)
  { x: 625, y: 175, w: 42, h: 175, side: 'blue' },
  { x: 625, y: 1410, w: 42, h: 175, side: 'blue' },
  { x: 2133, y: 175, w: 42, h: 175, side: 'red' },
  { x: 2133, y: 1410, w: 42, h: 175, side: 'red' },
  // North River Turtle Pit U-Shaped Sanctuary (framing 1400, 325 — Flicker-steal back wall!)
  { x: 1235, y: 255, w: 42, h: 155, side: 'river' },
  { x: 1523, y: 255, w: 42, h: 155, side: 'river' },
  { x: 1275, y: 148, w: 250, h: 42, side: 'river' },
  // South River Dawn Lord Pit U-Shaped Sanctuary (framing 1400, 1435 — Flicker-steal back wall!)
  { x: 1235, y: 1350, w: 42, h: 155, side: 'river' },
  { x: 1523, y: 1350, w: 42, h: 155, side: 'river' },
  { x: 1275, y: 1570, w: 250, h: 42, side: 'river' }
];

// 4 Compact Sculpted Jungle Walls for PC/Xbox 1-Lane + Jungle Map (1080 × 520, 22px thin -> Flicker hoppable!)
const SMALL_JUNGLE_WALLS = [
  { x: 258, y: 132, w: 132, h: 22, side: 'blue' },
  { x: 258, y: 366, w: 132, h: 22, side: 'blue' },
  { x: 690, y: 132, w: 132, h: 22, side: 'red' },
  { x: 690, y: 366, w: 132, h: 22, side: 'red' }
];

const BIG_TORCH_POSITIONS = [
  // Single Grand Central Lane Turret Plazas
  [550, BIG_MID_Y - 108], [550, BIG_MID_Y + 108], [1015, BIG_MID_Y - 108], [1015, BIG_MID_Y + 108],
  [1785, BIG_MID_Y - 108], [1785, BIG_MID_Y + 108], [2250, BIG_MID_Y - 108], [2250, BIG_MID_Y + 108],
  // North Turtle & South Dawn Lord Pit Gate Braziers
  [1256, 424], [1544, 424], [1256, BIG_MAP_H - 424], [1544, BIG_MAP_H - 424]
];

function traceSmoothLanePath(c, pts) {
  if (!pts || pts.length < 2) return;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
    const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
    c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  c.lineTo(last[0], last[1]);
}

// =========================================================================
// 🏞️ AUTHENTIC LAND OF DAWN OFFSCREEN MAP CACHE (1-LANE + HUGE JUNGLE!)
// =========================================================================
let dawnMapCache = null;
let dawnMapKey = '';
function paintSculptedJungleWalls(c, walls, compact = false) {
  const rad = compact ? 9 : 14;
  walls.forEach((wall, wi) => {
    // Ground drop shadow
    c.fillStyle = 'rgba(5, 14, 10, 0.46)';
    c.beginPath(); c.roundRect(wall.x + (compact ? 4 : 7), wall.y + (compact ? 6 : 11), wall.w, wall.h, rad); c.fill();
    // 2.5D vertical cliff base wall
    c.fillStyle = wall.side === 'red' ? '#2c1c28' : wall.side === 'river' ? '#1e293b' : '#163125';
    c.beginPath(); c.roundRect(wall.x, wall.y + (compact ? 4 : 6), wall.w, wall.h, rad); c.fill();
    // Sculpted mossy cliff top slab
    const wg = c.createLinearGradient(wall.x, wall.y, wall.x, wall.y + wall.h);
    if (wall.side === 'red') {
      wg.addColorStop(0, '#5a4352');
      wg.addColorStop(1, '#372634');
    } else if (wall.side === 'river') {
      wg.addColorStop(0, '#4f6d7a');
      wg.addColorStop(1, '#2b424d');
    } else {
      wg.addColorStop(0, '#4a6e53');
      wg.addColorStop(1, '#284632');
    }
    c.fillStyle = wg;
    c.strokeStyle = wall.side === 'red' ? '#fda4af' : wall.side === 'river' ? '#93c5fd' : '#86efac';
    c.lineWidth = compact ? 1.8 : 2.4;
    c.beginPath(); c.roundRect(wall.x, wall.y, wall.w, wall.h, rad); c.fill(); c.stroke();

    // Inner stone trim bevel & carved brick joints
    c.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    c.lineWidth = 1.2;
    c.beginPath(); c.roundRect(wall.x + 3, wall.y + 3, wall.w - 6, wall.h - 6, Math.max(4, rad - 4)); c.stroke();
    c.strokeStyle = 'rgba(15, 23, 42, 0.28)';
    c.lineWidth = 1.4;
    if (wall.w > wall.h) {
      const step = compact ? 32 : 44;
      for (let sx = wall.x + step; sx < wall.x + wall.w - 20; sx += step) {
        c.beginPath(); c.moveTo(sx, wall.y + 4); c.lineTo(sx, wall.y + wall.h - 4); c.stroke();
      }
    } else {
      for (let sy = wall.y + 34; sy < wall.y + wall.h - 24; sy += 34) {
        c.beginPath(); c.moveTo(wall.x + 5, sy); c.lineTo(wall.x + wall.w - 5, sy); c.stroke();
      }
    }

    // Sculpted Emerald Moss Tufts & Glowing Land-of-Dawn Wall Crystals!
    const mossBase = wall.side === 'red' ? '#881337' : wall.side === 'river' ? '#0f766e' : '#15803d';
    const mossHi = wall.side === 'red' ? '#fb7185' : wall.side === 'river' ? '#5eead4' : '#4ade80';
    const tuftCount = compact ? 3 : wall.w > wall.h ? 4 : 3;
    const tuftR = compact ? 7.5 : 12;
    for (let t = 0; t < tuftCount; t++) {
      const frac = (t + 0.5) / tuftCount;
      const mx = wall.w > wall.h ? wall.x + wall.w * frac : wall.x + wall.w * 0.5 + ((t % 2) * 2 - 1) * 5;
      const my = wall.w > wall.h ? wall.y + wall.h * 0.5 + ((t % 2) * 2 - 1) * (compact ? 3 : 5) : wall.y + wall.h * frac;
      c.fillStyle = mossBase;
      c.beginPath(); c.arc(mx, my, tuftR, 0, Math.PI * 2); c.fill();
      c.fillStyle = mossHi;
      c.beginPath(); c.arc(mx - 1.5, my - 2, tuftR * 0.54, 0, Math.PI * 2); c.fill();
    }
    const rcx = wall.x + wall.w * 0.5;
    const rcy = wall.y + wall.h * 0.5;
    c.fillStyle = wall.side === 'river' ? '#fde047' : wi % 2 === 0 ? '#fef08a' : mossHi;
    c.beginPath();
    c.moveTo(rcx, rcy - 4.5); c.lineTo(rcx + 4.5, rcy); c.lineTo(rcx, rcy + 4.5); c.lineTo(rcx - 4.5, rcy);
    c.closePath(); c.fill();
  });
}

function getLandOfDawnMap(W, H, isBigMap = false) {
  const key = `${W}x${H}_${isBigMap ? 'big1lane_jungle' : 'small1lane_jungle'}`;
  if (dawnMapCache && dawnMapKey === key) return dawnMapCache;
  if (typeof document === 'undefined') return null;

  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const c = off.getContext('2d');
  if (!c) return null;

  // 1. Sunlit Land-of-Dawn Emerald Jungle Grass transitioning into Chaos Dusk
  const grassG = c.createLinearGradient(0, 0, W, H);
  grassG.addColorStop(0, '#14442e');
  grassG.addColorStop(0.5, '#1f5b39');
  grassG.addColorStop(1, '#2b243e');
  c.fillStyle = grassG;
  c.fillRect(0, 0, W, H);

  if (isBigMap) {
    const midY = H / 2;

    // 1a. Lush Sunlit Deep Jungle Clearings, Forest Floor & Emerald Canopy Glades
    for (let i = 0; i < 128; i++) {
      const px = (i * 197 + 65) % W;
      const py = 54 + ((i * 139) % (H - 108));
      c.fillStyle = i % 3 === 0 ? 'rgba(134, 239, 172, 0.09)' : 'rgba(8, 26, 18, 0.24)';
      c.beginPath();
      c.ellipse(px, py, 58 + (i % 4) * 20, 26 + (i % 3) * 11, ((i % 5) - 2) * 0.14, 0, Math.PI * 2);
      c.fill();
    }

    // 1b. Winding Sandstone Jungle Corridor Trails linking Bases, All 16 Camps & Both River Boss Pits!
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(138, 126, 98, 0.52)';
    c.lineWidth = 64;
    BIG_JUNGLE_TRAILS.forEach((pts) => {
      traceSmoothLanePath(c, pts);
      c.stroke();
    });
    c.strokeStyle = 'rgba(186, 172, 142, 0.28)';
    c.lineWidth = 32;
    BIG_JUNGLE_TRAILS.forEach((pts) => {
      traceSmoothLanePath(c, pts);
      c.stroke();
    });
    c.restore();

    // 2. Wide Sparkling Crystal River running North-to-South through the Giant Jungle & Mid Bridge!
    const rivG = c.createLinearGradient(W * 0.5 - 126, 0, W * 0.5 + 126, 0);
    rivG.addColorStop(0, 'rgba(14, 116, 144, 0)');
    rivG.addColorStop(0.16, 'rgba(14, 165, 233, 0.54)');
    rivG.addColorStop(0.5, 'rgba(103, 232, 249, 0.84)');
    rivG.addColorStop(0.84, 'rgba(14, 165, 233, 0.54)');
    rivG.addColorStop(1, 'rgba(14, 116, 144, 0)');
    c.fillStyle = rivG;
    c.fillRect(W * 0.5 - 126, 0, 252, H);

    // North River Turtle Sanctuary Pit (x=1400, y=325) & South Dawn Lord Sanctuary Pit (x=1400, y=H-325)!
    [
      { x: W * 0.5, y: 325, r: 98, ring: '#34d399', inner: '#6ee7b7', fill: 'rgba(14, 165, 233, 0.36)' },
      { x: W * 0.5, y: H - 325, r: 102, ring: '#fde047', inner: '#fbbf24', fill: 'rgba(234, 179, 8, 0.28)' }
    ].forEach((pit) => {
      c.fillStyle = 'rgba(12, 26, 36, 0.44)';
      c.beginPath(); c.arc(pit.x, pit.y, pit.r + 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = pit.fill;
      c.strokeStyle = pit.ring;
      c.lineWidth = 4;
      c.beginPath(); c.arc(pit.x, pit.y, pit.r, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.34)'; c.lineWidth = 2;
      c.beginPath(); c.arc(pit.x, pit.y, pit.r - 22, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = pit.inner; c.lineWidth = 2; c.globalAlpha = 0.46;
      for (let k = 0; k < 4; k++) {
        const a = k * (Math.PI / 2) + Math.PI / 4;
        c.beginPath();
        c.moveTo(pit.x + Math.cos(a) * 24, pit.y + Math.sin(a) * 24);
        c.lineTo(pit.x + Math.cos(a) * (pit.r - 12), pit.y + Math.sin(a) * (pit.r - 12));
        c.stroke();
      }
      c.globalAlpha = 1;
    });

    // 16 Carved Stone Jungle Camp Sanctuaries (Inner Buffs, River Crabs & Deep North/South Groves!)
    [
      // 4 Inner Buff Sanctuaries
      { x: 740, y: 565, r: 74, col: 'rgba(56, 189, 248, 0.30)', rim: '#38bdf8' },
      { x: 740, y: H - 565, r: 74, col: 'rgba(251, 146, 60, 0.30)', rim: '#fb923c' },
      { x: W - 740, y: 565, r: 74, col: 'rgba(251, 146, 60, 0.30)', rim: '#fb923c' },
      { x: W - 740, y: H - 565, r: 74, col: 'rgba(56, 189, 248, 0.30)', rim: '#38bdf8' },
      // 4 Mid-River Crab Rings
      { x: 1125, y: 485, r: 46, col: 'rgba(52, 211, 153, 0.25)', rim: '#6ee7b7' },
      { x: W - 1125, y: 485, r: 46, col: 'rgba(52, 211, 153, 0.25)', rim: '#6ee7b7' },
      { x: 1125, y: H - 485, r: 46, col: 'rgba(250, 204, 21, 0.25)', rim: '#fde047' },
      { x: W - 1125, y: H - 485, r: 46, col: 'rgba(250, 204, 21, 0.25)', rim: '#fde047' },
      // 4 Deep Back-Jungle Wolf & Raptor Dens
      { x: 430, y: 315, r: 58, col: 'rgba(192, 132, 252, 0.26)', rim: '#c084fc' },
      { x: 430, y: H - 315, r: 58, col: 'rgba(74, 222, 128, 0.26)', rim: '#4ade80' },
      { x: W - 430, y: 315, r: 58, col: 'rgba(74, 222, 128, 0.26)', rim: '#4ade80' },
      { x: W - 430, y: H - 315, r: 58, col: 'rgba(192, 132, 252, 0.26)', rim: '#c084fc' },
      // 4 Deep Outer Crystal Beetle & Molten Rockursa Sanctuaries
      { x: 920, y: 215, r: 62, col: 'rgba(103, 232, 249, 0.26)', rim: '#67e8f9' },
      { x: W - 920, y: 215, r: 62, col: 'rgba(103, 232, 249, 0.26)', rim: '#67e8f9' },
      { x: 920, y: H - 215, r: 62, col: 'rgba(251, 146, 60, 0.28)', rim: '#fb923c' },
      { x: W - 920, y: H - 215, r: 62, col: 'rgba(251, 146, 60, 0.28)', rim: '#fb923c' }
    ].forEach((camp) => {
      c.fillStyle = '#575044';
      c.strokeStyle = '#d4b46a'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(camp.x, camp.y, camp.r, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = camp.col;
      c.strokeStyle = camp.rim; c.lineWidth = 2.2;
      c.beginPath(); c.arc(camp.x, camp.y, camp.r * 0.72, 0, Math.PI * 2); c.fill(); c.stroke();
    });

    // Subtle North & South Jungle Zone Watermarks
    c.save();
    c.font = '900 20px "Plus Jakarta Sans", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(134, 239, 172, 0.24)';
    c.fillText('🌿 NORTH EMERALD JUNGLE 🌿', W * 0.5, 96);
    c.fillStyle = 'rgba(254, 240, 138, 0.24)';
    c.fillText('🔥 SOUTH DAWN JUNGLE 🔥', W * 0.5, H - 96);
    c.restore();

    // 3. SINGLE GRAND CENTRAL STONE LANE (1-LANE ONLY — WIDE ROYAL AVENUE FOR 2v2 BRAWLS!)
    const drawStoneLane = (pts, roadW, trimCol) => {
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = '#3f3b31';
      c.lineWidth = roadW + 22;
      traceSmoothLanePath(c, pts); c.stroke();
      c.strokeStyle = trimCol;
      c.lineWidth = roadW + 10;
      traceSmoothLanePath(c, pts); c.stroke();
      c.strokeStyle = '#8b816b';
      c.lineWidth = roadW;
      traceSmoothLanePath(c, pts); c.stroke();
      c.strokeStyle = '#a59a81';
      c.lineWidth = roadW * 0.56;
      traceSmoothLanePath(c, pts); c.stroke();
      c.restore();
    };

    drawStoneLane(BIG_LANE_PATHS.mid, 192, '#d4b46a');

    // Flagstone Paving Lines across the single grand central lane
    c.strokeStyle = 'rgba(42, 36, 26, 0.16)';
    c.lineWidth = 1.6;
    for (let x = 250; x <= W - 250; x += 68) {
      c.beginPath(); c.moveTo(x, midY - 92); c.lineTo(x, midY + 92); c.stroke();
    }

    // Center Land-of-Dawn Golden Medallion & Directional Chevrons
    c.save();
    c.strokeStyle = 'rgba(253, 224, 71, 0.52)'; c.lineWidth = 3.6;
    c.beginPath(); c.arc(W / 2, midY, 74, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.34)'; c.lineWidth = 2;
    c.beginPath(); c.arc(W / 2, midY, 48, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(253, 224, 71, 0.28)'; c.lineWidth = 3.2;
    [790, 1210, 1590, 2010].forEach((rx) => {
      const dir = rx < W * 0.5 ? 1 : -1;
      c.beginPath(); c.moveTo(rx - dir * 12, midY - 22); c.lineTo(rx + dir * 12, midY); c.lineTo(rx - dir * 12, midY + 22); c.stroke();
    });
    c.restore();

    // 4. Grand Blue Sanctuary Base (160, midY) & Red Abyssal Base (W-160, midY) Plazas!
    const blueTerr = c.createRadialGradient(168, midY, 24, 168, midY, 260);
    blueTerr.addColorStop(0, 'rgba(56, 189, 248, 0.52)');
    blueTerr.addColorStop(0.58, 'rgba(30, 64, 175, 0.26)');
    blueTerr.addColorStop(1, 'rgba(30, 64, 175, 0)');
    c.fillStyle = blueTerr;
    c.beginPath(); c.arc(168, midY, 260, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#94a3b8'; c.strokeStyle = '#d4b46a'; c.lineWidth = 3.5;
    c.beginPath(); c.arc(160, midY, 134, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#cbd5e1'; c.strokeStyle = '#d4b46a'; c.lineWidth = 3;
    c.beginPath(); c.arc(160, midY, 96, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#e0f2fe'; c.strokeStyle = '#38bdf8'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(160, midY, 68, 0, Math.PI * 2); c.fill(); c.stroke();

    const redTerr = c.createRadialGradient(W - 168, midY, 24, W - 168, midY, 260);
    redTerr.addColorStop(0, 'rgba(244, 63, 94, 0.52)');
    redTerr.addColorStop(0.58, 'rgba(136, 19, 55, 0.26)');
    redTerr.addColorStop(1, 'rgba(136, 19, 55, 0)');
    c.fillStyle = redTerr;
    c.beginPath(); c.arc(W - 168, midY, 260, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3f3f46'; c.strokeStyle = '#fb7185'; c.lineWidth = 3.5;
    c.beginPath(); c.arc(W - 160, midY, 134, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#292524'; c.strokeStyle = '#fb7185'; c.lineWidth = 3;
    c.beginPath(); c.arc(W - 160, midY, 96, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#4c0519'; c.strokeStyle = '#f43f5e'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(W - 160, midY, 68, 0, Math.PI * 2); c.fill(); c.stroke();

    // 5. Grand Carved Stone Mid River Bridge Parapets
    [midY - 101, midY + 101].forEach((py) => {
      c.fillStyle = '#78716c'; c.strokeStyle = '#d4b46a'; c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(W * 0.5 - 122, py - 9, 244, 18, 7); c.fill(); c.stroke();
      c.fillStyle = '#fde047';
      c.beginPath(); c.arc(W * 0.5 - 92, py, 4.2, 0, Math.PI * 2); c.arc(W * 0.5 + 92, py, 4.2, 0, Math.PI * 2); c.fill();
    });

    // Mid Turret & Boss Pit Torch Pedestals
    BIG_TORCH_POSITIONS.forEach(([bx, by]) => {
      c.fillStyle = '#57534e'; c.strokeStyle = '#d4b46a'; c.lineWidth = 2;
      c.beginPath(); c.arc(bx, by, 11, 0, Math.PI * 2); c.fill(); c.stroke();
    });

    // 6. 18 SCULPTED EMERALD-MOSS STONE JUNGLE WALLS (2.5D Cliff Extrusion, ZERO shadowBlur!)
    paintSculptedJungleWalls(c, BIG_JUNGLE_WALLS, false);

    // 7. Decorative Land-of-Dawn Sakura & Emerald Forest Groves along outer map borders & corners!
    const bigTrees = [
      [115, 58], [260, 56], [470, 52], [720, 48], [1020, 44], [1220, 46], [1580, 46], [1780, 44], [2080, 48], [2330, 52], [2540, 56], [2685, 58],
      [115, H - 58], [260, H - 56], [470, H - 52], [720, H - 48], [1020, H - 44], [1220, H - 46], [1580, H - 46], [1780, H - 44], [2080, H - 48], [2330, H - 52], [2540, H - 56], [2685, H - 58],
      [82, 220], [82, 410], [82, 610], [82, H - 220], [82, H - 410], [82, H - 610],
      [W - 82, 220], [W - 82, 410], [W - 82, 610], [W - 82, H - 220], [W - 82, H - 410], [W - 82, H - 610]
    ];
    bigTrees.forEach(([tx, ty], i) => {
      const isRedSide = tx > W * 0.52;
      c.fillStyle = 'rgba(8, 16, 12, 0.42)';
      c.beginPath(); c.ellipse(tx + 6, ty + 16, 34, 13, 0, 0, Math.PI * 2); c.fill();
      const baseCol = isRedSide ? (i % 3 === 0 ? '#881337' : '#2d4a3e') : (i % 3 === 0 ? '#f472b6' : '#15803d');
      const hiCol = isRedSide ? (i % 3 === 0 ? '#fb7185' : '#3f6b56') : (i % 3 === 0 ? '#fbcfe8' : '#4ade80');
      c.fillStyle = baseCol;
      c.beginPath();
      c.arc(tx - 16, ty + 2, 21, 0, Math.PI * 2);
      c.arc(tx + 16, ty, 20, 0, Math.PI * 2);
      c.arc(tx, ty - 12, 24, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = hiCol;
      c.beginPath();
      c.arc(tx - 6, ty - 14, 10, 0, Math.PI * 2);
      c.arc(tx + 10, ty - 7, 8, 0, Math.PI * 2);
      c.fill();
    });

    dawnMapCache = off;
    dawnMapKey = key;
    return off;
  }

  // === COMPACT 1-LANE + PLAYABLE NORTH/SOUTH JUNGLE MAP (PC / XBOX — FULL ARENA VISIBLE AT ONCE!) ===
  const laneTop = 166;
  const laneH = H - 332; // 188px sleek 1-lane road leaving 166px playable North & South Jungle!
  for (let i = 0; i < 40; i++) {
    const px = ((i * 97) % W);
    const py = i % 2 === 0 ? 18 + (i * 23) % 134 : H - 152 + (i * 29) % 134;
    c.fillStyle = i % 3 === 0 ? 'rgba(134, 239, 172, 0.095)' : 'rgba(10, 30, 22, 0.24)';
    c.beginPath();
    c.ellipse(px, py, 36 + (i % 4) * 10, 14 + (i % 3) * 5, 0, 0, Math.PI * 2);
    c.fill();
  }

  // Winding Sandstone Jungle Trails linking Bases -> Buffs -> River Turtle/Lord -> Mid Lane!
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const smallTrails = [
    [[118, 190], [195, 92], [324, 78], [442, 86], [540, 86]],
    [[118, H - 190], [195, H - 92], [324, H - 78], [442, H - 86], [540, H - 86]],
    [[W - 118, 190], [W - 195, 92], [W - 324, 78], [W - 442, 86], [540, 86]],
    [[W - 118, H - 190], [W - 195, H - 92], [W - 324, H - 78], [W - 442, H - 86], [540, H - 86]],
    [[436, 166], [442, 86]],
    [[436, H - 166], [442, H - 86]],
    [[W - 436, 166], [W - 442, 86]],
    [[W - 436, H - 166], [W - 442, H - 86]]
  ];
  c.strokeStyle = 'rgba(138, 126, 98, 0.48)';
  c.lineWidth = 34;
  smallTrails.forEach((pts) => { traceSmoothLanePath(c, pts); c.stroke(); });
  c.strokeStyle = 'rgba(186, 172, 142, 0.24)';
  c.lineWidth = 16;
  smallTrails.forEach((pts) => { traceSmoothLanePath(c, pts); c.stroke(); });
  c.restore();

  // 2. Sparkling Land-of-Dawn Crystal River crossing vertically under mid-lane!
  const rivG = c.createLinearGradient(W * 0.5 - 76, 0, W * 0.5 + 76, 0);
  rivG.addColorStop(0, 'rgba(14, 116, 144, 0)');
  rivG.addColorStop(0.2, 'rgba(14, 165, 233, 0.56)');
  rivG.addColorStop(0.5, 'rgba(103, 232, 249, 0.78)');
  rivG.addColorStop(0.8, 'rgba(14, 165, 233, 0.56)');
  rivG.addColorStop(1, 'rgba(14, 116, 144, 0)');
  c.fillStyle = rivG;
  c.fillRect(W * 0.5 - 76, 0, 152, H);

  // Carved Stone Camp Rings for Compact Map Buffs + North Turtle & South Dawn Lord!
  [
    { x: 324, y: 78, r: 34, col: 'rgba(56, 189, 248, 0.28)', rim: '#38bdf8' },
    { x: 324, y: H - 78, r: 34, col: 'rgba(251, 146, 60, 0.28)', rim: '#fb923c' },
    { x: W - 324, y: 78, r: 34, col: 'rgba(251, 146, 60, 0.28)', rim: '#fb923c' },
    { x: W - 324, y: H - 78, r: 34, col: 'rgba(56, 189, 248, 0.28)', rim: '#38bdf8' },
    { x: W * 0.5, y: 86, r: 44, col: 'rgba(16, 185, 129, 0.28)', rim: '#34d399' },
    { x: W * 0.5, y: H - 86, r: 46, col: 'rgba(234, 179, 8, 0.26)', rim: '#fde047' }
  ].forEach((camp) => {
    c.fillStyle = 'rgba(22, 34, 28, 0.52)';
    c.strokeStyle = '#d4b46a'; c.lineWidth = 2;
    c.beginPath(); c.arc(camp.x, camp.y, camp.r, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = camp.col;
    c.strokeStyle = camp.rim; c.lineWidth = 1.8;
    c.beginPath(); c.arc(camp.x, camp.y, camp.r * 0.72, 0, Math.PI * 2); c.fill(); c.stroke();
  });

  // 3. Classic MLBB Carved Sandstone & Gold Single-Lane Flagstone Road!
  c.fillStyle = '#444036';
  c.beginPath();
  c.roundRect(10, laneTop - 6, W - 20, laneH + 12, 34);
  c.fill();

  const roadG = c.createLinearGradient(0, laneTop, 0, laneTop + laneH);
  roadG.addColorStop(0, '#6a6353');
  roadG.addColorStop(0.16, '#8d836c');
  roadG.addColorStop(0.5, '#a89d83');
  roadG.addColorStop(0.84, '#8d836c');
  roadG.addColorStop(1, '#6a6353');
  c.fillStyle = roadG;
  c.strokeStyle = '#d4b46a';
  c.lineWidth = 3.2;
  c.beginPath();
  c.roundRect(16, laneTop, W - 32, laneH, 30);
  c.fill();
  c.stroke();

  // Carved Stone Paving Tiles + Center Land-of-Dawn Golden Medallion
  c.strokeStyle = 'rgba(42, 36, 26, 0.16)';
  c.lineWidth = 1.5;
  for (let x = 86; x < W - 86; x += 58) {
    c.beginPath(); c.moveTo(x, laneTop + 5); c.lineTo(x, laneTop + laneH - 5); c.stroke();
  }
  for (let y = laneTop + 62; y < laneTop + laneH - 30; y += 62) {
    c.beginPath(); c.moveTo(24, y); c.lineTo(W - 24, y); c.stroke();
  }

  c.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  c.lineWidth = 2.8;
  c.beginPath(); c.arc(W / 2, H / 2, 56, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  c.lineWidth = 1.6;
  c.beginPath(); c.arc(W / 2, H / 2, 36, 0, Math.PI * 2); c.stroke();

  // Blue Sanctuary Marble Fountain & Red Chaos Obsidian Fountain
  const blueTerr = c.createRadialGradient(72, H / 2, 10, 72, H / 2, 118);
  blueTerr.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  blueTerr.addColorStop(0.6, 'rgba(30, 64, 175, 0.2)');
  blueTerr.addColorStop(1, 'rgba(30, 64, 175, 0)');
  c.fillStyle = blueTerr;
  c.beginPath(); c.arc(72, H / 2, 118, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#cbd5e1'; c.strokeStyle = '#d4b46a'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(64, H / 2, 60, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#e0f2fe'; c.strokeStyle = '#38bdf8'; c.lineWidth = 2;
  c.beginPath(); c.arc(64, H / 2, 44, 0, Math.PI * 2); c.fill(); c.stroke();

  const redTerr = c.createRadialGradient(W - 72, H / 2, 10, W - 72, H / 2, 118);
  redTerr.addColorStop(0, 'rgba(244, 63, 94, 0.45)');
  redTerr.addColorStop(0.6, 'rgba(136, 19, 55, 0.2)');
  redTerr.addColorStop(1, 'rgba(136, 19, 55, 0)');
  c.fillStyle = redTerr;
  c.beginPath(); c.arc(W - 72, H / 2, 118, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#292524'; c.strokeStyle = '#fb7185'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(W - 64, H / 2, 60, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#4c0519'; c.strokeStyle = '#f43f5e'; c.lineWidth = 2;
  c.beginPath(); c.arc(W - 64, H / 2, 44, 0, Math.PI * 2); c.fill(); c.stroke();

  // Carved Stone River Bridge Parapets & Golden Direction Chevrons
  [laneTop - 2, laneTop + laneH + 2].forEach((py) => {
    c.fillStyle = '#78716c'; c.strokeStyle = '#d4b46a'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(W * 0.5 - 78, py - 8, 156, 16, 6); c.fill(); c.stroke();
    c.fillStyle = '#fde047';
    c.beginPath(); c.arc(W * 0.5 - 58, py, 3.4, 0, Math.PI * 2); c.arc(W * 0.5 + 58, py, 3.4, 0, Math.PI * 2); c.fill();
  });
  c.strokeStyle = 'rgba(253, 224, 71, 0.24)'; c.lineWidth = 3;
  [355, W - 355].forEach((cx, i) => {
    const dir = i === 0 ? 1 : -1;
    c.beginPath(); c.moveTo(cx - dir * 10, H / 2 - 18); c.lineTo(cx + dir * 10, H / 2); c.lineTo(cx - dir * 10, H / 2 + 18); c.stroke();
  });

  // 4 Sculpted Compact Jungle Walls (separating mid lane from buff clearings!)
  paintSculptedJungleWalls(c, SMALL_JUNGLE_WALLS, true);

  // 4. Sculpted MLBB Jungle Trees along outer corners
  const treeList = [
    [48, 28], [130, 24], [428, 22], [652, 22], [950, 24], [1032, 28],
    [48, H - 28], [130, H - 24], [428, H - 22], [652, H - 22], [950, H - 24], [1032, H - 28]
  ];
  treeList.forEach(([tx, ty], i) => {
    const isRedSide = tx > W * 0.55;
    c.fillStyle = 'rgba(8, 16, 12, 0.42)';
    c.beginPath(); c.ellipse(tx + 4, ty + 12, 24, 9, 0, 0, Math.PI * 2); c.fill();
    const baseCol = isRedSide ? (i % 3 === 0 ? '#881337' : '#2d4a3e') : (i % 3 === 0 ? '#f472b6' : '#15803d');
    const hiCol = isRedSide ? (i % 3 === 0 ? '#fb7185' : '#3f6b56') : (i % 3 === 0 ? '#fbcfe8' : '#4ade80');
    c.fillStyle = baseCol;
    c.beginPath();
    c.arc(tx - 11, ty + 2, 14, 0, Math.PI * 2);
    c.arc(tx + 11, ty, 13, 0, Math.PI * 2);
    c.arc(tx, ty - 8, 16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = hiCol;
    c.beginPath();
    c.arc(tx - 4, ty - 10, 7, 0, Math.PI * 2);
    c.arc(tx + 7, ty - 5, 5.5, 0, Math.PI * 2);
    c.fill();
  });

  [256, W - 256].forEach((bx) => {
    [laneTop - 4, laneTop + laneH + 4].forEach((by) => {
      c.fillStyle = '#57534e'; c.strokeStyle = '#d4b46a'; c.lineWidth = 1.8;
      c.beginPath(); c.arc(bx, by, 10, 0, Math.PI * 2); c.fill(); c.stroke();
    });
  });

  dawnMapCache = off;
  dawnMapKey = key;
  return off;
}

// =========================================================================
// 🎨 HAND-ILLUSTRATED KAWAII LAND-OF-DAWN HERO SPRITES + PORTRAIT RENDERER!
// =========================================================================
function drawMlbbHeroPortraitCanvas(canvas, def) {
  if (!canvas || !def) return;
  const c = canvas.getContext('2d');
  if (!c) return;
  const w = canvas.width;
  const h = canvas.height;
  c.clearRect(0, 0, w, h);
  const bg = c.createRadialGradient(w * 0.4, h * 0.3, 2, w * 0.5, h * 0.5, w * 0.56);
  bg.addColorStop(0, def.colA);
  bg.addColorStop(1, '#0f172a');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  c.save();
  const sc = w / 66;
  c.translate(w * 0.5, h * 0.58);
  c.scale(sc, sc);
  drawMlbbHeroSprite(
    c,
    {
      x: 0, y: 0, def, colA: def.colA, colB: def.colB, team: 'blue',
      hp: def.maxHp, maxHp: def.maxHp, shield: 0, mp: 100, maxMp: 100, lvl: 1,
      moving: false, seed: 1, castPulse: 0, whirlT: 0, slowT: 0, stunT: 0,
      airH: 0, hitFlash: 0, slashT: 0, slashAng: 0, passiveStacks: 0, charge: null, implosionT: 0,
      aimX: 1, aimY: 0
    },
    0.8,
    { isPlayer: false, hideHud: true }
  );
  c.restore();
}

function drawMlbbHeroSprite(ctx, h, animT, { inBush = false, isPlayer = false, isLockedTarget = false, hideHud = false } = {}) {
  ctx.save();
  ctx.translate(h.x, h.y);
  if (inBush) ctx.globalAlpha = 0.52;

  const airH = h.airH || 0;
  const bob = airH > 1 ? 0 : h.moving ? Math.abs(Math.sin(animT * 14 + h.seed)) * -4.6 : Math.sin(animT * 3.2 + h.seed) * -1.5;
  const tilt = h.moving && airH <= 1 ? Math.sin(animT * 14 + h.seed) * 0.08 : 0;
  const punch = 1 + (h.castPulse || 0) * 0.22;
  const look = h.def.look;
  const fAng = Math.atan2(h.aimY || 0, h.aimX || (h.team === 'blue' ? 1 : -1));
  const facing = Math.cos(fAng) >= 0 ? 1 : -1;

  // Ground Shadow (shrinks dynamically when launched airborne!)
  const shScale = Math.max(0.45, 1 - airH / 58);
  ctx.fillStyle = 'rgba(6, 10, 18, 0.48)';
  ctx.beginPath(); ctx.ellipse(0, 20, 21 * shScale, 7.5 * shScale, 0, 0, Math.PI * 2); ctx.fill();

  // Pulsing Red MLBB Target-Lock Ring underneath locked enemy!
  if (isLockedTarget) {
    const pulse = 27 + Math.sin(animT * 12) * 3;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, 17, pulse, pulse * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 17, pulse - 4, (pulse - 4) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Crisp MLBB Foot Selection Ring + Direction Arrow
  ctx.strokeStyle = isPlayer ? '#fde047' : h.team === 'blue' ? '#38bdf8' : '#fb7185';
  ctx.lineWidth = isPlayer ? 2.8 : 1.9;
  ctx.beginPath(); ctx.ellipse(0, 17, 23, 9.5, 0, 0, Math.PI * 2); ctx.stroke();
  if (isPlayer) {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(Math.cos(fAng) * 26, 17 + Math.sin(fAng) * 10.5, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tigreon Fearless Passive: 4 Golden Blessing Pips under feet! (4th glows IMMUNE shield!)
  if (look === 'tigreal' && !hideHud) {
    const st = h.passiveStacks || 0;
    for (let p = 0; p < 4; p++) {
      const px = -15 + p * 10;
      ctx.fillStyle = p < st ? (st >= 4 ? '#fef08a' : '#f59e0b') : 'rgba(15,23,42,0.75)';
      ctx.strokeStyle = st >= 4 ? '#ffffff' : '#fde047';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(px, 28, p < st && st >= 4 ? 3.8 : 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (st >= 4) {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -airH, 28 + Math.sin(animT * 10) * 2, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Active Personal Shield Aura Bubble!
  if ((h.shield || 0) > 4) {
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.88)';
    ctx.fillStyle = 'rgba(192, 132, 252, 0.2)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -airH, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Tigreon Sacred Hammer Charge Golden Shield Ram Aura!
  if (h.charge) {
    ctx.save();
    ctx.rotate(h.charge.ang);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.34)';
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(16, 0, 32, -1.1, 1.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(8, 0, 38, -0.95, 0.95); ctx.fill();
    ctx.restore();
  }

  // Balmog Cyclone Sweep Giant Spinning Axe Blur!
  if (h.whirlT > 0) {
    ctx.save();
    ctx.rotate(animT * 18);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(74, 0, 21, -1.1, 1.1); ctx.lineTo(54, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Melee Basic Attack Sweeping Crescent Slash VFX!
  if (h.slashT > 0) {
    ctx.save();
    ctx.translate(0, -airH);
    ctx.rotate(h.slashAng || fAng);
    const prog = 1 - h.slashT / 0.22;
    ctx.globalAlpha = Math.max(0, 1 - prog);
    ctx.strokeStyle = look === 'tigreal' ? '#fde047' : look === 'balmond' ? '#fb7185' : '#e879f9';
    ctx.lineWidth = 9 * (1 - prog * 0.5);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(10, 0, 36 + prog * 10, -1.1 + prog * 0.6, 0.9 + prog * 0.6);
    ctx.stroke();
    ctx.restore();
  }

  // Gordian Floating Mystic Hoverboard underneath!
  if (look === 'gord') {
    ctx.save();
    ctx.translate(0, 14 - airH + Math.sin(animT * 6) * 2.5);
    ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Apply bob + airborne height + slight stride lean!
  ctx.translate(0, bob - airH - (look === 'gord' ? 6 : 0));
  ctx.rotate(tilt);
  ctx.scale(punch, punch);

  // Back-Layer Signature Wings / Cloaks / Scarves
  if (look === 'rafaela') {
    const flap = Math.sin(animT * 7.5) * 0.16;
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.rotate(dir * (0.28 + flap));
      ctx.fillStyle = '#fffbeb'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(dir * 22, -4, 15.5, 8.5, dir * -0.35, 0, Math.PI * 2);
      ctx.ellipse(dir * 18, 5, 12, 6, dir * 0.1, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });
  } else if (look === 'pharsa') {
    ctx.fillStyle = '#4c0519'; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, 2); ctx.lineTo(-27, 20); ctx.lineTo(0, 16); ctx.lineTo(27, 20); ctx.lineTo(14, 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const cx = Math.cos(animT * 3.8) * 26;
    const cy = -18 + Math.sin(animT * 3.8) * 6;
    ctx.fillStyle = '#1c1917';
    ctx.beginPath(); ctx.arc(cx, cy, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(cx + 2, cy - 1, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (look === 'esmeralda') {
    const a1 = animT * 4.8;
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 24, a1, a1 + 1.9); ctx.stroke();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.arc(0, 0, 24, a1 + Math.PI, a1 + Math.PI + 1.9); ctx.stroke();
  } else if (look === 'vale') {
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.78)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, 2, 23, animT * 5.2, animT * 5.2 + 2.3); ctx.stroke();
  } else if (look === 'odette') {
    ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 12, 21, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (look === 'tigreal') {
    // Flowing Royal Dawn Blue Paladin Cape!
    ctx.fillStyle = h.team === 'red' ? '#9f1239' : '#1e40af';
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, 2); ctx.lineTo(-22, 20); ctx.lineTo(0, 17); ctx.lineTo(22, 20); ctx.lineTo(12, 2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Cute Chibi Hero Core Body (flashes crisp white on hit impact!)
  const hg = ctx.createRadialGradient(-5, -7, 3, 0, 0, 21);
  if ((h.hitFlash || 0) > 0) {
    hg.addColorStop(0, '#ffffff');
    hg.addColorStop(1, '#fef08a');
  } else {
    hg.addColorStop(0, h.slowT > 0 ? '#dbeafe' : h.colA);
    hg.addColorStop(1, h.slowT > 0 ? '#2563eb' : h.colB);
  }
  ctx.fillStyle = hg;
  ctx.strokeStyle = h.team === 'red' ? '#fecdd3' : '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, look === 'balmond' || look === 'tigreal' ? 20.5 : 18.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Signature Hero Headwear & Held Weapons!
  if (look === 'tigreal') {
    // Royal Paladin Gold Crest + Giant Sapphire-Gold Tower Shield + Dawn Warhammer!
    ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-9, -17); ctx.lineTo(0, -29); ctx.lineTo(9, -17); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Giant Tower Shield on front hand
    ctx.save(); ctx.translate(facing * 16, 2);
    ctx.fillStyle = h.team === 'red' ? '#9f1239' : '#1d4ed8';
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.roundRect(-7, -12, 15, 24, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(0.5, 0, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Dawn Warhammer on other hand!
    ctx.save(); ctx.translate(-facing * 17, 1); ctx.rotate(-facing * (0.35 + (h.slashT > 0 ? 0.9 : 0)));
    ctx.fillStyle = '#92400e'; ctx.fillRect(-2, -16, 4, 24);
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-8, -22, 16, 10, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (look === 'balmond') {
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5;
    [-1, 1].forEach((d) => {
      ctx.beginPath(); ctx.moveTo(d * 8, -16); ctx.lineTo(d * 18, -29); ctx.lineTo(d * 15, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    if (h.whirlT <= 0) {
      ctx.save(); ctx.translate(facing * 18, 2); ctx.rotate(facing * (0.45 + (h.slashT > 0 ? 1.0 : 0)));
      ctx.fillStyle = '#78350f'; ctx.fillRect(-2, -17, 4, 29);
      ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#991b1b'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(2, -10, 10.5, -1.1, 1.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  } else if (look === 'estes') {
    ctx.fillStyle = '#d1fae5'; ctx.strokeStyle = '#065f46'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-17, -3); ctx.lineTo(-27, -8); ctx.lineTo(-16, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(17, -3); ctx.lineTo(27, -8); ctx.lineTo(16, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(0, -22, 7.5, 0.2 * Math.PI, 1.8 * Math.PI); ctx.fill();
  } else if (look === 'rafaela') {
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, -24, 11, 3.8, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (look === 'odette') {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-10, -16); ctx.lineTo(-6, -26); ctx.lineTo(0, -20); ctx.lineTo(6, -26); ctx.lineTo(10, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (look === 'zhask') {
    ctx.fillStyle = '#581c87'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -15); ctx.lineTo(-8, -28); ctx.lineTo(0, -22); ctx.lineTo(8, -28); ctx.lineTo(12, -15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -19, 3.6, 0, Math.PI * 2); ctx.fill();
  } else if (look === 'pharsa') {
    ctx.fillStyle = '#facc15'; ctx.fillRect(-13, -6, 26, 5);
    ctx.fillStyle = '#be123c';
    ctx.beginPath(); ctx.moveTo(-9, -16); ctx.lineTo(0, -27); ctx.lineTo(9, -16); ctx.closePath(); ctx.fill();
  } else if (look === 'gord') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.moveTo(-10, -16); ctx.lineTo(-4, -29); ctx.lineTo(2, -21); ctx.lineTo(8, -28); ctx.lineTo(11, -16); ctx.closePath(); ctx.fill();
  } else if (look === 'vale') {
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-12, -15); ctx.lineTo(-6, -27); ctx.lineTo(1, -21); ctx.lineTo(9, -28); ctx.lineTo(13, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (look === 'esmeralda') {
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -14, 13, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    drawSparkleStar(ctx, 0, -23, 6.5, '#fef08a', animT * 2.5);
  } else if (look === 'jenny_bat') {
    // Bloody Roar 4 Velvet Bat Ears + Purple Bat Wings!
    ctx.fillStyle = '#701a75'; ctx.strokeStyle = '#f0abfc'; ctx.lineWidth = 1.6;
    [-1, 1].forEach((d) => {
      ctx.beginPath(); ctx.moveTo(d * 10, -15); ctx.lineTo(d * 17, -29); ctx.lineTo(d * 4, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(d * 16, -2); ctx.lineTo(d * 30, -12); ctx.lineTo(d * 26, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  } else if (look === 'ninja') {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(-17, -15, 34, 6);
    ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(0, -12, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.arc(0, 6, 14, 0.1, Math.PI - 0.1); ctx.fill();
  } else if (look === 'defect') {
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -28); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, -29, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.arc(Math.cos(animT * 5) * 24, Math.sin(animT * 5) * 14, 4.5, 0, Math.PI * 2); ctx.fill();
  } else if (look === 'deadpool') {
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-18, -24); ctx.lineTo(14, 10); ctx.moveTo(18, -24); ctx.lineTo(-14, 10); ctx.stroke();
  } else if (look === 'wolverine') {
    ctx.fillStyle = '#1e293b';
    [-1, 1].forEach((d) => { ctx.beginPath(); ctx.moveTo(d * 10, -15); ctx.lineTo(d * 22, -28); ctx.lineTo(d * 18, -8); ctx.closePath(); ctx.fill(); });
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(facing * 16, 0); ctx.lineTo(facing * 29, -5); ctx.moveTo(facing * 16, 5); ctx.lineTo(facing * 29, 3); ctx.moveTo(facing * 16, 10); ctx.lineTo(facing * 28, 11); ctx.stroke();
  } else if (look === 'thanos') {
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(-10, -25); ctx.lineTo(10, -25); ctx.lineTo(14, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.roundRect(facing * 13, -4, 12, 16, 4); ctx.fill(); ctx.stroke();
  } else if (look === 'dr_doom') {
    ctx.fillStyle = '#15803d'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -4, 21, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.stroke();
  } else if (look === 'thor') {
    ctx.fillStyle = '#f8fafc';
    [-1, 1].forEach((d) => { ctx.beginPath(); ctx.moveTo(d * 14, -10); ctx.lineTo(d * 26, -24); ctx.lineTo(d * 16, -2); ctx.closePath(); ctx.fill(); });
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(facing * 15, -14, 12, 10, 2); ctx.fill(); ctx.stroke();
  } else if (look === 'coder') {
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -4, 19, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = '#22d3ee';
    [-1, 1].forEach((d) => { ctx.beginPath(); ctx.moveTo(d * 12, -16); ctx.lineTo(d * 17, -26); ctx.lineTo(d * 6, -18); ctx.closePath(); ctx.fill(); });
  } else if (look === 'dictator') {
    ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(-16, -25, 32, 12, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#18181b'; ctx.fillRect(-16, -15, 32, 4);
  } else if (look === 'knight' || look === 'paladin' || look === 'dark_knight' || look === 'dreadlord' || look === 'demonhunter') {
    ctx.fillStyle = h.def.accent || '#fde047';
    ctx.beginPath(); ctx.moveTo(-9, -17); ctx.lineTo(0, -28); ctx.lineTo(9, -17); ctx.closePath(); ctx.fill();
  } else if (look === 'elemental_mage' || look === 'summoner' || look === 'necromancer') {
    ctx.fillStyle = h.def.colB; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(0, -32); ctx.lineTo(15, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // Druid / Dark Druid / Priest / Shadow Priest / Beastmaster / Timemaster / Dragonwhisperer / Orc!
    ctx.fillStyle = h.def.accent || '#fde047';
    [-1, 1].forEach((d) => { ctx.beginPath(); ctx.moveTo(d * 10, -16); ctx.lineTo(d * 17, -27); ctx.lineTo(d * 5, -17); ctx.closePath(); ctx.fill(); });
  }

  // Adorable Kawaii Expressive Face
  const blink = Math.sin(animT * 1.2 + h.seed * 2.4) > 0.96;
  drawCuteFace(ctx, 0, 1.5, {
    blink,
    mood: h.stunT > 0 || airH > 4 ? 'worried' : look === 'balmond' || h.team === 'red' ? 'fierce' : h.castPulse > 0.15 ? 'grin' : 'happy',
    scale: 0.86,
    eyeSpread: 6.2
  });

  if (h.stunT > 0 || airH > 4) {
    for (let k = 0; k < 3; k++) {
      const sa = animT * 7.5 + (k * Math.PI * 2) / 3;
      drawSparkleStar(ctx, Math.cos(sa) * 16, -26 + Math.sin(sa) * 5, 5.4, '#fef08a', sa);
    }
  }
  ctx.restore();
  if (hideHud) return;

  // Authentic MLBB Individual Overhead HP + Shield + Mana Bar + Level Badge!
  ctx.save();
  ctx.translate(h.x, h.y - 38 - airH);
  const bw = 58;
  ctx.fillStyle = 'rgba(8, 12, 22, 0.92)';
  ctx.strokeStyle = isPlayer ? '#fde047' : 'rgba(255,255,255,0.48)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-bw / 2, 0, bw, 12, 4); ctx.fill(); ctx.stroke();

  const totalCap = Math.max(h.maxHp, h.hp + (h.shield || 0));
  const hpW = Math.max(0, (bw - 3) * (h.hp / Math.max(1, totalCap)));
  const shW = Math.max(0, (bw - 3) * ((h.shield || 0) / Math.max(1, totalCap)));
  ctx.fillStyle = isPlayer ? '#4ade80' : h.team === 'blue' ? '#38bdf8' : '#fb7185';
  ctx.fillRect(-bw / 2 + 1.5, 1.5, hpW, 6.2);
  if (shW > 1) {
    ctx.fillStyle = '#f3e8ff';
    ctx.fillRect(-bw / 2 + 1.5 + hpW, 1.5, shW, 6.2);
  }
  // Personal Mana Blue Strip!
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-bw / 2 + 1.5, 8.6, (bw - 3) * Math.max(0, Math.min(1, (h.mp || 0) / Math.max(1, h.maxMp || 100))), 2.2);

  // Subtle HP Segment Dividers
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  const segs = Math.max(3, Math.min(6, Math.round(h.maxHp / 180)));
  for (let t = 1; t < segs; t++) ctx.fillRect(-bw / 2 + (bw / segs) * t, 1.5, 1, 6.2);

  // Iconic Level Circle Badge on Left
  ctx.fillStyle = h.team === 'blue' ? '#0f172a' : '#4c0519';
  ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-bw / 2 - 5, 6, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(h.lvl), -bw / 2 - 5, 6.5);

  drawOutlinedCallout(ctx, `${h.def.name}`, 2, -9, isPlayer ? '#fef08a' : '#f8fafc', 9.5, 1, 1);
  ctx.restore();
}

let activeMobaCleanup = null;
export function cleanupVelvetLegendsMoba() {
  gamepad.setMinigameHandler(null);
  if (typeof activeMobaCleanup === 'function') {
    try { activeMobaCleanup(); } catch {}
    activeMobaCleanup = null;
  }
}

export function mountVelvetLegendsMoba(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'Freder', p2Name = 'GraxDRE', skillCalibration = null, getComboMmr = null, getTopComboMmrs = null, getGlobalTopComboMmrs = null, onComplete } = opts;
  cleanupVelvetLegendsMoba();

  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_moba', charDef?.id);
  const basePlayerMmr = Math.round(Number(skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000));
  let playerMmr = basePlayerMmr;
  let mmrMatchup = opts.mmrMatchup || null;
  let enemyMmr = Math.round(Number(mmrMatchup?.enemyMmr || opts?.enemyMmr || basePlayerMmr));
  let aiProf = getArenaAiProfile(enemyMmr);
  let previewEnemyHeroIds =
    Array.isArray(opts.mmrMatchup?.previewEnemyHeroIds) && opts.mmrMatchup.previewEnemyHeroIds.length >= 2
      ? [...opts.mmrMatchup.previewEnemyHeroIds]
      : null;

  function ensureMobaPreviewEnemies(excludeA = '', excludeB = '', { forceReroll = false } = {}) {
    if (
      !forceReroll &&
      Array.isArray(previewEnemyHeroIds) &&
      previewEnemyHeroIds.length >= 2 &&
      MOBA_HERO_ROSTER.some((h) => h.id === previewEnemyHeroIds[0]) &&
      MOBA_HERO_ROSTER.some((h) => h.id === previewEnemyHeroIds[1]) &&
      previewEnemyHeroIds[0] !== excludeA &&
      previewEnemyHeroIds[0] !== excludeB &&
      previewEnemyHeroIds[1] !== excludeA &&
      previewEnemyHeroIds[1] !== excludeB
    ) {
      return previewEnemyHeroIds;
    }
    const pool = MOBA_HERO_ROSTER.filter((h) => h.id !== excludeA && h.id !== excludeB);
    const e1 = pool[Math.floor(Math.random() * Math.min(8, pool.length))] || MOBA_HERO_ROSTER[0];
    const pool2 = pool.filter((h) => h.id !== e1.id);
    const e2 = pool2[Math.floor(Math.random() * Math.min(8, pool2.length))] || MOBA_HERO_ROSTER[1];
    previewEnemyHeroIds = [e1.id, e2.id];
    return previewEnemyHeroIds;
  }

  // =========================================================================
  // PHASE 1: 10-HERO LAND OF DAWN DRAFT LOBBY (PHONE + XBOX + PC!)
  // =========================================================================
  function renderHeroSelect() {
    cleanupVelvetLegendsMoba();
    applyGameOrientation('landscape');
    let selectedId = selectedIdIsValid(lastPickedHeroId) ? lastPickedHeroId : MOBA_HERO_ROSTER[0].id;
    let allyId = selectedIdIsValid(lastPickedAllyId) ? lastPickedAllyId : MOBA_HERO_ROSTER[3].id;
    function selectedIdIsValid(id) {
      return id === 'random' || MOBA_HERO_ROSTER.some((h) => h.id === id);
    }
    const getHero = (id) =>
      id === 'random'
        ? {
            id: 'random',
            name: '🎲 Random Hero',
            title: 'Mystery Champion (Rolls Every Match & Requeue!)',
            role: 'ALL ROLES',
            badgeCol: '#fde047',
            maxHp: '?',
            s1: { icon: '🎲', name: 'Random S1', desc: 'Rolls a brand-new hero each match & requeue!' },
            s2: { icon: '✨', name: 'Random S2', desc: 'Master all 36+ MOBA heroes!' },
            ult: { icon: '⚡', name: 'Random Ult', desc: 'Surprise ultimate every game!' }
          }
        : MOBA_HERO_ROSTER.find((h) => h.id === id) || MOBA_HERO_ROSTER[0];

    const getVisibleHeroes = () => (lastDraftTab === 'mlbb' ? MOBA_HERO_ROSTER.slice(0, 10) : MOBA_HERO_ROSTER);
    let draftPickTarget = 'p1'; // 'p1' | 'ally' — makes picking your Ally's hero effortless!

    // Fast in-place selection update: NEVER rebuilds innerHTML or 36 portrait canvases,
    // eliminating the Xbox modalIn opacity:0 dark-screen flash completely!
    const updateDraftSelectionUi = ({ scrollPicked = true } = {}) => {
      const visibleHeroes = getVisibleHeroes();
      if (selectedId !== 'random' && !visibleHeroes.some((h) => h.id === selectedId)) {
        selectedId = visibleHeroes[0].id;
      }
      if (allyId !== 'random' && allyId === selectedId) {
        const alt = MOBA_HERO_ROSTER.find((x) => x.id !== selectedId);
        if (alt) allyId = alt.id;
      }
      const sel = getHero(selectedId);
      const ally = getHero(allyId);
      const activePreview = draftPickTarget === 'ally' ? ally : sel;
      const curComboKey = `${sel.id}+${ally.id}`;
      container.querySelectorAll('[data-moba-top-combo]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-moba-top-combo') === curComboKey);
      });

      const p1ModeBtn = document.getElementById('mlbb-pick-mode-p1');
      if (p1ModeBtn) {
        p1ModeBtn.className = `btn ${draftPickTarget === 'p1' ? 'btn-gold' : 'btn-ghost'} btn-xs`;
        p1ModeBtn.innerHTML = `👑 Picking YOUR Hero: <strong>${sel.s1.icon} ${esc(sel.name)}</strong>`;
      }
      const allyModeBtn = document.getElementById('mlbb-pick-mode-ally');
      if (allyModeBtn) {
        allyModeBtn.className = `btn ${draftPickTarget === 'ally' ? 'btn-gold' : 'btn-ghost'} btn-xs`;
        allyModeBtn.innerHTML = `🤝 Picking ALLY Hero: <strong>${ally.s1.icon} ${esc(ally.name)}</strong>`;
      }
      const allyRandBtn = document.getElementById('mlbb-ally-random-btn');
      if (allyRandBtn) {
        allyRandBtn.className = `btn ${allyId === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs`;
        allyRandBtn.textContent = allyId === 'random' ? '🎲 Ally: Random ✓' : '🎲 Ally Random';
      }

      container.querySelectorAll('[data-pick-moba-hero]').forEach((btn) => {
        const hid = btn.getAttribute('data-pick-moba-hero');
        const isMe = hid === selectedId;
        const isAlly = hid === allyId && !(isMe && hid !== 'random');
        btn.classList.toggle('is-picked', isMe);
        btn.classList.toggle('is-ally', isAlly);
        const badgeSlot = btn.querySelector('[data-hero-badge]');
        if (badgeSlot) {
          badgeSlot.innerHTML = isMe && isAlly
            ? '<span class="tag tag-gold" style="font-size:0.54rem;padding:2px 5px;">BOTH</span>'
            : isMe
            ? '<span class="tag tag-gold" style="font-size:0.56rem;padding:2px 5px;">YOU</span>'
            : isAlly
            ? '<span class="tag tag-emerald" style="font-size:0.56rem;padding:2px 5px;">ALLY</span>'
            : '';
        }
        if (((draftPickTarget === 'p1' && isMe) || (draftPickTarget === 'ally' && isAlly)) && scrollPicked) {
          try {
            btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          } catch {}
        }
      });

      const previewCv = document.getElementById('mlbb-preview-canvas');
      if (previewCv) drawMlbbHeroPortraitCanvas(previewCv, activePreview.id === 'random' ? MOBA_HERO_ROSTER[0] : activePreview);
      const titleEl = document.getElementById('mlbb-preview-title');
      if (titleEl) {
        const rolePrefix = draftPickTarget === 'ally' ? '🤝 ALLY: ' : '👑 YOU: ';
        titleEl.innerHTML = `${rolePrefix}${esc(activePreview.name)} — ${esc(activePreview.title)} <span style="color:${activePreview.badgeCol};">(${esc(activePreview.role)} · ❤️${activePreview.maxHp})</span>`;
      }
      const kitsEl = document.getElementById('mlbb-preview-kits');
      if (kitsEl) {
        kitsEl.innerHTML = `
          <strong>S1 ${activePreview.s1.icon} ${esc(activePreview.s1.name)}:</strong> ${esc(activePreview.s1.desc)} ·
          <strong>S2 ${activePreview.s2.icon} ${esc(activePreview.s2.name)}:</strong> ${esc(activePreview.s2.desc)} ·
          <strong>ULT ${activePreview.ult.icon} ${esc(activePreview.ult.name)}:</strong> ${esc(activePreview.ult.desc)}
        `;
      }
      const allyBtn = document.getElementById('mlbb-cycle-ally');
      if (allyBtn) allyBtn.textContent = `🤝 Ally: ${ally.s1.icon} ${ally.name} [Y]`;
      const muBlueEl = document.getElementById('mlbb-matchup-blue');
      if (muBlueEl) {
        muBlueEl.innerHTML = `${sel.s1.icon} ${esc(sel.name)} <small class="dim">(${esc(sel.role)})</small> + ${ally.s1.icon} ${esc(ally.name)} <small class="dim">(${esc(ally.role)})</small>`;
      }
    };

    const renderDraftHtml = () => {
      const visibleHeroes = getVisibleHeroes();
      if (selectedId !== 'random' && !visibleHeroes.some((h) => h.id === selectedId)) {
        selectedId = visibleHeroes[0].id;
      }
      if (allyId !== 'random' && allyId === selectedId) {
        const alt = MOBA_HERO_ROSTER.find((x) => x.id !== selectedId);
        if (alt) allyId = alt.id;
      }
      const sel = getHero(selectedId);
      const ally = getHero(allyId);
      const comboKey = `${sel.id}+${ally.id}`;
      const comboLabel = `${sel.s1?.icon || '⚔️'} ${sel.name} + ${ally.s1?.icon || '🤝'} ${ally.name}`;
      const comboEntry = typeof getComboMmr === 'function' ? getComboMmr(comboKey, comboLabel) : null;
      playerMmr = Math.round(Number(comboEntry?.mmr || basePlayerMmr || 1000));
      const mobaComboSig = `${comboKey}:${playerMmr}:${comboEntry?.wins || 0}:${comboEntry?.matches || 0}`;
      if (!mmrMatchup || mmrMatchup._comboSig !== mobaComboSig || mmrMatchup.enemyWinRate === undefined) {
        mmrMatchup = rollDynamicOpponentMmr({
          teamMmr: playerMmr,
          gameId: 'arcade_moba',
          teamWins: comboEntry?.wins || 0,
          teamMatches: comboEntry?.matches || 0
        });
        mmrMatchup._comboSig = mobaComboSig;
      }
      enemyMmr = mmrMatchup.enemyMmr;
      aiProf = mmrMatchup.enemyProf || getArenaAiProfile(enemyMmr);
      setActiveMatchMmrBanner(mmrMatchup);
      const mobaProg = readMobaProgress();
      const enemyTier = getMobaEnemyTier(mobaProg.wins);
      const mmrDev = getMmrDeviceMeta();
      const mobaDiff = enemyMmr - playerMmr;
      const myWrTxt = mmrMatchup.teamMatches > 0 ? `${mmrMatchup.teamWinRate}% WR · ${mmrMatchup.teamMatches}g` : '0g New';
      const oppWrTxt = `${mmrMatchup.enemyWinRate || 50}% WR · ${mmrMatchup.enemyMatches || 12}g`;
      const devBadge = `${mmrDev.icon} ${mmrDev.label} · 💙 ${playerMmr} (${myWrTxt}) vs 😈 ${enemyMmr} (${mobaDiff >= 0 ? '+' : ''}${mobaDiff} · ${oppWrTxt})`;
      const [e1PrevId, e2PrevId] = ensureMobaPreviewEnemies(sel.id, ally.id);
      const e1Prev = getHero(e1PrevId);
      const e2Prev = getHero(e2PrevId);
      const isPhoneMode = isPhoneBigMapMode();
      const draftParty = getActivePartyContext();
      const draftFmt = draftParty.formatLabel || '2v2';
      const draftTitleBadge = isPhoneMode
        ? `📱⚔️ MOBILE VELVET LEGENDS ${draftFmt} · 1 LANE + HUGE JUNGLE (${MOBA_HERO_ROSTER.length})`
        : `⚔️🏰 VELVET LEGENDS ${draftFmt} · 1 LANE + JUNGLE (${MOBA_HERO_ROSTER.length} HEROES)`;
      const draftHeading = isPhoneMode
        ? 'Mobile Velvet Legends — Choose Your Hero!'
        : 'Velvet Legends — Choose Your Arena Hero!';
      const draftPartnerBadge = draftParty.hasHumanPartner
        ? `<span class="tag tag-emerald" style="font-size:0.64rem;">🌐 Party ${esc(draftFmt)}</span>`
        : renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally' });

      container.innerHTML = `
        <div class="modal-card mg-card mlbb-draft-modal" style="animation:none;width:100%;max-width:min(1120px, 100%);box-sizing:border-box;border-color:rgba(253,224,71,0.72);background:linear-gradient(155deg, rgba(16,26,48,0.99), rgba(14,10,28,0.99));">
          <div class="between mlbb-draft-top" style="gap:6px;margin-bottom:6px;flex-wrap:wrap;flex-shrink:0;">
            <div>
              <div class="row" style="gap:5px;flex-wrap:wrap;">
                <span class="tag tag-gold">${draftTitleBadge}</span>
                <span class="tag ${enemyTier.tagCls}" title="${esc(enemyTier.sub)}">${devBadge} · ${esc(enemyTier.badge)}</span>
                <button type="button" class="btn ${lastDraftTab === 'mlbb' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-moba-draft-tab="mlbb" style="padding:2px 7px;font-size:0.62rem;">⭐ Classic 10</button>
                <button type="button" class="btn ${lastDraftTab === 'all' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-moba-draft-tab="all" style="padding:2px 7px;font-size:0.62rem;">🌸 All ${MOBA_HERO_ROSTER.length}</button>
              </div>
              <h2 style="margin:2px 0 0;font-size:clamp(0.92rem,2.2vw,1.22rem);">${draftHeading}</h2>
            </div>
            <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
              ${draftPartnerBadge}
              <button type="button" id="mlbb-quick-battle" class="btn btn-gold btn-xs" style="font-weight:900;padding:5px 10px;">⚔️ Battle ${esc(draftFmt)}! [A]</button>
              <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
            </div>
          </div>

          ${!draftParty.hasHumanPartner ? `<div style="margin-bottom:6px;flex-shrink:0;">${renderAiFlirtBannerCardHtml({ mode: 'select', heroName: sel.name, compact: true })}</div>` : ''}

          <!-- LIVE MOBA HERO MATCHUP & RECORD STRIP -->
          <div class="mini-card between" style="margin-bottom:6px;padding:6px 10px;gap:8px;flex-wrap:wrap;flex-shrink:0;border-color:rgba(244,63,94,0.45);background:rgba(24,14,34,0.9);font-size:0.72rem;">
            <span style="color:#9cf5d2;">💙 <strong>Your Duo (${esc(mmrMatchup.teamWrLabel || '0 games (New)')}):</strong> <span id="mlbb-matchup-blue">${sel.s1.icon} ${esc(sel.name)} <small class="dim">(${esc(sel.role)})</small> + ${ally.s1.icon} ${esc(ally.name)} <small class="dim">(${esc(ally.role)})</small></span></span>
            <span style="color:#fda4af;">😈 <strong>Enemy Matchup (${esc(mmrMatchup.enemyWrLabel || `${mmrMatchup.enemyWinRate || 50}% WR · ${mmrMatchup.enemyMatches || 12}g`)}):</strong> ${esc(evil1?.short || 'Rival 1')} on ${e1Prev.s1.icon} ${esc(e1Prev.name)} <small class="dim">(${esc(e1Prev.role)})</small> + ${esc(evil2?.short || 'Rival 2')} on ${e2Prev.s1.icon} ${esc(e2Prev.name)} <small class="dim">(${esc(e2Prev.role)})</small></span>
          </div>

          <!-- EASY DIRECT SEAT PICKER: TAP TO PICK YOUR HERO OR DIRECTLY PICK YOUR ALLY'S HERO (OR RANDOM!) -->
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px;flex-shrink:0;">
            <button type="button" id="mlbb-pick-mode-p1" class="btn ${draftPickTarget === 'p1' ? 'btn-gold' : 'btn-ghost'} btn-xs" style="padding:5px 10px;">👑 Picking YOUR Hero: <strong>${sel.s1.icon} ${esc(sel.name)}</strong></button>
            <button type="button" id="mlbb-pick-mode-ally" class="btn ${draftPickTarget === 'ally' ? 'btn-gold' : 'btn-ghost'} btn-xs" style="padding:5px 10px;">🤝 Picking ALLY Hero: <strong>${ally.s1.icon} ${esc(ally.name)}</strong></button>
            <button type="button" id="mlbb-ally-random-btn" class="btn ${allyId === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" style="padding:5px 10px;">${allyId === 'random' ? '🎲 Ally: Random ✓' : '🎲 Ally Random'}</button>
            <span class="dim" style="font-size:0.66rem;">Tap either seat button, then tap any hero below!</span>
          </div>

          <div class="lobby-select-with-top3">
            <div class="mlbb-hero-grid is-10-heroes" id="mlbb-hero-grid">
              <button type="button" class="mlbb-hero-card ${selectedId === 'random' ? 'is-picked' : ''} ${allyId === 'random' ? 'is-ally' : ''}" data-pick-moba-hero="random" style="--hero-col:#fde047;border-color:rgba(250,204,21,0.7);background:linear-gradient(135deg, rgba(88,28,135,0.55), rgba(30,58,138,0.45));">
                <div style="width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:1.35rem;background:radial-gradient(circle at 30% 25%, #facc15, #581c87 86%);flex-shrink:0;">🎲</div>
                <div style="text-align:left;min-width:0;flex:1;">
                  <div style="font-weight:900;font-size:0.8rem;color:#fef08a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🎲 Random</div>
                  <div style="font-size:0.6rem;color:#bae6fd;font-weight:800;">New Each Game</div>
                </div>
                <span data-hero-badge>${selectedId === 'random' && allyId === 'random' ? '<span class="tag tag-gold" style="font-size:0.54rem;padding:2px 5px;">BOTH</span>' : selectedId === 'random' ? '<span class="tag tag-gold" style="font-size:0.56rem;padding:2px 5px;">YOU</span>' : allyId === 'random' ? '<span class="tag tag-emerald" style="font-size:0.56rem;padding:2px 5px;">ALLY</span>' : ''}</span>
              </button>
              ${visibleHeroes.map((h) => {
                const isMe = h.id === selectedId;
                const isAlly = h.id === allyId && !isMe;
                return `
                  <button type="button" class="mlbb-hero-card ${isMe ? 'is-picked' : isAlly ? 'is-ally' : ''}" data-pick-moba-hero="${h.id}" style="--hero-col:${h.badgeCol};">
                    <canvas class="mlbb-hero-orb" data-hero-portrait="${h.id}" width="52" height="52"></canvas>
                    <div style="text-align:left;min-width:0;flex:1;">
                      <div style="font-weight:900;font-size:0.8rem;color:#fff7fb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(h.name)}</div>
                      <div style="font-size:0.62rem;color:${h.badgeCol};font-weight:800;">${esc(h.role)}</div>
                    </div>
                    <span data-hero-badge>${isMe ? '<span class="tag tag-gold" style="font-size:0.56rem;padding:2px 5px;">YOU</span>' : isAlly ? '<span class="tag tag-emerald" style="font-size:0.56rem;padding:2px 5px;">ALLY</span>' : ''}</span>
                  </button>`;
              }).join('')}
            </div>
            ${renderTopComboMmrSidebarHtml({
              combos: typeof getTopComboMmrs === 'function' ? getTopComboMmrs(3) : [],
              globalCombos: typeof getGlobalTopComboMmrs === 'function' ? getGlobalTopComboMmrs(3) : [],
              activeComboKey: `${sel.id}+${ally.id}`,
              dataAttr: 'data-moba-top-combo',
              fallbackCombos: [
                { comboKey: 'tigreon+estelle', comboLabel: '🛡️ Tigreon + 🌙 Estelle', mmr: 1000 },
                { comboKey: 'balmog+raphaela', comboLabel: '🪓 Balmog + 🪽 Raphaela', mmr: 1000 },
                { comboKey: 'gordian+odetta', comboLabel: '🛸 Gordian + 🦢 Odetta', mmr: 1000 }
              ]
            })}
          </div>

          <div class="mlbb-hero-preview" style="flex-shrink:0;">
            <div class="row" style="gap:9px;align-items:center;flex:1;min-width:200px;">
              <canvas id="mlbb-preview-canvas" class="mlbb-hero-orb" data-hero-portrait="${sel.id}" width="68" height="68" style="width:52px;height:52px;flex-shrink:0;"></canvas>
              <div style="min-width:0;flex:1;">
                <div id="mlbb-preview-title" style="font-weight:900;color:#fef08a;font-size:0.86rem;">${esc(sel.name)} — ${esc(sel.title)} <span style="color:${sel.badgeCol};">(${esc(sel.role)} · ❤️${sel.maxHp})</span></div>
                <div id="mlbb-preview-kits" style="font-size:0.68rem;color:#e2e8f0;margin-top:2px;line-height:1.3;">
                  <strong>S1 ${sel.s1.icon} ${esc(sel.s1.name)}:</strong> ${esc(sel.s1.desc)} ·
                  <strong>S2 ${sel.s2.icon} ${esc(sel.s2.name)}:</strong> ${esc(sel.s2.desc)} ·
                  <strong>ULT ${sel.ult.icon} ${esc(sel.ult.name)}:</strong> ${esc(sel.ult.desc)}
                </div>
              </div>
            </div>
            <div class="row" style="gap:6px;flex-wrap:wrap;flex-shrink:0;">
              <button type="button" id="mlbb-cycle-ally" class="btn btn-ghost btn-xs">🤝 Ally: ${ally.s1.icon} ${esc(ally.name)} [Y]</button>
              <button type="button" id="mlbb-lock-in" class="btn btn-gold" style="padding:8px 18px;font-weight:900;">⚔️ LOCK IN &amp; BATTLE! [A]</button>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll('canvas[data-hero-portrait]').forEach((cv) => {
        const pid = cv.getAttribute('data-hero-portrait');
        if (pid === 'random') {
          drawMlbbHeroPortraitCanvas(cv, MOBA_HERO_ROSTER[0]);
        } else {
          const def = getHero(pid);
          drawMlbbHeroPortraitCanvas(cv, def);
        }
      });

      container.querySelectorAll('[data-moba-draft-tab]').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          lastDraftTab = tabBtn.getAttribute('data-moba-draft-tab') || 'all';
          audio.playClick();
          renderDraftHtml();
    if (!getActivePartyContext().hasHumanPartner) {
      announceAiLobbyFlirt({ gameTitle: 'Velvet Legends' });
    }
    const unsubDraftAiComp = onAiCompanionChange(() => {
      if (document.getElementById('mlbb-hero-grid')) renderDraftHtml();
    });
        });
      });
      container.querySelectorAll('[data-moba-top-combo]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [h1, h2] = (btn.getAttribute('data-moba-top-combo') || '').split('+').map((s) => s.trim());
          if (h1 && MOBA_HERO_ROSTER.some((h) => h.id === h1)) {
            selectedId = h1;
            setSelectedKawaiiHeroId(h1);
          }
          if (h2 && MOBA_HERO_ROSTER.some((h) => h.id === h2)) {
            allyId = h2;
          }
          audio.playSpark();
          renderDraftHtml();
        });
      });

      document.getElementById('mlbb-pick-mode-p1')?.addEventListener('click', () => {
        draftPickTarget = 'p1';
        audio.playClick();
        updateDraftSelectionUi({ scrollPicked: false });
      });
      document.getElementById('mlbb-pick-mode-ally')?.addEventListener('click', () => {
        draftPickTarget = 'ally';
        audio.playClick();
        updateDraftSelectionUi({ scrollPicked: false });
      });
      document.getElementById('mlbb-ally-random-btn')?.addEventListener('click', () => {
        allyId = 'random';
        audio.playSpark();
        updateDraftSelectionUi({ scrollPicked: false });
      });

      container.querySelectorAll('[data-pick-moba-hero]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.getAttribute('data-pick-moba-hero');
          if (draftPickTarget === 'ally') {
            if (picked !== 'random' && picked === selectedId) {
              // Swap cleanly if clicking P1's hero while choosing Ally!
              selectedId = allyId === 'random' ? (MOBA_HERO_ROSTER.find((x) => x.id !== picked)?.id || 'tigreon') : allyId;
              if (selectedId !== 'random') setSelectedKawaiiHeroId(selectedId);
            }
            allyId = picked;
            audio.playClick();
            if (!draftParty.hasHumanPartner) {
              announceAiHeroPickFlirt({ heroName: getHero(allyId)?.name || '' });
            }
          } else {
            selectedId = picked;
            if (selectedId !== 'random') setSelectedKawaiiHeroId(selectedId);
            audio.playClick();
            if (!draftParty.hasHumanPartner) {
              announceAiHeroPickFlirt({ heroName: getHero(selectedId)?.name || '' });
            }
          }
          updateDraftSelectionUi({ scrollPicked: false });
        });
      });
      document.getElementById('mlbb-cycle-ally')?.addEventListener('click', () => {
        draftPickTarget = 'ally';
        const others = ['random', ...MOBA_HERO_ROSTER.filter((x) => x.id !== selectedId).map((x) => x.id)];
        const curIdx = others.indexOf(allyId);
        allyId = others[(curIdx + 1) % others.length];
        audio.playClick();
        updateDraftSelectionUi({ scrollPicked: false });
      });
      const resolveConcreteMobaHero = (id, avoidIds = []) => {
        if (id !== 'random') {
          const found = MOBA_HERO_ROSTER.find((h) => h.id === id);
          if (found) return found;
        }
        const pool = MOBA_HERO_ROSTER.filter((h) => !avoidIds.includes(h.id));
        const src = pool.length ? pool : MOBA_HERO_ROSTER;
        return src[Math.floor(Math.random() * src.length)] || MOBA_HERO_ROSTER[0];
      };
      const lockInAndStart = () => {
        lastPickedHeroId = selectedId;
        lastPickedAllyId = allyId;
        const p1Def = resolveConcreteMobaHero(selectedId, [lastRolledMobaP1]);
        const p2Def = resolveConcreteMobaHero(allyId, [p1Def.id, lastRolledMobaP2]);
        lastRolledMobaP1 = p1Def.id;
        lastRolledMobaP2 = p2Def.id;
        audio.playSuccess();
        startMobaBattle(p1Def, p2Def);
      };
      document.getElementById('mlbb-lock-in')?.addEventListener('click', lockInAndStart);
      document.getElementById('mlbb-quick-battle')?.addEventListener('click', lockInAndStart);
    };

    renderDraftHtml();
    if (!getActivePartyContext().hasHumanPartner) {
      announceAiLobbyFlirt({ gameTitle: 'Velvet Legends' });
    }
    const unsubDraftAiComp = onAiCompanionChange(() => {
      if (document.getElementById('mlbb-hero-grid')) renderDraftHtml();
    });

    const getGridColCount = () => {
      const gridEl = document.getElementById('mlbb-hero-grid');
      if (!gridEl) return 5;
      const cards = gridEl.querySelectorAll('[data-pick-moba-hero]');
      if (cards.length < 2) return 1;
      const firstTop = cards[0].getBoundingClientRect().top;
      let cols = 0;
      for (let i = 0; i < cards.length; i++) {
        if (Math.abs(cards[i].getBoundingClientRect().top - firstTop) < 8) cols += 1;
        else break;
      }
      return Math.max(1, cols);
    };

    gamepad.setMinigameHandler(
      (slot, btn) => {
        const visibleHeroes = getVisibleHeroes();
        const len = visibleHeroes.length;
        const idx = Math.max(0, visibleHeroes.findIndex((h) => h.id === selectedId));
        if (btn === 'RIGHT') {
          selectedId = visibleHeroes[(idx + 1) % len].id;
          setSelectedKawaiiHeroId(selectedId);
          audio.playArcadeFoley('move');
          updateDraftSelectionUi({ scrollPicked: true });
        } else if (btn === 'LEFT') {
          selectedId = visibleHeroes[(idx - 1 + len) % len].id;
          setSelectedKawaiiHeroId(selectedId);
          audio.playArcadeFoley('move');
          updateDraftSelectionUi({ scrollPicked: true });
        } else if (btn === 'DOWN') {
          const cols = getGridColCount();
          const nextIdx = idx + cols < len ? idx + cols : idx % cols;
          selectedId = visibleHeroes[Math.min(len - 1, nextIdx)].id;
          setSelectedKawaiiHeroId(selectedId);
          audio.playArcadeFoley('move');
          updateDraftSelectionUi({ scrollPicked: true });
        } else if (btn === 'UP') {
          const cols = getGridColCount();
          let nextIdx = idx - cols;
          if (nextIdx < 0) {
            const col = idx % cols;
            const lastRowStart = Math.floor((len - 1) / cols) * cols;
            nextIdx = Math.min(len - 1, lastRowStart + col);
          }
          selectedId = visibleHeroes[Math.max(0, nextIdx)].id;
          setSelectedKawaiiHeroId(selectedId);
          audio.playArcadeFoley('move');
          updateDraftSelectionUi({ scrollPicked: true });
        } else if (btn === 'Y') {
          document.getElementById('mlbb-cycle-ally')?.click();
        } else if (btn === 'LB' || btn === 'RB') {
          lastDraftTab = lastDraftTab === 'mlbb' ? 'all' : 'mlbb';
          audio.playClick();
          renderDraftHtml();
    if (!getActivePartyContext().hasHumanPartner) {
      announceAiLobbyFlirt({ gameTitle: 'Velvet Legends' });
    }
    const unsubDraftAiComp = onAiCompanionChange(() => {
      if (document.getElementById('mlbb-hero-grid')) renderDraftHtml();
    });
        } else if (btn === 'A' || btn === 'PAUSE') {
          document.getElementById('mlbb-lock-in')?.click();
        } else if (btn === 'B') {
          container.querySelector('[data-close-modal]')?.click();
        }
      },
      { dasMs: 180, arrMs: 90 }
    );
    activeMobaCleanup = () => {
      try { unsubDraftAiComp(); } catch {}
      gamepad.setMinigameHandler(null);
      releaseGameOrientation();
    };
  }

  // =========================================================================
  // PHASE 2: LIVE 2v2 BATTLE (BIG SCROLLING LAND OF DAWN ON PHONE / COMPACT ARENA ON PC & XBOX!)
  // =========================================================================
  function startMobaBattle(p1Def, p2Def) {
    cleanupVelvetLegendsMoba();
    applyGameOrientation('landscape');

    const liveParty = getActivePartyContext();
    const isBigMap = isPhoneBigMapMode();
    const mobaBrandTitle = isBigMap ? 'Mobile Velvet Legends' : 'Velvet Legends';
    const VIEW_W = 1080;
    const VIEW_H = 520;
    const W = isBigMap ? BIG_MAP_W : VIEW_W;
    const H = isBigMap ? BIG_MAP_H : VIEW_H;
    const MID_Y = H / 2;
    const LANE_TOP = isBigMap ? 56 : 24;
    const LANE_BOT = isBigMap ? H - 56 : H - 24;
    const BASE_SPAWN_X = isBigMap ? 255 : 96;
    const FOUNTAIN_DIST = isBigMap ? 275 : 126;
    const mobaProg = readMobaProgress();
    const enemyTier = getMobaEnemyTier(mobaProg.wins);

    const [e1Id, e2Id] = ensureMobaPreviewEnemies(p1Def.id, p2Def.id);
    const e1Def = MOBA_HERO_ROSTER.find((h) => h.id === e1Id) || MOBA_HERO_ROSTER[0];
    const e2Def = MOBA_HERO_ROSTER.find((h) => h.id === e2Id) || MOBA_HERO_ROSTER[1];

    const mobaHype = createAllyHypeSession({
      allyName: liveParty.aiCompanion?.name || charDef?.name || p2Name || p2Def.name,
      allyIcon: p2Def?.s1?.icon || '⚔️',
      allyCharId: liveParty.aiCompanion?.id || charDef?.id || null,
      enemyName: evil1?.name || e1Def?.name || 'Elena Vance',
      enemyIcon: evil1?.flag || e1Def?.s1?.icon || '⚔️',
      enemyCharId: evil1?.voiceCharId || evil1?.id || null,
      enemies: [evil1, evil2],
      isAiAlly: !liveParty.hasHumanPartner && !coop && !(gamepad?.getCount && gamepad.getCount() >= 2),
      gameId: 'velvet_legends_moba',
      rapidWindowMs: 8500
    });

    // 1 GRAND CENTRAL LANE ONLY (Heavy Fortified MOBA Turrets + Armored Inner Bastion + Armed Crystal Base!)
    const structures = isBigMap
      ? {
          blueNexus: { x: 160, y: MID_Y, hp: 6800, maxHp: 6800, team: 'blue', lane: 'mid', cd: 0, range: 225, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isNexus: true },
          blueMidInner: { x: 550, y: MID_Y, hp: 3600, maxHp: 3600, team: 'blue', lane: 'mid', cd: 0, range: 202, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isTurret: true, tier: 'inner' },
          blueMidOuter: { x: 1015, y: MID_Y, hp: 1680, maxHp: 1680, team: 'blue', lane: 'mid', cd: 0, range: 185, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isTurret: true, tier: 'outer' },
          redMidOuter: { x: W - 1015, y: MID_Y, hp: Math.round(enemyTier.turretHp * 1.0), maxHp: Math.round(enemyTier.turretHp * 1.0), team: 'red', lane: 'mid', cd: 0, range: 185, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isTurret: true, tier: 'outer' },
          redMidInner: { x: W - 550, y: MID_Y, hp: Math.round(enemyTier.turretHp * 2.15), maxHp: Math.round(enemyTier.turretHp * 2.15), team: 'red', lane: 'mid', cd: 0, range: 202, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isTurret: true, tier: 'inner' },
          redNexus: { x: W - 160, y: MID_Y, hp: Math.round(6600 * Math.min(1.16, Math.max(0.86, enemyTier.hpMult))), maxHp: Math.round(6600 * Math.min(1.16, Math.max(0.86, enemyTier.hpMult))), team: 'red', lane: 'mid', cd: 0, range: 225, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isNexus: true }
        }
      : {
          blueNexus: { x: 64, y: MID_Y, hp: 5400, maxHp: 5400, team: 'blue', lane: 'mid', cd: 0, range: 205, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isNexus: true },
          blueTurret: { x: 256, y: MID_Y, hp: 2150, maxHp: 2150, team: 'blue', lane: 'mid', cd: 0, range: 182, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isTurret: true, tier: 'inner' },
          redTurret: { x: W - 256, y: MID_Y, hp: Math.round(enemyTier.turretHp * 1.25), maxHp: Math.round(enemyTier.turretHp * 1.25), team: 'red', lane: 'mid', cd: 0, range: 182, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isTurret: true, tier: 'inner' },
          redNexus: { x: W - 64, y: MID_Y, hp: Math.round(5200 * Math.min(1.16, Math.max(0.86, enemyTier.hpMult))), maxHp: Math.round(5200 * Math.min(1.16, Math.max(0.86, enemyTier.hpMult))), team: 'red', lane: 'mid', cd: 0, range: 205, target: null, lockedTarget: null, aggroHero: null, heroHitStreak: 0, warnCd: 0, lastHitAt: -99, isStructure: true, isNexus: true }
        };

    const getEnemyStructs = (team) => Object.values(structures).filter((st) => st.team !== team && st.hp > 0);

    function isStructureAegisProtected(st) {
      if (!st || st.hp <= 0) return false;
      if (st.isNexus) {
        return Object.values(structures).some((other) => other.team === st.team && other.isTurret && other.hp > 0);
      }
      if (st.tier === 'inner') {
        return Object.values(structures).some((other) => other.team === st.team && other.isTurret && other.tier === 'outer' && other.hp > 0);
      }
      return false;
    }

    // Fortified MOBA Structure Damage:
    //  • Tiered Armor: Outer (60% AA / 16% Skill) -> Inner Bastion (42% AA / 11% Skill) -> Crystal Base (32% AA / 9% Skill)!
    //  • Higher Hero Level Siege Scaling: scales smoothly (+9.5% per level above Lv2) so high-level carries push turrets/base faster!
    //  • Dawn Lord Siege Aura: attacking alongside an allied Dawn Lord disables Backdoor Shield, weakens Aegis, and boosts structure damage +55%!
    //  • Authentic MLBB Backdoor Shield (-75% Outer / -84% Inner / -88% Base when NO attacking minions are inside range!)
    function damageStructure(st, rawDmg, attackerTeam = 'blue', { isSkill = false, isMinion = false, isLordTitan = false, attackerLvl = 1 } = {}) {
      if (!st || st.hp <= 0) return 0;
      const isNexus = Boolean(st.isNexus);
      const isInner = st.tier === 'inner';
      let mult = isNexus
        ? (isLordTitan ? 1.38 : isMinion ? 0.68 : isSkill ? 0.11 : 0.34)
        : isInner
        ? (isLordTitan ? 1.48 : isMinion ? 0.80 : isSkill ? 0.13 : 0.44)
        : (isLordTitan ? 1.62 : isMinion ? 1.0 : isSkill ? 0.18 : 0.62);

      // Higher-level hero siege scaling (Lv3 -> 1.095x ... Lv10 -> 1.76x ... Lv15 -> 2.235x!)
      if (!isMinion && !isLordTitan && attackerLvl > 2) {
        mult *= 1 + Math.min(1.4, (attackerLvl - 2) * 0.095);
      }

      // Dawn Lord Siege Aura: allied Lord near this Turret or Base breaks fortification & empowers all attackers!
      const lordSieging = !isLordTitan && minions.some(
        (m) => m.isLordTitan && m.team === attackerTeam && m.hp > 0 && Math.hypot(m.x - st.x, m.y - st.y) <= 440
      );
      if (lordSieging) {
        mult *= 1.55;
      }

      const aegisUp = isStructureAegisProtected(st);
      if (aegisUp) {
        mult *= lordSieging ? (isNexus ? 0.36 : 0.44) : (isNexus ? 0.1 : 0.15);
      }

      let backdoorShielded = false;
      if (!isMinion && !isLordTitan && !lordSieging) {
        const shieldRad = (st.range || 195) + 52;
        const hasSiegeMinions = minions.some(
          (m) => m.team === attackerTeam && m.hp > 0 && Math.hypot(m.x - st.x, m.y - st.y) <= shieldRad
        );
        if (!hasSiegeMinions) {
          mult *= isNexus ? 0.12 : isInner ? 0.16 : 0.25;
          backdoorShielded = true;
        }
      }
      const dealt = Math.max(1, Math.round(rawDmg * mult));
      st.hp = Math.max(0, st.hp - dealt);
      st.lastHitAt = matchClock;
      if (attackerTeam === 'blue') {
        if (lordSieging && Math.random() < 0.72) {
          addFloat(`👑 LORD SIEGE -${dealt}`, st.x, st.y - 40, '#facc15', 12);
        } else if (aegisUp && Math.random() < 0.55) {
          addFloat(isNexus ? `🛡️ -${dealt} (Turrets Up!)` : `🛡️ -${dealt} (Outer Up!)`, st.x, st.y - 40, '#38bdf8', 10.5);
        } else if (backdoorShielded && Math.random() < 0.5) {
          addFloat(`🛡️ -${dealt} (No Minions!)`, st.x, st.y - 38, '#93c5fd', 10.5);
        } else {
          addFloat(`${isNexus ? '💎' : '🏰'} -${dealt}`, st.x, st.y - 34, '#fde047', 11);
        }
      }
      return dealt;
    }

    // Sculpted Stone Jungle Walls (18 on Phone Big Map / 4 on Compact Map — Flicker/Dash/Leap hop right over!)
    const jungleWalls = isBigMap ? BIG_JUNGLE_WALLS : SMALL_JUNGLE_WALLS;

    function pointHitsWall(px, py, pad = 20) {
      for (let i = 0; i < jungleWalls.length; i++) {
        const w = jungleWalls[i];
        if (px >= w.x - pad && px <= w.x + w.w + pad && py >= w.y - pad && py <= w.y + w.h + pad) return w;
      }
      return null;
    }

    function resolveWallCollision(entity, radius = 18) {
      if (!jungleWalls.length) return false;
      let collided = false;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < jungleWalls.length; i++) {
          const w = jungleWalls[i];
          const closestX = Math.max(w.x, Math.min(entity.x, w.x + w.w));
          const closestY = Math.max(w.y, Math.min(entity.y, w.y + w.h));
          const dx = entity.x - closestX;
          const dy = entity.y - closestY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radius * radius) {
            collided = true;
            if (distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const overlap = radius - dist;
              entity.x += (dx / dist) * overlap;
              entity.y += (dy / dist) * overlap;
            } else {
              // Center landed inside wall (e.g. Flicker/Dash edge clip): pop cleanly to nearest open face!
              const leftD = entity.x - w.x;
              const rightD = (w.x + w.w) - entity.x;
              const topD = entity.y - w.y;
              const botD = (w.y + w.h) - entity.y;
              const minD = Math.min(leftD, rightD, topD, botD);
              if (minD === leftD) entity.x = w.x - radius;
              else if (minD === rightD) entity.x = w.x + w.w + radius;
              else if (minD === topD) entity.y = w.y - radius;
              else entity.y = w.y + w.h + radius;
            }
          }
        }
      }
      entity.x = Math.max(32, Math.min(W - 32, entity.x));
      entity.y = Math.max(LANE_TOP + 10, Math.min(LANE_BOT - 10, entity.y));
      return collided;
    }

    function steerAroundWalls(h, ix, iy) {
      if (!jungleWalls.length) return { ix, iy };
      const mag = Math.hypot(ix, iy);
      if (mag < 0.08) return { ix, iy };
      const baseAng = Math.atan2(iy, ix);
      const dx = Math.cos(baseAng);
      const dy = Math.sin(baseAng);
      if (!pointHitsWall(h.x + dx * 30, h.y + dy * 30, 21) && !pointHitsWall(h.x + dx * 60, h.y + dy * 60, 21)) {
        return { ix, iy };
      }
      const pref = h.wallSlideSign || (h.seed % 2 === 0 ? 1 : -1);
      const offsets = [0.62 * pref, -0.62 * pref, 1.15 * pref, -1.15 * pref, 1.65 * pref, -1.65 * pref];
      for (let i = 0; i < offsets.length; i++) {
        const a = baseAng + offsets[i];
        const cx = Math.cos(a);
        const cy = Math.sin(a);
        if (!pointHitsWall(h.x + cx * 32, h.y + cy * 32, 20) && !pointHitsWall(h.x + cx * 56, h.y + cy * 56, 20)) {
          h.wallSlideSign = offsets[i] >= 0 ? 1 : -1;
          return { ix: cx * mag, iy: cy * mag };
        }
      }
      // Fallback: slide strictly parallel to blocking wall face
      const blk = pointHitsWall(h.x + dx * 32, h.y + dy * 32, 24);
      if (blk) {
        if (blk.w >= blk.h) {
          const sx = h.x < blk.x + blk.w * 0.5 ? -1 : 1;
          return { ix: sx * mag, iy: 0 };
        }
        const sy = h.y < blk.y + blk.h * 0.5 ? -1 : 1;
        return { ix: 0, iy: sy * mag };
      }
      return { ix, iy };
    }

    // Strategic MLBB Stealth Bushes (18 across Giant North/South Jungle on Phone / 6 on Compact Map!)
    const bushes = isBigMap
      ? [
          // 4 Central-Lane Flanking Gank Bushes
          { x: 1160, y: MID_Y - 134, rx: 56, ry: 22 },
          { x: W - 1160, y: MID_Y - 134, rx: 56, ry: 22 },
          { x: 1160, y: MID_Y + 134, rx: 56, ry: 22 },
          { x: W - 1160, y: MID_Y + 134, rx: 56, ry: 22 },
          // 4 Inner Buff Sanctuary Ambush Bushes
          { x: 545, y: 565, rx: 42, ry: 24 },
          { x: W - 545, y: 565, rx: 42, ry: 24 },
          { x: 545, y: H - 565, rx: 42, ry: 24 },
          { x: W - 545, y: H - 565, rx: 42, ry: 24 },
          // 4 Mid-River Approach Bushes (between Mid & Boss Pits)
          { x: 1205, y: 585, rx: 46, ry: 22 },
          { x: W - 1205, y: 585, rx: 46, ry: 22 },
          { x: 1205, y: H - 585, rx: 46, ry: 22 },
          { x: W - 1205, y: H - 585, rx: 46, ry: 22 },
          // 4 Deep Jungle Trail & Boss-Flank Bushes
          { x: 1095, y: 255, rx: 52, ry: 22 },
          { x: W - 1095, y: 255, rx: 52, ry: 22 },
          { x: 1095, y: H - 255, rx: 52, ry: 22 },
          { x: W - 1095, y: H - 255, rx: 52, ry: 22 },
          // 2 Base-Exit Jungle Shortcut Bushes
          { x: 335, y: 515, rx: 40, ry: 22 },
          { x: W - 335, y: H - 515, rx: 40, ry: 22 }
        ]
      : [
          { x: 436, y: 150, rx: 38, ry: 15 },
          { x: W - 436, y: 150, rx: 38, ry: 15 },
          { x: 436, y: H - 150, rx: 38, ry: 15 },
          { x: W - 436, y: H - 150, rx: 38, ry: 15 },
          { x: 195, y: 92, rx: 32, ry: 15 },
          { x: W - 195, y: H - 92, rx: 32, ry: 15 }
        ];

    // 16 Rich Jungle Camps + North Turtle & South Dawn Lord (18 Total on Phone / 6 on Compact Map!)
    const jungleCreeps = isBigMap
      ? [
          // 4 Inner Buff Sanctuaries (Blue Mana Golems & Red Fury Lizards)
          { id: 'j_blue_1', kind: 'blue_buff', name: 'Blue Golem', x: 740, y: 565, homeX: 740, homeY: 565, hp: 250, maxHp: 250, radius: 23, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#7dd3fc', colB: '#1d4ed8', accent: '#bae6fd' },
          { id: 'j_red_1', kind: 'red_buff', name: 'Fury Lizard', x: 740, y: H - 565, homeX: 740, homeY: H - 565, hp: 265, maxHp: 265, radius: 23, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#fdba74', colB: '#c2410c', accent: '#fef08a' },
          { id: 'j_red_2', kind: 'red_buff', name: 'Fury Lizard', x: W - 740, y: 565, homeX: W - 740, homeY: 565, hp: 265, maxHp: 265, radius: 23, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#fdba74', colB: '#c2410c', accent: '#fef08a' },
          { id: 'j_blue_2', kind: 'blue_buff', name: 'Blue Golem', x: W - 740, y: H - 565, homeX: W - 740, homeY: H - 565, hp: 250, maxHp: 250, radius: 23, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#7dd3fc', colB: '#1d4ed8', accent: '#bae6fd' },
          // 4 Mid-River Crabs (EXP Litho & Gold Scuttle)
          { id: 'j_exp_crab_1', kind: 'exp_crab', name: 'EXP Litho Crab', x: 1125, y: 485, homeX: 1125, homeY: 485, hp: 175, maxHp: 175, radius: 18, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#6ee7b7', colB: '#0d9488', accent: '#a7f3d0' },
          { id: 'j_exp_crab_2', kind: 'exp_crab', name: 'EXP Litho Crab', x: W - 1125, y: 485, homeX: W - 1125, homeY: 485, hp: 175, maxHp: 175, radius: 18, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#6ee7b7', colB: '#0d9488', accent: '#a7f3d0' },
          { id: 'j_gold_crab_1', kind: 'gold_crab', name: 'Gold Scuttle Crab', x: 1125, y: H - 485, homeX: 1125, homeY: H - 485, hp: 175, maxHp: 175, radius: 18, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#fde047', colB: '#d97706', accent: '#fef08a' },
          { id: 'j_gold_crab_2', kind: 'gold_crab', name: 'Gold Scuttle Crab', x: W - 1125, y: H - 485, homeX: W - 1125, homeY: H - 485, hp: 175, maxHp: 175, radius: 18, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#fde047', colB: '#d97706', accent: '#fef08a' },
          // 4 Deep Back-Jungle Dens (Shadow Wolves & Emerald Raptors)
          { id: 'j_wolf_1', kind: 'wolf', name: 'Shadow Wolf', x: 430, y: 315, homeX: 430, homeY: 315, hp: 205, maxHp: 205, radius: 20, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#e9d5ff', colB: '#6b21a8', accent: '#d8b4fe' },
          { id: 'j_raptor_1', kind: 'raptor', name: 'Emerald Raptor', x: 430, y: H - 315, homeX: 430, homeY: H - 315, hp: 205, maxHp: 205, radius: 20, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#86efac', colB: '#15803d', accent: '#fde047' },
          { id: 'j_raptor_2', kind: 'raptor', name: 'Emerald Raptor', x: W - 430, y: 315, homeX: W - 430, homeY: 315, hp: 205, maxHp: 205, radius: 20, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#86efac', colB: '#15803d', accent: '#fde047' },
          { id: 'j_wolf_2', kind: 'wolf', name: 'Shadow Wolf', x: W - 430, y: H - 315, homeX: W - 430, homeY: H - 315, hp: 205, maxHp: 205, radius: 20, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#e9d5ff', colB: '#6b21a8', accent: '#d8b4fe' },
          // 4 Deep Outer Sanctuaries (Crystal Beetles & Molten Rockursas)
          { id: 'j_beetle_1', kind: 'beetle', name: 'Crystal Beetle', x: 920, y: 215, homeX: 920, homeY: 215, hp: 225, maxHp: 225, radius: 21, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#a5f3fc', colB: '#0e7490', accent: '#67e8f9' },
          { id: 'j_beetle_2', kind: 'beetle', name: 'Crystal Beetle', x: W - 920, y: 215, homeX: W - 920, homeY: 215, hp: 225, maxHp: 225, radius: 21, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#a5f3fc', colB: '#0e7490', accent: '#67e8f9' },
          { id: 'j_rockursa_1', kind: 'rockursa', name: 'Molten Rockursa', x: 920, y: H - 215, homeX: 920, homeY: H - 215, hp: 240, maxHp: 240, radius: 22, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#fed7aa', colB: '#9a3412', accent: '#fb923c' },
          { id: 'j_rockursa_2', kind: 'rockursa', name: 'Molten Rockursa', x: W - 920, y: H - 215, homeX: W - 920, homeY: H - 215, hp: 240, maxHp: 240, radius: 22, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#fed7aa', colB: '#9a3412', accent: '#fb923c' },
          // 2 Epic River Sanctuary Bosses
          { id: 'j_turtle', kind: 'turtle', name: 'River Turtle', x: W / 2, y: 325, homeX: W / 2, homeY: 325, hp: 460, maxHp: 460, radius: 31, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'river', colA: '#6ee7b7', colB: '#047857', accent: '#fde047' },
          { id: 'j_lord', kind: 'lord', name: 'Dawn Lord', x: W / 2, y: H - 325, homeX: W / 2, homeY: H - 325, hp: 640, maxHp: 640, radius: 35, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'river', colA: '#fef08a', colB: '#b45309', accent: '#fde047' }
        ]
      : [
          { id: 'sm_blue_1', kind: 'blue_buff', name: 'Blue Golem', x: 324, y: 78, homeX: 324, homeY: 78, hp: 205, maxHp: 205, radius: 17, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#7dd3fc', colB: '#1d4ed8', accent: '#bae6fd' },
          { id: 'sm_red_1', kind: 'red_buff', name: 'Fury Lizard', x: 324, y: H - 78, homeX: 324, homeY: H - 78, hp: 215, maxHp: 215, radius: 17, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'blue', colA: '#fdba74', colB: '#c2410c', accent: '#fef08a' },
          { id: 'sm_red_2', kind: 'red_buff', name: 'Fury Lizard', x: W - 324, y: 78, homeX: W - 324, homeY: 78, hp: 215, maxHp: 215, radius: 17, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#fdba74', colB: '#c2410c', accent: '#fef08a' },
          { id: 'sm_blue_2', kind: 'blue_buff', name: 'Blue Golem', x: W - 324, y: H - 78, homeX: W - 324, homeY: H - 78, hp: 205, maxHp: 205, radius: 17, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'red', colA: '#7dd3fc', colB: '#1d4ed8', accent: '#bae6fd' },
          { id: 'sm_turtle', kind: 'turtle', name: 'River Turtle', x: W / 2, y: 86, homeX: W / 2, homeY: 86, hp: 360, maxHp: 360, radius: 21, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'river', colA: '#6ee7b7', colB: '#047857', accent: '#fde047' },
          { id: 'sm_lord', kind: 'lord', name: 'Dawn Lord', x: W / 2, y: H - 86, homeX: W / 2, homeY: H - 86, hp: 480, maxHp: 480, radius: 23, respawnT: 0, cd: 0, aggro: null, team: 'neutral', isCreep: true, side: 'river', colA: '#fef08a', colB: '#b45309', accent: '#fde047' }
        ];

    // Pre-allocated ambient golden fireflies / sunlit Land-of-Dawn motes (60fps zero-GC!)
    const motes = Array.from({ length: isBigMap ? 42 : 18 }, (_, i) => ({
      x: ((i * 127) % W),
      y: 48 + ((i * 97) % (H - 96)),
      spd: 12 + (i % 4) * 5,
      ph: i * 1.1
    }));

    const teamKills = { blue: 0, red: 0 };

    const makeHero = (id, team, x, y, def, displayName, seed) => {
      const mHp = Math.round((def.maxHp || 600) * (team === 'red' ? enemyTier.hpMult : 1));
      return {
        id, team, x, y, def,
        name: displayName,
        isHero: true,
        colA: team === 'red' ? '#fda4af' : def.colA,
        colB: team === 'red' ? '#be123c' : def.colB,
        hp: mHp,
        maxHp: mHp,
        shield: 0,
        mp: 100,
        maxMp: 100,
        lvl: 1,
        xp: 0,
        kills: 0,
        deaths: 0,
        respawnT: 0,
        aaCd: 0, s1Cd: 0, s2Cd: 0, ultCd: 0,
        recallCd: 0, regenCd: 0, flickerCd: 0,
        speedBuffT: 0, slowT: 0, stunT: 0, castPulse: 0,
        airborneT: 0, airborneDur: 0, airH: 0,
        hitFlash: 0, slashT: 0, slashAng: 0,
        passiveStacks: 0, // Tigreon Fearless 4-Stack Immunity!
        s2Phase2T: 0, // Tigreon Sacred Hammer Phase-2 Knock-Up Recast Window!
        charge: null, // Tigreon Sacred Hammer live shove charge! { ang, t, speed, shoved: Set }
        implosionT: 0, // Tigreon Implosion 0.62s Golden Chain Pull channel!
        whirlT: 0, whirlTick: 0,
        beamT: 0, beamTick: 0, beamAng: 0, beamRange: 430, beamCol: '#38bdf8',
        swanT: 0, swanTick: 0,
        aimX: team === 'blue' ? 1 : -1,
        aimY: 0,
        moving: false,
        aiCd: team === 'red' ? enemyTier.thinkCd * 0.85 : 0.4,
        aiRole: id === 'e2' ? 'jungler' : 'mid',
        aiCampId: null,
        aiRoamCd: 3.5 + seed * 1.4,
        wallSlideSign: seed % 2 === 0 ? 1 : -1,
        wanderT: 0, wanderX: 0, wanderY: 0,
        seed
      };
    };

    const startOffX = isBigMap ? 305 : 152;
    const heroes = [
      makeHero('p1', 'blue', startOffX, MID_Y - 48, p1Def, p1Name, 1),
      makeHero('p2', 'blue', startOffX, MID_Y + 48, p2Def, partnerLabel, 2),
      makeHero('e1', 'red', W - startOffX, MID_Y - 48, e1Def, evil1.short, 3),
      makeHero('e2', 'red', W - startOffX, MID_Y + 48, e2Def, evil2.short, 4)
    ];

    // Fair-Fight Multi-Device Party Scaling (3v3, 4v4, 5v5, 6v6 — adds matching allies & opponents!)
    if (liveParty.extraOpponents > 0) {
      const usedHeroIds = new Set([p1Def.id, p2Def.id, e1Def.id, e2Def.id]);
      const pickNextHero = (fallbackIdx) => {
        const found = MOBA_HERO_ROSTER.find((h) => !usedHeroIds.has(h.id)) || MOBA_HERO_ROSTER[fallbackIdx % MOBA_HERO_ROSTER.length];
        usedHeroIds.add(found.id);
        return found;
      };
      for (let i = 2; i < liveParty.teamSize; i++) {
        const yOff = (i % 2 === 0 ? -92 : 92) * Math.min(2, Math.ceil((i - 1) / 2));
        const extraBlueDef = pickNextHero(i * 2);
        const extraRedDef = pickNextHero(i * 2 + 1);
        const extraBlue = makeHero(
          `p${i + 1}`,
          'blue',
          Math.max(BASE_SPAWN_X, startOffX - 24),
          Math.max(LANE_TOP + 36, Math.min(LANE_BOT - 36, MID_Y + yOff)),
          extraBlueDef,
          liveParty.allyNames?.[i - 2] || `Party Ally ${i + 1}`,
          5 + i * 2
        );
        extraBlue.aiRole = i % 2 === 0 ? 'jungler' : 'mid';
        const extraRed = makeHero(
          `e${i + 1}`,
          'red',
          Math.min(W - BASE_SPAWN_X, W - startOffX + 24),
          Math.max(LANE_TOP + 36, Math.min(LANE_BOT - 36, MID_Y + yOff)),
          extraRedDef,
          liveParty.extraEnemyNames?.[i - 2] || `Shadow Rival ${i + 1}`,
          6 + i * 2
        );
        extraRed.aiRole = i % 2 === 0 ? 'jungler' : 'mid';
        heroes.push(extraBlue, extraRed);
      }
    }

    // Smooth-follow Viewport Camera (fixed 0,0 on compact map; steady anti-seasickness pan on Phone Big Map!)
    // Suppress full-canvas DOM screen-shake on Phone MOBA so casting skills/attacks never causes motion sickness!
    const screenPunch = () => {
      if (isBigMap) return;
      rawScreenPunch();
    };
    let camX = isBigMap ? Math.max(0, Math.min(W - VIEW_W, heroes[0].x - VIEW_W * 0.35)) : 0;
    let camY = isBigMap ? Math.max(0, Math.min(H - VIEW_H, heroes[0].y - VIEW_H * 0.5)) : 0;

    // Top-Left Authentic Mobile Legends Minimap Geometry (Logical Canvas Coordinates!)
    const MM_W = isBigMap ? 212 : 154;
    const MM_H = isBigMap ? 132 : 76;
    const MM_X = 12;
    const MM_Y = 10;

    const mapPan = {
      active: false,
      panUnlocked: false,
      mode: null, // 'minimap' | 'screen' | 'edge'
      pointerId: null,
      lastTs: 0,
      startCx: 0,
      startCy: 0,
      startCamX: 0,
      startCamY: 0,
      targetX: camX,
      targetY: camY,
      edgeVx: 0,
      edgeVy: 0,
      mmDotX: MM_X + MM_W * 0.5,
      mmDotY: MM_Y + MM_H * 0.5
    };

    let minions = [];
    let spawns = []; // Zhaskor live Nightmaric Spawns
    let shots = [];
    let zones = []; // Persistent fields, beams, fissures, heal links, meteors
    let pendingWaves = []; // Tigreon 3-stage rolling Attack Wave fissures!
    let ghosts = []; // Dash / Flicker / Charge afterimage ghosts!
    let rings = [];
    let floatNums = []; // Crisp floating combat damage / heal / status numbers!
    let waveCd = 1.0;
    const healOrbs = isBigMap
      ? [
          { x: W / 2, y: MID_Y, ready: true, cd: 0 },
          { x: W / 2, y: 600, ready: true, cd: 0 },
          { x: W / 2, y: H - 600, ready: true, cd: 0 },
          { x: W / 2, y: 96, ready: true, cd: 0 },
          { x: W / 2, y: H - 96, ready: true, cd: 0 }
        ]
      : [{ x: W / 2, y: MID_Y, ready: true, cd: 0 }];
    let matchClock = 0;
    let firstBloodDone = false;
    let lastBlueKillTs = 0;
    let announcerBanner = {
      text: isBigMap ? '📱⚔️ MOBILE VELVET LEGENDS!' : '⚔️ WELCOME TO VELVET LEGENDS!',
      sub: isBigMap
        ? `1 Grand Lane · Huge North & South Jungle, 16 Camps, Turtle & Dawn Lord · ${enemyTier.badge}`
        : `1 Lane + Playable North & South Jungle · ${p1Def.name} & ${p2Def.name} vs ${enemyTier.badge}`,
      col: '#fef08a',
      life: 3.2
    };
    let animT = 0;
    let paused = false;
    let finished = false;
    let p2HumanTs = 0;
    let lastTs = performance.now();
    let raf = null;
    const keys = {};

    let touchMove = { lx: 0, ly: 0 };
    let holdingAtkMode = null; // null | 'hero' | 'minion' | 'tower'
    let liveAim = { slot: null, active: false, angle: 0, dist: 0, dx: 1, dy: 0, aimed: false, cancelled: false };

    function addFloat(text, x, y, col = '#fef08a', size = 13) {
      if (floatNums.length >= 28) floatNums.shift();
      floatNums.push({ text, x: x + (Math.random() - 0.5) * 18, y, vy: -42, col, size, life: 1.05 });
    }

    function addRing(x, y, maxR, col = '#fef08a', r = 10) {
      if (rings.length >= 28) rings.shift();
      rings.push({ x, y, r, maxR, col, life: 1 });
    }

    function addGhost(h) {
      if (ghosts.length >= 16) ghosts.shift();
      ghosts.push({ x: h.x, y: h.y, col: h.def.accent || h.colA, life: 0.34 });
    }

    function showBanner(text, sub = '', col = '#fef08a') {
      announcerBanner = { text, sub, col, life: 2.5 };
    }

    function gainHeroXp(h, amt) {
      if (!h || h.lvl >= 15) return;
      h.xp += amt;
      const need = 85 + h.lvl * 35;
      if (h.xp >= need) {
        h.xp -= need;
        h.lvl += 1;
        const hpBump = h.def.role === 'Tank' ? 75 : h.def.role === 'Fighter' ? 60 : 44;
        h.maxHp += hpBump;
        h.hp = Math.min(h.maxHp, h.hp + hpBump);
        addRing(h.x, h.y, 64, '#fde047', 12);
        addFloat(`⭐ LV.${h.lvl}!`, h.x, h.y - 34, '#fef08a', 14);
      }
    }

    function healHero(h, hpAmt, mpAmt = 0, shieldAmt = 0) {
      if (!h || h.hp <= 0) return;
      const before = h.hp;
      h.hp = Math.min(h.maxHp, h.hp + hpAmt);
      h.mp = Math.min(h.maxMp, h.mp + mpAmt);
      if (shieldAmt > 0) h.shield = Math.min(340, h.shield + shieldAmt);
      if (hpAmt >= 35 && h.hp > before + 2) {
        addFloat(`+${Math.round(h.hp - before)}`, h.x, h.y - 26, '#4ade80', 13);
      }
    }

    function spendHeroMana(h, cost) {
      if (!h || h.hp <= 0 || h.mp < cost) return false;
      h.mp = Math.max(0, h.mp - cost);
      return true;
    }

    function launchAirborne(foe, dur = 1.0) {
      if (!foe || foe.hp <= 0) return;
      foe.airborneT = Math.max(foe.airborneT, dur);
      foe.airborneDur = Math.max(foe.airborneDur, dur);
      foe.stunT = Math.max(foe.stunT, dur);
      addFloat('⬆️ AIRBORNE!', foe.x, foe.y - 38, '#fef08a', 12.5);
    }

    // Authentic MLBB Turret Hero-Aggro Alert: ONLY instalocks onto you when you attack an enemy hero
    // WHILE YOU ARE INSIDE THAT TURRET'S EXACT RANGE (<= tur.range)!
    function alertTurretsForHeroAttack(attackerHero, victim, { castFromX = null, castFromY = null } = {}) {
      if (!attackerHero || !attackerHero.isHero || attackerHero.hp <= 0) return;
      if (!victim || !victim.isHero || attackerHero.team === victim.team) return;
      Object.values(structures).forEach((tur) => {
        if ((!tur.isTurret && !tur.isNexus) || tur.hp <= 0 || tur.team !== victim.team) return;
        const curDist = Math.hypot(attackerHero.x - tur.x, attackerHero.y - tur.y);
        const srcDist = (castFromX !== null && castFromY !== null)
          ? Math.hypot(castFromX - tur.x, castFromY - tur.y)
          : curDist;
        // Must be inside exact turret range BOTH when attacking and right now — attacking from outside range NEVER instalocks!
        if (curDist <= tur.range && srcDist <= tur.range) {
          const alreadyLocked = tur.aggroHero === attackerHero || tur.lockedTarget === attackerHero;
          tur.aggroHero = attackerHero;
          if (tur.lockedTarget !== attackerHero) {
            tur.lockedTarget = attackerHero;
            tur.heroHitStreak = 0;
          }
          if (!alreadyLocked) {
            tur.cd = Math.min(tur.cd, 0.22);
            addRing(tur.x, tur.y - 16, 62, tur.team === 'red' ? '#fb7185' : '#38bdf8', 12);
            if (attackerHero.id === 'p1') {
              addFloat('🎯 TURRET AGGRO!!', attackerHero.x, attackerHero.y - 38, '#fb7185', 14.5);
              mobaHype.coach('coach_moba_turret_aggro', { cooldownMs: 18000 });
              if ((tur.warnCd || 0) <= 0) {
                tur.warnCd = 1.6;
                audio.playWarning();
              }
            } else if (victim.id === 'p1') {
              addFloat('🛡️ TURRET DEFENDING!', tur.x, tur.y - 54, '#38bdf8', 13);
            }
          }
        }
      });
    }

    // Individual Hero Damage (with Tigreon Fearless 4-stack basic/turret Immunity & authentic Turret Aggro!)
    function damageHero(victim, rawDmg, attackerTeam, attackerHero = null, { isBasicOrTurret = false, execute = false, isTurretShot = false, castFromX = null, castFromY = null, noTurretAggro = false } = {}) {
      if (!victim || victim.hp <= 0) return;

      // Drawing enemy turret aggro happens even if the enemy hero blocks/shields the hit —
      // ONLY when directly attacked by a hero while inside that turret's range (not by summons or out-of-range casts)!
      if (attackerHero && attackerHero.isHero && !noTurretAggro) {
        alertTurretsForHeroAttack(attackerHero, victim, { castFromX, castFromY });
      }

      // Tigreon Passive — FEARLESS: 4 stacks completely blocks the next basic attack or turret shot!
      if (victim.def.look === 'tigreal') {
        if (isBasicOrTurret && victim.passiveStacks >= 4) {
          victim.passiveStacks = 0;
          addRing(victim.x, victim.y, 46, '#fef08a', 12);
          addFloat('🛡️ IMMUNE!', victim.x, victim.y - 32, '#fef08a', 13.5);
          if (victim.team === 'blue') audio.playArcadeFoley('jewel_match', 3);
          return;
        }
        victim.passiveStacks = Math.min(4, victim.passiveStacks + 1);
      }

      // Turret blasts deal full un-nerfed damage on both sides; regular enemy hero hits scale with enemyTier.dmgMult
      let dmg = (!isTurretShot && attackerTeam === 'red')
        ? Math.max(1, Math.round(rawDmg * enemyTier.dmgMult))
        : Math.round(rawDmg);
      if (execute) {
        const missing = Math.max(0, victim.maxHp - victim.hp);
        dmg += Math.round(missing * 0.34);
      }

      victim.hitFlash = 0.14;
      let rem = dmg;
      if (victim.shield > 0) {
        const absorbed = Math.min(victim.shield, rem);
        victim.shield -= absorbed;
        rem -= absorbed;
      }
      victim.hp = Math.max(0, victim.hp - rem);
      const dmgLabel = isTurretShot ? `🗼 -${dmg}` : dmg >= 95 ? `💥 -${dmg}` : `-${dmg}`;
      addFloat(dmgLabel, victim.x, victim.y - 24, isTurretShot ? '#ff5c7c' : attackerTeam === 'blue' ? '#fef08a' : '#fda4af', (isTurretShot || dmg >= 95) ? 14.5 : 12);
      if (attackerTeam === 'blue' && victim.hp > 0 && dmg >= 130 && !isTurretShot) {
        mobaHype.onDamage({ amount: dmg, isFace: true, sourceName: attackerHero?.def?.name || p1Def.name, singleThreshold: 145, burstThreshold: 220, massiveThreshold: 310 });
      }

      if (victim.hp <= 0) {
        victim.shield = 0;
        victim.whirlT = 0; victim.beamT = 0; victim.swanT = 0; victim.charge = null; victim.implosionT = 0;
        victim.deaths += 1;
        // Exponential MLBB-style respawn timer: quick early (~5s), scaling up sharply late game (up to 60s)!
        victim.respawnT = Math.min(
          60,
          4.5 + Math.pow(Math.max(0, victim.lvl - 1), 1.65) * 0.92 + Math.max(0, matchClock - 110) * 0.045
        );
        teamKills[attackerTeam] += 1;

        // Award kill & XP to attacking team individually!
        if (attackerHero && attackerHero.isHero) attackerHero.kills += 1;
        heroes.filter((h) => h.team === attackerTeam && h.hp > 0).forEach((h) => gainHeroXp(h, 95));

        addRing(victim.x, victim.y, 92, attackerTeam === 'blue' ? '#fde047' : '#fb7185', 14);

        if (attackerTeam === 'blue') {
          const now = performance.now();
          if (!firstBloodDone) {
            firstBloodDone = true;
            showBanner('⚔️ FIRST BLOOD!!', `${attackerHero?.def?.name || p1Def.name} eliminated ${victim.def.name}!`, '#fde047');
          } else if (now - lastBlueKillTs < 7000) {
            showBanner('🔥 DOUBLE KILL!!', `${p1Def.name} & ${p2Def.name} wiped the lane!`, '#9cf5d2');
          } else {
            showBanner(`⚔️ ${victim.def.name.toUpperCase()} SLAIN!`, `${attackerHero?.def?.name || p1Def.name} scores a kill!`, '#fef08a');
          }
          lastBlueKillTs = now;
          const redAliveLeft = heroes.filter((h) => h.team === 'red' && h.hp > 0).length;
          mobaHype.onKill({
            count: 1,
            wipe: redAliveLeft === 0,
            victimName: victim.def.name,
            killerName: attackerHero?.def?.name || p1Def.name
          });
          audio.playSuccess();
          screenPunch();
        } else {
          if (victim.id === 'p1') {
            showBanner('💔 YOU WERE SLAIN!', `Respawning at Sanctuary in ${victim.respawnT.toFixed(1)}s — Ally still fighting!`, '#fda4af');
            audio.playWarning();
            const unusedTools = [];
            if ((victim.ultCd || 0) <= 0) unusedTools.push('Ultimate');
            if ((victim.regenCd || 0) <= 0) unusedTools.push('Regen');
            if ((victim.flickerCd || 0) <= 0) unusedTools.push('Flicker');
            if (unusedTools.length > 0) {
              mobaHype.coach('coach_moba_died_with_ult', { detail: unusedTools.slice(0, 2).join(' and '), cooldownMs: 20000 });
            } else {
              mobaHype.coach('coach_moba_low_hp_overextend', { cooldownMs: 22000 });
            }
          } else {
            addFloat(`💔 ${victim.def.name} KO!`, victim.x, victim.y - 34, '#fda4af', 13);
          }
        }
      }
    }

    function spawnDawnTitan(team) {
      // Remove oldest non-titan minion if at cap so the Luminous Dawn Titan always joins the Central Lane!
      const cap = isBigMap ? 36 : 24;
      if (minions.length >= cap) {
        const idx = minions.findIndex((m) => !m.isLordTitan);
        if (idx >= 0) minions.splice(idx, 1);
      }
      const startX = W / 2;
      const startY = MID_Y;
      const titanHp = isBigMap ? 780 : 520;
      minions.push({
        x: startX,
        y: startY,
        hp: titanHp,
        maxHp: titanHp,
        team,
        cd: 0.4,
        caster: false,
        lane: 'mid',
        wpIdx: 4,
        laneOffset: 0,
        isLordTitan: true
      });
      addRing(startX, startY, isBigMap ? 138 : 104, '#fde047', 18);
      addFloat('👑 LUMINOUS DAWN TITAN!', startX, startY - 46, '#fef08a', 15.5);
    }

    function damageJungleCreep(cr, rawDmg, attackerHero = null) {
      if (!cr || cr.hp <= 0) return;
      const dmg = Math.max(1, Math.round(rawDmg));
      cr.hp = Math.max(0, cr.hp - dmg);
      if (attackerHero && attackerHero.isHero && attackerHero.hp > 0) cr.aggro = attackerHero;
      if (attackerHero?.team === 'blue') addFloat(`-${dmg}`, cr.x, cr.y - cr.radius - 6, '#fde047', 11.5);
      if (cr.hp <= 0) {
        cr.respawnT =
          cr.kind === 'lord' ? 46
          : cr.kind === 'turtle' ? 34
          : (cr.kind === 'gold_crab' || cr.kind === 'exp_crab') ? 22
          : (cr.kind === 'wolf' || cr.kind === 'raptor') ? 24
          : (cr.kind === 'beetle' || cr.kind === 'rockursa') ? 25
          : 26;
        cr.aggro = null;
        addRing(cr.x, cr.y, cr.kind === 'lord' ? 148 : cr.kind === 'turtle' ? 118 : 84, cr.accent, 14);
        const killer = attackerHero && attackerHero.isHero ? attackerHero : null;
        if (cr.kind === 'lord') {
          const team = killer?.team || 'blue';
          heroes.filter((h) => h.team === team && h.hp > 0).forEach((h) => {
            healHero(h, 180, 70, 160);
            gainHeroXp(h, 185);
          });
          spawnDawnTitan(team);
          showBanner(
            team === 'blue' ? '👑 DAWN LORD SLAIN!!' : '⚠️ ENEMY SUMMONED DAWN TITAN!',
            team === 'blue' ? 'Giant Luminous Dawn Titan marches down the Central Lane to smash turrets!' : 'Defend Mid Lane — Enemy Dawn Titan is marching!',
            team === 'blue' ? '#fde047' : '#fda4af'
          );
          if (team === 'blue') { audio.playArcadeFoley('victory_fanfare'); screenPunch(); }
          else audio.playWarning();
        } else if (cr.kind === 'turtle') {
          const team = killer?.team || 'blue';
          heroes.filter((h) => h.team === team && h.hp > 0).forEach((h) => {
            healHero(h, 160, 55, 230);
            gainHeroXp(h, 155);
          });
          showBanner(
            team === 'blue' ? '🐢 RIVER TURTLE SLAIN!!' : '⚠️ ENEMY STOLE RIVER TURTLE!',
            team === 'blue' ? '+230 Team Shield & Huge XP Surge!' : 'Watch out — Evil Squad gained Turtle Shield!',
            team === 'blue' ? '#6ee7b7' : '#fda4af'
          );
          if (team === 'blue') { audio.playArcadeFoley('victory_fanfare'); screenPunch(); }
        } else if (cr.kind === 'gold_crab' && killer) {
          healHero(killer, 95, 50, 45);
          killer.speedBuffT = Math.max(killer.speedBuffT, 6.0);
          gainHeroXp(killer, 120);
          addFloat('🪙 GOLD CRAB +XP & SPD!', killer.x, killer.y - 34, '#fde047', 13.5);
          if (killer.team === 'blue') audio.playSuccess();
        } else if (cr.kind === 'exp_crab' && killer) {
          healHero(killer, 90, 45, 45);
          killer.speedBuffT = Math.max(killer.speedBuffT, 6.5);
          gainHeroXp(killer, 130);
          addFloat('⚔️ EXP CRAB +XP & SPD!', killer.x, killer.y - 34, '#6ee7b7', 13.5);
          if (killer.team === 'blue') audio.playSuccess();
        } else if (cr.kind === 'wolf' && killer) {
          healHero(killer, 115, 60, 40);
          killer.speedBuffT = Math.max(killer.speedBuffT, 7.5);
          gainHeroXp(killer, 105);
          addFloat('🐺 SHADOW WOLF +SPD & XP!', killer.x, killer.y - 34, '#d8b4fe', 13.5);
          if (killer.team === 'blue') audio.playSuccess();
        } else if (cr.kind === 'raptor' && killer) {
          healHero(killer, 95, 45, 65);
          killer.speedBuffT = Math.max(killer.speedBuffT, 6.5);
          killer.s1Cd = Math.max(0, killer.s1Cd * 0.55);
          killer.s2Cd = Math.max(0, killer.s2Cd * 0.55);
          gainHeroXp(killer, 105);
          addFloat('🦖 RAPTOR +CDR & XP!', killer.x, killer.y - 34, '#86efac', 13.5);
          if (killer.team === 'blue') audio.playSuccess();
        } else if (cr.kind === 'beetle' && killer) {
          healHero(killer, 135, 55, 115);
          killer.speedBuffT = Math.max(killer.speedBuffT, 6.5);
          gainHeroXp(killer, 125);
          addFloat('🪲 CRYSTAL BEETLE +SHIELD!', killer.x, killer.y - 34, '#67e8f9', 13.5);
          if (killer.team === 'blue') audio.playSuccess();
        } else if (cr.kind === 'rockursa' && killer) {
          healHero(killer, 130, 40, 150);
          killer.speedBuffT = Math.max(killer.speedBuffT, 6.5);
          gainHeroXp(killer, 130);
          addFloat('🐻 ROCKURSA +FURY SHIELD!', killer.x, killer.y - 34, '#fdba74', 13.5);
          if (killer.team === 'blue') audio.playSuccess();
        } else if (cr.kind === 'blue_buff' && killer) {
          healHero(killer, 160, 100, 55);
          killer.speedBuffT = Math.max(killer.speedBuffT, 7.0);
          killer.s1Cd = Math.max(0, killer.s1Cd * 0.4);
          killer.s2Cd = Math.max(0, killer.s2Cd * 0.4);
          gainHeroXp(killer, 90);
          addFloat('💙 BLUE MANA BUFF!', killer.x, killer.y - 34, '#7dd3fc', 14);
          if (killer.team === 'blue') audio.playSuccess();
        } else if (cr.kind === 'red_buff' && killer) {
          healHero(killer, 125, 35, 135);
          killer.speedBuffT = Math.max(killer.speedBuffT, 7.0);
          gainHeroXp(killer, 95);
          addFloat('🔥 RED FURY BUFF!', killer.x, killer.y - 34, '#fdba74', 14);
          if (killer.team === 'blue') audio.playSuccess();
        }
      }
    }

    // Authentic MLBB Priority Target Finder: 'hero' | 'minion' | 'tower' | 'any'
    function findTarget(src, maxRange = 360, priority = 'hero') {
      const foeHeroes = heroes.filter((h) => h.team !== src.team && h.hp > 0);
      const foeMinions = [
        ...spawns.filter((sp) => sp.team !== src.team && sp.hp > 0),
        ...minions.filter((m) => m.team !== src.team && m.hp > 0),
        ...(src.isHero ? jungleCreeps.filter((cr) => cr.hp > 0) : [])
      ];
      const foeStructs = getEnemyStructs(src.team);

      const pickClosest = (list, cap = maxRange) => {
        let best = null; let bestD = cap;
        for (const t of list) {
          const d = Math.hypot(t.x - src.x, t.y - src.y);
          if (d < bestD) { bestD = d; best = t; }
        }
        return best;
      };

      if (priority === 'tower') {
        return pickClosest(foeStructs, maxRange + 34) || pickClosest(foeMinions, maxRange) || pickClosest(foeHeroes, maxRange);
      }
      if (priority === 'minion') {
        return pickClosest(foeMinions, maxRange + 22) || pickClosest(foeStructs, maxRange + 20) || pickClosest(foeHeroes, maxRange);
      }
      // Default 'hero' priority (MLBB Hero-Lock feel: always prefers enemy Hero in range first!)
      return pickClosest(foeHeroes, maxRange) || pickClosest(foeMinions, maxRange) || pickClosest(foeStructs, maxRange + 24);
    }

    function resolveAimAngle(h, aimData, maxRange = 340) {
      if (aimData && aimData.aimed) return aimData.angle;
      const tgt = findTarget(h, maxRange, 'hero');
      const jitter = h.team === 'red' ? (Math.random() - 0.5) * 2 * enemyTier.aimJitter : 0;
      if (tgt) return Math.atan2(tgt.y - h.y, tgt.x - h.x) + jitter;
      return Math.atan2(h.aimY || 0, h.aimX || (h.team === 'blue' ? 1 : -1)) + jitter;
    }

    function resolveAimPoint(h, aimData, maxRange = 300) {
      if (aimData && aimData.aimed) {
        const d = Math.max(36, aimData.dist * maxRange);
        return {
          x: Math.max(36, Math.min(W - 36, h.x + Math.cos(aimData.angle) * d)),
          y: Math.max(LANE_TOP, Math.min(LANE_BOT, h.y + Math.sin(aimData.angle) * d))
        };
      }
      const tgt = findTarget(h, maxRange + 40, 'hero');
      if (tgt) {
        const spread = h.team === 'red' ? enemyTier.aimJitter * 155 : 0;
        return {
          x: Math.max(36, Math.min(W - 36, tgt.x + (Math.random() - 0.5) * spread)),
          y: Math.max(LANE_TOP, Math.min(LANE_BOT, tgt.y + (Math.random() - 0.5) * spread))
        };
      }
      const ang = Math.atan2(h.aimY || 0, h.aimX || (h.team === 'blue' ? 1 : -1));
      return {
        x: Math.max(36, Math.min(W - 36, h.x + Math.cos(ang) * maxRange * 0.65)),
        y: Math.max(LANE_TOP, Math.min(LANE_BOT, h.y + Math.sin(ang) * maxRange * 0.65))
      };
    }

    function distToSegment(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1; const dy = y2 - y1;
      const len2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }

    function applyLineHit(h, x1, y1, x2, y2, halfW, dmg, { slow = 0, stun = 0 } = {}) {
      heroes.forEach((foe) => {
        if (foe.team !== h.team && foe.hp > 0 && distToSegment(foe.x, foe.y, x1, y1, x2, y2) <= halfW + 18) {
          if (slow > 0) foe.slowT = Math.max(foe.slowT, slow);
          if (stun > 0) foe.stunT = Math.max(foe.stunT, stun);
          damageHero(foe, dmg, h.team, h);
        }
      });
      spawns.forEach((sp) => {
        if (sp.team !== h.team && sp.hp > 0 && distToSegment(sp.x, sp.y, x1, y1, x2, y2) <= halfW + 16) {
          sp.hp = Math.max(0, sp.hp - dmg * 0.9);
        }
      });
      minions.forEach((m) => {
        const mRad = m.isLordTitan ? 28 : 12;
        if (m.team !== h.team && m.hp > 0 && distToSegment(m.x, m.y, x1, y1, x2, y2) <= halfW + mRad) {
          m.hp = Math.max(0, m.hp - dmg * 0.95);
          if (m.hp <= 0) gainHeroXp(h, m.isLordTitan ? 150 : 24);
        }
      });
      jungleCreeps.forEach((cr) => {
        if (cr.hp > 0 && distToSegment(cr.x, cr.y, x1, y1, x2, y2) <= halfW + cr.radius) {
          damageJungleCreep(cr, dmg * 0.95, h);
        }
      });
      getEnemyStructs(h.team).forEach((st) => {
        if (st.hp > 0 && distToSegment(st.x, st.y, x1, y1, x2, y2) <= halfW + 24) {
          damageStructure(st, dmg, h.team, { isSkill: true, attackerLvl: h.lvl });
        }
      });
    }

    function applyAreaHit(h, cx, cy, radius, dmg, { slow = 0, stun = 0, airborne = 0, pull = false, pushAng = null, execute = false, castFromX = null, castFromY = null, noTurretAggro = false } = {}) {
      heroes.forEach((foe) => {
        if (foe.team !== h.team && foe.hp > 0 && Math.hypot(foe.x - cx, foe.y - cy) <= radius) {
          if (slow > 0) foe.slowT = Math.max(foe.slowT, slow);
          if (stun > 0) foe.stunT = Math.max(foe.stunT, stun);
          if (airborne > 0) launchAirborne(foe, airborne);
          if (pull) {
            foe.x += (cx - foe.x) * 0.72;
            foe.y += (cy - foe.y) * 0.72;
            resolveWallCollision(foe, 18);
          } else if (pushAng !== null) {
            foe.x = Math.max(36, Math.min(W - 36, foe.x + Math.cos(pushAng) * 56));
            foe.y = Math.max(LANE_TOP, Math.min(LANE_BOT, foe.y + Math.sin(pushAng) * 42));
            resolveWallCollision(foe, 18);
          }
          damageHero(foe, dmg, h.team, h, { execute, castFromX, castFromY, noTurretAggro });
        }
      });
      spawns.forEach((sp) => {
        if (sp.team !== h.team && sp.hp > 0 && Math.hypot(sp.x - cx, sp.y - cy) <= radius) {
          sp.hp = Math.max(0, sp.hp - dmg * 0.9);
        }
      });
      minions.forEach((m) => {
        const mRad = m.isLordTitan ? 24 : 0;
        if (m.team !== h.team && m.hp > 0 && Math.hypot(m.x - cx, m.y - cy) <= radius + mRad) {
          m.hp = Math.max(0, m.hp - dmg * 0.95);
          if (m.hp <= 0) gainHeroXp(h, m.isLordTitan ? 150 : 24);
        }
      });
      jungleCreeps.forEach((cr) => {
        if (cr.hp > 0 && Math.hypot(cr.x - cx, cr.y - cy) <= radius + cr.radius * 0.55) {
          damageJungleCreep(cr, dmg * 0.95, h);
        }
      });
      getEnemyStructs(h.team).forEach((st) => {
        if (st.hp > 0 && Math.hypot(st.x - cx, st.y - cy) <= radius + 18) {
          damageStructure(st, dmg, h.team, { isSkill: true, attackerLvl: h.lvl });
        }
      });
    }

    function castBasicAttack(h, priority = 'hero') {
      if (finished || paused || h.hp <= 0 || h.stunT > 0 || h.aaCd > 0 || h.implosionT > 0) return;
      const tgt = findTarget(h, h.def.range + (priority === 'tower' ? 26 : 0), priority);
      if (!tgt) return;

      h.aaCd = h.team === 'red' ? h.def.aaCd / Math.max(0.68, enemyTier.speedMult) : h.def.aaCd;
      h.castPulse = 0.72;
      const jitter = h.team === 'red' ? (Math.random() - 0.5) * enemyTier.aimJitter * 0.9 : 0;
      const ang = Math.atan2(tgt.y - h.y, tgt.x - h.x) + jitter;
      h.aimX = Math.cos(ang);
      h.aimY = Math.sin(ang);
      const dmg = h.def.aaDmg + h.lvl * 4;

      if (h.def.melee) {
        // Crisp immediate Melee Swing + Crescent Slash VFX!
        h.slashT = 0.22;
        h.slashAng = ang;
        if (tgt.isHero) {
          damageHero(tgt, dmg, h.team, h, { isBasicOrTurret: true });
        } else if (tgt.isCreep) {
          damageJungleCreep(tgt, dmg, h);
        } else if (tgt.isStructure) {
          damageStructure(tgt, dmg, h.team, { isSkill: false, attackerLvl: h.lvl });
        } else {
          tgt.hp = Math.max(0, tgt.hp - dmg);
          if (tgt.hp <= 0) gainHeroXp(h, tgt.isLordTitan ? 150 : 26);
        }
        addRing(tgt.x, tgt.y, 26, h.def.accent || '#fde047', 6);
        if (h.team === 'blue') audio.playArcadeFoley('squash_slam');
      } else if (shots.length < 95) {
        if (tgt.isHero) alertTurretsForHeroAttack(h, tgt, { castFromX: h.x, castFromY: h.y });
        shots.push({
          x: h.x, y: h.y, owner: h, isBasic: true, castFromX: h.x, castFromY: h.y,
          vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
          team: h.team, dmg,
          col: h.def.accent || h.colA, r: 7, pierce: false, slow: 0, stun: 0, life: 0.9
        });
        if (h.team === 'blue') audio.playArcadeFoley('pea_pop');
      }
    }

    function castHeroSkill(h, slot, aimData = null) {
      if (finished || paused || h.hp <= 0 || h.stunT > 0) return;
      const sk = slot === 's1' ? h.def.s1 : slot === 's2' ? h.def.s2 : h.def.ult;
      const cdKey = slot === 's1' ? 's1Cd' : slot === 's2' ? 's2Cd' : 'ultCd';
      if (!sk) return;

      // 🔨 TIGREON S2 PHASE-2 RECAST: UPPERCUT HAMMER KNOCK-UP (FREE 2ND CAST WITHIN 3.8s!)
      if (slot === 's2' && sk.kind === 'tigreal_shove' && h.s2Phase2T > 0) {
        h.s2Phase2T = 0;
        h.charge = null;
        h.castPulse = 1;
        h.slashT = 0.28;
        h.slashAng = Math.atan2(h.aimY || 0, h.aimX || 1);
        const cx = h.x + Math.cos(h.slashAng) * 48;
        const cy = h.y + Math.sin(h.slashAng) * 48;
        applyAreaHit(h, cx, cy, 118, 72 + h.lvl * 9, { airborne: 1.1 });
        addRing(cx, cy, 118, '#fde047', 16);
        zones.push({ kind: 'flash', x: cx, y: cy, r: 118, col: '#fbbf24', life: 0.5 });
        addFloat('🔨 SACRED KNOCK-UP!!', cx, cy - 34, '#fef08a', 14.5);
        if (h.team === 'blue') { audio.playArcadeFoley('boss_smash'); screenPunch(); }
        return;
      }

      if (h[cdKey] > 0) return;
      if (!spendHeroMana(h, sk.cost)) {
        if (h.id === 'p1') addFloat('⚡ Low Mana!', h.x, h.y - 26, '#93c5fd', 12);
        return;
      }

      // Tigreon gains +1 Fearless passive stack on every skill cast (just like real MLBB!)
      if (h.def.look === 'tigreal') h.passiveStacks = Math.min(4, h.passiveStacks + 1);

      h[cdKey] = sk.cd;
      h.castPulse = 1;
      const lvlBonus = h.lvl * 8;
      const ang = resolveAimAngle(h, aimData, sk.range);
      h.aimX = Math.cos(ang);
      h.aimY = Math.sin(ang);

      if (sk.kind === 'tigreal_wave') {
        // 🔨 AUTHENTIC TIGREAL ATTACK WAVE: 3 Sequential Expanding Earth Fissure Shockwaves!
        h.slashT = 0.26; h.slashAng = ang;
        for (let w = 0; w < 3; w++) {
          pendingWaves.push({
            delay: w * 0.17,
            owner: h,
            castFromX: h.x,
            castFromY: h.y,
            x: h.x + Math.cos(ang) * (76 + w * 78),
            y: h.y + Math.sin(ang) * (76 + w * 78),
            r: 58 + w * 18,
            dmg: (sk.dmg || 44) + lvlBonus * 0.75 + w * 10,
            slow: sk.slow || 2.2,
            ang
          });
        }
        addFloat('🔨 ATTACK WAVE!', h.x, h.y - 30, '#93c5fd', 13.5);
        if (h.team === 'blue') audio.playArcadeFoley('squash_slam');
      } else if (sk.kind === 'tigreal_shove') {
        // 🛡️ AUTHENTIC TIGREAL SACRED HAMMER PHASE 1: High-Speed Shield Charge Shoving ALL Enemies!
        healHero(h, 0, 0, sk.shield || 85);
        h.charge = { ang, t: 0.34, speed: 620, shoved: new Set(), dmg: (sk.dmg || 52) + lvlBonus };
        h.s2Phase2T = 3.8; // Opens golden 2nd-cast Knock-Up button!
        addGhost(h);
        addRing(h.x, h.y, 70, '#fbbf24', 12);
        addFloat('🛡️ SACRED CHARGE!', h.x, h.y - 30, '#fde047', 13.5);
        if (h.team === 'blue') audio.playArcadeFoley('dash_whoosh');
      } else if (sk.kind === 'tigreal_implosion') {
        // 🌟 AUTHENTIC TIGREAL IMPLOSION: 0.62s Golden Chain Pull Channel (Ult + Flicker Works!) -> Huge Stun Slam!
        healHero(h, 0, 0, sk.shield || 145);
        h.implosionT = 0.62;
        addRing(h.x, h.y, sk.radius || 195, '#fde047', 22);
        addFloat('🌟 IMPLOSION!!', h.x, h.y - 36, '#fef08a', 15);
        if (h.team === 'blue') audio.playArcadeFoley('lantern_reveal');
      } else if (sk.kind === 'line') {
        shots.push({
          x: h.x, y: h.y, owner: h, castFromX: h.x, castFromY: h.y, vx: Math.cos(ang) * 590, vy: Math.sin(ang) * 590,
          team: h.team, dmg: (sk.dmg || 64) + lvlBonus, col: sk.color, r: 12, pierce: true, slow: sk.slow || 0, stun: 0, life: 0.85
        });
        addFloat(`${sk.icon} ${sk.name}!`, h.x, h.y - 28, sk.color, 13);
        if (h.team === 'blue') audio.playArcadeFoley('hadouken');
      } else if (sk.kind === 'twin_wind') {
        [-0.24, 0.24].forEach((off) => {
          const a = ang + off;
          shots.push({
            x: h.x, y: h.y, owner: h, castFromX: h.x, castFromY: h.y, vx: Math.cos(a) * 565, vy: Math.sin(a) * 565,
            team: h.team, dmg: (sk.dmg || 52) + lvlBonus * 0.75, col: sk.color, r: 11, pierce: true, slow: 0, stun: 0, life: 0.72
          });
        });
        addFloat(`💨 ${sk.name}!`, h.x, h.y - 28, sk.color, 13);
        if (h.team === 'blue') audio.playArcadeFoley('dash_whoosh');
      } else if (sk.kind === 'tornado') {
        shots.push({
          x: h.x, y: h.y, owner: h, castFromX: h.x, castFromY: h.y, vx: Math.cos(ang) * 475, vy: Math.sin(ang) * 475,
          team: h.team, dmg: (sk.dmg || 68) + lvlBonus, col: sk.color, r: 16, pierce: true, slow: 1.5, stun: sk.stun || 1.15, airborne: 0.95, life: 0.86, isTornado: true
        });
        addFloat(`🌪️ ${sk.name}!`, h.x, h.y - 28, sk.color, 13);
        if (h.team === 'blue') audio.playArcadeFoley('tatsumaki');
      } else if (sk.kind === 'stun_orb') {
        const pt = resolveAimPoint(h, aimData, sk.range);
        applyAreaHit(h, pt.x, pt.y, sk.radius || 75, (sk.dmg || 64) + lvlBonus, { stun: sk.stun || 1.25 });
        addRing(pt.x, pt.y, sk.radius || 75, sk.color, 12);
        zones.push({ kind: 'flash', x: pt.x, y: pt.y, r: sk.radius || 75, col: sk.color, life: 0.55 });
        addFloat(`${sk.icon} STUNNED!`, pt.x, pt.y - 24, '#bae6fd', 13);
        if (h.team === 'blue') audio.playArcadeFoley('jewel_bomb');
      } else if (sk.kind === 'dot_zone') {
        const pt = resolveAimPoint(h, aimData, sk.range);
        zones.push({
          kind: 'dot', team: h.team, owner: h, castFromX: h.x, castFromY: h.y, x: pt.x, y: pt.y,
          r: sk.radius || 92, col: sk.color, dmg: (sk.dmg || 20) + h.lvl * 3,
          slow: sk.slow || 0, life: sk.dur || 3.0, tick: 0.1
        });
        addRing(pt.x, pt.y, sk.radius || 92, sk.color, 10);
        addFloat(`${sk.icon} ${sk.name}!`, pt.x, pt.y - 26, sk.color, 13);
        if (h.team === 'blue') audio.playArcadeFoley('lantern_reveal');
      } else if (sk.kind === 'whirlwind') {
        h.whirlT = sk.dur || 2.8; h.whirlTick = 0.05;
        addFloat('🌪️ CYCLONE SWEEP!!', h.x, h.y - 32, '#fca5a5', 14);
        if (h.team === 'blue') audio.playArcadeFoley('tatsumaki');
      } else if (sk.kind === 'channel_beam') {
        h.beamT = sk.dur || 2.4; h.beamTick = 0.05; h.beamAng = ang; h.beamRange = sk.range || 435; h.beamCol = sk.color;
        addFloat('🔥 MYSTIC GUSH!!', h.x, h.y - 34, '#bae6fd', 14.5);
        if (h.team === 'blue') { audio.playArcadeFoley('hyper_beam'); screenPunch(); }
      } else if (sk.kind === 'swan_song') {
        h.swanT = sk.dur || 3.2; h.swanTick = 0.05;
        healHero(h, 0, 0, sk.shield || 175);
        addRing(h.x, h.y, sk.radius || 185, '#93c5fd', 18);
        addFloat('💃 SWAN SONG!! ♪♫', h.x, h.y - 34, '#fef08a', 14.5);
        if (h.team === 'blue') { audio.playArcadeFoley('hyper_beam'); screenPunch(); }
      } else if (sk.kind === 'ally_heal_link' || sk.kind === 'ally_heal_speed') {
        // Heals YOU + YOUR INDIVIDUAL ALLY with a shimmering emerald Moonbeam tether!
        healHero(h, sk.heal || 130, 0, sk.shield || 0);
        if (sk.speedBuff) h.speedBuffT = Math.max(h.speedBuffT, sk.speedBuff);
        heroes.filter((a) => a.team === h.team && a.id !== h.id && a.hp > 0).forEach((ally) => {
          healHero(ally, sk.heal || 130, 0, sk.shield || 0);
          if (sk.speedBuff) ally.speedBuffT = Math.max(ally.speedBuffT, sk.speedBuff);
          zones.push({ kind: 'heal_link', from: h, to: ally, col: sk.color, life: 1.5 });
        });
        addRing(h.x, h.y, 118, sk.color, 14);
        if (h.team === 'blue') audio.playSuccess();
      } else if (sk.kind === 'sanctuary_heal') {
        heroes.filter((a) => a.team === h.team && a.hp > 0).forEach((ally) => healHero(ally, sk.heal || 240, 24, sk.shield || 110));
        zones.push({ kind: 'heal_dome', team: h.team, x: h.x, y: h.y, r: sk.radius || 190, col: '#34d399', life: sk.dur || 3.2, tick: 0.48 });
        addRing(h.x, h.y, sk.radius || 190, '#fde047', 16);
        addFloat('✨ BLESSING OF MOON!!', h.x, h.y - 36, '#fef08a', 14.5);
        if (h.team === 'blue') { audio.playArcadeFoley('victory_fanfare'); screenPunch(); }
      } else if (sk.kind === 'homing_smite') {
        const targets = [
          ...heroes.filter((f) => f.team !== h.team && f.hp > 0),
          ...minions.filter((m) => m.team !== h.team && m.hp > 0),
          ...jungleCreeps.filter((cr) => cr.hp > 0)
        ].filter((t) => Math.hypot(t.x - h.x, t.y - h.y) <= sk.range).slice(0, 3);
        targets.forEach((t) => {
          zones.push({ kind: 'bolt', x1: h.x, y1: h.y, x2: t.x, y2: t.y, col: '#fef08a', life: 0.42 });
          if (t.isHero) {
            t.slowT = Math.max(t.slowT, sk.slow || 2.0);
            damageHero(t, (sk.dmg || 58) + lvlBonus, h.team, h);
          } else if (t.isCreep) {
            damageJungleCreep(t, (sk.dmg || 58) + lvlBonus, h);
          } else {
            t.hp = Math.max(0, t.hp - ((sk.dmg || 58) + lvlBonus));
          }
        });
        addRing(h.x, h.y, 92, '#fef08a', 12);
        addFloat('✨ HOLY LIGHT!', h.x, h.y - 28, '#fef08a', 13);
        if (h.team === 'blue') audio.playSpark();
      } else if (sk.kind === 'stun_beam') {
        const bx2 = h.x + Math.cos(ang) * sk.range;
        const by2 = h.y + Math.sin(ang) * sk.range;
        zones.push({ kind: 'beam', x1: h.x, y1: h.y, x2: bx2, y2: by2, col: '#fde047', life: 0.72 });
        applyLineHit(h, h.x, h.y, bx2, by2, 44, (sk.dmg || 140) + lvlBonus * 1.35, { stun: sk.stun || 1.7 });
        addFloat('🌟 HOLY BAPTISM!!', h.x, h.y - 34, '#fef08a', 14.5);
        if (h.team === 'blue') { audio.playArcadeFoley('hyper_beam'); screenPunch(); }
      } else if (sk.kind === 'execute_cone') {
        h.slashT = 0.28; h.slashAng = ang;
        const cx = h.x + Math.cos(ang) * 96;
        const cy = h.y + Math.sin(ang) * 96;
        applyAreaHit(h, cx, cy, 122, (sk.dmg || 142) + lvlBonus * 1.5, { execute: true });
        addRing(cx, cy, 122, sk.color, 16);
        zones.push({ kind: 'flash', x: cx, y: cy, r: 122, col: sk.color, life: 0.55 });
        addFloat('💥 LETHAL COUNTER!!', cx, cy - 30, '#fde047', 15);
        if (h.team === 'blue') { audio.playArcadeFoley('boss_smash'); screenPunch(); }
      } else if (sk.kind === 'dash_dmg') {
        addGhost(h);
        const dDist = aimData?.aimed ? Math.max(65, aimData.dist * sk.range) : sk.range * 0.85;
        // Dashes hop cleanly OVER thin jungle walls, then resolve landing position!
        h.x = Math.max(38, Math.min(W - 38, h.x + Math.cos(ang) * dDist));
        h.y = Math.max(LANE_TOP, Math.min(LANE_BOT, h.y + Math.sin(ang) * dDist));
        resolveWallCollision(h, 18);
        h.slashT = 0.22; h.slashAng = ang;
        applyAreaHit(h, h.x, h.y, 95, (sk.dmg || 58) + lvlBonus, { slow: sk.slow || 0 });
        addRing(h.x, h.y, 90, sk.color, 12);
        addFloat(`${sk.icon} ${sk.name}!`, h.x, h.y - 28, sk.color, 13);
        if (h.team === 'blue') audio.playArcadeFoley('dash_whoosh');
      } else if (sk.kind === 'summon_spawn' || sk.kind === 'mega_spawn') {
        const pt = resolveAimPoint(h, aimData, sk.range);
        resolveWallCollision(pt, 18);
        const isMega = sk.kind === 'mega_spawn';
        if (isMega) healHero(h, 0, 0, sk.shield || 160);
        spawns = spawns.filter((s) => s.ownerId !== h.id);
        spawns.push({
          ownerId: h.id, owner: h, team: h.team, x: pt.x, y: pt.y,
          hp: isMega ? 480 : 195, maxHp: isMega ? 480 : 195, mega: isMega,
          life: isMega ? 10.5 : 14.5, cd: 0.25, dmg: (isMega ? 38 : 22) + h.lvl * 4, beamTo: null
        });
        addRing(pt.x, pt.y, isMega ? 124 : 74, '#c084fc', 14);
        addFloat(isMega ? '👑 MEGA SPAWN!!' : '👁️ SPAWN SUMMONED!', pt.x, pt.y - 28, '#e9d5ff', 14);
        if (h.team === 'blue') { audio.playArcadeFoley(isMega ? 'boss_gargantuar_roar' : 'egg_hatch'); if (isMega) screenPunch(); }
      } else if (sk.kind === 'mind_eater') {
        shots.push({
          x: h.x, y: h.y, owner: h, castFromX: h.x, castFromY: h.y, vx: Math.cos(ang) * 585, vy: Math.sin(ang) * 585,
          team: h.team, dmg: (sk.dmg || 66) + lvlBonus, col: '#e879f9', r: 12, pierce: true, slow: 0, stun: sk.stun || 0.9, life: 0.8
        });
        spawns.filter((s) => s.ownerId === h.id).forEach((sp) => {
          shots.push({
            x: sp.x, y: sp.y, owner: h, noTurretAggro: true, vx: Math.cos(ang) * 585, vy: Math.sin(ang) * 585,
            team: h.team, dmg: (sk.dmg || 56) + lvlBonus * 0.8, col: '#f0abfc', r: 11, pierce: true, slow: 0, stun: 0.7, life: 0.8
          });
        });
        addFloat('💜 MIND EATER!', h.x, h.y - 28, '#f0abfc', 13);
        if (h.team === 'blue') audio.playArcadeFoley('laser_fire');
      } else if (sk.kind === 'aoe') {
        const pt = resolveAimPoint(h, aimData, sk.range);
        applyAreaHit(h, pt.x, pt.y, sk.radius || 94, (sk.dmg || 58) + lvlBonus, { stun: sk.stun || 0 });
        addRing(pt.x, pt.y, sk.radius || 94, sk.color, 12);
        zones.push({ kind: 'flash', x: pt.x, y: pt.y, r: sk.radius || 94, col: sk.color, life: 0.55 });
        addFloat(`${sk.icon} ${sk.name}!`, pt.x, pt.y - 24, sk.color, 13);
        if (h.team === 'blue') audio.playArcadeFoley('cherry_boom');
      } else if (sk.kind === 'air_strike') {
        const pt = resolveAimPoint(h, aimData, sk.range);
        zones.push({
          kind: 'air_strike', team: h.team, owner: h, castFromX: h.x, castFromY: h.y, x: pt.x, y: pt.y,
          r: sk.radius || 148, col: '#fbbf24', dmg: (sk.dmg || 56) + lvlBonus, life: sk.dur || 3.2, tick: 0.12
        });
        addRing(pt.x, pt.y, sk.radius || 148, '#fb7185', 16);
        addFloat('☄️ FEATHERED AIR STRIKE!!', pt.x, pt.y - 34, '#fde047', 14.5);
        if (h.team === 'blue') { audio.playArcadeFoley('hyper_beam'); screenPunch(); }
      } else if (sk.kind === 'windstorm') {
        const pt = resolveAimPoint(h, aimData, sk.range);
        zones.push({
          kind: 'windstorm', team: h.team, owner: h, castFromX: h.x, castFromY: h.y, x: pt.x, y: pt.y,
          r: sk.radius || 145, col: '#2dd4bf', dmg: (sk.dmg || 165) + lvlBonus * 1.4, life: sk.dur || 1.25, detonated: false
        });
        addRing(pt.x, pt.y, sk.radius || 145, '#5eead4', 14);
        addFloat('🌀 WINDSTORM!!', pt.x, pt.y - 30, '#99f6e4', 14.5);
        if (h.team === 'blue') audio.playArcadeFoley('tatsumaki');
      } else if (sk.kind === 'shield_surge') {
        let stolen = 0;
        heroes.filter((f) => f.team !== h.team && f.hp > 0 && Math.hypot(f.x - h.x, f.y - h.y) <= 220).forEach((f) => {
          const take = Math.min(90, f.shield);
          f.shield -= take;
          stolen += take;
        });
        healHero(h, 0, 0, (sk.shield || 165) + stolen);
        h.speedBuffT = Math.max(h.speedBuffT, sk.speedBuff || 3.0);
        addRing(h.x, h.y, 94, '#c084fc', 12);
        addFloat('🛡️ FROSTMOON SHIELD!', h.x, h.y - 28, '#e9d5ff', 13.5);
        if (h.team === 'blue') audio.playSuccess();
      } else if (sk.kind === 'stardust_spin') {
        applyAreaHit(h, h.x, h.y, sk.radius || 125, (sk.dmg || 76) + lvlBonus, {});
        healHero(h, 0, 0, sk.shield || 55);
        h.s1Cd = Math.max(0, h.s1Cd - 1.5);
        addRing(h.x, h.y, sk.radius || 125, '#f472b6', 14);
        addFloat('💫 STARDUST DANCE!', h.x, h.y - 28, '#fbcfe8', 13.5);
        if (h.team === 'blue') audio.playArcadeFoley('jewel_match', 4);
      } else if (sk.kind === 'leap_aoe') {
        addGhost(h);
        const pt = resolveAimPoint(h, aimData, sk.range);
        // Leaps hop cleanly OVER jungle walls, then resolve landing!
        h.x = pt.x; h.y = pt.y;
        resolveWallCollision(h, 18);
        healHero(h, 0, 0, sk.shield || 110);
        applyAreaHit(h, h.x, h.y, sk.radius || 135, (sk.dmg || 152) + lvlBonus * 1.4, { stun: sk.stun || 1.35 });
        addRing(h.x, h.y, sk.radius || 135, '#fde047', 18);
        zones.push({ kind: 'flash', x: h.x, y: h.y, r: sk.radius || 135, col: '#c084fc', life: 0.7 });
        addFloat('🌠 FALLING STARMOON!!', h.x, h.y - 32, '#fef08a', 14.5);
        if (h.team === 'blue') { audio.playArcadeFoley('ko_boom'); screenPunch(); }
      }
    }

    function castBattleSpell(h, slot, aimData = null) {
      if (finished || paused || h.hp <= 0) return;
      if (slot === 'recall' && h.recallCd <= 0) {
        h.recallCd = 8;
        addRing(h.x, h.y, 70, '#38bdf8', 14);
        h.x = h.team === 'blue' ? BASE_SPAWN_X : W - BASE_SPAWN_X;
        h.y = MID_Y;
        healHero(h, Math.round(h.maxHp * 0.45), 100);
        addRing(h.x, h.y, 84, '#38bdf8', 10);
        addFloat('🏠 RECALL!', h.x, h.y - 28, '#9cf5d2', 13);
        if (h.team === 'blue') audio.playArcadeFoley('lantern_reveal');
      } else if (slot === 'regen' && h.regenCd <= 0) {
        h.regenCd = 11;
        healHero(h, Math.round(h.maxHp * 0.3), 50);
        addRing(h.x, h.y, 76, '#34d399', 10);
        if (h.team === 'blue') audio.playSuccess();
      } else if (slot === 'flicker' && h.flickerCd <= 0) {
        // Notice: Flicker WORKS during Tigreon Implosion channel (Ult+Flicker) AND hops right over jungle walls!
        h.flickerCd = 9;
        const ang = resolveAimAngle(h, aimData, 180);
        addGhost(h);
        addRing(h.x, h.y, 48, '#fde047', 8);
        h.x = Math.max(36, Math.min(W - 36, h.x + Math.cos(ang) * 165));
        h.y = Math.max(LANE_TOP, Math.min(LANE_BOT, h.y + Math.sin(ang) * 165));
        resolveWallCollision(h, 18);
        addRing(h.x, h.y, 68, '#fde047', 10);
        addFloat('⚡ FLICKER!', h.x, h.y - 26, '#fef08a', 13);
        if (h.team === 'blue') audio.playArcadeFoley('dash_whoosh');
      }
    }

    container.innerHTML = `
      <div class="modal-card mg-card mlbb-live-stage" style="width:100%;max-width:100%;box-sizing:border-box;border-color:rgba(253,224,71,0.65);background:#0c1718;">
        <div class="mlbb-top-bar">
          <div class="mlbb-minimap-spacer"></div>
          <div class="mlbb-scoreboard">
            <span class="mlbb-sb-blue" id="mlbb-bk">0</span>
            <div class="mlbb-sb-mid">
              <span id="mlbb-clock">00:00</span>
              <span class="mlbb-sb-sub" id="mlbb-team-stat">❤️ ${heroes[0].maxHp} · Lv.1</span>
              <span class="mlbb-sb-mmr" title="${esc(mmrMatchup?.matchupTag || 'Your Team MMR vs Opponent Team MMR')} · You ${esc(mmrMatchup?.teamWrLabel || '0 games (New)')} vs Opp ${esc(mmrMatchup?.enemyWrLabel || '')} · ${esc(p1Def.name)}+${esc(p2Def.name)} vs ${esc(e1Def.name)}+${esc(e2Def.name)}">💙 ${playerMmr}${mmrMatchup?.teamMatches > 0 ? ` (${mmrMatchup.teamWinRate}% · ${mmrMatchup.teamMatches}g)` : ' (0g)'} vs 😈 ${enemyMmr} (${enemyMmr - playerMmr >= 0 ? '+' : ''}${enemyMmr - playerMmr} · ${mmrMatchup?.enemyWinRate || 50}% · ${mmrMatchup?.enemyMatches || 12}g)${(mmrMatchup?.winStreak || 0) >= 2 ? ` 🔥${mmrMatchup.winStreak}W` : ''}</span>
            </div>
            <span class="mlbb-sb-red" id="mlbb-rk">0</span>
          </div>
          <div class="mlbb-top-actions">
            <button type="button" id="mlbb-hero-btn" class="btn btn-ghost btn-xs" title="Switch Hero">${p1Def.s1.icon} ${esc(p1Def.name)}</button>
            <button type="button" id="mlbb-finish-now" class="btn btn-ghost btn-xs" title="Wrap &amp; Collect Rewards">✓</button>
            <button type="button" class="btn btn-ghost btn-xs" data-close-modal title="Exit to Hub">✕</button>
          </div>
        </div>

        <canvas id="moba-canvas" class="mg-canvas mlbb-canvas" width="${VIEW_W}" height="${VIEW_H}"></canvas>
      </div>
    `;

    const stageEl = container.querySelector('.mlbb-live-stage');
    const canvas = document.getElementById('moba-canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    const bkEl = document.getElementById('mlbb-bk');
    const rkEl = document.getElementById('mlbb-rk');
    const clockEl = document.getElementById('mlbb-clock');
    const statEl = document.getElementById('mlbb-team-stat');

    function finish() {
      if (finished) return;
      finished = true;
      cleanupVelvetLegendsMoba();
      const won = structures.redNexus.hp <= 0 || structures.blueNexus.hp >= structures.redNexus.hp;
      const realMatch = structures.redNexus.hp <= 0 || structures.blueNexus.hp <= 0 || matchClock >= 15;
      const progRes = recordMobaMatchResult(won, realMatch);
      const pct = Math.min(100, Math.max(46, Math.round((won ? 78 : 46) + teamKills.blue * 5 + (1 - structures.redNexus.hp / Math.max(1, structures.redNexus.maxHp)) * 18)));
      if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 30);
      const rankNote = progRes.rankedUp ? ` ⬆️ Enemies ranked up to ${progRes.nextTier.badge}!` : ` (${progRes.nextTier.badge})`;
      onComplete?.({
        pct,
        grade: gradeFromScore(pct),
        won,
        mmrComboKey: `${p1Def.id}+${p2Def.id}`,
        mmrComboLabel: `${p1Def.s1?.icon || '⚔️'} ${p1Def.name} + ${p2Def.s1?.icon || '🤝'} ${p2Def.name}`,
        teamMmr: playerMmr,
        opponentMmr: enemyMmr,
        outcomeSummary: won
          ? `${p1Def.name} & ${p2Def.name} shattered the Evil Nexus (${teamKills.blue}–${teamKills.red} KOs)!${rankNote}`
          : `Evil Team (${e1Def.name} & ${e2Def.name}) pushed the Blue Nexus (${teamKills.blue}–${teamKills.red} KOs)!${rankNote}`,
        streak: teamKills.blue,
        coopBonus: true,
        practiceMode: getMinigameAssists().practiceMode
      });
    }

    const unbindQol = bindMgQolToolbar(container, {
      gameId: 'arcade_moba',
      gameTitle: `${mobaBrandTitle} (${p1Def.name})`,
      charId: charDef?.id || '',
      onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
      onRestart: () => renderHeroSelect(),
      onTeamBoost: () => {
        healHero(heroes[0], 240, 100, 100);
        heroes[0].ultCd = 0;
        castHeroSkill(heroes[0], 'ult');
      }
    });

    const mlbbHud = mountMlbbTouchHud(stageEl, {
      mode: 'moba',
      showTargetButtons: true,
      basic: { slot: 'basic', icon: '⚔️', label: 'ATK' },
      skills: [
        { slot: 's1', icon: p1Def.s1.icon, label: p1Def.s1.name.split(' ')[0], color: p1Def.s1.color, dragAim: true },
        { slot: 's2', icon: p1Def.s2.icon, label: p1Def.s2.name.split(' ')[0], color: p1Def.s2.color, dragAim: true },
        { slot: 'ult', icon: p1Def.ult.icon, label: 'ULT', color: p1Def.ult.color, dragAim: true }
      ],
      spells: [
        { slot: 'recall', icon: '🏠', label: 'Recall', dragAim: false },
        { slot: 'regen', icon: '💚', label: 'Regen', dragAim: false },
        { slot: 'flicker', icon: '⚡', label: 'Flicker', dragAim: true }
      ],
      onMoveVector: (lx, ly) => { touchMove.lx = lx; touchMove.ly = ly; },
      onBasicHold: (down, modeKey = 'hero') => {
        holdingAtkMode = down ? modeKey : null;
        if (down) castBasicAttack(heroes[0], modeKey);
      },
      onSkillAim: (st) => { liveAim = st; },
      onSkillCast: (cast) => castHeroSkill(heroes[0], cast.slot, cast),
      onSpellCast: (cast) => castBattleSpell(heroes[0], cast.slot, cast)
    });

    document.getElementById('mlbb-hero-btn')?.addEventListener('click', () => renderHeroSelect());
    document.getElementById('mlbb-finish-now')?.addEventListener('click', finish);

    // =========================================================================
    // 🗺️ AUTHENTIC MOBILE LEGENDS TOP-LEFT MINIMAP + FINGER DRAG + SCREEN-EDGE SCROLLING!
    // 3 Seamless Ways to Scroll the Big 2400×1120 Map (Multi-Touch Safe & Never Gets Stuck!):
    //   1) Touch / Drag directly inside the Top-Left Minimap -> instant live map scrubbing!
    //   2) Slide your finger across the open battlefield -> smooth MLBB directional camera pan!
    //   3) Hold / Move your finger to ANY edge of the screen -> smooth continuous edge scrolling!
    //   • Lift your finger -> glides smoothly right back onto your Hero!
    // =========================================================================
    function clientToCanvasPt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const loc = mapClientToLocalZone(rect, clientX, clientY);
      const boxW = Math.max(1, loc.width);
      const boxH = Math.max(1, loc.height);
      const ar = VIEW_W / VIEW_H;
      const boxAr = boxW / boxH;
      let drawW = boxW;
      let drawH = boxH;
      let offX = 0;
      let offY = 0;
      if (boxAr > ar) {
        drawW = boxH * ar;
        offX = (boxW - drawW) / 2;
      } else {
        drawH = boxW / ar;
        offY = (boxH - drawH) / 2;
      }
      return {
        x: ((loc.x - offX) / Math.max(1, drawW)) * VIEW_W,
        y: ((loc.y - offY) / Math.max(1, drawH)) * VIEW_H
      };
    }

    function computeScreenEdgeVelocity(clientX, clientY) {
      const sRect = stageEl.getBoundingClientRect();
      const loc = mapClientToLocalZone(sRect, clientX, clientY);
      const nx = loc.x / Math.max(1, loc.width);
      const ny = loc.y / Math.max(1, loc.height);
      const EDGE_X = 0.11;
      const EDGE_Y = 0.13;
      let ex = 0;
      let ey = 0;
      if (nx < EDGE_X) ex = -Math.min(1, (EDGE_X - nx) / EDGE_X + 0.25);
      else if (nx > 1 - EDGE_X) ex = Math.min(1, (nx - (1 - EDGE_X)) / EDGE_X + 0.25);
      if (ny < EDGE_Y) ey = -Math.min(1, (EDGE_Y - ny) / EDGE_Y + 0.25);
      else if (ny > 1 - EDGE_Y) ey = Math.min(1, (ny - (1 - EDGE_Y)) / EDGE_Y + 0.25);
      return { ex, ey };
    }

    function isInProtectedControlZone(clientX, clientY) {
      const hitRect = (sel, pad) => {
        const el = stageEl.querySelector(sel);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) return false;
        return (
          clientX >= r.left - pad &&
          clientX <= r.right + pad &&
          clientY >= r.top - pad &&
          clientY <= r.bottom + pad
        );
      };
      // Generous shield around entire Attack/Skills/Spells cluster, Joystick, Cancel Zone & Top Bar
      // (so tapping in gaps or slightly off-center around skills/attacks NEVER jerks the camera!)
      if (hitRect('.mlbb-right-cluster', 36)) return true;
      if (hitRect('.mlbb-stick-zone', 30)) return true;
      if (hitRect('.mlbb-cancel-zone', 26)) return true;
      if (hitRect('.mlbb-top-bar', 12)) return true;
      if (hitRect('.mlbb-scoreboard', 14)) return true;
      if (hitRect('.mlbb-top-actions', 14)) return true;
      // Entire lower combat half (ny > 0.48) is strictly reserved for Joystick + Spells + Skills + Attack!
      const sRect = stageEl.getBoundingClientRect();
      const loc = mapClientToLocalZone(sRect, clientX, clientY);
      const ny = loc.y / Math.max(1, loc.height);
      if (ny > 0.48) return true;
      return false;
    }

    function panCameraFromMinimap(cx, cy) {
      const u = Math.max(0, Math.min(1, (cx - MM_X) / MM_W));
      const v = Math.max(0, Math.min(1, (cy - MM_Y) / MM_H));
      const wx = u * W;
      const wy = v * H;
      mapPan.targetX = Math.max(0, Math.min(W - VIEW_W, wx - VIEW_W * 0.5));
      mapPan.targetY = Math.max(0, Math.min(H - VIEW_H, wy - VIEW_H * 0.5));
      mapPan.mmDotX = MM_X + u * MM_W;
      mapPan.mmDotY = MM_Y + v * MM_H;
    }

    function resetMapPan() {
      mapPan.active = false;
      mapPan.panUnlocked = false;
      mapPan.mode = null;
      mapPan.pointerId = null;
      mapPan.edgeVx = 0;
      mapPan.edgeVy = 0;
    }

    const onStagePointerDown = (e) => {
      if (!isBigMap || paused || finished) return;
      // Ignore interactive HUD controls (joystick, skill/attack buttons, top bar buttons, pause menu)
      if (e.target && e.target.closest('button, .mlbb-stick-zone, .mlbb-right-cluster, .mlbb-cancel-zone, .mlbb-top-actions, .mlbb-scoreboard, .xbox-start-trigger-pill, .xbox-start-menu-overlay')) {
        return;
      }
      // Recover automatically if a prior pointerup was ever dropped by mobile browser!
      if (mapPan.active && performance.now() - mapPan.lastTs > 900) {
        resetMapPan();
      }
      if (mapPan.active) return;

      const pt = clientToCanvasPt(e.clientX, e.clientY);
      const inMinimap =
        pt.x >= MM_X - 14 && pt.x <= MM_X + MM_W + 14 &&
        pt.y >= MM_Y - 10 && pt.y <= MM_Y + MM_H + 14;

      // Outside Top-Left Minimap: block ANY touch near Skills, Attacks, Spells, Joystick, or Bottom Combat Half!
      if (!inMinimap && isInProtectedControlZone(e.clientX, e.clientY)) {
        return;
      }

      e.preventDefault();
      mapPan.active = true;
      mapPan.pointerId = e.pointerId;
      mapPan.lastTs = performance.now();
      mapPan.edgeVx = 0;
      mapPan.edgeVy = 0;

      if (inMinimap) {
        mapPan.panUnlocked = true;
        mapPan.mode = 'minimap';
        panCameraFromMinimap(pt.x, pt.y);
      } else {
        // Require a deliberate 26px swipe in the upper open area before camera moves (zero accidental taps/edge jerks!)
        mapPan.panUnlocked = false;
        mapPan.mode = 'screen';
        mapPan.startCx = pt.x;
        mapPan.startCy = pt.y;
        mapPan.startCamX = camX;
        mapPan.startCamY = camY;
        mapPan.targetX = camX;
        mapPan.targetY = camY;
      }
      try { stageEl.setPointerCapture(e.pointerId); } catch {}
    };

    const onStagePointerMove = (e) => {
      if (!mapPan.active || e.pointerId !== mapPan.pointerId) return;
      mapPan.lastTs = performance.now();
      e.preventDefault();
      const pt = clientToCanvasPt(e.clientX, e.clientY);
      if (mapPan.mode === 'minimap') {
        panCameraFromMinimap(pt.x, pt.y);
      } else {
        // Deliberate drag deadzone (26px) so stray touches or small thumb twitches NEVER move the screen!
        if (!mapPan.panUnlocked) {
          if (Math.hypot(pt.x - mapPan.startCx, pt.y - mapPan.startCy) < 26) return;
          mapPan.panUnlocked = true;
          mapPan.startCx = pt.x;
          mapPan.startCy = pt.y;
          mapPan.startCamX = camX;
          mapPan.startCamY = camY;
          mapPan.targetX = camX;
          mapPan.targetY = camY;
        }
        // Once intentionally scouting, dragging to screen edges glides smoothly!
        const { ex, ey } = computeScreenEdgeVelocity(e.clientX, e.clientY);
        mapPan.edgeVx = ex;
        mapPan.edgeVy = ey;
        if (ex !== 0 || ey !== 0) {
          mapPan.mode = 'edge';
          // Anchor drag origin smoothly so moving back inward doesn't jump
          mapPan.startCx = pt.x;
          mapPan.startCy = pt.y;
          mapPan.startCamX = mapPan.targetX;
          mapPan.startCamY = mapPan.targetY;
        } else {
          mapPan.mode = 'screen';
          // Smooth, comfortable MLBB camera pan ratio (1.15x — zero dizzying whip!)
          const dx = (pt.x - mapPan.startCx) * 1.15;
          const dy = (pt.y - mapPan.startCy) * 1.15;
          mapPan.targetX = Math.max(0, Math.min(W - VIEW_W, mapPan.startCamX + dx));
          mapPan.targetY = Math.max(0, Math.min(H - VIEW_H, mapPan.startCamY + dy));
        }
      }
    };

    const onStagePointerUp = (e) => {
      if (!mapPan.active) return;
      if (e && e.pointerId !== undefined && e.pointerId !== mapPan.pointerId) return;
      const pid = mapPan.pointerId;
      resetMapPan();
      try { if (pid !== null) stageEl.releasePointerCapture(pid); } catch {}
    };

    stageEl.addEventListener('pointerdown', onStagePointerDown, { passive: false });
    stageEl.addEventListener('pointermove', onStagePointerMove, { passive: false });
    stageEl.addEventListener('pointerup', onStagePointerUp);
    stageEl.addEventListener('pointercancel', onStagePointerUp);
    stageEl.addEventListener('lostpointercapture', resetMapPan);
    window.addEventListener('pointerup', onStagePointerUp);
    window.addEventListener('pointercancel', onStagePointerUp);
    window.addEventListener('blur', resetMapPan);

    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      keys[k] = true; keys[e.key] = true;
      if (e.code === 'Space') { e.preventDefault(); castBasicAttack(heroes[0], 'hero'); }
      else if (k === 'm') castBasicAttack(heroes[0], 'minion');
      else if (k === 't') castBasicAttack(heroes[0], 'tower');
      else if (k === 'q' || k === '1') castHeroSkill(heroes[0], 's1');
      else if (k === 'e' || k === '2') castHeroSkill(heroes[0], 's2');
      else if (k === 'r' || k === '3') castHeroSkill(heroes[0], 'ult');
      else if (k === 'b') castBattleSpell(heroes[0], 'recall');
      else if (k === 'f') castBattleSpell(heroes[0], 'flicker');
      else if (e.key.startsWith('Arrow')) p2HumanTs = performance.now();
    };
    const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const unsubRemoteMoba = onRemoteP2Button((btn) => {
      p2HumanTs = performance.now();
      if (btn === 'A') castBasicAttack(heroes[1], 'hero');
      else if (btn === 'X') castHeroSkill(heroes[1], 's1');
      else if (btn === 'Y') castHeroSkill(heroes[1], 's2');
      else if (btn === 'B') castHeroSkill(heroes[1], 'ult');
      else if (btn === 'LT') castBasicAttack(heroes[1], 'minion');
      else if (btn === 'RT') castBasicAttack(heroes[1], 'tower');
    });

    const padAimState = [{ ang: 0, active: false }, { ang: 0, active: false }, { ang: Math.PI, active: false }, { ang: Math.PI, active: false }];
    const getPadAimData = (slotIdx, h) => {
      const st = padAimState[slotIdx];
      if (st && st.active) return { ang: st.ang, tx: h.x + Math.cos(st.ang) * 180, ty: h.y + Math.sin(st.ang) * 180 };
      return null;
    };

    gamepad.setMinigameHandler(
      (slot, btn) => {
        if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
        const h = heroes[slot] || heroes[0];
        if (slot === 1) p2HumanTs = performance.now();
        const aim = getPadAimData(slot, h);
        if (btn === 'A') castBasicAttack(h, 'hero');
        else if (btn === 'X') castHeroSkill(h, 's1', aim);
        else if (btn === 'Y') castHeroSkill(h, 's2', aim);
        else if (btn === 'B') castHeroSkill(h, 'ult', aim);
        else if (btn === 'LB') castBattleSpell(h, 'regen', aim);
        else if (btn === 'RB') castBattleSpell(h, 'flicker', aim);
        else if (btn === 'LT') castBasicAttack(h, 'minion');
        else if (btn === 'RT') castBasicAttack(h, 'tower');
        else if (btn === 'VIEW') castBattleSpell(h, 'recall', aim);
      },
      { dasMs: 9999, arrMs: 9999, consumeRb: true, suppressRightStickScroll: true }
    );

    let lastHudSig = '';
    const fallenTurrets = new Set();
    let nexusFallTriggered = false;

    function frame(ts) {
      if (finished) return;
      if (!canvas || !canvas.isConnected) { cleanupVelvetLegendsMoba(); return; }
      try {
      const dt = safeFrameDt(ts, lastTs, 0.04) * getAssistSpeedMult();
      lastTs = ts;
      animT += dt;
      if (announcerBanner.life > 0) announcerBanner.life = Math.max(0, announcerBanner.life - dt);

      if (!paused) {
        matchClock += dt;
        waveCd -= dt;
        if (waveCd <= 0) {
          waveCd = isBigMap ? 7.2 : 6.5;
          if (isBigMap) {
            const pushMidMinion = (team, caster, laneOffset) => {
              if (minions.length >= 36) return;
              const isBlue = team === 'blue';
              minions.push({
                x: isBlue ? 255 : W - 255,
                y: MID_Y + laneOffset,
                hp: caster ? 66 : 76,
                maxHp: caster ? 66 : 76,
                team,
                cd: 0,
                caster,
                lane: 'mid',
                wpIdx: 1,
                laneOffset
              });
            };
            // Single Grand Central Lane Wave: 2 Armored Melee + 2 Mage Casters per team!
            ['blue', 'red'].forEach((team) => {
              [-36, -12, 12, 36].forEach((off, idx) => pushMidMinion(team, idx >= 2, off));
            });
          } else if (minions.length < 24) {
            const mSpawnOff = 112;
            [-30, 0, 30].forEach((oy, idx) => {
              minions.push({ x: mSpawnOff, y: MID_Y + oy, hp: 68, maxHp: 68, team: 'blue', cd: 0, caster: idx === 1 });
              minions.push({ x: W - mSpawnOff, y: MID_Y + oy, hp: 68, maxHp: 68, team: 'red', cd: 0, caster: idx === 1 });
            });
          }
        }
        healOrbs.forEach((orb) => {
          if (!orb.ready) {
            orb.cd -= dt;
            if (orb.cd <= 0) orb.ready = true;
          }
        });

        // Neutral Jungle Camps, North River Turtle & South Dawn Lord Boss AI
        const creepLeash = isBigMap ? 250 : 145;
        jungleCreeps.forEach((cr) => {
          if (cr.hp <= 0) {
            cr.respawnT -= dt;
            if (cr.respawnT <= 0) {
              cr.hp = cr.maxHp;
              cr.x = cr.homeX;
              cr.y = cr.homeY;
              cr.aggro = null;
              addRing(cr.x, cr.y, cr.kind === 'lord' ? 115 : cr.kind === 'turtle' ? 85 : 55, cr.accent, 10);
              if (cr.kind === 'turtle') {
                showBanner('🐢 RIVER TURTLE SPAWNED!', 'Head to the North River Pit for a Team Shield!', '#6ee7b7');
              } else if (cr.kind === 'lord') {
                showBanner('👑 DAWN LORD AWAKENED!', 'South River Pit — Slay to summon the Luminous Dawn Titan!', '#fde047');
              }
            }
            return;
          }
          cr.cd = Math.max(0, cr.cd - dt);
          if (cr.aggro && (cr.aggro.hp <= 0 || Math.hypot(cr.aggro.x - cr.homeX, cr.aggro.y - cr.homeY) > creepLeash)) {
            cr.aggro = null;
          }
          if (cr.aggro) {
            const dx = cr.aggro.x - cr.x; const dy = cr.aggro.y - cr.y;
            const d = Math.hypot(dx, dy) || 1;
            const hitR = cr.radius + 32;
            if (d > hitR) {
              cr.x += (dx / d) * 110 * dt;
              cr.y += (dy / d) * 110 * dt;
              resolveWallCollision(cr, cr.radius * 0.82);
            } else if (cr.cd <= 0) {
              cr.cd = cr.kind === 'lord' ? 1.2 : cr.kind === 'turtle' ? 1.15 : 1.05;
              const cDmg =
                cr.kind === 'lord' ? 34
                : cr.kind === 'turtle' ? 28
                : (cr.kind === 'gold_crab' || cr.kind === 'exp_crab') ? 12
                : (cr.kind === 'wolf' || cr.kind === 'raptor') ? 15
                : (cr.kind === 'beetle' || cr.kind === 'rockursa') ? 17
                : 18;
              damageHero(cr.aggro, cDmg, 'neutral', null, { isBasicOrTurret: true });
              addRing(cr.aggro.x, cr.aggro.y, cr.kind === 'lord' ? 38 : 26, cr.accent, 6);
            }
          } else {
            const hx = cr.homeX - cr.x; const hy = cr.homeY - cr.y;
            const hd = Math.hypot(hx, hy);
            if (hd > 3) {
              cr.x += (hx / hd) * 135 * dt;
              cr.y += (hy / hd) * 135 * dt;
              resolveWallCollision(cr, cr.radius * 0.82);
              cr.hp = Math.min(cr.maxHp, cr.hp + dt * 36);
            }
          }
        });

        // Tigreon 3-Stage Rolling Earth Fissure Attack Waves!
        for (let i = pendingWaves.length - 1; i >= 0; i--) {
          const pw = pendingWaves[i];
          pw.delay -= dt;
          if (pw.delay <= 0) {
            applyAreaHit(pw.owner, pw.x, pw.y, pw.r, pw.dmg, { slow: pw.slow, castFromX: pw.castFromX ?? null, castFromY: pw.castFromY ?? null });
            addRing(pw.x, pw.y, pw.r, '#60a5fa', 12);
            zones.push({ kind: 'fissure', x: pw.x, y: pw.y, r: pw.r, ang: pw.ang, life: 0.9 });
            if (pw.owner.team === 'blue') audio.playArcadeFoley('pea_pop');
            pendingWaves.splice(i, 1);
          }
        }

        const pad0 = gamepad.getLivePad(0);
        const pad1 = gamepad.getLivePad(1);
        const pad2 = gamepad.getLivePad(2);
        const pad3 = gamepad.getLivePad(3);
        const allLivePads = [pad0, pad1, pad2, pad3];
        for (let si = 0; si < 4; si++) {
          const lp = allLivePads[si];
          if (lp && lp.connected && Math.hypot(lp.rx, lp.ry) > 0.22) {
            padAimState[si].ang = Math.atan2(lp.ry, lp.rx);
            padAimState[si].active = true;
          } else {
            padAimState[si].active = false;
          }
        }
        const seat2 = getSeat2LiveControl({ keys, p2HumanTs });
        if (seat2.isHuman || (pad1 && pad1.connected)) p2HumanTs = performance.now();

        if (holdingAtkMode) castBasicAttack(heroes[0], holdingAtkMode);
        else if (pad0.a) castBasicAttack(heroes[0], pad0.rt ? 'tower' : pad0.lt ? 'minion' : 'hero');
        if (pad1 && pad1.connected && pad1.a) castBasicAttack(heroes[1], pad1.rt ? 'tower' : pad1.lt ? 'minion' : 'hero');
        if (pad2 && pad2.connected && pad2.a && heroes[2]) castBasicAttack(heroes[2], 'hero');
        if (pad3 && pad3.connected && pad3.a && heroes[3]) castBasicAttack(heroes[3], 'hero');

        // Individual Hero Updates (Independent HP, Mana, Shield, Respawn, Airborne & Channels!)
        // Cooldowns ALWAYS keep ticking down even while waiting to respawn!
        heroes.forEach((h, idx) => {
          const prevUltCd = h.ultCd;
          h.aaCd = Math.max(0, h.aaCd - dt);
          h.s1Cd = Math.max(0, h.s1Cd - dt);
          h.s2Cd = Math.max(0, h.s2Cd - dt);
          h.ultCd = Math.max(0, h.ultCd - dt);
          h.s2Phase2T = Math.max(0, h.s2Phase2T - dt);
          h.recallCd = Math.max(0, h.recallCd - dt);
          h.regenCd = Math.max(0, h.regenCd - dt);
          h.flickerCd = Math.max(0, h.flickerCd - dt);
          h.speedBuffT = Math.max(0, h.speedBuffT - dt);
          h.slowT = Math.max(0, h.slowT - dt);
          h.stunT = Math.max(0, h.stunT - dt);
          h.castPulse = Math.max(0, h.castPulse - dt * 3.8);
          h.hitFlash = Math.max(0, h.hitFlash - dt);
          h.slashT = Math.max(0, h.slashT - dt);

          if (h.hp <= 0) {
            h.respawnT -= dt;
            if (h.respawnT <= 0) {
              h.hp = h.maxHp; h.mp = h.maxMp; h.shield = 0; h.respawnT = 0;
              h.x = h.team === 'blue' ? BASE_SPAWN_X : W - BASE_SPAWN_X;
              h.y = MID_Y + (idx % 2 === 0 ? -46 : 46);
              addRing(h.x, h.y, 70, '#38bdf8', 12);
            }
            return;
          }

          h.mp = Math.min(h.maxMp, h.mp + dt * 15);
          if (h.shield > 0) h.shield = Math.max(0, h.shield - dt * 14);
          if (idx === 0 && prevUltCd > 0 && h.ultCd <= 0 && matchClock > 8) {
            mobaHype.tactical('moba_ult_ready', { cooldownMs: 24000 });
          }
          if (idx === 0 && h.hp > 0 && h.hp <= h.maxHp * 0.28) {
            mobaHype.tactical('moba_low_hp', { cooldownMs: 18000 });
          }

          // Parabolic Airborne Physics!
          if (h.airborneT > 0) {
            h.airborneT = Math.max(0, h.airborneT - dt);
            const prog = 1 - h.airborneT / Math.max(0.1, h.airborneDur || 1);
            h.airH = Math.sin(Math.min(1, Math.max(0, prog)) * Math.PI) * 34;
          } else {
            h.airH = 0; h.airborneDur = 0;
          }

          // Tigreon Sacred Hammer Live Charge-Shove! Hops thin walls & pushes enemies cleanly!
          if (h.charge) {
            h.charge.t -= dt;
            const stepX = Math.cos(h.charge.ang) * h.charge.speed * dt;
            const stepY = Math.sin(h.charge.ang) * h.charge.speed * dt;
            h.x = Math.max(36, Math.min(W - 36, h.x + stepX));
            h.y = Math.max(LANE_TOP + 10, Math.min(LANE_BOT - 10, h.y + stepY));
            if (Math.random() < 0.45) addGhost(h);

            // Grab & shove EVERY enemy hero and minion in front of Tigreon's giant shield!
            heroes.forEach((foe) => {
              if (foe.team !== h.team && foe.hp > 0 && Math.hypot(foe.x - h.x, foe.y - h.y) < 58) {
                foe.x = Math.max(36, Math.min(W - 36, h.x + Math.cos(h.charge.ang) * 34));
                foe.y = Math.max(LANE_TOP + 10, Math.min(LANE_BOT - 10, h.y + Math.sin(h.charge.ang) * 34));
                resolveWallCollision(foe, 18);
                foe.stunT = Math.max(foe.stunT, 0.25);
                if (!h.charge.shoved.has(foe.id)) {
                  h.charge.shoved.add(foe.id);
                  damageHero(foe, h.charge.dmg, h.team, h);
                  addRing(foe.x, foe.y, 44, '#fbbf24', 8);
                }
              }
            });
            minions.forEach((m) => {
              if (m.team !== h.team && m.hp > 0 && Math.hypot(m.x - h.x, m.y - h.y) < 52) {
                m.x = Math.max(36, Math.min(W - 36, h.x + Math.cos(h.charge.ang) * 32));
                m.y = Math.max(LANE_TOP + 10, Math.min(LANE_BOT - 10, h.y + Math.sin(h.charge.ang) * 32));
                resolveWallCollision(m, m.isLordTitan ? 24 : 11);
                m.hp = Math.max(0, m.hp - 36 * dt * 4);
              }
            });
            if (h.charge.t <= 0) {
              h.charge = null;
              resolveWallCollision(h, 18);
            }
          }

          // Tigreon IMPLOSION 0.62s Golden Chain Pull -> Final Detonation Slam!
          if (h.implosionT > 0) {
            h.implosionT -= dt;
            const pullR = h.def.ult.radius || 195;
            heroes.forEach((foe) => {
              if (foe.team !== h.team && foe.hp > 0 && Math.hypot(foe.x - h.x, foe.y - h.y) <= pullR) {
                foe.x += (h.x - foe.x) * Math.min(1, dt * 6.5);
                foe.y += (h.y - foe.y) * Math.min(1, dt * 6.5);
                resolveWallCollision(foe, 18);
                foe.slowT = Math.max(foe.slowT, 0.4);
              }
            });
            if (h.implosionT <= 0) {
              h.implosionT = 0;
              applyAreaHit(h, h.x, h.y, pullR, (h.def.ult.dmg || 132) + h.lvl * 12, { stun: h.def.ult.stun || 1.85, pull: true });
              addRing(h.x, h.y, pullR, '#fde047', 22);
              zones.push({ kind: 'flash', x: h.x, y: h.y, r: pullR, col: '#fbbf24', life: 0.72 });
              addFloat('💥 IMPLOSION SLAM!!', h.x, h.y - 38, '#fef08a', 15.5);
              if (h.team === 'blue') { audio.playArcadeFoley('ko_boom'); screenPunch(); }
            }
          }

          // Balmog Cyclone, Gordian Mystic Gush, Odetta Swan Song!
          if (h.whirlT > 0) {
            h.whirlT = Math.max(0, h.whirlT - dt);
            h.whirlTick -= dt;
            if (h.whirlTick <= 0) {
              h.whirlTick = 0.28;
              applyAreaHit(h, h.x, h.y, 108, 26 + h.lvl * 3.5, {});
            }
          }
          if (h.beamT > 0) {
            h.beamT = Math.max(0, h.beamT - dt);
            h.beamTick -= dt;
            if (h.beamTick <= 0) {
              h.beamTick = 0.24;
              applyLineHit(h, h.x, h.y, h.x + Math.cos(h.beamAng) * h.beamRange, h.y + Math.sin(h.beamAng) * h.beamRange, 32, 32 + h.lvl * 3.5, { slow: 0.6 });
            }
          }
          if (h.swanT > 0) {
            h.swanT = Math.max(0, h.swanT - dt);
            h.swanTick -= dt;
            if (h.swanTick <= 0) {
              h.swanTick = 0.34;
              applyAreaHit(h, h.x, h.y, 185, 28 + h.lvl * 3.5, { slow: 0.7 });
            }
          }

          // Sanctuary Base Fountain Healing (individual!)
          const fountHalfH = isBigMap ? 160 : 92;
          if ((h.team === 'blue' && h.x < FOUNTAIN_DIST && Math.abs(h.y - MID_Y) < fountHalfH) || (h.team === 'red' && h.x > W - FOUNTAIN_DIST && Math.abs(h.y - MID_Y) < fountHalfH)) {
            healHero(h, dt * 115, dt * 36);
          }

          if (h.stunT > 0 || h.charge) { h.moving = false; return; }

          const getMidLaneGoal = (hero) => {
            const path = hero.team === 'blue' ? BIG_LANE_PATHS.mid : BIG_LANE_PATHS_RED.mid;
            let bestIdx = 0;
            let bestDist = Infinity;
            for (let pi = 0; pi < path.length; pi++) {
              const d = Math.hypot(path[pi][0] - hero.x, path[pi][1] - hero.y);
              if (d < bestDist) { bestDist = d; bestIdx = pi; }
            }
            const nextIdx = Math.min(path.length - 1, bestIdx + 1);
            return path[nextIdx];
          };
          const pickBestJungleCamp = (hero, preferredSide) => {
            let best = null;
            let bestScore = Infinity;
            for (let ci = 0; ci < jungleCreeps.length; ci++) {
              const cr = jungleCreeps[ci];
              if (cr.hp <= 0) continue;
              if ((cr.kind === 'turtle' || cr.kind === 'lord') && hero.lvl < 2) continue;
              if (preferredSide && cr.side !== preferredSide && cr.side !== 'river') continue;
              const d = Math.hypot(cr.x - hero.x, cr.y - hero.y);
              const prioBonus = (cr.kind === 'blue_buff' || cr.kind === 'red_buff') ? -180 : (cr.kind === 'turtle' || cr.kind === 'lord') ? -110 : 0;
              if (d + prioBonus < bestScore) { bestScore = d + prioBonus; best = cr; }
            }
            return best;
          };

          let ix = 0; let iy = 0;
          let isAiControlled = false;
          if (idx === 0) {
            const kbX = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0);
            const kbY = (keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0);
            ix = Math.abs(touchMove.lx) > 0.04 ? touchMove.lx : pad0.lx || kbX;
            iy = Math.abs(touchMove.ly) > 0.04 ? touchMove.ly : pad0.ly || kbY;
            if (h.beamT > 0 && Math.hypot(ix, iy) > 0.2) {
              const targetAng = Math.atan2(iy, ix);
              let diff = targetAng - h.beamAng;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              h.beamAng += diff * Math.min(1, dt * 3.5);
            }
            // MLBB Attack-Move Assist: if holding Attack/Minion/Tower button with no joystick input, step into range!
            if (holdingAtkMode && Math.hypot(ix, iy) < 0.12 && h.implosionT <= 0) {
              const wantTgt = findTarget(h, 340, holdingAtkMode);
              if (wantTgt) {
                const d = Math.hypot(wantTgt.x - h.x, wantTgt.y - h.y) || 1;
                if (d > h.def.range * 0.92) {
                  ix = ((wantTgt.x - h.x) / d) * 0.85;
                  iy = ((wantTgt.y - h.y) / d) * 0.85;
                }
              }
            }
          } else if (idx === 1 && (seat2.isHuman || (pad1 && pad1.connected))) {
            ix = (pad1 && pad1.connected && Math.abs(pad1.lx) > 0.08) ? pad1.lx : seat2.lx;
            iy = (pad1 && pad1.connected && Math.abs(pad1.ly) > 0.08) ? pad1.ly : seat2.ly;
            if (h.beamT > 0 && Math.hypot(ix, iy) > 0.2) {
              const targetAng = Math.atan2(iy, ix);
              let diff = targetAng - h.beamAng;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              h.beamAng += diff * Math.min(1, dt * 3.5);
            }
          } else if (idx === 2 && pad2 && pad2.connected) {
            ix = pad2.lx; iy = pad2.ly;
          } else if (idx === 3 && pad3 && pad3.connected) {
            ix = pad3.lx; iy = pad3.ly;
          } else if (h.team === 'blue') {
            isAiControlled = true;
            // Supportive Blue AI Partner! (Steps out of enemy turret aggro first, backs up P1 in Jungle, or pushes Mid!)
            const p1 = heroes[0];
            const p1InJungle = p1.hp > 0 && Math.abs(p1.y - MID_Y) > (isBigMap ? 145 : 105);
            const aggroTur = Object.values(structures).find((st) => {
              if ((!st.isTurret && !st.isNexus) || st.hp <= 0 || st.team === h.team) return false;
              const d = Math.hypot(h.x - st.x, h.y - st.y);
              if (d > st.range + 22) return false;
              if (st.lockedTarget === h || st.aggroHero === h) return true;
              const hasMinions = minions.some((m) => m.team === h.team && m.hp > 0 && Math.hypot(m.x - st.x, m.y - st.y) <= st.range);
              return !hasMinions;
            });
            if (aggroTur) {
              const ax = h.x - aggroTur.x || -1; const ay = h.y - aggroTur.y;
              const ad = Math.hypot(ax, ay) || 1;
              ix = (ax / ad) * 0.98; iy = (ay / ad) * 0.98;
            } else if (h.hp < h.maxHp * 0.26) {
              const bx = BASE_SPAWN_X - h.x; const by = MID_Y - h.y;
              const bd = Math.hypot(bx, by) || 1;
              ix = (bx / bd) * 0.92; iy = (by / bd) * 0.92;
              if (h.s1Cd <= 0 && h.def.s1.kind === 'ally_heal_link') castHeroSkill(h, 's1');
            } else if (h.def.role === 'Support' && p1.hp > 0 && p1.hp < p1.maxHp * 0.65 && h.s1Cd <= 0 && h.def.s1.kind === 'ally_heal_link') {
              castHeroSkill(h, 's1');
            } else if (p1.hp > 0 && Math.hypot(p1.x - h.x, p1.y - h.y) > (isBigMap ? 340 : 240) && (p1InJungle || p1.hp < p1.maxHp * 0.72)) {
              // Follow & back up P1 across the huge North/South Jungle, Turtle & Dawn Lord!
              const px = p1.x - h.x; const py = p1.y - h.y;
              const pd = Math.hypot(px, py) || 1;
              ix = (px / pd) * 0.92; iy = (py / pd) * 0.92;
            } else {
              const tgt = findTarget(h, isBigMap ? 540 : 420, 'hero');
              if (tgt) {
                const dx = tgt.x - h.x; const dy = tgt.y - h.y;
                const d = Math.hypot(dx, dy) || 1;
                const idealD = h.def.range * 0.72;
                if (d > idealD) { ix = (dx / d) * 0.84; iy = (dy / d) * 0.84; }
                else if (d < idealD * 0.42 && !h.def.melee) { ix = -(dx / d) * 0.5; }
                h.aimX = dx / d; h.aimY = dy / d;
                h.aiCd -= dt;
                if (h.aiCd <= 0) {
                  h.aiCd = Math.max(0.36, aiProf.thinkInterval * 0.8);
                  castBasicAttack(h, 'hero');
                  if (h.s2Phase2T > 0 && d < 120) castHeroSkill(h, 's2');
                  if (Math.random() < 0.36 * aiProf.skill) castHeroSkill(h, 's1');
                  if (Math.random() < 0.22 * aiProf.skill) castHeroSkill(h, 's2');
                  if (Math.random() < 0.14 * aiProf.skill) castHeroSkill(h, 'ult');
                }
              } else if (isBigMap) {
                const [gx, gy] = getMidLaneGoal(h);
                const dx = gx - h.x; const dy = gy - h.y;
                const d = Math.hypot(dx, dy) || 1;
                ix = (dx / d) * 0.82; iy = (dy / d) * 0.82;
              } else {
                ix = 0.72;
                iy = Math.max(-0.5, Math.min(0.5, (MID_Y - h.y) / 120));
              }
            }
          } else {
            isAiControlled = true;
            // Progressive 1-Lane + Jungler Red Enemy AI (E1 anchors Central Lane; E2 farms Jungle & ganks!)
            h.aiRoamCd = (h.aiRoamCd || 0) - dt;
            if (h.aiRoamCd <= 0) {
              h.aiRoamCd = 5.0 + Math.random() * 3.5;
              const activeTitan = minions.find((m) => m.isLordTitan && m.team === 'blue' && m.hp > 0);
              const hurtRedTurret = Object.values(structures).find((st) => st.team === 'red' && st.isTurret && st.hp > 0 && st.hp < st.maxHp * 0.65);
              if (activeTitan || hurtRedTurret || h.id === 'e1' || enemyTier.level <= 1) {
                h.aiCampId = null;
              } else if (Math.random() < (isBigMap ? 0.68 : 0.48)) {
                const camp = pickBestJungleCamp(h, 'red');
                h.aiCampId = camp ? camp.id : null;
              } else {
                h.aiCampId = null; // Rotate back to Central Lane to gank!
              }
            }
            const nearOrb = healOrbs.find((o) => o.ready && Math.hypot(o.x - h.x, o.y - h.y) < 280);
            const activeBossContest = enemyTier.level >= 2
              ? jungleCreeps.find((cr) => (cr.kind === 'turtle' || cr.kind === 'lord') && cr.hp > 0 && cr.aggro && cr.aggro.team === 'blue' && Math.hypot(cr.x - h.x, cr.y - h.y) < (isBigMap ? 780 : 480))
              : null;
            const assignedCamp = h.aiCampId
              ? jungleCreeps.find((cr) => cr.id === h.aiCampId && cr.hp > 0)
              : null;
            if (h.aiCampId && !assignedCamp) h.aiCampId = null;
            const dangerZone = enemyTier.dodgeZones
              ? zones.find((z) => z.team === 'blue' && (z.kind === 'dot' || z.kind === 'air_strike' || z.kind === 'windstorm') && Math.hypot(h.x - z.x, h.y - z.y) < z.r + 22)
              : null;
            const redAggroTur = Object.values(structures).find((st) => {
              if ((!st.isTurret && !st.isNexus) || st.hp <= 0 || st.team === h.team) return false;
              const d = Math.hypot(h.x - st.x, h.y - st.y);
              if (d > st.range + 22) return false;
              if (st.lockedTarget === h || st.aggroHero === h) return true;
              const hasMinions = minions.some((m) => m.team === h.team && m.hp > 0 && Math.hypot(m.x - st.x, m.y - st.y) <= st.range);
              return !hasMinions;
            });
            if (redAggroTur) {
              const awayX = h.x - redAggroTur.x || 1;
              const awayY = h.y - redAggroTur.y;
              const d = Math.hypot(awayX, awayY) || 1;
              ix = (awayX / d) * 0.98; iy = (awayY / d) * 0.98;
            } else if (dangerZone) {
              const awayX = h.x - dangerZone.x || 1;
              const awayY = h.y - dangerZone.y || (h.seed % 2 === 0 ? 1 : -1);
              const d = Math.hypot(awayX, awayY) || 1;
              ix = (awayX / d) * 0.95; iy = (awayY / d) * 0.95;
            } else if (enemyTier.retreatHp > 0 && h.hp < h.maxHp * enemyTier.retreatHp) {
              const rx = (W - BASE_SPAWN_X) - h.x; const ry = MID_Y - h.y;
              const rd = Math.hypot(rx, ry) || 1;
              ix = (rx / rd) * 0.92; iy = (ry / rd) * 0.92;
              if (enemyTier.useSpells && h.regenCd <= 0) castBattleSpell(h, 'regen');
              else if (enemyTier.useSpells && h.flickerCd <= 0 && h.hp < h.maxHp * 0.18) castBattleSpell(h, 'flicker', { aimed: true, angle: 0, dist: 1 });
              if (h.s1Cd <= 0 && (h.def.s1.kind === 'ally_heal_link' || h.def.s1.kind === 'shield_surge')) castHeroSkill(h, 's1');
            } else if (enemyTier.contestOrb && nearOrb && h.hp < h.maxHp * 0.78) {
              const dx = nearOrb.x - h.x; const dy = nearOrb.y - h.y;
              const d = Math.hypot(dx, dy) || 1;
              ix = (dx / d) * 0.9; iy = (dy / d) * 0.9;
            } else if (activeBossContest && Math.hypot(activeBossContest.x - h.x, activeBossContest.y - h.y) > 200) {
              const dx = activeBossContest.x - h.x; const dy = activeBossContest.y - h.y;
              const d = Math.hypot(dx, dy) || 1;
              ix = (dx / d) * 0.88; iy = (dy / d) * 0.88;
            } else if (h.wanderT > 0) {
              h.wanderT -= dt; ix = h.wanderX; iy = h.wanderY;
            } else {
              const nearBlueHero = heroes.find((bh) => bh.team === 'blue' && bh.hp > 0 && Math.hypot(bh.x - h.x, bh.y - h.y) < (isBigMap ? 420 : 320));
              if (assignedCamp && !nearBlueHero) {
                // Dedicated Red Jungler clears assigned North/South Jungle camp!
                const dx = assignedCamp.x - h.x; const dy = assignedCamp.y - h.y;
                const d = Math.hypot(dx, dy) || 1;
                const idealD = Math.min(h.def.range * 0.78, 120);
                if (d > idealD) { ix = (dx / d) * 0.84; iy = (dy / d) * 0.84; }
                h.aimX = dx / d; h.aimY = dy / d;
                h.aiCd -= dt;
                if (d <= h.def.range + assignedCamp.radius && h.aiCd <= 0) {
                  h.aiCd = enemyTier.thinkCd * 0.9;
                  castBasicAttack(h, 'minion');
                  if (Math.random() < enemyTier.s1Chance * 0.7) castHeroSkill(h, 's1');
                }
              } else {
                const tgt = findTarget(h, enemyTier.level <= 2 ? 440 : 600, 'hero');
                if (tgt) {
                  const dx = tgt.x - h.x; const dy = tgt.y - h.y;
                  const d = Math.hypot(dx, dy) || 1;
                  const idealD = h.def.range * (enemyTier.level >= 4 ? 0.78 : 0.62);
                  if (d > idealD) { ix = (dx / d) * 0.82; iy = (dy / d) * 0.82; }
                  else if (enemyTier.level >= 3 && !h.def.melee && d < idealD * 0.48) {
                    ix = -(dx / d) * 0.58; iy = (h.seed % 2 === 0 ? 0.32 : -0.32);
                  }
                  h.aimX = dx / d; h.aimY = dy / d;
                  h.aiCd -= dt;
                  if (h.aiCd <= 0) {
                    h.aiCd = enemyTier.thinkCd * (0.82 + Math.random() * 0.36);
                    if (enemyTier.wanderChance > 0 && Math.random() < enemyTier.wanderChance) {
                      h.wanderT = 0.55 + Math.random() * 0.55;
                      const wa = Math.random() * Math.PI * 2;
                      h.wanderX = Math.cos(wa) * 0.45; h.wanderY = Math.sin(wa) * 0.45;
                    } else {
                      castBasicAttack(h, 'hero');
                      if (h.s2Phase2T > 0 && d < 120 && enemyTier.level >= 3) castHeroSkill(h, 's2');
                      if (Math.random() < enemyTier.s1Chance) castHeroSkill(h, 's1');
                      if (Math.random() < enemyTier.s2Chance) castHeroSkill(h, 's2');
                      if (enemyTier.ultChance > 0 && Math.random() < enemyTier.ultChance) castHeroSkill(h, 'ult');
                    }
                  }
                } else if (isBigMap) {
                  const [gx, gy] = getMidLaneGoal(h);
                  const dx = gx - h.x; const dy = gy - h.y;
                  const d = Math.hypot(dx, dy) || 1;
                  ix = (dx / d) * 0.78; iy = (dy / d) * 0.78;
                } else {
                  ix = -0.66;
                  iy = Math.max(-0.5, Math.min(0.5, (MID_Y - h.y) / 120));
                }
              }
            }
          }

          if (isAiControlled && jungleWalls.length) {
            const steered = steerAroundWalls(h, ix, iy);
            ix = steered.ix;
            iy = steered.iy;
          }

          const mag = Math.hypot(ix, iy);
          const channelSlow = h.beamT > 0 || h.swanT > 0 || h.implosionT > 0 ? 0.22 : 1;
          h.moving = mag > 0.1 && channelSlow > 0.3;
          if (mag > 0.1) {
            const nx = ix / Math.max(1, mag);
            const ny = iy / Math.max(1, mag);
            h.aimX = nx; h.aimY = ny;
            const tierSpd = h.team === 'red' ? enemyTier.speedMult : 1;
            const mapPace = isBigMap ? 1.16 : 1;
            const spd = h.def.speed * mapPace * tierSpd * channelSlow * (h.speedBuffT > 0 ? 1.38 : 1) * (h.slowT > 0 ? 0.58 : 1);
            h.x = Math.max(32, Math.min(W - 32, h.x + nx * spd * dt));
            h.y = Math.max(LANE_TOP + 10, Math.min(LANE_BOT - 10, h.y + ny * spd * dt));
            resolveWallCollision(h, 18);
          }

          healOrbs.forEach((orb) => {
            if (orb.ready && Math.hypot(h.x - orb.x, h.y - orb.y) < 34) {
              orb.ready = false; orb.cd = 12;
              healHero(h, 195, 65);
              addRing(orb.x, orb.y, 74, '#34d399', 10);
              addFloat('🌸 RIVER HEAL!', orb.x, orb.y - 24, '#9cf5d2', 13);
              audio.playSpark();
            }
          });
        });

        // Zhaskor Live Nightmaric Spawns
        for (let i = spawns.length - 1; i >= 0; i--) {
          const sp = spawns[i];
          sp.life -= dt;
          if (sp.hp <= 0 || sp.life <= 0) { spawns.splice(i, 1); continue; }
          sp.cd -= dt;
          const foe = findTarget(sp, sp.mega ? 275 : 215, 'hero');
          sp.beamTo = foe ? { x: foe.x, y: foe.y } : null;
          if (foe && sp.cd <= 0) {
            sp.cd = sp.mega ? 0.42 : 0.65;
            if (foe.isHero) damageHero(foe, sp.dmg, sp.team, sp.owner, { noTurretAggro: true });
            else foe.hp = Math.max(0, foe.hp - sp.dmg);
          }
        }

        // Persistent Ground Zones
        for (let i = zones.length - 1; i >= 0; i--) {
          const z = zones[i];
          z.life -= dt;
          if (z.kind === 'dot') {
            z.tick -= dt;
            if (z.tick <= 0) {
              z.tick = 0.45;
              applyAreaHit(z.owner, z.x, z.y, z.r, z.dmg, { slow: z.slow || 0, castFromX: z.castFromX ?? null, castFromY: z.castFromY ?? null });
            }
          } else if (z.kind === 'heal_dome') {
            z.tick -= dt;
            if (z.tick <= 0) {
              z.tick = 0.5;
              heroes.filter((a) => a.team === z.team && a.hp > 0 && Math.hypot(a.x - z.x, a.y - z.y) <= z.r).forEach((a) => healHero(a, 52, 10, 16));
            }
          } else if (z.kind === 'air_strike') {
            z.tick -= dt;
            if (z.tick <= 0) {
              z.tick = 0.72;
              const mx = z.x + (Math.random() - 0.5) * z.r * 0.9;
              const my = z.y + (Math.random() - 0.5) * z.r * 0.9;
              applyAreaHit(z.owner, mx, my, 84, z.dmg, { castFromX: z.castFromX ?? null, castFromY: z.castFromY ?? null });
              addRing(mx, my, 84, '#fde047', 12);
              zones.push({ kind: 'meteor_flash', x: mx, y: my, life: 0.36 });
              if (z.team === 'blue') audio.playArcadeFoley('cherry_boom');
            }
          } else if (z.kind === 'windstorm') {
            heroes.forEach((foe) => {
              if (foe.team !== z.team && foe.hp > 0 && Math.hypot(foe.x - z.x, foe.y - z.y) <= z.r) {
                foe.x += (z.x - foe.x) * Math.min(1, dt * 3.8);
                foe.y += (z.y - foe.y) * Math.min(1, dt * 3.8);
                resolveWallCollision(foe, 18);
              }
            });
            if (z.life <= 0.1 && !z.detonated) {
              z.detonated = true;
              applyAreaHit(z.owner, z.x, z.y, z.r, z.dmg, { stun: 1.0, castFromX: z.castFromX ?? null, castFromY: z.castFromY ?? null });
              addRing(z.x, z.y, z.r * 1.15, '#99f6e4', 18);
              if (z.team === 'blue') { audio.playArcadeFoley('ko_boom'); screenPunch(); }
            }
          }
          if (z.life <= 0) zones.splice(i, 1);
        }

        // 1-Lane Minions & Luminous Dawn Titan Siege Marching!
        for (let i = minions.length - 1; i >= 0; i--) {
          const m = minions[i];
          if (m.hp <= 0) { minions.splice(i, 1); continue; }
          m.cd = Math.max(0, m.cd - dt);
          const atkRange = m.isLordTitan ? 136 : m.caster ? 168 : 112;
          const tgt = findTarget(m, atkRange, m.isLordTitan ? 'tower' : 'minion');
          if (tgt) {
            if (m.cd <= 0) {
              m.cd = m.isLordTitan ? 1.0 : 0.92;
              const hitDmg = m.isLordTitan ? (tgt.isStructure ? 96 : 44) : 12;
              if (tgt.isHero) damageHero(tgt, hitDmg, m.team, null, { isBasicOrTurret: true });
              else {
                tgt.hp = Math.max(0, tgt.hp - hitDmg);
                if (m.isLordTitan && tgt.isStructure) {
                  addRing(tgt.x, tgt.y, 72, '#fde047', 12);
                  addFloat(`👑 -${hitDmg}`, tgt.x, tgt.y - 42, '#fef08a', 13);
                }
              }
              if (m.isLordTitan) addRing(tgt.x, tgt.y, 44, m.team === 'blue' ? '#60a5fa' : '#fb7185', 8);
            }
          } else if (isBigMap) {
            const path = m.team === 'blue' ? BIG_LANE_PATHS.mid : BIG_LANE_PATHS_RED.mid;
            let wpIdx = Math.min(path.length - 1, m.wpIdx || 0);
            let wp = path[wpIdx];
            if (Math.hypot(wp[0] - m.x, wp[1] - m.y) < 38 && wpIdx < path.length - 1) {
              wpIdx += 1;
              m.wpIdx = wpIdx;
              wp = path[wpIdx];
            }
            const dx = wp[0] - m.x;
            const dy = wp[1] - m.y;
            const d = Math.hypot(dx, dy) || 1;
            const off = m.laneOffset || 0;
            const tx = wp[0] + (-dy / d) * off;
            const ty = wp[1] + (dx / d) * off;
            const vx = tx - m.x;
            const vy = ty - m.y;
            const vd = Math.hypot(vx, vy) || 1;
            const mSpd = m.isLordTitan ? 88 : 96;
            m.x += (vx / vd) * mSpd * dt;
            m.y += (vy / vd) * mSpd * dt;
            resolveWallCollision(m, m.isLordTitan ? 24 : 11);
          } else {
            m.x += (m.team === 'blue' ? 1 : -1) * (m.isLordTitan ? 74 : 78) * dt;
            if (Math.abs(m.y - MID_Y) > 40) m.y += Math.sign(MID_Y - m.y) * 42 * dt;
          }
        }

        // Authentic MLBB Turret Defense:
        //   1) INSTALOCK ONLY when a hero attacks an enemy hero while INSIDE exact turret range (<= tur.range)!
        //   2) Without hero-attack aggro, Minions / Dawn Titan / Spawns ALWAYS take priority over heroes (even if they arrive a split-second after you)!
        //   3) Stepping into an empty turret without minions has a clean lock-on windup (no frame-0 instalock!)
        //   4) Exact range boundary matching the drawn turret circle + guaranteed homing bolts!
        const pickTurretTarget = (tur) => {
          const inRange = (t) => t && t.hp > 0 && Math.hypot(t.x - tur.x, t.y - tur.y) <= tur.range;
          if (tur.aggroHero && !inRange(tur.aggroHero)) {
            tur.aggroHero = null;
          }
          // Priority 1: Hero who directly attacked an enemy hero while inside turret range (INSTALOCKED!)
          if (tur.aggroHero) return tur.aggroHero;
          // Priority 2: Minions / Dawn Titan / Spawns inside exact turret range ALWAYS beat non-aggro heroes!
          if (tur.lockedTarget && !tur.lockedTarget.isHero && inRange(tur.lockedTarget)) return tur.lockedTarget;
          const foeMinions = [
            ...minions.filter((m) => m.team !== tur.team && m.hp > 0),
            ...spawns.filter((sp) => sp.team !== tur.team && sp.hp > 0)
          ];
          let best = null; let bestD = tur.range;
          for (const m of foeMinions) {
            const d = Math.hypot(m.x - tur.x, m.y - tur.y);
            if (d <= bestD) { bestD = d; best = m; }
          }
          if (best) return best;
          // Priority 3: Only target a non-aggro hero when ZERO enemy minions/spawns are inside turret range!
          if (tur.lockedTarget && tur.lockedTarget.isHero && inRange(tur.lockedTarget)) return tur.lockedTarget;
          bestD = tur.range;
          for (const h of heroes) {
            if (h.team !== tur.team && h.hp > 0) {
              const d = Math.hypot(h.x - tur.x, h.y - tur.y);
              if (d <= bestD) { bestD = d; best = h; }
            }
          }
          return best;
        };

        Object.entries(structures).forEach(([sKey, tur]) => {
          if (!tur.isTurret && !tur.isNexus) return;
          tur.warnCd = Math.max(0, (tur.warnCd || 0) - dt);
          // Out-of-combat shield regeneration for Base Crystal & Inner Turrets so chip-and-run can't cheese them!
          if (tur.hp > 0 && tur.hp < tur.maxHp) {
            const idleFor = matchClock - (tur.lastHitAt ?? -99);
            if (tur.isNexus && idleFor >= 6.5) {
              tur.hp = Math.min(tur.maxHp, tur.hp + 26 * dt);
            } else if (tur.tier === 'inner' && idleFor >= 8.0) {
              tur.hp = Math.min(tur.maxHp, tur.hp + 10 * dt);
            }
          }
          if (tur.team === 'blue' && tur.hp > 0 && tur._lastHp !== undefined && tur.hp < tur._lastHp - 1 && tur.hp < tur.maxHp * 0.88) {
            mobaHype.tactical('moba_turret_attack', { cooldownMs: 20000 });
          }
          tur._lastHp = tur.hp;
          if (tur.hp <= 0) {
            tur.target = null;
            tur.lockedTarget = null;
            tur.aggroHero = null;
            tur.heroHitStreak = 0;
            if (tur.isTurret && !fallenTurrets.has(sKey)) {
              fallenTurrets.add(sKey);
              const tierLabel = tur.tier === 'inner' ? 'INNER TURRET' : isBigMap ? 'OUTER TURRET' : 'TURRET';
              if (tur.team === 'red') {
                showBanner(`🏰 EVIL ${tierLabel} DESTROYED!!`, tur.tier === 'inner' || !isBigMap ? 'Push straight into the Evil Crystal Base!' : 'Charge forward to the Inner Turret!', '#9cf5d2');
                addRing(tur.x, tur.y, 130, '#fef08a', 14);
                audio.playArcadeFoley('ko_boom'); screenPunch();
                mobaHype.tactical('moba_turret_down', { cooldownMs: 10000 });
              } else {
                showBanner(`⚠️ BLUE ${tierLabel} DESTROYED!`, 'Defend the Dawn Sanctuary!', '#fda4af');
                audio.playWarning();
                mobaHype.tactical('moba_turret_attack', { cooldownMs: 12000 });
              }
            }
            return;
          }
          const prevTarget = tur.lockedTarget;
          const foe = pickTurretTarget(tur);
          if (foe !== prevTarget) {
            tur.lockedTarget = foe || null;
            tur.heroHitStreak = 0;
            // Without hero-attack aggro, give a brief target-acquire windup instead of frame-0 instalock!
            if (foe && foe.isHero && tur.aggroHero !== foe) {
              tur.cd = Math.max(tur.cd, 0.65);
            }
            if (foe && foe.isHero && foe.id === 'p1' && tur.team === 'red' && tur.aggroHero !== foe && (tur.warnCd || 0) <= 0) {
              tur.warnCd = 1.6;
              addFloat(tur.isNexus ? '⚠️ NO MINIONS — BASE LOCK!' : '⚠️ NO MINIONS — TURRET LOCK!', foe.x, foe.y - 36, '#fb7185', 13.5);
              audio.playWarning();
            }
          }
          tur.target = foe ? { x: foe.x, y: foe.y, isHero: Boolean(foe.isHero) } : null;
          tur.cd = Math.max(0, tur.cd - dt);
          if (foe && tur.cd <= 0) {
            tur.cd = tur.isNexus ? 0.96 : 1.05;
            const isHeroTarget = Boolean(foe.isHero);
            let shotDmg = tur.isNexus ? 15 : 13; // Gentle vs Minions so waves properly tank turrets & base!
            if (isHeroTarget) {
              const baseHeroDmg = tur.isNexus ? 240 : tur.tier === 'inner' ? 215 : 155;
              const rampMult = 1 + Math.min(4, tur.heroHitStreak || 0) * 0.36;
              shotDmg = Math.round(baseHeroDmg * rampMult);
              tur.heroHitStreak = (tur.heroHitStreak || 0) + 1;
            } else if (foe.isLordTitan) {
              shotDmg = tur.isNexus ? 38 : 32;
            } else if (foe.ownerId) {
              shotDmg = tur.isNexus ? 30 : 26; // Zhaskor Spawn
            }
            const ang = Math.atan2(foe.y - (tur.y - 20), foe.x - tur.x);
            const spd = isHeroTarget ? 540 : 460;
            shots.push({
              x: tur.x, y: tur.y - 20, isBasic: true, isTurretShot: true, homingTarget: foe, speed: spd,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
              team: tur.team, dmg: shotDmg,
              col: isHeroTarget
                ? (tur.team === 'blue' ? '#38bdf8' : '#ff2e63')
                : (tur.team === 'blue' ? '#93c5fd' : '#fda4af'),
              r: isHeroTarget ? 12.5 : 7.5, pierce: false, slow: 0, stun: 0, life: 1.4
            });
          }
        });

        // Projectiles (Guaranteed Homing Turret Bolts + Regular Hero Skillshots)
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i];
          if (s.homingTarget) {
            const ht = s.homingTarget;
            if (!ht || ht.hp <= 0) { shots.splice(i, 1); continue; }
            const dx = ht.x - s.x;
            const dy = ht.y - s.y;
            const dist = Math.hypot(dx, dy) || 1;
            const spd = s.speed || 500;
            s.vx = (dx / dist) * spd;
            s.vy = (dy / dist) * spd;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.life -= dt;
            const hitR = ht.isHero ? 24 : ht.isLordTitan ? 32 : 16;
            if (dist <= hitR + spd * dt * 0.6) {
              if (ht.isHero) {
                damageHero(ht, s.dmg, s.team, null, { isBasicOrTurret: true, isTurretShot: true });
                addRing(ht.x, ht.y, 44, s.col, 10);
                if (ht.id === 'p1') audio.playArcadeFoley('squash_slam');
              } else {
                ht.hp = Math.max(0, ht.hp - s.dmg);
              }
              shots.splice(i, 1);
            } else if (s.life <= 0) {
              shots.splice(i, 1);
            }
            continue;
          }
          s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
          if (s.life <= 0 || s.x < 0 || s.x > W || s.y < 0 || s.y > H) { shots.splice(i, 1); continue; }
          let hit = false;
          const enemyStructs = getEnemyStructs(s.team);
          for (const st of enemyStructs) {
            if (st.hp > 0 && Math.hypot(st.x - s.x, st.y - s.y) < 34) {
              damageStructure(st, s.dmg, s.team, { isSkill: !s.isBasic, attackerLvl: s.owner?.lvl || 1 });
              hit = true; break;
            }
          }
          if (!hit) {
            for (const h of heroes) {
              if (h.team !== s.team && h.hp > 0 && Math.hypot(h.x - s.x, h.y - s.y) < 25) {
                if (s.slow > 0) h.slowT = Math.max(h.slowT, s.slow);
                if (s.stun > 0) h.stunT = Math.max(h.stunT, s.stun);
                if (s.airborne > 0) launchAirborne(h, s.airborne);
                damageHero(h, s.dmg, s.team, s.owner || null, {
                  isBasicOrTurret: Boolean(s.isBasic),
                  castFromX: s.castFromX ?? null,
                  castFromY: s.castFromY ?? null,
                  noTurretAggro: Boolean(s.noTurretAggro)
                });
                hit = true; break;
              }
            }
          }
          if (!hit) {
            for (const sp of spawns) {
              if (sp.team !== s.team && sp.hp > 0 && Math.hypot(sp.x - s.x, sp.y - s.y) < 22) {
                sp.hp = Math.max(0, sp.hp - s.dmg); hit = true; break;
              }
            }
          }
          if (!hit) {
            for (const m of minions) {
              const mHitR = m.isLordTitan ? 32 : 16;
              if (m.team !== s.team && m.hp > 0 && Math.hypot(m.x - s.x, m.y - s.y) < mHitR) {
                m.hp -= s.dmg;
                if (m.hp <= 0 && s.owner?.isHero) gainHeroXp(s.owner, m.isLordTitan ? 150 : 24);
                hit = true; break;
              }
            }
          }
          if (!hit && jungleCreeps.length) {
            for (const cr of jungleCreeps) {
              if (cr.hp > 0 && Math.hypot(cr.x - s.x, cr.y - s.y) < cr.radius + 8) {
                damageJungleCreep(cr, s.dmg, s.owner || null);
                hit = true; break;
              }
            }
          }
          if (hit && !s.pierce) shots.splice(i, 1);
        }

        // Sync MLBB Skill Cooldowns + Tigreon S2 Dynamic Phase-2 Button Transform!
        const p1 = heroes[0];
        mlbbHud.updateCooldowns({
          s1: { cd: p1.s1Cd, max: p1Def.s1.cd, noMana: p1.mp < p1Def.s1.cost },
          s2: { cd: p1.s2Phase2T > 0 ? 0 : p1.s2Cd, max: p1Def.s2.cd, noMana: p1.s2Phase2T <= 0 && p1.mp < p1Def.s2.cost },
          ult: { cd: p1.ultCd, max: p1Def.ult.cd, noMana: p1.mp < p1Def.ult.cost },
          recall: { cd: p1.recallCd, max: 8 },
          regen: { cd: p1.regenCd, max: 11 },
          flicker: { cd: p1.flickerCd, max: 9 }
        });
        if (p1Def.s2.kind === 'tigreal_shove') {
          mlbbHud.updateSkillMeta({
            s2: p1.s2Phase2T > 0
              ? { icon: '🔨', label: 'KNOCKUP!', recast: true }
              : { icon: p1Def.s2.icon, label: 'Sacred', recast: false }
          });
        }

        const mm = String(Math.floor(matchClock / 60)).padStart(2, '0');
        const ss = String(Math.floor(matchClock % 60)).padStart(2, '0');
        const shStr = p1.shield > 8 ? ` 🛡️${Math.round(p1.shield)}` : '';
        const hpTxt = p1.hp > 0 ? `❤️ ${Math.round(p1.hp)}/${p1.maxHp}${shStr} · Lv.${p1.lvl}` : `⏳ Respawn ${p1.respawnT.toFixed(1)}s`;
        const hudSig = `${teamKills.blue}|${teamKills.red}|${mm}:${ss}|${hpTxt}`;
        if (hudSig !== lastHudSig) {
          lastHudSig = hudSig;
          if (bkEl) bkEl.textContent = String(teamKills.blue);
          if (rkEl) rkEl.textContent = String(teamKills.red);
          if (clockEl) clockEl.textContent = `${mm}:${ss}`;
          if (statEl) statEl.textContent = hpTxt;
        }
        if (structures.blueNexus.hp <= 0 || structures.redNexus.hp <= 0) {
          nexusFallTriggered = true;
          setTimeout(finish, 520);
          return;
        }
      }

      // Smooth Follow Camera on Phone Big Map (Only pans on intentional Minimap touch or unlocked Upper-Screen drag!)
      const isScouting = mapPan.active && mapPan.panUnlocked;
      if (isBigMap) {
        if (isScouting) {
          if (mapPan.edgeVx !== 0 || mapPan.edgeVy !== 0) {
            const EDGE_SCROLL_SPD = 540;
            mapPan.targetX = Math.max(0, Math.min(W - VIEW_W, mapPan.targetX + mapPan.edgeVx * EDGE_SCROLL_SPD * dt));
            mapPan.targetY = Math.max(0, Math.min(H - VIEW_H, mapPan.targetY + mapPan.edgeVy * EDGE_SCROLL_SPD * dt));
          }
          const panSmooth = Math.min(1, dt * 14);
          camX += (mapPan.targetX - camX) * panSmooth;
          camY += (mapPan.targetY - camY) * panSmooth;
        } else {
          const focusHero = heroes[0].hp > 0 ? heroes[0] : heroes[1].hp > 0 ? heroes[1] : structures.blueNexus;
          const wantX = Math.max(0, Math.min(W - VIEW_W, focusHero.x - VIEW_W * 0.5));
          const wantY = Math.max(0, Math.min(H - VIEW_H, focusHero.y - VIEW_H * 0.5));
          const smooth = Math.min(1, dt * 7.5);
          camX += (wantX - camX) * smooth;
          camY += (wantY - camY) * smooth;
        }
      } else {
        camX = 0;
        camY = 0;
      }

      // =====================================================================
      // 🏞️ RENDER LAND OF DAWN BATTLEFIELD (LOCKED 60FPS + XBOX 2P SPLITSCREEN!)
      // =====================================================================
      const mapBg = getLandOfDawnMap(W, H, isBigMap);
      const mobaSplitOn = isXboxSplitscreenActive();
      const renderMobaWorldPass = (viewCamX, viewCamY, clipX, clipW) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(clipX, 0, clipW, VIEW_H);
        ctx.clip();
        if (mapBg) {
          if (isBigMap) ctx.drawImage(mapBg, Math.round(viewCamX), Math.round(viewCamY), clipW, VIEW_H, clipX, 0, clipW, VIEW_H);
          else ctx.drawImage(mapBg, Math.round(viewCamX), Math.round(viewCamY), Math.min(W - Math.round(viewCamX), clipW), VIEW_H, clipX, 0, clipW, VIEW_H);
        } else {
          ctx.fillStyle = '#1e4d36'; ctx.fillRect(clipX, 0, clipW, VIEW_H);
        }
        ctx.translate(clipX - viewCamX, -viewCamY);

      // Compute P1's active Target Lock BEFORE drawing Jungle Creeps, Turrets, Minions & Heroes!
      const p1Locked = heroes[0].hp > 0 ? findTarget(heroes[0], heroes[0].def.range + 70, holdingAtkMode || 'hero') : null;

      // Animated Flowing Crystal River Ripples & Flickering Torch Braziers!
      ctx.save();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.34)';
      ctx.lineWidth = 2.2;
      const ripCount = isBigMap ? 20 : 10;
      for (let r = 0; r < ripCount; r++) {
        const ry = ((animT * 36 + r * (H / ripCount)) % (H + 20)) - 10;
        if (isBigMap) {
          // Flows cleanly underneath the single grand central sandstone bridge!
          if (ry > MID_Y - 105 && ry < MID_Y + 105) continue;
        } else if (ry > 160 && ry < H - 160) {
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(W * 0.5 - (isBigMap ? 52 : 34) + Math.sin(animT * 2 + r) * 8, ry);
        ctx.quadraticCurveTo(W * 0.5, ry + 7, W * 0.5 + (isBigMap ? 52 : 34) + Math.sin(animT * 2 + r) * 8, ry);
        ctx.stroke();
      }
      // Rotating Blue Sanctuary & Red Abyss Base Runes
      const baseX = isBigMap ? 160 : 64;
      const baseR = isBigMap ? 82 : 52;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(baseX, MID_Y, baseR, animT * 0.8, animT * 0.8 + Math.PI * 1.4); ctx.stroke();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.36)';
      ctx.beginPath(); ctx.arc(W - baseX, MID_Y, baseR, -animT * 0.8, -animT * 0.8 + Math.PI * 1.4); ctx.stroke();
      // Live Flickering Torch Flames along the Single Central Lane & Boss Pit Gates!
      const torchPts = isBigMap
        ? BIG_TORCH_POSITIONS
        : [[256, 162], [256, H - 162], [W - 256, 162], [W - 256, H - 162]];
      torchPts.forEach(([bx, by], ti) => {
        const fl = Math.sin(animT * 14 + ti * 1.7) * 2.2;
        ctx.fillStyle = 'rgba(251, 146, 60, 0.24)';
        ctx.beginPath(); ctx.arc(bx, by, 21 + fl, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.arc(bx, by - 1, 5.8 + fl * 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(bx, by - 2, 2.8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // Swaying MLBB Tall-Grass Stealth Bushes
      bushes.forEach((b) => {
        ctx.fillStyle = 'rgba(21, 128, 61, 0.78)';
        ctx.strokeStyle = '#86efac'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#4ade80';
        for (let k = -2; k <= 2; k++) {
          const sw = Math.sin(animT * 3 + k) * 2.2;
          ctx.beginPath(); ctx.arc(b.x + k * 14 + sw, b.y - 3 + (k % 2) * 5, 10, 0, Math.PI * 2); ctx.fill();
        }
      });

      // Glowing River Heal Relics
      healOrbs.forEach((orb, oi) => {
        if (!orb.ready) return;
        const hy = orb.y + Math.sin(animT * 5 + oi) * 4;
        ctx.fillStyle = 'rgba(52, 211, 153, 0.28)';
        ctx.beginPath(); ctx.arc(orb.x, hy, 25, 0, Math.PI * 2); ctx.fill();
        drawCuteHeart(ctx, orb.x, hy, 15, '#34d399', '#ffffff', true);
      });

      // Kawaii Neutral Jungle Camps, North River Turtle & South Dawn Lord Boss (Phone Big Map!)
      jungleCreeps.forEach((cr) => {
        if (cr.hp <= 0) {
          // Subtle respawn ring countdown at camp center
          ctx.save();
          ctx.strokeStyle = cr.kind === 'lord' ? 'rgba(253,224,71,0.45)' : 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.arc(cr.homeX, cr.homeY, cr.radius * 0.72, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          drawOutlinedCallout(ctx, `⏳ ${Math.ceil(cr.respawnT)}s`, cr.homeX, cr.homeY + 4, cr.kind === 'lord' ? '#fde047' : '#cbd5e1', 10, 1, 0.85);
          ctx.restore();
          return;
        }
        ctx.save();
        const bob = Math.sin(animT * 4.2 + cr.homeX * 0.01) * 3;
        ctx.translate(cr.x, cr.y + bob);
        // Ground shadow
        ctx.fillStyle = 'rgba(0,0,0,0.36)';
        ctx.beginPath(); ctx.ellipse(0, cr.radius - 2, cr.radius * 0.95, cr.radius * 0.38, 0, 0, Math.PI * 2); ctx.fill();
        if (p1Locked === cr) {
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(0, cr.radius - 3, cr.radius + 7, cr.radius * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
        }
        if (cr.kind === 'lord') {
          // Epic Radiant Golden-Armored Luminous Dawn Lord Boss!
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.52)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, cr.radius + 9, animT * 1.5, animT * 1.5 + Math.PI * 1.45); ctx.stroke();
          // Golden Winged Pauldrons
          ctx.fillStyle = '#d97706'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.4;
          [-1, 1].forEach((d) => {
            ctx.beginPath();
            ctx.moveTo(d * 18, -10); ctx.lineTo(d * 42, -24); ctx.lineTo(d * 38, 8); ctx.lineTo(d * 18, 12);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          });
          // Radiant Armored Core
          const lg = ctx.createRadialGradient(-8, -10, 4, 0, 0, cr.radius);
          lg.addColorStop(0, '#fef9c3');
          lg.addColorStop(0.55, '#f59e0b');
          lg.addColorStop(1, '#92400e');
          ctx.fillStyle = lg; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(0, 0, cr.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Royal Dawn Crown
          ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-16, -cr.radius + 6); ctx.lineTo(-12, -cr.radius - 13); ctx.lineTo(-4, -cr.radius - 2);
          ctx.lineTo(0, -cr.radius - 17); ctx.lineTo(4, -cr.radius - 2); ctx.lineTo(12, -cr.radius - 13);
          ctx.lineTo(16, -cr.radius + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          // Glowing Golden Halberd
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(26, 22); ctx.lineTo(32, -26); ctx.stroke();
          ctx.fillStyle = '#fef9c3';
          ctx.beginPath(); ctx.moveTo(32, -34); ctx.lineTo(40, -18); ctx.lineTo(24, -18); ctx.closePath(); ctx.fill();
          drawSparkleStar(ctx, 0, -cr.radius - 22, 9, '#fef08a', animT * 2.4);
          drawCuteFace(ctx, 0, 4, { blink: false, mood: 'fierce', scale: 0.85, eyeSpread: 9 });
        } else if (cr.kind === 'turtle') {
          // Adorable Armored Golden-Emerald Dawn River Turtle!
          ctx.fillStyle = '#047857'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(0, 0, cr.radius, cr.radius * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#34d399';
          ctx.beginPath(); ctx.ellipse(0, -3, cr.radius * 0.62, cr.radius * 0.45, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(0, -3, 7, 0, Math.PI * 2); ctx.fill();
          drawSparkleStar(ctx, 0, -cr.radius - 6, 8, '#fef08a', animT * 2);
          drawCuteFace(ctx, 0, 5, { blink: false, mood: cr.aggro ? 'fierce' : 'happy', scale: 0.72, eyeSpread: 7 });
        } else if (cr.kind === 'gold_crab' || cr.kind === 'exp_crab') {
          // Cute Gold Scuttle Crab / EXP Litho Crab with Bobbing Claws!
          const clawWiggle = Math.sin(animT * 8 + cr.homeX) * 3;
          ctx.fillStyle = cr.colB; ctx.strokeStyle = cr.accent; ctx.lineWidth = 2.2;
          [-1, 1].forEach((d) => {
            ctx.beginPath(); ctx.arc(d * (cr.radius + 5), -2 + clawWiggle * d, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          ctx.beginPath(); ctx.ellipse(0, 1, cr.radius, cr.radius * 0.78, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = cr.colA;
          ctx.beginPath(); ctx.ellipse(0, -2, cr.radius * 0.6, cr.radius * 0.4, 0, 0, Math.PI * 2); ctx.fill();
          drawSparkleStar(ctx, 0, -cr.radius - 4, 5.5, cr.accent, animT * 3);
          drawCuteFace(ctx, 0, 3, { blink: false, mood: cr.aggro ? 'fierce' : 'happy', scale: 0.56, eyeSpread: 5.5 });
        } else if (cr.kind === 'wolf') {
          // Cute Deep-Jungle Shadow Wolf with Pointed Ears & Fluffy Tail!
          ctx.fillStyle = cr.colB; ctx.strokeStyle = cr.accent; ctx.lineWidth = 2.4;
          [-1, 1].forEach((d) => {
            ctx.beginPath();
            ctx.moveTo(d * 6, -cr.radius + 5); ctx.lineTo(d * 14, -cr.radius - 11); ctx.lineTo(d * 16, -cr.radius + 7);
            ctx.closePath(); ctx.fill(); ctx.stroke();
          });
          ctx.beginPath(); ctx.arc(0, 0, cr.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = cr.colA;
          ctx.beginPath(); ctx.ellipse(0, 5, cr.radius * 0.56, cr.radius * 0.36, 0, 0, Math.PI * 2); ctx.fill();
          drawCuteFace(ctx, 0, 1, { blink: false, mood: cr.aggro ? 'fierce' : 'happy', scale: 0.6, eyeSpread: 6 });
        } else if (cr.kind === 'raptor') {
          // Cute Deep-Jungle Emerald Raptor with Golden Feathered Crest!
          ctx.fillStyle = '#fde047';
          for (let f = -1; f <= 1; f++) {
            ctx.beginPath();
            ctx.moveTo(f * 5, -cr.radius + 3); ctx.lineTo(f * 10 - 2, -cr.radius - 11); ctx.lineTo(f * 5 + 5, -cr.radius + 2);
            ctx.closePath(); ctx.fill();
          }
          ctx.fillStyle = cr.colB; ctx.strokeStyle = cr.accent; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.ellipse(0, 1, cr.radius * 1.05, cr.radius * 0.88, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = cr.colA;
          ctx.beginPath(); ctx.ellipse(0, -2, cr.radius * 0.58, cr.radius * 0.42, 0, 0, Math.PI * 2); ctx.fill();
          drawCuteFace(ctx, 0, 2, { blink: false, mood: cr.aggro ? 'fierce' : 'happy', scale: 0.58, eyeSpread: 6 });
        } else if (cr.kind === 'beetle') {
          // Cute Deep-Jungle Crystal Scarab Beetle with Glowing Crystal Horn!
          ctx.fillStyle = cr.colB; ctx.strokeStyle = cr.accent; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.ellipse(0, 1, cr.radius, cr.radius * 0.88, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, -cr.radius * 0.72); ctx.lineTo(0, cr.radius * 0.72); ctx.stroke();
          ctx.fillStyle = '#67e8f9';
          ctx.beginPath(); ctx.moveTo(-5, -cr.radius + 3); ctx.lineTo(0, -cr.radius - 12); ctx.lineTo(5, -cr.radius + 3); ctx.closePath(); ctx.fill();
          drawSparkleStar(ctx, 0, -cr.radius - 11, 5.5, '#fef08a', animT * 2.5);
          drawCuteFace(ctx, 0, 3, { blink: false, mood: cr.aggro ? 'fierce' : 'happy', scale: 0.58, eyeSpread: 5.5 });
        } else if (cr.kind === 'rockursa') {
          // Cute Deep-Jungle Molten Rockursa Bear-Golem with Rounded Lava Ears!
          ctx.fillStyle = cr.colB; ctx.strokeStyle = cr.accent; ctx.lineWidth = 2.6;
          [-1, 1].forEach((d) => {
            ctx.beginPath(); ctx.arc(d * 13, -cr.radius + 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          });
          ctx.beginPath(); ctx.arc(0, 0, cr.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-4, -2); ctx.moveTo(10, -8); ctx.lineTo(4, -2); ctx.stroke();
          drawCuteFace(ctx, 0, 3, { blink: false, mood: cr.aggro ? 'fierce' : 'happy', scale: 0.64, eyeSpread: 6.5 });
        } else {
          // Cute Glowing Blue Mana Golem / Red Fury Lizard!
          ctx.fillStyle = cr.colB; ctx.strokeStyle = cr.accent; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(0, 0, cr.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Elemental crystal horns
          ctx.fillStyle = cr.accent;
          [-1, 1].forEach((d) => {
            ctx.beginPath(); ctx.moveTo(d * 8, -cr.radius + 4); ctx.lineTo(d * 14, -cr.radius - 10); ctx.lineTo(d * 2, -cr.radius + 1); ctx.closePath(); ctx.fill();
          });
          drawCuteFace(ctx, 0, 2, { blink: false, mood: cr.aggro ? 'fierce' : 'happy', scale: 0.62, eyeSpread: 6 });
        }
        // Overhead Camp HP bar & Name Tag
        const bw = cr.kind === 'lord' ? 84 : cr.kind === 'turtle' ? 68 : 48;
        const barY = cr.kind === 'lord' ? -cr.radius - 26 : -cr.radius - 17;
        ctx.fillStyle = 'rgba(0,0,0,0.84)'; ctx.beginPath(); ctx.roundRect(-bw / 2, barY, bw, 7.5, 3); ctx.fill();
        ctx.fillStyle =
          cr.kind === 'lord' ? '#fde047'
          : cr.kind === 'turtle' ? '#34d399'
          : cr.kind === 'gold_crab' ? '#facc15'
          : cr.kind === 'exp_crab' ? '#2dd4bf'
          : cr.kind === 'wolf' ? '#c084fc'
          : cr.kind === 'raptor' ? '#4ade80'
          : cr.kind === 'beetle' ? '#67e8f9'
          : cr.kind === 'rockursa' ? '#fb923c'
          : cr.kind === 'blue_buff' ? '#38bdf8' : '#fb923c';
        ctx.beginPath(); ctx.roundRect(-bw / 2 + 1, barY + 1, (bw - 2) * (cr.hp / cr.maxHp), 5.5, 2); ctx.fill();
        const tag =
          cr.kind === 'lord' ? '👑 DAWN LORD'
          : cr.kind === 'turtle' ? '🐢 TURTLE'
          : cr.kind === 'gold_crab' ? '🪙 GOLD CRAB'
          : cr.kind === 'exp_crab' ? '⚔️ EXP CRAB'
          : cr.kind === 'wolf' ? '🐺 WOLF'
          : cr.kind === 'raptor' ? '🦖 RAPTOR'
          : cr.kind === 'beetle' ? '🪲 BEETLE'
          : cr.kind === 'rockursa' ? '🐻 ROCKURSA'
          : cr.kind === 'blue_buff' ? '💙 BLUE' : '🔥 RED';
        drawOutlinedCallout(ctx, tag, 0, barY - 6, cr.accent, cr.kind === 'lord' ? 10.5 : 9.5, 1, 1);
        ctx.restore();
      });

      // Persistent Ground Zones, Fissure Cracks, Beams & Estes Moonbeam Healing Tethers!
      zones.forEach((z) => {
        ctx.save();
        if (z.kind === 'fissure') {
          // Tigreon Cracked Golden-Earth Attack Wave Fissure!
          ctx.globalAlpha = Math.max(0, z.life);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
          ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
          for (let c = 0; c < 4; c++) {
            const ca = z.ang + (c - 1.5) * 0.55;
            ctx.beginPath(); ctx.moveTo(z.x, z.y); ctx.lineTo(z.x + Math.cos(ca) * z.r * 0.82, z.y + Math.sin(ca) * z.r * 0.82); ctx.stroke();
          }
        } else if (z.kind === 'dot' || z.kind === 'heal_dome' || z.kind === 'air_strike' || z.kind === 'windstorm') {
          ctx.globalAlpha = Math.min(0.62, z.life);
          ctx.fillStyle = z.col;
          ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.92;
          ctx.strokeStyle = z.kind === 'air_strike' ? '#fde047' : '#ffffff'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(z.x, z.y, z.r, animT * 4.5, animT * 4.5 + Math.PI * 1.5); ctx.stroke();
          if (z.kind === 'windstorm') {
            ctx.strokeStyle = '#ccfbf1'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(z.x, z.y, z.r * 0.55, -animT * 9, -animT * 9 + Math.PI * 1.3); ctx.stroke();
          }
        } else if (z.kind === 'meteor_flash') {
          ctx.globalAlpha = Math.max(0, z.life * 2.4);
          ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 10; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(z.x - 28, z.y - 110); ctx.lineTo(z.x, z.y); ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(z.x, z.y, 26, 0, Math.PI * 2); ctx.fill();
        } else if (z.kind === 'heal_link' && z.from?.hp > 0 && z.to?.hp > 0) {
          ctx.globalAlpha = Math.min(1, z.life);
          ctx.strokeStyle = '#34d399'; ctx.lineWidth = 5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(z.from.x, z.from.y); ctx.lineTo(z.to.x, z.to.y); ctx.stroke();
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2; ctx.stroke();
        } else if (z.kind === 'flash') {
          ctx.globalAlpha = Math.max(0, z.life * 0.72);
          ctx.fillStyle = z.col;
          ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
        } else if (z.kind === 'beam') {
          ctx.globalAlpha = Math.max(0, z.life);
          ctx.strokeStyle = z.col; ctx.lineWidth = 42 * z.life; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(z.x1, z.y1); ctx.lineTo(z.x2, z.y2); ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14 * z.life; ctx.stroke();
        } else if (z.kind === 'bolt') {
          ctx.globalAlpha = Math.max(0, z.life * 2);
          ctx.strokeStyle = z.col; ctx.lineWidth = 5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(z.x1, z.y1); ctx.lineTo(z.x2, z.y2); ctx.stroke();
        }
        ctx.restore();
      });

      // Channeled Ults: Tigreon Golden Implosion Chains, Odetta Swan Song, Gordian Mystic Gush!
      heroes.forEach((h) => {
        if (h.hp <= 0) return;
        if (h.implosionT > 0) {
          const pullR = h.def.ult.radius || 195;
          const prog = 1 - h.implosionT / 0.62;
          ctx.save();
          ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(h.x, h.y, pullR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Contracting golden charge ring!
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(h.x, h.y, pullR * (1 - prog * 0.72), 0, Math.PI * 2); ctx.stroke();
          // Glowing Golden Paladin Chains visibly tethering EVERY trapped enemy!
          heroes.forEach((foe) => {
            if (foe.team !== h.team && foe.hp > 0 && Math.hypot(foe.x - h.x, foe.y - h.y) <= pullR) {
              ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.setLineDash([8, 5]);
              ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(foe.x, foe.y); ctx.stroke();
              ctx.setLineDash([]);
            }
          });
          ctx.restore();
        }
        if (h.swanT > 0) {
          ctx.save();
          ctx.fillStyle = 'rgba(147, 197, 253, 0.24)';
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(h.x, h.y, 185, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = '900 18px sans-serif'; ctx.fillStyle = '#fef08a';
          for (let n = 0; n < 5; n++) {
            const a = animT * 3 + (n * Math.PI * 2) / 5;
            ctx.fillText(n % 2 === 0 ? '♪' : '♫', h.x + Math.cos(a) * 115, h.y + Math.sin(a) * 115);
          }
          ctx.restore();
        }
        if (h.beamT > 0) {
          ctx.save();
          const ex = h.x + Math.cos(h.beamAng) * h.beamRange;
          const ey = h.y + Math.sin(h.beamAng) * h.beamRange;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.56)'; ctx.lineWidth = 34 + Math.sin(animT * 30) * 5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(ex, ey); ctx.stroke();
          ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 14; ctx.stroke();
          ctx.restore();
        }
      });

      // Dash / Flicker Afterimage Ghosts!
      ghosts = ghosts.filter((g) => g.life > 0.02);
      ghosts.forEach((g) => {
        g.life -= dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, g.life * 1.4);
        ctx.fillStyle = g.col;
        ctx.beginPath(); ctx.arc(g.x, g.y, 18, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // AUTHENTIC MLBB LIVE DRAG-TO-AIM GROUND INDICATOR!
      if (liveAim.active && heroes[0].hp > 0) {
        const h0 = heroes[0];
        const sk =
          liveAim.slot === 's1' ? p1Def.s1
          : liveAim.slot === 's2' ? p1Def.s2
          : liveAim.slot === 'ult' ? p1Def.ult
          : { kind: 'dash_dmg', range: 165, color: '#fde047' };
        const aimCol = liveAim.cancelled ? '#ef4444' : sk.color || '#38bdf8';
        const ang = resolveAimAngle(h0, liveAim, sk.range);

        ctx.save();
        ctx.strokeStyle = liveAim.cancelled ? 'rgba(239, 68, 68, 0.72)' : liveAim.aimed ? 'rgba(250, 204, 21, 0.65)' : 'rgba(224, 242, 254, 0.55)';
        ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(h0.x, h0.y, sk.range || 240, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        // When thumb touches skill button without dragging yet -> highlight AUTO-AIM target!
        if (!liveAim.aimed && !liveAim.cancelled) {
          const autoTgt = findTarget(h0, (sk.range || 300) + 45, 'hero');
          if (autoTgt) {
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.arc(autoTgt.x, autoTgt.y, 26 + Math.sin(animT * 14) * 3, 0, Math.PI * 2); ctx.stroke();
            drawOutlinedCallout(ctx, '🎯 AUTO-AIM', autoTgt.x, autoTgt.y - 34, '#fef08a', 10, 1, 1);
          }
        }

        if (['aoe', 'dot_zone', 'stun_orb', 'summon_spawn', 'mega_spawn', 'air_strike', 'windstorm', 'leap_aoe'].includes(sk.kind)) {
          const pt = resolveAimPoint(h0, liveAim, sk.range);
          ctx.strokeStyle = liveAim.cancelled ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.35)';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(h0.x, h0.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
          ctx.fillStyle = liveAim.cancelled ? 'rgba(239,68,68,0.28)' : 'rgba(56, 189, 248, 0.3)';
          ctx.strokeStyle = aimCol; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, sk.radius || 90, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = aimCol;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2); ctx.fill();
        } else if (['whirlwind', 'tigreal_implosion', 'swan_song', 'sanctuary_heal', 'shield_surge', 'stardust_spin', 'homing_smite', 'ally_heal_link', 'ally_heal_speed'].includes(sk.kind) || (sk.kind === 'tigreal_shove' && h0.s2Phase2T > 0)) {
          ctx.fillStyle = liveAim.cancelled ? 'rgba(239,68,68,0.25)' : 'rgba(250, 204, 21, 0.24)';
          ctx.strokeStyle = aimCol; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(h0.x, h0.y, sk.kind === 'tigreal_shove' ? 118 : (sk.radius || sk.range || 145), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (sk.kind === 'tigreal_wave' || sk.kind === 'execute_cone') {
          // Authentic MLBB Cone Wedge Indicator!
          ctx.translate(h0.x, h0.y); ctx.rotate(ang);
          ctx.fillStyle = liveAim.cancelled ? 'rgba(239,68,68,0.32)' : 'rgba(56, 189, 248, 0.32)';
          ctx.strokeStyle = aimCol; ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, sk.range, -0.42, 0.42);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          const len = sk.kind === 'tigreal_shove' || sk.kind === 'dash_dmg' ? sk.range : sk.range;
          ctx.translate(h0.x, h0.y); ctx.rotate(ang);
          const halfW = sk.kind === 'channel_beam' || sk.kind === 'stun_beam' || sk.kind === 'tigreal_shove' ? 26 : 15;
          ctx.fillStyle = liveAim.cancelled ? 'rgba(239,68,68,0.34)' : 'rgba(56, 189, 248, 0.36)';
          ctx.strokeStyle = aimCol; ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(14, -halfW * 0.65); ctx.lineTo(len - 20, -halfW); ctx.lineTo(len, 0);
          ctx.lineTo(len - 20, halfW); ctx.lineTo(14, halfW * 0.65); ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      // Tiered Guardian Angel / Abyssal Obelisk MLBB Crystal Turrets + Nexuses
      Object.entries(structures).forEach(([key, st]) => {
        if (st.hp <= 0) return;
        const isNexus = key.includes('Nexus');
        ctx.save();
        ctx.translate(st.x, st.y);

        if ((st.isTurret || isNexus) && st.team === 'red' && Math.hypot(heroes[0].x - st.x, heroes[0].y - st.y) < st.range + 95) {
          const lockedOnP1 = st.lockedTarget === heroes[0] || st.aggroHero === heroes[0];
          const hasBlueMinionsInTurret =
            minions.some((m) => m.team === 'blue' && m.hp > 0 && Math.hypot(m.x - st.x, m.y - st.y) <= st.range) ||
            spawns.some((sp) => sp.team === 'blue' && sp.hp > 0 && Math.hypot(sp.x - st.x, sp.y - st.y) <= st.range);
          if (lockedOnP1) {
            // Bright Flashing Crimson Danger Ring when the Enemy Turret is actively locked onto YOU!
            const pulseAlpha = 0.78 + Math.sin(animT * 18) * 0.22;
            ctx.fillStyle = `rgba(244, 63, 94, ${(0.08 + Math.sin(animT * 14) * 0.04).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(0, 0, st.range, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = `rgba(255, 46, 99, ${pulseAlpha.toFixed(2)})`;
            ctx.lineWidth = 3.6;
            ctx.beginPath(); ctx.arc(0, 0, st.range, 0, Math.PI * 2); ctx.stroke();
          } else if (hasBlueMinionsInTurret) {
            // Safe Emerald-Green Ring while friendly minions are tanking the turret (just like real MLBB!)
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.62)';
            ctx.lineWidth = 2.2; ctx.setLineDash([8, 6]);
            ctx.beginPath(); ctx.arc(0, 0, st.range, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          } else {
            // Amber Caution Ring when NO minions are tanking — stepping inside draws turret aggro!
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
            ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]);
            ctx.beginPath(); ctx.arc(0, 0, st.range, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          }
        }
        if (p1Locked === st) {
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 4, (isNexus ? 42 : 32) + Math.sin(animT * 10) * 2.5, 0, Math.PI * 2); ctx.stroke();
        }
        if (st.target) {
          const isHeroBeam = Boolean(st.target.isHero);
          ctx.strokeStyle = isHeroBeam
            ? (st.team === 'blue' ? 'rgba(56, 189, 248, 0.88)' : 'rgba(255, 46, 99, 0.92)')
            : (st.team === 'blue' ? 'rgba(96, 165, 250, 0.45)' : 'rgba(251, 113, 133, 0.48)');
          ctx.lineWidth = isHeroBeam ? 3.8 : 2.0;
          ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(st.target.x - st.x, st.target.y - st.y); ctx.stroke();
          if (isHeroBeam) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(st.target.x - st.x, st.target.y - st.y); ctx.stroke();
          }
        }

        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.beginPath(); ctx.ellipse(0, 14, isNexus ? 40 : 28, isNexus ? 15 : 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = st.team === 'blue' ? '#e2e8f0' : '#292524';
        ctx.strokeStyle = '#d4b46a'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 4, isNexus ? 34 : 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        if (isStructureAegisProtected(st)) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'; ctx.lineWidth = 3.2; ctx.setLineDash([6, 4]);
          ctx.beginPath(); ctx.arc(0, 4, isNexus ? 43 : 32, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        } else if (st.hp > st.maxHp * 0.5) {
          ctx.strokeStyle = isNexus || st.tier === 'inner' ? 'rgba(250, 204, 21, 0.86)' : 'rgba(250, 204, 21, 0.72)';
          ctx.lineWidth = isNexus ? 3.8 : 3;
          ctx.beginPath(); ctx.arc(0, 4, isNexus ? 39 : 29, 0, Math.PI * 2); ctx.stroke();
        }

        const floatY = Math.sin(animT * 3.5 + (st.team === 'blue' ? 0 : 2)) * 3;
        ctx.fillStyle = st.team === 'blue' ? '#cbd5e1' : '#3f3f46';
        ctx.strokeStyle = '#d4b46a'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(isNexus ? -18 : -12, 4); ctx.lineTo(isNexus ? -11 : -7, isNexus ? -22 : -16);
        ctx.lineTo(isNexus ? 11 : 7, isNexus ? -22 : -16); ctx.lineTo(isNexus ? 18 : 12, 4);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.fillStyle = st.team === 'blue' ? '#38bdf8' : '#f43f5e';
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, (isNexus ? -42 : -33) + floatY);
        ctx.lineTo(isNexus ? 15 : 10, (isNexus ? -23 : -18) + floatY);
        ctx.lineTo(0, (isNexus ? -8 : -5) + floatY);
        ctx.lineTo(isNexus ? -15 : -10, (isNexus ? -23 : -18) + floatY);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        drawSparkleStar(ctx, 0, (isNexus ? -24 : -19) + floatY, isNexus ? 13 : 9, '#ffffff', animT * (isNexus ? 1.5 : -2.2));

        ctx.fillStyle = 'rgba(6, 10, 18, 0.88)';
        ctx.beginPath(); ctx.roundRect(-34, -(isNexus ? 56 : 46), 68, 9, 4); ctx.fill();
        ctx.fillStyle = st.team === 'blue' ? '#38bdf8' : '#fb7185';
        ctx.beginPath(); ctx.roundRect(-33, -(isNexus ? 55 : 45), 66 * (st.hp / st.maxHp), 7, 3); ctx.fill();
        ctx.restore();
      });

      // Zhaskor Live Nightmaric Spawns
      spawns.forEach((sp) => {
        ctx.save();
        if (sp.beamTo) {
          ctx.strokeStyle = sp.mega ? '#f0abfc' : '#c084fc';
          ctx.lineWidth = sp.mega ? 6.5 : 3.5;
          ctx.beginPath(); ctx.moveTo(sp.x, sp.y - 6); ctx.lineTo(sp.beamTo.x, sp.beamTo.y); ctx.stroke();
        }
        ctx.translate(sp.x, sp.y);
        const rad = sp.mega ? 24 : 15;
        ctx.fillStyle = sp.team === 'blue' ? '#7e22ce' : '#881337';
        ctx.strokeStyle = sp.mega ? '#fde047' : '#e9d5ff'; ctx.lineWidth = sp.mega ? 3 : 2;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.ellipse(0, -2, rad * 0.55, rad * 0.34, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3b0764'; ctx.beginPath(); ctx.arc(0, -2, rad * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(-20, -rad - 12, 40, 6);
        ctx.fillStyle = '#c084fc'; ctx.fillRect(-19, -rad - 11, 38 * (sp.hp / sp.maxHp), 4);
        ctx.restore();
      });

      // Armored MLBB Dawn/Chaos Minions + Giant Luminous Dawn Titan!
      minions.forEach((m) => {
        ctx.save();
        const dir = m.team === 'blue' ? 1 : -1;
        if (m.isLordTitan) {
          // Giant Armored Luminous Dawn Titan marching down Mid Lane!
          const stride = Math.sin(animT * 7) * 3;
          ctx.translate(m.x, m.y + stride);
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.beginPath(); ctx.ellipse(0, 26, 30, 11, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = m.team === 'blue' ? '#38bdf8' : '#fb7185'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(0, 24, 34, 13, 0, 0, Math.PI * 2); ctx.stroke();
          if (p1Locked === m) {
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(0, 24, 40, 16, 0, 0, Math.PI * 2); ctx.stroke();
          }
          // Glowing Golden Shoulder Pauldrons
          ctx.fillStyle = m.team === 'blue' ? '#1d4ed8' : '#9f1239';
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.6;
          [-1, 1].forEach((d) => {
            ctx.beginPath(); ctx.roundRect(d * 18 - 10, -14, 20, 22, 6); ctx.fill(); ctx.stroke();
          });
          // Main Titan Armored Core
          ctx.fillStyle = m.team === 'blue' ? '#2563eb' : '#be123c';
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Golden Crown & Siege Warhammer
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(-13, -22); ctx.lineTo(-9, -35); ctx.lineTo(0, -28); ctx.lineTo(9, -35); ctx.lineTo(13, -22);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(dir * 22, 16); ctx.lineTo(dir * 34, -22); ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.roundRect(dir * 26 - 9, -30, 18, 12, 3); ctx.fill(); ctx.stroke();
          drawCuteFace(ctx, 0, 2, { blink: false, mood: 'fierce', scale: 0.78, eyeSpread: 8 });
          // Giant Titan HP Bar
          ctx.fillStyle = 'rgba(0,0,0,0.88)'; ctx.beginPath(); ctx.roundRect(-38, -48, 76, 8.5, 3); ctx.fill();
          ctx.fillStyle = m.team === 'blue' ? '#38bdf8' : '#fb7185';
          ctx.beginPath(); ctx.roundRect(-37, -47, 74 * Math.max(0, m.hp / m.maxHp), 6.5, 2); ctx.fill();
          drawOutlinedCallout(ctx, '👑 DAWN TITAN', 0, -55, '#fef08a', 10.5, 1, 1);
          ctx.restore();
          return;
        }
        if (p1Locked === m) {
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(m.x, m.y + 10, 16, 6.5, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath(); ctx.ellipse(m.x, m.y + 11, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = m.team === 'blue' ? '#2563eb' : '#e11d48';
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.caster ? 10 : 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (m.caster) {
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(m.x + dir * 9, m.y + 8); ctx.lineTo(m.x + dir * 12, m.y - 10); ctx.stroke();
          ctx.fillStyle = m.team === 'blue' ? '#7dd3fc' : '#fda4af';
          ctx.beginPath(); ctx.arc(m.x + dir * 12, m.y - 11, 3.6, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.roundRect(m.x + dir * 8, m.y - 4, 5, 11, 2); ctx.fill();
        }
        drawCuteFace(ctx, m.x, m.y + 1, { blink: false, mood: m.team === 'red' ? 'fierce' : 'happy', scale: 0.46, eyeSpread: 5 });
        ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(m.x - 11, m.y - 17, 22, 3.5);
        ctx.fillStyle = m.team === 'blue' ? '#60a5fa' : '#fb7185';
        ctx.fillRect(m.x - 10.5, m.y - 16.5, 21 * Math.max(0, m.hp / m.maxHp), 2.5);
        ctx.restore();
      });

      // Draw All 4 Hand-Illustrated Iconic MLBB Heroes (sorted by Y for clean 2.5D depth!)
      [...heroes].sort((a, b) => a.y - b.y).forEach((h) => {
        if (h.hp <= 0) return;
        const inBush = bushes.some((b) => Math.hypot((h.x - b.x) / b.rx, (h.y - b.y) / b.ry) <= 1);
        drawMlbbHeroSprite(ctx, h, animT, { inBush, isPlayer: h.id === 'p1', isLockedTarget: p1Locked === h });
      });

      // Projectiles with crisp energy tails!
      shots.forEach((s) => {
        ctx.save();
        ctx.strokeStyle = s.col; ctx.lineWidth = s.r * 1.1; ctx.lineCap = 'round'; ctx.globalAlpha = 0.45;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.04, s.y - s.vy * 0.04); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = s.col;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // Ambient Drifting Golden Land-of-Dawn Fireflies
      ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
      motes.forEach((mo) => {
        const mx = (mo.x + animT * mo.spd) % W;
        const my = mo.y + Math.sin(animT * 1.8 + mo.ph) * 10;
        ctx.beginPath(); ctx.arc(mx, my, 2, 0, Math.PI * 2); ctx.fill();
      });

      rings = rings.filter((rg) => rg.life > 0.04);
      rings.forEach((rg) => {
        rg.life -= dt * 2.1; rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 10);
        drawShockwaveRing(ctx, rg.x, rg.y, rg.r, rg.col, rg.life, 3.6);
      });

      floatNums = floatNums.filter((fn) => fn.life > 0.04);
      floatNums.forEach((fn) => {
        fn.y += fn.vy * dt; fn.vy *= 0.94; fn.life -= dt * 1.15;
        drawOutlinedCallout(ctx, fn.text, fn.x, fn.y, fn.col, fn.size, 1, Math.min(1, fn.life * 1.3));
      });

      // Glowing Twin-Stick Skill-Shot Aim Indicator for ALL Controller Players (P1/P2/P3/P4!)
      for (let si = 0; si < Math.min(4, heroes.length); si++) {
        const hh = heroes[si];
        if (!hh || hh.hp <= 0 || !padAimState[si]?.active) continue;
        const aAng = padAimState[si].ang;
        const aimLen = Math.min(175, Math.max(95, (hh.def.range || 120) * 1.1));
        ctx.save();
        ctx.strokeStyle = si === 0 ? 'rgba(56, 189, 248, 0.85)' : si === 1 ? 'rgba(244, 114, 182, 0.85)' : 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(hh.x, hh.y);
        ctx.lineTo(hh.x + Math.cos(aAng) * aimLen, hh.y + Math.sin(aAng) * aimLen);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(hh.x + Math.cos(aAng) * aimLen, hh.y + Math.sin(aAng) * aimLen, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // === END WORLD-SPACE TRANSFORM -> SCREEN-SPACE HUD ===
        ctx.restore();
      };

      if (mobaSplitOn) {
        const halfW = Math.floor(VIEW_W * 0.5);
        const h1CamX = Math.max(0, Math.min(Math.max(0, W - halfW), (heroes[0]?.x || 0) - halfW * 0.5));
        const h1CamY = isBigMap ? Math.max(0, Math.min(Math.max(0, H - VIEW_H), (heroes[0]?.y || 0) - VIEW_H * 0.5)) : 0;
        const h2CamX = Math.max(0, Math.min(Math.max(0, W - (VIEW_W - halfW)), (heroes[1]?.x || 0) - (VIEW_W - halfW) * 0.5));
        const h2CamY = isBigMap ? Math.max(0, Math.min(Math.max(0, H - VIEW_H), (heroes[1]?.y || 0) - VIEW_H * 0.5)) : 0;
        renderMobaWorldPass(h1CamX, h1CamY, 0, halfW);
        renderMobaWorldPass(h2CamX, h2CamY, halfW, VIEW_W - halfW);
        drawSplitscreenDividerOverlay(ctx, VIEW_W, VIEW_H, {
          mode: 'side',
          p1Label: `P1 ${heroes[0]?.def?.name || 'Hero 1'} (Lv.${heroes[0]?.lvl || 1})`,
          p2Label: `P2 ${heroes[1]?.def?.name || 'Hero 2'} (Lv.${heroes[1]?.lvl || 1})`
        });
        // Crisp Per-Player Splitscreen Skill & Cooldown Dock directly inside Left (P1) & Right (P2) Halves!
        const drawSplitHeroSkillBar = (hero, boxX, boxW, slotIdx) => {
          if (!hero) return;
          const gl = gamepad.getButtonGlyphs ? gamepad.getButtonGlyphs(slotIdx) : { x: 'X', y: 'Y', b: 'B', rb: 'RB', lb: 'LB' };
          const barW = Math.min(boxW - 18, 340);
          const bx = boxX + (boxW - barW) * 0.5;
          const by = VIEW_H - 52;
          ctx.save();
          ctx.fillStyle = 'rgba(10, 8, 22, 0.84)';
          ctx.strokeStyle = slotIdx === 0 ? 'rgba(56,189,248,0.7)' : 'rgba(244,114,182,0.7)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(bx, by, barW, 44, 10);
          ctx.fill();
          ctx.stroke();

          // HP & Mana micro bars across top of card
          const hpP = Math.max(0, Math.min(1, hero.hp / Math.max(1, hero.maxHp)));
          const mpP = Math.max(0, Math.min(1, hero.mp / Math.max(1, hero.maxMp)));
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.fillRect(bx + 8, by + 5, barW - 16, 5);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(bx + 8, by + 5, (barW - 16) * hpP, 5);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(bx + 8, by + 11, (barW - 16) * mpP, 3);

          const pills = [
            { k: gl.x, lbl: 'S1', cd: hero.s1Cd, col: '#38bdf8' },
            { k: gl.y, lbl: 'S2', cd: hero.s2Cd, col: '#c084fc' },
            { k: gl.b, lbl: 'ULT', cd: hero.ultCd, col: '#facc15' },
            { k: gl.rb, lbl: 'FLK', cd: hero.flickerCd, col: '#4ade80' },
            { k: gl.lb, lbl: 'HEAL', cd: hero.regenCd, col: '#34d399' }
          ];
          const pw = (barW - 24) / pills.length;
          pills.forEach((pl, pi) => {
            const px = bx + 10 + pi * (pw + 1);
            const py = by + 17;
            const ready = pl.cd <= 0.05;
            ctx.fillStyle = ready ? 'rgba(30, 41, 59, 0.92)' : 'rgba(15, 10, 24, 0.72)';
            ctx.strokeStyle = ready ? pl.col : 'rgba(148,163,184,0.28)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(px, py, pw - 3, 22, 6);
            ctx.fill();
            ctx.stroke();
            ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = ready ? '#ffffff' : '#94a3b8';
            ctx.fillText(ready ? `[${pl.k}] ${pl.lbl}` : `${Math.ceil(pl.cd)}s`, px + (pw - 3) * 0.5, py + 11.5);
          });
          ctx.restore();
        };
        drawSplitHeroSkillBar(heroes[0], 0, halfW, 0);
        drawSplitHeroSkillBar(heroes[1], halfW, VIEW_W - halfW, 1);
      } else {
        renderMobaWorldPass(isBigMap ? camX : 0, isBigMap ? camY : 0, 0, VIEW_W);
      }

      if (heroes[0].hp <= 0) {
        drawOutlinedCallout(ctx, `⏳ RESPAWNING AT SANCTUARY: ${heroes[0].respawnT.toFixed(1)}s`, VIEW_W / 2, VIEW_H / 2 - 52, '#fef08a', 17, 1, 1);
      }

      // Top-Left Authentic Interactive 1-Lane + Giant Jungle Minimap (Drag Minimap, Drag Screen, or Hold Edges!)
      const mmX = MM_X; const mmY = MM_Y; const mmW = MM_W; const mmH = MM_H;
      const mapPt = (wx, wy) => [mmX + (wx / W) * mmW, mmY + (wy / H) * mmH];
      ctx.save();
      ctx.fillStyle = 'rgba(10, 26, 20, 0.94)';
      ctx.strokeStyle = isScouting ? '#fde047' : 'rgba(212, 180, 106, 0.94)';
      ctx.lineWidth = isScouting ? 2.8 : 2;
      ctx.beginPath(); ctx.roundRect(mmX, mmY, mmW, mmH, 10); ctx.fill(); ctx.stroke();
      // Crystal River + Turtle/Lord River Pits on Minimap
      ctx.fillStyle = 'rgba(34, 211, 238, 0.42)';
      ctx.fillRect(mmX + mmW / 2 - 8, mmY + 3, 16, mmH - 6);
      if (isBigMap) {
        // Subtle Giant North & South Jungle Trail Network on Minimap!
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(138, 126, 98, 0.28)';
        ctx.lineWidth = 2.4;
        BIG_JUNGLE_TRAILS.forEach((pts) => {
          ctx.beginPath();
          pts.forEach(([wx, wy], pi) => {
            const [px, py] = mapPt(wx, wy);
            if (pi === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        });
        ctx.restore();

        // North Turtle & South Lord River Pit rings
        const [tpx, tpy] = mapPt(W / 2, 325);
        const [lpx, lpy] = mapPt(W / 2, H - 325);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.34)';
        ctx.beginPath(); ctx.arc(tpx, tpy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
        ctx.beginPath(); ctx.arc(lpx, lpy, 8.5, 0, Math.PI * 2); ctx.fill();

        // Draw the SINGLE Grand Central Stone Lane ONLY!
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(192, 178, 146, 0.68)';
        ctx.lineWidth = 9.5;
        ctx.beginPath();
        BIG_LANE_PATHS.mid.forEach(([wx, wy], pi) => {
          const [px, py] = mapPt(wx, wy);
          if (pi === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        // Blue & Red Base Plazas
        const [bbx, bby] = mapPt(160, MID_Y);
        const [rbx, rby] = mapPt(W - 160, MID_Y);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.34)'; ctx.beginPath(); ctx.arc(bbx, bby, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.34)'; ctx.beginPath(); ctx.arc(rbx, rby, 9, 0, Math.PI * 2); ctx.fill();
      } else {
        // Compact 1-Lane + Playable North & South Jungle Minimap!
        ctx.fillStyle = 'rgba(176, 164, 134, 0.52)';
        ctx.fillRect(mmX + 6, mmY + mmH * 0.32, mmW - 12, mmH * 0.36);
      }

      // Sculpted Jungle Wall Silhouettes on Minimap (both Phone & Compact!)
      if (jungleWalls.length) {
        ctx.fillStyle = 'rgba(18, 62, 42, 0.94)';
        ctx.strokeStyle = 'rgba(134, 239, 172, 0.36)';
        ctx.lineWidth = 0.8;
        jungleWalls.forEach((w) => {
          const [wx, wy] = mapPt(w.x, w.y);
          const ww = Math.max(2.4, (w.w / W) * mmW);
          const wh = Math.max(2.4, (w.h / H) * mmH);
          ctx.fillRect(wx, wy, ww, wh);
          ctx.strokeRect(wx, wy, ww, wh);
        });
      }

      // Live Minion Waves & Marching Dawn Titan on Minimap
      minions.forEach((m) => {
        if (m.hp <= 0) return;
        const [px, py] = mapPt(m.x, m.y);
        if (m.isLordTitan) {
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = m.team === 'blue' ? '#38bdf8' : '#f43f5e';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = m.team === 'blue' ? 'rgba(96, 165, 250, 0.88)' : 'rgba(251, 113, 133, 0.88)';
          ctx.fillRect(px - 1.4, py - 1.4, 2.8, 2.8);
        }
      });

      // All Live Jungle Camps + Turtle (🐢) & Dawn Lord (👑) Boss Icons!
      jungleCreeps.forEach((cr) => {
        if (cr.hp <= 0) return;
        const [px, py] = mapPt(cr.x, cr.y);
        if (cr.kind === 'turtle' || cr.kind === 'lord') {
          ctx.fillStyle = cr.kind === 'lord' ? 'rgba(234, 179, 8, 0.92)' : 'rgba(16, 185, 129, 0.92)';
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(px, py, isBigMap ? 6.2 : 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = `700 ${isBigMap ? 8.5 : 7}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(cr.kind === 'lord' ? '👑' : '🐢', px, py + 0.5);
        } else {
          ctx.fillStyle =
            cr.kind === 'gold_crab' ? '#fde047'
            : cr.kind === 'exp_crab' ? '#2dd4bf'
            : cr.kind === 'wolf' ? '#c084fc'
            : cr.kind === 'raptor' ? '#4ade80'
            : cr.kind === 'beetle' ? '#67e8f9'
            : cr.kind === 'rockursa' ? '#fb923c'
            : cr.kind === 'blue_buff' ? '#38bdf8' : '#fb923c';
          ctx.beginPath(); ctx.arc(px, py, isBigMap ? 2.8 : 2.3, 0, Math.PI * 2); ctx.fill();
        }
      });

      // All Live Central-Lane Turrets & Nexuses
      Object.values(structures).forEach((st) => {
        if (st.hp <= 0) return;
        const [px, py] = mapPt(st.x, st.y);
        ctx.fillStyle = st.team === 'blue' ? '#38bdf8' : '#f43f5e';
        const sz = st.isNexus ? 7 : 5;
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
        if (st.isNexus) {
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1;
          ctx.strokeRect(px - sz / 2, py - sz / 2, sz, sz);
        }
      });
      spawns.forEach((sp) => {
        const [px, py] = mapPt(sp.x, sp.y);
        ctx.fillStyle = '#c084fc';
        ctx.beginPath(); ctx.arc(px, py, 2.8, 0, Math.PI * 2); ctx.fill();
      });
      heroes.forEach((h, i) => {
        if (h.hp <= 0) return;
        const [px, py] = mapPt(h.x, h.y);
        ctx.fillStyle = i === 0 ? '#fde047' : h.team === 'blue' ? '#34d399' : '#fb7185';
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(px, py, i === 0 ? 4.8 : 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // Crisp Camera Viewport Rectangle on Phone Big Map (glows gold while actively scouting!)
      if (isBigMap) {
        const vx = mmX + (camX / W) * mmW;
        const vy = mmY + (camY / H) * mmH;
        const vw = (VIEW_W / W) * mmW;
        const vh = (VIEW_H / H) * mmH;
        ctx.fillStyle = isScouting ? 'rgba(253, 224, 71, 0.16)' : 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(vx, vy, vw, vh);
        ctx.strokeStyle = isScouting ? '#fde047' : 'rgba(255, 255, 255, 0.94)';
        ctx.lineWidth = isScouting ? 2 : 1.5;
        ctx.strokeRect(vx, vy, vw, vh);
        if (isScouting) {
          const cxDot = vx + vw * 0.5;
          const cyDot = vy + vh * 0.5;
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(cxDot, cyDot, 3, 0, Math.PI * 2); ctx.fill();
        }
        // Tiny helpful scroll cue directly below the Top-Left minimap
        ctx.fillStyle = 'rgba(10, 18, 28, 0.78)';
        ctx.beginPath(); ctx.roundRect(mmX, mmY + mmH + 4, 152, 16, 8); ctx.fill();
        ctx.fillStyle = isScouting ? '#fde047' : '#cbd5e1';
        ctx.font = '800 8.8px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isScouting ? '👁️ RELEASE TO RETURN' : '🗺️ MINIMAP / TOP DRAG', mmX + 76, mmY + mmH + 12.5);
      }
      ctx.restore();

      // Glowing Edge-Scroll Directional Chevrons when actively scouting at Screen Edges!
      if (isBigMap && isScouting) {
        ctx.save();
        const pulse = 0.65 + Math.sin(animT * 12) * 0.35;
        ctx.globalAlpha = pulse;
        if (mapPan.edgeVx < 0 && camX > 2) drawOutlinedCallout(ctx, '◀◀', 28, VIEW_H / 2, '#fde047', 22, 1, 1);
        if (mapPan.edgeVx > 0 && camX < W - VIEW_W - 2) drawOutlinedCallout(ctx, '▶▶', VIEW_W - 28, VIEW_H / 2, '#fde047', 22, 1, 1);
        if (mapPan.edgeVy < 0 && camY > 2) drawOutlinedCallout(ctx, '▲▲', VIEW_W / 2, 34, '#fde047', 20, 1, 1);
        if (mapPan.edgeVy > 0 && camY < H - VIEW_H - 2) drawOutlinedCallout(ctx, '▼▼', VIEW_W / 2, VIEW_H - 24, '#fde047', 20, 1, 1);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(14, 18, 36, 0.86)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 148, 52, 296, 26, 13); ctx.fill(); ctx.stroke();
        drawOutlinedCallout(ctx, mapPan.mode === 'edge' ? '👁️ EDGE SCROLLING · RELEASE TO RETURN' : '👁️ SCOUTING MAP · RELEASE TO RETURN', VIEW_W / 2, 69, '#fef08a', 10.5, 1, 1);
        ctx.restore();
      }

      // Center MLBB Announcer Banner
      if (announcerBanner.life > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, announcerBanner.life * 1.4);
        ctx.fillStyle = 'rgba(14, 18, 36, 0.88)';
        ctx.strokeStyle = announcerBanner.col; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 240, 64, 480, 50, 25); ctx.fill(); ctx.stroke();
        drawOutlinedCallout(ctx, announcerBanner.text, VIEW_W / 2, 82, announcerBanner.col, 15.5, 1, 1);
        if (announcerBanner.sub) {
          ctx.fillStyle = '#f1f5f9'; ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(announcerBanner.sub, VIEW_W / 2, 101);
        }
        ctx.restore();
      }

      if (paused) {
        drawCanvasOverlayMessage(ctx, VIEW_W, VIEW_H, {
          title: `⏸ ${mobaBrandTitle.toUpperCase()} PAUSED`,
          subtitle: 'Tap [≡ Menu] to Resume, Switch Hero, or Exit',
          accent: '#fde047'
        });
      }
      } catch (err) {
        console.error('[Mobile Velvet Legends] frame error:', err);
      }

      if (!finished && !nexusFallTriggered && canvas && canvas.isConnected) {
        raf = requestAnimationFrame(frame);
      }
    }

    raf = requestAnimationFrame(frame);
    activeMobaCleanup = () => {
      finished = true;
      try { mobaHype.destroy(); } catch {}
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      stageEl.removeEventListener('pointerdown', onStagePointerDown);
      stageEl.removeEventListener('pointermove', onStagePointerMove);
      stageEl.removeEventListener('pointerup', onStagePointerUp);
      stageEl.removeEventListener('pointercancel', onStagePointerUp);
      stageEl.removeEventListener('lostpointercapture', resetMapPan);
      window.removeEventListener('pointerup', onStagePointerUp);
      window.removeEventListener('pointercancel', onStagePointerUp);
      window.removeEventListener('blur', resetMapPan);
      unsubRemoteMoba();
      mlbbHud.destroy();
      unbindQol();
      releaseGameOrientation();
    };
  }

  if (opts.requeue) {
    const pickConcreteMoba = (id, avoidIds = []) => {
      if (id !== 'random') {
        const f = MOBA_HERO_ROSTER.find((h) => h.id === id);
        if (f) return f;
      }
      const pool = MOBA_HERO_ROSTER.filter((h) => !avoidIds.includes(h.id));
      const src = pool.length ? pool : MOBA_HERO_ROSTER;
      return src[Math.floor(Math.random() * src.length)] || MOBA_HERO_ROSTER[0];
    };
    const p1Def = pickConcreteMoba(lastPickedHeroId, [lastRolledMobaP1]);
    const p2Def = pickConcreteMoba(lastPickedAllyId, [p1Def.id, lastRolledMobaP2]);
    lastRolledMobaP1 = p1Def.id;
    lastRolledMobaP2 = p2Def.id;
    ensureMobaPreviewEnemies(p1Def.id, p2Def.id, { forceReroll: true });
    startMobaBattle(p1Def, p2Def);
    return;
  }
  renderHeroSelect();
}
