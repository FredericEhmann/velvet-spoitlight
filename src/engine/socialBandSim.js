// Velvet & Spotlight — Personal Story Arc, Threesome / Group Dates, Studio Meetings & Band Coaching Engine

import { CHARACTERS } from '../data/characters.js';
import { grantCharacterExperience } from '../data/experiences.js';
import { getConductProfile, recordConduct } from './conduct.js';
import {
  BAND_COACHING_DRILLS,
  BAND_ROSTER,
  GROUP_MEETING_SCENARIOS,
  THREESOME_SCENARIOS,
  buildPersonalStoryChapter,
  getUniversalRoleFit,
  getWildcardComedyNote
} from '../data/socialAndBands.js';
import {
  addSkillXp,
  getActiveActionsLeft,
  getActivePlayerObj,
  getCharBond,
  getRelationshipTier,
  logEvent,
  saveState,
  spendActiveAction
} from './state.js';

function getCharDef(id) {
  return CHARACTERS.find((c) => c.id === id);
}

// =========================================================================
// 1. ONGOING PERSONAL STORY PROGRESSION (PER PLAYER, FOR ANY CHARACTER!)
// =========================================================================
export function resolvePersonalStoryChoice(state, { charId, choiceIdx }) {
  const charDef = getCharDef(charId);
  const rosterObj = state.roster[charId];
  const bond = getCharBond(state, charId);
  const actor = getActivePlayerObj(state);
  if (!charDef || !rosterObj || !bond) return { error: 'Character not found.' };

  const chapter = buildPersonalStoryChapter(charDef, bond, rosterObj, actor.name);
  const choice = chapter.choices[choiceIdx] || chapter.choices[0];
  const fx = choice.effects || {};

  const conduct = getConductProfile(state);
  const museMult = charDef?.specialization === 'velvet_muse' ? 1.25 : 1.0;
  bond.storyChapter = (bond.storyChapter || 0) + 1;
  bond.trust = Math.max(0, Math.min(100, bond.trust + Math.round((fx.trust || 0) * conduct.bondMult * museMult)));
  bond.chemistry = Math.max(0, Math.min(100, bond.chemistry + Math.round((fx.chemistry || 0) * conduct.bondMult * museMult)));
  const conductResult = recordConduct(state, 4, { kind: 'kind', reason: 'Personal story connection' });
  bond.datedThisWeek = true;
  if (fx.revealDynamic) bond.dynamicRevealed = true;
  bond.partnerStatus = getRelationshipTier(bond);

  rosterObj.morale = Math.max(0, Math.min(100, rosterObj.morale + (fx.morale || 8)));
  if (fx.fatigue) rosterObj.fatigue = Math.max(0, Math.min(100, rosterObj.fatigue + fx.fatigue));
  if (fx.fame) rosterObj.fame = Math.min(100, (rosterObj.fame || 20) + fx.fame);
  if (fx.cash) state.cash += fx.cash;

  const statNotes = [];
  if (fx.statBoost) {
    Object.entries(fx.statBoost).forEach(([k, v]) => {
      if (typeof rosterObj.stats[k] === 'number') {
        rosterObj.stats[k] = Math.min(99, rosterObj.stats[k] + v);
        statNotes.push(`+${v} ${k}`);
      }
    });
  }

  addSkillXp(state, 'eq', 18);
  logEvent(
    state,
    'romance',
    `📖 ${state.coop?.enabled ? `[${actor.name}] ` : ''}Advanced ${charDef.name}'s Story (Ch. ${bond.storyChapter}): Trust +${fx.trust || 0}, Chem +${fx.chemistry || 0}${statNotes.length ? ` (${statNotes.join(', ')})` : ''}.`
  );
  saveState(state);

  return {
    charDef,
    bond,
    chapter,
    choice,
    statNotes
  };
}

