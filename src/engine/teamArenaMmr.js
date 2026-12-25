// Velvet & Spotlight — ⚔️ 2v2 MMR Smart-AI Scaler & 📱🎮🖱️ Device-Aware Game Suitability Engine
// 1. Dynamically scales AI teammate & Evil Rival AI intelligence, speed, dodge reflexes & combo rate from live MMR!
// 2. Tags every game by ideal input device (Xbox Controller vs. Keyboard+Mouse vs. Phone Touch) so the launcher
//    automatically spotlights the best experiences for whatever device you're holding right now!

import { getDeviceProfile } from './deviceProfile.js';
import { gamepad } from './gamepad.js';

export function getUniversalMmrDifficulty(mmr = 1000) {
  const safeMmr = Math.max(600, Math.min(2400, Math.round(Number(mmr) || 1000)));
  // Smooth continuous curve centered at 1000 MMR = 1.00x standard!
  // 600 MMR = 0.78x chill -> 1000 = 1.00x standard -> 1400 = 1.28x hard -> 1800 = 1.58x master -> 2200+ = 1.85x GM!
  const rel = (safeMmr - 1000) / 1000; // -0.40 .. +1.40
  const skill = Math.max(0.22, Math.min(0.97, 0.48 + rel * 0.44));
  const enemyHpMult = Number(Math.max(0.76, Math.min(1.92, 1.0 + rel * 0.68)).toFixed(2));
  const enemyDmgMult = Number(Math.max(0.75, Math.min(1.78, 1.0 + rel * 0.58)).toFixed(2));
  const enemySpeedMult = Number(Math.max(0.82, Math.min(1.44, 1.0 + rel * 0.34)).toFixed(2));
  const spawnRateMult = Number(Math.max(0.82, Math.min(1.66, 1.0 + rel * 0.52)).toFixed(2));
  const timerPressureMult = Number(Math.max(0.68, Math.min(1.24, 1.0 - rel * 0.28)).toFixed(2));
  const puzzleLevel = safeMmr >= 1750 ? 4 : safeMmr >= 1450 ? 3 : safeMmr >= 1180 ? 2 : safeMmr >= 950 ? 1 : 0;

  let tierLabel = 'Chill Bronze';
  let tierIcon = '🥉';
  let tierCls = 'tag-emerald';
  if (safeMmr >= 1800) {
    tierLabel = 'Grandmaster';
    tierIcon = '🔥👑';
    tierCls = 'tag-crimson';
  } else if (safeMmr >= 1500) {
    tierLabel = 'Diamond';
    tierIcon = '👑';
    tierCls = 'tag-crimson';
  } else if (safeMmr >= 1300) {
    tierLabel = 'Platinum';
    tierIcon = '💎';
    tierCls = 'tag-violet';
  } else if (safeMmr >= 1120) {
    tierLabel = 'Gold';
    tierIcon = '🥇';
    tierCls = 'tag-gold';
  } else if (safeMmr >= 950) {
    tierLabel = 'Silver';
    tierIcon = '🥈';
    tierCls = 'tag-gold';
  }

  return {
    mmr: safeMmr,
    skill: Number(skill.toFixed(2)),
    enemyHpMult,
    enemyDmgMult,
    enemySpeedMult,
    spawnRateMult,
    timerPressureMult,
    puzzleLevel,
    tierLabel,
    tierIcon,
    tierCls,
    badge: `${tierIcon} ${safeMmr} MMR (${tierLabel} · ${enemyHpMult.toFixed(2)}×)`
  };
}

export function getArenaAiProfile(mmr = 1000) {
  const safeMmr = Math.max(600, Math.min(2400, Number(mmr) || 1000));
  const uDiff = getUniversalMmrDifficulty(safeMmr);
  // Smooth curve: 700 MMR = 0.28 (friendly & forgiving) -> 1000 = 0.48 -> 1400 = 0.72 -> 1900+ = 0.95 (ruthless GM!)
  const skill = Math.max(0.25, Math.min(0.96, 0.25 + ((safeMmr - 650) / 1400) * 0.72));

  let tierLabel = 'Chill Bronze AI';
  let tierIcon = '🥉';
  let tierCls = 'tag-emerald';
  if (safeMmr >= 1650) {
    tierLabel = 'Grandmaster Evil AI';
    tierIcon = '👑😈';
    tierCls = 'tag-crimson';
  } else if (safeMmr >= 1350) {
    tierLabel = 'Fierce Platinum AI';
    tierIcon = '💎😈';
    tierCls = 'tag-violet';
  } else if (safeMmr >= 1120) {
    tierLabel = 'Sharp Gold AI';
    tierIcon = '🔥😈';
    tierCls = 'tag-gold';
  } else if (safeMmr >= 950) {
    tierLabel = 'Balanced Silver AI';
    tierIcon = '🥈🤖';
    tierCls = 'tag-gold';
  }

  return {
    mmr: safeMmr,
    skill,
    speedMult: Number((0.68 + skill * 0.56).toFixed(2)), // 0.82x .. 1.22x
    thinkInterval: Number((1.15 - skill * 0.82).toFixed(2)), // 0.94s -> 0.36s decision cadence
    accuracy: Number((0.46 + skill * 0.48).toFixed(2)), // 58% -> 92%
    aggression: Number((0.35 + skill * 0.58).toFixed(2)),
    enemyHpMult: uDiff.enemyHpMult,
    enemyDmgMult: uDiff.enemyDmgMult,
    enemySpeedMult: uDiff.enemySpeedMult,
    spawnRateMult: uDiff.spawnRateMult,
    timerPressureMult: uDiff.timerPressureMult,
    puzzleLevel: uDiff.puzzleLevel,
    tierLabel,
    tierIcon,
    tierCls,
    badge: `${tierIcon} ${tierLabel} (${safeMmr} MMR)`
  };
}

// =========================================================================
// 🎯 DYNAMIC STREAK-AWARE MATCHMAKING MMR (Your Team MMR vs Opponent Team MMR!)
// - Opponents naturally vary around your MMR (not always identical!)
// - Win Streaks escalate into tougher higher-MMR challengers!
// - Loss Streaks soften slightly to help you bounce back!
// =========================================================================
const STREAK_STORAGE_KEY = 'velvet_match_streaks_v1';
let _activeMatchMmr = null;

function readStreakStore() {
  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStreakStore(store) {
  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(store));
  } catch {}
}

export function getMatchStreak(gameId = 'arcade') {
  const store = readStreakStore();
  const key = String(gameId || 'arcade');
  const rec = store[key] || {};
  const wins = Math.max(0, Number(rec.wins) || 0);
  const matches = Math.max(wins, Number(rec.matches) || 0);
  return {
    winStreak: Math.max(0, Number(rec.winStreak) || 0),
    lossStreak: Math.max(0, Number(rec.lossStreak) || 0),
    wins,
    matches,
    winRate: matches > 0 ? Math.round((wins / matches) * 100) : null
  };
}

export function recordMatchStreakOutcome(gameId = 'arcade', won = true) {
  const store = readStreakStore();
  const key = String(gameId || 'arcade');
  const prev = store[key] || { winStreak: 0, lossStreak: 0, wins: 0, matches: 0 };
  const prevWins = Math.max(0, Number(prev.wins) || 0);
  const prevMatches = Math.max(prevWins, Number(prev.matches) || 0);
  const nextWins = prevWins + (won ? 1 : 0);
  const nextMatches = prevMatches + 1;
  const next = won
    ? { winStreak: (Number(prev.winStreak) || 0) + 1, lossStreak: 0, wins: nextWins, matches: nextMatches }
    : { winStreak: 0, lossStreak: (Number(prev.lossStreak) || 0) + 1, wins: nextWins, matches: nextMatches };
  store[key] = next;
  writeStreakStore(store);
  return next;
}

export function evaluateMatchupStance(matchup = null) {
  const m = matchup || _activeMatchMmr;
  if (!m) {
    return {
      stance: 'even',
      enemyEdge: 0,
      mmrDelta: 0,
      wrDelta: 0,
      teamMmr: 1000,
      enemyMmr: 1000,
      teamWinRate: null,
      enemyWinRate: 50,
      teamWins: 0,
      teamMatches: 0,
      enemyWins: 0,
      enemyMatches: 0,
      winStreak: 0,
      lossStreak: 0,
      wrTier: 'normal',
      wrMmrContrast: 'none',
      stanceBadge: '⚔️ Even Clash!',
      teamWrLabel: '0 games (New)',
      enemyWrLabel: '50% WR · 12g (6W-6L)',
      teamGamesLabel: '0 games',
      enemyGamesLabel: '12 games'
    };
  }
  const teamMmr = Math.round(Number(m.teamMmr) || 1000);
  const enemyMmr = Math.round(Number(m.enemyMmr) || teamMmr);
  const mmrDelta = Number.isFinite(Number(m.delta)) ? Number(m.delta) : enemyMmr - teamMmr;
  const winStreak = Math.max(0, Number(m.winStreak) || 0);
  const lossStreak = Math.max(0, Number(m.lossStreak) || 0);
  const teamMatches = Math.max(0, Number(m.teamMatches) || 0);
  const teamWins = Math.min(teamMatches, Math.max(0, Number(m.teamWins) || 0));
  const rawTeamWr =
    Number.isFinite(Number(m.teamWinRate)) && teamMatches > 0
      ? Math.max(0, Math.min(100, Math.round(Number(m.teamWinRate))))
      : teamMatches > 0
      ? Math.round((teamWins / teamMatches) * 100)
      : null;
  const enemyMatches = Math.max(1, Number(m.enemyMatches) || 12);
  const enemyWins = Math.min(enemyMatches, Math.max(0, Number(m.enemyWins) || Math.round(enemyMatches * 0.5)));
  const enemyWinRate = Number.isFinite(Number(m.enemyWinRate))
    ? Math.max(0, Math.min(100, Math.round(Number(m.enemyWinRate))))
    : Math.round((enemyWins / enemyMatches) * 100);

  // Confidence-weighted team WR so 1-0 gives a gentle boost while 4+ matches carry full authority!
  const conf = teamMatches > 0 ? Math.min(1, teamMatches / 4) : 0;
  const effTeamWr = rawTeamWr !== null ? 50 + (rawTeamWr - 50) * (0.45 + 0.55 * conf) : 50;
  const wrDelta = Math.round(enemyWinRate - effTeamWr);

  // Explicit extreme winrate detection — recognized EVEN WHEN MMR is much higher or much lower!
  const hasExtremeHighWr =
    rawTeamWr !== null && ((teamMatches >= 2 && rawTeamWr >= 80) || (teamMatches >= 3 && rawTeamWr >= 72));
  const hasExtremeLowWr =
    rawTeamWr !== null && ((teamMatches >= 2 && rawTeamWr <= 25) || (teamMatches >= 3 && rawTeamWr <= 35));
  const wrTier = hasExtremeHighWr ? 'extreme_high' : hasExtremeLowWr ? 'extreme_low' : 'normal';
  let wrMmrContrast = 'none';
  if (hasExtremeHighWr && mmrDelta >= 40) {
    wrMmrContrast = 'high_wr_lower_mmr'; // Enemies have WAY more MMR, yet player has an insane high winrate!
  } else if (hasExtremeLowWr && mmrDelta <= -35) {
    wrMmrContrast = 'low_wr_higher_mmr'; // Player has WAY more MMR, yet player has a really low winrate!
  } else if (hasExtremeHighWr) {
    wrMmrContrast = 'high_wr_higher_mmr';
  } else if (hasExtremeLowWr) {
    wrMmrContrast = 'low_wr_lower_mmr';
  }

  // Combined score from Enemy's perspective (+ = Enemy favored/cocky, - = Player favored/enemies intimidated)
  const enemyEdge = Math.round(mmrDelta + wrDelta * 2.2 - winStreak * 11 + lossStreak * 9);

  let stance = 'even';
  if (enemyEdge <= -28 || (mmrDelta <= -24 && wrDelta <= 6) || (rawTeamWr !== null && teamMatches >= 3 && rawTeamWr >= 70 && mmrDelta <= 18)) {
    stance = 'intimidated';
  } else if (enemyEdge >= 28 || (mmrDelta >= 24 && wrDelta >= -6) || (enemyWinRate >= 68 && mmrDelta >= -12 && effTeamWr <= 54)) {
    stance = 'cocky';
  }
  // Even when MMR heavily disagrees, extreme winrates tilt enemy reaction unmistakably!
  if (wrMmrContrast === 'low_wr_higher_mmr' && stance === 'intimidated') {
    stance = 'cocky';
  }

  let stanceBadge =
    stance === 'intimidated'
      ? '😰 Rivals intimidated by your record!'
      : stance === 'cocky'
      ? '😏 Rivals cocky about their record!'
      : '⚔️ Even Clash!';
  if (wrMmrContrast === 'high_wr_lower_mmr') {
    stanceBadge = `😱 High-MMR Rivals rattled by your ${rawTeamWr}% WR!`;
  } else if (wrMmrContrast === 'low_wr_higher_mmr') {
    stanceBadge = `😏 Low-MMR Rivals eyeing your ${rawTeamWr}% WR!`;
  } else if (wrMmrContrast === 'high_wr_higher_mmr') {
    stanceBadge = `😰 Rivals terrified of your ${rawTeamWr}% WR!`;
  } else if (wrMmrContrast === 'low_wr_lower_mmr') {
    stanceBadge = `😏 Rivals smell blood on your ${rawTeamWr}% WR!`;
  }

  const teamLosses = Math.max(0, teamMatches - teamWins);
  const enemyLosses = Math.max(0, enemyMatches - enemyWins);
  const teamGamesLabel = `${teamMatches} game${teamMatches === 1 ? '' : 's'}`;
  const enemyGamesLabel = `${enemyMatches} game${enemyMatches === 1 ? '' : 's'}`;
  const teamWrLabel = teamMatches > 0 ? `${rawTeamWr}% WR · ${teamMatches}g (${teamWins}W-${teamLosses}L)` : '0 games (New)';
  const enemyWrLabel = `${enemyWinRate}% WR · ${enemyMatches}g (${enemyWins}W-${enemyLosses}L)`;

  return {
    stance,
    wrTier,
    wrMmrContrast,
    stanceBadge,
    enemyEdge,
    mmrDelta,
    wrDelta,
    teamMmr,
    enemyMmr,
    teamWinRate: rawTeamWr,
    enemyWinRate,
    teamWins,
    teamMatches,
    enemyWins,
    enemyMatches,
    winStreak,
    lossStreak,
    teamWrLabel,
    enemyWrLabel,
    teamGamesLabel,
    enemyGamesLabel
  };
}

