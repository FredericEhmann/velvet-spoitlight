// Velvet & Spotlight — Realistic Simulation Engines (Karaoke, Casting, Events, Musicals, Dating)

import { CHARACTERS } from '../data/characters.js';
import { grantCharacterExperience } from '../data/experiences.js';
import { getDifficultyProfile, recordDifficultyOutcome } from './difficulty.js';
import { getActiveTrialMode, getMasteryBonusMultiplier, getTrialConfig, recordMasteryRun } from './mastery.js';
import { getOwnershipBonusSummary, recordScopedHighscore } from './ownershipLedger.js';
import { getConductProfile, recordConduct } from './conduct.js';
import { HANGOUT_SCENARIOS } from '../data/hangouts.js';
import { COURT_INVITE_LINES, COURT_EVENING_SCENARIOS, getCourtInviteInfo } from '../data/harem.js';
import { KARAOKE_ENCOUNTERS } from '../data/karaokeEncounters.js';
import {
  KARAOKE_SONGS,
  KARAOKE_SITUATIONS,
  CASTING_BRIEFS,
  EVENT_TEMPLATES,
  MUSICAL_GENRES,
  STAGING_DIRECTIONS
} from '../data/industry.js';
import {
  addSkillXp,
  getActiveActionsLeft,
  getActivePersonaDef,
  getActivePlayerKey,
  getActivePlayerObj,
  getActiveRelStyle,
  getCharBond,
  getCourtHarmony,
  getCourtMembers,
  getFriendshipTier,
  getPersonaPassive,
  getVenue,
  getRelationshipTier,
  isRomanticEligible,
  logEvent,
  saveState,
  spendActiveAction,
  unlockLesson
} from './state.js';

export function getCharDef(id) {
  return CHARACTERS.find((c) => c.id === id);
}

export function evaluateChemistryBetween(idA, idB, state) {
  if (!idA || !idB || idA === idB) return { bonus: 0, note: 'Solo spotlight.' };
  const a = getCharDef(idA);
  const b = getCharDef(idB);
  const sa = state.roster[idA];
  const sb = state.roster[idB];

  if (a.synergies.chemistryWith.includes(idB) || b.synergies.chemistryWith.includes(idA)) {
    return {
      bonus: 12,
      note: `Electric onstage chemistry between ${a.name.split(' ')[0]} & ${b.name.split(' ')[0]} (+12 Chemistry Bonus)!`
    };
  }
  if (a.synergies.tensionWith.includes(idB) || b.synergies.tensionWith.includes(idA)) {
    // High EQ player can turn rivalry into dramatic fire!
    if (state.skills.eq.level >= 3) {
      return {
        bonus: 6,
        note: `Your high EQ channeled ${a.name.split(' ')[0]} & ${b.name.split(' ')[0]}'s natural friction into magnetic stage tension (+6)!`
      };
    }
    return {
      bonus: -8,
      note: `Backstage friction between ${a.name.split(' ')[0]} & ${b.name.split(' ')[0]} damped duet sync (-8). Raise EQ or check synergies!`
    };
  }
  const trustLift = Math.round(((sa.morale + sb.morale) / 2 - 65) * 0.15);
  return {
    bonus: Math.max(-4, Math.min(8, trustLift)),
    note: `Solid professional rapport between ${a.name.split(' ')[0]} & ${b.name.split(' ')[0]}.`
  };
}

// 1. KARAOKE HOSTING SIMULATION & SOCIAL DISCOVERY
export function getKaraokeGuestsTonight(state) {
  const unsigned = CHARACTERS.filter((c) => !state.roster[c.id].signed);
  const signed = CHARACTERS.filter((c) => state.roster[c.id].signed);
  const pick = [];

  // Always include up to 2 unsigned visitors so you can meet & scout new people at karaoke!
  for (let i = 0; i < Math.min(2, unsigned.length); i++) {
    pick.push(unsigned[(state.week + i) % unsigned.length]);
  }
  // Fill remaining slots (up to 4 total) with signed regulars
  for (let i = 0; i < signed.length && pick.length < 4; i++) {
    const cand = signed[(state.week * 2 + i) % signed.length];
    if (!pick.some((p) => p.id === cand.id)) pick.push(cand);
  }
  // Top off if needed
  for (const c of CHARACTERS) {
    if (pick.length >= 4) break;
    if (!pick.some((p) => p.id === c.id)) pick.push(c);
  }
  return pick;
}

export function runKaraokeNight(state, { songId, spotlightCharId, crisisChoiceIdx }) {
  const actor = getActivePlayerObj(state);
  if (getActiveActionsLeft(state) <= 0) {
    return { error: `${actor.name} has no action slots left this week—switch partner or advance week!` };
  }
  const song = KARAOKE_SONGS.find((s) => s.id === songId) || KARAOKE_SONGS[0];
  const situation = KARAOKE_SITUATIONS.find((s) => s.id === state.currentKaraokeCrisis) || KARAOKE_SITUATIONS[0];
  const choice = situation.choices[crisisChoiceIdx] || situation.choices[0];
  const venue = getVenue(state);

  const charDef = spotlightCharId ? getCharDef(spotlightCharId) : null;
  const charState = spotlightCharId ? state.roster[spotlightCharId] : null;
  const charBond = spotlightCharId ? getCharBond(state, spotlightCharId) : null;
  const encounter = spotlightCharId ? KARAOKE_ENCOUNTERS[spotlightCharId] : null;
  const favSongMatch = Boolean(encounter && encounter.favSongId === song.id);

  const conduct = getConductProfile(state);
  let vocalScore = 62 + state.skills.crowdHost.level * 4;
  let customPerkNote = '';
  if (charState && charBond) {
    const fatiguePenalty = charState.fatigue > 65 ? 12 : 0;
    const isVocalAce = charDef?.specialization === 'vocal_ace';
    const isAnchor = charDef?.specialization === 'studio_anchor';
    vocalScore = Math.round(
      charState.stats.vocals * 0.6 +
        charState.stats.stagePresence * 0.4 -
        fatiguePenalty +
        (favSongMatch ? 10 : 0) +
        (isVocalAce ? 10 : 0)
    );
    if (isVocalAce) customPerkNote = `🎤 ${charDef.name.split(' ')[0]}'s Vocal Powerhouse perk surged the room (+10%)!`;
    const baseFatigue = charState.signed ? 12 : 4;
    charState.fatigue = Math.min(100, charState.fatigue + Math.round(baseFatigue * (isAnchor ? 0.65 : 1)));
    charState.fame = Math.min(100, charState.fame + 3);
    charBond.trust = Math.min(100, charBond.trust + Math.round((favSongMatch ? 7 : 4) * conduct.bondMult));
    if (isRomanticEligible(state, charDef)) {
      charBond.chemistry = Math.min(100, charBond.chemistry + Math.round((favSongMatch ? 6 : 3) * conduct.bondMult));
    }
    charState.stats.stagePresence = Math.min(99, charState.stats.stagePresence + 1);
  }

  const karaokeBonus = (state.minigameBoosts?.karaoke || 0) + (getPersonaPassive(state)?.vocalBonus || 0);
  const crowdEnergy = Math.max(25, Math.min(100, Math.round(vocalScore * 0.65 + song.energy * 0.25 + choice.effects.crowd + (favSongMatch ? 6 : 0) + karaokeBonus)));
  if (state.minigameBoosts) state.minigameBoosts.karaoke = 0;
  const cashEarned = Math.round((choice.effects.cash + crowdEnergy * 3.8) * venue.ticketMultiplier * conduct.sponsorBonus);
  const repDelta = choice.effects.rep + (crowdEnergy >= 82 ? 3 : crowdEnergy < 50 ? -1 : 1);

  spendActiveAction(state);
  state.cash += cashEarned;
  state.reputation = Math.max(0, Math.min(100, state.reputation + repDelta));
  const leveled = addSkillXp(state, 'crowdHost', choice.effects.hostXp + 12);
  const newLesson = unlockLesson(state, choice.lessonId);

  // Rotate next karaoke situation
  const nextIdx = (KARAOKE_SITUATIONS.findIndex((s) => s.id === situation.id) + 1) % KARAOKE_SITUATIONS.length;
  state.currentKaraokeCrisis = KARAOKE_SITUATIONS[nextIdx].id;

  // Chance to spot another unsigned talent in the crowd
  const unsigned = CHARACTERS.filter((c) => !state.roster[c.id].signed && c.id !== spotlightCharId);
  let scoutHint = null;
  if (unsigned.length > 0 && crowdEnergy >= 72) {
    const spotted = unsigned[state.week % unsigned.length];
    const spottedBond = getCharBond(state, spotted.id);
    spottedBond.trust = Math.min(100, spottedBond.trust + 6);
    scoutHint = `${spotted.name} stopped by the lounge and loved your crowd energy (+6 Trust—easier to sign in Casting!).`;
  }

  logEvent(
    state,
    'karaoke',
    `${state.coop?.enabled ? `[${actor.name}] ` : ''}Hosted "${song.title}" karaoke night${charDef ? ` spotlighting ${charDef.name}` : ''}: ${crowdEnergy}% crowd heat, +$${cashEarned}.`
  );
  saveState(state);

  return {
    song,
    situation,
    choice,
    charDef,
    encounter,
    favSongMatch,
    crowdEnergy,
    cashEarned,
    repDelta,
    leveled,
    newLesson,
    scoutHint
  };
}

export function resolveKaraokeSocialChoice(state, { charId, choiceKey }) {
  const charDef = getCharDef(charId);
  const cs = state.roster[charId];
  const bond = getCharBond(state, charId);
  const encounter = KARAOKE_ENCOUNTERS[charId];
  if (!charDef || !encounter) return { error: 'Encounter not found.' };

  const choice = encounter.choices[choiceKey] || encounter.choices.friend;
  const eff = choice.effects;
  const conduct = getConductProfile(state);
  const museMult = charDef?.specialization === 'velvet_muse' ? 1.25 : 1.0;

  const trustGain = Math.round((eff.trust || 0) * conduct.bondMult * museMult);
  const chemGain = Math.round((eff.chemistry || 0) * conduct.bondMult * museMult);
  bond.trust = Math.max(0, Math.min(100, bond.trust + trustGain));
  if (chemGain && isRomanticEligible(state, charDef)) {
    bond.chemistry = Math.max(0, Math.min(100, bond.chemistry + chemGain));
  }
  cs.morale = Math.max(0, Math.min(100, cs.morale + (eff.morale || 0)));
  if (eff.statBoost && cs.stats[eff.statBoost] !== undefined) {
    cs.stats[eff.statBoost] = Math.min(99, cs.stats[eff.statBoost] + 1);
  }
  bond.partnerStatus = getRelationshipTier(bond);
  const conductResult = recordConduct(state, 3, { kind: 'kind', reason: 'Warm karaoke booth hospitality' });

  const actor = getActivePlayerObj(state);
  const leveled = addSkillXp(state, 'eq', eff.eqXp || 12);
  logEvent(
    state,
    choiceKey === 'flirt' ? 'romance' : 'karaoke',
    `${state.coop?.enabled ? `[${actor.name}] ` : ''}Karaoke booth chat with ${charDef.name}: Trust +${eff.trust || 0}${eff.chemistry && isRomanticEligible(state, charDef) ? `, Chemistry +${eff.chemistry}` : ''}.`
  );
  saveState(state);

  return {
    charDef,
    charState: bond,
    choiceKey,
    choice,
    leveled,
    conductResult
  };
}

