// Velvet & Spotlight — 🧙‍♂️🌲🔥 VELVET GATHERING 2v2 (MAGIC: THE GATHERING TWO-HEADED GIANT)
// Authentic 5-Color Magic: The Gathering 2v2 Co-Op with Shared 30 Team Life, Lands & Smart Auto-Tapper,
// Mega-Ramp Green Druid & Golgari Dark Druid, True Declare Attackers & Declare Blockers Combat,
// Instants / Combat Tricks (Giant Growth, Lightning Bolt, Doom Blade, Dark Ritual, Putrefy),
// Trample / Flying / Reach / First Strike / Deathtouch / Lifelink / Vigilance / Haste / Hexproof,
// Per-Device MMR Scaling & Full PC / Phone Touch / 1P & 2P Xbox Controller Support!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { bindMgQolToolbar, renderMgQolToolbarHtml } from '../engine/minigameAssists.js';
import {
  clearActiveMatchMmrBanner,
  getArenaAiProfile,
  recordMatchStreakOutcome,
  rollDynamicOpponentMmr,
  setActiveMatchMmrBanner
} from '../engine/teamArenaMmr.js';
import { getActiveMmrDeviceKey, getMmrDeviceMeta } from '../engine/difficulty.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import {
  KAWAII_HERO_CLASSES,
  renderKawaiiHeroSvg
} from '../data/kawaiiHeroClasses.js';
import {
  ALL_MTG_SELECTABLE_DECKS,
  MTG_ARCHETYPE_DECKS,
  MTG_COLORS,
  formatManaCostHtml,
  getMtgArchetypeForHero,
  getMtgDeckClass
} from '../data/magic2v2Cards.js';
import {
  aiChooseAttackers,
  assignBlocker,
  autoAssignBlockers,
  cancelDeclareAttackersToMain1,
  canCreatureAttack,
  canCreatureBlockAttacker,
  canCreatureTapForMana,
  canPlayMtgCard,
  chooseSmartTargetForMtgCard,
  clearAllBlockers,
  computeSmartAttackers,
  confirmAttackers,
  createMagic2v2Match,
  drainMtgEvents,
  effPow,
  effTgh,
  endMtgTurn,
  enterDeclareAttackersPhase,
  executeSingleMtgAiMainAction,
  getBlockedAttackerForBlocker,
  getSeatAvailableManaSummary,
  hasKw,
  isManaGainerCreature,
  isPureShortTermManaBurstCard,
  mtgCardNeedsTarget,
  playMtgCardFromHand,
  resolveCombatDamage,
  selectAllAttackers,
  simulateCombatLane,
  solveManaPayment,
  sortMtgSeatHand,
  tapCreatureForMana,
  toggleAttacker
} from '../engine/magic2v2Engine.js';
import { burstGoldConfetti, screenAuraFlash, spawnFloater, triggerAaaShowtimeCurtain } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  announceAiHeroPickFlirt,
  announceAiLobbyFlirt,
  announceAiSearchingFlirt,
  createAllyHypeSession,
  renderAiFlirtBannerCardHtml
} from '../engine/allyHypeAnnouncer.js';
import { getActiveAiCompanion, getActivePartyContext, getRolledRandomAiAlly, isRandomAiAllyMode, onAiCompanionChange, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';

const P1_MTG_HERO_KEY = 'velvet_mtg2v2_p1_hero_v1';
const P2_MTG_HERO_KEY = 'velvet_mtg2v2_p2_hero_v1';
const MTG_AUTO_COMBAT_KEY = 'velvet_mtg2v2_auto_combat_v1';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let lastRolledMtgP1 = '';
let lastRolledMtgP2 = '';

function getSavedMtgHero(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    if (v === 'random' || (v && ALL_MTG_SELECTABLE_DECKS.some((h) => h.id === v))) return v;
  } catch {}
  return fallback;
}

function saveMtgHero(key, id) {
  try { localStorage.setItem(key, id); } catch {}
}

let activeMtgCleanup = null;
export function cleanupMagic2v2() {
  if (typeof activeMtgCleanup === 'function') {
    try { activeMtgCleanup(); } catch {}
    activeMtgCleanup = null;
  }
}

