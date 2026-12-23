// Velvet & Spotlight — 💾 Per-Character Save-Slots & Most-Popular Standard Slot Engine
// Lets players maintain multiple independent Save-Slots for EVERY character:
//   • Assign ANY character to ANY Save-Slot at any time for yourself
//   • Sync/copy current character status into a Save-Slot or into another World
//   • Or switch a character into a Fresh Unsynchronized New-Game Save-Slot cleanly
//   • Live server-tracked popularity automatically crowns the #1 Most Popular Save-Slot as ⭐ STANDARD!

import { CHARACTERS } from '../data/characters.js';
import {
  DEFAULT_CHARACTER_VARIANT_ID,
  buildVariantStatsForChar,
  getCharacterVariantDef
} from '../data/characterVariants.js';
import { ensureCharOwnership, ensureOwnershipLedger } from './ownershipLedger.js';
import { getCharBond, logEvent, saveState } from './state.js';

const SLOTS_STORE_KEY = 'velvet_char_saveslots_v1';

export const DEFAULT_SAVE_SLOTS = [
  { id: 'slot_main', icon: '⭐', label: 'Main Career', desc: 'Your primary ongoing progression & veteran wardrobe.' },
  { id: 'slot_afterhours', icon: '🌙', label: 'After-Hours Sandbox', desc: 'Experimental romance, shadow ops & sandbox builds.' },
  { id: 'slot_fresh', icon: '🌱', label: 'Fresh New Game', desc: 'Clean unsynchronized start with baseline stats & fresh bonds.' },
  { id: 'slot_challenge', icon: '🔥', label: 'Pro Challenge', desc: 'High-stakes speedrun / Grandmaster trial progression.' }
];

function safeClone(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return null;
  }
}

let memoryStore = null;
let cachedPopularity = {
  standardSlotId: 'slot_main',
  slots: DEFAULT_SAVE_SLOTS.map((s, i) => ({ id: s.id, label: s.label, icon: s.icon, uses: Math.max(1, 12 - i * 3) }))
};

function loadStore() {
  if (memoryStore) return memoryStore;
  try {
    const raw = localStorage.getItem(SLOTS_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        memoryStore = {
          customSlots: Array.isArray(parsed.customSlots) ? parsed.customSlots : [],
          byChar: parsed.byChar && typeof parsed.byChar === 'object' ? parsed.byChar : {}
        };
        return memoryStore;
      }
    }
  } catch {}
  memoryStore = { customSlots: [], byChar: {} };
  return memoryStore;
}

function persistStore() {
  try {
    localStorage.setItem(SLOTS_STORE_KEY, JSON.stringify(loadStore()));
  } catch {}
}

export function getAllSaveSlots() {
  const st = loadStore();
  const baseIds = new Set(DEFAULT_SAVE_SLOTS.map((s) => s.id));
  const merged = [
    ...DEFAULT_SAVE_SLOTS,
    ...(st.customSlots || []).filter((s) => s && s.id && !baseIds.has(s.id))
  ];
  const popMap = new Map((cachedPopularity.slots || []).map((p) => [p.id, p]));
  const stdId = getStandardSlotId();
  return merged.map((s) => {
    const pop = popMap.get(s.id);
    return {
      ...s,
      uses: Number(pop?.uses || 0),
      isStandard: s.id === stdId
    };
  });
}

export function getStandardSlotId() {
  return cachedPopularity.standardSlotId || 'slot_main';
}

export function getSaveSlotDef(slotId) {
  return getAllSaveSlots().find((s) => s.id === slotId) || getAllSaveSlots()[0];
}

export async function fetchPopularSaveSlots() {
  try {
    const resp = await fetch('/api/saveslots/popular');
    if (resp.ok) {
      const data = await resp.json();
      if (data.ok && Array.isArray(data.slots)) {
        cachedPopularity = {
          standardSlotId: data.standardSlotId || 'slot_main',
          slots: data.slots
        };
      }
    }
  } catch {}
  return cachedPopularity;
}

