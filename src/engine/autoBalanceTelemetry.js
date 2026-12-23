// Velvet & Spotlight — 📊⚖️ VERSIONED TELEMETRY & ULTRA-SLOW AUTO-REBALANCING ENGINE
// Tracks granular per-version statistics for Slay the Spire & Hearthstone 2v2:
//   • Slay the Spire: Cards (Base vs Upgraded+ vs Enchanted × Balance Rev), Relics (×1 vs ×2+ × Rev),
//     Enemies (Act × Role × Trial × Rev), Potions (Rev), Hero Classes (Solo/Co-Op/Mirror × Rev)
//   • Hearthstone 2v2: Cards (Player vs Enemy × Rev), Hero Powers (Player vs Enemy × Rev),
//     Hero Classes (Player vs Enemy MMR Tier × Rev), Opponents (Hero × MMR Tier × Rev), Tokens (Rev)
//
// CORE GUARANTEES:
//   1. IMMUTABLE MID-RUN / MID-MATCH: Every new Spire run and Hearthstone match freezes an
//      independent `balanceSnapshot` at start time. Live auto-rebalance adjustments NEVER mutate
//      an in-progress run or match — they ONLY take effect on newly started runs/matches!
//   2. ULTRA-SLOW, HIGH-CONFIDENCE CHANGES: Requires high minimum sample sizes on the CURRENT
//      version, Bayesian winrate smoothing against each game's rolling baseline, a deadzone around
//      average performance, slow fractional drift accumulation (requiring many consistent games),
//      per-entity post-patch cooldowns, strict global per-game patch caps (max 2 micro-tweaks),
//      and tiny single-step stat deltas safely clamped within sane bounds.
//   3. VERSION DIFFERENTIATION: Every entity variant (Base vs +, Act/Elite/Boss, MMR tier, etc.)
//      AND every balance revision (v0, v1, v2...) has its own separate stats bucket so pre-patch
//      and post-patch performance are never mixed!

const STORAGE_KEY = 'velvet_auto_balance_telemetry_v1';
const SCHEMA_VERSION = 1;

// Safe clamp limits & ultra-slow balance tuning constants
export const BALANCE_PACE_PRESETS = {
  glacial:    { id: 'glacial',    label: '🧊 Glacial (0.5×)',       mult: 0.5, minSampleMult: 1.35 },
  ultra_slow: { id: 'ultra_slow', label: '🐢 Ultra-Slow (1× Default)', mult: 1.0, minSampleMult: 1.0 },
  slow:       { id: 'slow',       label: '🚶 Gentle Slow (1.5×)',    mult: 1.5, minSampleMult: 0.85 }
};

const SPIRE_MIN_SAMPLES = {
  card: 14,
  relic: 12,
  enemy: 10,
  potion: 12
};

const HS_MIN_SAMPLES = {
  card: 12,
  hero_power: 20
};

const SPIRE_COOLDOWN_RUNS = 10;
const HS_COOLDOWN_MATCHES = 12;
const MAX_PATCHES_PER_CYCLE = 2; // Never churn the meta — at most 2 tiny nudges per completed run/match!
const BAYES_PRIOR_K = 10;        // Strong Bayesian smoothing prevents small-sample overreactions

function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return Array.isArray(obj) ? [...obj] : { ...obj };
  }
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export function getMmrTierKey(mmr = 1000) {
  const m = Number(mmr) || 1000;
  if (m < 900) return 'bronze';
  if (m < 1050) return 'silver';
  if (m < 1200) return 'gold';
  if (m < 1380) return 'platinum';
  if (m < 1580) return 'diamond';
  return 'legend';
}

function createEmptyGameStore(gameId) {
  return {
    gameId,
    completedGames: 0,
    wins: 0,
    losses: 0,
    patchVersion: 0,
    // Versioned statistics buckets keyed by `${category}:${entityId}@${variant}@v${rev}`
    stats: {},
    // Current live balance state keyed by `${category}:${entityId}` (or `${category}:${entityId}@${subVariant}`)
    // Each entry: { rev, drift, cooldownUntilGame, lastPatchedAt, deltas: {...}, lastReason }
    balance: {},
    // Chronological audit trail of every micro-adjustment
    patchLog: []
  };
}

function createDefaultStore() {
  return {
    schemaVersion: SCHEMA_VERSION,
    settings: {
      enabled: true,
      pace: 'ultra_slow'
    },
    spire: createEmptyGameStore('spire'),
    hearthstone: createEmptyGameStore('hearthstone'),
    updatedAt: Date.now()
  };
}

let _memStore = null;

export function loadBalanceStore() {
  if (_memStore) return _memStore;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const def = createDefaultStore();
          _memStore = {
            schemaVersion: SCHEMA_VERSION,
            settings: { ...def.settings, ...(parsed.settings || {}) },
            spire: { ...def.spire, ...(parsed.spire || {}), stats: parsed.spire?.stats || {}, balance: parsed.spire?.balance || {}, patchLog: Array.isArray(parsed.spire?.patchLog) ? parsed.spire.patchLog : [] },
            hearthstone: { ...def.hearthstone, ...(parsed.hearthstone || {}), stats: parsed.hearthstone?.stats || {}, balance: parsed.hearthstone?.balance || {}, patchLog: Array.isArray(parsed.hearthstone?.patchLog) ? parsed.hearthstone.patchLog : [] },
            updatedAt: parsed.updatedAt || Date.now()
          };
          return _memStore;
        }
      }
    }
  } catch {}
  _memStore = createDefaultStore();
  return _memStore;
}

export function saveBalanceStore(store = _memStore) {
  if (!store) return;
  store.updatedAt = Date.now();
  _memStore = store;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    }
  } catch {}
}

export function getAutoBalanceSettings() {
  return { ...loadBalanceStore().settings };
}

export function updateAutoBalanceSettings(patch = {}) {
  const store = loadBalanceStore();
  if (typeof patch.enabled === 'boolean') store.settings.enabled = patch.enabled;
  if (patch.pace && BALANCE_PACE_PRESETS[patch.pace]) store.settings.pace = patch.pace;
  saveBalanceStore(store);
  return { ...store.settings };
}