export function rollDynamicOpponentMmr({
  teamMmr = 1000,
  allyMmr = null,
  allyName = '',
  allyFlag = '',
  allyMmrDelta = null,
  allyWinRate = null,
  allyMatches = null,
  gameId = 'arcade',
  winStreak = null,
  lossStreak = null,
  teamWins = null,
  teamMatches = null,
  rng = Math.random
} = {}) {
  const safePlayerMmr = Math.max(600, Math.min(2400, Math.round(Number(teamMmr) || 1000)));
  const hasDistinctAllyMmr = Number.isFinite(Number(allyMmr)) && Number(allyMmr) > 0;
  let safeAllyMmr = hasDistinctAllyMmr ? Math.max(600, Math.min(2400, Math.round(Number(allyMmr)))) : null;
  if (safeAllyMmr === null) {
    // Give EVERY AI Ally (fixed OR random!) their own slightly different individual MMR & Winrate!
    let aDelta = Math.round((rng() + rng() - 1) * 86);
    if (Math.abs(aDelta) < 12) aDelta = (rng() < 0.52 ? 1 : -1) * (14 + Math.floor(rng() * 28));
    safeAllyMmr = Math.max(600, Math.min(2400, safePlayerMmr + aDelta));
  }
  const resolvedAllyDelta = Number.isFinite(Number(allyMmrDelta)) ? Number(allyMmrDelta) : safeAllyMmr - safePlayerMmr;
  const resolvedAllyMatches =
    Number.isFinite(Number(allyMatches)) && Number(allyMatches) > 0
      ? Math.round(Number(allyMatches))
      : 8 + Math.floor(rng() * 29);
  const baseAllyWr = 50 + ((safeAllyMmr - 1000) / 1000) * 18 + (rng() + rng() - 1) * 16;
  const targetAllyWr =
    Number.isFinite(Number(allyWinRate)) && Number(allyWinRate) > 0
      ? Math.max(25, Math.min(88, Math.round(Number(allyWinRate))))
      : Math.max(32, Math.min(82, Math.round(baseAllyWr)));
  const resolvedAllyWins = Math.max(1, Math.min(resolvedAllyMatches - 1, Math.round((resolvedAllyMatches * targetAllyWr) / 100)));
  const resolvedAllyLosses = Math.max(0, resolvedAllyMatches - resolvedAllyWins);
  const resolvedAllyWinRate = Math.round((resolvedAllyWins / resolvedAllyMatches) * 100);
  const allyWrLabel = `${resolvedAllyWinRate}% WR · ${resolvedAllyMatches}g (${resolvedAllyWins}W-${resolvedAllyLosses}L)`;

  const safeTeamMmr = Math.round((safePlayerMmr + safeAllyMmr) / 2);
  const saved = getMatchStreak(gameId);
  const ws = Math.max(saved.winStreak, Math.max(0, Number(winStreak) || 0));
  const ls = ws > 0 ? 0 : Math.max(saved.lossStreak, Math.max(0, Number(lossStreak) || 0));

  // Merge passed task/combo W-L with persistent local streak store so real winrate is always accurate!
  const passedMatches = Math.max(0, Number(teamMatches) || 0);
  const passedWins = Math.min(passedMatches, Math.max(0, Number(teamWins) || 0));
  const usePassed = passedMatches > saved.matches || (passedMatches > 0 && passedMatches === saved.matches);
  const finalTeamMatches = usePassed ? passedMatches : saved.matches;
  const finalTeamWins = usePassed ? passedWins : saved.wins;
  const finalTeamLosses = Math.max(0, finalTeamMatches - finalTeamWins);
  const teamWinRate = finalTeamMatches > 0 ? Math.round((finalTeamWins / finalTeamMatches) * 100) : null;

  // Bell-curve organic matchmaking spread (-76 .. +76) + winrate pressure!
  const bellSpread = (rng() + rng() - 1) * 76;
  let bias = 0;
  if (ws === 1) bias = 16;
  else if (ws === 2) bias = 58;
  else if (ws === 3) bias = 108;
  else if (ws >= 4) bias = 148 + Math.min(95, (ws - 4) * 28);
  else if (ls === 2) bias = -48;
  else if (ls >= 3) bias = -88 - Math.min(45, (ls - 3) * 18);

  if (teamWinRate !== null && finalTeamMatches >= 3) {
    if (teamWinRate >= 72) bias += 24;
    else if (teamWinRate <= 36) bias -= 22;
  }

  let rawDelta = Math.round(bias + bellSpread);
  // Guarantee realistic mismatch so opponents aren't always the exact same MMR!
  if (Math.abs(rawDelta) < 14) {
    const dir = ws > 0 ? 1 : ls >= 2 ? -1 : rng() < 0.52 ? 1 : -1;
    rawDelta = dir * (18 + Math.round(rng() * 26));
  }
  // On 2+ win streak, always guarantee opponent is meaningfully HIGHER MMR!
  if (ws >= 2 && rawDelta < 25) {
    rawDelta = 25 + Math.round(rng() * 45) + (ws - 2) * 28;
  }

  const enemyMmr = Math.max(600, Math.min(2400, safeTeamMmr + rawDelta));
  const delta = enemyMmr - safeTeamMmr;
  const teamProf = getArenaAiProfile(safeTeamMmr);
  const enemyProf = getArenaAiProfile(enemyMmr);

  // Roll a believable, varied Enemy Squad Winrate & W-L season record tied to their MMR + natural ladder variance!
  const baseEnemyWr = 50 + ((enemyMmr - 1000) / 1000) * 18 + (delta > 0 ? Math.min(8, delta / 22) : Math.max(-6, delta / 28));
  const wrSpread = (rng() + rng() - 1) * 19;
  const targetEnemyWr = Math.max(30, Math.min(84, Math.round(baseEnemyWr + wrSpread)));
  const enemyMatches = 10 + Math.floor(rng() * 23); // 10..32 matches played
  const enemyWins = Math.max(2, Math.min(enemyMatches - 1, Math.round((enemyMatches * targetEnemyWr) / 100)));
  const enemyLosses = enemyMatches - enemyWins;
  const enemyWinRate = Math.round((enemyWins / enemyMatches) * 100);

  // Give BOTH Opponents their own slightly different individual MMR, Winrate & Season Record!
  const oppSplitDir = rng() < 0.5 ? 1 : -1;
  const oppSplitAmt = 15 + Math.floor(rng() * 44); // ±15..58 MMR apart from each other
  const opp1Mmr = Math.max(600, Math.min(2400, enemyMmr + oppSplitDir * oppSplitAmt));
  const opp2Mmr = Math.max(600, Math.min(2400, enemyMmr - oppSplitDir * oppSplitAmt));
  const buildIndivOpp = (indivMmr, shiftWr) => {
    const mCnt = 8 + Math.floor(rng() * 27); // 8..34 games
    const rawW = Math.max(28, Math.min(86, Math.round(enemyWinRate + shiftWr + (indivMmr - enemyMmr) * 0.12)));
    const wCnt = Math.max(1, Math.min(mCnt - 1, Math.round((mCnt * rawW) / 100)));
    const lCnt = Math.max(0, mCnt - wCnt);
    const wr = Math.round((wCnt / mCnt) * 100);
    return {
      mmr: indivMmr,
      deltaFromTeam: indivMmr - safeTeamMmr,
      matches: mCnt,
      wins: wCnt,
      losses: lCnt,
      winRate: wr,
      wrLabel: `${wr}% WR · ${mCnt}g (${wCnt}W-${lCnt}L)`
    };
  };
  const wrJitter = 4 + Math.floor(rng() * 11);
  const opp1 = buildIndivOpp(opp1Mmr, oppSplitDir * wrJitter);
  let opp2 = buildIndivOpp(opp2Mmr, -oppSplitDir * wrJitter);
  if (opp2.winRate === opp1.winRate) {
    opp2 = buildIndivOpp(opp2Mmr, -oppSplitDir * (wrJitter + 7));
  }

  const teamGamesLabel = `${finalTeamMatches} game${finalTeamMatches === 1 ? '' : 's'}`;
  const enemyGamesLabel = `${enemyMatches} game${enemyMatches === 1 ? '' : 's'}`;
  const teamWrLabel = finalTeamMatches > 0 ? `${teamWinRate}% WR · ${finalTeamMatches}g (${finalTeamWins}W-${finalTeamLosses}L)` : '0 games (New)';
  const enemyWrLabel = `${enemyWinRate}% WR · ${enemyMatches}g (${enemyWins}W-${enemyLosses}L)`;

  const provisional = {
    gameId,
    playerMmr: safePlayerMmr,
    allyMmr: safeAllyMmr,
    allyMmrDelta: resolvedAllyDelta,
    allyName: allyName || '',
    allyFlag: allyFlag || '',
    allyWinRate: resolvedAllyWinRate,
    allyMatches: resolvedAllyMatches,
    allyWins: resolvedAllyWins,
    allyLosses: resolvedAllyLosses,
    allyWrLabel,
    opp1,
    opp2,
    teamMmr: safeTeamMmr,
    enemyMmr,
    delta,
    winStreak: ws,
    lossStreak: ls,
    teamWins: finalTeamWins,
    teamLosses: finalTeamLosses,
    teamMatches: finalTeamMatches,
    teamWinRate,
    teamWrLabel,
    teamGamesLabel,
    enemyWins,
    enemyLosses,
    enemyMatches,
    enemyWinRate,
    enemyWrLabel,
    enemyGamesLabel
  };
  const evald = evaluateMatchupStance(provisional);

  let matchupTag = '⚔️ Even Match';
  let matchupCls = 'tag-gold';
  if (evald.wrMmrContrast === 'high_wr_lower_mmr') {
    matchupTag = `😱 ${teamWinRate}% WR Smurf Threat vs +${delta} MMR!`;
    matchupCls = 'tag-gold';
  } else if (evald.wrMmrContrast === 'low_wr_higher_mmr') {
    matchupTag = `⚡ Bounce-Back (${teamWinRate}% WR · Higher MMR)`;
    matchupCls = 'tag-crimson';
  } else if (delta >= 100 || (evald.stance === 'cocky' && enemyWinRate >= 68)) {
    matchupTag = ws >= 2 ? `👑 ${ws}W Streak · ${enemyWinRate}% WR Bosses!` : `👑 Boss Foes (${enemyWinRate}% WR)`;
    matchupCls = 'tag-crimson';
  } else if (evald.stance === 'cocky') {
    matchupTag = ws >= 2 ? `🔥 ${ws}W Streak · Tough Foes` : '🔥 Underdog Match';
    matchupCls = 'tag-crimson';
  } else if (evald.stance === 'intimidated') {
    matchupTag =
      teamWinRate !== null && teamWinRate >= 65
        ? `💚 Favored (${teamWinRate}% WR!)`
        : '💚 Favored Match';
    matchupCls = 'tag-emerald';
  } else if (ws >= 2) {
    matchupTag = `🔥 ${ws}W Streak!`;
    matchupCls = 'tag-gold';
  }

  return {
    ...provisional,
    stance: evald.stance,
    wrTier: evald.wrTier,
    wrMmrContrast: evald.wrMmrContrast,
    stanceBadge: evald.stanceBadge,
    enemyEdge: evald.enemyEdge,
    wrDelta: evald.wrDelta,
    teamRankIcon: teamProf.tierIcon,
    enemyRankIcon: enemyProf.tierIcon,
    teamProf,
    enemyProf,
    matchupTag,
    matchupCls
  };
}

export function setActiveMatchMmrBanner(matchup) {
  _activeMatchMmr = matchup && typeof matchup === 'object' ? matchup : null;
  return _activeMatchMmr;
}

export function getActiveMatchMmrBanner() {
  return _activeMatchMmr;
}

export function clearActiveMatchMmrBanner() {
  _activeMatchMmr = null;
}

