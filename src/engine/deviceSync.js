// Velvet & Spotlight — 📱 Flexible Per-Device & Per-Player Sync / Unsync Engine
// Standard Default: EVERYTHING syncs 2-way right now across all connected devices!
// Players can customize sync ANY way they want per device & per player:
//   • 🔄 2-Way Auto (Standard)  — auto-pushes AND auto-pulls live
//   • ⬆️ Push Only (Master)     — sends changes out, never overwritten by others
//   • ⬇️ Pull Only (Mirror)     — receives live changes, local tweaks never push back
//   • 🔓 Unsynced (Local Only)  — 100% independent on this device
// Plus 1-click presets, per-category direct Send/Get, and cross-player vault sync!

import { getDeviceProfile } from './deviceProfile.js';
import { getMinigameAssists, updateMinigameAssists } from './minigameAssists.js';
import { extractPlayerPassport, mergePassportIntoState } from './guestWorldSync.js';
import { ensureAutoTimeState } from './autoTime.js';
import { saveState } from './state.js';
import { worldPortal } from './worldPortal.js';

const DEVICE_ID_KEY = 'velvet_device_uid_v1';
const DEVICE_LABEL_KEY = 'velvet_device_label_v1';
const SLOTS_LS_KEY = 'velvet_char_saveslots_v1';

export const SYNC_MODE_META = {
  both: { id: 'both', icon: '🔄', label: '2-Way Auto', short: '🔄 2-WAY', cls: 'tag-emerald', border: '#38d399', bg: 'rgba(14,48,42,0.84)', canPush: true, canPull: true },
  push: { id: 'push', icon: '⬆️', label: 'Push Only', short: '⬆️ PUSH ONLY', cls: 'tag-gold', border: '#f0b85b', bg: 'rgba(54,32,18,0.84)', canPush: true, canPull: false },
  pull: { id: 'pull', icon: '⬇️', label: 'Pull Only', short: '⬇️ PULL ONLY', cls: 'tag-violet', border: '#60a5fa', bg: 'rgba(16,32,58,0.84)', canPush: false, canPull: true },
  off: { id: 'off', icon: '🔓', label: 'Unsynced', short: '🔓 UNSYNCED', cls: 'tag-crimson', border: 'rgba(192,132,252,0.42)', bg: 'rgba(32,14,46,0.72)', canPush: false, canPull: false }
};

export const DEVICE_SYNC_PRESETS = [
  { id: 'standard_all', icon: '⭐', label: 'Standard: Sync All', isDefault: true, desc: 'All 6 categories 2-Way Auto-Sync right now!' },
  { id: 'host_push', icon: '👑', label: 'Master (Push Only)', desc: 'This device leads — pushes changes without being overwritten.' },
  { id: 'guest_pull', icon: '📺', label: 'Mirror (Pull Only)', desc: 'Follows other devices live without pushing local experiments.' },
  { id: 'cozy_bed', icon: '🎧', label: 'Cozy Bed Mode', desc: 'Everything 2-Way Synced except Audio & Voice stays local.' },
  { id: 'all_off', icon: '🔓', label: 'Unsync All', desc: 'Completely independent local session on this device.' }
];

export const DEVICE_SYNC_BUCKETS = [
  {
    id: 'world_state',
    icon: '🌍',
    label: 'World & Studio State',
    short: 'World State',
    defaultMode: 'both',
    desc: 'Live Co-Op studio cash, week, shows, cast & shared world turns.'
  },
  {
    id: 'saveslots',
    icon: '💾',
    label: 'Character Save-Slots',
    short: 'Save-Slots',
    defaultMode: 'both',
    desc: 'All per-character Save-Slot snapshots & custom slots.'
  },
  {
    id: 'passport',
    icon: '🧳',
    label: 'Player Passport & MMR',
    short: 'Passport',
    defaultMode: 'both',
    desc: 'Personal Charms, Mastery XP, Elo MMR & Combo Highscores.'
  },
  {
    id: 'minigame_assists',
    icon: '⚙️',
    label: 'Minigame Assists & Speed',
    short: 'MG Assists',
    defaultMode: 'both',
    desc: 'Comfort speed (0.78×/1×/1.15×), 3-2-1 Countdown, Guides, Symbols & Practice Mode.'
  },
  {
    id: 'autotime',
    icon: '⏱️',
    label: 'Auto-Time & Stamina Pace',
    short: 'Auto-Time',
    defaultMode: 'both',
    desc: 'Living clock speed, idle stamina regen rate & auto-advance weeks.'
  },
  {
    id: 'audio_ui',
    icon: '🔊',
    label: 'Audio, Voice & Lounge',
    short: 'Audio & Voice',
    defaultMode: 'both',
    desc: 'Sound mute, TTS character voices & lounge music.'
  }
];

