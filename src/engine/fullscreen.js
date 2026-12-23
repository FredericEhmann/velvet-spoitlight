// Velvet & Spotlight — ⛶ Universal Any-Device Fullscreen Helper
// Works seamlessly across Desktop PC, Xbox Series S Edge, Android Chrome/Edge,
// iOS Safari, and embedded/TV browsers (with timeout-safe Native -> Immersive fallback!).

export function isNativeFullscreen() {
  return Boolean(
    document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
  );
}

export function isImmersiveFallbackActive() {
  return Boolean(document.body?.classList.contains('velvet-immersive-fs'));
}

export function isFullscreenActive() {
  return isNativeFullscreen() || isImmersiveFallbackActive();
}

export function syncFullscreenButtons() {
  const active = isFullscreenActive();
  const modeLabel = isNativeFullscreen() ? 'Native' : isImmersiveFallbackActive() ? 'Immersive' : 'Off';
  document.body?.classList.toggle('velvet-fs-active', active);

  document.querySelectorAll('#btn-fullscreen, [data-toggle-fullscreen]').forEach((btn) => {
    const compact = btn.hasAttribute('data-fs-compact');
    btn.textContent = active ? (compact ? '🗗 Exit' : '🗗 Exit Full') : compact ? '⛶ Full' : '⛶ Fullscreen';
    btn.title = active
      ? `Exit Fullscreen (${modeLabel} mode active · Press ESC)`
      : 'Go Fullscreen on any device (PC, Xbox TV, Phone & Tablet)';
    btn.classList.toggle('btn-gold', active);
    btn.classList.toggle('btn-ghost', !active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function raceTimeout(promise, ms = 260) {
  if (!promise || typeof promise.then !== 'function') return Promise.resolve();
  return Promise.race([
    promise.catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, ms))
  ]);
}

export async function enterFullscreen({ preferImmersive = false } = {}) {
  if (isFullscreenActive()) {
    syncFullscreenButtons();
    return { active: true, mode: isNativeFullscreen() ? 'native' : 'immersive' };
  }
  // On Xbox Series S / Smart TV browsers, native requestFullscreen() triggers a 1-3s black HDMI/compositor mode switch.
  // Use instant zero-flicker CSS immersive fullscreen automatically on Xbox/TV unless the user explicitly clicks Fullscreen!
  const isXboxOrTv = Boolean(
    document.body?.classList.contains('device-xbox') || document.body?.classList.contains('tv-mode')
  );
  if (preferImmersive && isXboxOrTv) {
    document.documentElement?.classList.add('velvet-immersive-fs');
    document.body?.classList.add('velvet-immersive-fs');
    syncFullscreenButtons();
    return { active: true, mode: 'immersive' };
  }
  const el = document.documentElement;
  const reqFn =
    el?.requestFullscreen ||
    el?.webkitRequestFullscreen ||
    el?.mozRequestFullScreen ||
    el?.msRequestFullscreen;

  if (typeof reqFn === 'function' && document.fullscreenEnabled !== false) {
    try {
      await raceTimeout(reqFn.call(el, { navigationUI: 'hide' }), 260);
      if (isNativeFullscreen()) {
        syncFullscreenButtons();
        return { active: true, mode: 'native' };
      }
    } catch {
      try {
        await raceTimeout(reqFn.call(el), 260);
        if (isNativeFullscreen()) {
          syncFullscreenButtons();
          return { active: true, mode: 'native' };
        }
      } catch {}
    }
  }

  document.documentElement?.classList.add('velvet-immersive-fs');
  document.body?.classList.add('velvet-immersive-fs');
  try {
    window.scrollTo(0, 1);
  } catch {}
  syncFullscreenButtons();
  return { active: true, mode: 'immersive' };
}

export async function toggleFullscreen() {
  // 1. Exit Fullscreen if currently active
  if (isFullscreenActive()) {
    if (isNativeFullscreen()) {
      try {
        const exitFn =
          document.exitFullscreen ||
          document.webkitExitFullscreen ||
          document.mozCancelFullScreen ||
          document.msExitFullscreen;
        if (typeof exitFn === 'function') {
          await raceTimeout(exitFn.call(document), 240);
        }
      } catch {}
    }
    document.body?.classList.remove('velvet-immersive-fs');
    document.documentElement?.classList.remove('velvet-immersive-fs');
    syncFullscreenButtons();
    return { active: false, mode: 'none' };
  }
  return enterFullscreen();
}

let fsListenersBound = false;
export function initFullscreenListeners() {
  if (fsListenersBound) return;
  fsListenersBound = true;
  ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach((ev) => {
    document.addEventListener(ev, () => {
      if (!isNativeFullscreen()) {
        document.body?.classList.remove('velvet-immersive-fs');
        document.documentElement?.classList.remove('velvet-immersive-fs');
      }
      syncFullscreenButtons();
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isImmersiveFallbackActive() && !isNativeFullscreen()) {
      const modalOpen = !document.getElementById('modal-root')?.classList.contains('hidden');
      if (!modalOpen) {
        document.body?.classList.remove('velvet-immersive-fs');
        document.documentElement?.classList.remove('velvet-immersive-fs');
        syncFullscreenButtons();
      }
    }
  });
  syncFullscreenButtons();
}
