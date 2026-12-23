// Velvet & Spotlight — Express Play / Auto-Week & Fast-Forward Season Engine
// Makes the game effortless & fun whether you detail every decision OR kick back and sim weeks/seasons!

import { CHARACTERS } from '../data/characters.js';
import { CASTING_BRIEFS, KARAOKE_SONGS } from '../data/industry.js';
import { CLUB_DISCIPLINES, SHOW_FORMATS } from '../data/empire.js';
import {
  advanceWeek,
  getActiveActionsLeft,
  getCharBond,
  isRomanticEligible,
  saveState
} from './state.js';
import {
  rehearseMusical,
  runCastingSubmission,
  runKaraokeNight
} from './simulation.js';
import {
  playClubTournament,
  runMyGMShow,
  runStudioShow
} from './empireSim.js';

export const AUTO_FOCUS_PRESETS = [
  { id: 'balanced', icon: '⚖️', label: 'Balanced Studio Autopilot', desc: 'Mix of Karaoke cash, Casting/Musicals, Empire & Cast bonds.' },
  { id: 'cash', icon: '💰', label: 'Maximize Cash & Bookings', desc: 'Prioritizes highest-paying Casting briefs, Karaoke & Shows.' },
  { id: 'empire', icon: '🤼', label: 'Grow MyGM & Esports Clubs', desc: 'Auto-books MyGM Wrestling cards, Club matches & TV shows.' },
  { id: 'bonds', icon: '💫', label: 'Cast Care, Romance & Vibes', desc: 'Rests fatigued stars, builds Trust/Chemistry & lounge warmth.' }
];

// Used when Express Mode skips the live 3-question quiz (rolls based on your real Topic Credibility IQ!)
export function buildExpressQuizResult(state, topic) {
  const cred = state.empire?.credibility?.[topic] ?? 50;
  let correct = 2;
  const roll = Math.random() * 100;
  if (cred >= 75) correct = roll < 75 ? 3 : 2;
  else if (cred >= 50) correct = roll < 38 ? 3 : roll < 84 ? 2 : 1;
  else if (cred >= 32) correct = roll < 20 ? 3 : roll < 60 ? 2 : 1;
  else correct = roll < 45 ? 1 : 0;

  return {
    correct,
    total: 3,
    askedIds: [],
    coopBonus: Boolean(state.coop?.enabled)
  };
}

function getSignedIds(state) {
  const ids = CHARACTERS.filter((c) => state.roster[c.id]?.signed).map((c) => c.id);
  return ids.length >= 4 ? ids : CHARACTERS.slice(0, 6).map((c) => c.id);
}