export function normalizeSyncMode(val) {
  if (typeof val === 'boolean') return val ? 'both' : 'off';
  const s = String(val || '').trim().toLowerCase();
  return s in SYNC_MODE_META ? s : 'both';
}

export function getSyncModeMeta(val) {
  return SYNC_MODE_META[normalizeSyncMode(val)] || SYNC_MODE_META.both;
}

export function getDeviceSyncBucketDef(bucketId) {
  return DEVICE_SYNC_BUCKETS.find((b) => b.id === bucketId) || DEVICE_SYNC_BUCKETS[0];
}

export function getLocalDeviceId() {
  try {
    const qsId = new URLSearchParams(window.location.search).get('deviceId');
    if (qsId && /^[a-zA-Z0-9_-]{3,48}$/.test(qsId)) {
      sessionStorage.setItem(DEVICE_ID_KEY, qsId);
      return qsId;
    }
    const sess = sessionStorage.getItem(DEVICE_ID_KEY);
    if (sess) return sess;
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = `dev_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36).slice(-4)}`;
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'dev_local_default';
  }
}

export function getLocalDeviceLabel() {
  try {
    const qsId = new URLSearchParams(window.location.search).get('deviceId');
    if (!qsId) {
      const saved = localStorage.getItem(DEVICE_LABEL_KEY);
      if (saved) return saved;
    }
  } catch {}
  const prof = getDeviceProfile();
  return `${prof.icon} ${prof.label}`;
}

export function setLocalDeviceLabel(label) {
  const clean = String(label || '').trim().slice(0, 40);
  if (!clean) return getLocalDeviceLabel();
  try {
    localStorage.setItem(DEVICE_LABEL_KEY, clean);
  } catch {}
  return clean;
}

function defaultPolicyObj() {
  const out = {};
  DEVICE_SYNC_BUCKETS.forEach((b) => {
    out[b.id] = b.defaultMode || 'both';
  });
  return out;
}

let cachedSnapshot = {
  ok: true,
  playerKey: 'p1',
  devices: [],
  vaultMeta: {}
};

// Track last applied server timestamp per playerKey::bucketId so live auto-pull only pulls genuinely newer updates from OTHER devices!
const lastAppliedVaultTs = {};

export function getCachedDeviceSyncSnapshot() {
  return cachedSnapshot;
}

export function getLocalDeviceSyncPolicy(playerKey = 'p1') {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  const myId = getLocalDeviceId();
  const me = (cachedSnapshot.devices || []).find((d) => d.deviceId === myId);
  const out = defaultPolicyObj();
  if (me?.syncPolicies?.[pk]) {
    Object.keys(out).forEach((bk) => {
      if (bk in me.syncPolicies[pk]) {
        out[bk] = normalizeSyncMode(me.syncPolicies[pk][bk]);
      }
    });
  }
  return out;
}

export function getLocalBucketMode(playerKey = 'p1', bucketId = 'world_state') {
  return normalizeSyncMode(getLocalDeviceSyncPolicy(playerKey)[bucketId]);
}

export function canLocalBucketPush(playerKey = 'p1', bucketId = 'world_state') {
  return getSyncModeMeta(getLocalBucketMode(playerKey, bucketId)).canPush;
}

export function canLocalBucketPull(playerKey = 'p1', bucketId = 'world_state') {
  return getSyncModeMeta(getLocalBucketMode(playerKey, bucketId)).canPull;
}

export function isLocalBucketSynced(playerKey = 'p1', bucketId = 'world_state') {
  return getLocalBucketMode(playerKey, bucketId) !== 'off';
}

export async function heartbeatDeviceSync({
  state = null,
  playerKey = 'p1',
  playerName = 'Founder',
  worldId = null,
  autoPullNew = false,
  onApplyAudioUi = null,
  onAutoPulled = null
} = {}) {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  const prof = getDeviceProfile();
  const devId = getLocalDeviceId();
  const label = getLocalDeviceLabel();
  try {
    const resp = await fetch('/api/devices/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId: devId,
        label,
        deviceType: prof.id,
        icon: prof.icon,
        playerKey: pk,
        playerName,
        worldId: worldId || worldPortal.getActiveWorldId()
      })
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data.ok) {
        cachedSnapshot = data;
        // Live Auto-Sync: detect any newer bucket pushed by ANOTHER connected device and auto-pull if mode allows pull!
        if (autoPullNew && state && data.vaultMeta) {
          const toPull = [];
          Object.entries(data.vaultMeta).forEach(([bid, meta]) => {
            if (!meta?.updatedAt || meta.updatedByDevice === devId) return;
            if (!canLocalBucketPull(pk, bid)) return;
            const k = `${pk}::${bid}`;
            if (meta.updatedAt > (lastAppliedVaultTs[k] || 0)) {
              toPull.push(bid);
            }
          });
          if (toPull.length > 0) {
            const pullRes = await pullPlayerBucketsToThisDevice(state, {
              playerKey: pk,
              bucketIds: toPull,
              force: false,
              onApplyAudioUi
            });
            if (pullRes?.applied?.length > 0 && typeof onAutoPulled === 'function') {
              onAutoPulled(pullRes.applied);
            }
          }
        }
        return data;
      }
    }
  } catch {}
  return cachedSnapshot;
}

