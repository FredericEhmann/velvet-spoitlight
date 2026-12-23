// Velvet & Spotlight — Empire Simulation Engine
// Powers MyGM Pro-Wrestling, Casting & After-Dark Shows, Indie Game Maker,
// Multi-Sport & Esports Clubs (StarForge II, TavernStone, etc.), and Realistic Quiz Consequences!

import { CHARACTERS } from '../data/characters.js';
import { grantCharacterExperience } from '../data/experiences.js';
import { getDifficultyProfile, recordDifficultyOutcome } from './difficulty.js';
import { getConductProfile } from './conduct.js';
import { getUniversalRoleFit, getWildcardComedyNote } from '../data/socialAndBands.js';
import {
  CLUB_DISCIPLINES,
  GAME_GENRES,
  GAME_PLATFORMS,
  SHOW_FORMATS,
  WRESTLING_BRAND_STYLES,
  WRESTLING_PROMOS,
  WRESTLING_STIPULATIONS,
  WRESTLING_STYLES,
  WRESTLING_TITLES,
  WRESTLING_UPGRADES,
  getCastWrestlingStyle,
  getStyleMatchupBonus
} from '../data/empire.js';
import {
  addSkillXp,
  getActiveActionsLeft,
  getActivePlayerObj,
  getCharBond,
  logEvent,
  saveState,
  spendActiveAction
} from './state.js';

function getCharDef(id) {
  return CHARACTERS.find((c) => c.id === id);
}

// =========================================================================
// SHARED DOMAIN-KNOWLEDGE QUIZ CONSEQUENCE EVALUATOR
// =========================================================================
export function evaluateQuizImpact(state, { topic, correct = 0, total = 3, askedIds = [], coopBonus = false }) {
  const emp = state.empire;
  if (askedIds.length) {
    emp.seenQuizIds = [...new Set([...(emp.seenQuizIds || []), ...askedIds])].slice(-26);
  }
  const ratio = total > 0 ? correct / total : 0;
  const coopBoost = coopBonus && correct >= 2 ? 0.1 : 0;

  let mult = 1.0;
  let ratingShift = 0;
  let credDelta = 0;
  let badge = '';
  let verdict = '';

  const cluelessFallout = {
    mygm: 'Backstage writers stared in stunned silence at your booking calls—the crowd chanted "BORING!" during dead air as Titan Apex Pro laughed all the way to the ratings bank.',
    casting_tv: 'Your camera & story producers had to scramble mid-shoot because your direction contradicted basic casting craft—the episode aired disjointed.',
    after_dark: 'Your Intimacy Coordinator had to halt filming to enforce proper boundary & lighting standards after your shaky prep answers—costing half the studio schedule!',
    gamemaker: 'Your engineers realized mid-sprint you were bluffing about core game design—launch shipped with clunky feel, scope bloat, and brutal Steam/store reviews.',
    rts: 'Your StarForge II captain muttered on hot-mic: "Did our owner just ask if floating 1,800 minerals earns bank interest?!" The squad tilted hard and got swept in 14 minutes.',
    cards: 'Your TavernStone roster watched in disbelief as your tournament strategy walked straight into every Turn-5 board wipe and banned the wrong deck.',
    moba_fps: 'Your 5v5 squad lost every objective setup and shattered their round economy following your baffled tactical calls—chat spammed "COACH DIFF!"',
    sports: 'Sports pundits roasted your bizarre tactical instructions on post-match TV while your exhausted players chased shadows for 90 minutes.'
  };

  const mastermindPraise = {
    mygm: 'The locker room erupted in respect—veterans called your card pacing & rivalry psychology pure Hall-of-Fame booking!',
    casting_tv: 'Executive producers were blown away by your eye for chemistry reads and story stakes—networks are fighting over syndication rights!',
    after_dark: 'Performers praised your rock-solid consent protocols, warm cinematic lighting, and protective leadership—word spread fast across VIP circles!',
    gamemaker: 'Your dev team felt genuinely understood—zero crunch, razor-sharp game feel, and critics raved about the craftsmanship!',
    rts: 'Your StarForge II ace grinned in the booth: "Finally, an owner who actually understands macro cycles, scouting timings, and splash counters!"',
    cards: 'Casters praised your squad\'s surgical Conquest bans, disciplined mulligans, and cold-blooded lethal math!',
    moba_fps: 'Broadcast analysts broke down your clean economy discipline and 60-second vision setups on the replay desk!',
    sports: 'Pundits hailed a tactical masterclass—your spacing, squad rotation, and late-game management dismantled the opposition!'
  };

  if (correct >= total) {
    mult = 1.22 + coopBoost;
    ratingShift = 18;
    credDelta = 10;
    badge = coopBoost > 0 ? '👑 Co-Op Visionary (3/3 +10% Team Bonus!)' : '👑 True Insider (3/3 Mastery)';
    verdict = mastermindPraise[topic] || 'Your crew respected your deep domain expertise—execution hit peak form!';
  } else if (ratio >= 0.65) {
    mult = 1.1 + coopBoost * 0.5;
    ratingShift = 8;
    credDelta = 4;
    badge = '✦ Sharp Strategist (2/3)';
    verdict = 'You spoke the crew\'s language cleanly—only one tiny hiccup, and the team executed smoothly.';
  } else if (correct === 1) {
    mult = 0.88;
    ratingShift = -10;
    credDelta = -5;
    badge = '⚠ Bluffing Through Prep (1/3)';
    verdict = 'Your staff exchanged uneasy glances as you guessed through most of the briefing—confidence and execution visibly sagged.';
  } else {
    mult = 0.72;
    ratingShift = -24;
    credDelta = -12;
    badge = '💥 Exposed as Clueless! (0/3)';
    verdict = cluelessFallout[topic] || 'Having zero grasp of the fundamentals triggered an avoidable disaster!';
  }

  emp.credibility[topic] = Math.max(5, Math.min(100, (emp.credibility[topic] || 50) + credDelta));
  return { correct, total, mult, ratingShift, credDelta, badge, verdict, newCredibility: emp.credibility[topic] };
}

// =========================================================================
// 1. MYGM PRO-WRESTLING LEAGUE SIMULATION
// =========================================================================
export function updateWrestlingBrand(state, { leagueName, brandStyle }) {
  const gm = state.empire.mygm;
  if (leagueName && leagueName.trim()) gm.leagueName = leagueName.trim().slice(0, 42);
  if (WRESTLING_BRAND_STYLES.some((b) => b.id === brandStyle)) gm.brandStyle = brandStyle;
  saveState(state);
  return { gm };
}

