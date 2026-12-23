// Velvet & Spotlight — ⚖️ Conscience, Legality & Delayed Future Consequences Engine
// Tracks Conscience (-100..+100), Legal Heat (0..100), Civic Rep, Underworld Clout,
// runs 1–8 Crew Legal/Illegal Ops, and fires realistic delayed future ripples in later weeks!

import { CONSCIENCE_OPERATIONS, FUTURE_RIPPLE_TEMPLATES, getOperationDef } from '../data/conscienceOps.js';
import { recordConduct } from './conduct.js';
import { getCharBond, logEvent, saveState } from './state.js';

export function ensureConscienceLedger(state) {
  if (!state) return null;
  if (!state.conscienceLedger || typeof state.conscienceLedger !== 'object') {
    state.conscienceLedger = {
      conscience: 15, // -100 (Dark Mogul) .. 0 (Gray) .. +100 (Radiant Integrity)
      heat: 0, // 0..100 Legal Scrutiny / Investigator Heat
      civicRep: 20, // 0..100 Clean Civic Standing
      underworldRep: 0, // 0..100 Shadow Syndicate Clout
      opsDoneThisWeek: 0,
      delayedConsequences: [],
      history: []
    };
  }
  const cl = state.conscienceLedger;
  if (!Array.isArray(cl.delayedConsequences)) cl.delayedConsequences = [];
  if (!Array.isArray(cl.history)) cl.history = [];
  return cl;
}

export function getConscienceProfile(state) {
  const cl = ensureConscienceLedger(state);
  const c = cl.conscience;
  let alignment = {
    id: 'gray',
    icon: '⚖️',
    label: 'Pragmatic Gray',
    cls: 'tag-gold',
    desc: 'Walking the razor\'s edge between velvet glamour and backstage intrigue.'
  };
  if (c >= 55) {
    alignment = {
      id: 'radiant',
      icon: '🕊️',
      label: 'Radiant Integrity',
      cls: 'tag-emerald',
      desc: 'Spotless conscience! Cast trusts you deeply, Civic Grants flow, and Clean Relics shine.'
    };
  } else if (c >= 20) {
    alignment = {
      id: 'clean',
      icon: '✨',
      label: 'Clear Conscience',
      cls: 'tag-emerald',
      desc: 'Respected, honest leadership — steady cast loyalty and smooth licensing.'
    };
  } else if (c <= -50) {
    alignment = {
      id: 'kingpin',
      icon: '🖤',
      label: 'Shadow Kingpin',
      cls: 'tag-crimson',
      desc: 'Feared underground power & huge black-market payouts — heavy guilt & high Legal Heat!'
    };
  } else if (c <= -15) {
    alignment = {
      id: 'shady',
      icon: '🕶️',
      label: 'Guilty Shadows',
      cls: 'tag-crimson',
      desc: 'Shady shortcuts brought fast money — whispers & investigators are closing in.'
    };
  }

  const heatRisk =
    cl.heat >= 70
      ? { label: '🚨 CRITICAL RAID RISK', cls: 'tag-crimson' }
      : cl.heat >= 40
      ? { label: '⚠️ ACTIVE SCRUTINY', cls: 'tag-gold' }
      : cl.heat >= 15
      ? { label: '👀 WATCHED', cls: 'tag-violet' }
      : { label: '✓ CLEAN RECORD', cls: 'tag-emerald' };

  return { ...cl, alignment, heatRisk };
}

export function adjustConscienceAndHeat(
  state,
  { conscienceDelta = 0, heatDelta = 0, civicDelta = 0, underworldDelta = 0, reason = '' } = {}
) {
  const cl = ensureConscienceLedger(state);
  cl.conscience = Math.max(-100, Math.min(100, Math.round(cl.conscience + conscienceDelta)));
  cl.heat = Math.max(0, Math.min(100, Math.round(cl.heat + heatDelta)));
  cl.civicRep = Math.max(0, Math.min(100, Math.round(cl.civicRep + civicDelta)));
  cl.underworldRep = Math.max(0, Math.min(100, Math.round(cl.underworldRep + underworldDelta)));
  if (reason) {
    cl.history.unshift({
      week: state.week,
      reason,
      conscienceDelta,
      heatDelta,
      at: Date.now()
    });
    cl.history = cl.history.slice(0, 24);
  }
  return cl;
}

