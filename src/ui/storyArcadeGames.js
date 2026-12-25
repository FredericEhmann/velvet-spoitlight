// Velvet & Spotlight — 🕹️ Story-Wrapped Co-Op Arcade Games (60fps HTML5 Canvas)
//   1. 🧱 Backstage Set-Stack (Co-Op Tetris — True 2-Piece Shared Stage OR Solo + Partner Assist)
//   2. 🎾 Penthouse Sunset Doubles (Co-Op Tennis — P1 Net + P2/AI Baseline Doubles Rally)
//   3. 💎 Gala Vault Match (Co-Op Bejeweled — 8x8 Cascade Match-3/4/5 + Dual P1/P2 Cursors & Touch)

import { CHARACTERS } from '../data/characters.js';
import { getSpokenLanguagesSummaryLabel } from '../engine/languagePreferences.js';
import { ARCADE_STAKES, STORY_ARCADE_GAMES, getStoryArcadeById } from '../data/storyArcade.js';
import { getActiveTrialMode, getTrialConfig } from '../engine/mastery.js';
import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { mapClientToCanvas } from '../engine/screenOrientation.js';
import {
  HIGH_CONTRAST_SYMBOLS,
  bindMgQolToolbar,
  createCountdownState,
  drawCanvasOverlayMessage,
  drawCountdownOnCanvas,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml,
  stepCountdown
} from '../engine/minigameAssists.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import { getOnlineCoopContext } from '../engine/onlineCoopMinigame.js';
import {
  ARCADE_ROMANCE_PREF_OPTIONS,
  getActivePartyContext,
  getGlobalRomancePref,
  isFlirtAllowedForCharacter,
  isRandomAiAllyMode
} from '../engine/partyManager.js';
import { createAllyHypeSession } from '../engine/allyHypeAnnouncer.js';
import { worldPresence } from '../engine/worldPresence.js';
import { renderOnlinePartyPanelHtml } from './aiCompanionPicker.js';
import { getTaskMmrEntry } from '../engine/difficulty.js';
import { KAWAII_HERO_CLASSES, getKawaiiHeroClass, getSelectedKawaiiHeroId, renderKawaiiHeroSvg } from '../data/kawaiiHeroClasses.js';
import { cleanupBdsmMinigame } from './velvetBdsmMinigames.js';
import { cleanupEverydayMinigame } from './everydayMasteryViews.js';
import { cleanupVaseSmasher } from './vaseSmasherGame.js';
import { cleanupWordle2v2 } from './wordle2v2Game.js';
import { cleanupDust2Arena3d } from './dust2Arena3d.js';
import { cleanupFifa3d } from './fifa3dGame.js';
import { cleanupMotorsport3d } from './motorsport3dGame.js';
import { cleanupMarioMakerCoop } from './marioMakerCoop.js';
import { cleanupIlonggoLingo } from './ilonggoLingoGame.js';
import { cleanupCoupleCoopGame } from './coupleCoopGames.js';
import { cleanupArena2v2Part1 } from './arena2v2Games.js';
import { cleanupArena2v2Part2 } from './arena2v2Games2.js';
import { cleanupFetzerVault } from './fetzerArcadeVault.js';
import { cleanupFetzerPartyAndFamily } from './fetzerPartyAndFamily.js';
import { cleanupMatchmakingModal } from './matchmakingModal.js';
import { cleanupBrickAndStrategyGames } from './brickAndStrategyGames.js';
import { cleanupChessSudokuChoreGames } from './chessSudokuChoreGames.js';
import { cleanupSoulCalibur3d } from './soulCalibur3dGame.js';
import { cleanupCastingStudio3d } from './castingStudio3dGame.js';
import { cleanupPettyUngodliness } from './pettyUngodlinessGame.js';
import { cleanupCreatureCrushDcg } from './creatureCrushDcgGame.js';
import { cleanupBoggle2v2 } from './boggle2v2Game.js';
import { cleanupNbaHangtime3d } from './nbaHangtime3dGame.js';
import { cleanupPacman256 } from './pacman256Game.js';
import {
  clearActiveArenaMatch,
  getActiveP2SeatBadge,
  getSeat2LiveControl,
  onRemoteP2Button
} from '../engine/arenaSeatInput.js';
import { ensureEvilMirrorState, getEvilAlterEgo, getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getActiveInputCategory, getArenaAiProfile, getGamesSortedForDevice } from '../engine/teamArenaMmr.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import {
  drawAnimeSpeedLines,
  drawCuteGem,
  drawCuteHeart,
  drawCuteReticle,
  drawCuteTennisBall,
  drawCuteTennisCourt,
  drawCuteTennisPaddle,
  drawFairyLightGarland,
  drawFloatingScorePop,
  drawHitFlash,
  drawKawaiiCandyBlock,
  drawOutlinedCallout,
  drawSakuraPetals,
  drawShockwaveRing,
  drawSparkBurst,
  drawSparkleStar
} from './kawaiiArcadeArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let activeArcadeCleanup = null;
export function cleanupArcadeMinigame({ preserveMatch = false } = {}) {
  gamepad.setMinigameHandler(null);
  cleanupVaseSmasher();
  cleanupWordle2v2();
  cleanupDust2Arena3d();
  cleanupFifa3d();
  cleanupMotorsport3d();
  cleanupMarioMakerCoop();
  cleanupIlonggoLingo();
  cleanupCoupleCoopGame();
  cleanupArena2v2Part1();
  cleanupArena2v2Part2();
  cleanupFetzerVault();
  cleanupFetzerPartyAndFamily();
  cleanupMatchmakingModal();
  cleanupBrickAndStrategyGames();
  cleanupChessSudokuChoreGames();
  cleanupSoulCalibur3d();
  cleanupCastingStudio3d();
  cleanupPettyUngodliness();
  cleanupCreatureCrushDcg();
  cleanupBoggle2v2();
  cleanupNbaHangtime3d();
  cleanupPacman256();
  if (!preserveMatch) clearActiveArenaMatch();
  if (typeof activeArcadeCleanup === 'function') {
    try { activeArcadeCleanup(); } catch {}
    activeArcadeCleanup = null;
  }
}

