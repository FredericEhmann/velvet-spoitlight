// Velvet & Spotlight — ✨🏛️ PETTY UNGODLINESS (MARVEL SNAP × ROGUELIKE · 1v1 & 2v2)
// Based on CRNG Games' roguelite 3-lane deckbuilder "Petty Ungodliness" fused with Marvel Snap 6-Turn Snap stakes
// and simultaneous 2v2 Co-Op (Shared Energy, Dual Hands Visible, Click-to-Suggest Ally)!
// Features:
//   • 4 Modes: 1v1 Roguelike Run (3 Bosses -> Uber Zeus), 2v2 Co-Op Roguelike Run, 1v1 Quick Snap Duel, 2v2 Quick Snap Duel
//   • 6 Playable Retail-Job Companion Gods (+ 🎲 Random): Gaia (Florist), Ares (Barista), Hermes (Courier),
//     Hope (Street Magician), Hekate (Tarot Reader) & Loreley (Pop Idol Siren)
//   • 7 Named Run-Shaping Artifacts (Allfather's Warhammer, Athena's Bastion, Hermes' Coin, Discord Apple,
//     Prometheus' Ember, Dreamcatcher & Trinity Knot)
//   • All 8 Official "Places of Power" Lanes + Central Rune Mid-Battle Draft + Hollow Card Awakening
//   • Monochrome-to-Color World Restoration Bar + Boss Phase 2 (<50% HP) + ⚡ SNAP Double Belief!
//   • Controller-First Controls (Xbox/PS5/Switch), Sorted Hands, Heavily Greyed Unplayable Cards & Auto-End Turn!

import {
  DRAFTABLE_DEITY_IDS,
  PU_ARTIFACTS,
  PU_CARDS,
  PU_COMPANIONS,
  PU_ENCOUNTERS,
  PU_PLACES,
  RUNE_EPIC_LEGENDARY_IDS,
  getPuArtifact,
  getPuCardDef,
  getPuCompanion
} from '../data/pettyUngodlinessCards.js';
import { audio } from '../engine/audio.js';
import { renderGameAudioToggleButtonsHtml } from '../engine/minigameAssists.js';
import { gamepad } from '../engine/gamepad.js';
import { createAllyHypeSession, announceOpponentReaction, showAllyFlirtToast } from '../engine/allyHypeAnnouncer.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const PU_PREF_KEY = 'velvet_petty_ungodliness_pref_v1';
function loadPuPref() {
  try {
    const raw = JSON.parse(localStorage.getItem(PU_PREF_KEY) || '{}');
    return {
      mode: ['1v1_run', '2v2_run', '1v1_snap', '2v2_snap'].includes(raw.mode) ? raw.mode : '1v1_run',
      god1: raw.god1 || 'gaia',
      god2: raw.god2 || 'ares',
      artifactId: raw.artifactId || 'allfather_warhammer',
      autoEnd: raw.autoEnd !== false
    };
  } catch {
    return { mode: '1v1_run', god1: 'gaia', god2: 'ares', artifactId: 'allfather_warhammer', autoEnd: true };
  }
}
function savePuPref(p) {
  try { localStorage.setItem(PU_PREF_KEY, JSON.stringify(p)); } catch {}
}

let uidSeq = 1;
function createCardInstance(cardId, { costMod = 0, powerBonus = 0, owner = 'p1', upgraded = false } = {}) {
  const def = getPuCardDef(cardId);
  return {
    uid: `puc_${uidSeq++}`,
    cardId: def.id,
    name: upgraded ? `${def.name}+` : def.name,
    cost: Math.max(0, def.cost + costMod),
    basePower: def.power + powerBonus + (upgraded ? 2 : 0),
    bonusPower: 0,
    rarity: def.rarity,
    icon: def.icon,
    god: def.god,
    hollow: Boolean(def.hollow),
    awakened: false,
    awakeName: def.awakeName || def.name,
    text: def.text,
    onPlay: def.onPlay || null,
    ongoing: def.ongoing || null,
    val: def.val || 0,
    owner,
    upgraded
  };
}

let activePettyCleanup = null;
export function cleanupPettyUngodliness() {
  if (typeof activePettyCleanup === 'function') {
    try { activePettyCleanup(); } catch {}
    activePettyCleanup = null;
  }
}

