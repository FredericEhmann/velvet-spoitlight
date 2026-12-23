// Velvet & Spotlight — Multi-World Universe Portal Client
// Lets players browse & dive into any open world, unlock password-protected worlds,
// or create their own public or password-protected world anytime!

const ACTIVE_WORLD_KEY = 'velvet_active_world_id';
const WORLD_TOKENS_KEY = 'velvet_world_tokens_v1';
const CACHED_WORLDS_KEY = 'velvet_cached_worlds_v1';

class WorldPortalClient {
  constructor() {
    this.tokens = this._loadTokens();
    this.activeWorldId = this._initWorldId();
    this.worlds = this._loadCachedWorlds();
    const cachedCur = this.worlds.find((w) => w.id === this.activeWorldId);
    this.activeWorldMeta = cachedCur || {
      id: this.activeWorldId,
      name: this.activeWorldId === 'main' ? 'Velvet Main Universe' : this.activeWorldId,
      icon: '🌍',
      isPrivate: false
    };
  }

  _loadCachedWorlds() {
    try {
      const raw = localStorage.getItem(CACHED_WORLDS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {}
    return [
      {
        id: 'main',
        name: 'Velvet Main Universe',
        icon: '🌟',
        tagline: 'Open flagship world — playable online & offline!',
        creatorName: 'Velvet Studio',
        isPrivate: false,
        hasAccess: true,
        onlineCount: 1,
        knownCount: 1,
        venturesCount: 0,
        week: 1
      }
    ];
  }

  _saveCachedWorlds() {
    try {
      localStorage.setItem(CACHED_WORLDS_KEY, JSON.stringify(this.worlds));
    } catch {}
  }

  _initWorldId() {
    try {
      const qsWorld = new URLSearchParams(window.location.search).get('world');
      if (qsWorld && /^[a-zA-Z0-9_-]{2,48}$/.test(qsWorld)) {
        localStorage.setItem(ACTIVE_WORLD_KEY, qsWorld);
        return qsWorld;
      }
      return localStorage.getItem(ACTIVE_WORLD_KEY) || 'main';
    } catch {
      return 'main';
    }
  }

  _loadTokens() {
    try {
      const raw = localStorage.getItem(WORLD_TOKENS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  _saveTokens() {
    try {
      localStorage.setItem(WORLD_TOKENS_KEY, JSON.stringify(this.tokens));
    } catch {}
  }

  getActiveWorldId() {
    return this.activeWorldId || 'main';
  }

  getToken(worldId = null) {
    const wid = worldId || this.getActiveWorldId();
    return this.tokens[wid] || '';
  }

  setToken(worldId, token) {
    if (!worldId) return;
    if (token) this.tokens[worldId] = token;
    else delete this.tokens[worldId];
    this._saveTokens();
  }

  forgetSavedPasswords() {
    this.tokens = {};
    this._saveTokens();
  }

  setActiveWorld(worldId, meta = null) {
    const wid = String(worldId || 'main').trim() || 'main';
    this.activeWorldId = wid;
    try {
      localStorage.setItem(ACTIVE_WORLD_KEY, wid);
    } catch {}
    if (meta) {
      this.activeWorldMeta = meta;
    } else {
      const found = this.worlds.find((w) => w.id === wid);
      if (found) this.activeWorldMeta = found;
    }
  }

  getAuthHeaders(worldId = null) {
    const wid = worldId || this.getActiveWorldId();
    const tok = this.getToken(wid);
    const headers = { 'X-World-Id': wid };
    if (tok) headers['X-World-Token'] = tok;
    return headers;
  }

  async fetchWorlds() {
    try {
      const resp = await fetch('/api/worlds', {
        headers: this.getAuthHeaders()
      });
      if (!resp.ok) return this.worlds;
      const data = await resp.json();
      if (data.ok && Array.isArray(data.worlds)) {
        this.worlds = data.worlds.map((w) => ({
          ...w,
          hasAccess: !w.isPrivate || Boolean(this.getToken(w.id))
        }));
        this._saveCachedWorlds();
        const cur = this.worlds.find((w) => w.id === this.activeWorldId);
        if (cur) this.activeWorldMeta = cur;
      }
    } catch {}
    return this.worlds;
  }

  async createWorld({
    name,
    tagline = '',
    icon = '',
    isPrivate = false,
    password = '',
    creatorName = 'Founder',
    moderationPolicy = 'balanced_coop',
    defaultStarterVariant = 'balanced_default',
    initialBlockedPlayers = [],
    disallowedGuestTypes = null
  }) {
    const resp = await fetch('/api/worlds/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        tagline,
        icon,
        isPrivate,
        password,
        creatorName,
        moderationPolicy,
        defaultStarterVariant,
        initialBlockedPlayers,
        ...(Array.isArray(disallowedGuestTypes) ? { disallowedGuestTypes } : {})
      })
    });
    const data = await resp.json().catch(() => ({ error: 'Network error' }));
    if (!resp.ok) return { error: data.error || 'Could not create world.' };
    if (data.world?.id && data.worldToken) {
      this.setToken(data.world.id, data.worldToken);
    }
    await this.fetchWorlds();
    return data;
  }

  async joinWorld(worldId, password = '') {
    try {
      const resp = await fetch('/api/worlds/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          worldId,
          password,
          worldToken: this.getToken(worldId)
        })
      });
      const data = await resp.json().catch(() => ({ error: 'Network error' }));
      if (!resp.ok) {
        if (resp.status === 403 && !password && this.getToken(worldId)) {
          this.setToken(worldId, '');
        }
        return { error: data.error || 'Could not enter world.', locked: Boolean(data.locked) };
      }
      if (data.world?.id && data.worldToken) {
        this.setToken(data.world.id, data.worldToken);
      }
      await this.fetchWorlds();
      return data;
    } catch {
      // Offline fallback: allow switching into any locally cached open or already-unlocked world!
      const cached = this.worlds.find((w) => w.id === worldId);
      if (cached && (!cached.isPrivate || Boolean(this.getToken(worldId)))) {
        return { ok: true, world: cached, offline: true };
      }
      return { error: '✈️ Offline — connect to the Velvet server to unlock a new password-protected world.' };
    }
  }
}

export const worldPortal = new WorldPortalClient();
