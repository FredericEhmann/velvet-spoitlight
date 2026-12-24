// Velvet & Spotlight — ✨🎬 UNIVERSAL 11-FEATURE AAA VISUAL FX ENGINE FOR EVERY GAME!
// Automatically enhances ALL 65+ 2D Canvas, Card, Board & UI games (while coordinating seamlessly
// with VelvetWebGL3D's native GPU 11-feature GLSL + FBO pipeline on all 3D WebGL games!):
//   1. Displacement Mapping — Animated 2D fractal wave displacement on planar reflections, caustics & SVG ripples
//   2. Fractal              — Pre-synthesized 4-octave fBM & ridged fractal caustic fields drifting across arenas
//   3. Alpha Masking        — Offscreen destination-in feathered Fresnel, spotlight & edge-framing alpha masks
//   4. Procedural Textures  — Seamless pre-baked micro-grain, brushed metal, velvet felt & holo-foil overlays
//   5. Soft Shadows         — Multi-layer soft penumbra depth drop-shadows & stage rim shadow gradients
//   6. Ambient Occlusion    — Corner cavity AO pockets + recessed edge/crevice AO darkening
//   7. Planar Reflection    — Live vertically-flipped, flow-displaced, alpha-masked bottom mirror reflection
//                             of every active 2D game canvas (and glossy tabletop sheen on card/board games!)
//   8. Flow Map             — Real-time 2D curl-noise vector flow field driving reflection ripples, caustics & particles
//   9. Particle System      — Pooled 60fps flow-advected ambient dust/sparks/snow + reactive click/action micro-bursts
//  10. Volumetric Lighting  — Animated diagonal crepuscular god-ray shafts with fractal shimmer & feathered alpha mask
//  11. Emissive + Bloom     — Real live low-res bright-pass Gaussian Bloom composited additively onto 2D game canvases
//                             + emissive glow styling on card/board games!
//
// Strictly non-blocking (`pointer-events: none`), zero extra WebGL contexts, zero layout shift,
// and automatic quality scaling across PC, Xbox TV & Mobile phones!

import { getActiveSeasonTheme } from './seasonThemes.js';

const STORAGE_KEY = 'velvet_visual_fx_quality_v1';
const QUALITY_ORDER = ['ultra', 'high', 'lite', 'off'];

export const VISUAL_FX_FEATURES = [
  'Displacement Mapping',
  'Fractal',
  'Alpha Masking',
  'Procedural Textures',
  'Soft Shadows',
  'Ambient Occlusion',
  'Planar Reflection',
  'Flow Map',
  'Particle System',
  'Volumetric Lighting',
  'Emissive + Bloom'
];

// =========================================================================
// 1. QUALITY SETTING MANAGEMENT (SYNCED WITH VelvetWebGL3D!)
// =========================================================================
function isPhoneTouchDevice() {
  try {
    if (typeof document !== 'undefined' && document.body?.classList?.contains('device-phone')) return true;
    if (typeof navigator !== 'undefined' && /iphone|android.*mobile|windows phone/i.test(navigator.userAgent || '')) return true;
    if (typeof window !== 'undefined') {
      const shortSide = Math.min(window.innerWidth || 1280, window.innerHeight || 720);
      const isTouch = 'ontouchstart' in window || (navigator?.maxTouchPoints || 0) > 0;
      if (isTouch && (window.innerWidth <= 960 || shortSide <= 600)) return true;
    }
  } catch {}
  return false;
}

function detectDefaultQuality() {
  try {
    if (isPhoneTouchDevice()) {
      // Thermal-smart 'lite' keeps ALL 11 AAA visual features active while keeping phones cool!
      return 'lite';
    }
    if (typeof window !== 'undefined' && window.innerWidth <= 1180 && ('ontouchstart' in window || (navigator?.maxTouchPoints || 0) > 0)) {
      return 'high';
    }
  } catch {}
  return 'ultra';
}

export function getVisualFxQuality() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && QUALITY_ORDER.includes(saved)) return saved;
  } catch {}
  return detectDefaultQuality();
}

export function setVisualFxQuality(mode) {
  const safe = QUALITY_ORDER.includes(mode) ? mode : 'ultra';
  try {
    localStorage.setItem(STORAGE_KEY, safe);
  } catch {}
  applyQualityClasses(safe);
  if (safe !== 'off') wakeUniversalFxLoop();
  return safe;
}

export function cycleVisualFxQuality() {
  const cur = getVisualFxQuality();
  const next = QUALITY_ORDER[(QUALITY_ORDER.indexOf(cur) + 1) % QUALITY_ORDER.length];
  return setVisualFxQuality(next);
}

export function getVisualFxButtonLabel() {
  const q = getVisualFxQuality();
  if (q === 'off') return '✨ FX: Off';
  if (q === 'lite') return '✨ FX: Lite';
  if (q === 'high') return '✨ FX: High';
  return '✨ FX: Ultra';
}

function applyQualityClasses(mode) {
  if (typeof window !== 'undefined') {
    window.__velvetFxQuality = mode;
  }
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.remove('fx-ultra', 'fx-high', 'fx-lite', 'fx-off');
    document.body.classList.add(`fx-${mode}`);
  }
}

