// Velvet & Spotlight — ✨🏛️ PETTY UNGODLINESS · DATA CATALOG (CARDS, GODS, ARTIFACTS, PLACES & BOSSES)
// Inspired by CRNG Games' roguelite 3-lane deckbuilder "Petty Ungodliness" fused with Marvel Snap 6-Turn Snap tactics
// and full 1v1 + 2v2 Co-Op support!
// Premise: A century ago, Apathy (The Matron of Nothing) tricked the gods into surrendering their divinity, draining
// the world to monochrome gray. Now forgotten deities work mundane retail jobs — fight across 3 "Places of Power",
// awaken Hollow cards, trigger Central Rune mid-battle drafts, and bring color back to the world!

// =========================================================================
// 1. PLAYABLE COMPANION GODS (WITH THEIR REAL MODERN RETAIL JOBS & ABILITIES)
// =========================================================================
export const PU_COMPANIONS = [
  {
    id: 'gaia',
    name: 'Gaia',
    job: 'Flower & Tea Shop Florist',
    icon: '🌸',
    color: '#4ade80',
    passiveName: 'Greenhouse Bloom',
    passiveDesc: 'End of Turn: Your lowest-Power ally card gains +1 Power & you heal +1 HP.',
    startingDeck: ['gaia_florist', 'demeter_grocer', 'panakeia_healer', 'hollow_sprout', 'hollow_sprout', 'athena_librarian', 'amaterasu_ramen', 'freya_enchanter', 'apollo_busker', 'petal_sprite', 'tea_offer', 'odin_pawnshop']
  },
  {
    id: 'ares',
    name: 'Ares',
    job: 'Intense Espresso Barista',
    icon: '☕',
    color: '#fb7185',
    passiveName: 'Double-Shot Fury',
    passiveDesc: 'On Play: First card you play each turn gains +2 Power (Espresso Rush!).',
    startingDeck: ['ares_barista', 'thor_foreman', 'artemis_ranger', 'hollow_blade', 'hollow_blade', 'eris_influencer', 'dionysus_bartender', 'espresso_shot', 'barista_brawl', 'themis_scales', 'poseidon_janitor', 'prometheus_spark']
  },
  {
    id: 'hermes',
    name: 'Hermes',
    job: 'Grumpy Package Courier',
    icon: '📦',
    color: '#38bdf8',
    passiveName: 'Same-Day Express',
    passiveDesc: 'Whenever a card moves or you draw extra cards, gain +2 Power at that Place!',
    startingDeck: ['hermes_courier', 'loki_tech', 'hope_magician', 'hollow_parcel', 'hollow_parcel', 'apollo_busker', 'express_drop', 'parcel_swap', 'hekate_tarot', 'freya_enchanter', 'artemis_ranger', 'odin_pawnshop']
  },
  {
    id: 'hope',
    name: 'Hope',
    job: 'Pandora Street Magician',
    icon: '🎩',
    color: '#facc15',
    passiveName: 'Pandora\'s Encore',
    passiveDesc: 'Rune Drafted & created cards cost 1 less Energy (min 0) and gain +2 Power!',
    startingDeck: ['hope_magician', 'hekate_tarot', 'loki_tech', 'hollow_spark', 'hollow_spark', 'panakeia_healer', 'magic_hat', 'street_illusion', 'themis_scales', 'demeter_grocer', 'dionysus_bartender', 'prometheus_spark']
  },
  {
    id: 'hekate',
    name: 'Hekate',
    job: 'Neon Crossroads Tarot Reader',
    icon: '🔮',
    color: '#c084fc',
    passiveName: 'Crossroads Echo',
    passiveDesc: 'Every 2nd card played in a turn triggers its On-Play effect +50% stronger & drains -1 enemy Power!',
    startingDeck: ['hekate_tarot', 'hades_subway', 'anubis_guard', 'hollow_tarot', 'hollow_tarot', 'loreley_idol', 'tarot_draw', 'shadow_hex', 'themis_scales', 'freya_enchanter', 'eris_influencer', 'odin_pawnshop']
  },
  {
    id: 'loreley',
    name: 'Loreley',
    job: 'Rhine Pop Idol Siren',
    icon: '🎤',
    color: '#f472b6',
    passiveName: 'Siren Encore',
    passiveDesc: 'Whenever you win the Center Place, steal +2 Power from a random enemy card there!',
    startingDeck: ['loreley_idol', 'dionysus_bartender', 'poseidon_janitor', 'hollow_chord', 'hollow_chord', 'freya_enchanter', 'siren_mic', 'encore_hook', 'eris_influencer', 'amaterasu_ramen', 'hope_magician', 'odin_pawnshop']
  }
];