export function resetAutoBalanceOverrides(gameId = 'all', { clearStats = false } = {}) {
  const store = loadBalanceStore();
  const targets = gameId === 'all' ? ['spire', 'hearthstone'] : [gameId].filter((g) => store[g]);
  targets.forEach((gid) => {
    const gs = store[gid];
    gs.balance = {};
    gs.patchVersion = (gs.patchVersion || 0) + 1;
    gs.patchLog.unshift({
      id: `reset_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      at: Date.now(),
      patchVersion: gs.patchVersion,
      gameId: gid,
      category: 'system',
      entityId: 'all',
      name: 'Manual Reset to Vanilla Baseline',
      variant: 'all',
      fromRev: 0,
      toRev: 0,
      direction: 'reset',
      diffText: clearStats ? 'Reset balance overrides & telemetry stats (applies on next new run/match)' : 'Reset balance overrides to vanilla stats (stats preserved · applies on next new run/match)',
      reason: 'User triggered manual reset in Balance Lab'
    });
    if (gs.patchLog.length > 120) gs.patchLog.length = 120;
    if (clearStats) {
      gs.stats = {};
      gs.completedGames = 0;
      gs.wins = 0;
      gs.losses = 0;
    }
  });
  saveBalanceStore(store);
  return store;
}

// =========================================================================
// 1. HELPER: STATS BUCKET MANAGEMENT (DIFFERENTIATED BY VARIANT & VERSION!)
// =========================================================================
function buildBucketKey(category, entityId, variant, rev) {
  return `${category}:${entityId}@${variant || 'std'}@v${Number(rev) || 0}`;
}

function ensureStatBucket(gameStore, {
  category,
  entityId,
  name = '',
  icon = '',
  variant = 'std',
  variantLabel = '',
  rev = 0,
  statFingerprint = '',
  heroClassId = '',
  extraMeta = null
}) {
  const key = buildBucketKey(category, entityId, variant, rev);
  let b = gameStore.stats[key];
  if (!b) {
    b = {
      key,
      category,
      entityId,
      name: name || entityId,
      icon: icon || '',
      variant: variant || 'std',
      variantLabel: variantLabel || variant || 'Standard',
      rev: Number(rev) || 0,
      statFingerprint: statFingerprint || '',
      heroClassId: heroClassId || '',
      extraMeta: extraMeta ? deepClone(extraMeta) : null,
      // Usage counters
      offered: 0,
      picked: 0,
      gamesInDeck: 0,
      drawn: 0,
      played: 0,
      unplayedDraws: 0,
      encounters: 0,
      // Performance counters
      wins: 0,
      losses: 0,
      playedWins: 0,
      playedLosses: 0,
      combatWins: 0,
      combatLosses: 0,
      // Numeric impact totals
      totalDmg: 0,
      totalBlock: 0,
      totalHeal: 0,
      totalPartyHpLost: 0,
      totalFloors: 0,
      totalTurns: 0,
      firstSeenAt: Date.now(),
      lastSeenAt: Date.now()
    };
    gameStore.stats[key] = b;
  } else {
    if (name) b.name = name;
    if (icon) b.icon = icon;
    if (variantLabel) b.variantLabel = variantLabel;
    if (statFingerprint) b.statFingerprint = statFingerprint;
    if (heroClassId && !b.heroClassId) b.heroClassId = heroClassId;
    b.lastSeenAt = Date.now();
  }
  return b;
}

function getBalanceEntry(gameStore, balKey) {
  return gameStore?.balance?.[balKey] || null;
}

function ensureBalanceEntry(gameStore, balKey) {
  if (!gameStore.balance[balKey]) {
    gameStore.balance[balKey] = {
      rev: 0,
      drift: 0,
      cooldownUntilGame: 0,
      lastPatchedAt: 0,
      deltas: {},
      lastReason: ''
    };
  }
  return gameStore.balance[balKey];
}

// =========================================================================
// 2. IMMUTABLE SNAPSHOTS (FROZEN AT NEW RUN / NEW MATCH START ONLY!)
// =========================================================================
export function createSpireBalanceSnapshot() {
  const store = loadBalanceStore();
  const gs = store.spire;
  const snap = {
    gameId: 'spire',
    patchVersion: gs.patchVersion || 0,
    frozenAt: Date.now(),
    enabled: Boolean(store.settings.enabled),
    cards: {},   // key: `${cardId}` -> { base: { rev, deltas }, upg: { rev, deltas } }
    relics: {},  // key: `${relicId}` -> { rev, deltas }
    enemies: {}, // key: `${enemyId}@${variant}` -> { rev, deltas }
    potions: {}  // key: `${potId}` -> { rev, deltas }
  };

  if (!store.settings.enabled) return snap;

  Object.entries(gs.balance || {}).forEach(([balKey, entry]) => {
    if (!entry || !entry.deltas || Object.keys(entry.deltas).length === 0) return;
    if (balKey.startsWith('card:')) {
      // Format: `card:${cardId}@base` or `card:${cardId}@upg`
      const rest = balKey.slice(5);
      const [cid, subVar = 'base'] = rest.split('@');
      if (!snap.cards[cid]) snap.cards[cid] = {};
      snap.cards[cid][subVar] = { rev: entry.rev || 0, deltas: deepClone(entry.deltas) };
    } else if (balKey.startsWith('relic:')) {
      const rid = balKey.slice(6).split('@')[0];
      snap.relics[rid] = { rev: entry.rev || 0, deltas: deepClone(entry.deltas) };
    } else if (balKey.startsWith('enemy:')) {
      const rest = balKey.slice(6);
      snap.enemies[rest] = { rev: entry.rev || 0, deltas: deepClone(entry.deltas) };
    } else if (balKey.startsWith('potion:')) {
      const pid = balKey.slice(7).split('@')[0];
      snap.potions[pid] = { rev: entry.rev || 0, deltas: deepClone(entry.deltas) };
    }
  });

  return snap;
}

export function createHearthstoneBalanceSnapshot() {
  const store = loadBalanceStore();
  const gs = store.hearthstone;
  const snap = {
    gameId: 'hearthstone',
    patchVersion: gs.patchVersion || 0,
    frozenAt: Date.now(),
    enabled: Boolean(store.settings.enabled),
    cards: {},      // key: `${cardId}` -> { rev, deltas }
    heroPowers: {}  // key: `${heroId}` -> { rev, deltas }
  };

  if (!store.settings.enabled) return snap;

  Object.entries(gs.balance || {}).forEach(([balKey, entry]) => {
    if (!entry || !entry.deltas || Object.keys(entry.deltas).length === 0) return;
    if (balKey.startsWith('card:')) {
      const cid = balKey.slice(5).split('@')[0];
      snap.cards[cid] = { rev: entry.rev || 0, deltas: deepClone(entry.deltas) };
    } else if (balKey.startsWith('hero_power:')) {
      const hid = balKey.slice(11).split('@')[0];
      snap.heroPowers[hid] = { rev: entry.rev || 0, deltas: deepClone(entry.deltas) };
    }
  });

  return snap;
}

// =========================================================================
// 3. SPIRE FROZEN-SNAPSHOT STAT APPLICATION HELPERS
// =========================================================================
export function formatSpireCardFingerprint(def, upgraded = false) {
  if (!def) return '';
  const parts = [`${def.cost ?? 0}⚡`];
  const dmg = upgraded && def.upgDmg ? def.upgDmg : def.dmg || 0;
  const blk = upgraded && def.upgBlock ? def.upgBlock : def.block || 0;
  const heal = upgraded && def.upgHeal ? def.upgHeal : def.heal || 0;
  const psn = upgraded && def.upgPoison ? def.upgPoison : def.poison || 0;
  const str = upgraded && def.upgStrength ? def.upgStrength : def.strength || 0;
  const vuln = upgraded && def.upgVuln ? def.upgVuln : def.vuln || 0;
  const draw = upgraded && def.upgDraw ? def.upgDraw : def.draw || 0;
  if (dmg) parts.push(`${dmg} DMG`);
  if (blk) parts.push(`${blk} BLK`);
  if (heal) parts.push(`${heal} HP`);
  if (psn) parts.push(`${psn} PSN`);
  if (str) parts.push(`+${str} STR`);
  if (vuln) parts.push(`${vuln} VULN`);
  if (draw) parts.push(`+${draw} DRAW`);
  return parts.join(' · ');
}

export function applySpireCardSnapshot(baseDef, snapshot = null) {
  if (!baseDef) return baseDef;
  const cardRec = snapshot?.cards?.[baseDef.id];
  if (!cardRec) return baseDef;
  const baseOv = cardRec.base;
  const upgOv = cardRec.upg;
  if (!baseOv && !upgOv) return baseDef;

  const out = { ...baseDef };
  const notes = [];
  const baseD = baseOv?.deltas || {};
  const upgD = upgOv?.deltas || {};

  if (baseD.dmg && out.dmg) {
    out.dmg = Math.max(1, out.dmg + baseD.dmg);
    notes.push(`${baseD.dmg > 0 ? '+' : ''}${baseD.dmg} DMG`);
  }
  if (baseD.block && out.block) {
    out.block = Math.max(1, out.block + baseD.block);
    notes.push(`${baseD.block > 0 ? '+' : ''}${baseD.block} BLK`);
  }
  if (baseD.heal && out.heal) {
    out.heal = Math.max(1, out.heal + baseD.heal);
    notes.push(`${baseD.heal > 0 ? '+' : ''}${baseD.heal} HP`);
  }
  if (baseD.poison && out.poison) {
    out.poison = Math.max(1, out.poison + baseD.poison);
    notes.push(`${baseD.poison > 0 ? '+' : ''}${baseD.poison} PSN`);
  }
  if (baseD.cost && typeof out.cost === 'number') {
    out.cost = Math.max(0, Math.min(5, out.cost + baseD.cost));
    notes.push(`${baseD.cost > 0 ? '+' : ''}${baseD.cost}⚡`);
  }

  // Upgraded (+) version can tune independently (or inherit base delta if upg wasn't tuned separately!)
  const effUpgDmgD = typeof upgD.dmg === 'number' ? upgD.dmg : (baseD.dmg || 0);
  const effUpgBlkD = typeof upgD.block === 'number' ? upgD.block : (baseD.block || 0);
  const effUpgHealD = typeof upgD.heal === 'number' ? upgD.heal : (baseD.heal || 0);
  const effUpgPsnD = typeof upgD.poison === 'number' ? upgD.poison : (baseD.poison || 0);
  if (effUpgDmgD && out.upgDmg) out.upgDmg = Math.max(out.dmg || 1, out.upgDmg + effUpgDmgD);
  if (effUpgBlkD && out.upgBlock) out.upgBlock = Math.max(out.block || 1, out.upgBlock + effUpgBlkD);
  if (effUpgHealD && out.upgHeal) out.upgHeal = Math.max(out.heal || 1, out.upgHeal + effUpgHealD);
  if (effUpgPsnD && out.upgPoison) out.upgPoison = Math.max(out.poison || 1, out.upgPoison + effUpgPsnD);

  const upgNotes = [];
  if (upgD.dmg) upgNotes.push(`${upgD.dmg > 0 ? '+' : ''}${upgD.dmg} DMG`);
  if (upgD.block) upgNotes.push(`${upgD.block > 0 ? '+' : ''}${upgD.block} BLK`);
  if (upgD.heal) upgNotes.push(`${upgD.heal > 0 ? '+' : ''}${upgD.heal} HP`);
  if (upgD.poison) upgNotes.push(`${upgD.poison > 0 ? '+' : ''}${upgD.poison} PSN`);

  out._balanceRevBase = baseOv?.rev || 0;
  out._balanceRevUpg = upgOv?.rev || 0;
  out._balanceNotesBase = notes.join(', ');
  out._balanceNotesUpg = upgNotes.join(', ') || notes.join(', ');
  return out;
}

export function getSpireRelicPotencyMult(relicId, snapshot = null) {
  const ov = snapshot?.relics?.[relicId];
  const mult = Number(ov?.deltas?.potencyMult);
  if (!Number.isFinite(mult) || mult <= 0) return 1.0;
  return clamp(mult, 0.70, 1.40);
}

export function scaleSpireRelicVal(relicId, baseVal, snapshot = null) {
  const mult = getSpireRelicPotencyMult(relicId, snapshot);
  if (mult === 1.0) return baseVal;
  return Math.max(1, Math.round(baseVal * mult));
}

export function getSpireRelicRev(relicId, snapshot = null) {
  return snapshot?.relics?.[relicId]?.rev || 0;
}

export function getSpireEnemyVariantKey(act = 1, role = 'normal', trialId = 'normal') {
  const tier = trialId === 'grandmaster' ? 'gm' : trialId === 'pro' ? 'pro' : 'std';
  return `act${act || 1}_${role || 'normal'}_${tier}`;
}

export function getSpireEnemyBalanceMults(enemyId, variantKey, snapshot = null) {
  const ov = snapshot?.enemies?.[`${enemyId}@${variantKey}`];
  if (!ov?.deltas) return { hpMult: 1.0, dmgMult: 1.0, rev: 0, note: '' };
  const hpMult = clamp(Number(ov.deltas.hpMult) || 1.0, 0.76, 1.32);
  const dmgMult = clamp(Number(ov.deltas.dmgMult) || 1.0, 0.76, 1.32);
  const bits = [];
  if (Math.abs(hpMult - 1) >= 0.01) bits.push(`${hpMult > 1 ? '+' : ''}${Math.round((hpMult - 1) * 100)}% HP`);
  if (Math.abs(dmgMult - 1) >= 0.01) bits.push(`${dmgMult > 1 ? '+' : ''}${Math.round((dmgMult - 1) * 100)}% ATK`);
  return { hpMult, dmgMult, rev: ov.rev || 0, note: bits.join(', ') };
}

export function getSpirePotionPowerDelta(potId, snapshot = null) {
  const ov = snapshot?.potions?.[potId];
  if (!ov?.deltas) return { delta: 0, rev: 0 };
  return { delta: Number(ov.deltas.powerDelta) || 0, rev: ov.rev || 0 };
}

// =========================================================================
// 4. HEARTHSTONE 2v2 FROZEN-SNAPSHOT STAT APPLICATION HELPERS
// =========================================================================
export function formatHsCardFingerprint(card) {
  if (!card) return '';
  const parts = [`${card.cost ?? 0}💎`];
  if (card.kind === 'minion') {
    parts.push(`${card.atk ?? 0}/${card.hp ?? 1}`);
  } else {
    const fx = card.fx || {};
    if (fx.dmg) parts.push(`${fx.dmg} DMG`);
    if (fx.aoeEnemy) parts.push(`${fx.aoeEnemy} AoE`);
    if (fx.healTeam) parts.push(`+${fx.healTeam} HP`);
    if (fx.armor) parts.push(`+${fx.armor} ARM`);
    if (fx.buffAtk || fx.buffHp) parts.push(`+${fx.buffAtk || 0}/+${fx.buffHp || 0}`);
    if (fx.buffAllAtk || fx.buffAllHp) parts.push(`ALL +${fx.buffAllAtk || 0}/+${fx.buffAllHp || 0}`);
    if (fx.draw) parts.push(`DRAW ${fx.draw}`);
    if (fx.rampMana) parts.push(`+${fx.rampMana} MAX`);
  }
  return parts.join(' · ');
}

export function formatHsHeroPowerFingerprint(hp) {
  if (!hp) return '';
  const parts = [`${hp.cost ?? 2}💎`];
  if (hp.dmg) parts.push(`${hp.dmg} DMG`);
  if (hp.minionDmg) parts.push(`${hp.minionDmg}/${hp.faceDmg || 2} DMG`);
  if (hp.aoeDmg) parts.push(`${hp.aoeDmg} AoE`);
  if (hp.heal) parts.push(`+${hp.heal} HP`);
  if (hp.armor) parts.push(`+${hp.armor} ARM`);
  if (hp.buffAtk || hp.buffHp) parts.push(`+${hp.buffAtk || 0}/+${hp.buffHp || 0}`);
  if (hp.token) parts.push(`${hp.token.atk}/${hp.token.hp} Token`);
  return parts.join(' · ');
}

export function applyHsCardSnapshot(template, snapshot = null) {
  if (!template) return template;
  const ov = snapshot?.cards?.[template.id];
  if (!ov?.deltas || Object.keys(ov.deltas).length === 0) {
    return { ...template, _balanceRev: 0, _balanceNote: '' };
  }
  const d = ov.deltas;
  const out = deepClone(template);
  const notes = [];

  if (typeof d.cost === 'number' && d.cost !== 0 && typeof out.cost === 'number') {
    out.cost = clamp(out.cost + d.cost, 0, 12);
    notes.push(`${d.cost > 0 ? '+' : ''}${d.cost}💎`);
  }

  if (out.kind === 'minion') {
    if (typeof d.atk === 'number' && d.atk !== 0) {
      out.atk = Math.max(0, (out.atk || 0) + d.atk);
      notes.push(`${d.atk > 0 ? '+' : ''}${d.atk} ATK`);
    }
    if (typeof d.hp === 'number' && d.hp !== 0) {
      out.hp = Math.max(1, (out.hp || 1) + d.hp);
      notes.push(`${d.hp > 0 ? '+' : ''}${d.hp} HP`);
    }
  } else if (out.fx && typeof d.power === 'number' && d.power !== 0) {
    const fx = out.fx;
    const p = d.power;
    if (typeof fx.dmg === 'number') {
      fx.dmg = Math.max(1, fx.dmg + p);
      notes.push(`${p > 0 ? '+' : ''}${p} DMG`);
    } else if (typeof fx.aoeEnemy === 'number') {
      fx.aoeEnemy = Math.max(1, fx.aoeEnemy + p);
      notes.push(`${p > 0 ? '+' : ''}${p} AoE`);
    } else if (typeof fx.healTeam === 'number') {
      fx.healTeam = Math.max(1, fx.healTeam + p);
      notes.push(`${p > 0 ? '+' : ''}${p} HP`);
    } else if (typeof fx.armor === 'number') {
      fx.armor = Math.max(1, fx.armor + p);
      notes.push(`${p > 0 ? '+' : ''}${p} ARM`);
    } else if (typeof fx.buffAtk === 'number') {
      fx.buffAtk = Math.max(1, fx.buffAtk + p);
      notes.push(`${p > 0 ? '+' : ''}${p} Buff`);
    } else if (typeof fx.buffAllAtk === 'number') {
      fx.buffAllAtk = Math.max(1, fx.buffAllAtk + p);
      notes.push(`${p > 0 ? '+' : ''}${p} All ATK`);
    } else if (typeof fx.faceDmg === 'number') {
      fx.faceDmg = Math.max(1, fx.faceDmg + p);
      notes.push(`${p > 0 ? '+' : ''}${p} Face`);
    }
  }

  out._balanceRev = ov.rev || 0;
  out._balanceNote = notes.join(', ');
  if (out._balanceNote) {
    out.desc = `${out.desc} [⚖️ v${out._balanceRev}: ${out._balanceNote}]`;
  }
  return out;
}

export function applyHsHeroPowerSnapshot(baseHp, heroId, snapshot = null) {
  if (!baseHp) return baseHp;
  const ov = snapshot?.heroPowers?.[heroId];
  if (!ov?.deltas || Object.keys(ov.deltas).length === 0) {
    return { ...deepClone(baseHp), _balanceRev: 0, _balanceNote: '' };
  }
  const out = deepClone(baseHp);
  const p = Number(ov.deltas.power) || 0;
  const notes = [];
  if (p !== 0) {
    if (out.token && (out.kind === 'summon' || out.kind === 'summon_arm')) {
      out.token.hp = Math.max(1, (out.token.hp || 1) + p);
      notes.push(`Token ${p > 0 ? '+' : ''}${p} HP`);
    } else if (typeof out.dmg === 'number') {
      out.dmg = Math.max(1, out.dmg + p);
      notes.push(`${p > 0 ? '+' : ''}${p} DMG`);
    } else if (typeof out.heal === 'number') {
      out.heal = Math.max(1, out.heal + p);
      notes.push(`${p > 0 ? '+' : ''}${p} HP`);
    } else if (typeof out.armor === 'number') {
      out.armor = Math.max(1, out.armor + p);
      notes.push(`${p > 0 ? '+' : ''}${p} ARM`);
    } else if (typeof out.minionDmg === 'number') {
      out.minionDmg = Math.max(1, out.minionDmg + p);
      notes.push(`${p > 0 ? '+' : ''}${p} Minion DMG`);
    } else if (typeof out.buffAtk === 'number') {
      out.buffAtk = Math.max(1, out.buffAtk + p);
      notes.push(`${p > 0 ? '+' : ''}${p} Buff ATK`);
    }
  }
  out._balanceRev = ov.rev || 0;
  out._balanceNote = notes.join(', ');
  if (out._balanceNote) {
    out.desc = `${out.desc} [⚖️ v${out._balanceRev}: ${out._balanceNote}]`;
  }
  return out;
}

// =========================================================================
// 5. IN-RUN / IN-MATCH TELEMETRY TRACKERS (BUFFER UNTIL RUN/MATCH ENDS!)
// =========================================================================
export function createSpireRunTracker(run) {
  return {
    patchVersion: run?.balanceSnapshot?.patchVersion || 0,
    startedAt: Date.now(),
    cards: {},    // key: `${cardId}@${variant}` -> { cardId, name, icon, variant, variantLabel, rev, fp, offered, picked, drawn, played, unplayedDraws, dmg, block, heal }
    relics: {},   // key: `${relicId}@${variant}` -> { relicId, name, icon, variant, variantLabel, rev, offered, picked, owned }
    enemies: {},  // key: `${enemyId}@${variant}` -> { enemyId, name, icon, variant, variantLabel, rev, fp, encounters, combatWins, combatLosses, hpLost, turns }
    potions: {},  // key: `${potId}@std` -> { potId, name, icon, rev, used }
    heroes: {}    // key: `${heroClassId}@${mode}` -> { heroClassId, name, icon, variant, variantLabel }
  };
}

export function getSpireCardVariantInfo(cardInst, def, snapshot = null) {
  const upg = Boolean(cardInst?.upgraded);
  const ench = cardInst?.enchantment ? String(cardInst.enchantment) : '';
  const baseOrUpg = upg ? 'upg' : 'base';
  const variant = ench ? `${baseOrUpg}_${ench}` : baseOrUpg;
  const variantLabel = `${upg ? 'Upgraded (+)' : 'Base'}${ench ? ` · ${ench}` : ''}`;
  const cardRec = snapshot?.cards?.[def?.id || cardInst?.cardId];
  const rev = upg ? (cardRec?.upg?.rev ?? cardRec?.base?.rev ?? 0) : (cardRec?.base?.rev ?? 0);
  return { baseOrUpg, variant, variantLabel, rev };
}

export function trackSpireCardEvent(run, cardInstOrId, def, eventKind, { dmg = 0, block = 0, heal = 0, upgraded = false, enchantment = null } = {}) {
  if (!run?.telemetry) return;
  const cardId = typeof cardInstOrId === 'string' ? cardInstOrId : cardInstOrId?.cardId || def?.id;
  if (!cardId || !def) return;
  const inst = typeof cardInstOrId === 'object' && cardInstOrId
    ? cardInstOrId
    : { cardId, upgraded: Boolean(upgraded), enchantment: enchantment || null };
  const vi = getSpireCardVariantInfo(inst, def, run.balanceSnapshot);
  const k = `${cardId}@${vi.variant}`;
  let rec = run.telemetry.cards[k];
  if (!rec) {
    rec = {
      cardId,
      name: `${def.name}${inst.upgraded ? '+' : ''}`,
      icon: def.icon || '🃏',
      variant: vi.variant,
      baseOrUpg: vi.baseOrUpg,
      variantLabel: vi.variantLabel,
      rev: vi.rev,
      fp: formatSpireCardFingerprint(def, Boolean(inst.upgraded)),
      offered: 0,
      picked: 0,
      drawn: 0,
      played: 0,
      unplayedDraws: 0,
      dmg: 0,
      block: 0,
      heal: 0
    };
    run.telemetry.cards[k] = rec;
  }
  if (eventKind === 'offered') rec.offered += 1;
  else if (eventKind === 'picked') rec.picked += 1;
  else if (eventKind === 'drawn') rec.drawn += 1;
  else if (eventKind === 'played') {
    rec.played += 1;
    rec.dmg += Math.max(0, Math.round(dmg || 0));
    rec.block += Math.max(0, Math.round(block || 0));
    rec.heal += Math.max(0, Math.round(heal || 0));
  } else if (eventKind === 'unplayed') {
    rec.unplayedDraws += 1;
  }
}

export function trackSpireRelicEvent(run, relicDef, eventKind, stackCount = 1) {
  if (!run?.telemetry || !relicDef?.id) return;
  const variant = stackCount >= 2 ? 'stacked_x2' : 'single_x1';
  const variantLabel = stackCount >= 2 ? 'Stacked (×2+)' : 'Single (×1)';
  const rev = getSpireRelicRev(relicDef.id, run.balanceSnapshot);
  const k = `${relicDef.id}@${variant}`;
  let rec = run.telemetry.relics[k];
  if (!rec) {
    rec = {
      relicId: relicDef.id,
      name: relicDef.name,
      icon: relicDef.icon || '💎',
      variant,
      variantLabel,
      rev,
      fp: `${Math.round(getSpireRelicPotencyMult(relicDef.id, run.balanceSnapshot) * 100)}% Potency`,
      offered: 0,
      picked: 0,
      owned: false
    };
    run.telemetry.relics[k] = rec;
  }
  if (eventKind === 'offered') rec.offered += 1;
  else if (eventKind === 'picked') { rec.picked += 1; rec.owned = true; }
  else if (eventKind === 'owned') rec.owned = true;
}

export function trackSpirePotionEvent(run, potDef, eventKind) {
  if (!run?.telemetry || !potDef?.id) return;
  const { delta, rev } = getSpirePotionPowerDelta(potDef.id, run.balanceSnapshot);
  const k = `${potDef.id}@std`;
  let rec = run.telemetry.potions[k];
  if (!rec) {
    rec = {
      potId: potDef.id,
      name: potDef.name,
      icon: potDef.icon || '🧪',
      variant: 'std',
      variantLabel: 'Standard',
      rev,
      fp: delta ? `${delta > 0 ? '+' : ''}${delta} Tuned` : 'Baseline',
      used: 0
    };
    run.telemetry.potions[k] = rec;
  }
  if (eventKind === 'used') rec.used += 1;
}

export function trackSpireEnemyEncounter(run, foe, { act = 1, nodeType = 'battle', eventKind = 'start', hpLost = 0, turns = 0 } = {}) {
  if (!run?.telemetry || !foe?.id) return;
  const role = foe.isBoss ? 'boss' : foe.isElite ? 'elite' : (nodeType === 'boss' ? 'boss' : nodeType === 'elite' ? 'elite' : 'normal');
  const variant = foe.balanceVariant || getSpireEnemyVariantKey(act, role, run.trialId);
  const tierLbl = run.trialId === 'grandmaster' ? 'Grandmaster' : run.trialId === 'pro' ? 'Pro' : 'Standard';
  const roleLbl = role === 'boss' ? 'Boss' : role === 'elite' ? 'Elite' : 'Normal';
  const variantLabel = `Act ${act} · ${roleLbl} · ${tierLbl}`;
  const rev = Number(foe.balanceRev) || 0;
  const k = `${foe.id}@${variant}`;
  let rec = run.telemetry.enemies[k];
  if (!rec) {
    const cleanName = foe.origTitle || foe.name || foe.id;
    const avgAtk = Array.isArray(foe.intents)
      ? Math.round(foe.intents.reduce((s, it) => s + ((it.val || it.dmg || 0) * (it.hits || 1)), 0) / Math.max(1, foe.intents.length))
      : 0;
    rec = {
      enemyId: foe.id,
      name: cleanName,
      icon: foe.icon || '👹',
      variant,
      variantLabel,
      act,
      role,
      rev,
      fp: `${foe.maxHp || 0} HP · ~${avgAtk} ATK`,
      encounters: 0,
      combatWins: 0,
      combatLosses: 0,
      hpLost: 0,
      turns: 0
    };
    run.telemetry.enemies[k] = rec;
  }
  if (eventKind === 'start') rec.encounters += 1;
  else if (eventKind === 'hit') rec.hpLost += Math.max(0, Math.round(hpLost || 0));
  else if (eventKind === 'win') { rec.combatWins += 1; rec.turns += Math.max(1, Math.round(turns || 1)); }
  else if (eventKind === 'loss') { rec.combatLosses += 1; rec.turns += Math.max(1, Math.round(turns || 1)); }
}

// =========================================================================
// HEARTHSTONE 2v2 IN-MATCH TELEMETRY TRACKER
// =========================================================================
export function createHearthstoneMatchTracker(game) {
  const mmrTier = getMmrTierKey(game?.mmr || 1000);
  return {
    patchVersion: game?.balanceSnapshot?.patchVersion || 0,
    mmrTier,
    startedAt: Date.now(),
    cards: {},      // key: `${cardId}@${side}` (player vs enemy)
    heroPowers: {}, // key: `${heroId}@${side}`
    heroes: {},     // key: `${heroId}@${side}_${mmrTier}`
    enemies: {},    // key: `${heroId}@mmr_${mmrTier}`
    tokens: {}      // key: `${tokenId}@${side}`
  };
}

export function trackHsCardEvent(game, seat, card, eventKind, { dmg = 0, heal = 0 } = {}) {
  if (!game?.telemetry || !card?.id || !seat) return;
  const side = seat.team === 'blue' ? 'player' : 'enemy';
  const variant = side;
  const variantLabel = side === 'player' ? 'Player Team' : 'Enemy Team';
  const rev = Number(card._balanceRev) || 0;
  const k = `${card.id}@${variant}`;
  let rec = game.telemetry.cards[k];
  if (!rec) {
    rec = {
      cardId: card.id,
      name: card.name || card.id,
      icon: card.icon || '🃏',
      variant,
      variantLabel,
      rev,
      fp: formatHsCardFingerprint(card),
      inDeck: false,
      drawn: 0,
      played: 0,
      unplayedDraws: 0,
      dmg: 0,
      heal: 0
    };
    game.telemetry.cards[k] = rec;
  }
  if (eventKind === 'in_deck') rec.inDeck = true;
  else if (eventKind === 'drawn') rec.drawn += 1;
  else if (eventKind === 'played') {
    rec.played += 1;
    rec.dmg += Math.max(0, Math.round(dmg || 0));
    rec.heal += Math.max(0, Math.round(heal || 0));
  } else if (eventKind === 'impact') {
    rec.dmg += Math.max(0, Math.round(dmg || 0));
    rec.heal += Math.max(0, Math.round(heal || 0));
  } else if (eventKind === 'unplayed') {
    rec.unplayedDraws += 1;
  }
}

export function trackHsHeroPowerEvent(game, seat) {
  if (!game?.telemetry || !seat?.heroId || !seat?.heroPower) return;
  const side = seat.team === 'blue' ? 'player' : 'enemy';
  const rev = Number(seat.heroPower._balanceRev) || 0;
  const k = `${seat.heroId}@${side}`;
  let rec = game.telemetry.heroPowers[k];
  if (!rec) {
    rec = {
      heroId: seat.heroId,
      name: `${seat.heroName}: ${seat.heroPower.name}`,
      icon: seat.heroPower.icon || '⚡',
      variant: side,
      variantLabel: side === 'player' ? 'Player Team' : 'Enemy Team',
      rev,
      fp: formatHsHeroPowerFingerprint(seat.heroPower),
      used: 0
    };
    game.telemetry.heroPowers[k] = rec;
  }
  rec.used += 1;
}

export function trackHsTokenSummon(game, teamId, spec) {
  if (!game?.telemetry || !spec?.name) return;
  const side = teamId === 'blue' ? 'player' : 'enemy';
  const tid = String(spec.name).toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const k = `${tid}@${side}`;
  let rec = game.telemetry.tokens[k];
  if (!rec) {
    rec = {
      tokenId: tid,
      name: spec.name,
      icon: spec.icon || '🐾',
      variant: side,
      variantLabel: side === 'player' ? 'Player Summon' : 'Enemy Summon',
      rev: 0,
      fp: `${spec.atk ?? 1}/${spec.hp ?? 1}`,
      played: 0
    };
    game.telemetry.tokens[k] = rec;
  }
  rec.played += 1;
}

// =========================================================================
// 6. COMMIT COMPLETED RUN / MATCH & RUN ULTRA-SLOW AUTO-REBALANCE!
// =========================================================================
export function commitSpireRunTelemetry(run, won, { getCardDef, getRelicDef, getHeroClass } = {}) {
  if (!run || run._telemetryCommitted) return { patches: [] };
  run._telemetryCommitted = true;

  const store = loadBalanceStore();
  const gs = store.spire;
  gs.completedGames += 1;
  if (won) gs.wins += 1;
  else gs.losses += 1;

  const tr = run.telemetry || createSpireRunTracker(run);
  const floorReached = Math.max(0, Number(run.floor) || 0);
  const maxFloors = Math.max(1, Number(run.maxFloors) || 20);
  const participatedCardKeys = new Set();
  const participatedRelicIds = new Set();
  const participatedEnemyKeys = new Set();
  const participatedPotionIds = new Set();

  // 1. Mark all final deck cards as gamesInDeck (differentiated by base vs upgraded+ vs enchant + rev!)
  const deckCardSeen = new Set();
  (run.deck || []).forEach((inst) => {
    const def = typeof getCardDef === 'function' ? getCardDef(inst.cardId) : null;
    if (!def) return;
    const vi = getSpireCardVariantInfo(inst, def, run.balanceSnapshot);
    const dk = `${inst.cardId}@${vi.variant}`;
    if (!tr.cards[dk]) {
      tr.cards[dk] = {
        cardId: inst.cardId,
        name: `${def.name}${inst.upgraded ? '+' : ''}`,
        icon: def.icon || '🃏',
        variant: vi.variant,
        baseOrUpg: vi.baseOrUpg,
        variantLabel: vi.variantLabel,
        rev: vi.rev,
        fp: formatSpireCardFingerprint(def, Boolean(inst.upgraded)),
        offered: 0, picked: 0, drawn: 0, played: 0, unplayedDraws: 0, dmg: 0, block: 0, heal: 0
      };
    }
    deckCardSeen.add(dk);
  });

  Object.entries(tr.cards || {}).forEach(([dk, rec]) => {
    const b = ensureStatBucket(gs, {
      category: 'card',
      entityId: rec.cardId,
      name: rec.name,
      icon: rec.icon,
      variant: rec.variant,
      variantLabel: rec.variantLabel,
      rev: rec.rev,
      statFingerprint: rec.fp
    });
    b.offered += rec.offered || 0;
    b.picked += rec.picked || 0;
    b.drawn += rec.drawn || 0;
    b.played += rec.played || 0;
    b.unplayedDraws += rec.unplayedDraws || 0;
    b.totalDmg += rec.dmg || 0;
    b.totalBlock += rec.block || 0;
    b.totalHeal += rec.heal || 0;
    if (deckCardSeen.has(dk) || rec.played > 0 || rec.picked > 0) {
      b.gamesInDeck += 1;
      b.totalFloors += floorReached;
      if (won) b.wins += 1;
      else b.losses += 1;
      if (rec.played > 0) {
        if (won) b.playedWins += 1;
        else b.playedLosses += 1;
      }
    }
    // Balance key rolls up enchantments into base vs upg so card balance targets Base or Upgraded+ cleanly
    const balSub = rec.baseOrUpg === 'upg' ? 'upg' : 'base';
    participatedCardKeys.add(`card:${rec.cardId}@${balSub}`);
  });

  // 2. Relics (differentiate Single ×1 vs Stacked ×2+!)
  const relicCounts = {};
  (run.relics || []).forEach((rid) => { relicCounts[rid] = (relicCounts[rid] || 0) + 1; });
  Object.entries(relicCounts).forEach(([rid, cnt]) => {
    const rDef = typeof getRelicDef === 'function' ? getRelicDef(rid) : { id: rid, name: rid, icon: '💎' };
    trackSpireRelicEvent(run, rDef, 'owned', cnt);
  });
  Object.values(tr.relics || {}).forEach((rec) => {
    const b = ensureStatBucket(gs, {
      category: 'relic',
      entityId: rec.relicId,
      name: rec.name,
      icon: rec.icon,
      variant: rec.variant,
      variantLabel: rec.variantLabel,
      rev: rec.rev,
      statFingerprint: rec.fp
    });
    b.offered += rec.offered || 0;
    b.picked += rec.picked || 0;
    if (rec.owned) {
      b.gamesInDeck += 1;
      b.totalFloors += floorReached;
      if (won) b.wins += 1;
      else b.losses += 1;
      participatedRelicIds.add(rec.relicId);
    }
  });

  // 3. Enemies (differentiated by Act × Role × Trial × Rev!)
  Object.values(tr.enemies || {}).forEach((rec) => {
    const b = ensureStatBucket(gs, {
      category: 'enemy',
      entityId: rec.enemyId,
      name: rec.name,
      icon: rec.icon,
      variant: rec.variant,
      variantLabel: rec.variantLabel,
      rev: rec.rev,
      statFingerprint: rec.fp,
      extraMeta: { act: rec.act, role: rec.role }
    });
    b.encounters += rec.encounters || 0;
    b.combatWins += rec.combatWins || 0;
    b.combatLosses += rec.combatLosses || 0;
    b.wins += rec.combatWins || 0;
    b.losses += rec.combatLosses || 0;
    b.totalPartyHpLost += rec.hpLost || 0;
    b.totalTurns += rec.turns || 0;
    participatedEnemyKeys.add(`enemy:${rec.enemyId}@${rec.variant}`);
  });

  // 4. Potions
  Object.values(tr.potions || {}).forEach((rec) => {
    const b = ensureStatBucket(gs, {
      category: 'potion',
      entityId: rec.potId,
      name: rec.name,
      icon: rec.icon,
      variant: rec.variant,
      variantLabel: rec.variantLabel,
      rev: rec.rev,
      statFingerprint: rec.fp
    });
    b.played += rec.used || 0;
    if (rec.used > 0) {
      b.gamesInDeck += 1;
      b.totalFloors += floorReached;
      if (won) b.wins += 1;
      else b.losses += 1;
      participatedPotionIds.add(rec.potId);
    }
  });

  // 5. Hero Classes (differentiated by Solo vs Co-Op vs Double-Hero Mirror!)
  const party = run.party || [];
  const isMirror = party.length >= 2 && party[0]?.heroClassId === party[1]?.heroClassId;
  const heroMode = party.length <= 1 ? 'solo' : isMirror ? 'mirror_2x' : 'coop';
  const heroModeLabel = party.length <= 1 ? '1P Solo' : isMirror ? '2P Mirror (×2 Relic)' : '2P+ Co-Op';
  const seenHero = new Set();
  party.forEach((m) => {
    if (!m?.heroClassId) return;
    const hKey = `${m.heroClassId}@${heroMode}`;
    if (seenHero.has(hKey)) return;
    seenHero.add(hKey);
    const cls = typeof getHeroClass === 'function' ? getHeroClass(m.heroClassId) : null;
    const b = ensureStatBucket(gs, {
      category: 'hero',
      entityId: m.heroClassId,
      name: cls?.name || m.name || m.heroClassId,
      icon: cls?.icon || m.icon || '⚔️',
      variant: heroMode,
      variantLabel: heroModeLabel,
      rev: 0,
      statFingerprint: cls?.role || m.role || 'Hero'
    });
    b.picked += 1;
    b.gamesInDeck += 1;
    b.totalFloors += floorReached;
    if (won) b.wins += 1;
    else b.losses += 1;
  });

  // 6. Run ULTRA-SLOW Auto-Rebalance (affects FUTURE NEW RUNS ONLY!)
  const patches = store.settings.enabled
    ? evaluateSpireUltraSlowBalance(store, {
        participatedCardKeys: [...participatedCardKeys],
        participatedRelicIds: [...participatedRelicIds],
        participatedEnemyKeys: [...participatedEnemyKeys],
        participatedPotionIds: [...participatedPotionIds],
        maxFloors,
        getCardDef,
        getRelicDef
      })
    : [];

  saveBalanceStore(store);
  return {
    patchVersion: gs.patchVersion,
    patches
  };
}

export function commitHearthstoneMatchTelemetry(game, blueWon, { getCardTemplate, getHeroPowerDef, getHeroClass } = {}) {
  if (!game || game._telemetryCommitted) return { patches: [] };
  game._telemetryCommitted = true;

  const store = loadBalanceStore();
  const gs = store.hearthstone;
  gs.completedGames += 1;
  if (blueWon) gs.wins += 1;
  else gs.losses += 1;

  const tr = game.telemetry || createHearthstoneMatchTracker(game);
  const mmrTier = tr.mmrTier || getMmrTierKey(game.mmr || 1000);
  const tierLabel = mmrTier.charAt(0).toUpperCase() + mmrTier.slice(1);
  const turns = Math.max(1, Number(game.turnNum) || 1);

  const participatedCardIds = new Set();
  const participatedHeroPowerIds = new Set();

  // 1. Cards (differentiated by Player Team vs Enemy Team + Balance Rev!)
  Object.values(tr.cards || {}).forEach((rec) => {
    const isBlue = rec.variant === 'player';
    const sideWon = isBlue ? blueWon : !blueWon;
    const b = ensureStatBucket(gs, {
      category: 'card',
      entityId: rec.cardId,
      name: rec.name,
      icon: rec.icon,
      variant: rec.variant,
      variantLabel: rec.variantLabel,
      rev: rec.rev,
      statFingerprint: rec.fp
    });
    if (rec.inDeck || rec.drawn > 0 || rec.played > 0) {
      b.gamesInDeck += 1;
      b.totalTurns += turns;
      if (sideWon) b.wins += 1;
      else b.losses += 1;
    }
    b.drawn += rec.drawn || 0;
    b.played += rec.played || 0;
    b.unplayedDraws += rec.unplayedDraws || 0;
    b.totalDmg += rec.dmg || 0;
    b.totalHeal += rec.heal || 0;
    if (rec.played > 0) {
      if (sideWon) b.playedWins += 1;
      else b.playedLosses += 1;
    }
    participatedCardIds.add(rec.cardId);
  });

  // 2. Hero Powers (both used AND available in match seats!)
  Object.values(game.seats || {}).forEach((seat) => {
    if (!seat?.heroId || !seat?.heroPower) return;
    const side = seat.team === 'blue' ? 'player' : 'enemy';
    const k = `${seat.heroId}@${side}`;
    const used = tr.heroPowers[k]?.used || 0;
    const sideWon = seat.team === 'blue' ? blueWon : !blueWon;
    const b = ensureStatBucket(gs, {
      category: 'hero_power',
      entityId: seat.heroId,
      name: `${seat.heroName}: ${seat.heroPower.name}`,
      icon: seat.heroPower.icon || '⚡',
      variant: side,
      variantLabel: side === 'player' ? 'Player Team' : 'Enemy Team',
      rev: Number(seat.heroPower._balanceRev) || 0,
      statFingerprint: formatHsHeroPowerFingerprint(seat.heroPower)
    });
    b.gamesInDeck += 1;
    b.played += used;
    b.totalTurns += turns;
    if (sideWon) b.wins += 1;
    else b.losses += 1;
    if (used > 0) {
      if (sideWon) b.playedWins += 1;
      else b.playedLosses += 1;
    }
    participatedHeroPowerIds.add(seat.heroId);

    // 3. Heroes / Classes & Enemy Opponents (differentiated by Side + MMR Tier!)
    const cls = typeof getHeroClass === 'function' ? getHeroClass(seat.heroId) : null;
    const hb = ensureStatBucket(gs, {
      category: seat.team === 'blue' ? 'hero' : 'enemy',
      entityId: seat.heroId,
      name: cls?.name || seat.heroName || seat.heroId,
      icon: cls?.icon || seat.heroIcon || '⚔️',
      variant: seat.team === 'blue' ? `player_${mmrTier}` : `enemy_${mmrTier}`,
      variantLabel: seat.team === 'blue' ? `Player · ${tierLabel} MMR` : `Enemy AI · ${tierLabel} MMR`,
      rev: Number(seat.heroPower._balanceRev) || 0,
      statFingerprint: `${seat.heroPower.name} · ${tierLabel}`
    });
    hb.picked += 1;
    hb.encounters += 1;
    hb.gamesInDeck += 1;
    hb.totalDmg += Math.max(0, Math.round(seat.dmgDealt || 0));
    hb.totalTurns += turns;
    if (seat.team === 'blue') {
      if (blueWon) hb.wins += 1;
      else hb.losses += 1;
    } else {
      // For Enemy Opponents, track player wins/losses against them (consistent with Spire Enemies!)
      if (blueWon) hb.wins += 1;
      else hb.losses += 1;
      hb.totalPartyHpLost += Math.max(0, Math.round(seat.dmgDealt || 0));
    }
  });

  // 4. Summoned Tokens
  Object.values(tr.tokens || {}).forEach((rec) => {
    const isBlue = rec.variant === 'player';
    const sideWon = isBlue ? blueWon : !blueWon;
    const b = ensureStatBucket(gs, {
      category: 'token',
      entityId: rec.tokenId,
      name: rec.name,
      icon: rec.icon,
      variant: rec.variant,
      variantLabel: rec.variantLabel,
      rev: rec.rev || 0,
      statFingerprint: rec.fp
    });
    b.played += rec.played || 0;
    b.gamesInDeck += 1;
    if (sideWon) b.wins += 1;
    else b.losses += 1;
  });

  // 5. Run ULTRA-SLOW Auto-Rebalance (affects FUTURE NEW MATCHES ONLY!)
  const patches = store.settings.enabled
    ? evaluateHsUltraSlowBalance(store, {
        participatedCardIds: [...participatedCardIds],
        participatedHeroPowerIds: [...participatedHeroPowerIds],
        getCardTemplate,
        getHeroPowerDef
      })
    : [];

  saveBalanceStore(store);
  return {
    patchVersion: gs.patchVersion,
    patches
  };
}

// =========================================================================
// 7. ULTRA-SLOW REBALANCE ALGORITHMS (DRIFT ACCUMULATION + MICRO-NUDGES!)
// =========================================================================
function getRollingBaselineWr(gs) {
  const n = (gs.wins || 0) + (gs.losses || 0);
  if (n < 6) return 0.50;
  return clamp((gs.wins + 4) / (n + 8), 0.35, 0.65);
}

function getPaceCfg(store) {
  return BALANCE_PACE_PRESETS[store?.settings?.pace] || BALANCE_PACE_PRESETS.ultra_slow;
}

function evaluateSpireUltraSlowBalance(store, {
  participatedCardKeys,
  participatedRelicIds,
  participatedEnemyKeys,
  participatedPotionIds,
  maxFloors = 20,
  getCardDef,
  getRelicDef
}) {
  const gs = store.spire;
  const pace = getPaceCfg(store);
  const baseWR = getRollingBaselineWr(gs);
  const candidates = [];

  // --- A. SPIRE CARDS (Base & Upgraded+ evaluated separately on their CURRENT rev!) ---
  participatedCardKeys.forEach((balKey) => {
    // balKey = `card:${cardId}@base` or `card:${cardId}@upg`
    const rest = balKey.slice(5);
    const [cardId, subVar = 'base'] = rest.split('@');
    const baseDef = typeof getCardDef === 'function' ? getCardDef(cardId) : null;
    if (!baseDef) return;

    const entry = ensureBalanceEntry(gs, balKey);
    const curRev = entry.rev || 0;
    if (gs.completedGames < (entry.cooldownUntilGame || 0)) return;

    // Aggregate current-rev stats across non-enchanted & enchanted buckets matching `subVar`
    let wins = 0, losses = 0, offered = 0, picked = 0, drawn = 0, played = 0, unplayed = 0, floors = 0, games = 0;
    Object.values(gs.stats).forEach((b) => {
      if (b.category !== 'card' || b.entityId !== cardId || b.rev !== curRev) return;
      const isUpgBucket = b.variant === 'upg' || b.variant.startsWith('upg_');
      if ((subVar === 'upg') !== isUpgBucket) return;
      wins += b.wins; losses += b.losses;
      offered += b.offered; picked += b.picked;
      drawn += b.drawn; played += b.played; unplayed += b.unplayedDraws;
      floors += b.totalFloors; games += b.gamesInDeck;
    });

    const minN = Math.round(SPIRE_MIN_SAMPLES.card * pace.minSampleMult);
    const sampleN = Math.max(games, Math.floor(offered * 0.75));
    if (sampleN < minN) return;

    const smoothWR = (wins + BAYES_PRIOR_K * baseWR) / (wins + losses + BAYES_PRIOR_K);
    const avgFloorPct = games > 0 ? (floors / games) / maxFloors : 0.5;
    const powerErr = (smoothWR - baseWR) + (avgFloorPct - 0.52) * 0.18;
    const powerSig = Math.abs(powerErr) < 0.045 ? 0 : powerErr;

    // Usage signal: low pickrate when offered OR low playrate when drawn = underused; sky-high = overused!
    let usageErr = 0;
    if (offered >= 8) {
      const pickRate = picked / offered; // baseline 1-of-3 = 0.33
      if (pickRate > 0.52) usageErr += (pickRate - 0.52) * 0.7;
      else if (pickRate < 0.16) usageErr -= (0.16 - pickRate) * 0.85;
    }
    if (drawn >= 16) {
      const playRate = played / drawn;
      if (playRate > 0.82) usageErr += (playRate - 0.82) * 0.4;
      else if (playRate < 0.34) usageErr -= (0.34 - playRate) * 0.65;
    }

    const combined = -(powerSig * 1.15 + usageErr * 0.55); // + = BUFF, - = NERF
    if (Math.abs(combined) < 0.015) {
      entry.drift = round2((entry.drift || 0) * 0.90);
      return;
    }
    const step = clamp(combined * 0.55, -0.14, 0.14) * pace.mult;
    entry.drift = round2(clamp((entry.drift || 0) + step, -1.5, 1.5));

    if (Math.abs(entry.drift) >= 1.0) {
      candidates.push({
        kind: 'card',
        balKey,
        entry,
        cardId,
        subVar,
        baseDef,
        dir: entry.drift > 0 ? 1 : -1,
        strength: Math.abs(entry.drift),
        meta: { smoothWR, offered, picked, drawn, played, sampleN }
      });
    }
  });

  // --- B. SPIRE RELICS ---
  participatedRelicIds.forEach((relicId) => {
    const balKey = `relic:${relicId}`;
    const entry = ensureBalanceEntry(gs, balKey);
    const curRev = entry.rev || 0;
    if (gs.completedGames < (entry.cooldownUntilGame || 0)) return;

    let wins = 0, losses = 0, games = 0, floors = 0;
    Object.values(gs.stats).forEach((b) => {
      if (b.category === 'relic' && b.entityId === relicId && b.rev === curRev) {
        wins += b.wins; losses += b.losses; games += b.gamesInDeck; floors += b.totalFloors;
      }
    });
    const minN = Math.round(SPIRE_MIN_SAMPLES.relic * pace.minSampleMult);
    if (games < minN) return;

    const smoothWR = (wins + BAYES_PRIOR_K * baseWR) / (wins + losses + BAYES_PRIOR_K);
    const powerErr = (smoothWR - baseWR);
    if (Math.abs(powerErr) < 0.055) {
      entry.drift = round2((entry.drift || 0) * 0.90);
      return;
    }
    const step = clamp(-powerErr * 0.50, -0.12, 0.12) * pace.mult;
    entry.drift = round2(clamp((entry.drift || 0) + step, -1.5, 1.5));

    if (Math.abs(entry.drift) >= 1.0) {
      const rDef = typeof getRelicDef === 'function' ? getRelicDef(relicId) : { id: relicId, name: relicId };
      candidates.push({
        kind: 'relic',
        balKey,
        entry,
        relicId,
        rDef,
        dir: entry.drift > 0 ? 1 : -1,
        strength: Math.abs(entry.drift),
        meta: { smoothWR, games }
      });
    }
  });

  // --- C. SPIRE ENEMIES (Per Act × Role × Trial!) ---
  participatedEnemyKeys.forEach((balKey) => {
    const rest = balKey.slice(6);
    const [enemyId, variant = 'act1_normal_std'] = rest.split('@');
    const entry = ensureBalanceEntry(gs, balKey);
    const curRev = entry.rev || 0;
    if (gs.completedGames < (entry.cooldownUntilGame || 0)) return;

    const b = gs.stats[buildBucketKey('enemy', enemyId, variant, curRev)];
    if (!b) return;
    const minN = Math.round(SPIRE_MIN_SAMPLES.enemy * pace.minSampleMult);
    if (b.encounters < minN) return;

    // For enemies: check lethality (player loss rate) + avg HP stripped vs expected Act/Role budget!
    const role = b.extraMeta?.role || 'normal';
    const act = b.extraMeta?.act || 1;
    const expectedLossRate = role === 'boss' ? 0.22 : role === 'elite' ? 0.14 : 0.06;
    const expectedHpDrain = (role === 'boss' ? 42 : role === 'elite' ? 26 : 14) * (1 + (act - 1) * 0.16);
    const actualLossRate = b.combatLosses / Math.max(1, b.encounters);
    const avgHpDrain = b.totalPartyHpLost / Math.max(1, b.encounters);

    // Positive enemyPowerErr = enemy is TOO LETHAL -> needs tiny NERF (-3% HP or ATK)
    // Negative enemyPowerErr = enemy is TOO WEAK -> needs tiny BUFF (+3% HP or ATK)
    const lossErr = actualLossRate - expectedLossRate;
    const drainErr = (avgHpDrain - expectedHpDrain) / Math.max(12, expectedHpDrain);
    const enemyErr = lossErr * 1.4 + drainErr * 0.35;

    if (Math.abs(enemyErr) < 0.12) {
      entry.drift = round2((entry.drift || 0) * 0.90);
      return;
    }
    const step = clamp(-enemyErr * 0.22, -0.12, 0.12) * pace.mult;
    entry.drift = round2(clamp((entry.drift || 0) + step, -1.5, 1.5));

    if (Math.abs(entry.drift) >= 1.0) {
      candidates.push({
        kind: 'enemy',
        balKey,
        entry,
        enemyId,
        variant,
        bucket: b,
        dir: entry.drift > 0 ? 1 : -1, // +1 = buff enemy slightly, -1 = nerf enemy slightly
        strength: Math.abs(entry.drift),
        meta: { actualLossRate, avgHpDrain, encounters: b.encounters }
      });
    }
  });

  // --- D. SPIRE POTIONS ---
  participatedPotionIds.forEach((potId) => {
    const balKey = `potion:${potId}`;
    const entry = ensureBalanceEntry(gs, balKey);
    const curRev = entry.rev || 0;
    if (gs.completedGames < (entry.cooldownUntilGame || 0)) return;
    const b = gs.stats[buildBucketKey('potion', potId, 'std', curRev)];
    if (!b) return;
    const minN = Math.round(SPIRE_MIN_SAMPLES.potion * pace.minSampleMult);
    if (b.played < minN) return;
    const smoothWR = (b.wins + BAYES_PRIOR_K * baseWR) / (b.wins + b.losses + BAYES_PRIOR_K);
    const powerErr = smoothWR - baseWR;
    if (Math.abs(powerErr) < 0.06) {
      entry.drift = round2((entry.drift || 0) * 0.90);
      return;
    }
    const step = clamp(-powerErr * 0.45, -0.10, 0.10) * pace.mult;
    entry.drift = round2(clamp((entry.drift || 0) + step, -1.5, 1.5));
    if (Math.abs(entry.drift) >= 1.0) {
      candidates.push({
        kind: 'potion',
        balKey,
        entry,
        potId,
        bucket: b,
        dir: entry.drift > 0 ? 1 : -1,
        strength: Math.abs(entry.drift),
        meta: { smoothWR, played: b.played }
      });
    }
  });

  // Apply AT MOST `MAX_PATCHES_PER_CYCLE` (2) micro-adjustments per completed run!
  candidates.sort((a, b) => b.strength - a.strength);
  const applied = [];

  for (const cand of candidates) {
    if (applied.length >= MAX_PATCHES_PER_CYCLE) break;
    const patchNote = applySingleSpireMicroPatch(gs, cand);
    if (patchNote) applied.push(patchNote);
  }
  return applied;
}

function applySingleSpireMicroPatch(gs, cand) {
  const { entry, dir } = cand;
  const fromRev = entry.rev || 0;
  const d = entry.deltas || {};
  let diffText = '';
  let name = '';
  let variant = 'std';
  let entityId = '';

  if (cand.kind === 'card') {
    const def = cand.baseDef;
    entityId = cand.cardId;
    name = `${def.name}${cand.subVar === 'upg' ? '+' : ''}`;
    variant = cand.subVar;
    const hasDmg = Boolean(cand.subVar === 'upg' ? (def.upgDmg || def.dmg) : def.dmg);
    const hasBlk = Boolean(cand.subVar === 'upg' ? (def.upgBlock || def.block) : def.block);
    const hasHeal = Boolean(cand.subVar === 'upg' ? (def.upgHeal || def.heal) : def.heal);
    const hasPsn = Boolean(cand.subVar === 'upg' ? (def.upgPoison || def.poison) : def.poison);

    // Choose ONE tiny micro-step (±1 dmg/block/heal/poison, safely clamped!)
    if (hasDmg) {
      const baseV = cand.subVar === 'upg' ? (def.upgDmg || def.dmg) : def.dmg;
      const maxD = Math.max(2, Math.round(baseV * 0.30));
      const next = clamp((d.dmg || 0) + dir, -maxD, maxD);
      if (next === (d.dmg || 0)) { entry.drift = 0; return null; }
      d.dmg = next;
      diffText = `Damage ${dir > 0 ? '+1' : '-1'} (net ${next > 0 ? '+' : ''}${next} → ${Math.max(1, baseV + next)})`;
    } else if (hasBlk) {
      const baseV = cand.subVar === 'upg' ? (def.upgBlock || def.block) : def.block;
      const maxD = Math.max(2, Math.round(baseV * 0.30));
      const next = clamp((d.block || 0) + dir, -maxD, maxD);
      if (next === (d.block || 0)) { entry.drift = 0; return null; }
      d.block = next;
      diffText = `Block ${dir > 0 ? '+1' : '-1'} (net ${next > 0 ? '+' : ''}${next} → ${Math.max(1, baseV + next)})`;
    } else if (hasHeal) {
      const baseV = cand.subVar === 'upg' ? (def.upgHeal || def.heal) : def.heal;
      const maxD = Math.max(2, Math.round(baseV * 0.30));
      const next = clamp((d.heal || 0) + dir, -maxD, maxD);
      if (next === (d.heal || 0)) { entry.drift = 0; return null; }
      d.heal = next;
      diffText = `Heal ${dir > 0 ? '+1' : '-1'} (net ${next > 0 ? '+' : ''}${next} → ${Math.max(1, baseV + next)})`;
    } else if (hasPsn) {
      const baseV = cand.subVar === 'upg' ? (def.upgPoison || def.poison) : def.poison;
      const maxD = Math.max(2, Math.round(baseV * 0.30));
      const next = clamp((d.poison || 0) + dir, -maxD, maxD);
      if (next === (d.poison || 0)) { entry.drift = 0; return null; }
      d.poison = next;
      diffText = `Poison ${dir > 0 ? '+1' : '-1'} (net ${next > 0 ? '+' : ''}${next} → ${Math.max(1, baseV + next)})`;
    } else if (typeof def.cost === 'number' && cand.subVar === 'base') {
      const next = clamp((d.cost || 0) - dir, -1, 1);
      if (next === (d.cost || 0) || def.cost + next < 0) { entry.drift = 0; return null; }
      d.cost = next;
      diffText = `Energy Cost ${next > (d.cost || 0) ? '+1' : '-1'} (→ ${def.cost + next}⚡)`;
    } else {
      entry.drift = 0;
      return null;
    }
  } else if (cand.kind === 'relic') {
    entityId = cand.relicId;
    name = cand.rDef?.name || cand.relicId;
    variant = 'all';
    const curM = Number(d.potencyMult) || 1.0;
    const nextM = round2(clamp(curM + dir * 0.05, 0.70, 1.40));
    if (nextM === curM) { entry.drift = 0; return null; }
    d.potencyMult = nextM;
    diffText = `Relic Potency ${dir > 0 ? '+5%' : '-5%'} (${Math.round(curM * 100)}% → ${Math.round(nextM * 100)}%)`;
  } else if (cand.kind === 'enemy') {
    entityId = cand.enemyId;
    name = cand.bucket?.name || cand.enemyId;
    variant = cand.variant;
    const curHp = Number(d.hpMult) || 1.0;
    const curDmg = Number(d.dmgMult) || 1.0;
    // Alternate HP & ATK 3% micro-nudges so enemy feel stays crisp!
    if (fromRev % 2 === 0) {
      const nextHp = round2(clamp(curHp + dir * 0.03, 0.76, 1.32));
      if (nextHp === curHp) { entry.drift = 0; return null; }
      d.hpMult = nextHp;
      diffText = `Enemy HP ${dir > 0 ? '+3%' : '-3%'} (${Math.round(curHp * 100)}% → ${Math.round(nextHp * 100)}%)`;
    } else {
      const nextDmg = round2(clamp(curDmg + dir * 0.03, 0.76, 1.32));
      if (nextDmg === curDmg) { entry.drift = 0; return null; }
      d.dmgMult = nextDmg;
      diffText = `Enemy ATK ${dir > 0 ? '+3%' : '-3%'} (${Math.round(curDmg * 100)}% → ${Math.round(nextDmg * 100)}%)`;
    }
  } else if (cand.kind === 'potion') {
    entityId = cand.potId;
    name = cand.bucket?.name || cand.potId;
    variant = 'std';
    const stepAmt = cand.potId === 'pot_poison' ? 1 : 2;
    const curP = Number(d.powerDelta) || 0;
    const nextP = clamp(curP + dir * stepAmt, -6, 8);
    if (nextP === curP) { entry.drift = 0; return null; }
    d.powerDelta = nextP;
    diffText = `Potion Effect ${dir > 0 ? `+${stepAmt}` : `-${stepAmt}`} (net ${nextP > 0 ? '+' : ''}${nextP})`;
  }

  entry.deltas = d;
  entry.rev = fromRev + 1;
  entry.drift = 0;
  entry.cooldownUntilGame = gs.completedGames + SPIRE_COOLDOWN_RUNS;
  entry.lastPatchedAt = Date.now();
  gs.patchVersion = (gs.patchVersion || 0) + 1;

  const reason = cand.kind === 'enemy'
    ? `${dir > 0 ? 'Too weak' : 'Too lethal'} (${Math.round((cand.meta.actualLossRate || 0) * 100)}% loss rate, ~${Math.round(cand.meta.avgHpDrain || 0)} HP drained over ${cand.meta.encounters} fights)`
    : `${dir > 0 ? 'Underpowered / Underused' : 'Overpowered / Overused'} (${Math.round((cand.meta.smoothWR || 0.5) * 100)}% adj WR${cand.meta.offered ? `, ${Math.round((cand.meta.picked / Math.max(1, cand.meta.offered)) * 100)}% pickrate` : ''})`;
  entry.lastReason = reason;

  const logItem = {
    id: `sp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    at: Date.now(),
    patchVersion: gs.patchVersion,
    gameId: 'spire',
    category: cand.kind,
    entityId,
    name,
    variant,
    fromRev,
    toRev: entry.rev,
    direction: dir > 0 ? 'buff' : 'nerf',
    diffText,
    reason
  };
  gs.patchLog.unshift(logItem);
  if (gs.patchLog.length > 120) gs.patchLog.length = 120;
  return logItem;
}

function evaluateHsUltraSlowBalance(store, {
  participatedCardIds,
  participatedHeroPowerIds,
  getCardTemplate,
  getHeroPowerDef
}) {
  const gs = store.hearthstone;
  const pace = getPaceCfg(store);
  const candidates = [];

  // --- A. HEARTHSTONE CARDS (Combine player + enemy winrates at current rev, balanced around 50%!) ---
  participatedCardIds.forEach((cardId) => {
    if (cardId === 'hs_velvet_coin') return; // Never auto-rebalance the 0-mana Coin!
    const tpl = typeof getCardTemplate === 'function' ? getCardTemplate(cardId) : null;
    if (!tpl) return;

    const balKey = `card:${cardId}`;
    const entry = ensureBalanceEntry(gs, balKey);
    const curRev = entry.rev || 0;
    if (gs.completedGames < (entry.cooldownUntilGame || 0)) return;

    let wins = 0, losses = 0, pWins = 0, pLosses = 0, drawn = 0, played = 0, games = 0;
    Object.values(gs.stats).forEach((b) => {
      if (b.category !== 'card' || b.entityId !== cardId || b.rev !== curRev) return;
      wins += b.wins; losses += b.losses;
      pWins += b.playedWins; pLosses += b.playedLosses;
      drawn += b.drawn; played += b.played; games += b.gamesInDeck;
    });

    const minN = Math.round(HS_MIN_SAMPLES.card * pace.minSampleMult);
    if (games < minN) return;

    // Blend in-deck WR (40%) + played WR (60%) with strong Bayesian smoothing around 50%!
    const deckWR = (wins + BAYES_PRIOR_K * 0.5) / (wins + losses + BAYES_PRIOR_K);
    const playWR = (pWins + BAYES_PRIOR_K * 0.5) / (pWins + pLosses + BAYES_PRIOR_K);
    const smoothWR = pWins + pLosses >= 6 ? deckWR * 0.4 + playWR * 0.6 : deckWR;
    const powerErr = smoothWR - 0.50;
    const powerSig = Math.abs(powerErr) < 0.045 ? 0 : powerErr;

    let usageErr = 0;
    if (drawn >= 12) {
      const playRate = played / drawn;
      if (playRate > 0.86) usageErr += (playRate - 0.86) * 0.45;
      else if (playRate < 0.34) usageErr -= (0.34 - playRate) * 0.65;
    }

    const combined = -(powerSig * 1.15 + usageErr * 0.55);
    if (Math.abs(combined) < 0.015) {
      entry.drift = round2((entry.drift || 0) * 0.90);
      return;
    }
    const step = clamp(combined * 0.52, -0.13, 0.13) * pace.mult;
    entry.drift = round2(clamp((entry.drift || 0) + step, -1.5, 1.5));

    if (Math.abs(entry.drift) >= 1.0) {
      candidates.push({
        kind: 'card',
        balKey,
        entry,
        cardId,
        tpl,
        dir: entry.drift > 0 ? 1 : -1,
        strength: Math.abs(entry.drift),
        meta: { smoothWR, drawn, played, games }
      });
    }
  });

  // --- B. HEARTHSTONE HERO POWERS ---
  participatedHeroPowerIds.forEach((heroId) => {
    const hpDef = typeof getHeroPowerDef === 'function' ? getHeroPowerDef(heroId) : null;
    if (!hpDef) return;
    const balKey = `hero_power:${heroId}`;
    const entry = ensureBalanceEntry(gs, balKey);
    const curRev = entry.rev || 0;
    if (gs.completedGames < (entry.cooldownUntilGame || 0)) return;

    let wins = 0, losses = 0, played = 0, games = 0, turns = 0;
    Object.values(gs.stats).forEach((b) => {
      if (b.category !== 'hero_power' || b.entityId !== heroId || b.rev !== curRev) return;
      wins += b.wins; losses += b.losses; played += b.played; games += b.gamesInDeck; turns += b.totalTurns;
    });

    const minN = Math.round(HS_MIN_SAMPLES.hero_power * pace.minSampleMult);
    if (games < minN) return;

    const smoothWR = (wins + BAYES_PRIOR_K * 0.5) / (wins + losses + BAYES_PRIOR_K);
    const powerErr = smoothWR - 0.50;
    const usePerGame = played / Math.max(1, games);
    let usageErr = 0;
    if (usePerGame < 0.45) usageErr = -(0.45 - usePerGame) * 0.35;
    else if (usePerGame > 3.4) usageErr = (usePerGame - 3.4) * 0.12;

    if (Math.abs(powerErr) < 0.055 && Math.abs(usageErr) < 0.08) {
      entry.drift = round2((entry.drift || 0) * 0.90);
      return;
    }
    const step = clamp(-(powerErr * 0.95 + usageErr * 0.40) * 0.45, -0.10, 0.10) * pace.mult;
    entry.drift = round2(clamp((entry.drift || 0) + step, -1.5, 1.5));

    if (Math.abs(entry.drift) >= 1.0) {
      candidates.push({
        kind: 'hero_power',
        balKey,
        entry,
        heroId,
        hpDef,
        dir: entry.drift > 0 ? 1 : -1,
        strength: Math.abs(entry.drift),
        meta: { smoothWR, played, games }
      });
    }
  });

  candidates.sort((a, b) => b.strength - a.strength);
  const applied = [];
  for (const cand of candidates) {
    if (applied.length >= MAX_PATCHES_PER_CYCLE) break;
    const note = applySingleHsMicroPatch(gs, cand);
    if (note) applied.push(note);
  }
  return applied;
}

function applySingleHsMicroPatch(gs, cand) {
  const { entry, dir } = cand;
  const fromRev = entry.rev || 0;
  const d = entry.deltas || {};
  let diffText = '';
  let name = '';
  let entityId = '';

  if (cand.kind === 'card') {
    const tpl = cand.tpl;
    entityId = cand.cardId;
    name = tpl.name || cand.cardId;

    if (tpl.kind === 'minion') {
      // Alternate +1/-1 HP and +1/-1 ATK on minions (cost only if stats hit cap!)
      const preferHp = fromRev % 2 === 0;
      if (preferHp) {
        const nextHp = clamp((d.hp || 0) + dir, -2, 3);
        if (nextHp !== (d.hp || 0) && (tpl.hp || 1) + nextHp >= 1) {
          d.hp = nextHp;
          diffText = `Health ${dir > 0 ? '+1' : '-1'} (→ ${Math.max(1, tpl.hp + nextHp)} HP)`;
        }
      }
      if (!diffText) {
        const nextAtk = clamp((d.atk || 0) + dir, -2, 3);
        if (nextAtk !== (d.atk || 0) && (tpl.atk || 0) + nextAtk >= 0) {
          d.atk = nextAtk;
          diffText = `Attack ${dir > 0 ? '+1' : '-1'} (→ ${Math.max(0, (tpl.atk || 0) + nextAtk)} ATK)`;
        }
      }
      if (!diffText && typeof tpl.cost === 'number') {
        const nextCost = clamp((d.cost || 0) - dir, -1, 1);
        if (nextCost !== (d.cost || 0) && tpl.cost + nextCost >= 0) {
          d.cost = nextCost;
          diffText = `Mana Cost ${nextCost > (d.cost || 0) ? '+1' : '-1'} (→ ${tpl.cost + nextCost}💎)`;
        }
      }
    } else {
      // Spell: nudge primary numeric effect ±1 first, cost ±1 only as rare fallback!
      const fx = tpl.fx || {};
      const hasTunableFx = Boolean(
        typeof fx.dmg === 'number' || typeof fx.aoeEnemy === 'number' ||
        typeof fx.healTeam === 'number' || typeof fx.armor === 'number' ||
        typeof fx.buffAtk === 'number' || typeof fx.buffAllAtk === 'number' ||
        typeof fx.faceDmg === 'number'
      );
      if (hasTunableFx) {
        const nextP = clamp((d.power || 0) + dir, -2, 3);
        if (nextP !== (d.power || 0)) {
          d.power = nextP;
          diffText = `Spell Power ${dir > 0 ? '+1' : '-1'} (net ${nextP > 0 ? '+' : ''}${nextP})`;
        }
      }
      if (!diffText && typeof tpl.cost === 'number') {
        const nextCost = clamp((d.cost || 0) - dir, -1, 1);
        if (nextCost !== (d.cost || 0) && tpl.cost + nextCost >= 0) {
          d.cost = nextCost;
          diffText = `Mana Cost ${nextCost > (d.cost || 0) ? '+1' : '-1'} (→ ${tpl.cost + nextCost}💎)`;
        }
      }
    }
    if (!diffText) { entry.drift = 0; return null; }
  } else if (cand.kind === 'hero_power') {
    entityId = cand.heroId;
    name = cand.hpDef.name || cand.heroId;
    const nextP = clamp((d.power || 0) + dir, -1, 2);
    if (nextP === (d.power || 0)) { entry.drift = 0; return null; }
    d.power = nextP;
    diffText = `Hero Power Effect ${dir > 0 ? '+1' : '-1'} (net ${nextP > 0 ? '+' : ''}${nextP})`;
  }

  entry.deltas = d;
  entry.rev = fromRev + 1;
  entry.drift = 0;
  entry.cooldownUntilGame = gs.completedGames + HS_COOLDOWN_MATCHES;
  entry.lastPatchedAt = Date.now();
  gs.patchVersion = (gs.patchVersion || 0) + 1;

  const reason = `${dir > 0 ? 'Underpowered / Underused' : 'Overpowered / Overused'} (${Math.round((cand.meta.smoothWR || 0.5) * 100)}% adj WR over ${cand.meta.games} matches${cand.meta.drawn ? `, ${Math.round((cand.meta.played / Math.max(1, cand.meta.drawn)) * 100)}% playrate` : ''})`;
  entry.lastReason = reason;

  const logItem = {
    id: `hs_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    at: Date.now(),
    patchVersion: gs.patchVersion,
    gameId: 'hearthstone',
    category: cand.kind,
    entityId,
    name,
    variant: 'all',
    fromRev,
    toRev: entry.rev,
    direction: dir > 0 ? 'buff' : 'nerf',
    diffText,
    reason
  };
  gs.patchLog.unshift(logItem);
  if (gs.patchLog.length > 120) gs.patchLog.length = 120;
  return logItem;
}

// =========================================================================
// 8. READ-ONLY ANALYTICS QUERY API FOR THE LIVE BALANCE LAB UI
// =========================================================================
export function getBalanceAnalyticsSummary(gameId = 'spire') {
  const store = loadBalanceStore();
  const gs = store[gameId] || store.spire;
  const pace = getPaceCfg(store);
  const baseWR = gameId === 'spire' ? getRollingBaselineWr(gs) : 0.50;
  const buckets = Object.values(gs.stats || {});

  const enriched = buckets.map((b) => {
    const games = Math.max(0, (b.wins || 0) + (b.losses || 0));
    const rawWR = games > 0 ? b.wins / games : null;
    const smoothWR = games > 0 ? (b.wins + BAYES_PRIOR_K * baseWR) / (games + BAYES_PRIOR_K) : null;
    const pickRate = b.offered > 0 ? b.picked / b.offered : null;
    const playRate = b.drawn > 0 ? b.played / b.drawn : null;

    // Resolve matching balance record
    let balKey = `${b.category}:${b.entityId}`;
    if (gameId === 'spire' && b.category === 'card') {
      const isUpg = b.variant === 'upg' || String(b.variant || '').startsWith('upg_');
      balKey = `card:${b.entityId}@${isUpg ? 'upg' : 'base'}`;
    } else if (gameId === 'spire' && b.category === 'enemy') {
      balKey = `enemy:${b.entityId}@${b.variant}`;
    }
    const bal = gs.balance?.[balKey] || null;
    const isCurrentRev = (bal?.rev || 0) === (b.rev || 0);
    const drift = isCurrentRev ? Number(bal?.drift || 0) : 0;
    const minSamples = gameId === 'spire'
      ? Math.round((SPIRE_MIN_SAMPLES[b.category] || 12) * pace.minSampleMult)
      : Math.round((HS_MIN_SAMPLES[b.category] || 12) * pace.minSampleMult);
    const sampleCount = b.category === 'enemy' ? (b.encounters || games) : Math.max(b.gamesInDeck || 0, Math.floor((b.offered || 0) * 0.75));
    const cooldownLeft = isCurrentRev ? Math.max(0, (bal?.cooldownUntilGame || 0) - (gs.completedGames || 0)) : 0;

    let status = 'gathering';
    let statusLabel = `⏳ Gathering (${sampleCount}/${minSamples})`;
    if (!isCurrentRev) {
      status = 'archived';
      statusLabel = `📦 Archived v${b.rev}`;
    } else if (cooldownLeft > 0) {
      status = 'cooldown';
      statusLabel = `🧊 Cooldown (${cooldownLeft}g)`;
    } else if (sampleCount >= minSamples) {
      if (drift <= -0.35) {
        status = 'overpowered';
        statusLabel = '🔥 Trending Strong';
      } else if (drift >= 0.35) {
        status = 'underpowered';
        statusLabel = '❄️ Trending Weak';
      } else {
        status = 'balanced';
        statusLabel = '✅ Balanced';
      }
    }

    return {
      ...b,
      games,
      rawWR,
      smoothWR,
      pickRate,
      playRate,
      isCurrentRev,
      currentRev: bal?.rev || 0,
      drift,
      deltas: bal?.deltas || null,
      cooldownLeft,
      sampleCount,
      minSamples,
      status,
      statusLabel
    };
  });

  const activeOverridesCount = Object.values(gs.balance || {}).filter((e) => e && e.rev > 0).length;

  return {
    gameId,
    settings: { ...store.settings },
    pace,
    completedGames: gs.completedGames || 0,
    wins: gs.wins || 0,
    losses: gs.losses || 0,
    baselineWR: baseWR,
    patchVersion: gs.patchVersion || 0,
    activeOverridesCount,
    totalVersionedBuckets: enriched.length,
    buckets: enriched,
    patchLog: [...(gs.patchLog || [])]
  };
}
