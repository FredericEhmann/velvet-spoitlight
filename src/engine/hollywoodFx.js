// Velvet & Spotlight — 🎬✨ HOLLYWOOD BLOCKBUSTER ANIMATIONS & SPECIAL EFFECTS ENGINE
// Delivers IMAX-grade, strictly non-blocking (`pointer-events: none`) cinematic visuals synced live
// to the Hans Zimmer Symphonic Orchestra & upgraded Cinema Sound Engine across EVERY minigame:
//   • Anamorphic Horizontal Lens Flares (electric cyan / gold glass streaks + hexagonal bokeh ghosts)
//   • Expanding Chromatic Prism Shockwave Ripples on heavy hits, KOs, goals & victories
//   • Cinema Trailer Ember & Gold Spark Showers with motion-blur velocity streaks
//   • Brief Non-Blocking Widescreen Letterbox Reveal + "Original Score" Title Credit Pill on game launch
//   • Beat-Synced Orchestra BRAAAM Rim Pulses so every stage breathes with the symphonic score!
//   • Zero CPU idle cost (rAF automatically stops when no cinema FX are active!)

import { audio } from './audio.js';
import { zimmerOrchestra } from './zimmerOrchestra.js';

let _initialized = false;
let _canvas = null;
let _ctx = null;
let _rafId = null;
let _lastTs = 0;
let _lastDrawTs = 0;

function isPhoneViewport() {
  return Boolean(
    typeof document !== 'undefined' &&
    (document.body?.classList?.contains('device-phone') ||
      (window.innerWidth <= 860 && ('ontouchstart' in window || (navigator?.maxTouchPoints || 0) > 0)))
  );
}

const _flares = [];      // { x, y, color, secondary, life, maxLife, width, angle, intensity }
const _shockwaves = [];  // { x, y, r, maxR, color, life, maxLife, lineW }
const _embers = [];      // { x, y, vx, vy, size, color, life, maxLife, drag }
const _pulses = [];      // { color, life, maxLife, strength }

let _slateTimer = null;
let _letterboxTimer = null;
let _lastHitFxMs = 0;

function isFxDisabled() {
  return typeof window !== 'undefined' && window.__velvetFxQuality === 'off';
}

function ensureCanvasSize() {
  if (!_canvas) return;
  const dpr = Math.min(isPhoneViewport() ? 1.0 : 1.5, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.floor(window.innerWidth * dpr));
  const h = Math.max(1, Math.floor(window.innerHeight * dpr));
  if (_canvas.width !== w || _canvas.height !== h) {
    _canvas.width = w;
    _canvas.height = h;
  }
}

function kickLoop() {
  if (_rafId || !_canvas || !_ctx) return;
  _lastTs = performance.now();
  _rafId = requestAnimationFrame(renderHollywoodFx);
}

// =========================================================================
// 1. PUBLIC HOLLYWOOD SPECIAL EFFECTS TRIGGERS
// =========================================================================
export function spawnAnamorphicFlare({
  x = null,
  y = null,
  color = '#38bdf8',
  secondary = '#facc15',
  intensity = 0.85,
  duration = 0.95,
  width = 0.88
} = {}) {
  if (isFxDisabled() || !_canvas) return;
  if (_flares.length >= 6) _flares.shift();
  const w = window.innerWidth;
  const h = window.innerHeight;
  _flares.push({
    x: x ?? (w * (0.35 + Math.random() * 0.3)),
    y: y ?? (h * (0.28 + Math.random() * 0.24)),
    color,
    secondary,
    intensity: Math.min(1.15, intensity),
    life: duration,
    maxLife: duration,
    width: w * width
  });
  kickLoop();
}

export function spawnChromaticShockwave({
  x = null,
  y = null,
  color = '#38bdf8',
  maxRadius = 340,
  duration = 0.62,
  lineWidth = 4.5
} = {}) {
  if (isFxDisabled() || !_canvas) return;
  if (_shockwaves.length >= 8) _shockwaves.shift();
  _shockwaves.push({
    x: x ?? window.innerWidth * 0.5,
    y: y ?? window.innerHeight * 0.5,
    r: 16,
    maxR: maxRadius,
    color,
    life: duration,
    maxLife: duration,
    lineW: lineWidth
  });
  kickLoop();
}

