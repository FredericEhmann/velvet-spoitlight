// Velvet & Spotlight — 🃏🔥 VELVET HEARTHSTONE 2v2: ALL 36 KAWAII HERO CLASSES, HERO POWERS & CARD LIBRARY
// Every single one of the 36 classes (including Balmog, Estelle, Odetta, Pharsia, Raphaela, Valen & Zhaskor!)
// has a unique 2-Mana Hero Power + 4 Signature Class Cards!

import { KAWAII_HERO_CLASSES, getKawaiiHeroClass } from './kawaiiHeroClasses.js';
import { applyHsCardSnapshot, applyHsHeroPowerSnapshot } from '../engine/autoBalanceTelemetry.js';

// =========================================================================
// 1. ALL 29 UNIQUE HEARTHSTONE CLASS HERO POWERS (2 Mana, Once Per Turn!)
// =========================================================================
export const HERO_POWER_BY_CLASS = {
  knight:          { name: 'Iron Guard',      icon: '🛡️', cost: 2, target: 'none',       kind: 'summon',      token: { name: 'Chibi Squire', icon: '⚔️', atk: 1, hp: 3, taunt: true }, desc: 'Summon a 1/3 Squire with Taunt.' },
  ninja:           { name: 'Venom Kunai',     icon: '🗡️', cost: 2, target: 'enemy_any',  kind: 'dmg_poison',  dmg: 2, desc: 'Deal 2 dmg to any enemy (3 dmg to damaged minions!).' },
  defect:          { name: 'Channel Orb',     icon: '⚡', cost: 2, target: 'none',       kind: 'orb_zap',     dmg: 2, armor: 2, desc: 'Zap a random enemy for 2 dmg & gain +2 Team Armor.' },
  druid:           { name: 'Cultivate Bloom', icon: '🌿', cost: 2, target: 'none',       kind: 'druid_shift', rampMana: 1, armor: 2, buffAtk: 2, buffHp: 2, desc: 'RAMP & VALUE! +1 Shared Max Mana (up to 16!) & +2 Armor (at Max Mana: Draw 1 & +2/+2 ally!).' },
  dark_druid:      { name: 'Blighted Leyline',icon: '🍄', cost: 2, target: 'none',       kind: 'dark_spores', selfDmg: 2, rampMana: 1, gainManaNow: 1, aoeDmg: 2, heal: 4, desc: 'DARK RAMP & VALUE! Pay 2 HP: +1 Shared Max Mana (up to 16!) & +1 Mana now (at Max: Draw 1, 2 AoE & +4 HP!).' },
  priest:          { name: 'Lesser Heal',     icon: '✨', cost: 2, target: 'none',       kind: 'heal_team',   heal: 4, desc: 'Restore +4 Shared Team HP (and heal injured allies +2).' },
  shadow_priest:   { name: 'Mind Spike',      icon: '🔮', cost: 2, target: 'enemy_any',  kind: 'drain',       dmg: 2, heal: 2, desc: 'Deal 2 dmg to any enemy & restore +2 Shared Team HP.' },
  paladin:         { name: 'Reinforce',       icon: '🌟', cost: 2, target: 'none',       kind: 'summon',      token: { name: 'Silver Recruit', icon: '🛡️', atk: 1, hp: 1, divineShield: true }, desc: 'Summon a 1/1 Recruit with Divine Shield.' },
  dark_knight:     { name: 'Blood Tap',       icon: '🖤', cost: 2, target: 'none',       kind: 'life_tap',    selfDmg: 2, draw: 1, buffAtk: 2, desc: 'Pay 2 Team HP: Draw 1 card & give an ally +2 Attack.' },
  elemental_mage:  { name: 'Fireblast',       icon: '🔥', cost: 2, target: 'enemy_any',  kind: 'dmg',         dmg: 2, desc: 'Deal 2 Fire damage to any enemy minion or hero.' },
  necromancer:     { name: 'Raise Skelly',    icon: '💀', cost: 2, target: 'none',       kind: 'summon',      token: { name: 'Risen Skelly', icon: '💀', atk: 2, hp: 1, rush: true }, desc: 'Summon a 2/1 Skeleton with Rush.' },
  beastmaster:     { name: 'Call Wolf Cub',   icon: '🐺', cost: 2, target: 'none',       kind: 'summon',      token: { name: 'Fluffy Cub', icon: '🐺', atk: 2, hp: 2 }, desc: 'Summon a 2/2 Fluffy Wolf Cub.' },
  gordian:         { name: 'Mystic Zap',      icon: '🛸', cost: 2, target: 'enemy_any',  kind: 'gord_zap',    dmg: 2, faceDmg: 1, desc: 'Deal 2 dmg to target enemy + 1 arcane splash to Enemy Face.' },
  jeny_bat:        { name: 'Crimson Swoop',   icon: '🦇', cost: 2, target: 'enemy_any',  kind: 'drain',       dmg: 2, heal: 2, desc: 'Swoop for 2 Lifesteal damage to any enemy.' },
  tigreon:         { name: 'Fearless Aegis',  icon: '🛡️', cost: 2, target: 'none',       kind: 'armor_up',    armor: 4, desc: 'Gain +4 Shared Team Armor!' },
  esmeral:         { name: 'Stardust Steal',  icon: '🌌', cost: 2, target: 'none',       kind: 'steal_armor', armor: 3, dmg: 1, desc: 'Steal up to 3 enemy Armor & gain +3 Team Armor + 1 Face dmg.' },
  redpool:         { name: 'Chimichanga!',    icon: '🌮', cost: 2, target: 'none',       kind: 'taco_chaos',  dmg: 2, heal: 2, desc: 'Heal +2 Team HP & throw a 2-dmg taco at a random enemy!' },
  clawverine:      { name: 'SNIKT! Slash',    icon: '🦡', cost: 2, target: 'enemy_any',  kind: 'claw_buff',   dmg: 2, buffAtk: 1, desc: 'Deal 2 dmg to an enemy & give a friendly minion +1 Attack.' },
  titanos:         { name: 'Power Stone',     icon: '🧤', cost: 2, target: 'ally_minion',kind: 'buff_minion', buffAtk: 2, buffHp: 2, desc: 'Give a friendly minion +2/+2 (or +2 Armor if board empty).' },
  von_doom:        { name: 'Deploy Doombot',  icon: '🎭', cost: 2, target: 'none',       kind: 'summon',      token: { name: 'Mini Doombot', icon: '🤖', atk: 1, hp: 2, deathrattle: { kind: 'dmg_random', dmg: 2 } }, desc: 'Summon a 1/2 Doombot (Deathrattle: 2 random dmg).' },
  summoner:        { name: 'Call Star Fairy', icon: '🧚', cost: 2, target: 'none',       kind: 'summon',      token: { name: 'Star Fairy', icon: '🧚', atk: 1, hp: 2, lifesteal: true }, desc: 'Summon a 1/2 Star Fairy with Lifesteal.' },
  timemaster:      { name: 'Chrono Insight',  icon: '⏳', cost: 2, target: 'none',       kind: 'draw_armor',  draw: 1, armor: 1, desc: 'Draw 1 card & gain +1 Team Armor.' },
  demonhunter:     { name: 'Fel Glaive',      icon: '😈', cost: 2, target: 'enemy_any',  kind: 'fel_strike',  minionDmg: 3, faceDmg: 2, desc: 'Deal 3 dmg to an enemy minion, or 2 dmg to Enemy Face.' },
  dragonwhisperer: { name: 'Hatch Whelp',     icon: '🐉', cost: 2, target: 'none',       kind: 'summon',      token: { name: 'Fire Whelp', icon: '🐉', atk: 2, hp: 2 }, desc: 'Summon a cute 2/2 Fire Whelp.' },
  thornir:         { name: 'Storm Spark',     icon: '⚡', cost: 2, target: 'none',       kind: 'multi_zap',   hits: 2, dmg: 1, faceDmg: 1, desc: 'Strike 2 random enemies for 1 dmg + 1 Lightning to Enemy Face.' },
  dreadlord:       { name: 'Carrion Bat',     icon: '🧛', cost: 2, target: 'none',       kind: 'dark_drain',  aoeDmg: 1, heal: 2, desc: 'Deal 1 dmg to ALL enemy minions & restore +2 Team HP.' },
  orc_axewarrior:  { name: 'Bloodlust Roar',  icon: '🪓', cost: 2, target: 'ally_minion',kind: 'buff_rush',   buffAtk: 3, buffHp: 0, desc: 'Give a friendly minion +3 Attack & Rush (or deal 2 Face dmg).' },
  coder:           { name: 'Hotfix.js',       icon: '💻', cost: 2, target: 'none',       kind: 'coder_patch', draw: 1, shieldAlly: true, desc: 'Draw 1 card & give a random ally Divine Shield!' },
  dictator:        { name: 'Iron Decree',     icon: '🎖️', cost: 2, target: 'none',       kind: 'summon_arm',  armor: 2, token: { name: 'Royal Guard', icon: '💂', atk: 1, hp: 2, taunt: true }, desc: 'Gain +2 Team Armor & summon a 1/2 Taunt Guard!' },
  balmog:          { name: 'Cyclone Chop',    icon: '🪓', cost: 2, target: 'none',       kind: 'dark_drain',  aoeDmg: 1, heal: 2, desc: 'Spin axe: 1 dmg to ALL enemy minions & restore +2 Team HP!' },
  estelle:         { name: 'Moonlight Link',  icon: '🌙', cost: 2, target: 'none',       kind: 'heal_team',   heal: 4, desc: 'Emerald Moonbeam! Restore +4 Shared Team HP & heal injured allies +2.' },
  odetta:          { name: 'Swan Melody',     icon: '🦢', cost: 2, target: 'none',       kind: 'orb_zap',     dmg: 2, armor: 2, desc: 'Musical Swan Note: 2 dmg to a random enemy & +2 Team Armor.' },
  pharsia:         { name: 'Crow Mark',       icon: '🦅', cost: 2, target: 'enemy_any',  kind: 'gord_zap',    dmg: 2, faceDmg: 1, desc: 'Mark enemy for 2 dmg + 1 crimson raven splash to Enemy Face!' },
  raphaela:        { name: 'Angel Wings',     icon: '🪽', cost: 2, target: 'none',       kind: 'heal_team',   heal: 3, desc: 'Restore +3 Team HP & uplift allies with holy speed!' },
  valen:           { name: 'Wind Sickle',     icon: '🌪️', cost: 2, target: 'none',       kind: 'multi_zap',   hits: 2, dmg: 1, faceDmg: 1, desc: 'Twin wind blades hit 2 random enemies for 1 dmg + 1 to Face!' },
  zhaskor:         { name: 'Nightmaric Spawn',icon: '👁️', cost: 2, target: 'none',       kind: 'summon',      token: { name: 'Void Spawn', icon: '👁️', atk: 2, hp: 1, rush: true }, desc: 'Summon a 2/1 Nightmaric Spawn with Rush!' },
  freder_seric:    { name: 'Up the Beanstalk',icon: '🌱', cost: 2, target: 'none',       kind: 'beanstalk_ramp', rampMana: 1, draw: 1, buffAtk: 2, buffHp: 2, desc: 'BEANSTALK RAMP! +1 Shared Max Mana (up to 16!) & Draw 1 card (at Max: Draw 1 & +2/+2 ally!).' },
  // === 🃏 CONSTRUCTED HEARTHSTONE ARCHETYPE HERO POWERS ===
  hs_ladder_druid:       { name: 'Scarab Shapeshift', icon: '🕷️', cost: 2, target: 'none',      kind: 'scarab_shift', armor: 2, token: { name: 'Spiderling', icon: '🕷️', atk: 2, hp: 1, rush: true }, desc: 'Gain +2 Team Armor & summon a 2/1 Rush Spiderling!' },
  hs_pirate_rogue:       { name: 'Wicked Dagger',     icon: '🏴‍☠️', cost: 2, target: 'enemy_any', kind: 'claw_buff',    dmg: 2, buffAtk: 2, desc: 'Deal 2 Dagger dmg to any enemy & give an ally +2 Attack!' },
  hs_freeze_burn_mage:   { name: 'Frostfire Bolt',    icon: '❄️', cost: 2, target: 'enemy_any', kind: 'frost_zap',    dmg: 2, desc: 'Deal 2 dmg to any enemy & Freeze target minion!' },
  hs_odd_control_warrior:{ name: 'Tank Up!',          icon: '🛡️', cost: 2, target: 'none',      kind: 'armor_up',     armor: 5, desc: 'Upgraded Odd Warrior! Gain +5 Shared Team Armor!' },
  hs_handlock_warlock:   { name: 'Life Tap',          icon: '💀', cost: 2, target: 'none',      kind: 'life_tap',     selfDmg: 2, draw: 1, buffAtk: 1, desc: 'Pay 2 Team HP: Draw 1 card & empower an ally +1 Attack!' },
  hs_libram_paladin:     { name: 'Silver Hand Call',  icon: '⚔️', cost: 2, target: 'none',      kind: 'summon',       token: { name: 'Silver Hand Recruit', icon: '🛡️', atk: 2, hp: 2, divineShield: true }, desc: 'Summon a 2/2 Silver Hand Recruit with Divine Shield!' },
  hs_overload_shaman:    { name: 'Totemic Surge',     icon: '⚡', cost: 2, target: 'none',      kind: 'multi_zap',    hits: 2, dmg: 1, faceDmg: 2, desc: 'Lightning Overload: 1 dmg to 2 random enemies + 2 to Enemy Face!' },
  hs_beast_hunter:       { name: 'Steady Shot',       icon: '🏹', cost: 2, target: 'enemy_any', kind: 'dmg',          dmg: 3, desc: 'Iconic Hunter Hero Power: Deal 3 Piercing dmg to any enemy!' },
  hs_dragon_priest:      { name: 'Greater Heal',      icon: '🐉', cost: 2, target: 'none',      kind: 'heal_team',    heal: 5, desc: 'Restore +5 Shared Team HP & heal all friendly minions +2!' },
  hs_frost_plague_dk:    { name: 'Ghoul Charge',      icon: '🥶', cost: 2, target: 'none',      kind: 'summon',       token: { name: 'Frail Ghoul', icon: '💀', atk: 2, hp: 1, rush: true, deathrattle: { kind: 'dmg_random', dmg: 1 } }, desc: 'Summon a 2/1 Rush Ghoul (Deathrattle: 1 Plague dmg)!' }
};

