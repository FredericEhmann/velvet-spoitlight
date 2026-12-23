// Velvet & Spotlight — 🌟 Mega Ventures Simulation Engine
// Superhero Crime-Fighting Squad, Ninja Gym, TV/Movies/Quiz, Global Landlord (Iloilo/Germany/London/Orlando/Santorini),
// Nursing Homes, Computer Science Software Company, and Precinct 99 Police vs. Criminal Organizations!

import { CHARACTERS } from '../data/characters.js';
import {
  CRIME_SCAM_OPS,
  GYM_WORKOUTS,
  HERO_MISSIONS,
  NURSING_HOME_TIERS,
  POLICE_99_OPS,
  REAL_ESTATE_PROPERTIES,
  SOFTWARE_PRODUCTS,
  SUPERPOWERS,
  TV_MOVIE_FORMATS
} from '../data/megaVentures.js';
import { ensureAutoTimeState } from './autoTime.js';
import { adjustConscienceAndHeat } from './conscienceEngine.js';
import { logEvent } from './state.js';

export function ensureMegaVentures(state) {
  if (!state) return null;
  if (!state.megaVentures || typeof state.megaVentures !== 'object') {
    state.megaVentures = {
      heroPowers: {
        marisol: 'angel-nurse-aura',
        elena: 'emerald-gravity-belt',
        damien: 'time-sorcerer'
      },
      heroSquad: ['marisol', 'elena', 'damien'],
      gymPower: 14,
      gymWorkoutsDone: 0,
      heroMissionsWon: 0,
      tvShowsProduced: [],
      nursingHomeLevel: 0,
      softwareCompany: {
        founded: false,
        name: 'Ohana & Velvet Tech Labs',
        shippedIds: [],
        weeklySaas: 0
      },
      properties: {}, // propId -> { owned: true, fairRent: true }
      police99OpsDone: 0,
      crimeOpsDone: 0,
      quizBestPrize: 0,
      tripsTaken: 0
    };
  }
  const mv = state.megaVentures;
  if (!mv.heroPowers || typeof mv.heroPowers !== 'object') mv.heroPowers = {};
  if (!Array.isArray(mv.heroSquad)) mv.heroSquad = ['marisol', 'elena', 'damien'];
  if (typeof mv.gymPower !== 'number') mv.gymPower = 14;
  if (!Array.isArray(mv.tvShowsProduced)) mv.tvShowsProduced = [];
  if (!mv.softwareCompany || typeof mv.softwareCompany !== 'object') {
    mv.softwareCompany = { founded: false, name: 'Ohana & Velvet Tech Labs', shippedIds: [], weeklySaas: 0 };
  }
  if (!Array.isArray(mv.softwareCompany.shippedIds)) mv.softwareCompany.shippedIds = [];
  if (!mv.properties || typeof mv.properties !== 'object') mv.properties = {};
  return mv;
}

export function getHeroSquadPower(state) {
  const mv = ensureMegaVentures(state);
  const squad = mv.heroSquad.slice(0, 3);
  let total = Math.round(mv.gymPower * 0.85);
  squad.forEach((cid) => {
    const ch = CHARACTERS.find((c) => c.id === cid);
    const pDef = SUPERPOWERS.find((p) => p.id === mv.heroPowers[cid]);
    const baseStat = ch
      ? Math.round(((ch.stats.stagePresence || 75) + (ch.stats.reliability || 75) + (ch.stats.dance || 75)) / 12)
      : 16;
    total += baseStat + (pDef?.powerBonus || 8);
  });
  return Math.min(125, total);
}

export function assignHeroPower(state, charId, powerId) {
  const mv = ensureMegaVentures(state);
  const pDef = SUPERPOWERS.find((p) => p.id === powerId);
  const ch = CHARACTERS.find((c) => c.id === charId);
  if (!pDef || !ch) return { ok: false, error: 'Invalid character or superpower.' };
  mv.heroPowers[charId] = pDef.id;
  logEvent(state, `🦸 ${ch.name} awakened ${pDef.icon} ${pDef.name}!`);
  return { ok: true, charName: ch.name, power: pDef };
}

