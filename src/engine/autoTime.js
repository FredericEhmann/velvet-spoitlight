// Velvet & Spotlight — 🌍🕒 REAL-TIME (1:1 LIVE CLOCK) & IDLE STAMINA REGENERATION ENGINE
// Default mode runs the in-game calendar in TRUE 1:1 REAL TIME synced to your real-world clock
// (1 real second = 1 in-game second, 1 real day = 1 in-game day, 7 real days = 1 in-game week!),
// so years NEVER fly past while you play! Meanwhile Personal Stamina, Cast Fatigue Recovery,
// and Action Slots still refresh smoothly at comfortable play speeds.

import { advanceWeek, getActivePlayerKey, getVenue, logEvent, saveState } from './state.js';

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const SECONDS_PER_REAL_DAY = 86400;
export const MS_PER_REAL_WEEK = 7 * 86400 * 1000;
export const REAL_TIME_SLOT_REFILL_SEC = 180; // Action slots still recharge smoothly every 3 min in Real-Time Mode!

export function getRealClockSnapshot(nowMs = Date.now()) {
  const d = new Date(nowMs);
  const jsDay = d.getDay(); // 0 = Sun .. 6 = Sat
  const dayOfWeek = ((jsDay + 6) % 7) + 1; // 1 = Mon .. 7 = Sun
  const secOfDay = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  const dayProgress = Math.max(0, Math.min(0.9999, secOfDay / SECONDS_PER_REAL_DAY));
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const month = d.getMonth(); // 0..11
  const realSeason =
    month >= 2 && month <= 4
      ? 'Spring'
      : month >= 5 && month <= 7
      ? 'Summer'
      : month >= 8 && month <= 10
      ? 'Autumn'
      : 'Winter';

  // Local Monday 00:00:00.000 of the current real calendar week
  const weekStart = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (dayOfWeek - 1), 0, 0, 0, 0);
  const dayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return {
    nowMs,
    dayOfWeek,
    dayName: DAY_NAMES[dayOfWeek - 1] || 'Mon',
    dayProgress,
    clockLabel: `${hh}:${mm}`,
    realSeason,
    weekStartMs: weekStart.getTime(),
    dayKey
  };
}

export const AUTO_TIME_PRESETS = [
  {
    id: 'realtime',
    icon: '🌍',
    label: 'Real Time (1:1)',
    badge: '1:1 Real Clock · Default',
    isDefault: true,
    isRealTime: true,
    enabled: true,
    secondsPerDay: SECONDS_PER_REAL_DAY,
    staminaRegenPerSec: 2.0,
    castRecoveryPerSec: 0.8,
    autoAdvanceWeeks: true,
    desc: 'True 1:1 Real-World Clock — 24 real hours = 1 day, 7 real days = 1 week! Stamina & Action Slots still recharge smoothly.'
  },
  {
    id: 'off',
    icon: '⏸️',
    label: 'Off (Manual)',
    badge: 'Manual Only',
    isRealTime: false,
    enabled: false,
    secondsPerDay: SECONDS_PER_REAL_DAY,
    staminaRegenPerSec: 0,
    castRecoveryPerSec: 0,
    autoAdvanceWeeks: false,
    desc: 'Time stands completely still until you press Next Week manually.'
  },
  {
    id: 'cozy',
    icon: '🌙',
    label: 'Cozy Lounge',
    badge: 'Ultra Chill',
    isRealTime: false,
    enabled: true,
    secondsPerDay: 300,
    staminaRegenPerSec: 1.0,
    castRecoveryPerSec: 0.4,
    autoAdvanceWeeks: false,
    desc: '5 min per in-game day — relaxed day/night mood & steady stamina recovery. Weeks only advance when YOU click Next Week!'
  },
  {
    id: 'standard',
    icon: '✨',
    label: 'Velvet Groove',
    badge: 'Accelerated',
    isRealTime: false,
    enabled: true,
    secondsPerDay: 180,
    staminaRegenPerSec: 1.6,
    castRecoveryPerSec: 0.6,
    autoAdvanceWeeks: false,
    desc: '3 min per in-game day — faster ambient day/night cycle without auto-advancing weeks.'
  },
  {
    id: 'lively',
    icon: '⚡',
    label: 'Showbiz Flow',
    badge: 'Auto-Weeks',
    isRealTime: false,
    enabled: true,
    secondsPerDay: 90,
    staminaRegenPerSec: 2.8,
    castRecoveryPerSec: 1.0,
    autoAdvanceWeeks: true,
    desc: '90s per in-game day (10.5 min/week) — hands-free fast week progression.'
  },
  {
    id: 'turbo',
    icon: '🚀',
    label: 'Empire Fast-Forward',
    badge: 'Fast Idle',
    isRealTime: false,
    enabled: true,
    secondsPerDay: 30,
    staminaRegenPerSec: 6.0,
    castRecoveryPerSec: 2.2,
    autoAdvanceWeeks: true,
    desc: '30s per in-game day (3.5 min/week) — fast career progression for intentional idle empire growth.'
  }
];

