// Velvet & Spotlight — 🃏 Velvet Spire (Slay-the-Spire-2-Inspired Co-Op Roguelike Deckbuilder Data)
// Features 36 cards across Attack, Defense, Charm/Co-Op, Clean Conscience & Forbidden Shadow archetypes,
// StS2-style Card Upgrades (+) & Enchantments, 12 Relics, 3 Acts of Enemies/Elites/Bosses & Moral Spire Events!

import { ALL_KAWAII_CLASS_SPIRE_CARDS, ALL_STARTER_CARD_IDS, KAWAII_HERO_CLASSES } from './kawaiiHeroClasses.js';
import { applySpireCardSnapshot } from '../engine/autoBalanceTelemetry.js';

export function isSpireStarterCard(cardId) {
  if (!cardId) return false;
  if (ALL_STARTER_CARD_IDS.has(cardId)) return true;
  const def = SPIRE_CARDS.find((c) => c.id === cardId);
  return def?.rarity === 'starter' || Boolean(def?.isStarter);
}

export const SPIRE_POTIONS = [
  { id: 'pot_fire', icon: '🔥', name: 'Fire Potion', desc: 'Deal 32 damage to targeted enemy!' },
  { id: 'pot_block', icon: '🛡️', name: 'Aegis Potion', desc: 'Gain +22 Shared Party Block instantly!' },
  { id: 'pot_heal', icon: '💚', name: 'Fairy Dew', desc: 'Restore +28 Shared Party HP!' },
  { id: 'pot_poison', icon: '☠️', name: 'Venom Flask', desc: 'Apply +12 Poison to targeted enemy!' },
  { id: 'pot_doom', icon: '💀', name: 'Doom Vial', desc: 'Apply +18 Doom to targeted enemy (executes at end of turn when Doom ≥ HP)!' },
  { id: 'pot_energy', icon: '⚡', name: 'Starlight Elixir', desc: 'Gain +3 Shared Mana & Draw 1 card per Hero!' }
];

export const SPIRE_ENCHANTMENTS = [
  { id: 'gilded', icon: '✦', name: 'Gilded', desc: '+4 Block & +$18 Gold when played', bonusBlock: 4, bonusGold: 18 },
  { id: 'blazing', icon: '🔥', name: 'Blazing', desc: '+5 Bonus Damage (or +2 Strength if Skill)', bonusDmg: 5, bonusStr: 2 },
  { id: 'swift', icon: '⚡', name: 'Swift', desc: 'Draw +1 Card when played', bonusDraw: 1 },
  { id: 'harmonious', icon: '🤝', name: 'Co-Op Sync', desc: 'Grants +4 Shield to ALL Party Allies!', bonusTeamBlock: 4 }
];

export const SPIRE_CARDS = [
  // === STARTER CARDS (MODEST ACT-1 BASELINE — NEVER OFFERED IN REWARDS/SHOPS!) ===
  {
    id: 'spotlight_strike',
    name: 'Spotlight Strike',
    type: 'attack',
    rarity: 'starter',
    isStarter: true,
    cost: 1,
    icon: '🎭',
    dmg: 6,
    upgDmg: 9,
    desc: 'Deal {dmg} damage with crisp stage presence.'
  },
  {
    id: 'velvet_guard',
    name: 'Velvet Poise',
    type: 'defense',
    rarity: 'starter',
    isStarter: true,
    cost: 1,
    icon: '🛡️',
    block: 5,
    upgBlock: 8,
    desc: 'Gain {block} Party Block to absorb incoming pressure.'
  },
  {
    id: 'duet_harmony',
    name: 'Co-Op Duet Strike',
    type: 'coop',
    rarity: 'starter',
    isStarter: true,
    cost: 1,
    icon: '🤝',
    dmg: 5,
    upgDmg: 8,
    block: 3,
    upgBlock: 5,
    coopBonusDmg: 2,
    desc: 'Deal {dmg} damage (+2 per active Ally), gain {block} Block.'
  },
  // === DRAFTABLE REWARD & SHOP CARDS (HIGH-IMPACT POWER SPIKES!) ===
  {
    id: 'encore_slash',
    name: 'Encore Crescendo',
    type: 'attack',
    rarity: 'common',
    cost: 2,
    icon: '⚡',
    dmg: 22,
    upgDmg: 30,
    vuln: 2,
    desc: 'Deal {dmg} damage and apply 2 Vulnerable (enemy takes massive bonus dmg!).'
  },
  {
    id: 'standing_ovation',
    name: 'Standing Ovation',
    type: 'attack',
    rarity: 'uncommon',
    cost: 2,
    icon: '🌟',
    dmg: 20,
    upgDmg: 28,
    aoe: true,
    draw: 1,
    desc: 'Hit ALL enemies for {dmg} damage & Draw 1!'
  },
  {
    id: 'velvet_riposte',
    name: 'Velvet Riposte',
    type: 'attack',
    rarity: 'common',
    cost: 1,
    icon: '🗡️',
    dmg: 13,
    upgDmg: 19,
    block: 9,
    upgBlock: 14,
    desc: 'Deal {dmg} damage & gain {block} Block!'
  },
  {
    id: 'quick_cue',
    name: 'Backstage Cue',
    type: 'attack',
    rarity: 'common',
    cost: 0,
    icon: '🎬',
    dmg: 9,
    upgDmg: 14,
    draw: 2,
    desc: '0 Energy! Deal {dmg} damage and Draw 2 cards!'
  },
  {
    id: 'grand_finale_aria',
    name: 'Grand Finale Aria',
    type: 'attack',
    rarity: 'rare',
    cost: 3,
    icon: '👑',
    dmg: 46,
    upgDmg: 64,
    aoe: true,
    vuln: 2,
    desc: 'SHOWSTOPPER! {dmg} AoE damage wave & 2 Vulnerable to ALL foes!'
  },
  {
    id: 'sync_barrage',
    name: 'Ensemble Barrage',
    type: 'coop',
    rarity: 'rare',
    cost: 2,
    icon: '🎶',
    dmg: 10,
    upgDmg: 14,
    hitsPerAlly: true,
    desc: 'Strike once per living Squad Member + Summon ({dmg} dmg each — colossal in Co-Op!).'
  },

  // === DEFENSE & TACTICAL SKILLS ===
  {
    id: 'silk_barrier',
    name: 'Silk Curtain Wall',
    type: 'defense',
    rarity: 'common',
    cost: 2,
    icon: '🎀',
    block: 24,
    upgBlock: 34,
    draw: 1,
    desc: 'Gain {block} Party Block & Draw 1 card!'
  },
  {
    id: 'ensemble_shieldwall',
    name: 'Ensemble Shieldwall',
    type: 'coop',
    rarity: 'uncommon',
    cost: 1,
    icon: '🏰',
    block: 14,
    upgBlock: 20,
    coopBonusBlock: 4,
    desc: 'Gain {block} Block (+4 per active Squad Ally!) & Heal 4 HP.'
  },
  {
    id: 'hypnotic_gaze',
    name: 'Hypnotic Spotlight',
    type: 'skill',
    rarity: 'common',
    cost: 1,
    icon: '👁️',
    weak: 3,
    vuln: 2,
    aoe: true,
    block: 10,
    upgBlock: 16,
    desc: 'Apply 3 Weak & 2 Vuln ALL foes + gain {block} Block!'
  },
  {
    id: 'stage_presence_buff',
    name: 'Boss Presence',
    type: 'power',
    rarity: 'uncommon',
    cost: 1,
    icon: '🔥',
    strength: 5,
    upgStrength: 8,
    draw: 1,
    desc: 'Gain +{strength} Strength for the entire combat & Draw 1!'
  },
  {
    id: 'velvet_aftercare',
    name: 'Velvet Aftercare',
    type: 'skill',
    rarity: 'uncommon',
    cost: 1,
    icon: '🥂',
    heal: 16,
    upgHeal: 24,
    block: 10,
    upgBlock: 16,
    desc: 'Restore {heal} Party HP & gain {block} Block!'
  },
  {
    id: 'tempo_surge',
    name: 'Encore Tempo',
    type: 'skill',
    rarity: 'uncommon',
    cost: 0,
    icon: '⏩',
    energy: 3,
    draw: 3,
    upgDraw: 4,
    exhaust: true,
    desc: '0 Energy! Gain +3 Shared Mana & Draw {draw} cards (Exhausts).'
  },
  {
    id: 'crowd_roar',
    name: 'Crowd Roar',
    type: 'skill',
    rarity: 'common',
    cost: 1,
    icon: '📣',
    vuln: 3,
    weak: 2,
    aoe: true,
    draw: 1,
    desc: 'Apply 3 Vulnerable & 2 Weak to ALL enemies & Draw 1!'
  },
  {
    id: 'rehearsal_focus',
    name: 'Sharp Rehearsal',
    type: 'skill',
    rarity: 'common',
    cost: 1,
    icon: '📖',
    draw: 4,
    upgDraw: 5,
    block: 10,
    upgBlock: 15,
    desc: 'Draw {draw} cards & gain {block} Block!'
  },
  {
    id: 'tag_team_assist',
    name: 'Co-Op Pass & Boost',
    type: 'coop',
    rarity: 'uncommon',
    cost: 1,
    icon: '✨',
    strength: 4,
    upgStrength: 6,
    energy: 1,
    draw: 2,
    desc: 'Empower squad (+{strength} Strength), +1 Shared Mana & Draw 2 cards!'
  },

  // === 🌿 CLEAN CONSCIENCE / VIRTUE CARDS (GOOD FOR CONSCIENCE!) ===
  {
    id: 'radical_honesty',
    name: 'Radical Honesty',
    type: 'virtue',
    rarity: 'uncommon',
    cost: 1,
    icon: '🕊️',
    block: 9,
    upgBlock: 14,
    heal: 5,
    upgHeal: 8,
    conscienceDelta: 2,
    desc: 'Gain {block} Block, Heal {heal} HP & +2 Conscience (Clean Karma!).'
  },
  {
    id: 'integrity_beam',
    name: 'Radiant Integrity',
    type: 'virtue',
    rarity: 'rare',
    cost: 2,
    icon: '☀️',
    dmg: 14,
    upgDmg: 20,
    heal: 6,
    upgHeal: 10,
    conscienceDelta: 3,
    heatDelta: -2,
    desc: 'Deal {dmg} dmg, Heal {heal} HP, +3 Conscience & -2 Legal Heat!'
  },
  {
    id: 'charity_encore',
    name: 'Charity Ovation',
    type: 'virtue',
    rarity: 'uncommon',
    cost: 1,
    icon: '💛',
    block: 8,
    upgBlock: 12,
    strength: 2,
    upgStrength: 3,
    conscienceDelta: 2,
    desc: 'Gain {block} Block, +{strength} Strength & +2 Conscience.'
  },

  // === 🕶️ FORBIDDEN SHADOW / ILLEGAL CARDS (HIGH POWER, COSTS CONSCIENCE & ADDS HEAT!) ===
  {
    id: 'back_alley_bribe',
    name: 'Back-Alley Bribe',
    type: 'shadow',
    rarity: 'uncommon',
    cost: 0,
    icon: '💼',
    dmg: 12,
    upgDmg: 17,
    goldGain: 45,
    conscienceDelta: -4,
    heatDelta: 4,
    desc: '0 Energy! Deal {dmg} dmg & steal +$45 Gold — costs -4 Conscience & +4 Legal Heat!'
  },
  {
    id: 'leaked_scandal',
    name: 'Leaked Tabloid',
    type: 'shadow',
    rarity: 'uncommon',
    cost: 1,
    icon: '🕵️',
    dmg: 16,
    upgDmg: 23,
    vuln: 2,
    conscienceDelta: -5,
    heatDelta: 5,
    desc: 'Ruthless expose: {dmg} dmg & 2 Vulnerable — costs -5 Conscience & +5 Legal Heat!'
  },
  {
    id: 'blood_contract',
    name: 'Syndicate Pact',
    type: 'shadow',
    rarity: 'rare',
    cost: 1,
    icon: '🩸',
    dmg: 26,
    upgDmg: 35,
    energy: 1,
    selfDmg: 5,
    conscienceDelta: -7,
    heatDelta: 7,
    desc: 'Deal a massive {dmg} dmg & +1 Energy (lose 5 HP, -7 Conscience, +7 Heat!).'
  },
  {
    id: 'fixed_odds_dice',
    name: 'Loaded Backstage Dice',
    type: 'shadow',
    rarity: 'common',
    cost: 1,
    icon: '🎲',
    dmg: 11,
    upgDmg: 16,
    draw: 2,
    conscienceDelta: -3,
    heatDelta: 3,
    desc: 'Deal {dmg} dmg & Draw 2 — costs -3 Conscience & +3 Legal Heat.'
  },
  {
    id: 'velvet_doom_mark',
    name: 'Omen of Doom',
    type: 'shadow',
    rarity: 'uncommon',
    cost: 1,
    icon: '💀',
    dmg: 8,
    upgDmg: 12,
    doom: 18,
    upgDoom: 26,
    desc: 'Deal {dmg} dmg & apply {doom} Doom (executes enemy at end of turn once Doom ≥ HP!).'
  },
  {
    id: 'reapers_curtain',
    name: 'Curtain of Finality',
    type: 'shadow',
    rarity: 'rare',
    cost: 2,
    icon: '⏳',
    block: 14,
    upgBlock: 20,
    doom: 22,
    upgDoom: 32,
    aoe: true,
    desc: 'Gain {block} Party Block & inflict {doom} Doom on ALL enemies!'
  }
];

