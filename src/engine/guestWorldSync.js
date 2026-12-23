// Velvet & Spotlight — 🌍 Guest World Sync & 🧳 Portable Player Passport Engine
// Thoughtfully defines WHAT is saved WHERE and HOW it interacts when synchronizing into another player's world:
//
//   🧳 PORTABLE PLAYER PASSPORT (Travels WITH you into Host's world AND merges cleanly back into your Home World!):
//      • Personal Per-Discipline Elo / MMR & Player Highscores (Solo + Co-Op splits)
//      • Skill Mastery Ladder (XP, Personal Bests, S-Ranks, Pro/GM Medals)
//      • Player-Bound Personal Keepsake Bag & Equipped Charms
//      • Player × Character Combo Highscores & Role Affinity Levels
//      • Personal Comfort Settings (Live vs Auto-Sim), Dating Pref & Golden Turn Tokens
//
//   🌍 HOST WORLD STATE (Lives ONLY in the Host's World — NEVER overwrites your Home World!):
//      • Host's Studio Cash, Venue Tier, Reputation, Active Musical, Empire Franchises
//      • Host's Cast Roster Stats, Character-Bound Wardrobe & Fatigue/Morale
//      • Host's Conscience, Legal Heat & Delayed Future Consequences
//      • Relationship Bonds inside the Host's World
//
//   🎁 GUEST SOUVENIR STIPEND (Fair, non-exploitable reward carried back to your Home World for helping the Host!)

import { ensureDifficultyState } from './difficulty.js';
import { ensureMasteryState } from './mastery.js';
import { ensureCoupleHarmony } from './coupleHarmony.js';
import { ensureOwnershipLedger } from './ownershipLedger.js';
import { applyCharacterSnapshotToState, snapshotCharacterIntoSlot } from './saveSlots.js';
import { getPlayerPersonaDef, logEvent, saveState } from './state.js';

const PASSPORT_KEY = 'velvet_player_passport_v1';
const VISIT_KEY = 'velvet_active_guest_visit_v1';

export const SYNC_BOUNDARY_MATRIX = [
  {
    scope: 'passport',
    icon: '🧳',
    title: 'Travels With You (Portable Passport)',
    color: '#38d399',
    badge: 'SYNCS BOTH WAYS',
    rules: [
      'Your Per-Discipline Elo MMR & Player Highscores (Solo + Together PBs)',
      'Your Skill Mastery XP, Personal Bests, S-Ranks & Grandmaster Medals',
      'Your Player-Bound Personal Bag & Equipped Charms (buyable while visiting too!)',
      'Your Player × Character Combo Highscores & Role Affinity Levels',
      'Your Personal Comfort Mode (Live vs Auto-Sim) & Golden Turn Tokens'
    ]
  },
  {
    scope: 'host_world',
    icon: '🌍',
    title: 'Saved Only in Host\'s World',
    color: '#f0b85b',
    badge: 'HOST WORLD LOCAL',
    rules: [
      'Host\'s Studio Cash, Venue Tier, Active Musical & MyGM / Sports Franchises',
      'Host\'s Cast Roster Stats, Fatigue/Morale & Character-Bound Wardrobe',
      'Host\'s Conscience, Legal Heat & Delayed Future Consequences (won\'t pollute your Home World!)',
      'Romantic / Friendship Bonds formed inside the Host\'s World'
    ]
  },
  {
    scope: 'souvenir',
    icon: '🎁',
    title: 'Brought Back Home On Return',
    color: '#ff7eb6',
    badge: 'SAFE RETURN MERGE',
    rules: [
      'Your Home World remains 100% untouched while you visit another world',
      'Every Mastery XP, MMR gain, New Highscore & Personal Charm merges seamlessly back home',
      'Earn a Guest Co-Op Souvenir Stipend (+$180 per activity helped, up to $1,500) + Reputation!'
    ]
  }
];

function safeClone(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch {
    return null;
  }
}

