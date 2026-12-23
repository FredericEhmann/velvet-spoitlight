// Velvet & Spotlight — Daily Autonomous Character Reaction & World-Memory Engine
// When a Manual-React character has an unconfirmed interaction and nobody confirms in time
// (by End of Real Day / midnight, on Next Week, or via End-of-Day Sweep), the character
// automatically reacts in a way that authentically fits:
//   1. Their real personality, attachment style, traits & intimate power dynamic
//   2. The history of decisions made so far in THIS specific world (per-character + studio-wide)
//   3. Their current bond, trust, chemistry, morale, fatigue & Velvet Grace climate

import { getConductProfile } from './conduct.js';

export function getLocalDayKey(ts = Date.now()) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getEndOfTodayMs(ts = Date.now()) {
  const d = new Date(ts);
  d.setHours(23, 59, 59, 999);
  // Ensure at least 15 minutes buffer if created right at 23:55 so user can still confirm
  return Math.max(d.getTime(), ts + 15 * 60 * 1000);
}

export function formatRemainingUntil(dueAt, now = Date.now()) {
  const diff = Number(dueAt || 0) - now;
  if (diff <= 0) return 'Due now';
  const totalMins = Math.ceil(diff / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs >= 1) return `${hrs}h ${mins}m left today`;
  return `${mins}m left today`;
}

export function createInitialWorldDecisions() {
  return {
    totals: {
      warm: 0,
      bold: 0,
      dominant: 0,
      gentle: 0,
      boundary: 0,
      brash: 0,
      creative: 0
    },
    byChar: {}, // charId -> [{ week, day, kind, style, tone, deltaChem, deltaTrust, wasManual, summary }]
    recentLog: [], // last 24 world-wide decisions
    lastDailySweepDay: getLocalDayKey(),
    dailyAutoLog: [] // last 20 auto-resolved daily reactions for transparency & replay
  };
}

export function classifyDecisionTone(style = '', label = '', effects = {}) {
  const txt = `${style} ${label}`.toLowerCase();
  const chem = Number(effects?.chemistry || 0);
  const trust = Number(effects?.trust || 0);

  if (chem < 0 || trust < 0 || /brash|misread|pushy|bluster|arrogant|cold|harsh|dismiss|ego|ignore/.test(txt)) {
    return 'brash';
  }
  if (/boundary|slow|space|calm|poised|footing|step back|raincheck/.test(txt)) {
    return 'boundary';
  }
  if (/dominant|command|grounding|take charge|lead|assertive|control|claim/.test(txt)) {
    return 'dominant';
  }
  if (/bold|flirt|teas|spark|fire|electric|challenge|playful|wicked|tension|intense|passion|primal/.test(txt)) {
    return 'bold';
  }
  if (/praise|consent|aftercare|warm|trust|sincere|listen|gentle|comfort|care|heart|support|respect|egalitarian/.test(txt)) {
    return 'warm';
  }
  if (/craft|music|song|stage|art|rehears|direct|creative|talent/.test(txt)) {
    return 'creative';
  }
  return chem > trust ? 'bold' : 'warm';
}

export function recordWorldDecision(
  state,
  { charId, kind = 'date', style = '', label = '', effects = {}, wasManual = false, wasAutoDaily = false, summary = '' } = {}
) {
  if (!state) return;
  if (!state.worldDecisions) state.worldDecisions = createInitialWorldDecisions();
  const wd = state.worldDecisions;
  if (!wd.totals) wd.totals = createInitialWorldDecisions().totals;
  if (!wd.byChar) wd.byChar = {};
  if (!Array.isArray(wd.recentLog)) wd.recentLog = [];

  const tone = classifyDecisionTone(style, label, effects);
  wd.totals[tone] = (wd.totals[tone] || 0) + 1;
  if (tone === 'dominant') wd.totals.bold = (wd.totals.bold || 0) + 0.5;
  if (tone === 'gentle') wd.totals.warm = (wd.totals.warm || 0) + 0.5;

  const entry = {
    week: state.week || 1,
    day: getLocalDayKey(),
    charId: charId || null,
    kind,
    style: String(style || '').slice(0, 48),
    tone,
    deltaChem: Number(effects?.chemistry || 0),
    deltaTrust: Number(effects?.trust || 0),
    wasManual: Boolean(wasManual),
    wasAutoDaily: Boolean(wasAutoDaily),
    summary: String(summary || label || style || 'World decision').slice(0, 120)
  };

  if (charId) {
    if (!Array.isArray(wd.byChar[charId])) wd.byChar[charId] = [];
    wd.byChar[charId].unshift(entry);
    wd.byChar[charId] = wd.byChar[charId].slice(0, 14);
  }
  wd.recentLog.unshift(entry);
  wd.recentLog = wd.recentLog.slice(0, 24);
}

