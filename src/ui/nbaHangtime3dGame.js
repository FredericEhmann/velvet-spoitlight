// Velvet & Spotlight — 🏀🔥 NBA HANGTIME 3D LEGENDS (2v2 WEBGL ARCADE BASKETBALL!)
// All 8 NBA Legends selectable for BOTH P1 & P2 (+ Random!) · 3D PBR Glossy Hardwood Stadium ·
// High-Flying Signature Dunks, Alley-Oops, Shaq Glass-Shattering Slams, Kareem Skyhooks, Curry Logo 3s,
// HE'S ON FIRE!! & TEAM FIRE!!, Shot Timing Meter, and Full 2-Controller / PC / Phone Co-Op!

import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import {
  NBA_HANGTIME_LEGENDS,
  getNbaLegendById,
  pickRandomNbaLegend,
  renderNbaLegendPortraitSvg
} from '../data/nbaHangtimeLegends.js';
import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { bindMgQolToolbar, renderMgQolToolbarHtml, safeFrameDt } from '../engine/minigameAssists.js';
import {
  clearActiveMatchMmrBanner,
  getArenaAiProfile,
  getUniversalMmrDifficulty,
  recordMatchStreakOutcome,
  rollDynamicOpponentMmr,
  setActiveMatchMmrBanner
} from '../engine/teamArenaMmr.js';
import { getActiveMmrDeviceKey, getMmrDeviceMeta } from '../engine/difficulty.js';
import { createAllyHypeSession, renderAiFlirtBannerCardHtml } from '../engine/allyHypeAnnouncer.js';
import { getActiveAiCompanion, getActivePartyContext, isRandomAiAllyMode, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { getActiveArenaMatch } from '../engine/arenaSeatInput.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import { VelvetWebGL3D } from '../engine/velvetWebGl3d.js';
import {
  COURT_HL,
  COURT_HW,
  HOOP_X,
  RIM_Y,
  THREE_PT_R,
  createBasketballCanvasTexture,
  createHangtimeAudioSynth,
  createHardwoodCourtCanvasTexture,
  createJumbotronCanvasTexture,
  createLedRibbonCanvasTexture,
  drawBasketball3D,
  drawNbaArena3D,
  drawNbaLegend3D
} from './nbaHangtime3dArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

const PREF_P1_LEGEND_KEY = 'velvet_nbah_p1_legend_v1';
const PREF_P2_LEGEND_KEY = 'velvet_nbah_p2_legend_v1';
const PREF_DURATION_KEY = 'velvet_nbah_duration_v1';

let activeCleanup = null;

export function cleanupNbaHangtime3d() {
  if (typeof activeCleanup === 'function') {
    const fn = activeCleanup;
    activeCleanup = null;
    try { fn(); } catch {}
  }
}

export function mountNbaHangtime3dGame(container, opts = {}) {
  cleanupNbaHangtime3d();
  applyGameOrientation('arcade_nba_hangtime_2v2');

  const isTwoPads = () =>
    (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 ||
    getActiveArenaMatch?.()?.mode === 'xbox_2pad';

  const charDef = opts.charDef || null;
  let activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_nba_hangtime_2v2' });
  let rivalDuo = opts.arenaMatch?.rivals?.length >= 2
    ? opts.arenaMatch.rivals
    : getEvilRivalDuo('arcade_nba_hangtime_2v2', activeAlly?.id || charDef?.id || 'graxdre');

  const getP1Label = () => (isTwoPads() ? 'Freder Seric' : (opts.p1Name || 'Freder Seric'));
  const getP2Label = () => (isTwoPads() ? 'GraxDRE' : (opts.p2Name || activeAlly?.name || 'GraxDRE'));

  const readLs = (k, fb) => {
    try { return localStorage.getItem(k) || fb; } catch { return fb; }
  };
  const writeLs = (k, v) => {
    try { localStorage.setItem(k, v); } catch {}
  };

  let p1PickId = readLs(PREF_P1_LEGEND_KEY, 'mj');
  let p2PickId = readLs(PREF_P2_LEGEND_KEY, 'pippen');
  let matchDuration = Number(readLs(PREF_DURATION_KEY, '120')) === 180 ? 180 : 120;
  let activePickSlot = 0; // 0 = P1 Legend, 1 = P2/Partner Legend

  const stateRef = opts.state || null;
  const onComplete = typeof opts.onComplete === 'function' ? opts.onComplete : () => {};

  function resolveLobbyMmr() {
    const comboKey = `${p1PickId === 'random' ? 'mj' : p1PickId}+${p2PickId === 'random' ? 'pippen' : p2PickId}`;
    const cEntry = typeof opts.getComboMmr === 'function' ? opts.getComboMmr(comboKey) : null;
    const base = Number(cEntry?.mmr || opts.teamMmr || opts.skillCalibration?.mmr || 1000);
    return Math.round(Number.isFinite(base) ? base : 1000);
  }

  let rafId = null;
  let glEngine = null;
  let hypeSession = null;
  let unbindToolbar = null;
  let keyCleanup = null;
  let lobbyClickCleanup = null;
  let touchCleanup = null;

  function teardownMatchRuntime() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
    if (hypeSession) { try { hypeSession.destroy(); } catch {} hypeSession = null; }
    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    if (keyCleanup) { try { keyCleanup(); } catch {} keyCleanup = null; }
    if (touchCleanup) { try { touchCleanup(); } catch {} touchCleanup = null; }
    gamepad.setMinigameHandler(null);
  }

  activeCleanup = () => {
    teardownMatchRuntime();
    if (lobbyClickCleanup) { try { lobbyClickCleanup(); } catch {} lobbyClickCleanup = null; }
    clearActiveMatchMmrBanner();
    releaseGameOrientation();
  };

  // =========================================================================
  // 1. SCROLLABLE NBA HANGTIME LEGENDS CHARACTER SELECT LOBBY!
  // =========================================================================
  function renderStatBar(label, val, col) {
    const pct = clamp(val * 10, 10, 100);
    return `
      <div style="display:flex;align-items:center;gap:5px;font-size:0.65rem;">
        <span style="width:32px;color:#cbd5e1;font-weight:800;">${label}</span>
        <div style="flex:1;height:6px;border-radius:99px;background:rgba(255,255,255,0.12);overflow:hidden;">
          <div style="width:${pct}%;height:100%;background:${col};border-radius:99px;"></div>
        </div>
        <span style="width:16px;text-align:right;font-weight:900;color:#fef08a;">${val}</span>
      </div>
    `;
  }

  function renderLobby() {
    teardownMatchRuntime();
    if (lobbyClickCleanup) { try { lobbyClickCleanup(); } catch {} lobbyClickCleanup = null; }

    const twoPadsNow = isTwoPads();
    const p1Leg = p1PickId === 'random' ? null : getNbaLegendById(p1PickId);
    const p2Leg = p2PickId === 'random' ? null : getNbaLegendById(p2PickId);
    const playerMmr = resolveLobbyMmr();
    const devKey = getActiveMmrDeviceKey();
    const devMeta = getMmrDeviceMeta(devKey);
    const partyCtx = getActivePartyContext(stateRef);

    // Preview 2 distinct Rival Legends
    const rivalPreview = [];
    const ex = [p1Leg?.id, p2Leg?.id].filter(Boolean);
    for (const l of NBA_HANGTIME_LEGENDS) {
      if (!ex.includes(l.id)) rivalPreview.push(l);
      if (rivalPreview.length >= 2) break;
    }

    const topCombosHtml = renderTopComboMmrSidebarHtml({
      combos: typeof opts.getTopComboMmrs === 'function' ? opts.getTopComboMmrs(3) : [],
      globalCombos: typeof opts.getGlobalTopComboMmrs === 'function' ? opts.getGlobalTopComboMmrs(3) : [],
      activeComboKey: `${p1PickId}+${p2PickId}`,
      dataAttr: 'data-nbah-apply-combo',
      fallbackCombos: [
        { comboKey: 'mj+pippen', comboLabel: '🐐 #23 Jordan + 🦅 #33 Pippen', mmr: 1000 },
        { comboKey: 'shaq+kobe', comboLabel: '💥 #34 Shaq + 🐍 #24 Kobe', mmr: 1000 },
        { comboKey: 'magic+kareem', comboLabel: '✨ #32 Magic + 🪝 #33 Kareem', mmr: 1000 }
      ]
    });

    container.innerHTML = `
      <div class="modal-card stack" style="max-width:1180px;max-height:92vh;overflow-y:auto;gap:10px;padding:14px 16px;background:linear-gradient(155deg,#1d0d36,#0a0618);border-color:rgba(250,204,21,0.75);">
        <div class="between" style="gap:8px;flex-wrap:wrap;align-items:center;">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:1.22rem;color:#fef08a;">🏀🔥 NBA HANGTIME 3D LEGENDS · 2v2</strong>
            <span class="tag tag-gold" style="font-size:0.68rem;">${devMeta?.icon || '🎮'} ${esc(devMeta?.label || 'Arcade')} · ${playerMmr} MMR</span>
            <span class="tag ${twoPadsNow ? 'tag-emerald' : 'tag-violet'}" style="font-size:0.68rem;">
              ${twoPadsNow ? '🎮🎮 2 Controllers · Freder Seric &amp; GraxDRE' : `💙 ${esc(getP1Label())} &amp; ${esc(getP2Label())}`}
            </span>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${!twoPadsNow ? renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally', gameId: 'arcade_nba_hangtime_2v2' }) : ''}
            <button type="button" class="btn ${matchDuration === 120 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-nbah-dur="120">⏱️ 2:00 Blitz</button>
            <button type="button" class="btn ${matchDuration === 180 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-nbah-dur="180">⏱️ 3:00 Pro</button>
            <button type="button" class="btn btn-ghost btn-xs" data-close-modal>✕ Exit</button>
          </div>
        </div>

        ${!twoPadsNow ? renderAiFlirtBannerCardHtml({ mode: 'select', gameId: 'arcade_nba_hangtime_2v2', compact: true }) : ''}

        <!-- Active P1 & P2 Legend Selection Slots -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
          <div class="mini-card" data-nbah-focus-slot="0" style="cursor:pointer;padding:10px 12px;border:2px solid ${activePickSlot === 0 ? '#38bdf8' : 'rgba(56,189,248,0.35)'};background:${activePickSlot === 0 ? 'rgba(14,44,74,0.92)' : 'rgba(14,22,42,0.82)'};">
            <div class="between" style="margin-bottom:6px;">
              <strong style="color:#7dd3fc;font-size:0.84rem;">👑 P1 · ${esc(getP1Label())} ${activePickSlot === 0 ? '◀ PICKING' : ''}</strong>
              <span class="tag tag-emerald" style="font-size:0.62rem;">BLUE SEAT 1</span>
            </div>
            <div class="row" style="gap:10px;align-items:center;">
              ${p1Leg ? renderNbaLegendPortraitSvg(p1Leg, 66) : `<div style="width:66px;height:66px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:2rem;background:linear-gradient(135deg,#2563eb,#7c3aed);border:2px solid #fde047;">🎲</div>`}
              <div class="stack" style="gap:2px;flex:1;min-width:0;">
                <strong style="font-size:0.96rem;color:#ffffff;">${p1Leg ? `#${p1Leg.number} ${esc(p1Leg.name)}` : '🎲 Random NBA Legend'}</strong>
                <span style="font-size:0.71rem;color:#fde68a;font-weight:700;">${p1Leg ? `${esc(p1Leg.nickname)} · ${esc(p1Leg.heightLabel)} · ${esc(p1Leg.signatureMove)}` : 'Rolls a fresh All-Time Legend every match &amp; requeue!'}</span>
              </div>
            </div>
          </div>

          <div class="mini-card" data-nbah-focus-slot="1" style="cursor:pointer;padding:10px 12px;border:2px solid ${activePickSlot === 1 ? '#f472b6' : 'rgba(244,114,182,0.35)'};background:${activePickSlot === 1 ? 'rgba(64,16,52,0.92)' : 'rgba(28,12,34,0.82)'};">
            <div class="between" style="margin-bottom:6px;">
              <strong style="color:#f9a8d4;font-size:0.84rem;">🎀 P2 · ${esc(getP2Label())} ${activePickSlot === 1 ? '◀ PICKING' : ''}</strong>
              <span class="tag tag-violet" style="font-size:0.62rem;">${twoPadsNow ? '🎮 CONTROLLER 2' : '🤝 TEAMMATE'}</span>
            </div>
            <div class="row" style="gap:10px;align-items:center;">
              ${p2Leg ? renderNbaLegendPortraitSvg(p2Leg, 66) : `<div style="width:66px;height:66px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:2rem;background:linear-gradient(135deg,#db2777,#7c3aed);border:2px solid #fde047;">🎲</div>`}
              <div class="stack" style="gap:2px;flex:1;min-width:0;">
                <strong style="font-size:0.96rem;color:#ffffff;">${p2Leg ? `#${p2Leg.number} ${esc(p2Leg.name)}` : '🎲 Random NBA Legend'}</strong>
                <span style="font-size:0.71rem;color:#fbcfe8;font-weight:700;">${p2Leg ? `${esc(p2Leg.nickname)} · ${esc(p2Leg.heightLabel)} · ${esc(p2Leg.signatureMove)}` : 'Rolls a fresh All-Time Legend every match &amp; requeue!'}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Roster Grid + Top 3 MMR Combos Sidebar -->
        <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,280px);gap:12px;align-items:start;">
          <div class="stack" style="gap:8px;">
            <div class="between" style="align-items:center;flex-wrap:wrap;gap:6px;">
              <strong style="font-size:0.86rem;color:#fef08a;">
                🌟 SELECT ${activePickSlot === 0 ? `P1 (${esc(getP1Label())})` : `P2 (${esc(getP2Label())})`} NBA LEGEND (8 ALL-TIME GREATS + RANDOM):
              </strong>
              <button type="button" class="btn ${(activePickSlot === 0 ? p1PickId : p2PickId) === 'random' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-nbah-pick-legend="random">🎲 Random Legend</button>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:8px;">
              ${NBA_HANGTIME_LEGENDS.map((leg) => {
                const isP1 = p1PickId === leg.id;
                const isP2 = p2PickId === leg.id;
                const borderCol = isP1 && isP2
                  ? '#fde047'
                  : isP1
                  ? '#38bdf8'
                  : isP2
                  ? '#f472b6'
                  : 'rgba(255,255,255,0.16)';
                return `
                  <button
                    type="button"
                    class="mini-card stack"
                    data-nbah-pick-legend="${leg.id}"
                    style="text-align:left;cursor:pointer;gap:6px;padding:9px 10px;border:2px solid ${borderCol};background:linear-gradient(155deg,rgba(32,16,52,0.95),rgba(12,8,24,0.98));transition:transform 0.12s ease;"
                  >
                    <div class="row" style="gap:8px;align-items:center;">
                      ${renderNbaLegendPortraitSvg(leg, 54)}
                      <div class="stack" style="gap:1px;min-width:0;flex:1;">
                        <strong style="font-size:0.82rem;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${leg.number} ${esc(leg.name)}</strong>
                        <span style="font-size:0.65rem;color:#fde68a;font-weight:800;">${esc(leg.nickname)} · ${esc(leg.heightLabel)}</span>
                        <div class="row" style="gap:3px;flex-wrap:wrap;margin-top:2px;">
                          ${isP1 ? '<span class="tag tag-emerald" style="font-size:0.56rem;padding:1px 5px;">👑 P1</span>' : ''}
                          ${isP2 ? '<span class="tag tag-violet" style="font-size:0.56rem;padding:1px 5px;">🎀 P2</span>' : ''}
                          ${leg.canShatterGlass ? '<span class="tag tag-crimson" style="font-size:0.56rem;padding:1px 5px;">💥 GLASS</span>' : ''}
                          ${leg.skyhookArc ? '<span class="tag tag-gold" style="font-size:0.56rem;padding:1px 5px;">🪝 SKYHOOK</span>' : ''}
                          ${leg.stats.three >= 10 ? '<span class="tag tag-gold" style="font-size:0.56rem;padding:1px 5px;">🎯 LOGO 3</span>' : ''}
                        </div>
                      </div>
                    </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 8px;">
                      ${renderStatBar('SPD', leg.stats.spd, '#38bdf8')}
                      ${renderStatBar('3PT', leg.stats.three, '#facc15')}
                      ${renderStatBar('DNK', leg.stats.dunk, '#fb7185')}
                      ${renderStatBar('PAS', leg.stats.pass, '#34d399')}
                      ${renderStatBar('BLK', leg.stats.blk, '#c084fc')}
                      ${renderStatBar('STL', leg.stats.stl, '#fb923c')}
                    </div>
                    <div class="dim" style="font-size:0.63rem;line-height:1.25;">⚡ ${esc(leg.signatureMove)}</div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;margin-top:4px;">
              <button type="button" class="btn btn-gold" id="nbah-tipoff-btn" style="flex:1;min-width:220px;padding:12px 18px;font-size:1.02rem;font-weight:900;">
                🏀🔥 TIP-OFF 2v2 HANGTIME!
              </button>
              <div class="mini-card" style="padding:7px 10px;font-size:0.68rem;color:#cbd5e1;flex:1;min-width:240px;">
                <strong style="color:#fde047;">🎮 Controls:</strong> Stick/WASD Move · <strong>[A/X/Space]</strong> Shoot &amp; Monster Dunk · <strong>[B/E]</strong> Pass / Alley-Oop / Steal · <strong>[RT/Shift]</strong> Turbo &amp; Shove · <strong>[Y/C]</strong> Block / Cam
              </div>
            </div>
          </div>

          <!-- Right Sidebar: Rivals Preview + Top 3 Own & Global MMR Combos -->
          <div class="stack" style="gap:8px;">
            <div class="mini-card stack" style="gap:6px;padding:10px;border-color:rgba(244,63,94,0.55);background:rgba(44,12,28,0.86);">
              <strong style="font-size:0.78rem;color:#fda4af;">😈 RIVAL 2v2 LEGENDS</strong>
              <div class="row" style="gap:6px;">
                ${rivalPreview.map((rl) => `
                  <div class="row" style="gap:6px;align-items:center;flex:1;">
                    ${renderNbaLegendPortraitSvg(rl, 40)}
                    <div class="stack" style="gap:0;">
                      <strong style="font-size:0.7rem;color:#ffffff;">#${rl.number} ${esc(rl.shortName)}</strong>
                      <span class="dim" style="font-size:0.6rem;">${esc(rl.heightLabel)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
            ${topCombosHtml}
          </div>
        </div>
      </div>
    `;

    const onLobbyClick = (e) => {
      const slotEl = e.target.closest('[data-nbah-focus-slot]');
      if (slotEl) {
        activePickSlot = Number(slotEl.getAttribute('data-nbah-focus-slot')) === 1 ? 1 : 0;
        audio.playClick();
        renderLobby();
        return;
      }
      const pickBtn = e.target.closest('[data-nbah-pick-legend]');
      if (pickBtn) {
        const lid = pickBtn.getAttribute('data-nbah-pick-legend');
        if (activePickSlot === 0) {
          p1PickId = lid;
          writeLs(PREF_P1_LEGEND_KEY, lid);
          // Smoothly advance picker focus to P2 so both players can lock in fast!
          activePickSlot = 1;
        } else {
          p2PickId = lid;
          writeLs(PREF_P2_LEGEND_KEY, lid);
          activePickSlot = 0;
        }
        audio.playSpark();
        renderLobby();
        return;
      }
      const durBtn = e.target.closest('[data-nbah-dur]');
      if (durBtn) {
        matchDuration = Number(durBtn.getAttribute('data-nbah-dur')) === 180 ? 180 : 120;
        writeLs(PREF_DURATION_KEY, String(matchDuration));
        audio.playClick();
        renderLobby();
        return;
      }
      const comboBtn = e.target.closest('[data-nbah-apply-combo]');
      if (comboBtn) {
        const key = String(comboBtn.getAttribute('data-nbah-apply-combo') || '');
        const [a, b] = key.split('+');
        if (a) { p1PickId = a; writeLs(PREF_P1_LEGEND_KEY, a); }
        if (b) { p2PickId = b; writeLs(PREF_P2_LEGEND_KEY, b); }
        audio.playSpark();
        renderLobby();
        return;
      }
      if (e.target.closest('#nbah-tipoff-btn')) {
        audio.playSuccess();
        startLiveMatch();
      }
    };
    container.addEventListener('click', onLobbyClick);
    lobbyClickCleanup = () => container.removeEventListener('click', onLobbyClick);
  }

  // =========================================================================
  // 2. LIVE 3D WEBGL NBA HANGTIME 2v2 MATCH!
  // =========================================================================
  function startLiveMatch() {
    teardownMatchRuntime();
    if (lobbyClickCleanup) { try { lobbyClickCleanup(); } catch {} lobbyClickCleanup = null; }

    const twoPadsNow = isTwoPads();
    const mmr = resolveLobbyMmr();
    const aiProf = getArenaAiProfile(mmr);
    const diff = getUniversalMmrDifficulty(mmr);
    const devProf = getDeviceProfile({ gamepadCount: gamepad?.getCount ? gamepad.getCount() : 0 });
    const isTouchDevice = Boolean(devProf?.isTouch);

    // Roll random AI ally on requeue/start if applicable (not on 2 controllers)
    if (!twoPadsNow && isRandomAiAllyMode()) {
      const rolled = rollRandomAiAllyForGame({ gameId: 'arcade_nba_hangtime_2v2', playerMmr: mmr });
      if (rolled?.companion) activeAlly = rolled.companion;
    }
    rivalDuo = getEvilRivalDuo('arcade_nba_hangtime_2v2', activeAlly?.id || charDef?.id || 'graxdre');

    // Resolve P1, P2 & Rival NBA Legends (re-rolling fresh if 'random' selected!)
    const blue1Leg = p1PickId === 'random' ? pickRandomNbaLegend([]) : getNbaLegendById(p1PickId);
    const blue2Leg = p2PickId === 'random' ? pickRandomNbaLegend([blue1Leg.id]) : getNbaLegendById(p2PickId);
    const red1Leg = pickRandomNbaLegend([blue1Leg.id, blue2Leg.id]);
    const red2Leg = pickRandomNbaLegend([blue1Leg.id, blue2Leg.id, red1Leg.id]);

    const p1Name = getP1Label();
    const p2Name = getP2Label();
    const p1Short = p1Name.split(' ')[0];
    const p2Short = p2Name.split(' ')[0];
    const r1Short = (rivalDuo?.[0]?.name || red1Leg.shortName).split(' ')[0];
    const r2Short = (rivalDuo?.[1]?.name || red2Leg.shortName).split(' ')[0];

    const matchup = rollDynamicOpponentMmr({ teamMmr: mmr, gameId: 'arcade_nba_hangtime_2v2' });
    setActiveMatchMmrBanner(matchup);

    const synth = createHangtimeAudioSynth();

    hypeSession = createAllyHypeSession({
      allyName: activeAlly?.name || p2Name,
      allyIcon: activeAlly?.flag || '🏀',
      allyCharId: activeAlly?.id || charDef?.id || null,
      enemies: rivalDuo,
      isAiAlly: !twoPadsNow,
      hasOpponents: true,
      gameId: 'arcade_nba_hangtime_2v2',
      announceStart: true
    });

    // Build Clean Full-Viewport 3D WebGL + Broadcast 2D HUD Stage
    container.innerHTML = `
      <div class="modal-card mg-cute-stage stack" style="max-width:1260px;gap:6px;padding:8px 10px;background:linear-gradient(155deg,#180c2e,#070512);border-color:rgba(250,204,21,0.75);">
        ${renderMgQolToolbarHtml({
          gameId: 'arcade_nba_hangtime_2v2',
          title: `🏀🔥 NBA HANGTIME 3D · #${blue1Leg.number} ${blue1Leg.shortName} & #${blue2Leg.number} ${blue2Leg.shortName}`,
          showCoopBar: false
        })}
        <div id="nbah-viewport" style="position:relative;width:100%;aspect-ratio:16/9;max-height:74vh;border-radius:14px;overflow:hidden;border:2px solid rgba(250,204,21,0.55);background:#080512;">
          <canvas id="nbah-gl-canvas" width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;display:block;"></canvas>
          <canvas id="nbah-hud-canvas" width="1280" height="720" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>
          ${isTouchDevice ? `
            <div id="nbah-touch-stick" style="position:absolute;left:18px;bottom:18px;width:124px;height:124px;border-radius:50%;background:rgba(15,23,42,0.45);border:2px solid rgba(56,189,248,0.65);touch-action:none;z-index:5;">
              <div id="nbah-touch-knob" style="position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:rgba(56,189,248,0.82);border:2px solid #ffffff;"></div>
            </div>
            <div style="position:absolute;right:14px;bottom:16px;display:grid;grid-template-columns:1fr 1fr;gap:8px;z-index:5;">
              <button type="button" class="btn btn-gold" data-nbah-tbtn="shoot" style="padding:14px 12px;font-weight:900;font-size:0.86rem;opacity:0.88;">🏀 SHOOT</button>
              <button type="button" class="btn btn-primary" data-nbah-tbtn="pass" style="padding:14px 12px;font-weight:900;font-size:0.86rem;opacity:0.88;">⚡ PASS/STL</button>
              <button type="button" class="btn btn-crimson" data-nbah-tbtn="turbo" style="padding:12px 12px;font-weight:900;font-size:0.82rem;opacity:0.88;">🔥 TURBO</button>
              <button type="button" class="btn btn-ghost" data-nbah-tbtn="block" style="padding:12px 12px;font-weight:900;font-size:0.82rem;background:rgba(15,23,42,0.72);opacity:0.88;">🧱 BLOCK</button>
            </div>
          ` : ''}
        </div>
        <div class="between" style="gap:6px;flex-wrap:wrap;font-size:0.68rem;color:#cbd5e1;padding:1px 4px;">
          <span>🎮 <strong>Controls:</strong> Stick / WASD Move · <strong>[A / X / Space / J]</strong> Shoot &amp; Dunk · <strong>[B / E / K]</strong> Pass / Alley-Oop / Steal · <strong>[RT / Shift]</strong> Turbo / Shove · <strong>[Y / Space]</strong> Block · <strong>[C]</strong> Cam</span>
          <span>💙 <strong>${esc(p1Short)}</strong> (#${blue1Leg.number} ${esc(blue1Leg.shortName)}) &amp; <strong>${esc(p2Short)}</strong> (#${blue2Leg.number} ${esc(blue2Leg.shortName)}) vs 😈 #${red1Leg.number} ${esc(red1Leg.shortName)} &amp; #${red2Leg.number} ${esc(red2Leg.shortName)}</span>
        </div>
      </div>
    `;

    const glCanvas = container.querySelector('#nbah-gl-canvas');
    const hudCanvas = container.querySelector('#nbah-hud-canvas');
    const viewportWrap = container.querySelector('#nbah-viewport');
    const hudCtx = hudCanvas.getContext('2d');

    function syncCanvasSizes() {
      const rect = viewportWrap?.getBoundingClientRect();
      if (!rect || rect.width < 100 || rect.height < 100) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const cw = Math.max(640, Math.round(rect.width * dpr));
      const ch = Math.max(360, Math.round(rect.height * dpr));
      if (glCanvas.width !== cw || glCanvas.height !== ch) {
        glCanvas.width = cw;
        glCanvas.height = ch;
        hudCanvas.width = cw;
        hudCanvas.height = ch;
      }
    }
    syncCanvasSizes();

    try {
      glEngine = new VelvetWebGL3D(glCanvas);
      glEngine.setEnvironment({
        sunDir: [0.22, 0.94, 0.26],
        sunColor: [1.04, 0.93, 0.78],
        skyColor: [0.22, 0.20, 0.38],
        groundColor: [0.16, 0.11, 0.07],
        fogColor: [0.035, 0.028, 0.075],
        fogStart: 42,
        fogEnd: 98
      });
      glEngine.uploadCanvasTexture('hardwood', createHardwoodCourtCanvasTexture(), { repeat: false });
      glEngine.uploadCanvasTexture('basketball', createBasketballCanvasTexture(), { repeat: true });
      glEngine.uploadCanvasTexture('ledRibbon', createLedRibbonCanvasTexture(), { repeat: true });
      glEngine.uploadCanvasTexture('jumbotron', createJumbotronCanvasTexture(), { repeat: false });
    } catch (err) {
      container.innerHTML = `<div class="modal-card stack"><p>WebGL 3D unavailable: ${esc(err?.message || err)}</p><button class="btn btn-primary" data-close-modal>Back</button></div>`;
      return;
    }

    // =========================================================================
    // SIMULATION STATE
    // =========================================================================
    function makePlayer(id, team, slot, legend, humanName, x, z) {
      return {
        id,
        team, // 'blue' | 'red'
        slot, // 0 | 1
        legend,
        humanName,
        x,
        y: 0,
        z,
        vx: 0,
        vy: 0,
        vz: 0,
        yaw: team === 'blue' ? Math.PI * 0.5 : -Math.PI * 0.5,
        runPhase: Math.random() * 6,
        turbo: 100,
        hasBall: false,
        shooting: false,
        shotCharge: 0,     // 0..1 timing meter progress while holding shoot!
        shotReleased: false,
        dunking: false,
        dunkProgress: 0,
        dunkStartX: 0,
        dunkStartZ: 0,
        dunkTargetX: 0,
        dunkPeakY: 3.6,
        dunkTurbo: false,
        alleyOopCatch: false,
        blocking: false,
        stealCd: 0,
        shovedT: 0,
        pickupLockT: 0,
        streakMakes: 0,
        onFire: false,
        pts: 0,
        dunks: 0,
        threes: 0,
        blocks: 0,
        steals: 0
      };
    }

    const courtPlayers = [
      makePlayer('b1', 'blue', 0, blue1Leg, p1Short, -4.5, -2.6),
      makePlayer('b2', 'blue', 1, blue2Leg, p2Short, -6.5, 3.2),
      makePlayer('r1', 'red', 0, red1Leg, r1Short, 4.5, -2.6),
      makePlayer('r2', 'red', 1, red2Leg, r2Short, 6.5, 3.2)
    ];

    const ball = {
      x: 0,
      y: 3.6,
      z: 0,
      vx: 0,
      vy: 6.5,
      vz: 0,
      spinX: 0,
      spinY: 0,
      owner: null,        // Player object or null
      state: 'tipoff',    // 'tipoff' | 'held' | 'shot' | 'pass' | 'alleyoop' | 'loose' | 'inbound'
      shooter: null,
      targetHoopSide: 1,  // +1 = Right hoop (Blue attacks), -1 = Left hoop (Red attacks)
      isThree: false,
      willMake: false,
      shotGreen: false,
      passTarget: null,
      lastPasser: null,
      lastPassTime: -10,
      onFire: false,
      isAlleyOop: false,
      trail: [],
      dribbleClock: 0
    };

    let blueScore = 0;
    let redScore = 0;
    let timeLeft = matchDuration;
    let shotClock = 24.0;
    let overtime = false;
    let paused = false;
    let finished = false;
    let animT = 0;
    let camMode = 0; // 0 = Broadcast 3D Side, 1 = Dynamic Pro Close
    let camX = 0;
    let camZoom = 0;
    let shakeT = 0;
    let shakeMag = 0;
    let crowdHype = 0.25;
    let soloControlSlot = 0; // In 1P solo mode, switches smoothly to whichever Blue Legend holds the ball!
    let blueTeamFireStreak = 0;
    let redTeamFireStreak = 0;
    let inboundTimer = 0;
    let inboundTeam = 'blue';
    let lowTimeAlerted = false;

    const leftHoop = { rimFlex: 0, netSwish: 0, onFire: false, shattered: 0 };
    const rightHoop = { rimFlex: 0, netSwish: 0, onFire: false, shattered: 0 };
    let glassShards = [];
    let flashBulbs = [];
    let banners = []; // { title, sub, color, life, maxLife }

    function pushBanner(title, sub = '', color = '#fef08a', dur = 1.65) {
      banners.unshift({ title, sub, color, life: dur, maxLife: dur });
      if (banners.length > 2) banners.pop();
    }

    function spawnCameraFlashes(count = 6) {
      for (let i = 0; i < count; i++) {
        flashBulbs.push({
          x: (Math.random() - 0.5) * 44,
          y: 2.8 + Math.random() * 6.5,
          z: -15.2 - Math.random() * 7.0,
          life: 0.22 + Math.random() * 0.25,
          maxLife: 0.45
        });
      }
    }

    function shatterBackboard(side) {
      const hp = side < 0 ? leftHoop : rightHoop;
      hp.shattered = 5.5;
      const bx = side * (HOOP_X + 0.82);
      for (let i = 0; i < 34; i++) {
        glassShards.push({
          x: bx + (Math.random() - 0.5) * 0.3,
          y: RIM_Y + 0.7 + (Math.random() - 0.5) * 1.9,
          z: (Math.random() - 0.5) * 2.8,
          vx: -side * (2.5 + Math.random() * 6.5),
          vy: 2.5 + Math.random() * 6.0,
          vz: (Math.random() - 0.5) * 7.0,
          rx: Math.random() * 6,
          ry: Math.random() * 6,
          rz: Math.random() * 6,
          vr: (Math.random() - 0.5) * 14,
          sz: 0.22 + Math.random() * 0.34,
          life: 2.4 + Math.random() * 1.2,
          maxLife: 3.6
        });
      }
      shakeT = 0.55;
      shakeMag = 0.65;
      spawnCameraFlashes(12);
    }

    function getTeammate(pl) {
      return courtPlayers.find((p) => p.team === pl.team && p !== pl);
    }

    function getOpponents(pl) {
      return courtPlayers.filter((p) => p.team !== pl.team);
    }

    function targetHoopXFor(team) {
      return team === 'blue' ? HOOP_X : -HOOP_X;
    }

    function giveBallTo(pl) {
      courtPlayers.forEach((p) => { p.hasBall = false; });
      ball.owner = pl;
      if (pl) {
        pl.hasBall = true;
        ball.state = 'held';
        ball.isAlleyOop = false;
        ball.onFire = pl.onFire;
        ball.shooter = null;
        ball.passTarget = null;
        if (pl.team === 'blue' && !isTwoPads()) {
          soloControlSlot = pl.slot;
        }
      }
    }

    function resetInbound(receivingTeam) {
      inboundTeam = receivingTeam;
      inboundTimer = 1.05;
      ball.state = 'inbound';
      ball.owner = null;
      courtPlayers.forEach((p) => {
        p.hasBall = false;
        p.shooting = false;
        p.dunking = false;
        p.blocking = false;
        p.alleyOopCatch = false;
        p.y = 0;
        p.vy = 0;
        p.vx = 0;
        p.vz = 0;
      });
      // Place players cleanly on court for fast Hangtime transition!
      const isBlueInb = receivingTeam === 'blue';
      courtPlayers[0].x = isBlueInb ? -15.5 : -6.0; courtPlayers[0].z = -2.2;
      courtPlayers[1].x = isBlueInb ? -10.5 : -4.0; courtPlayers[1].z = 3.0;
      courtPlayers[2].x = isBlueInb ? 6.0 : 15.5;   courtPlayers[2].z = -2.2;
      courtPlayers[3].x = isBlueInb ? 4.0 : 10.5;   courtPlayers[3].z = 3.0;
      ball.x = isBlueInb ? -15.5 : 15.5;
      ball.y = 1.6;
      ball.z = -2.2;
      shotClock = 24.0;
    }

    // =========================================================================
    // INPUT STATE (Keyboard + 1P/2P Controllers + Phone Touch!)
    // =========================================================================
    const keys = {};
    const touchState = { lx: 0, ly: 0, shoot: false, pass: false, turbo: false, block: false };
    const prevBtn = [
      { shoot: false, pass: false, block: false, cam: false, sw: false },
      { shoot: false, pass: false, block: false, cam: false, sw: false }
    ];

    const onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keys[e.code] = true;
      if (e.code === 'KeyC') {
        camMode = (camMode + 1) % 2;
        pushBanner(camMode === 0 ? '📺 HANGTIME BROADCAST CAM' : '🎥 PRO ZOOM CAM', '', '#7dd3fc', 1.0);
      }
      if (e.code === 'KeyQ' && !isTwoPads()) {
        // Call for pass / switch defender!
        const ctrl = courtPlayers[soloControlSlot];
        const mate = getTeammate(ctrl);
        if (ball.owner === mate) {
          attemptPassOrAlleyOop(mate, ctrl);
        } else {
          soloControlSlot = soloControlSlot === 0 ? 1 : 0;
        }
      }
    };
    const onKeyUp = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    keyCleanup = () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };

    // Phone Touch Stick & Buttons
    if (isTouchDevice) {
      const stickEl = container.querySelector('#nbah-touch-stick');
      const knobEl = container.querySelector('#nbah-touch-knob');
      let stPid = null;
      const updateStick = (cx, cy) => {
        if (!stickEl) return;
        const r = stickEl.getBoundingClientRect();
        const dx = cx - (r.left + r.width / 2);
        const dy = cy - (r.top + r.height / 2);
        const maxR = r.width * 0.42;
        const dist = Math.hypot(dx, dy);
        const sc = dist > maxR ? maxR / dist : 1;
        touchState.lx = clamp((dx * sc) / maxR, -1, 1);
        touchState.ly = clamp((dy * sc) / maxR, -1, 1);
        if (knobEl) knobEl.style.transform = `translate(${dx * sc}px, ${dy * sc}px)`;
      };
      const onStDown = (e) => { e.preventDefault(); stPid = e.pointerId; updateStick(e.clientX, e.clientY); };
      const onStMove = (e) => { if (e.pointerId === stPid) { e.preventDefault(); updateStick(e.clientX, e.clientY); } };
      const onStUp = (e) => {
        if (e.pointerId === stPid) {
          stPid = null;
          touchState.lx = 0; touchState.ly = 0;
          if (knobEl) knobEl.style.transform = 'translate(0px,0px)';
        }
      };
      stickEl?.addEventListener('pointerdown', onStDown);
      window.addEventListener('pointermove', onStMove);
      window.addEventListener('pointerup', onStUp);
      const tBtns = [...container.querySelectorAll('[data-nbah-tbtn]')];
      tBtns.forEach((b) => {
        const k = b.getAttribute('data-nbah-tbtn');
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); touchState[k] = true; });
        b.addEventListener('pointerup', () => { touchState[k] = false; });
        b.addEventListener('pointercancel', () => { touchState[k] = false; });
        b.addEventListener('pointerleave', () => { touchState[k] = false; });
      });
      touchCleanup = () => {
        stickEl?.removeEventListener('pointerdown', onStDown);
        window.removeEventListener('pointermove', onStMove);
        window.removeEventListener('pointerup', onStUp);
      };
    }

    // Absorb controller inputs inside the active game so UI never hijacks buttons!
    gamepad.clearFocus?.();
    gamepad.setMinigameHandler(() => true, { consumeRb: true, suppressRightStickScroll: true });

    function readHumanInput(slot) {
      const pad = gamepad.getLivePad(slot);
      let mx = 0;
      let mz = 0;
      let shoot = false;
      let pass = false;
      let turbo = false;
      let block = false;
      let cam = false;
      let sw = false;

      if (pad?.connected) {
        mx = pad.lx || (pad.right ? 1 : pad.left ? -1 : 0);
        mz = pad.ly || (pad.down ? 1 : pad.up ? -1 : 0);
        shoot = Boolean(pad.a || pad.x);
        pass = Boolean(pad.b);
        turbo = Boolean(pad.rt || pad.rb);
        block = Boolean(pad.y);
        sw = Boolean(pad.lb);
        cam = Boolean(pad.lt);
      }

      if (slot === 0) {
        const kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        const kz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
        if (Math.abs(kx) > Math.abs(mx)) mx = kx;
        if (Math.abs(kz) > Math.abs(mz)) mz = kz;
        if (Math.abs(touchState.lx) > Math.abs(mx)) mx = touchState.lx;
        if (Math.abs(touchState.ly) > Math.abs(mz)) mz = touchState.ly;
        if (keys.Space || keys.KeyJ || touchState.shoot) shoot = true;
        if (keys.KeyE || keys.KeyK || touchState.pass) pass = true;
        if (keys.ShiftLeft || keys.ShiftRight || keys.KeyL || touchState.turbo) turbo = true;
        if (keys.KeyU || touchState.block) block = true;
      }

      const len = Math.hypot(mx, mz);
      if (len > 1) { mx /= len; mz /= len; }

      const pv = prevBtn[slot];
      const out = {
        mx, mz, shoot, pass, turbo, block,
        shootJustDown: shoot && !pv.shoot,
        shootJustUp: !shoot && pv.shoot,
        passJustDown: pass && !pv.pass,
        blockJustDown: block && !pv.block,
        camJustDown: cam && !pv.cam,
        swJustDown: sw && !pv.sw
      };
      pv.shoot = shoot; pv.pass = pass; pv.block = block; pv.cam = cam; pv.sw = sw;
      return out;
    }

    // =========================================================================
    // BASKETBALL ACTIONS: DUNK, SHOT, ALLEY-OOP, PASS, STEAL, SHOVE, BLOCK!
    // =========================================================================
    function startDunk(pl, { isAlleyOop = false, withTurbo = false } = {}) {
      const tx = targetHoopXFor(pl.team);
      const side = pl.team === 'blue' ? 1 : -1;
      pl.dunking = true;
      pl.shooting = false;
      pl.shotCharge = 0;
      pl.dunkProgress = 0;
      pl.dunkStartX = pl.x;
      pl.dunkStartZ = pl.z;
      pl.dunkTargetX = tx - side * 0.95;
      pl.dunkPeakY = 3.55 + (pl.legend.stats.dunk / 10) * 1.15 + (withTurbo || pl.onFire ? 0.55 : 0);
      pl.dunkTurbo = Boolean(withTurbo || pl.onFire || isAlleyOop);
      pl.alleyOopCatch = isAlleyOop;
      pl.yaw = Math.atan2(tx - pl.x, -pl.z);
      camZoom = 0.65;
      synth.playSqueak(0.08);
    }

    function launchJumpShot(pl, timingQuality = 0.5) {
      const side = pl.team === 'blue' ? 1 : -1;
      const rimX = targetHoopXFor(pl.team);
      const dist = Math.hypot(rimX - pl.x, -pl.z);
      const isThree = dist >= THREE_PT_R - 0.15;

      // Check closest defender contest!
      let contest = 0;
      for (const opp of getOpponents(pl)) {
        const d = Math.hypot(opp.x - pl.x, opp.z - pl.z);
        if (d < 3.4) {
          const blockFactor = opp.blocking || opp.y > 0.6 ? 1.55 : 0.72;
          contest = Math.max(contest, (1 - d / 3.4) * 0.32 * blockFactor);
        }
      }
      // Kareem's Skyhook & Kobe's Fadeaway ignore most contest!
      if (pl.legend.skyhookArc && !isThree) contest *= 0.28;
      if (pl.legend.id === 'kobe') contest *= 0.55;

      // Shot make probability (NBA Hangtime rewarding arcade balance!)
      const statBase = isThree ? pl.legend.stats.three : (pl.legend.stats.three * 0.45 + pl.legend.stats.dunk * 0.55);
      const rangePenalty = isThree ? Math.max(0, (dist - (THREE_PT_R + 2.2 + (pl.legend.threeRangeBonus || 0))) * 0.065) : 0;
      const clutch = timeLeft <= 30 ? (pl.legend.clutchBonus || 0) : 0;
      const greenWindow = 0.16 + (pl.legend.greenWindowBonus || 0);
      const timingErr = Math.abs(timingQuality - 0.76); // Peak apex sweet spot!
      const isGreen = timingErr <= greenWindow;
      const timingBonus = isGreen ? 0.28 : Math.max(-0.22, 0.14 - timingErr * 0.68);
      const fireBonus = pl.onFire ? 0.28 : 0;

      const makeProb = clamp(
        0.34 + (statBase / 10) * 0.34 + timingBonus + fireBonus + clutch - contest - rangePenalty,
        0.10,
        0.96
      );
      const willMake = Math.random() < makeProb;

      // Launch 3D parabolic arc straight toward rim!
      pl.hasBall = false;
      pl.shooting = false;
      pl.shotCharge = 0;
      ball.owner = null;
      ball.state = 'shot';
      ball.shooter = pl;
      ball.targetHoopSide = side;
      ball.isThree = isThree;
      ball.willMake = willMake;
      ball.shotGreen = isGreen;
      ball.onFire = pl.onFire;
      ball.isAlleyOop = false;

      const flightT = clamp(0.68 + dist * 0.036, 0.72, 1.38);
      const extraArc = pl.legend.skyhookArc ? 1.85 : (pl.legend.id === 'curry' && isThree ? 1.65 : 0);
      const missOffX = willMake ? 0 : (Math.random() < 0.5 ? -0.68 : 0.68);
      const missOffZ = willMake ? 0 : (Math.random() - 0.5) * 0.9;
      ball.x = pl.x + Math.sin(pl.yaw) * 0.45;
      ball.y = pl.y + 2.35 * (pl.legend.heightScale || 1.05);
      ball.z = pl.z + Math.cos(pl.yaw) * 0.45;
      const g = 24.0;
      ball.vx = (rimX + missOffX - ball.x) / flightT;
      ball.vz = (0 + missOffZ - ball.z) / flightT;
      ball.vy = ((RIM_Y + 0.35) - ball.y + 0.5 * g * flightT * flightT) / flightT + extraArc;

      if (isGreen && pl.team === 'blue') {
        pushBanner(
          isThree && pl.legend.id === 'curry' ? '🎯 CHEF CURRY LOGO 3!!' : pl.legend.skyhookArc && !isThree ? '🪝 KAREEM SKYHOOK!!' : '💚 PERFECT GREEN RELEASE!',
          isThree ? 'FROM DOWNTOWN!!' : 'SILKY TOUCH!',
          '#4ade80',
          1.15
        );
      }
      audio.playClick();
    }

    function attemptPassOrAlleyOop(passer, receiver) {
      if (!passer || !receiver || ball.owner !== passer) return;
      const rimX = targetHoopXFor(passer.team);
      const mateDistToRim = Math.hypot(rimX - receiver.x, receiver.z);
      const canAlleyOop = mateDistToRim <= 8.2 && Math.hypot(receiver.x - passer.x, receiver.z - passer.z) >= 3.2;

      passer.hasBall = false;
      passer.shooting = false;
      passer.shotCharge = 0;
      ball.owner = null;
      ball.passTarget = receiver;
      ball.lastPasser = passer;
      ball.lastPassTime = animT;
      ball.onFire = passer.onFire;
      ball.x = passer.x;
      ball.y = passer.y + 1.65;
      ball.z = passer.z;

      if (canAlleyOop) {
        // ⚡ SOARING ALLEY-OOP LOB ABOVE THE RIM!!
        ball.state = 'alleyoop';
        ball.isAlleyOop = true;
        const side = passer.team === 'blue' ? 1 : -1;
        const lobX = rimX - side * 1.1;
        const lobT = 0.56;
        const g = 22.0;
        ball.vx = (lobX - ball.x) / lobT;
        ball.vz = (0 - ball.z) / lobT;
        ball.vy = ((RIM_Y + 1.15) - ball.y + 0.5 * g * lobT * lobT) / lobT;
        receiver.x = clamp(receiver.x + (lobX - receiver.x) * 0.25, -COURT_HL + 1, COURT_HL - 1);
        startDunk(receiver, { isAlleyOop: true, withTurbo: true });
        if (passer.team === 'blue') {
          pushBanner('⚡ ALLEY-OOP LOB!!', `${passer.legend.shortName} ➔ ${receiver.legend.shortName}!!`, '#38bdf8', 1.35);
        }
        audio.playSpark();
      } else {
        // Crisp NBA Hangtime Laser Chest Pass!
        ball.state = 'pass';
        ball.isAlleyOop = false;
        const dist = Math.hypot(receiver.x - passer.x, receiver.z - passer.z);
        const spd = 23 + (passer.legend.stats.pass || 8) * 1.1 * (passer.legend.oopPassBonus || 1);
        const t = clamp(dist / spd, 0.14, 0.55);
        ball.vx = (receiver.x - ball.x) / t;
        ball.vz = (receiver.z - ball.z) / t;
        ball.vy = (1.55 - ball.y + 0.5 * 14 * t * t) / t;
        audio.playClick();
      }
    }

    function attemptStealOrShove(def, withTurbo = false) {
      if (def.stealCd > 0 || def.y > 0.2 || def.shovedT > 0) return;
      def.stealCd = 0.55;
      const carrier = ball.owner;
      if (!carrier || carrier.team === def.team) return;
      const d = Math.hypot(carrier.x - def.x, carrier.z - def.z);
      const reach = 2.45 * (def.legend.stealBonus || 1.0);
      if (d > reach) return;

      if (withTurbo && def.turbo >= 18) {
        // AUTHENTIC NBA HANGTIME ARCADE SHOVE!!
        def.turbo = Math.max(0, def.turbo - 22);
        const ang = Math.atan2(carrier.z - def.z, carrier.x - def.x);
        const force = 12.5 * (def.legend.shovePower || 1.0);
        carrier.vx = Math.cos(ang) * force;
        carrier.vz = Math.sin(ang) * force;
        carrier.shovedT = 0.52;
        carrier.pickupLockT = 0.72;
        carrier.hasBall = false;
        carrier.shooting = false;
        ball.owner = null;
        ball.state = 'loose';
        ball.vx = Math.cos(ang + 0.6) * 7.5;
        ball.vz = Math.sin(ang + 0.6) * 7.5;
        ball.vy = 5.2;
        synth.playBlockSwat();
        shakeT = 0.18; shakeMag = 0.22;
        if (def.team === 'blue') {
          def.steals += 1;
          pushBanner('💪 TURBO SHOVE!!', `${def.legend.shortName} cleared the lane!`, '#fb923c', 1.1);
        }
        return;
      }

      // Clean Swipe Steal!
      const stealChance = clamp(0.24 + (def.legend.stats.stl / 10) * 0.34 * (def.legend.stealBonus || 1) - (carrier.onFire ? 0.14 : 0), 0.15, 0.78);
      if (Math.random() < stealChance && !carrier.dunking) {
        carrier.pickupLockT = 0.55;
        def.steals += 1;
        giveBallTo(def);
        shotClock = 24.0;
        synth.playSqueak(0.10);
        audio.playSpark();
        if (def.team === 'blue') {
          pushBanner('⚡ PICKPOCKET STEAL!!', `${def.legend.shortName} snatches it clean!`, '#34d399', 1.25);
          hypeSession?.onGoodMove({ kind: 'good_move' });
        }
      }
    }

    function attemptBlockJump(def) {
      if (def.y > 0.15 || def.shovedT > 0) return;
      def.blocking = true;
      def.vy = 9.4 + (def.legend.stats.blk / 10) * 2.2 * (def.legend.blockBonus || 1.0);
      synth.playSqueak(0.06);
    }

    function scoreBucket(scorer, pts, { isDunk = false, isAlleyOop = false, isThree = false, shatter = false } = {}) {
      const isBlue = scorer.team === 'blue';
      if (isBlue) blueScore += pts;
      else redScore += pts;
      scorer.pts += pts;
      if (isDunk) scorer.dunks += 1;
      if (isThree) scorer.threes += 1;

      const hp = isBlue ? rightHoop : leftHoop;
      hp.netSwish = 1.0;
      if (isDunk) hp.rimFlex = 1.0;
      crowdHype = 1.0;
      spawnCameraFlashes(isDunk ? 10 : 5);

      // ON-FIRE & TEAM-FIRE TRACKING!
      // Extinguish opposing team's fire whenever you score!
      courtPlayers.forEach((p) => {
        if (p.team !== scorer.team) {
          p.streakMakes = 0;
          p.onFire = false;
        }
      });
      if (isBlue) redTeamFireStreak = 0;
      else blueTeamFireStreak = 0;

      scorer.streakMakes += 1;
      const wasAssisted = ball.lastPasser && ball.lastPasser.team === scorer.team && ball.lastPasser !== scorer && animT - ball.lastPassTime <= 3.8;
      if (wasAssisted || isAlleyOop) {
        if (isBlue) blueTeamFireStreak += 1;
        else redTeamFireStreak += 1;
      }

      let justCaughtFire = false;
      let justTeamFire = false;
      if (scorer.streakMakes >= 3 && !scorer.onFire) {
        scorer.onFire = true;
        justCaughtFire = true;
      }
      if ((isBlue ? blueTeamFireStreak : redTeamFireStreak) >= 3) {
        courtPlayers.filter((p) => p.team === scorer.team).forEach((p) => {
          if (!p.onFire) justTeamFire = true;
          p.onFire = true;
        });
      }
      leftHoop.onFire = courtPlayers.some((p) => p.team === 'red' && p.onFire);
      rightHoop.onFire = courtPlayers.some((p) => p.team === 'blue' && p.onFire);

      if (shatter) {
        shatterBackboard(isBlue ? 1 : -1);
        synth.playSlamDunk(true);
        pushBanner('💥 GLASS SHATTERED!!', `${scorer.legend.name.toUpperCase()} TORE THE RIM DOWN!!`, '#fde047', 2.2);
        screenAuraFlash('gold');
        screenPunch(6);
      } else if (isDunk) {
        synth.playSlamDunk(false);
        shakeT = 0.28; shakeMag = 0.34;
        pushBanner(
          isAlleyOop ? '⚡ ALLEY-OOP SLAM!!' : justCaughtFire ? '🔥 HE\'S ON FIRE!!' : '💥 BOOMSHAKALAKA!!',
          `${scorer.legend.shortName} · ${scorer.legend.signatureMove}! (+${pts})`,
          justCaughtFire ? '#fb923c' : '#fde047',
          1.75
        );
      } else {
        synth.playSwish(isThree);
        pushBanner(
          justTeamFire ? '⚡🔥 TEAM FIRE!!' : justCaughtFire ? '🔥 HE\'S ON FIRE!!' : isThree ? '🎯 FROM DOWNTOWN!! +3' : '🏀 SWISH!! +2',
          `${scorer.legend.shortName} drains it!`,
          isThree ? '#38bdf8' : '#86efac',
          1.5
        );
      }
      synth.playCrowdCheer();

      if (isBlue) {
        if (isDunk || isThree || justCaughtFire) {
          hypeSession?.onKill({ count: isAlleyOop || shatter ? 2 : 1, allowSingleFlirt: true });
          gamepad.rumble(shatter || isDunk ? 'big' : 'tap');
        } else {
          hypeSession?.onGoodMove({ kind: 'good_move' });
        }
      } else {
        hypeSession?.opponentReact(isDunk ? 'big_play' : 'hurt_player', { force: false });
      }

      if (overtime) {
        finishMatch(blueScore > redScore);
        return;
      }
      resetInbound(isBlue ? 'red' : 'blue');
    }

    // =========================================================================
    // SMART MMR AI DECISION ENGINE (Partner AI in Solo + Rival Legend Duo!)
    // =========================================================================
    function updateAiPlayer(pl, dt) {
      if (pl.dunking || pl.shovedT > 0) return;
      const rimX = targetHoopXFor(pl.team);
      const ownHoopX = -rimX;
      const mate = getTeammate(pl);
      const opps = getOpponents(pl);
      const isBlueAi = pl.team === 'blue';
      const skill = isBlueAi ? clamp(0.62 + aiProf.skill * 0.28, 0.55, 0.92) : clamp(0.32 + diff.enemySpeedMult * 0.32, 0.28, 0.92);

      let tx = pl.x;
      let tz = pl.z;
      let wantTurbo = false;

      if (ball.state === 'loose' || ball.state === 'tipoff') {
        tx = ball.x;
        tz = ball.z;
        wantTurbo = true;
      } else if (pl.hasBall) {
        // Offense with Ball!
        const distRim = Math.hypot(rimX - pl.x, pl.z);
        const dunkReach = 5.4 + (pl.legend.dunkRangeBonus || 0.8);
        const prefersThree = pl.legend.stats.three >= 8;

        // Check Alley-Oop to cutting teammate!
        const mateRimD = Math.hypot(rimX - mate.x, mate.z);
        if (mateRimD < 6.4 && distRim > 6.5 && Math.random() < (isBlueAi ? 0.045 : 0.025) * skill) {
          attemptPassOrAlleyOop(pl, mate);
          return;
        }

        // In Dunk Range -> SLAM IT!
        if (distRim <= dunkReach && pl.legend.stats.dunk >= 7 && Math.random() < 0.14 * skill) {
          startDunk(pl, { withTurbo: pl.turbo > 35 });
          return;
        }

        // Open 3-Pointer or Mid-Range Shot!
        const nearestDef = Math.min(...opps.map((o) => Math.hypot(o.x - pl.x, o.z - pl.z)));
        if (
          (prefersThree && distRim <= THREE_PT_R + 1.8 && distRim >= THREE_PT_R - 0.5 && nearestDef > 2.8 && Math.random() < 0.045 * skill) ||
          (distRim <= 7.8 && nearestDef > 2.4 && Math.random() < 0.04 * skill) ||
          shotClock <= 3.2
        ) {
          launchJumpShot(pl, 0.65 + skill * 0.18 + (Math.random() - 0.5) * 0.18);
          return;
        }

        // Drive smoothly toward scoring spot!
        tx = rimX - (pl.team === 'blue' ? 1 : -1) * (prefersThree ? 6.5 : 3.2);
        tz = Math.sin(animT * 1.4 + pl.slot * 2.5) * 4.2;
        wantTurbo = pl.turbo > 40 && Math.abs(rimX - pl.x) > 8;
      } else if (ball.owner && ball.owner.team === pl.team) {
        // Off-Ball Offense: Cut to rim for Alley-Oops OR space 3PT corner!
        const slash = pl.legend.stats.dunk >= 9;
        const side = pl.team === 'blue' ? 1 : -1;
        tx = rimX - side * (slash ? 4.0 : 8.2);
        tz = (ball.owner.z > 0 ? -4.8 : 4.8) + Math.sin(animT * 1.8) * 1.6;
        wantTurbo = slash && Math.abs(tx - pl.x) > 6;
      } else {
        // Defense! Guard nearest opponent / protect paint & contest shots!
        const myOpp = opps[pl.slot] || opps[0];
        const carrier = ball.owner || myOpp;
        const guardTarget = Math.hypot(carrier.x - pl.x, carrier.z - pl.z) < 7.0 ? carrier : myOpp;
        const side = pl.team === 'blue' ? -1 : 1;
        tx = guardTarget.x + (ownHoopX - guardTarget.x) * 0.22;
        tz = guardTarget.z * 0.85;
        wantTurbo = Math.hypot(tx - pl.x, tz - pl.z) > 4.5 && pl.turbo > 30;

        // Contest & Block shots/dunks!
        if ((ball.state === 'shot' || guardTarget.dunking) && Math.hypot(guardTarget.x - pl.x, guardTarget.z - pl.z) < 3.6) {
          if (Math.random() < 0.08 * skill) attemptBlockJump(pl);
        }
        // Steal swipe on ball-handler!
        if (ball.owner && ball.owner.team !== pl.team && Math.hypot(ball.owner.x - pl.x, ball.owner.z - pl.z) < 2.2) {
          if (Math.random() < 0.025 * skill) attemptStealOrShove(pl, pl.turbo > 55 && Math.random() < 0.35);
        }
        void side;
      }

      const dx = tx - pl.x;
      const dz = tz - pl.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.35) {
        const baseSpd = 8.4 + (pl.legend.stats.spd / 10) * 3.8;
        const tMult = wantTurbo && (pl.turbo > 5 || pl.onFire) ? 1.38 : 1.0;
        if (tMult > 1 && !pl.onFire) pl.turbo = Math.max(0, pl.turbo - dt * 24);
        const spd = baseSpd * tMult * (isBlueAi ? 0.98 : clamp(0.84 + diff.enemySpeedMult * 0.14, 0.80, 1.08));
        pl.vx = (dx / dist) * spd;
        pl.vz = (dz / dist) * spd;
        pl.yaw = Math.atan2(pl.vx, pl.vz);
      } else {
        pl.vx *= 0.78;
        pl.vz *= 0.78;
      }
    }

    // =========================================================================
    // MATCH FINISH
    // =========================================================================
    function finishMatch(won) {
      if (finished) return;
      finished = true;
      synth.playBuzzer();
      try { recordMatchStreakOutcome('arcade_nba_hangtime_2v2', won); } catch {}
      if (won) {
        burstGoldConfetti();
        screenAuraFlash('gold');
        audio.playSuccess();
        hypeSession?.onVictory();
      } else {
        audio.playWarning();
        hypeSession?.onDefeat();
      }
      const margin = blueScore - redScore;
      const pct = clamp(
        won
          ? Math.round(75 + Math.min(25, Math.max(4, margin * 2.2)))
          : Math.round(35 + Math.min(35, (blueScore / Math.max(1, redScore)) * 35)),
        20,
        100
      );
      const comboKey = `${blue1Leg.id}+${blue2Leg.id}`;
      const comboLabel = `#${blue1Leg.number} ${blue1Leg.shortName} & #${blue2Leg.number} ${blue2Leg.shortName}`;
      setTimeout(() => {
        onComplete({
          kind: 'arcade_nba_hangtime_2v2',
          mmrTaskId: 'arcade_nba_hangtime_2v2',
          won,
          score: pct,
          pct,
          grade: gradeFromScore(pct),
          scoreMargin: margin,
          teamScore: blueScore,
          enemyScore: redScore,
          opponentMmr: matchup?.enemyMmr || null,
          comboKey,
          comboLabel,
          streakRecorded: true,
          outcomeSummary: won
            ? `🏀🔥 ${comboLabel} WON NBA Hangtime 2v2 ${blueScore}–${redScore}! (${courtPlayers[0].pts} pts · ${courtPlayers[1].pts} pts)`
            : `🏀 ${red1Leg.shortName} & ${red2Leg.shortName} took NBA Hangtime ${redScore}–${blueScore} — run it back!`
        });
      }, 2100);
    }

    // =========================================================================
    // MAIN 60FPS PHYSICS + WEBGL 3D + 2D BROADCAST HUD LOOP!
    // =========================================================================
    let lastTs = performance.now();

    function frame(ts) {
      if (!glCanvas || !glCanvas.isConnected) {
        cleanupNbaHangtime3d();
        return;
      }
      const dt = safeFrameDt(ts, lastTs);
      lastTs = ts;
      animT += dt;

      if (!paused && !finished) {
        // 1. Match Clock & Shot Clock
        if (!overtime && ball.state !== 'inbound' && ball.state !== 'tipoff') {
          timeLeft -= dt;
          shotClock -= dt;
          if (timeLeft <= 15 && !lowTimeAlerted) {
            lowTimeAlerted = true;
            hypeSession?.tactical('match_low_time', { cooldownMs: 25000 });
          }
          if (shotClock <= 0) {
            synth.playBuzzer();
            pushBanner('🚨 SHOT CLOCK VIOLATION!', 'Turnover!', '#fb7185', 1.3);
            resetInbound(ball.owner?.team === 'blue' ? 'red' : 'blue');
          }
          if (timeLeft <= 0) {
            timeLeft = 0;
            if (blueScore === redScore) {
              overtime = true;
              synth.playBuzzer();
              pushBanner('⚡ OVERTIME — SUDDEN DEATH!!', 'NEXT BUCKET WINS THE GAME!!', '#fde047', 2.4);
            } else {
              finishMatch(blueScore > redScore);
            }
          }
        }

        // 2. Inbound Pause
        if (ball.state === 'inbound') {
          inboundTimer -= dt;
          if (inboundTimer <= 0) {
            const targetPl = inboundTeam === 'blue' ? courtPlayers[0] : courtPlayers[2];
            giveBallTo(targetPl);
          }
        }

        // 3. Human Controls (Dual Controllers = P1 + P2 simultaneously; Solo = Active Blue Player!)
        const twoNow = isTwoPads();
        const humanSlots = twoNow ? [0, 1] : [soloControlSlot];

        humanSlots.forEach((slot) => {
          const pl = courtPlayers[slot];
          const inp = readHumanInput(twoNow ? slot : 0);

          if (inp.camJustDown) {
            camMode = (camMode + 1) % 2;
            pushBanner(camMode === 0 ? '📺 HANGTIME BROADCAST CAM' : '🎥 PRO ZOOM CAM', '', '#7dd3fc', 1.0);
          }
          if (!twoNow && inp.swJustDown) {
            const mate = getTeammate(pl);
            if (ball.owner === mate) attemptPassOrAlleyOop(mate, pl);
            else soloControlSlot = soloControlSlot === 0 ? 1 : 0;
          }

          if (pl.dunking || pl.shovedT > 0 || ball.state === 'inbound') return;

          // Movement + Turbo!
          const useTurbo = inp.turbo && (pl.turbo > 2 || pl.onFire);
          const baseSpd = 9.0 + (pl.legend.stats.spd / 10) * 4.2;
          const spd = baseSpd * (useTurbo ? 1.44 : 1.0) * (pl.shooting ? 0.35 : 1.0);
          if (Math.hypot(inp.mx, inp.mz) > 0.08) {
            pl.vx = inp.mx * spd;
            pl.vz = inp.mz * spd;
            pl.yaw = Math.atan2(pl.vx, pl.vz);
            if (useTurbo && !pl.onFire) pl.turbo = Math.max(0, pl.turbo - dt * 28);
          } else {
            pl.vx *= 0.72;
            pl.vz *= 0.72;
          }

          // Offense Actions (Holding Ball!)
          if (pl.hasBall) {
            if (inp.passJustDown) {
              attemptPassOrAlleyOop(pl, getTeammate(pl));
              return;
            }
            if (inp.shootJustDown) {
              const rimX = targetHoopXFor(pl.team);
              const distRim = Math.hypot(rimX - pl.x, pl.z);
              const dunkRange = 5.4 + (pl.legend.dunkRangeBonus || 0.8) + (useTurbo || pl.onFire ? 1.85 : 0);
              if (distRim <= dunkRange && pl.legend.stats.dunk >= 6) {
                startDunk(pl, { withTurbo: useTurbo || pl.onFire });
                return;
              }
              // Start Jump Shot + Shot Meter!
              pl.shooting = true;
              pl.shotCharge = 0;
              pl.vy = 8.4;
              pl.yaw = Math.atan2(rimX - pl.x, -pl.z);
            }
            if (pl.shooting) {
              pl.shotCharge = Math.min(1.0, pl.shotCharge + dt * 1.45);
              if (inp.shootJustUp || pl.shotCharge >= 0.98) {
                launchJumpShot(pl, pl.shotCharge);
              }
            }
          } else {
            // Off-Ball / Defense Actions!
            if (inp.blockJustDown || (inp.shootJustDown && (!ball.owner || ball.owner.team !== pl.team))) {
              attemptBlockJump(pl);
            }
            if (inp.passJustDown) {
              const mate = getTeammate(pl);
              if (ball.owner === mate && !twoNow) {
                // Call for Pass or Alley-Oop from AI Partner!
                attemptPassOrAlleyOop(mate, pl);
              } else {
                attemptStealOrShove(pl, useTurbo);
              }
            }
          }
        });

        // 4. AI Players (Blue 2 in Solo + Both Red Rivals!)
        courtPlayers.forEach((pl) => {
          const isHuman = pl.team === 'blue' && (twoNow || pl.slot === soloControlSlot);
          if (!isHuman && ball.state !== 'inbound') {
            updateAiPlayer(pl, dt);
          }
        });

        // 5. Integrate All 4 Players (Gravity, Dunk Arcs, Turbo Regen, Bounds!)
        courtPlayers.forEach((pl) => {
          if (pl.stealCd > 0) pl.stealCd = Math.max(0, pl.stealCd - dt);
          if (pl.pickupLockT > 0) pl.pickupLockT = Math.max(0, pl.pickupLockT - dt);
          if (pl.shovedT > 0) {
            pl.shovedT = Math.max(0, pl.shovedT - dt);
            pl.vx *= 0.92;
            pl.vz *= 0.92;
          }
          // Turbo Regen (instant full while ON FIRE!)
          if (pl.onFire) pl.turbo = 100;
          else if (!pl.dunking) pl.turbo = Math.min(100, pl.turbo + dt * 15);

          if (pl.dunking) {
            pl.dunkProgress += dt * 1.65;
            const t = clamp(pl.dunkProgress, 0, 1);
            pl.x = pl.dunkStartX + (pl.dunkTargetX - pl.dunkStartX) * t;
            pl.z = pl.dunkStartZ * (1 - t);
            pl.y = Math.sin(t * Math.PI) * pl.dunkPeakY;
            if (pl.hasBall) {
              ball.x = pl.x + Math.sin(pl.yaw) * 0.45;
              ball.y = pl.y + 2.35 * (pl.legend.heightScale || 1.05);
              ball.z = pl.z + Math.cos(pl.yaw) * 0.45;
            }
            // Check Defender Monster Block mid-dunk!
            if (t > 0.35 && t < 0.85 && pl.hasBall) {
              for (const opp of getOpponents(pl)) {
                if (opp.blocking && opp.y > 1.4 && Math.hypot(opp.x - pl.x, opp.z - pl.z) < 2.2) {
                  const blkChance = clamp(0.18 + (opp.legend.stats.blk / 10) * 0.28 * (opp.legend.blockBonus || 1) - (pl.onFire ? 0.16 : 0), 0.1, 0.55);
                  if (Math.random() < blkChance) {
                    pl.dunking = false;
                    pl.hasBall = false;
                    pl.pickupLockT = 0.85;
                    ball.owner = null;
                    ball.state = 'loose';
                    ball.vx = (opp.team === 'blue' ? 1 : -1) * 10;
                    ball.vy = 6.5;
                    ball.vz = (Math.random() - 0.5) * 9;
                    opp.blocks += 1;
                    synth.playBlockSwat();
                    shakeT = 0.25; shakeMag = 0.32;
                    pushBanner('🧱 DUNK REJECTED!!', `${opp.legend.shortName} STUFFED ${pl.legend.shortName} AT THE RIM!!`, '#38bdf8', 1.65);
                    if (opp.team === 'blue') hypeSession?.onKill({ count: 1, allowSingleFlirt: true });
                    break;
                  }
                }
              }
            }
            if (pl.dunkProgress >= 1.0) {
              pl.dunking = false;
              pl.y = 0;
              pl.vy = 0;
              if (pl.hasBall) {
                pl.hasBall = false;
                const willShatter = Boolean(
                  (pl.legend.canShatterGlass && pl.dunkTurbo) ||
                  (pl.onFire && pl.dunkTurbo && Math.random() < 0.45)
                );
                ball.x = targetHoopXFor(pl.team);
                ball.y = RIM_Y - 0.5;
                ball.z = 0;
                scoreBucket(pl, 2, { isDunk: true, isAlleyOop: pl.alleyOopCatch, shatter: willShatter });
              }
            }
            return;
          }

          // Standard Court Kinematics + Vertical Jump Gravity!
          pl.x = clamp(pl.x + pl.vx * dt, -COURT_HL + 0.9, COURT_HL - 0.9);
          pl.z = clamp(pl.z + pl.vz * dt, -COURT_HW + 0.9, COURT_HW - 0.9);
          const spd = Math.hypot(pl.vx, pl.vz);
          if (spd > 0.6 && pl.y <= 0.05) {
            pl.runPhase += dt * (4.5 + spd * 0.82);
          }
          if (pl.y > 0 || pl.vy !== 0) {
            pl.y += pl.vy * dt;
            pl.vy -= 26.0 * dt;
            if (pl.y <= 0) {
              pl.y = 0;
              pl.vy = 0;
              pl.blocking = false;
              if (pl.shooting && pl.hasBall) {
                launchJumpShot(pl, pl.shotCharge);
              }
            }
          }
        });

        // 6. Basketball 3D Physics (Held Dribble, Shot Arc, Alley-Oop, Pass, Tip-Off, Loose!)
        if (ball.state === 'held' && ball.owner) {
          const o = ball.owner;
          if (!o.dunking) {
            ball.dribbleClock += dt * (o.shooting ? 0 : 9.2);
            const dribBounce = o.shooting || o.y > 0.2 ? 2.15 * (o.legend.heightScale || 1) : 0.35 + Math.abs(Math.sin(ball.dribbleClock)) * 0.95;
            if (!o.shooting && o.y <= 0.1 && Math.sin(ball.dribbleClock) < -0.96) {
              synth.playDribble(0.08);
            }
            const fwdX = Math.sin(o.yaw);
            const fwdZ = Math.cos(o.yaw);
            const rightX = fwdZ;
            const rightZ = -fwdX;
            ball.x = o.x + fwdX * 0.55 + rightX * 0.36;
            ball.y = o.y + dribBounce;
            ball.z = o.z + fwdZ * 0.55 + rightZ * 0.36;
            ball.spinX += dt * 6;
            ball.onFire = o.onFire;
          }
        } else if (ball.state === 'shot' || ball.state === 'pass' || ball.state === 'alleyoop' || ball.state === 'loose' || ball.state === 'tipoff') {
          const grav = ball.state === 'pass' ? 14.0 : ball.state === 'alleyoop' ? 22.0 : 24.0;
          ball.x += ball.vx * dt;
          ball.y += ball.vy * dt;
          ball.z += ball.vz * dt;
          ball.vy -= grav * dt;
          ball.spinX += dt * 11;
          ball.spinY += dt * 7;

          // Alley-Oop Catch Mid-Air!
          if (ball.state === 'alleyoop' && ball.passTarget) {
            const rec = ball.passTarget;
            if (rec.dunking && rec.dunkProgress >= 0.48) {
              giveBallTo(rec);
              ball.isAlleyOop = true;
            }
          }

          // Pass Reception (or Steal Interception!)
          if (ball.state === 'pass' && ball.passTarget) {
            const rec = ball.passTarget;
            if (Math.hypot(rec.x - ball.x, rec.z - ball.z) < 1.55) {
              giveBallTo(rec);
            }
          }

          // Mid-Air Shot Block Check!
          if (ball.state === 'shot' && ball.vy > -4.0 && ball.shooter) {
            for (const opp of getOpponents(ball.shooter)) {
              if (opp.blocking && opp.y > 0.7 && Math.hypot(opp.x - ball.x, opp.z - ball.z) < 1.7 && Math.abs((opp.y + 2.2) - ball.y) < 1.6) {
                ball.state = 'loose';
                ball.vx = -ball.vx * 0.65 + (Math.random() - 0.5) * 5;
                ball.vy = 5.5;
                ball.vz = (Math.random() - 0.5) * 8;
                opp.blocks += 1;
                synth.playBlockSwat();
                pushBanner('🧱 SHOT REJECTED!!', `${opp.legend.shortName} SWATTED IT AWAY!!`, '#38bdf8', 1.45);
                if (opp.team === 'blue') hypeSession?.onKill({ count: 1, allowSingleFlirt: true });
                break;
              }
            }
          }

          // Rim Arrival Check for Shots!
          if (ball.state === 'shot') {
            const rimX = ball.targetHoopSide * HOOP_X;
            const dRim = Math.hypot(ball.x - rimX, ball.z);
            if (dRim < 1.05 && Math.abs(ball.y - RIM_Y) < 0.85 && ball.vy < 0) {
              if (ball.willMake) {
                scoreBucket(ball.shooter, ball.isThree ? 3 : 2, { isThree: ball.isThree });
              } else {
                // Realistic Rim Clank + Live Rebound Battle!
                synth.playRimClank();
                const hp = ball.targetHoopSide > 0 ? rightHoop : leftHoop;
                hp.rimFlex = 0.5;
                ball.state = 'loose';
                ball.vx = -ball.targetHoopSide * (4.0 + Math.random() * 4.5);
                ball.vy = 5.8 + Math.random() * 2.5;
                ball.vz = (Math.random() - 0.5) * 7.0;
              }
            }
          }

          // Floor Bounce & Court Boundary Clamp
          if (ball.y <= 0.56) {
            ball.y = 0.56;
            if (Math.abs(ball.vy) > 1.8) {
              ball.vy = -ball.vy * 0.66;
              ball.vx *= 0.86;
              ball.vz *= 0.86;
              synth.playDribble(0.12);
              if (ball.state === 'shot' || ball.state === 'pass' || ball.state === 'alleyoop') {
                ball.state = 'loose';
              }
            } else {
              ball.vy = 0;
              ball.vx *= 0.90;
              ball.vz *= 0.90;
              if (ball.state !== 'loose' && ball.state !== 'tipoff') ball.state = 'loose';
            }
          }
          if (Math.abs(ball.x) > COURT_HL - 0.8) { ball.x = Math.sign(ball.x) * (COURT_HL - 0.8); ball.vx *= -0.7; }
          if (Math.abs(ball.z) > COURT_HW - 0.8) { ball.z = Math.sign(ball.z) * (COURT_HW - 0.8); ball.vz *= -0.7; }

          // Loose Ball / Rebound / Tip-Off Pickup!
          if (ball.state === 'loose' || ball.state === 'tipoff') {
            for (const pl of courtPlayers) {
              if (pl.pickupLockT > 0) continue;
              const reachY = pl.y + 2.35 * (pl.legend.heightScale || 1);
              if (Math.hypot(pl.x - ball.x, pl.z - ball.z) < 1.65 && ball.y <= reachY + 0.7) {
                const wasTip = ball.state === 'tipoff';
                giveBallTo(pl);
                shotClock = 24.0;
                if (wasTip) {
                  pushBanner('🏀 TIP-OFF WON!!', `${pl.legend.shortName} takes first possession!`, pl.team === 'blue' ? '#38bdf8' : '#fb7185', 1.25);
                }
                break;
              }
            }
          }
        }

        // Update Ball Fire / Trail!
        if (ball.onFire || ball.isAlleyOop || ball.state === 'shot') {
          ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
          if (ball.trail.length > 9) ball.trail.shift();
        } else if (ball.trail.length) {
          ball.trail.shift();
        }

        // Decay Hoop Flex, Net Swish, Shards, Flashbulbs, Hype & Banners!
        [leftHoop, rightHoop].forEach((hp) => {
          if (hp.rimFlex > 0) hp.rimFlex = Math.max(0, hp.rimFlex - dt * 2.8);
          if (hp.netSwish > 0) hp.netSwish = Math.max(0, hp.netSwish - dt * 1.9);
          if (hp.shattered > 0) hp.shattered = Math.max(0, hp.shattered - dt);
        });
        crowdHype = Math.max(0.18, crowdHype - dt * 0.25);
        camZoom = Math.max(0, camZoom - dt * 1.1);
        if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);

        glassShards = glassShards.filter((s) => {
          s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
          s.vy -= 20 * dt;
          if (s.y < 0.08) { s.y = 0.08; s.vy *= -0.35; s.vx *= 0.72; s.vz *= 0.72; }
          s.rx += s.vr * dt; s.ry += s.vr * 0.7 * dt;
          s.life -= dt;
          return s.life > 0;
        });
        flashBulbs = flashBulbs.filter((f) => { f.life -= dt; return f.life > 0; });
        banners = banners.filter((b) => { b.life -= dt; return b.life > 0; });
      }

      // =========================================================================
      // 7. RENDER 3D WEBGL SCENE (BROADCAST CAMERA!)
      // =========================================================================
      syncCanvasSizes();
      const focusX = clamp(ball.x * 0.72, -13.0, 13.0);
      camX += (focusX - camX) * Math.min(1, dt * 5.6);
      const sx = shakeT > 0 ? (Math.random() - 0.5) * shakeMag : 0;
      const sy = shakeT > 0 ? (Math.random() - 0.5) * shakeMag : 0;

      // Dramatic NBA Broadcast Courtside Camera — puts heroic 3D Legends & glossy maple front and center!
      const eye = camMode === 0
        ? [camX + sx, 9.6 - camZoom * 1.9 + sy, 18.2 - camZoom * 3.8]
        : [camX * 0.88 + sx, 7.2 - camZoom * 1.4 + sy, 14.2 - camZoom * 2.6];
      const target = [camX * 0.95, 2.5 + camZoom * 0.9, -1.0];

      glEngine.beginFrame(eye, target, {
        fovDeg: camMode === 0 ? 44 : 48,
        near: 0.4,
        far: 180,
        clearRgb: [0.03, 0.025, 0.07]
      });
      drawNbaArena3D(glEngine, { tSec: animT, crowdHype, shotClock, leftHoop, rightHoop, glassShards, flashBulbs });
      courtPlayers.forEach((pl) => drawNbaLegend3D(glEngine, pl, animT));
      drawBasketball3D(glEngine, ball, animT);
      glEngine.endFrame();

      // =========================================================================
      // 8. RENDER 2D BROADCAST HUD, PLAYER LABELS, SHOT TIMING METER & CALLOUTS!
      // =========================================================================
      const HW = hudCanvas.width;
      const HH = hudCanvas.height;
      hudCtx.clearRect(0, 0, HW, HH);

      // Project Floating Nameplates, Turbo Bars & Shot Timing Meter onto each 3D Player!
      const twoNowHud = isTwoPads();
      courtPlayers.forEach((pl) => {
        const feet = glEngine.project(pl.x, pl.y + 0.1, pl.z);
        const head = glEngine.project(pl.x, pl.y + 3.42 * (pl.legend.heightScale || 1.05), pl.z);
        if (head) {
          const isCtrl = pl.team === 'blue' && (twoNowHud || pl.slot === soloControlSlot);
          const tagCol = pl.onFire ? '#fb923c' : pl.team === 'blue' ? (pl.slot === 0 ? '#38bdf8' : '#34d399') : '#fb7185';
          const lbl = `#${pl.legend.number} ${pl.legend.shortName}${pl.onFire ? ' 🔥' : ''}${isCtrl ? (pl.slot === 0 ? ' · P1' : ' · P2') : ''}`;
          hudCtx.save();
          hudCtx.font = '900 12px "Plus Jakarta Sans", sans-serif';
          const tw = hudCtx.measureText(lbl).width + 16;
          hudCtx.fillStyle = 'rgba(10, 6, 22, 0.78)';
          hudCtx.strokeStyle = tagCol;
          hudCtx.lineWidth = isCtrl || pl.onFire ? 2 : 1.2;
          hudCtx.beginPath();
          hudCtx.roundRect(head.x - tw / 2, head.y - 26, tw, 20, 10);
          hudCtx.fill();
          hudCtx.stroke();
          hudCtx.fillStyle = pl.onFire ? '#fef08a' : '#ffffff';
          hudCtx.textAlign = 'center';
          hudCtx.textBaseline = 'middle';
          hudCtx.fillText(lbl, head.x, head.y - 16);

          // Alley-Oop Indicator above cutting Blue Teammate!
          if (pl.team === 'blue' && ball.owner && ball.owner.team === 'blue' && ball.owner !== pl) {
            const dRim = Math.hypot(HOOP_X - pl.x, pl.z);
            if (dRim <= 8.2) {
              hudCtx.fillStyle = '#38bdf8';
              hudCtx.font = '900 11px "Plus Jakarta Sans", sans-serif';
              hudCtx.fillText('⚡ [B/E] ALLEY-OOP!', head.x, head.y - 38);
            }
          }
          hudCtx.restore();
        }

        // Crisp Turbo Bar under Controlled Players!
        if (feet && pl.team === 'blue' && (twoNowHud || pl.slot === soloControlSlot)) {
          hudCtx.save();
          const bw = 54;
          const bh = 6;
          const bx = feet.x - bw / 2;
          const by = feet.y + 12;
          hudCtx.fillStyle = 'rgba(0,0,0,0.65)';
          hudCtx.beginPath();
          hudCtx.roundRect(bx, by, bw, bh, 3);
          hudCtx.fill();
          hudCtx.fillStyle = pl.onFire ? '#fb923c' : pl.turbo > 35 ? '#facc15' : '#fb7185';
          hudCtx.beginPath();
          hudCtx.roundRect(bx, by, bw * (pl.turbo / 100), bh, 3);
          hudCtx.fill();
          hudCtx.restore();
        }

        // Curved NBA Shot Timing Meter right beside shooting Blue player!
        if (head && pl.shooting && pl.team === 'blue') {
          hudCtx.save();
          const mx = head.x + 42;
          const my = head.y + 20;
          const mh = 76;
          hudCtx.fillStyle = 'rgba(10, 6, 24, 0.85)';
          hudCtx.strokeStyle = '#ffffff';
          hudCtx.lineWidth = 2;
          hudCtx.beginPath();
          hudCtx.roundRect(mx, my - mh / 2, 14, mh, 7);
          hudCtx.fill();
          hudCtx.stroke();

          // Green Release Zone (around 76%)!
          const gCenter = my + mh / 2 - mh * 0.76;
          const gH = mh * (0.28 + (pl.legend.greenWindowBonus || 0) * 1.4);
          hudCtx.fillStyle = '#22c55e';
          hudCtx.fillRect(mx + 2, gCenter - gH / 2, 10, gH);

          // Live Sweeping Fill Marker!
          const curY = my + mh / 2 - mh * pl.shotCharge;
          hudCtx.fillStyle = '#fef08a';
          hudCtx.fillRect(mx - 3, curY - 3, 20, 6);
          hudCtx.restore();
        }
      });

      // Top NBA Broadcast TV Scorebug!
      hudCtx.save();
      const sbW = 540;
      const sbH = 56;
      const sbX = (HW - sbW) / 2;
      const sbY = 14;
      const sbGrad = hudCtx.createLinearGradient(sbX, sbY, sbX + sbW, sbY);
      sbGrad.addColorStop(0, 'rgba(20, 42, 92, 0.94)');
      sbGrad.addColorStop(0.5, 'rgba(16, 10, 32, 0.96)');
      sbGrad.addColorStop(1, 'rgba(104, 16, 36, 0.94)');
      hudCtx.fillStyle = sbGrad;
      hudCtx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      hudCtx.lineWidth = 2.4;
      hudCtx.beginPath();
      hudCtx.roundRect(sbX, sbY, sbW, sbH, 14);
      hudCtx.fill();
      hudCtx.stroke();

      // Blue Team Side
      const blueFire = courtPlayers[0].onFire || courtPlayers[1].onFire;
      hudCtx.fillStyle = '#7dd3fc';
      hudCtx.font = '900 12px "Plus Jakarta Sans", sans-serif';
      hudCtx.textAlign = 'left';
      hudCtx.textBaseline = 'middle';
      hudCtx.fillText(`💙 ${blue1Leg.shortName} & ${blue2Leg.shortName}${blueFire ? ' 🔥' : ''}`, sbX + 14, sbY + 18);
      hudCtx.fillStyle = '#ffffff';
      hudCtx.font = '900 28px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`${blueScore}`, sbX + 14, sbY + 41);

      // Red Team Side
      const redFire = courtPlayers[2].onFire || courtPlayers[3].onFire;
      hudCtx.fillStyle = '#fda4af';
      hudCtx.font = '900 12px "Plus Jakarta Sans", sans-serif';
      hudCtx.textAlign = 'right';
      hudCtx.fillText(`${redFire ? '🔥 ' : ''}${red1Leg.shortName} & ${red2Leg.shortName} 😈`, sbX + sbW - 14, sbY + 18);
      hudCtx.fillStyle = '#ffffff';
      hudCtx.font = '900 28px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`${redScore}`, sbX + sbW - 14, sbY + 41);

      // Center Clock + 24s Shot Clock!
      const mins = Math.floor(Math.max(0, timeLeft) / 60);
      const secs = Math.floor(Math.max(0, timeLeft) % 60);
      hudCtx.textAlign = 'center';
      hudCtx.fillStyle = overtime || timeLeft <= 15 ? '#fda4af' : '#fef08a';
      hudCtx.font = '900 22px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(overtime ? '⚡ OVERTIME' : `${mins}:${String(secs).padStart(2, '0')}`, HW / 2, sbY + 22);
      hudCtx.fillStyle = shotClock <= 5 ? '#fb7185' : '#cbd5e1';
      hudCtx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`SHOT CLOCK: ${Math.ceil(Math.max(0, shotClock))}s`, HW / 2, sbY + 44);
      hudCtx.restore();

      // Explosive Arcade Callout Banners!
      banners.forEach((bn, idx) => {
        const a = clamp(bn.life / Math.min(0.45, bn.maxLife), 0, 1);
        const by = 112 + idx * 66;
        hudCtx.save();
        hudCtx.globalAlpha = a;
        hudCtx.textAlign = 'center';
        hudCtx.textBaseline = 'middle';
        hudCtx.font = '900 32px "Plus Jakarta Sans", sans-serif';
        hudCtx.lineWidth = 6;
        hudCtx.strokeStyle = 'rgba(8, 4, 18, 0.92)';
        hudCtx.strokeText(bn.title, HW / 2, by);
        hudCtx.fillStyle = bn.color;
        hudCtx.fillText(bn.title, HW / 2, by);
        if (bn.sub) {
          hudCtx.font = '800 15px "Plus Jakarta Sans", sans-serif';
          hudCtx.lineWidth = 4;
          hudCtx.strokeText(bn.sub, HW / 2, by + 26);
          hudCtx.fillStyle = '#ffffff';
          hudCtx.fillText(bn.sub, HW / 2, by + 26);
        }
        hudCtx.restore();
      });

      if (paused && !finished) {
        hudCtx.fillStyle = 'rgba(8, 4, 18, 0.72)';
        hudCtx.fillRect(0, 0, HW, HH);
        hudCtx.fillStyle = '#fef08a';
        hudCtx.font = '900 44px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'center';
        hudCtx.fillText('⏸️ HANGTIME PAUSED', HW / 2, HH / 2 - 12);
        hudCtx.fillStyle = '#e2e8f0';
        hudCtx.font = '700 18px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText('Press [Start] or [P] to resume!', HW / 2, HH / 2 + 30);
      }

      if (finished) {
        const won = blueScore >= redScore;
        hudCtx.fillStyle = 'rgba(8, 4, 18, 0.78)';
        hudCtx.fillRect(0, 0, HW, HH);
        hudCtx.fillStyle = won ? '#4ade80' : '#fb7185';
        hudCtx.font = '900 48px "Plus Jakarta Sans", sans-serif';
        hudCtx.textAlign = 'center';
        hudCtx.fillText(won ? `🏆 VICTORY ${blueScore}–${redScore}!!` : `😈 FINAL ${redScore}–${blueScore}`, HW / 2, HH / 2 - 22);
        hudCtx.fillStyle = '#fef08a';
        hudCtx.font = '800 20px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(
          `#${blue1Leg.number} ${blue1Leg.shortName}: ${courtPlayers[0].pts} PTS · #${blue2Leg.number} ${blue2Leg.shortName}: ${courtPlayers[1].pts} PTS`,
          HW / 2,
          HH / 2 + 28
        );
      }

      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);

    unbindToolbar = bindMgQolToolbar(container, {
      gameId: 'arcade_nba_hangtime_2v2',
      gameTitle: 'NBA Hangtime 3D Legends 2v2',
      onPauseToggle: () => { paused = !paused; return paused; },
      onRestart: () => startLiveMatch(),
      onBackToLobby: () => renderLobby()
    });
  }

  if (opts.autoStart || opts.requeue || opts.isRequeue) {
    startLiveMatch();
  } else {
    renderLobby();
  }
}
