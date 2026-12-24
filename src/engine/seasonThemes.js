// Velvet & Spotlight — 🎄🌸☀️🍂 UNIVERSAL SEASONAL THEME ENGINE FOR EVERY GAME!
// Automatically matches the real-world calendar season (Winter = Christmas in Dec/Jan/Feb,
// Spring = Sakura in Mar/Apr/May, Summer = Tropical Sunset in Jun/Jul/Aug, Autumn = Harvest in Sep/Oct/Nov)
// and allows 1-click live season switching across ALL 65+ 3D WebGL, 2D Canvas, Card & Board games!

const STORAGE_KEY = 'velvet_season_theme_v1';

export const SEASON_ORDER = ['auto', 'winter', 'spring', 'summer', 'autumn', 'classic'];

export const SEASON_THEMES = {
  winter: {
    id: 'winter',
    icon: '🎄',
    name: 'Winter · Christmas',
    short: '🎄 Christmas',
    badge: '🎄❄️ CHRISTMAS WINTER WONDERLAND',
    accent: '#ef4444',
    accent2: '#22c55e',
    gold: '#facc15',
    lights: ['#ef4444', '#22c55e', '#facc15', '#38bdf8', '#f8fafc'],
    particleKind: 'snow',
    webgl: {
      snowAmount: 0.34,
      sunTint: [0.96, 0.99, 1.08],
      skyTint: [0.68, 0.85, 1.06],
      groundTint: [0.76, 0.85, 0.95],
      fogTint: [0.46, 0.62, 0.80],
      blend: 0.36
    },
    dust2: {
      skyTop: '#162b4a',
      skyMid: '#4f7aa8',
      skyHor: '#e0f2fe',
      floor0: '#e2e8f0',
      floor1: '#cbd5e1',
      floor2: '#94a3b8',
      floor3: '#64748b',
      banner: '🎄 SNOWY CHRISTMAS DUST2'
    },
    pacman: {
      wallTop: '#38bdf8',
      wallMid: '#155e75',
      wallLo: '#0c2a3a',
      wallBorder: '#bae6fd',
      wallGlow: 'rgba(186, 230, 253, 0.22)',
      dotCol: '#fef08a',
      dotGlow: 'rgba(239, 68, 68, 0.34)',
      borderCol: '#22c55e',
      hat: 'santa',
      glitchCols: ['#ef4444', '#22c55e', '#fef08a', '#bae6fd', '#ffffff']
    },
    puzzle: {
      beamL: 'rgba(239, 68, 68, 0.14)',
      beamR: 'rgba(34, 197, 94, 0.14)',
      bg0: '#0b192e',
      bg1: '#1d0d24',
      bg2: '#0b2418',
      moteA: 'rgba(224,242,254,0.34)',
      moteB: 'rgba(250,204,21,0.28)'
    }
  },
  spring: {
    id: 'spring',
    icon: '🌸',
    name: 'Spring · Sakura',
    short: '🌸 Spring',
    badge: '🌸✨ SPRING SAKURA FESTIVAL',
    accent: '#f472b6',
    accent2: '#34d399',
    gold: '#fde047',
    lights: ['#f9a8d4', '#fbcfe8', '#6ee7b7', '#fef08a', '#c4b5fd'],
    particleKind: 'sakura',
    webgl: {
      snowAmount: 0.0,
      sunTint: [1.06, 1.00, 0.94],
      skyTint: [0.80, 0.78, 1.02],
      groundTint: [0.34, 0.56, 0.38],
      fogTint: [0.46, 0.38, 0.54],
      blend: 0.24
    },
    dust2: {
      skyTop: '#2c4a8a',
      skyMid: '#7ca7de',
      skyHor: '#fce7f3',
      floor0: '#d6b48a',
      floor1: '#cba678',
      floor2: '#b08b5c',
      floor3: '#876840',
      banner: '🌸 SPRING BLOSSOM DUST2'
    },
    pacman: {
      wallTop: '#ec4899',
      wallMid: '#831843',
      wallLo: '#3b0724',
      wallBorder: '#f9a8d4',
      wallGlow: 'rgba(244, 114, 182, 0.20)',
      dotCol: '#fef08a',
      dotGlow: 'rgba(244, 114, 182, 0.30)',
      borderCol: '#f472b6',
      hat: 'flower',
      glitchCols: ['#f472b6', '#6ee7b7', '#fef08a', '#c4b5fd', '#ffffff']
    },
    puzzle: {
      beamL: 'rgba(244, 114, 182, 0.14)',
      beamR: 'rgba(52, 211, 153, 0.14)',
      bg0: '#1c102e',
      bg1: '#281330',
      bg2: '#102624',
      moteA: 'rgba(249,168,212,0.30)',
      moteB: 'rgba(110,231,183,0.26)'
    }
  },
  summer: {
    id: 'summer',
    icon: '☀️',
    name: 'Summer · Tropical',
    short: '☀️ Summer',
    badge: '☀️🌴 SUMMER TROPICAL SUNSET',
    accent: '#fb923c',
    accent2: '#22d3ee',
    gold: '#facc15',
    lights: ['#fb923c', '#facc15', '#22d3ee', '#fb7185', '#4ade80'],
    particleKind: 'sunspark',
    webgl: {
      snowAmount: 0.0,
      sunTint: [1.12, 1.02, 0.84],
      skyTint: [0.42, 0.82, 1.05],
      groundTint: [0.45, 0.40, 0.24],
      fogTint: [0.54, 0.38, 0.28],
      blend: 0.25
    },
    dust2: {
      skyTop: '#0369a1',
      skyMid: '#38bdf8',
      skyHor: '#fde68a',
      floor0: '#e2bd7c',
      floor1: '#d9ae68',
      floor2: '#bd8f4b',
      floor3: '#946d34',
      banner: '☀️ TROPICAL SUMMER DUST2'
    },
    pacman: {
      wallTop: '#06b6d4',
      wallMid: '#0e7490',
      wallLo: '#083344',
      wallBorder: '#67e8f9',
      wallGlow: 'rgba(34, 211, 238, 0.22)',
      dotCol: '#fde047',
      dotGlow: 'rgba(251, 146, 60, 0.34)',
      borderCol: '#fb923c',
      hat: 'shades',
      glitchCols: ['#fb923c', '#22d3ee', '#facc15', '#fb7185', '#4ade80']
    },
    puzzle: {
      beamL: 'rgba(251, 146, 60, 0.14)',
      beamR: 'rgba(34, 211, 238, 0.14)',
      bg0: '#0a2036',
      bg1: '#2b1224',
      bg2: '#2e1a0c',
      moteA: 'rgba(253,224,71,0.32)',
      moteB: 'rgba(103,232,249,0.28)'
    }
  },
  autumn: {
    id: 'autumn',
    icon: '🍂',
    name: 'Autumn · Harvest',
    short: '🍂 Autumn',
    badge: '🍂🎃 AUTUMN HARVEST FEST',
    accent: '#f59e0b',
    accent2: '#e11d48',
    gold: '#fbbf24',
    lights: ['#f59e0b', '#ea580c', '#e11d48', '#a855f7', '#fde047'],
    particleKind: 'leaves',
    webgl: {
      snowAmount: 0.0,
      sunTint: [1.10, 0.86, 0.62],
      skyTint: [0.68, 0.44, 0.52],
      groundTint: [0.42, 0.26, 0.14],
      fogTint: [0.46, 0.26, 0.22],
      blend: 0.28
    },
    dust2: {
      skyTop: '#3b152a',
      skyMid: '#9a3412',
      skyHor: '#fed7aa',
      floor0: '#c78a52',
      floor1: '#b5743e',
      floor2: '#92562a',
      floor3: '#693b1a',
      banner: '🍂 AUTUMN HARVEST DUST2'
    },
    pacman: {
      wallTop: '#ea580c',
      wallMid: '#7c2d12',
      wallLo: '#3b1206',
      wallBorder: '#fdba74',
      wallGlow: 'rgba(245, 158, 11, 0.22)',
      dotCol: '#fde047',
      dotGlow: 'rgba(245, 158, 11, 0.36)',
      borderCol: '#f59e0b',
      hat: 'leaf',
      glitchCols: ['#f59e0b', '#e11d48', '#a855f7', '#fde047', '#fb923c']
    },
    puzzle: {
      beamL: 'rgba(245, 158, 11, 0.14)',
      beamR: 'rgba(225, 29, 72, 0.14)',
      bg0: '#22101e',
      bg1: '#2b130e',
      bg2: '#1a0c24',
      moteA: 'rgba(251,191,36,0.32)',
      moteB: 'rgba(251,113,133,0.28)'
    }
  },
  classic: {
    id: 'classic',
    icon: '✨',
    name: 'Classic Velvet',
    short: '✨ Classic',
    badge: '',
    accent: '#a855f7',
    accent2: '#38bdf8',
    gold: '#facc15',
    lights: ['#fde047', '#fda4af', '#c4b5fd', '#99f6e4', '#fdba74'],
    particleKind: 'none',
    webgl: { snowAmount: 0.0, blend: 0.0 },
    dust2: null,
    pacman: null,
    puzzle: null
  }
};

