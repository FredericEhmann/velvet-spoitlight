// Velvet & Spotlight — 🛡️ Per-World Moderation, Player Blocking & Granular Action Filter Engine
// Gives every world a sensible default policy AND full 3-tier control:
//   1. Per-World Player Blocklist (choose which players to block from EACH world individually!)
//   2. Per-Person Action-Type Ignore (ignore ALL past & future actions of a specific type a person did in your world!)
//   3. Specific-Action Blocking & Clean Neutralization/Rollback (block or restore any individual action a person did!)

import { logEvent, saveState } from './state.js';
import { worldPortal } from './worldPortal.js';

export const WORLD_POLICY_PRESETS = [
  {
    id: 'balanced_coop',
    icon: '🛡️',
    label: 'Balanced Co-Op Default',
    badge: 'Recommended Default',
    isDefault: true,
    disallowedGuestTypes: [],
    desc: 'Permits collaborative Shows, Karaoke, Casting & Romance while logging every action with 1-click per-player, per-type & per-action blocking.'
  },
  {
    id: 'trusted_shield',
    icon: '🔒',
    label: 'Trusted Host Shield',
    badge: 'Protect Vault & Heat',
    disallowedGuestTypes: ['conscience', 'finance'],
    desc: 'Automatically ignores Guest Cash Spending & Illegal/Conscience Ops while keeping Shows, Karaoke, Arcade & Romance open.'
  },
  {
    id: 'open_sandbox',
    icon: '🎉',
    label: 'Open Creative Sandbox',
    badge: 'Full Freedom',
    disallowedGuestTypes: [],
    desc: 'Everything permitted by default for guests & friends; only explicitly blocked players or muted actions are filtered.'
  }
];

export const WORLD_ACTION_TYPES = [
  { id: 'finance', icon: '💸', label: 'Cash & Vault Spending', short: 'Cash Spend', desc: 'Purchases, upgrades, gear buys & cash payouts.' },
  { id: 'conscience', icon: '⚖️', label: 'Conscience & Shadow Ops', short: 'Conscience/Illegal', desc: 'Legal or illegal shadow operations, bribes & heat shifts.' },
  { id: 'romance', icon: '❤️', label: 'Romance, Dates & Kinks', short: 'Romance/Kinks', desc: 'Evening dates, Velvet Court invites & kink scenes.' },
  { id: 'casting', icon: '🎭', label: 'Casting, Roster & Save-Slots', short: 'Casting/Slots', desc: 'Signing talent, roster changes & Save-Slot swaps.' },
  { id: 'shows', icon: '🎪', label: 'Shows, Musicals & MyGM', short: 'Shows/MyGM', desc: 'Karaoke sets, musicals, wrestling cards & esports.' },
  { id: 'minigames', icon: '🕹️', label: 'Minigames, Arcade & Spire', short: 'Minigames', desc: 'Ranked minigame scores, Co-Op Arcade & Velvet Spire.' },
  { id: 'world_edit', icon: '🛠️', label: 'Custom World Content', short: 'World Edits', desc: 'Custom characters, venues, roles & sandbox edits.' }
];

export function getActionTypeMeta(typeId) {
  return WORLD_ACTION_TYPES.find((t) => t.id === typeId) || WORLD_ACTION_TYPES[4];
}

export function getPolicyPresetDef(policyId) {
  return WORLD_POLICY_PRESETS.find((p) => p.id === policyId) || WORLD_POLICY_PRESETS[0];
}

export function normActorKey(rawId = '', rawName = '') {
  const base = String(rawId || rawName || 'guest').trim().toLowerCase();
  return base.replace(/[^a-z0-9_-]+/g, '_').replace(/^_|_$/g, '').slice(0, 48) || 'guest';
}

export function ensureLocalModerationLedger(state) {
  if (!state.worldGuard || typeof state.worldGuard !== 'object') {
    state.worldGuard = {
      revertedActionIds: [],
      localPolicy: 'balanced_coop'
    };
  }
  if (!Array.isArray(state.worldGuard.revertedActionIds)) {
    state.worldGuard.revertedActionIds = [];
  }
  return state.worldGuard;
}

