// Velvet & Spotlight — Active-Player Skill & 2-Player Co-Op Synergy Optimizer
// Dynamically calibrates minigame timing windows, quiz hints, XP focus boosts,
// recommended studio departments, and asymmetric 2P Co-Op lanes to EACH active player's
// real craft skills, playable character persona strengths, and Adaptive Flow rating!

import { getAveragePlayerMmr, getDifficultyProfile, getTaskMmrEntry } from './difficulty.js';
import { getActivePlayerKey, getPlayerPersonaDef } from './state.js';

export const SKILL_META = {
  talentEye: {
    key: 'talentEye',
    icon: '🎬',
    label: 'Eye for Talent',
    short: 'Casting',
    tab: 'casting',
    tabLabel: 'Casting Agency',
    mgKind: 'casting',
    personaStat: 'acting'
  },
  crowdHost: {
    key: 'crowdHost',
    icon: '🎤',
    label: 'Karaoke Hosting',
    short: 'Karaoke',
    tab: 'karaoke',
    tabLabel: 'Karaoke Host',
    mgKind: 'karaoke',
    personaStat: 'vocals'
  },
  eventOps: {
    key: 'eventOps',
    icon: '🥂',
    label: 'Event Management',
    short: 'Events',
    tab: 'events',
    tabLabel: 'Event Ops',
    mgKind: 'event',
    personaStat: 'stagePresence'
  },
  musicalDir: {
    key: 'musicalDir',
    icon: '🎭',
    label: 'Musical Direction',
    short: 'Musicals',
    tab: 'musicals',
    tabLabel: 'Musicals',
    mgKind: 'musical',
    personaStat: 'dance'
  },
  eq: {
    key: 'eq',
    icon: '💫',
    label: 'Emotional Intelligence',
    short: 'Cast & EQ',
    tab: 'dating',
    tabLabel: 'Cast & Bonds',
    mgKind: 'romance',
    personaStat: 'reliability'
  }
};

export const MG_KIND_TO_SKILL = {
  karaoke: 'crowdHost',
  casting: 'talentEye',
  event: 'eventOps',
  musical: 'musicalDir',
  romance: 'eq',
  friendship: 'eq',
  bdsm_shibari: 'eq',
  bdsm_sensory: 'eq',
  bdsm_command: 'eq'
};

export function createDefaultPlayerSkills(seedSkills = null, role = 'p1') {
  const base = {};
  Object.values(SKILL_META).forEach((m) => {
    const src = seedSkills?.[m.key];
    // Give P2 a complementary natural starting edge in Karaoke & EQ so 2P Co-Op teams feel diverse immediately!
    const p2StartBoost = role === 'p2' && (m.key === 'crowdHost' || m.key === 'eq') ? 1 : 0;
    base[m.key] = {
      level: Math.max(1, Number(src?.level || 1) + (src ? 0 : p2StartBoost)),
      xp: Number(src?.xp || 15),
      label: m.label
    };
  });
  return base;
}

export function getPlayerRawSkills(state, playerKey = null) {
  const key = playerKey || getActivePlayerKey(state);
  const pObj = state?.coop?.players?.[key];
  if (pObj?.skills && typeof pObj.skills === 'object') {
    return pObj.skills;
  }
  return state?.skills || createDefaultPlayerSkills(null, key);
}

export function getPlayerEffectiveSkills(state, playerKey = null) {
  const key = playerKey || getActivePlayerKey(state);
  const raw = getPlayerRawSkills(state, key);
  const persona = getPlayerPersonaDef(state, key);
  const personaStats = persona ? state?.roster?.[persona.id]?.stats || persona.stats || {} : null;

  const out = {};
  Object.values(SKILL_META).forEach((m) => {
    const entry = raw?.[m.key] || state?.skills?.[m.key] || { level: 1, xp: 0 };
    const baseLevel = Math.max(1, Math.min(10, Number(entry.level || 1)));
    let personaBoost = 0;
    if (personaStats) {
      const statVal = Number(personaStats[m.personaStat] || 70);
      if (statVal >= 90) personaBoost = 2;
      else if (statVal >= 82) personaBoost = 1;
    }
    const level = Math.min(12, baseLevel + personaBoost);
    out[m.key] = {
      ...m,
      baseLevel,
      personaBoost,
      level,
      xp: Number(entry.xp || 0)
    };
  });
  return out;
}

