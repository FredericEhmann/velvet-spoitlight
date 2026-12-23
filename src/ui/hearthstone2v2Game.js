// Velvet & Spotlight — 🃏🔥 VELVET HEARTHSTONE 2v2 (TAVERNSTONE TAG-TEAM CLASH)
// Authentic Hearthstone 2v2 with Shared Team Health & Armor, Full 29-Class Character Selection
// (Dark Druid, Druid, Shadow Priest, Priest, Knight, Dark Knight, Ninja, Defect, Paladin, Mage,
// Necromancer, Beastmaster, Gordian, Jeny the Bat, Tigreon, Esmeral, Redpool, Clawverine, Titanos,
// Von Doom, Summoner, Timemaster, Demonhunter, Dragonwhisperer, Thornir, Dreadlord, Orc, Coder & El Dictador!),
// Real Per-Device MMR Scaling & Full PC / Phone Touch / 1P & 2P Xbox Controller Controls!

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
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import {
  KAWAII_HERO_CLASSES,
  getSelectedKawaiiHeroId,
  renderKawaiiHeroSvg,
  setSelectedKawaiiHeroId
} from '../data/kawaiiHeroClasses.js';
import {
  ALL_HS_SELECTABLE_DECKS,
  HS_ARCHETYPE_DECKS,
  getHeroPowerForClass,
  getHsDeckClass
} from '../data/hearthstone2v2Cards.js';
import {
  HS_MAX_BOARD,
  canPlayCard,
  canUseHeroPower,
  cardNeedsTarget,
  chooseSmartTargetForHsCard,
  chooseSmartTargetForHsHeroPower,
  createHearthstone2v2Match,
  drainMatchEvents,
  endTeamTurn,
  executeMinionAttack,
  executeSingleAiAction,
  executeSingleAutoAttack,
  executeTeamAiAction,
  findAutoTempManaPlan,
  getValidAttackTargets,
  heroPowerNeedsTarget,
  isPureTempManaCard,
  playCardFromHand,
  sortHsSeatHand,
  useHeroPower
} from '../engine/hearthstone2v2Engine.js';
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
import { createHearthstoneBalanceSnapshot } from '../engine/autoBalanceTelemetry.js';
import { openBalanceLabOverlay } from './balanceLabViews.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';

const P1_DECK_STORAGE_KEY = 'velvet_hs2v2_p1_deck_v1';
const P2_HERO_STORAGE_KEY = 'velvet_hs2v2_p2_hero_v1';
const HS_AUTO_COMBAT_KEY = 'velvet_hs2v2_auto_combat_v1';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let lastRolledHsP1 = '';
let lastRolledHsP2 = '';

function getSavedP1DeckId() {
  try {
    const v = localStorage.getItem(P1_DECK_STORAGE_KEY);
    if (v === 'random' || (v && ALL_HS_SELECTABLE_DECKS.some((h) => h.id === v))) return v;
  } catch {}
  return getSelectedKawaiiHeroId() || 'hs_ladder_druid';
}

function setSavedP1DeckId(id) {
  try { localStorage.setItem(P1_DECK_STORAGE_KEY, id); } catch {}
  if (id !== 'random' && KAWAII_HERO_CLASSES.some((h) => h.id === id)) setSelectedKawaiiHeroId(id);
  return id;
}

function getSavedP2HeroId() {
  try {
    const v = localStorage.getItem(P2_HERO_STORAGE_KEY);
    if (v === 'random' || (v && ALL_HS_SELECTABLE_DECKS.some((h) => h.id === v))) return v;
  } catch {}
  return 'priest';
}

function setSavedP2HeroId(id) {
  try { localStorage.setItem(P2_HERO_STORAGE_KEY, id); } catch {}
}

let activeHsCleanup = null;
export function cleanupHearthstone2v2() {
  if (typeof activeHsCleanup === 'function') {
    try { activeHsCleanup(); } catch {}
    activeHsCleanup = null;
  }
}