function getPersonalitySignals(charDef) {
  const dyn = charDef?.dynamics || {};
  const pers = charDef?.personality || {};
  const blob = [
    dyn.powerDynamic || '',
    dyn.intensityStyle || '',
    ...(dyn.kinkTags || []),
    pers.attachment || '',
    pers.workStyle || '',
    ...(pers.traits || []),
    charDef?.archetype || ''
  ]
    .join(' ')
    .toLowerCase();

  return {
    isDominant: /dominant|sadist|command|alpha|queen|boss|control|strict|brat tamer/.test(blob),
    isSubmissive: /submissive|masochist|surrender|praise|guided|devot|yield|obedien/.test(blob),
    isSwitch: /switch|versatile|playful|teas|brat|banter|primal|spark/.test(blob),
    isWarm: /warm|caregiver|aftercare|praise|empat|soft|romantic|gentle|loyal|devot|heart/.test(blob),
    isGuarded: /guard|perfection|method|sharp|cautious|proud|independent|skeptic|stoic|reserved/.test(blob),
    powerLabel: dyn.powerDynamic || charDef?.archetype || 'Distinct Stage Presence',
    traitSample: (pers.traits || []).slice(0, 2).join(' & ') || 'Complex & Authentic'
  };
}

function buildWorldMemorySummary(state, charId) {
  const wd = state?.worldDecisions || createInitialWorldDecisions();
  const charHist = wd.byChar?.[charId] || [];
  const totals = wd.totals || {};

  let charWarm = 0;
  let charBold = 0;
  let charDom = 0;
  let charBrash = 0;
  let charBoundary = 0;

  charHist.forEach((h, idx) => {
    // Weight recent decisions in this world more strongly!
    const w = idx < 3 ? 1.5 : 1.0;
    if (h.tone === 'warm' || h.tone === 'creative') charWarm += w;
    if (h.tone === 'bold') charBold += w;
    if (h.tone === 'dominant') charDom += w;
    if (h.tone === 'brash') charBrash += w;
    if (h.tone === 'boundary') charBoundary += w;
  });

  const worldWarm = (totals.warm || 0) + (totals.gentle || 0);
  const worldBold = (totals.bold || 0) + (totals.dominant || 0);
  const worldBrash = totals.brash || 0;
  const totalWorldCount = worldWarm + worldBold + worldBrash + (totals.boundary || 0) + (totals.creative || 0);

  return {
    charCount: charHist.length,
    charWarm,
    charBold,
    charDom,
    charBrash,
    charBoundary,
    lastCharTone: charHist[0]?.tone || null,
    worldWarm,
    worldBold,
    worldBrash,
    totalWorldCount
  };
}