export function buyWrestlingTitle(state, titleId, initialHolderId = null) {
  const gm = state.empire.mygm;
  const def = WRESTLING_TITLES.find((t) => t.id === titleId);
  if (!def) return { error: 'Title not found.' };
  if (gm.ownedTitles[titleId]) return { error: `You already own the ${def.name}.` };
  if (state.cash < def.cost) return { error: `Need $${def.cost} to commission the ${def.name}.` };

  const signedIds = Object.values(state.roster).filter((r) => r.signed).map((r) => r.id);
  const holderId = initialHolderId && state.roster[initialHolderId] ? initialHolderId : signedIds[0] || 'elena';

  state.cash -= def.cost;
  gm.ownedTitles[titleId] = { holderId, prestige: def.prestige, defenses: 0 };
  state.reputation = Math.min(100, state.reputation + 3);
  logEvent(state, 'event', `🏆 Commissioned the ${def.name} for ${gm.leagueName}! Inaugural Champ: ${getCharDef(holderId)?.name}.`);
  saveState(state);
  return { def, holderId };
}

export function assignTitleHolder(state, titleId, holderId) {
  const gm = state.empire.mygm;
  if (!gm.ownedTitles[titleId]) return { error: 'Title not owned.' };
  gm.ownedTitles[titleId].holderId = holderId;
  saveState(state);
  return { ok: true };
}

export function upgradeWrestlingAsset(state, upgradeId) {
  const gm = state.empire.mygm;
  const def = WRESTLING_UPGRADES.find((u) => u.id === upgradeId);
  if (!def) return { error: 'Upgrade not found.' };
  const cur = gm.upgrades[upgradeId] || 0;
  if (cur >= def.maxLevel) return { error: `${def.name} is already maxed at Lv ${def.maxLevel}!` };
  const cost = Math.round(def.baseCost * (1 + cur * 0.65));
  if (state.cash < cost) return { error: `Need $${cost} to upgrade ${def.name} to Lv ${cur + 1}.` };

  state.cash -= cost;
  gm.upgrades[upgradeId] = cur + 1;
  state.reputation = Math.min(100, state.reputation + 2);
  logEvent(state, 'event', `🏟️ Upgraded ${gm.leagueName}'s ${def.name} to Lv ${cur + 1} ($${cost}).`);
  saveState(state);
  return { def, newLevel: cur + 1, cost };
}

export function toggleCastAlignment(state, charId) {
  const gm = state.empire.mygm;
  gm.alignments[charId] = gm.alignments[charId] === 'heel' ? 'face' : 'heel';
  saveState(state);
  return gm.alignments[charId];
}

export function getRivalry(state, idA, idB) {
  if (!idA || !idB || idA === idB) return null;
  const list = state.empire?.mygm?.rivalries || [];
  return list.find((r) => (r.aId === idA && r.bId === idB) || (r.aId === idB && r.bId === idA)) || null;
}

function bumpRivalry(state, idA, idB, delta = 1) {
  if (!idA || !idB || idA === idB) return 0;
  const list = state.empire.mygm.rivalries;
  let r = getRivalry(state, idA, idB);
  if (!r) {
    r = { aId: idA, bId: idB, heat: Math.max(1, Math.min(4, delta)) };
    list.unshift(r);
    if (list.length > 8) list.pop();
  } else {
    r.heat = Math.max(0, Math.min(4, r.heat + delta));
  }
  return r.heat;
}

export function getWrestlerPopularity(state, charId) {
  const gm = state.empire?.mygm;
  if (!gm) return 60;
  if (!gm.popularity) gm.popularity = {};
  if (typeof gm.popularity[charId] !== 'number') {
    const r = state.roster?.[charId];
    const def = getCharDef(charId);
    const base = Math.round(((r?.stats?.stagePresence || def?.stats?.stagePresence || 68) * 0.65) + ((r?.stats?.acting || 68) * 0.25) + (r?.signed ? 8 : 0));
    gm.popularity[charId] = Math.max(30, Math.min(96, base));
  }
  return gm.popularity[charId];
}

export function getWrestlerStamina(state, charId) {
  const r = state.roster?.[charId];
  const fat = Number(r?.fatigue || 0);
  return Math.max(0, Math.min(100, Math.round(100 - fat)));
}

export function restWrestlerInMyGM(state, charId) {
  const r = state.roster?.[charId];
  if (!r) return { error: 'Performer not found.' };
  const cost = 120;
  if (state.cash < cost) return { error: `Need $${cost} for Recovery Spa & Physio.` };
  state.cash -= cost;
  r.fatigue = Math.max(0, (r.fatigue || 0) - 32);
  r.morale = Math.min(100, (r.morale || 75) + 6);
  saveState(state);
  return { stamina: getWrestlerStamina(state, charId), cost };
}

