// Velvet & Spotlight — 🃏 Velvet Spire Roguelike Deckbuilder Engine (Slay the Spire 2 Inspired!)
// Supports 1–8 Party Squad (P1, P2 Co-Op & Smart AI Companions), Custom Starter Deck Forge,
// Branching 10-Floor 2-Act Map, Card Upgrades & Enchantments, Relics, Moral Events,
// Permadeath Runs (ends when HP = 0!), Mastery XP & Public Spire MMR!

import { CHARACTERS } from '../data/characters.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import {
  announceAiDefeatReaction,
  announceAiMatchStartFlirt,
  announceAiVictorySuperFlirt,
  announceCoachTip,
  announceOpponentReaction,
  announceTacticalCallout,
  showAllyFlirtToast
} from './allyHypeAnnouncer.js';
import { generateCharacterAllyReaction } from './characterReactionVoice.js';
import { getActiveAiCompanion } from './partyManager.js';
import { KAWAII_HERO_CLASSES, getClassSpireRewardCards, getKawaiiHeroClass } from '../data/kawaiiHeroClasses.js';
import {
  SPIRE_ACTS,
  SPIRE_CARDS,
  SPIRE_ENCHANTMENTS,
  SPIRE_ENEMIES,
  SPIRE_MORAL_EVENTS,
  SPIRE_POTIONS,
  SPIRE_RELICS,
  STARTER_DECK_PRESETS,
  getEnchantmentDef,
  getSpireActMeta,
  getSpireCardDef,
  getSpireEnemyPool,
  getSpirePotionDef,
  getSpireRelicDef,
  isSpireStarterCard
} from '../data/spireDeck.js';
import { adjustConscienceAndHeat, scheduleFutureRipple } from './conscienceEngine.js';
import { getTaskMmrEntry, recordDifficultyOutcome } from './difficulty.js';
import { getUniversalMmrDifficulty } from './teamArenaMmr.js';
import { getActiveTrialMode, getTrialConfig, recordMasteryRun } from './mastery.js';
import { recordScopedHighscore } from './ownershipLedger.js';
import { getActivePartyContext } from './partyManager.js';
import { logEvent, saveState } from './state.js';
import {
  commitSpireRunTelemetry,
  createSpireBalanceSnapshot,
  createSpireRunTracker,
  getSpireEnemyBalanceMults,
  getSpireEnemyVariantKey,
  getSpirePotionPowerDelta,
  scaleSpireRelicVal,
  trackSpireCardEvent,
  trackSpireEnemyEncounter,
  trackSpirePotionEvent,
  trackSpireRelicEvent
} from './autoBalanceTelemetry.js';

function getRunCardDef(cardId, run = null) {
  return getSpireCardDef(cardId, run?.balanceSnapshot || null);
}

function scaleRelic(run, relicId, baseVal) {
  return scaleSpireRelicVal(relicId, baseVal, run?.balanceSnapshot || null);
}

let lastSpireAllyReactTs = 0;
function triggerSpireAllyReact(run, event = 'good_move', { amount = 0, force = false } = {}) {
  const now = Date.now();
  if (!force && now - lastSpireAllyReactTs < 3400) return;
  lastSpireAllyReactTs = now;
  try {
    const pCtx = getActivePartyContext();
    if (!pCtx?.isAiAllyMode) return;
    const comp = pCtx.aiCompanion || getActiveAiCompanion();
    if (!comp) return;
    const hpRatio = run && run.partyMaxHp > 0 ? run.partyHp / run.partyMaxHp : 0.7;
    const mood = hpRatio <= 0.3 ? 'desperate' : hpRatio <= 0.55 ? 'nervous' : 'winning';
    const r = generateCharacterAllyReaction(comp, { event, mood, amount });
    showAllyFlirtToast({
      allyName: comp.name,
      allyIcon: comp.flag || '💖',
      allyCharId: comp.id,
      text: r.text,
      badge: r.badge || 'SPIRE ALLY',
      emotion: r.emotion,
      speak: true,
      durationMs: 4200
    });
  } catch {}
}

function uid(prefix = 'c') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ensureSpireState(state) {
  if (!state) return null;
  if (!state.spireMeta || typeof state.spireMeta !== 'object') {
    state.spireMeta = {
      presetId: 'balanced_troupe',
      customDeck: [...STARTER_DECK_PRESETS[0].cards],
      // Standard 2-Player Co-Op default with 29 Kawaii Hero Classes!
      partyConfig: [
        { charId: 'elena', heroClassId: 'tigreon', control: 'p1' },
        { charId: 'sora', heroClassId: 'ninja', control: 'p2' }
      ],
      runEpoch: 0,
      partyUpdatedAt: 0,
      totalRuns: 0,
      victories: 0,
      bestFloor: 0,
      runHistory: []
    };
  }
  const sm = state.spireMeta;
  if (typeof sm.runEpoch !== 'number') sm.runEpoch = 0;
  if (typeof sm.partyUpdatedAt !== 'number') sm.partyUpdatedAt = 0;
  if (!Array.isArray(sm.customDeck) || sm.customDeck.length < 6) {
    sm.customDeck = [...STARTER_DECK_PRESETS[0].cards];
  }
  if (!Array.isArray(sm.partyConfig) || sm.partyConfig.length === 0) {
    sm.partyConfig = [
      { charId: 'elena', heroClassId: 'tigreon', control: 'p1' },
      { charId: 'sora', heroClassId: 'ninja', control: 'p2' }
    ];
  }
  // Ensure every seat carries a valid Kawaii Hero Class!
  sm.partyConfig.forEach((seat, idx) => {
    if (!seat.heroClassId) {
      seat.heroClassId = idx === 0 ? 'tigreon' : idx === 1 ? 'ninja' : KAWAII_HERO_CLASSES[(idx + 2) % KAWAII_HERO_CLASSES.length].id;
    }
  });
  if (!Array.isArray(sm.runHistory)) sm.runHistory = [];
  return sm;
}

export function pickSpireHeroClass(state, seatIdx = 0, heroClassId = 'knight') {
  const sm = ensureSpireState(state);
  const idx = Math.max(0, Math.min(sm.partyConfig.length - 1, Number(seatIdx) || 0));
  if (heroClassId === 'random') {
    sm.partyConfig[idx].heroClassId = 'random';
    sm.partyUpdatedAt = Date.now();
    saveState(state);
    return { id: 'random', icon: '🎲', name: 'Random Hero', title: 'Mystery Champion', role: 'Fresh random hero every run & requeue!', badgeCol: '#fde047' };
  }
  const cls = getKawaiiHeroClass(heroClassId);
  sm.partyConfig[idx].heroClassId = cls.id;
  sm.partyUpdatedAt = Date.now();
  saveState(state);
  return cls;
}

export function cycleSpireSeatControlByIndex(state, seatIdx = 1) {
  const sm = ensureSpireState(state);
  const seat = sm.partyConfig[Number(seatIdx) || 0];
  if (!seat) return null;
  const order = ['p2', 'ai', 'p1'];
  seat.control = order[(order.indexOf(seat.control) + 1) % order.length];
  sm.partyUpdatedAt = Date.now();
  saveState(state);
  return seat;
}

// =========================================================================
// PARTY (1–8 CHARACTERS: P1 / P2 CO-OP / SMART AI) & STARTER DECK BUILDER
// =========================================================================
export function setSpirePreset(state, presetId) {
  const sm = ensureSpireState(state);
  const preset = STARTER_DECK_PRESETS.find((p) => p.id === presetId) || STARTER_DECK_PRESETS[0];
  sm.presetId = preset.id;
  sm.customDeck = [...preset.cards];
  saveState(state);
  return preset;
}

export function toggleDeckCard(state, cardId, action = 'add') {
  const sm = ensureSpireState(state);
  if (action === 'add') {
    if (sm.customDeck.length >= 16) return { error: 'Starter deck max is 16 cards — remove one first!' };
    sm.customDeck.push(cardId);
  } else {
    if (sm.customDeck.length <= 8) return { error: 'Starter deck needs at least 8 cards!' };
    const idx = sm.customDeck.lastIndexOf(cardId);
    if (idx >= 0) sm.customDeck.splice(idx, 1);
  }
  sm.presetId = 'custom';
  saveState(state);
  return { count: sm.customDeck.length };
}

export function togglePartyMember(state, charId) {
  const sm = ensureSpireState(state);
  const idx = sm.partyConfig.findIndex((m) => m.charId === charId);
  if (idx >= 0) {
    if (sm.partyConfig.length <= 1) return { error: 'Keep at least 1 character in your Spire squad!' };
    sm.partyConfig.splice(idx, 1);
  } else {
    if (sm.partyConfig.length >= 8) return { error: 'Maximum Spire Raid Party size is 8 characters!' };
    sm.partyConfig.push({ charId, control: 'ai' });
  }
  // Ensure at least one human or AI seat exists
  saveState(state);
  return { partySize: sm.partyConfig.length };
}

export function cyclePartySeatControl(state, charId) {
  const sm = ensureSpireState(state);
  const seat = sm.partyConfig.find((m) => m.charId === charId);
  if (!seat) return null;
  const order = ['p1', 'ai', 'p2'];
  seat.control = order[(order.indexOf(seat.control) + 1) % order.length];
  saveState(state);
  return seat;
}

export function fillSquadPreset(state, count = 2) {
  const sm = ensureSpireState(state);
  const n = Math.max(1, Math.min(8, count));
  const picks = CHARACTERS.slice(0, n);
  const defaultClasses = ['tigreon', 'ninja', 'defect', 'priest', 'jeny_bat', 'gordian', 'esmeral', 'titanos'];
  sm.partyConfig = picks.map((c, idx) => ({
    charId: c.id,
    heroClassId: sm.partyConfig[idx]?.heroClassId || defaultClasses[idx % defaultClasses.length],
    control: idx === 0 ? 'p1' : idx === 1 ? 'p2' : 'ai'
  }));
  saveState(state);
  return sm.partyConfig;
}

// =========================================================================
// START A NEW BRANCHING ROGUELIKE RUN (20 FLOORS · 4 ACTS · AUTHENTIC STS DAG MAP!)
// =========================================================================
function pickRand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildSpireMap() {
  // Authentic Slay-the-Spire 3-lane branching DAG across 4 Distinct Acts (20 Floors total!)
  // Rolls 1 of 2 possible Bosses per Act so every run has different Act Bosses & varied rooms!
  const b1 = pickRand(SPIRE_ENEMIES.boss1);
  const b2 = pickRand(SPIRE_ENEMIES.boss2);
  const b3 = pickRand(SPIRE_ENEMIES.boss3);
  const b4 = pickRand(SPIRE_ENEMIES.boss4);

  const act1Battles = shuffle(['Lounge Hecklers', 'Backstage Gremlins', 'Paparazzi Ambush', 'Gossip Twins', 'Velvet Slime Pit', 'Stage Intern Rush']);
  const act2Battles = shuffle(['Syndicate Fixers', 'Scam-Bot Alley', 'Penthouse Vampire', 'Loan Shark Den', 'Permit Raid', 'Thorns-Mech Ambush']);
  const act3Battles = shuffle(['Luchador Ring', 'Quizmaster Stage', 'Obstacle Gauntlet', 'Mirror Shadows', 'Prismatic Slimes', 'Multiverse Rift']);
  const act4Battles = shuffle(['Astral Sentinels', 'Starlight Reef', 'Chrono Chamber', 'Phantom Choir', 'Obsidian Hall']);

  return [
    // === ACT I: BACKSTAGE GAUNTLET (Floors 1–5) ===
    {
      floor: 1, act: 1,
      choices: [
        { id: 'f1_a', col: 0, xPct: 24, type: 'battle', icon: '⚔️', label: act1Battles[0], desc: 'Act I Combat + Card Draft', next: ['f2_a', 'f2_b'] },
        { id: 'f1_b', col: 1, xPct: 52, type: 'battle', icon: '⚔️', label: act1Battles[1], desc: 'Act I Combat + Card Draft', next: ['f2_a', 'f2_b', 'f2_c'] },
        { id: 'f1_c', col: 2, xPct: 78, type: 'battle', icon: '⚔️', label: act1Battles[2], desc: 'Act I Combat + Card Draft', next: ['f2_b', 'f2_c'] }
      ]
    },
    {
      floor: 2, act: 1,
      choices: [
        { id: 'f2_a', col: 0, xPct: 20, type: 'battle', icon: '⚔️', label: act1Battles[3], desc: 'Earn Gold & Draft a Card', next: ['f3_a', 'f3_b'] },
        { id: 'f2_b', col: 1, xPct: 50, type: 'event', icon: '❓', label: 'Moral Crossroads', desc: 'Unknown Spire Mystery Event', next: ['f3_a', 'f3_b', 'f3_c'] },
        { id: 'f2_c', col: 2, xPct: 80, type: 'shop', icon: '💰', label: 'Early Peddler', desc: 'Buy Cards, Relics or Healing', next: ['f3_b', 'f3_c'] }
      ]
    },
    {
      floor: 3, act: 1,
      choices: [
        { id: 'f3_a', col: 0, xPct: 23, type: 'elite', icon: '👹', label: 'Act I Elite Clash', desc: 'High risk — Guaranteed Relic + Rare Draft!', next: ['f4_a', 'f4_b'] },
        { id: 'f3_b', col: 1, xPct: 53, type: 'treasure', icon: '🎁', label: 'Velvet Vault Chest', desc: 'Free Relic & Gold Treasure!', next: ['f4_a', 'f4_b', 'f4_c'] },
        { id: 'f3_c', col: 2, xPct: 77, type: 'battle', icon: '⚔️', label: act1Battles[4], desc: 'Bonus Gold & Card Draft', next: ['f4_b', 'f4_c'] }
      ]
    },
    {
      floor: 4, act: 1,
      choices: [
        { id: 'f4_a', col: 0, xPct: 25, type: 'campfire', icon: '🔥', label: 'Backstage Campfire', desc: 'Rest (+35% Party HP), Smith (+) or Enchant', next: ['f5_boss'] },
        { id: 'f4_b', col: 1, xPct: 51, type: 'shop', icon: '💰', label: 'Velvet Merchant', desc: 'Spend Gold before the Act I Boss', next: ['f5_boss'] },
        { id: 'f4_c', col: 2, xPct: 76, type: 'campfire', icon: '🔥', label: 'Ember Rest Site', desc: 'Rest (+35% Party HP), Smith (+) or Enchant', next: ['f5_boss'] }
      ]
    },
    {
      floor: 5, act: 1,
      choices: [
        { id: 'f5_boss', col: 1, xPct: 50, type: 'boss', act: 1, bossId: b1.id, icon: b1.icon || '👑', label: `ACT I BOSS: ${b1.shortLabel || b1.name}`, desc: 'Defeat for Boss Relic, +50% Heal & enter Act II!', next: ['f6_a', 'f6_b', 'f6_c'] }
      ]
    },

    // === ACT II: VELVET UNDERWORLD (Floors 6–10) ===
    {
      floor: 6, act: 2,
      choices: [
        { id: 'f6_a', col: 0, xPct: 22, type: 'battle', icon: '⚔️', label: act2Battles[0], desc: 'Act II Underworld Battle + Draft', next: ['f7_a', 'f7_b'] },
        { id: 'f6_b', col: 1, xPct: 49, type: 'event', icon: '❓', label: 'Underworld Alley', desc: 'Enchantments, Feasts & Dark Pacts', next: ['f7_a', 'f7_b', 'f7_c'] },
        { id: 'f6_c', col: 2, xPct: 78, type: 'battle', icon: '⚔️', label: act2Battles[1], desc: 'Act II Multi-Enemy Squad + Gold', next: ['f7_b', 'f7_c'] }
      ]
    },
    {
      floor: 7, act: 2,
      choices: [
        { id: 'f7_a', col: 0, xPct: 24, type: 'elite', icon: '👹', label: 'Act II Elite Bounty', desc: 'Fierce Underworld Elite — Relic + Big Gold!', next: ['f8_a', 'f8_b'] },
        { id: 'f7_b', col: 1, xPct: 52, type: 'campfire', icon: '🔥', label: 'Candlelight Forge', desc: 'Rest, Smith (+), or Enchant!', next: ['f8_a', 'f8_b', 'f8_c'] },
        { id: 'f7_c', col: 2, xPct: 77, type: 'treasure', icon: '🎁', label: 'Gilded Reliquary', desc: 'Claim a Rare Spire Relic + Gold!', next: ['f8_b', 'f8_c'] }
      ]
    },
    {
      floor: 8, act: 2,
      choices: [
        { id: 'f8_a', col: 0, xPct: 23, type: 'shop', icon: '💰', label: 'Black Market Bazaar', desc: 'Buy Cards, Relics & Recovery', next: ['f9_a', 'f9_b'] },
        { id: 'f8_b', col: 1, xPct: 50, type: 'battle', icon: '⚔️', label: act2Battles[2], desc: 'High Gold & Rare Draft', next: ['f9_a', 'f9_b'] },
        { id: 'f8_c', col: 2, xPct: 78, type: 'event', icon: '❓', label: 'High-Roller Booth', desc: 'High-stakes Mystery Event', next: ['f9_b'] }
      ]
    },
    {
      floor: 9, act: 2,
      choices: [
        { id: 'f9_a', col: 0, xPct: 33, type: 'campfire', icon: '🔥', label: 'Underworld Sanctuary', desc: 'Prepare for the Act II Boss!', next: ['f10_boss'] },
        { id: 'f9_b', col: 2, xPct: 67, type: 'campfire', icon: '🔥', label: 'Neon Velvet Forge', desc: 'Upgrade or Heal before Act II Boss!', next: ['f10_boss'] }
      ]
    },
    {
      floor: 10, act: 2,
      choices: [
        { id: 'f10_boss', col: 1, xPct: 50, type: 'boss', act: 2, bossId: b2.id, icon: b2.icon || '👑', label: `ACT II BOSS: ${b2.shortLabel || b2.name}`, desc: 'Defeat for Boss Relic, +50% Heal & enter Act III!', next: ['f11_a', 'f11_b', 'f11_c'] }
      ]
    },

    // === ACT III: CRIMSON COLOSSEUM (Floors 11–15) ===
    {
      floor: 11, act: 3,
      choices: [
        { id: 'f11_a', col: 0, xPct: 22, type: 'battle', icon: '⚔️', label: act3Battles[0], desc: 'Act III Colosseum Showdown!', next: ['f12_a', 'f12_b'] },
        { id: 'f11_b', col: 1, xPct: 51, type: 'event', icon: '❓', label: 'Colosseum Locker Room', desc: 'Wagers, Relics & Surprises', next: ['f12_a', 'f12_b', 'f12_c'] },
        { id: 'f11_c', col: 2, xPct: 79, type: 'battle', icon: '⚔️', label: act3Battles[1], desc: 'Act III Varied Encounter + Gold', next: ['f12_b', 'f12_c'] }
      ]
    },
    {
      floor: 12, act: 3,
      choices: [
        { id: 'f12_a', col: 0, xPct: 24, type: 'elite', icon: '👹', label: 'Act III Elite Arena', desc: 'Brutal Colosseum Elite — Relic + Rare Card!', next: ['f13_a', 'f13_b'] },
        { id: 'f12_b', col: 1, xPct: 52, type: 'treasure', icon: '🎁', label: 'Champion\'s Trophy Vault', desc: 'Free Relic & Upgraded Card Draft!', next: ['f13_a', 'f13_b', 'f13_c'] },
        { id: 'f12_c', col: 2, xPct: 77, type: 'shop', icon: '💰', label: 'Colosseum Armory', desc: 'Spend Run Gold on Power Upgrades', next: ['f13_b', 'f13_c'] }
      ]
    },
    {
      floor: 13, act: 3,
      choices: [
        { id: 'f13_a', col: 0, xPct: 21, type: 'battle', icon: '⚔️', label: act3Battles[2], desc: 'Act III Heavy Encounter + Draft', next: ['f14_a', 'f14_b'] },
        { id: 'f13_b', col: 1, xPct: 50, type: 'campfire', icon: '🔥', label: 'Torchlit Ring Rest', desc: 'Heal, Smith (+), or Enchant!', next: ['f14_a', 'f14_b', 'f14_c'] },
        { id: 'f13_c', col: 2, xPct: 79, type: 'elite', icon: '👹', label: 'Bonus Act III Elite', desc: 'Double Relic Hunter Path!', next: ['f14_b', 'f14_c'] }
      ]
    },
    {
      floor: 14, act: 3,
      choices: [
        { id: 'f14_a', col: 0, xPct: 25, type: 'shop', icon: '💰', label: 'Grand Arena Peddler', desc: 'Final Gear Before Act III Boss', next: ['f15_boss'] },
        { id: 'f14_b', col: 1, xPct: 51, type: 'campfire', icon: '🔥', label: 'Crimson Brazier', desc: 'Rest or Upgrade Before Act III Boss', next: ['f15_boss'] },
        { id: 'f14_c', col: 2, xPct: 76, type: 'campfire', icon: '🔥', label: 'Gladiator\'s Hearth', desc: 'Rest or Enchant Before Act III Boss', next: ['f15_boss'] }
      ]
    },
    {
      floor: 15, act: 3,
      choices: [
        { id: 'f15_boss', col: 1, xPct: 50, type: 'boss', act: 3, bossId: b3.id, icon: b3.icon || '👑', label: `ACT III BOSS: ${b3.shortLabel || b3.name}`, desc: 'Conquer to unlock Act IV — The Astral Heart!', next: ['f16_a', 'f16_b', 'f16_c'] }
      ]
    },

    // === ACT IV: ASTRAL HEART SUMMIT (Floors 16–20) ===
    {
      floor: 16, act: 4,
      choices: [
        { id: 'f16_a', col: 0, xPct: 23, type: 'battle', icon: '⚔️', label: act4Battles[0], desc: 'Act IV Celestial Gauntlet!', next: ['f17_a', 'f17_b'] },
        { id: 'f16_b', col: 1, xPct: 50, type: 'event', icon: '❓', label: 'Astral Mirror Shrine', desc: 'Cosmic Blessings Before Summit', next: ['f17_a', 'f17_b', 'f17_c'] },
        { id: 'f16_c', col: 2, xPct: 77, type: 'battle', icon: '⚔️', label: act4Battles[1], desc: 'Act IV Astral Battle + Rare Draft', next: ['f17_b', 'f17_c'] }
      ]
    },
    {
      floor: 17, act: 4,
      choices: [
        { id: 'f17_a', col: 0, xPct: 24, type: 'elite', icon: '👹', label: 'Act IV Heart Gatekeepers', desc: 'Legendary Elite Duo — Relic + Gold!', next: ['f18_a', 'f18_b'] },
        { id: 'f17_b', col: 1, xPct: 52, type: 'treasure', icon: '🎁', label: 'Celestial Reliquary', desc: 'Summit Treasure Relic + Gold!', next: ['f18_a', 'f18_b', 'f18_c'] },
        { id: 'f17_c', col: 2, xPct: 77, type: 'campfire', icon: '🔥', label: 'Starlight Campfire', desc: 'Heal, Smith (+), or Enchant!', next: ['f18_b', 'f18_c'] }
      ]
    },
    {
      floor: 18, act: 4,
      choices: [
        { id: 'f18_a', col: 0, xPct: 24, type: 'shop', icon: '💰', label: 'Celestial Grand Bazaar', desc: 'Spend Every Last Gold Coin!', next: ['f19_a', 'f19_b'] },
        { id: 'f18_b', col: 1, xPct: 51, type: 'battle', icon: '⚔️', label: act4Battles[2], desc: 'Final Summit Skirmish + Draft', next: ['f19_a', 'f19_b'] },
        { id: 'f18_c', col: 2, xPct: 78, type: 'event', icon: '❓', label: 'Nebula Crossroads', desc: 'Last Mystery Event of the Run', next: ['f19_b'] }
      ]
    },
    {
      floor: 19, act: 4,
      choices: [
        { id: 'f19_a', col: 0, xPct: 33, type: 'campfire', icon: '🔥', label: 'Summit Sanctuary', desc: 'Final Rest / Forge Before Floor 20!', next: ['f20_boss'] },
        { id: 'f19_b', col: 2, xPct: 67, type: 'campfire', icon: '🔥', label: 'Astral Heart Forge', desc: 'Final Upgrade / Enchant Before Floor 20!', next: ['f20_boss'] }
      ]
    },
    {
      floor: 20, act: 4,
      choices: [
        { id: 'f20_boss', col: 1, xPct: 50, type: 'boss', act: 4, bossId: b4.id, icon: b4.icon || '❤️‍🔥', label: `FINAL BOSS: ${b4.shortLabel || b4.name}`, desc: 'Conquer All 4 Acts for Grand Spire Glory & Massive Cash!', next: [] }
      ]
    }
  ];
}