export async function reportSaveSlotUsage(slotId, label = '', icon = '💾') {
  // Optimistically bump local count immediately so UI reflects the pick with zero flicker
  const existing = (cachedPopularity.slots || []).find((s) => s.id === slotId);
  if (existing) {
    existing.uses = Number(existing.uses || 0) + 1;
  } else if (slotId) {
    cachedPopularity.slots = [
      ...(cachedPopularity.slots || []),
      { id: slotId, label: label || slotId, icon: icon || '💾', uses: 1 }
    ];
  }
  const sorted = [...(cachedPopularity.slots || [])].sort((a, b) => (b.uses || 0) - (a.uses || 0));
  if (sorted[0]?.id) cachedPopularity.standardSlotId = sorted[0].id;

  try {
    const resp = await fetch('/api/saveslots/use', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slotId, label, icon })
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data.ok && Array.isArray(data.slots)) {
        cachedPopularity = {
          standardSlotId: data.standardSlotId || 'slot_main',
          slots: data.slots
        };
      }
    }
  } catch {}
  return cachedPopularity;
}

export function createCustomSaveSlot({ name, icon = '💾', desc = 'Custom personal character save-slot.' }) {
  const cleanName = String(name || '').trim().slice(0, 28);
  if (!cleanName) return { error: 'Enter a name for your new Save-Slot!' };
  const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 22) || 'custom';
  const id = `slot_${slug}_${Date.now().toString(36).slice(-3)}`;
  const st = loadStore();
  const def = { id, icon: icon || '💾', label: cleanName, desc, isCustom: true };
  st.customSlots.push(def);
  persistStore();
  reportSaveSlotUsage(id, cleanName, def.icon);
  return { ok: true, slot: def };
}

export function getCharActiveSlotId(charId) {
  const st = loadStore();
  return st.byChar?.[charId]?.activeSlotId || getStandardSlotId();
}

export function getCharSavedSlotIds(charId) {
  const st = loadStore();
  return Object.keys(st.byChar?.[charId]?.snapshots || {});
}

// Build a clean baseline New-Game or Basic-Variant snapshot for any character!
function buildFreshCharacterSnapshot(charId, variantId = null) {
  const def = CHARACTERS.find((c) => c.id === charId);
  if (variantId) {
    const vDef = getCharacterVariantDef(variantId);
    return {
      savedAt: Date.now(),
      isFresh: true,
      variantId: vDef.id,
      stats: buildVariantStatsForChar(charId, vDef.id, { blendWithIdentity: false }),
      morale: vDef.morale ?? 82,
      fatigue: vDef.fatigue ?? 0,
      fame: vDef.fame ?? 25,
      signed: false,
      experiences: safeClone(vDef.starterXp || {}),
      charGear: { inventory: [], equipped: [], disciplines: {} },
      bondSnapshot: {
        trust: vDef.starterBond?.trust ?? 14,
        chemistry: vDef.starterBond?.chemistry ?? 14,
        dateStage: 0,
        hangoutStage: 0,
        dynamicRevealed: false
      }
    };
  }
  return {
    savedAt: Date.now(),
    isFresh: true,
    variantId: DEFAULT_CHARACTER_VARIANT_ID,
    stats: safeClone(def?.baseStats || { vocals: 70, acting: 70, stagePresence: 70, dance: 68, reliability: 76 }),
    morale: 78,
    fatigue: 0,
    fame: 15,
    signed: false,
    experiences: {},
    charGear: { inventory: [], equipped: [], disciplines: {} },
    bondSnapshot: { trust: 10, chemistry: 10, dateStage: 0, hangoutStage: 0, dynamicRevealed: false }
  };
}

