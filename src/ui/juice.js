// Velvet & Spotlight — Boss-Tier Visual Juice, Particle Bursts, Floating Stat Popups & Mogul Rank

import { getMinigameAssists } from '../engine/minigameAssists.js';

export function getBossRank(state) {
  const signedCount = Object.values(state.roster || {}).filter((r) => r.signed).length;
  const score =
    (state.reputation || 0) * 1.4 +
    (state.venueTierIndex || 0) * 45 +
    (state.awardsWon || 0) * 28 +
    (state.pastMusicals?.length || 0) * 15 +
    signedCount * 4 +
    Math.min(40, Math.floor((state.cash || 0) / 500));

  if (score >= 195) return { title: 'Velvet Empire Sovereign', badge: '👑', tier: 5, nextAt: null };
  if (score >= 135) return { title: 'Broadway Mogul', badge: '🏆', tier: 4, nextAt: 195 };
  if (score >= 85) return { title: 'Starlight Power Broker', badge: '💎', tier: 3, nextAt: 135 };
  if (score >= 45) return { title: 'Nightlife Tastemaker', badge: '✦', tier: 2, nextAt: 85 };
  return { title: 'Rising Lounge Boss', badge: '🎤', tier: 1, nextAt: 45 };
}

let activeJuiceNodes = 0;
const MAX_JUICE_NODES = 40;
function trackJuiceNode(el, ttlMs) {
  activeJuiceNodes += 1;
  document.body.appendChild(el);
  setTimeout(() => {
    el.remove();
    activeJuiceNodes = Math.max(0, activeJuiceNodes - 1);
  }, ttlMs);
}

export function spawnFloater(text, { color = '#ffd996', x = null, y = null } = {}) {
  if (activeJuiceNodes >= MAX_JUICE_NODES + 8) return;
  const el = document.createElement('div');
  el.className = 'juice-floater';
  el.textContent = text;
  el.style.color = color;
  const px = x ?? window.innerWidth * 0.5 + (Math.random() - 0.5) * 140;
  const py = y ?? 92 + (Math.random() - 0.5) * 18;
  el.style.left = `${Math.max(40, Math.min(window.innerWidth - 160, px))}px`;
  el.style.top = `${Math.max(54, Math.min(window.innerHeight - 90, py))}px`;
  trackJuiceNode(el, 1450);
}

export function pulseHudMetric(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.remove('hud-pulse');
  requestAnimationFrame(() => el.classList.add('hud-pulse'));
}

let punchTimer = null;
export function screenPunch() {
  if (getMinigameAssists().reducedShake) return;
  const activeCanvas = document.querySelector('#modal-root:not(.hidden) .mg-cute-stage .mg-canvas');
  const target = activeCanvas || document.getElementById('app');
  if (!target) return;
  target.classList.remove('boss-punch');
  if (punchTimer) clearTimeout(punchTimer);
  requestAnimationFrame(() => {
    target.classList.add('boss-punch');
    punchTimer = setTimeout(() => {
      target.classList.remove('boss-punch');
      punchTimer = null;
    }, 320);
  });
}

