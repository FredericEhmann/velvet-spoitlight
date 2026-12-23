// Velvet & Spotlight — Deep Skill Mastery Ladder & High-Skill Pro/Grandmaster Trials
// Rewards players who genuinely want to excel & grind precision in ANY minigame,
// ANY of the 12 Velvet Kinks, or Everyday Micro-Dynamics — with Personal Bests,
// S-Rank Counters, Mastery Tiers (Initiate -> Velvet Legend), Permanent Perks & Pro/GM Trials!

import { KINK_EXPERIENCES } from '../data/kinkCatalog.js';

export const TRIAL_MODES = {
  standard: {
    id: 'standard',
    icon: '✨',
    label: 'Standard Adaptive',
    short: 'Standard',
    speedMult: 1.0,
    winMult: 1.0,
    xpMult: 1.0,
    mmrWeight: 1.0,
    cls: 'tag-emerald',
    desc: 'Adaptive MMR calibration — silky flow tailored to your live skill rating.'
  },
  pro: {
    id: 'pro',
    icon: '🔥',
    label: 'Pro Precision (1.2×)',
    short: 'Pro 1.2×',
    speedMult: 1.2,
    winMult: 0.84,
    xpMult: 1.4,
    mmrWeight: 1.25,
    cls: 'tag-gold',
    desc: 'Faster rhythm & tighter gold zones · +40% Mastery XP & +25% Ranked MMR Gain!'
  },
  grandmaster: {
    id: 'grandmaster',
    icon: '👑',
    label: 'Grandmaster Trial (1.35×)',
    short: 'GM 1.35×',
    speedMult: 1.35,
    winMult: 0.72,
    xpMult: 1.85,
    mmrWeight: 1.45,
    cls: 'tag-crimson',
    desc: 'Razor-sharp skill ceiling · +85% Mastery XP, +45% Ranked MMR & Crown Medals (85%+)!'
  }
};

export const MASTERY_TIERS = [
  { level: 0, minXp: 0, icon: '🌱', label: 'Initiate', cls: 'tag-emerald', bonusPct: 0, perk: 'Building fundamentals' },
  { level: 1, minXp: 60, icon: '🥉', label: 'Adept', cls: 'tag-emerald', bonusPct: 3, perk: '+3% Mastery Reward Bonus' },
  { level: 2, minXp: 150, icon: '🥈', label: 'Specialist', cls: 'tag-gold', bonusPct: 6, perk: '+6% Mastery Reward Bonus' },
  { level: 3, minXp: 290, icon: '🥇', label: 'Virtuoso', cls: 'tag-gold', bonusPct: 9, perk: '+9% Mastery Reward Bonus' },
  { level: 4, minXp: 480, icon: '💎', label: 'Master', cls: 'tag-violet', bonusPct: 12, perk: '+12% Mastery Reward Bonus' },
  { level: 5, minXp: 740, icon: '👑', label: 'Grandmaster', cls: 'tag-crimson', bonusPct: 15, perk: '+15% Grandmaster Edge' },
  { level: 6, minXp: 1100, icon: '✦', label: 'Velvet Legend', cls: 'tag-gold', bonusPct: 20, perk: '+20% Legend Aura & Prestige' }
];

