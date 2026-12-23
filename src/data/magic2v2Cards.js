// Velvet & Spotlight — 🧙‍♂️🌲🔥 VELVET GATHERING 2v2 (MAGIC: THE GATHERING TWO-HEADED GIANT)
// Authentic 5-Color Mana Library (W/U/B/R/G + Dual Lands + Guild Cards) & 29 Class Archetype Decks!
// Features Mega-Ramp Mono-Green Druid (Llanowar Elves, Rampant Growth, Cultivate, Primeval Titan,
// Craterhoof Behemoth, Worldspine Wurm) & Golgari Dark Druid (Dark Ritual, Deep-Shadow Elves,
// Blighted Overgrowth, Grave-Troll, Eclipse World-Eater) plus all 5 MTG colors!

import { KAWAII_HERO_CLASSES, getKawaiiHeroClass } from './kawaiiHeroClasses.js';

export const MTG_COLORS = {
  W: { id: 'W', name: 'White',  land: 'Plains',   icon: '☀️', bg: '#fef9c3', border: '#fde047', dark: '#713f12', text: '#fef08a' },
  U: { id: 'U', name: 'Blue',   land: 'Island',   icon: '💧', bg: '#bae6fd', border: '#38bdf8', dark: '#0c4a6e', text: '#7dd3fc' },
  B: { id: 'B', name: 'Black',  land: 'Swamp',    icon: '💀', bg: '#d8b4fe', border: '#a855f7', dark: '#3b0764', text: '#e9d5ff' },
  R: { id: 'R', name: 'Red',    land: 'Mountain', icon: '🔥', bg: '#fecaca', border: '#f87171', dark: '#7f1d1d', text: '#fca5a5' },
  G: { id: 'G', name: 'Green',  land: 'Forest',   icon: '🌲', bg: '#bbf7d0', border: '#4ade80', dark: '#14532d', text: '#86efac' }
};

// =========================================================================
// 1. BASIC & DUAL LANDS (Play 1 Land Per Turn — Ramp Spells Fetch Extras!)
// =========================================================================
export const MTG_LANDS = {
  plains:            { id: 'land_w',  name: 'Velvet Plains',     type: 'land', colors: ['W'],      icon: '☀️', produces: ['W'],      desc: 'Tap: Add ☀️ White Mana.' },
  island:            { id: 'land_u',  name: 'Starlight Island',  type: 'land', colors: ['U'],      icon: '💧', produces: ['U'],      desc: 'Tap: Add 💧 Blue Mana.' },
  swamp:             { id: 'land_b',  name: 'Eclipse Swamp',     type: 'land', colors: ['B'],      icon: '💀', produces: ['B'],      desc: 'Tap: Add 💀 Black Mana.' },
  mountain:          { id: 'land_r',  name: 'Crimson Mountain',  type: 'land', colors: ['R'],      icon: '🔥', produces: ['R'],      desc: 'Tap: Add 🔥 Red Mana.' },
  forest:            { id: 'land_g',  name: 'Emerald Forest',    type: 'land', colors: ['G'],      icon: '🌲', produces: ['G'],      desc: 'Tap: Add 🌲 Green Mana.' },
  overgrown_tomb:    { id: 'land_bg', name: 'Overgrown Tomb',    type: 'land', colors: ['B', 'G'], icon: '🍄', produces: ['B', 'G'], desc: 'Dual Land! Tap: Add 💀 or 🌲 Mana.' },
  breeding_pool:     { id: 'land_gu', name: 'Breeding Pool',     type: 'land', colors: ['G', 'U'], icon: '🌊', produces: ['G', 'U'], desc: 'Dual Land! Tap: Add 🌲 or 💧 Mana.' },
  stomping_ground:   { id: 'land_rg', name: 'Stomping Ground',   type: 'land', colors: ['R', 'G'], icon: '🌋', produces: ['R', 'G'], desc: 'Dual Land! Tap: Add 🔥 or 🌲 Mana.' },
  temple_garden:     { id: 'land_gw', name: 'Temple Garden',     type: 'land', colors: ['G', 'W'], icon: '🌸', produces: ['G', 'W'], desc: 'Dual Land! Tap: Add 🌲 or ☀️ Mana.' },
  steam_vents:       { id: 'land_ur', name: 'Steam Vents',       type: 'land', colors: ['U', 'R'], icon: '⚡', produces: ['U', 'R'], desc: 'Dual Land! Tap: Add 💧 or 🔥 Mana.' },
  watery_grave:      { id: 'land_ub', name: 'Watery Grave',      type: 'land', colors: ['U', 'B'], icon: '🌙', produces: ['U', 'B'], desc: 'Dual Land! Tap: Add 💧 or 💀 Mana.' },
  blood_crypt:       { id: 'land_br', name: 'Blood Crypt',       type: 'land', colors: ['B', 'R'], icon: '🩸', produces: ['B', 'R'], desc: 'Dual Land! Tap: Add 💀 or 🔥 Mana.' },
  sacred_foundry:    { id: 'land_rw', name: 'Sacred Foundry',    type: 'land', colors: ['R', 'W'], icon: '⚔️', produces: ['R', 'W'], desc: 'Dual Land! Tap: Add 🔥 or ☀️ Mana.' },
  hallowed_fountain: { id: 'land_wu', name: 'Hallowed Fountain', type: 'land', colors: ['W', 'U'], icon: '🏛️', produces: ['W', 'U'], desc: 'Dual Land! Tap: Add ☀️ or 💧 Mana.' },
  godless_shrine:    { id: 'land_wb', name: 'Godless Shrine',    type: 'land', colors: ['W', 'B'], icon: '🕯️', produces: ['W', 'B'], desc: 'Dual Land! Tap: Add ☀️ or 💀 Mana.' },
  // === 👑 FREDER SERIC SIGNATURE SELESNYA & EVERYWHERE LANDS ===
  razorverge_thicket:{ id: 'land_razorverge', name: 'Razorverge Thicket', type: 'land', colors: ['G', 'W'], icon: '🌿', produces: ['G', 'W'], desc: 'Selesnya Fastland (ONE 257)! Tap: Add 🌲 or ☀️ Mana.' },
  hushwood_verge:    { id: 'land_hushwood',   name: 'Hushwood Verge',     type: 'land', colors: ['G', 'W'], icon: '🌳', produces: ['G', 'W'], desc: 'Selesnya Verge (DSK 261)! Tap: Add 🌲 or ☀️ Mana.' },
  restless_prairie:  { id: 'land_prairie',    name: 'Restless Prairie',   type: 'land', colors: ['G', 'W'], icon: '🌾', produces: ['G', 'W'], desc: 'Selesnya Manland (LCI 281)! Tap: Add 🌲 or ☀️ Mana.' },
  everywhere_land:   { id: 'land_everywhere', name: 'Everywhere',         type: 'land', colors: ['W', 'U', 'B', 'R', 'G'], icon: '🌌', produces: ['W', 'U', 'B', 'R', 'G'], desc: 'Everywhere Land Token (Overlord of the Hauntwoods)! Taps for ANY color!' }
};

export function getDualLandForPair(c1, c2) {
  const key = [c1, c2].sort().join('');
  const map = {
    BG: MTG_LANDS.overgrown_tomb,
    GU: MTG_LANDS.breeding_pool,
    GR: MTG_LANDS.stomping_ground,
    GW: MTG_LANDS.temple_garden,
    RU: MTG_LANDS.steam_vents,
    BU: MTG_LANDS.watery_grave,
    BR: MTG_LANDS.blood_crypt,
    RW: MTG_LANDS.sacred_foundry,
    UW: MTG_LANDS.hallowed_fountain,
    BW: MTG_LANDS.godless_shrine
  };
  return map[key] || MTG_LANDS.overgrown_tomb;
}

export function getBasicLandForColor(c) {
  return (
    { W: MTG_LANDS.plains, U: MTG_LANDS.island, B: MTG_LANDS.swamp, R: MTG_LANDS.mountain, G: MTG_LANDS.forest }[c] ||
    MTG_LANDS.forest
  );
}