// Capture a character's current live state into a specific Save-Slot!
export function snapshotCharacterIntoSlot(state, charId, slotId = null) {
  if (!state || !charId || !state.roster?.[charId]) return null;
  const st = loadStore();
  const targetSlot = slotId || getCharActiveSlotId(charId);
  if (!st.byChar[charId]) st.byChar[charId] = { activeSlotId: targetSlot, snapshots: {} };

  const cs = state.roster[charId];
  const bond = getCharBond(state, charId);
  const cOw = ensureCharOwnership(state, charId);

  const snap = {
    savedAt: Date.now(),
    isFresh: false,
    stats: safeClone(cs.stats || {}),
    morale: cs.morale ?? 78,
    fatigue: cs.fatigue ?? 0,
    fame: cs.fame ?? 20,
    signed: Boolean(cs.signed),
    experiences: safeClone(cs.experiences || {}),
    charGear: safeClone({
      inventory: cOw.inventory || [],
      equipped: cOw.equipped || [],
      disciplines: cOw.disciplines || {}
    }),
    bondSnapshot: bond
      ? {
          trust: bond.trust ?? 15,
          chemistry: bond.chemistry ?? 15,
          dateStage: bond.dateStage ?? 0,
          hangoutStage: bond.hangoutStage ?? 0,
          dynamicRevealed: Boolean(bond.dynamicRevealed)
        }
      : null
  };

  st.byChar[charId].snapshots[targetSlot] = snap;
  persistStore();
  return snap;
}

// Apply a snapshot cleanly onto a character in live state
export function applyCharacterSnapshotToState(state, charId, snap) {
  if (!state || !charId || !state.roster?.[charId] || !snap) return false;
  const cs = state.roster[charId];
  if (snap.stats) cs.stats = { ...cs.stats, ...safeClone(snap.stats) };
  if (typeof snap.morale === 'number') cs.morale = snap.morale;
  if (typeof snap.fatigue === 'number') cs.fatigue = snap.fatigue;
  if (typeof snap.fame === 'number') cs.fame = snap.fame;
  if (typeof snap.signed === 'boolean') cs.signed = snap.signed;
  if (snap.experiences) cs.experiences = safeClone(snap.experiences);

  const ow = ensureOwnershipLedger(state);
  if (snap.charGear) {
    ow.characters[charId] = {
      inventory: [...(snap.charGear.inventory || [])],
      equipped: [...(snap.charGear.equipped || [])],
      disciplines: safeClone(snap.charGear.disciplines || {})
    };
  }
  const bond = getCharBond(state, charId);
  if (bond && snap.bondSnapshot) {
    bond.trust = snap.bondSnapshot.trust ?? bond.trust;
    bond.chemistry = snap.bondSnapshot.chemistry ?? bond.chemistry;
    bond.dateStage = snap.bondSnapshot.dateStage ?? bond.dateStage;
    bond.hangoutStage = snap.bondSnapshot.hangoutStage ?? bond.hangoutStage;
    bond.dynamicRevealed = Boolean(snap.bondSnapshot.dynamicRevealed);
  }
  return true;
}

