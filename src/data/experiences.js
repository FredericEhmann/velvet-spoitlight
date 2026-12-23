// Velvet & Spotlight — Character Experiences & Multi-Axis Strength Levels
// Tracks real lived experience in 6 domains + 4 Strength Levels + Overall Power Tier (B / A / S / S+)!

export const EXPERIENCE_CRAFTS = [
  { id: 'vocals_karaoke', icon: '🎤', label: 'Vocals & Karaoke', short: 'Vocals' },
  { id: 'acting_drama', icon: '🎭', label: 'Acting & Musicals', short: 'Acting' },
  { id: 'ring_stunts', icon: '🤼', label: 'Ring & Stunts', short: 'Ring' },
  { id: 'band_music', icon: '🎸', label: 'Live Band & Music', short: 'Band' },
  { id: 'afterdark_allure', icon: '💋', label: 'After-Dark & Allure', short: 'Allure' },
  { id: 'media_esports', icon: '🎮', label: 'TV, Voice & Esports', short: 'Media' }
];

export const EXP_TIERS = [
  { level: 1, minXp: 0, title: 'Novice', cls: '' },
  { level: 2, minXp: 25, title: 'Rising', cls: 'tag-violet' },
  { level: 3, minXp: 50, title: 'Pro', cls: 'tag-emerald' },
  { level: 4, minXp: 75, title: 'Virtuoso', cls: 'tag-gold' },
  { level: 5, minXp: 92, title: 'Legend', cls: 'tag-crimson' }
];

export function getExpTier(xp = 0) {
  const val = Math.max(0, Math.min(100, Math.round(xp)));
  let best = EXP_TIERS[0];
  for (const t of EXP_TIERS) {
    if (val >= t.minXp) best = t;
  }
  return { ...best, xp: val };
}

export function buildInitialExperiences(charDef) {
  const s = charDef?.stats || { vocals: 70, acting: 70, stagePresence: 70, dance: 70, reliability: 70 };
  const role = (charDef?.role || '').toLowerCase();
  const dyn = (charDef?.dynamics?.powerDynamic || '').toLowerCase();

  const clamp = (n) => Math.max(8, Math.min(86, Math.round(n)));

  return {
    vocals_karaoke: clamp((s.vocals - 35) * 1.15 + (role.includes('vocal') || role.includes('singer') || role.includes('karaoke') ? 16 : 0)),
    acting_drama: clamp((s.acting - 35) * 1.15 + (role.includes('act') || role.includes('theater') || role.includes('dramatic') ? 16 : 0)),
    ring_stunts: clamp((s.dance - 42) * 1.1 + (dyn.includes('dominant') || role.includes('choreo') || role.includes('stunt') ? 15 : 0)),
    band_music: clamp(((s.vocals + s.dance) / 2 - 42) * 1.05 + (role.includes('rock') || role.includes('acoustic') || role.includes('jazz') ? 14 : 0)),
    afterdark_allure: clamp((s.stagePresence - 38) * 1.15 + (role.includes('cabaret') || role.includes('burlesque') || role.includes('noir') ? 14 : 0)),
    media_esports: clamp(((s.acting + s.reliability) / 2 - 42) * 1.05 + (role.includes('producer') || role.includes('host') || role.includes('esport') ? 14 : 0))
  };
}

export function grantCharacterExperience(rosterObj, craftId, xpDelta = 10) {
  if (!rosterObj) return null;
  if (!rosterObj.experiences) rosterObj.experiences = {};
  const before = getExpTier(rosterObj.experiences[craftId] || 10);
  const nextXp = Math.max(0, Math.min(100, (rosterObj.experiences[craftId] || 10) + xpDelta));
  rosterObj.experiences[craftId] = nextXp;
  const after = getExpTier(nextXp);
  return {
    craftId,
    xpDelta,
    newXp: nextXp,
    leveledUp: after.level > before.level,
    tier: after
  };
}

// Compute 4 Concrete Strength Levels + Overall Power Tier Badge for At-a-Glance Overview!
export function getCharacterStrengthProfile(charDef, rosterObj, bondObj) {
  const s = rosterObj?.stats || charDef?.stats || { vocals: 70, acting: 70, stagePresence: 70, dance: 70, reliability: 70 };
  const exp = rosterObj?.experiences || buildInitialExperiences(charDef);
  const chem = bondObj?.chemistry ?? rosterObj?.chemistry ?? 10;
  const trust = bondObj?.trust ?? rosterObj?.trust ?? 10;

  const physical = Math.min(99, Math.round(s.dance * 0.65 + (exp.ring_stunts || 20) * 0.35 + 6));
  const stagePower = Math.min(99, Math.round(s.vocals * 0.4 + s.stagePresence * 0.4 + (exp.vocals_karaoke || 25) * 0.25));
  const allure = Math.min(99, Math.round(s.stagePresence * 0.5 + chem * 0.25 + (exp.afterdark_allure || 25) * 0.35));
  const composure = Math.min(99, Math.round(s.reliability * 0.55 + s.acting * 0.25 + trust * 0.22));

  const overall = Math.round((physical + stagePower + allure + composure) / 4);
  let powerTier = { rank: 'B', label: 'B-Tier', cls: '' };
  if (overall >= 88) powerTier = { rank: 'S+', label: 'S+ Icon', cls: 'tag-crimson' };
  else if (overall >= 80) powerTier = { rank: 'S', label: 'S-Tier', cls: 'tag-gold' };
  else if (overall >= 71) powerTier = { rank: 'A', label: 'A-Tier', cls: 'tag-emerald' };
  else if (overall >= 62) powerTier = { rank: 'B+', label: 'B+ Rising', cls: 'tag-violet' };

  // Find Top 2 strongest craft experiences for instant card scannability
  const rankedCrafts = EXPERIENCE_CRAFTS.map((c) => ({
    ...c,
    ...getExpTier(exp[c.id] || 10)
  })).sort((a, b) => b.xp - a.xp);

  return {
    overall,
    powerTier,
    strengths: [
      { id: 'stagePower', icon: '⚡', label: 'Stage Power', value: stagePower },
      { id: 'allure', icon: '💋', label: 'Allure Strength', value: allure },
      { id: 'physical', icon: '💪', label: 'Physical / Ring Strength', value: physical },
      { id: 'composure', icon: '🧠', label: 'Composure Strength', value: composure }
    ],
    topCrafts: rankedCrafts.slice(0, 2),
    allCrafts: EXPERIENCE_CRAFTS.map((c) => ({ ...c, ...getExpTier(exp[c.id] || 10) }))
  };
}
