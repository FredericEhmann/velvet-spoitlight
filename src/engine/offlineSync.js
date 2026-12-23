// Velvet & Spotlight — Offline-First Play & Automatic Server Reconnect Sync Engine
// Lets you play completely locally offline on PC, phone, tablet, or Xbox, tracks every unsynced change
// per world, queues offline world actions, and automatically merges & syncs when back on a Velvet server!

import { worldPortal } from './worldPortal.js';
import { mergeDifficultyUpward } from './difficulty.js';

const SYNC_META_KEY = 'velvet_offline_sync_meta_v1';

function defaultMeta() {
  return {
    dirtyWorlds: {}, // worldId -> { dirtyCount, lastLocalEditAt, lastNote }
    revisions: {}, // worldId -> last known server revision
    lastSyncedAt: {}, // worldId -> timestamp
    outbox: [], // [{ id, worldId, type, payload, label, createdAt }]
    customServerUrl: '' // '' = current origin, or e.g. http://192.168.178.69:8088
  };
}

function dedupeByKey(arrA = [], arrB = [], keyFn) {
  const seen = new Set();
  const out = [];
  [...arrA, ...arrB].forEach((item) => {
    if (!item) return;
    const k = keyFn(item);
    if (seen.has(k)) return;
    seen.add(k);
    out.push(item);
  });
  return out;
}

