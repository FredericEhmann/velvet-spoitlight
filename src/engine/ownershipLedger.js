// Velvet & Spotlight — 🧭 Scoped Ownership, Inventory, Highscores & Solo <-> Together Switch Engine
// Enforces clear, principled game-design boundaries:
//   • PLAYER-BOUND: Personal MMR, Player Discipline Highscores (Solo vs Together), Personal Keepsake Bag
//   • CHARACTER-BOUND: Character Wardrobe/Props, Character Stats, Character Discipline Highscores
//   • PLAYER × CHARACTER COMBO-BOUND: Combo Discipline Highscores & Role Affinity Lv.1..5
//   • SHARED STUDIO-BOUND: Cash, Venues, Musicals, Conscience Ledger — preserved 100% losslessly across Solo <-> Together!

import { CHARACTERS } from '../data/characters.js';
import {
  CHARACTER_GEAR_CATALOG,
  PLAYER_GEAR_CATALOG,
  getCharGearDef,
  getPlayerGearDef,
  getSignatureItemForChar
} from '../data/inventoryItems.js';
import { getActivePlayerKey, getPlayerPersonaDef, logEvent, saveState } from './state.js';

export const COMBO_AFFINITY_TIERS = [
  { level: 1, minXp: 0, icon: '🌱', label: 'New Pairing', bonusPct: 0 },
  { level: 2, minXp: 45, icon: '✨', label: 'Attuned Pairing', bonusPct: 2 },
  { level: 3, minXp: 110, icon: '💫', label: 'In-Sync Duo', bonusPct: 4 },
  { level: 4, minXp: 210, icon: '🌟', label: 'Soulbound Style', bonusPct: 6 },
  { level: 5, minXp: 360, icon: '👑', label: 'Signature Muse', bonusPct: 8 }
];

export function getComboAffinityTier(xp = 0) {
  const safe = Math.max(0, Math.round(Number(xp) || 0));
  let cur = COMBO_AFFINITY_TIERS[0];
  for (const t of COMBO_AFFINITY_TIERS) {
    if (safe >= t.minXp) cur = t;
  }
  const next = COMBO_AFFINITY_TIERS.find((t) => t.level === cur.level + 1) || null;
  const span = next ? Math.max(1, next.minXp - cur.minXp) : 1;
  const progressPct = next ? Math.min(100, Math.round(((safe - cur.minXp) / span) * 100)) : 100;
  return { ...cur, xp: safe, next, progressPct };
}

function defaultPlayerBucket() {
  return { inventory: [], equipped: [], disciplines: {} };
}

function defaultCharBucket() {
  return { inventory: [], equipped: [], disciplines: {} };
}

export function ensureOwnershipLedger(state) {
  if (!state) return null;
  if (!state.ownership || typeof state.ownership !== 'object') {
    state.ownership = {
      players: { p1: defaultPlayerBucket(), p2: defaultPlayerBucket() },
      characters: {},
      combos: {}
    };
  }
  const ow = state.ownership;
  if (!ow.players) ow.players = {};
  if (!ow.players.p1) ow.players.p1 = defaultPlayerBucket();
  if (!ow.players.p2) ow.players.p2 = defaultPlayerBucket();
  if (!ow.characters) ow.characters = {};
  if (!ow.combos) ow.combos = {};
  return ow;
}

export function ensureCharOwnership(state, charId) {
  const ow = ensureOwnershipLedger(state);
  const key = charId || 'founder';
  if (!ow.characters[key]) ow.characters[key] = defaultCharBucket();
  return ow.characters[key];
}

export function ensureComboOwnership(state, playerKey, charId) {
  const ow = ensureOwnershipLedger(state);
  const pKey = playerKey === 'p2' ? 'p2' : 'p1';
  const cKey = charId || 'founder';
  const cid = `${pKey}::${cKey}`;
  if (!ow.combos[cid]) {
    ow.combos[cid] = { playerKey: pKey, charId: cKey, affinityXp: 0, plays: 0, disciplines: {} };
  }
  return { cid, bucket: ow.combos[cid] };
}

function getCharDisplayName(charId) {
  if (!charId || charId === 'founder') return 'Studio Founder';
  return CHARACTERS.find((c) => c.id === charId)?.name || charId;
}

function getPlayerDisplayName(state, pKey) {
  if (pKey === 'p2') return state?.coop?.players?.p2?.name || 'Partner';
  return state?.coop?.players?.p1?.name || state?.playerName || 'Player 1';
}