export function scoreWrestlingMatch(state, { idA, idB, stipId, titleId = null }) {
  const gm = state.empire.mygm;
  const defA = getCharDef(idA);
  const defB = getCharDef(idB);
  const rA = state.roster[idA];
  const rB = state.roster[idB];
  if (!defA || !defB || !rA || !rB) return { stars: 2.0, notes: ['Missing performer'], breakdown: [] };

  const styleA = getCastWrestlingStyle(defA);
  const styleB = getCastWrestlingStyle(defB);
  const syn = getStyleMatchupBonus(styleA, styleB);
  const alignA = gm.alignments[idA] || 'face';
  const alignB = gm.alignments[idB] || 'face';
  const isHeelVsFace = alignA !== alignB;
  const contrastBonus = isHeelVsFace ? 0.85 : -0.60;

  const popA = getWrestlerPopularity(state, idA);
  const popB = getWrestlerPopularity(state, idB);
  const avgPop = Math.round((popA + popB) / 2);
  const popBase = 1.05 + (avgPop / 100) * 1.45; // 40 Pop -> 1.63★ base, 90 Pop -> 2.36★ base!

  const stamA = getWrestlerStamina(state, idA);
  const stamB = getWrestlerStamina(state, idB);
  const minStam = Math.min(stamA, stamB);
  const staminaDelta = minStam < 35 ? -0.75 : minStam < 55 ? -0.25 : minStam >= 78 ? 0.25 : 0;

  const rivalry = getRivalry(state, idA, idB);
  const rivalryHeat = rivalry ? rivalry.heat : 0;
  const rivalryBonus = rivalryHeat * 0.28;
  const stip = WRESTLING_STIPULATIONS.find((s) => s.id === stipId) || WRESTLING_STIPULATIONS[0];
  const brand = WRESTLING_BRAND_STYLES.find((b) => b.id === gm.brandStyle) || WRESTLING_BRAND_STYLES[0];

  let stipBonus = stip.ratingBonus;
  if (brand.bonus === 'gimmick' && stip.id !== 'singles') stipBonus *= 1.25;

  let titleBonus = 0;
  let titleDef = null;
  if (titleId && gm.ownedTitles[titleId]) {
    titleDef = WRESTLING_TITLES.find((t) => t.id === titleId);
    titleBonus = titleDef ? titleDef.ratingBonus : 0.4;
  }

  const stageBonus = (gm.upgrades['stage-rig'] || 0) * 0.14;
  const techBrandBonus = brand.bonus === 'rating' ? 0.4 : 0;
  const customRingBonus =
    defA?.specialization === 'ring_showstopper' || defB?.specialization === 'ring_showstopper' ? 0.4 : 0;

  const rawStars =
    popBase + syn.bonus + contrastBonus + staminaDelta + rivalryBonus + stipBonus + titleBonus + stageBonus + techBrandBonus + customRingBonus;
  const stars = Math.max(1.0, Math.min(5.0, Math.round(rawStars * 4) / 4));

  const breakdown = [
    {
      label: `${WRESTLING_STYLES[styleA].icon} ${WRESTLING_STYLES[styleA].label} vs ${WRESTLING_STYLES[styleB].icon} ${WRESTLING_STYLES[styleB].label}`,
      delta: syn.bonus,
      tone: syn.tier === 'perfect' ? 'emerald' : syn.tier === 'good' ? 'gold' : 'crimson',
      why: syn.reason
    },
    {
      label: isHeelVsFace ? '😈 Heel vs 🌟 Face' : `⚠️ ${alignA.toUpperCase()} vs ${alignB.toUpperCase()}`,
      delta: contrastBonus,
      tone: isHeelVsFace ? 'emerald' : 'crimson',
      why: isHeelVsFace
        ? 'Classic Good vs. Evil crowd heat! Fans loudly cheer the Face & boo the Heel.'
        : 'Always book Heel vs. Face! Flip one star in the Roster Strip or book a Shocking Turn promo.'
    },
    {
      label: `⭐ Avg Popularity: ${avgPop}/100 (${popA} & ${popB})`,
      delta: Number((popBase - 1.5).toFixed(2)),
      tone: avgPop >= 75 ? 'emerald' : avgPop >= 58 ? 'gold' : 'violet',
      why: avgPop >= 75 ? 'Megastar draw — massive crowd pop & ticket sales!' : 'Build Popularity with promos & 4★ wins!'
    },
    {
      label: `🔋 Min Stamina: ${minStam}% (${stamA}% & ${stamB}%)`,
      delta: staminaDelta,
      tone: minStam < 35 ? 'crimson' : minStam < 55 ? 'gold' : 'emerald',
      why: minStam < 35
        ? '🩸 INJURY RISK! Star is exhausted — rest them or use Recovery Spa before booking!'
        : minStam >= 78
        ? 'Peak freshness — explosive high-tempo finishing sequence!'
        : 'Solid match fitness — keep an eye on Stamina for hardcore stipulations.'
    }
  ];
  if (rivalryHeat > 0) {
    breakdown.push({ label: `🔥 Rivalry Lv.${rivalryHeat}`, delta: rivalryBonus, tone: 'gold', why: 'Heated ongoing feud boosts crowd investment!' });
  }
  if (titleDef) {
    breakdown.push({ label: `🏆 ${titleDef.name}`, delta: titleBonus, tone: 'gold', why: 'Championship stakes turn the crowd electric!' });
  }

  const notes = breakdown.map((b) => `${b.label} (${b.delta >= 0 ? '+' : ''}${b.delta.toFixed(2)}★) — ${b.why}`);
  return { stars, notes, breakdown, stip, titleDef, rivalryHeat, avgPop, minStam, isHeelVsFace, syn };
}

export function getRecommendedMyGMMatchups(state, limit = 4) {
  const gm = state.empire?.mygm;
  if (!gm) return [];
  const pool = [...CHARACTERS]
    .filter((c) => state.roster?.[c.id])
    .sort((a, b) => (Number(state.roster[b.id]?.signed) - Number(state.roster[a.id]?.signed)) || (getWrestlerPopularity(state, b.id) - getWrestlerPopularity(state, a.id)))
    .slice(0, 18);

  const recs = [];
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const a = pool[i];
      const b = pool[j];
      const stA = getWrestlerStamina(state, a.id);
      const stB = getWrestlerStamina(state, b.id);
      if (stA < 35 || stB < 35) continue;
      const sc = scoreWrestlingMatch(state, { idA: a.id, idB: b.id, stipId: 'singles' });
      if (!sc.isHeelVsFace || sc.syn.bonus <= 0) continue;
      recs.push({ a, b, score: sc });
    }
  }
  recs.sort((x, y) => (y.score.stars - x.score.stars) || (y.score.avgPop - x.score.avgPop));
  const used = new Set();
  const picked = [];
  for (const r of recs) {
    if (picked.length >= limit) break;
    if (used.has(r.a.id) && used.has(r.b.id)) continue;
    picked.push(r);
    used.add(r.a.id);
    used.add(r.b.id);
  }
  return picked;
}