// 2. CASTING AGENCY SIMULATION
export function runCastingSubmission(state, { briefId, selectedIds }) {
  const actor = getActivePlayerObj(state);
  if (getActiveActionsLeft(state) <= 0) {
    return { error: `${actor.name} has no action slots left this week—switch partner or advance week!` };
  }
  const brief = CASTING_BRIEFS.find((b) => b.id === briefId);
  if (!brief) return { error: 'Brief not found.' };
  if (selectedIds.length !== brief.rolesNeeded) {
    return { error: `This brief requires exactly ${brief.rolesNeeded} talent(s).` };
  }

  const venue = getVenue(state);
  let baseScore = 0;
  let fatigueWarning = false;

  selectedIds.forEach((id) => {
    const cs = state.roster[id];
    let talentScore = 0;
    Object.entries(brief.weights).forEach(([stat, w]) => {
      talentScore += (cs.stats[stat] || 70) * w;
    });
    if (cs.fatigue > 65) {
      talentScore -= 14;
      fatigueWarning = true;
    }
    baseScore += talentScore;
  });
  baseScore = baseScore / selectedIds.length;

  let chemResult = { bonus: 0, note: 'Single-role casting evaluated on individual presence.' };
  if (selectedIds.length === 2) {
    chemResult = evaluateChemistryBetween(selectedIds[0], selectedIds[1], state);
  }

  const diff = getDifficultyProfile(state, { taskId: 'casting' });
  const conduct = getConductProfile(state);
  const eyeBonus = state.skills.talentEye.level * 2.5;
  const castMinigameBonus = state.minigameBoosts?.casting || 0;
  const customCastingPerk = selectedIds.some((id) => getCharDef(id)?.specialization === 'casting_pro') ? 8 : 0;
  const personaCastingBonus = getPersonaPassive(state)?.castingBonus || 0;
  const finalScore = Math.max(
    20,
    Math.min(100, Math.round(baseScore + chemResult.bonus + eyeBonus + castMinigameBonus + customCastingPerk + personaCastingBonus + conduct.castingBonus))
  );
  if (state.minigameBoosts) state.minigameBoosts.casting = 0;
  const adjustedMin = Math.max(55, Math.min(95, brief.minScore + diff.castingDelta));
  const success = finalScore >= adjustedMin;
  const diffShift = recordDifficultyOutcome(state, success, 1.0, { taskId: 'casting', scorePct: finalScore });

  const agencyMultiplier = state.venueTierIndex >= 1 ? 1.25 : 1.0;
  const payout = success
    ? Math.round(brief.payout * agencyMultiplier * diff.payoutMult * conduct.sponsorBonus * (finalScore >= 90 ? 1.2 : 1.0))
    : Math.round(brief.payout * 0.25); // Kill fee / callback stipend

  const repDelta = success ? brief.repReward : -2;

  selectedIds.forEach((id) => {
    const cs = state.roster[id];
    const isAnchor = getCharDef(id)?.specialization === 'studio_anchor';
    cs.fatigue = Math.min(100, cs.fatigue + Math.round(24 * (isAnchor ? 0.65 : 1)));
    grantCharacterExperience(cs, 'acting_drama', 10);
    grantCharacterExperience(cs, 'media_esports', 7);
    cs.bookingsCount += 1;
    if (success) {
      cs.fame = Math.min(100, cs.fame + 6);
      const bond = getCharBond(state, id);
      if (bond) bond.trust = Math.min(100, bond.trust + 6);
      cs.morale = Math.min(100, cs.morale + 5);
      // Real growth from real bookings
      const topStat = Object.entries(brief.weights).sort((a, b) => b[1] - a[1])[0][0];
      cs.stats[topStat] = Math.min(99, cs.stats[topStat] + 2);
    } else {
      cs.morale = Math.max(15, cs.morale - 6);
    }
  });

  spendActiveAction(state);
  state.cash += payout;
  state.reputation = Math.max(0, Math.min(100, state.reputation + repDelta));
  state.completedBriefIds.push(brief.id);

  const leveled = addSkillXp(state, 'talentEye', success ? 28 : 14);
  if (selectedIds.length === 2) unlockLesson(state, 'casting-chemistry');
  if (fatigueWarning) unlockLesson(state, 'casting-burnout');

  const names = selectedIds.map((id) => getCharDef(id).name).join(' & ');
  logEvent(
    state,
    'casting',
    `${state.coop?.enabled ? `[${actor.name}] ` : ''}Casting "${brief.title}" (${names}): ${success ? 'BOOKED' : 'Passed'} (Score ${finalScore}/${adjustedMin}), +$${payout}.`
  );
  saveState(state);

  return {
    brief,
    names,
    finalScore,
    adjustedMin,
    success,
    payout,
    repDelta,
    chemResult,
    fatigueWarning,
    leveled,
    diffShift,
    venuePerkUsed: venue.id !== 'dive-lounge'
  };
}

// 3. EVENT MANAGEMENT SIMULATION (WITH CO-STAR CHEMISTRY & CHOICE-DRIVEN SEXY SHOWCASE)
const CAST_STAGE_VIGNETTES = {
  elena: {
    action: 'glides barefoot into a ruby spotlight in burgundy satin, lowering her voice to a smoky jazz whisper that leaves the front tables breathless',
    quote: '"Dim the chandelier one shade lower, darling—watch me hold this entire room in the palm of my hand."'
  },
  julian: {
    action: 'steps through warm backstage haze in midnight velvet, commanding dead silence with a single baritone phrase and unblinking gaze',
    quote: '"Every eye in the house is ours tonight. Don\'t blink—watch what real tension feels like."'
  },
  sora: {
    action: 'stalks the stage apron in leather and neon-violet light, turning the VIP gala electric with a defiant, breathless synth-rock encore',
    quote: '"Too polished for you? Let\'s turn up the bass and make these VIPs remember they have a pulse!"'
  },
  damien: {
    action: 'works the entire candlelit balcony with open ivory silk and Parisian charm, stealing charged glances across the champagne haze',
    quote: '"Bonsoir, mon cœur… tonight every spotlight in this room is flirting directly with you."'
  },
  nadia: {
    action: 'sweeps center stage in razor-sharp emerald velvet, delivering a scorching mezzo-soprano crescendo that commands every donor in the room',
    quote: '"Excellence is the ultimate aphrodisiac—look at how effortlessly we own tonight."'
  },
  leo: {
    action: 'leans intimately into a vintage chrome mic under warm amber light, melting the whole room with velvety tenor heat',
    quote: '"This chorus is straight from the heart… stay right there in the front row for me."'
  },
  camille: {
    action: 'peels off one satin opera glove in slow noir silhouette beneath crimson drapes, turning the hall into pure Parisian seduction',
    quote: '"Velvet, shadow, and a little delicious danger—no wonder nobody wants to leave tonight."'
  },
  marcus: {
    action: 'sets the whole floor swaying with effortless rhythm and smooth bass-baritone magnetism, pulling guests right into the groove',
    quote: '"Feel that bassline in your ribs? Nobody leaves my floor without breaking a sweat tonight."'
  },
  amara: {
    action: 'radiates liquid-gold warmth under amber spots, layering Lagos Afro-soul phrasing that sends electric shivers through every booth',
    quote: '"Feel that rhythm, darling? Tonight this whole velvet hall moves on *my* heartbeat!"'
  },
  rafael: {
    action: 'moves across the floor with Rio capoeira grace in unbuttoned emerald silk, turning a live ballad into an irresistible slow dance',
    quote: '"Close your eyes and feel the heat, meu bem—midnight in Rio just walked through your doors."'
  },
  priya: {
    action: 'shimmers in royal-magenta embroidered velvet under chandelier gold, weaving classical vocal runs and hypnotic dance turns',
    quote: '"Every beat tells a love story tonight—watch closely, I saved the boldest turn just for you."'
  },
  minjae: {
    action: 'hits razor-sharp choreography under neon-violet rim light, flashing an unscripted wicked smirk that sends the crowd into frenzy',
    quote: '"No cameras, no limits—just live heat and pure adrenaline right here on your stage."'
  },
  talia: {
    action: 'owns the glowing stage wing in fitted black velvet and leather, unleashing Pacific rock-opera thunder with fearless sensuality',
    quote: '"Hold onto your champagne glasses—we\'re bringing the storm right into the spotlight!"'
  },
  viktor: {
    action: 'draws a brooding dark-romantic cello chord through candlelit haze before stepping forward with hypnotic ice-blue composure',
    quote: '"Listen to the silence right before the drop… shadow is always more intoxicating than daylight."'
  },
  valentina: {
    action: 'sweeps into the ruby footlights in plunging scarlet satin, locking fierce Buenos Aires tango eye contact across the candlelit tables',
    quote: '"Closer, mi amor… tango only gets truly unforgettable when you stop playing it safe."'
  },
  freya: {
    action: 'floats an ethereal Nordic soprano across the hushed glass lounge in champagne silk, serene and devastatingly commanding',
    quote: '"Stillness makes the pulse race faster than noise—listen to how completely we hold them."'
  },
  mateo: {
    action: 'ignites the velvet room in burgundy silk with blistering Madrid flamenco rhythm and smoldering, devoted eye contact',
    quote: '"¡Fuego! Tonight we dance until the candles burn down to gold, cariño."'
  },
  zayn: {
    action: 'weaves hypnotic Cairo oud-jazz melodies under glowing amber lanterns in obsidian satin, captivating every VIP booth effortlessly',
    quote: '"Midnight has barely begun, habibi—let them taste pure Cairo velvet tonight."'
  },
  camila: {
    action: 'dazzles in draped emerald satin with unstoppable Medellín salsa-pop fire, teasing the entire crowd onto its feet',
    quote: '"Ay, look at this energy! Nobody sits still when I take your spotlight, mi amor!"'
  },
  isabela: {
    action: 'moves like warm Bahia gold in liquid-champagne satin, wrapping the room in unhurried velvety samba-jazz sensuality',
    quote: '"Slow down and savor every single note, meu bem… tonight is pure silk and candlelight."'
  },
  zuri: {
    action: 'commands midnight-plum velvet and sweeping magenta beams with cool Cape Town neo-soul authority that makes every breath catch',
    quote: '"Feel that sub-bass hum? Watch how slowly I make the entire theater surrender."'
  }
};