export function getReachableSpireNodeIds(run) {
  if (!run || !Array.isArray(run.map)) return [];
  const floorObj = run.map[run.floor];
  if (!floorObj) return [];
  if (run.floor === 0 || !run.currentNodeId) {
    return floorObj.choices.map((c) => c.id);
  }
  const prevFloor = run.map[run.floor - 1];
  const prevNode = prevFloor?.choices?.find((c) => c.id === run.currentNodeId);
  if (prevNode && Array.isArray(prevNode.next) && prevNode.next.length) {
    const valid = new Set(floorObj.choices.map((c) => c.id));
    const filtered = prevNode.next.filter((id) => valid.has(id));
    if (filtered.length) return filtered;
  }
  return floorObj.choices.map((c) => c.id);
}

export function calcCombinedPartyMaxHp(party) {
  const members = Array.isArray(party) && party.length ? party : [{ heroClassId: 'tigreon' }];
  if (members.length === 1) {
    const h0 = getKawaiiHeroClass(members[0].heroClassId).maxHp || 76;
    return Math.round(h0 * 1.25);
  }
  const h0 = getKawaiiHeroClass(members[0].heroClassId).maxHp || 76;
  const h1 = getKawaiiHeroClass(members[1].heroClassId).maxHp || 76;
  // Unified Shared Party HP pool combines both heroes' tankiness (~132–162 HP for 2P Co-Op)
  const baseTwo = Math.round((h0 + h1) * 0.90);
  const extra = members.slice(2).reduce((sum, m) => sum + Math.round((getKawaiiHeroClass(m.heroClassId).maxHp || 76) * 0.32), 0);
  return baseTwo + extra;
}

export function syncSharedPartyPool(run) {
  if (!run) return run;
  const maxHp = Math.max(1, Math.round(run.partyMaxHp ?? run.maxHp ?? calcCombinedPartyMaxHp(run.party)));
  const hp = Math.max(0, Math.min(maxHp, Math.round(run.partyHp ?? run.hp ?? maxHp)));
  run.partyMaxHp = maxHp;
  run.maxHp = maxHp;
  run.partyHp = hp;
  run.hp = hp;
  let sharedBlock = 0;
  if (run.combat) {
    sharedBlock = Math.max(0, Math.round(run.combat.partyBlock ?? run.combat.block ?? 0));
    run.combat.partyBlock = sharedBlock;
    run.combat.block = sharedBlock;
    if (Array.isArray(run.combat.hands) && run.combat.hands.length > 0) {
      if (run.combat.sharedEnergyVer !== 2) {
        const sumE = run.combat.hands.reduce((acc, h) => acc + Math.max(0, Number(h?.energy ?? 0)), 0);
        const sumMax = run.combat.hands.reduce((acc, h) => acc + Math.max(1, Number(h?.maxEnergy ?? 3)), 0);
        run.combat.partyEnergy = sumE;
        run.combat.partyMaxEnergy = Math.min(16, Math.max(3, sumMax));
        run.combat.sharedEnergyVer = 2;
      }
      const pE = Math.max(0, Math.round(run.combat.partyEnergy ?? run.combat.energy ?? 0));
      const pMax = Math.max(1, Math.min(16, Math.round(run.combat.partyMaxEnergy ?? run.combat.maxEnergy ?? 6)));
      run.combat.partyEnergy = pE;
      run.combat.partyMaxEnergy = pMax;
      run.combat.energy = pE;
      run.combat.maxEnergy = pMax;
      run.combat.hands.forEach((h) => {
        if (!h) return;
        h.energy = pE;
        h.maxEnergy = pMax;
      });
    }
  }
  if (Array.isArray(run.party)) {
    run.party.forEach((m) => {
      if (!m) return;
      m.sharedPool = true;
      m.hp = hp;
      m.maxHp = maxHp;
      m.block = sharedBlock;
    });
  }
  return run;
}

function addPartyBlock(run, amount) {
  if (!run?.combat) return 0;
  const amt = Math.max(0, Math.round(amount || 0));
  if (amt <= 0) return 0;
  run.combat.partyBlock = Math.max(0, (run.combat.partyBlock ?? run.combat.block ?? 0) + amt);
  run.combat.block = run.combat.partyBlock;
  syncSharedPartyPool(run);
  return amt;
}

function healParty(run, amount) {
  if (!run) return 0;
  syncSharedPartyPool(run);
  const amt = Math.max(0, Math.round(amount || 0));
  if (amt <= 0) return 0;
  const before = run.partyHp;
  run.partyHp = Math.min(run.partyMaxHp, run.partyHp + amt);
  run.hp = run.partyHp;
  syncSharedPartyPool(run);
  return run.partyHp - before;
}

function damageParty(run, amount, { bypassBlock = false, minHp = 0 } = {}) {
  if (!run) return { blocked: 0, hpLost: 0 };
  syncSharedPartyPool(run);
  let incoming = Math.max(0, Math.round(amount || 0));
  let blocked = 0;
  if (!bypassBlock && run.combat && run.combat.partyBlock > 0) {
    blocked = Math.min(run.combat.partyBlock, incoming);
    run.combat.partyBlock -= blocked;
    run.combat.block = run.combat.partyBlock;
    incoming -= blocked;
  }
  const before = run.partyHp;
  run.partyHp = Math.max(minHp, run.partyHp - incoming);
  run.hp = run.partyHp;
  syncSharedPartyPool(run);
  return { blocked, hpLost: Math.max(0, before - run.partyHp) };
}

export function ensureSpireRunUpToDate(run) {
  if (!run) return run;
  // 1. Upgrade any pre-overhaul active run to Unified Shared Party HP & Block!
  if (run.sharedPoolVer !== 2) {
    const targetMax = calcCombinedPartyMaxHp(run.party);
    const oldMax = Math.max(1, Number(run.partyMaxHp ?? run.maxHp ?? targetMax));
    const oldHp = Math.max(0, Number(run.partyHp ?? run.hp ?? oldMax));
    if (oldMax < targetMax) {
      const ratio = Math.max(0, Math.min(1, oldHp / oldMax));
      run.partyMaxHp = targetMax;
      run.maxHp = targetMax;
      run.partyHp = Math.max(oldHp > 0 ? 1 : 0, Math.round(targetMax * ratio));
      run.hp = run.partyHp;
    }
    run.sharedPoolVer = 2;
  }
  // 2. Guarantee even existing active battles get the updated +20% Enemy HP (v4) & +75% Enemy Damage!
  if (run.combat && Array.isArray(run.combat.enemies)) {
    run.combat.enemies.forEach((foe) => {
      if (!foe) return;
      const ver = Number(foe.hpScaleVer) || 1;
      if (ver < 4) {
        const hpMult = ver < 3 ? 3.6 : 1.2;
        foe.maxHp = Math.max(1, Math.round((foe.maxHp || foe.hp || 40) * hpMult));
        foe.hp = foe.hp > 0 ? Math.max(1, Math.round(foe.hp * hpMult)) : 0;
        if (Array.isArray(foe.intents)) {
          foe.intents.forEach((it) => {
            if (it.val) it.val = Math.round(it.val * 1.75);
            if (it.dmg) it.dmg = Math.round(it.dmg * 1.75);
          });
        }
        foe.hpScaleVer = 4;
      }
    });
    if (!Array.isArray(run.combat.allyRecentActions)) run.combat.allyRecentActions = [];
  }
  if (!Array.isArray(run.recentAnimEvents)) run.recentAnimEvents = [];
  if (typeof run.animSeq !== 'number') run.animSeq = 0;
  // NEVER alter mid-run balance! Legacy saves without a snapshot stay locked to vanilla (v0).
  if (!run.balanceSnapshot || typeof run.balanceSnapshot !== 'object') {
    run.balanceSnapshot = { gameId: 'spire', patchVersion: 0, frozenAt: run.createdAt || Date.now(), enabled: false, cards: {}, relics: {}, enemies: {}, potions: {} };
  }
  if (!run.telemetry || typeof run.telemetry !== 'object') {
    run.telemetry = createSpireRunTracker(run);
  }
  syncSharedPartyPool(run);
  return run;
}

function recordSpireAnimEvent(run, payload) {
  if (!run) return null;
  if (!Array.isArray(run.recentAnimEvents)) run.recentAnimEvents = [];
  run.animSeq = (Number(run.animSeq) || 0) + 1;
  const ev = {
    seq: run.animSeq,
    ts: Date.now(),
    ...payload
  };
  run.recentAnimEvents.push(ev);
  if (run.recentAnimEvents.length > 24) {
    run.recentAnimEvents = run.recentAnimEvents.slice(-24);
  }
  return ev;
}

export function startNewSpireRun(state) {
  const sm = ensureSpireState(state);
  sm.runEpoch = Math.max((sm.runEpoch || 0) + 1, Date.now());
  state.spireRun = null;

  const prevRolledBySeat = Array.isArray(sm.lastRolledHeroIds) ? sm.lastRolledHeroIds : [];
  const nextRolledBySeat = [];
  const party = sm.partyConfig.map((seat, idx) => {
    const def = CHARACTERS.find((c) => c.id === seat.charId) || CHARACTERS[idx % CHARACTERS.length];
    let resolvedHeroId = seat.heroClassId || (idx === 0 ? 'tigreon' : 'ninja');
    if (resolvedHeroId === 'random') {
      const avoid = prevRolledBySeat[idx] || '';
      const pool = KAWAII_HERO_CLASSES.filter((h) => h.id !== avoid);
      const src = pool.length ? pool : KAWAII_HERO_CLASSES;
      resolvedHeroId = src[Math.floor(Math.random() * src.length)].id;
    }
    nextRolledBySeat[idx] = resolvedHeroId;
    const heroCls = getKawaiiHeroClass(resolvedHeroId);
    return {
      charId: def.id,
      heroClassId: heroCls.id,
      name: heroCls.name,
      short: heroCls.name,
      title: heroCls.title,
      icon: heroCls.icon,
      portrait: def.portrait,
      role: heroCls.role,
      control: seat.control,
      sharedPool: true
    };
  });
  sm.lastRolledHeroIds = nextRolledBySeat;

  const partySize = party.length;
  const trialId = getActiveTrialMode(state);
  const trial = getTrialConfig(trialId);
  const partyMaxHp = calcCombinedPartyMaxHp(party);
  const startingRelics = [partySize >= 2 ? 'duet_ring' : 'gold_pin'];
  // Duplicate hero in party = duplicate starting relic (fully stacks!)
  party.slice(0, 2).forEach((m) => {
    const r = getKawaiiHeroClass(m.heroClassId).relic;
    if (r) startingRelics.push(r.id);
  });
  if (state.conscienceLedger?.conscience >= 45) {
    startingRelics.push('clean_seal');
  }

  // Build deck with per-player ownership so P1 & P2 each draw their OWN Hero's cards into their OWN hand!
  const deck = [];
  const hasDualHands = partySize >= 2;
  party.slice(0, hasDualHands ? 2 : 1).forEach((m, seatIdx) => {
    const cls = getKawaiiHeroClass(m.heroClassId);
    (cls.spireCards || []).forEach((c) => {
      deck.push({ uid: uid('card'), cardId: c.id, upgraded: false, enchantment: null, ownerSeat: seatIdx });
    });
  });
  const baseCards = sm.customDeck.slice(0, hasDualHands ? 8 : 6);
  baseCards.forEach((cid, bi) => {
    deck.push({
      uid: uid('card'),
      cardId: cid,
      upgraded: false,
      enchantment: null,
      ownerSeat: hasDualHands ? bi % 2 : 0
    });
  });

  const runMap = buildSpireMap();
  // Freeze live auto-rebalance overrides & live Spire MMR difficulty scaling at NEW RUN start (never changes mid-run!)
  const balanceSnapshot = createSpireBalanceSnapshot();
  const spireComboKey = party.slice(0, 2).map((m) => m.heroClassId).filter(Boolean).join('+') || null;
  const spireMmrRec = getTaskMmrEntry(state, 'velvet_spire', null, null, { comboKey: spireComboKey });
  const spireMmr = Math.round(Number(spireMmrRec?.mmr || 1000));
  const mmrScale = getUniversalMmrDifficulty(spireMmr);
  state.spireRun = {
    id: uid('run'),
    createdAt: sm.runEpoch,
    startedWeek: state.week || 1,
    trialId,
    trialLabel: trial.label,
    spireMmr,
    mmrScale,
    sharedPoolVer: 2,
    balanceSnapshot,
    telemetry: null,
    party,
    partyHp: partyMaxHp,
    partyMaxHp,
    hp: partyMaxHp,
    maxHp: partyMaxHp,
    gold: 85 + partySize * 12,
    floor: 0,
    maxFloors: runMap.length,
    currentNodeId: null,
    visitedNodeIds: [],
    seenEncounterIds: [],
    seenEventIds: [],
    status: 'map', // 'map' | 'combat' | 'reward' | 'event' | 'campfire' | 'shop' | 'victory' | 'defeat'
    map: runMap,
    deck,
    relics: startingRelics,
    potions: ['pot_fire', 'pot_block', 'pot_heal'],
    combat: null,
    reward: null,
    activeEvent: null,
    shopStock: null,
    recentAnimEvents: [],
    animSeq: 0,
    conscienceNet: 0,
    heatNet: 0,
    studioCashEarned: 0,
    battlesWon: 0,
    cardsPlayed: 0,
    lastSummary: null
  };
  state.spireRun.telemetry = createSpireRunTracker(state.spireRun);
  syncSharedPartyPool(state.spireRun);

  sm.totalRuns += 1;
  logEvent(state, 'week', `🃏 Started Slay the Spire 2 Co-Op Run #${sm.totalRuns} (${party.map((p) => p.short).join(' + ')} · ${partyMaxHp} Shared Party HP)!`);
  saveState(state);
  return state.spireRun;
}