// Conflict-safe state merge when BOTH local offline play AND remote server state progressed!
export function mergeOfflineAndServerState(localState, remoteState) {
  if (!remoteState || typeof remoteState !== 'object') return localState;
  if (!localState || typeof localState !== 'object') return remoteState;

  const localCalEpoch = Number(localState.calendarEpoch || 0);
  const remoteCalEpoch = Number(remoteState.calendarEpoch || 0);
  const localNewer =
    localCalEpoch > remoteCalEpoch ||
    (localCalEpoch === remoteCalEpoch &&
      ((localState.week || 1) > (remoteState.week || 1) ||
        ((localState.week || 1) === (remoteState.week || 1) &&
          (localState.lastModifiedAt || 0) >= (remoteState.lastModifiedAt || 0))));

  const base = JSON.parse(JSON.stringify(localNewer ? localState : remoteState));
  const other = localNewer ? remoteState : localState;

  // Keep highest macro progression so neither offline nor server progress is ever lost
  // (while honoring intentional calendar rewinds via calendarEpoch!)
  base.started = Boolean(localState.started || remoteState.started);
  base.calendarEpoch = Math.max(localCalEpoch, remoteCalEpoch);
  if (localCalEpoch > remoteCalEpoch) {
    base.week = Math.max(1, Number(localState.week || 1));
  } else if (remoteCalEpoch > localCalEpoch) {
    base.week = Math.max(1, Number(remoteState.week || 1));
  } else {
    base.week = Math.max(localState.week || 1, remoteState.week || 1);
  }
  base.year = Math.floor((base.week - 1) / 52) + 1;
  const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
  base.season = seasons[Math.floor(((base.week - 1) % 52) / 13)];
  base.cash = Math.max(Number(localState.cash || 0), Number(remoteState.cash || 0));
  base.reputation = Math.max(Number(localState.reputation || 0), Number(remoteState.reputation || 0));
  base.venueTierIndex = Math.max(Number(localState.venueTierIndex || 0), Number(remoteState.venueTierIndex || 0));
  base.awardsWon = Math.max(Number(localState.awardsWon || 0), Number(remoteState.awardsWon || 0));

  // Merge skills (highest level/xp per skill)
  if (base.skills && other.skills) {
    Object.keys(other.skills).forEach((k) => {
      const a = base.skills[k];
      const b = other.skills[k];
      if (!a || (b && (b.level > a.level || (b.level === a.level && b.xp > a.xp)))) {
        base.skills[k] = { ...b };
      }
    });
  }

  // Merge roster bonds, stats, signings & per-character autoReact preferences
  if (base.roster && other.roster) {
    Object.keys(other.roster).forEach((cid) => {
      const a = base.roster[cid];
      const b = other.roster[cid];
      if (!a) {
        base.roster[cid] = JSON.parse(JSON.stringify(b));
        return;
      }
      a.signed = Boolean(a.signed || b.signed);
      a.trust = Math.max(Number(a.trust || 0), Number(b.trust || 0));
      a.chemistry = Math.max(Number(a.chemistry || 0), Number(b.chemistry || 0));
      a.fame = Math.max(Number(a.fame || 0), Number(b.fame || 0));
      a.dateStage = Math.max(Number(a.dateStage || 0), Number(b.dateStage || 0));
      a.hangoutStage = Math.max(Number(a.hangoutStage || 0), Number(b.hangoutStage || 0));
      a.storyChapter = Math.max(Number(a.storyChapter || 0), Number(b.storyChapter || 0));
      a.bookingsCount = Math.max(Number(a.bookingsCount || 0), Number(b.bookingsCount || 0));
      a.inCourt = Boolean(a.inCourt || b.inCourt);
      a.dynamicRevealed = Boolean(a.dynamicRevealed || b.dynamicRevealed);
      // Respect user's local autoReact toggle preference
      if (localState.roster?.[cid] && typeof localState.roster[cid].autoReact === 'boolean') {
        a.autoReact = localState.roster[cid].autoReact;
      }
      if (a.stats && b.stats) {
        Object.keys(b.stats).forEach((sk) => {
          a.stats[sk] = Math.max(Number(a.stats[sk] || 0), Number(b.stats[sk] || 0));
        });
      }
    });
  }

  // Merge P2 Co-Op bonds too
  if (base.coop?.p2Bonds && other.coop?.p2Bonds) {
    Object.keys(other.coop.p2Bonds).forEach((cid) => {
      const a = base.coop.p2Bonds[cid];
      const b = other.coop.p2Bonds[cid];
      if (!a) {
        base.coop.p2Bonds[cid] = JSON.parse(JSON.stringify(b));
      } else if (b) {
        a.trust = Math.max(Number(a.trust || 0), Number(b.trust || 0));
        a.chemistry = Math.max(Number(a.chemistry || 0), Number(b.chemistry || 0));
        a.dateStage = Math.max(Number(a.dateStage || 0), Number(b.dateStage || 0));
        a.hangoutStage = Math.max(Number(a.hangoutStage || 0), Number(b.hangoutStage || 0));
        a.storyChapter = Math.max(Number(a.storyChapter || 0), Number(b.storyChapter || 0));
        a.inCourt = Boolean(a.inCourt || b.inCourt);
      }
    });
  }

  // Union unlocked lessons, musicals, custom content, pending reactions, worldDecisions & history
  base.unlockedLessons = [...new Set([...(localState.unlockedLessons || []), ...(remoteState.unlockedLessons || [])])];
  base.completedBriefIds = [...new Set([...(localState.completedBriefIds || []), ...(remoteState.completedBriefIds || [])])];
  base.pastMusicals = dedupeByKey(localState.pastMusicals || [], remoteState.pastMusicals || [], (m) => `${m.title}:${m.week}`).slice(0, 30);

  if (localState.customContent || remoteState.customContent) {
    base.customContent = base.customContent || {};
    ['characters', 'locations', 'shows', 'stageSets', 'roles', 'disciplines'].forEach((cat) => {
      base.customContent[cat] = dedupeByKey(
        localState.customContent?.[cat] || [],
        remoteState.customContent?.[cat] || [],
        (x) => x.id || x.name
      );
    });
  }

  base.pendingCharReactions = dedupeByKey(
    localState.pendingCharReactions || [],
    remoteState.pendingCharReactions || [],
    (p) => p.id
  ).slice(0, 20);

  // Merge worldDecisions memory
  const wdL = localState.worldDecisions || {};
  const wdR = remoteState.worldDecisions || {};
  const mergedTotals = { ...(wdR.totals || {}) };
  Object.entries(wdL.totals || {}).forEach(([k, v]) => {
    mergedTotals[k] = Math.max(Number(mergedTotals[k] || 0), Number(v || 0));
  });
  const mergedByChar = { ...(wdR.byChar || {}) };
  Object.entries(wdL.byChar || {}).forEach(([cid, arr]) => {
    mergedByChar[cid] = dedupeByKey(arr || [], mergedByChar[cid] || [], (e) => `${e.week}:${e.kind}:${e.style}:${e.summary}`).slice(0, 14);
  });
  base.worldDecisions = {
    totals: mergedTotals,
    byChar: mergedByChar,
    recentLog: dedupeByKey(wdL.recentLog || [], wdR.recentLog || [], (e) => `${e.week}:${e.charId}:${e.summary}`).slice(0, 24),
    dailyAutoLog: dedupeByKey(wdL.dailyAutoLog || [], wdR.dailyAutoLog || [], (e) => `${e.charId}:${e.resolvedAt || e.reply}`).slice(0, 20),
    lastDailySweepDay: wdL.lastDailySweepDay || wdR.lastDailySweepDay || ''
  };

  base.history = dedupeByKey(localState.history || [], remoteState.history || [], (h) => `${h.week}:${h.type}:${h.text}`).slice(0, 40);

  // Respect Spire runEpoch so restarting/clearing a Spire run NEVER resurrects an older run from another device!
  const lEpoch = Number(localState.spireMeta?.runEpoch || 0);
  const rEpoch = Number(remoteState.spireMeta?.runEpoch || 0);
  if (lEpoch > rEpoch) {
    base.spireRun = localState.spireRun || null;
    if (localState.spireMeta) {
      base.spireMeta = { ...(base.spireMeta || {}), ...localState.spireMeta };
    }
  } else if (rEpoch > lEpoch) {
    base.spireRun = remoteState.spireRun || null;
    if (remoteState.spireMeta) {
      base.spireMeta = { ...(base.spireMeta || {}), ...remoteState.spireMeta };
    }
  } else if (localState.spireMeta?.partyUpdatedAt && localState.spireMeta.partyUpdatedAt > (remoteState.spireMeta?.partyUpdatedAt || 0)) {
    if (!base.spireMeta) base.spireMeta = { ...localState.spireMeta };
    else {
      base.spireMeta.partyConfig = localState.spireMeta.partyConfig;
      base.spireMeta.partyUpdatedAt = localState.spireMeta.partyUpdatedAt;
    }
  }

  // Keep every device's independent MMR buckets (PC vs Phone vs Tablet vs Xbox) merged cleanly without clobbering!
  if (base.difficulty && other.difficulty) {
    mergeDifficultyUpward(base.difficulty, other.difficulty);
  }

  base.lastModifiedAt = Date.now();
  return base;
}

