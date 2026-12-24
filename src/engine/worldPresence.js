// Velvet & Spotlight — Live Shared World Presence & Player-to-Player Interaction Client
// Always shows everyone online on the website right now, handles continuous shared story,
// and enforces Accept, Reject, Block & Unblock cleanly!

import { worldPortal } from './worldPortal.js';
import { offlineSync } from './offlineSync.js';

class WorldPresenceClient {
  constructor() {
    this.playerId = this._initPlayerId();
    this.timer = null;
    this.snapshot = {
      online: [],
      onlineCount: 1,
      knownPlayers: [],
      incoming: [],
      outgoing: [],
      incomingDates: [],
      outgoingDates: [],
      recentDates: [],
      blocked: [],
      ventures: [],
      chronicle: [],
      worldRevision: 0,
      globalOnline: [],
      globalOnlineCount: 1,
      globalKnown: [],
      dmByPeer: {},
      dmUnreadTotal: 0,
      incomingSessions: [],
      outgoingSessions: [],
      activeCoopMg: null,
      party: null,
      partyIncoming: [],
      partyOutgoing: [],
      leaderboards: { byGame: {}, overall: [], rankByPlayer: {}, totalPlayers: 0 }
    };
    this.getProfileFn = null;
    this.onUpdate = null;
    this.onNotification = null;
    this.onDateResult = null;
    this.onGlobalNotification = null;
  }

  _initPlayerId() {
    try {
      // Optional ?world_pid=demo2 override lets two tabs in one browser test multi-player cleanly;
      // otherwise persist in localStorage so Xbox/phone restarts keep Ventures & Blocked list!
      const qsPid = new URLSearchParams(window.location.search).get('world_pid');
      if (qsPid && /^[a-zA-Z0-9_-]{3,40}$/.test(qsPid)) {
        return qsPid;
      }
      let id = localStorage.getItem('velvet_world_pid') || sessionStorage.getItem('velvet_world_pid');
      if (!id) {
        id = `usr_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36).slice(-4)}`;
      }
      localStorage.setItem('velvet_world_pid', id);
      return id;
    } catch {
      return `usr_${Math.random().toString(36).slice(2, 10)}`;
    }
  }

  getDisplayName(fallback = 'Guest') {
    try {
      const saved = sessionStorage.getItem('velvet_world_display_name') || localStorage.getItem('velvet_world_display_name');
      if (saved && saved.trim()) return saved.trim().slice(0, 28);
    } catch {}
    return String(fallback || 'Guest').trim().slice(0, 28);
  }

  setDisplayName(name) {
    const clean = String(name || '').trim().slice(0, 28);
    try {
      if (clean) {
        sessionStorage.setItem('velvet_world_display_name', clean);
        localStorage.setItem('velvet_world_display_name', clean);
      } else {
        sessionStorage.removeItem('velvet_world_display_name');
        localStorage.removeItem('velvet_world_display_name');
      }
    } catch {}
    return clean;
  }

  getAutoAcceptIncoming() {
    try {
      const saved = localStorage.getItem('velvet_auto_accept_incoming_v1');
      if (saved === '0' || saved === 'false') return false;
    } catch {}
    return true;
  }

  setAutoAcceptIncoming(enabled) {
    const val = Boolean(enabled);
    try {
      localStorage.setItem('velvet_auto_accept_incoming_v1', val ? '1' : '0');
    } catch {}
    return val;
  }