// =========================================================================
// 2. COMPLETE 5-COLOR + GUILD MAGIC CARD LIBRARY
//    cost: { generic: N, W?: N, U?: N, B?: N, R?: N, G?: N }
//    type: 'creature' | 'sorcery' | 'instant'
//    keywords: flying, reach, trample, haste, vigilance, lifelink, deathtouch, firstStrike, hexproof
// =========================================================================
export const MTG_CARDS = {
  // === 🌲 GREEN MEGA-RAMP & COLOSSAL STOMPY TITANS ===
  llanowar_elves: {
    id: 'llanowar_elves', name: 'Llanowar Elves', type: 'creature', colors: ['G'],
    cost: { G: 1 }, pow: 1, tgh: 1, icon: '🧝', manaTap: ['G'],
    desc: 'Mana Dork! Tap: Add 🌲 Green Mana (auto-taps when casting!).'
  },
  birds_of_paradise: {
    id: 'birds_of_paradise', name: 'Birds of Paradise', type: 'creature', colors: ['G'],
    cost: { G: 1 }, pow: 0, tgh: 1, icon: '🦜', flying: true, manaTap: ['W', 'U', 'B', 'R', 'G'],
    desc: 'Flying. Tap: Add ONE Mana of ANY color!'
  },
  giant_growth: {
    id: 'giant_growth', name: 'Giant Growth', type: 'instant', colors: ['G'],
    cost: { G: 1 }, icon: '💪', target: 'ally_creature',
    fx: { tempPow: 3, tempTgh: 3 },
    desc: 'INSTANT! Target friendly creature gets +3/+3 until end of turn!'
  },
  rampant_growth: {
    id: 'rampant_growth', name: 'Rampant Growth', type: 'sorcery', colors: ['G'],
    cost: { generic: 1, G: 1 }, icon: '🌱', target: 'none',
    fx: { rampLand: 'G', rampCount: 1, tapped: true },
    desc: 'RAMP! Put an extra 🌲 Forest onto the battlefield tapped!'
  },
  cultivate: {
    id: 'cultivate', name: 'Cultivate', type: 'sorcery', colors: ['G'],
    cost: { generic: 2, G: 1 }, icon: '🌿', target: 'none',
    fx: { rampLand: 'G', rampCount: 1, tapped: true, addLandToHand: 'G', draw: 1 },
    desc: 'RAMP & VALUE! Put 1 🌲 Forest into play tapped, 1 into hand & Draw 1 card!'
  },
  sylvan_bounty: {
    id: 'sylvan_bounty', name: 'Sylvan Overgrowth', type: 'sorcery', colors: ['G'],
    cost: { generic: 2, G: 1 }, icon: '🍃', target: 'none',
    fx: { rampLand: 'G', rampCount: 1, tapped: true, draw: 2 },
    desc: 'RAMP + DRAW! Put 1 🌲 Forest into play tapped & Draw 2 cards!'
  },
  harmonize: {
    id: 'harmonize', name: 'Harmonize', type: 'sorcery', colors: ['G'],
    cost: { generic: 2, G: 2 }, icon: '📚', target: 'none',
    fx: { draw: 3, healTeam: 3 },
    desc: 'PURE GREEN VALUE! Draw 3 cards & Heal +3 Team Life!'
  },
  leatherback_baloth: {
    id: 'leatherback_baloth', name: 'Leatherback Baloth', type: 'creature', colors: ['G'],
    cost: { G: 3 }, pow: 4, tgh: 5, icon: '🦏', reach: true,
    desc: 'Reach. Beefy 4/5 early wall that also blocks Flyers!'
  },
  explosive_bloom: {
    id: 'explosive_bloom', name: 'Explosive Vegetation', type: 'sorcery', colors: ['G'],
    cost: { generic: 3, G: 1 }, icon: '🌳', target: 'none',
    fx: { rampLand: 'G', rampCount: 2, tapped: true, draw: 1 },
    desc: 'MEGA RAMP! Put TWO 🌲 Forests into play tapped & Draw 1 card!'
  },
  questing_hydra: {
    id: 'questing_hydra', name: 'Questing Hydra', type: 'creature', colors: ['G'],
    cost: { generic: 2, G: 2 }, pow: 5, tgh: 5, icon: '🐉', trample: true, haste: true,
    desc: 'Haste, Trample! Slams right away and pierces chump blockers!'
  },
  elder_gargaroth: {
    id: 'elder_gargaroth', name: 'Elder Gargaroth', type: 'creature', colors: ['G'],
    cost: { generic: 3, G: 2 }, pow: 6, tgh: 6, icon: '🦌', vigilance: true, reach: true, trample: true,
    etb: { draw: 2, healTeam: 4 },
    desc: '6/6 Vigilance, Reach, Trample! ETB: Draw 2 cards & Heal +4 Team Life!'
  },
  primeval_titan: {
    id: 'primeval_titan', name: 'Primeval Titan', type: 'creature', colors: ['G'],
    cost: { generic: 4, G: 2 }, pow: 7, tgh: 7, icon: '🗿', trample: true,
    etb: { rampLand: 'G', rampCount: 2, tapped: true, draw: 1 },
    desc: '7/7 Trample! ETB: Put TWO 🌲 Forests onto the battlefield & Draw 1 card!'
  },
  thorn_mammoth: {
    id: 'thorn_mammoth', name: 'Thorn Mammoth', type: 'creature', colors: ['G'],
    cost: { generic: 5, G: 2 }, pow: 8, tgh: 8, icon: '🐘', trample: true, reach: true,
    etb: { dmgRandomEnemy: 5, draw: 1 },
    desc: '8/8 Trample, Reach! ETB: Stomp an enemy creature for 5 dmg & Draw 1!'
  },
  craterhoof_behemoth: {
    id: 'craterhoof_behemoth', name: 'Craterhoof Behemoth', type: 'creature', colors: ['G'],
    cost: { generic: 5, G: 3 }, pow: 7, tgh: 7, icon: '🦖', haste: true, trample: true,
    etb: { teamTempPow: 4, teamTempTgh: 4, grantTeamTrample: true },
    desc: '7/7 Haste, Trample! ETB: ALL team creatures get +4/+4 & Trample!'
  },
  worldspine_wurm: {
    id: 'worldspine_wurm', name: 'Worldspine Wurm', type: 'creature', colors: ['G'],
    cost: { generic: 6, G: 3 }, pow: 14, tgh: 14, icon: '🐛', trample: true,
    dies: { summonCount: 3, token: { name: 'Wurm Spawn', icon: '🐛', colors: ['G'], pow: 5, tgh: 5, trample: true } },
    desc: '14/14 TRAMPLE TITAN! Dies: Create THREE 5/5 Trample Wurm tokens!'
  },

  // === 🍄 GOLGARI DARK DRUID (BLACK + GREEN RAMP, DRAW, VALUE & BLIGHT TITANS) ===
  deep_shadow_elf: {
    id: 'deep_shadow_elf', name: 'Elves of Deep Shadow', type: 'creature', colors: ['G', 'B'],
    cost: { G: 1 }, pow: 1, tgh: 1, icon: '🍄', manaTap: ['B', 'G'],
    desc: 'Golgari Mana Dork! Tap: Add 💀 Black or 🌲 Green Mana!'
  },
  blighted_pact: {
    id: 'blighted_pact', name: 'Blighted Whisper', type: 'sorcery', colors: ['B'],
    cost: { generic: 1, B: 1 }, icon: '📖', target: 'none',
    fx: { draw: 2, selfDmg: 2 },
    desc: 'GOLGARI DRAW! Pay 2 Team Life: Draw 2 cards right now!'
  },
  blighted_overgrowth: {
    id: 'blighted_overgrowth', name: 'Blighted Overgrowth', type: 'sorcery', colors: ['B', 'G'],
    cost: { generic: 1, B: 1, G: 1 }, icon: '🥀', target: 'none',
    fx: { rampLand: 'BG', rampCount: 2, tapped: true, draw: 1 },
    desc: 'GOLGARI RAMP + VALUE! Put TWO Overgrown Tombs (💀/🌲) into play tapped & Draw 1!'
  },
  golgari_harvest: {
    id: 'golgari_harvest', name: 'Golgari Soul-Harvest', type: 'sorcery', colors: ['B', 'G'],
    cost: { generic: 2, B: 1, G: 1 }, icon: '🌿', target: 'none',
    fx: { rampLand: 'BG', rampCount: 1, tapped: true, draw: 3 },
    desc: 'RAMP & CARD ADVANTAGE! Put 1 Overgrown Tomb into play tapped & Draw 3 cards!'
  },
  putrefy: {
    id: 'putrefy', name: 'Putrefy', type: 'instant', colors: ['B', 'G'],
    cost: { generic: 1, B: 1, G: 1 }, icon: '☠️', target: 'enemy_creature',
    fx: { destroy: true },
    desc: 'INSTANT! Destroy target enemy creature cleanly!'
  },
  grave_titan_bg: {
    id: 'grave_titan_bg', name: 'Blight Grave-Titan', type: 'creature', colors: ['B', 'G'],
    cost: { generic: 4, B: 1, G: 1 }, pow: 6, tgh: 6, icon: '🧟', deathtouch: true,
    etb: { summonCount: 2, token: { name: 'Spore Zombie', icon: '🍄', colors: ['B', 'G'], pow: 2, tgh: 2, deathtouch: true }, draw: 1 },
    desc: '6/6 Deathtouch! ETB: Summon TWO 2/2 Deathtouch Zombies & Draw 1 card!'
  },
  golgari_grave_troll: {
    id: 'golgari_grave_troll', name: 'Golgari Grave-Troll', type: 'creature', colors: ['B', 'G'],
    cost: { generic: 4, B: 1, G: 1 }, pow: 7, tgh: 7, icon: '🧌', trample: true, lifelink: true,
    etb: { draw: 1 },
    desc: '7/7 Trample, Lifelink! ETB: Draw 1 card! Massive Golgari value beater.'
  },
  vraska_blight_hydra: {
    id: 'vraska_blight_hydra', name: 'Blight-Spore Hydra', type: 'creature', colors: ['B', 'G'],
    cost: { generic: 4, B: 1, G: 2 }, pow: 9, tgh: 9, icon: '🐍', deathtouch: true, trample: true,
    etb: { draw: 1 },
    desc: '9/9 Deathtouch, Trample! ETB: Draw 1! Only 1 dmg kills each blocker — 8 tramples to Face!'
  },
  eclipse_world_eater: {
    id: 'eclipse_world_eater', name: 'Eclipse World-Eater', type: 'creature', colors: ['B', 'G'],
    cost: { generic: 5, B: 2, G: 2 }, pow: 12, tgh: 11, icon: '🌑', trample: true, lifelink: true,
    etb: { drainTeam: 4, draw: 2 },
    desc: '12/11 TRAMPLE, LIFELINK! ETB: Drain 4 Life from Enemy Team & Draw 2 cards!'
  },

  // === ☀️ WHITE (ANGELS, LIFELINK, FIRST STRIKE, VIGILANCE) ===
  savannah_cub: {
    id: 'savannah_cub', name: 'Savannah Lion Cub', type: 'creature', colors: ['W'],
    cost: { W: 1 }, pow: 2, tgh: 1, icon: '🦁', firstStrike: true,
    desc: 'First Strike! Punches early aggro.'
  },
  swords_to_petals: {
    id: 'swords_to_petals', name: 'Swords to Petals', type: 'instant', colors: ['W'],
    cost: { W: 1 }, icon: '🌸', target: 'enemy_creature',
    fx: { destroy: true, enemyHeal: 2 },
    desc: '1-Mana INSTANT! Exile target enemy creature (opponent heals 2).'
  },
  dawn_valkyrie: {
    id: 'dawn_valkyrie', name: 'Dawn Valkyrie', type: 'creature', colors: ['W'],
    cost: { generic: 1, W: 1 }, pow: 2, tgh: 2, icon: '🕊️', flying: true, lifelink: true,
    desc: 'Flying, Lifelink.'
  },
  radiant_paladin: {
    id: 'radiant_paladin', name: 'Radiant Paladin', type: 'creature', colors: ['W'],
    cost: { generic: 2, W: 1 }, pow: 3, tgh: 4, icon: '🛡️', vigilance: true, firstStrike: true,
    desc: 'Vigilance (does NOT tap to attack!), First Strike.'
  },
  blessing_of_dawn: {
    id: 'blessing_of_dawn', name: 'Hymn of Radiance', type: 'instant', colors: ['W'],
    cost: { generic: 2, W: 1 }, icon: '✨', target: 'none',
    fx: { teamTempPow: 2, teamTempTgh: 2, healTeam: 3 },
    desc: 'INSTANT! ALL friendly creatures get +2/+2 this turn & Heal +3 Team HP!'
  },
  baneslayer_angel: {
    id: 'baneslayer_angel', name: 'Baneslayer Angel', type: 'creature', colors: ['W'],
    cost: { generic: 3, W: 2 }, pow: 5, tgh: 5, icon: '👼', flying: true, firstStrike: true, lifelink: true,
    desc: '5/5 Flying, First Strike, Lifelink! Iconic Angel queen.'
  },
  sun_titan: {
    id: 'sun_titan', name: 'Sunbeam Titan', type: 'creature', colors: ['W'],
    cost: { generic: 4, W: 2 }, pow: 6, tgh: 6, icon: '☀️', vigilance: true,
    etb: { healTeam: 5, teamPermPow: 1, teamPermTgh: 1 },
    desc: '6/6 Vigilance! ETB: Heal +5 Team HP & give all allies +1/+1 permanently!'
  },
  wrath_of_velvet: {
    id: 'wrath_of_velvet', name: 'Radiant Judgment', type: 'sorcery', colors: ['W'],
    cost: { generic: 3, W: 2 }, icon: '🌟', target: 'none',
    fx: { aoeEnemyCreatures: 4, healTeam: 4 },
    desc: 'Deal 4 radiant dmg to ALL enemy creatures & Heal +4 Team HP!'
  },

  // === 💧 BLUE (FLYING, DRAW, BOUNCE, TEMPO CONTROL) ===
  cloud_sprite: {
    id: 'cloud_sprite', name: 'Cloud Faerie', type: 'creature', colors: ['U'],
    cost: { U: 1 }, pow: 1, tgh: 2, icon: '🧚', flying: true,
    desc: 'Flying. Nimble evasive scout.'
  },
  unsummon: {
    id: 'unsummon', name: 'Unsummon', type: 'instant', colors: ['U'],
    cost: { U: 1 }, icon: '🌀', target: 'enemy_creature',
    fx: { bounce: true },
    desc: '1-Mana INSTANT! Return target enemy creature to its owner’s hand!'
  },
  opt_insight: {
    id: 'opt_insight', name: 'Arcane Insight', type: 'instant', colors: ['U'],
    cost: { generic: 1, U: 1 }, icon: '📘', target: 'none',
    fx: { draw: 2 },
    desc: 'INSTANT! Draw 2 cards!'
  },
  wind_drake: {
    id: 'wind_drake', name: 'Sapphire Drake', type: 'creature', colors: ['U'],
    cost: { generic: 2, U: 1 }, pow: 3, tgh: 3, icon: '🐦', flying: true,
    desc: '3/3 Flying! Soars right over ground blockers.'
  },
  frost_tide: {
    id: 'frost_tide', name: 'Frost Tide', type: 'instant', colors: ['U'],
    cost: { generic: 2, U: 1 }, icon: '❄️', target: 'none',
    fx: { tapEnemies: 2, draw: 1 },
    desc: 'INSTANT! Tap 2 enemy creatures (cannot block!) & Draw 1 card!'
  },
  air_elemental: {
    id: 'air_elemental', name: 'Tempest Elemental', type: 'creature', colors: ['U'],
    cost: { generic: 3, U: 2 }, pow: 4, tgh: 5, icon: '🌪️', flying: true, hexproof: true,
    desc: '4/5 Flying, Hexproof (cannot be targeted by enemy spells!).'
  },
  velvet_sphinx: {
    id: 'velvet_sphinx', name: 'Sphinx of Velvet', type: 'creature', colors: ['U'],
    cost: { generic: 4, U: 2 }, pow: 5, tgh: 6, icon: '🦁', flying: true,
    etb: { draw: 2 },
    desc: '5/6 Flying! ETB: Draw 2 cards!'
  },
  tidal_kraken: {
    id: 'tidal_kraken', name: 'Tidal Kraken', type: 'creature', colors: ['U'],
    cost: { generic: 5, U: 2 }, pow: 8, tgh: 8, icon: '🐙', trample: true, hexproof: true,
    desc: '8/8 Trample, Hexproof! Untargetable ocean colossus.'
  },

  // === 💀 BLACK (DARK RITUAL, REMOVAL, DEATHTOUCH, LIFEDRAIN, DEMONS) ===
  dark_ritual: {
    id: 'dark_ritual', name: 'Dark Ritual', type: 'instant', colors: ['B'],
    cost: { B: 1 }, icon: '🕯️', target: 'none',
    fx: { addPool: { B: 3 } },
    desc: 'CLASSIC MTG! Pay 💀 → Add 💀💀💀 (+3 Black Mana) to your pool right now!'
  },
  typhoid_rat: {
    id: 'typhoid_rat', name: 'Venom Kitty', type: 'creature', colors: ['B'],
    cost: { B: 1 }, pow: 1, tgh: 1, icon: '🐈‍⬛', deathtouch: true,
    desc: 'Deathtouch! Trades with ANY giant creature!'
  },
  doom_blade: {
    id: 'doom_blade', name: 'Doom Blade', type: 'instant', colors: ['B'],
    cost: { generic: 1, B: 1 }, icon: '🗡️', target: 'enemy_creature',
    fx: { destroy: true },
    desc: '2-Mana INSTANT! Destroy target enemy creature!'
  },
  vampire_nighthawk: {
    id: 'vampire_nighthawk', name: 'Vampire Nighthawk', type: 'creature', colors: ['B'],
    cost: { generic: 1, B: 2 }, pow: 2, tgh: 3, icon: '🦇', flying: true, deathtouch: true, lifelink: true,
    desc: 'Flying, Deathtouch, Lifelink! The ultimate 3-drop.'
  },
  soul_drain: {
    id: 'soul_drain', name: 'Tendrils of Velvet', type: 'sorcery', colors: ['B'],
    cost: { generic: 2, B: 2 }, icon: '💜', target: 'enemy_any',
    fx: { dmg: 4, healTeam: 4 },
    desc: 'Deal 4 dmg to any creature or Enemy Team & Heal +4 Team HP!'
  },
  abyssal_demon: {
    id: 'abyssal_demon', name: 'Abyssal Dread-Demon', type: 'creature', colors: ['B'],
    cost: { generic: 3, B: 2 }, pow: 6, tgh: 6, icon: '😈', flying: true, trample: true,
    desc: '6/6 Flying, Trample! Terrifying aerial finisher.'
  },
  grisel_chibi: {
    id: 'grisel_chibi', name: 'Lord Grisel-Chibi', type: 'creature', colors: ['B'],
    cost: { generic: 5, B: 2 }, pow: 7, tgh: 7, icon: '👑', flying: true, lifelink: true,
    etb: { draw: 2 },
    desc: '7/7 Flying, Lifelink! ETB: Draw 2 cards!'
  },

  // === 🔥 RED (LIGHTNING BOLT, HASTE, BURN, DRAGONS) ===
  swift_monk: {
    id: 'swift_monk', name: 'Velvet Swiftspear', type: 'creature', colors: ['R'],
    cost: { R: 1 }, pow: 2, tgh: 2, icon: '⚡', haste: true,
    desc: '1-Mana 2/2 Haste! Strikes immediately on Turn 1!'
  },
  lightning_bolt: {
    id: 'lightning_bolt', name: 'Lightning Bolt', type: 'instant', colors: ['R'],
    cost: { R: 1 }, icon: '🔥', target: 'enemy_any',
    fx: { dmg: 3 },
    desc: '1-Mana INSTANT! Deal 3 Lightning damage to ANY creature or Enemy Team!'
  },
  pyroclasm: {
    id: 'pyroclasm', name: 'Pyroclasm Wave', type: 'sorcery', colors: ['R'],
    cost: { generic: 1, R: 1 }, icon: '🌋', target: 'none',
    fx: { aoeEnemyCreatures: 2 },
    desc: 'Deal 2 Fire damage to ALL enemy creatures!'
  },
  ember_striker: {
    id: 'ember_striker', name: 'Crimson Berserker', type: 'creature', colors: ['R'],
    cost: { generic: 1, R: 1 }, pow: 3, tgh: 2, icon: '🪓', haste: true, firstStrike: true,
    desc: '3/2 Haste, First Strike!'
  },
  embercleave_strike: {
    id: 'embercleave_strike', name: 'Embercleave Flash', type: 'instant', colors: ['R'],
    cost: { generic: 1, R: 1 }, icon: '⚔️', target: 'ally_creature',
    fx: { tempPow: 3, tempTgh: 1, grantFirstStrike: true, grantTrample: true },
    desc: 'INSTANT! Target ally gets +3/+1, First Strike & Trample this turn!'
  },
  shivan_dragon: {
    id: 'shivan_dragon', name: 'Shivan Dragon', type: 'creature', colors: ['R'],
    cost: { generic: 3, R: 2 }, pow: 5, tgh: 5, icon: '🐲', flying: true, haste: true,
    desc: '5/5 Flying, Haste! Classic Magic dragon legend.'
  },
  inferno_titan: {
    id: 'inferno_titan', name: 'Inferno Titan', type: 'creature', colors: ['R'],
    cost: { generic: 4, R: 2 }, pow: 6, tgh: 6, icon: '☄️', trample: true,
    etb: { dmgRandomEnemy: 3, faceDmg: 2 },
    desc: '6/6 Trample! ETB: Deal 3 dmg to a foe & 2 Fire dmg to Enemy Team!'
  },
  fireball_nova: {
    id: 'fireball_nova', name: 'Velvet Fireball', type: 'sorcery', colors: ['R'],
    cost: { generic: 3, R: 2 }, icon: '💥', target: 'enemy_any',
    fx: { dmg: 6 },
    desc: 'Deal 6 massive Fire damage to ANY target!'
  },

  // =========================================================================
  // 👑🌲 FREDER SERIC SIGNATURE DECK (ALL 27 REQUESTED MTG CARDS!)
  // =========================================================================
  up_the_beanstalk: {
    id: 'up_the_beanstalk', name: 'Up the Beanstalk', type: 'sorcery', colors: ['G'],
    cost: { generic: 1, G: 1 }, icon: '🌱', target: 'none',
    fx: { draw: 1, addBeanstalk: 1 },
    desc: 'WOE 195! Draw 1 card & permanently activate Beanstalk: every 5+ MV spell you cast draws +1 extra card!'
  },
  innkeepers_talent: {
    id: 'innkeepers_talent', name: "Innkeeper's Talent", type: 'sorcery', colors: ['G'],
    cost: { generic: 1, G: 1 }, icon: '🏡', target: 'none',
    fx: { innkeeperTalent: 1, teamPermPow: 1, teamPermTgh: 1 },
    desc: 'Class Enchantment! Put +1/+1 counters on ALL allies, give strongest ally Hexproof & double counter synergy!'
  },
  the_mind_stone: {
    id: 'the_mind_stone', name: 'The Mind Stone', type: 'sorcery', colors: ['G'],
    cost: { generic: 2 }, icon: '💎', target: 'none',
    fx: { rampLand: 'GW', rampCount: 1, tapped: false, draw: 1 },
    desc: '2-Mana Artifact Rock! Put an untapped Selesnya Mana Source into play & Draw 1 card!'
  },
  the_irencrag: {
    id: 'the_irencrag', name: 'The Irencrag', type: 'creature', colors: ['G'],
    cost: { generic: 2 }, pow: 0, tgh: 3, icon: '🗡️', manaTap: ['G', 'W', 'R'],
    etb: { buffStrongestAlly: 3 },
    desc: 'Legendary Mana Rock! Tap for 🌲/☀️/🔥 Mana. ETB: Equip & empower your strongest ally +3/+3!'
  },
  clifftop_lookout: {
    id: 'clifftop_lookout', name: 'Clifftop Lookout', type: 'creature', colors: ['G'],
    cost: { generic: 2, G: 1 }, pow: 1, tgh: 2, icon: '🐸', reach: true,
    etb: { rampLand: 'GW', rampCount: 1, tapped: true },
    desc: 'BLB 168 · 1/2 Reach Frog Scout! ETB: Reveal & put a Selesnya Land onto the battlefield tapped!'
  },
  haunted_screen: {
    id: 'haunted_screen', name: 'Haunted Screen', type: 'creature', colors: ['W', 'G'],
    cost: { generic: 3 }, pow: 1, tgh: 3, icon: '🪞', vigilance: true, manaTap: ['W', 'G', 'B', 'R'],
    etb: { rampLand: 'GW', rampCount: 1, tapped: true },
    desc: 'Artifact Mana Engine! Tap for ☀️/🌲/💀/🔥 Mana & ETB ramps a Selesnya Land!'
  },
  split_up: {
    id: 'split_up', name: 'Split Up', type: 'sorcery', colors: ['W'],
    cost: { generic: 1, W: 2 }, icon: '⚡', target: 'none',
    fx: { splitUp: true },
    desc: 'Destroy ALL tapped enemy creatures (or all enemy creatures with power ≤ 4 if none are tapped)!'
  },
  buried_in_the_garden: {
    id: 'buried_in_the_garden', name: 'Buried in the Garden', type: 'sorcery', colors: ['G', 'W'],
    cost: { generic: 2, G: 1, W: 1 }, icon: '🌺', target: 'enemy_creature',
    fx: { destroy: true, rampLand: 'GW', rampCount: 1, tapped: false },
    desc: 'Exile target enemy creature AND ramp an untapped Selesnya Mana Land!'
  },
  sunfall: {
    id: 'sunfall', name: 'Sunfall', type: 'sorcery', colors: ['W'],
    cost: { generic: 3, W: 2 }, icon: '☀️', target: 'none',
    fx: { exileAllEnemiesIncubate: true },
    desc: 'MOM 40! Exile ALL enemy creatures & Incubate a colossal X/X Phyrexian Titan (X = exiled + 3)!'
  },
  starfall_invocation: {
    id: 'starfall_invocation', name: 'Starfall Invocation', type: 'sorcery', colors: ['W'],
    cost: { generic: 3, W: 2 }, icon: '🌠', target: 'none',
    fx: { starfallInvoke: true, draw: 1 },
    desc: 'Destroy ALL enemy creatures, Draw 1 & reanimate a 6/6 Flying Lifelink Starfall Titan!'
  },
  overlord_hauntwoods: {
    id: 'overlord_hauntwoods', name: 'Overlord of the Hauntwoods', type: 'creature', colors: ['G'],
    cost: { generic: 3, G: 2 }, pow: 6, tgh: 5, icon: '🌲', trample: true,
    etb: { rampLand: 'EVERYWHERE', rampCount: 1, tapped: false, draw: 1 },
    desc: 'DSK 194 · 6/5 Trample Avatar! ETB: Create an untapped 🌌 Everywhere Land (taps for ANY color!) & Draw 1!'
  },
  elesh_norn_mother: {
    id: 'elesh_norn_mother', name: 'Elesh Norn, Mother of Machines', type: 'creature', colors: ['W'],
    cost: { generic: 4, W: 1 }, pow: 4, tgh: 7, icon: '👑', vigilance: true, doublesEtb: true,
    etb: { healTeam: 4 },
    desc: '4/7 Vigilance! DOUBLES all your team’s ETB triggers while on the battlefield! ETB: Heal +4 Team Life!'
  },
  roxanne_starfall_savant: {
    id: 'roxanne_starfall_savant', name: 'Roxanne, Starfall Savant', type: 'creature', colors: ['R', 'G'],
    cost: { generic: 3, R: 1, G: 1 }, pow: 4, tgh: 3, icon: '☄️', haste: true, manaTap: ['R', 'G'],
    etb: { dmgRandomEnemy: 2, faceDmg: 2, rampLand: 'RG', rampCount: 1, tapped: false },
    desc: '4/3 Haste Cat Druid! ETB: Create a Meteorite (2 dmg to foe + 2 Face + untapped 🔥/🌲 Land!)'
  },
  vivien_reid: {
    id: 'vivien_reid', name: 'Vivien Reid', type: 'creature', colors: ['G'],
    cost: { generic: 3, G: 2 }, pow: 4, tgh: 5, icon: '🏹', reach: true,
    etb: { draw: 2, dmgRandomEnemy: 4, teamPermPow: 1, teamPermTgh: 1 },
    desc: '4/5 Reach Ranger-Walker! ETB: Draw 2 cards, snipe a foe for 4 & give all allies +1/+1 permanently!'
  },
  railway_brawler: {
    id: 'railway_brawler', name: 'Railway Brawler', type: 'creature', colors: ['G'],
    cost: { generic: 3, G: 2 }, pow: 5, tgh: 5, icon: '🦏', reach: true, trample: true,
    etb: { buffStrongestAlly: 4 },
    desc: '5/5 Reach, Trample Rhino! ETB: Empower your strongest ally with +4/+4 permanent counters!'
  },
  defiler_of_vigor: {
    id: 'defiler_of_vigor', name: 'Defiler of Vigor', type: 'creature', colors: ['G'],
    cost: { generic: 3, G: 2 }, pow: 6, tgh: 6, icon: '🐍', trample: true, defilerAura: true,
    etb: { teamPermPow: 1, teamPermTgh: 1 },
    desc: '6/6 Trample Phyrexian Wurm! ETB & whenever you cast a 🌲 Green spell, ALL allies get +1/+1 permanently!'
  },
  chimil_inner_sun: {
    id: 'chimil_inner_sun', name: 'Chimil, The Inner Sun', type: 'sorcery', colors: ['G', 'W'],
    cost: { generic: 6 }, icon: '🌞', target: 'none',
    fx: { draw: 2, summonToken: { name: 'Inner Sun Construct', pow: 5, tgh: 5, icon: '🌞', vigilance: true, trample: true }, teamPermPow: 1, teamPermTgh: 1 },
    desc: '6-Mana Legendary Sun! Discover 5: Draw 2 cards, summon a 5/5 Vigilance Trample Construct & +1/+1 ALL allies!'
  },
  lumra_bellow_woods: {
    id: 'lumra_bellow_woods', name: 'Lumra, Bellow of the Woods', type: 'creature', colors: ['G'],
    cost: { generic: 4, G: 2 }, pow: 7, tgh: 7, icon: '🐻', vigilance: true, reach: true, powEqLands: true,
    etb: { rampLand: 'GW', rampCount: 2, tapped: true },
    desc: 'Vigilance, Reach! Power & Toughness equal your Team’s Lands (min 7/7)! ETB: Put TWO Selesnya Lands into play!'
  },
  stormkeld_vanguard: {
    id: 'stormkeld_vanguard', name: 'Stormkeld Vanguard', type: 'creature', colors: ['G'],
    cost: { generic: 4, G: 2 }, pow: 6, tgh: 7, icon: '🛡️', reach: true, trample: true,
    etb: { dmgRandomEnemy: 5, draw: 1 },
    desc: '6/7 Reach, Trample Giant! ETB (Bear Down): Smash an enemy creature for 5 dmg & Draw 1 card!'
  },
  nissa_ascended_animist: {
    id: 'nissa_ascended_animist', name: 'Nissa, Ascended Animist', type: 'creature', colors: ['G'],
    cost: { generic: 5, G: 2 }, pow: 5, tgh: 5, icon: '🧝‍♀️', vigilance: true, trample: true,
    etb: { overrunByLands: true },
    desc: 'ONE 175! ETB: Summon an X/X Phyrexian Horror (= your Lands!) & give ALL allies +4/+4 & Trample this turn!'
  },
  vaultborn_tyrant: {
    id: 'vaultborn_tyrant', name: 'Vaultborn Tyrant', type: 'creature', colors: ['G'],
    cost: { generic: 5, G: 2 }, pow: 6, tgh: 6, icon: '🦖', trample: true, vaultbornTrigger: true,
    etb: { healTeam: 3, draw: 1 },
    dies: { rebornToken: { name: 'Vaultborn Echo', pow: 6, tgh: 6, icon: '🤖', trample: true } },
    desc: '6/6 Trample Dino! ETB & whenever any 4+ power ally enters: Heal +3 & Draw 1! Dies: Reborn as 6/6 Artifact Dino!'
  },
  tyrranax_rex: {
    id: 'tyrranax_rex', name: 'Tyrranax Rex', type: 'creature', colors: ['G'],
    cost: { generic: 4, G: 3 }, pow: 8, tgh: 8, icon: '🦕', trample: true, haste: true, hexproof: true,
    etb: { faceDmg: 4 },
    desc: '8/8 TRAMPLE, HASTE, HEXPROOF (Ward 4)! Toxic 4: ETB deals 4 Toxic dmg straight to Enemy Team!'
  },
  web_life_destiny: {
    id: 'web_life_destiny', name: 'Web of Life and Destiny', type: 'sorcery', colors: ['G'],
    cost: { generic: 6, G: 2 }, icon: '🕸️', target: 'none',
    fx: { webOfLifeCheat: true, draw: 2 },
    desc: 'Convoke Payoff! Put the BIGGEST creature from your hand or deck straight onto the battlefield FREE + Draw 2!'
  },
  skullspore_nexus: {
    id: 'skullspore_nexus', name: 'The Skullspore Nexus', type: 'sorcery', colors: ['G'],
    cost: { generic: 6, G: 2 }, icon: '🍄', target: 'none',
    fx: { doubleBiggestPow: true, summonToken: { name: 'Fungus Dinosaur', pow: 8, tgh: 8, icon: '🦖', trample: true } },
    desc: 'DOUBLE your biggest creature’s Power & summon an 8/8 Trample Fungus Dinosaur!'
  },

  // === 🔥🏛️💀⚡⚔️🌀👑🌋🌊 ICONIC MTG CONSTRUCTED ARCHETYPE STAPLES ===
  monastery_swiftspear: {
    id: 'monastery_swiftspear', name: 'Monastery Swiftspear', type: 'creature', colors: ['R'],
    cost: { R: 1 }, pow: 2, tgh: 2, icon: '🔥', haste: true,
    desc: '1-Mana 2/2 Haste Prowess Monk! Explosive Red Deck Wins Turn-1 threat.'
  },
  goblin_guide: {
    id: 'goblin_guide', name: 'Goblin Guide', type: 'creature', colors: ['R'],
    cost: { R: 1 }, pow: 2, tgh: 2, icon: '👺', haste: true,
    etb: { faceDmg: 1 },
    desc: '2/2 Haste Burn legend! ETB deals 1 immediate damage to Enemy Team.'
  },
  lava_spike: {
    id: 'lava_spike', name: 'Lava Spike', type: 'sorcery', colors: ['R'],
    cost: { R: 1 }, icon: '🌋', target: 'none',
    fx: { faceDmg: 4 },
    desc: '1-Mana Burn Classic! Deal 4 fiery damage straight to Enemy Team!'
  },
  eidolon_revel: {
    id: 'eidolon_revel', name: 'Eidolon of the Great Revel', type: 'creature', colors: ['R'],
    cost: { R: 2 }, pow: 3, tgh: 2, icon: '🔥', haste: true,
    etb: { faceDmg: 2 },
    desc: '3/2 Haste Burn Spirit! ETB blasts Enemy Team for 2 dmg!'
  },
  searing_blaze: {
    id: 'searing_blaze', name: 'Searing Blaze', type: 'instant', colors: ['R'],
    cost: { R: 2 }, icon: '💥', target: 'enemy_creature',
    fx: { dmg: 3, faceDmg: 3 },
    desc: 'INSTANT! Landfall Burn: Deal 3 dmg to target creature AND 3 to Enemy Team!'
  },
  chandra_torch: {
    id: 'chandra_torch', name: 'Chandra, Torch of Defiance', type: 'creature', colors: ['R'],
    cost: { generic: 2, R: 2 }, pow: 4, tgh: 4, icon: '🔥', haste: true,
    etb: { faceDmg: 3, draw: 1, dmgRandomEnemy: 4 },
    desc: '4/4 Planeswalker! ETB: 3 Face dmg, 4 dmg to a foe & Draw 1!'
  },
  hazoret_fervent: {
    id: 'hazoret_fervent', name: 'Hazoret the Fervent', type: 'creature', colors: ['R'],
    cost: { generic: 3, R: 1 }, pow: 5, tgh: 4, icon: '🐺', haste: true, firstStrike: true,
    etb: { faceDmg: 2 },
    desc: '5/4 Haste, First Strike God! ETB deals 2 dmg to Enemy Team!'
  },
  counterspell_u: {
    id: 'counterspell_u', name: 'Counterspell', type: 'instant', colors: ['U'],
    cost: { U: 2 }, icon: '🌀', target: 'enemy_creature',
    fx: { bounce: true, draw: 1, healTeam: 2 },
    desc: 'INSTANT! Classic Blue tempo disruption: Bounce an enemy threat, Draw 1 & +2 Life!'
  },
  absorb_uw: {
    id: 'absorb_uw', name: 'Absorb', type: 'instant', colors: ['W', 'U'],
    cost: { W: 1, U: 2 }, icon: '🏛️', target: 'enemy_creature',
    fx: { destroy: true, healTeam: 4, draw: 1 },
    desc: 'INSTANT Azorius Counter-Removal! Exile threat, Heal +4 Life & Draw 1!'
  },
  supreme_verdict: {
    id: 'supreme_verdict', name: 'Supreme Verdict', type: 'sorcery', colors: ['W', 'U'],
    cost: { generic: 1, W: 2, U: 1 }, icon: '⚖️', target: 'none',
    fx: { aoeEnemy: 99, draw: 1 },
    desc: 'Uncounterable Azorius Sweeper! Destroy ALL enemy creatures & Draw 1!'
  },
  teferi_dominaria: {
    id: 'teferi_dominaria', name: 'Teferi, Hero of Dominaria', type: 'creature', colors: ['W', 'U'],
    cost: { generic: 3, W: 1, U: 1 }, pow: 4, tgh: 6, icon: '⏳', vigilance: true, hexproof: true,
    etb: { draw: 2, healTeam: 4 },
    desc: '4/6 Vigilance, Hexproof Planeswalker! ETB: Draw 2 cards & Heal +4 Life!'
  },
  dream_trawler: {
    id: 'dream_trawler', name: 'Dream Trawler', type: 'creature', colors: ['W', 'U'],
    cost: { generic: 2, W: 2, U: 2 }, pow: 5, tgh: 5, icon: '🦅', flying: true, lifelink: true, hexproof: true,
    etb: { draw: 2 },
    desc: '5/5 Flying, Lifelink, Hexproof Control Finisher! ETB: Draw 2 cards!'
  },
  shark_typhoon: {
    id: 'shark_typhoon', name: 'Shark Typhoon', type: 'instant', colors: ['U'],
    cost: { generic: 3, U: 2 }, icon: '🦈', target: 'none',
    fx: { draw: 1, summonToken: { name: 'Flying Shark', pow: 5, tgh: 5, icon: '🦈', colors: ['U'], flying: true } },
    desc: 'INSTANT! Create a 5/5 Flying Shark token & Draw 1 card!'
  },
  steel_leaf_champ: {
    id: 'steel_leaf_champ', name: 'Steel Leaf Champion', type: 'creature', colors: ['G'],
    cost: { G: 3 }, pow: 5, tgh: 4, icon: '🧝', trample: true,
    desc: 'Iconic 3-Mana 5/4 Trample Mono-Green Stompy beater!'
  },
  the_great_henge: {
    id: 'the_great_henge', name: 'The Great Henge', type: 'sorcery', colors: ['G'],
    cost: { generic: 3, G: 2 }, icon: '🌿', target: 'none',
    fx: { rampLand: 'G', rampCount: 1, tapped: false, healTeam: 4, draw: 2, teamPermPow: 1, teamPermTgh: 1 },
    desc: 'LEGENDARY ARTIFACT! +1 Untapped Forest, +4 Life, Draw 2 & +1/+1 to ALL allies!'
  },
  ghalta_primal: {
    id: 'ghalta_primal', name: 'Ghalta, Primal Hunger', type: 'creature', colors: ['G'],
    cost: { generic: 5, G: 2 }, pow: 12, tgh: 12, icon: '🦖', trample: true,
    desc: '12/12 TRAMPLE ELDER DINOSAUR! Peak Mono-Green Stompy payoff!'
  },
  fatal_push: {
    id: 'fatal_push', name: 'Fatal Push', type: 'instant', colors: ['B'],
    cost: { B: 1 }, icon: '💀', target: 'enemy_creature',
    fx: { destroy: true },
    desc: '1-Mana INSTANT Black Staple! Revolt: Destroy target enemy creature cleanly!'
  },
  tarmogoyf: {
    id: 'tarmogoyf', name: 'Tarmogoyf', type: 'creature', colors: ['G'],
    cost: { generic: 1, G: 1 }, pow: 4, tgh: 5, icon: '👹',
    desc: 'Iconic 2-Mana 4/5 Modern Lhurgoyf value powerhouse!'
  },
  liliana_veil: {
    id: 'liliana_veil', name: 'Liliana of the Veil', type: 'creature', colors: ['B'],
    cost: { generic: 1, B: 2 }, pow: 3, tgh: 4, icon: '🖤', deathtouch: true,
    etb: { dmgRandomEnemy: 5, drainTeam: 2 },
    desc: '3/4 Deathtouch Planeswalker! ETB: Edict-strike an enemy for 5 & Drain 2 Life!'
  },
  sheoldred_apoc: {
    id: 'sheoldred_apoc', name: 'Sheoldred, the Apocalypse', type: 'creature', colors: ['B'],
    cost: { generic: 2, B: 2 }, pow: 4, tgh: 5, icon: '🕷️', deathtouch: true, lifelink: true,
    etb: { drainTeam: 4, draw: 1 },
    desc: '4/5 Deathtouch, Lifelink Praetor! ETB: Drain 4 Team Life & Draw 1!'
  },
  animate_dead: {
    id: 'animate_dead', name: 'Animate Dead', type: 'sorcery', colors: ['B'],
    cost: { generic: 1, B: 1 }, icon: '⚰️', target: 'none',
    fx: { reanimateBig: true },
    desc: '2-Mana REANIMATOR! Pull your biggest Monster straight onto the battlefield!'
  },
  archon_cruelty: {
    id: 'archon_cruelty', name: 'Archon of Cruelty', type: 'creature', colors: ['B'],
    cost: { generic: 5, B: 2 }, pow: 6, tgh: 6, icon: '🦇', flying: true, lifelink: true,
    etb: { dmgRandomEnemy: 6, drainTeam: 4, draw: 1 },
    desc: '6/6 Flying, Lifelink Reanimator King! ETB: Edict 6 dmg, Drain 4 & Draw 1!'
  },
  delver_secrets: {
    id: 'delver_secrets', name: 'Delver of Secrets', type: 'creature', colors: ['U'],
    cost: { U: 1 }, pow: 3, tgh: 2, icon: '🪰', flying: true,
    desc: '1-Mana 3/2 Flying Insectile Aberration! Izzet Tempo classic!'
  },
  expressive_iter: {
    id: 'expressive_iter', name: 'Expressive Iteration', type: 'sorcery', colors: ['U', 'R'],
    cost: { U: 1, R: 1 }, icon: '✨', target: 'none',
    fx: { draw: 2, faceDmg: 1 },
    desc: '2-Mana Izzet Card-Advantage King! Draw 2 cards & deal 1 spark dmg!'
  },
  arclight_phoenix: {
    id: 'arclight_phoenix', name: 'Arclight Phoenix', type: 'creature', colors: ['R'],
    cost: { generic: 2, R: 1 }, pow: 4, tgh: 3, icon: '🔥', flying: true, haste: true,
    etb: { faceDmg: 2 },
    desc: '4/3 Flying, Haste Izzet Phoenix! ETB scorches Enemy Team for 2!'
  },
  niv_mizzet_parun: {
    id: 'niv_mizzet_parun', name: 'Niv-Mizzet, Parun', type: 'creature', colors: ['U', 'R'],
    cost: { generic: 2, U: 2, R: 2 }, pow: 5, tgh: 5, icon: '🐉', flying: true,
    etb: { draw: 3, faceDmg: 3, dmgRandomEnemy: 3 },
    desc: '5/5 Flying Dragon Wizard! ETB: Draw 3, 3 Face dmg & 3 dmg to a foe!'
  },
  time_warp_u: {
    id: 'time_warp_u', name: 'Time Warp', type: 'sorcery', colors: ['U'],
    cost: { generic: 3, U: 2 }, icon: '⏳', target: 'none',
    fx: { draw: 2, teamTempPow: 2, teamTempTgh: 2, untapAllAllies: true },
    desc: 'Chrono Surge! Draw 2, untap ALL allies & empower team +2/+2!'
  },
  esper_sentinel: {
    id: 'esper_sentinel', name: 'Esper Sentinel', type: 'creature', colors: ['W'],
    cost: { W: 1 }, pow: 1, tgh: 2, icon: '🤖', vigilance: true,
    etb: { draw: 1 },
    desc: '1-Mana Vigilance Tax Artifact! ETB: Draw 1 card!'
  },
  lightning_helix: {
    id: 'lightning_helix', name: 'Lightning Helix', type: 'instant', colors: ['R', 'W'],
    cost: { R: 1, W: 1 }, icon: '⚡', target: 'enemy_any',
    fx: { dmg: 3, healTeam: 3 },
    desc: 'INSTANT Boros Iconic Burn! Deal 3 dmg to ANY target & Heal +3 Team Life!'
  },
  boros_charm: {
    id: 'boros_charm', name: 'Boros Charm', type: 'instant', colors: ['R', 'W'],
    cost: { R: 1, W: 1 }, icon: '⚔️', target: 'none',
    fx: { faceDmg: 4, teamTempPow: 2, teamTempTgh: 1 },
    desc: 'INSTANT! Deal 4 dmg to Enemy Team & give ALL allies +2/+1!'
  },
  adeline_cathar: {
    id: 'adeline_cathar', name: 'Adeline, Resplendent Cathar', type: 'creature', colors: ['W'],
    cost: { generic: 1, W: 2 }, pow: 4, tgh: 4, icon: '⚔️', vigilance: true,
    etb: { summonCount: 2, token: { name: 'Cathar Human', icon: '🛡️', colors: ['W'], pow: 2, tgh: 2, haste: true } },
    desc: '4/4 Vigilance! ETB: Summon TWO 2/2 Haste Cathar Humans!'
  },
  winota_joiner: {
    id: 'winota_joiner', name: 'Winota, Joiner of Forces', type: 'creature', colors: ['R', 'W'],
    cost: { generic: 2, R: 1, W: 1 }, pow: 4, tgh: 4, icon: '👑', haste: true,
    etb: { summonCount: 2, token: { name: 'Boros Blade', icon: '⚔️', colors: ['R', 'W'], pow: 3, tgh: 2, firstStrike: true, haste: true } },
    desc: '4/4 Haste! ETB: Deploy TWO 3/2 First-Strike Haste Boros Warriors!'
  },
  aurelia_warleader: {
    id: 'aurelia_warleader', name: 'Aurelia, the Warleader', type: 'creature', colors: ['R', 'W'],
    cost: { generic: 2, R: 2, W: 2 }, pow: 5, tgh: 5, icon: '👼', flying: true, vigilance: true, haste: true,
    etb: { teamTempPow: 3, teamTempTgh: 2, grantTeamTrample: true },
    desc: '5/5 Flying, Vigilance, Haste Angel! ETB: Extra Combat rally (+3/+2 & Trample)!'
  },
  ruin_crab: {
    id: 'ruin_crab', name: 'Ruin Crab', type: 'creature', colors: ['U'],
    cost: { U: 1 }, pow: 0, tgh: 4, icon: '🦀',
    etb: { millEnemy: 4 },
    desc: '0/4 Mill Wall! ETB: Mill 4 cards from Enemy Deck (psychic dmg if low)!'
  },
  maddening_cacophony: {
    id: 'maddening_cacophony', name: 'Maddening Cacophony', type: 'sorcery', colors: ['U'],
    cost: { generic: 1, U: 1 }, icon: '🌀', target: 'none',
    fx: { millEnemy: 6, draw: 1 },
    desc: 'Dimir Mill Core! Mill 6 cards from Enemy Deck & Draw 1!'
  },
  archive_trap: {
    id: 'archive_trap', name: 'Archive Trap', type: 'instant', colors: ['U'],
    cost: { generic: 2, U: 1 }, icon: '📚', target: 'none',
    fx: { millEnemy: 8, faceDmg: 2 },
    desc: 'INSTANT Mill Trap! Mill 8 cards from Enemy Deck & deal 2 psychic dmg!'
  },
  drown_in_loch: {
    id: 'drown_in_loch', name: 'Drown in the Loch', type: 'instant', colors: ['U', 'B'],
    cost: { U: 1, B: 1 }, icon: '🌊', target: 'enemy_creature',
    fx: { destroy: true, millEnemy: 3 },
    desc: 'INSTANT Dimir Staple! Destroy target enemy creature & Mill 3 cards!'
  },
  scarab_god: {
    id: 'scarab_god', name: 'The Scarab God', type: 'creature', colors: ['U', 'B'],
    cost: { generic: 3, U: 1, B: 1 }, pow: 5, tgh: 5, icon: '🪲',
    etb: { drainTeam: 3, summonCount: 1, token: { name: 'Eternalized 4/4', icon: '🧟', colors: ['U', 'B'], pow: 4, tgh: 4 } },
    desc: '5/5 Dimir God! ETB: Drain 3 Life & Eternalize a 4/4 Zombie!'
  },
  breach_multiverse: {
    id: 'breach_multiverse', name: 'Breach the Multiverse', type: 'sorcery', colors: ['B'],
    cost: { generic: 5, B: 2 }, icon: '🌌', target: 'none',
    fx: { millEnemy: 8, reanimateBig: true, draw: 2 },
    desc: 'MILL 8, REANIMATE your biggest Creature & Draw 2 cards!'
  },
  raffine_seer: {
    id: 'raffine_seer', name: 'Raffine, Scheming Seer', type: 'creature', colors: ['W', 'U', 'B'],
    cost: { W: 1, U: 1, B: 1 }, pow: 2, tgh: 4, icon: '👑', flying: true,
    etb: { draw: 2, teamPermPow: 1, teamPermTgh: 1 },
    desc: '3-Color Esper Legend! Flying. ETB: Connive — Draw 2 & +1/+1 to allies!'
  },
  void_rend: {
    id: 'void_rend', name: 'Void Rend', type: 'instant', colors: ['W', 'U', 'B'],
    cost: { W: 1, U: 1, B: 1 }, icon: '⚡', target: 'enemy_creature',
    fx: { destroy: true, draw: 1 },
    desc: 'Uncounterable Esper Instant! Destroy any enemy threat & Draw 1!'
  },
  atraxa_unifier: {
    id: 'atraxa_unifier', name: 'Atraxa, Grand Unifier', type: 'creature', colors: ['W', 'U', 'B'],
    cost: { generic: 4, W: 1, U: 1, B: 1 }, pow: 7, tgh: 7, icon: '👼', flying: true, vigilance: true, deathtouch: true, lifelink: true,
    etb: { draw: 4 },
    desc: '7/7 Flying, Vigilance, Deathtouch, Lifelink! ETB: Draw FOUR cards!'
  },
  bloodbraid_elf: {
    id: 'bloodbraid_elf', name: 'Bloodbraid Elf', type: 'creature', colors: ['R', 'G'],
    cost: { generic: 2, R: 1, G: 1 }, pow: 3, tgh: 2, icon: '🧝', haste: true,
    etb: { draw: 1, faceDmg: 3 },
    desc: '3/2 Haste Cascade Legend! ETB: Cascade Bolt (3 Face dmg) & Draw 1!'
  },
  terror_peaks: {
    id: 'terror_peaks', name: 'Terror of the Peaks', type: 'creature', colors: ['R'],
    cost: { generic: 3, R: 2 }, pow: 5, tgh: 4, icon: '🐉', flying: true,
    etb: { dmgRandomEnemy: 5, faceDmg: 3 },
    desc: '5/4 Flying Dragon! ETB: Blast a foe for 5 & Enemy Team for 3!'
  },
  omnath_rage: {
    id: 'omnath_rage', name: 'Omnath, Locus of Rage', type: 'creature', colors: ['R', 'G'],
    cost: { generic: 4, R: 1, G: 2 }, pow: 6, tgh: 6, icon: '🌋', trample: true,
    etb: { rampLand: 'G', rampCount: 1, summonCount: 2, token: { name: 'Angry Elemental', icon: '🔥', colors: ['R', 'G'], pow: 5, tgh: 5, trample: true } },
    desc: '6/6 Trample Landfall Boss! ETB: Ramp 1 Forest & summon TWO 5/5 Trample Elementals!'
  },
  etali_primal: {
    id: 'etali_primal', name: 'Etali, Primal Conqueror', type: 'creature', colors: ['R', 'G'],
    cost: { generic: 5, R: 1, G: 1 }, pow: 7, tgh: 7, icon: '🦖', trample: true, haste: true,
    etb: { draw: 2, webOfLifeCheat: true },
    desc: '7/7 Trample, Haste Elder Dino! ETB: Cheat a free Monster onto the board & Draw 2!'
  },
  growth_spiral: {
    id: 'growth_spiral', name: 'Growth Spiral', type: 'instant', colors: ['G', 'U'],
    cost: { G: 1, U: 1 }, icon: '🌀', target: 'none',
    fx: { rampLand: 'G', rampCount: 1, tapped: false, draw: 1 },
    desc: 'INSTANT Simic Ramp Staple! Put an untapped Forest into play & Draw 1!'
  },
  uro_titan: {
    id: 'uro_titan', name: 'Uro, Titan of Nature’s Wrath', type: 'creature', colors: ['G', 'U'],
    cost: { generic: 1, G: 1, U: 1 }, pow: 6, tgh: 6, icon: '🌊', trample: true,
    etb: { rampLand: 'G', rampCount: 1, healTeam: 3, draw: 1 },
    desc: '6/6 Trample Simic Titan! ETB: Ramp 1 Land, +3 Life & Draw 1!'
  },
  hydroid_krasis: {
    id: 'hydroid_krasis', name: 'Hydroid Krasis', type: 'creature', colors: ['G', 'U'],
    cost: { generic: 3, G: 1, U: 1 }, pow: 5, tgh: 5, icon: '🐙', flying: true, trample: true,
    etb: { draw: 3, healTeam: 4 },
    desc: '5/5 Flying, Trample Jellyfish Hydra! ETB: Draw 3 & Heal +4 Team Life!'
  },
  koma_serpent: {
    id: 'koma_serpent', name: 'Koma, Cosmos Serpent', type: 'creature', colors: ['G', 'U'],
    cost: { generic: 3, G: 2, U: 2 }, pow: 6, tgh: 6, icon: '🐍', hexproof: true, trample: true,
    etb: { summonCount: 2, token: { name: 'Koma Coil', icon: '🐍', colors: ['G', 'U'], pow: 3, tgh: 3 } },
    desc: '6/6 Hexproof, Trample Cosmos Serpent! ETB: Create TWO 3/3 Koma Coils!'
  },
  cyclonic_rift: {
    id: 'cyclonic_rift', name: 'Cyclonic Rift', type: 'instant', colors: ['U'],
    cost: { generic: 4, U: 2 }, icon: '🌪️', target: 'none',
    fx: { bounceAllEnemy: true, draw: 1 },
    desc: 'OVERLOADED INSTANT! Bounce ALL enemy creatures back to their hands & Draw 1!'
  }
};