export function abandonSpireRun(state) {
  const sm = ensureSpireState(state);
  sm.runEpoch = Math.max((sm.runEpoch || 0) + 1, Date.now());
  if (!state.spireRun) {
    saveState(state);
    return;
  }
  if (!['victory', 'defeat'].includes(state.spireRun.status)) {
    finalizeSpireRun(state, false, 'Retreated from the Spire');
  } else {
    state.spireRun = null;
    saveState(state);
  }
}

export function clearFinishedSpireRun(state) {
  const sm = ensureSpireState(state);
  sm.runEpoch = Math.max((sm.runEpoch || 0) + 1, Date.now());
  state.spireRun = null;
  saveState(state);
}

// Instant Restart Run from Start Menu -> records partial progress & cleanly opens fresh Hero Select Lobby!
export function restartSpireToLobby(state) {
  const sm = ensureSpireState(state);
  sm.runEpoch = Math.max((sm.runEpoch || 0) + 1, Date.now());
  if (state.spireRun && !['victory', 'defeat'].includes(state.spireRun.status) && state.spireRun.floor > 0) {
    finalizeSpireRun(state, false, 'Restarted Run from Start Menu');
  }
  state.spireRun = null;
  saveState(state);
}

// =========================================================================
// ENTER MAP NODES (BATTLE, ELITE, BOSS, MORAL EVENT, CAMPFIRE, SHOP)
// =========================================================================
function hasRelic(run, relicId) {
  return (run?.relics || []).includes(relicId);
}

function countRelic(run, relicId) {
  return (run?.relics || []).filter((id) => id === relicId).length;
}

function buildHeroRewardDrafts(run, { forceUpgraded = false, upgChance = 0.2 } = {}) {
  const seatCount = run.party.length >= 2 ? 2 : 1;
  const univPool = SPIRE_CARDS.filter((card) => !isSpireStarterCard(card.id));
  const drafts = [];
  for (let sIdx = 0; sIdx < seatCount; sIdx++) {
    const m = run.party[sIdx];
    const cls = getKawaiiHeroClass(m?.heroClassId);
    const classPool = getClassSpireRewardCards(cls.id).filter((c) => !isSpireStarterCard(c.id));
    const chosen = shuffle(classPool).slice(0, 3);
    while (chosen.length < 3 && univPool.length) {
      const extra = shuffle(univPool).find((u) => !chosen.some((x) => x.id === u.id));
      if (!extra) break;
      chosen.push(extra);
    }
    const choices = chosen.map((card) => {
      const isUpg = Boolean(forceUpgraded || Math.random() < upgChance);
      trackSpireCardEvent(run, { cardId: card.id, upgraded: isUpg }, getRunCardDef(card.id, run), 'offered');
      return {
        cardId: card.id,
        upgraded: isUpg,
        seatIdx: sIdx
      };
    });
    drafts.push({
      seatIdx: sIdx,
      heroId: cls.id,
      heroName: cls.name,
      heroIcon: cls.icon,
      role: cls.role,
      accent: cls.badgeCol || cls.accent || '#fde047',
      claimed: false,
      choices
    });
  }
  return drafts;
}

function buildEnemyInstance(tpl, partySize, trialId, { startOffset = 0, hpJitter = true, act = 1, nodeType = 'battle', balanceSnapshot = null, mmrScale = null } = {}) {
  const trialMult = trialId === 'grandmaster' ? 1.24 : trialId === 'pro' ? 1.12 : 1.0;
  // Scale Spire enemies & bosses smoothly with your live Spire MMR (600 MMR Chill -> 1000 Standard -> 1800+ Master Ascension!)
  const mmrHpMult = Number(mmrScale?.enemyHpMult || 1.0);
  const mmrDmgMult = Number(mmrScale?.enemyDmgMult || 1.0);
  // Rebalanced for Simultaneous Dual Hands + Shared Party Mana across all 4 Acts!
  const squadHpMult = 1 + (partySize - 1) * 0.28;
  const sharedPoolDmgMult = partySize >= 2 ? 1.18 : 1.04;
  const squadDmgMult = sharedPoolDmgMult + Math.max(0, partySize - 2) * 0.08;
  const role = tpl.isBoss ? 'boss' : tpl.isElite ? 'elite' : (nodeType === 'boss' ? 'boss' : nodeType === 'elite' ? 'elite' : 'normal');
  const balanceVariant = getSpireEnemyVariantKey(act, role, trialId);
  const { hpMult: balHpMult, dmgMult: balDmgMult, rev: balRev, note: balNote } = getSpireEnemyBalanceMults(tpl.id, balanceVariant, balanceSnapshot);
  // Subtle ±7% HP variance on non-boss foes so every encounter feels alive & distinct!
  const variance = hpJitter && !tpl.isBoss ? (0.93 + Math.random() * 0.14) : 1.0;
  const maxHp = Math.max(12, Math.round(tpl.hp * squadHpMult * trialMult * mmrHpMult * variance * balHpMult));
  const intentList = Array.isArray(tpl.intents) && tpl.intents.length ? tpl.intents : [{ type: 'attack', val: 16, label: 'Strike' }];
  return {
    uid: uid('foe'),
    id: tpl.id,
    name: tpl.name,
    icon: tpl.icon,
    artStyle: tpl.artStyle || '',
    isElite: Boolean(tpl.isElite),
    isBoss: Boolean(tpl.isBoss),
    balanceVariant,
    balanceRev: balRev,
    balanceNote: balNote,
    hpScaleVer: 4,
    hp: maxHp,
    maxHp,
    block: 0,
    thorns: 0,
    str: 0,
    vuln: 0,
    weak: 0,
    poison: 0,
    doom: 0,
    intentIdx: Math.abs(Math.floor(startOffset)) % intentList.length,
    intents: intentList.map((it) => ({
      ...it,
      val: it.val ? Math.max(1, Math.round(it.val * squadDmgMult * trialMult * mmrDmgMult * balDmgMult)) : undefined,
      dmg: it.dmg ? Math.max(1, Math.round(it.dmg * squadDmgMult * trialMult * mmrDmgMult * balDmgMult)) : undefined
    }))
  };
}

function spawnEncounterFromTemplate(entry, partySize, trialId, ctx = {}) {
  if (!entry) return [];
  if (Array.isArray(entry.pack) && entry.pack.length > 0) {
    return entry.pack.map((sub, idx) =>
      buildEnemyInstance(sub, partySize, trialId, {
        ...ctx,
        // Stagger non-boss pack starting intents slightly for lively dynamic fights!
        startOffset: sub.isBoss ? 0 : (idx + Math.floor(Math.random() * 2)),
        hpJitter: !sub.isBoss
      })
    );
  }
  const offset = entry.isBoss ? 0 : Math.floor(Math.random() * Math.max(1, (entry.intents || []).length));
  return [buildEnemyInstance(entry, partySize, trialId, { ...ctx, startOffset: offset, hpJitter: !entry.isBoss })];
}

export function enterSpireNode(state, choiceId) {
  const run = state.spireRun;
  if (!run || run.status !== 'map') return { error: 'Not currently on the Spire map.' };
  ensureSpireRunUpToDate(run);
  const floorObj = run.map[run.floor];
  if (!floorObj) return { error: 'No more floors left.' };
  const reachable = getReachableSpireNodeIds(run);
  const pickedId = reachable.includes(choiceId) ? choiceId : reachable[0];
  const node = floorObj.choices.find((c) => c.id === pickedId) || floorObj.choices[0];
  if (!node) return { error: 'Node not found.' };

  if (!Array.isArray(run.visitedNodeIds)) run.visitedNodeIds = [];
  run.visitedNodeIds.push(node.id);
  run.currentNodeId = node.id;
  run.floor += 1;

  // Authentic Slay-the-Spire Treasure Chest Room -> Free Relic + Gold + Card Draft!
  if (node.type === 'treasure') {
    const goldWon = 65 + run.floor * 8;
    run.gold += goldWon;
    const owned = new Set(run.relics);
    const unownedPool = SPIRE_RELICS.filter((r) => !owned.has(r.id));
    const pool = unownedPool.length ? unownedPool : SPIRE_RELICS;
    let relicAwarded = null;
    if (pool.length) {
      relicAwarded = pool[Math.floor(Math.random() * pool.length)];
      run.relics.push(relicAwarded.id);
    }
    const heroDrafts = buildHeroRewardDrafts(run, { forceUpgraded: true });
    run.reward = {
      title: '🎁 VELVET TREASURE CHEST!',
      goldWon,
      relicId: relicAwarded?.id || null,
      heroDrafts,
      cardChoices: heroDrafts.flatMap((d) => d.choices).slice(0, 3)
    };
    run.status = 'reward';
    saveState(state);
    return { status: 'reward', run };
  }

  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const act = floorObj.act || Math.min(4, Math.floor((run.floor - 1) / 5) + 1);
    const liveParty = getActivePartyContext(state);
    const partySize = Math.max(run.party.length, liveParty?.teamSize || 1);
    if (!Array.isArray(run.seenEncounterIds)) run.seenEncounterIds = [];
    const encCtx = { act, nodeType: node.type, balanceSnapshot: run.balanceSnapshot, mmrScale: run.mmrScale || null };
    let enemies = [];
    if (node.type === 'boss') {
      const bPool = getSpireEnemyPool(act, 'boss');
      const bTpl = (node.bossId && bPool.find((x) => x.id === node.bossId)) || pickRand(bPool);
      enemies = spawnEncounterFromTemplate(bTpl, partySize, run.trialId, encCtx);
    } else if (node.type === 'elite') {
      const ePool = getSpireEnemyPool(act, 'elite');
      const freshE = ePool.filter((x) => !run.seenEncounterIds.includes(x.id));
      const pickedE = pickRand(freshE.length ? freshE : ePool);
      run.seenEncounterIds.push(pickedE.id);
      enemies = spawnEncounterFromTemplate(pickedE, partySize, run.trialId, encCtx);
      // Fair-Fight Multi-Device Party (>2 players): add extra sidekick to solo Elites!
      if (partySize >= 3 && enemies.length === 1) {
        const bPool = getSpireEnemyPool(act, 'battle').filter((x) => !x.pack);
        if (bPool.length) {
          const extraAdds = Math.min(2, partySize - 2);
          for (let ea = 0; ea < extraAdds; ea++) {
            const pickSidekick = pickRand(bPool);
            enemies.push(buildEnemyInstance({ ...pickSidekick, hp: Math.round(pickSidekick.hp * 0.52) }, 2, run.trialId, { ...encCtx, nodeType: 'battle', startOffset: ea + 1 }));
          }
        }
      }
    } else {
      const pool = getSpireEnemyPool(act, 'battle');
      const fresh = pool.filter((x) => !run.seenEncounterIds.includes(x.id));
      const picked = pickRand(fresh.length ? fresh : pool);
      run.seenEncounterIds.push(picked.id);
      enemies = spawnEncounterFromTemplate(picked, partySize, run.trialId, encCtx);
      // Fair-Fight Multi-Device Party (>2 players) or 4P Raid: add matching extra enemies!
      const extraAdds = partySize >= 3 ? Math.min(2, partySize - 2) : 0;
      if (extraAdds > 0 && enemies.length <= 2) {
        const soloPeers = pool.filter((x) => !x.pack && x.id !== picked.id);
        for (let ea = 0; ea < extraAdds && soloPeers.length; ea++) {
          const pickB = pickRand(soloPeers);
          enemies.push(buildEnemyInstance({ ...pickB, hp: Math.round(pickB.hp * 0.58) }, 2, run.trialId, { ...encCtx, startOffset: ea + 1 }));
        }
      }
    }

    // Give EVERY Spire enemy a real voiced Velvet & Spotlight cast character persona!
    const partyCharIds = new Set(run.party.map((p) => p.charId).filter(Boolean));
    const rivalPool = CHARACTERS.filter((c) => c && c.id !== 'freder' && !partyCharIds.has(c.id));
    const pickedRivals = getEvilRivalDuo('velvet_spire', [...partyCharIds][0] || 'graxdre');
    enemies.forEach((foe, idx) => {
      const charSrc =
        pickedRivals[idx] ||
        rivalPool[(Math.floor(Math.random() * Math.max(1, rivalPool.length)) + idx) % Math.max(1, rivalPool.length)] ||
        CHARACTERS[idx % CHARACTERS.length];
      if (!charSrc) return;
      const shortN = String(charSrc.name || 'Rival').split(' ')[0];
      foe.rivalCharId = charSrc.voiceCharId || charSrc.baseId || charSrc.id;
      foe.rivalName = charSrc.name;
      foe.rivalShort = shortN;
      foe.rivalFlag = charSrc.flag || '⚔️';
      foe.rivalPortrait = charSrc.portrait || '';
      foe.rivalChar = {
        id: foe.rivalCharId,
        voiceCharId: foe.rivalCharId,
        name: charSrc.name,
        flag: foe.rivalFlag,
        portrait: foe.rivalPortrait,
        country: charSrc.country || charSrc.origin || '',
        personality: charSrc.personality,
        dynamics: charSrc.dynamics
      };
      foe.origTitle = foe.name;
      foe.name = `${shortN} (${foe.name})`;
    });
    // Record versioned enemy encounter telemetry!
    enemies.forEach((foe) => trackSpireEnemyEncounter(run, foe, { act, nodeType: node.type, eventKind: 'start' }));

    const baseSeatEnergy = 3;
    const seatCount = partySize >= 2 ? 2 : 1;
    let startBlock =
      (countRelic(run, 'silk_knot') ? scaleRelic(run, 'silk_knot', 14 * countRelic(run, 'silk_knot')) : 0) +
      (countRelic(run, 'crimson_belt') ? scaleRelic(run, 'crimson_belt', 8 * countRelic(run, 'crimson_belt')) : 0) +
      (countRelic(run, 'ilonggo_charm') ? scaleRelic(run, 'ilonggo_charm', 18 * countRelic(run, 'ilonggo_charm')) : 0) +
      (countRelic(run, 'kh_pal_aegis') ? scaleRelic(run, 'kh_pal_aegis', 10 * countRelic(run, 'kh_pal_aegis')) : 0) +
      (countRelic(run, 'kh_tig_fearless') ? scaleRelic(run, 'kh_tig_fearless', 8 * countRelic(run, 'kh_tig_fearless')) : 0) +
      (countRelic(run, 'kh_titan_gauntlet') ? scaleRelic(run, 'kh_titan_gauntlet', 6 * countRelic(run, 'kh_titan_gauntlet')) : 0) +
      (countRelic(run, 'kh_dict_medal') ? scaleRelic(run, 'kh_dict_medal', 5 * countRelic(run, 'kh_dict_medal')) : 0) +
      (countRelic(run, 'kh_est_moon') ? scaleRelic(run, 'kh_est_moon', 5 * countRelic(run, 'kh_est_moon')) : 0);
    let startStr =
      (countRelic(run, 'gold_pin') ? scaleRelic(run, 'gold_pin', 2 * countRelic(run, 'gold_pin')) : 0) +
      (countRelic(run, 'crimson_belt') ? scaleRelic(run, 'crimson_belt', 3 * countRelic(run, 'crimson_belt')) : 0) +
      (countRelic(run, 'kh_orc_horn') ? scaleRelic(run, 'kh_orc_horn', 3 * countRelic(run, 'kh_orc_horn')) : 0) +
      (countRelic(run, 'kh_titan_gauntlet') ? scaleRelic(run, 'kh_titan_gauntlet', 2 * countRelic(run, 'kh_titan_gauntlet')) : 0) +
      (countRelic(run, 'kh_thor_mjolnir') ? scaleRelic(run, 'kh_thor_mjolnir', 2 * countRelic(run, 'kh_thor_mjolnir')) : 0) +
      (countRelic(run, 'kh_balm_axe') ? scaleRelic(run, 'kh_balm_axe', 2 * countRelic(run, 'kh_balm_axe')) : 0);
    const startOrbs = [];
    for (let i = 0; i < countRelic(run, 'kh_defect_core'); i++) startOrbs.push('lightning');
    for (let i = 0; i < countRelic(run, 'kh_thor_mjolnir'); i++) startOrbs.push('lightning');
    const startSummons = [];
    for (let i = 0; i < countRelic(run, 'kh_necro_skull'); i++) startSummons.push('💀 Skelly');
    for (let i = 0; i < countRelic(run, 'kh_beast_whistle'); i++) startSummons.push('🐺 Wolf');
    for (let i = 0; i < countRelic(run, 'kh_doom_mask'); i++) startSummons.push('🤖 Doombot');
    for (let i = 0; i < countRelic(run, 'kh_dw_egg'); i++) startSummons.push('🐉 Wyrm');
    for (let i = 0; i < countRelic(run, 'kh_zha_spawn'); i++) startSummons.push('👁️ Spawn');
    const ddSporeCount = countRelic(run, 'kh_ddruid_spore');
    if (ddSporeCount > 0) enemies.forEach((foe) => { foe.poison += 4 * ddSporeCount; });
    const pharCrowCount = countRelic(run, 'kh_phar_crow');
    if (pharCrowCount > 0) enemies.forEach((foe) => { foe.vuln += 2 * pharCrowCount; });
    const druidSeedCount = countRelic(run, 'kh_druid_seed');
    if (druidSeedCount > 0) { healParty(run, 4 * druidSeedCount); startBlock += 5 * druidSeedCount; }
    const estMoonCount = countRelic(run, 'kh_est_moon');
    if (estMoonCount > 0) healParty(run, 5 * estMoonCount);
    const raphWingsCount = countRelic(run, 'kh_raph_wings');
    if (raphWingsCount > 0) healParty(run, 4 * raphWingsCount);

    // Build dedicated simultaneous per-player hands sharing ONE Unified Party Mana Pool!
    const hands = [];
    const druidRampCount = countRelic(run, 'kh_druid_seed') + countRelic(run, 'kh_ddruid_spore');
    const sharedMaxEnergy = Math.min(
      16,
      baseSeatEnergy * seatCount + druidRampCount
    );
    const turn1ExtraEnergy =
      (hasRelic(run, 'duet_ring') && seatCount >= 2 ? countRelic(run, 'duet_ring') : 0) +
      countRelic(run, 'kh_gord_board') +
      countRelic(run, 'kh_val_wind') +
      countRelic(run, 'kh_freder_beanstalk');
    const startSharedEnergy = sharedMaxEnergy + turn1ExtraEnergy;

    for (let sIdx = 0; sIdx < seatCount; sIdx++) {
      const seatMember = run.party[sIdx];
      let seatCards = run.deck
        .filter((c, ci) => (typeof c.ownerSeat === 'number' ? c.ownerSeat === sIdx : (seatCount === 1 || ci % 2 === sIdx)))
        .map((c) => ({ ...c, uid: uid(`s${sIdx}c`), ownerSeat: sIdx }));
      // Guarantee each player always has a rich deck even on legacy saves
      if (seatCards.length < 5 && seatMember) {
        const clsCards = getKawaiiHeroClass(seatMember.heroClassId).spireCards || [];
        clsCards.forEach((cc) => seatCards.push({ uid: uid(`s${sIdx}c`), cardId: cc.id, upgraded: false, enchantment: null, ownerSeat: sIdx }));
      }
      const seatHand = {
        seatIdx: sIdx,
        name: seatMember?.short || `Player ${sIdx + 1}`,
        control: seatMember?.control || (sIdx === 0 ? 'p1' : 'p2'),
        energy: startSharedEnergy,
        maxEnergy: sharedMaxEnergy,
        drawPile: shuffle(seatCards),
        hand: [],
        discardPile: [],
        exhaustPile: [],
        endedTurn: false,
        cardsPlayedThisTurn: 0
      };
      const startDraw =
        5 +
        countRelic(run, 'conductor_baton') +
        countRelic(run, 'chrono_metronome') +
        (sIdx === 0 ? countRelic(run, 'kh_ninja_ring') * 2 : 0) +
        countRelic(run, 'kh_coder_coffee') +
        countRelic(run, 'kh_raph_wings') +
        (sIdx === 0 ? countRelic(run, 'kh_val_wind') * 2 : 0);
      drawCardsForSeat(seatHand, startDraw, run);
      hands.push(seatHand);
    }

    run.combat = {
      act,
      _balanceSnapshot: run.balanceSnapshot || null,
      nodeType: node.type,
      nodeLabel: node.label,
      turn: 1,
      activeSeat: 0,
      hands,
      sharedEnergyVer: 2,
      // Unified Shared Party Block & Shared Party Mana!
      partyBlock: startBlock,
      block: startBlock,
      partyEnergy: startSharedEnergy,
      partyMaxEnergy: sharedMaxEnergy,
      energy: startSharedEnergy,
      maxEnergy: sharedMaxEnergy,
      str: startStr,
      weak: 0,
      orbs: startOrbs,
      summons: startSummons,
      cardsPlayedThisTurn: 0,
      firstAttackUsed: false,
      firstCardMageBurnUsed: false,
      drawPile: hands[0].drawPile,
      hand: hands[0].hand,
      discardPile: hands[0].discardPile,
      exhaustPile: hands[0].exhaustPile,
      enemies,
      targetIdx: 0,
      allyRecentActions: [],
      log: [`⚔️ Floor ${run.floor}: ${node.label} — ${run.party.map((p) => p.short).join(' & ')} unite with ${run.partyHp}/${run.partyMaxHp} Shared Party HP!`]
    };
    syncSharedPartyPool(run);
    run.status = 'combat';
    saveState(state);
    try {
      if (node.type === 'boss') {
        announceTacticalCallout('spire_boss_alert', { cooldownMs: 10000 });
      } else {
        announceAiMatchStartFlirt({ gameTitle: `Floor ${run.floor} Spire`, force: true });
      }
    } catch {}
    if (enemies[0]?.rivalChar) {
      try {
        announceOpponentReaction({
          enemyObj: enemies[0].rivalChar,
          event: 'match_start',
          gameId: 'velvet_spire',
          force: true
        });
      } catch {}
    }
    if (enemies[1]?.rivalChar && enemies[1].rivalChar.id !== enemies[0]?.rivalChar?.id) {
      setTimeout(() => {
        try {
          if (state.spireRun?.status !== 'combat') return;
          announceOpponentReaction({
            enemyObj: enemies[1].rivalChar,
            event: 'match_start',
            gameId: 'velvet_spire',
            isSecondRival: true,
            force: true
          });
        } catch {}
      }, 150);
    }
    return { status: 'combat', run };
  }

  if (node.type === 'event') {
    if (!Array.isArray(run.seenEventIds)) run.seenEventIds = [];
    const freshEvents = SPIRE_MORAL_EVENTS.filter((e) => !run.seenEventIds.includes(e.id));
    const ev = pickRand(freshEvents.length ? freshEvents : SPIRE_MORAL_EVENTS);
    run.seenEventIds.push(ev.id);
    run.activeEvent = { ...ev, resolvedText: null };
    run.status = 'event';
    saveState(state);
    return { status: 'event', run };
  }

  if (node.type === 'campfire') {
    run.status = 'campfire';
    saveState(state);
    return { status: 'campfire', run };
  }

  if (node.type === 'shop') {
    // Differentiated Per-Hero Class Shop Shelves (ZERO starter cards!) + Universal Rare Shelf!
    const seatCount = run.party.length >= 2 ? 2 : 1;
    const shopCards = [];
    for (let sIdx = 0; sIdx < seatCount; sIdx++) {
      const m = run.party[sIdx];
      const cls = getKawaiiHeroClass(m?.heroClassId);
      const classPool = getClassSpireRewardCards(cls.id).filter((c) => !isSpireStarterCard(c.id));
      shuffle(classPool)
        .slice(0, 3)
        .forEach((c) => {
          shopCards.push({
            cardId: c.id,
            ownerSeat: sIdx,
            heroId: cls.id,
            heroName: cls.name,
            heroIcon: cls.icon,
            heroAccent: cls.badgeCol || cls.accent || '#fde047',
            price: c.rarity === 'rare' ? 88 : 58,
            bought: false
          });
        });
    }
    const univChoices = shuffle(SPIRE_CARDS.filter((c) => !isSpireStarterCard(c.id))).slice(0, 2);
    univChoices.forEach((c) => {
      shopCards.push({
        cardId: c.id,
        ownerSeat: null,
        heroId: 'universal',
        heroName: 'Universal',
        heroIcon: '✨',
        heroAccent: '#f0b85b',
        price: c.rarity === 'rare' ? 92 : c.rarity === 'uncommon' ? 62 : 44,
        bought: false
      });
    });
    const ownedRelics = new Set(run.relics);
    const unownedRelics = SPIRE_RELICS.filter((r) => !ownedRelics.has(r.id));
    const relicPool = unownedRelics.length ? unownedRelics : SPIRE_RELICS;
    const relicPick = shuffle(relicPool)[0] || null;
    const shopPotions = shuffle(SPIRE_POTIONS)
      .slice(0, 3)
      .map((p) => ({ potId: p.id, price: p.id === 'pot_energy' || p.id === 'pot_doom' ? 45 : 35, bought: false }));
    // Track shop card & relic offers for pick-rate telemetry!
    shopCards.forEach((sc) => {
      trackSpireCardEvent(run, { cardId: sc.cardId, upgraded: false }, getRunCardDef(sc.cardId, run), 'offered');
    });
    if (relicPick) trackSpireRelicEvent(run, relicPick, 'offered', 1);
    run.shopStock = {
      cards: shopCards,
      potions: shopPotions,
      relic: relicPick ? { relicId: relicPick.id, price: 115, bought: false } : null,
      enchantPrice: 60,
      enchantUsed: false,
      healPrice: 45,
      healUsed: false
    };
    run.status = 'shop';
    saveState(state);
    return { status: 'shop', run };
  }

  return { status: run.status, run };
}

