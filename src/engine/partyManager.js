// Velvet & Spotlight — Multi-Device Party Manager & In-Game AI Companion Selector
// Rules:
//   • On PC, every game auto-selects AI Partner UNLESS you have an accepted Online Party OR 2 local players on this device.
//   • Max 2 players per device (1P or 2P local); unlimited multi-device groups (3v3, 4v4, 5v5, 6v6+!)
//   • Fair Fight Scaling: parties > 2 players automatically add matching extra opponents!
//   • AI Companion selection (who talks & flirts with you) NEVER affects or splits your MMR!

import { CHARACTERS } from '../data/characters.js';
import { KAWAII_HERO_CLASSES } from '../data/kawaiiHeroClasses.js';
import { getEvilAlterEgo } from '../data/evilAlterEgos.js';
import { getRegionalProfileForGame, pickRegionWeightedCharacters } from '../data/gameCountryWeights.js';
import { worldPresence } from './worldPresence.js';
import { gamepad } from './gamepad.js';
import { getDeviceProfile } from './deviceProfile.js';
import {
  filterCharactersBySpokenLanguages,
  isCharacterAllowedBySpokenLanguages,
  onSpokenLanguagesChange
} from './languagePreferences.js';

export const AI_COMPANION_RANDOM_ID = 'random';
const AI_COMPANION_KEY = 'velvet_ai_companion_id_v2';
const LOCAL_PLAYERS_KEY = 'velvet_local_device_players_v1';
const ROMANCE_PREF_KEY = 'velvet_romance_pref_v1';
const CHAR_BOND_MODES_KEY = 'velvet_char_bond_modes_v1';

export const ARCADE_ROMANCE_PREF_OPTIONS = [
  { id: 'women', short: '♀ Date Women', label: '♀ Date Women (Men = Friends)' },
  { id: 'men', short: '♂ Date Men', label: '♂ Date Men (Women = Friends)' },
  { id: 'everyone', short: '✦ Open to Everyone', label: '✦ Open to Everyone' },
  { id: 'platonic', short: '🤝 Friends Only', label: '🤝 Friends Only' }
];

const VALID_ROMANCE_PREFS = new Set(['women', 'men', 'everyone', 'platonic']);
const romancePrefListeners = new Set();

export function normalizeRomancePref(pref) {
  const p = String(pref || '').trim().toLowerCase();
  if (p === 'friends' || p === 'friend' || p === 'platonic') return 'platonic';
  if (VALID_ROMANCE_PREFS.has(p)) return p;
  return 'everyone';
}

export function getGlobalRomancePref(state = null) {
  if (state) {
    const key = state.coop?.enabled && state.coop?.activePlayer === 'p2' ? 'p2' : 'p1';
    const fromState = key === 'p2' ? state.coop?.players?.p2?.romancePref : state.romancePref;
    if (fromState && VALID_ROMANCE_PREFS.has(fromState)) return fromState;
  }
  try {
    const saved = localStorage.getItem(ROMANCE_PREF_KEY);
    if (saved && VALID_ROMANCE_PREFS.has(saved)) return saved;
  } catch {}
  return 'everyone';
}

export function setGlobalRomancePref(pref, state = null) {
  const clean = normalizeRomancePref(pref);
  try {
    localStorage.setItem(ROMANCE_PREF_KEY, clean);
  } catch {}
  if (state) {
    const key = state.coop?.enabled && state.coop?.activePlayer === 'p2' ? 'p2' : 'p1';
    if (key === 'p2' && state.coop?.players?.p2) {
      state.coop.players.p2.romancePref = clean;
    } else {
      state.romancePref = clean;
      if (state.coop?.players?.p1) state.coop.players.p1.romancePref = clean;
    }
  }
  romancePrefListeners.forEach((fn) => {
    try { fn(clean); } catch {}
  });
  return clean;
}

export function onRomancePrefChange(listener) {
  if (typeof listener !== 'function') return () => {};
  romancePrefListeners.add(listener);
  return () => romancePrefListeners.delete(listener);
}