export function getPuCompanion(id) {
  return PU_COMPANIONS.find((c) => c.id === id) || PU_COMPANIONS[0];
}

// =========================================================================
// 2. RUN-SHAPING ARTIFACTS (ACTUAL PETTY UNGODLINESS NAMED ARTIFACTS!)
// =========================================================================
export const PU_ARTIFACTS = [
  {
    id: 'allfather_warhammer',
    name: 'Allfather\'s Warhammer',
    icon: '🔨',
    rarity: 'Legendary',
    desc: 'Your 4+ Cost deities gain +3 Power and deal -1 Power shockwave to enemies in their Place.'
  },
  {
    id: 'athenas_bastion',
    name: 'Athena\'s Bastion',
    icon: '🛡️',
    rarity: 'Epic',
    desc: 'Start battles with +8 Max HP; losing a Place deals 2 less damage to your team.'
  },
  {
    id: 'hermes_coin',
    name: 'Hermes\' Coin',
    icon: '🪙',
    rarity: 'Rare',
    desc: 'Start Turn 1 with +1 Bonus Energy and draw 1 extra card on Turn 1.'
  },
  {
    id: 'discord_apple',
    name: 'Discord Apple',
    icon: '🍎',
    rarity: 'Epic',
    desc: 'Every On-Play card you play also saps -1 Power from a random enemy card in that Place.'
  },
  {
    id: 'prometheus_ember',
    name: 'Prometheus\' Ember',
    icon: '🔥',
    rarity: 'Legendary',
    desc: 'Gain +1 Max Energy on Turn 3 and beyond (up to 7 Energy cap!).'
  },
  {
    id: 'dreamcatcher',
    name: 'Dreamcatcher',
    icon: '🕸️',
    rarity: 'Rare',
    desc: 'Central Rune Drafts grant drafted deities +3 Power and reduce their Cost by 1.'
  },
  {
    id: 'trinity_knot',
    name: 'Trinity Knot',
    icon: '☘️',
    rarity: 'Epic',
    desc: 'Whenever your side leads ALL 3 Places at turn end, deal +5 Bonus Divine Surge damage!'
  }
];

export function getPuArtifact(id) {
  return PU_ARTIFACTS.find((a) => a.id === id) || PU_ARTIFACTS[0];
}

// =========================================================================
// 3. ALL 8 OFFICIAL "PLACES OF POWER" LANES (FROM PETTY UNGODLINESS PATCHES!)
// =========================================================================
export const PU_PLACES = [
  {
    id: 'drunken_owl',
    name: 'The Drunken Owl',
    icon: '🦉',
    desc: 'Cards played here gain a wild +2 Power bar-tab buff; winning here deals +2 bonus damage!',
    effect: 'drunken_owl'
  },
  {
    id: 'celestial_garden',
    name: 'Celestial Garden',
    icon: '🌺',
    desc: 'End of Turn: Every card here blooms for +1 Power!',
    effect: 'celestial_garden'
  },
  {
    id: 'bridge_of_echoes',
    name: 'Bridge of Echoes',
    icon: '🌉',
    desc: 'On-Play effects of cards played here trigger TWICE!',
    effect: 'bridge_of_echoes'
  },
  {
    id: 'throne_of_giants',
    name: 'Throne Room of Giants',
    icon: '👑',
    desc: 'Cards costing 4+ Energy gain +4 Power here!',
    effect: 'throne_of_giants'
  },
  {
    id: 'eternal_forum',
    name: 'Eternal Forum',
    icon: '🏛️',
    desc: 'Cards costing 1–2 Energy gain +2 Power when played here!',
    effect: 'eternal_forum'
  },
  {
    id: 'moment_of_creation',
    name: 'Moment of Creation',
    icon: '✨',
    desc: 'Your FIRST card played here summons a +2 Power Echo Shade at another Place!',
    effect: 'moment_of_creation'
  },
  {
    id: 'grand_parliament',
    name: 'Grand Parliament',
    icon: '⚖️',
    desc: 'High Stakes! Winning this Place deals DOUBLE Lane Damage!',
    effect: 'grand_parliament'
  },
  {
    id: 'whispering_forest',
    name: 'Whispering Forest',
    icon: '🌲',
    desc: 'Hollow cards played here AWAKEN immediately (+5 Power) & refund +1 Energy!',
    effect: 'whispering_forest'
  }
];