// =========================================================================
// TURN-BASED DUAL-HAND CO-OP DECKBUILDER COMBAT (BOTH HANDS VISIBLE LIVE!)
// =========================================================================
function drawCardsForSeat(seatHand, count, run = null) {
  if (!seatHand) return;
  for (let i = 0; i < count; i++) {
    if (seatHand.drawPile.length === 0) {
      if (seatHand.discardPile.length === 0) break;
      seatHand.drawPile = shuffle(seatHand.discardPile);
      seatHand.discardPile = [];
    }
    const next = seatHand.drawPile.pop();
    if (next) {
      seatHand.hand.push(next);
      if (run) trackSpireCardEvent(run, next, getRunCardDef(next.cardId, run), 'drawn');
    }
  }
}

export function ensureCombatHands(run) {
  ensureSpireRunUpToDate(run);
  const c = run?.combat;
  if (!c) return [];
  if (Array.isArray(c.hands) && c.hands.length > 0) {
    c._balanceSnapshot = run.balanceSnapshot || c._balanceSnapshot || null;
    c.hands.forEach((sh) => sortSpireSeatHand(c, sh, c._balanceSnapshot));
    return c.hands;
  }
  // Smooth migration for any in-flight legacy single-hand combat save!
  const p1 = run.party?.[0];
  const s0 = {
    seatIdx: 0,
    name: p1?.short || 'Player 1',
    control: p1?.control || 'p1',
    energy: c.energy ?? 3,
    maxEnergy: c.maxEnergy ?? 3,
    drawPile: Array.isArray(c.drawPile) ? c.drawPile : [],
    hand: Array.isArray(c.hand) ? c.hand : [],
    discardPile: Array.isArray(c.discardPile) ? c.discardPile : [],
    exhaustPile: Array.isArray(c.exhaustPile) ? c.exhaustPile : [],
    endedTurn: false,
    cardsPlayedThisTurn: c.cardsPlayedThisTurn || 0
  };
  c.hands = [s0];
  if ((run.party?.length || 0) >= 2) {
    const p2 = run.party[1];
    const p2Cards = (getKawaiiHeroClass(p2.heroClassId).spireCards || []).map((cc) => ({
      uid: uid('s1c'), cardId: cc.id, upgraded: false, enchantment: null, ownerSeat: 1
    }));
    const s1 = {
      seatIdx: 1,
      name: p2?.short || 'Player 2',
      control: p2?.control || 'p2',
      energy: 3,
      maxEnergy: 3,
      drawPile: shuffle([...p2Cards, ...p2Cards.map((x) => ({ ...x, uid: uid('s1c') }))]),
      hand: [],
      discardPile: [],
      exhaustPile: [],
      endedTurn: false,
      cardsPlayedThisTurn: 0
    };
    drawCardsForSeat(s1, 4);
    c.hands.push(s1);
  }
  return c.hands;
}

export function getSpireShortTermRampGain(inst, balanceSnapshot = null) {
  if (!inst) return 0;
  const def = getSpireCardDef(inst.cardId, balanceSnapshot);
  if (!def) return 0;
  const eGain = inst.upgraded && def.upgEnergy ? def.upgEnergy : def.energy || 0;
  return Number(eGain) || 0;
}

export function sortSpireSeatHand(combat, seatHand, balanceSnapshot = null) {
  if (!combat || !seatHand || !Array.isArray(seatHand.hand) || seatHand.hand.length < 2) return seatHand?.hand || [];
  const sharedEnergy = Math.max(0, Math.round(combat.partyEnergy ?? seatHand.energy ?? 0));

  const getRank = (inst) => {
    const def = getSpireCardDef(inst.cardId, balanceSnapshot);
    const cost = Number(def?.cost ?? 0);
    const playable = cost <= sharedEnergy;
    const shortRamp = getSpireShortTermRampGain(inst, balanceSnapshot);
    if (playable && shortRamp > 0) {
      return { bucket: 1, prio: shortRamp - cost, gain: shortRamp, cost };
    }
    if (playable) {
      const tie = (def?.maxEnergy ? 3 : 0) + (def?.draw ? 2 : 0) + (def?.type === 'attack' ? 1 : 0);
      return { bucket: 2, prio: tie, gain: 0, cost };
    }
    const tie = def?.type === 'attack' ? 1 : 0;
    return { bucket: 3, prio: tie, gain: 0, cost };
  };

  seatHand.hand.sort((a, b) => {
    const ra = getRank(a);
    const rb = getRank(b);
    if (ra.bucket !== rb.bucket) return ra.bucket - rb.bucket;
    if (ra.bucket === 1) {
      if (rb.prio !== ra.prio) return rb.prio - ra.prio;
      if (rb.gain !== ra.gain) return rb.gain - ra.gain;
      if (ra.cost !== rb.cost) return ra.cost - rb.cost;
    } else {
      if (rb.cost !== ra.cost) return rb.cost - ra.cost;
      if (rb.prio !== ra.prio) return rb.prio - ra.prio;
    }
    const da = getSpireCardDef(a.cardId);
    const db = getSpireCardDef(b.cardId);
    const nm = String(da?.name || '').localeCompare(String(db?.name || ''));
    if (nm !== 0) return nm;
    return String(a.uid || '').localeCompare(String(b.uid || ''));
  });
  return seatHand.hand;
}

function syncLegacyCombatAliases(combat) {
  if (!combat || !Array.isArray(combat.hands) || !combat.hands[0]) return;
  const pE = Math.max(0, Math.round(combat.partyEnergy ?? combat.hands[0].energy ?? 0));
  const pMax = Math.max(1, Math.min(16, Math.round(combat.partyMaxEnergy ?? combat.hands[0].maxEnergy ?? 6)));
  combat.partyEnergy = pE;
  combat.partyMaxEnergy = pMax;
  combat.energy = pE;
  combat.maxEnergy = pMax;
  combat.hands.forEach((sh) => {
    if (!sh) return;
    sh.energy = pE;
    sh.maxEnergy = pMax;
    sortSpireSeatHand(combat, sh, combat._balanceSnapshot || null);
  });
  combat.hand = combat.hands[0].hand;
  combat.drawPile = combat.hands[0].drawPile;
  combat.discardPile = combat.hands[0].discardPile;
  combat.exhaustPile = combat.hands[0].exhaustPile;
}

function drawCards(combat, count, seatIdx = 0) {
  const seatHand = combat?.hands?.[seatIdx] || combat?.hands?.[0];
  if (seatHand) {
    drawCardsForSeat(seatHand, count);
    syncLegacyCombatAliases(combat);
    return;
  }
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    const next = combat.drawPile.pop();
    if (next) combat.hand.push(next);
  }
}

export function setSpireTarget(state, targetIdx) {
  const c = state.spireRun?.combat;
  if (!c) return;
  if (c.enemies[targetIdx] && c.enemies[targetIdx].hp > 0) {
    c.targetIdx = targetIdx;
    saveState(state);
  }
}

function getLivingTarget(combat) {
  if (combat.enemies[combat.targetIdx]?.hp > 0) return combat.enemies[combat.targetIdx];
  const aliveIdx = combat.enemies.findIndex((e) => e.hp > 0);
  if (aliveIdx >= 0) {
    combat.targetIdx = aliveIdx;
    return combat.enemies[aliveIdx];
  }
  return null;
}

function dealDamageToEnemy(enemy, rawDmg, run) {
  let dmg = Math.max(0, Math.round(rawDmg));
  if (enemy.vuln > 0) {
    // Knight's Shatter Crest relic amps Vulnerability damage (+75% with 1 Knight, +100% with 2 Knights!)
    const knightCrests = countRelic(run, 'kh_knight_blood');
    const vulnMult = 1.5 + knightCrests * 0.25;
    dmg = Math.round(dmg * vulnMult);
  }
  if (enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
  }
  const wasAlive = enemy.hp > 0;
  enemy.hp = Math.max(0, enemy.hp - dmg);
  if (wasAlive && (enemy.hp <= 0 || dmg >= 14)) {
    if (enemy.hp <= 0) {
      triggerSpireAllyReact(run, 'kill', { amount: dmg, force: true });
    } else if (dmg >= 14) {
      triggerSpireAllyReact(run, 'big_damage', { amount: dmg });
    }
    if (enemy.rivalChar) {
      try {
        announceOpponentReaction({
          enemyObj: enemy.rivalChar,
          event: enemy.hp <= 0 ? 'player_won' : 'took_big_dmg',
          amount: dmg,
          gameId: 'velvet_spire'
        });
      } catch {}
    }
  }
  return dmg;
}

