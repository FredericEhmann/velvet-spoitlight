// Velvet & Spotlight — 🧬🦂 STARCRAFT 2: ZERG vs ZERG 2v2 SWARM RTS!
// Built specifically for PC Keyboard + Mouse with authentic SC2 Grid Hotkeys:
//   [Q W E R T] / [A S D F G] / [Z X C V B]
// Features:
//   • 2400×1680 2v2 ZvZ Arena with 4 Main Bases, 4 Naturals, 2 Rich Gold Thirds & 2 Xel'Naga Watchtowers
//   • Dynamic Spreading Purple Zerg Creep (+30% Zerg ground speed, required for non-Hatchery structures)
//   • Full Authentic SC2 Zerg Tech Tree & Macro:
//       - Hatchery (pre-bound to Group 4) -> Auto-Larva, Queen, Lair, Metabolic Boost (Ling Speed), Rally
//       - Larva Morphing: [Q] Drone, [W] Overlord (+8 Sup), [E] Zergling ×2, [R] Roach, [T] Hydra, [A] Muta, [S] Ultra
//       - Iconic ZvZ Baneling Morph ([A] on Zerglings -> AoE acid blast +bonus vs Light!)
//       - Queen Macro: [Z] Inject Larva (+3 Larva!), [X] Spawn Creep Tumor, [C] Transfuse (+75 HP)
//       - Drone Build Grid: [Z] Basic (Hatch/Extractor/Pool/Evo/Spine/Spore) & [X] Tech (Roach/Bane/Hydra/Spire/Ultra)
//       - Evo Chamber Upgrades: +1/+2/+3 Melee, Missile & Carapace!
//   • Pro SC2 Controls: Left-Click / Drag Box / Double-Click / Shift+Click, Right-Click Smart Context,
//       Control Groups 1–9 (Ctrl assign / Shift add / Double-tap jump), F1 Idle Drone, F2 All Army,
//       Space/Backspace Cycle Hatcheries, Tab Subgroup Cycle, Arrow Keys + Edge-Pan + Middle-Drag + Minimap!
//   • Smart 2v2 AI Zerg Teammate (responds to Attack/Defend pings & defends your base!) vs 2 Evil Zerg Rivals!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { isPhoneOrTouchGameplay } from '../engine/mobileTouchHud.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml,
  safeFrameDt
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { drawSplitscreenDividerOverlay, isXboxSplitscreenActive, readXboxSplitPad } from '../engine/xboxSplitscreen.js';
import { CHARACTERS } from '../data/characters.js';
import { RTS_RACES, getRtsRace, getRaceUnitInfo, getRaceBldgInfo } from '../data/rtsRaces.js';
import {
  RTS_STORY_MISSIONS,
  computeMissionReplayScale,
  getRtsStoryMissionById
} from '../data/rtsStoryMissions.js';
import {
  RTS_ALTAR_NAMES,
  getRtsHeroDef,
  getRtsHeroesForRace,
  isRtsCustomHeroId,
  pickRandomRtsHeroSquad
} from '../data/rtsHeroes.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import {
  clearActiveMatchMmrBanner,
  getArenaAiProfile,
  getMatchStreak,
  recordMatchStreakOutcome,
  rollDynamicOpponentMmr,
  setActiveMatchMmrBanner
} from '../engine/teamArenaMmr.js';
import {
  announceAiHeroPickFlirt,
  announceAiLobbyFlirt,
  announceAiMatchStartFlirt,
  createAllyHypeSession,
  renderAiFlirtBannerCardHtml,
  showAllyFlirtToast,
  showOpponentReactionToast
} from '../engine/allyHypeAnnouncer.js';
import { VOICE_PRIORITY } from '../engine/voice.js';
import { getActiveAiCompanion, getActivePartyContext, getRolledRandomAiAlly, isFlirtAllowedForCharacter, isRandomAiAllyMode, onAiCompanionChange, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';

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

function distSq(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return dx * dx + dy * dy;
}

function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

// =========================================================================
// 1. WORLD CONSTANTS, FACTIONS, UNIT & STRUCTURE DEFINITIONS (EPIC 5800×4200 CO-OP RTS)
// =========================================================================
const WORLD_W = 5800;
const WORLD_H = 4200;
const VIEW_W = 1000;
const VIEW_H = 520;
const MINIMAP_W = 186;
const MINIMAP_H = 135;

const CREEP_CELL = 50;
const CREEP_COLS = Math.ceil(WORLD_W / CREEP_CELL); // 116
const CREEP_ROWS = Math.ceil(WORLD_H / CREEP_CELL); // 84

const FOG_CELL = 50;
const FOG_COLS = Math.ceil(WORLD_W / FOG_CELL); // 116
const FOG_ROWS = Math.ceil(WORLD_H / FOG_CELL); // 84

const NAV_CELL = 100;
const NAV_COLS = Math.ceil(WORLD_W / NAV_CELL); // 58
const NAV_ROWS = Math.ceil(WORLD_H / NAV_CELL); // 42

const BLUE_TEAM_GATE = { x: 1300, y: 3110 };
const RED_TEAM_GATE = { x: 4500, y: 1090 };
const TURRET_HOME_FULL_DIST = 820;
const HOME_DEFENSE_ZONE_DIST = 820;
const TURRET_PROXY_MAX_DIST = 2400;

const MAX_SUPPLY_CAP = 200;

const PLAYER_META = [
  { id: 0, team: 0, name: 'Your Swarm', short: 'YOU', color: '#22d3ee', dark: '#0e7490', accent: '#a5f3fc', isHuman: true },
  { id: 1, team: 0, name: 'Ally Swarm', short: 'ALLY', color: '#fbbf24', dark: '#b45309', accent: '#fef08a', isHuman: false },
  { id: 2, team: 1, name: 'Crimson Brood', short: 'RED', color: '#f43f5e', dark: '#9f1239', accent: '#fda4af', isHuman: false },
  { id: 3, team: 1, name: 'Violet Brood', short: 'PURP', color: '#c084fc', dark: '#6b21a8', accent: '#f3e8ff', isHuman: false }
];

const NEUTRAL_META = { id: -1, team: 2, name: 'Neutral Creeps', short: 'CREEP', color: '#f59e0b', dark: '#78350f', accent: '#fde68a', isHuman: false };
function getPlayerMeta(owner) {
  return PLAYER_META[owner] || NEUTRAL_META;
}

const WC3_SHOP_NAMES = {
  human: 'Arcane Vault',
  orc: 'Voodoo Lounge',
  nightelf: 'Ancient of Wonders',
  undead: 'Tomb of Relics'
};

const WC3_SHOP_ITEMS = [
  { id: 'heal_potion', key: 'q', icon: '🧪', name: 'Potion of Healing', short: 'HealPot', cost: 100, desc: 'Restores +185 HP to your Hero immediately!' },
  { id: 'heal_scroll', key: 'w', icon: '📜', name: 'Scroll of Healing', short: 'HealScrl', cost: 150, desc: 'Restores +125 HP to your Hero & ALL allied units within 270px!' },
  { id: 'town_portal', key: 'e', icon: '🌀', name: 'Scroll of Town Portal', short: 'TownPrtl', cost: 200, desc: 'Channels 2.2s blue portal teleporting Hero & nearby army safely home!' },
  { id: 'dust',        key: 'r', icon: '✨', name: 'Dust of Appearance', short: 'DustRev', cost: 60, desc: 'Reveals all invisible Night Elf Shadowmeld & Wind Walk foes in 320px for 12s!' }
];

const UNIT_DEFS = {
  larva: {
    id: 'larva', name: 'Larva', icon: '🐛', min: 0, gas: 0, sup: 0, time: 0,
    hp: 25, armor: 10, radius: 7, speed: 24, range: 0, dmg: 0, cd: 1,
    vision: 130, flying: false, light: true, combat: false, atkType: 'none', targets: 'none',
    priority: 10
  },
  egg: {
    id: 'egg', name: 'Zerg Egg', icon: '🥚', min: 0, gas: 0, sup: 0, time: 0,
    hp: 200, armor: 10, radius: 11, speed: 0, range: 0, dmg: 0, cd: 1,
    vision: 130, flying: false, light: false, combat: false, atkType: 'none', targets: 'none',
    priority: 15
  },
  drone: {
    id: 'drone', name: 'Drone', icon: '🪲', min: 50, gas: 0, sup: 1, time: 10,
    hp: 40, armor: 0, radius: 11, speed: 122, range: 22, dmg: 5, cd: 1.05,
    vision: 210, flying: false, light: true, combat: false, worker: true, atkType: 'melee', targets: 'ground',
    priority: 30, desc: 'Harvests Minerals & Gas. Morphs into Zerg structures.'
  },
  overlord: {
    id: 'overlord', name: 'Overlord', icon: '🎈', min: 100, gas: 0, sup: 0, supGain: 8, time: 14,
    hp: 200, armor: 0, radius: 18, speed: 74, range: 0, dmg: 0, cd: 1,
    vision: 330, flying: true, light: false, combat: false, atkType: 'none', targets: 'none',
    priority: 25, desc: 'Provides +8 Supply & wide aerial vision.'
  },
  queen: {
    id: 'queen', name: 'Queen', icon: '👑', min: 150, gas: 0, sup: 2, time: 20,
    hp: 175, armor: 1, radius: 16, speed: 78, creepSpeed: 150, range: 145, airRange: 185,
    dmg: 10, airDmg: 12, cd: 0.78, vision: 250, flying: false, light: false, combat: true, isQueen: true,
    maxEnergy: 200, startEnergy: 35, energyRegen: 0.9, atkType: 'missile', targets: 'both',
    priority: 75, desc: 'Macro & anti-air caster: Creep Tumor [Y], Inject Larva [X], Transfuse [C].'
  },
  hero2: {
    id: 'hero2', name: 'Altar Hero', icon: '⚔️', min: 230, gas: 85, sup: 4, time: 16,
    req: 'altar', hp: 360, armor: 3, radius: 17, speed: 160, range: 30,
    dmg: 26, cleave: 36, cd: 0.76, vision: 270, flying: false, light: false, combat: true, isHero: true,
    maxEnergy: 220, startEnergy: 95, energyRegen: 1.4, atkType: 'melee', targets: 'ground',
    priority: 96, desc: 'Warcraft 3 Altar Champion — levels up from combat XP and revives at the Altar!'
  },
  zergling: {
    id: 'zergling', name: 'Zergling', icon: '🦂', min: 50, gas: 0, sup: 1, count: 2, time: 11,
    req: 'spawning_pool', hp: 35, armor: 0, radius: 9, speed: 158, speedBoosted: 214, range: 18,
    dmg: 6, cd: 0.54, vision: 215, flying: false, light: true, combat: true, atkType: 'melee', targets: 'ground',
    priority: 85, desc: 'Hatches 2 fast melee Swarmlings! Morphs into Baneling [A].'
  },
  baneling: {
    id: 'baneling', name: 'Baneling', icon: '🟢', min: 25, gas: 25, sup: 0, time: 5.5,
    req: 'baneling_nest', hp: 30, armor: 0, radius: 10, speed: 146, speedBoosted: 196, range: 22,
    dmg: 22, bonusLight: 18, splash: 80, cd: 0.2, vision: 200, flying: false, light: false, combat: true,
    suicide: true, atkType: 'melee', targets: 'ground',
    priority: 95, desc: 'Volatile acid roller! Explodes in huge AoE (+bonus vs Light Lings/Drones).'
  },
  roach: {
    id: 'roach', name: 'Roach', icon: '🪳', min: 75, gas: 25, sup: 2, time: 13,
    req: 'roach_warren', hp: 145, armor: 1, radius: 14, speed: 116, range: 125,
    dmg: 16, cd: 1.15, vision: 225, flying: false, light: false, armored: true, combat: true,
    regen: 3.2, atkType: 'missile', targets: 'ground',
    priority: 80, desc: 'Armored acid-spitter with tough carapace & rapid regeneration.'
  },
  hydralisk: {
    id: 'hydralisk', name: 'Hydralisk', icon: '🐍', min: 100, gas: 50, sup: 2, time: 15,
    req: 'hydralisk_den', hp: 90, armor: 0, radius: 13, speed: 122, range: 180,
    dmg: 13, cd: 0.56, vision: 245, flying: false, light: true, combat: true,
    atkType: 'missile', targets: 'both',
    priority: 82, desc: 'High-DPS anti-ground & anti-air needle spine shooter.'
  },
  mutalisk: {
    id: 'mutalisk', name: 'Mutalisk', icon: '🦇', min: 100, gas: 100, sup: 2, time: 16,
    req: 'spire', hp: 120, armor: 0, radius: 15, speed: 168, range: 135,
    dmg: 11, bounces: 3, cd: 0.95, vision: 280, flying: true, light: true, combat: true,
    regen: 2.5, atkType: 'missile', targets: 'both',
    priority: 90, desc: 'Fast flying harasser! Glaive Wurm bounces up to 3 enemies.'
  },
  ultralisk: {
    id: 'ultralisk', name: 'Ultralisk', icon: '🦏', min: 300, gas: 200, sup: 6, time: 24,
    req: 'ultralisk_cavern', hp: 500, armor: 3, radius: 24, speed: 126, range: 36,
    dmg: 36, cleave: 68, cd: 0.78, vision: 250, flying: false, light: false, armored: true, combat: true,
    atkType: 'melee', targets: 'ground',
    priority: 88, desc: 'Colossal armored juggernaut with sweeping Kaiser Blade cleave!'
  },
  creep_troll: {
    id: 'creep_troll', name: 'Forest Troll', icon: '🏹', min: 0, gas: 0, sup: 0, time: 0,
    hp: 155, armor: 1, radius: 12, speed: 118, range: 170, dmg: 13, cd: 1.05,
    vision: 210, flying: false, light: true, combat: true, atkType: 'missile', targets: 'both', projKind: 'spear',
    priority: 40, desc: 'Neutral Warcraft 3 Creep — sleeps at Night; awards Gold & Hero XP!'
  },
  creep_ogre: {
    id: 'creep_ogre', name: 'Ogre Warrior', icon: '👹', min: 0, gas: 0, sup: 0, time: 0,
    hp: 265, armor: 2, radius: 16, speed: 112, range: 26, dmg: 19, cd: 0.96,
    vision: 210, flying: false, light: false, combat: true, atkType: 'melee', targets: 'ground',
    priority: 42, desc: 'Neutral Warcraft 3 Creep — sleeps at Night; awards Gold & Hero XP!'
  },
  creep_golem: {
    id: 'creep_golem', name: 'Granite Golem', icon: '🗿', min: 0, gas: 0, sup: 0, time: 0,
    hp: 460, armor: 4, radius: 21, speed: 96, range: 32, dmg: 29, cleave: 42, cd: 1.05,
    vision: 220, flying: false, light: false, armored: true, combat: true, atkType: 'melee', targets: 'ground',
    priority: 45, desc: 'Boss Neutral Creep — drops a Hero Tome / Consumable Item + big Gold & XP!'
  }
};

const BLDG_DEFS = {
  hatchery: {
    id: 'hatchery', name: 'Hatchery', icon: '🏛️', min: 300, gas: 0, time: 26,
    hp: 1500, armor: 1, radius: 48, supGain: 6, creepRadius: 305, needsCreep: false,
    vision: 300, isTownHall: true, priority: 50,
    desc: 'Swarm core (+6 Supply). Spawns Larva, trains Queens & spreads Creep.'
  },
  lair: {
    id: 'lair', name: 'Lair', icon: '👑🏛️', min: 150, gas: 100, time: 22,
    hp: 2000, armor: 1, radius: 50, supGain: 6, creepRadius: 345, needsCreep: false,
    vision: 330, isTownHall: true, isLair: true, priority: 52,
    desc: 'Tier 2 Hive core. Unlocks Hydralisk Den, Spire & Ultralisk Cavern!'
  },
  altar: {
    id: 'altar', name: 'Hero Altar', icon: '👑', min: 180, gas: 50, time: 13,
    hp: 920, armor: 2, radius: 34, needsCreep: true, vision: 250, isAltar: true, priority: 49,
    desc: 'Warcraft 3 Hero Altar: Summons & Revives legendary Heroes (gain XP & Levels in battle!).'
  },
  supply_depot: {
    id: 'supply_depot', name: 'Supply Depot', icon: '🏗️', min: 100, gas: 0, time: 10,
    hp: 420, armor: 1, radius: 23, supGain: 8, needsCreep: true, vision: 225, priority: 42,
    desc: 'Provides +8 Supply! (Pylon powers Protoss buildings; Burrow/Ziggurat defend; Moon Well heals!)'
  },
  extractor: {
    id: 'extractor', name: 'Extractor', icon: '☢️', min: 25, gas: 0, time: 11,
    hp: 500, armor: 1, radius: 26, needsCreep: false, onGeyser: true,
    vision: 200, priority: 40,
    desc: 'Snaps onto a Vespene Geyser so Drones can harvest green Gas.'
  },
  spawning_pool: {
    id: 'spawning_pool', name: 'Spawning Pool', icon: '🧪', min: 200, gas: 0, time: 18,
    hp: 1000, armor: 1, radius: 34, needsCreep: true, vision: 220, priority: 46,
    desc: 'Unlocks Zerglings, Queens, Crawlers, Roach Warren, Baneling Nest & Lair!'
  },
  evolution_chamber: {
    id: 'evolution_chamber', name: 'Evolution Chamber', icon: '🧬', min: 75, gas: 0, time: 14,
    hp: 750, armor: 1, radius: 32, needsCreep: true, vision: 210, priority: 45,
    desc: 'Researches +1/+2/+3 Melee, Missile & Carapace upgrades.'
  },
  spine_crawler: {
    id: 'spine_crawler', name: 'Spine Crawler', icon: '🌵', min: 100, gas: 0, time: 16,
    req: 'spawning_pool', hp: 520, armor: 4, radius: 24, needsCreep: true, vision: 285,
    range: 245, dmg: 42, cd: 0.92, targets: 'ground', priority: 44,
    desc: 'Fortified defensive ground turret! High HP, heavy armor & devastating defensive strikes.'
  },
  spore_crawler: {
    id: 'spore_crawler', name: 'Spore Crawler', icon: '🍄', min: 75, gas: 0, time: 13,
    req: 'spawning_pool', hp: 580, armor: 3, radius: 24, needsCreep: true, vision: 310,
    range: 255, dmg: 34, cd: 0.56, targets: 'air', priority: 44,
    desc: 'Fortified anti-air defense turret! Shreds Mutalisks, Banshees, Void Rays & Dragons.'
  },
  roach_warren: {
    id: 'roach_warren', name: 'Roach Warren', icon: '🕳️', min: 150, gas: 0, time: 16,
    req: 'spawning_pool', hp: 850, armor: 1, radius: 32, needsCreep: true, vision: 210, priority: 45,
    desc: 'Unlocks armored Roaches from Larva [R].'
  },
  baneling_nest: {
    id: 'baneling_nest', name: 'Baneling Nest', icon: '💚', min: 100, gas: 50, time: 16,
    req: 'spawning_pool', hp: 850, armor: 1, radius: 30, needsCreep: true, vision: 210, priority: 45,
    desc: 'Unlocks Zergling → Baneling [A] acid-bomb morph!'
  },
  hydralisk_den: {
    id: 'hydralisk_den', name: 'Hydralisk Den', icon: '🐍', min: 100, gas: 100, time: 18,
    req: 'lair', hp: 850, armor: 1, radius: 32, needsCreep: true, vision: 210, priority: 45,
    desc: 'Requires Lair. Unlocks high-DPS Hydralisks from Larva [T].'
  },
  spire: {
    id: 'spire', name: 'Spire', icon: '🗼', min: 200, gas: 200, time: 24,
    req: 'lair', hp: 850, armor: 1, radius: 32, needsCreep: true, vision: 220, priority: 45,
    desc: 'Requires Lair. Unlocks flying Mutalisks from Larva [A].'
  },
  ultralisk_cavern: {
    id: 'ultralisk_cavern', name: 'Ultralisk Cavern', icon: '🦴', min: 150, gas: 200, time: 22,
    req: 'lair', hp: 850, armor: 1, radius: 36, needsCreep: true, vision: 220, priority: 45,
    desc: 'Requires Lair. Unlocks colossal cleave Ultralisks from Larva [S].'
  },
  creep_tumor: {
    id: 'creep_tumor', name: 'Creep Tumor', icon: '🟣', min: 0, gas: 0, time: 4,
    hp: 50, armor: 0, radius: 11, creepRadius: 250, needsCreep: true, vision: 215, priority: 20,
    desc: 'Spreads Zerg Creep (+30% speed) & can spawn 1 child Tumor [Z]!'
  }
};

const UPGRADE_DEFS = {
  ling_speed: {
    id: 'ling_speed', name: 'Metabolic Boost', short: 'Ling Speed', icon: '⚡',
    min: 100, gas: 100, time: 24, maxLv: 1, req: 'spawning_pool',
    desc: 'Boosts Zergling & Baneling speed by +35%!'
  },
  melee: {
    id: 'melee', name: 'Melee Attacks', short: 'Melee', icon: '🗡️',
    costs: [[100, 100], [150, 150], [200, 200]], time: 26, maxLv: 3,
    desc: '+1 Melee dmg for Zerglings, Banelings & Ultralisks.'
  },
  missile: {
    id: 'missile', name: 'Missile Attacks', short: 'Missile', icon: '🧪',
    costs: [[100, 100], [150, 150], [200, 200]], time: 26, maxLv: 3,
    desc: '+1.5 Ranged dmg for Roaches, Hydralisks, Mutas & Queens.'
  },
  carapace: {
    id: 'carapace', name: 'Ground Carapace', short: 'Armor', icon: '🛡️',
    costs: [[150, 150], [225, 225], [300, 300]], time: 28, maxLv: 3,
    desc: '+1 Armor for ALL Zerg units!'
  }
};

// Epic Expanded 5800×4200 2v2 Shared-Fortress Ladder Map:
// • Teammates start TOGETHER inside a shared cliff-walled Twin Fortress with ONE defensible Main Entrance Choke!
// • 4 Paired Naturals right outside each team's Gate, 4 Wing Thirds, 4 Contested High-Yield Rich Gold Bases,
// • 4 Xel'Naga Watchtowers & 10 Mobile-Legends-Style Respawning Jungle Hero-Leveling Creep Camps!
const BASE_SITES = [
  // BLUE TEAM SHARED TWIN FORTRESS (Southwest Plateau — ONE shared Main Gate at 1300, 3110!)
  { id: 'bl_main', label: 'SW Fortress (You)', x: 560, y: 3560, ownerStart: 0, mineralArc: Math.PI * 0.85, geyserAngles: [Math.PI * 0.50, Math.PI * 1.22], rich: false },
  { id: 'bl_ally', label: 'SW Fortress (Ally)', x: 1140, y: 3680, ownerStart: 1, mineralArc: Math.PI * 0.42, geyserAngles: [Math.PI * 0.08, Math.PI * 0.78], rich: false },
  // RED TEAM SHARED TWIN FORTRESS (Northeast Plateau — Exact 180° Mirror, ONE shared Main Gate at 4500, 1090!)
  { id: 'tr_main', label: 'NE Fortress (Crimson)', x: 5240, y: 640, ownerStart: 2, mineralArc: Math.PI * 1.85, geyserAngles: [Math.PI * 1.50, Math.PI * 0.22], rich: false },
  { id: 'tr_ally', label: 'NE Fortress (Violet)', x: 4660, y: 520, ownerStart: 3, mineralArc: Math.PI * 1.42, geyserAngles: [Math.PI * 1.08, Math.PI * 1.78], rich: false },

  // 4 Paired Natural Expansions (directly outside each team's Shared Main Gate!)
  { id: 'bl_nat', label: 'SW North Natural', x: 1240, y: 2460, ownerStart: -1, naturalFor: 0, mineralArc: Math.PI * 0.88, geyserAngles: [Math.PI * 0.52, Math.PI * 1.22], rich: false },
  { id: 'bl_ally_nat', label: 'SW East Natural', x: 2280, y: 3580, ownerStart: -1, naturalFor: 1, mineralArc: Math.PI * 0.52, geyserAngles: [Math.PI * 0.16, Math.PI * 0.88], rich: false },
  { id: 'tr_nat', label: 'NE South Natural', x: 4560, y: 1740, ownerStart: -1, naturalFor: 2, mineralArc: Math.PI * 1.88, geyserAngles: [Math.PI * 1.52, Math.PI * 0.22], rich: false },
  { id: 'tr_ally_nat', label: 'NE West Natural', x: 3520, y: 620, ownerStart: -1, naturalFor: 3, mineralArc: Math.PI * 1.52, geyserAngles: [Math.PI * 1.16, Math.PI * 1.88], rich: false },

  // 4 Outer Wing Third Expansions
  { id: 'w_third', label: 'West Valley Third', x: 560, y: 1980, ownerStart: -1, thirdFor: 0, mineralArc: Math.PI * 0.96, geyserAngles: [Math.PI * 0.62, Math.PI * 1.32], rich: false },
  { id: 's_third', label: 'South Ridge Third', x: 3340, y: 3680, ownerStart: -1, thirdFor: 1, mineralArc: Math.PI * 0.50, geyserAngles: [Math.PI * 0.16, Math.PI * 0.84], rich: false },
  { id: 'e_third', label: 'East Valley Third', x: 5240, y: 2220, ownerStart: -1, thirdFor: 2, mineralArc: Math.PI * 1.96, geyserAngles: [Math.PI * 1.62, Math.PI * 0.32], rich: false },
  { id: 'n_third', label: 'North Ridge Third', x: 2460, y: 520, ownerStart: -1, thirdFor: 3, mineralArc: Math.PI * 1.50, geyserAngles: [Math.PI * 1.16, Math.PI * 1.84], rich: false },

  // 4 Contested High-Yield Rich Gold Expansions!
  { id: 'nw_gold', label: 'NW Corner Rich Gold', x: 780, y: 740, ownerStart: -1, mineralArc: Math.PI * 1.25, geyserAngles: [Math.PI * 0.90, Math.PI * 1.60], rich: true },
  { id: 'se_gold', label: 'SE Corner Rich Gold', x: 5020, y: 3460, ownerStart: -1, mineralArc: Math.PI * 0.25, geyserAngles: [Math.PI * 1.90, Math.PI * 0.60], rich: true },
  { id: 'mid_nw_gold', label: 'NW Canyon Rich Gold', x: 2100, y: 1480, ownerStart: -1, mineralArc: Math.PI * 1.15, geyserAngles: [Math.PI * 0.80, Math.PI * 1.50], rich: true },
  { id: 'mid_se_gold', label: 'SE Canyon Rich Gold', x: 3700, y: 2720, ownerStart: -1, mineralArc: Math.PI * 0.15, geyserAngles: [Math.PI * 1.80, Math.PI * 0.50], rich: true }
];

const WATCHTOWERS = [
  { id: 'wt_nw', label: 'NW High Xel\'Naga Tower', x: 1760, y: 1080, radius: 22, captureRadius: 118, visionRadius: 520 },
  { id: 'wt_se', label: 'SE High Xel\'Naga Tower', x: 4040, y: 3120, radius: 22, captureRadius: 118, visionRadius: 520 },
  { id: 'wt_sw_mid', label: 'SW Crossing Xel\'Naga Tower', x: 2160, y: 2560, radius: 22, captureRadius: 118, visionRadius: 500 },
  { id: 'wt_ne_mid', label: 'NE Crossing Xel\'Naga Tower', x: 3640, y: 1640, radius: 22, captureRadius: 118, visionRadius: 500 }
];

// 10 Mobile-Legends-Style Respawning Jungle Creep Camps (ALL 7 SC2 & WC3 Races — Hero Leveling, Gold/Minerals & Tomes!)
const JUNGLE_CREEP_CAMP_SPECS = [
  // Blue Side Safe Jungle (fast 45s respawn — right outside Blue's Shared Main Gate!)
  { id: 'camp_b_west', label: 'SW Forest Camp', x: 680, y: 2580, tier: 'small', respawnSec: 45 },
  { id: 'camp_b_east', label: 'SE Gate Camp', x: 2260, y: 3040, tier: 'small', respawnSec: 45 },
  // Red Side Safe Jungle (exact 180° mirror!)
  { id: 'camp_r_east', label: 'NE Forest Camp', x: 5120, y: 1620, tier: 'small', respawnSec: 45 },
  { id: 'camp_r_west', label: 'NW Gate Camp', x: 3540, y: 1160, tier: 'small', respawnSec: 45 },
  // Mid-Lane Jungle Buff Camps (60s respawn — drops Potions / Scroll / Tome!)
  { id: 'camp_nw_buff', label: 'NW Buff Warlord', x: 1220, y: 960, tier: 'medium', respawnSec: 60 },
  { id: 'camp_se_buff', label: 'SE Buff Warlord', x: 4580, y: 3240, tier: 'medium', respawnSec: 60 },
  { id: 'camp_w_mid', label: 'West Jungle Camp', x: 1080, y: 1860, tier: 'medium', respawnSec: 60 },
  { id: 'camp_e_mid', label: 'East Jungle Camp', x: 4720, y: 2340, tier: 'medium', respawnSec: 60 },
  // 2 Contested Central Boss Golem Camps (85s respawn — massive Hero XP, Bounty & guaranteed Power Drop!)
  { id: 'camp_boss_north', label: 'North Ancient Golem Boss', x: 3080, y: 1620, tier: 'boss', respawnSec: 85 },
  { id: 'camp_boss_south', label: 'South Ancient Golem Boss', x: 2720, y: 2580, tier: 'boss', respawnSec: 85 }
];

// Cliff-Walled Shared Team Fortresses (ONE defensible Main Entrance each!) + Sculpted 3-Lane Canyon Spine!
const TERRAIN_ROCKS = [
  // BLUE SHARED TWIN FORTRESS NORTH WALL (seals NW border up to West Gatepost at 1050, 3020)
  { x: 180, y: 3100, r: 85 }, { x: 380, y: 3060, r: 84 }, { x: 580, y: 3040, r: 84 },
  { x: 780, y: 3020, r: 84 }, { x: 1050, y: 3020, r: 80 },
  // BLUE SHARED TWIN FORTRESS EAST WALL (starts at East Gatepost 1550, 3200 → seals South border!)
  { x: 1550, y: 3200, r: 82 }, { x: 1690, y: 3460, r: 84 }, { x: 1710, y: 3680, r: 86 },
  { x: 1710, y: 3910, r: 86 }, { x: 1710, y: 4110, r: 84 },

  // RED SHARED TWIN FORTRESS SOUTH WALL (exact 180° mirror: East Gatepost at 4750, 1180)
  { x: 5620, y: 1100, r: 85 }, { x: 5420, y: 1140, r: 84 }, { x: 5220, y: 1160, r: 84 },
  { x: 5020, y: 1180, r: 84 }, { x: 4750, y: 1180, r: 80 },
  // RED SHARED TWIN FORTRESS WEST WALL (West Gatepost at 4250, 1000 → seals North border!)
  { x: 4250, y: 1000, r: 82 }, { x: 4110, y: 740, r: 84 }, { x: 4090, y: 520, r: 86 },
  { x: 4090, y: 290, r: 86 }, { x: 4090, y: 90, r: 84 },

  // Central Volcanic Mountain Spine & Jungle Sightline Ridges (3-Lane Tactics + Fog-of-War Ambush Paths!)
  { x: 2900, y: 2100, r: 78 },
  { x: 2660, y: 1740, r: 74 }, { x: 3140, y: 2460, r: 74 },
  { x: 2480, y: 1120, r: 76 }, { x: 3320, y: 3080, r: 76 },
  { x: 1620, y: 1840, r: 76 }, { x: 4180, y: 2360, r: 76 },
  { x: 1380, y: 1460, r: 68 }, { x: 4420, y: 2740, r: 68 },
  { x: 2860, y: 2940, r: 68 }, { x: 2940, y: 1260, r: 68 },
  { x: 1920, y: 3060, r: 64 }, { x: 3880, y: 1140, r: 64 }
];

// Precomputed 55×40 Ground Navigation Grid (0 = passable, 1 = blocked by volcanic mountain ridge)
const NAV_BLOCKED = new Uint8Array(NAV_COLS * NAV_ROWS);
(function buildStaticNavGrid() {
  for (let ny = 0; ny < NAV_ROWS; ny++) {
    const wy = (ny + 0.5) * NAV_CELL;
    for (let nx = 0; nx < NAV_COLS; nx++) {
      const wx = (nx + 0.5) * NAV_CELL;
      let blocked = false;
      for (let k = 0; k < TERRAIN_ROCKS.length; k++) {
        const rk = TERRAIN_ROCKS[k];
        const dx = wx - rk.x;
        const dy = wy - rk.y;
        const pad = rk.r + 18;
        if (dx * dx + dy * dy < pad * pad) {
          blocked = true;
          break;
        }
      }
      NAV_BLOCKED[ny * NAV_COLS + nx] = blocked ? 1 : 0;
    }
  }
})();

// Fast A* Ground Pathfinder around Mountain Ridges & Canyon Passes (<0.2ms per query!)
function computeGroundPath(sx, sy, tx, ty) {
  const c0x = clamp(Math.floor(sx / NAV_CELL), 0, NAV_COLS - 1);
  const c0y = clamp(Math.floor(sy / NAV_CELL), 0, NAV_ROWS - 1);
  let c1x = clamp(Math.floor(tx / NAV_CELL), 0, NAV_COLS - 1);
  let c1y = clamp(Math.floor(ty / NAV_CELL), 0, NAV_ROWS - 1);

  // If goal cell is inside a rock, snap to nearest passable neighbor
  if (NAV_BLOCKED[c1y * NAV_COLS + c1x]) {
    let bestD = Infinity;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = c1x + dx;
        const ny = c1y + dy;
        if (nx >= 0 && ny >= 0 && nx < NAV_COLS && ny < NAV_ROWS && !NAV_BLOCKED[ny * NAV_COLS + nx]) {
          const dd = dx * dx + dy * dy;
          if (dd < bestD) { bestD = dd; c1x = nx; c1y = ny; }
        }
      }
    }
  }
  if (c0x === c1x && c0y === c1y) return null;

  const total = NAV_COLS * NAV_ROWS;
  const gScore = new Float32Array(total);
  gScore.fill(1e9);
  const cameFrom = new Int32Array(total);
  cameFrom.fill(-1);
  const closed = new Uint8Array(total);
  const startIdx = c0y * NAV_COLS + c0x;
  const goalIdx = c1y * NAV_COLS + c1x;
  gScore[startIdx] = 0;

  // Lightweight binary min-heap
  const heapIdx = [startIdx];
  const heapF = [Math.hypot(c1x - c0x, c1y - c0y)];
  const pushHeap = (idx, f) => {
    let i = heapIdx.length;
    heapIdx.push(idx);
    heapF.push(f);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapF[p] <= f) break;
      heapIdx[i] = heapIdx[p];
      heapF[i] = heapF[p];
      i = p;
    }
    heapIdx[i] = idx;
    heapF[i] = f;
  };
  const popHeap = () => {
    const top = heapIdx[0];
    const lastI = heapIdx.pop();
    const lastF = heapF.pop();
    if (heapIdx.length) {
      let i = 0;
      const n = heapIdx.length;
      while (true) {
        let l = (i << 1) + 1;
        let r = l + 1;
        let sm = i;
        if (l < n && heapF[l] < (sm === i ? lastF : heapF[sm])) sm = l;
        if (r < n && heapF[r] < (sm === i ? lastF : heapF[sm])) sm = r;
        if (sm === i) break;
        heapIdx[i] = heapIdx[sm];
        heapF[i] = heapF[sm];
        i = sm;
      }
      heapIdx[i] = lastI;
      heapF[i] = lastF;
    }
    return top;
  };

  const dirs = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414]
  ];
  let found = false;
  let steps = 0;
  while (heapIdx.length && steps++ < 2600) {
    const cur = popHeap();
    if (cur === goalIdx) { found = true; break; }
    if (closed[cur]) continue;
    closed[cur] = 1;
    const cx = cur % NAV_COLS;
    const cy = (cur / NAV_COLS) | 0;
    const curG = gScore[cur];

    for (let d = 0; d < 8; d++) {
      const nx = cx + dirs[d][0];
      const ny = cy + dirs[d][1];
      if (nx < 0 || ny < 0 || nx >= NAV_COLS || ny >= NAV_ROWS) continue;
      const nIdx = ny * NAV_COLS + nx;
      if (closed[nIdx]) continue;
      if (NAV_BLOCKED[nIdx] && nIdx !== goalIdx) continue;
      // Prevent corner-cutting through diagonal rock edges
      if (d >= 4 && (NAV_BLOCKED[cy * NAV_COLS + nx] || NAV_BLOCKED[ny * NAV_COLS + cx])) continue;
      const ng = curG + dirs[d][2];
      if (ng < gScore[nIdx]) {
        gScore[nIdx] = ng;
        cameFrom[nIdx] = cur;
        pushHeap(nIdx, ng + Math.hypot(c1x - nx, c1y - ny));
      }
    }
  }
  if (!found) return null;

  // Reconstruct & thin waypoints (keep every turn + final exact target)
  const raw = [];
  let cur = goalIdx;
  while (cur !== -1 && cur !== startIdx) {
    raw.push({ x: (cur % NAV_COLS + 0.5) * NAV_CELL, y: (((cur / NAV_COLS) | 0) + 0.5) * NAV_CELL });
    cur = cameFrom[cur];
  }
  raw.reverse();
  if (raw.length <= 1) return [{ x: tx, y: ty }];

  const out = [];
  let prevDx = 0;
  let prevDy = 0;
  for (let i = 0; i < raw.length - 1; i++) {
    const dx = Math.sign(raw[i + 1].x - raw[i].x);
    const dy = Math.sign(raw[i + 1].y - raw[i].y);
    if (i === 0 || dx !== prevDx || dy !== prevDy) {
      out.push(raw[i]);
      prevDx = dx;
      prevDy = dy;
    }
  }
  out.push({ x: tx, y: ty });
  return out;
}

// SC2 5×3 Grid keys
const GRID_KEYS = [
  'q', 'w', 'e', 'r', 't',
  'a', 's', 'd', 'f', 'g',
  'z', 'x', 'c', 'v', 'b'
];

// =========================================================================
// 2. SCOPED SC2 DARK-BIO ZERG HUD STYLES (INJECTED ONCE)
// =========================================================================
function ensureZergStyles() {
  if (document.getElementById('zerg-swarm-rts-style')) return;
  const st = document.createElement('style');
  st.id = 'zerg-swarm-rts-style';
  st.textContent = `
    .zerg-rts-shell {
      background: linear-gradient(180deg, #12091d 0%, #090512 100%);
      border: 1.5px solid rgba(168, 85, 247, 0.55);
      border-radius: 12px;
      padding: 6px;
      user-select: none;
      -webkit-user-select: none;
      position: relative;
      box-shadow: 0 0 36px rgba(88, 28, 135, 0.35) inset;
    }
    /* 7 AUTHENTIC RACE & UNIVERSE (STARCRAFT 2 vs WARCRAFT 3) CONSOLE SKINS! */
    .zerg-rts-shell.race-terran {
      background: linear-gradient(180deg, #101926 0%, #080d15 100%);
      border-color: rgba(56, 189, 248, 0.72);
      box-shadow: 0 0 34px rgba(14, 116, 144, 0.32) inset;
    }
    .zerg-rts-shell.race-terran .zerg-topbar,
    .zerg-rts-shell.race-terran .zerg-panel {
      background: linear-gradient(180deg, rgba(22, 34, 52, 0.96), rgba(11, 18, 28, 0.98));
      border-color: rgba(56, 189, 248, 0.5);
    }
    .zerg-rts-shell.race-protoss {
      background: linear-gradient(180deg, #1e1810 0%, #0c0d1c 100%);
      border-color: rgba(250, 204, 21, 0.78);
      box-shadow: 0 0 38px rgba(234, 179, 8, 0.28) inset;
    }
    .zerg-rts-shell.race-protoss .zerg-topbar,
    .zerg-rts-shell.race-protoss .zerg-panel {
      background: linear-gradient(180deg, rgba(32, 27, 16, 0.96), rgba(12, 16, 30, 0.98));
      border-color: rgba(250, 204, 21, 0.58);
    }
    .zerg-rts-shell.univ-wc3 {
      border-width: 2px;
      box-shadow: 0 0 38px rgba(180, 130, 50, 0.28) inset;
    }
    .zerg-rts-shell.race-human {
      background: linear-gradient(180deg, #132138 0%, #0b1220 100%);
      border-color: rgba(240, 184, 91, 0.82);
    }
    .zerg-rts-shell.race-human .zerg-topbar,
    .zerg-rts-shell.race-human .zerg-panel {
      background: linear-gradient(180deg, rgba(24, 40, 68, 0.96), rgba(13, 21, 38, 0.98));
      border-color: rgba(240, 184, 91, 0.55);
    }
    .zerg-rts-shell.race-orc {
      background: linear-gradient(180deg, #27100f 0%, #140808 100%);
      border-color: rgba(239, 68, 68, 0.78);
    }
    .zerg-rts-shell.race-orc .zerg-topbar,
    .zerg-rts-shell.race-orc .zerg-panel {
      background: linear-gradient(180deg, rgba(48, 20, 16, 0.96), rgba(24, 10, 8, 0.98));
      border-color: rgba(239, 68, 68, 0.52);
    }
    .zerg-rts-shell.race-nightelf {
      background: linear-gradient(180deg, #0b241c 0%, #061412 100%);
      border-color: rgba(52, 211, 153, 0.78);
    }
    .zerg-rts-shell.race-nightelf .zerg-topbar,
    .zerg-rts-shell.race-nightelf .zerg-panel {
      background: linear-gradient(180deg, rgba(13, 44, 34, 0.96), rgba(7, 24, 20, 0.98));
      border-color: rgba(52, 211, 153, 0.52);
    }
    .zerg-rts-shell.race-undead {
      background: linear-gradient(180deg, #191026 0%, #090814 100%);
      border-color: rgba(168, 85, 247, 0.78);
    }
    .zerg-rts-shell.race-undead .zerg-topbar,
    .zerg-rts-shell.race-undead .zerg-panel {
      background: linear-gradient(180deg, rgba(30, 20, 48, 0.96), rgba(11, 14, 26, 0.98));
      border-color: rgba(74, 222, 128, 0.45);
    }
    .wc3-hero-dock {
      position: absolute;
      top: 8px;
      left: 8px;
      z-index: 7;
      display: flex;
      flex-direction: column;
      gap: 5px;
      pointer-events: auto;
    }
    .wc3-hero-card {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px;
      border-radius: 8px;
      background: linear-gradient(145deg, rgba(16, 12, 26, 0.9), rgba(10, 14, 24, 0.92));
      border: 1.5px solid rgba(250, 204, 21, 0.72);
      color: #fffbeb;
      cursor: pointer;
      min-width: 146px;
      font-size: 0.7rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
      transition: transform 0.1s ease, border-color 0.12s ease;
    }
    .wc3-hero-card:hover { transform: translateX(2px); border-color: #fef08a; }
    .wc3-hero-card.is-fallen { border-color: rgba(244, 63, 94, 0.75); opacity: 0.88; }
    .wc3-hero-bars { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 78px; }
    .wc3-hbar { height: 4px; border-radius: 3px; background: rgba(255, 255, 255, 0.14); overflow: hidden; }
    .wc3-hbar > div { height: 100%; }
    .zerg-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      flex-wrap: wrap;
      padding: 4px 8px;
      margin-bottom: 5px;
      border-radius: 8px;
      background: linear-gradient(90deg, rgba(24, 12, 42, 0.94), rgba(14, 24, 38, 0.94));
      border: 1px solid rgba(147, 51, 234, 0.45);
      font-size: 0.76rem;
      color: #f3e8ff;
    }
    .zerg-res-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .zerg-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(10, 6, 20, 0.82);
      border: 1px solid rgba(168, 85, 247, 0.35);
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .zerg-pill.supply-blocked {
      border-color: #f43f5e;
      color: #fecdd3;
      background: rgba(136, 19, 55, 0.72);
      animation: zergPulseRed 0.7s infinite alternate;
    }
    @keyframes zergPulseRed {
      from { box-shadow: 0 0 4px rgba(244, 63, 94, 0.4); }
      to { box-shadow: 0 0 14px rgba(244, 63, 94, 0.95); }
    }
    .zerg-viewport-wrap {
      position: relative;
      width: 100%;
      background: #06030b;
      border-radius: 8px;
      overflow: hidden;
      border: 1.5px solid rgba(168, 85, 247, 0.5);
    }
    #zerg-rts-canvas {
      display: block;
      width: 100%;
      height: auto;
      touch-action: none;
    }
    .zerg-banner-toast {
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      pointer-events: none;
      padding: 4px 14px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.02em;
      background: rgba(16, 7, 29, 0.9);
      border: 1.5px solid rgba(244, 63, 94, 0.8);
      color: #fde68a;
      opacity: 0;
      transition: opacity 0.18s ease;
      white-space: nowrap;
      z-index: 6;
      text-shadow: 0 1px 4px #000;
    }
    .zerg-banner-toast.show { opacity: 1; }
    .zerg-cg-strip {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 2px 3px;
      flex-wrap: wrap;
    }
    .zerg-cg-tab {
      background: rgba(20, 10, 35, 0.9);
      border: 1px solid rgba(147, 51, 234, 0.42);
      color: #d8b4fe;
      border-radius: 5px;
      padding: 2px 6px;
      font-size: 0.68rem;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      transition: transform 0.08s, border-color 0.12s;
    }
    .zerg-cg-tab:hover { border-color: #22d3ee; color: #fff; }
    .zerg-cg-tab.has-units {
      border-color: rgba(34, 211, 238, 0.72);
      color: #a5f3fc;
      background: rgba(8, 51, 68, 0.78);
    }
    .zerg-console {
      display: grid;
      grid-template-columns: 196px 1fr 312px;
      gap: 6px;
      margin-top: 4px;
      align-items: stretch;
    }
    @media (max-width: 860px) {
      .zerg-console {
        grid-template-columns: 1fr;
      }
    }
    .zerg-panel {
      background: linear-gradient(180deg, rgba(24, 11, 39, 0.96), rgba(11, 6, 20, 0.98));
      border: 1.5px solid rgba(139, 92, 246, 0.45);
      border-radius: 8px;
      padding: 5px;
      box-shadow: inset 0 1px 0 rgba(216, 180, 254, 0.14);
    }
    .zerg-minimap-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 3px;
    }
    #zerg-minimap-canvas {
      display: block;
      width: 186px;
      height: 130px;
      border-radius: 5px;
      border: 1px solid rgba(168, 85, 247, 0.65);
      background: #090410;
      cursor: crosshair;
    }
    .zerg-sel-panel {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-width: 0;
    }
    .zerg-sel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 0.74rem;
      color: #e9d5ff;
      border-bottom: 1px solid rgba(147, 51, 234, 0.28);
      padding-bottom: 3px;
      margin-bottom: 4px;
    }
    .zerg-wireframes {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
      gap: 3px;
      max-height: 92px;
      overflow-y: auto;
      align-content: start;
    }
    .zerg-wf-card {
      background: rgba(10, 18, 26, 0.9);
      border: 1px solid rgba(34, 211, 238, 0.45);
      border-radius: 5px;
      padding: 2px;
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      font-size: 0.85rem;
      line-height: 1.05;
    }
    .zerg-wf-card.active-sub {
      border-color: #fde047;
      box-shadow: 0 0 6px rgba(250, 204, 21, 0.5);
    }
    .zerg-wf-bar {
      width: 100%;
      height: 3px;
      background: rgba(255, 255, 255, 0.14);
      border-radius: 2px;
      margin-top: 2px;
      overflow: hidden;
    }
    .zerg-wf-fill { height: 100%; }
    .zerg-cmd-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      grid-template-rows: repeat(3, 44px);
      gap: 4px;
    }
    .zerg-cmd-btn {
      position: relative;
      background: linear-gradient(180deg, rgba(42, 18, 68, 0.94), rgba(18, 9, 32, 0.98));
      border: 1.2px solid rgba(168, 85, 247, 0.58);
      border-radius: 6px;
      color: #faf5ff;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2px;
      overflow: hidden;
      transition: border-color 0.1s, transform 0.08s, background 0.12s;
    }
    .zerg-cmd-btn:hover:not(:disabled) {
      border-color: #22d3ee;
      background: linear-gradient(180deg, rgba(16, 78, 99, 0.92), rgba(24, 14, 44, 0.98));
    }
    .zerg-cmd-btn:active:not(:disabled) { transform: scale(0.95); }
    .zerg-cmd-btn.active-mode {
      border-color: #fde047;
      box-shadow: 0 0 10px rgba(250, 204, 21, 0.65) inset;
    }
    .zerg-cmd-btn.locked {
      opacity: 0.44;
      border-color: rgba(148, 163, 184, 0.28);
      cursor: not-allowed;
    }
    .zerg-cmd-btn.empty {
      background: rgba(10, 5, 18, 0.48);
      border-color: rgba(147, 51, 234, 0.16);
      cursor: default;
    }
    .zerg-cmd-key {
      position: absolute;
      top: 2px;
      left: 3px;
      font-size: 0.58rem;
      font-weight: 900;
      color: #fde047;
      background: rgba(0, 0, 0, 0.65);
      padding: 0 3px;
      border-radius: 3px;
      line-height: 1.2;
    }
    .zerg-cmd-icon { font-size: 0.95rem; line-height: 1; margin-top: 2px; }
    .zerg-cmd-lbl {
      font-size: 0.56rem;
      font-weight: 700;
      color: #e9d5ff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }
    .zerg-cmd-cost {
      position: absolute;
      bottom: 1px;
      right: 2px;
      font-size: 0.5rem;
      font-weight: 800;
      color: #67e8f9;
      text-shadow: 0 1px 2px #000;
    }
    .zerg-tooltip-bar {
      font-size: 0.66rem;
      color: #cbd5e1;
      min-height: 16px;
      margin-top: 3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .zerg-end-overlay {
      position: absolute;
      inset: 0;
      background: rgba(8, 3, 16, 0.86);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 15;
      padding: 16px;
    }
    .zerg-end-overlay.show { display: flex; }
    /* 📱🎮 PHONE & XBOX ACTION COMMANDER MODE (100% Auto-Base + Pure Army & Hero Spell Micro + Compact Live Minimap!) */
    .zerg-rts-shell.action-cmd-mode .zerg-cg-strip,
    .zerg-rts-shell.action-cmd-mode .zerg-console > .zerg-sel-panel,
    .zerg-rts-shell.action-cmd-mode .zerg-console > .zerg-panel:last-child,
    .zerg-rts-shell.action-cmd-mode #zerg-f1-btn,
    .zerg-rts-shell.action-cmd-mode #zerg-hatch-btn,
    .zerg-rts-shell.action-cmd-mode #rts-wc3-hero-dock {
      display: none !important;
    }
    .zerg-rts-shell.action-cmd-mode .zerg-console {
      position: absolute !important;
      top: 44px;
      right: 10px;
      z-index: 8;
      display: block !important;
      margin: 0 !important;
      pointer-events: auto;
    }
    .zerg-rts-shell.action-cmd-mode .zerg-minimap-box {
      padding: 3px !important;
      background: rgba(12, 6, 22, 0.82) !important;
      border-color: rgba(168, 85, 247, 0.7) !important;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.65);
    }
    .zerg-rts-shell.action-cmd-mode .zerg-minimap-box > div {
      display: none !important;
    }
    .zerg-rts-shell.action-cmd-mode #zerg-minimap-canvas {
      width: 132px !important;
      height: 96px !important;
    }
    .rts-action-hud {
      display: none;
      flex-direction: column;
      gap: 6px;
      margin-top: 6px;
      padding: 8px 10px;
      border-radius: 12px;
      background: linear-gradient(180deg, rgba(18, 9, 34, 0.96), rgba(9, 5, 18, 0.98));
      border: 1.5px solid rgba(250, 204, 21, 0.45);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
    }
    .zerg-rts-shell.action-cmd-mode .rts-action-hud {
      display: flex;
    }
    .rts-action-hero-strip {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
    }
    .rts-action-hero-cards {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      align-items: center;
      flex: 1;
    }
    .rts-ahero-pill {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 6px 10px;
      border-radius: 10px;
      border: 1.5px solid rgba(148, 163, 184, 0.32);
      background: rgba(15, 23, 42, 0.85);
      color: #f8fafc;
      cursor: pointer;
      min-width: 128px;
      transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
      touch-action: manipulation;
    }
    .rts-ahero-pill.is-active {
      border-color: #facc15;
      background: linear-gradient(135deg, rgba(161, 98, 7, 0.42), rgba(88, 28, 135, 0.52));
      box-shadow: 0 0 16px rgba(250, 204, 21, 0.42);
      transform: translateY(-1px);
    }
    .rts-ahero-pill.is-dead {
      opacity: 0.58;
      border-color: rgba(244, 63, 94, 0.45);
    }
    .rts-ahero-bars {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1;
      min-width: 72px;
    }
    .rts-ahero-bar {
      height: 4px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.14);
      overflow: hidden;
    }
    .rts-ahero-bar > div { height: 100%; }
    .rts-action-controls-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .rts-action-spells {
      display: flex;
      gap: 7px;
      flex-wrap: wrap;
      align-items: stretch;
      flex: 1;
      justify-content: flex-end;
    }
    .rts-aspell-btn {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-width: 96px;
      min-height: 58px;
      padding: 6px 10px;
      border-radius: 13px;
      border: 2px solid rgba(148, 163, 184, 0.35);
      background: linear-gradient(180deg, rgba(30, 18, 52, 0.94), rgba(14, 8, 28, 0.98));
      color: #fff7fb;
      cursor: pointer;
      font-weight: 800;
      font-size: 0.72rem;
      touch-action: manipulation;
      user-select: none;
      transition: transform 0.1s ease, box-shadow 0.12s ease, border-color 0.12s ease;
    }
    .rts-aspell-btn:active { transform: scale(0.94); }
    .rts-aspell-btn.is-ready {
      border-color: var(--sp-col, #facc15);
      box-shadow: 0 0 16px rgba(250, 204, 21, 0.32);
    }
    .rts-aspell-btn.is-oom {
      opacity: 0.56;
      filter: grayscale(0.45);
    }
    .rts-aspell-key {
      position: absolute;
      top: 3px;
      left: 5px;
      font-size: 0.58rem;
      font-weight: 900;
      color: #fde047;
      opacity: 0.92;
    }
    .rts-aspell-cost {
      position: absolute;
      top: 3px;
      right: 5px;
      font-size: 0.56rem;
      font-weight: 800;
      color: #7dd3fc;
    }
    .rts-touch-stick-zone {
      position: absolute;
      left: 14px;
      bottom: 14px;
      width: 112px;
      height: 112px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(56, 189, 248, 0.18), rgba(10, 6, 22, 0.52));
      border: 2px solid rgba(56, 189, 248, 0.52);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 9;
      touch-action: none;
      user-select: none;
    }
    .zerg-rts-shell.action-cmd-mode.is-touch-device .rts-touch-stick-zone {
      display: flex;
    }
    .rts-touch-stick-knob {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #fde047, #f59e0b 65%, #b45309);
      border: 2px solid #fff7fb;
      box-shadow: 0 0 14px rgba(250, 204, 21, 0.65);
      pointer-events: none;
      transform: translate(0px, 0px);
    }
    .zerg-end-card {
      max-width: 470px;
      width: 100%;
      background: linear-gradient(180deg, #1d0d33, #0e0619);
      border: 2px solid #a855f7;
      border-radius: 14px;
      padding: 18px 20px;
      text-align: center;
      color: #f8fafc;
      box-shadow: 0 12px 42px rgba(0, 0, 0, 0.72);
    }
    .zerg-stat-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin: 12px 0 14px;
      text-align: left;
    }
    .zerg-stat-box {
      background: rgba(10, 5, 20, 0.75);
      border: 1px solid rgba(168, 85, 247, 0.35);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 0.76rem;
    }
    .rts-lobby-wrap {
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: linear-gradient(180deg, rgba(20, 10, 36, 0.96), rgba(10, 6, 18, 0.98));
      border: 1.5px solid rgba(192, 132, 252, 0.45);
      border-radius: 14px;
      padding: 12px 14px;
    }
    .rts-race-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
      gap: 8px;
    }
    .rts-race-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      padding: 9px 10px;
      border-radius: 11px;
      border: 1.5px solid rgba(148, 163, 184, 0.25);
      background: linear-gradient(180deg, rgba(26, 16, 44, 0.9), rgba(13, 8, 24, 0.95));
      color: #f8fafc;
      text-align: left;
      cursor: pointer;
      transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
    }
    .rts-race-card:hover {
      transform: translateY(-2px);
      border-color: var(--race-accent, #c084fc);
    }
    .rts-race-card.active {
      border-color: var(--race-accent, #c084fc);
      box-shadow: 0 0 0 2px var(--race-glow, rgba(192, 132, 252, 0.4)), 0 8px 20px rgba(0, 0, 0, 0.45);
      background: linear-gradient(180deg, rgba(48, 24, 82, 0.94), rgba(18, 10, 34, 0.98));
    }
    .rts-race-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      gap: 6px;
    }
    .rts-race-univ {
      font-size: 0.58rem;
      font-weight: 800;
      padding: 1px 6px;
      border-radius: 999px;
      letter-spacing: 0.04em;
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(148, 163, 184, 0.38);
      color: #e2e8f0;
    }
    .rts-race-univ.sc2 { border-color: rgba(56, 189, 248, 0.65); color: #7dd3fc; }
    .rts-race-univ.wc3 { border-color: rgba(251, 191, 36, 0.65); color: #fde68a; }
    .rts-race-perk {
      font-size: 0.63rem;
      color: #cbd5e1;
      line-height: 1.3;
    }
    .rts-mini-pill-row {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      align-items: center;
    }
    .rts-mini-race-btn {
      padding: 4px 8px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      border: 1px solid rgba(148, 163, 184, 0.3);
      background: rgba(17, 10, 30, 0.85);
      color: #e2e8f0;
      cursor: pointer;
    }
    .rts-mini-race-btn.active {
      border-color: var(--race-accent, #fbbf24);
      background: rgba(68, 32, 102, 0.92);
      color: #fff;
      box-shadow: 0 0 10px var(--race-glow, rgba(251, 191, 36, 0.35));
    }
  `;
  document.head.appendChild(st);
}

// =========================================================================
// 3. PRE-BAKED PROCEDURAL ALIEN TERRAIN TEXTURE (FAST 60FPS BLIT!)
// =========================================================================
function buildTerrainBackdrop(p1Race = null) {
  const scale = 0.35;
  const c = document.createElement('canvas');
  c.width = Math.round(WORLD_W * scale);
  c.height = Math.round(WORLD_H * scale);
  const g = c.getContext('2d');
  g.scale(scale, scale);

  const isWc3 = p1Race?.universe === 'WC3';
  const raceId = p1Race?.id || 'zerg';

  // Universe & Race Authentic Biome Backdrop!
  // WC3: Lush Azeroth Emerald Grassland · SC2 Terran: Steel Koprulu Platform · SC2 Protoss: Golden Aiur Temple · SC2 Zerg: Volcanic Char!
  const grad = g.createRadialGradient(WORLD_W * 0.5, WORLD_H * 0.5, 280, WORLD_W * 0.5, WORLD_H * 0.5, 3450);
  if (isWc3) {
    grad.addColorStop(0, raceId === 'undead' ? '#1c2420' : raceId === 'orc' ? '#2c2718' : '#1f3b22');
    grad.addColorStop(0.55, raceId === 'undead' ? '#141a1a' : raceId === 'orc' ? '#201b12' : '#152b19');
    grad.addColorStop(1, raceId === 'undead' ? '#0d1114' : '#0e1d12');
  } else if (raceId === 'terran') {
    grad.addColorStop(0, '#1c2635');
    grad.addColorStop(0.55, '#141c28');
    grad.addColorStop(1, '#0c121b');
  } else if (raceId === 'protoss') {
    grad.addColorStop(0, '#292234');
    grad.addColorStop(0.55, '#1d1929');
    grad.addColorStop(1, '#12101d');
  } else {
    grad.addColorStop(0, '#231b2c');
    grad.addColorStop(0.55, '#191421');
    grad.addColorStop(1, '#110d17');
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, WORLD_W, WORLD_H);

  // Subtle SC2 Tactical Blueprint Grid OR WC3 Meadow Turf Texture!
  g.strokeStyle = isWc3
    ? 'rgba(134, 239, 172, 0.045)'
    : raceId === 'terran'
    ? 'rgba(56, 189, 248, 0.06)'
    : raceId === 'protoss'
    ? 'rgba(250, 204, 21, 0.055)'
    : 'rgba(139, 92, 246, 0.05)';
  g.lineWidth = 1.4;
  for (let x = 0; x <= WORLD_W; x += 160) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, WORLD_H); g.stroke();
  }
  for (let y = 0; y <= WORLD_H; y += 160) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(WORLD_W, y); g.stroke();
  }

  // Deterministic pseudo-random alien craters/plates (SC2) OR mossy grass meadows/flowers (WC3)
  let seed = 48151623;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 320; i++) {
    const px = rand() * WORLD_W;
    const py = rand() * WORLD_H;
    const pr = 28 + rand() * 96;
    g.fillStyle = isWc3
      ? (rand() > 0.5 ? 'rgba(52, 130, 68, 0.22)' : 'rgba(20, 48, 26, 0.34)')
      : raceId === 'terran'
      ? (rand() > 0.5 ? 'rgba(51, 65, 85, 0.28)' : 'rgba(15, 23, 42, 0.36)')
      : (rand() > 0.5 ? 'rgba(42, 32, 54, 0.34)' : 'rgba(9, 6, 15, 0.38)');
    g.beginPath();
    g.ellipse(px, py, pr, pr * (0.55 + rand() * 0.35), rand() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  // Connecting battle roads: Warm Dirt/Cobblestone Caravan Roads (WC3) vs Glowing Tactical Lanes (SC2)!
  g.strokeStyle = isWc3
    ? 'rgba(180, 142, 86, 0.16)'
    : raceId === 'terran'
    ? 'rgba(56, 189, 248, 0.085)'
    : raceId === 'protoss'
    ? 'rgba(250, 204, 21, 0.09)'
    : 'rgba(124, 58, 237, 0.085)';
  g.lineWidth = 72;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  // Blue Shared Fortress → Main Gate → Diagonal Mid Highway → Red Main Gate → Red Shared Fortress!
  g.moveTo(560, 3560); g.lineTo(1140, 3680); g.lineTo(1300, 3110);
  g.lineTo(2160, 2560); g.lineTo(2720, 2580); g.lineTo(3640, 1640);
  g.lineTo(4500, 1090); g.lineTo(4660, 520); g.lineTo(5240, 640);
  // North-West Flanking Highway (Blue Gate → NW Natural → West Third → NW Gold → North Ridge → Red Gate)
  g.moveTo(1300, 3110); g.lineTo(1240, 2460); g.lineTo(560, 1980); g.lineTo(780, 740);
  g.lineTo(1760, 1080); g.lineTo(2460, 520); g.lineTo(3520, 620); g.lineTo(4500, 1090);
  // South-East Flanking Highway (Blue Gate → SE Natural → South Ridge → SE Gold → East Third → Red Gate)
  g.moveTo(1300, 3110); g.lineTo(2280, 3580); g.lineTo(3340, 3680); g.lineTo(5020, 3460);
  g.lineTo(4040, 3120); g.lineTo(5240, 2220); g.lineTo(4560, 1740); g.lineTo(4500, 1090);
  // Center Split Cross-Lanes via Boss Camps
  g.moveTo(1760, 1080); g.lineTo(2100, 1480); g.lineTo(3080, 1620); g.lineTo(3640, 1640);
  g.moveTo(2160, 2560); g.lineTo(2720, 2580); g.lineTo(3700, 2720); g.lineTo(4040, 3120);
  g.stroke();

  // Shared Team Fortress Plateau Tints + Clear Main Entrance Ramp Gate Markers!
  const drawTeamGate = (gx, gy, angle, col, lbl) => {
    g.save();
    g.translate(gx, gy);
    g.rotate(angle);
    g.fillStyle = col;
    g.globalAlpha = 0.24;
    g.fillRect(-155, -36, 310, 72);
    g.globalAlpha = 0.52;
    g.strokeStyle = col;
    g.lineWidth = 4;
    for (let sx = -125; sx <= 125; sx += 36) {
      g.beginPath(); g.moveTo(sx, -28); g.lineTo(sx, 28); g.stroke();
    }
    g.globalAlpha = 0.78;
    g.font = '900 22px "Plus Jakarta Sans", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.fillText(lbl, 0, 0);
    g.restore();
  };
  drawTeamGate(BLUE_TEAM_GATE.x, BLUE_TEAM_GATE.y, 0.34, '#22d3ee', '🛡️ BLUE MAIN GATE');
  drawTeamGate(RED_TEAM_GATE.x, RED_TEAM_GATE.y, 0.34, '#f43f5e', '🛡️ RED MAIN GATE');

  // Subtle Jungle Camp Earth Rings (shows where the 10 respawning Hero XP camps sit!)
  for (const jc of JUNGLE_CREEP_CAMP_SPECS) {
    g.save();
    g.fillStyle = jc.tier === 'boss' ? 'rgba(245, 158, 11, 0.14)' : 'rgba(34, 197, 94, 0.11)';
    g.beginPath();
    g.arc(jc.x, jc.y, jc.tier === 'boss' ? 82 : 60, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = jc.tier === 'boss' ? 'rgba(251, 191, 36, 0.32)' : 'rgba(74, 222, 128, 0.24)';
    g.lineWidth = 2.4;
    g.setLineDash([10, 8]);
    g.stroke();
    g.restore();
  }

  // Base platform pads (subtle circular alien stone pads under each expansion)
  for (const b of BASE_SITES) {
    g.save();
    g.fillStyle = b.rich ? 'rgba(217, 119, 6, 0.14)' : 'rgba(100, 116, 139, 0.12)';
    g.beginPath();
    g.arc(b.x, b.y, 138, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = b.rich ? 'rgba(251, 191, 36, 0.25)' : 'rgba(148, 163, 184, 0.16)';
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }

  // Volcanic rock pillars (chokepoints)
  for (const rk of TERRAIN_ROCKS) {
    g.save();
    g.fillStyle = '#09060e';
    g.beginPath();
    g.arc(rk.x + 5, rk.y + 7, rk.r + 3, 0, Math.PI * 2);
    g.fill();

    const rg = g.createRadialGradient(rk.x - rk.r * 0.3, rk.y - rk.r * 0.3, 6, rk.x, rk.y, rk.r);
    rg.addColorStop(0, '#473c56');
    rg.addColorStop(0.65, '#2b2236');
    rg.addColorStop(1, '#16101f');
    g.fillStyle = rg;
    g.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const rr = rk.r * (0.88 + ((i * 37) % 10) * 0.024);
      const vx = rk.x + Math.cos(a) * rr;
      const vy = rk.y + Math.sin(a) * rr;
      if (i === 0) g.moveTo(vx, vy);
      else g.lineTo(vx, vy);
    }
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(192, 132, 252, 0.25)';
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();
  }

  return c;
}

// =========================================================================
// 4. MODULE CLEANUP SINGLETON
// =========================================================================
let activeZergCleanup = null;

export function cleanupZergSwarmRts() {
  gamepad.setMinigameHandler(null);
  if (typeof activeZergCleanup === 'function') {
    try {
      activeZergCleanup();
    } catch {}
    activeZergCleanup = null;
  }
}

// =========================================================================
// 5. MAIN EXPORT: STARCRAFT 2 × WARCRAFT 3 · 7-RACE 2v2 CHARACTER SELECT & RTS
// =========================================================================
const RTS_RACE_PREFS_KEY = 'velvet_rts_race_prefs_v1';
let lastRolledRtsP1 = '';
let lastRolledRtsP2 = '';

function sanitizeRtsSlot(id, fallback) {
  const s = String(id || '').toLowerCase();
  if (s === 'random') return 'random';
  return getRtsRace(s || fallback).id;
}

function loadSavedRtsRaces(opts = {}) {
  const fallback = { p1: 'zerg', p2: 'zerg', e1: 'terran', e2: 'protoss' };
  if (opts?.rtsRaces) {
    return {
      p1: sanitizeRtsSlot(opts.rtsRaces.p1, fallback.p1),
      p2: sanitizeRtsSlot(opts.rtsRaces.p2, fallback.p2),
      e1: sanitizeRtsSlot(opts.rtsRaces.e1, fallback.e1),
      e2: sanitizeRtsSlot(opts.rtsRaces.e2, fallback.e2)
    };
  }
  try {
    const raw = localStorage.getItem(RTS_RACE_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        p1: sanitizeRtsSlot(parsed?.p1, fallback.p1),
        p2: sanitizeRtsSlot(parsed?.p2, fallback.p2),
        e1: sanitizeRtsSlot(parsed?.e1, fallback.e1),
        e2: sanitizeRtsSlot(parsed?.e2, fallback.e2)
      };
    }
  } catch {}
  return fallback;
}

function saveRtsRaces(sel) {
  try {
    localStorage.setItem(RTS_RACE_PREFS_KEY, JSON.stringify(sel));
  } catch {}
}

function pickRandomRtsRace(avoidId = '') {
  const pool = RTS_RACES.filter((r) => r.id !== avoidId);
  const src = pool.length ? pool : RTS_RACES;
  return src[Math.floor(Math.random() * src.length)].id;
}

function resolveConcreteRtsRaces(sel) {
  const p1 = sel.p1 === 'random' ? pickRandomRtsRace(lastRolledRtsP1) : getRtsRace(sel.p1).id;
  const p2 = sel.p2 === 'random' ? pickRandomRtsRace(lastRolledRtsP2) : getRtsRace(sel.p2).id;
  const e1 = sel.e1 === 'random' ? pickRandomRtsRace('') : getRtsRace(sel.e1).id;
  const e2 = sel.e2 === 'random' ? pickRandomRtsRace('') : getRtsRace(sel.e2).id;
  lastRolledRtsP1 = p1;
  lastRolledRtsP2 = p2;
  return { p1, p2, e1, e2 };
}

function getRtsSlotDisplay(slotId) {
  if (slotId === 'random') {
    return {
      id: 'random',
      icon: '🎲',
      name: 'Random (SC2 × WC3)',
      short: 'Random',
      accent: '#fde047',
      universeLabel: 'SC2 × WC3',
      needsCreep: false
    };
  }
  return getRtsRace(slotId);
}

function rollFreshRtsEnemyRaces(prevE1 = '', prevE2 = '') {
  const ids = RTS_RACES.map((r) => r.id);
  for (let tries = 0; tries < 6; tries++) {
    const e1 = ids[Math.floor(Math.random() * ids.length)] || 'terran';
    const e2 = ids[Math.floor(Math.random() * ids.length)] || 'protoss';
    if (e1 !== prevE1 || e2 !== prevE2) return { e1, e2 };
  }
  return {
    e1: ids[(ids.indexOf(prevE1) + 1) % ids.length] || 'terran',
    e2: ids[(ids.indexOf(prevE2) + 2) % ids.length] || 'protoss'
  };
}

export function mountZergSwarmRts(container, opts = {}) {
  cleanupZergSwarmRts();
  ensureZergStyles();
  applyGameOrientation('landscape');

  const raceSel = loadSavedRtsRaces(opts);
  const HERO_SQUAD_STORAGE_KEY = 'velvet_rts_hero_squads_v1';
  const loadSavedHeroSquads = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(HERO_SQUAD_STORAGE_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  };
  const saveHeroSquads = (obj) => {
    try { localStorage.setItem(HERO_SQUAD_STORAGE_KEY, JSON.stringify(obj)); } catch {}
  };
  const heroSquadPrefs = loadSavedHeroSquads();
  const resolveHeroSquadForRace = (raceId, pref) => {
    const roster = getRtsHeroesForRace(raceId);
    if (pref === 'random') return pickRandomRtsHeroSquad(raceId, 3);
    if (Array.isArray(pref) && pref.length) {
      const clean = pref.filter((id) => roster.some((h) => h.id === id)).slice(0, 3);
      while (clean.length < 3) {
        const next = roster.find((h) => !clean.includes(h.id));
        if (!next) break;
        clean.push(next.id);
      }
      if (clean.length) return clean;
    }
    return roster.slice(0, 3).map((h) => h.id);
  };
  const buildMatchHeroSquads = (concrete) => [
    resolveHeroSquadForRace(concrete.p1, heroSquadPrefs[concrete.p1]),
    pickRandomRtsHeroSquad(concrete.p2, 3),
    pickRandomRtsHeroSquad(concrete.e1, 3),
    pickRandomRtsHeroSquad(concrete.e2, 3)
  ];

  if (opts.requeue) {
    // Keep user's saved choices (preserving 'random' slots & active Story Mission on Replay!)
    const concrete = resolveConcreteRtsRaces(raceSel);
    if (opts.storyMissionId) {
      const sm = getRtsStoryMissionById(opts.storyMissionId);
      concrete.e1 = sm.enemyRaces[0] || concrete.e1;
      concrete.e2 = sm.enemyRaces[1] || concrete.e2;
      const mRec = typeof opts.getTaskMmr === 'function' ? opts.getTaskMmr(sm.id) : null;
      const mMmr = Math.round(Number(mRec?.mmr || 1000));
      return startLiveRtsMatch(container, { ...opts, skipLobby: true, storyMission: sm, storyMissionMmr: mMmr, savedRacePrefs: { ...raceSel }, heroSquads: buildMatchHeroSquads(concrete) }, concrete);
    }
    const nextFoes = rollFreshRtsEnemyRaces(concrete.e1, concrete.e2);
    concrete.e1 = nextFoes.e1;
    concrete.e2 = nextFoes.e2;
    return startLiveRtsMatch(container, { ...opts, skipLobby: true, savedRacePrefs: { ...raceSel }, heroSquads: buildMatchHeroSquads(concrete) }, concrete);
  }
  if (opts.skipLobby) {
    const concrete = resolveConcreteRtsRaces(raceSel);
    if (opts.storyMissionId) {
      const sm = getRtsStoryMissionById(opts.storyMissionId);
      concrete.e1 = sm.enemyRaces[0] || concrete.e1;
      concrete.e2 = sm.enemyRaces[1] || concrete.e2;
      const mRec = typeof opts.getTaskMmr === 'function' ? opts.getTaskMmr(sm.id) : null;
      const mMmr = Math.round(Number(mRec?.mmr || 1000));
      return startLiveRtsMatch(container, { ...opts, storyMission: sm, storyMissionMmr: mMmr, savedRacePrefs: { ...raceSel }, heroSquads: buildMatchHeroSquads(concrete) }, concrete);
    }
    return startLiveRtsMatch(container, { ...opts, savedRacePrefs: { ...raceSel }, heroSquads: buildMatchHeroSquads(concrete) }, concrete);
  }

  const {
    charDef,
    p1Name = 'Commander',
    skillCalibration = null,
    getComboMmr = null,
    getTopComboMmrs = null,
    getGlobalTopComboMmrs = null,
    getTaskMmr = null
  } = opts;

  const RTS_MODE_STORAGE_KEY = 'velvet_rts_mode_v1';
  const RTS_MISSION_STORAGE_KEY = 'velvet_rts_story_mission_v1';
  let rtsMode = opts.storyMissionId ? 'coop_story' : 'versus_2v2';
  try {
    if (!opts.storyMissionId) {
      const savedM = localStorage.getItem(RTS_MODE_STORAGE_KEY);
      if (savedM === 'coop_story' || savedM === 'versus_2v2') rtsMode = savedM;
    }
  } catch {}
  let selectedMissionId = opts.storyMissionId || 'arcade_rts_mission_01';
  try {
    if (!opts.storyMissionId) {
      const savedMid = localStorage.getItem(RTS_MISSION_STORAGE_KEY);
      if (savedMid && RTS_STORY_MISSIONS.some((m) => m.id === savedMid)) selectedMissionId = savedMid;
    }
  } catch {}
  const getMissionMmrStats = (missionId) => {
    const rec = typeof getTaskMmr === 'function' ? getTaskMmr(missionId) : null;
    const st = getMatchStreak(missionId);
    const mmr = Math.round(Number(rec?.mmr || 1000));
    const matches = Math.max(Number(rec?.matches || 0), Number(st?.matches || 0));
    const wins = Math.min(matches, Math.max(Number(rec?.wins || 0), Number(st?.wins || 0)));
    const losses = Math.max(0, matches - wins);
    const wr = matches > 0 ? Math.round((wins / matches) * 100) : null;
    return { mmr, matches, wins, losses, wr, rank: rec?.rank || null, streak: Number(rec?.streak || st?.winStreak || 0) };
  };

  let lobbyDestroyed = false;
  const activeComp0 = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_zerg_2v2' }) || charDef || { id: 'graxdre', name: 'GraxDRE', flag: '💋' };
  let [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_zerg_2v2', activeComp0?.id || 'graxdre');
  let rushDuoActive = Boolean((evil1?.id === 'printf' && evil2?.id === 'gaulzi') || (evil1?.id === 'gaulzi' && evil2?.id === 'printf'));

  let cachedRtsMatchupSig = '';
  let cachedRtsMatchup = null;
  const computeComboAndMatchup = () => {
    const r1 = getRtsSlotDisplay(raceSel.p1);
    const r2 = getRtsSlotDisplay(raceSel.p2);
    const comboKey = `${r1.id}+${r2.id}`;
    const comboLabel = `${r1.icon} ${r1.short} + ${r2.icon} ${r2.short}`;
    const entry = typeof getComboMmr === 'function' ? getComboMmr(comboKey, comboLabel) : null;
    const teamMmr = Math.round(Number(entry?.mmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000));
    const sig = `${comboKey}:${teamMmr}:${entry?.wins || 0}:${entry?.matches || 0}`;
    if (!cachedRtsMatchup || cachedRtsMatchupSig !== sig) {
      const rolledRtsAlly = isRandomAiAllyMode() ? getRolledRandomAiAlly() : null;
      cachedRtsMatchup = rollDynamicOpponentMmr({
        teamMmr,
        allyMmr: rolledRtsAlly?.allyMmr || null,
        allyName: rolledRtsAlly?.companion?.name || '',
        allyFlag: rolledRtsAlly?.companion?.flag || '',
        allyMmrDelta: rolledRtsAlly?.allyMmrDelta ?? null,
        gameId: 'arcade_zerg_2v2',
        teamWins: entry?.wins || 0,
        teamMatches: entry?.matches || 0
      });
      cachedRtsMatchupSig = sig;
    }
    const matchup = cachedRtsMatchup;
    setActiveMatchMmrBanner(matchup);
    return { r1, r2, comboKey, comboLabel, teamMmr, matchup };
  };

  let curMeta = computeComboAndMatchup();

  const renderLobby = () => {
    if (lobbyDestroyed) return;
    curMeta = computeComboAndMatchup();
    const { r1, r2, comboKey, comboLabel, teamMmr, matchup } = curMeta;
    const e1 = getRtsSlotDisplay(raceSel.e1);
    const e2 = getRtsSlotDisplay(raceSel.e2);
    const comp = getActiveAiCompanion() || activeComp0;

    const sc2Races = RTS_RACES.filter((r) => r.universe === 'SC2');
    const wc3Races = RTS_RACES.filter((r) => r.universe === 'WC3');

    const renderRandomP1Card = () => {
      const isAct = raceSel.p1 === 'random';
      return `
        <button
          type="button"
          class="rts-race-card ${isAct ? 'active' : ''}"
          data-rts-p1-race="random"
          style="--race-accent:#fde047;--race-glow:rgba(250,204,21,0.45);"
        >
          <div class="rts-race-head">
            <strong style="font-size:0.86rem;color:#fef08a;">🎲 Random Race</strong>
            <span class="rts-race-univ sc2" style="background:linear-gradient(90deg,rgba(56,189,248,0.28),rgba(250,204,21,0.28));color:#fef08a;">ALL 7</span>
          </div>
          <div class="rts-race-perk">🎲 Rolls a fresh SC2 or WC3 race every match &amp; Requeue!</div>
          <div style="font-size:0.62rem;color:#cbd5e1;line-height:1.25;">Master all 7 StarCraft 2 &amp; Warcraft 3 factions — new surprise race every rematch!</div>
        </button>
      `;
    };

    const renderRaceCard = (r) => {
      const isAct = raceSel.p1 === r.id;
      return `
        <button
          type="button"
          class="rts-race-card ${isAct ? 'active' : ''}"
          data-rts-p1-race="${esc(r.id)}"
          style="--race-accent:${esc(r.accent)};--race-glow:${esc(r.glow)};"
        >
          <div class="rts-race-head">
            <strong style="font-size:0.86rem;">${r.icon} ${esc(r.name)}</strong>
            <span class="rts-race-univ ${r.universe === 'SC2' ? 'sc2' : 'wc3'}">${esc(r.universeLabel)}</span>
          </div>
          <div class="rts-race-perk">${esc(r.perkLabel)}</div>
          <div style="font-size:0.62rem;color:#94a3b8;line-height:1.25;">${esc(r.tagline)}</div>
        </button>
      `;
    };

    const renderMiniRow = (roleAttr, currentId) =>
      `<button type="button" class="rts-mini-race-btn ${currentId === 'random' ? 'active' : ''}" ${roleAttr}="random" style="--race-accent:#fde047;--race-glow:rgba(250,204,21,0.45);" title="Roll a new random SC2/WC3 race every match &amp; Requeue!">🎲 Random</button>` +
      RTS_RACES.map(
        (r) => `
          <button
            type="button"
            class="rts-mini-race-btn ${currentId === r.id ? 'active' : ''}"
            ${roleAttr}="${esc(r.id)}"
            style="--race-accent:${esc(r.accent)};--race-glow:${esc(r.glow)};"
            title="${esc(r.universeLabel)} — ${esc(r.perkLabel)}"
          >${r.icon} ${esc(r.short)}</button>
        `
      ).join('');

    const selMission = getRtsStoryMissionById(selectedMissionId);
    const selMissionStats = getMissionMmrStats(selMission.id);
    const selMissionScale = computeMissionReplayScale(selMission, selMissionStats.mmr);
    const selMissionChar = CHARACTERS.find((c) => c.id === selMission.featuredCharId) || comp;

    container.innerHTML = `
      <div class="modal-card mg-card" style="max-width:min(1320px, 97vw);">
        <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-violet">🌌 STARCRAFT 2 × WARCRAFT 3 · RTS</span>
            ${
              rtsMode === 'coop_story'
                ? `<span class="tag tag-crimson">💋 CO-OP STORY · MISSION #${selMission.num}: ${selMissionStats.mmr} MMR (${selMissionScale.tierIcon} ${selMissionScale.enemyHpMult.toFixed(2)}×)</span>`
                : `<span class="tag tag-gold">🏅 ${esc(comboLabel)}: ${teamMmr} MMR · ${esc(matchup.teamWrLabel || '0 games (New)')}</span>
                   <span class="tag ${esc(matchup.matchupCls)}">⚔️ vs ${matchup.enemyMmr} MMR (${matchup.delta >= 0 ? `+${matchup.delta}` : matchup.delta}) · ${esc(matchup.enemyWrLabel || `${matchup.enemyWinRate}% WR · ${matchup.enemyMatches || 12}g`)} · ${esc(matchup.matchupTag)}</span>`
            }
          </div>
          <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
            ${renderAiCompanionInlinePillHtml({ compact: false, label: 'AI Commander Ally', gameId: 'arcade_zerg_2v2' })}
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <!-- MODE SWITCHER: 2v2 RANKED VERSUS vs 15 CO-OP SEXY STORY MISSIONS (OWN MMR EACH!) -->
        <div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap;">
          <button type="button" class="btn ${rtsMode === 'versus_2v2' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-rts-mode="versus_2v2" style="flex:1;min-width:210px;font-weight:900;">
            ⚔️ 2v2 Ranked Versus (5800×4200 Twin-Fortress Ladder)
          </button>
          <button type="button" class="btn ${rtsMode === 'coop_story' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-rts-mode="coop_story" style="flex:1;min-width:210px;font-weight:900;${rtsMode === 'coop_story' ? 'background:linear-gradient(90deg,#ec4899,#f59e0b);color:#1a0714;' : ''}">
            💋 15 Co-Op Story Missions (SC2 × WC3 · Own MMR Per Mission!)
          </button>
        </div>

        <div class="rts-lobby-wrap">
          ${
            rtsMode === 'coop_story'
              ? `
                <!-- SELECTED MISSION BRIEFING & INDEPENDENT MMR SCALING CARD -->
                <div class="mini-card" style="padding:10px 13px;border-color:${esc(selMission.accent)};background:linear-gradient(135deg, rgba(44,12,48,0.94), rgba(14,10,28,0.96));box-shadow:0 0 18px ${esc(selMission.glow)};">
                  <div class="between" style="gap:10px;flex-wrap:wrap;align-items:flex-start;">
                    <div class="row" style="gap:10px;align-items:center;flex:1;min-width:260px;">
                      ${selMissionChar?.portrait ? `<img src="${esc(selMissionChar.portrait)}" alt="${esc(selMissionChar.name)}" style="width:54px;height:54px;border-radius:12px;object-fit:cover;border:2px solid ${esc(selMission.accent)};flex-shrink:0;" onerror="this.style.display='none'" />` : ''}
                      <div>
                        <div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:3px;">
                          <span class="tag tag-crimson" style="font-size:0.64rem;">MISSION ${String(selMission.num).padStart(2, '0')} / 15</span>
                          <span class="tag tag-violet" style="font-size:0.64rem;">${esc(selMission.universe)}</span>
                          <span class="tag tag-gold" style="font-size:0.64rem;">${esc(selMission.objectiveBadge)}</span>
                          <span class="tag ${esc(selMissionScale.tierCls)}" style="font-size:0.64rem;">🏅 ${selMissionStats.mmr} MMR · ${selMissionStats.matches > 0 ? `${selMissionStats.wins}W-${selMissionStats.losses}L (${selMissionStats.wr}% WR)` : 'New Mission'} · ${selMissionScale.enemyHpMult.toFixed(2)}× Scale</span>
                        </div>
                        <strong style="font-size:1.02rem;color:#fff7fb;">${selMission.icon} ${esc(selMission.title)}</strong>
                        <div style="font-size:0.76rem;color:#fbcfe8;margin-top:2px;line-height:1.35;">${esc(selMission.storyHook)}</div>
                        <div style="font-size:0.72rem;color:#9cf5d2;margin-top:4px;"><strong>🎯 Objective:</strong> ${esc(selMission.objectiveShort)}</div>
                      </div>
                    </div>
                    <div class="stack" style="gap:4px;min-width:210px;font-size:0.68rem;background:rgba(10,6,22,0.72);padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.12);">
                      <strong style="color:#fde68a;">📈 Replay MMR Scaling (${selMissionStats.mmr} MMR)</strong>
                      <span>• Enemy AI Skill: <strong>${selMissionScale.enemyAiMmr} MMR</strong></span>
                      <span>• Boss / Target HP: <strong>${selMissionScale.enemyHpMult.toFixed(2)}×</strong> · Dmg <strong>${selMissionScale.enemyDmgMult.toFixed(2)}×</strong></span>
                      <span>• Extra Guards / Wave: <strong>+${selMissionScale.extraGuardians}</strong> guards · <strong>+${selMissionScale.extraWaveUnits}</strong> units</span>
                      <button type="button" id="rts-use-rec-race-btn" class="btn btn-ghost btn-xs" style="margin-top:3px;">✨ Pick Recommended (${getRtsRace(selMission.recommendedRace).icon} ${esc(getRtsRace(selMission.recommendedRace).short)})</button>
                    </div>
                  </div>
                </div>

                <!-- 15 CO-OP SEXY STORY MISSIONS SELECTOR GRID (EACH WITH ITS OWN MMR!) -->
                <div>
                  <div class="between" style="margin-bottom:5px;gap:6px;flex-wrap:wrap;">
                    <strong style="font-size:0.84rem;color:#f9a8d4;">💋 Choose Your Co-Op Story Mission (15 Missions — Each Tracks Its Own Independent MMR &amp; Replay Difficulty!)</strong>
                    <span class="dim" style="font-size:0.68rem;">Cleared missions climb in MMR so replaying them gets harder &amp; more rewarding!</span>
                  </div>
                  <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(228px, 1fr));gap:6px;">
                    ${RTS_STORY_MISSIONS.map((m) => {
                      const ms = getMissionMmrStats(m.id);
                      const sc = computeMissionReplayScale(m, ms.mmr);
                      const isSelM = m.id === selMission.id;
                      const mChar = CHARACTERS.find((c) => c.id === m.featuredCharId);
                      return `
                        <button
                          type="button"
                          class="rts-race-card ${isSelM ? 'active' : ''}"
                          data-rts-story-mission="${esc(m.id)}"
                          style="--race-accent:${esc(m.accent)};--race-glow:${esc(m.glow)};padding:7px 9px;"
                        >
                          <div class="rts-race-head" style="gap:4px;">
                            <strong style="font-size:0.78rem;text-align:left;">${String(m.num).padStart(2, '0')}. ${m.icon} ${esc(m.title)}</strong>
                            <span class="rts-race-univ ${m.universe === 'WC3' ? 'wc3' : 'sc2'}">${esc(m.universe)}</span>
                          </div>
                          <div class="row" style="justify-content:space-between;font-size:0.62rem;color:#fde68a;margin-top:2px;">
                            <span>${esc(m.objectiveBadge)}</span>
                            <span>${mChar ? `${mChar.flag || ''} ${esc(mChar.name.split(' ')[0])}` : ''}</span>
                          </div>
                          <div class="row" style="justify-content:space-between;font-size:0.62rem;margin-top:3px;color:${ms.wins > 0 ? '#86efac' : '#cbd5e1'};">
                            <span><strong>${sc.tierIcon} ${ms.mmr} MMR</strong> (${sc.enemyHpMult.toFixed(2)}×)</span>
                            <span>${ms.matches > 0 ? `${ms.wins}W-${ms.losses}L · ${ms.wr}%` : 'New'}</span>
                          </div>
                        </button>`;
                    }).join('')}
                  </div>
                </div>
              `
              : `
                <div class="mini-card between" style="padding:7px 11px;gap:8px;flex-wrap:wrap;border-color:rgba(240,184,91,0.45);background:rgba(18,12,34,0.9);font-size:0.74rem;">
                  <span style="color:#9cf5d2;">💙 <strong>Your Matchup (${esc(matchup.teamWrLabel || '0 games (New)')}):</strong> ${r1.icon} ${esc(r1.name)} + ${r2.icon} ${esc(r2.name)}</span>
                  <span class="tag ${esc(matchup.matchupCls)}" style="font-size:0.64rem;">${esc(matchup.stanceBadge || (matchup.stance === 'intimidated' ? '😰 Rivals intimidated by your record!' : matchup.stance === 'cocky' ? '😏 Rivals cocky about their record!' : '⚔️ Even RTS Clash!'))}</span>
                  <span style="color:#fda4af;">😈 <strong>Enemy Matchup (${esc(matchup.enemyWrLabel || `${matchup.enemyWinRate}% WR · ${matchup.enemyMatches || 12}g`)}):</strong> ${esc(evil1?.short || 'Red')} (${e1.icon} ${esc(e1.name)}) + ${esc(evil2?.short || 'Violet')} (${e2.icon} ${esc(e2.name)})</span>
                </div>
                <div id="rts-lobby-flirt-slot">
                  ${renderAiFlirtBannerCardHtml({ mode: 'select', heroName: r1.name, compact: true })}
                </div>
              `
          }

          <div class="lobby-select-with-top3">
            <div>
              <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:0.86rem;color:#a5f3fc;">1. Choose YOUR Race (${esc(p1Name)}) — StarCraft 2 (${sc2Races.length}) &amp; Warcraft 3 (${wc3Races.length})</strong>
                <span class="dim" style="font-size:0.72rem;">Selected: <strong style="color:${esc(r1.accent)};">${r1.icon} ${esc(r1.name)}</strong> · ${r1.needsCreep ? (r1.creepKind === 'blight' ? 'Builds on Blight' : 'Builds on Creep') : 'Builds Anywhere!'}</span>
              </div>
              <div class="rts-race-grid">
                ${renderRandomP1Card()}
                ${sc2Races.map(renderRaceCard).join('')}
                ${wc3Races.map(renderRaceCard).join('')}
              </div>
            </div>
            ${renderTopComboMmrSidebarHtml({
              combos: typeof getTopComboMmrs === 'function' ? getTopComboMmrs(3) : [],
              globalCombos: typeof getGlobalTopComboMmrs === 'function' ? getGlobalTopComboMmrs(3) : [],
              activeComboKey: comboKey,
              dataAttr: 'data-rts-top-combo',
              fallbackCombos: [
                { comboKey: 'zerg+protoss', comboLabel: '🪳 Zerg + ⚡ Protoss', mmr: 1000 },
                { comboKey: 'terran+nightelf', comboLabel: '🚀 Terran + 🌙 Night Elf', mmr: 1000 },
                { comboKey: 'orc+undead', comboLabel: '🪓 Orc + 💀 Undead', mmr: 1000 }
              ]
            })}
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:8px;">
            <div class="mini-card stack" style="padding:8px 10px;gap:6px;border-color:rgba(251,191,36,0.4);">
              <strong style="font-size:0.78rem;color:#fde68a;">2. AI Ally Race (${esc(comp?.name || 'Ally')}): ${r2.icon} ${esc(r2.name)}</strong>
              <div class="rts-mini-pill-row">${renderMiniRow('data-rts-p2-race', raceSel.p2)}</div>
            </div>

            <div class="mini-card stack" style="padding:8px 10px;gap:6px;border-color:rgba(244,63,94,0.4);">
              <div class="between" style="gap:6px;flex-wrap:wrap;">
                <strong style="font-size:0.78rem;color:#fda4af;">3. Rival Duo (${esc(evil1?.short || 'Red')}${(evil1?.id === 'printf' || evil1?.id === 'gaulzi') ? ' 🏰' : ''} &amp; ${esc(evil2?.short || 'Violet')}${(evil2?.id === 'printf' || evil2?.id === 'gaulzi') ? ' 🏰' : ''}): ${e1.icon} + ${e2.icon}</strong>
                <div class="row" style="gap:4px;flex-wrap:wrap;">
                  <button type="button" class="btn ${rushDuoActive ? 'btn-gold' : 'btn-ghost'} btn-xs" id="rts-cannon-duo-btn" title="Challenge PrintF &amp; Gaulzi — Legendary Cannon Rush / Proxy Turret Masters!">🏰 ${rushDuoActive ? 'PrintF & Gaulzi ✓' : 'vs PrintF & Gaulzi'}</button>
                  <button type="button" class="btn ${evil1?.rtsClan === 'goldmasters' && evil2?.rtsClan === 'goldmasters' ? 'btn-gold' : 'btn-ghost'} btn-xs" id="rts-goldmasters-btn" title="Challenge Team Goldmasters (SC2: Fetzer, Molten, Amberdrake — cycles Male/Female super-nerds!)">🏆 Goldmasters (SC2)</button>
                  <button type="button" class="btn ${evil1?.rtsClan === 'monstartrupp' && evil2?.rtsClan === 'monstartrupp' ? 'btn-gold' : 'btn-ghost'} btn-xs" id="rts-monstartrupp-btn" title="Challenge MonstarTrupp (WC3: MT-DerZerfetzer, MT-DerZerfleisch0r, MT-xSoulxReaverx — cycles Male/Female super-nerds!)">👹 MonstarTrupp (WC3)</button>
                  <button type="button" class="btn btn-ghost btn-xs" id="rts-rand-foes-btn">🎲 Randomize</button>
                </div>
              </div>
              <div class="rts-mini-pill-row">
                <span class="dim" style="font-size:0.66rem;min-width:44px;">Rival 1:</span>
                ${renderMiniRow('data-rts-e1-race', raceSel.e1)}
              </div>
              <div class="rts-mini-pill-row">
                <span class="dim" style="font-size:0.66rem;min-width:44px;">Rival 2:</span>
                ${renderMiniRow('data-rts-e2-race', raceSel.e2)}
              </div>
            </div>
          </div>

          <!-- 4. LEGENDARY RACE HEROES ROSTER (15 UNIQUE HEROES FOR EVERY SC2 & WC3 RACE!) -->
          ${(() => {
            const heroRaceId = raceSel.p1 === 'random' ? 'zerg' : raceSel.p1;
            const raceHeroes = getRtsHeroesForRace(heroRaceId);
            const pref = heroSquadPrefs[heroRaceId];
            const isHeroRand = pref === 'random';
            const chosenIds = isHeroRand ? [] : resolveHeroSquadForRace(heroRaceId, pref);
            const altarInfo = RTS_ALTAR_NAMES[heroRaceId] || RTS_ALTAR_NAMES.zerg;
            return `
              <div class="mini-card stack" style="padding:8px 10px;gap:6px;border-color:rgba(250,204,21,0.45);background:rgba(24,14,42,0.88);">
                <div class="between" style="gap:6px;flex-wrap:wrap;">
                  <strong style="font-size:0.78rem;color:#fef08a;">4. 👑 ${esc(raceSel.p1 === 'random' ? '15 Heroes per Race (105 Total!)' : `${r1.short} Hero Roster — Pick 3 for ${altarInfo.name} (${raceHeroes.length} Heroes!)`)}</strong>
                  <div class="row" style="gap:5px;align-items:center;">
                    <span class="dim" style="font-size:0.64rem;">Build ${esc(altarInfo.name)} [Z→D] ingame · Browse all 15 at Altar!</span>
                    <button type="button" class="btn ${isHeroRand ? 'btn-gold' : 'btn-ghost'} btn-xs" id="rts-hero-random-btn" data-rts-hero-race="${esc(heroRaceId)}" style="padding:2px 8px;font-size:0.66rem;">${isHeroRand ? '🎲 Random 3 ✓' : '🎲 Random 3'}</button>
                  </div>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(156px, 1fr));gap:5px;">
                  ${raceHeroes.map((h) => {
                    const slotNum = chosenIds.indexOf(h.id);
                    const picked = !isHeroRand && slotNum >= 0;
                    return `
                      <button
                        type="button"
                        class="rts-mini-race-btn ${picked ? 'active' : ''}"
                        data-rts-pick-hero="${esc(h.id)}"
                        data-rts-hero-race="${esc(heroRaceId)}"
                        style="display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:5px 7px;gap:1px;--race-accent:${esc(h.color)};--race-glow:${esc(h.color)}55;"
                        title="${esc(`${h.name} — ${h.title} (${h.role})\nAura: ${h.aura.label} (${h.aura.desc})\n[X] ${h.skill1.name}: ${h.skill1.desc}\n[C] ${h.skill2.name}: ${h.skill2.desc}`)}"
                      >
                        <div style="display:flex;justify-content:space-between;width:100%;align-items:center;gap:4px;">
                          <span style="font-weight:900;font-size:0.72rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${h.icon} ${esc(h.name)}</span>
                          ${picked ? `<span style="font-size:0.58rem;background:rgba(250,204,21,0.28);color:#fef08a;padding:0 4px;border-radius:4px;">#${slotNum + 1}</span>` : ''}
                        </div>
                        <span style="font-size:0.59rem;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:100%;">${esc(h.role)} · ${h.skill1.icon}/${h.skill2.icon}</span>
                      </button>`;
                  }).join('')}
                </div>
              </div>`;
          })()}

          <div class="between" style="gap:10px;flex-wrap:wrap;padding-top:4px;">
            <div class="dim" style="font-size:0.74rem;">
              ⌨️ Authentic SC2 Grid Hotkeys [QWERT/ASDFG/ZXCVB] · Dedicated Base Auto-Inject &amp; Smart Auto-Creep · 105 Race Heroes [Z→D] · [F10] Menu
            </div>
            <div class="row" style="gap:8px;">
              <button type="button" id="rts-launch-match-btn" class="btn btn-gold" style="font-weight:900;padding:10px 22px;font-size:0.95rem;">
                ${
                  rtsMode === 'coop_story'
                    ? `💋 LAUNCH M${String(selMission.num).padStart(2, '0')}: ${esc(selMission.title)} (${selMissionStats.mmr} MMR · ${selMissionScale.enemyHpMult.toFixed(2)}×) [Enter]`
                    : `⚔️ LAUNCH ${r1.icon} ${esc(r1.short)} + ${r2.icon} ${esc(r2.short)} vs ${e1.icon} + ${e2.icon} [Enter]`
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const launchNow = () => {
    if (lobbyDestroyed) return;
    lobbyDestroyed = true;
    saveRtsRaces(raceSel);
    const concrete = resolveConcreteRtsRaces(raceSel);
    cleanupZergSwarmRts();
    if (rtsMode === 'coop_story') {
      const sm = getRtsStoryMissionById(selectedMissionId);
      const ms = getMissionMmrStats(sm.id);
      concrete.e1 = sm.enemyRaces[0] || concrete.e1;
      concrete.e2 = sm.enemyRaces[1] || concrete.e2;
      startLiveRtsMatch(
        container,
        {
          ...opts,
          storyMission: sm,
          storyMissionMmr: ms.mmr,
          storyMissionStats: ms,
          forcedRivals: sm.forceCannonRushRivals ? null : [evil1, evil2],
          savedRacePrefs: { ...raceSel },
          heroSquads: buildMatchHeroSquads(concrete)
        },
        concrete
      );
      return;
    }
    try { announceAiMatchStartFlirt({ gameTitle: `${getRtsRace(concrete.p1).short} 2v2 RTS`, force: true }); } catch {}
    startLiveRtsMatch(container, { ...opts, forcedRivals: [evil1, evil2], savedRacePrefs: { ...raceSel }, heroSquads: buildMatchHeroSquads(concrete), enemyMmr: curMeta.matchup.enemyMmr, mmrMatchup: curMeta.matchup }, concrete);
  };

  const onLobbyClick = (e) => {
    const modeBtn = e.target.closest('[data-rts-mode]');
    if (modeBtn) {
      const nextMode = modeBtn.getAttribute('data-rts-mode');
      if (nextMode === 'coop_story' || nextMode === 'versus_2v2') {
        rtsMode = nextMode;
        try { localStorage.setItem(RTS_MODE_STORAGE_KEY, rtsMode); } catch {}
        audio.playSpark?.();
        renderLobby();
      }
      return;
    }
    const missionBtn = e.target.closest('[data-rts-story-mission]');
    if (missionBtn) {
      selectedMissionId = missionBtn.getAttribute('data-rts-story-mission') || 'arcade_rts_mission_01';
      try { localStorage.setItem(RTS_MISSION_STORAGE_KEY, selectedMissionId); } catch {}
      audio.playClick?.();
      renderLobby();
      return;
    }
    if (e.target.closest('#rts-use-rec-race-btn')) {
      const sm = getRtsStoryMissionById(selectedMissionId);
      raceSel.p1 = sanitizeRtsSlot(sm.recommendedRace, 'zerg');
      saveRtsRaces(raceSel);
      audio.playSpark?.();
      renderLobby();
      return;
    }
    const topBtn = e.target.closest('[data-rts-top-combo]');
    if (topBtn) {
      const [c1, c2] = (topBtn.getAttribute('data-rts-top-combo') || '').split('+').map((s) => s.trim());
      if (c1) raceSel.p1 = sanitizeRtsSlot(c1, 'zerg');
      if (c2) raceSel.p2 = sanitizeRtsSlot(c2, 'zerg');
      saveRtsRaces(raceSel);
      audio.playSpark?.();
      renderLobby();
      return;
    }
    const p1Btn = e.target.closest('[data-rts-p1-race]');
    if (p1Btn) {
      raceSel.p1 = sanitizeRtsSlot(p1Btn.getAttribute('data-rts-p1-race'), 'zerg');
      saveRtsRaces(raceSel);
      audio.playClick?.();
      const picked = getRtsSlotDisplay(raceSel.p1);
      renderLobby();
      try { announceAiHeroPickFlirt({ heroName: `${picked.name} (${picked.universeLabel})` }); } catch {}
      return;
    }
    const p2Btn = e.target.closest('[data-rts-p2-race]');
    if (p2Btn) {
      raceSel.p2 = sanitizeRtsSlot(p2Btn.getAttribute('data-rts-p2-race'), 'zerg');
      saveRtsRaces(raceSel);
      audio.playClick?.();
      renderLobby();
      return;
    }
    const e1Btn = e.target.closest('[data-rts-e1-race]');
    if (e1Btn) {
      raceSel.e1 = sanitizeRtsSlot(e1Btn.getAttribute('data-rts-e1-race'), 'terran');
      saveRtsRaces(raceSel);
      audio.playClick?.();
      renderLobby();
      return;
    }
    const e2Btn = e.target.closest('[data-rts-e2-race]');
    if (e2Btn) {
      raceSel.e2 = sanitizeRtsSlot(e2Btn.getAttribute('data-rts-e2-race'), 'protoss');
      saveRtsRaces(raceSel);
      audio.playClick?.();
      renderLobby();
      return;
    }
    const heroRandBtn = e.target.closest('#rts-hero-random-btn');
    if (heroRandBtn) {
      const hRace = heroRandBtn.getAttribute('data-rts-hero-race') || 'zerg';
      heroSquadPrefs[hRace] = 'random';
      saveHeroSquads(heroSquadPrefs);
      audio.playSpark?.();
      renderLobby();
      return;
    }
    const heroPickBtn = e.target.closest('[data-rts-pick-hero]');
    if (heroPickBtn) {
      const hid = heroPickBtn.getAttribute('data-rts-pick-hero');
      const hRace = heroPickBtn.getAttribute('data-rts-hero-race') || 'zerg';
      let cur = heroSquadPrefs[hRace] === 'random' ? [] : resolveHeroSquadForRace(hRace, heroSquadPrefs[hRace]);
      if (cur.includes(hid)) {
        cur = cur.filter((x) => x !== hid);
      } else {
        cur = [...cur, hid];
        if (cur.length > 3) cur = cur.slice(-3);
      }
      heroSquadPrefs[hRace] = cur.length ? cur : 'random';
      saveHeroSquads(heroSquadPrefs);
      audio.playClick?.();
      renderLobby();
      return;
    }
    if (e.target.closest('#rts-cannon-duo-btn')) {
      const pChar = CHARACTERS.find((c) => c.id === 'printf');
      const gChar = CHARACTERS.find((c) => c.id === 'gaulzi');
      if (!rushDuoActive && pChar && gChar) {
        evil1 = { ...pChar, baseId: pChar.id, voiceCharId: pChar.id, short: pChar.name, isRival: true };
        evil2 = { ...gChar, baseId: gChar.id, voiceCharId: gChar.id, short: gChar.name, isRival: true };
        rushDuoActive = true;
        if (raceSel.e1 !== 'protoss' && raceSel.e2 !== 'protoss') {
          raceSel.e1 = 'protoss';
          raceSel.e2 = 'protoss';
          saveRtsRaces(raceSel);
        }
      } else {
        const fresh = getEvilRivalDuo('arcade_zerg_2v2', activeComp0?.id || 'graxdre');
        evil1 = fresh[0];
        evil2 = fresh[1];
        rushDuoActive = false;
      }
      audio.playSpark?.();
      renderLobby();
      return;
    }
    if (e.target.closest('#rts-goldmasters-btn')) {
      const gmAll = CHARACTERS.filter((c) => c.rtsClan === 'goldmasters');
      if (gmAll.length >= 2) {
        const picked = [...gmAll].sort(() => Math.random() - 0.5).slice(0, 2);
        evil1 = { ...picked[0], baseId: picked[0].id, voiceCharId: picked[0].id, short: picked[0].name, isRival: true };
        evil2 = { ...picked[1], baseId: picked[1].id, voiceCharId: picked[1].id, short: picked[1].name, isRival: true };
        rushDuoActive = false;
        raceSel.e1 = picked[0].rtsPreferredRace || 'zerg';
        raceSel.e2 = picked[1].rtsPreferredRace || 'terran';
        saveRtsRaces(raceSel);
        audio.playSpark?.();
        renderLobby();
      }
      return;
    }
    if (e.target.closest('#rts-monstartrupp-btn')) {
      const mtAll = CHARACTERS.filter((c) => c.rtsClan === 'monstartrupp');
      if (mtAll.length >= 2) {
        const picked = [...mtAll].sort(() => Math.random() - 0.5).slice(0, 2);
        evil1 = { ...picked[0], baseId: picked[0].id, voiceCharId: picked[0].id, short: picked[0].name, isRival: true };
        evil2 = { ...picked[1], baseId: picked[1].id, voiceCharId: picked[1].id, short: picked[1].name, isRival: true };
        rushDuoActive = false;
        raceSel.e1 = picked[0].rtsPreferredRace || 'orc';
        raceSel.e2 = picked[1].rtsPreferredRace || 'undead';
        saveRtsRaces(raceSel);
        audio.playSpark?.();
        renderLobby();
      }
      return;
    }
    if (e.target.closest('#rts-rand-foes-btn')) {
      raceSel.e1 = RTS_RACES[Math.floor(Math.random() * RTS_RACES.length)].id;
      raceSel.e2 = RTS_RACES[Math.floor(Math.random() * RTS_RACES.length)].id;
      saveRtsRaces(raceSel);
      audio.playSpark?.();
      renderLobby();
      return;
    }
    if (e.target.closest('#rts-launch-match-btn')) {
      audio.playSuccess?.();
      launchNow();
    }
  };

  const onLobbyKey = (e) => {
    if (lobbyDestroyed) return;
    if (document.getElementById('velvet-ai-comp-modal')) return;
    if (e.key === 'Enter' && !e.repeat) {
      e.preventDefault();
      launchNow();
    }
  };

  const unsubComp = onAiCompanionChange(() => {
    if (!lobbyDestroyed) renderLobby();
  });

  container.addEventListener('click', onLobbyClick);
  window.addEventListener('keydown', onLobbyKey);

  activeZergCleanup = () => {
    lobbyDestroyed = true;
    container.removeEventListener('click', onLobbyClick);
    window.removeEventListener('keydown', onLobbyKey);
    try { unsubComp(); } catch {}
    releaseGameOrientation();
  };

  renderLobby();
  setTimeout(() => {
    if (!lobbyDestroyed) {
      try { announceAiLobbyFlirt({ gameTitle: 'SC2 × WC3 2v2 RTS', force: true }); } catch {}
    }
  }, 280);
}

function startLiveRtsMatch(container, opts = {}, raceSel = { p1: 'zerg', p2: 'zerg', e1: 'terran', e2: 'protoss' }) {
  const {
    charDef,
    p1Name = 'Commander',
    p2Name = 'Ally Overmind',
    skillCalibration = null,
    getComboMmr = null,
    onComplete
  } = opts;

  cleanupZergSwarmRts();
  ensureZergStyles();
  applyGameOrientation('landscape');

  const p1Race = getRtsRace(raceSel?.p1 || 'zerg');
  const p2Race = getRtsRace(raceSel?.p2 || 'zerg');
  const e1Race = getRtsRace(raceSel?.e1 || 'terran');
  const e2Race = getRtsRace(raceSel?.e2 || 'protoss');
  const playerRaces = [p1Race, p2Race, e1Race, e2Race];
  const comboKey = `${p1Race.id}+${p2Race.id}`;
  const comboLabel = `${p1Race.icon} ${p1Race.short} + ${p2Race.icon} ${p2Race.short}`;

  const storyMission = opts?.storyMission || null;
  const storyMissionMmr = storyMission
    ? Math.round(Number(opts?.storyMissionMmr || opts?.getTaskMmr?.(storyMission.id)?.mmr || 1000))
    : null;
  const storyScale = storyMission ? computeMissionReplayScale(storyMission, storyMissionMmr) : null;

  const activeComp = getActiveAiCompanion() || charDef || { id: 'graxdre', name: p2Name || 'Ally' };
  const first = (activeComp?.name || charDef?.name || 'Velvet').split(' ')[0];
  const allyName = activeComp?.name || (p2Name && p2Name !== p1Name ? `${p2Name} ${p2Race.short}` : `${first} ${p2Race.short}`);
  const printfChar = CHARACTERS.find((c) => c.id === 'printf');
  const gaulziChar = CHARACTERS.find((c) => c.id === 'gaulzi');
  const [evil1, evil2] =
    storyMission?.forceCannonRushRivals && printfChar && gaulziChar
      ? [
          { ...printfChar, baseId: printfChar.id, voiceCharId: printfChar.id, short: printfChar.name, isRival: true },
          { ...gaulziChar, baseId: gaulziChar.id, voiceCharId: gaulziChar.id, short: gaulziChar.name, isRival: true }
        ]
      : Array.isArray(opts?.forcedRivals) && opts.forcedRivals.length >= 2
      ? opts.forcedRivals
      : Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_zerg_2v2', activeComp?.id || charDef?.id || 'graxdre');
  const playerChars = [null, activeComp, evil1, evil2];
  const isCannonRushChar = (c) => {
    if (!c) return false;
    const cid = String(c.baseId || c.id || '').replace(/^evil_/, '').toLowerCase();
    return cid === 'printf' || cid === 'gaulzi' || c.rtsStrategy === 'cannon_rush';
  };
  const sc2ComboEntry = typeof getComboMmr === 'function' ? getComboMmr(comboKey, comboLabel) : null;
  const sc2TeamMmr = storyMission
    ? storyMissionMmr
    : Math.round(Number(sc2ComboEntry?.mmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000));
  const matchupRoll = storyMission
    ? {
        teamMmr: storyMissionMmr,
        enemyMmr: storyScale.enemyAiMmr,
        delta: storyScale.enemyAiMmr - storyMissionMmr,
        stance: storyMissionMmr >= 1350 ? 'cocky' : 'even',
        matchupTag: `${storyMission.icon} M${String(storyMission.num).padStart(2, '0')} · ${storyScale.enemyHpMult.toFixed(2)}×`,
        matchupCls: storyScale.tierCls,
        teamMatches: Number(opts?.storyMissionStats?.matches || 0),
        teamWins: Number(opts?.storyMissionStats?.wins || 0),
        teamWinRate: opts?.storyMissionStats?.wr ?? null,
        enemyWinRate: Math.min(88, Math.round(50 + (storyScale.enemyAiMmr - 1000) * 0.035)),
        enemyMatches: 20
      }
    : opts?.mmrMatchup ||
      rollDynamicOpponentMmr({
        teamMmr: sc2TeamMmr,
        gameId: 'arcade_zerg_2v2',
        teamWins: sc2ComboEntry?.wins || 0,
        teamMatches: sc2ComboEntry?.matches || 0
      });
  matchupRoll.matchupLineupShort = storyMission
    ? `${storyMission.icon} M${String(storyMission.num).padStart(2, '0')}: ${storyMission.title}`
    : `${p1Race.short}+${p2Race.short} vs ${e1Race.short}+${e2Race.short}`;
  const sc2EnemyMmr = Math.round(Number(storyScale ? storyScale.enemyAiMmr : (opts?.enemyMmr || matchupRoll?.enemyMmr || sc2TeamMmr)));
  setActiveMatchMmrBanner(matchupRoll);
  const aiProf = getArenaAiProfile(sc2EnemyMmr);
  const zergHype = createAllyHypeSession({
    allyName: activeComp?.name || charDef?.name || p2Name || first,
    allyIcon: p2Race.icon || '🧬',
    allyCharId: activeComp?.id || charDef?.id || null,
    enemies: [evil1, evil2],
    isAiAlly: true,
    gameId: 'arcade_zerg_2v2',
    rapidWindowMs: 6500
  });

  const playerHeroSquads = [0, 1, 2, 3].map((pi) => {
    const passed = Array.isArray(opts?.heroSquads?.[pi]) && opts.heroSquads[pi].length ? opts.heroSquads[pi] : null;
    if (passed) return passed;
    return getRtsHeroesForRace(playerRaces[pi]?.id || 'zerg').slice(0, 3).map((h) => h.id);
  });
  let altarHeroPage = 0;

  const uInfo = (owner, uType) => {
    const customHero = getRtsHeroDef(uType);
    if (customHero) {
      return {
        name: customHero.name,
        icon: customHero.icon,
        desc: `${customHero.title} (${customHero.role}) · Aura: ${customHero.aura.label} · [X] ${customHero.skill1.name} · [C] ${customHero.skill2.name}`
      };
    }
    if (owner < 0 && UNIT_DEFS[uType]) return { name: UNIT_DEFS[uType].name, icon: UNIT_DEFS[uType].icon, desc: UNIT_DEFS[uType].desc || '' };
    return getRaceUnitInfo(playerRaces[owner]?.id || 'zerg', uType);
  };
  const bInfo = (owner, bType) => {
    if (bType === 'altar') {
      const rId = playerRaces[owner]?.id || 'zerg';
      return RTS_ALTAR_NAMES[rId] || getRaceBldgInfo(rId, bType);
    }
    return getRaceBldgInfo(playerRaces[owner]?.id || 'zerg', bType);
  };

  // Race-authentic effective Unit & Building definitions (merges base template with each SC2/WC3 race's real stats + ALL 105 Heroes!)
  const unitDefCache = new Map();
  function getUnitDef(owner, unitType) {
    const customHero = getRtsHeroDef(unitType);
    if (customHero) {
      return {
        ...customHero,
        req: 'altar',
        isHero: true,
        atkType: customHero.range > 70 ? 'missile' : 'melee'
      };
    }
    if (owner < 0 || !playerRaces[owner]) return UNIT_DEFS[unitType] || UNIT_DEFS.creep_ogre;
    const race = playerRaces[owner] || p1Race;
    const key = `${race.id}:${unitType}`;
    let cached = unitDefCache.get(key);
    if (cached) return cached;
    const base = UNIT_DEFS[unitType] || UNIT_DEFS.zergling;
    const ov = race.unitOverrides?.[unitType];
    cached = ov ? { ...base, ...ov } : base;
    // Tech requirement adjustments for non-Zerg direct building production
    if (!race.usesLarva) {
      if (race.id === 'terran') {
        if (unitType === 'roach') cached = { ...cached, req: 'roach_warren' };
        else if (unitType === 'hydralisk') cached = { ...cached, req: 'hydralisk_den' };
        else if (unitType === 'baneling') cached = { ...cached, req: 'baneling_nest' };
        else if (unitType === 'queen' || unitType === 'mutalisk') cached = { ...cached, req: 'spire' };
        else if (unitType === 'ultralisk') cached = { ...cached, req: 'ultralisk_cavern' };
      } else if (race.id === 'protoss') {
        if (unitType === 'roach') cached = { ...cached, req: 'roach_warren' };
        else if (unitType === 'queen' || unitType === 'baneling') cached = { ...cached, req: 'baneling_nest' };
        else if (unitType === 'hydralisk') cached = { ...cached, req: 'hydralisk_den' };
        else if (unitType === 'mutalisk') cached = { ...cached, req: 'spire' };
        else if (unitType === 'ultralisk') cached = { ...cached, req: 'ultralisk_cavern' };
      } else if (race.universe === 'WC3') {
        if (unitType === 'queen' || unitType === 'hero2') cached = { ...cached, req: 'altar', isHero: true };
        else if (race.id === 'nightelf' && unitType === 'hydralisk') cached = { ...cached, req: 'spawning_pool' };
      }
    }
    unitDefCache.set(key, cached);
    return cached;
  }

  const bldgDefCache = new Map();
  function getBldgDef(owner, bldgType) {
    const race = playerRaces[owner] || p1Race;
    const key = `${race.id}:${bldgType}`;
    let cached = bldgDefCache.get(key);
    if (cached) return cached;
    const base = BLDG_DEFS[bldgType] || BLDG_DEFS.hatchery;
    let extra = null;
    if (bldgType === 'supply_depot') {
      extra = {
        min: race.supplyCost || base.min,
        gas: race.universe === 'WC3' ? (race.id === 'human' ? 20 : 30) : 0,
        time: race.supplyTime || base.time,
        powerRadius: race.needsPowerField ? (race.powerFieldRadius || 235) : 0,
        healRadius: race.supplyHeals ? 225 : 0,
        creepRadius: race.id === 'undead' ? 215 : 0
      };
      if (race.supplyArmed === 'spear') {
        extra = { ...extra, hp: 560, armor: 3, range: 225, dmg: 24, cd: 0.88, targets: 'both', projKind: 'spear' };
      } else if (race.supplyArmed === 'frost') {
        extra = { ...extra, hp: 540, armor: 3, range: 225, dmg: 26, cd: 0.86, targets: 'both', projKind: 'frost_bolt', slowPct: 0.44 };
      }
    } else if (race.universe === 'WC3') {
      // Authentic Warcraft 3 Gold & Lumber structure costs!
      const WC3_COSTS = {
        hatchery:          { min: 320, gas: 140 },
        lair:              { min: 200, gas: 120 },
        altar:             { min: 180, gas: 50, req: null },
        extractor:         { min: 120, gas: 0 },
        spawning_pool:     { min: 160, gas: 60 },
        evolution_chamber: { min: 140, gas: 40 },
        spine_crawler:     { min: 100, gas: 40, targets: 'both' },
        spore_crawler:     { min: 90, gas: 40 },
        roach_warren:      { min: 150, gas: 70 },
        baneling_nest:     { min: 130, gas: 60 },
        hydralisk_den:     { min: 150, gas: 100 },
        spire:             { min: 180, gas: 130 },
        ultralisk_cavern:  { min: 180, gas: 150 }
      };
      if (WC3_COSTS[bldgType]) extra = WC3_COSTS[bldgType];
      // Human Alliance: Strongest early defensive Guard & Arcane Towers!
      if (race.id === 'human' && bldgType === 'spine_crawler') {
        extra = { ...(extra || {}), hp: 680, range: 265, dmg: 44, cd: 0.86, armor: 5, targets: 'both', req: null };
      } else if (race.id === 'human' && bldgType === 'spore_crawler') {
        extra = { ...(extra || {}), hp: 580, range: 265, dmg: 34, cd: 0.64, armor: 4, targets: 'both', manaBurn: 35, req: null };
      }
      // Orc Horde: Reinforced Defenses (+2 bonus armor on all structures!)
      if (race.id === 'orc') {
        extra = { ...(extra || {}), armor: ((extra && extra.armor) || base.armor || 1) + 2 };
      }
    } else if (bldgType === 'altar') {
      extra = { min: 180, gas: 50, req: null, needsCreep: Boolean(race.needsCreep) };
    } else if (bldgType === 'spine_crawler' && race.id !== 'zerg') {
      extra = { targets: 'both' };
    } else if (race.id === 'terran') {
      if (bldgType === 'hydralisk_den') extra = { req: 'spawning_pool' }; // Factory requires Barracks!
      else if (bldgType === 'spire') extra = { req: 'hydralisk_den' }; // Starport requires Factory!
      else if (bldgType === 'ultralisk_cavern') extra = { req: 'spire' }; // Fusion Core requires Starport!
    } else if (race.id === 'protoss') {
      if (bldgType === 'spore_crawler') extra = { isShieldBattery: true, hp: 560, armor: 3, shieldHealRadius: 275, shieldEnergyMax: 260, targets: 'air', dmg: 26, range: 235, cd: 0.72 };
      else if (bldgType === 'hydralisk_den' || bldgType === 'spire' || bldgType === 'baneling_nest') extra = { req: 'roach_warren' }; // Robo/Stargate/Templar require Cybernetics Core!
      else if (bldgType === 'ultralisk_cavern') extra = { req: 'hydralisk_den' }; // Robotics Bay requires Robo Facility!
    }
    cached = extra ? { ...base, ...extra } : base;
    bldgDefCache.set(key, cached);
    return cached;
  }

  function isProductionBuildingForRace(owner, bldgType) {
    if (bldgType === 'altar') return true;
    const race = playerRaces[owner] || p1Race;
    const list = race.productionMap?.[bldgType];
    return Array.isArray(list) && list.length > 0;
  }

  function needsPylonPower(owner, bldgType) {
    const race = playerRaces[owner];
    if (!race?.needsPowerField) return false;
    return bldgType !== 'hatchery' && bldgType !== 'lair' && bldgType !== 'supply_depot' && bldgType !== 'extractor';
  }

  function isPoweredByPylon(owner, wx, wy) {
    const race = playerRaces[owner];
    if (!race?.needsPowerField) return true;
    const rad = race.powerFieldRadius || 235;
    for (const b of buildings) {
      if (b.dead || b.owner !== owner || !b.complete || b.type !== 'supply_depot') continue;
      if (dist(wx, wy, b.x, b.y) <= rad) return true;
    }
    return false;
  }

  PLAYER_META[0].name = `${p1Name || 'You'} (${p1Race.icon} ${p1Race.short})`;
  PLAYER_META[1].name = `${allyName} (${p2Race.icon} ${p2Race.short})`;
  PLAYER_META[2].name = `${evil1?.short || 'Crimson'} (${e1Race.icon} ${e1Race.short})`;
  PLAYER_META[3].name = `${evil2?.short || 'Violet'} (${e2Race.icon} ${e2Race.short})`;

  const terrainCanvas = buildTerrainBackdrop(p1Race);

  // Authentic SC2 (200 Supply) vs WC3 (100 Food + Day/Night Cycle + Upkeep Tiers!)
  const getMaxSupplyForOwner = (owner) => (playerRaces[owner]?.universe === 'WC3' ? 100 : MAX_SUPPLY_CAP);
  const getWc3DayPhase = () => {
    const cycleSec = 105; // 60s Day -> 45s Night
    const phase = matchTime % cycleSec;
    const isNight = phase >= 60;
    const nightAlpha = isNight
      ? Math.min(1, Math.min((phase - 60) / 5, (cycleSec - phase) / 5))
      : 0;
    return { isNight, nightAlpha, label: isNight ? '🌙 NIGHT' : '☀️ DAY' };
  };
  const getWc3UpkeepInfo = (owner) => {
    const used = players[owner]?.supplyUsed || 0;
    if (used > 80) return { tier: 'high', label: 'High Upkeep (-60% Gold)', mult: 0.40, col: '#fda4af' };
    if (used > 50) return { tier: 'low', label: 'Low Upkeep (-30% Gold)', mult: 0.70, col: '#fde047' };
    return { tier: 'none', label: 'No Upkeep (100% Gold)', mult: 1.0, col: '#86efac' };
  };
  const anyWc3Player = playerRaces.some((r) => r?.universe === 'WC3');
  const isTerranFlyable = (owner, bType) => playerRaces[owner]?.id === 'terran' && (bType === 'hatchery' || bType === 'lair' || bType === 'spawning_pool' || bType === 'hydralisk_den' || bType === 'spire');
  const isTerranAddonBldg = (owner, bType) => playerRaces[owner]?.id === 'terran' && (bType === 'spawning_pool' || bType === 'hydralisk_den' || bType === 'spire');
  const isNightElfAncient = (owner, bType) => playerRaces[owner]?.id === 'nightelf' && (bType === 'hatchery' || bType === 'lair' || bType === 'spawning_pool' || bType === 'roach_warren' || bType === 'spire' || bType === 'spine_crawler');

  // Dynamic Creep offscreen buffer (700×510 for 60fps single-blit across the 4400×3200 map!)
  const creepCanvas = document.createElement('canvas');
  creepCanvas.width = 700;
  creepCanvas.height = 510;
  const creepCtx = creepCanvas.getContext('2d');
  const creepGrid = new Float32Array(CREEP_COLS * CREEP_ROWS);
  const creepKindGrid = new Uint8Array(CREEP_COLS * CREEP_ROWS); // 1 = Zerg Creep, 2 = Undead Blight
  let creepDirty = true;
  let creepTickAccum = 0;

  // Authentic SC2 / WC3 Team Fog of War (0 = unexplored pitch dark, 1 = explored shroud, 2 = live Team 0 vision!)
  // Shows ONLY what YOU (owner 0) and YOUR ALLY (owner 1) — plus your Watchtowers & Scanner Sweeps — currently see!
  const fogGrid = new Uint8Array(FOG_COLS * FOG_ROWS);
  const fogCanvas = document.createElement('canvas');
  fogCanvas.width = FOG_COLS;
  fogCanvas.height = FOG_ROWS;
  const fogCtx = fogCanvas.getContext('2d');
  const fogImgData = fogCtx.createImageData(FOG_COLS, FOG_ROWS);
  let fogTickAccum = 0;
  let fogDirty = true;

  function getFogStateAt(wx, wy) {
    const cx = clamp(Math.floor(wx / FOG_CELL), 0, FOG_COLS - 1);
    const cy = clamp(Math.floor(wy / FOG_CELL), 0, FOG_ROWS - 1);
    return fogGrid[cy * FOG_COLS + cx];
  }

  function isVisibleToTeam0(wx, wy) {
    return getFogStateAt(wx, wy) === 2;
  }

  function isExploredByTeam0(wx, wy) {
    return getFogStateAt(wx, wy) >= 1;
  }

  function stampFogVision(wx, wy, rad) {
    const rCells = Math.ceil(rad / FOG_CELL);
    const ccx = Math.floor(wx / FOG_CELL);
    const ccy = Math.floor(wy / FOG_CELL);
    const r2 = rad * rad;
    const minY = Math.max(0, ccy - rCells);
    const maxY = Math.min(FOG_ROWS - 1, ccy + rCells);
    const minX = Math.max(0, ccx - rCells);
    const maxX = Math.min(FOG_COLS - 1, ccx + rCells);
    for (let cy = minY; cy <= maxY; cy++) {
      const dy = (cy + 0.5) * FOG_CELL - wy;
      const dy2 = dy * dy;
      const rowOff = cy * FOG_COLS;
      for (let cx = minX; cx <= maxX; cx++) {
        const dx = (cx + 0.5) * FOG_CELL - wx;
        if (dx * dx + dy2 <= r2) {
          fogGrid[rowOff + cx] = 2;
        }
      }
    }
  }

  function updateFogOfWar(dt, forceNow = false) {
    fogTickAccum += dt;
    if (!forceNow && fogTickAccum < 0.11) return;
    fogTickAccum = 0;

    // 1. Demote previously visible (2) cells to explored shroud (1)
    for (let i = 0; i < fogGrid.length; i++) {
      if (fogGrid[i] === 2) fogGrid[i] = 1;
    }

    // 2. Reveal live Team 0 (You + AI Ally) units, buildings, captured Xel'Naga Watchtowers & Scanner Sweeps!
    // Authentic Warcraft 3 Day/Night Vision: non-Night-Elf units lose 24% sight range at Night; Night Elf has Ultravision (100% night sight)!
    const isWc3Night = anyWc3Player && getWc3DayPhase().isNight;
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.dead || u.team !== 0) continue;
      const uRace = players[u.owner]?.race;
      const nightVisMult = (isWc3Night && uRace?.universe === 'WC3' && uRace?.id !== 'nightelf') ? 0.76 : 1.0;
      const vis = ((getUnitDef(u.owner, u.type).vision || 220) + 35) * nightVisMult;
      stampFogVision(u.x, u.y, vis);
    }
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (b.dead || b.team !== 0) continue;
      const bRace = players[b.owner]?.race;
      const nightVisMult = (isWc3Night && bRace?.universe === 'WC3' && bRace?.id !== 'nightelf') ? 0.80 : 1.0;
      const vis = ((getBldgDef(b.owner, b.type).vision || 240) + (b.complete ? 50 : 0)) * nightVisMult;
      stampFogVision(b.x, b.y, vis);
    }
    for (let i = 0; i < watchtowers.length; i++) {
      const wt = watchtowers[i];
      if (wt.ownerTeam === 0) {
        stampFogVision(wt.x, wt.y, wt.visionRadius || 460);
      }
    }
    for (let i = 0; i < spellZones.length; i++) {
      const sz = spellZones[i];
      if (sz.kind === 'scan' && sz.team === 0) {
        stampFogVision(sz.x, sz.y, sz.r + 50);
      }
    }

    // 3. Mark any enemy buildings seen in live vision as scouted (remembered in shroud like real SC2/WC3!)
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (!b.dead && b.team === 1 && isVisibleToTeam0(b.x, b.y)) {
        b.scoutedByTeam0 = true;
      }
    }

    // 4. Write pixel alpha directly into fogCanvas (0=dark unexplored, 1=dim shroud, 2=crystal clear!)
    const data = fogImgData.data;
    for (let i = 0; i < fogGrid.length; i++) {
      const st = fogGrid[i];
      const p = i * 4;
      data[p] = 7;
      data[p + 1] = 4;
      data[p + 2] = 16;
      data[p + 3] = st === 2 ? 0 : st === 1 ? 148 : 244;
    }
    fogCtx.putImageData(fogImgData, 0, 0);
    fogDirty = false;
  }

  // Assign A* ground waypoints around mountain ridges & canyons for long ground moves!
  function assignUnitPath(u, tx, ty) {
    u.tx = tx;
    u.ty = ty;
    u.path = null;
    if (!u || getUnitDef(u.owner, u.type).flying) return;
    if (dist(u.x, u.y, tx, ty) > 190) {
      const wp = computeGroundPath(u.x, u.y, tx, ty);
      if (wp && wp.length > 1) {
        u.path = wp;
      }
    }
  }

  // =========================================================================
  // 6. GAME STATE, PLAYERS, ENTITIES, FX & SELECTION
  // =========================================================================
  let nextEntId = 1;
  let matchTime = 0;
  let animT = 0;
  let paused = false;
  let finished = false;
  let matchOutcome = null; // null | { won, reason }
  let raf = null;
  let lastTs = performance.now();

  let edgePanEnabled = true;
  let mouseOnCanvas = false;
  let mouseSeen = false;
  let mouseClientX = 0;
  let mouseClientY = 0;
  let mouseOverConsole = false;
  let edgePanVisX = 0; // -1 | 0 | 1 for live canvas chevron glow
  let edgePanVisY = 0;
  let mouseCanvasX = VIEW_W * 0.5;
  let mouseCanvasY = VIEW_H * 0.5;
  let mouseWorldX = 560;
  let mouseWorldY = 3560;

  // Camera (starts centered right over your SW Shared Twin Fortress Main Base!)
  const cam = {
    x: clamp(560 - VIEW_W * 0.42, 0, WORLD_W - VIEW_W),
    y: clamp(3560 - VIEW_H * 0.56, 0, WORLD_H - VIEW_H)
  };
  // Xbox 2P Splitscreen P2 Independent Camera (starts over Ally Base!)
  const cam2 = {
    x: clamp(920 - VIEW_W * 0.25, 0, WORLD_W - VIEW_W * 0.5),
    y: clamp(3560 - VIEW_H * 0.56, 0, WORLD_H - VIEW_H)
  };
  let pad2OrderCd = 0;

  // Drag / Input state
  const keys = {};
  let dragBox = null; // { startX, startY, curX, curY } in canvas coords
  let middleDrag = null; // { startX, startY, camStartX, camStartY }
  let minimapDragging = false;
  let lastClickTime = 0;
  let lastClickEntId = -1;
  let lastCgTapKey = '';
  let lastCgTapTime = 0;
  let lastHatchCycleIdx = 0;
  let lastIdleDroneIdx = 0;

  // Command & Placement Modes
  let commandMode = null; // null | 'attack' | 'move' | 'patrol' | 'rally' | 'harvest' | 'inject' | 'tumor' | 'transfuse' | 'warp_in' | 'land_building' | 'root_ancient' | 'ensnare'
  let buildMenu = null; // null | 'basic' | 'advanced' | 'wc3_shop'
  let placeBuildingType = null; // e.g. 'spawning_pool', 'hatchery', 'extractor'
  let warpUnitType = null; // e.g. 'zergling' | 'roach' | 'queen' for Protoss Warp Gate instant Pylon-Field Warp-In!
  let lastUpkeepTier = 'none';

  // Selection & Control Groups (1..9)
  let selectedIds = new Set();
  let activeSubgroupType = null;
  const controlGroups = {};
  for (let k = 1; k <= 9; k++) controlGroups[String(k)] = new Set();

  // APM Tracker & Stats
  const apmTimestamps = [];
  const stats = {
    unitsKilled: 0,
    unitsLost: 0,
    buildingsRazed: 0,
    injectsDone: 0,
    banelingsDetonated: 0,
    peakSupply: 12,
    totalActions: 0
  };

  function recordApm() {
    const now = performance.now();
    apmTimestamps.push(now);
    stats.totalActions += 1;
    while (apmTimestamps.length && now - apmTimestamps[0] > 60000) apmTimestamps.shift();
  }

  function getLiveApm() {
    const now = performance.now();
    while (apmTimestamps.length && now - apmTimestamps[0] > 60000) apmTimestamps.shift();
    if (matchTime < 4) return apmTimestamps.length * 10;
    const windowSec = Math.min(60, Math.max(8, matchTime));
    return Math.round((apmTimestamps.length / windowSec) * 60);
  }

  // Ally Ping State
  let allyOrder = { mode: 'auto', x: 2900, y: 2100, until: 0 };

  // Audio Throttle (prevents voice overload in massive ZvZ Ling/Bane clashes!)
  const sfxCooldowns = {};
  function playZergSfx(kind) {
    const now = performance.now();
    const minGap = kind === 'slash' || kind === 'spit' || kind === 'needle' ? 85 : 55;
    if (sfxCooldowns[kind] && now - sfxCooldowns[kind] < minGap) return;
    sfxCooldowns[kind] = now;
    try {
      if (kind === 'select') {
        audio.playTone(540, 0.055, 'triangle', 0.08, 0, 1800);
      } else if (kind === 'order') {
        audio.playTone(420, 0.06, 'sine', 0.09, 0, 1400);
        audio.playTone(620, 0.05, 'triangle', 0.06, 0.03, 1800);
      } else if (kind === 'attack_order') {
        audio.playSweep({ f0: 360, f1: 190, duration: 0.09, type: 'sawtooth', volume: 0.11, cutoff: 1400 });
      } else if (kind === 'hatch_pop') {
        audio.playSweep({ f0: 210, f1: 520, duration: 0.14, type: 'triangle', volume: 0.13, cutoff: 2000 });
        audio.playFilteredNoise({ duration: 0.09, freq: 950, q: 2.2, volume: 0.09 });
      } else if (kind === 'inject') {
        audio.playSweep({ f0: 180, f1: 680, duration: 0.22, type: 'sine', volume: 0.16, cutoff: 2400 });
        audio.playTone(520, 0.16, 'triangle', 0.11, 0.08, 2200);
      } else if (kind === 'tumor') {
        audio.playSweep({ f0: 280, f1: 120, duration: 0.16, type: 'triangle', volume: 0.13, cutoff: 1100 });
      } else if (kind === 'transfuse') {
        audio.playTone(580, 0.14, 'sine', 0.13, 0, 2800);
        audio.playTone(870, 0.18, 'triangle', 0.11, 0.06, 3000);
      } else if (kind === 'slash') {
        audio.playFilteredNoise({ duration: 0.05, freq: 2400, q: 2.0, volume: 0.08 });
      } else if (kind === 'spit') {
        audio.playSweep({ f0: 150, f1: 42, duration: 0.12, type: 'sine', volume: 0.3, cutoff: 440 });
        audio.playSweep({ f0: 340, f1: 150, duration: 0.085, type: 'sawtooth', volume: 0.09, cutoff: 1200 });
      } else if (kind === 'needle') {
        audio.playSweep({ f0: 142, f1: 44, duration: 0.09, type: 'sine', volume: 0.26, cutoff: 460 });
        audio.playTone(1120, 0.045, 'square', 0.06, 0, 2800);
      } else if (kind === 'glaive') {
        audio.playSweep({ f0: 138, f1: 46, duration: 0.1, type: 'sine', volume: 0.26, cutoff: 480 });
        audio.playSweep({ f0: 780, f1: 420, duration: 0.09, type: 'triangle', volume: 0.09, cutoff: 2600 });
      } else if (kind === 'cleave') {
        audio.playSweep({ f0: 145, f1: 36, duration: 0.18, type: 'sine', volume: 0.34, cutoff: 420 });
        audio.playSweep({ f0: 160, f1: 65, duration: 0.14, type: 'sawtooth', volume: 0.15, cutoff: 800 });
      } else if (kind === 'bane_boom') {
        audio.playSweep({ f0: 135, f1: 28, duration: 0.32, type: 'sine', volume: 0.44, cutoff: 400 });
        audio.playSweep({ f0: 260, f1: 48, duration: 0.24, type: 'sawtooth', volume: 0.22, cutoff: 900 });
        audio.playFilteredNoise({ duration: 0.22, freq: 620, q: 1.0, volume: 0.2, filterType: 'lowpass' });
      } else if (kind === 'build') {
        audio.playSweep({ f0: 150, f1: 310, duration: 0.16, type: 'triangle', volume: 0.13, cutoff: 1200 });
      } else if (kind === 'upgrade') {
        audio.playSuccess();
      } else if (kind === 'error') {
        audio.playWarning();
      } else if (kind === 'ping') {
        audio.playTone(880, 0.12, 'sine', 0.14, 0, 2800);
        audio.playTone(1174, 0.16, 'triangle', 0.12, 0.09, 3000);
      }
    } catch {}
  }

  // Toast Banner Notifications ("Not enough minerals!", "Spawn more Overlords!", etc.)
  let toastText = '';
  let toastUntil = 0;
  let lastWarningTs = 0;
  function showBanner(msg, isError = false, color = null) {
    toastText = msg;
    toastUntil = animT + 2.6;
    const el = document.getElementById('zerg-banner-toast');
    if (el) {
      el.textContent = msg;
      el.style.borderColor = color || (isError ? '#f43f5e' : '#22d3ee');
      el.style.color = isError ? '#fecdd3' : '#a5f3fc';
      el.classList.add('show');
    }
    if (isError && performance.now() - lastWarningTs > 850) {
      lastWarningTs = performance.now();
      playZergSfx('error');
    }
    // Authentic StarCraft 2 & Warcraft 3 Tactical Advisor Voices spoken by your AI Ally!
    const txt = String(msg || '');
    try {
      if (/Spawn more Overlords|Build more Supply Depots|Construct additional Pylons|Build more Farms|Build more Burrows|Build more Moon Wells|Summon more Ziggurats|supply blocked/i.test(txt)) {
        zergHype.tactical('sc2_supply_blocked', { detail: p1Race.supplyCallout, cooldownMs: 8500 });
      } else if (/Not enough (Minerals|Gold)/i.test(txt)) {
        zergHype.tactical('sc2_need_minerals', { cooldownMs: 8500 });
      } else if (/Not enough (Vespene Gas|Lumber)/i.test(txt)) {
        zergHype.tactical('sc2_need_gas', { cooldownMs: 8500 });
      } else if (/on Creep|on Blight/i.test(txt)) {
        zergHype.tactical('sc2_need_creep', { cooldownMs: 9000 });
      } else if (/under attack/i.test(txt)) {
        zergHype.tactical('sc2_base_attack', { cooldownMs: 11000 });
      } else if (/UPGRADE COMPLETE:\s*([^!]+)/i.test(txt)) {
        const m = txt.match(/UPGRADE COMPLETE:\s*([^!]+)/i);
        zergHype.tactical('sc2_upgrade_done', { detail: m ? m[1].trim() : 'upgrade', cooldownMs: 4000 });
      } else if (/LAIR COMPLETE|TIER 2 COMPLETE/i.test(txt)) {
        zergHype.tactical('sc2_building_done', { detail: bInfo(0, 'lair').name, cooldownMs: 4500 });
      } else if (/✅\s*([^!]+?)\s+complete/i.test(txt)) {
        const m = txt.match(/✅\s*([^!]+?)\s+complete/i);
        zergHype.tactical('sc2_building_done', { detail: m ? m[1].trim() : 'Structure', cooldownMs: 7500 });
      }
    } catch {}
  }

  // Player Economy & Tech State (with full 7-Race SC2 + WC3 traits & PrintF/Gaulzi Cannon Rush AI!)
  const players = PLAYER_META.map((m) => {
    const isWc3 = playerRaces[m.id]?.universe === 'WC3';
    const charObj = playerChars[m.id] || null;
    const cannonRusher = m.id > 0 && isCannonRushChar(charObj);
    return {
      ...m,
      raceId: playerRaces[m.id].id,
      race: playerRaces[m.id],
      charObj,
      minerals: isWc3 ? 500 : 150, // Authentic WC3 starts with 500 Gold / 150 Lumber!
      gas: isWc3 ? 150 : 0,
      supplyUsed: 0,
      supplyCap: 0,
      upgrades: { ling_speed: 0, melee: 0, missile: 0, carapace: 0 },
      researching: {}, // upgradeId -> { bldgId, left, total }
      deadHeroes: {},  // unitType -> { level, xp } for authentic WC3 Altar Hero Revival!
      ai: {
        thinkTimer: 0.4 + m.id * 0.25,
        waveTimer: 32 + m.id * 7,
        expanded: false,
        thirdExpanded: false,
        style: cannonRusher ? 'cannon_rush' : m.id === 1 ? 'ally_roach_hydra' : m.id === 2 ? 'crimson_ling_bane_muta' : 'violet_roach_hydra_ultra',
        isCannonRusher: cannonRusher,
        rushAnnounced: false,
        rushWorkerId: null,
        rushTurretsBuilt: 0,
        lastUnderAttack: 0,
        attackTarget: null
      }
    };
  });

  // World Entity Arrays
  const resources = []; // SC2 Mineral patches & Vespene Geysers <-> WC3 Gold Mines & Timber Forest Groves!
  const siteUniverses = {}; // siteId -> 'SC2' | 'WC3' (dynamically converts when Town Hall is built!)
  const units = [];
  const buildings = [];
  const projectiles = [];
  const effects = []; // Ripples, acid splashes, cleave arcs, beams, floating text, pings
  const spellZones = []; // Active AoE zones: Psionic Storm, Blizzard, Starfall, Scanner Sweep, Dust of Appearance!
  const corpses = []; // Authentic WC3 Undead Corpse resource (bone piles left by fallen organic units for Cannibalize & Raise Dead!)
  const detachedAddons = []; // Authentic SC2 Terran detached Reactor / Tech Lab pads for seamless Lift-Off add-on swapping!
  const watchtowers = WATCHTOWERS.map((w) => ({ ...w, ownerTeam: -1, pulse: 0 }));
  const creepCamps = JUNGLE_CREEP_CAMP_SPECS.map((c) => ({ ...c, unitIds: [], respawnLeft: 0, clearedCount: 0 }));

  // =========================================================================
  // 6.2 CO-OP STORY MISSION LIVE RUNTIME STATE (15 MISSIONS · OWN MMR EACH!)
  // =========================================================================
  const storyState = storyMission
    ? {
        active: true,
        mission: storyMission,
        scale: storyScale,
        featuredChar: CHARACTERS.find((c) => c.id === storyMission.featuredCharId) || activeComp,
        objectiveIds: [],
        bossUnitId: null,
        bossPhaseUnlocked: storyMission.objectiveType !== 'throne_finale',
        waveNum: 0,
        nextWaveAt: storyMission.objectiveType === 'survive_waves' ? 28 : 48,
        watchtowerHoldSec: 0,
        harvestedTotal: 0,
        campsClearedByBlue: 0,
        bossGolemsKilledByBlue: 0,
        midBeatFired: false,
        introFired: false,
        hudText: storyMission.objectiveShort
      }
    : { active: false };

  function speakStoryBeat(phase = 'intro') {
    if (!storyState.active) return;
    const m = storyState.mission;
    const ch = storyState.featuredChar || activeComp;
    const allowFlirt = isFlirtAllowedForCharacter(ch);
    const line =
      phase === 'intro'
        ? (allowFlirt ? m.introLine : m.introLineFriend)
        : phase === 'mid'
        ? (allowFlirt ? m.midLine : m.midLineFriend)
        : (allowFlirt ? m.victoryLine : m.victoryLineFriend);
    if (!line) return;
    try {
      showAllyFlirtToast({
        allyName: ch?.name || 'Commander',
        allyIcon: ch?.flag || m.icon,
        allyCharId: ch?.id || 'graxdre',
        text: line,
        badge: `${m.icon} MISSION ${String(m.num).padStart(2, '0')} · ${phase === 'intro' ? 'BRIEFING' : phase === 'mid' ? 'STORY BEAT' : 'EPILOGUE'}`,
        emotion: phase === 'victory' ? 'joyful_excited' : phase === 'mid' ? 'playful_tease' : 'whisper_passionate',
        priority: VOICE_PRIORITY.URGENT - 1,
        queueTag: `story_${m.id}_${phase}`,
        durationMs: 6500
      });
    } catch {}
  }

  function spawnStoryMissionWave() {
    if (!storyState.active) return;
    const m = storyState.mission;
    const sc = storyState.scale;
    storyState.waveNum += 1;
    const wNum = storyState.waveNum;
    const spawnOrigins = [
      { x: RED_TEAM_GATE.x - 120, y: RED_TEAM_GATE.y + 120 },
      { x: 3520, y: 820 },
      { x: 4480, y: 1920 }
    ];
    const origin = spawnOrigins[(wNum - 1) % spawnOrigins.length];
    const owner = wNum % 2 === 1 ? 2 : 3;
    const baseCount = (m.objectiveType === 'survive_waves' ? 5 : 3) + Math.min(7, wNum) + sc.extraWaveUnits;
    const pool = wNum >= 4 ? ['roach', 'hydralisk', 'mutalisk', 'zergling'] : wNum >= 2 ? ['roach', 'zergling', 'hydralisk'] : ['zergling', 'roach'];
    for (let i = 0; i < baseCount; i++) {
      const ut = pool[i % pool.length];
      const ang = (i / Math.max(1, baseCount)) * Math.PI * 2;
      const u = createUnit(owner, ut, clamp(origin.x + Math.cos(ang) * 70, 90, WORLD_W - 90), clamp(origin.y + Math.sin(ang) * 70, 90, WORLD_H - 90));
      if (u) {
        u.maxHp = Math.max(25, Math.round(u.maxHp * sc.enemyHpMult));
        u.hp = u.maxHp;
        u.bonusDmg = (u.bonusDmg || 0) + Math.round((sc.enemyDmgMult - 1) * 14);
        u.order = 'attack_move';
        assignUnitPath(u, BLUE_TEAM_GATE.x + (Math.random() - 0.5) * 140, BLUE_TEAM_GATE.y + (Math.random() - 0.5) * 140);
      }
    }
    showBanner(`🚨 MISSION WAVE #${wNum} (${baseCount} units · ${sc.mmr} MMR) marching on our Gate!`, true, '#fb7185');
    addFx({ kind: 'ping', x: origin.x, y: origin.y, col: '#f43f5e', life: 2.4, maxLife: 2.4 });
  }

  function updateStoryMission(dt) {
    if (!storyState.active || matchOutcome) return;
    const m = storyState.mission;
    const sc = storyState.scale;

    if (!storyState.introFired && matchTime >= 0.85) {
      storyState.introFired = true;
      showBanner(`${m.icon} MISSION ${String(m.num).padStart(2, '0')}: ${m.title.toUpperCase()} — ${m.objectiveShort}`, false, m.accent);
      speakStoryBeat('intro');
    }

    // Periodic MMR-scaled mission assault waves!
    const hasWaves = m.objectiveType === 'survive_waves' || m.objectiveType === 'harvest_quota' || m.objectiveType === 'hold_watchtowers' || m.objectiveType === 'throne_finale';
    if (hasWaves && matchTime >= storyState.nextWaveAt) {
      spawnStoryMissionWave();
      storyState.nextWaveAt = matchTime + (m.objectiveType === 'survive_waves' ? sc.waveIntervalSec : Math.round(sc.waveIntervalSec * 1.45));
    }

    // Evaluate live mission progress & win/loss conditions!
    let progFrac = 0;
    if (m.objectiveType === 'survive_waves') {
      const rem = Math.max(0, sc.durationSec - matchTime);
      const rm = Math.floor(rem / 60);
      const rs = String(Math.floor(rem % 60)).padStart(2, '0');
      progFrac = clamp(matchTime / Math.max(1, sc.durationSec), 0, 1);
      storyState.hudText = `🛡️ Survive Waves: ${rm}:${rs} left · Wave #${storyState.waveNum}`;
      if (rem <= 0) {
        triggerMatchEnd(true, `${m.icon} ${m.title} Complete! Survived all ${storyState.waveNum} waves at ${sc.mmr} MMR!`);
        return;
      }
    } else if (m.objectiveType === 'rescue_prisons' || m.objectiveType === 'destroy_obelisks') {
      const total = Math.max(1, storyState.objectiveIds.length);
      const alive = storyState.objectiveIds.filter((id) => {
        const b = getEntityById(id);
        return b && !b.dead;
      }).length;
      const done = total - alive;
      progFrac = done / total;
      storyState.hudText = `${m.icon} Targets Shattered: ${done} / ${total}`;
      if (alive === 0) {
        triggerMatchEnd(true, `${m.icon} ${m.title} Complete! All ${total} mission targets shattered at ${sc.mmr} MMR!`);
        return;
      }
    } else if (m.objectiveType === 'harvest_quota') {
      const cur = Math.round(storyState.harvestedTotal);
      const goal = sc.harvestQuota;
      progFrac = clamp(cur / Math.max(1, goal), 0, 1);
      storyState.hudText = `💎 Treasury Harvested: ${cur} / ${goal}`;
      if (cur >= goal) {
        triggerMatchEnd(true, `${m.icon} ${m.title} Complete! Banked ${cur}/${goal} Canyon Gold at ${sc.mmr} MMR!`);
        return;
      }
    } else if (m.objectiveType === 'slay_megaboss') {
      const boss = getEntityById(storyState.bossUnitId);
      if (!boss || boss.dead) {
        triggerMatchEnd(true, `${m.icon} ${m.title} Complete! ${m.bossSpec?.name || 'Mega-Boss'} slain at ${sc.mmr} MMR!`);
        return;
      }
      progFrac = clamp(1 - boss.hp / Math.max(1, boss.maxHp), 0, 1);
      storyState.hudText = `${m.bossSpec?.icon || '👑'} ${m.bossSpec?.name || 'Boss'}: ${Math.ceil(boss.hp)} / ${boss.maxHp} HP`;
    } else if (m.objectiveType === 'hero_jungle_trial') {
      let maxHeroLv = 0;
      for (const u of units) {
        if (!u.dead && u.team === 0 && u.isHero) maxHeroLv = Math.max(maxHeroLv, u.heroLevel || 1);
      }
      const needLv = m.requiredHeroLevel || 4;
      const needCamps = m.requiredCampClears || 3;
      const needBoss = m.requiredBossKills || 1;
      progFrac = (Math.min(1, maxHeroLv / needLv) + Math.min(1, storyState.campsClearedByBlue / needCamps) + Math.min(1, storyState.bossGolemsKilledByBlue / needBoss)) / 3;
      storyState.hudText = `👑 Hero Lv ${maxHeroLv}/${needLv} · 🐾 Camps ${storyState.campsClearedByBlue}/${needCamps} · 🗿 Boss Golem ${storyState.bossGolemsKilledByBlue}/${needBoss}`;
      if (maxHeroLv >= needLv && storyState.campsClearedByBlue >= needCamps && storyState.bossGolemsKilledByBlue >= needBoss) {
        triggerMatchEnd(true, `${m.icon} ${m.title} Complete! Hero Lv ${maxHeroLv} mastered the Jungle at ${sc.mmr} MMR!`);
        return;
      }
    } else if (m.objectiveType === 'hold_watchtowers') {
      const blueTowers = watchtowers.filter((w) => w.ownerTeam === 0).length;
      const needTowers = m.requiredTowers || 3;
      if (blueTowers >= needTowers) {
        storyState.watchtowerHoldSec += dt;
      }
      const pct = Math.min(100, Math.round((storyState.watchtowerHoldSec / Math.max(1, sc.holdWatchtowerSec)) * 100));
      progFrac = pct / 100;
      storyState.hudText = `🗼 Watchtowers: ${blueTowers}/${needTowers} · Velvet Signal: ${pct}%`;
      if (storyState.watchtowerHoldSec >= sc.holdWatchtowerSec) {
        triggerMatchEnd(true, `${m.icon} ${m.title} Complete! Velvet Signal hit 100% across ${blueTowers} towers at ${sc.mmr} MMR!`);
        return;
      }
    } else if (m.objectiveType === 'blitz_clock') {
      const rem = Math.max(0, sc.blitzClockSec - matchTime);
      const rm = Math.floor(rem / 60);
      const rs = String(Math.floor(rem % 60)).padStart(2, '0');
      const foeHalls = buildings.filter((b) => !b.dead && b.team === 1 && (b.type === 'hatchery' || b.type === 'lair')).length;
      progFrac = clamp((2 - foeHalls) / 2, 0, 1);
      storyState.hudText = `⏱️ Blitz Clock: ${rm}:${rs} left · Enemy Bases Left: ${foeHalls}`;
      if (rem <= 0) {
        triggerMatchEnd(false, `💥 Harley’s Velvet Glitter-Bomb hit 0:00 before all enemy bases fell! Try an even faster blitz!`);
        return;
      }
    } else if (m.objectiveType === 'defeat_cannon_rush' || m.objectiveType === 'twin_citadel_siege') {
      const foeHalls = buildings.filter((b) => !b.dead && b.team === 1 && (b.type === 'hatchery' || b.type === 'lair')).length;
      progFrac = clamp((2 - foeHalls) / 2, 0, 1);
      storyState.hudText = `${m.icon} Enemy Main Bases Remaining: ${foeHalls}`;
    } else if (m.objectiveType === 'throne_finale') {
      const totalC = Math.max(1, storyState.objectiveIds.length);
      const aliveC = storyState.objectiveIds.filter((id) => {
        const b = getEntityById(id);
        return b && !b.dead;
      }).length;
      const boss = getEntityById(storyState.bossUnitId);
      if (aliveC === 0 && !storyState.bossPhaseUnlocked) {
        storyState.bossPhaseUnlocked = true;
        if (boss && !boss.dead) {
          boss.invulnerableUntilConduits = false;
          boss.order = 'attack_move';
          assignUnitPath(boss, BLUE_TEAM_GATE.x, BLUE_TEAM_GATE.y);
          addFx({ kind: 'ring', x: boss.x, y: boss.y, r: 20, maxR: 150, life: 1.0, maxLife: 1.0, col: '#fde047' });
        }
        showBanner('👑⚡ ALL 3 CONDUITS SHATTERED! EMPRESS GRAX-NIGHTSHADE IS VULNERABLE — FINISH HER!', false, '#fde047');
        storyState.midBeatFired = true;
        speakStoryBeat('mid');
      }
      if (!storyState.bossPhaseUnlocked) {
        progFrac = ((totalC - aliveC) / totalC) * 0.5;
        storyState.hudText = `⚡ Phase 1 — Starlight Conduits: ${totalC - aliveC}/${totalC} (Empress Shielded)`;
      } else {
        if (!boss || boss.dead) {
          triggerMatchEnd(true, `👑💋 GRAND FINALE VICTORY! Empress Grax-Nightshade defeated at ${sc.mmr} MMR — the Velvet Throne is YOURS!`);
          return;
        }
        progFrac = 0.5 + 0.5 * clamp(1 - boss.hp / Math.max(1, boss.maxHp), 0, 1);
        storyState.hudText = `👑 Phase 2 — ${m.bossSpec?.name}: ${Math.ceil(boss.hp)} / ${boss.maxHp} HP`;
      }
    }

    if (!storyState.midBeatFired && progFrac >= 0.48 && matchTime > 20) {
      storyState.midBeatFired = true;
      speakStoryBeat('mid');
    }
  }

  // =========================================================================
  // 6.5 DEFENSIVE TURRET DISTANCE SCALING (Strong at Home, MUCH Weaker Far Away!)
  // =========================================================================
  function isDefensiveTurretType(owner, bldgType) {
    if (bldgType === 'spine_crawler' || bldgType === 'spore_crawler') return true;
    const rId = players[owner]?.race?.id;
    if (bldgType === 'supply_depot' && (rId === 'orc' || rId === 'undead')) return true;
    return false;
  }

  function getDefensiveStructureHomeFactor(teamOrBldg, wx = null, wy = null) {
    const team = typeof teamOrBldg === 'object' && teamOrBldg !== null ? teamOrBldg.team : teamOrBldg;
    const bx = wx != null ? wx : teamOrBldg.x;
    const by = wy != null ? wy : teamOrBldg.y;
    let minD = Infinity;
    for (const h of buildings) {
      if (h.dead || !h.complete || h.team !== team) continue;
      if (h.type === 'hatchery' || h.type === 'lair') {
        const d = dist(bx, by, h.x, h.y);
        if (d < minD) minD = d;
      }
    }
    if (!Number.isFinite(minD)) {
      const fallbackGate = team === 0 ? BLUE_TEAM_GATE : RED_TEAM_GATE;
      minD = dist(bx, by, fallbackGate.x, fallbackGate.y);
    }
    if (minD <= TURRET_HOME_FULL_DIST) {
      // STRONG HOME DEFENDER'S ADVANTAGE: Home Fortress turrets fire faster, hit harder, heal shields better & take -28% damage!
      return { dist: Math.round(minD), dmgMult: 1.35, cdMult: 0.78, healMult: 1.40, takenMult: 0.72, pct: 135, isProxy: false, isHomeFortress: true };
    }
    const t = clamp((minD - TURRET_HOME_FULL_DIST) / (TURRET_PROXY_MAX_DIST - TURRET_HOME_FULL_DIST), 0, 1);
    const dmgMult = 1.0 - t * 0.78;     // Drops steeply from 100% down to 22% damage far from any allied Main!
    const cdMult = 1.0 + t * 0.75;      // Fires up to 75% slower when proxied offensively!
    const healMult = 1.0 - t * 0.75;    // Shield Battery healing drops up to 75% when proxied offensively!
    const takenMult = 1.0 + t * 1.25;   // Takes up to 2.25x incoming damage so defenders crush proxy cannons!
    return {
      dist: Math.round(minD),
      dmgMult,
      cdMult,
      healMult,
      takenMult,
      pct: Math.round(dmgMult * 100),
      isProxy: true,
      isHomeFortress: false
    };
  }

  function isUnitInHomeDefenseZone(ent) {
    if (!ent || ent.team === 2 || ent.owner < 0) return false;
    let hasFriendlyMain = false;
    for (const h of buildings) {
      if (h.dead || !h.complete || h.team !== ent.team) continue;
      if (h.type === 'hatchery' || h.type === 'lair') {
        hasFriendlyMain = true;
        if (distSq(ent.x, ent.y, h.x, h.y) <= HOME_DEFENSE_ZONE_DIST * HOME_DEFENSE_ZONE_DIST) {
          return true;
        }
      }
    }
    if (!hasFriendlyMain) {
      const gate = ent.team === 0 ? BLUE_TEAM_GATE : RED_TEAM_GATE;
      return distSq(ent.x, ent.y, gate.x, gate.y) <= HOME_DEFENSE_ZONE_DIST * HOME_DEFENSE_ZONE_DIST;
    }
    return false;
  }

  function buildCannonRushDeclaration(playerIdx) {
    const p = players[playerIdx];
    const c = p.charObj || {};
    const race = p.race || p1Race;
    const isGaulzi = String(c.baseId || c.id || '').includes('gaulzi');
    const who = isGaulzi ? 'Gaulzi' : 'PrintF';
    const isAlly = p.team === 0;
    const planByRace = {
      protoss: { title: 'PHOTON CANNON RUSH', desc: 'Proxy Pylons, Photon Cannons & Shield Batteries right at their ramp' },
      terran: { title: 'PROXY BUNKER & TURRET RUSH', desc: 'Proxy Barracks, Bunkers & Missile Turrets right outside their entrance' },
      zerg: { title: 'PROXY SPINE CRAWLER RUSH', desc: 'Proxy Hatchery Creep & Spine Crawlers straight into their natural' },
      human: { title: 'GUARD TOWER RUSH', desc: 'Peasant power-built Guard Towers & Arcane Towers right at their gate' },
      orc: { title: 'WATCH TOWER & BURROW RUSH', desc: 'Proxy Watch Towers & spear-firing Orc Burrows right on their doorstep' },
      nightelf: { title: 'ANCIENT PROTECTOR TOWER RUSH', desc: 'Proxy Walking Ancient Protectors marching right up their ramp' },
      undead: { title: 'SPIRIT TOWER BLIGHT RUSH', desc: 'Proxy Blight, Frost Ziggurats & Spirit Towers right at their gate' }
    };
    const plan = planByRace[race.id] || planByRace.protoss;
    let spoken = '';
    if (isAlly) {
      spoken = isGaulzi
        ? `Yo partner! Gaulzi here on ${race.name} — you defend our shared gate, I'm immediately running a ${plan.title.toLowerCase()} with ${plan.desc}! GL HF!`
        : `PrintF reporting in on ${race.name}! Hold our shared fortress entrance while I execute a surgical ${plan.title.toLowerCase()} — ${plan.desc}!`;
    } else {
      spoken = isGaulzi
        ? `GL HF from Stockholm! Gaulzi here on ${race.name} — full disclosure: I am 100% hitting your gate with a ${plan.title.toLowerCase()} right now! Better pull workers!`
        : `GL HF! PrintF here on ${race.name}. Fair warning: I am executing a frame-perfect ${plan.title.toLowerCase()} — ${plan.desc}. Hope you scouted!`;
    }
    return { who, plan, spoken, isAlly };
  }

  function triggerCannonRushAnnouncements() {
    let delayMs = 1100;
    for (let pi = 1; pi < players.length; pi++) {
      const p = players[pi];
      if (!p?.ai?.isCannonRusher || p.ai.rushAnnounced) continue;
      p.ai.rushAnnounced = true;
      const decl = buildCannonRushDeclaration(pi);
      const charObj = p.charObj;
      const thisDelay = delayMs;
      delayMs += 2700;
      setTimeout(() => {
        if (finished) return;
        showBanner(
          `🏰 ${decl.who.toUpperCase()} (${p.race.icon} ${p.race.short}) DECLARES: ${decl.plan.title}!`,
          !decl.isAlly,
          decl.isAlly ? '#38bdf8' : '#facc15'
        );
        try {
          if (decl.isAlly) {
            showAllyFlirtToast({
              allyName: charObj?.name || decl.who,
              allyIcon: charObj?.flag || '🏰',
              allyCharId: charObj?.id || (decl.who === 'Gaulzi' ? 'gaulzi' : 'printf'),
              text: decl.spoken,
              badge: `🏰 ${decl.plan.title}`,
              emotion: 'playful_teasing',
              priority: VOICE_PRIORITY.URGENT - 2,
              queueTag: `cannon_rush_start_${pi}`,
              durationMs: 6000
            });
          } else {
            showOpponentReactionToast({
              enemyName: charObj?.name || decl.who,
              enemyIcon: charObj?.flag || '🏰',
              enemyCharId: charObj?.id || (decl.who === 'Gaulzi' ? 'gaulzi' : 'printf'),
              enemyObj: charObj,
              text: decl.spoken,
              badge: `🏰 ${decl.plan.title}`,
              emotion: 'cocky_smug',
              priority: VOICE_PRIORITY.URGENT - 2,
              queueTag: `cannon_rush_start_${pi}`,
              event: 'match_start',
              durationMs: 6200
            });
          }
        } catch {}
      }, thisDelay);
    }
  }

  // =========================================================================
  // 7. CREEP HELPERS & WORLD INIT
  // =========================================================================
  function getCreepAt(wx, wy) {
    const cx = Math.floor(wx / CREEP_CELL);
    const cy = Math.floor(wy / CREEP_CELL);
    if (cx < 0 || cy < 0 || cx >= CREEP_COLS || cy >= CREEP_ROWS) return 0;
    return creepGrid[cy * CREEP_COLS + cx];
  }

  function isOnCreep(wx, wy) {
    return getCreepAt(wx, wy) >= 0.35;
  }

  function seedInitialCreep(wx, wy, radius, kindCode = 1) {
    const rCells = Math.ceil(radius / CREEP_CELL) + 1;
    const ccx = Math.floor(wx / CREEP_CELL);
    const ccy = Math.floor(wy / CREEP_CELL);
    for (let dy = -rCells; dy <= rCells; dy++) {
      const cy = ccy + dy;
      if (cy < 0 || cy >= CREEP_ROWS) continue;
      for (let dx = -rCells; dx <= rCells; dx++) {
        const cx = ccx + dx;
        if (cx < 0 || cx >= CREEP_COLS) continue;
        const gx = (cx + 0.5) * CREEP_CELL;
        const gy = (cy + 0.5) * CREEP_CELL;
        const d = Math.hypot(gx - wx, gy - wy);
        if (d < radius) {
          const val = clamp(1.15 - d / radius, 0, 1);
          const idx = cy * CREEP_COLS + cx;
          if (val > creepGrid[idx]) {
            creepGrid[idx] = val;
            creepKindGrid[idx] = kindCode;
          }
        }
      }
    }
    creepDirty = true;
  }

  function updateCreepSimulation(dt) {
    creepTickAccum += dt;
    if (creepTickAccum < 0.16) return;
    const step = creepTickAccum;
    creepTickAccum = 0;

    // Collect active creep / blight sources (Zerg Creep & Undead Blight!)
    const sources = [];
    for (const b of buildings) {
      if (b.dead || !b.complete) continue;
      const bRace = players[b.owner]?.race;
      if (!bRace?.spreadsCreep) continue;
      const def = getBldgDef(b.owner, b.type);
      if (def.creepRadius) sources.push({ x: b.x, y: b.y, r: def.creepRadius, kindCode: bRace.creepKind === 'blight' ? 2 : 1 });
    }

    let changed = false;
    for (let cy = 0; cy < CREEP_ROWS; cy++) {
      const gy = (cy + 0.5) * CREEP_CELL;
      for (let cx = 0; cx < CREEP_COLS; cx++) {
        const gx = (cx + 0.5) * CREEP_CELL;
        let target = 0;
        let winKind = 0;
        for (let i = 0; i < sources.length; i++) {
          const s = sources[i];
          const dx = gx - s.x;
          const dy = gy - s.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < s.r * s.r) {
            const d = Math.sqrt(d2);
            const v = clamp(1.18 - d / s.r, 0, 1);
            if (v > target) {
              target = v;
              winKind = s.kindCode;
            }
          }
        }
        const idx = cy * CREEP_COLS + cx;
        const cur = creepGrid[idx];
        if (target > cur + 0.01) {
          creepGrid[idx] = Math.min(target, cur + step * 0.24);
          if (winKind) creepKindGrid[idx] = winKind;
          changed = true;
        } else if (target < cur - 0.01) {
          creepGrid[idx] = Math.max(target, cur - step * 0.14);
          changed = true;
        } else if (winKind && creepKindGrid[idx] !== winKind) {
          creepKindGrid[idx] = winKind;
          changed = true;
        }
      }
    }
    if (changed) creepDirty = true;
  }

  function redrawCreepCanvas() {
    creepDirty = false;
    const cw = creepCanvas.width;
    const ch = creepCanvas.height;
    const sx = cw / WORLD_W;
    const sy = ch / WORLD_H;
    creepCtx.clearRect(0, 0, cw, ch);

    // Layer 1: Outer rim (Purple Zerg Biomass vs Cursed Obsidian-Teal Undead Blight!)
    for (let cy = 0; cy < CREEP_ROWS; cy++) {
      for (let cx = 0; cx < CREEP_COLS; cx++) {
        const idx = cy * CREEP_COLS + cx;
        const v = creepGrid[idx];
        if (v < 0.22) continue;
        const isBlight = creepKindGrid[idx] === 2;
        creepCtx.fillStyle = isBlight ? 'rgba(30, 41, 59, 0.78)' : 'rgba(59, 17, 94, 0.72)';
        const x = (cx + 0.5) * CREEP_CELL * sx;
        const y = (cy + 0.5) * CREEP_CELL * sy;
        const r = CREEP_CELL * sx * (0.68 + v * 0.44);
        creepCtx.beginPath();
        creepCtx.arc(x, y, r, 0, Math.PI * 2);
        creepCtx.fill();
      }
    }

    // Layer 2: Inner texture (Zerg biological veins vs Undead glowing necrotic mist & runes!)
    for (let cy = 0; cy < CREEP_ROWS; cy++) {
      for (let cx = 0; cx < CREEP_COLS; cx++) {
        const idx = cy * CREEP_COLS + cx;
        const v = creepGrid[idx];
        if (v < 0.42) continue;
        const isBlight = creepKindGrid[idx] === 2;
        const x = (cx + 0.5) * CREEP_CELL * sx;
        const y = (cy + 0.5) * CREEP_CELL * sy;
        const r = CREEP_CELL * sx * (0.48 + v * 0.3);
        creepCtx.fillStyle = isBlight ? 'rgba(45, 212, 191, 0.16)' : 'rgba(92, 33, 146, 0.44)';
        creepCtx.beginPath();
        creepCtx.arc(x, y, r, 0, Math.PI * 2);
        creepCtx.fill();

        if ((cx * 7 + cy * 13) % 5 === 0) {
          creepCtx.strokeStyle = isBlight ? 'rgba(74, 222, 128, 0.32)' : 'rgba(192, 132, 252, 0.24)';
          creepCtx.lineWidth = 1.2;
          creepCtx.beginPath();
          creepCtx.moveTo(x - r * 0.5, y - r * 0.25);
          creepCtx.quadraticCurveTo(x, y + r * 0.35, x + r * 0.55, y - r * 0.1);
          creepCtx.stroke();
        }
      }
    }
  }

  // Dynamically convert an expansion site between StarCraft 2 (Minerals + Vespene Geysers)
  // and Warcraft 3 (Gold Mine + Timber Forest Groves) whenever a Town Hall is built there!
  function convertExpansionSiteUniverse(wx, wy, targetUniverse, owner, { silent = false } = {}) {
    const desired = targetUniverse === 'WC3' ? 'WC3' : 'SC2';
    let bestSite = null;
    let bestD = 265;
    for (const s of BASE_SITES) {
      const d = dist(wx, wy, s.x, s.y);
      if (d < bestD) {
        bestD = d;
        bestSite = s;
      }
    }
    if (!bestSite) return false;
    if (siteUniverses[bestSite.id] === desired) return false;

    siteUniverses[bestSite.id] = desired;
    for (const r of resources) {
      if (r.siteId !== bestSite.id) continue;
      r.universe = desired;
      const baseKind = r.baseKind || r.kind;
      const sIdx = Number.isFinite(r.slotIdx) ? r.slotIdx : 3;
      if (desired === 'WC3') {
        // Authentic Warcraft 3 Base: Center 3 nodes = 15,000-Gold Mine, Outer 4 + 2 nodes = 6 Lush Forest Lumber Groves!
        if (baseKind === 'mineral' && sIdx >= 2 && sIdx <= 4) {
          r.kind = 'mineral';
          r.isMineCenter = sIdx === 3;
          r.radius = sIdx === 3 ? 25 : 17;
          if (r.amount > 0 && r.amount < 4000) {
            r.amount = Math.max(r.amount, 5000);
            r.maxAmount = Math.max(r.maxAmount, 5000);
          }
        } else {
          r.kind = 'geyser';
          r.isMineCenter = false;
          r.wc3LumberTree = true;
          r.radius = 21;
        }
      } else {
        // Authentic StarCraft 2 Base: 7 Mineral Patches + 2 Vespene Geysers!
        r.kind = baseKind;
        r.isMineCenter = baseKind === 'mineral' && sIdx === 3;
        r.wc3LumberTree = false;
        r.radius = baseKind === 'geyser' ? 22 : 17;
      }
      if (!silent) {
        addFx({
          kind: 'ring',
          x: r.x,
          y: r.y,
          r: 6,
          maxR: 28,
          life: 0.48,
          maxLife: 0.48,
          col: desired === 'WC3' ? (r.kind === 'mineral' ? '#facc15' : '#4ade80') : '#38bdf8'
        });
      }
    }

    if (!silent) {
      const col = desired === 'WC3' ? '#facc15' : '#38bdf8';
      addFx({ kind: 'ring', x: bestSite.x, y: bestSite.y, r: 28, maxR: 155, life: 0.72, maxLife: 0.72, col });
      addFx({
        kind: 'text',
        x: bestSite.x,
        y: bestSite.y - 42,
        text: desired === 'WC3' ? '🪙 WARCRAFT 3 BASE!' : '💎 STARCRAFT 2 BASE!',
        col,
        life: 1.75,
        maxLife: 1.75
      });
      if (owner === 0) {
        playZergSfx('upgrade');
        showBanner(
          desired === 'WC3'
            ? '✨ SC2 Expansion converted → Warcraft 3 Resource Base (🪙 Gold Mine + 🌲 Timber Forest)!'
            : '✨ WC3 Expansion converted → StarCraft 2 Resource Base (💎 Minerals + ☢️ Vespene Geysers)!',
          false,
          col
        );
      }
    }
    return true;
  }

  // Global SC2 × WC3 Durability Scaling — gives every unit, Hero, building, tower & creep noticeably more HP
  // so battles last longer, micro/spells shine, and bases feel sturdy!
  const RTS_GLOBAL_UNIT_HP_MULT = 1.45;
  const RTS_GLOBAL_BLDG_HP_MULT = 1.42;

  // Smart Automatic Worker Routing: sends newly spawned, post-build, post-repair, depleted, or idle workers
  // to the single most useful resource across ALL your completed bases (dynamically balancing Gas/Lumber & least-saturated Minerals/Gold)!
  function assignWorkerToBestJob(u, { preferBase = null, allowGas = true, quiet = true } = {}) {
    if (!u || u.dead || u.type !== 'drone' || u.isMule) return false;
    const owner = u.owner;
    const pState = players[owner] || { minerals: 0, gas: 0 };
    const myBases = buildings.filter((b) => !b.dead && b.owner === owner && b.complete && (b.type === 'hatchery' || b.type === 'lair'));

    // Count workers currently assigned per resource node, total mineral harvesters, and total gas/lumber harvesters
    const nodeCounts = new Map();
    let totalMineralWorkers = 0;
    let totalGasWorkers = 0;
    for (const w of units) {
      if (w.dead || w.owner !== owner || w.type !== 'drone' || w.isMule || w.id === u.id) continue;
      if ((w.order === 'harvest' || w.order === 'return_cargo') && w.harvestNodeId != null) {
        nodeCounts.set(w.harvestNodeId, (nodeCounts.get(w.harvestNodeId) || 0) + 1);
        const r = getResourceById(w.harvestNodeId);
        if (r && r.kind === 'mineral') totalMineralWorkers += 1;
        else if (r && r.kind === 'geyser') totalGasWorkers += 1;
      }
    }

    const totalWorkers = totalMineralWorkers + totalGasWorkers + 1;
    const isWc3Owner = players[owner]?.race?.universe === 'WC3';

    // 1. Dynamic Gas (SC2) / Lumber (WC3) Demand across ALL your bases!
    const gasStarved = isWc3Owner
      ? (pState.gas < 180 || pState.gas < pState.minerals * 0.55)
      : (pState.gas < 450 || pState.gas < pState.minerals * 0.85);
    const gasOverflowing = !isWc3Owner && pState.gas > 950 && pState.minerals < 220;
    const targetWc3LumberW = Math.max(2, Math.min(10, Math.round(totalWorkers * (gasStarved ? 0.34 : 0.27))));
    const minGoldBeforeGas = isWc3Owner ? 4 : 4;

    if (allowGas && !gasOverflowing && totalMineralWorkers >= minGoldBeforeGas && (!isWc3Owner || totalGasWorkers < targetWc3LumberW)) {
      let bestGasNode = null;
      let bestGasScore = Infinity;
      for (const r of resources) {
        if (r.kind !== 'geyser' || r.amount <= 0) continue;
        const ext = r.extractorId ? getEntityById(r.extractorId) : null;
        const validExt = Boolean(ext && !ext.dead && ext.owner === owner && ext.complete);
        const nearFriendlyBase = myBases.some((b) => dist(b.x, b.y, r.x, r.y) < 310);
        const canHarvestWc3Timber = r.universe === 'WC3' && nearFriendlyBase;
        if (!validExt && !canHarvestWc3Timber) continue;
        const maxGasW = validExt ? 3 : isWc3Owner ? 3 : 2;
        const curCnt = nodeCounts.get(r.id) || 0;
        if (curCnt >= maxGasW) continue;
        const refX = preferBase ? preferBase.x : u.x;
        const refY = preferBase ? preferBase.y : u.y;
        const needBonus = gasStarved ? -190 : 0;
        const score = curCnt * 250 + dist(refX, refY, r.x, r.y) * 0.55 - (validExt ? 160 : 0) + needBonus;
        if (score < bestGasScore) {
          bestGasScore = score;
          bestGasNode = r;
        }
      }
      if (bestGasNode) {
        u.order = 'harvest';
        u.harvestNodeId = bestGasNode.id;
        u.path = null;
        u.idleSec = 0;
        if (!quiet && owner === 0) {
          addFx({ kind: 'ripple', x: bestGasNode.x, y: bestGasNode.y, r: 14, life: 0.35, maxLife: 0.35, col: '#34d399' });
        }
        return true;
      }
    }

    // 2. Compute Mineral/Gold worker load & active patch capacity per friendly Base!
    const baseLoad = new Map();
    const basePatches = new Map();
    for (const b of myBases) {
      baseLoad.set(b.id, 0);
      basePatches.set(b.id, 0);
    }
    const patchHostMap = new Map();
    for (const r of resources) {
      if (r.kind !== 'mineral' || r.amount <= 0) continue;
      let nearestB = null;
      let bestBD = 290;
      for (const b of myBases) {
        const d = dist(b.x, b.y, r.x, r.y);
        if (d < bestBD) { bestBD = d; nearestB = b; }
      }
      if (nearestB) {
        patchHostMap.set(r.id, nearestB);
        basePatches.set(nearestB.id, (basePatches.get(nearestB.id) || 0) + 1);
        baseLoad.set(nearestB.id, (baseLoad.get(nearestB.id) || 0) + (nodeCounts.get(r.id) || 0));
      }
    }

    const activeBases = myBases.filter((b) => (basePatches.get(b.id) || 0) > 0);
    const avgLoadPerBase = activeBases.length > 0 ? totalMineralWorkers / activeBases.length : 8;

    // 3. Pick the best active Mineral Patch / Gold Mine across ALL friendly bases
    //    (Strongly favors empty/under-saturated expansions, Rich Gold minerals, and least-crowded patches!)
    let bestPatch = null;
    let bestPatchScore = Infinity;
    const refX = preferBase ? preferBase.x : u.x;
    const refY = preferBase ? preferBase.y : u.y;
    for (const r of resources) {
      if (r.kind !== 'mineral' || r.amount <= 0) continue;
      const hostBase = patchHostMap.get(r.id) || null;
      if (activeBases.length > 0 && !hostBase) continue;
      const patchCnt = nodeCounts.get(r.id) || 0;
      const bLoad = hostBase ? (baseLoad.get(hostBase.id) || 0) : 0;
      const bIdeal = hostBase ? Math.max(6, Math.min(14, (basePatches.get(hostBase.id) || 4) * 2)) : 12;
      const underSatBonus = hostBase && bLoad < Math.min(bIdeal, avgLoadPerBase) ? -220 * (1 - bLoad / Math.max(1, bIdeal)) : 0;
      const emptyBaseBonus = hostBase && bLoad < 3 ? -260 : 0;
      const overSatPenalty = bLoad >= bIdeal ? (bLoad - bIdeal + 1) * 340 : bLoad * 24;
      const preferBonus = preferBase && hostBase && preferBase.id === hostBase.id && bLoad < bIdeal ? -240 : 0;
      const richBonus = r.rich ? -160 : 0;
      const score = patchCnt * 310 + overSatPenalty + underSatBonus + emptyBaseBonus + dist(refX, refY, r.x, r.y) * 0.28 + preferBonus + richBonus;
      if (score < bestPatchScore) {
        bestPatchScore = score;
        bestPatch = r;
      }
    }

    // Fallback: if all friendly base patches depleted, pick nearest remaining active mineral patch anywhere on map!
    if (!bestPatch) {
      bestPatch = findNearestMineral(u.x, u.y, 2600);
    }
    if (bestPatch) {
      u.order = 'harvest';
      u.harvestNodeId = bestPatch.id;
      u.path = null;
      u.idleSec = 0;
      if (!quiet && owner === 0) {
        addFx({ kind: 'ripple', x: bestPatch.x, y: bestPatch.y, r: 14, life: 0.35, maxLife: 0.35, col: '#38bdf8' });
      }
      return true;
    }
    return false;
  }

  // Automatic Multi-Base Worker Rebalancer:
  //  • When a new Expansion completes -> automatically transfers surplus workers from older bases!
  //  • When a new Gas Extractor / Refinery / Assimilator / Lumber Mill completes -> auto-fills it!
  //  • Periodically keeps Minerals/Gold & Gas/Lumber balanced across ALL your completed bases!
  function rebalanceWorkersAcrossBases(owner, { focusBase = null, focusExtractor = null, maxTransfers = 2, silent = true } = {}) {
    const pState = players[owner];
    if (!pState) return 0;
    const race = pState.race || p1Race;
    const isWc3 = race.universe === 'WC3';
    const myBases = buildings.filter((b) => !b.dead && b.owner === owner && b.complete && (b.type === 'hatchery' || b.type === 'lair'));
    if (!myBases.length) return 0;

    // Eligible workers: currently harvesting (not carrying cargo, not building/repairing, not manually commanded recently)
    const movableWorkers = units.filter(
      (w) =>
        !w.dead &&
        w.owner === owner &&
        w.type === 'drone' &&
        !w.isMule &&
        w.militiaTimer <= 0 &&
        w.order === 'harvest' &&
        w.cargoAmt === 0 &&
        (w.manualHarvestUntil || 0) <= matchTime
    );
    if (!movableWorkers.length) return 0;

    // Build per-node & per-base worker maps across ALL harvesting workers (including cargo returners)
    const allHarvesters = units.filter(
      (w) => !w.dead && w.owner === owner && w.type === 'drone' && !w.isMule && (w.order === 'harvest' || w.order === 'return_cargo')
    );
    const nodeCounts = new Map();
    const baseWorkers = new Map();
    const basePatches = new Map();
    for (const b of myBases) {
      baseWorkers.set(b.id, []);
      basePatches.set(b.id, []);
    }
    const patchToBase = new Map();
    for (const r of resources) {
      if (r.kind !== 'mineral' || r.amount <= 0) continue;
      let bestB = null;
      let bestD = 290;
      for (const b of myBases) {
        const d = dist(b.x, b.y, r.x, r.y);
        if (d < bestD) { bestD = d; bestB = b; }
      }
      if (bestB) {
        patchToBase.set(r.id, bestB);
        basePatches.get(bestB.id).push(r);
      }
    }

    let totalMinW = 0;
    let totalGasW = 0;
    for (const w of allHarvesters) {
      if (w.harvestNodeId == null) continue;
      nodeCounts.set(w.harvestNodeId, (nodeCounts.get(w.harvestNodeId) || 0) + 1);
      const r = getResourceById(w.harvestNodeId);
      if (r && r.kind === 'mineral') {
        totalMinW += 1;
        const hb = patchToBase.get(r.id);
        if (hb && baseWorkers.has(hb.id)) baseWorkers.get(hb.id).push(w);
      } else if (r && r.kind === 'geyser') {
        totalGasW += 1;
      }
    }

    const pickPatchAtBase = (base) => {
      const patches = basePatches.get(base.id) || [];
      if (!patches.length) return null;
      return patches
        .slice()
        .sort((a, b) => (nodeCounts.get(a.id) || 0) - (nodeCounts.get(b.id) || 0) || (b.rich ? 1 : 0) - (a.rich ? 1 : 0))[0];
    };

    const pickSurplusMineralWorker = (excludeBaseId = null, minRemainingAtDonor = 4) => {
      let bestW = null;
      let bestLoad = 0;
      for (const b of myBases) {
        if (b.id === excludeBaseId) continue;
        const bList = baseWorkers.get(b.id) || [];
        const hasPatches = (basePatches.get(b.id) || []).length > 0;
        const effectiveMin = hasPatches ? minRemainingAtDonor : 0; // Empty/mined-out base can donate ALL its workers!
        if (bList.length <= effectiveMin) continue;
        const candidate = bList.find((w) => movableWorkers.includes(w));
        if (candidate && (bList.length > bestLoad || !hasPatches)) {
          bestLoad = hasPatches ? bList.length : 999;
          bestW = { worker: candidate, donorBase: b };
        }
      }
      return bestW;
    };

    let transferred = 0;

    // 1. Priority: Newly Completed Gas Extractor / Refinery / Assimilator (SC2) or Lumber Mill (WC3)!
    if (focusExtractor && !focusExtractor.dead && focusExtractor.complete) {
      let targetGasRes = focusExtractor.geyserId ? getResourceById(focusExtractor.geyserId) : null;
      if (!targetGasRes && isWc3) {
        targetGasRes = resources
          .filter((r) => r.kind === 'geyser' && r.amount > 0 && dist(focusExtractor.x, focusExtractor.y, r.x, r.y) < 320)
          .sort((a, b) => dist(focusExtractor.x, focusExtractor.y, a.x, a.y) - dist(focusExtractor.x, focusExtractor.y, b.x, b.y))[0] || null;
      }
      if (targetGasRes && targetGasRes.amount > 0) {
        const wantCnt = isWc3 ? 2 : 3;
        const curCnt = nodeCounts.get(targetGasRes.id) || 0;
        const need = Math.max(0, Math.min(maxTransfers, wantCnt - curCnt));
        for (let k = 0; k < need; k++) {
          const picked = pickSurplusMineralWorker(null, 4);
          if (!picked) break;
          const { worker, donorBase } = picked;
          const prevId = worker.harvestNodeId;
          worker.harvestNodeId = targetGasRes.id;
          worker.order = 'harvest';
          worker.path = null;
          nodeCounts.set(prevId, Math.max(0, (nodeCounts.get(prevId) || 1) - 1));
          nodeCounts.set(targetGasRes.id, (nodeCounts.get(targetGasRes.id) || 0) + 1);
          const dArr = baseWorkers.get(donorBase.id);
          const di = dArr.indexOf(worker);
          if (di >= 0) dArr.splice(di, 1);
          const mi = movableWorkers.indexOf(worker);
          if (mi >= 0) movableWorkers.splice(mi, 1);
          transferred += 1;
        }
        if (transferred > 0 && owner === 0 && !silent) {
          addFx({ kind: 'ripple', x: targetGasRes.x, y: targetGasRes.y, r: 20, life: 0.55, maxLife: 0.55, col: '#34d399' });
          showBanner(`${isWc3 ? '🪵' : '☢️'} Auto-assigned ${transferred} workers to ${isWc3 ? 'Lumber' : bInfo(0, 'extractor').name}!`, false, '#34d399');
        }
        return transferred;
      }
    }

    // 2. Priority: Newly Completed Expansion Base -> Pull surplus workers from crowded/older bases!
    if (focusBase && !focusBase.dead && focusBase.complete) {
      const targetPatches = basePatches.get(focusBase.id) || [];
      if (targetPatches.length > 0) {
        const activeBaseCount = Math.max(1, myBases.filter((b) => (basePatches.get(b.id) || []).length > 0).length);
        const evenTarget = Math.min(targetPatches.length * 2, Math.max(3, Math.floor(totalMinW / activeBaseCount)));
        const curAtNew = (baseWorkers.get(focusBase.id) || []).length;
        const want = Math.max(0, Math.min(maxTransfers, evenTarget - curAtNew));
        for (let k = 0; k < want; k++) {
          const picked = pickSurplusMineralWorker(focusBase.id, 4);
          if (!picked) break;
          const patch = pickPatchAtBase(focusBase);
          if (!patch) break;
          const { worker, donorBase } = picked;
          const prevId = worker.harvestNodeId;
          worker.harvestNodeId = patch.id;
          worker.order = 'harvest';
          worker.path = null;
          nodeCounts.set(prevId, Math.max(0, (nodeCounts.get(prevId) || 1) - 1));
          nodeCounts.set(patch.id, (nodeCounts.get(patch.id) || 0) + 1);
          baseWorkers.get(focusBase.id).push(worker);
          const dArr = baseWorkers.get(donorBase.id);
          const di = dArr.indexOf(worker);
          if (di >= 0) dArr.splice(di, 1);
          const mi = movableWorkers.indexOf(worker);
          if (mi >= 0) movableWorkers.splice(mi, 1);
          transferred += 1;
        }
        if (transferred > 0 && owner === 0 && !silent) {
          addFx({ kind: 'ring', x: focusBase.x, y: focusBase.y, r: 24, maxR: 72, life: 0.65, maxLife: 0.65, col: '#38bdf8' });
          showBanner(`👷 Auto-distributed ${transferred} workers to your new ${bInfo(0, focusBase.type).name}!`, false, '#38bdf8');
        }
        return transferred;
      }
    }

    // 3. Ongoing Automatic Balance Across ALL Bases & Resources (Minerals/Gold <-> Expansions <-> Gas/Lumber!)
    // 3a. Fill any under-staffed completed Gas Extractor (SC2) or Timber Forest (WC3) when needed
    const totalAllW = totalMinW + totalGasW;
    const needGas = isWc3
      ? totalGasW < Math.max(2, Math.round(totalAllW * (pState.gas < 180 ? 0.34 : 0.27)))
      : (pState.gas < 550 || pState.gas < pState.minerals * 0.85);
    if (needGas && totalMinW >= 5) {
      for (const r of resources) {
        if (transferred >= maxTransfers) break;
        if (r.kind !== 'geyser' || r.amount <= 0) continue;
        const ext = r.extractorId ? getEntityById(r.extractorId) : null;
        const validExt = Boolean(ext && !ext.dead && ext.owner === owner && ext.complete);
        const nearB = myBases.some((b) => dist(b.x, b.y, r.x, r.y) < 310);
        if (!validExt && !(r.universe === 'WC3' && nearB)) continue;
        const cap = validExt ? 3 : 3;
        if ((nodeCounts.get(r.id) || 0) >= cap) continue;
        const picked = pickSurplusMineralWorker(null, 5);
        if (!picked) break;
        const { worker, donorBase } = picked;
        const prevId = worker.harvestNodeId;
        worker.harvestNodeId = r.id;
        worker.order = 'harvest';
        worker.path = null;
        nodeCounts.set(prevId, Math.max(0, (nodeCounts.get(prevId) || 1) - 1));
        nodeCounts.set(r.id, (nodeCounts.get(r.id) || 0) + 1);
        const dArr = baseWorkers.get(donorBase.id);
        const di = dArr.indexOf(worker);
        if (di >= 0) dArr.splice(di, 1);
        const mi = movableWorkers.indexOf(worker);
        if (mi >= 0) movableWorkers.splice(mi, 1);
        transferred += 1;
        break;
      }
    }

    // 3b. If Gas/Lumber is heavily over-accumulated while Minerals/Gold is starving, shift 1 worker back to Minerals/Gold!
    if (transferred < maxTransfers && ((pState.gas > 950 && pState.minerals < 220 && totalGasW >= 3) || (isWc3 && totalGasW > Math.max(4, Math.round(totalAllW * 0.45)) && pState.minerals < 260))) {
      const gasWorker = movableWorkers.find((w) => {
        const r = getResourceById(w.harvestNodeId);
        return r && r.kind === 'geyser';
      });
      if (gasWorker && assignWorkerToBestJob(gasWorker, { allowGas: false, quiet: true })) {
        transferred += 1;
      }
    }

    // 3c. Balance Mineral/Gold workers evenly across ALL completed active bases (favoring Rich Gold & empty expansions!)
    const activeBases = myBases.filter((b) => (basePatches.get(b.id) || []).length > 0);
    if (transferred < maxTransfers && activeBases.length >= 2) {
      activeBases.sort((a, b) => {
        const aRich = (basePatches.get(a.id) || []).some((p) => p.rich) ? 1 : 0;
        const bRich = (basePatches.get(b.id) || []).some((p) => p.rich) ? 1 : 0;
        return ((baseWorkers.get(a.id)?.length || 0) - aRich * 1.5) - ((baseWorkers.get(b.id)?.length || 0) - bRich * 1.5);
      });
      const needyBase = activeBases[0];
      const needyCnt = (baseWorkers.get(needyBase.id) || []).length;
      const needyCap = Math.max(6, (basePatches.get(needyBase.id) || []).length * 2);
      if (needyCnt < needyCap) {
        let donor = null;
        let maxDonorCnt = needyCnt + 2;
        for (const b of myBases) {
          if (b.id === needyBase.id) continue;
          const cnt = (baseWorkers.get(b.id) || []).length;
          const bHasPatches = (basePatches.get(b.id) || []).length > 0;
          if ((!bHasPatches && cnt > 0) || cnt > maxDonorCnt) {
            maxDonorCnt = bHasPatches ? cnt : 999;
            donor = b;
          }
        }
        if (donor) {
          const w = (baseWorkers.get(donor.id) || []).find((cand) => movableWorkers.includes(cand));
          const patch = pickPatchAtBase(needyBase);
          if (w && patch) {
            w.harvestNodeId = patch.id;
            w.order = 'harvest';
            w.path = null;
            transferred += 1;
          }
        }
      }
    }

    return transferred;
  }

  let workerRebalanceTimer = 2.0;

  // Spawn helpers
  function createBuilding(owner, type, x, y, complete = false) {
    const def = getBldgDef(owner, type);
    const race = players[owner]?.race || p1Race;
    const rStats = race.stats || {};
    const scaledMaxHp = Math.round(def.hp * (rStats.hpMult || 1) * RTS_GLOBAL_BLDG_HP_MULT);
    const maxShield = rStats.shieldRatio > 0 ? Math.round(def.hp * rStats.shieldRatio * RTS_GLOBAL_BLDG_HP_MULT) : 0;
    const isMacroBase = def.isTownHall && !race.usesLarva;
    const isShieldBat = Boolean(def.isShieldBattery);
    const isMoonWell = race.id === 'nightelf' && type === 'supply_depot';
    const b = {
      id: nextEntId++,
      isBuilding: true,
      owner,
      team: getPlayerMeta(owner).team,
      type,
      x,
      y,
      radius: def.radius,
      hp: complete ? scaledMaxHp : Math.max(40, Math.round(scaledMaxHp * 0.14)),
      maxHp: scaledMaxHp,
      shield: complete ? maxShield : Math.round(maxShield * 0.15),
      maxShield,
      lastDamagedAt: -99,
      energy: isShieldBat ? 110 : isMacroBase ? 60 : 0,
      maxEnergy: isShieldBat ? (def.shieldEnergyMax || 160) : isMacroBase ? 200 : 0,
      complete,
      buildTime: def.time,
      buildProgress: complete ? def.time : 0,
      dead: false,
      // Town Hall & Production Building Rally / Queue / Abilities
      rallyX: x + (owner <= 1 ? 105 : -105),
      rallyY: y + (owner === 0 || owner === 3 ? -80 : 80),
      rallyResourceId: null,
      larvaTimer: 11,
      injectTimer: 0,
      injectTotal: 22,
      injectQueue: 0, // SC2 LotV stackable Queen injects waiting to run back-to-back!
      chronoTimer: 0, // Protoss Nexus Chrono Boost (2.0x train/research speed!)
      isWarpGate: false, // Protoss Gateway -> Warp Gate transform!
      warpCd: 0,
      warpCdMax: 8.5,
      shieldBeamTargetId: null, // Protoss Shield Battery active shield restore beam!
      addon: null, // Terran Swappable Add-On: null | 'reactor' | 'tech_lab'
      lifted: false, // Terran Flying Building Lift-Off state!
      uprooted: false, // Night Elf Living Ancient Uproot walking & melee combat state!
      flyTx: x,
      flyTy: y,
      landAfterFly: false,
      moonWater: isMoonWell ? 200 : 0, // Night Elf depletable/refillable Moon Well reservoir!
      moonWaterMax: isMoonWell ? 240 : 0,
      garrisonedPeons: [], // Orc Burrow Peon Garrison (up to 4 Peons firing rapid spears!)
      healCd: 0,      // Night Elf Moon Well auto-heal cooldown!
      builderId: null,
      queue: [], // e.g. [{ kind:'unit', unitType:'zergling', left, total }, { kind:'lair', left, total }, { kind:'upgrade', upgId, left, total }]
      // Turret / Tumor specific
      atkCd: 0,
      attackAnim: 0,
      attackTargetX: x,
      attackTargetY: y,
      childSpawned: false,
      tumorCd: 11,
      geyserId: null
    };
    buildings.push(b);
    if (def.isTownHall) {
      convertExpansionSiteUniverse(x, y, race.universe || 'SC2', owner, { silent: complete });
    }
    if (complete && def.creepRadius && race.spreadsCreep) {
      seedInitialCreep(x, y, def.creepRadius * 0.85, race.creepKind === 'blight' ? 2 : 1);
    }
    recalcSupply(owner);
    return b;
  }

  function createUnit(owner, type, x, y, extra = {}) {
    const def = getUnitDef(owner, type);
    const isNeutral = owner < 0 || !players[owner];
    const race = isNeutral ? null : (players[owner]?.race || p1Race);
    const rStats = race?.stats || {};
    const scaledMaxHp =
      type === 'larva'
        ? def.hp
        : Math.round(def.hp * (isNeutral || type === 'egg' ? 1 : (rStats.hpMult || 1)) * RTS_GLOBAL_UNIT_HP_MULT);
    const maxShield = (isNeutral || type === 'larva' || type === 'egg')
      ? 0
      : (def.shield != null
        ? Math.round(def.shield * RTS_GLOBAL_UNIT_HP_MULT)
        : (rStats.shieldRatio > 0 ? Math.round(scaledMaxHp * rStats.shieldRatio) : 0));
    const u = {
      id: nextEntId++,
      isUnit: true,
      owner,
      team: getPlayerMeta(owner).team,
      type,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: owner <= 1 ? -0.5 : 2.6,
      radius: def.radius,
      hp: extra.hp ?? scaledMaxHp,
      maxHp: extra.maxHp ?? scaledMaxHp,
      shield: maxShield,
      maxShield,
      energy: def.startEnergy || 0,
      maxEnergy: def.maxEnergy || 0,
      dead: false,
      atkCd: 0,
      lastDamagedAt: -99,
      lastAttackedAt: -99,
      // Race-authentic Buffs & Modes
      stimTimer: 0,
      bloodlustTimer: 0,
      afterburnerTimer: 0,
      slowTimer: 0,
      ensnareTimer: 0, // Orc Wolf Raider Ensnare (roots & grounds flyers!)
      revealedTimer: 0, // Dust of Appearance / Scanner Sweep reveal!
      warpInTimer: extra.warpInTimer || 0, // Protoss Warp Gate 2.4s materialization!
      tpChannelTimer: 0, // WC3 Scroll of Town Portal channel!
      tpDestX: x,
      tpDestY: y,
      blinkCd: 0,
      siegeMode: false,
      defendMode: false,
      militiaTimer: 0,
      // Authentic Warcraft 3 Altar Hero Progression (Lv 1–10, XP, Revival, 3-Slot Shop Inventory & Buffs!)
      isHero: Boolean(def.isHero),
      heroLevel: Math.max(1, Math.min(10, Number(extra.heroLevel) || 1)),
      heroXp: Math.max(0, Number(extra.heroXp) || 0),
      items: def.isHero && race?.universe === 'WC3' ? (Array.isArray(extra.items) ? extra.items.slice(0, 3) : ['town_portal']) : [],
      bonusDmg: Number(extra.bonusDmg) || 0,
      avatarTimer: 0,
      windWalkTimer: 0,
      metaTimer: 0,
      frostArmorTimer: 0,
      bladestormTimer: 0,
      isMule: Boolean(extra.isMule),
      muleLife: extra.muleLife || 0,
      isSkeleton: Boolean(extra.isSkeleton),
      summonLife: extra.summonLife || 0,
      // Authentic WC3 Neutral Creep Camp state!
      isCreep: Boolean(extra.isCreep),
      homeX: extra.homeX ?? x,
      homeY: extra.homeY ?? y,
      creepBounty: extra.creepBounty || 0,
      creepXp: extra.creepXp || 0,
      creepAggro: false,
      creepDropsItem: Boolean(extra.creepDropsItem),
      healBeamTargetId: null,
      // Orders
      order: 'idle', // 'idle' | 'move' | 'attack_move' | 'attack_target' | 'hold' | 'patrol' | 'harvest' | 'return_cargo' | 'build' | 'constructing' | 'repair' | 'cast'
      tx: x,
      ty: y,
      patrolStartX: x,
      patrolStartY: y,
      targetId: null,
      // Worker state
      cargoType: null, // 'minerals' | 'gas'
      cargoAmt: 0,
      harvestNodeId: null,
      harvestTimer: 0,
      idleSec: 0,
      autoWorkCooldown: 0,
      buildSpec: null, // { bldgType, x, y, geyserId }
      constructBldgId: null,
      repairTargetId: null,
      // Caster state
      castSpec: null, // { ability, tx, ty, targetId, silent }
      injectHatchId: extra.injectHatchId || null, // Dedicated home Hatchery/Lair for Zerg Injecting Queen!
      // Larva / Egg state
      hatcheryId: extra.hatcheryId || null,
      orbitSlot: extra.orbitSlot ?? Math.random() * Math.PI * 2,
      morphTo: extra.morphTo || null,
      morphCount: extra.morphCount || 1,
      morphLeft: extra.morphLeft || 0,
      morphTotal: extra.morphTotal || 1,
      morphSupply: extra.morphSupply || 0,
      animPhase: Math.random() * Math.PI * 2,
      hitFlash: 0
    };
    // Apply Hero Level bonus stats when revived/created above Lv 1!
    if (u.isHero && u.heroLevel > 1) {
      const lvGain = u.heroLevel - 1;
      u.maxHp += lvGain * 65;
      u.hp = u.maxHp;
      u.maxEnergy += lvGain * 18;
      u.energy = u.maxEnergy;
    }
    units.push(u);
    if (!isNeutral) recalcSupply(owner);
    return u;
  }

  // Authentic Warcraft 3 Hero XP & Level-Up Engine (Lv 1 → Lv 10!)
  function awardHeroXp(killerTeam, wx, wy, xpAmt = 35) {
    const heroes = units.filter((h) => !h.dead && h.team === killerTeam && h.isHero && (h.heroLevel || 1) < 10 && dist(h.x, h.y, wx, wy) <= 440);
    if (!heroes.length) return;
    const share = Math.max(15, Math.round(xpAmt / Math.sqrt(heroes.length)));
    for (const h of heroes) {
      h.heroXp = (h.heroXp || 0) + share;
      let needed = (h.heroLevel || 1) * 120;
      while (h.heroXp >= needed && h.heroLevel < 10) {
        h.heroXp -= needed;
        h.heroLevel += 1;
        h.maxHp += 65;
        h.hp = Math.min(h.maxHp, h.hp + 115);
        h.maxEnergy = (h.maxEnergy || 220) + 18;
        h.energy = Math.min(h.maxEnergy, (h.energy || 0) + 45);
        needed = h.heroLevel * 120;
        addFx({ kind: 'beam', x0: h.x, y0: h.y - 160, x1: h.x, y1: h.y, life: 0.72, maxLife: 0.72, col: '#fde047' });
        addFx({ kind: 'ring', x: h.x, y: h.y, r: 10, maxR: 62, life: 0.65, maxLife: 0.65, col: '#facc15' });
        addFx({ kind: 'text', x: h.x, y: h.y - 28, text: `👑 LEVEL ${h.heroLevel}!`, col: '#fde047', life: 1.8, maxLife: 1.8 });
        if (h.owner === 0) {
          playZergSfx('upgrade');
          showBanner(`👑 ${uInfo(0, h.type).name} reached LEVEL ${h.heroLevel}! (+45 Max HP, +Dmg & stronger Hero spells!)`, false, '#fde047');
        }
      }
    }
  }

  function recalcSupply(owner) {
    const p = players[owner];
    let used = 0;
    let cap = 0;
    for (const b of buildings) {
      if (b.dead || b.owner !== owner || !b.complete) continue;
      const def = getBldgDef(owner, b.type);
      if (def.supGain) cap += def.supGain;
      for (const q of b.queue) {
        if (q.kind === 'unit') used += getUnitDef(owner, q.unitType).sup || 0;
      }
    }
    for (const u of units) {
      if (u.dead || u.owner !== owner) continue;
      if (u.isMule || u.isSkeleton) continue; // Summoned MULEs & Skeletons cost 0 supply!
      const def = getUnitDef(owner, u.type);
      if (u.type === 'egg') {
        used += u.morphSupply || 0;
      } else if ((u.type === 'zergling' || u.type === 'baneling') && (def.count || 1) >= 2) {
        used += 0.5;
      } else {
        used += def.sup || 0;
      }
      if (def.supGain) cap += def.supGain;
    }
    p.supplyUsed = Math.ceil(used);
    p.supplyCap = Math.min(getMaxSupplyForOwner(owner), cap);
    if (owner === 0 && p.supplyUsed > stats.peakSupply) {
      stats.peakSupply = p.supplyUsed;
    }
  }

  function hasTech(owner, reqId) {
    if (!reqId) return true;
    for (const b of buildings) {
      if (b.dead || b.owner !== owner || !b.complete) continue;
      if (b.type === reqId) return true;
      if (reqId === 'lair' && b.type === 'lair') return true;
      if (reqId === 'hatchery' && (b.type === 'hatchery' || b.type === 'lair')) return true;
    }
    return false;
  }

  function getEntityById(id) {
    if (id == null) return null;
    for (let i = 0; i < units.length; i++) if (units[i].id === id && !units[i].dead) return units[i];
    for (let i = 0; i < buildings.length; i++) if (buildings[i].id === id && !buildings[i].dead) return buildings[i];
    return null;
  }

  function getResourceById(id) {
    if (id == null) return null;
    for (let i = 0; i < resources.length; i++) if (resources[i].id === id && resources[i].amount > 0) return resources[i];
    return null;
  }

  function addFx(fx) {
    if (effects.length >= 160) effects.shift();
    effects.push(fx);
  }

  // Initialize Map Bases (SC2 Mineral/Vespene & WC3 Gold Mine/Timber bases), Starting Town Halls & Workers!
  function initWorld() {
    for (const site of BASE_SITES) {
      // Starting bases match their player's universe; rich gold thirds start WC3 & naturals start SC2 so both conversion directions shine!
      const startUniv =
        site.ownerStart >= 0
          ? playerRaces[site.ownerStart]?.universe || 'SC2'
          : site.rich
          ? 'WC3'
          : 'SC2';
      siteUniverses[site.id] = startUniv;

      // 7 Mineral Patches (SC2) OR Warcraft 3 Gold Mine (center 3) + 4 Outer Forest Lumber Groves (WC3)!
      const arcSpread = 1.48;
      for (let i = 0; i < 7; i++) {
        const t = i / 6 - 0.5;
        const ang = site.mineralArc + t * arcSpread;
        const r = 132 + (i % 2 === 0 ? 12 : -4);
        const isWc3Gold = startUniv === 'WC3' && i >= 2 && i <= 4;
        const isWc3Tree = startUniv === 'WC3' && !isWc3Gold;
        resources.push({
          id: nextEntId++,
          kind: isWc3Tree ? 'geyser' : 'mineral',
          baseKind: 'mineral',
          slotIdx: i,
          universe: startUniv,
          isMineCenter: i === 3,
          wc3LumberTree: isWc3Tree,
          siteId: site.id,
          rich: site.rich,
          x: clamp(site.x + Math.cos(ang) * r, 48, WORLD_W - 48),
          y: clamp(site.y + Math.sin(ang) * r, 48, WORLD_H - 48),
          radius: isWc3Gold && i === 3 ? 25 : isWc3Tree ? 21 : 17,
          amount: isWc3Gold ? (site.rich ? 6500 : 5000) : (site.rich ? 1800 : 1500),
          maxAmount: isWc3Gold ? (site.rich ? 6500 : 5000) : (site.rich ? 1800 : 1500),
          extractorId: null
        });
      }
      // 2 Vespene Geysers (SC2) OR 2 Extra Lush Forest Lumber Groves (WC3)
      for (let gi = 0; gi < site.geyserAngles.length; gi++) {
        const ga = site.geyserAngles[gi];
        resources.push({
          id: nextEntId++,
          kind: 'geyser',
          baseKind: 'geyser',
          slotIdx: 7 + gi,
          universe: startUniv,
          isMineCenter: false,
          wc3LumberTree: startUniv === 'WC3',
          siteId: site.id,
          rich: false,
          x: clamp(site.x + Math.cos(ga) * 142, 54, WORLD_W - 54),
          y: clamp(site.y + Math.sin(ga) * 142, 54, WORLD_H - 54),
          radius: 22,
          amount: 2600,
          maxAmount: 2600,
          extractorId: null
        });
      }

      // Starting player bases!
      if (site.ownerStart >= 0) {
        const owner = site.ownerStart;
        const ownerRace = playerRaces[owner];
        const hatch = createBuilding(owner, 'hatchery', site.x, site.y, true);
        // Set natural rally toward the team's Shared Main Gate!
        const gate = owner <= 1 ? BLUE_TEAM_GATE : RED_TEAM_GATE;
        const gAng = Math.atan2(gate.y - site.y, gate.x - site.x);
        hatch.rallyX = clamp(site.x + Math.cos(gAng) * 145, 80, WORLD_W - 80);
        hatch.rallyY = clamp(site.y + Math.sin(gAng) * 145, 80, WORLD_H - 80);

        // Pre-bind Player Main Base to Control Group 4 (authentic SC2/WC3 hotkey!)
        if (owner === 0) {
          controlGroups['4'].add(hatch.id);
          selectedIds.add(hatch.id);
        }

        if (ownerRace.usesLarva) {
          // Authentic Zerg: 3 Starting Larva + 1 Starting Overlord (+8 Supply)!
          for (let l = 0; l < 3; l++) {
            const la = Math.PI * 0.34 + l * 0.44;
            createUnit(owner, 'larva', hatch.x + Math.cos(la) * 56, hatch.y + Math.sin(la) * 52, {
              hatcheryId: hatch.id,
              orbitSlot: la
            });
          }
          const ovX = clamp(hatch.x + Math.cos(gAng) * 120, 80, WORLD_W - 80);
          const ovY = clamp(hatch.y + Math.sin(gAng) * 120, 80, WORLD_H - 80);
          createUnit(owner, 'overlord', ovX, ovY);
        } else {
          // Authentic Non-Zerg (Terran/Protoss/Human/Orc/Night Elf/Undead): NO Larva & NO floating Overlord!
          // Instead start with 1 real completed Supply Structure (+8 Supply, Pylon Power Field, Burrow, Moon Well, Ziggurat)!
          const supX = clamp(hatch.x + Math.cos(gAng) * 116, 80, WORLD_W - 80);
          const supY = clamp(hatch.y + Math.sin(gAng) * 116, 80, WORLD_H - 80);
          createBuilding(owner, 'supply_depot', supX, supY, true);
        }

        // 12 Starting Workers: SC2 -> 12 on Minerals; WC3 -> 5 on Gold Mine + 7 chopping Forest Trees for Lumber!
        const siteMins = resources.filter((r) => r.kind === 'mineral' && r.siteId === site.id);
        const siteTrees = resources.filter((r) => r.kind === 'geyser' && r.universe === 'WC3' && r.siteId === site.id);
        for (let d = 0; d < 12; d++) {
          const useTree = ownerRace.universe === 'WC3' && siteTrees.length > 0 && d >= 5;
          const patch = useTree ? siteTrees[(d - 5) % siteTrees.length] : siteMins[d % siteMins.length];
          const ang = Math.atan2(patch.y - hatch.y, patch.x - hatch.x) + (d >= 7 ? 0.16 : -0.1);
          const drone = createUnit(owner, 'drone', hatch.x + Math.cos(ang) * 74, hatch.y + Math.sin(ang) * 74);
          drone.order = 'harvest';
          drone.harvestNodeId = patch.id;
        }
        recalcSupply(owner);
      }
    }
    // Mobile-Legends-Style Respawning Jungle Creep Camps (ALL 7 SC2 & WC3 Races — Farm Hero XP, Gold/Minerals & Tomes!)
    for (const camp of creepCamps) {
      spawnJungleCreepCamp(camp, true);
    }

    // Co-Op Story Mission Custom Targets, Mega-Bosses & Extra Gate Fortifications (scaled by THAT mission's independent MMR!)
    if (storyState.active) {
      const sm = storyState.mission;
      const sc = storyState.scale;
      if (Array.isArray(sm.targets)) {
        for (const t of sm.targets) {
          const objB = createBuilding(2, 'lair', t.x, t.y, true);
          if (objB) {
            objB.isMissionTarget = true;
            objB.missionLabel = t.label;
            objB.missionIcon = sm.icon;
            objB.maxHp = Math.round((t.baseHp || 1200) * sc.enemyHpMult);
            objB.hp = objB.maxHp;
            objB.radius = 34;
            storyState.objectiveIds.push(objB.id);
          }
          // Spawn MMR-scaled guardian defenders & optional turret around each mission target!
          const guardCount = 2 + sc.extraGuardians;
          for (let g = 0; g < guardCount; g++) {
            const ga = (g / Math.max(1, guardCount)) * Math.PI * 2;
            const gu = createUnit(g % 2 === 0 ? 2 : 3, g === 0 ? 'hydralisk' : 'roach', t.x + Math.cos(ga) * 85, t.y + Math.sin(ga) * 85);
            if (gu) {
              gu.maxHp = Math.round(gu.maxHp * sc.enemyHpMult);
              gu.hp = gu.maxHp;
              gu.order = 'hold';
            }
          }
          if (sc.mmr >= 1220) {
            const gt = createBuilding(2, 'spine_crawler', clamp(t.x - 65, 90, WORLD_W - 90), clamp(t.y + 55, 90, WORLD_H - 90), true);
            if (gt) {
              gt.maxHp = Math.round(gt.maxHp * sc.enemyHpMult);
              gt.hp = gt.maxHp;
            }
          }
        }
      }
      if (sm.bossSpec) {
        const bs = sm.bossSpec;
        const bossU = createUnit(2, bs.unitType || 'ultralisk', bs.x, bs.y, {
          isMissionBoss: true,
          bossName: bs.name,
          bossIcon: bs.icon || '👑😈',
          invulnerableUntilConduits: sm.objectiveType === 'throne_finale'
        });
        if (bossU) {
          bossU.maxHp = Math.round((bs.baseHp || 4000) * sc.enemyHpMult);
          bossU.hp = bossU.maxHp;
          bossU.radius = 30;
          bossU.bonusDmg = Math.round((bs.baseDmg || 75) * sc.enemyDmgMult);
          bossU.order = 'hold';
          storyState.bossUnitId = bossU.id;
        }
        const escortCnt = 3 + sc.extraGuardians;
        for (let e = 0; e < escortCnt; e++) {
          const ea = (e / escortCnt) * Math.PI * 2;
          const eu = createUnit(e % 2 === 0 ? 2 : 3, e % 2 === 0 ? 'hydralisk' : 'roach', bs.x + Math.cos(ea) * 100, bs.y + Math.sin(ea) * 100);
          if (eu) {
            eu.maxHp = Math.round(eu.maxHp * sc.enemyHpMult);
            eu.hp = eu.maxHp;
            eu.order = 'hold';
          }
        }
      }
      if (sm.extraGateTurrets > 0) {
        const cnt = sm.extraGateTurrets + sc.extraGuardians;
        for (let i = 0; i < cnt; i++) {
          const ang = -0.9 + (i / Math.max(1, cnt - 1)) * 1.8;
          const tx = clamp(RED_TEAM_GATE.x + Math.cos(ang) * 130, 120, WORLD_W - 120);
          const ty = clamp(RED_TEAM_GATE.y + Math.sin(ang) * 130, 120, WORLD_H - 120);
          createBuilding(i % 2 === 0 ? 2 : 3, i % 3 === 2 ? 'spore_crawler' : 'spine_crawler', tx, ty, true);
        }
      }
    }
    redrawCreepCanvas();
    updateFogOfWar(1.0, true);
  }

  function spawnJungleCreepCamp(camp, isInitial = false) {
    camp.unitIds = [];
    camp.respawnLeft = 0;
    const scaleBoost = 1 + Math.min(0.65, (camp.clearedCount || 0) * 0.14);
    const addCreep = (uType, ox, oy, bounty, xp, dropsItem = false) => {
      const cu = createUnit(-1, uType, camp.x + ox, camp.y + oy, {
        isCreep: true,
        campId: camp.id,
        homeX: camp.x + ox,
        homeY: camp.y + oy,
        creepBounty: Math.round(bounty * scaleBoost),
        creepXp: Math.round(xp * scaleBoost),
        creepDropsItem: dropsItem
      });
      if (cu) {
        if (scaleBoost > 1.01) {
          cu.maxHp = Math.round(cu.maxHp * scaleBoost);
          cu.hp = cu.maxHp;
        }
        camp.unitIds.push(cu.id);
      }
    };
    if (camp.tier === 'boss') {
      addCreep('creep_golem', 0, 0, 145, 165, true);
      addCreep('creep_ogre', -38, 26, 70, 88, false);
      addCreep('creep_troll', 38, 24, 55, 68, false);
    } else if (camp.tier === 'medium') {
      addCreep('creep_ogre', 0, 0, 82, 105, true);
      addCreep('creep_troll', -32, 22, 48, 64, false);
      addCreep('creep_troll', 32, 22, 48, 64, false);
    } else {
      addCreep('creep_ogre', 0, -4, 58, 82, false);
      addCreep('creep_troll', -28, 20, 40, 56, false);
    }
    if (!isInitial) {
      addFx({ kind: 'ring', x: camp.x, y: camp.y, r: 10, maxR: camp.tier === 'boss' ? 88 : 64, life: 0.75, maxLife: 0.75, col: camp.tier === 'boss' ? '#facc15' : '#4ade80' });
      addFx({ kind: 'text', x: camp.x, y: camp.y - 26, text: camp.tier === 'boss' ? '🗿 BOSS CAMP RESPAWNED!' : '🐾 JUNGLE RESPAWNED!', col: camp.tier === 'boss' ? '#fde047' : '#86efac', life: 1.5, maxLife: 1.5 });
    }
  }

  function updateCreepCamps(dt) {
    for (const camp of creepCamps) {
      if (camp.respawnLeft > 0) {
        camp.respawnLeft = Math.max(0, camp.respawnLeft - dt);
        if (camp.respawnLeft <= 0) {
          spawnJungleCreepCamp(camp, false);
        }
      } else {
        const anyAlive = camp.unitIds.some((uid) => {
          const u = getEntityById(uid);
          return u && !u.dead;
        });
        if (!anyAlive) {
          camp.clearedCount = (camp.clearedCount || 0) + 1;
          camp.respawnLeft = camp.respawnSec;
          if (storyState.active && units.some((u) => !u.dead && u.team === 0 && dist(u.x, u.y, camp.x, camp.y) <= 460)) {
            storyState.campsClearedByBlue += 1;
          }
          addFx({ kind: 'text', x: camp.x, y: camp.y - 18, text: `⏳ Respawns in ${camp.respawnSec}s`, col: '#fde68a', life: 1.4, maxLife: 1.4 });
        }
      }
    }
  }

  initWorld();

  // =========================================================================
  // 7.9 📱🎮 PHONE & XBOX ACTION COMMANDER MODE (100% AUTO-BASE + HERO/ARMY MICRO!)
  // Automatically activates on Phone/Touch & Xbox Controller:
  //   • 100% automated basebuilding, workers, supply, tech, expansions, upgrades, defenses & Altar Hero summoning/reviving!
  //   • Player ONLY controls combat units + Heroes + Hero Spells + cycling the active casting Hero!
  // =========================================================================
  const detectActionCommanderDevice = () => {
    const padCount = gamepad.getCount ? gamepad.getCount() : 0;
    const prof = getDeviceProfile({ gamepadCount: padCount });
    return Boolean(
      isPhoneOrTouchGameplay() ||
      prof.id === 'phone' ||
      prof.id === 'tablet' ||
      prof.id === 'xbox' ||
      padCount > 0 ||
      document.body?.classList?.contains('device-xbox') ||
      document.body?.classList?.contains('tv-mode')
    );
  };
  let autoBaseMode = detectActionCommanderDevice();
  let autoBaseManualOverride = false;
  let activeHeroId = null;
  let actionAimOffX = 0;
  let actionAimOffY = 0;
  let actionPadPrev = {};
  let actionMoveCooldown = 0;
  let lastActionHudSig = '';
  const touchStick = { active: false, pointerId: -1, cx: 0, cy: 0, dx: 0, dy: 0 };

  function getP1ControllableCombatUnits() {
    return units.filter((u) => {
      if (u.dead || u.owner !== 0) return false;
      const d = getUnitDef(0, u.type);
      if (u.isHero || d.isHero) return true;
      return Boolean(d.combat) && u.type !== 'drone' && u.type !== 'larva' && u.type !== 'egg' && u.type !== 'overlord' && (u.type !== 'queen' || !p1Race.usesLarva);
    });
  }

  function getP1AliveHeroes() {
    return units
      .filter((u) => !u.dead && u.owner === 0 && (u.isHero || getUnitDef(0, u.type).isHero || (u.type === 'queen' && !p1Race.usesLarva)))
      .sort((a, b) => a.id - b.id);
  }

  function getActiveActionHero() {
    const aliveHeroes = getP1AliveHeroes();
    if (!aliveHeroes.length) {
      activeHeroId = null;
      return null;
    }
    let cur = aliveHeroes.find((h) => h.id === activeHeroId);
    if (!cur) {
      cur = aliveHeroes[0];
      activeHeroId = cur.id;
    }
    return cur;
  }

  function getActionArmyCentroid() {
    const h = getActiveActionHero();
    if (h) return { x: h.x, y: h.y };
    const army = getP1ControllableCombatUnits();
    if (army.length) {
      const sx = army.reduce((acc, u) => acc + u.x, 0) / army.length;
      const sy = army.reduce((acc, u) => acc + u.y, 0) / army.length;
      return { x: sx, y: sy };
    }
    const base = buildings.find((b) => !b.dead && b.owner === 0 && (b.type === 'hatchery' || b.type === 'lair'));
    return base ? { x: base.x, y: base.y } : { x: 560, y: 3560 };
  }

  function getHeroActionSpells(hero) {
    if (!hero) return [];
    if (isRtsCustomHeroId(hero.type)) {
      const hDef = getRtsHeroDef(hero.type);
      const out = [];
      if (hDef?.skill1) {
        out.push({
          id: 'hero_skill1',
          icon: hDef.skill1.icon || '✨',
          name: hDef.skill1.name || 'Spell 1',
          cost: hDef.skill1.cost || 45,
          color: hDef.skill1.color || hDef.color || '#38bdf8',
          isFriendly: ['heal_wave', 'holy_resurge', 'shield_dome'].includes(hDef.skill1.kind),
          desc: hDef.skill1.desc || ''
        });
      }
      if (hDef?.skill2) {
        out.push({
          id: 'hero_skill2',
          icon: hDef.skill2.icon || '🔥',
          name: hDef.skill2.name || 'Spell 2',
          cost: hDef.skill2.cost || 60,
          color: hDef.skill2.color || hDef.color || '#facc15',
          isFriendly: ['heal_wave', 'holy_resurge', 'shield_dome'].includes(hDef.skill2.kind),
          desc: hDef.skill2.desc || ''
        });
      }
      return out;
    }
    if (hero.type === 'queen') {
      if (p1Race.id === 'human') {
        return [
          { id: 'blizzard', icon: '❄️', name: 'Blizzard', cost: 50, color: '#38bdf8', isFriendly: false },
          { id: 'holy_light', icon: '✨', name: 'Holy Light', cost: 40, color: '#fde047', isFriendly: true }
        ];
      }
      if (p1Race.id === 'orc') {
        return [
          { id: 'bloodlust', icon: '🔥', name: 'Bloodlust', cost: 35, color: '#f97316', isFriendly: true },
          { id: 'healing_wave', icon: '💚', name: 'Heal Wave', cost: 45, color: '#4ade80', isFriendly: true }
        ];
      }
      if (p1Race.id === 'nightelf') {
        return [
          { id: 'starfall', icon: '🌟', name: 'Starfall', cost: 50, color: '#c084fc', isFriendly: false },
          { id: 'moon_heal', icon: '🌙', name: 'Moon Heal', cost: 40, color: '#93c5fd', isFriendly: true }
        ];
      }
      if (p1Race.id === 'undead') {
        return [
          { id: 'death_coil', icon: '💀', name: 'Death Coil', cost: 40, color: '#a855f7', isFriendly: false },
          { id: 'frost_armor', icon: '🛡️', name: 'Frost Armor', cost: 35, color: '#38bdf8', isFriendly: true }
        ];
      }
      if (p1Race.id === 'protoss') {
        return [
          { id: 'psi_storm', icon: '⚡', name: 'Psi Storm', cost: 50, color: '#38bdf8', isFriendly: false },
          { id: 'shield_restore', icon: '🛡️', name: 'Shield Surge', cost: 40, color: '#67e8f9', isFriendly: true }
        ];
      }
      return [
        { id: 'transfuse', icon: '💉', name: 'Transfuse', cost: 50, color: '#4ade80', isFriendly: true },
        { id: 'tumor', icon: '🟣', name: 'Creep Surge', cost: 25, color: '#c084fc', isFriendly: true }
      ];
    }
    if (hero.type === 'hero2') {
      if (p1Race.id === 'human') {
        return [
          { id: 'thunder_clap', icon: '⚒️', name: 'Thunder Clap', cost: 45, color: '#fbbf24', isFriendly: false },
          { id: 'avatar', icon: '🛡️', name: 'Avatar', cost: 60, color: '#facc15', isFriendly: true }
        ];
      }
      if (p1Race.id === 'orc') {
        return [
          { id: 'bladestorm', icon: '🌪️', name: 'Bladestorm', cost: 55, color: '#ef4444', isFriendly: false },
          { id: 'wind_walk', icon: '💨', name: 'Wind Walk', cost: 35, color: '#38bdf8', isFriendly: true }
        ];
      }
      if (p1Race.id === 'nightelf') {
        return [
          { id: 'immolation_nova', icon: '🔥', name: 'Immolate', cost: 45, color: '#22c55e', isFriendly: false },
          { id: 'metamorphosis', icon: '😈', name: 'Metamorph', cost: 60, color: '#c084fc', isFriendly: true }
        ];
      }
      return [
        { id: 'frost_nova', icon: '❄️', name: 'Frost Nova', cost: 45, color: '#38bdf8', isFriendly: false },
        { id: 'frost_armor', icon: '🛡️', name: 'Frost Armor', cost: 35, color: '#93c5fd', isFriendly: true }
      ];
    }
    return [];
  }

  function cycleActiveHero(dir = 1) {
    const alive = getP1AliveHeroes();
    if (!alive.length) {
      showBanner('👑 Auto-Base is building your Hero Altar & summoning Heroes — hang tight!', false, '#fde047');
      return null;
    }
    const curIdx = alive.findIndex((h) => h.id === activeHeroId);
    const nextIdx = curIdx < 0 ? 0 : (curIdx + (dir >= 0 ? 1 : -1) + alive.length) % alive.length;
    const picked = alive[nextIdx];
    activeHeroId = picked.id;
    actionAimOffX = 0;
    actionAimOffY = 0;
    const info = uInfo(0, picked.type);
    addFx({ kind: 'ring', x: picked.x, y: picked.y, r: 10, maxR: 58, life: 0.55, maxLife: 0.55, col: '#facc15' });
    addFx({ kind: 'text', x: picked.x, y: picked.y - 34, text: `👑 ACTIVE: ${info.name}`, col: '#fef08a', life: 1.25, maxLife: 1.25 });
    centerCameraOn(picked.x, picked.y);
    playZergSfx('select');
    audio.playSpark();
    return picked;
  }

  function castActiveHeroSpell(slotIdx = 0) {
    const hero = getActiveActionHero();
    if (!hero) {
      showBanner('👑 Waiting for your first Hero to finish summoning at the Altar!', false, '#fde047');
      return false;
    }
    const spells = getHeroActionSpells(hero);
    const sp = spells[slotIdx];
    if (!sp) return false;
    const info = uInfo(0, hero.type);
    if ((hero.energy || 0) < sp.cost) {
      // Check if another Hero has enough Energy right now to make cycling extra rewarding!
      const readyOther = getP1AliveHeroes().find((other) => {
        if (other.id === hero.id) return false;
        const oSp = getHeroActionSpells(other)[slotIdx];
        return oSp && (other.energy || 0) >= oSp.cost;
      });
      if (readyOther) {
        showBanner(`⚡ ${info.name} low Energy (${Math.floor(hero.energy || 0)}/${sp.cost}) — press [RB / Next Hero] for ${uInfo(0, readyOther.type).name}!`, true, '#fde047');
      } else {
        showBanner(`⚡ ${info.name} needs ${sp.cost} Energy for ${sp.name} (${Math.floor(hero.energy || 0)}/${sp.cost})!`, true);
      }
      return false;
    }

    // Smart Auto-Aiming: Xbox Right-Stick Reticle OR nearest enemy / injured ally!
    const aimX = clamp(hero.x + actionAimOffX, 48, WORLD_W - 48);
    const aimY = clamp(hero.y + actionAimOffY, 48, WORLD_H - 48);
    let tx = aimX;
    let ty = aimY;
    let targetEnt = null;
    if (sp.isFriendly) {
      const injured = units
        .filter((u) => !u.dead && u.team === 0 && dist(hero.x, hero.y, u.x, u.y) <= 360)
        .sort((a, b) => (a.hp / Math.max(1, a.maxHp)) - (b.hp / Math.max(1, b.maxHp)))[0] || hero;
      targetEnt = injured;
      tx = injured.x;
      ty = injured.y;
    } else {
      const hasAimStick = Math.hypot(actionAimOffX, actionAimOffY) > 45;
      const foe = findNearestEnemy(0, hasAimStick ? aimX : hero.x, hasAimStick ? aimY : hero.y, 460, 'both');
      if (foe) {
        targetEnt = foe;
        tx = foe.x;
        ty = foe.y;
      } else if (!hasAimStick) {
        tx = clamp(hero.x + Math.cos(hero.angle || 0) * 140, 48, WORLD_W - 48);
        ty = clamp(hero.y + Math.sin(hero.angle || 0) * 140, 48, WORLD_H - 48);
      }
    }

    let ok = false;
    if (sp.id === 'transfuse' || sp.id === 'tumor') {
      ok = executeQueenAbility(hero, sp.id, tx, ty, targetEnt, false);
    } else {
      ok = executeUnitActiveAbility([hero], sp.id, tx, ty, targetEnt, false);
    }
    if (ok) {
      addFx({ kind: 'text', x: hero.x, y: hero.y - 36, text: `${sp.icon} ${sp.name.toUpperCase()}!`, col: sp.color || '#fef08a', life: 1.35, maxLife: 1.35 });
      audio.playSpark();
      recordApm();
    }
    return ok;
  }

  function triggerArmySpecialBurst() {
    const army = getP1ControllableCombatUnits();
    if (!army.length) return false;
    const center = getActionArmyCentroid();
    const foe = findNearestEnemy(0, center.x, center.y, 440, 'both');
    const tx = foe ? foe.x : center.x;
    const ty = foe ? foe.y : center.y;
    let fired = 0;
    const stimmers = army.filter((u) => getUnitDef(0, u.type).canStim && (u.stimTimer || 0) <= 0 && u.hp > 26);
    if (stimmers.length && executeUnitActiveAbility(stimmers, 'stimpack', tx, ty, foe, true)) fired += stimmers.length;
    const ensnarers = army.filter((u) => getUnitDef(0, u.type).canEnsnare && (u.blinkCd || 0) <= 0);
    if (ensnarers.length && foe && executeUnitActiveAbility(ensnarers, 'ensnare', tx, ty, foe, true)) fired += 1;
    const necros = army.filter((u) => getUnitDef(0, u.type).canRaiseDead && (u.energy || 0) >= 35);
    if (necros.length && executeUnitActiveAbility(necros, 'necro_raise_dead', center.x, center.y, null, true)) fired += 1;
    const siegers = army.filter((u) => getUnitDef(0, u.type).canSiege);
    if (siegers.length) {
      const wantSiege = Boolean(foe && dist(center.x, center.y, foe.x, foe.y) < 340);
      siegers.forEach((s) => { s.siegeMode = wantSiege; });
      fired += siegers.length;
    }
    const blinkers = army.filter((u) => getUnitDef(0, u.type).canBlink && (u.blinkCd || 0) <= 0);
    if (blinkers.length && foe && executeUnitActiveAbility(blinkers, 'blink', tx, ty, foe, true)) fired += blinkers.length;
    // Also give the whole army a short heroic adrenaline speed rally + call Ally to push!
    army.forEach((u) => { u.bloodlustTimer = Math.max(u.bloodlustTimer || 0, 5.5); });
    addFx({ kind: 'ring', x: center.x, y: center.y, r: 16, maxR: 150, life: 0.65, maxLife: 0.65, col: '#facc15' });
    addFx({ kind: 'text', x: center.x, y: center.y - 34, text: '⚡ BATTLE CRY & ARMY BURST!', col: '#fef08a', life: 1.4, maxLife: 1.4 });
    onPingAtk();
    audio.playSpark();
    recordApm();
    return true;
  }

  function commandActionArmyCharge(customX = null, customY = null) {
    const army = getP1ControllableCombatUnits();
    if (!army.length) {
      showBanner('🏗️ Auto-Base is training fresh combat squads right now!', false, '#67e8f9');
      return;
    }
    const c = getActionArmyCentroid();
    let tx = customX;
    let ty = customY;
    let targetEnt = null;
    if (tx == null || ty == null) {
      const hasAim = Math.hypot(actionAimOffX, actionAimOffY) > 40;
      const sx = hasAim ? clamp(c.x + actionAimOffX, 60, WORLD_W - 60) : c.x;
      const sy = hasAim ? clamp(c.y + actionAimOffY, 60, WORLD_H - 60) : c.y;
      const nearFoe = findNearestEnemy(0, sx, sy, 980, 'both');
      if (nearFoe) {
        tx = nearFoe.x;
        ty = nearFoe.y;
        targetEnt = nearFoe;
      } else {
        // Charge nearest live Jungle Creep Camp OR Enemy Base / Story Mission Boss!
        const liveCamp = creepCamps
          .filter((cp) => cp.respawnLeft <= 0)
          .sort((a, b) => dist(c.x, c.y, a.x, a.y) - dist(c.x, c.y, b.x, b.y))[0];
        const foeBase = buildings.find((b) => !b.dead && b.team === 1 && (b.type === 'hatchery' || b.type === 'lair'))
          || buildings.find((b) => !b.dead && b.team === 1);
        const dest = (army.length < 7 && liveCamp) ? liveCamp : (foeBase || liveCamp || { x: RED_TEAM_GATE.x, y: RED_TEAM_GATE.y });
        tx = dest.x;
        ty = dest.y;
      }
    }
    selectedIds = new Set(army.map((u) => u.id));
    issueGroupOrder(army, 'attack', tx, ty, targetEnt, null);
    addFx({ kind: 'ring', x: tx, y: ty, r: 10, maxR: 58, life: 0.55, maxLife: 0.55, col: '#f43f5e' });
    addFx({ kind: 'text', x: tx, y: ty - 24, text: '⚔️ CHARGE!', col: '#fda4af', life: 1.0, maxLife: 1.0 });
    playZergSfx('order');
    recordApm();
  }

  function commandActionArmyRetreat() {
    const army = getP1ControllableCombatUnits();
    if (!army.length) return;
    const homeBase = buildings.find((b) => !b.dead && b.owner === 0 && (b.type === 'hatchery' || b.type === 'lair'));
    const rx = homeBase ? clamp(homeBase.x + 170, 90, WORLD_W - 90) : BLUE_TEAM_GATE.x;
    const ry = homeBase ? clamp(homeBase.y - 140, 90, WORLD_H - 90) : BLUE_TEAM_GATE.y;
    selectedIds = new Set(army.map((u) => u.id));
    issueGroupOrder(army, 'move', rx, ry, null, null);
    addFx({ kind: 'ring', x: rx, y: ry, r: 10, maxR: 54, life: 0.55, maxLife: 0.55, col: '#38bdf8' });
    addFx({ kind: 'text', x: rx, y: ry - 22, text: '🛡️ REGROUP!', col: '#7dd3fc', life: 1.0, maxLife: 1.0 });
    playZergSfx('order');
    recordApm();
  }

  function steerActionArmyByVector(dx, dy) {
    const mag = Math.hypot(dx, dy);
    if (mag < 0.16) return;
    const nx = dx / mag;
    const ny = dy / mag;
    const army = getP1ControllableCombatUnits();
    if (!army.length) return;
    const c = getActionArmyCentroid();
    const tx = clamp(c.x + nx * 240, 64, WORLD_W - 64);
    const ty = clamp(c.y + ny * 240, 64, WORLD_H - 64);
    selectedIds = new Set(army.map((u) => u.id));
    // Smart stutter-step: if enemies are close ahead, Attack-Move; otherwise crisp Move so dodging AoE feels awesome!
    const foeClose = findNearestEnemy(0, tx, ty, 190, 'both');
    const mode = foeClose ? 'attack_move' : 'move';
    for (const u of army) {
      if (u.siegeMode) u.siegeMode = false;
      u.order = mode;
      u.targetId = null;
      const ox = clamp(u.x + nx * 210, 64, WORLD_W - 64);
      const oy = clamp(u.y + ny * 210, 64, WORLD_H - 64);
      assignUnitPath(u, ox, oy);
    }
  }

  // In Phone & Xbox Action Mode, spawn your 1st Chosen Race Hero + 2 Vanguard Soldiers right away
  // so you IMMEDIATELY have a Hero with live spells & squad to lead while Auto-Base builds behind you!
  function ensureActionStarterHero() {
    if (!autoBaseMode) return;
    const myBase = buildings.find((b) => !b.dead && b.owner === 0 && (b.type === 'hatchery' || b.type === 'lair'));
    if (!myBase) return;
    if (getP1AliveHeroes().length === 0) {
      const firstHeroType = (playerHeroSquads[0] && playerHeroSquads[0][0]) || (p1Race.universe === 'WC3' ? 'queen' : null);
      if (firstHeroType) {
        const h = createUnit(0, firstHeroType, clamp(myBase.x + 125, 80, WORLD_W - 80), clamp(myBase.y - 85, 80, WORLD_H - 80));
        if (h) {
          h.isHero = true;
          h.energy = h.maxEnergy || 100;
          activeHeroId = h.id;
          addFx({ kind: 'ring', x: h.x, y: h.y, r: 12, maxR: 72, life: 0.9, maxLife: 0.9, col: '#facc15' });
        }
      }
    }
    const existingCombat = getP1ControllableCombatUnits().filter((u) => !u.isHero);
    if (existingCombat.length < 2) {
      for (let i = 0; i < 2; i++) {
        createUnit(0, 'zergling', clamp(myBase.x + 150 + i * 28, 80, WORLD_W - 80), clamp(myBase.y - 55 + i * 24, 80, WORLD_H - 80));
      }
    }
    const combatAll = getP1ControllableCombatUnits();
    if (combatAll.length) {
      selectedIds = new Set(combatAll.map((u) => u.id));
      const c = getActionArmyCentroid();
      centerCameraOn(c.x, c.y);
    }
  }
  ensureActionStarterHero();

  // =========================================================================
  // 8. ACTIONS: MORPHING, BUILDING, QUEUEING, UPGRADES, ABILITIES & ORDERS
  // =========================================================================
  function getSelectedEntities() {
    const out = [];
    for (const id of selectedIds) {
      const ent = getEntityById(id);
      if (ent && ent.owner === 0) out.push(ent);
    }
    return out;
  }

  function isTownHallEntity(e) {
    return Boolean(e && e.isBuilding && (BLDG_DEFS[e.type]?.isTownHall || e.type === 'hatchery' || e.type === 'lair' || e.type === 'hive'));
  }

  function getSubgroupKeyForEntity(e) {
    if (isTownHallEntity(e)) return 'b:townhall';
    return `${e.isBuilding ? 'b' : 'u'}:${e.type}`;
  }

  function getSubgroupList(sel) {
    const map = new Map();
    for (const e of sel) {
      const isHall = isTownHallEntity(e);
      const key = getSubgroupKeyForEntity(e);
      const prio = e.isBuilding ? (BLDG_DEFS[e.type]?.priority || 40) : (UNIT_DEFS[e.type]?.priority || 50);
      if (!map.has(key)) {
        map.set(key, { key, type: e.type, isBuilding: Boolean(e.isBuilding), isTownHall: isHall, priority: prio, items: [] });
      } else if (isHall && prio > map.get(key).priority) {
        // Keep highest tier base (e.g. Lair > Hatchery) as display representative while unifying ALL bases in one subgroup!
        map.get(key).priority = prio;
        map.get(key).type = e.type;
      }
      map.get(key).items.push(e);
    }
    return [...map.values()].sort((a, b) => b.priority - a.priority);
  }

  function getActiveSubgroup(sel) {
    const groups = getSubgroupList(sel);
    if (!groups.length) return null;
    if (activeSubgroupType) {
      const found = groups.find((g) => g.key === activeSubgroupType);
      if (found) return found;
    }
    activeSubgroupType = groups[0].key;
    return groups[0];
  }

  function spendResources(owner, min, gas, silent = false) {
    const p = players[owner];
    const isWc3 = p?.race?.universe === 'WC3';
    if (p.minerals < min) {
      if (owner === 0 && !silent) showBanner(isWc3 ? '🪙 Not enough Gold!' : '💎 Not enough Minerals!', true);
      return false;
    }
    if (p.gas < gas) {
      if (owner === 0 && !silent) {
        const extName = bInfo(0, 'extractor').name;
        showBanner(
          isWc3
            ? `🪵 Not enough Lumber! Chop Timber Forest or build a ${extName} [Z → W].`
            : `☢️ Not enough Vespene Gas! Build a ${extName} [Z → W].`,
          true
        );
      }
      return false;
    }
    p.minerals -= min;
    p.gas -= gas;
    return true;
  }

  function checkSupply(owner, supNeed, silent = false) {
    if (supNeed <= 0) return true;
    const p = players[owner];
    if (p.supplyUsed + supNeed > p.supplyCap) {
      if (owner === 0 && !silent) {
        const supIcon = p1Race.usesLarva ? uInfo(0, 'overlord').icon : bInfo(0, 'supply_depot').icon;
        showBanner(`${supIcon} ${p1Race.supplyCallout}! (${p1Race.supplyHint || 'Build Supply!'})`, true);
      }
      return false;
    }
    return true;
  }

  function selectAllLarvaFromHatcheries(hatchList) {
    const hIds = new Set(hatchList.map((h) => h.id));
    const larvas = units.filter((u) => !u.dead && u.owner === 0 && u.type === 'larva' && hIds.has(u.hatcheryId));
    if (!larvas.length) {
      showBanner('🐛 No Larva ready yet! Use Queen Inject [X] for +3 Larva.', true);
      return false;
    }
    selectedIds = new Set(larvas.map((l) => l.id));
    activeSubgroupType = 'u:larva';
    buildMenu = null;
    commandMode = null;
    placeBuildingType = null;
    playZergSfx('select');
    recordApm();
    return true;
  }

  function morphLarvaInto(owner, larvaList, unitType, silent = false) {
    const def = UNIT_DEFS[unitType];
    if (!def) return false;
    if (def.req && !hasTech(owner, def.req)) {
      if (owner === 0 && !silent) showBanner(`🔒 Requires ${BLDG_DEFS[def.req]?.name || def.req}!`, true);
      return false;
    }
    const larva = larvaList.find((l) => !l.dead && l.type === 'larva');
    if (!larva) return false;
    if (!checkSupply(owner, def.sup, silent)) return false;
    if (!spendResources(owner, def.min, def.gas, silent)) return false;

    // Transform Larva into Zerg Egg!
    const hatchId = larva.hatcheryId;
    larva.type = 'egg';
    larva.hp = UNIT_DEFS.egg.hp;
    larva.maxHp = UNIT_DEFS.egg.hp;
    larva.radius = UNIT_DEFS.egg.radius;
    larva.morphTo = unitType;
    larva.morphCount = def.count || 1;
    larva.morphLeft = def.time;
    larva.morphTotal = def.time;
    larva.morphSupply = def.sup;
    larva.hatcheryId = hatchId;

    // Keep remaining larva selected (just like SC2!) so player can mash Q/E/R rapidly!
    if (owner === 0) {
      selectedIds.delete(larva.id);
      if (selectedIds.size === 0) selectedIds.add(larva.id);
      playZergSfx('hatch_pop');
      recordApm();
    }
    addFx({ kind: 'ring', x: larva.x, y: larva.y, r: 8, maxR: 26, life: 0.35, maxLife: 0.35, col: '#c084fc' });
    recalcSupply(owner);
    return true;
  }

  function morphZerglingToBaneling(owner, lings, silent = false) {
    const def = UNIT_DEFS.baneling;
    if (!hasTech(owner, 'baneling_nest')) {
      if (owner === 0 && !silent) showBanner('🔒 Requires Baneling Nest (Drone [X → W])!', true);
      return false;
    }
    const ling = lings.find((u) => !u.dead && u.type === 'zergling');
    if (!ling) return false;
    if (!spendResources(owner, def.min, def.gas, silent)) return false;

    ling.type = 'egg';
    ling.hp = 80;
    ling.maxHp = 80;
    ling.radius = 12;
    ling.order = 'idle';
    ling.morphTo = 'baneling';
    ling.morphCount = 1;
    ling.morphLeft = def.time;
    ling.morphTotal = def.time;
    ling.morphSupply = 0.5;
    ling.isBaneCocoon = true;

    if (owner === 0) {
      selectedIds.delete(ling.id);
      if (selectedIds.size === 0) selectedIds.add(ling.id);
      playZergSfx('hatch_pop');
      recordApm();
    }
    addFx({ kind: 'ring', x: ling.x, y: ling.y, r: 6, maxR: 24, life: 0.35, maxLife: 0.35, col: '#84cc16' });
    return true;
  }

  function getBuildingQueueRemainingSec(b) {
    if (!b || !Array.isArray(b.queue) || !b.queue.length) return 0;
    let total = 0;
    for (let i = 0; i < b.queue.length; i++) {
      total += Math.max(0, Number(b.queue[i].left) || 0);
    }
    return total;
  }

  function queueUnitAtProductionBuildings(owner, bldgList, unitType, silent = false) {
    const def = getUnitDef(owner, unitType);
    if (!def) return false;
    const race = players[owner]?.race || p1Race;
    // Load-balance across ALL selected completed, grounded buildings that can train this unit (least total remaining queue time first!)
    const valid = (bldgList || [])
      .filter((b) => {
        if (!b || b.dead || !b.complete || b.lifted || b.uprooted || b.isWarpGate || b.queue.length >= 5) return false;
        if (b.type === 'altar' && isRtsCustomHeroId(unitType)) {
          const hd = getRtsHeroDef(unitType);
          return Boolean(hd && hd.raceId === race.id);
        }
        const allowed = race.productionMap?.[b.type];
        if (Array.isArray(allowed) && allowed.includes(unitType)) return true;
        return unitType === 'queen' && (b.type === 'hatchery' || b.type === 'lair');
      })
      .sort((a, b) => getBuildingQueueRemainingSec(a) - getBuildingQueueRemainingSec(b) || a.queue.length - b.queue.length);
    if (!valid.length) {
      if (owner === 0 && !silent) {
        if ((bldgList || []).some((b) => !b.dead && (b.lifted || b.uprooted))) showBanner('✈️ Land / Root structure before training units!', true);
        else if ((bldgList || []).some((b) => !b.dead && !b.complete)) showBanner('⏳ Structure is still under construction!', true);
      }
      return false;
    }
    const host = valid[0];
    // Terran attached Tech Lab satisfies Marauder / Siege Tank / Battlecruiser tech requirement right on that building!
    const techLabUnlocked = race.id === 'terran' && host.addon === 'tech_lab' && (unitType === 'roach' || unitType === 'hydralisk' || unitType === 'ultralisk');
    if (def.req && !techLabUnlocked && !hasTech(owner, def.req)) {
      if (owner === 0 && !silent) showBanner(`🔒 Requires ${bInfo(owner, def.req).name}${race.id === 'terran' ? ' (or attach Tech Lab [S]!)' : ''}!`, true);
      return false;
    }
    // Authentic Hero Altar / Hero Command Summon & Revival (ALL 7 SC2 & WC3 RACES — up to 3 active Heroes!)
    const isHeroSummon = Boolean(def.isHero) && (race.universe === 'WC3' || isRtsCustomHeroId(unitType));
    let reviveMeta = null;
    if (isHeroSummon) {
      const alreadyAlive = units.some((u) => !u.dead && u.owner === owner && u.type === unitType);
      const alreadyQueued = buildings.some((b) => !b.dead && b.owner === owner && b.queue.some((q) => q.kind === 'unit' && q.unitType === unitType));
      if (alreadyAlive || alreadyQueued) {
        if (owner === 0 && !silent) showBanner(`👑 ${uInfo(0, unitType).name} is already ${alreadyAlive ? 'fighting on the battlefield' : 'summoning at your ' + bInfo(0, 'altar').name}!`, true);
        return false;
      }
      reviveMeta = players[owner]?.deadHeroes?.[unitType] || null;
      if (reviveMeta) {
        if (owner === 0 && !silent) {
          const secsLeft = Math.max(1, Math.ceil(reviveMeta.reviveLeft || 1));
          showBanner(`✨ ${uInfo(0, unitType).name} (Lv ${reviveMeta.level || 1}) is auto-reviving FREE at your ${bInfo(0, 'altar').name} in ${secsLeft}s!`, false, '#fde047');
        }
        return false;
      }
      if (!reviveMeta) {
        const deadHeroCount = Object.keys(players[owner]?.deadHeroes || {}).length;
        const activeHeroCount = units.filter((u) => !u.dead && u.owner === owner && u.isHero).length
          + deadHeroCount
          + buildings.reduce((sum, b) => sum + (!b.dead && b.owner === owner ? b.queue.filter((q) => q.kind === 'unit' && getUnitDef(owner, q.unitType).isHero).length : 0), 0);
        if (activeHeroCount >= 3) {
          if (owner === 0 && !silent) showBanner(`👑 Hero Cap Reached (3/3 Squad Heroes — fallen Heroes auto-revive automatically!)`, true);
          return false;
        }
      }
    }
    // Protoss Warp Gate / Pylon check: non-Nexus production buildings require Pylon Power to operate!
    if (needsPylonPower(owner, host.type) && !isPoweredByPylon(owner, host.x, host.y)) {
      if (owner === 0 && !silent) showBanner('💠 Unpowered! Build a Pylon nearby to power this structure!', true);
      return false;
    }
    const supCost = def.sup || 0;
    const minCost = reviveMeta ? Math.round((def.min || 220) * 0.55) : (def.min || 0);
    const gasCost = reviveMeta ? Math.round((def.gas || 80) * 0.4) : (def.gas || 0);
    // Authentic SC2 Terran Reactor: double-produces basic units (Marine / Widow Mine / Medivac / Banshee) simultaneously when affordable!
    const isReactorBasic = race.id === 'terran' && host.addon === 'reactor' && (unitType === 'zergling' || unitType === 'baneling' || unitType === 'queen' || unitType === 'mutalisk');
    const reactorDouble = isReactorBasic && players[owner].minerals >= minCost * 2 && players[owner].gas >= gasCost * 2 && (players[owner].supplyUsed + supCost * 2 <= players[owner].supplyCap);
    const totalSup = reactorDouble ? supCost * 2 : supCost;
    const totalMin = reactorDouble ? minCost * 2 : minCost;
    const totalGas = reactorDouble ? gasCost * 2 : gasCost;
    if (!checkSupply(owner, totalSup, silent)) return false;
    if (!spendResources(owner, totalMin, totalGas, silent)) return false;

    // Protoss Warp Gate speed bonus + Terran Tech Lab +35% speed + Terran Reactor rapid single fallback!
    let trainTime = reviveMeta ? Math.max(8, (def.time || 16) * 0.62) : (def.time || 12);
    if (race.id === 'protoss' && host.type === 'spawning_pool' && (players[owner].upgrades.ling_speed || 0) > 0) {
      trainTime = Math.max(3.5, trainTime * 0.58);
    } else if (race.id === 'terran' && host.addon === 'tech_lab') {
      trainTime = Math.max(4, trainTime * 0.72);
    } else if (isReactorBasic && !reactorDouble) {
      trainTime = Math.max(3.5, trainTime * 0.62);
    }
    if (reviveMeta && players[owner]?.deadHeroes) {
      delete players[owner].deadHeroes[unitType];
    }
    host.queue.push({ kind: 'unit', unitType, left: trainTime, total: trainTime, reviveMeta, bonusCount: reactorDouble ? 2 : 1 });
    recalcSupply(owner);
    if (owner === 0) {
      playZergSfx(isHeroSummon ? 'upgrade' : 'hatch_pop');
      if (reactorDouble) {
        showBanner(`⚡ Reactor Double-Producing 2× ${uInfo(0, unitType).name}!`, false, '#38bdf8');
      } else if (isHeroSummon) {
        showBanner(
          reviveMeta
            ? `✨ Reviving ${uInfo(0, unitType).name} (Lv ${reviveMeta.level}) at ${bInfo(0, 'altar').name}!`
            : `👑 Summoning ${uInfo(0, unitType).name} at ${bInfo(0, 'altar').name}!`,
          false,
          '#fde047'
        );
      }
      recordApm();
    }
    return true;
  }

  // =========================================================================
  // 8B. AUTHENTIC SC2 & WC3 SPECIAL STRUCTURE / FACTION MECHANICS
  // =========================================================================
  function transformGatewaysToWarpGates(owner, bldgList, silent = false) {
    if (players[owner]?.race?.id !== 'protoss') return false;
    if ((players[owner].upgrades.ling_speed || 0) <= 0) {
      if (owner === 0 && !silent) showBanner('🔒 Research Warp Gate [R] at Gateway first!', true);
      return false;
    }
    let count = 0;
    for (const b of bldgList || []) {
      if (!b || b.dead || !b.complete || b.owner !== owner || b.type !== 'spawning_pool' || b.isWarpGate) continue;
      b.isWarpGate = true;
      b.warpCd = 0;
      count += 1;
      addFx({ kind: 'ring', x: b.x, y: b.y, r: 16, maxR: 54, life: 0.55, maxLife: 0.55, col: '#38bdf8' });
      addFx({ kind: 'text', x: b.x, y: b.y - 34, text: '💠 WARP GATE!', col: '#67e8f9', life: 1.3, maxLife: 1.3 });
    }
    if (count > 0 && owner === 0) {
      playZergSfx('upgrade');
      showBanner(`💠 Transformed ${count} Gateway${count > 1 ? 's' : ''} → Warp Gate! Select [Q/W/E] & click inside ANY Pylon Field to Warp In instantly!`, false, '#38bdf8');
      recordApm();
    }
    return count > 0;
  }

  function warpInUnitAtPylonField(owner, gateList, unitType, wx, wy, silent = false) {
    const race = players[owner]?.race;
    if (!race || race.id !== 'protoss') return false;
    const def = getUnitDef(owner, unitType);
    if (!def) return false;
    if (def.req && !hasTech(owner, def.req)) {
      if (owner === 0 && !silent) showBanner(`🔒 Requires ${bInfo(owner, def.req).name}!`, true);
      return false;
    }
    if (!isPoweredByPylon(owner, wx, wy)) {
      if (owner === 0 && !silent) showBanner('💠 Must Warp In inside a friendly Pylon Power Field!', true);
      return false;
    }
    const readyGate = (gateList || [])
      .filter((b) => !b.dead && b.complete && b.owner === owner && b.type === 'spawning_pool' && b.isWarpGate && (b.warpCd || 0) <= 0 && isPoweredByPylon(owner, b.x, b.y))
      .sort((a, b) => (a.warpCd || 0) - (b.warpCd || 0))[0];
    if (!readyGate) {
      if (owner === 0 && !silent) showBanner('⏳ All Warp Gates are recharging! (Chrono Boost speeds Warp Gate cooldown 2×!)', true);
      return false;
    }
    if (!checkSupply(owner, def.sup || 0, silent)) return false;
    if (!spendResources(owner, def.min || 0, def.gas || 0, silent)) return false;

    readyGate.warpCd = readyGate.warpCdMax || 8.5;
    const u = createUnit(owner, unitType, clamp(wx, 32, WORLD_W - 32), clamp(wy, 32, WORLD_H - 32), { warpInTimer: 2.3 });
    u.order = 'attack_move';
    u.tx = wx;
    u.ty = wy;
    addFx({ kind: 'beam', x0: wx, y0: wy - 170, x1: wx, y1: wy, life: 0.65, maxLife: 0.65, col: '#38bdf8' });
    addFx({ kind: 'ring', x: wx, y: wy, r: 8, maxR: 42, life: 0.65, maxLife: 0.65, col: '#67e8f9' });
    addFx({ kind: 'text', x: wx, y: wy - 26, text: `💠 WARPING ${uInfo(owner, unitType).name.toUpperCase()}!`, col: '#67e8f9', life: 1.2, maxLife: 1.2 });
    if (owner === 0) {
      playZergSfx('transfuse');
      recordApm();
    }
    return true;
  }

  function buildTerranAddon(owner, bldgList, addonKind, silent = false) {
    if (players[owner]?.race?.id !== 'terran') return false;
    const host = (bldgList || []).find((b) => !b.dead && b.complete && !b.lifted && !b.addon && b.owner === owner && isTerranAddonBldg(owner, b.type));
    if (!host) {
      if (owner === 0 && !silent) showBanner('⚙️ Select a grounded Barracks, Factory or Starport without an Add-On!', true);
      return false;
    }
    const minC = 50;
    const gasC = addonKind === 'reactor' ? 50 : 25;
    if (!spendResources(owner, minC, gasC, silent)) return false;
    host.addon = addonKind;
    addFx({ kind: 'ring', x: host.x + host.radius + 14, y: host.y + 6, r: 8, maxR: 34, life: 0.55, maxLife: 0.55, col: addonKind === 'reactor' ? '#38bdf8' : '#f59e0b' });
    addFx({ kind: 'text', x: host.x + 14, y: host.y - 32, text: addonKind === 'reactor' ? '⚡ REACTOR (×2)!' : '⚙️ TECH LAB!', col: addonKind === 'reactor' ? '#67e8f9' : '#fde047', life: 1.4, maxLife: 1.4 });
    if (owner === 0) {
      playZergSfx('build');
      showBanner(
        addonKind === 'reactor'
          ? `⚡ Reactor attached to ${bInfo(0, host.type).name}! Basic units now double-produce ×2!`
          : `⚙️ Tech Lab attached to ${bInfo(0, host.type).name}! Unlocks advanced units & +35% speed!`,
        false,
        addonKind === 'reactor' ? '#38bdf8' : '#fde047'
      );
      recordApm();
    }
    return true;
  }

  function toggleTerranLiftOff(owner, bldgList, silent = false) {
    if (players[owner]?.race?.id !== 'terran') return false;
    const flyables = (bldgList || []).filter((b) => !b.dead && b.complete && b.owner === owner && isTerranFlyable(owner, b.type));
    if (!flyables.length) return false;
    const anyGrounded = flyables.some((b) => !b.lifted);
    if (anyGrounded) {
      let lifted = 0;
      for (const b of flyables) {
        if (b.lifted) continue;
        b.lifted = true;
        b.landAfterFly = false;
        b.flyTx = b.x;
        b.flyTy = b.y;
        // Detach any Reactor/Tech Lab cleanly on the ground so another Terran building can land and swap onto it!
        if (b.addon) {
          detachedAddons.push({
            id: nextEntId++,
            owner: b.owner,
            kind: b.addon,
            x: b.x + b.radius + 16,
            y: b.y + 6,
            hostX: b.x,
            hostY: b.y
          });
          b.addon = null;
        }
        lifted += 1;
        addFx({ kind: 'ring', x: b.x, y: b.y, r: 16, maxR: 54, life: 0.55, maxLife: 0.55, col: '#38bdf8' });
        addFx({ kind: 'text', x: b.x, y: b.y - 36, text: '✈️ LIFT OFF!', col: '#67e8f9', life: 1.3, maxLife: 1.3 });
      }
      if (lifted > 0 && owner === 0) {
        playZergSfx('build');
        showBanner(`✈️ Lifted Off ${lifted} Terran structure${lifted > 1 ? 's' : ''}! Right-click to fly, press [G] to Land (or swap Add-On)!`, false, '#38bdf8');
        recordApm();
      }
      return lifted > 0;
    }
    if (owner === 0) {
      commandMode = 'land_building';
      playZergSfx('select');
    }
    return true;
  }

  function orderTerranLandAt(owner, bldgList, wx, wy, silent = false) {
    const flying = (bldgList || []).filter((b) => !b.dead && b.owner === owner && b.lifted);
    if (!flying.length) return false;
    const b = flying[0];
    // Snap cleanly onto a nearby detached Add-On pad for authentic Terran Barracks <-> Factory Add-On swapping!
    let targetX = clamp(wx, b.radius + 24, WORLD_W - b.radius - 24);
    let targetY = clamp(wy, b.radius + 24, WORLD_H - b.radius - 24);
    if (isTerranAddonBldg(owner, b.type)) {
      const snapPad = detachedAddons.find((ad) => ad.owner === owner && dist(wx, wy, ad.hostX, ad.hostY) <= 115);
      if (snapPad) {
        targetX = snapPad.hostX;
        targetY = snapPad.hostY;
      }
    }
    b.flyTx = targetX;
    b.flyTy = targetY;
    b.landAfterFly = true;
    addFx({ kind: 'ripple', x: targetX, y: targetY, r: 26, life: 0.5, maxLife: 0.5, col: '#38bdf8' });
    if (owner === 0) {
      playZergSfx('order');
      recordApm();
    }
    return true;
  }

  function toggleNightElfUproot(owner, bldgList, silent = false) {
    if (players[owner]?.race?.id !== 'nightelf') return false;
    const ancients = (bldgList || []).filter((b) => !b.dead && b.complete && b.owner === owner && isNightElfAncient(owner, b.type));
    if (!ancients.length) return false;
    const anyRooted = ancients.some((b) => !b.uprooted);
    if (anyRooted) {
      let cnt = 0;
      for (const b of ancients) {
        if (b.uprooted) continue;
        b.uprooted = true;
        b.landAfterFly = false;
        b.flyTx = b.x;
        b.flyTy = b.y;
        cnt += 1;
        addFx({ kind: 'ring', x: b.x, y: b.y, r: 14, maxR: 54, life: 0.55, maxLife: 0.55, col: '#34d399' });
        addFx({ kind: 'text', x: b.x, y: b.y - 36, text: '🌳 UPROOTED!', col: '#6ee7b7', life: 1.3, maxLife: 1.3 });
      }
      if (cnt > 0 && owner === 0) {
        playZergSfx('build');
        showBanner(`🌳 Uprooted ${cnt} Living Ancient${cnt > 1 ? 's' : ''}! Right-click to walk & smash enemies/creeps, press [G] to Root!`, false, '#34d399');
        recordApm();
      }
      return cnt > 0;
    }
    if (owner === 0) {
      commandMode = 'root_ancient';
      playZergSfx('select');
    }
    return true;
  }

  function orderAncientRootAt(owner, bldgList, wx, wy) {
    const walking = (bldgList || []).filter((b) => !b.dead && b.owner === owner && b.uprooted);
    if (!walking.length) return false;
    const b = walking[0];
    b.flyTx = clamp(wx, b.radius + 24, WORLD_W - b.radius - 24);
    b.flyTy = clamp(wy, b.radius + 24, WORLD_H - b.radius - 24);
    b.landAfterFly = true;
    addFx({ kind: 'ripple', x: b.flyTx, y: b.flyTy, r: 26, life: 0.5, maxLife: 0.5, col: '#34d399' });
    if (owner === 0) { playZergSfx('order'); recordApm(); }
    return true;
  }

  function garrisonOrcBurrows(owner, burrowList, peonsList = null, silent = false) {
    const burrows = (burrowList || []).filter((b) => !b.dead && b.complete && b.owner === owner && b.type === 'supply_depot' && players[owner]?.race?.id === 'orc');
    if (!burrows.length) return false;
    let loaded = 0;
    const candidates = (peonsList || units.filter((u) => !u.dead && u.owner === owner && u.type === 'drone' && !u.isMule))
      .filter((u) => !u.dead && u.owner === owner && u.type === 'drone');
    for (const bur of burrows) {
      if (!Array.isArray(bur.garrisonedPeons)) bur.garrisonedPeons = [];
      const near = candidates
        .filter((w) => !w.dead && dist(w.x, w.y, bur.x, bur.y) <= 290)
        .sort((a, b) => dist(a.x, a.y, bur.x, bur.y) - dist(b.x, b.y, bur.x, bur.y));
      for (const w of near) {
        if (bur.garrisonedPeons.length >= 4) break;
        w.dead = true;
        selectedIds.delete(w.id);
        bur.garrisonedPeons.push({ hp: w.hp, maxHp: w.maxHp });
        loaded += 1;
        addFx({ kind: 'ring', x: bur.x, y: bur.y, r: 8, maxR: 34, life: 0.4, maxLife: 0.4, col: '#f87171' });
      }
    }
    if (loaded > 0) {
      recalcSupply(owner);
      if (owner === 0) {
        playZergSfx('order');
        showBanner(`⛺ Battle Stations! ${loaded} Peon${loaded > 1 ? 's' : ''} garrisoned inside Orc Burrow (rapid spears!)`, false, '#fb923c');
        recordApm();
      }
      return true;
    }
    if (owner === 0 && !silent) showBanner('👹 Move Peons closer to your Orc Burrow to Battle Stations!', true);
    return false;
  }

  function unloadOrcBurrows(owner, burrowList) {
    let released = 0;
    for (const bur of burrowList || []) {
      if (!bur || bur.dead || bur.owner !== owner || !Array.isArray(bur.garrisonedPeons) || !bur.garrisonedPeons.length) continue;
      while (bur.garrisonedPeons.length > 0) {
        const meta = bur.garrisonedPeons.pop();
        const ang = Math.random() * Math.PI * 2;
        const peon = createUnit(owner, 'drone', bur.x + Math.cos(ang) * (bur.radius + 16), bur.y + Math.sin(ang) * (bur.radius + 16), { hp: meta.hp, maxHp: meta.maxHp });
        assignWorkerToBestJob(peon);
        released += 1;
      }
    }
    if (released > 0 && owner === 0) {
      playZergSfx('select');
      showBanner(`👹 Stand Down! ${released} Peon${released > 1 ? 's' : ''} returned to harvesting!`, false, '#fde047');
      recordApm();
    }
    return released > 0;
  }

  function buyWc3ShopItem(owner, itemId, silent = false) {
    const item = WC3_SHOP_ITEMS.find((it) => it.id === itemId);
    if (!item) return false;
    const hero = units
      .filter((u) => !u.dead && u.owner === owner && u.isHero)
      .sort((a, b) => (a.items?.length || 0) - (b.items?.length || 0))[0];
    if (!hero) {
      if (owner === 0 && !silent) showBanner(`👑 Summon a Warcraft 3 Hero at your ${bInfo(owner, 'altar').name} first to carry Shop items!`, true);
      return false;
    }
    if (!Array.isArray(hero.items)) hero.items = [];
    if (hero.items.length >= 3) {
      if (owner === 0 && !silent) showBanner(`🎒 ${uInfo(owner, hero.type).name}'s 3-slot Inventory is full! Use an item [A/S/D] first!`, true);
      return false;
    }
    if (!spendResources(owner, item.cost, 0, silent)) return false;
    hero.items.push(item.id);
    addFx({ kind: 'ring', x: hero.x, y: hero.y, r: 8, maxR: 34, life: 0.45, maxLife: 0.45, col: '#fde047' });
    addFx({ kind: 'text', x: hero.x, y: hero.y - 24, text: `${item.icon} ${item.short}!`, col: '#fde047', life: 1.2, maxLife: 1.2 });
    if (owner === 0) {
      playZergSfx('upgrade');
      showBanner(`${item.icon} Bought ${item.name} → ${uInfo(0, hero.type).name} (Slot ${hero.items.length}/3)!`, false, '#fde047');
      recordApm();
    }
    return true;
  }

  function useWc3HeroItem(hero, slotIdx) {
    if (!hero || hero.dead || !Array.isArray(hero.items) || !hero.items[slotIdx]) return false;
    const itemId = hero.items[slotIdx];
    const item = WC3_SHOP_ITEMS.find((it) => it.id === itemId);
    if (!item) return false;

    if (itemId === 'heal_potion') {
      hero.hp = Math.min(hero.maxHp, hero.hp + 185);
      addFx({ kind: 'ring', x: hero.x, y: hero.y, r: 8, maxR: 38, life: 0.5, maxLife: 0.5, col: '#4ade80' });
      addFx({ kind: 'text', x: hero.x, y: hero.y - 24, text: '🧪 +185 HP!', col: '#4ade80', life: 1.2, maxLife: 1.2 });
      playZergSfx('transfuse');
    } else if (itemId === 'heal_scroll') {
      let cnt = 0;
      for (const a of units) {
        if (!a.dead && a.team === hero.team && dist(hero.x, hero.y, a.x, a.y) <= 270) {
          a.hp = Math.min(a.maxHp, a.hp + 125);
          cnt += 1;
        }
      }
      addFx({ kind: 'ring', x: hero.x, y: hero.y, r: 18, maxR: 250, life: 0.65, maxLife: 0.65, col: '#4ade80' });
      addFx({ kind: 'text', x: hero.x, y: hero.y - 28, text: `📜 SCROLL HEAL (${cnt})!`, col: '#86efac', life: 1.4, maxLife: 1.4 });
      playZergSfx('transfuse');
    } else if (itemId === 'town_portal') {
      const home = findNearestTownHall(hero.owner, hero.x, hero.y);
      if (!home) {
        if (hero.owner === 0) showBanner('🏰 No friendly Town Hall to teleport to!', true);
        return false;
      }
      hero.tpChannelTimer = 2.2;
      hero.tpDestX = home.x + (hero.owner <= 1 ? 68 : -68);
      hero.tpDestY = home.y + (hero.owner === 0 || hero.owner === 3 ? -52 : 52);
      addFx({ kind: 'ring', x: hero.x, y: hero.y, r: 18, maxR: 240, life: 0.85, maxLife: 0.85, col: '#38bdf8' });
      addFx({ kind: 'text', x: hero.x, y: hero.y - 30, text: '🌀 TOWN PORTAL (2.2s)...', col: '#67e8f9', life: 1.6, maxLife: 1.6 });
      if (hero.owner === 0) showBanner('🌀 Channeling Scroll of Town Portal! Teleporting Hero & nearby army home in 2.2s!', false, '#38bdf8');
      playZergSfx('upgrade');
    } else if (itemId === 'dust') {
      let rev = 0;
      for (const foe of units) {
        if (!foe.dead && foe.team !== hero.team && dist(hero.x, hero.y, foe.x, foe.y) <= 320) {
          foe.revealedTimer = Math.max(foe.revealedTimer || 0, 12);
          rev += 1;
        }
      }
      addFx({ kind: 'ring', x: hero.x, y: hero.y, r: 16, maxR: 320, life: 0.65, maxLife: 0.65, col: '#fde047' });
      addFx({ kind: 'text', x: hero.x, y: hero.y - 26, text: `✨ DUST REVEAL (${rev})!`, col: '#fde047', life: 1.3, maxLife: 1.3 });
      playZergSfx('ping');
    }
    hero.items.splice(slotIdx, 1);
    if (hero.owner === 0) recordApm();
    return true;
  }

  function isUnitStealthed(u) {
    if (!u || u.dead || u.isBuilding) return false;
    if ((u.revealedTimer || 0) > 0) return false;
    // Scanner Sweep reveals all cloaked/shadowmelded foes inside!
    for (const sz of spellZones) {
      if (sz.kind === 'scan' && sz.team !== u.team && dist(sz.x, sz.y, u.x, u.y) <= sz.r) return false;
    }
    // Enemy defensive towers detect stealth within 210px!
    for (const b of buildings) {
      if (!b.dead && b.complete && b.team !== u.team && (b.type === 'spine_crawler' || b.type === 'spore_crawler') && dist(b.x, b.y, u.x, u.y) <= 215) return false;
    }
    // Blademaster Wind Walk invisibility!
    if ((u.windWalkTimer || 0) > 0 && animT - (u.lastAttackedAt || -99) > 1.2) return true;
    // Night Elf Shadowmeld: stationary Night Elf combat units turn invisible at Night!
    const uRace = players[u.owner]?.race;
    if (uRace?.id === 'nightelf' && getUnitDef(u.owner, u.type).combat && getWc3DayPhase().isNight && Math.hypot(u.vx || 0, u.vy || 0) < 5 && animT - (u.lastAttackedAt || -99) > 2.2) {
      return true;
    }
    return false;
  }

  // Authentic Racial Town Hall Macro Abilities (MULE, Scanner Sweep, Chrono Boost, Shield Overcharge, Call to Arms, War Drums, Nature's Blessing, Raise Dead!)
  function executeTownHallAbility(owner, baseList, ability, wx, wy, targetEnt = null, silent = false) {
    const race = players[owner]?.race || p1Race;
    const bases = (baseList || []).filter((b) => !b.dead && b.owner === owner && b.complete && (b.type === 'hatchery' || b.type === 'lair'));
    if (!bases.length) return false;
    const energyCost = ability === 'chrono' ? 25 : ability === 'mule' || ability === 'scan' || ability === 'shield_overcharge' ? 50 : 40;
    const caster = bases.filter((b) => (b.energy || 0) >= energyCost).sort((a, b) => (b.energy || 0) - (a.energy || 0))[0];
    if (!caster) {
      if (owner === 0 && !silent) showBanner(`⚡ ${bInfo(owner, bases[0].type).name} needs ${energyCost} Energy!`, true);
      return false;
    }

    if (ability === 'mule') {
      const patch = findNearestMineral(wx || caster.x, wy || caster.y, 460) || findNearestMineral(caster.x, caster.y, 900);
      if (!patch) {
        if (owner === 0 && !silent) showBanner('💎 No active Mineral Patch nearby for MULE!', true);
        return false;
      }
      caster.energy -= energyCost;
      const mule = createUnit(owner, 'drone', patch.x + (Math.random() - 0.5) * 24, patch.y + (Math.random() - 0.5) * 24, {
        hp: 75, maxHp: 75, isMule: true, muleLife: 34
      });
      mule.order = 'harvest';
      mule.harvestNodeId = patch.id;
      addFx({ kind: 'beam', x0: patch.x, y0: patch.y - 180, x1: patch.x, y1: patch.y, life: 0.55, maxLife: 0.55, col: '#facc15' });
      addFx({ kind: 'ring', x: patch.x, y: patch.y, r: 10, maxR: 54, life: 0.55, maxLife: 0.55, col: '#fde047' });
      addFx({ kind: 'text', x: patch.x, y: patch.y - 24, text: '🤖 MULE DROP!', col: '#fde047', life: 1.4, maxLife: 1.4 });
      if (owner === 0) {
        stats.injectsDone += 1;
        playZergSfx('inject');
        showBanner('🤖 Orbital MULE deployed! (+16 Minerals/trip for 34s!)', false, '#fde047');
        recordApm();
      }
      return true;
    }

    if (ability === 'scan') {
      caster.energy -= energyCost;
      const sx = wx || caster.x;
      const sy = wy || caster.y;
      spellZones.push({ kind: 'scan', owner, team: PLAYER_META[owner].team, x: sx, y: sy, r: 190, life: 12, maxLife: 12, tick: 0 });
      addFx({ kind: 'ring', x: sx, y: sy, r: 20, maxR: 190, life: 0.7, maxLife: 0.7, col: '#38bdf8' });
      addFx({ kind: 'text', x: sx, y: sy - 28, text: '📡 SCANNER SWEEP!', col: '#38bdf8', life: 1.4, maxLife: 1.4 });
      if (owner === 0) {
        playZergSfx('ping');
        showBanner('📡 Scanner Sweep active — enemies inside take +15% damage!', false, '#38bdf8');
        recordApm();
      }
      return true;
    }

    if (ability === 'chrono') {
      let host = targetEnt && targetEnt.isBuilding && targetEnt.owner === owner && targetEnt.complete ? targetEnt : null;
      if (!host) {
        host = buildings
          .filter((b) => !b.dead && b.owner === owner && b.complete && b.queue.length > 0)
          .sort((a, b) => (a.chronoTimer || 0) - (b.chronoTimer || 0) || getBuildingQueueRemainingSec(b) - getBuildingQueueRemainingSec(a))[0]
          || caster;
      }
      caster.energy -= energyCost;
      host.chronoTimer = Math.max(host.chronoTimer || 0, 18);
      addFx({ kind: 'beam', x0: caster.x, y0: caster.y, x1: host.x, y1: host.y, life: 0.45, maxLife: 0.45, col: '#38bdf8' });
      addFx({ kind: 'ring', x: host.x, y: host.y, r: 18, maxR: host.radius + 36, life: 0.6, maxLife: 0.6, col: '#38bdf8' });
      addFx({ kind: 'text', x: host.x, y: host.y - 36, text: '⚡ CHRONO 2×!', col: '#67e8f9', life: 1.3, maxLife: 1.3 });
      if (owner === 0) {
        stats.injectsDone += 1;
        playZergSfx('inject');
        showBanner(`⚡ Chrono Boost active on ${bInfo(0, host.type).name} (2× speed for 18s!)`, false, '#38bdf8');
        recordApm();
      }
      return true;
    }

    if (ability === 'shield_overcharge') {
      caster.energy -= energyCost;
      let count = 0;
      for (const u of units) {
        if (!u.dead && u.team === caster.team && u.maxShield > 0 && dist(caster.x, caster.y, u.x, u.y) <= 320) {
          u.shield = u.maxShield;
          count += 1;
        }
      }
      for (const b of buildings) {
        if (!b.dead && b.team === caster.team && b.maxShield > 0 && dist(caster.x, caster.y, b.x, b.y) <= 320) {
          b.shield = b.maxShield;
        }
      }
      addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 28, maxR: 290, life: 0.7, maxLife: 0.7, col: '#38bdf8' });
      addFx({ kind: 'text', x: caster.x, y: caster.y - 42, text: '🛡️ SHIELD OVERCHARGE!', col: '#67e8f9', life: 1.4, maxLife: 1.4 });
      if (owner === 0) {
        playZergSfx('transfuse');
        showBanner(`🛡️ Shield Overcharge restored Plasma Shields (${count} units + structures)!`, false, '#38bdf8');
        recordApm();
      }
      return true;
    }

    if (ability === 'call_to_arms') {
      const peasants = units
        .filter((u) => !u.dead && u.owner === owner && u.type === 'drone' && u.militiaTimer <= 0 && dist(caster.x, caster.y, u.x, u.y) <= 360)
        .slice(0, 6);
      if (!peasants.length) {
        if (owner === 0 && !silent) showBanner('👷 No nearby Peasants to Call to Arms!', true);
        return false;
      }
      caster.energy -= energyCost;
      for (const p of peasants) {
        p.militiaTimer = 24;
        p.maxHp = 125;
        p.hp = 125;
        p.order = 'attack_move';
        p.tx = caster.rallyX;
        p.ty = caster.rallyY;
        addFx({ kind: 'ring', x: p.x, y: p.y, r: 6, maxR: 28, life: 0.45, maxLife: 0.45, col: '#60a5fa' });
      }
      addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 24, maxR: 170, life: 0.65, maxLife: 0.65, col: '#60a5fa' });
      addFx({ kind: 'text', x: caster.x, y: caster.y - 42, text: '⚔️ CALL TO ARMS!', col: '#93c5fd', life: 1.5, maxLife: 1.5 });
      if (owner === 0) {
        stats.injectsDone += 1;
        playZergSfx('upgrade');
        showBanner(`⚔️ Call to Arms! ${peasants.length} Peasants armed as Militia for 24s!`, false, '#60a5fa');
        recordApm();
      }
      return true;
    }

    if (ability === 'war_drums') {
      caster.energy -= energyCost;
      let buffed = 0;
      for (const u of units) {
        if (!u.dead && u.team === caster.team && getUnitDef(u.owner, u.type).combat && dist(caster.x, caster.y, u.x, u.y) <= 360) {
          u.bloodlustTimer = Math.max(u.bloodlustTimer || 0, 14);
          buffed += 1;
        }
      }
      addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 24, maxR: 280, life: 0.65, maxLife: 0.65, col: '#ef4444' });
      addFx({ kind: 'text', x: caster.x, y: caster.y - 42, text: '🥁 WAR DRUMS!', col: '#fca5a5', life: 1.4, maxLife: 1.4 });
      if (owner === 0) {
        stats.injectsDone += 1;
        playZergSfx('cleave');
        showBanner(`🥁 War Drums! ${buffed} Horde warriors enraged with Bloodlust!`, false, '#f87171');
        recordApm();
      }
      return true;
    }

    if (ability === 'natures_blessing') {
      caster.energy -= energyCost;
      let healed = 0;
      for (const u of units) {
        if (!u.dead && u.team === caster.team && dist(caster.x, caster.y, u.x, u.y) <= 360) {
          u.hp = Math.min(u.maxHp, u.hp + 70);
          healed += 1;
        }
      }
      addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 24, maxR: 290, life: 0.7, maxLife: 0.7, col: '#34d399' });
      addFx({ kind: 'text', x: caster.x, y: caster.y - 42, text: '🌙 ELUNE\'S BLESSING!', col: '#6ee7b7', life: 1.4, maxLife: 1.4 });
      if (owner === 0) {
        stats.injectsDone += 1;
        playZergSfx('transfuse');
        showBanner(`🌙 Nature's Blessing healed ${healed} Night Elf allies (+70 HP)!`, false, '#34d399');
        recordApm();
      }
      return true;
    }

    if (ability === 'raise_dead') {
      caster.energy -= energyCost;
      for (let k = 0; k < 2; k++) {
        const ang = Math.atan2(caster.rallyY - caster.y, caster.rallyX - caster.x) + (k === 0 ? -0.35 : 0.35);
        const sk = createUnit(owner, 'zergling', caster.x + Math.cos(ang) * (caster.radius + 18), caster.y + Math.sin(ang) * (caster.radius + 18), {
          hp: 90, maxHp: 90, isSkeleton: true, summonLife: 32
        });
        sk.order = 'attack_move';
        sk.tx = caster.rallyX;
        sk.ty = caster.rallyY;
        addFx({ kind: 'ring', x: sk.x, y: sk.y, r: 6, maxR: 26, life: 0.45, maxLife: 0.45, col: '#a855f7' });
      }
      addFx({ kind: 'text', x: caster.x, y: caster.y - 42, text: '💀 RAISE DEAD ×2!', col: '#d8b4fe', life: 1.4, maxLife: 1.4 });
      if (owner === 0) {
        stats.injectsDone += 1;
        playZergSfx('tumor');
        showBanner('💀 Raised 2 Skeletal Warriors (0 Supply, 32s)!', false, '#c084fc');
        recordApm();
      }
      return true;
    }
    return false;
  }

  // Authentic Unit Combat Abilities: Stimpack, Siege Mode, Afterburners, Yamato, Blink, Psi Storm, Shield Restore, Defend, Blizzard, Holy Light, Bloodlust, Healing Wave, Starfall, Death Coil!
  function executeUnitActiveAbility(uList, ability, wx = 0, wy = 0, targetEnt = null, silent = false) {
    const alive = (uList || []).filter((u) => !u.dead);
    if (!alive.length) return false;
    const owner = alive[0].owner;

    if (ability === 'stimpack') {
      let triggered = 0;
      for (const u of alive) {
        const def = getUnitDef(u.owner, u.type);
        if (!def.canStim || u.hp <= 12) continue;
        u.hp = Math.max(8, u.hp - 10);
        u.stimTimer = 10;
        triggered += 1;
        addFx({ kind: 'ring', x: u.x, y: u.y, r: 5, maxR: 22, life: 0.35, maxLife: 0.35, col: '#f43f5e' });
      }
      if (triggered > 0 && owner === 0) {
        playZergSfx('inject');
        showBanner(`💉 STIMPACK! ${triggered} units +50% fire & move speed!`, false, '#fb7185');
        recordApm();
      }
      return triggered > 0;
    }

    if (ability === 'siege_toggle') {
      const anyMobile = alive.some((u) => getUnitDef(u.owner, u.type).canSiege && !u.siegeMode);
      let changed = 0;
      for (const u of alive) {
        if (!getUnitDef(u.owner, u.type).canSiege) continue;
        u.siegeMode = anyMobile;
        if (u.siegeMode) { u.order = 'hold'; u.vx = 0; u.vy = 0; }
        else if (u.order === 'hold') u.order = 'idle';
        changed += 1;
        addFx({ kind: 'ring', x: u.x, y: u.y, r: 8, maxR: 32, life: 0.42, maxLife: 0.42, col: anyMobile ? '#f97316' : '#38bdf8' });
      }
      if (changed > 0 && owner === 0) {
        playZergSfx('build');
        showBanner(anyMobile ? `🚜 SIEGE MODE DEPLOYED (${changed} Tanks — 325 Range Heavy AoE!)` : `🚜 Tank Mode mobile (${changed} Tanks)`, false, '#fb923c');
        recordApm();
      }
      return changed > 0;
    }

    if (ability === 'defend_toggle') {
      const anyOff = alive.some((u) => getUnitDef(u.owner, u.type).canDefend && !u.defendMode);
      let changed = 0;
      for (const u of alive) {
        if (!getUnitDef(u.owner, u.type).canDefend) continue;
        u.defendMode = anyOff;
        changed += 1;
        addFx({ kind: 'ring', x: u.x, y: u.y, r: 6, maxR: 24, life: 0.35, maxLife: 0.35, col: '#60a5fa' });
      }
      if (changed > 0 && owner === 0) {
        playZergSfx('select');
        showBanner(anyOff ? `🛡️ DEFEND RAISED! ${changed} Footmen take -50% ranged damage!` : `⚔️ Defend lowered`, false, '#60a5fa');
        recordApm();
      }
      return changed > 0;
    }

    if (ability === 'afterburners') {
      let triggered = 0;
      for (const u of alive) {
        if (!getUnitDef(u.owner, u.type).isMedivac) continue;
        u.afterburnerTimer = 7;
        triggered += 1;
        addFx({ kind: 'ring', x: u.x, y: u.y, r: 8, maxR: 30, life: 0.4, maxLife: 0.4, col: '#fb923c' });
      }
      if (triggered > 0 && owner === 0) {
        playZergSfx('inject');
        showBanner(`🔥 Ignite Afterburners! Medivac boost +55% speed!`, false, '#fb923c');
        recordApm();
      }
      return triggered > 0;
    }

    if (ability === 'blink') {
      let blinked = 0;
      for (const u of alive) {
        if (!getUnitDef(u.owner, u.type).canBlink || (u.blinkCd || 0) > 0) continue;
        const dx = wx - u.x;
        const dy = wy - u.y;
        const d = Math.hypot(dx, dy);
        if (d < 8) continue;
        const jump = Math.min(185, d);
        addFx({ kind: 'ring', x: u.x, y: u.y, r: 6, maxR: 26, life: 0.35, maxLife: 0.35, col: '#38bdf8' });
        u.x = clamp(u.x + (dx / d) * jump, 24, WORLD_W - 24);
        u.y = clamp(u.y + (dy / d) * jump, 24, WORLD_H - 24);
        u.blinkCd = 7.5;
        addFx({ kind: 'ring', x: u.x, y: u.y, r: 16, maxR: 30, life: 0.38, maxLife: 0.38, col: '#67e8f9' });
        blinked += 1;
      }
      if (blinked > 0 && owner === 0) {
        playZergSfx('transfuse');
        showBanner(`⚡ BLINK! (${blinked} Stalkers teleported!)`, false, '#67e8f9');
        recordApm();
      } else if (owner === 0 && !silent) {
        showBanner('⏳ Stalker Blink on cooldown!', true);
      }
      return blinked > 0;
    }

    if (ability === 'yamato') {
      const bc = alive.find((u) => getUnitDef(u.owner, u.type).hasYamato && (u.blinkCd || 0) <= 0);
      if (!bc) {
        if (owner === 0 && !silent) showBanner('⏳ Yamato Cannon recharging!', true);
        return false;
      }
      const foe = (targetEnt && !targetEnt.dead && targetEnt.team !== bc.team) ? targetEnt : findNearestEnemy(bc.team, wx, wy, 120, 'both');
      if (!foe) {
        if (owner === 0 && !silent) showBanner('🎯 Target an enemy unit or structure for Yamato Cannon!', true);
        return false;
      }
      bc.blinkCd = 16;
      applyDamage(foe, 185, bc.owner, true);
      addFx({ kind: 'beam', x0: bc.x, y0: bc.y, x1: foe.x, y1: foe.y, life: 0.55, maxLife: 0.55, col: '#f97316' });
      addFx({ kind: 'acid_boom', x: foe.x, y: foe.y, r: 14, maxR: 62, life: 0.5, maxLife: 0.5, col: '#fb923c' });
      addFx({ kind: 'text', x: foe.x, y: foe.y - 24, text: '🔥 YAMATO -185!', col: '#fde047', life: 1.2, maxLife: 1.2 });
      if (owner === 0) {
        playZergSfx('bane_boom');
        screenPunch();
        recordApm();
      }
      return true;
    }

    if (ability === 'psi_storm' || ability === 'blizzard' || ability === 'starfall') {
      const costE = 50;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner(`⚡ Needs ${costE} Energy!`, true);
        return false;
      }
      caster.energy -= costE;
      const dur = ability === 'psi_storm' ? 3.5 : 4.0;
      const rad = ability === 'starfall' ? 128 : 106;
      const sx = ability === 'starfall' ? caster.x : wx;
      const sy = ability === 'starfall' ? caster.y : wy;
      spellZones.push({
        kind: ability, owner: caster.owner, team: caster.team,
        x: sx, y: sy, r: rad, life: dur, maxLife: dur, tick: 0
      });
      const col = ability === 'psi_storm' ? '#38bdf8' : ability === 'blizzard' ? '#93c5fd' : '#34d399';
      const lbl = ability === 'psi_storm' ? '⚡ PSIONIC STORM!' : ability === 'blizzard' ? '❄️ BLIZZARD!' : '🌟 STARFALL!';
      addFx({ kind: 'ring', x: sx, y: sy, r: 18, maxR: rad, life: 0.65, maxLife: 0.65, col });
      addFx({ kind: 'text', x: sx, y: sy - 28, text: lbl, col, life: 1.4, maxLife: 1.4 });
      if (owner === 0) {
        playZergSfx('bane_boom');
        recordApm();
      }
      return true;
    }

    if (ability === 'bloodlust') {
      const costE = 35;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner('⚡ Shaman needs 35 Energy for Bloodlust!', true);
        return false;
      }
      const nearAllies = units
        .filter((u) => !u.dead && u.team === caster.team && getUnitDef(u.owner, u.type).combat && dist(wx || caster.x, wy || caster.y, u.x, u.y) <= 220)
        .sort((a, b) => (a.bloodlustTimer || 0) - (b.bloodlustTimer || 0))
        .slice(0, 5);
      if (!nearAllies.length) return false;
      caster.energy -= costE;
      for (const a of nearAllies) {
        a.bloodlustTimer = 16;
        addFx({ kind: 'ring', x: a.x, y: a.y, r: 8, maxR: 32, life: 0.45, maxLife: 0.45, col: '#ef4444' });
      }
      addFx({ kind: 'text', x: nearAllies[0].x, y: nearAllies[0].y - 26, text: '🔥 BLOODLUST!', col: '#f87171', life: 1.3, maxLife: 1.3 });
      if (owner === 0) {
        playZergSfx('cleave');
        showBanner(`🔥 BLOODLUST! ${nearAllies.length} warriors enlarged (+40% Atk/Move Speed, +25% Dmg)!`, false, '#f87171');
        recordApm();
      }
      return true;
    }

    if (ability === 'healing_wave') {
      const costE = 45;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner('⚡ Shaman needs 45 Energy for Healing Wave!', true);
        return false;
      }
      const hurt = units
        .filter((u) => !u.dead && u.team === caster.team && u.hp < u.maxHp && dist(wx || caster.x, wy || caster.y, u.x, u.y) <= 260)
        .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)
        .slice(0, 4);
      if (!hurt.length) {
        if (owner === 0 && !silent) showBanner('💚 No wounded allies in range for Healing Wave!', true);
        return false;
      }
      caster.energy -= costE;
      let prevX = caster.x;
      let prevY = caster.y;
      hurt.forEach((h, idx) => {
        const amt = Math.max(30, 75 - idx * 14);
        h.hp = Math.min(h.maxHp, h.hp + amt);
        addFx({ kind: 'beam', x0: prevX, y0: prevY, x1: h.x, y1: h.y, life: 0.48, maxLife: 0.48, col: '#4ade80' });
        addFx({ kind: 'text', x: h.x, y: h.y - 18, text: `+${amt}`, col: '#4ade80', life: 0.9, maxLife: 0.9 });
        prevX = h.x; prevY = h.y;
      });
      if (owner === 0) { playZergSfx('transfuse'); recordApm(); }
      return true;
    }

    if (ability === 'holy_light' || ability === 'shield_restore' || ability === 'moon_heal') {
      const costE = 40;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner(`⚡ Needs ${costE} Energy!`, true);
        return false;
      }
      let ally = targetEnt && !targetEnt.dead && targetEnt.team === caster.team ? targetEnt : null;
      if (!ally) {
        ally = units
          .filter((u) => !u.dead && u.team === caster.team && (u.hp < u.maxHp || u.shield < u.maxShield) && dist(wx, wy, u.x, u.y) <= 180)
          .sort((a, b) => (a.hp + a.shield) / (a.maxHp + a.maxShield) - (b.hp + b.shield) / (b.maxHp + b.maxShield))[0];
      }
      if (!ally) {
        if (owner === 0 && !silent) showBanner('✨ Click a wounded friendly unit to heal!', true);
        return false;
      }
      caster.energy -= costE;
      if (ability === 'shield_restore') {
        ally.shield = Math.min(ally.maxShield || 0, (ally.shield || 0) + 120);
        ally.hp = Math.min(ally.maxHp, ally.hp + 45);
        addFx({ kind: 'beam', x0: caster.x, y0: caster.y, x1: ally.x, y1: ally.y, life: 0.45, maxLife: 0.45, col: '#38bdf8' });
        addFx({ kind: 'text', x: ally.x, y: ally.y - 20, text: '+120 SHIELD!', col: '#67e8f9', life: 1.0, maxLife: 1.0 });
      } else {
        const healAmt = ability === 'holy_light' ? 125 : 105;
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        const col = ability === 'holy_light' ? '#fde047' : '#34d399';
        addFx({ kind: 'beam', x0: caster.x, y0: caster.y, x1: ally.x, y1: ally.y, life: 0.5, maxLife: 0.5, col });
        addFx({ kind: 'text', x: ally.x, y: ally.y - 20, text: `+${healAmt} HP`, col, life: 1.0, maxLife: 1.0 });
      }
      if (owner === 0) { playZergSfx('transfuse'); recordApm(); }
      return true;
    }

    if (ability === 'death_coil') {
      const costE = 40;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner('⚡ Death Knight needs 40 Energy for Death Coil!', true);
        return false;
      }
      let tgt = targetEnt && !targetEnt.dead ? targetEnt : null;
      if (!tgt) {
        tgt = findNearestEnemy(caster.team, wx, wy, 130, 'both')
          || units.find((u) => !u.dead && u.team === caster.team && u.hp < u.maxHp && dist(wx, wy, u.x, u.y) <= 130);
      }
      if (!tgt) {
        if (owner === 0 && !silent) showBanner('💀 Click an enemy (95 nuke) or wounded Undead ally (+130 heal)!', true);
        return false;
      }
      caster.energy -= costE;
      if (tgt.team === caster.team) {
        tgt.hp = Math.min(tgt.maxHp, tgt.hp + 130);
        addFx({ kind: 'beam', x0: caster.x, y0: caster.y, x1: tgt.x, y1: tgt.y, life: 0.45, maxLife: 0.45, col: '#4ade80' });
        addFx({ kind: 'text', x: tgt.x, y: tgt.y - 22, text: '💀 COIL +130!', col: '#4ade80', life: 1.0, maxLife: 1.0 });
      } else {
        applyDamage(tgt, 95, caster.owner, true);
        addFx({ kind: 'beam', x0: caster.x, y0: caster.y, x1: tgt.x, y1: tgt.y, life: 0.45, maxLife: 0.45, col: '#22c55e' });
        addFx({ kind: 'acid_boom', x: tgt.x, y: tgt.y, r: 8, maxR: 34, life: 0.4, maxLife: 0.4, col: '#4ade80' });
        addFx({ kind: 'text', x: tgt.x, y: tgt.y - 22, text: '💀 COIL -95!', col: '#86efac', life: 1.0, maxLife: 1.0 });
      }
      if (owner === 0) { playZergSfx('spit'); recordApm(); }
      return true;
    }

    // Authentic WC3 Altar Hero Abilities: Thunder Clap, Avatar, Bladestorm, Wind Walk, Immolation Nova, Metamorphosis, Frost Nova & Frost Armor!
    if (ability === 'thunder_clap' || ability === 'immolation_nova') {
      const costE = 45;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner(`⚡ Hero needs ${costE} Energy!`, true);
        return false;
      }
      caster.energy -= costE;
      const lvBonus = 1 + ((caster.heroLevel || 1) - 1) * 0.16;
      const dmg = Math.round((ability === 'thunder_clap' ? 78 : 88) * lvBonus);
      const rad = ability === 'thunder_clap' ? 145 : 135;
      for (const foe of [...units, ...buildings]) {
        if (foe.dead || foe.team === caster.team) continue;
        if (dist(caster.x, caster.y, foe.x, foe.y) <= rad + (foe.radius || 12)) {
          applyDamage(foe, dmg, caster.owner, true);
          if (!foe.isBuilding && ability === 'thunder_clap') foe.slowTimer = Math.max(foe.slowTimer || 0, 3.2);
        }
      }
      const col = ability === 'thunder_clap' ? '#60a5fa' : '#4ade80';
      addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 16, maxR: rad, life: 0.55, maxLife: 0.55, col });
      addFx({ kind: 'text', x: caster.x, y: caster.y - 26, text: ability === 'thunder_clap' ? '⚒️ THUNDER CLAP!' : '🔥 IMMOLATION NOVA!', col, life: 1.3, maxLife: 1.3 });
      if (owner === 0) { playZergSfx('bane_boom'); screenPunch(); recordApm(); }
      return true;
    }

    if (ability === 'avatar' || ability === 'metamorphosis') {
      const costE = 60;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner(`⚡ Hero needs ${costE} Energy!`, true);
        return false;
      }
      caster.energy -= costE;
      if (ability === 'avatar') caster.avatarTimer = 16;
      else caster.metaTimer = 16;
      caster.hp = Math.min(caster.maxHp + 220, caster.hp + 220);
      const col = ability === 'avatar' ? '#fde047' : '#a855f7';
      addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 12, maxR: 64, life: 0.65, maxLife: 0.65, col });
      addFx({ kind: 'text', x: caster.x, y: caster.y - 28, text: ability === 'avatar' ? '🛡️ AVATAR FORM!' : '😈 METAMORPHOSIS!', col, life: 1.6, maxLife: 1.6 });
      if (owner === 0) { playZergSfx('upgrade'); recordApm(); }
      return true;
    }

    if (ability === 'bladestorm') {
      const costE = 55;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner('⚡ Blademaster needs 55 Energy for Bladestorm!', true);
        return false;
      }
      caster.energy -= costE;
      caster.bladestormTimer = 3.6;
      spellZones.push({ kind: 'bladestorm', owner: caster.owner, team: caster.team, followId: caster.id, x: caster.x, y: caster.y, r: 118, life: 3.6, maxLife: 3.6, tick: 0 });
      addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 14, maxR: 118, life: 0.55, maxLife: 0.55, col: '#fb923c' });
      addFx({ kind: 'text', x: caster.x, y: caster.y - 26, text: '🌪️ BLADESTORM!', col: '#fb923c', life: 1.5, maxLife: 1.5 });
      if (owner === 0) { playZergSfx('bane_boom'); screenPunch(); recordApm(); }
      return true;
    }

    if (ability === 'wind_walk') {
      const costE = 35;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner('⚡ Blademaster needs 35 Energy for Wind Walk!', true);
        return false;
      }
      caster.energy -= costE;
      caster.windWalkTimer = 9;
      addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 8, maxR: 38, life: 0.45, maxLife: 0.45, col: '#f87171' });
      addFx({ kind: 'text', x: caster.x, y: caster.y - 24, text: '💨 WIND WALK!', col: '#fca5a5', life: 1.2, maxLife: 1.2 });
      if (owner === 0) { playZergSfx('transfuse'); recordApm(); }
      return true;
    }

    if (ability === 'frost_nova') {
      const costE = 45;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner('⚡ Lich needs 45 Energy for Frost Nova!', true);
        return false;
      }
      const tx = targetEnt ? targetEnt.x : wx;
      const ty = targetEnt ? targetEnt.y : wy;
      caster.energy -= costE;
      const lvBonus = 1 + ((caster.heroLevel || 1) - 1) * 0.16;
      const dmg = Math.round(92 * lvBonus);
      for (const foe of [...units, ...buildings]) {
        if (foe.dead || foe.team === caster.team) continue;
        if (dist(tx, ty, foe.x, foe.y) <= 102 + (foe.radius || 12)) {
          applyDamage(foe, dmg, caster.owner, true);
          if (!foe.isBuilding) foe.slowTimer = Math.max(foe.slowTimer || 0, 3.6);
        }
      }
      addFx({ kind: 'acid_boom', x: tx, y: ty, r: 16, maxR: 102, life: 0.55, maxLife: 0.55, col: '#67e8f9' });
      addFx({ kind: 'text', x: tx, y: ty - 26, text: '❄️ FROST NOVA!', col: '#a5f3fc', life: 1.3, maxLife: 1.3 });
      if (owner === 0) { playZergSfx('bane_boom'); recordApm(); }
      return true;
    }

    if (ability === 'frost_armor') {
      const costE = 35;
      const caster = alive.find((u) => (u.energy || 0) >= costE);
      if (!caster) {
        if (owner === 0 && !silent) showBanner('⚡ Lich needs 35 Energy for Frost Armor!', true);
        return false;
      }
      caster.energy -= costE;
      const allies = units
        .filter((u) => !u.dead && u.team === caster.team && dist(caster.x, caster.y, u.x, u.y) <= 220)
        .slice(0, 6);
      for (const a of allies) {
        a.frostArmorTimer = 14;
        a.hp = Math.min(a.maxHp, a.hp + 75);
        addFx({ kind: 'ring', x: a.x, y: a.y, r: 6, maxR: 24, life: 0.45, maxLife: 0.45, col: '#67e8f9' });
      }
      addFx({ kind: 'text', x: caster.x, y: caster.y - 26, text: '🛡️ FROST ARMOR!', col: '#67e8f9', life: 1.3, maxLife: 1.3 });
      if (owner === 0) { playZergSfx('transfuse'); recordApm(); }
      return true;
    }

    // 👑 UNIVERSAL CUSTOM HERO SPELL ENGINE (Executes ALL 210 Unique Active Spells across ALL 105 Race Heroes!)
    if (ability === 'hero_skill1' || ability === 'hero_skill2') {
      const caster = alive.find((u) => isRtsCustomHeroId(u.type));
      if (!caster) return false;
      const hDef = getRtsHeroDef(caster.type);
      const spell = ability === 'hero_skill1' ? hDef?.skill1 : hDef?.skill2;
      if (!spell) return false;
      const costE = spell.cost || 45;
      if ((caster.energy || 0) < costE) {
        if (owner === 0 && !silent) showBanner(`⚡ ${hDef.name} needs ${costE} Energy for ${spell.name}!`, true);
        return false;
      }
      caster.energy -= costE;
      const lvMult = 1 + ((caster.heroLevel || 1) - 1) * 0.16;
      const col = spell.color || hDef.color || '#fde047';
      const nearFoe = findNearestEnemy(caster.team, caster.x, caster.y, 440, 'both');
      const tx = targetEnt ? targetEnt.x : (nearFoe ? nearFoe.x : (wx || caster.x));
      const ty = targetEnt ? targetEnt.y : (nearFoe ? nearFoe.y : (wy || caster.y));
      const rad = spell.radius || 145;
      const pow = Math.round((spell.power || 135) * lvMult);

      if (spell.kind === 'nova_dmg' || spell.kind === 'mind_shatter' || spell.kind === 'acid_plague') {
        const cx = spell.kind === 'nova_dmg' ? caster.x : tx;
        const cy = spell.kind === 'nova_dmg' ? caster.y : ty;
        for (const foe of [...units, ...buildings]) {
          if (foe.dead || foe.team === caster.team) continue;
          if (dist(cx, cy, foe.x, foe.y) <= rad + (foe.radius || 12)) {
            applyDamage(foe, pow, caster.owner, true);
            if (!foe.isBuilding) foe.slowTimer = Math.max(foe.slowTimer || 0, 3.2);
          }
        }
        addFx({ kind: 'ring', x: cx, y: cy, r: 16, maxR: rad, life: 0.6, maxLife: 0.6, col });
        addFx({ kind: 'acid_boom', x: cx, y: cy, r: 18, maxR: rad * 0.85, life: 0.55, maxLife: 0.55, col });
      } else if (spell.kind === 'line_beam') {
        const ang = Math.atan2(ty - caster.y, tx - caster.x);
        const len = Math.max(195, rad);
        const ex = caster.x + Math.cos(ang) * len;
        const ey = caster.y + Math.sin(ang) * len;
        for (const foe of [...units, ...buildings]) {
          if (foe.dead || foe.team === caster.team) continue;
          const vx = ex - caster.x, vy = ey - caster.y;
          const t = clamp(((foe.x - caster.x) * vx + (foe.y - caster.y) * vy) / Math.max(1, vx * vx + vy * vy), 0, 1);
          const px = caster.x + vx * t, py = caster.y + vy * t;
          if (dist(px, py, foe.x, foe.y) <= 46 + (foe.radius || 12)) {
            applyDamage(foe, pow, caster.owner, true);
          }
        }
        addFx({ kind: 'beam', x0: caster.x, y0: caster.y, x1: ex, y1: ey, life: 0.55, maxLife: 0.55, col });
        addFx({ kind: 'ring', x: ex, y: ey, r: 10, maxR: 52, life: 0.45, maxLife: 0.45, col });
      } else if (spell.kind === 'meteor_aoe' || spell.kind === 'orbital_barrage' || spell.kind === 'nuke_strike' || spell.kind === 'frost_storm') {
        for (const foe of [...units, ...buildings]) {
          if (foe.dead || foe.team === caster.team) continue;
          if (dist(tx, ty, foe.x, foe.y) <= rad + (foe.radius || 12)) {
            applyDamage(foe, pow, caster.owner, true);
            if (!foe.isBuilding && (spell.kind === 'frost_storm' || spell.kind === 'nuke_strike')) {
              foe.slowTimer = Math.max(foe.slowTimer || 0, 4.0);
            }
          }
        }
        addFx({ kind: 'beam', x0: tx, y0: ty - 220, x1: tx, y1: ty, life: 0.65, maxLife: 0.65, col });
        addFx({ kind: 'ring', x: tx, y: ty, r: 18, maxR: rad, life: 0.72, maxLife: 0.72, col });
        addFx({ kind: 'acid_boom', x: tx, y: ty, r: 22, maxR: rad * 0.92, life: 0.62, maxLife: 0.62, col });
        if (spell.kind === 'nuke_strike' && owner === 0) screenPunch();
      } else if (spell.kind === 'chain_lightning') {
        const foes = units
          .filter((f) => !f.dead && f.team !== caster.team && dist(tx, ty, f.x, f.y) <= rad + 85)
          .sort((a, b) => dist(tx, ty, a.x, a.y) - dist(tx, ty, b.x, b.y))
          .slice(0, 5);
        let prevX = caster.x, prevY = caster.y;
        foes.forEach((f, idx) => {
          applyDamage(f, Math.round(pow * Math.pow(0.86, idx)), caster.owner, true);
          addFx({ kind: 'beam', x0: prevX, y0: prevY, x1: f.x, y1: f.y, life: 0.45, maxLife: 0.45, col });
          prevX = f.x; prevY = f.y;
        });
      } else if (spell.kind === 'heal_wave' || spell.kind === 'holy_resurge' || spell.kind === 'shield_dome') {
        const allies = units
          .filter((a) => !a.dead && a.team === caster.team && dist(caster.x, caster.y, a.x, a.y) <= rad)
          .sort((a, b) => (a.hp / Math.max(1, a.maxHp)) - (b.hp / Math.max(1, b.maxHp)))
          .slice(0, 9);
        for (const a of allies) {
          a.hp = Math.min(a.maxHp, a.hp + pow);
          if (spell.kind === 'shield_dome') {
            a.frostArmorTimer = Math.max(a.frostArmorTimer || 0, 12);
            if (a.maxShield > 0) a.shield = Math.min(a.maxShield, a.shield + pow);
          }
          addFx({ kind: 'ring', x: a.x, y: a.y, r: 6, maxR: 26, life: 0.45, maxLife: 0.45, col });
        }
        addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 18, maxR: rad * 0.72, life: 0.6, maxLife: 0.6, col });
      } else if (spell.kind === 'summon_pack') {
        const cnt = Math.min(5, spell.count || 3);
        const sType = spell.unitType || 'zergling';
        for (let k = 0; k < cnt; k++) {
          const a = (k / cnt) * Math.PI * 2;
          const sx = clamp(caster.x + Math.cos(a) * 34, 48, WORLD_W - 48);
          const sy = clamp(caster.y + Math.sin(a) * 34, 48, WORLD_H - 48);
          const su = createUnit(caster.owner, sType, sx, sy, { isSkeleton: true, summonLife: 24 });
          su.order = 'attack_move';
          su.tx = tx; su.ty = ty;
          addFx({ kind: 'ring', x: sx, y: sy, r: 6, maxR: 28, life: 0.45, maxLife: 0.45, col });
        }
      } else if (spell.kind === 'blink_strike') {
        const bx = clamp(tx, 48, WORLD_W - 48);
        const by = clamp(ty, 48, WORLD_H - 48);
        addFx({ kind: 'beam', x0: caster.x, y0: caster.y, x1: bx, y1: by, life: 0.4, maxLife: 0.4, col });
        caster.x = bx; caster.y = by;
        for (const foe of [...units, ...buildings]) {
          if (foe.dead || foe.team === caster.team) continue;
          if (dist(bx, by, foe.x, foe.y) <= rad + (foe.radius || 12)) {
            applyDamage(foe, pow, caster.owner, true);
          }
        }
        addFx({ kind: 'ring', x: bx, y: by, r: 14, maxR: rad, life: 0.55, maxLife: 0.55, col });
      } else if (spell.kind === 'stim_frenzy') {
        const dur = spell.dur || 12;
        for (const a of units) {
          if (!a.dead && a.team === caster.team && dist(caster.x, caster.y, a.x, a.y) <= rad) {
            a.bloodlustTimer = Math.max(a.bloodlustTimer || 0, dur);
            addFx({ kind: 'ring', x: a.x, y: a.y, r: 6, maxR: 26, life: 0.4, maxLife: 0.4, col });
          }
        }
      } else if (spell.kind === 'gravity_snare' || spell.kind === 'time_warp') {
        for (const foe of units) {
          if (foe.dead || foe.team === caster.team) continue;
          if (dist(tx, ty, foe.x, foe.y) <= rad) {
            applyDamage(foe, pow, caster.owner, true);
            foe.slowTimer = Math.max(foe.slowTimer || 0, 5.2);
            if (spell.kind === 'gravity_snare') foe.ensnareTimer = Math.max(foe.ensnareTimer || 0, 3.8);
          }
        }
        addFx({ kind: 'ring', x: tx, y: ty, r: 18, maxR: rad, life: 0.65, maxLife: 0.65, col });
      } else if (spell.kind === 'vampiric_drain') {
        let totalDrained = 0;
        for (const foe of units) {
          if (foe.dead || foe.team === caster.team) continue;
          if (dist(tx, ty, foe.x, foe.y) <= rad) {
            applyDamage(foe, pow, caster.owner, true);
            totalDrained += pow * 0.45;
            addFx({ kind: 'beam', x0: foe.x, y0: foe.y, x1: caster.x, y1: caster.y, life: 0.45, maxLife: 0.45, col });
          }
        }
        caster.hp = Math.min(caster.maxHp, caster.hp + Math.max(110, Math.round(totalDrained)));
      } else if (spell.kind === 'stealth_ambush') {
        caster.windWalkTimer = Math.max(caster.windWalkTimer || 0, spell.dur || 10);
        addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 8, maxR: 42, life: 0.45, maxLife: 0.45, col });
      } else if (spell.kind === 'avatar_titan') {
        const bonusHp = Math.round((spell.power || 260) * (1 + ((caster.heroLevel || 1) - 1) * 0.1));
        caster.avatarTimer = Math.max(caster.avatarTimer || 0, spell.dur || 16);
        caster.hp = Math.min(caster.maxHp + bonusHp, caster.hp + bonusHp);
        if (caster.maxShield > 0) caster.shield = Math.min(caster.maxShield + bonusHp, caster.shield + bonusHp);
        addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 12, maxR: 68, life: 0.65, maxLife: 0.65, col });
      } else if (spell.kind === 'bladestorm_spin') {
        caster.bladestormTimer = 3.6;
        spellZones.push({ kind: 'bladestorm', owner: caster.owner, team: caster.team, followId: caster.id, x: caster.x, y: caster.y, r: rad, life: 3.6, maxLife: 3.6, tick: 0 });
        addFx({ kind: 'ring', x: caster.x, y: caster.y, r: 14, maxR: rad, life: 0.55, maxLife: 0.55, col });
      }

      addFx({ kind: 'text', x: caster.x, y: caster.y - 28, text: `${spell.icon} ${spell.name.toUpperCase()}!`, col, life: 1.45, maxLife: 1.45 });
      if (owner === 0) {
        playZergSfx(spell.kind === 'heal_wave' || spell.kind === 'shield_dome' || spell.kind === 'holy_resurge' ? 'transfuse' : 'bane_boom');
        recordApm();
      }
      return true;
    }

    // Human Militia -> Back to Work!
    if (ability === 'back_to_work') {
      let returned = 0;
      for (const u of alive) {
        if (u.type === 'drone' && u.militiaTimer > 0) {
          u.militiaTimer = 0;
          const baseDef = getUnitDef(u.owner, 'drone');
          u.maxHp = Math.round(baseDef.hp * (players[u.owner]?.race?.stats?.hpMult || 1) * RTS_GLOBAL_UNIT_HP_MULT);
          u.hp = Math.min(u.hp, u.maxHp);
          assignWorkerToBestJob(u);
          returned += 1;
        }
      }
      if (returned > 0 && owner === 0) {
        playZergSfx('select');
        showBanner(`👷 ${returned} Militia returned to Peasant work!`, false, '#93c5fd');
        recordApm();
      }
      return returned > 0;
    }

    // Orc Wolf Raider Ensnare [X + Click]: roots enemy & grounds flying units for 4.5s!
    if (ability === 'ensnare') {
      const raider = alive.find((u) => getUnitDef(u.owner, u.type).canEnsnare && (u.blinkCd || 0) <= 0);
      if (!raider) {
        if (owner === 0 && !silent) showBanner('⏳ Wolf Raider Ensnare on cooldown!', true);
        return false;
      }
      const foe = (targetEnt && !targetEnt.dead && !targetEnt.isBuilding && targetEnt.team !== raider.team)
        ? targetEnt
        : findNearestEnemy(raider.team, wx, wy, 130, 'both');
      if (!foe || foe.isBuilding) {
        if (owner === 0 && !silent) showBanner('🕸️ Target an enemy unit (ground OR flying!) to Ensnare!', true);
        return false;
      }
      raider.blinkCd = 9;
      foe.ensnareTimer = 4.5;
      foe.vx = 0; foe.vy = 0;
      addFx({ kind: 'beam', x0: raider.x, y0: raider.y, x1: foe.x, y1: foe.y, life: 0.35, maxLife: 0.35, col: '#f59e0b' });
      addFx({ kind: 'ring', x: foe.x, y: foe.y, r: 8, maxR: 28, life: 0.5, maxLife: 0.5, col: '#fbbf24' });
      addFx({ kind: 'text', x: foe.x, y: foe.y - 22, text: '🕸️ ENSNARED!', col: '#fde047', life: 1.2, maxLife: 1.2 });
      if (owner === 0) { playZergSfx('slash'); recordApm(); }
      return true;
    }

    // Night Elf Wisp Detonate [X]: sacrifices Wisp to burn 120 Mana, strip buffs/summons & deal 55 AoE damage!
    if (ability === 'wisp_detonate') {
      const wisp = alive.find((u) => getUnitDef(u.owner, u.type).canDetonate);
      if (!wisp) return false;
      wisp.dead = true;
      selectedIds.delete(wisp.id);
      let hits = 0;
      for (const foe of units) {
        if (foe.dead || foe.team === wisp.team || foe.type === 'larva') continue;
        if (dist(wisp.x, wisp.y, foe.x, foe.y) <= 165) {
          hits += 1;
          if (foe.maxEnergy > 0) foe.energy = Math.max(0, (foe.energy || 0) - 120);
          foe.stimTimer = 0;
          foe.bloodlustTimer = 0;
          foe.frostArmorTimer = 0;
          foe.windWalkTimer = 0;
          foe.revealedTimer = Math.max(foe.revealedTimer || 0, 8);
          if (foe.isSkeleton || foe.isMule) applyDamage(foe, 400, wisp.owner, true);
          else applyDamage(foe, 55, wisp.owner, true);
        }
      }
      addFx({ kind: 'acid_boom', x: wisp.x, y: wisp.y, r: 16, maxR: 165, life: 0.6, maxLife: 0.6, col: '#34d399' });
      addFx({ kind: 'text', x: wisp.x, y: wisp.y - 26, text: `✨ WISP DETONATE (${hits})!`, col: '#6ee7b7', life: 1.4, maxLife: 1.4 });
      recalcSupply(wisp.owner);
      if (owner === 0) { playZergSfx('bane_boom'); recordApm(); }
      return true;
    }

    // Undead Ghoul Cannibalize [X]: consumes nearby battlefield Corpse to heal +95 HP!
    if (ability === 'cannibalize') {
      let healed = 0;
      for (const g of alive) {
        if (!getUnitDef(g.owner, g.type).canCannibalize || g.hp >= g.maxHp) continue;
        const cIdx = corpses.findIndex((c) => dist(g.x, g.y, c.x, c.y) <= 165);
        if (cIdx === -1) continue;
        const cp = corpses.splice(cIdx, 1)[0];
        g.hp = Math.min(g.maxHp, g.hp + 95);
        healed += 1;
        addFx({ kind: 'ring', x: cp.x, y: cp.y, r: 4, maxR: 22, life: 0.4, maxLife: 0.4, col: '#22c55e' });
        addFx({ kind: 'text', x: g.x, y: g.y - 20, text: '🦴 CANNIBALIZE +95!', col: '#86efac', life: 1.1, maxLife: 1.1 });
      }
      if (healed > 0 && owner === 0) {
        playZergSfx('transfuse');
        showBanner(`🦴 ${healed} Ghoul${healed > 1 ? 's' : ''} devoured battlefield Corpses (+95 HP)!`, false, '#4ade80');
        recordApm();
      } else if (owner === 0 && !silent) {
        showBanner('🦴 Needs a wounded Ghoul near a fallen Corpse to Cannibalize!', true);
      }
      return healed > 0;
    }

    // Undead Necromancer Raise Dead [X]: spends 30 Mana + consumes nearby battlefield Corpse -> 2 Skeleton Warriors!
    if (ability === 'necro_raise_dead') {
      const necro = alive.find((u) => getUnitDef(u.owner, u.type).canRaiseDead && (u.energy || 0) >= 30);
      if (!necro) {
        if (owner === 0 && !silent) showBanner('⚡ Necromancer needs 30 Energy to Raise Dead!', true);
        return false;
      }
      const cIdx = corpses.findIndex((c) => dist(necro.x, necro.y, c.x, c.y) <= 260);
      if (cIdx === -1) {
        if (owner === 0 && !silent) showBanner('🦴 No battlefield Corpse within 260px to Raise Dead!', true);
        return false;
      }
      const cp = corpses.splice(cIdx, 1)[0];
      necro.energy -= 30;
      for (let k = 0; k < 2; k++) {
        const sk = createUnit(necro.owner, 'zergling', cp.x + (k === 0 ? -12 : 12), cp.y + (Math.random() - 0.5) * 14, {
          hp: 82, maxHp: 82, isSkeleton: true, summonLife: 28
        });
        sk.order = 'attack_move';
        sk.tx = cp.x;
        sk.ty = cp.y;
      }
      addFx({ kind: 'beam', x0: necro.x, y0: necro.y, x1: cp.x, y1: cp.y, life: 0.45, maxLife: 0.45, col: '#a855f7' });
      addFx({ kind: 'ring', x: cp.x, y: cp.y, r: 8, maxR: 38, life: 0.5, maxLife: 0.5, col: '#c084fc' });
      addFx({ kind: 'text', x: cp.x, y: cp.y - 24, text: '💀 RAISE DEAD ×2!', col: '#d8b4fe', life: 1.2, maxLife: 1.2 });
      if (owner === 0) { playZergSfx('tumor'); recordApm(); }
      return true;
    }

    return false;
  }

  function queueQueenAtHatchery(owner, hatchList, silent = false) {
    if (!hasTech(owner, 'spawning_pool')) {
      if (owner === 0 && !silent) showBanner('🔒 Queen requires Spawning Pool (Drone [Z → E])!', true);
      return false;
    }
    // Prefer completed Hatchery/Lair that does NOT yet have a dedicated Injecting Queen (or queued Queen),
    // then sort by least total remaining queue time so each base spawns its own local Queen!
    const hatchHasQueenOrQueued = (h) =>
      units.some((q) => !q.dead && q.owner === owner && q.type === 'queen' && q.injectHatchId === h.id) ||
      h.queue.some((j) => j.kind === 'unit' && j.unitType === 'queen');
    const valid = hatchList
      .filter((h) => !h.dead && h.complete && (h.type === 'hatchery' || h.type === 'lair') && h.queue.length < 4)
      .sort(
        (a, b) =>
          (hatchHasQueenOrQueued(a) ? 1 : 0) - (hatchHasQueenOrQueued(b) ? 1 : 0) ||
          getBuildingQueueRemainingSec(a) - getBuildingQueueRemainingSec(b) ||
          a.queue.length - b.queue.length
      );
    if (!valid.length) return false;
    const def = UNIT_DEFS.queen;
    if (!checkSupply(owner, def.sup, silent)) return false;
    if (!spendResources(owner, def.min, def.gas, silent)) return false;

    valid[0].queue.push({ kind: 'unit', unitType: 'queen', left: def.time, total: def.time });
    recalcSupply(owner);
    if (owner === 0) {
      playZergSfx('hatch_pop');
      recordApm();
    }
    return true;
  }

  function startLairMorph(owner, hatchList, silent = false) {
    if (!hasTech(owner, 'spawning_pool')) {
      if (owner === 0 && !silent) showBanner('🔒 Morph Lair requires Spawning Pool!', true);
      return false;
    }
    const hatch = hatchList
      .filter((h) => !h.dead && h.complete && h.type === 'hatchery' && !h.queue.some((q) => q.kind === 'lair'))
      .sort((a, b) => getBuildingQueueRemainingSec(a) - getBuildingQueueRemainingSec(b) || a.queue.length - b.queue.length)[0];
    if (!hatch) {
      if (owner === 0 && !silent) showBanner('👑 Select a Hatchery not already morphing Lair!', true);
      return false;
    }
    const def = BLDG_DEFS.lair;
    if (!spendResources(owner, def.min, def.gas, silent)) return false;
    hatch.queue.push({ kind: 'lair', left: def.time, total: def.time });
    if (owner === 0) {
      playZergSfx('build');
      showBanner('👑 Morphing Lair — Unlocks Hydra Den, Spire & Ultralisk Cavern!', false, '#c084fc');
      recordApm();
    }
    return true;
  }

  function startUpgrade(owner, bldgList, upgId, silent = false) {
    const p = players[owner];
    const udef = UPGRADE_DEFS[upgId];
    if (!udef) return false;
    const curLv = p.upgrades[upgId] || 0;
    if (curLv >= udef.maxLv) {
      if (owner === 0 && !silent) showBanner(`✨ ${udef.name} is already MAX level!`, false, '#fde047');
      return false;
    }
    if (p.researching[upgId]) {
      if (owner === 0 && !silent) showBanner(`⏳ ${udef.name} is already researching!`, true);
      return false;
    }
    if (udef.req && !hasTech(owner, udef.req)) {
      if (owner === 0 && !silent) showBanner(`🔒 Requires ${bInfo(owner, udef.req).name}!`, true);
      return false;
    }
    // Load-balance across ALL selected complete buildings: pick the one with the LEAST total remaining time across all its queued jobs!
    const valid = (bldgList || [])
      .filter((b) => !b.dead && b.complete)
      .sort((a, b) => getBuildingQueueRemainingSec(a) - getBuildingQueueRemainingSec(b) || a.queue.length - b.queue.length);
    const host = valid[0];
    if (!host) {
      if (owner === 0 && !silent && (bldgList || []).some((b) => !b.dead && !b.complete)) {
        showBanner('⏳ Structure is still morphing — wait until complete!', true);
      }
      return false;
    }
    const cost = udef.costs ? udef.costs[curLv] : [udef.min, udef.gas];
    if (!spendResources(owner, cost[0], cost[1], silent)) return false;

    const priorWaitSec = getBuildingQueueRemainingSec(host);
    const job = { kind: 'upgrade', upgId, left: udef.time, total: udef.time, bldgId: host.id };
    host.queue.push(job);
    p.researching[upgId] = job;
    addFx({ kind: 'ring', x: host.x, y: host.y, r: host.radius * 0.65, maxR: host.radius + 26, life: 0.45, maxLife: 0.45, col: '#38bdf8' });
    if (owner === 0) {
      playZergSfx('build');
      if (priorWaitSec > 0.5) {
        showBanner(`🧬 Queued ${udef.name} +${curLv + 1} on fastest building (starts in ${Math.ceil(priorWaitSec)}s)`, false, '#38bdf8');
      } else {
        showBanner(`🧬 Researching ${udef.name} +${curLv + 1}…`, false, '#38bdf8');
      }
      recordApm();
    }
    return true;
  }

  // Placement Validation
  function validateBuildingPlacement(owner, bldgType, wx, wy) {
    const def = getBldgDef(owner, bldgType);
    if (!def) return { ok: false, reason: 'Unknown structure', x: wx, y: wy, geyser: null };

    if (def.req && !hasTech(owner, def.req)) {
      return { ok: false, reason: `Needs ${bInfo(owner, def.req).name}`, x: wx, y: wy, geyser: null };
    }

    // Extractor snaps cleanly onto nearest unoccupied Vespene Geyser / Timber Grove!
    if (def.onGeyser) {
      let bestG = null;
      let bestD = 150;
      for (const r of resources) {
        if (r.kind !== 'geyser' || r.extractorId) continue;
        const d = dist(wx, wy, r.x, r.y);
        if (d < bestD) {
          bestD = d;
          bestG = r;
        }
      }
      if (!bestG) {
        const nodeLabel = players[owner]?.race?.universe === 'WC3' ? 'Timber Grove' : 'Vespene Geyser';
        return { ok: false, reason: `Must place on open ${nodeLabel}`, x: wx, y: wy, geyser: null };
      }
      return { ok: true, reason: '', x: bestG.x, y: bestG.y, geyser: bestG };
    }

    // Bounds check
    if (wx < def.radius + 18 || wy < def.radius + 18 || wx > WORLD_W - def.radius - 18 || wy > WORLD_H - def.radius - 18) {
      return { ok: false, reason: 'Out of map bounds', x: wx, y: wy, geyser: null };
    }

    // Creep / Blight check (Zerg Creep & Undead Blight; Terran/Protoss/Human/Orc/Night Elf build ANYWHERE!)
    if (def.needsCreep && players[owner]?.race?.needsCreep && !isOnCreep(wx, wy)) {
      const groundLabel = players[owner].race.creepKind === 'blight' ? 'Undead Blight' : 'Zerg Creep';
      return { ok: false, reason: `Must be placed on ${groundLabel}!`, x: wx, y: wy, geyser: null };
    }

    // Protoss Psionic Power Field check (Gateways, Forges, Robo, Stargate, Cannons require Pylon Power!)
    if (needsPylonPower(owner, bldgType) && !isPoweredByPylon(owner, wx, wy)) {
      return { ok: false, reason: 'Must be placed in a Pylon Power Field!', x: wx, y: wy, geyser: null };
    }

    // Terrain rocks check
    for (const rk of TERRAIN_ROCKS) {
      if (dist(wx, wy, rk.x, rk.y) < rk.r + def.radius + 6) {
        return { ok: false, reason: 'Blocked by rock ridge', x: wx, y: wy, geyser: null };
      }
    }

    // Overlap with existing buildings
    for (const b of buildings) {
      if (b.dead) continue;
      if (dist(wx, wy, b.x, b.y) < b.radius + def.radius + 10) {
        return { ok: false, reason: 'Space occupied', x: wx, y: wy, geyser: null };
      }
    }

    // Overlap with resource patches (keep Town Hall clear of blocking minerals directly)
    for (const r of resources) {
      if (r.amount <= 0) continue;
      const clearance = def.isTownHall ? 64 : 14;
      if (dist(wx, wy, r.x, r.y) < r.radius + def.radius + clearance) {
        return { ok: false, reason: 'Too close to Resources', x: wx, y: wy, geyser: null };
      }
    }

    return { ok: true, reason: '', x: wx, y: wy, geyser: null };
  }

  function orderDroneToBuild(owner, drone, bldgType, wx, wy, silent = false) {
    const check = validateBuildingPlacement(owner, bldgType, wx, wy);
    if (!check.ok) {
      if (owner === 0 && !silent) showBanner(`⚠️ ${check.reason}`, true);
      return false;
    }
    const def = getBldgDef(owner, bldgType);
    const p = players[owner];
    if (p.minerals < def.min || p.gas < def.gas) {
      if (owner === 0 && !silent) {
        const isWc3 = p?.race?.universe === 'WC3';
        showBanner(
          p.minerals < def.min
            ? (isWc3 ? '🪙 Not enough Gold!' : '💎 Not enough Minerals!')
            : (isWc3 ? '🪵 Not enough Lumber!' : '☢️ Not enough Vespene Gas!'),
          true
        );
      }
      return false;
    }

    drone.order = 'build';
    drone.tx = check.x;
    drone.ty = check.y;
    drone.buildSpec = { bldgType, x: check.x, y: check.y, geyserId: check.geyser ? check.geyser.id : null };
    if (owner === 0) {
      playZergSfx('order');
      addFx({ kind: 'ripple', x: check.x, y: check.y, r: 18, life: 0.4, maxLife: 0.4, col: '#22d3ee' });
      recordApm();
    }
    return true;
  }

  function detonateBaneling(bane) {
    if (bane.dead) return;
    bane.dead = true;
    const def = getUnitDef(bane.owner, 'baneling');
    const bRace = players[bane.owner]?.race || p1Race;
    const meleeBonus = (players[bane.owner].upgrades.melee || 0) * 2;
    const splashR = def.splash || 80;
    const canHitAir = def.targets === 'both';

    // Damage all nearby enemy units & buildings!
    for (const u of units) {
      const udef = getUnitDef(u.owner, u.type);
      if (u.dead || u.team === bane.team || (!canHitAir && udef.flying)) continue;
      if (dist(bane.x, bane.y, u.x, u.y) <= splashR + u.radius) {
        const dmg = def.dmg + meleeBonus + (udef.light ? (def.bonusLight || 0) : 0);
        applyDamage(u, dmg, bane.owner, true);
      }
    }
    for (const b of buildings) {
      if (b.dead || b.team === bane.team) continue;
      if (dist(bane.x, bane.y, b.x, b.y) <= splashR + b.radius) {
        applyDamage(b, def.dmg + meleeBonus, bane.owner, true);
      }
    }

    const boomCol = bRace.id === 'protoss' ? '#38bdf8' : bRace.id === 'terran' || bRace.id === 'orc' || bRace.id === 'human' ? '#fb923c' : bRace.id === 'nightelf' ? '#34d399' : '#84cc16';
    addFx({ kind: 'acid_boom', x: bane.x, y: bane.y, r: 12, maxR: splashR, life: 0.52, maxLife: 0.52, col: boomCol });
    if (bRace.id === 'zerg' || bRace.id === 'undead') {
      addFx({ kind: 'puddle', x: bane.x, y: bane.y, r: splashR * 0.72, life: 2.8, maxLife: 2.8 });
    }
    playZergSfx('bane_boom');
    if (bane.owner === 0) {
      stats.banelingsDetonated += 1;
      screenPunch();
    }
    selectedIds.delete(bane.id);
    recalcSupply(bane.owner);
  }

  function hasDedicatedInjectQueen(hatchId, owner, excludeUnitId = null) {
    return units.some(
      (o) => !o.dead && o.id !== excludeUnitId && o.owner === owner && o.type === 'queen' && o.injectHatchId === hatchId
    );
  }

  function getAssignedInjectHatch(q) {
    if (!q || q.dead || q.type !== 'queen' || !players[q.owner]?.race?.usesLarva) return null;
    if (q.injectHatchId) {
      const bound = buildings.find(
        (b) => !b.dead && b.id === q.injectHatchId && b.owner === q.owner && b.complete && (b.type === 'hatchery' || b.type === 'lair')
      );
      if (bound) {
        // If player manually marched this Queen far away (>360px) right next to an unassigned expansion (<150px), cleanly adopt that expansion!
        if (dist(q.x, q.y, bound.x, bound.y) > 360) {
          const nearbyEmpty = buildings.find(
            (hb) =>
              !hb.dead &&
              hb.id !== bound.id &&
              hb.owner === q.owner &&
              hb.complete &&
              (hb.type === 'hatchery' || hb.type === 'lair') &&
              !hasDedicatedInjectQueen(hb.id, q.owner, q.id) &&
              dist(q.x, q.y, hb.x, hb.y) < 150
          );
          if (nearbyEmpty) {
            q.injectHatchId = nearbyEmpty.id;
            return nearbyEmpty;
          }
        }
        return bound;
      }
      // Assigned Hatchery was destroyed — clear so Queen can adopt a local base if nearby
      q.injectHatchId = null;
    }
    // Only bind to an UNASSIGNED friendly Hatchery/Lair within local range (300px) so Queens never run to another base!
    let best = null;
    let bestD = 300;
    for (const hb of buildings) {
      if (hb.dead || hb.owner !== q.owner || !hb.complete || (hb.type !== 'hatchery' && hb.type !== 'lair')) continue;
      if (hasDedicatedInjectQueen(hb.id, q.owner, q.id)) continue;
      const dH = dist(q.x, q.y, hb.x, hb.y);
      if (dH < bestD) { bestD = dH; best = hb; }
    }
    if (best) {
      q.injectHatchId = best.id;
      return best;
    }
    return null;
  }

  function getQueenAvailableEnergy(q) {
    if (!q || q.dead || q.type !== 'queen') return 0;
    let reserved = 0;
    if (q.order === 'cast' && q.castSpec) {
      reserved += q.castSpec.ability === 'transfuse' ? 50 : 25;
      if (Array.isArray(q.castQueue)) {
        for (const item of q.castQueue) reserved += item.ability === 'transfuse' ? 50 : 25;
      }
    }
    return Math.max(0, q.energy - reserved);
  }

  function executeQueenAbility(queen, ability, wx, wy, targetEnt = null, silent = false, queueShift = false) {
    if (queen.dead || queen.type !== 'queen') return false;
    if (ability === 'inject') {
      // Find target friendly Hatchery/Lair
      let hatch = targetEnt && targetEnt.isBuilding && targetEnt.owner === queen.owner && (targetEnt.type === 'hatchery' || targetEnt.type === 'lair') && targetEnt.complete
        ? targetEnt
        : null;
      if (!hatch) {
        let bestD = 170;
        for (const b of buildings) {
          if (b.dead || b.owner !== queen.owner || !b.complete || (b.type !== 'hatchery' && b.type !== 'lair')) continue;
          const d = dist(wx, wy, b.x, b.y);
          if (d < bestD) { bestD = d; hatch = b; }
        }
      }
      if (!hatch) {
        if (queen.owner === 0 && !silent) showBanner('👑 Target a friendly Hatchery / Lair to Inject Larva!', true);
        return false;
      }
      // Manual inject command binds this Queen to the chosen Hatchery if it has no other dedicated Queen (or reassigns on explicit player click)
      if (!silent && players[queen.owner]?.race?.usesLarva) {
        if (!hasDedicatedInjectQueen(hatch.id, queen.owner, queen.id)) {
          queen.injectHatchId = hatch.id;
        }
      }
      const queuedCasts = (queen.order === 'cast' && queen.castSpec ? 1 : 0) + (queen.castQueue ? queen.castQueue.length : 0);
      const minEnergyNeeded = queueShift ? 25 * (queuedCasts + 1) : 25;
      if (queen.energy < 25 || (queueShift && queen.energy < minEnergyNeeded)) {
        if (queen.owner === 0 && !silent) showBanner('⚡ Queen needs 25 Energy per Inject Larva!', true);
        return false;
      }
      const spec = { ability: 'inject', targetId: hatch.id, tx: hatch.x, ty: hatch.y, silent: Boolean(silent) };
      const dToHatch = dist(queen.x, queen.y, hatch.x, hatch.y) - (hatch.radius || 0);
      // If Queen is already in inject range and not busy walking elsewhere, stack/cast IMMEDIATELY for crisp SC2 LotV rapid-stacking!
      if (dToHatch <= 96 && (!queueShift || (queen.order !== 'cast' && (!queen.castQueue || !queen.castQueue.length)))) {
        queen.energy -= 25;
        if (hatch.injectTimer <= 0) {
          hatch.injectTimer = hatch.injectTotal;
        } else {
          hatch.injectQueue = (hatch.injectQueue || 0) + 1;
        }
        const totalStacked = (hatch.injectTimer > 0 ? 1 : 0) + (hatch.injectQueue || 0);
        addFx({ kind: 'beam', x0: queen.x, y0: queen.y, x1: hatch.x, y1: hatch.y, life: 0.45, maxLife: 0.45, col: '#e879f9' });
        addFx({ kind: 'ring', x: hatch.x, y: hatch.y, r: 22, maxR: 66, life: 0.5, maxLife: 0.5, col: '#d946ef' });
        if (queen.owner === 0) {
          stats.injectsDone += 1;
          playZergSfx('inject');
          if (!silent) recordApm();
          if (totalStacked > 1) {
            addFx({ kind: 'text', x: hatch.x, y: hatch.y - 54, text: `🟣 INJECT ×${totalStacked}`, col: '#f0abfc', life: 1.1, maxLife: 1.1 });
            if (!silent) showBanner(`🟣 Inject Stacked (×${totalStacked} queued — triggers back-to-back!)`, false, '#e879f9');
          } else if (silent) {
            addFx({ kind: 'text', x: hatch.x, y: hatch.y - 54, text: '🟣 AUTO-INJECT', col: '#f0abfc', life: 1.0, maxLife: 1.0 });
          } else {
            showBanner('🟣 Larva Injected! +3 Larva popping in 22s! (Stack more with X!)', false, '#e879f9');
          }
        }
        return true;
      }
      // Otherwise walk over to Hatchery (and if Shift-clicking or clicking same target while walking, queue extra stacked injects!)
      if (queen.order === 'cast' && queen.castSpec && (queueShift || (queen.castSpec.ability === 'inject' && queen.castSpec.targetId === hatch.id))) {
        if (!queen.castQueue) queen.castQueue = [];
        const totalPending = 1 + queen.castQueue.length;
        if (queen.energy >= 25 * (totalPending + 1)) {
          queen.castQueue.push(spec);
        } else if (queen.owner === 0 && !silent) {
          showBanner('⚡ Not enough Queen Energy to stack another Inject yet!', true);
          return false;
        }
      } else {
        queen.order = 'cast';
        queen.castSpec = spec;
        queen.castQueue = [];
        queen.tx = hatch.x;
        queen.ty = hatch.y;
      }
      if (queen.owner === 0 && !silent) {
        playZergSfx('order');
        recordApm();
      }
      return true;
    }

    if (ability === 'tumor') {
      if (queen.energy < 25) {
        if (queen.owner === 0 && !silent) showBanner('⚡ Queen needs 25 Energy for Creep Tumor!', true);
        return false;
      }
      if (!isOnCreep(wx, wy)) {
        if (queen.owner === 0 && !silent) showBanner('🟣 Creep Tumor must be spawned on Creep!', true);
        return false;
      }
      queen.order = 'cast';
      queen.castSpec = { ability: 'tumor', tx: wx, ty: wy };
      queen.tx = wx;
      queen.ty = wy;
      if (queen.owner === 0) {
        playZergSfx('order');
        recordApm();
      }
      return true;
    }

    if (ability === 'transfuse') {
      if (queen.energy < 50) {
        if (queen.owner === 0 && !silent) showBanner('⚡ Queen needs 50 Energy for Transfuse (+75 HP)!', true);
        return false;
      }
      let allyTarget = targetEnt && targetEnt.team === queen.team ? targetEnt : null;
      if (!allyTarget) {
        let bestD = 95;
        for (const u of units) {
          if (u.dead || u.team !== queen.team || u.hp >= u.maxHp) continue;
          const d = dist(wx, wy, u.x, u.y);
          if (d < bestD) { bestD = d; allyTarget = u; }
        }
        if (!allyTarget) {
          for (const b of buildings) {
            if (b.dead || b.team !== queen.team || b.hp >= b.maxHp) continue;
            const d = dist(wx, wy, b.x, b.y);
            if (d < bestD + b.radius) { bestD = d; allyTarget = b; }
          }
        }
      }
      if (!allyTarget) {
        if (queen.owner === 0 && !silent) showBanner('💚 Click an injured Zerg unit or building to Transfuse!', true);
        return false;
      }
      queen.order = 'cast';
      queen.castSpec = { ability: 'transfuse', targetId: allyTarget.id, tx: allyTarget.x, ty: allyTarget.y };
      queen.tx = allyTarget.x;
      queen.ty = allyTarget.y;
      if (queen.owner === 0) {
        playZergSfx('order');
        recordApm();
      }
      return true;
    }
    return false;
  }

  function applyDamage(target, rawDmg, attackerOwner, ignoreArmor = false, isRanged = false) {
    if (!target || target.dead) return;
    if (target.invulnerableUntilConduits) {
      if (attackerOwner === 0 && Math.random() < 0.35) {
        addFx({ kind: 'text', x: target.x, y: target.y - 30, text: '🛡️ SHATTER ALL 3 CONDUITS FIRST!', col: '#fde047', life: 1.1, maxLife: 1.1 });
      }
      return;
    }
    const atkMult = players[attackerOwner]?.race?.stats?.dmgMult || 1.0;
    const raceArmorBonus = players[target.owner]?.race?.stats?.armorBonus || 0;
    const targetDef = target.isBuilding ? getBldgDef(target.owner, target.type) : getUnitDef(target.owner, target.type);
    const baseArmor = targetDef?.armor || (target.isBuilding ? 1 : 0);
    const upgArmor = target.isBuilding ? 0 : (players[target.owner]?.upgrades?.carapace || 0);

    // Hero Passive Armor & Thorns Auras (ALL 105 Race Heroes + WC3 Devotion Aura!)
    let auraArmor = 0;
    let hasHeroThorns = false;
    if (!target.isBuilding) {
      for (const h of units) {
        if (h.dead || h.team !== target.team || !h.isHero) continue;
        if (dist(h.x, h.y, target.x, target.y) > 250) continue;
        const hDef = getUnitDef(h.owner, h.type);
        if (hDef.auraKind === 'devotion' || hDef.aura?.kind === 'armor') auraArmor = Math.max(auraArmor, 3);
        if (hDef.aura?.kind === 'thorns') hasHeroThorns = true;
      }
      if (target.isHero && (target.heroLevel || 1) > 1) auraArmor += Math.floor(((target.heroLevel || 1) - 1) / 2);
      if (target.avatarTimer > 0) auraArmor += 4;
      if (target.frostArmorTimer > 0) auraArmor += 4;
    }

    // Terran Scanner Sweep (+15% vulnerability vs enemies inside scan zone!)
    let scanMult = 1.0;
    for (const sz of spellZones) {
      if (sz.kind === 'scan' && sz.team !== target.team && dist(sz.x, sz.y, target.x, target.y) <= sz.r) {
        scanMult = 1.15;
        break;
      }
    }

    let dmg = Math.max(1, rawDmg * atkMult * scanMult - (ignoreArmor ? 0 : baseArmor + upgArmor + raceArmorBonus + auraArmor));
    // STRONG DEFENDER'S ADVANTAGE:
    //  1) Home defensive turrets take -28% dmg (0.72x), while Offensive Proxy turrets take up to 2.25x dmg!
    //  2) Other friendly buildings inside Home Defense Zone take -16% dmg!
    //  3) Defending units & heroes on Home Turf take -22% dmg (Workers take -30% dmg vs harass)!
    if (target.isBuilding && isDefensiveTurretType(target.owner, target.type)) {
      const hf = getDefensiveStructureHomeFactor(target);
      dmg = Math.max(1, dmg * hf.takenMult);
    } else if (target.isBuilding && isUnitInHomeDefenseZone(target)) {
      dmg = Math.max(1, dmg * 0.84);
    } else if (!target.isBuilding && isUnitInHomeDefenseZone(target)) {
      dmg = Math.max(1, dmg * (target.type === 'drone' ? 0.70 : 0.78));
    }
    // Human Footman Defend (-50% ranged missile damage!)
    if (!target.isBuilding && target.defendMode && isRanged) {
      dmg = Math.max(1, dmg * 0.5);
    }

    // Night Elf Shadowmeld at Night: stationary Night Elf combat units evade 25% of incoming damage!
    if (!target.isBuilding && players[target.owner]?.race?.id === 'nightelf' && getWc3DayPhase().isNight && Math.hypot(target.vx || 0, target.vy || 0) < 5) {
      dmg = Math.max(1, dmg * 0.75);
    }

    // Hero Thorns Aura + Orc Spiked Barricades reflection!
    if (hasHeroThorns && !isRanged && attackerOwner >= 0 && attackerOwner !== target.owner) {
      const nearFoe = units.find((u) => !u.dead && u.owner === attackerOwner && dist(u.x, u.y, target.x, target.y) <= 64);
      if (nearFoe) nearFoe.hp = Math.max(1, nearFoe.hp - Math.max(3, Math.round(dmg * 0.2)));
    }
    if (target.isBuilding && players[target.owner]?.race?.id === 'orc' && !isRanged && attackerOwner >= 0 && attackerOwner !== target.owner) {
      const spikeDmg = Math.max(2, Math.round(dmg * 0.18));
      const nearMelee = units.find((u) => !u.dead && u.owner === attackerOwner && dist(u.x, u.y, target.x, target.y) <= target.radius + u.radius + 42);
      if (nearMelee) {
        nearMelee.hp = Math.max(1, nearMelee.hp - spikeDmg);
        nearMelee.hitFlash = 0.1;
        if (Math.random() < 0.35) addFx({ kind: 'text', x: nearMelee.x, y: nearMelee.y - 16, text: `🌵 -${spikeDmg}`, col: '#fb7185', life: 0.65, maxLife: 0.65 });
      }
    }

    // Protoss Regenerating Plasma Shields absorb damage BEFORE HP (Immortal Hardened Barrier caps heavy blows!)
    if (target.maxShield > 0 && target.shield > 0) {
      let shieldDmg = dmg;
      if (!target.isBuilding && targetDef?.hardenedBarrier && shieldDmg > 12) {
        shieldDmg = 10 + (shieldDmg - 10) * 0.35;
      }
      if (target.shield >= shieldDmg) {
        target.shield -= shieldDmg;
        dmg = 0;
      } else {
        dmg = Math.max(0, dmg - target.shield);
        target.shield = 0;
      }
      addFx({ kind: 'ring', x: target.x, y: target.y, r: Math.max(8, (target.radius || 12) * 0.7), maxR: (target.radius || 12) + 8, life: 0.2, maxLife: 0.2, col: '#38bdf8' });
    }
    if (dmg > 0) target.hp -= dmg;
    target.hitFlash = 0.14;
    target.lastDamagedAt = animT;
    // Waking sleeping Neutral WC3 Creeps when attacked!
    if (target.isCreep) {
      target.creepAggro = true;
      for (const buddy of units) {
        if (!buddy.dead && buddy.isCreep && dist(target.x, target.y, buddy.x, buddy.y) <= 155) {
          buddy.creepAggro = true;
        }
      }
    }

    // Notify AI / Player if base is under attack!
    if (target.owner === 0 && target.isBuilding && performance.now() - lastWarningTs > 4500) {
      lastWarningTs = performance.now();
      showBanner(`🚨 Our ${bInfo(0, target.type).name} is under attack!`, true, '#f43f5e');
      players[1].ai.lastUnderAttack = animT;
      players[1].ai.defendX = target.x;
      players[1].ai.defendY = target.y;
    } else if (target.owner >= 1 && target.isBuilding) {
      players[target.owner].ai.lastUnderAttack = animT;
      players[target.owner].ai.defendX = target.x;
      players[target.owner].ai.defendY = target.y;
    }

    if (target.hp <= 0) {
      if (target.isUnit && target.type === 'baneling') {
        detonateBaneling(target);
        return;
      }
      target.dead = true;
      selectedIds.delete(target.id);
      for (let k = 1; k <= 9; k++) controlGroups[String(k)].delete(target.id);

      if (target.isBuilding) {
        if (target.geyserId) {
          const g = resources.find((r) => r.id === target.geyserId);
          if (g) g.extractorId = null;
        }
        // Release surviving garrisoned Orc Peons if Burrow falls!
        if (Array.isArray(target.garrisonedPeons) && target.garrisonedPeons.length > 0) {
          unloadOrcBurrows(target.owner, [target]);
        }
        // Clear pending upgrade reservations
        for (const q of target.queue || []) {
          if (q.kind === 'upgrade') delete players[target.owner].researching[q.upgId];
        }
        addFx({ kind: 'acid_boom', x: target.x, y: target.y, r: 16, maxR: target.radius + 32, life: 0.65, maxLife: 0.65, col: '#c084fc' });
        playZergSfx('bane_boom');
        if (attackerOwner >= 0 && PLAYER_META[attackerOwner]) {
          awardHeroXp(PLAYER_META[attackerOwner].team, target.x, target.y, 75);
        }
        if (attackerOwner === 0) stats.buildingsRazed += 1;
        try {
          const bName = bInfo(target.owner, target.type).name;
          if (target.team === 1) {
            zergHype.onDamage({ amount: 16, isFace: true, sourceName: `${bName.toUpperCase()} RAZED` });
          } else if (target.owner === 0) {
            screenPunch();
            zergHype.onPlayerHurt({ amount: 14, sourceName: `${bName} lost` });
          }
        } catch (err) {
          console.warn('[RTS hype building]', err);
        }
        creepDirty = true;
      } else {
        addFx({ kind: 'splat', x: target.x, y: target.y, r: target.radius * 1.4, life: 0.55, maxLife: 0.55, col: getPlayerMeta(target.owner).color });
        // Leave persistent Battlefield Corpse (WC3 Undead Corpse resource for Cannibalize & Necromancer Raise Dead!)
        if (!target.isSkeleton && !target.isMule && target.type !== 'larva' && target.type !== 'egg') {
          if (corpses.length >= 65) corpses.shift();
          corpses.push({ x: target.x, y: target.y, life: 36, maxLife: 36 });
        }
        // Neutral Jungle Creep Slain: Gold/Mineral Bounty + Big Hero XP + Dropped Item/Tome!
        if (target.isCreep && attackerOwner >= 0 && players[attackerOwner]) {
          const bounty = target.creepBounty || 45;
          players[attackerOwner].minerals += bounty;
          if (storyState.active && getPlayerMeta(attackerOwner).team === 0) {
            storyState.harvestedTotal += bounty;
            if (target.type === 'creep_golem') storyState.bossGolemsKilledByBlue += 1;
          }
          addFx({ kind: 'text', x: target.x, y: target.y - 22, text: `+${bounty}g`, col: '#fde047', life: 1.3, maxLife: 1.3 });
          awardHeroXp(getPlayerMeta(attackerOwner).team, target.x, target.y, target.creepXp || 75);
          if (target.creepDropsItem) {
            const killerHero = units.find((h) => !h.dead && h.owner === attackerOwner && h.isHero)
              || units.find((h) => !h.dead && h.team === getPlayerMeta(attackerOwner).team && h.isHero);
            if (killerHero) {
              const dropRoll = Math.random();
              if (Array.isArray(killerHero.items) && killerHero.items.length < 3 && dropRoll < 0.55) {
                const dropId = dropRoll < 0.28 ? 'heal_potion' : 'heal_scroll';
                killerHero.items.push(dropId);
                addFx({ kind: 'text', x: target.x, y: target.y - 38, text: `🎁 DROPPED ${dropId === 'heal_potion' ? 'HEAL POTION' : 'HEAL SCROLL'}!`, col: '#67e8f9', life: 1.6, maxLife: 1.6 });
                if (attackerOwner === 0) showBanner(`🎁 Creep Boss dropped ${dropId === 'heal_potion' ? '🧪 Potion of Healing' : '📜 Scroll of Healing'} into your Hero's inventory!`, false, '#67e8f9');
              } else {
                killerHero.maxHp += 40;
                killerHero.hp = Math.min(killerHero.maxHp, killerHero.hp + 40);
                killerHero.bonusDmg = (killerHero.bonusDmg || 0) + 3;
                addFx({ kind: 'text', x: target.x, y: target.y - 38, text: '📘 TOME OF POWER (+40 HP, +3 DMG)!', col: '#fde047', life: 1.7, maxLife: 1.7 });
                if (attackerOwner === 0) showBanner(`📘 Creep Boss dropped Tome of Power! ${uInfo(0, killerHero.type).name} permanently gained +40 HP & +3 Dmg!`, false, '#fde047');
              }
            } else if (attackerOwner === 0) {
              players[0].minerals += 55;
              showBanner('💰 Creep Camp cleared! (+55 Bonus Gold!)', false, '#fde047');
            }
          }
        } else if (attackerOwner >= 0 && PLAYER_META[attackerOwner]) {
          // Award Warcraft 3 Hero XP to nearby enemy Heroes!
          awardHeroXp(PLAYER_META[attackerOwner].team, target.x, target.y, target.isHero ? 95 : (target.maxHp >= 200 ? 55 : 28));
        }
        // Undead Scourge Necromancy Passive: Raise Skeleton Warriors from fallen corpses near Necromancers / Death Knights!
        if (!target.isSkeleton && target.type !== 'larva' && target.type !== 'egg') {
          for (let oi = 0; oi < players.length; oi++) {
            if (players[oi]?.race?.id !== 'undead') continue;
            const necroNear = units.some((nu) => !nu.dead && nu.owner === oi && (nu.type === 'hydralisk' || nu.type === 'queen') && dist(nu.x, nu.y, target.x, target.y) <= 270);
            if (!necroNear) continue;
            const existingSkels = units.filter((su) => !su.dead && su.owner === oi && su.isSkeleton).length;
            if (existingSkels < 10) {
              const skel = createUnit(oi, 'zergling', target.x + (Math.random() - 0.5) * 18, target.y + (Math.random() - 0.5) * 18, {
                isSkeleton: true,
                summonLife: 24
              });
              skel.hp = Math.round(68 * RTS_GLOBAL_UNIT_HP_MULT);
              skel.maxHp = Math.round(68 * RTS_GLOBAL_UNIT_HP_MULT);
              skel.order = 'attack_move';
              skel.tx = target.x;
              skel.ty = target.y;
              addFx({ kind: 'ring', x: target.x, y: target.y, r: 4, maxR: 26, life: 0.45, maxLife: 0.45, col: '#a855f7' });
              if (oi === 0) addFx({ kind: 'text', x: target.x, y: target.y - 20, text: '💀 RAISE DEAD!', col: '#d8b4fe', life: 1.0, maxLife: 1.0 });
            }
          }
        }
        // Save fallen Hero for FREE AUTOMATIC Shrine Revival (ALL 7 RACES — preserves Level, XP, Items & Bonus Dmg!)
        if (target.isHero && target.owner >= 0 && players[target.owner]) {
          const reviveTotal = Math.round(10 + (target.heroLevel || 1) * 2.2);
          players[target.owner].deadHeroes[target.type] = {
            level: target.heroLevel || 1,
            xp: target.heroXp || 0,
            items: Array.isArray(target.items) ? target.items.slice(0, 3) : [],
            bonusDmg: target.bonusDmg || 0,
            reviveTotal,
            reviveLeft: reviveTotal
          };
          if (target.owner === 0) {
            showBanner(`💀 Your ${uInfo(0, target.type).name} (Lv ${target.heroLevel || 1}) fell! Auto-reviving FREE in ${reviveTotal}s!`, true, '#f43f5e');
          }
        }
        try {
          if (attackerOwner === 0 && target.team === 1) {
            stats.unitsKilled += 1;
            zergHype.setMatchState({ myScore: stats.unitsKilled + stats.buildingsRazed * 5, enemyScore: stats.unitsLost });
            if (stats.unitsKilled === 1 || stats.unitsKilled % 4 === 0) {
              zergHype.onKill({ count: 1, victimName: uInfo(target.owner, target.type).name, allowSingleFlirt: true });
            }
          }
          if (target.owner === 0) {
            stats.unitsLost += 1;
            if (stats.unitsLost % 5 === 0) {
              zergHype.onPlayerHurt({ amount: 8, sourceName: `${players[attackerOwner]?.race?.short || 'Enemy'} force` });
            }
          }
        } catch (err) {
          console.warn('[RTS hype unit]', err);
        }
      }
      if (target.owner >= 0 && players[target.owner]) recalcSupply(target.owner);
      checkWinLoss();
    }
  }

  function checkWinLoss() {
    if (matchOutcome) return;
    let alliedTownHalls = 0;
    let enemyTownHalls = 0;
    for (const b of buildings) {
      if (b.dead || b.isMissionTarget) continue;
      if (b.type === 'hatchery' || b.type === 'lair') {
        if (b.team === 0) alliedTownHalls += 1;
        else enemyTownHalls += 1;
      }
    }
    if (alliedTownHalls === 0) {
      triggerMatchEnd(false, `All allied ${p1Race.short} & ${p2Race.short} main bases were overrun!`);
      return;
    }
    if (enemyTownHalls === 0) {
      if (storyState.active && storyState.mission.objectiveType === 'throne_finale') {
        const boss = getEntityById(storyState.bossUnitId);
        if (boss && !boss.dead) return; // Must slay Empress Grax-Nightshade to finish Mission 15!
      }
      triggerMatchEnd(
        true,
        storyState.active
          ? `${storyState.mission.icon} ${storyState.mission.title} Conquered! Enemy bases obliterated at ${storyState.scale.mmr} MMR!`
          : `All enemy ${e1Race.short} & ${e2Race.short} main bases have been obliterated! ${p1Race.victoryTitle}`
      );
    }
  }

  function issueGroupOrder(ents, mode, wx, wy, targetEnt = null, targetRes = null) {
    if (!ents.length) return;
    recordApm();

    // Flying Terran Buildings & Uprooted Night Elf Living Ancients move smoothly on Right-Click / Move / Attack!
    const mobileBldgs = ents.filter((e) => e.isBuilding && (e.lifted || e.uprooted));
    if (mobileBldgs.length && (mode === 'move' || mode === 'smart' || mode === 'attack')) {
      for (const mb of mobileBldgs) {
        mb.flyTx = clamp(wx, mb.radius + 20, WORLD_W - mb.radius - 20);
        mb.flyTy = clamp(wy, mb.radius + 20, WORLD_H - mb.radius - 20);
        mb.landAfterFly = false;
      }
      addFx({ kind: 'ripple', x: wx, y: wy, r: 22, life: 0.42, maxLife: 0.42, col: mobileBldgs[0].lifted ? '#38bdf8' : '#34d399' });
      playZergSfx('order');
      if (mobileBldgs.length === ents.length) return;
    }

    // Rally point for Hatcheries/Lairs AND all non-Zerg Production Buildings (Barracks, Gateways, Factories, Starports, Crypts, Ancients)!
    const prodBldgs = ents.filter((e) => e.isBuilding && !e.lifted && !e.uprooted && (e.type === 'hatchery' || e.type === 'lair' || isProductionBuildingForRace(e.owner, e.type)));
    if (prodBldgs.length && (mode === 'rally' || (mode === 'smart' && prodBldgs.length === ents.length))) {
      for (const h of prodBldgs) {
        h.rallyX = targetRes ? targetRes.x : wx;
        h.rallyY = targetRes ? targetRes.y : wy;
        h.rallyResourceId = targetRes ? targetRes.id : null;
      }
      addFx({ kind: 'ripple', x: wx, y: wy, r: 22, life: 0.45, maxLife: 0.45, col: '#22d3ee' });
      playZergSfx('order');
      return;
    }

    const movable = ents.filter((e) => e.isUnit && e.type !== 'larva' && e.type !== 'egg');
    if (!movable.length) return;

    // Slight formation offset so units don't stack on 1 exact pixel
    const count = movable.length;
    movable.forEach((u, idx) => {
      const ring = count > 1 ? Math.floor(Math.sqrt(idx)) : 0;
      const spreadAng = idx * 2.39996;
      const offR = count > 1 ? Math.min(48, ring * 16 + 10) : 0;
      const gx = clamp(wx + Math.cos(spreadAng) * offR, 24, WORLD_W - 24);
      const gy = clamp(wy + Math.sin(spreadAng) * offR, 24, WORLD_H - 24);

      if (u.constructBldgId) {
        const oldB = getEntityById(u.constructBldgId);
        if (oldB && oldB.builderId === u.id) oldB.builderId = null;
        u.constructBldgId = null;
      }
      u.buildSpec = null;
      u.castSpec = null;
      u.repairTargetId = null;
      if (u.siegeMode && (mode === 'move' || mode === 'attack' || mode === 'patrol' || mode === 'smart')) {
        // Sieged Tanks stay anchored (unless target is in range!) — players toggle Siege Mode [X] to move!
        if (mode === 'attack' || (mode === 'smart' && targetEnt && targetEnt.team !== u.team)) {
          u.targetId = targetEnt ? targetEnt.id : null;
        }
        return;
      }

      if (mode === 'stop') {
        u.order = 'idle';
        u.targetId = null;
        if (u.type === 'drone') u.autoWorkCooldown = 4.0;
      } else if (mode === 'hold') {
        u.order = 'hold';
        u.targetId = null;
      } else if (mode === 'patrol') {
        u.order = 'patrol';
        u.patrolStartX = u.x;
        u.patrolStartY = u.y;
        assignUnitPath(u, gx, gy);
        u.targetId = null;
      } else if (mode === 'repair' && u.type === 'drone' && targetEnt && targetEnt.team === u.team && targetEnt.hp < targetEnt.maxHp) {
        u.order = 'repair';
        u.repairTargetId = targetEnt.id;
      } else if (mode === 'attack') {
        if (targetEnt && targetEnt.team !== u.team) {
          u.order = 'attack_target';
          u.targetId = targetEnt.id;
          u.path = null;
        } else {
          u.order = 'attack_move';
          assignUnitPath(u, gx, gy);
          u.targetId = null;
        }
      } else if (mode === 'harvest' && (u.type === 'drone' || getUnitDef(u.owner, u.type).canHarvestLumber)) {
        if (targetRes && (u.type === 'drone' || (targetRes.kind === 'geyser' && targetRes.universe === 'WC3'))) {
          u.order = 'harvest';
          u.harvestNodeId = targetRes.id;
          u.manualHarvestUntil = matchTime + 10;
          u.path = null;
        } else if (u.type === 'drone' && targetEnt && targetEnt.isBuilding && targetEnt.type === 'extractor' && targetEnt.owner === u.owner) {
          u.order = 'harvest';
          u.harvestNodeId = targetEnt.geyserId;
          u.manualHarvestUntil = matchTime + 10;
          u.path = null;
        }
      } else if (mode === 'move') {
        u.order = 'move';
        assignUnitPath(u, gx, gy);
        u.targetId = null;
        if (u.type === 'drone') u.autoWorkCooldown = 2.6;
      } else if (mode === 'smart') {
        const uRace = players[u.owner]?.race;
        if (targetEnt && targetEnt.team !== u.team) {
          u.order = 'attack_target';
          u.targetId = targetEnt.id;
          u.path = null;
        } else if (u.type === 'drone' && uRace?.id === 'orc' && targetEnt && targetEnt.isBuilding && targetEnt.owner === u.owner && targetEnt.complete && targetEnt.type === 'supply_depot') {
          // Orc Peon Smart Right-Click Garrison into Orc Burrow!
          if (!garrisonOrcBurrows(u.owner, [targetEnt], [u], true)) {
            u.order = 'move'; assignUnitPath(u, targetEnt.x, targetEnt.y);
          }
        } else if (getUnitDef(u.owner, u.type).canHarvestLumber && targetRes && targetRes.kind === 'geyser' && targetRes.universe === 'WC3') {
          // Authentic WC3 Undead Ghouls double as Lumber harvesters when right-clicking Forest Trees!
          u.order = 'harvest';
          u.harvestNodeId = targetRes.id;
          u.path = null;
        } else if (u.type === 'drone' && targetEnt && targetEnt.isBuilding && targetEnt.owner === u.owner && !targetEnt.complete && uRace?.workerBuildMode === 'construct') {
          // Resume construction / Human Power-Build on incomplete building!
          u.order = 'constructing';
          u.constructBldgId = targetEnt.id;
          u.path = null;
        } else if (u.type === 'drone' && uRace?.canRepair && targetEnt && targetEnt.team === u.team && targetEnt.hp < targetEnt.maxHp && (targetEnt.isBuilding || getUnitDef(targetEnt.owner, targetEnt.type).armored)) {
          // Terran SCV / Human Peasant Smart Right-Click Repair!
          u.order = 'repair';
          u.repairTargetId = targetEnt.id;
          u.path = null;
        } else if (u.type === 'drone' && targetRes && targetRes.kind === 'mineral') {
          u.order = 'harvest';
          u.harvestNodeId = targetRes.id;
          u.manualHarvestUntil = matchTime + 10;
          u.path = null;
        } else if (u.type === 'drone' && targetEnt && targetEnt.isBuilding && targetEnt.type === 'extractor' && targetEnt.owner === u.owner && targetEnt.complete) {
          u.order = 'harvest';
          u.harvestNodeId = targetEnt.geyserId;
          u.manualHarvestUntil = matchTime + 10;
          u.path = null;
        } else if (u.type === 'drone' && targetRes && targetRes.kind === 'geyser' && targetRes.universe === 'WC3') {
          u.order = 'harvest';
          u.harvestNodeId = targetRes.id;
          u.manualHarvestUntil = matchTime + 10;
          u.path = null;
        } else if (u.type === 'drone' && targetRes && targetRes.kind === 'geyser' && targetRes.extractorId) {
          const ext = getEntityById(targetRes.extractorId);
          if (ext && ext.owner === u.owner && ext.complete) {
            u.order = 'harvest';
            u.harvestNodeId = targetRes.id;
            u.manualHarvestUntil = matchTime + 10;
            u.path = null;
          } else {
            u.order = 'move'; assignUnitPath(u, gx, gy); u.autoWorkCooldown = 2.6;
          }
        } else {
          u.order = 'move';
          assignUnitPath(u, gx, gy);
          u.targetId = null;
          if (u.type === 'drone') u.autoWorkCooldown = 2.6;
        }
      }
    });

    if (mode === 'attack' || (mode === 'smart' && targetEnt && targetEnt.team !== 0)) {
      addFx({ kind: 'ripple', x: targetEnt ? targetEnt.x : wx, y: targetEnt ? targetEnt.y : wy, r: 22, life: 0.42, maxLife: 0.42, col: '#f43f5e' });
      playZergSfx('attack_order');
    } else if (mode !== 'stop' && mode !== 'hold') {
      addFx({ kind: 'ripple', x: wx, y: wy, r: 20, life: 0.38, maxLife: 0.38, col: '#4ade80' });
      playZergSfx('order');
    }
  }

  // =========================================================================
  // 9. SIMULATION ENGINE: BUILDINGS, LARVA, HARVEST, COMBAT, PROJECTILES & AI
  // =========================================================================
  function findNearestTownHall(owner, x, y) {
    let best = null;
    let bestD = Infinity;
    for (const b of buildings) {
      if (b.dead || b.owner !== owner || !b.complete) continue;
      if (b.type !== 'hatchery' && b.type !== 'lair') continue;
      const d = dist(x, y, b.x, b.y);
      if (d < bestD) { bestD = d; best = b; }
    }
    return best;
  }

  function findNearestEnemy(ownerTeam, x, y, maxR, targetsMode = 'both') {
    let best = null;
    let bestScore = Infinity;
    for (const u of units) {
      if (u.dead || u.team === ownerTeam) continue;
      if (u.type === 'larva') continue;
      // Authentic Night Elf Shadowmeld & Blademaster Wind Walk stealth invisibility!
      if (isUnitStealthed(u)) continue;
      // Sleeping Neutral WC3 Creeps aren't randomly auto-pulled from long range unless close!
      const d = dist(x, y, u.x, u.y) - u.radius;
      if (u.isCreep && ownerTeam !== 2 && !u.creepAggro && d > 135) continue;
      const udef = getUnitDef(u.owner, u.type);
      const isAirUnit = Boolean(udef.flying) && (u.ensnareTimer || 0) <= 0;
      if (targetsMode === 'ground' && isAirUnit) continue;
      if (targetsMode === 'air' && !isAirUnit) continue;
      if (d <= maxR) {
        // Prioritize combat threats over non-combat units/eggs
        const prioPenalty = udef.combat ? (u.isCreep ? 30 : 0) : u.type === 'drone' ? 45 : 140;
        if (d + prioPenalty < bestScore) {
          bestScore = d + prioPenalty;
          best = u;
        }
      }
    }
    if (best || targetsMode === 'air') return best;
    for (const b of buildings) {
      if (b.dead || b.team === ownerTeam) continue;
      if (b.lifted && targetsMode === 'ground') continue;
      const d = dist(x, y, b.x, b.y) - b.radius;
      if (d <= maxR) {
        const prioPenalty = b.type === 'spine_crawler' ? 0 : 120;
        if (d + prioPenalty < bestScore) {
          bestScore = d + prioPenalty;
          best = b;
        }
      }
    }
    return best;
  }

  function spawnLarvaAtHatchery(hatch, count = 1) {
    if (!players[hatch.owner]?.race?.usesLarva) return 0;
    const existing = units.filter((u) => !u.dead && u.type === 'larva' && u.hatcheryId === hatch.id);
    const maxCap = count > 1 ? 12 : 3;
    let added = 0;
    for (let i = 0; i < count; i++) {
      if (existing.length + added >= maxCap) break;
      const ang = Math.PI * 0.2 + Math.random() * Math.PI * 0.6;
      createUnit(hatch.owner, 'larva', hatch.x + Math.cos(ang) * 56, hatch.y + Math.sin(ang) * 52, {
        hatcheryId: hatch.id,
        orbitSlot: ang
      });
      added += 1;
    }
    return added;
  }

  function updateBuildings(dt) {
    for (const b of buildings) {
      if (b.dead) continue;
      if (b.hitFlash > 0) b.hitFlash -= dt;
      if (b.attackAnim > 0) b.attackAnim -= dt;
      if (b.chronoTimer > 0) b.chronoTimer = Math.max(0, b.chronoTimer - dt);
      if (b.warpCd > 0) b.warpCd = Math.max(0, b.warpCd - dt * (b.chronoTimer > 0 ? 2.0 : 1.0));
      b.shieldBeamTargetId = null;

      const bRace = players[b.owner]?.race || p1Race;
      const def = getBldgDef(b.owner, b.type);

      // Construction progress (Terran/Human/Orc builders accelerate construction; Human Peasants Power-Build!)
      if (!b.complete) {
        let buildSpeedMult = 1.0;
        if (bRace.workerBuildMode === 'construct') {
          let activeBuilders = 0;
          for (const w of units) {
            if (!w.dead && w.owner === b.owner && w.order === 'constructing' && w.constructBldgId === b.id && dist(w.x, w.y, b.x, b.y) <= b.radius + 36) {
              activeBuilders += 1;
            }
          }
          if (activeBuilders === 0) buildSpeedMult = 0.22;
          else if (bRace.powerBuild && activeBuilders > 1) buildSpeedMult = 1 + (activeBuilders - 1) * 0.62;
        }
        const prev = b.buildProgress;
        b.buildProgress = Math.min(b.buildTime, b.buildProgress + dt * buildSpeedMult);
        const gainFrac = (b.buildProgress - prev) / Math.max(1, b.buildTime);
        b.hp = Math.min(b.maxHp, b.hp + b.maxHp * gainFrac * 0.86);
        if (b.maxShield > 0) b.shield = Math.min(b.maxShield, b.shield + b.maxShield * gainFrac * 0.85);
        if (b.buildProgress >= b.buildTime) {
          b.complete = true;
          b.hp = Math.min(b.maxHp, b.hp + 20);
          if (b.maxShield > 0) b.shield = b.maxShield;
          if (def.creepRadius && bRace.spreadsCreep) {
            seedInitialCreep(b.x, b.y, def.creepRadius * 0.65, bRace.creepKind === 'blight' ? 2 : 1);
          }
          recalcSupply(b.owner);
          // Release any workers constructing this structure straight into useful work (or onto the new Gas Extractor)!
          for (const w of units) {
            if (!w.dead && w.owner === b.owner && w.order === 'constructing' && w.constructBldgId === b.id) {
              w.constructBldgId = null;
              if (b.type === 'extractor' && b.geyserId) {
                w.order = 'harvest';
                w.harvestNodeId = b.geyserId;
              } else {
                assignWorkerToBestJob(w, { preferBase: findNearestTownHall(w.owner, b.x, b.y) });
              }
            }
          }
          if (b.owner === 0) {
            playZergSfx('hatch_pop');
            if (b.type === 'hatchery') controlGroups['4'].add(b.id);
            else if (!bRace.usesLarva && isProductionBuildingForRace(0, b.type)) controlGroups['5'].add(b.id);
            const grpNote = !bRace.usesLarva && isProductionBuildingForRace(0, b.type) && !def.isTownHall ? ' (Added to Group [5]!)' : '';
            showBanner(`✅ ${bInfo(0, b.type).name} complete!${grpNote}`, false, '#4ade80');
          }
          // Auto-distribute workers onto brand-new Expansions & Gas Extractors / Lumber Mills immediately!
          if (def.isTownHall) {
            rebalanceWorkersAcrossBases(b.owner, { focusBase: b, maxTransfers: 5, silent: false });
          } else if (b.type === 'extractor') {
            rebalanceWorkersAcrossBases(b.owner, { focusExtractor: b, maxTransfers: 3, silent: false });
          }
        }
        continue;
      }

      // Passive Race Building Regeneration (+ Home Defender's Advantage Fortification Repair!), Terran Red-HP Burn & Protoss Plasma Shield Recharge!
      if (bRace.id === 'terran' && b.hp > 0 && b.hp < b.maxHp * 0.35) {
        // Authentic SC2 Terran: badly damaged buildings catch fire until an SCV repairs them!
        b.hp = Math.max(1, b.hp - 1.6 * dt);
      } else if (b.hp < b.maxHp) {
        const homeRepair = isUnitInHomeDefenseZone(b) ? 2.2 : 0;
        const reg = (bRace.spreadsCreep ? (bRace.id === 'undead' && getWc3DayPhase().isNight ? 1.8 : 1.1) : 0.25) + homeRepair;
        b.hp = Math.min(b.maxHp, b.hp + reg * dt);
      }
      if (b.maxShield > 0 && b.shield < b.maxShield && animT - (b.lastDamagedAt || -99) > 3.5) {
        b.shield = Math.min(b.maxShield, b.shield + (isUnitInHomeDefenseZone(b) ? 13.0 : 8.5) * dt);
      }

      // Town Hall & Shield Battery Energy regeneration (Orbital Command MULE/Scan, Nexus Chrono, Shield Battery, WC3 Macro Abilities!)
      if (b.maxEnergy > 0 && b.energy < b.maxEnergy) {
        const eReg = def.isShieldBattery ? 3.2 : b.type === 'lair' ? 1.85 : 1.35;
        b.energy = Math.min(b.maxEnergy, b.energy + eReg * dt);
      }

      // Authentic SC2 Protoss Shield Battery: actively restores friendly Plasma Shields (+34/s) during fights!
      if (def.isShieldBattery && b.energy >= 2 && isPoweredByPylon(b.owner, b.x, b.y)) {
        const healR = def.shieldHealRadius || 245;
        let bestTgt = null;
        let lowestFrac = 0.99;
        for (const u of units) {
          if (u.dead || u.team !== b.team || u.maxShield <= 0 || u.shield >= u.maxShield) continue;
          if (dist(b.x, b.y, u.x, u.y) <= healR) {
            const f = u.shield / Math.max(1, u.maxShield);
            if (f < lowestFrac) { lowestFrac = f; bestTgt = u; }
          }
        }
        if (!bestTgt) {
          for (const ob of buildings) {
            if (ob.dead || ob.id === b.id || ob.team !== b.team || ob.maxShield <= 0 || ob.shield >= ob.maxShield) continue;
            if (dist(b.x, b.y, ob.x, ob.y) <= healR + ob.radius) {
              const f = ob.shield / Math.max(1, ob.maxShield);
              if (f < lowestFrac) { lowestFrac = f; bestTgt = ob; }
            }
          }
        }
        if (bestTgt) {
          const batHf = getDefensiveStructureHomeFactor(b);
          b.shieldBeamTargetId = bestTgt.id;
          bestTgt.shield = Math.min(bestTgt.maxShield, bestTgt.shield + 54 * batHf.healMult * dt);
          b.energy = Math.max(0, b.energy - 7.5 * dt);
        }
      }

      // Authentic SC2 Terran Flying Building Lift-Off Movement & Landing (with seamless Add-On Re-Linking!)
      if (b.lifted) {
        const dx = b.flyTx - b.x;
        const dy = b.flyTy - b.y;
        const d = Math.hypot(dx, dy);
        if (d > 6) {
          const step = Math.min(d, 72 * dt);
          b.x = clamp(b.x + (dx / d) * step, b.radius + 16, WORLD_W - b.radius - 16);
          b.y = clamp(b.y + (dy / d) * step, b.radius + 16, WORLD_H - b.radius - 16);
        } else if (b.landAfterFly) {
          b.lifted = false;
          b.landAfterFly = false;
          // Auto-link any detached Terran Reactor / Tech Lab sitting right beside landing pad!
          if (isTerranAddonBldg(b.owner, b.type) && !b.addon) {
            const padIdx = detachedAddons.findIndex((ad) => ad.owner === b.owner && dist(b.x, b.y, ad.hostX, ad.hostY) <= 78);
            if (padIdx !== -1) {
              const pad = detachedAddons.splice(padIdx, 1)[0];
              b.addon = pad.kind;
              addFx({ kind: 'text', x: b.x, y: b.y - 38, text: `⚙️ LINKED ${pad.kind === 'reactor' ? 'REACTOR' : 'TECH LAB'}!`, col: '#67e8f9', life: 1.4, maxLife: 1.4 });
            }
          }
          if (def.isTownHall) convertExpansionSiteUniverse(b.x, b.y, bRace.universe || 'SC2', b.owner, { silent: false });
          addFx({ kind: 'ring', x: b.x, y: b.y, r: 16, maxR: b.radius + 26, life: 0.45, maxLife: 0.45, col: '#38bdf8' });
          if (b.owner === 0) playZergSfx('build');
        }
        continue;
      }

      // Authentic WC3 Night Elf Living Uprooted Ancient: Walks, Swings Heavy Branches in Melee Combat (Creeping/Fighting!) & Roots!
      if (b.uprooted) {
        const dx = b.flyTx - b.x;
        const dy = b.flyTy - b.y;
        const d = Math.hypot(dx, dy);
        if (d > 8) {
          const step = Math.min(d, 62 * dt);
          b.x = clamp(b.x + (dx / d) * step, b.radius + 16, WORLD_W - b.radius - 16);
          b.y = clamp(b.y + (dy / d) * step, b.radius + 16, WORLD_H - b.radius - 16);
        } else if (b.landAfterFly) {
          b.uprooted = false;
          b.landAfterFly = false;
          if (def.isTownHall) convertExpansionSiteUniverse(b.x, b.y, 'WC3', b.owner, { silent: false });
          addFx({ kind: 'ring', x: b.x, y: b.y, r: 14, maxR: b.radius + 28, life: 0.5, maxLife: 0.5, col: '#34d399' });
          addFx({ kind: 'text', x: b.x, y: b.y - 36, text: '🌳 ROOTED!', col: '#6ee7b7', life: 1.2, maxLife: 1.2 });
          if (b.owner === 0) playZergSfx('build');
          continue;
        }
        // Uprooted Ancients fight nearby foes & neutral creeps with heavy tree-branch slams!
        b.atkCd = Math.max(0, b.atkCd - dt);
        if (b.atkCd <= 0) {
          const foe = findNearestEnemy(b.team, b.x, b.y, b.radius + 46, 'ground');
          if (foe) {
            b.atkCd = 1.12;
            b.attackAnim = 0.28;
            applyDamage(foe, 38, b.owner, false, false);
            addFx({ kind: 'cleave', x: b.x, y: b.y, ang: Math.atan2(foe.y - b.y, foe.x - b.x), r: 44, life: 0.25, maxLife: 0.25, col: '#34d399' });
            playZergSfx('cleave');
          }
        }
        continue;
      }

      // Authentic WC3 Night Elf Depletable/Refillable Moon Well Reservoir (Refills rapidly at Night, depletes on HP+Mana heal!)
      if (b.type === 'supply_depot' && bRace.supplyHeals) {
        const isNight = getWc3DayPhase().isNight;
        if (b.moonWaterMax > 0) {
          b.moonWater = Math.min(b.moonWaterMax, (b.moonWater || 0) + (isNight ? 16.5 : 2.2) * dt);
        }
        b.healCd = Math.max(0, (b.healCd || 0) - dt * (isNight ? 1.55 : 1.0));
        if (b.healCd <= 0 && (b.moonWater || 0) >= 22) {
          let bestU = null;
          let lowestFrac = 0.99;
          for (const u of units) {
            if (u.dead || u.team !== b.team) continue;
            const needHp = u.hp < u.maxHp;
            const needMana = u.isHero && (u.maxEnergy || 0) > 0 && (u.energy || 0) < u.maxEnergy * 0.9;
            if (!needHp && !needMana) continue;
            if (dist(b.x, b.y, u.x, u.y) <= (def.healRadius || 235)) {
              const f = u.hp / Math.max(1, u.maxHp);
              if (f < lowestFrac || (!bestU && needMana)) { lowestFrac = f; bestU = u; }
            }
          }
          if (bestU) {
            b.healCd = 1.25;
            b.moonWater = Math.max(0, (b.moonWater || 0) - 22);
            bestU.hp = Math.min(bestU.maxHp, bestU.hp + (isNight ? 32 : 24));
            if (bestU.isHero && bestU.maxEnergy > 0) {
              bestU.energy = Math.min(bestU.maxEnergy, (bestU.energy || 0) + (isNight ? 24 : 14));
            }
            addFx({ kind: 'beam', x0: b.x, y0: b.y - 6, x1: bestU.x, y1: bestU.y, life: 0.36, maxLife: 0.36, col: isNight ? '#67e8f9' : '#34d399' });
            addFx({ kind: 'ring', x: bestU.x, y: bestU.y, r: 5, maxR: 20, life: 0.3, maxLife: 0.3, col: '#6ee7b7' });
          }
        }
      }

      // Authentic Zerg ONLY: Hatchery / Lair Larva generation + Stackable Queen Inject timer!
      if (bRace.usesLarva && (b.type === 'hatchery' || b.type === 'lair')) {
        const curLarva = units.filter((u) => !u.dead && u.type === 'larva' && u.hatcheryId === b.id).length;
        if (curLarva < 3) {
          b.larvaTimer -= dt;
          if (b.larvaTimer <= 0) {
            b.larvaTimer = 11.0;
            spawnLarvaAtHatchery(b, 1);
          }
        } else {
          b.larvaTimer = 11.0;
        }

        if (b.injectTimer > 0) {
          b.injectTimer -= dt;
          if (b.injectTimer <= 0) {
            const popped = spawnLarvaAtHatchery(b, 3);
            if (popped > 0) {
              addFx({ kind: 'ring', x: b.x, y: b.y, r: 30, maxR: 82, life: 0.55, maxLife: 0.55, col: '#d946ef' });
              if (b.owner === 0) {
                playZergSfx('hatch_pop');
                addFx({ kind: 'text', x: b.x, y: b.y - 46, text: '+3 LARVA!', col: '#f0abfc', life: 1.3, maxLife: 1.3 });
              }
            }
            // Start next stacked Queen Inject back-to-back automatically!
            if ((b.injectQueue || 0) > 0) {
              b.injectQueue -= 1;
              b.injectTimer = b.injectTotal;
              addFx({ kind: 'ring', x: b.x, y: b.y, r: 18, maxR: 54, life: 0.4, maxLife: 0.4, col: '#c084fc' });
            } else {
              b.injectTimer = 0;
            }
          }
        } else if ((b.injectQueue || 0) > 0) {
          b.injectQueue -= 1;
          b.injectTimer = b.injectTotal;
        }
      }

      // Production / Upgrade Queue (Chrono Boost = 2.0x speed; Unpowered Protoss structures slow to 25%!)
      if (b.queue.length > 0) {
        const job = b.queue[0];
        const powerFactor = !needsPylonPower(b.owner, b.type) || isPoweredByPylon(b.owner, b.x, b.y) ? 1.0 : 0.25;
        const trainMult = (bRace.stats?.trainSpeedMult || 1.0) * (b.chronoTimer > 0 ? 2.0 : 1.0) * powerFactor;
        job.left -= dt * trainMult;
        if (job.left <= 0) {
          b.queue.shift();
          if (job.kind === 'unit') {
            const udef = getUnitDef(b.owner, job.unitType);
            const cnt = (udef.count || 1) * (job.bonusCount || 1);
            const ang = Math.atan2(b.rallyY - b.y, b.rallyX - b.x);
            for (let k = 0; k < cnt; k++) {
              const spread = cnt > 1 ? ((k / Math.max(1, cnt - 1)) - 0.5) * 0.55 : 0;
              const bindToBirthHatch =
                job.unitType === 'queen' &&
                bRace.usesLarva &&
                (b.type === 'hatchery' || b.type === 'lair') &&
                !hasDedicatedInjectQueen(b.id, b.owner);
              const spawnExtra = {
                ...(job.reviveMeta ? { heroLevel: job.reviveMeta.level, heroXp: job.reviveMeta.xp, items: job.reviveMeta.items, bonusDmg: job.reviveMeta.bonusDmg } : {}),
                ...(bindToBirthHatch ? { injectHatchId: b.id } : {})
              };
              const u = createUnit(
                b.owner,
                job.unitType,
                b.x + Math.cos(ang + spread) * (b.radius + 18),
                b.y + Math.sin(ang + spread) * (b.radius + 18),
                spawnExtra
              );
              if (u.isHero) {
                addFx({ kind: 'beam', x0: u.x, y0: u.y - 170, x1: u.x, y1: u.y, life: 0.72, maxLife: 0.72, col: udef.color || '#fde047' });
                addFx({ kind: 'text', x: u.x, y: u.y - 30, text: job.reviveMeta ? `✨ REVIVED Lv ${u.heroLevel}!` : `👑 ${uInfo(b.owner, u.type).name.toUpperCase()}!`, col: udef.color || '#fde047', life: 1.7, maxLife: 1.7 });
              }
              if (u.type === 'drone') {
                if (b.rallyResourceId && getResourceById(b.rallyResourceId)) {
                  u.order = 'harvest';
                  u.harvestNodeId = b.rallyResourceId;
                } else {
                  assignWorkerToBestJob(u, { preferBase: b });
                }
              } else if (u.type !== 'queen' || !bRace.usesLarva) {
                u.order = 'attack_move';
                u.tx = b.rallyX + (Math.random() - 0.5) * 34;
                u.ty = b.rallyY + (Math.random() - 0.5) * 34;
              }
            }
            addFx({ kind: 'ring', x: b.x, y: b.y, r: b.radius * 0.6, maxR: b.radius + 20, life: 0.38, maxLife: 0.38, col: bRace.accent || '#38bdf8' });
            if (b.owner === 0) {
              playZergSfx('hatch_pop');
              const ui = uInfo(0, job.unitType);
              showBanner(`${ui.icon} ${ui.name}${cnt > 1 ? ' ×2' : ''} ready!`, false, bRace.accent || '#c084fc');
            }
          } else if (job.kind === 'lair') {
            b.type = 'lair';
            const rHp = bRace.stats?.hpMult || 1.0;
            b.maxHp = Math.round(BLDG_DEFS.lair.hp * rHp * RTS_GLOBAL_BLDG_HP_MULT);
            b.hp = Math.min(b.maxHp, b.hp + Math.round(500 * rHp * RTS_GLOBAL_BLDG_HP_MULT));
            if (bRace.stats?.shieldRatio > 0) {
              b.maxShield = Math.round(BLDG_DEFS.lair.hp * bRace.stats.shieldRatio * RTS_GLOBAL_BLDG_HP_MULT);
              b.shield = b.maxShield;
            }
            b.radius = BLDG_DEFS.lair.radius;
            creepDirty = true;
            addFx({ kind: 'ring', x: b.x, y: b.y, r: 32, maxR: 96, life: 0.65, maxLife: 0.65, col: bRace.accent || '#e879f9' });
            if (b.owner === 0) {
              playZergSfx('upgrade');
              const t2Name = bInfo(0, 'lair').name;
              showBanner(`👑 ${t2Name.toUpperCase()} TIER 2 COMPLETE! Heavy units & Air tech unlocked!`, false, bRace.accent || '#e879f9');
            }
          } else if (job.kind === 'upgrade') {
            const p = players[b.owner];
            p.upgrades[job.upgId] = (p.upgrades[job.upgId] || 0) + 1;
            delete p.researching[job.upgId];
            if (b.owner === 0) {
              playZergSfx('upgrade');
              const ud = UPGRADE_DEFS[job.upgId];
              const upgName = job.upgId === 'ling_speed' && bRace.speedUpgrade ? bRace.speedUpgrade.name : ud.name;
              showBanner(`🧬 UPGRADE COMPLETE: ${upgName} +${p.upgrades[job.upgId]}!`, false, '#fde047');
            }
          }
          recalcSupply(b.owner);
        }
      }

      // SMART AUTO-CREEP SPREAD: Ready Zerg Creep Tumors automatically spread toward map center, expansions & open creep frontier!
      if (b.type === 'creep_tumor' && !b.childSpawned) {
        if (b.tumorCd > 0) {
          b.tumorCd = Math.max(0, b.tumorCd - dt);
        } else if (b.complete) {
          const myTumors = buildings.filter((tb) => !tb.dead && tb.owner === b.owner && tb.type === 'creep_tumor');
          if (myTumors.length < 26) {
            const enemySideX = b.team === 0 ? WORLD_W * 0.78 : WORLD_W * 0.22;
            const enemySideY = b.team === 0 ? WORLD_H * 0.5 : WORLD_H * 0.5;
            let bestSpot = null;
            let bestScore = -1e9;
            const radii = [165, 205, 245];
            for (let ri = 0; ri < radii.length; ri++) {
              const rad = radii[ri];
              for (let aIdx = 0; aIdx < 10; aIdx++) {
                const ang = (aIdx / 10) * Math.PI * 2 + (b.id % 7) * 0.21;
                const cx = clamp(b.x + Math.cos(ang) * rad, 110, WORLD_W - 110);
                const cy = clamp(b.y + Math.sin(ang) * rad, 110, WORLD_H - 110);
                if (!isOnCreep(cx, cy)) continue;
                const tooCloseTumor = myTumors.some((tb) => dist(cx, cy, tb.x, tb.y) < 128);
                if (tooCloseTumor) continue;
                const hitsBldgOrRes = buildings.some((ob) => !ob.dead && ob.type !== 'creep_tumor' && dist(cx, cy, ob.x, ob.y) < (ob.radius || 32) + 22)
                  || resources.some((rs) => rs.amount > 0 && dist(cx, cy, rs.x, rs.y) < (rs.radius || 18) + 26);
                if (hitsBldgOrRes) continue;

                // Score: huge reward for pushing out past current creep frontier toward center & enemy lanes!
                const aheadX = clamp(cx + Math.cos(ang) * 115, 80, WORLD_W - 80);
                const aheadY = clamp(cy + Math.sin(ang) * 115, 80, WORLD_H - 80);
                const frontierCreep = getCreepAt(aheadX, aheadY);
                const frontierBonus = frontierCreep < 0.35 ? 145 : (1 - frontierCreep) * 70;
                const progressToCenter = (dist(b.x, b.y, WORLD_W * 0.5, WORLD_H * 0.5) - dist(cx, cy, WORLD_W * 0.5, WORLD_H * 0.5)) * 0.55;
                const progressToEnemy = (dist(b.x, b.y, enemySideX, enemySideY) - dist(cx, cy, enemySideX, enemySideY)) * 0.42;
                const score = frontierBonus + progressToCenter + progressToEnemy + (rad * 0.18);
                if (score > bestScore) {
                  bestScore = score;
                  bestSpot = { x: cx, y: cy };
                }
              }
            }
            if (bestSpot) {
              b.childSpawned = true;
              createBuilding(b.owner, 'creep_tumor', bestSpot.x, bestSpot.y, false);
              addFx({ kind: 'ring', x: bestSpot.x, y: bestSpot.y, r: 6, maxR: 32, life: 0.45, maxLife: 0.45, col: '#c084fc' });
              creepDirty = true;
            } else {
              b.tumorCd = 6; // Retry cleanly later as creep grows
            }
          } else {
            b.tumorCd = 8;
          }
        }
      }

      // Defensive Structure Attacks (Crawlers, Bunkers, Photon Cannons, Guard/Arcane/Watch/Spirit Towers, Peon-Garrisoned Orc Burrows & Frost Ziggurats!)
      if (def.dmg) {
        const powered = !needsPylonPower(b.owner, b.type) || isPoweredByPylon(b.owner, b.x, b.y);
        b.atkCd = Math.max(0, b.atkCd - dt);
        if (powered && b.atkCd <= 0) {
          const foe = findNearestEnemy(b.team, b.x, b.y, def.range, def.targets);
          if (foe) {
            const isOrcBurrow = bRace.id === 'orc' && b.type === 'supply_depot';
            const peonCnt = isOrcBurrow ? (b.garrisonedPeons?.length || 0) : 0;
            const upgBonus = (players[b.owner]?.upgrades?.missile || 0) * 4;
            const turretHf = isDefensiveTurretType(b.owner, b.type) ? getDefensiveStructureHomeFactor(b) : { dmgMult: 1, cdMult: 1 };
            const baseCd = isOrcBurrow ? (peonCnt === 0 ? 1.45 : Math.max(0.32, 0.88 - peonCnt * 0.14)) : def.cd;
            const baseDmg = (isOrcBurrow ? (peonCnt === 0 ? 16 : 22 + peonCnt * 7) : def.dmg) + upgBonus;
            const effCd = baseCd * turretHf.cdMult;
            const effDmg = Math.max(4, Math.round(baseDmg * turretHf.dmgMult));
            b.atkCd = effCd;
            b.attackAnim = 0.24;
            b.attackTargetX = foe.x;
            b.attackTargetY = foe.y;
            if (b.type === 'spine_crawler' && bRace.id === 'zerg') {
              applyDamage(foe, effDmg, b.owner, false, false);
              addFx({ kind: 'tentacle', x0: b.x, y0: b.y, x1: foe.x, y1: foe.y, life: 0.22, maxLife: 0.22, col: '#e879f9' });
              playZergSfx('slash');
            } else {
              const pCol = def.manaBurn ? '#38bdf8' : def.projKind === 'frost_bolt' ? '#67e8f9' : def.projKind === 'spear' ? '#f87171' : (bRace.accent || '#c084fc');
              projectiles.push({
                kind: def.projKind || 'spore', owner: b.owner, team: b.team,
                x: b.x, y: b.y, targetId: foe.id, tx: foe.x, ty: foe.y,
                speed: 460, dmg: effDmg, slowPct: def.slowPct || 0, manaBurn: def.manaBurn || 0, col: pCol
              });
              playZergSfx('spit');
            }
          }
        }
      }
    }
    updateAutoHeroRevives(dt);
  }

  function updateAutoHeroRevives(dt) {
    for (let pi = 0; pi < players.length; pi++) {
      const p = players[pi];
      if (!p || !p.deadHeroes) continue;
      const entries = Object.entries(p.deadHeroes);
      if (!entries.length) continue;

      // Prefer a completed Shrine/Altar (1.0x speed), or fallback to Main Building / any completed structure (0.72x speed)
      const spawnHost = buildings.find((b) => !b.dead && b.owner === pi && b.complete && b.type === 'altar')
        || buildings.find((b) => !b.dead && b.owner === pi && b.complete && (b.type === 'hatchery' || b.type === 'lair'))
        || buildings.find((b) => !b.dead && b.owner === pi && b.complete);
      if (!spawnHost) continue;

      const hasAltar = spawnHost.type === 'altar';
      const speedMult = (hasAltar ? 1.0 : 0.72) * (spawnHost.chronoTimer > 0 ? 1.75 : 1.0);

      for (const [heroType, dh] of entries) {
        if (!dh) { delete p.deadHeroes[heroType]; continue; }
        const alreadyAlive = units.some((u) => !u.dead && u.owner === pi && u.type === heroType);
        if (alreadyAlive) {
          delete p.deadHeroes[heroType];
          continue;
        }
        const alreadyQueued = buildings.some((b) => !b.dead && b.owner === pi && b.queue.some((q) => q.kind === 'unit' && q.unitType === heroType));
        if (alreadyQueued) continue;

        if (!Number.isFinite(dh.reviveTotal) || dh.reviveTotal <= 0) {
          dh.reviveTotal = Math.round(10 + (dh.level || 1) * 2.2);
        }
        if (!Number.isFinite(dh.reviveLeft)) {
          dh.reviveLeft = dh.reviveTotal;
        }
        dh.reviveLeft = Math.max(0, dh.reviveLeft - dt * speedMult);

        if (dh.reviveLeft <= 0) {
          delete p.deadHeroes[heroType];
          const rx = spawnHost.rallyX != null ? spawnHost.rallyX : spawnHost.x + (p.team === 0 ? 75 : -75);
          const ry = spawnHost.rallyY != null ? spawnHost.rallyY : spawnHost.y + (p.team === 0 ? -55 : 55);
          const ang = Math.atan2(ry - spawnHost.y, rx - spawnHost.x);
          const spawnX = clamp(spawnHost.x + Math.cos(ang) * (spawnHost.radius + 22), 40, WORLD_W - 40);
          const spawnY = clamp(spawnHost.y + Math.sin(ang) * (spawnHost.radius + 22), 40, WORLD_H - 40);
          const udef = getUnitDef(pi, heroType);
          const revived = createUnit(pi, heroType, spawnX, spawnY, {
            heroLevel: dh.level || 1,
            heroXp: dh.xp || 0,
            items: Array.isArray(dh.items) ? dh.items.slice(0, 3) : [],
            bonusDmg: dh.bonusDmg || 0
          });
          revived.order = 'attack_move';
          revived.tx = clamp(rx + (Math.random() - 0.5) * 32, 40, WORLD_W - 40);
          revived.ty = clamp(ry + (Math.random() - 0.5) * 32, 40, WORLD_H - 40);
          if (pi === 0 && autoBaseMode) {
            const allyLead = units.find((u) => !u.dead && u.owner === 0 && u.id !== revived.id && (u.isHero || !getUnitDef(0, u.type).isWorker));
            if (allyLead) {
              revived.tx = allyLead.x + (Math.random() - 0.5) * 55;
              revived.ty = allyLead.y + (Math.random() - 0.5) * 55;
            }
            if (!activeHeroId) activeHeroId = revived.id;
          }
          addFx({ kind: 'beam', x0: revived.x, y0: revived.y - 190, x1: revived.x, y1: revived.y, life: 0.78, maxLife: 0.78, col: udef?.color || '#fde047' });
          addFx({ kind: 'ring', x: revived.x, y: revived.y, r: 10, maxR: 48, life: 0.55, maxLife: 0.55, col: '#fde047' });
          addFx({ kind: 'text', x: revived.x, y: revived.y - 32, text: `✨ AUTO-REVIVED Lv ${revived.heroLevel}!`, col: udef?.color || '#fde047', life: 1.8, maxLife: 1.8 });
          recalcSupply(pi);
          if (pi === 0) {
            playZergSfx('upgrade');
            showBanner(`✨ ${uInfo(0, heroType).name} (Lv ${revived.heroLevel}) auto-revived at ${bInfo(0, spawnHost.type).name}!`, false, '#fde047');
          }
        }
      }
    }
  }

  function resolveUnitMovement(u, tx, ty, dt) {
    if (u.siegeMode || (u.ensnareTimer || 0) > 0 || (u.warpInTimer || 0) > 0) {
      u.vx = 0; u.vy = 0;
      return true;
    }
    const def = getUnitDef(u.owner, u.type);
    const rObj = players[u.owner]?.race;
    const rStats = rObj?.stats || {};
    let spd = def.speed * (rStats.speedMult || 1.0);
    const onCreep = !def.flying && Boolean(rObj?.spreadsCreep) && isOnCreep(u.x, u.y);
    if (u.type === 'queen' && def.creepSpeed) {
      spd = (onCreep ? def.creepSpeed : def.speed) * (rStats.speedMult || 1.0);
    } else if ((u.type === 'zergling' || u.type === 'baneling') && def.speedBoosted && players[u.owner].upgrades.ling_speed > 0) {
      spd = def.speedBoosted * (rStats.speedMult || 1.0) * (onCreep ? 1.3 : 1.0);
    } else if (onCreep) {
      spd *= 1.3;
    }

    // Active Race Speed Buffs, Hero Speed Aura & Debuffs!
    if (units.some((h) => !h.dead && h.team === u.team && h.isHero && getUnitDef(h.owner, h.type).aura?.kind === 'speed' && dist(h.x, h.y, u.x, u.y) <= 250)) {
      spd *= 1.18;
    }
    if (u.stimTimer > 0) spd *= 1.42;
    if (u.bloodlustTimer > 0) spd *= 1.36;
    if (u.windWalkTimer > 0) spd *= 1.48;
    if (u.afterburnerTimer > 0) spd *= 1.55;
    if (u.militiaTimer > 0) spd *= 1.24;
    if (u.defendMode) spd *= 0.78;
    if (u.slowTimer > 0) spd *= 0.62;
    // Home Territory Defender's Advantage: +14% Move Speed on home turf to intercept rushes & drops!
    if (isUnitInHomeDefenseZone(u)) spd *= 1.14;
    // Undead Death Knight Unholy Aura (+15% Speed!)
    if (rObj?.id === 'undead' && u.type !== 'drone') {
      for (const h of units) {
        if (!h.dead && h.team === u.team && h.type === 'queen' && getUnitDef(h.owner, h.type).auraKind === 'unholy' && dist(h.x, h.y, u.x, u.y) <= 245) {
          spd *= 1.15;
          break;
        }
      }
    }

    const dx = tx - u.x;
    const dy = ty - u.y;
    const d = Math.hypot(dx, dy);
    if (d < 4) {
      u.vx = 0;
      u.vy = 0;
      return true;
    }
    const step = Math.min(d, spd * dt);
    u.vx = (dx / d) * spd;
    u.vy = (dy / d) * spd;
    u.angle = Math.atan2(dy, dx);
    u.x += (dx / d) * step;
    u.y += (dy / d) * step;
    u.animPhase += dt * (spd * 0.085);
    return d <= 10;
  }

  function performAttack(u, target) {
    const def = getUnitDef(u.owner, u.type);
    const race = players[u.owner]?.race || p1Race;
    u.lastAttackedAt = animT;
    if (def.suicide) {
      detonateBaneling(u);
      return;
    }
    const p = players[u.owner] || { upgrades: { melee: 0, missile: 0, carapace: 0 } };
    const heroLvDmg = (u.isHero ? ((u.heroLevel || 1) - 1) * 4 + (u.avatarTimer > 0 ? 14 : 0) + (u.metaTimer > 0 ? 12 : 0) + (u.windWalkTimer > 0 ? 16 : 0) : 0) + (u.bonusDmg || 0);
    const upgBonus = (def.atkType === 'melee'
      ? (p.upgrades.melee || 0) * (u.type === 'ultralisk' ? 3 : 1.2)
      : def.atkType === 'missile'
      ? (p.upgrades.missile || 0) * 1.6
      : 0) + heroLvDmg;

    // Hero Passive Damage, Attack Speed & Lifesteal Auras (ALL 105 Race Heroes + Trueshot!)
    let auraDmgMult = 1.0;
    let cdMult = 1.0;
    let heroLifesteal = 0;
    for (const h of units) {
      if (h.dead || h.team !== u.team || !h.isHero) continue;
      if (dist(h.x, h.y, u.x, u.y) > 250) continue;
      const hDef = getUnitDef(h.owner, h.type);
      if (def.atkType === 'missile' && hDef.auraKind === 'trueshot') auraDmgMult = Math.max(auraDmgMult, 1.18);
      if (hDef.aura?.kind === 'damage') auraDmgMult = Math.max(auraDmgMult, 1.16);
      if (hDef.aura?.kind === 'atk_speed') cdMult = Math.min(cdMult, 0.84);
      if (hDef.aura?.kind === 'lifesteal') heroLifesteal = Math.max(heroLifesteal, 0.18);
    }
    if (u.bloodlustTimer > 0) auraDmgMult *= 1.25;
    if (heroLifesteal > 0 && u.hp < u.maxHp) {
      u.hp = Math.min(u.maxHp, u.hp + Math.max(2, Math.round((def.dmg || 12) * heroLifesteal)));
    }

    if (u.stimTimer > 0) cdMult *= 0.64;
    if (u.bloodlustTimer > 0) cdMult *= 0.72;
    // Home Territory Defender's Advantage: +18% Attack Speed & +12% Damage when fighting on home turf!
    if (isUnitInHomeDefenseZone(u)) {
      cdMult *= 0.84;
      auraDmgMult *= 1.12;
    }

    u.angle = Math.atan2(target.y - u.y, target.x - u.x);
    const baseCd = (u.siegeMode && def.siegeCd) ? def.siegeCd : def.cd;
    u.atkCd = baseCd * cdMult;

    // Human Armed Militia melee strike!
    if (u.type === 'drone' && u.militiaTimer > 0) {
      applyDamage(target, 16 + (p.upgrades.melee || 0), u.owner, false, false);
      addFx({ kind: 'slash', x: target.x, y: target.y, ang: u.angle, r: 14, life: 0.18, maxLife: 0.18, col: '#93c5fd' });
      playZergSfx('slash');
      return;
    }

    // Terran Siege Tank in Siege Mode: Long-Range Artillery AoE Shell!
    if (u.siegeMode && def.siegeDmg) {
      const dmg = (def.siegeDmg + upgBonus * 1.5) * auraDmgMult;
      projectiles.push({
        kind: 'shell', owner: u.owner, team: u.team,
        x: u.x, y: u.y, targetId: target.id, tx: target.x, ty: target.y,
        speed: 520, dmg, splash: def.siegeSplash || 72, col: '#fb923c'
      });
      addFx({ kind: 'ring', x: u.x + Math.cos(u.angle) * 18, y: u.y + Math.sin(u.angle) * 18, r: 4, maxR: 16, life: 0.22, maxLife: 0.22, col: '#fde047' });
      playZergSfx('bane_boom');
      return;
    }

    // Protoss Colossus Twin Thermal Lance sweeping AoE laser!
    if (def.projKind === 'thermal_lance') {
      const dmg = (def.dmg + upgBonus * 1.5) * auraDmgMult;
      const splashR = def.splash || 74;
      applyDamage(target, dmg, u.owner, false, true);
      for (const other of units) {
        if (other.dead || other.id === target.id || other.team === u.team || getUnitDef(other.owner, other.type).flying) continue;
        if (dist(target.x, target.y, other.x, other.y) <= splashR + other.radius) {
          applyDamage(other, dmg * 0.72, u.owner, false, true);
        }
      }
      addFx({ kind: 'beam', x0: u.x, y0: u.y - 10, x1: target.x - 16, y1: target.y, life: 0.34, maxLife: 0.34, col: '#f97316' });
      addFx({ kind: 'beam', x0: u.x, y0: u.y - 10, x1: target.x + 16, y1: target.y, life: 0.34, maxLife: 0.34, col: '#fde047' });
      addFx({ kind: 'acid_boom', x: target.x, y: target.y, r: 10, maxR: splashR * 0.78, life: 0.32, maxLife: 0.32, col: '#fb923c' });
      playZergSfx('cleave');
      return;
    }

    // Protoss Void Ray Prismatic Beam!
    if (def.projKind === 'prism_beam') {
      const dmg = (def.dmg + upgBonus) * auraDmgMult;
      applyDamage(target, dmg, u.owner, false, true);
      addFx({ kind: 'beam', x0: u.x, y0: u.y - 12, x1: target.x, y1: target.y, life: 0.24, maxLife: 0.24, col: '#38bdf8' });
      addFx({ kind: 'ring', x: target.x, y: target.y, r: 4, maxR: 14, life: 0.18, maxLife: 0.18, col: '#67e8f9' });
      playZergSfx('needle');
      return;
    }

    // Melee Attacks (Zergling, Zealot, Footman, Grunt, Wolf Raider, Druid Bear, Ghoul, Death Knight, Ultralisk, Tauren, Mountain Giant, Paladin!)
    if (def.atkType === 'melee') {
      const totalDmg = (def.dmg + upgBonus) * auraDmgMult;
      applyDamage(target, totalDmg, u.owner, false, false);
      if (def.cleave > 0) {
        for (const other of units) {
          if (other.dead || other.id === target.id || other.team === u.team || getUnitDef(other.owner, other.type).flying) continue;
          if (dist(target.x, target.y, other.x, other.y) <= def.cleave + other.radius) {
            applyDamage(other, totalDmg * 0.72, u.owner, false, false);
          }
        }
        addFx({ kind: 'cleave', x: u.x, y: u.y, ang: u.angle, r: Math.max(46, def.cleave * 0.72), life: 0.24, maxLife: 0.24, col: race.accent || '#facc15' });
        playZergSfx('cleave');
      } else {
        addFx({ kind: 'slash', x: target.x, y: target.y, ang: u.angle, r: 12, life: 0.16, maxLife: 0.16, col: u.isCreep ? '#fde68a' : (race.accent || getPlayerMeta(u.owner).accent) });
        playZergSfx('slash');
      }
      return;
    }

    // Ranged / Projectile Attacks (Marines, Marauders, Stalkers, Immortals, Battlecruisers, Riflemen, Huntresses, Archers, Frost Wyrms, Roaches, Hydras, Mutas, Queens!)
    const isAir = target.isUnit && getUnitDef(target.owner, target.type).flying;
    const baseDmg = (isAir && def.airDmg) ? def.airDmg : def.dmg;
    const totalDmg = (baseDmg + upgBonus) * auraDmgMult;
    const pKind = def.projKind || (u.type === 'roach' ? 'acid' : u.type === 'mutalisk' ? 'glaive' : 'needle');
    const pCol = pKind === 'bullet' ? '#fde047'
      : pKind === 'laser' ? '#38bdf8'
      : pKind === 'plasma' ? '#67e8f9'
      : pKind === 'frost_breath' || pKind === 'frost_bolt' ? '#7dd3fc'
      : pKind === 'rocket' || pKind === 'shell' ? '#fb923c'
      : pKind === 'moon_glaive' || pKind === 'arrow' ? '#6ee7b7'
      : pKind === 'shadow' || pKind === 'web' ? '#c084fc'
      : pKind === 'hammer' ? '#facc15'
      : pKind === 'spear' || pKind === 'poison' ? '#f87171'
      : pKind === 'acid' ? '#84cc16'
      : '#bef264';
    const spd = pKind === 'bullet' || pKind === 'laser' ? 680 : pKind === 'needle' || pKind === 'arrow' ? 560 : 440;
    projectiles.push({
      kind: pKind, owner: u.owner, team: u.team,
      x: u.x, y: u.y, targetId: target.id, tx: target.x, ty: target.y,
      speed: spd, dmg: totalDmg,
      bouncesLeft: def.bounces ? Math.max(0, def.bounces - 1) : 0,
      hitIds: def.bounces ? new Set() : null,
      splash: def.splash || 0,
      slowPct: def.slowPct || 0,
      col: pCol
    });
    playZergSfx(pKind === 'glaive' || pKind === 'moon_glaive' || pKind === 'hammer' ? 'glaive' : pKind === 'acid' || pKind === 'frost_breath' ? 'spit' : 'needle');
  }

  function updateSpellZones(dt) {
    for (let i = spellZones.length - 1; i >= 0; i--) {
      const sz = spellZones[i];
      sz.life -= dt;
      sz.tick -= dt;
      if (sz.life <= 0) {
        spellZones.splice(i, 1);
        continue;
      }
      if (sz.followId) {
        const hostU = getEntityById(sz.followId);
        if (hostU && !hostU.dead) { sz.x = hostU.x; sz.y = hostU.y; }
      }
      if (sz.kind !== 'scan' && sz.tick <= 0) {
        sz.tick = sz.kind === 'bladestorm' ? 0.35 : 0.45;
        const tickDmg = sz.kind === 'bladestorm' ? 22 : sz.kind === 'psi_storm' ? 14 : sz.kind === 'starfall' ? 13 : 12;
        for (const u of units) {
          if (u.dead || u.team === sz.team || u.type === 'larva') continue;
          if (dist(sz.x, sz.y, u.x, u.y) <= sz.r + u.radius) {
            applyDamage(u, tickDmg, sz.owner, true, sz.kind !== 'bladestorm');
            if (sz.kind === 'blizzard') u.slowTimer = Math.max(u.slowTimer || 0, 1.4);
          }
        }
        const col = sz.kind === 'bladestorm' ? '#fb923c' : sz.kind === 'psi_storm' ? '#38bdf8' : sz.kind === 'blizzard' ? '#93c5fd' : '#34d399';
        addFx({
          kind: 'ring',
          x: sz.x + (Math.random() - 0.5) * sz.r * 0.9,
          y: sz.y + (Math.random() - 0.5) * sz.r * 0.9,
          r: 6, maxR: 26, life: 0.3, maxLife: 0.3, col
        });
      }
    }
  }

  function updateUnits(dt) {
    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.dead) continue;
      if (u.hitFlash > 0) u.hitFlash -= dt;
      if (u.atkCd > 0) u.atkCd -= dt;
      if (u.stimTimer > 0) u.stimTimer = Math.max(0, u.stimTimer - dt);
      if (u.bloodlustTimer > 0) u.bloodlustTimer = Math.max(0, u.bloodlustTimer - dt);
      if (u.afterburnerTimer > 0) u.afterburnerTimer = Math.max(0, u.afterburnerTimer - dt);
      if (u.slowTimer > 0) u.slowTimer = Math.max(0, u.slowTimer - dt);
      if (u.avatarTimer > 0) u.avatarTimer = Math.max(0, u.avatarTimer - dt);
      if (u.windWalkTimer > 0) u.windWalkTimer = Math.max(0, u.windWalkTimer - dt);
      if (u.metaTimer > 0) u.metaTimer = Math.max(0, u.metaTimer - dt);
      if (u.frostArmorTimer > 0) u.frostArmorTimer = Math.max(0, u.frostArmorTimer - dt);
      if (u.bladestormTimer > 0) u.bladestormTimer = Math.max(0, u.bladestormTimer - dt);
      if (u.ensnareTimer > 0) u.ensnareTimer = Math.max(0, u.ensnareTimer - dt);
      if (u.revealedTimer > 0) u.revealedTimer = Math.max(0, u.revealedTimer - dt);
      if (u.blinkCd > 0) u.blinkCd = Math.max(0, u.blinkCd - dt);
      if (u.autoWorkCooldown > 0) u.autoWorkCooldown = Math.max(0, u.autoWorkCooldown - dt);
      u.healBeamTargetId = null;

      // Protoss Warp Gate 2.3s Materialize Phase!
      if (u.warpInTimer > 0) {
        u.warpInTimer = Math.max(0, u.warpInTimer - dt);
        u.vx = 0; u.vy = 0;
        if (Math.random() < dt * 6) {
          addFx({ kind: 'ring', x: u.x, y: u.y, r: 4, maxR: u.radius + 14, life: 0.25, maxLife: 0.25, col: '#67e8f9' });
        }
        continue;
      }

      // Warcraft 3 Scroll of Town Portal Channeling -> Teleports Hero + Nearby Army Home!
      if (u.tpChannelTimer > 0) {
        u.tpChannelTimer -= dt;
        u.vx = 0; u.vy = 0;
        if (Math.random() < dt * 7) {
          addFx({ kind: 'ring', x: u.x, y: u.y, r: 12, maxR: 64, life: 0.3, maxLife: 0.3, col: '#38bdf8' });
        }
        if (u.tpChannelTimer <= 0) {
          u.tpChannelTimer = 0;
          const ox = u.x; const oy = u.y;
          let moved = 0;
          for (const ally of units) {
            if (ally.dead || ally.owner !== u.owner || ally.type === 'larva' || ally.type === 'egg') continue;
            if (ally.id === u.id || dist(ox, oy, ally.x, ally.y) <= 250) {
              const ang = moved * 1.1;
              const rad = ally.id === u.id ? 0 : Math.min(72, 18 + moved * 5);
              ally.x = clamp(u.tpDestX + Math.cos(ang) * rad, 32, WORLD_W - 32);
              ally.y = clamp(u.tpDestY + Math.sin(ang) * rad, 32, WORLD_H - 32);
              ally.order = 'idle';
              ally.path = null;
              moved += 1;
            }
          }
          addFx({ kind: 'ring', x: ox, y: oy, r: 24, maxR: 120, life: 0.6, maxLife: 0.6, col: '#38bdf8' });
          addFx({ kind: 'ring', x: u.tpDestX, y: u.tpDestY, r: 24, maxR: 120, life: 0.7, maxLife: 0.7, col: '#67e8f9' });
          addFx({ kind: 'text', x: u.tpDestX, y: u.tpDestY - 34, text: `🌀 TOWN PORTAL (${moved})!`, col: '#67e8f9', life: 1.5, maxLife: 1.5 });
          if (u.owner === 0) {
            centerCameraOn(u.tpDestX, u.tpDestY);
            playZergSfx('upgrade');
          }
        }
        continue;
      }

      // Authentic Warcraft 3 Neutral Creep AI (Sleeps at Night 💤, Guards Camp & Leashes Home!)
      if (u.isCreep) {
        const isNight = getWc3DayPhase().isNight;
        const distHome = dist(u.x, u.y, u.homeX, u.homeY);
        if (distHome > 260) {
          u.creepAggro = false;
          u.order = 'move';
          u.tx = u.homeX;
          u.ty = u.homeY;
        }
        u.creepSleeping = isNight && !u.creepAggro && distHome < 60;
        if (u.creepSleeping) {
          u.vx = 0; u.vy = 0;
          u.hp = Math.min(u.maxHp, u.hp + 2.5 * dt);
          continue;
        }
        const foe = findNearestEnemy(2, u.x, u.y, u.creepAggro ? 250 : 165, getUnitDef(-1, u.type).targets);
        if (foe && distHome <= 265) {
          u.creepAggro = true;
          const cdef = getUnitDef(-1, u.type);
          const d = dist(u.x, u.y, foe.x, foe.y) - foe.radius - u.radius;
          if (d <= cdef.range) {
            u.vx = 0; u.vy = 0;
            if (u.atkCd <= 0) performAttack(u, foe);
          } else {
            resolveUnitMovement(u, foe.x, foe.y, dt);
          }
        } else if (distHome > 18) {
          resolveUnitMovement(u, u.homeX, u.homeY, dt);
        } else {
          u.vx = 0; u.vy = 0;
          u.creepAggro = false;
          u.hp = Math.min(u.maxHp, u.hp + 2.5 * dt);
        }
        continue;
      }

      // Timed Terran MULE & Undead Skeleton lifetimes!
      if (u.isMule) {
        u.muleLife -= dt;
        if (u.muleLife <= 0) {
          u.dead = true;
          addFx({ kind: 'ring', x: u.x, y: u.y, r: 4, maxR: 22, life: 0.35, maxLife: 0.35, col: '#fde047' });
          continue;
        }
      }
      if (u.isSkeleton) {
        u.summonLife -= dt;
        if (u.summonLife <= 0) {
          u.dead = true;
          addFx({ kind: 'splat', x: u.x, y: u.y, r: 14, life: 0.35, maxLife: 0.35, col: '#a855f7' });
          continue;
        }
      }
      // Human Call to Arms Militia expiration → automatically returns Peasant to harvesting!
      if (u.militiaTimer > 0) {
        u.militiaTimer -= dt;
        if (u.militiaTimer <= 0) {
          u.militiaTimer = 0;
          const baseDef = getUnitDef(u.owner, 'drone');
          u.maxHp = Math.round(baseDef.hp * (players[u.owner]?.race?.stats?.hpMult || 1) * RTS_GLOBAL_UNIT_HP_MULT);
          u.hp = Math.min(u.hp, u.maxHp);
          assignWorkerToBestJob(u);
        }
      }

      const def = getUnitDef(u.owner, u.type);
      const uRace = players[u.owner]?.race || p1Race;

      // Protoss Regenerating Plasma Shields (+9/s after 4.5s out of combat!)
      if (u.maxShield > 0 && u.shield < u.maxShield && animT - u.lastDamagedAt > 4.5) {
        u.shield = Math.min(u.maxShield, u.shield + 9.2 * dt);
      }

      // Passive Race HP & Shield Regeneration + Hero Regen / Shield / Mana Auras + Home Territory Defender's Advantage!
      const inHomeDefZone = isUnitInHomeDefenseZone(u);
      if (u.hp < u.maxHp && u.type !== 'egg') {
        let raceRegen = uRace.stats?.regenPerSec ?? 0.4;
        if (uRace.id === 'undead' && isOnCreep(u.x, u.y)) raceRegen += 2.6;
        for (const h of units) {
          if (h.dead || h.team !== u.team || !h.isHero || dist(h.x, h.y, u.x, u.y) > 250) continue;
          const hDef = getUnitDef(h.owner, h.type);
          if (hDef.auraKind === 'unholy' || hDef.aura?.kind === 'regen') {
            raceRegen += 3.6;
            break;
          }
        }
        const reg = (def.regen || 0.2) + raceRegen * 0.45;
        const combatScale = animT - u.lastDamagedAt > 4 ? 1.0 : 0.35;
        const homeHpRegen = inHomeDefZone ? (u.isHero ? 6.5 : 4.5) : 0;
        u.hp = Math.min(u.maxHp, u.hp + (reg * combatScale + homeHpRegen) * dt);
      }
      if (u.maxShield > 0 && u.shield < u.maxShield) {
        if (inHomeDefZone) {
          u.shield = Math.min(u.maxShield, u.shield + 6.5 * dt);
        }
        if (units.some((h) => !h.dead && h.team === u.team && h.isHero && getUnitDef(h.owner, h.type).aura?.kind === 'shields' && dist(h.x, h.y, u.x, u.y) <= 250)) {
          u.shield = Math.min(u.maxShield, u.shield + 6.5 * dt);
        }
      }

      // Caster / Hero Energy regeneration (+ Archmage Brilliance / Custom Hero Mana Aura / Obsidian Spirit Aura / Home Turf!)
      if (u.maxEnergy > 0 && u.energy < u.maxEnergy) {
        let bonusRegen = inHomeDefZone ? 1.4 : 0;
        for (const h of units) {
          if (h.dead || h.team !== u.team || dist(h.x, h.y, u.x, u.y) > 255) continue;
          const hdef = getUnitDef(h.owner, h.type);
          if (hdef.heroKind === 'archmage' || hdef.aura?.kind === 'mana') bonusRegen += 1.95;
          else if (hdef.obsidianAura && h.id !== u.id) bonusRegen += 1.5;
        }
        u.energy = Math.min(u.maxEnergy, u.energy + ((def.energyRegen || 0.95) + bonusRegen) * dt);
      }

      // 👑 AUTOMATIC ZERG QUEEN MACRO (Dedicated Per-Base Inject + Zero Base-Hopping!):
      //  1) Each Injecting Queen is bound to her own home Hatchery/Lair (`injectHatchId`) and NEVER runs to another base!
      //  2) Fully Automatic Larva Inject triggers immediately at >= 25 Energy whenever her own Hatchery needs Inject!
      //  3) Only drops a local Creep Tumor (without leaving her Hatchery!) when her Hatchery is ALREADY injected AND she has >= 50 Energy (keeping >= 25e reserved for the next Auto-Inject!).
      //  4) Extra/unassigned Queens (when every Hatchery already has a dedicated Queen) spread Creep without stealing another Queen's base!
      if (u.type === 'queen' && uRace.usesLarva && (u.order === 'idle' || u.order === 'hold')) {
        u.autoMacroCd = (u.autoMacroCd || 0) - dt;
        if (u.autoMacroCd <= 0) {
          u.autoMacroCd = 0.45;
          const homeHatch = getAssignedInjectHatch(u);
          if (homeHatch) {
            const dHome = dist(u.x, u.y, homeHatch.x, homeHatch.y);
            const hatchRad = homeHatch.radius || 46;
            // Priority 1: Fully Automatic Inject on HER OWN Hatchery as soon as >= 25 energy is ready!
            if ((homeHatch.injectTimer || 0) <= 1.2 && (homeHatch.injectQueue || 0) === 0 && (u.energy || 0) >= 25) {
              if (u.order !== 'hold' || dHome <= hatchRad + 96) {
                executeQueenAbility(u, 'inject', homeHatch.x, homeHatch.y, homeHatch, true);
                continue;
              }
            }
            // Priority 2: If she drifted slightly from her post beside her own Hatchery (e.g. unit bump / defending), return right beside homeHatch!
            if (u.order === 'idle' && dHome > hatchRad + 76 && dHome < 360) {
              const postAng = Math.atan2(WORLD_H * 0.5 - homeHatch.y, WORLD_W * 0.5 - homeHatch.x);
              u.order = 'move';
              u.tx = clamp(homeHatch.x + Math.cos(postAng) * (hatchRad + 34), 60, WORLD_W - 60);
              u.ty = clamp(homeHatch.y + Math.sin(postAng) * (hatchRad + 34), 60, WORLD_H - 60);
              u.path = null;
              continue;
            }
            // Priority 3: Only plant a starter Creep Tumor right within cast range of her Hatchery post when ALREADY injected AND >= 50 energy (always keeping 25e for next inject!)
            const myTumors = buildings.filter((tb) => !tb.dead && tb.owner === u.owner && tb.type === 'creep_tumor');
            if (u.order === 'idle' && (homeHatch.injectTimer || 0) > 3.5 && (u.energy || 0) >= 50 && dHome <= hatchRad + 90 && myTumors.length < 7 && isOnCreep(u.x, u.y)) {
              const centerAng = Math.atan2(WORLD_H * 0.5 - homeHatch.y, WORLD_W * 0.5 - homeHatch.x) + (Math.random() - 0.5) * 1.2;
              const tx = clamp(u.x + Math.cos(centerAng) * 68, 90, WORLD_W - 90);
              const ty = clamp(u.y + Math.sin(centerAng) * 68, 90, WORLD_H - 90);
              const tooNear = myTumors.some((tb) => dist(tx, ty, tb.x, tb.y) < 130);
              if (isOnCreep(tx, ty) && !tooNear && dist(tx, ty, homeHatch.x, homeHatch.y) <= hatchRad + 125) {
                executeQueenAbility(u, 'tumor', tx, ty, null, true);
              }
            }
          } else if (u.order === 'idle') {
            // Unassigned Creep / Defense Queen: never steals another Queen's Hatchery, focuses on local Creep Tumors!
            const myTumors = buildings.filter((tb) => !tb.dead && tb.owner === u.owner && tb.type === 'creep_tumor');
            if ((u.energy || 0) >= 25 && myTumors.length < 9 && isOnCreep(u.x, u.y)) {
              const centerAng = Math.atan2(WORLD_H * 0.5 - u.y, WORLD_W * 0.5 - u.x) + (Math.random() - 0.5) * 1.1;
              const tx = clamp(u.x + Math.cos(centerAng) * 105, 110, WORLD_W - 110);
              const ty = clamp(u.y + Math.sin(centerAng) * 105, 110, WORLD_H - 110);
              const tooNear = myTumors.some((tb) => dist(tx, ty, tb.x, tb.y) < 135);
              if (isOnCreep(tx, ty) && !tooNear) {
                executeQueenAbility(u, 'tumor', tx, ty, null, true);
              }
            }
          }
        }
      }
      // Undead Necromancer Obsidian Spirit Touch Aura (+4.2 HP/s to nearby wounded Undead allies!)
      if (uRace.id === 'undead' && u.hp < u.maxHp && u.type !== 'egg') {
        if (units.some((h) => !h.dead && h.team === u.team && getUnitDef(h.owner, h.type).obsidianAura && dist(h.x, h.y, u.x, u.y) <= 215)) {
          u.hp = Math.min(u.maxHp, u.hp + 4.2 * dt);
        }
      }

      // Terran Medivac Auto-Heal Beam (automatically heals nearest injured friendly bio unit within 175px!)
      if (def.isMedivac && u.energy >= 2) {
        let bestPatient = null;
        let lowFrac = 0.99;
        for (const ally of units) {
          if (ally.dead || ally.id === u.id || ally.team !== u.team || ally.hp >= ally.maxHp) continue;
          const adef = getUnitDef(ally.owner, ally.type);
          if (adef.flying) continue;
          if (dist(u.x, u.y, ally.x, ally.y) <= (def.healRange || 175)) {
            const f = ally.hp / Math.max(1, ally.maxHp);
            if (f < lowFrac) { lowFrac = f; bestPatient = ally; }
          }
        }
        if (bestPatient) {
          u.healBeamTargetId = bestPatient.id;
          bestPatient.hp = Math.min(bestPatient.maxHp, bestPatient.hp + (def.healPerSec || 20) * dt);
          u.energy = Math.max(0, u.energy - 3.5 * dt);
        }
      }

      // Larva gentle wriggle along parent Hatchery bottom rim (Zerg only)
      if (u.type === 'larva') {
        const hatch = getEntityById(u.hatcheryId);
        if (!hatch) {
          u.hp -= 10 * dt;
          if (u.hp <= 0) u.dead = true;
          continue;
        }
        u.orbitSlot += Math.sin(animT * 1.4 + u.id) * dt * 0.25;
        const clampedAng = clamp(u.orbitSlot, Math.PI * 0.16, Math.PI * 0.84);
        const gx = hatch.x + Math.cos(clampedAng) * (hatch.radius + 11);
        const gy = hatch.y + Math.sin(clampedAng) * (hatch.radius + 9);
        u.x += (gx - u.x) * Math.min(1, dt * 3);
        u.y += (gy - u.y) * Math.min(1, dt * 3);
        u.animPhase += dt * 4;
        continue;
      }

      // Egg Hatching (Zerg Larva / Baneling Cocoon)
      if (u.type === 'egg') {
        const trainMult = uRace.stats?.trainSpeedMult || 1.0;
        u.morphLeft -= dt * trainMult;
        u.animPhase += dt * 5;
        if (u.morphLeft <= 0) {
          const hatch = getEntityById(u.hatcheryId);
          const spawnType = u.morphTo;
          const cnt = u.morphCount || 1;
          const wasSelected = selectedIds.has(u.id);
          u.dead = true;
          selectedIds.delete(u.id);

          for (let k = 0; k < cnt; k++) {
            const ox = cnt > 1 ? (k === 0 ? -9 : 9) : 0;
            const oy = cnt > 1 ? (k === 0 ? -5 : 5) : 0;
            const born = createUnit(u.owner, spawnType, u.x + ox, u.y + oy);
            if (wasSelected && u.owner === 0) selectedIds.add(born.id);

            // Auto-follow Hatchery Rally Point OR smart auto-route worker to best useful resource!
            if (hatch && !u.isBaneCocoon) {
              if (born.type === 'drone' && hatch.rallyResourceId && getResourceById(hatch.rallyResourceId)) {
                born.order = 'harvest';
                born.harvestNodeId = hatch.rallyResourceId;
              } else if (born.type === 'drone') {
                assignWorkerToBestJob(born, { preferBase: hatch });
              } else if (born.type !== 'overlord') {
                born.order = 'attack_move';
                born.tx = hatch.rallyX + (Math.random() - 0.5) * 32;
                born.ty = hatch.rallyY + (Math.random() - 0.5) * 32;
              } else {
                born.order = 'move';
                born.tx = hatch.rallyX;
                born.ty = hatch.rallyY;
              }
            } else if (born.type === 'drone') {
              assignWorkerToBestJob(born);
            }
          }
          addFx({ kind: 'ring', x: u.x, y: u.y, r: 6, maxR: 28, life: 0.32, maxLife: 0.32, col: u.isBaneCocoon ? '#84cc16' : '#22d3ee' });
          if (u.owner === 0) playZergSfx('hatch_pop');
          recalcSupply(u.owner);
        }
        continue;
      }

      // Authentic Per-Race Worker Build Order!
      if (u.order === 'build' && u.buildSpec) {
        const sp = u.buildSpec;
        const bdef = getBldgDef(u.owner, sp.bldgType);
        const d = dist(u.x, u.y, sp.x, sp.y);
        if (d > bdef.radius + 16) {
          resolveUnitMovement(u, sp.x, sp.y, dt);
        } else {
          // Verify placement & spend resources now when Worker arrives!
          const check = validateBuildingPlacement(u.owner, sp.bldgType, sp.x, sp.y);
          if (check.ok && spendResources(u.owner, bdef.min, bdef.gas, u.owner !== 0)) {
            const b = createBuilding(u.owner, sp.bldgType, check.x, check.y, false);
            if (check.geyser) {
              check.geyser.extractorId = b.id;
              b.geyserId = check.geyser.id;
            }
            u.buildSpec = null;

            const wMode = uRace.workerBuildMode || 'sacrifice';
            const isNightElfAncient = wMode === 'wisp_ancient' && (
              sp.bldgType === 'hatchery' || sp.bldgType === 'spawning_pool' || sp.bldgType === 'roach_warren' ||
              sp.bldgType === 'spire' || sp.bldgType === 'spine_crawler' || sp.bldgType === 'ultralisk_cavern'
            );

            if (wMode === 'sacrifice' || isNightElfAncient) {
              // Authentic Zerg Drone morphs into structure (or Night Elf Wisp roots into living Ancient)!
              u.dead = true;
              selectedIds.delete(u.id);
              recalcSupply(u.owner);
            } else if (wMode === 'construct') {
              // Authentic Terran SCV / Human Peasant / Orc Peon stays alive & constructs on site!
              u.order = 'constructing';
              u.constructBldgId = b.id;
              b.builderId = u.id;
            } else {
              // Authentic Protoss Probe (Warp-In) / Undead Acolyte (Portal Summon) / NE non-Ancient Wisp:
              // Starts structure instantly & IMMEDIATELY auto-routes back to useful harvesting!
              u.order = 'idle';
              assignWorkerToBestJob(u, { preferBase: findNearestTownHall(u.owner, b.x, b.y) });
            }
            addFx({ kind: 'ring', x: b.x, y: b.y, r: 10, maxR: b.radius + 18, life: 0.45, maxLife: 0.45, col: uRace.accent || '#c084fc' });
            if (u.owner === 0) playZergSfx('build');
          } else {
            u.buildSpec = null;
            u.order = 'idle';
            assignWorkerToBestJob(u);
          }
        }
        continue;
      }

      // Active Construction State (Terran SCV / Human Peasant / Orc Peon hammering/welding on-site!)
      if (u.order === 'constructing' && u.constructBldgId) {
        const b = getEntityById(u.constructBldgId);
        if (!b || b.dead || b.complete) {
          u.constructBldgId = null;
          u.order = 'idle';
          assignWorkerToBestJob(u);
          continue;
        }
        const d = dist(u.x, u.y, b.x, b.y);
        if (d > b.radius + 24) {
          resolveUnitMovement(u, b.x, b.y, dt);
        } else {
          u.vx = 0; u.vy = 0;
          u.angle = Math.atan2(b.y - u.y, b.x - u.x);
          // Occasional cute welding / hammer sparks!
          if (Math.random() < dt * 3.8) {
            addFx({ kind: 'ring', x: u.x + Math.cos(u.angle) * 10, y: u.y + Math.sin(u.angle) * 10, r: 2, maxR: 9, life: 0.22, maxLife: 0.22, col: '#fde047' });
          }
        }
        continue;
      }

      // Terran SCV / Human Peasant Repair Order!
      if (u.order === 'repair' && u.repairTargetId) {
        const tgt = getEntityById(u.repairTargetId);
        if (!tgt || tgt.dead || tgt.hp >= tgt.maxHp) {
          u.repairTargetId = null;
          u.order = 'idle';
          assignWorkerToBestJob(u);
          continue;
        }
        const d = dist(u.x, u.y, tgt.x, tgt.y);
        if (d > (tgt.radius || 18) + u.radius + 16) {
          resolveUnitMovement(u, tgt.x, tgt.y, dt);
        } else {
          u.vx = 0; u.vy = 0;
          u.angle = Math.atan2(tgt.y - u.y, tgt.x - u.x);
          tgt.hp = Math.min(tgt.maxHp, tgt.hp + 28 * dt);
          if (Math.random() < dt * 4.5) {
            addFx({ kind: 'ring', x: tgt.x + (Math.random() - 0.5) * 16, y: tgt.y + (Math.random() - 0.5) * 16, r: 2, maxR: 10, life: 0.22, maxLife: 0.22, col: '#38bdf8' });
          }
        }
        continue;
      }

      // Queen / Caster Cast Ability Order!
      if (u.order === 'cast' && u.castSpec) {
        const cs = u.castSpec;
        const targetEnt = cs.targetId ? getEntityById(cs.targetId) : null;
        const gx = targetEnt ? targetEnt.x : cs.tx;
        const gy = targetEnt ? targetEnt.y : cs.ty;
        const castRange = cs.ability === 'transfuse' ? 175 : cs.ability === 'inject' ? 92 : 76;
        const d = dist(u.x, u.y, gx, gy) - (targetEnt?.radius || 0);
        if (d > castRange) {
          resolveUnitMovement(u, gx, gy, dt);
        } else {
          if (cs.ability === 'inject' && targetEnt && !targetEnt.dead && u.energy >= 25) {
            u.energy -= 25;
            if (targetEnt.injectTimer <= 0) {
              targetEnt.injectTimer = targetEnt.injectTotal;
            } else {
              targetEnt.injectQueue = (targetEnt.injectQueue || 0) + 1;
            }
            const totalStacked = (targetEnt.injectTimer > 0 ? 1 : 0) + (targetEnt.injectQueue || 0);
            addFx({ kind: 'beam', x0: u.x, y0: u.y, x1: targetEnt.x, y1: targetEnt.y, life: 0.45, maxLife: 0.45, col: '#e879f9' });
            addFx({ kind: 'ring', x: targetEnt.x, y: targetEnt.y, r: 22, maxR: 66, life: 0.5, maxLife: 0.5, col: '#d946ef' });
            if (u.owner === 0) {
              stats.injectsDone += 1;
              playZergSfx('inject');
              if (totalStacked > 1) {
                addFx({ kind: 'text', x: targetEnt.x, y: targetEnt.y - 54, text: `🟣 INJECT ×${totalStacked}`, col: '#f0abfc', life: 1.1, maxLife: 1.1 });
                if (!cs.silent) showBanner(`🟣 Inject Stacked (×${totalStacked} queued — triggers back-to-back!)`, false, '#e879f9');
              } else if (cs.silent) {
                addFx({ kind: 'text', x: targetEnt.x, y: targetEnt.y - 54, text: '🟣 AUTO-INJECT', col: '#f0abfc', life: 1.0, maxLife: 1.0 });
              } else {
                showBanner('🟣 Larva Injected! +3 Larva popping in 22s!', false, '#e879f9');
              }
            }
          } else if (cs.ability === 'tumor' && u.energy >= 25 && isOnCreep(gx, gy)) {
            u.energy -= 25;
            createBuilding(u.owner, 'creep_tumor', gx, gy, false);
            addFx({ kind: 'ring', x: gx, y: gy, r: 8, maxR: 34, life: 0.4, maxLife: 0.4, col: '#a855f7' });
            if (u.owner === 0) playZergSfx('tumor');
          } else if (cs.ability === 'transfuse' && targetEnt && u.energy >= 50) {
            u.energy -= 50;
            targetEnt.hp = Math.min(targetEnt.maxHp, targetEnt.hp + 75);
            addFx({ kind: 'beam', x0: u.x, y0: u.y, x1: targetEnt.x, y1: targetEnt.y, life: 0.45, maxLife: 0.45, col: '#4ade80' });
            addFx({ kind: 'text', x: targetEnt.x, y: targetEnt.y - 20, text: '+75 HP', col: '#4ade80', life: 0.9, maxLife: 0.9 });
            if (u.owner === 0) playZergSfx('transfuse');
          }
          if (u.castQueue && u.castQueue.length > 0) {
            u.castSpec = u.castQueue.shift();
            u.tx = u.castSpec.tx;
            u.ty = u.castSpec.ty;
          } else {
            u.order = 'idle';
            u.castSpec = null;
          }
        }
        continue;
      }

      // Worker & Undead Ghoul Harvest Loop (Minerals/Gold & Vespene Gas/Lumber — + Night Elf Eternal-Tree Wisps, Undead Acolytes/Ghouls, WC3 Upkeep Gold Tax & Terran MULEs!)
      if ((u.type === 'drone' || def.canHarvestLumber) && (u.order === 'harvest' || u.order === 'return_cargo')) {
        if (u.order === 'harvest') {
          let node = getResourceById(u.harvestNodeId);
          if (!node) {
            if (u.type !== 'drone') { u.order = 'idle'; continue; }
            // Resource node depleted! Smart auto-route immediately to the next best useful resource location!
            if (u.isMule) {
              const nm = findNearestMineral(u.x, u.y, 600);
              if (nm) u.harvestNodeId = nm.id;
              else u.order = 'idle';
            } else if (!assignWorkerToBestJob(u)) {
              u.order = 'idle';
            }
            continue;
          }
          // SC2 Vespene Geyser requires completed Extractor; WC3 Timber Forest can be chopped directly (or faster with Lumber Mill!)
          let lumberMillBoost = false;
          if (node.kind === 'geyser') {
            const ext = node.extractorId ? getEntityById(node.extractorId) : null;
            if (node.universe === 'WC3') {
              lumberMillBoost = Boolean(ext && ext.owner === u.owner && ext.complete);
            } else if (!ext || ext.owner !== u.owner || !ext.complete) {
              if (u.type === 'drone') assignWorkerToBestJob(u, { allowGas: false });
              else u.order = 'idle';
              continue;
            }
          }
          const d = dist(u.x, u.y, node.x, node.y);
          if (d > node.radius + u.radius + 10) {
            resolveUnitMovement(u, node.x, node.y, dt);
          } else {
            u.vx = 0; u.vy = 0;
            u.angle = Math.atan2(node.y - u.y, node.x - u.x);
            u.harvestTimer += dt;
            const baseDur = node.kind === 'geyser' ? 1.35 : 1.55;
            const hasRaceLumberMill = node.universe === 'WC3' && node.kind === 'geyser' && buildings.some((b) => !b.dead && b.owner === u.owner && b.complete && b.type === 'extractor');
            const gatherDur = u.isMule ? 1.25 : (lumberMillBoost || hasRaceLumberMill) ? baseDur * 0.68 : baseDur;
            if (u.harvestTimer >= gatherDur) {
              u.harvestTimer = 0;
              // Authentic Warcraft 3 economy: +10 Gold per mine trip (taxed by Upkeep!), +10 Lumber per forest chop!
              const yieldAmt = u.isMule
                ? 16
                : node.universe === 'WC3'
                ? (node.kind === 'geyser' ? 10 : (node.rich ? 13 : 10))
                : node.kind === 'geyser'
                ? 4
                : (node.rich ? 7 : 5);
              const taken = Math.min(node.amount, yieldAmt);
              // Authentic Night Elf Wisps harvest Lumber WITHOUT chopping down / depleting Forest Trees!
              if (!(uRace.id === 'nightelf' && node.kind === 'geyser' && node.universe === 'WC3')) {
                node.amount -= taken;
              }
              // Authentic Night Elf Wisps & Undead Acolytes channel resources DIRECTLY without walking back!
              if (u.type === 'drone' && uRace.directChannelHarvest && !u.isMule) {
                const aiMult = u.owner === 0 ? 1.0 : (0.82 + aiProf.skill * 0.34);
                const raceHarvestMult = uRace.stats?.harvestMult || 1.0;
                const upkeepMult = (uRace.universe === 'WC3' && node.kind === 'mineral') ? getWc3UpkeepInfo(u.owner).mult : 1.0;
                const drop = Math.max(1, Math.round(taken * 0.72 * aiMult * raceHarvestMult * upkeepMult));
                if (node.kind === 'geyser') players[u.owner].gas += drop;
                else {
                  players[u.owner].minerals += drop;
                  if (storyState.active && u.team === 0) storyState.harvestedTotal += drop;
                }
                addFx({ kind: 'ring', x: u.x, y: u.y, r: 4, maxR: 15, life: 0.3, maxLife: 0.3, col: uRace.accent || '#34d399' });
              } else {
                u.cargoType = node.kind === 'geyser' ? 'gas' : 'minerals';
                u.cargoAmt = taken;
                u.order = 'return_cargo';
              }
            }
          }
        } else if (u.order === 'return_cargo') {
          const hatch = findNearestTownHall(u.owner, u.x, u.y);
          if (!hatch) { u.order = 'idle'; continue; }
          const d = dist(u.x, u.y, hatch.x, hatch.y);
          if (d > hatch.radius + u.radius + 8) {
            resolveUnitMovement(u, hatch.x, hatch.y, dt);
          } else {
            const aiMult = u.owner === 0 ? 1.0 : (0.82 + aiProf.skill * 0.34);
            const raceHarvestMult = uRace.stats?.harvestMult || 1.0;
            const upkeepMult = (uRace.universe === 'WC3' && u.cargoType === 'minerals') ? getWc3UpkeepInfo(u.owner).mult : 1.0;
            const drop = Math.max(1, Math.round(u.cargoAmt * aiMult * raceHarvestMult * upkeepMult));
            if (u.cargoType === 'gas') players[u.owner].gas += drop;
            else {
              players[u.owner].minerals += drop;
              if (storyState.active && u.team === 0) storyState.harvestedTotal += drop;
            }
            u.cargoAmt = 0;
            u.cargoType = null;
            u.order = 'harvest';
          }
        }
        continue;
      }

      // Direct Move Order (follows A* mountain-canyon waypoints smoothly!)
      if (u.order === 'move') {
        let tgtX = u.tx;
        let tgtY = u.ty;
        if (u.path && u.path.length > 0) {
          tgtX = u.path[0].x;
          tgtY = u.path[0].y;
          if (dist(u.x, u.y, tgtX, tgtY) <= 38) {
            u.path.shift();
            if (u.path.length > 0) { tgtX = u.path[0].x; tgtY = u.path[0].y; }
            else { tgtX = u.tx; tgtY = u.ty; }
          }
        }
        const arrived = resolveUnitMovement(u, tgtX, tgtY, dt);
        if (arrived && (!u.path || u.path.length === 0)) {
          u.order = 'idle';
          u.idleSec = 0;
        }
        continue;
      }

      // Smart Automatic Worker Routing: Idle Workers automatically go to the most useful location!
      if (u.type === 'drone' && u.order === 'idle' && u.militiaTimer <= 0) {
        if (u.autoWorkCooldown <= 0) {
          u.idleSec = (u.idleSec || 0) + dt;
          if (u.idleSec >= 0.55) {
            u.idleSec = 0;
            // First: if construct-race (Terran/Human/Orc) and an unmanned incomplete friendly building is right nearby, help finish it!
            let helped = false;
            if (uRace.workerBuildMode === 'construct' && !u.isMule) {
              const stalled = buildings.find(
                (b) => !b.dead && b.owner === u.owner && !b.complete && dist(u.x, u.y, b.x, b.y) <= 210 &&
                !units.some((w) => !w.dead && w.order === 'constructing' && w.constructBldgId === b.id)
              );
              if (stalled) {
                u.order = 'constructing';
                u.constructBldgId = stalled.id;
                stalled.builderId = u.id;
                helped = true;
              }
            }
            if (!helped) {
              assignWorkerToBestJob(u, { quiet: true });
            }
          }
        }
        continue;
      }

      // Attack Target Order
      if (u.order === 'attack_target') {
        const foe = getEntityById(u.targetId);
        if (!foe || foe.team === u.team) {
          u.order = 'idle';
          u.targetId = null;
          continue;
        }
        const canHitAir = def.targets === 'both' || def.targets === 'air';
        if (foe.isUnit && getUnitDef(foe.owner, foe.type).flying && !canHitAir) {
          u.order = 'idle';
          u.targetId = null;
          continue;
        }
        const baseRange = (u.siegeMode && def.siegeRange) ? def.siegeRange : def.range;
        const effRange = (foe.isUnit && getUnitDef(foe.owner, foe.type).flying && def.airRange) ? def.airRange : baseRange;
        const d = dist(u.x, u.y, foe.x, foe.y) - foe.radius - u.radius;
        if (d <= effRange) {
          u.vx = 0; u.vy = 0;
          if (u.atkCd <= 0 && (def.dmg > 0 || u.militiaTimer > 0)) performAttack(u, foe);
        } else if (!u.siegeMode) {
          resolveUnitMovement(u, foe.x, foe.y, dt);
        }
        continue;
      }

      // Attack-Move, Patrol, Hold, or Idle Auto-Acquire!
      if (def.dmg > 0 || u.militiaTimer > 0) {
        const baseRange = (u.siegeMode && def.siegeRange) ? def.siegeRange : def.range;
        const acquireR = u.order === 'hold' || u.siegeMode ? Math.max(baseRange, def.airRange || 0) : Math.max(def.vision * 0.92, baseRange + 90);
        const foe = findNearestEnemy(u.team, u.x, u.y, acquireR, u.militiaTimer > 0 ? 'ground' : def.targets);
        if (foe) {
          const effRange = (foe.isUnit && getUnitDef(foe.owner, foe.type).flying && def.airRange) ? def.airRange : baseRange;
          const d = dist(u.x, u.y, foe.x, foe.y) - foe.radius - u.radius;
          if (d <= effRange) {
            u.vx = 0; u.vy = 0;
            if (u.atkCd <= 0) performAttack(u, foe);
          } else if (u.order !== 'hold' && !u.siegeMode) {
            // Keep dedicated Zerg Injecting Queens leashed near their own home Hatchery so idle auto-acquire NEVER lures them off-base!
            let allowChase = true;
            if (u.type === 'queen' && u.injectHatchId && u.order === 'idle') {
              const homeH = buildings.find((hb) => !hb.dead && hb.id === u.injectHatchId);
              if (homeH) {
                const maxLeash = (homeH.radius || 46) + 90;
                if (dist(u.x, u.y, homeH.x, homeH.y) > maxLeash || dist(foe.x, foe.y, homeH.x, homeH.y) > maxLeash + 145) {
                  allowChase = false;
                }
              }
            }
            if (allowChase) resolveUnitMovement(u, foe.x, foe.y, dt);
          }
          continue;
        }
      }

      if (u.order === 'attack_move') {
        let tgtX = u.tx;
        let tgtY = u.ty;
        if (u.path && u.path.length > 0) {
          tgtX = u.path[0].x;
          tgtY = u.path[0].y;
          if (dist(u.x, u.y, tgtX, tgtY) <= 44) {
            u.path.shift();
            if (u.path.length > 0) { tgtX = u.path[0].x; tgtY = u.path[0].y; }
            else { tgtX = u.tx; tgtY = u.ty; }
          }
        }
        const arrived = resolveUnitMovement(u, tgtX, tgtY, dt);
        if (arrived && (!u.path || u.path.length === 0)) u.order = 'idle';
      } else if (u.order === 'patrol') {
        let tgtX = u.tx;
        let tgtY = u.ty;
        if (u.path && u.path.length > 0) {
          tgtX = u.path[0].x;
          tgtY = u.path[0].y;
          if (dist(u.x, u.y, tgtX, tgtY) <= 44) {
            u.path.shift();
            if (u.path.length > 0) { tgtX = u.path[0].x; tgtY = u.path[0].y; }
            else { tgtX = u.tx; tgtY = u.ty; }
          }
        }
        const arrived = resolveUnitMovement(u, tgtX, tgtY, dt);
        if (arrived && (!u.path || u.path.length === 0)) {
          const ox = u.patrolStartX; const oy = u.patrolStartY;
          u.patrolStartX = u.tx; u.patrolStartY = u.ty;
          assignUnitPath(u, ox, oy);
        }
      }
    }

    // Soft Separation & Rock/Building Collision Avoidance (smooth, no trapping!)
    for (let i = 0; i < units.length; i++) {
      const a = units[i];
      if (a.dead || a.type === 'larva' || a.type === 'egg') continue;
      const aFly = getUnitDef(a.owner, a.type).flying;

      for (let j = i + 1; j < units.length; j++) {
        const b = units[j];
        if (b.dead || b.type === 'larva' || b.type === 'egg') continue;
        if (getUnitDef(b.owner, b.type).flying !== aFly) continue;
        const minDist = a.radius + b.radius + 1;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.01 && d2 < minDist * minDist) {
          const d = Math.sqrt(d2);
          const push = (minDist - d) * 0.36;
          const nx = dx / d;
          const ny = dy / d;
          if (!a.siegeMode) { a.x -= nx * push; a.y -= ny * push; }
          if (!b.siegeMode) { b.x += nx * push; b.y += ny * push; }
        }
      }

      if (!aFly) {
        // Slide smoothly around volcanic rocks
        for (const rk of TERRAIN_ROCKS) {
          const minD = rk.r + a.radius + 2;
          const dx = a.x - rk.x;
          const dy = a.y - rk.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0.01 && d2 < minD * minD) {
            const d = Math.sqrt(d2);
            const push = minD - d;
            a.x += (dx / d) * push;
            a.y += (dy / d) * push;
          }
        }
        // Slide gently around buildings (except Workers returning/building/harvesting)
        if (a.type !== 'drone') {
          for (const b of buildings) {
            if (b.dead || b.type === 'creep_tumor') continue;
            const minD = b.radius + a.radius;
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > 0.01 && d2 < minD * minD) {
              const d = Math.sqrt(d2);
              const push = (minD - d) * 0.6;
              a.x += (dx / d) * push;
              a.y += (dy / d) * push;
            }
          }
        }
      }

      a.x = clamp(a.x, a.radius + 8, WORLD_W - a.radius - 8);
      a.y = clamp(a.y, a.radius + 8, WORLD_H - a.radius - 8);
    }
  }

  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      const foe = getEntityById(p.targetId);
      if (foe) { p.tx = foe.x; p.ty = foe.y; }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const d = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (d <= step + 8) {
        if (foe && !foe.dead) {
          applyDamage(foe, p.dmg, p.owner, false, true);
          if (p.slowPct > 0 && foe.isUnit) foe.slowTimer = Math.max(foe.slowTimer || 0, 2.4);
          if (p.manaBurn > 0 && foe.isUnit && foe.maxEnergy > 0) {
            foe.energy = Math.max(0, (foe.energy || 0) - p.manaBurn);
            addFx({ kind: 'text', x: foe.x, y: foe.y - 16, text: `-${p.manaBurn} MP`, col: '#38bdf8', life: 0.7, maxLife: 0.7 });
          }
          // AoE Splash Projectiles (Terran Siege Tank Artillery Shells & Undead Frost Wyrm Breath!)
          if (p.splash > 0) {
            for (const other of units) {
              if (other.dead || other.id === foe.id || other.team === p.team) continue;
              if (p.kind === 'shell' && getUnitDef(other.owner, other.type).flying) continue;
              if (dist(foe.x, foe.y, other.x, other.y) <= p.splash + other.radius) {
                applyDamage(other, p.dmg * 0.65, p.owner, false, true);
                if (p.slowPct > 0) other.slowTimer = Math.max(other.slowTimer || 0, 2.2);
              }
            }
            addFx({ kind: 'acid_boom', x: foe.x, y: foe.y, r: 10, maxR: p.splash, life: 0.42, maxLife: 0.42, col: p.col });
          } else {
            addFx({ kind: 'ring', x: foe.x, y: foe.y, r: 3, maxR: 13, life: 0.18, maxLife: 0.18, col: p.col });
          }
          // Bouncing Projectiles (Mutalisk Glaives, Night Elf Huntress Moon Glaives, Human Gryphon Storm Hammers!)
          if ((p.kind === 'glaive' || p.kind === 'moon_glaive' || p.kind === 'hammer') && p.bouncesLeft > 0 && p.hitIds) {
            p.hitIds.add(foe.id);
            let nextTarget = null;
            let bestD = 125;
            for (const u of units) {
              if (u.dead || u.team === p.team || p.hitIds.has(u.id)) continue;
              const dd = dist(foe.x, foe.y, u.x, u.y);
              if (dd < bestD) { bestD = dd; nextTarget = u; }
            }
            if (nextTarget) {
              p.x = foe.x;
              p.y = foe.y;
              p.targetId = nextTarget.id;
              p.tx = nextTarget.x;
              p.ty = nextTarget.y;
              p.dmg = Math.max(3, p.dmg * 0.55);
              p.bouncesLeft -= 1;
              continue;
            }
          }
        }
        projectiles.splice(i, 1);
      } else {
        p.x += (dx / d) * step;
        p.y += (dy / d) * step;
      }
    }
  }

  function updateWatchtowers(dt) {
    for (const wt of watchtowers) {
      let t0 = 0;
      let t1 = 0;
      for (const u of units) {
        if (u.dead || u.type === 'larva' || u.type === 'egg') continue;
        if (dist(wt.x, wt.y, u.x, u.y) <= wt.captureRadius) {
          if (u.team === 0) t0 += 1;
          else t1 += 1;
        }
      }
      if (t0 > 0 && t1 === 0) wt.ownerTeam = 0;
      else if (t1 > 0 && t0 === 0) wt.ownerTeam = 1;
      else if (t0 === 0 && t1 === 0) wt.ownerTeam = -1;

      if (wt.ownerTeam >= 0) {
        wt.pulse = (wt.pulse + dt * 0.7) % 1;
        // Subtle +2 HP/s Xel'Naga aura regen for controlling team!
        for (const u of units) {
          if (!u.dead && u.team === wt.ownerTeam && u.hp < u.maxHp && dist(wt.x, wt.y, u.x, u.y) <= wt.captureRadius + 40) {
            u.hp = Math.min(u.maxHp, u.hp + 2.2 * dt);
          }
        }
      }
    }
  }

  function findNearestMineral(x, y, maxR = 400) {
    let best = null;
    let bestD = maxR;
    for (const r of resources) {
      if (r.kind !== 'mineral' || r.amount <= 0) continue;
      const d = dist(x, y, r.x, r.y);
      if (d < bestD) { bestD = d; best = r; }
    }
    return best;
  }

  // =========================================================================
  // 10. SMART 2v2 ZERG AI (ALLY + 2 EVIL ZERG RIVALS SCALED BY MMR!)
  // =========================================================================
  function findCreepBuildSpot(owner, hatch, bldgType) {
    const race = players[owner]?.race || p1Race;
    // Protoss tech/production buildings search right around friendly Pylons!
    const anchorList = needsPylonPower(owner, bldgType)
      ? buildings.filter((b) => !b.dead && b.owner === owner && b.complete && b.type === 'supply_depot')
      : [hatch];
    const anchor = anchorList.length ? anchorList[Math.floor(Math.random() * anchorList.length)] : hatch;
    const minR = anchor === hatch ? 98 : 52;
    const maxR = needsPylonPower(owner, bldgType) ? 175 : 155;
    for (let tries = 0; tries < 28; tries++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = minR + Math.random() * maxR;
      const wx = clamp(anchor.x + Math.cos(ang) * rad, 90, WORLD_W - 90);
      const wy = clamp(anchor.y + Math.sin(ang) * rad, 90, WORLD_H - 90);
      const ck = validateBuildingPlacement(owner, bldgType, wx, wy);
      if (ck.ok) return { x: ck.x, y: ck.y };
    }
    return null;
  }

  function updateZergAi(playerIdx, dt, { macroOnly = false } = {}) {
    const p = players[playerIdx];
    const race = p.race;
    const ai = p.ai;
    ai.thinkTimer -= dt;
    ai.waveTimer -= dt;
    if (ai.thinkTimer > 0) return;
    ai.thinkTimer = macroOnly ? 0.36 : Math.max(0.32, aiProf.thinkInterval * (playerIdx === 1 ? 0.85 : 1.0));

    const myHatches = buildings.filter((b) => !b.dead && b.owner === playerIdx && (b.type === 'hatchery' || b.type === 'lair'));
    if (!myHatches.length) return;
    const mainHatch = myHatches[0];

    const myUnits = units.filter((u) => !u.dead && u.owner === playerIdx);
    const myDrones = myUnits.filter((u) => u.type === 'drone' && !u.isMule);
    const myLarva = myUnits.filter((u) => u.type === 'larva');
    const myQueens = myUnits.filter((u) => u.type === 'queen');
    const myArmy = myUnits.filter((u) => getUnitDef(playerIdx, u.type).combat && (u.type !== 'queen' || !race.usesLarva));
    const myBuildings = buildings.filter((b) => !b.dead && b.owner === playerIdx);
    const hasBldg = (t) => myBuildings.some((b) => b.type === t);
    const countBldg = (t) => myBuildings.filter((b) => b.type === t).length;
    const pickBuilder = () => myDrones.find((d) => d.order !== 'build' && d.order !== 'constructing' && d.id !== ai.rushWorkerId)
      || myDrones.find((d) => d.order !== 'build' && d.order !== 'constructing');

    // =========================================================================
    // SPECIALTY AI: PrintF & Gaulzi — ALWAYS Execute Race-Adapted Cannon Rush / Proxy Turret Rush!
    // =========================================================================
    if (ai.isCannonRusher && matchTime >= 4) {
      const enemyTeamR = p.team === 0 ? 1 : 0;
      const enemyGate = enemyTeamR === 0 ? BLUE_TEAM_GATE : RED_TEAM_GATE;
      const enemyHalls = buildings.filter((b) => !b.dead && b.team === enemyTeamR && (b.type === 'hatchery' || b.type === 'lair'));
      const enemyCore = enemyHalls[0] || enemyGate;
      const rushDirAng = Math.atan2(enemyCore.y - enemyGate.y, enemyCore.x - enemyGate.x);

      // Keep a dedicated Proxy Rush Worker alive and marching forward!
      let rushWorker = myDrones.find((d) => d.id === ai.rushWorkerId);
      if (!rushWorker && myDrones.length >= 6) {
        rushWorker = myDrones.find((d) => d.order !== 'build' && d.order !== 'constructing');
        if (rushWorker) ai.rushWorkerId = rushWorker.id;
      }

      // Compute creeping proxy target: starts right outside enemy Main Gate & pushes closer with each proxy turret built!
      const proxyTurrets = myBuildings.filter((b) => (b.type === 'spine_crawler' || b.type === 'spore_crawler') && dist(b.x, b.y, enemyGate.x, enemyGate.y) < 1150);
      const creepStep = Math.min(4, proxyTurrets.length);
      const stagingDistFromGate = Math.max(-240, 290 - creepStep * 125); // Negative = pushes INSIDE enemy gate toward their Main!
      const proxyX = clamp(enemyGate.x - Math.cos(rushDirAng) * stagingDistFromGate, 180, WORLD_W - 180);
      const proxyY = clamp(enemyGate.y - Math.sin(rushDirAng) * stagingDistFromGate, 180, WORLD_H - 180);

      const findProxySpot = (bldgType, cx, cy, minR = 44, maxR = 230) => {
        for (let tries = 0; tries < 32; tries++) {
          const ang = Math.random() * Math.PI * 2;
          const rad = minR + Math.random() * maxR;
          const wx = clamp(cx + Math.cos(ang) * rad, 95, WORLD_W - 95);
          const wy = clamp(cy + Math.sin(ang) * rad, 95, WORLD_H - 95);
          const ck = validateBuildingPlacement(playerIdx, bldgType, wx, wy);
          if (ck.ok) return { x: ck.x, y: ck.y };
        }
        return null;
      };

      // Step 1: Ensure prerequisite (Spawning Pool / Barracks / Gateway / Crypt) asap!
      if (!hasBldg('spawning_pool') && p.minerals >= (race.universe === 'WC3' ? 160 : 200)) {
        const homeBuilder = pickBuilder();
        const spot = homeBuilder && findCreepBuildSpot(playerIdx, mainHatch, 'spawning_pool');
        if (homeBuilder && spot) orderDroneToBuild(playerIdx, homeBuilder, 'spawning_pool', spot.x, spot.y, true);
      }

      if (rushWorker && rushWorker.order !== 'build' && rushWorker.order !== 'constructing') {
        const dToProxy = dist(rushWorker.x, rushWorker.y, proxyX, proxyY);
        if (dToProxy > 380) {
          // March proxy probe/worker straight toward enemy gate!
          rushWorker.order = 'move';
          assignUnitPath(rushWorker, proxyX, proxyY);
        } else {
          // Arrived in proxy zone — deploy race-specific forward turret infrastructure!
          const proxyPylons = myBuildings.filter((b) => b.type === 'supply_depot' && dist(b.x, b.y, enemyGate.x, enemyGate.y) < 1150);
          const proxyHatches = myBuildings.filter((b) => (b.type === 'hatchery' || b.type === 'lair') && dist(b.x, b.y, enemyGate.x, enemyGate.y) < 1150);
          const builtProxyTurrets = proxyTurrets.length;
          const maxProxyTurrets = Math.min(9, 4 + Math.floor(matchTime / 45));

          if (race.needsPowerField) {
            // PROTOSS (PrintF / Gaulzi Classic!): Proxy Pylon -> Photon Cannons + Shield Batteries!
            const completeProxyPylon = proxyPylons.find((b) => b.complete);
            const needMorePylon = proxyPylons.length === 0 || (proxyPylons.length < 3 && builtProxyTurrets >= proxyPylons.length * 3);
            if (needMorePylon && p.minerals >= getBldgDef(playerIdx, 'supply_depot').min) {
              const spot = findProxySpot('supply_depot', proxyX, proxyY, 30, 200);
              if (spot) orderDroneToBuild(playerIdx, rushWorker, 'supply_depot', spot.x, spot.y, true);
            } else if (completeProxyPylon && hasTech(playerIdx, 'spawning_pool') && builtProxyTurrets < maxProxyTurrets) {
              const buildBattery = builtProxyTurrets >= 2 && builtProxyTurrets % 3 === 2;
              const bType = buildBattery ? 'spore_crawler' : 'spine_crawler';
              const cost = getBldgDef(playerIdx, bType).min;
              if (p.minerals >= cost) {
                const spot = findProxySpot(bType, completeProxyPylon.x, completeProxyPylon.y, 44, (race.powerFieldRadius || 235) - 28);
                if (spot) orderDroneToBuild(playerIdx, rushWorker, bType, spot.x, spot.y, true);
              }
            }
          } else if (race.needsCreep) {
            // ZERG / UNDEAD: Drop a Proxy Hatchery / Necropolis near enemy gate for Creep/Blight, then flood Spine Crawlers / Spirit Towers!
            const completeProxyBase = proxyHatches.find((b) => b.complete);
            if (proxyHatches.length === 0 && p.minerals >= getBldgDef(playerIdx, 'hatchery').min) {
              const spot = findProxySpot('hatchery', proxyX, proxyY, 40, 240);
              if (spot) orderDroneToBuild(playerIdx, rushWorker, 'hatchery', spot.x, spot.y, true);
            } else if (completeProxyBase && hasTech(playerIdx, 'spawning_pool') && builtProxyTurrets < maxProxyTurrets) {
              const bType = builtProxyTurrets % 3 === 2 ? 'spore_crawler' : 'spine_crawler';
              if (p.minerals >= getBldgDef(playerIdx, bType).min) {
                const spot = findProxySpot(bType, completeProxyBase.x, completeProxyBase.y, 56, 210);
                if (spot) orderDroneToBuild(playerIdx, rushWorker, bType, spot.x, spot.y, true);
              }
            }
          } else {
            // TERRAN / HUMAN / ORC / NIGHT ELF: Build Proxy Bunkers / Guard Towers / Watch Towers / Burrows / Ancient Protectors directly!
            if (hasTech(playerIdx, 'spawning_pool') && builtProxyTurrets < maxProxyTurrets) {
              const buildAlt = builtProxyTurrets >= 2 && builtProxyTurrets % 3 === 2;
              const bType = race.id === 'orc' && buildAlt ? 'supply_depot' : buildAlt ? 'spore_crawler' : 'spine_crawler';
              const cost = getBldgDef(playerIdx, bType).min;
              if (p.minerals >= cost) {
                const spot = findProxySpot(bType, proxyX, proxyY, 34, 240);
                if (spot) orderDroneToBuild(playerIdx, rushWorker, bType, spot.x, spot.y, true);
              }
            }
          }
        }
      }
    }

    // 1. Keep idle workers smartly balanced across Minerals/Gold & Gas/Lumber!
    const myExtractors = myBuildings.filter((b) => b.type === 'extractor' && b.complete);
    let gasWorkers = myDrones.filter((d) => {
      const r = getResourceById(d.harvestNodeId);
      return r && r.kind === 'geyser';
    }).length;
    for (const d of myDrones) {
      if (d.order === 'idle') assignWorkerToBestJob(d, { preferBase: mainHatch });
    }
    if (myExtractors.length && gasWorkers < myExtractors.length * 2 && myDrones.length >= 10) {
      const freeD = myDrones.find((d) => d.order === 'harvest' && getResourceById(d.harvestNodeId)?.kind === 'mineral');
      if (freeD) {
        freeD.order = 'harvest';
        freeD.harvestNodeId = myExtractors[0].geyserId;
      }
    }

    // 2. Race-Specific Macro Abilities!
    if (race.usesLarva) {
      // Dedicated per-base Zerg Queen Auto-Inject & local Creep Tumor placement runs automatically
      // inside updateSimulation via each Queen's bound `injectHatchId` (so Queens NEVER wander between bases!).
      // Here we only trigger zero-movement defensive Transfuse if a nearby friendly unit/Hatchery is badly wounded!
      for (const q of myQueens) {
        if (q.order === 'idle' && (q.energy || 0) >= 50) {
          const woundedNear =
            myHatches.find((h) => h.complete && h.hp < h.maxHp * 0.65 && dist(q.x, q.y, h.x, h.y) <= 170) ||
            myUnits.find((a) => a.id !== q.id && a.hp < a.maxHp * 0.55 && a.maxHp >= 120 && dist(q.x, q.y, a.x, a.y) <= 165);
          if (woundedNear) {
            executeQueenAbility(q, 'transfuse', woundedNear.x, woundedNear.y, woundedNear, true);
          }
        }
      }
    } else {
      // Non-Zerg Town Hall Macro Abilities (MULE, Chrono Boost, War Drums, Nature's Blessing, Raise Dead!)
      const readyBase = myHatches.find((h) => h.complete && (h.energy || 0) >= 50);
      if (readyBase) {
        if (race.id === 'terran') {
          executeTownHallAbility(playerIdx, [readyBase], 'mule', readyBase.x, readyBase.y, null, true);
        } else if (race.id === 'protoss') {
          const busy = myBuildings.find((b) => b.complete && b.queue.length > 0 && (b.chronoTimer || 0) <= 0);
          if (busy) executeTownHallAbility(playerIdx, [readyBase], 'chrono', busy.x, busy.y, busy, true);
        } else if (race.id === 'undead' && matchTime > 45) {
          executeTownHallAbility(playerIdx, [readyBase], 'raise_dead', readyBase.x, readyBase.y, null, true);
        } else if (race.id === 'orc' && animT - ai.lastUnderAttack < 8) {
          executeTownHallAbility(playerIdx, [readyBase], 'war_drums', readyBase.x, readyBase.y, null, true);
        } else if (race.id === 'human' && animT - ai.lastUnderAttack < 8 && myArmy.length < 4) {
          executeTownHallAbility(playerIdx, [readyBase], 'call_to_arms', readyBase.x, readyBase.y, null, true);
        } else if (race.id === 'nightelf' && myArmy.some((u) => u.hp < u.maxHp * 0.7 && dist(u.x, u.y, readyBase.x, readyBase.y) < 320)) {
          executeTownHallAbility(playerIdx, [readyBase], 'natures_blessing', readyBase.x, readyBase.y, null, true);
        }
      }

      // Non-Zerg AI Combat Abilities (Stimpack, Siege Mode, Psi Storm, Blizzard, Bloodlust, Starfall, Death Coil, Ensnare, Raise Dead!)
      // Plus Protoss AI auto-Warp-Gate transform, Terran AI Add-Ons, and Orc AI Burrow Battle Stations!
      if (race.id === 'protoss' && (p.upgrades.ling_speed || 0) > 0) {
        const plainGates = myBuildings.filter((b) => b.complete && b.type === 'spawning_pool' && !b.isWarpGate);
        if (plainGates.length) transformGatewaysToWarpGates(playerIdx, plainGates, true);
        const readyWarp = myBuildings.filter((b) => b.complete && b.isWarpGate && (b.warpCd || 0) <= 0);
        const myPylons = myBuildings.filter((b) => b.complete && b.type === 'supply_depot');
        if (readyWarp.length && myPylons.length && p.minerals >= 125) {
          const fwdPylon = myPylons[myPylons.length - 1];
          const wType = hasTech(playerIdx, 'roach_warren') && p.gas >= 50 && Math.random() < 0.55 ? 'roach' : 'zergling';
          warpInUnitAtPylonField(playerIdx, readyWarp, wType, fwdPylon.x + (Math.random() - 0.5) * 90, fwdPylon.y + (Math.random() - 0.5) * 90, true);
        }
      } else if (race.id === 'terran' && matchTime > 50 && p.minerals >= 120 && p.gas >= 60) {
        const bareProd = myBuildings.find((b) => b.complete && !b.lifted && !b.addon && isTerranAddonBldg(playerIdx, b.type));
        if (bareProd) {
          const wantTech = bareProd.type === 'hydralisk_den' || myBuildings.some((b) => b.addon === 'reactor');
          buildTerranAddon(playerIdx, [bareProd], wantTech ? 'tech_lab' : 'reactor', true);
        }
      } else if (race.id === 'orc') {
        const burrows = myBuildings.filter((b) => b.complete && b.type === 'supply_depot');
        if (animT - ai.lastUnderAttack < 8 && burrows.some((b) => (b.garrisonedPeons?.length || 0) < 2)) {
          garrisonOrcBurrows(playerIdx, burrows, myDrones, true);
        } else if (animT - ai.lastUnderAttack > 14 && burrows.some((b) => (b.garrisonedPeons?.length || 0) > 0)) {
          unloadOrcBurrows(playerIdx, burrows);
        }
      }
      if (!macroOnly) {
      for (const u of myArmy) {
        const udef = getUnitDef(playerIdx, u.type);
        const foe = findNearestEnemy(p.team, u.x, u.y, 260, 'both');
        if (!foe) {
          if (u.siegeMode && !findNearestEnemy(p.team, u.x, u.y, 350, 'ground')) u.siegeMode = false;
          continue;
        }
        if (udef.canStim && (u.stimTimer || 0) <= 0 && u.hp > 28) {
          executeUnitActiveAbility([u], 'stimpack', foe.x, foe.y, foe, true);
        } else if (udef.canEnsnare && (u.blinkCd || 0) <= 0 && !foe.isBuilding) {
          executeUnitActiveAbility([u], 'ensnare', foe.x, foe.y, foe, true);
        } else if (udef.canRaiseDead && (u.energy || 0) >= 35 && corpses.some((c) => dist(u.x, u.y, c.x, c.y) <= 250)) {
          executeUnitActiveAbility([u], 'necro_raise_dead', u.x, u.y, null, true);
        } else if (udef.canSiege && !u.siegeMode && dist(u.x, u.y, foe.x, foe.y) < 305) {
          u.siegeMode = true; u.order = 'hold';
        } else if (u.type === 'queen' && (u.energy || 0) >= 50) {
          if (race.id === 'protoss') executeUnitActiveAbility([u], 'psi_storm', foe.x, foe.y, foe, true);
          else if (race.id === 'human') executeUnitActiveAbility([u], 'blizzard', foe.x, foe.y, foe, true);
          else if (race.id === 'orc') executeUnitActiveAbility([u], 'bloodlust', u.x, u.y, null, true);
          else if (race.id === 'nightelf') executeUnitActiveAbility([u], 'starfall', u.x, u.y, null, true);
          else if (race.id === 'undead') executeUnitActiveAbility([u], 'death_coil', foe.x, foe.y, foe, true);
        } else if (u.type === 'hero2' && (u.energy || 0) >= 45) {
          if (race.id === 'human') {
            if ((u.energy || 0) >= 60 && (u.avatarTimer || 0) <= 0 && u.hp < u.maxHp * 0.72) executeUnitActiveAbility([u], 'avatar', u.x, u.y, null, true);
            else executeUnitActiveAbility([u], 'thunder_clap', u.x, u.y, null, true);
          } else if (race.id === 'orc') {
            if ((u.energy || 0) >= 55 && dist(u.x, u.y, foe.x, foe.y) < 120) executeUnitActiveAbility([u], 'bladestorm', u.x, u.y, null, true);
            else executeUnitActiveAbility([u], 'wind_walk', u.x, u.y, null, true);
          } else if (race.id === 'nightelf') {
            if ((u.energy || 0) >= 60 && (u.metaTimer || 0) <= 0) executeUnitActiveAbility([u], 'metamorphosis', u.x, u.y, null, true);
            else executeUnitActiveAbility([u], 'immolation_nova', u.x, u.y, null, true);
          } else if (race.id === 'undead') {
            executeUnitActiveAbility([u], 'frost_nova', foe.x, foe.y, foe, true);
          }
        }
      }
      }
    }

    // 3. Supply Production (Zerg morphs Overlords; ALL OTHER RACES build Supply Depots/Pylons/Farms/Burrows/Moon Wells/Ziggurats!)
    if (race.usesLarva) {
      const eggsMakingOverlord = myUnits.filter((u) => u.type === 'egg' && u.morphTo === 'overlord').length;
      if (p.supplyCap < MAX_SUPPLY_CAP && p.supplyUsed + 3 >= p.supplyCap && eggsMakingOverlord === 0 && myLarva.length) {
        morphLarvaInto(playerIdx, myLarva, 'overlord', true);
        return;
      }
    } else {
      const buildingSupply = myBuildings.some((b) => b.type === 'supply_depot' && !b.complete)
        || myDrones.some((d) => d.order === 'build' && d.buildSpec?.bldgType === 'supply_depot');
      const supCost = getBldgDef(playerIdx, 'supply_depot').min;
      const needPylon = race.needsPowerField && countBldg('supply_depot') === 0;
      if ((needPylon || (p.supplyCap < MAX_SUPPLY_CAP && p.supplyUsed + 4 >= p.supplyCap)) && !buildingSupply && p.minerals >= supCost) {
        const d = pickBuilder();
        const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'supply_depot');
        if (d && spot) {
          orderDroneToBuild(playerIdx, d, 'supply_depot', spot.x, spot.y, true);
          return;
        }
      }
    }

    // 4. Tech Tree, Extra Production Buildings & Natural Expansion Progression!
    const targetDrones = Math.min(26, 13 + myHatches.length * 6);

    if (!hasBldg('altar') && (macroOnly ? matchTime > 6 : (race.universe === 'WC3' || matchTime > 36)) && p.minerals >= 180 && p.gas >= 50) {
      // Build the Race's Hero Altar / Hero Command to summon Legendary Heroes (ALL 7 SC2 & WC3 Races!)
      const d = pickBuilder();
      const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'altar');
      if (d && spot) orderDroneToBuild(playerIdx, d, 'altar', spot.x, spot.y, true);
    } else if (!hasBldg('spawning_pool') && p.minerals >= (race.universe === 'WC3' ? 160 : 200)) {
      const d = pickBuilder();
      const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'spawning_pool');
      if (d && spot) orderDroneToBuild(playerIdx, d, 'spawning_pool', spot.x, spot.y, true);
    } else if (hasBldg('spawning_pool') && myExtractors.length === 0 && p.minerals >= 25 && matchTime > 16) {
      const geyser = resources.find((r) => r.kind === 'geyser' && !r.extractorId && dist(r.x, r.y, mainHatch.x, mainHatch.y) < 220);
      const d = pickBuilder();
      if (d && geyser) orderDroneToBuild(playerIdx, d, 'extractor', geyser.x, geyser.y, true);
    } else if (!race.usesLarva && countBldg('spawning_pool') < 2 && matchTime > 42 && p.minerals >= 260) {
      // Non-Zerg AI builds a 2nd Barracks/Gateway/Crypt/Ancient of War for strong macro production!
      const d = pickBuilder();
      const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'spawning_pool');
      if (d && spot) orderDroneToBuild(playerIdx, d, 'spawning_pool', spot.x, spot.y, true);
    } else if (!ai.expanded && matchTime > (85 - aiProf.skill * 30) && p.minerals >= 300) {
      const nat = BASE_SITES.find((s) => s.naturalFor === playerIdx);
      const d = pickBuilder();
      if (d && nat && validateBuildingPlacement(playerIdx, 'hatchery', nat.x, nat.y).ok) {
        if (orderDroneToBuild(playerIdx, d, 'hatchery', nat.x, nat.y, true)) ai.expanded = true;
      }
    } else if (ai.expanded && !ai.thirdExpanded && matchTime > (185 - aiProf.skill * 40) && p.minerals >= 320) {
      const third = BASE_SITES.find((s) => s.thirdFor === playerIdx);
      const d = pickBuilder();
      if (d && third && validateBuildingPlacement(playerIdx, 'hatchery', third.x, third.y).ok) {
        if (orderDroneToBuild(playerIdx, d, 'hatchery', third.x, third.y, true)) ai.thirdExpanded = true;
      }
    } else if (hasTech(playerIdx, 'spawning_pool')) {
      if (myExtractors.length < 2 && matchTime > 70 && p.minerals >= 25) {
        const geyser = resources.find((r) => r.kind === 'geyser' && !r.extractorId && dist(r.x, r.y, mainHatch.x, mainHatch.y) < 260);
        const d = pickBuilder();
        if (d && geyser) orderDroneToBuild(playerIdx, d, 'extractor', geyser.x, geyser.y, true);
      }
      const queuedQueens = myHatches.reduce(
        (n, h) => n + h.queue.filter((j) => j.kind === 'unit' && j.unitType === 'queen').length,
        0
      );
      if (race.usesLarva && (myQueens.length + queuedQueens) < myHatches.length && p.minerals >= 150) {
        queueQueenAtHatchery(playerIdx, myHatches, true);
      }
      if (!p.upgrades.ling_speed && !p.researching.ling_speed && p.minerals >= 100 && p.gas >= 100) {
        const speedHosts = race.usesLarva ? myHatches : myBuildings.filter((b) => b.type === 'spawning_pool' && b.complete);
        if (speedHosts.length) startUpgrade(playerIdx, speedHosts, 'ling_speed', true);
      }

      // Tech progression works seamlessly for Zerg, Terran, Protoss & all 4 WC3 races!
      const needTier2 = race.universe === 'WC3' || race.usesLarva;
      if (!hasBldg('roach_warren') && p.minerals >= 150) {
        const d = pickBuilder(); const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'roach_warren');
        if (d && spot) orderDroneToBuild(playerIdx, d, 'roach_warren', spot.x, spot.y, true);
      } else if (!hasBldg('evolution_chamber') && matchTime > 60 && p.minerals >= 75) {
        const d = pickBuilder(); const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'evolution_chamber');
        if (d && spot) orderDroneToBuild(playerIdx, d, 'evolution_chamber', spot.x, spot.y, true);
      } else if (needTier2 && !hasTech(playerIdx, 'lair') && matchTime > 78 && p.minerals >= 150 && p.gas >= 100) {
        startLairMorph(playerIdx, myHatches, true);
      } else if (hasTech(playerIdx, getBldgDef(playerIdx, 'hydralisk_den').req) && !hasBldg('hydralisk_den') && p.minerals >= 100 && p.gas >= 100) {
        const d = pickBuilder(); const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'hydralisk_den');
        if (d && spot) orderDroneToBuild(playerIdx, d, 'hydralisk_den', spot.x, spot.y, true);
      } else if (hasTech(playerIdx, getBldgDef(playerIdx, 'spire').req) && !hasBldg('spire') && matchTime > 105 && p.minerals >= 200 && p.gas >= 200) {
        const d = pickBuilder(); const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'spire');
        if (d && spot) orderDroneToBuild(playerIdx, d, 'spire', spot.x, spot.y, true);
      } else if (hasTech(playerIdx, getBldgDef(playerIdx, 'ultralisk_cavern').req) && !hasBldg('ultralisk_cavern') && matchTime > 150 && p.minerals >= 150 && p.gas >= 200) {
        const d = pickBuilder(); const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'ultralisk_cavern');
        if (d && spot) orderDroneToBuild(playerIdx, d, 'ultralisk_cavern', spot.x, spot.y, true);
      }

      if (countBldg('spine_crawler') < 1 && matchTime > 55 && p.minerals >= 120) {
        const d = pickBuilder();
        const spot = d && findCreepBuildSpot(playerIdx, mainHatch, 'spine_crawler');
        if (d && spot) orderDroneToBuild(playerIdx, d, 'spine_crawler', spot.x, spot.y, true);
      }
      const evos = myBuildings.filter((b) => b.type === 'evolution_chamber' && b.complete);
      if (evos.length && p.minerals >= 180 && p.gas >= 150) {
        if ((p.upgrades.missile || 0) < 2) startUpgrade(playerIdx, evos, 'missile', true);
        else if ((p.upgrades.carapace || 0) < 2) startUpgrade(playerIdx, evos, 'carapace', true);
      }
    }

    // 5. Train Workers & Army (Zerg via Larva; Non-Zerg directly from Town Halls & Production Buildings!)
    if (race.usesLarva) {
      if (myLarva.length) {
        if (myDrones.length < targetDrones && (myDrones.length < 14 || Math.random() < 0.35)) {
          morphLarvaInto(playerIdx, myLarva, 'drone', true);
        } else if (hasTech(playerIdx, 'ultralisk_cavern') && p.minerals >= 300 && p.gas >= 200 && Math.random() < 0.4) {
          morphLarvaInto(playerIdx, myLarva, 'ultralisk', true);
        } else if (hasTech(playerIdx, 'spire') && p.minerals >= 100 && p.gas >= 100 && Math.random() < 0.52) {
          morphLarvaInto(playerIdx, myLarva, 'mutalisk', true);
        } else if (hasTech(playerIdx, 'hydralisk_den') && p.minerals >= 100 && p.gas >= 50 && Math.random() < 0.5) {
          morphLarvaInto(playerIdx, myLarva, 'hydralisk', true);
        } else if (hasTech(playerIdx, 'roach_warren') && p.minerals >= 75 && p.gas >= 25 && Math.random() < 0.65) {
          morphLarvaInto(playerIdx, myLarva, 'roach', true);
        } else if (hasTech(playerIdx, 'spawning_pool') && p.minerals >= 50) {
          morphLarvaInto(playerIdx, myLarva, 'zergling', true);
        }
      }
      if (hasTech(playerIdx, 'baneling_nest') && p.minerals >= 50 && p.gas >= 40) {
        const myLings = myArmy.filter((u) => u.type === 'zergling');
        const myBanes = myArmy.filter((u) => u.type === 'baneling');
        if (myLings.length >= 6 && myBanes.length < Math.min(8, Math.floor(myLings.length * 0.35))) {
          morphZerglingToBaneling(playerIdx, myLings, true);
        }
      }
      // Zerg AI summons its 3 Race Heroes at the Brood Hero Shrine (fallen Heroes auto-revive FREE automatically!)
      const zAltar = myBuildings.find((b) => b.complete && b.type === 'altar' && b.queue.length < 2);
      if (zAltar) {
        const squad = playerHeroSquads[playerIdx] || [];
        const pickHero = squad.find((hid) => {
          const ud = getUnitDef(playerIdx, hid);
          const aliveOrQ = units.some((u) => !u.dead && u.owner === playerIdx && u.type === hid)
            || zAltar.queue.some((q) => q.kind === 'unit' && q.unitType === hid)
            || Boolean(p.deadHeroes?.[hid]);
          if (aliveOrQ) return false;
          return p.minerals >= (ud.min || 210) && p.gas >= (ud.gas || 75);
        });
        if (pickHero) queueUnitAtProductionBuildings(playerIdx, [zAltar], pickHero, true);
      }
    } else {
      // Non-Zerg Direct Building Production!
      const idleHatches = myHatches.filter((h) => h.complete && h.queue.length < 2);
      if (myDrones.length < targetDrones && idleHatches.length && p.minerals >= 50) {
        queueUnitAtProductionBuildings(playerIdx, idleHatches, 'drone', true);
      }
      // Pump army & Legendary Race Heroes (ALL 7 RACES!) from every completed idle production structure!
      const prodBldgs = myBuildings.filter((b) => b.complete && !getBldgDef(playerIdx, b.type).isTownHall && isProductionBuildingForRace(playerIdx, b.type) && b.queue.length < 2);
      for (const pb of prodBldgs) {
        const roster = pb.type === 'altar' ? (playerHeroSquads[playerIdx] || []) : (race.productionMap?.[pb.type] || []);
        const candidates = roster.filter((ut) => {
          const ud = getUnitDef(playerIdx, ut);
          if (ud.req && !hasTech(playerIdx, ud.req)) return false;
          if (ud.isHero) {
            const aliveOrQ = units.some((u) => !u.dead && u.owner === playerIdx && u.type === ut)
              || myBuildings.some((mb) => mb.queue.some((q) => q.kind === 'unit' && q.unitType === ut))
              || Boolean(p.deadHeroes?.[ut]);
            if (aliveOrQ) return false;
            return p.minerals >= (ud.min || 210) && p.gas >= (ud.gas || 75);
          }
          if (ut === 'queen' && myQueens.length >= 2) return false;
          return p.minerals >= (ud.min || 0) && p.gas >= (ud.gas || 0);
        });
        if (!candidates.length) continue;
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        queueUnitAtProductionBuildings(playerIdx, [pb], pick, true);
      }
    }
    if (macroOnly) {
      // Auto-Base Action Commander Mode: 100% automated economy/base/production/altar/hero-revive!
      // Newly trained reinforcements rally automatically to join Player 1's active Hero & Frontline Army!
      const leadHero = units.find((u) => !u.dead && u.owner === 0 && u.id === activeHeroId)
        || myArmy.find((u) => u.isHero)
        || myArmy.find((u) => dist(u.x, u.y, mainHatch.x, mainHatch.y) > 280);
      if (leadHero) {
        for (const u of myArmy) {
          if (u.order === 'idle' && !u.isHero && dist(u.x, u.y, mainHatch.x, mainHatch.y) < 340 && dist(u.x, u.y, leadHero.x, leadHero.y) > 220) {
            u.order = 'attack_move';
            assignUnitPath(u, leadHero.x + (Math.random() - 0.5) * 90, leadHero.y + (Math.random() - 0.5) * 90);
          }
        }
      }
      return;
    }

    // AI Custom Heroes actively cast their signature spells in battle!
    for (const ah of myArmy) {
      if (!isRtsCustomHeroId(ah.type) || (ah.energy || 0) < 48) continue;
      const foeNear = findNearestEnemy(p.team, ah.x, ah.y, 260, 'both');
      if (foeNear) {
        executeUnitActiveAbility([ah], Math.random() < 0.55 ? 'hero_skill1' : 'hero_skill2', foeNear.x, foeNear.y, foeNear, true);
        break;
      }
    }

    // 6. Tactical Army Control (Defend Base, Obey Player Ally Pings, Coordinated 2v2 Waves!)
    const enemyTeam = p.team === 0 ? 1 : 0;
    const waveSize = Math.round(7 + aiProf.skill * 7);

    // Priority A: Defend own or teammate Base under attack!
    if (animT - ai.lastUnderAttack < 8 && ai.defendX != null && myArmy.length >= 2) {
      for (const u of myArmy) {
        if (u.order === 'idle' || dist(u.x, u.y, ai.defendX, ai.defendY) > 260) {
          u.order = 'attack_move';
          assignUnitPath(u, ai.defendX, ai.defendY);
        }
      }
      return;
    }

    // Priority B: Ally obeys Player's Tactical Ping Buttons!
    if (playerIdx === 1 && animT < allyOrder.until && myArmy.length >= 2) {
      if (allyOrder.mode === 'defend') {
        const pHatch = buildings.find((b) => !b.dead && b.owner === 0 && (b.type === 'hatchery' || b.type === 'lair')) || mainHatch;
        for (const u of myArmy) {
          u.order = 'attack_move';
          assignUnitPath(u, pHatch.x + 110, pHatch.y - 80);
        }
        return;
      } else if (allyOrder.mode === 'attack') {
        const foeBase = buildings.find((b) => !b.dead && b.team === 1 && (b.type === 'hatchery' || b.type === 'lair'))
          || buildings.find((b) => !b.dead && b.team === 1);
        if (foeBase) {
          for (const u of myArmy) {
            u.order = 'attack_move';
            assignUnitPath(u, foeBase.x, foeBase.y);
          }
          return;
        }
      }
    }

    // Priority C: Launch coordinated 2v2 Attack Wave (navigates through the 3 mountain canyon passes!)
    if (ai.waveTimer <= 0 && myArmy.length >= waveSize) {
      ai.waveTimer = Math.max(24, 42 - aiProf.skill * 14);
      const targets = buildings.filter((b) => !b.dead && b.team === enemyTeam && (b.type === 'hatchery' || b.type === 'lair'));
      const chosen = targets.length
        ? targets.sort((a, b) => dist(mainHatch.x, mainHatch.y, a.x, a.y) - dist(mainHatch.x, mainHatch.y, b.x, b.y))[0]
        : buildings.find((b) => !b.dead && b.team === enemyTeam);
      if (chosen) {
        for (const u of myArmy) {
          u.order = 'attack_move';
          assignUnitPath(u, chosen.x + (Math.random() - 0.5) * 90, chosen.y + (Math.random() - 0.5) * 90);
        }
        if (playerIdx === 1) {
          showBanner(`💛 ${allyName} is marching through the passes for a coordinated push!`, false, '#fbbf24');
        }
      }
    } else if (myArmy.length >= 4 && myArmy.length < waveSize) {
      // Rally right outside our team's Shared Main Gate to guard the choke & send Heroes to farm Jungle Creeps!
      const rallySpot = p.team === 0
        ? { x: BLUE_TEAM_GATE.x + 190, y: BLUE_TEAM_GATE.y - 165 }
        : { x: RED_TEAM_GATE.x - 190, y: RED_TEAM_GATE.y + 165 };
      const liveNearCamp = creepCamps.find((c) => c.respawnLeft <= 0 && dist(c.x, c.y, rallySpot.x, rallySpot.y) < 1450);
      for (const u of myArmy) {
        if (u.order === 'idle') {
          if (u.isHero && liveNearCamp && u.hp > u.maxHp * 0.55) {
            u.order = 'attack_move';
            assignUnitPath(u, liveNearCamp.x, liveNearCamp.y);
          } else if (dist(u.x, u.y, rallySpot.x, rallySpot.y) > 260) {
            u.order = 'attack_move';
            assignUnitPath(u, rallySpot.x + (Math.random() - 0.5) * 110, rallySpot.y + (Math.random() - 0.5) * 110);
          }
        }
      }
    }
  }

  // =========================================================================
  // 11. AUTHENTIC 7-RACE 5×3 GRID COMMAND CARD SPEC BUILDER
  // =========================================================================
  function getCommandCardSlots() {
    const slots = new Array(15).fill(null);
    const sel = getSelectedEntities();
    if (!sel.length) {
      const baseHint = p1Race.usesLarva ? '[4] Hatchery → [Q] Larva' : `[4] ${bInfo(0, 'hatchery').short} → [Q] ${uInfo(0, 'drone').name} · [5] Prod`;
      return { title: 'No Selection', subtitle: `Drag-box units or press ${baseHint} · [F1] Idle · [F2] Army`, slots, sel };
    }

    const sub = getActiveSubgroup(sel);
    if (!sub) return { title: 'No Selection', subtitle: '', slots, sel };

    const items = sub.items;
    const p = players[0];

    // Helper for standard Combat Unit top row (Q Move, W Stop, E Hold, R Patrol, T Attack-Move)
    const addCombatTopRow = (canAttack = true) => {
      slots[0] = { key: 'q', icon: '➡️', label: 'Move', desc: 'Move selected units [Q + Left-Click]', active: commandMode === 'move', run: () => { commandMode = 'move'; } };
      slots[1] = { key: 'w', icon: '✋', label: 'Stop', desc: 'Stop all current actions [W]', run: () => { issueGroupOrder(sel, 'stop', 0, 0); commandMode = null; } };
      slots[2] = { key: 'e', icon: '🛡️', label: 'Hold', desc: 'Hold Position & fight in range [E]', run: () => { issueGroupOrder(sel, 'hold', 0, 0); commandMode = null; } };
      slots[3] = { key: 'r', icon: '🔁', label: 'Patrol', desc: 'Patrol back & forth [R + Left-Click]', active: commandMode === 'patrol', run: () => { commandMode = 'patrol'; } };
      if (canAttack) {
        slots[4] = { key: 't', icon: '⚔️', label: 'A-Move', desc: 'Attack-Move to target [T or A + Left-Click]', active: commandMode === 'attack', run: () => { commandMode = 'attack'; } };
      }
    };

    // Helper to format resource costs authentically per universe (SC2: Minerals/Gas vs WC3: Gold/Lumber!)
    const isWc3P1 = p1Race.universe === 'WC3';
    const fmtCost = (min, gas) => {
      if (isWc3P1) return gas ? `${min}g ${gas}w` : `${min}g`;
      return gas ? `${min}/${gas}` : `${min}m`;
    };
    const fmtCostLong = (min, gas) => {
      if (isWc3P1) return `${min} Gold${gas ? `, ${gas} Lumber` : ''}`;
      return `${min}m${gas ? `, ${gas}g` : ''}`;
    };

    // Helper for Direct Production / Hero Altar Summon & Revival (ALL 7 SC2 & WC3 RACES!)
    const addTrainSlot = (slotIdx, key, uType, hostList) => {
      const d = getUnitDef(0, uType);
      const ri = uInfo(0, uType);
      const lockedByTech = d.req && !hasTech(0, d.req);
      const isHeroBtn = Boolean(d.isHero) && (isWc3P1 || isRtsCustomHeroId(uType));
      const aliveHero = isHeroBtn ? units.find((u) => !u.dead && u.owner === 0 && u.type === uType) : null;
      const queuedHero = isHeroBtn ? buildings.some((b) => !b.dead && b.owner === 0 && b.queue.some((q) => q.kind === 'unit' && q.unitType === uType)) : false;
      const deadHero = isHeroBtn ? players[0]?.deadHeroes?.[uType] || null : null;
      const reviveSecs = deadHero ? Math.max(1, Math.ceil(deadHero.reviveLeft || 1)) : 0;
      const minC = d.min || 0;
      const gasC = d.gas || 0;
      const costStr = aliveHero ? `Lv ${aliveHero.heroLevel || 1} ✓` : deadHero ? `⏳ ${reviveSecs}s` : queuedHero ? 'Summon…' : fmtCost(minC, gasC);
      const cntLbl = (d.count || 1) > 1 ? ` ×${d.count}` : '';
      const label = deadHero ? `✨${(d.short || ri.name).slice(0, 7)}` : `${(d.short || ri.name).slice(0, 9)}${cntLbl}`;
      const actionVerb = isHeroBtn ? `Summon Hero ${ri.name}` : `Train ${ri.name}`;
      slots[slotIdx] = {
        key, icon: ri.icon, label, cost: costStr,
        desc: aliveHero
          ? `👑 ${ri.name} (Lv ${aliveHero.heroLevel || 1}) is already fighting on the battlefield!`
          : deadHero
          ? `✨ ${ri.name} (Lv ${deadHero.level || 1}) is auto-reviving FREE at your ${bInfo(0, 'altar').name} in ${reviveSecs}s! (Keeps Level, XP & Items)`
          : `${actionVerb} (${fmtCostLong(minC, gasC)}, ${d.sup} ${isWc3P1 ? 'food' : 'sup'})${lockedByTech ? ` — Requires ${bInfo(0, d.req).name}!` : ` — ${ri.desc}`}`,
        locked: Boolean(lockedByTech || aliveHero || queuedHero || deadHero),
        run: () => queueUnitAtProductionBuildings(0, hostList, uType)
      };
    };

    // Helper for WC3 Hero 3-Slot Shop Inventory on Command Card ([A], [S], [D])!
    const addHeroItemSlots = (heroEnt) => {
      if (!isWc3P1 || !heroEnt?.isHero) return;
      const keysInv = ['a', 's', 'd'];
      const inv = Array.isArray(heroEnt.items) ? heroEnt.items : [];
      for (let idx = 0; idx < 3; idx++) {
        const itId = inv[idx];
        const it = itId ? WC3_SHOP_ITEMS.find((x) => x.id === itId) : null;
        if (it) {
          slots[5 + idx] = {
            key: keysInv[idx], icon: it.icon, label: it.short, cost: 'Use',
            desc: `[${keysInv[idx].toUpperCase()}] Use ${it.name}: ${it.desc}`,
            run: () => useWc3HeroItem(heroEnt, idx)
          };
        }
      }
    };

    // Authentic Warcraft 3 Faction Item Shop Submenu (Arcane Vault / Voodoo Lounge / Ancient of Wonders / Tomb of Relics!)
    if (isWc3P1 && buildMenu === 'wc3_shop') {
      const shopTitle = WC3_SHOP_NAMES[p1Race.id] || 'Faction Item Shop';
      WC3_SHOP_ITEMS.forEach((it, idx) => {
        slots[idx] = {
          key: it.key, icon: it.icon, label: it.short, cost: `${it.cost}g`,
          desc: `Buy ${it.name} (${it.cost} Gold) for your Hero — ${it.desc}`,
          locked: p.minerals < it.cost,
          run: () => buyWc3ShopItem(0, it.id)
        };
      });
      slots[14] = { key: 'b', icon: '↩️', label: 'Back', desc: 'Exit Item Shop [B / Esc]', run: () => { buildMenu = null; playZergSfx('select'); } };
      return {
        title: `🏪 ${shopTitle} (WC3 Item Shop)`,
        subtitle: 'Buy Healing Potions, Healing Scrolls, Town Portal & Dust of Appearance for your Altar Hero (3-Slot Inventory)!',
        slots, sel, sub
      };
    }

    if (sub.isBuilding && (sub.isTownHall || sub.type === 'hatchery' || sub.type === 'lair' || sub.type === 'hive')) {
      const allBases = sel.filter((e) => isTownHallEntity(e));
      const basePool = allBases.length ? allBases : items;
      const isAnyHatch = basePool.some((h) => h.type === 'hatchery');
      const bLair = bInfo(0, 'lair');
      const bPool = bInfo(0, 'spawning_pool');

      if (p1Race.usesLarva) {
        // AUTHENTIC SC2 ZERG HATCHERY / LAIR!
        const hIds = new Set(basePool.map((h) => h.id));
        const larvaCount = units.filter((u) => !u.dead && u.owner === 0 && u.type === 'larva' && hIds.has(u.hatcheryId)).length;
        const speedDone = p.upgrades.ling_speed > 0;
        const uLarva = uInfo(0, 'larva');
        const uQueen = uInfo(0, 'queen');
        const uLing = uInfo(0, 'zergling');
        slots[0] = {
          key: 'q', icon: uLarva.icon, label: `${uLarva.name} (${larvaCount})`, cost: '',
          desc: `Select ALL ${uLarva.name}s from every selected base at once [Q]!`,
          locked: larvaCount === 0,
          run: () => selectAllLarvaFromHatcheries(basePool)
        };
        slots[1] = {
          key: 'w', icon: uQueen.icon, label: uQueen.name, cost: '150m',
          desc: `Train ${uQueen.name} (150m, 2 sup) at least-busy base — Requires ${bPool.name}!`,
          locked: !hasTech(0, 'spawning_pool'),
          run: () => queueQueenAtHatchery(0, basePool)
        };
        if (isAnyHatch) {
          slots[2] = {
            key: 'e', icon: bLair.icon, label: bLair.short, cost: '150/100',
            desc: `Upgrade Base → ${bLair.name} (150m/100g, needs ${bPool.name}). Unlocks Tier 2 & 3 tech!`,
            locked: !hasTech(0, 'spawning_pool'),
            run: () => startLairMorph(0, basePool)
          };
        }
        slots[3] = {
          key: 'r', icon: '⚡', label: speedDone ? 'Speed ✓' : `${uLing.name.slice(0, 5)} Spd`, cost: speedDone ? '' : '100/100',
          desc: `Metabolic Boost: +35% ${uLing.name} speed! (Needs ${bPool.name})`,
          locked: speedDone || Boolean(p.researching.ling_speed) || !hasTech(0, 'spawning_pool'),
          run: () => startUpgrade(0, basePool, 'ling_speed')
        };
        slots[4] = {
          key: 't', icon: '🚩', label: 'Rally', cost: '',
          desc: 'Set Rally Point for ALL selected Hatcheries/Lairs [T + Left-Click] (or Right-Click!)',
          active: commandMode === 'rally',
          run: () => { commandMode = 'rally'; }
        };
      } else {
        // AUTHENTIC NON-ZERG TOWN HALL (Command Center, Nexus, Town Hall, Great Hall, Tree of Life, Necropolis)!
        addTrainSlot(0, 'q', 'drone', basePool);
        if (isAnyHatch) {
          const ld = getBldgDef(0, 'lair');
          slots[2] = {
            key: 'e', icon: bLair.icon, label: bLair.short, cost: fmtCost(ld.min, ld.gas),
            desc: `Upgrade → ${bLair.name} (${fmtCostLong(ld.min, ld.gas)}, needs ${bPool.name})! Unlocks Tier 2 & faster Energy regen!`,
            locked: !hasTech(0, 'spawning_pool'),
            run: () => startLairMorph(0, basePool)
          };
        }
        slots[4] = {
          key: 't', icon: '🚩', label: 'Rally', cost: '',
          desc: `Set Rally Point for ALL selected ${bInfo(0, 'hatchery').name}s [T + Click] (Workers auto-harvest if left default!)`,
          active: commandMode === 'rally',
          run: () => { commandMode = 'rally'; }
        };
        const maxE = Math.max(...basePool.map((b) => Math.floor(b.energy || 0)), 0);
        if (p1Race.id === 'terran') {
          slots[11] = {
            key: 'x', icon: '🤖', label: 'MULE', cost: '50e',
            desc: 'Calldown Orbital MULE (50e): Golden robo-miner harvesting +16m/trip for 34s [X]!',
            locked: maxE < 50,
            run: () => executeTownHallAbility(0, basePool, 'mule', basePool[0].x, basePool[0].y)
          };
          slots[10] = {
            key: 'y', icon: '📡', label: 'Scan', cost: '50e',
            desc: 'Orbital Scanner Sweep (50e): Reveals zone & enemies take +15% dmg [Y + Click]!',
            locked: maxE < 50,
            active: commandMode === 'scan',
            run: () => { commandMode = 'scan'; playZergSfx('select'); }
          };
        } else if (p1Race.id === 'protoss') {
          slots[11] = {
            key: 'x', icon: '⚡', label: 'Chrono', cost: '25e',
            desc: 'Chrono Boost (25e): Target friendly building for 2.0× production/upgrade speed for 18s [X + Click, or double-tap X]!',
            locked: maxE < 25,
            active: commandMode === 'chrono',
            run: () => {
              if (commandMode === 'chrono') {
                executeTownHallAbility(0, basePool, 'chrono', 0, 0, null);
                commandMode = null;
                return;
              }
              commandMode = 'chrono';
              playZergSfx('select');
            }
          };
          slots[10] = {
            key: 'y', icon: '🛡️', label: 'Overchg', cost: '50e',
            desc: 'Shield Overcharge (50e): Instantly restores 100% Plasma Shields to nearby Protoss units & structures [Y]!',
            locked: maxE < 50,
            run: () => executeTownHallAbility(0, basePool, 'shield_overcharge', basePool[0].x, basePool[0].y)
          };
        } else if (p1Race.id === 'human') {
          slots[11] = {
            key: 'x', icon: '⚔️', label: 'Militia', cost: '40e',
            desc: 'Call to Arms (40e): Arms up to 6 nearby Peasants into 125-HP Militia fighters for 24s [X]!',
            locked: maxE < 40,
            run: () => executeTownHallAbility(0, basePool, 'call_to_arms', basePool[0].x, basePool[0].y)
          };
        } else if (p1Race.id === 'orc') {
          slots[11] = {
            key: 'x', icon: '🥁', label: 'WarDrum', cost: '40e',
            desc: 'Horde War Drums (40e): Enrages all nearby Orc warriors with Bloodlust (+40% Spd, +25% Dmg) [X]!',
            locked: maxE < 40,
            run: () => executeTownHallAbility(0, basePool, 'war_drums', basePool[0].x, basePool[0].y)
          };
        } else if (p1Race.id === 'nightelf') {
          slots[11] = {
            key: 'x', icon: '🌙', label: 'Bless', cost: '40e',
            desc: 'Nature\'s Blessing (40e): Restores +70 HP to all nearby Night Elf units [X]!',
            locked: maxE < 40,
            run: () => executeTownHallAbility(0, basePool, 'natures_blessing', basePool[0].x, basePool[0].y)
          };
        } else if (p1Race.id === 'undead') {
          slots[11] = {
            key: 'x', icon: '💀', label: 'Raise', cost: '45e',
            desc: 'Raise Dead (45e): Summons 2 Skeletal Warriors (0 Supply, 32s) at rally point [X]!',
            locked: maxE < 45,
            run: () => executeTownHallAbility(0, basePool, 'raise_dead', basePool[0].x, basePool[0].y)
          };
        }
        // Terran Command Center / Orbital Lift Off & Land [G]!
        if (p1Race.id === 'terran') {
          const isFlying = basePool.some((b) => b.lifted);
          slots[9] = {
            key: 'g', icon: isFlying ? '🛬' : '✈️', label: isFlying ? 'Land [G]' : 'Lift Off', cost: '',
            desc: isFlying ? 'Land Command Center at target expansion [G + Click]!' : 'Lift Off into the air to relocate safely to a new expansion [G]!',
            active: commandMode === 'land_building',
            run: () => toggleTerranLiftOff(0, basePool)
          };
        }
        // Night Elf Tree of Life / Tree of Ages Living Ancient Uproot & Root [G]!
        if (p1Race.id === 'nightelf') {
          const isUp = basePool.some((b) => b.uprooted);
          slots[9] = {
            key: 'g', icon: isUp ? '🌱' : '🌳', label: isUp ? 'Root [G]' : 'Uproot', cost: '',
            desc: isUp ? 'Root Tree of Life at target spot [G + Click]!' : 'Uproot Living Ancient to walk, creep neutral camps & relocate [G]!',
            active: commandMode === 'root_ancient',
            run: () => toggleNightElfUproot(0, basePool)
          };
        }
        // Warcraft 3 Faction Item Shop [V] right on Town Hall!
        if (isWc3P1) {
          const shopNm = WC3_SHOP_NAMES[p1Race.id] || 'Item Shop';
          slots[13] = {
            key: 'v', icon: '🏪', label: 'Shop [V]', cost: 'Gold',
            desc: `Open ${shopNm} [V]: Buy Potion of Healing, Scroll of Healing, Scroll of Town Portal & Dust of Appearance for your Hero!`,
            run: () => { buildMenu = 'wc3_shop'; commandMode = null; playZergSfx('select'); }
          };
        }
      }
    } else if (!sub.isBuilding && sub.type === 'larva') {
      const larvaMorph = (slotIdx, key, uType, countSuffix = '') => {
        const d = getUnitDef(0, uType);
        const ri = uInfo(0, uType);
        const locked = d.req && !hasTech(0, d.req);
        const costStr = d.gas ? `${d.min}/${d.gas}` : `${d.min}m`;
        const shortLbl = `${ri.name.slice(0, 8)}${countSuffix}`;
        slots[slotIdx] = {
          key, icon: ri.icon, label: shortLbl, cost: costStr,
          desc: `Morph ${ri.name} (${d.min}m${d.gas ? `, ${d.gas}g` : ''}${d.sup ? `, ${d.sup} sup` : ', +8 sup'}) — ${ri.desc}`,
          locked,
          run: () => morphLarvaInto(0, items, uType)
        };
      };
      larvaMorph(0, 'q', 'drone');
      larvaMorph(1, 'w', 'overlord');
      larvaMorph(2, 'e', 'zergling', ' ×2');
      larvaMorph(3, 'r', 'roach');
      larvaMorph(4, 't', 'hydralisk');
      larvaMorph(5, 'a', 'mutalisk');
      larvaMorph(6, 's', 'ultralisk');
    } else if (!sub.isBuilding && sub.type === 'drone') {
      if (buildMenu === 'basic') {
        const bBtn = (idx, key, bType) => {
          const d = getBldgDef(0, bType);
          const bi = bInfo(0, bType);
          const locked = d.req && !hasTech(0, d.req);
          slots[idx] = {
            key, icon: bi.icon, label: bi.short, cost: fmtCost(d.min, d.gas),
            desc: `Build ${bi.name} (${fmtCostLong(d.min, d.gas)}) — ${bi.desc}`,
            locked,
            active: placeBuildingType === bType,
            run: () => {
              if (locked) { showBanner(`🔒 Requires ${bInfo(0, d.req).name}!`, true); return; }
              placeBuildingType = bType;
              commandMode = null;
              playZergSfx('select');
            }
          };
        };
        if (p1Race.usesLarva) {
          bBtn(0, 'q', 'hatchery');
          bBtn(1, 'w', 'extractor');
          bBtn(2, 'e', 'spawning_pool');
          bBtn(3, 'r', 'evolution_chamber');
          bBtn(4, 't', 'spine_crawler');
          bBtn(5, 'a', 'spore_crawler');
          bBtn(7, 'd', 'altar');
        } else {
          // Authentic Non-Zerg Basic Build Menu + Hero Altar / Hero Command [D] for ALL 7 Races!
          bBtn(0, 'q', 'hatchery');
          bBtn(1, 'w', 'supply_depot');
          bBtn(2, 'e', 'extractor');
          bBtn(3, 'r', 'spawning_pool');
          bBtn(4, 't', 'evolution_chamber');
          bBtn(5, 'a', 'spine_crawler');
          bBtn(6, 's', 'spore_crawler');
          bBtn(7, 'd', 'altar');
        }
        slots[14] = { key: 'b', icon: '↩️', label: 'Back', desc: `Return to ${uInfo(0, 'drone').name} commands [B / Esc]`, run: () => { buildMenu = null; placeBuildingType = null; } };
      } else if (buildMenu === 'advanced') {
        const bBtn = (idx, key, bType) => {
          const d = getBldgDef(0, bType);
          const bi = bInfo(0, bType);
          const locked = d.req && !hasTech(0, d.req);
          slots[idx] = {
            key, icon: bi.icon, label: bi.short, cost: fmtCost(d.min, d.gas),
            desc: `Build ${bi.name} (${fmtCostLong(d.min, d.gas)}) — ${bi.desc}`,
            locked,
            active: placeBuildingType === bType,
            run: () => {
              if (locked) { showBanner(`🔒 Requires ${bInfo(0, d.req).name}!`, true); return; }
              placeBuildingType = bType;
              commandMode = null;
              playZergSfx('select');
            }
          };
        };
        bBtn(0, 'q', 'roach_warren');
        bBtn(1, 'w', 'baneling_nest');
        bBtn(2, 'e', 'hydralisk_den');
        bBtn(3, 'r', 'spire');
        bBtn(4, 't', 'ultralisk_cavern');
        slots[14] = { key: 'b', icon: '↩️', label: 'Back', desc: `Return to ${uInfo(0, 'drone').name} commands [B / Esc]`, run: () => { buildMenu = null; placeBuildingType = null; } };
      } else {
        addCombatTopRow(true);
        slots[5] = { key: 'a', icon: isWc3P1 ? '🪙' : '💎', label: 'Harvest', desc: isWc3P1 ? 'Mine Gold or chop Forest Trees for Lumber [A + Click] (Workers auto-balance!)' : 'Gather Resources [A + Click] (Workers auto-route when idle!)', active: commandMode === 'harvest', run: () => { commandMode = 'harvest'; } };
        if (p1Race.canRepair) {
          slots[6] = { key: 's', icon: '🔧', label: 'Repair', desc: 'Repair damaged friendly structure or vehicle [S + Click] (or Right-Click!)', active: commandMode === 'repair', run: () => { commandMode = 'repair'; playZergSfx('select'); } };
        }
        if (p1Race.id === 'human' && items.some((u) => u.militiaTimer > 0)) {
          slots[12] = { key: 'c', icon: '👷', label: 'BackWork', desc: 'Return armed Militia back to Peasant harvesting immediately [C]!', run: () => executeUnitActiveAbility(items, 'back_to_work') };
        }
        if (p1Race.id === 'nightelf') {
          slots[12] = { key: 'c', icon: '💥', label: 'Detonate', desc: 'Wisp Detonate [C]: Sacrifices Wisp to burn 120 enemy Hero Mana, dispel buffs/summons & deal 55 AoE dmg!', run: () => executeUnitActiveAbility(items, 'wisp_detonate') };
        }
        const supTag = p1Race.usesLarva ? '' : `, ${bInfo(0, 'supply_depot').short}`;
        const altarTag = `, ${bInfo(0, 'altar').short} [D]`;
        slots[10] = { key: 'z', icon: '🏗️', label: 'Basic [Z]', desc: `Build Basic ${p1Race.short} Structures (${bInfo(0, 'hatchery').short}${supTag}, ${bInfo(0, 'extractor').short}, ${bInfo(0, 'spawning_pool').short}, ${bInfo(0, 'evolution_chamber').short}${altarTag}, Defense)`, run: () => { buildMenu = 'basic'; commandMode = null; playZergSfx('select'); } };
        slots[11] = { key: 'x', icon: '🧬', label: 'Tech [X]', desc: `Build Advanced ${p1Race.short} Tech Structures (${bInfo(0, 'roach_warren').short}, ${bInfo(0, 'baneling_nest').short}, ${bInfo(0, 'hydralisk_den').short}, ${bInfo(0, 'spire').short}, ${bInfo(0, 'ultralisk_cavern').short})`, run: () => { buildMenu = 'advanced'; commandMode = null; playZergSfx('select'); } };
      }
    } else if (sub.isBuilding && sub.type === 'evolution_chamber') {
      const upgBtn = (idx, key, upgId) => {
        const udef = UPGRADE_DEFS[upgId];
        const lv = p.upgrades[upgId] || 0;
        const maxed = lv >= udef.maxLv;
        const busy = Boolean(p.researching[upgId]);
        const cost = maxed ? '' : `${udef.costs[lv][0]}/${udef.costs[lv][1]}`;
        slots[idx] = {
          key, icon: udef.icon, label: maxed ? `${udef.short} MAX` : `${udef.short} +${lv + 1}`, cost,
          desc: `${udef.name} Lv ${lv + 1} — ${udef.desc}`,
          locked: maxed || busy,
          run: () => startUpgrade(0, items, upgId)
        };
      };
      upgBtn(0, 'q', 'melee');
      upgBtn(1, 'w', 'missile');
      upgBtn(2, 'e', 'carapace');
    } else if (sub.isBuilding && sub.type === 'altar') {
      // 👑 UNIVERSAL 15-HERO SHRINE / ALTAR (ALL 7 SC2 & WC3 RACES — ALL 15 HEROES SHOWN SIMULTANEOUSLY ON THE 5×3 GRID!)
      const allRaceHeroes = getRtsHeroesForRace(p1Race.id);
      const chosenSquad = playerHeroSquads[0] || [];
      const orderedHeroes = [
        ...chosenSquad.map((id) => allRaceHeroes.find((h) => h.id === id)).filter(Boolean),
        ...allRaceHeroes.filter((h) => !chosenSquad.includes(h.id))
      ];
      orderedHeroes.slice(0, 15).forEach((h, idx) => addTrainSlot(idx, GRID_KEYS[idx], h.id, items));
    } else if (sub.isBuilding && !p1Race.usesLarva && isProductionBuildingForRace(0, sub.type)) {
      // AUTHENTIC NON-ZERG DIRECT PRODUCTION BUILDINGS (Barracks, Gateway/Warp Gate, Factory, Starport, Robo, Stargate, Altar, Sanctum, Lodge, Ancients, Crypt, Temple, Boneyard!)
      const prodUnits = p1Race.productionMap?.[sub.type] || [];
      const keysOrder = ['q', 'w', 'e'];
      const hasWarpGates = p1Race.id === 'protoss' && sub.type === 'spawning_pool' && items.some((b) => b.isWarpGate);
      if (hasWarpGates) {
        const readyCnt = items.filter((b) => b.isWarpGate && b.complete && (b.warpCd || 0) <= 0 && isPoweredByPylon(0, b.x, b.y)).length;
        prodUnits.slice(0, 3).forEach((uType, idx) => {
          const d = getUnitDef(0, uType);
          const ri = uInfo(0, uType);
          const lockedByTech = d.req && !hasTech(0, d.req);
          slots[idx] = {
            key: keysOrder[idx], icon: ri.icon, label: `⚡${ri.name.slice(0, 6)}(${readyCnt})`, cost: fmtCost(d.min, d.gas),
            desc: `Warp In ${ri.name} ANYWHERE inside a friendly Pylon Power Field [${keysOrder[idx].toUpperCase()} + Click Pylon Field]! (${readyCnt} Warp Gates ready!)`,
            locked: Boolean(lockedByTech || readyCnt === 0),
            active: commandMode === 'warp_in' && warpUnitType === uType,
            run: () => {
              if (lockedByTech) { showBanner(`🔒 Requires ${bInfo(0, d.req).name}!`, true); return; }
              if (readyCnt === 0) { showBanner('⏳ Warp Gates recharging! Chrono Boost speeds Warp Gate cooldown 2×!', true); return; }
              commandMode = 'warp_in';
              warpUnitType = uType;
              playZergSfx('select');
            }
          };
        });
      } else {
        prodUnits.slice(0, 3).forEach((uType, idx) => {
          addTrainSlot(idx, keysOrder[idx], uType, items);
        });
      }
      if (sub.type === 'spawning_pool') {
        const done = p.upgrades.ling_speed > 0;
        const spInfo = p1Race.speedUpgrade || { name: 'Combat Speed', short: 'Speed', icon: '⚡', desc: '+35% unit speed!' };
        slots[3] = {
          key: 'r', icon: spInfo.icon, label: done ? `${spInfo.short} ✓` : spInfo.short, cost: done ? '' : '100/100',
          desc: `${spInfo.name}: ${spInfo.desc}`,
          locked: done || Boolean(p.researching.ling_speed),
          run: () => startUpgrade(0, items, 'ling_speed')
        };
        if (p1Race.id === 'protoss' && items.some((b) => !b.isWarpGate)) {
          slots[8] = {
            key: 'f', icon: '💠', label: 'WarpGate', cost: '',
            desc: 'Transform Gateway → Warp Gate [F]! Lets you instantly Warp In units anywhere inside ANY friendly Pylon Power Field! (Needs Warp Gate research [R])',
            locked: !done,
            run: () => transformGatewaysToWarpGates(0, items)
          };
        }
      }
      slots[4] = {
        key: 't', icon: '🚩', label: 'Rally', cost: '',
        desc: `Set Rally Point for ALL selected ${bInfo(0, sub.type).name}s [T + Click] (or Right-Click!)`,
        active: commandMode === 'rally',
        run: () => { commandMode = 'rally'; }
      };
      // Authentic SC2 Terran Swappable Add-Ons ([A] Reactor, [S] Tech Lab) & Flying Lift-Off/Land ([G])!
      if (isTerranAddonBldg(0, sub.type)) {
        const canAddon = items.some((b) => b.complete && !b.lifted && !b.addon);
        const hasReact = items.some((b) => b.addon === 'reactor');
        const hasTechL = items.some((b) => b.addon === 'tech_lab');
        slots[5] = {
          key: 'a', icon: '⚡', label: hasReact ? 'Reactor ✓' : 'Reactor', cost: canAddon ? '50/50' : '',
          desc: 'Attach Reactor Add-On (50m/50g): Double-produces basic units (2× Marines / Widow Mines / Medivacs / Banshees)! Swappable via Lift Off [G]!',
          locked: !canAddon,
          run: () => buildTerranAddon(0, items, 'reactor')
        };
        slots[6] = {
          key: 's', icon: '⚙️', label: hasTechL ? 'TechLab ✓' : 'Tech Lab', cost: canAddon ? '50/25' : '',
          desc: 'Attach Tech Lab Add-On (50m/25g): Unlocks Marauder / Siege Tank / Battlecruiser directly & boosts speed +35%! Swappable via Lift Off [G]!',
          locked: !canAddon,
          run: () => buildTerranAddon(0, items, 'tech_lab')
        };
      }
      if (isTerranFlyable(0, sub.type)) {
        const isFlying = items.some((b) => b.lifted);
        slots[9] = {
          key: 'g', icon: isFlying ? '🛬' : '✈️', label: isFlying ? 'Land [G]' : 'Lift Off', cost: '',
          desc: isFlying ? 'Land Terran structure (snaps onto nearby detached Reactor/Tech Lab pads!) [G + Click]!' : 'Lift Off into the air to relocate or swap Add-Ons seamlessly [G]!',
          active: commandMode === 'land_building',
          run: () => toggleTerranLiftOff(0, items)
        };
      }
      // Authentic WC3 Night Elf Living Ancient Uproot / Root [G]!
      if (isNightElfAncient(0, sub.type)) {
        const isUp = items.some((b) => b.uprooted);
        slots[9] = {
          key: 'g', icon: isUp ? '🌱' : '🌳', label: isUp ? 'Root [G]' : 'Uproot', cost: '',
          desc: isUp ? 'Root Living Ancient at target spot [G + Click]!' : 'Uproot Ancient to walk, smash creeps/foes in melee & relocate [G]!',
          active: commandMode === 'root_ancient',
          run: () => toggleNightElfUproot(0, items)
        };
      }
      // Authentic WC3 Faction Item Shop [V] right from Hero Altar too!
      if (isWc3P1 && sub.type === 'altar') {
        const shopNm = WC3_SHOP_NAMES[p1Race.id] || 'Item Shop';
        slots[13] = {
          key: 'v', icon: '🏪', label: 'Shop [V]', cost: 'Gold',
          desc: `Open ${shopNm} [V]: Buy Healing Potion, Healing Scroll, Scroll of Town Portal & Dust of Appearance!`,
          run: () => { buildMenu = 'wc3_shop'; commandMode = null; playZergSfx('select'); }
        };
      }
    } else if (sub.isBuilding && sub.type === 'supply_depot' && p1Race.id === 'orc') {
      const peonCnt = items.reduce((s, b) => s + (b.garrisonedPeons?.length || 0), 0);
      slots[8] = {
        key: 'f', icon: '👹', label: `Unload(${peonCnt})`, cost: '',
        desc: 'Stand Down [F]: Release garrisoned Peons from Orc Burrows back to harvesting!',
        locked: peonCnt === 0,
        run: () => unloadOrcBurrows(0, items)
      };
      slots[9] = {
        key: 'g', icon: '🏹', label: 'Garrison', cost: `${peonCnt}/${items.length * 4}`,
        desc: 'Battle Stations [G]: Garrison up to 4 nearby Peons inside each Orc Burrow to unleash rapid piercing spears!',
        run: () => garrisonOrcBurrows(0, items)
      };
    } else if (sub.isBuilding && sub.type === 'spine_crawler' && p1Race.id === 'nightelf') {
      const isUp = items.some((b) => b.uprooted);
      slots[9] = {
        key: 'g', icon: isUp ? '🌱' : '🌳', label: isUp ? 'Root [G]' : 'Uproot', cost: '',
        desc: isUp ? 'Root Ancient Protector at target spot [G + Click]!' : 'Uproot Ancient Protector to walk forward, creep & guard new bases [G]!',
        active: commandMode === 'root_ancient',
        run: () => toggleNightElfUproot(0, items)
      };
    } else if (sub.isBuilding && sub.type === 'spawning_pool') {
      const done = p.upgrades.ling_speed > 0;
      slots[0] = {
        key: 'q', icon: '⚡', label: done ? 'Speed ✓' : 'Ling Spd', cost: done ? '' : '100/100',
        desc: 'Metabolic Boost: +35% Zergling & Baneling speed!',
        locked: done || Boolean(p.researching.ling_speed),
        run: () => startUpgrade(0, items, 'ling_speed')
      };
    } else if (sub.isBuilding && sub.type === 'creep_tumor') {
      const ready = items.some((t) => t.complete && !t.childSpawned && t.tumorCd <= 0);
      slots[10] = {
        key: 'y', icon: '🟣', label: 'Spread', cost: '',
        desc: 'Spawn a child Creep Tumor / Blight Cyst further along territory edge [Y + Click]!',
        locked: !ready,
        active: commandMode === 'tumor_spread',
        run: () => { if (ready) { commandMode = 'tumor_spread'; playZergSfx('select'); } }
      };
    } else if (!sub.isBuilding && sub.type === 'zergling') {
      addCombatTopRow(true);
      const uDef = getUnitDef(0, 'zergling');
      if (p1Race.usesLarva) {
        const locked = !hasTech(0, 'baneling_nest');
        const uBane = uInfo(0, 'baneling');
        slots[5] = {
          key: 'a', icon: uBane.icon, label: uBane.name.slice(0, 9), cost: '25/25',
          desc: `Morph → ${uBane.name} (25m/25g, needs ${bInfo(0, 'baneling_nest').name})! Massive AoE blast!`,
          locked,
          run: () => morphZerglingToBaneling(0, items)
        };
      } else if (uDef.canStim) {
        slots[11] = {
          key: 'x', icon: '💉', label: 'Stimpack', cost: '-10 HP',
          desc: 'Stimpack [X]: Sacrifices 10 HP for +50% Attack & +42% Move Speed for 10s!',
          run: () => executeUnitActiveAbility(items, 'stimpack')
        };
      } else if (uDef.canDefend) {
        const active = items.some((u) => u.defendMode);
        slots[11] = {
          key: 'x', icon: '🛡️', label: active ? 'Defend ON' : 'Defend', cost: '',
          desc: 'Toggle Footman Defend [X]: Reduces incoming ranged damage by 50%!',
          active,
          run: () => executeUnitActiveAbility(items, 'defend_toggle')
        };
      } else if (uDef.canHarvestLumber) {
        slots[5] = {
          key: 'a', icon: '🪵', label: 'Chop Wood', cost: '',
          desc: 'Undead Ghoul Lumber Harvest [A + Click Forest Tree] (or Right-Click any Forest Tree!)',
          active: commandMode === 'harvest',
          run: () => { commandMode = 'harvest'; playZergSfx('select'); }
        };
        slots[11] = {
          key: 'x', icon: '🦴', label: 'Cannibal', cost: 'Corpse',
          desc: 'Ghoul Cannibalize [X]: Consumes a nearby fallen Corpse to rapidly heal +95 HP!',
          run: () => executeUnitActiveAbility(items, 'cannibalize')
        };
      }
    } else if (!sub.isBuilding && sub.type === 'roach') {
      addCombatTopRow(true);
      const uDef = getUnitDef(0, 'roach');
      if (uDef.canStim) {
        slots[11] = {
          key: 'x', icon: '💉', label: 'Stimpack', cost: '-10 HP',
          desc: 'Marauder Stimpack [X]: +50% Attack & +42% Move Speed for 10s!',
          run: () => executeUnitActiveAbility(items, 'stimpack')
        };
      } else if (uDef.canBlink) {
        const ready = items.some((u) => (u.blinkCd || 0) <= 0);
        slots[11] = {
          key: 'x', icon: '⚡', label: 'Blink', cost: '7.5s cd',
          desc: 'Stalker Blink [X + Click]: Instant psionic teleport up to 185px!',
          locked: !ready,
          active: commandMode === 'blink',
          run: () => { if (ready) { commandMode = 'blink'; playZergSfx('select'); } }
        };
      } else if (uDef.canEnsnare) {
        const ready = items.some((u) => (u.blinkCd || 0) <= 0);
        slots[11] = {
          key: 'x', icon: '🕸️', label: 'Ensnare', cost: '9s cd',
          desc: 'Wolf Raider Ensnare [X + Click Enemy]: Throws net rooting ground OR pulling flying enemies to the ground for 4.5s!',
          locked: !ready,
          active: commandMode === 'ensnare',
          run: () => { if (ready) { commandMode = 'ensnare'; playZergSfx('select'); } }
        };
      }
    } else if (!sub.isBuilding && sub.type === 'hydralisk') {
      addCombatTopRow(true);
      const uDef = getUnitDef(0, 'hydralisk');
      if (uDef.canSiege) {
        const sieged = items.some((u) => u.siegeMode);
        slots[11] = {
          key: 'x', icon: '🚜', label: sieged ? 'Tank Mode' : 'Siege Mode', cost: '',
          desc: 'Toggle Siege Mode [X]: Anchors Tank for 325 Range massive AoE artillery shells!',
          active: sieged,
          run: () => executeUnitActiveAbility(items, 'siege_toggle')
        };
      } else if (uDef.canRaiseDead) {
        slots[11] = {
          key: 'x', icon: '💀', label: 'RaiseDead', cost: '30e+🦴',
          desc: 'Necromancer Raise Dead [X]: Spends 30 Energy + nearby battlefield Corpse to summon 2 Skeleton Warriors!',
          run: () => executeUnitActiveAbility(items, 'necro_raise_dead')
        };
      }
    } else if (!sub.isBuilding && sub.type === 'ultralisk') {
      addCombatTopRow(true);
      const uDef = getUnitDef(0, 'ultralisk');
      if (uDef.hasYamato) {
        const ready = items.some((u) => (u.blinkCd || 0) <= 0);
        slots[11] = {
          key: 'x', icon: '🔥', label: 'Yamato', cost: '16s cd',
          desc: 'Yamato Cannon [X + Click Enemy]: Blasts target for 185 heavy plasma damage!',
          locked: !ready,
          active: commandMode === 'yamato',
          run: () => { if (ready) { commandMode = 'yamato'; playZergSfx('select'); } }
        };
      }
    } else if (!sub.isBuilding && sub.type === 'baneling') {
      addCombatTopRow(true);
      slots[10] = {
        key: 'z', icon: '💥', label: 'Explode',
        desc: `Detonate selected ${uInfo(0, 'baneling').name}(s) immediately for huge AoE blast [Z]!`,
        run: () => { items.slice().forEach((b) => detonateBaneling(b)); recordApm(); }
      };
    } else if (!sub.isBuilding && sub.type === 'queen') {
      const uDef = getUnitDef(0, 'queen');
      addCombatTopRow(!uDef.isMedivac);
      if (p1Race.usesLarva) {
        // Authentic Zerg Queen: [Y] Creep, [X] Stackable Inject, [C] Transfuse!
        slots[10] = {
          key: 'y', icon: '🕸️', label: 'Creep', cost: '25e',
          desc: 'Spawn Creep Tumor on Creep to spread Swarm territory [Y + Click Creep]',
          active: commandMode === 'tumor',
          run: () => { commandMode = 'tumor'; playZergSfx('select'); }
        };
        slots[11] = {
          key: 'x', icon: '🟣', label: 'Inject', cost: '25e',
          desc: 'Spawn Larva on Hatchery (+3 Larva after 22s — STACKABLE!) [X + Click Hatch, Shift+Click to stack, or double-tap X!]',
          active: commandMode === 'inject',
          run: () => {
            if (commandMode === 'inject') {
              const readyQ = items.find((q) => getQueenAvailableEnergy(q) >= 25) || items.find((q) => q.energy >= 25);
              if (readyQ) {
                const ownH = getAssignedInjectHatch(readyQ);
                const stackCount = (h) => (h.injectTimer > 0 ? 1 : 0) + (h.injectQueue || 0);
                const nearH = ownH || buildings
                  .filter((b) => !b.dead && b.owner === 0 && b.complete && (b.type === 'hatchery' || b.type === 'lair'))
                  .sort((a, b) => dist(readyQ.x, readyQ.y, a.x, a.y) - dist(readyQ.x, readyQ.y, b.x, b.y) || stackCount(a) - stackCount(b))[0];
                if (nearH) {
                  executeQueenAbility(readyQ, 'inject', nearH.x, nearH.y, nearH, false, false);
                  commandMode = null;
                  return;
                }
              }
            }
            commandMode = 'inject';
            playZergSfx('select');
          }
        };
        slots[12] = {
          key: 'c', icon: '💚', label: 'Transfuse', cost: '50e',
          desc: 'Instant +75 HP green bio-heal on friendly unit or building [C + Click]',
          active: commandMode === 'transfuse',
          run: () => { commandMode = 'transfuse'; playZergSfx('select'); }
        };
      } else if (p1Race.id === 'terran') {
        slots[11] = {
          key: 'x', icon: '🔥', label: 'Booster', cost: '',
          desc: 'Ignite Medivac Afterburners [X]: +55% Flight Speed for 7s! (Auto-heals injured troops continuously!)',
          run: () => executeUnitActiveAbility(items, 'afterburners')
        };
      } else if (p1Race.id === 'protoss') {
        slots[11] = {
          key: 'x', icon: '⚡', label: 'Psi Storm', cost: '50e',
          desc: 'Psionic Storm [X + Click]: Devastating 3.5s AoE lightning storm!',
          active: commandMode === 'psi_storm',
          run: () => { commandMode = 'psi_storm'; playZergSfx('select'); }
        };
        slots[12] = {
          key: 'c', icon: '🛡️', label: 'Shields', cost: '40e',
          desc: 'Shield Restore [C + Click Ally]: Restores +120 Plasma Shields & +45 HP!',
          active: commandMode === 'shield_restore',
          run: () => { commandMode = 'shield_restore'; playZergSfx('select'); }
        };
      } else if (p1Race.id === 'human') {
        slots[11] = {
          key: 'x', icon: '❄️', label: 'Blizzard', cost: '50e',
          desc: 'Archmage Blizzard [X + Click]: Icy 4s AoE rain dealing damage + 38% Chill slow!',
          active: commandMode === 'blizzard',
          run: () => { commandMode = 'blizzard'; playZergSfx('select'); }
        };
        slots[12] = {
          key: 'c', icon: '✨', label: 'HolyLight', cost: '40e',
          desc: 'Holy Light [C + Click Ally]: Restores +125 HP in a golden heaven beam!',
          active: commandMode === 'holy_light',
          run: () => { commandMode = 'holy_light'; playZergSfx('select'); }
        };
      } else if (p1Race.id === 'orc') {
        slots[11] = {
          key: 'x', icon: '🔥', label: 'Bloodlust', cost: '35e',
          desc: 'Bloodlust [X]: Enlarges up to 5 nearby Horde allies (+40% Atk/Move Speed, +25% Dmg for 16s)!',
          run: () => executeUnitActiveAbility(items, 'bloodlust', items[0].x, items[0].y)
        };
        slots[12] = {
          key: 'c', icon: '💚', label: 'HealWave', cost: '45e',
          desc: 'Healing Wave [C]: Bouncing chain heal restoring up to 4 wounded allies!',
          run: () => executeUnitActiveAbility(items, 'healing_wave', items[0].x, items[0].y)
        };
      } else if (p1Race.id === 'nightelf') {
        slots[11] = {
          key: 'x', icon: '🌟', label: 'Starfall', cost: '50e',
          desc: 'Priestess Starfall [X]: Summons celestial starlight meteors blasting all nearby enemies for 4s!',
          run: () => executeUnitActiveAbility(items, 'starfall', items[0].x, items[0].y)
        };
        slots[12] = {
          key: 'c', icon: '🌙', label: 'MoonHeal', cost: '40e',
          desc: 'Moon Heal [C + Click Ally]: Restores +105 HP with silver starlight!',
          active: commandMode === 'moon_heal',
          run: () => { commandMode = 'moon_heal'; playZergSfx('select'); }
        };
      } else if (p1Race.id === 'undead') {
        slots[10] = {
          key: 'y', icon: '💜', label: 'Blight', cost: '25e',
          desc: 'Plant Blight Cyst [Y + Click Blight]: Expands Unholy Blight (+30% speed & rapid regen)!',
          active: commandMode === 'tumor',
          run: () => { commandMode = 'tumor'; playZergSfx('select'); }
        };
        slots[11] = {
          key: 'x', icon: '💀', label: 'DeathCoil', cost: '40e',
          desc: 'Death Coil [X + Click]: Blasts Enemy for 95 dark damage OR heals Undead ally for +130 HP!',
          active: commandMode === 'death_coil',
          run: () => { commandMode = 'death_coil'; playZergSfx('select'); }
        };
      }
      addHeroItemSlots(items[0]);
    } else if (!sub.isBuilding && sub.type === 'hero2') {
      // Authentic Warcraft 3 2nd Altar Hero Kits (Mountain King, Blademaster, Demon Hunter, Lich)!
      addCombatTopRow(true);
      addHeroItemSlots(items[0]);
      if (p1Race.id === 'human') {
        slots[11] = {
          key: 'x', icon: '⚒️', label: 'ThundClap', cost: '45e',
          desc: 'Mountain King Thunder Clap [X]: Slams earth for heavy AoE damage + 3.2s slow!',
          run: () => executeUnitActiveAbility(items, 'thunder_clap', items[0].x, items[0].y)
        };
        slots[12] = {
          key: 'c', icon: '🛡️', label: 'Avatar', cost: '60e',
          desc: 'Avatar [C]: Giant stone form (+220 HP, +4 Armor, +14 Dmg for 16s)!',
          run: () => executeUnitActiveAbility(items, 'avatar', items[0].x, items[0].y)
        };
      } else if (p1Race.id === 'orc') {
        slots[11] = {
          key: 'x', icon: '🌪️', label: 'Bladestrm', cost: '55e',
          desc: 'Blademaster Bladestorm [X]: Whirls in a deadly 3.6s AoE blade tornado!',
          run: () => executeUnitActiveAbility(items, 'bladestorm', items[0].x, items[0].y)
        };
        slots[12] = {
          key: 'c', icon: '💨', label: 'WindWalk', cost: '35e',
          desc: 'Wind Walk [C]: Ghostly speed surge (+48% speed & bonus strike damage for 9s)!',
          run: () => executeUnitActiveAbility(items, 'wind_walk', items[0].x, items[0].y)
        };
      } else if (p1Race.id === 'nightelf') {
        slots[11] = {
          key: 'x', icon: '🔥', label: 'Immolate', cost: '45e',
          desc: 'Demon Hunter Immolation Nova [X]: Scorches all nearby enemies in emerald fel fire!',
          run: () => executeUnitActiveAbility(items, 'immolation_nova', items[0].x, items[0].y)
        };
        slots[12] = {
          key: 'c', icon: '😈', label: 'Metamorph', cost: '60e',
          desc: 'Metamorphosis [C]: Transforms into a giant Chaos Demon (+220 HP & +Dmg for 16s)!',
          run: () => executeUnitActiveAbility(items, 'metamorphosis', items[0].x, items[0].y)
        };
      } else if (p1Race.id === 'undead') {
        slots[11] = {
          key: 'x', icon: '❄️', label: 'FrostNova', cost: '45e',
          desc: 'Lich Frost Nova [X + Click]: Shatters target area for massive AoE frost damage + 3.6s slow!',
          active: commandMode === 'frost_nova',
          run: () => { commandMode = 'frost_nova'; playZergSfx('select'); }
        };
        slots[12] = {
          key: 'c', icon: '🛡️', label: 'FrostArmr', cost: '35e',
          desc: 'Frost Armor [C]: Shields up to 6 nearby Undead allies with +4 Armor & +75 HP!',
          run: () => executeUnitActiveAbility(items, 'frost_armor', items[0].x, items[0].y)
        };
      }
    } else if (!sub.isBuilding && isRtsCustomHeroId(sub.type)) {
      // 👑 CUSTOM RACE HERO COMMAND CARD (ALL 105 HEROES — Unique [X] & [C] Spells + Passive Aura + Shop Items!)
      const hDef = getRtsHeroDef(sub.type);
      addCombatTopRow(true);
      addHeroItemSlots(items[0]);
      if (hDef?.skill1) {
        slots[11] = {
          key: 'x', icon: hDef.skill1.icon, label: hDef.skill1.name.slice(0, 9), cost: `${hDef.skill1.cost}e`,
          desc: `[X] ${hDef.skill1.name} (${hDef.skill1.cost} Energy): ${hDef.skill1.desc} · Scales with Hero Level!`,
          run: () => executeUnitActiveAbility(items, 'hero_skill1', items[0].x, items[0].y)
        };
      }
      if (hDef?.skill2) {
        slots[12] = {
          key: 'c', icon: hDef.skill2.icon, label: hDef.skill2.name.slice(0, 9), cost: `${hDef.skill2.cost}e`,
          desc: `[C] ${hDef.skill2.name} (${hDef.skill2.cost} Energy): ${hDef.skill2.desc} · Scales with Hero Level!`,
          run: () => executeUnitActiveAbility(items, 'hero_skill2', items[0].x, items[0].y)
        };
      }
    } else if (!sub.isBuilding && sub.type === 'overlord') {
      addCombatTopRow(false);
    } else if (!sub.isBuilding && sub.type !== 'egg') {
      addCombatTopRow(true);
    }

    const def = sub.isBuilding ? getBldgDef(0, sub.type) : getUnitDef(0, sub.type);
    const rDisp = sub.isBuilding ? bInfo(0, sub.type) : uInfo(0, sub.type);
    const hasMixedBases = sub.isTownHall && items.some((h) => h.type === 'lair') && items.some((h) => h.type === 'hatchery');
    const title = hasMixedBases
      ? `${bInfo(0, 'lair').icon} ${bInfo(0, 'lair').short} & ${bInfo(0, 'hatchery').short} ×${items.length}`
      : `${rDisp.icon} ${rDisp.name}${items.length > 1 ? ` ×${items.length}` : ''}`;
    let subtitle = rDisp.desc || def.desc || '';
    if ((sub.type === 'queen' || sub.type === 'hero2' || isRtsCustomHeroId(sub.type)) && items.length === 1) {
      const h = items[0];
      const hDef = getRtsHeroDef(h.type);
      const shStr = h.maxShield > 0 ? ` · 🛡️ ${Math.round(h.shield)}/${h.maxShield}` : '';
      const lvStr = h.isHero ? `👑 Lv ${h.heroLevel || 1} (${h.heroXp || 0}/${(h.heroLevel || 1) * 120} XP) · ` : '';
      const auraStr = hDef?.aura ? ` · ✨ ${hDef.aura.label}` : '';
      const homeTag = isUnitInHomeDefenseZone(h) ? ' · 🛡️ HOME DEF +BUFF' : '';
      subtitle = `${lvStr}HP ${Math.round(h.hp)}/${h.maxHp}${shStr} · Energy ${Math.floor(h.energy)}/${h.maxEnergy}${auraStr}${homeTag}`;
    } else if (sub.isBuilding && sub.type === 'altar') {
      const shopTip = isWc3P1 ? ' · Item Shop at Main Base [4]→[V]' : '';
      subtitle = `ALL 15 ${p1Race.short} Heroes shown at once! Fallen Heroes Auto-Revive FREE · Right-Click sets Rally${shopTip}`;
    } else if (sub.isBuilding && items.length === 1) {
      const b = items[0];
      const remSec = getBuildingQueueRemainingSec(b);
      const qStr = b.queue.length
        ? ` · Queue: ${Math.ceil(b.queue[0].left)}s${b.queue.length > 1 ? ` (+${b.queue.length - 1}, ${Math.ceil(remSec)}s total)` : ''}`
        : '';
      const shStr = b.maxShield > 0 ? ` · 🛡️ ${Math.round(b.shield)}/${b.maxShield}` : '';
      const eStr = b.maxEnergy > 0 ? ` · ⚡ ${Math.floor(b.energy)}/${b.maxEnergy}e` : '';
      const chStr = b.chronoTimer > 0 ? ` · ⚡ CHRONO ${Math.ceil(b.chronoTimer)}s` : '';
      const injStack = (b.injectTimer > 0 ? 1 : 0) + (b.injectQueue || 0);
      const injStr = b.injectTimer > 0 ? ` · 🟣 Inject ${Math.ceil(b.injectTimer)}s${injStack > 1 ? ` (×${injStack} stacked)` : ''}` : '';
      subtitle = `HP ${Math.round(b.hp)}/${b.maxHp}${shStr}${eStr}${b.complete ? '' : ` · Building ${Math.round((b.buildProgress / b.buildTime) * 100)}%`}${qStr}${chStr}${injStr}`;
    } else if (sub.isBuilding && items.length > 1) {
      const completeItems = items.filter((b) => b.complete);
      const busyItems = completeItems.filter((b) => b.queue.length > 0);
      const idleCount = completeItems.length - busyItems.length;
      if (busyItems.length > 0) {
        const timers = busyItems
          .map((b) => `${Math.ceil(getBuildingQueueRemainingSec(b))}s${b.queue.length > 1 ? `(×${b.queue.length})` : ''}`)
          .slice(0, 4)
          .join(', ');
        subtitle = `${busyItems.length}/${completeItems.length} active (${timers})${idleCount > 0 ? ` · ${idleCount} idle` : ''}`;
      } else if (completeItems.length > 0) {
        subtitle = `${completeItems.length} ready — production & upgrades auto-balance to least-busy building`;
      } else {
        subtitle = `${items.length} building…`;
      }
    } else if (!sub.isBuilding && items.length === 1) {
      const u = items[0];
      const shStr = u.maxShield > 0 ? ` · 🛡️ ${Math.round(u.shield)}/${u.maxShield}` : '';
      subtitle = u.type === 'egg'
        ? `Morphing → ${uInfo(0, u.morphTo).name} (${Math.ceil(u.morphLeft)}s)`
        : `HP ${Math.round(u.hp)}/${u.maxHp}${shStr} · Atk ${Math.round((def.dmg || 0) * (p1Race.stats.dmgMult || 1))} · Armor ${(def.armor || 0) + (p.upgrades.carapace || 0) + (p1Race.stats.armorBonus || 0)}`;
    }

    return { title, subtitle, slots, sel, sub };
  }

  // =========================================================================
  // 12. BUILD HTML STAGE & SC2 BOTTOM CONSOLE
  // =========================================================================
  const p1WorkerInfo = uInfo(0, 'drone');
  const p1BaseInfo = bInfo(0, 'hatchery');
  const isWc3Game = p1Race.universe === 'WC3';
  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:min(1440px, 98vw);">
      <div class="between" style="margin-bottom:5px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          <span class="tag ${isWc3Game ? 'tag-gold' : 'tag-emerald'}" style="font-weight:900;">${isWc3Game ? '⚔️ WARCRAFT 3' : '🚀 STARCRAFT 2'} · ${p1Race.icon} ${esc(p1Race.name.toUpperCase())}</span>
          ${
            storyMission
              ? `<span class="tag tag-crimson" style="font-weight:900;">💋 M${String(storyMission.num).padStart(2, '0')}: ${esc(storyMission.title)}</span>
                 <span class="tag ${esc(storyScale.tierCls)}">🏅 Mission MMR: ${storyMissionMmr} (${storyScale.enemyHpMult.toFixed(2)}×)</span>`
              : `<span class="tag tag-violet">${p1Race.icon} ${esc(p1Race.short)} + ${p2Race.icon} ${esc(p2Race.short)} vs ${e1Race.icon} ${esc(e1Race.short)} + ${e2Race.icon} ${esc(e2Race.short)}</span>
                 <span class="tag tag-gold">💙 You ${sc2TeamMmr} vs 😈 Opp ${sc2EnemyMmr}</span>`
          }
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
          <span class="tag" style="font-size:0.68rem;border-color:${esc(p1Race.accent)};color:${esc(p1Race.accent)};">${esc(p1Race.perkLabel)}</span>
        </div>
        <div class="row" style="gap:5px;">
          <button type="button" id="zerg-switch-races-btn" class="btn btn-ghost btn-xs" title="Return to 7-Race & Character Selection Lobby">🎭 Races</button>
          <button type="button" id="zerg-edgepan-btn" class="btn btn-gold btn-xs" title="Toggle mouse edge scrolling">🖱️ Edge-Pan ON</button>
          <button type="button" id="zerg-safe-menu-btn" class="btn btn-ghost btn-xs" title="Open Pause / Finish / Exit Menu [F10]">≡ Menu [F10]</button>
          <button type="button" data-close-modal style="display:none;" aria-hidden="true" tabindex="-1">✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml({ showCoopBar: false, restartBtnLabel: '↺ Restart' })}
      ${
        storyMission
          ? `<div id="zerg-story-obj-bar" class="mini-card between" style="margin-bottom:5px;padding:5px 11px;gap:8px;flex-wrap:wrap;border-color:${esc(storyMission.accent)};background:linear-gradient(90deg, rgba(64,14,56,0.92), rgba(22,12,42,0.92));font-size:0.78rem;">
              <strong style="color:#fbcfe8;">${storyMission.icon} MISSION ${String(storyMission.num).padStart(2, '0')}: ${esc(storyMission.title)}</strong>
              <span id="zerg-story-obj-text" style="color:#fef08a;font-weight:800;">🎯 ${esc(storyMission.objectiveShort)}</span>
              <span style="color:#9cf5d2;font-size:0.72rem;">${esc(storyScale.intensityLabel)}</span>
            </div>`
          : ''
      }

      <div class="zerg-rts-shell race-${esc(p1Race.id)} univ-${isWc3Game ? 'wc3' : 'sc2'}${autoBaseMode ? ' action-cmd-mode' : ''}${isPhoneOrTouchGameplay() ? ' is-touch-device' : ''}" id="zerg-rts-shell">
        <div class="zerg-topbar">
          <div class="zerg-res-group">
            <span class="zerg-pill" style="color:${isWc3Game ? '#fde047' : '#67e8f9'};" title="${isWc3Game ? 'Gold (mined from Gold Mines)' : 'Minerals'}">${isWc3Game ? '🪙' : '💎'} <strong id="zerg-min">${isWc3Game ? '500' : '150'}</strong>${isWc3Game ? '<small style="opacity:0.75;margin-left:2px;">Gold</small>' : ''}</span>
            <span class="zerg-pill" style="color:#86efac;" title="${isWc3Game ? 'Lumber (chopped from Forest Trees)' : 'Vespene Gas'}">${isWc3Game ? '🪵' : '☢️'} <strong id="zerg-gas">${isWc3Game ? '150' : '0'}</strong>${isWc3Game ? '<small style="opacity:0.75;margin-left:2px;">Lumber</small>' : ''}</span>
            <span class="zerg-pill" id="zerg-sup-pill" style="color:#e9d5ff;">${isWc3Game ? '🍗' : (p1Race.usesLarva ? uInfo(0, 'overlord').icon : bInfo(0, 'supply_depot').icon)} <strong id="zerg-sup">12 / 14</strong>${isWc3Game ? '<small style="opacity:0.7;margin-left:2px;">/100</small>' : '<small style="opacity:0.7;margin-left:2px;">/200</small>'}</span>
            ${isWc3Game ? `<span class="zerg-pill" id="rts-wc3-upkeep" style="color:#86efac;" title="Warcraft 3 Upkeep Tier (No Upkeep ≤50 Food · Low ≤80 · High 81+)">⚖️ No Upkeep</span>` : ''}
            ${isWc3Game ? `<span class="zerg-pill" id="rts-wc3-daynight" style="color:#fde047;" title="Warcraft 3 Day/Night Cycle — Night supercharges Night Elf Moon Wells & Shadowmeld and Undead Blight!">☀️ DAY</span>` : ''}
            <span class="zerg-pill" style="color:#fde68a;">⏱️ <strong id="zerg-clock">0:00</strong></span>
            <span class="zerg-pill" style="color:#f0abfc;">⚡ <strong id="zerg-apm">0</strong> APM</span>
            <span class="zerg-pill" style="color:#fda4af;" title="Melee / Missile / Armor Upgrades">${isWc3Game ? '⚒️' : '🧬'} <strong id="zerg-upgs">0/0/0</strong></span>
            <span class="zerg-pill" style="color:#bae6fd;" title="Allied vs Enemy Main Bases">🏛️ <strong id="zerg-bases">2 vs 2</strong></span>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <button type="button" id="zerg-autobase-btn" class="btn ${autoBaseMode ? 'btn-gold' : 'btn-ghost'} btn-xs" title="Phone & Xbox Action Commander Mode: 100% Automated Basebuilding — control ONLY your Army & Hero Spells!">${autoBaseMode ? '🏗️ Auto-Base: ON (Action)' : '🏗️ Auto-Base: OFF'}</button>
            <button type="button" id="zerg-ping-atk" class="btn btn-primary btn-xs" title="Command your AI Ally to push enemy bases!">⚔️ Ally Attack!</button>
            <button type="button" id="zerg-ping-def" class="btn btn-gold btn-xs" title="Call your AI Ally back to defend your base!">🛡️ Ally Defend!</button>
            <button type="button" id="zerg-f1-btn" class="btn btn-ghost btn-xs" title="Select Idle ${esc(p1WorkerInfo.name)} [F1]">${p1WorkerInfo.icon} Idle [F1]</button>
            <button type="button" id="zerg-f2-btn" class="btn btn-ghost btn-xs" title="Select All Army [F2]">⚔️ Army [F2]</button>
            <button type="button" id="zerg-hatch-btn" class="btn btn-ghost btn-xs" title="Cycle ${esc(p1BaseInfo.name)}s [Space]">${p1BaseInfo.icon} Base [Space]</button>
          </div>
        </div>

        <div class="zerg-viewport-wrap">
          <canvas id="zerg-rts-canvas" class="mg-canvas" width="${VIEW_W}" height="${VIEW_H}"></canvas>
          <div id="rts-touch-stick" class="rts-touch-stick-zone" title="Drag thumb to steer your entire Army & Heroes!">
            <div id="rts-touch-stick-knob" class="rts-touch-stick-knob"></div>
          </div>
          <div id="rts-wc3-hero-dock" class="wc3-hero-dock"></div>
          <div id="zerg-banner-toast" class="zerg-banner-toast"></div>
          <div id="zerg-end-overlay" class="zerg-end-overlay">
            <div class="zerg-end-card" style="max-width:540px;">
              <div id="zerg-end-tag" class="tag tag-gold" style="margin-bottom:6px;">🏆 VICTORY</div>
              <h2 id="zerg-end-title" style="margin:2px 0 4px;font-size:1.45rem;">${esc(p1Race.victoryTitle)}</h2>
              <p id="zerg-end-sub" class="muted" style="font-size:0.82rem;margin:0;"></p>
              <div id="zerg-end-flirt-slot" style="margin-top:10px;text-align:left;"></div>
              <div class="zerg-stat-grid" id="zerg-end-stats"></div>
              <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;">
                <button type="button" id="zerg-end-continue" class="btn btn-gold">🏆 Collect Rewards &amp; Finish</button>
                <button type="button" id="zerg-end-rematch" class="btn btn-primary" title="${storyMission ? 'Replay this mission (scales harder as its MMR climbs!)' : 'Same own races · New enemy races & new random AI ally (unless fixed partner)!'}">${storyMission ? '🔁 Replay Mission (Higher MMR!)' : '🔁 Requeue (Same Race · New Foes)'}</button>
                ${
                  storyMission && storyMission.num < 15
                    ? `<button type="button" id="zerg-end-next-mission" class="btn btn-gold" style="background:linear-gradient(90deg,#ec4899,#f59e0b);color:#1a0714;font-weight:900;">➡️ Next Mission (#${String(storyMission.num + 1).padStart(2, '0')})</button>`
                    : ''
                }
                <button type="button" id="zerg-end-races" class="btn btn-ghost">${storyMission ? '💋 All 15 Missions' : '🎭 Switch Races'}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="zerg-cg-strip" id="zerg-cg-strip"></div>

        <!-- 📱🎮 PHONE & XBOX ACTION COMMANDER HUD (Active Hero Switcher + Live Spells + Army Commands!) -->
        <div class="rts-action-hud" id="rts-action-hud">
          <div class="rts-action-hero-strip">
            <div class="rts-action-hero-cards" id="rts-action-hero-cards"></div>
            <div class="row" style="gap:6px;align-items:center;">
              <span class="tag tag-emerald" id="rts-action-army-badge" style="font-size:0.68rem;">⚔️ Army: 3 · 🏗️ Base Automated</span>
            </div>
          </div>
          <div class="rts-action-controls-row">
            <div class="dim" style="font-size:0.68rem;max-width:340px;" id="rts-action-hint">
              🎮 <strong>L-Stick / Tap Map:</strong> Steer Army · <strong>[A]</strong> Charge · <strong>[X/Y]</strong> Hero Spells · <strong>[LB/RB]</strong> Cycle Hero · <strong>[RT]</strong> Army Burst · <strong>[B]</strong> Regroup
            </div>
            <div class="rts-action-spells" id="rts-action-spells"></div>
          </div>
        </div>

        <div class="zerg-console">
          <!-- Bottom-Left Live Interactive Minimap -->
          <div class="zerg-panel zerg-minimap-box">
            <canvas id="zerg-minimap-canvas" width="${MINIMAP_W}" height="${MINIMAP_H}"></canvas>
            <div style="font-size:0.6rem;color:#c4b5fd;display:flex;justify-content:space-between;width:100%;">
              <span>LMB: Pan · RMB: Order</span>
              <span>🔵You 🟡Ally 🔴🟣Foe</span>
            </div>
          </div>

          <!-- Bottom-Center Selection Wireframe Strip -->
          <div class="zerg-panel zerg-sel-panel">
            <div>
              <div class="zerg-sel-header">
                <strong id="zerg-sel-title">${p1BaseInfo.icon} ${esc(p1BaseInfo.name)}</strong>
                <span id="zerg-sel-sub" style="font-size:0.66rem;color:#c4b5fd;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(p1Race.macroHint || 'Right-Click Move/Attack/Harvest')}</span>
              </div>
              <div class="zerg-wireframes" id="zerg-wireframes"></div>
            </div>
            <div class="zerg-tooltip-bar" id="zerg-tooltip-bar">
              Tip: ${esc(p1Race.macroHint || 'Right-Click Smart Move/Attack/Harvest')} · [Ctrl+1..9] Groups
            </div>
          </div>

          <!-- Bottom-Right SC2 5×3 Grid Command Card -->
          <div class="zerg-panel">
            <div class="zerg-cmd-grid" id="zerg-cmd-grid"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  const mgCard = container.querySelector('.modal-card');
  const shellEl = document.getElementById('zerg-rts-shell');
  const canvas = document.getElementById('zerg-rts-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const minimapCanvas = document.getElementById('zerg-minimap-canvas');
  const mctx = minimapCanvas.getContext('2d', { alpha: false });

  const minEl = document.getElementById('zerg-min');
  const gasEl = document.getElementById('zerg-gas');
  const supEl = document.getElementById('zerg-sup');
  const supPillEl = document.getElementById('zerg-sup-pill');
  const clockEl = document.getElementById('zerg-clock');
  const apmEl = document.getElementById('zerg-apm');
  const upgsEl = document.getElementById('zerg-upgs');
  const basesEl = document.getElementById('zerg-bases');
  const cgStripEl = document.getElementById('zerg-cg-strip');
  const selTitleEl = document.getElementById('zerg-sel-title');
  const selSubEl = document.getElementById('zerg-sel-sub');
  const wfEl = document.getElementById('zerg-wireframes');
  const cmdGridEl = document.getElementById('zerg-cmd-grid');
  const tooltipEl = document.getElementById('zerg-tooltip-bar');
  const edgePanBtn = document.getElementById('zerg-edgepan-btn');
  const endOverlayEl = document.getElementById('zerg-end-overlay');

  // =========================================================================
  // 13. VICTORY / DEFEAT SUMMARY & CLEAN FINISH
  // =========================================================================
  function computeFinalResult(won, reason) {
    const apm = getLiveApm();
    const score = clamp(
      Math.round(
        (won ? 66 : 30) +
        Math.min(18, stats.unitsKilled * 0.45) +
        Math.min(14, stats.buildingsRazed * 2.5) +
        Math.min(8, stats.injectsDone * 1.4) +
        Math.min(6, apm * 0.05)
      ),
      26,
      100
    );
    const grade = gradeFromScore(score);
    const mmrDelta = won ? 26 : -14;
    const mins = Math.floor(matchTime / 60);
    const secs = String(Math.floor(matchTime % 60)).padStart(2, '0');
    const detail = won
      ? `ZvZ 2v2 Victory in ${mins}:${secs}! ${stats.unitsKilled} Kills · ${stats.buildingsRazed} Structures Razed · ${apm} APM!`
      : `${reason} (${mins}:${secs} · ${stats.unitsKilled} Kills · ${apm} APM).`;
    return { score, grade, won, detail, mmrDelta, apm, mins, secs };
  }

  function triggerMatchEnd(won, reason) {
    if (matchOutcome) return;
    matchOutcome = { won, reason };
    recordMatchStreakOutcome(storyMission ? storyMission.id : 'arcade_zerg_2v2', won);
    const r = computeFinalResult(won, reason);
    try {
      if (storyMission && won) speakStoryBeat('victory');
      else if (won) zergHype.onVictory();
      else zergHype.onDefeat();
    } catch {}
    if (won) {
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 36);
      screenAuraFlash('emerald');
      audio.playTrophyFanfare?.();
    } else {
      screenAuraFlash('crimson');
      screenPunch();
      playZergSfx('error');
    }

    const tagEl = document.getElementById('zerg-end-tag');
    const titleEl = document.getElementById('zerg-end-title');
    const subEl = document.getElementById('zerg-end-sub');
    const flirtEl = document.getElementById('zerg-end-flirt-slot');
    const statsEl = document.getElementById('zerg-end-stats');
    if (tagEl) {
      tagEl.textContent = won ? `🏆 VICTORY · ${r.grade.rank}-RANK (${r.score}%)` : `💀 DEFEAT · ${r.grade.rank}-RANK (${r.score}%)`;
      tagEl.className = `tag ${won ? 'tag-gold' : 'tag-crimson'}`;
    }
    if (titleEl) {
      titleEl.textContent = won ? p1Race.victoryTitle : p1Race.defeatTitle;
      titleEl.style.color = won ? '#4ade80' : '#fda4af';
    }
    if (subEl) subEl.textContent = reason;
    if (flirtEl) {
      try {
        flirtEl.innerHTML = renderAiFlirtBannerCardHtml({ mode: won ? 'victory' : 'defeat', heroName: p1Race.name, compact: true });
      } catch {}
    }
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="zerg-stat-box">⏱️ Match Time<br><strong style="color:#fde68a;">${r.mins}:${r.secs}</strong></div>
        <div class="zerg-stat-box">⚡ Live / Avg APM<br><strong style="color:#f0abfc;">${r.apm} APM</strong></div>
        <div class="zerg-stat-box">⚔️ Enemy Units Killed<br><strong style="color:#67e8f9;">${stats.unitsKilled}</strong> (AoE Booms: ${stats.banelingsDetonated})</div>
        <div class="zerg-stat-box">🏛️ Structures Razed<br><strong style="color:#86efac;">${stats.buildingsRazed}</strong> · Boosts: ${stats.injectsDone}</div>
      `;
    }
    endOverlayEl?.classList.add('show');
  }

  function finishAndReport() {
    if (finished) return;
    finished = true;
    const won = matchOutcome ? matchOutcome.won : stats.buildingsRazed >= 2 || stats.unitsKilled >= 12;
    const reason = matchOutcome?.reason || `Commander concluded the ${p1Race.short} 2v2 RTS skirmish.`;
    const r = computeFinalResult(won, reason);
    cleanupZergSwarmRts();
    onComplete?.({
      pct: r.score,
      score: r.score,
      grade: r.grade,
      won: r.won,
      teamWin: r.won,
      mmrTaskId: storyMission ? storyMission.id : 'arcade_zerg_2v2',
      mmrComboKey: storyMission ? null : comboKey,
      mmrComboLabel: storyMission ? '' : comboLabel,
      opponentMmr: storyScale ? storyScale.enemyAiMmr : sc2EnemyMmr,
      streakRecorded: true,
      detail: storyMission ? `${storyMission.icon} M${String(storyMission.num).padStart(2, '0')} ${storyMission.title}: ${r.detail}` : r.detail,
      outcomeSummary: storyMission ? `${storyMission.icon} M${String(storyMission.num).padStart(2, '0')} ${storyMission.title} (${storyMissionMmr} MMR) — ${reason}` : r.detail,
      mmrDelta: r.mmrDelta,
      streak: Math.max(1, Math.floor(stats.unitsKilled / 5)),
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  // =========================================================================
  // 14. SC2 PC KEYBOARD + MOUSE INPUT (CAPTURE-SAFE ESCAPE & ZERO CONTEXTMENU)
  // =========================================================================
  function cancelCommandModes() {
    if (placeBuildingType || commandMode || buildMenu || warpUnitType) {
      placeBuildingType = null;
      commandMode = null;
      buildMenu = null;
      warpUnitType = null;
      return true;
    }
    return false;
  }

  function centerCameraOn(wx, wy) {
    cam.x = clamp(wx - VIEW_W * 0.5, 0, WORLD_W - VIEW_W);
    cam.y = clamp(wy - VIEW_H * 0.5, 0, WORLD_H - VIEW_H);
  }

  function selectIdleDrone() {
    const idle = units.filter((u) => !u.dead && u.owner === 0 && u.type === 'drone' && u.order === 'idle');
    const wInfo = uInfo(0, 'drone');
    if (!idle.length) {
      showBanner(`${wInfo.icon} All ${wInfo.name}s are busy working! (Idle workers auto-route to resources!)`, false, '#67e8f9');
      return;
    }
    const d = idle[lastIdleDroneIdx % idle.length];
    lastIdleDroneIdx += 1;
    selectedIds = new Set([d.id]);
    activeSubgroupType = 'u:drone';
    cancelCommandModes();
    centerCameraOn(d.x, d.y);
    playZergSfx('select');
    recordApm();
  }

  function selectAllArmy() {
    const army = units.filter((u) => !u.dead && u.owner === 0 && getUnitDef(0, u.type).combat && (u.type !== 'queen' || !p1Race.usesLarva));
    if (!army.length) {
      const tip = p1Race.usesLarva
        ? 'Morph Zerglings [4 → Q → E]!'
        : `Build ${bInfo(0, 'spawning_pool').name} & press [5] to train ${uInfo(0, 'zergling').name}s!`;
      showBanner(`⚔️ No army units yet! ${tip}`, true);
      return;
    }
    selectedIds = new Set(army.map((u) => u.id));
    activeSubgroupType = null;
    cancelCommandModes();
    playZergSfx('select');
    recordApm();
  }

  function cycleHatcheries() {
    const hatches = buildings.filter((b) => !b.dead && b.owner === 0 && (b.type === 'hatchery' || b.type === 'lair'));
    if (!hatches.length) return;
    const h = hatches[lastHatchCycleIdx % hatches.length];
    lastHatchCycleIdx += 1;
    centerCameraOn(h.x, h.y);
    playZergSfx('select');
    recordApm();
  }

  function handleControlGroupKey(numStr, ctrl, shift) {
    const grp = controlGroups[numStr];
    if (!grp) return;
    recordApm();
    if (ctrl) {
      grp.clear();
      for (const id of selectedIds) {
        const e = getEntityById(id);
        if (e && e.owner === 0) grp.add(id);
      }
      playZergSfx('order');
      showBanner(`📌 Control Group [${numStr}] assigned (${grp.size})`, false, '#22d3ee');
      return;
    }
    if (shift) {
      for (const id of selectedIds) {
        const e = getEntityById(id);
        if (e && e.owner === 0) grp.add(id);
      }
      playZergSfx('order');
      return;
    }
    // Recall group (prune dead)
    const alive = [];
    for (const id of [...grp]) {
      const e = getEntityById(id);
      if (e && e.owner === 0) alive.push(e);
      else grp.delete(id);
    }
    if (!alive.length) return;
    selectedIds = new Set(alive.map((e) => e.id));
    activeSubgroupType = null;
    cancelCommandModes();
    playZergSfx('select');

    // Double-tap control group jumps camera!
    const now = performance.now();
    if (lastCgTapKey === numStr && now - lastCgTapTime < 360) {
      const ax = alive.reduce((s, e) => s + e.x, 0) / alive.length;
      const ay = alive.reduce((s, e) => s + e.y, 0) / alive.length;
      centerCameraOn(ax, ay);
    }
    lastCgTapKey = numStr;
    lastCgTapTime = now;
  }

  // Register capture keydown BEFORE bindMgQolToolbar so Escape cancels build/command modes cleanly!
  const onKeyDown = (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    keys[k] = true;
    keys[e.code] = true;

    if (e.key === 'Backspace') {
      // ALWAYS suppress browser Back navigation inside SC2, even while paused!
      e.preventDefault();
      if (!paused && !finished && !matchOutcome) cycleHatcheries();
      return;
    }

    if (e.key === 'F10') {
      // Authentic SC2: [F10] opens/closes the Game Menu (handled by bindMgQolToolbar)
      return;
    }

    if (e.key === 'Escape') {
      const menuOpen = document.getElementById('xbox-start-menu')?.getAttribute('data-open') === '1';
      if (menuOpen) return; // Let [Esc] close the already-open F10 menu
      // Authentic SC2: [Esc] NEVER opens the menu — it ONLY cancels build/targeting modes or the last queued production/upgrade!
      e.preventDefault();
      e.stopImmediatePropagation();
      if (cancelCommandModes()) {
        playZergSfx('select');
        return;
      }
      if (!paused && !finished && !matchOutcome) {
        const sel = getSelectedEntities();
        const queuedBldg = sel.find((b) => b.isBuilding && b.complete && Array.isArray(b.queue) && b.queue.length > 0);
        if (queuedBldg) {
          const job = queuedBldg.queue.pop();
          const p = players[0];
          let lbl = 'Production';
          if (job.kind === 'upgrade') {
            const udef = UPGRADE_DEFS[job.upgId];
            const lv = p.upgrades[job.upgId] || 0;
            const cost = udef?.costs ? udef.costs[lv] : [udef?.min || 0, udef?.gas || 0];
            p.minerals += cost[0] || 0;
            p.gas += cost[1] || 0;
            delete p.researching[job.upgId];
            lbl = udef?.name || 'Upgrade';
          } else if (job.kind === 'lair') {
            p.minerals += BLDG_DEFS.lair.min;
            p.gas += BLDG_DEFS.lair.gas;
            lbl = `${bInfo(0, 'lair').name} Upgrade`;
          } else if (job.kind === 'unit') {
            const udef = getUnitDef(0, job.unitType);
            p.minerals += udef?.min || 0;
            p.gas += udef?.gas || 0;
            lbl = uInfo(0, job.unitType).name || 'Unit';
          }
          recalcSupply(0);
          playZergSfx('select');
          showBanner(`↩️ Canceled ${lbl} (100% refunded!)`, false, '#fde047');
        }
      }
      return;
    }

    if (k === 'p') {
      e.preventDefault();
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }

    if (paused || finished || matchOutcome) return;

    // Prevent Enter/Space from accidentally firing any focused topbar/HUD button during RTS play
    if (e.key === 'Enter' && document.activeElement && document.activeElement.tagName === 'BUTTON') {
      e.preventDefault();
      document.activeElement.blur();
      return;
    }

    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      return;
    }
    if (e.key === 'F1') {
      e.preventDefault();
      selectIdleDrone();
      return;
    }
    if (e.key === 'F2') {
      e.preventDefault();
      selectAllArmy();
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
      if (autoBaseMode) {
        const c = getActionArmyCentroid();
        centerCameraOn(c.x, c.y);
        playZergSfx('select');
      } else {
        cycleHatcheries();
      }
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      if (autoBaseMode) {
        cycleActiveHero(e.shiftKey ? -1 : 1);
        return;
      }
      const sel = getSelectedEntities();
      const groups = getSubgroupList(sel);
      if (groups.length > 1) {
        const idx = groups.findIndex((g) => g.key === activeSubgroupType);
        activeSubgroupType = groups[(idx + 1) % groups.length].key;
        buildMenu = null;
        placeBuildingType = null;
        playZergSfx('select');
      }
      return;
    }

    if (autoBaseMode && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (k === 'x' || k === 'q' || e.code === 'Digit1') { e.preventDefault(); castActiveHeroSpell(0); return; }
      if (k === 'c' || k === 'w' || e.code === 'Digit2') { e.preventDefault(); castActiveHeroSpell(1); return; }
      if (k === 'e' || e.code === 'Digit3') { e.preventDefault(); triggerArmySpecialBurst(); return; }
      if (k === 'a') { e.preventDefault(); commandActionArmyCharge(); return; }
      if (k === 's' || k === 'b') { e.preventDefault(); commandActionArmyRetreat(); return; }
    }

    // Control Groups 1..9 (uses e.code Digit1-9 so Shift+1..9 & Ctrl+1..9 work on all keyboard layouts!)
    const digitMatch = /^Digit([1-9])$/.exec(e.code);
    if (digitMatch) {
      e.preventDefault();
      handleControlGroupKey(digitMatch[1], e.ctrlKey || e.metaKey, e.shiftKey);
      return;
    }

    // Authentic SC2 5×3 Grid Keys [Q W E R T / A S D F G / Y(Z) X C V B] (works on BOTH QWERTZ & QWERTY!)
    const gridKey = (e.code === 'KeyZ' || k === 'y') ? 'z' : k;
    const gridIdx = GRID_KEYS.indexOf(gridKey);
    if (gridIdx !== -1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const card = getCommandCardSlots();
      const slot = card.slots[gridIdx];
      if (slot && typeof slot.run === 'function') {
        slot.run();
        return;
      }
      // Optional convenience: Press [A] for Attack-Move if selection has no [A] ability/morph!
      if (gridKey === 'a' && card.slots[4] && card.slots[4].label === 'A-Move') {
        card.slots[4].run();
        return;
      }
    }
  };

  const onKeyUp = (e) => {
    keys[e.key.toLowerCase()] = false;
    keys[e.code] = false;
  };

  const onWindowBlur = () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    dragBox = null;
    middleDrag = null;
    minimapDragging = false;
    mouseOnCanvas = false;
    mouseSeen = false;
    edgePanVisX = 0;
    edgePanVisY = 0;
  };

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onWindowBlur);

  // Bind universal Velvet QoL toolbar AFTER our capture Escape listener!
  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_zerg_2v2',
    gameTitle: `${p1Race.icon} ${p1Race.name} · SC2 × WC3 2v2 RTS`,
    charId: activeComp?.id || charDef?.id || '',
    disableTeamBoost: true,
    menuKey: 'F10',
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountZergSwarmRts(container, { ...opts, skipLobby: true, rtsRaces: raceSel }),
    extraMenuActions: () => [
      {
        label: '🎭 Switch Race & Ally Lobby',
        cls: 'btn-primary',
        resumeOnClose: false,
        onClick: () => mountZergSwarmRts(container, { ...opts, skipLobby: false, rtsRaces: raceSel })
      },
      {
        label: '✓ Finish Match & Collect Rewards',
        cls: 'btn-gold',
        resumeOnClose: false,
        onClick: () => finishAndReport()
      }
    ]
  });

  // Prevent any plugged-in controller's B button from accidentally closing SC2 via global gamepad onBack!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') {
        container.querySelector('[data-xbox-menu-open]')?.click();
      } else if (btn === 'B' && !autoBaseMode) {
        cancelCommandModes();
      }
    },
    { dasMs: 9999, arrMs: 9999 }
  );

  // Remove generic phone overlay if injected (PC-native RTS stage!)
  if (mgCard) mgCard.querySelectorAll('.mlbb-touch-hud').forEach((n) => n.remove());

  // Prevent browser right-click context menu & mouse side/aux clicks EVERYWHERE while SC2 is open!
  const preventContext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    return false;
  };
  const onWindowAuxClick = (e) => {
    // Block right/middle/back/forward aux clicks from triggering browser shortcuts or closing modal
    if (e.button >= 1) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  const onWindowMouseDownGuard = (e) => {
    // Block mouse side Back/Forward buttons (3 & 4) so accidental thumb clicks never leave the game!
    if (e.button === 3 || e.button === 4) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    // If right-clicking slightly outside the canvas (e.g. on #modal-root or viewport rim while edge-panning),
    // suppress default AND clamp to canvas edge so your SC2 right-click command STILL goes through smoothly!
    if (e.button === 2 && !paused && !finished && !matchOutcome) {
      e.preventDefault();
      const onCanvas = e.target === canvas || e.target === minimapCanvas;
      const inMenu = Boolean(e.target?.closest?.('#xbox-start-menu, .zerg-end-overlay'));
      if (!onCanvas && !inMenu) {
        const pt = clientToCanvas(e.clientX, e.clientY);
        const cx = clamp(pt.x, 0, VIEW_W);
        const cy = clamp(pt.y, 0, VIEW_H);
        const wx = cam.x + cx;
        const wy = cam.y + cy;
        if (cancelCommandModes()) {
          playZergSfx('select');
          return;
        }
        const sel = getSelectedEntities();
        if (sel.length) {
          const targetEnt = pickEntityAt(wx, wy);
          const targetRes = pickResourceAt(wx, wy);
          issueGroupOrder(sel, 'smart', wx, wy, targetEnt, targetRes);
        }
      }
    }
  };
  const blurAfterHudClick = (e) => {
    const btn = e.target?.closest?.('button');
    if (btn && !btn.closest('#xbox-start-menu')) {
      setTimeout(() => { try { btn.blur(); } catch {} }, 0);
    }
  };

  // 🛡️ OPERA / BROWSER RIGHT-CLICK MOUSE GESTURE & ROCKER GESTURE BACK-NAVIGATION TRAP!
  // Rapid right-clicks + left-clicks or slight right-click drags in Opera trigger native History Back.
  // Pushing 2 same-URL guard states + re-pushing on `popstate` absorbs Opera's Back navigation seamlessly
  // so your live StarCraft 2 match NEVER closes or loses a single frame!
  let showedOperaTip = false;
  try {
    if (!window.history.state || !window.history.state.zergRtsGuard) {
      window.history.pushState({ zergRtsGuard: 1 }, '', window.location.href);
    }
    window.history.pushState({ zergRtsGuard: 2 }, '', window.location.href);
  } catch {}
  const onPopStateGuard = () => {
    if (finished) return;
    try {
      window.history.pushState({ zergRtsGuard: 2 }, '', window.location.href);
    } catch {}
    if (!showedOperaTip) {
      showedOperaTip = true;
      showBanner('🛡️ Blocked Opera Back gesture! Keep playing — tip: turn off Mouse/Rocker Gestures in Opera Settings.', false, '#67e8f9');
    }
  };
  const onBeforeUnloadGuard = (e) => {
    if (finished || matchOutcome) return;
    e.preventDefault();
    e.returnValue = '';
  };
  const onWindowPointerRightGuard = (e) => {
    // Only suppress mouse side Back/Forward buttons (3 & 4) on pointerdown/mouseup!
    // NEVER preventDefault() on pointerdown for button === 2 (right-click), because Chromium/Opera
    // suppresses the compatibility `mousedown` event when `pointerdown` is default-prevented!
    if (e.button === 3 || e.button === 4) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  const onWindowDragStartGuard = (e) => {
    e.preventDefault();
  };

  window.addEventListener('popstate', onPopStateGuard);
  window.addEventListener('beforeunload', onBeforeUnloadGuard);
  window.addEventListener('pointerdown', onWindowPointerRightGuard, { capture: true, passive: false });
  window.addEventListener('mouseup', onWindowPointerRightGuard, { capture: true, passive: false });
  window.addEventListener('dragstart', onWindowDragStartGuard, true);
  window.addEventListener('contextmenu', preventContext, true);
  window.addEventListener('auxclick', onWindowAuxClick, true);
  window.addEventListener('mousedown', onWindowMouseDownGuard, true);
  mgCard?.addEventListener('click', blurAfterHudClick);
  mgCard?.addEventListener('contextmenu', preventContext);
  shellEl?.addEventListener('contextmenu', preventContext);
  canvas.addEventListener('contextmenu', preventContext);
  minimapCanvas.addEventListener('contextmenu', preventContext);

  // Canvas Coordinate Helpers
  function clientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H
    };
  }

  function pickEntityAt(wx, wy) {
    // Prefer units over buildings for snappy SC2 micro — respect Team 0 Fog of War!
    let best = null;
    let bestD = Infinity;
    for (const u of units) {
      if (u.dead) continue;
      if (u.team !== 0 && !isVisibleToTeam0(u.x, u.y)) continue;
      if (u.team === 1 && isUnitStealthed(u)) continue;
      const d = dist(wx, wy, u.x, u.y);
      if (d <= u.radius + 9 && d < bestD) { bestD = d; best = u; }
    }
    if (best) return best;
    for (const b of buildings) {
      if (b.dead) continue;
      if (b.team === 1 && !isVisibleToTeam0(b.x, b.y) && !b.scoutedByTeam0) continue;
      const d = dist(wx, wy, b.x, b.y);
      if (d <= b.radius + 6 && d < bestD) { bestD = d; best = b; }
    }
    return best;
  }

  function pickResourceAt(wx, wy) {
    let best = null;
    let bestD = Infinity;
    for (const r of resources) {
      if (r.amount <= 0) continue;
      const d = dist(wx, wy, r.x, r.y);
      if (d <= r.radius + 10 && d < bestD) { bestD = d; best = r; }
    }
    return best;
  }

  const onCanvasMouseDown = (e) => {
    if (paused || finished || matchOutcome) return;
    const pt = clientToCanvas(e.clientX, e.clientY);
    const wx = cam.x + pt.x;
    const wy = cam.y + pt.y;

    // Middle-Mouse (or Alt+Left) Camera Pan Drag
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      middleDrag = { startX: e.clientX, startY: e.clientY, camStartX: cam.x, camStartY: cam.y };
      return;
    }

    // Right-Click: Cancel mode OR Smart Context Command!
    if (e.button === 2) {
      e.preventDefault();
      if (cancelCommandModes()) {
        playZergSfx('select');
        return;
      }
      const sel = getSelectedEntities();
      if (!sel.length) return;
      const targetEnt = pickEntityAt(wx, wy);
      const targetRes = pickResourceAt(wx, wy);
      issueGroupOrder(sel, 'smart', wx, wy, targetEnt, targetRes);
      return;
    }

    if (e.button !== 0) return;

    // 📱🎮 In Action Commander Mode (Phone/Xbox Auto-Base), NEVER select workers or buildings!
    // Tapping one of your Heroes switches Active Caster to them; tapping anywhere else sends your ENTIRE Army + Heroes!
    if (autoBaseMode) {
      const targetEnt = pickEntityAt(wx, wy);
      if (targetEnt && !targetEnt.isBuilding && targetEnt.owner === 0 && (targetEnt.isHero || getUnitDef(0, targetEnt.type).isHero)) {
        activeHeroId = targetEnt.id;
        actionAimOffX = 0;
        actionAimOffY = 0;
        addFx({ kind: 'ring', x: targetEnt.x, y: targetEnt.y, r: 10, maxR: 56, life: 0.5, maxLife: 0.5, col: '#facc15' });
        addFx({ kind: 'text', x: targetEnt.x, y: targetEnt.y - 34, text: `👑 ACTIVE: ${uInfo(0, targetEnt.type).name}`, col: '#fef08a', life: 1.2, maxLife: 1.2 });
        playZergSfx('select');
        audio.playSpark();
        return;
      }
      const army = getP1ControllableCombatUnits();
      if (army.length) {
        selectedIds = new Set(army.map((u) => u.id));
        const isEnemyClick = Boolean(targetEnt && targetEnt.team !== 0);
        const nearEnemy = isEnemyClick ? targetEnt : findNearestEnemy(0, wx, wy, 130, 'both');
        if (isEnemyClick || nearEnemy) {
          issueGroupOrder(army, 'attack', wx, wy, targetEnt || nearEnemy, null);
          addFx({ kind: 'ring', x: wx, y: wy, r: 8, maxR: 48, life: 0.45, maxLife: 0.45, col: '#f43f5e' });
        } else {
          issueGroupOrder(army, 'attack', wx, wy, null, null);
          addFx({ kind: 'ring', x: wx, y: wy, r: 8, maxR: 44, life: 0.45, maxLife: 0.45, col: '#38bdf8' });
        }
        playZergSfx('order');
        recordApm();
      }
      return;
    }

    // Left-Click during Building Placement (NEVER reuse a worker already walking to build!)
    if (placeBuildingType) {
      const sel = getSelectedEntities();
      const drones = sel.filter((u) => !u.isBuilding && u.type === 'drone');
      const freeDrones = drones.filter((u) => u.order !== 'build' && !u.buildSpec);
      const pool = freeDrones.length ? freeDrones : drones;
      const drone = pool.sort((a, b) => dist(a.x, a.y, wx, wy) - dist(b.x, b.y, wx, wy))[0];
      if (!drone) {
        showBanner(`${uInfo(0, 'drone').icon} Select a ${uInfo(0, 'drone').name} first!`, true);
        placeBuildingType = null;
        return;
      }
      if (orderDroneToBuild(0, drone, placeBuildingType, wx, wy)) {
        if (!e.shiftKey) {
          placeBuildingType = null;
          buildMenu = null;
        }
      }
      return;
    }

      // Left-Click during Command Targeting Mode (A-Move, Inject, Tumor, Transfuse, Chrono, Scan, Blink, Psi Storm, Blizzard, Holy Light, Yamato, Death Coil, etc.)!
    if (commandMode) {
      const sel = getSelectedEntities();
      const targetEnt = pickEntityAt(wx, wy);
      const targetRes = pickResourceAt(wx, wy);
      if (commandMode === 'inject' || commandMode === 'tumor' || commandMode === 'transfuse') {
        const queens = sel.filter((u) => !u.isBuilding && u.type === 'queen');
        const costE = commandMode === 'transfuse' ? 50 : 25;
        const targetHatchId = commandMode === 'inject' && targetEnt && targetEnt.isBuilding ? targetEnt.id : null;
        const readyQ =
          (targetHatchId && queens.find((q) => q.injectHatchId === targetHatchId && (e.shiftKey ? getQueenAvailableEnergy(q) >= costE : q.energy >= costE))) ||
          queens
            .filter((q) => (e.shiftKey ? getQueenAvailableEnergy(q) >= costE : q.energy >= costE))
            .sort((a, b) => dist(a.x, a.y, wx, wy) - dist(b.x, b.y, wx, wy))[0] ||
          queens
            .filter((q) => q.energy >= costE)
            .sort((a, b) => dist(a.x, a.y, wx, wy) - dist(b.x, b.y, wx, wy))[0] ||
          queens[0];
        if (readyQ) executeQueenAbility(readyQ, commandMode, wx, wy, targetEnt, false, e.shiftKey);
      } else if (commandMode === 'chrono' || commandMode === 'scan') {
        const bases = sel.filter((b) => isTownHallEntity(b));
        executeTownHallAbility(0, bases, commandMode, wx, wy, targetEnt);
      } else if (commandMode === 'warp_in' && warpUnitType) {
        if (!warpInUnitAtPylonField(0, sel, warpUnitType, wx, wy)) return;
        if (!e.shiftKey) { commandMode = null; warpUnitType = null; }
        return;
      } else if (commandMode === 'land_building') {
        orderTerranLandAt(0, sel, wx, wy);
      } else if (commandMode === 'root_ancient') {
        orderAncientRootAt(0, sel, wx, wy);
      } else if (
        commandMode === 'blink' || commandMode === 'yamato' || commandMode === 'psi_storm' ||
        commandMode === 'blizzard' || commandMode === 'holy_light' || commandMode === 'shield_restore' ||
        commandMode === 'moon_heal' || commandMode === 'death_coil' || commandMode === 'frost_nova' ||
        commandMode === 'ensnare'
      ) {
        executeUnitActiveAbility(sel, commandMode, wx, wy, targetEnt);
      } else if (commandMode === 'tumor_spread') {
        const tumor = sel.find((b) => b.isBuilding && b.type === 'creep_tumor' && b.complete && !b.childSpawned && b.tumorCd <= 0);
        if (tumor) {
          if (isOnCreep(wx, wy) && dist(tumor.x, tumor.y, wx, wy) <= 265) {
            tumor.childSpawned = true;
            createBuilding(0, 'creep_tumor', wx, wy, false);
            playZergSfx('tumor');
            recordApm();
          } else {
            showBanner('🟣 Child spread must be placed on Creep/Blight within range of parent!', true);
            return;
          }
        }
      } else {
        issueGroupOrder(sel, commandMode, wx, wy, targetEnt, targetRes);
      }
      if (!e.shiftKey) commandMode = null;
      return;
    }

    // Start Selection Click or Drag Box
    dragBox = { startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y, shift: e.shiftKey, ctrl: e.ctrlKey };
  };

  const onWindowMouseMove = (e) => {
    mouseSeen = true;
    mouseClientX = e.clientX;
    mouseClientY = e.clientY;
    mouseOverConsole = Boolean(e.target?.closest?.('.zerg-console, .zerg-cg-strip, #xbox-start-menu, .zerg-end-overlay'));
    const rect = canvas.getBoundingClientRect();
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    mouseOnCanvas = inside;
    if (inside || dragBox) {
      const pt = clientToCanvas(e.clientX, e.clientY);
      mouseCanvasX = pt.x;
      mouseCanvasY = pt.y;
      mouseWorldX = clamp(cam.x + pt.x, 0, WORLD_W);
      mouseWorldY = clamp(cam.y + pt.y, 0, WORLD_H);
      if (dragBox) {
        dragBox.curX = clamp(pt.x, 0, VIEW_W);
        dragBox.curY = clamp(pt.y, 0, VIEW_H);
      }
    }
    if (middleDrag) {
      const scale = VIEW_W / Math.max(1, rect.width);
      cam.x = clamp(middleDrag.camStartX - (e.clientX - middleDrag.startX) * scale, 0, WORLD_W - VIEW_W);
      cam.y = clamp(middleDrag.camStartY - (e.clientY - middleDrag.startY) * scale, 0, WORLD_H - VIEW_H);
    }
    if (minimapDragging) {
      panFromMinimapClient(e.clientX, e.clientY);
    }
  };

  // When cursor exits past the browser window border (e.g. slammed to monitor edge), keep scrolling in that direction!
  const onDocMouseLeave = (e) => {
    if (!document.hasFocus()) {
      mouseSeen = false;
      return;
    }
    mouseSeen = true;
    mouseClientX = clamp(e.clientX, 0, window.innerWidth);
    mouseClientY = clamp(e.clientY, 0, window.innerHeight);
    mouseOverConsole = false;
  };

  const onWindowMouseUp = (e) => {
    if (e.button === 1 || middleDrag) {
      middleDrag = null;
    }
    if (minimapDragging && e.button === 0) {
      minimapDragging = false;
    }
    if (dragBox && e.button === 0) {
      const db = dragBox;
      dragBox = null;
      const bw = Math.abs(db.curX - db.startX);
      const bh = Math.abs(db.curY - db.startY);

      if (bw < 8 && bh < 8) {
        // Single Click or Double-Click!
        const wx = cam.x + db.startX;
        const wy = cam.y + db.startY;
        const hit = pickEntityAt(wx, wy);
        const now = performance.now();

        if (hit && hit.owner === 0) {
          recordApm();
          const isDoubleClick = hit.id === lastClickEntId && now - lastClickTime < 380;
          if (isDoubleClick || db.ctrl) {
            // Double-Click or Ctrl+Click:
            // - For buildings: select ALL friendly buildings of that same type (Hatchery/Lair unified!)
            // - For units: select all visible friendly units of that same type!
            if (!db.shift) selectedIds.clear();
            if (hit.isBuilding) {
              const matchTownHall = isTownHallEntity(hit);
              for (const b of buildings) {
                if (b.dead || b.owner !== 0) continue;
                if (matchTownHall ? isTownHallEntity(b) : b.type === hit.type) {
                  selectedIds.add(b.id);
                }
              }
            } else {
              for (const u of units) {
                if (u.dead || u.owner !== 0 || u.type !== hit.type) continue;
                if (u.x >= cam.x - 28 && u.x <= cam.x + VIEW_W + 28 && u.y >= cam.y - 28 && u.y <= cam.y + VIEW_H + 28) {
                  selectedIds.add(u.id);
                }
              }
            }
            selectedIds.add(hit.id);
            activeSubgroupType = getSubgroupKeyForEntity(hit);
          } else if (db.shift) {
            if (selectedIds.has(hit.id)) selectedIds.delete(hit.id);
            else selectedIds.add(hit.id);
          } else {
            selectedIds = new Set([hit.id]);
            activeSubgroupType = getSubgroupKeyForEntity(hit);
          }
          buildMenu = null;
          placeBuildingType = null;
          playZergSfx('select');
          lastClickEntId = hit.id;
          lastClickTime = now;
        } else if (!db.shift) {
          selectedIds.clear();
          activeSubgroupType = null;
          cancelCommandModes();
        }
      } else {
        // SC2 Green Drag-Box Selection (prefers combat/worker units over buildings & larva!)
        const x0 = cam.x + Math.min(db.startX, db.curX);
        const y0 = cam.y + Math.min(db.startY, db.curY);
        const x1 = cam.x + Math.max(db.startX, db.curX);
        const y1 = cam.y + Math.max(db.startY, db.curY);

        const combatAndWorkers = [];
        const larvaAndEggs = [];
        const bldgs = [];

        for (const u of units) {
          if (u.dead || u.owner !== 0) continue;
          if (u.x >= x0 && u.x <= x1 && u.y >= y0 && u.y <= y1) {
            if (u.type === 'larva' || u.type === 'egg') larvaAndEggs.push(u);
            else combatAndWorkers.push(u);
          }
        }
        for (const b of buildings) {
          if (b.dead || b.owner !== 0) continue;
          if (b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1) bldgs.push(b);
        }

        const picked = combatAndWorkers.length ? combatAndWorkers : larvaAndEggs.length ? larvaAndEggs : bldgs;
        if (picked.length) {
          recordApm();
          if (!db.shift) selectedIds.clear();
          for (const ent of picked) selectedIds.add(ent.id);
          activeSubgroupType = null;
          buildMenu = null;
          placeBuildingType = null;
          playZergSfx('select');
        }
      }
    }
  };

  function panFromMinimapClient(clientX, clientY) {
    const rect = minimapCanvas.getBoundingClientRect();
    const rx = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const ry = clamp((clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    centerCameraOn(rx * WORLD_W, ry * WORLD_H);
  }

  const onMinimapMouseDown = (e) => {
    if (paused || finished || matchOutcome) return;
    const rect = minimapCanvas.getBoundingClientRect();
    const rx = clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const ry = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1);
    const wx = rx * WORLD_W;
    const wy = ry * WORLD_H;

    if (e.button === 2) {
      e.preventDefault();
      const sel = getSelectedEntities();
      if (sel.length) {
        issueGroupOrder(sel, commandMode === 'attack' ? 'attack' : 'smart', wx, wy);
        commandMode = null;
      }
      return;
    }
    if (e.button === 0) {
      if (commandMode === 'attack' || commandMode === 'move' || commandMode === 'patrol' || commandMode === 'rally') {
        const sel = getSelectedEntities();
        issueGroupOrder(sel, commandMode, wx, wy);
        commandMode = null;
        return;
      }
      minimapDragging = true;
      centerCameraOn(wx, wy);
    }
  };

  canvas.addEventListener('mousedown', onCanvasMouseDown);
  minimapCanvas.addEventListener('mousedown', onMinimapMouseDown);
  window.addEventListener('mousemove', onWindowMouseMove);
  document.documentElement.addEventListener('mouseleave', onDocMouseLeave);
  window.addEventListener('mouseup', onWindowMouseUp);

  // Quick HUD Buttons
  const onEdgePanToggle = () => {
    edgePanEnabled = !edgePanEnabled;
    if (edgePanBtn) {
      edgePanBtn.textContent = edgePanEnabled ? '🖱️ Edge-Pan ON' : '🖱️ Edge-Pan OFF';
      edgePanBtn.classList.toggle('btn-gold', edgePanEnabled);
      edgePanBtn.classList.toggle('btn-ghost', !edgePanEnabled);
    }
    audio.playClick();
  };
  const onPingAtk = () => {
    const scoutedFoe = buildings.find((b) => !b.dead && b.team === 1 && b.scoutedByTeam0 && (b.type === 'hatchery' || b.type === 'lair'))
      || buildings.find((b) => !b.dead && b.team === 1 && b.scoutedByTeam0);
    const px = scoutedFoe ? scoutedFoe.x : 5240;
    const py = scoutedFoe ? scoutedFoe.y : 640;
    allyOrder = { mode: 'attack', x: px, y: py, until: animT + 28 };
    addFx({ kind: 'ping', x: px, y: py, col: '#fbbf24', life: 2.2, maxLife: 2.2 });
    playZergSfx('ping');
    showBanner(`⚔️ Pinged ${allyName}: ATTACK THROUGH THE PASSES!`, false, '#fbbf24');
    recordApm();
  };
  const onPingDef = () => {
    const myBase = buildings.find((b) => !b.dead && b.owner === 0 && (b.type === 'hatchery' || b.type === 'lair'));
    const px = myBase ? myBase.x : 560;
    const py = myBase ? myBase.y : 3560;
    allyOrder = { mode: 'defend', x: px, y: py, until: animT + 25 };
    addFx({ kind: 'ping', x: px, y: py, col: '#22d3ee', life: 2.2, maxLife: 2.2 });
    playZergSfx('ping');
    showBanner(`🛡️ Pinged ${allyName}: DEFEND OUR BASE!`, false, '#22d3ee');
    recordApm();
  };

  edgePanBtn?.addEventListener('click', onEdgePanToggle);
  document.getElementById('zerg-safe-menu-btn')?.addEventListener('click', () => {
    container.querySelector('[data-xbox-menu-open]')?.click();
  });
  document.getElementById('zerg-autobase-btn')?.addEventListener('click', () => {
    autoBaseManualOverride = true;
    autoBaseMode = !autoBaseMode;
    shellEl?.classList.toggle('action-cmd-mode', autoBaseMode);
    const abBtn = document.getElementById('zerg-autobase-btn');
    if (abBtn) {
      abBtn.textContent = autoBaseMode ? '🏗️ Auto-Base: ON (Action)' : '🏗️ Auto-Base: OFF';
      abBtn.classList.toggle('btn-gold', autoBaseMode);
      abBtn.classList.toggle('btn-ghost', !autoBaseMode);
    }
    if (autoBaseMode) {
      cancelCommandModes();
      ensureActionStarterHero();
      showBanner('🏗️ Auto-Base ON! Your base builds itself — control ONLY your Army & Hero Spells!', false, '#fde047');
    } else {
      showBanner('🛠️ Classic SC2/WC3 Full Basebuilding Mode restored!', false, '#67e8f9');
    }
    audio.playSpark();
    try { window.dispatchEvent(new Event('resize')); } catch {}
  });

  // Phone Floating Virtual Stick for 360° Direct Army Steering!
  const touchStickEl = document.getElementById('rts-touch-stick');
  const touchStickKnobEl = document.getElementById('rts-touch-stick-knob');
  const updateTouchStickVisual = (dx, dy) => {
    if (touchStickKnobEl) touchStickKnobEl.style.transform = `translate(${Math.round(dx * 34)}px, ${Math.round(dy * 34)}px)`;
  };
  const onStickDown = (ev) => {
    if (!autoBaseMode) return;
    ev.preventDefault();
    ev.stopPropagation();
    const r = touchStickEl.getBoundingClientRect();
    touchStick.active = true;
    touchStick.pointerId = ev.pointerId;
    touchStick.cx = r.left + r.width * 0.5;
    touchStick.cy = r.top + r.height * 0.5;
    try { touchStickEl.setPointerCapture(ev.pointerId); } catch {}
    onStickMove(ev);
  };
  const onStickMove = (ev) => {
    if (!touchStick.active || ev.pointerId !== touchStick.pointerId) return;
    ev.preventDefault();
    const rx = (ev.clientX - touchStick.cx) / 42;
    const ry = (ev.clientY - touchStick.cy) / 42;
    const mag = Math.hypot(rx, ry);
    touchStick.dx = mag > 1 ? rx / mag : rx;
    touchStick.dy = mag > 1 ? ry / mag : ry;
    updateTouchStickVisual(touchStick.dx, touchStick.dy);
  };
  const onStickUp = (ev) => {
    if (!touchStick.active || ev.pointerId !== touchStick.pointerId) return;
    touchStick.active = false;
    touchStick.pointerId = -1;
    touchStick.dx = 0;
    touchStick.dy = 0;
    updateTouchStickVisual(0, 0);
  };
  touchStickEl?.addEventListener('pointerdown', onStickDown);
  touchStickEl?.addEventListener('pointermove', onStickMove);
  touchStickEl?.addEventListener('pointerup', onStickUp);
  touchStickEl?.addEventListener('pointercancel', onStickUp);

  // Action Commander HUD Click Bindings (Hero Switcher Pills + Big Spell/Army Action Buttons!)
  document.getElementById('rts-action-hud')?.addEventListener('click', (ev) => {
    const heroBtn = ev.target.closest('[data-action-pick-hero]');
    if (heroBtn) {
      const hid = Number(heroBtn.getAttribute('data-action-pick-hero'));
      const hu = units.find((u) => !u.dead && u.owner === 0 && u.id === hid);
      if (hu) {
        activeHeroId = hu.id;
        actionAimOffX = 0;
        actionAimOffY = 0;
        centerCameraOn(hu.x, hu.y);
        addFx({ kind: 'ring', x: hu.x, y: hu.y, r: 10, maxR: 58, life: 0.55, maxLife: 0.55, col: '#facc15' });
        addFx({ kind: 'text', x: hu.x, y: hu.y - 34, text: `👑 ACTIVE: ${uInfo(0, hu.type).name}`, col: '#fef08a', life: 1.2, maxLife: 1.2 });
        playZergSfx('select');
        audio.playSpark();
      }
      return;
    }
    const actBtn = ev.target.closest('[data-action-cmd]');
    if (!actBtn || paused || matchOutcome) return;
    const cmd = actBtn.getAttribute('data-action-cmd');
    if (cmd === 'spell1') castActiveHeroSpell(0);
    else if (cmd === 'spell2') castActiveHeroSpell(1);
    else if (cmd === 'charge') commandActionArmyCharge();
    else if (cmd === 'retreat') commandActionArmyRetreat();
    else if (cmd === 'burst') triggerArmySpecialBurst();
    else if (cmd === 'next_hero') cycleActiveHero(1);
  });

  document.getElementById('zerg-ping-atk')?.addEventListener('click', onPingAtk);
  document.getElementById('zerg-ping-def')?.addEventListener('click', onPingDef);
  document.getElementById('zerg-f1-btn')?.addEventListener('click', selectIdleDrone);
  document.getElementById('zerg-f2-btn')?.addEventListener('click', selectAllArmy);
  document.getElementById('zerg-hatch-btn')?.addEventListener('click', cycleHatcheries);
  document.getElementById('rts-wc3-hero-dock')?.addEventListener('click', (ev) => {
    const hBtn = ev.target.closest('[data-wc3-focus-hero]');
    if (hBtn) {
      const hid = Number(hBtn.getAttribute('data-wc3-focus-hero'));
      const hu = units.find((u) => !u.dead && u.id === hid);
      if (hu) {
        selectedIds = new Set([hu.id]);
        activeSubgroupType = getSubgroupKeyForEntity(hu);
        cam.x = clamp(hu.x - VIEW_W * 0.5, 0, Math.max(0, WORLD_W - VIEW_W));
        cam.y = clamp(hu.y - VIEW_H * 0.5, 0, Math.max(0, WORLD_H - VIEW_H));
        playZergSfx('select');
      }
      return;
    }
    const aBtn = ev.target.closest('[data-wc3-focus-altar]');
    if (aBtn) {
      const alt = buildings.find((b) => !b.dead && b.owner === 0 && b.type === 'altar');
      if (alt) {
        selectedIds = new Set([alt.id]);
        activeSubgroupType = getSubgroupKeyForEntity(alt);
        cam.x = clamp(alt.x - VIEW_W * 0.5, 0, Math.max(0, WORLD_W - VIEW_W));
        cam.y = clamp(alt.y - VIEW_H * 0.5, 0, Math.max(0, WORLD_H - VIEW_H));
        playZergSfx('select');
      } else {
        selectIdleDrone();
        showBanner(`👑 Select a ${uInfo(0, 'drone').name} → press [Z] then [D] to build ${bInfo(0, 'altar').name}!`, false, '#fde047');
      }
    }
  });
  document.getElementById('zerg-end-continue')?.addEventListener('click', finishAndReport);
  document.getElementById('zerg-end-rematch')?.addEventListener('click', () => {
    const liveParty = getActivePartyContext();
    if (!liveParty.hasHumanPartner && isRandomAiAllyMode()) {
      rollRandomAiAllyForGame({ gameId: 'arcade_zerg_2v2', playerMmr: Number(opts?.skillCalibration?.mmr || 1000) });
    }
    const savedPrefs = opts?.savedRacePrefs || loadSavedRtsRaces();
    mountZergSwarmRts(container, {
      ...opts,
      storyMissionId: storyMission ? storyMission.id : null,
      arenaMatch: null,
      mmrMatchup: null,
      skipLobby: true,
      requeue: true,
      rtsRaces: { ...savedPrefs }
    });
  });
  document.getElementById('zerg-end-next-mission')?.addEventListener('click', () => {
    if (!storyMission) return;
    const nextNum = Math.min(15, storyMission.num + 1);
    const nextId = `arcade_rts_mission_${String(nextNum).padStart(2, '0')}`;
    const savedPrefs = opts?.savedRacePrefs || loadSavedRtsRaces();
    mountZergSwarmRts(container, {
      ...opts,
      storyMissionId: nextId,
      arenaMatch: null,
      mmrMatchup: null,
      skipLobby: true,
      requeue: true,
      rtsRaces: { ...savedPrefs }
    });
  });
  document.getElementById('zerg-end-races')?.addEventListener('click', () => mountZergSwarmRts(container, { ...opts, storyMissionId: storyMission ? storyMission.id : null, skipLobby: false, requeue: false, rtsRaces: opts?.savedRacePrefs || loadSavedRtsRaces() }));
  document.getElementById('zerg-switch-races-btn')?.addEventListener('click', () => mountZergSwarmRts(container, { ...opts, storyMissionId: storyMission ? storyMission.id : null, skipLobby: false, requeue: false, rtsRaces: opts?.savedRacePrefs || loadSavedRtsRaces() }));

  // Delegate clicks on Command Card, Control Group Tabs & Wireframe Strip
  let latestCardSlots = [];
  const onCmdGridClick = (e) => {
    const btn = e.target.closest('[data-cmd-idx]');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-cmd-idx'));
    const slot = latestCardSlots[idx];
    if (slot && typeof slot.run === 'function') slot.run();
  };
  const onCmdGridHover = (e) => {
    const btn = e.target.closest('[data-cmd-idx]');
    if (!btn || !tooltipEl) return;
    const idx = Number(btn.getAttribute('data-cmd-idx'));
    const slot = latestCardSlots[idx];
    if (slot) tooltipEl.textContent = `[${slot.key.toUpperCase()}] ${slot.label}: ${slot.desc}`;
  };
  const onCgClick = (e) => {
    const tab = e.target.closest('[data-cg-key]');
    if (!tab) return;
    handleControlGroupKey(tab.getAttribute('data-cg-key'), e.ctrlKey, e.shiftKey);
  };
  let lastWfClickId = null;
  let lastWfClickTime = 0;
  const onWfClick = (e) => {
    const card = e.target.closest('[data-wf-id]');
    if (!card) return;
    const id = Number(card.getAttribute('data-wf-id'));
    const ent = getEntityById(id);
    if (!ent) return;
    const now = performance.now();
    const isDbl = id === lastWfClickId && now - lastWfClickTime < 360;
    lastWfClickId = id;
    lastWfClickTime = now;
    if (e.ctrlKey || isDbl) {
      // SC2 Wireframe Ctrl+Click / Double-Click: filter selection to all of that type!
      const targetKey = getSubgroupKeyForEntity(ent);
      const filtered = getSelectedEntities().filter((x) => getSubgroupKeyForEntity(x) === targetKey);
      selectedIds = new Set(filtered.length ? filtered.map((x) => x.id) : [id]);
      activeSubgroupType = targetKey;
    } else if (e.shiftKey) {
      selectedIds.delete(id);
    } else {
      selectedIds = new Set([id]);
      activeSubgroupType = getSubgroupKeyForEntity(ent);
    }
    playZergSfx('select');
  };

  cmdGridEl?.addEventListener('click', onCmdGridClick);
  cmdGridEl?.addEventListener('mouseover', onCmdGridHover);
  cgStripEl?.addEventListener('click', onCgClick);
  wfEl?.addEventListener('click', onWfClick);

  // =========================================================================
  // 15. 60FPS CANVAS RENDERING (KAWAII CHIBI ZERG UNITS, BUILDINGS & WORLD)
  // =========================================================================
  const INK_COL = '#1c092b';

  function drawSparkleStar(x, y, r, col = '#ffffff') {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.closePath();
    ctx.fill();
  }

  // Expressive Carbot-Kawaii eyes + rosy blush cheeks (zero shadowBlur = locked 60fps!)
  function drawKawaiiFace(opts) {
    const {
      x = 0, y = 0, sep = 4, eyeR = 2.4,
      style = 'cute', // 'cute' | 'fierce' | 'happy' | 'queen' | 'derp'
      blush = true, blushCol = 'rgba(255, 128, 178, 0.62)',
      mouth = 'smile', // 'smile' | 'cat' | 'blep' | 'fangs' | 'none'
      blinkSeed = 0,
      vertical = false // true when facing +X (rotated unit coords)
    } = opts;
    const blinking = Math.sin(animT * 1.15 + blinkSeed * 4.13) > 0.965;
    const e1x = vertical ? x : x - sep;
    const e1y = vertical ? y - sep : y;
    const e2x = vertical ? x : x + sep;
    const e2y = vertical ? y + sep : y;

    // Soft rosy blush cheeks
    if (blush) {
      ctx.fillStyle = blushCol;
      if (vertical) {
        ctx.beginPath();
        ctx.ellipse(x - eyeR * 0.75, y - sep - eyeR * 0.65, eyeR * 0.65, eyeR * 0.95, 0, 0, Math.PI * 2);
        ctx.ellipse(x - eyeR * 0.75, y + sep + eyeR * 0.65, eyeR * 0.65, eyeR * 0.95, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(x - sep - eyeR * 0.55, y + eyeR * 0.95, eyeR * 0.95, eyeR * 0.62, 0, 0, Math.PI * 2);
        ctx.ellipse(x + sep + eyeR * 0.55, y + eyeR * 0.95, eyeR * 0.95, eyeR * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Eyes
    if (blinking || style === 'happy') {
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = Math.max(1.3, eyeR * 0.52);
      ctx.lineCap = 'round';
      for (const [ex, ey] of [[e1x, e1y], [e2x, e2y]]) {
        ctx.beginPath();
        if (vertical) {
          ctx.arc(ex + eyeR * 0.2, ey, eyeR * 0.72, Math.PI * 0.58, Math.PI * 1.42);
        } else {
          ctx.arc(ex, ey + eyeR * 0.2, eyeR * 0.78, Math.PI * 1.12, Math.PI * 1.88);
        }
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const ex = i === 0 ? e1x : e2x;
        const ey = i === 0 ? e1y : e2y;
        // Glossy dark anime eye
        ctx.fillStyle = INK_COL;
        ctx.beginPath();
        ctx.arc(ex, ey, eyeR, 0, Math.PI * 2);
        ctx.fill();
        // Big starlight catchlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(
          ex + (vertical ? eyeR * 0.28 : -eyeR * 0.3),
          ey + (vertical ? -eyeR * 0.28 : -eyeR * 0.32),
          eyeR * 0.42,
          0,
          Math.PI * 2
        );
        ctx.fill();
        // Tiny secondary sparkle
        ctx.beginPath();
        ctx.arc(
          ex + (vertical ? -eyeR * 0.28 : eyeR * 0.32),
          ey + (vertical ? eyeR * 0.26 : eyeR * 0.28),
          eyeR * 0.2,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Cute eyelashes for Queen / Princess styles!
        if (style === 'queen') {
          ctx.strokeStyle = INK_COL;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          if (vertical) {
            const sgn = i === 0 ? -1 : 1;
            ctx.moveTo(ex + eyeR * 0.1, ey + sgn * eyeR * 0.9);
            ctx.lineTo(ex + eyeR * 0.75, ey + sgn * eyeR * 1.45);
          } else {
            const sgn = i === 0 ? -1 : 1;
            ctx.moveTo(ex + sgn * eyeR * 0.85, ey - eyeR * 0.35);
            ctx.lineTo(ex + sgn * eyeR * 1.45, ey - eyeR * 0.85);
          }
          ctx.stroke();
        }
        // Adorable grumpy-determined eyebrows for fierce fighters!
        if (style === 'fierce') {
          ctx.strokeStyle = INK_COL;
          ctx.lineWidth = Math.max(1.3, eyeR * 0.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          if (vertical) {
            const sgn = i === 0 ? -1 : 1;
            ctx.moveTo(ex - eyeR * 0.7, ey + sgn * eyeR * 1.05);
            ctx.lineTo(ex + eyeR * 0.45, ey - sgn * eyeR * 0.45);
          } else {
            const sgn = i === 0 ? -1 : 1;
            ctx.moveTo(ex + sgn * eyeR * 1.05, ey - eyeR * 1.15);
            ctx.lineTo(ex - sgn * eyeR * 0.55, ey - eyeR * 0.55);
          }
          ctx.stroke();
        }
      }
    }

    // Mouths!
    if (mouth !== 'none') {
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = Math.max(1.1, eyeR * 0.44);
      ctx.lineCap = 'round';
      if (vertical) {
        const mx = x + eyeR * 0.75;
        if (mouth === 'blep') {
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.ellipse(mx + eyeR * 0.45, y, eyeR * 0.65, eyeR * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (mouth === 'fangs') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(mx - 0.5, y - eyeR * 0.85);
          ctx.lineTo(mx + eyeR * 0.95, y - eyeR * 0.45);
          ctx.lineTo(mx - 0.5, y - eyeR * 0.15);
          ctx.moveTo(mx - 0.5, y + eyeR * 0.85);
          ctx.lineTo(mx + eyeR * 0.95, y + eyeR * 0.45);
          ctx.lineTo(mx - 0.5, y + eyeR * 0.15);
          ctx.fill();
        } else if (mouth === 'cat') {
          ctx.beginPath();
          ctx.arc(mx - eyeR * 0.15, y - eyeR * 0.45, eyeR * 0.45, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(mx - eyeR * 0.15, y + eyeR * 0.45, eyeR * 0.45, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(mx - eyeR * 0.25, y, eyeR * 0.65, -0.7, 0.7);
          ctx.stroke();
        }
      } else {
        const my = y + eyeR * 1.1;
        if (mouth === 'blep') {
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.ellipse(x, my + eyeR * 0.3, eyeR * 0.55, eyeR * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (mouth === 'cat') {
          ctx.beginPath();
          ctx.arc(x - eyeR * 0.45, my, eyeR * 0.45, 0.1, Math.PI - 0.1);
          ctx.arc(x + eyeR * 0.45, my, eyeR * 0.45, 0.1, Math.PI - 0.1);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, my - eyeR * 0.2, eyeR * 0.65, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }
      }
    }
  }

  function drawResourceNode(r) {
    if (r.amount <= 0) return;
    const sx = r.x - cam.x;
    const sy = r.y - cam.y;
    if (sx < -45 || sx > VIEW_W + 45 || sy < -45 || sy > VIEW_H + 45) return;

    // WARCRAFT 3 RESOURCE BASE ART (Gold Mine + Gold Ore Piles + Lush Timber Forest Groves!)
    if (r.universe === 'WC3') {
      const frac = 0.62 + 0.38 * (r.amount / r.maxAmount);
      ctx.save();
      ctx.translate(sx, sy);
      if (r.kind === 'mineral') {
        if (r.isMineCenter) {
          // Iconic Warcraft 3 Gold Mine Archway with Timber Beams & Glowing Golden Cavern!
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.beginPath();
          ctx.ellipse(0, 7, 25, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          // Golden rock mound
          ctx.fillStyle = '#a16207';
          ctx.strokeStyle = INK_COL;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 2, 21 * frac, Math.PI, 0);
          ctx.lineTo(21 * frac, 10);
          ctx.lineTo(-21 * frac, 10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Glowing mine tunnel entrance
          ctx.fillStyle = '#422006';
          ctx.beginPath();
          ctx.arc(0, 8, 10 * frac, Math.PI, 0);
          ctx.lineTo(10 * frac, 10);
          ctx.lineTo(-10 * frac, 10);
          ctx.closePath();
          ctx.fill();
          // Warm wooden timber archway frame
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(-11 * frac, 10);
          ctx.lineTo(-11 * frac, -4 * frac);
          ctx.lineTo(11 * frac, -4 * frac);
          ctx.lineTo(11 * frac, 10);
          ctx.stroke();
          // Stacked gleaming Gold Bars & Coins at the entrance!
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#713f12';
          ctx.lineWidth = 1.2;
          for (const [gx, gy, gr] of [[-7, 8, 4.6], [0, 6, 5.4], [7, 8, 4.4], [-3, 3, 3.8], [4, 3, 3.6]]) {
            ctx.beginPath();
            ctx.arc(gx * frac, gy * frac, gr * frac, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          drawSparkleStar(0, -10 * frac, 4.5 + Math.sin(animT * 5 + r.id) * 1.4, '#fef08a');
        } else {
          // Gleaming Warcraft 3 Gold Nugget Ore Vein beside the Gold Mine!
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.beginPath();
          ctx.ellipse(0, 5, 14 * frac, 8 * frac, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#d97706';
          ctx.strokeStyle = INK_COL;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(-4, 2, 8 * frac, 6.5 * frac, -0.25, 0, Math.PI * 2);
          ctx.ellipse(5, 1, 7.5 * frac, 6 * frac, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(-2, -3 * frac, 5.2 * frac, 0, Math.PI * 2);
          ctx.arc(4, -2 * frac, 4.1 * frac, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          const glint = Math.sin(animT * 4 + r.id) * 0.5 + 0.5;
          if (glint > 0.58) drawSparkleStar(2, -7 * frac, 3.2 + glint * 2, '#fef9c3');
        }
      } else {
        // Warcraft 3 Lush Swaying Timber Forest Grove (choppable directly for Lumber!)
        if (r.extractorId) {
          ctx.restore();
          return;
        }
        const sway = Math.sin(animT * 2.2 + r.id) * 1.6;
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath();
        ctx.ellipse(1, 8, 23, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        const trees = [
          { x: -9, y: 2, s: 0.92, col: '#15803d', hi: '#4ade80' },
          { x: 9, y: 3, s: 0.88, col: '#166534', hi: '#34d399' },
          { x: 0, y: -4, s: 1.08, col: '#16a34a', hi: '#86efac' }
        ];
        for (const tr of trees) {
          // Warm bark trunk
          ctx.fillStyle = '#78350f';
          ctx.strokeStyle = INK_COL;
          ctx.lineWidth = 1.4;
          ctx.fillRect(tr.x - 2.6 * tr.s, tr.y + 1, 5.2 * tr.s, 9 * tr.s);
          ctx.strokeRect(tr.x - 2.6 * tr.s, tr.y + 1, 5.2 * tr.s, 9 * tr.s);
          // Layered kawaii evergreen canopy
          ctx.fillStyle = tr.col;
          ctx.beginPath();
          ctx.arc(tr.x + sway * 0.5, tr.y - 3 * tr.s, 11 * tr.s * frac, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = tr.hi;
          ctx.beginPath();
          ctx.arc(tr.x - 2.5 + sway * 0.7, tr.y - 6.5 * tr.s, 5.5 * tr.s * frac, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    if (r.kind === 'mineral') {
      const frac = 0.58 + 0.42 * (r.amount / r.maxAmount);
      const colMain = r.rich ? '#f59e0b' : '#22d3ee';
      const colHi = r.rich ? '#fef08a' : '#cffafe';
      const colDark = r.rich ? '#b45309' : '#0284c7';
      ctx.save();
      ctx.translate(sx, sy);
      // Soft crystal bed shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 5, 16 * frac, 8 * frac, 0, 0, Math.PI * 2);
      ctx.fill();
      // Plump glossy kawaii gem shards with crisp ink outline!
      for (let i = 0; i < 4; i++) {
        const a = (i - 1.5) * 0.52;
        const len = (14 + (i % 2) * 6.5) * frac;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = i % 2 === 0 ? colMain : colDark;
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-5.5, 5);
        ctx.lineTo(-3, -len * 0.65);
        ctx.lineTo(0, -len);
        ctx.lineTo(3.5, -len * 0.62);
        ctx.lineTo(5.5, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Shiny gem highlight facet
        ctx.fillStyle = colHi;
        ctx.beginPath();
        ctx.moveTo(-1.5, 2);
        ctx.lineTo(-0.5, -len + 2.5);
        ctx.lineTo(2.4, -len * 0.5);
        ctx.lineTo(1.8, 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Animated 4-point kawaii sparkle star!
      const glint = Math.sin(animT * 3.6 + r.id) * 0.5 + 0.5;
      if (glint > 0.62) {
        drawSparkleStar(Math.sin(r.id) * 5, -10 * frac, 3.2 + glint * 2.5, '#ffffff');
      }
      ctx.restore();
    } else {
      // Vespene Geyser (if no Extractor on top) — cute bubbling mint-emerald spring!
      if (r.extractorId) return;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(2, 5, 24, 19, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.stroke();

      const pulse = Math.sin(animT * 4 + r.id) * 2.5;
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(0, 0, 12.5 + pulse * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath();
      ctx.arc(-3.5, -3.5, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Cute floating soap-like Vespene bubbles with white shine!
      for (let i = 0; i < 3; i++) {
        const ph = (animT * 0.85 + i * 0.33 + r.id * 0.1) % 1;
        const bx = Math.sin(ph * 6.5 + i * 2) * 7;
        const by = -ph * 25;
        const br = 3.5 + ph * 3.5;
        ctx.fillStyle = `rgba(110, 231, 183, ${(1 - ph) * 0.78})`;
        ctx.strokeStyle = `rgba(236, 253, 245, ${(1 - ph) * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawWatchtower(wt) {
    const sx = wt.x - cam.x;
    const sy = wt.y - cam.y;
    if (sx < -130 || sx > VIEW_W + 130 || sy < -130 || sy > VIEW_H + 130) return;

    const ringCol = wt.ownerTeam === 0 ? 'rgba(34, 211, 238, 0.4)' : wt.ownerTeam === 1 ? 'rgba(244, 63, 94, 0.4)' : 'rgba(148, 163, 184, 0.24)';
    ctx.save();
    ctx.translate(sx, sy);

    // Capture zone
    ctx.strokeStyle = ringCol;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, wt.captureRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Radar sensor pulse if owned!
    if (wt.ownerTeam >= 0) {
      ctx.strokeStyle = wt.ownerTeam === 0
        ? `rgba(103, 232, 249, ${(1 - wt.pulse) * 0.65})`
        : `rgba(253, 164, 175, ${(1 - wt.pulse) * 0.65})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 20 + wt.pulse * (wt.captureRadius + 24), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Kawaii Star-Crystal Xel'Naga Shrine!
    ctx.fillStyle = '#312e81';
    ctx.strokeStyle = INK_COL;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + animT * 0.25;
      const px = Math.cos(a) * 21;
      const py = Math.sin(a) * 21;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = wt.ownerTeam === 0 ? '#22d3ee' : wt.ownerTeam === 1 ? '#fb7185' : '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();

    const orbCol = wt.ownerTeam === 0 ? '#67e8f9' : wt.ownerTeam === 1 ? '#fda4af' : '#e2e8f0';
    ctx.fillStyle = orbCol;
    ctx.beginPath();
    ctx.arc(0, 0, 8 + Math.sin(animT * 5) * 1.4, 0, Math.PI * 2);
    ctx.fill();
    drawSparkleStar(0, 0, 5.5, '#ffffff');
    ctx.restore();
  }

  function drawHpBar(sx, sy, w, hp, maxHp, energy = 0, maxEnergy = 0, progress = -1, shield = 0, maxShield = 0) {
    // Protoss Cyan Plasma Shield Bar right above green HP bar!
    if (maxShield > 0) {
      const sf = clamp(shield / Math.max(1, maxShield), 0, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(sx - w * 0.5 - 1, sy - 5, w + 2, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(sx - w * 0.5, sy - 4, w * sf, 2.5);
    }
    const frac = clamp(hp / Math.max(1, maxHp), 0, 1);
    const col = frac > 0.55 ? '#22c55e' : frac > 0.28 ? '#facc15' : '#ef4444';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(sx - w * 0.5 - 1, sy - 1, w + 2, 5);
    ctx.fillStyle = col;
    ctx.fillRect(sx - w * 0.5, sy, w * frac, 3);

    if (maxEnergy > 0) {
      const ef = clamp(energy / maxEnergy, 0, 1);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
      ctx.fillRect(sx - w * 0.5 - 1, sy + 4, w + 2, 4);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(sx - w * 0.5, sy + 5, w * ef, 2);
    }
    if (progress >= 0) {
      const py = maxEnergy > 0 ? sy + 9 : sy + 5;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(sx - w * 0.5 - 1, py, w + 2, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(sx - w * 0.5, py + 1, w * clamp(progress, 0, 1), 2);
    }
  }

  function drawBuilding(b) {
    const sx = b.x - cam.x;
    const sy = b.y - cam.y;
    if (sx < -95 || sx > VIEW_W + 95 || sy < -95 || sy > VIEW_H + 95) return;

    const pm = PLAYER_META[b.owner];
    const bRace = players[b.owner]?.race;
    const isSel = selectedIds.has(b.id);
    const breath = Math.sin(animT * 3.1 + b.id * 1.3);
    const pulse = breath * 0.036 + 1;
    const flash = b.hitFlash > 0;

    ctx.save();
    ctx.translate(sx, sy);

    // Protoss glowing cyan Plasma Shield ring OR distinct Race accent aura!
    if (b.maxShield > 0 && b.shield > 1) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 3.2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bRace && bRace.id !== 'zerg' && (b.type === 'hatchery' || b.type === 'lair')) {
      ctx.strokeStyle = bRace.accent || '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Protoss Nexus Chrono Boost swirling cyan ring!
    if (b.chronoTimer > 0) {
      ctx.save();
      ctx.rotate(animT * 3.2);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Crisp green selection ring with soft inner glow (+ Protoss Pylon Power Field when selected!)
    if (isSel) {
      if (b.type === 'supply_depot' && b.complete && bRace?.needsPowerField) {
        const pRad = bRace.powerFieldRadius || 235;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.07)';
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, pRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.35)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Glowing Purple Inject Progress Ring + Stack Counter Badge on Zerg Hatchery / Lair!
    if (b.injectTimer > 0) {
      const frac = 1 - b.injectTimer / b.injectTotal;
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.32)';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 9.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#f0abfc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius + 9.5, -Math.PI * 0.5, -Math.PI * 0.5 + frac * Math.PI * 2);
      ctx.stroke();
      const totalInj = 1 + (b.injectQueue || 0);
      if (totalInj > 1) {
        ctx.fillStyle = 'rgba(88, 28, 135, 0.94)';
        ctx.strokeStyle = '#f0abfc';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(b.radius - 10, -b.radius - 14, 34, 16, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fdf4ff';
        ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`×${totalInj}`, b.radius + 7, -b.radius - 6);
      }
    }

    // Authentic Race-Specific Construction Visuals! (Zerg Cocoon vs Terran/Human/Orc Scaffold vs Protoss Warp-In vs Undead Portal vs Night Elf Sapling!)
    if (!b.complete) {
      const prog = b.buildProgress / Math.max(1, b.buildTime);
      const r = b.radius * (0.62 + prog * 0.38);
      if (bRace?.id === 'protoss') {
        // Protoss Shimmering Cyan Warp-In Hologram + Vertical Warp Beam!
        ctx.fillStyle = `rgba(56, 189, 248, ${0.18 + prog * 0.25})`;
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, animT * 2, animT * 2 + Math.PI * 1.6);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(103, 232, 249, 0.28)';
        ctx.fillRect(-r * 0.28, -95, r * 0.56, 95);
        drawSparkleStar(0, 0, 5 + Math.sin(animT * 8) * 1.8, '#ffffff');
      } else if (bRace?.id === 'undead') {
        // Undead Swirling Emerald-Purple Summoning Portal!
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.rotate(-animT * 2.2);
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * 4 * Math.PI) / 5;
          if (i === 0) ctx.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
          else ctx.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      } else if (bRace?.workerBuildMode === 'construct') {
        // Terran / Human / Orc Construction Scaffolding Frame!
        const s = r * 0.82;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.strokeStyle = bRace.id === 'terran' ? '#facc15' : bRace.id === 'orc' ? '#ef4444' : '#93c5fd';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(-s, -s, s * 2, s * 2);
        ctx.fillRect(-s, s - s * 2 * prog, s * 2, s * 2 * prog);
        ctx.fillStyle = bRace.accent || '#38bdf8';
        ctx.globalAlpha = 0.5;
        ctx.fillRect(-s + 3, s - s * 2 * prog, s * 2 - 6, s * 2 * prog);
        ctx.globalAlpha = 1;
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bInfo(b.owner, b.type).icon, 0, 0);
      } else if (bRace?.id === 'nightelf') {
        // Night Elf Growing Emerald Moon Sapling!
        ctx.fillStyle = 'rgba(6, 78, 59, 0.72)';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawSparkleStar(0, -r * 0.2, 5 + Math.sin(animT * 6) * 1.5, '#6ee7b7');
      } else {
        // Authentic Zerg pulsing Morphing Cocoon!
        const rZ = r * pulse;
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath();
        ctx.ellipse(2, 6, rZ * 1.05, rZ * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#581c87';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, rZ * 1.04, rZ * 0.94, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = pm.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, rZ * 0.72, -2.3, -0.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, rZ * 0.72, 0.8, 2.3);
        ctx.stroke();
        ctx.fillStyle = 'rgba(245, 208, 254, 0.42)';
        ctx.beginPath();
        ctx.ellipse(-rZ * 0.28, -rZ * 0.34, rZ * 0.34, rZ * 0.18, -0.5, 0, Math.PI * 2);
        ctx.fill();
        drawKawaiiFace({ x: 0, y: rZ * 0.08, sep: rZ * 0.24, eyeR: Math.max(2.2, rZ * 0.1), style: 'happy', mouth: 'cat', blinkSeed: b.id });
        drawSparkleStar(rZ * 0.48, -rZ * 0.48, 3.5 + Math.sin(animT * 6 + b.id) * 1.2, '#f5d0fe');
      }
      ctx.restore();
      drawHpBar(sx, sy - b.radius - 10, b.radius * 1.4, b.hp, b.maxHp, 0, 0, prog, b.shield, b.maxShield);
      return;
    }

    // Soft grounded shadow (offset when Terran Lifted Off into the air!)
    const bLiftY = b.lifted ? -18 + Math.sin(animT * 5 + b.id) * 2.5 : (b.uprooted ? Math.sin(animT * 7 + b.id) * 2.4 : 0);
    ctx.fillStyle = b.lifted ? 'rgba(10, 3, 18, 0.34)' : 'rgba(10, 3, 18, 0.48)';
    ctx.beginPath();
    ctx.ellipse(b.lifted ? 6 : 3, b.lifted ? 16 : 6.5, b.radius * 1.06, b.radius * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    if (bLiftY !== 0) ctx.translate(0, bLiftY);

    // Terran Lifted-Off Jet Thruster Exhaust Flames!
    if (b.lifted) {
      for (const txOff of [-b.radius * 0.45, b.radius * 0.45]) {
        ctx.fillStyle = Math.sin(animT * 28 + txOff) > 0 ? '#38bdf8' : '#fde047';
        ctx.beginPath();
        ctx.moveTo(txOff - 5, b.radius * 0.65);
        ctx.lineTo(txOff, b.radius * 0.65 + 14 + Math.random() * 5);
        ctx.lineTo(txOff + 5, b.radius * 0.65);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Night Elf Uprooted Living Ancient Walking Roots!
    if (b.uprooted) {
      const stride = Math.sin(animT * 8 + b.id) * 6;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-b.radius * 0.35, b.radius * 0.45);
      ctx.lineTo(-b.radius * 0.48, b.radius * 0.96 + stride);
      ctx.moveTo(b.radius * 0.35, b.radius * 0.45);
      ctx.lineTo(b.radius * 0.48, b.radius * 0.96 - stride);
      ctx.stroke();
    }

    const r = b.radius * (bRace?.id === 'zerg' ? pulse : 1.0);
    const baseFill = flash ? '#ffffff' : '#4a1d6b';
    const baseHi = flash ? '#ffffff' : '#6b21a8';

    // AUTHENTIC NON-ZERG RACE ARCHITECTURE (Terran Steel, Protoss Gold/Crystal, Human Castles, Orc War-Huts, Night Elf Living Ancients, Undead Obsidian Ziggurats!)
    if (bRace && bRace.id !== 'zerg') {
      const bi = bInfo(b.owner, b.type);
      const isHall = b.type === 'hatchery' || b.type === 'lair';
      const isLair = b.type === 'lair';
      const isSupply = b.type === 'supply_depot';
      const isDef = b.type === 'spine_crawler' || b.type === 'spore_crawler';
      const pal = bRace.id === 'terran' ? { main: '#334155', trim: '#38bdf8', hi: '#94a3b8' }
        : bRace.id === 'protoss' ? { main: '#ca8a04', trim: '#38bdf8', hi: '#fef08a' }
        : bRace.id === 'human' ? { main: '#475569', trim: '#3b82f6', hi: '#cbd5e1' }
        : bRace.id === 'orc' ? { main: '#7c2d12', trim: '#ef4444', hi: '#fb923c' }
        : bRace.id === 'nightelf' ? { main: '#065f46', trim: '#34d399', hi: '#a7f3d0' }
        : { main: '#1e1b4b', trim: '#4ade80', hi: '#a855f7' };

      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.4;

      if (isSupply) {
        if (bRace.id === 'protoss') {
          // Iconic Golden Floating Crystal Pylon!
          ctx.fillStyle = flash ? '#ffffff' : pal.main;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.15); ctx.lineTo(r * 0.82, 0); ctx.lineTo(0, r * 1.05); ctx.lineTo(-r * 0.82, 0);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.44 + Math.sin(animT * 5 + b.id) * 1.5, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          drawSparkleStar(0, 0, 5.2, '#ffffff');
        } else if (bRace.id === 'nightelf') {
          // Glowing Moon Well Healing Fountain!
          ctx.fillStyle = flash ? '#ffffff' : '#e2e8f0';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#2dd4bf';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.beginPath();
          ctx.ellipse(-r * 0.22, -r * 0.22, r * 0.28, r * 0.14, -0.4, 0, Math.PI * 2);
          ctx.fill();
          drawSparkleStar(r * 0.25, -r * 0.25, 4.2, '#ffffff');
        } else if (bRace.id === 'undead') {
          // Stepped Obsidian Frost Ziggurat!
          ctx.fillStyle = flash ? '#ffffff' : pal.main;
          ctx.fillRect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76);
          ctx.strokeRect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76);
          ctx.fillStyle = '#312e81';
          ctx.fillRect(-r * 0.56, -r * 0.56, r * 1.12, r * 1.12);
          ctx.strokeRect(-r * 0.56, -r * 0.56, r * 1.12, r * 1.12);
          ctx.fillStyle = '#67e8f9';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else if (bRace.id === 'orc') {
          // Armed Spiked Orc Burrow!
          ctx.fillStyle = flash ? '#ffffff' : pal.main;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            ctx.moveTo(Math.cos(a - 0.16) * r * 0.8, Math.sin(a - 0.16) * r * 0.8);
            ctx.lineTo(Math.cos(a) * r * 1.24, Math.sin(a) * r * 1.24);
            ctx.lineTo(Math.cos(a + 0.16) * r * 0.8, Math.sin(a + 0.16) * r * 0.8);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = pm.color;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else if (bRace.id === 'human') {
          // Cozy Medieval Royal-Blue Alliance Farm!
          ctx.fillStyle = flash ? '#ffffff' : '#fef3c7';
          ctx.fillRect(-r * 0.85, -r * 0.35, r * 1.7, r * 1.1);
          ctx.strokeRect(-r * 0.85, -r * 0.35, r * 1.7, r * 1.1);
          ctx.fillStyle = pm.color;
          ctx.beginPath();
          ctx.moveTo(-r * 1.0, -r * 0.25); ctx.lineTo(0, -r * 1.08); ctx.lineTo(r * 1.0, -r * 0.25);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-r * 0.3, r * 0.1, r * 0.6, r * 0.55);
        } else {
          // Terran Armored Steel Supply Depot with Yellow Hazard Trim!
          ctx.fillStyle = flash ? '#ffffff' : pal.main;
          ctx.beginPath();
          ctx.roundRect(-r * 0.92, -r * 0.86, r * 1.84, r * 1.72, 6);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-r * 0.72, -r * 0.66, r * 1.44, 4);
          ctx.fillRect(-r * 0.72, r * 0.54, r * 1.44, 4);
          ctx.fillStyle = pm.color;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
      } else {
        // Race-Authentic Town Hall / Production / Tech / Defense Architecture!
        const s = r * 0.88;
        if (bRace.id === 'protoss') {
          // Octagonal Gilded Protoss Geometry with Glowing Cyan Core!
          ctx.fillStyle = flash ? '#ffffff' : pal.main;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = pm.color;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
          ctx.fill();
        } else if (bRace.id === 'terran') {
          // Armored Metallic Terran Command / Barracks / Factory / Starport!
          ctx.fillStyle = flash ? '#ffffff' : pal.main;
          ctx.beginPath();
          ctx.roundRect(-s, -s * 0.9, s * 2, s * 1.8, isDef ? r * 0.5 : 8);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = pm.color;
          ctx.fillRect(-s * 0.82, -s * 0.72, s * 1.64, s * 0.32);
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(0, s * 0.1, r * 0.44, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          if (isLair) {
            // Spinning Orbital Radar Dish!
            ctx.save();
            ctx.rotate(animT * 2.4);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.55, -0.8, 0.8);
            ctx.stroke();
            ctx.restore();
          }
        } else if (bRace.id === 'nightelf') {
          // Living Emerald Canopy Ancient Tree!
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            ctx.fillStyle = flash ? '#ffffff' : (i % 2 === 0 ? '#059669' : '#047857');
            ctx.beginPath();
            ctx.arc(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48, r * 0.46, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = pm.color;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else if (bRace.id === 'undead') {
          // Gothic Obsidian Necropolis / Crypt / Temple / Boneyard with Glowing Green Core!
          ctx.fillStyle = flash ? '#ffffff' : pal.main;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const rr = i % 2 === 0 ? r * 1.06 : r * 0.76;
            if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = pm.color;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else {
          // Human Royal Stone Castle / Orc Spiked War Hall!
          ctx.fillStyle = flash ? '#ffffff' : pal.main;
          ctx.beginPath();
          ctx.roundRect(-s, -s, s * 2, s * 2, isHall ? 12 : 7);
          ctx.fill(); ctx.stroke();
          // 4 Corner Battlements / War Spikes!
          for (const [cx, cy] of [[-s, -s], [s, -s], [-s, s], [s, s]]) {
            ctx.fillStyle = bRace.id === 'orc' ? '#fef3c7' : pal.hi;
            ctx.beginPath();
            ctx.arc(cx * 0.85, cy * 0.85, r * 0.24, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = pm.color;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }

        // Cute expressive kawaii face + crisp structure icon badge!
        if (isHall) {
          drawKawaiiFace({ x: 0, y: r * 0.12, sep: r * 0.22, eyeR: Math.max(2.4, r * 0.085), style: isLair ? 'fierce' : 'happy', mouth: 'smile', blinkSeed: b.id });
          if (isLair) {
            ctx.font = 'bold 14px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('👑', 0, -r * 0.55);
          }
        } else {
          ctx.font = `bold ${Math.max(13, Math.round(r * 0.62))}px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(bi.icon, 0, 1);
        }
      }

      // Unpowered Protoss warning badge!
      if (needsPylonPower(b.owner, b.type) && !isPoweredByPylon(b.owner, b.x, b.y)) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.92)';
        ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ NO PYLON', 0, -r - 2);
      }
      // Protoss Warp Gate swirling cyan portal ring + Ready status!
      if (b.isWarpGate) {
        ctx.strokeStyle = (b.warpCd || 0) <= 0 ? '#67e8f9' : 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, r + 5, animT * 2.5, animT * 2.5 + Math.PI * 1.65);
        ctx.stroke();
        ctx.setLineDash([]);
        if (b.owner === 0) {
          ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = (b.warpCd || 0) <= 0 ? '#67e8f9' : '#94a3b8';
          ctx.fillText((b.warpCd || 0) <= 0 ? '💠 WARP READY' : `⏳ ${Math.ceil(b.warpCd)}s`, 0, r + 11);
        }
      }
      // Terran Attached Swappable Add-On Module (Reactor = twin cyan cores; Tech Lab = amber core)!
      if (b.addon && !b.lifted) {
        const ax = r + 13;
        const ay = 5;
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = b.addon === 'reactor' ? '#38bdf8' : '#f59e0b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ax - 11, ay - 10, 22, 20, 5);
        ctx.fill(); ctx.stroke();
        if (b.addon === 'reactor') {
          ctx.fillStyle = '#67e8f9';
          ctx.beginPath();
          ctx.arc(ax - 4, ay, 3.6, 0, Math.PI * 2);
          ctx.arc(ax + 4, ay, 3.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(ax, ay, 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Orc Burrow Peon Garrison Badge (shows how many Peons are firing spears inside!)
      if (bRace.id === 'orc' && b.type === 'supply_depot' && (b.garrisonedPeons?.length || 0) > 0) {
        ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText(`👹×${b.garrisonedPeons.length}`, 0, r + 10);
      }
      // Night Elf Moon Well Aqua Water Reservoir Bar!
      if (bRace.id === 'nightelf' && b.type === 'supply_depot' && b.moonWaterMax > 0) {
        const wf = clamp((b.moonWater || 0) / b.moonWaterMax, 0, 1);
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(-16, r + 3, 32, 4.5);
        ctx.fillStyle = wf > 0.2 ? '#2dd4bf' : '#f59e0b';
        ctx.fillRect(-15, r + 4, 30 * wf, 2.5);
      }
      ctx.restore();
      // Protoss Shield Battery Live Active Shield Restore Beam!
      if (b.shieldBeamTargetId) {
        const stgt = getEntityById(b.shieldBeamTargetId);
        if (stgt) {
          ctx.save();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 6);
          ctx.lineTo(stgt.x - cam.x, stgt.y - cam.y);
          ctx.stroke();
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.restore();
        }
      }
      // Draw rally line, HP/Shield/Energy/Queue bars, and queue pill cleanly below!
      if (isSel && b.owner === 0 && (isHall || isProductionBuildingForRace(0, b.type))) {
        ctx.save();
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.78)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(b.rallyX - cam.x, b.rallyY - cam.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(b.rallyX - cam.x, b.rallyY - cam.y, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      const qProg = b.queue.length ? 1 - b.queue[0].left / Math.max(0.1, b.queue[0].total) : -1;
      if (isSel || b.hp < b.maxHp || b.shield < b.maxShield || qProg >= 0) {
        drawHpBar(sx, sy - b.radius - 11, Math.max(32, b.radius * 1.35), b.hp, b.maxHp, b.energy || 0, b.maxEnergy || 0, qProg, b.shield || 0, b.maxShield || 0);
      }
      if (b.queue.length > 0 && b.owner === 0) {
        const q0 = b.queue[0];
        const qIcon = q0.kind === 'upgrade'
          ? (UPGRADE_DEFS[q0.upgId]?.icon || '🧬')
          : q0.kind === 'lair'
          ? bInfo(0, 'lair').icon
          : uInfo(0, q0.unitType).icon;
        const qLbl = b.queue.length > 1 ? `${qIcon}×${b.queue.length}` : `${qIcon}${Math.ceil(q0.left)}s`;
        ctx.save();
        ctx.font = 'bold 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const bw = Math.max(34, ctx.measureText(qLbl).width + 8);
        const bx = sx;
        const by = sy + b.radius + 11;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = b.chronoTimer > 0 ? '#fde047' : '#38bdf8';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(bx - bw * 0.5, by - 8, bw, 15, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#bae6fd';
        ctx.fillText(qLbl, bx, by);
        ctx.restore();
      }
      return;
    }

    // Distinct Hand-Crafted Carbot-Kawaii Zerg Architecture for ALL 13 Structures!
    if (b.type === 'hatchery' || b.type === 'lair') {
      const isLair = b.type === 'lair';
      // 6 plump scalloped bio-petals radiating softly
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = flash ? '#ffffff' : (i % 2 === 0 ? '#5b21b6' : '#4c1d95');
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(r * 0.56, 0, r * 0.46, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Team-color carapace ridge stripe
        ctx.fillStyle = pm.color;
        ctx.beginPath();
        ctx.ellipse(r * 0.64, 0, r * 0.24, r * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Cozy central Nursery Dome
      ctx.fillStyle = flash ? '#ffffff' : (isLair ? '#7e22ce' : '#6b21a8');
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glossy pastel dome rim
      ctx.strokeStyle = isLair ? '#f0abfc' : pm.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      // Candy shine highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, -r * 0.28, r * 0.26, r * 0.14, -0.45, 0, Math.PI * 2);
      ctx.fill();
      // Cute Hatchery/Lair Nursery Face right in the cozy heart!
      drawKawaiiFace({
        x: 0, y: r * 0.04, sep: r * 0.2, eyeR: isLair ? 4.4 : 3.8,
        style: isLair ? 'queen' : 'cute', mouth: 'cat', blinkSeed: b.id
      });
      // Lair Royal Twin Crown Horns + Floating Golden-Pink Gem Tiara!
      if (isLair) {
        ctx.fillStyle = '#f0abfc';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2;
        // Left & Right sweeping crown horns
        ctx.beginPath();
        ctx.moveTo(-r * 0.45, -r * 0.35);
        ctx.quadraticCurveTo(-r * 0.82, -r * 0.72, -r * 0.28, -r * 0.88);
        ctx.quadraticCurveTo(-r * 0.48, -r * 0.55, -r * 0.22, -r * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(r * 0.45, -r * 0.35);
        ctx.quadraticCurveTo(r * 0.82, -r * 0.72, r * 0.28, -r * 0.88);
        ctx.quadraticCurveTo(r * 0.48, -r * 0.55, r * 0.22, -r * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cute mini golden crown perched on top!
        const bob = Math.sin(animT * 4.2 + b.id) * 1.8;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-10, -r * 0.62 + bob);
        ctx.lineTo(-12, -r * 0.88 + bob);
        ctx.lineTo(-4, -r * 0.74 + bob);
        ctx.lineTo(0, -r * 0.96 + bob);
        ctx.lineTo(4, -r * 0.74 + bob);
        ctx.lineTo(12, -r * 0.88 + bob);
        ctx.lineTo(10, -r * 0.62 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawSparkleStar(0, -r * 0.98 + bob, 4.2, '#ffffff');
      }
    } else if (b.type === 'extractor') {
      // Adorable breathing chubby Vespene Bio-Pump Dome!
      const pump = 1 + Math.sin(animT * 5 + b.id) * 0.08;
      ctx.fillStyle = flash ? '#ffffff' : '#065f46';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ribbed emerald bio-petals
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        ctx.fillStyle = pm.color;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, r * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Puffing emerald jelly bulb center
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(0, -2, r * 0.62 * pump, r * 0.56 / pump, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(236, 253, 245, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, -r * 0.25, r * 0.22, r * 0.11, -0.5, 0, Math.PI * 2);
      ctx.fill();
      drawKawaiiFace({ x: 0, y: 1, sep: 5.5, eyeR: 2.5, style: 'happy', mouth: 'smile', blinkSeed: b.id });
      // Cheerful puffing gas bubbles!
      for (let i = 0; i < 2; i++) {
        const ph = (animT * 1.1 + i * 0.5 + b.id * 0.17) % 1;
        ctx.fillStyle = `rgba(167, 243, 208, ${(1 - ph) * 0.85})`;
        ctx.beginPath();
        ctx.arc(Math.sin(ph * 5 + i) * 5, -r * 0.55 - ph * 18, 3 + ph * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (b.type === 'spawning_pool') {
      // Cozy bubbling Matcha-Lime Zergling Jacuzzi Pool!
      ctx.fillStyle = baseFill;
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.05, r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute bumpy rim cushions in team color
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = pm.color;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.68, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Glowing bubbling lime pool!
      ctx.fillStyle = '#84cc16';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.72, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Animated lime ripple rings & fizz bubbles
      const b1 = (animT * 0.9 + b.id) % 1;
      const b2 = (animT * 0.9 + b.id + 0.5) % 1;
      ctx.strokeStyle = `rgba(236, 252, 203, ${(1 - b1) * 0.85})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-6, -3, 3 + b1 * 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ecfccb';
      ctx.beginPath();
      ctx.arc(8, 4 - b2 * 5, 2.5 + (1 - b2) * 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Tiny baby Zergling face peeking out of the hot-spring bubbles!
      ctx.fillStyle = pm.accent;
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 1, 7.5, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawKawaiiFace({ x: 0, y: -1.5, sep: 3, eyeR: 1.7, style: 'happy', mouth: 'none', blinkSeed: b.id });
    } else if (b.type === 'evolution_chamber') {
      // Iconic Kawaii Crystal Bio-Dome with Spinning Glowing DNA Helix inside!
      const isBusy = b.queue.length > 0;
      const spinSpd = isBusy ? 5.5 : 1.9;
      ctx.fillStyle = baseFill;
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 4 cute pastel corner buds in team color
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
        ctx.fillStyle = pm.color;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, r * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Translucent Bio-Science Glass Dome
      ctx.fillStyle = isBusy ? '#0e7490' : '#312e81';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isBusy ? '#67e8f9' : '#c084fc';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Spinning Double-Helix DNA Strand inside!
      for (let s = -2; s <= 2; s++) {
        const yy = s * (r * 0.21);
        const phase = animT * spinSpd + s * 0.85 + b.id;
        const xx = Math.sin(phase) * r * 0.36;
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-xx, yy);
        ctx.lineTo(xx, yy);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-xx, yy, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(xx, yy, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      // Glossy glass reflection crescent
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, -r * 0.26, r * 0.26, r * 0.13, -0.55, 0, Math.PI * 2);
      ctx.fill();
      if (isBusy) drawSparkleStar(r * 0.36, -r * 0.38, 4.5, '#fef08a');
    } else if (b.type === 'roach_warren') {
      // Cozy Armored Pillbug Burrow Hut with Peeking Acid Eyes!
      ctx.fillStyle = flash ? '#ffffff' : '#573b26';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 1, r * 1.02, r * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Layered armored beetle shell ribs!
      ctx.fillStyle = pm.color;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.34 + i * r * 0.24, r * (0.76 - i * 0.08), r * 0.2, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Cute curved horn-antlers on top
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, -r * 0.5); ctx.quadraticCurveTo(-r * 0.65, -r * 0.95, -r * 0.2, -r * 0.92);
      ctx.moveTo(r * 0.35, -r * 0.5); ctx.quadraticCurveTo(r * 0.65, -r * 0.95, r * 0.2, -r * 0.92);
      ctx.stroke();
      // Cozy dark burrow doorway with glowing peeking Roach eyes!
      ctx.fillStyle = '#180824';
      ctx.beginPath();
      ctx.arc(0, r * 0.32, r * 0.38, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(-4.5, r * 0.16, 2.4, 0, Math.PI * 2);
      ctx.arc(4.5, r * 0.16, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-5.2, r * 0.12, 0.9, 0, Math.PI * 2);
      ctx.arc(3.8, r * 0.12, 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.type === 'baneling_nest') {
      // Adorable Berry-Basket Nest of Glowing Jiggly Gummy Baneling Eggs!
      ctx.fillStyle = baseFill;
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = pm.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
      ctx.stroke();
      // 4 plump glowing lime jelly-sacs gently wobbling!
      const offsets = [[-8, -6], [8, -6], [-7, 7], [7, 7]];
      offsets.forEach(([ox, oy], idx) => {
        const j = 1 + Math.sin(animT * 5.2 + idx * 1.7 + b.id) * 0.1;
        ctx.fillStyle = '#a3e635';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ox, oy, 7.2 * j, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ecfccb';
        ctx.beginPath();
        ctx.arc(ox - 2.2, oy - 2.4, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
      // Cute center smiley gummy sac!
      ctx.fillStyle = '#bef264';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawKawaiiFace({ x: 0, y: 0, sep: 3.1, eyeR: 1.6, style: 'cute', mouth: 'blep', blinkSeed: b.id });
    } else if (b.type === 'hydralisk_den') {
      // Sassy Twin-Crested Cobra Den Shrine!
      ctx.fillStyle = baseFill;
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 3, r * 0.98, r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Flared Cobra Hood Wings in team color
      ctx.fillStyle = pm.color;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.quadraticCurveTo(r * 1.05, -r * 0.35, r * 0.65, r * 0.55);
      ctx.lineTo(0, r * 0.25);
      ctx.lineTo(-r * 0.65, r * 0.55);
      ctx.quadraticCurveTo(-r * 1.05, -r * 0.35, 0, -r * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing lime needle-crest core
      ctx.fillStyle = '#bef264';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.72);
      ctx.lineTo(r * 0.26, -r * 0.08);
      ctx.lineTo(0, r * 0.14);
      ctx.lineTo(-r * 0.26, -r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawKawaiiFace({ x: 0, y: r * 0.14, sep: 5.5, eyeR: 2.3, style: 'fierce', mouth: 'none', blinkSeed: b.id });
    } else if (b.type === 'spire') {
      // Magical Swirling Amethyst Bat-Wing Spire Tower!
      ctx.fillStyle = baseFill;
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 4, r * 0.92, r * 0.74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute scalloped bat-wing side fins!
      const flutter = Math.sin(animT * 4 + b.id) * 2.5;
      ctx.fillStyle = pm.color;
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.quadraticCurveTo(-r * 1.15, -r * 0.8 + flutter, -r * 0.95, r * 0.15);
      ctx.quadraticCurveTo(-r * 0.5, -r * 0.05, -4, r * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -2);
      ctx.quadraticCurveTo(r * 1.15, -r * 0.8 + flutter, r * 0.95, r * 0.15);
      ctx.quadraticCurveTo(r * 0.5, -r * 0.05, 4, r * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tall spiraling pastel spire cone
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.18);
      ctx.quadraticCurveTo(r * 0.45, -r * 0.2, r * 0.36, r * 0.42);
      ctx.quadraticCurveTo(0, r * 0.58, -r * 0.36, r * 0.42);
      ctx.quadraticCurveTo(-r * 0.45, -r * 0.2, 0, -r * 1.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Floating shimmering sky-orb on spire tip!
      const orbY = -r * 1.24 + Math.sin(animT * 5 + b.id) * 2.2;
      ctx.fillStyle = '#f0abfc';
      ctx.beginPath();
      ctx.arc(0, orbY, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSparkleStar(0, orbY, 4.2, '#ffffff');
    } else if (b.type === 'altar') {
      // Iconic Warcraft 3 Hero Altar (Stepped Runic Pedestal + Glowing Golden Hero Summoning Flame!)
      ctx.fillStyle = flash ? '#ffffff' : (bRace.id === 'undead' ? '#312e81' : bRace.id === 'orc' ? '#7c2d12' : bRace.id === 'nightelf' ? '#065f46' : '#334155');
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-r * 0.92, -r * 0.82, r * 1.84, r * 1.64, 9);
      ctx.fill();
      ctx.stroke();
      // Inner gilded pedestal dais
      ctx.fillStyle = bRace.accent || '#fde047';
      ctx.beginPath();
      ctx.roundRect(-r * 0.62, -r * 0.56, r * 1.24, r * 1.12, 6);
      ctx.fill();
      ctx.stroke();
      // 4 corner ceremonial braziers
      for (const [bx, by] of [[-0.68, -0.58], [0.68, -0.58], [-0.68, 0.58], [0.68, 0.58]]) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(bx * r, by * r, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Pulsing Hero Spirit Flame / Crown in center (flares brighter when summoning/reviving!)
      const summBoost = b.queue.length > 0 ? 1.35 : 1.0;
      const pulseR = (10 + Math.sin(animT * 7 + b.id) * 2.5) * summBoost;
      ctx.fillStyle = b.queue.length > 0 ? 'rgba(253,224,71,0.52)' : 'rgba(250,204,21,0.34)';
      ctx.beginPath();
      ctx.arc(0, 0, pulseR * 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, pulseR * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSparkleStar(0, -3 + Math.sin(animT * 6 + b.id) * 2, 5.2 * summBoost, '#ffffff');
    } else if (b.type === 'ultralisk_cavern') {
      // Mighty Golden-Tusked Kawaii Kaiju Fortress!
      ctx.fillStyle = flash ? '#ffffff' : '#3b1557';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 1, r * 1.02, r * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Royal armor dome plates
      ctx.fillStyle = pm.color;
      ctx.beginPath();
      ctx.arc(0, -2, r * 0.68, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Giant iconic curved Golden Kaiser Horns flanking the cavern!
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, 4);
      ctx.quadraticCurveTo(-r * 1.25, -r * 0.35, -r * 0.55, -r * 1.05);
      ctx.quadraticCurveTo(-r * 0.82, -r * 0.32, -r * 0.28, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.5, 4);
      ctx.quadraticCurveTo(r * 1.25, -r * 0.35, r * 0.55, -r * 1.05);
      ctx.quadraticCurveTo(r * 0.82, -r * 0.32, r * 0.28, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cozy cavern arch + proud glowing kaiju eyes
      ctx.fillStyle = '#180824';
      ctx.beginPath();
      ctx.arc(0, r * 0.36, r * 0.42, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawKawaiiFace({ x: 0, y: r * 0.14, sep: 6.5, eyeR: 2.8, style: 'fierce', blush: false, mouth: 'none', blinkSeed: b.id });
    } else if (b.type === 'spine_crawler') {
      // Adorable Fierce-Cute Rooted Flower-Tentacle Defender!
      const lunge = b.attackAnim > 0 ? Math.sin(b.attackAnim * 26) * 5 : 0;
      // 4 curly little root-feet gripping the creep
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.55;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02);
        ctx.stroke();
      }
      ctx.strokeStyle = '#d946ef';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.55;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96);
        ctx.stroke();
      }
      // Plump rosy-violet bulb body
      ctx.fillStyle = flash ? '#ffffff' : '#86198f';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Team-color frill collar + bouncy whip-spine crest on top!
      ctx.fillStyle = pm.color;
      ctx.beginPath();
      ctx.moveTo(-6, -r * 0.45);
      ctx.quadraticCurveTo(0, -r * 1.35 - lunge, 7, -r * 0.85 - lunge);
      ctx.quadraticCurveTo(3, -r * 0.55, 5, -r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawKawaiiFace({ x: 0, y: 1, sep: 4.5, eyeR: 2.3, style: 'fierce', mouth: 'cat', blinkSeed: b.id });
    } else if (b.type === 'spore_crawler') {
      // Adorable Spotted Lavender Mushroom Anti-Air Turret!
      ctx.fillStyle = flash ? '#ffffff' : '#581c87';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.2;
      // Cute plump mushroom stem
      ctx.beginPath();
      ctx.ellipse(0, r * 0.35, r * 0.52, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Spotted pastel-violet mushroom cap
      ctx.fillStyle = flash ? '#ffffff' : '#9333ea';
      ctx.beginPath();
      ctx.arc(0, -2, r * 0.84, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute glowing polka-dot bio-gems on mushroom cap!
      const dots = [[-9, -6, 3.2], [9, -5, 2.8], [0, -11, 3.4], [-8, 7, 2.4], [8, 7, 2.4]];
      dots.forEach(([dx, dy, dr]) => {
        ctx.fillStyle = pm.accent;
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fill();
      });
      drawKawaiiFace({ x: 0, y: 2, sep: 4.5, eyeR: 2.3, style: 'cute', mouth: 'smile', blinkSeed: b.id });
    } else if (b.type === 'creep_tumor') {
      // Cute Glowing Violet Bio-Pearl Drop on Creep!
      ctx.fillStyle = b.childSpawned ? '#581c87' : '#c084fc';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(-2.5, -2.5, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      if (!b.childSpawned && b.tumorCd <= 0) {
        ctx.strokeStyle = '#f5d0fe';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, r + 3 + Math.sin(animT * 5) * 1.6, 0, Math.PI * 2);
        ctx.stroke();
        drawSparkleStar(r * 0.55, -r * 0.55, 3.2, '#ffffff');
      }
    } else {
      // Fallback (should never hit, all 13 covered!)
      ctx.fillStyle = baseHi;
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Rally line when player's Hatchery/Lair is selected!
    if (isSel && b.owner === 0 && (b.type === 'hatchery' || b.type === 'lair')) {
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(b.rallyX - cam.x, b.rallyY - cam.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(b.rallyX - cam.x, b.rallyY - cam.y, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const qProg = b.queue.length ? 1 - b.queue[0].left / Math.max(0.1, b.queue[0].total) : -1;
    if (isSel || b.hp < b.maxHp || (b.maxShield > 0 && b.shield < b.maxShield) || qProg >= 0) {
      drawHpBar(sx, sy - b.radius - 11, Math.max(32, b.radius * 1.35), b.hp, b.maxHp, b.energy || 0, b.maxEnergy || 0, qProg, b.shield || 0, b.maxShield || 0);
    }
    // Authentic SC2 Terran Building Fire Flicker when below 35% HP!
    if (b.complete && bRace?.id === 'terran' && b.hp < b.maxHp * 0.35) {
      ctx.save();
      const flk = Math.sin(animT * 19 + b.id) * 3;
      ctx.fillStyle = 'rgba(249, 115, 22, 0.85)';
      ctx.beginPath();
      ctx.arc(sx - 6, sy - 6 + flk * 0.4, 7.5, 0, Math.PI * 2);
      ctx.arc(sx + 8, sy + 2 - flk * 0.4, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
      ctx.beginPath();
      ctx.arc(sx - 5, sy - 8 + flk * 0.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Authentic SC2 Protoss Unpowered Pylon Warning Badge!
    if (b.complete && bRace?.needsPowerField && needsPylonPower(b.owner, b.type) && !isPoweredByPylon(b.owner, b.x, b.y)) {
      ctx.save();
      ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = Math.sin(animT * 9) > 0 ? '#facc15' : '#fb7185';
      ctx.fillText('⚡ NO PYLON', sx, sy - b.radius - 18);
      ctx.restore();
    }
    // Distance-Scaled Home Fortress (+135%) vs Offensive Proxy Turret Badge!
    if (b.complete && isDefensiveTurretType(b.owner, b.type)) {
      const hf = getDefensiveStructureHomeFactor(b);
      if (hf.isProxy && hf.pct < 95) {
        ctx.save();
        ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        const lbl = `⚠️ PROXY ${hf.pct}%`;
        const pw = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = hf.pct <= 55 ? '#f97316' : '#facc15';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sx - pw * 0.5, sy - b.radius - 28, pw, 13, 4);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = hf.pct <= 55 ? '#fdba74' : '#fef08a';
        ctx.fillText(lbl, sx, sy - b.radius - 19);
        ctx.restore();
      } else if (hf.isHomeFortress && (b.attackAnim > 0 || b.hp < b.maxHp || selectedIds.has(b.id))) {
        ctx.save();
        ctx.font = '900 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        const lbl = `🛡️ HOME ${hf.pct}%`;
        const pw = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = 'rgba(6, 78, 59, 0.88)';
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(sx - pw * 0.5, sy - b.radius - 28, pw, 13, 4);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#bbf7d0';
        ctx.fillText(lbl, sx, sy - b.radius - 19);
        ctx.restore();
      }
    }
    // Race emblem badge on Town Halls OR Glowing Story Mission Target Halo!
    if (b.isMissionTarget) {
      ctx.save();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(sx, sy, b.radius + 9 + Math.sin(animT * 5) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#1e1033';
      ctx.lineWidth = 3;
      const lbl = `${b.missionIcon || '🎯'} ${b.missionLabel || 'TARGET'} (${Math.ceil(b.hp)})`;
      ctx.strokeText(lbl, sx, sy - b.radius - 20);
      ctx.fillText(lbl, sx, sy - b.radius - 20);
      ctx.restore();
    }
    if (bRace && bRace.id !== 'zerg' && (b.type === 'hatchery' || b.type === 'lair')) {
      ctx.save();
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bRace.icon, sx - b.radius + 6, sy - b.radius + 6);
      ctx.restore();
    }
    if (b.queue.length > 0 && b.owner === 0) {
      const q0 = b.queue[0];
      const qIcon = q0.kind === 'upgrade' ? (UPGRADE_DEFS[q0.upgId]?.icon || '🧬') : q0.kind === 'lair' ? '👑' : '👑';
      const qLbl = b.queue.length > 1 ? `${qIcon}×${b.queue.length}` : `${qIcon}${Math.ceil(q0.left)}s`;
      ctx.save();
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const bw = Math.max(32, ctx.measureText(qLbl).width + 8);
      const bx = sx;
      const by = sy + b.radius + 11;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx - bw * 0.5, by - 8, bw, 15, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(qLbl, bx, by);
      ctx.restore();
    }
  }

  function drawUnit(u) {
    const sx = u.x - cam.x;
    const sy = u.y - cam.y;
    if (sx < -50 || sx > VIEW_W + 50 || sy < -50 || sy > VIEW_H + 50) return;

    const pm = getPlayerMeta(u.owner);
    const uRace = players[u.owner]?.race;
    const def = getUnitDef(u.owner, u.type);
    const isSel = selectedIds.has(u.id);
    const groundedFly = def.flying && (u.ensnareTimer || 0) > 0;
    const flyOffset = def.flying && !groundedFly ? -15 + Math.sin(animT * 4.2 + u.id) * 3.2 : 0;
    const moving = Math.hypot(u.vx || 0, u.vy || 0) > 6;
    const hop = moving && !def.flying ? Math.abs(Math.sin(u.animPhase * 1.15)) * 2.4 : 0;
    const bloodScale = u.bloodlustTimer > 0 ? 1.24 : 1.0;

    ctx.save();
    ctx.translate(sx, sy);
    // Protoss Warp-In Shimmer OR Night Elf Shadowmeld / Blademaster Wind Walk Stealth Transparency!
    if ((u.warpInTimer || 0) > 0) {
      ctx.globalAlpha = 0.45 + Math.sin(animT * 18) * 0.25;
    } else if (isUnitStealthed(u)) {
      ctx.globalAlpha = 0.48 + Math.sin(animT * 5 + u.id) * 0.08;
    }

    // Soft grounded shadow (all units feel tactile & plush!)
    ctx.fillStyle = def.flying ? 'rgba(0,0,0,0.34)' : 'rgba(10,3,18,0.36)';
    ctx.beginPath();
    ctx.ellipse(def.flying ? 4 : 1.5, def.flying ? 11 : 4, u.radius * 0.92 * bloodScale, u.radius * 0.52 * bloodScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Colossal Co-Op Story Mission Mega-Boss Halo & Nameplate!
    if (u.isMissionBoss) {
      ctx.save();
      ctx.strokeStyle = u.invulnerableUntilConduits ? '#67e8f9' : '#f43f5e';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(0, 0, u.radius + 11 + Math.sin(animT * 6) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = u.invulnerableUntilConduits ? '#bae6fd' : '#fde047';
      ctx.strokeStyle = '#1e1033';
      ctx.lineWidth = 3;
      const bLbl = `${u.bossIcon || '👑'} ${u.bossName || 'BOSS'}${u.invulnerableUntilConduits ? ' [SHIELDED]' : ` (${Math.ceil(u.hp)} HP)`}`;
      ctx.strokeText(bLbl, 0, -u.radius - 18);
      ctx.fillText(bLbl, 0, -u.radius - 18);
      ctx.restore();
    }
    // WC3 Hero Golden Aura Ring (Archmage Devotion, Priestess Trueshot, Death Knight Unholy!)
    if (def.isHero) {
      const auraCol = def.auraKind === 'devotion' ? 'rgba(96, 165, 250, 0.55)'
        : def.auraKind === 'trueshot' ? 'rgba(52, 211, 153, 0.55)'
        : def.auraKind === 'unholy' ? 'rgba(168, 85, 247, 0.55)'
        : 'rgba(250, 204, 21, 0.55)';
      ctx.strokeStyle = auraCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, u.radius + 7 + Math.sin(animT * 4 + u.id) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Active Buff Auras (Stimpack Red Glow, Bloodlust Crimson Fury, Footman Defend Blue Shield, Frost Slow Ice Ring!)
    if (u.stimTimer > 0 || u.bloodlustTimer > 0) {
      ctx.strokeStyle = u.bloodlustTimer > 0 ? 'rgba(239, 68, 68, 0.85)' : 'rgba(251, 113, 133, 0.82)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, flyOffset - hop, u.radius * bloodScale + 3.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (u.defendMode) {
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, flyOffset - hop, u.radius + 3.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (u.slowTimer > 0) {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(0, flyOffset - hop, u.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Orc Wolf Raider Ensnare Rope Net!
    if ((u.ensnareTimer || 0) > 0) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, flyOffset - hop, u.radius + 5, 0, Math.PI * 2);
      ctx.moveTo(-u.radius - 4, flyOffset - hop - 4); ctx.lineTo(u.radius + 4, flyOffset - hop + 4);
      ctx.moveTo(u.radius + 4, flyOffset - hop - 4); ctx.lineTo(-u.radius - 4, flyOffset - hop + 4);
      ctx.stroke();
    }
    // WC3 Scroll of Town Portal Blue Rune Circle!
    if ((u.tpChannelTimer || 0) > 0) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, u.radius + 14 + Math.sin(animT * 12) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp SC2 selection ring
    if (isSel) {
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, u.radius * bloodScale + 3.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Protoss Plasma Shield luminous cyan aura ring!
    if (u.maxShield > 0 && u.shield > 1) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(0, flyOffset - hop, u.radius + 2.4, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, flyOffset - hop);
    if (bloodScale !== 1.0) ctx.scale(bloodScale, bloodScale);

    // AUTHENTIC WC3 NEUTRAL CREEP CAMP ART (Forest Troll, Ogre Warrior, Granite Golem + Night 💤 Sleep Icon!)
    if (u.isCreep) {
      const hitCol = u.hitFlash > 0 ? '#ffffff' : null;
      const r = u.radius;
      ctx.fillStyle = hitCol || (u.type === 'creep_golem' ? '#64748b' : u.type === 'creep_ogre' ? '#b45309' : '#15803d');
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.font = `bold ${Math.max(12, Math.round(r * 0.9))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.icon, 0, 1);
      if (u.creepSleeping) {
        const zBob = Math.sin(animT * 3 + u.id) * 3;
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.fillStyle = '#93c5fd';
        ctx.fillText('💤', 0, -r - 8 + zBob);
      }
      ctx.restore();
      drawHpBar(sx, sy - u.radius - 9, Math.max(20, u.radius * 1.9), u.hp, u.maxHp, 0, 0, -1, 0, 0);
      return;
    }

    // 👑 LEGENDARY CUSTOM RACE HERO ART (ALL 105 HEROES — Glowing Aura Ring, Wings if Flying, Emblem & Crown Lv Badge!)
    if (isRtsCustomHeroId(u.type)) {
      const hDef = getRtsHeroDef(u.type);
      const hitCol = u.hitFlash > 0 ? '#ffffff' : null;
      const r = u.radius;
      const hCol = hitCol || hDef?.color || uRace?.accent || '#fde047';

      // Pulsing Hero Aura Halo on the ground
      ctx.save();
      const pulse = 0.55 + 0.3 * Math.sin(animT * 5 + u.id);
      ctx.strokeStyle = hCol;
      ctx.globalAlpha = pulse * 0.72;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6 + Math.sin(animT * 4 + u.id) * 1.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Swept Hero Wings if flying
      if (def.flying) {
        const flap = Math.sin(animT * 12 + u.id) * 4.5;
        ctx.save();
        ctx.rotate(u.angle);
        ctx.fillStyle = hCol;
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r * 0.4, 0);
        ctx.lineTo(-r * 0.7, -r * 1.35 - flap);
        ctx.lineTo(-r * 0.95, 0);
        ctx.lineTo(-r * 0.7, r * 1.35 + flap);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Hero Armored Crest Medallion Body
      ctx.fillStyle = pm.color;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = hCol;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.font = `bold ${Math.max(14, Math.round(r * 1.05))}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hDef?.icon || '👑', 0, 1);

      const lv = u.heroLevel || 1;
      ctx.font = '900 10px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#1e1033';
      ctx.lineWidth = 2.8;
      const badgeTxt = `👑Lv${lv} ${hDef?.short || ''}`;
      ctx.strokeText(badgeTxt, 0, -r - 6);
      ctx.fillText(badgeTxt, 0, -r - 6);
      ctx.restore();

      drawHpBar(sx, sy + flyOffset - u.radius * bloodScale - 11, Math.max(28, u.radius * 2.1), u.hp, u.maxHp, u.energy, u.maxEnergy, -1, u.shield || 0, u.maxShield || 0);
      return;
    }

    // AUTHENTIC NON-ZERG KAWAII UNIT ART (Terran Marines/Tanks/Medivacs/BCs, Protoss Probes/Zealots/Stalkers/Colossi, WC3 Heroes/Grunts/Huntresses/Frost Wyrms!)
    if (uRace && uRace.id !== 'zerg' && u.type !== 'larva' && u.type !== 'egg') {
      const hitCol = u.hitFlash > 0 ? '#ffffff' : null;
      const r = u.radius;
      const bodyCol = hitCol || (u.isMule ? '#facc15' : u.isSkeleton ? '#e2e8f0' : u.militiaTimer > 0 ? '#60a5fa' : (uRace.accent || pm.color));
      const armorCol = hitCol || (uRace.id === 'terran' ? '#334155' : uRace.id === 'protoss' ? '#ca8a04' : uRace.id === 'human' ? '#1d4ed8' : uRace.id === 'orc' ? '#15803d' : uRace.id === 'nightelf' ? '#047857' : '#312e81');

      ctx.save();
      ctx.rotate(u.angle);
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 1.9;

      if (u.type === 'drone') {
        if (uRace.id === 'nightelf') {
          // Luminous Floating Night Elf Wisp Spirit!
          ctx.fillStyle = hitCol || '#a7f3d0';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.92 + Math.sin(animT * 6 + u.id) * 1.2, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          drawSparkleStar(0, 0, 5.5, '#ffffff');
        } else if (uRace.id === 'protoss') {
          // Cute Floating Golden-Cyan Protoss Probe!
          ctx.fillStyle = hitCol || '#eab308';
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.05, r * 0.85, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(4.5, 0, 4.2, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else {
          // Terran SCV / Golden MULE / Human Peasant & Militia / Orc Peon / Undead Acolyte!
          ctx.fillStyle = u.isMule ? '#eab308' : armorCol;
          ctx.beginPath();
          ctx.roundRect(-r * 0.88, -r * 0.82, r * 1.76, r * 1.64, 5);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = bodyCol;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          if (u.militiaTimer > 0) {
            // Sword & Shield for Call to Arms Militia!
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(r * 0.5, -r * 0.7, 7, 2.5);
          }
          drawKawaiiFace({ x: 2.5, y: 0, sep: 2.6, eyeR: 1.5, style: u.militiaTimer > 0 ? 'fierce' : 'cute', mouth: 'smile', blinkSeed: u.id, vertical: true });
        }
        // Carried cargo crystal/gold/gas!
        if (u.cargoAmt > 0) {
          ctx.fillStyle = u.cargoType === 'gas' ? '#34d399' : (uRace.universe === 'WC3' ? '#facc15' : '#67e8f9');
          ctx.beginPath();
          ctx.arc(r + 2.5, 0, 4.2, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
      } else if (def.canSiege) {
        // Terran Tracked Siege Tank (Unfolds wide Siege Stabilizers & Long Artillery Barrel in Siege Mode!)
        const ext = u.siegeMode ? 1.32 : 1.0;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-r * ext, -r * 0.95, r * 2 * ext, r * 0.42);
        ctx.fillRect(-r * ext, r * 0.53, r * 2 * ext, r * 0.42);
        ctx.fillStyle = armorCol;
        ctx.beginPath();
        ctx.roundRect(-r * 0.85, -r * 0.72, r * 1.7, r * 1.44, 5);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = pm.color;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Long Siege Artillery Cannon!
        ctx.fillStyle = u.siegeMode ? '#fb923c' : '#cbd5e1';
        ctx.fillRect(2, -3.2, u.siegeMode ? r * 1.75 : r * 1.15, 6.4);
        ctx.strokeRect(2, -3.2, u.siegeMode ? r * 1.75 : r * 1.15, 6.4);
      } else if (def.flying) {
        // Flying Race Craft & Dragons (Medivac, Banshee, Battlecruiser, Void Ray, Gryphon, Wind Rider, Hippogryph, Gargoyle, Frost Wyrm!)
        ctx.fillStyle = def.isMedivac ? '#f8fafc' : armorCol;
        // Swept Wings!
        const flap = (uRace.universe === 'WC3') ? Math.sin(animT * 14 + u.id) * 4 : 0;
        ctx.beginPath();
        ctx.moveTo(r * 0.5, 0);
        ctx.lineTo(-r * 0.65, -r * 1.18 - flap);
        ctx.lineTo(-r * 0.95, -r * 0.35);
        ctx.lineTo(-r * 0.95, r * 0.35);
        ctx.lineTo(-r * 0.65, r * 1.18 + flap);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = def.isMedivac ? '#38bdf8' : bodyCol;
        ctx.beginPath();
        ctx.ellipse(2, 0, r * 0.88, r * 0.52, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        if (def.isMedivac) {
          // Cute white/red medic cross!
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-3.5, -1.5, 7, 3);
          ctx.fillRect(-1.5, -3.5, 3, 7);
        } else {
          drawKawaiiFace({ x: r * 0.32, y: 0, sep: Math.max(2.5, r * 0.18), eyeR: Math.max(1.5, r * 0.11), style: 'fierce', mouth: 'none', blinkSeed: u.id, vertical: true });
        }
      } else {
        // Ground Warriors & Heroes (Marines with Rifles, Psi-Blade Zealots, Stalkers, Colossi, Footmen, Grunts, Huntresses, Heroes, Tauren!)
        ctx.fillStyle = armorCol;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = pm.color;
        ctx.beginPath();
        ctx.arc(-2, 0, r * 0.62, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Distinct Weapon Silhouette (Rifle / Psi-Blades / Axe / Spear / Bow / Hero Staff!)
        if (def.atkType === 'missile') {
          ctx.fillStyle = uRace.id === 'protoss' ? '#38bdf8' : '#e2e8f0';
          ctx.fillRect(r * 0.25, -2.5, r * 0.95, 5);
          ctx.strokeRect(r * 0.25, -2.5, r * 0.95, 5);
        } else {
          ctx.fillStyle = uRace.id === 'protoss' ? '#38bdf8' : '#fde047';
          ctx.beginPath();
          ctx.moveTo(r * 0.4, -r * 0.55); ctx.lineTo(r * 1.25, -r * 0.25); ctx.lineTo(r * 0.4, -r * 0.1);
          ctx.closePath();
          ctx.fill();
        }
        drawKawaiiFace({ x: r * 0.35, y: 0, sep: Math.max(2.5, r * 0.24), eyeR: Math.max(1.6, r * 0.14), style: def.isHero ? 'fierce' : 'cute', mouth: 'smile', blinkSeed: u.id, vertical: true });
      }
      ctx.restore();

      // Hero Crown & Level Badge (Lv 1–10)!
      if (def.isHero) {
        const lv = u.heroLevel || 1;
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#1e1033';
        ctx.lineWidth = 2.6;
        const badgeTxt = `👑Lv${lv}`;
        ctx.strokeText(badgeTxt, 0, -r - 3);
        ctx.fillText(badgeTxt, 0, -r - 3);
      }
      ctx.restore();

      // Terran Medivac Live Healing Beam!
      if (u.healBeamTargetId) {
        const pat = getEntityById(u.healBeamTargetId);
        if (pat) {
          ctx.save();
          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(sx, sy + flyOffset);
          ctx.lineTo(pat.x - cam.x, pat.y - cam.y);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }
      }

      if (isSel || u.hp < u.maxHp || u.shield < u.maxShield || u.type === 'queen' || def.isHero) {
        drawHpBar(sx, sy + flyOffset - u.radius * bloodScale - 9, Math.max(20, u.radius * 1.9), u.hp, u.maxHp, u.energy, u.maxEnergy, -1, u.shield || 0, u.maxShield || 0);
      }
      return;
    }

    if (u.type === 'larva') {
      // Adorable Chubby Wiggling 3-Segment Pastel Caterpillar!
      const w1 = Math.sin(u.animPhase) * 2.2;
      const w2 = Math.sin(u.animPhase - 1.1) * 2.4;
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 1.5;
      // Tail segment
      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.arc(-5, w2 * 0.6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Mid plump segment
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(0, w1 * 0.5, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute head segment with rosy cheeks & tiny eyes!
      ctx.fillStyle = pm.accent;
      ctx.beginPath();
      ctx.arc(4.8, -w1 * 0.3, 4.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawKawaiiFace({ x: 5.5, y: -w1 * 0.3, sep: 1.8, eyeR: 1.1, style: 'happy', mouth: 'none', blinkSeed: u.id, vertical: true });
    } else if (u.type === 'egg') {
      // Glossy Wobbling Kawaii Zerg Egg / Baneling Cocoon!
      const throb = 1 + Math.sin(u.animPhase * 1.1) * 0.08;
      const tilt = Math.sin(animT * 5.2 + u.id) * 0.1;
      ctx.rotate(tilt);
      ctx.fillStyle = u.isBaneCocoon ? '#65a30d' : '#6b21a8';
      ctx.strokeStyle = INK_COL;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11.2 * throb, 12.8 * throb, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute pastel spot markings in team color
      ctx.fillStyle = u.isBaneCocoon ? '#bef264' : pm.color;
      ctx.beginPath();
      ctx.arc(-4.5, 3, 2.8, 0, Math.PI * 2);
      ctx.arc(4.8, -2, 2.4, 0, Math.PI * 2);
      ctx.fill();
      // Shiny candy egg reflection
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(-3.5, -5.5, 3.8, 2, -0.5, 0, Math.PI * 2);
      ctx.fill();
      if (u.isBaneCocoon) {
        drawSparkleStar(5, -7, 3.2, '#ecfccb');
      }
      ctx.restore();
      const prog = 1 - u.morphLeft / Math.max(0.1, u.morphTotal);
      drawHpBar(sx, sy - 18, 24, u.hp, u.maxHp, 0, 0, prog);
      return;
    } else {
      ctx.rotate(u.angle);
      const hitCol = u.hitFlash > 0 ? '#ffffff' : null;

      if (u.type === 'drone') {
        // Adorable Plump Hover-Beetle Drone with Fluttering Fairy Wings & Hugging Claws!
        const wingFlap = Math.sin(animT * 26 + u.id) * 3.5;
        // Translucent fluttering hover wings!
        ctx.fillStyle = 'rgba(233, 213, 255, 0.55)';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(-3, -8.5 - wingFlap * 0.25, 5.5, 3.2, -0.45, 0, Math.PI * 2);
        ctx.ellipse(-3, 8.5 + wingFlap * 0.25, 5.5, 3.2, 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cute little hugging front pincers
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(6, -4.5); ctx.quadraticCurveTo(11.5, -6, 12.5, -2.5);
        ctx.moveTo(6, 4.5); ctx.quadraticCurveTo(11.5, 6, 12.5, 2.5);
        ctx.stroke();

        // Plump chubby lavender body + glossy team-color shell!
        ctx.fillStyle = hitCol || '#7e22ce';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 10.2, 7.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = hitCol || pm.color;
        ctx.beginPath();
        ctx.ellipse(-3, 0, 6.2, 5.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Gloss highlight on back
        ctx.fillStyle = 'rgba(255,255,255,0.36)';
        ctx.beginPath();
        ctx.ellipse(-4.5, -2.2, 2.8, 1.3, -0.3, 0, Math.PI * 2);
        ctx.fill();

        // Curious sparkling kawaii Drone face!
        drawKawaiiFace({ x: 4.5, y: 0, sep: 3.1, eyeR: 1.75, style: 'cute', mouth: 'cat', blinkSeed: u.id, vertical: true });

        // Hugged sparkling Mineral crystal or Gas orb right in its tiny paws!
        if (u.cargoAmt > 0) {
          ctx.fillStyle = u.cargoType === 'gas' ? '#34d399' : '#67e8f9';
          ctx.strokeStyle = INK_COL;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(12.2, 0, 4.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          drawSparkleStar(12.2, -1, 2.6, '#ffffff');
        }
      } else if (u.type === 'overlord') {
        // Iconic Carbot Chubby Floating Overlord Blimp with Cute Derpy Face & Wiggling Tentacles!
        const puff = 1 + Math.sin(animT * 3.4 + u.id) * 0.045;
        // Cute stubby trailing tentacles
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 3.6;
        ctx.lineCap = 'round';
        for (let i = -2; i <= 2; i++) {
          const wig = Math.sin(animT * 4.5 + i * 1.1 + u.id) * 3;
          ctx.beginPath();
          ctx.moveTo(-12, i * 4.2);
          ctx.quadraticCurveTo(-18, i * 5 + wig, -21, i * 4.2 + wig * 1.2);
          ctx.stroke();
        }
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1.8;
        for (let i = -2; i <= 2; i++) {
          const wig = Math.sin(animT * 4.5 + i * 1.1 + u.id) * 3;
          ctx.beginPath();
          ctx.moveTo(-12, i * 4.2);
          ctx.quadraticCurveTo(-18, i * 5 + wig, -21, i * 4.2 + wig * 1.2);
          ctx.stroke();
        }
        // Big puffy marshmallow balloon dome!
        ctx.fillStyle = hitCol || '#6b21a8';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 18.5 * puff, 15.2 * puff, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Team-color ribbed carapace saddle
        ctx.fillStyle = hitCol || pm.color;
        ctx.beginPath();
        ctx.ellipse(-5, 0, 11.5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Big candy balloon gloss!
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.beginPath();
        ctx.ellipse(-6, -5.5, 6.5, 3, -0.35, 0, Math.PI * 2);
        ctx.fill();
        // Goofy adorable Carbot Overlord face with happy tongue blep!
        drawKawaiiFace({ x: 8.5, y: 0, sep: 5.5, eyeR: 2.9, style: 'cute', mouth: 'blep', blinkSeed: u.id, vertical: true });
      } else if (u.type === 'zergling') {
        // Carbot Puppy-Zergling with Wagging Tail, Scurrying Paws, Ear-Horns & Golden Speed Wings!
        const stride = Math.sin(u.animPhase * 1.2) * 3.5;
        const tailWag = Math.sin(animT * 14 + u.id) * 3.8;
        // Wagging puppy tail!
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 3.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.quadraticCurveTo(-13, tailWag * 0.6, -15, tailWag);
        ctx.stroke();
        ctx.strokeStyle = pm.accent;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Scurrying cute front scythe-paws
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(4, -5); ctx.lineTo(11.5, -7.2 + stride * 0.45);
        ctx.moveTo(4, 5); ctx.lineTo(11.5, 7.2 - stride * 0.45);
        ctx.stroke();
        ctx.strokeStyle = pm.accent;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Plump puppy torso
        ctx.fillStyle = hitCol || pm.dark;
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 10, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cute Metabolic Boost Golden Fairy Speed Wings!
        if (players[u.owner].upgrades.ling_speed > 0) {
          const flp = Math.sin(animT * 24 + u.id) * 2.5;
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = INK_COL;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-1, -3.5); ctx.quadraticCurveTo(-11, -13 - flp, -9, -2.5); ctx.closePath();
          ctx.moveTo(-1, 3.5); ctx.quadraticCurveTo(-11, 13 + flp, -9, 2.5); ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Round cute puppy head + pointy ear-horns!
        ctx.fillStyle = hitCol || pm.color;
        ctx.beginPath();
        ctx.arc(4.2, 0, 5.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Cute pointy puppy ears
        ctx.fillStyle = hitCol || pm.accent;
        ctx.beginPath();
        ctx.moveTo(2, -4.5); ctx.lineTo(-1.5, -8.5); ctx.lineTo(5.2, -4.8); ctx.closePath();
        ctx.moveTo(2, 4.5); ctx.lineTo(-1.5, 8.5); ctx.lineTo(5.2, 4.8); ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Excited puppy eyes + rosy blush + happy blep/cat smile!
        drawKawaiiFace({ x: 5.8, y: 0, sep: 2.5, eyeR: 1.55, style: 'cute', mouth: 'blep', blinkSeed: u.id, vertical: true });
      } else if (u.type === 'baneling') {
        // Bouncy Roly-Poly Neon-Lime Gummy Slime Baneling!
        const pulseB = 1 + Math.sin(animT * 9 + u.id) * 0.1;
        // Giant wobbly glowing acid butt-sac!
        ctx.fillStyle = hitCol || '#a3e635';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(-2.5, 0, 9.2 * pulseB, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Inner fizzy jelly highlight & bubbles!
        ctx.fillStyle = '#ecfccb';
        ctx.beginPath();
        ctx.ellipse(-5.2, -3.5, 3.4, 2, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#65a30d';
        ctx.beginPath();
        ctx.arc(-4, 3.5, 1.8, 0, Math.PI * 2);
        ctx.arc(-8, 0, 1.4, 0, Math.PI * 2);
        ctx.fill();
        // Adorable tiny team-colored head peeking out in front!
        ctx.fillStyle = hitCol || pm.color;
        ctx.beginPath();
        ctx.arc(6.5, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawKawaiiFace({ x: 7.5, y: 0, sep: 2.3, eyeR: 1.55, style: 'cute', mouth: 'blep', blinkSeed: u.id, vertical: true });
      } else if (u.type === 'queen') {
        // Regal Kawaii Hive Princess-Queen with Golden Tiara, Eyelashes & Inject Aura!
        if (u.energy >= 25) {
          ctx.strokeStyle = `rgba(240, 171, 252, ${0.35 + Math.sin(animT * 6 + u.id) * 0.22})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, u.radius + 5.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Graceful royal abdomen
        ctx.fillStyle = hitCol || '#581c87';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-5, 0, 14.5, 10.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Team-color royal mantle wings
        ctx.fillStyle = hitCol || pm.color;
        ctx.beginPath();
        ctx.ellipse(-3, 0, 9.5, 11.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Iconic scalloped Magenta-Gold Princess Crest Crown!
        ctx.fillStyle = hitCol || '#f0abfc';
        ctx.beginPath();
        ctx.moveTo(2, -11.5);
        ctx.quadraticCurveTo(10, -11, 14.5, 0);
        ctx.quadraticCurveTo(10, 11, 2, 11.5);
        ctx.lineTo(5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cute Golden Tiara Gem at brow
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(4.5, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Sparkling Princess Face with cute eyelashes!
        drawKawaiiFace({ x: 7.5, y: 0, sep: 4.1, eyeR: 2.2, style: 'queen', mouth: 'smile', blinkSeed: u.id, vertical: true });
      } else if (u.type === 'roach') {
        // Chonky Tough-Cute Armored Beetle Tank Roach!
        const legW = Math.sin(u.animPhase * 1.3) * 2.4;
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 4.5, -9); ctx.lineTo(i * 5 + legW, -13);
          ctx.moveTo(i * 4.5, 9); ctx.lineTo(i * 5 - legW, 13);
          ctx.stroke();
        }
        // Glossy chocolate armored shell + team-color striped plates!
        ctx.fillStyle = hitCol || '#573b26';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 14.5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = hitCol || pm.color;
        ctx.beginPath();
        ctx.ellipse(-3, 0, 9.8, 8.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glossy carapace highlight
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.beginPath();
        ctx.ellipse(-5, -3.5, 4.5, 2, -0.3, 0, Math.PI * 2);
        ctx.fill();
        // Glowing lime acid-spit cheeks/mandibles
        ctx.fillStyle = '#a3e635';
        ctx.beginPath();
        ctx.arc(11.5, -3.2, 2.8, 0, Math.PI * 2);
        ctx.arc(11.5, 3.2, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Grumpy-adorable beetle tank eyes!
        drawKawaiiFace({ x: 6.5, y: 0, sep: 4, eyeR: 2.1, style: 'fierce', mouth: 'none', blinkSeed: u.id, vertical: true });
      } else if (u.type === 'hydralisk') {
        // Sassy Cobra-Hooded Kawaii Viper Hydralisk!
        const slither = Math.sin(u.animPhase * 1.1) * 3;
        // Swaying serpentine tail
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 5.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.quadraticCurveTo(-13, slither, -18, -slither * 0.7);
        ctx.stroke();
        ctx.strokeStyle = '#7e22ce';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Cute curved scythe arms
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(4, -7.5); ctx.quadraticCurveTo(12, -11, 14, -5.5);
        ctx.moveTo(4, 7.5); ctx.quadraticCurveTo(12, 11, 14, 5.5);
        ctx.stroke();
        // Flared Cobra Hood Crest in team color!
        ctx.fillStyle = hitCol || pm.color;
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(12.5, 0);
        ctx.quadraticCurveTo(5, -13, -6, -8.5);
        ctx.lineTo(-9, 0);
        ctx.lineTo(-6, 8.5);
        ctx.quadraticCurveTo(5, 13, 12.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Inner face & glowing lime needle-snout
        ctx.fillStyle = hitCol || '#581c87';
        ctx.beginPath();
        ctx.ellipse(2, 0, 8, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawKawaiiFace({ x: 4.8, y: 0, sep: 3.4, eyeR: 1.9, style: 'fierce', mouth: 'fangs', blinkSeed: u.id, vertical: true });
      } else if (u.type === 'mutalisk') {
        // Adorable Flapping Chibi Bat-Dragon Mutalisk!
        const flap = Math.sin(animT * 13 + u.id) * 7.5;
        // Curly whip tail with glowing lime glaive tip!
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.quadraticCurveTo(-14, Math.sin(animT * 8 + u.id) * 5, -18, 0);
        ctx.stroke();
        ctx.fillStyle = '#a3e635';
        ctx.beginPath();
        ctx.arc(-18, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Scalloped flapping chibi bat wings!
        ctx.fillStyle = hitCol || pm.dark;
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(6, -3);
        ctx.quadraticCurveTo(2, -18 - flap * 0.45, -7, -17 - flap * 0.45);
        ctx.quadraticCurveTo(-11, -10, -8, -4);
        ctx.lineTo(-8, 4);
        ctx.quadraticCurveTo(-11, 10, -7, 17 + flap * 0.45);
        ctx.quadraticCurveTo(2, 18 + flap * 0.45, 6, 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Team-color wing accents
        ctx.fillStyle = pm.color;
        ctx.beginPath();
        ctx.ellipse(-2, -10 - flap * 0.22, 4.5, 2.2, -0.4, 0, Math.PI * 2);
        ctx.ellipse(-2, 10 + flap * 0.22, 4.5, 2.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
        // Plump chibi dragon-bat head + pointy bat ears!
        ctx.fillStyle = hitCol || pm.color;
        ctx.beginPath();
        ctx.arc(4.5, 0, 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pm.accent;
        ctx.beginPath();
        ctx.moveTo(2, -5.5); ctx.lineTo(-2, -10.5); ctx.lineTo(6, -5.8); ctx.closePath();
        ctx.moveTo(2, 5.5); ctx.lineTo(-2, 10.5); ctx.lineTo(6, 5.8); ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawKawaiiFace({ x: 6.2, y: 0, sep: 3, eyeR: 1.85, style: 'cute', mouth: 'fangs', blinkSeed: u.id, vertical: true });
      } else if (u.type === 'ultralisk') {
        // Colossal Chonky Kawaii Mammoth-Beetle Kaiju with Giant Golden Kaiser Blades!
        const stomp = Math.sin(u.animPhase * 0.9) * 2.5;
        // Stomping chubby kaiju legs
        ctx.fillStyle = '#3b1557';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(-10 + stomp, -15, 6.5, 4.5, 0, 0, Math.PI * 2);
        ctx.ellipse(-10 - stomp, 15, 6.5, 4.5, 0, 0, Math.PI * 2);
        ctx.ellipse(6 - stomp, -16, 6.5, 4.5, 0, 0, Math.PI * 2);
        ctx.ellipse(6 + stomp, 16, 6.5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Giant curved Golden-Ivory Kaiser Blades with crisp outline & glint!
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(8, -11);
        ctx.quadraticCurveTo(28, -24, 32, -5);
        ctx.quadraticCurveTo(22, -13, 12, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(8, 11);
        ctx.quadraticCurveTo(28, 24, 32, 5);
        ctx.quadraticCurveTo(22, 13, 12, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Huge armored royal carapace dome!
        ctx.fillStyle = hitCol || '#4c1d95';
        ctx.beginPath();
        ctx.ellipse(-3, 0, 22.5, 17.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Team-color layered armor shield plates
        ctx.fillStyle = hitCol || pm.color;
        ctx.beginPath();
        ctx.ellipse(-6, 0, 14.5, 13.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.ellipse(-9, -6, 6.5, 3, -0.35, 0, Math.PI * 2);
        ctx.fill();

        // Adorable proud kaiju head peeking between the giant blades!
        ctx.fillStyle = hitCol || '#6b21a8';
        ctx.beginPath();
        ctx.arc(10.5, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawKawaiiFace({ x: 12.2, y: 0, sep: 4.8, eyeR: 2.8, style: 'fierce', mouth: 'fangs', blinkSeed: u.id, vertical: true });
      }
    }

    ctx.restore();

    if (isSel || u.hp < u.maxHp || (u.maxShield > 0 && u.shield < u.maxShield) || u.type === 'queen' || def.isHero) {
      drawHpBar(sx, sy + flyOffset - u.radius - 9, Math.max(20, u.radius * 1.9), u.hp, u.maxHp, u.energy, u.maxEnergy, -1, u.shield || 0, u.maxShield || 0);
    }
    // Authentic WC3 Hero Level Crest (Golden Lv.X badge + Lv.6 Ultimate Crown!)
    if (def.isHero) {
      const hLv = u.heroLevel || 1;
      ctx.save();
      ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = hLv >= 6 ? '#facc15' : '#93c5fd';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(sx - 18, sy + flyOffset - u.radius - 26, 36, 13, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hLv >= 6 ? '#fef08a' : '#e0f2fe';
      ctx.fillText(hLv >= 6 ? `👑L${hLv}` : `Lv.${hLv}`, sx, sy + flyOffset - u.radius - 16.5);
      ctx.restore();
    }
  }

  function drawPlacementGhost() {
    // Highlight tumor spread range when spreading Creep Tumor
    if (commandMode === 'tumor_spread') {
      const sel = getSelectedEntities();
      for (const b of sel) {
        if (b.isBuilding && b.type === 'creep_tumor' && b.complete && !b.childSpawned && b.tumorCd <= 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(232, 121, 249, 0.55)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.arc(b.x - cam.x, b.y - cam.y, 265, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    // Highlight ALL friendly Pylon Power Fields when Warping In from Protoss Warp Gates!
    if (commandMode === 'warp_in' && warpUnitType && p1Race.needsPowerField) {
      const pRad = p1Race.powerFieldRadius || 235;
      ctx.save();
      for (const b of buildings) {
        if (b.dead || b.owner !== 0 || !b.complete || b.type !== 'supply_depot') continue;
        const px = b.x - cam.x;
        const py = b.y - cam.y;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.82)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 4]);
        ctx.beginPath();
        ctx.arc(px, py, pRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.setLineDash([]);
      if (mouseOnCanvas) {
        const powered = isPoweredByPylon(0, mouseWorldX, mouseWorldY);
        ctx.fillStyle = powered ? 'rgba(56, 189, 248, 0.35)' : 'rgba(244, 63, 94, 0.35)';
        ctx.strokeStyle = powered ? '#67e8f9' : '#f43f5e';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(mouseCanvasX, mouseCanvasY, 16, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = powered ? '#e0f2fe' : '#fecdd3';
        const wi = uInfo(0, warpUnitType);
        ctx.fillText(powered ? `💠 Warp ${wi.icon} ${wi.name}` : '✕ Needs Pylon Power Field!', mouseCanvasX, mouseCanvasY - 22);
      }
      ctx.restore();
    }
    // Highlight Landing Pad / Root Spot when landing Terran Flying Building or rooting Night Elf Living Ancient!
    if ((commandMode === 'land_building' || commandMode === 'root_ancient') && mouseOnCanvas) {
      const col = commandMode === 'land_building' ? '#38bdf8' : '#34d399';
      ctx.save();
      ctx.fillStyle = commandMode === 'land_building' ? 'rgba(56, 189, 248, 0.24)' : 'rgba(52, 211, 153, 0.24)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(mouseCanvasX, mouseCanvasY, 32, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(commandMode === 'land_building' ? '🛬 Land Building Here' : '🌳 Root Living Ancient Here', mouseCanvasX, mouseCanvasY - 38);
      ctx.restore();
    }
    if (!placeBuildingType) return;
    // Show Protoss Pylon Psionic Power Fields when placing ANY Protoss building!
    if (p1Race.needsPowerField) {
      const pRad = p1Race.powerFieldRadius || 235;
      ctx.save();
      for (const b of buildings) {
        if (b.dead || b.owner !== 0 || !b.complete || b.type !== 'supply_depot') continue;
        const px = b.x - cam.x;
        const py = b.y - cam.y;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(px, py, pRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }
    // Highlight open Vespene Geysers / Timber Groves when placing Extractor!
    if (placeBuildingType === 'extractor') {
      ctx.save();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      for (const r of resources) {
        if (r.kind !== 'geyser' || r.extractorId) continue;
        const gx = r.x - cam.x;
        const gy = r.y - cam.y;
        if (gx < -40 || gx > VIEW_W + 40 || gy < -40 || gy > VIEW_H + 40) continue;
        ctx.beginPath();
        ctx.arc(gx, gy, 30 + Math.sin(animT * 6) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (!mouseOnCanvas) return;
    const def = getBldgDef(0, placeBuildingType);
    const ck = validateBuildingPlacement(0, placeBuildingType, mouseWorldX, mouseWorldY);
    const sx = ck.x - cam.x;
    const sy = ck.y - cam.y;

    ctx.save();
    ctx.translate(sx, sy);
    // Preview future Pylon Power Field radius when placing a Protoss Pylon!
    if (p1Race.needsPowerField && placeBuildingType === 'supply_depot') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.09)';
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, p1Race.powerFieldRadius || 235, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = ck.ok ? 'rgba(34, 197, 94, 0.28)' : 'rgba(244, 63, 94, 0.34)';
    ctx.strokeStyle = ck.ok ? '#4ade80' : '#f43f5e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, def.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = ck.ok ? '#bbf7d0' : '#fecdd3';
    const biGhost = bInfo(0, placeBuildingType);
    ctx.fillText(ck.ok ? `${biGhost.icon} ${biGhost.name}` : `✕ ${ck.reason}`, 0, -def.radius - 10);
    if (ck.ok && isDefensiveTurretType(0, placeBuildingType)) {
      const previewHf = getDefensiveStructureHomeFactor(0, ck.x, ck.y);
      ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = previewHf.isProxy ? '#fdba74' : '#86efac';
      ctx.fillText(
        previewHf.isProxy
          ? `⚠️ Offensive Proxy: ${previewHf.pct}% Power (Weakened far from Main!)`
          : `🛡️ Home Fortress: ${previewHf.pct}% Dmg · +28% RoF · -28% Dmg Taken!`,
        0,
        def.radius + 16
      );
    }
    ctx.restore();
  }

  function drawEffectsAndProjectiles() {
    // Active Spell Zones (Protoss Psionic Storm, Human Blizzard, Night Elf Starfall, Terran Scanner Sweep!)
    for (const sz of spellZones) {
      if (sz.team === 1 && !isVisibleToTeam0(sz.x, sz.y)) continue;
      const sx = sz.x - cam.x;
      const sy = sz.y - cam.y;
      const a = clamp(sz.life / Math.max(0.1, sz.maxLife), 0.15, 1);
      ctx.save();
      if (sz.kind === 'psi_storm') {
        ctx.fillStyle = `rgba(56, 189, 248, ${0.18 * a})`;
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.85 * a})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(sx, sy, sz.r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Crackling lightning bolts inside storm!
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        for (let k = 0; k < 3; k++) {
          const ang = animT * 7 + k * 2.1;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(ang) * sz.r * 0.2, sy + Math.sin(ang) * sz.r * 0.2);
          ctx.lineTo(sx + Math.cos(ang + 0.4) * sz.r * 0.55, sy + Math.sin(ang - 0.3) * sz.r * 0.55);
          ctx.lineTo(sx + Math.cos(ang) * sz.r * 0.85, sy + Math.sin(ang) * sz.r * 0.85);
          ctx.stroke();
        }
      } else if (sz.kind === 'blizzard') {
        ctx.fillStyle = `rgba(147, 197, 253, ${0.18 * a})`;
        ctx.strokeStyle = `rgba(191, 219, 254, ${0.8 * a})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(sx, sy, sz.r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const ph = (animT * 2.2 + k * 0.17) % 1;
          const ix = sx + Math.sin(k * 2.7 + sz.x) * sz.r * 0.72;
          const iy = sy - 50 + ph * 90;
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(ix - 2, iy - 5, 4, 10);
        }
      } else if (sz.kind === 'starfall') {
        ctx.fillStyle = `rgba(52, 211, 153, ${0.15 * a})`;
        ctx.strokeStyle = `rgba(110, 231, 183, ${0.8 * a})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(sx, sy, sz.r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        for (let k = 0; k < 5; k++) {
          const ang = animT * 2 + k * 1.25;
          drawSparkleStar(sx + Math.cos(ang) * sz.r * 0.65, sy + Math.sin(ang) * sz.r * 0.65, 6, '#ecfdf5');
        }
      } else if (sz.kind === 'scan') {
        ctx.fillStyle = `rgba(56, 189, 248, ${0.08 * a})`;
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.7 * a})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(sx, sy, sz.r, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(animT * 3.5) * sz.r, sy + Math.sin(animT * 3.5) * sz.r);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Acid puddles first (ground layer)
    for (const fx of effects) {
      if (fx.kind !== 'puddle') continue;
      const a = clamp(fx.life / fx.maxLife, 0, 1);
      ctx.fillStyle = `rgba(132, 204, 22, ${a * 0.32})`;
      ctx.beginPath();
      ctx.arc(fx.x - cam.x, fx.y - cam.y, fx.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Kawaii glossy outlined Projectiles (Respect Team 0 Fog of War!)
    for (const p of projectiles) {
      if (p.team === 1 && !isVisibleToTeam0(p.x, p.y)) continue;
      const sx = p.x - cam.x;
      const sy = p.y - cam.y;
      if (sx < -24 || sx > VIEW_W + 24 || sy < -24 || sy > VIEW_H + 24) continue;
      if (p.kind === 'acid') {
        ctx.fillStyle = '#a3e635';
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 5.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ecfccb';
        ctx.beginPath();
        ctx.arc(sx - 1.6, sy - 1.6, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'glaive') {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(animT * 18);
        drawSparkleStar(0, 0, 6.2, '#bef264');
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const ang = Math.atan2((p.ty ?? p.y) - p.y, (p.tx ?? p.x) - p.x);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ang);
        ctx.fillStyle = p.col;
        ctx.strokeStyle = INK_COL;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.8, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(1.5, -0.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Foreground FX
    for (const fx of effects) {
      if (fx.kind === 'puddle') continue;
      const t = clamp(fx.life / fx.maxLife, 0, 1);
      const sx = (fx.x ?? fx.x0) - cam.x;
      const sy = (fx.y ?? fx.y0) - cam.y;

      if (fx.kind === 'ring' || fx.kind === 'acid_boom') {
        const rr = fx.r + (1 - t) * (fx.maxR - fx.r);
        ctx.save();
        ctx.strokeStyle = fx.col;
        ctx.globalAlpha = t;
        ctx.lineWidth = fx.kind === 'acid_boom' ? 5 * t : 2.2;
        ctx.beginPath();
        ctx.arc(sx, sy, rr, 0, Math.PI * 2);
        ctx.stroke();
        if (fx.kind === 'acid_boom') {
          ctx.fillStyle = fx.col;
          ctx.globalAlpha = t * 0.28;
          ctx.fill();
        }
        ctx.restore();
      } else if (fx.kind === 'ripple') {
        ctx.save();
        ctx.strokeStyle = fx.col;
        ctx.globalAlpha = t;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, fx.r * t, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (fx.kind === 'slash') {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(fx.ang);
        ctx.strokeStyle = fx.col;
        ctx.globalAlpha = t;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, fx.r, -0.7, 0.7);
        ctx.stroke();
        ctx.restore();
      } else if (fx.kind === 'cleave') {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(fx.ang);
        ctx.strokeStyle = fx.col;
        ctx.globalAlpha = t * 0.85;
        ctx.lineWidth = 6 * t;
        ctx.beginPath();
        ctx.arc(0, 0, fx.r, -1.15, 1.15);
        ctx.stroke();
        ctx.restore();
      } else if (fx.kind === 'beam' || fx.kind === 'tentacle') {
        ctx.save();
        ctx.strokeStyle = fx.col;
        ctx.globalAlpha = t;
        ctx.lineWidth = fx.kind === 'beam' ? 4 : 3;
        ctx.beginPath();
        ctx.moveTo(fx.x0 - cam.x, fx.y0 - cam.y);
        ctx.lineTo(fx.x1 - cam.x, fx.y1 - cam.y);
        ctx.stroke();
        ctx.restore();
      } else if (fx.kind === 'splat') {
        ctx.save();
        ctx.fillStyle = fx.col;
        ctx.globalAlpha = t * 0.55;
        ctx.beginPath();
        ctx.arc(sx, sy, fx.r * (1.2 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (fx.kind === 'text') {
        ctx.save();
        ctx.globalAlpha = t;
        ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = fx.col;
        ctx.fillText(fx.text, sx, sy - (1 - t) * 26);
        ctx.restore();
      } else if (fx.kind === 'ping') {
        const rr = 14 + ((1 - t) * 4 % 1) * 54;
        ctx.save();
        ctx.strokeStyle = fx.col;
        ctx.lineWidth = 3;
        ctx.globalAlpha = t;
        ctx.beginPath();
        ctx.arc(sx, sy, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function renderMainViewport() {
    // 1. Pre-rendered terrain backdrop (1 fast blit!)
    const tScale = terrainCanvas.width / WORLD_W;
    ctx.drawImage(
      terrainCanvas,
      cam.x * tScale, cam.y * tScale, VIEW_W * tScale, VIEW_H * tScale,
      0, 0, VIEW_W, VIEW_H
    );

    // 2. Dynamic Spreading Purple Zerg Creep layer (1 fast blit!)
    if (creepDirty) redrawCreepCanvas();
    const cScaleX = creepCanvas.width / WORLD_W;
    const cScaleY = creepCanvas.height / WORLD_H;
    ctx.drawImage(
      creepCanvas,
      cam.x * cScaleX, cam.y * cScaleY, VIEW_W * cScaleX, VIEW_H * cScaleY,
      0, 0, VIEW_W, VIEW_H
    );

    // 3. Watchtowers, Jungle Hero-XP Creep Camps (with ML-Style Respawn Rings!) & Resource Nodes
    for (const wt of watchtowers) {
      if (isExploredByTeam0(wt.x, wt.y)) drawWatchtower(wt);
    }
    for (const camp of creepCamps) {
      if (!isExploredByTeam0(camp.x, camp.y)) continue;
      const cx = camp.x - cam.x;
      const cy = camp.y - cam.y;
      if (cx < -90 || cx > VIEW_W + 90 || cy < -90 || cy > VIEW_H + 90) continue;
      ctx.save();
      if (camp.respawnLeft > 0) {
        // Mobile-Legends-style radial respawn countdown ring!
        const frac = 1 - camp.respawnLeft / Math.max(1, camp.respawnSec);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = camp.tier === 'boss' ? '#facc15' : '#4ade80';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 24, -Math.PI * 0.5, -Math.PI * 0.5 + frac * Math.PI * 2);
        ctx.stroke();
        ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = camp.tier === 'boss' ? '#fef08a' : '#bbf7d0';
        ctx.fillText(`⏳${Math.ceil(camp.respawnLeft)}s`, cx, cy);
      } else {
        ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = camp.tier === 'boss' ? 'rgba(253, 224, 71, 0.86)' : 'rgba(134, 239, 172, 0.75)';
        ctx.fillText(camp.tier === 'boss' ? '🗿 BOSS XP CAMP' : camp.tier === 'medium' ? '⚔️ BUFF CAMP' : '🐾 JUNGLE XP', cx, cy + (camp.tier === 'boss' ? 46 : 36));
      }
      ctx.restore();
    }
    for (const r of resources) {
      if (isExploredByTeam0(r.x, r.y)) drawResourceNode(r);
    }

    // 3.5 Battlefield Corpses (WC3 Undead Corpse Resource 🦴) & Detached Terran Add-On Swap Pads!
    for (const cp of corpses) {
      if (!isVisibleToTeam0(cp.x, cp.y)) continue;
      const cx = cp.x - cam.x;
      const cy = cp.y - cam.y;
      if (cx < -20 || cx > VIEW_W + 20 || cy < -20 || cy > VIEW_H + 20) continue;
      ctx.save();
      ctx.globalAlpha = clamp(cp.life / 8, 0.25, 0.88);
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🦴', cx, cy);
      ctx.restore();
    }
    for (const ad of detachedAddons) {
      if (ad.owner !== 0 && !isVisibleToTeam0(ad.x, ad.y)) continue;
      const ax = ad.x - cam.x;
      const ay = ad.y - cam.y;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = ad.kind === 'reactor' ? '#38bdf8' : '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(ax - 12, ay - 11, 24, 22, 5);
      ctx.fill(); ctx.stroke();
      ctx.font = '900 8px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ad.kind === 'reactor' ? '#67e8f9' : '#fde047';
      ctx.fillText(ad.kind === 'reactor' ? '⚡PAD' : '⚙PAD', ax, ay + 3);
      ctx.restore();
    }

    // 4. Buildings (Team 0 always visible; Enemy buildings visible live OR remembered dimly if scouted!)
    for (const b of buildings) {
      if (b.dead) continue;
      if (b.team === 1 && !isVisibleToTeam0(b.x, b.y) && !b.scoutedByTeam0) continue;
      drawBuilding(b);
    }

    // 5. Ground Units then Flying Units (Enemy units strictly hidden inside Fog of War or Night Elf Shadowmeld / Wind Walk Stealth!)
    for (const u of units) {
      if (u.dead || (getUnitDef(u.owner, u.type).flying && (u.ensnareTimer || 0) <= 0)) continue;
      if (u.team !== 0 && !isVisibleToTeam0(u.x, u.y)) continue;
      if (u.team === 1 && isUnitStealthed(u)) continue;
      drawUnit(u);
    }
    for (const u of units) {
      if (u.dead || !(getUnitDef(u.owner, u.type).flying && (u.ensnareTimer || 0) <= 0)) continue;
      if (u.team !== 0 && !isVisibleToTeam0(u.x, u.y)) continue;
      if (u.team === 1 && isUnitStealthed(u)) continue;
      drawUnit(u);
    }

    // 6. Combat FX & Projectiles
    drawEffectsAndProjectiles();

    // 6.5 📱🎮 ACTION COMMANDER GOLDEN ACTIVE-CASTER HERO HALO & XBOX AIM RETICLE!
    if (autoBaseMode) {
      const actH = getActiveActionHero();
      if (actH) {
        const hx = actH.x - cam.x;
        const hy = actH.y - cam.y;
        const pulse = 1 + Math.sin(animT * 6.5) * 0.14;
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(hx, hy, (actH.radius + 11) * pulse, animT * 2.2, animT * 2.2 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('👑 ACTIVE CASTER', hx, hy + actH.radius + 17);
        // Draw Xbox Right-Stick Aim Reticle whenever pushed!
        if (Math.hypot(actionAimOffX, actionAimOffY) > 30) {
          const rx = actH.x + actionAimOffX - cam.x;
          const ry = actH.y + actionAimOffY - cam.y;
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(rx, ry, 18, 0, Math.PI * 2);
          ctx.moveTo(rx - 24, ry); ctx.lineTo(rx + 24, ry);
          ctx.moveTo(rx, ry - 24); ctx.lineTo(rx, ry + 24);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 6.2 Subtle WC3 Night Moonlight Atmospheric Overlay (when playing a Warcraft 3 race!)
    if (isWc3Game) {
      const dn = getWc3DayPhase();
      if (dn.nightAlpha > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(12, 22, 58, ${(dn.nightAlpha * 0.22).toFixed(3)})`;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.restore();
      }
    }

    // 6.5 Real Team Fog of War Layer (Unexplored Pitch Dark + Explored Shroud + Clear You & Ally Vision!)
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    const fScaleX = fogCanvas.width / WORLD_W;
    const fScaleY = fogCanvas.height / WORLD_H;
    ctx.drawImage(
      fogCanvas,
      cam.x * fScaleX, cam.y * fScaleY, VIEW_W * fScaleX, VIEW_H * fScaleY,
      0, 0, VIEW_W, VIEW_H
    );
    ctx.restore();

    // 7. Building Placement Ghost Preview
    drawPlacementGhost();

    // 8. SC2 Crisp Green Drag Selection Box
    if (dragBox) {
      const x = Math.min(dragBox.startX, dragBox.curX);
      const y = Math.min(dragBox.startY, dragBox.curY);
      const w = Math.abs(dragBox.curX - dragBox.startX);
      const h = Math.abs(dragBox.curY - dragBox.startY);
      if (w > 4 || h > 4) {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x, y, w, h);
      }
    }

    // 9. Active Targeting Cursor Indicator (A-Move red crosshair / Inject purple reticle / etc.)
    if (commandMode && mouseOnCanvas) {
      const col = commandMode === 'attack' ? '#f43f5e' : commandMode === 'inject' || commandMode === 'tumor' || commandMode === 'tumor_spread' ? '#e879f9' : '#4ade80';
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mouseCanvasX, mouseCanvasY, 11, 0, Math.PI * 2);
      ctx.moveTo(mouseCanvasX - 16, mouseCanvasY); ctx.lineTo(mouseCanvasX + 16, mouseCanvasY);
      ctx.moveTo(mouseCanvasX, mouseCanvasY - 16); ctx.lineTo(mouseCanvasX, mouseCanvasY + 16);
      ctx.stroke();
      ctx.restore();
    }

    // 9.5 Subtle Glowing Edge-Pan Chevrons when scrolling at screen/viewport borders!
    if (edgePanVisX !== 0 || edgePanVisY !== 0) {
      const pulse = 0.55 + Math.sin(animT * 10) * 0.25;
      ctx.save();
      ctx.fillStyle = `rgba(103, 232, 249, ${pulse})`;
      ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (edgePanVisX < 0) ctx.fillText('◀', 16, VIEW_H * 0.5);
      if (edgePanVisX > 0) ctx.fillText('▶', VIEW_W - 16, VIEW_H * 0.5);
      if (edgePanVisY < 0) ctx.fillText('▲', VIEW_W * 0.5, 16);
      if (edgePanVisY > 0) ctx.fillText('▼', VIEW_W * 0.5, VIEW_H - 16);
      ctx.restore();
    }

    // 10. Pause Overlay
    if (paused) {
      drawCanvasOverlayMessage(ctx, VIEW_W, VIEW_H, {
        title: `⏸ ${isWc3Game ? 'WARCRAFT 3' : 'STARCRAFT 2'} · ${p1Race.name.toUpperCase()} PAUSED`,
        subtitle: `[P / Esc] Resume · ${p1Race.icon} ${p1Race.perkLabel}`,
        accent: p1Race.accent || '#c084fc'
      });
    }
  }

  function renderMinimap() {
    const sx = MINIMAP_W / WORLD_W;
    const sy = MINIMAP_H / WORLD_H;

    // Terrain + Creep
    mctx.fillStyle = '#120c1c';
    mctx.fillRect(0, 0, MINIMAP_W, MINIMAP_H);
    mctx.drawImage(creepCanvas, 0, 0, MINIMAP_W, MINIMAP_H);

    // Rocks
    mctx.fillStyle = '#334155';
    for (const rk of TERRAIN_ROCKS) {
      mctx.beginPath();
      mctx.arc(rk.x * sx, rk.y * sy, Math.max(2, rk.r * sx), 0, Math.PI * 2);
      mctx.fill();
    }

    // Minerals / Gold Mines & Geysers / Timber Groves
    for (const r of resources) {
      if (r.amount <= 0) continue;
      if (r.universe === 'WC3') {
        mctx.fillStyle = r.kind === 'geyser' ? '#22c55e' : '#facc15';
      } else {
        mctx.fillStyle = r.kind === 'geyser' ? '#10b981' : r.rich ? '#f59e0b' : '#0891b2';
      }
      mctx.fillRect(r.x * sx - 1, r.y * sy - 1, 2.4, 2.4);
    }

    // Watchtowers
    for (const wt of watchtowers) {
      mctx.fillStyle = wt.ownerTeam === 0 ? '#67e8f9' : wt.ownerTeam === 1 ? '#fda4af' : '#e2e8f0';
      mctx.fillRect(wt.x * sx - 2.5, wt.y * sy - 2.5, 5, 5);
    }

    // Mobile-Legends-Style Jungle Creep Camp Icons (always visible on minimap so Heroes can farm XP!)
    for (const camp of creepCamps) {
      const cx = camp.x * sx;
      const cy = camp.y * sy;
      mctx.beginPath();
      mctx.arc(cx, cy, camp.tier === 'boss' ? 3.4 : 2.3, 0, Math.PI * 2);
      if (camp.respawnLeft > 0) {
        mctx.strokeStyle = 'rgba(148, 163, 184, 0.72)';
        mctx.lineWidth = 1.1;
        mctx.stroke();
      } else {
        mctx.fillStyle = camp.tier === 'boss' ? '#facc15' : '#4ade80';
        mctx.fill();
      }
    }

    // Buildings (Respect Team 0 Fog of War!)
    for (const b of buildings) {
      if (b.dead) continue;
      if (b.team === 1 && !isVisibleToTeam0(b.x, b.y) && !b.scoutedByTeam0) continue;
      mctx.fillStyle = PLAYER_META[b.owner].color;
      const sz = b.type === 'hatchery' || b.type === 'lair' ? 5.2 : 3.2;
      mctx.fillRect(b.x * sx - sz * 0.5, b.y * sy - sz * 0.5, sz, sz);
    }

    // Units (Enemy units hidden in Fog of War & Stealth; Neutral WC3 Creeps shown in amber when explored!)
    for (const u of units) {
      if (u.dead || u.type === 'larva') continue;
      if (u.team === 1 && (!isVisibleToTeam0(u.x, u.y) || isUnitStealthed(u))) continue;
      if (u.team === 2 && !isExploredByTeam0(u.x, u.y)) continue;
      mctx.fillStyle = getPlayerMeta(u.owner).color;
      const usz = u.team === 2 ? 3.0 : 2.2;
      mctx.fillRect(u.x * sx - usz * 0.5, u.y * sy - usz * 0.5, usz, usz);
    }

    // Blit real Team Fog of War directly onto Minimap (so only You + Ally vision glows bright!)
    mctx.save();
    mctx.imageSmoothingEnabled = true;
    mctx.drawImage(fogCanvas, 0, 0, MINIMAP_W, MINIMAP_H);
    mctx.restore();

    // Pulsing Co-Op Story Mission Target & Mega-Boss Beacons on Minimap (visible even through Fog!)
    if (storyState.active) {
      const pulseR = 4.2 + Math.sin(animT * 7) * 1.4;
      for (const oid of storyState.objectiveIds || []) {
        const ob = getEntityById(oid);
        if (!ob || ob.dead) continue;
        mctx.fillStyle = '#f472b6';
        mctx.strokeStyle = '#fef08a';
        mctx.lineWidth = 1.4;
        mctx.beginPath();
        mctx.arc(ob.x * sx, ob.y * sy, pulseR, 0, Math.PI * 2);
        mctx.fill();
        mctx.stroke();
      }
      if (storyState.bossUnitId) {
        const bu = getEntityById(storyState.bossUnitId);
        if (bu && !bu.dead) {
          mctx.fillStyle = bu.invulnerableUntilConduits ? '#38bdf8' : '#ef4444';
          mctx.strokeStyle = '#fde047';
          mctx.lineWidth = 1.8;
          mctx.beginPath();
          mctx.arc(bu.x * sx, bu.y * sy, pulseR + 1.2, 0, Math.PI * 2);
          mctx.fill();
          mctx.stroke();
        }
      }
    }

    // Active Ping Pulse on Minimap
    for (const fx of effects) {
      if (fx.kind !== 'ping') continue;
      mctx.strokeStyle = fx.col;
      mctx.lineWidth = 1.6;
      mctx.beginPath();
      mctx.arc(fx.x * sx, fx.y * sy, 5 + (1 - fx.life / fx.maxLife) * 14, 0, Math.PI * 2);
      mctx.stroke();
    }

    // White Camera Viewport Box!
    mctx.strokeStyle = '#ffffff';
    mctx.lineWidth = 1.4;
    mctx.strokeRect(cam.x * sx, cam.y * sy, VIEW_W * sx, VIEW_H * sy);
  }

  // =========================================================================
  // 16. DIFF-GUARDED DOM HUD & COMMAND CARD SYNC (ZERO PER-FRAME THRASH!)
  // =========================================================================
  let lastHudSig = '';
  let lastConsoleSig = '';

  let wasSupplyBlockedHud = false;
  let supplyBlockedSince = 0;
  function syncHudDom() {
    const p = players[0];
    const mins = Math.floor(matchTime / 60);
    const secs = String(Math.floor(matchTime % 60)).padStart(2, '0');
    const apm = getLiveApm();
    const supBlocked = p.supplyUsed >= p.supplyCap && p.supplyCap < getMaxSupplyForOwner(0);
    if (supBlocked && !wasSupplyBlockedHud && matchTime > 4) {
      supplyBlockedSince = matchTime;
      const supIcon = p1Race.usesLarva ? uInfo(0, 'overlord').icon : bInfo(0, 'supply_depot').icon;
      showBanner(`${supIcon} ${p1Race.supplyCallout}! (${p1Race.supplyHint || 'Build Supply!'})`, true);
      try { zergHype.tactical('sc2_supply_blocked', { detail: p1Race.supplyCallout, cooldownMs: 11000 }); } catch {}
    } else if (supBlocked && supplyBlockedSince > 0 && matchTime - supplyBlockedSince >= 7.5) {
      supplyBlockedSince = matchTime;
      try { zergHype.coach('coach_sc2_supply_stuck', { detail: p1Race.supplyCallout, cooldownMs: 24000 }); } catch {}
    } else if (!supBlocked) {
      supplyBlockedSince = 0;
    }
    wasSupplyBlockedHud = supBlocked;
    // Helpful macro coaching & tactical reminders (Zerg Queen Injects vs Non-Zerg Production/Minerals/Upgrades)!
    if (matchTime > 32 && Math.floor(matchTime) % 12 === 0) {
      try {
        if (p1Race.usesLarva) {
          const idleLarva = units.filter((u) => !u.dead && u.owner === 0 && u.type === 'larva').length;
          // Auto-Inject handles bound Hatcheries automatically; only remind player if a completed Hatchery has no Queen assigned yet
          const queenlessHatch = buildings.some(
            (b) => !b.dead && b.owner === 0 && b.complete && (b.type === 'hatchery' || b.type === 'lair') && !hasDedicatedInjectQueen(b.id, 0)
          );
          if (queenlessHatch && hasTech(0, 'spawning_pool') && p.minerals >= 150 && matchTime > 75) {
            zergHype.tactical('sc2_inject_ready', { cooldownMs: 42000 });
          } else if (!supBlocked && p.minerals >= 550 && idleLarva >= 3) {
            zergHype.coach('coach_sc2_floating_minerals', { detail: `${Math.floor(p.minerals)} minerals`, cooldownMs: 28000 });
          }
        } else if (!supBlocked && p.minerals >= 550) {
          zergHype.coach('coach_sc2_floating_minerals', { detail: `${Math.floor(p.minerals)} ${p1Race.universe === 'WC3' ? 'gold' : 'minerals'}`, cooldownMs: 28000 });
        }
        if (
          matchTime > 120 &&
          p.minerals >= 220 &&
          p.gas >= 120 &&
          (p.upgrades.melee + p.upgrades.missile + p.upgrades.carapace) === 0 &&
          Object.keys(p.researching || {}).length === 0
        ) {
          zergHype.coach('coach_sc2_no_upgrades', { cooldownMs: 42000 });
        }
      } catch {}
    }
    const upgStr = `${p.upgrades.melee}/${p.upgrades.missile}/${p.upgrades.carapace}`;
    let alliedH = 0;
    let enemyH = 0;
    for (const b of buildings) {
      if (b.dead || (b.type !== 'hatchery' && b.type !== 'lair')) continue;
      if (b.team === 0) alliedH += 1;
      else enemyH += 1;
    }
    // Ironclad Victory/Defeat Guard: NEVER sit at 4 vs 0 without triggering match end!
    if (!matchOutcome && matchTime > 4 && (enemyH === 0 || alliedH === 0)) {
      checkWinLoss();
    }
    const baseStr = `${alliedH} vs ${enemyH}`;

    const wc3Dn = isWc3Game ? getWc3DayPhase() : null;
    const wc3Upk = isWc3Game ? getWc3UpkeepInfo(0) : null;
    if (isWc3Game && wc3Upk && wc3Upk.tier !== lastUpkeepTier) {
      if (wc3Upk.tier === 'low' && lastUpkeepTier === 'none') {
        showBanner('⚖️ Entered LOW UPKEEP (>50 Food): -30% Gold Tax! Keep your WC3 army lean & Hero-focused!', false, '#fde047');
      } else if (wc3Upk.tier === 'high') {
        showBanner('⚖️ Entered HIGH UPKEEP (>80 Food): -60% Gold Tax! Heavy army tax active!', true, '#fda4af');
      }
      lastUpkeepTier = wc3Upk.tier;
    }
    const myDockHeroTypes = Array.from(
      new Set([
        ...units.filter((u) => !u.dead && u.owner === 0 && u.isHero).map((u) => u.type),
        ...Object.keys(p.deadHeroes || {}),
        ...(isWc3Game ? ['queen', 'hero2'] : [])
      ])
    );
    const wc3HeroSig = myDockHeroTypes
      .map((ht) => {
        const hu = units.find((u) => !u.dead && u.owner === 0 && u.type === ht);
        if (hu) return `${ht}:A:${hu.heroLevel || 1}:${Math.round((hu.hp / hu.maxHp) * 20)}:${Math.round(((hu.energy || 0) / Math.max(1, hu.maxEnergy || 1)) * 20)}:${Math.round((hu.heroXp || 0) / 10)}:${(hu.items || []).join(',')}`;
        const dh = p.deadHeroes?.[ht];
        if (dh) return `${ht}:D:${dh.level || 1}:${Math.ceil(dh.reviveLeft || 0)}`;
        return `${ht}:N`;
      })
      .join('|') + `|altar:${buildings.some((b) => !b.dead && b.owner === 0 && b.type === 'altar') ? 1 : 0}`;
    const hudSig = `${Math.floor(p.minerals)}|${Math.floor(p.gas)}|${p.supplyUsed}|${p.supplyCap}|${supBlocked}|${mins}:${secs}|${apm}|${upgStr}|${baseStr}|${wc3Dn?.label || ''}|${wc3Upk?.tier || ''}|${wc3HeroSig}`;
    if (hudSig !== lastHudSig) {
      lastHudSig = hudSig;
      if (minEl) minEl.textContent = String(Math.floor(p.minerals));
      if (gasEl) gasEl.textContent = String(Math.floor(p.gas));
      if (supEl) supEl.textContent = `${p.supplyUsed} / ${p.supplyCap}`;
      if (supPillEl) supPillEl.classList.toggle('supply-blocked', supBlocked);
      if (clockEl) clockEl.textContent = `${mins}:${secs}`;
      if (apmEl) apmEl.textContent = String(apm);
      if (upgsEl) upgsEl.textContent = upgStr;
      if (basesEl) basesEl.textContent = baseStr;
      if (isWc3Game) {
        const upkEl = document.getElementById('rts-wc3-upkeep');
        if (upkEl && wc3Upk) {
          upkEl.textContent = `⚖️ ${wc3Upk.label}`;
          upkEl.style.color = wc3Upk.col;
        }
        const dnEl = document.getElementById('rts-wc3-daynight');
        if (dnEl && wc3Dn) {
          dnEl.textContent = wc3Dn.label;
          dnEl.style.color = wc3Dn.isNight ? '#93c5fd' : '#fde047';
        }
      }
      const heroDockEl = document.getElementById('rts-wc3-hero-dock');
      if (heroDockEl) {
        const altarB = buildings.find((b) => !b.dead && b.owner === 0 && b.type === 'altar');
        const altarMeta = bInfo(0, 'altar');
        const heroCards = myDockHeroTypes
          .map((ht) => {
            const info = uInfo(0, ht);
            const hu = units.find((u) => !u.dead && u.owner === 0 && u.type === ht);
            if (hu) {
              const lv = hu.heroLevel || 1;
              const hpPct = Math.round((hu.hp / Math.max(1, hu.maxHp)) * 100);
              const mpPct = Math.round(((hu.energy || 0) / Math.max(1, hu.maxEnergy || 1)) * 100);
              const xpPct = Math.min(100, Math.round(((hu.heroXp || 0) / Math.max(1, lv * 120)) * 100));
              const itemBadges = (hu.items || []).map((id) => WC3_SHOP_ITEMS.find((x) => x.id === id)?.icon || '🎒').join('');
              return `
                <button type="button" class="wc3-hero-card" data-wc3-focus-hero="${hu.id}" title="Click to select & center camera on ${esc(info.name)} (Lv.${lv})">
                  <span style="font-size:1.25rem;">${info.icon}</span>
                  <div class="wc3-hero-bars">
                    <div style="display:flex;justify-content:space-between;font-weight:900;font-size:0.66rem;gap:4px;">
                      <span>${esc(info.name)}</span>
                      <span style="color:#fde047;">${lv >= 6 ? '👑' : ''}Lv.${lv} ${itemBadges}</span>
                    </div>
                    <div class="wc3-hbar"><div style="width:${hpPct}%;background:#22c55e;"></div></div>
                    <div class="wc3-hbar"><div style="width:${mpPct}%;background:#38bdf8;"></div></div>
                    <div class="wc3-hbar"><div style="width:${xpPct}%;background:#c084fc;"></div></div>
                  </div>
                </button>`;
            }
            const dh = p.deadHeroes?.[ht];
            if (dh) {
              const revSecs = Math.max(1, Math.ceil(dh.reviveLeft || 1));
              const revPct = clamp(Math.round((1 - (dh.reviveLeft || 0) / Math.max(1, dh.reviveTotal || 12)) * 100), 0, 100);
              return `
                <button type="button" class="wc3-hero-card is-fallen" data-wc3-focus-altar="1" title="${esc(info.name)} (Lv.${dh.level || 1}) is auto-reviving FREE at your ${esc(altarMeta.name)} in ${revSecs}s!">
                  <span style="font-size:1.15rem;">✨</span>
                  <div class="wc3-hero-bars">
                    <div style="display:flex;justify-content:space-between;font-weight:900;font-size:0.66rem;gap:4px;">
                      <span style="color:#fda4af;">${esc(info.name)}</span>
                      <span style="color:#fde047;">⏳ ${revSecs}s</span>
                    </div>
                    <div class="wc3-hbar"><div style="width:${revPct}%;background:#facc15;"></div></div>
                    <div style="font-size:0.58rem;color:#fde68a;">Auto-Reviving FREE (Lv.${dh.level || 1})</div>
                  </div>
                </button>`;
            }
            return '';
          })
          .filter(Boolean);
        heroDockEl.innerHTML = heroCards.length
          ? heroCards.join('')
          : `<button type="button" class="wc3-hero-card" data-wc3-focus-altar="1" style="opacity:0.86;border-color:rgba(250,204,21,0.45);" title="${altarB ? `Click to select ${esc(altarMeta.name)} & Summon from 15 ${esc(p1Race.short)} Heroes!` : `Build ${esc(altarMeta.name)} [Z→D] with a worker to summon 15 ${esc(p1Race.short)} Heroes!`}">
              <span style="font-size:1.15rem;">${altarMeta.icon}</span>
              <div class="wc3-hero-bars">
                <div style="font-weight:900;font-size:0.66rem;color:#fde047;">${altarB ? `${esc(altarMeta.short)} Ready!` : `15 ${esc(p1Race.short)} Heroes`}</div>
                <div style="font-size:0.6rem;color:#cbd5e1;">${altarB ? 'Click to Summon Hero!' : `Build ${esc(altarMeta.short)} [Z→D]`}</div>
              </div>
            </button>`;
      }
    }

    // Update Canvas Cursor Style smoothly
    canvas.style.cursor = placeBuildingType ? 'copy' : commandMode === 'attack' ? 'crosshair' : commandMode ? 'cell' : middleDrag ? 'grabbing' : 'default';

    // Hide toast automatically
    if (toastUntil > 0 && animT >= toastUntil) {
      toastUntil = 0;
      document.getElementById('zerg-banner-toast')?.classList.remove('show');
    }

    // Sync Action Commander HUD (Phone & Xbox Hero Switcher + Live Active Spell Buttons!)
    if (autoBaseMode) {
      const aliveHeroes = getP1AliveHeroes();
      const actH = getActiveActionHero();
      const armyNow = getP1ControllableCombatUnits();
      const spells = getHeroActionSpells(actH);
      const aSig = `${actH?.id || 0}|${armyNow.length}|${aliveHeroes.map((h) => `${h.id}:${Math.round(h.hp)}:${Math.floor(h.energy || 0)}:${h.heroLevel || 1}`).join(',')}|${Object.entries(p.deadHeroes || {}).map(([ht, dh]) => `${ht}:${Math.ceil(dh?.reviveLeft || 0)}`).join(',')}`;
      if (aSig !== lastActionHudSig) {
        lastActionHudSig = aSig;
        const badgeEl = document.getElementById('rts-action-army-badge');
        if (badgeEl) {
          badgeEl.textContent = `⚔️ Army: ${armyNow.length} Units · 👑 Heroes: ${aliveHeroes.length} · 🏗️ Base Automated`;
        }
        const cardsEl = document.getElementById('rts-action-hero-cards');
        if (cardsEl) {
          const cards = aliveHeroes.map((h) => {
            const info = uInfo(0, h.type);
            const isAct = actH && h.id === actH.id;
            const hpPct = Math.round((h.hp / Math.max(1, h.maxHp)) * 100);
            const mpPct = Math.round(((h.energy || 0) / Math.max(1, h.maxEnergy || 100)) * 100);
            return `
              <button type="button" class="rts-ahero-pill ${isAct ? 'is-active' : ''}" data-action-pick-hero="${h.id}">
                <span style="font-size:1.3rem;">${info.icon}</span>
                <div class="rts-ahero-bars">
                  <div style="display:flex;justify-content:space-between;font-size:0.68rem;font-weight:900;gap:4px;">
                    <span>${esc(info.name)}</span>
                    <span style="color:#fde047;">${isAct ? '✨' : ''}Lv.${h.heroLevel || 1}</span>
                  </div>
                  <div class="rts-ahero-bar"><div style="width:${hpPct}%;background:#22c55e;"></div></div>
                  <div class="rts-ahero-bar"><div style="width:${mpPct}%;background:#38bdf8;"></div></div>
                </div>
              </button>`;
          });
          Object.entries(p.deadHeroes || {}).forEach(([ht, dh]) => {
            const info = uInfo(0, ht);
            const revSecs = Math.max(1, Math.ceil(dh?.reviveLeft || 1));
            const revPct = clamp(Math.round((1 - (dh?.reviveLeft || 0) / Math.max(1, dh?.reviveTotal || 12)) * 100), 0, 100);
            cards.push(`
              <div class="rts-ahero-pill is-dead">
                <span style="font-size:1.15rem;">✨</span>
                <div class="rts-ahero-bars">
                  <div style="display:flex;justify-content:space-between;font-size:0.66rem;font-weight:900;gap:4px;">
                    <span style="color:#fda4af;">${esc(info.name)}</span>
                    <span style="color:#fde047;">⏳ ${revSecs}s</span>
                  </div>
                  <div class="rts-ahero-bar"><div style="width:${revPct}%;background:#facc15;"></div></div>
                  <div style="font-size:0.56rem;color:#fde68a;">Auto-Reviving FREE…</div>
                </div>
              </div>`);
          });
          cardsEl.innerHTML = cards.length
            ? cards.join('')
            : `<span class="tag tag-gold" style="font-size:0.68rem;">👑 Auto-Base is building Hero Altar &amp; summoning your 3 Heroes…</span>`;
        }
        const spellsEl = document.getElementById('rts-action-spells');
        if (spellsEl) {
          const sp1 = spells[0];
          const sp2 = spells[1];
          const curE = Math.floor(actH?.energy || 0);
          const s1Ready = Boolean(sp1 && curE >= sp1.cost);
          const s2Ready = Boolean(sp2 && curE >= sp2.cost);
          spellsEl.innerHTML = `
            <button type="button" class="rts-aspell-btn ${sp1 ? (s1Ready ? 'is-ready' : 'is-oom') : 'is-oom'}" data-action-cmd="spell1" style="--sp-col:${sp1?.color || '#38bdf8'};">
              <span class="rts-aspell-key">[X]</span>
              <span class="rts-aspell-cost">${sp1 ? `${sp1.cost}e` : '--'}</span>
              <span style="font-size:1.25rem;">${sp1?.icon || '✨'}</span>
              <span>${esc(sp1?.name || 'Spell 1')}</span>
            </button>
            <button type="button" class="rts-aspell-btn ${sp2 ? (s2Ready ? 'is-ready' : 'is-oom') : 'is-oom'}" data-action-cmd="spell2" style="--sp-col:${sp2?.color || '#facc15'};">
              <span class="rts-aspell-key">[Y]</span>
              <span class="rts-aspell-cost">${sp2 ? `${sp2.cost}e` : '--'}</span>
              <span style="font-size:1.25rem;">${sp2?.icon || '🔥'}</span>
              <span>${esc(sp2?.name || 'Spell 2')}</span>
            </button>
            <button type="button" class="rts-aspell-btn is-ready" data-action-cmd="charge" style="--sp-col:#f43f5e;">
              <span class="rts-aspell-key">[A]</span>
              <span style="font-size:1.25rem;">⚔️</span>
              <span>Charge!</span>
            </button>
            <button type="button" class="rts-aspell-btn is-ready" data-action-cmd="next_hero" style="--sp-col:#c084fc;">
              <span class="rts-aspell-key">[RB]</span>
              <span style="font-size:1.25rem;">🔄</span>
              <span>Next Hero</span>
            </button>
            <button type="button" class="rts-aspell-btn is-ready" data-action-cmd="burst" style="--sp-col:#facc15;">
              <span class="rts-aspell-key">[RT]</span>
              <span style="font-size:1.25rem;">⚡</span>
              <span>Army Burst</span>
            </button>
            <button type="button" class="rts-aspell-btn" data-action-cmd="retreat" style="--sp-col:#38bdf8;">
              <span class="rts-aspell-key">[B]</span>
              <span style="font-size:1.2rem;">🛡️</span>
              <span>Regroup</span>
            </button>
          `;
        }
      }
      return;
    }

    // Sync Control Group Tabs, Wireframes & 5×3 SC2 Grid Command Card ONLY when changed!
    const card = getCommandCardSlots();
    latestCardSlots = card.slots;

    const cgCounts = [];
    for (let k = 1; k <= 9; k++) {
      let c = 0;
      for (const id of controlGroups[String(k)]) {
        if (getEntityById(id)) c += 1;
      }
      cgCounts.push(c);
    }

    const wfSig = card.sel
      .slice(0, 24)
      .map((e) => `${e.id}:${e.type}:${Math.round((e.hp / e.maxHp) * 10)}:${e.isBuilding ? (e.queue?.length || 0) : 0}`)
      .join(',');
    const slotSig = card.slots.map((s) => (s ? `${s.key}:${s.label}:${s.cost || ''}:${s.locked ? 1 : 0}:${s.active ? 1 : 0}` : '_')).join('|');
    const consoleSig = `${cgCounts.join(',')}|${card.title}|${card.subtitle}|${wfSig}|${slotSig}`;

    if (consoleSig !== lastConsoleSig) {
      lastConsoleSig = consoleSig;

      // Control Group Tabs [1]..[9]
      if (cgStripEl) {
        const cgHint = p1Race.usesLarva
          ? '[4] Hatchery → [Q] Larva · Double-Click Selects All · [Tab] Subgroup · [Space] Base'
          : `[4] ${bInfo(0, 'hatchery').short} → [Q] ${uInfo(0, 'drone').name} · [5] Prod → [Q/W/E] Army · Workers Auto-Route! · [Space] Base`;
        cgStripEl.innerHTML = cgCounts.map((cnt, i) => {
          const k = i + 1;
          return `<button type="button" class="zerg-cg-tab ${cnt > 0 ? 'has-units' : ''}" data-cg-key="${k}" title="Group ${k}: Click recall · Ctrl+${k} assign · Shift+${k} add"><span>[${k}]</span>${cnt > 0 ? `<span>×${cnt}</span>` : ''}</button>`;
        }).join('') + `<span style="margin-left:auto;font-size:0.65rem;color:#a78bfa;">${esc(cgHint)}</span>`;
      }

      if (selTitleEl) selTitleEl.textContent = card.title;
      if (selSubEl) selSubEl.textContent = card.subtitle;

      if (wfEl) {
        if (!card.sel.length) {
          const idleTip = p1Race.usesLarva
            ? 'Drag green selection box or press <strong>[4] → [Q]</strong> to morph from Larva!'
            : `Drag selection box or press <strong>[4]</strong> (${esc(bInfo(0, 'hatchery').name)}) / <strong>[5]</strong> (Production) to train units!`;
          wfEl.innerHTML = `<div style="grid-column:1/-1;font-size:0.7rem;color:#94a3b8;padding:6px 2px;">${idleTip}</div>`;
        } else {
          wfEl.innerHTML = card.sel.slice(0, 24).map((e) => {
            const d = e.isBuilding ? bInfo(0, e.type) : uInfo(0, e.type);
            const frac = clamp(e.hp / Math.max(1, e.maxHp), 0, 1);
            const col = frac > 0.55 ? '#22c55e' : frac > 0.28 ? '#facc15' : '#ef4444';
            const isActiveSub = card.sub && getSubgroupKeyForEntity(e) === card.sub.key;
            const qCnt = e.isBuilding && e.queue ? e.queue.length : 0;
            const qTip = qCnt > 0 ? ` · ${qCnt} queued (${Math.ceil(getBuildingQueueRemainingSec(e))}s)` : '';
            const qBadge = qCnt > 0
              ? `<span style="position:absolute;top:1px;right:2px;font-size:0.55rem;line-height:1;padding:1px 3px;border-radius:4px;background:rgba(14,116,144,0.92);color:#e0f2fe;font-weight:800;">${qCnt}</span>`
              : '';
            return `
              <div class="zerg-wf-card ${isActiveSub ? 'active-sub' : ''}" style="position:relative;" data-wf-id="${e.id}" title="${esc(d.name)} (${Math.round(e.hp)}/${e.maxHp} HP${qTip})">
                ${qBadge}
                <span>${d.icon}</span>
                <div class="zerg-wf-bar"><div class="zerg-wf-fill" style="width:${Math.round(frac * 100)}%;background:${col};"></div></div>
              </div>`;
          }).join('');
        }
      }

      if (cmdGridEl) {
        cmdGridEl.innerHTML = GRID_KEYS.map((gk, idx) => {
          const s = card.slots[idx];
          const dispKey = (s?.key || gk).toUpperCase();
          if (!s) {
            return `<button type="button" class="zerg-cmd-btn empty" disabled><span class="zerg-cmd-key" style="opacity:0.25;">${dispKey}</span></button>`;
          }
          const cls = `zerg-cmd-btn${s.locked ? ' locked' : ''}${s.active ? ' active-mode' : ''}`;
          return `
            <button type="button" class="${cls}" data-cmd-idx="${idx}" title="${esc(`[${dispKey}] ${s.label} — ${s.desc}`)}">
              <span class="zerg-cmd-key">${dispKey}</span>
              <span class="zerg-cmd-icon">${s.icon}</span>
              <span class="zerg-cmd-lbl">${esc(s.label)}</span>
              ${s.cost ? `<span class="zerg-cmd-cost">${esc(s.cost)}</span>` : ''}
            </button>`;
        }).join('');
      }
    }
  }

  // =========================================================================
  // 17. MAIN 60FPS GAME LOOP
  // =========================================================================
  function updateCamera(dt) {
    const panSpd = 720 * dt;
    if (keys.arrowleft) cam.x -= panSpd;
    if (keys.arrowright) cam.x += panSpd;
    if (keys.arrowup) cam.y -= panSpd;
    if (keys.arrowdown) cam.y += panSpd;

    edgePanVisX = 0;
    edgePanVisY = 0;

    // Pro SC2 Edge-Panning: works seamlessly across BOTH the canvas rim AND the outer browser/monitor edges
    // so slamming your mouse toward the edge of the screen keeps scrolling smoothly instead of cutting off!
    const menuOpen = document.getElementById('xbox-start-menu')?.getAttribute('data-open') === '1';
    if (edgePanEnabled && mouseSeen && document.hasFocus() && !paused && !matchOutcome && !menuOpen && !dragBox && !middleDrag) {
      const rect = canvas.getBoundingClientRect();
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      const innerZone = 44;
      const leftEdge = Math.max(36, rect.left + innerZone);
      const rightEdge = Math.min(vw - 36, rect.right - innerZone);
      const topCanvasEdge = rect.top + 36;
      const botCanvasEdge = rect.bottom - 36;

      let vx = 0;
      let vy = 0;

      // Left / Right: scroll anywhere near OR beyond left/right edge of canvas & screen!
      if (!mouseOverConsole || mouseClientX <= 22 || mouseClientX >= vw - 22) {
        if (mouseClientX <= leftEdge) {
          const t = clamp((leftEdge - mouseClientX) / Math.max(24, innerZone), 0.25, 1);
          vx = -(420 + 360 * t);
          edgePanVisX = -1;
        } else if (mouseClientX >= rightEdge) {
          const t = clamp((mouseClientX - rightEdge) / Math.max(24, innerZone), 0.25, 1);
          vx = 420 + 360 * t;
          edgePanVisX = 1;
        }
      }

      // Top: scroll at the very top of the browser window OR top 36px of the canvas!
      if (mouseClientY <= 24 || (mouseOnCanvas && mouseClientY <= topCanvasEdge)) {
        const distIn = mouseClientY <= 24 ? 1 : clamp((topCanvasEdge - mouseClientY) / 36, 0.25, 1);
        vy = -(420 + 340 * distIn);
        edgePanVisY = -1;
      }
      // Bottom: scroll at the bottom 22px of the whole screen OR bottom 36px of canvas (doesn't misfire on command card!)
      else if (mouseClientY >= vh - 22 || (mouseOnCanvas && mouseClientY >= botCanvasEdge)) {
        const distIn = mouseClientY >= vh - 22 ? 1 : clamp((mouseClientY - botCanvasEdge) / 36, 0.25, 1);
        vy = 420 + 340 * distIn;
        edgePanVisY = 1;
      }

      if (vx !== 0) cam.x += vx * dt;
      if (vy !== 0) cam.y += vy * dt;
    }

    cam.x = clamp(cam.x, 0, WORLD_W - VIEW_W);
    cam.y = clamp(cam.y, 0, WORLD_H - VIEW_H);
  }

  function frame(ts) {
    if (finished) return;
    const rawDt = safeFrameDt(ts, lastTs, 0.045);
    lastTs = ts;
    const dt = rawDt * getAssistSpeedMult();

    try {
      updateCamera(rawDt);

      if (!paused && !matchOutcome) {
        animT += dt;
        matchTime += dt;

        updateCreepSimulation(dt);
        updateBuildings(dt);
        updateUnits(dt);
        updateProjectiles(dt);
        updateSpellZones(dt);
        updateWatchtowers(dt);
        updateCreepCamps(dt);
        updateStoryMission(dt);
        updateFogOfWar(dt);
        if (storyState.active) {
          const objEl = document.getElementById('zerg-story-obj-text');
          if (objEl && objEl.textContent !== `🎯 ${storyState.hudText}`) {
            objEl.textContent = `🎯 ${storyState.hudText}`;
          }
        }

        // Periodic Smart Multi-Base Worker Rebalancer (auto-spreads workers to new bases, Rich Gold, Gas & Lumber!)
        workerRebalanceTimer -= dt;
        if (workerRebalanceTimer <= 0) {
          workerRebalanceTimer = 3.2;
          for (let pi = 0; pi < players.length; pi++) {
            rebalanceWorkersAcrossBases(pi, { maxTransfers: 2, silent: true });
          }
        }

        // Auto-engage Phone/Xbox Action Commander Mode if a controller connects mid-game!
        if (!autoBaseManualOverride && !autoBaseMode && detectActionCommanderDevice()) {
          autoBaseMode = true;
          shellEl?.classList.add('action-cmd-mode');
          const abBtn = document.getElementById('zerg-autobase-btn');
          if (abBtn) {
            abBtn.textContent = '🏗️ Auto-Base: ON (Action)';
            abBtn.classList.add('btn-gold');
            abBtn.classList.remove('btn-ghost');
          }
          ensureActionStarterHero();
          showBanner('🎮 Controller detected! Auto-Base ON — control ONLY your Army & Hero Spells!', false, '#fde047');
        }

        // 📱🎮 ACTION COMMANDER MODE: 100% Automated Basebuilding for Player 0 + Super-Fun Xbox/Phone Controls!
        if (autoBaseMode) {
          updateZergAi(0, dt, { macroOnly: true });
          const combatAll = getP1ControllableCombatUnits();
          if (combatAll.length) {
            selectedIds = new Set(combatAll.map((u) => u.id));
          }
          actionMoveCooldown = Math.max(0, actionMoveCooldown - rawDt);

          // 1. Phone Floating Virtual Stick Steering
          if (touchStick.active && Math.hypot(touchStick.dx, touchStick.dy) > 0.16) {
            if (actionMoveCooldown <= 0) {
              actionMoveCooldown = 0.14;
              steerActionArmyByVector(touchStick.dx, touchStick.dy);
            }
            const c = getActionArmyCentroid();
            cam.x += (clamp(c.x - VIEW_W * 0.5, 0, WORLD_W - VIEW_W) - cam.x) * Math.min(1, rawDt * 6.5);
            cam.y += (clamp(c.y - VIEW_H * 0.5, 0, WORLD_H - VIEW_H) - cam.y) * Math.min(1, rawDt * 6.5);
          }

          // 2. Xbox Pad 0 Full Twin-Stick + Hero Spell + Hero Cycle Controls!
          const pad0 = readXboxSplitPad(0);
          if (pad0.connected) {
            if (Math.hypot(pad0.lx, pad0.ly) > 0.18) {
              if (actionMoveCooldown <= 0) {
                actionMoveCooldown = 0.14;
                steerActionArmyByVector(pad0.lx, pad0.ly);
              }
              const c = getActionArmyCentroid();
              cam.x += (clamp(c.x - VIEW_W * 0.5, 0, WORLD_W - VIEW_W) - cam.x) * Math.min(1, rawDt * 6.5);
              cam.y += (clamp(c.y - VIEW_H * 0.5, 0, WORLD_H - VIEW_H) - cam.y) * Math.min(1, rawDt * 6.5);
            }
            if (Math.hypot(pad0.rx, pad0.ry) > 0.16) {
              actionAimOffX = clamp(actionAimOffX + pad0.rx * 520 * rawDt, -340, 340);
              actionAimOffY = clamp(actionAimOffY + pad0.ry * 520 * rawDt, -260, 260);
              const c = getActionArmyCentroid();
              cam.x += (clamp(c.x + actionAimOffX * 0.55 - VIEW_W * 0.5, 0, WORLD_W - VIEW_W) - cam.x) * Math.min(1, rawDt * 7);
              cam.y += (clamp(c.y + actionAimOffY * 0.55 - VIEW_H * 0.5, 0, WORLD_H - VIEW_H) - cam.y) * Math.min(1, rawDt * 7);
            } else {
              actionAimOffX *= Math.pow(0.08, rawDt);
              actionAimOffY *= Math.pow(0.08, rawDt);
            }
            if (pad0.a && !actionPadPrev.a) commandActionArmyCharge();
            if (pad0.b && !actionPadPrev.b) commandActionArmyRetreat();
            if (pad0.x && !actionPadPrev.x) castActiveHeroSpell(0);
            if (pad0.y && !actionPadPrev.y) castActiveHeroSpell(1);
            if ((pad0.rb || pad0.dpadRight) && !(actionPadPrev.rb || actionPadPrev.dpadRight)) cycleActiveHero(1);
            if ((pad0.lb || pad0.dpadLeft) && !(actionPadPrev.lb || actionPadPrev.dpadLeft)) cycleActiveHero(-1);
            if (pad0.rt && !actionPadPrev.rt) triggerArmySpecialBurst();
            if (pad0.lt && !actionPadPrev.lt) onPingDef();
            if (pad0.dpadUp && !actionPadPrev.dpadUp) {
              const foeBase = buildings.find((b) => !b.dead && b.team === 1 && (b.type === 'hatchery' || b.type === 'lair'))
                || buildings.find((b) => !b.dead && b.team === 1);
              if (foeBase) commandActionArmyCharge(foeBase.x, foeBase.y);
            }
            if (pad0.dpadDown && !actionPadPrev.dpadDown) {
              const c = getActionArmyCentroid();
              centerCameraOn(c.x, c.y);
              audio.playClick();
            }
            actionPadPrev = {
              a: pad0.a, b: pad0.b, x: pad0.x, y: pad0.y,
              lb: pad0.lb, rb: pad0.rb, lt: pad0.lt, rt: pad0.rt,
              dpadUp: pad0.dpadUp, dpadDown: pad0.dpadDown,
              dpadLeft: pad0.dpadLeft, dpadRight: pad0.dpadRight
            };
          }
        }

        // Update 3 AI Zerg players (Ally + 2 Evil Zerg Rivals!)
        updateZergAi(1, dt);
        updateZergAi(2, dt);
        updateZergAi(3, dt);

        // Step visual FX, Battlefield Corpses & compact dead entities periodically
        for (let i = effects.length - 1; i >= 0; i--) {
          effects[i].life -= dt;
          if (effects[i].life <= 0) effects.splice(i, 1);
        }
        for (let i = corpses.length - 1; i >= 0; i--) {
          corpses[i].life -= dt;
          if (corpses[i].life <= 0) corpses.splice(i, 1);
        }
        if (Math.floor(animT * 2) !== Math.floor((animT - dt) * 2)) {
          for (let i = units.length - 1; i >= 0; i--) if (units[i].dead) units.splice(i, 1);
          for (let i = buildings.length - 1; i >= 0; i--) if (buildings[i].dead) buildings.splice(i, 1);
        }
      }

      if (isXboxSplitscreenActive()) {
        // Xbox 2P Splitscreen: Left Half = P1 Camera, Right Half = P2 Co-Commander Camera (Pad 2 stick pans + A=Attack-Move Ally Army, B=Defend Base!)
        const pad2 = readXboxSplitPad(1);
        const halfW = Math.floor(VIEW_W * 0.5);
        if (pad2.connected) {
          const panSpd = 980;
          if (Math.abs(pad2.lx) > 0.14) cam2.x = clamp(cam2.x + pad2.lx * panSpd * rawDt, 0, WORLD_W - (VIEW_W - halfW));
          if (Math.abs(pad2.ly) > 0.14) cam2.y = clamp(cam2.y + pad2.ly * panSpd * rawDt, 0, WORLD_H - VIEW_H);
          pad2OrderCd = Math.max(0, pad2OrderCd - rawDt);
          if (pad2OrderCd <= 0 && (pad2.a || pad2.b)) {
            pad2OrderCd = 0.7;
            const aimX = pad2.b ? 620 : clamp(cam2.x + (VIEW_W - halfW) * 0.5, 80, WORLD_W - 80);
            const aimY = pad2.b ? 3500 : clamp(cam2.y + VIEW_H * 0.5, 80, WORLD_H - 80);
            for (const u of units) {
              if (!u.dead && u.owner === 1 && !u.isWorker) {
                u.order = pad2.b ? 'move' : 'attack_move';
                u.orderX = aimX + (Math.random() - 0.5) * 90;
                u.orderY = aimY + (Math.random() - 0.5) * 90;
                u.targetId = null;
              }
            }
            addEffect('ring', aimX, aimY, { r: 64, color: pad2.b ? '#38bdf8' : '#f43f5e', life: 0.7 });
            audio.playSpark();
          }
        }
        const savedX = cam.x;
        const savedY = cam.y;
        // Left Half: P1
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, halfW, VIEW_H);
        ctx.clip();
        renderMainViewport();
        ctx.restore();
        // Right Half: P2
        ctx.save();
        ctx.beginPath();
        ctx.rect(halfW, 0, VIEW_W - halfW, VIEW_H);
        ctx.clip();
        ctx.translate(halfW, 0);
        cam.x = clamp(cam2.x, 0, WORLD_W - VIEW_W);
        cam.y = clamp(cam2.y, 0, WORLD_H - VIEW_H);
        renderMainViewport();
        ctx.restore();
        cam.x = savedX;
        cam.y = savedY;
        // Subtle P2 crosshair center on Right Half
        const rCx = halfW + (VIEW_W - halfW) * 0.5;
        const rCy = VIEW_H * 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rCx, rCy, 10, 0, Math.PI * 2);
        ctx.moveTo(rCx - 15, rCy); ctx.lineTo(rCx + 15, rCy);
        ctx.moveTo(rCx, rCy - 15); ctx.lineTo(rCx, rCy + 15);
        ctx.stroke();
        ctx.restore();
        drawSplitscreenDividerOverlay(ctx, VIEW_W, VIEW_H, {
          mode: 'side',
          p1Label: `P1 ${p1Name} (${p1Race.name})`,
          p2Label: `P2 ${p2Name} (Pad 2: Stick Pan · A=Attack · B=Defend)`
        });
      } else {
        renderMainViewport();
      }
      renderMinimap();
      syncHudDom();
    } catch (err) {
      console.error('[Zerg Swarm RTS]', err);
    }

    if (!finished) {
      raf = requestAnimationFrame(frame);
    }
  }

  // Initial welcome toast (race-localized!) + PrintF / Gaulzi Cannon Rush Declarations!
  showBanner(`${p1Race.icon} ${p1Race.name.toUpperCase()} READY! ${p1Race.macroHint || 'Right-Click Move/Attack/Harvest!'}`, false, p1Race.accent || '#22d3ee');
  triggerCannonRushAnnouncements();
  raf = requestAnimationFrame(frame);

  // =========================================================================
  // 18. COMPLETE CLEANUP HOOK
  // =========================================================================
  activeZergCleanup = () => {
    finished = true;
    try { clearActiveMatchMmrBanner(); } catch {}
    try { zergHype.destroy(); } catch {}
    if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
    }
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onWindowBlur);
    window.removeEventListener('popstate', onPopStateGuard);
    window.removeEventListener('beforeunload', onBeforeUnloadGuard);
    window.removeEventListener('pointerdown', onWindowPointerRightGuard, true);
    window.removeEventListener('mouseup', onWindowPointerRightGuard, true);
    window.removeEventListener('dragstart', onWindowDragStartGuard, true);
    window.removeEventListener('contextmenu', preventContext, true);
    window.removeEventListener('auxclick', onWindowAuxClick, true);
    window.removeEventListener('mousedown', onWindowMouseDownGuard, true);
    window.removeEventListener('mousemove', onWindowMouseMove);
    document.documentElement.removeEventListener('mouseleave', onDocMouseLeave);
    window.removeEventListener('mouseup', onWindowMouseUp);
    canvas.removeEventListener('mousedown', onCanvasMouseDown);
    canvas.removeEventListener('contextmenu', preventContext);
    minimapCanvas.removeEventListener('mousedown', onMinimapMouseDown);
    minimapCanvas.removeEventListener('contextmenu', preventContext);
    mgCard?.removeEventListener('click', blurAfterHudClick);
    mgCard?.removeEventListener('contextmenu', preventContext);
    shellEl?.removeEventListener('contextmenu', preventContext);
    edgePanBtn?.removeEventListener('click', onEdgePanToggle);
    cmdGridEl?.removeEventListener('click', onCmdGridClick);
    cmdGridEl?.removeEventListener('mouseover', onCmdGridHover);
    cgStripEl?.removeEventListener('click', onCgClick);
    wfEl?.removeEventListener('click', onWfClick);
    touchStickEl?.removeEventListener('pointerdown', onStickDown);
    touchStickEl?.removeEventListener('pointermove', onStickMove);
    touchStickEl?.removeEventListener('pointerup', onStickUp);
    touchStickEl?.removeEventListener('pointercancel', onStickUp);
    unbindQol();
    releaseGameOrientation();
    gamepad.setMinigameHandler(null);
  };
}