export function renderTeamMmrMatchupHtml(matchup = _activeMatchMmr, { compact = false } = {}) {
  if (!matchup) return '';
  const diffTxt = matchup.delta > 0 ? `+${matchup.delta}` : `${matchup.delta}`;
  const diffCol = matchup.delta >= 30 ? '#fda4af' : matchup.delta <= -30 ? '#86efac' : '#fde047';
  const myWrChip =
    matchup.teamMatches > 0 && Number.isFinite(Number(matchup.teamWinRate))
      ? `<small style="color:${matchup.teamWinRate >= 60 ? '#86efac' : matchup.teamWinRate <= 42 ? '#fca5a5' : '#bae6fd'};">· ${matchup.teamWinRate}% WR (${matchup.teamMatches}g)</small>`
      : `<small style="color:#94a3b8;">· 0g New</small>`;
  const oppWrChip = Number.isFinite(Number(matchup.enemyWinRate))
    ? `<small style="color:${matchup.enemyWinRate >= 62 ? '#fda4af' : matchup.enemyWinRate <= 44 ? '#86efac' : '#fde68a'};">· ${matchup.enemyWinRate}% WR (${matchup.enemyMatches || 12}g)</small>`
    : '';
  const streakPill =
    matchup.winStreak >= 2
      ? `<span class="mmr-streak-chip">🔥 ${matchup.winStreak}W</span>`
      : '';
  const lineupSuffix = matchup.matchupLineupShort ? ` · ${matchup.matchupLineupShort}` : '';
  const allyMmrChip =
    matchup.allyMmr != null && matchup.allyName
      ? `<small style="color:#f9a8d4;"> · ${matchup.allyFlag || '🎲'} ${matchup.allyName.split(' ')[0]} ${matchup.allyMmr} (${matchup.allyWinRate || 50}%)</small>`
      : '';
  const allyTooltip =
    matchup.allyMmr != null && matchup.allyName
      ? ` | Ally ${matchup.allyFlag || ''} ${matchup.allyName}: ${matchup.allyMmr} MMR (${matchup.allyMmrDelta >= 0 ? '+' : ''}${matchup.allyMmrDelta} · ${matchup.allyWrLabel || `${matchup.allyWinRate || 50}% WR`})`
      : '';
  const oppsTooltip =
    matchup.opp1 && matchup.opp2
      ? ` [Opp1: ${matchup.opp1.mmr} MMR · ${matchup.opp1.wrLabel} | Opp2: ${matchup.opp2.mmr} MMR · ${matchup.opp2.wrLabel}]`
      : '';
  const tooltip = `${matchup.matchupTag}${lineupSuffix} | Team: ${matchup.teamMmr} MMR (You ${matchup.playerMmr || matchup.teamMmr} · ${matchup.teamWrLabel || '0 games (New)'})${allyTooltip} vs Opp: ${matchup.enemyMmr} MMR (${matchup.enemyWrLabel || `${matchup.enemyWinRate || 50}% WR · ${matchup.enemyMatches || 12}g`})${oppsTooltip}`;
  return `
    <span class="team-mmr-matchup-pill ${compact ? 'is-compact' : ''}" title="${tooltip}">
      <span class="tmm-blue">💙 Team <strong>${matchup.teamMmr}</strong> ${myWrChip}${allyMmrChip}</span>
      <span class="tmm-vs">vs</span>
      <span class="tmm-red">😈 Opp <strong>${matchup.enemyMmr}</strong> <small style="color:${diffCol};">(${diffTxt})</small> ${oppWrChip}</span>
      ${streakPill}
    </span>
  `;
}

