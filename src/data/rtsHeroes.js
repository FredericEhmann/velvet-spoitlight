// Velvet & Spotlight — 👑 105 LEGENDARY RTS HEROES (15 UNIQUE HEROES FOR EVERY RACE!)
// Covers ALL 7 StarCraft II & Warcraft III Factions:
//   • StarCraft II: Zerg Swarm (15), Terran Dominion (15), Protoss Khalai (15)
//   • Warcraft III: Human Alliance (15), Orc Horde (15), Night Elf (15), Undead Scourge (15)
// Every Hero features distinct stats, combat archetype, passive team Aura, and TWO active Hero Spells ([X] & [C])
// that scale with Hero Level (Lv 1–10) and persist through Altar / Hero Command Revival!

function makeHero(raceId, raw) {
  return {
    raceId,
    id: raw.id,
    name: raw.name,
    short: raw.short || raw.name.split(' ')[0],
    icon: raw.icon,
    title: raw.title,
    role: raw.role,
    color: raw.color || '#facc15',
    min: raw.min ?? 210,
    gas: raw.gas ?? 75,
    sup: 4,
    time: raw.time ?? 14,
    hp: raw.hp ?? 380,
    shield: raw.shield ?? 0,
    armor: raw.armor ?? 3,
    radius: raw.radius ?? 17,
    speed: raw.speed ?? 158,
    range: raw.range ?? 34,
    dmg: raw.dmg ?? 28,
    cd: raw.cd ?? 0.78,
    vision: raw.vision ?? 290,
    flying: Boolean(raw.flying),
    targets: raw.targets || (raw.range > 70 ? 'both' : 'ground'),
    projKind: raw.projKind || (raw.range > 70 ? 'plasma' : null),
    cleave: raw.cleave ?? 0,
    splash: raw.splash ?? 0,
    bounces: raw.bounces ?? 0,
    maxEnergy: raw.maxEnergy ?? 220,
    startEnergy: raw.startEnergy ?? 110,
    energyRegen: raw.energyRegen ?? 1.8,
    isHero: true,
    combat: true,
    priority: 97,
    aura: raw.aura || { kind: 'damage', label: 'Command Aura', desc: '+15% Damage to nearby allies' },
    skill1: raw.skill1,
    skill2: raw.skill2,
    desc: raw.desc || `${raw.title} — ${raw.role}.`
  };
}