export function runMyGMShow(
  state,
  { openerA, openerB, openerStip, promoType, promoSpeaker, promoTarget, mainA, mainB, mainStip, titleId, quizResult }
) {
  if (getActiveActionsLeft(state) <= 0) return { error: `${getActivePlayerObj(state).name} has no work slots left this week!` };
  if (!openerA || !openerB || openerA === openerB) return { error: 'Pick two different performers for the Opening Match.' };
  if (!mainA || !mainB || mainA === mainB) return { error: 'Pick two different performers for the Main Event.' };

  const gm = state.empire.mygm;
  const oStip = WRESTLING_STIPULATIONS.find((s) => s.id === openerStip) || WRESTLING_STIPULATIONS[0];
  const mStip = WRESTLING_STIPULATIONS.find((s) => s.id === mainStip) || WRESTLING_STIPULATIONS[0];
  const stipCost = oStip.cost + mStip.cost;
  if (state.cash < stipCost) return { error: `Need $${stipCost} to fund match stipulations & stunt rigging.` };

  spendActiveAction(state);
  state.cash -= stipCost;

  const quizEval = evaluateQuizImpact(state, { topic: 'mygm', ...(quizResult || { correct: 2, total: 3 }) });
  const brand = WRESTLING_BRAND_STYLES.find((b) => b.id === gm.brandStyle) || WRESTLING_BRAND_STYLES[0];

  // 1. Resolve Promo Segment first so any rivalry heat / alignment turn feeds the card!
  const promo = WRESTLING_PROMOS.find((p) => p.id === promoType) || WRESTLING_PROMOS[0];
  const spDef = getCharDef(promoSpeaker) || getCharDef(mainA);
  const tgDef = getCharDef(promoTarget) || getCharDef(mainB);
  let promoHeadline = '';
  let promoScore = 62 + ((state.roster[spDef.id]?.stats.stagePresence || 70) - 60) * 0.6 + promo.hype;
  if (brand.bonus === 'promo') promoScore += 10;

  if (promo.id === 'turn') {
    const newAlign = toggleCastAlignment(state, spDef.id);
    const heat = bumpRivalry(state, spDef.id, tgDef.id, 1);
    promoHeadline = `😱 SHOCKING ${newAlign.toUpperCase()} TURN! ${spDef.name} betrayed ${tgDef.name} on live mic (Feud Lv ${heat})!`;
  } else if (promo.id === 'crowd-pop') {
    if (state.roster[spDef.id]) state.roster[spDef.id].morale = Math.min(100, state.roster[spDef.id].morale + 10);
    promoHeadline = `❤️ ${spDef.name} brought the arena to its feet with a heartfelt crowd promo (+10 Morale & fan loyalty)!`;
  } else {
    const heat = bumpRivalry(state, spDef.id, tgDef.id, promo.heatGain);
    promoHeadline = `${promo.name}: ${spDef.name} confronted ${tgDef.name} — rivalry ignited to Level ${heat}!`;
  }

  // 2. Score Opener & Main Event
  const opener = scoreWrestlingMatch(state, { idA: openerA, idB: openerB, stipId: openerStip, titleId: null });
  const main = scoreWrestlingMatch(state, { idA: mainA, idB: mainB, stipId: mainStip, titleId: titleId || null });

  // Apply quiz credibility multiplier to show stars!
  const quizStarShift = quizEval.ratingShift / 22; // ~ +0.8★ on 3/3, -1.1★ on 0/3
  const openerStars = Math.max(1.0, Math.min(5.0, Math.round((opener.stars + quizStarShift * 0.5) * 4) / 4));
  const mainStars = Math.max(1.0, Math.min(5.0, Math.round((main.stars + quizStarShift * 0.85) * 4) / 4));
  const showStars = Math.max(1.0, Math.min(5.0, Math.round((openerStars * 0.34 + (promoScore / 22) * 0.16 + mainStars * 0.5) * 10) / 10));

  // Determine Main Event Winner & Championship Change / Defense
  const rMainA = state.roster[mainA];
  const rMainB = state.roster[mainB];
  const scoreA = rMainA.stats.stagePresence + rMainA.stats.acting + Math.random() * 14;
  const scoreB = rMainB.stats.stagePresence + rMainB.stats.acting + Math.random() * 14;
  const mainWinnerId = scoreA >= scoreB ? mainA : mainB;
  const mainWinnerDef = getCharDef(mainWinnerId);
  let titleHeadline = '';
  if (titleId && gm.ownedTitles[titleId]) {
    const tObj = gm.ownedTitles[titleId];
    const tDef = WRESTLING_TITLES.find((t) => t.id === titleId);
    const oldChamp = tObj.holderId;
    if (oldChamp !== mainWinnerId) {
      tObj.holderId = mainWinnerId;
      tObj.defenses = 0;
      tObj.prestige = Math.min(100, tObj.prestige + 4);
      titleHeadline = `🏆 NEW CHAMPION! ${mainWinnerDef.name} captured the ${tDef.name}!`;
    } else {
      tObj.defenses += 1;
      tObj.prestige = Math.min(100, tObj.prestige + 3);
      titleHeadline = `🏆 AND STILL! ${mainWinnerDef.name} defended the ${tDef.name} (Defense #${tObj.defenses})!`;
    }
  }

  // Apply WWE 2K26 Stamina Drain, Popularity Growth & Auto-Rest for Unbooked Stars!
  const medReduction = 1 - (gm.upgrades['med-bay'] || 0) * 0.2;
  const bookedSet = new Set([openerA, openerB, mainA, mainB]);
  const bumpPop = (cid, delta) => {
    const cur = getWrestlerPopularity(state, cid);
    gm.popularity[cid] = Math.max(20, Math.min(100, cur + delta));
  };
  bumpPop(spDef.id, 5); // Promo speaker gains +5 Popularity!
  [openerA, openerB].forEach((id) => {
    if (state.roster[id]) {
      state.roster[id].fatigue = Math.min(100, (state.roster[id].fatigue || 0) + Math.round((oStip.fatigue + 5) * medReduction));
      bumpPop(id, openerStars >= 4.0 ? 5 : openerStars >= 3.0 ? 2 : -1);
      grantCharacterExperience(state.roster[id], 'ring_stunts', 12);
    }
  });
  [mainA, mainB].forEach((id) => {
    if (state.roster[id]) {
      state.roster[id].fatigue = Math.min(100, (state.roster[id].fatigue || 0) + Math.round((mStip.fatigue + 6) * medReduction));
      bumpPop(id, id === mainWinnerId ? (mainStars >= 4.0 ? 8 : 5) : (mainStars >= 4.0 ? 4 : 1));
      grantCharacterExperience(state.roster[id], 'ring_stunts', 16);
    }
  });
  // Unbooked stars recover +26 Stamina automatically while resting!
  Object.keys(state.roster || {}).forEach((cid) => {
    if (!bookedSet.has(cid) && state.roster[cid]?.fatigue > 0) {
      state.roster[cid].fatigue = Math.max(0, state.roster[cid].fatigue - 26);
    }
  });

  // Rival Promotion Weekly Ratings War (dynamically scaled by Per-Task MyGM MMR!)
  const diff = getDifficultyProfile(state, { taskId: 'mygm', coopTogether: Boolean(state.coop?.enabled) });
  const rivalStars = Math.max(
    1.8,
    Math.min(4.9, Number((3.0 + ((state.week * 7 + gm.showsRun * 3) % 13) * 0.11 + diff.rivalStarsDelta).toFixed(1)))
  );
  const broadcastMult = 1 + (gm.upgrades['broadcast-crew'] || 0) * 0.16;
  const wonRatingsWar = showStars * (1 + (gm.upgrades['broadcast-crew'] || 0) * 0.04) >= rivalStars;
  const diffShift = recordDifficultyOutcome(state, wonRatingsWar && quizEval.correct >= 2, 1.1, {
    taskId: 'mygm',
    scorePct: Math.min(100, Math.round(showStars * 20)),
    coopTogether: Boolean(state.coop?.enabled)
  });

  const baseFanDelta = Math.round(((showStars - 2.6) * 1450 + (gm.upgrades['stage-rig'] || 0) * 260) * broadcastMult * quizEval.mult);
  const fanDelta = wonRatingsWar ? Math.max(450, baseFanDelta) : Math.min(baseFanDelta, -400);
  gm.fans = Math.max(4000, gm.fans + fanDelta);
  gm.rivalFans = Math.max(5000, gm.rivalFans + (wonRatingsWar ? -Math.round(Math.abs(fanDelta) * 0.35) : 950));
  gm.showsRun += 1;

  // Revenue calculation (Gate + Pyro + Title Draw + Merch/PPV + High-Stakes Flow Bonus!)
  const pyroMult = 1 + (gm.upgrades['pyro-fx'] || 0) * 0.12 + (brand.bonus === 'money' ? 0.16 : 0);
  const merchBonus = (gm.upgrades['merch-ppv'] || 0) * 240;
  const titleRev = titleId && gm.ownedTitles[titleId] ? (WRESTLING_TITLES.find((t) => t.id === titleId)?.revBonus || 250) : 0;
  const grossRev = Math.round((560 + showStars * 260 + gm.fans / 48 + titleRev) * pyroMult * quizEval.mult * diff.payoutMult + merchBonus);
  const netProfit = grossRev - stipCost;
  state.cash += grossRev;

  const repDelta = wonRatingsWar && showStars >= 3.8 ? 5 : showStars >= 3.0 ? 2 : -2;
  state.reputation = Math.max(0, Math.min(100, state.reputation + repDelta));
  addSkillXp(state, 'eventOps', 22);
  addSkillXp(state, 'crowdHost', 16);

  const record = {
    week: state.week,
    showNum: gm.showsRun,
    showStars,
    rivalStars,
    wonRatingsWar,
    fanDelta,
    netProfit,
    mainEventLabel: `${getCharDef(mainA)?.name} vs ${getCharDef(mainB)?.name}`
  };
  gm.showHistory.unshift(record);
  if (gm.showHistory.length > 10) gm.showHistory.pop();

  logEvent(
    state,
    'event',
    `🤼 ${gm.leagueName} Show #${gm.showsRun}: ${showStars}★ vs ${gm.rivalName} (${rivalStars}★) — ${wonRatingsWar ? 'WON RATINGS WAR!' : 'Rival edged ratings'} (${fanDelta >= 0 ? '+' : ''}${fanDelta.toLocaleString()} fans, Net ${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit)}).`
  );
  saveState(state);

  return {
    pillar: 'mygm',
    diffShift,
    mmrUpdate: diffShift.mmrUpdate || null,
    title: `${gm.leagueName} — Live Show #${gm.showsRun}`,
    headline: wonRatingsWar
      ? `🏆 RATINGS WAR VICTORY! ${showStars}★ crushed ${gm.rivalName}'s ${rivalStars}★!`
      : `📉 ${gm.rivalName} (${rivalStars}★) edged your ${showStars}★ broadcast this week.`,
    scoreBadge: `${showStars}★ / 5.0★`,
    quizEval,
    metrics: [
      { label: 'Opener', value: `${getCharDef(openerA)?.name.split(' ')[0]} vs ${getCharDef(openerB)?.name.split(' ')[0]} (${openerStars}★)` },
      { label: 'Main Event', value: `${getCharDef(mainA)?.name.split(' ')[0]} vs ${getCharDef(mainB)?.name.split(' ')[0]} (${mainStars}★)` },
      { label: 'Fan Swing', value: `${fanDelta >= 0 ? '+' : ''}${fanDelta.toLocaleString()} (Total ${gm.fans.toLocaleString()})` },
      { label: 'Net Profit', value: `${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit).toLocaleString()}` }
    ],
    highlights: [
      promoHeadline,
      titleHeadline || `Main Event Winner: ${mainWinnerDef?.name} stood tall under the spotlights!`,
      ...main.notes
    ]
  };
}