// =========================================================================
// 3. MTG COLOR IDENTITY & ARCHETYPE DECKS FOR ALL 36 VELVET HERO CLASSES!
// =========================================================================
export const MTG_ARCHETYPE_BY_HERO = {
  druid:           { title: 'Mono-Green Mega Ramp',       colors: ['G'],      theme: 'green_ramp' },
  dark_druid:      { title: 'Golgari Blight Ramp',        colors: ['B', 'G'], theme: 'golgari_ramp' },
  knight:          { title: 'Boros Vanguard',             colors: ['W', 'R'], theme: 'boros_aggro' },
  ninja:           { title: 'Dimir Venom Tempo',          colors: ['U', 'B'], theme: 'dimir_control' },
  defect:          { title: 'Izzet Arcane Bolt',          colors: ['U', 'R'], theme: 'izzet_spells' },
  priest:          { title: 'Mono-White Angels',          colors: ['W'],      theme: 'mono_white' },
  shadow_priest:   { title: 'Orzhov Soul Drain',          colors: ['W', 'B'], theme: 'orzhov_drain' },
  paladin:         { title: 'Selesnya Radiant Ramp',      colors: ['G', 'W'], theme: 'selesnya_ramp' },
  dark_knight:     { title: 'Rakdos Blood Aggro',         colors: ['B', 'R'], theme: 'rakdos_aggro' },
  elemental_mage:  { title: 'Izzet Fire & Frost',         colors: ['U', 'R'], theme: 'izzet_spells' },
  necromancer:     { title: 'Mono-Black Dread',           colors: ['B'],      theme: 'mono_black' },
  beastmaster:     { title: 'Gruul Colossal Beasts',      colors: ['R', 'G'], theme: 'gruul_stompy' },
  gordian:         { title: 'Izzet Mystic Beam',          colors: ['U', 'R'], theme: 'izzet_spells' },
  jeny_bat:        { title: 'Rakdos Crimson Vampires',    colors: ['B', 'R'], theme: 'rakdos_aggro' },
  tigreon:         { title: 'Azorius Dawn Shield',        colors: ['W', 'U'], theme: 'azorius_control' },
  esmeral:         { title: 'Simic Starmoon Growth',      colors: ['G', 'U'], theme: 'simic_ramp' },
  redpool:         { title: 'Mono-Red Chaos Burn',        colors: ['R'],      theme: 'mono_red' },
  clawverine:      { title: 'Gruul Savage Fury',          colors: ['R', 'G'], theme: 'gruul_stompy' },
  titanos:         { title: 'Golgari Infinity Titans',    colors: ['B', 'G'], theme: 'golgari_ramp' },
  von_doom:        { title: 'Dimir Doom Control',         colors: ['U', 'B'], theme: 'dimir_control' },
  summoner:        { title: 'Selesnya Spirit Grove',      colors: ['G', 'W'], theme: 'selesnya_ramp' },
  timemaster:      { title: 'Mono-Blue Chrono Control',   colors: ['U'],      theme: 'mono_blue' },
  demonhunter:     { title: 'Rakdos Fel Haste',           colors: ['B', 'R'], theme: 'rakdos_aggro' },
  dragonwhisperer: { title: 'Gruul Elder Dragons',        colors: ['R', 'G'], theme: 'gruul_stompy' },
  thornir:         { title: 'Boros Storm Strike',         colors: ['W', 'R'], theme: 'boros_aggro' },
  dreadlord:       { title: 'Mono-Black Vampire Lords',   colors: ['B'],      theme: 'mono_black' },
  orc_axewarrior:  { title: 'Mono-Red Bloodlust',         colors: ['R'],      theme: 'mono_red' },
  coder:           { title: 'Simic Infinite Ramp',        colors: ['G', 'U'], theme: 'simic_ramp' },
  dictator:        { title: 'Orzhov Iron Decree',         colors: ['W', 'B'], theme: 'orzhov_drain' },
  balmog:          { title: 'Rakdos Bloody Cyclone',      colors: ['B', 'R'], theme: 'rakdos_aggro' },
  estelle:         { title: 'Selesnya Moon Sanctuary',    colors: ['G', 'W'], theme: 'selesnya_ramp' },
  odetta:          { title: 'Azorius Swan Aria',          colors: ['W', 'U'], theme: 'azorius_control' },
  pharsia:         { title: 'Izzet Crimson Artillery',    colors: ['U', 'R'], theme: 'izzet_spells' },
  raphaela:        { title: 'Mono-White Seraphim',        colors: ['W'],      theme: 'mono_white' },
  valen:           { title: 'Simic Desert Tempest',       colors: ['G', 'U'], theme: 'simic_ramp' },
  zhaskor:         { title: 'Dimir Nightmaric Swarm',     colors: ['U', 'B'], theme: 'dimir_control' },
  freder_seric:    { title: 'Freder Seric Beanstalk Titans', colors: ['G', 'W', 'R'], theme: 'freder_seric_naya' },
  // === 🃏 10 ICONIC MTG CONSTRUCTED ARCHETYPE DECKS ===
  mtg_rdw_burn:          { title: 'Mono-Red Burn (RDW)',         colors: ['R'],           theme: 'arch_rdw_burn' },
  mtg_azorius_control:   { title: 'Azorius Hard Control (UW)',   colors: ['W', 'U'],      theme: 'arch_azorius_ctrl' },
  mtg_green_stompy:      { title: 'Mono-Green Craterhoof Stompy',colors: ['G'],           theme: 'arch_green_stompy' },
  mtg_golgari_reanimator:{ title: 'Golgari Midrange & Reanimator',colors: ['B', 'G'],     theme: 'arch_golgari_reanim' },
  mtg_izzet_phoenix:     { title: 'Izzet Phoenix Spellslinger',  colors: ['U', 'R'],      theme: 'arch_izzet_phoenix' },
  mtg_boros_aggro:       { title: 'Boros Equipment Aggro (RW)',  colors: ['R', 'W'],      theme: 'arch_boros_aggro' },
  mtg_dimir_mill:        { title: 'Dimir Mill & Control (UB)',   colors: ['U', 'B'],      theme: 'arch_dimir_mill' },
  mtg_esper_legends:     { title: 'Esper Legends Midrange (WUB)',colors: ['W', 'U', 'B'], theme: 'arch_esper_legends' },
  mtg_gruul_landfall:    { title: 'Gruul Landfall Monsters (RG)',colors: ['R', 'G'],      theme: 'arch_gruul_landfall' },
  mtg_simic_ramp:        { title: 'Simic Flash & Ramp Titans',   colors: ['G', 'U'],      theme: 'arch_simic_ramp' }
};