// =========================================================================
// 0. 🕹️ DEVICE-AWARE 2v2 MMR ARENA, STORY ARCADE & FETZER MEGA VAULT HUB
// =========================================================================
export function renderStoryArcadeHubModal(state, charDef, stakesMode = 'romance', deviceFilter = 'auto', categoryFilter = 'all') {
  const trial = getTrialConfig(getActiveTrialMode(state));
  const partyCtx = getActivePartyContext(state);
  const compChar = partyCtx.aiCompanion || charDef || CHARACTERS[0];
  const compFirst = (compChar?.name || 'Partner').split(' ')[0];
  const isRandAi = isRandomAiAllyMode();
  const activeRomancePref = getGlobalRomancePref(state);
  const compCanFlirt = isFlirtAllowedForCharacter(compChar, state);
  const aiButtonTxt = isRandAi ? '🎲 AI: Random' : `${compCanFlirt ? '💋' : '🤝'} AI: ${compFirst}`;
  const soloModeTag = isRandAi ? '🤖 Solo + 🎲 Random AI Ally' : `🤖 Solo + AI (${compFirst})`;
  const onlineOthersCount = (worldPresence.snapshot?.globalOnline || []).filter((p) => !p.isSelf).length;
  const pendingPartyCount = partyCtx.incomingInvites.length;
  const activeDev = deviceFilter === 'auto' ? getActiveInputCategory() : deviceFilter === 'all' ? getActiveInputCategory() : deviceFilter;
  const actualDevId = getDeviceProfile({ gamepadCount: gamepad.getCount ? gamepad.getCount() : 0 }).id;
  const isPhoneView = deviceFilter === 'touch' || (deviceFilter === 'auto' && actualDevId === 'phone');
  const padLabel = gamepad?.getControllerLabel ? gamepad.getControllerLabel() : '1 Controller';
  const devLabel =
    activeDev === 'xbox2'
      ? '🎮🎮 2 Controllers'
      : activeDev === 'xbox'
      ? `🎮 ${padLabel}`
      : activeDev === 'touch'
      ? (actualDevId === 'tablet' && deviceFilter !== 'touch' ? '📲 Tablet' : '📱 Phone')
      : '🖱️ PC (KB+Mouse)';
  const allSortedGames = getGamesSortedForDevice(deviceFilter, state);
  const favCountOnInput = allSortedGames.filter((g) => g.prefOnInput === 'favorite').length;
  const dislikeCountOnInput = allSortedGames.filter((g) => g.prefOnInput === 'dislike').length;
  const shortDevLabel = devLabel.replace(/^[^\s]+\s*/, '');
  const activeCat = categoryFilter || 'all';
  const sortedGames = activeCat === 'all'
    ? allSortedGames
    : activeCat === 'favorites'
      ? allSortedGames.filter((g) => g.prefOnInput === 'favorite')
      : activeCat === 'disliked'
      ? allSortedGames.filter((g) => g.prefOnInput === 'dislike')
      : activeCat === 'couple'
      ? allSortedGames.filter((g) => g.category === 'couple' || g.category === 'family')
      : allSortedGames.filter((g) => g.category === activeCat);
  const catTabs = [
    { id: 'all', label: `🌐 All (${allSortedGames.length})` },
    ...(favCountOnInput > 0 || activeCat === 'favorites'
      ? [{ id: 'favorites', label: `⭐ Favorites (${favCountOnInput})` }]
      : []),
    { id: 'arena2v2', label: `⚔️ ${partyCtx.formatLabel} Ranked (${allSortedGames.filter((g) => g.category === 'arena2v2').length})` },
    { id: 'fetzer', label: `🏎️ Action & Retro (${allSortedGames.filter((g) => g.category === 'fetzer').length})` },
    { id: 'party', label: `🃏 Cards & Party (${allSortedGames.filter((g) => g.category === 'party').length})` },
    { id: 'studio', label: `🎙️ Music, Video & Learn (${allSortedGames.filter((g) => g.category === 'studio').length})` },
    { id: 'couple', label: `💖 Romance, Chat & Family (${allSortedGames.filter((g) => g.category === 'couple' || g.category === 'family').length})` },
    { id: 'empire', label: `🏆 Empire, GM & Career (${allSortedGames.filter((g) => g.category === 'empire').length})` },
    ...(dislikeCountOnInput > 0 || activeCat === 'disliked'
      ? [{ id: 'disliked', label: `👎 Disliked (${dislikeCountOnInput})` }]
      : [])
  ];
  const em = ensureEvilMirrorState(state);
  const devMmrEntry = getTaskMmrEntry(state, 'arcade_tetris', 'p1');
  const aiPrev = getArenaAiProfile(devMmrEntry?.mmr || 1000);

  return `
    <div class="modal-card arcade-hub-modal" data-arcade-hub-modal="1" style="max-width:1360px;border-color:rgba(255,158,196,0.72);background:linear-gradient(155deg, rgba(28,10,42,0.99), rgba(10,6,22,0.99));">
      <!-- Razor-Clean Single-Row Console Topbar (Characters & AI Ally are picked IN-GAME!) -->
      <div class="between arcade-hub-header" style="gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
          <strong style="font-size:1.08rem;color:#fff7fb;">🎮 Velvet Arcade <span class="dim" style="font-size:0.78rem;">(${sortedGames.length})</span></strong>
          <span class="tag ${aiPrev.tierCls}" style="font-size:0.65rem;">${devMmrEntry?.deviceIcon || '🖥️'} ${esc(devMmrEntry?.deviceLabel || 'PC')} · ${esc(aiPrev.badge)}</span>
          <span class="tag ${partyCtx.inOnlineParty ? 'tag-emerald' : partyCtx.hasHumanPartner ? 'tag-gold' : 'tag-violet'}" style="font-size:0.66rem;">
            ${
              partyCtx.inOnlineParty
                ? `🌐 Party ${esc(partyCtx.formatLabel)} (${partyCtx.humanCount}P Connected)`
                : (gamepad?.getCount ? gamepad.getCount() : 0) >= 2
                ? `🎮🎮 2 Controllers · Freder Seric &amp; GraxDRE`
                : partyCtx.hasHumanPartner
                ? `🎮 2P Local Couch · Freder Seric &amp; GraxDRE`
                : esc(soloModeTag)
            }
          </span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-ghost btn-xs" data-open-ai-companion-picker title="🎲 Random Ally (Default) rolls a new regional teammate with varied MMR each game — or pick ANY character!">
            ${esc(aiButtonTxt)} ▾
          </button>
          <button type="button" class="btn ${partyCtx.inOnlineParty || pendingPartyCount > 0 ? 'btn-gold' : 'btn-primary'} btn-xs" data-toggle-arcade-party-panel title="Connect to online players, send Party Invites &amp; play 2v2 / 3v3 / 4v4+ together!">
            🌐 Online Party${pendingPartyCount > 0 ? ` (🔔${pendingPartyCount})` : onlineOthersCount > 0 ? ` (${onlineOthersCount} online)` : ''}
          </button>
          <button type="button" class="btn btn-ghost btn-xs" data-open-spoken-languages style="border-color:rgba(56,189,248,0.55);color:#bae6fd;" title="Configure Spoken Languages (auto-detected by region; hides characters speaking none of your selected languages!)">
            🌐 ${esc(getSpokenLanguagesSummaryLabel())}
          </button>
          <button type="button" class="btn btn-ghost btn-xs" data-toggle-arcade-options-panel title="Device Filter, Comfort Speed, Stakes, Evil Mirror &amp; Dojo">⚙️ Options</button>
          <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- 💞 Arcade Dating & Flirt Mode Bar (Synced globally — controls flirting vs. platonic friends across ALL Arcade games!) -->
      <div class="between arcade-dating-bar" style="gap:6px;flex-wrap:wrap;margin-bottom:8px;padding:6px 10px;border-radius:10px;border:1px solid rgba(255,158,196,0.34);background:rgba(20,9,36,0.86);">
        <span class="dim arcade-dating-label" style="font-size:0.71rem;font-weight:800;color:#fbcfe8;">
          ${activeRomancePref === 'platonic' ? '🤝 Arcade Mode (Friends Only):' : '💖 Arcade Dating / Flirt Mode:'}
        </span>
        <div class="row arcade-dating-pills" style="gap:5px;flex-wrap:wrap;align-items:center;">
          ${ARCADE_ROMANCE_PREF_OPTIONS.map(
            (opt) => `
              <button
                type="button"
                class="btn ${activeRomancePref === opt.id ? 'btn-gold' : 'btn-ghost'} btn-xs"
                data-set-romance-pref="${opt.id}"
                style="padding:3px 9px;font-size:0.7rem;"
                title="Only characters matching your dating preference will flirt in Arcade games — everyone else acts as a friendly gaming buddy!"
              >
                ${opt.label}
              </button>`
          ).join('')}
        </div>
      </div>

      <!-- Compact Online Party & Invite Drawer (opens automatically if you have an incoming invite or clicked Online Party!) -->
      <div id="arcade-party-drawer" style="display:${pendingPartyCount > 0 || partyCtx.inOnlineParty ? 'block' : 'none'};margin-bottom:8px;">
        ${renderOnlinePartyPanelHtml(state)}
      </div>

      <!-- Compact Options Drawer (Hidden by default so Games fill the whole viewport cleanly!) -->
      <div id="arcade-options-drawer" style="display:none;margin-bottom:8px;">
        <div class="mini-card between" style="gap:8px;flex-wrap:wrap;padding:8px 10px;border-color:rgba(240,184,91,0.45);background:rgba(24,12,38,0.92);">
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.7rem;font-weight:800;">Input Sort:</span>
            <button type="button" class="btn ${deviceFilter === 'auto' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-arcade-device-filter="auto">✨ Auto (${devLabel})</button>
            <button type="button" class="btn ${deviceFilter === 'xbox' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-arcade-device-filter="xbox">🎮 1 Controller</button>
            <button type="button" class="btn ${deviceFilter === 'xbox2' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-arcade-device-filter="xbox2">🎮🎮 2 Controllers</button>
            <button type="button" class="btn ${deviceFilter === 'kbMouse' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-arcade-device-filter="kbMouse">🖱️ PC (KB+Mouse)</button>
            <button type="button" class="btn ${deviceFilter === 'touch' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-arcade-device-filter="touch">📱 Phone</button>
            <button type="button" class="btn ${deviceFilter === 'all' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-arcade-device-filter="all">🌐 All</button>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            ${ARCADE_STAKES.map(
              (st) => `<button type="button" class="btn ${stakesMode === st.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-set-arcade-stakes="${esc(st.id)}">${st.icon} ${esc(st.label)}</button>`
            ).join('')}
            ${(() => {
              const a = getMinigameAssists();
              return `
                <button type="button" class="btn ${a.speedPreset === 'relaxed' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-hub-mg-speed="relaxed">🐢 0.78×</button>
                <button type="button" class="btn ${a.speedPreset === 'normal' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-hub-mg-speed="normal">▶ 1.0×</button>
                <button type="button" class="btn ${a.practiceMode ? 'btn-gold' : 'btn-ghost'} btn-xs" data-hub-mg-toggle="practiceMode">🎯 Practice: ${a.practiceMode ? 'ON' : 'OFF'}</button>`;
            })()}
            <button type="button" class="btn ${em.globalMirrorView ? 'btn-primary' : 'btn-ghost'} btn-xs" data-toggle-evil-global>😈 Evil: ${em.globalMirrorView ? 'ON' : 'OFF'}</button>
            <button type="button" class="btn btn-ghost btn-xs" data-open-mastery-dojo>🥋 Dojo (${trial.icon})</button>
            <button type="button" class="btn btn-ghost btn-xs" data-find-open-2v2-pad>📱 Phone 2 Pad</button>
          </div>
        </div>
      </div>

      <!-- Instant Category Filter Strip -->
      <div class="between arcade-cat-strip" style="gap:6px;flex-wrap:wrap;margin-bottom:8px;align-items:center;">
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          ${catTabs.map((ct) => `
            <button type="button" class="btn ${activeCat === ct.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-arcade-category="${ct.id}" style="padding:4px 9px;font-size:0.71rem;">${ct.label}</button>
          `).join('')}
        </div>
        <span class="dim" style="font-size:0.68rem;font-weight:800;color:#fde68a;white-space:nowrap;">
          [${esc((gamepad?.getButtonGlyphs ? gamepad.getButtonGlyphs(0).x : 'X') || 'X')}] ⭐ Favorite · [${esc((gamepad?.getButtonGlyphs ? gamepad.getButtonGlyphs(0).y : 'Y') || 'Y')}] 👎 Dislike
        </span>
      </div>

      <!-- 🚀 BIG FULL-HEIGHT CONSOLE GAME GRID (fills the entire screen cleanly!) -->
      <div class="arcade-games-grid">
        ${sortedGames
          .map((g) => {
            const hintKey = activeDev === 'xbox2' ? 'xbox' : activeDev;
            const devHint = g.controlHint?.[hintKey] || g.controlHint?.xbox || '';
            const cardName = isPhoneView && g.phoneName ? g.phoneName : g.name;
            const cardIcon = isPhoneView && g.phoneIcon ? g.phoneIcon : g.icon;
            const cardTag = partyCtx.extraOpponents > 0 && g.category === 'arena2v2'
              ? `🌐 ${partyCtx.formatLabel} Party Fair Fight!`
              : isPhoneView && g.phoneModeTag
              ? g.phoneModeTag
              : g.modeTag;
            const cardDesc = isPhoneView && g.phoneDesc ? g.phoneDesc : g.desc;
            const isFav = g.prefOnInput === 'favorite';
            const isDisliked = g.prefOnInput === 'dislike';
            const borderCol = isFav
              ? 'rgba(250,204,21,0.92)'
              : isDisliked
              ? 'rgba(148,163,184,0.34)'
              : g.category === 'arena2v2'
              ? 'rgba(244,63,94,0.68)'
              : g.category === 'family'
              ? 'rgba(255,148,200,0.78)'
              : g.category === 'fetzer'
              ? 'rgba(192,132,252,0.68)'
              : 'rgba(240,184,91,0.65)';
            const cardBg = isFav
              ? 'linear-gradient(148deg, rgba(64,40,18,0.96), rgba(20,10,32,0.98))'
              : isDisliked
              ? 'linear-gradient(148deg, rgba(24,14,32,0.88), rgba(10,7,18,0.94))'
              : 'linear-gradient(148deg, rgba(38,14,54,0.96), rgba(14,8,28,0.98))';
            const extraStyle = isFav
              ? 'box-shadow:0 0 18px rgba(250,204,21,0.22);'
              : isDisliked
              ? 'opacity:0.62;'
              : '';
            const favGlyph = (gamepad?.getButtonGlyphs ? gamepad.getButtonGlyphs(0).x : 'X') || 'X';
            const disGlyph = (gamepad?.getButtonGlyphs ? gamepad.getButtonGlyphs(0).y : 'Y') || 'Y';
            return `
              <div class="mini-card stack arcade-game-card ${isFav ? 'is-input-fav' : ''} ${isDisliked ? 'is-input-disliked' : ''}" data-arcade-card-id="${esc(g.id)}" style="gap:6px;padding:11px 12px;border-color:${borderCol};background:${cardBg};${extraStyle}">
                <div class="between" style="gap:4px;flex-wrap:wrap;align-items:center;">
                  <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center;">
                    ${isFav ? `<span class="tag tag-gold" style="font-size:0.61rem;font-weight:900;">⭐ Fav (${esc(shortDevLabel)})</span>` : ''}
                    ${isDisliked ? `<span class="tag tag-crimson" style="font-size:0.61rem;font-weight:800;">👎 Disliked (${esc(shortDevLabel)})</span>` : ''}
                    <span class="tag ${g.suitability.cls}" style="font-size:0.62rem;">${esc(g.suitability.text)}</span>
                    ${g.playsOnInput > 0 ? `<span class="tag tag-emerald" style="font-size:0.61rem;font-weight:900;">🔥 ${g.playsOnInput}× on ${esc(shortDevLabel)}</span>` : ''}
                    <span class="tag tag-gold" style="font-size:0.61rem;">${esc(cardTag)}</span>
                  </div>
                  <div class="row" style="gap:4px;flex-shrink:0;align-items:center;">
                    <button
                      type="button"
                      class="btn btn-xs ${isFav ? 'btn-gold' : 'btn-ghost'}"
                      data-arcade-fav-game="${esc(g.id)}"
                      data-arcade-pref-input="${esc(activeDev)}"
                      data-arcade-pref-label="${esc(devLabel)}"
                      data-arcade-game-name="${esc(cardName)}"
                      aria-pressed="${isFav ? 'true' : 'false'}"
                      title="${isFav ? `Unfavorite for ${esc(devLabel)} [Press ${esc(favGlyph)}]` : `Favorite for ${esc(devLabel)} (pins to top for this input!) [Press ${esc(favGlyph)}]`}"
                      style="padding:2px 7px;font-size:0.74rem;min-width:0;line-height:1.15;"
                    >${isFav ? '⭐' : '☆'} <span style="font-size:0.58rem;opacity:0.78;font-weight:900;">${esc(favGlyph)}</span></button>
                    <button
                      type="button"
                      class="btn btn-xs ${isDisliked ? 'btn-primary' : 'btn-ghost'}"
                      data-arcade-dislike-game="${esc(g.id)}"
                      data-arcade-pref-input="${esc(activeDev)}"
                      data-arcade-pref-label="${esc(devLabel)}"
                      data-arcade-game-name="${esc(cardName)}"
                      aria-pressed="${isDisliked ? 'true' : 'false'}"
                      title="${isDisliked ? `Remove Dislike for ${esc(devLabel)} [Press ${esc(disGlyph)}]` : `Dislike for ${esc(devLabel)} (moves to bottom for this input!) [Press ${esc(disGlyph)}]`}"
                      style="padding:2px 7px;font-size:0.72rem;min-width:0;line-height:1.15;${isDisliked ? 'background:rgba(225,29,72,0.78);border-color:#fb7185;' : 'opacity:0.84;'}"
                    >👎 <span style="font-size:0.58rem;opacity:0.78;font-weight:900;">${esc(disGlyph)}</span></button>
                  </div>
                </div>
                <strong style="font-size:0.95rem;color:#fff7fb;line-height:1.25;">${cardIcon} ${esc(cardName)}</strong>
                <div class="dim" style="font-size:0.74rem;line-height:1.35;">${esc(cardDesc)}</div>
                <div style="font-size:0.67rem;color:#c9e8ff;background:rgba(0,0,0,0.34);padding:5px 8px;border-radius:8px;line-height:1.3;">
                  <strong>${devLabel}:</strong> ${esc(devHint)}
                </div>
                <button class="btn btn-gold btn-sm arcade-launch-btn" ${
                  g.launchAttr
                    ? `${g.launchAttr.replace(/__CHAR__/g, esc(compChar?.id || 'graxdre'))} data-arcade-track-id="${esc(g.id)}"`
                    : `data-play-arcade="${esc(g.id)}:${esc(compChar?.id || 'graxdre')}" data-force-live-mg="1"`
                } style="margin-top:auto;padding:8px 12px;font-weight:900;">
                  ▶ Play ${esc(cardIcon)} ${partyCtx.inOnlineParty ? `Together (${esc(partyCtx.formatLabel)})` : 'Now!'}
                </button>
              </div>`;
          })
          .join('')}
      </div>
    </div>
  `;
}

// =========================================================================
// 1. 🧱 BACKSTAGE SET-STACK — CO-OP TETRIS (12×18 SHARED STAGE, 1P OR 2P DUAL-PIECE!)
// =========================================================================
const TETROMINOES = [
  { id: 0, shape: [[1, 1, 1, 1]], color: '#f0b85b', glow: '#fff1b8' }, // Gold Spotlight Truss
  { id: 1, shape: [[1, 1], [1, 1]], color: '#ff7eb6', glow: '#ffcce2' }, // Rose Velvet Box
  { id: 2, shape: [[0, 1, 0], [1, 1, 1]], color: '#c084fc', glow: '#e9d5ff' }, // Amethyst Chandelier
  { id: 3, shape: [[1, 0, 0], [1, 1, 1]], color: '#38d399', glow: '#a7f3d0' }, // Emerald Curtain Rig
  { id: 4, shape: [[0, 0, 1], [1, 1, 1]], color: '#60a5fa', glow: '#bfdbfe' }, // Sapphire Sound Riser
  { id: 5, shape: [[0, 1, 1], [1, 1, 0]], color: '#ff8a4c', glow: '#fed7aa' }, // Amber Footlight
  { id: 6, shape: [[1, 1, 0], [0, 1, 1]], color: '#e04265', glow: '#fecdd3' }  // Crimson Red Carpet
];

function drawMiniTetromino(canvasEl, tpl) {
  if (!canvasEl) return;
  const cctx = canvasEl.getContext('2d');
  cctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  const bg = cctx.createLinearGradient(0, 0, 0, canvasEl.height);
  bg.addColorStop(0, '#240c34');
  bg.addColorStop(1, '#12061b');
  cctx.fillStyle = bg;
  cctx.fillRect(0, 0, canvasEl.width, canvasEl.height);
  if (!tpl?.shape) return;
  const rows = tpl.shape.length;
  const cols = tpl.shape[0].length;
  const cell = 15;
  const ox = Math.floor((canvasEl.width - cols * cell) / 2);
  const oy = Math.floor((canvasEl.height - rows * cell) / 2);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!tpl.shape[r][c]) continue;
      drawKawaiiCandyBlock(cctx, ox + c * cell, oy + r * cell, cell, tpl.color, {
        outline: '#fff7fb',
        face: r === 0 && c === 0 ? 'happy' : 'none'
      });
    }
  }
}

function rotateMatrix(mat) {
  const rows = mat.length;
  const cols = mat[0].length;
  const res = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      res[c][rows - 1 - r] = mat[r][c];
    }
  }
  return res;
}

function rotateMatrixCCW(mat) {
  const h = mat.length;
  const w = mat[0].length;
  const out = Array.from({ length: w }, () => Array(h).fill(0));
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      out[w - 1 - c][r] = mat[r][c];
    }
  }
  return out;
}

// Authentic Real Tetris Multiplayer Garbage Formula:
// 2 Lines (Double) -> +1 · 3 Lines (Triple) -> +2 · 4 Lines (TETRIS!) -> +4 (+Combo/B2B bonus!)
function calcTetrisGarbage(cleared, combo = 0, b2b = false) {
  let g = 0;
  if (cleared >= 4) g = 4;
  else if (cleared === 3) g = 2;
  else if (cleared === 2) g = 1;
  if (cleared >= 1 && combo >= 3) g += 1;
  if (cleared >= 4 && b2b) g += 1;
  return g;
}

export function mountCoopTetrisMinigame(container, opts) {
  const { charDef, stakesMode = 'romance', coop = false, p1Name = 'P1', p2Name = 'P2', trialMode = 'standard', skillCalibration = null, onComplete } = opts;
  cleanupBdsmMinigame();
  cleanupEverydayMinigame();
  cleanupArcadeMinigame({ preserveMatch: true });

  const gameDef = getStoryArcadeById('arcade_tetris');
  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const trial = getTrialConfig(trialMode);

  const COLS = 12;
  const ROWS = 20;
  const CELL = 21;
  const W = 1040;
  const H = 486;
  const BX = 44;  // Blue Team Board X (12×20 = 252×420)
  const BY = 46;
  const EX = 744; // Evil Red Team Board X (12×20 = 252×420)
  const EY = 46;
  const fmtClock = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  let dualCoop = true; // Always 2v2: P1 + P2 (Pad 2 / Phone 2 / Same-MMR Auto-AI) vs 2 Evil Mirror Rivals!
  const [evil1, evil2] = getEvilRivalDuo('arcade_tetris', charDef?.id || 'graxdre');
  const playerMmr = Math.round(Number(skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000));
  const enemyMmr = Math.round(Number(opts?.enemyMmr || skillCalibration?.enemyMmr || playerMmr));
  const aiProf = getArenaAiProfile(enemyMmr);
  const tetHype = createAllyHypeSession({
    allyName: charDef?.name || p2Name || first,
    allyIcon: '🧱',
    allyCharId: charDef?.id || null,
    enemies: [evil1, evil2],
    isAiAlly: !coop,
    gameId: 'arcade_tetris',
    rapidWindowMs: 7500
  });

  function makeEmptyBoard() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }
  const blueBoard = makeEmptyBoard();
  const evilBoard = makeEmptyBoard();

  // Seed 2 fun starter rows identically on BOTH boards for instant Tetris combos!
  for (let r = ROWS - 2; r < ROWS; r++) {
    const gapA = r === ROWS - 1 ? 5 : 2;
    const gapB = r === ROWS - 1 ? 6 : 9;
    for (let c = 0; c < COLS; c++) {
      if (c !== gapA && c !== gapB) {
        const col = TETROMINOES[(r + c) % TETROMINOES.length].color;
        blueBoard[r][c] = col;
        evilBoard[r][c] = col;
      }
    }
  }

  let blueScore = 0;
  let evilScore = 0;
  let blueLines = 0;
  let evilLines = 0;
  let blueKOs = 0;
  let evilKOs = 0;
  let blueCombo = 0;
  let evilCombo = 0;
  let blueB2b = false;
  let evilB2b = false;
  let blueIncoming = 0;
  let evilIncoming = 0;
  let blueSentTotal = 0;
  let piecesPlaced = 0;
  let sparkReady = true;
  let elapsedSec = 0;
  let speedLevel = 1;
  let topOutWinner = null; // null | 'blue' | 'evil'
  let topOutLoser = null;  // null | 'blue' | 'evil'
  let topOutTimer = 0;
  let paused = false;
  const countdown = createCountdownState(1.95);
  let finished = false;
  let lastTs = performance.now();
  let dropAcc = 0;
  let evilDropAcc = 0;
  let p2AiAcc = 0;
  let evilAi1Acc = 0;
  let evilAi2Acc = 0;
  let p2LastHumanTs = 0;
  let p2RemoteMoveCd = 0;
  let raf = null;
  let flashRows = [];
  let attackOrbs = [];
  let tetShockwaves = [];
  let tetSparkBursts = [];
  let tetSpeedLines = 0;
  let tetHitFlash = 0;
  let tetHitFlashCol = '#fef08a';
  let blueLockBounce = 0;
  let tetParticles = [];
  let dropBeams = [];
  let tetCallouts = [];
  let blueShake = 0;
  let evilShake = 0;
  let tetAnimT = 0;
  let softDropAcc = 0;
  let softDropAccP2 = 0;
  let feverTimer = 0;
  let feverCooldown = 0;
  let blueDropSeq = 0;
  const undoCooldowns = { p1: 0, p2: 0 };
  const lastOwnDrop = { p1: null, p2: null };
  let feedLine = `💀 TOP-OUT BATTLE: Play until one team hits the ceiling! · 2L (+1) · 3L (+2) · 4L TETRIS (+4) · [LB/RB] Hold · [LT] Undo!`;

  const baseSpeedMult = (skillCalibration?.speedMult || 1.0) * trial.speedMult;

  function pickRandomTpl() {
    return TETROMINOES[Math.floor(Math.random() * TETROMINOES.length)];
  }
  function makePieceFromTpl(owner, tpl, side = 'blue') {
    const shape = tpl.shape.map((r) => [...r]);
    const isRight = owner === 'p2' || owner === 'e2';
    const x = isRight ? COLS - shape[0].length - 2 : dualCoop ? 2 : Math.floor((COLS - shape[0].length) / 2);
    return { owner, side, tplId: tpl.id, shape, color: tpl.color, glow: tpl.glow, x, y: 0, aiTarget: null };
  }

  let nextP1Tpl = pickRandomTpl();
  const holdSlots = {
    p1: { lb: null, rb: null, usedLB: false, usedRB: false },
    p2: { lb: null, rb: null, usedLB: false, usedRB: false }
  };

  function spawnPiece(owner = 'p1', side = 'blue') {
    if (owner === 'p1') {
      const tpl = nextP1Tpl;
      nextP1Tpl = pickRandomTpl();
      holdSlots.p1.usedLB = false;
      holdSlots.p1.usedRB = false;
      return makePieceFromTpl('p1', tpl, 'blue');
    }
    if (owner === 'p2') {
      holdSlots.p2.usedLB = false;
      holdSlots.p2.usedRB = false;
    }
    return makePieceFromTpl(owner, pickRandomTpl(), side);
  }

  // Keep saved per-player drop cell coordinates synced if rows shift/clear/rise later on the shared Blue board!
  function shiftBlueUndoCells(mode, param = 0, exemptOwner = null) {
    ['p1', 'p2'].forEach((k) => {
      const snap = lastOwnDrop[k];
      if (!snap) return;
      if (k !== exemptOwner) snap.boardMutatedAfter = true;
      if (mode === 'clearRow') {
        snap.placedCells = snap.placedCells
          .filter((cell) => cell.y !== param)
          .map((cell) => ({ x: cell.x, y: cell.y < param ? cell.y + 1 : cell.y }));
      } else if (mode === 'rise') {
        snap.placedCells = snap.placedCells
          .map((cell) => ({ x: cell.x, y: cell.y - param }))
          .filter((cell) => cell.y >= 0 && cell.y < ROWS);
      } else if (mode === 'popBottom') {
        snap.placedCells = snap.placedCells
          .map((cell) => ({ x: cell.x, y: cell.y + 1 }))
          .filter((cell) => cell.y >= 0 && cell.y < ROWS);
      } else if (mode === 'koTop12') {
        snap.placedCells = snap.placedCells.filter((cell) => cell.y >= 12);
      }
    });
  }

  let p1 = spawnPiece('p1', 'blue');
  let p2 = dualCoop ? spawnPiece('p2', 'blue') : null;
  let e1 = spawnPiece('e1', 'evil');
  let e2 = spawnPiece('e2', 'evil');

  function cellsOf(pc) {
    if (!pc) return [];
    const out = [];
    for (let r = 0; r < pc.shape.length; r++) {
      for (let c = 0; c < pc.shape[r].length; c++) {
        if (pc.shape[r][c]) out.push({ x: pc.x + c, y: pc.y + r });
      }
    }
    return out;
  }

  // Active airborne pieces NEVER collide with each other — only already-landed ground blocks & walls!
  function collidesOn(gridRef, pc, dx = 0, dy = 0, testShape = null) {
    if (!pc) return true;
    const sh = testShape || pc.shape;
    for (let r = 0; r < sh.length; r++) {
      for (let c = 0; c < sh[r].length; c++) {
        if (!sh[r][c]) continue;
        const nx = pc.x + c + dx;
        const ny = pc.y + r + dy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && gridRef[ny][nx]) return true;
      }
    }
    return false;
  }

  // Genuine MMR-Scaled Tetris Placement Planner (Smart Ally AI freely uses BOTH sides of the board to help P1!)
  function planTetrisPlacement(gridRef, pc, minCol, maxCol, skill, { isAlly = false, avoidX0 = -99, avoidX1 = -99 } = {}) {
    if (!pc) return null;
    let best = null;
    let bestScore = -1e9;
    let sh = pc.shape.map((r) => [...r]);
    // Ally freely scans the ENTIRE 12-column board (including P1's left side!) whenever there's a strong placement or clear!
    const scanMin = isAlly ? 0 : Math.max(0, minCol);
    const scanMax = isAlly ? COLS - 1 : Math.min(COLS - 1, maxCol);
    for (let rot = 0; rot < 4; rot++) {
      const w = sh[0].length;
      const startC = scanMin;
      const endC = Math.min(COLS - w, scanMax - w + 1);
      for (let col = startC; col <= endC; col++) {
        let py = 0;
        const probe = { ...pc, x: col, y: 0, shape: sh };
        if (collidesOn(gridRef, probe, 0, 0, sh)) continue;
        while (!collidesOn(gridRef, probe, 0, py + 1, sh) && py < ROWS) py += 1;

        // Evaluate board after drop
        const sim = gridRef.map((row) => [...row]);
        for (let r = 0; r < sh.length; r++) {
          for (let c = 0; c < sh[r].length; c++) {
            if (sh[r][c] && py + r >= 0 && py + r < ROWS) sim[py + r][col + c] = pc.color;
          }
        }
        let comp = 0;
        for (let r = 0; r < ROWS; r++) {
          if (sim[r].every((v) => v !== null)) comp += 1;
        }
        const heights = Array(COLS).fill(0);
        let holes = 0;
        let roofBlocks = 0;
        for (let c = 0; c < COLS; c++) {
          let seen = false;
          let depthAbove = 0;
          for (let r = 0; r < ROWS; r++) {
            if (sim[r][c]) {
              if (!seen) { heights[c] = ROWS - r; seen = true; }
              depthAbove += 1;
            } else if (seen) {
              holes += 1;
              roofBlocks += Math.min(3, depthAbove);
            }
          }
        }
        let aggH = 0;
        let bump = 0;
        for (let c = startC; c <= Math.min(COLS - 1, scanMax); c++) {
          aggH += heights[c];
          if (c > startC) bump += Math.abs(heights[c] - heights[c - 1]);
        }
        // Only a tiny tie-breaker nudge away from P1's exact active columns so Ally NEVER hesitates to cross over and help!
        let overlapPen = 0;
        if (isAlly && comp === 0 && col + w - 1 >= avoidX0 && col <= avoidX1) {
          overlapPen = 3;
        }
        // Matched MMR heuristic weights for both Ally & Enemies (while Ally still freely crosses to P1's side!)
        const holeWeight = 42;
        const roofWeight = 5.0;
        const clearWeight = 155;
        const bumpWeight = 3.6;
        const noise = (Math.random() - 0.5) * (1 - skill) * 18;
        const val = comp * comp * clearWeight - holes * holeWeight - roofBlocks * roofWeight - aggH * 4.4 - bump * bumpWeight + py * 1.6 - overlapPen + noise;
        if (val > bestScore) {
          bestScore = val;
          best = { rot, col };
        }
      }
      sh = rotateMatrix(sh);
    }
    return best;
  }

  function applyGarbageRise(targetSide, count) {
    if (finished || topOutLoser) return;
    const gridRef = targetSide === 'blue' ? blueBoard : evilBoard;
    const rise = Math.min(4, count);
    if (rise <= 0) return;
    let pushedOffTop = false;
    let holeCol = Math.floor(Math.random() * COLS);
    for (let i = 0; i < rise; i++) {
      if (i > 0 && Math.random() < 0.25) holeCol = Math.max(0, Math.min(COLS - 1, holeCol + (Math.random() < 0.5 ? -1 : 1)));
      if (gridRef[0].some((cell) => cell !== null)) pushedOffTop = true;
      gridRef.shift();
      gridRef.push(Array.from({ length: COLS }, (_, c) => (c === holeCol ? null : '__GARBAGE__')));
    }
    if (targetSide === 'blue') {
      shiftBlueUndoCells('rise', rise);
      blueShake = 1;
      if (p1) p1.y = Math.max(0, p1.y - rise);
      if (p2) p2.y = Math.max(0, p2.y - rise);
      tetCallouts.push({ text: `⚠️ +${rise} GARBAGE!`, x: BX + (COLS * CELL) / 2, y: BY + ROWS * CELL - 42, col: '#fda4af', life: 1.25 });
    } else {
      evilShake = 1;
      if (e1) e1.y = Math.max(0, e1.y - rise);
      if (e2) e2.y = Math.max(0, e2.y - rise);
      tetCallouts.push({ text: `💥 +${rise} GARBAGE HIT!`, x: EX + (COLS * CELL) / 2, y: EY + ROWS * CELL - 42, col: '#fef08a', life: 1.25 });
    }
    tetShockwaves.push({
      x: (targetSide === 'blue' ? BX : EX) + (COLS * CELL) / 2,
      y: BY + ROWS * CELL - 24,
      r: 14,
      maxR: 135,
      col: targetSide === 'blue' ? '#fb7185' : '#fef08a',
      life: 1
    });
    audio.playArcadeFoley('garbage_hit', rise);
    if (pushedOffTop || gridRef[0].some((cell) => cell !== null)) {
      triggerTopOutLoss(targetSide);
    }
  }

  function spawnAttackOrbs(fromSide, linesCount) {
    audio.playArcadeFoley('garbage_send', linesCount);
    const sx = fromSide === 'blue' ? BX + COLS * CELL : EX;
    const tx = fromSide === 'blue' ? EX : BX + COLS * CELL;
    const col = fromSide === 'blue' ? '#fef08a' : '#fb7185';
    for (let i = 0; i < Math.min(6, linesCount + 1); i++) {
      attackOrbs.push({
        sx,
        sy: BY + 150 + (Math.random() - 0.5) * 120,
        tx,
        ty: BY + 180 + (Math.random() - 0.5) * 140,
        t: -i * 0.08,
        col,
        size: linesCount >= 4 ? 10 : 7
      });
    }
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(240,184,91,0.72);background:linear-gradient(155deg, rgba(32,12,42,0.99), rgba(10,5,20,0.99));">
      <div class="between" style="margin-bottom:4px;gap:6px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-gold">🧱⚔️ 2v2 TETRIS BATTLE</span>
          <span class="tag tag-emerald" id="tet-p2-seat">${esc(getActiveP2SeatBadge(playerMmr))}</span>
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button id="tet-toggle-2p" class="btn btn-gold btn-xs">👥 2-Piece Team ON</button>
          <button id="tet-finish-now" class="btn btn-ghost btn-xs">✓ Finish</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:5px;">
        <div class="metric-pill">💎 Blue (${esc(p1Name)} &amp; ${esc(partnerLabel)}): <strong id="tet-score" style="color:#9cf5d2;">0</strong> · <strong id="tet-bko" style="color:var(--gold-soft);">0L</strong> (<span id="tet-lines">0</span>L)</div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">😈 Evil (${esc(evil1.short)} &amp; ${esc(evil2.short)}): <strong id="tet-evil-score" style="color:#ff85a2;">0</strong> · <strong id="tet-eko" style="color:#fda4af;">0L</strong></div>
        <div class="metric-pill">⚔️ Garbage Sent: <strong id="tet-sent" style="color:#fef08a;">0</strong></div>
        <div class="metric-pill">⏪ Undo [LT]: <strong id="tet-undo-hud" style="color:#bae6fd;">Ready</strong></div>
        <div class="metric-pill" style="border-color:rgba(251,113,133,0.55);">💀 Top-Out · ⏱ <strong id="tet-time">0:00</strong></div>
      </div>

      <canvas id="tetris-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(240,184,91,0.62);background:#100617;"></canvas>

      <div class="between" style="margin-top:6px;gap:6px;flex-wrap:wrap;align-items:center;">
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button type="button" id="tet-p1-left" class="btn btn-ghost btn-xs">◀</button>
          <button type="button" id="tet-p1-rot" class="btn btn-gold btn-xs">⟳ Rot [A/X/B]</button>
          <button type="button" id="tet-p1-right" class="btn btn-ghost btn-xs">▶</button>
          <button type="button" id="tet-p1-drop" class="btn btn-primary btn-xs">⬇ Drop [Up]</button>
          <button type="button" id="tet-hold-lb-btn" class="btn btn-ghost btn-xs">📦 Hold 1 [LB]</button>
          <button type="button" id="tet-hold-rb-btn" class="btn btn-ghost btn-xs">📦 Hold 2 [RB]</button>
          <button type="button" id="tet-undo-btn" class="btn btn-ghost btn-xs">⏪ Undo Own [LT]</button>
          <button type="button" id="tet-spark-btn" class="btn btn-gold btn-xs">✨ Skill 1 [Y]</button>
          <button type="button" id="tet-skill2-btn" class="btn btn-primary btn-xs">🌈 Fever [RT]</button>
        </div>
        <div id="tet-banter" class="dim" style="font-size:0.71rem;max-width:460px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          🎮 Xbox: ←/→ Move · ↓ Fast · ↑ Drop · A/X Rot-L · B Rot-R · LB Hold 1 · RB Hold 2 · LT Undo Own · Y/RT Skills!
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('tetris-canvas');
  const ctx = canvas.getContext('2d');
  const linesEl = document.getElementById('tet-lines');
  const scoreEl = document.getElementById('tet-score');
  const bkoEl = document.getElementById('tet-bko');
  const evilScoreEl = document.getElementById('tet-evil-score');
  const ekoEl = document.getElementById('tet-eko');
  const sentEl = document.getElementById('tet-sent');
  const undoHudEl = document.getElementById('tet-undo-hud');
  const timeEl = document.getElementById('tet-time');
  const banterEl = document.getElementById('tet-banter');
  const sparkBtn = document.getElementById('tet-spark-btn');
  const skill2Btn = document.getElementById('tet-skill2-btn');
  const undoBtn = document.getElementById('tet-undo-btn');
  const p2SeatEl = document.getElementById('tet-p2-seat');

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_tetris',
    gameTitle: '2v2 Competitive Co-Op Tetris',
    charId: charDef?.id || '',
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountCoopTetrisMinigame(container, opts),
    onTeamBoost: (pulse) => {
      if (finished) return;
      shiftBlueUndoCells('popBottom');
      blueBoard.pop();
      blueBoard.unshift(Array(COLS).fill(null));
      blueLines += 1;
      blueScore += 240;
      evilIncoming += 2;
      spawnAttackOrbs('blue', 2);
      feedLine = `🤝 ${pulse?.fromName || partnerLabel} sparked +2 Co-Op Garbage!`;
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.4, 16);
      updateHud();
    }
  });

  // 📦 Dual Independent Hold Slots: [LB] = Hold Slot 1 · [RB] = Hold Slot 2 (hold up to 2 pieces!)
  function triggerHold(owner = 'p1', bank = 'lb') {
    if (finished || paused || countdown.active || topOutLoser) return;
    const isP2 = owner === 'p2' && dualCoop;
    const key = isP2 ? 'p2' : 'p1';
    const curPiece = isP2 ? p2 : p1;
    const hs = holdSlots[key];
    const usedFlag = bank === 'rb' ? 'usedRB' : 'usedLB';
    if (!curPiece || !hs || hs[usedFlag]) return;

    const curTpl = TETROMINOES[curPiece.tplId] || TETROMINOES[0];
    const prevUsedLB = hs.usedLB;
    const prevUsedRB = hs.usedRB;
    let nextPc;
    if (!hs[bank]) {
      hs[bank] = curTpl;
      nextPc = spawnPiece(key, 'blue');
    } else {
      const swapTpl = hs[bank];
      hs[bank] = curTpl;
      nextPc = makePieceFromTpl(key, swapTpl, 'blue');
    }
    if (isP2) p2 = nextPc;
    else p1 = nextPc;
    // Preserve prior bank lock & lock the bank just used until a piece lands (prevents infinite LB<->RB stalling!)
    hs.usedLB = prevUsedLB;
    hs.usedRB = prevUsedRB;
    hs[usedFlag] = true;
    const tag = bank === 'rb' ? '📦 HOLD RB!' : '📦 HOLD LB!';
    tetCallouts.push({ text: tag, x: BX + (isP2 ? COLS * CELL * 0.72 : COLS * CELL * 0.28), y: BY + 96, col: bank === 'rb' ? '#bae6fd' : '#a7f3d0', life: 0.78 });
    audio.playArcadeFoley('tetris_hold');
    updateHud();
  }
  document.getElementById('tet-hold-lb-btn')?.addEventListener('click', () => triggerHold('p1', 'lb'));
  document.getElementById('tet-hold-rb-btn')?.addEventListener('click', () => triggerHold('p1', 'rb'));

  // ⏪ [LT] Undo ONLY Your OWN Last Drop (20s cooldown per player — NEVER undoes your partner/AI's drop!)
  function triggerUndoDrop(owner = 'p1') {
    if (finished || paused || countdown.active || topOutLoser) return;
    const key = owner === 'p2' && dualCoop ? 'p2' : 'p1';
    const whoName = key === 'p2' ? partnerLabel : p1Name;
    const cd = undoCooldowns[key] || 0;
    if (cd > 0) {
      tetCallouts.push({ text: `⏪ UNDO CD (${Math.ceil(cd)}s)`, x: BX + (COLS * CELL) / 2, y: BY + 150, col: '#94a3b8', life: 0.9 });
      audio.playWarning();
      return;
    }
    const snap = lastOwnDrop[key];
    if (!snap) {
      tetCallouts.push({ text: '⏪ DROP YOUR OWN PIECE FIRST!', x: BX + (COLS * CELL) / 2, y: BY + 150, col: '#94a3b8', life: 0.9 });
      audio.playClick();
      return;
    }

    const canExactRestore = snap.dropSeq === blueDropSeq && !snap.boardMutatedAfter;
    if (canExactRestore) {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          blueBoard[r][c] = snap.board[r][c];
        }
      }
      blueScore = snap.score;
      blueLines = snap.lines;
      blueCombo = snap.combo;
      blueB2b = snap.b2b;
      blueIncoming = snap.blueIncoming;
      evilIncoming = snap.evilIncoming;
    } else {
      // Partner/AI dropped or lines shifted since your drop -> selectively remove ONLY your own placed blocks!
      snap.placedCells.forEach(({ x, y }) => {
        if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
          blueBoard[y][x] = null;
        }
      });
      blueScore = Math.max(0, blueScore - 20);
    }

    const restored = {
      ...snap.piece,
      shape: snap.piece.shape.map((row) => [...row]),
      y: 0,
      aiTarget: null
    };
    if (key === 'p2' && dualCoop) p2 = restored;
    else p1 = restored;
    holdSlots[key].usedLB = false;
    holdSlots[key].usedRB = false;
    lastOwnDrop[key] = null;
    undoCooldowns[key] = 20.0;
    audio.playSweep({ f0: 820, f1: 280, duration: 0.2, type: 'triangle', volume: 0.22 });
    audio.playArcadeFoley('tetris_hold');
    tetShockwaves.push({ x: BX + (COLS * CELL) / 2, y: BY + 200, r: 16, maxR: 165, col: '#38bdf8', life: 1 });
    tetCallouts.push({ text: `⏪ ${whoName.slice(0, 8).toUpperCase()} UNDO!`, x: BX + (COLS * CELL) / 2, y: BY + 185, col: '#bae6fd', life: 1.35 });
    feedLine = `⏪ Undid ${whoName}'s own last drop (partner's blocks untouched · 20s CD)!`;
    updateHud();
  }
  undoBtn?.addEventListener('click', () => triggerUndoDrop('p1'));

  let lastTetHudKey = '';
  function updateHud(force = false) {
    const tClock = fmtClock(elapsedSec);
    const uSec = Math.ceil(Math.max(0, undoCooldowns.p1));
    const fSec = Math.ceil(Math.max(0, feverCooldown));
    const ftTenths = feverTimer > 0 ? Math.round(feverTimer * 10) : 0;
    const key = `${blueLines}|${evilLines}|${blueScore}|${evilScore}|${blueSentTotal}|${tClock}|${speedLevel}|${sparkReady}|${piecesPlaced % 3}|${ftTenths}|${fSec}|${uSec}|${Boolean(lastOwnDrop.p1)}|${topOutLoser || ''}|${feedLine}`;
    if (!force && key === lastTetHudKey) return;
    lastTetHudKey = key;
    if (linesEl) linesEl.textContent = String(blueLines);
    if (scoreEl) scoreEl.textContent = String(blueScore);
    if (bkoEl) bkoEl.textContent = topOutWinner === 'blue' ? '🏆 WIN!' : topOutLoser === 'blue' ? '💀 TOP OUT' : `LVL ${speedLevel}`;
    if (evilScoreEl) evilScoreEl.textContent = String(evilScore);
    if (ekoEl) ekoEl.textContent = topOutWinner === 'evil' ? '😈 WIN' : topOutLoser === 'evil' ? '💥 TOPPED OUT' : `${evilLines}L`;
    if (sentEl) sentEl.textContent = String(blueSentTotal);
    if (timeEl) timeEl.textContent = `${tClock}`;
    if (p2SeatEl) p2SeatEl.textContent = getActiveP2SeatBadge(playerMmr);
    if (sparkBtn) {
      sparkBtn.disabled = !sparkReady;
      sparkBtn.textContent = sparkReady ? `✨ Skill 1 [Y]: Row Clear!` : `✨ Skill 1 (${piecesPlaced % 3}/3)`;
    }
    if (skill2Btn) {
      skill2Btn.disabled = feverCooldown > 0;
      skill2Btn.textContent =
        feverTimer > 0
          ? `🌈 Fever (${feverTimer.toFixed(1)}s)`
          : feverCooldown > 0
          ? `🌈 Fever (${fSec}s)`
          : `🌈 Fever [RT]`;
    }
    if (undoBtn) {
      undoBtn.disabled = undoCooldowns.p1 > 0 || !lastOwnDrop.p1;
      undoBtn.textContent =
        undoCooldowns.p1 > 0
          ? `⏪ Undo (${uSec}s)`
          : lastOwnDrop.p1
          ? `⏪ Undo Own [LT] READY`
          : `⏪ Undo Own [LT]`;
    }
    if (undoHudEl) {
      undoHudEl.textContent =
        undoCooldowns.p1 > 0 ? `${uSec}s CD` : lastOwnDrop.p1 ? 'READY!' : '20s CD';
    }
    if (banterEl) banterEl.textContent = feedLine;
  }

  function finish(forcedWinner = null) {
    if (finished) return;
    finished = true;
    try { cleanupArcadeMinigame(); } catch {}
    const winner = forcedWinner || topOutWinner;
    const won = winner ? winner === 'blue' : blueScore >= evilScore;
    const durStr = fmtClock(elapsedSec);
    const pct = Math.max(
      36,
      Math.min(
        100,
        Math.round((won ? 80 : 44) + (winner === 'blue' ? 10 : 0) + Math.min(14, Math.floor(blueLines * 0.9)) + Math.min(10, Math.floor(blueScore / 600)))
      )
    );
    const outcomeSummary =
      winner === 'blue'
        ? `🏆 TOP-OUT VICTORY in ${durStr}! Evil Team reached the ceiling · Blue ${blueScore} pts (${blueLines}L) · ${blueSentTotal} Garbage Sent`
        : winner === 'evil'
        ? `💀 TOP-OUT DEFEAT in ${durStr} — Blue Team reached the ceiling · Blue ${blueScore} pts (${blueLines}L) vs Evil ${evilScore} pts (${evilLines}L)`
        : `Ended at ${durStr} · Blue ${blueScore} pts (${blueLines}L) vs Evil ${evilScore} pts (${evilLines}L) · ${blueSentTotal} Garbage Sent`;
    onComplete({
      pct,
      grade: gradeFromScore(pct),
      streak: blueLines + (won ? 3 : 0),
      coopBonus: true,
      won,
      playerScore: blueScore,
      opponentScore: evilScore,
      outcomeSummary,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  function clearFullRowsOn(side, lockOwner = null) {
    const gridRef = side === 'blue' ? blueBoard : evilBoard;
    const ox = side === 'blue' ? BX : EX;
    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (gridRef[r].every((cell) => cell !== null)) {
        if (side === 'blue') shiftBlueUndoCells('clearRow', r, lockOwner);
        gridRef.splice(r, 1);
        gridRef.unshift(Array(COLS).fill(null));
        cleared += 1;
        flashRows.push({ ox, r, life: 1 });
        for (let k = 0; k < 10; k++) {
          tetParticles.push({
            x: ox + Math.random() * COLS * CELL,
            y: BY + r * CELL + CELL / 2,
            vx: (Math.random() - 0.5) * 200,
            vy: -40 - Math.random() * 140,
            life: 1,
            col: side === 'blue' ? ['#ff7eb6', '#ffd996', '#38d399', '#60a5fa'][k % 4] : ['#fb7185', '#c084fc', '#fda4af'][k % 3],
            size: 3 + Math.random() * 3.5
          });
        }
        r += 1;
      }
    }

    if (cleared === 0) {
      if (side === 'blue') {
        blueCombo = 0;
        if (blueIncoming > 0) {
          const rise = Math.min(4, blueIncoming);
          blueIncoming -= rise;
          applyGarbageRise('blue', rise);
        }
      } else {
        evilCombo = 0;
        if (evilIncoming > 0) {
          const rise = Math.min(4, evilIncoming);
          evilIncoming -= rise;
          applyGarbageRise('evil', rise);
        }
      }
      return 0;
    }

    const hurryBonus = elapsedSec >= 150 ? 2 : elapsedSec >= 90 ? 1 : 0;
    if (side === 'blue') {
      blueLines += cleared;
      blueCombo += 1;
      const gBase = calcTetrisGarbage(cleared, blueCombo, blueB2b);
      const gRaw = gBase > 0 ? gBase + hurryBonus : 0;
      if (cleared >= 4) blueB2b = true;
      else blueB2b = false;
      const pts = Math.round((cleared === 4 ? 800 : cleared === 3 ? 500 : cleared === 2 ? 300 : 120) * (1 + Math.min(1, (blueCombo - 1) * 0.2)));
      blueScore += pts;

      // Authentic Garbage Counter / Attack!
      let attack = gRaw;
      let countered = 0;
      if (attack > 0 && blueIncoming > 0) {
        countered = Math.min(blueIncoming, attack);
        blueIncoming -= countered;
        attack -= countered;
      }
      if (attack > 0) {
        evilIncoming += attack;
        blueSentTotal += attack;
        spawnAttackOrbs('blue', attack);
      }

      const tag =
        cleared >= 4
          ? `👑 TETRIS! +${gRaw} GARBAGE!!`
          : cleared === 3
          ? `🌈 TRIPLE! +${gRaw} GARBAGE!`
          : cleared === 2
          ? `💖 DOUBLE! +${gRaw} GARBAGE!`
          : countered > 0
          ? `🛡️ COUNTERED ${countered}!`
          : `✨ NICE CLEAR!`;
      tetCallouts.push({ text: tag, x: BX + (COLS * CELL) / 2, y: BY + 185, col: '#fef08a', life: 1.35 });
      tetShockwaves.push({ x: BX + (COLS * CELL) / 2, y: BY + 210, r: 16, maxR: cleared >= 4 ? 220 : 140, col: cleared >= 4 ? '#fef08a' : '#ff7eb6', life: 1 });
      tetSparkBursts.push({ x: BX + (COLS * CELL) / 2, y: BY + 210, p: 0, col: '#fef08a' });
      if (cleared >= 3) {
        tetSpeedLines = Math.max(tetSpeedLines, cleared >= 4 ? 1.15 : 0.72);
        tetHitFlash = cleared >= 4 ? 0.55 : 0.32;
        tetHitFlashCol = '#fef08a';
      }
      feedLine = `${tag}${countered > 0 && attack > 0 ? ` (Countered ${countered} + Sent ${attack}!)` : ''}`;
      audio.playArcadeFoley('tetris_clear', cleared);
      tetHype.setMatchState({ myScore: blueScore, enemyScore: evilScore });
      if (cleared >= 3) {
        tetHype.onDamage({ amount: cleared * 5, isFace: true, sourceName: cleared >= 4 ? 'TETRIS!' : 'TRIPLE CLEAR' });
      } else if (cleared >= 2 || countered > 0) {
        tetHype.onGoodMove({ kind: countered > 0 ? 'block' : 'good_move' });
      }
      if (cleared >= 3) {
        screenAuraFlash('gold');
        screenPunch();
        const rect = canvas.getBoundingClientRect();
        burstGoldConfetti(rect.left + rect.width * 0.28, rect.top + rect.height * 0.45, cleared >= 4 ? 26 : 14);
      }
    } else {
      evilLines += cleared;
      evilCombo += 1;
      const gBase = calcTetrisGarbage(cleared, evilCombo, evilB2b);
      const gRaw = gBase > 0 ? gBase + hurryBonus : 0;
      if (cleared >= 4) evilB2b = true;
      else evilB2b = false;
      evilScore += cleared === 4 ? 760 : cleared === 3 ? 460 : cleared === 2 ? 280 : 110;

      let attack = gRaw;
      if (attack > 0 && evilIncoming > 0) {
        const c = Math.min(evilIncoming, attack);
        evilIncoming -= c;
        attack -= c;
      }
      if (attack > 0) {
        blueIncoming += attack;
        spawnAttackOrbs('evil', attack);
        const etag = cleared >= 4 ? `😈 EVIL TETRIS +${attack}!` : cleared === 3 ? `😈 TRIPLE +${attack}!` : `😈 DOUBLE +${attack}!`;
        tetCallouts.push({ text: etag, x: EX + (COLS * CELL) / 2, y: EY + 185, col: '#fda4af', life: 1.3 });
        feedLine = `${etag} Clear lines fast to counter!`;
        tetHype.setMatchState({ myScore: blueScore, enemyScore: evilScore });
        if (attack >= 3) tetHype.tactical('tetris_garbage', { cooldownMs: 12000 });
        else if (attack >= 2) tetHype.onPlayerHurt({ amount: attack * 4, sourceName: `${evil1.short} garbage` });
      }
    }
    // Warn if Blue stack reaches the top danger zone (rows 0..4) + Coach on covered holes!
    if (side === 'blue') {
      const topHigh = blueBoard.slice(0, 5).some((row) => row.some(Boolean));
      if (topHigh) {
        tetHype.tactical('tetris_danger_high', { cooldownMs: 15000 });
      } else {
        let holes = 0;
        for (let c = 0; c < COLS; c++) {
          let seenBlock = false;
          for (let r = 0; r < ROWS; r++) {
            if (blueBoard[r][c]) seenBlock = true;
            else if (seenBlock) holes += 1;
          }
        }
        if (holes >= 5) {
          tetHype.coach('coach_tetris_holes', { cooldownMs: 24000 });
        }
      }
    }
    updateHud();
    return cleared;
  }

  function triggerTopOutLoss(losingSide) {
    if (finished || topOutLoser) return;
    topOutLoser = losingSide;
    topOutWinner = losingSide === 'blue' ? 'evil' : 'blue';
    topOutTimer = 1.35;
    if (losingSide === 'evil') {
      blueKOs = 1;
      blueScore += 600;
      evilIncoming = 0;
      evilShake = 1.65;
      tetSpeedLines = 1.45;
      tetHitFlash = 0.72;
      tetHitFlashCol = '#fef08a';
      tetShockwaves.push({ x: EX + (COLS * CELL) / 2, y: EY + 80, r: 22, maxR: 280, col: '#fef08a', life: 1.2 });
      tetSparkBursts.push({ x: EX + (COLS * CELL) / 2, y: EY + 80, p: 0, col: '#fef08a' });
      try { audio.playArcadeFoley('ko_boom'); } catch {}
      try { screenAuraFlash('gold'); } catch {}
      try { screenPunch(); } catch {}
      try {
        const rect = canvas.getBoundingClientRect();
        burstGoldConfetti(rect.left + rect.width * 0.72, rect.top + rect.height * 0.35, 34);
      } catch {}
      tetCallouts.push({ text: '💥 TOP OUT — BLUE WINS!!', x: EX + (COLS * CELL) / 2, y: EY + 130, col: '#fef08a', life: 1.8 });
      feedLine = `🏆 TOP-OUT VICTORY!! ${evil1.flag || '⚔️'} ${evil1.short} & ${evil2.flag || '⚔️'} ${evil2.short} hit the ceiling!`;
      try {
        tetHype.setMatchState({ myScore: blueScore, enemyScore: evilScore });
        tetHype.onKill({ count: 1, victimName: evil1.short, allowSingleFlirt: true });
      } catch (err) {
        console.warn('[Tetris] top-out hype announcement skipped safely:', err);
      }
    } else {
      evilKOs = 1;
      evilScore += 500;
      blueIncoming = 0;
      blueShake = 1.65;
      tetHitFlash = 0.65;
      tetHitFlashCol = '#fb7185';
      tetShockwaves.push({ x: BX + (COLS * CELL) / 2, y: BY + 80, r: 22, maxR: 260, col: '#fb7185', life: 1.2 });
      try { audio.playWarning(); } catch {}
      try { screenAuraFlash('crimson'); } catch {}
      try { screenPunch(); } catch {}
      tetCallouts.push({ text: '💀 TOPPED OUT — DEFEAT!', x: BX + (COLS * CELL) / 2, y: BY + 130, col: '#fda4af', life: 1.8 });
      try {
        tetHype.setMatchState({ myScore: blueScore, enemyScore: evilScore });
        tetHype.onPlayerHurt({ amount: 25, sourceName: `${evil1.short} top-out` });
      } catch (err) {
        console.warn('[Tetris] top-out defeat announcement skipped safely:', err);
      }
      feedLine = `💀 Blue Team hit the ceiling — Evil Team wins by Top-Out!`;
    }
    try { updateHud(true); } catch {}
  }

  function lockPieceOn(pc) {
    if (!pc || finished || topOutLoser) return;
    const isBlue = pc.side === 'blue';
    const gridRef = isBlue ? blueBoard : evilBoard;
    const placedCells = cellsOf(pc)
      .filter(({ x, y }) => y >= 0 && y < ROWS && x >= 0 && x < COLS)
      .map(({ x, y }) => ({ x, y }));
    if (isBlue && (pc.owner === 'p1' || pc.owner === 'p2')) {
      // Snapshot pre-lock board & exact placed cells per owner so [LT] ONLY undoes your OWN last drop!
      blueDropSeq += 1;
      lastOwnDrop[pc.owner] = {
        dropSeq: blueDropSeq,
        owner: pc.owner,
        board: blueBoard.map((row) => [...row]),
        placedCells,
        boardMutatedAfter: false,
        piece: { ...pc, shape: pc.shape.map((row) => [...row]) },
        score: blueScore,
        lines: blueLines,
        combo: blueCombo,
        b2b: blueB2b,
        blueIncoming,
        evilIncoming
      };
    }
    placedCells.forEach(({ x, y }) => {
      gridRef[y][x] = pc.color;
    });
    if (isBlue) {
      piecesPlaced += 1;
      blueScore += 20;
      blueLockBounce = 1;
      if (piecesPlaced % 3 === 0) sparkReady = true;
      audio.playArcadeFoley('tetris_drop');
    } else {
      evilScore += 18;
    }
    clearFullRowsOn(pc.side, pc.owner);
    if (finished || topOutLoser) return;

    // If any locked block reaches Row 0 (the very top of the board), that team loses by Top-Out!
    if (gridRef[0].some((cell) => cell !== null)) {
      triggerTopOutLoss(pc.side);
      return;
    }

    const nextPc = spawnPiece(pc.owner, pc.side);
    const other =
      pc.owner === 'p1' ? p2 : pc.owner === 'p2' ? p1 : pc.owner === 'e1' ? e2 : e1;
    // If partner's still-airborne piece happened to overlap newly landed blocks, lift it cleanly above them!
    if (other) {
      let guard = 0;
      while (collidesOn(gridRef, other, 0, 0) && other.y > 0 && guard < 6) {
        other.y -= 1;
        guard += 1;
      }
      if (other.owner === 'p2' || other.owner === 'e1' || other.owner === 'e2') {
        other.aiTarget = null;
      }
    }
    if (pc.owner === 'p1') p1 = nextPc;
    else if (pc.owner === 'p2') p2 = nextPc;
    else if (pc.owner === 'e1') e1 = nextPc;
    else e2 = nextPc;

    if (collidesOn(gridRef, nextPc, 0, 0) || (other && collidesOn(gridRef, other, 0, 0))) {
      triggerTopOutLoss(pc.side);
      return;
    }
    updateHud();
  }

  function movePiece(pc, dx, dy) {
    if (finished || paused || countdown.active || topOutLoser || !pc) return false;
    const gridRef = pc.side === 'blue' ? blueBoard : evilBoard;
    if (!collidesOn(gridRef, pc, dx, dy)) {
      pc.x += dx;
      pc.y += dy;
      if (pc.side === 'blue' && dx !== 0) audio.playArcadeFoley('move');
      return true;
    }
    if (dy > 0) lockPieceOn(pc);
    return false;
  }

  function rotatePiece(pc, dir = 1) {
    if (finished || paused || countdown.active || topOutLoser || !pc) return;
    const gridRef = pc.side === 'blue' ? blueBoard : evilBoard;
    const rot = dir < 0 ? rotateMatrixCCW(pc.shape) : rotateMatrix(pc.shape);
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!collidesOn(gridRef, pc, kick, 0, rot)) {
        pc.shape = rot;
        pc.x += kick;
        if (pc.side === 'blue') audio.playArcadeFoley('tetris_rotate');
        return;
      }
    }
  }

  function hardDrop(pc) {
    if (finished || paused || countdown.active || topOutLoser || !pc) return;
    const gridRef = pc.side === 'blue' ? blueBoard : evilBoard;
    const startY = pc.y;
    let steps = 0;
    while (!collidesOn(gridRef, pc, 0, 1) && steps < ROWS) {
      pc.y += 1;
      steps += 1;
    }
    if (pc.side === 'blue') {
      cellsOf(pc).forEach(({ x, y }) => {
        dropBeams.push({ ox: BX, x, y0: Math.max(0, startY), y1: y, col: pc.color, life: 1 });
      });
      blueScore += steps * 2;
    }
    lockPieceOn(pc);
  }

  // Skill 1 [Y]: Clear bottom row cleanly + send +1 garbage!
  sparkBtn?.addEventListener('click', () => {
    if (!sparkReady || finished || paused) return;
    sparkReady = false;
    shiftBlueUndoCells('popBottom');
    blueBoard.pop();
    blueBoard.unshift(Array(COLS).fill(null));
    blueLines += 1;
    blueScore += 180;
    evilIncoming += 1;
    blueSentTotal += 1;
    spawnAttackOrbs('blue', 1);
    tetCallouts.push({ text: '✨ SKILL 1: ROW CLEAR +1!', x: BX + (COLS * CELL) / 2, y: BY + 190, col: '#fef08a', life: 1.2 });
    audio.playArcadeFoley('tetris_clear', 3);
    screenAuraFlash('romance');
    feedLine = `✨ Skill 1 [Y]: ${partnerLabel} swept the bottom row & sent +1 Garbage!`;
    updateHud();
  });

  // Skill 2 [RT]: Velvet Fever Slow-Time (6s chill gravity) + +140 Boost!
  function triggerSkill2() {
    if (finished || paused || feverCooldown > 0) return;
    feverTimer = 6.0;
    feverCooldown = 12.0;
    blueScore += 140;
    tetCallouts.push({ text: '🌈 FEVER SLOW +140!', x: BX + (COLS * CELL) / 2, y: BY + 145, col: '#a7f3d0', life: 1.3 });
    audio.playSuccess();
    screenAuraFlash('gold');
    feedLine = `🌈 Skill 2 [RT]: Velvet Fever Slow-Time active for 6s — stack a 4-Line Tetris (+4 Garbage)!`;
    updateHud();
  }
  skill2Btn?.addEventListener('click', triggerSkill2);

  document.getElementById('tet-toggle-2p')?.addEventListener('click', (e) => {
    dualCoop = !dualCoop;
    p2 = dualCoop ? spawnPiece('p2', 'blue') : null;
    e.currentTarget.textContent = dualCoop ? '👥 2-Piece Team ON' : '👥 1-Piece Solo Board';
    e.currentTarget.className = `btn ${dualCoop ? 'btn-gold' : 'btn-ghost'} btn-xs`;
    audio.playSpark();
  });

  document.getElementById('tet-finish-now')?.addEventListener('click', () => finish());
  document.getElementById('tet-p1-left')?.addEventListener('click', () => movePiece(p1, -1, 0));
  document.getElementById('tet-p1-right')?.addEventListener('click', () => movePiece(p1, 1, 0));
  document.getElementById('tet-p1-rot')?.addEventListener('click', () => rotatePiece(p1, -1));
  document.getElementById('tet-p1-drop')?.addEventListener('click', () => hardDrop(p1));

  const onKey = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'p') { e.preventDefault(); container.querySelector('[data-mg-qol-pause]')?.click(); return; }
    if (k === 'r') { e.preventDefault(); mountCoopTetrisMinigame(container, opts); return; }
    if (k === 'c') { e.preventDefault(); triggerHold('p1', 'lb'); return; }
    if (k === 'v' || e.key === 'Shift') { e.preventDefault(); triggerHold('p1', 'rb'); return; }
    if (k === 'z' || e.key === 'Backspace') { e.preventDefault(); triggerUndoDrop('p1'); return; }
    if (k === 'a') { e.preventDefault(); movePiece(p1, -1, 0); }
    else if (k === 'd') { e.preventDefault(); movePiece(p1, 1, 0); }
    else if (k === 'w') { e.preventDefault(); rotatePiece(p1, -1); }
    else if (k === 's') { e.preventDefault(); movePiece(p1, 0, 1); }
    else if (e.code === 'Space') { e.preventDefault(); hardDrop(p1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (dualCoop) p2LastHumanTs = performance.now(); movePiece(dualCoop ? p2 : p1, -1, 0); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (dualCoop) p2LastHumanTs = performance.now(); movePiece(dualCoop ? p2 : p1, 1, 0); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (dualCoop) p2LastHumanTs = performance.now(); rotatePiece(dualCoop ? p2 : p1, -1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (dualCoop) p2LastHumanTs = performance.now(); movePiece(dualCoop ? p2 : p1, 0, 1); }
    else if (e.code === 'Enter' && dualCoop) { e.preventDefault(); p2LastHumanTs = performance.now(); hardDrop(p2); }
  };
  window.addEventListener('keydown', onKey);

  // Exact Xbox Puyo Puyo Tetris Controls + Dual Hold Slots & Own-Drop Undo:
  // Left/Right Move · Down Fast Drop · Up Instant Drop · A/X Rotate Left · B Rotate Right · LB Hold 1 · RB Hold 2 · LT Undo Own Drop · Y/RT Skills!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      const ownerKey = dualCoop && slot === 1 ? 'p2' : 'p1';
      const tgt = ownerKey === 'p2' ? p2 : p1;
      if (ownerKey === 'p2') p2LastHumanTs = performance.now();
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      if (btn === 'LEFT') movePiece(tgt, -1, 0);
      else if (btn === 'RIGHT') movePiece(tgt, 1, 0);
      else if (btn === 'DOWN') movePiece(tgt, 0, 1);
      else if (btn === 'UP') hardDrop(tgt);
      else if (btn === 'A' || btn === 'X') rotatePiece(tgt, -1);
      else if (btn === 'B') rotatePiece(tgt, 1);
      else if (btn === 'LB') triggerHold(ownerKey, 'lb');
      else if (btn === 'RB') triggerHold(ownerKey, 'rb');
      else if (btn === 'LT') triggerUndoDrop(ownerKey);
      else if (btn === 'Y') sparkBtn?.click();
      else if (btn === 'RT') triggerSkill2();
    },
    { dasMs: 125, arrMs: 36, consumeRb: true, noRepeatDirs: ['UP', 'DOWN'] }
  );

  // Phone 2 (/p2) Live Remote Tetris Controls for P2!
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    if (!dualCoop || !p2) return;
    p2LastHumanTs = performance.now();
    if (btn === 'A' || btn === 'X') rotatePiece(p2, -1);
    else if (btn === 'B') rotatePiece(p2, 1);
    else if (btn === 'Y') hardDrop(p2);
    else if (btn === 'LT' || btn === 'RT') sparkBtn?.click();
  });

  function stepSmartTetrisAi(pc, gridRef, minCol, maxCol, skill, aiOpts = {}) {
    if (!pc) return;
    if (!pc.aiTarget) {
      pc.aiTarget = planTetrisPlacement(gridRef, pc, minCol, maxCol, skill, aiOpts) || { rot: 0, col: Math.floor((minCol + maxCol) / 2) };
      pc.aiRotsDone = 0;
    }
    if ((pc.aiRotsDone || 0) < pc.aiTarget.rot) {
      rotatePiece(pc, 1);
      pc.aiRotsDone = (pc.aiRotsDone || 0) + 1;
      return;
    }
    if (pc.x < pc.aiTarget.col) {
      if (!movePiece(pc, 1, 0)) pc.aiTarget.col = pc.x;
    } else if (pc.x > pc.aiTarget.col) {
      if (!movePiece(pc, -1, 0)) pc.aiTarget.col = pc.x;
    } else {
      // Aligned with target column -> equal MMR-scaled hard-drop rhythm for both Ally and Enemies!
      const dropChance = 0.36 + skill * 0.44;
      if (Math.random() < dropChance) hardDrop(pc);
      else movePiece(pc, 0, 1);
    }
  }

  function drawCellAt(ox, oy, x, y, color, outline = 'rgba(255,255,255,0.5)', alpha = 1, cuteFace = false) {
    const px = ox + x * CELL;
    const py = oy + y * CELL;
    if (color === '__GARBAGE__') {
      drawKawaiiCandyBlock(ctx, px, py, CELL, '#64748b', {
        outline: 'rgba(248,113,113,0.75)',
        alpha,
        face: (x + y) % 4 === 0 ? 'dizzy' : 'none',
        animT: tetAnimT,
        seed: x * 5 + y * 11
      });
      return;
    }
    const faceMode = alpha >= 0.9 && (cuteFace || (x + y) % 4 === 0) ? (feverTimer > 0 ? 'fever' : 'happy') : 'none';
    drawKawaiiCandyBlock(ctx, px, py, CELL, color, { outline, alpha, face: faceMode, animT: tetAnimT, seed: x * 7 + y * 13 });
    if (getMinigameAssists().colorblindSymbols && alpha >= 0.9) {
      const idx = Math.max(0, TETROMINOES.findIndex((t) => t.color === color));
      ctx.save();
      ctx.fillStyle = '#12061b';
      ctx.font = '700 10px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(HIGH_CONTRAST_SYMBOLS[idx % HIGH_CONTRAST_SYMBOLS.length], px + CELL / 2, py + CELL / 2 + 0.5);
      ctx.restore();
    }
  }

  function drawBoardWell(gridRef, ox, oy, title, borderCol, activeA, activeB, shakeAmt) {
    ctx.save();
    if (shakeAmt > 0) ctx.translate((Math.random() - 0.5) * shakeAmt * 8, (Math.random() - 0.5) * shakeAmt * 5);

    // Well backdrop
    const wellBg = ctx.createLinearGradient(ox, oy, ox, oy + ROWS * CELL);
    wellBg.addColorStop(0, 'rgba(30,10,46,0.96)');
    wellBg.addColorStop(1, 'rgba(12,5,22,0.98)');
    ctx.fillStyle = wellBg;
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(ox - 4, oy - 4, COLS * CELL + 8, ROWS * CELL + 8, 12);
    ctx.fill();
    ctx.stroke();

    // Board Header
    drawOutlinedCallout(ctx, title, ox + (COLS * CELL) / 2, oy - 16, borderCol, 13, 1, 1);

    // Subtle Grid + Co-Op Center Divider
    ctx.strokeStyle = 'rgba(255,215,245,0.055)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      ctx.beginPath(); ctx.moveTo(ox + c * CELL, oy); ctx.lineTo(ox + c * CELL, oy + ROWS * CELL); ctx.stroke();
    }
    for (let r = 1; r < ROWS; r++) {
      ctx.beginPath(); ctx.moveTo(ox, oy + r * CELL); ctx.lineTo(ox + COLS * CELL, oy + r * CELL); ctx.stroke();
    }
    ctx.strokeStyle = borderCol === '#38d399' ? 'rgba(240,184,91,0.25)' : 'rgba(244,63,94,0.22)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(ox + (COLS / 2) * CELL, oy); ctx.lineTo(ox + (COLS / 2) * CELL, oy + ROWS * CELL); ctx.stroke();
    ctx.setLineDash([]);

    // Top-Out Ceiling Danger Line (Row 0 = Instant Loss!)
    const inDanger = gridRef.slice(0, 5).some((row) => row.some(Boolean));
    ctx.save();
    ctx.fillStyle = inDanger ? `rgba(244, 63, 94, ${0.18 + Math.sin(tetAnimT * 10) * 0.08})` : 'rgba(244, 63, 94, 0.08)';
    ctx.fillRect(ox, oy, COLS * CELL, CELL);
    ctx.strokeStyle = inDanger ? '#fb7185' : 'rgba(251, 113, 133, 0.45)';
    ctx.lineWidth = inDanger ? 2.2 : 1.4;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(ox, oy + CELL);
    ctx.lineTo(ox + COLS * CELL, oy + CELL);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = inDanger ? '#fda4af' : 'rgba(253, 164, 175, 0.55)';
    ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(inDanger ? '⚠️ TOP-OUT DANGER!! ⚠️' : '▲ TOP-OUT CEILING ▲', ox + (COLS * CELL) / 2, oy + 13.5);
    ctx.restore();

    // Locked blocks
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (gridRef[r][c]) drawCellAt(ox, oy, c, r, gridRef[r][c]);
      }
    }

    // Active ghosts & pieces (airborne pieces pass smoothly through each other without midair collisions!)
    const drawPieceAndGhost = (pc, ringCol, alphaPiece = 1) => {
      if (!pc) return;
      let gy = 0;
      while (!collidesOn(gridRef, pc, 0, gy + 1) && gy < ROWS) gy += 1;
      cellsOf(pc).forEach(({ x, y }) => drawCellAt(ox, oy, x, y + gy, pc.color, ringCol, 0.22));
      cellsOf(pc).forEach(({ x, y }) => drawCellAt(ox, oy, x, y, pc.color, ringCol, alphaPiece, true));
    };
    if (activeB) drawPieceAndGhost(activeB, borderCol === '#38d399' ? '#ff9ec4' : '#d8b4fe', 0.9);
    drawPieceAndGhost(activeA, borderCol === '#38d399' ? '#fff2b2' : '#fda4af', 1);
    ctx.restore();
  }

  function drawGarbageGauge(x, y, h, count, col) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 6, 26, 0.85)';
    ctx.strokeStyle = count > 0 ? col : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = count > 0 ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(x, y, 12, h, 6);
    ctx.fill();
    ctx.stroke();
    if (count > 0) {
      const fillH = Math.min(h - 4, count * CELL);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + h - 2 - fillH, 8, fillH, 4);
      ctx.fill();
      drawOutlinedCallout(ctx, `+${count}`, x + 6, y + h - fillH - 12, col, 11, 1, 1);
    }
    ctx.restore();
  }

  function drawPreviewBox(x, y, w, h, label, tpl, accent, dimmed = false) {
    ctx.save();
    ctx.fillStyle = dimmed ? 'rgba(20, 10, 32, 0.72)' : 'rgba(26, 10, 42, 0.92)';
    ctx.strokeStyle = dimmed ? 'rgba(148, 163, 184, 0.45)' : accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = dimmed ? '#94a3b8' : accent;
    ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + 14);
    if (tpl?.shape) {
      if (dimmed) ctx.globalAlpha = 0.52;
      const rows = tpl.shape.length;
      const cols = tpl.shape[0].length;
      const cs = w <= 104 ? 13.5 : 15;
      const ox = x + (w - cols * cs) / 2;
      const oy = y + 20 + (h - 24 - rows * cs) / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (tpl.shape[r][c]) drawKawaiiCandyBlock(ctx, ox + c * cs, oy + r * cs, cs, tpl.color, { outline: '#fff', face: r === 0 && c === 0 ? 'happy' : 'none' });
        }
      }
    }
    ctx.restore();
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupArcadeMinigame(); return; }
    try {
      const _raw = (ts - lastTs) / 1000;
      const dt = !Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.045, _raw);
      lastTs = ts;
      tetAnimT += dt;
      if (tetCallouts.length > 18) tetCallouts.splice(0, tetCallouts.length - 18);
      if (tetShockwaves.length > 24) tetShockwaves.splice(0, tetShockwaves.length - 24);
      if (tetSparkBursts.length > 20) tetSparkBursts.splice(0, tetSparkBursts.length - 20);
      blueShake = Math.max(0, blueShake - dt * 3.8);
      evilShake = Math.max(0, evilShake - dt * 3.8);
      blueLockBounce = Math.max(0, blueLockBounce - dt * 6.5);
      tetSpeedLines = Math.max(0, tetSpeedLines - dt * 1.45);
      tetHitFlash = Math.max(0, tetHitFlash - dt * 1.8);

      const feverMult = feverTimer > 0 ? 0.48 : 1.0;
      const levelGravityMult = 1 + (speedLevel - 1) * 0.14;
      const dropInterval = Math.max(0.14, 0.72 / (baseSpeedMult * getAssistSpeedMult() * feverMult * levelGravityMult));
      const evilDropInterval = Math.max(0.15, (0.78 - aiProf.skill * 0.42) / levelGravityMult);

      if (topOutLoser) {
        topOutTimer -= dt;
        if (topOutTimer <= 0) {
          finish(topOutWinner);
          return;
        }
      } else if (!paused && countdown.active) {
      stepCountdown(countdown, dt);
    } else if (!paused) {
      elapsedSec += dt;
      const nextLevel = Math.min(10, 1 + Math.floor(elapsedSec / 30));
      if (nextLevel > speedLevel) {
        speedLevel = nextLevel;
        tetCallouts.push({ text: `⚡ SPEED LVL ${speedLevel}!`, x: W / 2, y: 120, col: '#fde047', life: 1.5 });
        if (elapsedSec >= 90 && nextLevel === 4) {
          feedLine = `🔥 HURRY UP! Speed LVL ${speedLevel} & +1 Bonus Garbage on every multi-line clear!`;
          audio.playSpark();
        }
      }
      dropAcc += dt;
      evilDropAcc += dt;
      if (feverTimer > 0) feverTimer = Math.max(0, feverTimer - dt);
      if (feverCooldown > 0) feverCooldown = Math.max(0, feverCooldown - dt);
      if (undoCooldowns.p1 > 0) undoCooldowns.p1 = Math.max(0, undoCooldowns.p1 - dt);
      if (undoCooldowns.p2 > 0) undoCooldowns.p2 = Math.max(0, undoCooldowns.p2 - dt);

      // Smooth Soft-Drop on Pad 1 & Pad 2 / Phone 2!
      const pad0 = gamepad.getLivePad(0);
      if (pad0.down) {
        softDropAcc += dt;
        if (softDropAcc >= 0.045) { softDropAcc = 0; movePiece(p1, 0, 1); }
      } else softDropAcc = 0;

      const p2Ctrl = getSeat2LiveControl({ p2HumanTs: p2LastHumanTs });
      if (p2Ctrl.isHuman) p2LastHumanTs = performance.now();
      if (dualCoop && p2 && p2Ctrl.isHuman) {
        if (p2Ctrl.source === 'phone2') {
          p2RemoteMoveCd -= dt;
          if (p2RemoteMoveCd <= 0) {
            if (p2Ctrl.lx < -0.35) { movePiece(p2, -1, 0); p2RemoteMoveCd = 0.13; }
            else if (p2Ctrl.lx > 0.35) { movePiece(p2, 1, 0); p2RemoteMoveCd = 0.13; }
            else if (p2Ctrl.ly > 0.45) { movePiece(p2, 0, 1); p2RemoteMoveCd = 0.07; }
          }
        }
        const pad1 = gamepad.getLivePad(1);
        if (pad1.connected && pad1.down) {
          softDropAccP2 += dt;
          if (softDropAccP2 >= 0.045) { softDropAccP2 = 0; movePiece(p2, 0, 1); }
        } else softDropAccP2 = 0;
      }

      if (dropAcc >= dropInterval) {
        dropAcc = 0;
        movePiece(p1, 0, 1);
        if (dualCoop && p2 && !topOutLoser) movePiece(p2, 0, 1);
      }
      if (!topOutLoser && evilDropAcc >= evilDropInterval) {
        evilDropAcc = 0;
        movePiece(e1, 0, 1);
        if (!topOutLoser) movePiece(e2, 0, 1);
      }

      // 🤖 MMR-MATCHED CO-OP ALLY & EVIL ENEMY AI (same MMR skill & pace; Ally freely helps across the whole board!)
      const aiCadence = Math.max(0.11, (0.46 - aiProf.skill * 0.26) / (1 + (speedLevel - 1) * 0.08));
      const mmrSkill = aiProf.skill;
      if (!topOutLoser && dualCoop && p2 && !p2Ctrl.isHuman && performance.now() - p2LastHumanTs > 3500) {
        p2AiAcc += dt;
        if (p2AiAcc >= aiCadence * 1.04) {
          p2AiAcc = 0;
          const p1W = p1?.shape?.[0]?.length || 2;
          stepSmartTetrisAi(p2, blueBoard, 0, COLS - 1, mmrSkill, {
            isAlly: true,
            avoidX0: p1 ? p1.x : -99,
            avoidX1: p1 ? p1.x + p1W - 1 : -99
          });
        }
      }

      // 😈 LIVE EVIL MIRROR DUO AI (matched to the exact same MMR tier as your Ally!)
      if (!topOutLoser) {
        evilAi1Acc += dt;
        if (evilAi1Acc >= aiCadence * 1.02) {
          evilAi1Acc = 0;
          stepSmartTetrisAi(e1, evilBoard, 0, 5, mmrSkill, { isAlly: false });
        }
      }
      if (!topOutLoser) {
        evilAi2Acc += dt;
        if (evilAi2Acc >= aiCadence * 1.08) {
          evilAi2Acc = 0;
          stepSmartTetrisAi(e2, evilBoard, 6, COLS - 1, mmrSkill, { isAlly: false });
        }
      }

      updateHud();
    }

    // Starry Arcade Stage Backdrop
    const bgG = ctx.createLinearGradient(0, 0, W, H);
    bgG.addColorStop(0, feverTimer > 0 ? '#3e1252' : '#240c3a');
    bgG.addColorStop(0.5, '#140826');
    bgG.addColorStop(1, '#2b0920');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, W, H);
    drawSakuraPetals(ctx, W, H, tetAnimT, 14, 0.28);
    drawFairyLightGarland(ctx, 12, W - 12, 4, tetAnimT, 16);

    // Draw BOTH Full 12×20 Boards Side-by-Side!
    drawBoardWell(blueBoard, BX, BY + Math.sin(blueLockBounce * Math.PI) * 3.2, `💎 BLUE TEAM (${p1Name.slice(0, 8)} + ${partnerLabel.slice(0, 8)})`, '#38d399', p1, dualCoop ? p2 : null, blueShake);
    drawGarbageGauge(BX + COLS * CELL + 10, BY, ROWS * CELL, blueIncoming, '#fb7185');

    drawBoardWell(evilBoard, EX, EY, `😈 EVIL TEAM (${evil1.short.slice(0, 8)} + ${evil2.short.slice(0, 8)})`, '#fb7185', e1, e2, evilShake);
    drawGarbageGauge(EX - 22, EY, ROWS * CELL, evilIncoming, '#fef08a');

    // Center VS Battle Console (x = 330..710, center = 520)
    const CX = W / 2;
    drawOutlinedCallout(ctx, '⚔️ 2v2 TOP-OUT BATTLE', CX, 66, '#fef08a', 18, 1, 1);
    drawOutlinedCallout(
      ctx,
      `⏱ ${fmtClock(elapsedSec)} · LVL ${speedLevel}${elapsedSec >= 90 ? ' 🔥' : ''}`,
      CX,
      96,
      elapsedSec >= 90 ? '#fde047' : '#ffffff',
      20,
      1,
      1
    );

    // Team Lines & Stack Height Scoreboard Box
    const getStackH = (gridRef) => {
      for (let r = 0; r < ROWS; r++) {
        if (gridRef[r].some(Boolean)) return ROWS - r;
      }
      return 0;
    };
    const blueH = getStackH(blueBoard);
    const evilH = getStackH(evilBoard);
    ctx.fillStyle = 'rgba(20, 8, 36, 0.88)';
    ctx.strokeStyle = 'rgba(240,184,91,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(CX - 155, 114, 310, 56, 12);
    ctx.fill();
    ctx.stroke();
    drawOutlinedCallout(ctx, `💎 ${blueLines}L (${blueH}/20)`, CX - 82, 136, blueH >= 15 ? '#fda4af' : '#9cf5d2', 14.5, 1, 1);
    drawOutlinedCallout(ctx, 'VS', CX, 142, '#f0b85b', 13, 1, 1);
    drawOutlinedCallout(ctx, `😈 ${evilLines}L (${evilH}/20)`, CX + 82, 136, evilH >= 15 ? '#fde047' : '#ff85a2', 14.5, 1, 1);
    ctx.fillStyle = '#d8b4fe';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${blueScore} pts`, CX - 82, 158);
    ctx.fillText(`${evilScore} pts`, CX + 82, 158);

    // NEXT + DUAL HOLD [LB] & [RB] Previews inside Center Column!
    drawPreviewBox(CX - 155, 184, 98, 78, '🔮 NEXT', nextP1Tpl, '#f0b85b', false);
    drawPreviewBox(CX - 49, 184, 98, 78, '📦 HOLD [LB]', holdSlots.p1.lb, '#38d399', holdSlots.p1.usedLB);
    drawPreviewBox(CX + 57, 184, 98, 78, '📦 HOLD [RB]', holdSlots.p1.rb, '#38bdf8', holdSlots.p1.usedRB);

    // Authentic Garbage Rules Card!
    ctx.fillStyle = 'rgba(24, 9, 42, 0.86)';
    ctx.strokeStyle = 'rgba(255,148,200,0.48)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(CX - 155, 276, 310, 96, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💥 REAL MULTIPLAYER GARBAGE', CX, 296);
    ctx.fillStyle = '#fff5fb';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('2 Lines (Double)  →  +1 Garbage Line', CX, 318);
    ctx.fillText('3 Lines (Triple)  →  +2 Garbage Lines', CX, 338);
    ctx.fillStyle = '#fde047';
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('4 Lines (TETRIS!) →  +4 GARBAGE LINES!!', CX, 360);

    // Same-MMR Auto-AI & Incoming Status Pill
    ctx.fillStyle = 'rgba(14, 34, 36, 0.85)';
    ctx.strokeStyle = 'rgba(56,211,153,0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(CX - 155, 386, 310, 74, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9cf5d2';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`🤖 ALLY & RIVALS MATCHED TO ${playerMmr} MMR`, CX, 408);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(blueIncoming > 0 ? `⚠️ ${blueIncoming} Garbage Incoming — Clear Lines to Counter!` : '✅ Clear lines to fire garbage & KO the Evil Board!', CX, 428);
    ctx.fillStyle = undoCooldowns.p1 > 0 ? '#94a3b8' : lastOwnDrop.p1 ? '#38bdf8' : '#cbd5e1';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      undoCooldowns.p1 > 0
        ? `⏪ Undo Own [LT]: Recharging (${Math.ceil(undoCooldowns.p1)}s) · Sent: ${blueSentTotal}`
        : lastOwnDrop.p1
        ? `⏪ Undo Own Drop [LT]: READY! · Sent: ${blueSentTotal}`
        : `⏪ Undo Own [LT] (20s CD) · Blue Combo: ×${blueCombo}`,
      CX,
      449
    );

    // Hard-drop rainbow beams
    dropBeams = dropBeams.filter((b) => b.life > 0.05);
    dropBeams.forEach((b) => {
      b.life -= dt * 4.5;
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life * 0.42);
      const beamG = ctx.createLinearGradient(0, BY + b.y0 * CELL, 0, BY + (b.y1 + 1) * CELL);
      beamG.addColorStop(0, 'transparent');
      beamG.addColorStop(1, b.col);
      ctx.fillStyle = beamG;
      ctx.fillRect(b.ox + b.x * CELL + 2, BY + b.y0 * CELL, CELL - 4, (b.y1 - b.y0 + 1) * CELL);
      ctx.restore();
    });

    // Row clear flash beams
    flashRows = flashRows.filter((f) => f.life > 0.04);
    flashRows.forEach((f) => {
      f.life -= dt * 3.0;
      ctx.fillStyle = `rgba(255,236,180,${f.life * 0.8})`;
      ctx.fillRect(f.ox, BY + f.r * CELL, COLS * CELL, CELL);
    });

    // Flying Attack Garbage Orbs arcing board-to-board with impact shockwaves!
    for (let oi = attackOrbs.length - 1; oi >= 0; oi--) {
      const o = attackOrbs[oi];
      o.t += dt * 2.25;
      if (o.t < 0) continue;
      if (o.t >= 1) {
        tetShockwaves.push({ x: o.tx, y: o.ty, r: 8, maxR: 72, col: o.col, life: 0.9 });
        tetSparkBursts.push({ x: o.tx, y: o.ty, p: 0, col: o.col });
        attackOrbs.splice(oi, 1);
        continue;
      }
      const p = o.t;
      const x = o.sx + (o.tx - o.sx) * p;
      const y = o.sy + (o.ty - o.sy) * p - Math.sin(p * Math.PI) * 95;
      ctx.save();
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = o.col;
      ctx.beginPath();
      ctx.arc(x, y, o.size * 1.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(x, y, o.size, 0, Math.PI * 2);
      ctx.fill();
      drawSparkleStar(ctx, x, y, o.size * 1.15, '#ffffff', tetAnimT * 12);
      ctx.restore();
    }

    // Neon Shockwaves, Hit Sparks, Anime Speedlines & Elastic Score Pops!
    tetShockwaves = tetShockwaves.filter((sw) => sw.life > 0.04);
    tetShockwaves.forEach((sw) => {
      sw.life -= dt * 2.3;
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 8.5);
      drawShockwaveRing(ctx, sw.x, sw.y, sw.r, sw.col, sw.life, 4.5);
    });
    tetSparkBursts = tetSparkBursts.filter((sb) => sb.p < 1);
    tetSparkBursts.forEach((sb) => {
      sb.p += dt * 3.4;
      drawSparkBurst(ctx, sb.x, sb.y, sb.p, sb.col, 10);
    });
    if (tetSpeedLines > 0.03) drawAnimeSpeedLines(ctx, W, H, tetAnimT, tetSpeedLines, '#fef08a');
    if (tetHitFlash > 0.02) drawHitFlash(ctx, W, H, tetHitFlash, tetHitFlashCol);

    // Sparkle particles & elastic callouts
    tetParticles = tetParticles.filter((pt) => pt.life > 0.04);
    tetParticles.forEach((pt, idx) => {
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 310 * dt; pt.life -= dt * 1.9;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life);
      if (idx % 3 === 0) drawCuteHeart(ctx, pt.x, pt.y, pt.size * 1.35, pt.col, '#ffffff', false);
      else drawSparkleStar(ctx, pt.x, pt.y, pt.size * 1.45, pt.col, tetAnimT * 6 + idx);
      ctx.restore();
    });
    tetCallouts = tetCallouts.filter((co) => co.life > 0.04);
    tetCallouts.forEach((co) => {
      co.y -= dt * 36; co.life -= dt * 1.05;
      drawFloatingScorePop(ctx, co.text, co.x, co.y, co.col || '#fff8dc', co.life, 18);
    });

    if (topOutLoser) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: topOutWinner === 'blue' ? '🏆 TOP-OUT VICTORY!!' : '💀 TOP OUT — DEFEAT!',
        subtitle:
          topOutWinner === 'blue'
            ? `Evil Team hit the ceiling at ${fmtClock(elapsedSec)} — Blue Team wins!`
            : `Blue Team hit the ceiling at ${fmtClock(elapsedSec)} — Evil Team wins!`,
        accent: topOutWinner === 'blue' ? '#38d399' : '#fb7185'
      });
    } else if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ 2v2 TETRIS PAUSED', subtitle: 'Press [Start / P] to Resume · [R] Restart', accent: '#f0b85b' });
    } else if (countdown.active) {
      drawCountdownOnCanvas(ctx, W, H, countdown);
    }
    } catch (err) {
      console.warn('[Tetris] frame recovered safely:', err);
      if (topOutLoser && topOutTimer <= 0 && !finished) {
        finish(topOutWinner);
        return;
      }
    }

    if (!finished) raf = requestAnimationFrame(frame);
  }

  updateHud();
  raf = requestAnimationFrame(frame);
  activeArcadeCleanup = () => {
    finished = true;
    try { tetHype.destroy(); } catch {}
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    unsubRemoteP2();
    unbindQol();
  };
}