// =========================================================================
// 4. COMPLETE RESEARCHED & EXPANDED CARD POOL (NORMAL / RARE / EPIC / LEGENDARY)
// =========================================================================
// Effect keywords:
//   onPlay: 'buff_here' | 'buff_all_other_places' | 'buff_hand' | 'heal_hero' | 'drain_strongest'
//         | 'drain_all_here' | 'gain_energy_next' | 'gain_max_energy' | 'draw_card' | 'draft_deity'
//         | 'pull_enemy' | 'double_ally_here' | 'retrigger_onplay' | 'summon_copy_other'
//         | 'move_and_buff' | 'themis_balance' | 'add_mjolnir' | 'revive_grave' | 'push_enemy'
//   ongoing: 'per_ally_here' | 'buff_adjacent_places' | 'shield_power' | 'double_next_onplay' | 'dampen_enemy'
//   hollow: true -> Awakens into gleaming full-power divine form when triggered!
export const PU_CARDS = {
  // === 1-COST CARDS & HOLLOW AWAKENERS ===
  hollow_sprout: {
    id: 'hollow_sprout', name: 'Hollow Seed', cost: 1, power: 2, rarity: 'Normal', icon: '🌱', god: 'Gaia',
    hollow: true, awakeName: 'Awakened Worldtree', awakePower: 7,
    text: 'Hollow: Awaken (+5 Power) when played at Whispering Forest or beside 2+ allies!',
    onPlay: 'check_hollow_ally'
  },
  hollow_blade: {
    id: 'hollow_blade', name: 'Hollow Coffee Blade', cost: 1, power: 2, rarity: 'Normal', icon: '🗡️', god: 'Ares',
    hollow: true, awakeName: 'Awakened War Spear', awakePower: 7,
    text: 'Hollow: Awaken (+5 Power) if you already played another card this turn!',
    onPlay: 'check_hollow_combo'
  },
  hollow_parcel: {
    id: 'hollow_parcel', name: 'Hollow Express Box', cost: 1, power: 2, rarity: 'Normal', icon: '📫', god: 'Hermes',
    hollow: true, awakeName: 'Awakened Winged Sandals', awakePower: 7,
    text: 'Hollow: Awaken (+5 Power) & Draw 1 when moved or placed at a losing Place!',
    onPlay: 'check_hollow_underdog'
  },
  hollow_spark: {
    id: 'hollow_spark', name: 'Hollow Pandora Ember', cost: 1, power: 2, rarity: 'Normal', icon: '🕯️', god: 'Hope',
    hollow: true, awakeName: 'Awakened Star of Hope', awakePower: 7,
    text: 'Hollow: Awaken (+5 Power) if any Rune or Draft happened this match!',
    onPlay: 'check_hollow_hope'
  },
  hollow_tarot: {
    id: 'hollow_tarot', name: 'Hollow Moon Card', cost: 1, power: 2, rarity: 'Normal', icon: '🃏', god: 'Hekate',
    hollow: true, awakeName: 'Awakened Arcana XXI', awakePower: 7,
    text: 'Hollow: Awaken (+5 Power) & drain -2 enemy Power if enemy has 2+ cards here!',
    onPlay: 'check_hollow_crowd'
  },
  hollow_chord: {
    id: 'hollow_chord', name: 'Hollow Demo Track', cost: 1, power: 2, rarity: 'Normal', icon: '🎵', god: 'Loreley',
    hollow: true, awakeName: 'Awakened Platinum Hit', awakePower: 7,
    text: 'Hollow: Awaken (+5 Power) when played in the Center Place!',
    onPlay: 'check_hollow_center'
  },
  espresso_shot: {
    id: 'espresso_shot', name: 'Ares\' Triple Espresso', cost: 1, power: 2, rarity: 'Normal', icon: '☕', god: 'Ares',
    text: 'On Play: +1 Energy next turn & give another ally here +2 Power.',
    onPlay: 'espresso_boost', val: 2
  },
  petal_sprite: {
    id: 'petal_sprite', name: 'Florist\'s Petal Sprite', cost: 1, power: 2, rarity: 'Normal', icon: '🌷', god: 'Gaia',
    text: 'On Play: Heal your team +3 HP & give +1 Power to another ally here.',
    onPlay: 'heal_and_buff', val: 3
  },
  express_drop: {
    id: 'express_drop', name: 'Doorstep Drop-Off', cost: 1, power: 3, rarity: 'Normal', icon: '📦', god: 'Hermes',
    text: 'On Play: Draw 1 card. Fast cheap tempo!',
    onPlay: 'draw_card', val: 1
  },
  magic_hat: {
    id: 'magic_hat', name: 'Sidewalk Top-Hat', cost: 1, power: 2, rarity: 'Normal', icon: '🎩', god: 'Hope',
    text: 'On Play: Conjure a 0-Cost +3 Power Miracle Spark into your hand!',
    onPlay: 'conjure_spark', val: 3
  },
  tarot_draw: {
    id: 'tarot_draw', name: 'Three-Card Spread', cost: 1, power: 2, rarity: 'Normal', icon: '🔮', god: 'Hekate',
    text: 'On Play: Sap -2 Power from a random enemy card here & Draw 1.',
    onPlay: 'drain_and_draw', val: 2
  },
  siren_mic: {
    id: 'siren_mic', name: 'Rhine Gold Mic', cost: 1, power: 2, rarity: 'Normal', icon: '🎙️', god: 'Loreley',
    text: 'On Play: +2 Power to your allies in the Center Place.',
    onPlay: 'buff_center', val: 2
  },
  miracle_spark: {
    id: 'miracle_spark', name: 'Miracle Spark', cost: 0, power: 3, rarity: 'Rare', icon: '✨', god: 'Hope',
    text: '0-Cost divine burst conjured by Hope or Runes! +1 Power to another ally here.',
    onPlay: 'buff_here', val: 1
  },
  mjolnir_hammer: {
    id: 'mjolnir_hammer', name: 'Mjolnir!', cost: 0, power: 2, rarity: 'Legendary', icon: '⚡', god: 'Thor',
    text: 'On Play: Give Thor +6 Power everywhere & sap -2 from enemies here!',
    onPlay: 'mjolnir_strike', val: 6
  },

  // === 2-COST CORE RETAIL DEITIES ===
  tea_offer: {
    id: 'tea_offer', name: 'Chamomile Offering', cost: 2, power: 3, rarity: 'Normal', icon: '🍵', god: 'Gaia',
    text: 'On Play: Heal +4 HP & give all allies at this Place +1 Power.',
    onPlay: 'heal_and_buff_all', val: 4
  },
  barista_brawl: {
    id: 'barista_brawl', name: 'Rush-Hour Barista', cost: 2, power: 4, rarity: 'Normal', icon: '🔥', god: 'Ares',
    text: 'On Play: If your opponent already has a card here, gain +3 Power!',
    onPlay: 'ambush_bonus', val: 3
  },
  parcel_swap: {
    id: 'parcel_swap', name: 'Misdelivered Crate', cost: 2, power: 3, rarity: 'Rare', icon: '🚚', god: 'Hermes',
    text: 'On Play: Move your strongest ally from another Place here & give it +3 Power!',
    onPlay: 'move_and_buff', val: 3
  },
  street_illusion: {
    id: 'street_illusion', name: 'Pandora Street Trick', cost: 2, power: 3, rarity: 'Rare', icon: '🪄', god: 'Hope',
    text: 'On Play: Summon a 3-Power Illusion Clone at a random other Place!',
    onPlay: 'summon_copy_other', val: 3
  },
  shadow_hex: {
    id: 'shadow_hex', name: 'Apathy\'s Fine Print', cost: 2, power: 3, rarity: 'Rare', icon: '📜', god: 'Hekate',
    text: 'On Play: Drain -2 Power from ALL enemy cards at this Place!',
    onPlay: 'drain_all_here', val: 2
  },
  encore_hook: {
    id: 'encore_hook', name: 'Viral Siren Hook', cost: 2, power: 3, rarity: 'Rare', icon: '🎶', god: 'Loreley',
    text: 'On Play: Give +2 Power to your cards at the LEFT and RIGHT Places.',
    onPlay: 'buff_all_other_places', val: 2
  },
  apollo_busker: {
    id: 'apollo_busker', name: 'Apollo, Subway Busker', cost: 2, power: 3, rarity: 'Rare', icon: '🎸', god: 'Apollo',
    text: 'On Play: Restore +12% World Color & give +1 Power to all allies in OTHER Places.',
    onPlay: 'buff_all_other_places', val: 2
  },
  anubis_guard: {
    id: 'anubis_guard', name: 'Anubis, Night Guard', cost: 2, power: 4, rarity: 'Rare', icon: '🐺', god: 'Anubis',
    text: 'Ongoing: Enemy cards played here lose -1 Power.',
    ongoing: 'dampen_enemy', val: 1
  },

  // === 3-COST ICONIC NAMED GODS FROM PETTY UNGODLINESS ===
  gaia_florist: {
    id: 'gaia_florist', name: 'Gaia, Florist Mother', cost: 3, power: 4, rarity: 'Epic', icon: '🌸', god: 'Gaia',
    text: 'Ongoing: +2 Power for each other ally card at this Place!',
    ongoing: 'per_ally_here', val: 2
  },
  ares_barista: {
    id: 'ares_barista', name: 'Ares, War Barista', cost: 3, power: 5, rarity: 'Epic', icon: '⚔️', god: 'Ares',
    text: 'On Play: Give ALL allies here +2 Power & gain +1 Energy next turn!',
    onPlay: 'ares_rally', val: 2
  },
  hermes_courier: {
    id: 'hermes_courier', name: 'Hermes, Courier God', cost: 3, power: 4, rarity: 'Epic', icon: '🪽', god: 'Hermes',
    text: 'On Play: Draw 1 card & give every card in your hand +1 Power!',
    onPlay: 'buff_hand_and_draw', val: 1
  },
  hope_magician: {
    id: 'hope_magician', name: 'Hope, Street Magician', cost: 3, power: 4, rarity: 'Epic', icon: '🌟', god: 'Hope',
    text: 'On Play: Draft a random Epic/Legendary Deity into your hand at -1 Cost!',
    onPlay: 'draft_deity', val: 1
  },
  panakeia_healer: {
    id: 'panakeia_healer', name: 'Panakeia, Apothecary', cost: 3, power: 4, rarity: 'Rare', icon: '🧪', god: 'Panakeia',
    text: 'On Play: Heal your team +6 HP & cleanse/buff +2 Power to all allies here!',
    onPlay: 'heal_and_buff_all', val: 6
  },
  hekate_tarot: {
    id: 'hekate_tarot', name: 'Hekate, Tarot Witch', cost: 3, power: 4, rarity: 'Epic', icon: '🔮', god: 'Hekate',
    text: 'Ongoing: On-Play abilities of your cards played at this Place trigger TWICE!',
    ongoing: 'double_onplay', val: 1
  },
  artemis_ranger: {
    id: 'artemis_ranger', name: 'Artemis, Park Ranger', cost: 3, power: 4, rarity: 'Rare', icon: '🏹', god: 'Artemis',
    text: 'On Play: Snipe -3 Power from the strongest enemy card in this Place!',
    onPlay: 'drain_strongest', val: 3
  },
  loki_tech: {
    id: 'loki_tech', name: 'Loki, Tech Support', cost: 3, power: 4, rarity: 'Rare', icon: '🦊', god: 'Loki',
    text: 'On Play: Steal -2 Power from the strongest enemy here & add it to Loki!',
    onPlay: 'steal_strongest', val: 2
  },
  thor_foreman: {
    id: 'thor_foreman', name: 'Thor, Site Foreman', cost: 3, power: 5, rarity: 'Epic', icon: '🔨', god: 'Thor',
    text: 'On Play: Put 0-Cost "Mjolnir!" (+6 Power to Thor!) directly into your hand!',
    onPlay: 'add_mjolnir', val: 6
  },
  athena_librarian: {
    id: 'athena_librarian', name: 'Athena, Archivist', cost: 3, power: 5, rarity: 'Rare', icon: '🦉', god: 'Athena',
    text: 'Ongoing: Protects your cards here from Power drain & gives +1 Power to allies here.',
    ongoing: 'shield_power', val: 1
  },

  // === 4-COST POWERHOUSE DEITIES (THEMIS, DEMETER, FREYA, LORELEY, POSEIDON) ===
  themis_scales: {
    id: 'themis_scales', name: 'Themis, Scales of Law', cost: 4, power: 6, rarity: 'Epic', icon: '⚖️', god: 'Themis',
    text: 'On Play: If enemy leads this Place, gain +4 Power & reduce their strongest card here by -3!',
    onPlay: 'themis_balance', val: 4
  },
  demeter_grocer: {
    id: 'demeter_grocer', name: 'Demeter, Harvest Grocer', cost: 4, power: 6, rarity: 'Epic', icon: '🌾', god: 'Demeter',
    text: 'On Play: Give EVERY card in your hand +2 Power & heal +4 HP!',
    onPlay: 'buff_hand_and_heal', val: 2
  },
  freya_enchanter: {
    id: 'freya_enchanter', name: 'Freya, Runic Muse', cost: 4, power: 5, rarity: 'Epic', icon: '💎', god: 'Freya',
    text: 'Ongoing: ALL your cards in ADJACENT Places gain +2 Power!',
    ongoing: 'buff_adjacent_places', val: 2
  },
  loreley_idol: {
    id: 'loreley_idol', name: 'Loreley, Pop Siren', cost: 4, power: 6, rarity: 'Epic', icon: '🎤', god: 'Loreley',
    text: 'On Play: Charm & sap -2 Power from enemies here and gain +2 per enemy present!',
    onPlay: 'siren_charm', val: 2
  },
  dionysus_bartender: {
    id: 'dionysus_bartender', name: 'Dionysus, Bartender', cost: 4, power: 4, rarity: 'Epic', icon: '🍷', god: 'Dionysus',
    text: 'On Play: DOUBLE the Power of your strongest other ally at this Place!',
    onPlay: 'double_ally_here', val: 2
  },
  poseidon_janitor: {
    id: 'poseidon_janitor', name: 'Poseidon, Tide Keeper', cost: 4, power: 7, rarity: 'Rare', icon: '🔱', god: 'Poseidon',
    text: 'On Play: Tidal wave! Push a random enemy card out of this Place to another lane!',
    onPlay: 'push_enemy', val: 1
  },
  eris_influencer: {
    id: 'eris_influencer', name: 'Eris, Chaos Vlogger', cost: 4, power: 7, rarity: 'Rare', icon: '🍏', god: 'Eris',
    text: 'On Play: Drain -2 Power from 2 random enemy cards across the board!',
    onPlay: 'drain_board_random', val: 2
  },
  amaterasu_ramen: {
    id: 'amaterasu_ramen', name: 'Amaterasu, Ramen Chef', cost: 4, power: 6, rarity: 'Epic', icon: '☀️', god: 'Amaterasu',
    text: 'On Play: Heal +5 HP & give +3 Power to all allies at your lowest-Power Place!',
    onPlay: 'sun_blessing', val: 3
  },

  // === 5 & 6-COST LEGENDARY GAME-WINNERS (PROMETHEUS, HADES, ODIN, UBER ZEUS) ===
  prometheus_spark: {
    id: 'prometheus_spark', name: 'Prometheus, Firebringer', cost: 5, power: 8, rarity: 'Legendary', icon: '🔥', god: 'Prometheus',
    text: 'On Play: Gain +2 Energy next turn & awaken ALL Hollow cards on your board (+5 Power)!',
    onPlay: 'awaken_all_and_ramp', val: 2
  },
  hades_subway: {
    id: 'hades_subway', name: 'Hades, Night Conductor', cost: 5, power: 8, rarity: 'Legendary', icon: '💀', god: 'Hades',
    text: 'On Play: Summon a 6-Power Awakened Underworld Deity into a random other Place!',
    onPlay: 'summon_copy_other', val: 6
  },
  odin_pawnshop: {
    id: 'odin_pawnshop', name: 'Odin, Allfather Broker', cost: 6, power: 9, rarity: 'Legendary', icon: '👁️', god: 'Odin',
    text: 'On Play: RE-TRIGGER the On-Play abilities of ALL your other cards at this Place!',
    onPlay: 'retrigger_onplay', val: 1
  },
  zeus_awakened: {
    id: 'zeus_awakened', name: 'Awakened Sky Zeus', cost: 6, power: 11, rarity: 'Legendary', icon: '⚡', god: 'Zeus',
    text: 'On Play: Lightning strikes ALL 3 Places — -2 Power to every enemy card on the board!',
    onPlay: 'zeus_storm', val: 2
  }
};