export function playSpireCard(state, cardUid, { playedBy = null, seatIdx = null, isAiPlay = false, staggerIdx = 0 } = {}) {
  const run = state.spireRun;
  const c = run?.combat;
  // Self-heal status if combat object is live with living enemies
  if (run && c && run.status !== 'combat' && Array.isArray(c.enemies) && c.enemies.some((e) => e.hp > 0)) {
    run.status = 'combat';
  }
  if (!run || run.status !== 'combat' || !c) return { error: 'No active combat.' };

  const hands = ensureCombatHands(run);
  // Locate which seat owns this card, enforcing strict seat ownership when seatIdx is specified!
  let ownerSeatIdx = -1;
  let idx = -1;
  if (seatIdx !== null && seatIdx !== undefined) {
    const sh = hands[Number(seatIdx)];
    if (!sh) return { error: 'Invalid player hand.' };
    idx = sh.hand.findIndex((x) => x.uid === cardUid);
    if (idx < 0) return { error: 'You can only play cards from your own hand!' };
    ownerSeatIdx = sh.seatIdx;
  } else {
    for (let hi = 0; hi < hands.length; hi++) {
      const found = hands[hi].hand.findIndex((x) => x.uid === cardUid);
      if (found >= 0) {
        ownerSeatIdx = hands[hi].seatIdx;
        idx = found;
        break;
      }
    }
  }
  if (idx < 0 || ownerSeatIdx < 0) return { error: 'Card not in hand.' };

  const seatHand = hands[ownerSeatIdx];
  const inst = seatHand.hand[idx];
  const def = getRunCardDef(inst.cardId, run);
  const availPartyEnergy = c.partyEnergy ?? seatHand.energy ?? 0;
  if (availPartyEnergy < def.cost) return { error: `Party needs ${def.cost} Shared Mana (has ${availPartyEnergy})!` };

  c.partyEnergy = Math.max(0, availPartyEnergy - def.cost);
  syncLegacyCombatAliases(c);
  seatHand.endedTurn = false;
  seatHand.hand.splice(idx, 1);
  seatHand.cardsPlayedThisTurn = (seatHand.cardsPlayedThisTurn || 0) + 1;
  c.cardsPlayedThisTurn += 1;
  run.cardsPlayed += 1;

  const upg = Boolean(inst.upgraded);
  const ench = inst.enchantment ? getEnchantmentDef(inst.enchantment) : null;
  const alliesCount = run.party.length + (c.summons?.length || 0);
  const activeMember = run.party[ownerSeatIdx] || run.party[0];
  const activeHeroCls = getKawaiiHeroClass(activeMember?.heroClassId);
  const inferredAi = Boolean(isAiPlay || (typeof playedBy === 'string' && /^(🤖|🤝)/.test(playedBy)) || activeMember?.control === 'ai');
  const actorKind = inferredAi ? 'ally' : ownerSeatIdx === 1 ? 'p2' : 'you';
  const actorBadge =
    actorKind === 'ally'
      ? `🤝 ALLY: ${activeHeroCls.icon} ${activeMember?.short || activeHeroCls.name}`
      : actorKind === 'p2'
      ? `💎 P2: ${activeHeroCls.icon} ${activeMember?.short || activeHeroCls.name}`
      : `${run.party.length >= 2 ? '⭐ P1' : '⭐ YOU'}: ${activeHeroCls.icon} ${activeMember?.short || activeHeroCls.name}`;
  const actorName = playedBy || `P${ownerSeatIdx + 1} ${activeMember?.short || 'Hero'}`;
  const notes = [];
  const animChips = [];
  const livingBefore = c.enemies.filter((e) => e.hp > 0).length;
  const targetIdxBefore = getLivingTarget(c) ? c.targetIdx : 0;

  let totalDmgDealt = 0;
  let totalBlockGained = 0;
  let totalHealGained = 0;
  let totalPoisonApplied = 0;
  let totalDoomApplied = 0;
  let totalStrGained = 0;

  // Special Titanos INFINITY SNAP: slices 35% of EVERY living enemy HP!
  // Special Titanos INFINITY SNAP: slices 40% of EVERY living enemy HP!
  if (def.snapHalf) {
    let snapTotal = 0;
    c.enemies.forEach((foe) => {
      if (foe.hp > 0) {
        const cut = Math.max(22, Math.round(foe.hp * 0.40));
        foe.hp = Math.max(0, foe.hp - cut);
        snapTotal += cut;
      }
    });
    totalDmgDealt += snapTotal;
    notes.push(`✨ INFINITY SNAP (-${snapTotal} HP!)`);
    animChips.push({ kind: 'dmg', text: `✨ -${snapTotal} SNAP!` });
  }

  // Esmeral Shield Steal!
  const esmScarves = countRelic(run, 'kh_esm_scarf');
  if (def.stealBlock || (baseDmgCheck(def) && esmScarves > 0)) {
    let stolen = 0;
    c.enemies.forEach((foe) => {
      if (foe.hp > 0 && foe.block > 0) {
        stolen += foe.block;
        foe.block = 0;
      }
    });
    if (stolen > 0) {
      const totalSteal = stolen + esmScarves * 4;
      addPartyBlock(run, totalSteal);
      totalBlockGained += totalSteal;
      notes.push(`Steals +${totalSteal} Party Block`);
    }
  }

  // Track Vulnerability status BEFORE damage (for Knight Vulnerability synergy payoffs!)
  const preTarget = getLivingTarget(c);
  const targetWasVuln = Boolean(preTarget && preTarget.vuln > 0);
  const targetVulnStacks = preTarget?.vuln || 0;
  const anyEnemyVuln = c.enemies.some((foe) => foe.hp > 0 && foe.vuln > 0);

  // Knight Ruinous Verdict: Double Vulnerable on ALL living enemies BEFORE dealing AoE damage!
  if (def.doubleVuln) {
    let doubledAny = false;
    c.enemies.forEach((foe) => {
      if (foe.hp > 0) {
        foe.vuln = foe.vuln > 0 ? foe.vuln * 2 : 2;
        doubledAny = true;
      }
    });
    if (doubledAny) {
      notes.push('💥 2× VULNERABLE ALL!');
      animChips.push({ kind: 'debuff', text: '💥 2× VULN!' });
    }
  }

  // Calculate Attack Damage
  let baseDmg = upg && def.upgDmg ? def.upgDmg : def.dmg || 0;
  if (baseDmg > 0) {
    if (def.coopBonusDmg) baseDmg += def.coopBonusDmg * Math.max(0, alliesCount - 1);
    if (def.vulnBonusPerStack && targetVulnStacks > 0) {
      baseDmg += def.vulnBonusPerStack * targetVulnStacks;
    }
    if (ench?.bonusDmg) baseDmg += ench.bonusDmg;
    let perHit = baseDmg + c.str;
    if (def.ifVulnDoubleDmg && targetWasVuln) {
      perHit *= 2;
      notes.push('💥 2× SHATTER CRIT!');
      animChips.push({ kind: 'dmg', text: '💥 2× VULN CRIT!' });
    }
    if (!c.firstAttackUsed && (hasRelic(run, 'shadow_mask') || hasRelic(run, 'chrono_metronome'))) {
      perHit += countRelic(run, 'shadow_mask') * 8 + countRelic(run, 'chrono_metronome') * 10;
      c.firstAttackUsed = true;
    }
    if (c.weak > 0) perHit = Math.round(perHit * 0.75);
    const hits = def.hitsPerAlly ? alliesCount : 1;
    let thornsTaken = 0;

    if (def.aoe) {
      let totalDealt = 0;
      c.enemies.forEach((foe) => {
        if (foe.hp > 0) {
          const foeHit = def.ifVulnDoubleDmg && foe.vuln > 0 && !targetWasVuln ? perHit * 2 : perHit;
          totalDealt += dealDamageToEnemy(foe, foeHit, run);
          if (foe.thorns > 0) {
            damageParty(run, foe.thorns);
            thornsTaken += foe.thorns;
          }
        }
      });
      totalDmgDealt += totalDealt;
      notes.push(`hit ALL foes for ${totalDealt} dmg`);
    } else {
      let totalDealt = 0;
      for (let h = 0; h < hits; h++) {
        const tgt = getLivingTarget(c);
        if (!tgt) break;
        totalDealt += dealDamageToEnemy(tgt, perHit, run);
        if (tgt.thorns > 0) {
          damageParty(run, tgt.thorns);
          thornsTaken += tgt.thorns;
        }
      }
      totalDmgDealt += totalDealt;
      notes.push(`${hits > 1 ? `${hits}× combo for ` : ''}${totalDealt} dmg`);
    }
    if (thornsTaken > 0) {
      notes.push(`🌵 -${thornsTaken} Thorns`);
      animChips.push({ kind: 'dmg', text: `🌵 -${thornsTaken} THORNS` });
    }

    // Dreadlord Vampiric Aura relic: +3 Shared Party HP per copy on 12+ dmg attacks!
    const dreadAuras = countRelic(run, 'kh_dread_aura');
    if (totalDmgDealt >= 12 && dreadAuras > 0) {
      const h = healParty(run, 3 * dreadAuras);
      if (h > 0) {
        totalHealGained += h;
        notes.push(`+${3 * dreadAuras} Aura HP`);
      }
    }
  }

  // Knight Vulnerability Payoffs (Dropkick Mana/Draw, Aegis of Broken Armor Block/Str, Verdict Heal!)
  if (targetWasVuln) {
    if (def.ifVulnEnergy) {
      c.partyEnergy = (c.partyEnergy ?? c.energy ?? 0) + def.ifVulnEnergy;
      syncLegacyCombatAliases(c);
      notes.push(`💥 Vuln Bonus: +${def.ifVulnEnergy} Mana!`);
      animChips.push({ kind: 'buff', text: `⚡ +${def.ifVulnEnergy} MANA` });
    }
    if (def.ifVulnDraw) {
      drawCardsForSeat(seatHand, def.ifVulnDraw, run);
      notes.push(`💥 Vuln Bonus: Draw ${def.ifVulnDraw}!`);
      animChips.push({ kind: 'buff', text: `🃏 +${def.ifVulnDraw} DRAW` });
    }
  }
  if (anyEnemyVuln || def.doubleVuln) {
    if (def.ifAnyVulnBlock) {
      addPartyBlock(run, def.ifAnyVulnBlock);
      totalBlockGained += def.ifAnyVulnBlock;
      notes.push(`💥 Vuln Shield +${def.ifAnyVulnBlock}!`);
    }
    if (def.ifAnyVulnStr) {
      c.str += def.ifAnyVulnStr;
      totalStrGained += def.ifAnyVulnStr;
      notes.push(`💥 Vuln Fury +${def.ifAnyVulnStr} Str!`);
    }
    if (def.ifAnyVulnHeal) {
      const vh = healParty(run, def.ifAnyVulnHeal);
      totalHealGained += vh || def.ifAnyVulnHeal;
      notes.push(`💥 Vuln Heal +${def.ifAnyVulnHeal} HP!`);
    }
  }

  // Demonhunter Fel Warglaives relic: every 3rd card played deals +6 bonus Fel dmg per copy!
  const dhGlaives = countRelic(run, 'kh_dh_glaive');
  if (dhGlaives > 0 && c.cardsPlayedThisTurn % 3 === 0) {
    const tgt = getLivingTarget(c);
    if (tgt) {
      const felDmg = dealDamageToEnemy(tgt, 6 * dhGlaives, run);
      totalDmgDealt += felDmg;
      notes.push(`+${felDmg} Fel dmg`);
    }
  }

  // Odetta Lakeshore Ambience relic: every 3rd card triggers +8 AoE Musical Bounce per copy!
  const odeArias = countRelic(run, 'kh_ode_aria');
  if (odeArias > 0 && c.cardsPlayedThisTurn % 3 === 0) {
    let bounceTot = 0;
    c.enemies.forEach((foe) => {
      if (foe.hp > 0) bounceTot += dealDamageToEnemy(foe, 8 * odeArias, run);
    });
    if (bounceTot > 0) {
      totalDmgDealt += bounceTot;
      notes.push(`🦢 +${bounceTot} Aria Bounce`);
    }
  }

  // Elemental Mage Tri-Star Hat relic: first card each turn applies +4 Burn per copy!
  const mageHats = countRelic(run, 'kh_mage_hat');
  if (mageHats > 0 && !c.firstCardMageBurnUsed) {
    const tgt = getLivingTarget(c);
    if (tgt) {
      const burnAmt = 4 * mageHats;
      tgt.poison = (tgt.poison || 0) + burnAmt;
      totalPoisonApplied += burnAmt;
      c.firstCardMageBurnUsed = true;
      notes.push(`🔥 +${burnAmt} Burn`);
    }
  }

  // Block -> Unified Shared Party Block!
  let blockGain = upg && def.upgBlock ? def.upgBlock : def.block || 0;
  if (def.coopBonusBlock) blockGain += def.coopBonusBlock * Math.max(0, alliesCount - 1);
  if (ench?.bonusBlock) blockGain += ench.bonusBlock;
  if (ench?.bonusTeamBlock) blockGain += ench.bonusTeamBlock * Math.min(4, alliesCount);
  if (blockGain > 0) {
    addPartyBlock(run, blockGain);
    totalBlockGained += blockGain;
    notes.push(`+${blockGain} Party Block`);
  }

  // Muse Mirror relic: every 3rd card played -> +6 Shared Party Block per copy
  const mirrorCount = countRelic(run, 'muse_mirror');
  if (mirrorCount > 0 && c.cardsPlayedThisTurn % 3 === 0) {
    addPartyBlock(run, 6 * mirrorCount);
    totalBlockGained += 6 * mirrorCount;
    notes.push(`+${6 * mirrorCount} Mirror Block`);
  }

  // Heal -> Unified Shared Party HP!
  let healGain = upg && def.upgHeal ? def.upgHeal : def.heal || 0;
  if (def.id === 'ensemble_shieldwall') healGain += 4;
  if (healGain > 0) healGain += 3 * countRelic(run, 'kh_priest_chalice');
  if (def.type === 'shadow') healGain += 3 * countRelic(run, 'kh_spriest_eye');
  if (healGain > 0) {
    const healed = healParty(run, healGain);
    totalHealGained += healed || healGain;
    notes.push(`+${healGain} Party HP`);
  }

  // Self damage (forbidden shadow cards — bypasses block, never kills below 1 HP)
  if (def.selfDmg) {
    damageParty(run, def.selfDmg, { bypassBlock: true, minHp: 1 });
    notes.push(`-${def.selfDmg} Party HP`);
    const dkBlades = countRelic(run, 'kh_dk_blade');
    if (dkBlades > 0) {
      c.str += 2 * dkBlades;
      totalStrGained += 2 * dkBlades;
      notes.push(`+${2 * dkBlades} Runeblade Str`);
    }
  }

  // Strength / Buff
  let strGain = upg && def.upgStrength ? def.upgStrength : def.strength || 0;
  if (ench?.bonusStr && baseDmg === 0) strGain += ench.bonusStr;
  if (strGain > 0) {
    c.str += strGain;
    totalStrGained += strGain;
    notes.push(`+${strGain} Str`);
  }

  // Debuffs on Enemy
  const vulnAmt = upg && def.upgVuln ? def.upgVuln : def.vuln || 0;
  if (vulnAmt || def.weak) {
    const targets = def.aoe ? c.enemies.filter((e) => e.hp > 0) : [getLivingTarget(c)].filter(Boolean);
    targets.forEach((foe) => {
      if (vulnAmt) foe.vuln += vulnAmt;
      if (def.weak) foe.weak += def.weak;
    });
    if (vulnAmt) {
      notes.push(`+${vulnAmt} Vuln`);
      animChips.push({ kind: 'debuff', text: `💥 +${vulnAmt} VULN` });
    }
    if (def.weak) {
      notes.push(`+${def.weak} Weak`);
      animChips.push({ kind: 'debuff', text: `🌀 +${def.weak} WEAK` });
    }
  }

  // Poison / Burn stacks! (plus Ninja Blight Catalyst Poison multiplier!)
  if (def.doublePoison) {
    const tgt = getLivingTarget(c);
    if (tgt) {
      const mult = upg ? 3 : 2;
      const beforeP = tgt.poison || 6;
      tgt.poison = beforeP * mult;
      totalPoisonApplied += tgt.poison - beforeP;
      notes.push(`☠️ ${mult}× POISON (${tgt.poison})!`);
      animChips.push({ kind: 'poison', text: `☠️ ${mult}× POISON!` });
    }
  }
  const poisonAmt = upg && def.upgPoison ? def.upgPoison : def.poison || 0;
  if (poisonAmt > 0) {
    const bonusPsn = countRelic(run, 'kh_ninja_ring') * 2;
    const totalPsn = poisonAmt + bonusPsn;
    const targets = def.aoe ? c.enemies.filter((e) => e.hp > 0) : [getLivingTarget(c)].filter(Boolean);
    targets.forEach((foe) => {
      foe.poison = (foe.poison || 0) + totalPsn;
    });
    totalPoisonApplied += totalPsn;
    notes.push(`☠️ +${totalPsn} Poison`);
  }

  // Slay the Spire 2 Doom stacks (executes enemy at end of turn once Doom >= HP!)
  const doomAmt = upg && def.upgDoom ? def.upgDoom : def.doom || 0;
  if (doomAmt > 0) {
    const targets = def.aoe ? c.enemies.filter((e) => e.hp > 0) : [getLivingTarget(c)].filter(Boolean);
    targets.forEach((foe) => {
      foe.doom = (foe.doom || 0) + doomAmt;
    });
    totalDoomApplied += doomAmt;
    notes.push(`💀 +${doomAmt} Doom`);
  }

  // Defect / Thornir / Valen Elemental Lightning & Frost!
  if (def.orb) {
    if (!Array.isArray(c.orbs)) c.orbs = [];
    const orbQty = Math.max(1, def.orbCount || 1);
    for (let oi = 0; oi < orbQty; oi++) {
      if (c.orbs.length >= 6) c.orbs.shift();
      c.orbs.push(def.orb);
    }
    const orbLabel = def.orb === 'frost' ? `❄️ ${orbQty > 1 ? `${orbQty}× ` : ''}Frost` : `⚡ ${orbQty > 1 ? `${orbQty}× ` : ''}Lightning`;
    notes.push(orbLabel);
    animChips.push({ kind: 'buff', text: orbLabel });
  }

  // Necromancer / Beastmaster / Doom / Summoner / Dragon / Dictator / Zhaskor Minion Summons!
  if (def.summon) {
    if (!Array.isArray(c.summons)) c.summons = [];
    const sumQty = Math.max(1, def.summonCount || 1);
    for (let si = 0; si < sumQty; si++) {
      if (c.summons.length < 6) c.summons.push(def.summon);
    }
    notes.push(`+${sumQty > 1 ? `${sumQty}× ` : ''}${def.summon}`);
    animChips.push({ kind: 'buff', text: `+${sumQty > 1 ? `${sumQty}× ` : ''}${def.summon}` });
  }

  // Permanent Shared Max Mana Ramp (Druid & Dark Druid!) + Shared Mana Gain & Draw & Gold
  if (def.maxEnergy) {
    c.partyMaxEnergy = Math.min(16, (c.partyMaxEnergy ?? c.maxEnergy ?? 6) + def.maxEnergy);
    syncLegacyCombatAliases(c);
    notes.push(`🌱 +${def.maxEnergy} Shared Max Mana`);
    animChips.push({ kind: 'buff', text: `🌱 +${def.maxEnergy} MAX MANA` });
  }
  const eGain = (upg && def.upgEnergy ? def.upgEnergy : def.energy || 0);
  if (eGain) {
    c.partyEnergy = (c.partyEnergy ?? c.energy ?? 0) + eGain;
    syncLegacyCombatAliases(c);
    notes.push(`+${eGain} Shared Mana`);
    animChips.push({ kind: 'buff', text: `⚡ +${eGain} MANA` });
  }
  const drawN = (upg && def.upgDraw ? def.upgDraw : def.draw || 0) + (ench?.bonusDraw || 0);
  if (drawN > 0) {
    drawCardsForSeat(seatHand, drawN, run);
    notes.push(`Draw ${drawN}`);
    animChips.push({ kind: 'buff', text: `🃏 +${drawN} DRAW` });
  }
  const gGain = (def.goldGain || 0) + (ench?.bonusGold || 0);
  if (gGain > 0) {
    run.gold += gGain;
    notes.push(`+$${gGain} Gold`);
    animChips.push({ kind: 'buff', text: `💰 +$${gGain}` });
  }

  // Jeny the Bat Crimson Wing & Balmog Bloodthirst Axe relics: Heal on enemy kill (stacks per copy!)
  const livingAfter = c.enemies.filter((e) => e.hp > 0).length;
  if (livingAfter < livingBefore) {
    const slain = livingBefore - livingAfter;
    const killHealPerFoe = countRelic(run, 'kh_jeny_fang') * 5 + countRelic(run, 'kh_balm_axe') * 8;
    if (killHealPerFoe > 0) {
      const khAmt = slain * killHealPerFoe;
      healParty(run, khAmt);
      totalHealGained += khAmt;
      notes.push(`🩸 +${khAmt} Kill HP`);
    }
  }

  // Conscience & Legal Heat Impact (Clean Virtue vs Forbidden Shadow!)
  if (def.conscienceDelta || def.heatDelta) {
    run.conscienceNet += def.conscienceDelta || 0;
    run.heatNet += def.heatDelta || 0;
    adjustConscienceAndHeat(state, {
      conscienceDelta: def.conscienceDelta || 0,
      heatDelta: def.heatDelta || 0,
      reason: `🃏 Spire Card: ${def.name}`
    });
    if (def.conscienceDelta > 0) notes.push(`🕊️ +${def.conscienceDelta} Conscience`);
    if (def.conscienceDelta < 0) notes.push(`🕶️ ${def.conscienceDelta} Conscience / +${def.heatDelta || 0} Heat`);
  }

  // Build crisp floating impact chips for the slow non-blocking card animation!
  if (totalDmgDealt > 0 && !def.snapHalf) animChips.unshift({ kind: 'dmg', text: `⚔️ -${totalDmgDealt} DMG` });
  if (totalBlockGained > 0) animChips.push({ kind: 'block', text: `🛡️ +${totalBlockGained} BLK` });
  if (totalHealGained > 0) animChips.push({ kind: 'heal', text: `💖 +${totalHealGained} HP` });
  if (totalPoisonApplied > 0) animChips.push({ kind: 'poison', text: `☠️ +${totalPoisonApplied} PSN` });
  if (totalDoomApplied > 0) animChips.push({ kind: 'doom', text: `💀 +${totalDoomApplied} DOOM` });
  if (totalStrGained > 0) animChips.push({ kind: 'power', text: `🔥 +${totalStrGained} STR` });

  const targetKind =
    totalDmgDealt > 0 || totalPoisonApplied > 0 || totalDoomApplied > 0 || def.vuln || def.weak
      ? (def.aoe ? 'all_enemies' : 'enemy')
      : 'party';

  recordSpireAnimEvent(run, {
    kind: 'card',
    actorKind,
    actorBadge,
    actorName,
    actorIcon: activeHeroCls.icon,
    heroClassId: activeHeroCls.id,
    seatIdx: ownerSeatIdx,
    cardId: def.id,
    cardName: `${def.name}${upg ? '+' : ''}`,
    cardType: def.type,
    cardIcon: def.icon,
    cost: def.cost,
    upgraded: upg,
    enchantment: inst.enchantment || null,
    targetKind,
    targetIdx: targetIdxBefore,
    dmgDealt: totalDmgDealt,
    blockGained: totalBlockGained,
    healGained: totalHealGained,
    poisonApplied: totalPoisonApplied,
    doomApplied: totalDoomApplied,
    strGained: totalStrGained,
    chips: animChips.slice(0, 3),
    staggerIdx: Number(staggerIdx) || 0
  });

  if (actorKind === 'ally') {
    if (!Array.isArray(c.allyRecentActions)) c.allyRecentActions = [];
    c.allyRecentActions.push({
      actorName: activeMember?.short || activeHeroCls.name,
      actorIcon: activeHeroCls.icon,
      heroClassId: activeHeroCls.id,
      cardId: def.id,
      cardName: `${def.name}${upg ? '+' : ''}`,
      cardType: def.type,
      cardIcon: def.icon,
      summary: notes.slice(0, 2).join(', ') || def.name,
      chips: animChips.slice(0, 2)
    });
    if (c.allyRecentActions.length > 5) c.allyRecentActions = c.allyRecentActions.slice(-5);
  }

  // Record versioned card play & impact telemetry!
  trackSpireCardEvent(run, inst, def, 'played', {
    dmg: totalDmgDealt,
    block: totalBlockGained,
    heal: totalHealGained
  });

  // Move played card to Exhaust or Discard of the playing seat!
  if (def.exhaust || def.type === 'power') seatHand.exhaustPile.push(inst);
  else seatHand.discardPile.push(inst);
  // 🌱 Freder Seric's Up the Beanstalk Relic: Draw +1 card whenever a 2+ Cost card is played!
  const beanRelicCnt = countRelic(run, 'kh_freder_beanstalk');
  if (beanRelicCnt > 0 && (def.cost || 0) >= 2) {
    drawFromSeat(seatHand, beanRelicCnt, run);
    notes.push(`🌱 Beanstalk +${beanRelicCnt} Draw`);
  }
  syncLegacyCombatAliases(c);
  syncSharedPartyPool(run);

  c.log.unshift(`${def.icon} ${actorName} played ${def.name}${upg ? '+' : ''} (${notes.join(', ')})`);
  c.log = c.log.slice(0, 14);

  // Check if all enemies defeated!
  if (c.enemies.every((e) => e.hp <= 0)) {
    handleCombatVictory(state);
    return { victory: true, run, cardDef: def, seatIdx: ownerSeatIdx };
  }
  if (run.partyHp <= 0) {
    (c.enemies || []).forEach((e) => {
      if (e && e.hp > 0) trackSpireEnemyEncounter(run, e, { act: c.act, nodeType: c.nodeType, eventKind: 'loss', turns: c.turn });
    });
    finalizeSpireRun(state, false, `Defeated by Thorns on Floor ${run.floor}`);
    return { defeat: true, run, cardDef: def, seatIdx: ownerSeatIdx };
  }

  saveState(state);
  return { ok: true, run, cardDef: def, seatIdx: ownerSeatIdx };
}