export function mountPettyUngodlinessGame(root, opts = {}) {
  cleanupPettyUngodliness();
  if (!root) return;

  const pref = loadPuPref();
  let mode = pref.mode; // '1v1_run' | '2v2_run' | '1v1_snap' | '2v2_snap'
  let selGod1 = pref.god1;
  let selGod2 = pref.god2;
  let selArtifact = pref.artifactId;
  let autoEndTurn = pref.autoEnd !== false;

  const onFinish = opts.onComplete || opts.onFinish || (() => {});
  const allyName = opts.charDef?.name || opts.p2Name || 'Partner';
  const p1Name = opts.p1Name || 'Player 1';
  const teamMmr = Number(opts.teamMmr || opts.skillCalibration?.teamMmr || 1000);
  const enemyMmr = Number(opts.enemyMmr || opts.skillCalibration?.enemyMmr || 1000);

  let hypeSession = null;
  let autoEndTimer = null;

  function clearTimers() {
    if (autoEndTimer) { clearTimeout(autoEndTimer); autoEndTimer = null; }
  }

  function teardown() {
    clearTimers();
    hypeSession?.stop?.();
    hypeSession = null;
    gamepad.setMinigameHandler(null);
    root.removeEventListener('click', onRootClick);
    window.removeEventListener('keydown', onKeyDown);
  }
  activePettyCleanup = teardown;

  // =========================================================================
  // RUN & BATTLE STATE
  // =========================================================================
  let screen = 'lobby'; // 'lobby' | 'battle' | 'reward'
  let runState = null;
  let battle = null;
  let selectedHandUid = null;
  let selectedLaneIdx = 0; // Highlighted lane for controller play!

  function pickRandomCompanion(excludeId = null) {
    const pool = PU_COMPANIONS.filter((c) => c.id !== excludeId);
    return pool[Math.floor(Math.random() * pool.length)] || PU_COMPANIONS[0];
  }
  function pickRandomArtifact(excludeIds = []) {
    const pool = PU_ARTIFACTS.filter((a) => !excludeIds.includes(a.id));
    return pool[Math.floor(Math.random() * pool.length)] || PU_ARTIFACTS[0];
  }

  function startNewRun() {
    const is2v2 = mode === '2v2_run' || mode === '2v2_snap';
    const isSnapOnly = mode === '1v1_snap' || mode === '2v2_snap';
    const g1 = selGod1 === 'random' ? pickRandomCompanion() : getPuCompanion(selGod1);
    const g2 = selGod2 === 'random' ? pickRandomCompanion(g1.id) : getPuCompanion(selGod2);
    const art = selArtifact === 'random' ? pickRandomArtifact() : getPuArtifact(selArtifact);

    const p1DeckMaster = g1.startingDeck.map((cid) => ({ cardId: cid, upgraded: false }));
    const p2DeckMaster = is2v2 ? g2.startingDeck.map((cid) => ({ cardId: cid, upgraded: false })) : [];

    const maxHp = (is2v2 ? 40 : 28) + (art.id === 'athenas_bastion' ? 8 : 0);
    runState = {
      is2v2,
      isSnapOnly,
      god1: g1,
      god2: g2,
      artifacts: [art],
      p1DeckMaster,
      p2DeckMaster,
      hp: maxHp,
      maxHp,
      encounterIdx: 0,
      worldColorPct: 18, // Starts nearly monochrome gray, blooms to 100% full color!
      favor: 0,
      snapsWon: 0,
      runesTriggered: 0,
      hollowsAwakened: 0,
      rewardChoices: null
    };

    hypeSession?.stop?.();
    hypeSession = createAllyHypeSession({
      gameId: 'arcade_petty_ungodliness',
      gameTitle: is2v2 ? 'Petty Ungodliness 2v2' : 'Petty Ungodliness 1v1',
      charDef: opts.charDef,
      isAiAlly: is2v2
    });
    announceOpponentReaction({ event: 'match_start', gameId: 'arcade_petty_ungodliness', force: false });

    startEncounter(0);
  }

  function hasArtifact(artId) {
    return Boolean(runState?.artifacts?.some((a) => a.id === artId));
  }

  function startEncounter(encIdx) {
    clearTimers();
    const enc = PU_ENCOUNTERS[Math.min(encIdx, PU_ENCOUNTERS.length - 1)];
    const is2v2 = runState.is2v2;
    const isSnapOnly = runState.isSnapOnly;

    // Pick 3 distinct official Places of Power!
    const places = shuffle(PU_PLACES).slice(0, 3).map((p, idx) => ({
      ...p,
      idx,
      playerCards: [],
      enemyCards: [],
      firstCardDoneP: false,
      firstCardDoneE: false,
      hasRune: idx === 1,
      runeCharged: false,
      runeUsed: false
    }));

    const p1Deck = shuffle(runState.p1DeckMaster.map((m) => createCardInstance(m.cardId, { owner: 'p1', upgraded: m.upgraded })));
    const p2Deck = is2v2
      ? shuffle(runState.p2DeckMaster.map((m) => createCardInstance(m.cardId, { owner: 'p2', upgraded: m.upgraded })))
      : [];
    const enemyDeck = shuffle([...enc.deck, ...enc.deck.slice(0, 4)].map((cid) => createCardInstance(cid, { owner: 'enemy' })));

    const startDraw = hasArtifact('hermes_coin') ? 4 : 3;
    const p1Hand = p1Deck.splice(0, startDraw);
    const p2Hand = is2v2 ? p2Deck.splice(0, 3) : [];
    const enemyHand = enemyDeck.splice(0, 3);

    const enemyMaxHp = is2v2 ? enc.hp2v2 : enc.hp1v1;
    const baseEnergy = (is2v2 ? 2 : 1) + (hasArtifact('hermes_coin') ? 1 : 0);

    battle = {
      enc,
      encIdx,
      places,
      turn: 1,
      maxTurns: isSnapOnly ? 6 : 8,
      energy: baseEnergy,
      maxEnergy: baseEnergy,
      bonusNextEnergy: 0,
      cardsPlayedThisTurn: 0,
      snapLevel: 1, // 1 -> 2 -> 4 when Snapping!
      playerSnapped: false,
      enemySnapped: false,
      enemyHp: enemyMaxHp,
      enemyMaxHp,
      bossPhase2: false,
      p1Deck,
      p1Hand,
      p2Deck,
      p2Hand,
      enemyDeck,
      enemyHand,
      pendingRuneDraft: null,
      log: [
        isSnapOnly
          ? `⚡ Turn 1 · Win 2 of 3 Places of Power by Turn 6 (or SNAP for ×2 Stakes!).`
          : `🌫️ ${enc.icon} ${enc.name} blocks the street! Win Places of Power each turn to shatter Apathy!`
      ],
      finished: false
    };

    selectedHandUid = null;
    selectedLaneIdx = 1;
    screen = 'battle';
    render();
  }

  // =========================================================================
  // POWER CALCULATION (ONGOING + PLACES + ARTIFACTS + SYNERGIES!)
  // =========================================================================
  function computeCardPower(card, placeIdx, side) {
    if (!battle) return card.basePower + card.bonusPower;
    const pl = battle.places[placeIdx];
    const sideCards = side === 'player' ? pl.playerCards : pl.enemyCards;
    const oppCards = side === 'player' ? pl.enemyCards : pl.playerCards;

    let pwr = card.basePower + card.bonusPower;

    // Place Ongoing Modifiers
    if (pl.effect === 'throne_of_giants' && card.cost >= 4) pwr += 4;

    // Card's own Ongoing
    if (card.ongoing === 'per_ally_here') {
      pwr += Math.max(0, sideCards.length - 1) * (card.val || 2);
    }

    // Ally Ongoing buffs in same Place (Athena)
    sideCards.forEach((other) => {
      if (other.uid !== card.uid && other.ongoing === 'shield_power') pwr += (other.val || 1);
    });

    // Freya Adjacent Place Ongoing Buff!
    [placeIdx - 1, placeIdx + 1].forEach((adj) => {
      if (adj >= 0 && adj <= 2) {
        const adjList = side === 'player' ? battle.places[adj].playerCards : battle.places[adj].enemyCards;
        adjList.forEach((c) => {
          if (c.ongoing === 'buff_adjacent_places') pwr += (c.val || 2);
        });
      }
    });

    // Enemy Anubis Ongoing Dampener (blocked if Athena Shield is present!)
    const hasAthena = sideCards.some((c) => c.ongoing === 'shield_power');
    if (!hasAthena) {
      oppCards.forEach((ec) => {
        if (ec.ongoing === 'dampen_enemy') pwr -= (ec.val || 1);
      });
    }

    return Math.max(0, Math.round(pwr));
  }

  function computeLaneTotal(placeIdx, side) {
    if (!battle) return 0;
    const pl = battle.places[placeIdx];
    const list = side === 'player' ? pl.playerCards : pl.enemyCards;
    return list.reduce((sum, c) => sum + computeCardPower(c, placeIdx, side), 0);
  }

  function awakenHollowCard(card, placeName) {
    if (!card.hollow || card.awakened) return false;
    card.awakened = true;
    card.name = card.awakeName || `Awakened ${card.name}`;
    card.bonusPower += 5;
    if (card.owner !== 'enemy') {
      runState.hollowsAwakened += 1;
      runState.worldColorPct = Math.min(100, runState.worldColorPct + 12);
    }
    audio.playSuccess();
    battle.log.unshift(`✨ AWAKENED! ${card.icon} ${card.name} reclaimed +5 Power at ${placeName}!`);
    return true;
  }

  function sapCard(targetCard, targetPlaceIdx, targetSide, amount) {
    const list = targetSide === 'player' ? battle.places[targetPlaceIdx].playerCards : battle.places[targetPlaceIdx].enemyCards;
    if (list.some((c) => c.ongoing === 'shield_power')) return 0; // Athena protects from Power drain!
    targetCard.bonusPower -= amount;
    return amount;
  }

  function runOnPlayEffect(card, placeIdx, side) {
    const pl = battle.places[placeIdx];
    const allies = side === 'player' ? pl.playerCards : pl.enemyCards;
    const foes = side === 'player' ? pl.enemyCards : pl.playerCards;
    const oppSide = side === 'player' ? 'enemy' : 'player';
    const isPlayer = side === 'player';

    // Determine how many times On-Play triggers (Bridge of Echoes + Hekate Tarot!)
    let triggers = 1;
    if (pl.effect === 'bridge_of_echoes') triggers += 1;
    if (allies.some((c) => c.uid !== card.uid && c.ongoing === 'double_onplay')) triggers += 1;
    // Hekate companion passive every 2nd card
    const hekateBonus = isPlayer && (runState.god1.id === 'hekate' || (runState.is2v2 && runState.god2.id === 'hekate')) && battle.cardsPlayedThisTurn % 2 === 0;

    for (let t = 0; t < triggers; t++) {
      const fx = card.onPlay;
      if (!fx) break;

      if (fx === 'check_hollow_ally') {
        if (allies.length >= 3 || pl.effect === 'whispering_forest') awakenHollowCard(card, pl.name);
      } else if (fx === 'check_hollow_combo') {
        if (battle.cardsPlayedThisTurn >= 2 || pl.effect === 'whispering_forest') awakenHollowCard(card, pl.name);
      } else if (fx === 'check_hollow_underdog') {
        if (computeLaneTotal(placeIdx, side) < computeLaneTotal(placeIdx, oppSide) || pl.effect === 'whispering_forest') {
          if (awakenHollowCard(card, pl.name) && isPlayer) drawOneFor(card.owner);
        }
      } else if (fx === 'check_hollow_hope') {
        if (runState.runesTriggered > 0 || battle.turn >= 4 || pl.effect === 'whispering_forest') awakenHollowCard(card, pl.name);
      } else if (fx === 'check_hollow_crowd') {
        if (foes.length >= 2 || pl.effect === 'whispering_forest') {
          if (awakenHollowCard(card, pl.name) && foes.length) sapCard(foes[0], placeIdx, oppSide, 2);
        }
      } else if (fx === 'check_hollow_center') {
        if (placeIdx === 1 || pl.effect === 'whispering_forest') awakenHollowCard(card, pl.name);
      } else if (fx === 'espresso_boost') {
        if (isPlayer) battle.bonusNextEnergy += 1;
        const other = allies.find((c) => c.uid !== card.uid);
        if (other) other.bonusPower += 2;
      } else if (fx === 'heal_and_buff') {
        if (isPlayer) runState.hp = Math.min(runState.maxHp, runState.hp + (card.val || 3));
        const other = allies.find((c) => c.uid !== card.uid);
        if (other) other.bonusPower += 1;
      } else if (fx === 'heal_and_buff_all') {
        if (isPlayer) runState.hp = Math.min(runState.maxHp, runState.hp + (card.val || 4));
        allies.forEach((c) => { if (c.uid !== card.uid) c.bonusPower += 1; });
      } else if (fx === 'draw_card') {
        if (isPlayer) {
          drawOneFor(card.owner);
          if (runState.god1.id === 'hermes' || (runState.is2v2 && runState.god2.id === 'hermes')) card.bonusPower += 2;
        }
      } else if (fx === 'conjure_spark') {
        if (isPlayer) {
          const hopeDisc = (runState.god1.id === 'hope' || (runState.is2v2 && runState.god2.id === 'hope')) ? 2 : 0;
          const hand = card.owner === 'p2' ? battle.p2Hand : battle.p1Hand;
          hand.push(createCardInstance('miracle_spark', { owner: card.owner, powerBonus: hopeDisc }));
        }
      } else if (fx === 'drain_and_draw') {
        if (foes.length) sapCard(foes[Math.floor(Math.random() * foes.length)], placeIdx, oppSide, card.val || 2);
        if (isPlayer) drawOneFor(card.owner);
      } else if (fx === 'buff_center') {
        const cList = isPlayer ? battle.places[1].playerCards : battle.places[1].enemyCards;
        cList.forEach((c) => { c.bonusPower += (card.val || 2); });
      } else if (fx === 'buff_here') {
        const other = allies.find((c) => c.uid !== card.uid);
        if (other) other.bonusPower += (card.val || 1);
      } else if (fx === 'ambush_bonus') {
        if (foes.length > 0) card.bonusPower += (card.val || 3);
      } else if (fx === 'move_and_buff') {
        const otherPlaces = [0, 1, 2].filter((i) => i !== placeIdx);
        let bestMove = null;
        let fromIdx = -1;
        otherPlaces.forEach((oi) => {
          const arr = isPlayer ? battle.places[oi].playerCards : battle.places[oi].enemyCards;
          arr.forEach((c) => {
            if (!bestMove || computeCardPower(c, oi, side) > computeCardPower(bestMove, fromIdx, side)) {
              bestMove = c; fromIdx = oi;
            }
          });
        });
        if (bestMove && allies.length < 4) {
          const srcArr = isPlayer ? battle.places[fromIdx].playerCards : battle.places[fromIdx].enemyCards;
          const idxM = srcArr.indexOf(bestMove);
          if (idxM >= 0) {
            srcArr.splice(idxM, 1);
            bestMove.bonusPower += (card.val || 3);
            if (isPlayer && (runState.god1.id === 'hermes' || (runState.is2v2 && runState.god2.id === 'hermes'))) bestMove.bonusPower += 2;
            allies.push(bestMove);
          }
        }
      } else if (fx === 'summon_copy_other') {
        const otherLanes = shuffle([0, 1, 2].filter((i) => i !== placeIdx));
        for (const oi of otherLanes) {
          const arr = isPlayer ? battle.places[oi].playerCards : battle.places[oi].enemyCards;
          if (arr.length < 4) {
            arr.push(createCardInstance('miracle_spark', { owner: card.owner, powerBonus: (card.val || 3) - 3 }));
            arr[arr.length - 1].name = `${card.god} Shade`;
            arr[arr.length - 1].icon = card.icon;
            break;
          }
        }
      } else if (fx === 'drain_all_here') {
        foes.forEach((ec) => sapCard(ec, placeIdx, oppSide, card.val || 2));
      } else if (fx === 'buff_all_other_places') {
        if (isPlayer && card.cardId === 'apollo_busker') runState.worldColorPct = Math.min(100, runState.worldColorPct + 12);
        [0, 1, 2].filter((i) => i !== placeIdx).forEach((oi) => {
          const arr = isPlayer ? battle.places[oi].playerCards : battle.places[oi].enemyCards;
          arr.forEach((c) => { c.bonusPower += (card.val || 2); });
        });
      } else if (fx === 'ares_rally') {
        allies.forEach((c) => { if (c.uid !== card.uid) c.bonusPower += (card.val || 2); });
        if (isPlayer) battle.bonusNextEnergy += 1;
      } else if (fx === 'buff_hand_and_draw') {
        if (isPlayer) {
          drawOneFor(card.owner);
          const hand = card.owner === 'p2' ? battle.p2Hand : battle.p1Hand;
          hand.forEach((c) => { c.bonusPower += (card.val || 1); });
        }
      } else if (fx === 'draft_deity') {
        if (isPlayer) {
          const pickId = RUNE_EPIC_LEGENDARY_IDS[Math.floor(Math.random() * RUNE_EPIC_LEGENDARY_IDS.length)];
          const hopeBuff = (runState.god1.id === 'hope' || (runState.is2v2 && runState.god2.id === 'hope')) ? 2 : 0;
          const hand = card.owner === 'p2' ? battle.p2Hand : battle.p1Hand;
          hand.push(createCardInstance(pickId, { owner: card.owner, costMod: -1, powerBonus: hopeBuff }));
        }
      } else if (fx === 'drain_strongest') {
        if (foes.length) {
          const top = [...foes].sort((a, b) => computeCardPower(b, placeIdx, oppSide) - computeCardPower(a, placeIdx, oppSide))[0];
          sapCard(top, placeIdx, oppSide, card.val || 3);
        }
      } else if (fx === 'steal_strongest') {
        if (foes.length) {
          const top = [...foes].sort((a, b) => computeCardPower(b, placeIdx, oppSide) - computeCardPower(a, placeIdx, oppSide))[0];
          const stolen = sapCard(top, placeIdx, oppSide, card.val || 2);
          card.bonusPower += stolen;
        }
      } else if (fx === 'add_mjolnir') {
        if (isPlayer) {
          const hand = card.owner === 'p2' ? battle.p2Hand : battle.p1Hand;
          hand.push(createCardInstance('mjolnir_hammer', { owner: card.owner }));
        }
      } else if (fx === 'mjolnir_strike') {
        battle.places.forEach((pItem) => {
          const arr = isPlayer ? pItem.playerCards : pItem.enemyCards;
          arr.forEach((c) => { if (c.cardId === 'thor_foreman') c.bonusPower += (card.val || 6); });
        });
        foes.forEach((ec) => sapCard(ec, placeIdx, oppSide, 2));
      } else if (fx === 'themis_balance') {
        if (computeLaneTotal(placeIdx, oppSide) > computeLaneTotal(placeIdx, side)) {
          card.bonusPower += (card.val || 4);
          if (foes.length) {
            const top = [...foes].sort((a, b) => computeCardPower(b, placeIdx, oppSide) - computeCardPower(a, placeIdx, oppSide))[0];
            sapCard(top, placeIdx, oppSide, 3);
          }
        }
      } else if (fx === 'buff_hand_and_heal') {
        if (isPlayer) {
          runState.hp = Math.min(runState.maxHp, runState.hp + 4);
          battle.p1Hand.forEach((c) => { c.bonusPower += (card.val || 2); });
          battle.p2Hand.forEach((c) => { c.bonusPower += (card.val || 2); });
        }
      } else if (fx === 'siren_charm') {
        foes.forEach((ec) => sapCard(ec, placeIdx, oppSide, 2));
        card.bonusPower += foes.length * 2;
      } else if (fx === 'double_ally_here') {
        const others = allies.filter((c) => c.uid !== card.uid);
        if (others.length) {
          const top = others.sort((a, b) => computeCardPower(b, placeIdx, side) - computeCardPower(a, placeIdx, side))[0];
          top.bonusPower += computeCardPower(top, placeIdx, side);
        }
      } else if (fx === 'push_enemy') {
        if (foes.length) {
          const victim = foes[Math.floor(Math.random() * foes.length)];
          const dests = shuffle([0, 1, 2].filter((i) => i !== placeIdx));
          for (const di of dests) {
            const dArr = oppSide === 'enemy' ? battle.places[di].enemyCards : battle.places[di].playerCards;
            if (dArr.length < 4) {
              foes.splice(foes.indexOf(victim), 1);
              dArr.push(victim);
              break;
            }
          }
        }
      } else if (fx === 'drain_board_random') {
        const allFoes = [];
        battle.places.forEach((pItem, pi) => {
          (oppSide === 'enemy' ? pItem.enemyCards : pItem.playerCards).forEach((ec) => allFoes.push({ c: ec, pi }));
        });
        shuffle(allFoes).slice(0, 2).forEach(({ c, pi }) => sapCard(c, pi, oppSide, card.val || 2));
      } else if (fx === 'sun_blessing') {
        if (isPlayer) runState.hp = Math.min(runState.maxHp, runState.hp + 5);
        const lowIdx = [0, 1, 2].sort((a, b) => computeLaneTotal(a, side) - computeLaneTotal(b, side))[0];
        (isPlayer ? battle.places[lowIdx].playerCards : battle.places[lowIdx].enemyCards).forEach((c) => {
          c.bonusPower += (card.val || 3);
        });
      } else if (fx === 'awaken_all_and_ramp') {
        if (isPlayer) battle.bonusNextEnergy += 2;
        battle.places.forEach((pItem) => {
          (isPlayer ? pItem.playerCards : pItem.enemyCards).forEach((c) => {
            if (c.hollow && !c.awakened) awakenHollowCard(c, pItem.name);
          });
        });
      } else if (fx === 'retrigger_onplay') {
        allies.forEach((other) => {
          if (other.uid !== card.uid && other.onPlay && other.onPlay !== 'retrigger_onplay') {
            runOnPlayEffect(other, placeIdx, side);
          }
        });
      } else if (fx === 'zeus_storm') {
        battle.places.forEach((pItem, pi) => {
          (oppSide === 'enemy' ? pItem.enemyCards : pItem.playerCards).forEach((ec) => sapCard(ec, pi, oppSide, 2));
        });
      }
    }

    // Discord Apple Artifact & Hekate Companion Passive!
    if (isPlayer && card.onPlay && (hasArtifact('discord_apple') || hekateBonus) && foes.length) {
      const victim = foes[Math.floor(Math.random() * foes.length)];
      sapCard(victim, placeIdx, oppSide, 1);
    }
  }

  function drawOneFor(owner = 'p1') {
    if (!battle) return;
    const deck = owner === 'p2' ? battle.p2Deck : battle.p1Deck;
    const hand = owner === 'p2' ? battle.p2Hand : battle.p1Hand;
    if (deck.length === 0) return;
    hand.push(deck.shift());
  }

  function playCardToPlace(cardUid, placeIdx, { fromAllySuggestion = false } = {}) {
    if (!battle || battle.finished || battle.pendingRuneDraft) return false;
    const pl = battle.places[placeIdx];
    if (!pl || pl.playerCards.length >= 4) {
      audio.playWarning();
      return false;
    }

    let owner = 'p1';
    let hand = battle.p1Hand;
    let idx = hand.findIndex((c) => c.uid === cardUid);
    if (idx < 0 && runState.is2v2) {
      owner = 'p2';
      hand = battle.p2Hand;
      idx = hand.findIndex((c) => c.uid === cardUid);
    }
    if (idx < 0) return false;
    const card = hand[idx];
    if (card.cost > battle.energy) {
      audio.playWarning();
      return false;
    }

    hand.splice(idx, 1);
    battle.energy -= card.cost;
    battle.cardsPlayedThisTurn += 1;

    // Companion Passives on Play
    if (battle.cardsPlayedThisTurn === 1 && (runState.god1.id === 'ares' || (runState.is2v2 && runState.god2.id === 'ares'))) {
      card.bonusPower += 2;
    }
    // Artifact: Allfather's Warhammer!
    if (hasArtifact('allfather_warhammer') && card.cost >= 4) {
      card.bonusPower += 3;
      pl.enemyCards.forEach((ec) => sapCard(ec, placeIdx, 'enemy', 1));
    }
    // Place on-play modifiers
    if (pl.effect === 'drunken_owl') card.bonusPower += 2;
    if (pl.effect === 'eternal_forum' && card.cost >= 1 && card.cost <= 2) card.bonusPower += 2;
    if (pl.effect === 'whispering_forest' && card.hollow && !card.awakened) {
      awakenHollowCard(card, pl.name);
      battle.energy += 1;
    }

    pl.playerCards.push(card);

    // Moment of Creation first-card clone!
    if (pl.effect === 'moment_of_creation' && !pl.firstCardDoneP) {
      pl.firstCardDoneP = true;
      const otherLanes = shuffle([0, 1, 2].filter((i) => i !== placeIdx));
      for (const oi of otherLanes) {
        if (battle.places[oi].playerCards.length < 4) {
          const clone = createCardInstance('miracle_spark', { owner, powerBonus: 1 });
          clone.name = `${card.god} Echo`;
          clone.icon = card.icon;
          battle.places[oi].playerCards.push(clone);
          break;
        }
      }
    }

    runOnPlayEffect(card, placeIdx, 'player');

    // Check Central Rune Charge! (Exact Petty Ungodliness mechanic: 2+ cards at Center triggers Rune Draft!)
    if (pl.hasRune && !pl.runeUsed && pl.playerCards.length >= 2) {
      pl.runeCharged = true;
      pl.runeUsed = true;
      runState.runesTriggered += 1;
      const picks = shuffle(RUNE_EPIC_LEGENDARY_IDS).slice(0, 3);
      battle.pendingRuneDraft = {
        owner,
        choices: picks.map((pid) => {
          const costMod = -1 - (hasArtifact('dreamcatcher') ? 1 : 0) - ((runState.god1.id === 'hope' || (runState.is2v2 && runState.god2.id === 'hope')) ? 1 : 0);
          const pBonus = (hasArtifact('dreamcatcher') ? 3 : 0) + ((runState.god1.id === 'hope' || (runState.is2v2 && runState.god2.id === 'hope')) ? 2 : 0);
          return createCardInstance(pid, { owner, costMod, powerBonus: pBonus });
        })
      };
      audio.playSuccess();
      battle.log.unshift('✨ CENTRAL RUNE ACTIVATED! Draft a free Epic/Legendary Deity mid-battle!');
    } else {
      audio.playSpark();
    }

    battle.log.unshift(`${owner === 'p2' ? `🤝 ${allyName}` : '⚡ You'} played ${card.icon} ${card.name} (${computeCardPower(card, placeIdx, 'player')} PWR) → ${pl.icon} ${pl.name}!`);
    if (fromAllySuggestion && opts.charDef) {
      showAllyFlirtToast(opts.charDef, `Playing ${card.name} right into ${pl.name} for you!`, { badge: '✨ CO-OP CALL' });
    }

    selectedHandUid = null;
    render();
    scheduleAutoEndCheck();
    return true;
  }

  function hasAnyPlayableCard() {
    if (!battle || battle.finished || battle.pendingRuneDraft) return true;
    const anySlot = battle.places.some((p) => p.playerCards.length < 4);
    if (!anySlot) return false;
    const allHands = runState.is2v2 ? [...battle.p1Hand, ...battle.p2Hand] : battle.p1Hand;
    return allHands.some((c) => c.cost <= battle.energy);
  }

  function scheduleAutoEndCheck() {
    clearTimers();
    if (!autoEndTurn || !battle || battle.finished || battle.pendingRuneDraft) return;
    if (!hasAnyPlayableCard()) {
      autoEndTimer = setTimeout(() => {
        if (battle && !battle.finished && !battle.pendingRuneDraft && !hasAnyPlayableCard()) {
          resolveEndOfTurn();
        }
      }, 650);
    }
  }

  function resolveEndOfTurn() {
    if (!battle || battle.finished || battle.pendingRuneDraft) return;
    clearTimers();

    // 1. In 2v2 Co-Op: If AI Partner still has spare Energy & playable cards, they auto-play smartly!
    if (runState.is2v2 && battle.energy > 0 && battle.p2Hand.length > 0) {
      const playableAlly = [...battle.p2Hand]
        .filter((c) => c.cost <= battle.energy)
        .sort((a, b) => b.cost - a.cost);
      for (const ac of playableAlly) {
        if (ac.cost > battle.energy) continue;
        // Pick best non-full lane where team needs power most
        const openLanes = [0, 1, 2].filter((i) => battle.places[i].playerCards.length < 4);
        if (!openLanes.length) break;
        openLanes.sort((a, b) => (computeLaneTotal(a, 'player') - computeLaneTotal(a, 'enemy')) - (computeLaneTotal(b, 'player') - computeLaneTotal(b, 'enemy')));
        playCardToPlace(ac.uid, openLanes[0]);
        if (battle.pendingRuneDraft) return; // Pause end-of-turn so player picks Rune Draft!
      }
    }

    // 2. Enemy / Shadow Boss Turn (MMR-Scaled Smart 3-Lane Placement!)
    const mmrBonusE = enemyMmr >= 1350 && battle.turn >= 4 ? 1 : 0;
    const bossP2E = battle.bossPhase2 && battle.enc.id === 'uber_zeus' ? 1 : 0;
    let enemyEnergy = (runState.is2v2 ? battle.turn + 1 : battle.turn) + mmrBonusE + bossP2E;

    // Draw enemy cards
    for (let d = 0; d < (runState.is2v2 ? 2 : 1); d++) {
      if (battle.enemyDeck.length) battle.enemyHand.push(battle.enemyDeck.shift());
    }

    const ePlayable = [...battle.enemyHand].sort((a, b) => b.cost - a.cost);
    for (const ec of ePlayable) {
      if (ec.cost > enemyEnergy) continue;
      const openLanes = [0, 1, 2].filter((i) => battle.places[i].enemyCards.length < 4);
      if (!openLanes.length) break;
      // Pick lane that flips a lead or secures a close Place
      openLanes.sort((a, b) => {
        const diffA = Math.abs(computeLaneTotal(a, 'player') - computeLaneTotal(a, 'enemy'));
        const diffB = Math.abs(computeLaneTotal(b, 'player') - computeLaneTotal(b, 'enemy'));
        return diffA - diffB;
      });
      const li = openLanes[0];
      battle.enemyHand.splice(battle.enemyHand.indexOf(ec), 1);
      enemyEnergy -= ec.cost;
      const pl = battle.places[li];
      if (pl.effect === 'drunken_owl') ec.bonusPower += 2;
      if (pl.effect === 'eternal_forum' && ec.cost >= 1 && ec.cost <= 2) ec.bonusPower += 2;
      pl.enemyCards.push(ec);
      runOnPlayEffect(ec, li, 'enemy');
      battle.log.unshift(`🌫️ ${battle.enc.icon} played ${ec.icon} ${ec.name} → ${pl.icon} ${pl.name}!`);
    }

    // Boss Phase 2 Special Triggers (<50% HP!)
    if (!runState.isSnapOnly && battle.bossPhase2) {
      if (battle.enc.id === 'shadow_retail') {
        const open = shuffle([0, 1, 2].filter((i) => battle.places[i].enemyCards.length < 4));
        if (open.length) {
          const clerk = createCardInstance('hollow_blade', { owner: 'enemy', powerBonus: 1 });
          clerk.name = 'Hollow Night Clerk';
          battle.places[open[0]].enemyCards.push(clerk);
          battle.log.unshift('🌫️ Boss Phase 2: Spawned a 3-Power Hollow Night Clerk!');
        }
      } else if (battle.enc.id === 'loreley_boss') {
        battle.places[1].playerCards.forEach((c) => sapCard(c, 1, 'player', 1));
        battle.log.unshift('🎤 Loreley Phase 2 Encore: Drained -1 Power from your Center Place!');
      } else if (battle.enc.id === 'uber_zeus') {
        const bestLane = [0, 1, 2].sort((a, b) => computeLaneTotal(b, 'player') - computeLaneTotal(a, 'player'))[0];
        battle.places[bestLane].playerCards.forEach((c) => sapCard(c, bestLane, 'player', 1));
        battle.log.unshift(`⚡ Uber Zeus Phase 2 Thunder: Struck ${battle.places[bestLane].name} for -1 Power!`);
      }
    }

    // 3. End-of-Turn Place & Companion Triggers
    battle.places.forEach((pl, pi) => {
      if (pl.effect === 'celestial_garden') {
        pl.playerCards.forEach((c) => { c.bonusPower += 1; });
        pl.enemyCards.forEach((c) => { c.bonusPower += 1; });
      }
    });
    if (runState.god1.id === 'gaia' || (runState.is2v2 && runState.god2.id === 'gaia')) {
      const allPlayerCards = [];
      battle.places.forEach((pl, pi) => pl.playerCards.forEach((c) => allPlayerCards.push({ c, pi })));
      if (allPlayerCards.length) {
        allPlayerCards.sort((a, b) => computeCardPower(a.c, a.pi, 'player') - computeCardPower(b.c, b.pi, 'player'));
        allPlayerCards[0].c.bonusPower += 1;
      }
      runState.hp = Math.min(runState.maxHp, runState.hp + 1);
    }
    if ((runState.god1.id === 'loreley' || (runState.is2v2 && runState.god2.id === 'loreley')) &&
      computeLaneTotal(1, 'player') > computeLaneTotal(1, 'enemy') && battle.places[1].enemyCards.length) {
      const ec = battle.places[1].enemyCards[0];
      sapCard(ec, 1, 'enemy', 2);
      if (battle.places[1].playerCards.length) battle.places[1].playerCards[0].bonusPower += 2;
    }

    // 4. Evaluate All 3 Places of Power!
    let playerWonLanes = 0;
    let enemyWonLanes = 0;
    let dmgToEnemy = 0;
    let dmgToPlayer = 0;

    battle.places.forEach((pl, pi) => {
      const pTot = computeLaneTotal(pi, 'player');
      const eTot = computeLaneTotal(pi, 'enemy');
      const laneMult = pl.effect === 'grand_parliament' ? 2 : 1;
      const owlBonus = pl.effect === 'drunken_owl' ? 2 : 0;
      if (pTot > eTot) {
        playerWonLanes += 1;
        const baseD = Math.max(2, Math.min(8, Math.ceil((pTot - eTot) * 0.65))) + owlBonus;
        dmgToEnemy += baseD * laneMult * battle.snapLevel;
      } else if (eTot > pTot) {
        enemyWonLanes += 1;
        const rawD = Math.max(2, Math.min(7, Math.ceil((eTot - pTot) * 0.55))) + owlBonus;
        const mitigated = Math.max(1, rawD - (hasArtifact('athenas_bastion') ? 2 : 0));
        dmgToPlayer += mitigated * laneMult * battle.snapLevel;
      }
    });

    if (playerWonLanes === 3 && hasArtifact('trinity_knot')) {
      dmgToEnemy += 5;
      battle.log.unshift('☘️ TRINITY KNOT SURGE! Leading all 3 Places dealt +5 Bonus Damage!');
    }

    if (playerWonLanes >= 2) {
      runState.worldColorPct = Math.min(100, runState.worldColorPct + 14);
    }

    if (!runState.isSnapOnly) {
      // ROGUELIKE PETTY UNGODLINESS MODE: Lane wins deal HP damage every turn!
      battle.enemyHp = Math.max(0, battle.enemyHp - dmgToEnemy);
      runState.hp = Math.max(0, runState.hp - dmgToPlayer);
      battle.log.unshift(`⚔️ Turn ${battle.turn} Clash (${playerWonLanes}-${enemyWonLanes} Places): Dealt ${dmgToEnemy} dmg · Took ${dmgToPlayer} dmg!`);

      if (!battle.bossPhase2 && battle.enemyHp > 0 && battle.enemyHp <= battle.enemyMaxHp * 0.5) {
        battle.bossPhase2 = true;
        audio.playWarning();
        screenPunch();
        battle.log.unshift(`🔥 BOSS PHASE 2 (<50% HP)! ${battle.enc.phase2Desc}`);
      }

      if (battle.enemyHp <= 0) {
        handleBattleResult(true);
        return;
      }
      if (runState.hp <= 0) {
        handleBattleResult(false);
        return;
      }
    }

    // 5. Check End of Match (Turn 6 in Snap Mode, or Max Turns in Run Mode)
    if (battle.turn >= battle.maxTurns) {
      const pSum = computeLaneTotal(0, 'player') + computeLaneTotal(1, 'player') + computeLaneTotal(2, 'player');
      const eSum = computeLaneTotal(0, 'enemy') + computeLaneTotal(1, 'enemy') + computeLaneTotal(2, 'enemy');
      const won = playerWonLanes > enemyWonLanes || (playerWonLanes === enemyWonLanes && pSum >= eSum);
      handleBattleResult(won);
      return;
    }

    // 6. Advance to Next Turn!
    battle.turn += 1;
    const promBonus = hasArtifact('prometheus_ember') && battle.turn >= 3 ? 1 : 0;
    const maxCap = hasArtifact('prometheus_ember') ? 7 : 6;
    const nextBase = Math.min(maxCap, (runState.is2v2 ? battle.turn + 1 : battle.turn) + promBonus);
    battle.maxEnergy = nextBase + battle.bonusNextEnergy;
    battle.energy = battle.maxEnergy;
    battle.bonusNextEnergy = 0;
    battle.cardsPlayedThisTurn = 0;

    drawOneFor('p1');
    if (runState.is2v2) drawOneFor('p2');

    audio.playClick();
    render();
    scheduleAutoEndCheck();
  }

  function handleBattleResult(won) {
    battle.finished = true;
    clearTimers();

    if (won) {
      if (battle.playerSnapped) runState.snapsWon += 1;
      runState.favor += 30 * battle.snapLevel;
      runState.worldColorPct = Math.min(100, runState.worldColorPct + 22);
      audio.playSuccess();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.36, 26);
      hypeSession?.onBigPlay?.('Dominated the Places of Power!');

      // Check if full Run Complete (or Quick Snap Duel done!)
      if (runState.isSnapOnly || runState.encounterIdx >= PU_ENCOUNTERS.length - 1) {
        finishWholeRun(true);
        return;
      }

      // Open Post-Battle Roguelike Awakening & Draft Screen!
      const draftPool = shuffle(DRAFTABLE_DEITY_IDS).slice(0, 3);
      const newArtifact = pickRandomArtifact(runState.artifacts.map((a) => a.id));
      runState.rewardChoices = {
        draftIds: draftPool,
        draftPicked: false,
        bonusTaken: false,
        newArtifact
      };
      screen = 'reward';
      render();
    } else {
      audio.playWarning();
      screenPunch();
      finishWholeRun(false);
    }
  }

  function finishWholeRun(won) {
    const comboKey = runState.is2v2
      ? `${runState.god1.id}+${runState.god2.id}`
      : `${runState.god1.id}+${runState.artifacts[0].id}`;
    const comboLabel = runState.is2v2
      ? `${runState.god1.icon} ${runState.god1.name} + ${runState.god2.icon} ${runState.god2.name}`
      : `${runState.god1.icon} ${runState.god1.name} · ${runState.artifacts[0].icon} ${runState.artifacts[0].name}`;
    const pct = Math.max(
      20,
      Math.min(
        100,
        Math.round((won ? 76 : 34) + runState.encounterIdx * 7 + runState.hollowsAwakened * 3 + runState.runesTriggered * 4 + runState.snapsWon * 5)
      )
    );
    const summary = won
      ? `🌈 COLOR RESTORED! (${runState.worldColorPct}% Vivid · ${runState.hollowsAwakened} Hollows Awakened · ${runState.runesTriggered} Rune Drafts · ${runState.favor} Favor!)`
      : `🌫️ Stopped at ${battle?.enc?.name || 'Encounter'} (${runState.worldColorPct}% Color Restored · ${runState.favor} Favor)`;

    screenAuraFlash(won ? 'gold' : 'crimson');
    setTimeout(() => {
      teardown();
      onFinish({
        won,
        pct,
        score: pct,
        streak: runState.encounterIdx + (won ? 1 : 0),
        mmrComboKey: comboKey,
        mmrComboLabel: comboLabel,
        outcomeSummary: summary
      });
    }, 850);
  }

  // =========================================================================
  // HAND SORTING (PLAYABLE HIGHEST->LOWEST COST, UNPLAYABLE HEAVILY GREYED!)
  // =========================================================================
  function sortHandForDisplay(hand) {
    const e = battle?.energy ?? 0;
    return [...hand].sort((a, b) => {
      const aPlay = a.cost <= e ? 1 : 0;
      const bPlay = b.cost <= e ? 1 : 0;
      if (aPlay !== bPlay) return bPlay - aPlay;
      if (b.cost !== a.cost) return b.cost - a.cost;
      return b.basePower - a.basePower;
    });
  }

  // =========================================================================
  // RENDERERS: LOBBY / 3-LANE BATTLE / ROGUELIKE REWARD SCREEN
  // =========================================================================
  function renderCardChip(card, { playable = true, selected = false, isAlly = false, inLane = false, lanePower = null } = {}) {
    const rarCol =
      card.rarity === 'Legendary' ? '#facc15' :
      card.rarity === 'Epic' ? '#c084fc' :
      card.rarity === 'Rare' ? '#38bdf8' : 'rgba(255,255,255,0.28)';
    const pwrShow = lanePower !== null ? lanePower : (card.basePower + card.bonusPower);
    const isHollowDormant = card.hollow && !card.awakened;
    const disabledStyle = !inLane && !playable ? 'opacity:0.28;filter:grayscale(0.95);' : '';
    const selBorder = selected ? 'border:2px solid #fde047;box-shadow:0 0 18px rgba(250,204,21,0.65);transform:translateY(-4px);' : `border:1.5px solid ${card.awakened ? '#facc15' : rarCol};`;

    if (inLane) {
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;padding:4px 7px;border-radius:8px;background:${isHollowDormant ? 'rgba(51,65,85,0.72)' : 'rgba(15,23,42,0.9)'};${selBorder}font-size:0.72rem;" title="${esc(card.name)} (${card.cost}E): ${esc(card.text)}">
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${isHollowDormant ? '#cbd5e1' : '#fff7fb'};font-weight:700;">
            ${card.icon} ${esc(card.name)}${card.awakened ? ' ✨' : ''}
          </span>
          <span style="min-width:24px;text-align:center;padding:1px 5px;border-radius:999px;background:${card.bonusPower > 0 ? 'rgba(34,197,94,0.32)' : card.bonusPower < 0 ? 'rgba(239,68,68,0.35)' : 'rgba(250,204,21,0.22)'};color:${card.bonusPower > 0 ? '#86efac' : card.bonusPower < 0 ? '#fca5a5' : '#fef08a'};font-weight:900;">
            ${pwrShow}
          </span>
        </div>`;
    }

    return `
      <button type="button"
        ${isAlly ? `data-pu-suggest="${esc(card.uid)}"` : `data-pu-select-card="${esc(card.uid)}"`}
        style="text-align:left;width:138px;min-width:132px;padding:7px 8px;border-radius:11px;cursor:pointer;transition:transform 0.12s;background:${isHollowDormant ? 'linear-gradient(160deg,#334155,#1e293b)' : 'linear-gradient(160deg,rgba(30,20,56,0.96),rgba(12,10,24,0.98))'};${selBorder}${disabledStyle}">
        <div class="between" style="margin-bottom:3px;">
          <span style="display:inline-block;padding:1px 6px;border-radius:999px;background:#0ea5e9;color:#fff;font-weight:900;font-size:0.72rem;">⚡${card.cost}</span>
          <span style="font-size:0.62rem;color:${rarCol};font-weight:800;">${esc(card.rarity)}</span>
          <span style="display:inline-block;padding:1px 6px;border-radius:999px;background:#eab308;color:#0b0718;font-weight:900;font-size:0.72rem;">${pwrShow}</span>
        </div>
        <div style="font-weight:800;font-size:0.76rem;color:#fff7fb;line-height:1.18;margin-bottom:3px;">${card.icon} ${esc(card.name)}</div>
        <div style="font-size:0.62rem;color:#cbd5e1;line-height:1.25;min-height:30px;">${esc(card.text)}</div>
        ${isAlly ? `<div style="margin-top:4px;font-size:0.6rem;color:#f472b6;font-weight:800;">💡 Click to suggest play!</div>` : ''}
      </button>`;
  }

  function renderLobby() {
    const g0 = gamepad.getButtonGlyphs ? gamepad.getButtonGlyphs(0) : { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB' };
    const is2v2 = mode === '2v2_run' || mode === '2v2_snap';
    const g1 = selGod1 === 'random' ? null : getPuCompanion(selGod1);
    const g2 = selGod2 === 'random' ? null : getPuCompanion(selGod2);
    const art = selArtifact === 'random' ? null : getPuArtifact(selArtifact);

    const topPersonal = typeof opts.getTopComboMmrs === 'function' ? opts.getTopComboMmrs(3) : [];
    const topGlobal = typeof opts.getGlobalTopComboMmrs === 'function' ? opts.getGlobalTopComboMmrs(3) : [];
    const fallbackCombos = [
      { comboKey: 'gaia+ares', comboLabel: '🌸 Gaia + ☕ Ares', mmr: 1000 },
      { comboKey: 'hekate+hope', comboLabel: '🔮 Hekate + 🎩 Hope', mmr: 1000 },
      { comboKey: 'hermes+loreley', comboLabel: '📦 Hermes + 🎤 Loreley', mmr: 1000 }
    ];

    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1180px;width:96vw;gap:12px;padding:16px 18px;background:radial-gradient(circle at top,#22153d 0%,#0f0b1f 62%,#07060f 100%);border:2px solid rgba(192,132,252,0.55);">
        <div class="between" style="gap:10px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-violet">🏛️ PETTY UNGODLINESS · SNAP × ROGUELIKE</span>
              <span class="tag tag-gold">🌈 3 Places of Power · Hollow Awakening · Central Rune Drafts</span>
              <span class="tag tag-emerald">🏅 ${teamMmr} vs ${enemyMmr} MMR</span>
            </div>
            <h2 style="margin:4px 0 2px;font-size:1.36rem;color:#fff7fb;">Petty Ungodliness — Fallen Gods of Retail</h2>
            <p class="muted" style="margin:0;font-size:0.78rem;">
              Apathy drained the world to gray and forced Olympus into retail jobs! Fight across 3 shifting <strong>Places of Power</strong>, awaken <strong>Hollow</strong> cards, trigger <strong>Central Rune</strong> mid-battle drafts &amp; <strong>⚡ SNAP</strong> for double stakes!
            </p>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${renderGameAudioToggleButtonsHtml({ size: 'sm' })}
            <button type="button" class="btn btn-ghost btn-sm" data-pu-exit>✕ Exit</button>
          </div>
        </div>

        <!-- 4 Mode Selector Strip (1v1 & 2v2 Roguelike Run + Snap Duel!) -->
        <div class="row" style="gap:6px;flex-wrap:wrap;padding:9px 12px;border-radius:12px;background:rgba(15,23,42,0.74);border:1px solid rgba(192,132,252,0.35);">
          <button type="button" class="btn ${mode === '1v1_run' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-pu-mode="1v1_run">⚔️ 1v1 Roguelike Run (3 Bosses)</button>
          <button type="button" class="btn ${mode === '2v2_run' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-pu-mode="2v2_run">⚔️⚔️ 2v2 Co-Op Roguelike Run</button>
          <button type="button" class="btn ${mode === '1v1_snap' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-pu-mode="1v1_snap">⚡ 1v1 Quick Snap (6 Turns)</button>
          <button type="button" class="btn ${mode === '2v2_snap' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-pu-mode="2v2_snap">⚡⚡ 2v2 Co-Op Snap (6 Turns)</button>
        </div>

        <div style="display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:12px;align-items:start;">
          <div class="stack" style="gap:10px;">
            <!-- Choose Companion God(s) -->
            <div class="mini-card stack" style="gap:8px;padding:10px 12px;border-color:rgba(56,189,248,0.45);">
              <div class="between">
                <strong style="font-size:0.86rem;color:#7dd3fc;">1. Choose Companion God${is2v2 ? 's (P1 + Co-Op Ally!)' : ''}</strong>
                <span class="dim" style="font-size:0.7rem;">Each god brings their retail job, passive rule-breaker &amp; 12-card deck!</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:7px;">
                <button type="button" class="mini-card stack" data-pu-god1="random" style="text-align:left;padding:7px 9px;gap:2px;cursor:pointer;border-color:${selGod1 === 'random' ? '#facc15' : 'rgba(255,255,255,0.16)'};">
                  <strong style="font-size:0.84rem;color:#fde047;">🎲 Random God</strong>
                  <span class="dim" style="font-size:0.65rem;">Surprise companion every run!</span>
                </button>
                ${PU_COMPANIONS.map((c) => {
                  const is1 = selGod1 === c.id;
                  const is2 = is2v2 && selGod2 === c.id;
                  return `
                    <div class="mini-card stack" style="padding:7px 9px;gap:3px;border-color:${is1 ? '#38bdf8' : is2 ? '#f472b6' : 'rgba(255,255,255,0.14)'};background:${is1 ? 'rgba(14,116,144,0.24)' : is2 ? 'rgba(157,23,77,0.22)' : 'rgba(15,23,42,0.72)'};">
                      <strong style="font-size:0.84rem;color:${c.color};">${c.icon} ${esc(c.name)}</strong>
                      <div class="dim" style="font-size:0.64rem;">${esc(c.job)}</div>
                      <div style="font-size:0.64rem;color:#e2e8f0;line-height:1.25;">${esc(c.passiveDesc)}</div>
                      <div class="row" style="gap:4px;margin-top:3px;">
                        <button type="button" class="btn ${is1 ? 'btn-primary' : 'btn-ghost'} btn-xs" data-pu-god1="${c.id}" style="flex:1;font-size:0.64rem;padding:2px 4px;">${is2v2 ? 'P1' : 'Select'}</button>
                        ${is2v2 ? `<button type="button" class="btn ${is2 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-pu-god2="${c.id}" style="flex:1;font-size:0.64rem;padding:2px 4px;">Ally</button>` : ''}
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>

            <!-- Choose Run-Shaping Artifact -->
            <div class="mini-card stack" style="gap:8px;padding:10px 12px;border-color:rgba(250,204,21,0.45);">
              <strong style="font-size:0.86rem;color:#fde047;">2. Choose Starting Artifact (Run-Shaping Wildcard)</strong>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:6px;">
                <button type="button" class="mini-card stack" data-pu-art="random" style="text-align:left;padding:7px 9px;gap:2px;cursor:pointer;border-color:${selArtifact === 'random' ? '#facc15' : 'rgba(255,255,255,0.16)'};">
                  <strong style="font-size:0.8rem;color:#fde047;">🎲 Random Artifact</strong>
                  <span class="dim" style="font-size:0.64rem;">Fresh relic wildcard!</span>
                </button>
                ${PU_ARTIFACTS.map((a) => `
                  <button type="button" class="mini-card stack" data-pu-art="${a.id}" style="text-align:left;padding:7px 9px;gap:2px;cursor:pointer;border-color:${selArtifact === a.id ? '#facc15' : 'rgba(255,255,255,0.14)'};background:${selArtifact === a.id ? 'rgba(250,204,21,0.16)' : 'rgba(15,23,42,0.72)'};">
                    <div class="between">
                      <strong style="font-size:0.78rem;color:#fff7fb;">${a.icon} ${esc(a.name)}</strong>
                    </div>
                    <div class="dim" style="font-size:0.63rem;line-height:1.25;">${esc(a.desc)}</div>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Launch Bar -->
            <div class="mini-card between" style="gap:10px;flex-wrap:wrap;padding:10px 14px;border-color:rgba(74,222,128,0.55);background:linear-gradient(90deg,rgba(74,222,128,0.12),rgba(192,132,252,0.14));">
              <div style="font-size:0.75rem;color:#e2e8f0;">
                <strong>Deck Preview:</strong> ${g1 ? `${g1.icon} ${esc(g1.name)}` : '🎲 Random'}${is2v2 ? ` + ${g2 ? `${g2.icon} ${esc(g2.name)}` : '🎲 Random'}` : ''} ·
                <strong>Artifact:</strong> ${art ? `${art.icon} ${esc(art.name)}` : '🎲 Random'}
              </div>
              <button type="button" class="btn btn-gold" data-pu-start style="font-weight:900;font-size:0.95rem;padding:10px 22px;box-shadow:0 0 20px rgba(250,204,21,0.45);">
                ✨ BEGIN ${is2v2 ? '2v2' : '1v1'} ${mode.includes('snap') ? 'SNAP DUEL' : 'ROGUELIKE RUN'} [${esc(g0.a)}]
              </button>
            </div>
          </div>

          <div>
            ${renderTopComboMmrSidebarHtml({
              combos: topPersonal,
              globalCombos: topGlobal,
              fallbackCombos,
              activeComboKey: is2v2 ? `${selGod1}+${selGod2}` : `${selGod1}+${selArtifact}`,
              dataAttr: 'data-pu-top-combo',
              title: '🏆 Top 3 Ungodly MMR',
              subtitle: 'Tap to equip God combo!'
            })}
          </div>
        </div>
      </div>
    `;
  }

  function renderBattle() {
    const g0 = gamepad.getButtonGlyphs ? gamepad.getButtonGlyphs(0) : { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB' };
    const colorSat = (0.28 + (runState.worldColorPct / 100) * 0.88).toFixed(2);
    const p1Sorted = sortHandForDisplay(battle.p1Hand);
    const p2Sorted = runState.is2v2 ? sortHandForDisplay(battle.p2Hand) : [];

    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1240px;width:98vw;gap:10px;padding:12px 14px;background:radial-gradient(circle at top,#1c1338 0%,#0b0918 65%,#05040b 100%);border:2px solid ${battle.snapLevel > 1 ? '#facc15' : 'rgba(192,132,252,0.55)'};filter:saturate(${colorSat});transition:filter 0.45s ease;">
        <!-- Top Status Strip (Non-Fixed so phone scrolls freely!) -->
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-violet">${battle.enc.icon} ${esc(battle.enc.name)}${battle.bossPhase2 ? ' 🔥 PHASE 2!' : ''}</span>
            ${!runState.isSnapOnly ? `<span class="tag tag-crimson">👹 Boss HP: ${battle.enemyHp}/${battle.enemyMaxHp}</span>` : ''}
            ${!runState.isSnapOnly ? `<span class="tag tag-emerald">💖 Your HP: ${runState.hp}/${runState.maxHp}</span>` : ''}
            <span class="tag tag-gold">⏱️ Turn ${battle.turn}/${battle.maxTurns} · ⚡ Energy ${battle.energy}/${battle.maxEnergy}</span>
            <span class="tag" style="background:rgba(244,114,182,0.22);border-color:#f472b6;color:#fbcfe8;">🌈 Color ${runState.worldColorPct}%</span>
            ${battle.snapLevel > 1 ? `<span class="tag tag-gold" style="font-weight:900;">⚡ SNAPPED ×${battle.snapLevel}!</span>` : ''}
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${!battle.playerSnapped ? `<button type="button" class="btn btn-gold btn-xs" data-pu-snap>⚡ SNAP! (×2 Stakes) [${esc(g0.x)}]</button>` : ''}
            ${renderGameAudioToggleButtonsHtml({ size: 'xs' })}
            <button type="button" class="btn btn-ghost btn-xs" data-pu-back-lobby>🏛️ Lobby</button>
            <button type="button" class="btn btn-ghost btn-xs" data-pu-exit>✕ Exit</button>
          </div>
        </div>

        <!-- Active Artifacts & Companion Passives Ribbon -->
        <div class="row" style="gap:6px;flex-wrap:wrap;font-size:0.7rem;color:#cbd5e1;">
          <span class="tag tag-emerald">${runState.god1.icon} ${esc(runState.god1.name)}: ${esc(runState.god1.passiveName)}</span>
          ${runState.is2v2 ? `<span class="tag tag-violet">${runState.god2.icon} ${esc(runState.god2.name)} (${esc(allyName)}): ${esc(runState.god2.passiveName)}</span>` : ''}
          ${runState.artifacts.map((a) => `<span class="tag tag-gold" title="${esc(a.desc)}">${a.icon} ${esc(a.name)}</span>`).join('')}
        </div>

        <!-- MID-BATTLE CENTRAL RUNE DRAFT POPUP (When 2+ cards fill Center Place!) -->
        ${battle.pendingRuneDraft ? `
          <div class="mini-card stack" style="gap:8px;padding:12px 14px;border:2px solid #facc15;background:linear-gradient(135deg,rgba(107,33,168,0.45),rgba(15,23,42,0.96));box-shadow:0 0 28px rgba(250,204,21,0.35);">
            <div class="between">
              <strong style="color:#fde047;font-size:0.95rem;">✨ CENTRAL RUNE SUMMONING! Draft 1 Free Discounted Epic/Legendary Deity:</strong>
              <span class="tag tag-gold">Mid-Battle Draft!</span>
            </div>
            <div class="row" style="gap:10px;flex-wrap:wrap;justify-content:center;">
              ${battle.pendingRuneDraft.choices.map((ch, idx) => `
                <div class="stack" style="gap:4px;align-items:center;">
                  ${renderCardChip(ch, { playable: true })}
                  <button type="button" class="btn btn-gold btn-xs" data-pu-rune-pick="${idx}" style="width:100%;">✨ Draft ${esc(ch.name)}!</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- 3 PLACES OF POWER (MARVEL SNAP × PETTY UNGODLINESS 3-LANE BOARD!) -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:10px;">
          ${battle.places.map((pl, pi) => {
            const pTot = computeLaneTotal(pi, 'player');
            const eTot = computeLaneTotal(pi, 'enemy');
            const winning = pTot > eTot;
            const losing = eTot > pTot;
            const canDrop = Boolean(selectedHandUid && pl.playerCards.length < 4 && !battle.pendingRuneDraft);
            const isSelLane = selectedLaneIdx === pi;
            return `
              <div class="mini-card stack" data-pu-lane="${pi}" style="gap:7px;padding:10px;cursor:${canDrop ? 'pointer' : 'default'};border:2px solid ${canDrop ? '#fde047' : winning ? 'rgba(74,222,128,0.72)' : losing ? 'rgba(244,63,94,0.68)' : isSelLane ? 'rgba(56,189,248,0.65)' : 'rgba(255,255,255,0.16)'};background:linear-gradient(180deg,rgba(30,22,52,0.88),rgba(12,12,26,0.95));">
                <!-- Enemy Side Cards -->
                <div class="stack" style="gap:4px;min-height:84px;">
                  <div class="between" style="font-size:0.7rem;">
                    <span style="color:#fda4af;font-weight:800;">🌫️ Shadow Side (${pl.enemyCards.length}/4)</span>
                    <span style="padding:2px 8px;border-radius:999px;background:${losing ? '#e11d48' : 'rgba(244,63,94,0.22)'};color:#fff;font-weight:900;font-size:0.84rem;">${eTot}</span>
                  </div>
                  ${pl.enemyCards.length
                    ? pl.enemyCards.map((c) => renderCardChip(c, { inLane: true, lanePower: computeCardPower(c, pi, 'enemy') })).join('')
                    : `<div class="dim" style="font-size:0.68rem;text-align:center;padding:12px 4px;border:1px dashed rgba(244,63,94,0.25);border-radius:8px;">No shadow deities yet</div>`}
                </div>

                <!-- Place of Power Center Plaque (+ Central Rune Slot!) -->
                <div style="padding:7px 9px;border-radius:10px;text-align:center;background:linear-gradient(90deg,rgba(250,204,21,0.14),rgba(192,132,252,0.18));border:1px solid rgba(250,204,21,0.38);">
                  <div style="font-weight:900;font-size:0.84rem;color:#fef3c7;">
                    ${pl.icon} ${esc(pl.name)} ${pl.hasRune ? (pl.runeUsed ? '· ✨ Rune Claimed' : `· 🔮 Rune (${pl.playerCards.length}/2)`) : ''}
                  </div>
                  <div style="font-size:0.66rem;color:#e2e8f0;margin-top:2px;">${esc(pl.desc)}</div>
                </div>

                <!-- Player / Team Side Cards -->
                <div class="stack" style="gap:4px;min-height:92px;">
                  <div class="between" style="font-size:0.7rem;">
                    <span style="color:#86efac;font-weight:800;">${runState.is2v2 ? '💙 Team Side' : '💙 Your Side'} (${pl.playerCards.length}/4)</span>
                    <span style="padding:2px 8px;border-radius:999px;background:${winning ? '#16a34a' : 'rgba(34,197,94,0.22)'};color:#fff;font-weight:900;font-size:0.84rem;">${pTot}</span>
                  </div>
                  ${pl.playerCards.length
                    ? pl.playerCards.map((c) => renderCardChip(c, { inLane: true, lanePower: computeCardPower(c, pi, 'player') })).join('')
                    : `<div class="dim" style="font-size:0.68rem;text-align:center;padding:12px 4px;border:1px dashed rgba(74,222,128,0.3);border-radius:8px;">${canDrop ? '👇 Click here to deploy selected deity!' : 'Select a card below to play here'}</div>`}
                  ${canDrop ? `<button type="button" class="btn btn-gold btn-xs" data-pu-play-lane="${pi}" style="width:100%;margin-top:2px;">⚡ Deploy Here (${pl.name})</button>` : ''}
                </div>
              </div>`;
          }).join('')}
        </div>

        <!-- Turn Action Bar (End Turn + Auto-End + Combat Log) -->
        <div class="between" style="gap:8px;flex-wrap:wrap;padding:7px 10px;border-radius:10px;background:rgba(15,23,42,0.84);border:1px solid rgba(255,255,255,0.12);">
          <div style="font-size:0.72rem;color:#fde68a;flex:1;min-width:220px;">
            📜 ${esc(battle.log[0] || '')}
          </div>
          <div class="row" style="gap:8px;align-items:center;">
            <label style="display:flex;align-items:center;gap:5px;font-size:0.72rem;color:#cbd5e1;cursor:pointer;">
              <input type="checkbox" id="pu-auto-end" ${autoEndTurn ? 'checked' : ''} /> Auto-End
            </label>
            <button type="button" class="btn btn-gold btn-sm" data-pu-end-turn style="font-weight:900;padding:7px 18px;">
              ⚔️ End Turn ${battle.turn} [${esc(g0.y)}]
            </button>
          </div>
        </div>

        <!-- SIMULTANEOUS HANDS: P1 HAND (+ P2 / AI ALLY HAND SIDE-BY-SIDE IN 2v2!) -->
        <div style="display:grid;grid-template-columns:${runState.is2v2 ? '1fr 1fr' : '1fr'};gap:10px;">
          <div class="mini-card stack" style="gap:6px;padding:9px 10px;border-color:rgba(56,189,248,0.5);">
            <div class="between" style="font-size:0.74rem;">
              <strong style="color:#7dd3fc;">${runState.god1.icon} ${esc(p1Name)}'s Hand (${p1Sorted.length}) · Deck: ${battle.p1Deck.length}</strong>
              <span class="dim">Click a card, then click any Place (or double-click for highlighted lane!)</span>
            </div>
            <div class="row" style="gap:7px;overflow-x:auto;padding-bottom:4px;">
              ${p1Sorted.length
                ? p1Sorted.map((c) => renderCardChip(c, { playable: c.cost <= battle.energy, selected: selectedHandUid === c.uid })).join('')
                : `<span class="dim" style="font-size:0.74rem;padding:12px;">Hand empty — End Turn to draw!</span>`}
            </div>
          </div>

          ${runState.is2v2 ? `
            <div class="mini-card stack" style="gap:6px;padding:9px 10px;border-color:rgba(244,114,182,0.5);">
              <div class="between" style="font-size:0.74rem;">
                <strong style="color:#f9a8d4;">${runState.god2.icon} ${esc(allyName)}'s Hand (${p2Sorted.length}) · Shared Energy ⚡${battle.energy}</strong>
                <span class="dim">Click any playable card to command/suggest your partner!</span>
              </div>
              <div class="row" style="gap:7px;overflow-x:auto;padding-bottom:4px;">
                ${p2Sorted.length
                  ? p2Sorted.map((c) => renderCardChip(c, { playable: c.cost <= battle.energy, selected: selectedHandUid === c.uid, isAlly: true })).join('')
                  : `<span class="dim" style="font-size:0.74rem;padding:12px;">Partner's hand empty!</span>`}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderRewardScreen() {
    const rw = runState.rewardChoices;
    const nextEnc = PU_ENCOUNTERS[Math.min(runState.encounterIdx + 1, PU_ENCOUNTERS.length - 1)];
    root.innerHTML = `
      <div class="modal-card stack" style="max-width:980px;width:95vw;gap:12px;padding:18px;background:radial-gradient(circle at top,#241545,#0c091a);border:2px solid #facc15;">
        <div class="between">
          <div>
            <span class="tag tag-gold">🏆 ENCOUNTER CLEARED! · 🌈 WORLD COLOR ${runState.worldColorPct}%</span>
            <h2 style="margin:4px 0 2px;color:#fef3c7;">Awaken a New Deity &amp; Bond Between Battles</h2>
            <p class="muted" style="margin:0;font-size:0.8rem;">Next up: <strong>${nextEnc.icon} ${esc(nextEnc.name)}</strong> (${esc(nextEnc.title)})</p>
          </div>
          <span class="tag tag-emerald">💖 HP ${runState.hp}/${runState.maxHp} · ✨ Favor ${runState.favor}</span>
        </div>

        <!-- 1. Draft 1 of 3 Awakened Deities -->
        <div class="mini-card stack" style="gap:8px;padding:12px;border-color:rgba(192,132,252,0.5);">
          <strong style="color:#e9d5ff;">1. Awaken a Deity into Your Deck ${rw.draftPicked ? '✅ (Added!)' : '(Choose 1)'}:</strong>
          <div class="row" style="gap:10px;flex-wrap:wrap;justify-content:center;">
            ${rw.draftIds.map((cid) => {
              const sample = createCardInstance(cid);
              return `
                <div class="stack" style="gap:5px;align-items:center;">
                  ${renderCardChip(sample, { playable: !rw.draftPicked })}
                  <button type="button" class="btn ${rw.draftPicked ? 'btn-ghost' : 'btn-gold'} btn-xs" data-pu-rw-draft="${cid}" ${rw.draftPicked ? 'disabled' : ''} style="width:100%;">+ Add to Deck</button>
                </div>`;
            }).join('')}
          </div>
        </div>

        <!-- 2. Bond & Campfire Bonus Choice -->
        <div class="mini-card stack" style="gap:8px;padding:12px;border-color:rgba(74,222,128,0.45);">
          <strong style="color:#86efac;">2. Divine Bond Upgrade ${rw.bonusTaken ? '✅ (Claimed!)' : '(Choose 1)'}:</strong>
          <div class="row" style="gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" data-pu-rw-bonus="artifact" ${rw.bonusTaken ? 'disabled' : ''}>
              ${rw.newArtifact.icon} Equip 2nd Artifact: ${esc(rw.newArtifact.name)}
            </button>
            <button type="button" class="btn btn-emerald btn-sm" data-pu-rw-bonus="heal" ${rw.bonusTaken ? 'disabled' : ''}>
              🌸 Gaia's Tea Break: Heal +12 HP &amp; Upgrade 2 Random Cards (+2 PWR!)
            </button>
            <button type="button" class="btn btn-gold btn-sm" data-pu-rw-bonus="prune" ${rw.bonusTaken ? 'disabled' : ''}>
              ✂️ Prune 1 Weak Hollow Card &amp; Upgrade Your Strongest Deity (+3 PWR!)
            </button>
          </div>
        </div>

        <div class="between">
          <button type="button" class="btn btn-ghost btn-sm" data-pu-exit>✕ Abandon Run</button>
          <button type="button" class="btn btn-gold" data-pu-next-enc style="font-weight:900;padding:10px 24px;">
            ⚔️ March to ${nextEnc.icon} ${esc(nextEnc.name)} →
          </button>
        </div>
      </div>
    `;
  }

  function render() {
    if (screen === 'lobby') renderLobby();
    else if (screen === 'battle') renderBattle();
    else renderRewardScreen();
  }

  // =========================================================================
  // INTERACTIONS (MOUSE / TOUCH / KEYBOARD / CONTROLLER)
  // =========================================================================
  function onRootClick(e) {
    const t = e.target;
    if (t.closest('[data-pu-exit]')) {
      audio.playClick();
      teardown();
      onFinish({ cancelled: true });
      return;
    }
    if (t.closest('[data-pu-back-lobby]')) {
      audio.playClick();
      screen = 'lobby';
      render();
      return;
    }

    // Lobby controls
    const mBtn = t.closest('[data-pu-mode]');
    if (mBtn) {
      audio.playClick();
      mode = mBtn.getAttribute('data-pu-mode');
      savePuPref({ mode, god1: selGod1, god2: selGod2, artifactId: selArtifact, autoEnd: autoEndTurn });
      render();
      return;
    }
    const g1Btn = t.closest('[data-pu-god1]');
    if (g1Btn) {
      audio.playClick();
      selGod1 = g1Btn.getAttribute('data-pu-god1');
      savePuPref({ mode, god1: selGod1, god2: selGod2, artifactId: selArtifact, autoEnd: autoEndTurn });
      render();
      return;
    }
    const g2Btn = t.closest('[data-pu-god2]');
    if (g2Btn) {
      audio.playClick();
      selGod2 = g2Btn.getAttribute('data-pu-god2');
      savePuPref({ mode, god1: selGod1, god2: selGod2, artifactId: selArtifact, autoEnd: autoEndTurn });
      render();
      return;
    }
    const artBtn = t.closest('[data-pu-art]');
    if (artBtn) {
      audio.playClick();
      selArtifact = artBtn.getAttribute('data-pu-art');
      savePuPref({ mode, god1: selGod1, god2: selGod2, artifactId: selArtifact, autoEnd: autoEndTurn });
      render();
      return;
    }
    const topBtn = t.closest('[data-pu-top-combo]');
    if (topBtn) {
      audio.playSpark();
      const parts = (topBtn.getAttribute('data-pu-top-combo') || '').split('+');
      if (parts[0] && PU_COMPANIONS.some((c) => c.id === parts[0])) selGod1 = parts[0];
      if (parts[1]) {
        if (PU_COMPANIONS.some((c) => c.id === parts[1])) {
          selGod2 = parts[1];
          if (!mode.startsWith('2v2')) mode = '2v2_run';
        } else if (PU_ARTIFACTS.some((a) => a.id === parts[1])) {
          selArtifact = parts[1];
        }
      }
      savePuPref({ mode, god1: selGod1, god2: selGod2, artifactId: selArtifact, autoEnd: autoEndTurn });
      render();
      return;
    }
    if (t.closest('[data-pu-start]')) {
      audio.playSuccess();
      startNewRun();
      return;
    }

    // Battle controls
    if (t.id === 'pu-auto-end') {
      autoEndTurn = Boolean(t.checked);
      savePuPref({ mode, god1: selGod1, god2: selGod2, artifactId: selArtifact, autoEnd: autoEndTurn });
      return;
    }
    if (t.closest('[data-pu-snap]')) {
      if (battle && !battle.playerSnapped) {
        battle.playerSnapped = true;
        battle.snapLevel *= 2;
        audio.playSuccess();
        screenAuraFlash('gold');
        gamepad.rumble('big');
        battle.log.unshift(`⚡ OH SNAP!! Stakes doubled to ×${battle.snapLevel} Divine Belief!`);
        render();
      }
      return;
    }
    const runePick = t.closest('[data-pu-rune-pick]');
    if (runePick && battle?.pendingRuneDraft) {
      const idx = Number(runePick.getAttribute('data-pu-rune-pick'));
      const chosen = battle.pendingRuneDraft.choices[idx];
      if (chosen) {
        const destHand = battle.pendingRuneDraft.owner === 'p2' ? battle.p2Hand : battle.p1Hand;
        destHand.push(chosen);
        battle.log.unshift(`✨ Rune Drafted ${chosen.icon} ${chosen.name} (⚡${chosen.cost} / ${chosen.basePower + chosen.bonusPower} PWR) into hand!`);
        audio.playSuccess();
      }
      battle.pendingRuneDraft = null;
      render();
      scheduleAutoEndCheck();
      return;
    }

    const selCardBtn = t.closest('[data-pu-select-card]');
    if (selCardBtn && battle) {
      const uid = selCardBtn.getAttribute('data-pu-select-card');
      const card = battle.p1Hand.find((c) => c.uid === uid);
      if (!card || card.cost > battle.energy) { audio.playWarning(); return; }
      if (selectedHandUid === uid) {
        // Clicking the already-selected card plays it straight into the highlighted lane!
        playCardToPlace(uid, selectedLaneIdx);
      } else {
        selectedHandUid = uid;
        audio.playClick();
        render();
      }
      return;
    }
    const sugBtn = t.closest('[data-pu-suggest]');
    if (sugBtn && battle) {
      const uid = sugBtn.getAttribute('data-pu-suggest');
      const card = battle.p2Hand.find((c) => c.uid === uid);
      if (!card || card.cost > battle.energy) { audio.playWarning(); return; }
      // Auto-pick best lane where team benefits most!
      const open = [0, 1, 2].filter((i) => battle.places[i].playerCards.length < 4);
      if (!open.length) return;
      open.sort((a, b) => (computeLaneTotal(a, 'player') - computeLaneTotal(a, 'enemy')) - (computeLaneTotal(b, 'player') - computeLaneTotal(b, 'enemy')));
      playCardToPlace(uid, open[0], { fromAllySuggestion: true });
      return;
    }

    const playLaneBtn = t.closest('[data-pu-play-lane]') || t.closest('[data-pu-lane]');
    if (playLaneBtn && battle) {
      const li = Number(playLaneBtn.getAttribute('data-pu-play-lane') ?? playLaneBtn.getAttribute('data-pu-lane'));
      selectedLaneIdx = li;
      if (selectedHandUid) {
        playCardToPlace(selectedHandUid, li);
      } else {
        render();
      }
      return;
    }

    if (t.closest('[data-pu-end-turn]')) {
      resolveEndOfTurn();
      return;
    }

    // Reward screen controls
    const rwDraft = t.closest('[data-pu-rw-draft]');
    if (rwDraft && runState?.rewardChoices && !runState.rewardChoices.draftPicked) {
      const cid = rwDraft.getAttribute('data-pu-rw-draft');
      runState.p1DeckMaster.push({ cardId: cid, upgraded: false });
      runState.rewardChoices.draftPicked = true;
      audio.playSuccess();
      render();
      return;
    }
    const rwBonus = t.closest('[data-pu-rw-bonus]');
    if (rwBonus && runState?.rewardChoices && !runState.rewardChoices.bonusTaken) {
      const kind = rwBonus.getAttribute('data-pu-rw-bonus');
      if (kind === 'artifact') {
        runState.artifacts.push(runState.rewardChoices.newArtifact);
        if (runState.rewardChoices.newArtifact.id === 'athenas_bastion') {
          runState.maxHp += 8;
          runState.hp += 8;
        }
      } else if (kind === 'heal') {
        runState.hp = Math.min(runState.maxHp, runState.hp + 12);
        shuffle(runState.p1DeckMaster).slice(0, 2).forEach((m) => { m.upgraded = true; });
      } else if (kind === 'prune') {
        const hIdx = runState.p1DeckMaster.findIndex((m) => getPuCardDef(m.cardId).hollow);
        if (hIdx >= 0) runState.p1DeckMaster.splice(hIdx, 1);
        const top = [...runState.p1DeckMaster].sort((a, b) => getPuCardDef(b.cardId).power - getPuCardDef(a.cardId).power)[0];
        if (top) top.upgraded = true;
      }
      runState.rewardChoices.bonusTaken = true;
      audio.playSpark();
      render();
      return;
    }
    if (t.closest('[data-pu-next-enc]')) {
      audio.playSuccess();
      runState.encounterIdx += 1;
      startEncounter(runState.encounterIdx);
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      teardown();
      onFinish({ cancelled: true });
      return;
    }
    if (screen === 'lobby' && e.key === 'Enter') {
      startNewRun();
    } else if (screen === 'battle') {
      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') resolveEndOfTurn();
      else if (e.key === '1' || e.key === '2' || e.key === '3') {
        selectedLaneIdx = Number(e.key) - 1;
        if (selectedHandUid) playCardToPlace(selectedHandUid, selectedLaneIdx);
        else render();
      }
    }
  }

  root.addEventListener('click', onRootClick);
  window.addEventListener('keydown', onKeyDown);

  // Full Controller Navigation (Xbox / PS5 / Switch)
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (slot !== 0) return;
      if (screen === 'lobby') {
        if (btn === 'A' || btn === 'START') startNewRun();
        else if (btn === 'LB' || btn === 'RB' || btn === 'LEFT' || btn === 'RIGHT') {
          const modes = ['1v1_run', '2v2_run', '1v1_snap', '2v2_snap'];
          const step = btn === 'LB' || btn === 'LEFT' ? -1 : 1;
          mode = modes[(modes.indexOf(mode) + step + modes.length) % modes.length];
          audio.playClick();
          render();
        } else if (btn === 'B') { teardown(); onFinish({ cancelled: true }); }
      } else if (screen === 'battle' && battle) {
        if (battle.pendingRuneDraft) {
          if (btn === 'A') {
            const ch = battle.pendingRuneDraft.choices[0];
            if (ch) battle.p1Hand.push(ch);
            battle.pendingRuneDraft = null;
            audio.playSuccess();
            render();
          }
          return;
        }
        const playable = sortHandForDisplay(battle.p1Hand).filter((c) => c.cost <= battle.energy);
        if (btn === 'LB' || btn === 'UP') { selectedLaneIdx = (selectedLaneIdx + 2) % 3; audio.playClick(); render(); }
        else if (btn === 'RB' || btn === 'DOWN') { selectedLaneIdx = (selectedLaneIdx + 1) % 3; audio.playClick(); render(); }
        else if (btn === 'RIGHT' || btn === 'LEFT') {
          if (playable.length) {
            const ci = playable.findIndex((c) => c.uid === selectedHandUid);
            const next = btn === 'RIGHT' ? (ci + 1) % playable.length : (ci - 1 + playable.length) % playable.length;
            selectedHandUid = playable[next].uid;
            audio.playClick();
            render();
          }
        } else if (btn === 'A') {
          const uid = selectedHandUid || playable[0]?.uid;
          if (uid) playCardToPlace(uid, selectedLaneIdx);
        } else if (btn === 'Y') {
          resolveEndOfTurn();
        } else if (btn === 'X' && !battle.playerSnapped) {
          battle.playerSnapped = true;
          battle.snapLevel *= 2;
          audio.playSuccess();
          render();
        }
      } else if (screen === 'reward' && (btn === 'A' || btn === 'START')) {
        runState.encounterIdx += 1;
        startEncounter(runState.encounterIdx);
      }
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );

  if (opts.requeue || opts.skipLobby) startNewRun();
  else render();
}
