// Velvet & Spotlight — ⚔️🏰 VELVET WORLD OF WARCRAFT 3D: 5-PLAYER CROSS-FACTION DUNGEONS!
// True hardware-accelerated WebGL 3D 5-Player Co-Op Dungeon Crawler featuring:
//   • 5 Distinct 3D Dungeons (Molten Core, Stratholme, Scarlet Monastery, Icecrown Citadel, Blackwing Lair),
//     each with unique 3D lighting, stone/lava/ice architecture, trash packs, Mini-Boss, multi-phase 3D Final Boss,
//     3D red AoE floor telegraphs to dodge, Epic Loot Chests & its OWN independent Mythic+ MMR!
//   • 10 Iconic Playable Classes (Tank / Healer / DPS Holy Trinity) with 4 class abilities [1-4] + [Space/A] Dodge Roll!
//   • Cross-Faction Horde ⚔️ Alliance Co-Op: Horde & Alliance races group freely together in the same 5-player party!
//   • Featured Guild <Ascension> Roster: Alter/Altera (Druid), Ciara/Ciaran (Undead Rogue) & Chris/Chrissy (Paladin)
//     with 1-Click "Summon Guild <Ascension> Party!" (Male / Female / Mixed)!
//   • Native 2-Player Xbox Splitscreen (Dual 3D WebGL Cameras — Left P1 Pad 0, Right P2 Pad 1 + 3 Smart AI Teammates)!