function runOneAutoSlot(state, focus, slotIdx) {
  const signed = getSignedIds(state);
  const actorLabel = state.coop?.enabled
    ? state.coop.activePlayer === 'p2'
      ? `💎 ${state.coop.players.p2.name}`
      : `👑 ${state.playerName}`
    : state.playerName;

  // 0. If a musical is active and under 88% readiness in balanced/bonds mode, rehearse it!
  if (state.activeMusical && state.activeMusical.rehearsal < 88 && (focus === 'balanced' || focus === 'bonds') && slotIdx === 0) {
    const r = rehearseMusical(state, 'polish');
    if (!r.error) return `🎭 ${actorLabel} ran musical rehearsal ("${state.activeMusical.title}" → ${state.activeMusical.rehearsal}%).`;
  }

  // 1. EMPIRE FOCUS (MyGM Show -> Owned Esports/Sports Club -> Studio Show)
  if (focus === 'empire' || (focus === 'balanced' && slotIdx === 1)) {
    const ownedClubIds = Object.keys(state.empire?.clubs || {});
    if (ownedClubIds.length > 0 && (slotIdx % 2 === 1 || focus === 'empire')) {
      const cid = ownedClubIds[(state.week + slotIdx) % ownedClubIds.length];
      const def = CLUB_DISCIPLINES.find((d) => d.id === cid);
      if (def && state.cash >= def.entryFee) {
        const res = playClubTournament(state, {
          disciplineId: cid,
          rivalIdx: Math.min(2, Math.floor((state.empire.clubs[cid].wins || 0) / 2)),
          quizResult: buildExpressQuizResult(state, def.quizTopic)
        });
        if (!res.error) return `${def.icon} ${actorLabel}: ${res.title} → ${res.scoreBadge}`;
      }
    }

    if (signed.length >= 4) {
      const gm = state.empire.mygm;
      const ownedTitles = Object.keys(gm.ownedTitles || {});
      const res = runMyGMShow(state, {
        openerA: signed[0],
        openerB: signed[1],
        openerStip: 'singles',
        promoType: 'callout',
        promoSpeaker: signed[2],
        promoTarget: signed[3],
        mainA: signed[2],
        mainB: signed[3],
        mainStip: 'singles',
        titleId: ownedTitles[0] || '',
        quizResult: buildExpressQuizResult(state, 'mygm')
      });
      if (!res.error) return `🤼 ${actorLabel}: ${gm.leagueName} aired ${res.scoreBadge} (${res.headline.slice(0, 48)}...)`;
    }
  }

  // 2. BONDS / CAST CARE FOCUS
  if (focus === 'bonds') {
    const pickId = signed[(state.week + slotIdx) % signed.length];
    const song = KARAOKE_SONGS[(state.week + slotIdx) % KARAOKE_SONGS.length];
    const res = runKaraokeNight(state, { songId: song.id, spotlightCharId: pickId, crisisChoiceIdx: 0 });
    if (!res.error) {
      const charDef = CHARACTERS.find((c) => c.id === pickId);
      const bond = getCharBond(state, pickId);
      const romOk = charDef && isRomanticEligible(state, charDef);
      if (bond) {
        bond.trust = Math.min(100, bond.trust + 5);
        if (romOk) bond.chemistry = Math.min(100, bond.chemistry + 4);
      }
      signed.forEach((id) => {
        if (state.roster[id]) {
          state.roster[id].fatigue = Math.max(0, state.roster[id].fatigue - 8);
          state.roster[id].morale = Math.min(100, state.roster[id].morale + 5);
        }
      });
      const name = charDef?.name || 'Cast';
      return `💫 ${actorLabel} hosted a cozy spotlight set with ${name} (+5 Trust${romOk ? ', +4 Chem' : ''}, +$${res.cashEarned}).`;
    }
  }

  // 3. CASH / CASTING BRIEF FOCUS
  if (focus === 'cash' || (focus === 'balanced' && slotIdx === 2)) {
    const availableBrief = state.weeklyBriefs
      .filter((bid) => !state.completedBriefIds.includes(bid))
      .map((bid) => CASTING_BRIEFS.find((b) => b.id === bid))
      .filter(Boolean)[0];

    if (availableBrief) {
      const ranked = [...signed].sort((a, b) => {
        const ra = state.roster[a];
        const rb = state.roster[b];
        const sa = ra.stats.vocals + ra.stats.acting + ra.stats.stagePresence - ra.fatigue * 0.5;
        const sb = rb.stats.vocals + rb.stats.acting + rb.stats.stagePresence - rb.fatigue * 0.5;
        return sb - sa;
      });
      const chosen = ranked.slice(0, availableBrief.rolesNeeded);
      const res = runCastingSubmission(state, { briefId: availableBrief.id, selectedIds: chosen });
      if (!res.error) {
        return `🎬 ${actorLabel} pitched "${availableBrief.title}" → ${res.success ? 'BOOKED!' : 'Callback'} (+$${res.payout})`;
      }
    }

    // Fallback: produce a studio show
    const fmt = SHOW_FORMATS[state.week % SHOW_FORMATS.length];
    if (fmt && state.cash >= fmt.cost) {
      const res = runStudioShow(state, {
        formatId: fmt.id,
        hostId: signed[0],
        starAId: signed[1],
        starBId: signed[2] || signed[0],
        showTitle: '',
        quizResult: buildExpressQuizResult(state, fmt.quizTopic)
      });
      if (!res.error) return `📺 ${actorLabel} filmed "${fmt.name.split('(')[0].trim()}" (${res.scoreBadge}).`;
    }
  }

  // 4. RELIABLE DEFAULT: HIGH-ENERGY KARAOKE NIGHT
  const song = KARAOKE_SONGS[(state.week + slotIdx) % KARAOKE_SONGS.length];
  const guestId = signed[(state.week + slotIdx) % signed.length];
  const res = runKaraokeNight(state, { songId: song.id, spotlightCharId: guestId, crisisChoiceIdx: 0 });
  if (!res.error) {
    return `🎤 ${actorLabel} hosted Karaoke "${song.title}" (${res.crowdEnergy}% heat · +$${res.cashEarned}).`;
  }
  return null;
}

export function autoPlayWeeks(state, { focus = 'balanced', weeksCount = 1 } = {}) {
  const startCash = state.cash;
  const startRep = state.reputation;
  const startWeek = state.week;
  const originalActive = state.coop?.activePlayer || 'p1';
  const highlights = [];

  for (let w = 0; w < weeksCount; w += 1) {
    const playersToRun = state.coop?.enabled ? ['p1', 'p2'] : ['p1'];
    playersToRun.forEach((pKey) => {
      if (state.coop) state.coop.activePlayer = pKey;
      let guard = 0;
      while (getActiveActionsLeft(state) > 0 && guard < 4) {
        const line = runOneAutoSlot(state, focus, guard);
        if (line) highlights.push(`Wk ${state.week}: ${line}`);
        else break;
        guard += 1;
      }
    });

    const summary = advanceWeek(state);
    if (summary.notes[0]) {
      highlights.push(`✦ Wk ${state.week} Update: ${summary.notes[0]}`);
    }
  }

  if (state.coop) state.coop.activePlayer = originalActive;
  saveState(state);

  return {
    weeksSimulated: weeksCount,
    startWeek,
    endWeek: state.week,
    season: state.season,
    year: state.year,
    cashDelta: state.cash - startCash,
    repDelta: state.reputation - startRep,
    focus,
    highlights: highlights.slice(-14)
  };
}