// =========================================================================
// 2. SIGNATURE HEARTHSTONE CLASS CARDS FOR ALL 29 CLASSES (4 UNIQUE EACH = 116!)
// =========================================================================
export const CLASS_CARDS_BY_HERO = {
  knight: [
    { id: 'hs_kni_1', name: 'Vanguard Page',    kind: 'minion', cost: 1, atk: 1, hp: 3, icon: '🛡️', taunt: true, desc: 'Taunt.' },
    { id: 'hs_kni_2', name: 'Dawn Shieldbash',  kind: 'spell',  cost: 2, icon: '🔨', target: 'enemy_any', fx: { dmg: 3, armor: 3 }, desc: 'Deal 3 dmg & gain +3 Team Armor.' },
    { id: 'hs_kni_3', name: 'Royal Lancer',     kind: 'minion', cost: 4, atk: 4, hp: 5, icon: '⚔️', rush: true, divineShield: true, desc: 'Rush, Divine Shield.' },
    { id: 'hs_kni_4', name: 'Champion Charge',  kind: 'spell',  cost: 5, icon: '👑', target: 'none', fx: { buffAllAtk: 2, buffAllHp: 2, armor: 5 }, desc: 'Give ALL friendly minions +2/+2 & +5 Team Armor!' }
  ],
  ninja: [
    { id: 'hs_nin_1', name: 'Kawaii Shuriken',  kind: 'spell',  cost: 1, icon: '🗡️', target: 'enemy_any', fx: { dmg: 2, draw: 1 }, desc: 'Deal 2 dmg & Draw 1 card.' },
    { id: 'hs_nin_2', name: 'Venom Viper',      kind: 'minion', cost: 2, atk: 2, hp: 3, icon: '🐍', poisonous: true, rush: true, desc: 'Rush, Poisonous (instantly slays any minion!).' },
    { id: 'hs_nin_3', name: 'Shadow Clone',     kind: 'minion', cost: 3, atk: 4, hp: 2, icon: '🥷', charge: true, desc: 'Charge! Strikes Face or minions right away.' },
    { id: 'hs_nin_4', name: 'Lotus Assassinate',kind: 'spell',  cost: 5, icon: '☠️', target: 'enemy_minion', fx: { destroy: true, faceDmg: 3 }, desc: 'Destroy an enemy minion & deal 3 dmg to Enemy Face!' }
  ],
  defect: [
    { id: 'hs_def_1', name: 'Zap Drone',        kind: 'minion', cost: 1, atk: 2, hp: 1, icon: '⚡', battlecry: { kind: 'dmg_random', dmg: 1 }, desc: 'Battlecry: Deal 1 dmg to a random enemy.' },
    { id: 'hs_def_2', name: 'Frost Barrier',    kind: 'spell',  cost: 2, icon: '❄️', target: 'none', fx: { armor: 6, freezeAllEnemy: true }, desc: '+6 Team Armor & Freeze a random enemy minion!' },
    { id: 'hs_def_3', name: 'Arcane Turret',    kind: 'minion', cost: 4, atk: 4, hp: 5, icon: '🤖', divineShield: true, taunt: true, desc: 'Taunt, Divine Shield.' },
    { id: 'hs_def_4', name: 'Hyper Beam!',      kind: 'spell',  cost: 6, icon: '💥', target: 'none', fx: { aoeEnemy: 4, faceDmg: 3 }, desc: 'Deal 4 dmg to ALL enemy minions & 3 to Enemy Face!' }
  ],
  druid: [
    { id: 'hs_dru_1', name: 'Llanowar Sprout',    kind: 'minion', cost: 1, atk: 1, hp: 2, icon: '🌱', battlecry: { kind: 'ramp_mana', rampMana: 1, draw: 1 }, desc: 'MTG Mana Dork! Battlecry: +1 Shared Max Mana & Draw 1 card!' },
    { id: 'hs_dru_2', name: 'Wild Overgrowth',    kind: 'spell',  cost: 3, icon: '🌿', target: 'none', fx: { rampMana: 2, draw: 2 }, desc: 'MEGA RAMP & DRAW! +2 Shared Max Mana & Draw 2 cards!' },
    { id: 'hs_dru_3', name: 'Ancient of Lore',    kind: 'minion', cost: 6, atk: 6, hp: 7, icon: '🦌', taunt: true, battlecry: { kind: 'ramp_mana', rampMana: 1, heal: 5, draw: 2 }, desc: '6/7 Taunt! Battlecry: +1 Shared Max Mana, Draw 2 cards & +5 Team HP!' },
    { id: 'hs_dru_4', name: 'Worldtree Colossus', kind: 'minion', cost: 9, atk: 11, hp: 12, icon: '🌳', taunt: true, rush: true, battlecry: { kind: 'titan_stomp', heal: 6, draw: 1, buffAllAtk: 2, buffAllHp: 2 }, desc: '11/12 COLOSSUS! Taunt, Rush. Battlecry: Draw 1, +6 HP & all allies +2/+2!' }
  ],
  dark_druid: [
    { id: 'hs_ddr_1', name: 'Deep-Shadow Elf',    kind: 'minion', cost: 1, atk: 2, hp: 1, icon: '🍄', battlecry: { kind: 'ramp_mana', rampMana: 1, draw: 1 }, deathrattle: { kind: 'aoe_enemy', dmg: 1 }, desc: 'Golgari Mana Dork! Battlecry: +1 Shared Max Mana & Draw 1! Deathrattle: 1 AoE.' },
    { id: 'hs_ddr_2', name: 'Dark Overgrowth',    kind: 'spell',  cost: 3, icon: '🌑', target: 'none', fx: { rampMana: 2, draw: 1, aoeEnemy: 2 }, desc: 'GOLGARI RAMP & VALUE! +2 Shared Max Mana, Draw 1 & 2 AoE dmg!' },
    { id: 'hs_ddr_3', name: 'Blighted Ancient',   kind: 'minion', cost: 6, atk: 7, hp: 8, icon: '🪲', taunt: true, lifesteal: true, battlecry: { kind: 'draw', draw: 2 }, desc: '7/8 Taunt, Lifesteal! Battlecry: Draw 2 cards!' },
    { id: 'hs_ddr_4', name: 'Eclipse World-Wurm', kind: 'minion', cost: 9, atk: 12, hp: 11, icon: '🐍', rush: true, poisonous: true, lifesteal: true, battlecry: { kind: 'draw', draw: 1 }, desc: '12/11 APEX WURM! Rush, Poisonous, Lifesteal! Battlecry: Draw 1!' }
  ],
  priest: [
    { id: 'hs_pri_1', name: 'Holy Smite',       kind: 'spell',  cost: 1, icon: '☀️', target: 'enemy_any', fx: { dmg: 3 }, desc: 'Deal 3 Holy damage to any enemy.' },
    { id: 'hs_pri_2', name: 'Angel Cleric',     kind: 'minion', cost: 2, atk: 2, hp: 4, icon: '🕊️', battlecry: { kind: 'heal_team', heal: 4 }, desc: 'Battlecry: Restore +4 Shared Team HP.' },
    { id: 'hs_pri_3', name: 'Holy Nova',        kind: 'spell',  cost: 4, icon: '✨', target: 'none', fx: { aoeEnemy: 2, healTeam: 5, healAllies: 2 }, desc: 'Deal 2 dmg to ALL enemies & Heal Team +5!' },
    { id: 'hs_pri_4', name: 'Seraphim Archon',  kind: 'minion', cost: 6, atk: 5, hp: 7, icon: '👼', taunt: true, lifesteal: true, divineShield: true, desc: 'Taunt, Divine Shield, Lifesteal!' }
  ],
  shadow_priest: [
    { id: 'hs_spr_1', name: 'Void Whisper',     kind: 'spell',  cost: 1, icon: '🔮', target: 'enemy_any', fx: { dmg: 2, healTeam: 2 }, desc: 'Deal 2 Shadow dmg & restore +2 Team HP.' },
    { id: 'hs_spr_2', name: 'Mind Flayer',      kind: 'minion', cost: 3, atk: 3, hp: 4, icon: '👁️', lifesteal: true, battlecry: { kind: 'dmg_face', dmg: 2 }, desc: 'Lifesteal. Battlecry: Deal 2 dmg to Enemy Face.' },
    { id: 'hs_spr_3', name: 'Psychic Scream',   kind: 'spell',  cost: 5, icon: '💜', target: 'none', fx: { aoeEnemy: 3, healTeam: 4 }, desc: 'Blast ALL enemy minions for 3 & Heal +4 HP!' },
    { id: 'hs_spr_4', name: 'Void Leviathan',   kind: 'minion', cost: 7, atk: 6, hp: 7, icon: '🌌', lifesteal: true, rush: true, desc: 'Rush, Lifesteal! Massive team health swing.' }
  ],
  paladin: [
    { id: 'hs_pal_1', name: 'Righteous Chibi',  kind: 'minion', cost: 1, atk: 1, hp: 2, icon: '🌟', taunt: true, divineShield: true, desc: 'Taunt, Divine Shield.' },
    { id: 'hs_pal_2', name: 'Blessing of Kings',kind: 'spell',  cost: 4, icon: '👑', target: 'ally_minion', fx: { buffAtk: 4, buffHp: 4, divineShield: true }, desc: 'Give a friendly minion +4/+4 & Divine Shield!' },
    { id: 'hs_pal_3', name: 'Consecration',     kind: 'spell',  cost: 4, icon: '✨', target: 'none', fx: { aoeEnemy: 2, faceDmg: 2, armor: 3 }, desc: 'Deal 2 dmg to ALL enemies + 2 Face & +3 Armor!' },
    { id: 'hs_pal_4', name: 'Sunlord Tyrion',   kind: 'minion', cost: 7, atk: 6, hp: 7, icon: '🛡️', taunt: true, divineShield: true, deathrattle: { kind: 'armor_up', armor: 8 }, desc: 'Taunt, Divine Shield. Deathrattle: +8 Team Armor!' }
  ],
  dark_knight: [
    { id: 'hs_dk_1',  name: 'Blood Squire',     kind: 'minion', cost: 1, atk: 3, hp: 2, icon: '🩸', battlecry: { kind: 'self_dmg', dmg: 2 }, desc: '3/2 powerhouse! Battlecry: Pay 2 Team HP.' },
    { id: 'hs_dk_2',  name: 'Soul Siphon',      kind: 'spell',  cost: 3, icon: '🖤', target: 'enemy_any', fx: { dmg: 4, healTeam: 4 }, desc: 'Drain 4 dmg & Heal +4 Shared Team HP!' },
    { id: 'hs_dk_3',  name: 'Runeblade Knight', kind: 'minion', cost: 4, atk: 5, hp: 4, icon: '⚔️', rush: true, lifesteal: true, desc: 'Rush, Lifesteal.' },
    { id: 'hs_dk_4',  name: 'Abyssal Obliterate',kind:'spell',  cost: 6, icon: '💀', target: 'none', fx: { aoeEnemy: 4, healTeam: 5 }, desc: 'Deal 4 dmg to ALL enemy minions & Heal +5 HP!' }
  ],
  elemental_mage: [
    { id: 'hs_mag_1', name: 'Frostbolt',        kind: 'spell',  cost: 2, icon: '❄️', target: 'enemy_any', fx: { dmg: 3, freeze: true }, desc: 'Deal 3 dmg & Freeze target minion!' },
    { id: 'hs_mag_2', name: 'Arcane Intellect', kind: 'spell',  cost: 3, icon: '📘', target: 'none', fx: { draw: 2, armor: 2 }, desc: 'Draw 2 cards & gain +2 Arcane Armor.' },
    { id: 'hs_mag_3', name: 'Kawaii Fireball!', kind: 'spell',  cost: 4, icon: '🔥', target: 'enemy_any', fx: { dmg: 6 }, desc: 'Iconic 6 Fire damage to ANY enemy!' },
    { id: 'hs_mag_4', name: 'Flamestrike!',     kind: 'spell',  cost: 6, icon: '☄️', target: 'none', fx: { aoeEnemy: 5 }, desc: 'Rain meteors: Deal 5 dmg to ALL enemy minions!' }
  ],
  necromancer: [
    { id: 'hs_nec_1', name: 'Graveyard Duo',    kind: 'spell',  cost: 2, icon: '💀', target: 'none', fx: { summonCount: 2, token: { name: 'Bone Pup', icon: '💀', atk: 2, hp: 1, rush: true } }, desc: 'Summon two 2/1 Rush Skeletons!' },
    { id: 'hs_nec_2', name: 'Bone Shielder',    kind: 'minion', cost: 3, atk: 2, hp: 4, icon: '🦴', taunt: true, deathrattle: { kind: 'summon', token: { name: 'Mini Skelly', icon: '💀', atk: 2, hp: 2 } }, desc: 'Taunt. Deathrattle: Summon a 2/2 Skelly.' },
    { id: 'hs_nec_3', name: 'Corpse Explosion', kind: 'spell',  cost: 4, icon: '💥', target: 'none', fx: { aoeEnemy: 3, faceDmg: 2 }, desc: 'Deal 3 dmg to ALL enemy minions & 2 Face!' },
    { id: 'hs_nec_4', name: 'Cute Lich King',   kind: 'minion', cost: 7, atk: 6, hp: 7, icon: '👑', taunt: true, battlecry: { kind: 'summon', token: { name: 'Death Guard', icon: '💀', atk: 3, hp: 3, rush: true } }, desc: 'Taunt. Battlecry: Summon a 3/3 Rush Guard!' }
  ],
  beastmaster: [
    { id: 'hs_bea_1', name: 'Timber Wolfie',    kind: 'minion', cost: 1, atk: 2, hp: 2, icon: '🐺', battlecry: { kind: 'buff_all', atk: 1, hp: 0 }, desc: 'Battlecry: Give all allies +1 Attack!' },
    { id: 'hs_bea_2', name: 'Unleash the Pups', kind: 'spell',  cost: 3, icon: '🐾', target: 'none', fx: { summonCount: 3, token: { name: 'Swift Pup', icon: '🐶', atk: 1, hp: 2, rush: true } }, desc: 'Summon three 1/2 Rush Pups!' },
    { id: 'hs_bea_3', name: 'Savannah Lion',    kind: 'minion', cost: 5, atk: 5, hp: 5, icon: '🦁', deathrattle: { kind: 'summon2', token: { name: 'Lion Cub', icon: '🐱', atk: 2, hp: 2 } }, desc: 'Deathrattle: Summon two 2/2 Lion Cubs!' },
    { id: 'hs_bea_4', name: 'King Krush Rex',   kind: 'minion', cost: 7, atk: 7, hp: 7, icon: '🦖', charge: true, desc: 'CHARGE! 7/7 Giant Dino straight to Face!' }
  ],
  gordian: [
    { id: 'hs_gor_1', name: 'Mystic Orb',       kind: 'spell',  cost: 2, icon: '🔵', target: 'enemy_any', fx: { dmg: 3, freeze: true }, desc: 'Deal 3 dmg & Stun/Freeze target minion!' },
    { id: 'hs_gor_2', name: 'Hoverboard Mage',  kind: 'minion', cost: 3, atk: 3, hp: 4, icon: '🛸', battlecry: { kind: 'dmg_random', dmg: 2 }, desc: 'Battlecry: Zap a random enemy for 2 dmg.' },
    { id: 'hs_gor_3', name: 'Energy Field',     kind: 'spell',  cost: 4, icon: '🌀', target: 'none', fx: { aoeEnemy: 3, draw: 1 }, desc: 'Deal 3 dmg to ALL enemy minions & Draw 1!' },
    { id: 'hs_gor_4', name: 'MYSTIC GUSH!',     kind: 'spell',  cost: 6, icon: '🔥', target: 'enemy_any', fx: { dmg: 8, aoeEnemy: 2 }, desc: '8 dmg Mega-Laser to target + 2 dmg to ALL foes!' }
  ],
  jeny_bat: [
    { id: 'hs_jen_1', name: 'Velvet Batling',   kind: 'minion', cost: 1, atk: 2, hp: 2, icon: '🦇', lifesteal: true, desc: 'Lifesteal.' },
    { id: 'hs_jen_2', name: 'Crimson Heel Dive',kind: 'spell',  cost: 2, icon: '💜', target: 'enemy_any', fx: { dmg: 3, healTeam: 3 }, desc: 'Deal 3 dmg & Heal +3 Team HP!' },
    { id: 'hs_jen_3', name: 'Nightwing Queen',  kind: 'minion', cost: 4, atk: 4, hp: 4, icon: '🦇', charge: true, lifesteal: true, desc: 'Charge, Lifesteal!' },
    { id: 'hs_jen_4', name: 'BEAST DRIVE: BAT!',kind: 'spell',  cost: 6, icon: '🌙', target: 'enemy_any', fx: { dmg: 7, healTeam: 7 }, desc: '7 Lifesteal damage + huge Team heal!' }
  ],
  tigreon: [
    { id: 'hs_tig_1', name: 'Attack Wave',      kind: 'spell',  cost: 2, icon: '🔨', target: 'none', fx: { aoeEnemy: 2, armor: 2 }, desc: 'Earth shockwaves: 2 dmg to ALL enemy minions & +2 Armor!' },
    { id: 'hs_tig_2', name: 'Dawn Shieldwall',  kind: 'minion', cost: 3, atk: 2, hp: 6, icon: '🛡️', taunt: true, divineShield: true, desc: 'Taunt, Divine Shield! Unbreakable wall.' },
    { id: 'hs_tig_3', name: 'Sacred Hammer',    kind: 'spell',  cost: 4, icon: '⚡', target: 'enemy_any', fx: { dmg: 4, armor: 6, freeze: true }, desc: 'Shove & Knock-Up! 4 dmg, Freeze & +6 Team Armor!' },
    { id: 'hs_tig_4', name: 'IMPLOSION SLAM!',  kind: 'spell',  cost: 6, icon: '🌟', target: 'none', fx: { aoeEnemy: 4, freezeAllEnemy: true, armor: 8 }, desc: '4 AoE dmg, Freeze enemy & +8 Team Armor!' }
  ],
  esmeral: [
    { id: 'hs_esm_1', name: 'Frostmoon Scarf',  kind: 'spell',  cost: 2, icon: '🛡️', target: 'none', fx: { armor: 6, draw: 1 }, desc: 'Gain +6 Team Armor & Draw 1 card!' },
    { id: 'hs_esm_2', name: 'Stardust Dancer',  kind: 'minion', cost: 3, atk: 3, hp: 4, icon: '💫', divineShield: true, rush: true, desc: 'Rush, Divine Shield.' },
    { id: 'hs_esm_3', name: 'Shield Siphon',    kind: 'spell',  cost: 4, icon: '🌌', target: 'enemy_any', fx: { dmg: 4, stealArmor: 6, armor: 4 }, desc: 'Deal 4 dmg, steal enemy Armor & +4 Team Armor!' },
    { id: 'hs_esm_4', name: 'Falling Starmoon', kind: 'minion', cost: 6, atk: 6, hp: 6, icon: '🌠', rush: true, divineShield: true, battlecry: { kind: 'armor_up', armor: 6 }, desc: 'Rush, Divine Shield. Battlecry: +6 Armor!' }
  ],
  redpool: [
    { id: 'hs_dp_1',  name: 'Twin Katana!',     kind: 'spell',  cost: 1, icon: '⚔️', target: 'enemy_any', fx: { dmg: 3 }, desc: 'Deal 3 sassy katana damage!' },
    { id: 'hs_dp_2',  name: 'Taco Truck Guy',   kind: 'minion', cost: 3, atk: 3, hp: 4, icon: '🌮', battlecry: { kind: 'heal_team', heal: 5 }, desc: 'Battlecry: Feed squad +5 Shared HP!' },
    { id: 'hs_dp_3',  name: '4th-Wall Merc',    kind: 'minion', cost: 4, atk: 4, hp: 3, icon: '💥', windfury: true, rush: true, desc: 'Rush, Windfury (attacks TWICE per turn!).' },
    { id: 'hs_dp_4',  name: 'MAXIMUM EFFORT!',  kind: 'spell',  cost: 5, icon: '🔥', target: 'enemy_any', fx: { dmg: 7, draw: 1 }, desc: 'Deal 7 chaotic damage & Draw 1 card!' }
  ],
  clawverine: [
    { id: 'hs_wol_1', name: 'Feral Pounce',     kind: 'spell',  cost: 1, icon: '🐾', target: 'ally_minion', fx: { buffAtk: 3, buffHp: 1 }, desc: 'Give a friendly minion +3/+1!' },
    { id: 'hs_wol_2', name: 'Adamantium Cub',   kind: 'minion', cost: 3, atk: 3, hp: 4, icon: '🦡', rush: true, lifesteal: true, desc: 'Rush, Lifesteal.' },
    { id: 'hs_wol_3', name: 'Berserker Fury',   kind: 'minion', cost: 5, atk: 5, hp: 5, icon: '🔥', windfury: true, battlecry: { kind: 'heal_team', heal: 4 }, desc: 'Windfury! Battlecry: Heal +4 Team HP.' },
    { id: 'hs_wol_4', name: 'SNIKT! Barrage',   kind: 'spell',  cost: 5, icon: '💥', target: 'none', fx: { aoeEnemy: 3, buffAllAtk: 2 }, desc: '3 dmg to ALL enemy minions & Allies gain +2 Attack!' }
  ],
  titanos: [
    { id: 'hs_tit_1', name: 'Power Stone',      kind: 'spell',  cost: 2, icon: '🟣', target: 'ally_minion', fx: { buffAtk: 3, buffHp: 3 }, desc: 'Give a friendly minion +3/+3!' },
    { id: 'hs_tit_2', name: 'Black Order Guard',kind: 'minion', cost: 4, atk: 4, hp: 6, icon: '🧤', taunt: true, desc: 'Taunt. Cosmic vanguard.' },
    { id: 'hs_tit_3', name: 'Space Warp',       kind: 'spell',  cost: 4, icon: '🔵', target: 'none', fx: { draw: 2, armor: 5 }, desc: 'Draw 2 cards & gain +5 Cosmic Armor!' },
    { id: 'hs_tit_4', name: 'INFINITY SNAP!',   kind: 'spell',  cost: 7, icon: '✨', target: 'none', fx: { snapHalf: true, aoeEnemy: 5 }, desc: 'SNAP! 5 dmg to ALL enemy minions & cut 25% of Enemy Face HP!' }
  ],
  von_doom: [
    { id: 'hs_doo_1', name: 'Hidden Missiles',  kind: 'spell',  cost: 2, icon: '🚀', target: 'none', fx: { multiRandom: 3, dmg: 1 }, desc: 'Fire 3 missiles dealing 1 dmg each to random enemies!' },
    { id: 'hs_doo_2', name: 'Doombot Squad',    kind: 'minion', cost: 3, atk: 3, hp: 3, icon: '🤖', battlecry: { kind: 'summon', token: { name: 'Mini Bot', icon: '🤖', atk: 1, hp: 2, taunt: true } }, desc: 'Battlecry: Summon a 1/2 Taunt Mini Bot!' },
    { id: 'hs_doo_3', name: 'FOOT DIVE!',       kind: 'spell',  cost: 4, icon: '🦶', target: 'enemy_any', fx: { dmg: 6, armor: 2 }, desc: 'Iconic 6 dmg diagonal Foot Dive + 2 Armor!' },
    { id: 'hs_doo_4', name: 'Doom Overlord',    kind: 'minion', cost: 7, atk: 7, hp: 7, icon: '🎭', battlecry: { kind: 'summon2', token: { name: 'Boom Bot', icon: '💣', atk: 1, hp: 1, deathrattle: { kind: 'dmg_random', dmg: 3 } } }, desc: '7/7! Battlecry: Summon TWO 1/1 Boom Bots (Deathrattle: 3 dmg)!' }
  ],
  summoner: [
    { id: 'hs_sum_1', name: 'Sprite Choir',     kind: 'spell',  cost: 2, icon: '🧚', target: 'none', fx: { summonCount: 2, token: { name: 'Fairy', icon: '🧚', atk: 1, hp: 2 } }, desc: 'Summon two 1/2 Starlight Fairies!' },
    { id: 'hs_sum_2', name: 'Crystal Golem',    kind: 'minion', cost: 4, atk: 3, hp: 6, icon: '🗿', taunt: true, divineShield: true, desc: 'Taunt, Divine Shield.' },
    { id: 'hs_sum_3', name: 'Spirit Chorus',    kind: 'spell',  cost: 4, icon: '🔔', target: 'none', fx: { buffAllAtk: 2, buffAllHp: 2, healTeam: 3 }, desc: 'All friendly minions gain +2/+2 & +3 Team HP!' },
    { id: 'hs_sum_4', name: 'Celestial Phoenix',kind: 'minion', cost: 6, atk: 5, hp: 5, icon: '🔥', rush: true, deathrattle: { kind: 'summon', token: { name: 'Reborn Chick', icon: '🐣', atk: 3, hp: 3, divineShield: true } }, desc: 'Rush. Deathrattle: Reborn as a 3/3 Divine Shield Chick!' }
  ],
  timemaster: [
    { id: 'hs_tim_1', name: 'Time Boost',       kind: 'spell',  cost: 1, icon: '⏩', target: 'none', fx: { gainManaNow: 2, draw: 1 }, desc: 'Gain +2 Mana THIS turn & Draw 1 card!' },
    { id: 'hs_tim_2', name: 'Chrono Rewind',    kind: 'spell',  cost: 3, icon: '⏪', target: 'none', fx: { healTeam: 7, armor: 3 }, desc: 'Rewind wounds: +7 Shared HP & +3 Armor!' },
    { id: 'hs_tim_3', name: 'Clockwork Mage',   kind: 'minion', cost: 4, atk: 4, hp: 5, icon: '⏳', battlecry: { kind: 'draw', draw: 1 }, desc: 'Battlecry: Draw 1 card.' },
    { id: 'hs_tim_4', name: 'ZA WARUDO! Stop',  kind: 'spell',  cost: 6, icon: '🌀', target: 'none', fx: { aoeEnemy: 3, freezeAllEnemy: true, draw: 2 }, desc: '3 AoE dmg, Freeze enemies & Draw 2 cards!' }
  ],
  demonhunter: [
    { id: 'hs_dh_1',  name: 'Fel Rush',         kind: 'spell',  cost: 1, icon: '💚', target: 'enemy_any', fx: { dmg: 2, draw: 1 }, desc: 'Deal 2 Fel dmg & Draw 1 card!' },
    { id: 'hs_dh_2',  name: 'Glaive Initiate',  kind: 'minion', cost: 2, atk: 3, hp: 2, icon: '😈', rush: true, desc: 'Rush!' },
    { id: 'hs_dh_3',  name: 'Fel Eye Beam',     kind: 'spell',  cost: 4, icon: '⚡', target: 'enemy_any', fx: { dmg: 5, healTeam: 5 }, desc: 'Deal 5 Lifesteal Fel damage!' },
    { id: 'hs_dh_4',  name: 'Illidari Titan',   kind: 'minion', cost: 6, atk: 7, hp: 5, icon: '🔥', charge: true, lifesteal: true, desc: 'Charge, Lifesteal! Explosive finisher.' }
  ],
  dragonwhisperer: [
    { id: 'hs_dw_1',  name: 'Ember Whelp',      kind: 'minion', cost: 1, atk: 2, hp: 2, icon: '🐉', battlecry: { kind: 'dmg_face', dmg: 1 }, desc: 'Battlecry: Deal 1 Flame dmg to Enemy Face.' },
    { id: 'hs_dw_2',  name: 'Dragonbreath',     kind: 'spell',  cost: 3, icon: '🔥', target: 'none', fx: { aoeEnemy: 2, faceDmg: 2 }, desc: 'Scorch ALL enemy minions & Enemy Face for 2!' },
    { id: 'hs_dw_3',  name: 'Azure Drake',      kind: 'minion', cost: 5, atk: 4, hp: 5, icon: '🐲', battlecry: { kind: 'draw', draw: 1 }, desc: 'Battlecry: Draw 1 card.' },
    { id: 'hs_dw_4',  name: 'Elder Wyrm Queen', kind: 'minion', cost: 8, atk: 8, hp: 8, icon: '👑', taunt: true, battlecry: { kind: 'aoe_enemy', dmg: 3 }, desc: '8/8 Taunt! Battlecry: Deal 3 Fire dmg to ALL enemy minions!' }
  ],
  thornir: [
    { id: 'hs_tho_1', name: 'Lightning Bolt',   kind: 'spell',  cost: 1, icon: '⚡', target: 'enemy_any', fx: { dmg: 3 }, desc: 'Deal 3 Lightning damage to any enemy!' },
    { id: 'hs_tho_2', name: 'Mjolnir Striker',  kind: 'minion', cost: 3, atk: 3, hp: 4, icon: '🔨', windfury: true, desc: 'Windfury (attacks TWICE each turn!).' },
    { id: 'hs_tho_3', name: 'Chain Thunder',    kind: 'spell',  cost: 4, icon: '🌩️', target: 'none', fx: { aoeEnemy: 3, armor: 3 }, desc: 'Deal 3 dmg to ALL enemy minions & +3 Armor!' },
    { id: 'hs_tho_4', name: 'Bifrost Lord',     kind: 'minion', cost: 6, atk: 6, hp: 6, icon: '🌈', rush: true, divineShield: true, battlecry: { kind: 'dmg_random', dmg: 3 }, desc: 'Rush, Divine Shield. Battlecry: 3 Lightning dmg!' }
  ],
  dreadlord: [
    { id: 'hs_drd_1', name: 'Carrion Swarm',    kind: 'spell',  cost: 2, icon: '🦇', target: 'none', fx: { aoeEnemy: 2, healTeam: 2 }, desc: '2 dmg to ALL enemy minions & Heal +2 Team HP!' },
    { id: 'hs_drd_2', name: 'Vampire Noble',    kind: 'minion', cost: 3, atk: 3, hp: 4, icon: '🧛', lifesteal: true, taunt: true, desc: 'Taunt, Lifesteal.' },
    { id: 'hs_drd_3', name: 'Nightmare Sleep',  kind: 'spell',  cost: 3, icon: '💤', target: 'enemy_minion', fx: { dmg: 3, freeze: true, healTeam: 3 }, desc: 'Deal 3 dmg, Freeze minion & Heal +3 HP!' },
    { id: 'hs_drd_4', name: 'Call Infernal!',   kind: 'minion', cost: 6, atk: 6, hp: 6, icon: '☄️', battlecry: { kind: 'aoe_enemy', dmg: 2 }, desc: '6/6 Infernal! Battlecry: Deal 2 dmg to ALL enemy minions!' }
  ],
  orc_axewarrior: [
    { id: 'hs_orc_1', name: 'LOK-TAR Grunt',    kind: 'minion', cost: 1, atk: 2, hp: 3, icon: '🪓', rush: true, desc: 'Rush!' },
    { id: 'hs_orc_2', name: 'Warchief Warcry',  kind: 'spell',  cost: 3, icon: '📯', target: 'none', fx: { buffAllAtk: 3, buffAllHp: 1 }, desc: 'Bloodlust! Give ALL friendly minions +3/+1!' },
    { id: 'hs_orc_3', name: 'Kor’kron Raider',  kind: 'minion', cost: 4, atk: 5, hp: 3, icon: '🔥', charge: true, desc: 'Charge! 5 dmg right to Face!' },
    { id: 'hs_orc_4', name: 'Bladestorm Axe',   kind: 'spell',  cost: 5, icon: '🌪️', target: 'none', fx: { aoeEnemy: 4, faceDmg: 2 }, desc: 'Spin giant axe: 4 AoE dmg & 2 Face dmg!' }
  ],
  coder: [
    { id: 'hs_cod_1', name: 'Infinite Loop()',  kind: 'spell',  cost: 1, icon: '🔁', target: 'none', fx: { draw: 2 }, desc: 'Draw 2 cards for 1 Mana!' },
    { id: 'hs_cod_2', name: 'Firewall Bot',     kind: 'minion', cost: 2, atk: 2, hp: 4, icon: '🛡️', taunt: true, divineShield: true, desc: 'Taunt, Divine Shield.' },
    { id: 'hs_cod_3', name: 'Hotfix Patch',     kind: 'spell',  cost: 3, icon: '🩹', target: 'none', fx: { healTeam: 5, armor: 5, draw: 1 }, desc: '+5 Team HP, +5 Firewall Armor & Draw 1!' },
    { id: 'hs_cod_4', name: 'sudo rm -rf *',    kind: 'spell',  cost: 6, icon: '💻', target: 'none', fx: { aoeEnemy: 5, draw: 1 }, desc: 'Delete enemy board (5 AoE dmg) & Draw 1!' }
  ],
  dictator: [
    { id: 'hs_dic_1', name: 'Iron Tax Decree',  kind: 'spell',  cost: 2, icon: '💰', target: 'enemy_any', fx: { dmg: 3, armor: 4 }, desc: 'Tax enemy for 3 dmg & collect +4 Team Armor!' },
    { id: 'hs_dic_2', name: 'Palace Guards',    kind: 'spell',  cost: 3, icon: '💂', target: 'none', fx: { summonCount: 2, token: { name: 'Guard', icon: '💂', atk: 2, hp: 3, taunt: true } }, desc: 'Summon two 2/3 Taunt Palace Guards!' },
    { id: 'hs_dic_3', name: '99-Medal General', kind: 'minion', cost: 5, atk: 4, hp: 6, icon: '🎖️', battlecry: { kind: 'buff_all', atk: 2, hp: 1 }, desc: 'Battlecry: All friendly minions gain +2/+1!' },
    { id: 'hs_dic_4', name: 'Gold Statue Drop', kind: 'spell',  cost: 6, icon: '🗽', target: 'none', fx: { aoeEnemy: 4, armor: 6 }, desc: 'Drop giant gold statue: 4 AoE dmg & +6 Armor!' }
  ],
  balmog: [
    { id: 'hs_bal_1', name: 'Soul Lock Axe',    kind: 'minion', cost: 1, atk: 2, hp: 3, icon: '🪓', rush: true, desc: 'Rush! Frontline crimson axe brawler.' },
    { id: 'hs_bal_2', name: 'Cyclone Sweep',    kind: 'spell',  cost: 3, icon: '🌪️', target: 'none', fx: { aoeEnemy: 3, healTeam: 3 }, desc: 'Whirl giant axe: 3 AoE dmg & Heal +3 Team HP!' },
    { id: 'hs_bal_3', name: 'Bloodaxe Raider',  kind: 'minion', cost: 4, atk: 5, hp: 4, icon: '🩸', rush: true, lifesteal: true, desc: 'Rush, Lifesteal!' },
    { id: 'hs_bal_4', name: 'LETHAL AXE!',      kind: 'spell',  cost: 5, icon: '💥', target: 'enemy_any', fx: { dmg: 8, healTeam: 4 }, desc: 'Brutal 8-dmg crimson execute & Heal +4 HP!' }
  ],
  estelle: [
    { id: 'hs_est_1', name: 'Moonlight Sprite', kind: 'minion', cost: 1, atk: 1, hp: 3, icon: '🌙', battlecry: { kind: 'heal_team', heal: 3 }, desc: 'Battlecry: Restore +3 Shared Team HP.' },
    { id: 'hs_est_2', name: 'Moon Domain',      kind: 'spell',  cost: 3, icon: '🌕', target: 'none', fx: { aoeEnemy: 2, freezeAllEnemy: true, healTeam: 4 }, desc: '2 AoE dmg, Freeze enemy & Heal +4 HP!' },
    { id: 'hs_est_3', name: 'Emerald Guardian', kind: 'minion', cost: 4, atk: 3, hp: 6, icon: '💚', taunt: true, lifesteal: true, desc: 'Taunt, Lifesteal.' },
    { id: 'hs_est_4', name: 'MOON BLESSING!',   kind: 'spell',  cost: 5, icon: '✨', target: 'none', fx: { healTeam: 10, armor: 6, draw: 1 }, desc: '+10 Team HP, +6 Armor & Draw 1!' }
  ],
  odetta: [
    { id: 'hs_ode_1', name: 'Swan Spirit',      kind: 'spell',  cost: 2, icon: '🦢', target: 'enemy_any', fx: { dmg: 3, draw: 1 }, desc: 'Deal 3 Swan dmg & Draw 1 card!' },
    { id: 'hs_ode_2', name: 'Blue Nova Orb',    kind: 'spell',  cost: 3, icon: '🎶', target: 'enemy_any', fx: { dmg: 4, freeze: true, armor: 3 }, desc: '4 dmg, Freeze target & +3 Armor!' },
    { id: 'hs_ode_3', name: 'Lakeshore Dancer', kind: 'minion', cost: 4, atk: 4, hp: 5, icon: '💃', divineShield: true, battlecry: { kind: 'aoe_enemy', dmg: 1 }, desc: 'Divine Shield. Battlecry: 1 AoE chime.' },
    { id: 'hs_ode_4', name: 'SWAN SONG ARIA!',  kind: 'spell',  cost: 6, icon: '🌟', target: 'none', fx: { aoeEnemy: 5, armor: 8 }, desc: '5 dmg to ALL enemy minions & +8 Team Armor!' }
  ],
  pharsia: [
    { id: 'hs_pha_1', name: 'Verri Scout Crow', kind: 'minion', cost: 1, atk: 2, hp: 1, icon: '🪶', battlecry: { kind: 'dmg_random', dmg: 1 }, desc: 'Battlecry: 1 dmg to a random enemy.' },
    { id: 'hs_pha_2', name: 'Energy Impact',    kind: 'spell',  cost: 3, icon: '⚡', target: 'enemy_any', fx: { dmg: 5 }, desc: 'Long-range 5 scarlet damage to any enemy!' },
    { id: 'hs_pha_3', name: 'Askati Sky Guard', kind: 'minion', cost: 4, atk: 5, hp: 4, icon: '🦅', rush: true, desc: 'Rush! High-tempo artillery strike.' },
    { id: 'hs_pha_4', name: 'FEATHER AIRSTRIKE',kind: 'spell',  cost: 6, icon: '☄️', target: 'none', fx: { aoeEnemy: 5, faceDmg: 4 }, desc: 'Crimson meteors: 5 AoE dmg & 4 to Enemy Face!' }
  ],
  raphaela: [
    { id: 'hs_rap_1', name: 'Light of Dawn',    kind: 'spell',  cost: 1, icon: '✨', target: 'enemy_any', fx: { dmg: 2, healTeam: 2 }, desc: '2 Holy dmg & Heal +2 Team HP!' },
    { id: 'hs_rap_2', name: 'Seraphim Wings',   kind: 'spell',  cost: 3, icon: '🪽', target: 'none', fx: { healTeam: 6, buffAllAtk: 1, buffAllHp: 2 }, desc: 'Heal +6 HP & all allies +1/+2!' },
    { id: 'hs_rap_3', name: 'Angel Sentinel',   kind: 'minion', cost: 4, atk: 3, hp: 5, icon: '👼', taunt: true, divineShield: true, desc: 'Taunt, Divine Shield.' },
    { id: 'hs_rap_4', name: 'HOLY BAPTISM!',    kind: 'spell',  cost: 6, icon: '🌟', target: 'none', fx: { aoeEnemy: 4, freezeAllEnemy: true, healTeam: 6 }, desc: '4 AoE dmg, Stun/Freeze foes & Heal +6 HP!' }
  ],
  valen: [
    { id: 'hs_val_1', name: 'Wind Blade Twin',  kind: 'spell',  cost: 1, icon: '💨', target: 'none', fx: { multiRandom: 2, dmg: 2 }, desc: '2 wind sickles hit random enemies for 2 dmg each!' },
    { id: 'hs_val_2', name: 'Windblow Tornado', kind: 'spell',  cost: 3, icon: '🌪️', target: 'enemy_any', fx: { dmg: 4, freeze: true, draw: 1 }, desc: '4 dmg, Launch/Freeze & Draw 1!' },
    { id: 'hs_val_3', name: 'Dune Zephyr',      kind: 'minion', cost: 4, atk: 4, hp: 4, icon: '🌊', windfury: true, rush: true, desc: 'Rush, Windfury!' },
    { id: 'hs_val_4', name: 'WINDSTORM!',       kind: 'spell',  cost: 6, icon: '🌀', target: 'none', fx: { aoeEnemy: 5, draw: 2 }, desc: 'Massive cyclone: 5 AoE dmg & Draw 2 cards!' }
  ],
  zhaskor: [
    { id: 'hs_zha_1', name: 'Mini Void Spawn',  kind: 'minion', cost: 1, atk: 2, hp: 2, icon: '👁️', battlecry: { kind: 'dmg_random', dmg: 1 }, desc: 'Battlecry: Zap a random enemy for 1 dmg.' },
    { id: 'hs_zha_2', name: 'Mind Eater Ray',   kind: 'spell',  cost: 3, icon: '💜', target: 'enemy_any', fx: { dmg: 4, draw: 1 }, desc: 'Piercing void ray: 4 dmg & Draw 1!' },
    { id: 'hs_zha_3', name: 'Hive Summoner',    kind: 'minion', cost: 4, atk: 3, hp: 4, icon: '🌌', battlecry: { kind: 'summon', token: { name: 'Spawn Turret', icon: '👁️', atk: 2, hp: 2, rush: true } }, desc: 'Battlecry: Summon a 2/2 Rush Spawn Turret!' },
    { id: 'hs_zha_4', name: 'MEGA SPAWN LORD!', kind: 'minion', cost: 7, atk: 7, hp: 8, icon: '👑', taunt: true, battlecry: { kind: 'aoe_enemy', dmg: 3 }, desc: '7/8 Taunt Boss Monster! Battlecry: 3 AoE dmg!' }
  ],
  freder_seric: [
    { id: 'hs_fs_1', name: 'Up the Beanstalk',        kind: 'spell',  cost: 2, icon: '🌱', target: 'none', fx: { rampMana: 1, draw: 2 }, desc: 'BEANSTALK ENGINE! +1 Shared Max Mana & Draw 2 cards!' },
    { id: 'hs_fs_2', name: 'Overlord of Hauntwoods',  kind: 'minion', cost: 5, atk: 6, hp: 5, icon: '🌲', rush: true, battlecry: { kind: 'ramp_mana', rampMana: 1, draw: 1 }, desc: '6/5 Rush! Battlecry: Create Everywhere Crystal (+1 Max Mana) & Draw 1!' },
    { id: 'hs_fs_3', name: 'Sunfall',                 kind: 'spell',  cost: 5, icon: '☀️', target: 'none', fx: { aoeEnemy: 5, summonCount: 1, token: { name: 'Phyrexian Titan', icon: '☀️', atk: 5, hp: 5, taunt: true, divineShield: true } }, desc: '5 AoE dmg to ALL enemy minions & Incubate a 5/5 Taunt Divine Shield Titan!' },
    { id: 'hs_fs_4', name: 'Vaultborn Tyrant',        kind: 'minion', cost: 7, atk: 7, hp: 7, icon: '🦖', taunt: true, battlecry: { kind: 'titan_stomp', heal: 4, draw: 2, buffAllAtk: 1, buffAllHp: 1 }, deathrattle: { kind: 'summon', token: { name: 'Vaultborn Echo', icon: '🤖', atk: 6, hp: 6, taunt: true } }, desc: '7/7 Taunt! Battlecry: +4 HP, Draw 2 & +1/+1 allies! Deathrattle: Reborn 6/6!' }
  ]
};