function craftAdaptiveDialogue(charDef, pending, optionId, ctx) {
  const first = (charDef?.name || 'Star').split(' ')[0];
  const actor = pending.actorName || 'Director';
  const isRom = ctx.isRomanticKind;
  const p = ctx.signals;

  if (optionId === 'authentic' && pending.canonicalReply && ctx.mem.charBrash === 0 && ctx.conductScore >= 45) {
    return pending.canonicalReply;
  }

  if (optionId === 'boundary_pace') {
    if (ctx.incomingTone === 'brash' || ctx.mem.charBrash >= 1.5 || ctx.conductScore < 44) {
      if (p.isDominant) {
        return `*${first} arches a sharp brow, unimpressed by the rush, voice cool and commanding.* "Slow down, ${actor}. Look at how you've been playing things around this studio—earn my respect with composure first, then come back."`;
      }
      return `*${first} steps back half a pace, guarding their composure with quiet honesty.* "I remember how sharp things got earlier, ${actor}. Tonight I need calm respect and clear footing before we go any further."`;
    }
    if (ctx.fatigue >= 65) {
      return `*${first} exhales softly, rolling tired shoulders with a warm but honest smile.* "It's been a marathon week, ${actor}. I appreciate you checking in—let's keep tonight easy and paced so I can actually breathe."`;
    }
    return `*${first} holds steady, thoughtful eye contact, staying true to their guarded standards.* "I like where your head is at, ${actor}, and I want to build this right—let's take it steady rather than rushing the spotlight."`;
  }

  if (optionId === 'bold_spark') {
    if (p.isDominant) {
      return isRom
        ? `*${first} steps into your space with a slow, commanding smirk, chin tilted just enough to claim the room.* "You've been playing bold in this studio, ${actor}—good. Keep that nerve up, because I'm taking the lead tonight."`
        : `*${first} flashes a razor-sharp grin and taps the table with confident command.* "That's the ambition I respect, ${actor}. Match my pace this week and we'll leave every rival in the dust."`;
    }
    if (p.isSubmissive && ctx.inCourt) {
      return `*${first}'s eyes catch the amber light with a breathless, teasing smile.* "After everything we've built in this world, ${actor}, you already know how fast you can make my pulse race—don't hold back now."`;
    }
    return isRom
      ? `*${first} leans closer with electric confidence, matching the bold energy you've set across this world.* "Careful, ${actor}—keep sparking tension like that and I won't let you leave this booth early."`
      : `*${first} laughs brightly, eyes lit with mischief and momentum.* "I love the fearless tone you've set around here, ${actor}—count me all in for turning up the voltage!"`;
  }

  if (optionId === 'warm_trust') {
    if (p.isSubmissive || p.isWarm) {
      return isRom
        ? `*${first}'s posture visibly softens, melting into the quiet safety you've earned with them.* "You've been steady and genuine with me every step of the way, ${actor}. Around you, I finally don't have to keep my armor up."`
        : `*${first} smiles with deep, unguarded gratitude.* "The way you treat people in this studio actually matters, ${actor}. Thank you for showing up with real warmth—you've got my loyalty."`;
    }
    return `*${first} drops the stage persona for a rare, sincere beat.* "Actions speak louder than spotlights, ${actor}—and the choices you've made in this world proved I can actually trust you."`;
  }

  // 'authentic' tailored fallback
  if (p.isDominant) {
    return `*${first} studies ${actor} with poised approval and a dark, knowing smile.* "Not bad at all, ${actor}. You read the room cleanly—let's see what we build next."`;
  }
  if (p.isSubmissive) {
    return `*${first} meets ${actor}'s gaze with quiet warmth and earned trust.* "You know exactly how to steady my pulse, ${actor}—I'm really glad you're the one leading this room."`;
  }
  return `*${first} smiles effortlessly, completely in their element.* "You've got good instincts, ${actor}—that felt completely true to who we are in this studio."`;
}

