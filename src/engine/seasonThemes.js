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

  let W = window.innerWidth || 1280;
  let H = window.innerHeight || 720;
  const resize = () => {
    W = Math.max(320, window.innerWidth || 1280);
    H = Math.max(240, window.innerHeight || 720);
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Feather-light reusable particle pool (38 particles max -> <0.3ms/frame!)
  const PARTICLE_COUNT = 38;
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 2.2 + (i % 5) * 1.15,
    vx: (Math.random() - 0.5) * 24,
    vy: 20 + Math.random() * 34,
    phase: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 2.4,
    ang: Math.random() * Math.PI * 2,
    kindIdx: i % 4
  }));

  function drawSnowflake(x, y, rad, ang, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    if (rad < 3.6) {
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(ang);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        ctx.moveTo(Math.cos(a) * -rad, Math.sin(a) * -rad);
        ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTopSeasonGarland(theme, t) {
    const count = Math.max(10, Math.min(26, Math.floor(W / 62)));
    const lights = theme.lights || ['#ef4444', '#22c55e', '#facc15', '#38bdf8'];
    ctx.save();
    // Delicate wire / pine vine draped cleanly at the very top edge (never covers UI or gameplay!)
    ctx.strokeStyle = theme.id === 'winter' ? 'rgba(34, 197, 94, 0.55)' : 'rgba(255, 240, 210, 0.28)';
    ctx.lineWidth = theme.id === 'winter' ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    for (let i = 1; i <= count; i++) {
      const px = (W * i) / count;
      const prevX = (W * (i - 1)) / count;
      const midX = (prevX + px) * 0.5;
      ctx.quadraticCurveTo(midX, 13, px, 2);
    }
    ctx.stroke();

    // Twinkling seasonal bulbs!
    for (let i = 0; i < count; i++) {
      const px = (W * (i + 0.5)) / count;
      const py = 10;
      const col = lights[i % lights.length];
      const twinkle = 0.55 + 0.45 * Math.sin(t * 3.8 + i * 1.15);
      ctx.globalAlpha = twinkle * 0.28;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.72 + twinkle * 0.28;
      ctx.beginPath();
      ctx.arc(px, py, theme.id === 'winter' ? 3.8 : 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px - 1, py - 1, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tiny holly berries tucked cleanly in top-left & top-right corners during Winter Christmas!
    if (theme.id === 'winter') {
      [14, W - 14].forEach((cx) => {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.ellipse(cx - 5, 11, 7, 3.5, -0.45, 0, Math.PI * 2);
        ctx.ellipse(cx + 5, 11, 7, 3.5, 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(cx, 12, 2.6, 0, Math.PI * 2);
        ctx.arc(cx - 2.6, 14.5, 2.2, 0, Math.PI * 2);
        ctx.arc(cx + 2.6, 14.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  let lastTs = performance.now();
  let t = 0;

  function tick(ts) {
    overlayRaf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000));
    lastTs = ts;
    t += dt;

    const theme = getActiveSeasonTheme();
    ctx.clearRect(0, 0, W, H);
    if (!theme || theme.particleKind === 'none') return;

    // 1. Delicate Top Seasonal Garland (Christmas lights / Blossom lanterns / Tropical glow / Harvest lights)
    drawTopSeasonGarland(theme, t);

    // 2. Softly Edge-Biased Ambient Seasonal Particles (keeps center gameplay 100% crisp & readable!)
    const kind = theme.particleKind;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += dt * 1.4;
      p.ang += p.spin * dt;
      if (kind === 'sunspark') {
        p.y -= p.vy * 0.45 * dt;
        p.x += Math.sin(p.phase) * 18 * dt;
        if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }
      } else {
        p.y += p.vy * (kind === 'snow' ? 0.85 : 0.72) * dt;
        p.x += (p.vx + Math.sin(p.phase) * 24) * dt;
        if (p.y > H + 16) { p.y = -14; p.x = Math.random() * W; }
      }
      if (p.x < -18) p.x = W + 16;
      if (p.x > W + 18) p.x = -16;

      // Gently softer alpha across the center 50% of screen so text & action games stay crystal clear!
      const edgeDist = Math.abs(p.x / W - 0.5) * 2; // 0 in center, 1 at screen edges
      const baseAlpha = 0.24 + edgeDist * 0.52;

      if (kind === 'snow') {
        drawSnowflake(p.x, p.y, p.r, p.ang, baseAlpha);
      } else if (kind === 'sakura') {
        ctx.save();
        ctx.globalAlpha = baseAlpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.ang);
        ctx.fillStyle = p.kindIdx === 0 ? '#fbcfe8' : p.kindIdx === 1 ? '#f9a8d4' : '#fde68a';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (kind === 'sunspark') {
        const pulse = 0.45 + 0.55 * Math.sin(p.phase * 2.2);
        ctx.save();
        ctx.globalAlpha = baseAlpha * pulse;
        ctx.fillStyle = p.kindIdx % 2 === 0 ? '#fef08a' : '#67e8f9';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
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
        ctx.moveTo(0, -p.r * 1.4);
        ctx.quadraticCurveTo(p.r * 1.2, 0, 0, p.r * 1.4);
        ctx.quadraticCurveTo(-p.r * 1.2, 0, 0, -p.r * 1.4);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  overlayRaf = requestAnimationFrame(tick);
}