export function burstGoldConfetti(originX = window.innerWidth * 0.5, originY = window.innerHeight * 0.42, count = 28) {
  const isXbox = document.body.classList.contains('device-xbox') || document.body.classList.contains('tv-mode');
  const capCount = Math.min(isXbox ? 16 : count, Math.max(0, MAX_JUICE_NODES - activeJuiceNodes));
  if (capCount <= 0) return;
  const colors = ['#ffd996', '#f0b85b', '#e04265', '#ff7eb6', '#38d399', '#fff6e0'];
  for (let i = 0; i < capCount; i++) {
    const p = document.createElement('div');
    p.className = 'juice-spark';
    const angle = (Math.PI * 2 * i) / capCount + (Math.random() - 0.5) * 0.35;
    const dist = 70 + Math.random() * 170;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 40;
    const size = 5 + Math.random() * 6;
    p.style.width = `${size}px`;
    p.style.height = `${size * (Math.random() > 0.5 ? 1 : 0.55)}px`;
    p.style.background = colors[i % colors.length];
    p.style.left = `${originX}px`;
    p.style.top = `${originY}px`;
    p.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    p.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    p.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 520)}deg`);
    trackJuiceNode(p, 980);
  }
}

export function triggerBossCelebration(label = '', x = null, y = null) {
  screenPunch();
  burstGoldConfetti(x ?? window.innerWidth * 0.5, y ?? window.innerHeight * 0.4, 34);
  if (label) {
    spawnFloater(label, { color: '#ffd996', x: x ?? window.innerWidth * 0.5, y: (y ?? window.innerHeight * 0.36) - 20 });
  }
}

export function screenAuraFlash(theme = 'gold') {
  const el = document.createElement('div');
  el.className = `screen-aura-flash aura-${theme}`;
  trackJuiceNode(el, 680);
}

export function burstThemedParticles(theme = 'gold', originX = window.innerWidth * 0.5, originY = window.innerHeight * 0.38, count = 20) {
  const isXbox = document.body.classList.contains('device-xbox') || document.body.classList.contains('tv-mode');
  const capCount = Math.min(isXbox ? 12 : count, Math.max(0, MAX_JUICE_NODES - activeJuiceNodes));
  if (capCount <= 0) return;
  const glyphMap = {
    gold: ['✦', '★', '💵', '✨'],
    romance: ['♥', '💋', '✨', '🌹'],
    emerald: ['✦', '⚡', '★', '🎵'],
    violet: ['✨', '👑', '✦', '🎭']
  };
  const colorMap = {
    gold: ['#ffd996', '#f0b85b', '#fff4d4'],
    romance: ['#ff7eb6', '#e04265', '#ffd996'],
    emerald: ['#6ee7b7', '#38d399', '#ffd996'],
    violet: ['#d8b4fe', '#b06cff', '#ffd996']
  };
  const glyphs = glyphMap[theme] || glyphMap.gold;
  const cols = colorMap[theme] || colorMap.gold;

  for (let i = 0; i < capCount; i++) {
    const p = document.createElement('div');
    p.className = 'juice-glyph-spark';
    p.textContent = glyphs[i % glyphs.length];
    p.style.color = cols[i % cols.length];
    const angle = (Math.PI * 2 * i) / capCount + (Math.random() - 0.5) * 0.4;
    const dist = 55 + Math.random() * 145;
    p.style.left = `${originX}px`;
    p.style.top = `${originY}px`;
    p.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
    p.style.setProperty('--dy', `${(Math.sin(angle) * dist - 45).toFixed(1)}px`);
    p.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 280)}deg`);
    trackJuiceNode(p, 1050);
  }
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let ribbonTimer = null;
export function showCompletionRibbon({ badge = '✦ TASK COMPLETE', title = '', chips = [], theme = 'gold', streak = 0 }) {
  // Never drop floating sync/notification ribbons on top of an active live minigame!
  if (document.querySelector('#modal-root:not(.hidden) .mg-canvas, #modal-root:not(.hidden) .mg-cute-stage')) {
    return;
  }
  const existing = document.getElementById('velvet-completion-ribbon');
  if (existing) existing.remove();
  if (ribbonTimer) clearTimeout(ribbonTimer);

  const safeTheme = ['gold', 'romance', 'emerald', 'violet'].includes(theme) ? theme : 'gold';
  const el = document.createElement('div');
  el.id = 'velvet-completion-ribbon';
  el.className = `completion-ribbon theme-${safeTheme}`;
  el.innerHTML = `
    <div class="cr-head">
      <span class="cr-badge">${escHtml(badge)}</span>
      ${streak >= 2 ? `<span class="cr-streak">🔥 ${Number(streak)}x MOMENTUM</span>` : ''}
    </div>
    ${title ? `<div class="cr-title">${escHtml(title)}</div>` : ''}
    ${
      chips.length
        ? `<div class="cr-chips">${chips.map((c) => `<span class="cr-chip">${escHtml(c)}</span>`).join('')}</div>`
        : ''
    }
  `;
  document.body.appendChild(el);
  ribbonTimer = setTimeout(() => {
    el.classList.add('fade-out');
    setTimeout(() => el.remove(), 350);
  }, 2600);
}

// =========================================================================
// AAA VELVET-SPOTLIGHT SHOWTIME CURTAIN & IMPACT RING VFX (NON-BLOCKING 60FPS!)
// =========================================================================
export function triggerAaaShowtimeCurtain(hostEl, title = '', subtitle = '✨ BOLD · CUTE · AAA VELVET STAGE ✨') {
  if (!hostEl) return;
  hostEl.querySelectorAll('.aaa-showtime-curtain').forEach((n) => n.remove());
  const curtain = document.createElement('div');
  curtain.className = 'aaa-showtime-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = `
    <div class="aaa-curtain-beam"></div>
    <div class="aaa-curtain-badge">
      <span class="aaa-curtain-eyebrow">${escHtml(subtitle)}</span>
      <strong class="aaa-curtain-title">${escHtml(title || 'SHOWTIME!')}</strong>
    </div>
  `;
  hostEl.appendChild(curtain);

  // Quick sparkle & heart burst from stage top-center (respecting cap & 60fps budget!)
  const rect = hostEl.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    burstThemedParticles('romance', rect.left + rect.width * 0.5, rect.top + Math.min(110, rect.height * 0.25), 10);
  }

  setTimeout(() => {
    curtain.classList.add('is-exit');
    setTimeout(() => curtain.remove(), 380);
  }, 980);
}

export function triggerAaaImpactRing(x = window.innerWidth * 0.5, y = window.innerHeight * 0.5, theme = 'romance') {
  if (activeJuiceNodes >= MAX_JUICE_NODES + 6) return;
  const el = document.createElement('div');
  el.className = `aaa-impact-ring is-${theme}`;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  trackJuiceNode(el, 540);
}