// =========================================================================
// ASSIGN ANY CHARACTER TO ANY SAVE-SLOT AT ALL TIMES!
//   mode:
//     • 'load'         -> Auto-saves outgoing slot, then loads targetSlotId (or initializes fresh if 'slot_fresh')
//     • 'sync_current' -> Copies/Synchronizes character's current live status straight into targetSlotId!
//     • 'fresh'        -> Resets targetSlotId to a clean New-Game start (optionally using variantId!) & switches character into it!
//     • 'variant'      -> Applies a Basic Character Stat Variant directly into targetSlotId (preserving outgoing slot cleanly!)
// =========================================================================
export function assignCharacterToSlot(state, charId, targetSlotId, { mode = 'load', variantId = null } = {}) {
  if (!state?.roster?.[charId]) return { error: 'Character not found in roster.' };
  const st = loadStore();
  const prevSlotId = getCharActiveSlotId(charId);
  const slotDef = getSaveSlotDef(targetSlotId);
  const charDef = CHARACTERS.find((c) => c.id === charId);
  const charName = charDef?.name || charId;

  // 1. Always preserve the outgoing slot first (unless we are intentionally overwriting target with current)
  if (prevSlotId !== targetSlotId || mode === 'fresh' || mode === 'variant') {
    snapshotCharacterIntoSlot(state, charId, prevSlotId);
  }
  if (!st.byChar[charId]) st.byChar[charId] = { activeSlotId: targetSlotId, snapshots: {} };

  let actionSummary = '';
  if (mode === 'sync_current') {
    snapshotCharacterIntoSlot(state, charId, targetSlotId);
    actionSummary = `🔄 Synchronized ${charName}'s live status into [${slotDef.icon} ${slotDef.label}]!`;
  } else if (mode === 'variant') {
    const vDef = getCharacterVariantDef(variantId || DEFAULT_CHARACTER_VARIANT_ID);
    const vSnap = buildFreshCharacterSnapshot(charId, vDef.id);
    // Preserve character's existing owned wardrobe when applying a stat variant to their active slot unless switching to slot_fresh
    if (targetSlotId !== 'slot_fresh') {
      const cOw = ensureCharOwnership(state, charId);
      vSnap.charGear = safeClone({
        inventory: cOw.inventory || [],
        equipped: cOw.equipped || [],
        disciplines: cOw.disciplines || {}
      });
      vSnap.signed = Boolean(state.roster[charId].signed);
    }
    st.byChar[charId].snapshots[targetSlotId] = vSnap;
    applyCharacterSnapshotToState(state, charId, vSnap);
    actionSummary = `🧬 Applied Basic Variant [${vDef.icon} ${vDef.label}] to ${charName} in [${slotDef.icon} ${slotDef.label}]!`;
  } else if (mode === 'fresh') {
    const freshSnap = buildFreshCharacterSnapshot(charId, variantId || null);
    st.byChar[charId].snapshots[targetSlotId] = freshSnap;
    applyCharacterSnapshotToState(state, charId, freshSnap);
    const vTag = variantId ? ` using ${getCharacterVariantDef(variantId).label}` : '';
    actionSummary = `🌱 Assigned ${charName} to Fresh New-Game state${vTag} in [${slotDef.icon} ${slotDef.label}] (previous slot safely saved)!`;
  } else {
    const existing = st.byChar[charId].snapshots[targetSlotId];
    if (existing) {
      applyCharacterSnapshotToState(state, charId, existing);
      actionSummary = `💾 Loaded ${charName}'s saved state from [${slotDef.icon} ${slotDef.label}]!`;
    } else if (targetSlotId === 'slot_fresh') {
      const freshSnap = buildFreshCharacterSnapshot(charId, variantId || null);
      st.byChar[charId].snapshots[targetSlotId] = freshSnap;
      applyCharacterSnapshotToState(state, charId, freshSnap);
      actionSummary = `🌱 Started fresh unsynchronized state for ${charName} in [${slotDef.icon} ${slotDef.label}]!`;
    } else {
      snapshotCharacterIntoSlot(state, charId, targetSlotId);
      actionSummary = `💾 Bound ${charName} to [${slotDef.icon} ${slotDef.label}] (snapshot created)!`;
    }
  }

  st.byChar[charId].activeSlotId = targetSlotId;
  persistStore();
  reportSaveSlotUsage(slotDef.id, slotDef.label, slotDef.icon);
  logEvent(state, 'week', actionSummary);
  saveState(state);

  return {
    ok: true,
    charId,
    charName,
    slotDef,
    prevSlotId,
    mode,
    variantId,
    summary: actionSummary
  };
}

// Export/Import character status for Synchronized Cross-World Travel!
export function exportCharacterStatusForSync(state, charId) {
  if (!charId || !state?.roster?.[charId]) return null;
  const activeSlotId = getCharActiveSlotId(charId);
  const snap = snapshotCharacterIntoSlot(state, charId, activeSlotId);
  return { charId, slotId: activeSlotId, snapshot: snap };
}

export function applySyncedCharacterIntoHostWorld(state, payload) {
  if (!payload?.charId || !payload?.snapshot) return false;
  return applyCharacterSnapshotToState(state, payload.charId, payload.snapshot);
}