// Reconcile numeric deltas on the ACTIVE world's live state whenever an action becomes ignored/blocked OR restored!
// Ensures every blocked action is neutralized ONCE (never double-reverted!) and restored cleanly if unblocked!
export function reconcileWorldActionImpact(state, actionLog = []) {
  if (!state || !Array.isArray(actionLog)) return { revertedNow: 0, restoredNow: 0 };
  const wg = ensureLocalModerationLedger(state);
  const revertedSet = new Set(wg.revertedActionIds);
  let revertedNow = 0;
  let restoredNow = 0;

  actionLog.forEach((act) => {
    const d = act?.delta;
    if (!act?.id || !d || typeof d !== 'object') return;
    const isReverted = revertedSet.has(act.id);
    const shouldBeIgnored = Boolean(act.ignored);

    if (shouldBeIgnored && !isReverted) {
      if (typeof d.cashDelta === 'number') state.cash = Math.max(0, Math.round((state.cash || 0) - d.cashDelta));
      if (typeof d.repDelta === 'number') state.reputation = Math.max(0, Math.min(100, Math.round((state.reputation || 0) - d.repDelta)));
      if (typeof d.heatDelta === 'number' && state.conscience) {
        state.conscience.legalHeat = Math.max(0, Math.min(100, Math.round((state.conscience.legalHeat || 0) - d.heatDelta)));
      }
      if (typeof d.conscienceDelta === 'number' && state.conscience) {
        state.conscience.score = Math.max(-100, Math.min(100, Math.round((state.conscience.score || 0) - d.conscienceDelta)));
      }
      revertedSet.add(act.id);
      revertedNow += 1;
    } else if (!shouldBeIgnored && isReverted) {
      if (typeof d.cashDelta === 'number') state.cash = Math.max(0, Math.round((state.cash || 0) + d.cashDelta));
      if (typeof d.repDelta === 'number') state.reputation = Math.max(0, Math.min(100, Math.round((state.reputation || 0) + d.repDelta)));
      if (typeof d.heatDelta === 'number' && state.conscience) {
        state.conscience.legalHeat = Math.max(0, Math.min(100, Math.round((state.conscience.legalHeat || 0) + d.heatDelta)));
      }
      if (typeof d.conscienceDelta === 'number' && state.conscience) {
        state.conscience.score = Math.max(-100, Math.min(100, Math.round((state.conscience.score || 0) + d.conscienceDelta)));
      }
      revertedSet.delete(act.id);
      restoredNow += 1;
    }
  });

  wg.revertedActionIds = [...revertedSet].slice(-200);
  if (revertedNow > 0 || restoredNow > 0) {
    saveState(state);
  }
  return { revertedNow, restoredNow };
}

// Cache per-world moderation snapshots in memory for snappy UI rendering
const moderationCache = new Map();

export function getCachedWorldModeration(worldId) {
  const wid = worldId || worldPortal.getActiveWorldId();
  return (
    moderationCache.get(wid) || {
      ok: true,
      worldId: wid,
      worldName: wid,
      moderation: {
        policy: 'balanced_coop',
        blockedPlayers: {},
        ignoredActorTypes: {},
        blockedActionIds: [],
        disallowedGuestTypes: [],
        defaultStarterVariant: 'balanced_default'
      },
      actionLog: [],
      knownPlayers: []
    }
  );
}

export async function fetchWorldModeration(worldId = null) {
  const wid = worldId || worldPortal.getActiveWorldId();
  try {
    const resp = await fetch(`/api/world/moderation?worldId=${encodeURIComponent(wid)}`, {
      headers: worldPortal.getAuthHeaders(wid)
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data.ok) {
        moderationCache.set(wid, data);
        return data;
      }
    }
  } catch {}
  return getCachedWorldModeration(wid);
}

export async function updateWorldModeration(worldId, payload, activeState = null) {
  const wid = worldId || worldPortal.getActiveWorldId();
  try {
    const resp = await fetch('/api/world/moderation/update', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...worldPortal.getAuthHeaders(wid)
      },
      body: JSON.stringify({ worldId: wid, ...payload })
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok || data.error) {
      return { error: data.error || 'Could not update World Guard settings.' };
    }
    moderationCache.set(wid, data);
    // If modifying the currently active world, immediately reconcile any neutralized/restored action impacts!
    let impact = { revertedNow: 0, restoredNow: 0 };
    if (activeState && wid === worldPortal.getActiveWorldId()) {
      ensureLocalModerationLedger(activeState).localPolicy = data.moderation?.policy || 'balanced_coop';
      impact = reconcileWorldActionImpact(activeState, data.actionLog || []);
      if (impact.revertedNow > 0) {
        logEvent(activeState, 'week', `🛡️ World Guard neutralized ${impact.revertedNow} blocked/ignored action(s) in this world!`);
        saveState(activeState);
      } else if (impact.restoredNow > 0) {
        logEvent(activeState, 'week', `↩ World Guard restored ${impact.restoredNow} previously ignored action(s) in this world.`);
        saveState(activeState);
      }
    }
    return { ...data, impact };
  } catch {
    return { error: 'Server unreachable — World Guard will sync once reconnected.' };
  }
}

export async function recordWorldAction({
  worldId = null,
  actorId = '',
  actorName = 'Player',
  actionType = 'shows',
  summary = '',
  delta = {},
  isGuest = false
} = {}) {
  const wid = worldId || worldPortal.getActiveWorldId();
  try {
    const resp = await fetch('/api/world/actions/log', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...worldPortal.getAuthHeaders(wid)
      },
      body: JSON.stringify({
        worldId: wid,
        actorId: actorId || normActorKey(actorName),
        actorName,
        actionType,
        summary,
        delta,
        isGuest
      })
    });
    const data = await resp.json().catch(() => null);
    if (resp.ok && data?.ok) {
      moderationCache.set(wid, {
        ...getCachedWorldModeration(wid),
        moderation: data.moderation,
        actionLog: data.actionLog
      });
      return data;
    }
  } catch {}
  return { ok: false, ignored: false };
}