export const MTG_ARCHETYPE_DECKS = [
  { id: 'mtg_rdw_burn',           name: 'Mono-Red Burn (RDW)',        icon: '🔥', role: 'Archetype · Fast Aggro & Direct Burn', accent: '#ef4444', badgeCol: '#dc2626', visualId: 'elemental_mage', isArchetype: true },
  { id: 'mtg_azorius_control',    name: 'Azorius Hard Control',       icon: '🏛️', role: 'Archetype · Sweepers, Counters & Teferi', accent: '#38bdf8', badgeCol: '#0284c7', visualId: 'paladin', isArchetype: true },
  { id: 'mtg_green_stompy',       name: 'Mono-Green Craterhoof',      icon: '🌳', role: 'Archetype · Ramp, Henge & 12/12 Ghalta', accent: '#22c55e', badgeCol: '#16a34a', visualId: 'druid', isArchetype: true },
  { id: 'mtg_golgari_reanimator', name: 'Golgari Reanimator',         icon: '💀', role: 'Archetype · Sheoldred, Liliana & Archon', accent: '#a855f7', badgeCol: '#7e22ce', visualId: 'dark_druid', isArchetype: true },
  { id: 'mtg_izzet_phoenix',      name: 'Izzet Phoenix Spells',       icon: '⚡', role: 'Archetype · Delver, Phoenix & Niv-Mizzet', accent: '#f97316', badgeCol: '#ea580c', visualId: 'gordian', isArchetype: true },
  { id: 'mtg_boros_aggro',        name: 'Boros Equipment Aggro',      icon: '⚔️', role: 'Archetype · Helix, Winota & Aurelia', accent: '#fb7185', badgeCol: '#e11d48', visualId: 'knight', isArchetype: true },
  { id: 'mtg_dimir_mill',         name: 'Dimir Mill Control',         icon: '🌀', role: 'Archetype · Ruin Crab, Trap & Scarab God', accent: '#6366f1', badgeCol: '#4f46e5', visualId: 'ninja', isArchetype: true },
  { id: 'mtg_esper_legends',      name: 'Esper Midrange Legends',     icon: '👑', role: 'Archetype · Raffine, Void Rend & Atraxa', accent: '#c084fc', badgeCol: '#9333ea', visualId: 'shadow_priest', isArchetype: true },
  { id: 'mtg_gruul_landfall',     name: 'Gruul Landfall Monsters',    icon: '🌋', role: 'Archetype · Bloodbraid, Omnath & Etali', accent: '#f59e0b', badgeCol: '#d97706', visualId: 'beastmaster', isArchetype: true },
  { id: 'mtg_simic_ramp',         name: 'Simic Ramp Titans',          icon: '🌊', role: 'Archetype · Growth Spiral, Uro & Koma', accent: '#14b8a6', badgeCol: '#0d9488', visualId: 'esmeral', isArchetype: true }
];

