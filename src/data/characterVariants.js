// Velvet & Spotlight — 🧬 Basic Character Stat Variants (Save-Game & Save-Slot Templates)
// Provides clean, loosely modeled starting stat archetypes that players commonly want
// as a basis when starting a Save-Game, creating a new World, seeding a Character Save-Slot,
// or designing a Custom Character — with a strong Balanced All-Rounder default!

import { CHARACTERS } from './characters.js';

export const DEFAULT_CHARACTER_VARIANT_ID = 'balanced_default';

export const CHARACTER_STAT_VARIANTS = [
  {
    id: 'balanced_default',
    icon: '⭐',
    label: 'Balanced All-Rounder',
    badge: 'Recommended Default',
    isDefault: true,
    desc: 'Well-rounded studio performer basis — strong across karaoke, casting, dates & management with no weak links.',
    stats: { vocals: 76, acting: 76, stagePresence: 78, dance: 74, reliability: 82 },
    morale: 84,
    fatigue: 0,
    fame: 25,
    starterBond: { trust: 16, chemistry: 16 },
    starterXp: { karaoke: 25, casting: 25 }
  },
  {
    id: 'vocal_headliner',
    icon: '🎤',
    label: 'Vocal & Stage Headliner',
    badge: 'Stage & Music',
    desc: 'High vocals & electric stage presence — ideal basis for Karaoke Nights, Broadway Musicals & Headline Tours.',
    stats: { vocals: 91, acting: 72, stagePresence: 88, dance: 66, reliability: 74 },
    morale: 82,
    fatigue: 0,
    fame: 36,
    starterBond: { trust: 14, chemistry: 18 },
    starterXp: { karaoke: 65, musical: 40 }
  },
  {
    id: 'method_actor',
    icon: '🎭',
    label: 'Method Actor & Lead',
    badge: 'Casting & Drama',
    desc: 'Peak dramatic acting & iron reliability — built for Casting Briefs, Prestige Events & intense story arcs.',
    stats: { vocals: 68, acting: 92, stagePresence: 80, dance: 64, reliability: 86 },
    morale: 80,
    fatigue: 0,
    fame: 30,
    starterBond: { trust: 20, chemistry: 14 },
    starterXp: { casting: 65, event: 40 }
  },
  {
    id: 'athletic_showstopper',
    icon: '💃',
    label: 'Athletic Showstopper',
    badge: 'Dance · Arcade · MyGM',
    desc: 'Explosive choreography, stamina & ring presence — thrives in Wrestling/MyGM, Dance Shows & Story Co-Op Arcade.',
    stats: { vocals: 68, acting: 70, stagePresence: 86, dance: 92, reliability: 76 },
    morale: 88,
    fatigue: 0,
    fame: 32,
    starterBond: { trust: 15, chemistry: 18 },
    starterXp: { wrestling: 60, arcade: 50 }
  },
  {
    id: 'empire_mastermind',
    icon: '👑',
    label: 'Producer Mastermind',
    badge: 'Empire & Strategy',
    desc: 'Elite reliability & executive poise — tailored for Wrestling Leagues, Esports Clubs, Indie Games & Conscience Ops.',
    stats: { vocals: 70, acting: 82, stagePresence: 84, dance: 62, reliability: 93 },
    morale: 84,
    fatigue: 0,
    fame: 38,
    starterBond: { trust: 22, chemistry: 12 },
    starterXp: { mygm: 60, esports: 50 }
  },
  {
    id: 'velvet_charmer',
    icon: '❤️',
    label: 'Velvet Social Magnet',
    badge: 'Romance & Court',
    desc: 'Irresistible magnetism & warm starter rapport — built for Dating, Velvet Court (Harem), Everyday Dynamics & Kink Play.',
    stats: { vocals: 78, acting: 78, stagePresence: 89, dance: 74, reliability: 74 },
    morale: 86,
    fatigue: 0,
    fame: 34,
    starterBond: { trust: 24, chemistry: 28 },
    starterXp: { romance: 65, kink: 45 }
  },
  {
    id: 'underdog_rookie',
    icon: '🌱',
    label: 'Underdog Rookie',
    badge: 'Pure Grind',
    isUnderdog: true,
    desc: 'Clean zero-to-hero basis — start lean with fresh bonds & high morale, earning every stat point through live play.',
    stats: { vocals: 60, acting: 60, stagePresence: 62, dance: 60, reliability: 66 },
    morale: 92,
    fatigue: 0,
    fame: 10,
    starterBond: { trust: 10, chemistry: 10 },
    starterXp: {}
  }
];

export function getCharacterVariantDef(variantId) {
  return (
    CHARACTER_STAT_VARIANTS.find((v) => v.id === variantId) ||
    CHARACTER_STAT_VARIANTS.find((v) => v.id === DEFAULT_CHARACTER_VARIANT_ID) ||
    CHARACTER_STAT_VARIANTS[0]
  );
}

// Blend a character's signature natural flair (30%) with a chosen Basic Variant (70%) when seeding an entire new savegame,
// OR apply the exact clean Variant basis (100%) when resetting an individual character Save-Slot!
export function buildVariantStatsForChar(charId, variantId = DEFAULT_CHARACTER_VARIANT_ID, { blendWithIdentity = false } = {}) {
  const variant = getCharacterVariantDef(variantId);
  const def = CHARACTERS.find((c) => c.id === charId);
  const vStats = variant.stats;
  if (!blendWithIdentity || !def?.baseStats) {
    return { ...vStats };
  }
  const b = def.baseStats;
  const clamp = (n) => Math.max(45, Math.min(98, Math.round(n)));
  return {
    vocals: clamp(vStats.vocals * 0.72 + (b.vocals ?? 70) * 0.28),
    acting: clamp(vStats.acting * 0.72 + (b.acting ?? 70) * 0.28),
    stagePresence: clamp(vStats.stagePresence * 0.72 + (b.stagePresence ?? 70) * 0.28),
    dance: clamp(vStats.dance * 0.72 + (b.dance ?? 70) * 0.28),
    reliability: clamp(vStats.reliability * 0.72 + (b.reliability ?? 75) * 0.28)
  };
}

// Apply a Basic Character Stat Variant across a newly created Save-Game / World!
export function applyStarterVariantToNewSave(state, variantId = DEFAULT_CHARACTER_VARIANT_ID) {
  const variant = getCharacterVariantDef(variantId);
  state.starterVariantId = variant.id;
  if (!state.roster) return variant;
  Object.keys(state.roster).forEach((cid) => {
    const cs = state.roster[cid];
    if (!cs) return;
    cs.stats = buildVariantStatsForChar(cid, variant.id, { blendWithIdentity: true });
    cs.morale = variant.morale;
    cs.fatigue = variant.fatigue;
    cs.fame = variant.fame;
    if (variant.starterXp && Object.keys(variant.starterXp).length > 0) {
      cs.experiences = { ...(cs.experiences || {}), ...variant.starterXp };
    }
    if (state.bonds?.[cid]) {
      state.bonds[cid].trust = Math.max(state.bonds[cid].trust || 0, variant.starterBond.trust);
      state.bonds[cid].chemistry = Math.max(state.bonds[cid].chemistry || 0, variant.starterBond.chemistry);
    }
  });
  return variant;
}
