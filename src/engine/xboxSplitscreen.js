// Velvet & Spotlight — 🎮🎮 UNIVERSAL XBOX 2-CONTROLLER SPLITSCREEN ENGINE
// Enables seamless 2-Player Couch Splitscreen on Xbox / Dual-Gamepad setups across ALL games:
//   • Auto-activates whenever 2+ Xbox/Gamepads are connected OR when toggled manually via the QoL bar!
//   • Provides WebGL 3D Splitscreen scissor/viewport helpers (for WoW 3D, Dust 2 3D, GT3/F1 3D, FIFA 3D!)
//   • Provides 2D Canvas Splitscreen clipping/viewport helpers (for MOBA, RTS, Mario Maker, etc.!)
//   • Reads live continuous Pad 0 (P1) & Pad 1 (P2) sticks, triggers & buttons + keyboard fallback (Arrows/IJKL)!

import { gamepad } from './gamepad.js';

const SPLIT_PREF_KEY = 'velvet_xbox_splitscreen_pref_v1';
const splitListeners = new Set();

function loadSplitPref() {
  try {
    const raw = localStorage.getItem(SPLIT_PREF_KEY);
    if (raw === 'on' || raw === 'off' || raw === 'auto') return raw;
  } catch {}
  return 'auto';
}

let splitPref = loadSplitPref(); // 'auto' (ON when 2+ controllers connected) | 'on' | 'off'

export function getXboxSplitscreenPref() {
  return splitPref;
}

export function setXboxSplitscreenPref(mode = 'auto') {
  const clean = mode === 'on' || mode === 'off' ? mode : 'auto';
  splitPref = clean;
  try {
    localStorage.setItem(SPLIT_PREF_KEY, clean);
  } catch {}
  splitListeners.forEach((fn) => {
    try { fn(isXboxSplitscreenActive()); } catch {}
  });
  return clean;
}

export function toggleXboxSplitscreen() {
  const activeNow = isXboxSplitscreenActive();
  return setXboxSplitscreenPref(activeNow ? 'off' : 'on');
}

export function onXboxSplitscreenChange(fn) {
  if (typeof fn !== 'function') return () => {};
  splitListeners.add(fn);
  return () => splitListeners.delete(fn);
}

export function isXboxSplitscreenActive({ coopHint = false } = {}) {
  if (splitPref === 'on') return true;
  if (splitPref === 'off') return false;
  const padCount = gamepad?.getCount ? gamepad.getCount() : 0;
  if (padCount >= 2) return true;
  return Boolean(coopHint && padCount >= 2);
}

export function getXboxSplitscreenBadgeText() {
  const active = isXboxSplitscreenActive();
  const pads = gamepad?.getCount ? gamepad.getCount() : 0;
  if (active) {
    return pads >= 2 ? '🎮🎮 Splitscreen ON (2 Pads)' : '🎮🎮 Splitscreen ON';
  }
  return '🎮 Splitscreen';
}

// Read live P1 (slot 0) or P2 (slot 1) continuous gamepad state cleanly with deadzone!
export function readXboxSplitPad(slotIdx = 0) {
  const raw = gamepad?.getLivePad ? gamepad.getLivePad(slotIdx) : null;
  if (!raw || !raw.connected) {
    return {
      connected: false,
      lx: 0, ly: 0, rx: 0, ry: 0,
      a: false, b: false, x: false, y: false,
      lb: false, rb: false, lt: false, rt: false,
      ltVal: 0, rtVal: 0,
      dpadUp: false, dpadDown: false, dpadLeft: false, dpadRight: false
    };
  }
  // gamepad.getLivePad() already applies a 0.16 analog deadzone with smooth cubic-linear ramp;
  // keep only a tiny 0.02 noise floor here so precision micro-steering stays buttery smooth!
  const dz = (v) => (Math.abs(v || 0) < 0.02 ? 0 : v);
  const ltVal = Math.max(0, Math.min(1, Number(raw.ltVal ?? (raw.lt ? 1 : 0)) || 0));
  const rtVal = Math.max(0, Math.min(1, Number(raw.rtVal ?? (raw.rt ? 1 : 0)) || 0));
  return {
    connected: true,
    lx: dz(raw.lx),
    ly: dz(raw.ly),
    rx: dz(raw.rx),
    ry: dz(raw.ry),
    a: Boolean(raw.a),
    b: Boolean(raw.b),
    x: Boolean(raw.x),
    y: Boolean(raw.y),
    lb: Boolean(raw.lb),
    rb: Boolean(raw.rb),
    lt: Boolean(raw.lt || ltVal > 0.12),
    rt: Boolean(raw.rt || rtVal > 0.12),
    ltVal,
    rtVal,
    dpadUp: Boolean(raw.up),
    dpadDown: Boolean(raw.down),
    dpadLeft: Boolean(raw.left),
    dpadRight: Boolean(raw.right)
  };
}