// =========================================================================
// LOSSLESS SOLO <-> PLAYING TOGETHER (CO-OP) MODE SWITCHER!
// =========================================================================
export function setPlayingTogetherMode(state, together = true) {
  ensureOwnershipLedger(state);
  if (!state.coop) {
    state.coop = { enabled: false, activePlayer: 'p1', coupleBond: 82, players: {} };
  }
  const prev = Boolean(state.coop.enabled);
  state.coop.enabled = Boolean(together);
  if (!together) {
    // Switching to Solo returns active turn cleanly to P1 while preserving 100% of P2's inventory, bonds, MMR & highscores!
    state.coop.activePlayer = 'p1';
  }
  if (prev !== state.coop.enabled) {
    logEvent(
      state,
      'week',
      state.coop.enabled
        ? `👥 Switched to Playing Together (2-Player Co-Op) — ${getPlayerDisplayName(state, 'p2')}'s inventory, bonds & MMR restored!`
        : `🎮 Switched to Playing Solo — ${getPlayerDisplayName(state, 'p2')}'s personal gear, bonds & records stay safely preserved!`
    );
  }
  saveState(state);
  return { together: state.coop.enabled, changed: prev !== state.coop.enabled };
}

// =========================================================================
// SCOPED HIGHSCORE RECORDER (PLAYER · CHARACTER · COMBO · SOLO/CO-OP · DISCIPLINE)
// =========================================================================
export function recordScopedHighscore(
  state,
  { playerKey = null, charId = null, disciplineId = 'karaoke', pct = 0, gradeRank = 'B', playingTogether = false }
) {
  const ow = ensureOwnershipLedger(state);
  const pKey = playerKey || getActivePlayerKey(state) || 'p1';
  const persona = getPlayerPersonaDef(state, pKey);
  const effectiveCharId = persona?.id || 'founder';
  const effectiveCharName = getCharDisplayName(effectiveCharId);
  const playerName = getPlayerDisplayName(state, pKey);
  const cleanPct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
  const isS = gradeRank === 'S' || cleanPct >= 90;
  const together = Boolean(playingTogether);

  // 1. 👤 PLAYER-BOUND Discipline Highscore (Solo vs Together split + Best Character!)
  const pBucket = ow.players[pKey] || defaultPlayerBucket();
  if (!pBucket.disciplines[disciplineId]) {
    pBucket.disciplines[disciplineId] = {
      bestPct: 0,
      bestSoloPct: 0,
      bestCoopPct: 0,
      plays: 0,
      sRanks: 0,
      bestCharId: effectiveCharId,
      bestCharName: effectiveCharName
    };
  }
  const pd = pBucket.disciplines[disciplineId];
  const newPlayerPb = cleanPct > pd.bestPct;
  const newModePb = together ? cleanPct > pd.bestCoopPct : cleanPct > pd.bestSoloPct;
  pd.plays += 1;
  if (isS) pd.sRanks += 1;
  if (newPlayerPb) {
    pd.bestPct = cleanPct;
    pd.bestCharId = effectiveCharId;
    pd.bestCharName = effectiveCharName;
  }
  if (together && cleanPct > pd.bestCoopPct) pd.bestCoopPct = cleanPct;
  if (!together && cleanPct > pd.bestSoloPct) pd.bestSoloPct = cleanPct;

  // 2. 🎭 CHARACTER-BOUND Discipline Highscore (tracks best ever done AS this character—and if playing WITH a cast partner, tracks theirs too!)
  const cBucket = ensureCharOwnership(state, effectiveCharId);
  if (!cBucket.disciplines[disciplineId]) {
    cBucket.disciplines[disciplineId] = { bestPct: 0, plays: 0, sRanks: 0, bestByPlayerName: playerName };
  }
  const cd = cBucket.disciplines[disciplineId];
  const newCharPb = cleanPct > cd.bestPct;
  cd.plays += 1;
  if (isS) cd.sRanks += 1;
  if (newCharPb) {
    cd.bestPct = cleanPct;
    cd.bestByPlayerName = playerName;
  }

  // 3. 🤝 PLAYER × CHARACTER COMBO-BOUND Discipline Highscore + Role Affinity XP!
  const { cid, bucket: comboBucket } = ensureComboOwnership(state, pKey, effectiveCharId);
  if (!comboBucket.disciplines[disciplineId]) {
    comboBucket.disciplines[disciplineId] = { bestPct: 0, bestSoloPct: 0, bestCoopPct: 0, plays: 0, sRanks: 0 };
  }
  const md = comboBucket.disciplines[disciplineId];
  const newComboPb = cleanPct > md.bestPct;
  md.plays += 1;
  if (isS) md.sRanks += 1;
  if (newComboPb) md.bestPct = cleanPct;
  if (together && cleanPct > md.bestCoopPct) md.bestCoopPct = cleanPct;
  if (!together && cleanPct > md.bestSoloPct) md.bestSoloPct = cleanPct;

  const prevAff = getComboAffinityTier(comboBucket.affinityXp);
  const xpGain = Math.round(12 + (cleanPct / 100) * 18 + (isS ? 8 : 0));
  comboBucket.plays += 1;
  comboBucket.affinityXp += xpGain;
  const newAff = getComboAffinityTier(comboBucket.affinityXp);

  // Also record partner co-star character if different (e.g. dating/arcade partner!)
  if (charId && charId !== effectiveCharId && state.roster?.[charId]) {
    const partnerBucket = ensureCharOwnership(state, charId);
    if (!partnerBucket.disciplines[disciplineId]) {
      partnerBucket.disciplines[disciplineId] = { bestPct: 0, plays: 0, sRanks: 0, bestByPlayerName: playerName };
    }
    const pcd = partnerBucket.disciplines[disciplineId];
    pcd.plays += 1;
    if (isS) pcd.sRanks += 1;
    if (cleanPct > pcd.bestPct) {
      pcd.bestPct = cleanPct;
      pcd.bestByPlayerName = playerName;
    }
  }

  return {
    playerKey: pKey,
    playerName,
    effectiveCharId,
    effectiveCharName,
    comboId: cid,
    disciplineId,
    playingTogether: together,
    newPlayerPb,
    newCharPb,
    newComboPb,
    newModePb,
    playerBest: pd.bestPct,
    playerSoloBest: pd.bestSoloPct,
    playerCoopBest: pd.bestCoopPct,
    charBest: cd.bestPct,
    comboBest: md.bestPct,
    affinityXpGain: xpGain,
    comboAffinity: newAff,
    affinityLeveledUp: newAff.level > prevAff.level
  };
}

