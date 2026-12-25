// Velvet & Spotlight — 📐🖥️📱🎮 UNIVERSAL ACTIVE MINIGAME VIEWPORT MAXIMIZER
// Ensures EVERY active minigame (3D WebGL, 2D Canvas, and Card/Board DOM games) uses
// as much of the screen as physically possible across ALL device forms:
//   • Desktop PC & Ultrawide Monitors (breaks out of narrow 1340px / 68dvh caps!)
//   • Xbox Series S / Living-Room TVs (true edge-to-edge full-bleed stage!)
//   • Tablets & Phones in Landscape, Portrait & Virtual-Landscape modes!
// Guarantees:
//   • Exact aspect-ratio preservation (zero stretching, zero clipping!)
//   • 1:1 pixel-exact `getBoundingClientRect()` (all touch swipes, clicks & aiming stay exact!)
//   • Zero oscillation / resize loops (measures fixed stage clientWidth/clientHeight, >=2px hysteresis!)
//   • Scrollable lobbies & pickers (Arcade Hub, Turismo/FIFA/F1/Spire/HS/MTG lobbies) remain freely scrollable!

let _inited = false;
let _rafFit = null;
let _lastFitSig = '';
let _pollTimer = null;
let _selfResizing = false;

const DYNAMIC_WEBGL_CANVAS_IDS = new Set([
  'rl-gl-canvas',
  'nbah-gl-canvas',
  'sc-gl-canvas',
  'tm-gl-canvas',
  'cs3d-gl-canvas'
]);

const NON_GAME_MODAL_SELECTOR = [
  '.arcade-hub-modal',
  '#arcade-hub-search',
  '.ai-picker-grid',
  '.spoken-lang-grid',
  '#btn-close-real-tasks',
  '.sts2-lobby-modal',
  '.mlbb-draft-modal',
  '.hs2-select-root',
  '.mtg2-select-root',
  '.mvc2-select-card',
  '[data-casting-studio-3d]'
].join(',');

function isElementVisible(el) {
  if (!el || !el.isConnected) return false;
  const st = getComputedStyle(el);
  if (st.display === 'none' || st.visibility === 'hidden') return false;
  return true;
}

function isFloatingOverlay(el) {
  const st = getComputedStyle(el);
  return st.position === 'absolute' || st.position === 'fixed';
}