export function runLiveEvent(state, { eventId, budgetIdx, headlinerId, coStarId = '', crisisChoiceIdx }) {
  const actor = getActivePlayerObj(state);
  if (getActiveActionsLeft(state) <= 0) {
    return { error: `${actor.name} has no action slots left this week—switch partner or advance week!` };
  }
  const template = eventId
    ? EVENT_TEMPLATES.find((e) => e.id === eventId) || EVENT_TEMPLATES[0]
    : EVENT_TEMPLATES[state.currentEventIndex % EVENT_TEMPLATES.length];
  const budget = template.budgetOptions[budgetIdx] || template.budgetOptions[0];
  const crisisChoice = template.crisis.choices[crisisChoiceIdx] || template.crisis.choices[0];
  const venue = getVenue(state);

  const totalCost = budget.cost + crisisChoice.cost;
  if (state.cash < totalCost) {
    return { error: `Not enough cash ($${totalCost} needed including crisis handling).` };
  }

  const headliner = headlinerId ? state.roster[headlinerId] : null;
  const headlinerDef = headlinerId ? getCharDef(headlinerId) : null;
  const validCoStarId = coStarId && coStarId !== headlinerId ? coStarId : '';
  const coStar = validCoStarId ? state.roster[validCoStarId] : null;
  const coStarDef = validCoStarId ? getCharDef(validCoStarId) : null;

  let starPower = headliner ? headliner.stats.stagePresence * 0.55 + headliner.fame * 0.45 : 48;
  let duetChem = { bonus: 0, note: '' };
  if (coStar && coStarDef && headlinerDef) {
    const coPower = coStar.stats.stagePresence * 0.55 + coStar.fame * 0.45;
    starPower = starPower * 0.65 + coPower * 0.45;
    duetChem = evaluateChemistryBetween(headlinerId, validCoStarId, state);
    if (getCharBond(state, headlinerId)?.inCourt && getCharBond(state, validCoStarId)?.inCourt) {
      duetChem.bonus += 6;
      duetChem.note = `👑 Velvet Court Sizzle: ${headlinerDef.name.split(' ')[0]} & ${coStarDef.name.split(' ')[0]} radiate electric secret tension onstage (+${duetChem.bonus})!`;
    }
  }

  const conduct = getConductProfile(state);
  const evMinigameBonus = (state.minigameBoosts?.event || 0) + (getPersonaPassive(state)?.eventBonus || 0);
  const customShowstopperBonus =
    headlinerDef?.specialization === 'ring_showstopper' || coStarDef?.specialization === 'ring_showstopper'
      ? 8
      : headlinerDef?.specialization === 'velvet_muse' || coStarDef?.specialization === 'velvet_muse'
      ? 6
      : 0;
  const quality = Math.max(
    25,
    Math.min(
      100,
      Math.round(
        45 +
          budget.qualityBonus +
          crisisChoice.bonus +
          state.skills.eventOps.level * 3 +
          (starPower - 50) * 0.35 +
          duetChem.bonus * 0.55 +
          evMinigameBonus +
          customShowstopperBonus
      )
    )
  );
  if (state.minigameBoosts) state.minigameBoosts.event = 0;

  const fillRate = Math.min(1.0, Math.max(0.38, 0.45 + state.reputation * 0.005 + quality * 0.004));
  const attendance = Math.round(venue.capacity * fillRate);
  const ticketPrice = Math.round(template.baseTicket * venue.ticketMultiplier * (budgetIdx === 2 ? 1.3 : budgetIdx === 1 ? 1.12 : 1.0));
  const grossRevenue = Math.round((attendance * ticketPrice + Math.round(attendance * 16 * (quality / 100))) * conduct.sponsorBonus);
  const netProfit = grossRevenue - totalCost;
  const repDelta = quality >= 82 ? 8 : quality >= 65 ? 4 : -3;

  spendActiveAction(state);
  state.cash += netProfit;
  state.reputation = Math.max(0, Math.min(100, state.reputation + repDelta));

  if (headliner) {
    const isAnchor = headlinerDef?.specialization === 'studio_anchor';
    headliner.fatigue = Math.min(100, headliner.fatigue + Math.round(18 * (isAnchor ? 0.65 : 1)));
    headliner.fame = Math.min(100, headliner.fame + 5);
    const hb = getCharBond(state, headlinerId);
    hb.trust = Math.min(100, hb.trust + 5);
  }
  if (coStar) {
    const isAnchorCo = coStarDef?.specialization === 'studio_anchor';
    coStar.fatigue = Math.min(100, coStar.fatigue + Math.round(14 * (isAnchorCo ? 0.65 : 1)));
    coStar.fame = Math.min(100, coStar.fame + 4);
    const cb = getCharBond(state, validCoStarId);
    cb.trust = Math.min(100, cb.trust + 4);
  }

  const leveled = addSkillXp(state, 'eventOps', quality >= 75 ? 30 : 18);
  const newLesson = unlockLesson(state, crisisChoice.lessonId);

  // Build Choice-Driven & Cast-Driven Sexy Animation Showcase Script
  const themeStyle =
    template.id === 'red-carpet-gala' ? 'gala' : template.id === 'masquerade-ball' ? 'masquerade' : 'cabaret';
  const outcomeType = crisisChoice.bonus >= 16 ? 'triumph' : crisisChoice.bonus >= 8 ? 'glamour' : 'stumble';

  const hlFirst = headlinerDef ? headlinerDef.name.split(' ')[0] : 'Your Headliner';
  const hlVignette = (headlinerDef && CAST_STAGE_VIGNETTES[headlinerDef.id]) || {
    action: 'steps smoothly into the velvet spotlight, captivating every table with effortless nocturnal allure',
    quote: '"Tonight belongs to us—don\'t take your eyes off the spotlight."'
  };

  const budgetVisualLine =
    budgetIdx === 2
      ? `Chandeliers blaze across ${venue.name} as ${attendance} dressed-to-kill VIPs sip chilled champagne under sweeping liquid-gold beams.`
      : budgetIdx === 1
      ? `Warm ruby footlights bathe ${venue.name} in intimate luxury as ${attendance} eager guests lean close to the velvet stage.`
      : `Smoky candlelight and raw underground heat pack ${venue.name} wall-to-wall with ${attendance} curious night owls.`;

  const castMomentLine = coStarDef
    ? `${headlinerDef ? headlinerDef.name : 'Your lead'} ${hlVignette.action} — then locks eyes with ${coStarDef.name}, pulling them close for an electric, breathless duet as sparks ignite across the stage!`
    : `${headlinerDef ? headlinerDef.name : 'Your lead'} ${hlVignette.action}.`;

  const climaxLine =
    outcomeType === 'triumph'
      ? `Your razor-sharp call ("${crisisChoice.label}") turns backstage tension into pure theater magic—${crisisChoice.outcome} The crowd erupts in a roaring standing ovation!`
      : outcomeType === 'glamour'
      ? `Your smooth hospitality ("${crisisChoice.label}") keeps glasses clinking and cameras flashing—${crisisChoice.outcome}`
      : `Lights briefly flicker after "${crisisChoice.label}"—${crisisChoice.outcome} Only ${hlFirst}'s sheer magnetism salvages the closing encore.`;

  const voicedMoment = `${castMomentLine} ${hlVignette.quote}`;

  const showcase = {
    themeStyle,
    budgetTier: budgetIdx,
    outcomeType,
    hasCoStar: Boolean(coStarDef),
    accentA: headlinerDef?.accent || '#e04265',
    accentB: coStarDef?.accent || '#f0b85b',
    energy: quality / 100,
    beats: [
      { badge: budgetIdx === 2 ? '✨ VIP Opulence' : budgetIdx === 1 ? '🥂 Velvet Atmosphere' : '🕯 Intimate Underground', title: 'Curtain Rise', text: budgetVisualLine },
      { badge: coStarDef ? '🔥 Electric Duet Chemistry' : '💋 Center Spotlight', title: coStarDef ? `${hlFirst} & ${coStarDef.name.split(' ')[0]}` : `${hlFirst} Owns the Room`, text: castMomentLine },
      { badge: outcomeType === 'triumph' ? '👑 Boss Masterstroke' : outcomeType === 'glamour' ? '🥂 Smooth Recovery' : '⚡ Dramatic Tension', title: 'Climax & Verdict', text: climaxLine }
    ],
    voicedMoment,
    headlinerQuote: hlVignette.quote,
    duetNote: duetChem.note
  };

  logEvent(
    state,
    'event',
    `Produced "${template.name}" with ${headlinerDef?.name || 'Solo'}${coStarDef ? ` & ${coStarDef.name}` : ''} (${attendance}/${venue.capacity} guests, ${quality}%): Net ${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit)}.`
  );
  saveState(state);

  return {
    template,
    budget,
    crisisChoice,
    headlinerDef,
    coStarDef,
    venue,
    quality,
    attendance,
    ticketPrice,
    grossRevenue,
    totalCost,
    netProfit,
    repDelta,
    leveled,
    newLesson,
    showcase
  };
}

// 4. MUSICAL PRODUCTION & LIVE OPENING NIGHT SIMULATION
export function createMusicalProduction(state, { title, genreId, stagingId, leadId, coLeadId, antagonistId }) {
  const staging = STAGING_DIRECTIONS.find((s) => s.id === stagingId) || STAGING_DIRECTIONS[0];
  if (state.cash < staging.cost) {
    return { error: `Need $${staging.cost} to finance ${staging.name} staging.` };
  }
  const uniqueCast = new Set([leadId, coLeadId, antagonistId].filter(Boolean));
  if (uniqueCast.size < 3) {
    return { error: 'Please cast three different artists for Lead, Co-Lead, and Antagonist.' };
  }

  state.cash -= staging.cost;
  state.activeMusical = {
    id: `mus_${Date.now()}`,
    title: title.trim() || 'Velvet Midnight',
    genreId,
    stagingId,
    cast: { lead: leadId, coLead: coLeadId, antagonist: antagonistId },
    rehearsal: 30,
    buzz: 20 + Math.round(state.reputation * 0.4),
    costInvested: staging.cost,
    rehearsalSessions: 0
  };

  logEvent(state, 'musical', `Greenlit original musical "${state.activeMusical.title}" ($${staging.cost} staging).`);
  saveState(state);
  return { musical: state.activeMusical };
}