export const STARTER_DECK_PRESETS = [
  {
    id: 'balanced_troupe',
    icon: '🎭',
    name: 'Spotlight Ensemble (Balanced)',
    desc: 'Clean mix of Strikes, Poise, Co-Op Duets & Tempo — ideal for solo or 2–8P squad runs.',
    cards: [
      'spotlight_strike',
      'spotlight_strike',
      'spotlight_strike',
      'velvet_guard',
      'velvet_guard',
      'velvet_guard',
      'duet_harmony',
      'duet_harmony',
      'encore_slash',
      'velvet_aftercare'
    ]
  },
  {
    id: 'radiant_virtue',
    icon: '🕊️',
    name: 'Radiant Integrity (Clean Conscience)',
    desc: 'High defense, healing & Conscience-lifting Virtue cards that cool Legal Heat!',
    cards: [
      'spotlight_strike',
      'spotlight_strike',
      'velvet_guard',
      'velvet_guard',
      'radical_honesty',
      'radical_honesty',
      'charity_encore',
      'ensemble_shieldwall',
      'velvet_aftercare',
      'duet_harmony'
    ]
  },
  {
    id: 'shadow_syndicate',
    icon: '🕶️',
    name: 'Midnight Syndicate (High-Risk Shadow)',
    desc: 'Explosive illegal burst damage & stolen gold — builds Heat & Guilty Conscience fast!',
    cards: [
      'spotlight_strike',
      'spotlight_strike',
      'velvet_guard',
      'velvet_guard',
      'back_alley_bribe',
      'leaked_scandal',
      'fixed_odds_dice',
      'quick_cue',
      'encore_slash',
      'duet_harmony'
    ]
  },
  {
    id: 'coop_raid_8p',
    icon: '👥',
    name: 'Grand 8-Star Co-Op Raid',
    desc: 'Built specifically for multi-character squads (2–8 allies) with massive scaling Duet & Barrage combos!',
    cards: [
      'duet_harmony',
      'duet_harmony',
      'duet_harmony',
      'ensemble_shieldwall',
      'ensemble_shieldwall',
      'tag_team_assist',
      'sync_barrage',
      'crowd_roar',
      'velvet_aftercare',
      'quick_cue'
    ]
  }
];

export const SPIRE_RELICS = [
  { id: 'gold_pin', icon: '✦', name: 'Golden Spotlight Pin', desc: 'Start every battle with +2 Strength.', effect: { startStr: 2 } },
  { id: 'silk_knot', icon: '🎀', name: 'Velvet Silk Knot', desc: 'Start every battle with +14 Shared Party Block.', effect: { startBlock: 14 } },
  { id: 'duet_ring', icon: '💍', name: 'Co-Op Duet Ring', desc: '+1 Turn-1 Mana for EVERY Hero whenever you have 2+ Squad Members!', effect: { coopEnergy: 1 } },
  { id: 'aftercare_tea', icon: '🥂', name: 'Warm Aftercare Flask', desc: 'Heal +12 Shared Party HP automatically after every victory.', effect: { postHeal: 12 } },
  { id: 'clean_seal', icon: '🕊️', name: 'Clean Ledger Seal', desc: '+15% extra Gold & +3 Conscience on every battle win!', effect: { cleanWin: true } },
  { id: 'shadow_mask', icon: '🎭', name: 'Syndicate Velvet Mask', desc: 'First Attack each turn deals +8 bonus damage (-1 Conscience/run).', effect: { firstHitBonus: 8 } },
  { id: 'conductor_baton', icon: '🎼', name: 'Maestro Baton', desc: 'Draw +1 extra card on Turn 1 of every encounter.', effect: { turn1Draw: 1 } },
  { id: 'velvet_dice', icon: '🎲', name: 'Lucky Penthouse Dice', desc: 'Gain +$30 bonus Gold after every combat.', effect: { postGold: 30 } },
  { id: 'fortress_curtain', icon: '🛡️', name: 'Iron Velvet Curtain', desc: 'At end of turn, retain up to 12 unused Shared Party Block!', effect: { retainBlock: 12 } },
  { id: 'muse_mirror', icon: '🪞', name: 'Muse Mirror Shard', desc: 'Every 3rd card played each turn grants +6 Shared Party Block.', effect: { thirdCardBlock: 6 } },
  { id: 'crimson_belt', icon: '🏆', name: 'Colosseum Champ Belt', desc: 'Start every battle with +3 Strength & +8 Shared Party Block!', effect: { startStr: 3, startBlock: 8 } },
  { id: 'astral_chalice', icon: '🌌', name: 'Astral Heart Chalice', desc: 'Heal +18 Shared Party HP & gain +$25 Gold after every battle!', effect: { postHeal: 18, postGold: 25 } },
  { id: 'ilonggo_charm', icon: '🌺', name: 'Iloilo Batchoy Lucky Charm', desc: 'Start every battle with +18 Shared Party Block & warm cozy vibes!', effect: { startBlock: 18 } },
  { id: 'chrono_metronome', icon: '⏳', name: 'Encore Metronome', desc: 'First Attack each turn deals +10 bonus damage & Draw +1 on Turn 1!', effect: { firstHitBonus: 10, turn1Draw: 1 } }
];