// =========================================================================
// 3. ADORABLE NEUTRAL KAWAII TAVERN CARDS (Smooth 1–8 Mana Curve for Every Deck!)
// =========================================================================
export const NEUTRAL_TAVERN_CARDS = [
  { id: 'hs_neu_1',  name: 'Mochi Slime',       kind: 'minion', cost: 1, atk: 1, hp: 3, icon: '🍡', taunt: true, desc: 'Taunt. Squishy early shield.' },
  { id: 'hs_neu_2',  name: 'Sakura Sprite',     kind: 'minion', cost: 1, atk: 2, hp: 1, icon: '🌸', rush: true, desc: 'Rush.' },
  { id: 'hs_neu_3',  name: 'Corgi Squire',      kind: 'minion', cost: 2, atk: 2, hp: 3, icon: '🐶', battlecry: { kind: 'heal_team', heal: 2 }, desc: 'Battlecry: Restore +2 Shared HP!' },
  { id: 'hs_neu_4',  name: 'Sparkle Knight',    kind: 'minion', cost: 2, atk: 2, hp: 2, icon: '✨', divineShield: true, desc: 'Divine Shield.' },
  { id: 'hs_neu_5',  name: 'Boba Alchemist',    kind: 'minion', cost: 2, atk: 2, hp: 3, icon: '🧋', battlecry: { kind: 'draw', draw: 1 }, desc: 'Battlecry: Draw 1 card!' },
  { id: 'hs_neu_6',  name: 'Plush Guardian',    kind: 'minion', cost: 3, atk: 2, hp: 5, icon: '🧸', taunt: true, desc: 'Taunt. Protects both teammates!' },
  { id: 'hs_neu_7',  name: 'Starlight Fox',     kind: 'minion', cost: 3, atk: 3, hp: 3, icon: '🦊', rush: true, desc: 'Rush! Clean board trader.' },
  { id: 'hs_neu_8',  name: 'Velvet Diva',       kind: 'minion', cost: 3, atk: 3, hp: 3, icon: '🎤', battlecry: { kind: 'buff_all', atk: 1, hp: 1 }, desc: 'Battlecry: Give all allies +1/+1!' },
  { id: 'hs_neu_9',  name: 'Chill Yeti',        kind: 'minion', cost: 4, atk: 4, hp: 5, icon: '❄️', desc: 'Classic 4-Mana 4/5 tavern brawler!' },
  { id: 'hs_neu_10', name: 'Shieldmasta Bear',  kind: 'minion', cost: 4, atk: 3, hp: 6, icon: '🛡️', taunt: true, desc: 'Taunt. TAZ’DINGO!' },
  { id: 'hs_neu_11', name: 'Moon Bunny',        kind: 'minion', cost: 4, atk: 4, hp: 4, icon: '🐰', lifesteal: true, desc: 'Lifesteal! Keeps Shared HP healthy.' },
  { id: 'hs_neu_12', name: 'Crimson Griffin',   kind: 'minion', cost: 5, atk: 5, hp: 4, icon: '🦅', rush: true, divineShield: true, desc: 'Rush, Divine Shield.' },
  { id: 'hs_neu_13', name: 'Royal Cat Captain', kind: 'minion', cost: 5, atk: 4, hp: 6, icon: '🐱', taunt: true, battlecry: { kind: 'armor_up', armor: 4 }, desc: 'Taunt. Battlecry: +4 Team Armor.' },
  { id: 'hs_neu_14', name: 'Boulderfist Ogre',  kind: 'minion', cost: 6, atk: 6, hp: 7, icon: '👹', desc: 'Good stats for the cost!' },
  { id: 'hs_neu_15', name: 'Starlight Dragon',  kind: 'minion', cost: 7, atk: 7, hp: 7, icon: '🐉', taunt: true, lifesteal: true, desc: 'Taunt, Lifesteal! Late-game anchor.' },
  { id: 'hs_neu_16', name: 'Ragnaros Chibi',    kind: 'minion', cost: 8, atk: 8, hp: 8, icon: '🔥', charge: true, battlecry: { kind: 'dmg_random', dmg: 5 }, desc: 'Charge! Battlecry: 5 Flame dmg to a random enemy!' }
];