const listeners = new Set();

export function getRealWorldSeasonId(now = new Date()) {
  const m = now.getMonth(); // 0=Jan .. 11=Dec
  if (m === 11 || m === 0 || m === 1) return 'winter';
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  return 'autumn';
}

export function getSeasonPreference() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SEASON_ORDER.includes(saved)) return saved;
  } catch {}
  return 'auto';
}

export function getActiveSeasonId() {
  const pref = getSeasonPreference();
  return pref === 'auto' ? getRealWorldSeasonId() : pref;
}

export function getActiveSeasonTheme() {
  return SEASON_THEMES[getActiveSeasonId()] || SEASON_THEMES.winter;
}

export function getSeasonButtonLabel() {
  const pref = getSeasonPreference();
  const theme = getActiveSeasonTheme();
  return pref === 'auto' ? `${theme.short} (Auto)` : theme.short;
}

export function applySeasonBodyClass() {
  if (typeof document === 'undefined' || !document.body) return;
  const activeId = getActiveSeasonId();
  ['season-winter', 'season-spring', 'season-summer', 'season-autumn', 'season-classic'].forEach((cls) => {
    document.body.classList.toggle(cls, cls === `season-${activeId}`);
  });
}

export function setSeasonPreference(pref) {
  const clean = SEASON_ORDER.includes(pref) ? pref : 'auto';
  try {
    localStorage.setItem(STORAGE_KEY, clean);
  } catch {}
  applySeasonBodyClass();
  const theme = getActiveSeasonTheme();
  listeners.forEach((cb) => {
    try { cb(theme, clean); } catch {}
  });
  return theme;
}