export const SPIRE_ACTS = [
  { act: 1, roman: 'I', icon: '🎭', name: 'Backstage Gauntlet', divider: '✦ ACT I · BACKSTAGE GAUNTLET ✦', subtitle: 'Opening Showdowns → Act I Boss' },
  { act: 2, roman: 'II', icon: '🕶️', name: 'Velvet Underworld', divider: '✦ ACT II · VELVET UNDERWORLD ✦', subtitle: 'Syndicate Streets → Act II Boss' },
  { act: 3, roman: 'III', icon: '🏟️', name: 'Crimson Colosseum', divider: '✦ ACT III · CRIMSON COLOSSEUM ✦', subtitle: 'Rivalry Arena → Act III Boss' },
  { act: 4, roman: 'IV', icon: '🌌', name: 'Astral Heart Summit', divider: '✦ ACT IV · ASTRAL HEART SUMMIT ✦', subtitle: 'Celestial Gauntlet → Grand Final Boss' }
];

// All Spire enemies scaled by +20% HP (3.6× baseline) & +75% Damage across all 4 Acts!
export const SPIRE_ENEMY_HP_MULTIPLIER = 3.6;
export const SPIRE_ENEMY_DMG_MULTIPLIER = 1.75;

export const SPIRE_ENEMIES = {
  // =========================================================================
  // ACT I — BACKSTAGE GAUNTLET (7 Varied Encounters · 2 Elites · 2 Bosses!)
  // =========================================================================
  act1: [
    {
      id: 'heckler_duo',
      name: 'Rowdy VIP Hecklers',
      icon: '🍸',
      artStyle: 'imp',
      hp: 137,
      intents: [
        { type: 'attack', val: 16, label: 'Snide Interruption' },
        { type: 'debuff', val: 11, label: 'Spilled Champagne (+Weak)' },
        { type: 'attack', val: 21, label: 'Table Slam' }
      ]
    },
    {
      id: 'paparazzi_swarm',
      name: 'Midnight Paparazzi Pack',
      icon: '📸',
      artStyle: 'diva',
      hp: 151,
      intents: [
        { type: 'attack', val: 18, label: 'Blinding Flash' },
        { type: 'block_attack', dmg: 12, block: 12, label: 'Lens Barricade' },
        { type: 'attack', val: 23, label: 'Tabloid Ambush' }
      ]
    },
    {
      id: 'rival_booker',
      name: 'Cutthroat Rival Agent',
      icon: '💼',
      artStyle: 'diva',
      hp: 173,
      intents: [
        { type: 'buff_attack', dmg: 14, str: 2, label: 'Poach Talent (+2 Str)' },
        { type: 'attack', val: 21, label: 'Contract Snare' },
        { type: 'block_attack', dmg: 16, block: 14, label: 'Legal Fine Print' }
      ]
    },
    {
      id: 'stage_gremlin_pack',
      packName: 'Backstage Gremlin Duo',
      pack: [
        {
          id: 'cable_gremlin',
          name: 'Sparky Cable Gremlin',
          icon: '🔌',
          artStyle: 'imp',
          hp: 86,
          intents: [
            { type: 'multi_attack', val: 7, hits: 2, label: 'Double Zap!' },
            { type: 'attack', val: 16, label: 'Cord Whip' },
            { type: 'buff_attack', dmg: 9, str: 2, label: 'Overclock (+2 Str)' }
          ]
        },
        {
          id: 'spotlight_imp',
          name: 'Giggling Spotlight Imp',
          icon: '💡',
          artStyle: 'imp',
          hp: 80,
          intents: [
            { type: 'debuff', val: 9, label: 'Dazzle Glare (+Weak)' },
            { type: 'heal_buff', heal: 16, healAllies: true, block: 10, buffAllies: true, label: 'Stage Crew Pep (+Heal/Blk)' },
            { type: 'attack', val: 14, label: 'Bulb Toss' }
          ]
        }
      ]
    },
    {
      id: 'gossip_twins',
      packName: 'Velvet Gossip Twins',
      pack: [
        {
          id: 'gossip_sis_a',
          name: 'Tabloid Twin Vivi',
          icon: '🗞️',
          artStyle: 'diva',
          hp: 90,
          intents: [
            { type: 'multi_attack', val: 6, hits: 2, label: 'Rapid Rumors' },
            { type: 'attack', val: 17, label: 'Hot Mic Drop' },
            { type: 'debuff', val: 10, label: 'Drama Shade (+Weak)' }
          ]
        },
        {
          id: 'gossip_sis_b',
          name: 'Glam Twin Gigi',
          icon: '💄',
          artStyle: 'diva',
          hp: 84,
          intents: [
            { type: 'heal_buff', heal: 18, healAllies: true, str: 2, buffAllies: true, label: 'Touch-Up Encore (+Heal/Str)' },
            { type: 'block_attack', dmg: 11, block: 12, label: 'Compact Mirror' },
            { type: 'attack', val: 15, label: 'Heel Stomp' }
          ]
        }
      ]
    },
    {
      id: 'velvet_slime',
      name: 'Bouncy Velvet Gel-Slime',
      icon: '🫧',
      artStyle: 'slime',
      hp: 164,
      intents: [
        { type: 'debuff', val: 14, label: 'Sticky Glitter Goo (+Weak)' },
        { type: 'heal_buff', heal: 22, block: 14, label: 'Gelatin Rebound (+22 HP)' },
        { type: 'attack', val: 25, label: 'Mega Jiggle Belly-Flop!' }
      ]
    },
    {
      id: 'caffeine_intern',
      name: 'Overcaffeinated Stage Intern',
      icon: '☕',
      artStyle: 'imp',
      hp: 138,
      intents: [
        { type: 'multi_attack', val: 7, hits: 3, label: 'Triple Espresso Rush!' },
        { type: 'buff_attack', dmg: 12, str: 2, label: 'Quad-Shot Refill (+2 Str)' },
        { type: 'block_attack', dmg: 14, block: 10, label: 'Clipboard Shield' }
      ]
    }
  ],
  elite1: [
    {
      id: 'velvet_bouncer',
      name: 'ELITE: The Crimson Door Enforcer',
      icon: '🦍',
      artStyle: 'bouncer',
      hp: 266,
      isElite: true,
      intents: [
        { type: 'block_attack', dmg: 21, block: 16, label: 'Velvet Rope Slam' },
        { type: 'buff_attack', dmg: 25, str: 3, label: 'Intimidating Stance (+3 Str)' },
        { type: 'attack', val: 32, label: 'Heavy Bounce' }
      ]
    },
    {
      id: 'twin_bouncers',
      packName: 'ELITE: Twin Velvet Gatekeepers',
      isElite: true,
      pack: [
        {
          id: 'gate_shielder',
          name: 'ELITE: Iron Velvet Sentinel',
          icon: '🛡️',
          artStyle: 'titan',
          isElite: true,
          hp: 156,
          intents: [
            { type: 'thorns_buff', thorns: 3, block: 18, label: 'Spiked Rope Guard (+3 Thorns)' },
            { type: 'block_attack', dmg: 15, block: 14, label: 'Doorframe Bash' },
            { type: 'heal_buff', heal: 16, healAllies: true, str: 2, buffAllies: true, label: 'Security Rally (+Heal/Str)' }
          ]
        },
        {
          id: 'gate_striker',
          name: 'ELITE: Brass Knuckle Brawler',
          icon: '🥊',
          artStyle: 'bouncer',
          isElite: true,
          hp: 148,
          intents: [
            { type: 'multi_attack', val: 10, hits: 2, label: 'One-Two Knockout!' },
            { type: 'attack', val: 23, label: 'VIP Toss' },
            { type: 'buff_attack', dmg: 14, str: 3, label: 'Pump Up (+3 Str)' }
          ]
        }
      ]
    }
  ],
  boss1: [
    {
      id: 'broadway_critic',
      name: 'ACT I BOSS: Lord Sterling, The Velvet Critic',
      shortLabel: 'Lord Sterling',
      icon: '🧐',
      artStyle: 'diva',
      hp: 353,
      isBoss: true,
      intents: [
        { type: 'attack', val: 25, label: 'Scathing First Review' },
        { type: 'block_attack', dmg: 21, block: 20, label: 'Ivory Tower Critique' },
        { type: 'buff_attack', dmg: 28, str: 3, label: 'One-Star Verdict (+3 Str)' },
        { type: 'attack', val: 39, label: 'CURTAIN-CLOSING PAN!' }
      ]
    },
    {
      id: 'diva_siren',
      name: 'ACT I BOSS: Countess Belladonna, Opera Siren',
      shortLabel: 'Countess Belladonna',
      icon: '🎼',
      artStyle: 'diva',
      hp: 338,
      isBoss: true,
      intents: [
        { type: 'multi_attack', val: 9, hits: 3, label: 'Glass-Shattering Aria!' },
        { type: 'debuff', val: 18, label: 'Hypnotic Ballad (+Weak)' },
        { type: 'heal_buff', heal: 28, block: 20, str: 2, label: 'Encore Ovation (+28 HP/+2 Str)' },
        { type: 'attack', val: 36, label: 'GRAND CRESCENDO FINALE!' }
      ]
    },
    {
      id: 'baron_hexwood',
      name: 'ACT I BOSS: Baron Hexwood, The Thorned Director',
      shortLabel: 'Baron Hexwood',
      icon: '🥀',
      artStyle: 'titan',
      hp: 345,
      isBoss: true,
      bossMechanic: 'Spiky briar fortress + life-draining vine lashes that ramp Thorns every cycle!',
      intents: [
        { type: 'thorns_buff', thorns: 4, block: 24, str: 2, label: 'Bramble Stage Wall (+4 Thorns/+24 Blk)' },
        { type: 'vampire_attack', val: 24, lifesteal: true, label: 'Crimson Vine Drain (Lifesteal)' },
        { type: 'multi_attack', val: 8, hits: 3, label: 'Rose-Thorn Flurry ×3!' },
        { type: 'block_attack', dmg: 31, block: 22, label: 'OVERGROWN FINAL CUT!' }
      ]
    }
  ],

  // =========================================================================
  // ACT II — VELVET UNDERWORLD (6 Varied Encounters · 2 Elites · 2 Bosses!)
  // =========================================================================
  act2: [
    {
      id: 'syndicate_fixer',
      name: 'Underground Venue Fixer',
      icon: '🕶️',
      artStyle: 'bouncer',
      hp: 230,
      intents: [
        { type: 'attack', val: 25, label: 'Protection Racket' },
        { type: 'debuff', val: 18, label: 'Whispered Threat (+Weak)' },
        { type: 'attack', val: 32, label: 'Back-Alley Shakedown' }
      ]
    },
    {
      id: 'corrupt_inspector',
      name: 'Corrupt Permit Inspector',
      icon: '📋',
      artStyle: 'mech',
      hp: 245,
      intents: [
        { type: 'block_attack', dmg: 21, block: 20, label: 'Red-Tape Lockout' },
        { type: 'attack', val: 30, label: 'Surprise Fine' },
        { type: 'buff_attack', dmg: 23, str: 3, label: 'Audit Escalation (+3 Str)' }
      ]
    },
    {
      id: 'scam_call_squad',
      packName: 'Cyber Scam-Bot Trio',
      pack: [
        {
          id: 'crypto_bot',
          name: 'Rugpull Crypto Bot',
          icon: '🤖',
          artStyle: 'mech',
          hp: 92,
          intents: [
            { type: 'multi_attack', val: 7, hits: 2, label: 'Pump & Dump!' },
            { type: 'attack', val: 17, label: 'Gas Fee Spike' }
          ]
        },
        {
          id: 'phishing_imp',
          name: 'Sneaky Phishing Imp',
          icon: '🎣',
          artStyle: 'imp',
          hp: 86,
          intents: [
            { type: 'debuff', val: 11, label: 'Fake Link Trap (+Weak)' },
            { type: 'vampire_attack', val: 14, lifesteal: true, label: 'Account Siphon (Drain)' }
          ]
        },
        {
          id: 'popup_drone',
          name: 'Pop-Up Firewall Drone',
          icon: '📡',
          artStyle: 'mech',
          hp: 90,
          intents: [
            { type: 'heal_buff', block: 14, buffAllies: true, label: 'Ad-Wall Shield (+All Blk)' },
            { type: 'attack', val: 15, label: 'Spam Laser' }
          ]
        }
      ]
    },
    {
      id: 'neon_vampire',
      name: 'Penthouse Velvet Vampire',
      icon: '🧛',
      artStyle: 'vampire',
      hp: 228,
      intents: [
        { type: 'vampire_attack', val: 24, lifesteal: true, label: 'Crimson Fang Bite (Drain)' },
        { type: 'block_attack', dmg: 18, block: 18, label: 'Shadow Cloak Veil' },
        { type: 'multi_attack', val: 11, hits: 3, label: 'Midnight Bat Flurry!' }
      ]
    },
    {
      id: 'loan_shark_duo',
      packName: 'Loan Shark & Ledger Boss',
      pack: [
        {
          id: 'shark_enforcer',
          name: 'Velvet Loan Shark',
          icon: '🦈',
          artStyle: 'bouncer',
          hp: 146,
          intents: [
            { type: 'attack', val: 24, label: 'Compound Chomp' },
            { type: 'multi_attack', val: 11, hits: 2, label: 'Twin Fin Slash' },
            { type: 'block_attack', dmg: 17, block: 14, label: 'Shark Skin' }
          ]
        },
        {
          id: 'ledger_accountant',
          name: 'Shady Tax Goblin',
          icon: '🧮',
          artStyle: 'imp',
          hp: 118,
          intents: [
            { type: 'heal_buff', heal: 22, healAllies: true, str: 3, buffAllies: true, label: 'Interest Rate Hike (+Heal/Str)' },
            { type: 'debuff', val: 12, label: 'Freeze Assets (+Weak)' },
            { type: 'attack', val: 16, label: 'Abacus Bonk' }
          ]
        }
      ]
    },
    {
      id: 'spiky_cactus_mech',
      name: 'Paparazzi Thorns-Mech',
      icon: '🌵',
      artStyle: 'mech',
      hp: 238,
      intents: [
        { type: 'thorns_buff', thorns: 4, block: 22, label: 'Razor Flash Armor (+4 Thorns)' },
        { type: 'multi_attack', val: 13, hits: 2, label: 'Needle Quill Volley!' },
        { type: 'attack', val: 30, label: 'Cactus Body-Check' }
      ]
    }
  ],
  elite2: [
    {
      id: 'shadow_mogul',
      name: 'ELITE: Duchess Noir of the Black Market',
      icon: '🖤',
      artStyle: 'vampire',
      hp: 346,
      isElite: true,
      intents: [
        { type: 'attack', val: 30, label: 'Obsidian Gambit' },
        { type: 'buff_attack', dmg: 26, str: 4, label: 'Syndicate Pressure (+4 Str)' },
        { type: 'block_attack', dmg: 33, block: 22, label: 'Hostile Takeover' }
      ]
    },
    {
      id: 'vault_automatons',
      packName: 'ELITE: Syndicate Vault Guardians',
      isElite: true,
      pack: [
        {
          id: 'vault_turret',
          name: 'ELITE: Vault Laser Turret',
          icon: '🔫',
          artStyle: 'mech',
          isElite: true,
          hp: 188,
          intents: [
            { type: 'multi_attack', val: 9, hits: 3, label: 'Tri-Beam Lock-On!' },
            { type: 'buff_attack', dmg: 20, str: 3, label: 'Overcharge Optics (+3 Str)' },
            { type: 'attack', val: 31, label: 'Vault Cannon!' }
          ]
        },
        {
          id: 'vault_core',
          name: 'ELITE: Vault Aegis Core',
          icon: '💎',
          artStyle: 'mech',
          isElite: true,
          hp: 196,
          intents: [
            { type: 'heal_buff', heal: 24, healAllies: true, block: 20, buffAllies: true, label: 'Aegis Repair (+All Heal/Blk)' },
            { type: 'thorns_buff', thorns: 4, block: 18, label: 'Electric Hull (+4 Thorns)' },
            { type: 'debuff', val: 16, label: 'EMP Jammer (+Weak)' }
          ]
        }
      ]
    }
  ],
  boss2: [
    {
      id: 'emperor_spotlight',
      name: 'ACT II BOSS: Sovereign Vance, Syndicate King',
      shortLabel: 'Sovereign Vance',
      icon: '👑',
      artStyle: 'titan',
      hp: 468,
      isBoss: true,
      intents: [
        { type: 'buff_attack', dmg: 28, str: 3, label: 'Sovereign Overture (+3 Str)' },
        { type: 'block_attack', dmg: 32, block: 26, label: 'Gilded Curtain Fortress' },
        { type: 'attack', val: 42, label: 'Shattering Encore!' },
        { type: 'debuff', val: 28, label: 'Eclipse of Fame (+Weak)' }
      ]
    },
    {
      id: 'madam_roulette',
      name: 'ACT II BOSS: Madam Roulette, Velvet High-Roller',
      shortLabel: 'Madam Roulette',
      icon: '🎰',
      artStyle: 'diva',
      hp: 452,
      isBoss: true,
      intents: [
        { type: 'multi_attack', val: 13, hits: 3, label: 'Triple-Seven Jackpot!' },
        { type: 'vampire_attack', val: 32, lifesteal: true, label: 'House Always Wins (Drain)' },
        { type: 'thorns_buff', thorns: 5, block: 28, str: 3, label: 'Rigged Wheel (+5 Thorns/+3 Str)' },
        { type: 'attack', val: 44, label: 'ALL-IN ROYAL FLUSH!' }
      ]
    },
    {
      id: 'chrono_maestro',
      name: 'ACT II BOSS: Chrono-Clockwork Maestro',
      shortLabel: 'Chrono Maestro',
      icon: '⏳',
      artStyle: 'titan',
      hp: 460,
      isBoss: true,
      bossMechanic: 'Manipulates tempo with rapid 4-hit Pendulum Barrages, Rewind Heals & Weakening Time-Locks!',
      intents: [
        { type: 'multi_attack', val: 10, hits: 4, label: 'Pendulum Tempo ×4!' },
        { type: 'debuff', val: 26, label: 'Time-Freeze Coda (+Weak)' },
        { type: 'heal_buff', heal: 36, block: 30, str: 3, label: 'Rewind the Tape (+36 HP/+30 Blk/+3 Str)' },
        { type: 'attack', val: 46, label: 'MIDNIGHT CHIME OBLITERATION!' }
      ]
    }
  ],

  // =========================================================================
  // ACT III — CRIMSON COLOSSEUM (6 Varied Encounters · 2 Elites · 2 Bosses!)
  // =========================================================================
  act3: [
    {
      id: 'luchador_duo',
      packName: 'Colosseum Tag-Team Legends',
      pack: [
        {
          id: 'masked_luchador',
          name: 'El Rayo 619 Luchador',
          icon: '🤼',
          artStyle: 'bouncer',
          hp: 174,
          intents: [
            { type: 'multi_attack', val: 13, hits: 2, label: '619 Hurricanrana!' },
            { type: 'buff_attack', dmg: 19, str: 3, label: 'Crowd Pop (+3 Str)' },
            { type: 'attack', val: 29, label: 'Top-Rope Splash!' }
          ]
        },
        {
          id: 'tombstone_heavy',
          name: 'Deadman Cage Heavy',
          icon: '⚰️',
          artStyle: 'titan',
          hp: 192,
          intents: [
            { type: 'block_attack', dmg: 22, block: 22, label: 'Gong of Doom' },
            { type: 'attack', val: 34, label: 'Velvet Tombstone Slam!' },
            { type: 'debuff', val: 20, label: 'Chilling Stare (+Weak)' }
          ]
        }
      ]
    },
    {
      id: 'quiz_tyrant',
      name: 'Millionaire Quizmaster Golem',
      icon: '❓',
      artStyle: 'mech',
      hp: 324,
      intents: [
        { type: 'debuff', val: 24, label: 'Trick 50:50 Question (+Weak)' },
        { type: 'multi_attack', val: 14, hits: 2, label: 'Double Buzzer Shock!' },
        { type: 'heal_buff', heal: 34, block: 24, str: 3, label: 'Phone-a-Friend Lifeline (+34 HP)' },
        { type: 'attack', val: 44, label: 'FINAL ANSWER NUKE!' }
      ]
    },
    {
      id: 'ninja_obstacle_bot',
      name: 'Warped Wall Obstacle Titan',
      icon: '🏯',
      artStyle: 'titan',
      hp: 338,
      intents: [
        { type: 'block_attack', dmg: 26, block: 30, label: 'Salmon Ladder Armor' },
        { type: 'multi_attack', val: 16, hits: 2, label: 'Spinning Log Bash!' },
        { type: 'thorns_buff', thorns: 5, block: 26, label: 'Spiked Trampoline (+5 Thorns)' },
        { type: 'attack', val: 42, label: 'MOUNT MIDORIYAMA CRUSH!' }
      ]
    },
    {
      id: 'mirror_doppelgangers',
      packName: 'Dark Mirror Doppelgangers',
      pack: [
        {
          id: 'evil_freder_shadow',
          name: 'Shadow Freder Phantom',
          icon: '😈',
          artStyle: 'vampire',
          hp: 178,
          intents: [
            { type: 'multi_attack', val: 12, hits: 3, label: 'Shadow Blade Combo!' },
            { type: 'buff_attack', dmg: 22, str: 3, label: 'Dark Code Override (+3 Str)' }
          ]
        },
        {
          id: 'evil_grax_shadow',
          name: 'Shadow Nurse Grax',
          icon: '🖤',
          artStyle: 'diva',
          hp: 172,
          intents: [
            { type: 'vampire_attack', val: 24, lifesteal: true, label: 'Dark Syringe Drain' },
            { type: 'heal_buff', heal: 28, healAllies: true, block: 18, buffAllies: true, label: 'Night Shift Ward (+All Heal/Blk)' }
          ]
        }
      ]
    },
    {
      id: 'void_slime_trio',
      packName: 'Prismatic Velvet Slime Trio',
      pack: [
        {
          id: 'crimson_slime',
          name: 'Crimson Acid Slime',
          icon: '🟥',
          artStyle: 'slime',
          hp: 118,
          intents: [
            { type: 'attack', val: 24, label: 'Boiling Jelly Smash' },
            { type: 'multi_attack', val: 10, hits: 2, label: 'Acid Splatters' }
          ]
        },
        {
          id: 'violet_slime',
          name: 'Violet Spore Slime',
          icon: '🟪',
          artStyle: 'slime',
          hp: 116,
          intents: [
            { type: 'debuff', val: 16, label: 'Dizzy Goo (+Weak)' },
            { type: 'thorns_buff', thorns: 3, block: 16, label: 'Crystal Jelly (+3 Thorns)' }
          ]
        },
        {
          id: 'gold_slime',
          name: 'Golden Honey Slime',
          icon: '🟨',
          artStyle: 'slime',
          hp: 114,
          intents: [
            { type: 'heal_buff', heal: 22, healAllies: true, str: 2, buffAllies: true, label: 'Royal Jelly Feast (+All Heal/Str)' },
            { type: 'attack', val: 19, label: 'Sticky Bounce' }
          ]
        }
      ]
    },
    {
      id: 'mad_multiverse_mage',
      name: 'Broken-Heart Multiverse Sorcerer',
      icon: '🌀',
      artStyle: 'ghost',
      hp: 326,
      intents: [
        { type: 'multi_attack', val: 12, hits: 3, label: 'Mirror Dimension Shards!' },
        { type: 'debuff', val: 24, label: 'Timeline Fracture (+Weak)' },
        { type: 'heal_buff', heal: 36, block: 22, label: 'Time Stone Rewind (+36 HP)' },
        { type: 'attack', val: 45, label: 'COLLAPSING UNIVERSE!' }
      ]
    }
  ],
  elite3: [
    {
      id: 'colosseum_champion',
      name: 'ELITE: The Undefeated Cage Titan',
      icon: '🏆',
      artStyle: 'titan',
      hp: 448,
      isElite: true,
      intents: [
        { type: 'thorns_buff', thorns: 5, block: 28, str: 4, label: 'Championship Roar (+5 Thorns/+4 Str)' },
        { type: 'multi_attack', val: 14, hits: 3, label: 'Triple German Suplex!' },
        { type: 'attack', val: 46, label: 'PEOPLE\'S ELBOW DROP!' }
      ]
    },
    {
      id: 'twin_valkyries',
      packName: 'ELITE: Solar & Lunar Diva Valkyries',
      isElite: true,
      pack: [
        {
          id: 'solar_valkyrie',
          name: 'ELITE: Solar Spotlight Valkyrie',
          icon: '☀️',
          artStyle: 'diva',
          isElite: true,
          hp: 242,
          intents: [
            { type: 'multi_attack', val: 12, hits: 3, label: 'Sunburst Lance!' },
            { type: 'heal_buff', heal: 28, healAllies: true, str: 3, buffAllies: true, label: 'Golden Encore (+All Heal/Str)' }
          ]
        },
        {
          id: 'lunar_valkyrie',
          name: 'ELITE: Lunar Eclipse Valkyrie',
          icon: '🌙',
          artStyle: 'ghost',
          isElite: true,
          hp: 242,
          intents: [
            { type: 'vampire_attack', val: 30, lifesteal: true, label: 'Moonlight Drain' },
            { type: 'debuff', val: 22, label: 'Lunar Veil (+Weak)' }
          ]
        }
      ]
    }
  ],
  boss3: [
    {
      id: 'titan_gauntlet_lord',
      name: 'ACT III BOSS: Lord Snapos, The Multiverse Producer',
      shortLabel: 'Lord Snapos',
      icon: '🧤',
      artStyle: 'titan',
      hp: 585,
      isBoss: true,
      intents: [
        { type: 'block_attack', dmg: 34, block: 32, label: 'Reality Stone Rewrite' },
        { type: 'multi_attack', val: 15, hits: 3, label: 'Phase 4 Reboot Barrage!' },
        { type: 'vampire_attack', val: 36, lifesteal: true, label: 'Soul Stone Harvest (Drain)' },
        { type: 'buff_attack', dmg: 44, str: 4, label: 'INEVITABLE FINGER SNAP (+4 Str)!' }
      ]
    },
    {
      id: 'crimson_empress_hydra',
      name: 'ACT III BOSS: Empress Seraphina, Stage Dragon',
      shortLabel: 'Empress Seraphina',
      icon: '🐉',
      artStyle: 'dragon',
      hp: 605,
      isBoss: true,
      intents: [
        { type: 'multi_attack', val: 14, hits: 3, label: 'Three-Headed Pyrotechnics!' },
        { type: 'thorns_buff', thorns: 6, block: 34, label: 'Molten Sequins (+6 Thorns)' },
        { type: 'buff_attack', dmg: 34, str: 5, label: 'Dragon Encore Roar (+5 Str)' },
        { type: 'attack', val: 52, label: 'CRIMSON METEOR DIVE!' }
      ]
    },
    {
      id: 'twin_phantom_divas',
      name: 'ACT III BOSS: Twin Phantom Divas — Scarlet & Ivory',
      shortLabel: 'Scarlet & Ivory',
      icon: '🎭',
      artStyle: 'diva',
      hp: 620,
      isBoss: true,
      bossMechanic: 'Duo Act III Boss! Scarlet unleashes relentless multi-strikes while Ivory shields, heals & buffs both!',
      pack: [
        {
          id: 'phantom_diva_scarlet',
          name: 'Scarlet, Crimson Blade Diva',
          shortLabel: 'Scarlet',
          icon: '🌹',
          artStyle: 'diva',
          hp: 340,
          isBoss: true,
          intents: [
            { type: 'multi_attack', val: 12, hits: 3, label: 'Crimson Waltz ×3!' },
            { type: 'buff_attack', dmg: 28, str: 4, label: 'Bloodlight Crescendo (+4 Str)' },
            { type: 'vampire_attack', val: 32, lifesteal: true, label: 'Velvet Fang Encore (Drain)' },
            { type: 'attack', val: 48, label: 'SCARLET CURTAIN SLASH!' }
          ]
        },
        {
          id: 'phantom_diva_ivory',
          name: 'Ivory, Porcelain Aria Diva',
          shortLabel: 'Ivory',
          icon: '🕊️',
          artStyle: 'diva',
          hp: 280,
          isBoss: true,
          intents: [
            { type: 'heal_buff', heal: 34, healAllies: true, block: 28, buffAllies: true, str: 2, label: 'Duet Harmony (+Heal/Blk/+2 Str All)' },
            { type: 'debuff', val: 24, label: 'Chilling Soprano (+Weak)' },
            { type: 'block_attack', dmg: 26, block: 32, label: 'Ivory Mirror Ward' },
            { type: 'multi_attack', val: 11, hits: 3, label: 'Shattered Porcelain ×3!' }
          ]
        }
      ]
    }
  ],

  // =========================================================================
  // ACT IV — ASTRAL HEART SUMMIT (5 Varied Encounters · 2 Elites · 2 FINAL BOSSES!)
  // =========================================================================
  act4: [
    {
      id: 'astral_sentinels',
      packName: 'Astral Spear & Shield Sentinels',
      pack: [
        {
          id: 'astral_spear',
          name: 'Astral Spear Sentinel',
          icon: '⚔️',
          artStyle: 'titan',
          hp: 228,
          intents: [
            { type: 'multi_attack', val: 15, hits: 2, label: 'Starlight Skewer!' },
            { type: 'buff_attack', dmg: 28, str: 4, label: 'Constellation Focus (+4 Str)' }
          ]
        },
        {
          id: 'astral_shield',
          name: 'Astral Shield Sentinel',
          icon: '🛡️',
          artStyle: 'mech',
          hp: 238,
          intents: [
            { type: 'heal_buff', block: 32, buffAllies: true, str: 2, label: 'Nebula Phalanx (+All Blk/Str)' },
            { type: 'thorns_buff', thorns: 5, block: 28, label: 'Star-Spike Ward (+5 Thorns)' },
            { type: 'attack', val: 32, label: 'Meteor Shield Slam' }
          ]
        }
      ]
    },
    {
      id: 'starlight_leviathan',
      name: 'Starlight Velvet Leviathan',
      icon: '🐋',
      artStyle: 'dragon',
      hp: 432,
      intents: [
        { type: 'vampire_attack', val: 36, lifesteal: true, label: 'Cosmic Undertow (Drain)' },
        { type: 'block_attack', dmg: 32, block: 36, label: 'Nebula Shell' },
        { type: 'attack', val: 52, label: 'STARFALL BREACH!' }
      ]
    },
    {
      id: 'chrono_archon',
      name: 'Chrono Spotlight Archon',
      icon: '⏳',
      artStyle: 'ghost',
      hp: 418,
      intents: [
        { type: 'multi_attack', val: 15, hits: 3, label: 'Temporal Echo ×3!' },
        { type: 'heal_buff', heal: 42, block: 28, str: 3, label: 'Hourglass Reset (+42 HP/+3 Str)' },
        { type: 'debuff', val: 30, label: 'Stasis Distortion (+Weak)' }
      ]
    },
    {
      id: 'phantom_choir',
      packName: 'Spectral Phantom Choir',
      pack: [
        {
          id: 'soprano_wraith',
          name: 'Soprano Star-Wraith',
          icon: '👻',
          artStyle: 'ghost',
          hp: 152,
          intents: [
            { type: 'multi_attack', val: 11, hits: 2, label: 'High-C Wail' },
            { type: 'attack', val: 26, label: 'Phantom Note' }
          ]
        },
        {
          id: 'tenor_wraith',
          name: 'Tenor Mask-Wraith',
          icon: '🎭',
          artStyle: 'ghost',
          hp: 156,
          intents: [
            { type: 'debuff', val: 20, label: 'Haunting Chorus (+Weak)' },
            { type: 'vampire_attack', val: 22, lifesteal: true, label: 'Soul Harmony (Drain)' }
          ]
        },
        {
          id: 'alto_wraith',
          name: 'Alto Harp-Wraith',
          icon: '🎶',
          artStyle: 'ghost',
          hp: 150,
          intents: [
            { type: 'heal_buff', heal: 26, healAllies: true, block: 18, buffAllies: true, label: 'Celestial Hymn (+Choir Heal/Blk)' },
            { type: 'attack', val: 22, label: 'Resonant Chord' }
          ]
        }
      ]
    },
    {
      id: 'obsidian_colossus',
      name: 'Obsidian Encore Colossus',
      icon: '🗿',
      artStyle: 'titan',
      hp: 458,
      intents: [
        { type: 'thorns_buff', thorns: 6, block: 38, label: 'Monolith Aegis (+6 Thorns)' },
        { type: 'buff_attack', dmg: 36, str: 4, label: 'Tectonic Stomp (+4 Str)' },
        { type: 'attack', val: 56, label: 'OBSIDIAN CATACLYSM!' }
      ]
    }
  ],
  elite4: [
    {
      id: 'spire_twin_wardens',
      packName: 'ELITE: Twin Spire Heart Wardens',
      isElite: true,
      pack: [
        {
          id: 'warden_shield',
          name: 'ELITE: Spire Shield Warden',
          icon: '🛡️',
          artStyle: 'titan',
          isElite: true,
          hp: 290,
          intents: [
            { type: 'heal_buff', block: 36, buffAllies: true, heal: 24, healAllies: true, label: 'Bastion Resonance (+All Blk/Heal)' },
            { type: 'thorns_buff', thorns: 6, block: 32, label: 'Spire Spike Wall (+6 Thorns)' },
            { type: 'attack', val: 34, label: 'Sanctum Crush' }
          ]
        },
        {
          id: 'warden_spear',
          name: 'ELITE: Spire Spear Warden',
          icon: '🗡️',
          artStyle: 'vampire',
          isElite: true,
          hp: 286,
          intents: [
            { type: 'multi_attack', val: 14, hits: 3, label: 'Piercing Skewer ×3!' },
            { type: 'buff_attack', dmg: 30, str: 4, label: 'Sharpen Astral Edge (+4 Str)' },
            { type: 'attack', val: 46, label: 'HEART-SEEKER THRUST!' }
          ]
        }
      ]
    },
    {
      id: 'eclipse_archfiend',
      name: 'ELITE: Archfiend of the Broken Crown',
      icon: '👿',
      artStyle: 'dragon',
      hp: 545,
      isElite: true,
      intents: [
        { type: 'multi_attack', val: 16, hits: 3, label: 'Triple Eclipse Cleave!' },
        { type: 'vampire_attack', val: 40, lifesteal: true, label: 'Sovereign Blood Tithe (Drain)' },
        { type: 'buff_attack', dmg: 38, str: 5, label: 'Crown of Ruin (+5 Str)' }
      ]
    }
  ],
  boss4: [
    {
      id: 'corrupt_heart_spire',
      name: 'FINAL BOSS: The Velvet Heart of the Spire',
      shortLabel: 'The Velvet Heart',
      icon: '❤️‍🔥',
      artStyle: 'heart',
      hp: 760,
      isBoss: true,
      intents: [
        { type: 'thorns_buff', thorns: 6, block: 36, str: 3, label: 'Beat of Death (+6 Thorns/+3 Str)' },
        { type: 'multi_attack', val: 13, hits: 4, label: 'Blood Shots ×4!' },
        { type: 'debuff', val: 34, label: 'Debilitating Pulse (+Weak)' },
        { type: 'attack', val: 62, label: 'ECHO OF ETERNITY!' }
      ]
    },
    {
      id: 'celestial_director_omega',
      name: 'FINAL BOSS: Grand Director Omega',
      shortLabel: 'Director Omega',
      icon: '🌌',
      artStyle: 'heart',
      isBoss: true,
      pack: [
        {
          id: 'director_omega_core',
          name: 'FINAL BOSS: Grand Director Omega',
          shortLabel: 'Director Omega',
          icon: '🌌',
          artStyle: 'heart',
          hp: 635,
          isBoss: true,
          intents: [
            { type: 'multi_attack', val: 15, hits: 3, label: 'Cosmic Symphony ×3!' },
            { type: 'buff_attack', dmg: 36, str: 4, label: 'Rewrite Destiny (+4 Str)' },
            { type: 'block_attack', dmg: 38, block: 38, label: 'Astral Stage Barrier' },
            { type: 'attack', val: 58, label: 'FINAL CURTAIN SUPERNOVA!' }
          ]
        },
        {
          id: 'starlight_marionette',
          name: 'Starlight Marionette',
          icon: '🎎',
          artStyle: 'diva',
          hp: 195,
          intents: [
            { type: 'heal_buff', heal: 32, healAllies: true, block: 26, buffAllies: true, label: 'Puppet Strings (+Boss Heal/Blk)' },
            { type: 'debuff', val: 20, label: 'Spotlight Glare (+Weak)' },
            { type: 'multi_attack', val: 10, hits: 2, label: 'Ribbon Lash ×2' }
          ]
        }
      ]
    },
    {
      id: 'eclipse_sovereign',
      name: 'FINAL BOSS: The Eclipse Sovereign',
      shortLabel: 'Eclipse Sovereign',
      icon: '🌑',
      artStyle: 'heart',
      hp: 785,
      isBoss: true,
      bossMechanic: 'Alternates between impenetrable Lunar Eclipse shields, Soul-Draining Void beams & devastating 5-hit Solar Flares!',
      intents: [
        { type: 'block_attack', dmg: 40, block: 46, label: 'Total Lunar Eclipse (+46 Blk)' },
        { type: 'vampire_attack', val: 42, lifesteal: true, label: 'Umbral Corona Drain (Lifesteal)' },
        { type: 'multi_attack', val: 12, hits: 5, label: 'SOLAR FLARE BARRAGE ×5!' },
        { type: 'buff_attack', dmg: 56, str: 5, label: 'CATACLYSMIC ECLIPSE BEAM (+5 Str)!' }
      ]
    }
  ]
};