export async function fetchDeviceSyncSnapshot(playerKey = 'p1') {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  try {
    const resp = await fetch(`/api/devices/sync?playerKey=${encodeURIComponent(pk)}`);
    if (resp.ok) {
      const data = await resp.json();
      if (data.ok) {
        cachedSnapshot = data;
        return data;
      }
    }
  } catch {}
  return cachedSnapshot;
}

export async function updateDeviceSyncPolicy({
  op,
  deviceId,
  playerKey = 'p1',
  bucketId = '',
  mode = null,
  synced = null,
  presetId = '',
  sourceDeviceId = '',
  label = ''
}) {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  try {
    const resp = await fetch('/api/devices/policy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        op,
        deviceId,
        playerKey: pk,
        bucketId,
        ...(mode !== null ? { mode } : {}),
        ...(synced !== null ? { synced: Boolean(synced) } : {}),
        ...(presetId ? { presetId } : {}),
        ...(sourceDeviceId ? { sourceDeviceId } : {}),
        ...(label ? { label } : {})
      })
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok || data.error) return { error: data.error || 'Could not update device sync policy.' };
    cachedSnapshot = data;
    if (op === 'rename_device' && deviceId === getLocalDeviceId() && label) {
      setLocalDeviceLabel(label);
    }
    return data;
  } catch {
    return { error: 'Server unreachable — device sync policy will apply once reconnected.' };
  }
}

// =========================================================================
// CAPTURE & APPLY LOCAL BUCKET PAYLOADS
// =========================================================================
export function captureLocalBuckets(state, { playerKey = 'p1', audioUiPrefs = null, bucketIds = null } = {}) {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  const wanted = new Set(bucketIds || DEVICE_SYNC_BUCKETS.map((b) => b.id));
  const out = {};

  if (wanted.has('world_state') && state) {
    out.world_state = {
      worldId: worldPortal.getActiveWorldId(),
      week: state.week,
      cash: state.cash,
      reputation: state.reputation,
      capturedAt: Date.now()
    };
  }
  if (wanted.has('saveslots')) {
    try {
      const raw = localStorage.getItem(SLOTS_LS_KEY);
      out.saveslots = raw ? JSON.parse(raw) : { customSlots: [], byChar: {} };
    } catch {
      out.saveslots = { customSlots: [], byChar: {} };
    }
  }
  if (wanted.has('passport') && state) {
    out.passport = extractPlayerPassport(state, pk);
  }
  if (wanted.has('minigame_assists')) {
    out.minigame_assists = getMinigameAssists();
  }
  if (wanted.has('autotime') && state) {
    const at = ensureAutoTimeState(state);
    out.autotime = {
      enabled: at.enabled,
      presetId: at.presetId,
      paceCalibratedV2: Boolean(at.paceCalibratedV2),
      paused: at.paused,
      secondsPerDay: at.secondsPerDay,
      staminaRegenPerSec: at.staminaRegenPerSec,
      castRecoveryPerSec: at.castRecoveryPerSec,
      autoAdvanceWeeks: at.autoAdvanceWeeks,
      pauseDuringModals: at.pauseDuringModals,
      awayCatchUp: at.awayCatchUp
    };
  }
  if (wanted.has('audio_ui') && audioUiPrefs) {
    out.audio_ui = { ...audioUiPrefs };
  }
  return out;
}