// =========================================================================
// 2. CASTING SHOWS & TASTEFUL AFTER-DARK GLAMOUR SHOWS
// =========================================================================
export function runStudioShow(state, { formatId, hostId, starAId, starBId, showTitle, quizResult }) {
  if (getActiveActionsLeft(state) <= 0) return { error: `${getActivePlayerObj(state).name} has no work slots left this week!` };
  const fmt = SHOW_FORMATS.find((f) => f.id === formatId) || SHOW_FORMATS[0];
  if (state.cash < fmt.cost) return { error: `Need $${fmt.cost} production budget to film "${fmt.name}".` };

  spendActiveAction(state);
  state.cash -= fmt.cost;

  const quizEval = evaluateQuizImpact(state, { topic: fmt.quizTopic, ...(quizResult || { correct: 2, total: 3 }) });
  const host = state.roster[hostId] || Object.values(state.roster)[0];
  const starA = state.roster[starAId] || Object.values(state.roster)[1];
  const starB = state.roster[starBId] || Object.values(state.roster)[2];
  const hostDef = getCharDef(host.id);
  const starADef = getCharDef(starA.id);
  const starBDef = getCharDef(starB.id);

  const conduct = getConductProfile(state);
  const castPower =
    (host.stats.stagePresence + starA.stats.acting + starA.stats.stagePresence + starB.stats.vocals + starB.stats.stagePresence) / 5;
  const bondA = getCharBond(state, starA.id);
  const bondB = getCharBond(state, starB.id);
  const chemSpark = Math.round(((bondA?.chemistry || 12) + (bondB?.chemistry || 12)) * 0.16);
  const customShowBonus = [hostDef, starADef, starBDef].some(
    (d) => d?.specialization === 'casting_pro' || d?.specialization === 'velvet_muse'
  )
    ? 8
    : 0;
  const quality = Math.max(24, Math.min(100, Math.round(castPower * 0.72 + chemSpark + 14 + customShowBonus + quizEval.ratingShift)));

  const grossRev = Math.round(fmt.basePayout * (0.62 + (quality / 100) * 0.9) * quizEval.mult * conduct.sponsorBonus);
  const netProfit = grossRev - fmt.cost;
  state.cash += grossRev;

  const repDelta = quality >= 82 ? fmt.repGain : quality >= 65 ? 3 : -2;
  state.reputation = Math.max(0, Math.min(100, state.reputation + repDelta));
  if (fmt.quizTopic === 'after_dark') {
    state.empire.shows.complianceScore = Math.max(
      40,
      Math.min(100, state.empire.shows.complianceScore + (quizEval.correct >= 2 ? 3 : -10))
    );
  }

  addSkillXp(state, 'talentEye', 20);
  addSkillXp(state, 'eventOps', 16);
  [host, starA, starB].forEach((r) => {
    grantCharacterExperience(r, fmt.quizTopic === 'after_dark' ? 'afterdark_allure' : 'media_esports', 13);
  });

  const title = (showTitle || '').trim() || `${fmt.name.split('(')[0].trim()} Ep. ${state.empire.shows.showsProduced + 1}`;
  state.empire.shows.showsProduced += 1;
  state.empire.shows.history.unshift({
    week: state.week,
    title,
    formatName: fmt.name,
    quality,
    netProfit
  });
  if (state.empire.shows.history.length > 10) state.empire.shows.history.pop();

  const diffShift = recordDifficultyOutcome(state, quality >= 68, 1.0, {
    taskId: 'shows',
    scorePct: quality,
    coopTogether: Boolean(state.coop?.enabled)
  });
  logEvent(
    state,
    'casting',
    `🎬 Produced "${title}" (${fmt.badge}) — Rated ${quality}/100, Net ${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit)}.`
  );
  saveState(state);

  return {
    pillar: 'shows',
    diffShift,
    mmrUpdate: diffShift.mmrUpdate || null,
    title: `${title} — ${fmt.badge}`,
    headline:
      quality >= 84
        ? `🔥 SMASH HIT BROADCAST! Critics & VIPs are obsessed with ${starADef.name.split(' ')[0]} & ${starBDef.name.split(' ')[0]}'s chemistry!`
        : quality >= 65
        ? `✦ Solid Episode! ${hostDef.name} anchored a sleek, buzzing night on camera.`
        : `⚠ Rough Production! Set hiccups and shaky prep calls cost viewership.`,
    scoreBadge: `${quality}/100 Rating`,
    quizEval,
    metrics: [
      { label: 'Format', value: fmt.badge },
      { label: 'Host & Stars', value: `${hostDef.name.split(' ')[0]} · ${starADef.name.split(' ')[0]} & ${starBDef.name.split(' ')[0]}` },
      { label: 'Net Profit', value: `${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit).toLocaleString()}` },
      { label: 'Set Safety / Trust', value: `${state.empire.shows.complianceScore}%` }
    ],
    highlights: [
      `On-Camera Lead Spark: ${starADef.name} & ${starBDef.name} delivered ${quality >= 80 ? 'magnetic, unforgettable presence' : 'solid moments under the key lights'}.`,
      fmt.quizTopic === 'after_dark'
        ? `Intimacy & Aesthetics Report: ${quizEval.correct >= 2 ? 'Warm silhouette lighting, rock-solid consent choreography, and luxury lounge allure.' : 'Production paused mid-shoot to fix lighting & set protocols.'}`
        : `Casting Room Pulse: ${quizEval.correct >= 2 ? 'Live chemistry reads and crisp backstage stakes hooked viewers.' : 'Flat pacing slowed viewer retention.'}`
    ]
  };
}

