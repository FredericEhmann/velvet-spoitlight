// Velvet & Spotlight — 🎲💀 CREATURE CRUSH DCG · FULL DIGITAL EDITION (1v1 & 2v2)
// Official 177-Card Database (100 Base Set + 77 Expansion 1: Neu-Babylon) with Real Official Card Artwork!
// Modes:
//   • 📖 Story Roguelike Campaign (1v1 & 2v2 · 4 Acts · Dice Relics · Post-Battle Card Drafts)
//   • 🏟️ Arena Draft (1v1 & 2v2 · Official Rulebook: 7-Pick-4 × 5 Rounds = 20 Singleton Cards!)
//   • 🏆 Liga / Constructed (1v1 & 2v2 · Play your custom 20-card singleton decks!)
//   • 🎲 Geplänkel / Skirmish (1v1 & 2v2 · Instant random 20-card singleton duel!)
//   • 🛠️ Visual Deck Editor (Browse/Filter/Search all 177 cards, Dice Curve, Save/Load custom decks!)

import { CC_CARDBACK_IMAGE, CC_CARDS, CC_STARTER_DECKS, getCcCardById } from '../data/creatureCrushCards.js';
import {
  CC_ROGUELIKE_RELICS,
  CC_STORY_ACTS,
  buildRandomSingletonDeck,
  canCreatureAttack,
  countRemainingCards,
  createCcMatch,
  deleteCustomCcDeck,
  endCurrentTurn,
  enterTaktikPhase,
  executeCreatureAttack,
  findBestDiceIndicesForCost,
  findDiceIndicesForCount,
  flipCrushCard,
  getAllReachableSums,
  getEffectiveAtk,
  getEffectiveAttackCost,
  getEffectiveHp,
  getLegalAttackTargets,
  getLegalSummonSlots,
  hasKeyword,
  hasRelic,
  loadSavedCcDecks,
  moveCreatureInTaktik,
  runAllyCoopAssist,
  saveCustomCcDeck,
  setCrushCard,
  shuffleArr,
  summonCreature
} from '../engine/creatureCrushEngine.js';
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

const DIE_FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

const CC_PREF_KEY = 'velvet_cc_dcg_pref_v1';
function loadCcPref() {
  try {
    const raw = JSON.parse(localStorage.getItem(CC_PREF_KEY) || '{}');
    return {
      teamMode: raw.teamMode === '2v2' ? '2v2' : '1v1',
      format: ['story', 'arena', 'liga', 'geplaenkel'].includes(raw.format) ? raw.format : 'story',
      setPool: ['all', 'base', 'neubabylon'].includes(raw.setPool) ? raw.setPool : 'all',
      activeDeckId: raw.activeDeckId || CC_STARTER_DECKS[0].id,
      autoEnd: raw.autoEnd !== false
    };
  } catch {
    return { teamMode: '1v1', format: 'story', setPool: 'all', activeDeckId: CC_STARTER_DECKS[0].id, autoEnd: true };
  }
}
function saveCcPref(p) {
  try { localStorage.setItem(CC_PREF_KEY, JSON.stringify(p)); } catch {}
}

let activeCcCleanup = null;
export function cleanupCreatureCrushDcg() {
  if (typeof activeCcCleanup === 'function') {
    try { activeCcCleanup(); } catch {}
    activeCcCleanup = null;
  }
}