function findPrimaryGameCanvas(card) {
  const canvases = Array.from(card.querySelectorAll('canvas'));
  let best = null;
  let bestScore = 0;
  for (const c of canvases) {
    if (c.id === 'velvet-game-fx-canvas' || c.id === 'velvet-hollywood-fx-canvas') continue;
    if (!isElementVisible(c)) continue;
    const nw = Number(c.width) || 0;
    const nh = Number(c.height) || 0;
    // Ignore tiny icon/minimap/preview canvases (e.g. 64x64 or 180x80)
    if (nw < 260 || nh < 140) continue;
    const isGl = c.dataset?.velvetWebgl === '1';
    const score = nw * nh * (isGl ? 1.5 : 1.0);
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

function resolveStageTarget(card, mainCanvas) {
  // Walk up from mainCanvas to find the direct child of `card` that holds the canvas!
  let cur = mainCanvas;
  while (cur && cur.parentElement && cur.parentElement !== card) {
    cur = cur.parentElement;
  }
  if (!cur || cur.parentElement !== card) return { target: mainCanvas, isWrapper: false };
  if (cur === mainCanvas) return { target: mainCanvas, isWrapper: false };

  // Check whether `cur` is a clean stage wrapper (e.g. stacked glCanvas+hudCanvas, or `.mm-stage-wrap`)
  // vs a multi-column panel holding side-by-side non-canvas UI!
  const nonCanvasInFlow = Array.from(cur.children).filter((ch) => {
    if (ch.tagName === 'CANVAS') return false;
    if (!isElementVisible(ch)) return false;
    return !isFloatingOverlay(ch);
  });
  if (nonCanvasInFlow.length === 0) {
    return { target: cur, isWrapper: true };
  }
  return { target: mainCanvas, isWrapper: false };
}

function isActiveDomBattleGame(card) {
  if (!card) return false;
  if (card.matches('.sts2-run-stage, .hs2-battle-stage, .mtg2-battle-stage')) return true;
  if (card.querySelector('.sts2-run-stage, .hs2-battle-stage, .hs2-board, .mtg2-board, .chess-board, .sudoku-grid, .wordle-grid, .vl-stage, .ilonggo-stage')) {
    return true;
  }
  // Creature Crush / Petty Ungodliness active matches (not deck/lobby select!)
  if (card.querySelector('.cc-board, .cc-field, .pu-board, .pu-lanes')) return true;
  return false;
}

function clearMaxClasses() {
  if (typeof document === 'undefined' || !document.body) return;
  document.body.classList.remove('velvet-game-max-canvas', 'velvet-game-max-dom');
  document.querySelectorAll('.velvet-game-max-canvas, .velvet-game-max-dom').forEach((el) => {
    el.classList.remove('velvet-game-max-canvas', 'velvet-game-max-dom');
  });
  _lastFitSig = '';
}

function applyFitNow() {
  _rafFit = null;
  if (typeof document === 'undefined' || !document.body) return;

  const modal = document.getElementById('modal-root');
  if (!modal || modal.classList.contains('hidden')) {
    clearMaxClasses();
    return;
  }

  const card = modal.querySelector('.modal-card, .hs2-root, .mtg2-root');
  if (!card) {
    clearMaxClasses();
    return;
  }

  // Never constrain or override scrolling on browsers, pickers, or selection lobbies!
  if (card.matches(NON_GAME_MODAL_SELECTOR) || card.querySelector(NON_GAME_MODAL_SELECTOR)) {
    // Exception: if a live gameplay canvas is mounted alongside a lobby switcher inside the same card, fit it!
    const liveCanvas = findPrimaryGameCanvas(card);
    if (!liveCanvas) {
      clearMaxClasses();
      return;
    }
  }

  const mainCanvas = findPrimaryGameCanvas(card);
  if (mainCanvas) {
    document.body.classList.add('velvet-game-max-canvas');
    document.body.classList.remove('velvet-game-max-dom');
    card.classList.add('velvet-game-max-canvas');
    card.classList.remove('velvet-game-max-dom');

    const { target, isWrapper } = resolveStageTarget(card, mainCanvas);

    // Measure FIXED outer interior space by walking EVERY ancestor from `target` up to `card`!
    // This guarantees nested shells like SC2/WC3 `.zerg-rts-shell` (with `.zerg-topbar`, `.zerg-cg-strip`,
    // `.zerg-console` Minimap + Command Card, and `.rts-action-hud`) NEVER overflow or clip offscreen!
    let usedW = 0;
    let usedH = 0;
    let cur = target;
    while (cur && cur !== card) {
      const parent = cur.parentElement;
      if (!parent) break;
      const pCs = getComputedStyle(parent);
      const isCard = parent === card;
      const pPadX =
        (parseFloat(pCs.paddingLeft) || 0) +
        (parseFloat(pCs.paddingRight) || 0) +
        (isCard ? 0 : (parseFloat(pCs.borderLeftWidth) || 0) + (parseFloat(pCs.borderRightWidth) || 0));
      const pPadY =
        (parseFloat(pCs.paddingTop) || 0) +
        (parseFloat(pCs.paddingBottom) || 0) +
        (isCard ? 0 : (parseFloat(pCs.borderTopWidth) || 0) + (parseFloat(pCs.borderBottomWidth) || 0));
      const pGapY = parseFloat(pCs.rowGap || pCs.gap) || 0;
      // Never subtract `margin: auto` centering space from `target` (that would shrink the canvas on every re-fit pass!)
      const curCs = getComputedStyle(cur);
      const curMY =
        cur === target
          ? 0
          : (parseFloat(curCs.marginTop) || 0) + (parseFloat(curCs.marginBottom) || 0);
      usedW += pPadX;
      usedH += pPadY + curMY;

      const isRowFlex = pCs.display.includes('flex') && !pCs.flexDirection.startsWith('column');
      let visSibs = 0;
      for (const sib of Array.from(parent.children)) {
        if (sib === cur || !isElementVisible(sib) || isFloatingOverlay(sib)) continue;
        const sCs = getComputedStyle(sib);
        if (isRowFlex) {
          const sMX = (parseFloat(sCs.marginLeft) || 0) + (parseFloat(sCs.marginRight) || 0);
          usedW += sib.offsetWidth + sMX;
        } else {
          const sMY = (parseFloat(sCs.marginTop) || 0) + (parseFloat(sCs.marginBottom) || 0);
          usedH += sib.offsetHeight + sMY;
          visSibs += 1;
        }
      }
      if (!isRowFlex && visSibs > 0) {
        usedH += visSibs * pGapY;
      }
      cur = parent;
    }

    const availW = Math.max(220, card.clientWidth - usedW - 2);
    const availH = Math.max(150, card.clientHeight - usedH - 2);

    const natW = Math.max(1, Number(mainCanvas.width) || 1280);
    const natH = Math.max(1, Number(mainCanvas.height) || 720);
    const isDynamicWebGl = isWrapper && DYNAMIC_WEBGL_CANVAS_IDS.has(mainCanvas.id);
    let fitW;
    let fitH;
    if (isDynamicWebGl) {
      // Dynamic-aspect 3D WebGL games (Rocket League, NBA Hangtime, Soul Calibur, Trackmania)
      // dynamically project to any aspect ratio -> fill 100% edge-to-edge with zero black bars!
      fitW = Math.max(240, Math.floor(availW));
      fitH = Math.max(160, Math.floor(availH));
    } else {
      const scale = Math.min(availW / natW, availH / natH);
      fitW = Math.max(200, Math.floor(natW * scale));
      fitH = Math.max(120, Math.floor(natH * scale));
    }

    const sig = `${target.id || target.className}:${fitW}x${fitH}:${isWrapper ? 1 : 0}`;
    if (sig !== _lastFitSig) {
      // Hysteresis check against 1-2px oscillation
      const prevW = parseFloat(target.dataset.velvetFitW || '0') || 0;
      const prevH = parseFloat(target.dataset.velvetFitH || '0') || 0;
      if (Math.abs(fitW - prevW) >= 2 || Math.abs(fitH - prevH) >= 2 || prevW === 0) {
        target.dataset.velvetFitW = String(fitW);
        target.dataset.velvetFitH = String(fitH);
        if (isDynamicWebGl) {
          target.style.setProperty('aspect-ratio', 'auto', 'important');
        }
        target.style.setProperty('width', `${fitW}px`, 'important');
        target.style.setProperty('height', `${fitH}px`, 'important');
        target.style.setProperty('max-width', '100%', 'important');
        target.style.setProperty('max-height', 'none', 'important');
        target.style.setProperty('flex', '0 0 auto', 'important');
        target.style.setProperty('margin', 'auto', 'important');

        if (isWrapper) {
          Array.from(target.querySelectorAll('canvas')).forEach((c) => {
            if (c.id === 'velvet-game-fx-canvas') return;
            c.style.setProperty('width', '100%', 'important');
            c.style.setProperty('height', '100%', 'important');
            c.style.setProperty('max-width', '100%', 'important');
            c.style.setProperty('max-height', '100%', 'important');
          });
          if (isDynamicWebGl) {
            _selfResizing = true;
            try { window.dispatchEvent(new Event('resize')); } catch {}
            setTimeout(() => { _selfResizing = false; }, 30);
          }
        }
      }
      _lastFitSig = sig;
    }
    return;
  }

  // Active Card / Board DOM Game (full-width expansion while keeping smooth scrolling!)
  if (isActiveDomBattleGame(card)) {
    document.body.classList.remove('velvet-game-max-canvas');
    document.body.classList.add('velvet-game-max-dom');
    card.classList.remove('velvet-game-max-canvas');
    card.classList.add('velvet-game-max-dom');
    _lastFitSig = 'dom';
    return;
  }

  clearMaxClasses();
}

export function scheduleGameViewportFit() {
  if (_rafFit) return;
  _rafFit = requestAnimationFrame(applyFitNow);
}

export function initGameViewportFitter() {
  if (_inited || typeof document === 'undefined') return;
  _inited = true;

  const modal = document.getElementById('modal-root');
  if (modal) {
    // Shallow observer on #modal-root (NO subtree:true attribute storm on every DOM score/timer tick!)
    const mo = new MutationObserver(() => {
      _lastFitSig = '';
      scheduleGameViewportFit();
      // Re-fit one frame later once newly mounted toolbars/headers settle
      setTimeout(scheduleGameViewportFit, 90);
    });
    mo.observe(modal, { attributes: true, attributeFilter: ['class'], childList: true });
  }

  window.addEventListener('resize', () => {
    if (_selfResizing) return;
    _lastFitSig = '';
    scheduleGameViewportFit();
  }, { passive: true });
  window.addEventListener('orientationchange', () => {
    _lastFitSig = '';
    setTimeout(scheduleGameViewportFit, 120);
  }, { passive: true });

  // Gentle 1200ms safety check ONLY while an actual game modal (not Arcade browser!) is visible
  _pollTimer = setInterval(() => {
    if (document.hidden) return;
    const m = document.getElementById('modal-root');
    if (m && !m.classList.contains('hidden')) {
      if (m.querySelector('.arcade-hub-modal, #arcade-hub-search')) return;
      scheduleGameViewportFit();
    } else if (document.body.classList.contains('velvet-game-max-canvas') || document.body.classList.contains('velvet-game-max-dom')) {
      clearMaxClasses();
    }
  }, 1200);

  window.__gameViewportStatus = () => {
    const m = document.getElementById('modal-root');
    const c = m && !m.classList.contains('hidden') ? findPrimaryGameCanvas(m) : null;
    const r = c ? c.getBoundingClientRect() : null;
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    return {
      mode: document.body.classList.contains('velvet-game-max-canvas')
        ? 'canvas_live'
        : document.body.classList.contains('velvet-game-max-dom')
          ? 'dom_live'
          : 'idle',
      viewport: { vw, vh },
      canvasRect: r ? { w: Math.round(r.width), h: Math.round(r.height), fillW: `${Math.round((r.width / vw) * 100)}%`, fillH: `${Math.round((r.height / vh) * 100)}%` } : null
    };
  };
}