import { CHARACTERS } from '../data/characters.js';
import { WOW_ASCENSION_CHARACTERS } from '../data/wowAscensionCast.js';
import { filterCharactersBySpokenLanguages } from '../engine/languagePreferences.js';
import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { bindMgQolToolbar, renderMgQolToolbarHtml, safeFrameDt } from '../engine/minigameAssists.js';
import {
  clearActiveMatchMmrBanner,
  getUniversalMmrDifficulty,
  recordMatchStreakOutcome,
  rollDynamicOpponentMmr,
  setActiveMatchMmrBanner
} from '../engine/teamArenaMmr.js';
import { getTaskMmrEntry } from '../engine/difficulty.js';
import { createAllyHypeSession, renderAiFlirtBannerCardHtml } from '../engine/allyHypeAnnouncer.js';
import { getActiveAiCompanion, getActivePartyContext, isRandomAiAllyMode, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import { VelvetWebGL3D, drawRealisticHumanoid3D, hexToRgb } from '../engine/velvetWebGl3d.js';
import {
  applyWebGlSplitViewport,
  drawSplitscreenDividerOverlay,
  isXboxSplitscreenActive,
  readXboxSplitPad,
  resetWebGlFullViewport
} from '../engine/xboxSplitscreen.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// =========================================================================
// 1. CROSS-FACTION RACES (HORDE ⚔️ ALLIANCE UNITED!) & 10 WOW CLASSES
// =========================================================================
export const WOW_RACES = [
  // Horde
  { id: 'undead',    name: 'Undead (Forsaken)', faction: 'horde',    icon: '💀', skin: [0.64, 0.70, 0.68, 1], hair: [0.22, 0.14, 0.34, 1], perk: '+10% Crit & Shadow Resist' },
  { id: 'orc',       name: 'Orc',               faction: 'horde',    icon: '🪓', skin: [0.32, 0.56, 0.28, 1], hair: [0.10, 0.08, 0.07, 1], perk: '+12% Blood Fury Dmg' },
  { id: 'tauren',    name: 'Tauren',            faction: 'horde',    icon: '🐂', skin: [0.46, 0.31, 0.21, 1], hair: [0.20, 0.13, 0.08, 1], perk: '+15% Max Health' },
  { id: 'troll',     name: 'Troll',             faction: 'horde',    icon: '🌀', skin: [0.28, 0.56, 0.68, 1], hair: [0.85, 0.18, 0.22, 1], perk: '+12% Berserking Haste' },
  { id: 'bloodelf',  name: 'Blood Elf',         faction: 'horde',    icon: '🔥', skin: [0.92, 0.78, 0.68, 1], hair: [0.95, 0.82, 0.36, 1], perk: '+15% Mana Regen' },
  // Alliance
  { id: 'human',     name: 'Human',             faction: 'alliance', icon: '🦁', skin: [0.86, 0.69, 0.56, 1], hair: [0.28, 0.18, 0.10, 1], perk: '+8% All Stats' },
  { id: 'nightelf',  name: 'Night Elf',         faction: 'alliance', icon: '🌙', skin: [0.62, 0.54, 0.78, 1], hair: [0.14, 0.62, 0.56, 1], perk: '+12% Dodge & Move Speed' },
  { id: 'dwarf',     name: 'Dwarf',             faction: 'alliance', icon: '⚒️', skin: [0.84, 0.66, 0.54, 1], hair: [0.72, 0.28, 0.12, 1], perk: '+15% Stoneform Armor' },
  { id: 'gnome',     name: 'Gnome',             faction: 'alliance', icon: '⚙️', skin: [0.90, 0.74, 0.62, 1], hair: [0.95, 0.42, 0.76, 1], perk: '+12% Spell Crit' },
  { id: 'draenei',   name: 'Draenei',           faction: 'alliance', icon: '💎', skin: [0.46, 0.64, 0.88, 1], hair: [0.18, 0.20, 0.32, 1], perk: '+12% Gift of the Naaru Heal' }
];

export const WOW_CLASSES = [
  {
    id: 'druid',
    name: 'Druid',
    spec: 'Restoration / Balance',
    role: 'HEALER',
    icon: '🌿',
    color: '#ff7c0a',
    armorHex: '#15803d',
    trimHex: '#fbbf24',
    weaponKind: 'staff',
    range: 15,
    hp: 940,
    speed: 9.8,
    skills: [
      { id: 'moonfire', name: 'Moonfire',     key: '1', cd: 0.9,  kind: 'ranged', dmg: 76,  color: '#7dd3fc', range: 17 },
      { id: 'rejuv',    name: 'Rejuvenation', key: '2', cd: 2.2,  kind: 'heal_single', heal: 220, color: '#4ade80', range: 22 },
      { id: 'wildg',    name: 'Wild Growth',  key: '3', cd: 6.5,  kind: 'heal_party',  heal: 185, color: '#22c55e', range: 26 },
      { id: 'starfall', name: 'Starfall Nova',key: '4', cd: 10.5, kind: 'aoe_dmg',     dmg: 185, radius: 9.5, color: '#38bdf8' }
    ]
  },
  {
    id: 'rogue',
    name: 'Undead Rogue',
    spec: 'Subtlety / Assassination',
    role: 'DPS',
    icon: '🗡️',
    color: '#fff468',
    armorHex: '#3b0764',
    trimHex: '#c084fc',
    weaponKind: 'daggers',
    range: 4.5,
    hp: 860,
    speed: 11.4,
    skills: [
      { id: 'sinister', name: 'Sinister Strike', key: '1', cd: 0.65, kind: 'melee',  dmg: 92,  color: '#fde047', range: 4.8 },
      { id: 'backstab', name: 'Backstab Crit',   key: '2', cd: 2.4,  kind: 'melee',  dmg: 195, color: '#c084fc', range: 5.2, critBonus: true },
      { id: 'sstep',    name: 'Shadowstep',      key: '3', cd: 5.0,  kind: 'blink_strike', dmg: 165, color: '#a855f7', range: 18 },
      { id: 'flurry',   name: 'Blade Flurry',    key: '4', cd: 9.0,  kind: 'aoe_dmg', dmg: 220, radius: 7.0, color: '#facc15' }
    ]
  },
  {
    id: 'paladin',
    name: 'Paladin',
    spec: 'Protection / Raid Lead',
    role: 'TANK',
    icon: '🛡️',
    color: '#f48cba',
    armorHex: '#b45309',
    trimHex: '#fef08a',
    weaponKind: 'sword_shield',
    range: 4.8,
    hp: 1580,
    speed: 9.4,
    skills: [
      { id: 'crusader', name: 'Crusader Strike', key: '1', cd: 0.85, kind: 'melee', dmg: 88, threat: 2.8, color: '#fde047', range: 5.0 },
      { id: 'taunt',    name: 'Reckoning Taunt', key: '2', cd: 3.5,  kind: 'taunt', dmg: 70, threat: 6.5, color: '#fbbf24', range: 16 },
      { id: 'consecr',  name: 'Consecration',    key: '3', cd: 6.0,  kind: 'aoe_dmg', dmg: 155, threat: 3.5, radius: 8.5, color: '#facc15' },
      { id: 'divine',   name: 'Divine Shield',   key: '4', cd: 12.0, kind: 'party_shield', shield: 260, heal: 120, color: '#fef9c3' }
    ]
  },
  {
    id: 'warrior',
    name: 'Warrior',
    spec: 'Protection Vanguard',
    role: 'TANK',
    icon: '⚔️',
    color: '#c69b6d',
    armorHex: '#7f1d1d',
    trimHex: '#d4af37',
    weaponKind: 'sword_shield',
    range: 4.8,
    hp: 1680,
    speed: 9.6,
    skills: [
      { id: 'slam',     name: 'Shield Slam',   key: '1', cd: 0.8,  kind: 'melee', dmg: 96,  threat: 3.0, color: '#fb923c', range: 5.0 },
      { id: 'wtaunt',   name: 'Taunt Roar',    key: '2', cd: 3.2,  kind: 'taunt', dmg: 55,  threat: 7.0, color: '#ef4444', range: 16 },
      { id: 'wwind',    name: 'Whirlwind',     key: '3', cd: 5.2,  kind: 'aoe_dmg', dmg: 175, threat: 3.0, radius: 7.2, color: '#f97316' },
      { id: 'swall',    name: 'Shield Wall',   key: '4', cd: 12.0, kind: 'party_shield', shield: 320, heal: 90, color: '#fca5a5' }
    ]
  },
  {
    id: 'mage',
    name: 'Mage',
    spec: 'Frost / Arcane',
    role: 'DPS',
    icon: '❄️',
    color: '#3fc7eb',
    armorHex: '#1d4ed8',
    trimHex: '#7dd3fc',
    weaponKind: 'staff',
    range: 17,
    hp: 810,
    speed: 9.8,
    skills: [
      { id: 'frostb',   name: 'Frostbolt',       key: '1', cd: 0.75, kind: 'ranged',  dmg: 108, color: '#38bdf8', range: 19 },
      { id: 'amissile', name: 'Arcane Missiles', key: '2', cd: 2.6,  kind: 'ranged',  dmg: 190, color: '#c084fc', range: 19 },
      { id: 'blizz',    name: 'Blizzard Storm',  key: '3', cd: 6.5,  kind: 'aoe_dmg', dmg: 215, radius: 9.0, color: '#7dd3fc' },
      { id: 'pyro',     name: 'Arcane Surge',    key: '4', cd: 10.0, kind: 'ranged',  dmg: 310, color: '#e879f9', range: 21 }
    ]
  },
  {
    id: 'priest',
    name: 'Holy Priest',
    spec: 'Holy Sanctuary',
    role: 'HEALER',
    icon: '✨',
    color: '#ffffff',
    armorHex: '#e2e8f0',
    trimHex: '#fbbf24',
    weaponKind: 'staff',
    range: 16,
    hp: 880,
    speed: 9.6,
    skills: [
      { id: 'smite',    name: 'Holy Smite',      key: '1', cd: 0.85, kind: 'ranged',      dmg: 82,  color: '#fef08a', range: 18 },
      { id: 'fheal',    name: 'Flash Heal',      key: '2', cd: 2.0,  kind: 'heal_single', heal: 265, color: '#fef9c3', range: 24 },
      { id: 'coh',      name: 'Circle of Heal',  key: '3', cd: 5.8,  kind: 'heal_party',  heal: 215, color: '#fde047', range: 26 },
      { id: 'barrier',  name: 'PW: Barrier',     key: '4', cd: 11.5, kind: 'party_shield', shield: 290, heal: 130, color: '#ffffff' }
    ]
  },
  {
    id: 'hunter',
    name: 'Hunter',
    spec: 'Beast Mastery',
    role: 'DPS',
    icon: '🏹',
    color: '#aad372',
    armorHex: '#166534',
    trimHex: '#bef264',
    weaponKind: 'bow',
    range: 18,
    hp: 910,
    speed: 10.6,
    skills: [
      { id: 'ashot',    name: 'Arcane Shot',     key: '1', cd: 0.70, kind: 'ranged',  dmg: 102, color: '#a3e635', range: 20 },
      { id: 'kcmd',     name: 'Kill Command',    key: '2', cd: 2.6,  kind: 'ranged',  dmg: 195, color: '#f97316', range: 18 },
      { id: 'mshot',    name: 'Multi-Shot',      key: '3', cd: 5.5,  kind: 'aoe_dmg', dmg: 185, radius: 8.5, color: '#bef264' },
      { id: 'wild',     name: 'Aspect Volley',   key: '4', cd: 9.5,  kind: 'ranged',  dmg: 295, color: '#4ade80', range: 21 }
    ]
  },
  {
    id: 'warlock',
    name: 'Warlock',
    spec: 'Destruction',
    role: 'DPS',
    icon: '🔥',
    color: '#8788ee',
    armorHex: '#4c1d95',
    trimHex: '#22c55e',
    weaponKind: 'staff',
    range: 17,
    hp: 920,
    speed: 9.5,
    skills: [
      { id: 'sbolt',    name: 'Shadow Bolt',     key: '1', cd: 0.80, kind: 'ranged',  dmg: 110, color: '#a855f7', range: 19 },
      { id: 'cbolt',    name: 'Chaos Bolt',      key: '2', cd: 3.0,  kind: 'ranged',  dmg: 245, color: '#22c55e', range: 19 },
      { id: 'rof',      name: 'Rain of Fire',    key: '3', cd: 6.5,  kind: 'aoe_dmg', dmg: 225, radius: 9.5, color: '#f97316' },
      { id: 'drain',    name: 'Soul Harvest',    key: '4', cd: 10.0, kind: 'heal_party', heal: 145, dmg: 150, color: '#c084fc', range: 20 }
    ]
  },
  {
    id: 'shaman',
    name: 'Shaman',
    spec: 'Elemental / Storm',
    role: 'HEALER',
    icon: '⚡',
    color: '#0070dd',
    armorHex: '#1e3a8a',
    trimHex: '#38bdf8',
    weaponKind: 'staff',
    range: 16,
    hp: 960,
    speed: 9.9,
    skills: [
      { id: 'lbolt',    name: 'Lightning Bolt',  key: '1', cd: 0.80, kind: 'ranged',     dmg: 96,  color: '#38bdf8', range: 18 },
      { id: 'clight',   name: 'Chain Lightning', key: '2', cd: 3.0,  kind: 'aoe_dmg',    dmg: 170, radius: 8.5, color: '#60a5fa' },
      { id: 'hrain',    name: 'Healing Rain',    key: '3', cd: 6.0,  kind: 'heal_party', heal: 195, color: '#34d399', range: 24 },
      { id: 'blust',    name: 'Bloodlust!',      key: '4', cd: 12.0, kind: 'party_haste', dur: 7.5, color: '#fb7185' }
    ]
  },
  {
    id: 'deathknight',
    name: 'Death Knight',
    spec: 'Blood / Frost',
    role: 'TANK',
    icon: '💀',
    color: '#c41e3a',
    armorHex: '#1e293b',
    trimHex: '#38bdf8',
    weaponKind: 'sword_shield',
    range: 5.0,
    hp: 1620,
    speed: 9.5,
    skills: [
      { id: 'fstrike',  name: 'Frost Strike',    key: '1', cd: 0.80, kind: 'melee',  dmg: 96, threat: 2.9, color: '#38bdf8', range: 5.2 },
      { id: 'dgrip',    name: 'Death Grip',      key: '2', cd: 3.4,  kind: 'taunt',  dmg: 85, threat: 6.8, color: '#f43f5e', range: 18 },
      { id: 'dnd',      name: 'Death & Decay',   key: '3', cd: 6.2,  kind: 'aoe_dmg', dmg: 185, threat: 3.6, radius: 8.5, color: '#e11d48' },
      { id: 'ams',      name: 'Anti-Magic Shell',key: '4', cd: 11.5, kind: 'party_shield', shield: 280, heal: 110, color: '#38bdf8' }
    ]
  }
];

// =========================================================================
// 2. FIVE DISTINCT 3D WORLD OF WARCRAFT DUNGEONS (EACH WITH OWN MMR!)
// =========================================================================
export const WOW_DUNGEONS = [
  {
    id: 'arcade_wow_dungeon_01',
    num: 1,
    name: 'Molten Core Sanctum',
    icon: '🔥',
    zone: 'Blackrock Depths · Volcanic Citadel',
    accent: '#f97316',
    floorBase: '#271512',
    floorLine: '#ea580c',
    pillarRgb: [0.24, 0.14, 0.12, 1],
    brazierRgb: [1.0, 0.42, 0.08, 1],
    env: {
      sunDir: [0.35, 0.85, 0.25],
      sunColor: [1.18, 0.68, 0.42],
      skyColor: [0.36, 0.10, 0.06],
      groundColor: [0.24, 0.08, 0.04],
      fogColor: [0.16, 0.05, 0.03],
      fogStart: 38,
      fogEnd: 115
    },
    encounters: [
      {
        title: 'Wave 1 · Core Hound & Molten Giants',
        enemies: [
          { name: 'Molten Destroyer', hp: 980, dmg: 52, speed: 5.6, scale: 1.45, body: '#b91c1c', trim: '#fb923c', aoe: null },
          { name: 'Flamewaker Priest', hp: 640, dmg: 42, speed: 6.2, scale: 1.1, body: '#ea580c', trim: '#fde047', aoe: 'Lava Burst' },
          { name: 'Core Hound', hp: 720, dmg: 46, speed: 7.4, scale: 1.18, body: '#9a3412', trim: '#facc15', aoe: null }
        ]
      },
      {
        title: 'Mini-Boss · Baron Geddon',
        enemies: [
          { name: 'Baron Geddon', isBoss: true, hp: 2150, dmg: 74, speed: 6.0, scale: 1.95, body: '#f97316', trim: '#fef08a', aoe: 'Living Bomb Inferno', aoeRadius: 7.5 },
          { name: 'Flame Imp', hp: 520, dmg: 34, speed: 7.2, scale: 0.9, body: '#dc2626', trim: '#fde047', aoe: null }
        ]
      },
      {
        title: 'FINAL BOSS · Ragnaros the Firelord',
        enemies: [
          { name: 'Ragnaros the Firelord', isBoss: true, isFinal: true, hp: 3650, dmg: 94, speed: 5.4, scale: 2.55, body: '#dc2626', trim: '#facc15', aoe: 'Sulfuras Magma Smash', aoeRadius: 9.2 },
          { name: 'Son of Flame', hp: 680, dmg: 44, speed: 6.8, scale: 1.05, body: '#f97316', trim: '#fef08a', aoe: null }
        ]
      }
    ],
    epicLoot: ['Sulfuras, Hand of Ragnaros', 'Crown of Destruction', 'Band of Accuria', 'Mantle of Prophecy']
  },
  {
    id: 'arcade_wow_dungeon_02',
    num: 2,
    name: 'Stratholme Undead Citadel',
    icon: '💀',
    zone: 'Eastern Plaguelands · Scourge Bastion',
    accent: '#a855f7',
    floorBase: '#161b22',
    floorLine: '#22c55e',
    pillarRgb: [0.16, 0.20, 0.22, 1],
    brazierRgb: [0.24, 0.96, 0.44, 1],
    env: {
      sunDir: [-0.3, 0.85, 0.3],
      sunColor: [0.68, 0.95, 0.78],
      skyColor: [0.10, 0.20, 0.18],
      groundColor: [0.08, 0.14, 0.12],
      fogColor: [0.06, 0.12, 0.11],
      fogStart: 36,
      fogEnd: 108
    },
    encounters: [
      {
        title: 'Wave 1 · Scourge Necropolis Guard',
        enemies: [
          { name: 'Bile Spewer Abomination', hp: 1080, dmg: 54, speed: 5.2, scale: 1.55, body: '#15803d', trim: '#a3e635', aoe: 'Plague Cloud' },
          { name: 'Thuzadin Necromancer', hp: 660, dmg: 48, speed: 6.2, scale: 1.08, body: '#581c87', trim: '#c084fc', aoe: null },
          { name: 'Risen Ghoul', hp: 620, dmg: 42, speed: 7.8, scale: 1.0, body: '#374151', trim: '#4ade80', aoe: null }
        ]
      },
      {
        title: 'Mini-Boss · Ramstein the Gorger',
        enemies: [
          { name: 'Ramstein the Gorger', isBoss: true, hp: 2300, dmg: 80, speed: 5.8, scale: 2.05, body: '#166534', trim: '#bef264', aoe: 'Trample Slam', aoeRadius: 7.8 },
          { name: 'Mindless Undead', hp: 580, dmg: 38, speed: 7.2, scale: 0.95, body: '#4b5563', trim: '#86efac', aoe: null }
        ]
      },
      {
        title: 'FINAL BOSS · Baron Rivendare',
        enemies: [
          { name: 'Baron Rivendare', isBoss: true, isFinal: true, hp: 3800, dmg: 96, speed: 6.6, scale: 2.35, body: '#3b0764', trim: '#38bdf8', aoe: 'Unholy Death & Decay', aoeRadius: 9.0 },
          { name: 'Skeletal Guard', hp: 740, dmg: 46, speed: 7.0, scale: 1.05, body: '#1f2937', trim: '#c084fc', aoe: null }
        ]
      }
    ],
    epicLoot: ['Deathcharger\'s Reins (Mount!)', 'Runeblade of Baron Rivendare', 'Shadowcraft Cowl', 'Cenarion Spaulders']
  },
  {
    id: 'arcade_wow_dungeon_03',
    num: 3,
    name: 'Scarlet Monastery Cathedral',
    icon: '🏰',
    zone: 'Tirisfal Glades · Crimson Sanctum',
    accent: '#ef4444',
    floorBase: '#2a1c1e',
    floorLine: '#dc2626',
    pillarRgb: [0.68, 0.56, 0.48, 1],
    brazierRgb: [1.0, 0.78, 0.25, 1],
    env: {
      sunDir: [0.55, 0.88, 0.35],
      sunColor: [1.18, 0.96, 0.78],
      skyColor: [0.46, 0.22, 0.22],
      groundColor: [0.22, 0.14, 0.14],
      fogColor: [0.20, 0.10, 0.12],
      fogStart: 42,
      fogEnd: 120
    },
    encounters: [
      {
        title: 'Wave 1 · Scarlet Crusade Templars',
        enemies: [
          { name: 'Scarlet Myrmidon', hp: 960, dmg: 52, speed: 6.4, scale: 1.28, body: '#dc2626', trim: '#f8fafc', aoe: null },
          { name: 'Scarlet Chaplain', hp: 700, dmg: 44, speed: 6.0, scale: 1.12, body: '#f8fafc', trim: '#dc2626', aoe: 'Holy Nova' },
          { name: 'Scarlet Centurion', hp: 820, dmg: 48, speed: 6.6, scale: 1.22, body: '#991b1b', trim: '#facc15', aoe: null }
        ]
      },
      {
        title: 'Mini-Boss · Herod, The Scarlet Champion',
        enemies: [
          { name: 'Herod (Blades of Light!)', isBoss: true, hp: 2350, dmg: 84, speed: 6.8, scale: 1.92, body: '#b91c1c', trim: '#facc15', aoe: 'Crimson Whirlwind', aoeRadius: 8.2 },
          { name: 'Scarlet Trainee', hp: 560, dmg: 38, speed: 7.4, scale: 0.96, body: '#ef4444', trim: '#ffffff', aoe: null }
        ]
      },
      {
        title: 'FINAL BOSS · High Inquisitor Whitemane',
        enemies: [
          { name: 'High Inquisitor Whitemane', isBoss: true, isFinal: true, hp: 3750, dmg: 92, speed: 6.4, scale: 2.25, body: '#dc2626', trim: '#fef08a', aoe: 'Scarlet Judgment Smite', aoeRadius: 9.0 },
          { name: 'Scarlet Commander Mograine', hp: 1450, dmg: 68, speed: 6.2, scale: 1.65, body: '#991b1b', trim: '#f8fafc', aoe: 'Crusader Slam', aoeRadius: 6.0 }
        ]
      }
    ],
    epicLoot: ['Ravager (Spinning Axe!)', 'Whitemane\'s Chapeau', 'Herod\'s Shoulder', 'Hand of Righteousness']
  },
  {
    id: 'arcade_wow_dungeon_04',
    num: 4,
    name: 'Icecrown Citadel Spire',
    icon: '❄️',
    zone: 'Northrend · The Frozen Throne',
    accent: '#38bdf8',
    floorBase: '#0f1c2e',
    floorLine: '#38bdf8',
    pillarRgb: [0.22, 0.36, 0.52, 1],
    brazierRgb: [0.28, 0.82, 1.0, 1],
    env: {
      sunDir: [0.25, 0.90, -0.35],
      sunColor: [0.80, 0.96, 1.18],
      skyColor: [0.12, 0.24, 0.42],
      groundColor: [0.10, 0.18, 0.28],
      fogColor: [0.06, 0.13, 0.24],
      fogStart: 38,
      fogEnd: 112
    },
    encounters: [
      {
        title: 'Wave 1 · Frozen Spire Vanguard',
        enemies: [
          { name: 'Lord Marrowgar Guard', hp: 1120, dmg: 58, speed: 6.0, scale: 1.52, body: '#1e3a8a', trim: '#7dd3fc', aoe: 'Bone Storm' },
          { name: 'Frostbound Cultist', hp: 720, dmg: 50, speed: 6.2, scale: 1.10, body: '#0c4a6e', trim: '#38bdf8', aoe: null },
          { name: 'Val\'kyr Shadowguard', hp: 860, dmg: 52, speed: 7.4, scale: 1.25, body: '#312e81', trim: '#c4b5fd', aoe: null }
        ]
      },
      {
        title: 'Mini-Boss · Sindragosa, Frost Queen',
        enemies: [
          { name: 'Sindragosa', isBoss: true, hp: 2600, dmg: 88, speed: 6.4, scale: 2.25, body: '#0284c7', trim: '#e0f2fe', aoe: 'Blistering Cold', aoeRadius: 9.0 },
          { name: 'Icebound Whelp', hp: 620, dmg: 44, speed: 7.6, scale: 1.0, body: '#38bdf8', trim: '#ffffff', aoe: null }
        ]
      },
      {
        title: 'FINAL BOSS · The Lich King',
        enemies: [
          { name: 'The Lich King', isBoss: true, isFinal: true, hp: 4350, dmg: 108, speed: 6.5, scale: 2.55, body: '#0f172a', trim: '#38bdf8', aoe: 'Defile & Remorseless Winter', aoeRadius: 9.8 },
          { name: 'Raging Spirit', hp: 920, dmg: 54, speed: 7.0, scale: 1.25, body: '#1e40af', trim: '#93c5fd', aoe: null }
        ]
      }
    ],
    epicLoot: ['Shadowmourne', 'Invincible\'s Reins (Mount!)', 'Frostmourne Shard', 'Sanctified Lasherweave Helm']
  },
  {
    id: 'arcade_wow_dungeon_05',
    num: 5,
    name: 'Blackwing Lair Dragonspire',
    icon: '🐉',
    zone: 'Blackrock Mountain · Obsidian Spire',
    accent: '#eab308',
    floorBase: '#1b1620',
    floorLine: '#eab308',
    pillarRgb: [0.20, 0.16, 0.24, 1],
    brazierRgb: [0.95, 0.52, 0.16, 1],
    env: {
      sunDir: [0.45, 0.82, 0.30],
      sunColor: [1.14, 0.86, 0.56],
      skyColor: [0.28, 0.14, 0.26],
      groundColor: [0.14, 0.10, 0.16],
      fogColor: [0.12, 0.08, 0.14],
      fogStart: 38,
      fogEnd: 115
    },
    encounters: [
      {
        title: 'Wave 1 · Blackwing Dragonkin',
        enemies: [
          { name: 'Death Talon Wyrmguard', hp: 1150, dmg: 60, speed: 6.2, scale: 1.5, body: '#7c2d12', trim: '#facc15', aoe: 'Cleave Breath' },
          { name: 'Blackwing Warlock', hp: 740, dmg: 54, speed: 6.4, scale: 1.12, body: '#581c87', trim: '#f97316', aoe: null },
          { name: 'Corrupted Drakonid', hp: 900, dmg: 52, speed: 7.0, scale: 1.32, body: '#991b1b', trim: '#fbbf24', aoe: null }
        ]
      },
      {
        title: 'Mini-Boss · Chromaggus',
        enemies: [
          { name: 'Chromaggus', isBoss: true, hp: 2700, dmg: 92, speed: 6.2, scale: 2.3, body: '#7e22ce', trim: '#facc15', aoe: 'Prismatic Time Lapse', aoeRadius: 8.8 },
          { name: 'Chromatic Whelp', hp: 660, dmg: 46, speed: 7.5, scale: 1.0, body: '#be185d', trim: '#fde047', aoe: null }
        ]
      },
      {
        title: 'FINAL BOSS · Lord Victor Nefarian',
        enemies: [
          { name: 'Nefarian, Lord of Blackrock', isBoss: true, isFinal: true, hp: 4600, dmg: 112, speed: 6.6, scale: 2.65, body: '#18181b', trim: '#ef4444', aoe: 'Shadow Flame Breath', aoeRadius: 10.2 },
          { name: 'Bone Construct', hp: 880, dmg: 52, speed: 7.2, scale: 1.2, body: '#451a03', trim: '#f59e0b', aoe: null }
        ]
      }
    ],
    epicLoot: ['Ashkandi, Greatsword of the Brotherhood', 'Bloodfang Hood (Tier 2!)', 'Judgment Crown (Tier 2!)', 'Stormrage Cover (Tier 2!)']
  }
];

const ARENA_HALF_X = 28;
const ARENA_HALF_Z = 24;

// =========================================================================
// 3. PROCEDURAL 3D DUNGEON STONE FLOOR TEXTURE
// =========================================================================
function createDungeonFloorTexture(baseHex, lineHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex || '#1e1b24';
  ctx.fillRect(0, 0, 512, 512);

  // Carved stone slabs + glowing runic seams
  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const shade = ((x * 7 + y * 13) % 19) - 9;
      ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade * 0.006})` : `rgba(0,0,0,${-shade * 0.012})`;
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.48)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  // Ornate central boss rune circle
  ctx.strokeStyle = lineHex || '#f59e0b';
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 256, 170, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 256, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  return c;
}

// Synthesized crisp fantasy combat SFX
function playWowSfx(kind = 'hit') {
  try {
    const ctx = audio?.ctx || (window.AudioContext ? new window.AudioContext() : null);
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    if (kind === 'heal') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.22);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    } else if (kind === 'taunt' || kind === 'boss') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.28);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    } else if (kind === 'aoe') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.32);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    } else if (kind === 'loot') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      osc.frequency.setValueAtTime(1320, now + 0.16);
      gain.gain.setValueAtTime(0.10, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340 + Math.random() * 140, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    }
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  } catch {}
}

let activeCleanup = null;
export function cleanupWowDungeons3d() {
  if (typeof activeCleanup === 'function') {
    const fn = activeCleanup;
    activeCleanup = null;
    try { fn(); } catch {}
  }
}

const WOW_PREF_KEY = 'velvet_wow3d_prefs_v1';

export function mountWowDungeons3d(container, opts = {}) {
  cleanupWowDungeons3d();
  const {
    onComplete = null,
    onFinish = () => {},
    difficulty = 2,
    p1Name = 'Freder',
    p2Name = 'GraxDRE',
    coop = false,
    getTaskMmr = null,
    state: appState = null
  } = opts;
  const finishCb = typeof onComplete === 'function' ? onComplete : onFinish;
  const readDungeonMmr = (dungeonId) => {
    const e = typeof getTaskMmr === 'function' ? getTaskMmr(dungeonId) : getTaskMmrEntry(appState, dungeonId);
    const losses = Math.max(0, (e?.matches || 0) - (e?.wins || 0));
    return { mmr: 1000, wins: 0, matches: 0, ...(e || {}), losses };
  };

  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(WOW_PREF_KEY) || '{}') || {}; } catch {}

  let dungeonPref = prefs.dungeonPref || 'arcade_wow_dungeon_01'; // or 'random'
  let p1ClassPref = prefs.p1ClassPref || 'paladin';
  let p1RacePref = prefs.p1RacePref || 'human';
  let p2ClassPref = prefs.p2ClassPref || 'druid';
  let p2RacePref = prefs.p2RacePref || 'nightelf';
  let guildPreset = prefs.guildPreset || 'ascension_mixed'; // 'ascension_mixed' | 'ascension_f' | 'ascension_m' | 'custom'
  let allowCrossFaction = true;

  function savePrefs() {
    try {
      localStorage.setItem(WOW_PREF_KEY, JSON.stringify({
        dungeonPref, p1ClassPref, p1RacePref, p2ClassPref, p2RacePref, guildPreset
      }));
    } catch {}
  }

  let glEngine = null;
  let rafId = 0;
  let qolCleanup = null;
  let keyCleanup = null;
  let hype = null;
  let paused = false;
  let sim = null;

  const stopAll = () => {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (typeof keyCleanup === 'function') { try { keyCleanup(); } catch {} keyCleanup = null; }
    if (typeof qolCleanup === 'function') { try { qolCleanup(); } catch {} qolCleanup = null; }
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
    clearActiveMatchMmrBanner();
    releaseGameOrientation();
  };
  activeCleanup = stopAll;

  function resolveDungeon() {
    if (dungeonPref === 'random') {
      return WOW_DUNGEONS[Math.floor(Math.random() * WOW_DUNGEONS.length)];
    }
    return WOW_DUNGEONS.find((d) => d.id === dungeonPref) || WOW_DUNGEONS[0];
  }

  function resolveClass(idPref) {
    if (idPref === 'random') return WOW_CLASSES[Math.floor(Math.random() * WOW_CLASSES.length)];
    return WOW_CLASSES.find((c) => c.id === idPref) || WOW_CLASSES[0];
  }

  function resolveRace(idPref) {
    if (idPref === 'random') return WOW_RACES[Math.floor(Math.random() * WOW_RACES.length)];
    return WOW_RACES.find((r) => r.id === idPref) || WOW_RACES[0];
  }

  function build5PlayerParty() {
    const p1Cls = resolveClass(p1ClassPref);
    const p1Race = resolveRace(p1RacePref);
    const p2Cls = resolveClass(p2ClassPref);
    const p2Race = resolveRace(p2RacePref);
    const activeAlly = isRandomAiAllyMode()
      ? (rollRandomAiAllyForGame('arcade_wow_3d') || getActiveAiCompanion())
      : getActiveAiCompanion();
    const ascById = (id) => WOW_ASCENSION_CHARACTERS.find((c) => c.id === id) || CHARACTERS.find((c) => c.id === id);

    // Pick Guild <Ascension> core trio according to gender toggle!
    const alterChar = guildPreset === 'ascension_f'
      ? ascById('wow_alter_f')
      : ascById('wow_alter_m');
    const ciaraChar = guildPreset === 'ascension_m'
      ? ascById('wow_ciara_m')
      : ascById('wow_ciara_f');
    const chrisChar = guildPreset === 'ascension_f'
      ? ascById('wow_chris_f')
      : ascById('wow_chris_m');

    const p2IsHumanSplit = isXboxSplitscreenActive({ coopHint: coop });
    const members = [
      {
        slot: 0,
        controller: 'p1',
        name: p1Name || 'Hero P1',
        charObj: CHARACTERS.find((c) => c.id === 'freder') || null,
        cls: p1Cls,
        race: p1Race,
        guildTag: '<Ascension>'
      }
    ];

    if (guildPreset.startsWith('ascension')) {
      // Slot 1 (P2 in Xbox Splitscreen OR Alter <Ascension> Druid!)
      members.push({
        slot: 1,
        controller: p2IsHumanSplit ? 'p2' : 'ai',
        name: p2IsHumanSplit ? `${p2Name || 'P2'} (${alterChar?.name?.split(' ')[0] || 'Alter'})` : (alterChar?.name || 'Alter <Ascension>'),
        charObj: alterChar,
        cls: p2IsHumanSplit ? p2Cls : WOW_CLASSES.find((c) => c.id === 'druid'),
        race: p2IsHumanSplit ? p2Race : WOW_RACES.find((r) => r.id === (alterChar?.gender === 'female' ? 'nightelf' : 'tauren')),
        guildTag: '<Ascension>'
      });
      // Slot 2: Ciara / Ciaran (Undead Rogue — Horde!)
      members.push({
        slot: 2,
        controller: 'ai',
        name: ciaraChar?.name || 'Ciara <Ascension>',
        charObj: ciaraChar,
        cls: WOW_CLASSES.find((c) => c.id === 'rogue'),
        race: WOW_RACES.find((r) => r.id === 'undead'),
        guildTag: '<Ascension>'
      });
      // Slot 3: Chris / Chrissy (Paladin — Alliance!)
      members.push({
        slot: 3,
        controller: 'ai',
        name: chrisChar?.name || 'Chris <Ascension>',
        charObj: chrisChar,
        cls: WOW_CLASSES.find((c) => c.id === 'paladin'),
        race: WOW_RACES.find((r) => r.id === 'human'),
        guildTag: '<Ascension>'
      });
      // Slot 4: Active AI Companion (fills missing role: Tank if none, Healer if none, else Frost Mage!)
      const hasTank = members.some((m) => m.cls.role === 'TANK');
      const hasHealer = members.some((m) => m.cls.role === 'HEALER');
      const slot4Cls = !hasTank
        ? WOW_CLASSES.find((c) => c.id === 'warrior')
        : !hasHealer
        ? WOW_CLASSES.find((c) => c.id === 'priest')
        : WOW_CLASSES.find((c) => c.id === 'mage');
      const slot4Race = WOW_RACES[Math.floor(Math.random() * WOW_RACES.length)];
      members.push({
        slot: 4,
        controller: 'ai',
        name: activeAlly?.name || 'Sylvanas Ally',
        charObj: activeAlly,
        cls: slot4Cls,
        race: slot4Race,
        guildTag: activeAlly?.wowGuild === 'ascension' ? '<Ascension>' : ''
      });
    } else {
      // Custom 5-Player Cross-Faction Party from Velvet Cast!
      const pool = filterCharactersBySpokenLanguages(CHARACTERS).filter((c) => c.id !== 'freder');
      const pickChar = (i) => pool[(i * 7 + Math.floor(Math.random() * 11)) % Math.max(1, pool.length)] || CHARACTERS[i % CHARACTERS.length];
      members.push({
        slot: 1,
        controller: p2IsHumanSplit ? 'p2' : 'ai',
        name: p2IsHumanSplit ? (p2Name || 'Player 2') : (activeAlly?.name || 'Partner'),
        charObj: activeAlly,
        cls: p2Cls,
        race: p2Race,
        guildTag: ''
      });
      const fillRoles = ['TANK', 'HEALER', 'DPS'];
      for (let i = 0; i < 3; i++) {
        const wantRole = fillRoles[i];
        const clsPool = WOW_CLASSES.filter((c) => c.role === wantRole);
        const cls = clsPool[Math.floor(Math.random() * clsPool.length)] || WOW_CLASSES[(i + 2) % WOW_CLASSES.length];
        const race = WOW_RACES[(i * 3 + Math.floor(Math.random() * 4)) % WOW_RACES.length];
        const ch = pickChar(i + 2);
        members.push({
          slot: i + 2,
          controller: 'ai',
          name: ch?.name || `Hero ${i + 3}`,
          charObj: ch,
          cls,
          race,
          guildTag: ch?.wowGuild === 'ascension' ? '<Ascension>' : ''
        });
      }
    }
    return members;
  }

  // =========================================================================
  // 4. LOBBY UI (5 DUNGEONS W/ OWN MMR, 10 CLASSES, HORDE×ALLIANCE, <ASCENSION>!)
  // =========================================================================
  function renderLobby() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    const selDungeon = dungeonPref === 'random' ? WOW_DUNGEONS[0] : (WOW_DUNGEONS.find((d) => d.id === dungeonPref) || WOW_DUNGEONS[0]);
    const dungMmr = readDungeonMmr(selDungeon.id);
    const diffSpec = getUniversalMmrDifficulty(dungMmr.mmr);
    const keystoneLvl = Math.max(2, Math.min(20, Math.round(2 + (dungMmr.mmr - 900) / 110)));
    const splitOn = isXboxSplitscreenActive({ coopHint: coop });

    const p1ClsObj = WOW_CLASSES.find((c) => c.id === p1ClassPref);
    const p1RaceObj = WOW_RACES.find((r) => r.id === p1RacePref);
    const p2ClsObj = WOW_CLASSES.find((c) => c.id === p2ClassPref);
    const p2RaceObj = WOW_RACES.find((r) => r.id === p2RacePref);

    container.innerHTML = `
      <div class="modal-card mg-cute-stage stack" style="max-width:1120px;gap:10px;padding:14px 16px;background:linear-gradient(155deg,rgba(18,12,32,0.98),rgba(8,10,20,0.99));border-color:rgba(245,158,11,0.55);">
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-gold">⚔️ 3D WEBGL WORLD OF WARCRAFT · 5-PLAYER DUNGEONS</span>
              <span class="tag tag-emerald">🔴 Horde ⚔️ 🔵 Alliance Cross-Faction ENABLED!</span>
              <span class="tag tag-violet">🗝️ Mythic +${keystoneLvl} · ${dungMmr.mmr} MMR (${diffSpec.tierLabel})</span>
            </div>
            <h2 style="margin:4px 0 2px;font-size:1.28rem;color:#fff7fb;">Velvet Azeroth 3D — 5-Player Cross-Faction Dungeon Raids</h2>
            <p class="muted" style="margin:0;font-size:0.76rem;">Tank, Heal &amp; DPS in 5 iconic 3D dungeons with Guild <strong>&lt;Ascension&gt;</strong> (Alter, Ciara &amp; Chris)! Dodge red 3D Boss AoE telegraphs, loot Epics &amp; play 2P Xbox Splitscreen!</p>
          </div>
          <div class="row" style="gap:6px;align-items:center;">
            ${renderAiCompanionInlinePillHtml({ compact: true, label: '5th Slot Ally' })}
            <button type="button" class="btn btn-ghost btn-xs" data-close-modal>✕ Exit</button>
          </div>
        </div>

        <!-- 1. Guild <Ascension> Instant 5-Player Party Banner -->
        <div class="mini-card stack" style="gap:8px;padding:10px 12px;border-color:rgba(250,204,21,0.55);background:linear-gradient(135deg,rgba(88,28,135,0.34),rgba(15,23,42,0.84));">
          <div class="between" style="gap:8px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:0.88rem;color:#fde047;">👑 Featured Guild &lt;Ascension&gt; — Cross-Faction 5-Player Dungeon Squad</strong>
              <div class="dim" style="font-size:0.71rem;">Horde &amp; Alliance unite! Summon <strong>Alter</strong> (🌿 Druid), <strong>Ciara</strong> (🗡️ Undead Rogue) &amp; <strong>Chris</strong> (🛡️ Paladin Raid Lead) — Male, Female or Mixed!</div>
            </div>
            <div class="row" style="gap:5px;flex-wrap:wrap;">
              <button type="button" class="btn ${guildPreset === 'ascension_mixed' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-wow-guild="ascension_mixed">⚔️ &lt;Ascension&gt; Original</button>
              <button type="button" class="btn ${guildPreset === 'ascension_f' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-wow-guild="ascension_f">♀ &lt;Ascension&gt; Queens</button>
              <button type="button" class="btn ${guildPreset === 'ascension_m' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-wow-guild="ascension_m">♂ &lt;Ascension&gt; Kings</button>
              <button type="button" class="btn ${guildPreset === 'custom' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-wow-guild="custom">🎲 Random Cast Party</button>
            </div>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap;">
            ${WOW_ASCENSION_CHARACTERS.map((ch) => `
              <div class="row" style="gap:6px;padding:4px 8px;border-radius:10px;background:rgba(15,10,28,0.72);border:1px solid ${ch.wowFaction === 'horde' ? 'rgba(239,68,68,0.45)' : 'rgba(59,130,246,0.45)'};align-items:center;">
                <img src="${esc(ch.portrait)}" alt="${esc(ch.name)}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;border:1.5px solid ${ch.accent};" onerror="this.style.display='none'" />
                <div style="line-height:1.15;">
                  <div style="font-size:0.72rem;font-weight:800;color:#fff7fb;">${esc(ch.name.replace(' <Ascension>', ''))} <span style="opacity:0.7;">${ch.gender === 'female' ? '♀' : '♂'}</span></div>
                  <div style="font-size:0.62rem;color:${ch.wowFaction === 'horde' ? '#fca5a5' : '#93c5fd'};">${ch.wowFaction === 'horde' ? '🔴 Horde' : '🔵 Alliance'} · ${esc(ch.wowClass)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 2. Choose 3D Dungeon (Each Has Its Own Independent MMR & Mythic+ Keystone Scaling!) -->
        <div class="stack" style="gap:6px;">
          <div class="between" style="flex-wrap:wrap;gap:6px;">
            <strong style="font-size:0.84rem;color:#fde68a;">🏰 Choose 3D Dungeon (Each Dungeon Tracks Its Own Independent MMR!)</strong>
            <button type="button" class="btn ${dungeonPref === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-wow-dung="random">🎲 Random Dungeon (New Every Requeue!)</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:7px;">
            ${WOW_DUNGEONS.map((d) => {
              const e = readDungeonMmr(d.id);
              const k = Math.max(2, Math.min(20, Math.round(2 + (e.mmr - 900) / 110)));
              const sel = dungeonPref === d.id;
              return `
                <button type="button" class="mini-card stack" data-wow-dung="${d.id}" style="text-align:left;gap:4px;padding:9px 10px;cursor:pointer;border-color:${sel ? d.accent : 'rgba(255,255,255,0.16)'};background:${sel ? 'rgba(245,158,11,0.18)' : 'rgba(15,18,32,0.78)'};">
                  <div class="between" style="gap:4px;">
                    <span style="font-weight:900;font-size:0.82rem;color:${sel ? '#fef08a' : '#f8fafc'};">${d.icon} ${esc(d.name)}</span>
                    <span class="tag tag-gold" style="font-size:0.6rem;padding:1px 5px;">M+${k}</span>
                  </div>
                  <div class="dim" style="font-size:0.65rem;">${esc(d.zone)}</div>
                  <div style="font-size:0.66rem;color:#86efac;font-weight:700;">🏅 ${e.mmr} MMR · ${e.wins}W–${e.losses}L</div>
                  <div style="font-size:0.63rem;color:#fda4af;">Boss: ${esc(d.encounters[2].enemies[0].name)}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 3. P1 & P2 Splitscreen Race (Horde/Alliance) + Class (10 WoW Classes!) -->
        <div class="grid-2" style="gap:10px;">
          <div class="mini-card stack" style="gap:7px;padding:10px 12px;">
            <strong style="font-size:0.82rem;color:#38bdf8;">🎮 Player 1 (${esc(p1Name)}) — ${p1RaceObj ? `${p1RaceObj.faction === 'horde' ? '🔴' : '🔵'} ${p1RaceObj.name}` : '🎲 Random'} · ${p1ClsObj ? `${p1ClsObj.icon} ${p1ClsObj.name} (${p1ClsObj.role})` : '🎲 Random'}</strong>
            <div class="row" style="gap:4px;flex-wrap:wrap;">
              <button type="button" class="btn ${p1ClassPref === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-p1-cls="random" style="padding:3px 7px;font-size:0.67rem;">🎲 Random</button>
              ${WOW_CLASSES.map((c) => `
                <button type="button" class="btn ${p1ClassPref === c.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-p1-cls="${c.id}" style="padding:3px 7px;font-size:0.67rem;border-color:${p1ClassPref === c.id ? c.color : 'rgba(255,255,255,0.16)'};">
                  ${c.icon} ${esc(c.name)} <span style="opacity:0.7;font-size:0.58rem;">${c.role[0]}</span>
                </button>
              `).join('')}
            </div>
            <div class="row" style="gap:4px;flex-wrap:wrap;">
              <span class="dim" style="font-size:0.66rem;width:100%;">Race (🔴 Horde &amp; 🔵 Alliance can group together!):</span>
              ${WOW_RACES.map((r) => `
                <button type="button" class="btn ${p1RacePref === r.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-p1-race="${r.id}" style="padding:2px 6px;font-size:0.64rem;border-color:${r.faction === 'horde' ? 'rgba(239,68,68,0.45)' : 'rgba(59,130,246,0.45)'};">
                  ${r.faction === 'horde' ? '🔴' : '🔵'} ${r.icon} ${esc(r.name.split(' ')[0])}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="mini-card stack" style="gap:7px;padding:10px 12px;">
            <div class="between" style="gap:6px;flex-wrap:wrap;">
              <strong style="font-size:0.82rem;color:#f472b6;">🎮🎮 Player 2 (Xbox Splitscreen Slot) — ${splitOn ? 'ACTIVE!' : 'AI Teammate'}</strong>
              <span class="tag ${splitOn ? 'tag-emerald' : 'tag-violet'}" style="font-size:0.62rem;">${splitOn ? '2P Splitscreen Ready' : 'Toggle Splitscreen In-Game Anytime!'}</span>
            </div>
            <div class="row" style="gap:4px;flex-wrap:wrap;">
              <button type="button" class="btn ${p2ClassPref === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-p2-cls="random" style="padding:3px 7px;font-size:0.67rem;">🎲 Random</button>
              ${WOW_CLASSES.map((c) => `
                <button type="button" class="btn ${p2ClassPref === c.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-p2-cls="${c.id}" style="padding:3px 7px;font-size:0.67rem;">
                  ${c.icon} ${esc(c.name)} <span style="opacity:0.7;font-size:0.58rem;">${c.role[0]}</span>
                </button>
              `).join('')}
            </div>
            <div class="row" style="gap:4px;flex-wrap:wrap;">
              ${WOW_RACES.map((r) => `
                <button type="button" class="btn ${p2RacePref === r.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-p2-race="${r.id}" style="padding:2px 6px;font-size:0.64rem;border-color:${r.faction === 'horde' ? 'rgba(239,68,68,0.45)' : 'rgba(59,130,246,0.45)'};">
                  ${r.faction === 'horde' ? '🔴' : '🔵'} ${r.icon} ${esc(r.name.split(' ')[0])}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        ${renderAiFlirtBannerCardHtml({ mode: 'select', compact: true })}

        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <span class="dim" style="font-size:0.71rem;">🎮 Controls: WASD / Left Stick Move · Q/E or Right Stick Rotate Cam · [1][2][3][4] or Xbox [X/Y/B/RB] Cast Spells · [Space / A] Dodge AoE! · Pad 2 / IJKL = P2 Splitscreen!</span>
          <button type="button" class="btn btn-gold" id="wow-enter-dungeon-btn" style="font-weight:900;padding:10px 26px;font-size:0.96rem;">⚔️ ENTER 3D DUNGEON (5-PLAYER PARTY) ⟶</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-wow-dung]').forEach((b) => b.addEventListener('click', () => {
      dungeonPref = b.getAttribute('data-wow-dung') || 'arcade_wow_dungeon_01';
      audio.playClick();
      savePrefs();
      renderLobby();
    }));
    container.querySelectorAll('[data-wow-guild]').forEach((b) => b.addEventListener('click', () => {
      guildPreset = b.getAttribute('data-wow-guild') || 'ascension_mixed';
      audio.playSpark();
      savePrefs();
      renderLobby();
    }));
    container.querySelectorAll('[data-p1-cls]').forEach((b) => b.addEventListener('click', () => {
      p1ClassPref = b.getAttribute('data-p1-cls') || 'paladin';
      audio.playClick();
      savePrefs();
      renderLobby();
    }));
    container.querySelectorAll('[data-p1-race]').forEach((b) => b.addEventListener('click', () => {
      p1RacePref = b.getAttribute('data-p1-race') || 'human';
      audio.playClick();
      savePrefs();
      renderLobby();
    }));
    container.querySelectorAll('[data-p2-cls]').forEach((b) => b.addEventListener('click', () => {
      p2ClassPref = b.getAttribute('data-p2-cls') || 'druid';
      audio.playClick();
      savePrefs();
      renderLobby();
    }));
    container.querySelectorAll('[data-p2-race]').forEach((b) => b.addEventListener('click', () => {
      p2RacePref = b.getAttribute('data-p2-race') || 'nightelf';
      audio.playClick();
      savePrefs();
      renderLobby();
    }));
    container.querySelector('#wow-enter-dungeon-btn')?.addEventListener('click', () => {
      audio.playSpark();
      savePrefs();
      startDungeonRun();
    });
  }

  // =========================================================================
  // 5. LIVE 3D WEBGL 5-PLAYER DUNGEON SIMULATION & DUAL-CAMERA SPLITSCREEN!
  // =========================================================================
  function startDungeonRun() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
    if (typeof keyCleanup === 'function') { try { keyCleanup(); } catch {} keyCleanup = null; }
    if (typeof qolCleanup === 'function') { try { qolCleanup(); } catch {} qolCleanup = null; }
    paused = false;

    const dungeon = resolveDungeon();
    const dungMmrEntry = readDungeonMmr(dungeon.id);
    const diffSpec = getUniversalMmrDifficulty(dungMmrEntry.mmr);
    const keystoneLvl = Math.max(2, Math.min(20, Math.round(2 + (dungMmrEntry.mmr - 900) / 110)));
    const hpScale = clamp(diffSpec.enemyHpMult * (1 + (keystoneLvl - 2) * 0.05), 0.78, 2.35);
    const dmgScale = clamp(diffSpec.enemyDmgMult * (1 + (keystoneLvl - 2) * 0.04), 0.72, 2.05);

    const partyDefs = build5PlayerParty();
    const hasHorde = partyDefs.some((m) => m.race.faction === 'horde');
    const hasAlliance = partyDefs.some((m) => m.race.faction === 'alliance');
    const isCrossFaction = hasHorde && hasAlliance;

    const matchBanner = rollDynamicOpponentMmr({
      teamMmr: dungMmrEntry.mmr,
      gameId: dungeon.id
    });
    setActiveMatchMmrBanner({
      ...matchBanner,
      label: `${dungeon.icon} ${dungeon.name} (M+${keystoneLvl})`
    });

    const leadAlly = partyDefs[1]?.charObj || partyDefs[2]?.charObj || getActiveAiCompanion();
    if (hype) hype.destroy();
    hype = createAllyHypeSession({
      allyName: leadAlly?.name || 'Alter <Ascension>',
      allyIcon: leadAlly?.flag || '⚔️',
      allyCharId: leadAlly?.id || null,
      enemyName: dungeon.encounters[2].enemies[0].name,
      enemyIcon: dungeon.icon,
      isAiAlly: true,
      gameId: 'arcade_wow_3d',
      announceStart: true
    });

    // Spawn 5 party heroes at the entrance of the 3D dungeon hall
    const heroes = partyDefs.map((m, idx) => {
      const startX = (idx - 2) * 3.1;
      const startZ = 15.5 + (idx % 2) * 1.6;
      const raceHpMult = m.race.id === 'tauren' ? 1.15 : m.race.id === 'human' ? 1.08 : 1.0;
      const maxHp = Math.round(m.cls.hp * raceHpMult);
      return {
        uid: `hero_${idx}`,
        slot: idx,
        controller: m.controller, // 'p1' | 'p2' | 'ai'
        name: m.name,
        shortName: m.name.replace(' <Ascension>', '').split(' ')[0],
        guildTag: m.guildTag,
        charObj: m.charObj,
        cls: m.cls,
        race: m.race,
        x: startX,
        y: 0,
        z: startZ,
        yaw: Math.PI, // facing North (-Z) toward the Boss!
        camYaw: 0,
        hp: maxHp,
        maxHp,
        shield: 0,
        alive: true,
        rezTimer: 0,
        dodgeTimer: 0,
        dodgeCd: 0,
        runPhase: idx * 0.7,
        speedRatio: 0,
        castFlash: 0,
        hasteTimer: 0,
        cds: [0, 0, 0, 0],
        threat: m.cls.role === 'TANK' ? 150 : 20,
        totalDmg: 0,
        totalHeal: 0,
        armorRgb: hexToRgb(m.cls.armorHex),
        trimRgb: hexToRgb(m.cls.trimHex),
        classRgb: hexToRgb(m.cls.color)
      };
    });

    sim = {
      dungeon,
      keystoneLvl,
      hpScale,
      dmgScale,
      isCrossFaction,
      encounterIdx: 0,
      phase: 'playing', // 'playing' | 'wave_clear' | 'victory' | 'wipe'
      waveBannerTimer: 2.8,
      waveBannerText: dungeon.encounters[0].title,
      clockSec: 0,
      heroes,
      enemies: [],
      projectiles: [],
      aoeZones: [], // { x, z, radius, timer, maxTimer, dmg, sourceName, friendly, color }
      floatTexts: [], // { x, y, z, text, color, timer }
      lootChest: null, // { x, z, item, opened }
      totalScore: 0,
      bossDodges: 0,
      wipes: 0,
      finishSent: false
    };

    function spawnEncounter(encIdx) {
      const enc = dungeon.encounters[encIdx];
      if (!enc) return;
      sim.encounterIdx = encIdx;
      sim.waveBannerText = `${dungeon.icon} ${enc.title}`;
      sim.waveBannerTimer = 3.2;
      sim.aoeZones = [];
      sim.enemies = enc.enemies.map((e, i) => {
        const count = enc.enemies.length;
        const spreadX = count === 1 ? 0 : (i - (count - 1) * 0.5) * 7.2;
        const spawnZ = e.isFinal ? -13.5 : e.isBoss ? -11.5 : -7.5 - (i % 2) * 3.5;
        const maxHp = Math.round(e.hp * hpScale);
        return {
          uid: `mob_${encIdx}_${i}`,
          name: e.name,
          isBoss: Boolean(e.isBoss),
          isFinal: Boolean(e.isFinal),
          hp: maxHp,
          maxHp,
          dmg: Math.round(e.dmg * dmgScale),
          speed: e.speed,
          scale: e.scale || 1.2,
          bodyRgb: hexToRgb(e.body || '#b91c1c'),
          trimRgb: hexToRgb(e.trim || '#facc15'),
          aoeName: e.aoe || null,
          aoeRadius: e.aoeRadius || 6.5,
          x: spreadX,
          y: 0,
          z: spawnZ,
          yaw: 0,
          runPhase: i,
          speedRatio: 0,
          atkCd: 1.4 + i * 0.4,
          aoeCd: e.isBoss ? 5.2 : 8.5,
          castTimer: 0,
          castMax: 0,
          castName: '',
          targetSlot: 0,
          tauntLockTimer: 0,
          hitFlash: 0,
          alive: true
        };
      });
      // Reset hero threat table cleanly for fresh pull
      sim.heroes.forEach((h) => {
        h.threat = h.cls.role === 'TANK' ? 180 : 15;
        if (!h.alive) {
          h.alive = true;
          h.hp = Math.round(h.maxHp * 0.65);
        }
      });
      playWowSfx('boss');
    }

    spawnEncounter(0);

    container.innerHTML = `
      <div class="aaa-studio-stage" style="display:flex;flex-direction:column;gap:6px;width:100%;max-width:1180px;margin:0 auto;">
        ${renderMgQolToolbarHtml({
          gameId: 'arcade_wow_3d',
          title: `${dungeon.icon} ${dungeon.name} (M+${keystoneLvl})`,
          showCoopBar: false,
          extraButtonsHtml: `
            <span class="tag ${isCrossFaction ? 'tag-emerald' : 'tag-gold'}" style="font-size:0.64rem;">${isCrossFaction ? '🔴⚔️🔵 Cross-Faction 5P' : '⚔️ 5P Dungeon Party'}</span>
            <button type="button" class="btn btn-ghost btn-xs" id="wow-back-lobby-btn">🏰 Change Dungeon</button>
          `
        })}

        <div style="position:relative;width:100%;aspect-ratio:16/9;max-height:68vh;border-radius:14px;overflow:hidden;border:1.5px solid ${dungeon.accent};background:#070912;box-shadow:0 18px 50px rgba(0,0,0,0.7);">
          <canvas id="wow-gl-canvas" class="mg-canvas" width="1280" height="720" style="width:100%;height:100%;display:block;"></canvas>
          <canvas id="wow-hud-canvas" width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"></canvas>
        </div>

        <!-- Bottom Action Bar (Clickable + Live Cooldown Readout for P1!) -->
        <div id="wow-action-bar" class="between" style="gap:8px;flex-wrap:wrap;padding:7px 10px;border-radius:12px;background:rgba(12,10,24,0.88);border:1px solid rgba(250,204,21,0.38);">
          <div class="row" style="gap:6px;flex-wrap:wrap;" id="wow-p1-skills">
            ${heroes[0].cls.skills.map((sk, si) => `
              <button type="button" class="btn btn-primary btn-xs" data-wow-cast="${si}" style="min-width:118px;border-color:${sk.color};background:rgba(20,16,38,0.92);">
                <strong>[${sk.key}]</strong> ${esc(sk.name)} <span data-wow-cd="${si}" style="color:#fde047;margin-left:3px;">READY</span>
              </button>
            `).join('')}
            <button type="button" class="btn btn-gold btn-xs" data-wow-dodge style="min-width:96px;">💨 [Space] Dodge</button>
          </div>
          <div class="dim" style="font-size:0.68rem;" id="wow-split-hint">
            WASD Move · Q/E Cam · [1-4] Cast · [Space] Dodge · Toggle <strong>🎮 Splitscreen</strong> above for 2P Xbox Couch Co-Op!
          </div>
        </div>
      </div>
    `;

    applyGameOrientation('landscape', 'arcade_wow_3d');

    const glCanvas = container.querySelector('#wow-gl-canvas');
    const hudCanvas = container.querySelector('#wow-hud-canvas');
    const hudCtx = hudCanvas.getContext('2d');

    glEngine = new VelvetWebGL3D(glCanvas);
    glEngine.setEnvironment(dungeon.env);
    glEngine.uploadCanvasTexture('dungeon_floor', createDungeonFloorTexture(dungeon.floorBase, dungeon.floorLine));

    container.querySelector('#wow-back-lobby-btn')?.addEventListener('click', () => {
      audio.playClick();
      renderLobby();
    });

    qolCleanup = bindMgQolToolbar(container, {
      gameId: 'arcade_wow_3d',
      gameTitle: `${dungeon.name} (3D WoW 5P)`,
      onPauseToggle: () => {
        paused = !paused;
        return paused;
      },
      onRestart: () => startDungeonRun()
    });

    // Keyboard Input State (P1: WASD + Q/E + 1-4 + Space | P2 fallback: IJKL + U/O + 7-0 + Enter!)
    const keys = {};
    const onKeyDown = (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const code = e.code;
      keys[code] = true;
      if (paused || !sim || sim.phase !== 'playing') return;
      if (code === 'Digit1') castHeroSkill(sim.heroes[0], 0);
      else if (code === 'Digit2') castHeroSkill(sim.heroes[0], 1);
      else if (code === 'Digit3') castHeroSkill(sim.heroes[0], 2);
      else if (code === 'Digit4') castHeroSkill(sim.heroes[0], 3);
      else if (code === 'Space') { e.preventDefault(); triggerDodgeRoll(sim.heroes[0]); }
      // Optional PC P2 splitscreen keyboard controls!
      if (isXboxSplitscreenActive({ coopHint: coop })) {
        if (code === 'Digit7') castHeroSkill(sim.heroes[1], 0);
        else if (code === 'Digit8') castHeroSkill(sim.heroes[1], 1);
        else if (code === 'Digit9') castHeroSkill(sim.heroes[1], 2);
        else if (code === 'Digit0') castHeroSkill(sim.heroes[1], 3);
        else if (code === 'Enter') triggerDodgeRoll(sim.heroes[1]);
      }
    };
    const onKeyUp = (e) => { keys[e.code] = false; };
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

    container.querySelectorAll('[data-wow-cast]').forEach((b) => b.addEventListener('click', () => {
      if (!paused && sim?.phase === 'playing') castHeroSkill(sim.heroes[0], Number(b.getAttribute('data-wow-cast')) || 0);
    }));
    container.querySelector('[data-wow-dodge]')?.addEventListener('click', () => {
      if (!paused && sim?.phase === 'playing') triggerDodgeRoll(sim.heroes[0]);
    });

    // Edge-trigger latch for Xbox buttons (P1 & P2)
    const padPrev = [{}, {}];

    function addFloatText(x, y, z, text, color = '#fef08a') {
      sim.floatTexts.push({ x, y, z, text, color, timer: 1.15 });
      if (sim.floatTexts.length > 36) sim.floatTexts.shift();
    }

    function findNearestAliveEnemy(hx, hz) {
      let best = null;
      let bestD = Infinity;
      for (const e of sim.enemies) {
        if (!e.alive) continue;
        const d = Math.hypot(e.x - hx, e.z - hz);
        if (d < bestD) { bestD = d; best = e; }
      }
      return best;
    }

    function triggerDodgeRoll(hero) {
      if (!hero || !hero.alive || hero.dodgeCd > 0) return;
      hero.dodgeTimer = 0.36;
      hero.dodgeCd = 2.0;
      const fx = Math.sin(hero.yaw);
      const fz = Math.cos(hero.yaw);
      hero.x = clamp(hero.x + fx * 4.4, -ARENA_HALF_X + 2, ARENA_HALF_X - 2);
      hero.z = clamp(hero.z + fz * 4.4, -ARENA_HALF_Z + 2, ARENA_HALF_Z - 2);
      addFloatText(hero.x, 2.3, hero.z, '💨 DODGE!', '#38bdf8');
      playWowSfx('hit');
    }

    function dealDamageToEnemy(hero, enemy, rawDmg, sk) {
      if (!enemy || !enemy.alive) return;
      const hasteMult = hero.hasteTimer > 0 ? 1.25 : 1.0;
      const raceMult = hero.race.id === 'orc' ? 1.12 : hero.race.id === 'human' ? 1.08 : 1.0;
      const isCrit = Math.random() < (sk.critBonus ? 0.45 : hero.race.id === 'undead' || hero.race.id === 'gnome' ? 0.28 : 0.18);
      const dmg = Math.round(rawDmg * hasteMult * raceMult * (isCrit ? 1.65 : 1.0) * (0.92 + Math.random() * 0.16));
      enemy.hp = Math.max(0, enemy.hp - dmg);
      enemy.hitFlash = 0.22;
      hero.totalDmg += dmg;
      hero.threat += dmg * (sk.threat || (hero.cls.role === 'TANK' ? 2.4 : 1.0));
      sim.totalScore += dmg;
      addFloatText(enemy.x + (Math.random() - 0.5) * 1.4, 2.6 * enemy.scale, enemy.z, isCrit ? `💥 ${dmg}!` : `${dmg}`, isCrit ? '#fde047' : (sk.color || '#ffffff'));

      if (enemy.hp <= 0) {
        enemy.alive = false;
        playWowSfx('aoe');
        addFloatText(enemy.x, 3.2, enemy.z, `☠️ ${enemy.name} SLAIN!`, '#4ade80');
        if (enemy.isBoss) {
          screenPunch(container, 7);
          screenAuraFlash(container, 'gold');
          hype?.trigger('big_play', { amount: dmg, heroName: enemy.name });
        }
      }
    }

    function castHeroSkill(hero, skillIdx) {
      if (!hero || !hero.alive || sim.phase !== 'playing') return;
      const sk = hero.cls.skills[skillIdx];
      if (!sk || hero.cds[skillIdx] > 0) return;

      const cdMult = hero.hasteTimer > 0 ? 0.72 : (hero.race.id === 'troll' ? 0.88 : 1.0);
      hero.cds[skillIdx] = sk.cd * cdMult;
      hero.castFlash = 0.35;

      const tgt = findNearestAliveEnemy(hero.x, hero.z);
      if (tgt && (sk.kind === 'melee' || sk.kind === 'ranged' || sk.kind === 'taunt' || sk.kind === 'blink_strike')) {
        hero.yaw = Math.atan2(tgt.x - hero.x, tgt.z - hero.z);
      }

      if (sk.kind === 'melee') {
        if (!tgt) return;
        const d = Math.hypot(tgt.x - hero.x, tgt.z - hero.z);
        if (d > (sk.range || 5.2) + tgt.scale * 1.1) {
          // Slight heroic lunge forward
          hero.x += Math.sin(hero.yaw) * Math.min(2.6, d - 2.0);
          hero.z += Math.cos(hero.yaw) * Math.min(2.6, d - 2.0);
        }
        dealDamageToEnemy(hero, tgt, sk.dmg, sk);
        playWowSfx('hit');
      } else if (sk.kind === 'blink_strike') {
        if (!tgt) return;
        // Shadowstep directly behind the boss!
        hero.x = clamp(tgt.x - Math.sin(tgt.yaw) * 2.4, -ARENA_HALF_X + 2, ARENA_HALF_X - 2);
        hero.z = clamp(tgt.z - Math.cos(tgt.yaw) * 2.4, -ARENA_HALF_Z + 2, ARENA_HALF_Z - 2);
        hero.yaw = Math.atan2(tgt.x - hero.x, tgt.z - hero.z);
        dealDamageToEnemy(hero, tgt, sk.dmg, sk);
        addFloatText(hero.x, 2.5, hero.z, '🗡️ SHADOWSTEP!', '#c084fc');
        playWowSfx('hit');
      } else if (sk.kind === 'ranged') {
        if (!tgt) return;
        sim.projectiles.push({
          x: hero.x, y: 1.4, z: hero.z,
          target: tgt,
          hero,
          sk,
          speed: 28,
          rgb: hexToRgb(sk.color || '#38bdf8')
        });
        playWowSfx('hit');
      } else if (sk.kind === 'taunt') {
        if (!tgt) return;
        tgt.targetSlot = hero.slot;
        tgt.tauntLockTimer = 5.5;
        hero.threat = Math.max(hero.threat + 650, ...sim.heroes.map((h) => h.threat + 220));
        dealDamageToEnemy(hero, tgt, sk.dmg || 60, sk);
        addFloatText(tgt.x, 3.0, tgt.z, `🛡️ TAUNTED -> ${hero.shortName}!`, '#fbbf24');
        playWowSfx('taunt');
      } else if (sk.kind === 'aoe_dmg') {
        const cx = tgt ? tgt.x : hero.x + Math.sin(hero.yaw) * 4;
        const cz = tgt ? tgt.z : hero.z + Math.cos(hero.yaw) * 4;
        sim.aoeZones.push({
          x: cx, z: cz, radius: sk.radius || 8,
          timer: 0.75, maxTimer: 0.75,
          friendly: true, colorRgb: hexToRgb(sk.color || '#38bdf8')
        });
        for (const e of sim.enemies) {
          if (!e.alive) continue;
          if (Math.hypot(e.x - cx, e.z - cz) <= (sk.radius || 8) + e.scale) {
            dealDamageToEnemy(hero, e, sk.dmg, sk);
          }
        }
        playWowSfx('aoe');
      } else if (sk.kind === 'heal_single') {
        const injured = sim.heroes
          .filter((h) => h.alive)
          .sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
        if (injured) {
          const healAmt = Math.round(sk.heal * (hero.race.id === 'draenei' ? 1.12 : 1.0));
          injured.hp = Math.min(injured.maxHp, injured.hp + healAmt);
          hero.totalHeal += healAmt;
          addFloatText(injured.x, 2.4, injured.z, `+${healAmt} 💚`, '#4ade80');
          playWowSfx('heal');
        }
      } else if (sk.kind === 'heal_party') {
        const healAmt = Math.round(sk.heal * (hero.race.id === 'draenei' ? 1.12 : 1.0));
        sim.heroes.forEach((h) => {
          if (!h.alive) return;
          h.hp = Math.min(h.maxHp, h.hp + healAmt);
          hero.totalHeal += healAmt;
          addFloatText(h.x, 2.5, h.z, `+${healAmt} 💚`, '#86efac');
        });
        if (sk.dmg && tgt) dealDamageToEnemy(hero, tgt, sk.dmg, sk);
        playWowSfx('heal');
      } else if (sk.kind === 'party_shield') {
        sim.heroes.forEach((h) => {
          if (!h.alive) return;
          h.shield = Math.min(h.maxHp * 0.5, h.shield + (sk.shield || 240));
          if (sk.heal) h.hp = Math.min(h.maxHp, h.hp + sk.heal);
          addFloatText(h.x, 2.6, h.z, `🛡️ +${sk.shield}`, '#fef08a');
        });
        playWowSfx('heal');
      } else if (sk.kind === 'party_haste') {
        sim.heroes.forEach((h) => {
          if (!h.alive) return;
          h.hasteTimer = Math.max(h.hasteTimer, sk.dur || 7.5);
          addFloatText(h.x, 2.7, h.z, '⚡ BLOODLUST!', '#fb7185');
        });
        playWowSfx('boss');
      }
    }

    function damageHero(hero, dmg, label = '') {
      if (!hero || !hero.alive) return;
      if (hero.dodgeTimer > 0) {
        sim.bossDodges += 1;
        addFloatText(hero.x, 2.5, hero.z, '✨ DODGED!', '#38bdf8');
        return;
      }
      const armorMult = hero.cls.role === 'TANK' ? 0.62 : hero.race.id === 'dwarf' ? 0.85 : 1.0;
      let rem = Math.max(8, Math.round(dmg * armorMult));
      if (hero.shield > 0) {
        const abs = Math.min(hero.shield, rem);
        hero.shield -= abs;
        rem -= abs;
      }
      if (rem > 0) {
        hero.hp = Math.max(0, hero.hp - rem);
        addFloatText(hero.x, 2.2, hero.z, label ? `-${rem} ${label}` : `-${rem}`, '#fb7185');
        if (hero.hp <= 0) {
          hero.alive = false;
          hero.rezTimer = 7.5; // Party battle-rez after 7.5s if party still alive!
          addFloatText(hero.x, 2.8, hero.z, `💀 ${hero.shortName} DOWN!`, '#ef4444');
        }
      }
    }

    function updateHumanHero(hero, dt, padSlot, useWasd) {
      const pad = readXboxSplitPad(padSlot);
      let mx = 0;
      let mz = 0;
      let camSpin = 0;

      if (useWasd) {
        if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
        if (keys['KeyQ']) camSpin -= 1;
        if (keys['KeyE']) camSpin += 1;
      } else {
        // Optional PC P2 keyboard fallback (IJKL + U/O)
        if (keys['KeyI']) mz -= 1;
        if (keys['KeyK']) mz += 1;
        if (keys['KeyJ']) mx -= 1;
        if (keys['KeyL']) mx += 1;
        if (keys['KeyU']) camSpin -= 1;
        if (keys['KeyO']) camSpin += 1;
      }

      if (pad.connected) {
        if (Math.abs(pad.lx) > 0.1) mx = pad.lx;
        if (Math.abs(pad.ly) > 0.1) mz = pad.ly;
        if (Math.abs(pad.rx) > 0.12) camSpin = pad.rx * 1.4;
        const prev = padPrev[padSlot] || {};
        if (pad.x && !prev.x) castHeroSkill(hero, 0);
        if (pad.y && !prev.y) castHeroSkill(hero, 1);
        if (pad.b && !prev.b) castHeroSkill(hero, 2);
        if ((pad.rb || pad.rt) && !(prev.rb || prev.rt)) castHeroSkill(hero, 3);
        if (pad.a && !prev.a) triggerDodgeRoll(hero);
        padPrev[padSlot] = { x: pad.x, y: pad.y, b: pad.b, rb: pad.rb, rt: pad.rt, a: pad.a };
      }

      hero.camYaw += camSpin * 2.1 * dt;
      const mag = Math.hypot(mx, mz);
      if (mag > 0.05) {
        const nx = mx / Math.max(1, mag);
        const nz = mz / Math.max(1, mag);
        // Move relative to hero's 3D camera yaw!
        const c = Math.cos(hero.camYaw);
        const s = Math.sin(hero.camYaw);
        const wx = nx * c - nz * s;
        const wz = nx * s + nz * c;
        const spd = hero.cls.speed * (hero.hasteTimer > 0 ? 1.2 : 1.0) * (hero.race.id === 'nightelf' ? 1.1 : 1.0);
        hero.x = clamp(hero.x + wx * spd * dt, -ARENA_HALF_X + 1.8, ARENA_HALF_X - 1.8);
        hero.z = clamp(hero.z + wz * spd * dt, -ARENA_HALF_Z + 1.8, ARENA_HALF_Z - 1.8);
        hero.yaw = Math.atan2(wx, wz);
        hero.speedRatio = clamp(mag, 0, 1);
        hero.runPhase += dt * 11 * hero.speedRatio;
      } else {
        hero.speedRatio *= 0.82;
      }
    }

    function updateAiHero(hero, dt) {
      // 1. First priority: SMARTLY DODGE out of red Boss AoE telegraphs!
      let evadeX = 0;
      let evadeZ = 0;
      for (const z of sim.aoeZones) {
        if (z.friendly) continue;
        const dx = hero.x - z.x;
        const dz = hero.z - z.z;
        const d = Math.hypot(dx, dz);
        if (d < z.radius + 1.8) {
          const push = d > 0.01 ? 1 / d : 1;
          evadeX += (dx * push || 1) * 1.4;
          evadeZ += (dz * push || 0.6) * 1.4;
        }
      }

      const tgt = findNearestAliveEnemy(hero.x, hero.z);
      let goalX = hero.x;
      let goalZ = hero.z;

      if (Math.hypot(evadeX, evadeZ) > 0.1) {
        goalX = hero.x + evadeX * 6;
        goalZ = hero.z + evadeZ * 6;
      } else if (tgt) {
        const wantRange = hero.cls.role === 'TANK'
          ? 2.8 + tgt.scale
          : hero.cls.role === 'HEALER'
          ? 12.5
          : hero.cls.range > 8 ? 11.5 : 3.2 + tgt.scale;
        const dx = hero.x - tgt.x;
        const dz = hero.z - tgt.z;
        const d = Math.hypot(dx, dz) || 1;
        // Rogue flanks behind Boss! Tank stands in front!
        const angleOff = hero.cls.id === 'rogue' ? Math.PI : hero.slot * 1.15;
        goalX = tgt.x + Math.sin(angleOff) * wantRange;
        goalZ = tgt.z + Math.cos(angleOff) * wantRange;
        if (d > wantRange + 1.5 || d < wantRange - 2.0) {
          // Move toward optimal ring
        } else {
          goalX = hero.x;
          goalZ = hero.z;
        }
      }

      const mx = goalX - hero.x;
      const mz = goalZ - hero.z;
      const dist = Math.hypot(mx, mz);
      if (dist > 0.65) {
        const spd = hero.cls.speed * 0.92;
        hero.x = clamp(hero.x + (mx / dist) * spd * dt, -ARENA_HALF_X + 2, ARENA_HALF_X - 2);
        hero.z = clamp(hero.z + (mz / dist) * spd * dt, -ARENA_HALF_Z + 2, ARENA_HALF_Z - 2);
        hero.yaw = Math.atan2(mx, mz);
        hero.speedRatio = 0.9;
        hero.runPhase += dt * 10;
      } else {
        hero.speedRatio *= 0.8;
        if (tgt) hero.yaw = Math.atan2(tgt.x - hero.x, tgt.z - hero.z);
      }

      // Smart Holy Trinity AI Skill Rotation!
      const lowestHero = sim.heroes.filter((h) => h.alive).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      const partyMissing = sim.heroes.filter((h) => h.alive && h.hp / h.maxHp < 0.78).length;

      if (hero.cls.role === 'HEALER') {
        if (partyMissing >= 2 && hero.cds[2] <= 0) castHeroSkill(hero, 2);
        else if (lowestHero && lowestHero.hp / lowestHero.maxHp < 0.75 && hero.cds[1] <= 0) castHeroSkill(hero, 1);
        else if (tgt && hero.cds[3] <= 0) castHeroSkill(hero, 3);
        else if (tgt && hero.cds[0] <= 0) castHeroSkill(hero, 0);
      } else if (hero.cls.role === 'TANK') {
        if (tgt && tgt.targetSlot !== hero.slot && hero.cds[1] <= 0) castHeroSkill(hero, 1); // Instant Taunt!
        else if (partyMissing >= 2 && hero.cds[3] <= 0) castHeroSkill(hero, 3);
        else if (tgt && hero.cds[2] <= 0) castHeroSkill(hero, 2);
        else if (tgt && hero.cds[0] <= 0) castHeroSkill(hero, 0);
      } else {
        // DPS prioritizes big cooldowns then filler!
        if (tgt) {
          if (hero.cds[3] <= 0) castHeroSkill(hero, 3);
          else if (hero.cds[2] <= 0) castHeroSkill(hero, 2);
          else if (hero.cds[1] <= 0) castHeroSkill(hero, 1);
          else if (hero.cds[0] <= 0) castHeroSkill(hero, 0);
        }
      }
    }

    function stepSimulation(dt) {
      if (paused || sim.phase === 'victory' || sim.phase === 'wipe') return;
      sim.clockSec += dt;
      if (sim.waveBannerTimer > 0) sim.waveBannerTimer = Math.max(0, sim.waveBannerTimer - dt);

      const splitActive = isXboxSplitscreenActive({ coopHint: coop });

      // 1. Update all 5 Heroes
      for (const h of sim.heroes) {
        for (let i = 0; i < 4; i++) {
          if (h.cds[i] > 0) h.cds[i] = Math.max(0, h.cds[i] - dt);
        }
        if (h.dodgeTimer > 0) h.dodgeTimer = Math.max(0, h.dodgeTimer - dt);
        if (h.dodgeCd > 0) h.dodgeCd = Math.max(0, h.dodgeCd - dt);
        if (h.castFlash > 0) h.castFlash = Math.max(0, h.castFlash - dt);
        if (h.hasteTimer > 0) h.hasteTimer = Math.max(0, h.hasteTimer - dt);

        if (!h.alive) {
          h.rezTimer -= dt;
          if (h.rezTimer <= 0 && sim.heroes.some((a) => a.alive)) {
            h.alive = true;
            h.hp = Math.round(h.maxHp * 0.60);
            addFloatText(h.x, 2.6, h.z, '✨ BATTLE REZ!', '#fde047');
            playWowSfx('heal');
          }
          continue;
        }

        // Gentle out-of-danger natural regen
        h.hp = Math.min(h.maxHp, h.hp + 4.5 * dt);

        if (h.slot === 0) {
          updateHumanHero(h, dt, 0, true);
        } else if (h.slot === 1 && splitActive) {
          updateHumanHero(h, dt, 1, false);
        } else {
          updateAiHero(h, dt);
        }
      }

      // 2. Check Wipe (all 5 down)
      if (!sim.heroes.some((h) => h.alive)) {
        sim.phase = 'wipe';
        finishDungeon(false);
        return;
      }

      // 3. Update Projectiles
      for (let i = sim.projectiles.length - 1; i >= 0; i--) {
        const pr = sim.projectiles[i];
        if (!pr.target || !pr.target.alive) {
          sim.projectiles.splice(i, 1);
          continue;
        }
        const dx = pr.target.x - pr.x;
        const dz = pr.target.z - pr.z;
        const d = Math.hypot(dx, dz);
        if (d < 1.3 + pr.target.scale * 0.5) {
          dealDamageToEnemy(pr.hero, pr.target, pr.sk.dmg, pr.sk);
          sim.projectiles.splice(i, 1);
        } else {
          pr.x += (dx / d) * pr.speed * dt;
          pr.z += (dz / d) * pr.speed * dt;
        }
      }

      // 4. Update 3D AoE Floor Telegraphs (Boss red zones detonate when timer hits 0!)
      for (let i = sim.aoeZones.length - 1; i >= 0; i--) {
        const z = sim.aoeZones[i];
        z.timer -= dt;
        if (z.timer <= 0) {
          if (!z.friendly) {
            playWowSfx('aoe');
            screenPunch(container, 5);
            for (const h of sim.heroes) {
              if (!h.alive) continue;
              if (Math.hypot(h.x - z.x, h.z - z.z) <= z.radius) {
                damageHero(h, z.dmg, '🔥 AoE!');
              }
            }
          }
          sim.aoeZones.splice(i, 1);
        }
      }

      // 5. Update Enemies & Bosses (Aggro Table + Red 3D AoE Telegraphs!)
      for (const e of sim.enemies) {
        if (!e.alive) continue;
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
        if (e.tauntLockTimer > 0) e.tauntLockTimer = Math.max(0, e.tauntLockTimer - dt);

        // Pick target by Threat Table (unless taunted!)
        let tgtHero = sim.heroes[e.targetSlot];
        if (!tgtHero || !tgtHero.alive || e.tauntLockTimer <= 0) {
          const aliveHeroes = sim.heroes.filter((h) => h.alive);
          tgtHero = aliveHeroes.sort((a, b) => b.threat - a.threat)[0];
          if (tgtHero) e.targetSlot = tgtHero.slot;
        }
        if (!tgtHero) continue;

        const dx = tgtHero.x - e.x;
        const dz = tgtHero.z - e.z;
        const d = Math.hypot(dx, dz) || 1;
        e.yaw = Math.atan2(dx, dz);

        if (e.castTimer > 0) {
          e.castTimer = Math.max(0, e.castTimer - dt);
          e.speedRatio *= 0.8;
        } else if (d > 2.4 + e.scale * 0.9) {
          e.x = clamp(e.x + (dx / d) * e.speed * dt, -ARENA_HALF_X + 2, ARENA_HALF_X - 2);
          e.z = clamp(e.z + (dz / d) * e.speed * dt, -ARENA_HALF_Z + 2, ARENA_HALF_Z - 2);
          e.speedRatio = 0.9;
          e.runPhase += dt * 8;
        } else {
          e.speedRatio *= 0.8;
          e.atkCd -= dt;
          if (e.atkCd <= 0) {
            e.atkCd = e.isBoss ? 1.55 : 1.95;
            damageHero(tgtHero, e.dmg);
          }
        }

        // Boss / Caster Telegraph AoE!
        if (e.aoeName) {
          e.aoeCd -= dt;
          if (e.aoeCd <= 0) {
            e.aoeCd = e.isFinal ? 5.6 : e.isBoss ? 6.8 : 9.0;
            const aliveH = sim.heroes.filter((h) => h.alive);
            const dropOn = aliveH[Math.floor(Math.random() * aliveH.length)] || tgtHero;
            const castDur = e.isFinal ? 2.15 : 2.35;
            e.castTimer = castDur;
            e.castMax = castDur;
            e.castName = e.aoeName;
            sim.aoeZones.push({
              x: dropOn.x,
              z: dropOn.z,
              radius: e.aoeRadius,
              timer: castDur,
              maxTimer: castDur,
              dmg: Math.round(e.dmg * 2.1),
              sourceName: e.aoeName,
              friendly: false,
              colorRgb: [1.0, 0.14, 0.14, 0.72]
            });
            addFloatText(e.x, 3.2 * e.scale, e.z, `⚠️ ${e.aoeName.toUpperCase()}!`, '#fb7185');
            playWowSfx('boss');
          }
        }
      }

      // 6. Floating texts decay
      for (let i = sim.floatTexts.length - 1; i >= 0; i--) {
        sim.floatTexts[i].timer -= dt;
        sim.floatTexts[i].y += dt * 1.6;
        if (sim.floatTexts[i].timer <= 0) sim.floatTexts.splice(i, 1);
      }

      // 7. Encounter Clear / Next Wave / Epic Loot Victory!
      if (sim.enemies.every((e) => !e.alive)) {
        if (sim.encounterIdx + 1 < dungeon.encounters.length) {
          spawnEncounter(sim.encounterIdx + 1);
        } else {
          const epic = dungeon.epicLoot[Math.floor(Math.random() * dungeon.epicLoot.length)];
          sim.lootChest = { x: 0, z: -8, item: epic, opened: true };
          sim.phase = 'victory';
          playWowSfx('loot');
          burstGoldConfetti(container);
          screenAuraFlash(container, 'gold');
          finishDungeon(true, epic);
        }
      }
    }

    function finishDungeon(won, epicItem = '') {
      if (sim.finishSent) return;
      sim.finishSent = true;
      recordMatchStreakOutcome(dungeon.id, won);
      const aliveCount = sim.heroes.filter((h) => h.alive).length;
      const speedBonus = Math.max(0, Math.round(140 - sim.clockSec));
      const score = won
        ? clamp(72 + aliveCount * 5 + Math.min(18, Math.round(speedBonus / 10)), 70, 100)
        : clamp(22 + sim.encounterIdx * 18, 15, 58);
      const comboKey = `${sim.heroes[0].cls.id}+${sim.heroes[1].cls.id}`;
      const comboLabel = `${sim.heroes[0].cls.icon} ${sim.heroes[0].cls.name} + ${sim.heroes[1].cls.icon} ${sim.heroes[1].cls.name}`;

      setTimeout(() => {
        finishCb({
          won,
          score,
          pct: score,
          grade: gradeFromScore(score),
          streakRecorded: true,
          mmrTaskId: dungeon.id,
          mmrComboKey: comboKey,
          mmrComboLabel: comboLabel,
          outcomeSummary: won
            ? `${dungeon.icon} Cleared ${dungeon.name} (Mythic +${sim.keystoneLvl}) with ${sim.isCrossFaction ? 'Cross-Faction Horde ⚔️ Alliance' : '5P'} Party in ${Math.round(sim.clockSec)}s! Epic Loot: [${epicItem}]`
            : `💀 Party wiped on ${dungeon.encounters[sim.encounterIdx]?.title || dungeon.name} — regroup & dodge the red 3D Boss AoE!`
        });
      }, 1150);
    }

    // =========================================================================
    // 6. 3D WEBGL SCENE RENDERER (SHARED FOR SINGLE & DUAL-CAMERA SPLITSCREEN!)
    // =========================================================================
    function render3dWorldPass() {
      const e = glEngine;
      // Polished Stone Dungeon Floor (Planar Torchlight Reflections + Marble/Stone Procedural Veins!)
      e.drawPart('plane', 0, 0, 0, 0, 0, 0, ARENA_HALF_X * 2.2, 1, ARENA_HALF_Z * 2.2, {
        texKey: 'dungeon_floor',
        uvScale: [4, 4],
        roughness: 0.52,
        metalness: 0.18,
        procTex: 3.0,
        planarRefl: 0.54
      });

      // Perimeter Dungeon Walls + Glowing Pillars & Vertex-Displaced Fire Braziers!
      const wallCol = dungeon.pillarRgb;
      e.drawPart('box', 0, 4.5, -ARENA_HALF_Z - 1.5, 0, 0, 0, ARENA_HALF_X * 2.2, 9, 2.2, { color: wallCol, roughness: 0.82, procTex: 3.0 });
      e.drawPart('box', 0, 4.5, ARENA_HALF_Z + 1.5, 0, 0, 0, ARENA_HALF_X * 2.2, 9, 2.2, { color: wallCol, roughness: 0.82, procTex: 3.0 });
      e.drawPart('box', -ARENA_HALF_X - 1.5, 4.5, 0, 0, 0, 0, 2.2, 9, ARENA_HALF_Z * 2.2, { color: wallCol, roughness: 0.82, procTex: 3.0 });
      e.drawPart('box', ARENA_HALF_X + 1.5, 4.5, 0, 0, 0, 0, 2.2, 9, ARENA_HALF_Z * 2.2, { color: wallCol, roughness: 0.82, procTex: 3.0 });

      const pulse = 0.85 + Math.sin(sim.clockSec * 5.2) * 0.25;
      for (let px = -22; px <= 22; px += 11) {
        for (const pz of [-19, 19]) {
          e.drawPart('cyl', px, 4.2, pz, 0, 0, 0, 1.5, 8.4, 1.5, { color: wallCol, roughness: 0.72, procTex: 3.0 });
          // Glowing Vertex-Displaced Flow-Map Dungeon Brazier Flame!
          e.drawPart('sphere', px, 8.8, pz, 0, 0, 0, 1.15 * pulse, 1.45 * pulse, 1.15 * pulse, {
            color: dungeon.brazierRgb,
            emissive: 1.65,
            displacement: 0.22,
            flow: 1.0,
            procTex: 4.0
          });
        }
      }

      // Boss Dais Platform at North end
      e.drawPart('cyl', 0, 0.18, -12.5, 0, 0, 0, 11.5, 0.36, 11.5, { color: wallCol, roughness: 0.56, metalness: 0.24, procTex: 3.0, planarRefl: 0.45 });

      // 3D Floor AoE Telegraphs (Alpha-Masked Fractal Swirling Magic Rings!)
      for (const z of sim.aoeZones) {
        const fillRatio = clamp(1 - z.timer / Math.max(0.1, z.maxTimer), 0, 1);
        const col = z.friendly ? z.colorRgb : [1.0, 0.12, 0.10, 0.62];
        e.drawPart('plane', z.x, 0.08, z.z, 0, sim.clockSec * 0.8, 0, z.radius * 2.1, 1, z.radius * 2.1, {
          color: [col[0], col[1], col[2], 0.58],
          emissive: 1.05,
          alphaMask: 3.0,
          flow: 1.0,
          procTex: 4.0
        });
        // Growing inner warning ring showing exact detonation timing!
        const innerR = Math.max(0.6, z.radius * 2 * fillRatio);
        e.drawPart('cyl', z.x, 0.13, z.z, 0, 0, 0, innerR, 0.06, innerR, {
          color: z.friendly ? [0.95, 0.98, 1.0, 0.62] : [1.0, 0.45, 0.12, 0.82],
          emissive: 1.55,
          flow: 0.95,
          procTex: 4.0
        });
      }

      // Render all 5 Party Heroes as Articulated 3D WoW Characters with Class Armor & Weapons!
      for (const h of sim.heroes) {
        if (!h.alive) {
          // Fallen ghost marker
          e.drawPart('cyl', h.x, 0.15, h.z, 0, 0, 0, 1.4, 0.2, 1.4, { color: [0.5, 0.8, 1.0, 0.5], emissive: 0.9 });
          continue;
        }
        // Selection / Role ring under hero feet
        const ringCol = h.slot === 0 ? [0.22, 0.74, 0.98, 0.85] : h.slot === 1 ? [0.96, 0.45, 0.71, 0.85] : h.classRgb;
        e.drawPart('cyl', h.x, 0.06, h.z, 0, 0, 0, 1.65, 0.04, 1.65, { color: ringCol, emissive: 0.8 });

        drawRealisticHumanoid3D(e, {
          x: h.x,
          y: h.dodgeTimer > 0 ? 0.55 : 0,
          z: h.z,
          yaw: h.yaw,
          runPhase: h.runPhase,
          speedRatio: h.speedRatio,
          gesture: h.castFlash > 0 ? 0.9 : 0,
          celebrate: sim.phase === 'victory' ? 1 : 0,
          jerseyRgb: h.armorRgb,
          shortsRgb: h.trimRgb,
          skinRgb: h.race.skin,
          hairRgb: h.race.hair,
          bootsRgb: h.trimRgb,
          scale: h.race.id === 'tauren' ? 1.24 : h.race.id === 'gnome' ? 0.82 : 1.04
        });

        // Glowing 3D Class Weapon / Shield / Staff!
        const wx = h.x + Math.sin(h.yaw + 0.55) * 0.65;
        const wz = h.z + Math.cos(h.yaw + 0.55) * 0.65;
        if (h.cls.weaponKind === 'staff') {
          e.drawPart('cyl', wx, 1.35, wz, 0, h.yaw, 0.12, 0.09, 2.2, 0.09, { color: [0.55, 0.36, 0.18, 1] });
          e.drawPart('sphere', wx, 2.5, wz, 0, 0, 0, 0.34, 0.34, 0.34, { color: h.classRgb, emissive: 1.5 });
        } else if (h.cls.weaponKind === 'sword_shield') {
          e.drawPart('box', wx, 1.3, wz, 0.3, h.yaw, 0, 0.12, 1.45, 0.18, { color: [0.92, 0.95, 1.0, 1], metalness: 0.9, emissive: 0.35 });
          const sx = h.x + Math.sin(h.yaw - 0.65) * 0.62;
          const sz = h.z + Math.cos(h.yaw - 0.65) * 0.62;
          e.drawPart('box', sx, 1.15, sz, 0, h.yaw, 0, 0.72, 0.88, 0.14, { color: h.trimRgb, metalness: 0.75, emissive: 0.25 });
        } else {
          // Twin glowing daggers or bow
          e.drawPart('box', wx, 1.15, wz, 0.7, h.yaw, 0, 0.09, 0.85, 0.14, { color: h.classRgb, emissive: 1.2 });
        }

        // Glowing Shield Bubble if Paladin/Priest/DK shield active
        if (h.shield > 10) {
          e.drawPart('sphere', h.x, 1.15, h.z, 0, 0, 0, 1.6, 2.2, 1.6, { color: [0.98, 0.92, 0.45, 0.26], emissive: 0.8 });
        }
      }

      // Render 3D Enemies & Colossal Final Bosses!
      for (const mob of sim.enemies) {
        if (!mob.alive) continue;
        // Red threat ring underneath boss
        e.drawPart('cyl', mob.x, 0.07, mob.z, 0, 0, 0, 1.7 * mob.scale, 0.05, 1.7 * mob.scale, {
          color: [1.0, 0.18, 0.16, 0.75],
          emissive: 1.1
        });
        const hitTint = mob.hitFlash > 0 ? [1.0, 0.92, 0.75, 1] : mob.bodyRgb;
        drawRealisticHumanoid3D(e, {
          x: mob.x,
          y: 0,
          z: mob.z,
          yaw: mob.yaw,
          runPhase: mob.runPhase,
          speedRatio: mob.speedRatio,
          gesture: mob.castTimer > 0 ? 1.0 : 0,
          jerseyRgb: hitTint,
          shortsRgb: mob.trimRgb,
          skinRgb: mob.isFinal ? mob.trimRgb : [0.42, 0.36, 0.34, 1],
          hairRgb: mob.trimRgb,
          bootsRgb: [0.12, 0.10, 0.14, 1],
          scale: mob.scale
        });
        // Giant Boss Crown / Burning Aura
        if (mob.isBoss) {
          e.drawPart('cone', mob.x, 2.25 * mob.scale, mob.z, 0, sim.clockSec * 2, 0, 0.65 * mob.scale, 0.75 * mob.scale, 0.65 * mob.scale, {
            color: mob.trimRgb,
            emissive: 1.35
          });
        }
      }

      // Glowing 3D Spell Projectiles
      for (const pr of sim.projectiles) {
        e.drawPart('sphere', pr.x, pr.y, pr.z, 0, 0, 0, 0.58, 0.58, 0.58, {
          color: pr.rgb,
          emissive: 1.85
        });
      }

      // Epic Purple Loot Chest upon Boss Defeat!
      if (sim.lootChest) {
        e.drawPart('box', sim.lootChest.x, 0.65, sim.lootChest.z, 0, sim.clockSec * 0.8, 0, 1.8, 1.2, 1.2, {
          color: [0.58, 0.20, 0.92, 1],
          metalness: 0.7,
          emissive: 0.6
        });
        e.drawPart('box', sim.lootChest.x, 1.35, sim.lootChest.z, 0, sim.clockSec * 0.8, 0, 1.9, 0.22, 1.3, {
          color: [0.98, 0.82, 0.20, 1],
          metalness: 0.9,
          emissive: 0.9
        });
      }
    }

    function computeThirdPersonCam(hero) {
      const dist = 12.2;
      const height = 8.4;
      const eye = [
        hero.x + Math.sin(hero.camYaw) * dist,
        height,
        hero.z + Math.cos(hero.camYaw) * dist
      ];
      const tgt = [hero.x, 1.6, hero.z - 2.2 * Math.cos(hero.camYaw)];
      return { eye, tgt };
    }

    function drawProjectedOverlay(vp) {
      // Draw floating 3D enemy HP bars & combat numbers inside viewport vp!
      hudCtx.save();
      if (vp) {
        hudCtx.beginPath();
        hudCtx.rect(vp.x, vp.y, vp.w, vp.h);
        hudCtx.clip();
      }
      for (const mob of sim.enemies) {
        if (!mob.alive) continue;
        const p = glEngine.project(mob.x, 2.4 * mob.scale, mob.z, vp);
        if (!p || !p.visible) continue;
        const bw = mob.isBoss ? 116 : 74;
        const pct = clamp(mob.hp / Math.max(1, mob.maxHp), 0, 1);
        hudCtx.fillStyle = 'rgba(8,6,18,0.84)';
        hudCtx.fillRect(p.x - bw * 0.5, p.y - 16, bw, 10);
        hudCtx.fillStyle = mob.isFinal ? '#f97316' : mob.isBoss ? '#a855f7' : '#ef4444';
        hudCtx.fillRect(p.x - bw * 0.5 + 1, p.y - 15, (bw - 2) * pct, 8);
        hudCtx.font = mob.isBoss ? '800 11px "Plus Jakarta Sans", sans-serif' : '700 10px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = '#fff7fb';
        hudCtx.fillText(mob.name, p.x, p.y - 20);
      }
      for (const h of sim.heroes) {
        if (!h.alive) continue;
        const p = glEngine.project(h.x, 2.35, h.z, vp);
        if (!p || !p.visible) continue;
        hudCtx.font = '800 10px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = h.cls.color;
        hudCtx.fillText(`${h.race.faction === 'horde' ? '🔴' : '🔵'} ${h.shortName}`, p.x, p.y - 4);
      }
      for (const ft of sim.floatTexts) {
        const p = glEngine.project(ft.x, ft.y, ft.z, vp);
        if (!p || !p.visible) continue;
        hudCtx.globalAlpha = clamp(ft.timer, 0, 1);
        hudCtx.font = '900 13px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = ft.color;
        hudCtx.fillText(ft.text, p.x, p.y);
      }
      hudCtx.globalAlpha = 1;
      hudCtx.restore();
    }

    function renderFrame() {
      const splitActive = isXboxSplitscreenActive({ coopHint: coop });
      const W = hudCanvas.width;
      const H = hudCanvas.height;
      hudCtx.clearRect(0, 0, W, H);

      if (splitActive) {
        // TRUE DUAL-CAMERA XBOX 2P SPLITSCREEN (LEFT = P1, RIGHT = P2!)
        const cam1 = computeThirdPersonCam(sim.heroes[0]);
        const vp1 = applyWebGlSplitViewport(glEngine.gl, glCanvas, 0, 'side');
        glEngine.beginFrame(cam1.eye, cam1.tgt, { fovDeg: 54, splitViewport: vp1 });
        render3dWorldPass();
        drawProjectedOverlay(vp1);

        const cam2 = computeThirdPersonCam(sim.heroes[1]);
        const vp2 = applyWebGlSplitViewport(glEngine.gl, glCanvas, 1, 'side');
        glEngine.beginFrame(cam2.eye, cam2.tgt, { fovDeg: 54, splitViewport: vp2 });
        render3dWorldPass();
        drawProjectedOverlay(vp2);

        resetWebGlFullViewport(glEngine.gl, glCanvas);
        glEngine.endFrame();
        drawSplitscreenDividerOverlay(hudCtx, W, H, {
          mode: 'side',
          p1Label: `P1 ${sim.heroes[0].shortName} (${sim.heroes[0].cls.name})`,
          p2Label: `P2 ${sim.heroes[1].shortName} (${sim.heroes[1].cls.name})`
        });
      } else {
        resetWebGlFullViewport(glEngine.gl, glCanvas);
        const cam1 = computeThirdPersonCam(sim.heroes[0]);
        glEngine.beginFrame(cam1.eye, cam1.tgt, { fovDeg: 52 });
        render3dWorldPass();
        glEngine.endFrame();
        drawProjectedOverlay(null);
      }

      // Top-Left: Classic WoW 5-Player Party Unit Frames (Role, Faction, HP, Shield, Class!)
      const frameX = 12;
      let frameY = splitActive ? 34 : 12;
      for (const h of sim.heroes) {
        const fw = 192;
        const fh = 34;
        hudCtx.fillStyle = h.alive ? 'rgba(10,8,22,0.82)' : 'rgba(60,12,20,0.82)';
        hudCtx.strokeStyle = h.slot === 0 ? '#38bdf8' : h.slot === 1 && splitActive ? '#f472b6' : h.cls.color;
        hudCtx.lineWidth = h.slot === 0 ? 2 : 1.2;
        hudCtx.beginPath();
        hudCtx.roundRect(frameX, frameY, fw, fh, 7);
        hudCtx.fill();
        hudCtx.stroke();

        const hpPct = clamp(h.hp / Math.max(1, h.maxHp), 0, 1);
        hudCtx.fillStyle = 'rgba(255,255,255,0.12)';
        hudCtx.fillRect(frameX + 6, frameY + 20, fw - 12, 8);
        hudCtx.fillStyle = h.cls.color;
        hudCtx.fillRect(frameX + 6, frameY + 20, (fw - 12) * hpPct, 8);
        if (h.shield > 0) {
          const shPct = clamp(h.shield / Math.max(1, h.maxHp), 0, 0.5);
          hudCtx.fillStyle = 'rgba(254,240,138,0.85)';
          hudCtx.fillRect(frameX + 6, frameY + 20, (fw - 12) * shPct, 3);
        }

        hudCtx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'left';
        hudCtx.fillStyle = '#fff7fb';
        const facDot = h.race.faction === 'horde' ? '🔴' : '🔵';
        hudCtx.fillText(`${facDot}${h.cls.icon} ${h.shortName} (${h.cls.role[0]})`, frameX + 7, frameY + 14);
        hudCtx.textAlign = 'right';
        hudCtx.fillStyle = h.alive ? '#cbd5e1' : '#fca5a5';
        hudCtx.fillText(h.alive ? `${Math.round(h.hp)}/${h.maxHp}` : `REZ ${Math.ceil(h.rezTimer)}s`, frameX + fw - 7, frameY + 14);
        frameY += fh + 5;
      }

      // Top-Center: Active Boss Healthbar & Castbar!
      const mainMob = sim.enemies.find((m) => m.alive && m.isBoss) || sim.enemies.find((m) => m.alive);
      if (mainMob) {
        const bw = 380;
        const bx = (W - bw) * 0.5;
        const by = 12;
        hudCtx.fillStyle = 'rgba(12,8,24,0.88)';
        hudCtx.strokeStyle = mainMob.isFinal ? '#f59e0b' : '#ef4444';
        hudCtx.lineWidth = 2;
        hudCtx.beginPath();
        hudCtx.roundRect(bx, by, bw, 36, 9);
        hudCtx.fill();
        hudCtx.stroke();

        const pct = clamp(mainMob.hp / Math.max(1, mainMob.maxHp), 0, 1);
        hudCtx.fillStyle = mainMob.isFinal ? '#dc2626' : '#9333ea';
        hudCtx.fillRect(bx + 8, by + 20, (bw - 16) * pct, 10);
        hudCtx.font = '900 12px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'left';
        hudCtx.fillStyle = '#fef08a';
        hudCtx.fillText(`${dungeon.icon} ${mainMob.name} · Wave ${sim.encounterIdx + 1}/3`, bx + 10, by + 15);
        hudCtx.textAlign = 'right';
        hudCtx.fillStyle = '#ffffff';
        hudCtx.fillText(`${Math.round(pct * 100)}%`, bx + bw - 10, by + 15);

        if (mainMob.castTimer > 0 && mainMob.castMax > 0) {
          const cp = clamp(1 - mainMob.castTimer / mainMob.castMax, 0, 1);
          hudCtx.fillStyle = 'rgba(40,6,12,0.92)';
          hudCtx.fillRect(bx + 30, by + 42, bw - 60, 18);
          hudCtx.fillStyle = '#fb7185';
          hudCtx.fillRect(bx + 32, by + 44, (bw - 64) * cp, 14);
          hudCtx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
          hudCtx.textAlign = 'center';
          hudCtx.fillStyle = '#ffffff';
          hudCtx.fillText(`⚠️ DODGE! Casting ${mainMob.castName} (${mainMob.castTimer.toFixed(1)}s)`, W * 0.5, by + 54);
        }
      }

      // Encounter / Victory Banner
      if (sim.waveBannerTimer > 0 || sim.phase === 'victory') {
        hudCtx.save();
        hudCtx.globalAlpha = sim.phase === 'victory' ? 1 : clamp(sim.waveBannerTimer, 0, 1);
        hudCtx.fillStyle = 'rgba(12,8,28,0.88)';
        hudCtx.strokeStyle = '#facc15';
        hudCtx.lineWidth = 2;
        const msg = sim.phase === 'victory'
          ? `🏆 DUNGEON CLEARED! EPIC LOOT: [${sim.lootChest?.item || 'Tier 2 Chest'}]`
          : sim.waveBannerText;
        hudCtx.font = '900 17px "Plus Jakarta Sans", sans-serif';
        const tw = Math.min(W - 60, hudCtx.measureText(msg).width + 44);
        hudCtx.beginPath();
        hudCtx.roundRect((W - tw) * 0.5, H * 0.42, tw, 44, 12);
        hudCtx.fill();
        hudCtx.stroke();
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = '#fef08a';
        hudCtx.fillText(msg, W * 0.5, H * 0.42 + 28);
        hudCtx.restore();
      }

      // Sync bottom P1 cooldown text cleanly
      const h0 = sim.heroes[0];
      for (let i = 0; i < 4; i++) {
        const el = container.querySelector(`[data-wow-cd="${i}"]`);
        if (el) el.textContent = h0.cds[i] > 0.05 ? `${h0.cds[i].toFixed(1)}s` : 'READY';
      }
    }

    let lastTs = performance.now();
    function tick(now) {
      rafId = requestAnimationFrame(tick);
      const dt = safeFrameDt((now - lastTs) / 1000);
      lastTs = now;
      stepSimulation(dt);
      renderFrame();
    }
    rafId = requestAnimationFrame(tick);
  }

  renderLobby();
}