export function rehearseMusical(state, focusType = 'polish') {
  if (!state.activeMusical) return { error: 'No active musical in production.' };
  const actor = getActivePlayerObj(state);
  if (getActiveActionsLeft(state) <= 0) {
    return { error: `${actor.name} has no action slots left this week—switch partner or advance week!` };
  }

  const m = state.activeMusical;
  const castIds = [m.cast.lead, m.cast.coLead, m.cast.antagonist];
  let note = '';

  if (focusType === 'polish') {
    const gain = 24 + state.skills.musicalDir.level * 2;
    m.rehearsal = Math.min(100, m.rehearsal + gain);
    castIds.forEach((id) => {
      const cs = state.roster[id];
      cs.fatigue = Math.min(100, cs.fatigue + 18);
      cs.stats.vocals = Math.min(99, cs.stats.vocals + 1);
      cs.stats.acting = Math.min(99, cs.stats.acting + 1);
    });
    note = `Intensive tech & vocal rehearsal pushed Readiness to ${m.rehearsal}%. Watch cast fatigue!`;
  } else if (focusType === 'chemistry') {
    m.rehearsal = Math.min(100, m.rehearsal + 16);
    m.buzz = Math.min(100, m.buzz + 12);
    castIds.forEach((id) => {
      const cs = state.roster[id];
      const bond = getCharBond(state, id);
      cs.fatigue = Math.min(100, cs.fatigue + 10);
      cs.morale = Math.min(100, cs.morale + 8);
      if (bond) {
        bond.chemistry = Math.min(100, bond.chemistry + 4);
        bond.trust = Math.min(100, bond.trust + 4);
      }
    });
    note = `Intimate scene-work & choreography workshop boosted Cast Morale, Chemistry, and Readiness (${m.rehearsal}%).`;
  } else {
    // Press & Preview Buzz
    m.buzz = Math.min(100, m.buzz + 26);
    castIds.forEach((id) => {
      state.roster[id].fame = Math.min(100, state.roster[id].fame + 3);
      state.roster[id].fatigue = Math.min(100, state.roster[id].fatigue + 8);
    });
    note = `Teaser cabaret clip & press interviews surged Pre-Show Buzz to ${m.buzz}%!`;
  }

  m.rehearsalSessions += 1;
  spendActiveAction(state);
  addSkillXp(state, 'musicalDir', 18);
  unlockLesson(state, 'musical-rehearsal');
  saveState(state);
  return { musical: m, note };
}

export function premiereMusical(state) {
  if (!state.activeMusical) return { error: 'No musical ready to premiere.' };
  const actor = getActivePlayerObj(state);
  if (getActiveActionsLeft(state) <= 0) {
    return { error: `${actor.name} needs 1 action slot for Opening Night—switch partner or advance week!` };
  }

  const m = state.activeMusical;
  const genre = MUSICAL_GENRES.find((g) => g.id === m.genreId) || MUSICAL_GENRES[0];
  const staging = STAGING_DIRECTIONS.find((s) => s.id === m.stagingId) || STAGING_DIRECTIONS[0];
  const venue = getVenue(state);

  const lead = state.roster[m.cast.lead];
  const coLead = state.roster[m.cast.coLead];
  const antag = state.roster[m.cast.antagonist];

  const leadDef = getCharDef(m.cast.lead);
  const coLeadDef = getCharDef(m.cast.coLead);
  const antagDef = getCharDef(m.cast.antagonist);

  const scoreCastMember = (cs, def) => {
    let s = 0;
    Object.entries(genre.weights).forEach(([k, w]) => {
      s += cs.stats[k] * w;
    });
    if (def.idealGenres.includes(genre.id)) s += 8;
    if (cs.fatigue > 70) s -= 15;
    else if (cs.fatigue > 55) s -= 6;
    return s;
  };

  const castAvg = (scoreCastMember(lead, leadDef) * 1.15 + scoreCastMember(coLead, coLeadDef) + scoreCastMember(antag, antagDef) * 0.95) / 3.1;
  const chemPair = evaluateChemistryBetween(m.cast.lead, m.cast.coLead, state);
  const rehearsalFactor = m.rehearsal >= 75 ? 10 : m.rehearsal >= 55 ? 2 : -14;
  const dirBonus = state.skills.musicalDir.level * 2.5;
  const customVocalBonus =
    ([leadDef, coLeadDef, antagDef].some((d) => d?.specialization === 'vocal_ace') ? 6 : 0) +
    (getPersonaPassive(state)?.musicalBonus || 0);

  const overallScore = Math.max(
    28,
    Math.min(
      100,
      Math.round(castAvg * 0.7 + staging.visualBonus * 0.45 + staging.chemistryBonus * 0.3 + chemPair.bonus * 0.65 + rehearsalFactor + dirBonus + customVocalBonus)
    )
  );

  // Build 3-Act Opening Night Live Breakdown
  const acts = [
    {
      act: 'Act I — Overture & Spark',
      headline: overallScore >= 75
        ? `${leadDef.name} commands the opening spotlight under ${staging.name.toLowerCase()}—you could hear a pin drop.`
        : `A slightly tentative opening cue, though ${leadDef.name}'s charisma keeps the orchestra engaged.`,
      energy: Math.min(100, Math.max(40, overallScore - 4 + Math.round(staging.visualBonus * 0.3)))
    },
    {
      act: 'Act II — Velvet Duet & Conflict',
      headline: chemPair.bonus > 0
        ? `${leadDef.name.split(' ')[0]} & ${coLeadDef.name.split(' ')[0]} ignite the central duet while ${antagDef.name} steals every shadow!`
        : `${antagDef.name} brings crisp tension, though ${leadDef.name.split(' ')[0]} & ${coLeadDef.name.split(' ')[0]} felt slightly out of sync.`,
      energy: Math.min(100, Math.max(35, overallScore + Math.round(chemPair.bonus * 0.5)))
    },
    {
      act: 'Act III — Showstopping Finale',
      headline: overallScore >= 85
        ? `STANDING OVATION! Three curtain calls, roaring balconies, and critics scribbling five-star raves.`
        : overallScore >= 70
        ? `Warm, sustained applause—word of mouth is strong and audiences leave humming the closing motif.`
        : `Polite applause—a promising concept that needed another rehearsal pass or sharper genre casting.`,
      energy: overallScore
    }
  ];

  // Financial Run Calculation (multi-night run)
  const runNights = overallScore >= 86 ? 8 : overallScore >= 72 ? 5 : 3;
  const fillRate = Math.min(1.0, Math.max(0.42, (overallScore * 0.0065 + m.buzz * 0.0045)));
  const ticketPrice = Math.round(58 * venue.ticketMultiplier * (overallScore >= 85 ? 1.25 : 1.0));
  const boxOffice = Math.round(venue.capacity * fillRate * ticketPrice * runNights * 0.55);
  const netProfit = boxOffice - m.costInvested;

  const stars = overallScore >= 90 ? 5 : overallScore >= 80 ? 4.5 : overallScore >= 70 ? 4 : overallScore >= 58 ? 3 : 2;
  const awardWon = overallScore >= 88 && state.venueTierIndex >= 1;
  if (awardWon) state.awardsWon += 1;

  // Post-Mortem Learning Insights
  const postMortem = [];
  if (m.rehearsal < 65) {
    postMortem.push('Under-Rehearsed: Readiness was below 65%. Adding 1–2 rehearsal sessions before Opening Night dramatically lifts precision.');
  } else {
    postMortem.push(`Well-Prepped (${m.rehearsal}% Readiness): Crisp transitions and vocal confidence shone through.`);
  }
  const overworked = [lead, coLead, antag].filter((c) => c.fatigue > 68);
  if (overworked.length > 0) {
    postMortem.push('Fatigue Drag: At least one principal hit Opening Night exhausted (>68% fatigue), softening vocal stamina.');
  }
  postMortem.push(chemPair.note);
  const genreFits = [leadDef, coLeadDef, antagDef].filter((d) => d.idealGenres.includes(genre.id)).length;
  postMortem.push(`Genre Fit: ${genreFits}/3 principals were natural fits for ${genre.name}.`);

  // Apply outcomes to state & cast
  spendActiveAction(state);
  state.cash += boxOffice;
  const repDelta = overallScore >= 85 ? 14 : overallScore >= 72 ? 8 : -3;
  state.reputation = Math.max(0, Math.min(100, state.reputation + repDelta));

  [lead, coLead, antag].forEach((cs) => {
    cs.fatigue = Math.min(100, cs.fatigue + 26);
    cs.fame = Math.min(100, cs.fame + (overallScore >= 80 ? 12 : 5));
    const bond = getCharBond(state, cs.id);
    if (bond) bond.trust = Math.min(100, bond.trust + (overallScore >= 75 ? 8 : 2));
    cs.morale = Math.min(100, Math.max(25, cs.morale + (overallScore >= 75 ? 10 : -4)));
  });

  const leveled = addSkillXp(state, 'musicalDir', overallScore >= 80 ? 45 : 25);
  unlockLesson(state, 'musical-genre-fit');

  const record = {
    id: m.id,
    title: m.title,
    genreName: genre.name,
    genreId: genre.id,
    week: state.week,
    overallScore,
    stars,
    boxOffice,
    netProfit,
    runNights,
    awardWon,
    castNames: [leadDef.name, coLeadDef.name, antagDef.name]
  };
  state.pastMusicals.unshift(record);
  state.activeMusical = null;

  logEvent(
    state,
    'musical',
    `Premiered "${record.title}" (${record.stars}★, Score ${overallScore}/100): Box Office $${boxOffice}${awardWon ? ' — STARLIGHT AWARD WINNER!' : ''}`
  );
  saveState(state);

  return {
    record,
    genre,
    staging,
    acts,
    postMortem,
    repDelta,
    leveled
  };
}