const CORE_MASTERY_GAMES = [
  { id: 'karaoke', category: 'studio', icon: '🎤', name: 'Karaoke Spotlight Sync', short: 'Karaoke', mmrTaskId: 'karaoke', launchType: 'mg', launchId: 'karaoke', needsChar: false },
  { id: 'casting', category: 'studio', icon: '🎬', name: 'Casting Audition Cue Radar', short: 'Casting', mmrTaskId: 'casting', launchType: 'mg', launchId: 'casting', needsChar: false },
  { id: 'event', category: 'studio', icon: '🥂', name: 'Live Event Showtime Desk', short: 'Event Ops', mmrTaskId: 'event', launchType: 'mg', launchId: 'event', needsChar: false },
  { id: 'musical', category: 'studio', icon: '🎭', name: 'Musical Stage Tech Console', short: 'Musicals', mmrTaskId: 'musical', launchType: 'mg', launchId: 'musical', needsChar: false },
  { id: 'velvet_spire', category: 'studio', icon: '🃏', name: 'Velvet Spire Roguelike Deckbuilder', short: 'Velvet Spire', mmrTaskId: 'velvet_spire', launchType: 'spire', launchId: 'velvet_spire', needsChar: false },
  { id: 'arcade_tetris', category: 'arcade', icon: '🧱', name: 'Backstage Set-Stack (Co-Op Tetris)', short: 'Backstage Tetris', mmrTaskId: 'arcade_tetris', launchType: 'arcade', launchId: 'arcade_tetris', needsChar: true },
  { id: 'arcade_tennis', category: 'arcade', icon: '🎾', name: 'Penthouse Sunset Doubles (Co-Op Tennis)', short: 'Velvet Tennis', mmrTaskId: 'arcade_tennis', launchType: 'arcade', launchId: 'arcade_tennis', needsChar: true },
  { id: 'arcade_jewels', category: 'arcade', icon: '💎', name: 'Gala Vault Match (Co-Op Bejeweled)', short: 'Velvet Jewels', mmrTaskId: 'arcade_jewels', launchType: 'arcade', launchId: 'arcade_jewels', needsChar: true },
  { id: 'arcade_wordle', category: 'arcade', icon: '🔤', name: '2v2 Velvet Wordle Rush (Find All 4 Words)', short: 'Wordle 2v2', mmrTaskId: 'arcade_wordle', launchType: 'arcade', launchId: 'arcade_wordle', needsChar: true },
  { id: 'arcade_magic_2v2', category: 'arcade', icon: '🧙‍♂️', name: 'Velvet Gathering 2v2 (Magic Two-Headed Giant)', short: 'Magic 2v2', mmrTaskId: 'arcade_magic_2v2', launchType: 'arcade', launchId: 'arcade_magic_2v2', needsChar: true },
  { id: 'arcade_hearthstone_2v2', category: 'arcade', icon: '🃏', name: 'Velvet Hearthstone 2v2 (36 Classes · Shared HP)', short: 'Hearth 2v2', mmrTaskId: 'arcade_hearthstone_2v2', launchType: 'arcade', launchId: 'arcade_hearthstone_2v2', needsChar: true },
  { id: 'arcade_wow_3d', category: 'arcade', icon: '⚔️', name: 'Velvet Azeroth 3D (5P WoW Dungeons)', short: 'WoW 3D', mmrTaskId: 'arcade_wow_3d', launchType: 'arcade', launchId: 'arcade_wow_3d', needsChar: true },
  { id: 'arcade_fifa_3d', category: 'arcade', icon: '⚽', name: 'Velvet FIFA 3D (11v11 + Playable Trainer)', short: 'FIFA 3D', mmrTaskId: 'arcade_fifa_3d', launchType: 'arcade', launchId: 'arcade_fifa_3d', needsChar: true },
  { id: 'arcade_gt_3d', category: 'arcade', icon: '🏎️', name: 'Velvet Gran Turismo 3D (3-Race GT3 Team GP)', short: 'Gran Turismo 3D', mmrTaskId: 'arcade_gt_3d', launchType: 'arcade', launchId: 'arcade_gt_3d', needsChar: true },
  { id: 'arcade_f1_3d', category: 'arcade', icon: '🏁', name: 'Velvet Formula 1 3D (3-Race F1 Team GP)', short: 'Formula 1 3D', mmrTaskId: 'arcade_f1_3d', launchType: 'arcade', launchId: 'arcade_f1_3d', needsChar: true },
  { id: 'arcade_dust2', category: 'arcade', icon: '🔫', name: 'Counter-Strike 1.6 de_dust2 2v2 3D', short: 'CS 1.6 Dust2', mmrTaskId: 'arcade_dust2', launchType: 'arcade', launchId: 'arcade_dust2', needsChar: true },
  { id: 'arcade_zerg_2v2', category: 'arcade', icon: '🪳', name: 'SwarmCraft 2 · Zerg vs Zerg 2v2 RTS (Grid)', short: 'SC2 ZvZ 2v2', mmrTaskId: 'arcade_zerg_2v2', launchType: 'arcade', launchId: 'arcade_zerg_2v2', needsChar: true },
  { id: 'arcade_mario_maker', category: 'arcade', icon: '🍄', name: 'Velvet Maker 2P (Mario Maker + Level Editor)', short: 'Mario Maker 2P', mmrTaskId: 'arcade_mario_maker', launchType: 'arcade', launchId: 'arcade_mario_maker', needsChar: true },
  { id: 'arcade_ilonggo_lingo', category: 'arcade', icon: '🦉', name: 'Velvet Lingo · Ilonggo / Hiligaynon Beginner', short: 'Ilonggo Lingo', mmrTaskId: 'arcade_ilonggo_lingo', launchType: 'arcade', launchId: 'arcade_ilonggo_lingo', needsChar: true },
  { id: 'arcade_brick_breaker', category: 'arcade', icon: '🧱', name: '2-Player Brick Breaker (Dual Paddles)', short: 'Brick Breaker', mmrTaskId: 'arcade_brick_breaker', launchType: 'arcade', launchId: 'arcade_brick_breaker', needsChar: true },
  { id: 'arcade_element_td', category: 'arcade', icon: '🔥', name: '2v2 Element TD (6 Elements & Dual Combos)', short: 'Element TD', mmrTaskId: 'arcade_element_td', launchType: 'arcade', launchId: 'arcade_element_td', needsChar: true },
  { id: 'arcade_legion_td', category: 'arcade', icon: '🛡️', name: '2v2 Legion TD (Auto-Battler & Merc Sends)', short: 'Legion TD', mmrTaskId: 'arcade_legion_td', launchType: 'arcade', launchId: 'arcade_legion_td', needsChar: true },
  { id: 'arcade_clash_royale', category: 'arcade', icon: '👑', name: '2v2 Clash Royale (Twin-Bridge Arena)', short: 'Clash Royale', mmrTaskId: 'arcade_clash_royale', launchType: 'arcade', launchId: 'arcade_clash_royale', needsChar: true },
  { id: 'arcade_chess_2v2', category: 'arcade', icon: '♟️', name: '2v2 Bughouse Team Chess (Twin Boards)', short: 'Bughouse Chess', mmrTaskId: 'arcade_chess_2v2', launchType: 'arcade', launchId: 'arcade_chess_2v2', needsChar: true },
  { id: 'arcade_sudoku_2v2', category: 'arcade', icon: '🔢', name: '2v2 Speed Sudoku Race (Dual Cursors)', short: 'Sudoku 2v2', mmrTaskId: 'arcade_sudoku_2v2', launchType: 'arcade', launchId: 'arcade_sudoku_2v2', needsChar: true },
  { id: 'arcade_chore_2v2', category: 'arcade', icon: '🧹', name: '2v2 Chore Rush Co-Op (Room Tidying)', short: 'Chore Rush', mmrTaskId: 'arcade_chore_2v2', launchType: 'arcade', launchId: 'arcade_chore_2v2', needsChar: true },
  { id: 'arcade_soulcalibur_3d', category: 'arcade', icon: '⚔️', name: 'Velvet Calibur 3D (Dreamcast 1v1 & 2v2)', short: 'Calibur 3D', mmrTaskId: 'arcade_soulcalibur_3d', launchType: 'arcade', launchId: 'arcade_soulcalibur_3d', needsChar: true },
  { id: 'arcade_petty_ungodliness', category: 'arcade', icon: '🏛️', name: 'Petty Ungodliness (Snap × Roguelike 1v1 & 2v2)', short: 'Petty Ungodliness', mmrTaskId: 'arcade_petty_ungodliness', launchType: 'arcade', launchId: 'arcade_petty_ungodliness', needsChar: true },
  { id: 'arcade_creature_crush', category: 'arcade', icon: '🎲', name: 'Creature Crush DCG (177 Karten · 1v1 & 2v2)', short: 'Creature Crush', mmrTaskId: 'arcade_creature_crush', launchType: 'arcade', launchId: 'arcade_creature_crush', needsChar: true },
  { id: 'everyday_dynamics', category: 'everyday', icon: '☕', name: 'Everyday Micro-Dynamics', short: 'Everyday D/s', mmrTaskId: 'everyday_dynamics', launchType: 'everyday', launchId: 'everyday_dynamics', needsChar: true },
  { id: 'romance', category: 'social', icon: '💋', name: 'Velvet Pulse Chemistry', short: 'Romance', mmrTaskId: 'romance', launchType: 'mg', launchId: 'romance', needsChar: true },
  { id: 'friendship', category: 'social', icon: '🤝', name: 'Espresso & Backstage Banter', short: 'Friendship', mmrTaskId: 'friendship', launchType: 'mg', launchId: 'friendship', needsChar: true }
];