export function getAutoTimePresetDef(presetId) {
  return AUTO_TIME_PRESETS.find((p) => p.id === presetId) || AUTO_TIME_PRESETS.find((p) => p.isDefault);
}

export function getTimeOfDayInfo(dayProgress = 0) {
  const p = Math.max(0, Math.min(0.999, Number(dayProgress) || 0));
  if (p < 0.25) return { icon: '🌙', label: 'Late Night', phase: 'night' };
  if (p < 0.5) return { icon: '🌅', label: 'Morning', phase: 'morning' };
  if (p < 0.75) return { icon: '☀️', label: 'Afternoon', phase: 'afternoon' };
  if (p < 0.9) return { icon: '🌆', label: 'Evening', phase: 'evening' };
  return { icon: '🌙', label: 'Velvet Night', phase: 'night' };
}

export function isRealTimeClockActive(state) {
  const at = state?.autoTime;
  if (!at) return true;
  return Boolean(at.realTimeMode || at.presetId === 'realtime');
}

export function ensureAutoTimeState(state) {
  const rt = getRealClockSnapshot();
  if (!state.autoTime || typeof state.autoTime !== 'object') {
    const def = getAutoTimePresetDef('realtime');
    state.autoTime = {
      enabled: true,
      presetId: 'realtime',
      realTimeMode: true,
      paceCalibratedV2: true,
      realTimeCalibratedV3: true,
      paused: false,
      secondsPerDay: SECONDS_PER_REAL_DAY,
      staminaRegenPerSec: def.staminaRegenPerSec,
      castRecoveryPerSec: def.castRecoveryPerSec,
      autoAdvanceWeeks: true,
      pauseDuringModals: false,
      awayCatchUp: true,
      stamina: 100,
      p2Stamina: 100,
      dayOfWeek: rt.dayOfWeek,
      dayProgress: rt.dayProgress,
      lastRealDayKey: rt.dayKey,
      lastRealWeekStartMs: rt.weekStartMs,
      actionRefillProgress: 0,
      totalIdleSeconds: 0,
      totalStaminaRegened: 0,
      totalAmbientTips: 0,
      lastTickAt: rt.nowMs
    };
  }
  const at = state.autoTime;

  // One-time migration to True 1:1 Real Time (fixes saves that drifted into Year 16 / Year 50 under the old fast clock!)
  if (!at.realTimeCalibratedV3) {
    at.realTimeCalibratedV3 = true;
    at.paceCalibratedV2 = true;
    const def = getAutoTimePresetDef('realtime');
    at.presetId = 'realtime';
    at.realTimeMode = true;
    at.enabled = true;
    at.paused = false;
    at.secondsPerDay = SECONDS_PER_REAL_DAY;
    at.staminaRegenPerSec = def.staminaRegenPerSec;
    at.castRecoveryPerSec = def.castRecoveryPerSec;
    at.autoAdvanceWeeks = true;
    at.dayOfWeek = rt.dayOfWeek;
    at.dayProgress = rt.dayProgress;
    at.lastRealDayKey = rt.dayKey;
    at.lastRealWeekStartMs = rt.weekStartMs;
    at.lastTickAt = rt.nowMs;

    // Gently rewind saves that drifted past Week 8 (e.g. Year 16 / Year 50) back to Year 1 Week 1
    // while preserving 100% of cash, roster, bonds, harem, MMR, unlocks & studio empire!
    if ((Number(state.week) || 1) > 8 || (Number(state.year) || 1) > 1) {
      const oldWeek = state.week;
      const oldYear = state.year;
      state.calendarEpoch = (Number(state.calendarEpoch) || 0) + 1;
      state.week = 1;
      state.year = 1;
      state.season = rt.realSeason;
      if (Array.isArray(state.history)) {
        state.history.unshift({
          week: 1,
          type: 'week',
          text: `🌍 Switched to 1:1 Real-Time Clock! Calendar gently synced from Year ${oldYear} Wk ${oldWeek} → Year 1, Week 1 (${rt.realSeason}) while keeping 100% of your progress, cash, bonds & MMR!`
        });
      }
    }
  }

  if (typeof at.enabled !== 'boolean') at.enabled = true;
  if (!at.presetId) at.presetId = at.enabled ? 'realtime' : 'off';
  if (typeof at.realTimeMode !== 'boolean') at.realTimeMode = at.presetId === 'realtime';
  if (typeof at.paused !== 'boolean') at.paused = false;
  if (typeof at.secondsPerDay !== 'number' || at.secondsPerDay < 15) {
    at.secondsPerDay = at.realTimeMode ? SECONDS_PER_REAL_DAY : 180;
  }
  if (typeof at.staminaRegenPerSec !== 'number' || at.staminaRegenPerSec < 0) at.staminaRegenPerSec = 2.0;
  if (typeof at.castRecoveryPerSec !== 'number' || at.castRecoveryPerSec < 0) at.castRecoveryPerSec = 0.8;
  if (typeof at.autoAdvanceWeeks !== 'boolean') at.autoAdvanceWeeks = Boolean(at.realTimeMode);
  if (typeof at.pauseDuringModals !== 'boolean') at.pauseDuringModals = !at.realTimeMode;
  if (typeof at.awayCatchUp !== 'boolean') at.awayCatchUp = true;
  if (typeof at.stamina !== 'number') at.stamina = 100;
  if (typeof at.p2Stamina !== 'number') at.p2Stamina = 100;
  if (typeof at.dayOfWeek !== 'number' || at.dayOfWeek < 1 || at.dayOfWeek > 7) at.dayOfWeek = rt.dayOfWeek;
  if (typeof at.dayProgress !== 'number' || at.dayProgress < 0) at.dayProgress = rt.dayProgress;
  if (!at.lastRealDayKey) at.lastRealDayKey = rt.dayKey;
  if (typeof at.lastRealWeekStartMs !== 'number') at.lastRealWeekStartMs = rt.weekStartMs;
  if (typeof at.actionRefillProgress !== 'number' || at.actionRefillProgress < 0) at.actionRefillProgress = 0;
  if (typeof at.totalIdleSeconds !== 'number') at.totalIdleSeconds = 0;
  if (typeof at.totalStaminaRegened !== 'number') at.totalStaminaRegened = 0;
  if (typeof at.totalAmbientTips !== 'number') at.totalAmbientTips = 0;
  if (typeof at.lastTickAt !== 'number') at.lastTickAt = rt.nowMs;

  if (at.realTimeMode && at.enabled && !at.paused) {
    at.dayOfWeek = rt.dayOfWeek;
    at.dayProgress = rt.dayProgress;
    at.secondsPerDay = SECONDS_PER_REAL_DAY;
  }
  return at;
}