export const VELVET_COIN_CARD = {
  id: 'hs_velvet_coin',
  name: 'Velvet Coin',
  kind: 'spell',
  cost: 0,
  icon: '🪙',
  target: 'none',
  fx: { gainManaNow: 1 },
  desc: '0 Mana! Gain +1 Mana Crystal this turn only.'
};

export function getHeroPowerForClass(heroId, balanceSnapshot = null) {
  const base = HERO_POWER_BY_CLASS[heroId] || HERO_POWER_BY_CLASS.knight;
  return balanceSnapshot ? applyHsHeroPowerSnapshot(base, heroId, balanceSnapshot) : base;
}

export function getClassCardsForHero(heroId) {
  return CLASS_CARDS_BY_HERO[heroId] || CLASS_CARDS_BY_HERO.knight;
}

let cardInstanceSeq = 1;
export function instantiateCard(template, ownerSeat, classAccent = '#fde047', balanceSnapshot = null) {
  const tuned = balanceSnapshot ? applyHsCardSnapshot(template, balanceSnapshot) : template;
  return {
    ...tuned,
    uid: `hsc_${cardInstanceSeq++}`,
    ownerSeat,
    classAccent,
    isClassCard: !String(tuned.id || '').startsWith('hs_neu_') && tuned.id !== 'hs_velvet_coin'
  };
}