// Device Suitability Registry:
// Controls automatic device filtering & clear control badges across Xbox Controller, PC Mouse+KB, and Phone Touch!
export const DEVICE_GAME_CATALOG = [
  // === FLAGSHIP 3D REALISTIC SPORTS, RPG & MOTORSPORT ARENAS ===
  {
    id: 'arcade_wow_3d',
    name: 'Velvet Azeroth 3D · 5-Player Cross-Faction WoW Dungeons',
    icon: '⚔️🏰',
    category: 'arena2v2',
    modeTag: '3D WebGL 5P Dungeons · Horde ⚔️ Alliance · Guild <Ascension> · Xbox Splitscreen',
    desc: 'True 3D World of Warcraft 5-Player Dungeon Crawler! Conquer 5 iconic 3D dungeons (Molten Core, Stratholme, Scarlet Monastery, Icecrown Citadel, Blackwing Lair — each with its own Mythic+ MMR!) across 10 playable classes (Tank / Healer / DPS), Horde × Alliance Cross-Faction Parties, Guild <Ascension> (Alter, Ciara & Chris), red 3D Boss AoE telegraphs & 2P Xbox Splitscreen!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Move · R-Stick Cam · [X/Y/B/RB] 4 Class Spells · [A] Dodge AoE! · Plug 2nd Pad or Toggle Splitscreen for 2P Couch!',
      kbMouse: 'WASD Move · Q/E Rotate Cam · [1][2][3][4] Class Spells · [Space] Dodge Boss AoE! · IJKL + [7-0/Enter] P2 Splitscreen!',
      touch: 'Landscape Touch Stick + 4 Class Spell Buttons + Dodge Roll!'
    }
  },
  {
    id: 'arcade_fifa_3d',
    name: 'Velvet FIFA 3D · 11v11 Champions & Playable Trainer',
    icon: '⚽🏟️',
    category: 'arena2v2',
    modeTag: '3D WebGL 11v11 · Auto-Sub & Playable Head Coach · MMR',
    desc: 'True 3D realistic floodlit stadium football with 11 vs 11 animated Velvet & Spotlight characters + 5 bench subs per team + 2 touchline Trainers! Play on the pitch while your AI Trainer auto-subs & shouts calls, OR play AS the Trainer calling formations, pressing tactics, touchline shouts & live substitutions!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Move · [A] Pass/Switch · [B] Shoot (Hold) · [Y] Lob · [X] Tackle · [RT] Sprint · [LB] Smart Sub · [RB] Camera',
      kbMouse: 'WASD/Arrows Move · [Space] Shoot · [J/E] Pass/Switch · [K] Lob · [Shift] Sprint · [1-4] Trainer Calls · [Tab] Subs · [C] Camera',
      touch: 'Landscape Touch Stick + Pass/Shoot/Lob Buttons + Live Trainer Tactical Bar & Sub Board!'
    }
  },
  {
    id: 'arcade_gt_3d',
    name: 'Velvet Gran Turismo 3D · 3-Race GT3 Team Championship',
    icon: '🏎️🌟',
    category: 'arena2v2',
    modeTag: '3D WebGL GT3 · 3-Race Team Grand Prix · 12 Cars · MMR',
    desc: 'Realistic 3D Gran Turismo GT3 Team Championship! Race 12 sculpted metallic supercars across a full 3-Race Grand Prix (Mount Fuji Sunset → Nurburg Alpine Ring → Tokyo Bay Midnight) with your Teammate in matching factory livery, trail-brake corners, slipstream drafting, Team Orders & Constructor Points!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Steer · [RT/A] Gas · [LT/B] Brake · [X] Overboost · [RB] Camera (Chase/Hood/Cockpit)',
      kbMouse: 'W/↑ Gas · S/↓ Brake · A/D Steer · [Space/Shift] Overboost · [T] Team Order · [C] Camera',
      touch: 'Auto-Gas Landscape Racing — Steer with Thumb + Tap Overboost & Brake!'
    }
  },
  {
    id: 'arcade_f1_3d',
    name: 'Velvet Formula 1 3D · 3-Race F1 Team World Grand Prix',
    icon: '🏎️💨',
    category: 'arena2v2',
    modeTag: '3D WebGL F1 · 3-Race Constructors GP · DRS/ERS/Pit · MMR',
    desc: 'Authentic 3D Formula 1 Constructors Grand Prix! Battle 12 open-wheel F1 cars with Titanium Halo, animated DRS rear wing, ERS hybrid boost, Pirelli Soft/Med/Hard tire wear & 2.2s Pit Stops across 3 iconic rounds (Monaco Riviera → Monza Temple of Speed → Yas Velvet Twilight) as a 2-Car Factory Team!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Steer · [RT/A] Gas · [LT/B] Brake · [X] ERS Boost · [Y] DRS Wing · [LB] Box Pit · [RB] T-Cam/Chase',
      kbMouse: 'W/↑ Gas · S/↓ Brake · A/D Steer · [Space] ERS · [E] DRS Wing · [P] Box Pit · [T] Team Radio · [C] Camera',
      touch: 'Auto-Gas Landscape F1 — Steer + Tap ERS/DRS & Express Box Pit!'
    }
  },
  {
    id: 'arcade_nba_hangtime_2v2',
    name: 'NBA Hangtime 3D Legends (2v2 · MJ, LeBron, Shaq, Kobe, Curry!)',
    icon: '🏀🔥',
    category: 'arena2v2',
    modeTag: '3D WebGL 2v2 Basketball · 8 All-Time NBA Legends · On Fire & Shatter Glass!',
    desc: 'High-flying 3D WebGL NBA Hangtime 2v2 Legends! Pick Michael Jordan, LeBron James, Shaquille O\'Neal, Kareem Abdul-Jabbar, Magic Johnson, Kobe Bryant, Stephen Curry, or Scottie Pippen for P1 & P2 — throw soaring Alley-Oops, shatter tempered-glass backboards, drain Curry logo 3s & Kareem Skyhooks, and ignite HE\'S ON FIRE & TEAM FIRE under floodlit stadium lights!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Move · [A/X] Shoot & Monster Dunk · [B] Pass / Alley-Oop / Steal · [RT/LB] Turbo & Shove · [Y] Block / Cam',
      kbMouse: 'WASD/Arrows Move · [Space/J] Shoot & Dunk · [E/K] Pass / Alley-Oop / Steal · [Shift] Turbo & Shove · [C] Cam',
      touch: 'Landscape Virtual Stick + Big SHOOT/DUNK, PASS/STEAL, TURBO & BLOCK Touch Buttons!'
    }
  },
  {
    id: 'arcade_rocket_league_3d',
    name: 'Velvet Rocket League 3D · Aerial Boost Soccar Arena',
    icon: '🚗⚽🚀',
    category: 'arena2v2',
    modeTag: '3D WebGL Soccar · Aerial Boost · Dodge Flips · Ball Cam · MMR',
    desc: 'Authentic 3D Rocket League car soccer with real controls! Drive, powerslide-drift, rocket-boost on ground AND fly through the sky for aerial goals, execute 360° directional dodge flips, grab 100-Boost corner canisters, pull off high-speed bump plays, toggle Ball Cam, and score 3D Goal Explosions in a huge stadium across 2v2, 3v3 & 1v1!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Steer/Pitch · [RT/LT] Gas/Rev · [B/RB] Rocket Boost · [A] Jump & Dodge Flip · [X/LB] Drift/Air-Roll · [Y] Ball Cam',
      kbMouse: 'W/S Gas/Pitch · A/D Steer · [J/LMB/R-Shift] Rocket Boost · [Space/RMB] Jump & Flip · [Shift] Drift · [Tab/C] Ball Cam',
      touch: 'Landscape Virtual Stick + Big BOOST, JUMP/FLIP, DRIFT & BALL CAM Touch Buttons!'
    }
  },
  {
    id: 'arcade_trackmania_3d',
    name: 'Velvet Trackmania 3D · Stunt Time-Attack & Team Cup',
    icon: '🏁⚡🚀',
    category: 'arena2v2',
    modeTag: '3D WebGL Stunt Racing · Turbos · Mega-Ramps · Ghosts & Medals · MMR',
    desc: 'High-speed 3D Trackmania stunt racing! Carve Neo-Drift hairpins, blast across Yellow Turbo Pads & Cyan Reactor Rings, launch off 3D Mega-Ramps with mid-air brake control, race live 3D Personal Best & Gold Ghosts, hit instant Checkpoint Respawn [Backspace] or 0.00s Restart [R], and chase Author Trackmaster Medals across 4 courses!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Steer · [RT/A] Gas · [LT/X] Drift & Air-Brake · [B/Y] Instant CP Respawn · [LB] Instant 0.00s Restart',
      kbMouse: 'W/↑ Gas · A/D Steer · [S/Space] Neo-Drift & Air-Brake · [Backspace] CP Respawn · [R] Instant Restart · [C] Cam',
      touch: 'Auto-Gas Landscape Stunt Racing — Left/Right Steer + Drift/Air-Brake + Instant CP & 0.0s Restart!'
    }
  },
  // === FLAGSHIP 2v2 XBOX & MULTIPLAYER MMR ARENAS ===
  {
    id: 'arcade_magic_2v2',
    name: 'Velvet Gathering 2v2 (Magic: Two-Headed Giant · 5 Colors · MMR)',
    icon: '🧙‍♂️🌲',
    category: 'arena2v2',
    modeTag: '2v2 Shared 30 HP · 5-Color Lands & Ramp · Ranked MMR',
    desc: 'Authentic Magic: The Gathering Two-Headed Giant 2v2! Play Lands, auto-tap 5-color Mana (☀️💧💀🔥🌲 + Dual Lands), ramp into colossal 12/12 Trample Titans with Mono-Green Druid & Golgari Dark Druid, cast Instants (Giant Growth, Lightning Bolt, Doom Blade, Dark Ritual) & battle through real Declare Attackers & Declare Blockers combat!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'LB/RB Browse Hand · [A] Play Land/Card · [X] Attack All / Auto-Block · [Y] Next Phase / End Turn · [B] Cancel',
      kbMouse: 'Click Cards (1–8) & Creatures · [A] Attack All · [B] Auto-Block · [Space/Enter] Next Phase · [Esc] Menu',
      touch: 'Direct Tap Lands, Spells, Attackers & Blockers — crisp MTG Arena feel on phone & tablet!'
    }
  },
  {
    id: 'arcade_hearthstone_2v2',
    name: 'Velvet Hearthstone 2v2 (36 Classes · Shared HP · MMR)',
    icon: '🃏🔥',
    category: 'arena2v2',
    modeTag: '2v2 Shared 50 HP · 36 Classes · Ranked MMR',
    desc: 'Authentic Hearthstone-style 2v2 tag-team card battle! Pick YOUR class & Partner class from ALL 36 Kawaii Classes (Dark Druid, Balmog, Estelle, Odetta, Pharsia, Raphaela, Valen, Zhaskor, Knight, Ninja, Mage, Necromancer, Thanos, Tigreon, Coder & more!) with unique 2-Mana Hero Powers, Shared 50 Team HP & Armor, 12-Minion Boards, Taunt/Charge/Rush/Divine Shield/Lifesteal/Poisonous & MMR-Scaled AI!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Stick/LB/RB Browse Cards & Minions · [A] Play/Attack · [Y] Hero Power · [X] End Turn · [B] Cancel',
      kbMouse: 'Click Cards (or Keys 1–8) & Minions · [H] Hero Power · [E] End Turn · [Esc] Menu',
      touch: 'Direct Tap Cards, Hero Power & Targets — super crisp on phone & tablet!'
    }
  },
  {
    id: 'velvet_spire',
    name: 'Velvet Spire (Slay the Spire 2 Co-Op)',
    icon: '🃏🗼',
    category: 'arena2v2',
    modeTag: '2P Dual-Hand Deckbuilder · 36 Kawaii Heroes',
    desc: 'Authentic Slay-the-Spire branching parchment map & simultaneous 2-Player Co-Op! Both hands visible live (Pad 1 plays P1 hand, Pad 2 plays P2 hand!), 36 Kawaii Hero classes, stackable double relics, per-class rewards & shops, potions, campfires & permadeath runs!',
    launchAttr: 'data-open-spire-hub',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Pad 1 = P1 Hand · Pad 2 = P2 Hand · LB/RB/Stick Pick Card · [A] Play · [X] Target · [Y] End Turn · [LT] Potion · [Start] Menu & Restart Run',
      kbMouse: 'Click Cards or Keys 1–7 · [Tab] Target · [E] End Turn · [Esc / ≡ Menu] Restart Run & Exit',
      touch: 'Tap Cards, Map Nodes & Potions directly · [≡ Menu] for Restart Run & Exit!'
    }
  },
  {
    id: 'arcade_ilonggo_lingo',
    name: 'Velvet Lingo · Ilonggo / Hiligaynon (Beginner)',
    icon: '🦉🌺',
    category: 'studio',
    modeTag: 'Duolingo-Style · 6 Units · Filipina Voice 🔊',
    desc: 'Learn authentic Iloilo Ilonggo / Hiligaynon from scratch! 18 beginner lessons (Greetings, Sweet Wife Phrases, Iloilo Food, Questions, Numbers 1–10 & Nurse Care), real Filipina neural audio (Normal & 🐢 Slow), Word-Bank, Match Pairs & Phrasebook (DE/EN)!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Stick/D-Pad Move · [A] Select · [X] Speak 🔊 · [Y] Check/Continue · [B] Undo/Back',
      kbMouse: 'Click or Keys 1–4 · [Enter] Check/Continue · [Space] Hear Pronunciation 🔊 · [Backspace] Undo',
      touch: 'Cozy One-Handed Portrait Duolingo Layout — Tap Cards, Tiles, Pairs & Audio!'
    }
  },
  {
    id: 'arcade_zerg_2v2',
    name: 'SwarmCraft 2 × Warcraft 3 · 7-Race 2v2 & 15 Co-Op Story Missions',
    icon: '🪳⚔️',
    category: 'arena2v2',
    modeTag: 'SC2 × WC3 · 105 Heroes · Auto-Base Action Mode on Phone & Xbox!',
    desc: 'All 7 SC2 & WC3 Races (Zerg, Terran, Protoss, Human, Orc, Night Elf, Undead) + 105 Race Heroes + 15 Sexy Co-Op Story Missions! On PC: full SC2 Grid Basebuilding & Macro. On Phone & Xbox: 100% Automated Basebuilding so you focus purely on steering your whole Army, cycling Heroes & unleashing Hero Spells!',
    devices: { kbMouse: 'ideal', xbox: 'ideal', touch: 'ideal' },
    controlHint: {
      kbMouse: 'Full Basebuilding + Grid [Q-T / A-G / Z-B] · Toggle [🏗️ Auto-Base] anytime for pure Army & Hero Spell action!',
      xbox: 'Auto-Base ON! L-Stick Steer Army · R-Stick Aim · [A] Charge · [X/Y] Hero Spells · [LB/RB] Cycle Hero · [RT] Army Burst · [B] Regroup',
      touch: 'Auto-Base ON! Floating Stick or Tap Map to Command Army · Tap Hero Cards to Cycle Caster · Big Spell 1/2, Charge & Burst Buttons!'
    }
  },
  {
    id: 'arcade_dust2',
    name: 'CS 1.6 de_dust2 2v2 3D (Wingman FPS)',
    icon: '🔫🏜️',
    category: 'arena2v2',
    modeTag: '3D FPS · A/B Bomb Sites · All Devices',
    desc: 'Authentic Counter-Strike 1.6 de_dust2 2v2 3D! Long A, Mid Doors, Catwalk, B Tunnels, C4 Plant/Defuse, M4A1-S, AK-47, AWP Sniper Scope, Deagle, HE Grenades & Headshots! Auto 2P Split-Screen on Xbox + Dual-Thumb Phone HUD!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Move · R-Stick Aim · [RT] Fire · [LT] AWP Scope · [X] Reload/Defuse · [Y/LB/RB] Weapons · [B] HE · [A] Hop',
      kbMouse: 'Click Aim (or Drag/Q-E) · WASD · LMB Fire · RMB Scope · 1-4 Weapons · R Reload · E Defuse · G Grenade',
      touch: 'Floating Move Stick + Drag Right Screen to Aim + Fire / Scope / Swap / Reload / Defuse HUD!'
    }
  },
  {
    id: 'arcade_mario_maker',
    name: 'Velvet Maker 2P (Mario Maker + Level Editor)',
    icon: '🍄🛠️',
    category: 'couple',
    modeTag: 'Level Editor + 2P Co-Op Platformer',
    desc: 'Build & play Super Mario Maker courses together! 64×14 scrolling Editor with 15 blocks & enemies (Goombas, Koopa Shells, Firebars, Springs, ? Blocks, Pipes), 3 themes, Custom Save Slots & instant 2-Player Co-Op with NSMB Bubble Rescue!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'EDIT: Stick Cursor · [A] Place · [B] Erase · [LB/RB] Tiles · [Y] Play 2P! | PLAY: Stick + [A] Jump · [X/RT] Run · [B] Bubble',
      kbMouse: 'EDIT: Click/Drag Paint · Right-Click Erase · 0-9 Tiles · [Space] Play! | PLAY: P1 WASD+Space · P2 Arrows+Enter',
      touch: 'EDIT: Tap/Drag Canvas + Tile Bar! | PLAY: Sleek Translucent Thumb Pad + Big Jump & Run Buttons!'
    }
  },
  {
    id: 'arcade_boggle_2v2',
    name: '2v2 Velvet Boggle Blitz (Shared-Board Word Hunt!)',
    icon: '🔤🎲',
    category: 'party',
    modeTag: '2v2 Shared Dice Board · 4×4 & 5×5 · EN & DE · Team Sync!',
    desc: 'Race 2v2 on a shared 4×4 or 5×5 letter dice board! Trace adjacent words together simultaneously with dual cursors, trigger Team Sync +1 combos, switch English or Deutsch dictionaries, and outscore the Evil Rival duo before the 2:00 clock runs out!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: '8-Way Stick/D-Pad Move · Hold/Tap [A/X] Chain · Release [A] or [RT/RB] Submit · [B] Undo · [Y] Clear',
      kbMouse: 'Click-Drag across adjacent dice OR type any word directly on keyboard + [Enter]!',
      touch: 'Swipe smoothly across adjacent dice (including diagonals!) and release to score!'
    }
  },
  {
    id: 'arcade_wordle',
    name: '2v2 Velvet Wordle Rush (Find All 4 Words!)',
    icon: '🔤💖',
    category: 'classic2v2',
    modeTag: '2v2 4-Word Race · Smart AI',
    desc: 'Race 2v2 against Evil Rivals to find ALL 4 hidden 5-letter words first! Every guess lights up all 4 boards at once with a 4-quadrant live keyboard, Smart Word chips & Shared Team Hint!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Stick Move Keys · [A] Type Letter · [X/B] Delete · [RT/RB] Submit · [LB] Smart Word · [Y] Team Hint',
      kbMouse: 'Type A–Z + Enter directly! Click keys, [Tab] Smart Word, or [💡 Team Hint]',
      touch: 'Tap 4-Quadrant QWERTY Keys & Smart Word Pills directly!'
    }
  },
  {
    id: 'arcade_bug_bomber',
    name: 'Bug Bomber 2v2 (90s Amiga/DOS Reborn)',
    icon: '🐞💣',
    category: 'arena2v2',
    modeTag: '2v2 1-Life · Chain-Blasts · Friendly Fire',
    desc: '1-Life Elimination 90s Amiga Bug Bomber 2v2 with FULL Friendly Fire! Solid bombs, turrets, generators & eggs ALL chain-explode! Zero caps with exponential costs — [A] Bomb · [B] Painter · [Y] Fighter · [X] Wall-Eater · [LB] Auto-Overcharge Gen · [LT] Turret · [RT] Wall · [RB] Proximity Mine!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'adapted' },
    controlHint: {
      xbox: '[A] Bomb · [B] Painter Egg · [Y] Fighter Egg · [X] Wall-Eater · [LB] Generator · [LT] Turret · [RT] Wall · [RB] Mine',
      kbMouse: 'WASD Move · [Space] Bomb · [1/Q] Painter · [2/E] Fighter · [3/C] Eater · [F] Generator · [T] Turret · [V] Wall · [Shift/M] Mine',
      touch: 'Move Stick + Tactical Egg/Build/Mine/Bomb Action Bar'
    }
  },
  {
    id: 'arcade_mvc2',
    name: 'Velvet vs. Shadow 2v2 (MvC2 + Ryu Moves!)',
    icon: '⚡🥊',
    category: 'arena2v2',
    modeTag: '2v2 Fighter · Motion Inputs',
    desc: 'Marvel vs. Capcom 2 4-fighter chaos with Character Select (pick 2 fighters!) & classic Ryu specials! Hadouken (↓↘→), Shoryuken (→↓↘/LB), Tatsumaki (↓↙←/LT), Throw, Parry & Shinku Hyper!',
    devices: { xbox: 'ideal', kbMouse: 'great', touch: 'adapted' },
    controlHint: {
      xbox: 'Stick/D-Pad + Motions: ↓↘→ Hadouken · →↓↘/LB Shoryuken · ↓↙←/LT Tatsu · Hold Back Block/Parry · [RB] Shinku Hyper!',
      kbMouse: 'WASD + Motions · [J] Punch · [K] Hadouken · [U] Shoryuken · [I] Tatsu · [L] Throw · [Space] Shinku Hyper!',
      touch: 'On-screen Fight Pad (Move / Jump / Combo / Specials / Hyper)'
    }
  },
  {
    id: 'arcade_contra',
    name: 'Contra Velvet 2v2 (Twin-Stick 360°)',
    icon: '🔫🔥',
    category: 'arena2v2',
    modeTag: '2v2 Twin-Stick Run & Gun',
    desc: 'Polished 60fps 2v2 Contra with smooth Right-Stick 360° laser aiming, Spread/Laser/Fire capsules, drop-through catwalks & multi-phase Mecha-Critic Boss!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'adapted' },
    controlHint: {
      xbox: 'L-Stick Run · R-Stick 360° Aim · [RT] Fire · [LT] Jump · [RB] Dash Roll · [LB] Spread Special · [Down+LT] Drop',
      kbMouse: 'WASD Run · Mouse 360° Aim/Fire · [Space] Jump · [Shift] Roll · [Q] Spread Burst',
      touch: 'Run Pad + Jump + Auto-Aim Rapid Fire Button'
    }
  },
  {
    id: 'arcade_pacman_256',
    name: 'PAC-MAN 256 · 2-Player Co-Op Glitch Maze!',
    icon: '🟡👻',
    category: 'fetzer',
    modeTag: '2P Endless Co-Op · 256 Glitch · Laser/Fire/Freeze · Revive Hearts',
    desc: 'Authentic 2-Player PAC-MAN 256! Outrun the rising 256 Glitch together, chain 256 Pac-Dots in a row for a screen-clearing Glitch Nuke, unleash Laser, Fire Trail, Freeze, Tornado, Bomb & Dot Magnet power-ups against Blinky/Pinky/Inky/Sue/Funky/Spunky, and grab 💖 Revive Hearts to rescue your partner!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Pad 1 Stick/D-Pad = P1 Pac-Man · Pad 2 Stick/D-Pad = P2 Ms. Pac-Man (Silky Corner Buffering!)',
      kbMouse: 'WASD = P1 Pac-Man · Arrow Keys = P2 Ms. Pac-Man · [P] Pause',
      touch: 'Swipe Anywhere or Tap Crisp Corner D-Pad!'
    }
  },
  {
    id: 'arcade_baby_puzzle',
    name: 'Super Puzzle Fighter 2v2 (4 Separate Wells · Real 2P!)',
    icon: '💎⚔️',
    category: 'arena2v2',
    modeTag: '2v2 Separate Boards · Power Gems · Chains · Counter Shield',
    desc: 'Real Super Puzzle Fighter 2v2! P1 and P2 each get their OWN completely separate 6×12 gem well and separate falling gem pairs against two Rival wells! Build 2×2+ Power Gems, detonate Crash Orbs & Rainbow Diamonds, cancel incoming Counter Gems for your teammate, and chain massive combos!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'great' },
    controlHint: {
      xbox: 'Each Pad Controls Its Own Well: Stick/D-Pad Move · [A/X] Rot L · [B/Y] Rot R · [Up/RB] Hard Drop · [Down] Soft Drop',
      kbMouse: 'P1 (Left Well): A/D Move · W/Q/E Rotate · Space Drop | P2 (2nd Well): Arrows + Enter Drop',
      touch: 'Swipe Left/Right/Down or Tap to Rotate on P1 Board!'
    }
  },
  {
    id: 'arcade_moba',
    name: 'Velvet Legends',
    icon: '⚔️🏰',
    category: 'arena2v2',
    modeTag: '1-Lane + Jungle 2v2 · 36 Kawaii Heroes',
    desc: 'Fast 1-lane 2v2 arena with playable North & South Jungle! Farm Blue/Red Buffs, slay Turtle & Dawn Lord, push turrets & unleash signature Ultimates!',
    phoneName: 'Mobile Velvet Legends',
    phoneIcon: '📱⚔️',
    phoneModeTag: '1 Grand Lane · Massive Scrolling Jungle',
    phoneDesc: '1 intense central lane surrounded by a HUGE scrolling North & South Jungle! Farm 16 camps (Buffs, Wolves, Raptors, Beetles, Crabs), slay Turtle & Dawn Lord, and aim skills with dual-thumb joysticks!',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Move · [A] Hero · [LT] Minion · [RT] Tower · [X] S1 · [Y] S2 · [B] Ult · [LB] Recall · [RB] Flicker',
      kbMouse: 'WASD Move · [Space/M/T] Hero/Minion/Tower · [Q/E/R] Skills & Ult · [B] Recall · [F] Flicker',
      touch: 'Big Scrolling Map · Dual-Thumb Stick · Drag-to-Aim Skill Joysticks · Hero / Minion / Tower Targeting!'
    }
  },
  {
    id: 'arcade_paperio',
    name: 'Velvet Territory 2v2 (Paper.io 2)',
    icon: '🎨📐',
    category: 'arena2v2',
    modeTag: '2v2 Smart AI · Escalating Respawn',
    desc: '60fps 360° ribbon capture against tactical trail-hunting Evil AI! Cut enemy ribbons (each death lengthens respawn!) & claim 65% territory together!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Left Stick 360° Steer · [A / RT] Speed Dash · [B] Shield Bubble',
      kbMouse: 'WASD or Mouse Cursor Steer · [Space] Dash · [Shift] Shield',
      touch: 'Drag Anywhere to Steer · Tap Dash / Shield'
    }
  },
  // === UPGRADED CLASSIC 2v2 ARCADES ===
  {
    id: 'arcade_tetris',
    name: 'Puyo-Tetris 2v2 Battle',
    icon: '🧱✨',
    category: 'classic2v2',
    modeTag: '2v2 vs Evil AI + Smart P2 AI',
    desc: 'Cute Puyo-Puyo Tetris with exact Xbox controls, Smart AI Partner if solo, AND live Evil Rival Team sending & receiving cute nuisance garbage!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'great' },
    controlHint: {
      xbox: 'L/R Move · Down Fast · Up Drop · A/X Rot L · B Rot R · LB Hold 1 · RB Hold 2 · LT Undo Own · Y/RT Skills',
      kbMouse: 'WASD / Arrows · Space Slam · C Hold 1 · V/Shift Hold 2 · Z Undo Own',
      touch: 'Big Cozy Touch Pads (Great Romantic Phone Tetris!)'
    }
  },
  {
    id: 'arcade_jewels',
    name: 'Bejeweled 2v2 Same-Battlefield',
    icon: '💎⚔️',
    category: 'classic2v2',
    modeTag: '2v2 Shared 8×8 Arena',
    desc: 'Blue Team (You + Partner/AI) vs Evil Red AI live on the SAME 8×8 gem battlefield! Race for faceted combos, steal Star-Bombs & win the Crystal Tug-of-War!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Hold [A]+Nudge OR R-Stick Flick · Blitz Y/B/A/X · [LB/RB] Hint',
      kbMouse: 'Click/Drag Gems · WASD + Space',
      touch: 'Direct Tap & Swap Gems (Super Snappy on Phone!)'
    }
  },
  {
    id: 'arcade_vase_smasher',
    name: 'Vase Smasher Endless (PvZ Xbox)',
    icon: '🏺🌻',
    category: 'classic2v2',
    modeTag: 'Co-Op Kawaii Garden · Hover Sun',
    desc: 'Illustrated PvZ seed packet cards, hover-to-collect glowing suns (cursor or mouse!), blinking defenders & authentic Xbox Vasebreaker controls!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'great' },
    controlHint: {
      xbox: 'Stick/D-Pad (Hover Collects Sun!) · [A] Smash/Plant · [B] Cancel/Dig · [LB/RB] Seed Cards · [LT/RT] Vacuum All Sun',
      kbMouse: 'Hover Sun to Collect · Click Vases & Seed Cards directly',
      touch: 'Tap Vases, Illustrated Seed Cards & Sun Orbs'
    }
  },
  {
    id: 'arcade_tennis',
    name: 'Sunset Doubles Tennis 2v2',
    icon: '🎾💖',
    category: 'classic2v2',
    modeTag: '2v2 Plush Chibi Doubles',
    desc: '60fps analog sunset doubles with Crown & Pink-Bow chibi paddles, smiling tennis ball & Velvet Smash!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'great' },
    controlHint: {
      xbox: 'Left Stick Smooth Vertical Glide · [A / RT] Velvet Smash',
      kbMouse: 'Mouse / W-S Glide · [Space] Smash',
      touch: 'Drag vertically on court'
    }
  },
  {
    id: 'arcade_jumprun',
    name: 'Heartstring Runners (Co-Op Jump n Run)',
    icon: '🏃‍♂️💞',
    category: 'couple',
    modeTag: 'Co-Op Platformer',
    desc: 'Cloud platforms, crowned & bowed chibi couple, fluttering scarves, Disco-Cat drones & stress-free rainbow rescue bubbles!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'great' },
    controlHint: {
      xbox: 'Left Stick Run · [A] Jump/Double-Jump · [X/B] Heart-Boost',
      kbMouse: 'A/D Run · Space Jump · Shift Boost',
      touch: 'Left / Right / Jump / Boost Touch Buttons'
    }
  },
  {
    id: 'arcade_merienda_kitchen',
    name: 'Midnight Merienda Kitchen Co-Op',
    icon: '🍲💖',
    category: 'couple',
    modeTag: 'Co-Op Cooking Dash',
    desc: 'Cook La Paz Batchoy, Pandesal, Halo-Halo & Calamansi Tea side-by-side and toss dishes with [X]!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'great' },
    controlHint: {
      xbox: 'Left Stick Walk · [A] Grab/Plate/Serve · [X] Toss Dish to Partner',
      kbMouse: 'Click Stations or WASD + Space / X',
      touch: 'Tap Stations directly to walk & serve'
    }
  },
  {
    id: 'arcade_heartbeat_harmony',
    name: 'Heartbeat Harmony (Couple Prompts)',
    icon: '🌌💞',
    category: 'couple',
    modeTag: 'Cozy Closeness Co-Op',
    desc: 'Glide winged Starlight Sprites into blooming lotus rings to unlock sweet real-life couple prompts!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Left Stick Glide · [A] Heart Sync',
      kbMouse: 'Mouse Move + Click',
      touch: 'Drag Sprite + Tap Sync'
    }
  },
  // === FETZER MEGA VAULT & COZY FAMILY LIFE ===
  {
    id: 'fetzer_kart',
    name: '3D Split-Screen Kart 2v2 (4 Grand Prix Tracks!)',
    icon: '🏎️🌈',
    category: 'fetzer',
    modeTag: '2× Long · 4 Varied Tracks · 3D Split-Screen',
    desc: 'Double-length 3D split-screen Mario Kart 64 2v2 across 4 distinct tracks: Velvet Meadow Raceway, Koopa Iloilo Beach, Frappe Snowland & Starlight Rainbow Road!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'great' },
    controlHint: { xbox: 'Stick Steer · [RT/A] Gas · [LT/B] Drift Boost · [X/Y] Item · [LB] Team Nitro', kbMouse: 'WASD Steer/Gas · [Shift] Drift · [Space] Item · [E] Team Nitro', touch: 'Steer + Drift + Item Tap' }
  },
  {
    id: 'fetzer_vampire',
    name: 'Vampire Velvet Survivors 2v2',
    icon: '🦇✨',
    category: 'fetzer',
    modeTag: '2v2 Auto-Shooter Horde',
    desc: 'Auto-firing orbiting hearts, garlic auras & star-wands! Collect XP gems, draft level-up cards & survive Evil Swarms together!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'Left Stick Move · [A] Pick Upgrade · [B] Nova Dash', kbMouse: 'WASD Move · Click Upgrade', touch: 'One-Thumb Joystick Move!' }
  },
  {
    id: 'fetzer_ambush',
    name: 'Infantry Ambush 2v2 (Wall-Bounce)',
    icon: '🚀⚡',
    category: 'fetzer',
    modeTag: '2v2 Shared HP · High-Speed Ricochet',
    desc: '2v2 twin-stick jetpack duel! Slam into neon walls & center bumpers to build Mach speed-bounce chains, with glossy floating HP bars & Shared Team HP!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'adapted' },
    controlHint: { xbox: 'L-Stick Move · R-Stick Aim · [RT/X] Plasma · [Y] Rocket · [A/B] Wall-Bounce Jetpack', kbMouse: 'WASD Move · Mouse Aim/Fire · [E] Rocket · [Space] Jetpack', touch: 'Dual Touch Controls' }
  },
  {
    id: 'fetzer_memes',
    name: 'Avoiding Memes 2v2 (Cartoon Detox)',
    icon: '📱🚫',
    category: 'fetzer',
    modeTag: '2v2 Illustrated Cartoon Dodge',
    desc: '2v2 vs Evil Influencer Duo! Dodge hand-drawn cracked doomscroll phones, ringing 99+ bells, troll clowns, algorithm eye drones & pop-up ads while grabbing Barako coffee!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'Stick Dodge · [A] Focus Dash · [B] Zen Shield', kbMouse: 'Mouse / WASD Dodge · [Space] Dash · [Shift] Shield', touch: 'Drag Anywhere to Dodge (Amazing on Phone!)' }
  },
  {
    id: 'fetzer_hangtime',
    name: 'Speedball 2 Velvet Arena 2v2',
    icon: '⚡🏈',
    category: 'fetzer',
    modeTag: '2v2 Steel-Ball · Auto Goalies',
    desc: 'Big metallic Speedball 2 arena! Brawl & tackle rivals for Shared Team HP knockouts, ricochet off bounce domes, light up ×2 wall stars & fire past Automatic Goalies!',
    devices: { xbox: 'ideal', kbMouse: 'great', touch: 'adapted' },
    controlHint: { xbox: 'Stick Move · [A/Y] Shoot Goal · [X] Tackle/Fight/Pass · [B/RT] Turbo Dash', kbMouse: 'WASD Move · [Space] Shoot · [E/J] Fight/Pass · [Shift] Turbo', touch: 'Arcade Sport Buttons' }
  },
  {
    id: 'fetzer_skate',
    name: 'THPS3 3D Split-Screen Skate 2v2 (Overtime Combos!)',
    icon: '🛹🔥',
    category: 'fetzer',
    modeTag: '3D Split-Screen · Finish Started Combo Overtime',
    desc: 'Tony Hawk Pro Skater 3 3D split-screen 2v2 with Overtime Combo Finish! When 50s expires everyone finishes their started combo — 12 rails, quarterpipes, Reverts [RT] & THPS3 Specials!',
    devices: { xbox: 'ideal', kbMouse: 'great', touch: 'great' },
    controlHint: { xbox: 'L-Stick Carve · R-Stick Cam · ↑↓/↓↑+Y(△) Sp.Grind/Man · ↓←/↓→+X(□)/B(○) Air Specials · [A] Ollie · [RT] Revert · [LB] Manual', kbMouse: 'WASD Taps + [L] Y/△ · [J] X/□ · [K] B/○ · [Space] Ollie · [E] Revert · [M] Manual', touch: 'THPS3 Split-Screen Trick Pad!' }
  },
  {
    id: 'fetzer_olymp_cards',
    name: 'Olymp Gods & 2v2 Class Card Duel',
    icon: '🏛️⚡',
    category: 'party',
    modeTag: '3-Boss Ladder · Class Surges · Creature Crush',
    desc: 'Battle Cerberus, Ares & Hades in a 3-stage Greek God & Creature Crush card ladder! Chain matching classes for +10 Olympic Surge with Mana, Shields, Burn & live Ally Auto-Assists!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad Pick Card · [A] Play Card · [X] End Turn + Ally Assist', kbMouse: 'Click cards to chain Class Surges + End Turn', touch: 'Tap cards to play & trigger Ally Assist!' }
  },
  {
    id: 'fetzer_tictacno',
    name: 'Tic-Tac-NO! (Chaos Sabotage Edition)',
    icon: '❌😈',
    category: 'party',
    modeTag: '1P AI or 2P Couch · Nuke, Lock & Swap Powers',
    desc: 'Chaotic sabotage Tic-Tac-Toe! Outsmart Gravity Drops, Ring Spins & Tile Swaps using 1-use 💣 Nuke, 🔒 Lock & 🔄 Swap sabotage powers in 1P vs Smart AI or 2P Couch!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad Move · [A] Place · [X] Nuke · [Y] Lock · [LB] Swap', kbMouse: 'Click cells & trigger Sabotage Powers!', touch: 'Tap grid cells & Chaos Powers!' }
  },
  {
    id: 'fetzer_chess_br',
    name: 'Battle Royale Chess Blitz (8×8 Lava Storm)',
    icon: '♟️🔥',
    category: 'party',
    modeTag: '4-Piece Royal Squad · Shrinking Crimson Storm',
    desc: 'Lead your ♔♕♘♖ Royal Squad across an 8×8 Battle Royale chessboard! Grab ⚡ Double Move & 👑 Promote power-ups and trap the Evil King inside the shrinking crimson lava ring!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad Cursor · [A] Select/Move · [LB/RB] Cycle Piece', kbMouse: 'Click your piece, then click any glowing emerald square!', touch: 'Tap pieces & glowing legal move tiles!' }
  },
  {
    id: 'fetzer_hashtag',
    name: 'Guess the Viral Hashtag (Reel Quiz)',
    icon: '📹#️⃣',
    category: 'party',
    modeTag: '12 Viral Clips · Streak Multiplier · 50:50',
    desc: 'Read hilarious viral TikTok/Reel clips (Iloilo nurse life, Couple Tetris, Marvel roasts, B99, Friends, Wrestling & more) and nail the trending hashtag with ×Streak bonuses & 50:50!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: '[A/B/X/Y] Instant Tag Answer · [LB] 50:50 Lifeline', kbMouse: 'Click trending hashtags + 50:50 lifeline', touch: 'Tap fast to build your viral streak!' }
  },
  {
    id: 'fetzer_rhyme',
    name: 'Rhyme Royale & Freestyle Lyric Lab',
    icon: '🎤🔥',
    category: 'party',
    modeTag: 'Rapid Rhyme Battle + Songwriter Finder',
    desc: 'Drop matching freestyle bars back-to-back in Rhyme Battle for Crowd Hype combos, OR open the Lyric Lab to generate instant rhymes & read-aloud love-song couplets!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: '[A/B/X/Y] Drop Matching Rhyme in Battle Mode!', kbMouse: 'Battle with clicks OR type any word in Lyric Lab!', touch: 'Tap rhymes or type custom lyric words!' }
  },
  {
    id: 'fetzer_story_tts',
    name: 'Words-With-AI Story Theater (Read Aloud!)',
    icon: '📖🗣️',
    category: 'party',
    modeTag: '6 Comedy Genres · Branching Twists · Voice TTS',
    desc: 'Co-write hilarious Rom-Com, Superhero, Iloilo Hospital, WWE, Trash TV or Multiverse stories with custom or random funny words, pick branching twists & hear them read aloud!',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'Press 🎲 Random Funny Words & hear the story read aloud!', kbMouse: 'Pick Genre, enter 4 funny words & hit Read Aloud!', touch: 'Great cozy phone storytelling with voice TTS!' }
  },
  {
    id: 'fetzer_journal',
    name: 'Cozy Couple Journal & Memory Book',
    icon: '📓💖',
    category: 'family',
    modeTag: 'Mood Stickers · Daily Prompts · Pinned Memories',
    desc: 'Save sweet daily gratitude notes, prayers, funny moments & date memories locally with cozy Mood Stickers, daily husband-wife prompts, mood filters & ⭐ Pinned favorites!',
    devices: { xbox: 'adapted', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'Best on Phone or PC for typing memories', kbMouse: 'Pick Mood, type note & pin your favorite memories!', touch: 'Cozy mobile memory diary saved locally!' }
  },
  {
    id: 'fetzer_mixed_dating',
    name: 'Real Star or AI Bot? (Turing Dating Show)',
    icon: '💘🤖',
    category: 'party',
    modeTag: 'Live Interrogation · 3 Hearts · Speed Bonus',
    desc: 'Interrogate quirky dating profiles with 3 live icebreaker questions (comfort food, sunset test, meme check) before swiping 💖 REAL STAR or 🤖 AI BOT!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: '[Y] Ask Clue Question · [A] Real Star · [X] AI Bot', kbMouse: 'Click interrogation clues, then swipe Real vs AI!', touch: 'Tap clue questions & swipe fast for bonus points!' }
  },
  {
    id: 'fetzer_family_home',
    name: 'Cozy Family Home Life Sim (Upload Photos!)',
    icon: '🏠👶💞',
    category: 'family',
    modeTag: 'Come Home From Work · Photo Spouse & Babies',
    desc: 'Walk home from work to your spouse & babies (upload your own real photos!), choose Husband/Wife/Partner, hug, play, cook OR have realistic couple fights & tender make-ups!',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Interact with Spouse & Kids', kbMouse: 'Upload photos + Click interactive Home scenes', touch: 'Upload phone camera photos directly!' }
  },
  // === QUIZ, SANCTUARY, VELVET DREAM, KINK & COUPLE GAMES (ALL IN ONE UNIFIED ARCADE!) ===
  {
    id: 'millionaire_quiz',
    name: 'Millionaire Quiz Chair (WWM & Klein gegen Groß!)',
    icon: '🧠💎',
    category: 'party',
    modeTag: '50:50 · Audience · 📞 Phone Nurse Wife',
    desc: 'Sit in the glowing Wer-wird-Millionär hot seat! Iloilo, Filipina nursing, Sitcoms, Marvel, Wrestling & CS trivia with 50:50, Audience Poll & 📞 Call Your Smart Wife Joker!',
    launchAttr: 'data-mv-open-quiz',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad Pick Answer · [A] Lock In · [X/Y] Jokers', kbMouse: 'Click A/B/C/D Answers & Jokers', touch: 'Tap Answers & Phone-a-Wife Joker!' }
  },
  {
    id: 'velvet_rap_studio',
    name: 'Velvet Beat & Rap Vocal Studio (Easy DAW)',
    icon: '🎙️🥁',
    category: 'studio',
    modeTag: 'Beat Maker · Auto-Sync · Noise Reduction · -14 LUFS',
    desc: 'Make your own Trap/Boom-Bap/Drill beat (or upload any beat with Auto-BPM), record rap vocals with 4-beat count-in, automatic latency & beat sync, real spectral noise reduction, studio vocal presets & -14 LUFS loudness mastering!',
    launchAttr: 'data-open-music-studio="audio"',
    devices: { xbox: 'adapted', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Best on PC or Phone with a microphone & headphones!',
      kbMouse: 'Click drum pads, hit ● REC RAP VOCALS, Auto-Sync & Export WAV or send to MV Editor!',
      touch: 'Tap beat pads, record rap bars on phone mic, auto-clean noise & master!'
    }
  },
  {
    id: 'velvet_mv_editor',
    name: 'Velvet BPM Music Video Editor',
    icon: '🎬🎵',
    category: 'studio',
    modeTag: 'Auto-BPM · 1-Click Beat Cuts · FX · .WebM Export',
    desc: 'Super easy BPM-locked Music Video Editor! Auto-detects song BPM, auto-cuts your videos, photos & built-in club scenes right on every 1, 2, 4, or 8 beats with Beat Zoom, Bass Flash, Color Grades, Lyric Captions & direct video export!',
    launchAttr: 'data-open-music-studio="video"',
    devices: { xbox: 'adapted', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Best on PC or Phone to upload clips & export video!',
      kbMouse: 'Upload song + clips, click ⚡ Auto-Cut to BPM, pick FX & Export .WebM!',
      touch: 'Upload phone clips/photos, pick 9:16 TikTok/Reels & auto-cut to BPM!'
    }
  },
  {
    id: 'velvet_dream_chat',
    name: 'Velvet Dream AI Chat (1-on-1 & Group Photos + Voice)',
    icon: '💋📸',
    category: 'couple',
    modeTag: 'Free-Text Chat · Live AI Photos · Real Voices',
    desc: 'OurDream-style romantic free-text 1-on-1 & multi-character Group Chats with any cast star — live AI situation photos + real expressive voices!',
    launchAttr: 'data-open-velvet-dream=""',
    devices: { xbox: 'adapted', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'Best on Phone or PC for free-text typing', kbMouse: 'Type freely, pick Group Cast & tap Photo/Voice!', touch: 'Smooth mobile chat with live AI photos & voice!' }
  },
  {
    id: 'cozy_sanctuary',
    name: 'Cozy Sanctuary · Gospel Karaoke, Nurse Triage & Harana',
    icon: '🌸🏥',
    category: 'couple',
    modeTag: 'Post-Shift Calm · Gospel/OPM · Nurse Care',
    desc: 'Warm post-shift sanctuary made for a Filipino gospel nurse! Sing Gospel & OPM Karaoke, run Backstage Nurse Triage, share Iloilo Harana & Merienda dates!',
    launchAttr: 'data-open-sanctuary',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Play Gospel Karaoke, Triage & Harana', kbMouse: 'Click any Sanctuary activity directly', touch: 'One-hand cozy touch layout!' }
  },
  {
    id: 'velvet_kinks',
    name: 'Velvet 12-Kink Dating Playground',
    icon: '✨🌹',
    category: 'couple',
    modeTag: '12 Consent-First Minigames · Custom Audio',
    desc: 'All 12 stylish, high-craft consent-first BDSM & romance dating minigames with bespoke canvas animations, sounds & Safeword comfort!',
    launchAttr: 'data-open-kink-playground="__CHAR__"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad/Stick + [A] Play any of the 12 experiences', kbMouse: 'Click & interactive controls per kink minigame', touch: 'Smooth touch sliders, rhythm & tap play!' }
  },
  {
    id: 'everyday_dynamics',
    name: 'Everyday Micro-Dynamics (9 Daily-Life Games)',
    icon: '☕💞',
    category: 'couple',
    modeTag: 'Harmless Daily Lead / Surrender / Switch',
    desc: '9 cozy, everyday dominance & sweetness minigames (coffee order, outfit pick, dinner table, hand-hold, bedtime wind-down) with bespoke cozy audio!',
    launchAttr: 'data-open-everyday-hub="__CHAR__"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Pick Lead / Surrender / Switch', kbMouse: 'Click any of the 9 daily-life scenes', touch: 'Relaxed portrait or landscape touch play!' }
  },
  {
    id: 'live_coop_scene',
    name: 'Live 2-Player Co-Op Story Scene',
    icon: '💑🎬',
    category: 'couple',
    modeTag: 'Simultaneous 2P Story Choices',
    desc: 'Interactive split-choice 2-Player Co-Op evening scenes on the same TV or across 2 phones — make romantic & dramatic studio choices together!',
    launchAttr: 'data-start-coop-scene',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'Pad 1 & Pad 2 pick choices together with [A]', kbMouse: 'Click P1 & P2 choices side-by-side', touch: 'Tap choices on your phone!' }
  },
  {
    id: 'couple_bridge',
    name: 'Couple Bridge & Date-Night Mood Matcher',
    icon: '🤝💖',
    category: 'couple',
    modeTag: 'Zero-Argument Golden Blends & Turn Tokens',
    desc: 'Different moods or opinions tonight? Pick both moods secretly to unlock Golden Blend dates, 2-Part Compromise Nights & Turn Tokens!',
    launchAttr: 'data-open-couple-bridge',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Pick Moods & Blends', kbMouse: 'Click secret picks & Golden Blends', touch: 'Pass phone or pick on 2 phones!' }
  },
  {
    id: 'karaoke_stage',
    name: 'Live Karaoke Stage & Vocal Timing Showdown',
    icon: '🎤✨',
    category: 'studio',
    modeTag: 'Live Rhythm Stage · International Cast',
    desc: 'Step onto the Velvet Spotlight stage! Host live karaoke sets with vocal-timing minigames, duets, crowd hype & star chemistry!',
    launchAttr: 'data-nav="karaoke" data-close-modal',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'Pad 1 [A/X] Gold Lane · Pad 2 [A/X] Rose Lane', kbMouse: 'Space (Gold Lane) & Enter (Rose Lane)', touch: 'Tap Left / Right lanes on the beat!' }
  },
  {
    id: 'gospel_opm_karaoke',
    name: 'Gospel Choir & Filipino OPM Karaoke',
    icon: '🙌🇵🇭',
    category: 'studio',
    modeTag: 'Gospel Praise & OPM Power Ballads · Duet Ready',
    desc: 'Sing Amazing Grace, Joyful Praise Anthem, or Even When Our Hair Turns Silver solo or harmonizing together as a duet!',
    launchAttr: 'data-launch-gospel-karaoke',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'Pad 1 & Pad 2 hit vocal beat prompts on [A]', kbMouse: 'Space / Enter on the glowing vocal beats', touch: 'Tap along to the gospel & OPM rhythm!' }
  },
  {
    id: 'fetzer_cards_party',
    name: 'Fetzer All-in-One Party Card Lounge',
    icon: '🃏🎉',
    category: 'party',
    modeTag: 'Quick-Switch Suite · Cards, Chess & Party Games',
    desc: 'Jump straight into the full quick-switch Fetzer party card lounge combining Olymp Cards, Tic-Tac-NO!, Chess BR & word games!',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Pick & Play any party table', kbMouse: 'Click between party games freely', touch: 'Tap to switch party tables!' }
  },
  {
    id: 'mygm_league',
    name: 'MyGM Pro-Wrestling Booker League',
    icon: '🤼🏆',
    category: 'empire',
    modeTag: 'Book Rivalries · Titles · Stipulations · Ratings',
    desc: 'Book main-event wrestling rivalries, championship title matches, promos, stipulations & PPV showdowns with your entire cast!',
    launchAttr: 'data-open-empire-sub="mygm"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Book Matches & Promos', kbMouse: 'Click wrestlers, promos & match stipulations', touch: 'Tap to book your wrestling PPV card!' }
  },
  {
    id: 'mega_ventures',
    name: 'Heroes, Superpowers & Gym Studio',
    icon: '🦸💪',
    category: 'empire',
    modeTag: 'Superpower Squad · Hero Missions · Gym',
    desc: 'Form a crime-fighting Superpower Squad, train at the Velvet Gym & send cast heroes on blockbuster rescue missions!',
    launchAttr: 'data-open-empire-sub="heroes"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Pick Hero Squad & Missions', kbMouse: 'Click superpowers, squad & gym training', touch: 'Tap to deploy your superpower squad!' }
  },
  {
    id: 'tv_movies_studio',
    name: 'TV, Ninja Warrior, Trash TV & Movie Director',
    icon: '📺🎬',
    category: 'empire',
    modeTag: 'Direct Hit Movies · Ninja Warrior · Reality TV',
    desc: 'Cast and direct blockbuster films, wild Ninja Warrior obstacle courses & viral Reality TV hits!',
    launchAttr: 'data-open-empire-sub="tvmovies"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Produce TV & Movies', kbMouse: 'Click formats, cast stars & premiere shows', touch: 'Tap to direct hit TV & movies!' }
  },
  {
    id: 'indie_game_maker',
    name: 'Indie Game Maker Studio',
    icon: '🎮💻',
    category: 'empire',
    modeTag: 'Ship Hit Games · Genres · Engines · Reviews',
    desc: 'Build and ship your own hit video games across RPG, RTS, Fighting & Cozy genres with critic scores & chart sales!',
    launchAttr: 'data-open-empire-sub="gamemaker"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Design & Ship Games', kbMouse: 'Pick genre, platform & ship hit games', touch: 'Tap to produce your studio games!' }
  },
  {
    id: 'sports_esports_clubs',
    name: 'Sports & Esports Club Manager (StarForge II & Pro League)',
    icon: '🚀⚽',
    category: 'empire',
    modeTag: 'StarForge II · TavernStone · Football · Basketball',
    desc: 'Coach championship Esports rosters & Pro Sports clubs to grand finals glory!',
    launchAttr: 'data-open-empire-sub="clubs"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Coach Clubs & Matches', kbMouse: 'Manage tactics, roster & tournament runs', touch: 'Tap to coach your esports & sports clubs!' }
  },
  {
    id: 'care_cs_landlord',
    name: 'Nursing Homes, CS Software Tech & Landlord Empire',
    icon: '🏢🩺',
    category: 'empire',
    modeTag: 'Care Homes · CS Startup · Real Estate Empire',
    desc: 'Build compassionate nursing homes, launch a computer-science software startup & manage luxury studio real estate!',
    launchAttr: 'data-open-empire-sub="ventures"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Expand Ventures', kbMouse: 'Invest & upgrade Care, CS Tech & Properties', touch: 'Tap to grow your empire ventures!' }
  },
  {
    id: 'police_vs_crime',
    name: 'Police 99 Precinct vs. Underworld Crime Ops',
    icon: '🚔🕶️',
    category: 'empire',
    modeTag: 'Precinct Busts · Crime Syndicates · Heists',
    desc: 'Run Brooklyn-style Police 99 detective busts or master high-stakes underworld operations!',
    launchAttr: 'data-open-empire-sub="orgs"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Assign Precinct & Ops', kbMouse: 'Click missions for Police 99 or Crime Ops', touch: 'Tap to launch precinct & crime ops!' }
  },
  {
    id: 'after_dark_shows',
    name: 'Casting & After-Dark Velvet Shows',
    icon: '🌙🎭',
    category: 'empire',
    modeTag: 'Late-Night Shows · VIP Casting · Ratings',
    desc: 'Produce bold late-night velvet showcases, cabaret specials & live VIP studio broadcasts!',
    launchAttr: 'data-open-empire-sub="shows"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Produce Late-Night Shows', kbMouse: 'Cast stars & broadcast velvet shows', touch: 'Tap to direct velvet broadcasts!' }
  },
  {
    id: 'bands_coaching',
    name: 'Band Manager & Stage Coaching',
    icon: '🎸🥁',
    category: 'empire',
    modeTag: 'Form Cast Bands · World Tours · Coaching',
    desc: 'Form rock, gospel, pop & jazz bands with your cast and coach them to sold-out arena tours!',
    launchAttr: 'data-open-empire-sub="bands"',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Manage Bands & Tours', kbMouse: 'Form bands, assign instruments & tour', touch: 'Tap to manage your cast bands!' }
  },
  {
    id: 'casting_audition',
    name: 'Casting Agency & Audition Cue Radar',
    icon: '🎬⭐',
    category: 'empire',
    modeTag: 'Scout 46+ Global Stars · Live Audition Minigame',
    desc: 'Scout and sign stars from 35+ countries around the globe and ace the live Audition Cue Radar minigame!',
    launchAttr: 'data-nav="casting" data-close-modal',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Audition & Sign Stars', kbMouse: 'Click stars & play live audition cues', touch: 'Tap to scout & audition global stars!' }
  },
  {
    id: 'event_ops',
    name: 'Live Event Showtime Desk',
    icon: '🥂🎪',
    category: 'empire',
    modeTag: 'VIP Galas · Rooftop Parties · Live Ops Minigame',
    desc: 'Host sold-out VIP galas and play the live Event Showtime Desk coordination minigame!',
    launchAttr: 'data-nav="events" data-close-modal',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Run Event Showtime Cues', kbMouse: 'Click cues to keep VIP gala hype at 100%', touch: 'Tap live showtime desk cues!' }
  },
  {
    id: 'musicals_stage',
    name: 'Broadway Musical Stage & Tech Console',
    icon: '🎭🎶',
    category: 'empire',
    modeTag: 'Rehearse & Premiere Original Musicals',
    desc: 'Cast leads, rehearse choreography & run the live spotlight console on Opening Night!',
    launchAttr: 'data-nav="musicals" data-close-modal',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Direct Musical Tech Cues', kbMouse: 'Click spotlight & sound cues on beat', touch: 'Tap musical stage cues live!' }
  },
  {
    id: 'dating_romance',
    name: 'Cast Bonds, 3-Stage Dates & Velvet Court',
    icon: '💫🌹',
    category: 'couple',
    modeTag: '46+ Global Cast · Interactive Dates · Romance Pulse',
    desc: 'Go on rich 3-stage interactive dates with all 46+ global cast members (including 20 new African & Asian muses!), build chemistry & invite them to your Velvet Court!',
    launchAttr: 'data-nav="dating" data-close-modal',
    devices: { xbox: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Choose Dates & Dialogue', kbMouse: 'Click any cast star to date, chat & bond', touch: 'Tap cast cards for dates & romance!' }
  },
  {
    id: 'conscience_ops',
    name: 'Legal vs. Illegal Conscience Ops (Karma Missions)',
    icon: '⚖️🕶️',
    category: 'empire',
    modeTag: 'Good Conscience vs. High-Heat Schemes',
    desc: 'Choose clean legal philanthropy or high-payout underworld schemes (Police Ops, Scam Busts, VIP Hustles) that ripple into future studio weeks!',
    launchAttr: 'data-open-conscience-hub',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Pick Crew & Operation', kbMouse: 'Click operations & watch Conscience/Heat shift', touch: 'Tap crew & legal/illegal ops!' }
  },
  {
    id: 'arcade_creature_crush',
    name: 'Creature Crush DCG (177 Karten · Grundspiel + Neu-Babylon!)',
    icon: '🎲💀',
    category: 'party',
    modeTag: '1v1 & 2v2 · Deck Editor · Arena Draft · Story Roguelike',
    desc: 'Das echte Creature Crush Dice-Card-Game mit allen 100 Grundspiel-Karten + 77 Expansion 1 Neu-Babylon Karten & Original-Artworks! Exakte Startwürfel-Summen, A/B/C-Zonen, 20-Karten Singleton Deck-Editor, 7→4 Arena-Draft & 4-Akt Story-Roguelike in 1v1 & 2v2!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: '[LB/RB] Modus/Taktik · [X] Deck Editor · [Y] Zug beenden · [A] Spielen',
      kbMouse: 'Klick Karte → B/A/C-Zone · Würfel einzeln vorauswählen · [Enter] Zug beenden',
      touch: 'Tippe Karte → Tippe Feldplatz · 2v2 Partner-Hand direkt antippbar!'
    }
  },
  {
    id: 'arcade_petty_ungodliness',
    name: 'Petty Ungodliness (Marvel Snap × Roguelike · 1v1 & 2v2)',
    icon: '🏛️✨',
    category: 'party',
    modeTag: '3 Places of Power · Fallen Retail Gods · 1v1 & 2v2',
    desc: 'Marvel Snap 3-lane tactics meets Petty Ungodliness roguelite! Play Gaia (Florist), Ares (Barista), Hermes (Courier), Hope, Hekate & Loreley across 8 Places of Power, awaken Hollow cards, trigger Central Rune drafts, SNAP for ×2 stakes & restore color to a gray world!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'D-Pad Pick Card · [LB/RB] Pick Place · [A] Play · [X] SNAP! · [Y] End Turn',
      kbMouse: 'Click Card → Click Place (or Keys 1/2/3 & Enter to End Turn)',
      touch: 'Tap Card + Tap Place of Power · Tap Ally Cards in 2v2 to Suggest!'
    }
  },
  {
    id: 'arcade_casting_studio_3d',
    name: '3D Casting Studio Lounge (Interactive 3D Models · All Cast!)',
    icon: '🎬🛋️',
    category: 'family',
    modeTag: '3D Cast Models · 360° Orbit · 3 Live Stars · Outfits & Poses',
    desc: 'Interactive 3D Casting Studio Lounge featuring sculpted anatomical 3D models for EVERY character in the cast! Portrait-matched UV-mapped 3D heads, 9 true 3D hairstyles, 5 swappable clothed studio outfits, tufted velvet sofa, volumetric spotlights & click-to-move room directing for 3 stars at once!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'L-Stick Walk Star · R-Stick Orbit 360° · [LB/RB] Switch Star · [A] Audition Line · [X] Outfit · [Y] Pose',
      kbMouse: 'Click Star to Select · Click Studio Floor/Couch to Move · Drag 360° Orbit · Wheel Zoom',
      touch: 'Tap Star · Tap Floor/Couch to Walk · Drag 360° Orbit · Switch 3D Outfits & Hair!'
    }
  },
  {
    id: 'arcade_soulcalibur_3d',
    name: 'Velvet Calibur 3D (Dreamcast 1v1 & 2v2 · Taki, Cervantes!)',
    icon: '⚔️🔥',
    category: 'arena2v2',
    modeTag: 'Dreamcast 3D Fighter · 1v1 & 2v2 · 8-Way Run · Ring-Out!',
    desc: 'Classic Sega Dreamcast SoulCalibur 1-style 3D weapon fighter! Master Taki, Cervantes, Mitsurugi, Sophitia, Nightmare, Ivy, Kilik, Xianghua, Astaroth & Yoshimitsu with 8-Way Run, Guard Impacts, Soul Arts & Ring-Outs in 1v1 or 2v2!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'great' },
    controlHint: {
      xbox: 'L-Stick 8-Way Run · [X/□] A Horiz · [Y/△] B Vert · [B/○] K Kick · [A/✕] Guard/Impact · [RB/R1] Soul Art · [RT/R2] Throw · [LB/L1] Charge',
      kbMouse: 'WASD 8-Way Run · [J] A Horiz · [K] B Vert · [L] K Kick · [Space] Guard/Impact · [U] Soul Art · [I] Throw · [O] Soul Charge',
      touch: '8-Way Thumbstick + 6-Button SoulCalibur Arcade Pad!'
    }
  },
  {
    id: 'arcade_brick_breaker',
    name: '2-Player Brick Breaker (Dual Paddles & Bosses)',
    icon: '🧱⚡',
    category: 'fetzer',
    modeTag: '2P Co-Op · Multi-Ball · Laser · 4 Boss Stages',
    desc: 'Classic dual-paddle Brick Breaker built for 2 players! Catch Multi-Ball, Wide Paddle, Fireball, Laser & Extra-Life drops to smash TNT chains and Boss Bricks across 4 stages!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Stick Move Paddle · [A] Launch Ball / Fire Laser',
      kbMouse: 'Mouse or A/D Move P1 · Arrows Move P2 · [Space] Launch/Laser',
      touch: 'Drag Paddle Directly Anywhere on Screen + Tap Launch/Laser!'
    }
  },
  {
    id: 'arcade_element_td',
    name: '2v2 Element TD (6 Elements & Dual Combos)',
    icon: '🔥💧',
    category: 'arena2v2',
    modeTag: '2v2 Tower Defense · 6 Elements · Interest Gold',
    desc: 'Build Fire, Water, Nature, Light, Dark & Earth towers — then unlock Dual-Element Combo Towers (Vapor, Poison, Magma, Nova, Disease, Quake), bank 10% Interest Gold & outlast Boss leaks!',
    devices: { xbox: 'great', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Stick Cursor · [A] Build/Upgrade · [LB/RB] Switch Element',
      kbMouse: 'Click Pads to Build/Upgrade Towers · Hotkeys [1-6] Elements',
      touch: 'Tap Build Pads & Element Buttons — clean mobile HUD!'
    }
  },
  {
    id: 'arcade_legion_td',
    name: '2v2 Legion TD (Auto-Battler & Merc Sends)',
    icon: '🛡️👹',
    category: 'arena2v2',
    modeTag: '2v2 Build/Battle · Mythium Sends · Team King',
    desc: 'Classic Warcraft III Legion TD 2v2! Place 6 auto-battling Fighters in Build Phase, train Workers for Mythium, send Snail/Brute/Hermit/Golem/Dragon mercs to overwhelm the Enemy King!',
    devices: { xbox: 'great', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'D-Pad Grid · [A] Deploy Fighter · [X] Train Worker · [Y] Send Merc',
      kbMouse: 'Click Grid Cells to Place Fighters + Hire Workers & Send Mercenaries',
      touch: 'Tap Grid to Deploy Fighters & Send Mercs to Enemy Lane!'
    }
  },
  {
    id: 'arcade_clash_royale',
    name: '2v2 Clash Royale (Twin-Bridge Arena)',
    icon: '👑⚡',
    category: 'arena2v2',
    modeTag: '2v2 Real-Time Cards · 12 Units/Spells · 2× Elixir',
    desc: 'Twin-Bridge 2v2 Clash Royale! Deploy Knight, Archers, Giant, Hog Rider, Valkyrie, Baby Dragon, P.E.K.K.A, Skeleton Army, Fireball & Zap with Shared 2× Elixir overtime to crush Princess & King Towers!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: '[LB/RB] Pick Card · Stick Aim Arena · [A] Deploy Card',
      kbMouse: 'Click Card [1-4] then Click Blue Half of Arena (or Anywhere for Spells!)',
      touch: 'Tap Card + Tap Lane to Deploy Troops & Cast Fireball/Zap!'
    }
  },
  {
    id: 'arcade_chess_2v2',
    name: '2v2 Bughouse Team Chess (Twin Boards + Drops!)',
    icon: '♟️👑',
    category: 'party',
    modeTag: '2v2 Bughouse Chess · Pass Captured Pieces!',
    desc: 'Authentic 2v2 Bughouse Chess on Twin Boards A & B! Full legal chess moves — every piece you capture immediately enters your teammate\'s Drop Reserve to parachute straight onto their board!',
    devices: { xbox: 'great', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Stick Cursor · [A] Select/Move · [Y] Drop Partner\'s Captured Piece',
      kbMouse: 'Click Piece or Reserve Chip, then Click Glowing Emerald Target Square',
      touch: 'Tap Pieces, Captured Drops & Glowing Legal Moves!'
    }
  },
  {
    id: 'arcade_sudoku_2v2',
    name: '2v2 Speed Sudoku Race (Dual Cursors Co-Op)',
    icon: '🔢⚡',
    category: 'party',
    modeTag: '2v2 Live Progress Race · Valid 9×9 Grids',
    desc: 'Race head-to-head against an Evil 2v2 duo on a fresh randomized 9×9 Sudoku! Dual cursors + AI partner hints let you team up to fill all 81 squares first without breaking your 3-heart streak!',
    devices: { xbox: 'great', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'D-Pad Cell · [LB/RB] Number · [A] Place · [Y] Partner Hint',
      kbMouse: 'Click Cell & Press Keys [1-9] (or Click Number Pad + Partner Hint)',
      touch: 'Tap Any Cell + Tap Large 1-9 Touch Keypad!'
    }
  },
  {
    id: 'arcade_chore_2v2',
    name: '2v2 Chore Rush Co-Op (Tidy & Clean Room!)',
    icon: '🧹✨',
    category: 'couple',
    modeTag: '2v2 Overcooked-Style Room Cleanup Race',
    desc: 'Frantic Overcooked-style 2v2 room cleanup! Grab Laundry→Hamper, Dishes→Sink, Books→Shelf, Cups→Recycling, Vacuum Dust, Mop Spills & Make the Bed faster than the Evil Slobs team!',
    devices: { xbox: 'ideal', xbox2: 'ideal', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'Left Stick Walk · [A] Grab/Drop/Clean · [B] Speed Dash',
      kbMouse: 'WASD / Arrows Move · [Space/E] Grab & Clean · [Shift] Dash',
      touch: 'Thumb Stick Walk + Big CLEAN & DASH Touch Buttons!'
    }
  },
  {
    id: 'real_life_tasks',
    name: 'Real-World Task, Chore & Habit Tracker',
    icon: '✅🌟',
    category: 'family',
    modeTag: 'Daily/Weekly Quests · Streaks · In-Game Cash!',
    desc: 'Track your real-world chores, study, workouts, couple goals & daily habits right here! Checking off real tasks earns Velvet Studio Cash, Reputation, Streak Bonuses & Voiced Partner Praise!',
    launchAttr: 'data-open-real-tasks',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: {
      xbox: 'D-Pad + [A] Check Off Real-World Tasks',
      kbMouse: 'Add custom Daily/Weekly/One-Time tasks & check them off for rewards',
      touch: 'Tap to check off real-life habits right from your phone!'
    }
  },
  {
    id: 'mastery_dojo',
    name: 'Skill Mastery Dojo & Pro/Grandmaster Trials',
    icon: '🥋👑',
    category: 'empire',
    modeTag: 'Personal Bests · 1.2× Pro · 1.35× Grandmaster',
    desc: 'Track S-Ranks & Mastery Tiers across every single minigame and activate Pro or Grandmaster precision trials!',
    launchAttr: 'data-open-mastery-dojo',
    devices: { xbox: 'great', kbMouse: 'ideal', touch: 'ideal' },
    controlHint: { xbox: 'D-Pad + [A] Select Trial Difficulty', kbMouse: 'Browse Mastery Tiers & launch any discipline', touch: 'Tap to set Pro/GM trials & track bests!' }
  }
];