export function getActiveStamina(state) {
  const at = ensureAutoTimeState(state);
  const key = getActivePlayerKey(state);
  return key === 'p2' && state.coop?.enabled ? at.p2Stamina : at.stamina;
}

export function getAverageCastStamina(state) {
  const vals = Object.values(state.roster || {});
  if (!vals.length) return 100;
  const avgFatigue = vals.reduce((s, cs) => s + Number(cs?.fatigue || 0), 0) / vals.length;
  return Math.max(0, Math.min(100, Math.round(100 - avgFatigue)));
}

export function spendPlayerStamina(state, amount = 20, seatKey = null) {
  const at = ensureAutoTimeState(state);
  const key = seatKey || getActivePlayerKey(state);
  const amt = Math.max(0, Number(amount) || 0);
  if (key === 'p2' && state.coop?.enabled) {
    at.p2Stamina = Math.max(0, Math.round((at.p2Stamina - amt) * 10) / 10);
    return at.p2Stamina;
  }
  at.stamina = Math.max(0, Math.round((at.stamina - amt) * 10) / 10);
  return at.stamina;
}

export function applyAutoTimePreset(state, presetId) {
  const at = ensureAutoTimeState(state);
  const p = getAutoTimePresetDef(presetId);
  const rt = getRealClockSnapshot();
  at.presetId = p.id;
  at.realTimeMode = Boolean(p.isRealTime);
  at.enabled = Boolean(p.enabled);
  at.paused = false;
  at.secondsPerDay = p.secondsPerDay;
  at.staminaRegenPerSec = p.staminaRegenPerSec;
  at.castRecoveryPerSec = p.castRecoveryPerSec;
  at.autoAdvanceWeeks = Boolean(p.autoAdvanceWeeks);
  if (at.realTimeMode) {
    at.dayOfWeek = rt.dayOfWeek;
    at.dayProgress = rt.dayProgress;
    at.lastRealDayKey = rt.dayKey;
    at.lastRealWeekStartMs = rt.weekStartMs;
    at.pauseDuringModals = false;
  }
  at.lastTickAt = rt.nowMs;
  saveState(state);
  return p;
}