// 5. DATING & RELATIONSHIP DYNAMICS (SEPARATE PER-PLAYER BONDS IN CO-OP!)
export function resolveDateChoice(state, { charId, scenarioIdx, choiceIdx, allowSelfResolution = false }) {
  if (!allowSelfResolution && getActivePersonaDef(state)?.id === charId) {
    return { error: 'You are currently playing as this character! Date other cast stars or switch persona anytime.' };
  }
  const charDef = getCharDef(charId);
  const cs = getCharBond(state, charId);
  const actor = getActivePlayerObj(state);
  const scenario = charDef.dateScenarios[scenarioIdx];
  const choice = scenario.choices[choiceIdx];

  const conduct = getConductProfile(state);
  const museMult = charDef?.specialization === 'velvet_muse' ? 1.25 : 1.0;
  const rawChem = choice.effects.chemistry || 0;
  const rawTrust = choice.effects.trust || 0;
  const chemDelta = rawChem > 0 ? Math.round(rawChem * conduct.bondMult * museMult) : rawChem;
  const trustDelta = rawTrust > 0 ? Math.round(rawTrust * conduct.bondMult * museMult) : rawTrust;

  cs.chemistry = Math.max(0, Math.min(100, cs.chemistry + chemDelta));
  cs.trust = Math.max(0, Math.min(100, cs.trust + trustDelta));
  grantCharacterExperience(state.roster[charId], 'afterdark_allure', 10);
  cs.datedThisWeek = true;
  if (choice.effects.revealDynamic) {
    cs.dynamicRevealed = true;
  }
  if (rawTrust > 0 && cs.dateStage === scenarioIdx && scenarioIdx < charDef.dateScenarios.length - 1) {
    cs.dateStage += 1;
  }
  cs.partnerStatus = getRelationshipTier(cs);

  // Reward Good Conduct (Velvet Grace) for respectful, consent-first & aftercare choices!
  const styleLow = String(choice.style || '').toLowerCase();
  let graceDelta = 0;
  let graceKind = 'kind';
  if (rawTrust > 0 && rawChem >= 0) {
    graceDelta = styleLow.includes('aftercare') ? 6 : styleLow.includes('consent') ? 6 : 4;
    graceKind = styleLow.includes('aftercare') ? 'aftercare' : styleLow.includes('consent') ? 'consent' : 'kind';
  } else if (rawTrust < 0 || rawChem < 0) {
    graceDelta = -7;
    graceKind = 'slip';
  }
  const conductResult = graceDelta !== 0 ? recordConduct(state, graceDelta, { kind: graceKind, reason: choice.style }) : null;

  const leveled = addSkillXp(state, 'eq', choice.effects.eqXp || 14);
  if (scenarioIdx === 1) unlockLesson(state, 'eq-consent');
  if (scenarioIdx === 2) unlockLesson(state, 'eq-aftercare');

  logEvent(
    state,
    'romance',
    `${state.coop?.enabled ? `[${actor.name}] ` : ''}Evening with ${charDef.name} ("${scenario.title}"): Chemistry ${chemDelta >= 0 ? '+' : ''}${chemDelta}, Trust ${trustDelta >= 0 ? '+' : ''}${trustDelta}${conductResult ? ` · Velvet Grace ${conductResult.delta >= 0 ? '+' : ''}${conductResult.delta}` : ''}.`
  );
  saveState(state);

  return {
    charDef,
    charState: cs,
    scenario,
    choice,
    leveled,
    conductResult
  };
}

export function resolveHangoutChoice(state, { charId, scenarioIdx, choiceIdx, allowSelfResolution = false }) {
  if (!allowSelfResolution && getActivePersonaDef(state)?.id === charId) {
    return { error: 'You are currently playing as this character! Use Personal Craft Training on your own dossier.' };
  }
  const charDef = getCharDef(charId);
  const rosterObj = state.roster[charId];
  const bond = getCharBond(state, charId);
  const actor = getActivePlayerObj(state);
  const list = HANGOUT_SCENARIOS[charId] || [];
  const scenario = list[scenarioIdx] || list[0];
  const choice = scenario.choices[choiceIdx];

  const conduct = getConductProfile(state);
  const museMult = charDef?.specialization === 'velvet_muse' ? 1.25 : 1.0;
  const rawTrust = choice.effects.trust || 0;
  const trustDelta = rawTrust > 0 ? Math.round(rawTrust * conduct.bondMult * museMult) : rawTrust;
  bond.trust = Math.max(0, Math.min(100, bond.trust + trustDelta));
  rosterObj.morale = Math.max(0, Math.min(100, rosterObj.morale + (choice.effects.morale || 0)));
  if (choice.effects.fatigue) {
    rosterObj.fatigue = Math.max(0, Math.min(100, rosterObj.fatigue + choice.effects.fatigue));
  }
  if (choice.effects.statBoost && rosterObj.stats[choice.effects.statBoost] !== undefined) {
    rosterObj.stats[choice.effects.statBoost] = Math.min(99, rosterObj.stats[choice.effects.statBoost] + 2);
  }
  bond.datedThisWeek = true;
  if (choice.effects.revealDynamic) {
    bond.dynamicRevealed = true;
  }
  if (rawTrust > 0 && bond.hangoutStage === scenarioIdx && scenarioIdx < list.length - 1) {
    bond.hangoutStage += 1;
  }

  const conductResult =
    rawTrust > 0
      ? recordConduct(state, 4, { kind: 'kind', reason: 'Supportive hangout' })
      : rawTrust < 0
      ? recordConduct(state, -6, { kind: 'slip', reason: 'Dismissive hangout' })
      : null;

  const leveled = addSkillXp(state, choice.effects.skillKey || 'eq', choice.effects.skillXp || 16);
  const friendshipTier = getFriendshipTier(bond);

  logEvent(
    state,
    'week',
    `${state.coop?.enabled ? `[${actor.name}] ` : ''}Hung out with ${charDef.name} ("${scenario.title}"): Trust ${trustDelta >= 0 ? '+' : ''}${trustDelta} (${friendshipTier}).`
  );
  saveState(state);

  return {
    charDef,
    charState: bond,
    scenario,
    choice,
    friendshipTier,
    leveled,
    conductResult
  };
}

export function inviteToCourt(state, charId) {
  if (getActivePersonaDef(state)?.id === charId) {
    return { error: 'You are playing as this character — invite your romantic partners into your Velvet Court!' };
  }
  const def = getCharDef(charId);
  const cs = getCharBond(state, charId);
  const rosterObj = state.roster[charId];
  const style = getActiveRelStyle(state);
  const actor = getActivePlayerObj(state);

  if (!isRomanticEligible(state, def)) {
    return { error: `${def.name} is currently set to Platonic Friendship for ${actor.name}.` };
  }
  if (cs.inCourt) {
    return { error: `${def.name} is already in ${actor.name}'s ${style === 'monogamous' ? 'official partnership' : 'Velvet Court'}.` };
  }
  if (cs.trust < 32 || cs.chemistry < 32) {
    return { error: `Build at least 32 Trust & 32 Chemistry with ${def.name.split(' ')[0]} first (currently Trust ${cs.trust}, Chemistry ${cs.chemistry}).` };
  }

  const existing = getCourtMembers(state);
  if (style === 'monogamous' && existing.length >= 1) {
    return {
      error: `${actor.name} is in Monogamous mode with ${existing[0].name}. Switch to Velvet Court (Harem/Poly) mode to welcome multiple partners consensually!`
    };
  }

  cs.inCourt = true;
  cs.trust = Math.min(100, cs.trust + 8);
  cs.chemistry = Math.min(100, cs.chemistry + 10);
  rosterObj.morale = Math.min(100, rosterObj.morale + 10);
  cs.partnerStatus = getRelationshipTier(cs);

  const info = getCourtInviteInfo(def);
  const membersCount = getCourtMembers(state).length;
  if (membersCount >= 2) unlockLesson(state, 'eq-poly-harem');
  addSkillXp(state, 'eq', 20);

  logEvent(
    state,
    'romance',
    `${state.coop?.enabled ? `[${actor.name}] ` : ''}${
      style === 'monogamous'
        ? `Committed officially with ${def.name}!`
        : `Welcomed ${def.name} ("${info.roleTitle}") into Velvet Court (${membersCount} partner${membersCount > 1 ? 's' : ''})!`
    }`
  );
  saveState(state);

  return {
    def,
    info,
    membersCount,
    harmony: getCourtHarmony(state)
  };
}

export function leaveCourt(state, charId) {
  const def = getCharDef(charId);
  const cs = getCharBond(state, charId);
  const rosterObj = state.roster[charId];
  if (!cs.inCourt) return { error: 'Not currently committed.' };
  cs.inCourt = false;
  cs.trust = Math.max(10, cs.trust - 8);
  rosterObj.morale = Math.max(20, rosterObj.morale - 6);
  saveState(state);
  logEvent(state, 'romance', `Stepped back respectfully from commitment with ${def.name}.`);
  return { def };
}

export function resolveCourtEveningChoice(state, { scenarioIdx, choiceIdx }) {
  const members = getCourtMembers(state);
  if (members.length < 2) return { error: 'Invite at least 2 partners into your Velvet Court to host a group evening!' };

  const scenario = COURT_EVENING_SCENARIOS[scenarioIdx % COURT_EVENING_SCENARIOS.length];
  const choice = scenario.choices[choiceIdx];
  const lead = members[state.week % members.length];

  members.forEach((m) => {
    const bond = getCharBond(state, m.id);
    const rosterObj = state.roster[m.id];
    bond.chemistry = Math.min(100, bond.chemistry + choice.effects.chemistry);
    bond.trust = Math.min(100, bond.trust + choice.effects.trust);
    rosterObj.morale = Math.min(100, rosterObj.morale + choice.effects.morale);
    rosterObj.fatigue = Math.max(0, rosterObj.fatigue + (choice.effects.fatigue || 0));
    bond.partnerStatus = getRelationshipTier(bond);
  });

  if (getActivePlayerKey(state) === 'p2' && state.coop?.players?.p2) {
    state.coop.players.p2.courtEveningDoneThisWeek = true;
  } else {
    state.courtEveningDoneThisWeek = true;
    if (state.coop?.players?.p1) state.coop.players.p1.courtEveningDoneThisWeek = true;
  }
  state.courtScenarioIndex = (state.courtScenarioIndex + 1) % COURT_EVENING_SCENARIOS.length;
  const leveled = addSkillXp(state, 'eq', choice.effects.eqXp || 24);
  unlockLesson(state, 'eq-poly-harem');
  const harmony = getCourtHarmony(state);

  const actor = getActivePlayerObj(state);
  const names = members.map((m) => m.name.split(' ')[0]).join(', ');
  logEvent(state, 'romance', `${state.coop?.enabled ? `[${actor.name}] ` : ''}Hosted Velvet Court Evening ("${scenario.title}") with ${names} — Court Harmony ${harmony}%.`);
  saveState(state);

  return {
    members,
    lead,
    scenario,
    choice,
    replyText: choice.buildReply(lead.name.split(' ')[0]),
    harmony,
    leveled
  };
}

export function celebrateCoupleNight(state) {
  if (!state.coop?.enabled) return { error: 'Enable 2-Player Co-Op first!' };
  if (state.coop.coupleDateDoneThisWeek) return { error: 'You already celebrated Couple\'s Night this week!' };
  state.coop.coupleDateDoneThisWeek = true;
  state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + 8);
  state.reputation = Math.min(100, state.reputation + 2);
  Object.values(state.roster).forEach((cs) => {
    if (cs.signed) cs.morale = Math.min(100, cs.morale + 5);
  });
  addSkillXp(state, 'eq', 18);
  logEvent(
    state,
    'romance',
    `💑 ${state.playerName} & ${state.coop.players.p2.name} shared a midnight rooftop Couple's Night! Couple Synergy ${state.coop.coupleBond}% & +5 Cast Morale!`
  );
  saveState(state);
  return { coupleBond: state.coop.coupleBond };
}