// =========================================================================
// 2. 🎾 PENTHOUSE SUNSET DOUBLES — CO-OP TENNIS (60FPS ROOFTOP COURT!)
// =========================================================================
export function mountCoopTennisMinigame(container, opts) {
  const { charDef, stakesMode = 'romance', coop = false, p1Name = 'P1', p2Name = 'P2', trialMode = 'standard', skillCalibration = null, onComplete } = opts;
  cleanupBdsmMinigame();
  cleanupEverydayMinigame();
  cleanupArcadeMinigame({ preserveMatch: true });

  const gameDef = getStoryArcadeById('arcade_tennis');
  const first = (charDef?.name || 'Elena').split(' ')[0];
  const [tenEvil1, tenEvil2] = getEvilRivalDuo('arcade_tennis', charDef?.id || 'graxdre');
  const tenHype = createAllyHypeSession({
    allyName: charDef?.name || p2Name || first,
    allyIcon: '🎾',
    allyCharId: charDef?.id || null,
    enemies: [tenEvil1, tenEvil2],
    isAiAlly: !coop,
    gameId: 'arcade_tennis',
    rapidWindowMs: 8500
  });
  const trial = getTrialConfig(trialMode);
  const speedMult = (skillCalibration?.speedMult || 1.0) * trial.speedMult;
  const WIN_PTS = 5;

  let myScore = 0;
  let rivalScore = 0;
  let bestRally = 0;
  let curRally = 0;
  let smashCooldown = 0;
  let smashFlash = 0;
  let paused = false;
  const countdown = createCountdownState(1.95);
  let finished = false;
  let raf = null;
  let lastTs = performance.now();

  const W = 740;
  const H = 315;
  const PAD_H = Math.round(78 * (trial.winMult || 1));

  // Left Team: P1 (Front Net) & P2/AI Partner (Deep Baseline)
  const p1 = { x: 185, y: H * 0.4, h: PAD_H, vy: 0 };
  const p2 = { x: 46, y: H * 0.65, h: PAD_H + 8, vy: 0 };
  // Right Team: Rivals (Net + Baseline)
  const rivNet = { x: W - 185, y: H * 0.55, h: 66 };
  const rivBase = { x: W - 46, y: H * 0.45, h: 72 };

  const ball = { x: W * 0.5, y: H * 0.5, vx: -255 * speedMult, vy: 95, r: 9, trail: [] };
  const keys = {};

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:850px;border-color:rgba(56,211,153,0.6);background:linear-gradient(155deg, rgba(16,28,44,0.98), rgba(10,12,24,0.99));">
      <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-emerald">🎾 PENTHOUSE SUNSET DOUBLES · TEAM CO-OP (ZERO 1v1!)</span>
            <span class="tag tag-gold">${coop ? `🤝 SAME TEAM: ${esc(p1Name)} (Net) + ${esc(p2Name)} (Baseline) vs. Stage Bots` : `🤖 ${esc(p1Name)} Net + ${esc(first)} AI Baseline`}</span>
          </div>
          <h2 style="margin-top:4px;">Sky Club Doubles Match with ${esc(first)}</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button id="ten-finish-now" class="btn btn-ghost btn-xs">✓ End Match</button>
          <button class="btn btn-gold btn-xs" data-sim-active-mg="arcade_tennis" data-sim-char="${esc(charDef?.id || '')}">⚡ Sim [RB]</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:8px;">
        <div class="metric-pill">Our Team: <strong id="ten-us" style="color:#9cf5d2;">0</strong></div>
        <div class="metric-pill">Rivals: <strong id="ten-them" style="color:#ff9ec4;">0</strong></div>
        <div class="metric-pill">Rally: <strong id="ten-rally">0</strong> (Best: <span id="ten-best">0</span>)</div>
        <div class="metric-pill">First to <strong>${WIN_PTS}</strong> Wins!</div>
      </div>

      <canvas id="tennis-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:ns-resize;border-color:rgba(56,211,153,0.55);"></canvas>

      <div class="mini-card between" style="margin-top:10px;gap:12px;border-color:rgba(240,184,91,0.45);">
        <img src="${esc(charDef?.portrait || 'assets/images/elena.jpg')}" alt="${esc(first)}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);" />
        <div id="ten-banter" style="flex:1;font-size:0.82rem;color:#fff2f8;">
          ${esc(gameDef.storyIntro(first, stakesMode))}
        </div>
        <button id="ten-smash-btn" class="btn btn-gold btn-sm">🔥 Velvet Smash [SPACE]</button>
      </div>

      <div class="dim" style="text-align:center;font-size:0.72rem;margin-top:7px;">
        Move Mouse/Touch vertically on the court (or <strong>W/S</strong>${coop ? ' for P1 Net · <strong>↑/↓</strong> for P2 Baseline' : ' / ↑/↓'}) · Press <strong>SPACE</strong> for a Velvet Power Smash!
      </div>
    </div>
  `;

  const canvas = document.getElementById('tennis-canvas');
  const ctx = canvas.getContext('2d');
  const usEl = document.getElementById('ten-us');
  const themEl = document.getElementById('ten-them');
  const rallyEl = document.getElementById('ten-rally');
  const bestEl = document.getElementById('ten-best');
  const banterEl = document.getElementById('ten-banter');
  const smashBtn = document.getElementById('ten-smash-btn');

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_tennis',
    gameTitle: 'Penthouse Sunset Doubles (Co-Op Tennis)',
    charId: charDef?.id || '',
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountCoopTennisMinigame(container, opts),
    onTeamBoost: (pulse) => {
      if (finished) return;
      smashCooldown = 0;
      smashFlash = 0.55;
      curRally += 2;
      if (curRally > bestRally) bestRally = curRally;
      ball.vx = Math.abs(ball.vx) * 1.18 + 90;
      rallyEl.textContent = String(curRally);
      bestEl.textContent = String(bestRally);
      banterEl.textContent = `🤝 ${pulse?.fromName || p2Name} triggered a Cooperative Golden Smash (+2 Rally Synergy)!`;
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.42, 16);
    }
  });

  function serveBall(towardUs = true) {
    ball.x = W * 0.5;
    ball.y = H * (0.28 + Math.random() * 0.44);
    ball.vx = (towardUs ? -1 : 1) * (255 * speedMult);
    ball.vy = (Math.random() > 0.5 ? 1 : -1) * (90 + Math.random() * 70);
    ball.trail = [];
    curRally = 0;
    rallyEl.textContent = '0';
  }

  function finish() {
    if (finished) return;
    finished = true;
    cleanupArcadeMinigame();
    const won = myScore >= rivalScore;
    const pct = Math.max(
      48,
      Math.min(100, Math.round((won ? 74 : 48) + myScore * 4.5 + Math.min(14, bestRally * 2) - rivalScore * 2))
    );
    onComplete({
      pct,
      grade: gradeFromScore(pct),
      streak: bestRally,
      coopBonus: coop,
      won,
      playerScore: myScore,
      opponentScore: rivalScore,
      outcomeSummary: `Our Team ${myScore} – ${rivalScore} Rivals · Best Rally ${bestRally}`,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  function triggerSmash() {
    if (finished || paused || countdown.active || smashCooldown > 0) return;
    smashCooldown = 3.2;
    smashFlash = 1;
    if (ball.vx > 0 || ball.x < W * 0.52) {
      ball.vx = Math.abs(ball.vx) * 1.38 + 80;
      audio.playArcadeFoley('tennis_smash');
      screenPunch();
      banterEl.textContent = `🔥 VELVET POWER SMASH! ${first}: "BOOM—nobody's returning that skyline rocket!"`;
    } else {
      audio.playArcadeFoley('tennis_hit', 3);
    }
  }

  function predictBallYAtX(targetX) {
    if (ball.vx >= 0 || ball.x <= targetX) return null;
    const timeToX = (targetX - ball.x) / ball.vx;
    let py = ball.y + ball.vy * timeToX;
    const minY = 10 + ball.r;
    const maxY = H - 10 - ball.r;
    const span = maxY - minY;
    let guard = 0;
    while ((py < minY || py > maxY) && guard < 6) {
      guard += 1;
      if (py < minY) py = minY + (minY - py);
      if (py > maxY) py = maxY - (py - maxY);
    }
    return Math.max(minY, Math.min(minY + span, py));
  }

  document.getElementById('ten-smash-btn')?.addEventListener('click', triggerSmash);
  document.getElementById('ten-finish-now')?.addEventListener('click', () => finish());

  let lastSmashLabel = '';
  let tenSparks = [];
  let tenRings = [];
  let tenAnimT = 0;
  let hitstop = 0;
  let pointerTargetY1 = null;
  let pointerTargetY2 = null;

  const onPointerMove = (e) => {
    const { x: relX, y: relY } = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    if (coop && relX < 120) {
      pointerTargetY2 = Math.max(p2.h / 2, Math.min(H - p2.h / 2, relY));
    } else {
      pointerTargetY1 = Math.max(p1.h / 2, Math.min(H - p1.h / 2, relY));
    }
  };
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', (e) => {
    onPointerMove(e);
  });

  const onKeyDown = (e) => {
    const lk = e.key.toLowerCase();
    if (lk === 'p') {
      e.preventDefault();
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }
    if (lk === 'r') {
      e.preventDefault();
      mountCoopTennisMinigame(container, opts);
      return;
    }
    pointerTargetY1 = null;
    keys[lk] = true;
    keys[e.key] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      triggerSmash();
    }
  };
  const onKeyUp = (e) => {
    keys[e.key.toLowerCase()] = false;
    keys[e.key] = false;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  // Smooth analog movement is read every 60fps frame via gamepad.getLivePad(); face buttons handle Smash/Pause!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'A' || btn === 'X' || btn === 'RT') triggerSmash();
      else if (btn === 'PAUSE') container.querySelector('[data-mg-qol-pause]')?.click();
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: false }
  );

  function spawnTennisSparks(x, y, col, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      tenSparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, col, r: 2 + Math.random() * 3.5 });
    }
  }

  function checkPaddleHit(pad, dirX, isOurs = false) {
    if (Math.abs(ball.x - pad.x) <= 16 && Math.abs(ball.y - pad.y) <= pad.h * 0.54 + ball.r) {
      if ((dirX > 0 && ball.vx < 0) || (dirX < 0 && ball.vx > 0)) {
        const offset = (ball.y - pad.y) / (pad.h * 0.5);
        const spd = Math.min(560, Math.hypot(ball.vx, ball.vy) * 1.055 + 14);
        ball.vx = dirX * Math.max(220, spd * 0.92);
        ball.vy = offset * 285 + (pad.vy || 0) * 0.22;
        ball.x = pad.x + dirX * 16;
        pad.bounce = 1;
        hitstop = 0.028;
        curRally += 1;
        if (curRally > bestRally) bestRally = curRally;
        rallyEl.textContent = String(curRally);
        bestEl.textContent = String(bestRally);
        spawnTennisSparks(ball.x, ball.y, isOurs ? '#ffd996' : '#ff7eb6', 14);
        tenRings.push({ x: ball.x, y: ball.y, r: 8, maxR: 54, col: isOurs ? '#fef08a' : '#ff7eb6', life: 1 });
        audio.playArcadeFoley('tennis_hit', curRally);
        if (isOurs && curRally % 4 === 0) {
          banterEl.textContent = `${first}: ${gameDef.cheers[curRally % gameDef.cheers.length]}`;
        }
      }
    }
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupArcadeMinigame(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = !Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw);
    lastTs = ts;
    tenAnimT += dt;
    [p1, p2, rivNet, rivBase].forEach((pd) => {
      pd.bounce = Math.max(0, (pd.bounce || 0) - dt * 5.5);
    });
    const assists = getMinigameAssists();
    const aSpeed = getAssistSpeedMult();

    if (!paused && countdown.active) {
      stepCountdown(countdown, dt);
    } else if (!paused) {
      smashFlash = Math.max(0, smashFlash - dt * 2.5);
      if (smashCooldown > 0) {
        smashCooldown = Math.max(0, smashCooldown - dt);
      }
      if (smashBtn) {
        const nextLabel = smashCooldown > 0 ? `⚡ Recharging (${smashCooldown.toFixed(1)}s)` : '🔥 Velvet Smash [A / SPACE]';
        if (nextLabel !== lastSmashLabel) {
          lastSmashLabel = nextLabel;
          smashBtn.disabled = smashCooldown > 0;
          smashBtn.textContent = nextLabel;
        }
      }

      // 60fps Silky-Smooth Analog Stick + D-Pad + Keyboard Velocity Physics!
      const pad0 = gamepad.getLivePad(0);
      const pad1 = gamepad.getLivePad(1);
      const maxSpd = 490;
      let input1 = 0;
      if (Math.abs(pad0.ly) > 0.01) input1 = pad0.ly;
      else if (pad0.up || keys['w'] || (!coop && keys['ArrowUp'])) input1 = -1;
      else if (pad0.down || keys['s'] || (!coop && keys['ArrowDown'])) input1 = 1;

      if (input1 !== 0) {
        pointerTargetY1 = null;
        p1.vy += (input1 * maxSpd - p1.vy) * Math.min(1, dt * 20);
        p1.y += p1.vy * dt;
      } else if (pointerTargetY1 !== null) {
        const dy1 = pointerTargetY1 - p1.y;
        p1.vy = dy1 * 18;
        p1.y += dy1 * Math.min(1, dt * 18);
      } else {
        p1.vy *= Math.pow(0.001, dt);
        p1.y += p1.vy * dt;
      }
      p1.y = Math.max(p1.h / 2, Math.min(H - p1.h / 2, p1.y));

      const tenAiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000);
      const p2Ctrl = getSeat2LiveControl({ keys });
      let input2 = 0;
      if (p2Ctrl.isHuman && Math.abs(p2Ctrl.ly) > 0.04) input2 = p2Ctrl.ly;
      else if (pad1.connected && pad1.up) input2 = -1;
      else if (pad1.connected && pad1.down) input2 = 1;
      else if (coop && keys['ArrowUp']) input2 = -1;
      else if (coop && keys['ArrowDown']) input2 = 1;

      if (input2 !== 0) {
        pointerTargetY2 = null;
        p2.vy += (input2 * maxSpd - p2.vy) * Math.min(1, dt * 20);
        p2.y += p2.vy * dt;
      } else if (pointerTargetY2 !== null) {
        const dy2 = pointerTargetY2 - p2.y;
        p2.vy = dy2 * 18;
        p2.y += dy2 * Math.min(1, dt * 18);
      } else if (!p2Ctrl.isHuman && !pad1.connected) {
        // Smart Same-MMR Co-Op Baseline Partner automatically covers deep shots when solo on Xbox!
        const targetY = ball.vx < 0 ? ball.y : H * 0.55;
        const diff = targetY - p2.y;
        const aiSpd = 235 + tenAiProf.skill * 210;
        p2.vy = Math.sign(diff) * Math.min(Math.abs(diff) * (5.5 + tenAiProf.skill * 4), aiSpd);
        p2.y += p2.vy * dt;
      } else {
        p2.vy *= Math.pow(0.001, dt);
        p2.y += p2.vy * dt;
      }
      p2.y = Math.max(p2.h / 2, Math.min(H - p2.h / 2, p2.y));

      const rivSpeed = (trial.id === 'grandmaster' ? 240 : trial.id === 'pro' ? 210 : 178) * aSpeed;
      const rnDiff = (ball.vx > 0 && ball.x < W * 0.72 ? ball.y : H * 0.4) - rivNet.y;
      rivNet.y += Math.sign(rnDiff) * Math.min(Math.abs(rnDiff), rivSpeed * 0.82 * dt);
      const rbDiff = (ball.vx > 0 ? ball.y : H * 0.55) - rivBase.y;
      rivBase.y += Math.sign(rbDiff) * Math.min(Math.abs(rbDiff), rivSpeed * dt);
      rivNet.y = Math.max(rivNet.h / 2, Math.min(H - rivNet.h / 2, rivNet.y));
      rivBase.y = Math.max(rivBase.h / 2, Math.min(H - rivBase.h / 2, rivBase.y));

      if (hitstop > 0) {
        hitstop -= dt;
      } else {
        ball.x += ball.vx * aSpeed * dt;
        ball.y += ball.vy * aSpeed * dt;
        ball.trail.push({ x: ball.x, y: ball.y });
        if (ball.trail.length > 14) ball.trail.shift();
      }

      if (ball.y - ball.r < 10) { ball.y = 10 + ball.r; ball.vy = Math.abs(ball.vy); spawnTennisSparks(ball.x, ball.y, '#9cf5d2', 6); audio.playArcadeFoley('move'); }
      if (ball.y + ball.r > H - 10) { ball.y = H - 10 - ball.r; ball.vy = -Math.abs(ball.vy); spawnTennisSparks(ball.x, ball.y, '#9cf5d2', 6); audio.playArcadeFoley('move'); }

      checkPaddleHit(p1, 1, true);
      checkPaddleHit(p2, 1, true);
      checkPaddleHit(rivNet, -1, false);
      checkPaddleHit(rivBase, -1, false);

      if (ball.x > W + 12) {
        myScore += 1;
        usEl.textContent = String(myScore);
        audio.playArcadeFoley('tennis_point');
        screenAuraFlash('gold');
        banterEl.textContent = `🎾 POINT OUR TEAM (${myScore}–${rivalScore})! ${first}: ${gameDef.cheers[myScore % gameDef.cheers.length]}`;
        tenHype.setMatchState({ myScore, enemyScore: rivalScore });
        tenHype.onKill({ count: 1, victimName: `${tenEvil1.short}'s court`, allowSingleFlirt: true });
        if (myScore === WIN_PTS - 1) tenHype.tactical('match_point', { cooldownMs: 15000 });
        if (myScore >= WIN_PTS) {
          setTimeout(finish, 480);
          return;
        }
        serveBall(false);
      } else if (ball.x < -12) {
        rivalScore += 1;
        themEl.textContent = String(rivalScore);
        audio.playWarning();
        banterEl.textContent = `Rivals sneaked one past (${myScore}–${rivalScore}) — ${first}: "Shake it off, cover the angle!"`;
        tenHype.setMatchState({ myScore, enemyScore: rivalScore });
        tenHype.onPlayerHurt({ amount: 10, sourceName: `${tenEvil1.short} smash` });
        if (rivalScore === WIN_PTS - 1) tenHype.tactical('match_point', { cooldownMs: 15000 });
        if (rivalScore >= WIN_PTS) {
          setTimeout(finish, 480);
          return;
        }
        serveBall(true);
      }
    }

    // Draw Dreamy Pastel Iloilo/Santorini Rooftop Sunset Court with Fairy Lights & Petals!
    drawCuteTennisCourt(ctx, W, H, tenAnimT);

    // Draw Adorable Plush Chibi Mascot Paddles (Crown, Pink Bow & Cheeky Cat-Ear Rivals!)
    drawCuteTennisPaddle(ctx, p1, { colA: '#fef08a', colB: '#f59e0b', label: `${p1Name.slice(0, 6)} NET`, accessory: 'crown', lookDir: 1, animT: tenAnimT, bounce: p1.bounce || 0 });
    drawCuteTennisPaddle(ctx, p2, { colA: '#fbcfe8', colB: '#ec4899', label: coop ? `${p2Name.slice(0, 6)}` : first.slice(0, 6), accessory: 'bow', lookDir: 1, animT: tenAnimT + 0.7, bounce: p2.bounce || 0 });
    drawCuteTennisPaddle(ctx, rivNet, { colA: '#ddd6fe', colB: '#7c3aed', label: 'RIVAL', accessory: 'ears', lookDir: -1, animT: tenAnimT + 1.4, bounce: rivNet.bounce || 0 });
    drawCuteTennisPaddle(ctx, rivBase, { colA: '#fda4af', colB: '#e11d48', label: 'BOSS', accessory: 'ears', lookDir: -1, animT: tenAnimT + 2.1, bounce: rivBase.bounce || 0 });

    // 🎯 Predicted Incoming Ball Landing Marker (Visual Guide!)
    if (assists.visualGuides && ball.vx < 0) {
      const predNetY = predictBallYAtX(p1.x);
      if (predNetY !== null) {
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(p1.x, predNetY, 14 + Math.sin(tenAnimT * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(254, 240, 138, 0.2)';
        ctx.fill();
        ctx.restore();
      }
    }

    // Expanding Kawaii Impact Shockwave Rings + Sparkle Stars & Hearts!
    tenRings = tenRings.filter((rg) => rg.life > 0.04);
    tenRings.forEach((rg) => {
      rg.life -= dt * 3;
      rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 12);
      ctx.save();
      ctx.globalAlpha = Math.max(0, rg.life);
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = 3.5 * rg.life;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
    tenSparks = tenSparks.filter((sp) => sp.life > 0.04);
    tenSparks.forEach((sp, idx) => {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt * 2.5;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      if (idx % 3 === 0) {
        drawCuteHeart(ctx, sp.x, sp.y, sp.r * 1.9, sp.col, '#ffffff', false);
      } else {
        drawSparkleStar(ctx, sp.x, sp.y, sp.r * 2.1, sp.col, tenAnimT * 6 + idx);
      }
      ctx.restore();
    });

    // Smiling Fuzzy Star-Tennis Ball with Comet Sparkle Trail!
    drawCuteTennisBall(ctx, ball, smashFlash, tenAnimT);

    if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸ MATCH PAUSED',
        subtitle: 'Press [P] to Resume · [R] to Restart Match',
        accent: '#38d399'
      });
    } else if (countdown.active) {
      drawCountdownOnCanvas(ctx, W, H, countdown);
    }

    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeArcadeCleanup = () => {
    finished = true;
    try { tenHype.destroy(); } catch {}
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointermove', onPointerMove);
    unbindQol();
  };
}