// =========================================================================
// SCOPED INVENTORY (BUY & EQUIP PLAYER-BOUND vs. CHARACTER-BOUND ITEMS)
// =========================================================================
export function buyScopedItem(state, { scope = 'player', ownerId = 'p1', itemId }) {
  const ow = ensureOwnershipLedger(state);
  if (scope === 'player') {
    const pKey = ownerId === 'p2' ? 'p2' : 'p1';
    const def = getPlayerGearDef(itemId);
    if (!def) return { error: 'Unknown player item.' };
    const bucket = ow.players[pKey];
    if (bucket.inventory.includes(itemId)) return { error: 'Already in this player\'s personal bag!' };
    if (state.cash < def.price) return { error: `Need $${def.price} Studio Cash to purchase ${def.name}.` };
    state.cash -= def.price;
    bucket.inventory.push(itemId);
    if (bucket.equipped.length < 2) bucket.equipped.push(itemId);
    logEvent(state, 'week', `🎒 ${getPlayerDisplayName(state, pKey)} acquired Player-Bound Gear: ${def.icon} ${def.name}!`);
    saveState(state);
    return { ok: true, msg: `👤 ${getPlayerDisplayName(state, pKey)} acquired & equipped ${def.icon} ${def.name} (follows YOU across all characters!)` };
  }

  // Character-Bound Wardrobe / Prop!
  const charId = ownerId || 'elena';
  const def = getCharGearDef(itemId);
  if (!def) return { error: 'Unknown character item.' };
  const bucket = ensureCharOwnership(state, charId);
  if (bucket.inventory.includes(itemId)) return { error: `${getCharDisplayName(charId)} already owns ${def.name}!` };
  if (state.cash < def.price) return { error: `Need $${def.price} Studio Cash to gift ${def.name}.` };
  state.cash -= def.price;
  bucket.inventory.push(itemId);
  if (bucket.equipped.length < 2) bucket.equipped.push(itemId);
  if (def.statBonus && state.roster?.[charId]?.stats) {
    Object.entries(def.statBonus).forEach(([k, v]) => {
      if (typeof state.roster[charId].stats[k] === 'number') {
        state.roster[charId].stats[k] = Math.min(99, state.roster[charId].stats[k] + v);
      }
    });
  }
  logEvent(state, 'week', `🎭 Gifted Character-Bound Gear ${def.icon} ${def.name} permanently to ${getCharDisplayName(charId)}!`);
  saveState(state);
  return { ok: true, msg: `🎭 ${def.icon} ${def.name} bound permanently to ${getCharDisplayName(charId)} (stays with them no matter who plays them!)` };
}