// 6. INTERACTIVE MINIGAME REWARD ENGINE (WITH +20% CO-OP HARMONY & MASTERY BONUS!)
export function applyMinigameReward(
  state,
  {
    kind,
    pct,
    won = null,
    charId = null,
    coopBonus = false,
    kinkDef = null,
    everydayDef = null,
    stakesMode = 'romance',
    streak = 0,
    gradeRank = null,
    trialMode = null,
    simulated = false,
    comboKey = null,
    comboLabel = null,
    opponentMmr = null,
    deviceKey = null,
    margin = null,
    playerScore = null,
    opponentScore = null,
    outcomeSummary = ''
  }
) {
  const safePct = Number.isFinite(Number(pct))
    ? Math.max(0, Math.min(100, Math.round(Number(pct))))
    : won === true
    ? 85
    : 35;
  pct = safePct;
  const masteryMult = getMasteryBonusMultiplier(state, kind, kinkDef);
  const ownBonus = getOwnershipBonusSummary(state, { charId, disciplineId: kind });
  const ratio = Math.max(0.25, Math.min(1, safePct / 100)) * (coopBonus ? 1.2 : 1.0) * masteryMult * ownBonus.multiplier;
  const rewards = [];
  let practiceOnly = false;
  let lessonNote = '';

  if (!state.minigameBoosts) state.minigameBoosts = { karaoke: 0, casting: 0, event: 0 };
  if (!state.minigamesDoneThisWeek) {
    state.minigamesDoneThisWeek = { karaoke: false, casting: false, event: false, musical: false };
  }

  if (kind === 'karaoke') {
    if (state.minigamesDoneThisWeek.karaoke) {
      practiceOnly = true;
    } else {
      state.minigamesDoneThisWeek.karaoke = true;
      const tips = Math.round(70 + ratio * 190);
      const heatBoost = Math.round(5 + ratio * 11);
      state.cash += tips;
      state.minigameBoosts.karaoke = Math.max(state.minigameBoosts.karaoke, heatBoost);
      addSkillXp(state, 'crowdHost', Math.round(10 + ratio * 16));
      rewards.push(`+$${tips} Lounge Tips`, `+${heatBoost}% Next Karaoke Crowd Heat`, '+Host XP');
      if (coopBonus) rewards.push('👥 +20% Co-Op Duet Bonus!');
      if (charId && state.roster[charId]) {
        const b = getCharBond(state, charId);
        b.trust = Math.min(100, b.trust + 4);
        rewards.push(`+4 Trust (${getCharDef(charId)?.name.split(' ')[0]})`);
      }
      logEvent(state, 'karaoke', `Nailed ${coopBonus ? 'Co-Op ' : ''}Spotlight Sync (${pct}%): +$${tips} tips & +${heatBoost}% crowd boost.`);
    }
    lessonNote = 'Real-World Hosting Tip: Hitting lighting & vocal monitor cues right on the beat makes singers feel like headliners.';
  } else if (['bdsm_shibari', 'bdsm_sensory', 'bdsm_command'].includes(kind) && charId && state.roster[charId]) {
    const bond = getCharBond(state, charId);
    const cs = state.roster[charId];
    const def = getCharDef(charId);
    const labelMap = {
      bdsm_shibari: '🎀 Velvet Shibari Silk Calibration',
      bdsm_sensory: '🕯️ Candlelight & Feather Attunement',
      bdsm_command: '👑 Velvet Command & Aftercare'
    };
    const expTitle = kinkDef ? `${kinkDef.icon} ${kinkDef.name}` : labelMap[kind];
    const isAftercareSanctuary = kinkDef?.id === 'aftercare_sanctuary';
    if (bond.bdsmMinigameDoneThisWeek) {
      practiceOnly = true;
    } else {
      bond.bdsmMinigameDoneThisWeek = true;
      const chemGain = Math.round(7 + ratio * 13);
      const trustGain = Math.round((isAftercareSanctuary ? 9 : 6) + ratio * 11);
      const moraleGain = Math.round((isAftercareSanctuary ? 14 : 7) + ratio * 9);
      const fatigueDrop = isAftercareSanctuary ? 22 : 8;
      bond.chemistry = Math.min(100, bond.chemistry + chemGain);
      bond.trust = Math.min(100, bond.trust + trustGain);
      cs.morale = Math.min(100, cs.morale + moraleGain);
      cs.fatigue = Math.max(0, cs.fatigue - fatigueDrop);
      if (pct >= 72 && !bond.dynamicRevealed) {
        bond.dynamicRevealed = true;
        rewards.push('🔓 Deeper Intimate Dynamic Unlocked!');
      }
      bond.partnerStatus = getRelationshipTier(bond);
      addSkillXp(state, 'eq', Math.round(14 + ratio * 16));
      grantCharacterExperience(cs, 'afterdark_allure', Math.round(10 + ratio * 10));
      const graceGain = isAftercareSanctuary ? 8 : pct >= 85 ? 6 : 4;
      const cr = recordConduct(state, graceGain, {
        kind: kind === 'bdsm_shibari' ? 'consent' : 'aftercare',
        reason: `${expTitle} with ${def.name}`
      });
      rewards.push(
        `+${chemGain} Chemistry (${bond.chemistry})`,
        `+${trustGain} Trust (${bond.trust})`,
        `+${moraleGain} Morale (-${fatigueDrop} Fatigue)`,
        `✨ Velvet Grace +${cr.delta}`
      );
      if (coopBonus) rewards.push('👥 +20% Co-Op Velvet Synergy!');
      logEvent(
        state,
        'romance',
        `${expTitle} with ${def.name} (${pct}%): Chemistry +${chemGain}, Trust +${trustGain}, Velvet Grace +${cr.delta}.`
      );
    }
    lessonNote =
      kinkDef?.insight ||
      (kind === 'bdsm_shibari'
        ? 'Real-World Velvet Craft: Intentional pacing, attentive silk tension checks, and unhurried aftercare turn restraint into serene, exhilarating trust.'
        : kind === 'bdsm_sensory'
        ? 'Real-World Sensory Craft: Reading breathing cues and contrasting warmth, feather-light touch, praise, and stillness creates hypnotic connection.'
        : 'Real-World D/s Wisdom: Explicit consent, specific earned praise, and warm mutual aftercare are what make power-dynamic play feel deeply restorative.');
  } else if (['arcade_tetris', 'arcade_tennis', 'arcade_jewels', 'arcade_wordle', 'arcade_hearthstone_2v2', 'arcade_magic_2v2', 'arcade_wow_3d', 'arcade_fifa_3d', 'arcade_gt_3d', 'arcade_f1_3d', 'arcade_dust2', 'arcade_zerg_2v2', 'arcade_mario_maker', 'arcade_ilonggo_lingo', 'arcade_brick_breaker', 'arcade_element_td', 'arcade_legion_td', 'arcade_clash_royale', 'arcade_chess_2v2', 'arcade_sudoku_2v2', 'arcade_chore_2v2', 'arcade_soulcalibur_3d', 'arcade_petty_ungodliness', 'arcade_creature_crush'].includes(kind)) {
    const doneKey = kind;
    const def = charId ? getCharDef(charId) : null;
    const bond = charId && state.roster?.[charId] ? getCharBond(state, charId) : null;
    const cs = charId ? state.roster?.[charId] : null;
    const names = {
      arcade_tetris: '🧱 Backstage Set-Stack (Co-Op Tetris)',
      arcade_tennis: '🎾 Penthouse Sunset Doubles (Co-Op Tennis)',
      arcade_jewels: '💎 Gala Vault Match (Co-Op Bejeweled)',
      arcade_wordle: '🔤 2v2 Velvet Wordle Rush (Find All 4 Words!)',
      arcade_hearthstone_2v2: '🃏🔥 Velvet Hearthstone 2v2 (36 Classes · Shared HP)',
      arcade_magic_2v2: '🧙‍♂️🌲 Velvet Gathering 2v2 (Magic: Two-Headed Giant)',
      arcade_wow_3d: '⚔️🏰 Velvet Azeroth 3D (5-Player Cross-Faction WoW Dungeons)',
      arcade_fifa_3d: '⚽🏟️ Velvet FIFA 3D (11v11 Champions & Playable Trainer)',
      arcade_gt_3d: '🏎️🌟 Velvet Gran Turismo 3D (3-Race GT3 Team Championship)',
      arcade_f1_3d: '🏎️💨 Velvet Formula 1 3D (3-Race F1 Team World Grand Prix)',
      arcade_dust2: '🔫 Counter-Strike 1.6 de_dust2 2v2 3D',
      arcade_zerg_2v2: '🪳🧬 SwarmCraft 2 · Zerg vs Zerg 2v2 RTS (Grid)',
      arcade_mario_maker: '🍄 Velvet Maker 2P (Mario Maker + Level Editor)',
      arcade_ilonggo_lingo: '🦉 Velvet Lingo · Ilonggo / Hiligaynon',
      arcade_brick_breaker: '🧱⚡ 2-Player Brick Breaker',
      arcade_element_td: '🔥💧 2v2 Element TD',
      arcade_legion_td: '🛡️👹 2v2 Legion TD',
      arcade_clash_royale: '👑⚡ 2v2 Clash Royale',
      arcade_chess_2v2: '♟️👑 2v2 Bughouse Team Chess',
      arcade_sudoku_2v2: '🔢⚡ 2v2 Speed Sudoku Race',
      arcade_chore_2v2: '🧹✨ 2v2 Chore Rush Co-Op',
      arcade_soulcalibur_3d: '⚔️🔥 Velvet Calibur 3D (Dreamcast 1v1 & 2v2)',
      arcade_petty_ungodliness: '🏛️✨ Petty Ungodliness (Snap × Roguelike 1v1 & 2v2)',
      arcade_creature_crush: '🎲💀 Creature Crush DCG (Grundspiel + Neu-Babylon)'
    };
    const lessons = {
      arcade_tetris: 'Real-World Event Staging: Clean load-in choreography and clear left/right lanes turn chaotic backstage rushes into five-star showtime.',
      arcade_tennis: 'Real-World Doubles & Partnership: Trusting your partner\'s zone—instead of chasing every ball solo—is the secret to high-speed teamwork.',
      arcade_jewels: 'Real-World Creative Flow: Spotting bottom-row foundations first sets up effortless chain cascades in puzzles and production alike.',
      arcade_wordle: 'Real-World Team Deduction: Opening with rich vowel-consonant scouts and sharing clues lets two minds crack four puzzles faster than one.',
      arcade_hearthstone_2v2: 'Real-World 2v2 Card Synergy: Pairing a defensive class like Paladin or Priest with a Mega-Ramp Druid or Dark Druid turns shared HP into an unbeatable combo!',
      arcade_magic_2v2: 'Real-World MTG Tempo & Ramp: Early Lands, Llanowar Elves & Cultivate accelerate you straight into 12/12 Trample Worldspine Wurms while holding Instant combat tricks for lethal blowouts!',
      arcade_wow_3d: 'Real-World 5-Player Raid Synergy: Tank threat control, crisp interrupt timing, and timely heals let Horde and Alliance legends conquer Azeroth together!',
      arcade_fifa_3d: 'Real-World Football Tactics: Timely substitutions around 55–70\' inject fresh 100%-stamina pace against tired defenders, while calling High Press or Tiki-Taka shifts momentum instantly!',
      arcade_gt_3d: 'Real-World GT3 Racecraft: Smooth trail-braking into apexes and riding your teammate\'s slipstream down the main straight wins 3-Race Team Championships!',
      arcade_f1_3d: 'Real-World F1 Strategy: Managing Pirelli Soft/Medium tire wear, opening DRS on exit, and harvesting ERS under heavy braking locks in Constructors\' P1!',
      arcade_dust2: 'Real-World Tactical Comms: Watching your partner\'s flank, holding clean crossfire angles on A-Site & B-Site, and defusing together wins rounds.',
      arcade_zerg_2v2: 'Real-World Macro & Micro Balance: Never miss a Queen Larva Inject, spread your Creep early, and split against Banelings—consistent habits beat raw panic!',
      arcade_mario_maker: 'Real-World Level Design & Co-Op Play: Designing joyful challenges and rescuing each other in bubbles turns every course into shared magic.',
      arcade_ilonggo_lingo: 'Real-World Iloilo Heart: Learning even a few warm Hiligaynon words like "Palangga ta ka gid" and "Namit gid!" brings instant joy to family & love.',
      arcade_brick_breaker: 'Real-World Co-Op Angles: Covering left and right rebounds with trust lets you keep 4+ Multi-Balls alive and melt Boss Bricks in seconds!',
      arcade_element_td: 'Real-World Economy & Synergy: Banking 10% Interest Gold while unlocking Dual-Element Combos (Vapor, Magma, Nova) snowballs unstoppable late-wave defense!',
      arcade_legion_td: 'Real-World Timing Attacks: Balancing frontline Fighters with Workers and saving Mythium for coordinated Brute/Dragon sends shatters the enemy King!',
      arcade_clash_royale: 'Real-World Elixir Discipline: Defending cheaply on your side of the bridge and counter-pushing in Double Elixir wins 3-Crown blowouts!',
      arcade_chess_2v2: 'Real-World Bughouse Vision: Feeding your partner the exact knight or queen they need for a drop checkmate makes 2v2 chess pure electric teamwork!',
      arcade_sudoku_2v2: 'Real-World Logic Teamwork: Splitting top and bottom boxes while calling out forced singles lets a duo blitz an entire 9×9 grid in record time!',
      arcade_chore_2v2: 'Real-World Home Harmony: Dividing laundry, dishes, vacuuming & tidying into quick 10-minute bursts turns chores into a shared high-five win!',
      arcade_soulcalibur_3d: 'Real-World SoulCalibur Mastery: Use 8-Way Run to sidestep heavy Vertical (B) slashes, punish with Horizontal (A) sweeps, and time →+G Guard Impacts near the Ring-Out edge!',
      arcade_petty_ungodliness: 'Real-World 3-Lane Strategy: Never overcommit to a single Place of Power — charge the Central Rune early, awaken Hollow cards in Whispering Forest, and SNAP before dropping Odin or Uber Zeus!',
      arcade_creature_crush: 'Real-World Creature Crush Taktik: Balanciere 1–6er Einzelwürfel-Creatures mit 7–14er Summen-Titanen, schütze deine B-Zone gegen Direkte Angriffe und nutze verdeckte Crush-Fallen!'
    };
    if (state.minigamesDoneThisWeek[doneKey]) {
      practiceOnly = true;
    } else {
      state.minigamesDoneThisWeek[doneKey] = true;
      const romAllowed = charId ? isRomanticEligible(state, charId) : false;
      if (stakesMode === 'romance' && bond && cs) {
        const trustGain = Math.round(6 + ratio * 9);
        const chemGain = romAllowed ? Math.round(6 + ratio * 10) : 0;
        const moraleGain = Math.round(8 + ratio * 8);
        const curTrust = Number.isFinite(bond.trust) ? bond.trust : 50;
        const curChem = Number.isFinite(bond.chemistry) ? bond.chemistry : 30;
        const curMorale = Number.isFinite(cs.morale) ? cs.morale : 75;
        const curFatigue = Number.isFinite(cs.fatigue) ? cs.fatigue : 20;
        bond.trust = Math.min(100, curTrust + trustGain);
        if (chemGain > 0) bond.chemistry = Math.min(100, curChem + chemGain);
        cs.morale = Math.min(100, curMorale + moraleGain);
        cs.fatigue = Math.max(0, curFatigue - 10);
        bond.partnerStatus = getRelationshipTier(bond);
        const cr = recordConduct(state, 5, { kind: 'kind', reason: `${names[kind]} Date-Night Co-Op` });
        if (chemGain > 0) rewards.push(`+${chemGain} Chemistry (${bond.chemistry})`);
        rewards.push(`+${trustGain} Trust`, `+${moraleGain} Morale (-10 Fatigue)`, `✨ Velvet Grace +${cr.delta}`);
      } else {
        const cashGain = Math.round(240 + ratio * 480);
        const repGain = Math.round(2 + ratio * 4);
        state.cash += cashGain;
        state.reputation = Math.min(100, state.reputation + repGain);
        if (bond) bond.trust = Math.min(100, bond.trust + 4);
        addSkillXp(state, 'eventOps', Math.round(12 + ratio * 14));
        rewards.push(`+$${cashGain} Prestige Payout`, `+${repGain} Reputation`, '+Event Ops XP');
      }
      if (coopBonus) rewards.push('👥 +20% Story Co-Op Bonus!');
      logEvent(
        state,
        'week',
        `${names[kind]}${def ? ` with ${def.name}` : ''} (${pct}% · ${stakesMode === 'romance' ? 'Flirty Bet' : 'Studio Prestige'}).`
      );
    }
    lessonNote = lessons[kind];
  } else if (kind === 'everyday_dynamics' && charId && state.roster[charId]) {
    const bond = getCharBond(state, charId);
    const cs = state.roster[charId];
    const def = getCharDef(charId);
    const sceneTitle = everydayDef ? `${everydayDef.icon} ${everydayDef.name}` : '☕ Everyday Micro-Dynamics';
    const romAllowed = isRomanticEligible(state, charId);
    if (bond.everydayDoneThisWeek) {
      practiceOnly = true;
    } else {
      bond.everydayDoneThisWeek = true;
      const trustGain = Math.round((romAllowed ? 6 : 8) + ratio * 9);
      const chemGain = romAllowed ? Math.round(5 + ratio * 10) : 0;
      const moraleGain = Math.round(8 + ratio * 9);
      bond.trust = Math.min(100, bond.trust + trustGain);
      if (chemGain > 0) bond.chemistry = Math.min(100, bond.chemistry + chemGain);
      cs.morale = Math.min(100, cs.morale + moraleGain);
      cs.fatigue = Math.max(0, cs.fatigue - 12);
      bond.partnerStatus = getRelationshipTier(bond);
      addSkillXp(state, 'eq', Math.round(12 + ratio * 14));
      const graceGain = pct >= 85 ? 6 : 4;
      const cr = recordConduct(state, graceGain, {
        kind: 'kind',
        reason: `${sceneTitle} with ${def.name}`
      });
      if (chemGain > 0) rewards.push(`+${chemGain} Chemistry (${bond.chemistry})`);
      rewards.push(
        `+${trustGain} Trust (${bond.trust})`,
        `+${moraleGain} Morale (-12 Fatigue)`,
        `✨ Velvet Grace +${cr.delta}`
      );
      if (coopBonus) rewards.push('👥 +20% Co-Op Everyday Synergy!');
      logEvent(
        state,
        'social',
        `${sceneTitle} with ${def.name} (${pct}%): Trust +${trustGain}${chemGain ? `, Chemistry +${chemGain}` : ''}, Velvet Grace +${cr.delta}.`
      );
    }
    lessonNote =
      everydayDef?.insight ||
      'Real-Life Everyday D/s: Harmless daily leadership, attentive decision-relief, and warm check-ins make trust feel natural around the clock.';
  } else if (kind === 'romance' && charId && state.roster[charId]) {
    const cs = getCharBond(state, charId);
    const def = getCharDef(charId);
    if (cs.minigameDoneThisWeek) {
      practiceOnly = true;
    } else {
      cs.minigameDoneThisWeek = true;
      const chemGain = Math.round(5 + ratio * 11);
      const trustGain = Math.round(4 + ratio * 8);
      cs.chemistry = Math.min(100, cs.chemistry + chemGain);
      cs.trust = Math.min(100, cs.trust + trustGain);
      cs.partnerStatus = getRelationshipTier(cs);
      addSkillXp(state, 'eq', Math.round(10 + ratio * 14));
      rewards.push(`+${chemGain} Chemistry (${cs.chemistry})`, `+${trustGain} Trust (${cs.trust})`, '+EQ XP');
      if (coopBonus) rewards.push('👥 +20% Co-Op Synergy!');
      logEvent(state, 'romance', `Shared Velvet Pulse spark with ${def.name} (${pct}%): Chemistry +${chemGain}, Trust +${trustGain}.`);
    }
    lessonNote = 'Real-World Chemistry Tip: Matching your partner\'s pace inside the golden zone—without crossing their boundary ring—creates electric attunement.';
  } else if (kind === 'friendship' && charId && state.roster[charId]) {
    const bond = getCharBond(state, charId);
    const cs = state.roster[charId];
    const def = getCharDef(charId);
    if (bond.minigameDoneThisWeek) {
      practiceOnly = true;
    } else {
      bond.minigameDoneThisWeek = true;
      const trustGain = Math.round(6 + ratio * 10);
      const moraleGain = Math.round(6 + ratio * 10);
      bond.trust = Math.min(100, bond.trust + trustGain);
      cs.morale = Math.min(100, cs.morale + moraleGain);
      cs.fatigue = Math.max(0, cs.fatigue - 10);
      cs.stats.stagePresence = Math.min(99, cs.stats.stagePresence + 1);
      addSkillXp(state, 'eq', Math.round(10 + ratio * 14));
      rewards.push(`+${trustGain} Trust (${bond.trust})`, `+${moraleGain} Morale`, '-10 Fatigue', '+1 Stage Presence');
      if (coopBonus) rewards.push('👥 +20% Co-Op Team Bonus!');
      logEvent(state, 'week', `Espresso & Banter minigame with ${def.name} (${pct}%): Trust +${trustGain}, Morale +${moraleGain}.`);
    }
    lessonNote = 'Real-World Friendship Tip: Great hospitality + sharp backstage wisdom turn colleagues into ride-or-die allies.';
  } else if (kind === 'casting') {
    if (state.minigamesDoneThisWeek.casting) {
      practiceOnly = true;
    } else {
      state.minigamesDoneThisWeek.casting = true;
      const boost = Math.round(4 + ratio * 10);
      state.minigameBoosts.casting = Math.max(state.minigameBoosts.casting, boost);
      addSkillXp(state, 'talentEye', Math.round(12 + ratio * 16));
      rewards.push(`+${boost} Next Audition Score Boost`, '+Eye for Talent XP');
      if (coopBonus) rewards.push('👥 +20% Co-Op Split-Console Bonus!');
      logEvent(state, 'casting', `Ran ${coopBonus ? 'Co-Op ' : ''}Audition Cue Radar (${pct}%): +${boost} score boost ready for next casting brief.`);
    }
    lessonNote = 'Real-World Casting Tip: Calling clear eye-contact and vocal cues during chemistry reads helps actors unlock their best take.';
  } else if (kind === 'event') {
    if (state.minigamesDoneThisWeek.event) {
      practiceOnly = true;
    } else {
      state.minigamesDoneThisWeek.event = true;
      const boost = Math.round(5 + ratio * 10);
      state.minigameBoosts.event = Math.max(state.minigameBoosts.event, boost);
      addSkillXp(state, 'eventOps', Math.round(12 + ratio * 16));
      rewards.push(`+${boost}% Next Live Event Quality`, '+Event Ops XP');
      if (coopBonus) rewards.push('👥 +20% Co-Op Tech Desk Bonus!');
      logEvent(state, 'event', `Balanced ${coopBonus ? 'Co-Op ' : ''}Showtime Tech Desk (${pct}%): +${boost}% quality boost locked for next event.`);
    }
    lessonNote = 'Real-World Event Ops Tip: Active fader monitoring keeps sound, lights, and transitions seamless before guests notice a dip.';
  } else if (kind === 'musical' && state.activeMusical) {
    if (state.minigamesDoneThisWeek.musical) {
      practiceOnly = true;
    } else {
      state.minigamesDoneThisWeek.musical = true;
      const rehGain = Math.round(5 + ratio * 9);
      const buzzGain = Math.round(5 + ratio * 8);
      state.activeMusical.rehearsal = Math.min(100, state.activeMusical.rehearsal + rehGain);
      state.activeMusical.buzz = Math.min(100, state.activeMusical.buzz + buzzGain);
      addSkillXp(state, 'musicalDir', Math.round(12 + ratio * 18));
      rewards.push(`+${rehGain}% Musical Readiness (0 Cast Fatigue!)`, `+${buzzGain}% Opening Buzz`, '+Direction XP');
      if (coopBonus) rewards.push('👥 +20% Co-Op Direction Bonus!');
      logEvent(state, 'musical', `Tech Desk cue run for "${state.activeMusical.title}" (${pct}%): +${rehGain}% Readiness, +${buzzGain}% Buzz.`);
    }
    lessonNote = 'Real-World Musical Tip: Running dry tech cues with your lighting & sound crew polishes opening night without tiring your cast\'s voices.';
  }

  const computedRank = gradeRank || (pct >= 90 ? 'S' : pct >= 76 ? 'A' : pct >= 60 ? 'B' : 'C');
  const activeTrialId = simulated ? 'standard' : trialMode || getActiveTrialMode(state);
  const trialCfg = getTrialConfig(activeTrialId);
  const masteryUpdate = recordMasteryRun(state, {
    kind,
    kinkDef,
    pct,
    gradeRank: computedRank,
    streak,
    trialMode: activeTrialId,
    simulated
  });
  if (masteryMult > 1.01 && !practiceOnly) {
    rewards.push(`🥋 +${Math.round((masteryMult - 1) * 100)}% Mastery Perk`);
  }
  if (ownBonus.bonusPct > 0 && !practiceOnly) {
    rewards.push(`🎒 +${ownBonus.bonusPct}% Gear & Combo Bonus`);
  }
  const scopedRecord = recordScopedHighscore(state, {
    charId,
    disciplineId: kind,
    pct,
    gradeRank: computedRank,
    playingTogether: Boolean(coopBonus || state.coop?.enabled)
  });

  // Always update Ranked Per-Task (+ Per-Combo!) MMR so mastery-focused players can train & climb Leaderboards anytime!
  const mmrWeight = (practiceOnly ? 0.52 : 0.88) * (trialCfg.mmrWeight || 1.0) * (simulated ? 0.72 : 1.0);
  const resolvedOutcomeWin = typeof won === 'boolean' ? won : safePct >= 65;
  const diffRes = recordDifficultyOutcome(state, resolvedOutcomeWin, mmrWeight, {
    coopTogether: Boolean(coopBonus),
    taskId: kind,
    scorePct: safePct,
    comboKey,
    comboLabel,
    opponentMmr,
    deviceKey,
    margin,
    playerScore,
    opponentScore,
    outcomeSummary
  });
  const mmrUpdate = diffRes.mmrUpdate || null;
  saveState(state);
  return { practiceOnly, rewards, lessonNote, mmrUpdate, masteryUpdate, scopedRecord, kinkDef, everydayDef };
}