class OfflineSyncManager {
  constructor() {
    this.meta = this._loadMeta();
    this.serverReachable = typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
    this.manualOfflineMode = false;
    this.syncing = false;
    this.swStatus = 'checking'; // 'checking' | 'ready' | 'unsupported'
    this.swCachedCount = 0;
    this.lastError = '';
    this.lastSyncSummary = '';
    this.probeTimer = null;
    this.debounceTimer = null;
    this.listeners = new Set();
    this.hooks = null; // { getState, applyState, onSyncDone, clientId }
  }

  _loadMeta() {
    try {
      const raw = localStorage.getItem(SYNC_META_KEY);
      if (!raw) return defaultMeta();
      const parsed = JSON.parse(raw);
      return {
        ...defaultMeta(),
        ...parsed,
        dirtyWorlds: parsed?.dirtyWorlds || {},
        revisions: parsed?.revisions || {},
        lastSyncedAt: parsed?.lastSyncedAt || {},
        outbox: Array.isArray(parsed?.outbox) ? parsed.outbox : []
      };
    } catch {
      return defaultMeta();
    }
  }

  _saveMeta() {
    try {
      localStorage.setItem(SYNC_META_KEY, JSON.stringify(this.meta));
    } catch {}
  }

  onStatusChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    const snap = this.getStatus();
    this.listeners.forEach((fn) => {
      try {
        fn(snap);
      } catch {}
    });
  }

  getServerBase() {
    const custom = String(this.meta.customServerUrl || '').trim().replace(/\/+$/, '');
    return custom || '';
  }

  setCustomServerUrl(url) {
    const clean = String(url || '').trim().replace(/\/+$/, '');
    if (clean && !/^https?:\/\//i.test(clean)) {
      return { error: 'Server URL must start with http:// or https:// (or leave blank for current server).' };
    }
    this.meta.customServerUrl = clean;
    this._saveMeta();
    this._emit();
    return { ok: true, url: clean };
  }

  canReachServer() {
    if (this.manualOfflineMode) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    return this.serverReachable;
  }

  getDirtyInfo(worldId = null) {
    const wid = worldId || worldPortal.getActiveWorldId();
    return this.meta.dirtyWorlds[wid] || { dirtyCount: 0, lastLocalEditAt: 0, lastNote: '' };
  }

  getTotalUnsyncedCount(worldId = null) {
    const wid = worldId || worldPortal.getActiveWorldId();
    const dirty = this.getDirtyInfo(wid).dirtyCount || 0;
    const queued = this.meta.outbox.filter((x) => x.worldId === wid).length;
    return dirty + queued;
  }

  getStatus(worldId = null) {
    const wid = worldId || worldPortal.getActiveWorldId();
    const dirty = this.getDirtyInfo(wid);
    const outboxForWorld = this.meta.outbox.filter((x) => x.worldId === wid);
    return {
      online: this.canReachServer(),
      browserOnline: typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
      serverReachable: this.serverReachable,
      manualOfflineMode: this.manualOfflineMode,
      syncing: this.syncing,
      worldId: wid,
      dirtyCount: dirty.dirtyCount || 0,
      outboxCount: outboxForWorld.length,
      totalUnsynced: (dirty.dirtyCount || 0) + outboxForWorld.length,
      lastSyncedAt: this.meta.lastSyncedAt[wid] || 0,
      knownRevision: this.meta.revisions[wid] || 0,
      swStatus: this.swStatus,
      swCachedCount: this.swCachedCount,
      customServerUrl: this.meta.customServerUrl || '',
      lastSyncSummary: this.lastSyncSummary,
      lastError: this.lastError
    };
  }

  setKnownRevision(worldId, rev) {
    if (!worldId || typeof rev !== 'number') return;
    this.meta.revisions[worldId] = Math.max(this.meta.revisions[worldId] || 0, rev);
    this._saveMeta();
  }

  async registerServiceWorker() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      this.swStatus = 'unsupported';
      this._emit();
      return false;
    }
    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      this.swStatus = 'ready';
      navigator.serviceWorker.addEventListener('message', (ev) => {
        if (ev.data?.type === 'PRECACHE_DONE') {
          this.swCachedCount = ev.data.count || 0;
          this.lastSyncSummary = `💾 Cached ${this.swCachedCount}/${ev.data.total} files for offline play!`;
          this._emit();
        }
      });
      if (reg.active) {
        this.swStatus = 'ready';
      }
      this._emit();
      return true;
    } catch {
      this.swStatus = 'unsupported';
      this._emit();
      return false;
    }
  }

  async triggerPrecacheAll() {
    if (!('serviceWorker' in navigator)) {
      return { ok: false, message: 'Offline Service Worker cache requires localhost or HTTPS (your local saves still work offline in this open tab!).' };
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      if (reg?.active) {
        reg.active.postMessage({ type: 'PRECACHE_ALL' });
        return { ok: true, message: '💾 Caching all scripts, styles & cast portraits for offline play…' };
      }
    } catch {}
    return { ok: false, message: 'Service Worker still initializing — try again in a second.' };
  }

  init(hooks) {
    this.hooks = hooks;
    this.registerServiceWorker();

    window.addEventListener('offline', () => {
      this.serverReachable = false;
      this.lastError = '';
      this._emit();
    });

    window.addEventListener('online', () => {
      if (!this.manualOfflineMode) {
        this.probeAndAutoSync('Network Reconnected');
      }
    });

    // Periodic smart probe: every 6s when offline to reconnect ASAP; every 18s when online
    const scheduleNextProbe = () => {
      if (this.probeTimer) clearTimeout(this.probeTimer);
      const delay = this.canReachServer() ? 18000 : 6000;
      this.probeTimer = setTimeout(async () => {
        await this.probeAndAutoSync('Auto Network Check');
        scheduleNextProbe();
      }, delay);
    };

    // Initial quick check
    this.probeAndAutoSync('Startup Check').finally(() => scheduleNextProbe());
  }

  async setManualOfflineMode(on) {
    this.manualOfflineMode = Boolean(on);
    if (this.manualOfflineMode) {
      this.lastSyncSummary = '✈️ Offline Play ON — all progress saves locally until you reconnect!';
      this._emit();
      return { ok: true, online: false };
    }
    this._emit();
    return await this.probeAndAutoSync('Re-enabled Server Sync');
  }

  async probeServer() {
    if (this.manualOfflineMode) {
      return { reachable: false, reason: 'manual_offline' };
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      this.serverReachable = false;
      return { reachable: false, reason: 'browser_offline' };
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2400);
    try {
      const resp = await fetch(`${this.getServerBase()}/api/network`, {
        cache: 'no-store',
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!resp.ok) {
        this.serverReachable = false;
        return { reachable: false, reason: `http_${resp.status}` };
      }
      const data = await resp.json().catch(() => ({}));
      this.serverReachable = true;
      this.lastError = '';
      return { reachable: true, networkInfo: data };
    } catch {
      clearTimeout(timer);
      this.serverReachable = false;
      return { reachable: false, reason: 'unreachable' };
    }
  }

  async probeAndAutoSync(reason = 'Reconnect') {
    const wasOnline = this.canReachServer();
    const res = await this.probeServer();
    const nowOnline = res.reachable;

    if (!nowOnline) {
      if (wasOnline !== nowOnline) this._emit();
      return { ok: false, online: false, reason: res.reason };
    }

    const wid = worldPortal.getActiveWorldId();
    const unsynced = this.getTotalUnsyncedCount(wid);
    // Automatically sync whenever we just came back online OR have unsynced offline progress/outbox!
    if (!wasOnline || unsynced > 0) {
      const syncRes = await this.syncActiveWorld({ mode: 'auto', reason });
      this._emit();
      return { ok: true, online: true, reconnected: !wasOnline, syncRes };
    }

    this._emit();
    return { ok: true, online: true, reconnected: false };
  }

  markLocalChange(worldId, state, note = '') {
    const wid = worldId || worldPortal.getActiveWorldId();
    if (state && typeof state === 'object') {
      state.lastModifiedAt = Date.now();
    }
    const cur = this.meta.dirtyWorlds[wid] || { dirtyCount: 0, lastLocalEditAt: 0, lastNote: '' };
    this.meta.dirtyWorlds[wid] = {
      dirtyCount: (cur.dirtyCount || 0) + 1,
      lastLocalEditAt: Date.now(),
      lastNote: String(note || cur.lastNote || 'Local progress').slice(0, 90)
    };
    this._saveMeta();
    this._emit();

    // If connected to server right now, cleanly debounce-push so server stays up to date for Solo & Co-Op alike!
    if (this.canReachServer() && !(worldPortal.activeWorldMeta?.isPrivate && !worldPortal.getToken(wid))) {
      if (this.debounceTimer) clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        if (this.canReachServer() && !this.syncing) {
          this.syncActiveWorld({ mode: 'auto', silent: true, reason: 'Live Auto-Sync' });
        }
      }, 1300);
    }
  }

  queueOutboxAction(worldId, { type, payload, label }) {
    const wid = worldId || worldPortal.getActiveWorldId();
    this.meta.outbox.push({
      id: `ob_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      worldId: wid,
      type,
      payload,
      label: String(label || type).slice(0, 90),
      createdAt: Date.now()
    });
    this.meta.outbox = this.meta.outbox.slice(-30);
    this._saveMeta();
    this._emit();
  }

  async flushOutbox(worldId = null) {
    if (!this.canReachServer()) return 0;
    const wid = worldId || worldPortal.getActiveWorldId();
    const pending = this.meta.outbox.filter((x) => x.worldId === wid);
    if (!pending.length) return 0;

    const base = this.getServerBase();
    let flushed = 0;
    const remaining = this.meta.outbox.filter((x) => x.worldId !== wid);

    for (const item of pending) {
      try {
        const endpoint =
          item.type === 'world_story'
            ? '/api/world/story'
            : item.type === 'player_date'
            ? '/api/world/date/invite'
            : item.type === 'venture_create'
            ? '/api/world/ventures/create'
            : null;
        if (!endpoint) continue;
        const resp = await fetch(`${base}${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...worldPortal.getAuthHeaders(wid) },
          body: JSON.stringify({
            worldId: wid,
            worldToken: worldPortal.getToken(wid),
            ...item.payload
          })
        });
        if (resp.ok || resp.status === 400 || resp.status === 404) {
          flushed += 1;
        } else {
          remaining.push(item);
        }
      } catch {
        remaining.push(item);
        this.serverReachable = false;
        break;
      }
    }

    this.meta.outbox = remaining;
    this._saveMeta();
    return flushed;
  }

  async syncActiveWorld({ mode = 'auto', silent = false, reason = 'Manual Sync' } = {}) {
    if (!this.hooks) return { ok: false, error: 'Sync hooks not initialized.' };
    if (this.syncing) return { ok: false, error: 'Sync already in progress.' };
    if (!this.canReachServer()) {
      const probe = await this.probeServer();
      if (!probe.reachable) {
        this._emit();
        return { ok: false, offline: true, error: 'Server unreachable — playing offline locally.' };
      }
    }

    const wid = worldPortal.getActiveWorldId();
    if (worldPortal.activeWorldMeta?.isPrivate && !worldPortal.getToken(wid)) {
      return { ok: false, locked: true, error: 'Unlock this private world before syncing.' };
    }

    this.syncing = true;
    this._emit();

    const base = this.getServerBase();
    const localState = this.hooks.getState();
    const dirty = this.getDirtyInfo(wid);
    const hadUnsynced = dirty.dirtyCount || 0;
    const knownRev = this.meta.revisions[wid] || 0;

    try {
      // 1. Fetch current server state for this world
      const getResp = await fetch(`${base}/api/coop/state?role=p1&world=${encodeURIComponent(wid)}`, {
        headers: worldPortal.getAuthHeaders(wid),
        cache: 'no-store'
      });
      if (getResp.status === 403) {
        this.syncing = false;
        this._emit();
        return { ok: false, locked: true, error: 'Private world password required.' };
      }
      if (!getResp.ok) throw new Error(`HTTP ${getResp.status}`);
      const remoteSnap = await getResp.json();
      const remoteState = remoteSnap.state || null;
      const remoteRev = Number(remoteSnap.revision || 0);

      let actionTaken = 'up_to_date';
      let finalState = localState;
      let shouldPush = false;

      if (mode === 'push') {
        shouldPush = true;
        actionTaken = 'pushed_local';
      } else if (mode === 'pull') {
        if (remoteState) {
          finalState = remoteState;
          actionTaken = 'pulled_server';
          this.hooks.applyState(finalState, remoteRev, 'Pulled latest world from server');
        }
      } else {
        // Smart 'auto' reconciliation
        const serverMoved = remoteState && remoteRev > knownRev;
        if (!remoteState && localState?.started) {
          shouldPush = true;
          actionTaken = 'pushed_initial';
        } else if (hadUnsynced > 0 && serverMoved) {
          finalState = mergeOfflineAndServerState(localState, remoteState);
          this.hooks.applyState(finalState, remoteRev, 'Merged offline & server progress');
          shouldPush = true;
          actionTaken = 'merged_and_pushed';
        } else if (hadUnsynced > 0) {
          shouldPush = true;
          actionTaken = 'pushed_offline';
        } else if (serverMoved && remoteState) {
          finalState = remoteState;
          this.hooks.applyState(finalState, remoteRev, 'Synced newer progress from server');
          actionTaken = 'pulled_newer';
        }
      }

      if (shouldPush && finalState) {
        const pushResp = await fetch(`${base}/api/coop/state`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...worldPortal.getAuthHeaders(wid) },
          body: JSON.stringify({
            worldId: wid,
            worldToken: worldPortal.getToken(wid),
            state: finalState,
            updatedBy: 'p1',
            senderId: this.hooks.clientId || 'offline_sync',
            note: dirty.lastNote || `Synced offline progress (${reason})`
          })
        });
        if (!pushResp.ok) throw new Error(`Push HTTP ${pushResp.status}`);
        const pushData = await pushResp.json();
        const newRev = typeof pushData.revision === 'number' ? pushData.revision : remoteRev + 1;
        this.meta.revisions[wid] = newRev;
        if (this.hooks.onRevision) this.hooks.onRevision(newRev);
      } else if (remoteRev > 0) {
        this.meta.revisions[wid] = Math.max(knownRev, remoteRev);
        if (this.hooks.onRevision) this.hooks.onRevision(this.meta.revisions[wid]);
      }

      // 2. Flush any queued offline world actions (story posts, dates, ventures)
      const flushedOutbox = await this.flushOutbox(wid);

      // 3. Clear dirty counter for this world
      this.meta.dirtyWorlds[wid] = { dirtyCount: 0, lastLocalEditAt: 0, lastNote: '' };
      this.meta.lastSyncedAt[wid] = Date.now();
      this._saveMeta();

      const summaryMap = {
        pushed_offline: `⬆️ Synced ${hadUnsynced} offline save${hadUnsynced === 1 ? '' : 's'} to server!`,
        pushed_local: `⬆️ Pushed local save to server!`,
        pushed_initial: `⬆️ Uploaded world state to server!`,
        merged_and_pushed: `🔀 Smart-merged ${hadUnsynced} offline change${hadUnsynced === 1 ? '' : 's'} with server!`,
        pulled_server: `⬇️ Pulled latest world save from server!`,
        pulled_newer: `⬇️ Synced newer server progress!`,
        up_to_date: flushedOutbox > 0 ? `📨 Sent ${flushedOutbox} queued offline action${flushedOutbox === 1 ? '' : 's'}!` : '✓ Already up to date with server.'
      };
      this.lastSyncSummary = summaryMap[actionTaken] || '✓ Synced with server.';
      this.lastError = '';
      this.syncing = false;
      this._emit();

      if (!silent && (hadUnsynced > 0 || flushedOutbox > 0 || actionTaken !== 'up_to_date') && this.hooks.onSyncDone) {
        this.hooks.onSyncDone({
          actionTaken,
          hadUnsynced,
          flushedOutbox,
          summary: this.lastSyncSummary,
          reason
        });
      }
      return { ok: true, actionTaken, hadUnsynced, flushedOutbox, summary: this.lastSyncSummary };
    } catch (err) {
      this.serverReachable = false;
      this.syncing = false;
      this.lastError = String(err?.message || 'Server unreachable');
      this._emit();
      return { ok: false, offline: true, error: this.lastError };
    }
  }
}

export const offlineSync = new OfflineSyncManager();