export function updateCustomAutoTime(
  state,
  { secondsPerDay, staminaRegenPerSec, castRecoveryPerSec, autoAdvanceWeeks, pauseDuringModals, awayCatchUp } = {}
) {
  const at = ensureAutoTimeState(state);
  at.enabled = true;
  at.presetId = 'custom';
  at.realTimeMode = false;
  if (typeof secondsPerDay === 'number' && !Number.isNaN(secondsPerDay)) {
    at.secondsPerDay = Math.max(15, Math.min(SECONDS_PER_REAL_DAY, Math.round(secondsPerDay)));
  }
  if (typeof staminaRegenPerSec === 'number' && !Number.isNaN(staminaRegenPerSec)) {
    at.staminaRegenPerSec = Math.max(0.2, Math.min(15, Math.round(staminaRegenPerSec * 10) / 10));
  }
  if (typeof castRecoveryPerSec === 'number' && !Number.isNaN(castRecoveryPerSec)) {
    at.castRecoveryPerSec = Math.max(0.1, Math.min(8, Math.round(castRecoveryPerSec * 10) / 10));
  }
  if (typeof autoAdvanceWeeks === 'boolean') at.autoAdvanceWeeks = autoAdvanceWeeks;
  if (typeof pauseDuringModals === 'boolean') at.pauseDuringModals = pauseDuringModals;
  if (typeof awayCatchUp === 'boolean') at.awayCatchUp = awayCatchUp;
  at.lastTickAt = Date.now();
  saveState(state);
  return at;
}

export function toggleAutoTimePause(state, forcePause = null) {
  const at = ensureAutoTimeState(state);
  if (!at.enabled) {
    applyAutoTimePreset(state, 'realtime');
    return { enabled: true, paused: false };
  }
  at.paused = typeof forcePause === 'boolean' ? forcePause : !at.paused;
  at.lastTickAt = Date.now();
  saveState(state);
  return { enabled: at.enabled, paused: at.paused };
}