// Fast-Focus Skill-Based Minigame Simulation (equally viable fast-progression path!)
export function simulateMinigame(state, { kind, charId = null, kinkDef = null, everydayDef = null }) {
  const skillMap = {
    karaoke: state.skills.crowdHost?.level || 1,
    romance: state.skills.eq?.level || 1,
    friendship: state.skills.eq?.level || 1,
    everyday_dynamics: state.skills.eq?.level || 1,
    arcade_tetris: state.skills.eventOps?.level || 1,
    arcade_tennis: state.skills.crowdHost?.level || 1,
    arcade_jewels: state.skills.talentEye?.level || 1,
    arcade_wordle: state.skills.eq?.level || 1,
    arcade_hearthstone_2v2: state.skills.eq?.level || 1,
    arcade_magic_2v2: state.skills.eq?.level || 1,
    arcade_fifa_3d: state.skills.crowdHost?.level || 1,
    arcade_gt_3d: state.skills.eventOps?.level || 1,
    arcade_f1_3d: state.skills.eventOps?.level || 1,
    arcade_dust2: state.skills.eventOps?.level || 1,
    arcade_zerg_2v2: state.skills.eventOps?.level || 1,
    arcade_mario_maker: state.skills.musicalDir?.level || 1,
    arcade_ilonggo_lingo: state.skills.eq?.level || 1,
    bdsm_shibari: state.skills.eq?.level || 1,
    bdsm_sensory: state.skills.eq?.level || 1,
    bdsm_command: state.skills.eq?.level || 1,
    casting: state.skills.talentEye?.level || 1,
    event: state.skills.eventOps?.level || 1,
    musical: state.skills.musicalDir?.level || 1
  };
  const skillLv = skillMap[kind] || 1;
  const bond = charId && state.roster[charId] ? getCharBond(state, charId) : null;
  const bondBonus = bond ? Math.min(12, Math.round((bond.trust + bond.chemistry) / 14)) : 0;
  const coopSynergy = state.coop?.enabled ? 4 : 0;

  // Reliable high-craft simulation: scales cleanly from ~70% at Lv1 up to ~95% at high skill!
  const pct = Math.max(
    64,
    Math.min(96, Math.round(64 + skillLv * 4.5 + bondBonus + coopSynergy + (Math.random() * 8 - 3)))
  );

  const rewardResult = applyMinigameReward(state, {
    kind,
    pct,
    charId,
    coopBonus: Boolean(state.coop?.enabled),
    kinkDef,
    everydayDef,
    simulated: true
  });

  // Executive Focus Advantage: simulating minigames saves real-life time & grants +1 Bonus Work Slot (once/week)
  // plus extra Manager Skill XP so turning minigames off is a genuinely viable strategic playstyle!
  if (!rewardResult.practiceOnly) {
    const xpKeyMap = {
      karaoke: 'crowdHost',
      romance: 'eq',
      friendship: 'eq',
      casting: 'talentEye',
      event: 'eventOps',
      musical: 'musicalDir'
    };
    addSkillXp(state, xpKeyMap[kind] || 'eventOps', 10);
    rewardResult.rewards.push('⚡ +10 Executive Focus XP');

    if (!state.execFocusBonusClaimedThisWeek) {
      state.execFocusBonusClaimedThisWeek = true;
      const activeKey = getActivePlayerObj(state).key;
      if (activeKey === 'p2' && state.coop?.enabled) {
        state.coop.players.p2.actionsLeft += 1;
      } else {
        state.actionsLeft += 1;
        if (state.coop?.players?.p1) state.coop.players.p1.actionsLeft = state.actionsLeft;
      }
      rewardResult.rewards.push('⚡ +1 Bonus Action Slot This Week (Fast-Focus Perk!)');
      logEvent(state, 'week', `⚡ Executive Focus: Simulated ${kind} prep smoothly and freed up +1 bonus work slot this week!`);
    }
    saveState(state);
  }

  const grade =
    pct >= 88
      ? { rank: 'S', title: 'Executive Precision (Sim)', cls: 'tag-gold' }
      : pct >= 70
      ? { rank: 'A', title: 'Pro Delegation (Sim)', cls: 'tag-emerald' }
      : { rank: 'B', title: 'Steady Auto-Prep (Sim)', cls: 'tag-violet' };

  return { pct, grade, rewardResult, simulated: true };
}