export function toggleEquipScopedItem(state, { scope = 'player', ownerId = 'p1', itemId }) {
  const ow = ensureOwnershipLedger(state);
  const bucket = scope === 'player' ? ow.players[ownerId === 'p2' ? 'p2' : 'p1'] : ensureCharOwnership(state, ownerId);
  if (!bucket.inventory.includes(itemId)) return { error: 'Item not owned yet.' };
  const idx = bucket.equipped.indexOf(itemId);
  if (idx >= 0) {
    bucket.equipped.splice(idx, 1);
    saveState(state);
    return { equipped: false };
  }
  if (bucket.equipped.length >= 2) bucket.equipped.shift();
  bucket.equipped.push(itemId);
  saveState(state);
  return { equipped: true };
}

// Active Scoped Gear + Combo Affinity Bonus Multiplier!
export function getOwnershipBonusSummary(state, { playerKey = null, charId = null, disciplineId = 'karaoke' } = {}) {
  const ow = ensureOwnershipLedger(state);
  const pKey = playerKey || getActivePlayerKey(state) || 'p1';
  const persona = getPlayerPersonaDef(state, pKey);
  const activeCharId = persona?.id || 'founder';
  let bonusPct = 0;

  // Player-bound equipped items (always follow player!)
  (ow.players[pKey]?.equipped || []).forEach((id) => {
    const def = getPlayerGearDef(id);
    if (!def) return;
    if (
      def.discipline === 'all' ||
      def.discipline === disciplineId ||
      (def.discipline === 'karaoke' && ['karaoke', 'casting', 'event', 'musical'].includes(disciplineId)) ||
      (def.discipline === 'velvet_spire' && ['velvet_spire', 'arcade_tetris', 'arcade_tennis', 'arcade_jewels'].includes(disciplineId)) ||
      (def.discipline === 'social' && ['romance', 'friendship', 'everyday_dynamics', 'bdsm_shibari', 'bdsm_sensory', 'bdsm_command'].includes(disciplineId))
    ) {
      bonusPct += def.bonusPct || 0;
    }
  });

  // Character-bound equipped items (active persona + optional partner star!)
  const charIdsToCheck = [...new Set([activeCharId, ...(charId && charId !== activeCharId ? [charId] : [])])];
  charIdsToCheck.forEach((cid) => {
    if (cid === 'founder') return;
    const defChar = CHARACTERS.find((c) => c.id === cid);
    if (defChar) bonusPct += getSignatureItemForChar(defChar)?.bonusPct || 0;
    (ow.characters[cid]?.equipped || []).forEach((id) => {
      const g = getCharGearDef(id);
      if (g) bonusPct += g.bonusPct || 0;
    });
  });

  // Player × Character Combo Affinity bonus
  const { bucket: comboB } = ensureComboOwnership(state, pKey, activeCharId);
  const aff = getComboAffinityTier(comboB.affinityXp);
  bonusPct += aff.bonusPct || 0;

  return {
    bonusPct: Math.min(28, bonusPct),
    multiplier: 1 + Math.min(28, bonusPct) / 100,
    affinity: aff
  };
}

export function getScopedHighscoreOverview(state, disciplineId = 'karaoke') {
  const ow = ensureOwnershipLedger(state);
  const p1Rec = ow.players.p1?.disciplines?.[disciplineId] || null;
  const p2Rec = ow.players.p2?.disciplines?.[disciplineId] || null;

  const charRows = Object.entries(ow.characters || {})
    .map(([cid, b]) => {
      const d = b.disciplines?.[disciplineId];
      if (!d || d.plays <= 0) return null;
      return {
        charId: cid,
        charName: getCharDisplayName(cid),
        portrait: CHARACTERS.find((c) => c.id === cid)?.portrait || '',
        ...d
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.bestPct - a.bestPct || b.plays - a.plays);

  const comboRows = Object.entries(ow.combos || {})
    .map(([cid, b]) => {
      const d = b.disciplines?.[disciplineId];
      if (!d || d.plays <= 0) return null;
      return {
        comboId: cid,
        playerKey: b.playerKey,
        playerName: getPlayerDisplayName(state, b.playerKey),
        charId: b.charId,
        charName: getCharDisplayName(b.charId),
        portrait: CHARACTERS.find((c) => c.id === b.charId)?.portrait || '',
        affinity: getComboAffinityTier(b.affinityXp),
        ...d
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.bestPct - a.bestPct || b.plays - a.plays);

  return {
    disciplineId,
    p1Name: getPlayerDisplayName(state, 'p1'),
    p2Name: getPlayerDisplayName(state, 'p2'),
    p1Rec,
    p2Rec,
    charRows,
    comboRows,
    playerCatalog: PLAYER_GEAR_CATALOG,
    charCatalog: CHARACTER_GEAR_CATALOG
  };
}