export const RTS_HEROES_BY_RACE = {
  // =========================================================================
  // 🪳 STARCRAFT II — ZERG SWARM (15 UNIQUE HEROES)
  // =========================================================================
  zerg: [
    makeHero('zerg', {
      id: 'z_kerrigan', name: 'Kerrigan', short: 'Kerrigan', icon: '👑', title: 'Queen of Blades', role: 'Psionic Assassin', color: '#e879f9',
      hp: 430, armor: 3, speed: 176, range: 44, dmg: 36, cd: 0.68, cleave: 42, targets: 'both', projKind: 'spine',
      aura: { kind: 'atk_speed', label: 'Swarm Fury', desc: '+18% Attack Speed for nearby Swarm' },
      skill1: { id: 'leaping_strike', kind: 'blink_strike', name: 'Leaping Strike', icon: '⚡', cost: 40, power: 135, radius: 92, color: '#e879f9', desc: 'Leaps onto enemy target for massive psionic burst & AoE shockwave!' },
      skill2: { id: 'psionic_shift', kind: 'nova_dmg', name: 'Apocalypse Nova', icon: '💥', cost: 65, power: 155, radius: 175, color: '#f43f5e', desc: 'Unleashes Queen of Blades psionic storm devastating all foes around her!' }
    }),
    makeHero('zerg', {
      id: 'z_zagara', name: 'Zagara', short: 'Zagara', icon: '🕷️', title: 'Broodmother of Char', role: 'Swarm Summoner', color: '#a3e635',
      hp: 370, armor: 2, speed: 154, range: 175, dmg: 24, cd: 0.78, projKind: 'acid',
      aura: { kind: 'speed', label: 'Brood Frenzy', desc: '+18% Move Speed to nearby Zerg' },
      skill1: { id: 'baneling_barrage', kind: 'summon_pack', name: 'Baneling Roll', icon: '🟢', cost: 45, count: 4, unitType: 'baneling', color: '#84cc16', desc: 'Spawns 4 live Banelings to crash straight into enemy lines!' },
      skill2: { id: 'mass_frenzy', kind: 'stim_frenzy', name: 'Mass Frenzy', icon: '🔥', cost: 55, radius: 260, dur: 12, color: '#f97316', desc: 'Supercharges nearby allies (+45% Move & Attack Speed for 12s)!' }
    }),
    makeHero('zerg', {
      id: 'z_abathur', name: 'Abathur', short: 'Abathur', icon: '🧬', title: 'Evolution Master', role: 'Mutagen Support', color: '#4ade80',
      hp: 350, armor: 2, speed: 146, range: 185, dmg: 21, cd: 0.85, projKind: 'acid',
      aura: { kind: 'regen', label: 'Cellular Mend', desc: 'Rapid HP regeneration for all nearby allies' },
      skill1: { id: 'toxic_nest', kind: 'acid_plague', name: 'Toxic Nest', icon: '☣️', cost: 40, power: 118, radius: 130, color: '#4ade80', desc: 'Detonates mutagenic acid cloud corroding armor & slowing foes!' },
      skill2: { id: 'symbiote_mend', kind: 'heal_wave', name: 'Symbiote Mend', icon: '💚', cost: 50, power: 165, radius: 250, color: '#22c55e', desc: 'Heals & evolution-buffs up to 8 nearby friendly units!' }
    }),
    makeHero('zerg', {
      id: 'z_dehaka', name: 'Dehaka', short: 'Dehaka', icon: '🦖', title: 'Primal Pack Leader', role: 'Essence Bruiser', color: '#2dd4bf',
      hp: 510, armor: 4, speed: 164, range: 36, dmg: 38, cd: 0.76, cleave: 46,
      aura: { kind: 'lifesteal', label: 'Primal Essence', desc: 'Allies heal 18% of damage dealt' },
      skill1: { id: 'essence_devour', kind: 'vampiric_drain', name: 'Devour Essence', icon: '🩸', cost: 40, power: 145, radius: 125, color: '#14b8a6', desc: 'Drains enemy essence dealing heavy damage and healing Dehaka +180 HP!' },
      skill2: { id: 'primal_roar', kind: 'avatar_titan', name: 'Primal Titan', icon: '🦖', cost: 60, power: 260, dur: 16, color: '#2dd4bf', desc: 'Grows into a massive Primal Apex (+260 HP, +Armor & colossal cleave)!' }
    }),
    makeHero('zerg', {
      id: 'z_stukov', name: 'Alexei Stukov', short: 'Stukov', icon: '🧟', title: 'Infested Admiral', role: 'Infestation Commander', color: '#86efac',
      hp: 400, armor: 3, speed: 156, range: 170, dmg: 27, cd: 0.76, projKind: 'acid',
      aura: { kind: 'armor', label: 'Infested Carapace', desc: '+2 Armor to all nearby allies' },
      skill1: { id: 'corrosive_blast', kind: 'line_beam', name: 'Corrosive Blast', icon: '💚', cost: 42, power: 130, radius: 185, color: '#4ade80', desc: 'Fires a piercing infested energy beam blasting a line of enemies!' },
      skill2: { id: 'infest_horde', kind: 'summon_pack', name: 'Infested Swarm', icon: '🧟', cost: 55, count: 5, unitType: 'zergling', color: '#86efac', desc: 'Summons 5 frenzied infested shock-troopers directly into battle!' }
    }),
    makeHero('zerg', {
      id: 'z_niadra', name: 'Niadra', short: 'Niadra', icon: '🦂', title: 'Protoss-Hunter Broodmother', role: 'Ambush Hunter', color: '#c084fc',
      hp: 390, armor: 3, speed: 174, range: 36, dmg: 34, cd: 0.66, cleave: 34,
      aura: { kind: 'speed', label: 'Stalker Scent', desc: '+18% Move Speed & Hunter focus' },
      skill1: { id: 'stalker_pounce', kind: 'blink_strike', name: 'Shadow Pounce', icon: '🐾', cost: 38, power: 125, radius: 85, color: '#c084fc', desc: 'Pounces straight onto backline targets with armor-shredding claws!' },
      skill2: { id: 'parasitic_clutch', kind: 'summon_pack', name: 'Spawn Hunters', icon: '🦂', cost: 50, count: 4, unitType: 'zergling', color: '#a855f7', desc: 'Hatches 4 lethal speed-boosted Swarm Hunters!' }
    }),
    makeHero('zerg', {
      id: 'z_zurvan', name: 'Zurvan', short: 'Zurvan', icon: '🐉', title: 'The Ancient One', role: 'Colossal Siege Tank', color: '#fb923c',
      hp: 620, armor: 5, speed: 134, range: 64, dmg: 46, cd: 0.96, cleave: 66, radius: 22,
      aura: { kind: 'armor', label: 'Ancient Hide', desc: '+3 Armor to all nearby allies' },
      skill1: { id: 'seismic_tentacle', kind: 'nova_dmg', name: 'Seismic Slam', icon: '🌋', cost: 45, power: 135, radius: 165, color: '#fb923c', desc: 'Shatters the ground around Zurvan, slowing and crushing enemies!' },
      skill2: { id: 'primal_rebirth', kind: 'avatar_titan', name: 'Ancient Awakening', icon: '🔥', cost: 65, power: 300, dur: 16, color: '#f59e0b', desc: 'Unleashes primordial carapace (+300 HP & devastating AoE attacks)!' }
    }),
    makeHero('zerg', {
      id: 'z_izsha', name: 'Izsha', short: 'Izsha', icon: '🔮', title: 'Leviathan Advisor', role: 'Hive Tactician', color: '#d8b4fe',
      hp: 340, armor: 2, speed: 152, range: 195, dmg: 22, cd: 0.80, projKind: 'plasma',
      aura: { kind: 'mana', label: 'Hive Mind Link', desc: '+100% Energy regen for nearby casters' },
      skill1: { id: 'synaptic_surge', kind: 'heal_wave', name: 'Hive Mend', icon: '✨', cost: 42, power: 150, radius: 245, color: '#d8b4fe', desc: 'Pulses Leviathan bio-energy restoring HP & Energy to nearby allies!' },
      skill2: { id: 'neural_shatter', kind: 'mind_shatter', name: 'Neural Shatter', icon: '🧠', cost: 52, power: 135, radius: 145, color: '#a855f7', desc: 'Blasts enemy minds for high AoE damage & slows their response!' }
    }),
    makeHero('zerg', {
      id: 'z_torrasque', name: 'Torrasque', short: 'Torrasque', icon: '🐘', title: 'Immortal Ultralisk Strain', role: 'Unstoppable Juggernaut', color: '#f43f5e',
      hp: 650, armor: 5, speed: 148, range: 38, dmg: 44, cd: 0.86, cleave: 72, radius: 22,
      aura: { kind: 'thorns', label: 'Kaiser Blades', desc: 'Reflects melee damage back at attackers' },
      skill1: { id: 'burrow_charge', kind: 'blink_strike', name: 'Kaiser Charge', icon: '💥', cost: 42, power: 145, radius: 115, color: '#f43f5e', desc: 'Charges headlong through enemy formations with massive cleave impact!' },
      skill2: { id: 'chitinous_rage', kind: 'avatar_titan', name: 'Chitinous Rage', icon: '🛡️', cost: 60, power: 290, dur: 15, color: '#ef4444', desc: 'Hardens Kaiser plating (+290 HP, bonus armor & unstoppable rampage)!' }
    }),
    makeHero('zerg', {
      id: 'z_brakk', name: 'Brakk', short: 'Brakk', icon: '🦎', title: 'Primal Ravager Warlord', role: 'Artillery Bruiser', color: '#facc15',
      hp: 455, armor: 4, speed: 156, range: 175, dmg: 31, cd: 0.88, splash: 46, projKind: 'acid',
      aura: { kind: 'damage', label: 'Pack Hunt', desc: '+15% Attack Damage to nearby allies' },
      skill1: { id: 'corrosive_bile', kind: 'meteor_aoe', name: 'Corrosive Bile', icon: '☄️', cost: 40, power: 148, radius: 120, color: '#eab308', desc: 'Rains boiling plasma-bile onto target area obliterating clumps!' },
      skill2: { id: 'primal_stampede', kind: 'stim_frenzy', name: 'Pack Stampede', icon: '⚡', cost: 50, radius: 235, dur: 12, color: '#facc15', desc: 'Frenzies Brakk & nearby pack for +45% attack and move speed!' }
    }),
    makeHero('zerg', {
      id: 'z_yagdra', name: 'Yagdra', short: 'Yagdra', icon: '🐍', title: 'Ashworm Pack Leader', role: 'Flame Artillery', color: '#f97316',
      hp: 470, armor: 3, speed: 146, range: 190, dmg: 32, cd: 0.86, splash: 52, projKind: 'fire',
      aura: { kind: 'damage', label: 'Molten Carapace', desc: '+15% Damage to nearby allies' },
      skill1: { id: 'magma_jet', kind: 'line_beam', name: 'Magma Breath', icon: '🔥', cost: 45, power: 142, radius: 195, color: '#f97316', desc: 'Incinerates a wide cone of enemies with volcanic Zerus fire!' },
      skill2: { id: 'slag_eruption', kind: 'meteor_aoe', name: 'Slag Eruption', icon: '🌋', cost: 58, power: 168, radius: 145, color: '#ef4444', desc: 'Triggers molten eruptions scorching everything in target zone!' }
    }),
    makeHero('zerg', {
      id: 'z_slivan', name: 'Slivan', short: 'Slivan', icon: '🦋', title: 'Eternal Mother of Creep', role: 'Flying Brood Queen', color: '#ec4899',
      hp: 410, armor: 3, speed: 172, range: 170, dmg: 26, cd: 0.78, flying: true, bounces: 2, projKind: 'glaive',
      aura: { kind: 'regen', label: 'Living Spore Aura', desc: 'Continuously heals nearby air & ground allies' },
      skill1: { id: 'creeper_swarm', kind: 'summon_pack', name: 'Brood Hatch', icon: '🦇', cost: 48, count: 3, unitType: 'mutalisk', color: '#ec4899', desc: 'Spawns 3 flying Mutalisk Broodlings to dominate the skies!' },
      skill2: { id: 'acid_rain', kind: 'acid_plague', name: 'Spore Deluge', icon: '☠️', cost: 52, power: 132, radius: 155, color: '#d946ef', desc: 'Blankets target zone in acidic corrosive spores!' }
    }),
    makeHero('zerg', {
      id: 'z_leviathan', name: 'Brood Leviathan', short: 'Leviathan', icon: '🛸', title: 'Orbital Hive Dreadnought', role: 'Air Capital Boss', color: '#a855f7',
      hp: 580, armor: 4, speed: 132, range: 205, dmg: 35, cd: 0.74, flying: true, splash: 48, radius: 22, projKind: 'acid',
      aura: { kind: 'armor', label: 'Orbital Shadow', desc: '+2 Armor & wide sensor vision' },
      skill1: { id: 'bio_plasmid', kind: 'orbital_barrage', name: 'Bio-Plasmid Volley', icon: '☄️', cost: 50, power: 158, radius: 150, color: '#a855f7', desc: 'Fires heavy orbital bio-plasma blasts from above!' },
      skill2: { id: 'drop_pods', kind: 'summon_pack', name: 'Drop Pod Swarm', icon: '🥚', cost: 55, count: 3, unitType: 'roach', color: '#c084fc', desc: 'Drops 3 armored Roaches directly onto the front line!' }
    }),
    makeHero('zerg', {
      id: 'z_ravasaur', name: 'Ravasaur Alpha', short: 'Ravasaur', icon: '🦎', title: 'Acidic Sky-Spitter', role: 'Long-Range Sniper', color: '#84cc16',
      hp: 365, armor: 2, speed: 168, range: 235, dmg: 32, cd: 0.80, projKind: 'acid',
      aura: { kind: 'atk_speed', label: 'Venom Cadence', desc: '+18% Attack Speed to nearby allies' },
      skill1: { id: 'venom_volley', kind: 'acid_plague', name: 'Venom Mortar', icon: '🧪', cost: 38, power: 128, radius: 125, color: '#84cc16', desc: 'Lobs high-velocity venom shells melting enemy squads!' },
      skill2: { id: 'stalk_camouflage', kind: 'stealth_ambush', name: 'Predator Sprint', icon: '💨', cost: 35, dur: 9, color: '#a3e635', desc: 'Surges forward at +50% speed with venomous ambush strikes!' }
    }),
    makeHero('zerg', {
      id: 'z_infested_queen', name: 'Valkyrie Infesta', short: 'Infesta', icon: '🦇', title: 'Infested Banshee Queen', role: 'Stealth Air Assassin', color: '#34d399',
      hp: 385, armor: 2, speed: 184, range: 185, dmg: 30, cd: 0.72, flying: true, projKind: 'rocket',
      aura: { kind: 'lifesteal', label: 'Siphon Spores', desc: 'Nearby allies siphon health on every hit' },
      skill1: { id: 'cloak_rush', kind: 'stealth_ambush', name: 'Cloak Ambush', icon: '👻', cost: 36, dur: 10, color: '#34d399', desc: 'Cloaks in infested mist (+50% speed & bonus ambush burst)!' },
      skill2: { id: 'plague_missiles', kind: 'meteor_aoe', name: 'Plague Rockets', icon: '🚀', cost: 52, power: 148, radius: 135, color: '#10b981', desc: 'Unleashes a carpet of infested warheads slowing & shattering enemies!' }
    })
  ],

  // =========================================================================
  // 🚀 STARCRAFT II — TERRAN DOMINION (15 UNIQUE HEROES)
  // =========================================================================
  terran: [
    makeHero('terran', {
      id: 't_raynor', name: 'Jim Raynor', short: 'Raynor', icon: '🤠', title: 'Raider Commander', role: 'Marksman Commander', color: '#38bdf8',
      hp: 410, armor: 3, speed: 164, range: 195, dmg: 30, cd: 0.64, projKind: 'bullet',
      aura: { kind: 'atk_speed', label: 'Inspire Raiders', desc: '+18% Fire Rate to nearby Terrans' },
      skill1: { id: 'penetrating_round', kind: 'line_beam', name: 'Penetrating Round', icon: '🔫', cost: 38, power: 138, radius: 210, color: '#38bdf8', desc: 'Fires a high-caliber Gauss slug tearing straight through enemy lines!' },
      skill2: { id: 'hyperion_barrage', kind: 'orbital_barrage', name: 'Hyperion Strike', icon: '🚀', cost: 60, power: 172, radius: 165, color: '#60a5fa', desc: 'Calls the Hyperion Battlecruiser for a devastating orbital barrage!' }
    }),
    makeHero('terran', {
      id: 't_nova', name: 'Nova Terra', short: 'Nova', icon: '🎯', title: 'Dominion Ghost Agent', role: 'Stealth Sniper', color: '#a5f3fc',
      hp: 345, armor: 2, speed: 176, range: 255, dmg: 42, cd: 0.88, projKind: 'laser',
      aura: { kind: 'damage', label: 'Tactical Targeting', desc: '+15% Damage & expanded recon vision' },
      skill1: { id: 'ghost_cloak', kind: 'stealth_ambush', name: 'Ghost Cloak', icon: '👻', cost: 35, dur: 10, color: '#67e8f9', desc: 'Activates permanent-grade stealth & +48% movement surge!' },
      skill2: { id: 'tactical_nuke', kind: 'nuke_strike', name: 'Nuclear Launch', icon: '☢️', cost: 70, power: 225, radius: 175, color: '#f97316', desc: 'Drops a Tactical Nuclear Strike obliterating everything at target zone!' }
    }),
    makeHero('terran', {
      id: 't_tychus', name: 'Tychus Findlay', short: 'Tychus', icon: '🔥', title: 'Notorious Outlaw', role: 'Heavy Gunner', color: '#fb923c',
      hp: 500, armor: 4, speed: 152, range: 172, dmg: 22, cd: 0.36, projKind: 'bullet',
      aura: { kind: 'damage', label: 'Outlaw Firepower', desc: '+15% Weapon Damage nearby' },
      skill1: { id: 'shredder_grenade', kind: 'meteor_aoe', name: 'Shredder Grenade', icon: '💣', cost: 40, power: 140, radius: 125, color: '#fb923c', desc: 'Hurls a high-explosive shredder grenade blasting enemy clumps!' },
      skill2: { id: 'odin_protocol', kind: 'avatar_titan', name: 'Odin Overdrive', icon: '🤖', cost: 60, power: 260, dur: 16, color: '#f59e0b', desc: 'Activates heavy Odin combat plating (+260 HP & blistering firepower)!' }
    }),
    makeHero('terran', {
      id: 't_swann', name: 'Rory Swann', short: 'Swann', icon: '🔧', title: 'Chief Engineer', role: 'Mech & Turret Master', color: '#facc15',
      hp: 455, armor: 4, speed: 146, range: 175, dmg: 28, cd: 0.78, splash: 38, projKind: 'rocket',
      aura: { kind: 'armor', label: 'Reinforced Plating', desc: '+3 Armor to all nearby units & buildings' },
      skill1: { id: 'flaming_betty', kind: 'summon_pack', name: 'Drop Siege Squad', icon: '🚜', cost: 52, count: 2, unitType: 'hydralisk', color: '#facc15', desc: 'Airdrops 2 battle-ready Siege Tanks right onto the battlefield!' },
      skill2: { id: 'laser_drill', kind: 'line_beam', name: 'Drakken Laser Drill', icon: '⚡', cost: 55, power: 168, radius: 225, color: '#fde047', desc: 'Fires the Concentrated Laser Drill melting armor across a huge beam!' }
    }),
    makeHero('terran', {
      id: 't_horner', name: 'Matt Horner', short: 'Horner', icon: '✈️', title: 'Dominion Fleet Admiral', role: 'Air Wing Commander', color: '#60a5fa',
      hp: 420, armor: 3, speed: 176, range: 195, dmg: 29, cd: 0.68, flying: true, projKind: 'laser',
      aura: { kind: 'speed', label: 'Fleet Coordination', desc: '+18% Speed for nearby air & ground units' },
      skill1: { id: 'wraith_wing', kind: 'summon_pack', name: 'Call Air Wing', icon: '✈️', cost: 55, count: 3, unitType: 'mutalisk', color: '#38bdf8', desc: 'Deploys 3 Dominion Strike Banshees directly from orbit!' },
      skill2: { id: 'precision_strike', kind: 'orbital_barrage', name: 'Fleet Precision Strike', icon: '💥', cost: 58, power: 166, radius: 155, color: '#60a5fa', desc: 'Calls precision bomber runs across the target coordinates!' }
    }),
    makeHero('terran', {
      id: 't_kerrigan_ghost', name: 'Ghost Kerrigan', short: 'Ghost Sar', icon: '🔮', title: 'Confederate Psionic Ghost', role: 'Psionic Marksman', color: '#c084fc',
      hp: 360, armor: 2, speed: 174, range: 235, dmg: 36, cd: 0.74, projKind: 'laser',
      aura: { kind: 'mana', label: 'Psionic Resonance', desc: '+100% Energy regen for nearby casters' },
      skill1: { id: 'psi_snipe', kind: 'mind_shatter', name: 'Psionic Snipe', icon: '🎯', cost: 40, power: 145, radius: 110, color: '#c084fc', desc: 'Shatters target zone with concentrated Ghost telekinesis!' },
      skill2: { id: 'emp_shockwave', kind: 'nova_dmg', name: 'EMP Shockwave', icon: '⚡', cost: 52, power: 138, radius: 165, color: '#38bdf8', desc: 'Strips enemy shields, drains energy & blasts foes in a wide radius!' }
    }),
    makeHero('terran', {
      id: 't_tosh', name: 'Gabriel Tosh', short: 'Tosh', icon: '💀', title: 'Spectre Revolutionary', role: 'Voodoo Assassin', color: '#4ade80',
      hp: 380, armor: 2, speed: 172, range: 215, dmg: 34, cd: 0.74, projKind: 'plasma',
      aura: { kind: 'lifesteal', label: 'Terrazine Siphon', desc: 'Nearby allies drain health on attack' },
      skill1: { id: 'mind_blast', kind: 'mind_shatter', name: 'Mindblast', icon: '🧠', cost: 42, power: 144, radius: 135, color: '#4ade80', desc: 'Stuns & blasts enemies with Terrazine psionic fury!' },
      skill2: { id: 'spectre_stealth', kind: 'stealth_ambush', name: 'Terrazine Cloak', icon: '👤', cost: 35, dur: 10, color: '#22c55e', desc: 'Vanishes into Spectre stealth with lethal ambush speed & damage!' }
    }),
    makeHero('terran', {
      id: 't_mengsk', name: 'Arcturus Mengsk', short: 'Mengsk', icon: '👑', title: 'Emperor of the Dominion', role: 'Imperial Commander', color: '#ef4444',
      hp: 430, armor: 4, speed: 150, range: 185, dmg: 27, cd: 0.74, projKind: 'laser',
      aura: { kind: 'damage', label: 'Imperial Mandate', desc: '+18% Damage to all nearby Dominion forces' },
      skill1: { id: 'royal_guard', kind: 'summon_pack', name: 'Drop Royal Guard', icon: '🔫', cost: 48, count: 5, unitType: 'zergling', color: '#ef4444', desc: 'Drops 5 elite Dominion Marines straight onto the battlefield!' },
      skill2: { id: 'earthsplitter', kind: 'nuke_strike', name: 'Nuclear Annihilation', icon: '☢️', cost: 68, power: 210, radius: 175, color: '#dc2626', desc: 'Levels the target zone with imperial artillery & tactical nuclear fire!' }
    }),
    makeHero('terran', {
      id: 't_valerian', name: 'Valerian Mengsk', short: 'Valerian', icon: '🛡️', title: 'Crown Prince of Korhal', role: 'Tactical Support', color: '#fde047',
      hp: 410, armor: 3, speed: 158, range: 185, dmg: 25, cd: 0.74, projKind: 'laser',
      aura: { kind: 'regen', label: 'Moebius Med-Bay', desc: 'Continuously repairs & heals nearby units' },
      skill1: { id: 'aegis_dome', kind: 'shield_dome', name: 'Aegis Defense Matrix', icon: '🛡️', cost: 45, power: 150, radius: 240, color: '#fde047', desc: 'Wraps nearby allies in protective Defense Matrices & restores HP!' },
      skill2: { id: 'tactical_surge', kind: 'stim_frenzy', name: 'Dominion Overclock', icon: '⚡', cost: 50, radius: 245, dur: 12, color: '#38bdf8', desc: 'Boosts attack & move speed of all nearby Dominion troops!' }
    }),
    makeHero('terran', {
      id: 't_mira_han', name: 'Mira Han', short: 'Mira Han', icon: '💣', title: 'Mercenary Queen', role: 'Explosive Specialist', color: '#f472b6',
      hp: 385, armor: 2, speed: 170, range: 175, dmg: 29, cd: 0.70, splash: 42, projKind: 'rocket',
      aura: { kind: 'atk_speed', label: 'Mercenary Hustle', desc: '+18% Attack Speed for nearby allies' },
      skill1: { id: 'mag_mines', kind: 'summon_pack', name: 'Mag-Mine Drop', icon: '💥', cost: 44, count: 4, unitType: 'baneling', color: '#f472b6', desc: 'Deploys 4 explosive Mag-Mines / Widow Mines charging enemy lines!' },
      skill2: { id: 'scrap_frenzy', kind: 'meteor_aoe', name: 'Cluster Firebomb', icon: '🔥', cost: 50, power: 152, radius: 140, color: '#fb7185', desc: 'Blankets target area in chaotic mercenary cluster bombs!' }
    }),
    makeHero('terran', {
      id: 't_stetmann', name: 'Egon Stetmann', short: 'Stetmann', icon: '🧪', title: 'Mecha-Swarm Scientist', role: 'Bio-Tech Healer', color: '#22d3ee',
      hp: 365, armor: 2, speed: 162, range: 185, dmg: 23, cd: 0.78, projKind: 'laser',
      aura: { kind: 'mana', label: 'Stetellite Field', desc: '+100% Energy regen & speed aura' },
      skill1: { id: 'hug_zone', kind: 'heal_wave', name: 'H.U.G.S. Field', icon: '💚', cost: 42, power: 170, radius: 260, color: '#22d3ee', desc: 'Overcharges Stetellites to massively heal & restore nearby allies!' },
      skill2: { id: 'fast_zone', kind: 'stim_frenzy', name: 'F.A.S.T. Overdrive', icon: '⚡', cost: 48, radius: 260, dur: 13, color: '#38bdf8', desc: 'Supercharges allied speed and firing cadence across the zone!' }
    }),
    makeHero('terran', {
      id: 't_duke', name: 'General Duke', short: 'Duke', icon: '🛸', title: 'Norad II Commander', role: 'Flying Battleship', color: '#94a3b8',
      hp: 590, armor: 5, speed: 132, range: 215, dmg: 31, cd: 0.44, flying: true, radius: 22, projKind: 'laser',
      aura: { kind: 'armor', label: 'Alpha Squadron', desc: '+3 Armor to all nearby Dominion forces' },
      skill1: { id: 'yamato_cannon', kind: 'line_beam', name: 'Yamato Cannon', icon: '💥', cost: 55, power: 195, radius: 220, color: '#f97316', desc: 'Fires a blinding Yamato plasma beam vaporizing targets in its path!' },
      skill2: { id: 'tactical_jump', kind: 'blink_strike', name: 'Tactical Warp Jump', icon: '🌀', cost: 48, power: 125, radius: 130, color: '#38bdf8', desc: 'Warps directly to target spot unleashing defensive broadside cannons!' }
    }),
    makeHero('terran', {
      id: 't_warfield', name: 'Gen. Warfield', short: 'Warfield', icon: '🦾', title: 'Supreme Dominion General', role: 'Frontline Tank', color: '#f59e0b',
      hp: 540, armor: 5, speed: 152, range: 165, dmg: 34, cd: 0.74, splash: 42, projKind: 'rocket',
      aura: { kind: 'armor', label: 'Hold The Line', desc: '+3 Armor & defensive resilience nearby' },
      skill1: { id: 'bionic_slam', kind: 'nova_dmg', name: 'Bionic Shockwave', icon: '💥', cost: 44, power: 140, radius: 150, color: '#f59e0b', desc: 'Slams bionic arm cannon into the ground blasting & slowing nearby foes!' },
      skill2: { id: 'last_stand', kind: 'avatar_titan', name: 'General’s Stand', icon: '🛡️', cost: 58, power: 265, dur: 16, color: '#fde047', desc: 'Activates heavy siege armor (+265 HP & unbreakable frontline aura)!' }
    }),
    makeHero('terran', {
      id: 't_blaze', name: 'Blaze', short: 'Blaze', icon: '🔥', title: 'Inferno Firebat Veteran', role: 'Pyro Bruiser', color: '#f97316',
      hp: 525, armor: 4, speed: 156, range: 92, dmg: 30, cd: 0.70, cleave: 60, projKind: 'fire',
      aura: { kind: 'thorns', label: 'Oil Spill Igniter', desc: 'Burns melee attackers around Blaze' },
      skill1: { id: 'flame_stream', kind: 'line_beam', name: 'Jet Flame Stream', icon: '🔥', cost: 38, power: 136, radius: 185, color: '#f97316', desc: 'Blasts twin napalm jets roasting every enemy in front!' },
      skill2: { id: 'combustion', kind: 'nova_dmg', name: 'Combustion Nova', icon: '🌋', cost: 52, power: 162, radius: 160, color: '#ef4444', desc: 'Ignites fuel tanks in a massive fire ring burning all nearby foes!' }
    }),
    makeHero('terran', {
      id: 't_vega', name: 'Vega', short: 'Vega', icon: '👁️', title: 'Psionic Ghost Dominator', role: 'Crowd Control Caster', color: '#d946ef',
      hp: 355, armor: 2, speed: 170, range: 225, dmg: 31, cd: 0.76, projKind: 'plasma',
      aura: { kind: 'mana', label: 'Dominion Psi-Grid', desc: '+100% Energy regen nearby' },
      skill1: { id: 'psionic_lash', kind: 'chain_lightning', name: 'Psionic Chain', icon: '⚡', cost: 42, power: 132, radius: 180, color: '#d946ef', desc: 'Arcs purple telekinetic lightning across up to 5 enemy targets!' },
      skill2: { id: 'gravity_bind', kind: 'gravity_snare', name: 'Stasis Lock', icon: '🌀', cost: 48, power: 112, radius: 150, color: '#a855f7', desc: 'Crushes foes in a psionic snare rooting & grounding flyers!' }
    })
  ],

  // =========================================================================
  // ⚡ STARCRAFT II — PROTOSS KHALAI (15 UNIQUE HEROES)
  // =========================================================================
  protoss: [
    makeHero('protoss', {
      id: 'p_artanis', name: 'Artanis', short: 'Artanis', icon: '⚔️', title: 'Hierarch of the Daelaam', role: 'Shielded Paladin', color: '#facc15',
      hp: 340, shield: 220, armor: 4, speed: 170, range: 36, dmg: 36, cd: 0.70, cleave: 46,
      aura: { kind: 'shields', label: 'Guardian Shell', desc: 'Boosts & regenerates Plasma Shields of all allies' },
      skill1: { id: 'lightning_dash', kind: 'blink_strike', name: 'Lightning Dash', icon: '⚡', cost: 40, power: 142, radius: 108, color: '#facc15', desc: 'Dashes forward with twin psi-blades unleashing a golden lightning cleave!' },
      skill2: { id: 'shield_overcharge', kind: 'shield_dome', name: 'Shield Overcharge', icon: '💠', cost: 55, power: 190, radius: 265, color: '#38bdf8', desc: 'Surges massive Plasma Shields onto Artanis & every nearby ally!' }
    }),
    makeHero('protoss', {
      id: 'p_zeratul', name: 'Zeratul', short: 'Zeratul', icon: '🌑', title: 'Dark Prelate of Shakuras', role: 'Shadow Assassin', color: '#34d399',
      hp: 310, shield: 165, armor: 2, speed: 186, range: 34, dmg: 46, cd: 0.64, cleave: 32,
      aura: { kind: 'speed', label: 'Shadow Stride', desc: '+18% Move Speed for nearby allies' },
      skill1: { id: 'shadow_cleave', kind: 'blink_strike', name: 'Blink Shadow-Cleave', icon: '🗡️', cost: 36, power: 154, radius: 95, color: '#34d399', desc: 'Blinks behind enemies slashing with his emerald warp blade!' },
      skill2: { id: 'void_cloak', kind: 'stealth_ambush', name: 'Void Cloak', icon: '👤', cost: 35, dur: 10, color: '#10b981', desc: 'Enters Dark Templar veil (+50% speed & devastating crit strikes)!' }
    }),
    makeHero('protoss', {
      id: 'p_tassadar', name: 'Tassadar', short: 'Tassadar', icon: '🔮', title: 'Savior of the Templar', role: 'Archon Storm Mage', color: '#38bdf8',
      hp: 265, shield: 215, armor: 2, speed: 156, range: 215, dmg: 28, cd: 0.78, projKind: 'plasma',
      aura: { kind: 'mana', label: 'Khala Unity', desc: '+100% Energy regen for nearby Templar' },
      skill1: { id: 'grand_psi_storm', kind: 'frost_storm', name: 'Grand Psi Storm', icon: '⛈️', cost: 48, power: 162, radius: 155, color: '#38bdf8', desc: 'Summons an immense raging Psionic Storm frying enemies in the area!' },
      skill2: { id: 'twilight_archon', kind: 'avatar_titan', name: 'Twilight Archon', icon: '⚡', cost: 62, power: 280, dur: 16, color: '#67e8f9', desc: 'Ascends into a blazing Twilight Archon (+280 Shield/HP & huge splash)!' }
    }),
    makeHero('protoss', {
      id: 'p_fenix', name: 'Fenix (Talandar)', short: 'Fenix', icon: '🤖', title: 'Praetor Purifier', role: 'Heavy Assault Mech', color: '#fb923c',
      hp: 390, shield: 220, armor: 4, speed: 154, range: 175, dmg: 34, cd: 0.74, splash: 42, projKind: 'plasma',
      aura: { kind: 'damage', label: 'Purifier Protocols', desc: '+15% Damage to nearby allies' },
      skill1: { id: 'solarite_dragoon', kind: 'line_beam', name: 'Solarite Cannon', icon: '☄️', cost: 44, power: 152, radius: 205, color: '#fb923c', desc: 'Fires an overcharged Dragoon plasma beam piercing all enemies!' },
      skill2: { id: 'whirlwind_suit', kind: 'bladestorm_spin', name: 'Praetor Whirlwind', icon: '🌪️', cost: 52, power: 150, radius: 125, color: '#facc15', desc: 'Spins Purifier psi-blades shredding every surrounding enemy!' }
    }),
    makeHero('protoss', {
      id: 'p_alarak', name: 'Alarak', short: 'Alarak', icon: '🔴', title: 'Highlord of the Tal’darim', role: 'Lifesteal Warlord', color: '#f43f5e',
      hp: 360, shield: 200, armor: 3, speed: 168, range: 38, dmg: 42, cd: 0.70, cleave: 48,
      aura: { kind: 'lifesteal', label: 'Soul Absorption', desc: 'Allies drain 18% of damage dealt as HP' },
      skill1: { id: 'discord_strike', kind: 'line_beam', name: 'Discord Strike', icon: '🔴', cost: 40, power: 148, radius: 175, color: '#f43f5e', desc: 'Unleashes crimson lightning wave smashing & slowing foes!' },
      skill2: { id: 'deadly_charge', kind: 'vampiric_drain', name: 'Deadly Charge', icon: '🩸', cost: 52, power: 165, radius: 140, color: '#e11d48', desc: 'Slams into enemy ranks reaping massive damage & healing Alarak!' }
    }),
    makeHero('protoss', {
      id: 'p_vorazun', name: 'Vorazun', short: 'Vorazun', icon: '🌙', title: 'Matriarch of the Nerazim', role: 'Void Scythe Assassin', color: '#818cf8',
      hp: 295, shield: 185, armor: 2, speed: 184, range: 36, dmg: 42, cd: 0.64, cleave: 42,
      aura: { kind: 'atk_speed', label: 'Strike From Shadows', desc: '+18% Attack Speed nearby' },
      skill1: { id: 'shadow_fury', kind: 'chain_lightning', name: 'Shadow Fury', icon: '⚡', cost: 44, power: 146, radius: 185, color: '#818cf8', desc: 'Dashes between up to 5 enemies dealing blinding void-scythe slashes!' },
      skill2: { id: 'time_stop', kind: 'time_warp', name: 'Time Stop', icon: '⏳', cost: 58, power: 95, radius: 195, color: '#a78bfa', desc: 'Freezes enemy troops in a Nerazim temporal distortion!' }
    }),
    makeHero('protoss', {
      id: 'p_karax', name: 'Karax', short: 'Karax', icon: '🛠️', title: 'Phase-Smith of the Spear', role: 'Orbital Support', color: '#fde047',
      hp: 300, shield: 210, armor: 3, speed: 148, range: 190, dmg: 25, cd: 0.80, projKind: 'prism_beam',
      aura: { kind: 'shields', label: 'Reconstruction Beam', desc: 'Rapidly restores Shields & repairs friendly units' },
      skill1: { id: 'orbital_strike', kind: 'orbital_barrage', name: 'Spear of Adun Strike', icon: '☀️', cost: 46, power: 162, radius: 145, color: '#fde047', desc: 'Fires solar orbital beams from the Spear of Adun!' },
      skill2: { id: 'chrono_wave', kind: 'stim_frenzy', name: 'Chrono Wave', icon: '⚡', cost: 52, radius: 270, dur: 13, color: '#38bdf8', desc: 'Accelerates all nearby allies (+45% Move & Attack Speed)!' }
    }),
    makeHero('protoss', {
      id: 'p_selendis', name: 'Selendis', short: 'Selendis', icon: '🛸', title: 'Executor of the Golden Armada', role: 'Carrier Air Commander', color: '#fbbf24',
      hp: 380, shield: 240, armor: 4, speed: 166, range: 210, dmg: 32, cd: 0.62, flying: true, projKind: 'prism_beam',
      aura: { kind: 'shields', label: 'Golden Armada', desc: 'Regenerates Plasma Shields for nearby units' },
      skill1: { id: 'interceptor_launch', kind: 'summon_pack', name: 'Launch Interceptors', icon: '🛸', cost: 50, count: 3, unitType: 'mutalisk', color: '#fbbf24', desc: 'Deploys 3 Void-Ray Interceptor escorts to swarm enemies!' },
      skill2: { id: 'solar_purify', kind: 'orbital_barrage', name: 'Purifier Beam', icon: '☀️', cost: 58, power: 170, radius: 155, color: '#f59e0b', desc: 'Calls a searing golden purification beam from orbit!' }
    }),
    makeHero('protoss', {
      id: 'p_rohana', name: 'Rohana', short: 'Rohana', icon: '✨', title: 'Grand Preserver', role: 'Khala Healer', color: '#67e8f9',
      hp: 260, shield: 205, armor: 2, speed: 156, range: 200, dmg: 22, cd: 0.80, projKind: 'plasma',
      aura: { kind: 'regen', label: 'Preserver Grace', desc: 'Heals HP & Plasma Shields of nearby allies' },
      skill1: { id: 'khala_blessing', kind: 'heal_wave', name: 'Khala Restoration', icon: '💎', cost: 42, power: 175, radius: 260, color: '#67e8f9', desc: 'Floods nearby warriors with golden Khala light, restoring HP & Shields!' },
      skill2: { id: 'astral_stasis', kind: 'gravity_snare', name: 'Astral Ward', icon: '🌀', cost: 48, power: 118, radius: 155, color: '#38bdf8', desc: 'Binds enemies in stasis chains, slowing & grounding air threats!' }
    }),
    makeHero('protoss', {
      id: 'p_aldaris', name: 'Aldaris', short: 'Aldaris', icon: '👁️', title: 'Judicator of the Conclave', role: 'Illusion Tactician', color: '#60a5fa',
      hp: 270, shield: 200, armor: 2, speed: 154, range: 205, dmg: 26, cd: 0.78, projKind: 'plasma',
      aura: { kind: 'mana', label: 'Conclave Wisdom', desc: '+100% Energy regen for nearby casters' },
      skill1: { id: 'hallucination_zealots', kind: 'summon_pack', name: 'Warp Zealots', icon: '⚔️', cost: 46, count: 4, unitType: 'zergling', color: '#60a5fa', desc: 'Warps 4 shimmering Conclave Zealots directly into battle!' },
      skill2: { id: 'judicator_bolt', kind: 'chain_lightning', name: 'Feedback Bolt', icon: '⚡', cost: 48, power: 145, radius: 185, color: '#38bdf8', desc: 'Shatters enemy energy pools with chaining psionic arcs!' }
    }),
    makeHero('protoss', {
      id: 'p_mohandar', name: 'Mohandar', short: 'Mohandar', icon: '🦅', title: 'Void Ray Elder', role: 'Prismatic Air Sniper', color: '#22d3ee',
      hp: 310, shield: 225, armor: 3, speed: 174, range: 220, dmg: 27, cd: 0.44, flying: true, projKind: 'prism_beam',
      aura: { kind: 'damage', label: 'Prismatic Focus', desc: '+15% Damage to nearby allies' },
      skill1: { id: 'prismatic_lance', kind: 'line_beam', name: 'Prismatic Alignment', icon: '⚡', cost: 42, power: 158, radius: 220, color: '#22d3ee', desc: 'Overcharges Void Ray beam slicing clean through armored targets!' },
      skill2: { id: 'void_shift', kind: 'blink_strike', name: 'Void Phase', icon: '🌀', cost: 38, power: 120, radius: 110, color: '#818cf8', desc: 'Phase-blinks through the skies detonating a void shockwave!' }
    }),
    makeHero('protoss', {
      id: 'p_clolarion', name: 'Clolarion', short: 'Clolarion', icon: '🏛️', title: 'Purifier War-Colossus', role: 'Thermal Siege Walker', color: '#f59e0b',
      hp: 410, shield: 250, armor: 4, speed: 136, range: 245, dmg: 38, cd: 0.96, splash: 76, radius: 22, projKind: 'thermal_lance',
      aura: { kind: 'armor', label: 'Purifier Bulwark', desc: '+3 Armor to all nearby allies' },
      skill1: { id: 'thermal_sweep', kind: 'line_beam', name: 'Solar Thermal Lance', icon: '🔥', cost: 46, power: 162, radius: 235, color: '#f97316', desc: 'Sweeps dual molten thermal beams incinerating entire enemy lines!' },
      skill2: { id: 'solar_aegis', kind: 'shield_dome', name: 'Solar Barrier', icon: '🛡️', cost: 50, power: 185, radius: 230, color: '#facc15', desc: 'Projects an impenetrable Purifier shield dome over the squad!' }
    }),
    makeHero('protoss', {
      id: 'p_jinara', name: "Ji'nara", short: "Ji'nara", icon: '⚡', title: 'First Ascendant', role: 'Crimson Void Mage', color: '#ec4899',
      hp: 300, shield: 195, armor: 2, speed: 166, range: 215, dmg: 32, cd: 0.74, projKind: 'plasma',
      aura: { kind: 'damage', label: 'Chain of Ascension', desc: '+18% Spell & Attack Damage nearby' },
      skill1: { id: 'mind_blast_td', kind: 'mind_shatter', name: 'Ascendant Mind Blast', icon: '💥', cost: 44, power: 158, radius: 135, color: '#ec4899', desc: 'Unleashes devastating Tal’darim psionic shockwaves!' },
      skill2: { id: 'psionic_orb', kind: 'meteor_aoe', name: 'Crimson Orb', icon: '🔴', cost: 52, power: 168, radius: 145, color: '#f43f5e', desc: 'Hurls an unstable crimson energy orb exploding across enemy armies!' }
    }),
    makeHero('protoss', {
      id: 'p_urun', name: 'Admiral Urun', short: 'Urun', icon: '🐦', title: 'Phoenix Wing Ace', role: 'Anti-Air Skirmisher', color: '#38bdf8',
      hp: 320, shield: 210, armor: 3, speed: 192, range: 190, dmg: 29, cd: 0.58, flying: true, projKind: 'plasma',
      aura: { kind: 'speed', label: 'Airlift Tailwind', desc: '+18% Move Speed for all nearby units' },
      skill1: { id: 'graviton_lift', kind: 'gravity_snare', name: 'Graviton Beam', icon: '🌀', cost: 40, power: 122, radius: 145, color: '#38bdf8', desc: 'Lifts & immobilizes enemy clusters inside a shimmering Graviton field!' },
      skill2: { id: 'phoenix_flare', kind: 'nova_dmg', name: 'Phoenix Nova', icon: '🔥', cost: 50, power: 150, radius: 155, color: '#facc15', desc: 'Erupts in golden phoenix plasma blazing every foe nearby!' }
    }),
    makeHero('protoss', {
      id: 'p_sentinel_prime', name: 'Sentinel Prime', short: 'Sentinel', icon: '🛡️', title: 'Immortal Champion', role: 'Unkillable Vanguard', color: '#fde047',
      hp: 430, shield: 270, armor: 5, speed: 142, range: 185, dmg: 40, cd: 0.94, projKind: 'plasma',
      aura: { kind: 'shields', label: 'Hardened Barrier', desc: 'Constantly reinforces friendly Plasma Shields' },
      skill1: { id: 'phase_disruptor', kind: 'meteor_aoe', name: 'Shadow Cannon', icon: '☄️', cost: 45, power: 165, radius: 120, color: '#fde047', desc: 'Fires twin heavy Phase Disruptors obliterating armored targets!' },
      skill2: { id: 'immortal_revive', kind: 'avatar_titan', name: 'Hardened Overdrive', icon: '💠', cost: 58, power: 300, dur: 16, color: '#38bdf8', desc: 'Engages max Hardened Barrier (+300 Shield/HP & immovable armor)!' }
    })
  ],

  // =========================================================================
  // 🛡️ WARCRAFT III — HUMAN ALLIANCE (15 UNIQUE HEROES)
  // =========================================================================
  human: [
    makeHero('human', {
      id: 'h_arthas', name: 'Prince Arthas', short: 'Arthas', icon: '🔨', title: 'Paladin of the Silver Hand', role: 'Holy Paladin', color: '#fde047',
      hp: 510, armor: 5, speed: 160, range: 34, dmg: 35, cd: 0.76, cleave: 38,
      aura: { kind: 'armor', label: 'Devotion Aura', desc: '+3 Armor to all nearby Alliance units' },
      skill1: { id: 'holy_light', kind: 'heal_wave', name: 'Holy Light', icon: '✨', cost: 40, power: 195, radius: 245, color: '#fde047', desc: 'Heals Arthas & nearby allies with radiant Light of the Silver Hand!' },
      skill2: { id: 'divine_shield', kind: 'avatar_titan', name: 'Divine Shield', icon: '🛡️', cost: 55, power: 270, dur: 15, color: '#fef08a', desc: 'Surrounds Arthas in golden invulnerable aura (+270 HP & holy cleave)!' }
    }),
    makeHero('human', {
      id: 'h_jaina', name: 'Jaina Proudmoore', short: 'Jaina', icon: '❄️', title: 'Archmage of Dalaran', role: 'Frost Archmage', color: '#38bdf8',
      hp: 345, armor: 2, speed: 158, range: 215, dmg: 28, cd: 0.78, projKind: 'frost_bolt',
      aura: { kind: 'mana', label: 'Brilliance Aura', desc: '+120% Mana/Energy regen for nearby allies' },
      skill1: { id: 'blizzard', kind: 'frost_storm', name: 'Blizzard', icon: '🌨️', cost: 48, power: 162, radius: 160, color: '#38bdf8', desc: 'Calls freezing shards of Dalaran ice raining down to slow & crush foes!' },
      skill2: { id: 'water_elemental', kind: 'summon_pack', name: 'Water Elementals', icon: '💧', cost: 52, count: 3, unitType: 'roach', color: '#60a5fa', desc: 'Summons 3 mighty Water Elementals to rain ranged frost blasts!' }
    }),
    makeHero('human', {
      id: 'h_muradin', name: 'Muradin', short: 'Muradin', icon: '⚒️', title: 'Mountain King of Ironforge', role: 'Dwarven Brawler', color: '#60a5fa',
      hp: 560, armor: 5, speed: 154, range: 32, dmg: 38, cd: 0.78, cleave: 46,
      aura: { kind: 'thorns', label: 'Ironforge Bash', desc: 'Punishes melee attackers with dwarven counter-blows' },
      skill1: { id: 'thunder_clap_h', kind: 'nova_dmg', name: 'Thunder Clap', icon: '⚒️', cost: 42, power: 138, radius: 155, color: '#60a5fa', desc: 'Slams the ground dealing massive AoE damage & slowing all foes!' },
      skill2: { id: 'avatar_h', kind: 'avatar_titan', name: 'Avatar of Stone', icon: '🗿', cost: 60, power: 300, dur: 16, color: '#facc15', desc: 'Transforms into a giant stone Titan (+300 HP, +Armor & massive damage)!' }
    }),
    makeHero('human', {
      id: 'h_uther', name: 'Uther Lightbringer', short: 'Uther', icon: '☀️', title: 'Grand Paladin', role: 'Guardian Healer', color: '#fbbf24',
      hp: 530, armor: 5, speed: 154, range: 34, dmg: 34, cd: 0.80, cleave: 40,
      aura: { kind: 'armor', label: 'Silver Hand Aegis', desc: '+3 Armor & defensive resilience nearby' },
      skill1: { id: 'hammer_justice', kind: 'gravity_snare', name: 'Hammer of Justice', icon: '🔨', cost: 42, power: 132, radius: 135, color: '#fbbf24', desc: 'Stuns & smashes foes with a radiant hammer of justice!' },
      skill2: { id: 'resurrection_wave', kind: 'holy_resurge', name: 'Resurrection Light', icon: '🌟', cost: 60, power: 225, radius: 270, color: '#fef08a', desc: 'Massive divine surge healing & rallying the entire Alliance army!' }
    }),
    makeHero('human', {
      id: 'h_kaelthas', name: "Kael'thas", short: "Kael'thas", icon: '🔥', title: 'Blood Mage Prince', role: 'Flame Sorcerer', color: '#f97316',
      hp: 355, armor: 2, speed: 160, range: 215, dmg: 31, cd: 0.76, splash: 42, projKind: 'fire',
      aura: { kind: 'mana', label: 'Arcane Siphon', desc: '+100% Energy regen for nearby casters' },
      skill1: { id: 'flame_strike', kind: 'meteor_aoe', name: 'Flame Strike', icon: '🔥', cost: 46, power: 166, radius: 150, color: '#f97316', desc: 'Erupts pillars of Verdant Sphere hellfire scorching target area!' },
      skill2: { id: 'summon_phoenix', kind: 'summon_pack', name: 'Summon Phoenix', icon: '🐦', cost: 58, count: 2, unitType: 'mutalisk', color: '#ef4444', desc: 'Summons 2 blazing Fire Phoenixes to rain flames from the sky!' }
    }),
    makeHero('human', {
      id: 'h_antonidas', name: 'Archmage Antonidas', short: 'Antonidas', icon: '🧙', title: 'Kirin Tor Grandmaster', role: 'Arcane Tactician', color: '#818cf8',
      hp: 340, armor: 2, speed: 152, range: 220, dmg: 29, cd: 0.78, projKind: 'plasma',
      aura: { kind: 'mana', label: 'Kirin Tor Brilliance', desc: '+120% Energy regen across the army' },
      skill1: { id: 'arcane_torrent', kind: 'chain_lightning', name: 'Arcane Missiles', icon: '✨', cost: 42, power: 145, radius: 190, color: '#818cf8', desc: 'Fires bouncing arcane bolts piercing up to 5 enemies!' },
      skill2: { id: 'mass_shield', kind: 'shield_dome', name: 'Dalaran Barrier', icon: '🛡️', cost: 52, power: 185, radius: 260, color: '#60a5fa', desc: 'Shields & heals all nearby defenders with a shimmering violet dome!' }
    }),
    makeHero('human', {
      id: 'h_varian', name: 'Varian Wrynn', short: 'Varian', icon: '🦁', title: 'High King of Stormwind', role: 'Twin-Blade Duelist', color: '#3b82f6',
      hp: 515, armor: 4, speed: 174, range: 34, dmg: 40, cd: 0.66, cleave: 42,
      aura: { kind: 'damage', label: 'Lion’s Roar', desc: '+18% Attack Damage to nearby Alliance' },
      skill1: { id: 'heroic_leap', kind: 'blink_strike', name: 'Shalamayne Charge', icon: '⚔️', cost: 38, power: 148, radius: 100, color: '#3b82f6', desc: 'Charges directly onto priority foes splitting Shalamayne for massive burst!' },
      skill2: { id: 'kings_banner', kind: 'stim_frenzy', name: 'Banner of Stormwind', icon: '🚩', cost: 50, radius: 260, dur: 13, color: '#fde047', desc: 'Inspires nearby troops (+45% Move & Attack Speed for 13s)!' }
    }),
    makeHero('human', {
      id: 'h_anduin', name: 'Anduin Wrynn', short: 'Anduin', icon: '🕊️', title: 'Lightforged Priest-King', role: 'Holy Cleric', color: '#fef08a',
      hp: 380, armor: 3, speed: 160, range: 205, dmg: 24, cd: 0.76, projKind: 'plasma',
      aura: { kind: 'regen', label: 'Light’s Mercy', desc: 'Continuous rapid healing for nearby allies' },
      skill1: { id: 'holy_nova_a', kind: 'holy_resurge', name: 'Holy Word: Salvation', icon: '🌟', cost: 50, power: 210, radius: 265, color: '#fef08a', desc: 'Floods battlefield with healing Light & burns nearby dark foes!' },
      skill2: { id: 'lightbomb', kind: 'shield_dome', name: 'Power Word: Barrier', icon: '🛡️', cost: 45, power: 175, radius: 240, color: '#fde047', desc: 'Blesses nearby squad with radiant golden protective shields!' }
    }),
    makeHero('human', {
      id: 'h_tirion', name: 'Tirion Fordring', short: 'Tirion', icon: '🗡️', title: 'Wielder of Ashbringer', role: 'Crusader Champion', color: '#facc15',
      hp: 535, armor: 5, speed: 164, range: 36, dmg: 42, cd: 0.72, cleave: 52,
      aura: { kind: 'damage', label: 'Ashbringer Crusade', desc: '+18% Damage to nearby allies' },
      skill1: { id: 'wake_of_ashes', kind: 'line_beam', name: 'Wake of Ashes', icon: '☀️', cost: 44, power: 160, radius: 195, color: '#facc15', desc: 'Unleashes a searing wave of Ashbringer holy fire!' },
      skill2: { id: 'crusader_wings', kind: 'avatar_titan', name: 'Avenging Wrath', icon: '🪽', cost: 58, power: 270, dur: 16, color: '#fde047', desc: 'Sprouts golden wings (+270 HP, massive holy cleave & armor)!' }
    }),
    makeHero('human', {
      id: 'h_khadgar', name: 'Archmage Khadgar', short: 'Khadgar', icon: '🌀', title: 'Guardian’s Apprentice', role: 'Elemental Mage', color: '#a855f7',
      hp: 350, armor: 2, speed: 162, range: 220, dmg: 30, cd: 0.74, projKind: 'plasma',
      aura: { kind: 'mana', label: 'Atiesh Focus', desc: '+110% Energy regen for all nearby casters' },
      skill1: { id: 'arcane_orb', kind: 'meteor_aoe', name: 'Arcane Meteor', icon: '☄️', cost: 46, power: 160, radius: 145, color: '#a855f7', desc: 'Calls a shimmering Violet Arcane Meteor blasting clustered foes!' },
      skill2: { id: 'time_shift_k', kind: 'time_warp', name: 'Chrono Distortion', icon: '⏳', cost: 54, power: 105, radius: 185, color: '#c084fc', desc: 'Warps time slowing enemies to a crawl!' }
    }),
    makeHero('human', {
      id: 'h_medivh', name: 'Medivh', short: 'Medivh', icon: '🐦‍⬛', title: 'The Last Guardian', role: 'Flying Raven Prophet', color: '#8b5cf6',
      hp: 390, armor: 3, speed: 184, range: 210, dmg: 31, cd: 0.74, flying: true, projKind: 'plasma',
      aura: { kind: 'speed', label: 'Raven Wings', desc: '+18% Move Speed & massive scout vision' },
      skill1: { id: 'arcane_rift', kind: 'line_beam', name: 'Arcane Rift', icon: '🔮', cost: 40, power: 146, radius: 210, color: '#8b5cf6', desc: 'Tears an arcane rift straight through enemy ranks!' },
      skill2: { id: 'force_of_will', kind: 'shield_dome', name: 'Force of Will', icon: '🛡️', cost: 46, power: 180, radius: 250, color: '#a78bfa', desc: 'Protects nearby allies with Guardian magic barriers!' }
    }),
    makeHero('human', {
      id: 'h_garithos', name: 'Lord Garithos', short: 'Garithos', icon: '🐴', title: 'Grand Marshal', role: 'Heavy Cavalry', color: '#ef4444',
      hp: 550, armor: 5, speed: 172, range: 36, dmg: 39, cd: 0.76, cleave: 48,
      aura: { kind: 'armor', label: 'Marshal’s Discipline', desc: '+3 Armor to nearby knights & infantry' },
      skill1: { id: 'shockwave_g', kind: 'line_beam', name: 'Marshal Shockwave', icon: '💥', cost: 42, power: 144, radius: 195, color: '#ef4444', desc: 'Sends an earth-splitting shockwave crashing through enemy lines!' },
      skill2: { id: 'war_rally', kind: 'stim_frenzy', name: 'Cavalry Charge', icon: '🐎', cost: 48, radius: 245, dur: 12, color: '#f97316', desc: 'Calls an all-out cavalry charge (+45% Move & Attack Speed)!' }
    }),
    makeHero('human', {
      id: 'h_proudmoore', name: 'Admiral Proudmoore', short: 'Daelin', icon: '⚓', title: 'Lord Admiral of Kul Tiras', role: 'Naval Artillery', color: '#0ea5e9',
      hp: 465, armor: 4, speed: 158, range: 195, dmg: 34, cd: 0.82, splash: 48, projKind: 'shell',
      aura: { kind: 'damage', label: 'Kul Tiras Broadside', desc: '+15% Ranged & Siege Damage nearby' },
      skill1: { id: 'naval_barrage', kind: 'orbital_barrage', name: 'Fleet Broadside', icon: '💣', cost: 50, power: 165, radius: 155, color: '#0ea5e9', desc: 'Unleashes thunderous Kul Tiras naval cannon salvos!' },
      skill2: { id: 'tidal_wave', kind: 'frost_storm', name: 'Crashing Tide', icon: '🌊', cost: 48, power: 142, radius: 155, color: '#38bdf8', desc: 'Drowns target area in crashing ocean waves slowing enemies!' }
    }),
    makeHero('human', {
      id: 'h_falstad', name: 'Falstad Wildhammer', short: 'Falstad', icon: '🦅', title: 'Gryphon High Thane', role: 'Flying Storm Rider', color: '#38bdf8',
      hp: 430, armor: 3, speed: 186, range: 195, dmg: 33, cd: 0.72, flying: true, bounces: 2, projKind: 'glaive',
      aura: { kind: 'atk_speed', label: 'Stormhammer Tailwind', desc: '+18% Attack Speed nearby' },
      skill1: { id: 'stormhammer_chain', kind: 'chain_lightning', name: 'Stormhammer Bolt', icon: '⚡', cost: 42, power: 148, radius: 195, color: '#38bdf8', desc: 'Hurls an electrified gryphon hammer chaining lightning to 5 foes!' },
      skill2: { id: 'mighty_gust', kind: 'nova_dmg', name: 'Aeriel Thunder', icon: '🌪️', cost: 48, power: 142, radius: 165, color: '#7dd3fc', desc: 'Blasts gale-force thunder around Falstad crushing air & ground foes!' }
    }),
    makeHero('human', {
      id: 'h_lothar', name: 'Anduin Lothar', short: 'Lothar', icon: '👑', title: 'Lion of Azeroth', role: 'Legendary Commander', color: '#f59e0b',
      hp: 545, armor: 5, speed: 168, range: 36, dmg: 41, cd: 0.72, cleave: 50,
      aura: { kind: 'damage', label: 'Lion of Azeroth', desc: '+18% Damage & +2 Armor to nearby Alliance' },
      skill1: { id: 'great_royal_cleave', kind: 'bladestorm_spin', name: 'Lion’s Tempest', icon: '⚔️', cost: 52, power: 155, radius: 125, color: '#f59e0b', desc: 'Whirls the Great Royal Sword in an unstoppable tempest!' },
      skill2: { id: 'call_alliance', kind: 'summon_pack', name: 'Call Footmen', icon: '🛡️', cost: 48, count: 4, unitType: 'zergling', color: '#60a5fa', desc: 'Summons 4 stalwart Stormwind Footmen to hold the line!' }
    })
  ],

  // =========================================================================
  // 🪓 WARCRAFT III — ORC HORDE (15 UNIQUE HEROES)
  // =========================================================================
  orc: [
    makeHero('orc', {
      id: 'o_thrall', name: 'Warchief Thrall', short: 'Thrall', icon: '⚡', title: 'Far Seer of the Horde', role: 'Storm Shaman', color: '#38bdf8',
      hp: 445, armor: 3, speed: 168, range: 195, dmg: 31, cd: 0.74, projKind: 'plasma',
      aura: { kind: 'mana', label: 'Elemental Spirits', desc: '+100% Energy regen & Storm mastery' },
      skill1: { id: 'chain_lightning_t', kind: 'chain_lightning', name: 'Chain Lightning', icon: '⚡', cost: 42, power: 155, radius: 205, color: '#38bdf8', desc: 'Forks blazing Doomhammer lightning across 5 enemy targets!' },
      skill2: { id: 'feral_spirits', kind: 'summon_pack', name: 'Feral Spirit Wolves', icon: '🐺', cost: 48, count: 4, unitType: 'zergling', color: '#60a5fa', desc: 'Summons 4 swift Spirit Wolves to rip through enemy flanks!' }
    }),
    makeHero('orc', {
      id: 'o_grommash', name: 'Grom Hellscream', short: 'Grommash', icon: '🪓', title: 'Warsong Chieftain', role: 'Berserker Blademaster', color: '#ef4444',
      hp: 495, armor: 3, speed: 184, range: 36, dmg: 45, cd: 0.64, cleave: 46,
      aura: { kind: 'atk_speed', label: 'Warsong Bloodlust', desc: '+20% Attack Speed to nearby Horde' },
      skill1: { id: 'gorehowl_spin', kind: 'bladestorm_spin', name: 'Gorehowl Bladestorm', icon: '🌪️', cost: 54, power: 168, radius: 130, color: '#ef4444', desc: 'Spins Gorehowl in a lethal crimson cyclone tearing armies apart!' },
      skill2: { id: 'warsong_stealth', kind: 'stealth_ambush', name: 'Wind Walk', icon: '💨', cost: 35, dur: 9, color: '#fb923c', desc: 'Surges through the shadows (+50% speed & brutal ambush cleave)!' }
    }),
    makeHero('orc', {
      id: 'o_cairne', name: 'Cairne Bloodhoof', short: 'Cairne', icon: '🐂', title: 'Tauren Chieftain', role: 'Earthshaker Tank', color: '#f59e0b',
      hp: 630, armor: 5, speed: 156, range: 38, dmg: 42, cd: 0.84, cleave: 64, radius: 21,
      aura: { kind: 'speed', label: 'Endurance Aura', desc: '+20% Move & Attack Speed to all nearby Horde!' },
      skill1: { id: 'war_stomp', kind: 'nova_dmg', name: 'War Stomp', icon: '💥', cost: 44, power: 145, radius: 165, color: '#f59e0b', desc: 'Crushes the earth stunning & slowing every enemy around Cairne!' },
      skill2: { id: 'shockwave_c', kind: 'line_beam', name: 'Earth Shockwave', icon: '🌋', cost: 44, power: 152, radius: 215, color: '#fb923c', desc: 'Sends a rippling seismic wave tearing straight through enemy ranks!' }
    }),
    makeHero('orc', {
      id: 'o_rexxar', name: 'Rexxar', short: 'Rexxar', icon: '🐻', title: 'Champion of the Horde', role: 'Beastmaster', color: '#d97706',
      hp: 515, armor: 4, speed: 166, range: 44, dmg: 38, cd: 0.72, cleave: 40,
      aura: { kind: 'damage', label: 'Call of the Wild', desc: '+15% Damage to nearby beasts & warriors' },
      skill1: { id: 'summon_misha', kind: 'summon_pack', name: 'Summon Misha & Pack', icon: '🐻', cost: 50, count: 3, unitType: 'roach', color: '#d97706', desc: 'Summons Misha the Bear & Mok’Nathal beasts to maul foes!' },
      skill2: { id: 'stampede_o', kind: 'orbital_barrage', name: 'Thunder Stampede', icon: '🦏', cost: 58, power: 172, radius: 165, color: '#f59e0b', desc: 'Calls a thundering stampede of explosive kodos across the target zone!' }
    }),
    makeHero('orc', {
      id: 'o_voljin', name: "Vol'jin", short: "Vol'jin", icon: '🎭', title: 'Darkspear Shadow Hunter', role: 'Voodoo Healer', color: '#22c55e',
      hp: 385, armor: 2, speed: 170, range: 205, dmg: 30, cd: 0.74, bounces: 2, projKind: 'glaive',
      aura: { kind: 'regen', label: 'Troll Regeneration', desc: 'Rapid Loa regeneration for nearby Horde' },
      skill1: { id: 'healing_wave_v', kind: 'heal_wave', name: 'Loa Healing Wave', icon: '💚', cost: 42, power: 185, radius: 260, color: '#22c55e', desc: 'Chains rejuvenating emerald voodoo waves healing up to 8 allies!' },
      skill2: { id: 'big_bad_voodoo', kind: 'shield_dome', name: 'Big Bad Voodoo', icon: '✨', cost: 56, power: 205, radius: 265, color: '#4ade80', desc: 'Invokes Darkspear spirits shielding & super-healing nearby allies!' }
    }),
    makeHero('orc', {
      id: 'o_rokhan', name: 'Rokhan', short: 'Rokhan', icon: '🐍', title: 'Master Shadow Hunter', role: 'Serpent Ward Caster', color: '#10b981',
      hp: 375, armor: 2, speed: 172, range: 205, dmg: 29, cd: 0.72, projKind: 'spear',
      aura: { kind: 'atk_speed', label: 'Shadow Voodoo', desc: '+18% Attack Speed nearby' },
      skill1: { id: 'hex_snare', kind: 'gravity_snare', name: 'Voodoo Hex', icon: '🐸', cost: 40, power: 128, radius: 145, color: '#10b981', desc: 'Curses enemy squads with voodoo hexes slowing & disrupting them!' },
      skill2: { id: 'serpent_wards', kind: 'summon_pack', name: 'Serpent Wards', icon: '🐍', cost: 48, count: 3, unitType: 'hydralisk', color: '#34d399', desc: 'Summons 3 venomous ranged Troll Spirit attackers!' }
    }),
    makeHero('orc', {
      id: 'o_samuro', name: 'Samuro', short: 'Samuro', icon: '⚔️', title: 'Burning Blade Master', role: 'Critical Assassin', color: '#fb923c',
      hp: 435, armor: 3, speed: 188, range: 32, dmg: 44, cd: 0.60, cleave: 36,
      aura: { kind: 'speed', label: 'Way of the Blade', desc: '+18% Move Speed & razor strikes' },
      skill1: { id: 'mirror_images', kind: 'summon_pack', name: 'Mirror Image', icon: '👥', cost: 45, count: 3, unitType: 'zergling', color: '#fb923c', desc: 'Splits into 3 Mirror Blade clones overwhelming enemy targets!' },
      skill2: { id: 'samuro_storm', kind: 'bladestorm_spin', name: 'Burning Bladestorm', icon: '🌪️', cost: 52, power: 164, radius: 125, color: '#f97316', desc: 'Spins into an unstoppable cyclone of fire & steel!' }
    }),
    makeHero('orc', {
      id: 'o_garrosh', name: 'Garrosh Hellscream', short: 'Garrosh', icon: '💀', title: 'Iron Horde Warlord', role: 'Siege Juggernaut', color: '#dc2626',
      hp: 585, armor: 5, speed: 162, range: 36, dmg: 44, cd: 0.76, cleave: 56,
      aura: { kind: 'damage', label: 'True Horde Fury', desc: '+18% Damage to all nearby Horde' },
      skill1: { id: 'decimate', kind: 'nova_dmg', name: 'Decimate', icon: '🪓', cost: 42, power: 148, radius: 150, color: '#dc2626', desc: 'Sweeps Gorehowl in a crushing circle slowing & cleaving all foes!' },
      skill2: { id: 'iron_star', kind: 'avatar_titan', name: 'Y’Shaarj Rage', icon: '🔥', cost: 60, power: 290, dur: 16, color: '#ef4444', desc: 'Unleashes colossal warlord fury (+290 HP & massive cleave)!' }
    }),
    makeHero('orc', {
      id: 'o_guldan', name: "Gul'dan", short: "Gul'dan", icon: '☠️', title: 'Darkness Incarnate', role: 'Fel Warlock', color: '#4ade80',
      hp: 360, armor: 2, speed: 154, range: 215, dmg: 33, cd: 0.78, splash: 42, projKind: 'acid',
      aura: { kind: 'lifesteal', label: 'Fel Siphon', desc: 'Allies siphon 18% damage dealt as HP' },
      skill1: { id: 'drain_life_g', kind: 'vampiric_drain', name: 'Drain Life', icon: '💚', cost: 40, power: 148, radius: 135, color: '#4ade80', desc: 'Siphons fel lifeforce out of foes, massively healing Gul’dan!' },
      skill2: { id: 'rain_of_chaos', kind: 'meteor_aoe', name: 'Rain of Chaos', icon: '☄️', cost: 58, power: 180, radius: 165, color: '#22c55e', desc: 'Rains burning green Fel Infernals down from the sky!' }
    }),
    makeHero('orc', {
      id: 'o_doomhammer', name: 'Orgrim Doomhammer', short: 'Orgrim', icon: '🔨', title: 'Blackrock Warchief', role: 'Frontline Warlord', color: '#f97316',
      hp: 565, armor: 5, speed: 162, range: 36, dmg: 41, cd: 0.76, cleave: 52,
      aura: { kind: 'armor', label: 'Blackrock Plate', desc: '+3 Armor to nearby Orc warriors' },
      skill1: { id: 'doom_slam', kind: 'nova_dmg', name: 'Doomhammer Smash', icon: '🔨', cost: 44, power: 144, radius: 155, color: '#f97316', desc: 'Smashes blackrock steel into the dirt shattering nearby enemies!' },
      skill2: { id: 'bloodlust_o', kind: 'stim_frenzy', name: 'Warchief Bloodlust', icon: '🔥', cost: 50, radius: 265, dur: 13, color: '#ef4444', desc: 'Enrages nearby Horde warriors (+45% Move & Attack Speed)!' }
    }),
    makeHero('orc', {
      id: 'o_durotan', name: 'Durotan', short: 'Durotan', icon: '🐺', title: 'Frostwolf Chieftain', role: 'Frostwolf Brawler', color: '#38bdf8',
      hp: 515, armor: 4, speed: 172, range: 36, dmg: 38, cd: 0.72, cleave: 42,
      aura: { kind: 'speed', label: 'Frostwolf Pack', desc: '+18% Move Speed for nearby allies' },
      skill1: { id: 'frostwolf_charge', kind: 'blink_strike', name: 'Frostwolf Leap', icon: '🐺', cost: 38, power: 142, radius: 100, color: '#38bdf8', desc: 'Leaps fiercely onto priority enemies with frost-cleave axes!' },
      skill2: { id: 'call_frostwolves', kind: 'summon_pack', name: 'Call Frostwolves', icon: '🐾', cost: 48, count: 4, unitType: 'zergling', color: '#7dd3fc', desc: 'Summons 4 loyal Frostwolf Raiders into the fray!' }
    }),
    makeHero('orc', {
      id: 'o_saurfang', name: 'Varok Saurfang', short: 'Saurfang', icon: '⚔️', title: 'High Overlord', role: 'Cleave Legend', color: '#f43f5e',
      hp: 575, armor: 5, speed: 160, range: 38, dmg: 46, cd: 0.78, cleave: 68,
      aura: { kind: 'damage', label: 'Lok’tar Ogar!', desc: '+18% Damage to nearby warriors' },
      skill1: { id: 'saurfang_cleave', kind: 'line_beam', name: 'Overlord Cleave', icon: '🪓', cost: 44, power: 162, radius: 180, color: '#f43f5e', desc: 'Sends an earth-shattering cleave wave through everyone in front!' },
      skill2: { id: 'honor_avatar', kind: 'avatar_titan', name: 'High Overlord Fury', icon: '🛡️', cost: 58, power: 280, dur: 16, color: '#fb7185', desc: 'Becomes an unstoppable colossus of Horde honor (+280 HP)!' }
    }),
    makeHero('orc', {
      id: 'o_nazgrel', name: 'Nazgrel', short: 'Nazgrel', icon: '🐺', title: 'Wolf Rider Captain', role: 'Raider Hunter', color: '#fbbf24',
      hp: 455, armor: 3, speed: 186, range: 38, dmg: 35, cd: 0.68, cleave: 34,
      aura: { kind: 'speed', label: 'Raider Pillage', desc: '+20% Move Speed to nearby Raiders' },
      skill1: { id: 'net_snare', kind: 'gravity_snare', name: 'Mass Ensnare', icon: '🕸️', cost: 38, power: 112, radius: 160, color: '#fbbf24', desc: 'Hurls weighted war-nets rooting & grounding enemy air & ground units!' },
      skill2: { id: 'raider_pack', kind: 'summon_pack', name: 'Summon Riders', icon: '🐺', cost: 48, count: 3, unitType: 'roach', color: '#f59e0b', desc: 'Calls 3 fierce Wolf Riders to flank the enemy base!' }
    }),
    makeHero('orc', {
      id: 'o_chen', name: 'Chen Stormstout', short: 'Chen', icon: '🍺', title: 'Pandaren Brewmaster', role: 'Drunken Brawler', color: '#facc15',
      hp: 555, armor: 4, speed: 164, range: 36, dmg: 36, cd: 0.74, cleave: 48,
      aura: { kind: 'regen', label: 'Fortifying Brew', desc: 'Steadily heals nearby drinking buddies' },
      skill1: { id: 'breath_of_fire', kind: 'line_beam', name: 'Breath of Fire', icon: '🔥', cost: 40, power: 146, radius: 185, color: '#f97316', desc: 'Ignites drunken haze in a scorching cone of Pandaren flames!' },
      skill2: { id: 'storm_earth_fire', kind: 'summon_pack', name: 'Storm, Earth & Fire', icon: '🐼', cost: 56, count: 3, unitType: 'roach', color: '#facc15', desc: 'Splits into 3 elemental Pandaren spirits wreaking havoc!' }
    }),
    makeHero('orc', {
      id: 'o_drekthar', name: "Drek'Thar", short: "Drek'Thar", icon: '🌪️', title: 'Elder Shaman of Frostwolf', role: 'Earth & Storm Sage', color: '#60a5fa',
      hp: 400, armor: 3, speed: 158, range: 210, dmg: 30, cd: 0.76, projKind: 'frost_bolt',
      aura: { kind: 'mana', label: 'Ancestral Call', desc: '+110% Energy regen for nearby casters' },
      skill1: { id: 'earthquake_d', kind: 'frost_storm', name: 'Frostwolf Earthquake', icon: '🌋', cost: 50, power: 162, radius: 165, color: '#60a5fa', desc: 'Shatters terrain & slows every foe inside a raging elemental storm!' },
      skill2: { id: 'ancestral_heal', kind: 'heal_wave', name: 'Ancestral Spirit', icon: '✨', cost: 44, power: 185, radius: 255, color: '#38bdf8', desc: 'Restores health & vigor across the Frostwolf warband!' }
    })
  ],

  // =========================================================================
  // 🌙 WARCRAFT III — NIGHT ELF SENTINELS (15 UNIQUE HEROES)
  // =========================================================================
  nightelf: [
    makeHero('nightelf', {
      id: 'n_illidan', name: 'Illidan Stormrage', short: 'Illidan', icon: '😈', title: 'The Betrayer — Demon Hunter', role: 'Demon Hunter', color: '#4ade80',
      hp: 470, armor: 4, speed: 188, range: 34, dmg: 44, cd: 0.62, cleave: 48,
      aura: { kind: 'lifesteal', label: 'Fel Evasion', desc: 'Nearby allies drain 18% damage dealt as HP' },
      skill1: { id: 'immolation_i', kind: 'nova_dmg', name: 'Immolation Nova', icon: '🔥', cost: 42, power: 150, radius: 148, color: '#4ade80', desc: 'Erupts in emerald fel flame searing every nearby enemy!' },
      skill2: { id: 'metamorphosis_i', kind: 'avatar_titan', name: 'Metamorphosis', icon: '😈', cost: 60, power: 280, dur: 16, color: '#a855f7', desc: 'Unleashes winged Demon Form (+280 HP, chaos damage & massive cleave)!' }
    }),
    makeHero('nightelf', {
      id: 'n_tyrande', name: 'Tyrande Whisperwind', short: 'Tyrande', icon: '🌙', title: 'High Priestess of Elune', role: 'Starlight Marksman', color: '#a78bfa',
      hp: 390, armor: 3, speed: 174, range: 235, dmg: 34, cd: 0.72, projKind: 'star',
      aura: { kind: 'damage', label: 'Trueshot Aura', desc: '+18% Ranged & Attack Damage for all nearby allies' },
      skill1: { id: 'starfall_t', kind: 'orbital_barrage', name: 'Starfall of Elune', icon: '🌠', cost: 54, power: 175, radius: 175, color: '#c084fc', desc: 'Calls celestial silver meteors raining down across enemy armies!' },
      skill2: { id: 'elune_grace', kind: 'heal_wave', name: 'Light of Elune', icon: '🌙', cost: 44, power: 175, radius: 260, color: '#a78bfa', desc: 'Bathes nearby Night Elves in soothing lunar healing light!' }
    }),
    makeHero('nightelf', {
      id: 'n_malfurion', name: 'Malfurion Stormrage', short: 'Malfurion', icon: '🌿', title: 'Archdruid of the Grove', role: 'Nature Archdruid', color: '#22c55e',
      hp: 410, armor: 3, speed: 164, range: 205, dmg: 28, cd: 0.78, projKind: 'plasma',
      aura: { kind: 'regen', label: 'Tranquility Aura', desc: 'Heals all nearby forest allies continuously' },
      skill1: { id: 'entangling_roots', kind: 'gravity_snare', name: 'Entangling Roots', icon: '🌱', cost: 42, power: 138, radius: 155, color: '#22c55e', desc: 'Bursts giant briar roots rooting & crushing enemy troops!' },
      skill2: { id: 'force_of_nature', kind: 'summon_pack', name: 'Force of Nature', icon: '🌳', cost: 48, count: 4, unitType: 'roach', color: '#4ade80', desc: 'Awakens 4 sturdy Treant Guardians directly onto the field!' }
    }),
    makeHero('nightelf', {
      id: 'n_maiev', name: 'Maiev Shadowsong', short: 'Maiev', icon: '🗡️', title: 'Grand Warden', role: 'Blink Assassin', color: '#c084fc',
      hp: 420, armor: 3, speed: 186, range: 36, dmg: 42, cd: 0.64, cleave: 42,
      aura: { kind: 'speed', label: 'Warden’s Hunt', desc: '+18% Move Speed for nearby Sentinels' },
      skill1: { id: 'fan_of_knives', kind: 'nova_dmg', name: 'Fan of Knives', icon: '🗡️', cost: 40, power: 146, radius: 155, color: '#c084fc', desc: 'Hurls razor-sharp umbra daggers slicing every nearby enemy!' },
      skill2: { id: 'blink_strike_m', kind: 'blink_strike', name: 'Shadow Blink', icon: '⚡', cost: 36, power: 148, radius: 100, color: '#a855f7', desc: 'Blinks directly onto target enemy unleashing a lethal vengeance strike!' }
    }),
    makeHero('nightelf', {
      id: 'n_cenarius', name: 'Cenarius', short: 'Cenarius', icon: '🦌', title: 'Demigod of the Forest', role: 'Ancient Demigod', color: '#34d399',
      hp: 560, armor: 5, speed: 168, range: 205, dmg: 35, cd: 0.76, projKind: 'plasma',
      aura: { kind: 'thorns', label: 'Thorns Aura', desc: 'Wraps allies in living thorns reflecting melee damage' },
      skill1: { id: 'tranquility_c', kind: 'holy_resurge', name: 'Grand Tranquility', icon: '🌿', cost: 55, power: 230, radius: 280, color: '#34d399', desc: 'Rains emerald demigod healing across the entire Night Elf army!' },
      skill2: { id: 'wrath_of_forest', kind: 'summon_pack', name: 'Awaken Grove', icon: '🌳', cost: 52, count: 4, unitType: 'roach', color: '#10b981', desc: 'Summons 4 towering Grove Keepers to crush intruders!' }
    }),
    makeHero('nightelf', {
      id: 'n_shandris', name: 'Shandris Feathermoon', short: 'Shandris', icon: '🏹', title: 'General of the Sentinels', role: 'Longbow Sniper', color: '#67e8f9',
      hp: 385, armor: 3, speed: 178, range: 255, dmg: 38, cd: 0.70, projKind: 'star',
      aura: { kind: 'atk_speed', label: 'Sentinel Volley', desc: '+18% Fire Rate for nearby archers' },
      skill1: { id: 'piercing_arrow', kind: 'line_beam', name: 'Moonbeam Arrow', icon: '🏹', cost: 40, power: 152, radius: 225, color: '#67e8f9', desc: 'Fires a blinding lunar arrow piercing every foe in a straight line!' },
      skill2: { id: 'shadowmeld_rush', kind: 'stealth_ambush', name: 'Sentinel Ambush', icon: '🌙', cost: 34, dur: 10, color: '#38bdf8', desc: 'Darts through moonlight at +50% speed with deadly ambush shots!' }
    }),
    makeHero('nightelf', {
      id: 'n_jarod', name: 'Jarod Shadowsong', short: 'Jarod', icon: '🛡️', title: 'Commander of the War of Ancients', role: 'Tactical Vanguard', color: '#818cf8',
      hp: 505, armor: 4, speed: 170, range: 36, dmg: 38, cd: 0.72, cleave: 44,
      aura: { kind: 'armor', label: 'Ancient Defense', desc: '+3 Armor to all nearby Night Elves' },
      skill1: { id: 'sentinel_rally', kind: 'stim_frenzy', name: 'Call of the Ancients', icon: '🎺', cost: 48, radius: 260, dur: 13, color: '#818cf8', desc: 'Inspires nearby warriors (+45% Move & Attack Speed)!' },
      skill2: { id: 'moon_cleave', kind: 'bladestorm_spin', name: 'Moonblade Spin', icon: '🌙', cost: 50, power: 150, radius: 120, color: '#a78bfa', desc: 'Whirls silver sentinel glaives shredding surrounding foes!' }
    }),
    makeHero('nightelf', {
      id: 'n_broll', name: 'Broll Bearmantle', short: 'Broll', icon: '🐻', title: 'Druid of the Claw', role: 'Werebear Tank', color: '#a3e635',
      hp: 590, armor: 5, speed: 162, range: 34, dmg: 40, cd: 0.78, cleave: 56, radius: 20,
      aura: { kind: 'regen', label: 'Ursoc’s Vigor', desc: 'Boosts HP regeneration for nearby allies' },
      skill1: { id: 'bear_roar', kind: 'nova_dmg', name: 'Savage Bear Roar', icon: '🐻', cost: 42, power: 138, radius: 155, color: '#a3e635', desc: 'Crushes enemies with a feral maul shockwave & intimidates foes!' },
      skill2: { id: 'ursoc_avatar', kind: 'avatar_titan', name: 'Avatar of Ursoc', icon: '🐾', cost: 58, power: 295, dur: 16, color: '#4ade80', desc: 'Assumes colossal Dire Bear form (+295 HP & monstrous armor)!' }
    }),
    makeHero('nightelf', {
      id: 'n_fandral', name: 'Fandral Staghelm', short: 'Fandral', icon: '🔥', title: 'Druid of the Flame', role: 'Fire Shapeshifter', color: '#f97316',
      hp: 465, armor: 3, speed: 174, range: 170, dmg: 35, cd: 0.74, splash: 42, projKind: 'fire',
      aura: { kind: 'damage', label: 'Flame Scythe', desc: '+15% Damage to nearby allies' },
      skill1: { id: 'searing_seeds', kind: 'meteor_aoe', name: 'Searing Seeds', icon: '🔥', cost: 46, power: 162, radius: 145, color: '#f97316', desc: 'Ignites burning fireland seeds exploding across enemy formations!' },
      skill2: { id: 'firecat_pounce', kind: 'blink_strike', name: 'Firecat Leap', icon: '🐆', cost: 40, power: 146, radius: 105, color: '#fb923c', desc: 'Pounces in blazing flame-panther form scorching targets on landing!' }
    }),
    makeHero('nightelf', {
      id: 'n_naisha', name: 'Naisha', short: 'Naisha', icon: '🌙', title: 'Huntress Lieutenant', role: 'Bouncing Glaive Striker', color: '#e879f9',
      hp: 435, armor: 3, speed: 184, range: 165, dmg: 34, cd: 0.70, bounces: 3, projKind: 'glaive',
      aura: { kind: 'speed', label: 'Nightsaber Stride', desc: '+20% Move Speed for nearby units' },
      skill1: { id: 'glaive_ricochet', kind: 'chain_lightning', name: 'Triple Moon Glaive', icon: '🌙', cost: 40, power: 146, radius: 195, color: '#e879f9', desc: 'Hurls a razor moon-glaive ricocheting across 5 enemy targets!' },
      skill2: { id: 'owl_frenzy', kind: 'stim_frenzy', name: 'Huntress Sprint', icon: '🦉', cost: 45, radius: 235, dur: 12, color: '#c084fc', desc: 'Hastens nearby huntresses (+45% Move & Attack Speed)!' }
    }),
    makeHero('nightelf', {
      id: 'n_remulos', name: 'Keeper Remulos', short: 'Remulos', icon: '🍃', title: 'Son of Cenarius', role: 'Emerald Dream Mystic', color: '#4ade80',
      hp: 430, armor: 3, speed: 166, range: 205, dmg: 27, cd: 0.78, projKind: 'plasma',
      aura: { kind: 'mana', label: 'Emerald Dream', desc: '+110% Energy regen for all allies' },
      skill1: { id: 'dream_mend', kind: 'heal_wave', name: 'Emerald Rejuvenation', icon: '💚', cost: 42, power: 185, radius: 260, color: '#4ade80', desc: 'Channel Emerald Dream energy restoring huge HP to allies!' },
      skill2: { id: 'slumber_snare', kind: 'time_warp', name: 'Dream Slumber', icon: '💤', cost: 50, power: 108, radius: 175, color: '#22c55e', desc: 'Lulls enemy armies into dreamy sluggishness!' }
    }),
    makeHero('nightelf', {
      id: 'n_lunara', name: 'Lunara', short: 'Lunara', icon: '🦌', title: 'First Daughter of Cenarius', role: 'Venom Dryad', color: '#a3e635',
      hp: 370, armor: 2, speed: 192, range: 215, dmg: 31, cd: 0.68, projKind: 'spear',
      aura: { kind: 'speed', label: 'Dryad’s Swiftness', desc: '+20% Move Speed to nearby allies' },
      skill1: { id: 'noxious_blossom', kind: 'acid_plague', name: 'Noxious Blossom', icon: '🌸', cost: 40, power: 142, radius: 145, color: '#a3e635', desc: 'Detonates toxic pollen poisoning & slowing enemies in range!' },
      skill2: { id: 'thornwood_vine', kind: 'line_beam', name: 'Thornwood Vine', icon: '🌿', cost: 42, power: 148, radius: 220, color: '#4ade80', desc: 'Sends a piercing emerald vine lance through enemy ranks!' }
    }),
    makeHero('nightelf', {
      id: 'n_xavius', name: 'Xavius', short: 'Xavius', icon: '👁️', title: 'Nightmare Lord', role: 'Corruption Mage', color: '#f43f5e',
      hp: 425, armor: 3, speed: 162, range: 210, dmg: 34, cd: 0.76, projKind: 'plasma',
      aura: { kind: 'lifesteal', label: 'Emerald Nightmare', desc: 'Allies drain lifeforce from corrupted foes' },
      skill1: { id: 'nightmare_shatter', kind: 'mind_shatter', name: 'Nightmare Bolt', icon: '🩸', cost: 44, power: 158, radius: 140, color: '#f43f5e', desc: 'Blasts crimson nightmare corruption shattering enemy squads!' },
      skill2: { id: 'rift_of_aln', kind: 'meteor_aoe', name: 'Rift of Aln', icon: '🌑', cost: 54, power: 170, radius: 155, color: '#e11d48', desc: 'Tears open a nightmare void crater obliterating enemies!' }
    }),
    makeHero('nightelf', {
      id: 'n_kurtalos', name: "Kur'talos Ravencrest", short: 'Ravencrest', icon: '⚔️', title: 'Lord of Black Rook', role: 'Ancient Swordmaster', color: '#60a5fa',
      hp: 525, armor: 5, speed: 166, range: 36, dmg: 40, cd: 0.72, cleave: 50,
      aura: { kind: 'armor', label: 'Black Rook Bastion', desc: '+3 Armor to nearby allies' },
      skill1: { id: 'moon_guard_wave', kind: 'line_beam', name: 'Ravencrest Slash', icon: '⚔️', cost: 42, power: 152, radius: 190, color: '#60a5fa', desc: 'Unleashes an ancient sword wave slicing enemy frontlines!' },
      skill2: { id: 'moon_guard_shield', kind: 'shield_dome', name: 'Rook’s Aegis', icon: '🛡️', cost: 48, power: 185, radius: 245, color: '#93c5fd', desc: 'Fortifies nearby warriors with ancient enchanted shields!' }
    }),
    makeHero('nightelf', {
      id: 'n_cordana', name: 'Warden Cordana', short: 'Cordana', icon: '🦇', title: 'Shadow-Orb Warden', role: 'Flying Shadow Hunter', color: '#8b5cf6',
      hp: 420, armor: 3, speed: 184, range: 175, dmg: 33, cd: 0.70, flying: true, bounces: 2, projKind: 'glaive',
      aura: { kind: 'atk_speed', label: 'Vault Vigilance', desc: '+18% Attack Speed & wide truesight vision' },
      skill1: { id: 'creeping_doom', kind: 'nova_dmg', name: 'Shadow Chakram', icon: '🌀', cost: 44, power: 152, radius: 155, color: '#8b5cf6', desc: 'Hurls orbiting shadow glaives cutting down surrounding enemies!' },
      skill2: { id: 'avatar_vengeance', kind: 'summon_pack', name: 'Spirits of Vengeance', icon: '👻', cost: 52, count: 3, unitType: 'mutalisk', color: '#a855f7', desc: 'Summons 3 flying Spirits of Vengeance to hunt down foes!' }
    })
  ],

  // =========================================================================
  // 💀 WARCRAFT III — UNDEAD SCOURGE (15 UNIQUE HEROES)
  // =========================================================================
  undead: [
    makeHero('undead', {
      id: 'u_lich_king', name: 'Arthas (Lich King)', short: 'Lich King', icon: '👑', title: 'Lord of the Scourge', role: 'Death Knight Sovereign', color: '#38bdf8',
      hp: 560, armor: 5, speed: 168, range: 36, dmg: 44, cd: 0.72, cleave: 52,
      aura: { kind: 'speed', label: 'Unholy Aura', desc: '+20% Move Speed & rapid regen for nearby Scourge!' },
      skill1: { id: 'death_coil_lk', kind: 'vampiric_drain', name: 'Death Coil', icon: '💀', cost: 38, power: 155, radius: 135, color: '#4ade80', desc: 'Hurls a green bolt of unholy death blasting foes & healing Arthas!' },
      skill2: { id: 'army_of_dead', kind: 'summon_pack', name: 'Animate Dead', icon: '☠️', cost: 54, count: 5, unitType: 'zergling', color: '#38bdf8', desc: 'Raises 5 relentless Scourge Ghouls directly from the frozen earth!' }
    }),
    makeHero('undead', {
      id: 'u_kelthuzad', name: "Kel'Thuzad", short: "Kel'Thuzad", icon: '❄️', title: 'Archlich of Naxxramas', role: 'Frost Nuke Lich', color: '#67e8f9',
      hp: 355, armor: 2, speed: 156, range: 220, dmg: 33, cd: 0.76, projKind: 'frost_bolt',
      aura: { kind: 'mana', label: 'Dark Ritual', desc: '+110% Energy regen for nearby Scourge casters' },
      skill1: { id: 'frost_nova_kt', kind: 'frost_storm', name: 'Frost Nova', icon: '❄️', cost: 44, power: 166, radius: 145, color: '#67e8f9', desc: 'Blasts target area with shattering glacial ice freezing enemies!' },
      skill2: { id: 'death_and_decay', kind: 'acid_plague', name: 'Death and Decay', icon: '☠️', cost: 58, power: 178, radius: 165, color: '#22d3ee', desc: 'Corrodes all enemy units & structures inside a necrotic vortex!' }
    }),
    makeHero('undead', {
      id: 'u_sylvanas', name: 'Sylvanas', short: 'Sylvanas', icon: '🏹', title: 'Banshee Queen', role: 'Dark Ranger', color: '#a855f7',
      hp: 380, armor: 2, speed: 180, range: 245, dmg: 38, cd: 0.68, projKind: 'plasma',
      aura: { kind: 'atk_speed', label: 'Banshee Wail', desc: '+18% Fire Rate to nearby Undead' },
      skill1: { id: 'black_arrow', kind: 'line_beam', name: 'Withering Arrow', icon: '🏹', cost: 40, power: 155, radius: 220, color: '#a855f7', desc: 'Fires a screaming dark arrow piercing & silencing enemy ranks!' },
      skill2: { id: 'banshee_haunt', kind: 'stealth_ambush', name: 'Haunting Wave', icon: '👻', cost: 36, dur: 10, color: '#c084fc', desc: 'Turns into a banshee wraith (+50% speed & lethal shadow shots)!' }
    }),
    makeHero('undead', {
      id: 'u_anubarak', name: "Anub'arak", short: "Anub'arak", icon: '🪲', title: 'Traitor King Crypt Lord', role: 'Spiked Scarab Tank', color: '#22d3ee',
      hp: 620, armor: 5, speed: 154, range: 36, dmg: 40, cd: 0.80, cleave: 52, radius: 21,
      aura: { kind: 'thorns', label: 'Spiked Carapace', desc: '+3 Armor & reflects melee damage back!' },
      skill1: { id: 'impale_a', kind: 'line_beam', name: 'Impale Spikes', icon: '🌵', cost: 42, power: 148, radius: 200, color: '#22d3ee', desc: 'Erupts subterranean bone spikes launching & crushing a line of foes!' },
      skill2: { id: 'locust_swarm', kind: 'vampiric_drain', name: 'Locust Swarm', icon: '🦟', cost: 55, power: 175, radius: 175, color: '#4ade80', desc: 'Releases ravenous locusts devouring enemies & healing Anub’arak!' }
    }),
    makeHero('undead', {
      id: 'u_malganis', name: 'Mal’Ganis', short: "Mal'Ganis", icon: '🦇', title: 'Nathrezim Dreadlord', role: 'Vampiric Dreadlord', color: '#f43f5e',
      hp: 515, armor: 4, speed: 170, range: 36, dmg: 39, cd: 0.72, cleave: 46,
      aura: { kind: 'lifesteal', label: 'Vampiric Aura', desc: 'Nearby allies heal 20% of all melee & ranged damage!' },
      skill1: { id: 'carrion_swarm', kind: 'line_beam', name: 'Carrion Swarm', icon: '🦇', cost: 42, power: 152, radius: 205, color: '#f43f5e', desc: 'Sends a screeching horde of vampire bats tearing through foes!' },
      skill2: { id: 'dark_conversion', kind: 'vampiric_drain', name: 'Dark Conversion', icon: '🩸', cost: 52, power: 168, radius: 145, color: '#e11d48', desc: 'Drains massive health from enemy ranks into Mal’Ganis!' }
    }),
    makeHero('undead', {
      id: 'u_varimathras', name: 'Varimathras', short: 'Varimathras', icon: '😈', title: 'Lord of Shadow Torment', role: 'Dreadlord Caster', color: '#c084fc',
      hp: 485, armor: 4, speed: 164, range: 175, dmg: 33, cd: 0.76, projKind: 'plasma',
      aura: { kind: 'damage', label: 'Shadow Torment', desc: '+15% Damage to nearby Scourge' },
      skill1: { id: 'rain_of_fire_v', kind: 'meteor_aoe', name: 'Inferno Call', icon: '☄️', cost: 50, power: 168, radius: 150, color: '#c084fc', desc: 'Calls a flaming Doom Meteor shattering enemy formations!' },
      skill2: { id: 'sleep_wave', kind: 'time_warp', name: 'Dread Sleep', icon: '💤', cost: 46, power: 105, radius: 175, color: '#a855f7', desc: 'Puts enemy squads into a terrifying slow-motion stupor!' }
    }),
    makeHero('undead', {
      id: 'u_tichondrius', name: 'Tichondrius', short: 'Tichondrius', icon: '🔥', title: 'The Darkener', role: 'Legion Arch-Dreadlord', color: '#4ade80',
      hp: 530, armor: 4, speed: 168, range: 180, dmg: 36, cd: 0.74, splash: 42, projKind: 'acid',
      aura: { kind: 'lifesteal', label: 'Darkener Aura', desc: 'Massive vampiric drain for nearby allies' },
      skill1: { id: 'fel_carrion', kind: 'acid_plague', name: 'Fel Plague Swarm', icon: '☣️', cost: 46, power: 156, radius: 155, color: '#4ade80', desc: 'Unleashes corrosive Burning Legion bats melting armor!' },
      skill2: { id: 'finger_of_death', kind: 'chain_lightning', name: 'Finger of Death', icon: '⚡', cost: 56, power: 178, radius: 205, color: '#22c55e', desc: 'Blasts demonic crimson lightning chaining across 5 foes!' }
    }),
    makeHero('undead', {
      id: 'u_rivendare', name: 'Baron Rivendare', short: 'Rivendare', icon: '🐎', title: 'Deathcharger Knight', role: 'Unholy Cavalry', color: '#4ade80',
      hp: 520, armor: 4, speed: 184, range: 36, dmg: 40, cd: 0.70, cleave: 46,
      aura: { kind: 'speed', label: 'Deathcharger Haste', desc: '+22% Move Speed for nearby Scourge!' },
      skill1: { id: 'death_charge', kind: 'blink_strike', name: 'Unholy Charge', icon: '🐎', cost: 38, power: 146, radius: 105, color: '#4ade80', desc: 'Gallops straight through enemy lines cleaving with a runeblade!' },
      skill2: { id: 'raise_horsemen', kind: 'summon_pack', name: 'Raise Skeletons', icon: '💀', cost: 46, count: 5, unitType: 'zergling', color: '#86efac', desc: 'Raises 5 skeletal shock-warriors to swarm the enemy!' }
    }),
    makeHero('undead', {
      id: 'u_putricide', name: 'Prof. Putricide', short: 'Putricide', icon: '🧪', title: 'Plagueworks Alchemist', role: 'Blight Bomber', color: '#84cc16',
      hp: 395, armor: 2, speed: 156, range: 200, dmg: 30, cd: 0.76, splash: 50, projKind: 'acid',
      aura: { kind: 'regen', label: 'Mutated Slime', desc: 'Regenerates nearby Undead abominations' },
      skill1: { id: 'choking_gas', kind: 'acid_plague', name: 'Choking Gas Bomb', icon: '☣️', cost: 42, power: 152, radius: 150, color: '#84cc16', desc: 'Hurls volatile plague flasks melting & slowing enemy clumps!' },
      skill2: { id: 'ooze_spawn', kind: 'summon_pack', name: 'Unleash Oozes', icon: '🟢', cost: 48, count: 4, unitType: 'baneling', color: '#a3e635', desc: 'Releases 4 explosive Volatile Oozes charging into enemy ranks!' }
    }),
    makeHero('undead', {
      id: 'u_patchwerk', name: 'Patchwerk', short: 'Patchwerk', icon: '🥩', title: 'Avatar of War Abomination', role: 'Colossal Meat-Shield', color: '#fb923c',
      hp: 680, armor: 5, speed: 146, range: 38, dmg: 46, cd: 0.84, cleave: 68, radius: 22,
      aura: { kind: 'thorns', label: 'Disease Cloud', desc: 'Plagues all nearby melee attackers' },
      skill1: { id: 'hateful_strike', kind: 'nova_dmg', name: 'Hateful Cleave', icon: '🪓', cost: 42, power: 152, radius: 145, color: '#fb923c', desc: 'Hacks wildly in a massive circle dealing brutal AoE damage!' },
      skill2: { id: 'playtime_frenzy', kind: 'avatar_titan', name: 'Patchwerk Wants Play!', icon: '💀', cost: 60, power: 320, dur: 16, color: '#f97316', desc: 'Enrages into an unstoppable titan (+320 HP & monstrous cleaves)!' }
    }),
    makeHero('undead', {
      id: 'u_sindragosa', name: 'Sindragosa', short: 'Sindragosa', icon: '🐉', title: 'Queen of the Frostbrood', role: 'Flying Frost Wyrm Boss', color: '#38bdf8',
      hp: 580, armor: 4, speed: 156, range: 215, dmg: 38, cd: 0.82, flying: true, splash: 62, radius: 22, projKind: 'frost_bolt',
      aura: { kind: 'armor', label: 'Frozen Aura', desc: '+3 Armor & icy resilience for nearby Scourge' },
      skill1: { id: 'frost_breath', kind: 'frost_storm', name: 'Glacial Breath', icon: '❄️', cost: 48, power: 172, radius: 165, color: '#38bdf8', desc: 'Exhales an absolute-zero frost storm freezing enemy armies!' },
      skill2: { id: 'blistering_cold', kind: 'nova_dmg', name: 'Blistering Cold', icon: '🧊', cost: 54, power: 164, radius: 175, color: '#67e8f9', desc: 'Detonates a ring of piercing frost around Sindragosa!' }
    }),
    makeHero('undead', {
      id: 'u_deathwhisper', name: 'Lady Deathwhisper', short: 'Deathwhisper', icon: '🔮', title: 'Cult of the Damned Oracle', role: 'Mana Shield Necromancer', color: '#818cf8',
      hp: 310, shield: 230, armor: 2, speed: 156, range: 215, dmg: 29, cd: 0.76, projKind: 'frost_bolt',
      aura: { kind: 'mana', label: 'Cult Devotion', desc: '+110% Energy regen for nearby casters' },
      skill1: { id: 'mana_barrier', kind: 'shield_dome', name: 'Necrotic Mana Barrier', icon: '🛡️', cost: 46, power: 195, radius: 250, color: '#818cf8', desc: 'Wraps nearby Scourge in thick dark-arcane protective shields!' },
      skill2: { id: 'cult_fanatics', kind: 'summon_pack', name: 'Summon Fanatics', icon: '💀', cost: 48, count: 4, unitType: 'roach', color: '#a855f7', desc: 'Summons 4 Cult Adherents to barrage the enemy!' }
    }),
    makeHero('undead', {
      id: 'u_mograine', name: 'Darion Mograine', short: 'Mograine', icon: '⚔️', title: 'Highlord of the Ebon Blade', role: 'Runeblade Duelist', color: '#f43f5e',
      hp: 530, armor: 4, speed: 172, range: 36, dmg: 43, cd: 0.68, cleave: 48,
      aura: { kind: 'damage', label: 'Ebon Might', desc: '+18% Damage to all nearby Death Knights & troops' },
      skill1: { id: 'corrupted_ash', kind: 'line_beam', name: 'Corrupted Wave', icon: '🔴', cost: 42, power: 158, radius: 195, color: '#f43f5e', desc: 'Slashes a crimson runeblade wave shattering enemy lines!' },
      skill2: { id: 'ebon_frenzy', kind: 'stim_frenzy', name: 'Unholy Frenzy', icon: '🔥', cost: 48, radius: 255, dur: 13, color: '#fb7185', desc: 'Frenzies nearby Scourge (+45% Move & Attack Speed)!' }
    }),
    makeHero('undead', {
      id: 'u_thassarian', name: 'Thassarian', short: 'Thassarian', icon: '❄️', title: 'Frost Death Knight', role: 'Dual-Wield Frost Knight', color: '#60a5fa',
      hp: 495, armor: 4, speed: 170, range: 34, dmg: 40, cd: 0.66, cleave: 42,
      aura: { kind: 'atk_speed', label: 'Icy Talons', desc: '+18% Attack Speed for nearby allies' },
      skill1: { id: 'howling_blast', kind: 'frost_storm', name: 'Howling Blast', icon: '🌨️', cost: 42, power: 152, radius: 145, color: '#60a5fa', desc: 'Blasts frigid northern wind freezing & damaging target cluster!' },
      skill2: { id: 'pillar_of_frost', kind: 'avatar_titan', name: 'Pillar of Frost', icon: '🧊', cost: 56, power: 265, dur: 15, color: '#38bdf8', desc: 'Encases Thassarian in unbreakable frost (+265 HP & frost cleave)!' }
    }),
    makeHero('undead', {
      id: 'u_sapphiron', name: 'Sapphiron', short: 'Sapphiron', icon: '🧊', title: 'Naxxramas Frost Guardian', role: 'Flying Ice Dragon', color: '#67e8f9',
      hp: 560, armor: 4, speed: 162, range: 210, dmg: 36, cd: 0.78, flying: true, splash: 56, radius: 21, projKind: 'frost_bolt',
      aura: { kind: 'regen', label: 'Blight Frost', desc: 'Chills foes & regenerates nearby Scourge' },
      skill1: { id: 'frost_bomb', kind: 'meteor_aoe', name: 'Glacial Frost Bomb', icon: '☄️', cost: 50, power: 174, radius: 160, color: '#67e8f9', desc: 'Drops a massive Naxxramas Ice Meteor freezing everything below!' },
      skill2: { id: 'chill_blizzard', kind: 'frost_storm', name: 'Naxxramas Blizzard', icon: '❄️', cost: 48, power: 158, radius: 165, color: '#38bdf8', desc: 'Blankets target battlefield in razor sleet & freezing winds!' }
    })
  ]
};