// Apply WebGL Scissor + Viewport for true Hardware-Accelerated 3D Splitscreen!
// mode: 'side' (Left/Right halves, great for WoW 3D / Dust 2 3D / FIFA 3D) or 'stacked' (Top/Bottom, great for Racing!)
export function applyWebGlSplitViewport(gl, canvas, playerIdx = 0, mode = 'side') {
  if (!gl || !canvas) return { x: 0, y: 0, w: canvas?.width || 1, h: canvas?.height || 1, aspect: 1.77 };
  const W = canvas.width;
  const H = canvas.height;
  gl.enable(gl.SCISSOR_TEST);
  if (mode === 'stacked') {
    const halfH = Math.floor(H * 0.5);
    // In WebGL, y=0 is bottom! So P1 (top) is y=halfH, P2 (bottom) is y=0!
    const vy = playerIdx === 0 ? halfH : 0;
    const vh = playerIdx === 0 ? H - halfH : halfH;
    gl.viewport(0, vy, W, vh);
    gl.scissor(0, vy, W, vh);
    return { x: 0, y: playerIdx === 0 ? 0 : halfH, w: W, h: vh, aspect: W / Math.max(1, vh) };
  }
  const halfW = Math.floor(W * 0.5);
  const vx = playerIdx === 0 ? 0 : halfW;
  const vw = playerIdx === 0 ? halfW : W - halfW;
  gl.viewport(vx, 0, vw, H);
  gl.scissor(vx, 0, vw, H);
  return { x: vx, y: 0, w: vw, h: H, aspect: vw / Math.max(1, H) };
}

export function resetWebGlFullViewport(gl, canvas) {
  if (!gl || !canvas) return;
  gl.disable(gl.SCISSOR_TEST);
  gl.viewport(0, 0, canvas.width, canvas.height);
}

// Render crisp glowing neon Xbox Splitscreen Divider Line + P1/P2 corner badges on any 2D Overlay Canvas!
export function drawSplitscreenDividerOverlay(ctx, w, h, { mode = 'side', p1Label = 'P1 (Pad 1)', p2Label = 'P2 (Pad 2)', accent1 = '#38bdf8', accent2 = '#f472b6' } = {}) {
  if (!ctx) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (mode === 'stacked') {
    const midY = Math.floor(h * 0.5);
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
  } else {
    const midX = Math.floor(w * 0.5);
    ctx.moveTo(midX, 0);
    ctx.lineTo(midX, h);
  }
  ctx.stroke();

  const drawTag = (tx, ty, txt, col) => {
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    const tw = ctx.measureText(txt).width + 14;
    ctx.fillStyle = 'rgba(10, 6, 22, 0.84)';
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, tx + 7, ty + 9.5);
  };
  if (mode === 'stacked') {
    drawTag(10, 8, `🎮 ${p1Label}`, accent1);
    drawTag(10, Math.floor(h * 0.5) + 8, `🎮 ${p2Label}`, accent2);
  } else {
    drawTag(10, 8, `🎮 ${p1Label}`, accent1);
    drawTag(Math.floor(w * 0.5) + 10, 8, `🎮 ${p2Label}`, accent2);
  }
  ctx.restore();
}