export function getSpireActMeta(act = 1) {
  const idx = Math.max(1, Math.min(4, Number(act) || 1)) - 1;
  return SPIRE_ACTS[idx] || SPIRE_ACTS[0];
}

export function getSpireEnemyPool(act = 1, kind = 'battle') {
  const n = Math.max(1, Math.min(4, Number(act) || 1));
  if (kind === 'boss') return SPIRE_ENEMIES[`boss${n}`] || SPIRE_ENEMIES.boss1;
  if (kind === 'elite') return SPIRE_ENEMIES[`elite${n}`] || SPIRE_ENEMIES.elite1;
  return SPIRE_ENEMIES[`act${n}`] || SPIRE_ENEMIES.act1;
}

export const SPIRE_MORAL_EVENTS = [
  {
    id: 'spire_bribe_case',
    icon: '💼',
    title: 'The Forgotten Backstage Briefcase',
    desc: 'Between Spire floors, your squad discovers an unguarded cash briefcase dropped by a shady syndicate promoter — alongside a frantic rookie singer who had her tour deposit stolen.',
    choices: [
      {
        art: 'angel_return',
        anim: 'radiant',
        label: '🕊️ Return the deposit directly to the rookie artist (Clean Conscience!)',
        tag: 'LEGAL · +10 Conscience · -8 Heat · +28 Shared Party HP · Free Virtue Card',
        effects: { conscience: 10, heat: -8, heal: 28, addCard: 'radical_honesty', futureKind: 'clean_ally' }
      },
      {
        art: 'shadow_cash',
        anim: 'shadow',
        label: '🕶️ Pocket the unmarked syndicate cash & slip into the shadows (Illegal!)',
        tag: 'ILLEGAL · +$180 Run Gold · +$650 Studio Cash · -12 Conscience · +14 Heat · Shadow Card',
        effects: { conscience: -12, heat: 14, runGold: 180, studioCash: 650, addCard: 'back_alley_bribe', futureKind: 'syndicate_trace' }
      },
      {
        art: 'balanced_relic',
        anim: 'gold',
        label: '⚖️ Split it fairly—return her exact deposit and tip the stage crew the rest',
        tag: 'BALANCED · +5 Conscience · +$60 Gold · Random Relic!',
        effects: { conscience: 5, runGold: 60, grantRelic: true }
      }
    ]
  },
  {
    id: 'spire_rigged_audition',
    icon: '🎭',
    title: 'The Rigged Spotlight Audition',
    desc: 'A powerful producer offers your squad an instant Relic and fast-track sponsorship if you quietly sabotage a rival indie troupe\'s soundboard before the next Act.',
    choices: [
      {
        art: 'refuse_sabotage',
        anim: 'radiant',
        label: '🕊️ Refuse flatly & tip off the indie troupe so everyone competes fairly',
        tag: 'LEGAL · +12 Conscience · -6 Heat · Upgrade a Card + Heal 24 Party HP',
        effects: { conscience: 12, heat: -6, heal: 24, upgradeRandom: true, futureKind: 'indie_gratitude' }
      },
      {
        art: 'sabotage_relic',
        anim: 'crimson',
        label: '🕶️ Sabotage their sound cues quietly for the Relic & payoff (Illegal!)',
        tag: 'ILLEGAL · Free Relic · +$150 Gold · -14 Conscience · +16 Heat · Shadow Card',
        effects: { conscience: -14, heat: 16, runGold: 150, grantRelic: true, addCard: 'leaked_scandal', futureKind: 'sabotage_rumor' }
      },
      {
        art: 'rehearse_vitality',
        anim: 'emerald',
        label: '✨ Walk past cleanly & rehearse your own squad instead (+16 Max Party HP)',
        tag: 'NEUTRAL · +16 Max Shared Party HP & +16 Heal',
        effects: { maxHp: 16, heal: 16 }
      }
    ]
  },
  {
    id: 'spire_midnight_vault',
    icon: '💎',
    title: 'The Enchanted Velvet Vault',
    desc: 'An ancient backstage chandelier hums with golden energy — offering to enchant a card in your deck, or trade your moral peace for forbidden Syndicate power.',
    choices: [
      {
        art: 'golden_enchant',
        anim: 'arcane',
        label: '✦ Enchant a random card in your deck with Golden Stage Magic',
        tag: 'ST-SPIRE 2 ENCHANT · Free Card Enchantment + Heal 18 Party HP',
        effects: { enchantRandom: true, heal: 18, conscience: 3 }
      },
      {
        art: 'blood_pact',
        anim: 'crimson',
        label: '🩸 Sign the Forbidden Syndicate Pact (Massive Power, Heavy Guilt!)',
        tag: 'FORBIDDEN · Gain Syndicate Pact + Relic · -15 Conscience · +15 Heat',
        effects: { addCard: 'blood_contract', grantRelic: true, conscience: -15, heat: 15, futureKind: 'syndicate_debt' }
      },
      {
        art: 'warm_huddle',
        anim: 'emerald',
        label: '🥂 Host a warm squad huddle & restore 42 Shared Party HP',
        tag: 'CO-OP WARMTH · +42 Shared Party HP & +4 Conscience',
        effects: { heal: 42, conscience: 4 }
      }
    ]
  },
  {
    id: 'spire_colosseum_wager',
    icon: '🏟️',
    title: 'The Colosseum Promoter\'s Wager',
    desc: 'A flashy wrestling promoter in velvet sunglasses waves a shiny belt: "Double your fame! Take my mystery Relic crate or step into my charity clinic booth!"',
    choices: [
      {
        art: 'mystery_crate',
        anim: 'gold',
        label: '🎁 Crack open the Mystery Relic Crate (+Free Relic & +12 Max Party HP!)',
        tag: 'TREASURE · Free Relic · +12 Max Shared Party HP',
        effects: { grantRelic: true, maxHp: 12, heal: 12 }
      },
      {
        art: 'nurse_clinic',
        anim: 'emerald',
        label: '🩺 Volunteer at the Backstage Nurse Station (Warm Ilonggo Care!)',
        tag: 'CLEAN · Full +50 Shared Party HP · Upgrade a Card · +8 Conscience',
        effects: { heal: 50, upgradeRandom: true, conscience: 8, heat: -5 }
      },
      {
        art: 'rigged_bet',
        anim: 'shadow',
        label: '💰 Rig the Colosseum Betting Sheet for a fast windfall',
        tag: 'RISKY · +$220 Run Gold · +$700 Cash · -10 Conscience · +12 Heat',
        effects: { runGold: 220, studioCash: 700, conscience: -10, heat: 12 }
      }
    ]
  },
  {
    id: 'spire_astral_mirror',
    icon: '🌌',
    title: 'The Astral Encore Mirror',
    desc: 'High in the Spire clouds, a floating celestial mirror reflects your duo\'s strongest memories — offering cosmic power before the summit!',
    choices: [
      {
        art: 'astral_forge',
        anim: 'arcane',
        label: '✨ Upgrade AND Enchant cards in your deck (+20 Party HP)',
        tag: 'ASTRAL FORGE · Upgrade Random Card · Enchant Random Card · +20 HP',
        effects: { upgradeRandom: true, enchantRandom: true, heal: 20 }
      },
      {
        art: 'heart_bond',
        anim: 'radiant',
        label: '💖 Deepen Your Co-Op Bond (+24 Max Shared Party HP & +35 Heal!)',
        tag: 'HEART BOND · +24 Max Shared Party HP · +35 Heal · +6 Conscience',
        effects: { maxHp: 24, heal: 35, conscience: 6 }
      },
      {
        art: 'gilded_mirror',
        anim: 'gold',
        label: '💎 Claim the Mirror\'s Gilded Treasure (+$160 Gold & Free Relic)',
        tag: 'FORTUNE · Free Relic · +$160 Run Gold',
        effects: { grantRelic: true, runGold: 160 }
      }
    ]
  },
  {
    id: 'spire_iloilo_feast',
    icon: '🍜',
    title: 'Midnight La Paz Batchoy & Halo-Halo Cart',
    desc: 'Somehow, halfway up a gothic Spire, a cheerful Iloilo auntie is serving steaming bowls of La Paz Batchoy and icy Ube Halo-Halo with fairy lights!',
    choices: [
      {
        art: 'batchoy_feast',
        anim: 'emerald',
        label: '🍜 Share a steaming bowl of Special Batchoy (+48 Party HP & +14 Max HP!)',
        tag: 'NAMIT GID! · +14 Max Party HP · +48 Heal · +5 Conscience',
        effects: { maxHp: 14, heal: 48, conscience: 5 }
      },
      {
        art: 'halo_sugar',
        anim: 'arcane',
        label: '🍧 Grab Ube Halo-Halo & upgrade a card from pure sugar energy!',
        tag: 'SWEET BOOST · Upgrade Random Card · +$90 Gold · +24 Heal',
        effects: { upgradeRandom: true, runGold: 90, heal: 24, conscience: 3 }
      },
      {
        art: 'lucky_charm',
        anim: 'gold',
        label: '🌺 Leave a generous tip for the cart & receive her Lucky Charm Relic + Potion!',
        tag: 'BLESSING · Free Relic · Free Potion · +8 Conscience',
        effects: { grantRelic: true, grantPotion: true, conscience: 8, heat: -4 }
      }
    ]
  }
];