export function getActiveInputCategory() {
  const gpCount = gamepad.getCount ? gamepad.getCount() : 0;
  if (gpCount >= 2) return 'xbox2';
  const prof = getDeviceProfile({ gamepadCount: gpCount });
  if (prof.id === 'xbox' || gpCount === 1) return 'xbox';
  if (prof.id === 'phone' || prof.id === 'tablet') return 'touch';
  return 'kbMouse';
}

const TWO_PAD_IDEAL_GAMES = new Set([
  'arcade_wow_3d', 'arcade_fifa_3d', 'arcade_gt_3d', 'arcade_f1_3d', 'arcade_nba_hangtime_2v2', 'arcade_rocket_league_3d', 'arcade_trackmania_3d', 'arcade_moba',
  'arcade_dust2', 'arcade_zerg_2v2', 'arcade_mario_maker', 'arcade_tetris', 'arcade_tennis',
  'arcade_jewels', 'arcade_wordle', 'arcade_magic_2v2', 'arcade_hearthstone_2v2',
  'arcade_bug_bomber', 'arcade_mvc2', 'arcade_contra', 'arcade_baby_puzzle', 'arcade_pacman_256', 'arcade_paperio',
  'fetzer_kart', 'fetzer_skate', 'fetzer_hangtime', 'fetzer_vampire', 'fetzer_ambush', 'fetzer_memes',
  'arcade_brick_breaker', 'arcade_element_td', 'arcade_legion_td', 'arcade_clash_royale',
  'arcade_chess_2v2', 'arcade_sudoku_2v2', 'arcade_boggle_2v2', 'arcade_chore_2v2', 'arcade_soulcalibur_3d', 'arcade_petty_ungodliness', 'arcade_creature_crush'
]);

