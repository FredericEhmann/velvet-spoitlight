// Velvet & Spotlight — Live Wi-Fi 2-Device Co-Op Sync Client
// Lets 2 phones in bed (or TV + phone) share the live studio & play Co-Op minigames over local Wi-Fi.

import { worldPortal } from './worldPortal.js';
import { offlineSync } from './offlineSync.js';

class CoopWifiSync {
  constructor() {
    this.enabled = false;
    this.deviceRole = 'both'; // 'both' (same screen / 2 controllers) | 'p1' | 'p2'
    this.clientId = `dev_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36).slice(-4)}`;
    this.revision = 0;
    this.pollTimer = null;
    this.mgPollTimer = null;
    this.mgSeq = 0;
    this.mgReady = false;
    this.activeDevices = [];
    this.networkInfo = null;
    this.onRemoteState = null;
    this.onRemoteMinigameInput = null;
  }

  async fetchNetworkInfo() {
    try {
      const resp = await fetch('/api/network');
      if (resp.ok) {
        this.networkInfo = await resp.json();
        return this.networkInfo;
      }
    } catch {}
    return null;
  }

  setDeviceRole(role) {
    this.deviceRole = role;
  }

  resetForWorld() {
    this.revision = 0;
    this.mgSeq = 0;
    this.activeDevices = [];
  }

  async pushState(state, note = '') {
    if (!this.enabled || !offlineSync.canReachServer()) return;
    const role = this.deviceRole === 'p2' ? 'p2' : 'p1';
    const wid = worldPortal.getActiveWorldId();
    try {
      const resp = await fetch(`${offlineSync.getServerBase()}/api/coop/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...worldPortal.getAuthHeaders() },
        body: JSON.stringify({
          worldId: wid,
          worldToken: worldPortal.getToken(),
          state,
          updatedBy: role,
          senderId: this.clientId,
          note
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (typeof data.revision === 'number') {
          this.revision = data.revision;
          offlineSync.setKnownRevision(wid, data.revision);
        }
      }
    } catch {}
  }

  async pullInitialState() {
    if (!offlineSync.canReachServer()) return null;
    const role = this.deviceRole === 'p2' ? 'p2' : 'p1';
    const wid = worldPortal.getActiveWorldId();
    try {
      const resp = await fetch(`${offlineSync.getServerBase()}/api/coop/state?role=${encodeURIComponent(role)}&world=${encodeURIComponent(wid)}`, {
        headers: worldPortal.getAuthHeaders()
      });
      if (resp.status === 403) return { locked: true, worldId: wid };
      if (!resp.ok) return null;
      const data = await resp.json();
      this.activeDevices = data.activeDevices || [];
      if (data.state && data.revision > this.revision) {
        this.revision = data.revision;
        offlineSync.setKnownRevision(wid, data.revision);
        return data;
      }
    } catch {}
    return null;
  }

  startPolling({ onRemoteState }) {
    this.enabled = true;
    this.onRemoteState = onRemoteState;
    this._statePollInFlight = false;
    this._lastStatePollAt = 0;
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.pollTimer = setInterval(async () => {
      if (!this.enabled || this._statePollInFlight || !offlineSync.canReachServer()) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (worldPortal.activeWorldMeta?.isPrivate && !worldPortal.getToken()) return;
      // Back off heavy full-state sync during live 60fps minigames AND solo mobile phone browsing so 5G modem stays cool!
      const inLiveMg = typeof document !== 'undefined' && Boolean(document.querySelector('#modal-root:not(.hidden) .mg-canvas'));
      const isPhoneSolo =
        typeof document !== 'undefined' &&
        document.body?.classList?.contains('device-phone') &&
        (this.activeDevices?.length || 0) <= 1;
      const minGapMs = inLiveMg ? 6000 : isPhoneSolo ? 5500 : 1800;
      if (Date.now() - this._lastStatePollAt < minGapMs) return;
      this._statePollInFlight = true;
      this._lastStatePollAt = Date.now();
      const role = this.deviceRole === 'p2' ? 'p2' : 'p1';
      const wid = worldPortal.getActiveWorldId();
      try {
        const resp = await fetch(`${offlineSync.getServerBase()}/api/coop/state?role=${encodeURIComponent(role)}&world=${encodeURIComponent(wid)}`, {
          headers: worldPortal.getAuthHeaders()
        });
        if (!resp.ok) return;
        const data = await resp.json();
        this.activeDevices = data.activeDevices || [];
        if (data.state && data.revision > this.revision && data.senderId !== this.clientId) {
          this.revision = data.revision;
          offlineSync.setKnownRevision(wid, data.revision);
          if (this.onRemoteState) this.onRemoteState(data.state, data.lastNote, data.updatedBy);
        }
      } catch {} finally {
        this._statePollInFlight = false;
      }
    }, 1800);
  }

  stopPolling() {
    this.enabled = false;
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.stopMinigameRelay();
  }

  async sendMinigameTap(player = 'p2', action = 'hit') {
    if (!this.enabled) return;
    try {
      await fetch('/api/coop/minigame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...worldPortal.getAuthHeaders() },
        body: JSON.stringify({
          worldId: worldPortal.getActiveWorldId(),
          worldToken: worldPortal.getToken(),
          player,
          action,
          senderId: this.clientId
        })
      });
    } catch {}
  }

  startMinigameRelay(onInput) {
    this.onRemoteMinigameInput = onInput;
    if (this.mgPollTimer) clearInterval(this.mgPollTimer);
    if (!this.enabled) return;
    const role = this.deviceRole === 'p2' ? 'p2' : 'p1';
    const wid = worldPortal.getActiveWorldId();
    this.mgReady = false;
    // Prime mgSeq from server first so stale buffered taps from prior minigames never replay!
    fetch(`/api/coop/minigame?since=999999999&role=${encodeURIComponent(role)}&world=${encodeURIComponent(wid)}`, {
      headers: worldPortal.getAuthHeaders()
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.seq === 'number') this.mgSeq = data.seq;
      })
      .catch(() => {})
      .finally(() => {
        this.mgReady = true;
      });
    this._mgPollInFlight = false;
    this.mgPollTimer = setInterval(async () => {
      if (!this.mgReady || this._mgPollInFlight) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      this._mgPollInFlight = true;
      try {
        const resp = await fetch(`/api/coop/minigame?since=${this.mgSeq}&role=${encodeURIComponent(role)}&world=${encodeURIComponent(wid)}`, {
          headers: worldPortal.getAuthHeaders()
        });
        if (!resp.ok) return;
        const data = await resp.json();
        if (typeof data.seq === 'number') this.mgSeq = data.seq;
        (data.events || []).forEach((ev) => {
          if (ev.senderId && ev.senderId === this.clientId) return; // Suppress local self-echo!
          if (this.onRemoteMinigameInput) this.onRemoteMinigameInput(ev);
        });
      } catch {} finally {
        this._mgPollInFlight = false;
      }
    }, 200);
  }

  stopMinigameRelay() {
    this.onRemoteMinigameInput = null;
    if (this.mgPollTimer) {
      clearInterval(this.mgPollTimer);
      this.mgPollTimer = null;
    }
  }
}

export const coopSync = new CoopWifiSync();