export function spawnHollywoodEmbers({
  x = null,
  y = null,
  count = 24,
  palette = ['#facc15', '#fb923c', '#fde047', '#38bdf8', '#ffffff'],
  speed = 260,
  duration = 1.45,
  spreadFullWidth = false
} = {}) {
  if (isFxDisabled() || !_canvas) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const cap = Math.min(count, Math.max(0, 72 - _embers.length));
  for (let i = 0; i < cap; i++) {
    const sx = spreadFullWidth ? Math.random() * w : (x ?? w * 0.5) + (Math.random() - 0.5) * 40;
    const sy = spreadFullWidth ? h * (0.72 + Math.random() * 0.28) : (y ?? h * 0.5) + (Math.random() - 0.5) * 30;
    const ang = spreadFullWidth ? (-Math.PI * 0.5 + (Math.random() - 0.5) * 0.9) : (Math.random() * Math.PI * 2);
    const spd = speed * (0.4 + Math.random() * 0.85);
    const life = duration * (0.65 + Math.random() * 0.55);
    _embers.push({
      x: sx,
      y: sy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - (spreadFullWidth ? 40 : 65),
      size: 1.8 + Math.random() * 3.0,
      color: palette[i % palette.length],
      life,
      maxLife: life,
      drag: 0.965
    });
  }
  if (cap > 0) kickLoop();
}

export function triggerCinemaRimPulse({ color = '#facc15', strength = 0.28, duration = 0.65 } = {}) {
  if (isFxDisabled() || !_canvas) return;
  if (_pulses.length >= 4) _pulses.shift();
  _pulses.push({ color, strength, life: duration, maxLife: duration });
  kickLoop();
}

// =========================================================================
// 2. NON-BLOCKING HOLLYWOOD OPENING LETTERBOX + SCORE CREDIT SLATE
// =========================================================================
function escHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function triggerHollywoodOpeningSlate({ gameTitle = '', scoreTitle = '', scoreSubtitle = '', bpm = 120, accentColor = '#facc15' } = {}) {
  if (typeof document === 'undefined' || isFxDisabled()) return;

  // 1. Ultra-brief sleek widescreen anamorphic cinema bars (non-blocking, glides away in 1.2s!)
  document.querySelectorAll('.hollywood-letterbox').forEach((n) => n.remove());
  if (_letterboxTimer) clearTimeout(_letterboxTimer);
  const lb = document.createElement('div');
  lb.className = 'hollywood-letterbox';
  lb.setAttribute('aria-hidden', 'true');
  lb.innerHTML = '<div class="hlb-top"></div><div class="hlb-bot"></div>';
  document.body.appendChild(lb);
  requestAnimationFrame(() => lb.classList.add('is-in'));
  _letterboxTimer = setTimeout(() => {
    lb.classList.remove('is-in');
    lb.classList.add('is-out');
    setTimeout(() => lb.remove(), 480);
  }, 950);

  // 2. Compact Hollywood "Original Score" Credit Pill near top-center (translucent & pointer-events: none!)
  document.querySelectorAll('.hollywood-score-slate').forEach((n) => n.remove());
  if (_slateTimer) clearTimeout(_slateTimer);
  const slate = document.createElement('div');
  slate.className = 'hollywood-score-slate';
  slate.setAttribute('aria-hidden', 'true');
  slate.style.setProperty('--hw-accent', accentColor || '#facc15');
  slate.innerHTML = `
    <div class="hw-flare-sweep"></div>
    <span class="hw-kicker">🎻 SYMPHONIC SCORE · ${bpm ? `${bpm} BPM` : 'IMAX ORCHESTRA'}</span>
    <strong class="hw-title">${escHtml(scoreTitle || gameTitle || 'Overture')}</strong>
    ${scoreSubtitle ? `<span class="hw-sub">${escHtml(scoreSubtitle)}</span>` : ''}
  `;
  document.body.appendChild(slate);
  requestAnimationFrame(() => slate.classList.add('is-in'));
  _slateTimer = setTimeout(() => {
    slate.classList.remove('is-in');
    slate.classList.add('is-out');
    setTimeout(() => slate.remove(), 520);
  }, 2650);

  // 3. Signature opening Anamorphic Lens Flare + Golden Trailer Embers!
  spawnAnamorphicFlare({
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.16,
    color: accentColor || '#38bdf8',
    secondary: '#ffd996',
    intensity: 0.92,
    duration: 1.15,
    width: 0.92
  });
  spawnHollywoodEmbers({
    count: 18,
    spreadFullWidth: true,
    speed: 140,
    duration: 1.8,
    palette: [accentColor || '#facc15', '#ffd996', '#ffffff', '#38bdf8']
  });
}