export function resolveCharacterGender(charObj = null) {
  if (!charObj) return 'female';
  if (charObj.gender === 'male' || charObj.gender === 'female') return charObj.gender;
  const rawId = String(charObj.voiceCharId || charObj.baseId || charObj.id || '').replace(/^evil_/, '');
  if (rawId) {
    const found = CHARACTERS.find((c) => c.id === rawId);
    if (found?.gender === 'male' || found?.gender === 'female') return found.gender;
  }
  const hay = `${rawId} ${charObj.name || ''} ${charObj.role || ''}`.toLowerCase();
  if (/\b(male|king|lord|warchief|prince|duke|sir|brother|knight_m|paladin_m|balmog|valen|zhaskor|dmitry|taehyun|marco|freder|julian|damien|leo|marcus|rafael|minjae|zayn|viktor|mateo)\b|_m$/i.test(hay)) {
    return 'male';
  }
  return 'female';
}

export function getCharacterBondModeOverride(charId = '', state = null) {
  const cleanId = String(charId || '').replace(/^evil_/, '');
  if (!cleanId) return null;
  const fromRoster =
    state?.roster?.[cleanId]?.bondMode ||
    state?.coop?.p2Bonds?.[cleanId]?.bondMode ||
    state?.relationships?.[cleanId]?.bondMode;
  if (fromRoster === 'friendship' || fromRoster === 'friend') return 'friend';
  if (fromRoster === 'romance') return 'romance';
  try {
    const map = JSON.parse(localStorage.getItem(CHAR_BOND_MODES_KEY) || '{}');
    const saved = map[cleanId];
    if (saved === 'friendship' || saved === 'friend') return 'friend';
    if (saved === 'romance') return 'romance';
  } catch {}
  return null;
}

export function setCharacterBondModeOverride(charId = '', mode = 'auto') {
  const cleanId = String(charId || '').replace(/^evil_/, '');
  if (!cleanId) return;
  try {
    const map = JSON.parse(localStorage.getItem(CHAR_BOND_MODES_KEY) || '{}');
    if (mode === 'friendship' || mode === 'friend') map[cleanId] = 'friend';
    else if (mode === 'romance') map[cleanId] = 'romance';
    else delete map[cleanId];
    localStorage.setItem(CHAR_BOND_MODES_KEY, JSON.stringify(map));
  } catch {}
}

export function syncAllCharacterBondModesFromState(state = null) {
  if (!state || typeof state !== 'object') return;
  try {
    const activeP2 = Boolean(state.coop?.enabled && state.coop?.activePlayer === 'p2');
    const source = activeP2 && state.coop?.p2Bonds ? state.coop.p2Bonds : state.roster || {};
    const map = {};
    for (const [cid, rec] of Object.entries(source)) {
      const m = rec?.bondMode;
      if (m === 'friendship' || m === 'friend') map[cid] = 'friend';
      else if (m === 'romance') map[cid] = 'romance';
    }
    localStorage.setItem(CHAR_BOND_MODES_KEY, JSON.stringify(map));
  } catch {}
}

export function isFlirtAllowedForCharacter(charObj = null, state = null) {
  const pref = getGlobalRomancePref(state);
  if (pref === 'platonic') return false;
  // Respect explicit per-character Friend vs. Romance override too!
  const charId = charObj?.voiceCharId || charObj?.baseId || charObj?.id || '';
  const override = getCharacterBondModeOverride(charId, state);
  if (override === 'friend') return false;
  if (override === 'romance') return true;
  if (pref === 'everyone') return true;
  const gender = resolveCharacterGender(charObj);
  if (pref === 'women') return gender === 'female';
  if (pref === 'men') return gender === 'male';
  return true;
}

const companionListeners = new Set();
let _rolledRandomAlly = null; // { gameId, companion, allyMmr, allyMmrDelta, allyWinRate, allyMatches, allyWins, rolledAt }
onSpokenLanguagesChange(() => {
  _rolledRandomAlly = null;
});