export function toggleHeroSquadMember(state, charId) {
  const mv = ensureMegaVentures(state);
  const idx = mv.heroSquad.indexOf(charId);
  if (idx >= 0) {
    if (mv.heroSquad.length <= 1) return { ok: false, error: 'Keep at least 1 hero on your crime-fighting squad!' };
    mv.heroSquad.splice(idx, 1);
    return { ok: true, added: false };
  }
  if (mv.heroSquad.length >= 3) {
    mv.heroSquad.shift();
  }
  mv.heroSquad.push(charId);
  return { ok: true, added: true };
}

export function runGymWorkout(state, workoutId) {
  const mv = ensureMegaVentures(state);
  const w = GYM_WORKOUTS.find((x) => x.id === workoutId);
  if (!w) return { ok: false, error: 'Workout not found.' };
  if (state.cash < w.cost) return { ok: false, error: `Need $${w.cost} for ${w.title}.` };

  state.cash -= w.cost;
  mv.gymPower = Math.min(100, mv.gymPower + w.gymPowerGain);
  mv.gymWorkoutsDone = (mv.gymWorkoutsDone || 0) + 1;

  const at = ensureAutoTimeState(state);
  at.stamina = Math.min(100, Math.round((at.stamina || 0) + w.staminaGain));
  at.p2Stamina = Math.min(100, Math.round((at.p2Stamina || 0) + w.staminaGain));

  if (w.fatigueDelta < 0) {
    Object.values(state.roster || {}).forEach((cs) => {
      if (cs && typeof cs.fatigue === 'number') {
        cs.fatigue = Math.max(0, Math.round(cs.fatigue + w.fatigueDelta));
      }
    });
    if (state.coop) {
      state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + 5);
    }
  }

  logEvent(state, `💪 Gym Session: ${w.title} — Physical Power now ${mv.gymPower}!`);
  return { ok: true, workout: w, gymPower: mv.gymPower };
}

export function runHeroMission(state, missionId) {
  const mv = ensureMegaVentures(state);
  const m = HERO_MISSIONS.find((x) => x.id === missionId);
  if (!m) return { ok: false, error: 'Mission not found.' };

  const squadPower = getHeroSquadPower(state);
  const roll = squadPower + Math.round((Math.random() - 0.32) * 18);
  const victory = roll >= m.difficulty;
  const payout = victory ? m.payout : Math.round(m.payout * 0.45);
  const repGain = victory ? m.rep : Math.max(2, Math.round(m.rep * 0.4));

  state.cash += payout;
  state.reputation += repGain;
  if (victory) mv.heroMissionsWon = (mv.heroMissionsWon || 0) + 1;

  adjustConscienceAndHeat(state, {
    conscienceDelta: victory ? m.conscience : Math.round(m.conscience * 0.5),
    civicDelta: victory ? 8 : 3,
    heatDelta: victory ? -6 : 0,
    reason: `🦸 Hero Mission: ${m.title}`
  });

  logEvent(state, `${m.icon} Hero Mission "${m.title}" — ${victory ? 'VICTORY!' : 'Scraped Through!'} (+$${payout}, +${repGain} Rep)`);
  return { ok: true, mission: m, victory, squadPower, payout, repGain };
}

export function produceTvOrMovieShow(state, formatId) {
  const mv = ensureMegaVentures(state);
  const f = TV_MOVIE_FORMATS.find((x) => x.id === formatId);
  if (!f) return { ok: false, error: 'TV/Movie format not found.' };
  if (state.cash < f.cost) return { ok: false, error: `Need $${f.cost.toLocaleString()} production budget.` };

  state.cash -= f.cost;
  let bonusMult = 1.0;
  if (f.usesGymPower) bonusMult += mv.gymPower * 0.006;
  if (mv.properties['germany-loft']?.owned && f.category.includes('TV')) bonusMult += 0.12;
  if (mv.properties['london-westend']?.owned && f.category.includes('Movie')) bonusMult += 0.12;

  const quality = Math.min(99, Math.round(70 + mv.gymPower * 0.18 + Math.random() * 18));
  const gross = Math.round(f.basePayout * bonusMult * (0.86 + (quality / 100) * 0.35));
  const net = gross - f.cost;
  state.cash += gross;
  state.reputation += f.repGain;

  if (f.conscience) {
    adjustConscienceAndHeat(state, {
      conscienceDelta: f.conscience,
      civicDelta: f.conscience > 0 ? Math.round(f.conscience * 0.5) : 0,
      reason: `📺 Produced ${f.name}`
    });
  }

  const record = {
    id: f.id,
    icon: f.icon,
    name: f.name,
    category: f.category,
    week: state.week,
    quality,
    gross,
    net
  };
  mv.tvShowsProduced.unshift(record);
  mv.tvShowsProduced = mv.tvShowsProduced.slice(0, 12);

  logEvent(state, `${f.icon} Premiered "${f.name}" — Critic Score ${quality}/100 · Gross $${gross.toLocaleString()}!`);
  return { ok: true, format: f, record };
}