// 1-Click Simulate ALL Remaining Weekly Prep Minigames (Karaoke + Casting + Event + Musical)
export function simAllWeeklyMinigames(state) {
  const kinds = ['karaoke', 'casting', 'event'];
  if (state.activeMusical) kinds.push('musical');

  const done = [];
  kinds.forEach((k) => {
    if (!state.minigamesDoneThisWeek?.[k]) {
      const res = simulateMinigame(state, { kind: k });
      if (!res.rewardResult.practiceOnly) {
        done.push({ kind: k, pct: res.pct, rewards: res.rewardResult.rewards });
      }
    }
  });
  return done;
}

export function signArtist(state, charId) {
  const def = getCharDef(charId);
  const cs = state.roster[charId];
  const bond = getCharBond(state, charId);
  if (cs.signed) return { error: 'Already signed to your roster.' };
  const conduct = getConductProfile(state);
  const bondDiscount = (bond?.trust ?? cs.trust) >= 25 ? 0.8 : 1.0;
  const graceMult = Math.max(0.75, 1.0 - (conduct.feeDiscount || 0));
  const signingFee = Math.round(def.fee * bondDiscount * graceMult);
  if (state.cash < signingFee) {
    return { error: `Need $${signingFee} signing retainer to bring ${def.name} onto your roster.` };
  }
  state.cash -= signingFee;
  cs.signed = true;
  if (bond) bond.trust = Math.min(100, bond.trust + 8);
  logEvent(state, 'casting', `Signed ${def.name} (${def.role}) to your agency roster for $${signingFee}.`);
  saveState(state);
  return { def, signingFee };
}