export function cycleSeasonTheme() {
  const cur = getSeasonPreference();
  const next = SEASON_ORDER[(SEASON_ORDER.indexOf(cur) + 1) % SEASON_ORDER.length];
  return setSeasonPreference(next);
}

export function onSeasonChange(cb) {
  if (typeof cb === 'function') listeners.add(cb);
  return () => listeners.delete(cb);
}

// Blend helper for 3D WebGL atmosphere vectors ([r, g, b])
function blendVec3(base, target, t) {
  if (!base || !target || !t) return base;
  return [
    base[0] + (target[0] - base[0]) * t,
    base[1] + (target[1] - base[1]) * t,
    base[2] + (target[2] - base[2]) * t
  ];
}

export function applySeasonToWebGlEnv(env = {}) {
  const theme = getActiveSeasonTheme();
  const w = theme?.webgl;
  if (!w || !w.blend) {
    return { ...env, seasonSnow: 0.0 };
  }
  const t = w.blend;
  return {
    ...env,
    sunColor: blendVec3(env.sunColor || [1.05, 0.98, 0.90], w.sunTint, t * 0.85),
    skyColor: blendVec3(env.skyColor || [0.52, 0.72, 0.98], w.skyTint, t),
    groundColor: blendVec3(env.groundColor || [0.22, 0.28, 0.22], w.groundTint, t * 0.9),
    fogColor: blendVec3(env.fogColor || [0.16, 0.22, 0.34], w.fogTint, t * 0.82),
    seasonSnow: Number(w.snowAmount || 0)
  };
}

// =========================================================================
// UNIVERSAL 60FPS FULL-VIEWPORT SEASON OVERLAY (ZERO POINTER BLOCKING!)
// Automatically brings Christmas snow & twinkling fairy lights (Winter),
// Sakura petals (Spring), Golden Sunsparkles (Summer), or Autumn Maple Leaves
// to EVERY SINGLE GAME & SCREEN in Velvet & Spotlight!
// =========================================================================
let overlayInitialized = false;
let overlayRaf = null;