// =========================================================================
// 3. INDIE GAME MAKER STUDIO SIMULATION
// =========================================================================
export function upgradeGameEngine(state) {
  const gm = state.empire.gamemaker;
  if (gm.engineLevel >= 5) return { error: 'Velvet Engine is already maxed at v5.0!' };
  const cost = gm.engineLevel * 850;
  if (state.cash < cost) return { error: `Need $${cost} to upgrade to Velvet Engine v${gm.engineLevel + 1}.0.` };
  state.cash -= cost;
  gm.engineLevel += 1;
  logEvent(state, 'milestone', `🎮 Upgraded ${gm.studioName} to Velvet Engine v${gm.engineLevel}.0 ($${cost})!`);
  saveState(state);
  return { newLevel: gm.engineLevel, cost };
}

export function releaseIndieGame(state, { title, genreId, platformId, sliders, voiceAId, voiceBId, quizResult }) {
  if (getActiveActionsLeft(state) <= 0) return { error: `${getActivePlayerObj(state).name} has no work slots left this week!` };
  const genre = GAME_GENRES.find((g) => g.id === genreId) || GAME_GENRES[0];
  const plat = GAME_PLATFORMS.find((p) => p.id === platformId) || GAME_PLATFORMS[0];
  if (state.cash < plat.cost) return { error: `Need $${plat.cost} dev budget for ${plat.name}.` };

  spendActiveAction(state);
  state.cash -= plat.cost;

  const quizEval = evaluateQuizImpact(state, { topic: 'gamemaker', ...(quizResult || { correct: 2, total: 3 }) });
  const gm = state.empire.gamemaker;

  // Normalize player's 4 sliders to 100% and measure distance from Genre Ideal!
  const raw = {
    gameplay: Number(sliders?.gameplay ?? 25),
    story: Number(sliders?.story ?? 25),
    graphics: Number(sliders?.graphics ?? 25),
    audio: Number(sliders?.audio ?? 25)
  };
  const sum = Math.max(1, raw.gameplay + raw.story + raw.graphics + raw.audio);
  const norm = {
    gameplay: (raw.gameplay / sum) * 100,
    story: (raw.story / sum) * 100,
    graphics: (raw.graphics / sum) * 100,
    audio: (raw.audio / sum) * 100
  };
  const diff =
    Math.abs(norm.gameplay - genre.ideal.gameplay) +
    Math.abs(norm.story - genre.ideal.story) +
    Math.abs(norm.graphics - genre.ideal.graphics) +
    Math.abs(norm.audio - genre.ideal.audio);
  const sliderFit = Math.max(0, Math.round(100 - diff * 1.15)); // 100 = dead-on genre design!

  const vA = state.roster[voiceAId];
  const vB = state.roster[voiceBId];
  const voiceQuality = vA && vB ? ((vA.stats.acting + vA.stats.vocals + vB.stats.acting + vB.stats.vocals) / 4) : 70;
  const engineBonus = (gm.engineLevel - 1) * 5;
  const customStudioBonus =
    getCharDef(voiceAId)?.specialization === 'studio_anchor' || getCharDef(voiceBId)?.specialization === 'studio_anchor' ? 6 : 0;

  const criticScore = Math.max(
    18,
    Math.min(99, Math.round(sliderFit * 0.44 + voiceQuality * 0.34 + engineBonus + customStudioBonus + 12 + quizEval.ratingShift))
  );
  const unitsSold = Math.round((850 + Math.pow(criticScore / 10, 2.55) * 42) * plat.mult * quizEval.mult);
  const grossRev = Math.round((unitsSold * 0.16) + criticScore * 9);
  const netProfit = grossRev - plat.cost;
  state.cash += grossRev;

  const repDelta = criticScore >= 85 ? 6 : criticScore >= 72 ? 3 : criticScore < 50 ? -3 : 0;
  state.reputation = Math.max(0, Math.min(100, state.reputation + repDelta));
  addSkillXp(state, 'musicalDir', 16);
  addSkillXp(state, 'eventOps', 16);
  if (vA) grantCharacterExperience(vA, 'media_esports', 14);
  if (vB) grantCharacterExperience(vB, 'media_esports', 14);

  const gameTitle = (title || '').trim() || `Velvet ${genre.name.split(' ')[0]} ${gm.games.length + 1}`;
  const gameRec = {
    week: state.week,
    title: gameTitle,
    genreName: genre.name,
    platformName: plat.name,
    criticScore,
    unitsSold,
    netProfit
  };
  gm.games.unshift(gameRec);
  if (gm.games.length > 12) gm.games.pop();

  const reviewQuotes =
    criticScore >= 86
      ? [
          `"${gameTitle} is an instant GOTY contender — razor-sharp ${genre.name.toLowerCase()} loops!" — 9.5/10`,
          `"Incredible voice work by ${getCharDef(voiceAId)?.name || 'the cast'} and silky cross-device feel." — 9/10`
        ]
      : criticScore >= 68
      ? [
          `"A charismatic ${genre.name.toLowerCase()} with standout moments, even if a few sliders felt slightly off-balance." — 7.5/10`,
          `"Worth playing on ${plat.name} for the cast performances alone." — 8/10`
        ]
      : [
          `"Clunky scope creep and baffling design decisions sink what could've been a gem." — 4.5/10`,
          `"Feels like leadership didn't understand ${genre.name.toLowerCase()} fundamentals." — 4/10`
        ];

  const diffShift = recordDifficultyOutcome(state, criticScore >= 68, 1.0, {
    taskId: 'gamemaker',
    scorePct: criticScore,
    coopTogether: Boolean(state.coop?.enabled)
  });
  logEvent(
    state,
    'milestone',
    `🎮 Released "${gameTitle}" (${genre.name}, ${plat.name}) — Critic Score ${criticScore}/100 · ${unitsSold.toLocaleString()} copies · Net ${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit)}.`
  );
  saveState(state);

  return {
    pillar: 'gamemaker',
    diffShift,
    mmrUpdate: diffShift.mmrUpdate || null,
    title: `🎮 Launched "${gameTitle}"`,
    headline:
      criticScore >= 86
        ? `🏆 OVERWHELMINGLY POSITIVE! ${criticScore}/100 Critic Acclaim & ${unitsSold.toLocaleString()} Copies Sold!`
        : criticScore >= 68
        ? `✦ Mostly Positive Launch (${criticScore}/100) on ${plat.name}!`
        : `💥 Mixed / Negative Reviews (${criticScore}/100) — Back to the drawing board!`,
    scoreBadge: `${criticScore}/100 Metacritic`,
    quizEval,
    metrics: [
      { label: 'Genre Slider Fit', value: `${sliderFit}%` },
      { label: 'Units Sold', value: unitsSold.toLocaleString() },
      { label: 'Net Profit', value: `${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit).toLocaleString()}` },
      { label: 'Engine Tier', value: `Velvet Engine v${gm.engineLevel}.0` }
    ],
    highlights: [
      `Design Tip for ${genre.name}: ${genre.hint}`,
      ...reviewQuotes
    ]
  };
}