const CLASSIC_MOBA_EXTRA_ALLIES = [
  { id: 'moba_balmond', name: 'Balmog', gender: 'male', flag: '🪓', role: 'Crimson Berserker (MOBA Hero)', archetype: 'Battlefield Fighter', accent: '#ef4444', voiceCharId: 'moba_balmond', aiCategory: 'hero_class' },
  { id: 'moba_estes', name: 'Estelle', gender: 'female', flag: '🌙', role: 'Moonlight Priestess (MOBA Hero)', archetype: 'Devoted Healer', accent: '#34d399', voiceCharId: 'moba_estes', aiCategory: 'hero_class' },
  { id: 'moba_odette', name: 'Odetta', gender: 'female', flag: '🦢', role: 'Swan Princess (MOBA Hero)', archetype: 'Graceful Mage', accent: '#38bdf8', voiceCharId: 'moba_odette', aiCategory: 'hero_class' },
  { id: 'moba_pharsa', name: 'Pharsia', gender: 'female', flag: '🦅', role: 'Wings of Vengeance (MOBA Hero)', archetype: 'Artillery Mage', accent: '#a855f7', voiceCharId: 'moba_pharsa', aiCategory: 'hero_class' },
  { id: 'moba_rafaela', name: 'Raphaela', gender: 'female', flag: '🪽', role: 'Wings of Holiness (MOBA Hero)', archetype: 'Angelic Support', accent: '#fde047', voiceCharId: 'moba_rafaela', aiCategory: 'hero_class' },
  { id: 'moba_vale', name: 'Valen', gender: 'male', flag: '🌪️', role: 'Windtalker (MOBA Hero)', archetype: 'Tempest Mage', accent: '#22d3ee', voiceCharId: 'moba_vale', aiCategory: 'hero_class' },
  { id: 'moba_zhask', name: 'Zhaskor', gender: 'male', flag: '👁️', role: 'King of Swarms (MOBA Hero)', archetype: 'Void Summoner', accent: '#c084fc', voiceCharId: 'moba_zhask', aiCategory: 'hero_class' }
];

// Unified roster of EVERY character in the entire game as a selectable talking AI Ally!
// Includes: ALL Cast + Submissive Africa/Asia + Hale + Cosplayers/Harley + Female Classes + Custom Created + 29 Hero Classes + MOBA Heroes + Evil Mirror Twins!
export function getAllAiCompanions() {
  const list = [];
  const seen = new Set();

  // 1. ALL Cast Characters allowed by the user's selected Spoken Languages!
  const eligibleChars = filterCharactersBySpokenLanguages(CHARACTERS);
  eligibleChars.forEach((c) => {
    if (!c || !c.id || seen.has(c.id)) return;
    seen.add(c.id);
    list.push({
      ...c,
      aiCategory:
        String(c.id).startsWith('cls_') || c.isGameArchetype
          ? 'hero_class'
          : c.isCustom
          ? 'custom'
          : 'cast',
      voiceCharId: c.id
    });
  });

  // 2. ALL 36 Kawaii Hero Classes (Classic Arena/Card/MOBA Heroes — filtered by spoken languages!)
  KAWAII_HERO_CLASSES.forEach((h) => {
    const hid = `hero_${h.id}`;
    if (seen.has(hid)) return;
    const matchingChar =
      CHARACTERS.find((c) => c.id === `cls_${h.id}`) ||
      CHARACTERS.find((c) => c.id === `mlbb_${h.id}_f`) ||
      CHARACTERS.find((c) => c.id === `mlbb_${h.id}_m`) ||
      CHARACTERS.find((c) => String(c.id || '').includes(`_${h.id}`));
    if (!isCharacterAllowedBySpokenLanguages(matchingChar || { id: hid, origin: 'Velvet Arena Classes' })) return;
    seen.add(hid);
    list.push({
      id: hid,
      name: `${h.name} (Hero Class)`,
      gender: matchingChar?.gender || 'female',
      flag: h.icon || '⚔️',
      origin: 'Velvet Arena Classes',
      continent: 'Fantasy',
      role: `${h.role || 'Hero'} · ${h.title || ''}`.trim(),
      archetype: h.title || h.role || 'Hero Class',
      portrait: matchingChar?.portrait || '',
      accent: h.badgeCol || h.accent || '#fde047',
      aiCategory: 'hero_class',
      voiceCharId: matchingChar?.id || 'graxdre',
      isClassHero: true
    });
  });

  // 3. Classic MOBA Heroes (only fallback if full mlbb_* characters aren't present)
  if (!seen.has('mlbb_balmog_m')) {
    CLASSIC_MOBA_EXTRA_ALLIES.forEach((m) => {
      if (seen.has(m.id)) return;
      if (!isCharacterAllowedBySpokenLanguages(m)) return;
      seen.add(m.id);
      list.push({
        ...m,
        origin: 'Land of Dawn',
        continent: 'Fantasy',
        portrait: '',
        isClassHero: true
      });
    });
  }

  // 4. Evil Mirror Alter-Egos for every eligible cast character!
  eligibleChars.forEach((c) => {
    if (!c || !c.id || String(c.id).startsWith('cls_') || c.isGameArchetype) return;
    const ev = getEvilAlterEgo(c.id);
    if (!ev) return;
    const eid = `evil_${c.id}`;
    if (seen.has(eid)) return;
    seen.add(eid);
    list.push({
      id: eid,
      name: ev.name || `Evil ${c.name}`,
      gender: c.gender || 'female',
      flag: '😈',
      origin: `Shadow Mirror · ${c.origin || 'Velvet'}`,
      continent: c.continent || 'Shadow',
      role: ev.title || 'Evil Shadow Twin',
      archetype: 'Evil Mirror Alter-Ego',
      portrait: c.portrait || '',
      accent: ev.accent || '#fb7185',
      aiCategory: 'evil_twin',
      voiceCharId: c.id,
      isEvilTwin: true
    });
  });

  return list;
}