// Smart AI Auto-Play of a specific seat's Hand (or all hands if seatIdx === null!)
export function aiPlayCurrentHand(state, { seatIdx = null, actorLabel = null, isAllyTurn = true, startStagger = 0 } = {}) {
  const run = state.spireRun;
  const c = run?.combat;
  if (!run || run.status !== 'combat' || !c) return { error: 'No active combat.' };

  const hands = ensureCombatHands(run);
  const targets = seatIdx !== null && seatIdx !== undefined ? [hands[Number(seatIdx)]].filter(Boolean) : hands;
  const incoming = estimateIncomingDamage(c);
  let playedCount = 0;

  for (const seatHand of targets) {
    const member = run.party[seatHand.seatIdx];
    const label = actorLabel || `🤝 ${member?.short || `P${seatHand.seatIdx + 1}`} Ally`;
    for (let guard = 0; guard < 10; guard++) {
      if (run.status !== 'combat') break;
      const playable = seatHand.hand.filter((inst) => getRunCardDef(inst.cardId, run).cost <= (c.partyEnergy ?? seatHand.energy ?? 0));
      if (!playable.length) break;

      const needBlock = incoming > c.partyBlock;
      const needHeal = run.partyHp < run.partyMaxHp * 0.72;
      playable.sort((a, b) => scoreCardForAi(b, { needBlock, needHeal, run }) - scoreCardForAi(a, { needBlock, needHeal, run }));

      const best = playable[0];
      const res = playSpireCard(state, best.uid, {
        seatIdx: seatHand.seatIdx,
        playedBy: label,
        isAiPlay: isAllyTurn,
        staggerIdx: startStagger + playedCount
      });
      if (res.error) break;
      playedCount += 1;
      if (res.victory) return { playedCount, victory: true, run };
    }
  }

  saveState(state);
  return { playedCount, run };
}

function scoreCardForAi(inst, { needBlock, needHeal, run }) {
  const def = getRunCardDef(inst.cardId, run);
  let s = 10;
  if (def.cost === 0) s += 30;
  if (def.type === 'power') s += 26;
  if (needHeal && def.heal) s += 32;
  if (needBlock && def.block) s += 24 + def.block;
  if (!needBlock && def.dmg) s += 20 + def.dmg;
  if (def.coopBonusDmg && run.party.length >= 2) s += 14;
  if (def.vuln || def.weak) s += 16;
  return s;
}

function estimateIncomingDamage(combat) {
  let total = 0;
  combat.enemies.forEach((foe) => {
    if (foe.hp <= 0) return;
    const it = foe.intents[foe.intentIdx % foe.intents.length];
    const base = it.val || it.dmg || 0;
    const hits = Math.max(1, it.hits || 1);
    if (base > 0) {
      let d = base + foe.str;
      if (foe.weak > 0) d = Math.round(d * 0.75);
      total += d * hits;
    }
  });
  return total;
}

// Drink a Slay-the-Spire-2 Belt Potion mid-combat!
export function useSpirePotion(state, potIdx = 0) {
  const run = state.spireRun;
  const c = run?.combat;
  if (!run || run.status !== 'combat' || !c || !Array.isArray(run.potions)) return { error: 'No active combat.' };
  ensureSpireRunUpToDate(run);
  const idx = Number(potIdx);
  const potId = run.potions[idx];
  if (!potId) return { error: 'Potion slot empty.' };
  const pot = getSpirePotionDef(potId);
  const { delta: potDelta } = getSpirePotionPowerDelta(potId, run.balanceSnapshot);
  run.potions.splice(idx, 1);
  trackSpirePotionEvent(run, pot, 'used');

  const tgt = getLivingTarget(c);
  const targetIdx = tgt ? c.targetIdx : 0;
  let targetKind = 'party';
  const chips = [];
  if (potId === 'pot_fire' && tgt) {
    const dealt = dealDamageToEnemy(tgt, Math.max(8, 32 + potDelta), run);
    targetKind = 'enemy';
    chips.push({ kind: 'dmg', text: `🔥 -${dealt} DMG` });
    c.log.unshift(`🔥 Drank Fire Potion — blasted ${tgt.name} for ${dealt} dmg!`);
  } else if (potId === 'pot_block') {
    const blkVal = Math.max(8, 22 + potDelta);
    addPartyBlock(run, blkVal);
    chips.push({ kind: 'block', text: `🛡️ +${blkVal} BLK` });
    c.log.unshift(`🛡️ Drank Aegis Potion (+${blkVal} Shared Party Block)!`);
  } else if (potId === 'pot_heal') {
    const healVal = Math.max(8, 28 + potDelta);
    healParty(run, healVal);
    chips.push({ kind: 'heal', text: `💖 +${healVal} HP` });
    c.log.unshift(`💚 Drank Fairy Dew (+${healVal} Shared Party HP)!`);
  } else if (potId === 'pot_poison' && tgt) {
    const psnVal = Math.max(4, 12 + potDelta);
    tgt.poison = (tgt.poison || 0) + psnVal;
    targetKind = 'enemy';
    chips.push({ kind: 'poison', text: `☠️ +${psnVal} PSN` });
    c.log.unshift(`☠️ Threw Venom Flask (+${psnVal} Poison on ${tgt.name})!`);
  } else if (potId === 'pot_doom' && tgt) {
    const doomVal = Math.max(8, 18 + potDelta);
    tgt.doom = (tgt.doom || 0) + doomVal;
    targetKind = 'enemy';
    chips.push({ kind: 'doom', text: `💀 +${doomVal} DOOM` });
    c.log.unshift(`💀 Threw Doom Vial (+${doomVal} Doom on ${tgt.name} — executes at ≥ HP)!`);
  } else if (potId === 'pot_energy') {
    const hands = ensureCombatHands(run);
    c.partyEnergy = (c.partyEnergy ?? c.energy ?? 0) + 3;
    hands.forEach((sh) => {
      drawCardsForSeat(sh, 1, run);
    });
    syncLegacyCombatAliases(c);
    chips.push({ kind: 'buff', text: '⚡ +3 SHARED MANA · +1 DRAW' });
    c.log.unshift(`⚡ Drank Starlight Elixir (+3 Shared Party Mana & Draw 1 for each Hero)!`);
  }

  recordSpireAnimEvent(run, {
    kind: 'potion',
    actorKind: 'you',
    actorBadge: `🧪 POTION`,
    actorName: pot.name,
    actorIcon: pot.icon,
    cardId: pot.id,
    cardName: pot.name,
    cardType: targetKind === 'enemy' ? 'attack' : 'skill',
    cardIcon: pot.icon,
    cost: 0,
    targetKind,
    targetIdx,
    chips,
    staggerIdx: 0
  });

  if (c.enemies.every((e) => e.hp <= 0)) {
    handleCombatVictory(state);
    return { victory: true, run, pot };
  }
  syncSharedPartyPool(run);
  saveState(state);
  return { ok: true, run, pot };
}

function baseDmgCheck(def) {
  return Boolean(def?.dmg || def?.upgDmg);
}

export function hasAnyPlayableSpireCard(run, { isXboxSolo = false } = {}) {
  const c = run?.combat;
  if (!run || run.status !== 'combat' || !c) return true;
  if (!Array.isArray(c.enemies) || !c.enemies.some((e) => e.hp > 0)) return true;
  const hands = ensureCombatHands(run);
  if (!hands.length) return true;
  const sharedEnergy = Math.max(0, Math.round(c.partyEnergy ?? c.energy ?? hands[0]?.energy ?? 0));
  const playableHands = [hands[0]];
  const seat2 = run.party?.[1];
  if (hands[1] && seat2?.control === 'p2' && !isXboxSolo) {
    playableHands.push(hands[1]);
  }
  return playableHands.some((sh) =>
    (sh?.hand || []).some((inst) => (getRunCardDef(inst.cardId, run)?.cost ?? 99) <= sharedEnergy)
  );
}