export function applyPulledBucketsLocally(state, pulled = {}, { playerKey = 'p1', onApplyAudioUi = null } = {}) {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  const applied = [];

  if (pulled.saveslots && typeof pulled.saveslots === 'object') {
    try {
      const curRaw = localStorage.getItem(SLOTS_LS_KEY);
      const cur = curRaw ? JSON.parse(curRaw) : { customSlots: [], byChar: {} };
      const mergedCustom = [...(cur.customSlots || [])];
      const knownIds = new Set(mergedCustom.map((s) => s.id));
      (pulled.saveslots.customSlots || []).forEach((s) => {
        if (s?.id && !knownIds.has(s.id)) {
          mergedCustom.push(s);
          knownIds.add(s.id);
        }
      });
      const mergedByChar = { ...(cur.byChar || {}) };
      Object.entries(pulled.saveslots.byChar || {}).forEach(([cid, rec]) => {
        mergedByChar[cid] = {
          activeSlotId: rec.activeSlotId || mergedByChar[cid]?.activeSlotId || 'slot_main',
          snapshots: { ...(mergedByChar[cid]?.snapshots || {}), ...(rec.snapshots || {}) }
        };
      });
      localStorage.setItem(SLOTS_LS_KEY, JSON.stringify({ customSlots: mergedCustom, byChar: mergedByChar }));
      applied.push('saveslots');
    } catch {}
  }

  if (pulled.passport && state) {
    mergePassportIntoState(state, pulled.passport, pk, { isReturningHome: true });
    applied.push('passport');
  }

  if (pulled.minigame_assists && typeof pulled.minigame_assists === 'object') {
    updateMinigameAssists(pulled.minigame_assists);
    applied.push('minigame_assists');
  }

  if (pulled.autotime && state) {
    const at = ensureAutoTimeState(state);
    // Ignore stale pre-calibration 20s/day presets pushed by an older tab/device
    const stalePreV2 = !pulled.autotime.paceCalibratedV2 && Number(pulled.autotime.secondsPerDay || 0) < 30;
    if (!stalePreV2) {
      Object.assign(at, pulled.autotime);
      at.paceCalibratedV2 = true;
      applied.push('autotime');
    }
  }

  if (pulled.audio_ui && typeof onApplyAudioUi === 'function') {
    onApplyAudioUi(pulled.audio_ui);
    applied.push('audio_ui');
  }

  if (applied.length > 0 && state) {
    saveState(state);
  }
  return applied;
}

export async function pushPlayerBucketsFromThisDevice(
  state,
  { playerKey = 'p1', audioUiPrefs = null, bucketIds = null, force = false } = {}
) {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  const buckets = captureLocalBuckets(state, { playerKey: pk, audioUiPrefs, bucketIds });
  try {
    const resp = await fetch('/api/devices/transfer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        op: 'push',
        deviceId: getLocalDeviceId(),
        playerKey: pk,
        force: Boolean(force),
        buckets
      })
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok || data.error) return { error: data.error || 'Could not push buckets.' };
    cachedSnapshot = {
      ok: true,
      playerKey: data.playerKey || pk,
      devices: data.devices || cachedSnapshot.devices,
      vaultMeta: data.vaultMeta || cachedSnapshot.vaultMeta
    };
    (data.pushed || []).forEach((bid) => {
      const ts = data.vaultMeta?.[bid]?.updatedAt;
      if (ts) lastAppliedVaultTs[`${pk}::${bid}`] = ts;
    });
    return data;
  } catch {
    return { error: 'Server unreachable.' };
  }
}

export async function pullPlayerBucketsToThisDevice(
  state,
  { playerKey = 'p1', sourcePlayerKey = null, bucketIds = null, force = false, onApplyAudioUi = null } = {}
) {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  const srcPk = sourcePlayerKey ? (sourcePlayerKey === 'p2' ? 'p2' : 'p1') : pk;
  try {
    const resp = await fetch('/api/devices/transfer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        op: 'pull',
        deviceId: getLocalDeviceId(),
        playerKey: pk,
        sourcePlayerKey: srcPk,
        force: Boolean(force),
        ...(Array.isArray(bucketIds) ? { bucketIds } : {})
      })
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok || data.error) return { error: data.error || 'Could not pull buckets.' };
    cachedSnapshot = {
      ok: true,
      playerKey: data.playerKey || pk,
      devices: data.devices || cachedSnapshot.devices,
      vaultMeta: data.vaultMeta || cachedSnapshot.vaultMeta
    };
    const applied = applyPulledBucketsLocally(state, data.pulled || {}, { playerKey: pk, onApplyAudioUi });
    Object.keys(data.pulled || {}).forEach((bid) => {
      const ts = data.vaultMeta?.[bid]?.updatedAt || Date.now() / 1000;
      lastAppliedVaultTs[`${pk}::${bid}`] = ts;
    });
    return { ...data, applied };
  } catch {
    return { error: 'Server unreachable.' };
  }
}

// Fire-and-forget live auto-push whenever a player changes a synced category (e.g. Auto-Time, MG Assists, Save-Slots, Audio!)
export function autoPushBucketIfAllowed(state, bucketId, { playerKey = 'p1', audioUiPrefs = null } = {}) {
  const pk = playerKey === 'p2' ? 'p2' : 'p1';
  if (!canLocalBucketPush(pk, bucketId)) return;
  pushPlayerBucketsFromThisDevice(state, {
    playerKey: pk,
    audioUiPrefs,
    bucketIds: [bucketId],
    force: false
  });
}