// =========================================================================
// 4. SPORTS & ESPORTS CLUB MANAGER (STARFORGE II, TAVERNSTONE, ETC.)
// =========================================================================
export function foundClub(state, { disciplineId, teamName }) {
  const def = CLUB_DISCIPLINES.find((d) => d.id === disciplineId);
  if (!def) return { error: 'Discipline not found.' };
  if (state.empire.clubs[disciplineId]) return { error: `You already own a ${def.name} squad!` };
  if (state.cash < def.foundCost) return { error: `Need $${def.foundCost} franchise fee to found your ${def.name} team.` };

  state.cash -= def.foundCost;
  const skills = {};
  def.skills.forEach((sk, idx) => {
    skills[sk.id] = 44 + (idx % 2 === 0 ? 4 : 0);
  });

  const cleanName = (teamName || '').trim() || `Velvet ${def.name.split('—')[0].trim()}`;
  state.empire.clubs[disciplineId] = {
    disciplineId,
    teamName: cleanName,
    wins: 0,
    losses: 0,
    trophies: 0,
    coachLevel: 1,
    fans: 1200,
    skills,
    lastTrainedWeek: 0,
    trainingsThisWeek: 0,
    history: []
  };
  state.reputation = Math.min(100, state.reputation + 3);
  logEvent(state, 'milestone', `${def.icon} Founded ${cleanName} (${def.name}) for $${def.foundCost}!`);
  saveState(state);
  return { club: state.empire.clubs[disciplineId], def };
}

export function trainClubSkill(state, { disciplineId, skillId }) {
  const def = CLUB_DISCIPLINES.find((d) => d.id === disciplineId);
  const club = state.empire.clubs[disciplineId];
  if (!def || !club) return { error: 'Club not found.' };
  if (club.lastTrainedWeek !== state.week) {
    club.lastTrainedWeek = state.week;
    club.trainingsThisWeek = 0;
  }
  if (club.trainingsThisWeek >= 3) return { error: 'Squad hit max 3 training drills this week — avoid burnout!' };
  const cost = 190;
  if (state.cash < cost) return { error: `Need $${cost} for scrims & coaching drill.` };
  if (club.skills[skillId] >= 99) return { error: 'That skillset is already maxed at 99!' };

  state.cash -= cost;
  club.trainingsThisWeek += 1;
  const gain = 5 + club.coachLevel * 2;
  club.skills[skillId] = Math.min(99, (club.skills[skillId] || 45) + gain);
  const skDef = def.skills.find((s) => s.id === skillId);
  saveState(state);
  return { gain, newValue: club.skills[skillId], skillLabel: skDef?.label || skillId };
}