export function buyRealEstateProperty(state, propId) {
  const mv = ensureMegaVentures(state);
  const prop = REAL_ESTATE_PROPERTIES.find((p) => p.id === propId);
  if (!prop) return { ok: false, error: 'Property not found.' };
  if (mv.properties[propId]?.owned) return { ok: false, error: 'Already owned!' };
  if (state.cash < prop.price) return { ok: false, error: `Need $${prop.price.toLocaleString()} to purchase ${prop.name}.` };

  state.cash -= prop.price;
  mv.properties[propId] = { owned: true, fairRent: true };
  state.reputation += 7;
  logEvent(state, `🏠 Acquired ${prop.flag} ${prop.name} (${prop.city}) — Weekly rent now active!`);
  return { ok: true, prop };
}

export function togglePropertyRentMode(state, propId) {
  const mv = ensureMegaVentures(state);
  const owned = mv.properties[propId];
  const prop = REAL_ESTATE_PROPERTIES.find((p) => p.id === propId);
  if (!owned?.owned || !prop) return { ok: false, error: 'Own this property first.' };
  owned.fairRent = !owned.fairRent;
  return { ok: true, prop, fairRent: owned.fairRent };
}

export function takeRomanticTrip(state, propId) {
  const mv = ensureMegaVentures(state);
  const prop = REAL_ESTATE_PROPERTIES.find((p) => p.id === propId);
  if (!prop || !mv.properties[propId]?.owned) return { ok: false, error: 'Purchase this property first to unlock private getaways!' };
  mv.tripsTaken = (mv.tripsTaken || 0) + 1;
  if (state.coop) {
    state.coop.coupleBond = Math.min(100, (state.coop.coupleBond || 82) + 10);
  }
  const at = ensureAutoTimeState(state);
  at.stamina = 100;
  at.p2Stamina = 100;
  Object.values(state.roster || {}).forEach((cs) => {
    if (cs && typeof cs.fatigue === 'number') cs.fatigue = Math.max(0, cs.fatigue - 24);
  });
  logEvent(state, `✈️ Romantic Getaway at ${prop.flag} ${prop.city} — Stamina 100% & Couple Synergy soared!`);
  return { ok: true, prop };
}

export function upgradeNursingHome(state) {
  const mv = ensureMegaVentures(state);
  const nextLevel = (mv.nursingHomeLevel || 0) + 1;
  const tier = NURSING_HOME_TIERS.find((t) => t.level === nextLevel);
  if (!tier) return { ok: false, error: 'Your Nursing Home Sanctuary is already at Max Level 3!' };
  if (state.cash < tier.cost) return { ok: false, error: `Need $${tier.cost.toLocaleString()} to build ${tier.name}.` };

  state.cash -= tier.cost;
  mv.nursingHomeLevel = tier.level;
  state.reputation += 12;
  adjustConscienceAndHeat(state, {
    conscienceDelta: 15,
    civicDelta: 14,
    reason: `🏥 Opened ${tier.name}`
  });
  logEvent(state, `🏥 Built ${tier.name} (+$${tier.weeklyIncome}/wk & +${tier.consciencePerWeek} Good Conscience/wk)!`);
  return { ok: true, tier };
}

