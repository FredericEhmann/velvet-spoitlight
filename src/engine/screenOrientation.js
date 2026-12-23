// Velvet & Spotlight — 📱🔄 UNIVERSAL AUTO-ORIENTATION ENGINE
// Automatically switches phones/tablets into the OPTIMAL orientation per game:
//   • Wide 2v2 / MOBA / Action / Split-Screen / Lawn / Wordle / Board games → LANDSCAPE (Horizontal!)
//   • Vertical Card Decks / Slay the Spire / Quiz / Story / Romance / Hub   → PORTRAIT (Vertical!)
// Dual-layer guarantee:
//   1) Hardware Native Lock: Fullscreen + screen.orientation.lock('landscape' | 'portrait')
//      (with automatic first-tap retry when the mobile browser requires a fresh gesture).
//   2) Smart Virtual-Landscape Fallback: On iOS Safari or phones with system Rotation Lock ON,
//      smoothly auto-rotates landscape-optimal games 90° edge-to-edge while keeping ALL
//      joystick, drag-to-aim skill, and canvas tap coordinates 100% pixel-accurate — and
//      instantly un-rotates the millisecond the player physically turns their phone sideways!

import { enterFullscreen } from './fullscreen.js';
import { getDeviceProfile } from './deviceProfile.js';

const OVERRIDE_KEY = 'velvet_orient_pref_v1'; // 'auto' | 'landscape' | 'portrait'

// Optimal orientation per minigame ID
export const GAME_ORIENTATION_MAP = {
  // ── HORIZONTAL / LANDSCAPE OPTIMAL (Wide 2v2 arenas, dual-thumb & side-by-side boards!) ──
  arcade_moba: 'landscape',
  arcade_bug_bomber: 'landscape',
  arcade_mvc2: 'landscape',
  arcade_contra: 'landscape',
  arcade_paperio: 'landscape',
  arcade_tetris: 'landscape',
  arcade_bejeweled: 'landscape',
  arcade_jewels: 'landscape',
  arcade_baby_puzzle: 'landscape',
  arcade_pacman_256: 'landscape',
  arcade_vase_smasher: 'landscape',
  arcade_tennis: 'landscape',
  arcade_jumprun: 'landscape',
  arcade_merienda_kitchen: 'landscape',
  arcade_heartbeat_harmony: 'landscape',
  arcade_wordle: 'landscape',
  arcade_boggle_2v2: 'landscape',
  arcade_magic_2v2: 'landscape',
  arcade_hearthstone_2v2: 'landscape',
  arcade_fifa_3d: 'landscape',
  arcade_gt_3d: 'landscape',
  arcade_f1_3d: 'landscape',
  arcade_rocket_league_3d: 'landscape',
  arcade_nba_hangtime_2v2: 'landscape',
  arcade_trackmania_3d: 'landscape',
  arcade_dust2: 'landscape',
  arcade_zerg_2v2: 'landscape',
  arcade_mario_maker: 'landscape',
  velvet_spire: 'landscape',
  spire: 'landscape',
  slay_spire: 'landscape',
  fetzer_kart: 'landscape',
  fetzer_skate: 'landscape',
  fetzer_ambush: 'landscape',
  fetzer_hangtime: 'landscape',
  fetzer_vampire: 'landscape',
  fetzer_memes: 'landscape',
  karaoke: 'landscape',
  showtime: 'landscape',
  casting_stage: 'landscape',

  // ── VERTICAL / PORTRAIT OPTIMAL (Reading, dating, quizzes & hub menus!) ──
  arcade_ilonggo_lingo: 'portrait',
  deck_battle: 'landscape',
  card_duel: 'landscape',
  quiz: 'portrait',
  trivia: 'portrait',
  dating: 'portrait',
  romance: 'portrait',
  bdsm: 'portrait',
  journal: 'portrait',
  hashtag: 'portrait',
  hub: 'any'
};

let activeDesiredOrient = 'any'; // 'landscape' | 'portrait' | 'any'
let activeLockedOrient = ''; // last hardware-attempted target while active
let lastHardwareLockAttemptAt = 0;
let pendingReleaseTimer = null;
let activeOverride = loadOverride();
let retryUnbind = null;
let resizeBound = false;

