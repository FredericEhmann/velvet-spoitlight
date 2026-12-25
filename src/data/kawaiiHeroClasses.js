// Velvet & Spotlight — 🌸⚔️ MASTER 36 KAWAII HERO CLASSES ROSTER
// Shared across Slay the Spire 2 Co-Op, Velvet Legends 2v2 MOBA, Hearthstone 2v2, Magic 2v2 & Arcade Hub!
// Includes ALL 36 iconic fantasy, sci-fi, comic, MLBB (including Balmog, Estelle, Odetta, Pharsia,
// Raphaela, Valen & Zhaskor!), and Bloody Roar–inspired kawaii heroes with:
//   • Hand-crafted chibi SVG + Canvas visuals
//   • Balanced modest Starter Cards (`spireCards`, NEVER offered again in rewards/shops!)
//   • Overpowered Class-Specific Draftable Cards (`spireRewardCards`, differentiated per Hero in Rewards & Shop!)
//   • Stackable Starting Relics (double Hero = double Starting Relic!) & full MOBA kits!

const ACTIVE_HERO_STORAGE_KEY = 'velvet_active_kawaii_hero_v1';

export const KAWAII_HERO_CLASSES = [
  {
    id: 'knight',
    name: 'Knight',
    title: 'Shatter-Shield Vulnerability Champion',
    role: 'Vulnerability Bruiser',
    icon: '⚔️',
    colA: '#fde68a',
    colB: '#b91c1c',
    accent: '#fbbf24',
    badgeCol: '#f87171',
    look: 'knight',
    maxHp: 84,
    mobaHp: 780,
    melee: true,
    relic: {
      id: 'kh_knight_blood',
      icon: '💥',
      name: 'Shatter Crest',
      desc: 'Vulnerable enemies take +75% dmg (+25% per extra copy!) & Heal +5 HP after combat.'
    },
    aiAction: { kind: 'attack_vuln', dmg: 7, vuln: 2, block: 4, label: 'Shatter Bash' },
    spireCards: [
      { id: 'kh_knight_bash', name: 'Chibi Bash', type: 'attack', cost: 2, icon: '🔨', dmg: 8, upgDmg: 11, vuln: 2, upgVuln: 3, isStarter: true, desc: 'Deal {dmg} dmg & apply {vuln} Vulnerable.' },
      { id: 'kh_knight_iron', name: 'Armor Crack', type: 'defense', cost: 1, icon: '🛡️', dmg: 5, upgDmg: 8, block: 5, upgBlock: 7, vuln: 1, isStarter: true, desc: 'Deal {dmg} dmg, +{block} Block & 1 Vulnerable.' },
      { id: 'kh_knight_stance', name: 'Opening Feint', type: 'skill', cost: 1, icon: '🎯', block: 6, upgBlock: 9, vuln: 2, isStarter: true, desc: 'Gain {block} Block & expose target with 2 Vulnerable.' }
    ],
    spireRewardCards: [
      { id: 'kh_knight_dropkick', name: 'Shatter Dropkick', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🦵', dmg: 12, upgDmg: 17, ifVulnEnergy: 2, ifVulnDraw: 2, desc: 'Deal {dmg} dmg! If target is VULNERABLE: +2 Shared Mana & Draw 2 cards!' },
      { id: 'kh_knight_thunderclap', name: 'Sundering Shockwave', type: 'attack', rarity: 'uncommon', cost: 1, icon: '⚡', dmg: 12, upgDmg: 18, vuln: 3, upgVuln: 4, aoe: true, desc: 'Hit ALL enemies for {dmg} dmg & apply {vuln} Vulnerable to ALL!' },
      { id: 'kh_knight_inflame', name: 'Aegis of Broken Armor', type: 'power', rarity: 'uncommon', cost: 1, icon: '🔥', block: 12, upgBlock: 18, strength: 3, upgStrength: 5, ifAnyVulnBlock: 14, ifAnyVulnStr: 3, desc: '+{block} Block & +{strength} Str (If ANY foe is VULNERABLE: +14 bonus Block & +3 more Str!).' },
      { id: 'kh_knight_execution', name: 'Executioner’s Shatter', type: 'attack', rarity: 'rare', cost: 2, icon: '⚔️', dmg: 19, upgDmg: 26, ifVulnDoubleDmg: true, vulnBonusPerStack: 4, desc: 'Deal {dmg} dmg (+4 per Vuln stack) — DEALS 2× DOUBLE DAMAGE to Vulnerable foes!' },
      { id: 'kh_knight_verdict', name: 'Ruinous Verdict', type: 'attack', rarity: 'rare', cost: 2, icon: '💥', dmg: 16, upgDmg: 23, aoe: true, doubleVuln: true, ifAnyVulnHeal: 10, desc: 'DOUBLE Vulnerable on ALL foes, blast ALL for {dmg} dmg & Heal +10 HP if any foe is Vulnerable!' }
    ],
    mobaKit: {
      speed: 205, range: 140, aaDmg: 31, aaCd: 0.46,
      s1: { name: 'Bash Slam', icon: '🔨', color: '#f87171', cd: 3.6, cost: 12, kind: 'execute_cone', range: 220, dmg: 66, desc: 'Heavy knight bash dealing crisp cleave damage!' },
      s2: { name: 'Iron Aegis', icon: '🛡️', color: '#fbbf24', cd: 4.8, cost: 14, kind: 'shield_surge', range: 165, shield: 150, speedBuff: 2.5, desc: 'Raises glowing knight shield + charge speed!' },
      ult: { name: 'Valor Charge', icon: '⚔️', color: '#fde047', cd: 10.0, cost: 24, kind: 'leap_aoe', range: 300, radius: 135, dmg: 148, stun: 1.4, shield: 100, desc: 'Leaps into battle slamming the ground with golden light!' }
    }
  },
  {
    id: 'ninja',
    name: 'Ninja',
    title: 'Venom Blossom Shinobi',
    role: 'Poison Assassin',
    icon: '🥷',
    colA: '#86efac',
    colB: '#166534',
    accent: '#a3e635',
    badgeCol: '#4ade80',
    look: 'ninja',
    maxHp: 70,
    mobaHp: 560,
    melee: false,
    relic: { id: 'kh_ninja_ring', icon: '🐍', name: 'Venom Kunai', desc: 'Draw +2 extra cards on Turn 1 & +2 Poison per Poison card.' },
    aiAction: { kind: 'poison', dmg: 4, poison: 4, label: 'Venom Shuriken' },
    spireCards: [
      { id: 'kh_ninja_poison', name: 'Kunai Venom', type: 'skill', cost: 1, icon: '☠️', poison: 4, upgPoison: 6, isStarter: true, desc: 'Apply {poison} Poison (ticks HP every turn!).' },
      { id: 'kh_ninja_shiv', name: 'Mini Shiv', type: 'attack', cost: 0, icon: '🗡️', dmg: 4, upgDmg: 6, isStarter: true, desc: '0 Energy! Deal {dmg} swift shinobi damage.' },
      { id: 'kh_ninja_smoke', name: 'Smoke Cloak', type: 'defense', cost: 1, icon: '💨', block: 6, upgBlock: 9, draw: 1, isStarter: true, desc: 'Gain {block} Block & Draw 1 card.' }
    ],
    spireRewardCards: [
      { id: 'kh_ninja_catalyst', name: 'Venom Storm Burst', type: 'skill', rarity: 'uncommon', cost: 2, icon: '🧪', dmg: 14, upgDmg: 20, poison: 12, upgPoison: 18, aoe: true, desc: 'Splash ALL enemies for {dmg} dmg & {poison} Poison!' },
      { id: 'kh_ninja_fan', name: 'Thousand-Blade Fan', type: 'attack', rarity: 'uncommon', cost: 0, icon: '🌪️', dmg: 11, upgDmg: 16, draw: 2, poison: 4, desc: '0 Energy! Deal {dmg} dmg, +4 Poison & Draw 2 cards!' },
      { id: 'kh_ninja_tripler', name: 'Blight Catalyst', type: 'skill', rarity: 'rare', cost: 1, icon: '☠️', doublePoison: true, draw: 1, desc: 'TRIPLE/DOUBLE all Poison stacks on target enemy & Draw 1!' },
      { id: 'kh_ninja_lotus', name: 'Crimson Death Lotus', type: 'attack', rarity: 'rare', cost: 2, icon: '🌸', dmg: 26, upgDmg: 36, poison: 15, upgPoison: 22, aoe: true, block: 12, desc: 'OVERPOWERED! {dmg} AoE dmg, {poison} Poison ALL & +12 Block!' }
    ],
    mobaKit: {
      speed: 228, range: 260, aaDmg: 25, aaCd: 0.36,
      s1: { name: 'Poison Kunai', icon: '🗡️', color: '#4ade80', cd: 2.5, cost: 10, kind: 'twin_wind', range: 345, dmg: 54, desc: 'Throws twin venom kunai slicing through enemies!' },
      s2: { name: 'Smoke Dash', icon: '💨', color: '#86efac', cd: 4.0, cost: 12, kind: 'dash_dmg', range: 210, dmg: 62, slow: 2.0, desc: 'Shadow-dashes through foes leaving slowing venom smoke!' },
      ult: { name: 'Venom Lotus', icon: '☠️', color: '#a3e635', cd: 9.5, cost: 24, kind: 'dot_zone', range: 320, radius: 135, dmg: 34, slow: 2.5, dur: 3.4, desc: 'Unleashes a deadly emerald poison cloud melting enemies!' }
    }
  },
  {
    id: 'defect',
    name: 'Defect',
    title: 'Arcane Chibi Automaton',
    role: 'Lightning Channeler',
    icon: '🤖',
    colA: '#bae6fd',
    colB: '#0369a1',
    accent: '#38bdf8',
    badgeCol: '#38bdf8',
    look: 'defect',
    maxHp: 74,
    mobaHp: 580,
    melee: false,
    relic: { id: 'kh_defect_core', icon: '⚡', name: 'Cracked Core', desc: 'Channels 1 Lightning at combat start (+5 AoE/turn per copy!).' },
    aiAction: { kind: 'orb', dmg: 6, orb: 'lightning', label: 'Channel Lightning' },
    spireCards: [
      { id: 'kh_defect_zap', name: 'Cute Zap', type: 'skill', cost: 1, icon: '⚡', orb: 'lightning', dmg: 4, upgDmg: 7, isStarter: true, desc: 'Deal {dmg} dmg & Channel 1 Lightning.' },
      { id: 'kh_defect_frost', name: 'Frost Core', type: 'defense', cost: 1, icon: '❄️', orb: 'frost', block: 6, upgBlock: 9, isStarter: true, desc: 'Gain {block} Block & Channel 1 Frost (+Block/turn).' },
      { id: 'kh_defect_spark', name: 'Static Pulse', type: 'attack', cost: 1, icon: '🔋', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Deal {dmg} crisp electric damage.' }
    ],
    spireRewardCards: [
      { id: 'kh_defect_dual', name: 'Hyper Beam', type: 'attack', rarity: 'rare', cost: 2, icon: '💥', dmg: 32, upgDmg: 44, aoe: true, orb: 'lightning', desc: 'OVERPOWERED! Blasts ALL enemies for {dmg} plasma dmg & Channels Lightning!' },
      { id: 'kh_defect_storm', name: 'Electrodynamics Storm', type: 'power', rarity: 'rare', cost: 2, icon: '🌩️', orb: 'lightning', orbCount: 3, dmg: 14, upgDmg: 20, aoe: true, desc: 'Channel THREE Lightning at once & zap ALL enemies for {dmg}!' },
      { id: 'kh_defect_glacier', name: 'Glacier Matrix', type: 'defense', rarity: 'uncommon', cost: 2, icon: '🧊', block: 18, upgBlock: 25, orb: 'frost', orbCount: 2, desc: 'Gain {block} Block & Channel TWO Frost!' },
      { id: 'kh_defect_overclock', name: 'Turbo Capacitor', type: 'skill', rarity: 'uncommon', cost: 0, icon: '⚡', energy: 2, upgEnergy: 3, draw: 2, orb: 'lightning', desc: '0 Energy! +{energy} Shared Mana, Draw 2 & Channel 1 Lightning!' }
    ],
    mobaKit: {
      speed: 208, range: 280, aaDmg: 24, aaCd: 0.42,
      s1: { name: 'Lightning Surge', icon: '⚡', color: '#38bdf8', cd: 3.0, cost: 12, kind: 'homing_smite', range: 315, dmg: 58, slow: 1.8, desc: 'Zaps up to 3 enemies with auto-homing lightning!' },
      s2: { name: 'Frost Core', icon: '❄️', color: '#7dd3fc', cd: 4.5, cost: 14, kind: 'stun_orb', range: 335, radius: 85, dmg: 60, stun: 1.3, desc: 'Freezes an area solid with crystalline Frost!' },
      ult: { name: 'Hyperbeam', icon: '🔥', color: '#38bdf8', cd: 10.5, cost: 26, kind: 'channel_beam', range: 430, dmg: 33, dur: 2.3, desc: 'Channels a massive steerable plasma beam!' }
    }
  },
  {
    id: 'druid',
    name: 'Druid',
    title: 'Green Ramp Colossus Keeper',
    role: 'Mana Ramp & Titans',
    icon: '🌿',
    colA: '#bbf7d0',
    colB: '#15803d',
    accent: '#4ade80',
    badgeCol: '#34d399',
    look: 'druid',
    maxHp: 82,
    mobaHp: 640,
    melee: false,
    relic: { id: 'kh_druid_seed', icon: '🌱', name: 'Bloom Leyline', desc: 'SHARED RAMP! +1 PERMANENT Shared Party Max Mana at battle start & +5 Party Block!' },
    aiAction: { kind: 'summon', dmg: 7, summon: '🌳 Ancient Treant', label: 'Call Ancient Treant' },
    spireCards: [
      { id: 'kh_druid_ramp', name: 'Wild Sprout', type: 'virtue', cost: 1, icon: '🌱', maxEnergy: 1, draw: 1, upgDraw: 2, isStarter: true, desc: 'RAMP! +1 Shared Max Mana & Draw {draw} card.' },
      { id: 'kh_druid_bark', name: 'Barkskin Shield', type: 'defense', cost: 1, icon: '🍃', block: 7, upgBlock: 10, heal: 2, isStarter: true, desc: 'Gain {block} Block & Heal 2 HP.' },
      { id: 'kh_druid_thorn', name: 'Thorn Whip', type: 'attack', cost: 1, icon: '🌿', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Whip foe with living vines for {dmg} dmg.' }
    ],
    spireRewardCards: [
      { id: 'kh_druid_dork', name: 'Sylvan Nourish', type: 'coop', rarity: 'uncommon', cost: 2, icon: '🍃', maxEnergy: 2, draw: 3, upgDraw: 4, block: 14, upgBlock: 20, desc: 'MEGA RAMP & VALUE! +2 Shared Max Mana, Draw {draw} cards & +{block} Party Block!' },
      { id: 'kh_druid_titan', name: 'Call Ancient Treant', type: 'defense', rarity: 'uncommon', cost: 2, icon: '🌳', summon: '🌳 Ancient Treant', block: 20, upgBlock: 28, draw: 2, desc: 'BIG GUY! Summon 🌳 Ancient Treant, +{block} Block & Draw 2!' },
      { id: 'kh_druid_crater', name: 'Craterhoof Stampede', type: 'attack', rarity: 'rare', cost: 3, icon: '🦖', dmg: 26, upgDmg: 36, aoe: true, strength: 5, upgStrength: 8, desc: 'STAMPEDE! {dmg} AoE dmg ALL foes & +{strength} Strength for whole team!' },
      { id: 'kh_druid_overwhelm', name: 'Worldtree Colossus', type: 'attack', rarity: 'rare', cost: 4, icon: '🦕', dmg: 52, upgDmg: 72, aoe: true, block: 20, upgBlock: 28, summon: '🐉 Wurm', heal: 12, upgHeal: 18, desc: 'COLOSSUS! {dmg} AoE dmg ALL foes, +{block} Block, +{heal} HP & Summon 🐉 Wurm!' }
    ],
    mobaKit: {
      speed: 210, range: 265, aaDmg: 22, aaCd: 0.44,
      s1: { name: 'Vine Lash', icon: '🌿', color: '#34d399', cd: 3.2, cost: 12, kind: 'stun_orb', range: 330, radius: 84, dmg: 56, stun: 1.25, desc: 'Roots foes in blooming sakura vines!' },
      s2: { name: 'Bloom Heal', icon: '🌸', color: '#86efac', cd: 4.4, cost: 14, kind: 'ally_heal_link', range: 280, heal: 135, shield: 65, desc: 'Links nature petals healing both you & ally!' },
      ult: { name: 'Grove Sanctuary', icon: '🌳', color: '#4ade80', cd: 10.5, cost: 25, kind: 'sanctuary_heal', range: 210, radius: 190, heal: 225, shield: 110, dur: 3.2, desc: 'Blooms an enchanted forest sanctuary healing your team!' }
    }
  },
  {
    id: 'dark_druid',
    name: 'Dark Druid',
    title: 'Golgari Blight-Ramp Titan',
    role: 'Dark Ramp & Wurms',
    icon: '🍄',
    colA: '#d8b4fe',
    colB: '#4c1d95',
    accent: '#a3e635',
    badgeCol: '#a855f7',
    look: 'dark_druid',
    maxHp: 78,
    mobaHp: 580,
    melee: false,
    relic: { id: 'kh_ddruid_spore', icon: '🍄', name: 'Golgari Blight Leyline', desc: 'DARK RAMP! +1 PERMANENT Shared Party Max Mana at battle start & 4 Poison to ALL foes!' },
    aiAction: { kind: 'summon', dmg: 7, summon: '🍄 Blight Titan', label: 'Awaken Blight Titan' },
    spireCards: [
      { id: 'kh_ddruid_ritual', name: 'Spore Ritual', type: 'shadow', cost: 1, icon: '💀', maxEnergy: 1, energy: 1, upgEnergy: 2, selfDmg: 2, isStarter: true, desc: 'DARK RAMP! Pay 2 HP: +1 Shared Max Mana & +{energy} Mana now.' },
      { id: 'kh_ddruid_rot', name: 'Bramble Spore', type: 'shadow', cost: 1, icon: '🍄', dmg: 5, upgDmg: 8, poison: 3, upgPoison: 5, isStarter: true, desc: 'Deal {dmg} dmg & apply {poison} Poison.' },
      { id: 'kh_ddruid_carapace', name: 'Fungal Carapace', type: 'defense', cost: 1, icon: '🥀', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} dark fungal Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_ddruid_spore', name: 'Golgari Soul-Harvest', type: 'shadow', rarity: 'uncommon', cost: 2, icon: '🍄', maxEnergy: 2, draw: 3, upgDraw: 4, poison: 12, upgPoison: 18, aoe: true, desc: 'RAMP & VALUE! +2 Shared Max Mana, Draw {draw} cards & {poison} Poison ALL foes!' },
      { id: 'kh_ddruid_wurm', name: 'Awaken Blight-Titan', type: 'attack', rarity: 'uncommon', cost: 2, icon: '🐍', dmg: 28, upgDmg: 40, summon: '🍄 Blight Titan', draw: 2, heal: 8, upgHeal: 12, desc: 'BIG GUY! {dmg} dmg, Summon 🍄 Blight Titan, +{heal} HP & Draw 2!' },
      { id: 'kh_ddruid_pact', name: 'Overgrown Dark Pact', type: 'shadow', rarity: 'uncommon', cost: 0, icon: '🌑', maxEnergy: 1, energy: 3, draw: 2, selfDmg: 3, desc: '0 Energy! Pay 3 HP: +1 Max Mana, +3 Mana NOW & Draw 2!' },
      { id: 'kh_ddruid_harvest', name: 'Golgari World-Eater', type: 'shadow', rarity: 'rare', cost: 4, icon: '🌑', dmg: 54, upgDmg: 74, aoe: true, poison: 14, upgPoison: 20, heal: 16, upgHeal: 24, draw: 2, desc: 'COLOSSUS! {dmg} AoE dmg ALL foes, {poison} Poison ALL, +{heal} HP & Draw 2!' }
    ],
    mobaKit: {
      speed: 208, range: 275, aaDmg: 23, aaCd: 0.44,
      s1: { name: 'Rot Spores', icon: '🍄', color: '#a855f7', cd: 3.4, cost: 13, kind: 'dot_zone', range: 320, radius: 96, dmg: 22, slow: 2.2, dur: 3.2, desc: 'Drops a toxic spore patch slowing & melting foes!' },
      s2: { name: 'Bramble Wave', icon: '🥀', color: '#c084fc', cd: 3.6, cost: 13, kind: 'line', range: 375, dmg: 68, slow: 2.0, desc: 'Sends cursed thorns piercing down the lane!' },
      ult: { name: 'Eclipse Storm', icon: '🌑', color: '#a3e635', cd: 10.5, cost: 26, kind: 'windstorm', range: 330, radius: 145, dmg: 158, dur: 1.25, desc: 'Pulls enemies into an eclipse bramble cyclone!' }
    }
  },
  {
    id: 'priest',
    name: 'Priest',
    title: 'Radiant Halo Cleric',
    role: 'Holy Healer',
    icon: '✨',
    colA: '#fefce8',
    colB: '#ca8a04',
    accent: '#fde047',
    badgeCol: '#fde047',
    look: 'priest',
    maxHp: 74,
    mobaHp: 600,
    melee: false,
    relic: { id: 'kh_priest_chalice', icon: '🕊️', name: 'Angel Chalice', desc: 'Healing cards restore +3 bonus HP (stacks per copy!).' },
    aiAction: { kind: 'heal_block', heal: 8, block: 4, label: 'Holy Mend' },
    spireCards: [
      { id: 'kh_priest_heal', name: 'Gentle Mend', type: 'virtue', cost: 1, icon: '💖', heal: 6, upgHeal: 9, block: 4, upgBlock: 6, isStarter: true, desc: 'Restore {heal} HP & grant {block} Holy Block.' },
      { id: 'kh_priest_smite', name: 'Sun Spark', type: 'virtue', cost: 1, icon: '☀️', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Call down sunlight for {dmg} pure damage.' },
      { id: 'kh_priest_ward', name: 'Halo Ward', type: 'defense', cost: 1, icon: '🕊️', block: 7, upgBlock: 10, isStarter: true, desc: 'Shield squad with {block} luminous Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_priest_hymn', name: 'Hymn of Dawn', type: 'coop', rarity: 'uncommon', cost: 2, icon: '🕊️', block: 22, upgBlock: 32, heal: 14, upgHeal: 20, draw: 2, desc: 'OVERPOWERED! +{block} Block, Heal {heal} HP & Draw 2 cards!' },
      { id: 'kh_priest_nova', name: 'Supernova Blessing', type: 'virtue', rarity: 'uncommon', cost: 2, icon: '☀️', dmg: 22, upgDmg: 30, aoe: true, heal: 12, upgHeal: 18, desc: 'Scorch ALL foes for {dmg} dmg & Heal squad +{heal} HP!' },
      { id: 'kh_priest_seraph', name: 'Seraphim Ascension', type: 'power', rarity: 'rare', cost: 1, icon: '👼', strength: 4, upgStrength: 6, heal: 18, upgHeal: 26, block: 16, desc: '+{strength} Str, +{heal} HP & +16 Holy Block!' },
      { id: 'kh_priest_miracle', name: 'Miracle of Starlight', type: 'virtue', rarity: 'rare', cost: 2, icon: '🌟', heal: 30, upgHeal: 42, block: 24, upgBlock: 34, energy: 2, draw: 2, desc: 'FULL RESET! +{heal} HP, +{block} Block, +2 Mana & Draw 2!' }
    ],
    mobaKit: {
      speed: 208, range: 270, aaDmg: 22, aaCd: 0.44,
      s1: { name: 'Holy Smite', icon: '☀️', color: '#fde047', cd: 2.8, cost: 12, kind: 'homing_smite', range: 315, dmg: 56, slow: 1.8, desc: 'Smites up to 3 enemies with radiant bolts!' },
      s2: { name: 'Divine Grace', icon: '💖', color: '#86efac', cd: 4.2, cost: 14, kind: 'ally_heal_speed', range: 260, heal: 145, speedBuff: 2.8, desc: 'Heals you & ally + grants holy haste!' },
      ult: { name: 'Halo Beam', icon: '🌟', color: '#fef08a', cd: 10.0, cost: 26, kind: 'stun_beam', range: 390, dmg: 138, stun: 1.65, desc: 'Blasts a wide radiant sunbeam stunning all foes!' }
    }
  },
  {
    id: 'shadow_priest',
    name: 'Shadow Priest',
    title: 'Void Whisper Mystic',
    role: 'Mind Drain',
    icon: '🔮',
    colA: '#e9d5ff',
    colB: '#581c87',
    accent: '#f472b6',
    badgeCol: '#c084fc',
    look: 'shadow_priest',
    maxHp: 70,
    mobaHp: 550,
    melee: false,
    relic: { id: 'kh_spriest_eye', icon: '👁️', name: 'Void Prism', desc: 'Every Shadow card played drains +3 HP (stacks per copy!).' },
    aiAction: { kind: 'drain', dmg: 8, heal: 4, label: 'Mind Flay' },
    spireCards: [
      { id: 'kh_spriest_flay', name: 'Mind Flay', type: 'shadow', cost: 1, icon: '🔮', dmg: 6, upgDmg: 9, weak: 1, doom: 5, upgDoom: 8, isStarter: true, desc: 'Deal {dmg} psychic dmg, 1 Weak & {doom} Doom.' },
      { id: 'kh_spriest_drain', name: 'Shadow Sip', type: 'shadow', cost: 1, icon: '💜', dmg: 5, upgDmg: 8, heal: 4, upgHeal: 6, isStarter: true, desc: 'Deal {dmg} dmg & Drain {heal} HP.' },
      { id: 'kh_spriest_veil', name: 'Shadow Veil', type: 'defense', cost: 1, icon: '🌑', block: 6, upgBlock: 9, isStarter: true, desc: 'Gain {block} shadow Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_spriest_scream', name: 'Psychic Scream', type: 'shadow', rarity: 'uncommon', cost: 2, icon: '👁️', dmg: 22, upgDmg: 32, vuln: 3, weak: 2, aoe: true, desc: 'Terrify ALL foes: {dmg} AoE dmg, 3 Vuln & 2 Weak!' },
      { id: 'kh_spriest_devour', name: 'Devouring Plague', type: 'shadow', rarity: 'uncommon', cost: 1, icon: '💜', dmg: 16, upgDmg: 24, heal: 14, upgHeal: 20, poison: 8, desc: 'Drain {dmg} dmg, Heal {heal} HP & +8 Shadow Burn!' },
      { id: 'kh_spriest_form', name: 'Voidform Ascension', type: 'power', rarity: 'rare', cost: 1, icon: '🌌', strength: 5, upgStrength: 8, energy: 2, draw: 2, desc: '+{strength} Str, +2 Shared Mana & Draw 2!' },
      { id: 'kh_spriest_eclipse', name: 'Abyssal Mind-Melt', type: 'shadow', rarity: 'rare', cost: 2, icon: '🔮', dmg: 38, upgDmg: 52, aoe: true, heal: 18, upgHeal: 26, vuln: 2, doom: 16, upgDoom: 24, desc: 'OVERPOWERED! {dmg} AoE dmg ALL foes, +{heal} HP, 2 Vuln & {doom} Doom!' }
    ],
    mobaKit: {
      speed: 208, range: 280, aaDmg: 24, aaCd: 0.43,
      s1: { name: 'Mind Spike', icon: '🔮', color: '#c084fc', cd: 3.0, cost: 13, kind: 'line', range: 380, dmg: 70, slow: 1.8, desc: 'Pierces enemies with a violet void lance!' },
      s2: { name: 'Void Orb', icon: '👁️', color: '#e879f9', cd: 4.5, cost: 15, kind: 'stun_orb', range: 340, radius: 85, dmg: 64, stun: 1.35, desc: 'Detonates a psychic fear orb stunning enemies!' },
      ult: { name: 'Void Beam', icon: '💜', color: '#a855f7', cd: 10.5, cost: 26, kind: 'channel_beam', range: 420, dmg: 32, dur: 2.3, desc: 'Channels a relentless mind-flaying void laser!' }
    }
  },
  {
    id: 'paladin',
    name: 'Paladin',
    title: 'Golden Aegis Guardian',
    role: 'Holy Tank',
    icon: '🛡️',
    colA: '#fef3c7',
    colB: '#d97706',
    accent: '#fde047',
    badgeCol: '#fbbf24',
    look: 'paladin',
    maxHp: 88,
    mobaHp: 840,
    melee: true,
    relic: { id: 'kh_pal_aegis', icon: '🛡️', name: 'Sun Aegis', desc: 'Start every battle with +10 Party Block (stacks per copy!).' },
    aiAction: { kind: 'block_big', block: 10, dmg: 4, label: 'Aegis Shield' },
    spireCards: [
      { id: 'kh_pal_hammer', name: 'Light Hammer', type: 'virtue', cost: 1, icon: '🔨', dmg: 6, upgDmg: 9, weak: 1, isStarter: true, desc: 'Deal {dmg} dmg & apply 1 Weak.' },
      { id: 'kh_pal_consec', name: 'Sun Step', type: 'virtue', cost: 1, icon: '✨', dmg: 5, upgDmg: 8, aoe: true, block: 4, upgBlock: 6, isStarter: true, desc: 'Hit ALL foes for {dmg} dmg & +{block} Block.' },
      { id: 'kh_pal_shield', name: 'Buckler Raise', type: 'defense', cost: 1, icon: '🛡️', block: 8, upgBlock: 11, isStarter: true, desc: 'Gain {block} golden Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_pal_bubble', name: 'Divine Bubble Fortress', type: 'defense', rarity: 'uncommon', cost: 2, icon: '🌟', block: 32, upgBlock: 44, heal: 12, upgHeal: 18, desc: 'UNBREAKABLE! +{block} golden Block & Heal {heal} HP!' },
      { id: 'kh_pal_kings', name: 'Blessing of Kings', type: 'power', rarity: 'uncommon', cost: 1, icon: '👑', strength: 5, upgStrength: 7, block: 14, upgBlock: 20, draw: 1, desc: '+{strength} Str, +{block} Block & Draw 1!' },
      { id: 'kh_pal_judgment', name: 'Grand Sun Judgment', type: 'virtue', rarity: 'rare', cost: 2, icon: '⚡', dmg: 30, upgDmg: 42, aoe: true, weak: 3, block: 18, desc: 'Smite ALL foes for {dmg} dmg, 3 Weak & +18 Block!' },
      { id: 'kh_pal_layhands', name: 'Lay on Hands', type: 'virtue', rarity: 'rare', cost: 2, icon: '💖', heal: 34, upgHeal: 48, draw: 3, block: 16, desc: 'LEGENDARY! Restore {heal} HP, +16 Block & Draw 3!' }
    ],
    mobaKit: {
      speed: 202, range: 138, aaDmg: 30, aaCd: 0.48,
      s1: { name: 'Holy Wave', icon: '🔨', color: '#fde047', cd: 3.6, cost: 12, kind: 'tigreal_wave', range: 270, dmg: 46, slow: 2.0, desc: 'Sends golden shockwaves slamming enemies!' },
      s2: { name: 'Divine Shield', icon: '🛡️', color: '#fbbf24', cd: 4.8, cost: 14, kind: 'shield_surge', range: 170, shield: 175, speedBuff: 2.6, desc: 'Huge golden invulnerable shield + sprint!' },
      ult: { name: 'Judgment', icon: '🌟', color: '#fef08a', cd: 10.5, cost: 26, kind: 'tigreal_implosion', range: 190, radius: 190, dmg: 134, stun: 1.8, shield: 145, desc: 'Pulls nearby enemies in golden light & stuns!' }
    }
  },
  {
    id: 'dark_knight',
    name: 'Dark Knight',
    title: 'Abyssal Runeblade',
    role: 'Blood Bruiser',
    icon: '🖤',
    colA: '#fda4af',
    colB: '#4c0519',
    accent: '#e11d48',
    badgeCol: '#f43f5e',
    look: 'dark_knight',
    maxHp: 82,
    mobaHp: 760,
    melee: true,
    relic: { id: 'kh_dk_blade', icon: '🗡️', name: 'Soul Runeblade', desc: 'Gain +2 Strength whenever you take self-HP damage (stacks per copy!).' },
    aiAction: { kind: 'drain', dmg: 9, heal: 4, label: 'Blood Cleave' },
    spireCards: [
      { id: 'kh_dk_slash', name: 'Blood Cut', type: 'shadow', cost: 1, icon: '🩸', dmg: 9, upgDmg: 13, selfDmg: 2, isStarter: true, desc: 'Pay 2 HP to slash for {dmg} dmg (triggers Runeblade!).' },
      { id: 'kh_dk_siphon', name: 'Soul Tap', type: 'shadow', cost: 1, icon: '🖤', dmg: 6, upgDmg: 9, heal: 4, upgHeal: 6, isStarter: true, desc: 'Deal {dmg} dmg & steal {heal} HP.' },
      { id: 'kh_dk_plate', name: 'Dark Plate', type: 'defense', cost: 1, icon: '🛡️', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} obsidian Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_dk_abyss', name: 'Abyssal Obliterate', type: 'shadow', rarity: 'uncommon', cost: 2, icon: '⚔️', dmg: 30, upgDmg: 42, aoe: true, vuln: 2, selfDmg: 3, desc: 'Pay 3 HP: Hit ALL foes for {dmg} dmg & 2 Vuln!' },
      { id: 'kh_dk_pact', name: 'Crimson Bloodlust', type: 'power', rarity: 'uncommon', cost: 0, icon: '🩸', selfDmg: 3, strength: 6, upgStrength: 9, energy: 2, draw: 2, desc: '0 Energy! Pay 3 HP: +{strength} Str, +2 Mana & Draw 2!' },
      { id: 'kh_dk_reaper', name: 'Runeblade Execution', type: 'shadow', rarity: 'rare', cost: 2, icon: '💀', dmg: 36, upgDmg: 50, heal: 18, upgHeal: 25, doom: 14, upgDoom: 22, desc: 'BRUTAL! Deal {dmg} dmg, lifesteal +{heal} HP & inflict {doom} Doom!' },
      { id: 'kh_dk_cataclysm', name: 'Bloodmoon Cataclysm', type: 'shadow', rarity: 'rare', cost: 3, icon: '🌑', dmg: 44, upgDmg: 60, aoe: true, heal: 20, selfDmg: 4, desc: 'Pay 4 HP: {dmg} AoE dmg ALL foes & Heal +20 HP!' }
    ],
    mobaKit: {
      speed: 212, range: 142, aaDmg: 34, aaCd: 0.44,
      s1: { name: 'Blood Lunge', icon: '🩸', color: '#f43f5e', cd: 3.6, cost: 11, kind: 'dash_dmg', range: 200, dmg: 64, slow: 1.8, desc: 'Lunges with cursed runeblade!' },
      s2: { name: 'Dark Whirl', icon: '🖤', color: '#be123c', cd: 4.8, cost: 13, kind: 'whirlwind', range: 115, radius: 110, dmg: 26, dur: 2.6, desc: 'Spins cursed runeblade shredding enemies!' },
      ult: { name: 'Soul Execute', icon: '💀', color: '#fb7185', cd: 9.5, cost: 22, kind: 'execute_cone', range: 245, dmg: 148, desc: 'Massive dark execute slash!' }
    }
  },
  {
    id: 'elemental_mage',
    name: 'Elemental Mage',
    title: 'Tri-Element Chibi Archmage',
    role: 'Burst Mage',
    icon: '🔥',
    colA: '#fed7aa',
    colB: '#ea580c',
    accent: '#38bdf8',
    badgeCol: '#fb923c',
    look: 'elemental_mage',
    maxHp: 68,
    mobaHp: 530,
    melee: false,
    relic: { id: 'kh_mage_hat', icon: '🧙', name: 'Tri-Star Hat', desc: 'First card each turn applies +4 Burn (stacks per copy!).' },
    aiAction: { kind: 'aoe', dmg: 7, label: 'Tri-Element Nova' },
    spireCards: [
      { id: 'kh_mage_fire', name: 'Ember Bolt', type: 'attack', cost: 1, icon: '🔥', dmg: 7, upgDmg: 10, poison: 2, isStarter: true, desc: 'Deal {dmg} dmg & +2 Burn.' },
      { id: 'kh_mage_frost', name: 'Chill Barrier', type: 'defense', cost: 1, icon: '❄️', block: 6, upgBlock: 9, weak: 1, isStarter: true, desc: 'Gain {block} Block & apply 1 Weak.' },
      { id: 'kh_mage_spark', name: 'Arcane Dart', type: 'attack', cost: 1, icon: '⚡', dmg: 5, upgDmg: 8, aoe: true, isStarter: true, desc: 'Hit ALL enemies for {dmg} arcane dmg.' }
    ],
    spireRewardCards: [
      { id: 'kh_mage_chain', name: 'Chain Lightning Tempest', type: 'attack', rarity: 'uncommon', cost: 2, icon: '⚡', dmg: 26, upgDmg: 36, aoe: true, orb: 'lightning', desc: 'Arc lightning across ALL enemies for {dmg} dmg & Channel Lightning!' },
      { id: 'kh_mage_pyro', name: 'Kawaii Pyroblast!', type: 'attack', rarity: 'rare', cost: 2, icon: '🔥', dmg: 42, upgDmg: 58, poison: 10, upgPoison: 15, desc: 'NUKE! Deal {dmg} single-target Fire dmg + {poison} Burn!' },
      { id: 'kh_mage_blizzard', name: 'Deep Freeze Blizzard', type: 'defense', rarity: 'uncommon', cost: 2, icon: '❄️', block: 22, upgBlock: 32, dmg: 16, aoe: true, weak: 3, desc: '+{block} Block, 16 AoE dmg & 3 Weak to ALL foes!' },
      { id: 'kh_mage_meteor', name: 'Tri-Element Meteor', type: 'attack', rarity: 'rare', cost: 3, icon: '☄️', dmg: 46, upgDmg: 64, aoe: true, poison: 12, vuln: 2, desc: 'APOCALYPSE! {dmg} AoE dmg, 12 Burn & 2 Vuln to ALL!' }
    ],
    mobaKit: {
      speed: 208, range: 290, aaDmg: 24, aaCd: 0.43,
      s1: { name: 'Fireball', icon: '🔥', color: '#fb923c', cd: 3.0, cost: 13, kind: 'aoe', range: 345, radius: 92, dmg: 64, desc: 'Hurls an explosive fireball!' },
      s2: { name: 'Frost Nova', icon: '❄️', color: '#38bdf8', cd: 4.5, cost: 15, kind: 'stun_orb', range: 335, radius: 88, dmg: 58, stun: 1.35, desc: 'Freezes enemies in an icy blast!' },
      ult: { name: 'Meteor Storm', icon: '☄️', color: '#fde047', cd: 10.5, cost: 28, kind: 'air_strike', range: 380, radius: 150, dmg: 58, dur: 3.1, desc: 'Rains elemental meteors from the sky!' }
    }
  },
  {
    id: 'necromancer',
    name: 'Necromancer',
    title: 'Cute Bone Sovereign',
    role: 'Undead Summoner',
    icon: '💀',
    colA: '#cbd5e1',
    colB: '#334155',
    accent: '#4ade80',
    badgeCol: '#94a3b8',
    look: 'necromancer',
    maxHp: 72,
    mobaHp: 560,
    melee: false,
    relic: { id: 'kh_necro_skull', icon: '💀', name: 'Mini Skelly', desc: 'Starts battle with +1 Chibi Skeleton Minion (stacks per copy!).' },
    aiAction: { kind: 'summon', dmg: 6, summon: '💀 Skelly', label: 'Raise Skeleton' },
    spireCards: [
      { id: 'kh_necro_raise', name: 'Raise Skelly', type: 'skill', cost: 1, icon: '💀', summon: '💀 Skelly', block: 3, upgBlock: 6, isStarter: true, desc: 'Summon 💀 Skelly & +{block} Block.' },
      { id: 'kh_necro_bone', name: 'Bone Shield', type: 'defense', cost: 1, icon: '🦴', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} Bone Block.' },
      { id: 'kh_necro_bolt', name: 'Necro Dart', type: 'shadow', cost: 1, icon: '💀', dmg: 6, upgDmg: 9, doom: 6, upgDoom: 10, isStarter: true, desc: 'Deal {dmg} necrotic dmg & apply {doom} Doom.' }
    ],
    spireRewardCards: [
      { id: 'kh_necro_pop', name: 'Corpse Detonation', type: 'shadow', rarity: 'uncommon', cost: 2, icon: '💥', dmg: 28, upgDmg: 40, aoe: true, poison: 8, doom: 14, upgDoom: 22, desc: 'Explode necrotic energy: {dmg} AoE dmg, 8 Poison & {doom} Doom ALL!' },
      { id: 'kh_necro_army', name: 'Army of the Dead', type: 'coop', rarity: 'rare', cost: 2, icon: '💀', summon: '💀 Skelly', summonCount: 3, block: 18, upgBlock: 26, desc: 'Summon THREE 💀 Skellies at once & gain +{block} Block!' },
      { id: 'kh_necro_lich', name: 'Lich Sovereign Decree', type: 'power', rarity: 'rare', cost: 2, icon: '👑', strength: 5, upgStrength: 8, summon: '💀 Bone Titan', doom: 20, upgDoom: 30, aoe: true, heal: 14, desc: 'Summon 💀 Bone Titan, +{strength} Str, +14 HP & {doom} Doom ALL!' },
      { id: 'kh_necro_fort', name: 'Cathedral of Bones', type: 'defense', rarity: 'uncommon', cost: 1, icon: '🦴', block: 20, upgBlock: 28, draw: 2, desc: '+{block} Bone Block & Draw 2 cards!' }
    ],
    mobaKit: {
      speed: 204, range: 275, aaDmg: 23, aaCd: 0.44,
      s1: { name: 'Bone Turret', icon: '💀', color: '#4ade80', cd: 4.5, cost: 15, kind: 'summon_spawn', range: 295, dmg: 26, desc: 'Summons a skeletal turret shooting soul bolts!' },
      s2: { name: 'Soul Lance', icon: '🦴', color: '#94a3b8', cd: 3.4, cost: 13, kind: 'mind_eater', range: 360, dmg: 64, stun: 0.9, desc: 'Fires twin soul beams with your Bone Turret!' },
      ult: { name: 'Lich Lord', icon: '👑', color: '#4ade80', cd: 11.0, cost: 28, kind: 'mega_spawn', range: 295, shield: 165, desc: 'Summons a giant boss-slaying Bone Titan!' }
    }
  },
  {
    id: 'beastmaster',
    name: 'Beastmaster',
    title: 'Fluffy Pack Tamer',
    role: 'Pet Summoner',
    icon: '🐺',
    colA: '#fed7aa',
    colB: '#92400e',
    accent: '#4ade80',
    badgeCol: '#f59e0b',
    look: 'beastmaster',
    maxHp: 78,
    mobaHp: 640,
    melee: false,
    relic: { id: 'kh_beast_whistle', icon: '🐾', name: 'Alpha Whistle', desc: 'Start combat with +1 Fluffy Wolf Cub ally (stacks per copy!).' },
    aiAction: { kind: 'summon', dmg: 7, summon: '🐺 Wolf', label: 'Call Wolf Pack' },
    spireCards: [
      { id: 'kh_beast_wolf', name: 'Call Wolf Cub', type: 'coop', cost: 1, icon: '🐺', summon: '🐺 Wolf', dmg: 4, upgDmg: 7, isStarter: true, desc: 'Deal {dmg} dmg & summon a 🐺 Wolf.' },
      { id: 'kh_beast_bite', name: 'Fang Swipe', type: 'attack', cost: 1, icon: '🐾', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Deal {dmg} feral damage.' },
      { id: 'kh_beast_hide', name: 'Thick Pelt', type: 'defense', cost: 1, icon: '🐻', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} furry Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_beast_howl', name: 'Apex Alpha Howl', type: 'power', rarity: 'uncommon', cost: 1, icon: '🌙', strength: 6, upgStrength: 9, draw: 2, desc: 'Whole pack gains +{strength} Strength & Draw 2!' },
      { id: 'kh_beast_maul', name: 'Wild Stampede Rush', type: 'attack', rarity: 'rare', cost: 2, icon: '🐾', dmg: 12, upgDmg: 16, hitsPerAlly: true, desc: 'OVERPOWERED! Strike once per Hero + Summon for {dmg} dmg EACH!' },
      { id: 'kh_beast_pack', name: 'Unleash the Dire Pack', type: 'coop', rarity: 'uncommon', cost: 2, icon: '🐺', summon: '🐺 Wolf', summonCount: 3, strength: 3, desc: 'Summon THREE 🐺 Wolves & +3 Team Strength!' },
      { id: 'kh_beast_rex', name: 'King Krush Chomp', type: 'attack', rarity: 'rare', cost: 2, icon: '🦖', dmg: 38, upgDmg: 52, vuln: 3, block: 14, desc: 'GIANT DINO! {dmg} dmg, 3 Vuln & +14 Block!' }
    ],
    mobaKit: {
      speed: 218, range: 245, aaDmg: 26, aaCd: 0.42,
      s1: { name: 'Wolf Turret', icon: '🐺', color: '#f59e0b', cd: 4.5, cost: 14, kind: 'summon_spawn', range: 285, dmg: 26, desc: 'Summons an Alpha Wolf guardian!' },
      s2: { name: 'Pack Dash', icon: '🐾', color: '#fde047', cd: 4.2, cost: 12, kind: 'dash_dmg', range: 205, dmg: 62, slow: 1.8, desc: 'Leaps forward with pack claws!' },
      ult: { name: 'Dire Bear', icon: '🐻', color: '#fb923c', cd: 11.0, cost: 26, kind: 'mega_spawn', range: 285, shield: 165, desc: 'Summons a GIANT Guardian Bear!' }
    }
  },
  {
    id: 'gordian',
    name: 'Gordian',
    title: 'Mystic Hoverboard Mage (MLBB)',
    role: 'Beam Mage',
    icon: '⚡',
    colA: '#bae6fd',
    colB: '#0284c7',
    accent: '#fde047',
    badgeCol: '#38bdf8',
    look: 'gord',
    maxHp: 68,
    mobaHp: 530,
    melee: false,
    relic: { id: 'kh_gord_board', icon: '🛸', name: 'Mystic Board', desc: '+1 Shared Energy on Turn 1 of every combat (stacks per copy!).' },
    aiAction: { kind: 'aoe', dmg: 8, label: 'Mystic Field' },
    spireCards: [
      { id: 'kh_gord_orb', name: 'Mystic Bounce', type: 'attack', cost: 1, icon: '🔵', dmg: 6, upgDmg: 9, vuln: 1, isStarter: true, desc: 'Bounce arcane sphere: {dmg} dmg & 1 Vulnerable.' },
      { id: 'kh_gord_field', name: 'Arcane Pad', type: 'skill', cost: 1, icon: '🌀', dmg: 5, upgDmg: 8, aoe: true, isStarter: true, desc: 'Hit ALL enemies for {dmg} arcane dmg.' },
      { id: 'kh_gord_glide', name: 'Hover Dodge', type: 'defense', cost: 1, icon: '🛸', block: 6, upgBlock: 9, draw: 1, isStarter: true, desc: 'Gain {block} Block & Draw 1.' }
    ],
    spireRewardCards: [
      { id: 'kh_gord_gush', name: 'MYSTIC GUSH LASER!', type: 'attack', rarity: 'rare', cost: 2, icon: '🔥', dmg: 40, upgDmg: 56, aoe: true, desc: 'OVERPOWERED! Sweeping mega-laser scorching ALL foes for {dmg} dmg!' },
      { id: 'kh_gord_nova', name: 'Overcharged Field', type: 'skill', rarity: 'uncommon', cost: 1, icon: '🌀', dmg: 18, upgDmg: 25, aoe: true, vuln: 2, draw: 2, desc: '{dmg} AoE dmg, 2 Vuln ALL & Draw 2!' },
      { id: 'kh_gord_turbo', name: 'Hoverboard Overdrive', type: 'skill', rarity: 'uncommon', cost: 0, icon: '🛸', energy: 2, draw: 2, block: 12, desc: '0 Energy! +2 Mana, +12 Block & Draw 2!' },
      { id: 'kh_gord_prism', name: 'Starlight Beam Array', type: 'attack', rarity: 'rare', cost: 2, icon: '⚡', dmg: 32, upgDmg: 44, orb: 'lightning', orbCount: 2, vuln: 3, desc: '{dmg} dmg, 3 Vuln & Channel TWO Lightning!' }
    ],
    mobaKit: {
      speed: 210, range: 285, aaDmg: 24, aaCd: 0.44,
      s1: { name: 'Mystic Orb', icon: '🔵', color: '#38bdf8', cd: 3.4, cost: 14, kind: 'stun_orb', range: 350, radius: 74, dmg: 64, stun: 1.25, desc: 'Bounces an arcane orb that explodes & STUNS!' },
      s2: { name: 'Energy Field', icon: '🌀', color: '#60a5fa', cd: 4.8, cost: 16, kind: 'dot_zone', range: 315, radius: 92, dmg: 21, dur: 3.2, desc: 'Persistent blue arcane field melting foes!' },
      ult: { name: 'Mystic Gush', icon: '🔥', color: '#38bdf8', cd: 10.5, cost: 28, kind: 'channel_beam', range: 435, dmg: 32, dur: 2.4, desc: 'Sustained sweeping mega-laser!' }
    }
  },
  {
    id: 'jeny_bat',
    name: 'Jeny the Bat',
    title: 'Bloody Roar Velvet Bat',
    role: 'Vampire Striker',
    icon: '🦇',
    colA: '#f5d0fe',
    colB: '#86198f',
    accent: '#fb7185',
    badgeCol: '#e879f9',
    look: 'jenny_bat',
    maxHp: 74,
    mobaHp: 640,
    melee: true,
    relic: { id: 'kh_jeny_fang', icon: '🦇', name: 'Crimson Wing', desc: 'Heal +5 HP every time you defeat an enemy (stacks per copy!).' },
    aiAction: { kind: 'drain', dmg: 9, heal: 5, label: 'Bat Wing Kick' },
    spireCards: [
      { id: 'kh_jeny_kick', name: 'Heel Swoop', type: 'attack', cost: 1, icon: '🦇', dmg: 6, upgDmg: 9, heal: 3, upgHeal: 5, isStarter: true, desc: 'Swoop kick for {dmg} dmg & drain {heal} HP.' },
      { id: 'kh_jeny_sonar', name: 'Sonar Ping', type: 'skill', cost: 1, icon: '🔊', vuln: 1, weak: 1, aoe: true, block: 4, isStarter: true, desc: '1 Vuln, 1 Weak ALL & +4 Block.' },
      { id: 'kh_jeny_wing', name: 'Velvet Wing Guard', type: 'defense', cost: 1, icon: '💜', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} crimson Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_jeny_beast', name: 'BEAST DRIVE: BAT!', type: 'attack', rarity: 'rare', cost: 2, icon: '💜', dmg: 36, upgDmg: 50, heal: 18, upgHeal: 26, vuln: 2, desc: 'BLOODY ROAR FINISHER! {dmg} dmg, +2 Vuln & Heal {heal} HP!' },
      { id: 'kh_jeny_screech', name: 'Midnight Sonar Scream', type: 'skill', rarity: 'uncommon', cost: 1, icon: '🔊', dmg: 16, upgDmg: 22, vuln: 3, weak: 3, aoe: true, desc: '{dmg} AoE dmg, 3 Vuln & 3 Weak to ALL enemies!' },
      { id: 'kh_jeny_feast', name: 'Crimson Fang Feast', type: 'shadow', rarity: 'uncommon', cost: 1, icon: '🦇', dmg: 18, upgDmg: 25, heal: 14, upgHeal: 20, draw: 1, desc: 'Deal {dmg} dmg, Heal {heal} HP & Draw 1!' },
      { id: 'kh_jeny_queen', name: 'Nightwing Queen Frenzy', type: 'attack', rarity: 'rare', cost: 2, icon: '🌙', dmg: 28, upgDmg: 40, aoe: true, heal: 22, strength: 4, desc: 'OVERPOWERED! {dmg} AoE, +22 HP & +4 Strength!' }
    ],
    mobaKit: {
      speed: 226, range: 150, aaDmg: 30, aaCd: 0.39,
      s1: { name: 'Wing Dive', icon: '🦇', color: '#e879f9', cd: 3.4, cost: 11, kind: 'dash_dmg', range: 215, dmg: 64, slow: 1.8, desc: 'Swoops in bat form kicking & slowing foes!' },
      s2: { name: 'Crimson Drain', icon: '💜', color: '#f472b6', cd: 4.2, cost: 13, kind: 'stardust_spin', range: 130, radius: 128, dmg: 76, shield: 75, desc: 'Vampire bat wing spin stealing shields & health!' },
      ult: { name: 'Beast Drive!', icon: '🌙', color: '#fb7185', cd: 9.8, cost: 24, kind: 'leap_aoe', range: 325, radius: 140, dmg: 155, stun: 1.4, shield: 120, desc: 'Full Bloody Roar Bat-Form aerial slam!' }
    }
  },
  {
    id: 'tigreon',
    name: 'Tigreon',
    title: 'Dawn Fortress Tank (MLBB)',
    role: 'Crowd-Control Tank',
    icon: '🛡️',
    colA: '#dbeafe',
    colB: '#1d4ed8',
    accent: '#fbbf24',
    badgeCol: '#60a5fa',
    look: 'tigreal',
    maxHp: 90,
    mobaHp: 880,
    melee: true,
    relic: { id: 'kh_tig_fearless', icon: '🛡️', name: 'Fearless Crest', desc: 'Gain +8 Party Block at start of every battle (stacks per copy!).' },
    aiAction: { kind: 'block_big', block: 11, dmg: 5, label: 'Sacred Shield' },
    spireCards: [
      { id: 'kh_tig_wave', name: 'Dawn Fissure', type: 'attack', cost: 1, icon: '🔨', dmg: 5, upgDmg: 8, weak: 1, aoe: true, isStarter: true, desc: 'Ground slam: {dmg} AoE dmg & 1 Weak.' },
      { id: 'kh_tig_shove', name: 'Shield Shove', type: 'defense', cost: 1, icon: '🛡️', block: 7, upgBlock: 10, dmg: 4, upgDmg: 6, isStarter: true, desc: '+{block} Block & {dmg} dmg.' },
      { id: 'kh_tig_brace', name: 'Moniyan Guard', type: 'defense', cost: 1, icon: '💙', block: 8, upgBlock: 12, isStarter: true, desc: 'Gain {block} fortress Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_tig_implode', name: 'IMPLOSION ULT-FLICKER!', type: 'coop', rarity: 'rare', cost: 2, icon: '🌟', dmg: 28, upgDmg: 40, block: 26, upgBlock: 36, vuln: 3, weak: 3, aoe: true, desc: '5-MAN SET! {dmg} AoE, 3 Vuln, 3 Weak & +{block} Block!' },
      { id: 'kh_tig_hammer', name: 'Sacred Hammer Knock-Up', type: 'defense', rarity: 'uncommon', cost: 1, icon: '🔨', block: 20, upgBlock: 28, dmg: 14, upgDmg: 20, vuln: 2, desc: '+{block} Block, {dmg} dmg & 2 Vuln!' },
      { id: 'kh_tig_fortress', name: 'Fearless Immortal Wall', type: 'defense', rarity: 'rare', cost: 2, icon: '🏰', block: 42, upgBlock: 56, heal: 10, draw: 2, desc: 'FORTRESS! +{block} Party Block, +10 HP & Draw 2!' },
      { id: 'kh_tig_banner', name: 'Dawn Commander Rally', type: 'coop', rarity: 'uncommon', cost: 1, icon: '⚔️', strength: 4, upgStrength: 6, block: 16, draw: 2, desc: '+{strength} Str, +16 Block & Draw 2!' }
    ],
    mobaKit: {
      speed: 200, range: 132, aaDmg: 30, aaCd: 0.52,
      s1: { name: 'Attack Wave', icon: '🔨', color: '#60a5fa', cd: 4.0, cost: 14, kind: 'tigreal_wave', range: 290, dmg: 44, slow: 2.2, desc: '3 rolling earth fissures that slow foes!' },
      s2: { name: 'Sacred Hammer', icon: '🛡️', color: '#fbbf24', cd: 5.8, cost: 16, kind: 'tigreal_shove', range: 215, dmg: 52, shield: 85, desc: '2-PHASE: Shove charge → Tap again to KNOCK UP!' },
      ult: { name: 'Implosion', icon: '🌟', color: '#fde047', cd: 11.0, cost: 26, kind: 'tigreal_implosion', range: 195, radius: 195, dmg: 132, stun: 1.85, shield: 145, desc: 'Golden chains yank all foes + Ult-Flicker + STUN!' }
    }
  },
  {
    id: 'esmeral',
    name: 'Esmeral',
    title: 'Astrologer Shield Dancer (MLBB)',
    role: 'Shield Tank/Mage',
    icon: '🌌',
    colA: '#f5d0fe',
    colB: '#6d28d9',
    accent: '#fbbf24',
    badgeCol: '#c084fc',
    look: 'esmeralda',
    maxHp: 82,
    mobaHp: 740,
    melee: true,
    relic: { id: 'kh_esm_scarf', icon: '💫', name: 'Stardust Scarf', desc: 'Steals enemy Block whenever you Attack & +4 bonus Block on steal!' },
    aiAction: { kind: 'attack_block', dmg: 6, block: 8, label: 'Stardust Dance' },
    spireCards: [
      { id: 'kh_esm_frost', name: 'Frostmoon Ribbon', type: 'defense', cost: 1, icon: '🛡️', block: 7, upgBlock: 10, stealBlock: true, isStarter: true, desc: 'Steal enemy Block & gain +{block} Shield.' },
      { id: 'kh_esm_dance', name: 'Stardust Twirl', type: 'attack', cost: 1, icon: '💫', dmg: 5, upgDmg: 8, block: 4, upgBlock: 6, aoe: true, isStarter: true, desc: 'Hit ALL foes ({dmg}) & +{block} Block.' },
      { id: 'kh_esm_step', name: 'Astrologer Grace', type: 'skill', cost: 1, icon: '🌙', block: 6, upgBlock: 9, draw: 1, isStarter: true, desc: '+{block} Block & Draw 1.' }
    ],
    spireRewardCards: [
      { id: 'kh_esm_star', name: 'FALLING STARMOON!', type: 'attack', rarity: 'rare', cost: 2, icon: '🌠', dmg: 32, upgDmg: 44, block: 24, upgBlock: 34, vuln: 3, aoe: true, stealBlock: true, desc: 'OVERPOWERED! {dmg} AoE, 3 Vuln, Steal ALL Block & +{block} Shield!' },
      { id: 'kh_esm_galaxy', name: 'Cosmic Ribbon Barrier', type: 'defense', rarity: 'uncommon', cost: 1, icon: '🌌', block: 24, upgBlock: 34, stealBlock: true, draw: 2, desc: 'Steal ALL Block, +{block} Shield & Draw 2!' },
      { id: 'kh_esm_eclipse', name: 'Stardust Supernova', type: 'attack', rarity: 'uncommon', cost: 1, icon: '💫', dmg: 18, upgDmg: 26, block: 14, aoe: true, desc: '{dmg} AoE dmg ALL foes & +14 Shield!' },
      { id: 'kh_esm_orbit', name: 'Astral Infinity Loop', type: 'power', rarity: 'rare', cost: 2, icon: '✨', block: 28, strength: 5, upgStrength: 7, energy: 2, draw: 2, desc: '+28 Shield, +{strength} Str, +2 Mana & Draw 2!' }
    ],
    mobaKit: {
      speed: 218, range: 170, aaDmg: 28, aaCd: 0.38,
      s1: { name: 'Frost Shield', icon: '🛡️', color: '#a855f7', cd: 4.2, cost: 12, kind: 'shield_surge', range: 165, shield: 165, speedBuff: 3.0, desc: 'Steals enemy shields + cosmic barrier!' },
      s2: { name: 'Stardust', icon: '💫', color: '#f472b6', cd: 3.2, cost: 13, kind: 'stardust_spin', range: 128, radius: 125, dmg: 76, shield: 55, desc: 'Spins violet & gold scarves cutting S1 CD!' },
      ult: { name: 'Starmoon', icon: '🌠', color: '#fde047', cd: 10.0, cost: 26, kind: 'leap_aoe', range: 325, radius: 135, dmg: 152, stun: 1.35, shield: 110, desc: 'Starlight leap + explosion & root!' }
    }
  },
  {
    id: 'redpool',
    name: 'Redpool',
    title: 'Chimichanga Chaos Merc',
    role: 'Regen Striker',
    icon: '🌮',
    colA: '#fca5a5',
    colB: '#991b1b',
    accent: '#18181b',
    badgeCol: '#ef4444',
    look: 'deadpool',
    maxHp: 80,
    mobaHp: 710,
    melee: true,
    relic: { id: 'kh_dp_taco', icon: '🌮', name: 'Magic Chimichanga', desc: 'Regenerate +5 HP at the start of every Turn 2 (stacks per copy!).' },
    aiAction: { kind: 'drain', dmg: 9, heal: 4, label: '4th-Wall Katana' },
    spireCards: [
      { id: 'kh_dp_katana', name: 'Katana Poke', type: 'attack', cost: 1, icon: '⚔️', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Deal {dmg} sassy katana damage.' },
      { id: 'kh_dp_chimi', name: 'Mini Taco Bite', type: 'skill', cost: 1, icon: '🌮', heal: 5, upgHeal: 8, block: 4, isStarter: true, desc: 'Heal {heal} HP & +4 Block.' },
      { id: 'kh_dp_quip', name: '4th-Wall Quip', type: 'skill', cost: 1, icon: '💬', block: 5, upgBlock: 8, draw: 1, isStarter: true, desc: '+{block} Block & Draw 1.' }
    ],
    spireRewardCards: [
      { id: 'kh_dp_effort', name: 'MAXIMUM EFFORT!!', type: 'attack', rarity: 'rare', cost: 2, icon: '💥', dmg: 40, upgDmg: 56, vuln: 3, draw: 2, desc: 'BREAK THE 4TH WALL! {dmg} dmg, 3 Vuln & Draw 2!' },
      { id: 'kh_dp_feast', name: 'Chimichanga Truck', type: 'skill', rarity: 'uncommon', cost: 1, icon: '🌮', heal: 22, upgHeal: 32, strength: 4, upgStrength: 6, desc: 'Heal {heal} HP & +{strength} Strength!' },
      { id: 'kh_dp_frenzy', name: 'Twin Katana Blender', type: 'attack', rarity: 'uncommon', cost: 1, icon: '⚔️', dmg: 20, upgDmg: 28, aoe: true, draw: 1, desc: 'Slice ALL foes for {dmg} dmg & Draw 1!' },
      { id: 'kh_dp_script', name: 'Rewrite The Script', type: 'skill', rarity: 'rare', cost: 0, icon: '📜', energy: 3, draw: 3, heal: 10, desc: '0 Energy! +3 Shared Mana, Draw 3 & Heal +10 HP!' }
    ],
    mobaKit: {
      speed: 222, range: 165, aaDmg: 30, aaCd: 0.4,
      s1: { name: 'Katana Dash', icon: '⚔️', color: '#ef4444', cd: 3.4, cost: 10, kind: 'dash_dmg', range: 205, dmg: 64, slow: 1.6, desc: 'Slices forward with twin katanas!' },
      s2: { name: 'Chimichanga!', icon: '🌮', color: '#4ade80', cd: 5.0, cost: 12, kind: 'ally_heal_speed', range: 220, heal: 145, speedBuff: 3.0, desc: 'Healing factor snack + sprint boost!' },
      ult: { name: 'Max Effort!', icon: '💥', color: '#fde047', cd: 9.8, cost: 24, kind: 'whirlwind', range: 120, radius: 118, dmg: 30, dur: 2.8, desc: 'Bullet-and-katana spinning chaos frenzy!' }
    }
  },
  {
    id: 'clawverine',
    name: 'Clawverine',
    title: 'Adamantium Chibi Berserker',
    role: 'Bleed Regenerator',
    icon: '🦡',
    colA: '#fef08a',
    colB: '#ca8a04',
    accent: '#2563eb',
    badgeCol: '#facc15',
    look: 'wolverine',
    maxHp: 84,
    mobaHp: 770,
    melee: true,
    relic: { id: 'kh_wolv_heal', icon: '💛', name: 'Healing Factor', desc: 'Regenerate +4 HP at the end of every combat turn (stacks per copy!).' },
    aiAction: { kind: 'poison', dmg: 8, poison: 3, label: 'Adamantium Shred' },
    spireCards: [
      { id: 'kh_wolv_claw', name: 'SNIKT! Slash', type: 'attack', cost: 1, icon: '🐾', dmg: 6, upgDmg: 9, poison: 2, upgPoison: 4, isStarter: true, desc: 'Slash for {dmg} dmg + {poison} Bleed.' },
      { id: 'kh_wolv_regen', name: 'Quick Heal', type: 'skill', cost: 1, icon: '💚', heal: 5, upgHeal: 8, block: 4, isStarter: true, desc: 'Heal {heal} HP & +4 Block.' },
      { id: 'kh_wolv_growl', name: 'Feral Guard', type: 'defense', cost: 1, icon: '🦡', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} tough Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_wolv_rage', name: 'BERSERKER BARRAGE!!', type: 'attack', rarity: 'rare', cost: 2, icon: '🔥', dmg: 34, upgDmg: 48, strength: 5, upgStrength: 8, poison: 10, desc: 'UNLEASH! {dmg} dmg, +10 Bleed & +{strength} Strength!' },
      { id: 'kh_wolv_adamant', name: 'Adamantium Skeleton', type: 'defense', rarity: 'uncommon', cost: 1, icon: '💛', block: 22, upgBlock: 32, heal: 16, upgHeal: 24, desc: '+{block} Block & Heal {heal} HP!' },
      { id: 'kh_wolv_xslash', name: 'Weapon-X Cross Shred', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🐾', dmg: 20, upgDmg: 28, aoe: true, poison: 8, desc: 'Shred ALL foes for {dmg} dmg & 8 Bleed!' },
      { id: 'kh_wolv_immortal', name: 'Unkillable Mutant Fury', type: 'power', rarity: 'rare', cost: 2, icon: '⚡', strength: 6, upgStrength: 9, heal: 24, block: 20, desc: '+{strength} Str, +24 HP & +20 Block!' }
    ],
    mobaKit: {
      speed: 222, range: 138, aaDmg: 34, aaCd: 0.37,
      s1: { name: 'Feral Leap', icon: '🐾', color: '#facc15', cd: 3.4, cost: 10, kind: 'dash_dmg', range: 205, dmg: 64, slow: 1.8, desc: 'Pounces onto enemies with adamantium claws!' },
      s2: { name: 'Berserk Spin', icon: '🌪️', color: '#eab308', cd: 4.8, cost: 12, kind: 'whirlwind', range: 115, radius: 112, dmg: 28, dur: 2.6, desc: 'Tornado of adamantium slashes!' },
      ult: { name: 'SNIKT Execute', icon: '💥', color: '#fde047', cd: 9.5, cost: 22, kind: 'execute_cone', range: 235, dmg: 150, desc: 'Feral cross-slash executing wounded foes!' }
    }
  },
  {
    id: 'titanos',
    name: 'Titanos',
    title: '6-Gem Cosmic Titan',
    role: 'Boss Destroyer',
    icon: '🧤',
    colA: '#e9d5ff',
    colB: '#6b21a8',
    accent: '#facc15',
    badgeCol: '#c084fc',
    look: 'thanos',
    maxHp: 90,
    mobaHp: 850,
    melee: true,
    relic: { id: 'kh_titan_gauntlet', icon: '🧤', name: '6-Gem Gauntlet', desc: 'Gain +2 Strength & +6 Block on Turn 1 (stacks per copy!).' },
    aiAction: { kind: 'aoe', dmg: 10, label: 'Power Gem Slam' },
    spireCards: [
      { id: 'kh_titan_power', name: 'Power Punch', type: 'attack', cost: 1, icon: '🟣', dmg: 7, upgDmg: 10, vuln: 1, isStarter: true, desc: 'Deal {dmg} dmg & 1 Vulnerable.' },
      { id: 'kh_titan_space', name: 'Space Ward', type: 'defense', cost: 1, icon: '🔵', block: 7, upgBlock: 10, isStarter: true, desc: 'Warp reality for {block} Block.' },
      { id: 'kh_titan_mind', name: 'Mind Glance', type: 'skill', cost: 1, icon: '🟡', block: 5, upgBlock: 8, draw: 1, isStarter: true, desc: '+{block} Block & Draw 1.' }
    ],
    spireRewardCards: [
      { id: 'kh_titan_snap', name: 'THE INFINITY SNAP!', type: 'power', rarity: 'rare', cost: 3, icon: '✨', snapHalf: true, aoe: true, exhaust: true, desc: 'COSMIC SNAP! Instantly cuts ALL living enemies HP by 40% (Exhausts)!' },
      { id: 'kh_titan_meteor', name: 'Moon-Drop Reality Slam', type: 'attack', rarity: 'rare', cost: 2, icon: '🟣', dmg: 38, upgDmg: 52, aoe: true, vuln: 3, desc: 'Drop a moon on ALL foes: {dmg} AoE dmg & 3 Vuln!' },
      { id: 'kh_titan_gems', name: 'Six-Gem Convergence', type: 'power', rarity: 'rare', cost: 2, icon: '🧤', strength: 6, upgStrength: 9, block: 24, energy: 2, draw: 2, desc: '+{strength} Str, +24 Block, +2 Mana & Draw 2!' },
      { id: 'kh_titan_time', name: 'Time Gem Rewind', type: 'skill', rarity: 'uncommon', cost: 1, icon: '🟢', heal: 22, upgHeal: 32, block: 18, draw: 2, desc: 'Heal {heal} HP, +18 Block & Draw 2!' }
    ],
    mobaKit: {
      speed: 198, range: 145, aaDmg: 36, aaCd: 0.5,
      s1: { name: 'Power Slam', icon: '🟣', color: '#a855f7', cd: 3.8, cost: 14, kind: 'tigreal_wave', range: 275, dmg: 50, slow: 2.0, desc: 'Purple shockwaves shattering the lane!' },
      s2: { name: 'Space Warp', icon: '🔵', color: '#38bdf8', cd: 5.0, cost: 15, kind: 'leap_aoe', range: 300, radius: 120, dmg: 76, stun: 1.1, shield: 110, desc: 'Portals onto enemies with cosmic impact!' },
      ult: { name: 'INFINITY SNAP', icon: '✨', color: '#fde047', cd: 12.0, cost: 28, kind: 'tigreal_implosion', range: 205, radius: 205, dmg: 165, stun: 1.8, shield: 155, desc: 'Draws all foes inward and SNAPS for massive AoE!' }
    }
  },
  {
    id: 'von_doom',
    name: 'Von Doom',
    title: 'Latverian Arcane Overlord',
    role: 'Doombot Tactician',
    icon: '🎭',
    colA: '#bbf7d0',
    colB: '#166534',
    accent: '#cbd5e1',
    badgeCol: '#4ade80',
    look: 'dr_doom',
    maxHp: 80,
    mobaHp: 690,
    melee: false,
    relic: { id: 'kh_doom_mask', icon: '🎭', name: 'Doombot Core', desc: 'Summons 1 Mini Doombot at combat start (stacks per copy!).' },
    aiAction: { kind: 'summon', dmg: 7, summon: '🤖 Doombot', label: 'Hidden Missiles' },
    spireCards: [
      { id: 'kh_doom_foot', name: 'Mini Foot Dive', type: 'attack', cost: 1, icon: '🦶', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Diagonal kick for {dmg} dmg.' },
      { id: 'kh_doom_missiles', name: 'Pocket Missile', type: 'skill', cost: 1, icon: '🚀', dmg: 5, upgDmg: 8, aoe: true, isStarter: true, desc: 'Hit ALL foes for {dmg} missile dmg.' },
      { id: 'kh_doom_shield', name: 'Latverian Cloak', type: 'defense', cost: 1, icon: '🛡️', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} Arcane Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_doom_superfoot', name: 'ULTIMATE FOOT DIVE!!', type: 'attack', rarity: 'rare', cost: 1, icon: '🦶', dmg: 26, upgDmg: 36, vuln: 2, draw: 2, desc: 'ICONIC MvC COMBO! {dmg} dmg, 2 Vuln & Draw 2!' },
      { id: 'kh_doom_barrage', name: 'Hidden Missile Swarm', type: 'skill', rarity: 'uncommon', cost: 2, icon: '🚀', dmg: 24, upgDmg: 34, aoe: true, summon: '🤖 Doombot', summonCount: 2, desc: '{dmg} AoE missiles & summon TWO 🤖 Doombots!' },
      { id: 'kh_doom_emperor', name: 'God Emperor Doom', type: 'power', rarity: 'rare', cost: 2, icon: '🎭', block: 30, upgBlock: 42, strength: 6, energy: 2, desc: '+{block} Arcane Block, +6 Str & +2 Shared Mana!' },
      { id: 'kh_doom_beam', name: 'Plasma Photon Array', type: 'attack', rarity: 'uncommon', cost: 2, icon: '⚡', dmg: 32, upgDmg: 44, aoe: true, weak: 2, desc: 'Vaporize ALL foes for {dmg} dmg & 2 Weak!' }
    ],
    mobaKit: {
      speed: 210, range: 270, aaDmg: 26, aaCd: 0.42,
      s1: { name: 'Doombot', icon: '🤖', color: '#4ade80', cd: 4.5, cost: 14, kind: 'summon_spawn', range: 295, dmg: 26, desc: 'Deploys a laser-firing Latverian Doombot!' },
      s2: { name: 'Hidden Missiles', icon: '🚀', color: '#fde047', cd: 3.4, cost: 13, kind: 'homing_smite', range: 325, dmg: 62, slow: 1.8, desc: 'Fires homing plasma missiles at 3 targets!' },
      ult: { name: 'FOOT DIVE!', icon: '🦶', color: '#22c55e', cd: 10.0, cost: 25, kind: 'leap_aoe', range: 340, radius: 140, dmg: 158, stun: 1.5, shield: 125, desc: 'Iconic arcane sky-dive crushing the battlefield!' }
    }
  },
  {
    id: 'summoner',
    name: 'Summoner',
    title: 'Starlight Eidolon Caller',
    role: 'Spirit Summoner',
    icon: '🧚',
    colA: '#fbcfe8',
    colB: '#9333ea',
    accent: '#fde047',
    badgeCol: '#f472b6',
    look: 'summoner',
    maxHp: 70,
    mobaHp: 560,
    melee: false,
    relic: { id: 'kh_sum_bell', icon: '🔔', name: 'Spirit Chime', desc: 'All Summoned Allies deal +3 bonus damage per turn (stacks per copy!).' },
    aiAction: { kind: 'summon', dmg: 6, summon: '🧚 Spirit', label: 'Call Fairy' },
    spireCards: [
      { id: 'kh_sum_fairy', name: 'Mini Fairy', type: 'coop', cost: 1, icon: '🧚', summon: '🧚 Fairy', heal: 3, upgHeal: 5, isStarter: true, desc: 'Summon 🧚 Fairy & Heal {heal} HP.' },
      { id: 'kh_sum_golem', name: 'Pebble Golem', type: 'defense', cost: 1, icon: '🗿', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} Crystal Block.' },
      { id: 'kh_sum_spark', name: 'Starlight Ping', type: 'attack', cost: 1, icon: '✨', dmg: 6, upgDmg: 9, isStarter: true, desc: 'Deal {dmg} starlight damage.' }
    ],
    spireRewardCards: [
      { id: 'kh_sum_phoenix', name: 'Celestial Phoenix Chorus', type: 'attack', rarity: 'rare', cost: 2, icon: '🔥', dmg: 32, upgDmg: 44, aoe: true, heal: 16, upgHeal: 24, summon: '🔥 Phoenix', desc: 'OVERPOWERED! {dmg} AoE, Heal {heal} HP & Summon 🔥 Phoenix!' },
      { id: 'kh_sum_eidolon', name: 'Eidolon King Bahamut', type: 'coop', rarity: 'rare', cost: 2, icon: '👑', summon: '👑 Eidolon', summonCount: 2, dmg: 24, aoe: true, strength: 4, desc: 'Summon TWO 👑 Eidolons, 24 AoE dmg & +4 Str!' },
      { id: 'kh_sum_crystal', name: 'Diamond Golem Phalanx', type: 'defense', rarity: 'uncommon', cost: 1, icon: '🗿', summon: '🗿 Golem', block: 22, upgBlock: 32, draw: 1, desc: 'Summon 🗿 Golem, +{block} Block & Draw 1!' },
      { id: 'kh_sum_choir', name: 'Starlight Symphony', type: 'coop', rarity: 'uncommon', cost: 1, icon: '🔔', strength: 4, upgStrength: 6, heal: 14, draw: 2, desc: '+{strength} Str, +14 HP & Draw 2!' }
    ],
    mobaKit: {
      speed: 208, range: 280, aaDmg: 23, aaCd: 0.44,
      s1: { name: 'Call Spirit', icon: '🧚', color: '#f472b6', cd: 4.5, cost: 14, kind: 'summon_spawn', range: 300, dmg: 26, desc: 'Summons a radiant starlight spirit turret!' },
      s2: { name: 'Spirit Beam', icon: '✨', color: '#c084fc', cd: 3.4, cost: 13, kind: 'mind_eater', range: 360, dmg: 64, stun: 0.9, desc: 'Fires twin starlight beams with your spirit!' },
      ult: { name: 'Eidolon King', icon: '👑', color: '#fde047', cd: 11.0, cost: 28, kind: 'mega_spawn', range: 300, shield: 165, desc: 'Evolves your spirit into a giant celestial Eidolon!' }
    }
  },
  {
    id: 'timemaster',
    name: 'Timemaster',
    title: 'Chrono-Clockwork Wizard',
    role: 'Time Controller',
    icon: '⏳',
    colA: '#fef08a',
    colB: '#0f766e',
    accent: '#38bdf8',
    badgeCol: '#2dd4bf',
    look: 'timemaster',
    maxHp: 72,
    mobaHp: 560,
    melee: false,
    relic: { id: 'kh_time_watch', icon: '⏱️', name: 'Pocket Chrono', desc: 'Draw +1 card & gain +1 Shared Mana on Turn 2 (stacks per copy!).' },
    aiAction: { kind: 'buff', energy: 1, block: 6, label: 'Chrono Haste' },
    spireCards: [
      { id: 'kh_time_tick', name: 'Chrono Tick', type: 'attack', cost: 1, icon: '⏱️', dmg: 6, upgDmg: 9, draw: 1, isStarter: true, desc: 'Deal {dmg} dmg & Draw 1.' },
      { id: 'kh_time_rewind', name: 'Second Back', type: 'virtue', cost: 1, icon: '⏪', heal: 4, upgHeal: 7, block: 5, upgBlock: 8, isStarter: true, desc: 'Heal {heal} HP & +{block} Block.' },
      { id: 'kh_time_slow', name: 'Time Drag', type: 'skill', cost: 1, icon: '⏳', weak: 1, block: 6, upgBlock: 9, isStarter: true, desc: 'Apply 1 Weak & +{block} Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_time_haste', name: 'Time Acceleration', type: 'skill', rarity: 'uncommon', cost: 0, icon: '⏩', energy: 3, upgEnergy: 4, draw: 3, upgDraw: 4, exhaust: true, desc: '0 Energy! +{energy} Shared Mana & Draw {draw} cards!' },
      { id: 'kh_time_stop', name: 'ZA WARUDO! Time Stop', type: 'attack', rarity: 'rare', cost: 2, icon: '⏳', dmg: 30, upgDmg: 42, weak: 4, vuln: 3, aoe: true, energy: 2, desc: 'FREEZE TIME! {dmg} AoE, 4 Weak, 3 Vuln & refund +2 Mana!' },
      { id: 'kh_time_paradox', name: 'Chrono Paradox Heal', type: 'virtue', rarity: 'uncommon', cost: 1, icon: '⏪', heal: 24, upgHeal: 34, block: 20, draw: 2, desc: 'Rewind wounds: +{heal} HP, +20 Block & Draw 2!' },
      { id: 'kh_time_nova', name: 'Singularity Collapse', type: 'attack', rarity: 'rare', cost: 2, icon: '🌀', dmg: 42, upgDmg: 58, aoe: true, draw: 2, desc: 'OVERPOWERED! {dmg} AoE cosmic collapse & Draw 2!' }
    ],
    mobaKit: {
      speed: 222, range: 280, aaDmg: 24, aaCd: 0.42,
      s1: { name: 'Time Freeze', icon: '⏳', color: '#2dd4bf', cd: 3.4, cost: 14, kind: 'stun_orb', range: 350, radius: 88, dmg: 62, stun: 1.45, desc: 'Freezes enemies solid in a chrono bubble!' },
      s2: { name: 'Time Warp', icon: '⏩', color: '#fde047', cd: 4.5, cost: 14, kind: 'ally_heal_speed', range: 250, heal: 130, speedBuff: 3.4, desc: 'Rewinds HP + turbo time-haste!' },
      ult: { name: 'Chrono Vortex', icon: '🌀', color: '#38bdf8', cd: 10.5, cost: 26, kind: 'windstorm', range: 335, radius: 148, dmg: 162, dur: 1.25, desc: 'Pulls enemies into a collapsing time anomaly!' }
    }
  },
  {
    id: 'demonhunter',
    name: 'Demonhunter',
    title: 'Fel-Glaive Avenger',
    role: 'Agile Slayer',
    icon: '😈',
    colA: '#86efac',
    colB: '#4c1d95',
    accent: '#22c55e',
    badgeCol: '#22c55e',
    look: 'demonhunter',
    maxHp: 76,
    mobaHp: 660,
    melee: true,
    relic: { id: 'kh_dh_glaive', icon: '💚', name: 'Fel Warglaives', desc: 'Every 3rd card played deals +6 bonus Fel damage (stacks per copy!).' },
    aiAction: { kind: 'drain', dmg: 10, heal: 3, label: 'Fel Rush' },
    spireCards: [
      { id: 'kh_dh_rush', name: 'Fel Dash', type: 'attack', cost: 1, icon: '💚', dmg: 6, upgDmg: 9, draw: 1, isStarter: true, desc: 'Slash for {dmg} dmg & Draw 1.' },
      { id: 'kh_dh_bite', name: 'Demon Bite', type: 'attack', cost: 1, icon: '😈', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Deal {dmg} emerald glaive dmg.' },
      { id: 'kh_dh_blur', name: 'Shadow Blur', type: 'defense', cost: 1, icon: '💨', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} agile Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_dh_eyebeam', name: 'FEL EYE BEAM!', type: 'attack', rarity: 'uncommon', cost: 2, icon: '⚡', dmg: 28, upgDmg: 40, aoe: true, heal: 14, upgHeal: 20, desc: 'Scorch ALL foes ({dmg}) & leech {heal} HP!' },
      { id: 'kh_dh_meta', name: 'METAMORPHOSIS!', type: 'power', rarity: 'rare', cost: 2, icon: '😈', strength: 7, upgStrength: 10, block: 22, upgBlock: 30, heal: 14, desc: 'DEMON FORM! +{strength} Str, +{block} Block & +14 HP!' },
      { id: 'kh_dh_dance', name: 'Blade Dance Tempest', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🌪️', dmg: 20, upgDmg: 28, aoe: true, block: 12, draw: 1, desc: '{dmg} AoE dmg, +12 Block & Draw 1!' },
      { id: 'kh_dh_chaos', name: 'Chaos Nova Strike', type: 'attack', rarity: 'rare', cost: 1, icon: '💚', dmg: 30, upgDmg: 42, energy: 1, draw: 2, desc: 'OVERPOWERED! {dmg} dmg, +1 Mana & Draw 2!' }
    ],
    mobaKit: {
      speed: 226, range: 148, aaDmg: 32, aaCd: 0.39,
      s1: { name: 'Fel Rush', icon: '💚', color: '#22c55e', cd: 3.2, cost: 11, kind: 'dash_dmg', range: 215, dmg: 64, slow: 1.6, desc: 'Blazing emerald glaive dash!' },
      s2: { name: 'Glaive Dance', icon: '🌪️', color: '#4ade80', cd: 4.5, cost: 12, kind: 'whirlwind', range: 118, radius: 115, dmg: 27, dur: 2.6, desc: 'Whirling emerald warglaive storm!' },
      ult: { name: 'Eye Beam!', icon: '🔥', color: '#22c55e', cd: 10.0, cost: 25, kind: 'channel_beam', range: 410, dmg: 34, dur: 2.2, desc: 'Blasts a sweeping emerald fel-energy beam!' }
    }
  },
  {
    id: 'dragonwhisperer',
    name: 'Dragonwhisperer',
    title: 'Baby Wyrm Tamer',
    role: 'Flame Summoner',
    icon: '🐉',
    colA: '#fed7aa',
    colB: '#b91c1c',
    accent: '#fde047',
    badgeCol: '#fb923c',
    look: 'dragonwhisperer',
    maxHp: 80,
    mobaHp: 670,
    melee: false,
    relic: { id: 'kh_dw_egg', icon: '🥚', name: 'Baby Wyrm Egg', desc: 'Starts every battle with a cute 🐉 Baby Dragon (stacks per copy!).' },
    aiAction: { kind: 'summon', dmg: 8, summon: '🐉 Wyrm', label: 'Dragon Breath' },
    spireCards: [
      { id: 'kh_dw_breath', name: 'Ember Puff', type: 'attack', cost: 1, icon: '🐉', dmg: 5, upgDmg: 8, poison: 2, aoe: true, isStarter: true, desc: 'Breathe fire on ALL foes: {dmg} dmg & 2 Burn.' },
      { id: 'kh_dw_scales', name: 'Dragon Scales', type: 'defense', cost: 1, icon: '🛡️', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} golden scale Block.' },
      { id: 'kh_dw_claw', name: 'Whelp Scratch', type: 'attack', cost: 1, icon: '🔥', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Deal {dmg} fire damage.' }
    ],
    spireRewardCards: [
      { id: 'kh_dw_roar', name: 'Ancient Dragon Roar', type: 'coop', rarity: 'uncommon', cost: 2, icon: '🔥', summon: '🐉 Wyrm', strength: 6, upgStrength: 9, block: 16, desc: 'Call 🐉 Wyrm, +{strength} Team Str & +16 Block!' },
      { id: 'kh_dw_inferno', name: 'Elder Wyrm Inferno', type: 'attack', rarity: 'rare', cost: 2, icon: '🐉', dmg: 38, upgDmg: 52, poison: 12, aoe: true, desc: 'OVERPOWERED! {dmg} AoE dragonfire & 12 Burn to ALL!' },
      { id: 'kh_dw_brood', name: 'Dragonflight Brood', type: 'coop', rarity: 'rare', cost: 2, icon: '🥚', summon: '🐉 Wyrm', summonCount: 3, draw: 2, desc: 'Summon THREE 🐉 Wyrms & Draw 2 cards!' },
      { id: 'kh_dw_aspect', name: 'Aspect of Gold Scales', type: 'defense', rarity: 'uncommon', cost: 1, icon: '👑', block: 24, upgBlock: 34, heal: 12, desc: '+{block} Dragon Block & Heal +12 HP!' }
    ],
    mobaKit: {
      speed: 212, range: 265, aaDmg: 26, aaCd: 0.42,
      s1: { name: 'Baby Wyrm', icon: '🐉', color: '#fb923c', cd: 4.4, cost: 14, kind: 'summon_spawn', range: 290, dmg: 28, desc: 'Calls a fire-breathing baby dragon!' },
      s2: { name: 'Flame Cone', icon: '🔥', color: '#ef4444', cd: 3.4, cost: 13, kind: 'line', range: 365, dmg: 70, slow: 1.5, desc: 'Sweeps golden dragonfire down the lane!' },
      ult: { name: 'Elder Dragon', icon: '👑', color: '#fde047', cd: 11.0, cost: 28, kind: 'mega_spawn', range: 295, shield: 170, desc: 'Summons an Elder Dragon blasting everything!' }
    }
  },
  {
    id: 'thornir',
    name: 'Thornir',
    title: 'Thunder Hammer God',
    role: 'Lightning Bruiser',
    icon: '⚡',
    colA: '#bae6fd',
    colB: '#1e3a8a',
    accent: '#facc15',
    badgeCol: '#60a5fa',
    look: 'thor',
    maxHp: 88,
    mobaHp: 810,
    melee: true,
    relic: { id: 'kh_thor_mjolnir', icon: '🔨', name: 'Storm Hammer', desc: 'Starts battle with +1 Lightning & +2 Strength (stacks per copy!).' },
    aiAction: { kind: 'orb', dmg: 9, orb: 'lightning', label: 'Mjolnir Strike' },
    spireCards: [
      { id: 'kh_thor_throw', name: 'Hammer Toss', type: 'attack', cost: 1, icon: '🔨', dmg: 7, upgDmg: 10, orb: 'lightning', isStarter: true, desc: 'Deal {dmg} dmg & Channel 1 Lightning.' },
      { id: 'kh_thor_cloak', name: 'Storm Guard', type: 'defense', cost: 1, icon: '⚡', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} Storm Block.' },
      { id: 'kh_thor_bash', name: 'Thunder Knock', type: 'attack', cost: 1, icon: '🌩️', dmg: 6, upgDmg: 9, vuln: 1, isStarter: true, desc: 'Deal {dmg} dmg & 1 Vulnerable.' }
    ],
    spireRewardCards: [
      { id: 'kh_thor_bifrost', name: 'BIFROST CRASH!!', type: 'attack', rarity: 'rare', cost: 2, icon: '🌈', dmg: 36, upgDmg: 50, aoe: true, vuln: 3, orb: 'lightning', desc: 'Rainbow lightning hits ALL foes ({dmg}), 3 Vuln & Channel Lightning!' },
      { id: 'kh_thor_god', name: 'God of Thunder', type: 'power', rarity: 'rare', cost: 1, icon: '⚡', strength: 6, upgStrength: 9, block: 18, orb: 'lightning', orbCount: 2, desc: '+{strength} Str, +18 Block & Channel TWO Lightning!' },
      { id: 'kh_thor_breaker', name: 'Stormbreaker Cleave', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🔨', dmg: 22, upgDmg: 30, vuln: 2, draw: 1, desc: '{dmg} dmg, 2 Vuln & Draw 1!' },
      { id: 'kh_thor_valhalla', name: 'Valhalla Tempest', type: 'attack', rarity: 'uncommon', cost: 2, icon: '🌩️', dmg: 26, upgDmg: 36, aoe: true, block: 18, desc: '{dmg} AoE storm & +18 Block!' }
    ],
    mobaKit: {
      speed: 212, range: 148, aaDmg: 34, aaCd: 0.45,
      s1: { name: 'Mjolnir Toss', icon: '🔨', color: '#38bdf8', cd: 3.0, cost: 12, kind: 'line', range: 375, dmg: 74, slow: 1.8, desc: 'Hurls lightning hammer piercing all enemies!' },
      s2: { name: 'Thunder Call', icon: '⚡', color: '#fde047', cd: 4.0, cost: 13, kind: 'homing_smite', range: 325, dmg: 64, slow: 2.0, desc: 'Strikes nearby enemies with sky lightning!' },
      ult: { name: 'Bifrost Crash', icon: '🌈', color: '#60a5fa', cd: 10.2, cost: 26, kind: 'leap_aoe', range: 345, radius: 148, dmg: 162, stun: 1.5, shield: 130, desc: 'Crashes down via Bifrost shocking everyone!' }
    }
  },
  {
    id: 'dreadlord',
    name: 'Dreadlord',
    title: 'Crimson Nightmare Wing',
    role: 'Vampiric Control',
    icon: '🧛',
    colA: '#fda4af',
    colB: '#312e81',
    accent: '#ef4444',
    badgeCol: '#fb7185',
    look: 'dreadlord',
    maxHp: 80,
    mobaHp: 720,
    melee: true,
    relic: { id: 'kh_dread_aura', icon: '🩸', name: 'Vampiric Aura', desc: 'Party heals +3 HP every time an Attack deals 12+ dmg (stacks per copy!).' },
    aiAction: { kind: 'drain', dmg: 9, heal: 5, label: 'Carrion Swarm' },
    spireCards: [
      { id: 'kh_dread_swarm', name: 'Bat Flutter', type: 'shadow', cost: 1, icon: '🦇', dmg: 5, upgDmg: 8, heal: 2, aoe: true, isStarter: true, desc: 'Bat wave: {dmg} AoE dmg & Heal 2.' },
      { id: 'kh_dread_sleep', name: 'Drowsy Hex', type: 'skill', cost: 1, icon: '💤', weak: 2, block: 6, upgBlock: 9, isStarter: true, desc: '2 Weak & +{block} Block.' },
      { id: 'kh_dread_claw', name: 'Nightmare Swipe', type: 'shadow', cost: 1, icon: '🧛', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Deal {dmg} dark claw dmg.' }
    ],
    spireRewardCards: [
      { id: 'kh_dread_infernal', name: 'CALL INFERNAL METEOR!', type: 'shadow', rarity: 'rare', cost: 2, icon: '☄️', dmg: 32, upgDmg: 44, summon: '🔥 Infernal', aoe: true, vuln: 2, desc: 'Drop flaming meteor ({dmg} AoE), 2 Vuln & summon 🔥 Infernal!' },
      { id: 'kh_dread_feast', name: 'Vampiric Lord Swarm', type: 'shadow', rarity: 'uncommon', cost: 2, icon: '🦇', dmg: 24, upgDmg: 34, aoe: true, heal: 18, upgHeal: 26, desc: '{dmg} AoE bat storm & Heal {heal} HP!' },
      { id: 'kh_dread_abyss', name: 'Eternal Nightmare', type: 'skill', rarity: 'uncommon', cost: 1, icon: '💤', weak: 4, vuln: 3, aoe: true, block: 18, desc: '4 Weak & 3 Vuln ALL foes + 18 Block!' },
      { id: 'kh_dread_throne', name: 'Nathrezim Blood Reign', type: 'power', rarity: 'rare', cost: 2, icon: '🩸', strength: 6, upgStrength: 9, heal: 22, draw: 2, desc: '+{strength} Str, +22 HP & Draw 2!' }
    ],
    mobaKit: {
      speed: 214, range: 155, aaDmg: 31, aaCd: 0.44,
      s1: { name: 'Carrion Swarm', icon: '🦇', color: '#f43f5e', cd: 3.2, cost: 13, kind: 'line', range: 365, dmg: 70, slow: 1.6, desc: 'Sends a wave of crimson vampire bats!' },
      s2: { name: 'Sleep Hex', icon: '💤', color: '#a855f7', cd: 4.5, cost: 14, kind: 'stun_orb', range: 330, radius: 85, dmg: 58, stun: 1.5, desc: 'Puts enemies to sleep!' },
      ult: { name: 'Infernal Drop', icon: '☄️', color: '#fb923c', cd: 11.0, cost: 28, kind: 'mega_spawn', range: 300, shield: 160, desc: 'Drops a giant flaming Infernal golem!' }
    }
  },
  {
    id: 'orc_axewarrior',
    name: 'Orc Axewarrior',
    title: 'Bloodlust Chibi Chieftain',
    role: 'Cleave Berserker',
    icon: '🪓',
    colA: '#bbf7d0',
    colB: '#15803d',
    accent: '#ef4444',
    badgeCol: '#4ade80',
    look: 'orc_axe',
    maxHp: 88,
    mobaHp: 790,
    melee: true,
    relic: { id: 'kh_orc_horn', icon: '📯', name: 'Warchief Horn', desc: 'Start every battle with +3 Strength (stacks per copy!).' },
    aiAction: { kind: 'aoe', dmg: 10, label: 'Warchief Cleave' },
    spireCards: [
      { id: 'kh_orc_chop', name: 'Axe Chop', type: 'attack', cost: 1, icon: '🪓', dmg: 8, upgDmg: 11, isStarter: true, desc: 'Crisp orcish axe chop for {dmg} dmg.' },
      { id: 'kh_orc_brace', name: 'Iron Hide', type: 'defense', cost: 1, icon: '🛡️', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} tough Block.' },
      { id: 'kh_orc_shout', name: 'Grunt Shout', type: 'power', cost: 1, icon: '📯', strength: 2, upgStrength: 3, isStarter: true, desc: 'Gain +{strength} Strength.' }
    ],
    spireRewardCards: [
      { id: 'kh_orc_warcry', name: 'LOK-TAR BLOODLUST!!', type: 'power', rarity: 'rare', cost: 1, icon: '📯', strength: 7, upgStrength: 10, energy: 1, draw: 2, desc: 'WARCHIEF ROAR! +{strength} Str, +1 Mana & Draw 2!' },
      { id: 'kh_orc_whirl', name: 'Warchief Bladestorm', type: 'attack', rarity: 'rare', cost: 2, icon: '🌪️', dmg: 36, upgDmg: 50, aoe: true, vuln: 2, desc: 'Spin giant axe hitting ALL foes for {dmg} dmg & 2 Vuln!' },
      { id: 'kh_orc_cleave', name: 'Gorehowl Execute', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🪓', dmg: 26, upgDmg: 36, desc: 'Brutal single-target cleave for {dmg} dmg!' },
      { id: 'kh_orc_banner', name: 'Horde Warbanner', type: 'coop', rarity: 'uncommon', cost: 1, icon: '🔥', strength: 4, upgStrength: 6, block: 18, desc: '+{strength} Str & +18 Party Block!' }
    ],
    mobaKit: {
      speed: 214, range: 140, aaDmg: 35, aaCd: 0.44,
      s1: { name: 'Orc Charge', icon: '🪓', color: '#4ade80', cd: 3.6, cost: 10, kind: 'dash_dmg', range: 200, dmg: 64, slow: 1.8, desc: 'Charges forward with battleaxe!' },
      s2: { name: 'Bladestorm', icon: '🌪️', color: '#ef4444', cd: 4.8, cost: 12, kind: 'whirlwind', range: 118, radius: 114, dmg: 28, dur: 2.8, desc: 'Unstoppable spinning axe frenzy!' },
      ult: { name: 'Chieftain Chop', icon: '💥', color: '#fde047', cd: 9.5, cost: 22, kind: 'execute_cone', range: 245, dmg: 152, desc: 'Devastating execute cleave!' }
    }
  },
  {
    id: 'coder',
    name: 'Coder',
    title: 'Neon Hoodie Dev Wizard',
    role: 'Combo Hacker',
    icon: '💻',
    colA: '#a5f3fc',
    colB: '#0f172a',
    accent: '#22d3ee',
    badgeCol: '#22d3ee',
    look: 'coder',
    maxHp: 72,
    mobaHp: 560,
    melee: false,
    relic: { id: 'kh_coder_coffee', icon: '☕', name: '3AM Espresso', desc: 'Draw +1 extra card EVERY single turn (stacks per copy!).' },
    aiAction: { kind: 'buff', energy: 1, block: 7, label: 'Hotfix Patch' },
    spireCards: [
      { id: 'kh_coder_ping', name: 'Ping Packet', type: 'attack', cost: 1, icon: '📡', dmg: 6, upgDmg: 9, draw: 1, isStarter: true, desc: 'Deal {dmg} dmg & Draw 1.' },
      { id: 'kh_coder_patch', name: 'Mini Hotfix', type: 'virtue', cost: 1, icon: '🩹', heal: 4, upgHeal: 7, block: 5, upgBlock: 8, isStarter: true, desc: 'Heal {heal} HP & +{block} Block.' },
      { id: 'kh_coder_fw', name: 'Local Firewall', type: 'defense', cost: 1, icon: '🛡️', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} Firewall Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_coder_loop', name: 'Infinite Loop()', type: 'skill', rarity: 'uncommon', cost: 0, icon: '🔁', draw: 3, upgDraw: 4, energy: 2, desc: '0 Energy! +2 Shared Mana & Draw {draw} cards!' },
      { id: 'kh_coder_nuke', name: 'sudo rm -rf *', type: 'attack', rarity: 'rare', cost: 2, icon: '💻', dmg: 38, upgDmg: 54, vuln: 3, aoe: true, desc: 'DELETE ALL ENEMIES! {dmg} AoE dmg & 3 Vuln!' },
      { id: 'kh_coder_deploy', name: 'Zero-Downtime Hotfix', type: 'virtue', rarity: 'uncommon', cost: 1, icon: '🩹', heal: 22, upgHeal: 32, block: 22, upgBlock: 32, desc: 'Heal {heal} HP & +{block} Firewall Block!' },
      { id: 'kh_coder_overclock', name: 'Quantum Compile', type: 'power', rarity: 'rare', cost: 1, icon: '⚡', maxEnergy: 2, strength: 5, draw: 3, desc: '+2 Max Mana, +5 Str & Draw 3!' }
    ],
    mobaKit: {
      speed: 216, range: 285, aaDmg: 24, aaCd: 0.4,
      s1: { name: 'Bug Blast', icon: '🐛', color: '#22d3ee', cd: 2.8, cost: 11, kind: 'stun_orb', range: 345, radius: 85, dmg: 60, stun: 1.3, desc: 'Freezes enemies with a fatal Blue Screen!' },
      s2: { name: 'Firewall', icon: '🛡️', color: '#38bdf8', cd: 4.2, cost: 12, kind: 'shield_surge', range: 170, shield: 155, speedBuff: 3.0, desc: 'Deploys glowing cyber firewall + speed!' },
      ult: { name: 'sudo rm -rf!', icon: '💻', color: '#a855f7', cd: 10.0, cost: 26, kind: 'air_strike', range: 385, radius: 150, dmg: 58, dur: 3.0, desc: 'Drops 4 glitch-meteors deleting enemies!' }
    }
  },
  {
    id: 'dictator',
    name: 'El Dictador',
    title: 'Comically Tiny Grand Marshall',
    role: 'Gold & Decree Boss',
    icon: '🎖️',
    colA: '#fde68a',
    colB: '#7f1d1d',
    accent: '#facc15',
    badgeCol: '#fbbf24',
    look: 'dictator',
    maxHp: 80,
    mobaHp: 680,
    melee: false,
    relic: { id: 'kh_dict_medal', icon: '🎖️', name: '99 Fake Medals', desc: 'Earn +$20 bonus Gold & +5 Block every battle (stacks per copy!).' },
    aiAction: { kind: 'summon', dmg: 7, summon: '💂 Guard', label: 'Iron Decree' },
    spireCards: [
      { id: 'kh_dict_tax', name: 'Stamp Tax', type: 'shadow', cost: 1, icon: '💰', dmg: 6, upgDmg: 9, goldGain: 12, isStarter: true, desc: 'Deal {dmg} dmg & seize +$12 Gold.' },
      { id: 'kh_dict_guard', name: 'Palace Sentry', type: 'defense', cost: 1, icon: '💂', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} palace Block.' },
      { id: 'kh_dict_speech', name: 'Tiny Megaphone', type: 'skill', cost: 1, icon: '📢', weak: 1, block: 5, upgBlock: 8, isStarter: true, desc: '1 Weak & +{block} Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_dict_statue', name: 'GOLDEN STATUE DROP!', type: 'attack', rarity: 'rare', cost: 2, icon: '🗽', dmg: 38, upgDmg: 52, aoe: true, weak: 3, goldGain: 45, desc: 'Drop giant gold statue on ALL foes: {dmg} dmg, 3 Weak & +$45 Gold!' },
      { id: 'kh_dict_legion', name: 'Royal Guard Parade', type: 'defense', rarity: 'uncommon', cost: 2, icon: '💂', block: 26, upgBlock: 36, summon: '💂 Guard', summonCount: 2, desc: '+{block} Block & summon TWO 💂 Guards!' },
      { id: 'kh_dict_treasury', name: 'National Treasury Seizure', type: 'shadow', rarity: 'uncommon', cost: 1, icon: '💰', dmg: 20, upgDmg: 28, goldGain: 75, draw: 2, desc: '{dmg} dmg, +$75 Gold & Draw 2!' },
      { id: 'kh_dict_medals', name: '1000 Fake Medals', type: 'power', rarity: 'rare', cost: 1, icon: '🎖️', strength: 6, upgStrength: 9, block: 20, goldGain: 50, desc: '+{strength} Str, +20 Block & +$50 Gold!' }
    ],
    mobaKit: {
      speed: 206, range: 265, aaDmg: 25, aaCd: 0.43,
      s1: { name: 'Bodyguard', icon: '💂', color: '#fbbf24', cd: 4.5, cost: 14, kind: 'summon_spawn', range: 295, dmg: 26, desc: 'Summons an over-decorated laser bodyguard!' },
      s2: { name: 'Propaganda', icon: '📢', color: '#f87171', cd: 4.2, cost: 13, kind: 'ally_heal_speed', range: 250, heal: 130, speedBuff: 3.0, desc: 'Loud megaphone speech boosting team speed & HP!' },
      ult: { name: 'Statue Strike!', icon: '🗽', color: '#fde047', cd: 10.5, cost: 26, kind: 'air_strike', range: 380, radius: 150, dmg: 60, dur: 3.0, desc: 'Drops 4 giant golden statues from the sky!' }
    }
  },

  // =========================================================================
  // ⚔️ NEW FULL-CLASS MOBA HEROES (BALMOG, ESTELLE, ODETTA, PHARSIA, RAPHAELA, VALEN, ZHASKOR!)
  // Now 100% playable across Slay the Spire, Hearthstone 2v2, Magic 2v2, MOBA & Arcade!
  // =========================================================================
  {
    id: 'balmog',
    name: 'Balmog',
    title: 'Bloody Axe Berserker (MLBB)',
    role: 'Execute Fighter',
    icon: '🪓',
    colA: '#fca5a5',
    colB: '#b91c1c',
    accent: '#fbbf24',
    badgeCol: '#ef4444',
    look: 'balmond',
    maxHp: 88,
    mobaHp: 750,
    melee: true,
    relic: { id: 'kh_balm_axe', icon: '🪓', name: 'Bloodthirst Axe', desc: 'Heal +8 HP whenever you defeat an enemy & +2 Strength on Turn 1 (stacks!).' },
    aiAction: { kind: 'aoe', dmg: 10, label: 'Cyclone Sweep' },
    spireCards: [
      { id: 'kh_balm_lock', name: 'Soul Lock Charge', type: 'attack', cost: 1, icon: '🪓', dmg: 7, upgDmg: 10, vuln: 1, isStarter: true, desc: 'Charge foe for {dmg} dmg & 1 Vulnerable.' },
      { id: 'kh_balm_spin', name: 'Mini Cyclone', type: 'attack', cost: 1, icon: '🌪️', dmg: 5, upgDmg: 8, aoe: true, isStarter: true, desc: 'Whirl battleaxe hitting ALL foes for {dmg} dmg.' },
      { id: 'kh_balm_plate', name: 'Crimson Guard', type: 'defense', cost: 1, icon: '🛡️', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} berserker Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_balm_lethal', name: 'LETHAL COUNTER EXECUTE!', type: 'attack', rarity: 'rare', cost: 2, icon: '💥', dmg: 38, upgDmg: 54, ifVulnDoubleDmg: true, heal: 14, desc: 'MASSIVE AXE SLAM! {dmg} dmg (2× vs Vulnerable!) & Heal +14 HP!' },
      { id: 'kh_balm_cyclone', name: 'Crimson Cyclone Frenzy', type: 'attack', rarity: 'uncommon', cost: 2, icon: '🌪️', dmg: 28, upgDmg: 40, aoe: true, strength: 3, desc: 'Shred ALL foes for {dmg} AoE dmg & +3 Str!' },
      { id: 'kh_balm_thirst', name: 'Bloodthirst Rampage', type: 'power', rarity: 'uncommon', cost: 1, icon: '🩸', strength: 6, upgStrength: 9, heal: 14, block: 12, desc: '+{strength} Str, +14 HP & +12 Block!' },
      { id: 'kh_balm_sunder', name: 'Warlord Cleave', type: 'attack', rarity: 'rare', cost: 1, icon: '🪓', dmg: 24, upgDmg: 34, vuln: 3, aoe: true, desc: '{dmg} AoE dmg & 3 Vulnerable to ALL!' }
    ],
    mobaKit: {
      speed: 214, range: 136, aaDmg: 34, aaCd: 0.44,
      s1: { name: 'Soul Lock', icon: '🪓', color: '#f87171', cd: 4.0, cost: 10, kind: 'dash_dmg', range: 195, dmg: 58, slow: 1.8, desc: 'Charges forward with axe, slamming & slowing enemies!' },
      s2: { name: 'Cyclone', icon: '🌪️', color: '#ef4444', cd: 5.0, cost: 12, kind: 'whirlwind', range: 115, radius: 108, dmg: 26, dur: 2.8, desc: 'Spins giant battleaxe shredding everyone nearby!' },
      ult: { name: 'Lethal Axe', icon: '💥', color: '#facc15', cd: 9.5, cost: 20, kind: 'execute_cone', range: 245, dmg: 142, desc: 'Giant crimson axe smash dealing HUGE Execute bonus!' }
    }
  },
  {
    id: 'estelle',
    name: 'Estelle',
    title: 'Moon Elf Healer Queen (MLBB)',
    role: 'Moonlight Support',
    icon: '🌙',
    colA: '#d1fae5',
    colB: '#059669',
    accent: '#fef08a',
    badgeCol: '#34d399',
    look: 'estes',
    maxHp: 78,
    mobaHp: 610,
    melee: false,
    relic: { id: 'kh_est_moon', icon: '🌙', name: 'Moonlight Tome', desc: 'Heal +5 Party HP & +5 Block at the start of every battle (stacks!).' },
    aiAction: { kind: 'heal_block', heal: 10, block: 5, label: 'Moonlight Immersion' },
    spireCards: [
      { id: 'kh_est_link', name: 'Moon Link', type: 'virtue', cost: 1, icon: '💚', heal: 6, upgHeal: 9, block: 4, upgBlock: 6, isStarter: true, desc: 'Restore {heal} Party HP & +{block} Block.' },
      { id: 'kh_est_domain', name: 'Lunar Circle', type: 'skill', cost: 1, icon: '🌕', dmg: 5, upgDmg: 8, weak: 1, aoe: true, isStarter: true, desc: '{dmg} AoE lunar dmg & 1 Weak ALL.' },
      { id: 'kh_est_veil', name: 'Emerald Veil', type: 'defense', cost: 1, icon: '🍃', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} emerald Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_est_bless', name: 'BLESSING OF MOON GODDESS!', type: 'virtue', rarity: 'rare', cost: 2, icon: '✨', heal: 34, upgHeal: 48, block: 28, upgBlock: 38, draw: 2, desc: 'IMMORTAL TEAM! +{heal} HP, +{block} Block & Draw 2!' },
      { id: 'kh_est_sanctuary', name: 'Emerald Moon Sanctuary', type: 'coop', rarity: 'uncommon', cost: 1, icon: '🌙', heal: 18, upgHeal: 26, block: 18, upgBlock: 26, strength: 3, desc: '+{heal} HP, +{block} Block & +3 Str!' },
      { id: 'kh_est_eclipse', name: 'Moonlit Domain Nova', type: 'skill', rarity: 'uncommon', cost: 2, icon: '🌕', dmg: 24, upgDmg: 34, weak: 3, vuln: 2, aoe: true, heal: 12, desc: '{dmg} AoE, 3 Weak, 2 Vuln ALL & +12 HP!' },
      { id: 'kh_est_script', name: 'Code of Moon Elves', type: 'power', rarity: 'rare', cost: 1, icon: '📖', maxEnergy: 1, heal: 16, energy: 2, draw: 3, desc: '+1 Max Mana, +2 Mana now, +16 HP & Draw 3!' }
    ],
    mobaKit: {
      speed: 204, range: 265, aaDmg: 22, aaCd: 0.46,
      s1: { name: 'Moon Heal', icon: '💚', color: '#34d399', cd: 3.6, cost: 14, kind: 'ally_heal_link', range: 285, heal: 140, shield: 55, desc: 'Links an emerald Moonbeam healing both YOU and your Ally!' },
      s2: { name: 'Moon Domain', icon: '🌕', color: '#a7f3d0', cd: 5.0, cost: 15, kind: 'dot_zone', range: 310, radius: 102, dmg: 18, slow: 2.6, dur: 3.0, desc: 'Drops a radiant lunar circle that slows & damages foes!' },
      ult: { name: 'Moon Bless', icon: '✨', color: '#fde047', cd: 11.0, cost: 26, kind: 'sanctuary_heal', range: 220, radius: 190, heal: 240, shield: 110, dur: 3.2, desc: 'Unleashes an immense emerald-gold healing sanctuary!' }
    }
  },
  {
    id: 'odetta',
    name: 'Odetta',
    title: 'Swan Lake Princess (MLBB)',
    role: 'Aria AoE Mage',
    icon: '🦢',
    colA: '#f0f9ff',
    colB: '#3b82f6',
    accent: '#fbcfe8',
    badgeCol: '#93c5fd',
    look: 'odette',
    maxHp: 72,
    mobaHp: 545,
    melee: false,
    relic: { id: 'kh_ode_aria', icon: '🦢', name: 'Lakeshore Ambience', desc: 'Every 3rd card played triggers +8 AoE Musical Bounce to ALL enemies (stacks!).' },
    aiAction: { kind: 'aoe', dmg: 8, label: 'Swan Song' },
    spireCards: [
      { id: 'kh_ode_swan', name: 'Avian Authority', type: 'attack', cost: 1, icon: '🦢', dmg: 6, upgDmg: 9, weak: 1, isStarter: true, desc: 'Send swan spirit: {dmg} dmg & 1 Weak.' },
      { id: 'kh_ode_nova', name: 'Blue Note', type: 'skill', cost: 1, icon: '🎶', dmg: 5, upgDmg: 8, aoe: true, isStarter: true, desc: 'Musical chime hits ALL foes for {dmg} dmg.' },
      { id: 'kh_ode_waltz', name: 'Satin Pirouette', type: 'defense', cost: 1, icon: '💃', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} graceful Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_ode_song', name: 'SWAN SONG ARIA!!', type: 'attack', rarity: 'rare', cost: 2, icon: '💃', dmg: 38, upgDmg: 52, aoe: true, block: 24, upgBlock: 34, desc: 'SHOWSTOPPING DOME! {dmg} AoE dmg ALL foes & +{block} Shield!' },
      { id: 'kh_ode_bluenova', name: 'Blue Nova Harmony', type: 'skill', rarity: 'uncommon', cost: 1, icon: '🎶', dmg: 18, upgDmg: 26, aoe: true, weak: 3, vuln: 2, desc: '{dmg} AoE, 3 Weak & 2 Vuln ALL!' },
      { id: 'kh_ode_encore', name: 'Swan Lake Crescendo', type: 'coop', rarity: 'uncommon', cost: 1, icon: '🦢', draw: 3, energy: 2, block: 14, desc: '+2 Shared Mana, +14 Block & Draw 3!' },
      { id: 'kh_ode_finale', name: 'Crystal Symphony', type: 'attack', rarity: 'rare', cost: 2, icon: '✨', dmg: 30, upgDmg: 42, aoe: true, heal: 16, strength: 4, desc: '{dmg} AoE, +16 HP & +4 Strength!' }
    ],
    mobaKit: {
      speed: 204, range: 280, aaDmg: 24, aaCd: 0.43,
      s1: { name: 'Swan Spirit', icon: '🦢', color: '#93c5fd', cd: 3.2, cost: 14, kind: 'line', range: 375, dmg: 68, slow: 2.2, desc: 'Sends a graceful glowing blue Swan spirit piercing foes!' },
      s2: { name: 'Blue Nova', icon: '🎶', color: '#60a5fa', cd: 4.8, cost: 15, kind: 'stun_orb', range: 345, radius: 86, dmg: 66, stun: 1.4, desc: 'Fires splitting magic orbs that immobilize enemies!' },
      ult: { name: 'Swan Song', icon: '💃', color: '#93c5fd', cd: 11.0, cost: 28, kind: 'swan_song', range: 190, radius: 185, dmg: 28, shield: 175, dur: 3.2, desc: 'Huge sparkling musical Swan Dance dome pulsing massive AoE + shield!' }
    }
  },
  {
    id: 'pharsia',
    name: 'Pharsia',
    title: 'Wings of Vengeance (MLBB)',
    role: 'Artillery Mage',
    icon: '🦅',
    colA: '#ffe4e6',
    colB: '#9f1239',
    accent: '#fbbf24',
    badgeCol: '#f43f5e',
    look: 'pharsa',
    maxHp: 70,
    mobaHp: 520,
    melee: false,
    relic: { id: 'kh_phar_crow', icon: '🦅', name: 'Verri’s Feather', desc: 'Start every battle applying 2 Vulnerable to ALL enemies (stacks!).' },
    aiAction: { kind: 'aoe', dmg: 9, label: 'Feathered Air Strike' },
    spireCards: [
      { id: 'kh_phar_mark', name: 'Curse of Crow', type: 'skill', cost: 1, icon: '🪶', dmg: 5, upgDmg: 8, vuln: 1, aoe: true, isStarter: true, desc: '{dmg} AoE dmg & 1 Vulnerable ALL.' },
      { id: 'kh_phar_bolt', name: 'Energy Impact', type: 'attack', cost: 1, icon: '⚡', dmg: 8, upgDmg: 11, isStarter: true, desc: 'Scarlet bolt dealing {dmg} dmg.' },
      { id: 'kh_phar_wings', name: 'Wings by Wings', type: 'defense', cost: 1, icon: '🦅', block: 6, upgBlock: 9, draw: 1, isStarter: true, desc: '+{block} Block & Draw 1.' }
    ],
    spireRewardCards: [
      { id: 'kh_phar_strike', name: 'FEATHERED AIR STRIKE!', type: 'attack', rarity: 'rare', cost: 2, icon: '☄️', dmg: 44, upgDmg: 60, aoe: true, vuln: 2, desc: 'SKY BOMBARDMENT! {dmg} AoE crimson meteors & 2 Vuln ALL!' },
      { id: 'kh_phar_verri', name: 'Spiritual Unity Volley', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🪶', dmg: 22, upgDmg: 30, aoe: true, vuln: 3, desc: '{dmg} AoE dmg & 3 Vulnerable to ALL!' },
      { id: 'kh_phar_beam', name: 'Scarlet Lance Cannon', type: 'attack', rarity: 'uncommon', cost: 1, icon: '⚡', dmg: 26, upgDmg: 36, ifVulnDoubleDmg: true, desc: 'Deal {dmg} dmg (2× DOUBLE DAMAGE to Vulnerable foes!).' },
      { id: 'kh_phar_sovereign', name: 'Askati Sky Sovereign', type: 'power', rarity: 'rare', cost: 1, icon: '👑', strength: 6, upgStrength: 9, energy: 2, draw: 2, desc: '+{strength} Str, +2 Mana & Draw 2!' }
    ],
    mobaKit: {
      speed: 208, range: 295, aaDmg: 24, aaCd: 0.44,
      s1: { name: 'Crow Mark', icon: '🪶', color: '#fb7185', cd: 3.4, cost: 13, kind: 'aoe', range: 335, radius: 94, dmg: 58, stun: 1.05, desc: 'Swoops raven feathers marking & stunning foes!' },
      s2: { name: 'Energy Bolt', icon: '⚡', color: '#f43f5e', cd: 3.0, cost: 14, kind: 'line', range: 415, dmg: 82, desc: 'Blasts a long-range scarlet-gold piercing beam!' },
      ult: { name: 'Air Strike', icon: '☄️', color: '#fbbf24', cd: 11.0, cost: 28, kind: 'air_strike', range: 385, radius: 148, dmg: 56, dur: 3.2, desc: 'Calls down 4 devastating sky meteors!' }
    }
  },
  {
    id: 'raphaela',
    name: 'Raphaela',
    title: 'Seraphim Wings of Dawn (MLBB)',
    role: 'Angelic Support',
    icon: '🪽',
    colA: '#fefce8',
    colB: '#eab308',
    accent: '#bae6fd',
    badgeCol: '#fde047',
    look: 'rafaela',
    maxHp: 76,
    mobaHp: 590,
    melee: false,
    relic: { id: 'kh_raph_wings', icon: '🪽', name: 'Seraphim Halo', desc: 'Heal +4 HP & Draw +1 card on Turn 1 of every combat (stacks!).' },
    aiAction: { kind: 'heal_block', heal: 9, block: 6, label: 'Holy Healing' },
    spireCards: [
      { id: 'kh_raph_light', name: 'Light of Retribution', type: 'virtue', cost: 1, icon: '✨', dmg: 5, upgDmg: 8, aoe: true, isStarter: true, desc: 'Smite ALL foes for {dmg} radiant dmg.' },
      { id: 'kh_raph_heal', name: 'Angel Feather', type: 'virtue', cost: 1, icon: '🪽', heal: 5, upgHeal: 8, block: 5, upgBlock: 8, isStarter: true, desc: 'Heal {heal} HP & +{block} Block.' },
      { id: 'kh_raph_grace', name: 'Sky Guard', type: 'defense', cost: 1, icon: '🌟', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} golden Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_raph_baptism', name: 'HOLY BAPTISM BEAM!', type: 'virtue', rarity: 'rare', cost: 2, icon: '🌟', dmg: 34, upgDmg: 48, aoe: true, weak: 4, heal: 18, desc: 'HEAVENLY BEAM! {dmg} AoE dmg, 4 Weak ALL & +18 HP!' },
      { id: 'kh_raph_haste', name: 'Seraphim Wings Turbo', type: 'coop', rarity: 'uncommon', cost: 0, icon: '🕊️', energy: 2, draw: 2, heal: 12, block: 12, desc: '0 Energy! +2 Mana, +12 HP, +12 Block & Draw 2!' },
      { id: 'kh_raph_choir', name: 'Celestial Sanctuary', type: 'virtue', rarity: 'uncommon', cost: 1, icon: '💖', heal: 24, upgHeal: 34, block: 22, desc: 'Heal {heal} HP & +22 Block!' },
      { id: 'kh_raph_wrath', name: 'Retribution Nova', type: 'virtue', rarity: 'rare', cost: 2, icon: '☀️', dmg: 30, upgDmg: 42, aoe: true, vuln: 3, strength: 4, desc: '{dmg} AoE, 3 Vuln ALL & +4 Strength!' }
    ],
    mobaKit: {
      speed: 212, range: 270, aaDmg: 23, aaCd: 0.44,
      s1: { name: 'Holy Light', icon: '✨', color: '#fef08a', cd: 2.8, cost: 12, kind: 'homing_smite', range: 315, dmg: 58, slow: 2.0, desc: 'Smites up to 3 nearby enemies with heavenly bolts!' },
      s2: { name: 'Angel Wings', icon: '🕊️', color: '#86efac', cd: 4.8, cost: 15, kind: 'ally_heal_speed', range: 240, heal: 125, speedBuff: 3.2, desc: 'Heals you & ally + bursts movement speed!' },
      ult: { name: 'Holy Baptism', icon: '🌟', color: '#fde047', cd: 10.0, cost: 26, kind: 'stun_beam', range: 395, dmg: 140, stun: 1.7, desc: 'Unleashes a wide golden angel beam STUNNING every enemy!' }
    }
  },
  {
    id: 'valen',
    name: 'Valen',
    title: 'Windtalker of the Dunes (MLBB)',
    role: 'Cyclone Mage',
    icon: '🌪️',
    colA: '#ccfbf1',
    colB: '#0d9488',
    accent: '#fde047',
    badgeCol: '#2dd4bf',
    look: 'vale',
    maxHp: 72,
    mobaHp: 540,
    melee: false,
    relic: { id: 'kh_val_wind', icon: '🌪️', name: 'Windtalk Charm', desc: 'Draw +2 extra cards on Turn 1 & +1 Shared Mana on Turn 1 (stacks!).' },
    aiAction: { kind: 'aoe', dmg: 8, label: 'Windstorm' },
    spireCards: [
      { id: 'kh_val_blade', name: 'Wind Sickle', type: 'attack', cost: 1, icon: '💨', dmg: 6, upgDmg: 9, aoe: true, isStarter: true, desc: 'Slice ALL foes for {dmg} wind dmg.' },
      { id: 'kh_val_blow', name: 'Breeze Gust', type: 'skill', cost: 1, icon: '🌪️', dmg: 5, upgDmg: 8, weak: 1, draw: 1, isStarter: true, desc: '{dmg} dmg, 1 Weak & Draw 1.' },
      { id: 'kh_val_silk', name: 'Gale Barrier', type: 'defense', cost: 1, icon: '🌊', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} wind Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_val_storm', name: 'WINDSTORM CYCLONE!!', type: 'attack', rarity: 'rare', cost: 2, icon: '🌀', dmg: 42, upgDmg: 58, aoe: true, vuln: 3, weak: 2, desc: 'GIANT TORNADO! {dmg} AoE dmg, 3 Vuln & 2 Weak ALL!' },
      { id: 'kh_val_tornado', name: 'Airborne Windblow', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🌪️', dmg: 22, upgDmg: 30, aoe: true, draw: 2, desc: '{dmg} AoE knock-up & Draw 2 cards!' },
      { id: 'kh_val_tailwind', name: 'Desert Tailwind', type: 'skill', rarity: 'uncommon', cost: 0, icon: '💨', energy: 2, draw: 3, block: 12, desc: '0 Energy! +2 Shared Mana, +12 Block & Draw 3!' },
      { id: 'kh_val_tempest', name: 'Twin Tempest Sovereign', type: 'power', rarity: 'rare', cost: 1, icon: '⚡', strength: 5, upgStrength: 8, orb: 'lightning', orbCount: 2, desc: '+{strength} Str & Channel TWO Lightning!' }
    ],
    mobaKit: {
      speed: 222, range: 280, aaDmg: 24, aaCd: 0.42,
      s1: { name: 'Wind Blade', icon: '💨', color: '#2dd4bf', cd: 2.8, cost: 13, kind: 'twin_wind', range: 345, dmg: 52, desc: 'Unleashes twin turquoise wind sickles!' },
      s2: { name: 'Windblow', icon: '🌪️', color: '#5eead4', cd: 4.5, cost: 15, kind: 'tornado', range: 375, dmg: 68, stun: 1.15, desc: 'Sends a roaring tornado launching enemies AIRBORNE!' },
      ult: { name: 'Windstorm', icon: '🌀', color: '#14b8a6', cd: 10.5, cost: 28, kind: 'windstorm', range: 335, radius: 145, dmg: 165, dur: 1.25, desc: 'Pulling cyclone exploding in a giant turquoise blast!' }
    }
  },
  {
    id: 'zhaskor',
    name: 'Zhaskor',
    title: 'King of Swarms (MLBB)',
    role: 'Void Summoner',
    icon: '👁️',
    colA: '#f3e8ff',
    colB: '#7e22ce',
    accent: '#facc15',
    badgeCol: '#a855f7',
    look: 'zhask',
    maxHp: 74,
    mobaHp: 550,
    melee: false,
    relic: { id: 'kh_zha_spawn', icon: '👁️', name: 'Nightmaric Core', desc: 'Starts combat with 1 👁️ Nightmaric Spawn turret (stacks per copy!).' },
    aiAction: { kind: 'summon', dmg: 8, summon: '👁️ Spawn', label: 'Nightmaric Spawn' },
    spireCards: [
      { id: 'kh_zha_turret', name: 'Deploy Spawn', type: 'skill', cost: 1, icon: '👁️', summon: '👁️ Spawn', block: 4, upgBlock: 7, isStarter: true, desc: 'Summon 👁️ Spawn & +{block} Block.' },
      { id: 'kh_zha_beam', name: 'Mind Probe', type: 'shadow', cost: 1, icon: '💜', dmg: 7, upgDmg: 10, isStarter: true, desc: 'Fire psionic beam for {dmg} dmg.' },
      { id: 'kh_zha_shell', name: 'Kastiya Shell', type: 'defense', cost: 1, icon: '🌌', block: 7, upgBlock: 10, isStarter: true, desc: 'Gain {block} void Block.' }
    ],
    spireRewardCards: [
      { id: 'kh_zha_dominate', name: 'DOMINATOR’S DESCENT!!', type: 'coop', rarity: 'rare', cost: 2, icon: '👑', summon: '👁️ Mega Spawn', summonCount: 2, dmg: 30, upgDmg: 42, aoe: true, block: 22, desc: 'MEGA SPAWN! Summon TWO 👁️ Mega Spawns, {dmg} AoE & +22 Block!' },
      { id: 'kh_zha_eater', name: 'Twin Mind-Eater Ray', type: 'shadow', rarity: 'uncommon', cost: 1, icon: '💜', dmg: 22, upgDmg: 32, vuln: 3, draw: 1, desc: 'Twin void laser: {dmg} dmg, 3 Vuln & Draw 1!' },
      { id: 'kh_zha_hive', name: 'Hive Mind Clones', type: 'shadow', rarity: 'uncommon', cost: 1, icon: '👁️', dmg: 18, upgDmg: 26, aoe: true, poison: 10, desc: '{dmg} AoE void swarm & 10 Poison ALL!' },
      { id: 'kh_zha_king', name: 'Sovereign of Kastiya', type: 'power', rarity: 'rare', cost: 2, icon: '🌌', strength: 6, upgStrength: 9, summon: '👁️ Spawn', energy: 2, draw: 2, desc: '+{strength} Str, +👁️ Spawn, +2 Mana & Draw 2!' }
    ],
    mobaKit: {
      speed: 206, range: 275, aaDmg: 23, aaCd: 0.44,
      s1: { name: 'Spawn Turret', icon: '👁️', color: '#c084fc', cd: 4.5, cost: 15, kind: 'summon_spawn', range: 295, dmg: 26, desc: 'Summons a live Nightmaric Spawn turret!' },
      s2: { name: 'Mind Eater', icon: '💜', color: '#e879f9', cd: 3.6, cost: 14, kind: 'mind_eater', range: 365, dmg: 66, stun: 0.9, desc: 'Fires a piercing psychic beam from BOTH you AND your Spawn!' },
      ult: { name: 'Mega Spawn', icon: '👑', color: '#a855f7', cd: 11.5, cost: 28, kind: 'mega_spawn', range: 295, shield: 160, desc: 'Super-evolves your Nightmaric Spawn into a GIANT MONSTER!' }
    }
  },
  {
    id: 'freder_seric',
    name: 'Freder Seric',
    title: 'Naya Beanstalk Overlord Sovereign',
    role: 'Ramp / ETB Titan',
    icon: '👑',
    colA: '#fef08a',
    colB: '#15803d',
    accent: '#facc15',
    badgeCol: '#4ade80',
    look: 'freder_seric',
    maxHp: 82,
    mobaHp: 680,
    melee: false,
    relic: { id: 'kh_freder_beanstalk', icon: '🌱', name: 'Up the Beanstalk', desc: 'Gain +1 Energy on Turn 1 & Draw +1 card whenever you play a 2+ Cost card (stacks per copy!).' },
    aiAction: { kind: 'buff', dmg: 10, block: 6, label: 'Overlord Hauntwoods' },
    spireCards: [
      { id: 'kh_fs_beanstalk', name: 'Up the Beanstalk', type: 'power', cost: 1, icon: '🌱', draw: 2, energy: 1, upgDraw: 3, isStarter: true, desc: 'Draw {draw} cards & +1 Energy! Massive ramp engine.' },
      { id: 'kh_fs_overlord', name: 'Hauntwoods Overlord', type: 'attack', cost: 2, icon: '🌲', dmg: 14, upgDmg: 19, block: 6, isStarter: true, desc: 'Deal {dmg} dmg & gain +6 Block.' },
      { id: 'kh_fs_garden', name: 'Buried in Garden', type: 'defense', cost: 1, icon: '🌸', block: 8, upgBlock: 12, vuln: 1, isStarter: true, desc: 'Gain {block} Block & apply 1 Vuln.' }
    ],
    spireRewardCards: [
      { id: 'kh_fs_sunfall', name: 'Sunfall Invocation', type: 'attack', rarity: 'rare', cost: 2, icon: '☀️', dmg: 32, upgDmg: 45, aoe: true, block: 18, desc: 'EXILE ALL! {dmg} AoE dmg & +18 Phyrexian Incubator Block!' },
      { id: 'kh_fs_vaultborn', name: 'Vaultborn Tyrant', type: 'attack', rarity: 'rare', cost: 2, icon: '🦖', dmg: 34, upgDmg: 48, heal: 14, draw: 2, desc: 'APEX DINO! {dmg} dmg, Heal +14 HP & Draw 2 cards!' },
      { id: 'kh_fs_elesh', name: 'Elesh Norn Decree', type: 'power', rarity: 'rare', cost: 2, icon: '👑', strength: 7, upgStrength: 10, block: 14, draw: 2, desc: 'MOTHER OF MACHINES! +{strength} Strength, +14 Block & Draw 2!' },
      { id: 'kh_fs_nissa', name: 'Nissa Animist Overrun', type: 'attack', rarity: 'uncommon', cost: 2, icon: '🌳', dmg: 28, upgDmg: 40, aoe: true, strength: 4, desc: 'OVERPOWERED! {dmg} AoE Forest Overrun & +4 Team Strength!' }
    ],
    mobaKit: {
      speed: 215, range: 265, aaDmg: 28, aaCd: 0.42,
      s1: { name: 'Starfall Meteor', icon: '☄️', color: '#f59e0b', cd: 3.2, cost: 12, kind: 'aoe', range: 340, radius: 95, dmg: 68, desc: 'Roxanne meteor blast dealing AoE fire & ramp!' },
      s2: { name: 'Sunfall Aegis', icon: '☀️', color: '#fde047', cd: 4.8, cost: 14, kind: 'shield_nova', range: 170, radius: 145, dmg: 62, shield: 150, desc: 'Radiant Sunfall shockwave + Phyrexian Incubator shield!' },
      ult: { name: 'Vaultborn Stampede', icon: '🦖', color: '#4ade80', cd: 10.5, cost: 26, kind: 'mega_spawn', range: 295, shield: 185, desc: 'Summons an unstoppable Vaultborn Tyrant & Tyrranax Rex!' }
    }
  }
];

// Fast O(1) lookup map for all 36 Kawaii Heroes & their Starter + Overpowered Reward Spire Cards!
export const KAWAII_HERO_BY_ID = Object.fromEntries(KAWAII_HERO_CLASSES.map((h) => [h.id, h]));

export const ALL_KAWAII_CLASS_STARTER_CARDS = KAWAII_HERO_CLASSES.flatMap((h) =>
  (h.spireCards || []).map((c) => ({
    ...c,
    rarity: 'starter',
    isStarter: true,
    heroId: h.id,
    heroName: h.name,
    heroIcon: h.icon
  }))
);

export const ALL_KAWAII_CLASS_REWARD_CARDS = KAWAII_HERO_CLASSES.flatMap((h) =>
  (h.spireRewardCards || []).map((c) => ({
    ...c,
    rarity: c.rarity || 'uncommon',
    isStarter: false,
    isClassReward: true,
    heroId: h.id,
    heroName: h.name,
    heroIcon: h.icon
  }))
);

// Combined list so getSpireCardDef() resolves EVERY starter & reward card seamlessly!
export const ALL_KAWAII_CLASS_SPIRE_CARDS = [
  ...ALL_KAWAII_CLASS_STARTER_CARDS,
  ...ALL_KAWAII_CLASS_REWARD_CARDS
];

// Exact Set of ALL Starter Card IDs (never offered in Combat Rewards, Boss Drops, Treasures, Events, or Shops!)
export const ALL_STARTER_CARD_IDS = new Set([
  'spotlight_strike',
  'velvet_guard',
  'duet_harmony',
  ...ALL_KAWAII_CLASS_STARTER_CARDS.map((c) => c.id)
]);

export function getClassSpireRewardCards(heroId) {
  const h = getKawaiiHeroClass(heroId);
  return (h?.spireRewardCards || []).map((c) => ({
    ...c,
    rarity: c.rarity || 'uncommon',
    isStarter: false,
    isClassReward: true,
    heroId: h.id,
    heroName: h.name,
    heroIcon: h.icon
  }));
}

export function getKawaiiHeroClass(id) {
  return KAWAII_HERO_BY_ID[id] || KAWAII_HERO_CLASSES[0];
}

export function getSelectedKawaiiHeroId() {
  try {
    const v = localStorage.getItem(ACTIVE_HERO_STORAGE_KEY);
    if (v && KAWAII_HERO_BY_ID[v]) return v;
  } catch {}
  return 'tigreon';
}

export function setSelectedKawaiiHeroId(id) {
  if (!KAWAII_HERO_BY_ID[id]) return getSelectedKawaiiHeroId();
  try { localStorage.setItem(ACTIVE_HERO_STORAGE_KEY, id); } catch {}
  return id;
}

// =========================================================================
// 🌸 ADORABLE HAND-ILLUSTRATED KAWAII SVG GENERATOR FOR ALL 36 HEROES!
// Zero external images, instant load, crisp at any size (Spire 2, Lobby, Hub!)
// =========================================================================
export function renderKawaiiHeroSvg(heroId, { size = 78, active = false, block = 0 } = {}) {
  const h = getKawaiiHeroClass(heroId);
  const lk = h.look;
  const gid = `khg_${h.id}_${Math.floor(size)}`;

  let backLayer = '';
  let headLayer = '';
  let faceExtras = '';
  let weaponLayer = '';

  if (lk === 'knight' || lk === 'paladin' || lk === 'tigreal') {
    backLayer = `<path d="M18 46 L10 70 L38 64 L66 70 L58 46 Z" fill="${lk === 'paladin' ? '#f59e0b' : lk === 'tigreal' ? '#1e40af' : '#991b1b'}" stroke="#fde047" stroke-width="1.8" />`;
    headLayer = `<path d="M24 24 L38 6 L52 24 Z" fill="#fde047" stroke="#1e293b" stroke-width="1.8" stroke-linejoin="round" />`;
    weaponLayer = `<rect x="52" y="34" width="16" height="24" rx="5" fill="${lk === 'tigreal' ? '#1d4ed8' : '#e2e8f0'}" stroke="#fde047" stroke-width="2.2" /><circle cx="60" cy="46" r="3.2" fill="#fde047" />`;
  } else if (lk === 'balmond') {
    backLayer = `<path d="M16 46 L8 68 L68 68 L60 46 Z" fill="#7f1d1d" stroke="#f87171" stroke-width="1.8" />`;
    headLayer = `<path d="M21 25 L14 8 L29 19 Z M55 25 L62 8 L47 19 Z" fill="#fef3c7" stroke="#7f1d1d" stroke-width="1.6" />`;
    faceExtras = `<path d="M27 52 L25 46 L31 50 M49 52 L51 46 L45 50" fill="#fef3c7" />`;
    weaponLayer = `<rect x="57" y="18" width="4.5" height="42" fill="#78350f" /><path d="M61 20 A14 14 0 0 1 61 44 Z" fill="#dc2626" stroke="#fde047" stroke-width="1.8" />`;
  } else if (lk === 'estes') {
    backLayer = `<path d="M16 44 L8 68 L68 68 L60 44 Z" fill="#047857" stroke="#fef08a" stroke-width="1.8" />`;
    headLayer = `<path d="M16 36 L6 28 L19 42 Z M60 36 L70 28 L57 42 Z" fill="#d1fae5" stroke="#059669" stroke-width="1.5" /><path d="M32 14 A8 8 0 1 0 44 14 A6 6 0 1 1 32 14 Z" fill="#fef08a" />`;
    weaponLayer = `<rect x="54" y="42" width="15" height="19" rx="3" fill="#065f46" stroke="#fef08a" stroke-width="1.8" /><circle cx="61.5" cy="51.5" r="3" fill="#fef08a" />`;
  } else if (lk === 'odette') {
    backLayer = `<ellipse cx="14" cy="46" rx="13" ry="8" transform="rotate(-18 14 46)" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8" /><ellipse cx="62" cy="46" rx="13" ry="8" transform="rotate(18 62 46)" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8" />`;
    headLayer = `<path d="M24 23 L31 11 L38 18 L45 11 L52 23 Z" fill="#fbcfe8" stroke="#60a5fa" stroke-width="1.6" />`;
    weaponLayer = `<text x="61" y="34" text-anchor="middle" fill="#93c5fd" font-size="14" font-weight="900">♪</text>`;
  } else if (lk === 'pharsa') {
    backLayer = `<path d="M16 42 L3 24 L9 64 L67 64 L73 24 L60 42 Z" fill="#881337" stroke="#fbbf24" stroke-width="1.8" />`;
    headLayer = `<path d="M20 26 Q38 6 56 26 Z" fill="#4c0519" stroke="#fbbf24" stroke-width="1.8" /><circle cx="38" cy="17" r="3.5" fill="#fbbf24" />`;
    faceExtras = `<rect x="21" y="35" width="34" height="7" rx="3" fill="#9f1239" stroke="#fbbf24" stroke-width="1.3" opacity="0.92" />`;
    weaponLayer = `<circle cx="62" cy="24" r="7" fill="#18181b" stroke="#fb7185" stroke-width="1.6" /><circle cx="60" cy="23" r="1.4" fill="#fbbf24" />`;
  } else if (lk === 'rafaela') {
    backLayer = `<path d="M18 42 Q2 20 8 54 Q14 58 20 50 Z M58 42 Q74 20 68 54 Q62 58 56 50 Z" fill="#fffbeb" stroke="#fde047" stroke-width="2" />`;
    headLayer = `<ellipse cx="38" cy="11" rx="16" ry="4.8" fill="none" stroke="#fde047" stroke-width="3" />`;
    weaponLayer = `<line x1="60" y1="22" x2="60" y2="62" stroke="#fde047" stroke-width="3" /><circle cx="60" cy="22" r="5" fill="#bae6fd" stroke="#fde047" stroke-width="1.8" />`;
  } else if (lk === 'vale') {
    backLayer = `<path d="M10 52 Q38 72 66 52" fill="none" stroke="#5eead4" stroke-width="5" stroke-linecap="round" /><path d="M12 30 Q38 10 64 30" fill="none" stroke="#2dd4bf" stroke-width="3" stroke-dasharray="6 4" />`;
    headLayer = `<path d="M23 24 L30 9 L38 18 L46 9 L53 24 Z" fill="#e2e8f0" stroke="#14b8a6" stroke-width="1.6" />`;
    weaponLayer = `<circle cx="62" cy="42" r="8" fill="none" stroke="#5eead4" stroke-width="2.6" stroke-dasharray="8 4" />`;
  } else if (lk === 'zhask') {
    backLayer = `<path d="M14 44 L8 68 L68 68 L62 44 Z" fill="#581c87" stroke="#facc15" stroke-width="1.8" />`;
    headLayer = `<path d="M22 25 L26 8 L38 16 L50 8 L54 25 Z" fill="#facc15" stroke="#581c87" stroke-width="1.6" />`;
    weaponLayer = `<circle cx="62" cy="52" r="9" fill="#9333ea" stroke="#facc15" stroke-width="1.8" /><circle cx="62" cy="52" r="3.6" fill="#fef08a" />`;
  } else if (lk === 'ninja') {
    backLayer = `<path d="M54 24 Q68 18 72 28 Q64 30 56 29 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.4" />`;
    headLayer = `<rect x="17" y="21" width="42" height="9" rx="4" fill="#1e293b" stroke="#4ade80" stroke-width="1.5" /><circle cx="38" cy="25.5" r="3" fill="#4ade80" />`;
    faceExtras = `<path d="M18 45 Q38 51 58 45 L55 59 Q38 64 21 59 Z" fill="#14532d" opacity="0.92" />`;
    weaponLayer = `<path d="M62 28 L65 36 L73 39 L65 42 L62 50 L59 42 L51 39 L59 36 Z" fill="#e2e8f0" stroke="#166534" stroke-width="1.4" />`;
  } else if (lk === 'defect') {
    headLayer = `<line x1="38" y1="20" x2="38" y2="9" stroke="#38bdf8" stroke-width="2.6" /><circle cx="38" cy="8" r="4.5" fill="#fde047" stroke="#0369a1" stroke-width="1.5" />`;
    weaponLayer = `<circle cx="12" cy="28" r="6" fill="#fde047" stroke="#fff" stroke-width="1.5" /><circle cx="64" cy="28" r="6" fill="#7dd3fc" stroke="#fff" stroke-width="1.5" />`;
  } else if (lk === 'druid' || lk === 'dark_druid') {
    const antCol = lk === 'dark_druid' ? '#a855f7' : '#92400e';
    const leafCol = lk === 'dark_druid' ? '#a3e635' : '#f472b6';
    headLayer = `<path d="M24 24 L15 10 M20 17 L13 18 M52 24 L61 10 M56 17 L63 18" stroke="${antCol}" stroke-width="3" stroke-linecap="round" /><circle cx="24" cy="22" r="4" fill="${leafCol}" /><circle cx="38" cy="18" r="4.5" fill="${leafCol}" /><circle cx="52" cy="22" r="4" fill="${leafCol}" />`;
  } else if (lk === 'priest' || lk === 'shadow_priest') {
    headLayer = `<ellipse cx="38" cy="12" rx="16" ry="4.8" fill="none" stroke="${lk === 'shadow_priest' ? '#c084fc' : '#fef08a'}" stroke-width="3" />`;
    backLayer = `<ellipse cx="14" cy="42" rx="12" ry="7" transform="rotate(-22 14 42)" fill="${lk === 'shadow_priest' ? '#581c87' : '#fffbeb'}" stroke="${lk === 'shadow_priest' ? '#e879f9' : '#fde047'}" stroke-width="1.6" /><ellipse cx="62" cy="42" rx="12" ry="7" transform="rotate(22 62 42)" fill="${lk === 'shadow_priest' ? '#581c87' : '#fffbeb'}" stroke="${lk === 'shadow_priest' ? '#e879f9' : '#fde047'}" stroke-width="1.6" />`;
  } else if (lk === 'dark_knight' || lk === 'dreadlord' || lk === 'demonhunter') {
    backLayer = `<path d="M16 42 L4 24 L10 54 Z M60 42 L72 24 L66 54 Z" fill="${lk === 'demonhunter' ? '#14532d' : '#4c0519'}" stroke="${lk === 'demonhunter' ? '#4ade80' : '#fb7185'}" stroke-width="1.6" />`;
    headLayer = `<path d="M25 23 L16 7 L31 20 Z M51 23 L60 7 L45 20 Z" fill="${lk === 'demonhunter' ? '#4ade80' : '#1e1b4b'}" stroke="#fde047" stroke-width="1.4" />`;
    if (lk === 'demonhunter') faceExtras = `<rect x="20" y="34" width="36" height="8" rx="3" fill="#18181b" stroke="#4ade80" stroke-width="1.2" />`;
  } else if (lk === 'jenny_bat') {
    backLayer = `<path d="M18 44 Q4 26 6 52 Q12 46 18 56 Z M58 44 Q72 26 70 52 Q64 46 58 56 Z" fill="#701a75" stroke="#f0abfc" stroke-width="1.8" />`;
    headLayer = `<path d="M21 26 L14 8 L31 20 Z M55 26 L62 8 L45 20 Z" fill="#86198f" stroke="#f5d0fe" stroke-width="1.8" /><path d="M21 22 L17 13 L26 20 Z M55 22 L59 13 L50 20 Z" fill="#fb7185" />`;
    faceExtras = `<path d="M32 50 L34 55 L36 50 M40 50 L42 55 L44 50" fill="#ffffff" />`;
  } else if (lk === 'elemental_mage' || lk === 'summoner') {
    headLayer = `<path d="M14 27 L38 4 L62 27 Z" fill="${lk === 'summoner' ? '#9333ea' : '#1d4ed8'}" stroke="#fde047" stroke-width="2" stroke-linejoin="round" /><circle cx="38" cy="17" r="4" fill="#fde047" />`;
  } else if (lk === 'necromancer') {
    headLayer = `<path d="M15 32 Q38 2 61 32 Z" fill="#1e293b" stroke="#4ade80" stroke-width="2" /><circle cx="62" cy="54" r="9" fill="#f8fafc" stroke="#334155" stroke-width="1.6" /><circle cx="59" cy="53" r="1.8" fill="#0f172a" /><circle cx="65" cy="53" r="1.8" fill="#0f172a" />`;
  } else if (lk === 'beastmaster' || lk === 'dragonwhisperer') {
    const earCol = lk === 'dragonwhisperer' ? '#ef4444' : '#92400e';
    headLayer = `<path d="M19 26 L15 10 L31 21 Z M57 26 L61 10 L45 21 Z" fill="${earCol}" stroke="#fde047" stroke-width="1.8" />`;
    weaponLayer = `<circle cx="63" cy="55" r="8.5" fill="${lk === 'dragonwhisperer' ? '#fb923c' : '#d97706'}" stroke="#fff" stroke-width="1.6" /><circle cx="61" cy="54" r="1.5" fill="#111" /><circle cx="66" cy="54" r="1.5" fill="#111" />`;
  } else if (lk === 'gord') {
    backLayer = `<ellipse cx="38" cy="65" rx="28" ry="8" fill="#0284c7" stroke="#fde047" stroke-width="2.2" />`;
    headLayer = `<path d="M24 23 L31 7 L38 17 L45 7 L52 23 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.4" />`;
  } else if (lk === 'esmeralda') {
    backLayer = `<path d="M10 38 A28 28 0 0 1 42 12" fill="none" stroke="#c084fc" stroke-width="5" stroke-linecap="round" /><path d="M66 44 A28 28 0 0 1 34 68" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" />`;
    headLayer = `<circle cx="38" cy="17" r="4.5" fill="#fef08a" />`;
  } else if (lk === 'deadpool') {
    backLayer = `<line x1="16" y1="12" x2="58" y2="56" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" /><line x1="60" y1="12" x2="18" y2="56" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" />`;
    faceExtras = `<ellipse cx="29" cy="40" rx="7" ry="9" fill="#18181b" /><ellipse cx="47" cy="40" rx="7" ry="9" fill="#18181b" /><ellipse cx="29" cy="40" rx="3.4" ry="2.2" fill="#ffffff" /><ellipse cx="47" cy="40" rx="3.4" ry="2.2" fill="#ffffff" />`;
  } else if (lk === 'wolverine') {
    headLayer = `<path d="M18 32 L12 10 L30 22 Z M58 32 L64 10 L46 22 Z" fill="#1e293b" stroke="#facc15" stroke-width="1.6" />`;
    weaponLayer = `<path d="M56 44 L72 36 M57 49 L73 44 M56 54 L72 52" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round" />`;
  } else if (lk === 'thanos') {
    headLayer = `<path d="M18 28 L22 14 L38 10 L54 14 L58 28 Z" fill="#facc15" stroke="#92400e" stroke-width="1.8" />`;
    weaponLayer = `<rect x="53" y="38" width="16" height="20" rx="5" fill="#facc15" stroke="#92400e" stroke-width="1.8" /><circle cx="57" cy="44" r="2" fill="#a855f7" /><circle cx="61" cy="44" r="2" fill="#3b82f6" /><circle cx="65" cy="44" r="2" fill="#ef4444" /><circle cx="59" cy="50" r="2" fill="#22c55e" /><circle cx="64" cy="50" r="2" fill="#fb923c" />`;
  } else if (lk === 'dr_doom') {
    backLayer = `<path d="M14 26 Q38 0 62 26 L68 66 L8 66 Z" fill="#15803d" stroke="#fde047" stroke-width="1.8" />`;
    faceExtras = `<rect x="22" y="29" width="32" height="27" rx="10" fill="#cbd5e1" stroke="#475569" stroke-width="1.8" /><rect x="26" y="37" width="8" height="4" rx="2" fill="#22c55e" /><rect x="42" y="37" width="8" height="4" rx="2" fill="#22c55e" />`;
  } else if (lk === 'timemaster') {
    backLayer = `<circle cx="38" cy="40" r="30" fill="none" stroke="#fde047" stroke-width="2.2" stroke-dasharray="5 4" />`;
    headLayer = `<rect x="22" y="18" width="13" height="9" rx="4" fill="#38bdf8" stroke="#fde047" stroke-width="2" /><rect x="41" y="18" width="13" height="9" rx="4" fill="#38bdf8" stroke="#fde047" stroke-width="2" />`;
  } else if (lk === 'thor') {
    backLayer = `<path d="M18 44 L10 68 L66 68 L58 44 Z" fill="#dc2626" stroke="#fde047" stroke-width="1.5" />`;
    headLayer = `<path d="M20 28 L8 14 L22 20 Z M56 28 L68 14 L54 20 Z" fill="#f8fafc" stroke="#64748b" stroke-width="1.5" />`;
    weaponLayer = `<rect x="57" y="42" width="4" height="20" fill="#78350f" /><rect x="49" y="30" width="20" height="14" rx="3" fill="#cbd5e1" stroke="#38bdf8" stroke-width="2" />`;
  } else if (lk === 'orc_axe') {
    headLayer = `<path d="M25 53 L22 44 L29 50 Z M51 53 L54 44 L47 50 Z" fill="#fef3c7" stroke="#78350f" stroke-width="1.3" />`;
    weaponLayer = `<rect x="58" y="24" width="4" height="36" fill="#78350f" /><path d="M62 26 A12 12 0 0 1 62 46 Z" fill="#e2e8f0" stroke="#991b1b" stroke-width="1.8" />`;
  } else if (lk === 'coder') {
    headLayer = `<path d="M16 38 A22 22 0 0 1 60 38" fill="none" stroke="#22d3ee" stroke-width="4" /><path d="M18 22 L15 11 L26 18 Z M58 22 L61 11 L50 18 Z" fill="#22d3ee" />`;
    weaponLayer = `<rect x="48" y="48" width="22" height="15" rx="3" fill="#0f172a" stroke="#22d3ee" stroke-width="1.8" /><text x="59" y="59" text-anchor="middle" fill="#4ade80" font-size="8" font-weight="900">&lt;/&gt;</text>`;
  } else if (lk === 'dictator') {
    headLayer = `<path d="M14 26 L20 11 L56 11 L62 26 Z" fill="#7f1d1d" stroke="#fde047" stroke-width="2" /><rect x="15" y="24" width="46" height="5" rx="2" fill="#18181b" /><circle cx="38" cy="18" r="3.5" fill="#fde047" />`;
    faceExtras = `<path d="M30 49 Q34 45 38 49 Q42 45 46 49" fill="none" stroke="#18181b" stroke-width="3" stroke-linecap="round" />`;
  } else if (lk === 'freder_seric') {
    backLayer = `<path d="M10 62 Q4 34 22 18 Q38 8 54 18 Q72 34 66 62 Z" fill="#14532d" stroke="#fde047" stroke-width="2" /><circle cx="14" cy="40" r="4.5" fill="#4ade80" /><circle cx="62" cy="40" r="4.5" fill="#4ade80" />`;
    headLayer = `<path d="M21 25 L26 8 L34 18 L38 6 L42 18 L50 8 L55 25 Z" fill="#facc15" stroke="#14532d" stroke-width="1.8" stroke-linejoin="round" /><circle cx="38" cy="18" r="3" fill="#4ade80" />`;
    weaponLayer = `<path d="M60 62 Q58 40 65 20" fill="none" stroke="#4ade80" stroke-width="3.6" stroke-linecap="round" /><circle cx="65" cy="19" r="5" fill="#fde047" stroke="#15803d" stroke-width="1.6" />`;
  }

  const customEyes = lk === 'deadpool' || lk === 'dr_doom';

  return `
    <svg class="kh-kawaii-svg ${active ? 'is-active' : ''}" viewBox="0 0 76 76" width="${size}" height="${size}" aria-hidden="true">
      <defs>
        <radialGradient id="${gid}" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="${h.colA}" />
          <stop offset="100%" stop-color="${h.colB}" />
        </radialGradient>
      </defs>
      <ellipse cx="38" cy="69" rx="21" ry="5.5" fill="rgba(0,0,0,0.42)" />
      ${block > 0 ? `<circle cx="38" cy="42" r="31" fill="rgba(56,189,248,0.16)" stroke="#60a5fa" stroke-width="2.5" />` : ''}
      ${backLayer}
      <circle cx="38" cy="42" r="22" fill="url(#${gid})" stroke="${active ? '#fde047' : '#ffffff'}" stroke-width="2.4" />
      <ellipse cx="30" cy="30" rx="7" ry="3.5" transform="rotate(-22 30 30)" fill="rgba(255,255,255,0.38)" />
      ${headLayer}
      ${
        customEyes
          ? ''
          : `<ellipse cx="24" cy="45" rx="4" ry="2.4" fill="rgba(255,130,185,0.68)" />
             <ellipse cx="52" cy="45" rx="4" ry="2.4" fill="rgba(255,130,185,0.68)" />
             <circle cx="30" cy="40" r="4" fill="#180820" />
             <circle cx="46" cy="40" r="4" fill="#180820" />
             <circle cx="28.6" cy="38.5" r="1.5" fill="#fff" />
             <circle cx="44.6" cy="38.5" r="1.5" fill="#fff" />
             <path d="M34 48 Q38 52 42 48" fill="none" stroke="#180820" stroke-width="2" stroke-linecap="round" />`
      }
      ${faceExtras}
      ${weaponLayer}
    </svg>`;
}