export const MASTERY_CATALOG = [
  ...CORE_MASTERY_GAMES,
  ...KINK_EXPERIENCES.map((k) => ({
    id: `kink_${k.id}`,
    category: 'kink',
    icon: k.icon,
    name: k.name,
    short: k.short,
    mmrTaskId: k.mmrTaskId || 'bdsm_sensory',
    launchType: 'kink',
    launchId: k.id,
    needsChar: true
  }))
];

export function getTrialConfig(mode = 'standard') {
  return TRIAL_MODES[mode] || TRIAL_MODES.standard;
}

export function ensureMasteryState(state) {
  if (!state) return { trialMode: 'standard', records: {} };
  if (!state.gameMastery || typeof state.gameMastery !== 'object') {
    state.gameMastery = { trialMode: 'standard', records: {} };
  }
  if (!TRIAL_MODES[state.gameMastery.trialMode]) {
    state.gameMastery.trialMode = 'standard';
  }
  if (!state.gameMastery.records || typeof state.gameMastery.records !== 'object') {
    state.gameMastery.records = {};
  }
  return state.gameMastery;
}

export function setTrialMode(state, mode = 'standard') {
  const m = ensureMasteryState(state);
  m.trialMode = TRIAL_MODES[mode] ? mode : 'standard';
  return getTrialConfig(m.trialMode);
}