function loadOverride() {
  try {
    const v = localStorage.getItem(OVERRIDE_KEY);
    if (v === 'landscape' || v === 'portrait' || v === 'auto') return v;
  } catch {}
  return 'auto';
}

export function getOrientationOverride() {
  return activeOverride;
}

export function isPhoneOrTabletOrientationTarget() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (document.body.classList.contains('device-xbox') || document.body.classList.contains('tv-mode')) return false;
  if (document.body.classList.contains('device-phone') || document.body.classList.contains('device-tablet')) return true;
  const prof = getDeviceProfile();
  if (prof.id === 'phone' || prof.id === 'tablet') return true;
  const qs = new URLSearchParams(window.location.search).get('device');
  return qs === 'phone' || qs === 'tablet';
}

export function isPhysicalPortrait() {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth * 1.04;
}

export function isVirtualLandscapeActive() {
  if (typeof document === 'undefined') return false;
  return document.body.classList.contains('velvet-virtual-landscape');
}

// Determine the optimal orientation for ANY game ID or modal container automatically!
export function getOptimalOrientationForGame(gameId = '', container = null) {
  const key = String(gameId || '').trim().toLowerCase();
  if (key && GAME_ORIENTATION_MAP[key]) {
    return GAME_ORIENTATION_MAP[key];
  }
  // Fuzzy match for themed/story minigames
  if (/moba|kart|skate|contra|bomber|mvc|fighter|paper|tetris|jewel|bejeweled|vase|tennis|jump|kitchen|wordle|boggle|dust2|mario|maker|vampire|ambush|hangtime|speedball|memes|karaoke|rhythm|racer|spire|magic|hearthstone|fifa|gt_3d|f1_3d|zerg|rts/.test(key)) {
    return 'landscape';
  }
  if (/quiz|trivia|ilonggo|lingo|date|romance|bdsm|kink|journal|chat|story|casting_q/.test(key)) {
    return 'portrait';
  }
  // Auto-inspect canvas aspect ratio if present!
  const canvas = container?.querySelector?.('canvas.mg-canvas, canvas');
  if (canvas && canvas.width > 0 && canvas.height > 0) {
    return canvas.width / canvas.height >= 1.25 ? 'landscape' : 'portrait';
  }
  return 'portrait';
}

function getEffectiveTarget() {
  if (activeDesiredOrient === 'any') return 'any';
  if (activeOverride === 'landscape') return 'landscape';
  if (activeOverride === 'portrait') return 'portrait';
  return activeDesiredOrient;
}

function syncVirtualRotationClass() {
  if (typeof document === 'undefined') return;
  const target = getEffectiveTarget();
  const isMobile = isPhoneOrTabletOrientationTarget();
  const needVirtualLandscape = Boolean(isMobile && target === 'landscape' && isPhysicalPortrait());

  document.body.classList.toggle('velvet-virtual-landscape', needVirtualLandscape);
  document.documentElement.classList.toggle('velvet-virtual-landscape', needVirtualLandscape);
  document.body.setAttribute('data-game-orientation', target);
}