export function getSavedAiCompanionSelection() {
  try {
    const saved = localStorage.getItem(AI_COMPANION_KEY);
    if (!saved || saved === AI_COMPANION_RANDOM_ID) return AI_COMPANION_RANDOM_ID;
    const all = getAllAiCompanions();
    if (all.some((c) => c.id === saved)) return saved;
  } catch {}
  return AI_COMPANION_RANDOM_ID;
}

export function isRandomAiAllyMode() {
  return getSavedAiCompanionSelection() === AI_COMPANION_RANDOM_ID;
}

export function getRolledRandomAiAlly() {
  return _rolledRandomAlly;
}

export function rollRandomAiAllyForGame({
  gameId = '',
  playerMmr = 1000,
  excludeIds = [],
  rng = Math.random
} = {}) {
  const safePlayerMmr = Math.max(600, Math.min(2400, Math.round(Number(playerMmr) || 1000)));
  const prevId = _rolledRandomAlly?.companion?.id || '';
  const allowedPool = filterCharactersBySpokenLanguages(CHARACTERS);
  const pickedList = pickRegionWeightedCharacters(allowedPool, gameId, {
    count: 1,
    excludeIds: [...(excludeIds || []), 'freder', prevId].filter(Boolean),
    preferRealCountryCast: true,
    rng
  });
  const baseChar =
    pickedList[0] ||
    pickRegionWeightedCharacters(allowedPool, gameId, { count: 1, excludeIds: ['freder'], preferRealCountryCast: true, rng })[0] ||
    allowedPool[1] ||
    allowedPool[0] ||
    CHARACTERS[0];

  // Organic slightly-different Ally MMR (-95 .. +105 around player MMR, always at least ±14 off so each ally feels unique!)
  let delta = Math.round((rng() + rng() - 1) * 102);
  if (Math.abs(delta) < 14) {
    delta = (rng() < 0.52 ? 1 : -1) * (15 + Math.floor(rng() * 32));
  }
  const allyMmr = Math.max(600, Math.min(2400, safePlayerMmr + delta));
  const finalDelta = allyMmr - safePlayerMmr;
  const allyMatches = 8 + Math.floor(rng() * 29); // 8..36 games
  const baseWr = 50 + ((allyMmr - 1000) / 1000) * 18 + (rng() + rng() - 1) * 16;
  const targetWr = Math.max(32, Math.min(82, Math.round(baseWr)));
  const allyWins = Math.max(2, Math.min(allyMatches - 1, Math.round((allyMatches * targetWr) / 100)));
  const allyWinRate = Math.round((allyWins / allyMatches) * 100);
  const regionalProfile = getRegionalProfileForGame(gameId);

  const companion = {
    ...baseChar,
    aiCategory: 'random_rolled',
    voiceCharId: baseChar.id,
    isRandomRolled: true,
    rolledGameId: gameId || '',
    rolledAllyMmr: allyMmr,
    rolledAllyMmrDelta: finalDelta,
    rolledAllyWinRate: allyWinRate,
    rolledAllyMatches: allyMatches,
    rolledAllyWins: allyWins,
    rolledRegionalLabel: regionalProfile?.label || ''
  };

  _rolledRandomAlly = {
    gameId: gameId || '',
    companion,
    playerMmr: safePlayerMmr,
    allyMmr,
    allyMmrDelta: finalDelta,
    allyWinRate,
    allyMatches,
    allyWins,
    effectiveTeamMmr: Math.round((safePlayerMmr + allyMmr) / 2),
    regionalLabel: regionalProfile?.label || '',
    rolledAt: Date.now()
  };

  companionListeners.forEach((fn) => {
    try { fn(companion); } catch {}
  });
  return _rolledRandomAlly;
}