export function getSuitabilityBadge(gameDef, deviceKey) {
  const isTwoPads = deviceKey === 'xbox2';
  const baseKey = isTwoPads ? 'xbox' : deviceKey;
  let rank = gameDef?.devices?.[deviceKey] || gameDef?.devices?.[baseKey] || 'great';
  if (isTwoPads) {
    if (TWO_PAD_IDEAL_GAMES.has(gameDef?.id)) rank = 'ideal';
    else if (gameDef?.category === 'empire' || gameDef?.category === 'studio') rank = 'optional';
  }
  const padFamily = gamepad?.getControllerLabel ? gamepad.getControllerLabel() : 'Controller';
  const devLabel = isTwoPads
    ? '2 Controllers'
    : deviceKey === 'xbox'
    ? padFamily
    : deviceKey === 'touch'
    ? 'Phone Touch'
    : 'Mouse + KB';
  if (rank === 'ideal') return { text: `✨ Ideal on ${devLabel}`, cls: 'tag-emerald', score: 3 };
  if (rank === 'great') return { text: `✓ Great on ${devLabel}`, cls: 'tag-gold', score: 2 };
  return { text: `🔧 Adapted for ${devLabel}`, cls: 'tag-violet', score: 1 };
}

const PLAYS_BY_INPUT_KEY = 'velvet_arcade_plays_by_input_v1';
const PREFS_BY_INPUT_KEY = 'velvet_arcade_prefs_by_input_v1';