export function mountHearthstone2v2Game(container, opts = {}) {
  cleanupHearthstone2v2();
  applyGameOrientation('arcade_hearthstone_2v2');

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
  const activeComp0 = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_hearthstone_2v2' });
  let activeAllyCharId = activeComp0?.id || charDef?.id || 'graxdre';
  let evilDuo =
    Array.isArray(arenaMatch?.rivals) && arenaMatch.rivals.length >= 2
      ? arenaMatch.rivals
      : getEvilRivalDuo('arcade_hearthstone_2v2', activeAllyCharId);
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

  let selectedP1HeroId = getSavedP1DeckId();
  let selectedP2HeroId = getSavedP2HeroId();
  if (selectedP2HeroId === selectedP1HeroId) {
    selectedP2HeroId = selectedP1HeroId === 'priest' ? 'hs_ladder_druid' : 'priest';
  }
  let deckFilter = 'all'; // 'all' | 'archetypes' | 'classes'
  let previewEnemyHeroIds =
    Array.isArray(opts.mmrMatchup?.previewEnemyHeroIds) && opts.mmrMatchup.previewEnemyHeroIds.length >= 2
      ? [...opts.mmrMatchup.previewEnemyHeroIds]
      : null;

  function ensurePreviewEvilClasses({ forceReroll = false } = {}) {
    if (!forceReroll && Array.isArray(previewEnemyHeroIds) && previewEnemyHeroIds.length >= 2) {
      return previewEnemyHeroIds;
    }
    previewEnemyHeroIds = pickEvilClasses();
    return previewEnemyHeroIds;
  }

  let activeBattleP1HeroId = '';
  let activeBattleP2HeroId = '';

  function resolveConcreteHsDeckId(id, avoidIds = []) {
    if (id !== 'random' && ALL_HS_SELECTABLE_DECKS.some((h) => h.id === id)) return id;
    const pool = ALL_HS_SELECTABLE_DECKS.filter((h) => !avoidIds.includes(h.id));
    const src = pool.length ? pool : ALL_HS_SELECTABLE_DECKS;
    return src[Math.floor(Math.random() * src.length)].id;
  }

  function getActiveHsComboInfo(overrideP1 = null, overrideP2 = null) {
    const raw1 = overrideP1 || selectedP1HeroId;
    const raw2 = overrideP2 || selectedP2HeroId;
    const p1Cls = raw1 === 'random' ? { id: 'random', icon: '🎲', name: 'Random Deck' } : getHsDeckClass(raw1);
    const p2Cls = raw2 === 'random' ? { id: 'random', icon: '🎲', name: 'Random Deck' } : getHsDeckClass(raw2);
    const key = `${p1Cls.id}+${p2Cls.id}`;
    const label = `${p1Cls.icon} ${p1Cls.name} + ${p2Cls.icon} ${p2Cls.name}`;
    const entry = typeof getComboMmr === 'function' ? getComboMmr(key, label) : null;
    const comboMmr = Number(entry?.mmr || baseMmr || 1000);
    const wins = Math.max(0, Number(entry?.wins) || 0);
    const matches = Math.max(wins, Number(entry?.matches) || 0);
    const winRate = matches > 0 ? Math.round((wins / matches) * 100) : null;
    return { key, label, mmr: comboMmr, wins, matches, winRate };
  }
  {
    const initCombo = getActiveHsComboInfo();
    mmr = initCombo.mmr;
    aiProfile = getArenaAiProfile(mmr);
  }
  let p2HumanMode = auto2P;
  let pickingSlot = 'p1'; // 'p1' | 'p2' in Character Select
  let cursorIdx = Math.max(0, ALL_HS_SELECTABLE_DECKS.findIndex((h) => h.id === selectedP1HeroId));

  let screenMode = 'select'; // 'select' | 'battle'
  let game = null;
  let paused = false;
  let finished = false;
  let completionSent = false;
  let pendingCompleteTimer = null;
  let flushPendingComplete = null;
  let aiTimer = null;
  let autoEndTimer = null;
  let autoCombatEnabled = true;
  try {
    if (localStorage.getItem(HS_AUTO_COMBAT_KEY) === '0') autoCombatEnabled = false;
  } catch {}
  let hype = null;
  let lobbyFlirtedOnce = false;
  let destroyed = false;

  // Interactive selection state inside battle
  // pendingAction: null | { seatId, type: 'card', cardUid, targetMode } | { seatId, type: 'heropower', targetMode } | { seatId, type: 'attack', attackerUid }
  let pendingAction = null;
  let lastActionBanner = 'Simultaneous 2v2 Turn · Shared Team Mana — Play cards or strike!';
  let kbSeatId = 'p1';
  let pad1Zone = 'hand'; // 'hand' | 'board'
  let pad1Idx = 0;
  let pad1Active = false;
  let pad2Zone = 'hand';
  let pad2Idx = 0;
  let pad2Active = false;
  let padTargetIdx = 0;
  let blueEndTurnInProgress = false;
  let autoAttackInProgress = false;

  let unbindToolbar = null;
  let unbindKey = null;

  function clearAutoEndTimer() {
    if (autoEndTimer) {
      clearTimeout(autoEndTimer);
      autoEndTimer = null;
    }
  }

  function clearAiTimer() {
    clearAutoEndTimer();
    if (aiTimer) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
  }

  function hasAnyHumanManaAction() {
    if (!isBlueHumanTurn() || pendingAction) return true;
    const humanSeats = p2HumanMode ? ['p1', 'p2'] : ['p1'];
    if (humanSeats.some((sid) => game.seats[sid]?.hand.some((c) => canPlayCard(game, sid, c)))) return true;
    if (humanSeats.some((sid) => canUseHeroPower(game, sid))) return true;
    return false;
  }

  function getReadyBlueAttackerCount() {
    if (!game || game.phase !== 'playing' || game.turnTeam !== 'blue') return 0;
    return game.teams.blue.board.filter((m) => getValidAttackTargets(game, m).length > 0).length;
  }

  function hasAnyHumanHsAction() {
    if (hasAnyHumanManaAction()) return true;
    if (getReadyBlueAttackerCount() > 0) return true;
    return false;
  }

  function scheduleAutoEndIfNoActions() {
    clearAutoEndTimer();
    if (destroyed || paused || finished || screenMode !== 'battle') return;
    if (!isBlueHumanTurn() || pendingAction) return;
    if (hasAnyHumanManaAction()) return;

    const readyAttackers = getReadyBlueAttackerCount();
    // If Auto-Combat is UNCHECKED and ready minions remain, wait for the player to attack manually!
    if (!autoCombatEnabled && readyAttackers > 0) return;

    const delayMs = readyAttackers > 0 ? 440 : 480;
    autoEndTimer = setTimeout(() => {
      autoEndTimer = null;
      if (destroyed || paused || finished || screenMode !== 'battle') return;
      if (container.querySelector('[data-open="1"]')) return;
      if (!isBlueHumanTurn() || pendingAction) return;
      if (hasAnyHumanManaAction()) return;

      // If AI Partner can still spend leftover Shared Team Mana (e.g. buff spells / summons), let partner cast BEFORE auto-attacking!
      if (!p2HumanMode && game.teams.blue.mana > 0) {
        const p2CanSpend =
          game.seats.p2.hand.some((c) => canPlayCard(game, 'p2', c)) || canUseHeroPower(game, 'p2');
        if (p2CanSpend) {
          const skill = Math.max(0.58, aiProfile.skill);
          let castCount = 0;
          for (let i = 0; i < 6; i++) {
            if (game.phase !== 'playing') break;
            if (!executeSingleAiAction(game, 'p2', skill, { allowBoardAttacks: false })) break;
            castCount += 1;
          }
          if (castCount > 0) {
            processVisualEvents();
            renderBattleState();
            return;
          }
        }
      }

      // All usable mana spent -> when Auto-Combat is ON, automatically attack with all ready minions!
      if (getReadyBlueAttackerCount() > 0) {
        if (autoCombatEnabled) runAutoAttackAll();
        return;
      }

      lastActionBanner = '✨ No moves left — auto-ending team turn!';
      runPartnerAiWrapUpThenEndTurn();
    }, delayMs);
  }

  function pickEvilClasses() {
    const pool = ALL_HS_SELECTABLE_DECKS.filter((h) => h.id !== selectedP1HeroId && h.id !== selectedP2HeroId);
    const e1 = pool[Math.floor(Math.random() * pool.length)] || ALL_HS_SELECTABLE_DECKS[0];
    const pool2 = pool.filter((h) => h.id !== e1.id);
    const e2 = pool2[Math.floor(Math.random() * pool2.length)] || ALL_HS_SELECTABLE_DECKS[2];
    return [e1.id, e2.id];
  }

  function renderKeywordBadges(item) {
    const tags = [];
    if (item.taunt) tags.push('<span class="hs-kw kw-taunt">🛡️ Taunt</span>');
    if (item.divineShield) tags.push('<span class="hs-kw kw-shield">✨ Shield</span>');
    if (item.charge) tags.push('<span class="hs-kw kw-charge">⚡ Charge</span>');
    if (item.rush) tags.push('<span class="hs-kw kw-rush">💨 Rush</span>');
    if (item.lifesteal) tags.push('<span class="hs-kw kw-life">🩸 Lifesteal</span>');
    if (item.poisonous) tags.push('<span class="hs-kw kw-poison">☠️ Poison</span>');
    if (item.windfury) tags.push('<span class="hs-kw kw-wind">🌪️ Windfury</span>');
    if (item.deathrattle) tags.push('<span class="hs-kw kw-dr">💀 Deathrattle</span>');
    if (item.battlecry) tags.push('<span class="hs-kw kw-bc">💥 Battlecry</span>');
    if (item.frozen) tags.push('<span class="hs-kw kw-freeze">❄️ Frozen</span>');
    return tags.join('');
  }

  // =========================================================================
  // 1. FULL 29-CLASS CHARACTER SELECTION LOBBY (P1 + P2 SQUAD BUILDER!)
  // =========================================================================
  function renderClassSelect() {
    clearAiTimer();
    screenMode = 'select';
    pendingAction = null;
    const isP1Rand = selectedP1HeroId === 'random';
    const isP2Rand = selectedP2HeroId === 'random';
    const p1Cls = isP1Rand ? { id: 'random', icon: '🎲', name: 'Random Deck', visualId: 'druid' } : getHsDeckClass(selectedP1HeroId);
    const p2Cls = isP2Rand ? { id: 'random', icon: '🎲', name: 'Random Deck', visualId: 'priest' } : getHsDeckClass(selectedP2HeroId);
    const combo = getActiveHsComboInfo();
    mmr = combo.mmr;
    const hsComboSig = `${combo.key || `${selectedP1HeroId}+${selectedP2HeroId}`}:${mmr}:${combo.wins}:${combo.matches}`;
    if (!mmrMatchup || mmrMatchup._comboSig !== hsComboSig || mmrMatchup.enemyWinRate === undefined) {
      mmrMatchup = rollDynamicOpponentMmr({ teamMmr: mmr, gameId: 'arcade_hearthstone_2v2', teamWins: combo.wins, teamMatches: combo.matches });
      mmrMatchup._comboSig = hsComboSig;
    }
    enemyMmr = mmrMatchup.enemyMmr;
    setActiveMatchMmrBanner(mmrMatchup);
    aiProfile = getArenaAiProfile(enemyMmr);
    const [e1PrevId, e2PrevId] = ensurePreviewEvilClasses();
    const liveHsSnap = createHearthstoneBalanceSnapshot();
    const e1Cls = getHsDeckClass(e1PrevId);
    const e2Cls = getHsDeckClass(e2PrevId);
    const e1Hp = getHeroPowerForClass(e1Cls.id, liveHsSnap);
    const e2Hp = getHeroPowerForClass(e2Cls.id, liveHsSnap);
    const p1HpLive = isP1Rand
      ? { icon: '🎲', name: 'Mystery Hero Power', desc: 'Rolls a fresh random deck & Hero Power on every match and every Requeue!' }
      : getHeroPowerForClass(p1Cls.id, liveHsSnap);
    const p2HpLive = isP2Rand
      ? { icon: '🎲', name: 'Mystery Hero Power', desc: 'Rolls a fresh random deck & Hero Power on every match and every Requeue!' }
      : getHeroPowerForClass(p2Cls.id, liveHsSnap);
    const previewMyWr = mmrMatchup.teamMatches > 0 ? `${mmrMatchup.teamWinRate}% WR · ${mmrMatchup.teamMatches}g (${mmrMatchup.teamWins}W-${mmrMatchup.teamLosses}L)` : '0 games (New)';
    const previewOppWr = `${mmrMatchup.enemyWinRate || 50}% WR · ${mmrMatchup.enemyMatches || 12}g (${mmrMatchup.enemyWins || 6}W-${mmrMatchup.enemyLosses || 6}L)`;
    const previewDiff = mmrMatchup.delta >= 0 ? `+${mmrMatchup.delta}` : `${mmrMatchup.delta}`;
    const archetypeList = [...HS_ARCHETYPE_DECKS, ...KAWAII_HERO_CLASSES.filter((h) => h.id === 'freder_seric')];
    const visibleDecks =
      deckFilter === 'archetypes'
        ? archetypeList
        : deckFilter === 'classes'
        ? KAWAII_HERO_CLASSES
        : ALL_HS_SELECTABLE_DECKS;

    container.innerHTML = `
      <div class="hs2-root hs2-select-root">
        <div class="hs2-top-ribbon">
          <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
            <span style="font-size:1.45rem;">🃏🔥</span>
            <div>
              <h2 style="margin:0;font-size:1.08rem;">Velvet Hearthstone 2v2 · ${ALL_HS_SELECTABLE_DECKS.length} Decks &amp; Ladder Archetypes!</h2>
              <p class="muted" style="margin:0;font-size:0.74rem;">60 Shared Team Health · Shared Team Mana · Simultaneous 2v2 Turns · Ladder Ready Druid, Freder Seric &amp; 10 Constructed Archetypes!</p>
            </div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="pill" style="background:rgba(253,224,71,0.18);color:#fef08a;" title="Independent MMR & Winrate for this exact Deck Combination on ${esc(devMeta.label)}">${esc(devMeta.icon)} ${esc(combo.label)} · <strong>${combo.mmr} MMR</strong> · ${esc(previewMyWr)}</span>
            <span class="tag ${esc(mmrMatchup.matchupCls || 'tag-crimson')}" title="Matched Enemy Team MMR & Winrate">😈 vs <strong>${enemyMmr} MMR</strong> (${previewDiff}) · <strong>${esc(previewOppWr)}</strong> · ${esc(mmrMatchup.matchupTag)}</span>
            ${!p2HumanMode ? renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally' }) : `<span class="tag tag-emerald" style="font-size:0.66rem;">🌐 ${esc(partyCtx.formatLabel)} Human Party</span>`}
            <button type="button" class="btn btn-ghost btn-xs" id="hs-toggle-2p">${p2HumanMode ? '🎮🎮 2P Human Co-Op' : '🤖 Partner AI (MMR)'}</button>
            <button type="button" class="btn btn-ghost btn-xs" id="hs-open-balance-lab" title="Inspect versioned Hearthstone card, hero power & enemy stats + ultra-slow auto-balancer!">📊 Balance Lab</button>
            <button type="button" class="btn ${isP2Rand ? 'btn-gold' : 'btn-ghost'} btn-xs" id="hs-ally-random" title="Let your Ally roll a fresh Random deck on every match &amp; Requeue!">${isP2Rand ? '🎲 Ally: Random ✓' : '🎲 Ally Random'}</button>
            <button type="button" class="btn btn-ghost btn-xs" id="hs-rand-squad">🎲 Random Duo</button>
            <button type="button" class="btn btn-gold btn-sm" id="hs-start-duel">⚔️ Start ${esc(partyCtx.formatLabel)} Duel!</button>
            <button type="button" class="btn btn-ghost btn-xs" data-close-modal>✕ Exit</button>
          </div>
        </div>

        <!-- Active P1 & P2 Duo Showcase -->
        <div class="hs2-squad-preview">
          <button type="button" class="hs2-slot-card ${pickingSlot === 'p1' ? 'is-picking' : ''}" id="hs-pick-slot-p1">
            <div class="hs2-slot-tag">${pickingSlot === 'p1' ? '✨ PICKING P1' : 'PLAYER 1 (YOU)'}</div>
            <div class="row" style="gap:10px;align-items:center;">
              ${renderKawaiiHeroSvg(p1Cls.visualId || p1Cls.id, { size: 58, active: pickingSlot === 'p1' })}
              <div style="text-align:left;">
                <div style="font-weight:900;font-size:0.96rem;color:#fef08a;">${esc(p1Cls.icon)} ${esc(p1Cls.name)} <span class="muted" style="font-size:0.74rem;">(${esc(p1Name)})</span></div>
                <div style="font-size:0.72rem;color:#bae6fd;"><strong>2💎 ${esc(p1HpLive.icon)} ${esc(p1HpLive.name)}:</strong> ${esc(p1HpLive.desc)}</div>
              </div>
            </div>
          </button>

          <div class="hs2-vs-heart">
            <div style="font-size:1.25rem;font-weight:900;color:#fb7185;">❤️ 60</div>
            <div style="font-size:0.68rem;color:#fde047;font-weight:800;">SHARED HP</div>
          </div>

          <button type="button" class="hs2-slot-card ${pickingSlot === 'p2' ? 'is-picking' : ''}" id="hs-pick-slot-p2">
            <div class="hs2-slot-tag">${pickingSlot === 'p2' ? '✨ PICKING P2 PARTNER' : `PARTNER (${p2HumanMode ? 'HUMAN P2' : 'MMR AI'})`}</div>
            <div class="row" style="gap:10px;align-items:center;">
              ${renderKawaiiHeroSvg(p2Cls.visualId || p2Cls.id, { size: 58, active: pickingSlot === 'p2' })}
              <div style="text-align:left;">
                <div style="font-weight:900;font-size:0.96rem;color:#9cf5d2;">${esc(p2Cls.icon)} ${esc(p2Cls.name)} <span class="muted" style="font-size:0.74rem;">(${esc(partnerLabel)})</span></div>
                <div style="font-size:0.72rem;color:#bae6fd;"><strong>2💎 ${esc(p2HpLive.icon)} ${esc(p2HpLive.name)}:</strong> ${esc(p2HpLive.desc)}</div>
              </div>
            </div>
          </button>
        </div>

        <!-- LIVE ENEMY CLASS & DECK MATCHUP PREVIEW -->
        <div class="mini-card between" style="padding:7px 11px;margin-bottom:6px;gap:8px;flex-wrap:wrap;border-color:rgba(244,63,94,0.48);background:rgba(34,12,28,0.88);font-size:0.74rem;">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <strong style="color:#fda4af;">😈 Enemy Matchup Decks:</strong>
            <span class="row" style="gap:4px;align-items:center;color:#ffe4e6;">
              ${evilDuo?.[0]?.portrait ? `<img class="mtg-opp-mini-ava" src="${esc(evilDuo[0].portrait)}" alt="${esc(evilDuo[0].short || 'Rival 1')}" style="width:22px;height:22px;" onerror="this.style.display='none'" />` : ''}
              <strong>${esc(evilDuo?.[0]?.short || 'Rival 1')}:</strong> ${esc(e1Cls.icon)} ${esc(e1Cls.name)} <span style="color:#fde68a;">(${esc(e1Hp.icon)} ${esc(e1Hp.name)})</span>
            </span>
            <span class="dim">+</span>
            <span class="row" style="gap:4px;align-items:center;color:#ffe4e6;">
              ${evilDuo?.[1]?.portrait ? `<img class="mtg-opp-mini-ava" src="${esc(evilDuo[1].portrait)}" alt="${esc(evilDuo[1].short || 'Rival 2')}" style="width:22px;height:22px;" onerror="this.style.display='none'" />` : ''}
              <strong>${esc(evilDuo?.[1]?.short || 'Rival 2')}:</strong> ${esc(e2Cls.icon)} ${esc(e2Cls.name)} <span style="color:#fde68a;">(${esc(e2Hp.icon)} ${esc(e2Hp.name)})</span>
            </span>
          </div>
          <div class="row" style="gap:6px;align-items:center;">
            <span style="color:#fda4af;font-size:0.7rem;"><strong>${enemyMmr} MMR</strong> · ${esc(previewOppWr)}</span>
            <button type="button" class="btn btn-ghost btn-xs" id="hs-reroll-foes" title="Scout a different Enemy Duo & Class Matchup!">🎲 New Foes</button>
          </div>
        </div>

        ${!p2HumanMode ? renderAiFlirtBannerCardHtml({ mode: 'select', heroName: p1Cls.name, compact: true }) : ''}

        <!-- Deck Category Tabs -->
        <div class="row" style="gap:6px;margin-bottom:6px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-xs ${deckFilter === 'all' ? 'btn-gold' : 'btn-ghost'}" data-hs-filter="all">⭐ All Decks (${ALL_HS_SELECTABLE_DECKS.length})</button>
          <button type="button" class="btn btn-xs ${deckFilter === 'archetypes' ? 'btn-gold' : 'btn-ghost'}" data-hs-filter="archetypes">🃏 Constructed Archetypes (${archetypeList.length})</button>
          <button type="button" class="btn btn-xs ${deckFilter === 'classes' ? 'btn-gold' : 'btn-ghost'}" data-hs-filter="classes">🌸 Kawaii Hero Classes (${KAWAII_HERO_CLASSES.length})</button>
        </div>

        <!-- All Decks & Classes Grid + Top-3 Personal & All-Players MMR Sidebar -->
        <div class="lobby-select-with-top3">
          <div class="hs2-class-grid" id="hs-class-grid">
            <button type="button" class="hs2-class-tile ${isP1Rand ? 'is-p1' : ''} ${isP2Rand ? 'is-p2' : ''}" data-hs-class="random" data-hs-idx="-1" style="--cls-col:#fde047;border-color:rgba(250,204,21,0.72);background:linear-gradient(135deg, rgba(88,28,135,0.58), rgba(30,58,138,0.48));">
              ${isP1Rand ? '<span class="hs2-badge-tag tag-p1">P1</span>' : ''}
              ${isP2Rand ? '<span class="hs2-badge-tag tag-p2">P2</span>' : ''}
              <div class="hs2-tile-svg" style="display:grid;place-items:center;font-size:2rem;width:54px;height:54px;border-radius:14px;background:radial-gradient(circle at 30% 25%, #facc15, #581c87 86%);">🎲</div>
              <div class="hs2-tile-name" style="color:#fef08a;">🎲 Random Deck</div>
              <div class="hs2-tile-role" style="color:#bae6fd;">New every match &amp; Requeue!</div>
              <div class="hs2-tile-hp">🎲 All ${ALL_HS_SELECTABLE_DECKS.length} Decks</div>
            </button>
            ${visibleDecks.map((h, idx) => {
              const hp = getHeroPowerForClass(h.id, liveHsSnap);
              const isP1 = h.id === selectedP1HeroId;
              const isP2 = h.id === selectedP2HeroId;
              const isArch = Boolean(h.isArchetype || h.id === 'freder_seric');
              return `
                <button type="button" class="hs2-class-tile ${isP1 ? 'is-p1' : ''} ${isP2 ? 'is-p2' : ''} ${isArch ? 'is-archetype-deck' : ''} ${idx === cursorIdx ? 'is-cursor' : ''}" data-hs-class="${esc(h.id)}" data-hs-idx="${idx}" style="--cls-col:${h.badgeCol || h.accent};">
                  ${isP1 ? '<span class="hs2-badge-tag tag-p1">P1</span>' : ''}
                  ${isP2 ? '<span class="hs2-badge-tag tag-p2">P2</span>' : ''}
                  <div class="hs2-tile-svg">${renderKawaiiHeroSvg(h.visualId || h.id, { size: 54, active: isP1 || isP2 })}</div>
                  <div class="hs2-tile-name">${esc(h.icon)} ${esc(h.name)}</div>
                  <div class="hs2-tile-role">${esc(h.deckStyle || h.role)}</div>
                  <div class="hs2-tile-hp" title="${esc(hp.desc)}">2💎 ${esc(hp.icon)} ${esc(hp.name)}</div>
                </button>
              `;
            }).join('')}
          </div>
          ${renderTopComboMmrSidebarHtml({
            combos: typeof getTopComboMmrs === 'function' ? getTopComboMmrs(3) : [],
            globalCombos: typeof getGlobalTopComboMmrs === 'function' ? getGlobalTopComboMmrs(3) : [],
            activeComboKey: combo.key,
            dataAttr: 'data-hs-top-combo',
            fallbackCombos: [
              { comboKey: 'hs_ladder_druid+freder_seric', comboLabel: '🕷️ Ladder Ready Druid + 👑 Freder Seric', mmr: 1000 },
              { comboKey: 'hs_freeze_burn_mage+hs_odd_control_warrior', comboLabel: '❄️ Freeze & Burn Mage + 🛡️ Control Armor Warrior', mmr: 1000 },
              { comboKey: 'hs_pirate_rogue+hs_overload_shaman', comboLabel: '🏴‍☠️ Pirate Aggro Rogue + ⚡ Overload Burn Shaman', mmr: 1000 }
            ]
          })}
        </div>
        <div class="hs2-select-foot muted">
          Click any of the ${ALL_HS_SELECTABLE_DECKS.length} Decks &amp; Classes to assign <strong>${pickingSlot === 'p1' ? 'Player 1' : 'Partner P2'}</strong> · Xbox: Stick/D-Pad Browse · [A] Pick · [Y] Switch P1/P2 · [X] Battle!
        </div>
      </div>
    `;

    container.querySelector('#hs-pick-slot-p1')?.addEventListener('click', () => {
      pickingSlot = 'p1';
      audio.playClick();
      renderClassSelect();
    });
    container.querySelector('#hs-pick-slot-p2')?.addEventListener('click', () => {
      pickingSlot = 'p2';
      audio.playClick();
      renderClassSelect();
    });
    container.querySelector('#hs-toggle-2p')?.addEventListener('click', () => {
      p2HumanMode = !p2HumanMode;
      audio.playClick();
      renderClassSelect();
    });
    container.querySelector('#hs-open-balance-lab')?.addEventListener('click', () => {
      audio.playClick();
      openBalanceLabOverlay({ gameId: 'hearthstone', activeRunSnapshot: null });
    });
    container.querySelector('#hs-ally-random')?.addEventListener('click', () => {
      selectedP2HeroId = 'random';
      setSavedP2HeroId('random');
      audio.playSpark();
      renderClassSelect();
    });
    container.querySelector('#hs-rand-squad')?.addEventListener('click', () => {
      selectedP1HeroId = setSavedP1DeckId('random');
      selectedP2HeroId = 'random';
      setSavedP2HeroId('random');
      audio.playSpark();
      renderClassSelect();
    });
    container.querySelectorAll('[data-hs-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deckFilter = btn.getAttribute('data-hs-filter') || 'all';
        cursorIdx = 0;
        audio.playClick();
        renderClassSelect();
      });
    });
    container.querySelector('#hs-reroll-foes')?.addEventListener('click', () => {
      const combo = getActiveHsComboInfo();
      const rolledAlly = !p2HumanMode && isRandomAiAllyMode()
        ? rollRandomAiAllyForGame({ gameId: 'arcade_hearthstone_2v2', playerMmr: combo.mmr })
        : null;
      const curComp = rolledAlly?.companion || getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_hearthstone_2v2' });
      if (!p2HumanMode && curComp?.name) partnerLabel = curComp.name;
      evilDuo = getEvilRivalDuo('arcade_hearthstone_2v2', curComp?.id || charDef?.id || 'graxdre');
      ensurePreviewEvilClasses({ forceReroll: true });
      mmrMatchup = rollDynamicOpponentMmr({
        teamMmr: combo.mmr,
        allyMmr: rolledAlly?.allyMmr || null,
        allyName: rolledAlly?.companion?.name || '',
        allyFlag: rolledAlly?.companion?.flag || '',
        allyMmrDelta: rolledAlly?.allyMmrDelta ?? null,
        gameId: 'arcade_hearthstone_2v2',
        teamWins: combo.wins,
        teamMatches: combo.matches
      });
      mmrMatchup._comboSig = `${combo.key}:${combo.mmr}:${combo.wins}:${combo.matches}`;
      enemyMmr = mmrMatchup.enemyMmr;
      setActiveMatchMmrBanner(mmrMatchup);
      audio.playClick();
      renderClassSelect();
    });
    container.querySelector('#hs-start-duel')?.addEventListener('click', startNewBattle);

    container.querySelectorAll('[data-hs-top-combo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-hs-top-combo') || '';
        const [c1, c2] = key.split('+').map((s) => s.trim());
        if (c1 && ALL_HS_SELECTABLE_DECKS.some((h) => h.id === c1)) {
          selectedP1HeroId = setSavedP1DeckId(c1);
          cursorIdx = Math.max(0, ALL_HS_SELECTABLE_DECKS.findIndex((h) => h.id === c1));
        }
        if (c2 && ALL_HS_SELECTABLE_DECKS.some((h) => h.id === c2)) {
          selectedP2HeroId = c2;
          setSavedP2HeroId(c2);
        }
        audio.playSpark();
        renderClassSelect();
      });
    });

    container.querySelectorAll('[data-hs-class]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-hs-class');
        cursorIdx = Number(btn.getAttribute('data-hs-idx')) || 0;
        audio.playClick();
        if (pickingSlot === 'p1') {
          selectedP1HeroId = setSavedP1DeckId(cid);
          pickingSlot = 'p2';
        } else {
          selectedP2HeroId = cid;
          setSavedP2HeroId(cid);
        }
        if (!p2HumanMode) {
          const pickedCls = cid === 'random' ? { name: 'Random Deck' } : getHsDeckClass(cid);
          announceAiHeroPickFlirt({ heroName: pickedCls?.name || '' });
        }
        renderClassSelect();
      });
    });

    if (!p2HumanMode && !lobbyFlirtedOnce) {
      lobbyFlirtedOnce = true;
      announceAiLobbyFlirt({ gameTitle: 'Velvet Hearthstone' });
    }

    const curBtn = container.querySelector(`.hs2-class-tile[data-hs-idx="${cursorIdx}"]`);
    if (curBtn) curBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  // =========================================================================
  // 2. START LIVE 2v2 TAVERN DUEL!
  // =========================================================================
  function startNewBattle({ fromRematch = false, alreadyRolledAlly = false } = {}) {
    clearAiTimer();
    finished = false;
    completionSent = false;
    paused = false;
    pendingAction = null;
    screenMode = 'battle';
    kbSeatId = 'p1';
    pad1Zone = 'hand';
    pad1Idx = 0;
    pad2Zone = 'hand';
    pad2Idx = 0;
    blueEndTurnInProgress = false;
    autoAttackInProgress = false;

    activeBattleP1HeroId = resolveConcreteHsDeckId(selectedP1HeroId, [lastRolledHsP1]);
    activeBattleP2HeroId = resolveConcreteHsDeckId(selectedP2HeroId, [activeBattleP1HeroId, lastRolledHsP2]);
    lastRolledHsP1 = activeBattleP1HeroId;
    lastRolledHsP2 = activeBattleP2HeroId;

    const combo = getActiveHsComboInfo(activeBattleP1HeroId, activeBattleP2HeroId);
    mmr = combo.mmr;
    let rolledAllyForMatch = !p2HumanMode && isRandomAiAllyMode() ? getRolledRandomAiAlly() : null;
    if (fromRematch && !alreadyRolledAlly && !p2HumanMode && isRandomAiAllyMode()) {
      rolledAllyForMatch = rollRandomAiAllyForGame({ gameId: 'arcade_hearthstone_2v2', playerMmr: mmr });
      if (rolledAllyForMatch?.companion) {
        partnerLabel = rolledAllyForMatch.companion.name;
        activeAllyCharId = rolledAllyForMatch.companion.id;
      }
    } else if (!p2HumanMode) {
      const curComp = getActiveAiCompanion(activeAllyCharId || charDef?.id || 'graxdre', { gameId: 'arcade_hearthstone_2v2' });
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
            gameId: 'arcade_hearthstone_2v2',
            teamWins: combo.wins,
            teamMatches: combo.matches
          });
    mmrMatchup._comboSig = prevSig;
    enemyMmr = mmrMatchup.enemyMmr;
    aiProfile = mmrMatchup.enemyProf || getArenaAiProfile(enemyMmr);
    setActiveMatchMmrBanner(mmrMatchup);

    if (fromRematch) {
      evilDuo = getEvilRivalDuo('arcade_hearthstone_2v2', activeAllyCharId || charDef?.id || 'graxdre');
    }
    const liveParty = getActivePartyContext();
    const [e1HeroId, e2HeroId] = ensurePreviewEvilClasses({ forceReroll: fromRematch });
    game = createHearthstone2v2Match({
      p1HeroId: activeBattleP1HeroId,
      p2HeroId: activeBattleP2HeroId,
      e1HeroId,
      e2HeroId,
      p1Name,
      p2Name: partnerLabel,
      e1Name: evilDuo?.[0]?.short || 'Evil Rival 1',
      e2Name: evilDuo?.[1]?.short || 'Evil Rival 2',
      p2IsHuman: p2HumanMode,
      teamSize: liveParty.teamSize,
      allyNames: liveParty.allyNames,
      extraEnemyNames: liveParty.extraEnemyNames,
      mmr: enemyMmr
    });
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
      gameId: 'arcade_hearthstone_2v2',
      rapidWindowMs: 4500,
      announceStart: true
    });
    lastActionBanner = `Turn 1 · Simultaneous Blue Turn — ${game.teams.blue.mana}/${game.teams.blue.maxMana} Shared Mana!`;
    audio.playAaaStageIntro?.();
    renderBattleShell();
    triggerAaaShowtimeCurtain(container.querySelector('.hs2-battle-stage'), '🃏 VELVET HEARTHSTONE 2v2', `${aiProfile.badge} · 60 SHARED HP & SHARED MANA!`);
    processVisualEvents();
    renderBattleState();
  }

  function processVisualEvents() {
    if (!game) return;
    const evs = drainMatchEvents(game);
    const redDeaths = [];
    let redFaceDmg = 0;
    let blueFaceDmg = 0;
    let redMinionDmg = 0;
    let blueBigSummon = false;
    let blueArmorGain = 0;
    let blueHumanPlay = false;

    evs.forEach((ev) => {
      if (ev.kind === 'auto_ritual') {
        audio.playSpark();
        lastActionBanner = `${ev.icon || '🪙'} Auto-cast ${ev.cardName} to pay for ${ev.forCardName || 'play'}!`;
        spawnFloater(`${ev.icon || '🪙'} AUTO ${ev.cardName}!`, { color: '#fde047' });
      } else if (ev.kind === 'card_play') {
        audio.playClick();
        lastActionBanner = `${ev.icon || '🃏'} ${game.seats[ev.seatId]?.name || ''} played ${ev.cardName}!`;
        if (ev.seatId === 'p1') blueHumanPlay = true;
      } else if (ev.kind === 'summon') {
        audio.playArcadeFoley?.('squash_slam');
        if (ev.team === 'blue') {
          const m = game.teams.blue.board.find((x) => x.uid === ev.minionUid);
          if (m && (m.atk || 0) >= 6) blueBigSummon = true;
        }
      } else if (ev.kind === 'minion_die') {
        if (ev.team === 'red') redDeaths.push(ev);
      } else if (ev.kind === 'hero_power') {
        audio.playSpark();
        lastActionBanner = `⚡ ${game.seats[ev.seatId]?.name || ''} cast ${ev.icon} ${ev.name}!`;
        if (ev.seatId === 'p1') blueHumanPlay = true;
      } else if (ev.kind === 'dmg_face') {
        audio.playArcadeFoley?.('ko_boom');
        if (ev.team === 'red') redFaceDmg += Number(ev.amount) || 0;
        else if (ev.team === 'blue') blueFaceDmg += Number(ev.amount) || 0;
        const faceEl = container.querySelector(ev.team === 'red' ? '#hs-red-face' : '#hs-blue-face');
        const r = faceEl?.getBoundingClientRect();
        spawnFloater(`💥 -${ev.amount}`, {
          color: ev.team === 'red' ? '#fef08a' : '#fb7185',
          x: r ? r.left + r.width * 0.5 : undefined,
          y: r ? r.top + 12 : undefined
        });
      } else if (ev.kind === 'dmg_minion') {
        audio.playArcadeFoley?.('laser_fire');
        if (ev.team === 'red') redMinionDmg += Number(ev.amount) || 0;
        const mEl = container.querySelector(`[data-minion-uid="${ev.minionUid}"]`);
        const r = mEl?.getBoundingClientRect();
        if (r) spawnFloater(`-${ev.amount}`, { color: '#fb7185', x: r.left + r.width * 0.5, y: r.top });
      } else if (ev.kind === 'shield_pop') {
        audio.playArcadeFoley?.('jewel_match', 4);
        const mEl = container.querySelector(`[data-minion-uid="${ev.minionUid}"]`);
        const r = mEl?.getBoundingClientRect();
        if (r) spawnFloater('✨ SHIELD!', { color: '#fef08a', x: r.left + r.width * 0.5, y: r.top });
      } else if (ev.kind === 'heal_face') {
        audio.playSuccess();
        const faceEl = container.querySelector(ev.team === 'red' ? '#hs-red-face' : '#hs-blue-face');
        const r = faceEl?.getBoundingClientRect();
        if (r) spawnFloater(`💚 +${ev.amount} HP`, { color: '#6ee7b7', x: r.left + r.width * 0.5, y: r.top });
      } else if (ev.kind === 'armor_face') {
        audio.playArcadeFoley?.('jewel_match', 3);
        if (ev.team === 'blue') blueArmorGain += Number(ev.amount) || 0;
        const faceEl = container.querySelector(ev.team === 'red' ? '#hs-red-face' : '#hs-blue-face');
        const r = faceEl?.getBoundingClientRect();
        if (r) spawnFloater(`🛡️ +${ev.amount}`, { color: '#93c5fd', x: r.left + r.width * 0.5, y: r.top });
      } else if (ev.kind === 'game_over') {
        handleMatchFinished(ev.winner === 'blue');
      }
    });

    if (hype && game.phase === 'playing') {
      hype.setMatchState({
        myHp: game.teams.blue.hp,
        myMaxHp: game.teams.blue.maxHp,
        enemyHp: game.teams.red.hp,
        enemyMaxHp: game.teams.red.maxHp
      });
      if (blueFaceDmg >= 5) {
        hype.onPlayerHurt({
          amount: blueFaceDmg,
          myHp: game.teams.blue.hp,
          myMaxHp: game.teams.blue.maxHp,
          sourceName: game.seats.e1?.heroName || 'Rival'
        });
        if (game.teams.blue.hp > 0 && game.teams.blue.hp <= 15) {
          hype.tactical('card_low_hp', { cooldownMs: 18000 });
        }
      }
      // Helpful Hearthstone Lethal Detector!
      if (game.turnTeam === 'blue') {
        const hasEnemyTaunt = game.teams.red.board.some((m) => m.taunt);
        if (!hasEnemyTaunt) {
          const readyAtk = game.teams.blue.board
            .filter((m) => m.attacksLeft > 0 && !m.frozen && !m.rushOnlyMinions && m.atk > 0)
            .reduce((s, m) => s + m.atk, 0);
          if (readyAtk >= game.teams.red.hp + (game.teams.red.armor || 0) && readyAtk > 0) {
            hype.tactical('card_lethal', { cooldownMs: 16000 });
          }
        }
      }
      if (redDeaths.length > 0) {
        const wipe = game.teams.red.board.length === 0 && redDeaths.length >= 2;
        hype.onKill({
          count: redDeaths.length,
          wipe,
          victimName: redDeaths[0]?.name || 'Enemy Minion',
          killerName: p1Name
        });
      }
      if (redFaceDmg > 0) {
        hype.onDamage({ amount: redFaceDmg, isFace: true, sourceName: game.seats.p1.heroName, singleThreshold: 5, burstThreshold: 8, massiveThreshold: 12 });
      } else if (redMinionDmg >= 5) {
        hype.onDamage({ amount: redMinionDmg, isFace: false, singleThreshold: 6, burstThreshold: 9, massiveThreshold: 14 });
      }
      if (redDeaths.length === 0 && redFaceDmg < 5) {
        if (blueBigSummon) {
          hype.onGoodMove({ kind: 'big_play', forceFlirt: true });
        } else if (blueArmorGain >= 6) {
          hype.onGoodMove({ kind: 'block' });
        } else if (blueHumanPlay) {
          hype.onGoodMove({ kind: 'good_move' });
        }
      }
    }
  }

  function handleMatchFinished(won) {
    if (finished) return;
    finished = true;
    clearAiTimer();
    pendingAction = null;
    recordMatchStreakOutcome('arcade_hearthstone_2v2', Boolean(won));
    if (won) {
      hype?.onVictory();
      audio.playArcadeFoley?.('victory_fanfare');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.4, 38);
      screenAuraFlash?.('gold');
    } else {
      hype?.onDefeat();
      audio.playWarning();
    }
    const hpBonus = Math.round((game.teams.blue.hp / game.teams.blue.maxHp) * 28);
    const dmgBonus = Math.min(20, Math.round((game.seats.p1.dmgDealt + game.seats.p2.dmgDealt) / 4));
    const score = won ? Math.min(100, 68 + hpBonus + Math.round(dmgBonus * 0.4)) : Math.max(32, 34 + dmgBonus);
    const grade = gradeFromScore(score);

    if (!completionSent && typeof onComplete === 'function') {
      completionSent = true;
      const combo = getActiveHsComboInfo(activeBattleP1HeroId || selectedP1HeroId, activeBattleP2HeroId || selectedP2HeroId);
      // Show official Ranked MMR Delta + Leaderboard + Next Match receipt after brief victory flourish!
      const summary = `${game.seats.p1.heroIcon} ${game.seats.p1.heroName} & ${game.seats.p2.heroIcon} ${game.seats.p2.heroName} ${won ? 'defeated' : 'fell to'} ${game.seats.e1.heroName} & ${game.seats.e2.heroName} in ${game.turnNum} turns (Blue HP ${game.teams.blue.hp}/${game.teams.blue.maxHp} · Red HP ${game.teams.red.hp}/${game.teams.red.maxHp}).`;
      const payload = {
        pct: score,
        grade,
        won,
        coopBonus: p2HumanMode,
        mmrComboKey: combo.key,
        mmrComboLabel: combo.label,
        teamMmr: mmr,
        opponentMmr: enemyMmr,
        alreadyVoicedOutcome: true,
        outcomeSummary: summary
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
      pendingCompleteTimer = setTimeout(flushResult, 1350);
    }
  }

  function isBlueHumanTurn() {
    if (!game || game.phase !== 'playing') return false;
    return game.turnTeam === 'blue' && !blueEndTurnInProgress && !autoAttackInProgress;
  }

  function runAutoAttackAll({ endTurnAfter = false } = {}) {
    if (!isBlueHumanTurn() || paused || finished || destroyed) return;
    const readyCount = game.teams.blue.board.filter((m) => getValidAttackTargets(game, m).length > 0).length;
    if (!readyCount) {
      if (endTurnAfter) runPartnerAiWrapUpThenEndTurn();
      else audio.playWarning();
      return;
    }
    clearAutoEndTimer();
    pendingAction = null;
    autoAttackInProgress = true;
    lastActionBanner = `⚔️ Auto-Combat attacking with ${readyCount} ready minion${readyCount > 1 ? 's' : ''}…`;
    audio.playSpark();
    renderBattleState();

    const stepAtk = () => {
      clearAiTimer();
      if (destroyed || !game || game.phase !== 'playing') {
        autoAttackInProgress = false;
        return;
      }
      if (paused) {
        aiTimer = setTimeout(stepAtk, 300);
        return;
      }
      let didHit = false;
      try {
        didHit = executeSingleAutoAttack(game, 'blue');
        processVisualEvents();
      } catch (err) {
        console.error('[Hearthstone2v2] auto-attack error:', err);
        autoAttackInProgress = false;
        renderBattleState();
        return;
      }
      if (game.phase !== 'playing') {
        autoAttackInProgress = false;
        renderBattleState();
        return;
      }
      if (didHit) {
        renderBattleState();
        aiTimer = setTimeout(stepAtk, 190);
      } else {
        autoAttackInProgress = false;
        lastActionBanner = '⚔️ All ready minions attacked!';
        if (endTurnAfter) {
          runPartnerAiWrapUpThenEndTurn();
        } else {
          renderBattleState();
        }
      }
    };
    stepAtk();
  }

  function runPartnerAiWrapUpThenEndTurn() {
    if (!game || game.phase !== 'playing' || destroyed) return;
    if (p2HumanMode || game.turnTeam !== 'blue') {
      finishBlueTurnToRed();
      return;
    }
    blueEndTurnInProgress = true;
    pendingAction = null;
    const stepP2 = () => {
      clearAiTimer();
      if (destroyed || !game || game.phase !== 'playing') {
        blueEndTurnInProgress = false;
        return;
      }
      if (paused) {
        aiTimer = setTimeout(stepP2, 350);
        return;
      }
      let didAct = false;
      try {
        const skill = Math.max(0.58, aiProfile.skill);
        didAct = executeSingleAiAction(game, 'p2', skill, { allowBoardAttacks: true });
        processVisualEvents();
        renderBattleState();
      } catch (err) {
        console.error('[Hearthstone2v2] partner AI step error:', err);
        blueEndTurnInProgress = false;
        renderBattleState();
        return;
      }
      if (game.phase !== 'playing') {
        blueEndTurnInProgress = false;
        return;
      }
      if (didAct) {
        aiTimer = setTimeout(stepP2, 380);
      } else {
        aiTimer = setTimeout(() => {
          blueEndTurnInProgress = false;
          if (!destroyed && game && game.phase === 'playing') finishBlueTurnToRed();
        }, 280);
      }
    };
    stepP2();
  }

  function letPartnerAiCastNow() {
    if (!isBlueHumanTurn() || p2HumanMode || paused || finished) return;
    const skill = Math.max(0.58, aiProfile.skill);
    let count = 0;
    for (let i = 0; i < 6; i++) {
      if (game.phase !== 'playing') break;
      if (!executeSingleAiAction(game, 'p2', skill, { allowBoardAttacks: false })) break;
      count += 1;
    }
    if (count > 0) {
      processVisualEvents();
      audio.playSpark();
    } else {
      audio.playWarning();
      lastActionBanner = `🤖 ${game.seats.p2.name} has no playable cards with ${game.teams.blue.mana} Shared Mana.`;
    }
    renderBattleState();
  }

  function finishBlueTurnToRed() {
    if (!game || game.phase !== 'playing' || destroyed) return;
    pendingAction = null;
    endTeamTurn(game);
    processVisualEvents();
    renderBattleState();
    if (game.phase !== 'playing') return;
    if (game.turnTeam === 'red') {
      lastActionBanner = `👹 Turn ${game.turnNum} · Evil Duo Simultaneous Turn (${game.teams.red.mana} Shared Mana)…`;
      renderBattleState();
      scheduleRedAiStep();
    }
  }

  function scheduleRedAiStep() {
    clearAiTimer();
    if (!game || game.phase !== 'playing' || destroyed || game.turnTeam !== 'red') return;

    aiTimer = setTimeout(() => {
      if (destroyed || !game || game.phase !== 'playing' || paused) {
        if (paused && !destroyed) scheduleRedAiStep();
        return;
      }
      let didAct = false;
      try {
        didAct = executeTeamAiAction(game, 'red', aiProfile.skill);
        processVisualEvents();
        renderBattleState();
      } catch (err) {
        console.error('[Hearthstone2v2] red AI step error:', err);
        didAct = false;
      }
      if (game.phase !== 'playing') return;
      if (didAct) {
        scheduleRedAiStep();
      } else {
        aiTimer = setTimeout(() => {
          if (destroyed || !game || game.phase !== 'playing') return;
          endTeamTurn(game);
          processVisualEvents();
          lastActionBanner = `☀️ Turn ${game.turnNum} · Simultaneous Blue Turn — ${game.teams.blue.mana}/${game.teams.blue.maxMana} Shared Mana!`;
          renderBattleState();
        }, 320);
      }
    }, 410);
  }

  // =========================================================================
  // 3. INTERACTIVE TARGETING & SIMULTANEOUS PLAYER ACTIONS
  // =========================================================================
  function handleSuggestAllyHsCard(seatId, cardUid) {
    if (!game || game.phase !== 'playing') return;
    const seat = game.seats[seatId];
    if (!seat) return;
    const card = seat.hand.find((c) => c.uid === cardUid);
    if (!card) return;

    if (isPureTempManaCard(card)) {
      audio.playClick();
      lastActionBanner = `🪙 ${seat.name}: "${card.name} auto-plays automatically whenever we need the extra mana!"`;
      hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: false, reason: 'auto_ritual' });
      renderBattleState();
      return;
    }

    if (!isBlueHumanTurn()) {
      audio.playWarning();
      lastActionBanner = `💬 ${seat.name} can't play ${card.name} during Evil's turn!`;
      hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: false, reason: 'phase' });
      renderBattleState();
      return;
    }

    if (canPlayCard(game, seatId, card)) {
      const needT = cardNeedsTarget(card, game, seatId);
      const smartTgt = needT ? chooseSmartTargetForHsCard(game, seatId, card) : null;
      if (needT && !smartTgt) {
        audio.playWarning();
        lastActionBanner = `💬 ${seat.name}: "No valid target for ${card.name} right now!"`;
        hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: false, reason: 'target' });
        renderBattleState();
        return;
      }
      if (playCardFromHand(game, seatId, card.uid, smartTgt)) {
        audio.playSpark();
        lastActionBanner = `💋 ${seat.name} played ${card.icon} ${card.name} right on your cue!`;
        processVisualEvents();
        hype?.onCardSuggested({ cardName: card.name, cardIcon: card.icon, accepted: true });
        renderBattleState();
        return;
      }
    }

    const noTargetOrFull =
      (card.kind === 'minion' && game.teams.blue.board.length >= 12) ||
      (card.kind === 'spell' && card.target === 'enemy_minion' && game.teams.red.board.length === 0) ||
      (card.kind === 'spell' && card.target === 'ally_minion' && game.teams.blue.board.length === 0);
    audio.playWarning();
    lastActionBanner = noTargetOrFull
      ? `💬 ${seat.name}: "No open target/slot for ${card.name} yet!"`
      : `💬 ${seat.name}: "Need a little more Shared Mana for ${card.name}!"`;
    hype?.onCardSuggested({
      cardName: card.name,
      cardIcon: card.icon,
      accepted: false,
      reason: noTargetOrFull ? 'target' : 'mana'
    });
    renderBattleState();
  }

  function onHandCardClicked(seatId, cardUid) {
    if (paused || finished) return;
    const seat = game.seats[seatId];
    if (!seat) return;
    if (!seat.isHuman) {
      handleSuggestAllyHsCard(seatId, cardUid);
      return;
    }
    if (!isBlueHumanTurn()) return;
    if (p2HumanMode && (seatId === 'p1' || seatId === 'p2')) kbSeatId = seatId;
    const card = seat.hand.find((c) => c.uid === cardUid);
    if (!card || !canPlayCard(game, seatId, card)) {
      audio.playWarning();
      if (card && isPureTempManaCard(card)) {
        lastActionBanner = `🪙 ${card.name} auto-plays automatically ONLY when needed to pay for another card!`;
        renderBattleState();
      }
      return;
    }
    const needT = cardNeedsTarget(card, game, seatId);
    if (needT) {
      if (pendingAction?.type === 'card' && pendingAction.cardUid === cardUid) {
        pendingAction = null;
        lastActionBanner = `Cancelled ${card.icon} ${card.name} targeting.`;
      } else {
        pendingAction = { seatId, type: 'card', cardUid, targetMode: needT };
        lastActionBanner = needT === 'ally_minion'
          ? `🎯 Click a friendly minion to cast ${card.icon} ${card.name}!`
          : needT === 'enemy_minion'
          ? `🎯 Click an enemy minion to cast ${card.icon} ${card.name}!`
          : `🎯 Click an enemy minion or Enemy Face for ${card.icon} ${card.name}!`;
        audio.playClick();
      }
      renderBattleState();
      return;
    }
    const ok = playCardFromHand(game, seatId, cardUid, null);
    pendingAction = null;
    if (!ok) audio.playWarning();
    processVisualEvents();
    renderBattleState();
  }

  function handleSuggestAllyHeroPower(seatId) {
    if (!game || game.phase !== 'playing') return;
    const seat = game.seats[seatId];
    if (!seat || !seat.heroPower) return;
    const hp = seat.heroPower;
    const hpCost = hp.cost || 2;

    if (!isBlueHumanTurn()) {
      audio.playWarning();
      lastActionBanner = `💬 ${seat.name} can't use ${hp.icon} ${hp.name} during Evil's turn!`;
      hype?.onHeroPowerSuggested({ powerName: hp.name, powerIcon: hp.icon, accepted: false, reason: 'phase' });
      renderBattleState();
      return;
    }

    if (seat.heroPowerUsed) {
      audio.playWarning();
      lastActionBanner = `💬 ${seat.name}: "Already used ${hp.icon} ${hp.name} this turn — ready again next turn!"`;
      hype?.onHeroPowerSuggested({ powerName: hp.name, powerIcon: hp.icon, accepted: false, reason: 'heropower_used' });
      renderBattleState();
      return;
    }

    if (canUseHeroPower(game, seatId)) {
      const smartTgt = chooseSmartTargetForHsHeroPower(game, seatId, Math.max(0.75, aiProfile.skill));
      if (useHeroPower(game, seatId, smartTgt)) {
        audio.playSpark();
        lastActionBanner = `⚡💋 ${seat.name} fired ${hp.icon} ${hp.name} right on your cue!`;
        processVisualEvents();
        if (game.phase === 'playing') {
          hype?.onHeroPowerSuggested({ powerName: hp.name, powerIcon: hp.icon, accepted: true });
        }
        renderBattleState();
        return;
      }
    }

    const boardFull = hp.kind === 'summon' && game.teams.blue.board.length >= HS_MAX_BOARD;
    audio.playWarning();
    lastActionBanner = boardFull
      ? `💬 ${seat.name}: "Our ${HS_MAX_BOARD}-slot board is full for ${hp.name}!"`
      : `💬 ${seat.name}: "Need ${hpCost} Shared Mana for ${hp.icon} ${hp.name}!"`;
    hype?.onHeroPowerSuggested({
      powerName: hp.name,
      powerIcon: hp.icon,
      accepted: false,
      reason: boardFull ? 'target' : 'mana'
    });
    renderBattleState();
  }

  function onHeroPowerClicked(seatId = 'p1') {
    if (paused || finished) return;
    const seat = game.seats[seatId];
    if (!seat) return;
    if (!seat.isHuman) {
      handleSuggestAllyHeroPower(seatId);
      return;
    }
    if (!isBlueHumanTurn()) return;
    if (!canUseHeroPower(game, seatId)) {
      audio.playWarning();
      return;
    }
    const needT = heroPowerNeedsTarget(game, seatId);
    if (needT) {
      if (pendingAction?.type === 'heropower' && pendingAction.seatId === seatId) {
        pendingAction = null;
        lastActionBanner = `Cancelled ${seat.heroPower.icon} ${seat.heroPower.name} targeting.`;
      } else {
        pendingAction = { seatId, type: 'heropower', targetMode: needT };
        lastActionBanner = needT === 'ally_minion'
          ? `🎯 Click a friendly minion for ${seat.heroPower.icon} ${seat.heroPower.name}!`
          : `🎯 Click an enemy minion or Enemy Face for ${seat.heroPower.icon} ${seat.heroPower.name}!`;
        audio.playClick();
      }
      renderBattleState();
      return;
    }
    const ok = useHeroPower(game, seatId, null);
    pendingAction = null;
    if (!ok) audio.playWarning();
    processVisualEvents();
    renderBattleState();
  }

  function onFriendlyMinionClicked(uid, actorSeatId = null) {
    if (!isBlueHumanTurn() || paused || finished) return;
    // If targeting a friendly buff spell or Hero Power!
    if (pendingAction && pendingAction.targetMode === 'ally_minion') {
      const sid = pendingAction.seatId || actorSeatId || 'p1';
      if (pendingAction.type === 'card') {
        playCardFromHand(game, sid, pendingAction.cardUid, { kind: 'ally_minion', uid });
      } else if (pendingAction.type === 'heropower') {
        useHeroPower(game, sid, { kind: 'ally_minion', uid });
      }
      pendingAction = null;
      processVisualEvents();
      renderBattleState();
      return;
    }
    const m = game.teams.blue.board.find((x) => x.uid === uid);
    if (!m || m.attacksLeft <= 0 || m.frozen || m.atk <= 0) {
      audio.playWarning();
      return;
    }
    if (pendingAction?.type === 'attack' && pendingAction.attackerUid === uid) {
      pendingAction = null;
    } else {
      pendingAction = { seatId: actorSeatId || m.ownerSeat || 'p1', type: 'attack', attackerUid: uid };
      audio.playClick();
    }
    renderBattleState();
  }

  function onEnemyMinionClicked(uid) {
    if (!isBlueHumanTurn() || paused || finished || !pendingAction) return;
    const sid = pendingAction.seatId || 'p1';
    if (pendingAction.type === 'attack') {
      const ok = executeMinionAttack(game, pendingAction.attackerUid, { kind: 'minion', uid });
      if (!ok) {
        audio.playWarning();
        lastActionBanner = '🛡️ Must attack a TAUNT minion first!';
        renderBattleState();
        return;
      }
      pendingAction = null;
      processVisualEvents();
      renderBattleState();
    } else if (pendingAction.type === 'card' && (pendingAction.targetMode === 'enemy_minion' || pendingAction.targetMode === 'enemy_any')) {
      playCardFromHand(game, sid, pendingAction.cardUid, { kind: 'enemy_minion', uid });
      pendingAction = null;
      processVisualEvents();
      renderBattleState();
    } else if (pendingAction.type === 'heropower' && pendingAction.targetMode === 'enemy_any') {
      useHeroPower(game, sid, { kind: 'enemy_minion', uid });
      pendingAction = null;
      processVisualEvents();
      renderBattleState();
    }
  }

  function onEnemyFaceClicked() {
    if (!isBlueHumanTurn() || paused || finished || !pendingAction) return;
    const sid = pendingAction.seatId || 'p1';
    if (pendingAction.type === 'attack') {
      const ok = executeMinionAttack(game, pendingAction.attackerUid, { kind: 'face', team: 'red' });
      if (!ok) {
        audio.playWarning();
        lastActionBanner = '🛡️ Taunt or Rush blocks Face! Attack an enemy minion first.';
        renderBattleState();
        return;
      }
      pendingAction = null;
      processVisualEvents();
      renderBattleState();
    } else if (pendingAction.type === 'card' && pendingAction.targetMode === 'enemy_any') {
      playCardFromHand(game, sid, pendingAction.cardUid, { kind: 'face', team: 'red' });
      pendingAction = null;
      processVisualEvents();
      renderBattleState();
    } else if (pendingAction.type === 'heropower' && pendingAction.targetMode === 'enemy_any') {
      useHeroPower(game, sid, { kind: 'face', team: 'red' });
      pendingAction = null;
      processVisualEvents();
      renderBattleState();
    }
  }

  // =========================================================================
  // 4. BATTLE STAGE SHELL + REACTIVE RENDERER
  // =========================================================================
  function renderBattleShell() {
    container.innerHTML = `
      <div class="hs2-root hs2-battle-stage aaa-studio-stage">
        ${renderMgQolToolbarHtml({
          gameId: 'arcade_hearthstone_2v2',
          title: 'Velvet Hearthstone 2v2',
          showCoopBar: false,
          extraButtonsHtml: `<button type="button" class="btn btn-ghost btn-xs" id="hs-battle-balance-lab" title="Inspect Versioned Stats & Auto-Balance Lab (Current match locked to Patch v${game?.balanceSnapshot?.patchVersion || 0})">📊 Balance v${game?.balanceSnapshot?.patchVersion || 0}</button><button type="button" class="btn btn-ghost btn-xs" id="hs-change-classes-btn">🎭 Classes</button>`
        })}
        <div id="hs-arena-mount" class="hs2-arena-mount"></div>
      </div>
    `;

    if (typeof unbindToolbar === 'function') {
      try { unbindToolbar(); } catch {}
    }
    unbindToolbar = bindMgQolToolbar(container, {
      gameId: 'arcade_hearthstone_2v2',
      title: 'Velvet Hearthstone 2v2',
      onPauseChange: (p) => {
        paused = p;
        if (paused) clearAutoEndTimer();
        else scheduleAutoEndIfNoActions();
      },
      onRestart: () => startNewBattle(),
      onQuit: () => {
        cleanupHearthstone2v2();
        document.querySelector('[data-close-modal]')?.click();
      }
    });

    container.querySelector('#hs-change-classes-btn')?.addEventListener('click', () => {
      audio.playClick();
      renderClassSelect();
    });
    container.querySelector('#hs-battle-balance-lab')?.addEventListener('click', () => {
      audio.playClick();
      openBalanceLabOverlay({ gameId: 'hearthstone', activeRunSnapshot: game?.balanceSnapshot || null });
    });
  }

  function renderBattleState() {
    const mount = container.querySelector('#hs-arena-mount');
    if (!mount || !game) return;

    const blue = game.teams.blue;
    const red = game.teams.red;
    const p1 = game.seats.p1;
    const p2 = game.seats.p2;
    sortHsSeatHand(game, 'p1');
    sortHsSeatHand(game, 'p2');
    const e1 = game.seats.e1;
    const e2 = game.seats.e2;
    const humanTurn = isBlueHumanTurn();

    // Compute valid highlighted targets if a player is currently aiming an attack / spell / hero power!
    const validEnemyMinionUids = new Set();
    const validAllyMinionUids = new Set();
    let validEnemyFace = false;

    if (humanTurn && pendingAction) {
      if (pendingAction.type === 'attack') {
        const att = blue.board.find((m) => m.uid === pendingAction.attackerUid);
        if (att) {
          getValidAttackTargets(game, att).forEach((t) => {
            if (t.kind === 'face') validEnemyFace = true;
            else validEnemyMinionUids.add(t.uid);
          });
        }
      } else if (pendingAction.targetMode === 'enemy_any') {
        validEnemyFace = true;
        red.board.forEach((m) => validEnemyMinionUids.add(m.uid));
      } else if (pendingAction.targetMode === 'enemy_minion') {
        red.board.forEach((m) => validEnemyMinionUids.add(m.uid));
      } else if (pendingAction.targetMode === 'ally_minion') {
        blue.board.forEach((m) => validAllyMinionUids.add(m.uid));
      }
    }

    const padReadyList = humanTurn ? blue.board.filter((m) => m.attacksLeft > 0 && !m.frozen && m.atk > 0) : [];
    const p1PadCardUid = pad1Active && !pendingAction && pad1Zone === 'hand' && p1.hand.length
      ? p1.hand[pad1Idx % p1.hand.length].uid
      : null;
    const p2PadCardUid = p2HumanMode && pad2Active && !pendingAction && pad2Zone === 'hand' && p2.hand.length
      ? p2.hand[pad2Idx % p2.hand.length].uid
      : null;
    const padFocusedMinionUid =
      (pad1Active && !pendingAction && pad1Zone === 'board' && padReadyList.length
        ? padReadyList[pad1Idx % padReadyList.length].uid
        : null) ||
      (p2HumanMode && pad2Active && !pendingAction && pad2Zone === 'board' && padReadyList.length
        ? padReadyList[pad2Idx % padReadyList.length].uid
        : null);

    const validTargetsOrdered = [];
    if (validEnemyFace) validTargetsOrdered.push({ kind: 'face' });
    red.board.forEach((m) => { if (validEnemyMinionUids.has(m.uid)) validTargetsOrdered.push({ kind: 'enemy_minion', uid: m.uid }); });
    blue.board.forEach((m) => { if (validAllyMinionUids.has(m.uid)) validTargetsOrdered.push({ kind: 'ally_minion', uid: m.uid }); });
    const padFocusedTarget = (pad1Active || pad2Active) && pendingAction && validTargetsOrdered.length
      ? validTargetsOrdered[padTargetIdx % validTargetsOrdered.length]
      : null;

    const readyAttackCount = humanTurn
      ? blue.board.filter((m) => getValidAttackTargets(game, m).length > 0).length
      : 0;
    const p2AiCanCast =
      humanTurn &&
      !p2HumanMode &&
      (p2.hand.some((c) => canPlayCard(game, 'p2', c)) || canUseHeroPower(game, 'p2'));
    const gemCount = Math.max(10, blue.maxMana || 10);

    const renderBlueHandPane = (seat, slotNum) => {
      const isP1 = slotNum === 1;
      const isHuman = Boolean(seat.isHuman);
      const isKbFocus = isHuman && (!p2HumanMode || kbSeatId === seat.id);
      const hpCanCast = humanTurn && canUseHeroPower(game, seat.id);
      const hpReady = isHuman && hpCanCast;
      const allyHpReady = !isHuman && hpCanCast;
      const hpSel = pendingAction?.type === 'heropower' && pendingAction.seatId === seat.id;
      const hpCost = seat.heroPower.cost || 2;
      const padCurUid = isP1 ? p1PadCardUid : p2PadCardUid;
      return `
        <div class="hs2-hand-pane ${isP1 ? 'is-p1' : 'is-p2'} ${isHuman ? 'is-human' : 'is-ai'} ${isKbFocus && p2HumanMode ? 'is-kb-focus' : ''}">
          <div class="hs2-pane-top">
            <div class="row" style="gap:6px;align-items:center;min-width:0;">
              ${renderKawaiiHeroSvg(seat.heroVisualId || seat.heroId, { size: 36, active: humanTurn && isHuman })}
              <div style="min-width:0;">
                <div class="hs2-hname">
                  ${
                    p2HumanMode
                      ? `<button type="button" class="hs2-seat-tab ${isP1 ? 'is-p1' : 'is-p2'} ${isKbFocus ? 'is-on' : ''}" data-hs-focus-seat="${seat.id}">${isP1 ? 'P1' : 'P2'} · ${esc(seat.heroIcon)} ${esc(seat.heroName)}</button>`
                      : `<span class="hs2-seat-tab ${isP1 ? 'is-p1' : 'is-p2'} is-on">${isP1 ? 'P1' : 'P2'} · ${esc(seat.heroIcon)} ${esc(seat.heroName)} ${isHuman ? '🎮' : '🤖 AI'}</span>`
                  }
                </div>
                <div class="hs2-hsub">${esc(seat.name)} · 🃏${seat.hand.length} · 📚${seat.deck.length}${!isHuman ? ' · 💡 Click card or Hero Power to advise!' : ''}</div>
              </div>
            </div>
            <button type="button"
              class="hs2-heropower-btn is-compact ${hpReady ? 'is-ready' : ''} ${allyHpReady ? 'is-ally-ready is-suggestable' : !isHuman ? 'is-ally-dim is-suggestable' : ''} ${seat.heroPowerUsed ? 'is-used' : ''} ${hpSel ? 'is-selected' : ''}"
              data-hero-power-seat="${seat.id}"
              ${isHuman && !hpReady ? 'disabled' : ''}
              title="${esc(seat.heroPower.name)} (${hpCost}💎): ${esc(seat.heroPower.desc)}${!isHuman ? (seat.heroPowerUsed ? ` — Already used this turn (click to talk to ${esc(seat.name)}!)` : ` — Click [G / LT] to advise ${esc(seat.name)} to use her Hero Power right now!`) : ''}">
              <span class="hs2-hp-cost">${seat.heroPowerUsed ? '✓' : `${hpCost}💎`}</span>
              <span class="hs2-hp-ico">${!isHuman && !seat.heroPowerUsed ? '💬' : ''}${esc(seat.heroPower.icon)}</span>
              <span class="hs2-hp-title">${esc(seat.heroPower.name)}${seat.heroPower._balanceRev > 0 ? ` ⚖️v${seat.heroPower._balanceRev}` : ''}</span>
            </button>
          </div>

          <div class="hs2-hand-tray is-pane-tray">
            ${seat.hand.map((c, idx) => {
              const isAutoMana = isPureTempManaCard(c);
              const canCast = !isAutoMana && canPlayCard(game, seat.id, c);
              const playable = humanTurn && isHuman && canCast;
              const autoPlan = playable ? findAutoTempManaPlan(game, seat.id, c.cost, { excludeCardUid: c.uid }) : null;
              const usesAutoCoin = Boolean(autoPlan?.autoCards?.length > 0);
              const autoCoinAttr = usesAutoCoin ? autoPlan.autoCards.map((a) => a.cardUid).join(',') : '';
              const isSel = pendingAction?.type === 'card' && pendingAction.cardUid === c.uid;
              const padCls = padCurUid === c.uid ? (isP1 ? 'is-pad-cursor' : 'is-pad-cursor-p2') : '';
              return `
                <button type="button"
                  class="hs2-hand-card ${c.kind === 'spell' ? 'is-spell' : 'is-minion'} ${isAutoMana ? 'is-auto-ritual' : ''} ${usesAutoCoin ? 'is-uses-ritual' : ''} ${isHuman ? (playable ? 'is-playable' : '') : (canCast ? 'is-ally-preview is-ally-ready is-suggestable' : 'is-ally-preview is-suggestable')} ${isSel ? 'is-selected' : ''} ${padCls}"
                  data-hand-card="${esc(c.uid)}" data-hand-seat="${seat.id}" data-hand-idx="${idx}"
                  ${autoCoinAttr ? `data-hs-autorituals="${esc(autoCoinAttr)}"` : ''}
                  title="${esc(c.name)} — ${esc(c.desc)}${isAutoMana ? ' (Auto-plays automatically ONLY when needed to pay for another card!)' : ''}${usesAutoCoin ? ' (Playable! Auto-pops Velvet Coin to pay!)' : ''}${!isHuman ? ' — Click to suggest your AI Ally plays this now!' : ''}"
                  style="--card-col:${c.classAccent || '#fde047'};">
                  <div class="hs2-c-top">
                    <span class="hs2-c-mana">${c.cost}</span>
                    <span class="hs2-c-type">${isAutoMana ? '🪙 AUTO-MANA' : usesAutoCoin ? '🪙 AUTO-COIN' : isKbFocus ? `[${idx + 1}] ` : !isHuman ? '💬 ' : ''}${isAutoMana || usesAutoCoin ? '' : c.kind === 'spell' ? '✨ Spell' : '⚔️ Minion'}</span>
                  </div>
                  <div class="hs2-c-art">${esc(c.icon)}</div>
                  <div class="hs2-c-name">${esc(c.name)}${c._balanceRev > 0 ? ` <span style="font-size:0.62rem;color:#e9d5ff;">⚖️v${c._balanceRev}</span>` : ''}</div>
                  <div class="hs2-c-desc">${esc(c.desc)}</div>
                  ${c.kind === 'minion' ? `
                    <div class="hs2-c-stats">
                      <span class="hs2-gem-atk">⚔️${c.atk}</span>
                      <span class="hs2-gem-hp">❤️${c.hp}</span>
                    </div>
                  ` : ''}
                </button>
              `;
            }).join('') || `<div class="muted" style="padding:14px;font-size:0.74rem;">Hand Empty · Deck: ${seat.deck.length} left</div>`}
          </div>
        </div>
      `;
    };

    const oppDiff = enemyMmr - mmr;
    const oppDiffTxt = oppDiff > 0 ? `+${oppDiff}` : `${oppDiff}`;
    const oppDiffCol = oppDiff >= 30 ? '#fda4af' : oppDiff <= -30 ? '#86efac' : '#fde047';
    const streakChip =
      (mmrMatchup?.winStreak || 0) >= 2
        ? `<span class="mmr-streak-chip">🔥 ${mmrMatchup.winStreak}W</span>`
        : '';

    mount.innerHTML = `
      <!-- ENEMY RED SQUAD BAR (SHARED 50 HP + SHARED RED MANA!) -->
      <div class="hs2-hero-strip is-red">
        <div class="hs2-duo-avatars">
          <div class="hs2-mini-hero ${game.turnTeam === 'red' ? 'is-active-turn' : ''}">
            ${evilDuo?.[0]?.portrait ? `<img class="mtg-opp-mini-ava" src="${esc(evilDuo[0].portrait)}" alt="${esc(e1.name)}" style="width:36px;height:36px;" onerror="this.style.display='none'" />` : renderKawaiiHeroSvg(e1.heroId, { size: 44, active: game.turnTeam === 'red' })}
            <div>
              <div class="hs2-hname">${esc(evilDuo?.[0]?.flag || e1.heroIcon)} ${esc(e1.name)} <small class="dim">(${esc(e1.heroName)})</small></div>
              <div class="hs2-hsub">🃏 ${e1.hand.length}</div>
            </div>
          </div>
          <div class="hs2-mini-hero ${game.turnTeam === 'red' ? 'is-active-turn' : ''}">
            ${evilDuo?.[1]?.portrait ? `<img class="mtg-opp-mini-ava" src="${esc(evilDuo[1].portrait)}" alt="${esc(e2.name)}" style="width:36px;height:36px;" onerror="this.style.display='none'" />` : renderKawaiiHeroSvg(e2.heroId, { size: 44, active: game.turnTeam === 'red' })}
            <div>
              <div class="hs2-hname">${esc(evilDuo?.[1]?.flag || e2.heroIcon)} ${esc(e2.name)} <small class="dim">(${esc(e2.heroName)})</small></div>
              <div class="hs2-hsub">🃏 ${e2.hand.length} · 💎 ${red.mana}/${red.maxMana} Shared</div>
            </div>
          </div>
        </div>

        <button type="button" id="hs-red-face" class="hs2-shared-hp is-red ${validEnemyFace ? 'is-valid-target' : ''} ${padFocusedTarget?.kind === 'face' ? 'is-pad-cursor' : ''}" title="Click to Attack Evil Squad Shared Health!">
          <div class="hs2-hp-num">❤️ ${red.hp}/${red.maxHp}</div>
          ${red.armor > 0 ? `<div class="hs2-armor-pill">🛡️ ${red.armor}</div>` : ''}
          <div class="hs2-hp-lbl">${validEnemyFace ? '🎯 HIT FACE!' : 'EVIL SHARED HP'}</div>
        </button>

        <div class="hs2-turn-meta">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="pill" style="background:rgba(253,224,71,0.16);color:#fef08a;font-size:0.72rem;">Turn ${game.turnNum} · ${game.turnTeam === 'blue' ? '💙 BLUE SIMULTANEOUS' : '❤️ EVIL TURN'}</span>
            <span class="mtg-mmr-pill is-red" title="${esc(mmrMatchup?.matchupTag || 'Opponent Team MMR')} · ${esc(mmrMatchup?.enemyWrLabel || '')} · Classes: ${esc(e1.heroName)} + ${esc(e2.heroName)}">
              😈 Opp <strong>${enemyMmr}</strong> MMR <small style="color:${oppDiffCol};">(${oppDiffTxt})</small>
              ${Number.isFinite(Number(mmrMatchup?.enemyWinRate)) ? `<small style="color:#fda4af;">· ${mmrMatchup.enemyWinRate}% WR (${mmrMatchup.enemyMatches || 12}g)</small>` : ''}
              ${mmrMatchup?.matchupTag ? `<span class="mtg-mmr-tag">${esc(mmrMatchup.matchupTag)}</span>` : ''}
            </span>
          </div>
          <div class="hs2-action-banner">${esc(lastActionBanner)}</div>
        </div>
      </div>

      <!-- DUAL 7-SLOT TAVERN BATTLEFIELD -->
      <div class="hs2-tavern-table">
        <!-- RED ENEMY BOARD -->
        <div class="hs2-board-row is-red ${red.board.length >= 9 ? 'is-crowded' : ''}">
          ${red.board.length ? red.board.map((m) => `
            <button type="button" class="hs2-minion-card is-red ${m.taunt ? 'has-taunt' : ''} ${m.divineShield ? 'has-shield' : ''} ${m.frozen ? 'is-frozen' : ''} ${validEnemyMinionUids.has(m.uid) ? 'is-valid-target' : ''} ${padFocusedTarget?.kind === 'enemy_minion' && padFocusedTarget.uid === m.uid ? 'is-pad-cursor' : ''}" data-minion-uid="${esc(m.uid)}" data-enemy-minion="${esc(m.uid)}">
              <div class="hs2-m-icon">${esc(m.icon)}</div>
              <div class="hs2-m-name">${esc(m.name)}</div>
              <div class="hs2-m-kws">${renderKeywordBadges(m)}</div>
              <div class="hs2-m-stats">
                <span class="hs2-gem-atk">⚔️${m.atk}</span>
                <span class="hs2-gem-hp ${m.hp < m.maxHp ? 'is-hurt' : ''}">❤️${m.hp}</span>
              </div>
            </button>
          `).join('') : `<div class="hs2-empty-board">Evil Squad Battlefield (0 / 12 Minions)</div>`}
        </div>

        <div class="hs2-board-divider">
          <span>${pendingAction ? (pendingAction.type === 'attack' ? '🎯 Choose Enemy Target (Taunt first) or click Cancel' : '✨ Choose Target for Spell / Hero Power!') : game.turnTeam === 'blue' ? (blueEndTurnInProgress ? `🤖 ${p2.name} spending leftover Shared Mana…` : `⚔️ Simultaneous Blue Turn · Both Hands & Shared Team Mana Active!`) : `👹 Evil Duo Simultaneous Turn…`}</span>
          ${pendingAction ? `<button type="button" class="btn btn-ghost btn-xs" id="hs-cancel-target">✕ Cancel</button>` : ''}
        </div>

        <!-- BLUE FRIENDLY BOARD -->
        <div class="hs2-board-row is-blue ${blue.board.length >= 9 ? 'is-crowded' : ''}">
          ${blue.board.length ? blue.board.map((m) => {
            const ready = humanTurn && m.attacksLeft > 0 && !m.frozen && m.atk > 0;
            const selectedAtt = pendingAction?.type === 'attack' && pendingAction.attackerUid === m.uid;
            return `
              <button type="button" class="hs2-minion-card is-blue ${ready ? 'is-ready' : ''} ${selectedAtt ? 'is-selected' : ''} ${m.taunt ? 'has-taunt' : ''} ${m.divineShield ? 'has-shield' : ''} ${m.frozen ? 'is-frozen' : ''} ${validAllyMinionUids.has(m.uid) ? 'is-valid-ally' : ''} ${padFocusedMinionUid === m.uid || (padFocusedTarget?.kind === 'ally_minion' && padFocusedTarget.uid === m.uid) ? 'is-pad-cursor' : ''}" data-minion-uid="${esc(m.uid)}" data-ally-minion="${esc(m.uid)}">
                ${ready ? `<span class="hs2-ready-dot">${m.rushOnlyMinions ? '💨' : '⚔️'}</span>` : (m.justPlayed ? '<span class="hs2-zzz">zZz</span>' : '')}
                <div class="hs2-m-icon">${esc(m.icon)}</div>
                <div class="hs2-m-name">${esc(m.name)}</div>
                <div class="hs2-m-kws">${renderKeywordBadges(m)}</div>
                <div class="hs2-m-stats">
                  <span class="hs2-gem-atk">⚔️${m.atk}</span>
                  <span class="hs2-gem-hp ${m.hp < m.maxHp ? 'is-hurt' : ''}">❤️${m.hp}</span>
                </div>
              </button>
            `;
          }).join('') : `<div class="hs2-empty-board">Your Shared Squad Battlefield (0 / 12 Minions — Play Minions From Either Hand!)</div>`}
        </div>
      </div>

      <!-- FRIENDLY BLUE SQUAD BAR (SHARED 50 HP + SHARED TEAM MANA + END TEAM TURN!) -->
      <div class="hs2-hero-strip is-blue">
        <div id="hs-blue-face" class="hs2-shared-hp is-blue">
          <div class="hs2-hp-num">❤️ ${blue.hp}/${blue.maxHp}</div>
          ${blue.armor > 0 ? `<div class="hs2-armor-pill">🛡️ ${blue.armor}</div>` : ''}
          <div class="hs2-hp-lbl">SQUAD SHARED HP</div>
        </div>

        <div class="hs2-mana-wrap">
          <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
            <div class="hs2-mana-label">💎 SHARED TEAM MANA: ${blue.mana} / ${blue.maxMana}</div>
            <span class="mtg-mmr-pill is-blue" title="Your Team MMR, Winrate & Games: ${esc(mmrMatchup?.teamWrLabel || '0 games (New)')}">💙 Team <strong>${mmr}</strong> MMR ${mmrMatchup?.teamMatches > 0 ? `<small style="color:#86efac;">· ${mmrMatchup.teamWinRate}% WR (${mmrMatchup.teamMatches}g)</small>` : `<small style="color:#94a3b8;">· 0g New</small>`} ${streakChip}</span>
          </div>
          <div class="hs2-mana-gems">
            ${Array.from({ length: gemCount }, (_, i) => `
              <span class="hs2-mana-gem ${i < blue.mana ? 'is-full' : i < blue.maxMana ? 'is-spent' : 'is-locked'}"></span>
            `).join('')}
          </div>
        </div>

        <div class="hs2-controls-cluster">
          ${readyAttackCount > 0 ? `<button type="button" id="hs-attack-all-btn" class="btn btn-primary btn-xs" title="Smart Auto-Attack with all ${readyAttackCount} ready minions! [A / RT]">⚔️ Attack All (${readyAttackCount})</button>` : ''}
          ${p2AiCanCast ? `<button type="button" id="hs-partner-cast-btn" class="btn btn-ghost btn-xs" title="Let your AI Partner cast using Shared Team Mana right now!">🤖 Partner Cast</button>` : ''}
          <label class="card-auto-combat-toggle ${autoCombatEnabled ? 'is-on' : ''}" title="Auto-Combat: Automatically attacks with ready minions & ends turn when your mana is spent (uncheck to pick attack targets manually!)">
            <input type="checkbox" id="hs-auto-combat-toggle" ${autoCombatEnabled ? 'checked' : ''} />
            <span>⚔️ Auto-Combat</span>
          </label>
          <button type="button" id="hs-end-turn-btn" class="btn ${humanTurn ? 'btn-gold' : 'btn-ghost'} btn-sm hs2-end-btn" ${humanTurn ? '' : 'disabled'}>
            ${humanTurn ? '⏳ End Team Turn' : autoAttackInProgress ? '⚔️ Attacking…' : blueEndTurnInProgress ? '🤖 Partner Acting…' : '⏳ Evil Turn…'}
          </button>
        </div>
      </div>

      <!-- BOTH PLAYERS' HANDS VISIBLE SIDE-BY-SIDE SIMULTANEOUSLY! -->
      <div class="hs2-dual-hands">
        ${renderBlueHandPane(p1, 1)}
        ${renderBlueHandPane(p2, 2)}
      </div>

      ${game.phase !== 'playing' ? `
        <div class="hs2-gameover-overlay">
          <div class="hs2-gameover-card">
            <div style="font-size:2.4rem;">${game.phase === 'victory' ? '🏆✨' : '💔🔥'}</div>
            <h2 style="margin:6px 0 4px;">${game.phase === 'victory' ? 'VICTORY!! 2v2 TAVERN CHAMPIONS!' : 'DEFEAT — GOOD GAME!'}</h2>
            <p class="muted" style="margin:0 0 12px;font-size:0.84rem;">
              ${esc(p1.heroIcon)} ${esc(p1.heroName)} &amp; ${esc(p2.heroIcon)} ${esc(p2.heroName)} vs ${esc(e1.heroIcon)} ${esc(e1.heroName)} &amp; ${esc(e2.heroIcon)} ${esc(e2.heroName)} · ${game.turnNum} Turns · Ranked ${esc(aiProfile.badge)}
            </p>
            ${!p2HumanMode ? `<div style="margin-bottom:12px;">${renderAiFlirtBannerCardHtml({ mode: game.phase === 'victory' ? 'victory' : 'defeat' })}</div>` : ''}
            ${
              game.balanceReport?.patches?.length
                ? `<div class="mini-card" style="margin-bottom:10px;padding:7px 10px;border-color:rgba(168,85,247,0.55);background:rgba(32,16,52,0.86);text-align:left;font-size:0.74rem;">
                    <strong style="color:#e9d5ff;">⚖️ Ultra-Slow Auto-Balance Queued for Next Match (Patch v${game.balanceReport.patchVersion}):</strong>
                    <div style="margin-top:3px;color:#fef08a;">
                      ${game.balanceReport.patches.map((p) => `<div>${p.direction === 'buff' ? '▲' : '▼'} <strong>${esc(p.name)}</strong>: ${esc(p.diffText)}</div>`).join('')}
                    </div>
                  </div>`
                : ''
            }
            <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
              <button type="button" class="btn btn-gold btn-sm" id="hs-next-match-btn">🔁 Requeue (Same Decks)</button>
              <button type="button" class="btn btn-primary btn-sm" id="hs-reclass-btn">🎭 Change Classes</button>
              <button type="button" class="btn btn-ghost btn-sm" id="hs-gameover-balance-lab">📊 Balance Lab</button>
              <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕ Exit</button>
            </div>
          </div>
        </div>
      ` : ''}
    `;

    // Wire Battle Interactions
    mount.querySelectorAll('[data-hand-card]').forEach((btn) => {
      btn.addEventListener('click', () => onHandCardClicked(btn.getAttribute('data-hand-seat') || 'p1', btn.getAttribute('data-hand-card')));
    });
    mount.querySelectorAll('[data-hero-power-seat]').forEach((btn) => {
      btn.addEventListener('click', () => onHeroPowerClicked(btn.getAttribute('data-hero-power-seat') || 'p1'));
    });
    mount.querySelectorAll('[data-hs-focus-seat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-hs-focus-seat');
        if (sid === 'p1' || (sid === 'p2' && p2HumanMode)) {
          kbSeatId = sid;
          audio.playClick();
          renderBattleState();
        }
      });
    });
    mount.querySelectorAll('[data-ally-minion]').forEach((btn) => {
      btn.addEventListener('click', () => onFriendlyMinionClicked(btn.getAttribute('data-ally-minion')));
    });
    mount.querySelectorAll('[data-enemy-minion]').forEach((btn) => {
      btn.addEventListener('click', () => onEnemyMinionClicked(btn.getAttribute('data-enemy-minion')));
    });
    mount.querySelector('#hs-red-face')?.addEventListener('click', onEnemyFaceClicked);
    mount.querySelector('#hs-attack-all-btn')?.addEventListener('click', () => runAutoAttackAll());
    mount.querySelector('#hs-partner-cast-btn')?.addEventListener('click', letPartnerAiCastNow);
    mount.querySelector('#hs-auto-combat-toggle')?.addEventListener('change', (ev) => {
      autoCombatEnabled = Boolean(ev.target.checked);
      try { localStorage.setItem(HS_AUTO_COMBAT_KEY, autoCombatEnabled ? '1' : '0'); } catch {}
      audio.playClick();
      lastActionBanner = autoCombatEnabled
        ? '⚔️ Auto-Combat ON — minions attack automatically once mana is spent!'
        : '🎮 Auto-Combat OFF — click minions to pick attack targets manually!';
      renderBattleState();
    });
    mount.querySelector('#hs-end-turn-btn')?.addEventListener('click', () => {
      if (!isBlueHumanTurn() || paused || finished) return;
      audio.playClick();
      // Real-time AI Coaching when manually ending turn with playable cards or ready attackers!
      const p1PlayableLeft = (game.seats.p1?.hand || []).some((c) => canPlayCard(game, 'p1', c));
      const readyAtksLeft = getReadyBlueAttackerCount();
      if (p1PlayableLeft && game.teams.blue.mana >= 2) {
        hype?.coach('coach_hs_unspent_mana', { detail: `${game.teams.blue.mana} mana`, cooldownMs: 20000 });
      } else if (!autoCombatEnabled && readyAtksLeft > 0) {
        hype?.coach('coach_hs_missed_attacks', { cooldownMs: 20000 });
      }
      if (autoCombatEnabled && readyAtksLeft > 0) {
        runAutoAttackAll({ endTurnAfter: true });
      } else {
        runPartnerAiWrapUpThenEndTurn();
      }
    });
    mount.querySelector('#hs-cancel-target')?.addEventListener('click', () => {
      pendingAction = null;
      renderBattleState();
    });
    mount.querySelectorAll('[data-hs-autorituals]').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        const uids = (btn.getAttribute('data-hs-autorituals') || '').split(',').filter(Boolean);
        uids.forEach((uid) => mount.querySelector(`[data-hand-card="${uid}"]`)?.classList.add('is-autotap-preview'));
      });
      btn.addEventListener('mouseleave', () => {
        mount.querySelectorAll('.is-autotap-preview').forEach((el) => el.classList.remove('is-autotap-preview'));
      });
    });
    mount.querySelector('#hs-next-match-btn')?.addEventListener('click', () => {
      if (typeof flushPendingComplete === 'function') {
        const fn = flushPendingComplete;
        flushPendingComplete = null;
        fn();
        return;
      }
      if (!p2HumanMode) announceAiSearchingFlirt({ gameTitle: 'Velvet Hearthstone' });
      startNewBattle({ fromRematch: true });
    });
    mount.querySelector('#hs-reclass-btn')?.addEventListener('click', () => {
      if (typeof flushPendingComplete === 'function') {
        const fn = flushPendingComplete;
        flushPendingComplete = null;
        fn();
        return;
      }
      renderClassSelect();
    });
    mount.querySelector('#hs-gameover-balance-lab')?.addEventListener('click', () => {
      audio.playClick();
      openBalanceLabOverlay({ gameId: 'hearthstone', activeRunSnapshot: null });
    });
    scheduleAutoEndIfNoActions();
  }

  // =========================================================================
  // 5. PC KEYBOARD & INDEPENDENT 1P + 2P XBOX CONTROLLER SUPPORT!
  // =========================================================================
  const onKeyDown = (e) => {
    if (destroyed || paused) return;
    if (screenMode === 'select') {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startNewBattle(); }
      return;
    }
    if (!isBlueHumanTurn() || finished) return;
    if (e.key === 'Tab' && p2HumanMode) {
      e.preventDefault();
      kbSeatId = kbSeatId === 'p1' ? 'p2' : 'p1';
      audio.playClick();
      renderBattleState();
      return;
    }
    const k = e.key.toLowerCase();
    const seat = game.seats[p2HumanMode ? kbSeatId : 'p1'];
    if (k >= '1' && k <= '8') {
      const idx = Number(k) - 1;
      if (seat.hand[idx]) onHandCardClicked(seat.id, seat.hand[idx].uid);
    } else if (k === 'a') {
      runAutoAttackAll();
    } else if (k === 'h') {
      if (e.shiftKey && !p2HumanMode) onHeroPowerClicked('p2');
      else onHeroPowerClicked(seat.id);
    } else if (k === 'g' && !p2HumanMode) {
      onHeroPowerClicked('p2');
    } else if (k === 'e') {
      audio.playClick();
      runPartnerAiWrapUpThenEndTurn();
    } else if (k === 'escape' && pendingAction) {
      pendingAction = null;
      renderBattleState();
    }
  };
  window.addEventListener('keydown', onKeyDown);
  unbindKey = () => window.removeEventListener('keydown', onKeyDown);

  const handlePadActionForSeat = (seatId, btn) => {
    const isP1 = seatId === 'p1';
    if (!isBlueHumanTurn()) return;
    const seat = game.seats[seatId];
    if (!seat || !seat.isHuman) return;
    if (isP1) pad1Active = true;
    else pad2Active = true;

    if (btn === 'b' && pendingAction) {
      pendingAction = null;
      renderBattleState();
      return;
    }
    if (btn === 'y') { padTargetIdx = 0; onHeroPowerClicked(seatId); return; }
    if (btn === 'lt' && !p2HumanMode && seatId === 'p1') { onHeroPowerClicked('p2'); return; }
    if (btn === 'rt' || btn === 'lt') { runAutoAttackAll(); return; }
    if (btn === 'x') { audio.playClick(); runPartnerAiWrapUpThenEndTurn(); return; }

    // Xbox Target Cycling & Lock-On
    if (pendingAction && (pendingAction.seatId === seatId || pendingAction.type === 'attack')) {
      const targets = [];
      if (pendingAction.type === 'attack') {
        const att = game.teams.blue.board.find((m) => m.uid === pendingAction.attackerUid);
        if (att) getValidAttackTargets(game, att).forEach((t) => targets.push(t.kind === 'face' ? { kind: 'face' } : { kind: 'enemy_minion', uid: t.uid }));
      } else if (pendingAction.targetMode === 'ally_minion') {
        game.teams.blue.board.forEach((m) => targets.push({ kind: 'ally_minion', uid: m.uid }));
      } else if (pendingAction.targetMode === 'enemy_minion') {
        game.teams.red.board.forEach((m) => targets.push({ kind: 'enemy_minion', uid: m.uid }));
      } else if (pendingAction.targetMode === 'enemy_any') {
        targets.push({ kind: 'face' });
        game.teams.red.board.forEach((m) => targets.push({ kind: 'enemy_minion', uid: m.uid }));
      }

      if (btn === 'rb' || btn === 'right' || btn === 'down') {
        padTargetIdx = (padTargetIdx + 1) % Math.max(1, targets.length);
        renderBattleState();
      } else if (btn === 'lb' || btn === 'left' || btn === 'up') {
        padTargetIdx = (padTargetIdx - 1 + Math.max(1, targets.length)) % Math.max(1, targets.length);
        renderBattleState();
      } else if (btn === 'a' && targets.length) {
        const chosen = targets[padTargetIdx % targets.length];
        if (chosen.kind === 'face') onEnemyFaceClicked();
        else if (chosen.kind === 'enemy_minion') onEnemyMinionClicked(chosen.uid);
        else if (chosen.kind === 'ally_minion') onFriendlyMinionClicked(chosen.uid);
      }
      return;
    }

    const curZone = isP1 ? pad1Zone : pad2Zone;
    const curIdx = isP1 ? pad1Idx : pad2Idx;
    const setZone = (z) => { if (isP1) pad1Zone = z; else pad2Zone = z; };
    const setIdx = (v) => { if (isP1) pad1Idx = v; else pad2Idx = v; };

    if (btn === 'rb' || btn === 'right') {
      const readyCount = game.teams.blue.board.filter((m) => m.attacksLeft > 0 && !m.frozen && m.atk > 0).length;
      const len = curZone === 'board' ? Math.max(1, readyCount) : Math.max(1, seat.hand.length);
      setIdx((curIdx + 1) % len);
      renderBattleState();
    } else if (btn === 'lb' || btn === 'left') {
      const readyCount = game.teams.blue.board.filter((m) => m.attacksLeft > 0 && !m.frozen && m.atk > 0).length;
      const len = curZone === 'board' ? Math.max(1, readyCount) : Math.max(1, seat.hand.length);
      setIdx((curIdx - 1 + len) % len);
      renderBattleState();
    } else if (btn === 'up') {
      setZone('board'); setIdx(0); renderBattleState();
    } else if (btn === 'down') {
      setZone('hand'); setIdx(0); renderBattleState();
    } else if (btn === 'a') {
      padTargetIdx = 0;
      if (curZone === 'board') {
        const ready = game.teams.blue.board.filter((m) => m.attacksLeft > 0 && !m.frozen && m.atk > 0);
        if (ready.length) onFriendlyMinionClicked(ready[curIdx % ready.length].uid, seatId);
      } else if (seat.hand.length) {
        const card = seat.hand[curIdx % seat.hand.length];
        if (card) onHandCardClicked(seat.id, card.uid);
      }
    }
  };

  gamepad.setMinigameHandler((btn) => {
    if (destroyed || paused) return;
    if (screenMode === 'select') {
      const cols = 6;
      const total = ALL_HS_SELECTABLE_DECKS.length;
      if (btn === 'right' || btn === 'rb') cursorIdx = (cursorIdx + 1) % total;
      else if (btn === 'left' || btn === 'lb') cursorIdx = (cursorIdx - 1 + total) % total;
      else if (btn === 'down') cursorIdx = (cursorIdx + cols) % total;
      else if (btn === 'up') cursorIdx = (cursorIdx - cols + total) % total;
      else if (btn === 'a') {
        const picked = ALL_HS_SELECTABLE_DECKS[cursorIdx];
        if (picked) {
          audio.playClick();
          if (pickingSlot === 'p1') { selectedP1HeroId = setSavedP1DeckId(picked.id); pickingSlot = 'p2'; }
          else { selectedP2HeroId = picked.id; setSavedP2HeroId(picked.id); }
        }
      } else if (btn === 'y') {
        pickingSlot = pickingSlot === 'p1' ? 'p2' : 'p1';
      } else if (btn === 'x') {
        startNewBattle();
        return;
      }
      renderClassSelect();
      return;
    }

    if (finished) {
      if (btn === 'a') startNewBattle();
      else if (btn === 'y') renderClassSelect();
      return;
    }

    // Pad 1 strictly plays P1's hand & Hero Power!
    handlePadActionForSeat('p1', btn);
  });

  // Independent Controller 2 polling loop so Pad 2 plays P2's hand simultaneously on Xbox!
  let rafPad2 = 0;
  let pad2Cd = 0;
  const pollPad2 = (ts) => {
    if (destroyed) return;
    rafPad2 = requestAnimationFrame(pollPad2);
    if (!p2HumanMode || screenMode !== 'battle' || paused || finished || ts < pad2Cd) return;
    const s2 = gamepad?.poll ? gamepad.poll(1) : null;
    if (!s2) return;
    const dx = s2.lx || (s2.right ? 1 : s2.left ? -1 : 0);
    const dy = s2.ly || (s2.down ? 1 : s2.up ? -1 : 0);
    let fired = null;
    if (s2.a) fired = 'a';
    else if (s2.b) fired = 'b';
    else if (s2.y) fired = 'y';
    else if (s2.x) fired = 'x';
    else if (s2.rt || s2.lt) fired = 'rt';
    else if (s2.rb || dx > 0.55) fired = 'rb';
    else if (s2.lb || dx < -0.55) fired = 'lb';
    else if (dy < -0.55) fired = 'up';
    else if (dy > 0.55) fired = 'down';
    if (fired) {
      pad2Cd = ts + 185;
      handlePadActionForSeat('p2', fired);
    }
  };
  rafPad2 = requestAnimationFrame(pollPad2);

  const unsubHsComp = onAiCompanionChange((picked) => {
    if (destroyed || p2HumanMode || !picked) return;
    partnerLabel = picked.name;
    activeAllyCharId = picked.id;
    if (game?.seats?.p2) game.seats.p2.name = picked.name;
    if (screenMode === 'select') renderClassSelect();
    else renderBattleState();
  });

  if (opts.requeue) {
    startNewBattle({ fromRematch: true, alreadyRolledAlly: true });
  } else {
    renderClassSelect();
  }

  activeHsCleanup = () => {
    destroyed = true;
    clearActiveMatchMmrBanner();
    try { unsubHsComp(); } catch {}
    clearAiTimer();
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    if (rafPad2) cancelAnimationFrame(rafPad2);
    gamepad.setMinigameHandler(null);
    releaseGameOrientation();
    if (typeof unbindToolbar === 'function') { try { unbindToolbar(); } catch {} }
    if (typeof unbindKey === 'function') { try { unbindKey(); } catch {} }
  };
}