export const DRAFTABLE_DEITY_IDS = Object.values(PU_CARDS)
  .filter((c) => c.cost >= 1 && !c.hollow && c.id !== 'miracle_spark' && c.id !== 'mjolnir_hammer')
  .map((c) => c.id);

export const RUNE_EPIC_LEGENDARY_IDS = Object.values(PU_CARDS)
  .filter((c) => (c.rarity === 'Epic' || c.rarity === 'Legendary') && c.id !== 'mjolnir_hammer')
  .map((c) => c.id);

export function getPuCardDef(id) {
  return PU_CARDS[id] || PU_CARDS.espresso_shot;
}

// =========================================================================
// 5. ROGUELIKE BOSS ENCOUNTERS (WITH PHASE 2 ENRAGE AT <50% HP!)
// =========================================================================
export const PU_ENCOUNTERS = [
  {
    id: 'shadow_retail',
    name: 'Shadow Manager & Hollow Clerks',
    icon: '🌫️',
    title: 'Act I · Gray Strip-Mall Clash',
    hp1v1: 24,
    hp2v2: 36,
    phase2Desc: 'At <50% HP: Spawns a 3-Power Hollow Clerk into a random lane every turn!',
    deck: ['hollow_blade', 'hollow_parcel', 'barista_brawl', 'shadow_hex', 'artemis_ranger', 'anubis_guard', 'poseidon_janitor', 'eris_influencer', 'ares_barista', 'loki_tech']
  },
  {
    id: 'loreley_boss',
    name: 'Loreley, Hollow Pop Siren',
    icon: '🎤',
    title: 'Act II · Neon Concert Hall Elite',
    hp1v1: 30,
    hp2v2: 44,
    phase2Desc: 'At <50% HP: Encore Charm drains -1 Power from ALL your cards at Center Place each turn!',
    deck: ['loreley_idol', 'siren_mic', 'encore_hook', 'dionysus_bartender', 'hekate_tarot', 'shadow_hex', 'themis_scales', 'freya_enchanter', 'loki_tech', 'hades_subway']
  },
  {
    id: 'uber_zeus',
    name: 'Uber Zeus & Apathy, Matron of Nothing',
    icon: '⚡',
    title: 'Act III · Ascension Final Boss!',
    hp1v1: 38,
    hp2v2: 54,
    phase2Desc: 'At <50% HP: Ascension Thunder strikes your strongest lane for -2 Power & Uber Zeus gains +1 Energy!',
    deck: ['zeus_awakened', 'odin_pawnshop', 'prometheus_spark', 'themis_scales', 'ares_barista', 'thor_foreman', 'hekate_tarot', 'hades_subway', 'eris_influencer', 'amaterasu_ramen', 'freya_enchanter']
  }
];
