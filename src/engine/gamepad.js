// Velvet & Spotlight — Universal Gamepad & Console Controller Engine (1 or 2 Controllers!)
// Works with Xbox, PlayStation DualSense, Switch Pro, Steam Deck, Smart TV browsers & Bluetooth pads.
// Supports spatial D-Pad / Stick navigation, LB/RB tab cycling, Start/Select shortcuts, and Dual-Player Co-Op Minigames!

import { remapLivePadState, remapXboxButtonForActiveGame } from './controlBindings.js';

// Universal Controller Family Detection (PS5 DualSense, PS4 DualShock, Nintendo Switch Pro, Xbox, Generic HID)
export function detectControllerFamily(rawId = '') {
  const s = String(rawId || '').toLowerCase();
  if (/dualsense|0ce6|0df2|ps5|playstation\s*5/.test(s)) return { family: 'ps5', label: 'PS5 DualSense', icon: '🎮' };
  if (/dualshock|054c|05c4|09cc|ps4|playstation/.test(s)) return { family: 'ps4', label: 'PS4 DualShock', icon: '🎮' };
  if (/nintendo|switch|pro controller|joy-con|057e|2009/.test(s)) return { family: 'switch', label: 'Switch Pro', icon: '🎮' };
  if (/xbox|xinput|045e/.test(s)) return { family: 'xbox', label: 'Xbox Pad', icon: '🎮' };
  if (/8bitdo|stadia|luna|backbone|steam|deck|logitech|dual\s*action|f310|f710/.test(s)) return { family: 'generic', label: 'Pro Controller', icon: '🎮' };
  return { family: 'generic', label: 'Controller', icon: '🎮' };
}