// =========================================================================
// CORE LIVE TICK — RUNS EVERY SECOND (TRUE 1:1 REAL TIME BY DEFAULT!)
// In Real-Time Mode:
//   • Clock stays locked 1:1 to your real-world clock (dayOfWeek + HH:MM + 7 real days/week!)
//   • Daily lounge tip fires once per real calendar day; week advances only once per real calendar week!
//   • Stamina, Cast Recovery & Action Slots still refill smoothly while playing or idling!
// =========================================================================
export function tickAutoTime(state, dtSec = 1, { allowWeekAdvance = true, nowMs = Date.now() } = {}) {
  const at = ensureAutoTimeState(state);
  const dt = Math.max(0, Math.min(600, Number(dtSec) || 0));
  if (!at.enabled || at.paused || dt <= 0) {
    return { ticked: false };
  }

  at.lastTickAt = nowMs;
  at.totalIdleSeconds = Math.round((at.totalIdleSeconds + dt) * 10) / 10;

  // 1. Personal Stamina Regeneration (P1 & P2 in Co-Op!)
  const prevP1 = at.stamina;
  const prevP2 = at.p2Stamina;
  const regen = at.staminaRegenPerSec * dt;
  at.stamina = Math.min(100, Math.round((at.stamina + regen) * 10) / 10);
  if (state.coop?.enabled) {
    at.p2Stamina = Math.min(100, Math.round((at.p2Stamina + regen) * 10) / 10);
  }
  const gainedP1 = Math.max(0, at.stamina - prevP1);
  const gainedP2 = state.coop?.enabled ? Math.max(0, at.p2Stamina - prevP2) : 0;
  if (gainedP1 + gainedP2 > 0) {
    at.totalStaminaRegened = Math.round((at.totalStaminaRegened + gainedP1 + gainedP2) * 10) / 10;
  }

  // 2. Cast Roster Stamina Regeneration (Fatigue drops toward 0 & tired Morale lifts gently toward 82!)
  const castRec = at.castRecoveryPerSec * dt;
  let castRecoveredCount = 0;
  if (castRec > 0 && state.roster) {
    Object.values(state.roster).forEach((cs) => {
      if (!cs) return;
      if ((cs.fatigue || 0) > 0) {
        cs.fatigue = Math.max(0, Math.round((cs.fatigue - castRec) * 10) / 10);
        castRecoveredCount += 1;
      }
      if ((cs.morale || 75) < 82) {
        cs.morale = Math.min(82, Math.round((cs.morale + castRec * 0.35) * 10) / 10);
      }
    });
  }

  // 3. Action Slot Passive Recharge (Always stays snappy: every 3 min in Real-Time Mode!)
  let slotsRefilled = 0;
  const slotRefillInterval = at.realTimeMode ? REAL_TIME_SLOT_REFILL_SEC : Math.max(4, at.secondsPerDay);
  const p1NeedsSlot = (state.actionsLeft || 0) < (state.maxActions || 3);
  const p2NeedsSlot =
    Boolean(state.coop?.enabled) &&
    (state.coop?.players?.p2?.actionsLeft || 0) < (state.coop?.players?.p2?.maxActions || 3);
  if (p1NeedsSlot || p2NeedsSlot) {
    at.actionRefillProgress += dt / slotRefillInterval;
    if (at.actionRefillProgress >= 1) {
      const gained = Math.floor(at.actionRefillProgress);
      at.actionRefillProgress -= gained;
      if (p1NeedsSlot) {
        state.actionsLeft = Math.min(state.maxActions || 3, (state.actionsLeft || 0) + gained);
        if (state.coop?.players?.p1) state.coop.players.p1.actionsLeft = state.actionsLeft;
        slotsRefilled += gained;
      }
      if (p2NeedsSlot && state.coop?.players?.p2) {
        state.coop.players.p2.actionsLeft = Math.min(
          state.coop.players.p2.maxActions || 3,
          (state.coop.players.p2.actionsLeft || 0) + gained
        );
        slotsRefilled += gained;
      }
    }
  } else {
    at.actionRefillProgress = 0;
  }

  // 4. Advance Living Clock — 1:1 REAL TIME OR CUSTOM ACCELERATED PRESET
  const prevDay = at.dayOfWeek;
  let daysPassed = 0;
  let weeksAdvanced = 0;
  let tipsEarned = 0;
  let weekSummary = null;

  if (at.realTimeMode) {
    const rt = getRealClockSnapshot(nowMs);
    at.dayOfWeek = rt.dayOfWeek;
    at.dayProgress = rt.dayProgress;
    at.secondsPerDay = SECONDS_PER_REAL_DAY;

    // Award a daily ambient tip when a REAL calendar date rolls over!
    if (at.lastRealDayKey && at.lastRealDayKey !== rt.dayKey) {
      at.lastRealDayKey = rt.dayKey;
      daysPassed = 1;
      const venue = getVenue(state);
      const dailyTip = 35 + Math.min(65, (venue?.tier || 1) * 15);
      state.cash += dailyTip;
      tipsEarned += dailyTip;
      at.totalAmbientTips += dailyTip;
    } else if (!at.lastRealDayKey) {
      at.lastRealDayKey = rt.dayKey;
    }

    // Advance in-game Week ONLY when a REAL 7-day calendar week rolls over (and cap to at most 1 week per return!)
    const prevWeekStart = Number(at.lastRealWeekStartMs) || rt.weekStartMs;
    if (rt.weekStartMs > prevWeekStart) {
      at.lastRealWeekStartMs = rt.weekStartMs;
      if (at.autoAdvanceWeeks && allowWeekAdvance) {
        weekSummary = advanceWeek(state);
        weeksAdvanced = 1;
        at.stamina = Math.min(100, Math.round(at.stamina + 35));
        if (state.coop?.enabled) at.p2Stamina = Math.min(100, Math.round(at.p2Stamina + 35));
      }
    }
  } else {
    at.dayProgress += dt / Math.max(3, at.secondsPerDay);
    while (at.dayProgress >= 1) {
      at.dayProgress -= 1;
      daysPassed += 1;
      const venue = getVenue(state);
      const dailyTip = 20 + Math.min(45, (venue?.tier || 1) * 12);
      state.cash += dailyTip;
      tipsEarned += dailyTip;
      at.totalAmbientTips += dailyTip;

      if (at.dayOfWeek < 7) {
        at.dayOfWeek += 1;
      } else {
        at.dayOfWeek = 1;
        if (at.autoAdvanceWeeks && allowWeekAdvance) {
          weekSummary = advanceWeek(state);
          weeksAdvanced += 1;
          at.stamina = Math.min(100, Math.round(at.stamina + 35));
          if (state.coop?.enabled) at.p2Stamina = Math.min(100, Math.round(at.p2Stamina + 35));
        }
      }
    }
  }

  if (daysPassed > 0 || slotsRefilled > 0 || weeksAdvanced > 0) {
    if (weeksAdvanced > 0) {
      logEvent(
        state,
        'week',
        at.realTimeMode
          ? `🌍 Real-Time Calendar rolled into Week ${state.week} (${state.season})! Ambient Tips +$${tipsEarned}, Stamina recharged.`
          : `⏱️ Auto-Time rolled smoothly into Week ${state.week} (${state.season})! Ambient Tips +$${tipsEarned}, Stamina recharged.`
      );
    }
    saveState(state);
  }

  return {
    ticked: true,
    realTimeMode: Boolean(at.realTimeMode),
    gainedP1,
    gainedP2,
    castRecoveredCount,
    slotsRefilled,
    daysPassed,
    prevDay,
    currentDay: at.dayOfWeek,
    weeksAdvanced,
    weekSummary,
    tipsEarned
  };
}

