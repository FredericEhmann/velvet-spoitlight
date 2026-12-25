// Velvet & Spotlight — ⚙️ Universal Minigame Quality-of-Life & Assist Engine
// Shared across Karaoke, Romance, Casting, Showtime, 12-Kink Playground & Story Co-Op Arcade!
// Features:
//   • ⏸ Universal Pause [P] with frosted overlay
//   • ↺ Instant Quick-Restart [R]
//   • 🚦 3-2-1 Ready Countdown (never ambushed on frame 1!)
//   • 🐢 Comfort Speed Preset (0.78× Relaxed / 1.0× Normal / 1.15× Brisk)
//   • 🎯 Visual Guides (Timing Offset Meter, Tennis Landing Marker, Auto-Idle Gem Hint, Sweet-Spot Glow)
//   • 🥁 Optional Audio Beat Metronome
//   • 👁️ High-Contrast Colorblind Shape Symbols (● ◆ ▲ ■ ★ ✦)
//   • 🧘 Calm Camera (Reduced Screen Shake)
//   • 🎯 Practice Mode (Warm-Up with Zero Stakes / Zero MMR Loss)

import { audio } from './audio.js';
import { voice } from './voice.js';
import { zimmerOrchestra } from './zimmerOrchestra.js';
import { gamepad } from './gamepad.js';
import { enterFullscreen, syncFullscreenButtons, toggleFullscreen } from './fullscreen.js';
import {
  applyGameOrientation,
  cycleOrientationOverride,
  getOptimalOrientationForGame,
  getOrientationButtonLabel,
  releaseGameOrientation
} from './screenOrientation.js';
import {
  DIRECT_TAP_PHONE_GAMES,
  getPhoneArcPresetForGame,
  isPhoneOrTouchGameplay,
  mountMlbbTouchHud
} from './mobileTouchHud.js';
import { pickRandomCuteQuip } from '../data/popCultureBanter.js';
import { triggerAaaShowtimeCurtain } from '../ui/juice.js';
import {
  PHONE_TOUCH_SLOTS,
  detectActiveControlDevice,
  eventToBindablePcToken,
  formatBindingToken,
  getActiveControlGame,
  getBindingForAction,
  getControlSchemeForGame,
  getTouchPrefs,
  resetBindingsForGame,
  setActiveControlGame,
  setBindingForAction,
  updateTouchPrefs
} from './controlBindings.js';
import {
  getOnlineCoopContext,
  renderOnlineCoopTeamBarHtml,
  sendOnlineCoopPulse,
  startOrJoinOnlineCoopMg,
  stopOnlineCoopMgSession
} from './onlineCoopMinigame.js';
import { getActiveAiCompanion, getActivePartyContext, getRolledRandomAiAlly, isRandomAiAllyMode, onAiCompanionChange } from './partyManager.js';
import { getActiveMatchMmrBanner, renderTeamMmrMatchupHtml } from './teamArenaMmr.js';
import {
  getXboxSplitscreenBadgeText,
  isXboxSplitscreenActive,
  onXboxSplitscreenChange,
  toggleXboxSplitscreen
} from './xboxSplitscreen.js';

const ASSISTS_KEY = 'velvet_mg_assists_v1';

export const DEFAULT_MG_ASSISTS = {
  autoFullscreen: true,
  countdown321: true,
  speedPreset: 'normal', // 'relaxed' (0.78) | 'normal' (1.0) | 'brisk' (1.15)
  visualGuides: true,
  metronome: false,
  colorblindSymbols: false,
  reducedShake: false,
  practiceMode: false
};

export const SPEED_PRESET_MAP = {
  relaxed: { label: '🐢 Relaxed (0.78×)', speedMult: 0.78, winMult: 1.18 },
  normal: { label: '▶ Normal (1.0×)', speedMult: 1.0, winMult: 1.0 },
  brisk: { label: '⚡ Brisk (1.15×)', speedMult: 1.15, winMult: 0.94 }
};

let cachedAssists = null;

export function getMinigameAssists() {
  if (cachedAssists) return { ...cachedAssists };
  try {
    const raw = localStorage.getItem(ASSISTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        cachedAssists = { ...DEFAULT_MG_ASSISTS, ...parsed };
        return { ...cachedAssists };
      }
    }
  } catch {}
  cachedAssists = { ...DEFAULT_MG_ASSISTS };
  return { ...cachedAssists };
}

export function updateMinigameAssists(patch = {}) {
  const cur = getMinigameAssists();
  cachedAssists = { ...cur, ...patch };
  try {
    localStorage.setItem(ASSISTS_KEY, JSON.stringify(cachedAssists));
  } catch {}
  return { ...cachedAssists };
}

export function getAssistSpeedMult() {
  const a = getMinigameAssists();
  return (SPEED_PRESET_MAP[a.speedPreset] || SPEED_PRESET_MAP.normal).speedMult;
}

export function getAssistWindowMult() {
  const a = getMinigameAssists();
  const base = (SPEED_PRESET_MAP[a.speedPreset] || SPEED_PRESET_MAP.normal).winMult;
  return a.practiceMode ? Math.max(base, 1.25) : base;
}

// Bulletproof frame delta clamping: blocks negative frame-1 dt, NaN, and Xbox Guide / tab-resume spikes!
export function safeFrameDt(ts, lastTs, maxDt = 0.045) {
  const raw = (ts - lastTs) / 1000;
  if (!Number.isFinite(raw) || raw <= 0 || raw > 0.25) return 0.016;
  return Math.min(maxDt, raw);
}

export function syncAllGameAudioButtons() {
  if (typeof document === 'undefined') return;
  const voicesOn = Boolean(voice.enabled);
  const musicOn = Boolean(zimmerOrchestra.enabled || audio.ambienceOn);

  document.querySelectorAll('[data-game-toggle-voices], [data-xbox-menu-toggle-voices], [data-spire-toggle-voices]').forEach((btn) => {
    const compact = btn.hasAttribute('data-spire-toggle-voices');
    btn.textContent = compact
      ? (voicesOn ? '🔊 Voices' : '🔇 Voices')
      : (voicesOn ? '🔊 Voices: ON' : '🔇 Voices: OFF');
    btn.classList.toggle('btn-gold', voicesOn);
    btn.classList.toggle('btn-ghost', !voicesOn);
  });

  document.querySelectorAll('[data-game-toggle-music], [data-xbox-menu-toggle-music], [data-spire-toggle-music]').forEach((btn) => {
    const compact = btn.hasAttribute('data-spire-toggle-music');
    btn.textContent = compact
      ? (musicOn ? '🎻 Music' : '🎵 Off')
      : (musicOn ? '🎻 Music: ON' : '🎵 Music: OFF');
    btn.classList.toggle('btn-gold', musicOn);
    btn.classList.toggle('btn-ghost', !musicOn);
  });

  const vBtn = document.getElementById('btn-voice');
  if (vBtn) vBtn.textContent = voicesOn ? '🎙 Voice On' : '🔇 Voice Off';

  const zBtn = document.getElementById('btn-zimmer-ost');
  if (zBtn) {
    zBtn.textContent = zimmerOrchestra.getButtonLabel();
    zBtn.classList.toggle('is-ost-off', !zimmerOrchestra.enabled);
  }

  const ambBtn = document.getElementById('btn-ambience');
  if (ambBtn) ambBtn.textContent = audio.ambienceOn ? '🎷 Lounge On' : '🎷 Lounge Off';
}