// Dedicated Green & Golgari Magic-Style Ramp, Card Draw, Value & Colossal Big-Guys Deck Packages!
const DRUID_RAMP_PACKAGE = [
  { id: 'hs_drp_1', name: 'Birds of Blossom',     kind: 'minion', cost: 1, atk: 0, hp: 3, icon: '🕊️', taunt: true, battlecry: { kind: 'ramp_mana', rampMana: 1 }, desc: 'Taunt. Battlecry: +1 Shared Max Mana Crystal!' },
  { id: 'hs_drp_2', name: 'Rampant Bloom',        kind: 'spell',  cost: 2, icon: '🌱', target: 'none', fx: { rampMana: 1, draw: 1 }, desc: 'Green Ramp! +1 Shared Max Mana & Draw 1 card!' },
  { id: 'hs_drp_3', name: 'Nourish Feast',        kind: 'spell',  cost: 4, icon: '🍃', target: 'none', fx: { rampMana: 2, draw: 3 }, desc: 'RAMP + DRAW! +2 Shared Max Mana & Draw 3 cards!' },
  { id: 'hs_drp_4', name: 'Elder Gargaroth',      kind: 'minion', cost: 6, atk: 7, hp: 8, icon: '🦌', taunt: true, battlecry: { kind: 'draw', draw: 1, armor: 4 }, desc: '7/8 Taunt Value Beast! Battlecry: Draw 1 card & +4 Armor!' },
  { id: 'hs_drp_5', name: 'Jade Hydra Titan',     kind: 'minion', cost: 7, atk: 8, hp: 9, icon: '🐉', taunt: true, battlecry: { kind: 'draw', draw: 1 }, desc: '8/9 Taunt Colossal Hydra! Battlecry: Draw 1 card!' },
  { id: 'hs_drp_6', name: 'Craterhoof Dino',      kind: 'minion', cost: 8, atk: 8, hp: 8, icon: '🦖', rush: true, battlecry: { kind: 'buff_all', atk: 3, hp: 3 }, desc: '8/8 RUSH! Battlecry: Give ALL allies +3/+3!' },
  { id: 'hs_drp_7', name: 'Ultimate Infestation', kind: 'spell',  cost: 9, icon: '🌟', target: 'enemy_any', fx: { dmg: 5, armor: 6, draw: 3, summonCount: 1, token: { name: 'Ancient Titan', icon: '🌳', atk: 6, hp: 6, taunt: true } }, desc: 'VALUE KING! 5 dmg, +6 Armor, Draw 3 & Summon a 6/6 Taunt Titan!' },
  { id: 'hs_drp_8', name: 'Worldspine Wurm',      kind: 'minion', cost: 10, atk: 12, hp: 12, icon: '🐛', taunt: true, deathrattle: { kind: 'summon2', token: { name: 'Wurm Spawn', icon: '🐛', atk: 5, hp: 5, taunt: true } }, desc: '12/12 Taunt Titan! Deathrattle: Summon TWO 5/5 Taunt Wurms!' }
];

const DARK_DRUID_RAMP_PACKAGE = [
  { id: 'hs_ddp_1', name: 'Dark Ritual Spores',   kind: 'spell',  cost: 0, icon: '💀', target: 'none', fx: { selfDmg: 2, gainManaNow: 2, draw: 1 }, desc: '0 Mana! Pay 2 HP: +2 Mana THIS turn & Draw 1 card!' },
  { id: 'hs_ddp_2', name: 'Fungal Harvest',       kind: 'spell',  cost: 2, icon: '🥀', target: 'none', fx: { rampMana: 1, draw: 2 }, desc: 'GOLGARI VALUE! +1 Shared Max Mana & Draw 2 cards!' },
  { id: 'hs_ddp_3', name: 'Overgrown Leyline',    kind: 'spell',  cost: 4, icon: '🌌', target: 'none', fx: { rampMana: 2, draw: 2, healTeam: 4 }, desc: 'RAMP + DRAW! +2 Shared Max Mana, Draw 2 & Heal +4 HP!' },
  { id: 'hs_ddp_4', name: 'Fungal Dread-Hydra',   kind: 'minion', cost: 6, atk: 7, hp: 7, icon: '🍄', taunt: true, poisonous: true, battlecry: { kind: 'draw', draw: 1 }, desc: '7/7 Taunt, Poisonous! Battlecry: Draw 1 card!' },
  { id: 'hs_ddp_5', name: 'Grave-Titan Giant',    kind: 'minion', cost: 7, atk: 7, hp: 8, icon: '🧟', taunt: true, battlecry: { kind: 'summon2', draw: 1, token: { name: 'Spore Zombie', icon: '🍄', atk: 2, hp: 2, poisonous: true } }, desc: '7/8 Taunt! Battlecry: Draw 1 & Summon TWO 2/2 Poison Zombies!' },
  { id: 'hs_ddp_6', name: 'Swamp Devourer',       kind: 'minion', cost: 8, atk: 9, hp: 9, icon: '🐊', lifesteal: true, battlecry: { kind: 'aoe_enemy', dmg: 3, draw: 1 }, desc: '9/9 Lifesteal! Battlecry: 3 AoE dmg & Draw 1 card!' },
  { id: 'hs_ddp_7', name: 'Blighted Infestation', kind: 'spell',  cost: 9, icon: '🌑', target: 'enemy_any', fx: { dmg: 6, healTeam: 6, draw: 3, summonCount: 1, token: { name: 'Blight Golem', icon: '🧌', atk: 6, hp: 6, taunt: true } }, desc: 'DARK VALUE! Drain 6 HP, Draw 3 & Summon a 6/6 Taunt Golem!' },
  { id: 'hs_ddp_8', name: 'Abyssal Blight-Wurm',  kind: 'minion', cost: 10, atk: 13, hp: 11, icon: '🐲', lifesteal: true, deathrattle: { kind: 'summon2', token: { name: 'Blight Wurm', icon: '🐍', atk: 5, hp: 5, poisonous: true } }, desc: '13/11 Lifesteal Titan! Deathrattle: Summon TWO 5/5 Poison Wurms!' }
];

// Dedicated Freder Seric Hearthstone Package (All iconic cards from Freder Seric's MTG Ramp/Beanstalk/ETB Titan list!)
const FREDER_SERIC_HS_PACKAGE = [
  { id: 'hs_fsp_1',  name: "Innkeeper's Talent",       kind: 'spell',  cost: 2, icon: '🏡', target: 'none', fx: { buffAllAtk: 1, buffAllHp: 2, draw: 1 }, desc: 'Give ALL allies +1/+2 & Draw 1 card!' },
  { id: 'hs_fsp_2',  name: 'The Mind Stone',           kind: 'spell',  cost: 2, icon: '💎', target: 'none', fx: { rampMana: 1, draw: 1 }, desc: 'Artifact Ramp! +1 Shared Max Mana & Draw 1 card!' },
  { id: 'hs_fsp_3',  name: 'The Irencrag',             kind: 'spell',  cost: 2, icon: '🗡️', target: 'none', fx: { rampMana: 1, armor: 3, buffAllAtk: 1, buffAllHp: 1 }, desc: 'Legendary Rock! +1 Max Mana, +3 Armor & +1/+1 allies!' },
  { id: 'hs_fsp_4',  name: 'Clifftop Lookout',         kind: 'minion', cost: 3, atk: 2, hp: 4, icon: '🐸', taunt: true, battlecry: { kind: 'ramp_mana', rampMana: 1, draw: 1 }, desc: 'Taunt Frog Scout! Battlecry: +1 Shared Max Mana & Draw 1!' },
  { id: 'hs_fsp_5',  name: 'Haunted Screen',           kind: 'minion', cost: 3, atk: 1, hp: 5, icon: '🪞', taunt: true, battlecry: { kind: 'ramp_mana', rampMana: 1, heal: 3 }, desc: 'Taunt Relic! Battlecry: +1 Shared Max Mana & +3 Team HP!' },
  { id: 'hs_fsp_6',  name: 'Split Up',                 kind: 'spell',  cost: 3, icon: '⚡', target: 'none', fx: { aoeEnemy: 3, armor: 3 }, desc: 'Deal 3 Radiant dmg to ALL enemy minions & +3 Team Armor!' },
  { id: 'hs_fsp_7',  name: 'Buried in the Garden',     kind: 'spell',  cost: 4, icon: '🌺', target: 'enemy_minion', fx: { destroy: true, rampMana: 1 }, desc: 'Exile an enemy minion AND +1 Shared Max Mana!' },
  { id: 'hs_fsp_8',  name: 'Elesh Norn, Mother',       kind: 'minion', cost: 5, atk: 4, hp: 8, icon: '👑', taunt: true, divineShield: true, battlecry: { kind: 'titan_stomp', heal: 5, draw: 1, buffAllAtk: 2, buffAllHp: 2 }, desc: '4/8 Taunt Shield! Battlecry: Heal +5, Draw 1 & +2/+2 ALL allies!' },
  { id: 'hs_fsp_9',  name: 'Roxanne, Starfall Savant', kind: 'minion', cost: 5, atk: 5, hp: 4, icon: '☄️', rush: true, battlecry: { kind: 'aoe_enemy', dmg: 2, draw: 1 }, desc: '5/4 Rush! Battlecry: Meteorite 2 AoE dmg & Draw 1!' },
  { id: 'hs_fsp_10', name: 'Vivien Reid',              kind: 'minion', cost: 5, atk: 5, hp: 6, icon: '🏹', taunt: true, battlecry: { kind: 'draw', draw: 2, armor: 3 }, desc: '5/6 Taunt Ranger! Battlecry: Draw 2 cards & +3 Team Armor!' },
  { id: 'hs_fsp_11', name: 'Railway Brawler',          kind: 'minion', cost: 5, atk: 6, hp: 6, icon: '🦏', rush: true, battlecry: { kind: 'buff_all', atk: 2, hp: 2 }, desc: '6/6 Rush Rhino! Battlecry: Give ALL allies +2/+2!' },
  { id: 'hs_fsp_12', name: 'Defiler of Vigor',         kind: 'minion', cost: 6, atk: 7, hp: 7, icon: '🐍', taunt: true, battlecry: { kind: 'buff_all', atk: 2, hp: 2 }, desc: '7/7 Taunt Phyrexian Wurm! Battlecry: ALL allies gain +2/+2!' },
  { id: 'hs_fsp_13', name: 'Lumra, Bellow of Woods',   kind: 'minion', cost: 6, atk: 8, hp: 8, icon: '🐻', taunt: true, battlecry: { kind: 'ramp_mana', rampMana: 2, heal: 4 }, desc: '8/8 Taunt Elemental Bear! Battlecry: +2 Shared Max Mana & +4 HP!' },
  { id: 'hs_fsp_14', name: 'Chimil, The Inner Sun',    kind: 'spell',  cost: 6, icon: '🌞', target: 'none', fx: { draw: 2, summonCount: 1, token: { name: 'Inner Sun Titan', icon: '🌞', atk: 5, hp: 6, divineShield: true, taunt: true } }, desc: 'Discover 5! Draw 2 cards & Summon a 5/6 Taunt Divine Shield Titan!' },
  { id: 'hs_fsp_15', name: 'Nissa, Ascended Animist',  kind: 'minion', cost: 7, atk: 6, hp: 6, icon: '🧝‍♀️', rush: true, battlecry: { kind: 'titan_stomp', heal: 4, draw: 1, buffAllAtk: 3, buffAllHp: 3 }, desc: '6/6 Rush! Battlecry: Overrun ALL allies +3/+3, +4 HP & Draw 1!' },
  { id: 'hs_fsp_16', name: 'Tyrranax Rex',             kind: 'minion', cost: 8, atk: 9, hp: 9, icon: '🦕', charge: true, divineShield: true, desc: '9/9 CHARGE, DIVINE SHIELD Apex Dinosaur!' }
];