// End Turn -> Simultaneous Dual-Hand Ready Sync (2 Human Controllers wait for both; Solo/AI auto-plays P2's hand!)
export function endSpireTurn(state, { seatIdx = null, p2IsHumanActive = false, forceBoth = false } = {}) {
  const run = state.spireRun;
  const c = run?.combat;
  if (!run || run.status !== 'combat' || !c) return { error: 'No active combat.' };

  const hands = ensureCombatHands(run);
  const hasTwoHands = hands.length >= 2;
  const seat2 = run.party[1];
  const waitForTwoHumans = hasTwoHands && !forceBoth && seat2?.control === 'p2' && p2IsHumanActive;

  if (waitForTwoHumans && seatIdx !== null && seatIdx !== undefined) {
    const myHand = hands[Number(seatIdx)];
    if (myHand) {
      myHand.endedTurn = !myHand.endedTurn;
      const otherHand = hands[seatIdx === 0 ? 1 : 0];
      if (!myHand.endedTurn || !otherHand?.endedTurn) {
        c.log.unshift(
          myHand.endedTurn
            ? `✅ P${myHand.seatIdx + 1} (${myHand.name}) is READY — waiting for P${otherHand.seatIdx + 1} (${otherHand.name}) to End Turn!`
            : `↩️ P${myHand.seatIdx + 1} (${myHand.name}) cancelled End Turn.`
        );
        c.log = c.log.slice(0, 14);
        saveState(state);
        return { ok: true, waitingForPartner: true, readySeat: myHand.seatIdx, run };
      }
    }
  }

  // Fresh ally action feed for this turn!
  c.allyRecentActions = [];
  let allyStagger = 0;

  // Real-time AI Coaching: catch ending turn with unspent Energy + playable Block/cards!
  try {
    const p1Hand = hands[0]?.hand || [];
    const curE = Number(c.partyEnergy ?? c.energy ?? 0);
    const incNow = estimateIncomingDamage(c);
    const missingBlkNow = Math.max(0, incNow - (c.partyBlock || 0));
    const hasPlayableBlock = p1Hand.some((inst) => {
      const def = getRunCardDef(inst.cardId, run);
      return def && (def.block || 0) > 0 && (def.cost ?? 1) <= curE;
    });
    const hasAnyPlayable = p1Hand.some((inst) => {
      const def = getRunCardDef(inst.cardId, run);
      return def && (def.cost ?? 1) <= curE && def.type !== 'curse' && def.type !== 'status';
    });
    if (missingBlkNow >= 12 && hasPlayableBlock) {
      announceCoachTip('coach_spire_unblocked_hit', { cooldownMs: 18000 });
    } else if (curE >= 1 && hasAnyPlayable && hands.length === 1) {
      announceCoachTip('coach_spire_unspent_energy', { detail: `${curE} Energy`, cooldownMs: 18000 });
    }
  } catch {}

  // If Seat 2 is AI-controlled (or playing Solo with 1 Xbox controller!), AI automatically plays P2's visible hand!
  if (hasTwoHands && !waitForTwoHumans) {
    const aiP2Res = aiPlayCurrentHand(state, {
      seatIdx: 1,
      actorLabel: `🤝 ${seat2?.short || 'Ally'}`,
      isAllyTurn: true,
      startStagger: allyStagger
    });
    allyStagger += aiP2Res?.playedCount || 0;
    if (aiP2Res?.victory || run.status !== 'combat') {
      return { victory: true, run };
    }
  }

  // 1. Additional Raid AI Allies (Seats 3–8 in 4P/8P Raid!) take their Co-Op signature moves!
  const aiAllies = run.party.filter((m, idx) => idx >= hands.length && m.control === 'ai');
  const incoming = estimateIncomingDamage(c);

  for (const ally of aiAllies) {
    if (c.enemies.every((e) => e.hp <= 0)) break;
    const tgt = getLivingTarget(c);
    if (!tgt) break;
    const targetIdx = c.targetIdx;
    const cls = getKawaiiHeroClass(ally.heroClassId);
    const act = cls.aiAction || { kind: 'attack_block', dmg: 6, block: 5, label: 'Co-Op Strike' };
    const allyChips = [];
    let allyCardType = 'coop';
    let allyTargetKind = 'enemy';
    let summary = act.label;

    if (act.kind === 'heal_block' || run.partyHp < run.partyMaxHp * 0.45) {
      const hAmt = act.heal || 8;
      const bAmt = act.block || 6;
      healParty(run, hAmt);
      addPartyBlock(run, bAmt);
      allyCardType = 'virtue';
      allyTargetKind = 'party';
      allyChips.push({ kind: 'heal', text: `💖 +${hAmt} HP` }, { kind: 'block', text: `🛡️ +${bAmt} BLK` });
      summary = `+${hAmt} HP, +${bAmt} Block`;
      c.log.unshift(`${cls.icon} ${ally.short} casts ${act.label} (+${hAmt} Party HP, +${bAmt} Party Block)!`);
    } else if (act.kind === 'poison') {
      const pAmt = act.poison || 5;
      tgt.poison = (tgt.poison || 0) + pAmt;
      const d = dealDamageToEnemy(tgt, (act.dmg || 5) + Math.floor(c.str * 0.4), run);
      allyCardType = 'skill';
      allyChips.push({ kind: 'dmg', text: `⚔️ -${d} DMG` }, { kind: 'poison', text: `☠️ +${pAmt} PSN` });
      summary = `${d} dmg, +${pAmt} Poison`;
      c.log.unshift(`${cls.icon} ${ally.short} throws ${act.label} (${d} dmg, +${pAmt} ☠️ Poison)!`);
    } else if (act.kind === 'attack_vuln') {
      const vAmt = act.vuln || 2;
      tgt.vuln = (tgt.vuln || 0) + vAmt;
      const d = dealDamageToEnemy(tgt, (act.dmg || 7) + Math.floor(c.str * 0.5), run);
      if (act.block) addPartyBlock(run, act.block);
      allyCardType = 'attack';
      allyChips.push({ kind: 'dmg', text: `⚔️ -${d} DMG` }, { kind: 'debuff', text: `💥 +${vAmt} VULN` });
      summary = `${d} dmg & +${vAmt} Vuln`;
      c.log.unshift(`${cls.icon} ${ally.short} shatters armor with ${act.label} (${d} dmg & +${vAmt} 💥 Vuln)!`);
    } else if (act.kind === 'orb') {
      if (!Array.isArray(c.orbs)) c.orbs = [];
      if (c.orbs.length < 6) c.orbs.push(act.orb || 'lightning');
      const d = dealDamageToEnemy(tgt, act.dmg || 7, run);
      allyCardType = 'skill';
      allyChips.push({ kind: 'dmg', text: `⚔️ -${d} DMG` }, { kind: 'buff', text: '⚡ LIGHTNING' });
      summary = `${d} dmg & Lightning`;
      c.log.unshift(`${cls.icon} ${ally.short} triggers ${act.label} (${d} dmg & ⚡ Lightning)!`);
    } else if (act.kind === 'summon') {
      if (!Array.isArray(c.summons)) c.summons = [];
      if (c.summons.length < 4) c.summons.push(act.summon || '🐺 Wolf');
      const d = dealDamageToEnemy(tgt, act.dmg || 7, run);
      allyCardType = 'coop';
      allyChips.push({ kind: 'dmg', text: `⚔️ -${d} DMG` }, { kind: 'buff', text: `+${act.summon || '🐺'}` });
      summary = `${d} dmg & +${act.summon}`;
      c.log.unshift(`${cls.icon} ${ally.short} uses ${act.label} (${d} dmg & +${act.summon})!`);
    } else if (act.kind === 'drain') {
      const d = dealDamageToEnemy(tgt, (act.dmg || 9) + Math.floor(c.str * 0.5), run);
      const hAmt = act.heal || 5;
      healParty(run, hAmt);
      allyCardType = 'shadow';
      allyChips.push({ kind: 'dmg', text: `⚔️ -${d} DMG` }, { kind: 'heal', text: `💖 +${hAmt} HP` });
      summary = `${d} dmg & +${hAmt} HP`;
      c.log.unshift(`${cls.icon} ${ally.short} lands ${act.label} (${d} dmg & +${hAmt} Party HP)!`);
    } else if (act.kind === 'block_big' || incoming > c.partyBlock + 4) {
      const blk = act.block || 10;
      addPartyBlock(run, blk);
      const d = act.dmg ? dealDamageToEnemy(tgt, act.dmg, run) : 0;
      allyCardType = 'defense';
      allyTargetKind = d > 0 ? 'enemy' : 'party';
      allyChips.push({ kind: 'block', text: `🛡️ +${blk} BLK` });
      if (d > 0) allyChips.push({ kind: 'dmg', text: `⚔️ -${d} DMG` });
      summary = `+${blk} Block${d ? `, ${d} dmg` : ''}`;
      c.log.unshift(`${cls.icon} ${ally.short} raises ${act.label} (+${blk} Party Block${d ? `, ${d} dmg` : ''})!`);
    } else {
      const hitDmg = dealDamageToEnemy(tgt, (act.dmg || 8) + Math.floor(c.str * 0.5), run);
      allyCardType = 'attack';
      allyChips.push({ kind: 'dmg', text: `⚔️ -${hitDmg} DMG` });
      summary = `${hitDmg} dmg`;
      c.log.unshift(`${cls.icon} ${ally.short} fires ${act.label} for ${hitDmg} dmg!`);
    }

    const sigCard = cls.spireCards?.[0];
    recordSpireAnimEvent(run, {
      kind: 'card',
      actorKind: 'ally',
      actorBadge: `🤝 ALLY: ${cls.icon} ${ally.short}`,
      actorName: ally.short,
      actorIcon: cls.icon,
      heroClassId: cls.id,
      cardId: sigCard?.id || 'duet_harmony',
      cardName: act.label,
      cardType: allyCardType,
      cardIcon: cls.icon,
      cost: 1,
      targetKind: allyTargetKind,
      targetIdx,
      chips: allyChips,
      staggerIdx: allyStagger++
    });
    c.allyRecentActions.push({
      actorName: ally.short,
      actorIcon: cls.icon,
      heroClassId: cls.id,
      cardId: sigCard?.id || 'duet_harmony',
      cardName: act.label,
      cardType: allyCardType,
      cardIcon: cls.icon,
      summary,
      chips: allyChips
    });
  }

  // 1B. Trigger Defect / Thornir Elemental Lightning & Frost + Summoned Minions!
  (c.orbs || []).forEach((orb) => {
    const tgt = getLivingTarget(c);
    if (orb === 'frost') {
      addPartyBlock(run, 6);
    } else if (tgt) {
      dealDamageToEnemy(tgt, 7, run);
    }
  });
  if ((c.orbs || []).length) {
    const lightningCount = c.orbs.filter((o) => o !== 'frost').length;
    const frostCount = c.orbs.length - lightningCount;
    const parts = [];
    if (lightningCount > 0) parts.push(`${lightningCount}⚡ Lightning`);
    if (frostCount > 0) parts.push(`${frostCount}❄️ Frost`);
    c.log.unshift(`⚡ ${parts.join(' + ')} triggered!`);
  }

  const sumBonus = countRelic(run, 'kh_sum_bell') * 3;
  (c.summons || []).forEach((smName) => {
    const tgt = getLivingTarget(c);
    if (!tgt) return;
    if (/Ancient Treant/i.test(smName)) {
      dealDamageToEnemy(tgt, 12 + sumBonus, run);
      addPartyBlock(run, 4);
    } else if (/Blight Titan/i.test(smName)) {
      dealDamageToEnemy(tgt, 12 + sumBonus, run);
      tgt.poison = (tgt.poison || 0) + 4;
    } else if (/Mega Spawn|Eidolon|Phoenix|Bone Titan|Wurm|Wyrm/i.test(smName)) {
      dealDamageToEnemy(tgt, 11 + sumBonus, run);
    } else {
      dealDamageToEnemy(tgt, 7 + sumBonus, run);
    }
  });
  if ((c.summons || []).length) c.log.unshift(`🐾 Summons struck (${c.summons.join(', ')})!`);

  // Clawverine Healing Factor passive (stacks per copy!)
  const wolvCount = countRelic(run, 'kh_wolv_heal');
  if (wolvCount > 0) {
    healParty(run, 4 * wolvCount);
  }

  // 1C. Tick Poison on every enemy, then check Doom execution!
  c.enemies.forEach((foe) => {
    if (foe.hp > 0 && foe.poison > 0) {
      foe.hp = Math.max(0, foe.hp - foe.poison);
      c.log.unshift(`☠️ ${foe.name} suffers ${foe.poison} Poison damage!`);
      foe.poison = Math.max(0, foe.poison - 1);
    }
    if (foe.hp > 0 && (foe.doom || 0) > 0 && foe.doom >= foe.hp) {
      const doomedHp = foe.hp;
      foe.hp = 0;
      c.log.unshift(`💀 DOOM EXECUTED ${foe.name}! (${foe.doom} Doom ≥ ${doomedHp} HP)`);
    }
  });

  if (c.enemies.every((e) => e.hp <= 0)) {
    handleCombatVictory(state);
    return { victory: true, run };
  }

  // 2. Discard remaining cards in BOTH players' hands (track affordable unplayed cards as underused signal!)
  const remE = Number(c.partyEnergy ?? c.energy ?? 0);
  hands.forEach((sh) => {
    while (sh.hand.length > 0) {
      const unp = sh.hand.pop();
      if (unp) {
        const uDef = getRunCardDef(unp.cardId, run);
        if (uDef && (uDef.cost ?? 99) <= remE) {
          trackSpireCardEvent(run, unp, uDef, 'unplayed');
        }
        sh.discardPile.push(unp);
      }
    }
    sh.endedTurn = false;
    sh.cardsPlayedThisTurn = 0;
  });

  // 3. Enemies execute their telegraphed Intents (Multi-Hit, Lifesteal, Thorns, Ally Heals/Buffs!)
  let enemyStagger = Math.min(3, allyStagger);
  for (let foeIdx = 0; foeIdx < c.enemies.length; foeIdx++) {
    const foe = c.enemies[foeIdx];
    if (foe.hp <= 0) continue;
    foe.block = 0;
    const it = foe.intents[foe.intentIdx % foe.intents.length];
    const rawDmg = it.val || it.dmg || 0;
    const hits = Math.max(1, it.hits || 1);

    if (it.block) {
      if (it.buffAllies) {
        c.enemies.forEach((allyFoe) => { if (allyFoe.hp > 0) allyFoe.block += it.block; });
      } else {
        foe.block += it.block;
      }
    }
    if (it.str) {
      if (it.buffAllies) {
        c.enemies.forEach((allyFoe) => { if (allyFoe.hp > 0) allyFoe.str += it.str; });
      } else {
        foe.str += it.str;
      }
    }
    if (it.thorns) {
      foe.thorns = (foe.thorns || 0) + it.thorns;
    }
    if (it.heal) {
      if (it.healAllies) {
        c.enemies.forEach((allyFoe) => {
          if (allyFoe.hp > 0) allyFoe.hp = Math.min(allyFoe.maxHp, allyFoe.hp + it.heal);
        });
      } else {
        foe.hp = Math.min(foe.maxHp, foe.hp + it.heal);
      }
    }

    if (rawDmg > 0) {
      let perHit = rawDmg + foe.str;
      if (foe.weak > 0) perHit = Math.round(perHit * 0.75);
      let totalBlocked = 0;
      let totalHpLost = 0;
      for (let h = 0; h < hits; h++) {
        const resHit = damageParty(run, perHit);
        totalBlocked += resHit.blocked;
        totalHpLost += resHit.hpLost;
        if (run.partyHp <= 0) break;
      }
      if (it.lifesteal && totalHpLost > 0 && foe.hp > 0) {
        foe.hp = Math.min(foe.maxHp, foe.hp + totalHpLost);
      }
      c.log.unshift(
        `${foe.icon} ${foe.name} uses ${it.label}${hits > 1 ? ` (${hits}×)` : ''}: ${totalHpLost > 0 ? `-${totalHpLost} Party HP` : 'FULLY BLOCKED!'}${totalBlocked > 0 && totalHpLost > 0 ? ` (${totalBlocked} blocked)` : ''}${it.lifesteal && totalHpLost > 0 ? ` · 🩸+${totalHpLost} HP` : ''}`
      );
      recordSpireAnimEvent(run, {
        kind: 'enemy_strike',
        actorKind: 'enemy',
        actorBadge: `${foe.icon} ${foe.name}`,
        actorName: foe.name,
        actorIcon: foe.icon,
        cardName: hits > 1 ? `${it.label} (${hits}×)` : it.label,
        cardType: 'attack',
        targetKind: 'party',
        foeIdx,
        blocked: totalBlocked,
        hpLost: totalHpLost,
        chips: [
          totalHpLost > 0 ? { kind: 'dmg', text: `💔 -${totalHpLost} HP${hits > 1 ? ` (${hits}×)` : ''}` } : { kind: 'block', text: `🛡️ BLOCKED ${totalBlocked}!` }
        ],
        staggerIdx: enemyStagger++
      });
      if (totalHpLost > 0) {
        trackSpireEnemyEncounter(run, foe, { act: c.act, nodeType: c.nodeType, eventKind: 'hit', hpLost: totalHpLost });
        if (foe.rivalChar) {
          try {
            announceOpponentReaction({
              enemyObj: foe.rivalChar,
              event: 'hurt_player',
              amount: totalHpLost,
              gameId: 'velvet_spire'
            });
          } catch {}
        }
        triggerSpireAllyReact(run, run.partyHp / Math.max(1, run.partyMaxHp) <= 0.32 ? 'desperate' : 'hurt', {
          amount: totalHpLost,
          force: run.partyHp / Math.max(1, run.partyMaxHp) <= 0.32
        });
      } else if (totalBlocked >= 8) {
        triggerSpireAllyReact(run, 'block', { amount: totalBlocked });
      }
    } else {
      const fxBits = [];
      if (it.heal) fxBits.push(`💚+${it.heal}${it.healAllies ? ' All' : ''}`);
      if (it.block) fxBits.push(`🛡️+${it.block}${it.buffAllies ? ' All' : ''}`);
      if (it.str) fxBits.push(`🔥+${it.str} Str`);
      if (it.thorns) fxBits.push(`🌵+${it.thorns} Thorns`);
      c.log.unshift(`${foe.icon} ${foe.name} uses ${it.label}${fxBits.length ? ` (${fxBits.join(', ')})` : ''}!`);
    }

    if (it.type === 'debuff') c.weak = Math.max(c.weak, 1);
    if (foe.vuln > 0) foe.vuln -= 1;
    if (foe.weak > 0) foe.weak -= 1;
    foe.intentIdx += 1;

    if (run.partyHp <= 0) {
      (c.enemies || []).forEach((e) => {
        if (e && e.hp > 0) trackSpireEnemyEncounter(run, e, { act: c.act, nodeType: c.nodeType, eventKind: 'loss', turns: c.turn });
      });
      finalizeSpireRun(state, false, `Defeated by ${foe.name} on Floor ${run.floor}`);
      try { announceAiDefeatReaction({ gameTitle: 'Velvet Spire' }); } catch {}
      if (foe.rivalChar) {
        try { announceOpponentReaction({ enemyObj: foe.rivalChar, event: 'player_lost', gameId: 'velvet_spire', force: true }); } catch {}
      }
      return { defeat: true, run };
    }
  }

  // 4. Start Next Full Turn — refill Mana & draw fresh hands for BOTH Players!
  c.turn += 1;
  c.activeSeat = 0;
  if (c.turn === 2 && hasRelic(run, 'kh_dp_taco')) healParty(run, 5 * countRelic(run, 'kh_dp_taco'));
  c.partyBlock = hasRelic(run, 'fortress_curtain') ? Math.min(12 * countRelic(run, 'fortress_curtain'), c.partyBlock) : 0;
  c.block = c.partyBlock;
  if (c.weak > 0) c.weak -= 1;
  c.cardsPlayedThisTurn = 0;
  c.firstAttackUsed = false;
  c.firstCardMageBurnUsed = false;
  // Helpful Spire incoming-damage block alert!
  const incTotal = (c.enemies || []).reduce((sum, foe) => {
    if (!foe || foe.hp <= 0) return sum;
    const it = foe.intents?.[foe.intentIdx % (foe.intents?.length || 1)];
    if (!it || !it.dmg) return sum;
    return sum + Math.max(0, Math.round((it.dmg + (foe.str || 0)) * (it.hits || 1)));
  }, 0);
  const missingBlk = Math.max(0, incTotal - (c.partyBlock || 0));
  if (missingBlk >= 22 || (missingBlk > 0 && missingBlk >= run.partyHp)) {
    try {
      announceTacticalCallout('spire_need_block', { detail: `${missingBlk} unblocked`, cooldownMs: 14000 });
    } catch {}
  }
  const perTurnDraw =
    5 +
    countRelic(run, 'kh_coder_coffee') +
    (c.turn === 2 ? countRelic(run, 'kh_time_watch') : 0);
  c.partyEnergy = (c.partyMaxEnergy ?? c.maxEnergy ?? 6) + (c.turn === 2 ? countRelic(run, 'kh_time_watch') : 0);
  hands.forEach((sh) => {
    sh.endedTurn = false;
    drawCardsForSeat(sh, perTurnDraw, run);
  });
  syncLegacyCombatAliases(c);
  syncSharedPartyPool(run);
  c.log = c.log.slice(0, 14);
  saveState(state);
  return { ok: true, run };
}

function handleCombatVictory(state) {
  const run = state.spireRun;
  const c = run.combat;
  run.battlesWon += 1;
  (c.enemies || []).forEach((e) => {
    if (e) trackSpireEnemyEncounter(run, e, { act: c.act, nodeType: c.nodeType, eventKind: 'win', turns: c.turn });
  });

  const curAct = c.act || Math.min(4, Math.floor((Math.max(1, run.floor) - 1) / 5) + 1);
  const actGoldMult = 1 + (curAct - 1) * 0.22;
  const baseGold = Math.round((c.nodeType === 'boss' ? 125 : c.nodeType === 'elite' ? 88 : 50) * actGoldMult);
  const cleanMult = hasRelic(run, 'clean_seal') ? 1.15 : 1.0;
  const bonusGold =
    (hasRelic(run, 'velvet_dice') ? scaleRelic(run, 'velvet_dice', 30 * countRelic(run, 'velvet_dice')) : 0) +
    (hasRelic(run, 'astral_chalice') ? scaleRelic(run, 'astral_chalice', 25 * countRelic(run, 'astral_chalice')) : 0);
  const goldWon = Math.round(baseGold * cleanMult) + bonusGold;
  run.gold += goldWon;

  if (hasRelic(run, 'aftercare_tea')) {
    healParty(run, scaleRelic(run, 'aftercare_tea', 12 * countRelic(run, 'aftercare_tea')));
  }
  if (hasRelic(run, 'astral_chalice')) {
    healParty(run, scaleRelic(run, 'astral_chalice', 18 * countRelic(run, 'astral_chalice')));
  }
  if (hasRelic(run, 'kh_knight_blood')) {
    healParty(run, scaleRelic(run, 'kh_knight_blood', 5 * countRelic(run, 'kh_knight_blood')));
  }
  if (hasRelic(run, 'kh_dict_medal')) {
    run.gold += scaleRelic(run, 'kh_dict_medal', 20 * countRelic(run, 'kh_dict_medal'));
  }
  // Unlimited Potion Belt! Drop a fresh Potion after battle wins (always on Elite/Boss, 72% on normal fights)
  if (!Array.isArray(run.potions)) run.potions = [];
  if (c.nodeType === 'elite' || c.nodeType === 'boss' || Math.random() < 0.72) {
    run.potions.push(SPIRE_POTIONS[Math.floor(Math.random() * SPIRE_POTIONS.length)].id);
  }
  if (hasRelic(run, 'clean_seal')) {
    adjustConscienceAndHeat(state, { conscienceDelta: 2, reason: '🕊️ Clean Ledger Spire Win' });
  }

  // If Final Boss (Floor 20 / Act IV Summit) cleared -> GRAND 4-ACT SPIRE VICTORY!
  if (run.floor >= run.maxFloors && c.nodeType === 'boss') {
    const bossName = c.enemies?.[0]?.name || 'the Grand Spire Boss';
    const bossRival = c.enemies?.[0]?.rivalChar || null;
    run.combat = null;
    syncSharedPartyPool(run);
    finalizeSpireRun(state, true, `Conquered All 4 Acts & ${bossName}!`);
    try { announceAiVictorySuperFlirt({ gameTitle: 'Velvet Spire' }); } catch {}
    if (bossRival) {
      try { announceOpponentReaction({ enemyObj: bossRival, event: 'player_won', gameId: 'velvet_spire', force: true }); } catch {}
    }
    return;
  }

  // Authentic Slay-the-Spire Act Clear Recovery: Heal +50% Max Shared Party HP when advancing to next Act!
  let actHeal = 0;
  if (c.nodeType === 'boss') {
    actHeal = healParty(run, Math.round(run.partyMaxHp * 0.5));
  }

  // Grant Relic on Elite or Act Boss (Unlimited Relics — stacks if all base relics owned!)
  let relicAwarded = null;
  if (c.nodeType === 'elite' || c.nodeType === 'boss') {
    const owned = new Set(run.relics);
    const unowned = SPIRE_RELICS.filter((r) => !owned.has(r.id));
    const pool = unowned.length ? unowned : SPIRE_RELICS;
    if (pool.length) {
      relicAwarded = pool[Math.floor(Math.random() * pool.length)];
      run.relics.push(relicAwarded.id);
    }
  }

  // Per-Hero Class-Differentiated Overpowered Card Rewards (ZERO starter cards!)
  const upgChance = c.nodeType === 'elite' ? 0.5 : curAct >= 3 ? 0.4 : 0.22;
  const heroDrafts = buildHeroRewardDrafts(run, {
    forceUpgraded: c.nodeType === 'boss',
    upgChance
  });
  const cardChoices = heroDrafts.flatMap((d) => d.choices).slice(0, 3);

  const actMeta = getSpireActMeta(curAct);
  const nextActMeta = getSpireActMeta(Math.min(4, curAct + 1));
  run.combat = null;
  syncSharedPartyPool(run);
  run.reward = {
    title:
      c.nodeType === 'boss'
        ? `👑 ACT ${actMeta.roman} BOSS VANQUISHED!${actHeal > 0 ? ` (+${actHeal} HP)` : ''} → ACT ${nextActMeta.roman}`
        : c.nodeType === 'elite'
        ? '💀 ELITE DEFEATED!'
        : '✦ BATTLE VICTORY!',
    goldWon,
    relicId: relicAwarded?.id || null,
    heroDrafts,
    cardChoices
  };
  run.status = 'reward';
  saveState(state);
}