export function renderGameAudioToggleButtonsHtml({ size = 'xs' } = {}) {
  const voicesOn = Boolean(voice.enabled);
  const musicOn = Boolean(zimmerOrchestra.enabled || audio.ambienceOn);
  const sz = size === 'sm' ? 'btn-sm' : 'btn-xs';
  return `
    <button type="button" class="btn ${voicesOn ? 'btn-gold' : 'btn-ghost'} ${sz}" data-game-toggle-voices title="Turn Character Voices ON / OFF">${voicesOn ? '🔊 Voices: ON' : '🔇 Voices: OFF'}</button>
    <button type="button" class="btn ${musicOn ? 'btn-gold' : 'btn-ghost'} ${sz}" data-game-toggle-music title="Turn Game Music & Orchestra ON / OFF">${musicOn ? '🎻 Music: ON' : '🎵 Music: OFF'}</button>
  `;
}

// =========================================================================
// REUSABLE COMPACT QoL TOOLBAR + INLINE ASSISTS DRAWER FOR ANY MINIGAME!
// =========================================================================
export function renderMgQolToolbarHtml({ showPause = true, showRestart = true, showCoopBar = true, restartBtnLabel = '↺ Restart [R]', extraHtml = '' } = {}) {
  const a = getMinigameAssists();
  const q = pickRandomCuteQuip();
  const pCtx = getActivePartyContext();
  const isRandAi = isRandomAiAllyMode();
  const aiComp = getActiveAiCompanion();
  const rolledAi = isRandAi ? getRolledRandomAiAlly() : null;
  const aiFirst = (aiComp?.name || 'Partner').split(' ')[0];
  const aiPillTxt = isRandAi
    ? `🎲 ${aiComp?.flag || ''} ${aiFirst}${rolledAi?.allyMmr ? ` (${rolledAi.allyMmr})` : ''} ▾`
    : `💋 AI: ${aiFirst} ▾`;
  return `
    <div class="mg-cute-banter-strip" data-mg-banter-strip>
      <div class="row" style="gap:7px;align-items:center;flex:1;min-width:0;">
        <span class="tag tag-crimson" data-mg-banter-tag style="font-size:0.65rem;white-space:nowrap;">${q.icon} ${q.tag}</span>
        <span data-mg-banter-text style="font-size:0.78rem;color:#fff0f8;line-height:1.35;">${q.text}</span>
      </div>
      <div class="row" style="gap:5px;flex-shrink:0;">
        <button type="button" class="btn btn-ghost btn-xs" data-mg-next-quip title="Cycle another cute, cheeky or funny reference!">🎲 Quip</button>
        <button type="button" class="btn btn-ghost btn-xs" data-toggle-fullscreen data-fs-compact title="Toggle Fullscreen">⛶ Full</button>
      </div>
    </div>
    ${showCoopBar ? renderOnlineCoopTeamBarHtml() : ''}
    <div class="mg-qol-wrap" style="margin-bottom:8px;">
      <div class="between" style="gap:6px;flex-wrap:wrap;padding:6px 10px;border-radius:10px;background:rgba(16,8,28,0.72);border:1px solid rgba(255,255,255,0.1);">
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          ${showPause ? `<button type="button" class="btn btn-ghost btn-xs" data-mg-qol-pause title="Pause / Resume [P]">⏸ Pause [P]</button>` : ''}
          ${showRestart ? `<button type="button" class="btn btn-ghost btn-xs" data-mg-qol-restart title="Restart Match">${restartBtnLabel}</button>` : ''}
          ${
            pCtx.isAiAllyMode
              ? `<button type="button" class="btn btn-ghost btn-xs" data-open-ai-companion-picker data-mg-ai-pill title="🎲 Random AI Ally (Default) rolls a regional teammate w/ slightly different MMR each game — click to reroll or pick any character!">${aiPillTxt}</button>`
              : `<span class="tag tag-emerald" style="font-size:0.64rem;">🌐 Party ${pCtx.formatLabel} (${pCtx.humanCount}P)</span>`
          }
          <button type="button" class="btn ${a.practiceMode ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-toggle="practiceMode" title="Practice freely with zero MMR or stakes risk">
            ${a.practiceMode ? '🎯 Practice ON' : '🎯 Practice'}
          </button>
          <button type="button" class="btn ${isXboxSplitscreenActive() ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-xbox-splitscreen title="Xbox 2-Controller Couch Splitscreen (auto-activates with 2 pads or click to toggle!)">
            ${getXboxSplitscreenBadgeText()}
          </button>
          <button type="button" class="btn btn-ghost btn-xs" data-mg-qol-drawer-toggle title="Speed, Auto-Fullscreen, Countdown, Visual Guides, Metronome, Colorblind &amp; Calm Camera">
            ⚙️ Assists ▾
          </button>
          ${renderTeamMmrMatchupHtml(getActiveMatchMmrBanner(), { compact: true })}
          ${extraHtml}
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;font-size:0.68rem;">
          <span class="tag ${a.speedPreset === 'relaxed' ? 'tag-emerald' : a.speedPreset === 'brisk' ? 'tag-crimson' : 'tag-violet'}" data-mg-qol-speed-badge style="font-size:0.62rem;">
            ${(SPEED_PRESET_MAP[a.speedPreset] || SPEED_PRESET_MAP.normal).label}
          </span>
          ${a.autoFullscreen ? '<span class="tag tag-gold" style="font-size:0.62rem;">⛶ Auto-Full</span>' : ''}
          ${a.visualGuides ? '<span class="tag tag-emerald" style="font-size:0.62rem;">🎯 Guides</span>' : ''}
          ${a.colorblindSymbols ? '<span class="tag tag-gold" style="font-size:0.62rem;">👁️ Symbols</span>' : ''}
          ${a.reducedShake ? '<span class="tag tag-violet" style="font-size:0.62rem;">🧘 Calm Cam</span>' : ''}
        </div>
      </div>

      <!-- Collapsible Assist Drawer -->
      <div class="mg-qol-drawer" data-mg-qol-drawer style="display:none;margin-top:6px;padding:9px 11px;border-radius:10px;background:rgba(24,10,38,0.92);border:1px solid rgba(240,184,91,0.45);">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="dim" style="font-size:0.7rem;">Speed:</span>
          <button type="button" class="btn ${a.speedPreset === 'relaxed' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-speed="relaxed">🐢 Relaxed 0.78×</button>
          <button type="button" class="btn ${a.speedPreset === 'normal' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-speed="normal">▶ Normal 1.0×</button>
          <button type="button" class="btn ${a.speedPreset === 'brisk' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-speed="brisk">⚡ Brisk 1.15×</button>
          <span style="opacity:0.35;">|</span>
          <button type="button" class="btn ${a.autoFullscreen ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-toggle="autoFullscreen">⛶ Auto-Full: ${a.autoFullscreen ? 'ON' : 'OFF'}</button>
          <button type="button" class="btn ${a.countdown321 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-toggle="countdown321">🚦 3-2-1 Ready: ${a.countdown321 ? 'ON' : 'OFF'}</button>
          <button type="button" class="btn ${a.visualGuides ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-toggle="visualGuides">🎯 Visual Guides: ${a.visualGuides ? 'ON' : 'OFF'}</button>
          <button type="button" class="btn ${a.metronome ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-toggle="metronome">🥁 Beat Tick: ${a.metronome ? 'ON' : 'OFF'}</button>
          <button type="button" class="btn ${a.colorblindSymbols ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-toggle="colorblindSymbols">👁️ High-Contrast Symbols: ${a.colorblindSymbols ? 'ON' : 'OFF'}</button>
          <button type="button" class="btn ${a.reducedShake ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mg-qol-toggle="reducedShake">🧘 Calm Camera: ${a.reducedShake ? 'ON' : 'OFF'}</button>
          <span style="opacity:0.35;">|</span>
          ${renderGameAudioToggleButtonsHtml({ size: 'xs' })}
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// LIVE TIMING OFFSET METER (◄ EARLY · ★ PERFECT · LATE ►) FOR RHYTHM GAMES!
// =========================================================================
export function renderTimingMeterHtml(meterId = 'mg-timing-meter') {
  const a = getMinigameAssists();
  return `
    <div id="${meterId}-wrap" style="display:${a.visualGuides ? 'flex' : 'none'};align-items:center;justify-content:center;gap:10px;margin-top:6px;font-size:0.7rem;">
      <span style="color:#60a5fa;font-weight:700;">◄ EARLY</span>
      <div style="position:relative;width:210px;height:10px;border-radius:99px;background:linear-gradient(90deg, rgba(96,165,250,0.35), rgba(56,211,153,0.55) 45%, rgba(240,184,91,0.85) 50%, rgba(56,211,153,0.55) 55%, rgba(255,126,182,0.35));border:1px solid rgba(255,255,255,0.22);">
        <div style="position:absolute;left:50%;top:-2px;width:2px;height:12px;background:#fff;transform:translateX(-50%);opacity:0.8;"></div>
        <div id="${meterId}-needle" style="position:absolute;left:50%;top:50%;width:12px;height:12px;border-radius:50%;background:#fff3cc;border:2px solid #f0b85b;transform:translate(-50%,-50%);transition:left 0.12s ease-out;box-shadow:0 0 10px rgba(240,184,91,0.8);"></div>
      </div>
      <span style="color:#ff7eb6;font-weight:700;">LATE ►</span>
      <span id="${meterId}-label" style="min-width:74px;font-weight:700;color:#ffe7b3;">★ READY</span>
    </div>
  `;
}

// offsetRatio in [-1..+1]: negative = EARLY, ~0 = PERFECT, positive = LATE
export function updateTimingMeter(meterId, offsetRatio) {
  const needle = document.getElementById(`${meterId}-needle`);
  const label = document.getElementById(`${meterId}-label`);
  if (!needle) return;
  const clamped = Math.max(-1, Math.min(1, Number(offsetRatio) || 0));
  const pct = 50 + clamped * 46;
  needle.style.left = `${pct}%`;
  if (Math.abs(clamped) <= 0.22) {
    needle.style.background = '#ffd996';
    needle.style.borderColor = '#38d399';
    if (label) {
      label.textContent = '★ PERFECT';
      label.style.color = '#9cf5d2';
    }
  } else if (clamped < 0) {
    needle.style.background = '#93c5fd';
    needle.style.borderColor = '#60a5fa';
    if (label) {
      label.textContent = '◄ EARLY';
      label.style.color = '#93c5fd';
    }
  } else {
    needle.style.background = '#ffb3d9';
    needle.style.borderColor = '#ff7eb6';
    if (label) {
      label.textContent = 'LATE ►';
      label.style.color = '#ffb3d9';
    }
  }
}

// =========================================================================
// REUSABLE 3-2-1 READY COUNTDOWN & PAUSE OVERLAY RENDERING ON ANY CANVAS!
// =========================================================================
export function createCountdownState(durationSec = 1.95) {
  const a = getMinigameAssists();
  if (!a.countdown321) {
    return { active: false, remaining: 0, lastNum: 0 };
  }
  return { active: true, remaining: durationSec, lastNum: 4 };
}

export function stepCountdown(cd, dt) {
  if (!cd || !cd.active) return false;
  cd.remaining -= dt;
  const num = Math.ceil(cd.remaining / 0.65);
  if (num !== cd.lastNum && num >= 1 && num <= 3) {
    cd.lastNum = num;
    audio.playTone(num === 1 ? 660 : 440, 0.1, 'triangle', 0.11);
  }
  if (cd.remaining <= 0) {
    cd.active = false;
    cd.remaining = 0;
    audio.playTone(880, 0.16, 'triangle', 0.14);
    return false;
  }
  return true;
}

export function drawCanvasOverlayMessage(ctx, W, H, { title, subtitle = '', accent = '#f0b85b' }) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 5, 18, 0.76)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(12, 4, 22, 0.9)';
  ctx.strokeText(title, W / 2, H / 2 - (subtitle ? 12 : 0));
  ctx.fillStyle = accent;
  ctx.fillText(title, W / 2, H / 2 - (subtitle ? 12 : 0));
  if (subtitle) {
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#f8e9f5';
    ctx.fillText(subtitle, W / 2, H / 2 + 26);
  }
  ctx.restore();
}

export function drawCountdownOnCanvas(ctx, W, H, cd) {
  if (!cd?.active) return;
  const num = Math.max(1, Math.min(3, Math.ceil(cd.remaining / 0.65)));
  drawCanvasOverlayMessage(ctx, W, H, {
    title: `${num}`,
    subtitle: 'GET READY… (Press P anytime to Pause · R to Restart)',
    accent: num === 1 ? '#38d399' : '#f0b85b'
  });
}

// =========================================================================
// 🎮 UNIVERSAL XBOX / CONSOLE FULLSCREEN START MENU CONTROLLER
// Works automatically across EVERY minigame bound with bindMgQolToolbar!
// =========================================================================
let activeStartMenuApi = null;

export function isGameStartMenuOpen() {
  return Boolean(activeStartMenuApi?.isOpen?.());
}

export function toggleActiveGameStartMenu() {
  if (activeStartMenuApi?.toggle) {
    activeStartMenuApi.toggle();
    return true;
  }
  return false;
}

function collectGameQuickActions(container) {
  const specs = [
    { sel: '#jew-ctrl-mode-btn', fallback: '🎮 Switch Classic / Blitz Swap' },
    { sel: '#jew-hint-btn', fallback: '💡 Show Match Hint' },
    { sel: '#jew-shuffle-btn', fallback: '🔀 Shuffle Board' },
    { sel: '#tet-toggle-2p', fallback: '👥 Toggle 2-Piece Team' },
    { sel: '#vase-sun-btn', fallback: '☀️ Collect All Sun' },
    { sel: '#bb-finish-now, #tet-finish-now, #jew-finish-now, #mvc-finish-now, #bp-finish-now, #fk-wrap, #ten-finish-now', fallback: '✓ Finish Match & Collect Rewards' },
    { sel: '[data-sim-active-mg]', fallback: '⚡ Instant Sim & Finish' }
  ];
  const found = [];
  specs.forEach(({ sel, fallback }) => {
    const el = container.querySelector(sel);
    if (el && !el.disabled) {
      found.push({ sel, label: (el.textContent || fallback).trim() });
    }
  });
  return found;
}

// Wire toolbar clicks cleanly inside any minigame container!
export function bindMgQolToolbar(
  container,
  {
    onPauseToggle,
    onRestart,
    restartLabel = '↺ Restart Match',
    extraMenuActions = null,
    onAssistChange,
    onTeamBoost,
    disableTeamBoost = false,
    menuKey = 'Escape',
    gameId = '',
    gameTitle = '',
    charId = ''
  } = {}
) {
  if (!container) return () => {};
  const assists = getMinigameAssists();
  const mgCard = container.querySelector('.modal-card');
  if (mgCard) {
    mgCard.classList.add('mg-cute-stage');
    if (getComputedStyle(mgCard).position === 'static') mgCard.style.position = 'relative';
  }
  if (assists.autoFullscreen) {
    const fsEl = typeof document !== 'undefined' ? (document.fullscreenElement || document.webkitFullscreenElement) : null;
    if (!fsEl) enterFullscreen({ preferImmersive: true }).catch(() => {});
  }
  const optimalOrient = getOptimalOrientationForGame(gameId, container);
  applyGameOrientation(optimalOrient, container);
  syncFullscreenButtons();
  setActiveControlGame(gameId || '');

  // Mount universal floating [≡ Menu] pill + Fullscreen Xbox Console Start Menu overlay!
  let startMenuOpen = false;
  let pausedByMenu = false;
  let lastPausedState = false;
  let menuView = 'main'; // 'main' | 'controls'
  let ctrlDeviceTab = detectActiveControlDevice(); // 'pc' | 'xbox' | 'phone'
  let listeningActionId = null;
  let activePcCaptureHandler = null;

  function stopControlCapture() {
    listeningActionId = null;
    gamepad.setButtonCaptureCallback(null);
    if (activePcCaptureHandler) {
      window.removeEventListener('keydown', activePcCaptureHandler, true);
      activePcCaptureHandler = null;
    }
  }

  function startControlCapture(actionId) {
    stopControlCapture();
    const scheme = getControlSchemeForGame(gameId, resolvedTitle);
    const act = scheme.actions.find((a) => a.id === actionId);
    if (!act || !act.remappable) return;

    if (ctrlDeviceTab === 'phone') {
      // On Phone/Touch, cycling through available touch button slots (A/B/X/Y/LB/RB/LT/RT) is instant & thumb-friendly!
      const cur = getBindingForAction(scheme.gameId, actionId, 'phone');
      const idx = PHONE_TOUCH_SLOTS.indexOf(cur);
      const nextTok = PHONE_TOUCH_SLOTS[(idx + 1) % PHONE_TOUCH_SLOTS.length];
      setBindingForAction(scheme.gameId, actionId, 'phone', nextTok);
      audio.playSpark();
      renderStartMenuBody();
      return;
    }

    listeningActionId = actionId;
    audio.playClick();
    renderStartMenuBody();

    if (ctrlDeviceTab === 'xbox') {
      gamepad.setButtonCaptureCallback((btnName) => {
        stopControlCapture();
        if (btnName && btnName !== 'CANCEL') {
          setBindingForAction(scheme.gameId, actionId, 'xbox', btnName);
          audio.playSpark();
        }
        renderStartMenuBody();
        const refEl = startOverlay?.querySelector(`[data-ctrl-rebind="${actionId}"]`);
        if (refEl) gamepad.focusElement(refEl);
      });
    } else {
      activePcCaptureHandler = (ev) => {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        if (ev.key === 'Escape' || ev.key === 'F10') {
          stopControlCapture();
          renderStartMenuBody();
          return;
        }
        const tok = eventToBindablePcToken(ev);
        if (!tok) return;
        stopControlCapture();
        setBindingForAction(scheme.gameId, actionId, 'pc', tok);
        audio.playSpark();
        renderStartMenuBody();
      };
      window.addEventListener('keydown', activePcCaptureHandler, true);
    }
  }
  const resolvedTitle =
    gameTitle ||
    container.querySelector('h2')?.textContent?.trim() ||
    'Velvet & Spotlight Arcade';

  let triggerPill = null;
  let startOverlay = null;
  if (mgCard) {
    mgCard.querySelectorAll('.xbox-start-trigger-pill, .xbox-start-menu-overlay').forEach((n) => n.remove());

    const isF10Menu = menuKey === 'F10';
    triggerPill = document.createElement('button');
    triggerPill.type = 'button';
    triggerPill.className = 'btn btn-ghost xbox-start-trigger-pill';
    triggerPill.setAttribute('data-xbox-menu-open', '1');
    triggerPill.title = isF10Menu ? 'Open Game Menu [F10]' : 'Open Game Menu [Start / Esc]';
    triggerPill.textContent = isPhoneOrTouchGameplay() ? '≡ Menu' : isF10Menu ? '≡ Menu [F10]' : '≡ Menu [Start]';
    mgCard.appendChild(triggerPill);

    startOverlay = document.createElement('div');
    startOverlay.id = 'xbox-start-menu';
    startOverlay.className = 'xbox-start-menu-overlay';
    startOverlay.setAttribute('data-open', '0');
    mgCard.appendChild(startOverlay);

    // AAA Bold / Cute / Velvet Stage Showtime Intro Sweep & Studio Stinger (zero input lock!)
    mgCard.classList.add('aaa-studio-stage');
    if (mgCard.dataset.aaaIntroGame !== (gameId || resolvedTitle)) {
      mgCard.dataset.aaaIntroGame = gameId || resolvedTitle;
      audio.playAaaStageIntro();
      requestAnimationFrame(() => {
        if (mgCard.isConnected) {
          triggerAaaShowtimeCurtain(mgCard, resolvedTitle, '💋 VELVET STUDIO · AAA SHOWTIME ✨');
        }
      });
    }
  }

  function renderControlsMenuBody() {
    if (!startOverlay) return;
    const scheme = getControlSchemeForGame(gameId, resolvedTitle);
    const tp = getTouchPrefs();
    const devLabels = { pc: '🖥️ PC Keys', xbox: '🎮 Xbox Pad', phone: '📱 Phone Touch' };
    const listeningAct = listeningActionId ? scheme.actions.find((a) => a.id === listeningActionId) : null;

    startOverlay.innerHTML = `
      <div class="xbox-start-menu-card xbox-controls-card">
        <div style="text-align:center;">
          <span class="tag tag-gold" style="font-size:0.66rem;">🎮 CONTROLS &amp; LIVE REMAPPER</span>
          <h2 style="margin:5px 0 2px;font-size:1.12rem;color:#fff7fb;">${scheme.title.replace(/</g, '&lt;')}</h2>
          <div class="dim" style="font-size:0.7rem;">Click or press [A] on any action below to change its control for ${devLabels[ctrlDeviceTab]}!</div>
        </div>

        <div class="row" style="gap:5px;justify-content:center;flex-wrap:wrap;">
          ${['pc', 'xbox', 'phone']
            .map(
              (d) => `<button type="button" class="btn ${ctrlDeviceTab === d ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-ctrl-dev-tab="${d}">${devLabels[d]}</button>`
            )
            .join('')}
        </div>

        ${
          listeningAct
            ? `<div class="ctrl-capture-banner">
                ${ctrlDeviceTab === 'xbox' ? '🎮 PRESS ANY XBOX BUTTON' : '⌨️ PRESS ANY KEY'} FOR <strong>"${listeningAct.label.replace(/</g, '&lt;')}"</strong>
                <small>${ctrlDeviceTab === 'xbox' ? '(Press Start or View to cancel)' : '(Press Esc to cancel)'}</small>
              </div>`
            : ''
        }

        ${
          ctrlDeviceTab === 'phone'
            ? `<div class="stack" style="gap:5px;padding:7px 9px;border-radius:10px;background:rgba(15,6,28,0.82);border:1px solid rgba(240,184,91,0.35);">
                <div class="dim" style="font-size:0.65rem;text-align:center;text-transform:uppercase;letter-spacing:0.05em;">📱 Touch HUD Preferences (Applies Live!)</div>
                <div class="row" style="gap:5px;justify-content:center;flex-wrap:wrap;">
                  <button type="button" class="btn ${tp.scale === 'compact' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-touch-pref="scale:compact">Size: S</button>
                  <button type="button" class="btn ${tp.scale === 'normal' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-touch-pref="scale:normal">Size: M</button>
                  <button type="button" class="btn ${tp.scale === 'large' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-touch-pref="scale:large">Size: L</button>
                  <button type="button" class="btn ${tp.handedness === 'right' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-touch-pref="handedness:right">Right-Hand</button>
                  <button type="button" class="btn ${tp.handedness === 'left' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-touch-pref="handedness:left">Left-Hand</button>
                  <button type="button" class="btn ${tp.stickMode === 'floating' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-touch-pref="stickMode:floating">Floating Stick</button>
                  <button type="button" class="btn ${tp.stickMode === 'fixed' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-touch-pref="stickMode:fixed">Fixed Stick</button>
                </div>
              </div>`
            : ''
        }

        <div class="ctrl-remap-list">
          ${scheme.actions
            .map((act) => {
              const curTok = getBindingForAction(scheme.gameId, act.id, ctrlDeviceTab);
              const defTok = act[ctrlDeviceTab] || '';
              const isCustom = curTok && defTok && curTok !== defTok;
              const isListening = listeningActionId === act.id;
              const labelTxt = formatBindingToken(curTok, ctrlDeviceTab);
              return `
                <div class="ctrl-remap-row ${isListening ? 'is-listening' : ''} ${isCustom ? 'is-custom' : ''}">
                  <span class="ctrl-remap-name">${act.label.replace(/</g, '&lt;')}</span>
                  ${
                    act.remappable
                      ? `<button type="button" class="btn ${isListening ? 'btn-gold' : isCustom ? 'btn-primary' : 'btn-ghost'} ctrl-remap-btn" data-ctrl-rebind="${act.id}">
                          ${isListening ? '⚡ Listening…' : labelTxt.replace(/</g, '&lt;')}
                        </button>`
                      : `<span class="ctrl-remap-fixed">${labelTxt.replace(/</g, '&lt;')}</span>`
                  }
                </div>`;
            })
            .join('')}
        </div>

        <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center;margin-top:2px;">
          <button type="button" class="btn btn-ghost xbox-menu-chip" data-ctrl-reset-game style="border-color:rgba(251,113,133,0.5);color:#fecdd3;">
            ↺ Reset ${devLabels[ctrlDeviceTab]} Defaults
          </button>
          <button type="button" class="btn btn-gold xbox-menu-chip" data-xbox-menu-back-main>
            ← Back to Game Menu
          </button>
        </div>
      </div>
    `;
  }

  function renderStartMenuBody() {
    if (!startOverlay) return;
    if (menuView === 'controls') {
      renderControlsMenuBody();
      return;
    }
    const a = getMinigameAssists();
    const quickActs = collectGameQuickActions(container);
    const resolvedExtraActions = typeof extraMenuActions === 'function' ? (extraMenuActions() || []) : (Array.isArray(extraMenuActions) ? extraMenuActions : []);
    const p2BadgeText =
      container.querySelector('#tet-p2-seat, #jew-p2-seat, #bb-p2-seat, #mvc-p2-seat, #bp-p2-seat')?.textContent?.trim() || '';
    const activeDevTag = detectActiveControlDevice() === 'xbox' ? 'Xbox' : detectActiveControlDevice() === 'phone' ? 'Touch' : 'PC';
    startOverlay.innerHTML = `
      <div class="xbox-start-menu-card">
        <div style="text-align:center;">
          <span class="tag tag-gold" style="font-size:0.68rem;">🎮 GAME START MENU · PAUSED</span>
          <h2 style="margin:6px 0 2px;font-size:1.25rem;color:#fff7fb;">${resolvedTitle.replace(/</g, '&lt;')}</h2>
          ${p2BadgeText ? `<div style="font-size:0.75rem;color:#9cf5d2;margin-top:2px;">${p2BadgeText.replace(/</g, '&lt;')}</div>` : ''}
        </div>

        <button type="button" class="btn btn-gold xbox-menu-btn" data-xbox-menu-resume>
          ${menuKey === 'F10' ? '▶ Resume Game [F10 / Esc]' : '▶ Resume Game [Start / B]'}
        </button>

        <button type="button" class="btn btn-primary xbox-menu-btn" data-xbox-menu-controls style="background:linear-gradient(135deg,#0284c7,#1d4ed8);border-color:#7dd3fc;">
          🎮 View &amp; Change Controls (${activeDevTag})
        </button>

        ${typeof onRestart === 'function'
          ? `<button type="button" class="btn btn-primary xbox-menu-btn" data-xbox-menu-restart>${String(restartLabel || '↺ Restart Match').replace(/</g, '&lt;')}</button>`
          : ''}

        ${resolvedExtraActions.length
          ? `<div class="stack" style="gap:6px;padding-top:4px;border-top:1px solid rgba(255,255,255,0.12);">
              <div class="dim" style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;text-align:center;">Switch Mode</div>
              ${resolvedExtraActions
                .map(
                  (act, i) => `<button type="button" class="btn ${act.cls || 'btn-primary'} xbox-menu-btn" data-xbox-menu-extra="${i}"${act.style ? ` style="${act.style}"` : ''}>${String(act.label || '').replace(/</g, '&lt;')}</button>`
                )
                .join('')}
            </div>`
          : ''}

        ${quickActs.length
          ? `<div class="stack" style="gap:6px;padding-top:4px;border-top:1px solid rgba(255,255,255,0.12);">
              <div class="dim" style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;text-align:center;">Game Controls</div>
              ${quickActs
                .map(
                  (act, i) => `<button type="button" class="btn btn-ghost xbox-menu-btn" data-xbox-menu-proxy="${i}">${act.label.replace(/</g, '&lt;')}</button>`
                )
                .join('')}
            </div>`
          : ''}

        <div class="stack" style="gap:6px;padding:8px 10px;border-radius:12px;background:rgba(15,6,26,0.75);border:1px solid rgba(255,255,255,0.12);">
          <div class="dim" style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;text-align:center;">Audio (Voices &amp; Music)</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center;">
            <button type="button" class="btn ${voice.enabled ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-xbox-menu-toggle-voices style="flex:1;min-width:130px;">${voice.enabled ? '🔊 Voices: ON' : '🔇 Voices: OFF'}</button>
            <button type="button" class="btn ${zimmerOrchestra.enabled || audio.ambienceOn ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-xbox-menu-toggle-music style="flex:1;min-width:130px;">${zimmerOrchestra.enabled || audio.ambienceOn ? '🎻 Music: ON' : '🎵 Music: OFF'}</button>
          </div>
        </div>

        <div class="stack" style="gap:6px;padding:8px 10px;border-radius:12px;background:rgba(15,6,26,0.75);border:1px solid rgba(255,255,255,0.12);">
          <div class="dim" style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.06em;text-align:center;">Speed &amp; Comfort Assists</div>
          <div class="row" style="gap:5px;flex-wrap:wrap;justify-content:center;">
            <button type="button" class="btn ${a.speedPreset === 'relaxed' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-mg-qol-speed="relaxed">🐢 0.78×</button>
            <button type="button" class="btn ${a.speedPreset === 'normal' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-mg-qol-speed="normal">▶ 1.0×</button>
            <button type="button" class="btn ${a.speedPreset === 'brisk' ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-mg-qol-speed="brisk">⚡ 1.15×</button>
            <button type="button" class="btn ${a.practiceMode ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-mg-qol-toggle="practiceMode">🎯 Practice: ${a.practiceMode ? 'ON' : 'OFF'}</button>
            <button type="button" class="btn ${isXboxSplitscreenActive() ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-mg-xbox-splitscreen>${getXboxSplitscreenBadgeText()}</button>
            <button type="button" class="btn ${a.colorblindSymbols ? 'btn-gold' : 'btn-ghost'} xbox-menu-chip" data-mg-qol-toggle="colorblindSymbols">👁️ Symbols</button>
            <button type="button" class="btn btn-ghost xbox-menu-chip" data-xbox-menu-fs>⛶ Fullscreen</button>
            <button type="button" class="btn btn-ghost xbox-menu-chip" data-xbox-menu-orient>${getOrientationButtonLabel()}</button>
          </div>
        </div>

        <button type="button" class="btn btn-primary xbox-menu-btn" data-xbox-menu-switch-game style="background:linear-gradient(135deg,#7e22ce,#4c1d95);border-color:#c084fc;margin-top:2px;">
          🕹️ Switch Game (Arcade Menu)
        </button>

        <button type="button" class="btn btn-primary xbox-menu-btn" data-xbox-menu-exit style="background:linear-gradient(135deg,#be123c,#881337);border-color:#fb7185;margin-top:2px;">
          🚪 Exit Game (Back to Studio)
        </button>

        <div class="dim" style="font-size:0.7rem;text-align:center;">
          🎮 D-Pad / Stick Move · <strong>[A]</strong> Select · <strong>[B / Start]</strong> Resume
        </div>
      </div>
    `;
    startOverlay._quickActs = quickActs;
    startOverlay._extraActions = resolvedExtraActions;
  }

  function openStartMenu() {
    if (!startOverlay || startMenuOpen) return;
    stopControlCapture();
    menuView = 'main';
    ctrlDeviceTab = detectActiveControlDevice();
    startMenuOpen = true;
    if (typeof onPauseToggle === 'function' && !lastPausedState) {
      lastPausedState = Boolean(onPauseToggle());
      pausedByMenu = true;
    }
    renderStartMenuBody();
    startOverlay.setAttribute('data-open', '1');
    audio.playClick();
    setTimeout(() => {
      const resumeBtn = startOverlay?.querySelector('[data-xbox-menu-resume]');
      if (resumeBtn) gamepad.focusElement(resumeBtn);
    }, 20);
  }

  function closeStartMenu({ resume = true } = {}) {
    if (!startOverlay || !startMenuOpen) return;
    stopControlCapture();
    menuView = 'main';
    startMenuOpen = false;
    startOverlay.setAttribute('data-open', '0');
    gamepad.clearFocus();
    if (resume && pausedByMenu && typeof onPauseToggle === 'function' && lastPausedState) {
      lastPausedState = Boolean(onPauseToggle());
    }
    pausedByMenu = false;
    audio.playClick();
  }

  const menuApi = {
    isOpen: () => startMenuOpen,
    open: openStartMenu,
    close: closeStartMenu,
    toggle: () => (startMenuOpen ? closeStartMenu({ resume: true }) : openStartMenu())
  };
  activeStartMenuApi = menuApi;

  const coopCtx = getOnlineCoopContext(null);
  const updateCoopBarDom = (session) => {
    if (!session) return;
    const scoreEl = container.querySelector('[data-online-coop-score]');
    const fillEl = container.querySelector('[data-online-coop-fill]');
    const namesEl = container.querySelector('[data-online-coop-names]');
    const pct = Math.min(100, Math.round(((session.teamScore || 0) / Math.max(1, session.teamGoal || 100)) * 100));
    if (scoreEl) scoreEl.textContent = `${session.teamScore || 0}/${session.teamGoal || 100}`;
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (namesEl && Array.isArray(session.members) && session.members.length > 0) {
      namesEl.textContent = session.members.map((m) => m.name).join(' + ');
    }
  };

  let boostCooldownUntil = 0;
  const triggerLocalTeamBoost = () => {
    if (disableTeamBoost) return;
    const now = Date.now();
    if (now < boostCooldownUntil) return;
    boostCooldownUntil = now + 2200;
    audio.playSpark();
    const label = `⚡ ${coopCtx.p1Name} fired a Team Co-Op Boost (+14)!`;
    sendOnlineCoopPulse({ playerName: coopCtx.p1Name, kind: 'boost', points: 14, label }).then((s) => {
      if (s) updateCoopBarDom(s);
    });
    if (typeof onTeamBoost === 'function') {
      onTeamBoost({ fromName: coopCtx.p1Name, points: 14, label, self: true });
    }
  };

  if (coopCtx.coop && !disableTeamBoost) {
    const inferredTitle =
      gameTitle ||
      container.querySelector('h2')?.textContent?.trim() ||
      'Velvet Team Co-Op Minigame';
    startOrJoinOnlineCoopMg({
      gameId: gameId || inferredTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32),
      gameTitle: inferredTitle,
      charId,
      playerName: coopCtx.p1Name,
      onUpdate: updateCoopBarDom,
      onIncomingBoost: (pulse) => {
        audio.playSuccess();
        if (typeof onTeamBoost === 'function') onTeamBoost(pulse);
      }
    });
  }

  const onKeyT = (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (listeningActionId) return;
    if (menuKey === 'F10') {
      if (e.key === 'F10') {
        e.preventDefault();
        e.stopPropagation();
        menuApi.toggle();
        return;
      }
      if (e.key === 'Escape' && startMenuOpen) {
        e.preventDefault();
        e.stopPropagation();
        if (menuView === 'controls') {
          menuView = 'main';
          renderStartMenuBody();
        } else {
          closeStartMenu({ resume: true });
        }
        return;
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (startMenuOpen && menuView === 'controls') {
        menuView = 'main';
        renderStartMenuBody();
      } else {
        menuApi.toggle();
      }
      return;
    }
    if (!disableTeamBoost && (e.key === 't' || e.key === 'T') && coopCtx.coop) {
      triggerLocalTeamBoost();
    }
  };
  window.addEventListener('keydown', onKeyT, true);

  const onClick = (e) => {
    if (e.target.closest('[data-xbox-menu-open]')) {
      e.stopPropagation();
      menuApi.toggle();
      return;
    }
    if (e.target.closest('[data-xbox-menu-resume]')) {
      e.stopPropagation();
      closeStartMenu({ resume: true });
      return;
    }
    if (e.target.closest('[data-xbox-menu-controls]')) {
      e.stopPropagation();
      stopControlCapture();
      ctrlDeviceTab = detectActiveControlDevice();
      menuView = 'controls';
      audio.playClick();
      renderStartMenuBody();
      const firstCtrl = startOverlay?.querySelector('[data-ctrl-rebind], [data-ctrl-dev-tab]');
      if (firstCtrl && gamepad.getCount() > 0) gamepad.focusElement(firstCtrl);
      return;
    }
    if (e.target.closest('[data-xbox-menu-back-main]')) {
      e.stopPropagation();
      stopControlCapture();
      menuView = 'main';
      audio.playClick();
      renderStartMenuBody();
      const firstBtn = startOverlay?.querySelector('[data-xbox-menu-resume]');
      if (firstBtn && gamepad.getCount() > 0) gamepad.focusElement(firstBtn);
      return;
    }
    const ctrlDevBtn = e.target.closest('[data-ctrl-dev-tab]');
    if (ctrlDevBtn) {
      e.stopPropagation();
      stopControlCapture();
      ctrlDeviceTab = ctrlDevBtn.getAttribute('data-ctrl-dev-tab') || 'pc';
      audio.playClick();
      renderStartMenuBody();
      return;
    }
    const rebindBtn = e.target.closest('[data-ctrl-rebind]');
    if (rebindBtn) {
      e.stopPropagation();
      startControlCapture(rebindBtn.getAttribute('data-ctrl-rebind'));
      return;
    }
    const touchPrefBtn = e.target.closest('[data-touch-pref]');
    if (touchPrefBtn) {
      e.stopPropagation();
      const [pk, pv] = String(touchPrefBtn.getAttribute('data-touch-pref') || '').split(':');
      if (pk && pv) {
        updateTouchPrefs({ [pk]: pv });
        audio.playClick();
        renderStartMenuBody();
      }
      return;
    }
    if (e.target.closest('[data-ctrl-reset-game]')) {
      e.stopPropagation();
      stopControlCapture();
      resetBindingsForGame(gameId, ctrlDeviceTab);
      audio.playSpark();
      renderStartMenuBody();
      return;
    }
    if (e.target.closest('[data-xbox-menu-restart]')) {
      e.stopPropagation();
      closeStartMenu({ resume: false });
      audio.playSpark();
      if (typeof onRestart === 'function') onRestart();
      return;
    }
    if (e.target.closest('[data-xbox-menu-toggle-voices]')) {
      e.stopPropagation();
      voice.toggleEnabled();
      audio.playClick();
      syncAllGameAudioButtons();
      if (startMenuOpen) renderStartMenuBody();
      return;
    }
    if (e.target.closest('[data-xbox-menu-toggle-music]')) {
      e.stopPropagation();
      const nextMusicOn = !Boolean(zimmerOrchestra.enabled || audio.ambienceOn);
      zimmerOrchestra.setEnabled(nextMusicOn);
      if (!nextMusicOn && audio.ambienceOn) {
        audio.toggleAmbience();
      }
      audio.playClick();
      syncAllGameAudioButtons();
      if (startMenuOpen) renderStartMenuBody();
      return;
    }
    if (e.target.closest('[data-xbox-menu-fs]')) {
      e.stopPropagation();
      toggleFullscreen().catch(() => {});
      return;
    }
    if (e.target.closest('[data-xbox-menu-orient]')) {
      e.stopPropagation();
      cycleOrientationOverride();
      audio.playClick();
      if (startMenuOpen) renderStartMenuBody();
      return;
    }
    if (e.target.closest('[data-xbox-menu-switch-game]')) {
      e.stopPropagation();
      closeStartMenu({ resume: false });
      const closeBtn = container.querySelector('[data-close-modal]');
      if (closeBtn) closeBtn.click();
      setTimeout(() => {
        document.getElementById('btn-arcade-hub')?.click();
      }, 30);
      return;
    }
    if (e.target.closest('[data-xbox-menu-exit]')) {
      e.stopPropagation();
      closeStartMenu({ resume: false });
      const closeBtn = container.querySelector('[data-close-modal]');
      if (closeBtn) closeBtn.click();
      return;
    }
    const extraBtn = e.target.closest('[data-xbox-menu-extra]');
    if (extraBtn && startOverlay?._extraActions) {
      e.stopPropagation();
      const idx = Number(extraBtn.getAttribute('data-xbox-menu-extra'));
      const act = startOverlay._extraActions[idx];
      closeStartMenu({ resume: Boolean(act?.resumeOnClose) });
      audio.playSpark();
      if (typeof act?.onClick === 'function') act.onClick();
      return;
    }
    const proxyBtn = e.target.closest('[data-xbox-menu-proxy]');
    if (proxyBtn && startOverlay?._quickActs) {
      e.stopPropagation();
      const idx = Number(proxyBtn.getAttribute('data-xbox-menu-proxy'));
      const spec = startOverlay._quickActs[idx];
      closeStartMenu({ resume: true });
      if (spec?.sel) {
        const realEl = container.querySelector(spec.sel);
        if (realEl) realEl.click();
      }
      return;
    }

    const boostBtn = e.target.closest('[data-online-coop-boost]');
    if (boostBtn) {
      e.stopPropagation();
      triggerLocalTeamBoost();
      return;
    }

    const quipBtn = e.target.closest('[data-mg-next-quip]');
    if (quipBtn) {
      e.stopPropagation();
      audio.playSpark();
      const q = pickRandomCuteQuip();
      const tagEl = container.querySelector('[data-mg-banter-tag]');
      const txtEl = container.querySelector('[data-mg-banter-text]');
      if (tagEl) tagEl.textContent = `${q.icon} ${q.tag}`;
      if (txtEl) txtEl.textContent = q.text;
      return;
    }

    const pauseBtn = e.target.closest('[data-mg-qol-pause]');
    if (pauseBtn) {
      e.stopPropagation();
      if (document.body.classList.contains('device-xbox') || document.body.classList.contains('tv-mode')) {
        menuApi.toggle();
        return;
      }
      audio.playClick();
      if (typeof onPauseToggle === 'function') {
        const nowPaused = Boolean(onPauseToggle());
        lastPausedState = nowPaused;
        pauseBtn.textContent = nowPaused ? '▶ Resume [P]' : '⏸ Pause [P]';
        pauseBtn.classList.toggle('btn-gold', Boolean(nowPaused));
        pauseBtn.classList.toggle('btn-ghost', !nowPaused);
      }
      return;
    }

    const restartBtn = e.target.closest('[data-mg-qol-restart]');
    if (restartBtn) {
      e.stopPropagation();
      audio.playSpark();
      if (typeof onRestart === 'function') onRestart();
      return;
    }

    const drawerToggle = e.target.closest('[data-mg-qol-drawer-toggle]');
    if (drawerToggle) {
      e.stopPropagation();
      audio.playClick();
      const drawer = container.querySelector('[data-mg-qol-drawer]');
      if (drawer) {
        const opening = drawer.style.display === 'none';
        drawer.style.display = opening ? 'block' : 'none';
        drawerToggle.textContent = opening ? '⚙️ Assists ▴' : '⚙️ Assists ▾';
      }
      return;
    }

    const speedBtn = e.target.closest('[data-mg-qol-speed]');
    if (speedBtn) {
      e.stopPropagation();
      const preset = speedBtn.getAttribute('data-mg-qol-speed');
      const updated = updateMinigameAssists({ speedPreset: preset });
      audio.playClick();
      syncDrawerVisuals(container, updated);
      if (startMenuOpen) renderStartMenuBody();
      if (typeof onAssistChange === 'function') onAssistChange(updated, 'speedPreset');
      return;
    }

    const splitBtn = e.target.closest('[data-mg-xbox-splitscreen]');
    if (splitBtn) {
      e.stopPropagation();
      toggleXboxSplitscreen();
      audio.playSpark();
      const splitOn = isXboxSplitscreenActive();
      const lbl = getXboxSplitscreenBadgeText();
      container.querySelectorAll('[data-mg-xbox-splitscreen]').forEach((b) => {
        b.textContent = lbl;
        b.classList.toggle('btn-gold', splitOn);
        b.classList.toggle('btn-ghost', !splitOn);
      });
      if (startMenuOpen) renderStartMenuBody();
      return;
    }

    const toggleBtn = e.target.closest('[data-mg-qol-toggle]');
    if (toggleBtn) {
      e.stopPropagation();
      const key = toggleBtn.getAttribute('data-mg-qol-toggle');
      const cur = getMinigameAssists();
      const updated = updateMinigameAssists({ [key]: !cur[key] });
      audio.playClick();
      syncDrawerVisuals(container, updated);
      if (startMenuOpen) renderStartMenuBody();
      if (typeof onAssistChange === 'function') onAssistChange(updated, key);
    }
  };

  // Auto-mount Mobile Legends-style Floating Stick + Curved Action Arc on Phones/Tablets for action games!
  let autoPhoneHud = null;
  if (mgCard && gameId && !DIRECT_TAP_PHONE_GAMES.has(gameId) && isPhoneOrTouchGameplay() && mgCard.querySelector('.mg-canvas')) {
    const preset = getPhoneArcPresetForGame(gameId);
    autoPhoneHud = mountMlbbTouchHud(mgCard, {
      mode: 'generic',
      basic: preset.basic,
      skills: (preset.skills || []).map((s) => ({ ...s, dragAim: Boolean(s.aimStick) })),
      spells: preset.spells || [],
      feedGamepad: true
    });
  }

  const unsubAiComp = onAiCompanionChange((picked) => {
    if (!picked) return;
    const first = (picked.name || 'Partner').split(' ')[0];
    const isRand = isRandomAiAllyMode();
    const rolled = isRand ? getRolledRandomAiAlly() : null;
    const nextTxt = isRand
      ? `🎲 ${picked.flag || ''} ${first}${rolled?.allyMmr ? ` (${rolled.allyMmr})` : ''} ▾`
      : `💋 AI: ${first} ▾`;
    container.querySelectorAll('[data-mg-ai-pill]').forEach((btn) => {
      btn.textContent = nextTxt;
    });
  });

  const unsubSplit = onXboxSplitscreenChange((splitOn) => {
    const lbl = getXboxSplitscreenBadgeText();
    container.querySelectorAll('[data-mg-xbox-splitscreen]').forEach((b) => {
      b.textContent = lbl;
      b.classList.toggle('btn-gold', splitOn);
      b.classList.toggle('btn-ghost', !splitOn);
    });
  });

  container.addEventListener('click', onClick);
  return () => {
    try { unsubAiComp(); } catch {}
    try { unsubSplit(); } catch {}
    stopControlCapture();
    if (getActiveControlGame() === (gameId || '')) setActiveControlGame('');
    if (activeStartMenuApi === menuApi) activeStartMenuApi = null;
    if (autoPhoneHud) {
      autoPhoneHud.destroy();
      autoPhoneHud = null;
    }
    container.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKeyT, true);
    stopOnlineCoopMgSession();
    releaseGameOrientation();
  };
}

function syncDrawerVisuals(container, a) {
  container.querySelectorAll('[data-mg-qol-speed]').forEach((b) => {
    const active = b.getAttribute('data-mg-qol-speed') === a.speedPreset;
    b.classList.toggle('btn-gold', active);
    b.classList.toggle('btn-ghost', !active);
  });
  const badge = container.querySelector('[data-mg-qol-speed-badge]');
  if (badge) {
    badge.textContent = (SPEED_PRESET_MAP[a.speedPreset] || SPEED_PRESET_MAP.normal).label;
  }
  const labelMap = {
    autoFullscreen: (v) => `⛶ Auto-Full: ${v ? 'ON' : 'OFF'}`,
    countdown321: (v) => `🚦 3-2-1 Ready: ${v ? 'ON' : 'OFF'}`,
    visualGuides: (v) => `🎯 Visual Guides: ${v ? 'ON' : 'OFF'}`,
    metronome: (v) => `🥁 Beat Tick: ${v ? 'ON' : 'OFF'}`,
    colorblindSymbols: (v) => `👁️ High-Contrast Symbols: ${v ? 'ON' : 'OFF'}`,
    reducedShake: (v) => `🧘 Calm Camera: ${v ? 'ON' : 'OFF'}`,
    practiceMode: (v) => (v ? '🎯 Practice ON' : '🎯 Practice')
  };
  container.querySelectorAll('[data-mg-qol-toggle]').forEach((b) => {
    const k = b.getAttribute('data-mg-qol-toggle');
    const v = Boolean(a[k]);
    b.classList.toggle('btn-gold', v);
    b.classList.toggle('btn-ghost', !v);
    if (labelMap[k]) b.textContent = labelMap[k](v);
  });
  // Update timing meter visibility live if present
  container.querySelectorAll('[id$="-wrap"]').forEach((el) => {
    if (el.id.includes('timing-meter')) {
      el.style.display = a.visualGuides ? 'flex' : 'none';
    }
  });
}

// High-Contrast Shape Symbols for Colorblind & Clarity Assist (index 0..6)
export const HIGH_CONTRAST_SYMBOLS = ['●', '◆', '▲', '■', '★', '✦', '✚'];