export const ALL_MTG_SELECTABLE_DECKS = [...MTG_ARCHETYPE_DECKS, ...KAWAII_HERO_CLASSES];

export function getMtgDeckClass(heroId) {
  const arch = MTG_ARCHETYPE_DECKS.find((d) => d.id === heroId);
  if (arch) return arch;
  return getKawaiiHeroClass(heroId);
}

const THEME_SPELL_LISTS = {
  green_ramp: [
    'llanowar_elves', 'llanowar_elves', 'birds_of_paradise', 'birds_of_paradise',
    'rampant_growth', 'rampant_growth', 'cultivate', 'cultivate',
    'sylvan_bounty', 'harmonize', 'explosive_bloom', 'elder_gargaroth', 'elder_gargaroth',
    'primeval_titan', 'primeval_titan', 'thorn_mammoth', 'craterhoof_behemoth',
    'worldspine_wurm', 'worldspine_wurm'
  ],
  golgari_ramp: [
    'deep_shadow_elf', 'deep_shadow_elf', 'dark_ritual', 'dark_ritual',
    'blighted_pact', 'rampant_growth', 'blighted_overgrowth', 'blighted_overgrowth',
    'golgari_harvest', 'putrefy', 'putrefy', 'grave_titan_bg', 'grave_titan_bg',
    'golgari_grave_troll', 'golgari_grave_troll', 'vraska_blight_hydra', 'vraska_blight_hydra',
    'eclipse_world_eater', 'eclipse_world_eater'
  ],
  selesnya_ramp: [
    'llanowar_elves', 'birds_of_paradise', 'savannah_cub', 'swords_to_petals', 'swords_to_petals',
    'giant_growth', 'rampant_growth', 'cultivate', 'dawn_valkyrie', 'radiant_paladin',
    'blessing_of_dawn', 'questing_hydra', 'baneslayer_angel', 'baneslayer_angel',
    'primeval_titan', 'sun_titan', 'sun_titan', 'craterhoof_behemoth', 'wrath_of_velvet'
  ],
  gruul_stompy: [
    'llanowar_elves', 'llanowar_elves', 'swift_monk', 'lightning_bolt', 'lightning_bolt',
    'rampant_growth', 'cultivate', 'ember_striker', 'embercleave_strike', 'giant_growth',
    'questing_hydra', 'questing_hydra', 'shivan_dragon', 'shivan_dragon',
    'primeval_titan', 'inferno_titan', 'thorn_mammoth', 'craterhoof_behemoth', 'worldspine_wurm'
  ],
  simic_ramp: [
    'llanowar_elves', 'birds_of_paradise', 'cloud_sprite', 'unsummon', 'unsummon',
    'opt_insight', 'opt_insight', 'rampant_growth', 'cultivate', 'wind_drake',
    'frost_tide', 'questing_hydra', 'air_elemental', 'primeval_titan', 'primeval_titan',
    'velvet_sphinx', 'tidal_kraken', 'craterhoof_behemoth', 'worldspine_wurm'
  ],
  mono_white: [
    'savannah_cub', 'savannah_cub', 'swords_to_petals', 'swords_to_petals',
    'dawn_valkyrie', 'dawn_valkyrie', 'dawn_valkyrie', 'radiant_paladin', 'radiant_paladin',
    'blessing_of_dawn', 'blessing_of_dawn', 'baneslayer_angel', 'baneslayer_angel', 'baneslayer_angel',
    'wrath_of_velvet', 'wrath_of_velvet', 'sun_titan', 'sun_titan', 'sun_titan'
  ],
  mono_blue: [
    'cloud_sprite', 'cloud_sprite', 'unsummon', 'unsummon', 'unsummon',
    'opt_insight', 'opt_insight', 'opt_insight', 'wind_drake', 'wind_drake',
    'frost_tide', 'frost_tide', 'air_elemental', 'air_elemental',
    'velvet_sphinx', 'velvet_sphinx', 'velvet_sphinx', 'tidal_kraken', 'tidal_kraken'
  ],
  mono_black: [
    'dark_ritual', 'dark_ritual', 'dark_ritual', 'typhoid_rat', 'typhoid_rat',
    'doom_blade', 'doom_blade', 'doom_blade', 'vampire_nighthawk', 'vampire_nighthawk', 'vampire_nighthawk',
    'soul_drain', 'soul_drain', 'abyssal_demon', 'abyssal_demon', 'abyssal_demon',
    'grisel_chibi', 'grisel_chibi', 'grisel_chibi'
  ],
  mono_red: [
    'swift_monk', 'swift_monk', 'swift_monk', 'lightning_bolt', 'lightning_bolt', 'lightning_bolt',
    'pyroclasm', 'pyroclasm', 'ember_striker', 'ember_striker', 'embercleave_strike', 'embercleave_strike',
    'shivan_dragon', 'shivan_dragon', 'shivan_dragon', 'fireball_nova', 'fireball_nova',
    'inferno_titan', 'inferno_titan'
  ],
  izzet_spells: [
    'swift_monk', 'cloud_sprite', 'lightning_bolt', 'lightning_bolt', 'unsummon', 'unsummon',
    'opt_insight', 'opt_insight', 'pyroclasm', 'ember_striker', 'wind_drake', 'frost_tide',
    'embercleave_strike', 'air_elemental', 'shivan_dragon', 'shivan_dragon',
    'fireball_nova', 'velvet_sphinx', 'inferno_titan'
  ],
  dimir_control: [
    'dark_ritual', 'typhoid_rat', 'cloud_sprite', 'unsummon', 'unsummon',
    'doom_blade', 'doom_blade', 'opt_insight', 'opt_insight', 'vampire_nighthawk', 'vampire_nighthawk',
    'frost_tide', 'soul_drain', 'air_elemental', 'abyssal_demon', 'abyssal_demon',
    'velvet_sphinx', 'grisel_chibi', 'tidal_kraken'
  ],
  boros_aggro: [
    'savannah_cub', 'savannah_cub', 'swift_monk', 'swift_monk', 'lightning_bolt', 'lightning_bolt',
    'swords_to_petals', 'swords_to_petals', 'dawn_valkyrie', 'ember_striker', 'ember_striker',
    'embercleave_strike', 'radiant_paladin', 'blessing_of_dawn', 'baneslayer_angel',
    'shivan_dragon', 'shivan_dragon', 'sun_titan', 'inferno_titan'
  ],
  rakdos_aggro: [
    'dark_ritual', 'dark_ritual', 'swift_monk', 'swift_monk', 'typhoid_rat',
    'lightning_bolt', 'lightning_bolt', 'doom_blade', 'doom_blade', 'ember_striker',
    'vampire_nighthawk', 'vampire_nighthawk', 'embercleave_strike', 'soul_drain',
    'shivan_dragon', 'abyssal_demon', 'abyssal_demon', 'inferno_titan', 'grisel_chibi'
  ],
  azorius_control: [
    'savannah_cub', 'cloud_sprite', 'swords_to_petals', 'swords_to_petals', 'unsummon', 'unsummon',
    'opt_insight', 'opt_insight', 'dawn_valkyrie', 'radiant_paladin', 'frost_tide',
    'blessing_of_dawn', 'air_elemental', 'baneslayer_angel', 'baneslayer_angel',
    'wrath_of_velvet', 'velvet_sphinx', 'sun_titan', 'tidal_kraken'
  ],
  orzhov_drain: [
    'dark_ritual', 'savannah_cub', 'typhoid_rat', 'swords_to_petals', 'swords_to_petals',
    'doom_blade', 'doom_blade', 'dawn_valkyrie', 'vampire_nighthawk', 'vampire_nighthawk',
    'radiant_paladin', 'soul_drain', 'soul_drain', 'baneslayer_angel', 'baneslayer_angel',
    'wrath_of_velvet', 'abyssal_demon', 'sun_titan', 'grisel_chibi'
  ],
  freder_seric_naya: [
    'up_the_beanstalk', 'up_the_beanstalk', 'innkeepers_talent', 'the_mind_stone', 'the_irencrag',
    'clifftop_lookout', 'haunted_screen', 'split_up', 'buried_in_the_garden', 'sunfall',
    'starfall_invocation', 'overlord_hauntwoods', 'overlord_hauntwoods', 'elesh_norn_mother',
    'roxanne_starfall_savant', 'vivien_reid', 'railway_brawler', 'defiler_of_vigor',
    'chimil_inner_sun', 'lumra_bellow_woods', 'stormkeld_vanguard', 'nissa_ascended_animist',
    'vaultborn_tyrant', 'tyrranax_rex', 'web_life_destiny', 'skullspore_nexus'
  ],
  arch_rdw_burn: [
    'monastery_swiftspear', 'monastery_swiftspear', 'goblin_guide', 'goblin_guide',
    'lightning_bolt', 'lightning_bolt', 'lightning_bolt', 'lava_spike', 'lava_spike',
    'eidolon_revel', 'eidolon_revel', 'searing_blaze', 'searing_blaze',
    'embercleave_strike', 'embercleave_strike', 'chandra_torch', 'chandra_torch',
    'hazoret_fervent', 'fireball_nova'
  ],
  arch_azorius_ctrl: [
    'opt_insight', 'opt_insight', 'swords_to_petals', 'swords_to_petals',
    'counterspell_u', 'counterspell_u', 'absorb_uw', 'absorb_uw',
    'supreme_verdict', 'supreme_verdict', 'sunfall', 'shark_typhoon', 'shark_typhoon',
    'teferi_dominaria', 'teferi_dominaria', 'dream_trawler', 'dream_trawler',
    'baneslayer_angel', 'cyclonic_rift'
  ],
  arch_green_stompy: [
    'llanowar_elves', 'llanowar_elves', 'birds_of_paradise', 'birds_of_paradise',
    'rampant_growth', 'cultivate', 'cultivate', 'steel_leaf_champ', 'steel_leaf_champ',
    'questing_hydra', 'the_great_henge', 'the_great_henge', 'elder_gargaroth', 'elder_gargaroth',
    'primeval_titan', 'ghalta_primal', 'ghalta_primal', 'craterhoof_behemoth', 'worldspine_wurm'
  ],
  arch_golgari_reanim: [
    'dark_ritual', 'dark_ritual', 'fatal_push', 'fatal_push', 'deep_shadow_elf',
    'tarmogoyf', 'tarmogoyf', 'animate_dead', 'animate_dead', 'liliana_veil', 'liliana_veil',
    'putrefy', 'sheoldred_apoc', 'sheoldred_apoc', 'grave_titan_bg',
    'archon_cruelty', 'archon_cruelty', 'grisel_chibi', 'eclipse_world_eater'
  ],
  arch_izzet_phoenix: [
    'delver_secrets', 'delver_secrets', 'opt_insight', 'opt_insight',
    'lightning_bolt', 'lightning_bolt', 'lightning_bolt', 'expressive_iter', 'expressive_iter',
    'counterspell_u', 'arclight_phoenix', 'arclight_phoenix', 'arclight_phoenix',
    'frost_tide', 'shark_typhoon', 'time_warp_u', 'niv_mizzet_parun', 'niv_mizzet_parun',
    'fireball_nova'
  ],
  arch_boros_aggro: [
    'esper_sentinel', 'esper_sentinel', 'monastery_swiftspear', 'monastery_swiftspear',
    'lightning_bolt', 'lightning_bolt', 'lightning_helix', 'lightning_helix',
    'boros_charm', 'boros_charm', 'swords_to_petals', 'adeline_cathar', 'adeline_cathar',
    'winota_joiner', 'winota_joiner', 'embercleave_strike', 'baneslayer_angel',
    'aurelia_warleader', 'aurelia_warleader'
  ],
  arch_dimir_mill: [
    'fatal_push', 'fatal_push', 'ruin_crab', 'ruin_crab', 'opt_insight',
    'drown_in_loch', 'drown_in_loch', 'maddening_cacophony', 'maddening_cacophony',
    'archive_trap', 'archive_trap', 'counterspell_u', 'sheoldred_apoc', 'sheoldred_apoc',
    'scarab_god', 'scarab_god', 'cyclonic_rift', 'breach_multiverse', 'breach_multiverse'
  ],
  arch_esper_legends: [
    'esper_sentinel', 'esper_sentinel', 'fatal_push', 'fatal_push', 'swords_to_petals',
    'opt_insight', 'drown_in_loch', 'raffine_seer', 'raffine_seer', 'void_rend', 'void_rend',
    'sheoldred_apoc', 'sheoldred_apoc', 'teferi_dominaria', 'teferi_dominaria',
    'sunfall', 'dream_trawler', 'atraxa_unifier', 'atraxa_unifier'
  ],
  arch_gruul_landfall: [
    'llanowar_elves', 'llanowar_elves', 'lightning_bolt', 'lightning_bolt',
    'rampant_growth', 'rampant_growth', 'cultivate', 'searing_blaze',
    'bloodbraid_elf', 'bloodbraid_elf', 'questing_hydra', 'terror_peaks', 'terror_peaks',
    'primeval_titan', 'omnath_rage', 'omnath_rage', 'etali_primal', 'etali_primal',
    'craterhoof_behemoth'
  ],
  arch_simic_ramp: [
    'birds_of_paradise', 'birds_of_paradise', 'opt_insight', 'opt_insight',
    'growth_spiral', 'growth_spiral', 'counterspell_u', 'counterspell_u',
    'uro_titan', 'uro_titan', 'cultivate', 'hydroid_krasis', 'hydroid_krasis',
    'primeval_titan', 'cyclonic_rift', 'cyclonic_rift', 'koma_serpent', 'koma_serpent',
    'worldspine_wurm'
  ]
};