export function loadSavedPassport() {
  try {
    const raw = localStorage.getItem(PASSPORT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePassportToDisk(passport) {
  try {
    localStorage.setItem(PASSPORT_KEY, JSON.stringify(passport));
  } catch {}
}

export function getActiveGuestVisit() {
  try {
    const raw = localStorage.getItem(VISIT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveActiveGuestVisit(visit) {
  try {
    if (!visit) localStorage.removeItem(VISIT_KEY);
    else localStorage.setItem(VISIT_KEY, JSON.stringify(visit));
  } catch {}
}

// =========================================================================
// 1. EXTRACT PORTABLE PLAYER PASSPORT FROM A STATE SEAT (p1 OR p2)
// =========================================================================
export function extractPlayerPassport(state, seatKey = 'p1') {
  const key = seatKey === 'p2' ? 'p2' : 'p1';
  const ow = ensureOwnershipLedger(state);
  const diff = ensureDifficultyState(state);
  const mast = ensureMasteryState(state);
  const harm = ensureCoupleHarmony(state);
  const playerObj = key === 'p2' ? state.coop?.players?.p2 : state.coop?.players?.p1;
  const persona = getPlayerPersonaDef(state, key);

  // Extract only combos belonging to THIS player seat (normalized without p1::/p2:: prefix so they travel cleanly into any seat!)
  const combosByChar = {};
  Object.values(ow.combos || {}).forEach((cb) => {
    if (cb.playerKey === key && cb.charId) {
      combosByChar[cb.charId] = {
        charId: cb.charId,
        affinityXp: cb.affinityXp || 0,
        plays: cb.plays || 0,
        disciplines: safeClone(cb.disciplines || {})
      };
    }
  });

  const passport = {
    version: 1,
    updatedAt: Date.now(),
    playerName: playerObj?.name || state.playerName || 'Guest',
    romancePref: playerObj?.romancePref || state.romancePref || 'everyone',
    relationshipStyle: playerObj?.relationshipStyle || state.relationshipStyle || 'velvet-court',
    preferredCharId: persona?.id || null,
    autoSimComfort: key === 'p2' ? Boolean(harm.comfort?.p2AutoSim) : Boolean(harm.comfort?.p1AutoSim),
    turnTokens: Number(harm.tokens?.[key] ?? 2),
    personalBag: safeClone(ow.players[key] || { inventory: [], equipped: [], disciplines: {} }),
    taskMmrs: safeClone(diff.byPlayer?.[key]?.tasks || {}),
    tasksByDevice: safeClone(diff.byPlayer?.[key]?.tasksByDevice || {}),
    tasksByDeviceCombo: safeClone(diff.byPlayer?.[key]?.tasksByDeviceCombo || {}),
    masteryRecords: safeClone(mast.records || {}),
    trialMode: mast.trialMode || 'standard',
    combosByChar
  };

  savePassportToDisk(passport);
  return passport;
}

// =========================================================================
// 2. MERGE PORTABLE PASSPORT SAFELY INTO A TARGET SEAT (HOST OR HOME WORLD!)
//    Never clobbers the other seat or the Host's studio/world state!
// =========================================================================
export function mergePassportIntoState(state, passport, targetSeatKey = 'p2', { isReturningHome = false } = {}) {
  if (!state || !passport) return { itemsMerged: 0, recordsUpgraded: 0, mmrsUpdated: 0 };
  const seat = targetSeatKey === 'p2' ? 'p2' : 'p1';
  const ow = ensureOwnershipLedger(state);
  const diff = ensureDifficultyState(state);
  const mast = ensureMasteryState(state);
  const harm = ensureCoupleHarmony(state);

  let itemsMerged = 0;
  let recordsUpgraded = 0;
  let mmrsUpdated = 0;

  // A. Profile & Personal Comfort (applied ONLY to targetSeat!)
  if (state.coop?.players?.[seat]) {
    if (!isReturningHome && passport.playerName) {
      state.coop.players[seat].name = passport.playerName;
    }
    state.coop.players[seat].romancePref = passport.romancePref || state.coop.players[seat].romancePref;
    state.coop.players[seat].relationshipStyle = passport.relationshipStyle || state.coop.players[seat].relationshipStyle;
    // Restore preferred character ONLY if it doesn't collide with the Host's seat character!
    const otherSeat = seat === 'p2' ? 'p1' : 'p2';
    const otherPersona = state.coop.players?.[otherSeat]?.personaId || null;
    if (passport.preferredCharId && passport.preferredCharId !== otherPersona && state.roster?.[passport.preferredCharId]) {
      state.coop.players[seat].personaId = passport.preferredCharId;
    }
  }
  harm.comfort[seat === 'p2' ? 'p2AutoSim' : 'p1AutoSim'] = Boolean(passport.autoSimComfort);
  harm.tokens[seat] = Math.max(Number(harm.tokens[seat] || 0), Number(passport.turnTokens || 2));

  // B. Player-Bound Personal Bag (Union of owned items + preserve equipped!)
  const destBag = ow.players[seat];
  const srcBag = passport.personalBag || { inventory: [], equipped: [], disciplines: {} };
  (srcBag.inventory || []).forEach((itemId) => {
    if (!destBag.inventory.includes(itemId)) {
      destBag.inventory.push(itemId);
      itemsMerged += 1;
    }
  });
  if (Array.isArray(srcBag.equipped) && srcBag.equipped.length > 0) {
    destBag.equipped = srcBag.equipped.filter((id) => destBag.inventory.includes(id)).slice(0, 2);
  }

  // C. Player-Bound Discipline Highscores (Take highest PBs + highest play counts!)
  Object.entries(srcBag.disciplines || {}).forEach(([discId, sRec]) => {
    const cur = destBag.disciplines[discId];
    if (!cur) {
      destBag.disciplines[discId] = safeClone(sRec);
      recordsUpgraded += 1;
    } else {
      if ((sRec.bestPct || 0) > (cur.bestPct || 0)) {
        cur.bestPct = sRec.bestPct;
        cur.bestCharId = sRec.bestCharId || cur.bestCharId;
        cur.bestCharName = sRec.bestCharName || cur.bestCharName;
        recordsUpgraded += 1;
      }
      cur.bestSoloPct = Math.max(cur.bestSoloPct || 0, sRec.bestSoloPct || 0);
      cur.bestCoopPct = Math.max(cur.bestCoopPct || 0, sRec.bestCoopPct || 0);
      cur.plays = Math.max(cur.plays || 0, sRec.plays || 0);
      cur.sRanks = Math.max(cur.sRanks || 0, sRec.sRanks || 0);
    }
  });

  // D. Per-Discipline Elo / MMR (Sync newest match count / rating across tasks, tasksByDevice & tasksByDeviceCombo!)
  const destPd = diff.byPlayer?.[seat];
  const destTasks = destPd?.tasks;
  if (destTasks) {
    Object.entries(passport.taskMmrs || {}).forEach(([taskId, sMmr]) => {
      const cur = destTasks[taskId];
      if (!cur || (sMmr.matches || 0) > (cur.matches || 0) || (sMmr.bestPct || 0) > (cur.bestPct || 0)) {
        destTasks[taskId] = {
          mmr: (sMmr.matches || 0) >= (cur?.matches || 0) ? sMmr.mmr : cur.mmr,
          matches: Math.max(cur?.matches || 0, sMmr.matches || 0),
          wins: Math.max(cur?.wins || 0, sMmr.wins || 0),
          peak: Math.max(cur?.peak || 1000, sMmr.peak || 1000),
          bestPct: Math.max(cur?.bestPct || 0, sMmr.bestPct || 0),
          lastDelta: sMmr.lastDelta || cur?.lastDelta || 0
        };
        mmrsUpdated += 1;
      }
    });
  }
  if (destPd && (passport.tasksByDevice || passport.tasksByDeviceCombo)) {
    const mergeRec = (cur, src) => {
      if (!src || typeof src !== 'object') return cur;
      if (!cur || (src.matches || 0) > (cur.matches || 0)) {
        mmrsUpdated += 1;
        return {
          ...cur,
          ...src,
          matches: Math.max(cur?.matches || 0, src.matches || 0),
          wins: Math.max(cur?.wins || 0, src.wins || 0),
          peak: Math.max(cur?.peak || 1000, src.peak || 1000),
          bestPct: Math.max(cur?.bestPct || 0, src.bestPct || 0)
        };
      }
      return cur;
    };
    Object.entries(passport.tasksByDevice || {}).forEach(([dk, tMap]) => {
      if (!destPd.tasksByDevice) destPd.tasksByDevice = {};
      if (!destPd.tasksByDevice[dk]) destPd.tasksByDevice[dk] = {};
      Object.entries(tMap || {}).forEach(([tid, rec]) => {
        destPd.tasksByDevice[dk][tid] = mergeRec(destPd.tasksByDevice[dk][tid], rec);
      });
    });
    Object.entries(passport.tasksByDeviceCombo || {}).forEach(([dk, tMap]) => {
      if (!destPd.tasksByDeviceCombo) destPd.tasksByDeviceCombo = {};
      if (!destPd.tasksByDeviceCombo[dk]) destPd.tasksByDeviceCombo[dk] = {};
      Object.entries(tMap || {}).forEach(([tid, cMap]) => {
        if (!destPd.tasksByDeviceCombo[dk][tid]) destPd.tasksByDeviceCombo[dk][tid] = {};
        Object.entries(cMap || {}).forEach(([ck, rec]) => {
          destPd.tasksByDeviceCombo[dk][tid][ck] = mergeRec(destPd.tasksByDeviceCombo[dk][tid][ck], rec);
        });
      });
    });
  }

  // E. Skill Mastery Ladder (Merge upward: never lose Mastery XP, S-Ranks or Grandmaster Medals!)
  Object.entries(passport.masteryRecords || {}).forEach(([mId, sRec]) => {
    const cur = mast.records[mId];
    if (!cur) {
      mast.records[mId] = safeClone(sRec);
      recordsUpgraded += 1;
    } else {
      if ((sRec.xp || 0) > (cur.xp || 0) || (sRec.bestScore || 0) > (cur.bestScore || 0)) {
        recordsUpgraded += 1;
      }
      cur.xp = Math.max(cur.xp || 0, sRec.xp || 0);
      cur.plays = Math.max(cur.plays || 0, sRec.plays || 0);
      cur.bestScore = Math.max(cur.bestScore || 0, sRec.bestScore || 0);
      cur.bestStreak = Math.max(cur.bestStreak || 0, sRec.bestStreak || 0);
      cur.sRanks = Math.max(cur.sRanks || 0, sRec.sRanks || 0);
      cur.proClears = Math.max(cur.proClears || 0, sRec.proClears || 0);
      cur.grandmasterClears = Math.max(cur.grandmasterClears || 0, sRec.grandmasterClears || 0);
    }
  });

  // F. Player × Character Combo Highscores & Role Affinity
  Object.entries(passport.combosByChar || {}).forEach(([charId, sCombo]) => {
    const cid = `${seat}::${charId}`;
    const cur = ow.combos[cid];
    if (!cur) {
      ow.combos[cid] = {
        playerKey: seat,
        charId,
        affinityXp: sCombo.affinityXp || 0,
        plays: sCombo.plays || 0,
        disciplines: safeClone(sCombo.disciplines || {})
      };
    } else {
      cur.affinityXp = Math.max(cur.affinityXp || 0, sCombo.affinityXp || 0);
      cur.plays = Math.max(cur.plays || 0, sCombo.plays || 0);
      Object.entries(sCombo.disciplines || {}).forEach(([dId, sd]) => {
        const cd = cur.disciplines[dId];
        if (!cd) cur.disciplines[dId] = safeClone(sd);
        else {
          cd.bestPct = Math.max(cd.bestPct || 0, sd.bestPct || 0);
          cd.bestSoloPct = Math.max(cd.bestSoloPct || 0, sd.bestSoloPct || 0);
          cd.bestCoopPct = Math.max(cd.bestCoopPct || 0, sd.bestCoopPct || 0);
          cd.plays = Math.max(cd.plays || 0, sd.plays || 0);
          cd.sRanks = Math.max(cd.sRanks || 0, sd.sRanks || 0);
        }
      });
    }
  });

  return { itemsMerged, recordsUpgraded, mmrsUpdated };
}

// =========================================================================
// 2B. INITIALIZE A CLEAN UNSYNCHRONIZED FRESH NEW-GAME GUEST SEAT (P2)
//     Leaves Host's P1 seat AND the Guest's Home World / Veteran Passport 100% untouched!
// =========================================================================
export function initFreshUnsyncedGuestSeat(hostState, guestSeatKey = 'p2', guestName = 'Fresh Guest') {
  if (!hostState) return;
  const seat = guestSeatKey === 'p1' ? 'p1' : 'p2';
  const ow = ensureOwnershipLedger(hostState);
  const diff = ensureDifficultyState(hostState);
  const harm = ensureCoupleHarmony(hostState);

  if (hostState.coop?.players?.[seat]) {
    hostState.coop.players[seat].name = guestName || 'Fresh Guest';
    hostState.coop.players[seat].personaId = null;
  }
  ow.players[seat] = { inventory: [], equipped: [], disciplines: {} };
  if (diff.byPlayer?.[seat]) {
    diff.byPlayer[seat].tasks = {};
  }
  // Remove only this seat's old combo entries so it truly plays like a brand-new character join
  Object.keys(ow.combos || {}).forEach((cid) => {
    if (cid.startsWith(`${seat}::`)) delete ow.combos[cid];
  });
  harm.comfort[seat === 'p2' ? 'p2AutoSim' : 'p1AutoSim'] = false;
  harm.tokens[seat] = 2;
}

// =========================================================================
// 3. GUEST VISIT SESSION LIFECYCLE (BEGIN VISIT -> LIVE SYNC -> RETURN HOME!)
//    Supports BOTH:
//      • syncMode = 'synced'   -> Synchronizes Portable Passport + Active Character Save-Slot status!
//      • syncMode = 'unsynced' -> Joins as a Fresh New-Game Guest leaving Home World & Passport untouched!
// =========================================================================
export function beginGuestWorldVisit(
  homeState,
  {
    homeWorldId,
    homeWorldName,
    hostWorldId,
    hostWorldName,
    hostName = 'Host',
    guestSeatKey = 'p2',
    syncMode = 'synced',
    syncedCharPayload = null
  }
) {
  // Always bookmark true Home World (even if hopping from Guest World A -> Guest World B!)
  const existing = getActiveGuestVisit();
  const trueHomeId = existing?.homeWorldId || homeWorldId || 'main';
  const trueHomeName = existing?.homeWorldName || homeWorldName || 'Velvet Main Universe';
  const sourceSeat = existing ? existing.guestSeatKey : 'p1';
  const normalizedMode = syncMode === 'unsynced' ? 'unsynced' : 'synced';

  // Checkpoint current world first!
  saveState(homeState);

  // Only overwrite saved Portable Passport when joining SYNCHRONIZED (never overwrite veteran passport on an unsynced hop!)
  const passport =
    normalizedMode === 'synced'
      ? extractPlayerPassport(homeState, sourceSeat)
      : loadSavedPassport() || null;

  const visit = {
    active: true,
    syncMode: normalizedMode,
    startedAt: Date.now(),
    homeWorldId: trueHomeId,
    homeWorldName: trueHomeName,
    hostWorldId,
    hostWorldName: hostWorldName || hostWorldId,
    hostName: hostName || 'Host',
    guestSeatKey: guestSeatKey === 'p1' ? 'p1' : 'p2',
    syncedCharId: normalizedMode === 'synced' ? syncedCharPayload?.charId || null : null,
    syncedSlotId: normalizedMode === 'synced' ? syncedCharPayload?.slotId || null : null,
    actionsHelped: 0,
    initialMasteryTotalXp: Object.values(passport?.masteryRecords || {}).reduce((s, r) => s + (r.xp || 0), 0),
    initialItemCount: (passport?.personalBag?.inventory || []).length
  };
  saveActiveGuestVisit(visit);
  return { visit, passport };
}

// Called automatically on every save while visiting a Host's World so Synchronized Passport stays 100% live!
export function syncActivePassportTick(activeHostState) {
  const visit = getActiveGuestVisit();
  if (!visit?.active) return null;
  visit.actionsHelped = Math.min(25, (visit.actionsHelped || 0) + 1);
  saveActiveGuestVisit(visit);
  // Unsynchronized Fresh New-Game visits NEVER overwrite your veteran Portable Passport!
  if (visit.syncMode === 'unsynced') return null;
  return extractPlayerPassport(activeHostState, visit.guestSeatKey || 'p2');
}

// Extract final Passport from Host World, clear Visit state, and prepare Return-Home merge into untouched Home World!
export function finishGuestVisitIntoHomeWorld(hostState, homeState) {
  const visit = getActiveGuestVisit();
  if (!visit) return null;

  // Unsynchronized Fresh New-Game Return: keep Home World & Veteran Passport 100% untouched!
  if (visit.syncMode === 'unsynced') {
    logEvent(
      homeState,
      'week',
      `🌱 Returned from unsynchronized Fresh New-Game visit in "${visit.hostWorldName}" — your Home World & Veteran Save-Slots stayed 100% untouched!`
    );
    saveState(homeState);
    saveActiveGuestVisit(null);
    return {
      syncMode: 'unsynced',
      homeWorldId: visit.homeWorldId,
      homeWorldName: visit.homeWorldName,
      hostWorldName: visit.hostWorldName,
      hostName: visit.hostName,
      actionsHelped: visit.actionsHelped || 0,
      masteryXpEarned: 0,
      newItemsBroughtHome: 0,
      recordsUpgraded: 0,
      mmrsUpdated: 0,
      souvenirCash: 0,
      souvenirRep: 0,
      equippedCount: 0,
      syncedCharId: null
    };
  }

  const finalPassport = extractPlayerPassport(hostState, visit.guestSeatKey || 'p2');
  const mergeRes = mergePassportIntoState(homeState, finalPassport, 'p1', { isReturningHome: true });

  // Sync back active Character Save-Slot status if a specific character traveled with you!
  let syncedCharBack = false;
  if (visit.syncedCharId && hostState?.roster?.[visit.syncedCharId] && homeState?.roster?.[visit.syncedCharId]) {
    const updatedSnap = snapshotCharacterIntoSlot(hostState, visit.syncedCharId, visit.syncedSlotId || null);
    if (updatedSnap) {
      applyCharacterSnapshotToState(homeState, visit.syncedCharId, updatedSnap);
      syncedCharBack = true;
    }
  }

  const finalMasteryTotalXp = Object.values(finalPassport.masteryRecords || {}).reduce((s, r) => s + (r.xp || 0), 0);
  const masteryXpEarned = Math.max(0, finalMasteryTotalXp - (visit.initialMasteryTotalXp || 0));
  const newItemsBroughtHome = Math.max(0, (finalPassport.personalBag?.inventory || []).length - (visit.initialItemCount || 0));

  // Fair Guest Co-Op Souvenir Stipend for helping out in another player's world!
  const helped = Math.max(1, visit.actionsHelped || 0);
  const souvenirCash = Math.min(1500, helped * 180);
  const souvenirRep = Math.min(6, Math.max(1, Math.floor(helped / 2)));

  homeState.cash += souvenirCash;
  homeState.reputation = Math.min(100, homeState.reputation + souvenirRep);
  logEvent(
    homeState,
    'week',
    `🏠 Returned from "${visit.hostWorldName}" with Portable Passport synced (+${masteryXpEarned} Mastery XP, +$${souvenirCash} Guest Souvenir Stipend, +${souvenirRep} Rep)!`
  );
  saveState(homeState);
  saveActiveGuestVisit(null);

  return {
    syncMode: 'synced',
    homeWorldId: visit.homeWorldId,
    homeWorldName: visit.homeWorldName,
    hostWorldName: visit.hostWorldName,
    hostName: visit.hostName,
    actionsHelped: visit.actionsHelped || 0,
    masteryXpEarned,
    newItemsBroughtHome,
    recordsUpgraded: mergeRes.recordsUpgraded,
    mmrsUpdated: mergeRes.mmrsUpdated,
    souvenirCash,
    souvenirRep,
    equippedCount: (finalPassport.personalBag?.equipped || []).length,
    syncedCharId: syncedCharBack ? visit.syncedCharId : null
  };
}