export function getMinigameCalibrationForPlayer(state, kind = 'karaoke', playerKey = null) {
  const key = playerKey || getActivePlayerKey(state);
  const taskMmr = getTaskMmrEntry(state, kind, key);
  const flow = getDifficultyProfile(state, { coopTogether: false, playerKey: key, taskId: kind });
  const skills = getPlayerEffectiveSkills(state, key);
  const skillKey = MG_KIND_TO_SKILL[kind] || 'crowdHost';
  const sk = skills[skillKey] || skills.crowdHost;

  // Calibrate directly from THAT player's exact Task MMR + studio mastery bonus!
  const masteryWindowBonus = Math.min(0.2, Math.max(0, (sk.level - 1) * 0.035));
  const winMult = Number(Math.max(0.76, Math.min(1.52, (flow.mgWindowMult || 1.0) + masteryWindowBonus)).toFixed(2));
  const skillTempoTrim = sk.level <= 2 && taskMmr.mmr < 1050 ? 0.95 : 1.0;
  const speedMult = Number(Math.max(0.76, Math.min(1.34, (flow.mgSpeedMult || 1.0) * skillTempoTrim)).toFixed(2));
  const scoreBonusPct = Math.min(14, Math.max(0, (sk.level - 1) * 2));
  const assistHint = Boolean(flow.quizLifeline || taskMmr.mmr < 1000);

  return {
    playerKey: key,
    taskId: taskMmr.taskId,
    taskIcon: taskMmr.icon,
    taskShort: taskMmr.short,
    mmr: taskMmr.mmr,
    mmrRank: taskMmr.rank,
    isPlacement: taskMmr.isPlacement,
    skillKey,
    skillIcon: sk.icon,
    skillShort: sk.short,
    skillLevel: sk.level,
    flowIcon: taskMmr.rank.icon,
    flowLabel: `${taskMmr.rank.label} (${taskMmr.mmr} MMR)`,
    flowRating: flow.rating,
    winMult,
    speedMult,
    scoreBonusPct,
    assistHint,
    badge: `🏅 ${taskMmr.short} ${taskMmr.mmr} MMR (${taskMmr.rank.icon} ${taskMmr.rank.label}) · ${winMult}x`
  };
}

export function getActivePlayerSkillProfile(state, playerKey = null) {
  const key = playerKey || getActivePlayerKey(state);
  const pObj = state?.coop?.players?.[key];
  const playerName = key === 'p2' && state?.coop?.enabled ? pObj?.name || 'Partner' : state?.playerName || 'Alex';
  const persona = getPlayerPersonaDef(state, key);
  const skills = getPlayerEffectiveSkills(state, key);
  const list = Object.values(skills);
  const sortedHigh = [...list].sort((a, b) => b.level - a.level || b.xp - a.xp);
  const sortedLow = [...list].sort((a, b) => a.level - b.level || a.xp - b.xp);

  const topSkill = sortedHigh[0];
  const secondSkill = sortedHigh[1] || sortedHigh[0];
  const growthSkill = sortedLow[0];
  const avgLevel = Number((list.reduce((acc, s) => acc + s.level, 0) / list.length).toFixed(1));
  const flow = getDifficultyProfile(state, { coopTogether: false, playerKey: key });
  const avgMmr = getAveragePlayerMmr(state, key);

  let tierLabel = '⚖️ Balanced Performer';
  let calibrationNote = 'Standard responsive timing & balanced studio goals.';
  if (flow.rating < 35 || avgLevel <= 1.4) {
    tierLabel = '🌱 Guided Skill Assist';
    calibrationNote = 'Wider minigame rings, calmer cue speed, Crew Quiz Hints & +25% Catch-Up Skill XP!';
  } else if (flow.rating >= 75 || avgLevel >= 5.0) {
    tierLabel = '👑 Master Specialist';
    calibrationNote = 'Crisp pro-grade pacing, High-Stakes payouts & Mastery Score Edges on signature crafts!';
  } else if (flow.rating >= 58 || avgLevel >= 3.0) {
    tierLabel = '🔥 Rising Specialist';
    calibrationNote = 'Sharp skill-tuned windows & stronger specialty bonuses in your best departments!';
  }

  return {
    playerKey: key,
    playerName,
    personaName: persona ? persona.name.split(' ')[0] : null,
    skills,
    topSkill,
    secondSkill,
    growthSkill,
    avgLevel,
    avgMmr: avgMmr.mmr,
    avgMmrRank: avgMmr.rank,
    flow,
    tierLabel,
    calibrationNote,
    topSkillBadge: `${topSkill.icon} ${topSkill.short} Lv ${topSkill.level} · ${avgMmr.mmr} MMR`,
    quizAssistEnabled: Boolean(flow.quizLifeline || avgLevel <= 1.6)
  };
}

