// Velvet & Spotlight — Velvet Grace (Good Conduct, Respect & Integrity Reward Engine)
// Rewards thoughtful, respectful, consent-first behavior in single-player scenes & live multiplayer!

export function createInitialConduct() {
  return {
    score: 56, // 0..100 (starts Professional Standard, rises smoothly with respectful choices)
    kindActions: 0,
    consentMoments: 0,
    aftercareMoments: 0,
    rudeSlips: 0,
    streakKind: 0
  };
}

export function getConductProfile(state) {
  const score = Math.max(0, Math.min(100, Math.round(state?.conduct?.score ?? 56)));
  if (score >= 85) {
    return {
      tier: 'icon',
      score,
      icon: '🌟',
      label: 'Icon of Velvet Grace',
      shortLabel: `🌟 Grace ${score}`,
      cls: 'tag-gold',
      bondMult: 1.18,
      feeDiscount: 0.15,
      sponsorBonus: 1.14,
      castingBonus: 5,
      weeklyDividend: 250,
      desc: 'Renowned across the industry for warmth, consent & leadership (+18% Bonds, -15% Signing Fees, +14% Show/Event Cash, +5 Casting Credibility, +$250/wk Prestige Dividend!)'
    };
  }
  if (score >= 68) {
    return {
      tier: 'respected',
      score,
      icon: '✨',
      label: 'Respected Leader',
      shortLabel: `✨ Grace ${score}`,
      cls: 'tag-emerald',
      bondMult: 1.1,
      feeDiscount: 0.08,
      sponsorBonus: 1.07,
      castingBonus: 3,
      weeklyDividend: 100,
      desc: 'Cast & sponsors admire your respect and consistency (+10% Bonds, -8% Signing Fees, +7% Show/Event Cash, +3 Casting Credibility, +$100/wk Dividend!)'
    };
  }
  if (score >= 45) {
    return {
      tier: 'steady',
      score,
      icon: '⚖️',
      label: 'Professional Standard',
      shortLabel: `⚖️ Grace ${score}`,
      cls: 'tag-violet',
      bondMult: 1.0,
      feeDiscount: 0,
      sponsorBonus: 1.0,
      castingBonus: 0,
      weeklyDividend: 0,
      desc: 'Solid industry reputation — thoughtful dates, consent check-ins, kind hangouts & polite multiplayer moves unlock lucrative Velvet Grace perks!'
    };
  }
  if (score >= 25) {
    return {
      tier: 'rough',
      score,
      icon: '⚠️',
      label: 'Rough Edges',
      shortLabel: `⚠️ Grace ${score}`,
      cls: 'tag-crimson',
      bondMult: 0.92,
      feeDiscount: -0.05,
      sponsorBonus: 0.96,
      castingBonus: -2,
      weeklyDividend: 0,
      desc: 'Backstage whispers about sharp behavior (-8% Bonds, +5% Fees). Honest warmth, aftercare & kindness rebuild your Grace fast!'
    };
  }
  return {
    tier: 'diva',
    score,
    icon: '🚫',
    label: 'Guarded Reputation',
    shortLabel: `🚫 Grace ${score}`,
    cls: 'tag-crimson',
    bondMult: 0.85,
    feeDiscount: -0.1,
    sponsorBonus: 0.9,
    castingBonus: -4,
    weeklyDividend: 0,
    desc: 'Artists are cautious around you (-15% Bonds, +10% Fees). Every respectful choice & polite interaction helps redeem your reputation!'
  };
}

export function recordConduct(state, delta, { kind = 'kind', reason = '' } = {}) {
  if (!state.conduct) state.conduct = createInitialConduct();
  const prev = getConductProfile(state);
  const cleanDelta = Math.round(Number(delta) || 0);
  state.conduct.score = Math.max(0, Math.min(100, (state.conduct.score ?? 56) + cleanDelta));

  let bonusCash = 0;
  let karmaTriggered = false;

  if (cleanDelta > 0) {
    state.conduct.kindActions = (state.conduct.kindActions || 0) + 1;
    state.conduct.streakKind = (state.conduct.streakKind || 0) + 1;
    if (kind === 'consent') state.conduct.consentMoments = (state.conduct.consentMoments || 0) + 1;
    if (kind === 'aftercare') state.conduct.aftercareMoments = (state.conduct.aftercareMoments || 0) + 1;
    if (state.conduct.streakKind > 0 && state.conduct.streakKind % 3 === 0) {
      bonusCash = 150;
      state.cash = (state.cash || 0) + bonusCash;
      state.reputation = Math.min(100, (state.reputation || 0) + 1);
      karmaTriggered = true;
    }
  } else if (cleanDelta < 0) {
    state.conduct.rudeSlips = (state.conduct.rudeSlips || 0) + 1;
    state.conduct.streakKind = 0;
  }

  const next = getConductProfile(state);
  const tierOrder = ['diva', 'rough', 'steady', 'respected', 'icon'];
  const promoted = tierOrder.indexOf(next.tier) > tierOrder.indexOf(prev.tier);
  const demoted = tierOrder.indexOf(next.tier) < tierOrder.indexOf(prev.tier);

  return {
    delta: cleanDelta,
    score: state.conduct.score,
    prevTier: prev,
    profile: next,
    promoted,
    demoted,
    bonusCash,
    karmaTriggered,
    reason
  };
}