export function initGlobalSeasonOverlay() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  applySeasonBodyClass();
  if (overlayInitialized) return;
  overlayInitialized = true;

  let canvas = document.getElementById('velvet-season-overlay-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'velvet-season-overlay-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100vw',
      height: '100vh',
      pointerEvents: 'none',
      zIndex: '9985',
      display: 'block'
    });
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isPhoneDevice = () =>
    Boolean(
      document.body?.classList?.contains('device-phone') ||
      /iphone|android.*mobile|windows phone/i.test(navigator?.userAgent || '') ||
      (Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 600 &&
        ('ontouchstart' in window || (navigator?.maxTouchPoints || 0) > 0))
    );

  let W = window.innerWidth || 1280;
  let H = window.innerHeight || 720;
  const resize = () => {
    W = Math.max(320, window.innerWidth || 1280);
    H = Math.max(240, window.innerHeight || 720);
    // Keep phones at 1.0 DPR (2.25x fewer pixels/frame than 1.5 DPR, visually identical for soft snow!)
    const maxDpr = isPhoneDevice() ? 1.0 : 1.5;
    const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Feather-light reusable layered-depth particle pool (36 particles -> <0.3ms/frame!)
  const PARTICLE_COUNT = 36;
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const depth = 0.28 + (i % 5) * 0.16; // 0.28 (far) .. 0.92 (near) for silky 3D scroll parallax!
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      depth,
      r: 1.7 + depth * 3.1,
      vx: (Math.random() - 0.5) * 18 * depth,
      vy: (15 + Math.random() * 24) * depth,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2.1,
      ang: Math.random() * Math.PI * 2,
      kindIdx: i % 4
    };
  });

  // Smooth universal scroll-parallax tracking (works on window AND any scrolling modal / arcade grid!)
  const lastScrollByEl = new WeakMap();
  let lastWinY = window.scrollY || 0;
  let scrollAccumY = 0;
  let pendingScrollDelta = 0;
  let scrollSwayVel = 0;
  let ornamentSway = 0;

  const onAnyScroll = (ev) => {
    let dy = 0;
    const tgt = ev?.target;
    if (!tgt || tgt === document || tgt === window) {
      const ny = window.scrollY || document.documentElement?.scrollTop || 0;
      dy = ny - lastWinY;
      lastWinY = ny;
    } else if (typeof tgt.scrollTop === 'number') {
      const prev = lastScrollByEl.has(tgt) ? lastScrollByEl.get(tgt) : tgt.scrollTop;
      dy = tgt.scrollTop - prev;
      lastScrollByEl.set(tgt, tgt.scrollTop);
    }
    if (Math.abs(dy) > 0.2 && Math.abs(dy) < 420) {
      pendingScrollDelta += dy;
      scrollAccumY += dy;
      scrollSwayVel = Math.max(-2.6, Math.min(2.6, scrollSwayVel + dy * 0.0045));
    }
  };
  document.addEventListener('scroll', onAnyScroll, { capture: true, passive: true });
  window.addEventListener('scroll', onAnyScroll, { passive: true });

  // Cached check whether a live gameplay canvas is active (makes overlay even gentler during gameplay!)
  let isLiveGame = false;
  let lastDomCheckTs = 0;
  function checkLiveGame(ts) {
    if (ts - lastDomCheckTs < 260) return isLiveGame;
    lastDomCheckTs = ts;
    isLiveGame = Boolean(
      document.querySelector('#modal-root:not(.hidden) .mg-canvas, #modal-root:not(.hidden) .mlbb-live-stage, #modal-root:not(.hidden) .sts2-run-stage')
    );
    return isLiveGame;
  }

  function drawSnowflake(x, y, rad, ang, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    if (rad < 3.1) {
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(ang);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        ctx.moveTo(Math.cos(a) * -rad, Math.sin(a) * -rad);
        ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTopSeasonGarland(theme, t, liveGame, swayAng) {
    const count = Math.max(10, Math.min(24, Math.floor(W / 66)));
    const lights = theme.lights || ['#ef4444', '#22c55e', '#facc15', '#38bdf8'];
    // Translucent alpha so top HUD pills, game scores & buttons underneath stay 100% clear!
    const masterAlpha = liveGame ? 0.36 : 0.54;
    ctx.save();
    ctx.globalAlpha = masterAlpha;

    // 1. Lush Pine-Needle Garland in Winter (delicate vine in other seasons)
    if (theme.id === 'winter') {
      // Soft evergreen pine-bough silhouette along top 12px
      ctx.strokeStyle = 'rgba(21, 128, 61, 0.72)';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      for (let i = 1; i <= count; i++) {
        const px = (W * i) / count;
        const prevX = (W * (i - 1)) / count;
        ctx.quadraticCurveTo((prevX + px) * 0.5, 13, px, 2);
      }
      ctx.stroke();
      // Frosted pine needle highlights
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.52)';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      for (let i = 1; i <= count; i++) {
        const px = (W * i) / count;
        const prevX = (W * (i - 1)) / count;
        ctx.quadraticCurveTo((prevX + px) * 0.5, 12, px, 2);
      }
      ctx.stroke();
    }

    // 2. Twinkling seasonal bulbs + Scroll-Swaying Glass Christmas Baubles!
    for (let i = 0; i < count; i++) {
      const px = (W * (i + 0.5)) / count;
      const py = 9.5;
      const col = lights[i % lights.length];
      const twinkle = 0.52 + 0.48 * Math.sin(t * 3.5 + i * 1.15);

      // Soft warm glow halo
      ctx.globalAlpha = masterAlpha * twinkle * 0.48;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // Bulb core
      ctx.globalAlpha = masterAlpha * (0.78 + twinkle * 0.22);
      ctx.beginPath();
      ctx.arc(px, py, theme.id === 'winter' ? 3.5 : 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 0.9, py - 0.9, 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Hanging translucent glass Christmas baubles on outer/every 3rd swag (sway gently on scroll!)
      if (theme.id === 'winter' && i % 3 === 1 && !liveGame) {
        const edgeBoost = Math.abs((i + 0.5) / count - 0.5) * 2; // richer on sides, ultra-light in center
        const bx = (W * i) / count;
        const localSway = swayAng * 0.65 + Math.sin(t * 1.9 + i) * 0.08;
        ctx.save();
        ctx.globalAlpha = masterAlpha * (0.45 + edgeBoost * 0.45);
        ctx.translate(bx, 4);
        ctx.rotate(localSway);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke();
        const baubleCol = i % 6 === 1 ? '#dc2626' : '#eab308';
        ctx.fillStyle = baubleCol;
        ctx.beginPath(); ctx.arc(0, 16.5, 5.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc(-1.7, 14.8, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // 3. Festive Christmas Velvet Ribbon Bows & Holly Sprigs in Top Corners!
    if (theme.id === 'winter') {
      [18, W - 18].forEach((cx, idx) => {
        ctx.save();
        ctx.globalAlpha = masterAlpha * 1.12;
        ctx.translate(cx, 12);
        ctx.rotate(swayAng * (idx === 0 ? 0.35 : -0.35));
        // Pine & Holly Leaves
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.ellipse(-7, 0, 8.5, 3.8, -0.42, 0, Math.PI * 2);
        ctx.ellipse(7, 0, 8.5, 3.8, 0.42, 0, Math.PI * 2);
        ctx.fill();
        // Red Velvet Christmas Bow Loops & Tails
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.ellipse(-5, 3, 5.5, 3.2, -0.35, 0, Math.PI * 2);
        ctx.ellipse(5, 3, 5.5, 3.2, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-2, 5); ctx.lineTo(-6, 14);
        ctx.moveTo(2, 5); ctx.lineTo(6, 14);
        ctx.stroke();
        // Golden center knot & holly berries
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(0, 3, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }
    ctx.restore();
  }

  // Soft, ultra-translucent scrolling Christmas pine silhouettes & dreamy Santa Sleigh!
  function drawWinterAtmosphere(t, liveGame, scrollY) {
    ctx.save();
    // 1. Subtle Corner Snowy Pine Trees at bottom corners (fades super faint during live games!)
    const treeAlpha = liveGame ? 0.065 : 0.19;
    const parallaxShift = ((scrollY * 0.12) % 28 + 28) % 28;
    const drawMiniPine = (px, py, sc) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#14532d';
      for (let tier = 0; tier < 3; tier++) {
        const y0 = -28 - tier * 16;
        const w0 = 26 - tier * 5;
        ctx.beginPath();
        ctx.moveTo(0, y0 - 22);
        ctx.lineTo(w0, y0);
        ctx.lineTo(-w0, y0);
        ctx.closePath();
        ctx.fill();
        // Soft frosted snow cap on pine tips
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(0, y0 - 22);
        ctx.lineTo(w0 * 0.42, y0 - 12);
        ctx.lineTo(-w0 * 0.42, y0 - 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#14532d';
      }
      // Golden Christmas Star topper!
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(0, -83, 3.8, 0, Math.PI * 2); ctx.fill();
      // Tiny twinkling ornaments on tree
      const ornCols = ['#ef4444', '#facc15', '#38bdf8'];
      [[-8, -36], [7, -42], [-4, -56], [5, -62]].forEach(([ox, oy], oi) => {
        ctx.fillStyle = ornCols[oi % ornCols.length];
        ctx.beginPath(); ctx.arc(ox, oy, 2.2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    };

    ctx.globalAlpha = treeAlpha;
    // Soft translucent bottom snowdrift rim
    const driftG = ctx.createLinearGradient(0, H - 32, 0, H);
    driftG.addColorStop(0, 'rgba(224, 242, 254, 0)');
    driftG.addColorStop(1, 'rgba(224, 242, 254, 0.45)');
    ctx.fillStyle = driftG;
    ctx.fillRect(0, H - 32, W, 32);

    // Corner evergreen Christmas trees gently breathing with scroll parallax
    const treeY = H + 8 + Math.sin(parallaxShift * 0.22) * 3;
    drawMiniPine(34, treeY, 0.92);
    drawMiniPine(76, treeY + 6, 0.65);
    drawMiniPine(W - 34, treeY, 0.92);
    drawMiniPine(W - 76, treeY + 6, 0.65);

    // 2. Dreamy Translucent Santa's Sleigh & Reindeer gliding high across the winter sky every ~24s!
    const cycleT = t % 24;
    if (cycleT < 11) {
      const prog = cycleT / 11;
      const sx = -90 + prog * (W + 180);
      const sy = 56 + Math.sin(prog * Math.PI * 2) * 14 - (scrollY * 0.04) % 24;
      ctx.globalAlpha = liveGame ? 0.075 : 0.17;
      ctx.save();
      ctx.translate(sx, sy);
      // Golden stardust wake behind sleigh
      ctx.fillStyle = '#fde047';
      for (let st = 1; st <= 5; st++) {
        ctx.beginPath();
        ctx.arc(-18 - st * 11, Math.sin(t * 8 + st) * 3, 1.8 - st * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Sleigh runner & body silhouette
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-16, 6); ctx.quadraticCurveTo(0, 9, 14, 3); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.roundRect(-14, -4, 22, 8, 3); ctx.fill();
      // 2 gliding reindeer silhouettes + glowing red Rudolph nose!
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(44, -2); ctx.stroke();
      [26, 44].forEach((rx, rIdx) => {
        ctx.fillStyle = '#d97706';
        ctx.beginPath(); ctx.ellipse(rx, -1, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(rx + 5, -4, 2.2, 0, Math.PI * 2); ctx.fill();
        if (rIdx === 1) {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(rx + 7.2, -4, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      });
      ctx.restore();
    }
    ctx.restore();
  }

  let lastTs = performance.now();
  let lastDrawTs = 0;
  let lastPhoneMode = isPhoneDevice();
  let clearedIdle = false;
  let t = 0;

  function tick(ts) {
    overlayRaf = requestAnimationFrame(tick);
    if (document.hidden) {
      lastTs = ts;
      return;
    }

    const theme = getActiveSeasonTheme();
    const fxOff = typeof window !== 'undefined' && window.__velvetFxQuality === 'off';
    if (!theme || theme.particleKind === 'none' || fxOff) {
      pendingScrollDelta = 0;
      if (!clearedIdle) {
        ctx.clearRect(0, 0, W, H);
        clearedIdle = true;
      }
      lastTs = ts;
      return;
    }

    const liveGame = checkLiveGame(ts);
    const phone = isPhoneDevice();
    if (phone !== lastPhoneMode) {
      lastPhoneMode = phone;
      resize();
    }
    // Thermal-smart frame cap: prevents 120Hz phones from repainting a full-screen overlay 120x/sec!
    // Phone menu: ~18fps, Phone live game: ~14fps, Desktop/Xbox: ~30fps (silky snow, ~8-12x less GPU heat!)
    const minFrameMs = phone ? (liveGame ? 72 : 55) : 33;
    if (lastDrawTs && ts - lastDrawTs < minFrameMs) return;
    lastDrawTs = ts;
    clearedIdle = false;

    const dt = Math.min(0.08, Math.max(0.004, (ts - lastTs) / 1000));
    lastTs = ts;
    t += dt;

    ctx.clearRect(0, 0, W, H);

    // Smooth damped spring for hanging ornament sway & scroll parallax delta!
    const frameScrollDy = pendingScrollDelta;
    pendingScrollDelta = 0;
    ornamentSway += scrollSwayVel * dt * 3.5;
    scrollSwayVel *= Math.pow(0.04, dt);
    ornamentSway *= Math.pow(0.06, dt);
    ornamentSway = Math.max(-0.45, Math.min(0.45, ornamentSway));

    // 1. Soft Winter Christmas Corner Pines + Dreamy Santa Sleigh (super translucent!)
    if (theme.id === 'winter') {
      drawWinterAtmosphere(t, liveGame, scrollAccumY);
    }

    // 2. Delicate Translucent Top Seasonal Garland (Pine wreath, baubles & ribbon bows in Winter!)
    drawTopSeasonGarland(theme, t, liveGame, ornamentSway);

    // 3. Smooth Scroll-Parallax Translucent Ambient Seasonal Particles!
    // Center 65% of screen stays very transparent (0.10-0.20) so text, cards & games are NEVER covered!
    const kind = theme.particleKind;
    const gameFade = liveGame ? 0.68 : 0.86;
    const activeCount = phone ? 14 : particles.length;
    for (let i = 0; i < activeCount; i++) {
      const p = particles[i];
      p.phase += dt * 1.4;
      p.ang += p.spin * dt;

      // Natural 3D scroll parallax: near flakes glide smoothly with page scroll, distant flakes float gently!
      p.y -= frameScrollDy * p.depth * 0.42;

      if (kind === 'sunspark') {
        p.y -= p.vy * 0.45 * dt;
        p.x += Math.sin(p.phase) * 16 * dt;
      } else {
        p.y += p.vy * (kind === 'snow' ? 0.82 : 0.70) * dt;
        p.x += (p.vx + Math.sin(p.phase) * 20) * dt;
      }

      if (p.y > H + 18) { p.y = -14; p.x = Math.random() * W; }
      if (p.y < -18) { p.y = H + 14; p.x = Math.random() * W; }
      if (p.x < -18) p.x = W + 16;
      if (p.x > W + 18) p.x = -16;

      const edgeDist = Math.abs(p.x / W - 0.5) * 2; // 0 in center, 1 at left/right margins
      const centerCurve = edgeDist * edgeDist; // keeps wide center super transparent!
      const baseAlpha = (0.11 + centerCurve * 0.36) * gameFade;

      if (kind === 'snow') {
        drawSnowflake(p.x, p.y, p.r, p.ang, baseAlpha);
      } else if (kind === 'sakura') {
        ctx.save();
        ctx.globalAlpha = baseAlpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.ang);
        ctx.fillStyle = p.kindIdx === 0 ? '#fbcfe8' : p.kindIdx === 1 ? '#f9a8d4' : '#fde68a';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.3, p.r * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (kind === 'sunspark') {
        const pulse = 0.45 + 0.55 * Math.sin(p.phase * 2.2);
        ctx.save();
        ctx.globalAlpha = baseAlpha * pulse;
        ctx.fillStyle = p.kindIdx % 2 === 0 ? '#fef08a' : '#67e8f9';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (kind === 'leaves') {
        const leafCols = ['#f59e0b', '#ea580c', '#e11d48', '#fbbf24'];
        ctx.save();
        ctx.globalAlpha = baseAlpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.ang);
        ctx.fillStyle = leafCols[p.kindIdx % leafCols.length];
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 1.35);
        ctx.quadraticCurveTo(p.r * 1.15, 0, 0, p.r * 1.35);
        ctx.quadraticCurveTo(-p.r * 1.15, 0, 0, -p.r * 1.35);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  overlayRaf = requestAnimationFrame(tick);
}