export function scheduleFutureRipple(state, rippleId, { delayWeeks = 1, sourceLabel = '' } = {}) {
  const cl = ensureConscienceLedger(state);
  const tpl = FUTURE_RIPPLE_TEMPLATES[rippleId];
  if (!tpl) return null;
  const dueWeek = (state.week || 1) + Math.max(1, delayWeeks);
  const entry = {
    uid: `rip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    rippleId,
    dueWeek,
    createdWeek: state.week || 1,
    polarity: tpl.polarity,
    title: tpl.title,
    icon: tpl.icon,
    sourceLabel: sourceLabel || tpl.title
  };
  cl.delayedConsequences.push(entry);
  return entry;
}

export function executeConscienceOperation(state, { opId, crewIds = [] }) {
  const cl = ensureConscienceLedger(state);
  const op = getOperationDef(opId);
  if (!op) return { error: 'Unknown operation.' };

  if (cl.opsDoneThisWeek >= 2) {
    return { error: 'Max 2 Legal/Illegal Operations per week — advance to next week to run more!' };
  }
  const cleanCrew = [...new Set((crewIds || []).filter((id) => Boolean(state.roster?.[id])))].slice(0, op.maxCrew);
  if (cleanCrew.length < op.minCrew) {
    return { error: `Assign at least ${op.minCrew} cast member(s) to this operation!` };
  }
  if (op.upfrontCost > 0 && state.cash < op.upfrontCost) {
    return { error: `Need $${op.upfrontCost} upfront to organize ${op.name}.` };
  }

  // Crew size & stats scale rewards cleanly (up to 8 stars!)
  const crewScale = 1 + (cleanCrew.length - 1) * 0.24;
  const netCash = Math.round(op.baseCash * crewScale) - op.upfrontCost;
  state.cash = Math.max(0, state.cash + netCash);
  if (op.repDelta) {
    state.reputation = Math.max(0, Math.min(100, state.reputation + op.repDelta));
  }

  // Apply cast effects to all 1–8 assigned crew members!
  cleanCrew.forEach((cid) => {
    const cs = state.roster[cid];
    const bond = getCharBond(state, cid);
    if (cs) {
      cs.morale = Math.max(10, Math.min(100, cs.morale + op.moraleDelta));
      cs.fatigue = Math.min(100, cs.fatigue + (op.legality === 'illegal' ? 10 : 6));
      if (op.legality === 'legal') {
        cs.stats.stagePresence = Math.min(99, cs.stats.stagePresence + 1);
      }
    }
    if (bond && op.trustDelta) {
      bond.trust = Math.max(0, Math.min(100, bond.trust + op.trustDelta));
    }
  });

  // Apply Conscience, Heat, Civic & Underworld standing + Velvet Grace tie-in!
  adjustConscienceAndHeat(state, {
    conscienceDelta: op.conscienceDelta,
    heatDelta: op.heatDelta,
    civicDelta: op.civicDelta,
    underworldDelta: op.underworldDelta,
    reason: `${op.icon} ${op.name} (${cleanCrew.length} crew)`
  });

  recordConduct(state, op.legality === 'legal' ? 6 : -6, {
    kind: op.legality === 'legal' ? 'kind' : 'slip',
    reason: op.name
  });

  const ripple = op.futureRippleId
    ? scheduleFutureRipple(state, op.futureRippleId, {
        delayWeeks: op.futureDelayWeeks || 1,
        sourceLabel: `${op.icon} ${op.short} (Week ${state.week})`
      })
    : null;

  cl.opsDoneThisWeek += 1;
  logEvent(
    state,
    op.legality === 'legal' ? 'week' : 'event',
    `${op.icon} Ran ${op.legality.toUpperCase()} Op "${op.name}" with ${cleanCrew.length} star(s): ${netCash >= 0 ? `+$${netCash}` : `-$${Math.abs(netCash)}`}, Conscience ${op.conscienceDelta >= 0 ? '+' : ''}${op.conscienceDelta}, Heat ${op.heatDelta >= 0 ? '+' : ''}${op.heatDelta}.`
  );
  saveState(state);

  return {
    op,
    crewCount: cleanCrew.length,
    netCash,
    ripple,
    profile: getConscienceProfile(state)
  };
}

export function runRedemptionCleanup(state, kind = 'restitution') {
  const cl = ensureConscienceLedger(state);
  if (kind === 'restitution') {
    const cost = 900;
    if (state.cash < cost) return { error: `Need $${cost} for Legal Restitution & Clean Compliance Filing.` };
    state.cash -= cost;
    adjustConscienceAndHeat(state, {
      conscienceDelta: 16,
      heatDelta: -26,
      civicDelta: 10,
      reason: '⚖️ Public Restitution & Legal Cleanup'
    });
    recordConduct(state, 7, { kind: 'kind', reason: 'Public Restitution' });
    logEvent(state, 'week', '⚖️ Filed Public Restitution (-$900): Conscience +16, Legal Heat -26!');
    saveState(state);
    return { title: '⚖️ Public Restitution Filed!', summary: 'Conscience +16 · Legal Heat -26 · Civic Rep +10' };
  }
  // Quiet community amends (low cost!)
  const cost = 300;
  if (state.cash < cost) return { error: `Need $${cost} for Quiet Amends & Charity Donation.` };
  state.cash -= cost;
  adjustConscienceAndHeat(state, {
    conscienceDelta: 10,
    heatDelta: -12,
    civicDelta: 6,
    reason: '🕊️ Quiet Amends & Anonymous Charity'
  });
  saveState(state);
  return { title: '🕊️ Quiet Amends Made!', summary: 'Conscience +10 · Legal Heat -12 · Civic Rep +6' };
}

// Called on advanceWeek(): resets weekly op cap, cools tiny natural Heat if Conscience is clean,
// triggers Heat Audit if Heat >= 75, and returns any due Future Consequences!
export function processWeeklyConscienceTick(state) {
  const cl = ensureConscienceLedger(state);
  cl.opsDoneThisWeek = 0;

  // Natural conscience effects on morale & heat
  if (cl.conscience >= 45 && cl.heat > 0) {
    cl.heat = Math.max(0, cl.heat - 4);
  }
  if (cl.conscience <= -45) {
    // Guilty atmosphere subtly adds fatigue to principled cast
    Object.values(state.roster || {}).forEach((cs) => {
      if (cs.signed) cs.morale = Math.max(20, cs.morale - 3);
    });
  }

  // If Legal Heat >= 75 and no bad ripple is due yet, inject an urgent surprise inspection!
  const due = cl.delayedConsequences.filter((r) => r.dueWeek <= state.week);
  if (cl.heat >= 75 && !due.some((d) => d.polarity === 'bad')) {
    const emergency = scheduleFutureRipple(state, 'police_sting_threat', {
      delayWeeks: 0,
      sourceLabel: `🚨 High Legal Heat (${cl.heat}/100)`
    });
    if (emergency) {
      emergency.dueWeek = state.week;
    }
  }
  saveState(state);
  return getDueFutureRipples(state);
}

export function getDueFutureRipples(state) {
  const cl = ensureConscienceLedger(state);
  return cl.delayedConsequences.filter((r) => r.dueWeek <= state.week);
}

export function resolveFutureRippleChoice(state, { uid, choiceIdx }) {
  const cl = ensureConscienceLedger(state);
  const idx = cl.delayedConsequences.findIndex((r) => r.uid === uid);
  if (idx < 0) return { error: 'Future consequence already resolved.' };
  const entry = cl.delayedConsequences[idx];
  const tpl = FUTURE_RIPPLE_TEMPLATES[entry.rippleId];
  const choice = tpl?.choices?.[choiceIdx];
  if (!tpl || !choice) return { error: 'Invalid resolution choice.' };

  cl.delayedConsequences.splice(idx, 1);
  const eff = choice.effects || {};
  if (eff.cash) state.cash = Math.max(0, state.cash + eff.cash);
  if (eff.rep) state.reputation = Math.max(0, Math.min(100, state.reputation + eff.rep));
  if (eff.resetHeat) cl.heat = 0;

  adjustConscienceAndHeat(state, {
    conscienceDelta: eff.conscience || 0,
    heatDelta: eff.heat || 0,
    civicDelta: eff.civic || 0,
    underworldDelta: eff.underworld || 0,
    reason: `⚡ Resolved: ${tpl.title}`
  });

  if (eff.moraleAll || eff.trustAll) {
    Object.keys(state.roster || {}).forEach((cid) => {
      const cs = state.roster[cid];
      if (eff.moraleAll && cs) cs.morale = Math.max(15, Math.min(100, cs.morale + eff.moraleAll));
      if (eff.trustAll) {
        const b = getCharBond(state, cid);
        if (b) b.trust = Math.max(0, Math.min(100, b.trust + eff.trustAll));
      }
    });
  }

  logEvent(state, tpl.polarity === 'good' ? 'week' : 'event', `⚡ Future Consequence: ${tpl.title} — ${choice.label}`);
  saveState(state);
  return { entry, tpl, choice, remainingDue: getDueFutureRipples(state) };
}