// Compute gentle Away / Offline Catch-Up when player returns to the tab after stepping away!
export function applyAwayAutoTimeCatchUp(state) {
  const at = ensureAutoTimeState(state);
  if (!at.enabled || at.paused || !at.awayCatchUp || !at.lastTickAt) return null;
  const elapsedSec = Math.floor((Date.now() - at.lastTickAt) / 1000);
  if (elapsedSec < 8) return null;
  // Cap catch-up at 10 minutes (600s) and never silently jump multiple weeks while away!
  const cappedSec = Math.min(600, elapsedSec);
  const res = tickAutoTime(state, cappedSec, { allowWeekAdvance: false });
  if (res.ticked && (res.gainedP1 > 0.5 || res.castRecoveredCount > 0 || res.slotsRefilled > 0 || res.daysPassed > 0)) {
    saveState(state);
    return { ...res, elapsedSec: cappedSec };
  }
  return null;
}

// Safely rewind the in-game calendar back to Year 1, Week 1 (keeping ALL cash, roster, bonds, MMR & unlocks!)
export function resetCalendarPreserveProgress(state, { targetWeek = 1 } = {}) {
  const rt = getRealClockSnapshot();
  const wk = Math.max(1, Math.round(Number(targetWeek) || 1));
  const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
  state.calendarEpoch = (Number(state.calendarEpoch) || 0) + 1;
  state.week = wk;
  state.season = wk === 1 ? rt.realSeason : seasons[Math.floor(((wk - 1) % 52) / 13)];
  state.year = Math.floor((wk - 1) / 52) + 1;
  const at = ensureAutoTimeState(state);
  at.presetId = 'realtime';
  at.realTimeMode = true;
  at.enabled = true;
  at.paused = false;
  at.secondsPerDay = SECONDS_PER_REAL_DAY;
  at.dayOfWeek = rt.dayOfWeek;
  at.dayProgress = rt.dayProgress;
  at.lastRealDayKey = rt.dayKey;
  at.lastRealWeekStartMs = rt.weekStartMs;
  at.autoAdvanceWeeks = true;
  at.lastTickAt = rt.nowMs;
  logEvent(
    state,
    'week',
    `🌍 Calendar synced to 1:1 Real Time — Year ${state.year}, Week ${state.week} (${state.season})! All progress, cash, bonds & MMR preserved!`
  );
  saveState(state);
  return { week: state.week, year: state.year, season: state.season, calendarEpoch: state.calendarEpoch };
}