// =========================================================================
// 4. CONSTRUCTED HEARTHSTONE ARCHETYPE DECKS (10 ICONIC LADDER DECKS!)
//    Includes the exact 30-card "Ladder Ready Druid" (Year of the Scarab)!
// =========================================================================
export const HS_ARCHETYPE_DECKS = [
  {
    id: 'hs_ladder_druid',
    name: 'Ladder Ready Druid',
    icon: '🕷️',
    role: 'Year of the Scarab · Swarm & Shaladrassil',
    accent: '#22c55e',
    badgeCol: '#16a34a',
    visualId: 'druid',
    isArchetype: true,
    deckStyle: 'Tempo Swarm / Aura Ramp / Avatar',
    cards: [
      { qty: 2, card: { id: 'hs_ld_innervate', name: 'Innervate', kind: 'spell', cost: 0, icon: '⚡', target: 'none', fx: { gainManaNow: 1 }, desc: '0 Mana! Gain +1 Mana Crystal this turn only (auto-casts when needed!).' } },
      { qty: 2, card: { id: 'hs_ld_secret_ing', name: 'Secret Ingredient', kind: 'spell', cost: 0, icon: '🧪', target: 'none', fx: { draw: 1, buffAllAtk: 1, buffAllHp: 1 }, desc: '0 Mana! Draw 1 card & spice ALL friendly minions +1/+1!' } },
      { qty: 1, card: { id: 'hs_ld_raven_idol', name: 'Raven Idol', kind: 'spell', cost: 1, icon: '🪶', target: 'none', fx: { draw: 1, addRandomClassCard: 1 }, desc: 'Discover! Draw 1 card & conjure a bonus Druid spell or minion into hand!' } },
      { qty: 2, card: { id: 'hs_ld_spiderling', name: 'Spiderling', kind: 'minion', cost: 1, atk: 2, hp: 1, icon: '🕷️', rush: true, desc: '1-Mana 2/1 Rush Spider swarm starter!' } },
      { qty: 2, card: { id: 'hs_ld_waveshaping', name: 'Waveshaping', kind: 'spell', cost: 1, icon: '🌊', target: 'none', fx: { draw: 1, discountHand: 1, armor: 2 }, desc: 'Dredge & shape! Draw 1, reduce a card in hand by (1) & +2 Armor!' } },
      { qty: 2, card: { id: 'hs_ld_accel_aura', name: 'Acceleration Aura', kind: 'spell', cost: 2, icon: '💨', target: 'none', fx: { rampMana: 1, buffAllAtk: 1, buffAllHp: 1, grantRushAll: true }, desc: 'Scarab Aura! +1 Shared Max Mana, ALL allies +1/+1 & Rush!' } },
      { qty: 2, card: { id: 'hs_ld_ebb_flow', name: 'Ebb and Flow', kind: 'spell', cost: 2, icon: '🌀', target: 'enemy_any', fx: { dmg: 3, armor: 3, gainManaNow: 1 }, desc: 'Deal 3 dmg to any enemy, +3 Team Armor & refresh 1 Mana Crystal!' } },
      { qty: 2, card: { id: 'hs_ld_felwood_treant', name: 'Felwood Treant', kind: 'minion', cost: 2, atk: 2, hp: 3, icon: '🌳', taunt: true, rush: true, desc: '2/3 Taunt, Rush! Sturdy early Felwood board control.' } },
      { qty: 2, card: { id: 'hs_ld_horn_plenty', name: 'Horn of Plenty', kind: 'spell', cost: 2, icon: '📯', target: 'none', fx: { draw: 2, healTeam: 3 }, desc: 'Nature bounty! Draw 2 cards & restore +3 Shared Team HP!' } },
      { qty: 2, card: { id: 'hs_ld_press_adv', name: 'Press the Advantage', kind: 'spell', cost: 2, icon: '⚔️', target: 'enemy_any', fx: { dmg: 3, draw: 1, buffAllAtk: 1 }, desc: 'Deal 3 dmg, Draw 1 card & give ALL allies +1 Attack!' } },
      { qty: 1, card: { id: 'hs_ld_savage_striker', name: 'Savage Striker', kind: 'minion', cost: 2, atk: 3, hp: 3, icon: '🐆', rush: true, battlecry: { kind: 'dmg_random', dmg: 2 }, desc: '3/3 Rush! Battlecry: Slash a random enemy for 2 dmg!' } },
      { qty: 2, card: { id: 'hs_ld_spider_rider', name: 'Spider Rider', kind: 'minion', cost: 2, atk: 2, hp: 3, icon: '🕸️', rush: true, battlecry: { kind: 'summon', token: { name: 'Spiderling', icon: '🕷️', atk: 2, hp: 1, rush: true } }, desc: '2/3 Rush! Battlecry: Summon a 2/1 Rush Spiderling!' } },
      { qty: 2, card: { id: 'hs_ld_widows_bite', name: "Widow's Bite", kind: 'spell', cost: 2, icon: '☠️', target: 'enemy_any', fx: { dmg: 3, summonCount: 1, token: { name: 'Venom Spider', icon: '🕷️', atk: 2, hp: 1, poisonous: true, rush: true } }, desc: 'Deal 3 dmg & summon a 2/1 Poisonous Rush Venom Spider!' } },
      { qty: 1, card: { id: 'hs_ld_staff_trick', name: 'Staff of Trickery', kind: 'spell', cost: 4, icon: '🪄', target: 'none', fx: { draw: 2, aoeEnemy: 2, summonCount: 1, token: { name: 'Arcane Trickster', icon: '🪄', atk: 3, hp: 4, divineShield: true } }, desc: '2 AoE dmg, Draw 2 & summon a 3/4 Divine Shield Trickster!' } },
      { qty: 2, card: { id: 'hs_ld_infest_scul', name: 'Infest the Scullery', kind: 'spell', cost: 5, icon: '🕷️', target: 'none', fx: { summonCount: 3, buffAllAtk: 1, buffAllHp: 1, token: { name: 'Scullery Spider', icon: '🕷️', atk: 2, hp: 2, rush: true } }, desc: 'Swarm THREE 2/2 Rush Spiders & buff ALL allies +1/+1!' } },
      { qty: 1, card: { id: 'hs_ld_wickerfang', name: 'Wickerfang', kind: 'minion', cost: 6, atk: 6, hp: 7, icon: '🐺', taunt: true, rush: true, lifesteal: true, deathrattle: { kind: 'summon2', token: { name: 'Wicker Spider', icon: '🕷️', atk: 2, hp: 2, rush: true } }, desc: '6/7 Taunt, Rush, Lifesteal! Deathrattle: Summon two 2/2 Rush Spiders!' } },
      { qty: 1, card: { id: 'hs_ld_shaladrassil', name: 'Shaladrassil', kind: 'spell', cost: 8, icon: '🌿', target: 'none', fx: { healTeam: 8, buffAllAtk: 3, buffAllHp: 3, draw: 2, summonCount: 1, token: { name: 'Emerald Dream Drake', icon: '🐉', atk: 6, hp: 6, taunt: true, divineShield: true } }, desc: 'EMERALD DREAM WORLD TREE! +8 HP, ALL allies +3/+3, Draw 2 & 6/6 Taunt Shield Drake!' } },
      { qty: 1, card: { id: 'hs_ld_avatar_hs', name: 'Avatar of Hearthstone', kind: 'minion', cost: 9, atk: 9, hp: 9, icon: '🌀', taunt: true, divineShield: true, lifesteal: true, battlecry: { kind: 'avatar_hearthstone' }, desc: '9/9 Taunt, Shield, Lifesteal! Battlecry: 5 Fireball dmg, +6 Armor, Draw 2 & 5/5 Charge Champion!' } }
    ]
  },
  {
    id: 'hs_pirate_rogue',
    name: 'Pirate Aggro Rogue',
    icon: '🏴‍☠️',
    role: 'Archetype · Hyper-Aggro Tempo & Combo',
    accent: '#ef4444',
    badgeCol: '#dc2626',
    visualId: 'ninja',
    isArchetype: true,
    deckStyle: 'Aggro / Weapon Tempo / Combo',
    cards: [
      { qty: 2, card: { id: 'hs_pr_prep', name: 'Preparation', kind: 'spell', cost: 0, icon: '💨', target: 'none', fx: { discountHand: 2, draw: 1 }, desc: '0 Mana! Reduce a card in hand by (2) & Draw 1!' } },
      { qty: 2, card: { id: 'hs_pr_deckhand', name: 'Southsea Deckhand', kind: 'minion', cost: 1, atk: 2, hp: 1, icon: '🏴‍☠️', charge: true, desc: '2/1 Charge Pirate!' } },
      { qty: 2, card: { id: 'hs_pr_swash', name: 'Swashburglar', kind: 'minion', cost: 1, atk: 2, hp: 1, icon: '🦜', battlecry: { kind: 'draw', draw: 1 }, desc: '2/1 Pirate. Battlecry: Plunder +1 card!' } },
      { qty: 1, card: { id: 'hs_pr_patches', name: 'Patches the Pirate', kind: 'minion', cost: 1, atk: 2, hp: 2, icon: '👁️', charge: true, battlecry: { kind: 'summon', token: { name: 'Deck Mate', icon: '⚓', atk: 1, hp: 1, charge: true } }, desc: "I'M IN CHARGE NOW! 2/2 Charge + 1/1 Charge Mate!" } },
      { qty: 2, card: { id: 'hs_pr_evis', name: 'Eviscerate', kind: 'spell', cost: 2, icon: '🗡️', target: 'enemy_any', fx: { dmg: 4 }, desc: 'Combo Strike! Deal 4 dmg to any enemy!' } },
      { qty: 2, card: { id: 'hs_pr_corsair', name: 'Dread Corsair', kind: 'minion', cost: 2, atk: 3, hp: 3, icon: '⚓', taunt: true, rush: true, desc: '3/3 Taunt, Rush Pirate!' } },
      { qty: 2, card: { id: 'hs_pr_raiding', name: 'Raiding Party', kind: 'spell', cost: 3, icon: '🗺️', target: 'none', fx: { draw: 2, buffAllAtk: 1 }, desc: 'Draw 2 cards & rally ALL pirates +1 Attack!' } },
      { qty: 2, card: { id: 'hs_pr_captain', name: 'Southsea Captain', kind: 'minion', cost: 3, atk: 3, hp: 3, icon: '🎩', battlecry: { kind: 'buff_all', atk: 1, hp: 1 }, desc: '3/3 Pirate Captain! Battlecry: Give ALL allies +1/+1!' } },
      { qty: 1, card: { id: 'hs_pr_edwin', name: 'Edwin VanCleef', kind: 'minion', cost: 3, atk: 2, hp: 2, icon: '🎭', rush: true, battlecry: { kind: 'buff_self_per_played' }, desc: 'Combo Legend! Gains +2/+2 for each card played this game!' } },
      { qty: 2, card: { id: 'hs_pr_hench', name: 'Hench-Clan Thug', kind: 'minion', cost: 3, atk: 4, hp: 4, icon: '🥊', rush: true, desc: '4/4 Rush Tempo Brawler!' } },
      { qty: 2, card: { id: 'hs_pr_flurry', name: 'Blade Flurry', kind: 'spell', cost: 4, icon: '⚔️', target: 'none', fx: { aoeEnemy: 3, faceDmg: 2 }, desc: 'Deal 3 dmg to ALL enemy minions & 2 to Enemy Face!' } },
      { qty: 2, card: { id: 'hs_pr_greenskin', name: 'Captain Greenskin', kind: 'minion', cost: 5, atk: 5, hp: 4, icon: '☠️', rush: true, battlecry: { kind: 'buff_all', atk: 2, hp: 1 }, desc: '5/4 Rush! Battlecry: Give ALL allies +2/+1!' } },
      { qty: 2, card: { id: 'hs_pr_smite', name: 'Mr. Smite', kind: 'minion', cost: 6, atk: 6, hp: 5, icon: '🔨', charge: true, battlecry: { kind: 'grant_rush_all', buffAllAtk: 2 }, desc: '6/5 CHARGE! Battlecry: Rally allies +2 Attack & Rush!' } }
    ]
  },
  {
    id: 'hs_freeze_burn_mage',
    name: 'Freeze & Burn Mage',
    icon: '❄️',
    role: 'Archetype · Freeze Lock & Direct Burn',
    accent: '#38bdf8',
    badgeCol: '#0284c7',
    visualId: 'elemental_mage',
    isArchetype: true,
    deckStyle: 'Freeze Control / Face Burn',
    cards: [
      { qty: 2, card: { id: 'hs_fm_wyrm', name: 'Mana Wyrm', kind: 'minion', cost: 1, atk: 2, hp: 3, icon: '🐍', desc: 'Classic 1-Mana 2/3 Spell Tempo starter!' } },
      { qty: 2, card: { id: 'hs_fm_apprentice', name: "Sorcerer's Apprentice", kind: 'minion', cost: 2, atk: 3, hp: 2, icon: '🧙‍♀️', battlecry: { kind: 'discount_hand', amount: 1 }, desc: '3/2! Battlecry: Discount spells in hand by (1)!' } },
      { qty: 2, card: { id: 'hs_fm_frostbolt', name: 'Frostbolt', kind: 'spell', cost: 2, icon: '❄️', target: 'enemy_any', fx: { dmg: 3, freeze: true }, desc: 'Deal 3 dmg & Freeze target minion!' } },
      { qty: 2, card: { id: 'hs_fm_intellect', name: 'Arcane Intellect', kind: 'spell', cost: 3, icon: '📘', target: 'none', fx: { draw: 2 }, desc: 'Draw 2 cards!' } },
      { qty: 2, card: { id: 'hs_fm_barrier', name: 'Ice Barrier', kind: 'spell', cost: 3, icon: '🧊', target: 'none', fx: { armor: 8, freezeAllEnemy: true }, desc: '+8 Team Armor & Freeze an enemy minion!' } },
      { qty: 2, card: { id: 'hs_fm_fireball', name: 'Fireball', kind: 'spell', cost: 4, icon: '🔥', target: 'enemy_any', fx: { dmg: 6 }, desc: 'Deal 6 iconic Fire damage to ANY enemy!' } },
      { qty: 2, card: { id: 'hs_fm_water_el', name: 'Water Elemental', kind: 'minion', cost: 4, atk: 3, hp: 6, icon: '💧', taunt: true, battlecry: { kind: 'freeze_random' }, desc: '3/6 Taunt! Battlecry: Freeze an enemy minion!' } },
      { qty: 2, card: { id: 'hs_fm_blizzard', name: 'Blizzard', kind: 'spell', cost: 5, icon: '🌨️', target: 'none', fx: { aoeEnemy: 3, freezeAllEnemyBoard: true }, desc: 'Deal 3 dmg to ALL enemy minions & FREEZE their entire board!' } },
      { qty: 2, card: { id: 'hs_fm_flamestrike', name: 'Flamestrike', kind: 'spell', cost: 6, icon: '☄️', target: 'none', fx: { aoeEnemy: 5 }, desc: 'Deal 5 dmg to ALL enemy minions!' } },
      { qty: 2, card: { id: 'hs_fm_antonidas', name: 'Archmage Antonidas', kind: 'minion', cost: 7, atk: 5, hp: 7, icon: '🧙‍♂️', battlecry: { kind: 'add_fireball' }, desc: '5/7! Battlecry: Put a 4-Mana Fireball (6 dmg) into your hand!' } },
      { qty: 2, card: { id: 'hs_fm_alex', name: 'Alexstrasza', kind: 'minion', cost: 8, atk: 8, hp: 8, icon: '🐉', battlecry: { kind: 'alex_breath' }, desc: '8/8 Dragon Aspect! Battlecry: Deal 7 Face dmg & Heal your team +7 HP!' } },
      { qty: 2, card: { id: 'hs_fm_pyro', name: 'Pyroblast', kind: 'spell', cost: 9, icon: '☀️', target: 'enemy_any', fx: { dmg: 10 }, desc: 'ULTIMATE FINISHER! Deal 10 Pyroblast damage to ANY enemy!' } }
    ]
  },
  {
    id: 'hs_odd_control_warrior',
    name: 'Control Armor Warrior',
    icon: '🛡️',
    role: 'Archetype · Fortress Armor & Brawl Control',
    accent: '#f59e0b',
    badgeCol: '#d97706',
    visualId: 'knight',
    isArchetype: true,
    deckStyle: 'Hard Control / Armor Payoffs',
    cards: [
      { qty: 2, card: { id: 'hs_cw_slam', name: 'Shield Slam', kind: 'spell', cost: 1, icon: '🛡️', target: 'enemy_minion', fx: { armorScaleDmg: true, dmg: 2 }, desc: 'Deal 2 + 60% of Team Armor as damage to an enemy minion!' } },
      { qty: 2, card: { id: 'hs_cw_exec', name: 'Execute', kind: 'spell', cost: 2, icon: '🪓', target: 'enemy_minion', fx: { destroy: true }, desc: 'Destroy target enemy minion cleanly!' } },
      { qty: 2, card: { id: 'hs_cw_smith', name: 'Armorsmith', kind: 'minion', cost: 2, atk: 1, hp: 4, icon: '⚒️', taunt: true, battlecry: { kind: 'armor_up', armor: 4 }, desc: '1/4 Taunt. Battlecry: +4 Team Armor!' } },
      { qty: 2, card: { id: 'hs_cw_block', name: 'Shield Block', kind: 'spell', cost: 3, icon: '🧱', target: 'none', fx: { armor: 6, draw: 1 }, desc: 'Gain +6 Team Armor & Draw 1 card!' } },
      { qty: 2, card: { id: 'hs_cw_acolyte', name: 'Acolyte of Pain', kind: 'minion', cost: 3, atk: 2, hp: 4, icon: '📖', battlecry: { kind: 'draw', draw: 2 }, desc: '2/4! Battlecry: Draw 2 cards!' } },
      { qty: 2, card: { id: 'hs_cw_dyno', name: 'Dyn-o-matic', kind: 'minion', cost: 5, atk: 4, hp: 5, icon: '💣', battlecry: { kind: 'aoe_enemy', dmg: 3 }, desc: '4/5 Mech! Battlecry: Blast ALL enemy minions for 3 dmg!' } },
      { qty: 2, card: { id: 'hs_cw_brawl', name: 'Brawl', kind: 'spell', cost: 5, icon: '💥', target: 'none', fx: { aoeEnemy: 6, armor: 4 }, desc: 'Iconic Board Wipe! Deal 6 dmg to ALL enemy minions & +4 Armor!' } },
      { qty: 2, card: { id: 'hs_cw_maiden', name: 'Shieldmaiden', kind: 'minion', cost: 6, atk: 5, hp: 6, icon: '⚔️', taunt: true, battlecry: { kind: 'armor_up', armor: 6 }, desc: '5/6 Taunt! Battlecry: +6 Team Armor!' } },
      { qty: 2, card: { id: 'hs_cw_drboom', name: 'Dr. Boom, Mad Genius', kind: 'minion', cost: 7, atk: 6, hp: 7, icon: '🤖', taunt: true, battlecry: { kind: 'summon2', token: { name: 'Boom Bot', icon: '💣', atk: 2, hp: 2, rush: true, deathrattle: { kind: 'dmg_random', dmg: 3 } } }, desc: '6/7 Taunt! Battlecry: Summon TWO 2/2 Rush Boom Bots!' } },
      { qty: 2, card: { id: 'hs_cw_grom', name: 'Grommash Hellscream', kind: 'minion', cost: 8, atk: 9, hp: 9, icon: '🪓', charge: true, desc: '9/9 CHARGE Legendary Warchief!' } },
      { qty: 2, card: { id: 'hs_cw_odyn', name: 'Odyn, Prime Designate', kind: 'minion', cost: 8, atk: 8, hp: 8, icon: '👑', taunt: true, battlecry: { kind: 'armor_up', armor: 10 }, desc: '8/8 Taunt Titan Keeper! Battlecry: +10 Team Armor!' } },
      { qty: 2, card: { id: 'hs_cw_heavy', name: 'Heavy Plate', kind: 'spell', cost: 3, icon: '🛡️', target: 'none', fx: { armor: 9, draw: 1 }, desc: '+9 Shared Team Armor & Draw 1 card!' } }
    ]
  },
  {
    id: 'hs_handlock_warlock',
    name: 'Handlock Giants Warlock',
    icon: '💀',
    role: 'Archetype · Huge Hand & Giant Minions',
    accent: '#a855f7',
    badgeCol: '#7e22ce',
    visualId: 'dark_knight',
    isArchetype: true,
    deckStyle: 'Big Hand / Drakes / Giants',
    cards: [
      { qty: 2, card: { id: 'hs_hl_lib', name: 'Kobold Librarian', kind: 'minion', cost: 1, atk: 2, hp: 1, icon: '🕯️', battlecry: { kind: 'draw', draw: 1 }, desc: '2/1! Battlecry: Draw 1 card!' } },
      { qty: 2, card: { id: 'hs_hl_pact', name: 'Dark Pact', kind: 'spell', cost: 1, icon: '🩸', target: 'none', fx: { healTeam: 7, draw: 1 }, desc: 'Restore +7 Shared Team HP & Draw 1 card!' } },
      { qty: 2, card: { id: 'hs_hl_defile', name: 'Defile', kind: 'spell', cost: 2, icon: '☠️', target: 'none', fx: { aoeEnemy: 3 }, desc: 'Shadow wave! Deal 3 dmg to ALL enemy minions!' } },
      { qty: 2, card: { id: 'hs_hl_sunfury', name: 'Sunfury Protector', kind: 'minion', cost: 2, atk: 2, hp: 3, icon: '🛡️', taunt: true, battlecry: { kind: 'buff_all', atk: 1, hp: 2 }, desc: '2/3 Taunt! Battlecry: Fortify allies +1/+2!' } },
      { qty: 2, card: { id: 'hs_hl_hellfire', name: 'Hellfire', kind: 'spell', cost: 4, icon: '🔥', target: 'none', fx: { aoeEnemy: 4, faceDmg: 3, selfDmg: 2 }, desc: 'Deal 4 dmg to ALL enemy minions, 3 Face (2 self dmg)!' } },
      { qty: 2, card: { id: 'hs_hl_drake', name: 'Twilight Drake', kind: 'minion', cost: 4, atk: 4, hp: 4, icon: '🐉', battlecry: { kind: 'buff_self_per_hand' }, desc: '4/4! Battlecry: Gain +1/+1 for each card in your hand!' } },
      { qty: 2, card: { id: 'hs_hl_siphon', name: 'Siphon Soul', kind: 'spell', cost: 5, icon: '💜', target: 'enemy_minion', fx: { destroy: true, healTeam: 5 }, desc: 'Destroy an enemy minion & Restore +5 Shared Team HP!' } },
      { qty: 2, card: { id: 'hs_hl_abyssal', name: 'Abyssal Enforcer', kind: 'minion', cost: 6, atk: 6, hp: 6, icon: '😈', battlecry: { kind: 'aoe_enemy', dmg: 3 }, desc: '6/6 Demon! Battlecry: Deal 3 dmg to ALL enemy minions!' } },
      { qty: 2, card: { id: 'hs_hl_mtn_giant', name: 'Mountain Giant', kind: 'minion', cost: 5, atk: 8, hp: 8, icon: '🗿', taunt: true, desc: 'Iconic 8/8 Taunt Handlock Giant!' } },
      { qty: 2, card: { id: 'hs_hl_molten', name: 'Molten Giant', kind: 'minion', cost: 6, atk: 9, hp: 9, icon: '🌋', rush: true, lifesteal: true, desc: '9/9 Rush, Lifesteal Molten Giant!' } },
      { qty: 2, card: { id: 'hs_hl_nether', name: 'Twisting Nether', kind: 'spell', cost: 7, icon: '🌌', target: 'none', fx: { aoeEnemy: 99 }, desc: 'OBLITERATE ALL enemy minions in the Twisting Nether!' } },
      { qty: 2, card: { id: 'hs_hl_jaraxxus', name: 'Lord Jaraxxus', kind: 'minion', cost: 8, atk: 7, hp: 8, icon: '👑', lifesteal: true, battlecry: { kind: 'summon2', token: { name: 'Infernal', icon: '🔥', atk: 5, hp: 5, rush: true } }, desc: 'EREDAR LORD! Battlecry: Summon TWO 5/5 Rush Infernals!' } }
    ]
  },
  {
    id: 'hs_libram_paladin',
    name: 'Libram Divine Paladin',
    icon: '⚔️',
    role: 'Archetype · Divine Shields & Holy Librams',
    accent: '#facc15',
    badgeCol: '#eab308',
    visualId: 'paladin',
    isArchetype: true,
    deckStyle: 'Midrange / Holy Buffs / Shields',
    cards: [
      { qty: 2, card: { id: 'hs_lp_aldor', name: 'Aldor Attendant', kind: 'minion', cost: 1, atk: 1, hp: 3, icon: '📜', battlecry: { kind: 'discount_hand', amount: 1 }, desc: '1/3! Battlecry: Discount a card in hand by (1)!' } },
      { qty: 2, card: { id: 'hs_lp_hand', name: "Hand of A'dal", kind: 'spell', cost: 2, icon: '✨', target: 'ally_minion', fx: { buffAtk: 2, buffHp: 2, draw: 1 }, desc: 'Give a friendly minion +2/+2 & Draw 1 card!' } },
      { qty: 2, card: { id: 'hs_lp_wisdom', name: 'Libram of Wisdom', kind: 'spell', cost: 2, icon: '📘', target: 'none', fx: { buffAllAtk: 1, buffAllHp: 2, draw: 1 }, desc: 'Give ALL allies +1/+2 & Draw 1 card!' } },
      { qty: 2, card: { id: 'hs_lp_minibot', name: 'Shielded Minibot', kind: 'minion', cost: 2, atk: 2, hp: 2, icon: '🤖', divineShield: true, desc: '2/2 Divine Shield Paladin classic!' } },
      { qty: 2, card: { id: 'hs_lp_muster', name: 'Muster for Battle', kind: 'spell', cost: 3, icon: '🎺', target: 'none', fx: { summonCount: 3, token: { name: 'Silver Hand Recruit', icon: '🛡️', atk: 1, hp: 2, divineShield: true } }, desc: 'Summon THREE 1/2 Divine Shield Recruits!' } },
      { qty: 2, card: { id: 'hs_lp_consec', name: 'Consecration', kind: 'spell', cost: 4, icon: '🌟', target: 'none', fx: { aoeEnemy: 2, faceDmg: 2, healTeam: 3 }, desc: '2 AoE dmg + 2 Face & +3 Team HP!' } },
      { qty: 2, card: { id: 'hs_lp_truesilver', name: 'Truesilver Champion', kind: 'spell', cost: 4, icon: '⚔️', target: 'enemy_any', fx: { dmg: 5, healTeam: 4 }, desc: 'Deal 5 Holy Blade dmg & Restore +4 Team HP!' } },
      { qty: 2, card: { id: 'hs_lp_justice', name: 'Libram of Justice', kind: 'spell', cost: 5, icon: '⚖️', target: 'none', fx: { aoeEnemy: 4, armor: 5 }, desc: 'Holy Judgment! Deal 4 AoE dmg & +5 Team Armor!' } },
      { qty: 2, card: { id: 'hs_lp_liadrin', name: 'Lady Liadrin', kind: 'minion', cost: 6, atk: 5, hp: 6, icon: '👑', divineShield: true, battlecry: { kind: 'draw', draw: 2, armor: 4 }, desc: '5/6 Divine Shield! Battlecry: Draw 2 & +4 Armor!' } },
      { qty: 2, card: { id: 'hs_lp_hope', name: 'Libram of Hope', kind: 'spell', cost: 7, icon: '🕊️', target: 'none', fx: { healTeam: 8, summonCount: 1, token: { name: 'Guardian of Light', icon: '👼', atk: 7, hp: 7, taunt: true, divineShield: true } }, desc: 'Restore +8 Team HP & summon a 7/7 Taunt Divine Shield Guardian!' } },
      { qty: 2, card: { id: 'hs_lp_tirion', name: 'Tirion Fordring', kind: 'minion', cost: 7, atk: 6, hp: 7, icon: '🛡️', taunt: true, divineShield: true, deathrattle: { kind: 'armor_up', armor: 8 }, desc: 'PUT YOUR FAITH IN THE LIGHT! 6/7 Taunt Shield, DR: +8 Armor!' } },
      { qty: 2, card: { id: 'hs_lp_wrath', name: 'Avenging Wrath', kind: 'spell', cost: 6, icon: '☄️', target: 'none', fx: { multiRandom: 8, dmg: 1, healTeam: 3 }, desc: 'Fire 8 Holy bolts randomly at enemies & +3 Team HP!' } }
    ]
  },
  {
    id: 'hs_overload_shaman',
    name: 'Overload Burn Shaman',
    icon: '⚡',
    role: 'Archetype · Lightning Burst & Bloodlust',
    accent: '#3b82f6',
    badgeCol: '#2563eb',
    visualId: 'thornir',
    isArchetype: true,
    deckStyle: 'Tempo / Burn / Bloodlust',
    cards: [
      { qty: 2, card: { id: 'hs_os_trogg', name: 'Tunnel Trogg', kind: 'minion', cost: 1, atk: 2, hp: 3, icon: '⚡', desc: 'Classic 1-Mana 2/3 Overload Tempo threat!' } },
      { qty: 2, card: { id: 'hs_os_bolt', name: 'Lightning Bolt', kind: 'spell', cost: 1, icon: '⚡', target: 'enemy_any', fx: { dmg: 3 }, desc: '1-Mana 3 Lightning damage to ANY enemy!' } },
      { qty: 2, card: { id: 'hs_os_golem', name: 'Totem Golem', kind: 'minion', cost: 2, atk: 3, hp: 4, icon: '🗿', desc: 'Overstatted 2-Mana 3/4 Totem Golem!' } },
      { qty: 2, card: { id: 'hs_os_spirit', name: 'Feral Spirit', kind: 'spell', cost: 3, icon: '🐺', target: 'none', fx: { summonCount: 2, token: { name: 'Spirit Wolf', icon: '🐺', atk: 2, hp: 3, taunt: true } }, desc: 'Summon TWO 2/3 Spirit Wolves with Taunt!' } },
      { qty: 2, card: { id: 'hs_os_storm', name: 'Lightning Storm', kind: 'spell', cost: 3, icon: '⛈️', target: 'none', fx: { aoeEnemy: 3 }, desc: 'Deal 3 Storm damage to ALL enemy minions!' } },
      { qty: 2, card: { id: 'hs_os_lava', name: 'Lava Burst', kind: 'spell', cost: 3, icon: '🌋', target: 'enemy_any', fx: { dmg: 5 }, desc: 'Deal 5 explosive Lava damage to ANY enemy!' } },
      { qty: 2, card: { id: 'hs_os_flame', name: 'Flamewreathed Faceless', kind: 'minion', cost: 4, atk: 7, hp: 7, icon: '🔥', desc: 'THE 4-MANA 7/7 LEGEND!' } },
      { qty: 2, card: { id: 'hs_os_thing', name: 'Thing from Below', kind: 'minion', cost: 4, atk: 5, hp: 5, icon: '🪨', taunt: true, desc: '5/5 Taunt Totem Sentinel!' } },
      { qty: 2, card: { id: 'hs_os_bloodlust', name: 'Bloodlust', kind: 'spell', cost: 5, icon: '🩸', target: 'none', fx: { buffAllAtk: 3, buffAllHp: 1 }, desc: 'Give ALL friendly minions +3/+1 for a huge lethal swing!' } },
      { qty: 2, card: { id: 'hs_os_doomhammer', name: 'Doomhammer', kind: 'spell', cost: 5, icon: '🔨', target: 'enemy_any', fx: { dmg: 6, armor: 4 }, desc: 'Windfury Hammer! Deal 6 dmg & +4 Team Armor!' } },
      { qty: 2, card: { id: 'hs_os_fire_el', name: 'Fire Elemental', kind: 'minion', cost: 6, atk: 6, hp: 5, icon: '🔥', battlecry: { kind: 'dmg_random', dmg: 4 }, desc: '6/5! Battlecry: Deal 4 Fire dmg to an enemy!' } },
      { qty: 2, card: { id: 'hs_os_alakir', name: "Al'Akir the Windlord", kind: 'minion', cost: 7, atk: 4, hp: 6, icon: '🌪️', charge: true, windfury: true, divineShield: true, taunt: true, desc: 'CHARGE, WINDFURY, DIVINE SHIELD, TAUNT!' } }
    ]
  },
  {
    id: 'hs_beast_hunter',
    name: 'Midrange Beast Hunter',
    icon: '🏹',
    role: 'Archetype · Relentless Beasts & Kill Command',
    accent: '#10b981',
    badgeCol: '#059669',
    visualId: 'beastmaster',
    isArchetype: true,
    deckStyle: 'Aggro-Midrange / Beasts / Face',
    cards: [
      { qty: 2, card: { id: 'hs_bh_alleycat', name: 'Alleycat', kind: 'minion', cost: 1, atk: 1, hp: 1, icon: '🐱', battlecry: { kind: 'summon', token: { name: 'Tabbycat', icon: '🐈', atk: 1, hp: 1, rush: true } }, desc: 'Battlecry: Summon a 1/1 Rush Tabbycat!' } },
      { qty: 2, card: { id: 'hs_bh_quick', name: 'Quick Shot', kind: 'spell', cost: 2, icon: '🏹', target: 'enemy_any', fx: { dmg: 3, draw: 1 }, desc: 'Deal 3 dmg & Draw 1 card!' } },
      { qty: 2, card: { id: 'hs_bh_companion', name: 'Animal Companion', kind: 'spell', cost: 3, icon: '🐗', target: 'none', fx: { summonCount: 1, token: { name: 'Huffer!', icon: '🐗', atk: 4, hp: 2, charge: true } }, desc: 'ALWAYS HUFFER! Summon a 4/2 Charge Boar!' } },
      { qty: 2, card: { id: 'hs_bh_killcmd', name: 'Kill Command', kind: 'spell', cost: 3, icon: '🎯', target: 'enemy_any', fx: { dmg: 5 }, desc: 'Deal 5 ferocious Beast-boosted damage to ANY enemy!' } },
      { qty: 2, card: { id: 'hs_bh_unleash', name: 'Unleash the Hounds', kind: 'spell', cost: 3, icon: '🐕', target: 'none', fx: { summonCount: 3, token: { name: 'Hound', icon: '🐶', atk: 1, hp: 1, charge: true } }, desc: 'Summon THREE 1/1 Charge Hounds!' } },
      { qty: 2, card: { id: 'hs_bh_bow', name: 'Eaglehorn Bow', kind: 'spell', cost: 3, icon: '🏹', target: 'enemy_any', fx: { dmg: 4, armor: 2 }, desc: 'Deal 4 Bow dmg & +2 Team Armor!' } },
      { qty: 2, card: { id: 'hs_bh_houndm', name: 'Houndmaster', kind: 'minion', cost: 4, atk: 4, hp: 3, icon: '🐺', battlecry: { kind: 'buff_all', atk: 1, hp: 2 }, desc: '4/3! Battlecry: Empower friendly beasts +1/+2!' } },
      { qty: 2, card: { id: 'hs_bh_rhino', name: 'Tundra Rhino', kind: 'minion', cost: 5, atk: 4, hp: 5, icon: '🦏', charge: true, battlecry: { kind: 'grant_rush_all', buffAllAtk: 1 }, desc: '4/5 Charge! Battlecry: Rally allies +1 Attack & Rush!' } },
      { qty: 2, card: { id: 'hs_bh_highmane', name: 'Savannah Highmane', kind: 'minion', cost: 6, atk: 6, hp: 5, icon: '🦁', deathrattle: { kind: 'summon2', token: { name: 'Hyena', icon: '🐺', atk: 2, hp: 2 } }, desc: '6/5! Deathrattle: Summon TWO 2/2 Hyenas!' } },
      { qty: 2, card: { id: 'hs_bh_callwild', name: 'Call of the Wild', kind: 'spell', cost: 7, icon: '📯', target: 'none', fx: { summonCount: 2, buffAllAtk: 1, buffAllHp: 1, token: { name: 'Misha & Huffer', icon: '🐻', atk: 4, hp: 4, taunt: true, rush: true } }, desc: 'Summon TWO 4/4 Taunt Rush Companions & buff allies +1/+1!' } },
      { qty: 2, card: { id: 'hs_bh_krush', name: 'King Krush', kind: 'minion', cost: 8, atk: 8, hp: 8, icon: '🦖', charge: true, desc: '8/8 CHARGE APEX DEVILSAUR!' } },
      { qty: 2, card: { id: 'hs_bh_tracking', name: 'Tracking', kind: 'spell', cost: 1, icon: '🐾', target: 'none', fx: { draw: 2 }, desc: '1-Mana Hunter scout: Draw 2 cards!' } }
    ]
  },
  {
    id: 'hs_dragon_priest',
    name: 'Dragon Control Priest',
    icon: '🐉',
    role: 'Archetype · Holy Dragons & Resurrection',
    accent: '#e2e8f0',
    badgeCol: '#94a3b8',
    visualId: 'priest',
    isArchetype: true,
    deckStyle: 'Value Control / Healing / Dragons',
    cards: [
      { qty: 2, card: { id: 'hs_dp_cleric', name: 'Northshire Cleric', kind: 'minion', cost: 1, atk: 1, hp: 3, icon: '✨', battlecry: { kind: 'draw', draw: 1 }, desc: '1/3! Battlecry: Draw 1 card!' } },
      { qty: 2, card: { id: 'hs_dp_pws', name: 'Power Word: Shield', kind: 'spell', cost: 1, icon: '🛡️', target: 'ally_minion', fx: { buffAtk: 0, buffHp: 3, draw: 1 }, desc: 'Give a friendly minion +3 Health & Draw 1!' } },
      { qty: 2, card: { id: 'hs_dp_swd', name: 'Shadow Word: Death', kind: 'spell', cost: 3, icon: '💀', target: 'enemy_minion', fx: { destroy: true }, desc: 'Destroy target enemy minion instantly!' } },
      { qty: 2, card: { id: 'hs_dp_dusk', name: 'Duskbreaker', kind: 'minion', cost: 4, atk: 3, hp: 3, icon: '🐉', battlecry: { kind: 'aoe_enemy', dmg: 3 }, desc: '3/3 Dragon! Battlecry: Deal 3 dmg to ALL enemy minions!' } },
      { qty: 2, card: { id: 'hs_dp_nova', name: 'Holy Nova', kind: 'spell', cost: 4, icon: '🌟', target: 'none', fx: { aoeEnemy: 2, healTeam: 5, healAllies: 2 }, desc: '2 AoE dmg & Restore +5 Shared Team HP!' } },
      { qty: 2, card: { id: 'hs_dp_oper', name: 'Drakonid Operative', kind: 'minion', cost: 5, atk: 5, hp: 6, icon: '🐲', battlecry: { kind: 'draw', draw: 2 }, desc: '5/6 Dragon! Battlecry: Secret Agent — Draw 2 cards!' } },
      { qty: 2, card: { id: 'hs_dp_scream', name: 'Psychic Scream', kind: 'spell', cost: 6, icon: '🔮', target: 'none', fx: { aoeEnemy: 5, healTeam: 4 }, desc: '5 Shadow AoE dmg & +4 Team HP!' } },
      { qty: 2, card: { id: 'hs_dp_statue', name: 'Obsidian Statue', kind: 'minion', cost: 7, atk: 5, hp: 8, icon: '🗿', taunt: true, lifesteal: true, deathrattle: { kind: 'dmg_random', dmg: 6 }, desc: '5/8 Taunt, Lifesteal! Deathrattle: Blast a random enemy for 6!' } },
      { qty: 2, card: { id: 'hs_dp_massres', name: 'Mass Resurrection', kind: 'spell', cost: 8, icon: '👼', target: 'none', fx: { summonCount: 2, healTeam: 5, token: { name: 'Risen Seraph', icon: '👼', atk: 5, hp: 5, taunt: true, lifesteal: true } }, desc: 'Resurrect TWO 5/5 Taunt Lifesteal Seraphs & +5 HP!' } },
      { qty: 2, card: { id: 'hs_dp_ysera', name: 'Ysera, Dream Dragon', kind: 'minion', cost: 8, atk: 5, hp: 10, icon: '💚', taunt: true, battlecry: { kind: 'draw', draw: 2, armor: 4 }, desc: '5/10 Taunt Dream Aspect! Battlecry: Draw 2 & +4 Armor!' } },
      { qty: 2, card: { id: 'hs_dp_mind', name: 'Mind Blast', kind: 'spell', cost: 2, icon: '🧠', target: 'none', fx: { faceDmg: 5 }, desc: '2-Mana Shadow Burst: Deal 5 dmg directly to Enemy Face!' } },
      { qty: 2, card: { id: 'hs_dp_guardian', name: 'Twilight Guardian', kind: 'minion', cost: 4, atk: 3, hp: 6, icon: '🛡️', taunt: true, desc: '3/6 Taunt Dragon Wall!' } }
    ]
  },
  {
    id: 'hs_frost_plague_dk',
    name: 'Frost Plague Death Knight',
    icon: '🥶',
    role: 'Archetype · Freeze Burn & Undead Swarm',
    accent: '#22d3ee',
    badgeCol: '#0891b2',
    visualId: 'necromancer',
    isArchetype: true,
    deckStyle: 'Frost Burn / Plague / Undead',
    cards: [
      { qty: 2, card: { id: 'hs_dk_horn', name: 'Horn of Winter', kind: 'spell', cost: 0, icon: '📯', target: 'none', fx: { gainManaNow: 2 }, desc: '0 Mana! Refresh +2 Mana Crystals this turn (auto-casts when needed!).' } },
      { qty: 2, card: { id: 'hs_dk_fstrike', name: 'Frost Strike', kind: 'spell', cost: 2, icon: '❄️', target: 'enemy_any', fx: { dmg: 3, draw: 1 }, desc: 'Deal 3 Frost dmg & Discover/Draw 1 card!' } },
      { qty: 2, card: { id: 'hs_dk_ship', name: 'Down with the Ship', kind: 'spell', cost: 2, icon: '⚓', target: 'enemy_any', fx: { dmg: 3, faceDmg: 2 }, desc: 'Deal 3 dmg + 2 Plague splash to Enemy Face!' } },
      { qty: 2, card: { id: 'hs_dk_howl', name: 'Howling Blast', kind: 'spell', cost: 3, icon: '🌨️', target: 'enemy_any', fx: { dmg: 3, aoeEnemy: 1, freeze: true }, desc: '3 dmg + Freeze target & 1 Frost dmg to ALL enemy minions!' } },
      { qty: 2, card: { id: 'hs_dk_helya', name: 'Helya, Plague Queen', kind: 'minion', cost: 4, atk: 4, hp: 5, icon: '☠️', battlecry: { kind: 'aoe_enemy', dmg: 2, draw: 1 }, desc: '4/5! Battlecry: Unending Plagues — 2 AoE dmg & Draw 1!' } },
      { qty: 2, card: { id: 'hs_dk_glacial', name: 'Glacial Advance', kind: 'spell', cost: 4, icon: '🧊', target: 'enemy_any', fx: { dmg: 4, discountHand: 2 }, desc: 'Deal 4 Frost dmg & discount a card in hand by (2)!' } },
      { qty: 2, card: { id: 'hs_dk_marrow_m', name: 'Marrow Manipulator', kind: 'minion', cost: 6, atk: 5, hp: 5, icon: '💀', battlecry: { kind: 'dmg_random', dmg: 6 }, desc: '5/5! Battlecry: Spend Corpses to blast enemies for 6 dmg!' } },
      { qty: 2, card: { id: 'hs_dk_fury', name: "Frostwyrm's Fury", kind: 'spell', cost: 7, icon: '🐉', target: 'enemy_any', fx: { dmg: 5, freezeAllEnemyBoard: true, summonCount: 1, token: { name: 'Frost Wyrm', icon: '❄️', atk: 5, hp: 5, rush: true } }, desc: '5 dmg, FREEZE ALL enemies & summon a 5/5 Rush Frost Wyrm!' } },
      { qty: 2, card: { id: 'hs_dk_marrowgar', name: 'Lord Marrowgar', kind: 'minion', cost: 8, atk: 7, hp: 7, icon: '🦴', taunt: true, battlecry: { kind: 'summon2', token: { name: 'Risen Golem', icon: '💀', atk: 4, hp: 4, rush: true } }, desc: '7/7 Taunt! Battlecry: Raise TWO 4/4 Rush Risen Golems!' } },
      { qty: 2, card: { id: 'hs_dk_primus', name: 'The Primus', kind: 'minion', cost: 8, atk: 7, hp: 9, icon: '👑', taunt: true, lifesteal: true, battlecry: { kind: 'titan_stomp', heal: 6, draw: 1, buffAllAtk: 2, buffAllHp: 2 }, desc: '7/9 Taunt Lifesteal Titan! Battlecry: +6 HP, Draw 1 & +2/+2 allies!' } },
      { qty: 2, card: { id: 'hs_dk_deathwhisper', name: 'Lady Deathwhisper', kind: 'minion', cost: 4, atk: 4, hp: 4, icon: '❄️', battlecry: { kind: 'draw', draw: 2 }, desc: '4/4 Frost Lich! Battlecry: Draw 2 cards!' } },
      { qty: 2, card: { id: 'hs_dk_staff', name: 'Staff of the Primus', kind: 'spell', cost: 1, icon: '🪄', target: 'enemy_any', fx: { dmg: 2, armor: 2 }, desc: '1-Mana Plague strike: 2 dmg & +2 Team Armor!' } }
    ]
  }
];