export function upgradeClubCoach(state, disciplineId) {
  const club = state.empire.clubs[disciplineId];
  if (!club) return { error: 'Club not found.' };
  if (club.coachLevel >= 5) return { error: 'Coaching & Analytics staff already maxed at Lv 5!' };
  const cost = club.coachLevel * 650;
  if (state.cash < cost) return { error: `Need $${cost} to hire Lv ${club.coachLevel + 1} Analysts & Coaches.` };

  state.cash -= cost;
  club.coachLevel += 1;
  logEvent(state, 'week', `📋 Upgraded ${club.teamName} Coaching & Analytics Staff to Lv ${club.coachLevel} ($${cost}).`);
  saveState(state);
  return { newLevel: club.coachLevel, cost };
}

export function playClubTournament(state, { disciplineId, rivalIdx = 0, quizResult }) {
  if (getActiveActionsLeft(state) <= 0) return { error: `${getActivePlayerObj(state).name} has no work slots left this week!` };
  const def = CLUB_DISCIPLINES.find((d) => d.id === disciplineId);
  const club = state.empire.clubs[disciplineId];
  if (!def || !club) return { error: 'Found this club first!' };
  if (state.cash < def.entryFee) return { error: `Need $${def.entryFee} tournament entry fee.` };

  spendActiveAction(state);
  state.cash -= def.entryFee;

  const clubTaskId = def.quizTopic === 'sports' ? 'sports' : 'esports';
  const diff = getDifficultyProfile(state, { taskId: clubTaskId, coopTogether: Boolean(state.coop?.enabled) });
  const quizEval = evaluateQuizImpact(state, { topic: def.quizTopic, ...(quizResult || { correct: 2, total: 3 }) });
  const rivalName = def.rivals[rivalIdx % def.rivals.length];
  const rivalStrength = Math.max(
    36,
    Math.min(96, 52 + (rivalIdx % 3) * 11 + Math.min(18, club.trophies * 4) + diff.clubRivalDelta)
  );

  // Each of the 4 distinct skillsets drives a real round/phase in the Best-of-5 / Match!
  const phaseLogs = [];
  let teamRounds = 0;
  let rivalRounds = 0;

  def.skills.forEach((sk, idx) => {
    const skVal = club.skills[sk.id] || 45;
    const effective = skVal + club.coachLevel * 4 + quizEval.ratingShift * 0.72 + (Math.random() * 14 - 7);
    const wonPhase = effective >= rivalStrength;
    if (wonPhase) {
      teamRounds += 1;
      phaseLogs.push(`✅ Phase ${idx + 1} (${sk.label}: ${skVal}): ${club.teamName} outplayed ${rivalName} decisively!`);
    } else {
      rivalRounds += 1;
      phaseLogs.push(
        `❌ Phase ${idx + 1} (${sk.label}: ${skVal}): ${rivalName} punished a weakness here${quizEval.correct <= 1 ? ' after a shaky prep call' : ''}!`
      );
    }
  });

  // Tiebreaker Game 5 if 2-2!
  if (teamRounds === rivalRounds) {
    const avgSkill =
      def.skills.reduce((acc, sk) => acc + (club.skills[sk.id] || 45), 0) / def.skills.length +
      club.coachLevel * 4 +
      quizEval.ratingShift * 0.85;
    if (avgSkill >= rivalStrength) {
      teamRounds += 1;
      phaseLogs.push(`🏆 CLUTCH DECIDER: ${club.teamName} kept ice in their veins and sealed the 3-2 thriller!`);
    } else {
      rivalRounds += 1;
      phaseLogs.push(`💔 HEARTBREAK DECIDER: ${rivalName} stole the final round 3-2 under pressure!`);
    }
  }

  const wonMatch = teamRounds > rivalRounds;
  const matchScorePct = Math.round((teamRounds / Math.max(1, teamRounds + rivalRounds)) * 100);
  const diffShift = recordDifficultyOutcome(state, wonMatch, 1.15, {
    taskId: clubTaskId,
    scorePct: matchScorePct,
    coopTogether: Boolean(state.coop?.enabled)
  });
  if (wonMatch) {
    club.wins += 1;
    club.trophies += rivalIdx >= 2 ? 1 : 0;
    if (club.wins % 2 === 0 && rivalIdx < 2) club.trophies += 1;
  } else {
    club.losses += 1;
  }

  const prizeWon = wonMatch
    ? Math.round(def.prizeBase * (1 + rivalIdx * 0.3) * quizEval.mult * diff.payoutMult)
    : Math.round(def.entryFee * 0.45);
  const netProfit = prizeWon - def.entryFee;
  state.cash += prizeWon;

  const fanDelta = wonMatch ? Math.round((450 + rivalIdx * 280) * quizEval.mult) : -Math.min(300, Math.round(club.fans * 0.08));
  club.fans = Math.max(400, club.fans + fanDelta);

  const repDelta = wonMatch ? 4 + rivalIdx : -1;
  state.reputation = Math.max(0, Math.min(100, state.reputation + repDelta));
  addSkillXp(state, 'eventOps', 18);
  addSkillXp(state, 'talentEye', 14);

  club.history.unshift({
    week: state.week,
    rivalName,
    score: `${teamRounds}-${rivalRounds}`,
    won: wonMatch,
    netProfit
  });
  if (club.history.length > 8) club.history.pop();

  logEvent(
    state,
    'milestone',
    `${def.icon} ${club.teamName} ${wonMatch ? 'DEFEATED' : 'lost to'} ${rivalName} (${teamRounds}-${rivalRounds}) in ${def.name.split('—')[0].trim()}! Net ${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit)}.`
  );
  saveState(state);

  return {
    pillar: 'clubs',
    diffShift,
    mmrUpdate: diffShift.mmrUpdate || null,
    title: `${def.icon} ${club.teamName} vs ${rivalName}`,
    headline: wonMatch
      ? `🏆 VICTORY (${teamRounds}-${rivalRounds})! ${club.teamName} dominated the spotlight!`
      : `📉 DEFEAT (${teamRounds}-${rivalRounds}) against ${rivalName} — train weak skillsets & sharpen tactics!`,
    scoreBadge: `${teamRounds} - ${rivalRounds} ${wonMatch ? 'WIN' : 'LOSS'}`,
    quizEval,
    metrics: [
      { label: 'Record', value: `${club.wins}W - ${club.losses}L (${club.trophies} 🏆)` },
      { label: 'Fan Base', value: `${club.fans.toLocaleString()} (${fanDelta >= 0 ? '+' : ''}${fanDelta})` },
      { label: 'Net Prize', value: `${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit).toLocaleString()}` },
      { label: 'Domain Credibility', value: `${quizEval.newCredibility}%` }
    ],
    highlights: phaseLogs
  };
}