export function getMtgArchetypeForHero(heroId) {
  return MTG_ARCHETYPE_BY_HERO[heroId] || MTG_ARCHETYPE_BY_HERO.druid;
}

export function getTotalManaCost(cost = {}) {
  return (cost.generic || 0) + (cost.W || 0) + (cost.U || 0) + (cost.B || 0) + (cost.R || 0) + (cost.G || 0);
}

export function formatManaCostHtml(cost = {}) {
  const parts = [];
  if (cost.generic) parts.push(`<span class="mtg-pip is-gen">${cost.generic}</span>`);
  ['W', 'U', 'B', 'R', 'G'].forEach((c) => {
    const n = cost[c] || 0;
    for (let i = 0; i < n; i++) {
      parts.push(`<span class="mtg-pip is-${c}">${MTG_COLORS[c].icon}</span>`);
    }
  });
  return parts.join('') || '<span class="mtg-pip is-gen">0</span>';
}

export function formatManaCostText(cost = {}) {
  let out = cost.generic ? String(cost.generic) : '';
  ['W', 'U', 'B', 'R', 'G'].forEach((c) => {
    const n = cost[c] || 0;
    for (let i = 0; i < n; i++) out += MTG_COLORS[c].icon;
  });
  return out || '0';
}

let mtgCardSeq = 1;
export function instantiateMtgCard(tpl, ownerSeat) {
  return {
    ...tpl,
    uid: `mtgc_${mtgCardSeq++}`,
    ownerSeat
  };
}