function normalizeArcadeInputCat(inputCategory = null) {
  return ['xbox', 'xbox2', 'touch', 'kbMouse'].includes(inputCategory)
    ? inputCategory
    : getActiveInputCategory();
}

function loadPlaysByInputStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(PLAYS_BY_INPUT_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function loadPrefsByInputStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_BY_INPUT_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

function savePrefsByInputStore(store) {
  try {
    localStorage.setItem(PREFS_BY_INPUT_KEY, JSON.stringify(store));
  } catch {}
}

export function getArcadeGamePrefForInput(gameId, inputCategory = null) {
  const gid = String(gameId || '').trim();
  if (!gid) return null;
  const cat = normalizeArcadeInputCat(inputCategory);
  const store = loadPrefsByInputStore();
  const val = store?.[cat]?.[gid];
  return val === 'favorite' || val === 'dislike' ? val : null;
}

export function setArcadeGamePrefForInput(gameId, pref = null, inputCategory = null) {
  const gid = String(gameId || '').trim();
  if (!gid) return null;
  const cat = normalizeArcadeInputCat(inputCategory);
  const store = loadPrefsByInputStore();
  if (!store[cat] || typeof store[cat] !== 'object') store[cat] = {};
  if (pref === 'favorite' || pref === 'dislike') {
    store[cat][gid] = pref;
  } else {
    delete store[cat][gid];
  }
  savePrefsByInputStore(store);
  return store[cat][gid] || null;
}

export function toggleArcadeGameFavoriteForInput(gameId, inputCategory = null) {
  const cur = getArcadeGamePrefForInput(gameId, inputCategory);
  const next = cur === 'favorite' ? null : 'favorite';
  return setArcadeGamePrefForInput(gameId, next, inputCategory);
}

export function toggleArcadeGameDislikeForInput(gameId, inputCategory = null) {
  const cur = getArcadeGamePrefForInput(gameId, inputCategory);
  const next = cur === 'dislike' ? null : 'dislike';
  return setArcadeGamePrefForInput(gameId, next, inputCategory);
}

export function recordArcadePlayForInput(gameId, inputCategory = null) {
  const gid = String(gameId || '').trim();
  if (!gid) return 0;
  const cat = normalizeArcadeInputCat(inputCategory);
  const store = loadPlaysByInputStore();
  if (!store[cat] || typeof store[cat] !== 'object') store[cat] = {};
  store[cat][gid] = (Number(store[cat][gid]) || 0) + 1;
  try {
    localStorage.setItem(PLAYS_BY_INPUT_KEY, JSON.stringify(store));
  } catch {}
  return store[cat][gid];
}

export function getArcadePlayCountForInput(gameId, inputCategory, state = null) {
  const gid = String(gameId || '').trim();
  if (!gid) return 0;
  const cat = normalizeArcadeInputCat(inputCategory);
  const store = loadPlaysByInputStore();
  const localCount = Number(store?.[cat]?.[gid] || 0);

  // Also include historical matches recorded strictly for THIS exact input type in state.difficulty.tasksByDevice
  let stateMatches = 0;
  const tbd = state?.difficulty?.byPlayer?.p1?.tasksByDevice;
  if (tbd && typeof tbd === 'object') {
    const devKeys =
      cat === 'xbox2'
        ? ['xbox_2p']
        : cat === 'xbox'
        ? ['xbox']
        : cat === 'touch'
        ? ['phone', 'tablet']
        : ['pc'];
    devKeys.forEach((dk) => {
      const m = Number(tbd?.[dk]?.[gid]?.matches || 0);
      if (m > stateMatches) stateMatches = m;
    });
  }
  return Math.max(localCount, stateMatches);
}

// Per-Input-Combination Sorting (1 Controller, 2 Controllers, Phone, or Keyboard & Mouse):
// Strictly isolated per exact input bucket:
//   1) Favorited games pinned to top, Disliked games pushed to bottom
//   2) Play count on THIS exact input type (ignoring play counts from other input types!)
//   3) Suitability score for this input type
//   4) Catalog order
export function getGamesSortedForDevice(deviceFilter = 'auto', state = null) {
  const activeDev = deviceFilter === 'auto' ? getActiveInputCategory() : deviceFilter;
  const prefBucket = activeDev === 'all' ? getActiveInputCategory() : activeDev;
  const list = DEVICE_GAME_CATALOG.map((g, catalogIdx) => ({
    ...g,
    _catalogIdx: catalogIdx,
    prefOnInput: getArcadeGamePrefForInput(g.id, prefBucket),
    playsOnInput: deviceFilter === 'all' ? 0 : getArcadePlayCountForInput(g.id, activeDev, state),
    suitability: getSuitabilityBadge(g, prefBucket)
  }));
  const prefRank = (p) => (p === 'favorite' ? 2 : p === 'dislike' ? 0 : 1);
  if (deviceFilter === 'all') {
    return list.sort((a, b) => {
      const prefDiff = prefRank(b.prefOnInput) - prefRank(a.prefOnInput);
      return prefDiff !== 0 ? prefDiff : a._catalogIdx - b._catalogIdx;
    });
  }
  return list.sort((a, b) => {
    const prefDiff = prefRank(b.prefOnInput) - prefRank(a.prefOnInput);
    if (prefDiff !== 0) return prefDiff;
    const playDiff = (b.playsOnInput || 0) - (a.playsOnInput || 0);
    if (playDiff !== 0) return playDiff;
    const suitDiff = b.suitability.score - a.suitability.score;
    return suitDiff !== 0 ? suitDiff : a._catalogIdx - b._catalogIdx;
  });
}