export const RTS_ALTAR_NAMES = {
  zerg:     { name: 'Brood Hero Shrine',     short: 'Shrine',   icon: '👑', desc: 'Summons & Revives 15 legendary Zerg Heroes (Kerrigan, Zagara, Abathur, Dehaka & more — Lv 1–10 XP!).' },
  terran:   { name: 'Dominion Hero Command', short: 'HeroCmd',  icon: '🎖️', desc: 'Deploys & Revives 15 legendary Terran Heroes (Raynor, Nova, Tychus, Swann & more — Lv 1–10 XP!).' },
  protoss:  { name: 'Templar Hero Conclave', short: 'Conclave', icon: '💠', desc: 'Warps & Revives 15 legendary Protoss Heroes (Artanis, Zeratul, Tassadar, Alarak & more — Lv 1–10 XP!).' },
  human:    { name: 'Altar of Kings',        short: 'Altar',    icon: '👑', desc: 'Summons & Revives 15 legendary Human Heroes (Arthas, Jaina, Muradin, Uther & more — Lv 1–10 XP!).' },
  orc:      { name: 'Altar of Storms',       short: 'Altar',    icon: '⚡', desc: 'Summons & Revives 15 legendary Orc Heroes (Thrall, Grommash, Cairne, Rexxar & more — Lv 1–10 XP!).' },
  nightelf: { name: 'Altar of Elders',       short: 'Altar',    icon: '🌙', desc: 'Summons & Revives 15 legendary Night Elf Heroes (Illidan, Tyrande, Malfurion, Maiev & more — Lv 1–10 XP!).' },
  undead:   { name: 'Altar of Darkness',     short: 'Altar',    icon: '💀', desc: 'Summons & Revives 15 legendary Undead Heroes (Lich King, Kel’Thuzad, Sylvanas, Anub’arak & more — Lv 1–10 XP!).' }
};

export const ALL_RTS_HEROES = Object.values(RTS_HEROES_BY_RACE).flat();
const RTS_HERO_BY_ID = new Map(ALL_RTS_HEROES.map((h) => [h.id, h]));

export function getRtsHeroesForRace(raceId) {
  return RTS_HEROES_BY_RACE[raceId] || RTS_HEROES_BY_RACE.zerg;
}

export function getRtsHeroDef(heroId) {
  return RTS_HERO_BY_ID.get(heroId) || null;
}

export function isRtsCustomHeroId(unitType) {
  return RTS_HERO_BY_ID.has(unitType);
}

export function pickRandomRtsHeroSquad(raceId, count = 3) {
  const pool = [...getRtsHeroesForRace(raceId)];
  const out = [];
  while (out.length < count && pool.length) {
    const idx = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(idx, 1)[0].id);
  }
  return out;
}