async function tryHardwareLock(target) {
  if (!isPhoneOrTabletOrientationTarget() || target === 'any') return false;
  const scr = typeof screen !== 'undefined' ? screen : null;
  if (!scr) return false;
  const lockTarget = target === 'landscape' ? 'landscape' : 'portrait';

  // Already in the desired physical orientation & hardware-locked -> do NOT re-toggle fullscreen or lock!
  const curType = String(scr.orientation?.type || '').toLowerCase();
  const alreadyMatches =
    (lockTarget === 'landscape' && (curType.startsWith('landscape') || (!isPhysicalPortrait() && activeLockedOrient === 'landscape'))) ||
    (lockTarget === 'portrait' && (curType.startsWith('portrait') || (isPhysicalPortrait() && activeLockedOrient === 'portrait')));
  if (alreadyMatches && activeLockedOrient === lockTarget) {
    syncVirtualRotationClass();
    return true;
  }

  // Throttle repeated lock attempts within 750ms so rapid UI clicks / card plays NEVER oscillate orientation!
  const now = Date.now();
  if (activeLockedOrient === lockTarget && now - lastHardwareLockAttemptAt < 750) {
    syncVirtualRotationClass();
    return true;
  }
  lastHardwareLockAttemptAt = now;

  try {
    // Only request fullscreen if not already in fullscreen (avoids blinking/dropping orientation on Android Chrome!)
    const fsEl = typeof document !== 'undefined' ? (document.fullscreenElement || document.webkitFullscreenElement) : null;
    if (!fsEl) {
      await enterFullscreen({ preferImmersive: false });
    }
  } catch {}

  try {
    if (scr.orientation && typeof scr.orientation.lock === 'function') {
      await scr.orientation.lock(lockTarget);
      activeLockedOrient = lockTarget;
      syncVirtualRotationClass();
      return true;
    }
    const legacy = scr.lockOrientation || scr.mozLockOrientation || scr.msLockOrientation;
    if (typeof legacy === 'function') {
      const ok = Boolean(legacy.call(scr, lockTarget));
      if (ok) activeLockedOrient = lockTarget;
      syncVirtualRotationClass();
      return ok;
    }
  } catch {
    // Hardware lock unavailable/blocked (e.g., iOS Safari or OS Rotation Lock) -> Virtual fallback handles it seamlessly!
  }
  syncVirtualRotationClass();
  return false;
}

function clearRetryListener() {
  if (typeof retryUnbind === 'function') {
    retryUnbind();
    retryUnbind = null;
  }
}

function bindResizeSync() {
  if (resizeBound || typeof window === 'undefined') return;
  resizeBound = true;
  const onChange = () => {
    syncVirtualRotationClass();
  };
  window.addEventListener('resize', onChange, { passive: true });
  window.addEventListener('orientationchange', onChange, { passive: true });
  try {
    screen?.orientation?.addEventListener?.('change', onChange);
  } catch {}
}

// Activate the optimal screen orientation when a game starts!
// Accepts EITHER 'landscape' | 'portrait' | 'any' OR any gameId (auto-resolved via GAME_ORIENTATION_MAP!).
// Strictly idempotent: calling again with the same effective orientation on card plays / re-renders is a 0ms NO-OP!
export function applyGameOrientation(preferred = 'landscape', container = null) {
  bindResizeSync();
  // Cancel any pending deferred release from a same-frame re-render (e.g. Slay the Spire card play or Lobby -> Match!)
  if (pendingReleaseTimer) {
    clearTimeout(pendingReleaseTimer);
    pendingReleaseTimer = null;
  }

  const raw = String(preferred || '').trim().toLowerCase();
  const resolved =
    raw === 'landscape' || raw === 'portrait' || raw === 'any'
      ? raw
      : getOptimalOrientationForGame(raw, container);

  const prevDesired = activeDesiredOrient;
  activeDesiredOrient = resolved;

  if (!isPhoneOrTabletOrientationTarget()) {
    syncVirtualRotationClass();
    return;
  }

  const target = getEffectiveTarget();
  syncVirtualRotationClass();

  if (target === 'any') {
    clearRetryListener();
    if (activeLockedOrient) {
      activeLockedOrient = '';
      try { screen?.orientation?.unlock?.(); } catch {}
    }
    return;
  }

  // Strictly idempotent: if already locked/requested for this exact target orientation, DO NOT re-lock or re-toggle!
  if (prevDesired === resolved && activeLockedOrient === target) {
    return;
  }

  clearRetryListener();

  // Attempt immediate hardware lock within the launching tap gesture
  tryHardwareLock(target).then((locked) => {
    if (locked || activeDesiredOrient === 'any') return;
    // Wait for a completed click/tap (never mid-drag pointerdown!) so we NEVER interrupt joystick or map scrolling!
    const onFirstTap = () => {
      clearRetryListener();
      const curTarget = getEffectiveTarget();
      if (curTarget !== 'any') tryHardwareLock(curTarget);
    };
    window.addEventListener('click', onFirstTap, { passive: true, once: true });
    retryUnbind = () => window.removeEventListener('click', onFirstTap);
  });
}