export function getCoopTeamSkillOptimization(state, mgKind = 'karaoke') {
  const p1 = getActivePlayerSkillProfile(state, 'p1');
  const p2 = getActivePlayerSkillProfile(state, 'p2');

  // Assign complementary best-fit departments so P1 & P2 cover maximum ground together!
  const p1Role = p1.topSkill;
  const p2Role = p2.topSkill.key !== p1Role.key ? p2.topSkill : p2.secondSkill;
  const complementary = p1Role.key !== p2Role.key;
  const combinedAvg = Number(((p1.avgLevel + p2.avgLevel) / 2).toFixed(1));
  const synergyBonusPct = Math.min(18, 6 + (complementary ? 5 : 2) + Math.min(7, Math.floor(combinedAvg)));

  const cal1 = getMinigameCalibrationForPlayer(state, mgKind, 'p1');
  const cal2 = getMinigameCalibrationForPlayer(state, mgKind, 'p2');

  return {
    p1,
    p2,
    p1Role,
    p2Role,
    complementary,
    synergyBonusPct,
    teamHeadline: complementary
      ? `${p1.playerName} leads ${p1Role.icon} ${p1Role.short} · ${p2.playerName} leads ${p2Role.icon} ${p2Role.short} (+${synergyBonusPct}% Skill Synergy!)`
      : `Dual ${p1Role.icon} ${p1Role.short} Powerhouse (+${synergyBonusPct}% Co-Op Synergy!)`,
    asymmetricMinigame: {
      p1WinMult: cal1.winMult,
      p2WinMult: cal2.winMult,
      p1SpeedMult: cal1.speedMult,
      p2SpeedMult: cal2.speedMult,
      blendedSpeedMult: Number(((cal1.speedMult * 0.5 + cal2.speedMult * 0.5)).toFixed(2)),
      p1ScoreBonus: cal1.scoreBonusPct,
      p2ScoreBonus: cal2.scoreBonusPct,
      p1Mmr: cal1.mmr,
      p2Mmr: cal2.mmr,
      p1Rank: cal1.mmrRank,
      p2Rank: cal2.mmrRank,
      p1Badge: `${p1.playerName}: ${cal1.mmr} MMR (${cal1.mmrRank.icon} ${cal1.winMult}x)`,
      p2Badge: `${p2.playerName}: ${cal2.mmr} MMR (${cal2.mmrRank.icon} ${cal2.winMult}x)`
    }
  };
}

export function getCrossWorldPartnerSynergy(myProfile, peerSkillLabel = '') {
  if (!myProfile) return '';
  const mine = myProfile.topSkillBadge || '';
  if (!peerSkillLabel) return `Your specialty: ${mine}`;
  const sameDomain = mine.slice(0, 8) === peerSkillLabel.slice(0, 8);
  return sameDomain
    ? `⚡ Double-Power Team: Both bring ${peerSkillLabel}!`
    : `🤝 Complementary Skills: Your ${mine} + Their ${peerSkillLabel} (+Team Synergy!)`;
}
