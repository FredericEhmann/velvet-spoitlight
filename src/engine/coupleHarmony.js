// Velvet & Spotlight — 💑 Couple Harmony, Loving Compromise & Golden Turn Token Engine
// Turns differing opinions, moods & skill speeds between partners into creative "Golden Blends",
// fair Turn-Taking Tokens, zero-argument Date-Night playlists, and individual comfort settings!

import { COUPLE_MOOD_CATALOG, getDilemmaById, getMoodById } from '../data/coupleCompromise.js';
import { adjustConscienceAndHeat } from './conscienceEngine.js';
import { recordConduct } from './conduct.js';
import { logEvent, saveState } from './state.js';

export function ensureCoupleHarmony(state) {
  if (!state) return null;
  if (!state.coop) state.coop = { enabled: false, activePlayer: 'p1', coupleBond: 82, players: {} };
  if (!state.coop.harmony || typeof state.coop.harmony !== 'object') {
    state.coop.harmony = {
      tokens: { p1: 2, p2: 2 },
      compromisesMade: 0,
      goldenBlends: 0,
      agreements: 0,
      playfulFlips: 0,
      moods: { p1: ['arcade_fun'], p2: ['cozy_everyday'] },
      comfort: { p1AutoSim: false, p2AutoSim: false },
      history: []
    };
  }
  const h = state.coop.harmony;
  if (!h.tokens) h.tokens = { p1: 2, p2: 2 };
  if (!h.moods) h.moods = { p1: ['arcade_fun'], p2: ['cozy_everyday'] };
  if (!h.comfort) h.comfort = { p1AutoSim: false, p2AutoSim: false };
  if (!Array.isArray(h.history)) h.history = [];
  return h;
}

export function getPartnerNames(state) {
  const p1 = state?.coop?.players?.p1?.name || state?.playerName || 'Player 1';
  const p2 = state?.coop?.players?.p2?.name || 'Partner';
  return { p1, p2 };
}

export function resolveCoupleDilemma(state, { dilemmaId, p1Pick, p2Pick, resolutionMode = 'blend' }) {
  const h = ensureCoupleHarmony(state);
  const d = getDilemmaById(dilemmaId);
  const { p1, p2 } = getPartnerNames(state);
  const opt1 = d.options[p1Pick] || d.options[0];
  const opt2 = d.options[p2Pick] || d.options[0];
  const agreed = p1Pick === p2Pick;

  let title = '';
  let desc = '';
  let cash = 480;
  let rep = 5;
  let coupleBondGain = 8;
  let graceGain = 5;
  let tokenNote = '';
  let insight = d.goldenBlend.insight;

  if (agreed || resolutionMode === 'same') {
    h.agreements += 1;
    title = `✨ Twin Minds: "${opt1.label}"!`;
    desc = `${p1} and ${p2} clicked on the exact same vision (${opt1.short}) without even trying — pure effortless flow!`;
    cash = 540;
    rep = 5;
    coupleBondGain = 9;
    graceGain = 5;
  } else if (resolutionMode === 'blend') {
    h.goldenBlends += 1;
    h.compromisesMade += 1;
    title = d.goldenBlend.title;
    desc = `${p1} leaned toward "${opt1.short}" while ${p2} leaned toward "${opt2.short}" — ${d.goldenBlend.desc}`;
    cash = d.goldenBlend.cash || 680;
    rep = d.goldenBlend.rep || 6;
    coupleBondGain = d.goldenBlend.coupleBond || 11;
    graceGain = 7;
    if (d.goldenBlend.conscienceDelta) {
      adjustConscienceAndHeat(state, {
        conscienceDelta: d.goldenBlend.conscienceDelta,
        reason: `💑 Couple Golden Blend: ${d.title}`
      });
    }
  } else if (resolutionMode === 'yield_p1') {
    h.compromisesMade += 1;
    h.tokens.p1 = Math.min(9, (h.tokens.p1 || 0) + 1);
    title = `💛 ${p1} Lovingly Backed ${p2}'s Vision!`;
    desc = `${p1} smiled and said "Let's do it your way tonight — ${opt2.label}!" ${p2} feels genuinely heard, and ${p1} earns a Golden Turn Token for next time!`;
    cash = 560;
    rep = 5;
    coupleBondGain = 10;
    graceGain = 6;
    tokenNote = `🎟️ ${p1} earned +1 Golden Turn Token (Total: ${h.tokens.p1})`;
  } else if (resolutionMode === 'yield_p2') {
    h.compromisesMade += 1;
    h.tokens.p2 = Math.min(9, (h.tokens.p2 || 0) + 1);
    title = `💛 ${p2} Lovingly Backed ${p1}'s Vision!`;
    desc = `${p2} grinned warmly and went all-in on ${p1}'s idea (${opt1.label})! ${p1} beams with appreciation, and ${p2} earns a Golden Turn Token for next time!`;
    cash = 560;
    rep = 5;
    coupleBondGain = 10;
    graceGain = 6;
    tokenNote = `🎟️ ${p2} earned +1 Golden Turn Token (Total: ${h.tokens.p2})`;
  } else {
    // Playful Golden Dice Tie-Breaker!
    h.playfulFlips += 1;
    h.compromisesMade += 1;
    const p1Wins = Math.random() < 0.5;
    const winnerName = p1Wins ? p1 : p2;
    const loserKey = p1Wins ? 'p2' : 'p1';
    const loserName = p1Wins ? p2 : p1;
    const winOpt = p1Wins ? opt1 : opt2;
    h.tokens[loserKey] = Math.min(9, (h.tokens[loserKey] || 0) + 1);
    title = `🎲 Golden Dice Laugh-Off: ${winnerName}'s Pick Wins!`;
    desc = `The velvet dice tumbled across the table and landed on ${winnerName}'s choice ("${winOpt.label}")! ${loserName} laughs it off and pockets a guaranteed Golden Turn Token for the very next tie!`;
    cash = 600;
    rep = 5;
    coupleBondGain = 10;
    graceGain = 6;
    tokenNote = `🎟️ Fair Consolation: ${loserName} earned +1 Golden Turn Token (Total: ${h.tokens[loserKey]})`;
  }

  state.cash += cash;
  state.reputation = Math.min(100, state.reputation + rep);
  state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + coupleBondGain);
  const cr = recordConduct(state, graceGain, { kind: 'kind', reason: `Couple Compromise: ${d.title}` });

  h.history.unshift({
    week: state.week || 1,
    dilemmaTitle: d.title,
    mode: agreed ? 'same' : resolutionMode,
    summary: title,
    at: Date.now()
  });
  h.history = h.history.slice(0, 16);

  logEvent(state, 'social', `💑 ${title} (+$${cash}, ♥ Couple Synergy ${state.coop.coupleBond}%).`);
  saveState(state);

  return {
    dilemma: d,
    agreed,
    resolutionMode: agreed ? 'same' : resolutionMode,
    title,
    desc,
    cash,
    rep,
    coupleBondGain,
    coupleBond: state.coop.coupleBond,
    graceDelta: cr.delta,
    tokenNote,
    insight
  };
}