// Release lock & virtual rotation when exiting a game back to the main Hub!
// Deferred by 140ms by default so same-frame re-renders (card plays, lobby -> match transitions)
// cancel the unlock seamlessly and NEVER cause portrait <-> landscape blinking!
export function releaseGameOrientation({ immediate = false } = {}) {
  const performRelease = () => {
    pendingReleaseTimer = null;
    clearRetryListener();
    activeDesiredOrient = 'any';
    activeLockedOrient = '';
    if (typeof document !== 'undefined') {
      document.body.classList.remove('velvet-virtual-landscape');
      document.documentElement.classList.remove('velvet-virtual-landscape');
      document.body.removeAttribute('data-game-orientation');
    }
    try {
      screen?.orientation?.unlock?.();
    } catch {}
  };

  if (pendingReleaseTimer) {
    clearTimeout(pendingReleaseTimer);
    pendingReleaseTimer = null;
  }
  if (immediate) {
    performRelease();
  } else {
    pendingReleaseTimer = setTimeout(performRelease, 140);
  }
}

// Cycle user preference inside the Start Menu: Auto -> Horizontal -> Vertical -> Auto
export function cycleOrientationOverride() {
  const order = ['auto', 'landscape', 'portrait'];
  const next = order[(order.indexOf(activeOverride) + 1) % order.length];
  activeOverride = next;
  try { localStorage.setItem(OVERRIDE_KEY, next); } catch {}
  if (activeDesiredOrient !== 'any') {
    applyGameOrientation(activeDesiredOrient);
  } else {
    syncVirtualRotationClass();
  }
  return activeOverride;
}

export function getOrientationButtonLabel() {
  const target = getEffectiveTarget();
  const modeTxt = target === 'landscape' ? 'Horizontal' : target === 'portrait' ? 'Vertical' : 'Free';
  if (activeOverride === 'auto') return `📱 Auto (${modeTxt})`;
  if (activeOverride === 'landscape') return '📱 Force Horizontal';
  return '📱 Force Vertical';
}

// =========================================================================
// 🎯 ROTATION-AWARE POINTER & CANVAS COORDINATE HELPERS (100% PIXEL-EXACT!)
// =========================================================================

// Converts screen-space pointer (clientX, clientY) into logical canvas (x, y),
// automatically compensating when CSS Virtual Landscape (rotate 90deg) is active!
export function mapClientToCanvas(canvas, clientX, clientY, logicalW = null, logicalH = null) {
  const rect = canvas.getBoundingClientRect();
  const cw = logicalW || canvas.width || 1;
  const ch = logicalH || canvas.height || 1;
  if (isVirtualLandscapeActive()) {
    // Container rotated +90deg CW:
    //   local X (0..cw) runs along screen Top -> Bottom (rect.top .. rect.bottom)
    //   local Y (0..ch) runs along screen Right -> Left (rect.right .. rect.left)
    const x = ((clientY - rect.top) / Math.max(1, rect.height)) * cw;
    const y = ((rect.right - clientX) / Math.max(1, rect.width)) * ch;
    return { x, y, rect };
  }
  const x = ((clientX - rect.left) / Math.max(1, rect.width)) * cw;
  const y = ((clientY - rect.top) / Math.max(1, rect.height)) * ch;
  return { x, y, rect };
}

// Converts screen-space drag vector (dx, dy) into local game vector (dx, dy)
export function mapScreenDeltaToLocal(dx, dy) {
  if (isVirtualLandscapeActive()) {
    return { dx: dy, dy: -dx };
  }
  return { dx, dy };
}

// Converts a pointer inside a rotated container rect into local CSS (x, y, width, height)
export function mapClientToLocalZone(rect, clientX, clientY) {
  if (isVirtualLandscapeActive()) {
    return {
      x: clientY - rect.top,
      y: rect.right - clientX,
      width: rect.height,
      height: rect.width
    };
  }
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
    width: rect.width,
    height: rect.height
  };
}