export function getActiveTrialMode(state) {
  return ensureMasteryState(state).trialMode || 'standard';
}

export function resolveMasteryId(kind, kinkDef = null) {
  if (kinkDef?.id) return `kink_${kinkDef.id}`;
  if (kind === 'bdsm_shibari') return 'kink_shibari';
  if (kind === 'bdsm_sensory') return 'kink_sensory';
  if (kind === 'bdsm_command') return 'kink_dominance_submission';
  if (MASTERY_CATALOG.some((x) => x.id === kind)) return kind;
  return kind || 'karaoke';
}

export function getMasteryCatalogItem(masteryId) {
  return MASTERY_CATALOG.find((x) => x.id === masteryId) || MASTERY_CATALOG[0];
}

export function getMasteryTier(xp = 0) {
  const safeXp = Math.max(0, Math.round(Number(xp) || 0));
  let cur = MASTERY_TIERS[0];
  for (const t of MASTERY_TIERS) {
    if (safeXp >= t.minXp) cur = t;
  }
  const next = MASTERY_TIERS.find((t) => t.level === cur.level + 1) || null;
  const span = next ? Math.max(1, next.minXp - cur.minXp) : 1;
  const progressPct = next ? Math.min(100, Math.round(((safeXp - cur.minXp) / span) * 100)) : 100;
  return { ...cur, xp: safeXp, nextTier: next, progressPct };
}

export function getMasteryRecord(state, masteryId) {
  const m = ensureMasteryState(state);
  const raw = m.records[masteryId] || {};
  const rec = {
    xp: Math.max(0, Number(raw.xp) || 0),
    plays: Math.max(0, Number(raw.plays) || 0),
    bestScore: Math.max(0, Number(raw.bestScore) || 0),
    bestStreak: Math.max(0, Number(raw.bestStreak) || 0),
    sRanks: Math.max(0, Number(raw.sRanks) || 0),
    proClears: Math.max(0, Number(raw.proClears) || 0),
    grandmasterClears: Math.max(0, Number(raw.grandmasterClears) || 0),
    lastPlayedAt: raw.lastPlayedAt || 0
  };
  return {
    ...rec,
    item: getMasteryCatalogItem(masteryId),
    tier: getMasteryTier(rec.xp)
  };
}