// Normalizes BOTH standard Gamepad API pads AND non-standard DirectInput/Bluetooth pads (e.g. PS5 DualSense / PS4 / Switch Pro in Firefox/Safari/Linux/Android!)
function normalizeRawPad(pad) {
  if (!pad) return null;
  const info = detectControllerFamily(pad.id);
  const isStd = pad.mapping === 'standard';
  const btns = pad.buttons || [];
  const axes = pad.axes || [];
  const bVal = (idx) => {
    const b = btns[idx];
    if (!b) return 0;
    if (typeof b.value === 'number' && b.value > 0) return b.value;
    return b.pressed ? 1 : 0;
  };
  const bDown = (idx) => bVal(idx) > 0.38;

  let lx = axes[0] || 0;
  let ly = axes[1] || 0;
  let rx = axes[2] || 0;
  let ry = axes[3] || 0;
  let a = bDown(0);
  let b = bDown(1);
  let x = bDown(2);
  let y = bDown(3);
  let lb = bDown(4);
  let rb = bDown(5);
  let ltVal = bVal(6);
  let rtVal = bVal(7);
  let view = bDown(8);
  let pause = bDown(9);
  let up = bDown(12);
  let down = bDown(13);
  let left = bDown(14);
  let right = bDown(15);

  if (!isStd) {
    // Non-standard DirectInput / Raw HID layout common on PS5 DualSense & PS4 over Bluetooth/USB!
    if (info.family === 'ps5' || info.family === 'ps4') {
      // DirectInput PlayStation order: 0=Square(X), 1=Cross(A), 2=Circle(B), 3=Triangle(Y), 4=L1, 5=R1, 6=L2, 7=R2, 8=Share, 9=Options
      x = bDown(0);
      a = bDown(1);
      b = bDown(2);
      y = bDown(3);
      if (axes.length >= 6) {
        rx = axes[2] || 0;
        ry = axes[5] || 0;
        ltVal = Math.max(ltVal, clamp01(((axes[3] ?? -1) + 1) * 0.5));
        rtVal = Math.max(rtVal, clamp01(((axes[4] ?? -1) + 1) * 0.5));
      }
    }
    // Decode Hat-Switch Axis 9 (standard DirectInput 8-way D-Pad encoding on PS5/PS4/Switch/Logitech!)
    const hat = axes.length >= 10 ? axes[9] : null;
    if (typeof hat === 'number' && hat >= -1.05 && hat <= 1.05) {
      if (hat <= -0.9) { up = true; }
      else if (hat <= -0.6) { up = true; right = true; }
      else if (hat <= -0.3) { right = true; }
      else if (hat <= 0.05) { down = true; right = true; }
      else if (hat <= 0.35) { down = true; }
      else if (hat <= 0.65) { down = true; left = true; }
      else if (hat <= 0.9) { left = true; }
      else if (hat <= 1.05) { up = true; left = true; }
    }
  }
  const lt = ltVal > 0.35;
  const rt = rtVal > 0.35;
  const normBtns = [a, b, x, y, lb, rb, lt, rt, view, pause, bDown(10), bDown(11), up, down, left, right];
  return {
    info,
    lx, ly, rx, ry,
    a, b, x, y, lb, rb, lt, rt, ltVal, rtVal,
    view, pause, up, down, left, right,
    normBtns
  };
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

class UniversalGamepadEngine {
  constructor() {
    this.connected = [];
    this.prevButtons = new Map();
    this.dirHoldState = new Map(); // slot -> { dir, downAt, lastRepeatAt }
    this.uiDirHoldState = new Map(); // slot -> { dir, downAt, lastRepeatAt } for crisp menu D-Pad/Stick nav!
    this.rsHoldState = new Map();  // slot -> last right-stick flick dir
    this.lastMoveTs = 0;
    this.focusedEl = null;
    this.minigameHandler = null; // (playerIndex: 0|1, buttonName: string) => boolean|void
    this.minigameOptions = { dasMs: 165, arrMs: 65, consumeRb: false, noRepeatDirs: [], rightStickFlick: false, suppressRightStickScroll: false };
    this.uiCallbacks = {
      onTabStep: null,
      onBack: null,
      onSwitchPlayer: null,
      onNextWeek: null,
      onStatusChange: null,
      onFirstInput: null
    };
    this.hasInput = false;
    this.raf = null;
    this._idleTimer = null;
    this.buttonCaptureCb = null;
    this.virtualTouch = {
      active: false,
      lx: 0,
      ly: 0,
      rx: 0,
      ry: 0,
      a: false,
      b: false,
      x: false,
      y: false,
      lb: false,
      rb: false,
      lt: false,
      rt: false
    };
  }

  setButtonCaptureCallback(fn) {
    this.buttonCaptureCb = typeof fn === 'function' ? fn : null;
  }

  isCapturingButton() {
    return typeof this.buttonCaptureCb === 'function';
  }

  setVirtualTouchStick(lx = 0, ly = 0) {
    this.virtualTouch.lx = Math.max(-1, Math.min(1, Number(lx) || 0));
    this.virtualTouch.ly = Math.max(-1, Math.min(1, Number(ly) || 0));
    this.virtualTouch.active =
      Math.abs(this.virtualTouch.lx) > 0.02 ||
      Math.abs(this.virtualTouch.ly) > 0.02 ||
      Math.abs(this.virtualTouch.rx) > 0.02 ||
      Math.abs(this.virtualTouch.ry) > 0.02;
  }

  setVirtualTouchAim(rx = 0, ry = 0) {
    this.virtualTouch.rx = Math.max(-1, Math.min(1, Number(rx) || 0));
    this.virtualTouch.ry = Math.max(-1, Math.min(1, Number(ry) || 0));
    this.virtualTouch.active = true;
  }

  setVirtualTouchButton(btn, down = true, fireTap = true) {
    const key = String(btn || '').toLowerCase();
    if (key in this.virtualTouch) {
      this.virtualTouch[key] = Boolean(down);
    }
    if (down && fireTap && typeof this.minigameHandler === 'function') {
      try {
        this.minigameHandler(0, String(btn || '').toUpperCase());
      } catch {}
    }
  }

  clearVirtualTouch() {
    this.virtualTouch = {
      active: false,
      lx: 0,
      ly: 0,
      rx: 0,
      ry: 0,
      a: false,
      b: false,
      x: false,
      y: false,
      lb: false,
      rb: false,
      lt: false,
      rt: false
    };
  }

  init(callbacks = {}) {
    Object.assign(this.uiCallbacks, callbacks);
    window.addEventListener('gamepadconnected', () => {
      this.refreshConnected();
      this.startLoop();
    });
    window.addEventListener('gamepaddisconnected', () => this.refreshConnected());
    // Clear gamepad focus ring cleanly whenever the user touches or moves a mouse
    window.addEventListener('pointerdown', () => this.clearFocus(), { passive: true });
    // Ensure native keyboard/Xbox-Edge focus on a card button also reveals the ENTIRE Row-1 card!
    document.addEventListener('focusin', (e) => {
      if (e.target?.closest?.('.arcade-game-card')) this.ensureCardVisible(e.target);
    });
    this.refreshConnected();
    this.startLoop();
  }

  setMinigameHandler(fn, options = {}) {
    this.minigameHandler = fn;
    this.minigameOptions = {
      dasMs: typeof options.dasMs === 'number' ? options.dasMs : 165,
      arrMs: typeof options.arrMs === 'number' ? options.arrMs : 65,
      consumeRb: Boolean(options.consumeRb),
      noRepeatDirs: Array.isArray(options.noRepeatDirs) ? options.noRepeatDirs : [],
      rightStickFlick: Boolean(options.rightStickFlick),
      suppressRightStickScroll: Boolean(options.suppressRightStickScroll)
    };
    this.dirHoldState.clear();
    this.rsHoldState.clear();
    if (!fn) this.clearVirtualTouch();
  }

  // Real 60fps continuous analog stick + held button reader for buttery-smooth console & phone touch physics!
  poll(slotIdx = 0) {
    return this.getLivePad(slotIdx);
  }

  getLivePad(slotIdx = 0) {
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    const pad = pads[slotIdx];
    const vt = slotIdx === 0 ? this.virtualTouch : null;
    const vtHas = Boolean(
      vt &&
        (Math.abs(vt.lx) > 0.02 ||
          Math.abs(vt.ly) > 0.02 ||
          Math.abs(vt.rx) > 0.02 ||
          Math.abs(vt.ry) > 0.02 ||
          vt.a || vt.b || vt.x || vt.y || vt.lb || vt.rb || vt.lt || vt.rt)
    );
    if (!pad) {
      const lx = vt ? vt.lx : 0;
      const ly = vt ? vt.ly : 0;
      const rx = vt ? vt.rx : 0;
      const ry = vt ? vt.ry : 0;
      return {
        connected: vtHas,
        lx,
        ly,
        rx,
        ry,
        up: ly < -0.32,
        down: ly > 0.32,
        left: lx < -0.32,
        right: lx > 0.32,
        a: Boolean(vt?.a),
        b: Boolean(vt?.b),
        x: Boolean(vt?.x),
        y: Boolean(vt?.y),
        lb: Boolean(vt?.lb),
        rb: Boolean(vt?.rb),
        lt: Boolean(vt?.lt),
        rt: Boolean(vt?.rt),
        ltVal: vt?.lt ? 1 : 0,
        rtVal: vt?.rt ? 1 : 0
      };
    }
    const deadzone = (v, dz = 0.16) => {
      if (Math.abs(v) < dz) return 0;
      const sign = Math.sign(v);
      const norm = (Math.abs(v) - dz) / (1 - dz);
      // Gentle cubic-linear blend for pinpoint micro-control + crisp full-tilt speed!
      return sign * (norm * 0.55 + norm * norm * 0.45);
    };
    const norm = normalizeRawPad(pad);
    const plx = deadzone(norm.lx);
    const ply = deadzone(norm.ly);
    const prx = deadzone(norm.rx);
    const pry = deadzone(norm.ry);
    const lx = Math.abs(plx) > Math.abs(vt?.lx || 0) ? plx : vt?.lx || 0;
    const ly = Math.abs(ply) > Math.abs(vt?.ly || 0) ? ply : vt?.ly || 0;
    const rx = Math.abs(prx) > Math.abs(vt?.rx || 0) ? prx : vt?.rx || 0;
    const ry = Math.abs(pry) > Math.abs(vt?.ry || 0) ? pry : vt?.ry || 0;
    const up = norm.up || ly < -0.32;
    const down = norm.down || ly > 0.32;
    const left = norm.left || lx < -0.32;
    const right = norm.right || lx > 0.32;
    const ltVal = Math.max(norm.ltVal, vt?.lt ? 1 : 0);
    const rtVal = Math.max(norm.rtVal, vt?.rt ? 1 : 0);
    return remapLivePadState({
      connected: true,
      family: norm.info.family,
      controllerLabel: norm.info.label,
      lx,
      ly,
      rx,
      ry,
      up,
      down,
      left,
      right,
      a: Boolean(norm.a || vt?.a),
      b: Boolean(norm.b || vt?.b),
      x: Boolean(norm.x || vt?.x),
      y: Boolean(norm.y || vt?.y),
      lb: Boolean(norm.lb || vt?.lb),
      rb: Boolean(norm.rb || vt?.rb),
      lt: Boolean(norm.lt || ltVal > 0.35 || vt?.lt),
      rt: Boolean(norm.rt || rtVal > 0.35 || vt?.rt),
      ltVal,
      rtVal
    });
  }

  refreshConnected() {
    const raw = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    const ids = raw.map((g, idx) => {
      const info = detectControllerFamily(g.id);
      return { index: g.index, slot: idx, id: g.id, family: info.family, label: info.label };
    });
    const changed = ids.length !== this.connected.length;
    this.connected = ids;
    if (changed && this.uiCallbacks.onStatusChange) {
      this.uiCallbacks.onStatusChange(this.connected);
    }
    return this.connected;
  }

  getCount() {
    return this.connected.length;
  }

  getControllerLabel(slotIdx = 0) {
    const c = this.connected[slotIdx];
    return c?.label || 'Controller';
  }

  getButtonGlyphs(slotIdx = 0) {
    const fam = this.connected[slotIdx]?.family || 'xbox';
    if (fam === 'ps5' || fam === 'ps4') {
      return { a: '✕', b: '○', x: '□', y: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', start: 'Options' };
    }
    if (fam === 'switch') {
      return { a: 'B', b: 'A', x: 'Y', y: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', start: '+' };
    }
    return { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', start: 'Start' };
  }

  // Real Haptic Feedback: Xbox Series S Dual-Rumble + Mobile Phone Vibration!
  rumble(style = 'tap') {
    const presets = {
      tap: { duration: 65, weak: 0.28, strong: 0.12, vib: 18 },
      romance: { duration: 150, weak: 0.45, strong: 0.22, vib: [22, 55, 42] },
      big: { duration: 220, weak: 0.72, strong: 0.52, vib: [35, 40, 65] },
      trophy: { duration: 340, weak: 0.9, strong: 0.75, vib: [45, 45, 45, 45, 95] }
    };
    const cfg = presets[style] || presets.tap;
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(cfg.vib);
      }
    } catch {}
    try {
      const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
      pads.forEach((pad) => {
        const act = pad?.vibrationActuator;
        if (act && typeof act.playEffect === 'function') {
          act
            .playEffect('dual-rumble', {
              startDelay: 0,
              duration: cfg.duration,
              weakMagnitude: cfg.weak,
              strongMagnitude: cfg.strong
            })
            .catch(() => {});
        }
      });
    } catch {}
  }

  clearFocus() {
    if (this.focusedEl) {
      this.focusedEl.classList.remove('gp-focus');
      this.focusedEl = null;
    }
  }

  getActiveStartMenu() {
    if (!this._modalRoot) this._modalRoot = document.getElementById('modal-root');
    if (!this._modalRoot || this._modalRoot.classList.contains('hidden')) return null;
    return this._modalRoot.querySelector('.xbox-start-menu-overlay[data-open="1"]');
  }

  getFocusables() {
    const startMenu = this.getActiveStartMenu();
    const modal = document.getElementById('modal-root');
    const scope = startMenu || (modal && !modal.classList.contains('hidden') ? modal : document);
    const list = [
      ...scope.querySelectorAll(
        'button:not(:disabled), summary, [data-open-char], select:not(:disabled), input:not(:disabled):not([type="hidden"]), textarea:not(:disabled)'
      )
    ];
    return list.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
  }

  seedFocus() {
    const startMenu = this.getActiveStartMenu();
    const modal = document.getElementById('modal-root');
    if (!startMenu && modal && !modal.classList.contains('hidden')) {
      // In the Xbox Arcade Game Hub, land focus IMMEDIATELY on the first game card (including Slay the Spire & all launchAttr cards!)
      const firstGameBtn = modal.querySelector('.arcade-games-grid .arcade-game-card .arcade-launch-btn, .arcade-games-grid .arcade-game-card [data-play-arcade]');
      if (firstGameBtn) {
        this.focusElement(firstGameBtn);
        return;
      }
      // In Velvet Spire Map, land focus immediately on the first reachable map node!
      const firstSpireNode = modal.querySelector('.sts2-map-node.is-reachable');
      if (firstSpireNode) {
        this.focusElement(firstSpireNode);
        return;
      }
    } else if (!startMenu) {
      const pageFirstGameBtn = document.querySelector('.arcade-games-grid .arcade-game-card .arcade-launch-btn, .arcade-games-grid .arcade-game-card [data-play-arcade]');
      if (pageFirstGameBtn) {
        const r = pageFirstGameBtn.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          this.focusElement(pageFirstGameBtn);
          return;
        }
      }
    }
    const items = this.getFocusables();
    if (items.length) this.focusElement(items[0]);
  }

  focusElement(el) {
    this.clearFocus();
    if (!el) return;
    this.focusedEl = el;
    el.classList.add('gp-focus');
    el.focus({ preventScroll: true });
    this.ensureCardVisible(el);
  }

  ensureCardVisible(el) {
    if (!el) return;
    // Scroll the ENTIRE enclosing game card (not just its bottom Play button!) into view across EVERY scrollable ancestor so Row 1 never clips when scrolling back up!
    const scrollTarget = el.closest('.arcade-game-card, .mini-card, .card') || el;
    let parent = scrollTarget.parentElement;
    let handledAny = false;
    while (parent && parent !== document.body) {
      const style = getComputedStyle(parent);
      if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && parent.scrollHeight > parent.clientHeight + 6) {
        handledAny = true;
        const pRect = parent.getBoundingClientRect();
        const tRect = scrollTarget.getBoundingClientRect();
        const pad = 16;
        const relTop = tRect.top - pRect.top + parent.scrollTop;
        if (relTop < 92) {
          parent.scrollTop = 0;
        } else if (tRect.top < pRect.top + pad) {
          parent.scrollTop = Math.max(0, relTop - pad);
        } else if (tRect.bottom > pRect.bottom - pad) {
          parent.scrollTop = Math.max(0, relTop + tRect.height - parent.clientHeight + pad);
        }
      }
      parent = parent.parentElement;
    }
    if (!handledAny) {
      scrollTarget.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
    }
  }

  getArcadeGridColumns(gridEl) {
    if (!gridEl) return 1;
    try {
      const colsStr = getComputedStyle(gridEl).gridTemplateColumns || '';
      const count = colsStr.trim().split(/\s+/).filter(Boolean).length;
      if (count >= 1 && count <= 8) return count;
    } catch {}
    return 3;
  }

  moveFocus(dx, dy) {
    const items = this.getFocusables();
    if (!items.length) return;
    if (!this.focusedEl || !items.includes(this.focusedEl)) {
      this.seedFocus();
      return;
    }

    // 🎮 EXACT 2D GRID NAVIGATION INSIDE THE XBOX ARCADE GAME MENU!
    // Includes EVERY card's launch button (both `.arcade-launch-btn` like Slay the Spire AND `[data-play-arcade]`) so zero games are ever skipped!
    const arcadeGrid = this.focusedEl.closest('.arcade-games-grid');
    if (arcadeGrid) {
      const seenBtns = new Set();
      const gameBtns = [...arcadeGrid.querySelectorAll('.arcade-game-card .arcade-launch-btn, .arcade-game-card [data-play-arcade]')].filter((b) => {
        if (seenBtns.has(b)) return false;
        seenBtns.add(b);
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const idx = gameBtns.indexOf(this.focusedEl);
      if (idx >= 0 && gameBtns.length > 0) {
        const cols = this.getArcadeGridColumns(arcadeGrid);
        if (dx > 0) {
          this.focusElement(gameBtns[(idx + 1) % gameBtns.length]);
          return;
        }
        if (dx < 0) {
          this.focusElement(gameBtns[(idx - 1 + gameBtns.length) % gameBtns.length]);
          return;
        }
        if (dy > 0) {
          if (idx + cols < gameBtns.length) {
            this.focusElement(gameBtns[idx + cols]);
          } else if (idx < gameBtns.length - 1) {
            this.focusElement(gameBtns[gameBtns.length - 1]);
          } else {
            // Wrap gently back to the same column in Row 1!
            this.focusElement(gameBtns[idx % cols]);
          }
          return;
        }
        if (dy < 0) {
          if (idx - cols >= 0) {
            this.focusElement(gameBtns[idx - cols]);
            return;
          }
          // Already on Row 1 and pressed UP -> smoothly step up to the Category Tabs or Setup Header bar!
          const hubModal = arcadeGrid.closest('.arcade-hub-modal');
          const upTarget = hubModal?.querySelector('.arcade-cat-strip .btn-gold, .arcade-cat-strip button, .arcade-hub-setup-drawer > summary');
          if (upTarget) {
            this.focusElement(upTarget);
            return;
          }
        }
      }
    }

    // Pressing DOWN from the Category strip, Setup drawer, or Arcade Hub header jumps straight onto Game Card #1!
    if (dy > 0 && this.focusedEl.closest('.arcade-cat-strip, .arcade-hub-header, .arcade-hub-setup-drawer > summary')) {
      const hubModal = this.focusedEl.closest('.arcade-hub-modal');
      const det = hubModal?.querySelector('.arcade-hub-setup-drawer');
      if (this.focusedEl.closest('.arcade-cat-strip') || !det?.open || this.focusedEl.closest('.arcade-hub-header')) {
        if (this.focusedEl.closest('.arcade-cat-strip, .arcade-hub-setup-drawer > summary') || !det) {
          const firstGame = hubModal?.querySelector('.arcade-games-grid .arcade-game-card .arcade-launch-btn, .arcade-games-grid .arcade-game-card [data-play-arcade]');
          if (firstGame) {
            this.focusElement(firstGame);
            return;
          }
        }
      }
    }

    const cur = this.focusedEl.getBoundingClientRect();
    const cx = cur.left + cur.width / 2;
    const cy = cur.top + cur.height / 2;

    let best = null;
    let bestScore = Infinity;

    for (const el of items) {
      if (el === this.focusedEl) continue;
      const r = el.getBoundingClientRect();
      const ex = r.left + r.width / 2;
      const ey = r.top + r.height / 2;
      const vx = ex - cx;
      const vy = ey - cy;

      // Filter to elements in the requested direction
      if (dx > 0 && vx <= 12) continue;
      if (dx < 0 && vx >= -12) continue;
      if (dy > 0 && vy <= 12) continue;
      if (dy < 0 && vy >= -12) continue;

      const primary = dx !== 0 ? Math.abs(vx) : Math.abs(vy);
      const cross = dx !== 0 ? Math.abs(vy) : Math.abs(vx);
      const score = primary + cross * 2.4;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }

    if (best) {
      this.focusElement(best);
    } else {
      // Gentle wrap fallback
      const idx = items.indexOf(this.focusedEl);
      const step = dx > 0 || dy > 0 ? 1 : -1;
      this.focusElement(items[(idx + step + items.length) % items.length]);
    }
  }

  wasJustPressed(pad, btnIdx) {
    const prev = this.prevButtons.get(pad.index) || [];
    const norm = pad._norm || normalizeRawPad(pad);
    const nowPressed = Boolean(norm?.normBtns?.[btnIdx]);
    const prevPressed = Boolean(prev[btnIdx]);
    return nowPressed && !prevPressed;
  }

  startLoop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this._idleTimer) {
      clearTimeout(this._idleTimer);
      this._idleTimer = null;
    }
    this.raf = null;
    this._modalRoot = document.getElementById('modal-root');
    const poll = (ts) => {
      if (document.hidden) {
        this.raf = null;
        this._idleTimer = setTimeout(() => {
          this._idleTimer = null;
          this.startLoop();
        }, 1200);
        return;
      }
      const rawPads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pads = [];
      for (let i = 0; i < rawPads.length; i++) {
        if (rawPads[i]) pads.push(rawPads[i]);
      }
      if (pads.length !== this.connected.length) {
        this.refreshConnected();
      }
      // Thermal-smart standby: when ZERO physical gamepads are connected (e.g. phones!),
      // do NOT wake the JS thread at 60-120fps! Gently re-check every 1.5s & wake instantly on gamepadconnected!
      if (pads.length === 0) {
        this.raf = null;
        this._idleTimer = setTimeout(() => {
          this._idleTimer = null;
          this.startLoop();
        }, 1500);
        return;
      }

      const modalOpen = Boolean(this._modalRoot && !this._modalRoot.classList.contains('hidden'));
      const activeStartMenu = modalOpen ? this._modalRoot.querySelector('.xbox-start-menu-overlay[data-open="1"]') : null;

      pads.forEach((pad, slotIdx) => {
       try {
        const playerSlot = slotIdx === 0 ? 0 : 1; // Controller 1 = P1, Controller 2 = P2
        const norm = normalizeRawPad(pad);
        pad._norm = norm;

        // Unlock browser/Console audio engine cleanly on first controller press
        if (!this.hasInput && norm.normBtns.some(Boolean)) {
          this.hasInput = true;
          if (this.uiCallbacks.onFirstInput) this.uiCallbacks.onFirstInput();
        }

        // Right Stick vertical scrolling (suppressed when active minigame uses Right Stick for aiming/flicks!)
        const rx = norm.rx;
        const ry = norm.ry;
        if (!(this.minigameHandler && (this.minigameOptions.rightStickFlick || this.minigameOptions.suppressRightStickScroll)) && Math.abs(ry) > 0.25) {
          const arcadeGrid = modalOpen ? this._modalRoot.querySelector('.arcade-games-grid') : null;
          const modalCard = modalOpen ? this._modalRoot.querySelector('.modal-card') : null;
          if (arcadeGrid && arcadeGrid.scrollHeight > arcadeGrid.clientHeight + 4) {
            arcadeGrid.scrollTop += ry * 20;
          } else if (modalCard && modalCard.scrollHeight > modalCard.clientHeight + 4) {
            modalCard.scrollTop += ry * 18;
          } else {
            window.scrollBy(0, ry * 18);
          }
        }

        // -1. Live Xbox Button Capture Mode (when user is rebinding a control inside the Start Menu!)
        if (this.buttonCaptureCb) {
          const capTable = [
            [0, 'A'], [1, 'B'], [2, 'X'], [3, 'Y'],
            [4, 'LB'], [5, 'RB'], [6, 'LT'], [7, 'RT'],
            [12, 'UP'], [13, 'DOWN'], [14, 'LEFT'], [15, 'RIGHT'],
            [8, 'CANCEL'], [9, 'CANCEL']
          ];
          for (const [bIdx, bName] of capTable) {
            if (this.wasJustPressed(pad, bIdx)) {
              const cb = this.buttonCaptureCb;
              this.buttonCaptureCb = null;
              try { cb(bName); } catch {}
              break;
            }
          }
          this.prevButtons.set(
            pad.index,
            pad.buttons.map((b) => Boolean(b?.pressed || (typeof b?.value === 'number' && b.value > 0.45)))
          );
          return;
        }

        // 0. Native Xbox Console Start Menu Toggle (Button 9 = Start / Menu)!
        //    Only queries DOM when Start button is actually pressed -> ZERO per-frame selector overhead!
        const pressedStart = modalOpen && this.wasJustPressed(pad, 9);
        const startTrigger = pressedStart ? this._modalRoot.querySelector('[data-xbox-menu-open]') : null;
        if (pressedStart && activeStartMenu) {
          const resumeBtn = activeStartMenu.querySelector('[data-xbox-menu-resume]');
          if (resumeBtn) resumeBtn.click();
        } else if (startTrigger) {
          startTrigger.click();
        } else if (activeStartMenu) {
          // Route D-Pad / Left Stick + A + B exclusively inside the open Xbox Start Menu (Instant Tap + DAS/ARR!)
          const ax = pad.axes[0] || 0;
          const ay = pad.axes[1] || 0;
          const pUp = Boolean(pad.buttons[12]?.pressed);
          const pDown = Boolean(pad.buttons[13]?.pressed);
          const pLeft = Boolean(pad.buttons[14]?.pressed);
          const pRight = Boolean(pad.buttons[15]?.pressed);
          let smDir = null;
          if (pUp || pDown || pLeft || pRight) {
            if (this.wasJustPressed(pad, 12)) smDir = 'UP';
            else if (this.wasJustPressed(pad, 13)) smDir = 'DOWN';
            else if (this.wasJustPressed(pad, 14)) smDir = 'LEFT';
            else if (this.wasJustPressed(pad, 15)) smDir = 'RIGHT';
            else smDir = pUp ? 'UP' : pDown ? 'DOWN' : pLeft ? 'LEFT' : 'RIGHT';
          } else if (Math.abs(ay) >= Math.abs(ax) && Math.abs(ay) > 0.5) {
            smDir = ay < 0 ? 'UP' : 'DOWN';
          } else if (Math.abs(ax) > 0.5) {
            smDir = ax < 0 ? 'LEFT' : 'RIGHT';
          }
          const smHold = this.uiDirHoldState.get(playerSlot);
          let fireSm = null;
          if (!smDir) {
            if (smHold) this.uiDirHoldState.delete(playerSlot);
          } else if (!smHold || smHold.dir !== smDir) {
            this.uiDirHoldState.set(playerSlot, { dir: smDir, downAt: ts, lastRepeatAt: ts });
            fireSm = smDir;
          } else if (ts - smHold.downAt >= 245 && ts - smHold.lastRepeatAt >= 115) {
            smHold.lastRepeatAt = ts;
            fireSm = smDir;
          }
          if (fireSm === 'UP') this.moveFocus(0, -1);
          else if (fireSm === 'DOWN') this.moveFocus(0, 1);
          else if (fireSm === 'LEFT') this.moveFocus(-1, 0);
          else if (fireSm === 'RIGHT') this.moveFocus(1, 0);
          if (this.wasJustPressed(pad, 0)) {
            if (this.focusedEl && this.focusedEl.isConnected && activeStartMenu.contains(this.focusedEl)) {
              this.focusedEl.click();
            } else {
              const items = this.getFocusables();
              if (items[0]) { this.focusElement(items[0]); items[0].click(); }
            }
          }
          if (this.wasJustPressed(pad, 1)) {
            const backMainBtn = activeStartMenu.querySelector('[data-xbox-menu-back-main]');
            if (backMainBtn) {
              backMainBtn.click();
            } else {
              const resumeBtn = activeStartMenu.querySelector('[data-xbox-menu-resume]');
              if (resumeBtn) resumeBtn.click();
            }
          }
        } else if (this.minigameHandler) {
          // 1. If a minigame is active, route face buttons AND Left Stick + D-Pad (with per-game remapping + DAS/ARR)!
          const fireMapped = (rawBtn) => {
            const mapped = remapXboxButtonForActiveGame(rawBtn);
            if (mapped && typeof this.minigameHandler === 'function') {
              try {
                this.minigameHandler(playerSlot, mapped);
              } catch (err) {
                console.warn('[Gamepad] minigameHandler error caught safely:', err);
              }
            }
          };
          if (this.wasJustPressed(pad, 0)) fireMapped('A');      // Cross / A
          if (this.wasJustPressed(pad, 2)) fireMapped('X');      // Square / X
          if (this.wasJustPressed(pad, 3)) fireMapped('Y');      // Triangle / Y
          if (this.wasJustPressed(pad, 1)) fireMapped('B');      // Circle / B
          if (this.wasJustPressed(pad, 4)) fireMapped('LB');
          if (this.wasJustPressed(pad, 6)) fireMapped('LT');
          if (this.wasJustPressed(pad, 7)) fireMapped('RT');
          if (this.wasJustPressed(pad, 9)) this.minigameHandler(playerSlot, 'PAUSE');
          if (this.wasJustPressed(pad, 8)) this.minigameHandler(playerSlot, 'VIEW');

          // Optional Right-Stick quick directional flick (Xbox Bejeweled 3 style!)
          if (this.minigameOptions.rightStickFlick) {
            const rsDir =
              Math.abs(rx) > Math.abs(ry)
                ? rx < -0.55
                  ? 'RS_LEFT'
                  : rx > 0.55
                  ? 'RS_RIGHT'
                  : null
                : ry < -0.55
                ? 'RS_UP'
                : ry > 0.55
                ? 'RS_DOWN'
                : null;
            const prevRs = this.rsHoldState.get(playerSlot) || null;
            if (!rsDir) {
              if (Math.abs(rx) < 0.25 && Math.abs(ry) < 0.25) this.rsHoldState.delete(playerSlot);
            } else if (rsDir !== prevRs) {
              this.rsHoldState.set(playerSlot, rsDir);
              this.minigameHandler(playerSlot, rsDir);
            }
          }
          if (this.wasJustPressed(pad, 5)) {
            if (this.minigameOptions.consumeRb) {
              fireMapped('RB');
            } else {
              const simBtn = document.querySelector('[data-sim-active-mg]');
              if (simBtn) simBtn.click();
              else fireMapped('RB');
            }
          }

          // Smooth Left Analog Stick (dominant-axis priority!) + crisp D-Pad directional input!
          const ax = pad.axes[0] || 0;
          const ay = pad.axes[1] || 0;
          const padLeft = Boolean(pad.buttons[14]?.pressed);
          const padRight = Boolean(pad.buttons[15]?.pressed);
          const padUp = Boolean(pad.buttons[12]?.pressed);
          const padDown = Boolean(pad.buttons[13]?.pressed);

          let activeDir = null;
          if (padUp || padDown || padLeft || padRight) {
            // If multiple D-Pad directions pressed (diagonal roll), prefer the newly pressed one!
            if (this.wasJustPressed(pad, 12)) activeDir = 'UP';
            else if (this.wasJustPressed(pad, 13)) activeDir = 'DOWN';
            else if (this.wasJustPressed(pad, 14)) activeDir = 'LEFT';
            else if (this.wasJustPressed(pad, 15)) activeDir = 'RIGHT';
            else activeDir = padLeft ? 'LEFT' : padRight ? 'RIGHT' : padUp ? 'UP' : 'DOWN';
          } else if (Math.abs(ay) >= Math.abs(ax) && Math.abs(ay) > 0.45) {
            activeDir = ay < 0 ? 'UP' : 'DOWN';
          } else if (Math.abs(ax) > 0.45) {
            activeDir = ax < 0 ? 'LEFT' : 'RIGHT';
          }
          const hold = this.dirHoldState.get(playerSlot);
          if (!activeDir) {
            if (hold) this.dirHoldState.delete(playerSlot);
          } else if (!hold || hold.dir !== activeDir) {
            this.dirHoldState.set(playerSlot, { dir: activeDir, downAt: ts, lastRepeatAt: ts });
            fireMapped(activeDir);
          } else if (
            !this.minigameOptions.noRepeatDirs.includes(activeDir) &&
            ts - hold.downAt >= this.minigameOptions.dasMs &&
            ts - hold.lastRepeatAt >= this.minigameOptions.arrMs
          ) {
            hold.lastRepeatAt = ts;
            fireMapped(activeDir);
          }
        } else {
          // 2. General UI / TV Console Navigation (Zero-Drop Instant Tap + Smooth DAS/ARR + Dominant Axis!)
          const ax = pad.axes[0] || 0;
          const ay = pad.axes[1] || 0;
          const pUp = Boolean(pad.buttons[12]?.pressed);
          const pDown = Boolean(pad.buttons[13]?.pressed);
          const pLeft = Boolean(pad.buttons[14]?.pressed);
          const pRight = Boolean(pad.buttons[15]?.pressed);

          let uiDir = null;
          if (pUp || pDown || pLeft || pRight) {
            if (this.wasJustPressed(pad, 12)) uiDir = 'UP';
            else if (this.wasJustPressed(pad, 13)) uiDir = 'DOWN';
            else if (this.wasJustPressed(pad, 14)) uiDir = 'LEFT';
            else if (this.wasJustPressed(pad, 15)) uiDir = 'RIGHT';
            else uiDir = pLeft ? 'LEFT' : pRight ? 'RIGHT' : pUp ? 'UP' : 'DOWN';
          } else if (Math.abs(ax) >= Math.abs(ay) && Math.abs(ax) > 0.52) {
            uiDir = ax < 0 ? 'LEFT' : 'RIGHT';
          } else if (Math.abs(ay) > 0.52) {
            uiDir = ay < 0 ? 'UP' : 'DOWN';
          }

          const uiHold = this.uiDirHoldState.get(playerSlot);
          let fireUiDir = null;
          if (!uiDir) {
            if (uiHold) this.uiDirHoldState.delete(playerSlot);
          } else if (!uiHold || uiHold.dir !== uiDir) {
            // Instant response on every fresh tap — zero dropped double-taps!
            this.uiDirHoldState.set(playerSlot, { dir: uiDir, downAt: ts, lastRepeatAt: ts });
            fireUiDir = uiDir;
          } else if (ts - uiHold.downAt >= 245 && ts - uiHold.lastRepeatAt >= 115) {
            uiHold.lastRepeatAt = ts;
            fireUiDir = uiDir;
          }

          if (fireUiDir) {
            const dLeft = fireUiDir === 'LEFT';
            const dRight = fireUiDir === 'RIGHT';
            const dUp = fireUiDir === 'UP';
            const dDown = fireUiDir === 'DOWN';
            // Adjust range sliders directly with D-Pad Left / Right!
            if ((dLeft || dRight) && this.focusedEl?.isConnected && this.focusedEl.tagName === 'INPUT' && this.focusedEl.type === 'range') {
              const step = Number(this.focusedEl.step) || 2;
              const min = Number(this.focusedEl.min) || 0;
              const max = Number(this.focusedEl.max) || 100;
              const cur = Number(this.focusedEl.value) || 0;
              const nextVal = Math.max(min, Math.min(max, cur + (dRight ? step : -step)));
              this.focusedEl.value = String(nextVal);
              this.focusedEl.dispatchEvent(new Event('input', { bubbles: true }));
              this.focusedEl.dispatchEvent(new Event('change', { bubbles: true }));
            } else if (dUp) {
              this.moveFocus(0, -1);
            } else if (dDown) {
              this.moveFocus(0, 1);
            } else if (dLeft) {
              this.moveFocus(-1, 0);
            } else if (dRight) {
              this.moveFocus(1, 0);
            }
          }

          // A / Cross -> Activate focused element (attribute to P1/P2 without detaching focusedEl before click!)
          if (this.wasJustPressed(pad, 0)) {
            if (this.uiCallbacks.onSwitchPlayer && pads.length >= 2) {
              this.uiCallbacks.onSwitchPlayer(playerSlot === 0 ? 'p1' : 'p2', true, true);
            }
            if (this.focusedEl && this.focusedEl.isConnected) {
              const tag = this.focusedEl.tagName;
              if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
                this.focusedEl.focus();
                if (this.focusedEl.type === 'checkbox' || this.focusedEl.type === 'file') {
                  this.focusedEl.click();
                }
              } else {
                this.focusedEl.click();
              }
            } else {
              const items = this.getFocusables();
              if (items[0]) this.focusElement(items[0]);
            }
          }

          // B / Circle -> Blur text input first, collapse open <details> second, NEVER quit Velvet Spire (use Start Menu!), else go back
          if (this.wasJustPressed(pad, 1)) {
            const active = document.activeElement;
            const inSpireStage = modalOpen && Boolean(this._modalRoot.querySelector('[data-sts2-active-run], .sts2-lobby-modal'));
            if (active && active.matches && active.matches('input, textarea, select')) {
              active.blur();
            } else if (this.focusedEl?.isConnected && this.focusedEl.closest('details[open]') && this.focusedEl.tagName !== 'SUMMARY') {
              const det = this.focusedEl.closest('details[open]');
              det.open = false;
              const sum = det.querySelector('summary');
              if (sum) this.focusElement(sum);
            } else if (inSpireStage) {
              // Do NOT quit Spire on B — player opens Start Menu [Start] to Restart Run or Exit!
            } else if (this.uiCallbacks.onBack) {
              this.uiCallbacks.onBack();
            }
          }

          // X / Square (button 2) -> Favorite focused Arcade game!
          // Y / Triangle (button 3) -> Dislike focused Arcade game!
          const arcadeOpen = modalOpen && Boolean(this._modalRoot.querySelector('.arcade-games-grid'));
          if (arcadeOpen) {
            const pressedX = this.wasJustPressed(pad, 2);
            const pressedY = this.wasJustPressed(pad, 3);
            if (pressedX || pressedY) {
              const focusCard =
                (this.focusedEl?.isConnected && this.focusedEl.closest('.arcade-game-card')) ||
                document.activeElement?.closest?.('.arcade-game-card') ||
                null;
              if (focusCard) {
                const prefBtn = focusCard.querySelector(pressedX ? '[data-arcade-fav-game]' : '[data-arcade-dislike-game]');
                if (prefBtn) {
                  this.rumble('tap');
                  prefBtn.click();
                }
              }
            }
          }

          // LB / RB -> Page through Games inside the Arcade Hub, OR switch main Studio tabs outside modals!
          if (this.wasJustPressed(pad, 4)) {
            if (arcadeOpen) this.moveFocus(0, -1);
            else if (this.uiCallbacks.onTabStep) this.uiCallbacks.onTabStep(-1);
          }
          if (this.wasJustPressed(pad, 5)) {
            if (arcadeOpen) this.moveFocus(0, 1);
            else if (this.uiCallbacks.onTabStep) this.uiCallbacks.onTabStep(1);
          }

          // Select / Back / View (button 8) -> Toggle active partner (P1 <-> P2) in Co-Op!
          if (this.wasJustPressed(pad, 8) && this.uiCallbacks.onSwitchPlayer) {
            this.uiCallbacks.onSwitchPlayer('toggle', false);
          }

          // Start / Options (button 9) -> Next Week
          if (this.wasJustPressed(pad, 9) && this.uiCallbacks.onNextWeek) {
            this.uiCallbacks.onNextWeek();
          }
        }

        // Snapshot normalized buttons for next frame edge detection (PS5 DualSense / Switch Pro / Xbox / HID!)
        this.prevButtons.set(pad.index, norm.normBtns.slice());
       } catch (err) {
        console.warn('[Gamepad] pad poll recovered safely:', err);
       }
      });

      this.raf = requestAnimationFrame(poll);
    };
    this.raf = requestAnimationFrame(poll);
  }
}

export const gamepad = new UniversalGamepadEngine();