export function mountMagic2v2Game(container, opts = {}) {
  cleanupMagic2v2();
  applyGameOrientation('arcade_magic_2v2');

  const {
    charDef,
    coop = false,
    partyCtx: passedPartyCtx = null,
    p1Name = 'Freder',
    p2Name = 'GraxDRE',
    arenaMatch = null,
    skillCalibration = null,
    getComboMmr = null,
    getTopComboMmrs = null,
    getGlobalTopComboMmrs = null,
    onComplete = null
  } = opts;

  const partyCtx = passedPartyCtx || getActivePartyContext();
  const baseMmr = Number(arenaMatch?.mmr || skillCalibration?.mmr || 1000);
  let mmr = baseMmr;
  let mmrMatchup = opts.mmrMatchup || null;
  let enemyMmr = Number(mmrMatchup?.enemyMmr || opts.enemyMmr || baseMmr);
  let aiProfile = getArenaAiProfile(enemyMmr);
  const devMeta = getMmrDeviceMeta(getActiveMmrDeviceKey());
  const activeComp0 = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_magic_2v2' });
  let activeAllyCharId = activeComp0?.id || charDef?.id || 'graxdre';
  let evilDuo =
    Array.isArray(arenaMatch?.rivals) && arenaMatch.rivals.length >= 2
      ? arenaMatch.rivals
      : getEvilRivalDuo('arcade_magic_2v2', activeAllyCharId);
  const auto2P = Boolean(
    partyCtx.hasHumanPartner ||
    coop ||
    arenaMatch?.mode === 'xbox_2pad' ||
    arenaMatch?.seats?.blue2?.type === 'human_local' ||
    (gamepad?.getCount ? gamepad.getCount() >= 2 : false)
  );
  let partnerLabel = auto2P
    ? (arenaMatch?.seats?.blue2?.name || partyCtx.allyNames?.[0] || p2Name)
    : (activeComp0?.name || charDef?.name || p2Name);

  // Default to Green Mega-Ramp Druid + Golgari Dark Druid so players feel MTG Ramp immediately!
  let selectedP1HeroId = getSavedMtgHero(P1_MTG_HERO_KEY, 'druid');
  let selectedP2HeroId = getSavedMtgHero(P2_MTG_HERO_KEY, 'dark_druid');
  if (selectedP2HeroId !== 'random' && selectedP2HeroId === selectedP1HeroId) {
    selectedP2HeroId = selectedP1HeroId === 'dark_druid' ? 'druid' : 'dark_druid';
  }
  let activeBattleP1HeroId = '';
  let activeBattleP2HeroId = '';

  function resolveConcreteMtgDeckId(id, avoidIds = []) {
    if (id !== 'random' && ALL_MTG_SELECTABLE_DECKS.some((h) => h.id === id)) return id;
    const pool = ALL_MTG_SELECTABLE_DECKS.filter((h) => !avoidIds.includes(h.id));
    const src = pool.length ? pool : ALL_MTG_SELECTABLE_DECKS;
    return src[Math.floor(Math.random() * src.length)].id;
  }
  let previewEnemyHeroIds =
    Array.isArray(opts.mmrMatchup?.previewEnemyHeroIds) && opts.mmrMatchup.previewEnemyHeroIds.length >= 2
      ? [...opts.mmrMatchup.previewEnemyHeroIds]
      : null;

  function ensurePreviewEnemyHeroes({ forceReroll = false } = {}) {
    if (!forceReroll && Array.isArray(previewEnemyHeroIds) && previewEnemyHeroIds.length >= 2) {
      return previewEnemyHeroIds;
    }
    const pool = ALL_MTG_SELECTABLE_DECKS.filter((h) => h.id !== selectedP1HeroId && h.id !== selectedP2HeroId);
    const e1 = pool[Math.floor(Math.random() * pool.length)] || ALL_MTG_SELECTABLE_DECKS[0];
    const pool2 = pool.filter((h) => h.id !== e1.id);
    const e2 = pool2[Math.floor(Math.random() * pool2.length)] || ALL_MTG_SELECTABLE_DECKS[1];
    previewEnemyHeroIds = [e1.id, e2.id];
    return previewEnemyHeroIds;
  }

  function getActiveMtgComboInfo(overrideP1 = null, overrideP2 = null) {
    const raw1 = overrideP1 || selectedP1HeroId;
    const raw2 = overrideP2 || selectedP2HeroId;
    const p1Cls = raw1 === 'random' ? { id: 'random', icon: '🎲', name: 'Random Deck' } : getMtgDeckClass(raw1);
    const p2Cls = raw2 === 'random' ? { id: 'random', icon: '🎲', name: 'Random Deck' } : getMtgDeckClass(raw2);
    const key = `${p1Cls.id}+${p2Cls.id}`;
    const label = `${p1Cls.icon} ${p1Cls.name} + ${p2Cls.icon} ${p2Cls.name}`;
    const entry = typeof getComboMmr === 'function' ? getComboMmr(key, label) : null;
    const comboMmr = Number(entry?.mmr || baseMmr || 1000);
    const wins = Math.max(0, Number(entry?.wins) || 0);
    const matches = Math.max(wins, Number(entry?.matches) || 0);
    const winRate = matches > 0 ? Math.round((wins / matches) * 100) : null;
    return { key, label, mmr: comboMmr, wins, matches, winRate, rank: entry?.rank || null };
  }
  {
    const initCombo = getActiveMtgComboInfo();
    mmr = initCombo.mmr;
    aiProfile = getArenaAiProfile(mmr);
  }
  let p2HumanMode = auto2P;
  let pickingSlot = 'p1';
  let deckFilter = 'all'; // 'all' | 'archetypes' | 'classes'
  let cursorIdx = Math.max(0, ALL_MTG_SELECTABLE_DECKS.findIndex((h) => h.id === selectedP1HeroId));

  let screenMode = 'select'; // 'select' | 'battle'
  let game = null;
  let paused = false;
  let finished = false;
  let completionSent = false;
  let pendingCompleteTimer = null;
  let flushPendingComplete = null;
  let aiTimer = null;
  let autoEndTimer = null;
  let autoLandTimer = null;
  let deferredRenderTimer = null;
  let watchdogTimer = null;
  let lastPhaseSig = '';
  let lastPhaseChangedAt = Date.now();
  let redActionsThisTurn = 0;
  let pointerDownInStage = false;
  let pointerDownAt = 0;
  let clickGraceUntil = 0;
  const isPointerHeld = () => {
    const now = Date.now();
    if (pointerDownInStage) {
      if (now - pointerDownAt > 650) {
        pointerDownInStage = false;
        pointerDownAt = 0;
      } else {
        return true;
      }
    }
    return now < clickGraceUntil;
  };
  let pendingAutoLandSig = '';
  let autoCombatEnabled = true;
  try {
    if (localStorage.getItem(MTG_AUTO_COMBAT_KEY) === '0') autoCombatEnabled = false;
  } catch {}
  let hype = null;
  let destroyed = false;

  // Interactive states during battle:
  // pendingSpell: null | { seatId, cardUid, targetMode }
  // selectedBlockerUid: null | string (when Blue is blocking Red's attack!)
  let pendingSpell = null;
  let selectedBlockerUid = null;
  let manualBackToMain1Turn = -1; // Prevents auto-jumping back to Attack if player deliberately hit Back to Main 1
  let kbSeatId = 'p1'; // Which human seat responds to PC keyboard 1-8 shortcuts ('p1' | 'p2')
  let bannerText = 'Play a Land, Ramp up your Mana, and summon Colossal Titans!';
  let pad1Idx = 0;
  let pad2Idx = 0;
  let pad1Active = false;
  let pad2Active = false;

  const COMBAT_LANE_COLORS = ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#fb923c', '#c084fc', '#2dd4bf', '#f87171'];

  let unbindToolbar = null;
  let unbindKey = null;

  function clearAutoLandTimer() {
    pendingAutoLandSig = '';
    if (autoLandTimer) {
      clearTimeout(autoLandTimer);
      autoLandTimer = null;
    }
  }

  function clearAutoEndTimer() {
    if (autoEndTimer) {
      clearTimeout(autoEndTimer);
      autoEndTimer = null;
    }
  }

  // Only clears the AI opponent / partner timer (NEVER kills human auto-land or auto-advance timers!)
  function clearAiTimer() {
    if (aiTimer) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
  }

  // Full stop for pause, restart, exit, or match finish
  function clearAllTimers() {
    clearAutoLandTimer();
    clearAutoEndTimer();
    clearAiTimer();
    if (deferredRenderTimer) {
      clearTimeout(deferredRenderTimer);
      deferredRenderTimer = null;
    }
  }

  function findObviousBestLandPlayForSeat(seatId) {
    const seat = game?.seats?.[seatId];
    if (!seat || !seat.isHuman || seat.landPlayedThisTurn) return null;
    const lands = (seat.hand || []).filter((c) => c.type === 'land' && canPlayMtgCard(game, seatId, c));
    if (!lands.length) return null;

    // Deduplicate candidate lands by their color production signature (e.g. "B,G" vs "G")
    const bySig = new Map();
    lands.forEach((l) => {
      const prod = [...new Set(l.produces || ['G'])].sort();
      const sig = prod.join(',');
      if (!bySig.has(sig)) bySig.set(sig, { land: l, prod, set: new Set(prod) });
    });
    const unique = [...bySig.values()];

    // Case 1: Only 1 unique land type in hand -> always obvious!
    if (unique.length === 1) {
      return { land: unique[0].land, reason: 'only land choice' };
    }

    // Case 2: Strict superset untapped Dual Land (in Velvet Gathering dual lands enter untapped with 0 drawback,
    // so e.g. Overgrown Tomb [B,G] strictly dominates basic Forest [G] or Swamp [B]!)
    const allHandColors = new Set();
    unique.forEach((u) => u.prod.forEach((c) => allHandColors.add(c)));
    const strictSuperset = unique.find((u) => [...allHandColors].every((c) => u.set.has(c)));
    if (strictSuperset) {
      return { land: strictSuperset.land, reason: 'untapped dual covers all colors' };
    }

    // Analyze team's current board colors (lands + mana dorks) vs colored pip demands across Blue hands!
    const team = game.teams.blue;
    const boardColCount = { W: 0, U: 0, B: 0, R: 0, G: 0 };
    (team.lands || []).forEach((l) => (l.produces || []).forEach((c) => { boardColCount[c] = (boardColCount[c] || 0) + 1; }));
    (team.creatures || []).forEach((cr) => (cr.manaTap || []).forEach((c) => { boardColCount[c] = (boardColCount[c] || 0) + 1; }));

    const maxNeed = { W: 0, U: 0, B: 0, R: 0, G: 0 };
    const totalPips = { W: 0, U: 0, B: 0, R: 0, G: 0 };
    const friendlySeats = ['p1', 'p2'].map((sid) => game.seats[sid]).filter(Boolean);
    friendlySeats.forEach((s) => {
      (s.hand || []).forEach((c) => {
        if (c.type === 'land' || !c.cost) return;
        ['W', 'U', 'B', 'R', 'G'].forEach((col) => {
          const req = c.cost[col] || 0;
          if (req > maxNeed[col]) maxNeed[col] = req;
          totalPips[col] += req;
        });
      });
    });

    // Case 3a: Check if EXACTLY ONE candidate land unlocks a playable non-land card right now THIS turn!
    const humanSeats = p2HumanMode ? ['p1', 'p2'] : ['p1'];
    const canCastNow = (sid, c) => c.type !== 'land' && canPlayMtgCard(game, sid, c);
    const alreadyCastableCount = humanSeats.reduce(
      (sum, sid) => sum + (game.seats[sid]?.hand || []).filter((c) => canCastNow(sid, c)).length,
      0
    );
    const unlockScores = unique.map((u) => {
      const dummy = { uid: '__probe_land__', produces: u.prod, tapped: false };
      team.lands.push(dummy);
      let afterCount = 0;
      try {
        afterCount = humanSeats.reduce(
          (sum, sid) => sum + (game.seats[sid]?.hand || []).filter((c) => canCastNow(sid, c)).length,
          0
        );
      } finally {
        const idx = team.lands.indexOf(dummy);
        if (idx >= 0) team.lands.splice(idx, 1);
      }
      return { u, gained: Math.max(0, afterCount - alreadyCastableCount) };
    });
    const unlockers = unlockScores.filter((x) => x.gained > 0);
    if (unlockers.length === 1) {
      return { land: unlockers[0].u.land, reason: 'unlocks play this turn' };
    }

    // Case 3b/3c: Compare color deficits across colors produced by lands in hand
    const handColList = [...allHandColors];
    const missingColors = handColList.filter((col) => (boardColCount[col] || 0) < (maxNeed[col] || 0));

    // If ONLY ONE needed color is still missing -> clearly best choice (prefer dual producing it, else basic)
    if (missingColors.length === 1) {
      const targetCol = missingColors[0];
      const matches = unique.filter((u) => u.set.has(targetCol));
      if (matches.length >= 1) {
        matches.sort((a, b) => b.prod.length - a.prod.length || (totalPips[b.prod[0]] || 0) - (totalPips[a.prod[0]] || 0));
        return { land: matches[0].land, reason: `fixes needed ${MTG_COLORS[targetCol]?.name || targetCol} mana` };
      }
    }

    // If ZERO needed colors are missing (all pips in hand are already satisfied on board) -> auto-play best mana balancer!
    if (missingColors.length === 0) {
      const ranked = [...unique].sort((a, b) => {
        if (b.prod.length !== a.prod.length) return b.prod.length - a.prod.length;
        const scoreU = (u) => u.prod.reduce((acc, col) => acc + (totalPips[col] || 0) * 3 - (boardColCount[col] || 0), 0);
        return scoreU(b) - scoreU(a);
      });
      return { land: ranked[0].land, reason: 'optimal mana balance' };
    }

    // Otherwise 2+ genuinely needed colors are competing (e.g. holding Forest + Swamp while needing both G & B) -> Real Decision!
    return null;
  }

  function hasPendingSingleLandAutoPlay() {
    if (!game || game.status !== 'playing' || game.turnTeam !== 'blue') return false;
    if (game.phase !== 'main1' && game.phase !== 'main2') return false;
    const humanSeats = p2HumanMode ? ['p1', 'p2'] : ['p1'];
    return humanSeats.some((sid) => Boolean(findObviousBestLandPlayForSeat(sid)));
  }

  function scheduleAutoLandIfSingleChoice() {
    if (destroyed || paused || finished || screenMode !== 'battle') {
      clearAutoLandTimer();
      return;
    }
    if (!game || game.status !== 'playing' || game.turnTeam !== 'blue') {
      clearAutoLandTimer();
      return;
    }
    if (game.phase !== 'main1' && game.phase !== 'main2') {
      clearAutoLandTimer();
      return;
    }
    if (pendingSpell || selectedBlockerUid) {
      clearAutoLandTimer();
      return;
    }

    const humanSeats = p2HumanMode ? ['p1', 'p2'] : ['p1'];
    const targetSeatId = humanSeats.find((sid) => Boolean(findObviousBestLandPlayForSeat(sid)));
    if (!targetSeatId) {
      clearAutoLandTimer();
      return;
    }
    const pick = findObviousBestLandPlayForSeat(targetSeatId);
    const sig = `${game.turnNum}:${game.phase}:${targetSeatId}:${pick?.land?.uid || ''}`;
    // Keep already-scheduled timer running instead of resetting it on every intermediate render!
    if (autoLandTimer && pendingAutoLandSig === sig) return;

    clearAutoLandTimer();
    pendingAutoLandSig = sig;
    autoLandTimer = setTimeout(() => {
      autoLandTimer = null;
      pendingAutoLandSig = '';
      if (destroyed || paused || finished || screenMode !== 'battle') return;
      if (container.querySelector('[data-open="1"]') || isPointerHeld()) {
        setTimeout(() => { if (!destroyed && !paused && !finished) scheduleAutoLandIfSingleChoice(); }, 350);
        return;
      }
      if (!game || game.status !== 'playing' || game.turnTeam !== 'blue') return;
      if (game.phase !== 'main1' && game.phase !== 'main2') return;
      if (pendingSpell || selectedBlockerUid) return;
      const fresh = findObviousBestLandPlayForSeat(targetSeatId);
      if (!fresh?.land) return;
      if (playMtgCardFromHand(game, targetSeatId, fresh.land.uid, null)) {
        manualBackToMain1Turn = -1;
        if (targetSeatId === 'p1') pad1Idx = 0;
        else pad2Idx = 0;
        bannerText = `${fresh.land.icon} Auto-played ${fresh.land.name} (${fresh.reason})!`;
        processEvents();
        render({ background: true });
        if (!aiTimer) scheduleAiIfNeeded();
      }
    }, 260);
  }

  function hasRecommendedBlueAttackers() {
    if (!game) return false;
    const smart = computeSmartAttackers(game, 'blue');
    if (smart.attackerUids.length > 0) return true;
    return game.teams.blue.creatures.some(
      (c) => canCreatureAttack(game, c) && !isManaGainerCreature(c)
    );
  }

  function hasAnyHumanPlayableCard() {
    if (!game || game.status !== 'playing') return true;
    const humanSeats = p2HumanMode ? ['p1', 'p2'] : ['p1'];
    return humanSeats.some((sid) => game.seats[sid]?.hand.some((c) => canPlayMtgCard(game, sid, c)));
  }

  function isWaitingOnAiPartnerFreeLand() {
    if (!game || p2HumanMode || game.turnTeam !== 'blue') return false;
    if (game.phase !== 'main1' && game.phase !== 'main2') return false;
    const p2 = game.seats.p2;
    return Boolean(p2 && !p2.landPlayedThisTurn && p2.hand.some((c) => c.type === 'land'));
  }

  function scheduleAutoAdvanceIfIdle() {
    clearAutoEndTimer();
    if (destroyed || paused || finished || screenMode !== 'battle') return;
    if (!game || game.status !== 'playing') return;
    if (pendingSpell || selectedBlockerUid) return;

    // A. Red Turn -> Declare Blockers:
    //    - Always auto-resolve if 0 red attackers remain OR Blue has 0 legal blockers & 0 playable Instants.
    //    - When Auto-Combat is ON, also auto-resolve shortly after Smart Auto-Block assigns blocks (unless Blue holds a playable Instant)!
    if (game.turnTeam === 'red' && game.phase === 'declare_blockers') {
      const redAttackers = (game.combat.attackers || [])
        .map((uid) => game.teams.red.creatures.find((m) => m.uid === uid))
        .filter(Boolean);
      const blueHasLegalBlockers =
        redAttackers.length > 0 &&
        game.teams.blue.creatures.some((b) => !b.tapped && redAttackers.some((a) => canCreatureBlockAttacker(b, a)));
      const blueHasInstant = hasAnyHumanPlayableCard();
      const shouldAutoResolveDefense =
        redAttackers.length === 0 ||
        (!blueHasLegalBlockers && !blueHasInstant) ||
        (autoCombatEnabled && game._blueAutoBlockedOnce && !blueHasInstant);
      if (shouldAutoResolveDefense) {
        const defDelay = redAttackers.length === 0 ? 340 : !blueHasLegalBlockers ? 540 : 920;
        autoEndTimer = setTimeout(() => {
          autoEndTimer = null;
          if (destroyed || paused || finished || screenMode !== 'battle') return;
          if (container.querySelector('[data-open="1"]')) {
            setTimeout(() => { if (!destroyed && !paused && !finished) scheduleAutoAdvanceIfIdle(); }, 450);
            return;
          }
          if (!game || game.status !== 'playing' || game.turnTeam !== 'red' || game.phase !== 'declare_blockers') return;
          if (pendingSpell || selectedBlockerUid) return;
          if (blueHasLegalBlockers && (!autoCombatEnabled || hasAnyHumanPlayableCard())) return;
          game._blueAutoBlockedOnce = false;
          try {
            resolveCombatDamage(game);
            processEvents();
          } catch (err) {
            console.warn('[MTG2v2] red combat resolve recovery:', err);
            if (game && game.status === 'playing' && game.phase === 'declare_blockers') game.phase = 'main2';
          }
          render({ background: true });
          scheduleAiIfNeeded();
        }, defDelay);
      }
      return;
    }

    if (game.turnTeam !== 'blue') return;

    // B. Blue Turn -> Declare Blockers (after Red locked blocks): if Blue has NO playable Instants left, auto-resolve combat!
    if (game.phase === 'declare_blockers' && game._redBlocksLocked) {
      if (hasAnyHumanPlayableCard()) return;
      autoEndTimer = setTimeout(() => {
        autoEndTimer = null;
        if (destroyed || paused || finished || screenMode !== 'battle') return;
        if (container.querySelector('[data-open="1"]')) {
          setTimeout(() => { if (!destroyed && !paused && !finished) scheduleAutoAdvanceIfIdle(); }, 450);
          return;
        }
        if (!game || game.status !== 'playing' || game.turnTeam !== 'blue' || game.phase !== 'declare_blockers') return;
        if (!game._redBlocksLocked || pendingSpell || hasAnyHumanPlayableCard()) return;
        game._redBlocksLocked = false;
        try {
          resolveCombatDamage(game);
          processEvents();
        } catch (err) {
          console.warn('[MTG2v2] blue combat resolve recovery:', err);
          if (game && game.status === 'playing' && game.phase === 'declare_blockers') game.phase = 'main2';
        }
        bannerText = game.status === 'playing' ? '🌙 Main Phase 2 — Cast post-combat spells or End Turn!' : bannerText;
        render({ background: true });
        scheduleAiIfNeeded();
      }, 480);
      return;
    }

    // C. Blue Turn -> Declare Attackers:
    //    - If 0 creatures can legally attack right now, auto-skip out of combat.
    //    - If Auto-Combat is ON, automatically launch Smart Attack (or skip combat if holding blockers is optimal)!
    if (game.phase === 'declare_attackers') {
      const readyCount = game.teams.blue.creatures.filter((c) => canCreatureAttack(game, c)).length;
      if (readyCount > 0 && !autoCombatEnabled) return;
      autoEndTimer = setTimeout(() => {
        autoEndTimer = null;
        if (destroyed || paused || finished || screenMode !== 'battle') return;
        if (container.querySelector('[data-open="1"]')) {
          setTimeout(() => { if (!destroyed && !paused && !finished) scheduleAutoAdvanceIfIdle(); }, 450);
          return;
        }
        if (!game || game.status !== 'playing' || game.turnTeam !== 'blue' || game.phase !== 'declare_attackers') return;
        const curReady = game.teams.blue.creatures.some((c) => canCreatureAttack(game, c));
        if (curReady && !autoCombatEnabled) return;
        if (curReady && autoCombatEnabled) {
          const smart = computeSmartAttackers(game, 'blue');
          game.combat.attackers = [...smart.attackerUids];
          game._redBlocksLocked = false;
          confirmAttackers(game);
          processEvents();
          bannerText =
            game.phase === 'declare_blockers'
              ? smart.isLethal
                ? `🔥 Auto-Combat LETHAL STRIKE (${smart.attackerUids.length})!`
                : `⚔️ Auto-Combat Smart Attack (${smart.attackerUids.length}) — Evil Squad blocking…`
              : '🛡️ Auto-Combat holds blockers — skipping to Main 2!';
          audio.playSpark();
        } else {
          game.combat.attackers = [];
          confirmAttackers(game);
          processEvents();
        }
        render({ background: true });
        scheduleAiIfNeeded();
      }, 380);
      return;
    }

    // D. Blue Turn -> Main 1 & Main 2: auto-advance whenever player can play NOTHING!
    if (hasPendingSingleLandAutoPlay()) return;
    if (isWaitingOnAiPartnerFreeLand()) {
      if (!aiTimer) scheduleAiIfNeeded();
      return;
    }
    if (game.phase !== 'main1' && game.phase !== 'main2') return;
    if (game.phase === 'main1' && manualBackToMain1Turn === game.turnNum) return;
    if (hasAnyHumanPlayableCard()) return;

    const delayMs = game.phase === 'main1' ? 520 : 480;
    autoEndTimer = setTimeout(() => {
      autoEndTimer = null;
      if (destroyed || paused || finished || screenMode !== 'battle') return;
      if (container.querySelector('[data-open="1"]') || isPointerHeld()) {
        setTimeout(() => { if (!destroyed && !paused && !finished) scheduleAutoAdvanceIfIdle(); }, 380);
        return;
      }
      if (!game || game.status !== 'playing' || game.turnTeam !== 'blue') return;
      if (pendingSpell || selectedBlockerUid) return;
      if (hasPendingSingleLandAutoPlay()) return;
      if (isWaitingOnAiPartnerFreeLand()) {
        if (!aiTimer) scheduleAiIfNeeded();
        return;
      }
      if (game.phase !== 'main1' && game.phase !== 'main2') return;
      if (game.phase === 'main1' && manualBackToMain1Turn === game.turnNum) return;
      if (hasAnyHumanPlayableCard()) return;

      // Let AI Partner spend any leftover Shared Team Mana cleanly before advancing phase!
      if (!p2HumanMode) {
        letAiPartnerSpendSharedMana();
        if (game.status !== 'playing') { render({ background: true }); return; }
        // If partner cast unlocked a human card (e.g. draw / ritual / ramp), stay in Main phase!
        if (hasAnyHumanPlayableCard()) { render({ background: true }); return; }
      }

      if (game.phase === 'main1') {
        const smart = computeSmartAttackers(game, 'blue');
        const hasRealNonDork = game.teams.blue.creatures.some(
          (c) => canCreatureAttack(game, c) && !isManaGainerCreature(c)
        );
        if (autoCombatEnabled) {
          if (smart.attackerUids.length > 0) {
            enterDeclareAttackersPhase(game);
            game.combat.attackers = [...smart.attackerUids];
            game._redBlocksLocked = false;
            confirmAttackers(game);
            processEvents();
            bannerText = smart.isLethal
              ? `🔥 AUTO-COMBAT LETHAL ALPHA STRIKE (${smart.attackerUids.length})!!`
              : `⚔️ Auto-Combat Smart Attack (${smart.attackerUids.length}) — Evil Squad blocking…`;
            audio.playSpark();
            render({ background: true });
            scheduleAiIfNeeded();
            return;
          }
          // Auto-Combat says holding blockers is optimal (or 0 ready attackers) -> auto-end turn cleanly!
          bannerText = '🛡️ Auto-Combat holds blockers — auto-ending turn!';
          endMtgTurn(game);
          game._redBlocksLocked = false;
          game._blueAutoBlockedOnce = false;
          manualBackToMain1Turn = -1;
          processEvents();
          bannerText = '👹 Evil Squad Turn…';
          render({ background: true });
          scheduleAiIfNeeded();
          return;
        }
        if (smart.attackerUids.length > 0) {
          enterDeclareAttackersPhase(game);
          game.combat.attackers = [...smart.attackerUids];
          bannerText = smart.isLethal
            ? `🔥 LETHAL ALPHA STRIKE READY (${smart.attackerUids.length})! Click ⚔️ Launch Attack!`
            : `⚔️ No cards left — Smart Attack ready (${smart.attackerUids.length})! Toggle attackers or click ⚔️ Launch Attack!`;
          audio.playSpark();
          render({ background: true });
          return;
        }
        if (hasRealNonDork) {
          enterDeclareAttackersPhase(game);
          game.combat.attackers = [];
          bannerText = '🛡️ No cards left — Smart Attack holds blockers! Click creatures to force-attack or hit ⏭️ Skip Combat.';
          audio.playClick();
          render({ background: true });
          return;
        }
        // No attackers (or only a blocked 1/1 mana dork) -> auto-end turn cleanly!
        bannerText = '✨ No cards or attacks left — auto-ending turn!';
        endMtgTurn(game);
        game._redBlocksLocked = false;
        game._blueAutoBlockedOnce = false;
        manualBackToMain1Turn = -1;
        processEvents();
        bannerText = '👹 Evil Squad Turn…';
        render({ background: true });
        scheduleAiIfNeeded();
        return;
      }

      if (game.phase === 'main2') {
        bannerText = '✨ No actions left — auto-ending turn!';
        endMtgTurn(game);
        game._redBlocksLocked = false;
        game._blueAutoBlockedOnce = false;
        manualBackToMain1Turn = -1;
        processEvents();
        bannerText = '👹 Evil Squad Turn…';
        render({ background: true });
        scheduleAiIfNeeded();
      }
    }, delayMs);
  }

  function pickEnemyHeroes() {
    const pool = ALL_MTG_SELECTABLE_DECKS.filter((h) => h.id !== selectedP1HeroId && h.id !== selectedP2HeroId);
    const e1 = pool[Math.floor(Math.random() * pool.length)] || ALL_MTG_SELECTABLE_DECKS[0];
    const pool2 = pool.filter((h) => h.id !== e1.id);
    const e2 = pool2[Math.floor(Math.random() * pool2.length)] || ALL_MTG_SELECTABLE_DECKS[2];
    return [e1.id, e2.id];
  }

  function renderKwPills(cr) {
    const out = [];
    if (hasKw(cr, 'trample')) out.push('<span class="mtg-kw is-trample">🦶 TRAMPLE</span>');
    if (cr.flying) out.push('<span class="mtg-kw is-fly">🪽 FLY</span>');
    if (cr.reach) out.push('<span class="mtg-kw is-reach">🏹 REACH</span>');
    if (hasKw(cr, 'firstStrike')) out.push('<span class="mtg-kw is-fs">⚡ 1ST</span>');
    if (cr.deathtouch) out.push('<span class="mtg-kw is-dt">☠️ DEATH</span>');
    if (cr.lifelink) out.push('<span class="mtg-kw is-ll">💖 LIFE</span>');
    if (cr.vigilance) out.push('<span class="mtg-kw is-vig">🛡️ VIG</span>');
    if (cr.haste) out.push('<span class="mtg-kw is-haste">🔥 HASTE</span>');
    if (cr.hexproof) out.push('<span class="mtg-kw is-hex">💠 HEX</span>');
    if (cr.manaTap) out.push(`<span class="mtg-kw is-dork">💎 +${cr.manaTap.map((c) => MTG_COLORS[c]?.icon || '🌲').slice(0, 2).join('')}</span>`);
    return out.join('');
  }

  function getCardColorTheme(colors = ['G']) {
    if (colors.length >= 2) return 'is-gold';
    return `is-col-${colors[0] || 'G'}`;
  }

  function processEvents() {
    if (!game) return;
    const evs = drainMtgEvents(game);
    try {
      const stageEl = container.querySelector('.mtg2-arena') || container;
      const rect = stageEl?.getBoundingClientRect ? stageEl.getBoundingClientRect() : null;
      const fxX = (ratio) => (rect && rect.width > 0 ? rect.left + rect.width * ratio : window.innerWidth * ratio);
      const fxY = (ratio) => (rect && rect.height > 0 ? rect.top + rect.height * ratio : window.innerHeight * ratio);

      const redDeaths = [];
      let blueFaceDmgTaken = 0;
      let redFaceDmgDealt = 0;
      let redCreatureDmgDealt = 0;
      let blueBigSummon = false;
      let blueRamp = false;
      let blueHumanCast = false;

      evs.forEach((ev) => {
        if (ev.kind === 'auto_ritual') {
          audio.playSpark();
          spawnFloater(`${ev.icon || '🕯️'} AUTO ${ev.cardName}!`, { x: fxX(0.5), y: fxY(0.68), color: '#c084fc' });
        } else if (ev.kind === 'play_land' || ev.kind === 'ramp_land' || ev.kind === 'dork_mana') {
          audio.playSpark();
          if (ev.kind === 'ramp_land') {
            spawnFloater(`${ev.icon || '🌲'} RAMP!`, { x: fxX(0.5), y: fxY(0.62), color: '#4ade80' });
            if (ev.team === 'blue') blueRamp = true;
          } else if (ev.kind === 'dork_mana') {
            const ico = MTG_COLORS[ev.color]?.icon || '🌲';
            spawnFloater(`+1 ${ico} MANA!`, { x: fxX(0.5), y: fxY(0.62), color: '#fde047' });
          }
        } else if (ev.kind === 'summon' || ev.kind === 'cast_spell') {
          audio.playClick();
          if (ev.kind === 'summon' && ev.team === 'blue') {
            const cr = game.teams.blue.creatures.find((c) => c.uid === ev.creatureUid);
            if (cr && effPow(cr) >= 6) blueBigSummon = true;
          } else if (ev.kind === 'cast_spell' && ev.seatId === 'p1') {
            blueHumanCast = true;
          }
        } else if (ev.kind === 'creature_die') {
          if (ev.team === 'red') redDeaths.push(ev);
        } else if (ev.kind === 'team_dmg') {
          audio.playHit();
          if (ev.team === 'red') redFaceDmgDealt += Number(ev.amount) || 0;
          else if (ev.team === 'blue') blueFaceDmgTaken += Number(ev.amount) || 0;
          spawnFloater(`-${ev.amount} ❤️`, {
            x: fxX(0.5),
            y: fxY(ev.team === 'red' ? 0.16 : 0.76),
            color: '#fb7185'
          });
        } else if (ev.kind === 'team_heal') {
          audio.playSpark();
          spawnFloater(`+${ev.amount} 💚`, {
            x: fxX(0.58),
            y: fxY(ev.team === 'red' ? 0.16 : 0.76),
            color: '#4ade80'
          });
        } else if (ev.kind === 'creature_dmg') {
          audio.playHit();
          if (ev.team === 'red') redCreatureDmgDealt += Math.min(20, Number(ev.amount) || 0);
        } else if (ev.kind === 'game_over') {
          finishMatch(ev.winner === 'blue');
        }
      });

      // AAA Multi-Kill Announcements + Live Match Mood + Personality AI Ally + Opponent Reactions!
      if (hype && game.status === 'playing') {
        hype.setMatchState({
          myHp: game.teams.blue.hp,
          myMaxHp: game.teams.blue.maxHp,
          enemyHp: game.teams.red.hp,
          enemyMaxHp: game.teams.red.maxHp
        });
        if (blueFaceDmgTaken >= 4) {
          hype.onPlayerHurt({
            amount: blueFaceDmgTaken,
            myHp: game.teams.blue.hp,
            myMaxHp: game.teams.blue.maxHp,
            sourceName: game.seats.e1?.archTitle || 'Rival'
          });
          if (game.teams.blue.hp > 0 && game.teams.blue.hp <= 12) {
            hype.tactical('card_low_hp', { cooldownMs: 18000 });
          }
        }
        // Helpful Magic Lethal Detector!
        if (game.turnTeam === 'blue' && (game.phase === 'main1' || game.phase === 'declare_attackers')) {
          const readyPower = game.teams.blue.creatures
            .filter((cr) => canCreatureAttack(game, cr))
            .reduce((s, cr) => s + effPow(cr), 0);
          const enemyBlockers = game.teams.red.creatures.filter((cr) => !cr.tapped).length;
          if (readyPower >= game.teams.red.hp && (enemyBlockers === 0 || readyPower >= game.teams.red.hp + enemyBlockers * 4)) {
            hype.tactical('card_lethal', { cooldownMs: 16000 });
          }
        }
        if (game.turnTeam === 'red' && game.phase === 'declare_blockers' && game.combat.attackers.length > 0) {
          const incPow = game.combat.attackers
            .map((uid) => game.teams.red.creatures.find((c) => c.uid === uid))
            .filter(Boolean)
            .reduce((s, c) => s + effPow(c), 0);
          if (incPow >= 7) {
            hype.tactical('mtg_big_attack', { cooldownMs: 14000 });
          }
        }
        if (redDeaths.length > 0) {
          const wipe = game.teams.red.creatures.length === 0 && redDeaths.length >= 2;
          hype.onKill({
            count: redDeaths.length,
            wipe,
            victimName: redDeaths[0]?.name || 'Enemy Creature',
            killerName: p1Name
          });
          if (game.turnTeam === 'red' && blueFaceDmgTaken === 0 && redDeaths.length === 1) {
            hype.onGoodMove({ kind: 'block', bannerTitle: '🛡️ PERFECT BLOCK!!', bannerSub: `${redDeaths[0].name} crushed on defense!`, bannerTone: 'emerald', forceFlirt: true });
          }
        }
        if (redFaceDmgDealt > 0) {
          hype.onDamage({ amount: redFaceDmgDealt, isFace: true, sourceName: game.seats.p1.archTitle, singleThreshold: 5, burstThreshold: 8, massiveThreshold: 11 });
        } else if (redCreatureDmgDealt >= 6 && redDeaths.length === 0) {
          hype.onDamage({ amount: redCreatureDmgDealt, isFace: false, singleThreshold: 6, burstThreshold: 9, massiveThreshold: 14 });
        }
        if (redDeaths.length === 0 && redFaceDmgDealt < 5) {
          if (blueBigSummon) {
            hype.onGoodMove({ kind: 'big_play', forceFlirt: true });
          } else if (blueRamp) {
            hype.onGoodMove({ kind: 'ramp' });
          } else if (blueHumanCast) {
            hype.onGoodMove({ kind: 'good_move' });
          }
        }
      }
    } catch (err) {
      console.warn('[MTG2v2] processEvents error:', err);
      if (evs.some((ev) => ev?.kind === 'game_over') && !finished) {
        const goEv = evs.find((ev) => ev?.kind === 'game_over');
        finishMatch(goEv?.winner === 'blue');
      }
    }
  }

  function finishMatch(won) {
    if (finished) return;
    finished = true;
    clearAllTimers();
    recordMatchStreakOutcome('arcade_magic_2v2', Boolean(won));
    if (won) hype?.onVictory();
    else hype?.onDefeat();
    const blueHp = game?.teams?.blue?.hp || 0;
    const totalDmg = (game?.seats?.p1?.dmgDealt || 0) + (game?.seats?.p2?.dmgDealt || 0);
    const score = won ? Math.min(100, Math.round(78 + blueHp * 0.7)) : Math.max(24, Math.min(62, Math.round(28 + totalDmg * 0.8)));

    if (won) {
      audio.playFanfare();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.4, 34);
      screenAuraFlash('emerald');
    } else {
      audio.playWarning();
      screenAuraFlash('romance');
    }
    render();

    if (!completionSent && typeof onComplete === 'function') {
      completionSent = true;
      const combo = getActiveMtgComboInfo(activeBattleP1HeroId || selectedP1HeroId, activeBattleP2HeroId || selectedP2HeroId);
      const outcomeText = won
        ? `🏆 Victory! ${game.seats.p1.archTitle} & ${game.seats.p2.archTitle} dominated Magic 2v2 (${blueHp}/${game.teams.blue.maxHp} Team HP left)!`
        : `💔 Defeat! Evil Planeswalkers won in Turn ${game.turnNum}. Ramp faster and crush them next match!`;
      const payload = {
        kind: 'arcade_magic_2v2',
        won,
        pct: score,
        score,
        grade: gradeFromScore(score),
        coopBonus: p2HumanMode,
        mmrComboKey: combo.key,
        mmrComboLabel: combo.label,
        teamMmr: mmr,
        opponentMmr: enemyMmr,
        alreadyVoicedOutcome: true,
        p1Score: game?.seats?.p1?.dmgDealt || 0,
        p2Score: game?.seats?.p2?.dmgDealt || 0,
        teamScore: totalDmg,
        outcomeSummary: outcomeText,
        summary: outcomeText
      };
      let flushed = false;
      const flushResult = () => {
        if (flushed || destroyed) return;
        flushed = true;
        if (pendingCompleteTimer) {
          clearTimeout(pendingCompleteTimer);
          pendingCompleteTimer = null;
        }
        try { onComplete(payload); } catch {}
      };
      flushPendingComplete = flushResult;
      pendingCompleteTimer = setTimeout(flushResult, 1450);
    }
  }

  function startMatch({ fromRematch = false, alreadyRolledAlly = false } = {}) {
    clearAllTimers();
    saveMtgHero(P1_MTG_HERO_KEY, selectedP1HeroId);
    saveMtgHero(P2_MTG_HERO_KEY, selectedP2HeroId);
    activeBattleP1HeroId = resolveConcreteMtgDeckId(selectedP1HeroId, [lastRolledMtgP1]);
    activeBattleP2HeroId = resolveConcreteMtgDeckId(selectedP2HeroId, [activeBattleP1HeroId, lastRolledMtgP2]);
    lastRolledMtgP1 = activeBattleP1HeroId;
    lastRolledMtgP2 = activeBattleP2HeroId;
    const combo = getActiveMtgComboInfo(activeBattleP1HeroId, activeBattleP2HeroId);
    mmr = combo.mmr;
    let rolledAllyForMatch = !p2HumanMode && isRandomAiAllyMode() ? getRolledRandomAiAlly() : null;
    if (fromRematch && !alreadyRolledAlly && !p2HumanMode && isRandomAiAllyMode()) {
      rolledAllyForMatch = rollRandomAiAllyForGame({ gameId: 'arcade_magic_2v2', playerMmr: mmr });
      if (rolledAllyForMatch?.companion) {
        partnerLabel = rolledAllyForMatch.companion.name;
        activeAllyCharId = rolledAllyForMatch.companion.id;
      }
    } else if (!p2HumanMode) {
      const curComp = getActiveAiCompanion(activeAllyCharId || charDef?.id || 'graxdre', { gameId: 'arcade_magic_2v2' });
      if (curComp) {
        partnerLabel = curComp.name;
        activeAllyCharId = curComp.id;
      }
    }
    const prevSig = `${combo.key}:${mmr}:${combo.wins}:${combo.matches}`;
    mmrMatchup =
      !fromRematch && mmrMatchup && mmrMatchup._comboSig === prevSig && mmrMatchup.enemyWinRate !== undefined
        ? mmrMatchup
        : !fromRematch && opts.mmrMatchup && Math.abs((opts.mmrMatchup.teamMmr || 0) - mmr) <= 15 && opts.mmrMatchup.enemyWinRate !== undefined
        ? {
            ...opts.mmrMatchup,
            teamMmr: mmr,
            delta: (opts.mmrMatchup.enemyMmr || mmr) - mmr,
            _comboSig: prevSig
          }
        : rollDynamicOpponentMmr({
            teamMmr: mmr,
            allyMmr: rolledAllyForMatch?.allyMmr || null,
            allyName: rolledAllyForMatch?.companion?.name || '',
            allyFlag: rolledAllyForMatch?.companion?.flag || '',
            allyMmrDelta: rolledAllyForMatch?.allyMmrDelta ?? null,
            allyWinRate: rolledAllyForMatch?.allyWinRate ?? null,
            allyMatches: rolledAllyForMatch?.allyMatches ?? null,
            gameId: 'arcade_magic_2v2',
            teamWins: combo.wins,
            teamMatches: combo.matches
          });
    mmrMatchup._comboSig = prevSig;
    enemyMmr = mmrMatchup.enemyMmr;
    aiProfile = mmrMatchup.enemyProf || getArenaAiProfile(enemyMmr);
    setActiveMatchMmrBanner(mmrMatchup);
    redActionsThisTurn = 0;
    lastPhaseSig = '';
    lastPhaseChangedAt = Date.now();
    flushPendingComplete = null;
    if (pendingCompleteTimer) { clearTimeout(pendingCompleteTimer); pendingCompleteTimer = null; }
    if (fromRematch) {
      evilDuo = getEvilRivalDuo('arcade_magic_2v2', activeAllyCharId || charDef?.id || 'graxdre');
    }
    const [e1HeroId, e2HeroId] = ensurePreviewEnemyHeroes({ forceReroll: fromRematch });
    const liveParty = getActivePartyContext();
    game = createMagic2v2Match({
      p1HeroId: activeBattleP1HeroId,
      p2HeroId: activeBattleP2HeroId,
      e1HeroId,
      e2HeroId,
      p1Name,
      p2Name: partnerLabel,
      e1Name: evilDuo?.[0]?.name || 'Shadow Mage',
      e2Name: evilDuo?.[1]?.name || 'Shadow Warlord',
      p2IsHuman: p2HumanMode,
      teamSize: liveParty.teamSize,
      allyNames: liveParty.allyNames,
      extraEnemyNames: liveParty.extraEnemyNames,
      mmr: enemyMmr
    });
    screenMode = 'battle';
    paused = false;
    finished = false;
    completionSent = false;
    pendingSpell = null;
    selectedBlockerUid = null;
    manualBackToMain1Turn = -1;
    kbSeatId = 'p1';
    pad1Idx = 0;
    pad2Idx = 0;
    if (hype) hype.destroy();
    hype = createAllyHypeSession({
      allyName: partnerLabel,
      allyIcon: game.seats.p2.heroIcon || '💖',
      allyCharId: activeAllyCharId || charDef?.id || null,
      enemyName: evilDuo?.[0]?.name || 'Elena Vance',
      enemyIcon: evilDuo?.[0]?.flag || '⚔️',
      enemyCharId: evilDuo?.[0]?.voiceCharId || evilDuo?.[0]?.id || null,
      enemies: evilDuo,
      isAiAlly: !p2HumanMode,
      gameId: 'arcade_magic_2v2',
      rapidWindowMs: 4200,
      announceStart: true
    });
    bannerText = `Turn 1 · Play a Land (${game.seats.p1.archTitle}) & summon creatures!`;
    audio.playSuccess();
    render();
    try {
      const host = container.querySelector('.mtg2-arena') || container;
      triggerAaaShowtimeCurtain(host, '🧙‍♂️ VELVET GATHERING 2v2', `${game.seats.p1.archTitle} & ${game.seats.p2.archTitle}`);
    } catch {}
    scheduleAiIfNeeded();
  }

  // Automatic AI Partner & Enemy Duo Turn Runner!
  function scheduleAiIfNeeded() {
    clearAiTimer();
    if (destroyed || !game || game.status !== 'playing' || paused) return;

    const mmrSkill = Math.max(0.25, Math.min(0.95, Number(aiProfile?.skill ?? 0.55)));
    const allySkill = Math.max(0.45, Math.min(0.92, mmrSkill + 0.08));

    // 1. Blue Turn — AI Partner (P2) immediately plays their FREE Land Drop into the SHARED Team Mana Pool
    //    (without stealing the human player's shared mana mid-turn! Leftover mana is spent via 🤝 Partner Cast or before phase advance!)
    if (game.turnTeam === 'blue' && !p2HumanMode && (game.phase === 'main1' || game.phase === 'main2')) {
      const p2 = game.seats.p2;
      if (!p2.landPlayedThisTurn && p2.hand.some((c) => c.type === 'land')) {
        aiTimer = setTimeout(() => {
          aiTimer = null;
          if (destroyed || paused || !game || game.status !== 'playing') return;
          try {
            executeSingleMtgAiMainAction(game, 'p2', allySkill, { landsOnly: true });
            processEvents();
          } catch (err) {
            console.warn('[MTG2v2] partner land recovery:', err);
          }
          render({ background: true });
        }, 380);
        return;
      }
    }

    // 2. Blue Attacks -> Red AI assigns optimal MTG Blockers automatically!
    if (game.turnTeam === 'blue' && game.phase === 'declare_blockers') {
      if (game.combat.attackers.length === 0) {
        game._redBlocksLocked = false;
        resolveCombatDamage(game);
        processEvents();
        render({ background: true });
        scheduleAiIfNeeded();
        return;
      }
      const blueHasInstant = ['p1', 'p2'].some((sid) => game.seats[sid].isHuman && game.seats[sid].hand.some((c) => c.type === 'instant' && canPlayMtgCard(game, sid, c)));
      if (!game._redBlocksLocked) {
        aiTimer = setTimeout(() => {
          aiTimer = null;
          if (destroyed || paused || !game || game.status !== 'playing') return;
          if (game.turnTeam !== 'blue' || game.phase !== 'declare_blockers') return;
          try {
            autoAssignBlockers(game, 'red', mmrSkill);
            game._redBlocksLocked = true;
            const anyRedBlocked = Object.values(game.combat.blocks || {}).some((arr) => arr && arr.length > 0);
            bannerText = blueHasInstant
              ? '⚡ Evil Squad blocked! Inspect matchups below, cast an Instant, or click 💥 Resolve Combat!'
              : anyRedBlocked
              ? '🛡️ Evil Squad blocked! Resolving Combat Damage…'
              : '💥 Unblocked! Resolving Combat Damage…';
            render({ background: true });
            if (!blueHasInstant) {
              aiTimer = setTimeout(() => {
                aiTimer = null;
                if (destroyed || paused || !game || game.status !== 'playing') return;
                if (game.turnTeam !== 'blue' || game.phase !== 'declare_blockers') return;
                game._redBlocksLocked = false;
                try {
                  resolveCombatDamage(game);
                  processEvents();
                } catch (err) {
                  console.warn('[MTG2v2] blue combat step recovery:', err);
                  if (game.phase === 'declare_blockers') game.phase = 'main2';
                }
                bannerText = game.status === 'playing' ? '🌙 Main Phase 2 — Cast post-combat spells or End Turn!' : bannerText;
                render({ background: true });
                scheduleAiIfNeeded();
              }, anyRedBlocked ? 950 : 600);
            }
          } catch (err) {
            console.warn('[MTG2v2] red blocker assign recovery:', err);
            game._redBlocksLocked = false;
            resolveCombatDamage(game);
            render({ background: true });
          }
        }, 460);
      } else if (!blueHasInstant) {
        // Red already locked blocks and Blue has no Instants (e.g., after Blue cast an Instant!) -> resolve cleanly!
        aiTimer = setTimeout(() => {
          aiTimer = null;
          if (destroyed || paused || !game || game.status !== 'playing') return;
          if (game.turnTeam !== 'blue' || game.phase !== 'declare_blockers') return;
          game._redBlocksLocked = false;
          try {
            resolveCombatDamage(game);
            processEvents();
          } catch (err) {
            console.warn('[MTG2v2] post-instant combat recovery:', err);
            if (game.phase === 'declare_blockers') game.phase = 'main2';
          }
          bannerText = game.status === 'playing' ? '🌙 Main Phase 2 — Cast post-combat spells or End Turn!' : bannerText;
          render({ background: true });
          scheduleAiIfNeeded();
        }, 560);
      }
      return;
    }

    // 3. Red Enemy Turn!
    if (game.turnTeam === 'red') {
      // During Red's Declare Blockers, AUTOMATICALLY run Tournament Auto-Block for Blue so matchups appear immediately!
      if (game.phase === 'declare_blockers') {
        const redAttackers = game.combat.attackers
          .map((uid) => game.teams.red.creatures.find((m) => m.uid === uid))
          .filter(Boolean);
        if (redAttackers.length === 0) {
          game._blueAutoBlockedOnce = false;
          resolveCombatDamage(game);
          processEvents();
          render({ background: true });
          scheduleAiIfNeeded();
          return;
        }
        const blueHasLegalBlockers = game.teams.blue.creatures.some(
          (b) => !b.tapped && redAttackers.some((a) => canCreatureBlockAttacker(b, a))
        );
        const blueHasInstant = ['p1', 'p2'].some((sid) => game.seats[sid].isHuman && game.seats[sid].hand.some((c) => c.type === 'instant' && canPlayMtgCard(game, sid, c)));
        if (!blueHasLegalBlockers && !blueHasInstant) {
          bannerText = '⚔️ Incoming Evil Attack (no legal blockers) — taking damage…';
          aiTimer = setTimeout(() => {
            aiTimer = null;
            if (destroyed || paused || !game || game.status !== 'playing') return;
            if (game.turnTeam !== 'red' || game.phase !== 'declare_blockers') return;
            game._blueAutoBlockedOnce = false;
            try {
              resolveCombatDamage(game);
              processEvents();
            } catch (err) {
              console.warn('[MTG2v2] unblocked red attack recovery:', err);
              if (game.phase === 'declare_blockers') game.phase = 'main2';
            }
            render({ background: true });
            scheduleAiIfNeeded();
          }, 760);
        } else {
          if (blueHasLegalBlockers && !game._blueAutoBlockedOnce) {
            game._blueAutoBlockedOnce = true;
            autoAssignBlockers(game, 'blue', 1.0);
            const assignedCount = Object.values(game.combat.blocks || {}).reduce((s, arr) => s + (arr?.length || 0), 0);
            const hasNonDorkBlocker = game.teams.blue.creatures.some(
              (b) => !b.tapped && !isManaGainerCreature(b) && redAttackers.some((a) => canCreatureBlockAttacker(b, a))
            );
            bannerText =
              autoCombatEnabled && !blueHasInstant
                ? assignedCount > 0
                  ? `🛡️ Auto-Combat Smart Block (${assignedCount} block${assignedCount > 1 ? 's' : ''}) — resolving combat…`
                  : !hasNonDorkBlocker
                  ? '🧝 Protecting Mana Gainers (never auto-blocks!) — resolving combat…'
                  : '🛡️ Auto-Combat saves blockers — resolving combat…'
                : assignedCount > 0
                ? `🛡️ Smart Auto-Block assigned (${assignedCount} block${assignedCount > 1 ? 's' : ''})! Review matchups below, tweak/cast Instants, or click 💥 Resolve Blocks!`
                : !hasNonDorkBlocker
                ? '🧝 Protecting Mana Gainers! Click them manually to chump-block, or click 💥 Resolve Blocks!'
                : '🛡️ Smart Auto-Block recommends taking damage (saving blockers)! Tweak below or click 💥 Resolve Blocks!';
            audio.playSpark();
            render({ background: true });
          } else if (!game._blueAutoBlockedOnce) {
            game._blueAutoBlockedOnce = true;
            bannerText = '⚡ Incoming Evil Attack! Cast an Instant or click 💥 Resolve Blocks!';
            render({ background: true });
          }
        }
        return;
      }

      aiTimer = setTimeout(() => {
        aiTimer = null;
        if (destroyed || paused || !game || game.status !== 'playing') return;
        if (game.turnTeam !== 'red') return;
        const finishRedTurnSafe = () => {
          redActionsThisTurn = 0;
          endMtgTurn(game);
          game._redBlocksLocked = false;
          game._blueAutoBlockedOnce = false;
          manualBackToMain1Turn = -1;
          pad1Idx = 0;
          pad2Idx = 0;
          try { processEvents(); } catch {}
          bannerText = `☀️ Turn ${game.turnNum} — Your Turn! Untapped & Drew 1 Card each.`;
          render({ background: true });
          scheduleAiIfNeeded();
        };
        try {
          const redSeats = Object.keys(game.seats).filter((sid) => game.seats[sid]?.team === 'red');
          if (game.phase === 'main1') {
            if (redActionsThisTurn < 12 && redSeats.some((sid) => executeSingleMtgAiMainAction(game, sid, mmrSkill))) {
              redActionsThisTurn += 1;
              try { processEvents(); } catch {}
              render({ background: true });
              scheduleAiIfNeeded();
              return;
            }
            // Try Combat!
            if (enterDeclareAttackersPhase(game)) {
              aiChooseAttackers(game, mmrSkill);
              if (game.combat.attackers.length > 0) {
                game._blueAutoBlockedOnce = false;
                confirmAttackers(game);
                try { processEvents(); } catch {}
                render({ background: true });
                scheduleAiIfNeeded();
                return;
              }
            }
            finishRedTurnSafe();
            return;
          }
          if (game.phase === 'declare_attackers') {
            aiChooseAttackers(game, mmrSkill);
            if (game.combat.attackers.length > 0) {
              game._blueAutoBlockedOnce = false;
              confirmAttackers(game);
              try { processEvents(); } catch {}
              render({ background: true });
              scheduleAiIfNeeded();
              return;
            }
            finishRedTurnSafe();
            return;
          }
          if (game.phase === 'main2') {
            if (redActionsThisTurn < 12 && redSeats.some((sid) => executeSingleMtgAiMainAction(game, sid, mmrSkill))) {
              redActionsThisTurn += 1;
              try { processEvents(); } catch {}
              render({ background: true });
              scheduleAiIfNeeded();
              return;
            }
            finishRedTurnSafe();
            return;
          }
          // Fallback for any unexpected phase -> end Red's turn cleanly so game NEVER locks!
          finishRedTurnSafe();
        } catch (err) {
          console.warn('[MTG2v2] red turn step recovery:', err);
          if (game && game.status === 'playing' && game.turnTeam === 'red') {
            finishRedTurnSafe();
          }
        }
      }, 620);
    }
  }

  function letAiPartnerSpendSharedMana() {
    if (!game || game.status !== 'playing' || p2HumanMode || game.turnTeam !== 'blue') return 0;
    if (game.phase !== 'main1' && game.phase !== 'main2') return 0;
    const allySkill = Math.max(0.45, Math.min(0.92, Number(aiProfile?.skill ?? 0.55) + 0.08));
    let count = 0;
    for (let i = 0; i < 6; i++) {
      if (game.status !== 'playing') break;
      if (!executeSingleMtgAiMainAction(game, 'p2', allySkill)) break;
      count += 1;
    }
    if (count > 0) processEvents();
    return count;
  }

  function handlePrimaryPhaseAction() {
    if (!game || game.status !== 'playing' || paused) return;
    pendingSpell = null;
    selectedBlockerUid = null;

    if (game.turnTeam === 'blue') {
      if (game.phase === 'main1') {
        // Real-time AI Coaching: gently point out unplayed Land before leaving Main 1!
        const p1MissedLand = game.seats.p1 && !game.seats.p1.landPlayedThisTurn && game.seats.p1.hand.some((c) => c.type === 'land');
        if (p1MissedLand) {
          hype?.coach('coach_mtg_unplayed_land', { cooldownMs: 22000 });
        }
        // Let AI Partner spend any leftover Shared Team Mana before leaving Main 1!
        if (!p2HumanMode) letAiPartnerSpendSharedMana();
        if (game.status !== 'playing') { render(); return; }
        const smart = computeSmartAttackers(game, 'blue');
        if (autoCombatEnabled) {
          if (smart.attackerUids.length > 0) {
            enterDeclareAttackersPhase(game);
            game.combat.attackers = [...smart.attackerUids];
            game._redBlocksLocked = false;
            confirmAttackers(game);
            processEvents();
            bannerText = smart.isLethal
              ? `🔥 AUTO-COMBAT LETHAL STRIKE (${smart.attackerUids.length})!!`
              : `⚔️ Auto-Combat Smart Attack (${smart.attackerUids.length}) — Evil Squad blocking…`;
            audio.playSpark();
            render();
            scheduleAiIfNeeded();
          } else {
            endMtgTurn(game);
            game._redBlocksLocked = false;
            game._blueAutoBlockedOnce = false;
            manualBackToMain1Turn = -1;
            processEvents();
            bannerText = '👹 Evil Squad Turn…';
            render();
            scheduleAiIfNeeded();
          }
          return;
        }
        if (hasRecommendedBlueAttackers()) {
          enterDeclareAttackersPhase(game);
          game.combat.attackers = [...smart.attackerUids];
          bannerText = smart.isLethal
            ? `🔥 LETHAL ALPHA STRIKE READY (${smart.attackerUids.length})! Click ⚔️ Launch Attack!`
            : smart.attackerUids.length > 0
            ? `⚔️ Smart Attack selected (${smart.attackerUids.length}) — toggle attackers or click ⚔️ Launch Attack!`
            : '🛡️ Smart Attack holds blockers — click creatures to force-attack or hit ⏭️ Skip Combat!';
          audio.playClick();
          render();
        } else {
          endMtgTurn(game);
          game._redBlocksLocked = false;
          game._blueAutoBlockedOnce = false;
          manualBackToMain1Turn = -1;
          processEvents();
          bannerText = '👹 Evil Squad Turn…';
          render();
          scheduleAiIfNeeded();
        }
        return;
      }
      if (game.phase === 'declare_attackers') {
        if (game.combat.attackers.length === 0) {
          const smartMissed = computeSmartAttackers(game, 'blue');
          if (smartMissed.attackerUids.length > 0) {
            hype?.coach('coach_mtg_missed_attack', { cooldownMs: 22000 });
          }
        }
        game._redBlocksLocked = false;
        confirmAttackers(game);
        processEvents();
        bannerText = game.phase === 'declare_blockers' ? '🛡️ Evil Squad is declaring blockers…' : '🌙 Main Phase 2';
        audio.playSpark();
        render();
        scheduleAiIfNeeded();
        return;
      }
      if (game.phase === 'declare_blockers') {
        game._redBlocksLocked = false;
        resolveCombatDamage(game);
        processEvents();
        bannerText = game.status === 'playing' ? '🌙 Main Phase 2 — Cast spells or click ⏭️ End Turn!' : bannerText;
        render();
        scheduleAiIfNeeded();
        return;
      }
      if (game.phase === 'main2') {
        const p1Seat = game.seats.p1;
        const p1MissedLand2 = p1Seat && !p1Seat.landPlayedThisTurn && p1Seat.hand.some((c) => c.type === 'land');
        const p1PlayableLeft = p1Seat && p1Seat.hand.some((c) => c.type !== 'land' && canPlayMtgCard(game, 'p1', c));
        const manaLeft = getSeatAvailableManaSummary(game, 'p1');
        if (p1MissedLand2) {
          hype?.coach('coach_mtg_unplayed_land', { cooldownMs: 20000 });
        } else if (p1PlayableLeft && manaLeft.total >= 2) {
          hype?.coach('coach_mtg_unspent_mana', { detail: `${manaLeft.total} Shared Mana`, cooldownMs: 22000 });
        }
        if (!p2HumanMode) letAiPartnerSpendSharedMana();
        if (game.status !== 'playing') { render(); return; }
        endMtgTurn(game);
        game._redBlocksLocked = false;
        game._blueAutoBlockedOnce = false;
        manualBackToMain1Turn = -1;
        processEvents();
        bannerText = '👹 Evil Squad Turn…';
        render();
        scheduleAiIfNeeded();
        return;
      }
    } else if (game.turnTeam === 'red' && game.phase === 'declare_blockers') {
      game._blueAutoBlockedOnce = false;
      resolveCombatDamage(game);
      processEvents();
      render();
      scheduleAiIfNeeded();
    }
  }

  function handleCardClick(seatId, cardUid) {
    if (!game || game.status !== 'playing' || paused) return;
    clearAutoEndTimer();
    clearAutoLandTimer();
    const seat = game.seats[seatId];
    if (!seat || !seat.isHuman) return;
    const card = seat.hand.find((c) => c.uid === cardUid);
    if (!card) {
      render();
      return;
    }
    if (!canPlayMtgCard(game, seatId, card)) {
      audio.playWarning();
      bannerText = card.type === 'land'
        ? '⚠️ You already played 1 Land this turn (Ramp spells let you play extra Lands!).'
        : isPureShortTermManaBurstCard(card)
        ? `🕯️ ${card.name} auto-casts automatically ONLY when needed to pay for another card!`
        : game.turnTeam !== 'blue' && card.type !== 'instant'
        ? `⏳ Wait for Your Turn to cast ${card.name} (only Instants can cast on Evil Turn!).`
        : `⚠️ Cannot cast ${card.name} right now (check Mana colors / Phase).`;
      render();
      return;
    }

    const needTgt = mtgCardNeedsTarget(card, game, seatId);
    if (needTgt) {
      // 1. Clicking the SAME already-pending spell a second time immediately auto-casts on the smartest target!
      if (pendingSpell && pendingSpell.cardUid === cardUid && pendingSpell.seatId === seatId) {
        const smartTgt = chooseSmartTargetForMtgCard(game, seatId, card);
        if (smartTgt && playMtgCardFromHand(game, seatId, cardUid, smartTgt)) {
          pendingSpell = null;
          manualBackToMain1Turn = -1;
          lastPhaseChangedAt = Date.now();
          bannerText = `✨ Cast ${card.icon} ${card.name}!`;
          processEvents();
          render();
          scheduleAiIfNeeded();
          return;
        }
      }
      // 2. If there is ONLY 1 valid target on the board, cast immediately with zero tedious extra click!
      const validAllies = game.teams.blue.creatures || [];
      const validEnemies = (game.teams.red.creatures || []).filter((cr) => !cr.hexproof);
      let onlyTarget = null;
      if (needTgt === 'ally_creature' && validAllies.length === 1) {
        onlyTarget = { kind: 'ally_creature', uid: validAllies[0].uid };
      } else if (needTgt === 'enemy_creature' && validEnemies.length === 1) {
        onlyTarget = { kind: 'enemy_creature', uid: validEnemies[0].uid };
      } else if (needTgt === 'enemy_any' && validEnemies.length === 0) {
        onlyTarget = { kind: 'face', team: 'red' };
      }
      if (onlyTarget) {
        if (playMtgCardFromHand(game, seatId, cardUid, onlyTarget)) {
          pendingSpell = null;
          manualBackToMain1Turn = -1;
          lastPhaseChangedAt = Date.now();
          bannerText = `✨ Cast ${card.icon} ${card.name}!`;
          processEvents();
          render();
          scheduleAiIfNeeded();
          return;
        }
      }

      pendingSpell = { seatId, cardUid, targetMode: needTgt, cardName: card.name };
      selectedBlockerUid = null;
      bannerText =
        needTgt === 'ally_creature'
          ? `🎯 Choose a FRIENDLY creature for ${card.name} (or tap ⚡ Smart Target / click card again)!`
          : needTgt === 'enemy_creature'
          ? `🎯 Choose an ENEMY creature for ${card.name} (or tap ⚡ Smart Target / click card again)!`
          : `🎯 Choose an ENEMY creature OR Enemy Face for ${card.name} (or tap ⚡ Smart Target / click card again)!`;
      audio.playClick();
      render();
      return;
    }

    const playedOk = playMtgCardFromHand(game, seatId, cardUid, null);
    if (!playedOk) {
      audio.playWarning();
      bannerText = `⚠️ Could not cast ${card.name} — check Shared Team Mana colors!`;
      render();
      return;
    }
    pendingSpell = null;
    manualBackToMain1Turn = -1;
    lastPhaseChangedAt = Date.now();
    bannerText = `${card.icon} Played ${card.name}!`;
    processEvents();
    render();
    scheduleAiIfNeeded();
  }

  function renderSelectHtml() {
    const isP1Rand = selectedP1HeroId === 'random';
    const isP2Rand = selectedP2HeroId === 'random';
    const p1Cls = isP1Rand ? { id: 'random', icon: '🎲', name: 'Random Deck', visualId: 'druid' } : getMtgDeckClass(selectedP1HeroId);
    const p2Cls = isP2Rand ? { id: 'random', icon: '🎲', name: 'Random Deck', visualId: 'dark_druid' } : getMtgDeckClass(selectedP2HeroId);
    const p1Arch = isP1Rand ? { title: 'New Random Deck Each Match & Requeue!', colors: ['G', 'U', 'B', 'R', 'W'] } : getMtgArchetypeForHero(p1Cls.id);
    const p2Arch = isP2Rand ? { title: 'New Random Deck Each Match & Requeue!', colors: ['G', 'U', 'B', 'R', 'W'] } : getMtgArchetypeForHero(p2Cls.id);
    const combo = getActiveMtgComboInfo();
    mmr = combo.mmr;
    const mtgComboSig = `${combo.key || `${selectedP1HeroId}+${selectedP2HeroId}`}:${mmr}:${combo.wins}:${combo.matches}`;
    if (!mmrMatchup || mmrMatchup._comboSig !== mtgComboSig || mmrMatchup.enemyWinRate === undefined) {
      mmrMatchup = rollDynamicOpponentMmr({ teamMmr: mmr, gameId: 'arcade_magic_2v2', teamWins: combo.wins, teamMatches: combo.matches });
      mmrMatchup._comboSig = mtgComboSig;
    }
    enemyMmr = mmrMatchup.enemyMmr;
    setActiveMatchMmrBanner(mmrMatchup);
    aiProfile = getArenaAiProfile(enemyMmr);
    const [e1PrevId, e2PrevId] = ensurePreviewEnemyHeroes();
    const e1Cls = getMtgDeckClass(e1PrevId);
    const e2Cls = getMtgDeckClass(e2PrevId);
    const e1Arch = getMtgArchetypeForHero(e1Cls.id);
    const e2Arch = getMtgArchetypeForHero(e2Cls.id);
    const previewMyWr = mmrMatchup.teamMatches > 0 ? `${mmrMatchup.teamWinRate}% WR · ${mmrMatchup.teamMatches}g (${mmrMatchup.teamWins}W-${mmrMatchup.teamLosses}L)` : '0 games (New)';
    const previewOppWr = `${mmrMatchup.enemyWinRate || 50}% WR · ${mmrMatchup.enemyMatches || 12}g (${mmrMatchup.enemyWins || 6}W-${mmrMatchup.enemyLosses || 6}L)`;
    const previewDiff = mmrMatchup.delta >= 0 ? `+${mmrMatchup.delta}` : `${mmrMatchup.delta}`;
    const colorBadges = (cols) => cols.map((c) => `<span class="mtg-pip is-${c}">${MTG_COLORS[c].icon}</span>`).join('');
    const archetypeList = [...MTG_ARCHETYPE_DECKS, ...KAWAII_HERO_CLASSES.filter((h) => h.id === 'freder_seric')];
    const visibleDecks =
      deckFilter === 'archetypes'
        ? archetypeList
        : deckFilter === 'classes'
        ? KAWAII_HERO_CLASSES
        : ALL_MTG_SELECTABLE_DECKS;

    return `
      <div class="hs2-shell mtg2-shell">
        <div class="hs2-topbar">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:1rem;color:#86efac;">🧙‍♂️🌲 Velvet Gathering ${esc(partyCtx.formatLabel)} · ${partyCtx.teamSize > 2 ? `Fair ${esc(partyCtx.formatLabel)} Party!` : 'Two-Headed Giant'}</strong>
            <span class="tag tag-gold" title="Independent MMR, Winrate & Games Played for this exact Deck Combination on ${esc(devMeta.label)}">${esc(devMeta.icon)} ${esc(devMeta.label)} · ${esc(combo.label)} · <strong>${combo.mmr} MMR</strong> · ${esc(previewMyWr)}</span>
            <span class="tag ${esc(mmrMatchup.matchupCls || 'tag-crimson')}" title="Matched Enemy Team MMR, Winrate & Games Played">😈 vs <strong>${enemyMmr} MMR</strong> (${previewDiff}) · <strong>${esc(previewOppWr)}</strong> · ${esc(mmrMatchup.matchupTag)}</span>
          </div>
          <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
            ${!p2HumanMode ? renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally' }) : `<span class="tag tag-emerald" style="font-size:0.66rem;">🌐 ${esc(partyCtx.formatLabel)} Human Party</span>`}
            <button type="button" class="btn btn-ghost btn-xs" data-mtg-exit>✕ Exit</button>
          </div>
        </div>

        <div class="hs2-select-body">
          <div class="hs2-duo-bar">
            <button type="button" class="hs2-slot-card ${pickingSlot === 'p1' ? 'is-picking' : ''}" data-mtg-slot="p1">
              <div class="hs2-slot-ava">${renderKawaiiHeroSvg(p1Cls.visualId || p1Cls.id, { size: 58 })}</div>
              <div class="hs2-slot-meta">
                <div class="hs2-slot-lbl">P1 (${esc(p1Name)}) ${pickingSlot === 'p1' ? '· PICKING' : ''}</div>
                <strong>${p1Cls.icon} ${esc(p1Cls.name)}</strong>
                <div class="row" style="gap:4px;margin-top:2px;align-items:center;">
                  ${colorBadges(p1Arch.colors)}
                  <span class="dim" style="font-size:0.7rem;">${esc(p1Arch.title)}</span>
                </div>
              </div>
            </button>

            <div class="hs2-vs-pill">🤝 40 HP</div>

            <button type="button" class="hs2-slot-card ${pickingSlot === 'p2' ? 'is-picking' : ''}" data-mtg-slot="p2">
              <div class="hs2-slot-ava">${renderKawaiiHeroSvg(p2Cls.visualId || p2Cls.id, { size: 58 })}</div>
              <div class="hs2-slot-meta">
                <div class="hs2-slot-lbl">P2 (${esc(partnerLabel)}) · ${p2HumanMode ? '🎮 2P Human' : '🤖 AI Partner'} ${pickingSlot === 'p2' ? '· PICKING' : ''}</div>
                <strong>${p2Cls.icon} ${esc(p2Cls.name)}</strong>
                <div class="row" style="gap:4px;margin-top:2px;align-items:center;">
                  ${colorBadges(p2Arch.colors)}
                  <span class="dim" style="font-size:0.7rem;">${esc(p2Arch.title)}</span>
                </div>
              </div>
            </button>

            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn ${isP2Rand ? 'btn-gold' : 'btn-ghost'} btn-sm" data-mtg-ally-random title="Let your Ally roll a fresh Random deck every match &amp; Requeue!">${isP2Rand ? '🎲 Ally: Random ✓' : '🎲 Ally Random'}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-mtg-toggle-p2>${p2HumanMode ? '🎮 P2: Human' : '🤖 P2: AI Partner'}</button>
              <button type="button" class="btn btn-primary btn-sm" data-mtg-start style="background:linear-gradient(90deg,#16a34a,#059669,#a855f7);">⚔️ START MAGIC 2v2!</button>
            </div>
          </div>

          <!-- LIVE ENEMY DECK MATCHUP PREVIEW -->
          <div class="mini-card between" style="padding:7px 11px;gap:8px;flex-wrap:wrap;border-color:rgba(244,63,94,0.48);background:rgba(34,12,28,0.88);font-size:0.74rem;">
            <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
              <strong style="color:#fda4af;">😈 Enemy Matchup Decks:</strong>
              <span class="row" style="gap:4px;align-items:center;color:#ffe4e6;">
                ${evilDuo?.[0]?.portrait ? `<img class="mtg-opp-mini-ava" src="${esc(evilDuo[0].portrait)}" alt="${esc(evilDuo[0].short || 'Rival 1')}" style="width:22px;height:22px;" onerror="this.style.display='none'" />` : ''}
                <strong>${esc(evilDuo?.[0]?.short || 'Rival 1')}:</strong> ${e1Cls.icon} ${esc(e1Cls.name)} · <span style="color:#fde68a;">${esc(e1Arch.title)}</span> ${colorBadges(e1Arch.colors)}
              </span>
              <span class="dim">+</span>
              <span class="row" style="gap:4px;align-items:center;color:#ffe4e6;">
                ${evilDuo?.[1]?.portrait ? `<img class="mtg-opp-mini-ava" src="${esc(evilDuo[1].portrait)}" alt="${esc(evilDuo[1].short || 'Rival 2')}" style="width:22px;height:22px;" onerror="this.style.display='none'" />` : ''}
                <strong>${esc(evilDuo?.[1]?.short || 'Rival 2')}:</strong> ${e2Cls.icon} ${esc(e2Cls.name)} · <span style="color:#fde68a;">${esc(e2Arch.title)}</span> ${colorBadges(e2Arch.colors)}
              </span>
            </div>
            <div class="row" style="gap:6px;align-items:center;">
              <span style="color:#fda4af;font-size:0.7rem;"><strong>${enemyMmr} MMR</strong> · ${esc(previewOppWr)}</span>
              <button type="button" class="btn btn-ghost btn-xs" data-mtg-reroll-foes title="Scout a different Enemy Duo & Deck Matchup!">🎲 New Foes</button>
            </div>
          </div>

          ${!p2HumanMode ? renderAiFlirtBannerCardHtml({ mode: 'select', heroName: p1Cls.name, compact: true }) : ''}

          <!-- MTG Deck Category Filter -->
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-xs ${deckFilter === 'all' ? 'btn-gold' : 'btn-ghost'}" data-mtg-filter="all">⭐ All Decks (${ALL_MTG_SELECTABLE_DECKS.length})</button>
            <button type="button" class="btn btn-xs ${deckFilter === 'archetypes' ? 'btn-gold' : 'btn-ghost'}" data-mtg-filter="archetypes">🃏 MTG Archetype Decks (${archetypeList.length})</button>
            <button type="button" class="btn btn-xs ${deckFilter === 'classes' ? 'btn-gold' : 'btn-ghost'}" data-mtg-filter="classes">🌸 Kawaii Hero Classes (${KAWAII_HERO_CLASSES.length})</button>
          </div>

          <div class="lobby-select-with-top3">
            <div class="hs2-class-grid">
              <button type="button" class="hs2-class-tile ${isP1Rand ? 'is-p1' : ''} ${isP2Rand ? 'is-p2' : ''}" data-mtg-pick-hero="random" style="border-color:rgba(250,204,21,0.72);background:linear-gradient(135deg, rgba(88,28,135,0.58), rgba(30,58,138,0.48));">
                <div class="hs2-tile-top">
                  <div style="width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-size:1.5rem;background:radial-gradient(circle at 30% 25%, #facc15, #581c87 86%);flex-shrink:0;">🎲</div>
                  <div style="text-align:left;min-width:0;">
                    <div class="hs2-tile-name" style="color:#fef08a;">🎲 Random Deck</div>
                    <div class="row" style="gap:3px;margin-top:2px;">${colorBadges(['W', 'U', 'B', 'R', 'G'])}</div>
                  </div>
                </div>
                <div class="hs2-tile-power" style="color:#bae6fd;">Fresh random deck each match &amp; Requeue!</div>
                ${isP1Rand ? '<span class="hs2-tag-p1">P1</span>' : ''}${isP2Rand ? '<span class="hs2-tag-p2">P2</span>' : ''}
              </button>
              ${visibleDecks.map((h, idx) => {
                const arch = getMtgArchetypeForHero(h.id);
                const isP1 = h.id === selectedP1HeroId;
                const isP2 = h.id === selectedP2HeroId;
                const isCur = idx === cursorIdx;
                const isArch = Boolean(h.isArchetype || h.id === 'freder_seric');
                return `
                  <button type="button" class="hs2-class-tile ${isP1 ? 'is-p1' : ''} ${isP2 ? 'is-p2' : ''} ${isArch ? 'is-archetype-deck' : ''} ${isCur ? 'is-cursor' : ''}" data-mtg-pick-hero="${esc(h.id)}">
                    <div class="hs2-tile-top">
                      ${renderKawaiiHeroSvg(h.visualId || h.id, { size: 42 })}
                      <div style="text-align:left;min-width:0;">
                        <div class="hs2-tile-name">${h.icon} ${esc(h.name)}</div>
                        <div class="row" style="gap:3px;margin-top:2px;">${colorBadges(arch.colors)}</div>
                      </div>
                    </div>
                    <div class="hs2-tile-power">${esc(arch.title)}</div>
                    ${isP1 ? '<span class="hs2-tag-p1">P1</span>' : ''}${isP2 ? '<span class="hs2-tag-p2">P2</span>' : ''}
                  </button>`;
              }).join('')}
            </div>
            ${renderTopComboMmrSidebarHtml({
              combos: typeof getTopComboMmrs === 'function' ? getTopComboMmrs(3) : [],
              globalCombos: typeof getGlobalTopComboMmrs === 'function' ? getGlobalTopComboMmrs(3) : [],
              activeComboKey: combo.key,
              dataAttr: 'data-mtg-top-combo',
              fallbackCombos: [
                { comboKey: 'freder_seric+mtg_green_stompy', comboLabel: '👑 Freder Seric + 🌳 Mono-Green Craterhoof', mmr: 1000 },
                { comboKey: 'mtg_azorius_control+mtg_esper_legends', comboLabel: '🏛️ Azorius Hard Control + 👑 Esper Legends', mmr: 1000 },
                { comboKey: 'mtg_rdw_burn+mtg_boros_aggro', comboLabel: '🔥 Mono-Red Burn + ⚔️ Boros Aggro', mmr: 1000 }
              ]
            })}
          </div>
        </div>
      </div>`;
  }

  function renderLandSummaryHtml(seat) {
    const counts = {};
    seat.lands.forEach((l) => {
      const k = l.icon;
      if (!counts[k]) counts[k] = { icon: l.icon, name: l.name, total: 0, untapped: 0 };
      counts[k].total += 1;
      if (!l.tapped) counts[k].untapped += 1;
    });
    const pills = Object.values(counts).map(
      (c) => `<span class="mtg-land-chip ${c.untapped > 0 ? 'is-ready' : 'is-tapped'}" title="${esc(c.name)}">${c.icon} ${c.untapped}/${c.total}</span>`
    );
    // Floating Mana Pool pills (e.g. Dark Ritual +3 💀!)
    Object.entries(seat.pool || {}).forEach(([col, amt]) => {
      if (amt > 0) {
        pills.push(`<span class="mtg-land-chip is-pool">✨ ${MTG_COLORS[col].icon}×${amt}</span>`);
      }
    });
    return pills.length ? pills.join('') : '<span class="dim" style="font-size:0.68rem;">No Lands yet</span>';
  }

  function getCombatLaneInfo(cr) {
    if (!game || !cr) return null;
    if (game.phase !== 'declare_blockers' && game.phase !== 'declare_attackers') return null;
    const atkIdx = game.combat.attackers.indexOf(cr.uid);
    if (atkIdx >= 0) {
      return {
        laneNum: atkIdx + 1,
        color: COMBAT_LANE_COLORS[atkIdx % COMBAT_LANE_COLORS.length],
        role: 'attacker',
        attackerUid: cr.uid
      };
    }
    if (game.phase === 'declare_blockers') {
      const targetUid = getBlockedAttackerForBlocker(game, cr.uid);
      if (targetUid) {
        const tIdx = game.combat.attackers.indexOf(targetUid);
        if (tIdx >= 0) {
          const atkTeam = game.teams[game.turnTeam];
          const attackerCr = atkTeam?.creatures?.find((m) => m.uid === targetUid) || null;
          return {
            laneNum: tIdx + 1,
            color: COMBAT_LANE_COLORS[tIdx % COMBAT_LANE_COLORS.length],
            role: 'blocker',
            attackerUid: targetUid,
            attackerCr
          };
        }
      }
    }
    return null;
  }

  function renderCompactKwIcons(cr) {
    if (!cr) return '';
    let s = '';
    if (cr.flying) s += '🪽';
    if (cr.reach) s += '🏹';
    if (hasKw(cr, 'trample')) s += '🦶';
    if (hasKw(cr, 'firstStrike')) s += '⚡';
    if (cr.deathtouch) s += '☠️';
    if (cr.lifelink) s += '💖';
    if (cr.vigilance) s += '🛡️';
    return s;
  }

  function renderCombatBlockPreviewHtml() {
    if (!game || game.phase !== 'declare_blockers' || !game.combat.attackers.length) return '';
    const atkTid = game.turnTeam;
    const defTid = atkTid === 'blue' ? 'red' : 'blue';
    const atkTeam = game.teams[atkTid];
    const defTeam = game.teams[defTid];
    const isBlueBlocking = atkTid === 'red';
    const selBlkObj = isBlueBlocking && selectedBlockerUid
      ? defTeam.creatures.find((m) => m.uid === selectedBlockerUid)
      : null;

    let totalFaceDmg = 0;
    let totalPrevented = 0;
    let totalDefHeal = 0;
    let totalAtkHeal = 0;

    const lanesHtml = game.combat.attackers.map((aUid, idx) => {
      const att = atkTeam.creatures.find((m) => m.uid === aUid);
      if (!att) return '';
      const laneNum = idx + 1;
      const laneCol = COMBAT_LANE_COLORS[idx % COMBAT_LANE_COLORS.length];
      const blkUids = game.combat.blocks[aUid] || [];
      const blks = blkUids.map((bUid) => defTeam.creatures.find((m) => m.uid === bUid)).filter(Boolean);
      const sim = simulateCombatLane(att, blks);
      totalFaceDmg += sim.faceDmg;
      totalPrevented += sim.faceDmgPrevented;
      totalDefHeal += sim.blkHeal;
      totalAtkHeal += sim.attHeal;

      const canAssignHere = Boolean(selBlkObj && canCreatureBlockAttacker(selBlkObj, att));
      const attKw = renderCompactKwIcons(att);

      // Perspective-aware outcome label & color so Blue ALWAYS sees green = good for Blue, red = bad for Blue!
      let outcomeText = sim.summaryTag;
      let outcomeTone = sim.outcomeTone;
      if (!isBlueBlocking) {
        if (!blks.length) {
          outcomeText = `💥 Unblocked → -${sim.faceDmg} ❤️ to Evil!`;
          outcomeTone = 'win';
        } else if (!sim.attDies && sim.deadBlockerUids.length > 0) {
          outcomeText = `🏆 Your Attacker kills ${sim.deadBlockerUids.length} Blocker${sim.deadBlockerUids.length > 1 ? 's' : ''} & survives!${sim.faceDmg > 0 ? ` (+${sim.faceDmg} Trample!)` : ''}`;
          outcomeTone = 'win';
        } else if (sim.attDies && sim.deadBlockerUids.length === 0) {
          outcomeText = `💀 Enemy Blocker eats your Attacker!`;
          outcomeTone = 'danger';
        } else if (sim.attDies && sim.deadBlockerUids.length > 0) {
          outcomeText = `⚔️ Trade (Your Attacker + ${sim.deadBlockerUids.length} Enemy Die)${sim.faceDmg > 0 ? ` · ${sim.faceDmg} Trample` : ''}`;
          outcomeTone = 'trade';
        } else {
          outcomeText = sim.faceDmg > 0 ? `🦶 Both Live · ${sim.faceDmg} Trample to Evil!` : `🛡️ Blocked (Both Live · 0 Dmg)`;
          outcomeTone = sim.faceDmg > 0 ? 'safe' : 'warn';
        }
      }

      const blockersPart = blks.length
        ? blks.map((b) => {
            const bKw = renderCompactKwIcons(b);
            const bDies = sim.deadBlockerUids.includes(b.uid);
            return isBlueBlocking
              ? `<button type="button" class="mtg-mp-blk-chip ${bDies ? 'is-dies' : 'is-lives'}" data-mtg-unassign-blk="${esc(b.uid)}" title="Click to unassign ${esc(b.name)}">
                   <span>${b.icon} ${esc(b.name)} <strong>${effPow(b)}/${effTgh(b)}</strong>${bKw ? ` ${bKw}` : ''}</span>
                   <span class="mtg-mp-x">✕</span>
                 </button>`
              : `<span class="mtg-mp-blk-chip is-static ${bDies ? 'is-dies' : 'is-lives'}">
                   ${b.icon} ${esc(b.name)} <strong>${effPow(b)}/${effTgh(b)}</strong>${bKw ? ` ${bKw}` : ''}
                 </span>`;
          }).join('')
        : `<span class="mtg-mp-unblocked">💥 UNBLOCKED → FACE (-${sim.faceDmg} ❤️)</span>`;

      return `
        <div class="mtg-matchup-lane is-tone-${outcomeTone} ${canAssignHere ? 'is-assign-tgt' : ''}" style="--lane-col:${laneCol};" ${canAssignHere ? `data-mtg-assign-lane="${esc(att.uid)}"` : ''}>
          <div class="mtg-mp-row">
            <span class="mtg-lane-tag" style="background:${laneCol};">#${laneNum}</span>
            <span class="mtg-mp-att ${sim.attDies ? 'is-dies' : ''}">
              ${att.icon} <strong>${esc(att.name)}</strong> <span class="mtg-mp-pt">${effPow(att)}/${effTgh(att)}</span>${attKw ? ` <span class="mtg-mp-kw">${attKw}</span>` : ''}
            </span>
            <span class="mtg-mp-vs">${canAssignHere ? '🎯 BLOCK!' : 'VS'}</span>
            <div class="mtg-mp-blks">${blockersPart}</div>
          </div>
          <div class="mtg-mp-outcome is-tone-${outcomeTone}">${esc(outcomeText)}</div>
        </div>`;
    }).join('');

    if (!lanesHtml) return '';

    const netDefLoss = totalFaceDmg - totalDefHeal;
    const isLethalToDef = netDefLoss >= defTeam.hp;
    const totalPill = isBlueBlocking
      ? isLethalToDef
        ? `<span class="mtg-mp-total is-lethal">☠️ LETHAL INCOMING (-${totalFaceDmg} ❤️ vs ${defTeam.hp} HP)!</span>`
        : totalFaceDmg === 0
        ? `<span class="mtg-mp-total is-clean">🏆 0 Face Damage (Blocked ${totalPrevented}${totalDefHeal ? ` · +${totalDefHeal} 💚` : ''}!)</span>`
        : `<span class="mtg-mp-total is-warn">❤️ Face Damage: -${totalFaceDmg}${totalDefHeal ? ` (+${totalDefHeal} 💚)` : ''} · Blocked ${totalPrevented}</span>`
      : `<span class="mtg-mp-total is-clean">⚔️ Your Attack Deals: ${totalFaceDmg} Face Dmg${totalAtkHeal ? ` · +${totalAtkHeal} 💚` : ''}</span>`;

    return `
      <div class="mtg-combat-preview">
        <div class="mtg-cp-head">
          <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:0.74rem;color:#fef08a;">${isBlueBlocking ? '🛡️ BLOCK MATCHUPS PREVIEW' : '⚔️ COMBAT MATCHUPS PREVIEW'}</strong>
            ${totalPill}
          </div>
          ${
            isBlueBlocking
              ? `<span class="dim" style="font-size:0.64rem;">${
                  selBlkObj
                    ? `🎯 Tap a highlighted lane (or red attacker) for ${selBlkObj.icon} ${esc(selBlkObj.name)} to block!`
                    : 'Click ✕ to unassign a blocker · Click your creature then a lane/attacker to reassign'
                }</span>`
              : ''
          }
        </div>
        <div class="mtg-cp-lanes">${lanesHtml}</div>
      </div>`;
  }

  function renderCreatureCardHtml(cr, teamId) {
    const isEnemy = teamId === 'red';
    const isAttacking = game.combat.attackers.includes(cr.uid);
    const blockedBy = game.combat.blocks[cr.uid] || [];
    const blockingTarget = getBlockedAttackerForBlocker(game, cr.uid);
    const laneInfo = getCombatLaneInfo(cr);
    const canAtkNow = !isEnemy && game.turnTeam === 'blue' && game.phase === 'declare_attackers' && canCreatureAttack(game, cr);
    const canTapManaNow =
      !isEnemy &&
      ((game.turnTeam === 'blue' && (game.phase === 'main1' || game.phase === 'main2' || game.phase === 'declare_blockers')) ||
        (game.turnTeam === 'red' && game.phase === 'declare_blockers')) &&
      canCreatureTapForMana(cr);
    const isSelectedBlocker = selectedBlockerUid === cr.uid;
    const isLegalBlockTarget =
      isEnemy &&
      selectedBlockerUid &&
      game.turnTeam === 'red' &&
      game.phase === 'declare_blockers' &&
      isAttacking &&
      canCreatureBlockAttacker(
        game.teams.blue.creatures.find((m) => m.uid === selectedBlockerUid),
        cr
      );
    const isSpellTarget =
      pendingSpell &&
      ((pendingSpell.targetMode === 'ally_creature' && !isEnemy) ||
        ((pendingSpell.targetMode === 'enemy_creature' || pendingSpell.targetMode === 'enemy_any') && isEnemy && !cr.hexproof));

    const curP = effPow(cr);
    const curT = effTgh(cr);
    const remT = Math.max(0, curT - (cr.damageMarked || 0));
    const isBuffed = curP > cr.pow || curT > cr.tgh;

    const laneStyle = laneInfo ? `style="--lane-col:${laneInfo.color};"` : '';
    const laneCornerBadge = laneInfo
      ? `<span class="mtg-cr-lane-pill" style="background:${laneInfo.color};">${laneInfo.role === 'attacker' ? `⚔️ #${laneInfo.laneNum}` : `🛡️→#${laneInfo.laneNum}`}</span>`
      : '';

    return `
      <button type="button"
        class="mtg-creature ${getCardColorTheme(cr.colors)} ${cr.tapped ? 'is-tapped' : ''} ${isAttacking ? 'is-attacking' : ''} ${laneInfo ? 'has-lane-link' : ''} ${canAtkNow ? 'is-ready-atk' : ''} ${canTapManaNow ? 'is-mana-ready' : ''} ${isSelectedBlocker ? 'is-sel-blk' : ''} ${isLegalBlockTarget || isSpellTarget ? 'is-valid-tgt' : ''} ${blockingTarget ? 'is-blocking' : ''}"
        ${laneStyle}
        data-mtg-creature="${esc(cr.uid)}" data-mtg-team="${teamId}"
        title="${esc(cr.name)} (${curP}/${curT}) — ${esc(cr.desc)}${canTapManaNow ? ' (Click to Tap for Mana OR cast any glowing card to auto-tap!)' : ''}">
        ${laneCornerBadge}
        <div class="mtg-cr-top">
          <span class="mtg-cr-icon">${cr.icon}</span>
          <span class="mtg-cr-name">${esc(cr.name)}</span>
        </div>
        <div class="mtg-cr-kws">${renderKwPills(cr)}</div>
        <div class="mtg-cr-foot">
          <span class="mtg-cr-state">
            ${
              isAttacking
                ? game.phase === 'declare_blockers'
                  ? blockedBy.length
                    ? `⚔️ #${laneInfo?.laneNum || ''} BLOCKED (${blockedBy.length})`
                    : `💥 #${laneInfo?.laneNum || ''} UNBLOCKED`
                  : '⚔️ ATTACKING!'
                : blockingTarget
                ? `🛡️ #${laneInfo?.laneNum || ''} vs ${laneInfo?.attackerCr?.icon || '👹'}`
                : cr.tapped
                ? '↪ TAPPED'
                : cr.sick && !cr.haste
                ? cr.manaTap
                  ? '💤 SICK (Next Turn)'
                  : '💤 SICK'
                : canTapManaNow
                ? `💎 AUTO-TAP +${MTG_COLORS[cr.manaTap[0]]?.icon || '🌲'}`
                : '✓ READY'
            }
          </span>
          <span class="mtg-pt-badge ${isBuffed ? 'is-buffed' : ''} ${cr.damageMarked > 0 ? 'is-hurt' : ''}">
            ${curP}/${remT}
          </span>
        </div>
      </button>`;
  }

  function renderSeatHandTrayHtml(seat, slotNum) {
    sortMtgSeatHand(game, seat.id);
    const mana = getSeatAvailableManaSummary(game, seat.id);
    const isP1 = slotNum === 1;
    const isHuman = Boolean(seat.isHuman);
    const isKbFocused = isHuman && (!p2HumanMode || kbSeatId === seat.id);
    const padActive = isP1 ? pad1Active : (isHuman && pad2Active);
    const curPadIdx = seat.hand.length ? ((isP1 ? pad1Idx : pad2Idx) % seat.hand.length) : 0;
    const isPendingOwner = pendingSpell && pendingSpell.seatId === seat.id;

    return `
      <div class="mtg-hand-pane ${isP1 ? 'is-p1-pane' : 'is-p2-pane'} ${isHuman ? 'is-human-pane' : 'is-ai-pane'} ${isKbFocused && p2HumanMode ? 'is-kb-focus' : ''} ${isPendingOwner ? 'is-casting' : ''}">
        <div class="mtg-pane-head">
          <div class="row" style="gap:5px;align-items:center;min-width:0;flex-wrap:wrap;">
            ${
              p2HumanMode
                ? `<button type="button" class="mtg-seat-badge ${isP1 ? 'is-p1' : 'is-p2'} ${isKbFocused ? 'is-on' : ''}" data-mtg-view-seat="${seat.id}" title="Focus keyboard 1–8 on ${esc(seat.name)}">
                    ${isP1 ? 'P1' : 'P2'} ${seat.heroIcon} ${esc(seat.name)} (${seat.hand.length})
                  </button>`
                : `<span class="mtg-seat-badge ${isP1 ? 'is-p1' : 'is-p2'} is-on">
                    ${isP1 ? 'P1' : 'P2'} ${seat.heroIcon} ${esc(seat.name)} (${seat.hand.length}) ${isHuman ? '🎮' : '🤖 AI'}
                  </span>`
            }
            <span class="mtg-mana-pill" title="Both players share the Team Mana Pool; each player gets 1 Land Drop per turn!">
              ${seat.landPlayedThisTurn ? '🏔️ Land ✓' : '🏔️ Land Drop Ready!'}
            </span>
          </div>
          <span class="dim" style="font-size:0.65rem;">${!isHuman ? '💡 Click any card to suggest!' : esc(seat.archTitle)}</span>
        </div>

        <div class="mtg-hand-row">
          ${
            seat.hand.length
              ? seat.hand
                  .map((c, idx) => {
                    const isAutoRitual = isPureShortTermManaBurstCard(c);
                    const canCast = !isAutoRitual && canPlayMtgCard(game, seat.id, c);
                    const playable = isHuman && canCast;
                    const manaPlan = playable && c.type !== 'land' ? solveManaPayment(game, seat.id, c.cost, { allowAutoRituals: true, excludeCardUid: c.uid }) : null;
                    const usesDork = Boolean(manaPlan && manaPlan.tapDorks && manaPlan.tapDorks.length > 0);
                    const usesRitual = Boolean(manaPlan && manaPlan.autoRituals && manaPlan.autoRituals.length > 0);
                    const dorkUidsAttr = usesDork ? manaPlan.tapDorks.map((d) => d.uid).join(',') : '';
                    const ritualUidsAttr = usesRitual ? manaPlan.autoRituals.map((r) => r.cardUid).join(',') : '';
                    const dorkIcons = usesDork ? manaPlan.tapDorks.map((d) => d.icon || '🧝').slice(0, 2).join('') : '';
                    const isSel = pendingSpell && pendingSpell.cardUid === c.uid;
                    const isPadCur = padActive && idx === curPadIdx;
                    const isLand = c.type === 'land';
                    const stateCls = isHuman
                      ? playable
                        ? 'is-playable'
                        : 'is-unplayable'
                      : canCast
                      ? 'is-ally-preview is-ally-ready is-suggestable'
                      : 'is-ally-preview is-suggestable';
                    const typeBadge = isAutoRitual
                      ? '🕯️ AUTO-CAST'
                      : usesRitual && usesDork
                      ? `🕯️+⚡ AUTO`
                      : usesRitual
                      ? `🕯️ AUTO-RITUAL`
                      : usesDork
                      ? `⚡ AUTO-TAP ${dorkIcons}`
                      : isLand && playable
                      ? '🏔️ PLAY LAND'
                      : c.type.toUpperCase();
                    return `
                      <button type="button"
                        class="mtg-card ${getCardColorTheme(c.colors)} ${stateCls} ${isAutoRitual ? 'is-auto-ritual' : ''} ${usesDork ? 'is-uses-dork' : ''} ${usesRitual ? 'is-uses-ritual' : ''} ${isSel ? 'is-selected' : ''} ${isPadCur ? (isP1 ? 'is-pad-p1' : 'is-pad-p2') : ''} ${isLand ? 'is-land-card' : ''}"
                        data-mtg-card="${esc(c.uid)}" data-mtg-seat="${esc(seat.id)}"
                        ${dorkUidsAttr ? `data-mtg-autotap-dorks="${esc(dorkUidsAttr)}"` : ''}
                        ${ritualUidsAttr ? `data-mtg-autorituals="${esc(ritualUidsAttr)}"` : ''}
                        title="${esc(c.name)} — ${esc(c.desc)}${isAutoRitual ? ' (Auto-casts automatically ONLY when needed to pay for another card!)' : ''}${usesRitual ? ' (Playable! Automatically casts Dark Ritual to pay!)' : ''}${usesDork ? ' (Playable! Auto-taps Mana Dork!)' : ''}${!isHuman ? ' — Click to suggest your AI Ally plays this now!' : ''}">
                        <div class="mtg-card-head">
                          <span class="mtg-card-key">${isKbFocused ? idx + 1 : isHuman ? (isP1 ? 'P1' : 'P2') : '💬'}</span>
                          <span class="mtg-card-name">${esc(c.name)}</span>
                          <span class="mtg-card-cost">${isLand ? '🏔️' : formatManaCostHtml(c.cost)}</span>
                        </div>
                        <div class="mtg-card-art">
                          <span class="mtg-card-emblem">${c.icon}</span>
                          <span class="mtg-card-type">${typeBadge}</span>
                        </div>
                        <div class="mtg-card-desc">${esc(c.desc)}</div>
                        ${
                          c.type === 'creature'
                            ? `<div class="mtg-card-pt">${c.pow}/${c.tgh}</div>`
                            : ''
                        }
                      </button>`;
                  })
                  .join('')
              : `<div class="dim" style="font-size:0.72rem;padding:18px 8px;">${esc(seat.name)}'s hand is empty (draws 1 next turn)</div>`
          }
        </div>
      </div>`;
  }

  function renderBattleHtml() {
    const blue = game.teams.blue;
    const red = game.teams.red;
    const sharedBlueMana = getSeatAvailableManaSummary(game, 'p1');
    const sharedRedMana = getSeatAvailableManaSummary(game, 'e1');
    const bluePoolTotal = Object.values(blue.pool || {}).reduce((a, b) => a + b, 0);
    const enemyFaceTargetable = pendingSpell && pendingSpell.targetMode === 'enemy_any';
    const p2AiCanCast =
      !p2HumanMode &&
      game.turnTeam === 'blue' &&
      (game.phase === 'main1' || game.phase === 'main2') &&
      game.seats.p2.hand.some((c) => canPlayMtgCard(game, 'p2', c));

    let phaseBtnText = '⏭️ End Turn';
    let phaseBtnCls = 'btn-gold';
    const showAttackControls = hasRecommendedBlueAttackers();
    if (game.turnTeam === 'blue') {
      if (game.phase === 'main1') {
        phaseBtnText = showAttackControls ? '⚔️ Attack Phase' : '⏭️ End Turn';
        phaseBtnCls = showAttackControls ? 'btn-primary' : 'btn-gold';
      } else if (game.phase === 'declare_attackers') {
        phaseBtnText = game.combat.attackers.length ? `⚔️ Launch Attack (${game.combat.attackers.length})!` : '⏭️ Skip Combat';
        phaseBtnCls = 'btn-primary';
      } else if (game.phase === 'declare_blockers') {
        phaseBtnText = '💥 Resolve Combat!';
        phaseBtnCls = 'btn-primary';
      }
    } else if (game.turnTeam === 'red' && game.phase === 'declare_blockers') {
      phaseBtnText = '💥 Resolve Blocks!';
      phaseBtnCls = 'btn-primary';
    } else {
      phaseBtnText = '⏳ Evil Turn…';
      phaseBtnCls = 'btn-ghost';
    }

    const oppDiff = enemyMmr - mmr;
    const oppDiffTxt = oppDiff > 0 ? `+${oppDiff}` : `${oppDiff}`;
    const oppDiffCol = oppDiff >= 30 ? '#fda4af' : oppDiff <= -30 ? '#86efac' : '#fde047';
    const streakChip =
      (mmrMatchup?.winStreak || 0) >= 2
        ? `<span class="mmr-streak-chip">🔥 ${mmrMatchup.winStreak}W</span>`
        : '';
    const redBoardCls = red.creatures.length >= 15 ? 'is-swarm' : red.creatures.length >= 9 ? 'is-crowded' : '';
    const blueBoardCls = blue.creatures.length >= 15 ? 'is-swarm' : blue.creatures.length >= 9 ? 'is-crowded' : '';

    return `
      <div class="hs2-shell mtg2-shell mtg2-arena">
        <!-- TOP HUD: ENEMY 2v2 TEAM & MENU -->
        <div class="hs2-topbar">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="mtg-face-btn is-red ${enemyFaceTargetable ? 'is-valid-tgt' : ''}" data-mtg-enemy-face>
              ${evilDuo?.[0]?.portrait ? `<img class="mtg-opp-mini-ava" src="${esc(evilDuo[0].portrait)}" alt="${esc(evilDuo[0].short || 'Rival')}" onerror="this.style.display='none'" />` : ''}
              ${evilDuo?.[1]?.portrait ? `<img class="mtg-opp-mini-ava" src="${esc(evilDuo[1].portrait)}" alt="${esc(evilDuo[1].short || 'Rival')}" onerror="this.style.display='none'" />` : ''}
              <span>${esc(evilDuo?.[0]?.flag || '⚔️')} ${esc(evilDuo?.[0]?.short || 'Rival 1')} &amp; ${esc(evilDuo?.[1]?.flag || '⚔️')} ${esc(evilDuo?.[1]?.short || 'Rival 2')}</span>
              <strong style="color:#fda4af;font-size:1rem;">❤️ ${red.hp}/${red.maxHp}</strong>
            </button>
            <span class="mtg-mmr-pill is-red" title="${esc(mmrMatchup?.matchupTag || 'Opponent Team MMR')} · ${esc(mmrMatchup?.enemyWrLabel || '')} · Decks: ${esc(getMtgArchetypeForHero(game.seats.e1.heroId).title)} + ${esc(getMtgArchetypeForHero(game.seats.e2.heroId).title)}">
              😈 <strong>${enemyMmr}</strong> MMR <small style="color:${oppDiffCol};">(${oppDiffTxt})</small>
              ${Number.isFinite(Number(mmrMatchup?.enemyWinRate)) ? `<small style="color:#fda4af;">· ${mmrMatchup.enemyWinRate}% WR (${mmrMatchup.enemyMatches || 12}g)</small>` : ''}
              ${mmrMatchup?.matchupTag ? `<span class="mtg-mmr-tag">${esc(mmrMatchup.matchupTag)}</span>` : ''}
            </span>
            <div class="mtg-enemy-lands" title="Enemy Decks: ${esc(game.seats.e1.heroName)} (${esc(getMtgArchetypeForHero(game.seats.e1.heroId).title)}) + ${esc(game.seats.e2.heroName)} (${esc(getMtgArchetypeForHero(game.seats.e2.heroId).title)})">
              <span class="dim" style="font-size:0.68rem;">${game.seats.e1.heroIcon} ${esc(getMtgArchetypeForHero(game.seats.e1.heroId).title)} + ${game.seats.e2.heroIcon} ${esc(getMtgArchetypeForHero(game.seats.e2.heroId).title)} · Mana (${sharedRedMana.total}):</span> ${renderLandSummaryHtml(game.seats.e1)}
            </div>
          </div>

          <div class="row" style="gap:6px;align-items:center;">
            <span class="tag tag-gold">Turn ${game.turnNum} · ${game.turnTeam === 'blue' ? '💙 YOUR TURN' : '❤️ EVIL TURN'}</span>
            <button type="button" class="btn btn-ghost btn-xs" data-mtg-pause>≡ Menu</button>
          </div>
        </div>

        <!-- ENEMY CREATURES BATTLEFIELD (UNLIMITED BOARD SIZE!) -->
        <div class="mtg-zone is-enemy-zone">
          <div class="mtg-board-row ${redBoardCls}">
            ${
              red.creatures.length
                ? red.creatures.map((cr) => renderCreatureCardHtml(cr, 'red')).join('')
                : '<div class="dim" style="font-size:0.78rem;padding:12px;">Evil Battlefield Empty — Summon Ramp Titans & Smash Face!</div>'
            }
          </div>
        </div>

        <!-- CENTER MTG PHASE RIBBON & ACTION CONTROLS -->
        <div class="mtg-phase-bar">
          <div class="mtg-phase-steps">
            <span class="mtg-step ${game.phase === 'main1' ? 'is-on' : ''}">☀️ Main 1</span>
            <span class="mtg-step ${game.phase === 'declare_attackers' ? 'is-on' : ''}">⚔️ Attack</span>
            <span class="mtg-step ${game.phase === 'declare_blockers' ? 'is-on' : ''}">🛡️ Block</span>
            <span class="mtg-step ${game.phase === 'main2' ? 'is-on' : ''}">🌙 Main 2</span>
          </div>
          <div class="mtg-banner-msg">${esc(bannerText)}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            ${
              pendingSpell
                ? '<button type="button" class="btn btn-ghost btn-xs" data-mtg-cancel>✕ Cancel Target</button>'
                : ''
            }
            ${
              p2AiCanCast
                ? '<button type="button" class="btn btn-ghost btn-xs" data-mtg-partner-cast title="Let AI Partner spend Shared Team Mana right now!">🤖 Partner Cast</button>'
                : ''
            }
            ${
              game.turnTeam === 'blue' && game.phase === 'declare_attackers'
                ? '<button type="button" class="btn btn-ghost btn-xs" data-mtg-back-main1>↩️ Back to Main 1</button>'
                : ''
            }
            ${
              game.turnTeam === 'blue' && (game.phase === 'main1' || game.phase === 'declare_attackers') && blue.creatures.some((c) => canCreatureAttack(game, c))
                ? '<button type="button" class="btn btn-gold btn-xs" data-mtg-attack-all title="Select Smart Attackers (click again to force ALL ready creatures!)">⚔️ Smart / All</button>'
                : ''
            }
            ${
              game.turnTeam === 'red' && game.phase === 'declare_blockers'
                ? '<button type="button" class="btn btn-gold btn-xs" data-mtg-auto-block>⚡ Auto-Block</button><button type="button" class="btn btn-ghost btn-xs" data-mtg-clear-blocks>🧹 Clear Blocks</button>'
                : ''
            }
            <label class="card-auto-combat-toggle ${autoCombatEnabled ? 'is-on' : ''}" title="Auto-Combat: Automatically runs Smart Attack & Smart Auto-Block combat (uncheck to declare attackers & blockers manually!)">
              <input type="checkbox" data-mtg-auto-combat ${autoCombatEnabled ? 'checked' : ''} />
              <span>⚔️ Auto-Combat</span>
            </label>
            <button type="button" class="btn ${phaseBtnCls} btn-sm" data-mtg-next-phase ${game.turnTeam === 'red' && game.phase !== 'declare_blockers' ? 'disabled' : ''}>
              ${phaseBtnText}
            </button>
          </div>
        </div>

        <!-- LIVE COMBAT BLOCK MATCHUPS PREVIEW (SHOWS EXACTLY WHAT BLOCKS WHAT BEFORE RESOLVING!) -->
        ${renderCombatBlockPreviewHtml()}

        <!-- BLUE 2v2 TEAM CREATURES BATTLEFIELD (UNLIMITED BOARD SIZE!) -->
        <div class="mtg-zone is-blue-zone">
          <div class="mtg-board-row ${blueBoardCls}">
            ${
              blue.creatures.length
                ? blue.creatures.map((cr) => renderCreatureCardHtml(cr, 'blue')).join('')
                : '<div class="dim" style="font-size:0.78rem;padding:12px;">Your Battlefield — Play Lands, Mana Dorks (Llanowar Elves) & Colossal Creatures!</div>'
            }
          </div>
        </div>

        <!-- BOTTOM SHARED 30 HP + SHARED TEAM MANA & BOTH PLAYERS' HANDS VISIBLE SIMULTANEOUSLY -->
        <div class="mtg-hand-dock">
          ${
            pendingSpell
              ? `<div class="between" style="gap:8px;flex-wrap:wrap;padding:6px 10px;margin-bottom:6px;border-radius:10px;border:1px solid rgba(250,204,21,0.85);background:linear-gradient(90deg, rgba(113,63,18,0.85), rgba(88,28,135,0.85));">
                  <strong style="font-size:0.78rem;color:#fef08a;">🎯 Targeting ${esc(pendingSpell.cardName)} — tap a highlighted ${pendingSpell.targetMode === 'ally_creature' ? 'FRIENDLY creature' : pendingSpell.targetMode === 'enemy_creature' ? 'ENEMY creature' : 'ENEMY creature or Face'}!</strong>
                  <div class="row" style="gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-gold btn-xs" data-mtg-auto-target>⚡ Smart Target</button>
                    <button type="button" class="btn btn-ghost btn-xs" data-mtg-cancel>✕ Cancel</button>
                  </div>
                </div>`
              : ''
          }
          <div class="mtg-seat-strip">
            <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
              <div class="mtg-face-btn is-blue">
                <span>💙 Blue Squad</span>
                <strong style="color:#86efac;font-size:1rem;">❤️ ${blue.hp}/${blue.maxHp}</strong>
              </div>
              <span class="mtg-mmr-pill is-blue" title="Your Team MMR, Winrate & Games: ${esc(mmrMatchup?.teamWrLabel || '0 games (New)')}">
                💙 Team <strong>${mmr}</strong> MMR ${mmrMatchup?.teamMatches > 0 ? `<small style="color:#86efac;">· ${mmrMatchup.teamWinRate}% WR (${mmrMatchup.teamMatches}g)</small>` : `<small style="color:#94a3b8;">· 0g New</small>`} ${streakChip}
              </span>
              <span class="tag tag-violet" style="font-size:0.74rem;">💎 SHARED TEAM MANA: ${sharedBlueMana.total} (${sharedBlueMana.untappedLands}/${sharedBlueMana.landCount} Lands${sharedBlueMana.dorks ? ` + ${sharedBlueMana.dorks} Dork${sharedBlueMana.dorks > 1 ? 's' : ''}` : ''}${bluePoolTotal ? ` + ${bluePoolTotal} Pool` : ''})</span>
              <div class="mtg-my-lands">${renderLandSummaryHtml(game.seats.p1)}</div>
            </div>
            <span class="dim" style="font-size:0.68rem;">
              ${
                p2HumanMode
                  ? '🎮 Simultaneous Turn · Shared Mana · Pad 1 = P1 · Pad 2 = P2'
                  : '🤝 Simultaneous Turn · Shared Mana · AI Partner spends leftover mana on Phase End!'
              }
            </span>
          </div>

          <div class="mtg-dual-hands">
            ${renderSeatHandTrayHtml(game.seats.p1, 1)}
            ${renderSeatHandTrayHtml(game.seats.p2, 2)}
          </div>
        </div>

        ${
          paused
            ? `
              <div class="hs2-overlay">
                <div class="hs2-modal-box">
                  <h3 style="margin:0 0 8px;color:#86efac;">🧙‍♂️ Velvet Gathering 2v2 — Paused</h3>
                  <p class="dim" style="font-size:0.8rem;margin:0 0 12px;">
                    Play 1 Land/turn · Ramp with Llanowar Elves, Rampant Growth, Cultivate & Dark Ritual ·
                    Attack & Block with Trample, Flying, Reach, First Strike, Deathtouch & Instant Combat Tricks!
                  </p>
                  <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary btn-sm" data-mtg-resume>▶ Resume</button>
                    <button type="button" class="btn btn-gold btn-sm" data-mtg-reselect>🔄 Change Decks</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-mtg-exit>🚪 Exit Arena</button>
                  </div>
                </div>
              </div>`
            : ''
        }

        ${
          finished
            ? `
              <div class="hs2-overlay">
                <div class="hs2-modal-box">
                  <h2 style="margin:0 0 8px;color:${game.winnerTeam === 'blue' ? '#86efac' : '#fda4af'};">
                    ${game.winnerTeam === 'blue' ? '🏆 TWO-HEADED VICTORY!' : '💔 PLANESWALKER DEFEAT'}
                  </h2>
                  <p class="dim" style="font-size:0.84rem;margin:0 0 14px;">
                    ${game.seats.p1.archTitle} &amp; ${game.seats.p2.archTitle} · Turn ${game.turnNum} · Blue HP: ${blue.hp}/${blue.maxHp}
                  </p>
                  ${!p2HumanMode ? `<div style="margin-bottom:12px;">${renderAiFlirtBannerCardHtml({ mode: game.winnerTeam === 'blue' ? 'victory' : 'defeat' })}</div>` : ''}
                  <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
                    <button type="button" class="btn btn-gold btn-sm" data-mtg-start>🔁 Requeue (Same Decks)</button>
                    <button type="button" class="btn btn-primary btn-sm" data-mtg-reselect>🧙‍♂️ Switch Decks</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-mtg-exit>🚪 Exit</button>
                  </div>
                </div>
              </div>`
            : ''
        }
      </div>`;
  }

  function mountShellOnce() {
    container.innerHTML = `
      <div class="mtg2-outer-shell aaa-studio-stage">
        ${renderMgQolToolbarHtml({ showCoopBar: false })}
        <div id="mtg-stage-mount"></div>
      </div>
    `;
    if (unbindToolbar) {
      try { unbindToolbar(); } catch {}
      unbindToolbar = null;
    }
    unbindToolbar = bindMgQolToolbar(container, {
      gameId: 'arcade_magic_2v2',
      gameTitle: 'Velvet Gathering 2v2',
      onPauseToggle: () => {
        if (screenMode !== 'battle') return false;
        paused = !paused;
        if (!paused) scheduleAiIfNeeded();
        else clearAllTimers();
        render();
        return paused;
      },
      onRestart: () => startMatch()
    });
  }

  function render({ background = false } = {}) {
    if (destroyed) return;
    // Never destroy a card/creature button underneath the player's finger/mouse between pointerdown, pointerup, and click!
    if (background && isPointerHeld()) {
      if (deferredRenderTimer) clearTimeout(deferredRenderTimer);
      deferredRenderTimer = setTimeout(() => {
        deferredRenderTimer = null;
        if (!destroyed) render({ background: true });
      }, 180);
      return;
    }
    if (!background && deferredRenderTimer) {
      clearTimeout(deferredRenderTimer);
      deferredRenderTimer = null;
    }
    let mount = container.querySelector('#mtg-stage-mount');
    if (!mount) {
      mountShellOnce();
      mount = container.querySelector('#mtg-stage-mount');
    }
    if (!mount) return;
    if (game) {
      const sig = `${game.turnNum}:${game.turnTeam}:${game.phase}:${game.teams?.red?.creatures?.length || 0}:${game.teams?.blue?.creatures?.length || 0}:${game.seats?.p1?.hand?.length || 0}:${game.seats?.p2?.hand?.length || 0}`;
      if (sig !== lastPhaseSig) {
        lastPhaseSig = sig;
        lastPhaseChangedAt = Date.now();
      }
    }
    const prevEnemyScroll = mount.querySelector('.mtg-zone.is-enemy-zone')?.scrollLeft || 0;
    const prevBlueScroll = mount.querySelector('.mtg-zone.is-blue-zone')?.scrollLeft || 0;
    const prevP1HandScroll = mount.querySelector('.mtg-hand-pane.is-p1-pane .mtg-hand-row')?.scrollLeft || 0;
    const prevP2HandScroll = mount.querySelector('.mtg-hand-pane.is-p2-pane .mtg-hand-row')?.scrollLeft || 0;
    mount.innerHTML = screenMode === 'select' ? renderSelectHtml() : renderBattleHtml();
    if (screenMode === 'battle') {
      const ez = mount.querySelector('.mtg-zone.is-enemy-zone');
      const bz = mount.querySelector('.mtg-zone.is-blue-zone');
      const h1 = mount.querySelector('.mtg-hand-pane.is-p1-pane .mtg-hand-row');
      const h2 = mount.querySelector('.mtg-hand-pane.is-p2-pane .mtg-hand-row');
      if (ez && prevEnemyScroll > 0) ez.scrollLeft = prevEnemyScroll;
      if (bz && prevBlueScroll > 0) bz.scrollLeft = prevBlueScroll;
      if (h1 && prevP1HandScroll > 0) h1.scrollLeft = prevP1HandScroll;
      if (h2 && prevP2HandScroll > 0) h2.scrollLeft = prevP2HandScroll;
      scheduleAutoLandIfSingleChoice();
      scheduleAutoAdvanceIfIdle();
    } else {
      clearAutoLandTimer();
      clearAutoEndTimer();
    }
  }

  function triggerSmartOrForceAttack() {
    if (!game || game.turnTeam !== 'blue') return false;
    if (game.phase !== 'main1' && game.phase !== 'declare_attackers') return false;
    const wasInDeclare = game.phase === 'declare_attackers';
    if (!wasInDeclare) {
      if (!enterDeclareAttackersPhase(game)) return false;
    }
    const smart = computeSmartAttackers(game, 'blue');
    const curSet = new Set(game.combat.attackers);
    const alreadyMatchesSmart =
      wasInDeclare &&
      (smart.attackerUids.length === 0 ||
        (curSet.size === smart.attackerUids.length && smart.attackerUids.every((u) => curSet.has(u))));

    if (alreadyMatchesSmart) {
      selectAllAttackers(game, { forceAll: true });
      bannerText = `⚔️ Force-selected ${game.combat.attackers.length} attacker(s) — click ⚔️ Launch Attack!`;
    } else {
      selectAllAttackers(game, { forceAll: false });
      bannerText = smart.isLethal
        ? `🔥 LETHAL ALPHA STRIKE READY (${game.combat.attackers.length})! Click ⚔️ Launch Attack!`
        : game.combat.attackers.length > 0
        ? `🧠 Smart Attack selected ${game.combat.attackers.length} attacker(s) (click again to force ALL) — click ⚔️ Launch Attack!`
        : '🛡️ Smart Attack holds blockers — click ⚔️ Smart / All again to force-attack!';
    }
    audio.playSpark();
    render();
    return true;
  }

  const onClick = (e) => {
    pointerDownInStage = false;
    pointerDownAt = 0;
    clickGraceUntil = 0;
    const btn = e.target.closest(
      '[data-mtg-exit], [data-mtg-slot], [data-mtg-filter], [data-mtg-pick-hero], [data-mtg-top-combo], [data-mtg-ally-random], [data-mtg-toggle-p2], [data-mtg-reroll-foes], [data-mtg-start], [data-mtg-pause], [data-mtg-resume], [data-mtg-reselect], [data-mtg-view-seat], [data-mtg-card], [data-mtg-creature], [data-mtg-enemy-face], [data-mtg-next-phase], [data-mtg-back-main1], [data-mtg-attack-all], [data-mtg-auto-block], [data-mtg-clear-blocks], [data-mtg-unassign-blk], [data-mtg-assign-lane], [data-mtg-partner-cast], [data-mtg-auto-target], [data-mtg-cancel]'
    );
    if (!btn) return;

    if (btn.hasAttribute('data-mtg-reroll-foes')) {
      const combo = getActiveMtgComboInfo(activeBattleP1HeroId || selectedP1HeroId, activeBattleP2HeroId || selectedP2HeroId);
      const rolledAlly = !p2HumanMode && isRandomAiAllyMode()
        ? rollRandomAiAllyForGame({ gameId: 'arcade_magic_2v2', playerMmr: combo.mmr })
        : null;
      const curComp = rolledAlly?.companion || getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_magic_2v2' });
      if (!p2HumanMode && curComp?.name) partnerLabel = curComp.name;
      evilDuo = getEvilRivalDuo('arcade_magic_2v2', curComp?.id || charDef?.id || 'graxdre');
      ensurePreviewEnemyHeroes({ forceReroll: true });
      mmrMatchup = rollDynamicOpponentMmr({
        teamMmr: combo.mmr,
        allyMmr: rolledAlly?.allyMmr || null,
        allyName: rolledAlly?.companion?.name || '',
        allyFlag: rolledAlly?.companion?.flag || '',
        allyMmrDelta: rolledAlly?.allyMmrDelta ?? null,
        gameId: 'arcade_magic_2v2',
        teamWins: combo.wins,
        teamMatches: combo.matches
      });
      mmrMatchup._comboSig = `${combo.key}:${combo.mmr}:${combo.wins}:${combo.matches}`;
      enemyMmr = mmrMatchup.enemyMmr;
      setActiveMatchMmrBanner(mmrMatchup);
      audio.playClick();
      render();
      return;
    }

    if (btn.hasAttribute('data-mtg-exit')) {
      if (finished && typeof flushPendingComplete === 'function') {
        const fn = flushPendingComplete;
        flushPendingComplete = null;
        fn();
        return;
      }
      cleanupMagic2v2();
      if (typeof onComplete === 'function' && !completionSent) {
        completionSent = true;
        onComplete({ kind: 'arcade_magic_2v2', cancelled: true });
      }
      return;
    }

    if (btn.hasAttribute('data-mtg-start')) {
      const wasFinished = finished;
      if (wasFinished && typeof flushPendingComplete === 'function') {
        const fn = flushPendingComplete;
        flushPendingComplete = null;
        fn();
        return;
      }
      if (wasFinished && !p2HumanMode) announceAiSearchingFlirt({ gameTitle: 'Velvet Gathering' });
      startMatch({ fromRematch: wasFinished });
      return;
    }
    if (btn.hasAttribute('data-mtg-reselect')) {
      if (finished && typeof flushPendingComplete === 'function') {
        const fn = flushPendingComplete;
        flushPendingComplete = null;
        fn();
        return;
      }
      clearAllTimers();
      screenMode = 'select';
      paused = false;
      finished = false;
      render();
      return;
    }
    if (btn.hasAttribute('data-mtg-pause')) {
      paused = !paused;
      if (!paused) scheduleAiIfNeeded();
      else clearAllTimers();
      render();
      return;
    }
    if (btn.hasAttribute('data-mtg-resume')) {
      paused = false;
      render();
      scheduleAiIfNeeded();
      return;
    }

    const slot = btn.getAttribute('data-mtg-slot');
    if (slot) {
      pickingSlot = slot;
      audio.playClick();
      render();
      return;
    }
    const mtgFilter = btn.getAttribute('data-mtg-filter');
    if (mtgFilter) {
      deckFilter = mtgFilter;
      cursorIdx = 0;
      audio.playClick();
      render();
      return;
    }
    const mtgTopCombo = btn.getAttribute('data-mtg-top-combo');
    if (mtgTopCombo) {
      const [c1, c2] = mtgTopCombo.split('+').map((s) => s.trim());
      if (c1 && ALL_MTG_SELECTABLE_DECKS.some((h) => h.id === c1)) {
        selectedP1HeroId = c1;
        saveMtgHero(P1_MTG_HERO_KEY, c1);
        cursorIdx = Math.max(0, ALL_MTG_SELECTABLE_DECKS.findIndex((h) => h.id === c1));
      }
      if (c2 && ALL_MTG_SELECTABLE_DECKS.some((h) => h.id === c2)) {
        selectedP2HeroId = c2;
        saveMtgHero(P2_MTG_HERO_KEY, c2);
      }
      audio.playSpark();
      render();
      return;
    }

    const pickHero = btn.getAttribute('data-mtg-pick-hero');
    if (pickHero) {
      if (pickingSlot === 'p1') { selectedP1HeroId = pickHero; saveMtgHero(P1_MTG_HERO_KEY, pickHero); }
      else { selectedP2HeroId = pickHero; saveMtgHero(P2_MTG_HERO_KEY, pickHero); }
      cursorIdx = Math.max(0, ALL_MTG_SELECTABLE_DECKS.findIndex((h) => h.id === pickHero));
      audio.playClick();
      if (!p2HumanMode) {
        const pickedCls = pickHero === 'random' ? { name: 'Random Deck' } : getMtgDeckClass(pickHero);
        announceAiHeroPickFlirt({ heroName: pickedCls?.name || '' });
      }
      render();
      return;
    }
    if (btn.hasAttribute('data-mtg-ally-random')) {
      selectedP2HeroId = 'random';
      saveMtgHero(P2_MTG_HERO_KEY, 'random');
      audio.playSpark();
      render();
      return;
    }
    if (btn.hasAttribute('data-mtg-toggle-p2')) {
      p2HumanMode = !p2HumanMode;
      audio.playClick();
      render();
      return;
    }

    if (screenMode !== 'battle' || !game || paused || finished) return;

    const vSeat = btn.getAttribute('data-mtg-view-seat');
    if (vSeat && (vSeat === 'p1' || (vSeat === 'p2' && p2HumanMode))) {
      kbSeatId = vSeat;
      pendingSpell = null;
      audio.playClick();
      render();
      return;
    }

    if (btn.hasAttribute('data-mtg-auto-target')) {
      if (pendingSpell) {
        const seat = game.seats[pendingSpell.seatId];
        const card = seat?.hand?.find((c) => c.uid === pendingSpell.cardUid);
        const smartTgt = card ? chooseSmartTargetForMtgCard(game, pendingSpell.seatId, card) : null;
        if (card && smartTgt && playMtgCardFromHand(game, pendingSpell.seatId, pendingSpell.cardUid, smartTgt)) {
          pendingSpell = null;
          manualBackToMain1Turn = -1;
          lastPhaseChangedAt = Date.now();
          bannerText = `✨ Cast ${card.icon} ${card.name}!`;
          processEvents();
          render();
          scheduleAiIfNeeded();
        } else {
          pendingSpell = null;
          audio.playWarning();
          bannerText = '⚠️ No valid target or mana for that spell right now.';
          render();
        }
      }
      return;
    }

    if (btn.hasAttribute('data-mtg-cancel')) {
      pendingSpell = null;
      selectedBlockerUid = null;
      audio.playClick();
      render();
      return;
    }

    if (btn.hasAttribute('data-mtg-back-main1')) {
      if (cancelDeclareAttackersToMain1(game)) {
        manualBackToMain1Turn = game.turnNum;
        bannerText = '☀️ Back to Main Phase 1 — Play Lands, Tap Mana Dorks & Cast Spells!';
        audio.playClick();
        render();
      }
      return;
    }

    if (btn.hasAttribute('data-mtg-attack-all')) {
      triggerSmartOrForceAttack();
      return;
    }

    if (btn.hasAttribute('data-mtg-auto-block')) {
      autoAssignBlockers(game, 'blue', 1.0);
      selectedBlockerUid = null;
      const assignedCount = Object.values(game.combat.blocks || {}).reduce((s, arr) => s + (arr?.length || 0), 0);
      bannerText = assignedCount > 0
        ? `🛡️ Smart Auto-Block assigned (${assignedCount} block${assignedCount > 1 ? 's' : ''})! Review matchups below or click 💥 Resolve Blocks!`
        : '🛡️ Smart Auto-Block recommends taking damage (saving blockers)! Click 💥 Resolve Blocks!';
      audio.playSpark();
      render();
      return;
    }

    if (btn.hasAttribute('data-mtg-clear-blocks')) {
      clearAllBlockers(game);
      selectedBlockerUid = null;
      bannerText = '🧹 All blocks cleared — tap your creatures to block manually, hit ⚡ Auto-Block, or 💥 Resolve Blocks!';
      audio.playClick();
      render();
      return;
    }

    const unassignUid = btn.getAttribute('data-mtg-unassign-blk');
    if (unassignUid && game.turnTeam === 'red' && game.phase === 'declare_blockers') {
      assignBlocker(game, unassignUid, null);
      selectedBlockerUid = null;
      bannerText = '🛡️ Blocker unassigned — tap your creature then an attacker/lane to reassign!';
      audio.playClick();
      render();
      return;
    }

    const assignLaneUid = btn.getAttribute('data-mtg-assign-lane');
    if (assignLaneUid && selectedBlockerUid && game.turnTeam === 'red' && game.phase === 'declare_blockers') {
      const ok = assignBlocker(game, selectedBlockerUid, assignLaneUid);
      if (ok) {
        selectedBlockerUid = null;
        bannerText = '🛡️ Block assigned! Review matchups below or click 💥 Resolve Blocks!';
        audio.playSpark();
      } else {
        audio.playWarning();
        bannerText = '🪽 Flying creatures can ONLY be blocked by Flying or Reach!';
      }
      render();
      return;
    }

    if (btn.hasAttribute('data-mtg-partner-cast')) {
      const n = letAiPartnerSpendSharedMana();
      if (n > 0) {
        audio.playSpark();
        bannerText = `🤖 ${game.seats.p2.name} played ${n} card${n > 1 ? 's' : ''} using Shared Team Mana!`;
      } else {
        audio.playWarning();
        bannerText = `🤖 ${game.seats.p2.name} has no playable cards with current Shared Mana.`;
      }
      render();
      return;
    }

    if (btn.hasAttribute('data-mtg-next-phase')) {
      handlePrimaryPhaseAction();
      return;
    }

    const cardUid = btn.getAttribute('data-mtg-card');
    if (cardUid) {
      const sid = btn.getAttribute('data-mtg-seat') || 'p1';
      if (sid === 'p2' && !game.seats.p2.isHuman) {
        handleSuggestAllyMtgCard(cardUid);
        return;
      }
      if (p2HumanMode && (sid === 'p1' || sid === 'p2')) kbSeatId = sid;
      handleCardClick(sid, cardUid);
      return;
    }

    if (btn.hasAttribute('data-mtg-enemy-face')) {
      if (pendingSpell && pendingSpell.targetMode === 'enemy_any') {
        const spellName = pendingSpell.cardName || 'Spell';
        const ok = playMtgCardFromHand(game, pendingSpell.seatId, pendingSpell.cardUid, { kind: 'face', team: 'red' });
        pendingSpell = null;
        if (ok) {
          manualBackToMain1Turn = -1;
          lastPhaseChangedAt = Date.now();
          bannerText = `✨ Cast ${spellName} at Enemy Face!`;
          processEvents();
          render();
          scheduleAiIfNeeded();
        } else {
          audio.playWarning();
          bannerText = `⚠️ Could not cast ${spellName} — check Shared Team Mana!`;
          render();
        }
      }
      return;
    }

    const crUid = btn.getAttribute('data-mtg-creature');
    if (crUid) {
      const crTeam = btn.getAttribute('data-mtg-team');

      // 1. Resolving a Targeted Spell (Giant Growth, Lightning Bolt, Doom Blade, Putrefy, Unsummon, etc.)!
      if (pendingSpell) {
        if (pendingSpell.targetMode === 'ally_creature' && crTeam === 'blue') {
          const spellName = pendingSpell.cardName || 'Spell';
          const ok = playMtgCardFromHand(game, pendingSpell.seatId, pendingSpell.cardUid, { kind: 'ally_creature', uid: crUid });
          pendingSpell = null;
          if (ok) {
            manualBackToMain1Turn = -1;
            lastPhaseChangedAt = Date.now();
            bannerText = `✨ Cast ${spellName}!`;
            processEvents();
            render();
            scheduleAiIfNeeded();
          } else {
            audio.playWarning();
            bannerText = `⚠️ Could not cast ${spellName} — check Shared Team Mana!`;
            render();
          }
          return;
        }
        if ((pendingSpell.targetMode === 'enemy_creature' || pendingSpell.targetMode === 'enemy_any') && crTeam === 'red') {
          const spellName = pendingSpell.cardName || 'Spell';
          const ok = playMtgCardFromHand(game, pendingSpell.seatId, pendingSpell.cardUid, { kind: 'enemy_creature', uid: crUid });
          if (ok) {
            pendingSpell = null;
            manualBackToMain1Turn = -1;
            lastPhaseChangedAt = Date.now();
            bannerText = `✨ Cast ${spellName}!`;
            processEvents();
            render();
            scheduleAiIfNeeded();
          } else {
            audio.playWarning();
            bannerText = '💠 That creature has Hexproof (cannot be targeted)!';
            hype?.coach('coach_mtg_hexproof_target', { cooldownMs: 18000 });
            render();
          }
          return;
        }
      }

      // 2. Blue Turn — Tap Mana Dorks (Llanowar Elves / Birds / Deep-Shadow Elves) OR Declare Attackers!
      if (game.turnTeam === 'blue' && crTeam === 'blue') {
        const cr = game.teams.blue.creatures.find((m) => m.uid === crUid);
        if (
          cr &&
          (game.phase === 'main1' || game.phase === 'main2' || game.phase === 'declare_blockers') &&
          canCreatureTapForMana(cr)
        ) {
          const addedCol = tapCreatureForMana(game, crUid, null, 'blue');
          if (addedCol) {
            processEvents();
            bannerText = `💎 Tapped ${cr.icon} ${cr.name} for +1 ${MTG_COLORS[addedCol]?.icon || '🌲'} Shared Team Mana!`;
            render();
          }
          return;
        }
        if (game.phase === 'main1') {
          if (cr && canCreatureAttack(game, cr)) {
            enterDeclareAttackersPhase(game);
            toggleAttacker(game, crUid);
            bannerText = '⚔️ Toggle more attackers or click Launch Attack (or ↩️ Back to Main 1)!';
            audio.playClick();
            render();
          }
          return;
        }
        if (game.phase === 'declare_attackers') {
          if (toggleAttacker(game, crUid)) {
            audio.playClick();
            render();
          }
          return;
        }
      }

      // 3. Red Turn — Blue Interactive Declare Blockers!
      if (game.turnTeam === 'red' && game.phase === 'declare_blockers') {
        if (crTeam === 'blue') {
          const blk = game.teams.blue.creatures.find((m) => m.uid === crUid);
          if (!blk || blk.tapped) {
            audio.playWarning();
            return;
          }
          if (selectedBlockerUid === crUid) {
            // Clicking same blocker twice unassigns its block cleanly
            assignBlocker(game, crUid, null);
            selectedBlockerUid = null;
            bannerText = '🛡️ Blocker unassigned.';
          } else {
            selectedBlockerUid = crUid;
            bannerText = `🛡️ Tap a RED attacking creature for ${blk.name} (${effPow(blk)}/${effTgh(blk)}) to block!`;
          }
          audio.playClick();
          render();
          return;
        }
        if (crTeam === 'red' && selectedBlockerUid) {
          const ok = assignBlocker(game, selectedBlockerUid, crUid);
          if (ok) {
            selectedBlockerUid = null;
            bannerText = '🛡️ Block assigned! Assign more or click 💥 Resolve Blocks!';
            audio.playSpark();
          } else {
            audio.playWarning();
            bannerText = '🪽 Flying creatures can ONLY be blocked by Flying or Reach!';
          }
          render();
        }
      }
    }
  };

  // Keyboard shortcuts (1–8 cast card, A Attack All, B Auto-Block, Space/Enter Next Phase, Esc Pause/Cancel)
  const onKeyDown = (e) => {
    if (destroyed) return;
    if (e.key === 'Escape') {
      if (pendingSpell || selectedBlockerUid) {
        pendingSpell = null;
        selectedBlockerUid = null;
        render();
      } else if (screenMode === 'battle') {
        paused = !paused;
        if (!paused) scheduleAiIfNeeded();
        else clearAllTimers();
        render();
      }
      return;
    }
    if (screenMode === 'select') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startMatch();
      }
      return;
    }
    if (paused || finished || !game) return;
    if (e.key === 'Tab' && p2HumanMode) {
      e.preventDefault();
      kbSeatId = kbSeatId === 'p1' ? 'p2' : 'p1';
      audio.playClick();
      render();
      return;
    }
    if (e.key >= '1' && e.key <= '8') {
      const idx = Number(e.key) - 1;
      const seat = game.seats[p2HumanMode ? kbSeatId : 'p1'];
      if (seat && seat.hand[idx]) handleCardClick(seat.id, seat.hand[idx].uid);
    } else if (e.key === 'a' || e.key === 'A') {
      triggerSmartOrForceAttack();
    } else if (e.key === 'b' || e.key === 'B') {
      if (game.turnTeam === 'red' && game.phase === 'declare_blockers') {
        autoAssignBlockers(game, 'blue', 1.0);
        audio.playSpark();
        render();
      }
    } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      handlePrimaryPhaseAction();
    }
  };

  // Smart auto-target helper so Xbox players can confirm targeted spells cleanly with A!
  function resolvePendingSpellAutoTarget(seatId) {
    if (!pendingSpell || pendingSpell.seatId !== seatId || !game) return false;
    let tgt = null;
    if (pendingSpell.targetMode === 'ally_creature') {
      const best = [...game.teams.blue.creatures].sort((a, b) => effPow(b) - effPow(a))[0];
      if (best) tgt = { kind: 'ally_creature', uid: best.uid };
    } else if (pendingSpell.targetMode === 'enemy_creature' || pendingSpell.targetMode === 'enemy_any') {
      const bestEnemy = [...game.teams.red.creatures]
        .filter((cr) => !cr.hexproof)
        .sort((a, b) => effPow(b) - effPow(a))[0];
      if (bestEnemy) tgt = { kind: 'enemy_creature', uid: bestEnemy.uid };
      else if (pendingSpell.targetMode === 'enemy_any') tgt = { kind: 'face', team: 'red' };
    }
    if (!tgt) return false;
    const ok = playMtgCardFromHand(game, pendingSpell.seatId, pendingSpell.cardUid, tgt);
    if (ok) {
      pendingSpell = null;
      manualBackToMain1Turn = -1;
      processEvents();
      render();
      scheduleAiIfNeeded();
      return true;
    }
    return false;
  }

  // Smooth Independent Xbox 1P & 2P Gamepad Loop!
  // Controller 1 strictly plays P1's hand; Controller 2 strictly plays P2's hand!
  let rafPad = 0;
  let pad1Cooldown = 0;
  let pad2Cooldown = 0;

  const handleBattlePadForSeat = (snap, seatId, ts) => {
    const isP1 = seatId === 'p1';
    const seat = game?.seats?.[seatId];
    if (!seat || !seat.isHuman) return false;
    const dx = snap.lx || (snap.right ? 1 : snap.left ? -1 : 0);

    if (snap.y) {
      handlePrimaryPhaseAction();
      return 240;
    }
    if (snap.x) {
      if (game.turnTeam === 'red' && game.phase === 'declare_blockers') {
        autoAssignBlockers(game, 'blue', 1.0);
        audio.playSpark();
        render();
        return 220;
      }
      if (game.turnTeam === 'blue' && triggerSmartOrForceAttack()) {
        return 220;
      }
      return 0;
    }
    if (snap.lb || snap.rb || Math.abs(dx) > 0.55) {
      if (isP1) pad1Active = true;
      else pad2Active = true;
      if (seat.hand.length) {
        const dir = snap.rb || dx > 0.55 ? 1 : -1;
        if (isP1) pad1Idx = (pad1Idx + dir + seat.hand.length) % seat.hand.length;
        else pad2Idx = (pad2Idx + dir + seat.hand.length) % seat.hand.length;
        audio.playClick();
        render();
      }
      return 170;
    }
    if (snap.a) {
      if (isP1) pad1Active = true;
      else pad2Active = true;
      if (pendingSpell && pendingSpell.seatId === seatId) {
        if (resolvePendingSpellAutoTarget(seatId)) return 220;
      }
      if (seat.hand.length) {
        const idx = (isP1 ? pad1Idx : pad2Idx) % seat.hand.length;
        const card = seat.hand[idx];
        if (card) handleCardClick(seat.id, card.uid);
      }
      return 210;
    }
    if (snap.b && (pendingSpell || selectedBlockerUid)) {
      pendingSpell = null;
      selectedBlockerUid = null;
      render();
      return 180;
    }
    return 0;
  };

  const pollPad = (ts) => {
    if (destroyed) return;
    rafPad = requestAnimationFrame(pollPad);

    const snap1 = gamepad?.poll ? gamepad.poll(0) : null;
    if (snap1 && ts >= pad1Cooldown) {
      const dx = snap1.lx || (snap1.right ? 1 : snap1.left ? -1 : 0);
      const dy = snap1.ly || (snap1.down ? 1 : snap1.up ? -1 : 0);

      if (snap1.start) {
        pad1Cooldown = ts + 260;
        if (screenMode === 'battle') {
          paused = !paused;
          if (!paused) scheduleAiIfNeeded();
          else clearAllTimers();
          render();
        }
      } else if (screenMode === 'select') {
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          pad1Cooldown = ts + 170;
          const step = Math.abs(dy) > 0.5 ? (dy > 0 ? 5 : -5) : (dx > 0 ? 1 : -1);
          cursorIdx = (cursorIdx + step + ALL_MTG_SELECTABLE_DECKS.length) % ALL_MTG_SELECTABLE_DECKS.length;
          const h = ALL_MTG_SELECTABLE_DECKS[cursorIdx];
          if (pickingSlot === 'p1') { selectedP1HeroId = h.id; saveMtgHero(P1_MTG_HERO_KEY, h.id); }
          else { selectedP2HeroId = h.id; saveMtgHero(P2_MTG_HERO_KEY, h.id); }
          audio.playClick();
          render();
        } else if (snap1.x) {
          pad1Cooldown = ts + 200;
          pickingSlot = pickingSlot === 'p1' ? 'p2' : 'p1';
          audio.playClick();
          render();
        } else if (snap1.a) {
          pad1Cooldown = ts + 280;
          startMatch();
        }
      } else if (!paused && !finished && game) {
        const wait = handleBattlePadForSeat(snap1, 'p1', ts);
        if (wait) pad1Cooldown = ts + wait;
      }
    }

    // Controller 2 strictly controls P2's hand independently when playing 2P Co-Op!
    const snap2 = gamepad?.poll ? gamepad.poll(1) : null;
    if (snap2 && ts >= pad2Cooldown && screenMode === 'battle' && !paused && !finished && game && p2HumanMode) {
      const wait2 = handleBattlePadForSeat(snap2, 'p2', ts);
      if (wait2) pad2Cooldown = ts + wait2;
    }
  };

  const onChange = (e) => {
    const chk = e.target?.closest?.('[data-mtg-auto-combat]');
    if (!chk) return;
    autoCombatEnabled = Boolean(chk.checked);
    try { localStorage.setItem(MTG_AUTO_COMBAT_KEY, autoCombatEnabled ? '1' : '0'); } catch {}
    audio.playClick();
    bannerText = autoCombatEnabled
      ? '⚔️ Auto-Combat ON — Smart Attack & Smart Auto-Block run automatically!'
      : '🎮 Auto-Combat OFF — Manual attacker & blocker control active!';
    render();
  };

  function handleSuggestAllyMtgCard(cardUid) {
    if (!game || game.status !== 'playing' || !game.seats.p2) return;
    const seat = game.seats.p2;
    const card = seat.hand.find((c) => c.uid === cardUid);
    if (!card) return;

    if (isPureShortTermManaBurstCard(card)) {
      audio.playClick();
      bannerText = `🕯️ ${seat.name}: "${card.name} auto-casts automatically whenever we need the mana!"`;
      hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: false, reason: 'auto_ritual' });
      render();
      return;
    }

    const isMyTurn = game.turnTeam === 'blue';
    const isMain = isMyTurn && (game.phase === 'main1' || game.phase === 'main2');
    const isLegalWindow = card.type === 'instant'
      ? (isMain || game.phase === 'declare_blockers' || (isMyTurn && game.phase === 'declare_attackers'))
      : isMain;
    if (!isLegalWindow) {
      audio.playWarning();
      bannerText = `💬 ${seat.name} can't cast ${card.name} during this phase — wait for Main Phase!`;
      hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: false, reason: 'phase' });
      render();
      return;
    }

    if (card.type === 'land' && seat.landPlayedThisTurn) {
      audio.playWarning();
      bannerText = `🏔️ ${seat.name} already played a Land this turn!`;
      hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: false, reason: 'land_used' });
      render();
      return;
    }

    if (canPlayMtgCard(game, 'p2', card)) {
      const needT = mtgCardNeedsTarget(card, game, 'p2');
      const smartTgt = needT ? chooseSmartTargetForMtgCard(game, 'p2', card) : null;
      if (needT && !smartTgt) {
        audio.playWarning();
        bannerText = `💬 ${seat.name}: "No valid target for ${card.name} right now!"`;
        hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: false, reason: 'target' });
        render();
        return;
      }
      const ok = playMtgCardFromHand(game, 'p2', card.uid, smartTgt);
      if (ok) {
        audio.playSpark();
        bannerText = `💋 ${seat.name} played ${card.icon} ${card.name} right on your cue!`;
        processEvents();
        hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: true });
        render();
        scheduleAiIfNeeded();
        return;
      }
    }

    const noTargetOrFull =
      (card.target === 'ally_creature' && game.teams.blue.creatures.length === 0) ||
      (card.target === 'enemy_creature' && game.teams.red.creatures.filter((cr) => !cr.hexproof).length === 0);
    audio.playWarning();
    bannerText = noTargetOrFull
      ? `💬 ${seat.name}: "No valid target for ${card.name} right now!"`
      : `💬 ${seat.name}: "Need a tiny bit more Shared Mana for ${card.name}!"`;
    hype?.onCardSuggested({
      cardName: card.name,
      cardIcon: card.icon,
      accepted: false,
      reason: noTargetOrFull ? 'target' : 'mana'
    });
    render();
  }

  // MTG Arena Hover Auto-Tap Preview: hovering/focusing a playable card highlights the exact mana dorks & auto-rituals it will use!
  const clearAutoTapPreview = () => {
    container.querySelectorAll('.is-autotap-preview').forEach((el) => el.classList.remove('is-autotap-preview'));
  };
  const onHoverIn = (e) => {
    const cardBtn = e.target?.closest?.('[data-mtg-autotap-dorks], [data-mtg-autorituals]');
    if (!cardBtn) return;
    clearAutoTapPreview();
    const dorkUids = (cardBtn.getAttribute('data-mtg-autotap-dorks') || '').split(',').filter(Boolean);
    dorkUids.forEach((uid) => {
      container.querySelector(`[data-mtg-creature="${uid}"]`)?.classList.add('is-autotap-preview');
    });
    const ritualUids = (cardBtn.getAttribute('data-mtg-autorituals') || '').split(',').filter(Boolean);
    ritualUids.forEach((uid) => {
      container.querySelector(`[data-mtg-card="${uid}"]`)?.classList.add('is-autotap-preview');
    });
  };
  const onHoverOut = (e) => {
    const cardBtn = e.target?.closest?.('[data-mtg-autotap-dorks], [data-mtg-autorituals]');
    if (!cardBtn) return;
    if (e.relatedTarget && cardBtn.contains(e.relatedTarget)) return;
    clearAutoTapPreview();
  };

  const unsubMtgComp = onAiCompanionChange((picked) => {
    if (destroyed || p2HumanMode || !picked) return;
    partnerLabel = picked.name;
    if (game?.seats?.p2) game.seats.p2.name = picked.name;
    render({ background: true });
  });

  const onZoneWheel = (e) => {
    const zone = e.target?.closest?.('.mtg-zone');
    if (!zone || zone.scrollWidth <= zone.clientWidth + 2) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      zone.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  };

  const onPointerDown = (e) => {
    if (e.target?.closest?.('[data-mtg-card], [data-mtg-creature], [data-mtg-enemy-face], [data-mtg-next-phase]')) {
      pointerDownInStage = true;
      pointerDownAt = Date.now();
      clickGraceUntil = pointerDownAt + 650;
      // Pause auto-end briefly while player is actively pressing a card so AI partner never snatches mana mid-click!
      if (e.target.closest('[data-mtg-card]')) clearAutoEndTimer();
    }
  };
  const onPointerUp = () => {
    const wasDown = pointerDownInStage;
    pointerDownInStage = false;
    pointerDownAt = 0;
    // Keep a short 360ms grace window between pointerup and click (critical on mobile touch browsers!)
    // so background timers never wipe the <button data-mtg-card> DOM before click fires!
    if (wasDown) clickGraceUntil = Date.now() + 360;
    if (wasDown && !destroyed && !paused && !finished && screenMode === 'battle' && game && game.status === 'playing') {
      // Re-arm auto-land & auto-advance after the click grace window if no click happened (e.g. phone touch scroll across hand)!
      setTimeout(() => {
        if (destroyed || paused || finished || screenMode !== 'battle' || !game || game.status !== 'playing') return;
        if (!autoLandTimer) scheduleAutoLandIfSingleChoice();
        if (!autoEndTimer) scheduleAutoAdvanceIfIdle();
      }, 390);
    }
  };

  // Turn Safety Watchdog: guarantees Evil Turn, Combat, & Main 1/2 Auto-End can NEVER freeze or stall on PC or Phone!
  watchdogTimer = setInterval(() => {
    if (destroyed || paused || finished || screenMode !== 'battle' || !game || game.status !== 'playing') return;
    const stalledMs = Date.now() - lastPhaseChangedAt;
    if (game.turnTeam === 'red') {
      if (game.phase !== 'declare_blockers') {
        if (!aiTimer) {
          scheduleAiIfNeeded();
        } else if (stalledMs > 3400) {
          clearAiTimer();
          redActionsThisTurn = 0;
          endMtgTurn(game);
          game._redBlocksLocked = false;
          game._blueAutoBlockedOnce = false;
          manualBackToMain1Turn = -1;
          bannerText = `☀️ Turn ${game.turnNum} — Your Turn!`;
          try { processEvents(); } catch {}
          render({ background: false });
          scheduleAiIfNeeded();
        }
      } else {
        const redAttackers = (game.combat.attackers || [])
          .map((uid) => game.teams.red.creatures.find((m) => m.uid === uid))
          .filter(Boolean);
        const blueHasLegalBlockers =
          redAttackers.length > 0 &&
          game.teams.blue.creatures.some((b) => !b.tapped && redAttackers.some((a) => canCreatureBlockAttacker(b, a)));
        const blueHasInstant = hasAnyHumanPlayableCard();
        const shouldAutoPassRedCombat =
          redAttackers.length === 0 || (!blueHasLegalBlockers && !blueHasInstant) || (autoCombatEnabled && !blueHasInstant);
        if (shouldAutoPassRedCombat && !pendingSpell && !selectedBlockerUid) {
          if (stalledMs > 2800) {
            clearAiTimer();
            clearAutoEndTimer();
            game._blueAutoBlockedOnce = false;
            try {
              resolveCombatDamage(game);
              processEvents();
            } catch {
              if (game.phase === 'declare_blockers') game.phase = 'main2';
            }
            render({ background: false });
            scheduleAiIfNeeded();
          } else if (!aiTimer && !autoEndTimer && stalledMs > 1200) {
            scheduleAiIfNeeded();
            scheduleAutoAdvanceIfIdle();
          }
        }
      }
      return;
    }

    // Blue Turn self-healing watchdog (never stuck on Main 2 with 0 mana, never stuck waiting on Red blockers!)
    if (game.turnTeam === 'blue') {
      if (game.phase === 'declare_blockers') {
        if (!game._redBlocksLocked) {
          if (!aiTimer && stalledMs > 1100) {
            scheduleAiIfNeeded();
          } else if (stalledMs > 3000) {
            clearAiTimer();
            try { autoAssignBlockers(game, 'red', Math.max(0.25, Math.min(0.95, Number(aiProfile?.skill ?? 0.55)))); } catch {}
            game._redBlocksLocked = true;
            render({ background: false });
            scheduleAiIfNeeded();
          }
        } else if (!pendingSpell && !hasAnyHumanPlayableCard()) {
          if (stalledMs > 2400) {
            clearAiTimer();
            clearAutoEndTimer();
            game._redBlocksLocked = false;
            try {
              resolveCombatDamage(game);
              processEvents();
            } catch {
              if (game.phase === 'declare_blockers') game.phase = 'main2';
            }
            bannerText = game.status === 'playing' ? '🌙 Main Phase 2 — Cast post-combat spells or End Turn!' : bannerText;
            render({ background: false });
            scheduleAiIfNeeded();
          } else if (!aiTimer && !autoEndTimer && stalledMs > 1000) {
            scheduleAutoAdvanceIfIdle();
          }
        }
      } else if (game.phase === 'declare_attackers') {
        const hasReady = game.teams.blue.creatures.some((c) => canCreatureAttack(game, c));
        if ((!hasReady || autoCombatEnabled) && !aiTimer && !autoEndTimer && stalledMs > 1100) {
          scheduleAutoAdvanceIfIdle();
        }
      } else if (game.phase === 'main1' || game.phase === 'main2') {
        if (isWaitingOnAiPartnerFreeLand()) {
          if (!aiTimer) scheduleAiIfNeeded();
        } else if (hasPendingSingleLandAutoPlay()) {
          if (!autoLandTimer && !isPointerHeld()) scheduleAutoLandIfSingleChoice();
        } else if (
          !pendingSpell &&
          !selectedBlockerUid &&
          !hasAnyHumanPlayableCard() &&
          !(game.phase === 'main1' && manualBackToMain1Turn === game.turnNum) &&
          !autoEndTimer &&
          !autoLandTimer &&
          !aiTimer &&
          !isPointerHeld() &&
          stalledMs > 1100
        ) {
          scheduleAutoAdvanceIfIdle();
        }
      }
    }
  }, 900);

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('touchend', onPointerUp, { passive: true });
  window.addEventListener('touchcancel', onPointerUp, { passive: true });
  window.addEventListener('blur', onPointerUp);
  container.addEventListener('click', onClick);
  container.addEventListener('change', onChange);
  container.addEventListener('mouseover', onHoverIn);
  container.addEventListener('mouseout', onHoverOut);
  container.addEventListener('focusin', onHoverIn);
  container.addEventListener('focusout', onHoverOut);
  container.addEventListener('wheel', onZoneWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  unbindKey = () => window.removeEventListener('keydown', onKeyDown);
  gamepad.clearFocus?.();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') {
        container.querySelector('[data-xbox-menu-open]')?.click();
      }
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );
  rafPad = requestAnimationFrame(pollPad);

  if (opts.requeue) {
    startMatch({ fromRematch: true, alreadyRolledAlly: true });
  } else {
    render();
    if (!p2HumanMode) {
      announceAiLobbyFlirt({ gameTitle: 'Velvet Gathering' });
    }
  }

  activeMtgCleanup = () => {
    destroyed = true;
    clearActiveMatchMmrBanner();
    try { unsubMtgComp(); } catch {}
    clearAllTimers();
    if (watchdogTimer) { clearInterval(watchdogTimer); watchdogTimer = null; }
    if (pendingCompleteTimer) { clearTimeout(pendingCompleteTimer); pendingCompleteTimer = null; }
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    if (rafPad) cancelAnimationFrame(rafPad);
    container.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('touchend', onPointerUp);
    window.removeEventListener('touchcancel', onPointerUp);
    window.removeEventListener('blur', onPointerUp);
    container.removeEventListener('click', onClick);
    container.removeEventListener('change', onChange);
    container.removeEventListener('mouseover', onHoverIn);
    container.removeEventListener('mouseout', onHoverOut);
    container.removeEventListener('focusin', onHoverIn);
    container.removeEventListener('focusout', onHoverOut);
    container.removeEventListener('wheel', onZoneWheel);
    if (unbindKey) { try { unbindKey(); } catch {} }
    if (unbindToolbar) { try { unbindToolbar(); } catch {} }
    gamepad.setMinigameHandler(null);
    releaseGameOrientation();
  };
}