export function getMasteryBonusMultiplier(state, kind, kinkDef = null) {
  const id = resolveMasteryId(kind, kinkDef);
  const rec = getMasteryRecord(state, id);
  return 1 + (rec.tier.bonusPct || 0) / 100;
}

export function recordMasteryRun(
  state,
  { kind, kinkDef = null, pct = 70, gradeRank = 'B', streak = 0, trialMode = null, simulated = false }
) {
  const m = ensureMasteryState(state);
  const effectiveTrialId = simulated ? 'standard' : trialMode || m.trialMode || 'standard';
  const trial = getTrialConfig(effectiveTrialId);
  const masteryId = resolveMasteryId(kind, kinkDef);

  if (!m.records[masteryId]) {
    m.records[masteryId] = {
      xp: 0,
      plays: 0,
      bestScore: 0,
      bestStreak: 0,
      sRanks: 0,
      proClears: 0,
      grandmasterClears: 0,
      lastPlayedAt: 0
    };
  }
  const r = m.records[masteryId];
  const prevTier = getMasteryTier(r.xp);
  const prevBest = r.bestScore || 0;
  const cleanPct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
  const cleanStreak = Math.max(0, Math.round(Number(streak) || 0));

  // Skill-rewarding Mastery XP: high precision, S-Ranks, streaks & Pro/Grandmaster trials pay off BIG!
  const baseXp = Math.round(14 + (cleanPct / 100) * 32);
  const sBonus = gradeRank === 'S' || cleanPct >= 90 ? 18 : cleanPct >= 80 ? 8 : 0;
  const streakBonus = Math.min(20, cleanStreak * 3);
  const simMult = simulated ? 0.5 : 1.0;
  const xpGained = Math.max(8, Math.round((baseXp + sBonus + streakBonus) * trial.xpMult * simMult));

  const newRecord = cleanPct > prevBest;
  const newGrandmasterMedal = effectiveTrialId === 'grandmaster' && cleanPct >= 85;
  const newProMedal = effectiveTrialId === 'pro' && cleanPct >= 85;

  r.xp += xpGained;
  r.plays += 1;
  if (newRecord) r.bestScore = cleanPct;
  if (cleanStreak > r.bestStreak) r.bestStreak = cleanStreak;
  if (gradeRank === 'S' || cleanPct >= 90) r.sRanks += 1;
  if (newProMedal) r.proClears += 1;
  if (newGrandmasterMedal) r.grandmasterClears += 1;
  r.lastPlayedAt = Date.now();

  const tier = getMasteryTier(r.xp);
  return {
    masteryId,
    item: getMasteryCatalogItem(masteryId),
    xpGained,
    prevTier,
    tier,
    leveledUp: tier.level > prevTier.level,
    newRecord,
    prevBest,
    bestScore: r.bestScore,
    bestStreak: r.bestStreak,
    plays: r.plays,
    sRanks: r.sRanks,
    proClears: r.proClears,
    grandmasterClears: r.grandmasterClears,
    newProMedal,
    newGrandmasterMedal,
    trial
  };
}

export function getAllMasterySummaries(state, category = 'all') {
  const rows = MASTERY_CATALOG.map((item) => getMasteryRecord(state, item.id));
  const filtered = category === 'all' ? rows : rows.filter((r) => r.item.category === category);
  // Sort by Mastery XP desc, then Best Score desc, then catalog order
  filtered.sort((a, b) => b.xp - a.xp || b.bestScore - a.bestScore);

  const totalPlays = rows.reduce((s, r) => s + r.plays, 0);
  const totalSRanks = rows.reduce((s, r) => s + r.sRanks, 0);
  const totalGmMedals = rows.reduce((s, r) => s + r.grandmasterClears, 0);
  const playedRows = rows.filter((r) => r.plays > 0);
  const avgBest = playedRows.length
    ? Math.round(playedRows.reduce((s, r) => s + r.bestScore, 0) / playedRows.length)
    : 0;
  const topMastery = [...rows].sort((a, b) => b.xp - a.xp)[0] || null;

  return {
    rows: filtered,
    stats: {
      totalDisciplines: rows.length,
      practicedCount: playedRows.length,
      totalPlays,
      totalSRanks,
      totalGmMedals,
      avgBest,
      topMastery
    }
  };
}