// =========================================================================
// 2. THREESOME / TRIAD DATES (P1 + P2 + CAST STAR OR YOU + 2 CAST STARS!)
// =========================================================================
export function resolveThreesomeChoice(state, { mode = 'coop_triad', guestAId, guestBId = null, scenarioIdx = 0, choiceIdx = 0 }) {
  const scenario = THREESOME_SCENARIOS[scenarioIdx % THREESOME_SCENARIOS.length];
  const choice = scenario.choices[choiceIdx] || scenario.choices[0];
  const fx = choice.effects || {};
  const coopTriad = mode === 'coop_triad' && Boolean(state.coop?.enabled);

  const defA = getCharDef(guestAId);
  const defB = !coopTriad ? getCharDef(guestBId) : null;
  if (!defA || (!coopTriad && (!defB || guestAId === guestBId))) {
    return { error: 'Pick valid partners for your triad evening!' };
  }

  const updateBond = (bondObj, rObj) => {
    if (!bondObj) return;
    bondObj.chemistry = Math.min(100, bondObj.chemistry + (fx.chemistry || 16));
    bondObj.trust = Math.min(100, bondObj.trust + (fx.trust || 14));
    bondObj.dynamicRevealed = true;
    bondObj.datedThisWeek = true;
    bondObj.partnerStatus = getRelationshipTier(bondObj);
    if (rObj) {
      rObj.morale = Math.min(100, rObj.morale + (fx.morale || 14));
      grantCharacterExperience(rObj, 'afterdark_allure', 14);
    }
  };

  if (coopTriad) {
    // BOTH P1 and P2 share the evening together with Guest A!
    updateBond(state.roster[defA.id], state.roster[defA.id]);
    updateBond(state.coop.p2Bonds[defA.id], null);
    state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + (fx.coupleBond || 10));
  } else {
    updateBond(getCharBond(state, defA.id), state.roster[defA.id]);
    updateBond(getCharBond(state, defB.id), state.roster[defB.id]);
  }

  addSkillXp(state, 'eq', 24);
  recordConduct(state, 4, { kind: 'consent', reason: 'Consensual Velvet Triad harmony' });
  const partnerLabel = coopTriad ? `${state.playerName} & ${state.coop.players.p2.name}` : getActivePlayerObj(state).name;
  const guestNames = coopTriad ? `${state.coop.players.p2.name}` : defB.name;
  const replyText = choice.buildReply(defA.name.split(' ')[0], guestNames.split(' ')[0]);

  const summaryNames = coopTriad
    ? `${state.playerName}, ${state.coop.players.p2.name} & ${defA.name}`
    : `${partnerLabel}, ${defA.name} & ${defB.name}`;

  logEvent(
    state,
    'romance',
    `💋 Shared a Triad Evening (${summaryNames}): +${fx.chemistry} Chem, +${fx.trust} Trust${coopTriad ? `, Couple Synergy ${state.coop.coupleBond}%` : ''}!`
  );
  saveState(state);

  return {
    coopTriad,
    leadDef: defA,
    secondDef: defB,
    scenario,
    choice,
    replyText,
    summaryNames
  };
}

// =========================================================================
// 3. STUDIO CAST GROUP MEETINGS (3–5 CAST MEMBERS + CO-OP PARTNER!)
// =========================================================================
export function resolveGroupMeetingChoice(state, { memberIds = [], scenarioIdx = 0, choiceIdx = 0 }) {
  const validIds = [...new Set(memberIds)].filter((id) => state.roster[id]).slice(0, 5);
  if (validIds.length < 2) return { error: 'Pick at least 2 cast members for a group meeting.' };

  const scenario = GROUP_MEETING_SCENARIOS[scenarioIdx % GROUP_MEETING_SCENARIOS.length];
  const choice = scenario.choices[choiceIdx] || scenario.choices[0];
  const fx = choice.effects || {};

  validIds.forEach((id) => {
    const r = state.roster[id];
    const b = getCharBond(state, id);
    if (b) {
      b.trust = Math.min(100, b.trust + (fx.trust || 10));
      b.datedThisWeek = true;
    }
    if (r) {
      r.morale = Math.min(100, r.morale + (fx.morale || 12));
      if (fx.fatigue) r.fatigue = Math.max(0, r.fatigue + fx.fatigue);
      if (fx.allStatBump) {
        ['vocals', 'acting', 'stagePresence', 'dance'].forEach((sk) => {
          r.stats[sk] = Math.min(99, r.stats[sk] + fx.allStatBump);
        });
      }
    }
  });

  if (fx.cash) state.cash += fx.cash;
  if (fx.rep) state.reputation = Math.min(100, state.reputation + fx.rep);
  addSkillXp(state, 'eq', 18);
  recordConduct(state, 4, { kind: 'kind', reason: 'Supportive studio group leadership' });

  const defs = validIds.map(getCharDef).filter(Boolean);
  const namesList = defs.map((d) => d.name.split(' ')[0]).join(', ');
  const replyText = choice.buildReply(namesList);

  logEvent(
    state,
    'week',
    `🥂 Hosted Group Studio Meeting with ${namesList}: +${fx.trust || 10} Trust, +${fx.morale || 12} Morale${fx.allStatBump ? `, +${fx.allStatBump} All Stats!` : ''}${fx.cash ? `, +$${fx.cash}!` : ''}`
  );
  saveState(state);

  return { defs, namesList, scenario, choice, replyText };
}