export function getAutoTimeDisplaySummary(state) {
  const at = ensureAutoTimeState(state);
  const rt = getRealClockSnapshot();
  const realTimeMode = Boolean(at.realTimeMode || at.presetId === 'realtime');
  const preset = getAutoTimePresetDef(at.presetId);
  const dayOfWeek = realTimeMode ? rt.dayOfWeek : at.dayOfWeek;
  const dayProgress = realTimeMode ? rt.dayProgress : at.dayProgress;
  const dayName = DAY_NAMES[(dayOfWeek - 1) % 7] || 'Mon';
  const tod = getTimeOfDayInfo(dayProgress);
  const pct = Math.max(0, Math.min(100, Math.round(dayProgress * 100)));
  const activeStamina = Math.round(getActiveStamina(state));
  const castStamina = getAverageCastStamina(state);
  const isActivelyRegening = at.enabled && !at.paused && (activeStamina < 100 || castStamina < 100);
  const paceLabel = realTimeMode ? '1:1 Real Time (24h/day)' : `${at.secondsPerDay}s/day`;
  return {
    enabled: at.enabled,
    paused: at.paused,
    realTimeMode,
    clockLabel: rt.clockLabel,
    paceLabel,
    presetId: at.presetId,
    presetLabel: at.presetId === 'custom' ? 'Custom Pace' : preset.label,
    presetIcon: at.presetId === 'custom' ? '🎛️' : preset.icon,
    dayOfWeek,
    dayName,
    tod,
    dayPct: pct,
    secondsPerDay: at.secondsPerDay,
    staminaRegenPerSec: at.staminaRegenPerSec,
    castRecoveryPerSec: at.castRecoveryPerSec,
    activeStamina,
    p1Stamina: Math.round(at.stamina),
    p2Stamina: Math.round(at.p2Stamina),
    castStamina,
    isActivelyRegening,
    refillPct: Math.round((at.actionRefillProgress || 0) * 100),
    totalAmbientTips: Math.round(at.totalAmbientTips || 0),
    totalStaminaRegened: Math.round(at.totalStaminaRegened || 0),
    autoAdvanceWeeks: at.autoAdvanceWeeks,
    pauseDuringModals: at.pauseDuringModals,
    awayCatchUp: at.awayCatchUp
  };
}