export function mountCreatureCrushDcg(root, opts = {}) {
  cleanupCreatureCrushDcg();
  if (!root) return;

  const pref = loadCcPref();
  let teamMode = pref.teamMode; // '1v1' | '2v2'
  let format = pref.format; // 'story' | 'arena' | 'liga' | 'geplaenkel'
  let setPool = pref.setPool; // 'all' | 'base' | 'neubabylon'
  let activeDeckId = pref.activeDeckId;
  let autoEnd = pref.autoEnd;

  const onFinish = opts.onComplete || opts.onFinish || (() => {});
  const p1Name = opts.p1Name || 'Spieler 1';
  const allyName = opts.charDef?.name || opts.p2Name || 'Partner';
  const teamMmr = Number(opts.teamMmr || opts.skillCalibration?.teamMmr || 1000);
  const enemyMmr = Number(opts.enemyMmr || opts.skillCalibration?.enemyMmr || 1000);

  let screen = 'lobby'; // 'lobby' | 'editor' | 'draft' | 'battle' | 'story_reward'
  let match = null;
  let storyRun = null;
  let draftState = null;
  let editorState = null;
  let inspectCardId = null;

  // Live Battle interaction state
  let selHand = null; // { uid, owner: 'p1'|'p2' }
  let selAttacker = null; // { zone, idx }
  let selMover = null; // { zone, idx }
  let showHellSide = null; // null | 'player' | 'enemy'
  let autoEndTimer = null;
  let hypeSession = null;

  function clearTimers() {
    if (autoEndTimer) { clearTimeout(autoEndTimer); autoEndTimer = null; }
  }

  function teardown() {
    clearTimers();
    hypeSession?.stop?.();
    hypeSession = null;
    gamepad.setMinigameHandler(null);
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    window.removeEventListener('keydown', onKeyDown);
  }
  activeCcCleanup = teardown;

  function getAllDecks() {
    return [...loadSavedCcDecks(), ...CC_STARTER_DECKS];
  }
  function getActiveDeck() {
    const all = getAllDecks();
    return all.find((d) => d.id === activeDeckId) || all[0];
  }

  // =========================================================================
  // START MODES: STORY ROGUELIKE / ARENA DRAFT / LIGA / GEPLÄNKEL
  // =========================================================================
  function launchCurrentMode() {
    const is2v2 = teamMode === '2v2';
    saveCcPref({ teamMode, format, setPool, activeDeckId, autoEnd });

    if (format === 'arena') {
      startArenaDraft(is2v2);
      return;
    }

    if (format === 'story') {
      const starterIds = getActiveDeck().cards.slice(0, 20);
      const startRelic = CC_ROGUELIKE_RELICS[Math.floor(Math.random() * CC_ROGUELIKE_RELICS.length)];
      storyRun = {
        is2v2,
        actIdx: 0,
        deckIds: [...starterIds],
        p2DeckIds: is2v2 ? buildRandomSingletonDeck('all', 20) : [],
        relics: [startRelic],
        rewardDraft: null,
        rewardRelic: null
      };
      startStoryAct(0);
      return;
    }

    // Liga (Constructed 20-card deck) OR Geplänkel (Random 20-card deck)
    const p1Ids = format === 'geplaenkel'
      ? buildRandomSingletonDeck(setPool, 20)
      : getActiveDeck().cards.slice(0, 20);
    const p2Ids = is2v2 ? buildRandomSingletonDeck(setPool, 20) : [];
    const e1Ids = buildRandomSingletonDeck(setPool, 20);
    const e2Ids = is2v2 ? buildRandomSingletonDeck(setPool, 20) : [];
    startBattleMatch({
      is2v2,
      p1DeckIds: p1Ids,
      p2DeckIds: p2Ids,
      enemyDeckIds: e1Ids,
      enemy2DeckIds: e2Ids,
      relics: [],
      enemyName: is2v2 ? 'Schatten-Duo' : format === 'geplaenkel' ? 'Geplänkel-Rivale' : 'Liga-Champion'
    });
  }

  function startArenaDraft(is2v2) {
    const pool = shuffleArr((setPool === 'all' ? CC_CARDS : CC_CARDS.filter((c) => c.set === setPool)).map((c) => c.id));
    draftState = {
      is2v2,
      round: 1,
      maxRounds: 5,
      pool,
      offered: pool.splice(0, 7),
      pickedThisRound: [],
      deckIds: []
    };
    screen = 'draft';
    render();
  }

  function startStoryAct(actIdx) {
    const act = CC_STORY_ACTS[Math.min(actIdx, CC_STORY_ACTS.length - 1)];
    const actPool = CC_CARDS.filter(act.deckFilter);
    const enemyIds = shuffleArr(actPool).slice(0, 20).map((c) => c.id);
    const enemy2Ids = storyRun.is2v2 ? shuffleArr(actPool).slice(0, 20).map((c) => c.id) : [];
    startBattleMatch({
      is2v2: storyRun.is2v2,
      p1DeckIds: storyRun.deckIds,
      p2DeckIds: storyRun.p2DeckIds,
      enemyDeckIds: enemyIds,
      enemy2DeckIds: enemy2Ids,
      relics: storyRun.relics,
      enemyName: act.bossName
    });
  }

  function startBattleMatch(cfg) {
    clearTimers();
    match = createCcMatch({ ...cfg, enemyMmr });
    selHand = null;
    selAttacker = null;
    selMover = null;
    showHellSide = null;
    screen = 'battle';

    hypeSession?.stop?.();
    hypeSession = createAllyHypeSession({
      gameId: 'arcade_creature_crush',
      gameTitle: cfg.is2v2 ? 'Creature Crush DCG 2v2' : 'Creature Crush DCG 1v1',
      charDef: opts.charDef,
      isAiAlly: cfg.is2v2
    });
    announceOpponentReaction({ event: 'match_start', gameId: 'arcade_creature_crush', force: false });
    render();
  }

  function openDeckEditor(deckToEdit = null) {
    const base = deckToEdit || getActiveDeck();
    const isCustom = !CC_STARTER_DECKS.some((s) => s.id === base.id);
    editorState = {
      deckId: isCustom ? base.id : `cc_custom_${Date.now()}`,
      name: isCustom ? base.name : `${base.name.replace(/\s*\(20 Karten\)/, '')} Custom`,
      cards: [...base.cards],
      filterSet: 'all',
      filterType: 'all',
      filterCost: 'all',
      filterKw: 'all',
      search: ''
    };
    screen = 'editor';
    render();
  }

  function checkMatchFinished() {
    if (!match || !match.winner) return false;
    clearTimers();
    const won = match.winner === 'player';

    if (won) {
      audio.playSuccess();
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 28);
      hypeSession?.onBigPlay?.('Alle feindlichen Karten in der Hölle!');

      if (storyRun && storyRun.actIdx < CC_STORY_ACTS.length - 1) {
        const ownedSet = new Set(storyRun.deckIds);
        const candidates = shuffleArr(CC_CARDS.filter((c) => !ownedSet.has(c.id))).slice(0, 6);
        const unusedRelics = CC_ROGUELIKE_RELICS.filter((r) => !storyRun.relics.some((x) => x.id === r.id));
        storyRun.rewardDraft = {
          candidates: candidates.map((c) => c.id),
          swappedCount: 0,
          selectedAddId: null,
          relicOffered: unusedRelics.length ? unusedRelics[Math.floor(Math.random() * unusedRelics.length)] : null,
          relicTaken: false
        };
        screen = 'story_reward';
        render();
        return true;
      }
    } else {
      audio.playWarning();
      screenPunch();
    }

    const comboKey = `${format}_${teamMode}_${setPool}`;
    const comboLabel = `🎲 ${format.toUpperCase()} ${teamMode} (${setPool === 'neubabylon' ? 'Neu-Babylon' : setPool === 'base' ? 'Grundspiel' : 'Alle 177'})`;
    const pct = Math.max(
      20,
      Math.min(
        100,
        Math.round((won ? 78 : 34) + (match.directHitsDealt || 0) * 3 + (match.creaturesCrushed || 0) * 2 + (storyRun ? storyRun.actIdx * 6 : 0))
      )
    );
    const summary = won
      ? `💀 ALLE FEINDLICHEN KARTEN IN DER HÖLLE! (${match.creaturesCrushed} Creatures vernichtet · ${match.directHitsDealt} Direkte Angriffe · ${match.crushesFlipped} Crushes!)`
      : `💀 Duell verloren in Runde ${match.turn} (${match.creaturesCrushed} Feinde vernichtet)`;

    screenAuraFlash(won ? 'gold' : 'crimson');
    setTimeout(() => {
      teardown();
      onFinish({
        won,
        pct,
        score: pct,
        playerScore: match.enemy.hell.length,
        opponentScore: match.player.hell.length,
        streak: storyRun ? storyRun.actIdx + (won ? 1 : 0) : (won ? 1 : 0),
        mmrComboKey: comboKey,
        mmrComboLabel: comboLabel,
        outcomeSummary: summary
      });
    }, 950);
    return true;
  }

  function hasAnyPlayerActionLeft() {
    if (!match || match.winner || match.activeSide !== 'player') return true;
    const availDice = match.dice.filter((d) => !d.burned).length;
    if (availDice === 0) {
      // Check free attacks or face-down flip crushes
      if (match.phase === 'kampf') {
        const freeAtk = [...match.player.aZone, ...match.player.bZone].some((c) => c && c.freeAttackThisTurn && !c.actedThisTurn);
        const hasFlip = match.player.cZone.some((c) => c && c.faceDown && (c.def.text || '').trim().toLowerCase().startsWith('flipp:'));
        return freeAtk || hasFlip;
      }
      if (match.phase === 'taktik' && hasRelic(match, 'babylon_dice') && !match.freeMoveUsedThisTurn) {
        return [...match.player.aZone, ...match.player.bZone].some((c) => c && !c.actedThisTurn);
      }
      return false;
    }
    if (match.phase === 'taktik') {
      return [...match.player.aZone, ...match.player.bZone].some((c) => c && !c.actedThisTurn);
    }
    // Kampfphase: check any summonable card, settable crush, flippable crush, or attackable creature
    const hands = match.is2v2 ? [...match.player.hand, ...match.player.hand2] : match.player.hand;
    const anyCardPlayable = hands.some((c) => {
      if (c.def.type === 'creature') return getLegalSummonSlots(match, 'player', c).length > 0 && Boolean(findBestDiceIndicesForCost(match.dice, c.def.cost));
      return match.player.cZone.some((s) => !s) && Boolean(findDiceIndicesForCount(match.dice, c.def.cost));
    });
    const anyAttack = [...match.player.aZone, ...match.player.bZone].some((c) => c && canCreatureAttack(match, 'player', c));
    const anyFlip = match.player.cZone.some((c) => c && c.faceDown);
    return anyCardPlayable || anyAttack || anyFlip;
  }

  function scheduleAutoAdvance() {
    clearTimers();
    if (!autoEnd || !match || match.winner || match.activeSide !== 'player') return;
    if (!hasAnyPlayerActionLeft()) {
      autoEndTimer = setTimeout(() => {
        if (!match || match.winner || match.activeSide !== 'player' || hasAnyPlayerActionLeft()) return;
        if (match.phase === 'kampf' && match.dice.some((d) => !d.burned) && [...match.player.aZone, ...match.player.bZone].some((c) => c && !c.actedThisTurn)) {
          enterTaktikPhase(match);
          render();
        } else {
          if (match.is2v2) runAllyCoopAssist(match);
          endCurrentTurn(match);
          if (!checkMatchFinished()) render();
        }
      }, 720);
    }
  }

  // =========================================================================
  // VISUAL CARD COMPONENT (REAL OFFICIAL ARTWORK FOR ALL 177 CARDS!)
  // =========================================================================
  function renderVisualCard(cardDef, {
    compact = false,
    playable = true,
    selected = false,
    faceDown = false,
    inst = null,
    side = 'player',
    attrs = '',
    badge = ''
  } = {}) {
    if (faceDown) {
      return `
        <div ${attrs} style="position:relative;width:${compact ? '96px' : '124px'};aspect-ratio:2/3;border-radius:10px;overflow:hidden;border:2px solid rgba(250,204,21,0.55);background:#0f172a;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.5);">
          <img src="${CC_CARDBACK_IMAGE}" alt="Crush Card" style="width:100%;height:100%;object-fit:cover;display:block;" loading="lazy" />
          <div style="position:absolute;inset:auto 0 0 0;padding:3px 4px;background:rgba(0,0,0,0.78);font-size:0.62rem;text-align:center;color:#fde047;font-weight:900;">
            ${badge || '🃏 CRUSH'}
          </div>
        </div>`;
    }

    const isBase = cardDef.set === 'base';
    const isCrush = cardDef.type === 'crush';
    const atkNow = inst ? getEffectiveAtk(match, side, inst) : cardDef.atk;
    const hpMax = inst ? getEffectiveHp(inst) : cardDef.hp;
    const hpRem = inst ? Math.max(0, hpMax - inst.damage) : hpMax;
    const dimStyle = !playable ? 'opacity:0.28;filter:grayscale(0.95);' : '';
    const selStyle = selected ? 'border:2.5px solid #fde047;box-shadow:0 0 18px rgba(250,204,21,0.75);transform:translateY(-4px);' : `border:1.5px solid ${isCrush ? '#facc15' : cardDef.set === 'neubabylon' ? '#38bdf8' : '#ef4444'};`;
    const w = compact ? '104px' : '136px';

    return `
      <div ${attrs} style="position:relative;width:${w};min-width:${w};border-radius:10px;overflow:hidden;cursor:pointer;transition:transform 0.12s;background:${isCrush ? '#141418' : cardDef.set === 'neubabylon' ? '#131d33' : '#2c0b10'};${selStyle}${dimStyle}" title="${esc(cardDef.name)} — ${esc(cardDef.text)}">
        <div style="position:relative;width:100%;aspect-ratio:${isBase ? '2/2.85' : '423/692'};overflow:hidden;background:#090910;">
          <img src="${esc(cardDef.image)}" alt="${esc(cardDef.name)}" style="width:100%;height:100%;object-fit:cover;display:block;" loading="lazy" />
          <!-- Crisp Top-Left Cost / Dice Badge -->
          <span style="position:absolute;top:4px;left:4px;padding:1px 6px;border-radius:6px;background:${isCrush ? 'rgba(15,23,42,0.92)' : '#eab308'};color:${isCrush ? '#fde047' : '#0b0718'};font-weight:900;font-size:0.74rem;box-shadow:0 2px 6px rgba(0,0,0,0.7);">
            ${isCrush ? `🎲${cardDef.cost}` : cardDef.cost}
          </span>
          <!-- Set Pill -->
          <span style="position:absolute;top:4px;right:4px;padding:1px 5px;border-radius:5px;background:rgba(0,0,0,0.78);color:${cardDef.set === 'neubabylon' ? '#7dd3fc' : '#fca5a5'};font-size:0.55rem;font-weight:800;">
            ${cardDef.set === 'neubabylon' ? 'NB' : 'CC'}
          </span>
          <!-- Red Damage Die Badge on Injured Field Creatures! -->
          ${inst && inst.damage > 0 ? `
            <span style="position:absolute;bottom:4px;left:4px;padding:2px 6px;border-radius:7px;background:#dc2626;color:#fff;font-weight:900;font-size:0.72rem;box-shadow:0 0 10px rgba(220,38,38,0.85);">
              🎲-${inst.damage}
            </span>` : ''}
          <!-- Live ATK | HP Badge -->
          ${!isCrush ? `
            <span style="position:absolute;bottom:4px;right:4px;padding:1px 6px;border-radius:6px;background:rgba(0,0,0,0.88);color:#fff;font-weight:900;font-size:0.74rem;border:1px solid rgba(255,255,255,0.28);">
              ${atkNow} | <span style="color:${inst && inst.damage > 0 ? '#fca5a5' : '#86efac'};">${hpRem}</span>
            </span>` : `
            <span style="position:absolute;bottom:4px;right:4px;padding:1px 6px;border-radius:6px;background:rgba(0,0,0,0.88);color:#fde047;font-weight:900;font-size:0.74rem;">C</span>`}
        </div>
        <div style="padding:4px 6px;">
          <div style="font-weight:900;font-size:0.68rem;color:#fff7fb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(cardDef.name)}</div>
          <div style="font-size:0.58rem;color:#cbd5e1;line-height:1.2;display:-webkit-box;-webkit-line-clamp:${compact ? 2 : 3};-webkit-box-orient:vertical;overflow:hidden;">
            ${esc(cardDef.text || (isCrush ? 'Crush-Karte' : 'Kreatur'))}
          </div>
          ${badge ? `<div style="margin-top:2px;font-size:0.58rem;color:#fde047;font-weight:900;">${badge}</div>` : ''}
        </div>
      </div>`;
  }

  // =========================================================================
  // SCREEN 1: MAIN LOBBY (STORY / ARENA DRAFT / LIGA / GEPLÄNKEL / EDITOR)
  // =========================================================================
  function renderLobby() {
    const decks = getAllDecks();
    const curDeck = getActiveDeck();
    const topPersonal = typeof opts.getTopComboMmrs === 'function' ? opts.getTopComboMmrs(3) : [];
    const topGlobal = typeof opts.getGlobalTopComboMmrs === 'function' ? opts.getGlobalTopComboMmrs(3) : [];
    const fallbackCombos = [
      { comboKey: 'story_1v1_all', comboLabel: '📖 Story Roguelike 1v1', mmr: 1000 },
      { comboKey: 'arena_2v2_all', comboLabel: '🏟️ Arena Draft 2v2', mmr: 1000 },
      { comboKey: 'liga_1v1_neubabylon', comboLabel: '🏙️ Neu-Babylon Liga 1v1', mmr: 1000 }
    ];

    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1220px;width:96vw;gap:12px;padding:16px 18px;background:radial-gradient(circle at top,#2b0d14 0%,#12080d 62%,#070508 100%);border:2px solid rgba(239,68,68,0.65);">
        <div class="between" style="gap:10px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-crimson">🎲💀 CREATURE CRUSH DCG · OFFICIAL 177 CARDS</span>
              <span class="tag tag-gold">Grundspiel (100) + Expansion 1: Neu-Babylon (77)</span>
              <span class="tag tag-emerald">🏅 ${teamMmr} vs ${enemyMmr} MMR</span>
            </div>
            <h2 style="margin:4px 0 2px;font-size:1.4rem;color:#fff7fb;">Creature Crush — Dice-Card-Game</h2>
            <p class="muted" style="margin:0;font-size:0.78rem;">
              Offizielle Schlachtplan-Regeln: <strong>Exakte Startwürfel-Summen</strong>, <strong>A/B/C-Zonen</strong>, <strong>Falle / Hölle / Munter / Nachtragend</strong>, <strong>Deck-Editor</strong>, <strong>7-aus-4 Arena-Draft</strong> &amp; <strong>Story-Roguelike</strong> in 1v1 &amp; 2v2!
            </p>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${renderGameAudioToggleButtonsHtml({ size: 'sm' })}
            <button type="button" class="btn btn-primary btn-sm" data-cc-open-editor>🛠️ Deck Editor (177 Karten)</button>
            <button type="button" class="btn btn-ghost btn-sm" data-cc-exit>✕ Exit</button>
          </div>
        </div>

        <!-- Mode & Team Toggle Bar -->
        <div class="between" style="gap:8px;flex-wrap:wrap;padding:10px 12px;border-radius:12px;background:rgba(18,10,16,0.85);border:1px solid rgba(239,68,68,0.35);">
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn ${teamMode === '1v1' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-cc-team="1v1">⚔️ 1on1 Duell</button>
            <button type="button" class="btn ${teamMode === '2v2' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-cc-team="2v2">⚔️⚔️ 2on2 Team-Schlacht</button>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn ${format === 'story' ? 'btn-primary' : 'btn-ghost'} btn-sm" data-cc-fmt="story">📖 Story Roguelike (4 Akte)</button>
            <button type="button" class="btn ${format === 'arena' ? 'btn-primary' : 'btn-ghost'} btn-sm" data-cc-fmt="arena">🏟️ Arena Draft (7→4)</button>
            <button type="button" class="btn ${format === 'liga' ? 'btn-primary' : 'btn-ghost'} btn-sm" data-cc-fmt="liga">🏆 Liga (Eigenes Deck)</button>
            <button type="button" class="btn ${format === 'geplaenkel' ? 'btn-primary' : 'btn-ghost'} btn-sm" data-cc-fmt="geplaenkel">🎲 Geplänkel (Zufall)</button>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn ${setPool === 'all' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cc-set="all">🌐 Alle (177)</button>
            <button type="button" class="btn ${setPool === 'base' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cc-set="base">🔥 Grundspiel (100)</button>
            <button type="button" class="btn ${setPool === 'neubabylon' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cc-set="neubabylon">🏙️ Neu-Babylon (77)</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:12px;align-items:start;">
          <div class="stack" style="gap:10px;">
            <!-- Deck Selection Strip (for Liga & Story Roguelike!) -->
            <div class="mini-card stack" style="gap:8px;padding:10px 12px;border-color:rgba(250,204,21,0.4);">
              <div class="between">
                <strong style="font-size:0.86rem;color:#fde047;">Dein 20-Karten Singleton-Lager (Jede Karte max. 1×)</strong>
                <button type="button" class="btn btn-ghost btn-xs" data-cc-open-editor>🛠️ Bearbeiten / Neu erstellen</button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:7px;">
                ${decks.map((d) => `
                  <button type="button" class="mini-card stack" data-cc-pick-deck="${esc(d.id)}" style="text-align:left;padding:8px 10px;gap:3px;cursor:pointer;border-color:${curDeck.id === d.id ? '#facc15' : 'rgba(255,255,255,0.14)'};background:${curDeck.id === d.id ? 'rgba(250,204,21,0.16)' : 'rgba(20,12,18,0.82)'};">
                    <strong style="font-size:0.8rem;color:#fff7fb;">${esc(d.name)}</strong>
                    <div class="dim" style="font-size:0.65rem;line-height:1.25;">${esc(d.desc || `${d.cards.length} Singleton-Karten`)}</div>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Featured Card Showcase (Real Official Card Art Preview!) -->
            <div class="mini-card stack" style="gap:7px;padding:10px 12px;border-color:rgba(239,68,68,0.35);">
              <strong style="font-size:0.8rem;color:#fca5a5;">Vorschau aus deinem Lager &amp; Neu-Babylon (Klick für Vollbild!):</strong>
              <div class="row" style="gap:8px;overflow-x:auto;padding-bottom:4px;">
                ${curDeck.cards.slice(0, 7).map((cid) => renderVisualCard(getCcCardById(cid), { compact: true, attrs: `data-cc-inspect="${esc(cid)}"` })).join('')}
              </div>
            </div>

            <!-- Launch CTA -->
            <div class="mini-card between" style="gap:10px;flex-wrap:wrap;padding:12px 14px;border-color:rgba(74,222,128,0.55);background:linear-gradient(90deg,rgba(220,38,38,0.22),rgba(250,204,21,0.16));">
              <div style="font-size:0.76rem;color:#f1f5f9;">
                <strong>Gewählt:</strong> ${teamMode.toUpperCase()} ·
                ${format === 'story' ? '📖 4-Akt Story Roguelike mit Würfel-Relikten' : format === 'arena' ? '🏟️ Offizieller 7→4 Arena-Draft (5 Runden)' : format === 'liga' ? `🏆 Liga mit "${esc(curDeck.name)}"` : '🎲 Geplänkel Zufalls-Lager'}
              </div>
              <button type="button" class="btn btn-gold" data-cc-launch style="font-weight:900;font-size:0.96rem;padding:10px 24px;box-shadow:0 0 22px rgba(250,204,21,0.45);">
                🎲 SCHLACHT STARTEN!
              </button>
            </div>
          </div>

          <div>
            ${renderTopComboMmrSidebarHtml({
              combos: topPersonal,
              globalCombos: topGlobal,
              fallbackCombos,
              activeComboKey: `${format}_${teamMode}_${setPool}`,
              dataAttr: 'data-cc-top-combo',
              title: '🏆 Top 3 Crush MMR',
              subtitle: 'Klick für Schnellstart!'
            })}
          </div>
        </div>
        ${renderInspectModalOverlay()}
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 2: FULL VISUAL 177-CARD DECK EDITOR (20 SINGLETON CARDS!)
  // =========================================================================
  function renderDeckEditor() {
    const ed = editorState;
    const inDeckSet = new Set(ed.cards);
    const q = (ed.search || '').trim().toLowerCase();

    const filtered = CC_CARDS.filter((c) => {
      if (ed.filterSet !== 'all' && c.set !== ed.filterSet) return false;
      if (ed.filterType !== 'all' && c.type !== ed.filterType) return false;
      if (ed.filterCost === '1-5' && (c.type !== 'creature' || Number(c.cost) > 5)) return false;
      if (ed.filterCost === '6-10' && (c.type !== 'creature' || Number(c.cost) < 6 || Number(c.cost) > 10)) return false;
      if (ed.filterCost === '11+' && (c.type !== 'creature' || Number(c.cost) < 11)) return false;
      if (ed.filterKw !== 'all' && !c.keywords.includes(ed.filterKw)) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.text.toLowerCase().includes(q)) return false;
      return true;
    });

    const cLow = ed.cards.filter((id) => { const c = getCcCardById(id); return c.type === 'creature' && Number(c.cost) <= 6; }).length;
    const cMid = ed.cards.filter((id) => { const c = getCcCardById(id); return c.type === 'creature' && Number(c.cost) >= 7 && Number(c.cost) <= 12; }).length;
    const cHi = ed.cards.filter((id) => { const c = getCcCardById(id); return c.type === 'creature' && Number(c.cost) >= 13; }).length;
    const cCr = ed.cards.filter((id) => getCcCardById(id).type === 'crush').length;
    const valid20 = ed.cards.length === 20;

    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1280px;width:98vw;gap:10px;padding:14px 16px;background:#0d0810;border:2px solid rgba(250,204,21,0.6);">
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:1.1rem;color:#fde047;">🛠️ Creature Crush Deck Editor</strong>
            <input id="cc-ed-name" class="input-field" value="${esc(ed.name)}" style="width:220px;padding:4px 8px;font-size:0.82rem;" placeholder="Deck-Name..." />
            <span class="tag ${valid20 ? 'tag-emerald' : 'tag-crimson'}" style="font-weight:900;">${ed.cards.length} / 20 Singleton</span>
            <span class="tag tag-gold">1–6: ${cLow} · 7–12: ${cMid} · 13+: ${cHi} · Crush: ${cCr}</span>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-xs" data-cc-ed-autofill>🎲 Auto-Fill 20</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cc-ed-clear>🗑️ Leeren</button>
            <button type="button" class="btn btn-emerald btn-sm" data-cc-ed-save ${valid20 ? '' : 'disabled'}>💾 Speichern</button>
            <button type="button" class="btn btn-gold btn-sm" data-cc-ed-play ${valid20 ? '' : 'disabled'}>⚔️ Speichern &amp; Spielen!</button>
            <button type="button" class="btn btn-ghost btn-sm" data-cc-back-lobby>← Lobby</button>
          </div>
        </div>

        <!-- Filters Bar -->
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <input id="cc-ed-search" class="input-field" value="${esc(ed.search)}" placeholder="🔍 Name oder Effekt suchen (z.B. Kaiser, Babylon, Startwürfel, Munter)..." style="flex:1;min-width:210px;padding:5px 9px;font-size:0.78rem;" />
          <button type="button" class="btn ${ed.filterSet === 'all' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cc-edf="set:all">Alle (177)</button>
          <button type="button" class="btn ${ed.filterSet === 'base' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cc-edf="set:base">Grundspiel (100)</button>
          <button type="button" class="btn ${ed.filterSet === 'neubabylon' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cc-edf="set:neubabylon">Neu-Babylon (77)</button>
          <button type="button" class="btn ${ed.filterType === 'creature' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cc-edf="type:${ed.filterType === 'creature' ? 'all' : 'creature'}">👹 Creatures</button>
          <button type="button" class="btn ${ed.filterType === 'crush' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cc-edf="type:${ed.filterType === 'crush' ? 'all' : 'crush'}">🃏 Crushes</button>
          <button type="button" class="btn ${ed.filterCost === '1-5' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cc-edf="cost:${ed.filterCost === '1-5' ? 'all' : '1-5'}">1–5</button>
          <button type="button" class="btn ${ed.filterCost === '6-10' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cc-edf="cost:${ed.filterCost === '6-10' ? 'all' : '6-10'}">6–10</button>
          <button type="button" class="btn ${ed.filterCost === '11+' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cc-edf="cost:${ed.filterCost === '11+' ? 'all' : '11+'}">11–18</button>
          ${['munter', 'nachtragend', 'falle', 'hoelle', 'aktion'].map((kw) => `
            <button type="button" class="btn ${ed.filterKw === kw ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cc-edf="kw:${ed.filterKw === kw ? 'all' : kw}">${kw}</button>
          `).join('')}
        </div>

        <!-- Two-Column Editor: Card Catalog (Left) + Current 20-Card Lager List (Right) -->
        <div style="display:grid;grid-template-columns:minmax(0,1fr) 265px;gap:10px;align-items:start;">
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:8px;max-height:62vh;overflow-y:auto;padding:4px;">
            ${filtered.map((c) => {
              const added = inDeckSet.has(c.id);
              return renderVisualCard(c, {
                selected: added,
                playable: true,
                attrs: `data-cc-ed-toggle="${esc(c.id)}"`,
                badge: added ? '✅ IM LAGER (Klick: Entfernen)' : '+ Ins Lager'
              });
            }).join('')}
          </div>

          <div class="mini-card stack" style="gap:5px;padding:9px;max-height:62vh;overflow-y:auto;border-color:rgba(250,204,21,0.45);">
            <strong style="font-size:0.8rem;color:#fde047;">Aktuelles Lager (${ed.cards.length}/20)</strong>
            ${ed.cards.map((cid) => {
              const c = getCcCardById(cid);
              return `
                <div class="between" style="font-size:0.72rem;padding:4px 6px;border-radius:7px;background:rgba(255,255,255,0.06);gap:4px;">
                  <span style="cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" data-cc-inspect="${esc(cid)}">
                    <strong>${c.type === 'crush' ? `🎲${c.cost}` : c.cost}</strong> ${esc(c.name)}
                  </span>
                  <button type="button" class="btn btn-ghost btn-xs" data-cc-ed-toggle="${esc(cid)}" style="padding:1px 5px;font-size:0.64rem;">✕</button>
                </div>`;
            }).join('')}
          </div>
        </div>
        ${renderInspectModalOverlay()}
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 3: OFFICIAL ARENA DRAFT (7 DRAW -> PICK 4 × 5 ROUNDS = 20 CARDS!)
  // =========================================================================
  function renderArenaDraft() {
    const dr = draftState;
    const need = 4 - dr.pickedThisRound.length;
    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1180px;width:96vw;gap:12px;padding:16px 18px;background:radial-gradient(circle at top,#28101c,#0b070e);border:2px solid #facc15;">
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-gold">🏟️ OFFIZIELLER ARENA-DRAFT (${dr.is2v2 ? '2v2 TEAM' : '1v1 DUELL'})</span>
            <h2 style="margin:4px 0 2px;color:#fff7fb;">Runde ${dr.round} / ${dr.maxRounds} — Wähle 4 von 7 Karten für dein Lager!</h2>
            <p class="muted" style="margin:0;font-size:0.78rem;">Die 3 nicht gewählten Karten kommen unter den Stapel. Noch <strong>${need}</strong> Auswahl(en) offen · Lager: <strong>${dr.deckIds.length + dr.pickedThisRound.length}/20</strong></p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-cc-back-lobby>← Abbrechen</button>
        </div>

        <div class="row" style="gap:10px;flex-wrap:wrap;justify-content:center;">
          ${dr.offered.map((cid) => {
            const c = getCcCardById(cid);
            const picked = dr.pickedThisRound.includes(cid);
            return renderVisualCard(c, {
              selected: picked,
              playable: true,
              attrs: `data-cc-draft-pick="${esc(cid)}"`,
              badge: picked ? '✅ GEWÄHLT!' : '+ Auswählen'
            });
          }).join('')}
        </div>

        <div class="between">
          <span class="dim" style="font-size:0.74rem;">Tipp: Achte auf gute Kosten 1–6 (einzelne Würfel) UND 7–14 (Summen aus 2–3 Würfeln) + 3–5 Crush-Karten!</span>
          <button type="button" class="btn btn-gold" data-cc-draft-confirm ${dr.pickedThisRound.length === 4 ? '' : 'disabled'} style="font-weight:900;padding:9px 22px;">
            ${dr.round >= dr.maxRounds ? '⚔️ 20-Karten Draft abschließen & Kämpfen!' : `✅ 4 Karten bestätigen → Runde ${dr.round + 1}/5`}
          </button>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 4: STORY ROGUELIKE REWARD (BETWEEN ACTS!)
  // =========================================================================
  function renderStoryReward() {
    const rw = storyRun.rewardDraft;
    const nextAct = CC_STORY_ACTS[Math.min(storyRun.actIdx + 1, CC_STORY_ACTS.length - 1)];
    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1100px;width:96vw;gap:12px;padding:16px 18px;background:radial-gradient(circle at top,#2a121b,#0a070d);border:2px solid #facc15;">
        <div class="between">
          <div>
            <span class="tag tag-gold">🏆 AKT ${storyRun.actIdx + 1} GESCHAFFT!</span>
            <h2 style="margin:4px 0 2px;color:#fef3c7;">Schmiede dein 20-Karten Lager für ${nextAct.icon} ${esc(nextAct.title)}</h2>
            <p class="muted" style="margin:0;font-size:0.78rem;">${esc(nextAct.story)}</p>
          </div>
          <span class="tag tag-emerald">Aktive Relikte: ${storyRun.relics.map((r) => `${r.icon} ${r.name}`).join(' · ')}</span>
        </div>

        ${rw.relicOffered ? `
          <div class="mini-card between" style="padding:10px 14px;border-color:rgba(250,204,21,0.55);">
            <div>
              <strong style="color:#fde047;">${rw.relicOffered.icon} Neues Würfel-Relikt: ${esc(rw.relicOffered.name)}</strong>
              <div class="dim" style="font-size:0.74rem;">${esc(rw.relicOffered.desc)}</div>
            </div>
            <button type="button" class="btn ${rw.relicTaken ? 'btn-ghost' : 'btn-gold'} btn-sm" data-cc-rw-relic ${rw.relicTaken ? 'disabled' : ''}>
              ${rw.relicTaken ? '✅ Ausgerüstet' : '✨ Relikt anlegen!'}
            </button>
          </div>
        ` : ''}

        <div class="mini-card stack" style="gap:8px;padding:12px;border-color:rgba(56,189,248,0.45);">
          <strong style="color:#7dd3fc;">Wähle bis zu 2 neue Karten (ersetzt automatisch eine schwache Karte im 20er Lager — ${rw.swappedCount}/2):</strong>
          <div class="row" style="gap:9px;flex-wrap:wrap;justify-content:center;">
            ${rw.candidates.map((cid) => renderVisualCard(getCcCardById(cid), {
              playable: rw.swappedCount < 2,
              attrs: `data-cc-rw-add="${esc(cid)}"`,
              badge: '+ Ins Lager tauschen'
            })).join('')}
          </div>
        </div>

        <div class="between">
          <button type="button" class="btn btn-ghost btn-sm" data-cc-back-lobby>← Run abbrechen</button>
          <button type="button" class="btn btn-gold" data-cc-story-next style="font-weight:900;padding:10px 24px;">
            ⚔️ Weiter zu ${nextAct.icon} ${esc(nextAct.title)} →
          </button>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // SCREEN 5: LIVE CREATURE CRUSH 3-ZONE BATTLEFIELD (1v1 & 2v2!)
  // =========================================================================
  function renderBattle() {
    const m = match;
    const pLeft = countRemainingCards(m.player);
    const eLeft = countRemainingCards(m.enemy);
    const sums = [...getAllReachableSums(m.dice)].sort((a, b) => a - b);
    const availDiceCount = m.dice.filter((d) => !d.burned).length;
    const isKampf = m.phase === 'kampf';
    const isTaktik = m.phase === 'taktik';

    const sortHand = (arr) => [...arr].sort((a, b) => {
      const aOk = a.def.type === 'creature' ? (Boolean(findBestDiceIndicesForCost(m.dice, a.def.cost, m.selectedDice)) && getLegalSummonSlots(m, 'player', a).length > 0) : (m.player.cZone.some((s) => !s) && Boolean(findDiceIndicesForCount(m.dice, a.def.cost, m.selectedDice)));
      const bOk = b.def.type === 'creature' ? (Boolean(findBestDiceIndicesForCost(m.dice, b.def.cost, m.selectedDice)) && getLegalSummonSlots(m, 'player', b).length > 0) : (m.player.cZone.some((s) => !s) && Boolean(findDiceIndicesForCount(m.dice, b.def.cost, m.selectedDice)));
      if (aOk !== bOk) return bOk ? 1 : -1;
      const ac = a.def.type === 'crush' ? 0 : Number(a.def.cost);
      const bc = b.def.type === 'crush' ? 0 : Number(b.def.cost);
      return bc - ac;
    });

    const p1Sorted = sortHand(m.player.hand);
    const p2Sorted = m.is2v2 ? sortHand(m.player.hand2) : [];

    // Highlight legal drop/attack/move targets
    let legalSummonMap = new Set();
    let legalCrushC = false;
    if (selHand && isKampf) {
      const srcHand = selHand.owner === 'p2' ? m.player.hand2 : m.player.hand;
      const hc = srcHand.find((c) => c.uid === selHand.uid);
      if (hc?.def.type === 'creature') {
        getLegalSummonSlots(m, 'player', hc).forEach((s) => legalSummonMap.add(`${s.zone}:${s.idx}`));
      } else if (hc?.def.type === 'crush') {
        legalCrushC = true;
      }
    }

    let attackTargets = [];
    if (selAttacker && isKampf) {
      attackTargets = getLegalAttackTargets(m, 'player', selAttacker.zone, selAttacker.idx);
    }
    const canDirectNow = attackTargets.some((t) => t.kind === 'direct');
    const atkTargetSet = new Set(attackTargets.filter((t) => t.kind === 'creature').map((t) => `${t.zone}:${t.idx}`));

    const renderFieldSlot = (side, zoneKey, idx) => {
      const inst = m[side][zoneKey][idx];
      const zoneLbl = zoneKey === 'aZone' ? `A${idx + 1}` : zoneKey === 'bZone' ? `B${idx + 1}` : `C${idx + 1}`;
      const isPlayer = side === 'player';

      if (zoneKey === 'cZone') {
        if (!inst) {
          const dropC = isPlayer && legalCrushC;
          return `
            <div ${dropC ? `data-cc-set-c="${idx}"` : ''} style="width:104px;min-height:110px;border-radius:10px;border:2px dashed ${dropC ? '#facc15' : 'rgba(255,255,255,0.16)'};background:${dropC ? 'rgba(250,204,21,0.14)' : 'rgba(15,10,18,0.45)'};display:flex;align-items:center;justify-content:center;font-size:0.68rem;color:${dropC ? '#fde047' : '#64748b'};cursor:${dropC ? 'pointer' : 'default'};text-align:center;padding:4px;">
              ${dropC ? `🃏 Setze Crush → ${zoneLbl}` : `${zoneLbl} (Crush)`}
            </div>`;
        }
        if (isPlayer) {
          return renderVisualCard(inst.def, {
            compact: true,
            playable: isKampf,
            attrs: `data-cc-flip-c="${idx}"`,
            badge: isKampf ? '💥 Klick: FLIPP!' : 'Verdeckt (C)'
          });
        }
        return renderVisualCard(inst.def, { compact: true, faceDown: true, badge: `🃏 ${zoneLbl} Verdeckt` });
      }

      // A-Zone or B-Zone Creature Slot
      if (!inst) {
        const isSummonTgt = isPlayer && legalSummonMap.has(`${zoneKey}:${idx}`);
        const isMoveTgt = isPlayer && isTaktik && Boolean(selMover);
        return `
          <div ${isSummonTgt ? `data-cc-summon-slot="${zoneKey}:${idx}"` : isMoveTgt ? `data-cc-move-to="${zoneKey}:${idx}"` : ''} style="width:108px;min-height:142px;border-radius:10px;border:2px dashed ${isSummonTgt || isMoveTgt ? '#4ade80' : 'rgba(255,255,255,0.16)'};background:${isSummonTgt || isMoveTgt ? 'rgba(34,197,94,0.16)' : 'rgba(15,10,18,0.42)'};display:flex;align-items:center;justify-content:center;font-size:0.7rem;color:${isSummonTgt || isMoveTgt ? '#86efac' : '#64748b'};cursor:${isSummonTgt || isMoveTgt ? 'pointer' : 'default'};text-align:center;padding:6px;">
            ${isSummonTgt ? `⚡ Beschwören → ${zoneLbl}` : isMoveTgt ? `🏃 Verschieben → ${zoneLbl}` : `${zoneLbl}`}
          </div>`;
      }

      if (isPlayer) {
        const atkReady = isKampf && canCreatureAttack(m, 'player', inst);
        const moveReady = isTaktik && (!inst.actedThisTurn || hasKeyword(inst, 'munter')) && (availDiceCount >= 1 || (hasRelic(m, 'babylon_dice') && !m.freeMoveUsedThisTurn));
        const isSel = (selAttacker && selAttacker.zone === zoneKey && selAttacker.idx === idx) || (selMover && selMover.zone === zoneKey && selMover.idx === idx);
        const isSwapTgt = isTaktik && selMover && !(selMover.zone === zoneKey && selMover.idx === idx) && availDiceCount >= 2;
        const badge = isSel
          ? (isKampf ? '⚔️ WÄHLE ZIEL!' : '🏃 WÄHLE FELD!')
          : atkReady
          ? `⚔️ Angriff (${getEffectiveAttackCost(m, 'player', inst)})`
          : isSwapTgt
          ? '🔄 Tauschen (2🎲)'
          : moveReady
          ? '🏃 Bewegen (1🎲)'
          : inst.actedThisTurn
          ? '✓ Gehandelt'
          : '';
        return renderVisualCard(inst.def, {
          compact: true,
          playable: atkReady || moveReady || isSwapTgt || isSel,
          selected: isSel,
          inst,
          side: 'player',
          attrs: isSwapTgt ? `data-cc-move-to="${zoneKey}:${idx}"` : `data-cc-field-own="${zoneKey}:${idx}"`,
          badge
        });
      }

      // Enemy Creature Slot
      const isValidTarget = atkTargetSet.has(`${zoneKey}:${idx}`);
      return renderVisualCard(inst.def, {
        compact: true,
        playable: true,
        selected: isValidTarget,
        inst,
        side: 'enemy',
        attrs: isValidTarget ? `data-cc-attack-foe="${zoneKey}:${idx}"` : `data-cc-inspect="${esc(inst.def.id)}"`,
        badge: isValidTarget ? '🎯 ANGREIFEN!' : hasKeyword(inst, 'nachtragend') ? '🩸 Nachtragend' : ''
      });
    };

    root.innerHTML = `
      <div class="modal-card stack" style="max-width:1280px;width:98vw;gap:8px;padding:12px 14px;background:radial-gradient(circle at center,#240d13 0%,#10070c 68%,#060407 100%);border:2px solid rgba(239,68,68,0.65);">
        <!-- Top Status Bar (Non-Fixed!) -->
        <div class="between" style="gap:6px;flex-wrap:wrap;font-size:0.76rem;">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-crimson">💀 ${esc(m.enemyName)} · Übrig: <strong>${eLeft}</strong> (Lager ${m.enemy.lager.length} · Hand ${m.enemy.hand.length} · Hölle ${m.enemy.hell.length})</span>
            <button type="button" class="btn btn-ghost btn-xs" data-cc-show-hell="enemy">🔥 Gegner-Hölle (${m.enemy.hell.length})</button>
            <span class="tag tag-emerald">💙 Dein Team · Übrig: <strong>${pLeft}</strong> (Lager ${m.player.lager.length + m.player.lager2.length} · Hölle ${m.player.hell.length})</span>
            <button type="button" class="btn btn-ghost btn-xs" data-cc-show-hell="player">🔥 Deine Hölle (${m.player.hell.length})</button>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-gold">Runde ${m.turn} · ${isKampf ? '⚔️ KAMPFPHASE' : '🏃 TAKTIKPHASE'}</span>
            ${renderGameAudioToggleButtonsHtml({ size: 'xs' })}
            <button type="button" class="btn btn-ghost btn-xs" data-cc-back-lobby>🏛️ Menü</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cc-exit>✕</button>
          </div>
        </div>

        <!-- DIRECT ATTACK BANNER (Appears brightly whenever your selected A-Zone Creature can strike the opponent directly!) -->
        ${canDirectNow ? `
          <button type="button" class="btn btn-gold" data-cc-attack-direct style="width:100%;font-weight:900;font-size:0.95rem;padding:9px;background:linear-gradient(90deg,#dc2626,#f59e0b);color:#fff;box-shadow:0 0 24px rgba(245,158,11,0.6);">
            🔥 DIREKTER ANGRIFF AUF ${esc(m.enemyName.toUpperCase())}! (Zerstört oberste Lager-/Handkarte → Hölle!)
          </button>
        ` : ''}

        <!-- ENEMY SPIELFELD (C-Zone -> B-Zone -> A-Zone facing player!) -->
        <div class="mini-card stack" style="gap:6px;padding:8px 10px;border-color:rgba(239,68,68,0.4);background:rgba(30,8,14,0.55);">
          <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
            ${Array.from({ length: m.slots }, (_, i) => renderFieldSlot('enemy', 'cZone', i)).join('')}
          </div>
          <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
            ${Array.from({ length: m.slots }, (_, i) => renderFieldSlot('enemy', 'bZone', i)).join('')}
          </div>
          <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
            ${Array.from({ length: m.slots }, (_, i) => renderFieldSlot('enemy', 'aZone', i)).join('')}
          </div>
        </div>

        <!-- CENTER DICE TRAY (WHITE STARTWÜRFEL + REACHABLE EXACT SUMS + PHASE CONTROLS!) -->
        <div class="mini-card between" style="gap:10px;flex-wrap:wrap;padding:9px 12px;border:2px solid rgba(250,204,21,0.55);background:linear-gradient(90deg,rgba(30,18,46,0.92),rgba(16,12,24,0.95));">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:0.8rem;color:#fde047;">🎲 Startwürfel:</strong>
            ${m.dice.map((d, di) => {
              const isSel = m.selectedDice.includes(di);
              return `
                <button type="button" data-cc-die="${di}" ${d.burned ? 'disabled' : ''} style="width:44px;height:44px;border-radius:10px;border:2px solid ${d.burned ? '#334155' : isSel ? '#facc15' : '#e2e8f0'};background:${d.burned ? 'rgba(30,41,59,0.5)' : isSel ? '#fef08a' : '#ffffff'};color:${d.burned ? '#475569' : '#0b0718'};font-size:1.55rem;font-weight:900;cursor:${d.burned ? 'not-allowed' : 'pointer'};opacity:${d.burned ? 0.32 : 1};box-shadow:${d.burned ? 'none' : '0 3px 10px rgba(0,0,0,0.45)'};" title="${d.burned ? 'Verbrannt' : `Augenzahl ${d.val} — Klick zum Vorauswählen`}">
                  ${DIE_FACES[d.val] || d.val}
                </button>`;
            }).join('')}
            <span class="dim" style="font-size:0.7rem;">
              ${sums.length ? `Exakte Summen: <strong style="color:#86efac;">${sums.join(', ')}</strong>` : 'Alle Würfel verbrannt'}
            </span>
            ${hasRelic(m, 'loaded_six') && !m.relicUsedThisTurn && availDiceCount > 0 ? `
              <button type="button" class="btn btn-primary btn-xs" data-cc-relic-six>🎲 Gezinkte 6!</button>
            ` : ''}
          </div>

          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <label style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:#cbd5e1;cursor:pointer;">
              <input type="checkbox" id="cc-auto-end" ${autoEnd ? 'checked' : ''} /> Auto-Ende
            </label>
            ${isKampf ? `<button type="button" class="btn btn-primary btn-sm" data-cc-to-taktik>🏃 Taktikphase</button>` : ''}
            <button type="button" class="btn btn-gold btn-sm" data-cc-end-turn style="font-weight:900;">⏭️ Zug beenden</button>
          </div>
        </div>

        <!-- PLAYER SPIELFELD (A-Zone Front -> B-Zone Back -> C-Zone Crush!) -->
        <div class="mini-card stack" style="gap:6px;padding:8px 10px;border-color:rgba(74,222,128,0.42);background:rgba(10,26,20,0.45);">
          <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
            ${Array.from({ length: m.slots }, (_, i) => renderFieldSlot('player', 'aZone', i)).join('')}
          </div>
          <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
            ${Array.from({ length: m.slots }, (_, i) => renderFieldSlot('player', 'bZone', i)).join('')}
          </div>
          <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
            ${Array.from({ length: m.slots }, (_, i) => renderFieldSlot('player', 'cZone', i)).join('')}
          </div>
        </div>

        <!-- Live Combat Log Strip + Controller Hints -->
        <div class="between" style="gap:8px;flex-wrap:wrap;font-size:0.72rem;color:#fde68a;padding:4px 8px;border-radius:8px;background:rgba(0,0,0,0.45);">
          <span>📜 ${esc(m.log[0] || '')} ${m.log[1] ? `<span class="dim"> · ${esc(m.log[1])}</span>` : ''}</span>
          <span class="dim" style="font-size:0.65rem;">🎮 Stick/D-Pad: Wählen · [A] Spielen/Angreifen · [X] Karte zoomen · [B] Abbrechen · [RB] Taktik · [Y] Zug beenden · Regel: A-Reihe → nur B-Reihe / Direkt!</span>
        </div>

        <!-- PLAYER HAND (+ PARTNER HAND SIDE-BY-SIDE IN 2v2!) -->
        <div style="display:grid;grid-template-columns:${m.is2v2 ? '1fr 1fr' : '1fr'};gap:10px;">
          <div class="mini-card stack" style="gap:6px;padding:9px 10px;border-color:rgba(56,189,248,0.5);">
            <div class="between" style="font-size:0.74rem;">
              <strong style="color:#7dd3fc;">🃏 ${esc(p1Name)}s Hand (${p1Sorted.length}) · Lager: ${m.player.lager.length}</strong>
              <span class="dim">Klick Karte → Klick B-/A-/C-Zone (Rechtsklick = Großansicht)</span>
            </div>
            <div class="row" style="gap:7px;overflow-x:auto;padding-bottom:4px;">
              ${p1Sorted.length
                ? p1Sorted.map((c) => {
                    const ok = isKampf && (c.def.type === 'creature'
                      ? (getLegalSummonSlots(m, 'player', c).length > 0 && Boolean(findBestDiceIndicesForCost(m.dice, c.def.cost, m.selectedDice)))
                      : (m.player.cZone.some((s) => !s) && Boolean(findDiceIndicesForCount(m.dice, c.def.cost, m.selectedDice))));
                    return renderVisualCard(c.def, {
                      playable: ok,
                      selected: selHand?.uid === c.uid,
                      attrs: `data-cc-hand-card="${esc(c.uid)}:p1"`
                    });
                  }).join('')
                : `<span class="dim" style="font-size:0.74rem;padding:12px;">Keine Handkarten!</span>`}
            </div>
          </div>

          ${m.is2v2 ? `
            <div class="mini-card stack" style="gap:6px;padding:9px 10px;border-color:rgba(244,114,182,0.5);">
              <div class="between" style="font-size:0.74rem;">
                <strong style="color:#f9a8d4;">🤝 ${esc(allyName)}s Hand (${p2Sorted.length}) · Lager: ${m.player.lager2.length}</strong>
                <span class="dim">Klick spielbare Partner-Karte um sie sofort zu spielen!</span>
              </div>
              <div class="row" style="gap:7px;overflow-x:auto;padding-bottom:4px;">
                ${p2Sorted.length
                  ? p2Sorted.map((c) => {
                      const ok = isKampf && (c.def.type === 'creature'
                        ? (getLegalSummonSlots(m, 'player', c).length > 0 && Boolean(findBestDiceIndicesForCost(m.dice, c.def.cost, m.selectedDice)))
                        : (m.player.cZone.some((s) => !s) && Boolean(findDiceIndicesForCount(m.dice, c.def.cost, m.selectedDice))));
                      return renderVisualCard(c.def, {
                        playable: ok,
                        selected: selHand?.uid === c.uid,
                        attrs: `data-cc-hand-card="${esc(c.uid)}:p2"`,
                        badge: ok ? '💡 Partner vorschlagen!' : ''
                      });
                    }).join('')
                  : `<span class="dim" style="font-size:0.74rem;padding:12px;">Partner-Hand leer!</span>`}
              </div>
            </div>
          ` : ''}
        </div>

        ${showHellSide ? `
          <div class="mini-card stack" style="gap:7px;padding:10px;border:2px solid #ef4444;background:rgba(20,6,10,0.96);">
            <div class="between">
              <strong style="color:#fca5a5;">🔥 ${showHellSide === 'enemy' ? `${esc(m.enemyName)}s` : 'Deine'} Hölle (${m[showHellSide].hell.length} Karten)</strong>
              <button type="button" class="btn btn-ghost btn-xs" data-cc-show-hell="">✕ Schließen</button>
            </div>
            <div class="row" style="gap:7px;overflow-x:auto;">
              ${m[showHellSide].hell.map((c) => renderVisualCard(c.def, { compact: true, attrs: `data-cc-inspect="${esc(c.def.id)}"` })).join('') || '<span class="dim">Noch leer.</span>'}
            </div>
          </div>
        ` : ''}
        ${renderInspectModalOverlay()}
      </div>
    `;
  }

  function renderInspectModalOverlay() {
    if (!inspectCardId) return '';
    const c = getCcCardById(inspectCardId);
    return `
      <div data-cc-close-inspect style="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.82);display:flex;align-items:center;justify-content:center;padding:16px;">
        <div class="mini-card stack" style="max-width:340px;padding:14px;gap:8px;border:2px solid #facc15;background:#120a16;" onclick="event.stopPropagation()">
          <img src="${esc(c.image)}" alt="${esc(c.name)}" style="width:100%;border-radius:10px;display:block;" />
          <div class="between">
            <strong style="font-size:1.05rem;color:#fff7fb;">${esc(c.name)}</strong>
            <span class="tag tag-gold">${c.type === 'crush' ? `🎲 ${c.cost} Würfel` : `Kosten ${c.cost} · ${c.atk}|${c.hp}`}</span>
          </div>
          <div style="font-size:0.8rem;color:#e2e8f0;line-height:1.4;">${esc(c.text)}</div>
          <button type="button" class="btn btn-gold btn-sm" data-cc-close-inspect>✕ Schließen</button>
        </div>
      </div>`;
  }

  let gpFocusEl = null;

  function getCcInteractiveEls() {
    if (inspectCardId) {
      return [...root.querySelectorAll('[data-cc-close-inspect]')];
    }
    const sel =
      screen === 'battle'
        ? '[data-cc-attack-direct], [data-cc-attack-foe], [data-cc-summon-slot], [data-cc-set-c], [data-cc-move-to], [data-cc-field-own], [data-cc-flip-c], [data-cc-hand-card], [data-cc-die]:not([disabled]), [data-cc-relic-six], [data-cc-to-taktik], [data-cc-end-turn], [data-cc-show-hell], [data-cc-inspect], [data-cc-back-lobby]'
        : 'button:not([disabled]), [data-cc-ed-toggle], [data-cc-draft-pick], [data-cc-rw-add], [data-cc-inspect], [data-cc-top-combo], [data-cc-pick-deck]';
    return [...root.querySelectorAll(sel)].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 4 && r.height > 4;
    });
  }

  function applyCcGpFocus(el, { scroll = true } = {}) {
    if (gpFocusEl && gpFocusEl !== el) {
      gpFocusEl.style.outline = '';
      gpFocusEl.style.outlineOffset = '';
      gpFocusEl.removeAttribute('data-cc-gp-focus');
    }
    gpFocusEl = el || null;
    if (gpFocusEl) {
      gpFocusEl.setAttribute('data-cc-gp-focus', '1');
      gpFocusEl.style.outline = '3px solid #38bdf8';
      gpFocusEl.style.outlineOffset = '2px';
      if (scroll) {
        try { gpFocusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }); } catch {}
      }
    }
  }

  function pickDefaultCcFocus() {
    if (inspectCardId) return root.querySelector('[data-cc-close-inspect]');
    if (screen === 'battle') {
      if (selAttacker) {
        return root.querySelector('[data-cc-attack-direct]') || root.querySelector('[data-cc-attack-foe]') || root.querySelector('[data-cc-field-own]');
      }
      if (selHand) {
        return root.querySelector('[data-cc-summon-slot]') || root.querySelector('[data-cc-set-c]') || root.querySelector('[data-cc-hand-card]');
      }
      if (selMover) {
        return root.querySelector('[data-cc-move-to]') || root.querySelector('[data-cc-field-own]');
      }
      return (
        root.querySelector('[data-cc-hand-card]') ||
        root.querySelector('[data-cc-field-own]') ||
        root.querySelector('[data-cc-end-turn]')
      );
    }
    if (screen === 'lobby') return root.querySelector('[data-cc-launch]') || getCcInteractiveEls()[0] || null;
    if (screen === 'draft') return root.querySelector('[data-cc-draft-pick]') || root.querySelector('[data-cc-draft-confirm]') || null;
    if (screen === 'story_reward') return root.querySelector('[data-cc-rw-relic]:not([disabled])') || root.querySelector('[data-cc-rw-add]') || root.querySelector('[data-cc-story-next]') || null;
    return getCcInteractiveEls()[0] || null;
  }

  function moveCcGpFocus(dir) {
    const els = getCcInteractiveEls();
    if (!els.length) return;
    if (!gpFocusEl || !root.contains(gpFocusEl)) {
      applyCcGpFocus(pickDefaultCcFocus() || els[0]);
      audio.playClick();
      return;
    }
    const curRect = gpFocusEl.getBoundingClientRect();
    const cx = curRect.left + curRect.width * 0.5;
    const cy = curRect.top + curRect.height * 0.5;
    let best = null;
    let bestScore = Infinity;

    for (const el of els) {
      if (el === gpFocusEl) continue;
      const r = el.getBoundingClientRect();
      const ex = r.left + r.width * 0.5;
      const ey = r.top + r.height * 0.5;
      const dx = ex - cx;
      const dy = ey - cy;
      if (dir === 'RIGHT' && dx <= 8) continue;
      if (dir === 'LEFT' && dx >= -8) continue;
      if (dir === 'DOWN' && dy <= 8) continue;
      if (dir === 'UP' && dy >= -8) continue;
      const primary = dir === 'LEFT' || dir === 'RIGHT' ? Math.abs(dx) : Math.abs(dy);
      const cross = dir === 'LEFT' || dir === 'RIGHT' ? Math.abs(dy) : Math.abs(dx);
      const score = primary + cross * 2.4;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    if (!best) {
      const idx = els.indexOf(gpFocusEl);
      if (dir === 'RIGHT' || dir === 'DOWN') best = els[(idx + 1) % els.length];
      else best = els[(idx - 1 + els.length) % els.length];
    }
    applyCcGpFocus(best);
    audio.playClick();
  }

  function resolveCardIdFromEl(el) {
    if (!el) return null;
    const directId = el.getAttribute('data-cc-inspect') || el.getAttribute('data-cc-ed-toggle') || el.getAttribute('data-cc-draft-pick') || el.getAttribute('data-cc-rw-add');
    if (directId) return directId;
    const hc = el.getAttribute('data-cc-hand-card');
    if (hc && match) {
      const [uid, owner] = hc.split(':');
      const arr = owner === 'p2' ? match.player.hand2 : match.player.hand;
      return arr.find((c) => c.uid === uid)?.def?.id || null;
    }
    const ownF = el.getAttribute('data-cc-field-own');
    if (ownF && match) {
      const [z, idxS] = ownF.split(':');
      return match.player[z]?.[Number(idxS)]?.def?.id || null;
    }
    const foeF = el.getAttribute('data-cc-attack-foe');
    if (foeF && match) {
      const [z, idxS] = foeF.split(':');
      return match.enemy[z]?.[Number(idxS)]?.def?.id || null;
    }
    const flipC = el.getAttribute('data-cc-flip-c');
    if (flipC !== null && match) {
      return match.player.cZone[Number(flipC)]?.def?.id || null;
    }
    return null;
  }

  function render() {
    if (screen === 'lobby') renderLobby();
    else if (screen === 'editor') renderDeckEditor();
    else if (screen === 'draft') renderArenaDraft();
    else if (screen === 'story_reward') renderStoryReward();
    else renderBattle();
    gpFocusEl = null;
    if (gamepad.getCount && gamepad.getCount() > 0) {
      applyCcGpFocus(pickDefaultCcFocus(), { scroll: false });
    }
  }

  // =========================================================================
  // EVENT HANDLERS
  // =========================================================================
  function onInput(e) {
    if (screen !== 'editor' || !editorState) return;
    if (e.target.id === 'cc-ed-name') editorState.name = e.target.value;
    else if (e.target.id === 'cc-ed-search') {
      editorState.search = e.target.value;
      render();
      const el = root.querySelector('#cc-ed-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    }
  }

  function onClick(e) {
    const t = e.target;
    if (t.closest('[data-cc-close-inspect]')) {
      inspectCardId = null;
      render();
      return;
    }
    const insp = t.closest('[data-cc-inspect]');
    if (insp) {
      inspectCardId = insp.getAttribute('data-cc-inspect');
      audio.playClick();
      render();
      return;
    }
    if (t.closest('[data-cc-exit]')) {
      audio.playClick();
      teardown();
      onFinish({ cancelled: true });
      return;
    }
    if (t.closest('[data-cc-back-lobby]')) {
      audio.playClick();
      clearTimers();
      screen = 'lobby';
      render();
      return;
    }

    // Lobby actions
    const tm = t.closest('[data-cc-team]');
    if (tm) { teamMode = tm.getAttribute('data-cc-team'); audio.playClick(); render(); return; }
    const fm = t.closest('[data-cc-fmt]');
    if (fm) { format = fm.getAttribute('data-cc-fmt'); audio.playClick(); render(); return; }
    const st = t.closest('[data-cc-set]');
    if (st) { setPool = st.getAttribute('data-cc-set'); audio.playClick(); render(); return; }
    const dk = t.closest('[data-cc-pick-deck]');
    if (dk) { activeDeckId = dk.getAttribute('data-cc-pick-deck'); audio.playClick(); render(); return; }
    const topBtn = t.closest('[data-cc-top-combo]');
    if (topBtn) {
      const [f0, t0, s0] = (topBtn.getAttribute('data-cc-top-combo') || '').split('_');
      if (f0) format = f0;
      if (t0) teamMode = t0;
      if (s0) setPool = s0;
      audio.playSpark();
      render();
      return;
    }
    if (t.closest('[data-cc-open-editor]')) { audio.playClick(); openDeckEditor(); return; }
    if (t.closest('[data-cc-launch]')) { audio.playSuccess(); launchCurrentMode(); return; }

    // Deck Editor actions
    const edf = t.closest('[data-cc-edf]');
    if (edf && editorState) {
      const [k, v] = edf.getAttribute('data-cc-edf').split(':');
      if (k === 'set') editorState.filterSet = v;
      else if (k === 'type') editorState.filterType = v;
      else if (k === 'cost') editorState.filterCost = v;
      else if (k === 'kw') editorState.filterKw = v;
      audio.playClick();
      render();
      return;
    }
    const edTog = t.closest('[data-cc-ed-toggle]');
    if (edTog && editorState) {
      const cid = edTog.getAttribute('data-cc-ed-toggle');
      const idx = editorState.cards.indexOf(cid);
      if (idx >= 0) {
        editorState.cards.splice(idx, 1);
        audio.playClick();
      } else if (editorState.cards.length < 20) {
        editorState.cards.push(cid);
        audio.playSpark();
      } else {
        audio.playWarning();
      }
      render();
      return;
    }
    if (t.closest('[data-cc-ed-autofill]') && editorState) {
      const fill = buildRandomSingletonDeck(editorState.filterSet, 20);
      for (const cid of fill) {
        if (editorState.cards.length >= 20) break;
        if (!editorState.cards.includes(cid)) editorState.cards.push(cid);
      }
      audio.playSpark();
      render();
      return;
    }
    if (t.closest('[data-cc-ed-clear]') && editorState) {
      editorState.cards = [];
      audio.playClick();
      render();
      return;
    }
    if ((t.closest('[data-cc-ed-save]') || t.closest('[data-cc-ed-play]')) && editorState && editorState.cards.length === 20) {
      const playNow = Boolean(t.closest('[data-cc-ed-play]'));
      const saved = {
        id: editorState.deckId,
        name: (editorState.name || 'Mein Deck').trim(),
        set: 'all',
        desc: `Eigenes 20-Karten Singleton-Deck`,
        cards: [...editorState.cards]
      };
      saveCustomCcDeck(saved);
      activeDeckId = saved.id;
      format = 'liga';
      audio.playSuccess();
      if (playNow) launchCurrentMode();
      else { screen = 'lobby'; render(); }
      return;
    }

    // Arena Draft actions
    const dp = t.closest('[data-cc-draft-pick]');
    if (dp && draftState) {
      const cid = dp.getAttribute('data-cc-draft-pick');
      const idx = draftState.pickedThisRound.indexOf(cid);
      if (idx >= 0) draftState.pickedThisRound.splice(idx, 1);
      else if (draftState.pickedThisRound.length < 4) draftState.pickedThisRound.push(cid);
      audio.playClick();
      render();
      return;
    }
    if (t.closest('[data-cc-draft-confirm]') && draftState && draftState.pickedThisRound.length === 4) {
      draftState.deckIds.push(...draftState.pickedThisRound);
      const unpicked = draftState.offered.filter((id) => !draftState.pickedThisRound.includes(id));
      draftState.pool.push(...unpicked); // Official rule: remaining 3 go to bottom of stack!
      draftState.pickedThisRound = [];
      if (draftState.round >= draftState.maxRounds) {
        const is2v2 = draftState.is2v2;
        startBattleMatch({
          is2v2,
          p1DeckIds: draftState.deckIds.slice(0, 20),
          p2DeckIds: is2v2 ? buildRandomSingletonDeck(setPool, 20) : [],
          enemyDeckIds: buildRandomSingletonDeck(setPool, 20),
          enemy2DeckIds: is2v2 ? buildRandomSingletonDeck(setPool, 20) : [],
          enemyName: is2v2 ? 'Arena-Draft Duo' : 'Arena-Draft Rivale'
        });
      } else {
        draftState.round += 1;
        draftState.offered = draftState.pool.splice(0, 7);
        audio.playSpark();
        render();
      }
      return;
    }

    // Story Roguelike Reward actions
    if (t.closest('[data-cc-rw-relic]') && storyRun?.rewardDraft?.relicOffered && !storyRun.rewardDraft.relicTaken) {
      storyRun.relics.push(storyRun.rewardDraft.relicOffered);
      storyRun.rewardDraft.relicTaken = true;
      audio.playSuccess();
      render();
      return;
    }
    const rwAdd = t.closest('[data-cc-rw-add]');
    if (rwAdd && storyRun?.rewardDraft && storyRun.rewardDraft.swappedCount < 2) {
      const cid = rwAdd.getAttribute('data-cc-rw-add');
      if (!storyRun.deckIds.includes(cid)) {
        // Swap out the lowest-impact card so singleton 20-card rule holds!
        storyRun.deckIds.pop();
        storyRun.deckIds.unshift(cid);
        storyRun.rewardDraft.swappedCount += 1;
        storyRun.rewardDraft.candidates = storyRun.rewardDraft.candidates.filter((x) => x !== cid);
        audio.playSuccess();
        render();
      }
      return;
    }
    if (t.closest('[data-cc-story-next]') && storyRun) {
      storyRun.actIdx += 1;
      audio.playSuccess();
      startStoryAct(storyRun.actIdx);
      return;
    }

    // Live Battle actions
    if (!match || match.winner) return;
    if (t.id === 'cc-auto-end') {
      autoEnd = Boolean(t.checked);
      saveCcPref({ teamMode, format, setPool, activeDeckId, autoEnd });
      return;
    }
    const sh = t.closest('[data-cc-show-hell]');
    if (sh) {
      const val = sh.getAttribute('data-cc-show-hell');
      showHellSide = val ? (showHellSide === val ? null : val) : null;
      audio.playClick();
      render();
      return;
    }
    const dieBtn = t.closest('[data-cc-die]');
    if (dieBtn) {
      const di = Number(dieBtn.getAttribute('data-cc-die'));
      if (!match.dice[di]?.burned) {
        const idx = match.selectedDice.indexOf(di);
        if (idx >= 0) match.selectedDice.splice(idx, 1);
        else match.selectedDice.push(di);
        audio.playClick();
        render();
      }
      return;
    }
    if (t.closest('[data-cc-relic-six]') && hasRelic(match, 'loaded_six') && !match.relicUsedThisTurn) {
      const idx = match.selectedDice.find((i) => !match.dice[i]?.burned) ?? match.dice.findIndex((d) => !d.burned);
      if (idx >= 0) {
        match.dice[idx].val = 6;
        match.relicUsedThisTurn = true;
        match.log.unshift('🎲 Gezinkter Höllenwürfel: Startwürfel auf 6 gedreht!');
        audio.playSuccess();
        render();
      }
      return;
    }

    const handBtn = t.closest('[data-cc-hand-card]');
    if (handBtn) {
      const [uid, owner] = handBtn.getAttribute('data-cc-hand-card').split(':');
      selAttacker = null;
      selMover = null;
      if (owner === 'p2') {
        // Clicking a playable Partner card in 2v2 plays it right away!
        const c = match.player.hand2.find((x) => x.uid === uid);
        if (!c) return;
        if (c.def.type === 'creature') {
          const slots = getLegalSummonSlots(match, 'player', c);
          if (slots.length && findBestDiceIndicesForCost(match.dice, c.def.cost, match.selectedDice)) {
            const pick = slots.find((s) => s.zone === 'aZone') || slots[0];
            summonCreature(match, 'player', uid, pick.zone, pick.idx, { handOwner: 'p2' });
            if (opts.charDef) showAllyFlirtToast(opts.charDef, `Ich beschwöre ${c.def.name} für uns!`, { badge: '🤝 2v2 ZUG' });
            audio.playSpark();
            if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
            return;
          }
        } else {
          const fc = match.player.cZone.findIndex((s) => !s);
          if (fc >= 0 && findDiceIndicesForCount(match.dice, c.def.cost, match.selectedDice)) {
            setCrushCard(match, 'player', uid, fc, { handOwner: 'p2' });
            audio.playSpark();
            if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
            return;
          }
        }
        audio.playWarning();
        return;
      }

      if (selHand?.uid === uid) {
        // Clicking the already-selected card auto-places it in the best legal slot!
        const c = match.player.hand.find((x) => x.uid === uid);
        if (c?.def.type === 'creature') {
          const slots = getLegalSummonSlots(match, 'player', c);
          if (slots.length) {
            const res = summonCreature(match, 'player', uid, slots[0].zone, slots[0].idx, { handOwner: 'p1' });
            if (res.ok) { selHand = null; audio.playSpark(); if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); } return; }
          }
        } else if (c?.def.type === 'crush') {
          const fc = match.player.cZone.findIndex((s) => !s);
          if (fc >= 0) {
            const res = setCrushCard(match, 'player', uid, fc, { handOwner: 'p1' });
            if (res.ok) { selHand = null; audio.playSpark(); if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); } return; }
          }
        }
        selHand = null;
        render();
        return;
      }
      selHand = { uid, owner };
      audio.playClick();
      render();
      return;
    }

    const sumSlot = t.closest('[data-cc-summon-slot]');
    if (sumSlot && selHand) {
      const [z, idxS] = sumSlot.getAttribute('data-cc-summon-slot').split(':');
      const res = summonCreature(match, 'player', selHand.uid, z, Number(idxS), { handOwner: selHand.owner });
      if (res.ok) {
        selHand = null;
        audio.playSpark();
        if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
      } else {
        audio.playWarning();
        match.log.unshift(`⚠️ ${res.error}`);
        render();
      }
      return;
    }

    const setC = t.closest('[data-cc-set-c]');
    if (setC && selHand) {
      const res = setCrushCard(match, 'player', selHand.uid, Number(setC.getAttribute('data-cc-set-c')), { handOwner: selHand.owner });
      if (res.ok) {
        selHand = null;
        audio.playSpark();
        if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
      } else {
        audio.playWarning();
        match.log.unshift(`⚠️ ${res.error}`);
        render();
      }
      return;
    }

    const flipC = t.closest('[data-cc-flip-c]');
    if (flipC && match.phase === 'kampf') {
      const res = flipCrushCard(match, 'player', Number(flipC.getAttribute('data-cc-flip-c')));
      if (res.ok) {
        audio.playSuccess();
        if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
      }
      return;
    }

    const ownField = t.closest('[data-cc-field-own]');
    if (ownField) {
      const [z, idxS] = ownField.getAttribute('data-cc-field-own').split(':');
      const idx = Number(idxS);
      selHand = null;
      if (match.phase === 'kampf') {
        const inst = match.player[z][idx];
        if (selAttacker?.zone === z && selAttacker?.idx === idx) {
          selAttacker = null;
        } else if (inst && canCreatureAttack(match, 'player', inst)) {
          selAttacker = { zone: z, idx };
          audio.playClick();
        } else if (inst) {
          inspectCardId = inst.def.id;
        }
        render();
        return;
      }
      if (match.phase === 'taktik') {
        if (selMover?.zone === z && selMover?.idx === idx) selMover = null;
        else selMover = { zone: z, idx };
        audio.playClick();
        render();
        return;
      }
    }

    if (t.closest('[data-cc-attack-direct]') && selAttacker) {
      const res = executeCreatureAttack(match, 'player', selAttacker.zone, selAttacker.idx, { kind: 'direct' });
      if (res.ok) {
        selAttacker = null;
        audio.playSuccess();
        gamepad.rumble('big');
        if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
      }
      return;
    }

    const atkFoe = t.closest('[data-cc-attack-foe]');
    if (atkFoe && selAttacker) {
      const [z, idxS] = atkFoe.getAttribute('data-cc-attack-foe').split(':');
      const res = executeCreatureAttack(match, 'player', selAttacker.zone, selAttacker.idx, { kind: 'creature', zone: z, idx: Number(idxS) });
      if (res.ok) {
        selAttacker = null;
        audio.playSpark();
        gamepad.rumble('tap');
        if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
      }
      return;
    }

    const mvTo = t.closest('[data-cc-move-to]');
    if (mvTo && selMover && match.phase === 'taktik') {
      const [z, idxS] = mvTo.getAttribute('data-cc-move-to').split(':');
      const res = moveCreatureInTaktik(match, 'player', selMover.zone, selMover.idx, z, Number(idxS));
      if (res.ok) {
        selMover = null;
        audio.playSpark();
        if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
      } else {
        audio.playWarning();
        match.log.unshift(`⚠️ ${res.error}`);
        render();
      }
      return;
    }

    if (t.closest('[data-cc-to-taktik]')) {
      selHand = null;
      selAttacker = null;
      enterTaktikPhase(match);
      audio.playClick();
      render();
      scheduleAutoAdvance();
      return;
    }

    if (t.closest('[data-cc-end-turn]')) {
      selHand = null;
      selAttacker = null;
      selMover = null;
      if (match.is2v2) runAllyCoopAssist(match);
      endCurrentTurn(match);
      audio.playClick();
      if (!checkMatchFinished()) { render(); scheduleAutoAdvance(); }
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      if (inspectCardId) { inspectCardId = null; render(); return; }
      teardown();
      onFinish({ cancelled: true });
    } else if (screen === 'battle' && (e.key === 'Enter' || e.key === 'e' || e.key === 'E')) {
      if (match && !match.winner) {
        if (match.is2v2) runAllyCoopAssist(match);
        endCurrentTurn(match);
        if (!checkMatchFinished()) render();
      }
    }
  }

  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  window.addEventListener('keydown', onKeyDown);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (slot !== 0) return;

      // Close full-screen card zoom with B / X / A!
      if (inspectCardId) {
        if (btn === 'B' || btn === 'X' || btn === 'A') {
          inspectCardId = null;
          audio.playClick();
          render();
        }
        return;
      }

      if (btn === 'UP' || btn === 'DOWN' || btn === 'LEFT' || btn === 'RIGHT') {
        moveCcGpFocus(btn);
        return;
      }

      if (btn === 'A') {
        const target = gpFocusEl && root.contains(gpFocusEl) ? gpFocusEl : pickDefaultCcFocus();
        if (target) {
          target.click();
        } else if (screen === 'lobby') {
          launchCurrentMode();
        }
        return;
      }

      if (btn === 'X') {
        const cid = resolveCardIdFromEl(gpFocusEl);
        if (cid) {
          inspectCardId = cid;
          audio.playClick();
          render();
          return;
        }
        if (screen === 'lobby') {
          openDeckEditor();
          return;
        }
        if (screen === 'battle' && match && hasRelic(match, 'loaded_six') && !match.relicUsedThisTurn) {
          root.querySelector('[data-cc-relic-six]')?.click();
          return;
        }
      }

      if (btn === 'B') {
        if (showHellSide) { showHellSide = null; audio.playClick(); render(); return; }
        if (selHand || selAttacker || selMover) {
          selHand = null; selAttacker = null; selMover = null;
          audio.playClick();
          render();
          return;
        }
        if (screen === 'editor' || screen === 'draft' || screen === 'story_reward') {
          screen = 'lobby';
          audio.playClick();
          render();
          return;
        }
        if (screen === 'lobby') { teardown(); onFinish({ cancelled: true }); return; }
      }

      if (btn === 'START' || btn === 'PAUSE') {
        if (screen === 'lobby') { launchCurrentMode(); return; }
        if (screen === 'draft') { root.querySelector('[data-cc-draft-confirm]:not([disabled])')?.click(); return; }
        if (screen === 'editor') { root.querySelector('[data-cc-ed-play]:not([disabled])')?.click(); return; }
        if (screen === 'story_reward') { root.querySelector('[data-cc-story-next]')?.click(); return; }
        if (screen === 'battle') { root.querySelector('[data-cc-back-lobby]')?.click(); return; }
      }

      if (screen === 'lobby') {
        if (btn === 'LB' || btn === 'RB') {
          const fmts = ['story', 'arena', 'liga', 'geplaenkel'];
          const dir = btn === 'RB' ? 1 : -1;
          format = fmts[(fmts.indexOf(format) + dir + fmts.length) % fmts.length];
          audio.playClick();
          render();
        } else if (btn === 'Y') {
          teamMode = teamMode === '1v1' ? '2v2' : '1v1';
          audio.playClick();
          render();
        }
      } else if (screen === 'editor' && editorState) {
        if (btn === 'LB' || btn === 'RB') {
          const sets = ['all', 'base', 'neubabylon'];
          const dir = btn === 'RB' ? 1 : -1;
          editorState.filterSet = sets[(sets.indexOf(editorState.filterSet) + dir + sets.length) % sets.length];
          audio.playClick();
          render();
        } else if (btn === 'Y') {
          root.querySelector('[data-cc-ed-autofill]')?.click();
        }
      } else if (screen === 'draft') {
        if (btn === 'Y' || btn === 'RB') {
          root.querySelector('[data-cc-draft-confirm]:not([disabled])')?.click();
        }
      } else if (screen === 'battle' && match && !match.winner) {
        if (btn === 'Y') {
          selHand = null; selAttacker = null; selMover = null;
          if (match.is2v2) runAllyCoopAssist(match);
          endCurrentTurn(match);
          audio.playClick();
          if (!checkMatchFinished()) render();
        } else if (btn === 'RB' && match.phase === 'kampf') {
          selHand = null; selAttacker = null;
          enterTaktikPhase(match);
          audio.playClick();
          render();
        } else if (btn === 'LB') {
          // Cycle quickly to next playable hand card or ready attacker!
          const quick = [...root.querySelectorAll('[data-cc-attack-direct], [data-cc-hand-card], [data-cc-field-own]')];
          if (quick.length) {
            const ci = quick.indexOf(gpFocusEl);
            applyCcGpFocus(quick[(ci + 1) % quick.length]);
            audio.playClick();
          }
        }
      }
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );

  if (opts.requeue || opts.skipLobby) launchCurrentMode();
  else render();
}