export function claimSpireRewardCard(state, cardId = null, upgraded = false, seatIdx = null) {
  const run = state.spireRun;
  if (!run || run.status !== 'reward') return { error: 'No reward open.' };
  const drafts = Array.isArray(run.reward?.heroDrafts) ? run.reward.heroDrafts : null;
  if (!cardId) {
    // Skip / Continue straight to Map!
    run.reward = null;
    run.status = 'map';
    saveState(state);
    return { ok: true, run };
  }
  const hasSeat = seatIdx !== null && seatIdx !== undefined && seatIdx !== '';
  const targetSeat = hasSeat ? Math.max(0, Number(seatIdx) || 0) : (run.party.length >= 2 ? run.deck.length % 2 : 0);
  run.deck.push({ uid: uid('card'), cardId, upgraded: Boolean(upgraded), enchantment: null, ownerSeat: targetSeat });
  trackSpireCardEvent(run, { cardId, upgraded: Boolean(upgraded) }, getRunCardDef(cardId, run), 'picked');
  if (drafts && hasSeat) {
    const shelf = drafts.find((d) => d.seatIdx === targetSeat);
    if (shelf) {
      shelf.claimed = true;
      shelf.claimedCardId = cardId;
    }
    const remaining = drafts.some((d) => !d.claimed);
    if (remaining) {
      saveState(state);
      return { ok: true, remaining: true, run };
    }
  }
  run.reward = null;
  run.status = 'map';
  saveState(state);
  return { ok: true, run };
}

// =========================================================================
// CAMPFIRE (REST / UPGRADE+ / ENCHANT), SHOP & MORAL EVENTS
// =========================================================================
export function useSpireCampfire(state, action = 'rest', cardUid = null) {
  const run = state.spireRun;
  if (!run || run.status !== 'campfire') return { error: 'Not at a campfire.' };
  ensureSpireRunUpToDate(run);

  let msg = '';
  if (action === 'rest') {
    const heal = Math.round(run.partyMaxHp * 0.35);
    healParty(run, heal);
    msg = `🔥 Squad rested warmly by the velvet embers (+${heal} Shared Party HP)!`;
  } else if (action === 'upgrade') {
    const target = run.deck.find((c) => c.uid === cardUid) || run.deck.find((c) => !c.upgraded);
    if (!target) return { error: 'All cards are already upgraded!' };
    target.upgraded = true;
    msg = `⚒️ Upgraded ${getSpireCardDef(target.cardId).name}+!`;
  } else if (action === 'enchant') {
    const target = run.deck.find((c) => c.uid === cardUid) || run.deck.find((c) => !c.enchantment) || run.deck[0];
    const ench = SPIRE_ENCHANTMENTS[Math.floor(Math.random() * SPIRE_ENCHANTMENTS.length)];
    target.enchantment = ench.id;
    msg = `${ench.icon} Enchanted ${getSpireCardDef(target.cardId).name} with [${ench.name}]!`;
  }

  run.status = 'map';
  saveState(state);
  return { ok: true, msg, run };
}

export function buySpireShopItem(state, itemType, idOrIdx) {
  const run = state.spireRun;
  const shop = run?.shopStock;
  if (!run || run.status !== 'shop' || !shop) return { error: 'Shop not open.' };
  ensureSpireRunUpToDate(run);

  if (itemType === 'card') {
    const slot = shop.cards[Number(idOrIdx)];
    if (!slot || slot.bought) return { error: 'Already purchased.' };
    if (run.gold < slot.price) return { error: `Need $${slot.price} Run Gold!` };
    run.gold -= slot.price;
    slot.bought = true;
    const ownerSeat =
      typeof slot.ownerSeat === 'number'
        ? slot.ownerSeat
        : run.party.length >= 2
        ? run.deck.length % 2
        : 0;
    run.deck.push({ uid: uid('card'), cardId: slot.cardId, upgraded: false, enchantment: null, ownerSeat });
    trackSpireCardEvent(run, { cardId: slot.cardId, upgraded: false }, getRunCardDef(slot.cardId, run), 'picked');
    saveState(state);
    const seatMember = run.party[ownerSeat];
    return { msg: `Purchased ${getRunCardDef(slot.cardId, run).name} for ${seatMember?.short || `P${ownerSeat + 1}`}!`, run };
  }
  if (itemType === 'potion') {
    const slot = (shop.potions || [])[Number(idOrIdx)];
    if (!slot || slot.bought) return { error: 'Potion sold out.' };
    if (run.gold < slot.price) return { error: `Need $${slot.price} Run Gold!` };
    run.gold -= slot.price;
    slot.bought = true;
    if (!Array.isArray(run.potions)) run.potions = [];
    run.potions.push(slot.potId);
    const pDef = getSpirePotionDef(slot.potId);
    saveState(state);
    return { msg: `Bought ${pDef.icon} ${pDef.name} (Unlimited Belt: ${run.potions.length} carried)!`, run };
  }
  if (itemType === 'relic') {
    if (!shop.relic || shop.relic.bought) return { error: 'Relic sold out.' };
    if (run.gold < shop.relic.price) return { error: `Need $${shop.relic.price} Run Gold!` };
    run.gold -= shop.relic.price;
    shop.relic.bought = true;
    run.relics.push(shop.relic.relicId);
    trackSpireRelicEvent(run, getSpireRelicDef(shop.relic.relicId), 'picked', countRelic(run, shop.relic.relicId));
    saveState(state);
    return { msg: `Acquired Relic: ${getSpireRelicDef(shop.relic.relicId).name}!`, run };
  }
  if (itemType === 'enchant') {
    if (shop.enchantUsed) return { error: 'Already used shop enchantment.' };
    if (run.gold < shop.enchantPrice) return { error: `Need $${shop.enchantPrice} Run Gold!` };
    const card = run.deck.find((c) => !c.enchantment) || run.deck[0];
    const ench = SPIRE_ENCHANTMENTS[Math.floor(Math.random() * SPIRE_ENCHANTMENTS.length)];
    run.gold -= shop.enchantPrice;
    shop.enchantUsed = true;
    card.enchantment = ench.id;
    saveState(state);
    return { msg: `${ench.icon} Enchanted ${getSpireCardDef(card.cardId).name} with ${ench.name}!`, run };
  }
  if (itemType === 'heal') {
    if (shop.healUsed) return { error: 'Already healed here.' };
    if (run.gold < shop.healPrice) return { error: `Need $${shop.healPrice} Run Gold!` };
    run.gold -= shop.healPrice;
    shop.healUsed = true;
    const shopHeal = Math.max(28, Math.round(run.partyMaxHp * 0.28));
    healParty(run, shopHeal);
    saveState(state);
    return { msg: `🥂 Restored +${shopHeal} Shared Party HP!`, run };
  }
  return { error: 'Unknown item.' };
}

export function leaveSpireShop(state) {
  if (state.spireRun && state.spireRun.status === 'shop') {
    state.spireRun.shopStock = null;
    state.spireRun.status = 'map';
    saveState(state);
  }
}

export function resolveSpireEventChoice(state, choiceIdx) {
  const run = state.spireRun;
  const ev = run?.activeEvent;
  if (!run || run.status !== 'event' || !ev) return { error: 'No active event.' };
  ensureSpireRunUpToDate(run);
  const choice = ev.choices[choiceIdx];
  if (!choice) return { error: 'Invalid choice.' };

  const eff = choice.effects || {};
  const parts = [];
  if (eff.maxHp) {
    run.partyMaxHp = (run.partyMaxHp ?? run.maxHp) + eff.maxHp;
    run.maxHp = run.partyMaxHp;
    syncSharedPartyPool(run);
    parts.push(`+${eff.maxHp} Max Party HP`);
  }
  if (eff.heal) {
    healParty(run, eff.heal);
    parts.push(`+${eff.heal} Party HP`);
  }
  if (eff.runGold) {
    run.gold += eff.runGold;
    parts.push(`+$${eff.runGold} Run Gold`);
  }
  if (eff.studioCash) {
    state.cash += eff.studioCash;
    run.studioCashEarned += eff.studioCash;
    parts.push(`+$${eff.studioCash} Studio Cash`);
  }
  if (eff.addCard) {
    const ownerSeat = run.party.length >= 2 ? run.deck.length % 2 : 0;
    run.deck.push({ uid: uid('card'), cardId: eff.addCard, upgraded: false, enchantment: null, ownerSeat });
    parts.push(`Added ${getSpireCardDef(eff.addCard).name}`);
  }
  if (eff.upgradeRandom) {
    const t = run.deck.find((c) => !c.upgraded);
    if (t) {
      t.upgraded = true;
      parts.push(`Upgraded ${getSpireCardDef(t.cardId).name}+`);
    }
  }
  if (eff.enchantRandom) {
    const t = run.deck.find((c) => !c.enchantment) || run.deck[0];
    const ench = SPIRE_ENCHANTMENTS[Math.floor(Math.random() * SPIRE_ENCHANTMENTS.length)];
    if (t) {
      t.enchantment = ench.id;
      parts.push(`${ench.icon} Enchanted ${getSpireCardDef(t.cardId).name} (${ench.name})`);
    }
  }
  if (eff.grantRelic) {
    const owned = new Set(run.relics);
    const unowned = SPIRE_RELICS.filter((r) => !owned.has(r.id));
    const pool = unowned.length ? unowned : SPIRE_RELICS;
    if (pool.length) {
      const r = pool[Math.floor(Math.random() * pool.length)];
      run.relics.push(r.id);
      parts.push(`Relic: ${r.icon} ${r.name}`);
    }
  }
  if (eff.grantPotion) {
    if (!Array.isArray(run.potions)) run.potions = [];
    const p = SPIRE_POTIONS[Math.floor(Math.random() * SPIRE_POTIONS.length)];
    run.potions.push(p.id);
    parts.push(`Potion: ${p.icon} ${p.name}`);
  }
  if (eff.conscience || eff.heat) {
    run.conscienceNet += eff.conscience || 0;
    run.heatNet += eff.heat || 0;
    adjustConscienceAndHeat(state, {
      conscienceDelta: eff.conscience || 0,
      heatDelta: eff.heat || 0,
      reason: `🃏 Spire Event: ${ev.title}`
    });
    if (eff.conscience) parts.push(`Conscience ${eff.conscience > 0 ? '+' : ''}${eff.conscience}`);
    if (eff.heat) parts.push(`Heat ${eff.heat > 0 ? '+' : ''}${eff.heat}`);
  }
  if (eff.futureKind) {
    scheduleFutureRipple(state, eff.futureKind, { delayWeeks: 1, sourceLabel: `🃏 Spire: ${ev.title}` });
    parts.push('⏳ Future Consequence Scheduled!');
  }

  const summary = parts.join(' · ') || 'Choice resolved!';
  run.activeEvent = {
    ...ev,
    resolvedChoice: {
      idx: choiceIdx,
      label: choice.label,
      art: choice.art || 'golden_enchant',
      anim: choice.anim || 'radiant',
      summary,
      parts
    }
  };
  saveState(state);
  return { ok: true, summary, choice, anim: choice.anim || 'radiant', art: choice.art || 'golden_enchant', parts, run };
}

export function finishSpireEvent(state) {
  const run = state.spireRun;
  if (!run || run.status !== 'event') return { ok: false };
  run.activeEvent = null;
  run.status = 'map';
  saveState(state);
  return { ok: true, run };
}

// Instant Sim Node (rebalanced for 3× Enemy HP & Unified Shared Party HP!)
export function simSpireCombat(state) {
  const run = state.spireRun;
  if (!run || run.status !== 'combat') return { error: 'Not in combat.' };
  ensureSpireRunUpToDate(run);
  const c = run.combat;
  // Simulate realistically based on deck strength, relics & squad size against 3× enemy HP
  const deckPower = run.deck.length + run.deck.filter((x) => x.upgraded || x.enchantment).length * 2 + run.relics.length * 3 + run.party.length * 2;
  const foeThreat = c.enemies.reduce((s, e) => s + Math.round(e.hp / 15), 0);
  const hpLoss = Math.max(6, Math.round(foeThreat * (run.trialId === 'grandmaster' ? 1.3 : 0.9) - deckPower * 0.4));
  damageParty(run, hpLoss, { bypassBlock: true });
  if (run.partyHp <= 0) {
    finalizeSpireRun(state, false, `Fell during Simulated Battle on Floor ${run.floor}`);
    return { defeat: true, run };
  }
  handleCombatVictory(state);
  return { victory: true, hpLoss, run };
}

// =========================================================================
// PERMADEATH / RUN VICTORY FINALIZATION + MASTERY XP & SPIRE MMR!
// =========================================================================
function finalizeSpireRun(state, won, reason) {
  const sm = ensureSpireState(state);
  const run = state.spireRun;
  if (!run) return;

  run.status = won ? 'victory' : 'defeat';
  run.combat = null;
  const pct = won ? Math.min(100, 88 + Math.round((run.hp / Math.max(1, run.maxHp)) * 12)) : Math.max(22, Math.min(82, Math.round((run.floor / run.maxFloors) * 78)));
  const cashPayout = won ? 2600 + run.gold * 3 : Math.round(run.floor * 95 + run.gold);
  const repGain = won ? 14 : Math.floor(run.floor / 3);

  state.cash += cashPayout;
  state.reputation = Math.min(100, state.reputation + repGain);
  run.studioCashEarned += cashPayout;

  if (won) sm.victories += 1;
  if (run.floor > sm.bestFloor) sm.bestFloor = run.floor;

  const gradeRank = pct >= 90 ? 'S' : pct >= 76 ? 'A' : pct >= 55 ? 'B' : 'C';
  const masteryUpdate = recordMasteryRun(state, {
    kind: 'velvet_spire',
    pct,
    gradeRank,
    streak: run.battlesWon,
    trialMode: run.trialId
  });
  recordScopedHighscore(state, {
    disciplineId: 'velvet_spire',
    pct,
    gradeRank,
    playingTogether: Boolean(state.coop?.enabled)
  });
  const trialCfg = getTrialConfig(run.trialId);
  const spireComboKey = (run.party || []).map((p) => p.heroClassId || 'knight').join('+');
  const spireComboLabel = (run.party || [])
    .map((p) => {
      const cls = getKawaiiHeroClass(p.heroClassId || 'knight');
      return `${cls.icon} ${cls.name}`;
    })
    .join(' + ');
  const diffRes = recordDifficultyOutcome(state, won || run.floor >= 5, (won ? 1.0 : 0.65) * trialCfg.mmrWeight, {
    coopTogether: run.party.length >= 2 && Boolean(state.coop?.enabled),
    taskId: 'velvet_spire',
    scorePct: pct,
    comboKey: spireComboKey,
    comboLabel: spireComboLabel
  });

  // Commit versioned telemetry & run ultra-slow auto-rebalance (takes effect on FUTURE NEW RUNS ONLY!)
  const balanceReport = commitSpireRunTelemetry(run, won, {
    getCardDef: (cid) => getSpireCardDef(cid),
    getRelicDef: getSpireRelicDef,
    getHeroClass: getKawaiiHeroClass
  });

  run.lastSummary = {
    won,
    reason,
    pct,
    gradeRank,
    cashPayout,
    repGain,
    floorsCleared: run.floor,
    squadNames: run.party.map((p) => p.short).join(', '),
    masteryUpdate,
    mmrUpdate: diffRes.mmrUpdate || null,
    balanceReport
  };

  sm.runHistory.unshift({
    week: state.week,
    won,
    floor: run.floor,
    maxFloors: run.maxFloors || 20,
    partySize: run.party.length,
    pct,
    cashPayout,
    conscienceNet: run.conscienceNet,
    at: Date.now()
  });
  sm.runHistory = sm.runHistory.slice(0, 15);

  logEvent(
    state,
    'week',
    won
      ? `👑 SPIRE VICTORY! (${run.party.length}-Star Squad, Floor ${run.floor}/${run.maxFloors}, ${pct}%): +$${cashPayout} Cash & +${repGain} Rep!`
      : `💀 Spire Run Ended on Floor ${run.floor}/${run.maxFloors} (${reason}): Salvaged +$${cashPayout} Cash.`
  );
  saveState(state);
}