// =========================================================================
// 4. BAND MEETUPS, COACHING & LIVE SHOWCASE GIGS
// =========================================================================
export function meetBand(state, bandId) {
  const def = BAND_ROSTER.find((b) => b.id === bandId);
  if (!def) return { error: 'Band not found.' };
  if (state.bands.owned[bandId]?.unlocked) return { error: `Already connected with ${def.name}.` };
  if (state.cash < def.hireCost) return { error: `Need $${def.hireCost} booking retainer to bring ${def.name} into your rehearsal loft.` };

  state.cash -= def.hireCost;
  state.bands.owned[bandId] = {
    unlocked: true,
    skills: { ...def.skills },
    gigsPlayed: 0,
    fans: 1000,
    lastCoachedWeek: 0,
    drillsThisWeek: 0
  };
  state.reputation = Math.min(100, state.reputation + 2);
  logEvent(state, 'milestone', `${def.icon} Met up with ${def.name} (${def.genre}) and invited them to your coaching loft!`);
  saveState(state);
  return { def };
}

export function coachBandDrill(state, { bandId, drillId }) {
  const def = BAND_ROSTER.find((b) => b.id === bandId);
  const bState = state.bands?.owned?.[bandId];
  const drill = BAND_COACHING_DRILLS.find((d) => d.id === drillId);
  if (!def || !bState || !drill) return { error: 'Unlock/meet this band first!' };

  if (bState.lastCoachedWeek !== state.week) {
    bState.lastCoachedWeek = state.week;
    bState.drillsThisWeek = 0;
  }
  if (bState.drillsThisWeek >= 3) return { error: 'Band hit 3 coaching sessions this week—give their voices & hands rest!' };
  if (state.cash < drill.cost) return { error: `Need $${drill.cost} for studio session & refreshments.` };

  state.cash -= drill.cost;
  bState.drillsThisWeek += 1;
  const gain = 6 + Math.min(5, state.skills.musicalDir.level);
  bState.skills[drill.id] = Math.min(99, (bState.skills[drill.id] || 60) + gain);
  addSkillXp(state, 'musicalDir', 12);
  addSkillXp(state, 'crowdHost', 8);

  // If coaching the Custom Supergroup, also level up the 4 cast members directly!
  if (def.isSupergroup) {
    const statMap = { vocals: 'vocals', groove: 'dance', stagecraft: 'stagePresence', chemistry: 'acting' };
    const k = statMap[drill.id] || 'stagePresence';
    (state.bands.supergroupLineup || []).forEach((cid) => {
      if (state.roster[cid]) {
        state.roster[cid].stats[k] = Math.min(99, state.roster[cid].stats[k] + 2);
        state.roster[cid].morale = Math.min(100, state.roster[cid].morale + 4);
      }
    });
  }

  saveState(state);
  return { gain, newVal: bState.skills[drill.id], drillLabel: drill.label };
}

export function setSupergroupLineup(state, lineupIds) {
  const clean = lineupIds.filter((id) => state.roster[id]).slice(0, 4);
  if (clean.length < 4) return { error: 'Select 4 cast members for your Supergroup!' };
  state.bands.supergroupLineup = clean;
  saveState(state);
  return { lineup: clean };
}