// Build a crisp 30-card Magic: The Gathering deck for any of the 29 hero classes!
// 11 Lands (including Dual Lands for 2-color guilds!) + 19 Synergistic Spells & Creatures!
export function buildMtgDeckForHero(heroId, ownerSeat = 'p1') {
  const arch = getMtgArchetypeForHero(heroId);
  const cols = arch.colors || ['G'];
  const spellIds = THEME_SPELL_LISTS[arch.theme] || THEME_SPELL_LISTS.green_ramp;
  const deck = [];

  // 11-13 balanced lands (guaranteed smooth land drops + signature Dual Lands!)
  if (arch.theme === 'freder_seric_naya') {
    // Exact signature Freder Seric Selesnya/Naya mana base: Razorverge Thicket, Hushwood Verge, Restless Prairie + Forests, Plains, Stomping Ground!
    for (let i = 0; i < 3; i++) deck.push(instantiateMtgCard(MTG_LANDS.razorverge_thicket, ownerSeat));
    for (let i = 0; i < 3; i++) deck.push(instantiateMtgCard(MTG_LANDS.hushwood_verge, ownerSeat));
    for (let i = 0; i < 2; i++) deck.push(instantiateMtgCard(MTG_LANDS.restless_prairie, ownerSeat));
    for (let i = 0; i < 2; i++) deck.push(instantiateMtgCard(MTG_LANDS.stomping_ground, ownerSeat));
    for (let i = 0; i < 2; i++) deck.push(instantiateMtgCard(MTG_LANDS.forest, ownerSeat));
    deck.push(instantiateMtgCard(MTG_LANDS.plains, ownerSeat));
  } else if (cols.length === 1) {
    const land = getBasicLandForColor(cols[0]);
    for (let i = 0; i < 11; i++) deck.push(instantiateMtgCard(land, ownerSeat));
  } else if (cols.length >= 3) {
    // 3-Color Mana Base (e.g. Esper W/U/B): balanced dual lands + basics!
    const d12 = getDualLandForPair(cols[0], cols[1]);
    const d23 = getDualLandForPair(cols[1], cols[2]);
    const d13 = getDualLandForPair(cols[0], cols[2]);
    for (let i = 0; i < 2; i++) deck.push(instantiateMtgCard(d12, ownerSeat));
    for (let i = 0; i < 2; i++) deck.push(instantiateMtgCard(d23, ownerSeat));
    for (let i = 0; i < 2; i++) deck.push(instantiateMtgCard(d13, ownerSeat));
    cols.slice(0, 3).forEach((c) => {
      const bLand = getBasicLandForColor(c);
      deck.push(instantiateMtgCard(bLand, ownerSeat));
      deck.push(instantiateMtgCard(bLand, ownerSeat));
    });
  } else {
    const l1 = getBasicLandForColor(cols[0]);
    const l2 = getBasicLandForColor(cols[1]);
    const dual = getDualLandForPair(cols[0], cols[1]);
    for (let i = 0; i < 4; i++) deck.push(instantiateMtgCard(l1, ownerSeat));
    for (let i = 0; i < 4; i++) deck.push(instantiateMtgCard(l2, ownerSeat));
    for (let i = 0; i < 3; i++) deck.push(instantiateMtgCard(dual, ownerSeat));
  }

  // 19 spells & creatures
  spellIds.forEach((cid) => {
    const tpl = MTG_CARDS[cid];
    if (tpl) deck.push(instantiateMtgCard(tpl, ownerSeat));
  });

  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }

  // Smooth opening-hand mana guarantee: ensure at least 2 Lands sit in the top 6 drawn cards!
  const top6 = deck.slice(-6);
  const landsInTop6 = top6.filter((c) => c.type === 'land').length;
  if (landsInTop6 < 2) {
    let needed = 2 - landsInTop6;
    for (let i = 0; i < deck.length - 6 && needed > 0; i++) {
      if (deck[i].type === 'land') {
        const swapIdx = deck.length - 1 - needed;
        if (deck[swapIdx].type !== 'land') {
          const tmp = deck[i];
          deck[i] = deck[swapIdx];
          deck[swapIdx] = tmp;
          needed -= 1;
        }
      }
    }
  }
  return deck;
}

export { KAWAII_HERO_CLASSES, getKawaiiHeroClass };