export function getActiveAiCompanionId(fallbackId = 'graxdre', { gameId = '' } = {}) {
  const sel = getSavedAiCompanionSelection();
  if (sel === AI_COMPANION_RANDOM_ID) {
    if (!_rolledRandomAlly?.companion || (gameId && _rolledRandomAlly.gameId !== gameId)) {
      rollRandomAiAllyForGame({ gameId, playerMmr: _rolledRandomAlly?.playerMmr || 1000 });
    }
    return _rolledRandomAlly?.companion?.id || fallbackId || 'graxdre';
  }
  return sel || fallbackId || 'graxdre';
}

export function getActiveAiCompanion(fallbackId = 'graxdre', { gameId = '' } = {}) {
  const sel = getSavedAiCompanionSelection();
  if (sel === AI_COMPANION_RANDOM_ID) {
    if (!_rolledRandomAlly?.companion || (gameId && _rolledRandomAlly.gameId !== gameId)) {
      rollRandomAiAllyForGame({ gameId, playerMmr: _rolledRandomAlly?.playerMmr || 1000 });
    }
    if (_rolledRandomAlly?.companion) return _rolledRandomAlly.companion;
  }
  const all = getAllAiCompanions();
  const id = sel !== AI_COMPANION_RANDOM_ID ? sel : fallbackId;
  return all.find((c) => c.id === id) || CHARACTERS[1] || CHARACTERS[0];
}

export function setActiveAiCompanionId(charId, { gameId = '', playerMmr = 1000 } = {}) {
  if (charId === AI_COMPANION_RANDOM_ID) {
    try {
      localStorage.setItem(AI_COMPANION_KEY, AI_COMPANION_RANDOM_ID);
    } catch {}
    const rolled = rollRandomAiAllyForGame({
      gameId: gameId || _rolledRandomAlly?.gameId || '',
      playerMmr: playerMmr || _rolledRandomAlly?.playerMmr || 1000
    });
    return rolled.companion;
  }
  const all = getAllAiCompanions();
  const found = all.find((c) => c.id === charId);
  if (!found) return getActiveAiCompanion();
  try {
    localStorage.setItem(AI_COMPANION_KEY, found.id);
  } catch {}
  companionListeners.forEach((fn) => {
    try { fn(found); } catch {}
  });
  return found;
}

export function onAiCompanionChange(listener) {
  if (typeof listener !== 'function') return () => {};
  companionListeners.add(listener);
  return () => companionListeners.delete(listener);
}

// Strict max 2 players per single device!
export function getLocalDevicePlayers() {
  const gpCount = gamepad?.getCount ? gamepad.getCount() : 0;
  if (gpCount >= 2) return 2;
  try {
    const saved = Number(localStorage.getItem(LOCAL_PLAYERS_KEY) || 1);
    if (saved === 2) return 2;
  } catch {}
  return 1;
}