export function triggerHollywoodVictoryFinale({ accentColor = '#facc15' } = {}) {
  if (isFxDisabled()) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  spawnAnamorphicFlare({ x: w * 0.5, y: h * 0.34, color: '#facc15', secondary: '#f472b6', intensity: 1.1, duration: 1.5, width: 1.0 });
  spawnChromaticShockwave({ x: w * 0.5, y: h * 0.42, color: accentColor, maxRadius: Math.max(w, h) * 0.52, duration: 0.92, lineWidth: 6 });
  spawnHollywoodEmbers({ x: w * 0.5, y: h * 0.45, count: 36, speed: 340, duration: 2.0 });
  triggerCinemaRimPulse({ color: '#facc15', strength: 0.36, duration: 1.1 });
  setTimeout(() => {
    spawnAnamorphicFlare({ x: w * 0.32, y: h * 0.28, color: '#38bdf8', secondary: '#fde047', intensity: 0.8, duration: 1.1, width: 0.78 });
    spawnHollywoodEmbers({ x: w * 0.72, y: h * 0.36, count: 20, speed: 260, duration: 1.5 });
  }, 260);
}

// =========================================================================
// 3. 60FPS CANVAS RENDER LOOP (AUTO-SLEEPS WHEN IDLE!)
// =========================================================================
function renderHollywoodFx(ts) {
  if (!_canvas || !_ctx) {
    _rafId = null;
    return;
  }
  if (document.hidden) {
    _lastTs = ts;
    _rafId = requestAnimationFrame(renderHollywoodFx);
    return;
  }
  const phone = isPhoneViewport();
  if (phone && _lastDrawTs && ts - _lastDrawTs < 33) {
    _rafId = requestAnimationFrame(renderHollywoodFx);
    return;
  }
  _lastDrawTs = ts;
  const dt = Math.min(0.06, Math.max(0.001, (ts - _lastTs) * 0.001));
  _lastTs = ts;

  const activeTotal = _flares.length + _shockwaves.length + _embers.length + _pulses.length;
  if (activeTotal === 0 || isFxDisabled()) {
    _ctx.setTransform(1, 0, 0, 1, 0, 0);
    _ctx.clearRect(0, 0, _canvas.width, _canvas.height);
    _rafId = null;
    return;
  }

  ensureCanvasSize();
  const dpr = Math.min(phone ? 1.0 : 1.5, window.devicePixelRatio || 1);
  const ctx = _ctx;
  const W = window.innerWidth;
  const H = window.innerHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);

  // 1. Beat-Synced Orchestra Rim Pulses
  for (let i = _pulses.length - 1; i >= 0; i--) {
    const p = _pulses[i];
    p.life -= dt;
    if (p.life <= 0) { _pulses.splice(i, 1); continue; }
    const k = Math.sin((p.life / p.maxLife) * Math.PI);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.36, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, p.color);
    ctx.globalAlpha = k * p.strength;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // 2. Expanding Chromatic Prism Shockwaves
  for (let i = _shockwaves.length - 1; i >= 0; i--) {
    const s = _shockwaves[i];
    s.life -= dt;
    if (s.life <= 0) { _shockwaves.splice(i, 1); continue; }
    const prog = 1 - s.life / s.maxLife;
    const ease = 1 - Math.pow(1 - prog, 3);
    const rad = s.r + (s.maxR - s.r) * ease;
    const alpha = (1 - prog) * 0.65;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // RGB chromatic fringe rings!
    [
      { dr: -4, col: '#38bdf8', a: alpha * 0.6 },
      { dr: 0,  col: s.color,   a: alpha * 0.95 },
      { dr: 4,  col: '#f43f5e', a: alpha * 0.55 }
    ].forEach((ring) => {
      if (rad + ring.dr <= 2) return;
      ctx.globalAlpha = ring.a;
      ctx.strokeStyle = ring.col;
      ctx.lineWidth = Math.max(1, s.lineW * (1 - prog * 0.65));
      ctx.beginPath();
      ctx.arc(s.x, s.y, rad + ring.dr, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  // 3. Anamorphic Horizontal Lens Flares (IMAX Glass Streak + Hex Bokeh Ghosts!)
  for (let i = _flares.length - 1; i >= 0; i--) {
    const f = _flares[i];
    f.life -= dt;
    if (f.life <= 0) { _flares.splice(i, 1); continue; }
    const prog = 1 - f.life / f.maxLife;
    const env = Math.sin(prog * Math.PI) * f.intensity;
    const halfW = f.width * (0.42 + 0.16 * Math.sin(prog * Math.PI));

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Primary razor-wide anamorphic horizontal streak
    const hGrad = ctx.createLinearGradient(f.x - halfW, f.y, f.x + halfW, f.y);
    hGrad.addColorStop(0, 'rgba(0,0,0,0)');
    hGrad.addColorStop(0.28, f.color);
    hGrad.addColorStop(0.5, '#ffffff');
    hGrad.addColorStop(0.72, f.secondary);
    hGrad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.globalAlpha = env * 0.42;
    ctx.fillStyle = hGrad;
    ctx.fillRect(f.x - halfW, f.y - 4.5, halfW * 2, 9);

    ctx.globalAlpha = env * 0.72;
    ctx.fillRect(f.x - halfW * 0.72, f.y - 1.5, halfW * 1.44, 3);

    // Blazing optical star core
    const core = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, 68);
    core.addColorStop(0, 'rgba(255,255,255,0.95)');
    core.addColorStop(0.26, f.color);
    core.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = env * 0.55;
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 68, 0, Math.PI * 2);
    ctx.fill();

    // Subtle cinema hexagonal aperture bokeh ghosts reflected across screen center
    const dx = W * 0.5 - f.x;
    const dy = H * 0.5 - f.y;
    [0.45, 0.95, 1.45].forEach((mult, idx) => {
      const gx = f.x + dx * mult;
      const gy = f.y + dy * mult;
      const gr = 14 + idx * 10;
      ctx.globalAlpha = env * (0.14 - idx * 0.03);
      ctx.fillStyle = idx % 2 === 0 ? f.secondary : f.color;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k;
        const vx = gx + Math.cos(a) * gr;
        const vy = gy + Math.sin(a) * gr;
        if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  // 4. Cinema Trailer Embers & Motion-Streaked Sparks
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = _embers.length - 1; i >= 0; i--) {
    const e = _embers[i];
    e.life -= dt;
    if (e.life <= 0) { _embers.splice(i, 1); continue; }
    const prevX = e.x;
    const prevY = e.y;
    e.vx *= e.drag;
    e.vy = e.vy * e.drag + 110 * dt;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    const a = Math.sin((e.life / e.maxLife) * Math.PI);

    // Motion streak tail
    ctx.globalAlpha = a * 0.62;
    ctx.strokeStyle = e.color;
    ctx.lineWidth = e.size * 0.95;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(e.x, e.y);
    ctx.stroke();

    // Glowing hot core
    ctx.globalAlpha = a * 0.92;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  _rafId = requestAnimationFrame(renderHollywoodFx);
}

// =========================================================================
// 4. GLOBAL INITIALIZATION — SYNCED WITH AUDIO & ZIMMER ORCHESTRA!
// =========================================================================
export function initHollywoodFx() {
  if (_initialized || typeof document === 'undefined') return;
  _initialized = true;

  _canvas = document.createElement('canvas');
  _canvas.id = 'velvet-hollywood-fx-canvas';
  _canvas.setAttribute('aria-hidden', 'true');
  _canvas.style.cssText = [
    'position:fixed',
    'inset:0',
    'width:100vw',
    'height:100vh',
    'pointer-events:none',
    'z-index:99990'
  ].join(';');
  document.body.appendChild(_canvas);
  _ctx = _canvas.getContext('2d', { alpha: true });
  ensureCanvasSize();
  window.addEventListener('resize', ensureCanvasSize, { passive: true });

  // React automatically to EVERY game's sound events across all 78+ minigames!
  audio.onGameSound((ev) => {
    if (!ev || isFxDisabled()) return;
    const now = performance.now();
    const kind = ev.kind;
    if (kind === 'victory' || ev.foley === 'victory_fanfare' || ev.foley === 'victory') {
      triggerHollywoodVictoryFinale({ accentColor: zimmerOrchestra.currentScore?.accentColor || '#facc15' });
      return;
    }
    if (kind === 'braaam' || kind === 'stage_intro') {
      spawnAnamorphicFlare({ color: zimmerOrchestra.currentScore?.accentColor || '#38bdf8', intensity: 0.82, duration: 0.95 });
      triggerCinemaRimPulse({ color: zimmerOrchestra.currentScore?.accentColor || '#facc15', strength: 0.24, duration: 0.72 });
      return;
    }
    if (kind === 'impact' || ev.foley === 'ko_boom' || (kind === 'hit' && (ev.power || 1) >= 1.15)) {
      if (now - _lastHitFxMs < 220) return;
      _lastHitFxMs = now;
      spawnChromaticShockwave({ color: '#fb923c', maxRadius: 260, duration: 0.5 });
      spawnAnamorphicFlare({ color: '#fb923c', secondary: '#fde047', intensity: 0.65, duration: 0.55, width: 0.62 });
      spawnHollywoodEmbers({ count: 14, speed: 240, duration: 0.85 });
      return;
    }
    if ((kind === 'combo' && (ev.combo || 1) >= 3) || kind === 'streak' || (ev.foley === 'tetris_clear' && (ev.combo || 1) >= 3)) {
      if (now - _lastHitFxMs < 260) return;
      _lastHitFxMs = now;
      spawnAnamorphicFlare({ color: '#38bdf8', secondary: '#f472b6', intensity: 0.72, duration: 0.7, width: 0.76 });
      spawnChromaticShockwave({ color: '#a855f7', maxRadius: 220, duration: 0.55 });
      return;
    }
    if (kind === 'romance' || kind === 'shimmer') {
      spawnAnamorphicFlare({ color: '#f472b6', secondary: '#ffd996', intensity: 0.52, duration: 0.85, width: 0.65 });
      spawnHollywoodEmbers({ count: 10, speed: 120, duration: 1.2, palette: ['#f472b6', '#ffd996', '#ffffff'] });
    }
  });

  // Breathe subtly with the Hans Zimmer Orchestra's BRAAAM downbeats!
  zimmerOrchestra.onBeat((beat) => {
    if (isFxDisabled()) return;
    if (beat.kind === 'braaam') {
      triggerCinemaRimPulse({ color: beat.color || '#facc15', strength: 0.16, duration: 0.85 });
      spawnHollywoodEmbers({ count: 6, spreadFullWidth: true, speed: 90, duration: 1.6, palette: [beat.color || '#facc15', '#ffffff'] });
    }
  });

  if (typeof window !== 'undefined') {
    window.__hollywoodFx = {
      spawnAnamorphicFlare,
      spawnChromaticShockwave,
      spawnHollywoodEmbers,
      triggerHollywoodOpeningSlate,
      triggerHollywoodVictoryFinale,
      status: () => ({
        initialized: _initialized,
        activeFlares: _flares.length,
        activeShockwaves: _shockwaves.length,
        activeEmbers: _embers.length,
        canvasMounted: Boolean(document.getElementById('velvet-hollywood-fx-canvas'))
      })
    };
  }
}