const CLASS_RELICS = KAWAII_HERO_CLASSES.map((h) => h.relic).filter(Boolean);

export function getSpireCardDef(cardId, balanceSnapshot = null) {
  const base =
    SPIRE_CARDS.find((c) => c.id === cardId) ||
    ALL_KAWAII_CLASS_SPIRE_CARDS.find((c) => c.id === cardId) ||
    SPIRE_CARDS[0];
  return balanceSnapshot ? applySpireCardSnapshot(base, balanceSnapshot) : base;
}

export function getSpireRelicDef(relicId) {
  return (
    SPIRE_RELICS.find((r) => r.id === relicId) ||
    CLASS_RELICS.find((r) => r.id === relicId) ||
    SPIRE_RELICS[0]
  );
}

export function getSpirePotionDef(potId) {
  return SPIRE_POTIONS.find((p) => p.id === potId) || SPIRE_POTIONS[0];
}

export function getEnchantmentDef(enchId) {
  return SPIRE_ENCHANTMENTS.find((e) => e.id === enchId) || null;
}

export function formatCardDesc(cardInst, balanceSnapshot = null) {
  const def = getSpireCardDef(cardInst.cardId || cardInst.id, balanceSnapshot);
  const upg = Boolean(cardInst.upgraded);
  const dmg = upg && def.upgDmg ? def.upgDmg : def.dmg || 0;
  const block = upg && def.upgBlock ? def.upgBlock : def.block || 0;
  const heal = upg && def.upgHeal ? def.upgHeal : def.heal || 0;
  const strength = upg && def.upgStrength ? def.upgStrength : def.strength || 0;
  const draw = upg && def.upgDraw ? def.upgDraw : def.draw || 0;
  const poison = upg && def.upgPoison ? def.upgPoison : def.poison || 0;
  const doom = upg && def.upgDoom ? def.upgDoom : def.doom || 0;
  const energy = upg && def.upgEnergy ? def.upgEnergy : def.energy || 0;
  const vuln = upg && def.upgVuln ? def.upgVuln : def.vuln || 0;
  let txt = (def.desc || '')
    .replace('{dmg}', String(dmg))
    .replace('{block}', String(block))
    .replace('{heal}', String(heal))
    .replace('{strength}', String(strength))
    .replace('{draw}', String(draw))
    .replace('{poison}', String(poison))
    .replace('{doom}', String(doom))
    .replace('{energy}', String(energy))
    .replace('{vuln}', String(vuln));
  const balNote = upg ? def._balanceNotesUpg : def._balanceNotesBase;
  const balRev = upg ? (def._balanceRevUpg || def._balanceRevBase) : def._balanceRevBase;
  if (balNote && balRev > 0) {
    txt += ` [⚖️ v${balRev}: ${balNote}]`;
  }
  if (cardInst.enchantment) {
    const e = getEnchantmentDef(cardInst.enchantment);
    if (e) txt += ` [${e.icon} ${e.name}: ${e.desc}]`;
  }
  return txt;
}