export function shipSoftwareProduct(state, productId) {
  const mv = ensureMegaVentures(state);
  const prod = SOFTWARE_PRODUCTS.find((p) => p.id === productId);
  if (!prod) return { ok: false, error: 'Software product not found.' };
  if (state.cash < prod.cost) return { ok: false, error: `Need $${prod.cost.toLocaleString()} R&D budget.` };

  state.cash -= prod.cost;
  mv.softwareCompany.founded = true;
  const firstShip = !mv.softwareCompany.shippedIds.includes(prod.id);
  if (firstShip) {
    mv.softwareCompany.shippedIds.push(prod.id);
    mv.softwareCompany.weeklySaas += prod.weeklySaas;
  }
  const payout = firstShip ? prod.basePayout : Math.round(prod.basePayout * 0.72);
  state.cash += payout;
  state.reputation += firstShip ? 9 : 4;

  adjustConscienceAndHeat(state, {
    conscienceDelta: prod.conscience,
    civicDelta: Math.round(prod.conscience * 0.5),
    reason: `💻 Shipped ${prod.name}`
  });

  logEvent(state, `💻 ${mv.softwareCompany.name} shipped ${prod.name} (+$${payout.toLocaleString()}, SaaS MRR $${mv.softwareCompany.weeklySaas}/wk)!`);
  return { ok: true, prod, firstShip, payout, weeklySaas: mv.softwareCompany.weeklySaas };
}

export function runPoliceOrCrimeOp(state, opId, kind = 'police') {
  const mv = ensureMegaVentures(state);
  const pool = kind === 'crime' ? CRIME_SCAM_OPS : POLICE_99_OPS;
  const op = pool.find((o) => o.id === opId);
  if (!op) return { ok: false, error: 'Operation not found.' };

  state.cash += op.payout;
  state.reputation = Math.max(0, state.reputation + op.rep);
  if (kind === 'crime') mv.crimeOpsDone = (mv.crimeOpsDone || 0) + 1;
  else mv.police99OpsDone = (mv.police99OpsDone || 0) + 1;

  adjustConscienceAndHeat(state, {
    conscienceDelta: op.conscience,
    heatDelta: op.heatDelta,
    civicDelta: kind === 'police' ? 9 : 0,
    underworldDelta: kind === 'crime' ? 12 : 0,
    reason: `${op.icon} ${op.name}`
  });

  logEvent(state, `${op.icon} ${op.name} completed (+$${op.payout.toLocaleString()} · Conscience ${op.conscience > 0 ? '+' : ''}${op.conscience}).`);
  return { ok: true, op, kind };
}

export function computeWeeklyVenturesSummary(state) {
  const mv = ensureMegaVentures(state);
  const nhTier = NURSING_HOME_TIERS.find((t) => t.level === mv.nursingHomeLevel) || null;
  const nursingIncome = nhTier ? nhTier.weeklyIncome : 0;
  const saasIncome = mv.softwareCompany?.weeklySaas || 0;
  let rentIncome = 0;
  let fairCount = 0;
  let luxuryCount = 0;
  REAL_ESTATE_PROPERTIES.forEach((p) => {
    const rec = mv.properties[p.id];
    if (rec?.owned) {
      if (rec.fairRent) {
        rentIncome += p.fairRent;
        fairCount += 1;
      } else {
        rentIncome += p.luxuryRent;
        luxuryCount += 1;
      }
    }
  });
  return {
    nursingIncome,
    nursingConscience: nhTier ? nhTier.consciencePerWeek : 0,
    saasIncome,
    rentIncome,
    fairCount,
    luxuryCount,
    totalWeeklyIncome: nursingIncome + saasIncome + rentIncome
  };
}

export function processWeeklyMegaVenturesTick(state) {
  const summary = computeWeeklyVenturesSummary(state);
  if (summary.totalWeeklyIncome <= 0 && summary.nursingConscience <= 0) return summary;

  state.cash += summary.totalWeeklyIncome;
  const conscienceDelta = summary.nursingConscience + summary.fairCount * 2 - summary.luxuryCount * 3;
  if (conscienceDelta !== 0) {
    adjustConscienceAndHeat(state, {
      conscienceDelta,
      civicDelta: Math.max(0, summary.nursingConscience),
      reason: '🏢 Weekly Nursing Home, CS Software & Landlord Portfolio'
    });
  }
  logEvent(
    state,
    `🏢 Weekly Ventures Income: +$${summary.totalWeeklyIncome.toLocaleString()} (🏥 $${summary.nursingIncome} Care · 💻 $${summary.saasIncome} SaaS · 🏠 $${summary.rentIncome} Rent)`
  );
  return summary;
}