  start({ getProfile, onUpdate, onNotification, onDateResult, onGlobalNotification }) {
    this.getProfileFn = getProfile;
    this.onUpdate = onUpdate;
    this.onNotification = onNotification;
    this.onDateResult = onDateResult || null;
    this.onGlobalNotification = onGlobalNotification || null;
    this._beatInFlight = false;
    this._lastBeatAt = 0;
    if (this.timer) clearInterval(this.timer);
    this.beat();
    // 2.5s base cadence (backs off to 6.5s during active 60fps minigames & 7.5s solo on phones so 5G radio stays cool!)
    this.timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const inLiveMg = typeof document !== 'undefined' && Boolean(document.querySelector('#modal-root:not(.hidden) .mg-canvas'));
      const isPhoneSolo =
        typeof document !== 'undefined' &&
        document.body?.classList?.contains('device-phone') &&
        (this.snapshot?.onlineCount || 1) <= 1;
      const minGapMs = inLiveMg ? 6500 : isPhoneSolo ? 7500 : 2500;
      if (Date.now() - this._lastBeatAt < minGapMs) return;
      this.beat();
    }, 2500);
  }

  resetForWorld() {
    this.snapshot = {
      ...this.snapshot,
      online: [],
      onlineCount: 1,
      knownPlayers: [],
      incoming: [],
      outgoing: [],
      incomingDates: [],
      outgoingDates: [],
      recentDates: [],
      blocked: [],
      ventures: [],
      chronicle: [],
      worldRevision: 0
    };
    if (this.onUpdate) this.onUpdate(this.snapshot);
  }

  _worldPost(path, payload = {}) {
    const base = offlineSync.getServerBase();
    return fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...worldPortal.getAuthHeaders() },
      body: JSON.stringify({
        worldId: worldPortal.getActiveWorldId(),
        worldToken: worldPortal.getToken(),
        ...payload
      })
    });
  }

  async beat() {
    if (!this.getProfileFn || this._beatInFlight) return;
    if (!offlineSync.canReachServer()) return;
    if (worldPortal.activeWorldMeta?.isPrivate && !worldPortal.getToken()) return;
    this._beatInFlight = true;
    this._lastBeatAt = Date.now();
    const profile = this.getProfileFn();
    try {
      const resp = await this._worldPost('/api/world/heartbeat', {
        playerId: this.playerId,
        autoAcceptIncoming: this.getAutoAcceptIncoming(),
        ...profile
      });
      if (!resp.ok) return;
      const data = await resp.json();
      if (!data.ok) return;
      this.snapshot = {
        online: data.online || [],
        onlineCount: data.onlineCount || 1,
        knownPlayers: data.knownPlayers || [],
        incoming: data.incoming || [],
        outgoing: data.outgoing || [],
        incomingDates: data.incomingDates || [],
        outgoingDates: data.outgoingDates || [],
        recentDates: data.recentDates || [],
        blocked: data.blocked || [],
        ventures: data.ventures || [],
        chronicle: data.chronicle || [],
        worldRevision: data.worldRevision || 0,
        globalOnline: data.globalOnline || [],
        globalOnlineCount: data.globalOnlineCount || data.onlineCount || 1,
        globalKnown: data.globalKnown || [],
        dmByPeer: data.dmByPeer || {},
        dmUnreadTotal: data.dmUnreadTotal || 0,
        incomingSessions: data.incomingSessions || [],
        outgoingSessions: data.outgoingSessions || [],
        activeCoopMg: data.activeCoopMg || null,
        party: data.party || null,
        partyIncoming: data.partyIncoming || [],
        partyOutgoing: data.partyOutgoing || [],
        leaderboards: data.leaderboards || this.snapshot.leaderboards || { byGame: {}, overall: [], rankByPlayer: {}, totalPlayers: 0 }
      };
      if (Array.isArray(data.dateResults) && data.dateResults.length && this.onDateResult) {
        data.dateResults.forEach((dr) => this.onDateResult(dr));
      }
      if (Array.isArray(data.notifications) && data.notifications.length && this.onNotification) {
        data.notifications.forEach((n) => this.onNotification(n));
      }
      if (Array.isArray(data.globalNotifications) && data.globalNotifications.length && this.onGlobalNotification) {
        data.globalNotifications.forEach((gn) => this.onGlobalNotification(gn));
      }
      if (this.onUpdate) this.onUpdate(this.snapshot);
    } catch {} finally {
      this._beatInFlight = false;
    }
  }

  async sendInteraction({ toId, kind, message = '', fromName = '', ventureId = '' }) {
    const resp = await this._worldPost('/api/world/interact', {
      fromId: this.playerId,
      fromName,
      toId,
      kind,
      ventureId,
      message
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not send invite.' };
    await this.beat();
    return data;
  }

  async respond(interactionId, decision) {
    const resp = await this._worldPost('/api/world/respond', {
      playerId: this.playerId,
      interactionId,
      decision
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not respond.' };
    await this.beat();
    return data;
  }

  async setBlock(targetId, targetName, action = 'block') {
    const resp = await this._worldPost('/api/world/block', {
      playerId: this.playerId,
      targetId,
      targetName,
      action
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not update block list.' };
    await this.beat();
    return data;
  }

  async postStory(name, text) {
    const resp = await this._worldPost('/api/world/story', {
      playerId: this.playerId,
      name,
      text
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not post story line.' };
    await this.beat();
    return data;
  }

  async createVenture({ playerName, name, type, policy }) {
    const resp = await this._worldPost('/api/world/venture/create', {
      playerId: this.playerId,
      playerName,
      name,
      type,
      policy
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not create venture.' };
    await this.beat();
    return data;
  }

  async updateVentureMember({ playerName, ventureId, action }) {
    const resp = await this._worldPost('/api/world/venture/member', {
      playerId: this.playerId,
      playerName,
      ventureId,
      action
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not update membership.' };
    await this.beat();
    return data;
  }

  async runVentureShow({ playerName, ventureId }) {
    const resp = await this._worldPost('/api/world/venture/run', {
      playerId: this.playerId,
      playerName,
      ventureId
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not run venture show.' };
    await this.beat();
    return data;
  }

  async sendPlayerDate({ toId, fromName, venue, tone, message = '' }) {
    const resp = await this._worldPost('/api/world/date/send', {
      fromId: this.playerId,
      fromName,
      toId,
      venue,
      tone,
      message
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not send date invite.' };
    await this.beat();
    return data;
  }

  async reactPlayerDate({ dateId, decision, replyText = '' }) {
    const resp = await this._worldPost('/api/world/date/react', {
      playerId: this.playerId,
      dateId,
      decision,
      replyText
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not respond to date.' };
    await this.beat();
    return data;
  }

  async sendPlayerDm({ toId, fromName, text, deviceLabel = '' }) {
    const resp = await this._worldPost('/api/social/dm/send', {
      fromId: this.playerId,
      fromName,
      toId,
      text,
      deviceLabel
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not send message.' };
    await this.beat();
    return data;
  }

  async markDmRead(peerId) {
    if (!peerId || !offlineSync.canReachServer()) return;
    try {
      await this._worldPost('/api/social/dm/read', {
        playerId: this.playerId,
        peerId
      });
    } catch {}
  }

  async sendSessionInvite({ toId, toName = '', fromName, mode = 'world_session', message = '', deviceType = 'desktop', deviceLabel = '🖥️ PC' }) {
    const resp = await this._worldPost('/api/social/session/invite', {
      fromId: this.playerId,
      fromName,
      toId,
      toName,
      mode,
      message,
      deviceType,
      deviceLabel
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not send session invite.' };
    await this.beat();
    return data;
  }

  async respondSessionInvite({ inviteId, decision, playerName = '', deviceLabel = '🖥️ PC' }) {
    const resp = await this._worldPost('/api/social/session/respond', {
      playerId: this.playerId,
      playerName,
      inviteId,
      decision,
      deviceLabel
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not respond to session invite.' };
    await this.beat();
    return data;
  }

  async sendPartyInvite({ toId, toName = '', fromName = '', kind = 'invite', localPlayers = 1, deviceLabel = '🖥️ PC' }) {
    const resp = await this._worldPost('/api/party/invite', {
      fromId: this.playerId,
      fromName: fromName || this.getDisplayName('Player'),
      toId,
      toName,
      kind,
      localPlayers: Math.max(1, Math.min(2, Number(localPlayers) || 1)),
      deviceLabel
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not send party invite.' };
    await this.beat();
    return data;
  }

  async respondPartyInvite({ inviteId, decision, playerName = '', localPlayers = 1, deviceLabel = '🖥️ PC' }) {
    const resp = await this._worldPost('/api/party/respond', {
      playerId: this.playerId,
      playerName: playerName || this.getDisplayName('Player'),
      inviteId,
      decision,
      localPlayers: Math.max(1, Math.min(2, Number(localPlayers) || 1)),
      deviceLabel
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not respond to party invite.' };
    await this.beat();
    return data;
  }

  async setPartyLocalPlayers(localPlayers = 1) {
    const clamped = Math.max(1, Math.min(2, Number(localPlayers) || 1));
    const resp = await this._worldPost('/api/party/set_local', {
      playerId: this.playerId,
      localPlayers: clamped
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not update local player count.' };
    await this.beat();
    return data;
  }

  async launchPartyGame({ gameId, gameTitle = '', charId = '', playerName = '' }) {
    if (!this.snapshot?.party) return { ok: true, party: null };
    const resp = await this._worldPost('/api/party/launch', {
      playerId: this.playerId,
      playerName: playerName || this.getDisplayName('Player'),
      gameId,
      gameTitle: gameTitle || gameId,
      charId
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not sync party game launch.' };
    await this.beat();
    return data;
  }

  async leaveParty() {
    const resp = await this._worldPost('/api/party/leave', {
      playerId: this.playerId
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not leave party.' };
    await this.beat();
    return data;
  }
}

export const worldPresence = new WorldPresenceClient();