export function setLocalDevicePlayers(count) {
  const clamped = Math.max(1, Math.min(2, Number(count) || 1));
  try {
    localStorage.setItem(LOCAL_PLAYERS_KEY, String(clamped));
  } catch {}
  if (worldPresence.snapshot?.party) {
    worldPresence.setPartyLocalPlayers(clamped).catch(() => {});
  }
  return clamped;
}

// Compute live Party + Fair-Fight Match Scaling (used across Card Games, MOBA, Dust2, Bug Bomber & Spire!)
export function getActivePartyContext(state = null) {
  const party = worldPresence.snapshot?.party || null;
  const partyMembers = Array.isArray(party?.members) ? party.members : [];
  const inOnlineParty = partyMembers.length >= 2;

  const gpCount = gamepad?.getCount ? gamepad.getCount() : 0;
  const localSetting = getLocalDevicePlayers();
  // On PC, local 2P is ONLY active if 2 controllers are plugged in OR user explicitly chose 2P on this device!
  const localPlayers = Math.max(1, Math.min(2, gpCount >= 2 ? 2 : localSetting));

  const humanCount = inOnlineParty
    ? Math.max(2, Number(party.totalPlayers) || partyMembers.length)
    : localPlayers;

  const hasHumanPartner = humanCount >= 2;
  const teamSize = Math.max(2, humanCount);
  const extraOpponents = Math.max(0, teamSize - 2);
  const hpScale = teamSize / 2;
  const formatLabel = `${teamSize}v${teamSize}`;

  const aiCompanion = getActiveAiCompanion(state?.selectedCharId || 'graxdre');
  const myId = worldPresence.playerId;
  const otherPartyMembers = partyMembers.filter((m) => m.playerId !== myId);

  const allyNames = gpCount >= 2
    ? ['GraxDRE']
    : inOnlineParty
    ? otherPartyMembers.map((m) => m.name)
    : hasHumanPartner
    ? [state?.coop?.players?.p2?.name || 'GraxDRE']
    : [aiCompanion.name];

  const EXTRA_RIVAL_NAMES = [
    'Eclipse Phantom',
    'Void Valkyrie',
    'Obsidian Reaper',
    'Crimson Mirage',
    'Velvet Nemesis',
    'Shadow Archon'
  ];
  const extraEnemyNames = Array.from({ length: extraOpponents }, (_, i) => EXTRA_RIVAL_NAMES[i % EXTRA_RIVAL_NAMES.length]);

  return {
    party,
    partyId: party?.id || '',
    inOnlineParty,
    localPlayers,
    humanCount,
    hasHumanPartner,
    isAiAllyMode: !hasHumanPartner,
    teamSize,
    extraOpponents,
    hpScale,
    formatLabel,
    partyMembers,
    otherPartyMembers,
    allyNames,
    extraEnemyNames,
    aiCompanion,
    incomingInvites: worldPresence.snapshot?.partyIncoming || [],
    outgoingInvites: worldPresence.snapshot?.partyOutgoing || []
  };
}

export async function inviteOnlinePlayerToParty(toId, toName = '', kind = 'invite') {
  const dev = getDeviceProfile({ gamepadCount: gamepad?.getCount ? gamepad.getCount() : 0 });
  return worldPresence.sendPartyInvite({
    toId,
    toName,
    kind,
    localPlayers: getLocalDevicePlayers(),
    deviceLabel: dev?.shortLabel || '🖥️ PC'
  });
}

export async function respondToPartyInvite(inviteId, decision = 'accept') {
  const dev = getDeviceProfile({ gamepadCount: gamepad?.getCount ? gamepad.getCount() : 0 });
  return worldPresence.respondPartyInvite({
    inviteId,
    decision,
    localPlayers: getLocalDevicePlayers(),
    deviceLabel: dev?.shortLabel || '🖥️ PC'
  });
}

export async function syncPartyGameLaunch({ gameId, gameTitle = '', charId = '' }) {
  if (!worldPresence.snapshot?.party) return null;
  return worldPresence.launchPartyGame({ gameId, gameTitle, charId });
}

export async function leaveCurrentParty() {
  return worldPresence.leaveParty();
}