export function runBandShowcaseGig(state, bandId) {
  if (getActiveActionsLeft(state) <= 0) return { error: `${getActivePlayerObj(state).name} has no work slots left this week!` };
  const def = BAND_ROSTER.find((b) => b.id === bandId);
  const bState = state.bands?.owned?.[bandId];
  if (!def || !bState) return { error: 'Meet up with this band first!' };

  spendActiveAction(state);
  const highlights = [];
  let quality = Math.round((bState.skills.vocals + bState.skills.groove + bState.skills.stagecraft + bState.skills.chemistry) / 4);

  // If Custom Cast Supergroup: evaluate EVERY member's real Universal Role Fit (and comedy if they suck!)
  if (def.isSupergroup) {
    const roleSpecs = [
      { label: 'Lead Vocals', type: 'vocalist', grow: 'vocals' },
      { label: 'Lead Guitar / Keys', type: 'actor', grow: 'acting' },
      { label: 'Bass & Rhythm Groove', type: 'dancer', grow: 'dance' },
      { label: 'Drums & Crowd Hype', type: 'host', grow: 'stagePresence' }
    ];
    let castSum = 0;
    (state.bands.supergroupLineup || []).slice(0, 4).forEach((cid, idx) => {
      const cDef = getCharDef(cid);
      const rObj = state.roster[cid];
      if (!cDef || !rObj) return;
      const spec = roleSpecs[idx];
      const fit = getUniversalRoleFit(cDef, rObj, spec.type);
      castSum += fit.score;
      if (fit.tier === 'awkward') {
        rObj.stats[spec.grow] = Math.min(99, rObj.stats[spec.grow] + 2);
        highlights.push(`😂 ${getWildcardComedyNote(cDef.name, spec.label)}`);
      } else if (fit.tier === 'natural') {
        highlights.push(`★ ${cDef.name} tore the roof off on ${spec.label} (${fit.score} fit)!`);
      } else {
        highlights.push(`✦ ${cDef.name} held down ${spec.label} cleanly (${fit.score} fit).`);
      }
      const isAnchor = cDef?.specialization === 'studio_anchor';
      rObj.fatigue = Math.min(100, rObj.fatigue + Math.round(10 * (isAnchor ? 0.65 : 1)));
      rObj.fame = Math.min(100, (rObj.fame || 25) + 4);
      grantCharacterExperience(rObj, 'band_music', 15);
      grantCharacterExperience(rObj, 'vocals_karaoke', 8);
    });
    const hasStudioAnchor = (state.bands.supergroupLineup || []).some((cid) => getCharDef(cid)?.specialization === 'studio_anchor');
    quality = Math.max(25, Math.min(100, Math.round(quality * 0.45 + (castSum / 4) * 0.55 + (hasStudioAnchor ? 6 : 0))));
  } else {
    highlights.push(
      `🎵 Setlist Highlight: ${def.name} nailed their ${def.genre} encore (${bState.skills.groove} Groove · ${bState.skills.stagecraft} Stagecraft).`,
      bState.skills.chemistry >= 75
        ? '✦ Your band coaching paid off—tight transitions, glowing chemistry, zero ego clashes!'
        : '⚠ A tiny backstage ego spat crept into song #4—run a Band Meetup & Ego Mediation drill!'
    );
  }

  const conduct = getConductProfile(state);
  const payout = Math.round(def.gigPayout * (0.55 + (quality / 100) * 0.95) * conduct.sponsorBonus);
  const fanGain = Math.round((quality - 35) * 18);
  state.cash += payout;
  bState.gigsPlayed += 1;
  bState.fans = Math.max(400, bState.fans + fanGain);
  const repDelta = quality >= 80 ? 5 : quality >= 65 ? 3 : 1;
  state.reputation = Math.min(100, state.reputation + repDelta);
  addSkillXp(state, 'musicalDir', 20);
  addSkillXp(state, 'crowdHost', 16);

  state.bands.gigHistory.unshift({ week: state.week, bandName: def.name, quality, payout });
  if (state.bands.gigHistory.length > 8) state.bands.gigHistory.pop();

  logEvent(
    state,
    'event',
    `${def.icon} Coached & headlined ${def.name} Live Gig: Rated ${quality}/100 · +$${payout.toLocaleString()} · +${fanGain} fans!`
  );
  saveState(state);

  return {
    pillar: 'bands',
    title: `${def.icon} ${def.name} — Live Band Showcase`,
    headline:
      quality >= 82
        ? `🔥 SOLD-OUT ENCORE! The crowd chanted for two extra songs!`
        : quality >= 64
        ? `✦ Electric Live Set! ${def.name} won over the lounge!`
        : `😂 Chaotic Cult-Classic Set! Rough edges, unforgettable moments!`,
    scoreBadge: `${quality}/100 Gig Rating`,
    quizEval: {
      correct: quality >= 70 ? 3 : 1,
      badge: `🎸 Band Coaching Live Result`,
      verdict: `Your rehearsal drills shaped tonight's sound: Vocals ${bState.skills.vocals} · Groove ${bState.skills.groove} · Stagecraft ${bState.skills.stagecraft} · Chemistry ${bState.skills.chemistry}.`
    },
    metrics: [
      { label: 'Gig Payout', value: `+$${payout.toLocaleString()}` },
      { label: 'Band Fans', value: `${bState.fans.toLocaleString()} (${fanGain >= 0 ? '+' : ''}${fanGain})` },
      { label: 'Studio Rep', value: `+${repDelta}` },
      { label: 'Gigs Played', value: `#${bState.gigsPlayed}` }
    ],
    highlights
  };
}
