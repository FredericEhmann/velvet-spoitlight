// Velvet & Spotlight — 🎒 Scoped Inventory & Ownership Rules Catalog
// Cleanly separates:
//   1. PLAYER-BOUND items (personal keepsakes & playstyle charms that follow YOU across character switches!)
//   2. CHARACTER-BOUND items (wardrobe, stage props & instruments that belong to that specific character!)
//   3. SHARED STUDIO-BOUND assets (cash, venues, franchises — preserved smoothly across Solo <-> Playing Together!)

export const OWNERSHIP_ARCHITECTURE_RULES = [
  {
    scope: 'player',
    icon: '👤',
    title: 'Player-Bound (Follows YOU Always)',
    color: '#f0b85b',
    items: [
      'Personal Per-Discipline Elo MMR & Player Highscores (Solo vs. Together splits)',
      'Personal Mastery Ladder & Pro/Grandmaster Medals',
      'Personal Keepsake Bag & Playstyle Charms (stay equipped if you switch characters!)',
      'Personal Dating Preferences, Auto-Sim Comfort Mode & Golden Turn Tokens'
    ]
  },
  {
    scope: 'character',
    icon: '🎭',
    title: 'Character-Bound (Stays With the Artist)',
    color: '#ff7eb6',
    items: [
      'Artistic Stats (Vocals, Acting, Dance, Presence) & 6 Lived Craft Levels',
      'Character Wardrobe, Microphones & Stage Props (stay on that character even if P2 plays them!)',
      'Fatigue, Morale, Fame, Personality Dynamics & Character Discipline Records'
    ]
  },
  {
    scope: 'combo',
    icon: '🤝',
    title: 'Player × Character Combo-Bound',
    color: '#38d399',
    items: [
      'Combo Highscores per Discipline (e.g. "You as Elena" vs. "You as Sora" vs. "Wife as Elena")',
      'Role Affinity Level (Lv.1 → Lv.5 Signature Synergy bonus for YOUR mastery of that character!)',
      'Individual Relationship Bonds (P1 has separate bonds from P2 with every cast star!)'
    ]
  },
  {
    scope: 'studio',
    icon: '🏢',
    title: 'Shared Studio & World-Bound',
    color: '#a78bfa',
    items: [
      'Studio Cash, Venue Tier, Reputation, Active Musical & Empire Franchises',
      'Conscience & Legal Heat Ledger + Scheduled Future Consequences',
      'Preserved losslessly when toggling between 🎮 Playing Solo and 👥 Playing Together!'
    ]
  }
];

// 👤 PLAYER-BOUND ITEMS (Follow the Player even when switching Characters or Solo <-> Together!)
export const PLAYER_GEAR_CATALOG = [
  {
    id: 'p_golden_metronome',
    scope: 'player',
    icon: '⏱️',
    name: 'Golden Pocket Metronome',
    price: 380,
    discipline: 'all',
    bonusPct: 4,
    desc: 'Player-Bound Charm: +4% Minigame Score & Mastery efficiency across ALL characters you play!'
  },
  {
    id: 'p_velvet_headset',
    scope: 'player',
    icon: '🎧',
    name: 'Executive Producer Headset',
    price: 460,
    discipline: 'karaoke',
    bonusPct: 8,
    desc: 'Player-Bound Gear: +8% Karaoke, Casting & Live Event reward payout whenever YOU act!'
  },
  {
    id: 'p_spire_coin',
    scope: 'player',
    icon: '🪙',
    name: 'Lucky Spire Sovereign Coin',
    price: 520,
    discipline: 'velvet_spire',
    bonusPct: 6,
    desc: 'Player-Bound Keepsake: +6% Mastery & Cash bonus on Velvet Spire & Story Arcade runs!'
  },
  {
    id: 'p_silk_compass',
    scope: 'player',
    icon: '🧭',
    name: 'Velvet Empathy Compass',
    price: 420,
    discipline: 'social',
    bonusPct: 7,
    desc: 'Player-Bound Keepsake: +7% Chemistry, Trust & Velvet Grace on Everyday Dynamics & Kinks!'
  }
];

// 🎭 CHARACTER-BOUND WARDROBE & PROPS (Stay on THAT specific character no matter who plays them!)
export const CHARACTER_GEAR_CATALOG = [
  {
    id: 'c_velvet_gown_suit',
    scope: 'character',
    icon: '👗',
    name: 'Bespoke Crimson Velvet Couture',
    price: 450,
    statBonus: { stagePresence: 3 },
    bonusPct: 5,
    desc: 'Character-Bound Wardrobe: +3 Stage Presence & +5% Stage/Romance bonus whenever this character performs!'
  },
  {
    id: 'c_vintage_condenser',
    scope: 'character',
    icon: '🎙️',
    name: 'Gold-Plated Vintage Condenser Mic',
    price: 480,
    statBonus: { vocals: 4 },
    bonusPct: 6,
    desc: 'Character-Bound Instrument: +4 Vocals & +6% Karaoke/Musical bonus bound permanently to this artist!'
  },
  {
    id: 'c_graphite_racket',
    scope: 'character',
    icon: '🎾',
    name: 'Sky-Club Carbon Doubles Racket',
    price: 360,
    statBonus: { dance: 3 },
    bonusPct: 6,
    desc: 'Character-Bound Prop: +3 Movement & +6% Arcade Tennis/Tetris/Jewels precision for this character!'
  },
  {
    id: 'c_satin_ribbon_kit',
    scope: 'character',
    icon: '🎀',
    name: 'Artisan Kyoto Silk & Candle Case',
    price: 440,
    statBonus: { acting: 3 },
    bonusPct: 7,
    desc: 'Character-Bound Kit: +3 Acting & +7% Everyday D/s & Velvet Kink bonus when playing with/as this star!'
  }
];

export function getSignatureItemForChar(charDef) {
  if (!charDef) return null;
  if (charDef.id === 'freder') {
    return {
      id: 'sig_freder',
      scope: 'character',
      signature: true,
      icon: '🎮',
      name: 'Golden Showrunner Mic & Xbox Crown',
      desc: 'Freder Seric’s signature keepsake — boosts Co-Op Arenas, Karaoke Boss runs & Studio Empire leadership (+5%)!',
      bonusPct: 5
    };
  }
  if (charDef.id === 'graxdre') {
    return {
      id: 'sig_graxdre',
      scope: 'character',
      signature: true,
      icon: '🩺💖',
      name: 'Iloilo Starlight Stethoscope & Angel Mic',
      desc: 'GraxDRE’s signature keepsake — boosts Gospel Vocals, Nurse Care, Cute Co-Op Games & Team Harmony (+5%)!',
      bonusPct: 5
    };
  }
  const first = (charDef.name || 'Artist').split(' ')[0];
  return {
    id: `sig_${charDef.id}`,
    scope: 'character',
    signature: true,
    icon: '✦',
    name: `${first}'s Signature Keepsake`,
    desc: `Unique character-bound signature item (${charDef.role || 'Performer'}) — always stays with ${first}.`,
    bonusPct: 2
  };
}

export function getPlayerGearDef(id) {
  return PLAYER_GEAR_CATALOG.find((x) => x.id === id) || null;
}

export function getCharGearDef(id) {
  return CHARACTER_GEAR_CATALOG.find((x) => x.id === id) || null;
}