// =========================================================================
// 3. 💎 GALA VAULT MATCH — CO-OP BEJEWELED (8×8 CASCADE PUZZLE + DUAL CURSORS!)
// =========================================================================
const GEM_TYPES = [
  { id: 0, icon: '💋', color: '#e02454', bg: 'rgba(224,36,84,0.28)' },
  { id: 1, icon: '✨', color: '#f0b85b', bg: 'rgba(240,184,91,0.28)' },
  { id: 2, icon: '🌿', color: '#38d399', bg: 'rgba(56,211,153,0.26)' },
  { id: 3, icon: '🎵', color: '#60a5fa', bg: 'rgba(96,165,250,0.26)' },
  { id: 4, icon: '👑', color: '#c084fc', bg: 'rgba(192,132,252,0.28)' },
  { id: 5, icon: '💖', color: '#ff7eb6', bg: 'rgba(255,126,182,0.28)' }
];

export function mountCoopBejeweledMinigame(container, opts) {
  const twoPadsNow = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2;
  const { charDef, stakesMode = 'romance', coop: rawCoop = false, p1Name: rawP1Name = 'Freder Seric', p2Name: rawP2Name = 'GraxDRE', trialMode = 'standard', skillCalibration = null, onComplete } = opts;
  const coop = Boolean(rawCoop || twoPadsNow);
  const p1Name = twoPadsNow ? 'Freder Seric' : (rawP1Name || 'Freder Seric');
  const p2Name = twoPadsNow ? 'GraxDRE' : (rawP2Name || 'GraxDRE');
  cleanupBdsmMinigame();
  cleanupEverydayMinigame();
  cleanupArcadeMinigame({ preserveMatch: true });

  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = twoPadsNow ? 'GraxDRE' : (p2Name && p2Name !== p1Name ? p2Name : first);
  const N = 8;
  const CELL = 50;
  const W = 1080;
  const H = 472;
  const BX = 28;  // Full Blue 8×8 Board (400×400 -> y=46..446, 100% visible on Xbox TV!)
  const BY = 46;
  const EX = 652; // Full Evil 8×8 Board (400×400 -> y=46..446, live side-by-side rival board!)
  const EY = 46;
  const TIME_LIMIT = 50;

  const [evilJew1, evilJew2] = getEvilRivalDuo('arcade_jewels', charDef?.id || 'graxdre');
  const playerMmr = Math.round(Number(skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000));
  const enemyMmr = Math.round(Number(opts?.enemyMmr || skillCalibration?.enemyMmr || playerMmr));
  const jewAiProf = getArenaAiProfile(enemyMmr);
  const jewHype = createAllyHypeSession({
    allyName: charDef?.name || p2Name || first,
    allyIcon: '💎',
    allyCharId: charDef?.id || null,
    enemies: [evilJew1, evilJew2],
    isAiAlly: !coop,
    gameId: 'arcade_jewels',
    rapidWindowMs: 7500
  });

  let blueGrid = [];
  let evilGrid = [];
  let blueScore = 0;
  let evilScore = 0;
  let timeLeft = TIME_LIMIT;
  let bestCascade = 1;
  let selected = null;
  let selectedP2 = null;
  let p1Cur = { r: 3, c: 2 };
  let p2Cur = { r: 4, c: 5 };
  let p1Vis = { x: 2 * CELL, y: 3 * CELL };
  let p2Vis = { x: 5 * CELL, y: 4 * CELL };
  let evilCur1 = { r: 2, c: 2 };
  let evilCur2 = { r: 5, c: 5 };
  let evilVis1 = { x: 2 * CELL, y: 2 * CELL };
  let evilVis2 = { x: 5 * CELL, y: 5 * CELL };
  let lastSwapActor = null;
  let lastSwapTs = 0;
  let museCharge = 100;
  let paused = false;
  let ctrlMode = 'classic'; // 'classic' (Hold A + Nudge / R-Stick) | 'blitz' (Y↑ B→ A↓ X←)
  let finished = false;
  let p2JewHumanTs = 0;
  let p2RemoteMoveCd = 0;
  let allyAiAcc = 0;
  let evilAi1Acc = 0;
  let evilAi2Acc = 0;
  let lastLead = 'tie';
  let pops = [];
  let jewSparkBursts = [];
  let jewSpeedLines = 0;
  let jewHitFlash = 0;
  let jewHitFlashCol = '#ff7eb6';
  let gemSparks = [];
  let jewCallouts = [];
  let jewBeams = []; // Glowing Cross-Lasers & Rainbow Hypercube Lightning Bolts!
  let raf = null;
  let animT = 0;
  let lastTs = performance.now();
  let hintPair = null;
  let lastActionAt = performance.now();
  let feedLine = `💎 50s 2v2 Gem Race! Most points wins — Blue (${p1Name} + ${partnerLabel}) vs 😈 ${evilJew1.short} & ${evilJew2.short}!`;

  function randGem(fallCells = 0) {
    return { type: Math.floor(Math.random() * GEM_TYPES.length), bomb: false, special: null, fallY: fallCells * CELL, slideX: 0, slideY: 0 };
  }

  function getGemSpecial(cell) {
    if (!cell) return null;
    if (cell.special) return cell.special;
    return cell.bomb ? 'star' : null;
  }

  function findMatches(g) {
    const matched = new Set();
    const hMatched = new Set();
    const vMatched = new Set();
    const bombsToSpawn = [];
    const spawnMap = new Map();
    const recordSpawn = (r, c, type, special) => {
      const k = `${r},${c}`;
      const prev = spawnMap.get(k);
      // Upgrade to 'hyper' if 5-in-a-row or L/T intersection!
      if (!prev || special === 'hyper') {
        spawnMap.set(k, { r, c, type, special });
      }
    };

    for (let r = 0; r < N; r++) {
      let c = 0;
      while (c < N) {
        const t = g[r][c]?.type;
        let run = 1;
        while (c + run < N && g[r][c + run]?.type === t) run += 1;
        if (run >= 3) {
          for (let k = 0; k < run; k++) {
            const key = `${r},${c + k}`;
            matched.add(key);
            hMatched.add(key);
          }
          if (run >= 5) recordSpawn(r, c + Math.floor(run / 2), t, 'hyper');
          else if (run === 4) recordSpawn(r, c + 1, t, 'star');
        }
        c += run;
      }
    }
    for (let c = 0; c < N; c++) {
      let r = 0;
      while (r < N) {
        const t = g[r][c]?.type;
        let run = 1;
        while (r + run < N && g[r + run][c]?.type === t) run += 1;
        if (run >= 3) {
          for (let k = 0; k < run; k++) {
            const key = `${r + k},${c}`;
            matched.add(key);
            vMatched.add(key);
          }
          if (run >= 5) recordSpawn(r + Math.floor(run / 2), c, t, 'hyper');
          else if (run === 4) recordSpawn(r + 1, c, t, 'star');
        }
        r += run;
      }
    }
    // L-shape or T-shape 5+ match intersection also creates a Rainbow Hypercube Star!
    for (const key of hMatched) {
      if (vMatched.has(key)) {
        const [r, c] = key.split(',').map(Number);
        recordSpawn(r, c, g[r][c]?.type || 0, 'hyper');
      }
    }
    spawnMap.forEach((v) => bombsToSpawn.push(v));
    return { matched, bombsToSpawn };
  }

  function findBestMoveOn(g, skill = 0.5) {
    const candidates = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= N || nc >= N) continue;
          const specA = getGemSpecial(g[r][c]);
          const specB = getGemSpecial(g[nr][nc]);
          // Swapping ANY Glowing Star / Hypercube with ANY neighbor is ALWAYS a valid, awesome power move!
          if (specA || specB) {
            const weight = (specA && specB ? 180 : specA === 'hyper' || specB === 'hyper' ? 145 : 115);
            candidates.push({ pair: [{ r, c }, { r: nr, c: nc }], weight });
            continue;
          }
          const tmp = g[r][c];
          g[r][c] = g[nr][nc];
          g[nr][nc] = tmp;
          const res = findMatches(g);
          g[nr][nc] = g[r][c];
          g[r][c] = tmp;
          if (res.matched.size > 0) {
            const weight = res.matched.size * 10 + res.bombsToSpawn.length * 25;
            candidates.push({ pair: [{ r, c }, { r: nr, c: nc }], weight });
          }
        }
      }
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => b.weight - a.weight);
    // Higher MMR AI favors Star/Hypercube & 4/5-match bomb setups; chill MMR picks naturally among valid moves!
    const pickIdx = Math.random() < skill ? 0 : Math.floor(Math.random() * Math.min(candidates.length, 4));
    return candidates[pickIdx].pair;
  }

  function buildFreshBoard() {
    let g = [];
    for (let tries = 0; tries < 20; tries++) {
      g = Array.from({ length: N }, () => Array.from({ length: N }, () => randGem(0)));
      let guard = 0;
      while (findMatches(g).matched.size > 0 && guard < 15) {
        guard += 1;
        for (const key of findMatches(g).matched) {
          const [r, c] = key.split(',').map(Number);
          g[r][c] = randGem(0);
        }
      }
      if (findBestMoveOn(g, 0.5)) break;
    }
    return g;
  }
  blueGrid = buildFreshBoard();
  evilGrid = buildFreshBoard();

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(255,126,182,0.72);background:linear-gradient(155deg, rgba(40,10,38,0.99), rgba(12,5,22,0.99));">
      <div class="between" style="margin-bottom:4px;gap:6px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-crimson">💎⚔️ 2v2 BEJEWELED RACE</span>
          <span class="tag tag-emerald" id="jew-p2-seat">${esc(getActiveP2SeatBadge(playerMmr))}</span>
          <span class="tag ${jewAiProf.tierCls}">${esc(jewAiProf.badge)}</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button id="jew-ctrl-mode-btn" class="btn btn-primary btn-xs">🎮 Hold X/A/B/Y + Dir / R-Stick</button>
          <button id="jew-hint-btn" class="btn btn-ghost btn-xs">💡 Hint [LB]</button>
          <button id="jew-shuffle-btn" class="btn btn-ghost btn-xs">🔀 Shuffle</button>
          <button id="jew-finish-now" class="btn btn-ghost btn-xs">✓ Finish</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml({ showPause: true })}

      <div class="mg-hud" style="margin-bottom:5px;">
        <div class="metric-pill">💎 Blue (${esc(p1Name)} &amp; ${esc(partnerLabel)}): <strong id="jew-score" style="color:#9cf5d2;">0</strong></div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.6);">😈 Evil (${esc(evilJew1.short)} &amp; ${esc(evilJew2.short)}): <strong id="jew-evil-score" style="color:#ff85a2;">0</strong></div>
        <div class="metric-pill">⏱ Time: <strong id="jew-time" style="color:var(--gold-soft);">${TIME_LIMIT}s</strong></div>
        <div class="metric-pill">🔥 Best Chain: <strong id="jew-chain">×1</strong></div>
      </div>

      <canvas id="jewels-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(255,126,182,0.62);background:#16071c;cursor:pointer;touch-action:none;"></canvas>

      <div class="between" style="margin-top:6px;gap:6px;flex-wrap:wrap;align-items:center;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button id="jew-muse-btn" class="btn btn-gold btn-xs">✨ Muse Cross-Blast [RB/RT] (100%)</button>
          <button id="jew-auto-swap" class="btn btn-primary btn-xs">🤝 Partner Quick-Swap</button>
        </div>
        <div id="jew-banter" class="dim" style="font-size:0.71rem;max-width:560px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          🎮 2-Pad Controls: Hold ANY Button [X/A/B/Y] + Up/Down/Left/Right (or Tap + Dir / R-Stick) to Swap! [LB] Hint · [RB/RT] Muse Blast!
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('jewels-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('jew-score');
  const evilScoreEl = document.getElementById('jew-evil-score');
  const timeEl = document.getElementById('jew-time');
  const chainEl = document.getElementById('jew-chain');
  const banterEl = document.getElementById('jew-banter');
  const museBtn = document.getElementById('jew-muse-btn');
  const p2SeatEl = document.getElementById('jew-p2-seat');

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_bejeweled',
    gameTitle: '2v2 Competitive Co-Op Bejeweled',
    charId: charDef?.id || '',
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountCoopBejeweledMinigame(container, opts),
    onTeamBoost: (pulse) => {
      if (finished) return;
      blueScore += 220;
      museCharge = Math.min(100, museCharge + 40);
      feedLine = `🤝 ${pulse?.fromName || partnerLabel} sparked a Co-Op Gem Cascade (+220 pts)!`;
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.42, 16);
      updateHud();
    }
  });

  let lastJewHudKey = '';
  function updateHud(force = false) {
    const tSec = Math.ceil(Math.max(0, timeLeft));
    const mPct = Math.min(100, Math.round(museCharge));
    const key = `${blueScore}|${evilScore}|${tSec}|${bestCascade}|${mPct}|${feedLine}`;
    if (!force && key === lastJewHudKey) return;
    lastJewHudKey = key;
    if (scoreEl) scoreEl.textContent = String(blueScore);
    if (evilScoreEl) evilScoreEl.textContent = String(evilScore);
    if (timeEl) timeEl.textContent = `${tSec}s`;
    if (chainEl) chainEl.textContent = `×${bestCascade}`;
    if (p2SeatEl) p2SeatEl.textContent = getActiveP2SeatBadge(playerMmr);
    if (museBtn) {
      museBtn.disabled = museCharge < 100;
      museBtn.textContent =
        museCharge >= 100
          ? `✨ Muse Cross-Blast [Y] (READY!)`
          : `✨ Muse Blast (${mPct}%)`;
    }
    if (banterEl) banterEl.textContent = feedLine;
  }

  function finish() {
    if (finished) return;
    finished = true;
    cleanupArcadeMinigame();
    const won = blueScore >= evilScore;
    const margin = Math.max(-1, Math.min(1, (blueScore - evilScore) / Math.max(400, evilScore || 1000)));
    const pct = Math.max(48, Math.min(100, Math.round((won ? 76 : 52) + margin * 18 + Math.min(10, bestCascade * 2))));
    onComplete({
      pct,
      grade: gradeFromScore(pct),
      streak: bestCascade,
      coopBonus: true,
      won,
      playerScore: blueScore,
      opponentScore: evilScore,
      outcomeSummary: `Blue Team ${blueScore} pts vs Evil Team ${evilScore} pts · Best Chain ×${bestCascade}`,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  // Expand special Star (Row + Col + 3×3 Cross-Laser) & Hypercube (All of color Lightning Zap!) with FULL chain reactions!
  function expandSpecialBlasts(g, seedKeys, ox, oy, forcedZapColor = null) {
    const expanded = new Set(seedKeys);
    const queue = [...seedKeys];
    const detonated = new Set();
    let starCount = 0;
    let hyperCount = 0;

    while (queue.length > 0) {
      const key = queue.shift();
      if (detonated.has(key)) continue;
      const [r, c] = key.split(',').map(Number);
      const cell = g[r]?.[c];
      const spec = getGemSpecial(cell);
      if (!spec) continue;
      detonated.add(key);

      if (spec === 'hyper') {
        hyperCount += 1;
        // Pick swapped color (or most common color on the board if triggered by a chain!)
        let targetColor = forcedZapColor;
        if (targetColor === null || targetColor === undefined) {
          const counts = new Array(GEM_TYPES.length).fill(0);
          for (let rr = 0; rr < N; rr++) {
            for (let cc = 0; cc < N; cc++) {
              if (g[rr][cc] && !(rr === r && cc === c)) counts[g[rr][cc].type] += 1;
            }
          }
          targetColor = counts.indexOf(Math.max(...counts));
        }
        const sx = ox + c * CELL + CELL / 2;
        const sy = oy + r * CELL + CELL / 2;
        const zapCol = GEM_TYPES[targetColor % GEM_TYPES.length]?.color || '#fef08a';
        for (let rr = 0; rr < N; rr++) {
          for (let cc = 0; cc < N; cc++) {
            if (g[rr][cc] && g[rr][cc].type === targetColor) {
              const nk = `${rr},${cc}`;
              if (!expanded.has(nk)) {
                expanded.add(nk);
                queue.push(nk);
              }
              jewBeams.push({
                kind: 'bolt',
                x1: sx,
                y1: sy,
                x2: ox + cc * CELL + CELL / 2,
                y2: oy + rr * CELL + CELL / 2,
                col: zapCol,
                life: 1
              });
            }
          }
        }
      } else {
        // 🌟 STAR NOVA: Full Row + Full Column Cross-Laser + 3×3 Burst!
        starCount += 1;
        jewBeams.push({
          kind: 'cross',
          ox,
          oy,
          r,
          c,
          col: GEM_TYPES[(cell?.type || 0) % GEM_TYPES.length]?.color || '#fef08a',
          life: 1
        });
        for (let k = 0; k < N; k++) {
          const rk = `${r},${k}`;
          const ck = `${k},${c}`;
          if (!expanded.has(rk)) { expanded.add(rk); queue.push(rk); }
          if (!expanded.has(ck)) { expanded.add(ck); queue.push(ck); }
        }
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
              const nk = `${nr},${nc}`;
              if (!expanded.has(nk)) { expanded.add(nk); queue.push(nk); }
            }
          }
        }
      }
    }
    return { expanded, starCount, hyperCount };
  }

  function applyClearAndGravity(g, side, ox, oy, expanded, bombsToSpawn, cascade, isCoopSync, starCount, hyperCount) {
    const bombHit = starCount > 0 || hyperCount > 0;
    const bonusMult = hyperCount > 0 ? 1.55 : starCount > 0 ? 1.3 : 1;
    const pts = Math.round(expanded.size * 42 * cascade * bonusMult * (isCoopSync ? 1.25 : 1));
    if (side === 'blue') {
      blueScore += pts;
      museCharge = Math.min(100, museCharge + expanded.size * 5.5);
      const firstKey = [...expanded][0];
      if (firstKey) {
        const [mr, mc] = firstKey.split(',').map(Number);
        const label =
          hyperCount > 0
            ? `🌈 PRISM ZAP +${pts}!`
            : starCount > 0
            ? `🌟 STAR NOVA +${pts}!`
            : `+${pts}`;
        jewCallouts.push({
          text: label,
          x: Math.max(ox + 68, Math.min(ox + N * CELL - 68, ox + mc * CELL + CELL / 2)),
          y: oy + mr * CELL + CELL / 2,
          col: bombHit || cascade >= 2 ? '#fef08a' : '#fff8dc',
          life: bombHit ? 1.35 : 1.0
        });
        jewSparkBursts.push({ x: ox + mc * CELL + CELL / 2, y: oy + mr * CELL + CELL / 2, p: 0, col: bombHit ? '#fef08a' : '#ff7eb6' });
      }
      if (bombHit || cascade >= 2) {
        jewSpeedLines = Math.max(jewSpeedLines, bombHit ? 1.0 : 0.65);
        jewHitFlash = Math.max(jewHitFlash, bombHit ? 0.52 : 0.26);
        jewHitFlashCol = hyperCount > 0 ? '#a855f7' : bombHit ? '#fef08a' : '#ff7eb6';
        if (bombHit) {
          screenPunch();
          gamepad.rumble('big');
        }
      }
    } else {
      evilScore += pts;
    }

    for (const key of expanded) {
      const [r, c] = key.split(',').map(Number);
      const col = GEM_TYPES[g[r][c]?.type || 0].color;
      const cx = ox + c * CELL + CELL / 2;
      const cy = oy + r * CELL + CELL / 2;
      pops.push({ x: cx, y: cy, r: bombHit ? 12 : 8, life: 1, col });
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * Math.PI * 2 + Math.random() * 0.6;
        const spd = 55 + Math.random() * 125;
        gemSparks.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 40, col, size: 3.5 + Math.random() * 3, heart: side === 'blue' && k % 2 === 0, life: 1 });
      }
      g[r][c] = null;
    }

    bombsToSpawn.forEach((b) => {
      const sp = b.special || 'star';
      g[b.r][b.c] = { type: b.type, bomb: true, special: sp, fallY: 0, slideX: 0, slideY: 0 };
      if (side === 'blue') {
        jewCallouts.push({
          text: sp === 'hyper' ? '🌈 PRISM STAR!' : '🌟 STAR BOMB!',
          x: Math.max(ox + 64, Math.min(ox + N * CELL - 64, ox + b.c * CELL + CELL / 2)),
          y: oy + b.r * CELL + CELL / 2 - 12,
          col: '#fef08a',
          life: 1.25
        });
      }
    });

    // Gravity fall & smooth cascade tumbling
    for (let c = 0; c < N; c++) {
      let writeR = N - 1;
      for (let r = N - 1; r >= 0; r--) {
        if (g[r][c] !== null) {
          const moved = g[r][c];
          if (writeR !== r) {
            moved.fallY = (moved.fallY || 0) + (writeR - r) * CELL;
            g[writeR][c] = moved;
            g[r][c] = null;
          }
          writeR -= 1;
        }
      }
      let dropRank = 1;
      while (writeR >= 0) {
        g[writeR][c] = randGem(dropRank + 0.5);
        dropRank += 1;
        writeR -= 1;
      }
    }

    if (side === 'blue') audio.playArcadeFoley(bombHit ? 'jewel_bomb' : 'jewel_match', Math.min(6, cascade + (hyperCount ? 2 : 0)));
  }

  function resolveCascadesOn(side, actor = 'p1', initialSpecialSwap = null) {
    const g = side === 'blue' ? blueGrid : evilGrid;
    const ox = side === 'blue' ? BX : EX;
    const oy = side === 'blue' ? BY : EY;
    let cascade = 0;
    const isCoopSync = side === 'blue' && lastSwapActor && lastSwapActor !== actor && Date.now() - lastSwapTs <= 3500;
    if (side === 'blue') {
      lastSwapActor = actor;
      lastSwapTs = Date.now();
    }

    // 🌟 INSTANT GLOWING STAR / HYPERCUBE ACTIVATION ON SWAP!
    if (initialSpecialSwap) {
      cascade += 1;
      const { keys, zapColor, doubleStar } = initialSpecialSwap;
      const seedSet = new Set(keys);
      if (doubleStar) {
        // 💥 STAR + STAR SUPER NOVA: 3-row + 3-col Mega Blast!
        keys.forEach((k) => {
          const [rr, cc] = k.split(',').map(Number);
          for (let dr = -1; dr <= 1; dr++) {
            for (let cc2 = 0; cc2 < N; cc2++) {
              if (rr + dr >= 0 && rr + dr < N) seedSet.add(`${rr + dr},${cc2}`);
            }
          }
          for (let dc = -1; dc <= 1; dc++) {
            for (let rr2 = 0; rr2 < N; rr2++) {
              if (cc + dc >= 0 && cc + dc < N) seedSet.add(`${rr2},${cc + dc}`);
            }
          }
        });
      }
      const { expanded, starCount, hyperCount } = expandSpecialBlasts(g, seedSet, ox, oy, zapColor);
      applyClearAndGravity(g, side, ox, oy, expanded, [], cascade, isCoopSync, Math.max(1, starCount), hyperCount);
      if (side === 'blue') {
        feedLine = doubleStar
          ? `💥 SUPER NOVA COMBO!! Double Star Blast obliterated ${expanded.size} gems!!`
          : hyperCount > 0
          ? `🌈 RAINBOW PRISM ZAP!! Vaporized every matching gem across the board (${expanded.size} gems)!`
          : `🌟 STAR CROSS-LASER!! Blasted the full Row + Column (${expanded.size} gems)!`;
      }
    }

    while (cascade < 8) {
      const { matched, bombsToSpawn } = findMatches(g);
      if (matched.size === 0) break;
      cascade += 1;
      if (side === 'blue' && cascade > bestCascade) bestCascade = cascade;

      const { expanded, starCount, hyperCount } = expandSpecialBlasts(g, matched, ox, oy, null);
      applyClearAndGravity(g, side, ox, oy, expanded, bombsToSpawn, cascade, isCoopSync, starCount, hyperCount);
    }

    if (side === 'blue') {
      if (cascade >= 2) {
        screenAuraFlash('romance');
        const rect = canvas.getBoundingClientRect();
        burstGoldConfetti(rect.left + rect.width * 0.25, rect.top + rect.height * 0.45, 14);
        jewCallouts.push({ text: isCoopSync ? `💖 CO-OP ×${cascade}!` : `✨ CASCADE ×${cascade}!`, x: BX + (N * CELL) / 2, y: BY + 180, col: '#fef08a', life: 1.3 });
        feedLine = `${isCoopSync ? '💎 CO-OP SYNERGY ×' : '✨ CASCADE ×'}${cascade}! Blue Team surges to ${blueScore} pts!`;
        jewHype.setMatchState({ myScore: blueScore, enemyScore: evilScore });
        if (cascade >= 3) jewHype.onDamage({ amount: cascade * 5, isFace: true, sourceName: `CASCADE ×${cascade}` });
        else jewHype.onGoodMove({ kind: 'good_move' });
      }
      if (!findBestMoveOn(blueGrid, 0.5)) blueGrid = buildFreshBoard();
      hintPair = null;
    } else {
      if (cascade >= 2) {
        jewCallouts.push({ text: `😈 ${evilJew1.short} ×${cascade}!`, x: EX + (N * CELL) / 2, y: EY + 180, col: '#fda4af', life: 1.2 });
        jewHype.setMatchState({ myScore: blueScore, enemyScore: evilScore });
        if (cascade >= 3) jewHype.onPlayerHurt({ amount: cascade * 4, sourceName: `${evilJew1.short} ×${cascade}` });
      }
      if (!findBestMoveOn(evilGrid, 0.5)) evilGrid = buildFreshBoard();
    }

    // Celebrate lead changes!
    const curLead = blueScore > evilScore ? 'blue' : evilScore > blueScore ? 'evil' : 'tie';
    if (curLead !== lastLead && curLead !== 'tie' && Math.max(blueScore, evilScore) >= 300) {
      lastLead = curLead;
      if (curLead === 'blue') {
        audio.playArcadeFoley('lead_change');
        jewSpeedLines = Math.max(jewSpeedLines, 0.8);
      }
      jewCallouts.push({
        text: curLead === 'blue' ? '👑 BLUE TAKES THE LEAD!!' : '😈 EVIL TAKES THE LEAD!',
        x: W / 2,
        y: 120,
        col: curLead === 'blue' ? '#9cf5d2' : '#fb7185',
        life: 1.45
      });
    }
    updateHud();
  }

  function attemptSwapBlue(a, b, actor = 'p1') {
    if (finished || paused) return false;
    if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return false;

    const ga = blueGrid[a.r][a.c];
    const gb = blueGrid[b.r][b.c];
    const specA = getGemSpecial(ga);
    const specB = getGemSpecial(gb);
    blueGrid[a.r][a.c] = gb;
    blueGrid[b.r][b.c] = ga;

    let specialSwap = null;
    if (specA || specB) {
      // 🌟 Swapping a Glowing Star or Rainbow Prism Star with ANY neighbor ALWAYS detonates it!
      const keys = [];
      if (specA) keys.push(`${b.r},${b.c}`); // ga moved to b
      if (specB) keys.push(`${a.r},${a.c}`); // gb moved to a
      const zapColor =
        specA === 'hyper' && !specB
          ? gb?.type
          : specB === 'hyper' && !specA
          ? ga?.type
          : null;
      specialSwap = { keys, zapColor, doubleStar: Boolean(specA && specB) };
    } else if (findMatches(blueGrid).matched.size === 0) {
      blueGrid[b.r][b.c] = gb;
      blueGrid[a.r][a.c] = ga;
      if (ga) { ga.slideX = (b.c - a.c) * 14; ga.slideY = (b.r - a.r) * 14; }
      if (gb) { gb.slideX = (a.c - b.c) * 14; gb.slideY = (a.r - b.r) * 14; }
      if (actor === 'p1') {
        audio.playWarning();
        feedLine = `No 3-in-a-row there — swap matching gems, or swap any 🌟 Glowing Star with ANY neighbor to detonate it!`;
      }
      return false;
    }

    if (ga) { ga.slideX = (a.c - b.c) * CELL; ga.slideY = (a.r - b.r) * CELL; }
    if (gb) { gb.slideX = (b.c - a.c) * CELL; gb.slideY = (b.r - a.r) * CELL; }
    audio.playArcadeFoley('jewel_swap');

    if (actor === 'p1') selected = null;
    else selectedP2 = null;
    lastActionAt = performance.now();
    resolveCascadesOn('blue', actor, specialSwap);
    return true;
  }

  // Pure Touchscreen Bejeweled: Drag/Swipe ANY gem directly in 4 directions (ALWAYS moves the dragged gem, never an earlier selection!) OR Tap-to-Swap / Double-Tap Stars!
  let swipeDrag = null;
  const DRAG_SWAP_THRESH = Math.max(12, Math.round(CELL * 0.24));

  const tryFinishDragSwap = (drag, curX, curY) => {
    if (!drag || drag.swapped) return false;
    const dx = curX - drag.startX;
    const dy = curY - drag.startY;
    if (Math.hypot(dx, dy) < DRAG_SWAP_THRESH) return false;
    let nr = drag.r;
    let nc = drag.c;
    if (Math.abs(dx) >= Math.abs(dy)) nc += dx > 0 ? 1 : -1;
    else nr += dy > 0 ? 1 : -1;
    drag.dragged = true;
    drag.swapped = true;
    selected = null;
    p1Cur = { r: drag.r, c: drag.c };
    if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
      attemptSwapBlue({ r: drag.r, c: drag.c }, { r: nr, c: nc }, 'p1');
    }
    return true;
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (finished || paused) return;
    e.preventDefault();
    const { x: mx, y: my } = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    const c = Math.floor((mx - BX) / CELL);
    const r = Math.floor((my - BY) / CELL);
    if (r < 0 || r >= N || c < 0 || c >= N) return;
    p1Cur = { r, c };
    // Defer tap-swap until pointerup so dragging ANY gem (even next to a previously selected gem) ALWAYS drags the touched gem!
    swipeDrag = {
      ptrId: e.pointerId,
      r,
      c,
      startX: mx,
      startY: my,
      dragged: false,
      swapped: false,
      prevSelected: selected ? { r: selected.r, c: selected.c } : null
    };
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!swipeDrag || swipeDrag.swapped || e.pointerId !== swipeDrag.ptrId || finished || paused) return;
    const { x: mx, y: my } = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    tryFinishDragSwap(swipeDrag, mx, my);
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!swipeDrag || e.pointerId !== swipeDrag.ptrId) return;
    const drag = swipeDrag;
    swipeDrag = null;
    if (finished || paused || drag.swapped) return;

    // Also catch ultra-fast 1-frame phone flicks where pointerup lands >= threshold without pointermove!
    const { x: mx, y: my } = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    if (tryFinishDragSwap(drag, mx, my)) return;

    // Clean Tap (no drag): handle Select / Double-Tap Star / Tap-Swap with previous selection!
    const { r, c, prevSelected } = drag;
    if (!prevSelected) {
      selected = { r, c };
      audio.playArcadeFoley('move');
    } else if (prevSelected.r === r && prevSelected.c === c) {
      if (getGemSpecial(blueGrid[r]?.[c])) {
        selected = null;
        lastActionAt = performance.now();
        resolveCascadesOn('blue', 'p1', { keys: [`${r},${c}`], zapColor: null, doubleStar: false });
      } else {
        selected = null;
      }
    } else if (Math.abs(prevSelected.r - r) + Math.abs(prevSelected.c - c) === 1) {
      const ok = attemptSwapBlue(prevSelected, { r, c }, 'p1');
      if (!ok) selected = null;
    } else {
      selected = { r, c };
      audio.playArcadeFoley('move');
    }
  });

  canvas.addEventListener('pointercancel', (e) => {
    if (swipeDrag && e.pointerId === swipeDrag.ptrId) swipeDrag = null;
  });

  document.getElementById('jew-hint-btn')?.addEventListener('click', () => {
    hintPair = findBestMoveOn(blueGrid, 0.9);
    lastActionAt = performance.now();
    audio.playSpark();
    if (hintPair) feedLine = `💡 ${partnerLabel} spotted a glowing match for you — swap the green highlighted gems!`;
    updateHud();
  });

  document.getElementById('jew-shuffle-btn')?.addEventListener('click', () => {
    if (finished) return;
    blueGrid = buildFreshBoard();
    hintPair = null;
    selected = null;
    selectedP2 = null;
    lastActionAt = performance.now();
    audio.playSpark();
    feedLine = `🔀 Fresh Blue 8×8 Vault layout shuffled cleanly!`;
    updateHud();
  });

  document.getElementById('jew-auto-swap')?.addEventListener('click', () => {
    if (finished || paused) return;
    const mv = findBestMoveOn(blueGrid, 0.85);
    if (mv) {
      p2Cur = { ...mv[0] };
      attemptSwapBlue(mv[0], mv[1], 'p2');
    }
  });

  document.getElementById('jew-finish-now')?.addEventListener('click', () => finish());

  museBtn?.addEventListener('click', () => {
    if (finished || paused || museCharge < 100) return;
    museCharge = 0;
    const cr = p1Cur.r;
    const cc = p1Cur.c;
    const crossKeys = new Set();
    for (let k = 0; k < N; k++) {
      crossKeys.add(`${cr},${k}`);
      crossKeys.add(`${k},${cc}`);
    }
    jewBeams.push({ kind: 'cross', ox: BX, oy: BY, r: cr, c: cc, col: '#fef08a', life: 1.15 });
    const { expanded, starCount, hyperCount } = expandSpecialBlasts(blueGrid, crossKeys, BX, BY, null);
    applyClearAndGravity(blueGrid, 'blue', BX, BY, expanded, [], 1, false, Math.max(1, starCount), hyperCount);
    blueScore += 140;
    screenAuraFlash('gold');
    jewCallouts.push({ text: '✨ MUSE CROSS-BLAST!!', x: BX + (N * CELL) / 2, y: BY + 195, col: '#fef08a', life: 1.4 });
    feedLine = `✨ ${partnerLabel} unleashed MUSE CROSS-BLAST (${expanded.size} gems cleared)!`;
    resolveCascadesOn('blue', 'p2');
    updateHud();
  });

  const onKey = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'p') { e.preventDefault(); container.querySelector('[data-mg-qol-pause]')?.click(); return; }
    if (k === 'r') { e.preventDefault(); mountCoopBejeweledMinigame(container, opts); return; }
    if (k === 'h') { e.preventDefault(); document.getElementById('jew-hint-btn')?.click(); return; }
    const moveCursor = (cur, selRef, dr, dc, actor) => {
      const nr = Math.max(0, Math.min(N - 1, cur.r + dr));
      const nc = Math.max(0, Math.min(N - 1, cur.c + dc));
      if (selRef) {
        const swapped = attemptSwapBlue(selRef, { r: nr, c: nc }, actor);
        if (actor === 'p1') selected = null;
        else selectedP2 = null;
        cur.r = nr; cur.c = nc;
        if (swapped) jewCallouts.push({ text: '✨ SWAP!', x: BX + nc * CELL + CELL / 2, y: BY + nr * CELL + CELL / 2, col: '#fef08a', life: 1 });
      } else {
        cur.r = nr; cur.c = nc;
        audio.playArcadeFoley('move');
      }
    };
    if (k === 'w') { e.preventDefault(); moveCursor(p1Cur, selected, -1, 0, 'p1'); }
    else if (k === 's') { e.preventDefault(); moveCursor(p1Cur, selected, 1, 0, 'p1'); }
    else if (k === 'a') { e.preventDefault(); moveCursor(p1Cur, selected, 0, -1, 'p1'); }
    else if (k === 'd') { e.preventDefault(); moveCursor(p1Cur, selected, 0, 1, 'p1'); }
    else if (e.code === 'Space') {
      e.preventDefault();
      if (!selected) { selected = { ...p1Cur }; audio.playSpark(); }
      else if (selected.r === p1Cur.r && selected.c === p1Cur.c) selected = null;
      else if (Math.abs(selected.r - p1Cur.r) + Math.abs(selected.c - p1Cur.c) === 1) attemptSwapBlue(selected, p1Cur, 'p1');
      else selected = { ...p1Cur };
    } else if (e.key === 'ArrowUp') { e.preventDefault(); p2JewHumanTs = performance.now(); moveCursor(p2Cur, selectedP2, -1, 0, 'p2'); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); p2JewHumanTs = performance.now(); moveCursor(p2Cur, selectedP2, 1, 0, 'p2'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); p2JewHumanTs = performance.now(); moveCursor(p2Cur, selectedP2, 0, -1, 'p2'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); p2JewHumanTs = performance.now(); moveCursor(p2Cur, selectedP2, 0, 1, 'p2'); }
    else if (e.code === 'Enter') {
      e.preventDefault();
      p2JewHumanTs = performance.now();
      if (!selectedP2) { selectedP2 = { ...p2Cur }; audio.playSpark(); }
      else selectedP2 = null;
    }
  };
  window.addEventListener('keydown', onKey);

  const ctrlModeBtn = document.getElementById('jew-ctrl-mode-btn');
  ctrlModeBtn?.addEventListener('click', () => {
    ctrlMode = ctrlMode === 'classic' ? 'blitz' : 'classic';
    selected = null;
    selectedP2 = null;
    ctrlModeBtn.textContent = ctrlMode === 'blitz' ? '⚡ Blitz (Y↑ B→ A↓ X←)' : '🎮 Hold X/A/B/Y + Dir / R-Stick';
    ctrlModeBtn.className = `btn ${ctrlMode === 'blitz' ? 'btn-gold' : 'btn-primary'} btn-xs`;
    audio.playSpark();
    feedLine =
      ctrlMode === 'blitz'
        ? '⚡ Blitz Face-Button Swap ON! Y↑ B→ A↓ X← (plus Hold ANY Button + Dir) snap-swaps immediately!'
        : '🎮 Classic 2-Controller Swap ON! Hold or Tap ANY Button [X/A/B/Y] + Up/Down/Left/Right (or R-Stick)!';
    updateHud();
  });

  // 🎮 AUTHENTIC XBOX BEJEWELED 2 & 3 CONTROLS (BOTH Pad 1 & Pad 2 Supported!)
  // Supports ALL 3 natural timings on ALL 4 face buttons (X, A, B, Y):
  //   1) Hold X/A/B/Y + press Up/Down/Left/Right -> Immediate directional swap!
  //   2) Tap X/A/B/Y to lock gem, then press Up/Down/Left/Right -> Immediate directional swap!
  //   3) Hold Up/Down/Left/Right + press X/A/B/Y -> Immediate directional swap!
  //   + Right-Stick Flick instant directional swap!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      if (btn === 'PAUSE') { container.querySelector('[data-xbox-menu-open], [data-mg-qol-pause]')?.click(); return; }
      if (btn === 'VIEW') { mountCoopBejeweledMinigame(container, opts); return; }
      if (paused) return;

      const isP2 = slot === 1;
      if (isP2) p2JewHumanTs = performance.now();
      const cur = isP2 ? p2Cur : p1Cur;
      const sel = isP2 ? selectedP2 : selected;
      const actor = isP2 ? 'p2' : 'p1';
      const setSel = (val) => { if (isP2) selectedP2 = val; else selected = val; };
      const livePad = gamepad.getLivePad(slot);

      const directSwap = (dr, dc) => {
        const nr = Math.max(0, Math.min(N - 1, cur.r + dr));
        const nc = Math.max(0, Math.min(N - 1, cur.c + dc));
        if (nr === cur.r && nc === cur.c) return;
        const ok = attemptSwapBlue({ r: cur.r, c: cur.c }, { r: nr, c: nc }, actor);
        setSel(null);
        cur.r = nr; cur.c = nc;
        if (ok) jewCallouts.push({ text: '✨ SWAP!', x: BX + nc * CELL + CELL / 2, y: BY + nr * CELL + CELL / 2, col: '#fef08a', life: 1.1 });
      };

      const getHeldDir = () => {
        if (livePad.up) return [-1, 0];
        if (livePad.down) return [1, 0];
        if (livePad.left) return [0, -1];
        if (livePad.right) return [0, 1];
        return null;
      };

      const stepDir = (dr, dc) => {
        // Hold ANY face button (X, A, B, or Y) + direction -> immediate swap in that direction!
        const holdingAnyFace = Boolean(livePad.a || livePad.b || livePad.x || livePad.y);
        if (holdingAnyFace) { directSwap(dr, dc); return; }
        const nr = Math.max(0, Math.min(N - 1, cur.r + dr));
        const nc = Math.max(0, Math.min(N - 1, cur.c + dc));
        if (ctrlMode === 'classic' && sel) {
          const ok = attemptSwapBlue(sel, { r: nr, c: nc }, actor);
          setSel(null);
          cur.r = nr; cur.c = nc;
          if (ok) jewCallouts.push({ text: '✨ MATCH!', x: BX + nc * CELL + CELL / 2, y: BY + nr * CELL + CELL / 2, col: '#fef08a', life: 1.1 });
        } else {
          cur.r = nr; cur.c = nc;
          audio.playArcadeFoley('move');
        }
      };

      if (btn === 'RS_UP') { directSwap(-1, 0); return; }
      if (btn === 'RS_DOWN') { directSwap(1, 0); return; }
      if (btn === 'RS_LEFT') { directSwap(0, -1); return; }
      if (btn === 'RS_RIGHT') { directSwap(0, 1); return; }
      if (btn === 'UP') { stepDir(-1, 0); return; }
      if (btn === 'DOWN') { stepDir(1, 0); return; }
      if (btn === 'LEFT') { stepDir(0, -1); return; }
      if (btn === 'RIGHT') { stepDir(0, 1); return; }
      if (btn === 'LB') { document.getElementById('jew-hint-btn')?.click(); return; }
      if (btn === 'RB' || btn === 'LT' || btn === 'RT') {
        if (museCharge >= 100) museBtn?.click();
        else document.getElementById('jew-hint-btn')?.click();
        return;
      }

      const isFaceBtn = btn === 'A' || btn === 'B' || btn === 'X' || btn === 'Y';
      if (isFaceBtn) {
        // If player is ALREADY holding a direction while tapping X/A/B/Y -> instant directional swap!
        const heldD = getHeldDir();
        if (heldD) {
          directSwap(heldD[0], heldD[1]);
          return;
        }
        if (ctrlMode === 'blitz') {
          if (btn === 'Y') directSwap(-1, 0);
          else if (btn === 'B') directSwap(0, 1);
          else if (btn === 'A') directSwap(1, 0);
          else if (btn === 'X') directSwap(0, -1);
          return;
        }
        // Classic mode: ANY face button (X, A, B, or Y) selects/swaps/detonates so "X + Dir", "A + Dir", "B + Dir", "Y + Dir" all feel identical!
        if (!sel) {
          setSel({ ...cur });
          audio.playSpark();
        } else if (sel.r === cur.r && sel.c === cur.c) {
          if (getGemSpecial(blueGrid[cur.r]?.[cur.c])) {
            setSel(null);
            lastActionAt = performance.now();
            resolveCascadesOn('blue', actor, { keys: [`${cur.r},${cur.c}`], zapColor: null, doubleStar: false });
          } else {
            setSel(null);
            audio.playClick();
          }
        } else if (Math.abs(sel.r - cur.r) + Math.abs(sel.c - cur.c) === 1) {
          attemptSwapBlue(sel, { ...cur }, actor);
          setSel(null);
        } else {
          setSel({ ...cur });
          audio.playSpark();
        }
      }
    },
    { dasMs: 155, arrMs: 72, consumeRb: true, rightStickFlick: true }
  );

  // Phone 2 (/p2) Remote Blitz-Swap & Muse Controls for P2!
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    if (finished || paused) return;
    p2JewHumanTs = performance.now();
    const doDir = (dr, dc) => {
      const nr = Math.max(0, Math.min(N - 1, p2Cur.r + dr));
      const nc = Math.max(0, Math.min(N - 1, p2Cur.c + dc));
      if (nr !== p2Cur.r || nc !== p2Cur.c) {
        const ok = attemptSwapBlue({ r: p2Cur.r, c: p2Cur.c }, { r: nr, c: nc }, 'p2');
        p2Cur.r = nr; p2Cur.c = nc;
        if (ok) jewCallouts.push({ text: '📱 P2 SWAP!', x: BX + nc * CELL + CELL / 2, y: BY + nr * CELL + CELL / 2, col: '#ff9ec4', life: 1.1 });
      }
    };
    if (btn === 'Y') doDir(-1, 0);
    else if (btn === 'B') doDir(0, 1);
    else if (btn === 'A') doDir(1, 0);
    else if (btn === 'X') doDir(0, -1);
    else if (btn === 'LT' || btn === 'RT') museBtn?.click();
  });

  function drawGemBoard(g, ox, oy, title, accentCol, showHints = false) {
    // Board frame
    ctx.save();
    ctx.fillStyle = 'rgba(20, 8, 34, 0.92)';
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(ox - 5, oy - 5, N * CELL + 10, N * CELL + 10, 14);
    ctx.fill();
    ctx.stroke();
    drawOutlinedCallout(ctx, title, ox + (N * CELL) / 2, oy - 18, accentCol, 13, 1, 1);

    const assists = getMinigameAssists();
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = g[r][c];
        if (!cell) continue;
        if (cell.fallY > 0) cell.fallY = Math.max(0, cell.fallY - 0.016 * 540);
        if (cell.slideX) { cell.slideX *= 0.72; if (Math.abs(cell.slideX) < 0.4) cell.slideX = 0; }
        if (cell.slideY) { cell.slideY *= 0.72; if (Math.abs(cell.slideY) < 0.4) cell.slideY = 0; }
        const x = ox + c * CELL;
        const y = oy + r * CELL;
        const isSel = showHints && ((selected && selected.r === r && selected.c === c) || (selectedP2 && selectedP2.r === r && selectedP2.c === c));
        const isHint = showHints && hintPair && hintPair.some((h) => h.r === r && h.c === c);

        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,220,245,0.04)' : 'rgba(255,220,245,0.08)';
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, CELL - 4, CELL - 4, 10);
        ctx.fill();

        if (isSel || isHint) {
          ctx.fillStyle = isSel ? 'rgba(254, 240, 138, 0.22)' : 'rgba(56, 211, 153, 0.22)';
          ctx.strokeStyle = isSel ? '#fef08a' : '#38d399';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(x + 3, y + 3, CELL - 6, CELL - 6, 10);
          ctx.fill();
          ctx.stroke();
        }

        drawCuteGem(ctx, x + CELL / 2 + (cell.slideX || 0), y + CELL / 2 - (cell.fallY || 0) + (cell.slideY || 0), CELL, cell.type, {
          bomb: Boolean(cell.bomb),
          special: cell.special || (cell.bomb ? 'star' : null),
          selected: isSel,
          hint: isHint,
          animT,
          seed: r * 11 + c * 7
        });

        if (assists.colorblindSymbols) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(HIGH_CONTRAST_SYMBOLS[cell.type % HIGH_CONTRAST_SYMBOLS.length], x + CELL - 6, y + 14);
        }
      }
    }
    ctx.restore();
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupArcadeMinigame(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = !Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.045, _raw);
    lastTs = ts;
    animT += dt;
    if (pops.length > 48) pops.splice(0, pops.length - 48);
    if (gemSparks.length > 84) gemSparks.splice(0, gemSparks.length - 84);
    if (jewBeams.length > 32) jewBeams.splice(0, jewBeams.length - 32);
    if (jewCallouts.length > 16) jewCallouts.splice(0, jewCallouts.length - 16);
    const assists = getMinigameAssists();
    const twoPadsNow = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2;
    if (!twoPadsNow && assists.visualGuides && !hintPair && ts - lastActionAt > 4200) {
      hintPair = findBestMoveOn(blueGrid, 0.9);
      if (hintPair && ts - lastActionAt > 6200) {
        jewHype.coach('coach_jewels_idle_hint', { cooldownMs: 22000 });
      }
    }

    if (!paused) {
      const prevJewTime = timeLeft;
      timeLeft -= dt;
      if (prevJewTime > 10 && timeLeft <= 10) {
        jewHype.tactical('match_low_time', { cooldownMs: 20000 });
      }
      if (timeLeft <= 0) { finish(); return; }

      // Phone 2 Live Stick Cursor Glide!
      const p2Ctrl = getSeat2LiveControl({ p2HumanTs: p2JewHumanTs });
      if (p2Ctrl.isHuman) p2JewHumanTs = performance.now();
      if (p2Ctrl.source === 'phone2') {
        p2RemoteMoveCd -= dt;
        if (p2RemoteMoveCd <= 0) {
          if (Math.abs(p2Ctrl.lx) > 0.35 || Math.abs(p2Ctrl.ly) > 0.35) {
            if (Math.abs(p2Ctrl.lx) > Math.abs(p2Ctrl.ly)) p2Cur.c = Math.max(0, Math.min(N - 1, p2Cur.c + Math.sign(p2Ctrl.lx)));
            else p2Cur.r = Math.max(0, Math.min(N - 1, p2Cur.r + Math.sign(p2Ctrl.ly)));
            p2RemoteMoveCd = 0.16;
          }
        }
      }

      // 🤖 AUTOMATIC SAME-MMR AI PARTNER (plays GraxDRE on Blue Board when solo on Xbox!)
      const mmrCadence = Math.max(1.35, 3.6 - jewAiProf.skill * 2.05);
      if (!p2Ctrl.isHuman && performance.now() - p2JewHumanTs > 4000) {
        allyAiAcc += dt;
        if (allyAiAcc >= mmrCadence) {
          allyAiAcc = 0;
          const mv = findBestMoveOn(blueGrid, jewAiProf.skill);
          if (mv) {
            p2Cur = { ...mv[0] };
            attemptSwapBlue(mv[0], mv[1], 'p2');
            jewCallouts.push({ text: `🤝 ${partnerLabel.slice(0, 7)}!`, x: BX + mv[0].c * CELL + CELL / 2, y: BY + mv[0].r * CELL + CELL / 2, col: '#ff9ec4', life: 1.05 });
          }
        }
      }

      // 😈 TWO LIVE EVIL MIRROR AI RIVALS playing together on their OWN Right 8×8 Board at YOUR EXACT MMR!
      const runEvilMove = (actorTag, setCur) => {
        const mv = findBestMoveOn(evilGrid, jewAiProf.skill);
        if (!mv) return;
        setCur({ ...mv[0] });
        const ga = evilGrid[mv[0].r][mv[0].c];
        const gb = evilGrid[mv[1].r][mv[1].c];
        const specA = getGemSpecial(ga);
        const specB = getGemSpecial(gb);
        evilGrid[mv[0].r][mv[0].c] = gb;
        evilGrid[mv[1].r][mv[1].c] = ga;
        let specialSwap = null;
        if (specA || specB) {
          const keys = [];
          if (specA) keys.push(`${mv[1].r},${mv[1].c}`);
          if (specB) keys.push(`${mv[0].r},${mv[0].c}`);
          const zapColor = specA === 'hyper' && !specB ? gb?.type : specB === 'hyper' && !specA ? ga?.type : null;
          specialSwap = { keys, zapColor, doubleStar: Boolean(specA && specB) };
        }
        resolveCascadesOn('evil', actorTag, specialSwap);
      };
      evilAi1Acc += dt;
      if (evilAi1Acc >= mmrCadence * 1.04) {
        evilAi1Acc = 0;
        runEvilMove('e1', (c) => { evilCur1 = c; });
      }
      evilAi2Acc += dt;
      if (evilAi2Acc >= mmrCadence * 1.12) {
        evilAi2Acc = 0;
        runEvilMove('e2', (c) => { evilCur2 = c; });
      }
      updateHud();
    }

    // Velvet Dual-Vault Backdrop
    const bgG = ctx.createLinearGradient(0, 0, W, H);
    bgG.addColorStop(0, '#2a0f3b');
    bgG.addColorStop(0.5, '#190a29');
    bgG.addColorStop(1, '#310b24');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, W, H);
    drawSakuraPetals(ctx, W, H, animT, 12, 0.25);
    drawFairyLightGarland(ctx, 12, W - 12, 4, animT, 16);

    // Draw BOTH Full 8×8 Gem Boards Side-by-Side!
    drawGemBoard(blueGrid, BX, BY, `💎 YOUR TEAM (${p1Name.slice(0, 8)} + ${partnerLabel.slice(0, 8)})`, '#38d399', true);
    drawGemBoard(evilGrid, EX, EY, `😈 EVIL TEAM (${evilJew1.short.slice(0, 8)} + ${evilJew2.short.slice(0, 8)})`, '#fb7185', false);

    // Smooth 60fps Cursor Glides on BOTH Boards!
    p1Vis.x += (p1Cur.c * CELL - p1Vis.x) * Math.min(1, dt * 22);
    p1Vis.y += (p1Cur.r * CELL - p1Vis.y) * Math.min(1, dt * 22);
    p2Vis.x += (p2Cur.c * CELL - p2Vis.x) * Math.min(1, dt * 20);
    p2Vis.y += (p2Cur.r * CELL - p2Vis.y) * Math.min(1, dt * 20);
    evilVis1.x += (evilCur1.c * CELL - evilVis1.x) * Math.min(1, dt * 16);
    evilVis1.y += (evilCur1.r * CELL - evilVis1.y) * Math.min(1, dt * 16);
    evilVis2.x += (evilCur2.c * CELL - evilVis2.x) * Math.min(1, dt * 16);
    evilVis2.y += (evilCur2.r * CELL - evilVis2.y) * Math.min(1, dt * 16);

    drawCuteReticle(ctx, BX + p1Vis.x, BY + p1Vis.y, CELL, CELL, selected ? '#38d399' : '#ffd996', p1Name.slice(0, 6), animT);
    drawCuteReticle(ctx, BX + p2Vis.x, BY + p2Vis.y, CELL, CELL, selectedP2 ? '#38d399' : '#ff7eb6', partnerLabel.slice(0, 6), animT + 0.8);
    drawCuteReticle(ctx, EX + evilVis1.x, EY + evilVis1.y, CELL, CELL, '#f43f5e', `😈${evilJew1.short.slice(0, 5)}`, animT + 1.4);
    drawCuteReticle(ctx, EX + evilVis2.x, EY + evilVis2.y, CELL, CELL, '#c084fc', `😈${evilJew2.short.slice(0, 5)}`, animT + 2.1);

    // Center VS Score-Race Column (x = 442..638, CX = 540)
    const CX = W / 2;
    drawOutlinedCallout(ctx, '💎 2v2 RACE', CX, 66, '#fef08a', 18, 1, 1);
    drawOutlinedCallout(ctx, `⏱ ${Math.ceil(Math.max(0, timeLeft))}s`, CX, 98, timeLeft <= 15 ? '#fb7185' : '#ffffff', 25, 1, 1);

    // Live Lead Banner
    const leadTxt = blueScore > evilScore ? '👑 BLUE LEADING!' : evilScore > blueScore ? '😈 EVIL LEADING!' : '⚡ NECK & NECK!';
    const leadCol = blueScore > evilScore ? '#9cf5d2' : evilScore > blueScore ? '#fda4af' : '#fef08a';
    drawOutlinedCallout(ctx, leadTxt, CX, 128, leadCol, 12, 1, 1);

    // Score Tug-of-War Panel
    ctx.fillStyle = 'rgba(20, 8, 36, 0.9)';
    ctx.strokeStyle = 'rgba(255,148,200,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(CX - 88, 144, 176, 126, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9cf5d2';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('💎 BLUE TEAM SCORE', CX, 166);
    drawOutlinedCallout(ctx, String(blueScore), CX, 190, '#ffffff', 22, 1, 1);

    // Tug-of-war ratio bar
    const totalPts = Math.max(1, blueScore + evilScore);
    const bluePct = blueScore === 0 && evilScore === 0 ? 0.5 : Math.max(0.08, Math.min(0.92, blueScore / totalPts));
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.roundRect(CX - 72, 206, 144, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#38d399';
    ctx.beginPath();
    ctx.roundRect(CX - 72, 206, 144 * bluePct, 10, 5);
    ctx.fill();

    ctx.fillStyle = '#ff85a2';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('😈 EVIL TEAM SCORE', CX, 234);
    drawOutlinedCallout(ctx, String(evilScore), CX, 256, '#ffd4e2', 20, 1, 1);

    // Muse Blast Charge Box
    ctx.fillStyle = 'rgba(28, 10, 44, 0.88)';
    ctx.strokeStyle = museCharge >= 100 ? '#fef08a' : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = museCharge >= 100 ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(CX - 88, 286, 176, 70, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = museCharge >= 100 ? '#fef08a' : '#e2e8f0';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(museCharge >= 100 ? '✨ MUSE BLAST [Y] READY!' : `✨ MUSE BLAST (${Math.round(museCharge)}%)`, CX, 310);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(CX - 72, 324, 144, 10, 5);
    ctx.fill();
    ctx.fillStyle = museCharge >= 100 ? '#facc15' : '#ff7eb6';
    ctx.beginPath();
    ctx.roundRect(CX - 72, 324, 144 * (Math.min(100, museCharge) / 100), 10, 5);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Clears full cross (+280)', CX, 348);

    // Same-MMR Auto-AI Info Pill
    ctx.fillStyle = 'rgba(14, 34, 36, 0.86)';
    ctx.strokeStyle = 'rgba(56,211,153,0.48)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(CX - 88, 370, 176, 76, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9cf5d2';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`🤖 ${playerMmr} MMR MATCHED`, CX, 392);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Most points in 50s wins!', CX, 412);
    ctx.fillStyle = '#ff9ec4';
    ctx.fillText(`Best Chain: ×${bestCascade}`, CX, 431);

    // Glowing Star Cross-Laser Beams & Rainbow Hypercube Lightning Bolts! (Zero shadowBlur -> locked 60fps!)
    jewBeams = jewBeams.filter((bm) => bm.life > 0.04);
    jewBeams.forEach((bm) => {
      bm.life -= dt * 2.3;
      const a = Math.max(0, bm.life);
      ctx.save();
      if (bm.kind === 'cross') {
        const cy = bm.oy + bm.r * CELL + CELL / 2;
        const cx = bm.ox + bm.c * CELL + CELL / 2;
        const bw = (10 + 18 * a);
        ctx.globalAlpha = a * 0.45;
        ctx.fillStyle = bm.col || '#fef08a';
        ctx.fillRect(bm.ox, cy - bw, N * CELL, bw * 2);
        ctx.fillRect(cx - bw, bm.oy, bw * 2, N * CELL);
        ctx.globalAlpha = a * 0.95;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bm.ox, cy - bw * 0.35, N * CELL, bw * 0.7);
        ctx.fillRect(cx - bw * 0.35, bm.oy, bw * 0.7, N * CELL);
      } else if (bm.kind === 'bolt') {
        const mx = (bm.x1 + bm.x2) * 0.5 + (Math.sin(animT * 45 + bm.x2) * 14);
        const my = (bm.y1 + bm.y2) * 0.5 + (Math.cos(animT * 45 + bm.y2) * 14);
        ctx.lineCap = 'round';
        ctx.globalAlpha = a * 0.55;
        ctx.strokeStyle = bm.col || '#fef08a';
        ctx.lineWidth = 8 * a;
        ctx.beginPath();
        ctx.moveTo(bm.x1, bm.y1);
        ctx.lineTo(mx, my);
        ctx.lineTo(bm.x2, bm.y2);
        ctx.stroke();
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6 * a;
        ctx.stroke();
      }
      ctx.restore();
    });

    // Double-ring shockwaves, starbursts, anime speedlines, sparkles & elastic score pops!
    jewSpeedLines = Math.max(0, jewSpeedLines - dt * 1.5);
    jewHitFlash = Math.max(0, jewHitFlash - dt * 1.9);
    pops = pops.filter((p) => p.life > 0.04);
    pops.forEach((p) => {
      p.r += dt * 88; p.life -= dt * 2.4;
      drawShockwaveRing(ctx, p.x, p.y, p.r, p.col, p.life, 3.6);
    });
    jewSparkBursts = jewSparkBursts.filter((sb) => sb.p < 1);
    jewSparkBursts.forEach((sb) => {
      sb.p += dt * 3.6;
      drawSparkBurst(ctx, sb.x, sb.y, sb.p, sb.col, 8);
    });
    if (jewSpeedLines > 0.03) drawAnimeSpeedLines(ctx, W, H, animT, jewSpeedLines, '#fef08a');
    if (jewHitFlash > 0.02) drawHitFlash(ctx, W, H, jewHitFlash, jewHitFlashCol);
    gemSparks = gemSparks.filter((sp) => sp.life > 0.04);
    gemSparks.forEach((sp, idx) => {
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 260 * dt; sp.life -= dt * 2.1;
      ctx.save(); ctx.globalAlpha = Math.max(0, sp.life);
      if (sp.heart) drawCuteHeart(ctx, sp.x, sp.y, sp.size * 1.4, sp.col, '#ffffff', false);
      else drawSparkleStar(ctx, sp.x, sp.y, sp.size * 1.4, '#fef08a', animT * 6 + idx);
      ctx.restore();
    });
    jewCallouts = jewCallouts.filter((co) => co.life > 0.04);
    jewCallouts.forEach((co) => {
      co.y -= dt * 38; co.life -= dt * 1.25;
      drawFloatingScorePop(ctx, co.text, co.x, co.y, co.col || '#fff8dc', co.life, 18);
    });

    if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸ 2v2 BEJEWELED PAUSED',
        subtitle: 'Press [Start / P] to Resume · [View/Back] to Restart',
        accent: '#ff7eb6'
      });
    }

    raf = requestAnimationFrame(frame);
  }

  updateHud();
  raf = requestAnimationFrame(frame);
  activeArcadeCleanup = () => {
    finished = true;
    try { jewHype.destroy(); } catch {}
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    unsubRemoteP2();
    unbindQol();
  };
}