export const ALL_HS_SELECTABLE_DECKS = [...HS_ARCHETYPE_DECKS, ...KAWAII_HERO_CLASSES];

export function getHsDeckClass(heroId) {
  const arch = HS_ARCHETYPE_DECKS.find((d) => d.id === heroId);
  if (arch) return arch;
  return getKawaiiHeroClass(heroId);
}

export function getHsCardTemplateById(cardId) {
  if (!cardId) return null;
  if (cardId === VELVET_COIN_CARD.id) return VELVET_COIN_CARD;
  for (const arch of HS_ARCHETYPE_DECKS) {
    const found = arch.cards.find((e) => e.card.id === cardId);
    if (found) return found.card;
  }
  for (const list of Object.values(CLASS_CARDS_BY_HERO)) {
    const found = list.find((c) => c.id === cardId);
    if (found) return found;
  }
  return (
    NEUTRAL_TAVERN_CARDS.find((c) => c.id === cardId) ||
    DRUID_RAMP_PACKAGE.find((c) => c.id === cardId) ||
    DARK_DRUID_RAMP_PACKAGE.find((c) => c.id === cardId) ||
    FREDER_SERIC_HS_PACKAGE.find((c) => c.id === cardId) ||
    null
  );
}

// Build a crisp, synergistic Hearthstone deck for ANY Archetype Deck OR Kawaii Hero Class!
export function buildHearthstoneDeckForClass(heroId, ownerSeat = 'p1', balanceSnapshot = null) {
  const archDeck = HS_ARCHETYPE_DECKS.find((d) => d.id === heroId);
  const deck = [];

  if (archDeck) {
    const col = archDeck.badgeCol || archDeck.accent || '#fde047';
    archDeck.cards.forEach(({ qty, card }) => {
      for (let k = 0; k < (qty || 1); k++) {
        deck.push(instantiateCard(card, ownerSeat, col, balanceSnapshot));
      }
    });
  } else {
    const hero = getKawaiiHeroClass(heroId);
    const classCards = getClassCardsForHero(hero.id);

    // 2 copies of each of the hero's 4 unique class cards (8 cards)
    classCards.forEach((c) => {
      deck.push(instantiateCard(c, ownerSeat, hero.badgeCol || hero.accent, balanceSnapshot));
      deck.push(instantiateCard(c, ownerSeat, hero.badgeCol || hero.accent, balanceSnapshot));
    });

    if (hero.id === 'freder_seric') {
      FREDER_SERIC_HS_PACKAGE.forEach((c) => {
        deck.push(instantiateCard(c, ownerSeat, hero.badgeCol || hero.accent, balanceSnapshot));
      });
    } else if (hero.id === 'druid' || hero.id === 'dark_druid') {
      const pkg = hero.id === 'druid' ? DRUID_RAMP_PACKAGE : DARK_DRUID_RAMP_PACKAGE;
      pkg.forEach((c) => deck.push(instantiateCard(c, ownerSeat, hero.badgeCol || hero.accent, balanceSnapshot)));
      const keepIds = new Set(['hs_neu_1', 'hs_neu_3', 'hs_neu_5', 'hs_neu_6', 'hs_neu_10', 'hs_neu_13', 'hs_neu_15', 'hs_neu_16']);
      NEUTRAL_TAVERN_CARDS.filter((c) => keepIds.has(c.id)).forEach((c) => {
        deck.push(instantiateCard(c, ownerSeat, '#94a3b8', balanceSnapshot));
      });
    } else {
      NEUTRAL_TAVERN_CARDS.forEach((c) => {
        deck.push(instantiateCard(c, ownerSeat, '#94a3b8', balanceSnapshot));
      });
    }
  }

  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

export { KAWAII_HERO_CLASSES, getKawaiiHeroClass };