export function predictAdaptiveAutoReaction(state, charDef, pending, manualOptions = []) {
  const c = charDef || { id: pending?.charId, name: 'Artist', personality: {}, dynamics: {} };
  const cs = state?.roster?.[c.id] || { trust: 20, chemistry: 15, morale: 75, fatigue: 15 };
  const bond =
    state?.coop?.enabled && state.coop.activePlayer === 'p2' && state.coop.p2Bonds?.[c.id]
      ? state.coop.p2Bonds[c.id]
      : cs;

  const conduct = getConductProfile(state);
  const conductScore = conduct.score;
  const signals = getPersonalitySignals(c);
  const mem = buildWorldMemorySummary(state, c.id);
  const incomingTone = classifyDecisionTone(pending?.chosenStyle || '', pending?.chosenLabel || '', pending?.baseEffects || {});
  const isRomanticKind = ['date', 'court', 'triad'].includes(pending?.kind) || Number(pending?.baseEffects?.chemistry || 0) > 0;
  const trust = Number(bond?.trust ?? cs.trust ?? 20);
  const chemistry = Number(bond?.chemistry ?? cs.chemistry ?? 15);
  const morale = Number(cs.morale ?? 75);
  const fatigue = Number(cs.fatigue ?? 15);
  const inCourt = Boolean(bond?.inCourt);

  const scores = {
    authentic: 24,
    bold_spark: 18,
    warm_trust: 18,
    boundary_pace: 14
  };
  const reasons = [];

  // 1. Personality & Intimate Dynamics weights
  if (signals.isDominant) {
    scores.bold_spark += 18;
    scores.authentic += 6;
    if (incomingTone === 'brash') scores.boundary_pace += 22;
    reasons.push(`Personality: ${signals.powerLabel}`);
  }
  if (signals.isSubmissive) {
    scores.warm_trust += 14;
    scores.authentic += 12;
    if (incomingTone === 'dominant' || incomingTone === 'warm') {
      scores.warm_trust += 12;
      scores.authentic += 8;
    }
    if (incomingTone === 'brash') scores.boundary_pace += 28;
    reasons.push(`Personality: ${signals.powerLabel}`);
  }
  if (signals.isSwitch && !signals.isDominant && !signals.isSubmissive) {
    scores.bold_spark += 12;
    scores.authentic += 10;
    reasons.push(`Personality: ${signals.powerLabel}`);
  }
  if (signals.isWarm) {
    scores.warm_trust += 12;
  }
  if (signals.isGuarded && trust < 36) {
    scores.boundary_pace += 16;
    reasons.push(`Guarded early bond (Trust ${trust})`);
  }

  // 2. Prior Decisions in THIS Specific World (Per-Character + World Climate)
  if (mem.charWarm > 0) {
    scores.warm_trust += Math.min(24, mem.charWarm * 9);
    scores.authentic += Math.min(14, mem.charWarm * 5);
    reasons.push(`World history: warm choices with ${c.name.split(' ')[0]}`);
  }
  if (mem.charBold > 0 || mem.charDom > 0) {
    scores.bold_spark += Math.min(26, (mem.charBold + mem.charDom) * 9);
    if (signals.isSubmissive && mem.charDom > 0) scores.authentic += 10;
    reasons.push(`World history: bold/passionate arc with ${c.name.split(' ')[0]}`);
  }
  if (mem.charBrash > 0) {
    scores.boundary_pace += Math.min(38, mem.charBrash * 18);
    scores.warm_trust -= 10;
    reasons.push(`World memory: remembers ${Math.round(mem.charBrash)} sharp/brash choice(s)`);
  }
  if (mem.charBoundary > 0) {
    scores.boundary_pace += Math.min(18, mem.charBoundary * 8);
    scores.warm_trust += 4;
  }

  // Studio-wide world decision climate
  if (mem.totalWorldCount >= 2) {
    if (mem.worldBold > mem.worldWarm + 1) {
      scores.bold_spark += 9;
      reasons.push('World vibe: Bold & high-voltage studio');
    } else if (mem.worldWarm >= mem.worldBold && mem.worldWarm >= 2) {
      scores.warm_trust += 9;
      reasons.push('World vibe: Respectful & warm studio');
    }
    if (mem.worldBrash >= 2) {
      scores.boundary_pace += 14;
      reasons.push('World vibe: Cautious after rough moments');
    }
  }

  // 3. Velvet Grace, Bond Level, Court Status, Fatigue & Current Prompt Tone
  if (conductScore >= 72) {
    scores.warm_trust += 12;
    scores.authentic += 8;
    reasons.push(`${conduct.icon} ${conduct.label} (Grace ${conductScore})`);
  } else if (conductScore <= 42) {
    scores.boundary_pace += 22;
    scores.warm_trust -= 8;
    reasons.push(`${conduct.icon} Low Velvet Grace (${conductScore})`);
  }

  if (inCourt || chemistry >= 55) {
    scores.bold_spark += isRomanticKind ? 12 : 4;
    scores.authentic += 8;
  }
  if (trust >= 55) {
    scores.warm_trust += 10;
    scores.boundary_pace -= 6;
  }
  if (fatigue >= 65 || morale <= 45) {
    scores.boundary_pace += 18;
    scores.bold_spark -= 8;
    reasons.push(fatigue >= 65 ? `High fatigue (${fatigue}%)` : `Low morale (${morale}%)`);
  }

  // Incoming action tone right now
  if (incomingTone === 'brash') {
    scores.boundary_pace += 32;
    scores.warm_trust -= 14;
    scores.authentic -= 10;
    reasons.push('Reacting to a sharp/misread approach');
  } else if (incomingTone === 'bold' || incomingTone === 'dominant') {
    scores.bold_spark += signals.isDominant || signals.isSwitch ? 14 : 6;
    if (signals.isSubmissive && incomingTone === 'dominant') scores.authentic += 12;
  } else if (incomingTone === 'warm') {
    scores.warm_trust += 12;
  } else if (incomingTone === 'boundary') {
    scores.boundary_pace += 14;
    scores.warm_trust += 6;
  }

  // Pick highest scoring option deterministically (clean & explainable!)
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const winnerId = ranked[0][0];

  const baseOpt = manualOptions.find((o) => o.id === winnerId) || manualOptions[0] || {
    id: winnerId,
    style:
      winnerId === 'bold_spark'
        ? '🔥 Bold Counter-Spark'
        : winnerId === 'warm_trust'
        ? '🤝 Heartfelt Warmth'
        : winnerId === 'boundary_pace'
        ? '🌙 Honest Boundary'
        : '✨ Authentic Signature',
    effects: {
      chemistry: winnerId === 'bold_spark' ? (isRomanticKind ? 14 : 4) : winnerId === 'boundary_pace' ? 0 : isRomanticKind ? 10 : 0,
      trust: winnerId === 'warm_trust' ? 14 : winnerId === 'boundary_pace' ? 7 : 10,
      morale: winnerId === 'boundary_pace' ? 4 : 9,
      grace: winnerId === 'warm_trust' ? 5 : 3
    }
  };

  const reply = craftAdaptiveDialogue(c, pending, winnerId, {
    signals,
    mem,
    conductScore,
    incomingTone,
    isRomanticKind,
    trust,
    chemistry,
    morale,
    fatigue,
    inCourt
  });

  const uniqueReasons = [...new Set(reasons)].slice(0, 4);
  if (!uniqueReasons.length) {
    uniqueReasons.push(`Personality: ${signals.powerLabel}`, `Traits: ${signals.traitSample}`);
  }

  const leanShort =
    winnerId === 'bold_spark'
      ? '🔥 Bold / Passionate'
      : winnerId === 'warm_trust'
      ? '🤝 Warm & Trusting'
      : winnerId === 'boundary_pace'
      ? '🌙 Guarded / Boundary'
      : '✨ True-to-Self';

  return {
    optionId: winnerId,
    chosenOption: {
      ...baseOpt,
      id: winnerId,
      reply
    },
    reply,
    leanShort,
    factors: uniqueReasons,
    reasonSummary: uniqueReasons.join(' · ')
  };
}

export function isReactionDueForAutoResolve(pending, now = Date.now(), { forceEndOfDay = false } = {}) {
  if (!pending) return false;
  if (forceEndOfDay) return true;
  const todayKey = getLocalDayKey(now);
  if (pending.createdDay && pending.createdDay !== todayKey) return true;
  if (pending.dueAt && now >= Number(pending.dueAt)) return true;
  return false;
}

export function collectDuePendingReactions(state, { forceEndOfDay = false, now = Date.now() } = {}) {
  const list = Array.isArray(state?.pendingCharReactions) ? state.pendingCharReactions : [];
  return list.filter((p) => isReactionDueForAutoResolve(p, now, { forceEndOfDay }));
}