export function useGoldenTurnToken(state, { actor = 'p1', action = 'yield' }) {
  const h = ensureCoupleHarmony(state);
  const { p1, p2 } = getPartnerNames(state);
  const actorName = actor === 'p1' ? p1 : p2;
  const otherKey = actor === 'p1' ? 'p2' : 'p1';
  const otherName = actor === 'p1' ? p2 : p1;

  if (action === 'claim') {
    if ((h.tokens[actor] || 0) <= 0) {
      return { error: `${actorName} has 0 Golden Turn Tokens — yield once to earn a fresh token!` };
    }
    h.tokens[actor] -= 1;
    h.tokens[otherKey] = Math.min(9, (h.tokens[otherKey] || 0) + 1);
    h.compromisesMade += 1;
    state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + 4);
    saveState(state);
    return {
      msg: `🎟️ ${actorName} spent 1 Golden Token to claim this pick — ${otherName} automatically gained +1 Token (Now ${h.tokens[otherKey]})! ♥ +4 Synergy`
    };
  }

  // Lovingly yield to partner's preference!
  h.tokens[actor] = Math.min(9, (h.tokens[actor] || 0) + 1);
  h.compromisesMade += 1;
  state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + 6);
  saveState(state);
  return {
    msg: `💛 ${actorName} lovingly yielded to ${otherName}'s choice! Earned +1 🎟️ Golden Turn Token & +6 Couple Synergy!`
  };
}

export function togglePartnerMood(state, { playerKey = 'p1', moodId }) {
  const h = ensureCoupleHarmony(state);
  const list = Array.isArray(h.moods[playerKey]) ? [...h.moods[playerKey]] : [];
  const idx = list.indexOf(moodId);
  if (idx >= 0) {
    if (list.length > 1) list.splice(idx, 1);
  } else {
    if (list.length >= 3) list.shift();
    list.push(moodId);
  }
  h.moods[playerKey] = list;
  saveState(state);
  return list;
}

export function buildDateNightMatch(state) {
  const h = ensureCoupleHarmony(state);
  const { p1, p2 } = getPartnerNames(state);
  const m1 = h.moods.p1?.length ? h.moods.p1 : ['arcade_fun'];
  const m2 = h.moods.p2?.length ? h.moods.p2 : ['cozy_everyday'];

  const overlapIds = m1.filter((id) => m2.includes(id));
  if (overlapIds.length > 0) {
    const shared = overlapIds.map((id) => getMoodById(id));
    return {
      mode: 'overlap',
      headline: `✨ Instant Shared Match for ${p1} & ${p2}!`,
      desc: `You both tapped the same mood — jump straight in together!`,
      shared
    };
  }

  const pickA = getMoodById(m1[0]);
  const pickB = getMoodById(m2[0]);
  return {
    mode: 'two_part_combo',
    headline: `🤝 Different Moods? Best-of-Both Two-Part Date Plan!`,
    desc: `${p1} is craving ${pickA.icon} ${pickA.label} while ${p2} is craving ${pickB.icon} ${pickB.label}. Zero debate needed — enjoy a quick Part 1 followed by Part 2 so BOTH of you get your favorite tonight!`,
    part1: { owner: p1, mood: pickA },
    part2: { owner: p2, mood: pickB },
    wildCard: getMoodById(COUPLE_MOOD_CATALOG[7].id) // Same-Screen Couple Story Scene!
  };
}

export function togglePartnerAutoSim(state, playerKey = 'p1') {
  const h = ensureCoupleHarmony(state);
  const key = playerKey === 'p2' ? 'p2AutoSim' : 'p1AutoSim';
  h.comfort[key] = !h.comfort[key];
  saveState(state);
  return h.comfort[key];
}