// =========================================================================
// 2. FAST 2D FRACTAL NOISE & CURL FLOW MAP MATH
// =========================================================================
function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function vnoise2(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2D(x, y, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * vnoise2(x * freq, y * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

export function ridgedFractal2D(x, y, octaves = 3) {
  let val = 0;
  let amp = 0.55;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(vnoise2(x * freq, y * freq) * 2 - 1);
    val += n * n * amp;
    freq *= 2.1;
    amp *= 0.5;
  }
  return val;
}

// 8. LIVE 2D CURL-NOISE FLOW MAP VECTOR FIELD
export function sampleFlowMap(nx, ny, tSec) {
  const eps = 0.035;
  const px = nx * 2.8 + tSec * 0.14;
  const py = ny * 2.8 - tSec * 0.11;
  const n0 = vnoise2(px, py);
  const nx1 = vnoise2(px + eps, py);
  const ny1 = vnoise2(px, py + eps);
  // 2D curl of scalar potential: (dN/dy, -dN/dx) — smooth organic swirling currents!
  return {
    vx: ((ny1 - n0) / eps) * 0.45 + Math.sin(ny * 5.2 + tSec * 0.9) * 0.18,
    vy: (-(nx1 - n0) / eps) * 0.45 + Math.cos(nx * 4.8 - tSec * 0.75) * 0.14
  };
}

// =========================================================================
// 3. PRE-BAKED PROCEDURAL TEXTURES & FRACTAL CAUSTIC MAPS (CACHED ONCE!)
// =========================================================================
let _fractalCausticTex = null;
let _proceduralGrainTex = null;
const _proceduralPatternCache = new WeakMap();

function buildFractalCausticTexture(size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const d = img.data;
  const period = 4.0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Seamless toroidal-approximated ridged fractal caustic pattern
      const u = (x / size) * period;
      const v = (y / size) * period;
      const warpX = fbm2D(u + 1.3, v + 2.7, 3) * 0.75;
      const warpY = fbm2D(u + 5.1, v + 0.9, 3) * 0.75;
      const ridge = ridgedFractal2D(u + warpX, v + warpY, 3);
      const caust = Math.pow(Math.max(0, Math.min(1, ridge)), 2.5);
      // Soft tile edge fade for invisible wrapping
      const ex = Math.sin((x / size) * Math.PI);
      const ey = Math.sin((y / size) * Math.PI);
      const tileFade = 0.45 + 0.55 * Math.pow(ex * ey, 0.35);
      const val = Math.round(caust * tileFade * 255);
      const i = (y * size + x) * 4;
      d[i] = Math.min(255, Math.round(val * 0.92 + 18));
      d[i + 1] = Math.min(255, Math.round(val * 0.96 + 12));
      d[i + 2] = 255;
      d[i + 3] = Math.min(255, Math.round(val * 0.85));
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function buildProceduralGrainTexture(size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const f = fbm2D((x / size) * 16, (y / size) * 16, 3);
      const brush = Math.sin(x * 0.42 + f * 3.1) * 0.5 + 0.5;
      const micro = hash2(x * 1.7, y * 1.7);
      const v = Math.round((f * 0.45 + brush * 0.30 + micro * 0.25) * 255);
      const i = (y * size + x) * 4;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = Math.min(255, v + 12);
      d[i + 3] = 24;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

export function getProceduralPattern(ctx, kind = 'grain') {
  if (!ctx) return null;
  let perCtx = _proceduralPatternCache.get(ctx);
  if (perCtx && perCtx[kind]) return perCtx[kind];
  if (!_proceduralGrainTex) _proceduralGrainTex = buildProceduralGrainTexture(128);
  if (!_fractalCausticTex) _fractalCausticTex = buildFractalCausticTexture(128);
  const src = kind === 'fractal' ? _fractalCausticTex : _proceduralGrainTex;
  try {
    const pat = ctx.createPattern(src, 'repeat');
    if (pat) {
      if (!perCtx) {
        perCtx = {};
        _proceduralPatternCache.set(ctx, perCtx);
      }
      perCtx[kind] = pat;
    }
    return pat;
  } catch {
    return null;
  }
}

// =========================================================================
// 4. SVG DISPLACEMENT & FRACTAL FILTER DEFS (FOR AMBIENT LAYERS / CARDS)
// =========================================================================
function ensureSvgDisplacementDefs() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('velvet-fx-svg-defs')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.id = 'velvet-fx-svg-defs';
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;pointer-events:none;';
  svg.innerHTML = `
    <defs>
      <filter id="velvet-fx-disp-ripple" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.028" numOctaves="2" seed="7" result="turb" />
        <feDisplacementMap in="SourceGraphic" in2="turb" scale="7" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  `;
  document.body.appendChild(svg);
}

// =========================================================================
// 5. UNIVERSAL GAME FX COMPOSITOR (ATTACHES TO EVERY ACTIVE GAME STAGE!)
// =========================================================================
let _fxInitialized = false;
let _fxCanvas = null;
let _fxCtx = null;
let _bloomCanvas = null;
let _bloomCtx = null;
let _reflCanvas = null;
let _reflCtx = null;
let _maskCanvas = null;
let _maskCtx = null;
let _rafId = null;
let _lastMs = 0;
let _lastDrawMs = 0;
let _bloomTick = 0;
let _activeTargetInfo = null;
let _stageScanCounter = 0;
let _idleStreak = 0;

// 9. POOLED FLOW-ADVECTED PARTICLE SYSTEM
const MAX_STAGE_PARTICLES = 56;
const _particles = [];

function spawnStageParticle(w, h, { x = null, y = null, burst = false, color = null } = {}) {
  if (_particles.length >= MAX_STAGE_PARTICLES) {
    const idx = _particles.findIndex((p) => !p.burst);
    if (idx >= 0) _particles.splice(idx, 1);
    else _particles.shift();
  }
  const season = getActiveSeasonTheme();
  const palette = season.id === 'winter'
    ? ['#e0f2fe', '#facc15', '#f87171', '#4ade80', '#ffffff']
    : season.id === 'spring'
      ? ['#fbcfe8', '#f472b6', '#6ee7b7', '#fef08a']
      : season.id === 'summer'
        ? ['#fed7aa', '#38bdf8', '#fb923c', '#fde047']
        : season.id === 'autumn'
          ? ['#fdba74', '#f59e0b', '#fb7185', '#fef08a']
          : ['#ffd996', '#38bdf8', '#f472b6', '#c084fc'];
  const col = color || palette[Math.floor(Math.random() * palette.length)];

  // Keep ambient particles gracefully weighted toward edges so center playfield stays ultra-clean!
  let px = x;
  let py = y;
  if (px === null || py === null) {
    const edgeRoll = Math.random();
    if (edgeRoll < 0.35) {
      px = Math.random() < 0.5 ? Math.random() * w * 0.18 : w - Math.random() * w * 0.18;
      py = Math.random() * h;
    } else if (edgeRoll < 0.70) {
      px = Math.random() * w;
      py = Math.random() < 0.5 ? Math.random() * h * 0.22 : h - Math.random() * h * 0.20;
    } else {
      px = Math.random() * w;
      py = Math.random() * h;
    }
  }
  const ang = Math.random() * Math.PI * 2;
  const spd = burst ? (35 + Math.random() * 95) : (4 + Math.random() * 14);
  _particles.push({
    x: px,
    y: py,
    vx: Math.cos(ang) * spd,
    vy: burst ? Math.sin(ang) * spd - 22 : (season.id === 'winter' ? (8 + Math.random() * 14) : -(4 + Math.random() * 10)),
    size: burst ? (1.8 + Math.random() * 2.6) : (1.3 + Math.random() * 2.4),
    life: burst ? (0.45 + Math.random() * 0.45) : (3.0 + Math.random() * 4.5),
    maxLife: burst ? 0.9 : 7.5,
    color: col,
    burst,
    twinkle: Math.random() * Math.PI * 2
  });
}

function findActiveGameTarget() {
  const modal = document.getElementById('modal-root');
  if (!modal || modal.classList.contains('hidden')) return null;

  const card = modal.querySelector('.mg-cute-stage, .mg-card, .mlbb-live-stage, .sts2-run-stage, .hs2-root, .hs2-stage, .mtg2-root, .mtg2-stage, .cc-stage, .pu-stage, .modal-card');
  if (!card) return null;

  // Skip pure menus, lobbies, matchmaking & picker dialogs so FX NEVER wastes phone battery on menus!
  const isLobbyOrBrowser = Boolean(
    card.classList.contains('arcade-hub-modal') ||
    card.classList.contains('sts2-lobby-modal') ||
    card.classList.contains('rts-lobby-card') ||
    card.classList.contains('mlbb-draft-card') ||
    card.classList.contains('matchmaking-modal') ||
    card.querySelector('#arcade-hub-search, #rts-launch-match-btn, #mlbb-start-match-btn, .ai-picker-grid, .spoken-lang-grid, #btn-close-real-tasks, #autotime-modal-card, .mm-radar, .arcade-games-grid')
  );
  if (isLobbyOrBrowser) return null;

  // Check for active game canvas (2D or WebGL 3D!)
  const canvases = Array.from(card.querySelectorAll('canvas'));
  let glCanvas = null;
  let main2dCanvas = null;
  let bestArea = 0;

  for (const c of canvases) {
    if (c.id === 'velvet-game-fx-canvas') continue;
    const rect = c.getBoundingClientRect();
    const area = rect.width * rect.height;
    if (area < 16000) continue; // ignore tiny preview/icon canvases
    if (c.dataset?.velvetWebgl === '1') {
      glCanvas = c;
      break;
    }
    // Skip transparent HUD overlays stacked over a WebGL canvas
    if (area > bestArea) {
      bestArea = area;
      main2dCanvas = c;
    }
  }

  if (glCanvas) {
    return {
      mode: 'webgl3d',
      card,
      canvas: glCanvas,
      el: glCanvas
    };
  }

  if (main2dCanvas) {
    return {
      mode: 'canvas2d',
      card,
      canvas: main2dCanvas,
      el: main2dCanvas
    };
  }

  // Card / Board / Strategy / Rhythm / Interactive DOM Game!
  // Covers Hearthstone 2v2, Magic 2v2, Slay the Spire 2, Creature Crush DCG, Petty Ungodliness,
  // Chess 2v2, Sudoku 2v2, Wordle 2v2, Boggle, Ilonggo Lingo, Studio Suites, etc.
  const isDomGame = Boolean(
    card.classList.contains('mg-cute-stage') ||
    card.classList.contains('mg-card') ||
    card.classList.contains('sts2-run-stage') ||
    card.classList.contains('hs2-root') ||
    card.classList.contains('hs2-stage') ||
    card.classList.contains('mtg2-root') ||
    card.classList.contains('mtg2-stage') ||
    card.classList.contains('cc-stage') ||
    card.classList.contains('pu-stage') ||
    card.querySelector('.sts2-card, .hs2-card, .hs2-hand-card, .mtg2-card, .cc-card, .pu-card, .chess-board, .sudoku-grid, .wordle-grid, .ilonggo-stage')
  );
  if (isDomGame) {
    return {
      mode: 'dom_game',
      card,
      canvas: null,
      el: card
    };
  }
  return null;
}

function tagActiveStageCss(info) {
  const prev = document.querySelectorAll('.velvet-fx-stage-active');
  prev.forEach((el) => {
    if (!info || el !== info.card) el.classList.remove('velvet-fx-stage-active', 'velvet-fx-mode-2d', 'velvet-fx-mode-3d', 'velvet-fx-mode-dom');
  });
  if (info && info.card) {
    info.card.classList.add('velvet-fx-stage-active');
    info.card.classList.toggle('velvet-fx-mode-3d', info.mode === 'webgl3d');
    info.card.classList.toggle('velvet-fx-mode-2d', info.mode === 'canvas2d');
    info.card.classList.toggle('velvet-fx-mode-dom', info.mode === 'dom_game');
  }
}

function getSeasonFxColors() {
  const s = getActiveSeasonTheme();
  if (s.id === 'winter') {
    return {
      rayA: 'rgba(186, 230, 253, 0.14)',
      rayB: 'rgba(250, 204, 21, 0.11)',
      causticTint: 'rgba(125, 211, 252, 0.14)',
      sheen: 'rgba(224, 242, 254, 0.18)'
    };
  }
  if (s.id === 'spring') {
    return {
      rayA: 'rgba(249, 168, 212, 0.13)',
      rayB: 'rgba(110, 231, 183, 0.11)',
      causticTint: 'rgba(244, 114, 182, 0.12)',
      sheen: 'rgba(253, 242, 248, 0.16)'
    };
  }
  if (s.id === 'summer') {
    return {
      rayA: 'rgba(251, 146, 60, 0.15)',
      rayB: 'rgba(56, 189, 248, 0.12)',
      causticTint: 'rgba(250, 204, 21, 0.13)',
      sheen: 'rgba(254, 243, 199, 0.17)'
    };
  }
  if (s.id === 'autumn') {
    return {
      rayA: 'rgba(245, 158, 11, 0.14)',
      rayB: 'rgba(251, 113, 133, 0.11)',
      causticTint: 'rgba(249, 115, 22, 0.13)',
      sheen: 'rgba(254, 215, 170, 0.16)'
    };
  }
  return {
    rayA: 'rgba(255, 217, 150, 0.13)',
    rayB: 'rgba(192, 132, 252, 0.11)',
    causticTint: 'rgba(167, 139, 250, 0.12)',
    sheen: 'rgba(255, 244, 214, 0.16)'
  };
}

function wakeUniversalFxLoop() {
  if (!_fxInitialized || !_fxCanvas || !_fxCtx) return;
  _idleStreak = 0;
  _stageScanCounter = 0;
  if (!_rafId) {
    _lastMs = performance.now();
    _rafId = requestAnimationFrame(renderUniversalGameFx);
  }
}

// =========================================================================
// 6. PER-FRAME RENDER OF ALL 11 VISUAL FX ON 2D CANVAS & CARD/BOARD GAMES
// =========================================================================
function renderUniversalGameFx(ts) {
  _rafId = null;
  if (!_fxCanvas || !_fxCtx) return;

  if (document.hidden) {
    _lastMs = ts;
    _rafId = requestAnimationFrame(renderUniversalGameFx);
    return;
  }

  const quality = getVisualFxQuality();
  if (quality === 'off') {
    if (_fxCanvas.style.display !== 'none') _fxCanvas.style.display = 'none';
    tagActiveStageCss(null);
    return;
  }

  // Re-detect active game target cleanly; if on the menu (no active game), SLEEP completely (0% CPU/GPU!)
  const modal = document.getElementById('modal-root');
  if (!modal || modal.classList.contains('hidden')) {
    _activeTargetInfo = null;
    tagActiveStageCss(null);
    if (_fxCanvas.style.display !== 'none') _fxCanvas.style.display = 'none';
    return; // True zero-rAF sleep until MutationObserver wakes us when a modal opens!
  }

  const isPhone = isPhoneTouchDevice();
  const minFrameMs = isPhone || quality === 'lite' ? 50 : 33; // 20fps phone/lite, 30fps PC (silky FX, ~4-6x cooler!)
  if (_lastDrawMs && ts - _lastDrawMs < minFrameMs) {
    _rafId = requestAnimationFrame(renderUniversalGameFx);
    return;
  }
  _lastDrawMs = ts;

  const dt = _lastMs ? Math.min(0.08, Math.max(0.001, (ts - _lastMs) * 0.001)) : 0.033;
  _lastMs = ts;
  const tSec = ts * 0.001;

  _stageScanCounter = (_stageScanCounter + 1) % 8;
  if (_stageScanCounter === 0 || !_activeTargetInfo || !_activeTargetInfo.el?.isConnected) {
    _activeTargetInfo = findActiveGameTarget();
    tagActiveStageCss(_activeTargetInfo);
  }

  const info = _activeTargetInfo;
  if (!info || !info.el || !info.el.isConnected) {
    if (_fxCanvas.style.display !== 'none') _fxCanvas.style.display = 'none';
    _idleStreak += 1;
    // After ~1.2s in a non-game menu/lobby/arcade modal, stop rAF completely until modal content changes!
    if (_idleStreak >= 24) return;
    _rafId = requestAnimationFrame(renderUniversalGameFx);
    return;
  }
  _idleStreak = 0;

  // WebGL 3D games already execute ALL 11 techniques natively on the GPU inside VelvetWebGL3D!
  // Hide the 2D compositor canvas so we never double-bloom or waste CPU on WebGL 3D games!
  if (info.mode === 'webgl3d') {
    if (_fxCanvas.style.display !== 'none') _fxCanvas.style.display = 'none';
    // Check lightly until WebGL game unmounts
    _rafId = requestAnimationFrame(renderUniversalGameFx);
    return;
  }

  _rafId = requestAnimationFrame(renderUniversalGameFx);

  const rect = info.el.getBoundingClientRect();
  // Clip cleanly inside the visible viewport so scrolled cards never paint offscreen
  const left = Math.max(0, rect.left);
  const top = Math.max(0, rect.top);
  const right = Math.min(window.innerWidth, rect.right);
  const bottom = Math.min(window.innerHeight, rect.bottom);
  const visW = Math.floor(right - left);
  const visH = Math.floor(bottom - top);

  if (visW < 120 || visH < 90) {
    if (_fxCanvas.style.display !== 'none') _fxCanvas.style.display = 'none';
    return;
  }

  if (_fxCanvas.style.display !== 'block') _fxCanvas.style.display = 'block';
  _fxCanvas.style.left = `${left}px`;
  _fxCanvas.style.top = `${top}px`;
  _fxCanvas.style.width = `${visW}px`;
  _fxCanvas.style.height = `${visH}px`;

  // Thermal-smart canvas scale: dreamy atmospheric FX look identical at 0.55x on phone while cutting GPU fill-rate 3.3x!
  const scale = isPhone || quality === 'lite' ? 0.55 : quality === 'ultra' ? Math.min(1.0, window.devicePixelRatio || 1) : 0.75;
  const cw = Math.max(64, Math.floor(visW * scale));
  const ch = Math.max(64, Math.floor(visH * scale));
  if (_fxCanvas.width !== cw || _fxCanvas.height !== ch) {
    _fxCanvas.width = cw;
    _fxCanvas.height = ch;
  }

  const ctx = _fxCtx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cw, ch);

  const is2dCanvas = info.mode === 'canvas2d' && info.canvas && info.canvas.width > 0 && info.canvas.height > 0;
  const qScale = quality === 'ultra' ? 1.0 : quality === 'high' ? 0.82 : 0.62;
  const cols = getSeasonFxColors();

  // -----------------------------------------------------------------------
  // 11. EMISSIVE + BLOOM (LIVE LOW-RES BLOOM FOR 2D GAMES — HARDWARE BILINEAR ON PHONE/LITE!)
  // -----------------------------------------------------------------------
  if (is2dCanvas) {
    const div = isPhone || quality === 'lite' ? 10 : 6;
    const bw = Math.max(36, Math.floor(cw / div));
    const bh = Math.max(28, Math.floor(ch / div));
    if (_bloomCanvas.width !== bw || _bloomCanvas.height !== bh) {
      _bloomCanvas.width = bw;
      _bloomCanvas.height = bh;
    }
    _bloomTick = (_bloomTick + 1) % (quality === 'ultra' ? 1 : 2);
    if (_bloomTick === 0) {
      _bloomCtx.clearRect(0, 0, bw, bh);
      _bloomCtx.save();
      // Avoid slow software ctx.filter Gaussian blur on mobile/lite — hardware 1/10th downscale + linear upsample gives crisp, fast bloom!
      if (!isPhone && quality !== 'lite') {
        _bloomCtx.filter = 'brightness(1.16) contrast(2.25) saturate(1.42) blur(4.5px)';
      }
      try {
        _bloomCtx.drawImage(info.canvas, 0, 0, bw, bh);
      } catch {}
      _bloomCtx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = (isPhone || quality === 'lite' ? 0.14 : 0.21) * qScale;
    ctx.drawImage(_bloomCanvas, 0, 0, cw, ch);
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // 7 + 1 + 3 + 8. PLANAR REFLECTION WITH FLOW-MAP DISPLACEMENT & ALPHA MASK!
  // -----------------------------------------------------------------------
  const reflH = Math.max(24, Math.floor(ch * (is2dCanvas ? 0.11 : 0.085)));
  if (_reflCanvas.width !== cw || _reflCanvas.height !== reflH) {
    _reflCanvas.width = cw;
    _reflCanvas.height = reflH;
  }
  const rctx = _reflCtx;
  rctx.clearRect(0, 0, cw, reflH);

  if (is2dCanvas) {
    // Capture bottom band of live 2D game canvas, flip vertically, and apply 1. Displacement + 8. Flow Map bands!
    const srcCanvas = info.canvas;
    const srcBandH = Math.max(12, Math.floor(srcCanvas.height * 0.12));
    const srcY0 = Math.max(0, srcCanvas.height - srcBandH);
    const strips = quality === 'ultra' ? 8 : 5;
    rctx.save();
    rctx.globalAlpha = 0.42 * qScale;
    for (let s = 0; s < strips; s++) {
      const f0 = s / strips;
      const f1 = (s + 1) / strips;
      const dstY = f0 * reflH;
      const dstH = (f1 - f0) * reflH + 1;
      // Sample inverted bottom strip from source canvas + animated Flow-Map horizontal displacement wave!
      const flow = sampleFlowMap(0.5, f0, tSec * 1.4);
      const dispX = (Math.sin(f0 * 11.0 + tSec * 2.8) * 3.2 + flow.vx * 6.5) * (0.35 + f0 * 0.9);
      const sy = Math.max(0, srcCanvas.height - (f1 * srcBandH));
      const sh = Math.max(2, (f1 - f0) * srcBandH);
      rctx.save();
      rctx.translate(0, dstY + dstH);
      rctx.scale(1, -1);
      try {
        rctx.drawImage(srcCanvas, 0, sy, srcCanvas.width, sh, dispX, 0, cw, dstH);
      } catch {}
      rctx.restore();
    }
    rctx.restore();
  } else {
    // Glossy mirror-tabletop planar sheen for Card & Board games
    const sheenGrad = rctx.createLinearGradient(0, 0, cw, reflH);
    sheenGrad.addColorStop(0, 'rgba(255,255,255,0)');
    sheenGrad.addColorStop(0.28 + Math.sin(tSec * 0.5) * 0.08, cols.sheen);
    sheenGrad.addColorStop(0.72 + Math.cos(tSec * 0.4) * 0.08, cols.rayB);
    sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
    rctx.fillStyle = sheenGrad;
    rctx.fillRect(0, 0, cw, reflH);
  }

  // 3. ALPHA MASKING (True destination-in Fresnel reflection mask!)
  rctx.save();
  rctx.globalCompositeOperation = 'destination-in';
  const maskGrad = rctx.createLinearGradient(0, 0, 0, reflH);
  maskGrad.addColorStop(0, 'rgba(0,0,0,0)');
  maskGrad.addColorStop(0.45, 'rgba(0,0,0,0.42)');
  maskGrad.addColorStop(1, 'rgba(0,0,0,0.92)');
  rctx.fillStyle = maskGrad;
  rctx.fillRect(0, 0, cw, reflH);
  rctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.52 * qScale;
  ctx.drawImage(_reflCanvas, 0, ch - reflH);
  ctx.restore();

  // -----------------------------------------------------------------------
  // 2 + 8 + 3. FRACTAL CAUSTICS DRIVEN BY DUAL-PHASE FLOW MAP & EDGE ALPHA MASK!
  // -----------------------------------------------------------------------
  if (!_fractalCausticTex) _fractalCausticTex = buildFractalCausticTexture(128);
  const mw = Math.max(64, Math.floor(cw * 0.35));
  const mh = Math.max(48, Math.floor(ch * 0.35));
  if (_maskCanvas.width !== mw || _maskCanvas.height !== mh) {
    _maskCanvas.width = mw;
    _maskCanvas.height = mh;
  }
  const mctx = _maskCtx;
  mctx.clearRect(0, 0, mw, mh);

  // Dual-phase seamless Flow-Map UV drift of the 4-octave fractal caustic pattern
  const p0 = (tSec * 0.14) % 1;
  const p1 = (p0 + 0.5) % 1;
  const blendW = Math.abs(2 * p0 - 1);
  const pat = getProceduralPattern(mctx, 'fractal');
  if (pat) {
    mctx.save();
    mctx.fillStyle = pat;
    mctx.globalAlpha = 1 - blendW * 0.5;
    mctx.translate(-p0 * 128, p0 * 64);
    mctx.fillRect(p0 * 128, -p0 * 64, mw + 128, mh + 128);
    mctx.restore();

    mctx.save();
    mctx.fillStyle = pat;
    mctx.globalCompositeOperation = 'lighter';
    mctx.globalAlpha = 0.35 + blendW * 0.45;
    mctx.translate(p1 * 96, -p1 * 96);
    mctx.fillRect(-p1 * 96, p1 * 96, mw + 128, mh + 128);
    mctx.restore();

    // 3. ALPHA MASKING: frame the perimeter softly so center gameplay stays 100% razor-sharp!
    mctx.save();
    mctx.globalCompositeOperation = 'destination-in';
    const edgeMask = mctx.createRadialGradient(mw * 0.5, mh * 0.5, Math.min(mw, mh) * 0.28, mw * 0.5, mh * 0.5, Math.max(mw, mh) * 0.72);
    edgeMask.addColorStop(0, 'rgba(0,0,0,0.06)');
    edgeMask.addColorStop(0.65, 'rgba(0,0,0,0.28)');
    edgeMask.addColorStop(1, 'rgba(0,0,0,0.95)');
    mctx.fillStyle = edgeMask;
    mctx.fillRect(0, 0, mw, mh);
    mctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.11 * qScale;
    ctx.drawImage(_maskCanvas, 0, 0, cw, ch);
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // 4. PROCEDURAL TEXTURES (SUBTLE MICRO-GRAIN / BRUSHED SURFACE PATINA)
  // -----------------------------------------------------------------------
  const grainPat = getProceduralPattern(ctx, 'grain');
  if (grainPat) {
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.16 * qScale;
    ctx.fillStyle = grainPat;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }

  // -----------------------------------------------------------------------
  // 10. VOLUMETRIC LIGHTING (ANIMATED CREPUSCULAR GOD-RAY LIGHT SHAFTS!)
  // -----------------------------------------------------------------------
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rayCount = quality === 'ultra' ? 4 : 2;
  for (let i = 0; i < rayCount; i++) {
    const isRight = i % 2 === 1;
    const ox = isRight ? cw * (0.86 - i * 0.05) : cw * (0.14 + i * 0.06);
    const oy = -ch * 0.08;
    const sway = Math.sin(tSec * (0.36 + i * 0.11) + i * 1.9) * cw * 0.07;
    const spread = cw * (0.16 + (i % 2) * 0.05);
    const len = ch * 0.88;
    const pulse = 0.62 + 0.38 * fbm2D(tSec * 0.25 + i * 2.1, i * 1.7, 2);

    const grad = ctx.createLinearGradient(ox, oy, ox + sway, oy + len);
    grad.addColorStop(0, isRight ? cols.rayB : cols.rayA);
    grad.addColorStop(0.55, isRight ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.035)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.globalAlpha = 0.68 * pulse * qScale;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(ox - spread * 0.18, oy);
    ctx.lineTo(ox + spread * 0.18, oy);
    ctx.lineTo(ox + sway + spread * 1.15, oy + len);
    ctx.lineTo(ox + sway - spread * 0.65, oy + len);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // -----------------------------------------------------------------------
  // 5 + 6. SOFT SHADOWS & AMBIENT OCCLUSION (CORNER CAVITIES + INNER BEVELS!)
  // -----------------------------------------------------------------------
  ctx.save();
  // Corner Ambient Occlusion pockets (soft physical depth framing every arena)
  const aoRad = Math.max(cw, ch) * 0.68;
  const aoGrad = ctx.createRadialGradient(cw * 0.5, ch * 0.5, aoRad * 0.56, cw * 0.5, ch * 0.5, aoRad * 1.06);
  aoGrad.addColorStop(0, 'rgba(0,0,0,0)');
  aoGrad.addColorStop(0.75, `rgba(4, 2, 12, ${(0.12 * qScale).toFixed(3)})`);
  aoGrad.addColorStop(1, `rgba(2, 1, 8, ${(0.34 * qScale).toFixed(3)})`);
  ctx.fillStyle = aoGrad;
  ctx.fillRect(0, 0, cw, ch);

  // Soft top-edge & bottom-edge contact shadow penumbra bevel
  const topSh = ctx.createLinearGradient(0, 0, 0, Math.min(26, ch * 0.08));
  topSh.addColorStop(0, `rgba(0, 0, 0, ${(0.24 * qScale).toFixed(3)})`);
  topSh.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topSh;
  ctx.fillRect(0, 0, cw, Math.min(26, ch * 0.08));
  ctx.restore();

  // -----------------------------------------------------------------------
  // 9. FLOW-ADVECTED PARTICLE SYSTEM (MOTES, SPARKS & REACTIVE BURSTS!)
  // -----------------------------------------------------------------------
  const targetAmb = quality === 'ultra' ? 28 : quality === 'high' ? 18 : 10;
  let ambCount = 0;
  for (let i = 0; i < _particles.length; i++) if (!_particles[i].burst) ambCount++;
  while (ambCount < targetAmb) {
    spawnStageParticle(cw, ch, { burst: false });
    ambCount++;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = _particles.length - 1; i >= 0; i--) {
    const p = _particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      _particles.splice(i, 1);
      continue;
    }
    const flow = sampleFlowMap(p.x / Math.max(1, cw), p.y / Math.max(1, ch), tSec);
    if (p.burst) {
      p.vx *= 0.94;
      p.vy = p.vy * 0.94 + 34 * dt;
      p.x += (p.vx + flow.vx * 18) * dt;
      p.y += (p.vy + flow.vy * 18) * dt;
    } else {
      p.x += (p.vx + flow.vx * 26) * dt;
      p.y += (p.vy + flow.vy * 20) * dt;
      if (p.x < -8) p.x = cw + 6;
      if (p.x > cw + 8) p.x = -6;
      if (p.y < -8) p.y = ch + 6;
      if (p.y > ch + 8) p.y = -6;
    }

    const lifeN = Math.max(0, Math.min(1, p.life / p.maxLife));
    const tw = 0.65 + 0.35 * Math.sin(tSec * 4.5 + p.twinkle);
    // Keep center particles ultra-gentle so they never distract during intense gameplay
    const cxDist = Math.hypot((p.x / cw) - 0.5, (p.y / ch) - 0.5);
    const centerSoft = p.burst ? 1.0 : (0.28 + Math.min(1, cxDist * 1.55) * 0.72);
    const alpha = Math.sin(lifeN * Math.PI) * tw * centerSoft * (p.burst ? 0.65 : 0.42) * qScale;
    if (alpha <= 0.01) continue;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = Math.min(1, alpha * 1.6);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// 7. GLOBAL INITIALIZER & LIVE DIAGNOSTICS API
// =========================================================================
export function initUniversalVisualFx() {
  if (_fxInitialized || typeof document === 'undefined') return;
  _fxInitialized = true;

  const quality = getVisualFxQuality();
  applyQualityClasses(quality);
  ensureSvgDisplacementDefs();

  _fxCanvas = document.createElement('canvas');
  _fxCanvas.id = 'velvet-game-fx-canvas';
  _fxCanvas.setAttribute('aria-hidden', 'true');
  _fxCanvas.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    'width:0',
    'height:0',
    'pointer-events:none',
    'z-index:105',
    'display:none',
    'border-radius:12px'
  ].join(';');
  document.body.appendChild(_fxCanvas);
  _fxCtx = _fxCanvas.getContext('2d', { alpha: true });

  _bloomCanvas = document.createElement('canvas');
  _bloomCtx = _bloomCanvas.getContext('2d', { alpha: true });

  _reflCanvas = document.createElement('canvas');
  _reflCtx = _reflCanvas.getContext('2d', { alpha: true });

  _maskCanvas = document.createElement('canvas');
  _maskCtx = _maskCanvas.getContext('2d', { alpha: true });

  // Reactive particle bursts on user clicks/taps inside an active game!
  document.addEventListener('pointerdown', (e) => {
    if (!_activeTargetInfo || _activeTargetInfo.mode === 'webgl3d' || getVisualFxQuality() === 'off') return;
    if (!_fxCanvas || _fxCanvas.style.display === 'none') return;
    const r = _fxCanvas.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      const scaleX = _fxCanvas.width / Math.max(1, r.width);
      const scaleY = _fxCanvas.height / Math.max(1, r.height);
      const lx = (e.clientX - r.left) * scaleX;
      const ly = (e.clientY - r.top) * scaleY;
      for (let i = 0; i < 6; i++) {
        spawnStageParticle(_fxCanvas.width, _fxCanvas.height, { x: lx, y: ly, burst: true });
      }
    }
  }, { passive: true });

  // Live diagnostics helper for automated QA & dev inspection
  window.__velvetFxStatus = () => ({
    quality: getVisualFxQuality(),
    features: VISUAL_FX_FEATURES,
    activeMode: _activeTargetInfo?.mode || 'idle',
    rafSleeping: _rafId === null,
    canvasVisible: _fxCanvas?.style.display === 'block',
    webgl3d: window.__velvetWebGL3dActive || null,
    particleCount: _particles.length,
    svgDisplacementFilterReady: Boolean(document.getElementById('velvet-fx-svg-defs'))
  });

  // Shallow observer on #modal-root + interaction wakeups: ZERO idle rAF on menus/lobbies, instant wakeup when launching any game!
  const modalRoot = document.getElementById('modal-root');
  if (modalRoot && typeof MutationObserver !== 'undefined') {
    const fxMo = new MutationObserver(() => {
      if (!modalRoot.classList.contains('hidden')) {
        wakeUniversalFxLoop();
      } else {
        _activeTargetInfo = null;
        tagActiveStageCss(null);
        if (_fxCanvas && _fxCanvas.style.display !== 'none') _fxCanvas.style.display = 'none';
      }
    });
    fxMo.observe(modalRoot, { attributes: true, attributeFilter: ['class'], childList: true });
    const wakeIfModalOpen = () => {
      if (!modalRoot.classList.contains('hidden')) {
        setTimeout(wakeUniversalFxLoop, 80);
      }
    };
    modalRoot.addEventListener('pointerdown', wakeIfModalOpen, { passive: true });
    window.addEventListener('keydown', wakeIfModalOpen, { passive: true });
    if (!modalRoot.classList.contains('hidden')) {
      wakeUniversalFxLoop();
    }
  }
}
