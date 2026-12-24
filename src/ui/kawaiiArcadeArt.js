// Velvet & Spotlight — 🌸 Shared Hand-Illustrated Kawaii 60fps Canvas Art Library
// Turns EVERY minigame (Tetris, Tennis, Bejeweled, Heartstring Runners, Merienda Kitchen,
// Heartbeat Harmony, Karaoke & Velvet Pulse) into pure "aww, that is SO CUTE!" storybook magic!

import { drawCuteFace, drawCuteReticle } from './vaseSmasherArt.js';
import { getActiveSeasonTheme } from '../engine/seasonThemes.js';

export { drawCuteFace, drawCuteReticle };

// -------------------------------------------------------------------------
// UNIVERSAL KAWAII PRIMITIVES (Sculpted Hearts, 4-Point Stars, Sakura, Fairy Lights)
// -------------------------------------------------------------------------
export function drawCuteHeart(ctx, x, y, size, fill = '#ff7eb6', stroke = '#fff0f6', shine = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 18, size / 18);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-1, -2, -16, -4, -16, 6);
  ctx.bezierCurveTo(-16, 15, -4, 21, 0, 25);
  ctx.bezierCurveTo(4, 21, 16, 15, 16, 6);
  ctx.bezierCurveTo(16, -4, 1, -2, 0, 6);
  ctx.closePath();
  ctx.translate(0, -10);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  if (shine) {
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.beginPath();
    ctx.ellipse(-6.5, 4, 3.2, 2, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSparkleStar(ctx, x, y, r = 8, col = '#fff8dc', rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  // Subtle luminous halo so sparkles genuinely gleam!
  ctx.fillStyle = col;
  ctx.globalAlpha = 0.24;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, r * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSakuraPetals(ctx, W, H, animT, count = 12, alpha = 0.55) {
  const season = getActiveSeasonTheme();
  const isWinter = season.id === 'winter';
  const isAutumn = season.id === 'autumn';
  const isSummer = season.id === 'summer';
  ctx.save();
  for (let i = 0; i < count; i++) {
    const px = ((i * 113 + animT * (18 + (i % 4) * 5) + Math.sin(animT * 1.4 + i) * 24) % (W + 40)) - 20;
    const py = ((i * 79 + animT * (14 + (i % 3) * 4)) % (H + 30)) - 15;
    const rot = animT * (0.9 + (i % 3) * 0.3) + i;
    ctx.save();
    ctx.globalAlpha = alpha * (0.55 + Math.sin(animT * 2 + i) * 0.35);
    ctx.translate(px, py);
    ctx.rotate(rot);
    if (isWinter) {
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#e0f2fe' : '#bae6fd';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (isAutumn) {
      ctx.fillStyle = i % 3 === 0 ? '#f59e0b' : i % 3 === 1 ? '#ea580c' : '#e11d48';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isSummer) {
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#67e8f9';
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = i % 3 === 0 ? '#fbcfe8' : i % 3 === 1 ? '#fde68a' : '#f9a8d4';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawFairyLightGarland(ctx, x0, x1, y, animT, count = 12) {
  const season = getActiveSeasonTheme();
  ctx.save();
  ctx.strokeStyle = season.id === 'winter' ? 'rgba(34, 197, 94, 0.58)' : 'rgba(255, 232, 195, 0.34)';
  ctx.lineWidth = season.id === 'winter' ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  for (let i = 1; i <= count; i++) {
    const t = i / count;
    const px = x0 + (x1 - x0) * t;
    const sag = Math.sin(t * Math.PI) * 10;
    ctx.lineTo(px, y + sag);
  }
  ctx.stroke();

  const colors = season.lights || ['#fde047', '#fda4af', '#c4b5fd', '#99f6e4', '#fdba74'];
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const px = x0 + (x1 - x0) * t;
    const py = y + Math.sin(t * Math.PI) * 10 + 4;
    const col = colors[i % colors.length];
    const pulse = 0.65 + Math.sin(animT * 3.4 + i * 0.9) * 0.3;
    ctx.save();
    ctx.globalAlpha = pulse * 0.32;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px, py, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(px, py, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px - 1, py - 1, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawOutlinedCallout(ctx, text, x, y, col = '#fff8dc', size = 16, scale = 1, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.font = `900 ${size}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.2;
  ctx.strokeStyle = 'rgba(18, 6, 26, 0.88)';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = col;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// -------------------------------------------------------------------------
// 1. 🧱 KAWAII PUYO-PUYO TETRIS JELLY-CANDY BLOCKS! (Offscreen Sprite-Cached 60fps!)
// -------------------------------------------------------------------------
const candyBlockCache = new Map();
function getCandyBlockSprite(size, color, outline) {
  const s = Math.max(8, Math.round(size));
  const key = `${s}|${color}|${outline}`;
  const hit = candyBlockCache.get(key);
  if (hit) return hit;
  if (candyBlockCache.size > 96) candyBlockCache.clear();
  if (typeof document === 'undefined') return null;

  const off = document.createElement('canvas');
  off.width = s;
  off.height = s;
  const g = off.getContext('2d');
  if (!g) return null;

  const bx = 1.2;
  const by = 1.2;
  const bs = s - 2.4;
  const r = Math.max(5, bs * 0.32);

  const cg = g.createRadialGradient(bx + bs * 0.30, by + bs * 0.24, bs * 0.06, bx + bs * 0.52, by + bs * 0.56, bs * 0.78);
  cg.addColorStop(0, '#ffffff');
  cg.addColorStop(0.22, color);
  cg.addColorStop(0.82, color);
  cg.addColorStop(1, 'rgba(18, 6, 30, 0.85)');
  g.fillStyle = cg;
  g.beginPath();
  g.roundRect(bx, by, bs, bs, r);
  g.fill();

  // Deep jelly bottom shading + warm rim bounce
  g.fillStyle = 'rgba(20, 4, 34, 0.28)';
  g.beginPath();
  g.roundRect(bx + 1.5, by + bs * 0.66, bs - 3, bs * 0.32, r * 0.6);
  g.fill();

  // Inner crystalline bevel frame
  g.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.roundRect(bx + 2.4, by + 2.4, bs - 4.8, bs - 4.8, Math.max(3, r - 2));
  g.stroke();

  // Dual glossy glass candy specular highlights
  g.fillStyle = 'rgba(255,255,255,0.56)';
  g.beginPath();
  g.ellipse(bx + bs * 0.36, by + bs * 0.22, bs * 0.26, bs * 0.11, -0.24, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.beginPath();
  g.arc(bx + bs * 0.72, by + bs * 0.24, Math.max(1.2, bs * 0.065), 0, Math.PI * 2);
  g.fill();

  // Soft bottom bounce reflection
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.beginPath();
  g.ellipse(bx + bs * 0.52, by + bs * 0.84, bs * 0.24, bs * 0.06, 0, 0, Math.PI * 2);
  g.fill();

  g.strokeStyle = outline;
  g.lineWidth = 1.6;
  g.beginPath();
  g.roundRect(bx + 0.5, by + 0.5, bs - 1, bs - 1, r);
  g.stroke();

  candyBlockCache.set(key, off);
  return off;
}

export function drawKawaiiCandyBlock(ctx, px, py, size, color, { outline = 'rgba(255,255,255,0.58)', alpha = 1, face = 'none', animT = 0, seed = 0 } = {}) {
  const sprite = getCandyBlockSprite(size, color, outline);
  if (sprite) {
    if (alpha < 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(sprite, px, py, size, size);
      ctx.restore();
    } else {
      ctx.drawImage(sprite, px, py, size, size);
    }
    const bs = size - 2.4;
    if (face !== 'none' && alpha >= 0.85 && bs >= 14) {
      const blink = Math.sin(animT * 1.4 + seed * 2.1) > 0.96;
      const mood = face === 'fever' ? 'grin' : 'happy';
      drawCuteFace(ctx, px + 1.2 + bs * 0.5, py + 1.2 + bs * 0.56, {
        blink,
        mood,
        scale: bs / 26,
        eyeSpread: 5.5,
        cheekCol: 'rgba(255,105,165,0.72)'
      });
    }
    return;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  const bx = px + 1.2;
  const by = py + 1.2;
  const bs = size - 2.4;
  const r = Math.max(5, bs * 0.32);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(bx, by, bs, bs, r);
  ctx.fill();
  ctx.restore();
}

// -------------------------------------------------------------------------
// 2. 🎾 KAWAII SUNSET DOUBLES TENNIS (PLUSH CHIBI PADDLES & SMILING BALL!)
// -------------------------------------------------------------------------
let tennisCourtCache = null;
let tennisCourtKey = '';
function getTennisCourtStaticCanvas(W, H) {
  const key = `${W}x${H}`;
  if (tennisCourtCache && tennisCourtKey === key) return tennisCourtCache;
  if (typeof document === 'undefined') return null;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const c = off.getContext('2d');
  if (!c) return null;

  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#1c2b4a');
  bg.addColorStop(0.35, '#22495a');
  bg.addColorStop(0.68, '#3b2452');
  bg.addColorStop(1, '#4c1e42');
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  const g1 = c.createRadialGradient(W * 0.5, H * 0.5, 16, W * 0.5, H * 0.5, W * 0.52);
  g1.addColorStop(0, 'rgba(255, 185, 150, 0.14)');
  g1.addColorStop(1, 'rgba(255, 185, 150, 0)');
  c.fillStyle = g1;
  c.fillRect(0, 0, W, H);

  c.fillStyle = 'rgba(255, 245, 252, 0.06)';
  c.strokeStyle = 'rgba(255, 232, 200, 0.45)';
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(18, 18, W - 36, H - 36, 16);
  c.fill();
  c.stroke();

  c.strokeStyle = 'rgba(255, 240, 225, 0.22)';
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(18, H * 0.5);
  c.lineTo(W - 18, H * 0.5);
  c.moveTo(W * 0.24, 18);
  c.lineTo(W * 0.24, H - 18);
  c.moveTo(W * 0.76, 18);
  c.lineTo(W * 0.76, H - 18);
  c.stroke();

  c.strokeStyle = 'rgba(255, 217, 150, 0.28)';
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(W * 0.5, 16);
  c.lineTo(W * 0.5, H - 16);
  c.stroke();
  c.strokeStyle = '#ffd996';
  c.lineWidth = 3.5;
  c.setLineDash([7, 7]);
  c.beginPath();
  c.moveTo(W * 0.5, 16);
  c.lineTo(W * 0.5, H - 16);
  c.stroke();
  c.setLineDash([]);

  drawCuteHeart(c, W * 0.5, 16, 8, '#ff7eb6', '#fff');
  drawCuteHeart(c, W * 0.5, H - 16, 8, '#ffd996', '#fff');

  tennisCourtCache = off;
  tennisCourtKey = key;
  return off;
}

export function drawCuteTennisCourt(ctx, W, H, animT) {
  const staticCourt = getTennisCourtStaticCanvas(W, H);
  if (staticCourt) {
    ctx.drawImage(staticCourt, 0, 0);
  } else {
    ctx.fillStyle = '#22495a';
    ctx.fillRect(0, 0, W, H);
  }
  drawFairyLightGarland(ctx, 26, W - 26, 6, animT, 14);
  drawSakuraPetals(ctx, W, H, animT, 9, 0.34);
}

export function drawCuteTennisPaddle(ctx, pad, { colA, colB, label, accessory = 'crown', lookDir = 1, animT = 0, bounce = 0 } = {}) {
  ctx.save();
  ctx.translate(pad.x, pad.y);
  const scX = 1 + bounce * 0.28;
  const scY = 1 - bounce * 0.14;
  ctx.scale(scX, scY);

  // Soft plush aura (60fps zero shadowBlur!)
  ctx.fillStyle = colA;
  ctx.globalAlpha = 0.24;
  ctx.beginPath();
  ctx.roundRect(-15, -pad.h / 2 - 4, 30, pad.h + 8, 15);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Chubby glossy plush paddle cushion!
  const pg = ctx.createLinearGradient(-11, -pad.h / 2, 11, pad.h / 2);
  pg.addColorStop(0, colA);
  pg.addColorStop(1, colB);
  ctx.fillStyle = pg;
  ctx.strokeStyle = '#fff9fc';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-11, -pad.h / 2, 22, pad.h, 11);
  ctx.fill();
  ctx.stroke();

  // Candy top highlight
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  ctx.roundRect(-7, -pad.h / 2 + 5, 6, pad.h - 14, 3);
  ctx.fill();

  // Cute accessory on top of paddle!
  const topY = -pad.h / 2;
  if (accessory === 'crown') {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8, topY + 2);
    ctx.lineTo(-9, topY - 8);
    ctx.lineTo(-3, topY - 3);
    ctx.lineTo(0, topY - 10);
    ctx.lineTo(3, topY - 3);
    ctx.lineTo(9, topY - 8);
    ctx.lineTo(8, topY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (accessory === 'bow') {
    ctx.fillStyle = '#ff7eb6';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(-7, topY - 2, 6, 4, -0.35, 0, Math.PI * 2);
    ctx.ellipse(7, topY - 2, 6, 4, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, topY - 2, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessory === 'ears') {
    ctx.fillStyle = colA;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.4;
    [-1, 1].forEach((d) => {
      ctx.beginPath();
      ctx.moveTo(d * 3, topY + 2);
      ctx.lineTo(d * 9, topY - 8);
      ctx.lineTo(d * 10, topY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  // Adorable blinking face looking toward the rally!
  const blink = Math.sin(animT * 1.2 + pad.x * 0.05) > 0.96;
  drawCuteFace(ctx, lookDir * 2.2, 0, {
    blink,
    mood: accessory === 'ears' ? 'fierce' : 'happy',
    scale: 0.72,
    eyeSpread: 5.4
  });

  // Crisp outlined badge
  drawOutlinedCallout(ctx, label, 0, topY - 18, '#fff7fb', 10, 1, 0.96);
  ctx.restore();
}

export function drawCuteTennisBall(ctx, ball, smashFlash, animT) {
  // Sparkling pastel/gold comet trail
  ball.trail.forEach((pt, idx) => {
    const frac = (idx + 1) / ball.trail.length;
    ctx.save();
    ctx.globalAlpha = frac * 0.5;
    ctx.fillStyle = smashFlash > 0 ? '#ff7eb6' : '#fef08a';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, ball.r * frac * 0.85, 0, Math.PI * 2);
    ctx.fill();
    if (idx % 3 === 0) {
      drawSparkleStar(ctx, pt.x, pt.y, 4.5 * frac, '#ffffff', animT * 4 + idx);
    }
    ctx.restore();
  });

  ctx.save();
  ctx.translate(ball.x, ball.y);
  const bAng = Math.atan2(ball.vy, ball.vx);
  const stretch = Math.min(1.36, 1 + Math.hypot(ball.vx, ball.vy) / 1400);
  ctx.rotate(bAng);
  ctx.scale(stretch, 1 / Math.sqrt(stretch));

  const bg = ctx.createRadialGradient(-3, -3, 2, 0, 0, ball.r + 2);
  if (smashFlash > 0) {
    bg.addColorStop(0, '#fff1f2');
    bg.addColorStop(0.5, '#ff7eb6');
    bg.addColorStop(1, '#e11d48');
  } else {
    bg.addColorStop(0, '#fefce8');
    bg.addColorStop(0.55, '#bef264');
    bg.addColorStop(1, '#65a30d');
  }
  ctx.fillStyle = smashFlash > 0 ? 'rgba(255, 126, 182, 0.34)' : 'rgba(253, 224, 71, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, ball.r + (smashFlash > 0 ? 8 : 5), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, ball.r + 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Classic tennis curve seams
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(-ball.r * 0.9, 0, ball.r * 0.72, -0.8, 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ball.r * 0.9, 0, ball.r * 0.72, Math.PI - 0.8, Math.PI + 0.8);
  ctx.stroke();

  // Tiny cheerful kawaii face right on the ball!
  ctx.rotate(-bAng);
  drawCuteFace(ctx, 0, 0.5, { blink: false, mood: smashFlash > 0 ? 'grin' : 'happy', scale: 0.48, eyeSpread: 5 });
  ctx.restore();
}

// -------------------------------------------------------------------------
// 3. 💎 KAWAII FACETED BEJEWELED CRYSTAL GEMS (ZERO FLAT EMOJIS!)
// -------------------------------------------------------------------------
// Pre-rendered Offscreen Gem Crystal Sprite Cache (eliminates 7,680 radial gradient allocations/sec in 2v2 Bejeweled!)
const cuteGemSpriteCache = new Map();
function getCuteGemSprite(size, type, moodKey) {
  const s = Math.max(24, Math.round(size));
  const key = `${s}|${type}|${moodKey}`;
  const hit = cuteGemSpriteCache.get(key);
  if (hit) return hit;
  if (cuteGemSpriteCache.size > 48) cuteGemSpriteCache.clear();
  if (typeof document === 'undefined') return null;

  const pad = Math.ceil(s * 1.25);
  const off = document.createElement('canvas');
  off.width = pad;
  off.height = pad;
  const c = off.getContext('2d');
  if (!c) return null;

  const r = s * 0.39;
  c.translate(pad / 2, pad / 2);

  // Subtle grounded contact shadow beneath each gem for rich 3D depth!
  c.fillStyle = 'rgba(6, 2, 18, 0.34)';
  c.beginPath();
  c.ellipse(1.2, r * 0.56, r * 0.86, r * 0.42, 0, 0, Math.PI * 2);
  c.fill();

  if (type === 0) {
    const g = c.createRadialGradient(-5, -6, 2, 0, 2, r * 1.25);
    g.addColorStop(0, '#fecdd3');
    g.addColorStop(0.45, '#f43f5e');
    g.addColorStop(1, '#9f1239');
    drawCuteHeart(c, 0, 1, r * 1.05, g, '#ffe4e6', true);
  } else if (type === 1) {
    const g = c.createRadialGradient(-4, -5, 2, 0, 0, r * 1.15);
    g.addColorStop(0, '#fefce8');
    g.addColorStop(0.48, '#facc15');
    g.addColorStop(1, '#ca8a04');
    c.fillStyle = g;
    c.strokeStyle = '#fef9c3';
    c.lineWidth = 1.8;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.08 : r * 0.56;
      if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath();
    c.fill();
    c.stroke();
  } else if (type === 2) {
    const g = c.createRadialGradient(-4, -5, 2, 0, 0, r * 1.2);
    g.addColorStop(0, '#d1fae5');
    g.addColorStop(0.5, '#34d399');
    g.addColorStop(1, '#047857');
    c.fillStyle = g;
    c.strokeStyle = '#ecfdf5';
    c.lineWidth = 1.8;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      c.beginPath();
      c.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.56, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.beginPath();
    c.arc(-4, -5, 3, 0, Math.PI * 2);
    c.fill();
  } else if (type === 3) {
    const g = c.createRadialGradient(-4, -4, 2, 0, 3, r * 1.2);
    g.addColorStop(0, '#e0f2fe');
    g.addColorStop(0.5, '#38bdf8');
    g.addColorStop(1, '#1d4ed8');
    c.fillStyle = g;
    c.strokeStyle = '#e0f2fe';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(0, -r * 1.05);
    c.bezierCurveTo(r * 1.05, -r * 0.1, r * 0.95, r * 0.95, 0, r * 1.0);
    c.bezierCurveTo(-r * 0.95, r * 0.95, -r * 1.05, -r * 0.1, 0, -r * 1.05);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.beginPath();
    c.ellipse(-4.5, 0, 2.6, 5.2, -0.25, 0, Math.PI * 2);
    c.fill();
  } else if (type === 4) {
    const g = c.createRadialGradient(-4, -5, 2, 0, 0, r * 1.15);
    g.addColorStop(0, '#f3e8ff');
    g.addColorStop(0.5, '#c084fc');
    g.addColorStop(1, '#6b21a8');
    c.fillStyle = g;
    c.strokeStyle = '#faf5ff';
    c.lineWidth = 1.8;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.32)';
    c.beginPath();
    c.moveTo(0, -r * 0.55);
    c.lineTo(r * 0.5, 0);
    c.lineTo(0, r * 0.55);
    c.lineTo(-r * 0.5, 0);
    c.closePath();
    c.fill();
  } else {
    const g = c.createRadialGradient(-4, -5, 2, 0, 0, r * 1.2);
    g.addColorStop(0, '#fff1f7');
    g.addColorStop(0.5, '#ff85c0');
    g.addColorStop(1, '#be185d');
    c.fillStyle = g;
    c.strokeStyle = '#ffe4f2';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(0, -r * 1.02);
    c.quadraticCurveTo(r * 0.85, -r * 0.85, r * 1.02, 0);
    c.quadraticCurveTo(r * 0.85, r * 0.85, 0, r * 1.02);
    c.quadraticCurveTo(-r * 0.85, r * 0.85, -r * 1.02, 0);
    c.quadraticCurveTo(-r * 0.85, -r * 0.85, 0, -r * 1.02);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.44)';
    c.beginPath();
    c.ellipse(-4, -5, 4, 2.2, -0.5, 0, Math.PI * 2);
    c.fill();
  }

  drawCuteFace(c, 0, 1.2, {
    blink: moodKey === 'blink',
    mood: moodKey === 'grin' ? 'grin' : 'happy',
    scale: 0.56,
    eyeSpread: 5.4,
    cheekCol: 'rgba(255,155,195,0.65)'
  });

  cuteGemSpriteCache.set(key, off);
  return off;
}

export function drawCuteGem(ctx, x, y, size, type, { bomb = false, special = null, selected = false, hint = false, animT = 0, seed = 0 } = {}) {
  const r = size * 0.39;
  const spec = special || (bomb ? 'star' : null);

  // Fast-path offscreen sprite blit for all standard gems (10× faster in 2v2 Bejeweled!)
  if (!spec) {
    const blink = !selected && Math.sin(animT * 1.1 + seed * 3.1) > 0.97;
    const moodKey = selected || hint ? 'grin' : blink ? 'blink' : 'happy';
    const sprite = getCuteGemSprite(size, type, moodKey);
    if (sprite) {
      const pulse = selected || hint ? 1 + Math.sin(animT * 7 + seed) * 0.08 : 1;
      const drawW = sprite.width * pulse;
      const drawH = sprite.height * pulse;
      if (selected || hint) {
        ctx.fillStyle = selected ? 'rgba(254, 240, 138, 0.28)' : 'rgba(56, 211, 153, 0.24)';
        ctx.beginPath();
        ctx.arc(x, y, r * 1.32 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.drawImage(sprite, x - drawW / 2, y - drawH / 2, drawW, drawH);
      if (selected || hint || Math.sin(animT * 2.5 + seed * 4.3) > 0.9) {
        drawSparkleStar(ctx, x - r * 0.58 * pulse, y - r * 0.58 * pulse, 5.5, '#ffffff', animT * 2 + seed);
      }
      return;
    }
  }

  const pulse = selected || hint || spec ? 1 + Math.sin(animT * 7 + seed) * 0.08 : 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);

  if (spec === 'hyper') {
    // 🌈 5-Match / L-T RAINBOW PRISM HYPERCUBE STAR! (Swap with ANY color to zap EVERY gem of that color!)
    const hue = (animT * 165 + seed * 30) % 360;
    ctx.fillStyle = `hsla(${hue}, 98%, 72%, 0.34)`;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting mini rainbow crystal satellites!
    for (let k = 0; k < 4; k++) {
      const a = animT * 3.4 + (k * Math.PI) / 2;
      ctx.fillStyle = `hsl(${(hue + k * 90) % 360}, 96%, 76%)`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.rotate(animT * 2.1);
    const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.18);
    rg.addColorStop(0, '#ffffff');
    rg.addColorStop(0.42, `hsl(${hue}, 98%, 74%)`);
    rg.addColorStop(0.78, `hsl(${(hue + 120) % 360}, 95%, 62%)`);
    rg.addColorStop(1, `hsl(${(hue + 220) % 360}, 92%, 52%)`);
    ctx.fillStyle = rg;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r * 1.16 : r * 0.62;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawCuteFace(ctx, 0, 1, { blink: false, mood: 'grin', scale: 0.72, eyeSpread: 5.2 });
    ctx.restore();
    return;
  }

  if (spec === 'star') {
    // 🌟 4-Match GLOWING STAR NOVA GEM! (Swap with ANY neighbor -> Full Row + Column Cross-Laser Blast!)
    const hue = (animT * 110 + seed * 30) % 360;
    const rayPulse = 0.72 + Math.sin(animT * 10 + seed) * 0.28;
    // Pulsing 4-way cross-laser indicator tips so players instantly see it clears Row + Col!
    ctx.strokeStyle = `rgba(254, 240, 138, ${rayPulse * 0.85})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 1.38, 0); ctx.lineTo(r * 1.38, 0);
    ctx.moveTo(0, -r * 1.38); ctx.lineTo(0, r * 1.38);
    ctx.stroke();

    ctx.fillStyle = `hsla(${hue}, 95%, 72%, 0.28)`;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.rotate(animT * 1.6);
    const rg = ctx.createRadialGradient(0, 0, 3, 0, 0, r * 1.15);
    rg.addColorStop(0, '#ffffff');
    rg.addColorStop(0.5, '#fde047');
    rg.addColorStop(1, `hsl(${hue}, 95%, 62%)`);
    ctx.fillStyle = rg;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.12 : r * 0.58;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawCuteFace(ctx, 0, 1, { blink: false, mood: 'grin', scale: 0.68, eyeSpread: 5.2 });
    ctx.restore();
    return;
  }

  // Subtle candy glow halo when selected/hinted (zero shadowBlur across 128 gems -> locked 60fps!)
  if (selected || hint) {
    ctx.fillStyle = selected ? 'rgba(254, 240, 138, 0.28)' : 'rgba(56, 211, 153, 0.24)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6 Adorable Sculpted Crystal Shapes!
  if (type === 0) {
    // 0: Ruby Heart Crystal
    const g = ctx.createRadialGradient(-5, -6, 2, 0, 2, r * 1.25);
    g.addColorStop(0, '#fecdd3');
    g.addColorStop(0.45, '#f43f5e');
    g.addColorStop(1, '#9f1239');
    drawCuteHeart(ctx, 0, 1, r * 1.05, g, '#ffe4e6', true);
  } else if (type === 1) {
    // 1: Honey-Gold 5-Point Star Gem
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, r * 1.15);
    g.addColorStop(0, '#fefce8');
    g.addColorStop(0.48, '#facc15');
    g.addColorStop(1, '#ca8a04');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.08 : r * 0.56;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (type === 2) {
    // 2: Mint-Emerald 4-Leaf Clover Crystal
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, r * 1.2);
    g.addColorStop(0, '#d1fae5');
    g.addColorStop(0.5, '#34d399');
    g.addColorStop(1, '#047857');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 1.8;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(-4, -5, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 3) {
    // 3: Sky-Sapphire Faceted Teardrop Gem
    const g = ctx.createRadialGradient(-4, -4, 2, 0, 3, r * 1.2);
    g.addColorStop(0, '#e0f2fe');
    g.addColorStop(0.5, '#38bdf8');
    g.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.05);
    ctx.bezierCurveTo(r * 1.05, -r * 0.1, r * 0.95, r * 0.95, 0, r * 1.0);
    ctx.bezierCurveTo(-r * 0.95, r * 0.95, -r * 1.05, -r * 0.1, 0, -r * 1.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-4.5, 0, 2.6, 5.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 4) {
    // 4: Amethyst Royal Hexagon Jewel
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, r * 1.15);
    g.addColorStop(0, '#f3e8ff');
    g.addColorStop(0.5, '#c084fc');
    g.addColorStop(1, '#6b21a8');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#faf5ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Inner crown diamond facet
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.5, 0);
    ctx.lineTo(0, r * 0.55);
    ctx.lineTo(-r * 0.5, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    // 5: Sakura Rose-Quartz Cushion Diamond
    const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, r * 1.2);
    g.addColorStop(0, '#fff1f7');
    g.addColorStop(0.5, '#ff85c0');
    g.addColorStop(1, '#be185d');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#ffe4f2';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.02);
    ctx.quadraticCurveTo(r * 0.85, -r * 0.85, r * 1.02, 0);
    ctx.quadraticCurveTo(r * 0.85, r * 0.85, 0, r * 1.02);
    ctx.quadraticCurveTo(-r * 0.85, r * 0.85, -r * 1.02, 0);
    ctx.quadraticCurveTo(-r * 0.85, -r * 0.85, 0, -r * 1.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.44)';
    ctx.beginPath();
    ctx.ellipse(-4, -5, 4, 2.2, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute tiny twinkling kawaii face on every gem! (blinks gently & beams when selected/hinted!)
  const blink = !selected && Math.sin(animT * 1.1 + seed * 3.1) > 0.97;
  drawCuteFace(ctx, 0, 1.2, {
    blink,
    mood: selected || hint ? 'grin' : 'happy',
    scale: 0.56,
    eyeSpread: 5.4,
    cheekCol: 'rgba(255,155,195,0.65)'
  });

  // Periodic jewel glint sparkle!
  if (selected || hint || Math.sin(animT * 2.5 + seed * 4.3) > 0.88) {
    drawSparkleStar(ctx, -r * 0.58, -r * 0.58, 5.5, '#ffffff', animT * 2 + seed);
  }
  ctx.restore();
}

// -------------------------------------------------------------------------
// 4. 🏃‍♂️💞 HEARTSTRING RUNNERS — STORYBOOK SKY, CHIBI COUPLE & DISCO-CATS!
// -------------------------------------------------------------------------
export function drawDreamyRunnerSky(ctx, W, H, camX, animT) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1a0b38');
  sky.addColorStop(0.45, '#461a5e');
  sky.addColorStop(0.82, '#8b2f6c');
  sky.addColorStop(1, '#d96b8a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Sleepy Smiling Golden Crescent Moon! (60fps layered glow!)
  ctx.save();
  const mx = W - 115 - (camX * 0.025) % 80;
  const my = 66 + Math.sin(animT * 1.2) * 3;
  ctx.fillStyle = 'rgba(253, 230, 138, 0.22)';
  ctx.beginPath(); ctx.arc(mx, my, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(mx, my, 28, 0, Math.PI * 2);
  ctx.fill();
  drawCuteFace(ctx, mx - 2, my + 2, { blink: true, mood: 'happy', scale: 0.78, eyeSpread: 6.5 });
  ctx.restore();

  // Twinkling 4-Point Storybook Stars
  for (let i = 0; i < 28; i++) {
    const sx = (((i * 149 - camX * 0.12) % (W + 40)) + W + 40) % (W + 40) - 20;
    const sy = 16 + ((i * 53) % 155);
    const sz = 2.8 + Math.sin(animT * 3 + i) * 1.6;
    drawSparkleStar(ctx, sx, sy, Math.max(1.2, sz), i % 2 === 0 ? '#fef9c3' : '#fbcfe8', animT * 0.4 + i);
  }

  // Fluffy Pastel Parallax Clouds!
  for (let i = 0; i < 6; i++) {
    const cx = (((i * 230 - camX * 0.22) % (W + 180)) + W + 180) % (W + 180) - 90;
    const cy = 92 + (i % 3) * 44;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 224, 240, 0.18)';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawCutePlatform(ctx, pl, animT) {
  ctx.save();
  if (pl.style === 'cloud') {
    // Fluffy marshmallow cloud platform!
    const cg = ctx.createLinearGradient(0, pl.y, 0, pl.y + pl.h + 10);
    cg.addColorStop(0, '#fff1f8');
    cg.addColorStop(0.55, '#fbcfe8');
    cg.addColorStop(1, '#c084fc');
    ctx.fillStyle = cg;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 16);
    ctx.fill();
    ctx.stroke();
    // Puffy cloud scallops along the top!
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let px = pl.x + 18; px < pl.x + pl.w - 14; px += 28) {
      ctx.beginPath();
      ctx.arc(px, pl.y + 4, 11, Math.PI, 0);
      ctx.fill();
    }
  } else if (pl.style === 'gold') {
    const gg = ctx.createLinearGradient(0, pl.y, 0, pl.y + pl.h);
    gg.addColorStop(0, '#fef08a');
    gg.addColorStop(0.55, '#f59e0b');
    gg.addColorStop(1, '#b45309');
    ctx.fillStyle = gg;
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 12);
    ctx.fill();
    ctx.stroke();
    drawSparkleStar(ctx, pl.x + pl.w * 0.5, pl.y + pl.h * 0.5, 6, '#ffffff', animT * 2);
  } else if (pl.style === 'bridge') {
    const bg = ctx.createLinearGradient(0, pl.y, 0, pl.y + pl.h);
    bg.addColorStop(0, '#6ee7b7');
    bg.addColorStop(0.35, '#10b981');
    bg.addColorStop(1, '#0f5146');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#d1fae5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 12);
    ctx.fill();
    ctx.stroke();
    drawFairyLightGarland(ctx, pl.x + 10, pl.x + pl.w - 10, pl.y + 2, animT, Math.max(4, Math.floor(pl.w / 34)));
  } else {
    // Cozy Velvet Rooftop with warm glowing little windows!
    const rg = ctx.createLinearGradient(0, pl.y, 0, pl.y + pl.h);
    rg.addColorStop(0, '#6d2875');
    rg.addColorStop(0.35, '#3f154d');
    rg.addColorStop(1, '#1c0a2a');
    ctx.fillStyle = rg;
    ctx.strokeStyle = '#fbcfe8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(pl.x, pl.y, pl.w, pl.h, 12);
    ctx.fill();
    ctx.stroke();
    // Little warm golden rooftop windows
    ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
    for (let wx = pl.x + 26; wx < pl.x + pl.w - 28; wx += 48) {
      ctx.beginPath();
      ctx.roundRect(wx, pl.y + 24, 18, 22, 6);
      ctx.fill();
    }
    drawFairyLightGarland(ctx, pl.x + 12, pl.x + pl.w - 12, pl.y + 4, animT, Math.max(5, Math.floor(pl.w / 46)));
  }
  ctx.restore();
}

export function drawCuteChibiRunner(ctx, r, badge, isPartner, animT) {
  // Rainbow pastel stardust trail
  r.trail.forEach((pt, idx) => {
    const frac = (idx + 1) / r.trail.length;
    ctx.save();
    ctx.globalAlpha = frac * 0.35;
    ctx.fillStyle = r.accent;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y + 2, frac * 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.save();
  ctx.translate(r.x, r.y);
  ctx.scale(r.squashX, r.squashY);

  // Fluttering tiny kawaii cape/scarf streaming behind!
  const flutter = Math.sin(animT * 14 + r.x * 0.08) * 5;
  ctx.fillStyle = isPartner ? '#f472b6' : '#facc15';
  ctx.beginPath();
  ctx.moveTo(-r.facing * 6, 4);
  ctx.quadraticCurveTo(-r.facing * 20, 6 + flutter, -r.facing * 24, 13 + flutter);
  ctx.lineTo(-r.facing * 12, 14);
  ctx.closePath();
  ctx.fill();

  // Tiny kicking chibi feet!
  const kick = Math.abs(r.vx) > 20 || !r.onGround ? Math.sin(animT * 18) * 4 : 0;
  ctx.fillStyle = '#2d1233';
  ctx.beginPath();
  ctx.ellipse(-6, 17 + kick, 5.5, 3.8, 0, 0, Math.PI * 2);
  ctx.ellipse(6, 17 - kick, 5.5, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Plump glossy chibi body! (60fps zero shadowBlur!)
  const bg = ctx.createRadialGradient(-5, -8, 3, 0, 0, 24);
  bg.addColorStop(0, isPartner ? '#fbcfe8' : '#fef08a');
  bg.addColorStop(0.55, r.col);
  bg.addColorStop(1, isPartner ? '#be185d' : '#b45309');
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-16, -18, 32, 34, 14);
  ctx.fill();
  ctx.stroke();

  // Top gloss shine
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(-5, -11, 6, 3, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Cute Crown (P1) or Pink Ribbon Bow (P2/Wife!)
  if (isPartner) {
    ctx.fillStyle = '#ff5ca8';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-8, -19, 7, 4.5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(8, -19, 7, 4.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -19, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, -17);
    ctx.lineTo(-10, -26);
    ctx.lineTo(-4, -21);
    ctx.lineTo(0, -28);
    ctx.lineTo(4, -21);
    ctx.lineTo(10, -26);
    ctx.lineTo(9, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Blinking joyful kawaii face!
  const blink = Math.sin(animT * 1.3 + (isPartner ? 1.7 : 0)) > 0.96;
  drawCuteFace(ctx, r.facing * 2.5, -1, {
    blink,
    mood: !r.onGround && r.vy < -150 ? 'grin' : 'happy',
    scale: 0.92,
    eyeSpread: 6.2
  });

  // Iridescent rainbow protective Rescue Bubble!
  if (r.bubble) {
    const bubG = ctx.createRadialGradient(-9, -10, 3, 0, 0, 30);
    bubG.addColorStop(0, 'rgba(255,255,255,0.58)');
    bubG.addColorStop(0.6, 'rgba(249,168,212,0.22)');
    bubG.addColorStop(1, 'rgba(192,132,252,0.45)');
    ctx.fillStyle = bubG;
    ctx.strokeStyle = '#fbcfe8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.ellipse(-10, -12, 7, 3.5, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawOutlinedCallout(ctx, badge, r.x, r.y - 34, '#fff8fc', 11, 1, 1);
}

export function drawCuteDiscoCatDrone(ctx, d, animT) {
  const dy = d.y + Math.sin(animT * 6 + d.base) * 5;
  ctx.save();
  ctx.translate(d.x, dy);

  // Cute spinning mini propeller on top!
  const propW = 14 * Math.cos(animT * 24);
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-propW, -20);
  ctx.lineTo(propW, -20);
  ctx.stroke();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, -20);
  ctx.stroke();

  // Cat ears
  ctx.fillStyle = '#c084fc';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.moveTo(dir * 5, -12);
    ctx.lineTo(dir * 13, -20);
    ctx.lineTo(dir * 14, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Disco sphere body
  const dg = ctx.createRadialGradient(-5, -5, 2, 0, 0, 17);
  dg.addColorStop(0, '#f5d0fe');
  dg.addColorStop(0.55, '#a855f7');
  dg.addColorStop(1, '#581c87');
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCuteFace(ctx, 0, 1, { blink: false, mood: 'fierce', scale: 0.78, eyeSpread: 5.5 });
  ctx.restore();
}

// -------------------------------------------------------------------------
// 5. 🍲💖 MIDNIGHT MERIENDA KITCHEN — COZY ILOILO CAFÉ, HAND-DRAWN FOOD & CHEFS!
// -------------------------------------------------------------------------
export function drawCuteMeriendaDish(ctx, dishId, x, y, scale = 1, animT = 0, plated = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (plated) {
    // Sparkling golden VIP serving platter halo!
    ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSparkleStar(ctx, 18, -14, 6, '#fef08a', animT * 3);
    drawSparkleStar(ctx, -18, -10, 4.5, '#fbcfe8', -animT * 3);
  }

  if (dishId === 'batchoy') {
    // Steaming La Paz Batchoy terracotta bowl!
    ctx.strokeStyle = 'rgba(255,245,230,0.65)';
    ctx.lineWidth = 2;
    for (let k = -1; k <= 1; k++) {
      const sw = Math.sin(animT * 4 + k) * 3;
      ctx.beginPath();
      ctx.moveTo(k * 7, -8);
      ctx.quadraticCurveTo(k * 7 + sw, -16, k * 7 - sw, -22);
      ctx.stroke();
    }
    // Broth & curly noodles
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.ellipse(0, -3, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cute halved boiled egg + green scallions!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-6, -4, 5.5, 3.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-6, -4, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(3, -6, 5, 2.5);
    ctx.fillRect(6, -3, 4, 2.2);
    // Warm ceramic bowl
    const bg = ctx.createLinearGradient(-18, -3, 18, 16);
    bg.addColorStop(0, '#e11d48');
    bg.addColorStop(1, '#881337');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#ffe4e6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -2, 18, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (dishId === 'pandesal') {
    // Fluffy Warm Pandesal Rolls in Woven Basket!
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-18, 0, 36, 14, 7);
    ctx.fill();
    ctx.stroke();
    [[-8, -4], [7, -4], [0, -9]].forEach(([bx, by]) => {
      const pg = ctx.createRadialGradient(bx - 3, by - 3, 2, bx, by, 10);
      pg.addColorStop(0, '#fef3c7');
      pg.addColorStop(0.55, '#f59e0b');
      pg.addColorStop(1, '#b45309');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(bx, by, 9.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (dishId === 'halohalo') {
    // Iconic Tall Swirled Filipino Halo-Halo with Ube Scoop & Striped Straw!
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(5, -6);
    ctx.lineTo(13, -24);
    ctx.stroke();
    // Parfait Glass
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(12, -5);
    ctx.lineTo(8, 16);
    ctx.lineTo(-8, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Colorful sweet layers (pink nata + mint gulaman!)
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(-9, 3, 18, 5);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(-8, 9, 16, 4);
    // Purple Ube Ice Cream Scoop on top!
    const ug = ctx.createRadialGradient(-3, -12, 2, 0, -9, 11);
    ug.addColorStop(0, '#f3e8ff');
    ug.addColorStop(0.5, '#a855f7');
    ug.addColorStop(1, '#6b21a8');
    ctx.fillStyle = ug;
    ctx.beginPath();
    ctx.arc(0, -9, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Sunny Calamansi-Honey Teacup with Floating Heart Steam!
    drawCuteHeart(ctx, Math.sin(animT * 3) * 3, -19, 6, 'rgba(255,158,196,0.75)', null, false);
    // Saucer & Cup
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 14, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Handle
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(13, 3, 6, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    // Cup body
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-13, -7, 26, 20, [4, 4, 11, 11]);
    ctx.fill();
    ctx.stroke();
    // Green calamansi slice on rim!
    ctx.fillStyle = '#4ade80';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-11, -7, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#bef264';
    ctx.beginPath();
    ctx.arc(-11, -7, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawCuteChibiChef(ctx, ch, isPartner, animT) {
  const bobY = Math.sin(ch.bob) * 3.5;
  ctx.save();
  ctx.translate(ch.x, ch.y + bobY);

  // Soft floor shadow
  ctx.fillStyle = 'rgba(18, 6, 12, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 24, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cute round chibi head & body (60fps!)
  const cg = ctx.createRadialGradient(-6, -8, 3, 0, 0, 25);
  cg.addColorStop(0, isPartner ? '#fbcfe8' : '#fef08a');
  cg.addColorStop(0.58, ch.col);
  cg.addColorStop(1, isPartner ? '#be185d' : '#b45309');
  ctx.fillStyle = cg;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute Little Chef Apron Bib with Heart!
  ctx.fillStyle = '#fff9f5';
  ctx.beginPath();
  ctx.arc(0, 12, 13, 0, Math.PI);
  ctx.fill();
  drawCuteHeart(ctx, 0, 16, 5.5, isPartner ? '#ff5ca8' : '#f59e0b', null, false);

  // Adorable Fluffy Pleated White Chef Toque Hat!
  ctx.save();
  ctx.translate(0, -19);
  ctx.rotate(Math.sin(ch.bob * 0.5) * 0.08);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#e5d4df';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-8, -8, 9, 0, Math.PI * 2);
  ctx.arc(8, -8, 9, 0, Math.PI * 2);
  ctx.arc(0, -12, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-13, -5, 26, 9, 3);
  ctx.fill();
  ctx.stroke();
  if (isPartner) {
    drawCuteHeart(ctx, 10, -2, 5, '#ff7eb6', '#fff', false);
  }
  ctx.restore();

  // Blinking happy blushing chef face!
  const blink = Math.sin(animT * 1.2 + (isPartner ? 2.1 : 0)) > 0.96;
  drawCuteFace(ctx, 0, -1, {
    blink,
    mood: ch.holding ? 'grin' : 'happy',
    scale: 0.96,
    eyeSpread: 6.8
  });

  // Held dish drawn as adorable vector food!
  if (ch.holding) {
    drawCuteMeriendaDish(ctx, ch.holding, 28, -10, 0.78, animT, ch.plated);
  }

  drawOutlinedCallout(ctx, ch.name.slice(0, 8), 0, 36, '#fff8f0', 11, 1, 1);
  ctx.restore();
}

// -------------------------------------------------------------------------
// 6. 🌌💞 HEARTBEAT HARMONY — WINGED CHIBI STAR-SPRITES & BLOOMING LOTUS!
// -------------------------------------------------------------------------
export function drawCuteStarSprite(ctx, o, colA, colB, label, isPartner, animT) {
  // Shimmering stardust ribbon trail with mini hearts!
  o.trail.forEach((pt, idx) => {
    const frac = (idx + 1) / o.trail.length;
    ctx.save();
    ctx.globalAlpha = frac * 0.45;
    ctx.fillStyle = colA;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, frac * 13, 0, Math.PI * 2);
    ctx.fill();
    if (idx % 5 === 0 && idx > 3) {
      drawCuteHeart(ctx, pt.x, pt.y, 4 + frac * 4, colA, null, false);
    }
    ctx.restore();
  });

  const bob = Math.sin(animT * 4.5 + (isPartner ? 1.8 : 0)) * 3.5;
  const wingFlap = Math.sin(animT * 11 + (isPartner ? 1.5 : 0)) * 0.25;

  ctx.save();
  ctx.translate(o.x, o.y + bob);

  // Tiny fluttering fairy/angel wings!
  [-1, 1].forEach((dir) => {
    ctx.save();
    ctx.rotate(dir * (0.25 + wingFlap));
    ctx.fillStyle = 'rgba(255, 245, 255, 0.72)';
    ctx.strokeStyle = colA;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(dir * 20, -3, 11, 6, dir * -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Glowing plush spirit orb (60fps layered halo!)
  ctx.fillStyle = colA;
  ctx.globalAlpha = 0.25;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  const og = ctx.createRadialGradient(-5, -6, 3, 0, 0, 21);
  og.addColorStop(0, '#ffffff');
  og.addColorStop(0.45, colA);
  og.addColorStop(1, colB);
  ctx.fillStyle = og;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const blink = Math.sin(animT * 1.1 + (isPartner ? 2.5 : 0)) > 0.96;
  drawCuteFace(ctx, 0, 1, { blink, mood: 'happy', scale: 0.88, eyeSpread: 6 });

  drawOutlinedCallout(ctx, label, 0, -29, '#fff7fb', 11, 1, 1);
  ctx.restore();
}

// -------------------------------------------------------------------------
// 7. 🎤 KAWAII WINGED KARAOKE NOTE SPRITE!
// -------------------------------------------------------------------------
export function drawCuteKaraokeNote(ctx, x, y, lane, label, animT, seed = 0) {
  const bob = Math.sin(animT * 7 + seed) * 3;
  const flap = Math.sin(animT * 14 + seed) * 0.28;
  const isGold = lane === 0;
  ctx.save();
  ctx.translate(x, y + bob);

  // Cute tiny fluttering music-sprite wings!
  [-1, 1].forEach((d) => {
    ctx.save();
    ctx.rotate(d * (0.2 + flap));
    ctx.fillStyle = isGold ? 'rgba(254, 249, 195, 0.85)' : 'rgba(252, 231, 243, 0.85)';
    ctx.beginPath();
    ctx.ellipse(d * 21, -4, 9, 5, d * -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const g = ctx.createRadialGradient(-5, -6, 3, 0, 0, 23);
  if (isGold) {
    g.addColorStop(0, '#fefce8');
    g.addColorStop(0.55, '#facc15');
    g.addColorStop(1, '#d97706');
  } else {
    g.addColorStop(0, '#fff1f7');
    g.addColorStop(0.55, '#ff7eb6');
    g.addColorStop(1, '#db2777');
  }
  ctx.fillStyle = g;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCuteFace(ctx, 0, 2, { blink: false, mood: 'grin', scale: 0.78, eyeSpread: 6 });

  // Floating tiny musical symbol crown above head!
  drawOutlinedCallout(ctx, label, 0, -25, isGold ? '#fef08a' : '#fbcfe8', 13, 1, 1);
  ctx.restore();
}

// =========================================================================
// ⚡ CONSOLE-GRADE 60FPS ARCADE ANIMATION & HIT-FX PRIMITIVES
// Shared across Tetris, Bejeweled, Bug Bomber, MvC2, Contra, Baby Puzzle & Vase Smasher!
// =========================================================================

// Double-ring glowing neon shockwave impact (60fps layered stroke, zero shadowBlur!)
export function drawShockwaveRing(ctx, x, y, radius, col = '#fef08a', alpha = 1, lineWidth = 4) {
  if (alpha <= 0.02 || radius <= 0) return;
  ctx.save();
  const a = Math.max(0, Math.min(1, alpha));
  ctx.globalAlpha = a * 0.3;
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(2, lineWidth * 2.4 * a);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = a;
  ctx.lineWidth = Math.max(1, lineWidth * a);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp inner white core shimmer ring
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = Math.max(0.8, lineWidth * 0.42 * a);
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.84, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Manga / Anime radial speedlines pulsing around edges on Tetrises, Cascades, Hyper Beams & KOs!
export function drawAnimeSpeedLines(ctx, W, H, animT, intensity = 0.6, col = '#fef08a') {
  if (intensity <= 0.03) return;
  const cx = W / 2;
  const cy = H / 2;
  const maxR = Math.hypot(cx, cy) * 1.08;
  const count = 26;
  ctx.save();
  ctx.globalAlpha = Math.min(0.65, intensity * 0.55);
  ctx.fillStyle = col;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.sin(animT * 14 + i) * 0.04;
    const inner = maxR * (0.58 + 0.16 * ((i * 7 + Math.floor(animT * 24)) % 5) / 5);
    const spread = 0.016 + (i % 3) * 0.008;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a - spread) * maxR, cy + Math.sin(a - spread) * maxR);
    ctx.lineTo(cx + Math.cos(a + spread) * maxR, cy + Math.sin(a + spread) * maxR);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Radial impact vignette flash (gold/pink/crimson) on big clears, bombs & KOs!
export function drawHitFlash(ctx, W, H, alpha = 0.35, col = '#fef08a') {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = Math.min(0.55, alpha);
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.72);
  g.addColorStop(0, 'transparent');
  g.addColorStop(1, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// Fighting-game / Arcade radial starburst slash sparks!
export function drawSparkBurst(ctx, x, y, progress = 0.5, col = '#fef08a', count = 8) {
  const p = Math.max(0, Math.min(1, progress));
  const alpha = 1 - p;
  if (alpha <= 0.03) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(1.2, 3.6 * alpha);
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.3;
    const r0 = 6 + p * 18;
    const r1 = 16 + p * 46;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }
  // White hot star center
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, 10 * alpha), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Universal Kawaii Head Accessories (Gold Crown, Pink Ribbon Bow, Pastel Cat Ears, Cheeky Evil Devil Horns!)
export function drawKawaiiAccessory(ctx, x, y, kind = 'crown', scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (kind === 'crown') {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, 3);
    ctx.lineTo(-10, -7);
    ctx.lineTo(-4, -2);
    ctx.lineTo(0, -10);
    ctx.lineTo(4, -2);
    ctx.lineTo(10, -7);
    ctx.lineTo(9, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff5ca8';
    ctx.beginPath(); ctx.arc(0, -2, 2.3, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'bow') {
    ctx.fillStyle = '#ff5ca8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-7, -1, 7.5, 4.8, -0.35, 0, Math.PI * 2);
    ctx.ellipse(7, -1, 7.5, 4.8, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath(); ctx.arc(0, -1, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (kind === 'cat') {
    ctx.fillStyle = '#fbcfe8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    [-1, 1].forEach((d) => {
      ctx.beginPath();
      ctx.moveTo(d * 3, 2);
      ctx.lineTo(d * 12, -9);
      ctx.lineTo(d * 13, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff7eb6';
      ctx.beginPath();
      ctx.moveTo(d * 5.5, 1.5);
      ctx.lineTo(d * 10.5, -5.5);
      ctx.lineTo(d * 11, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fbcfe8';
    });
  } else if (kind === 'horns') {
    ctx.fillStyle = '#e11d48';
    ctx.strokeStyle = '#fecdd3';
    ctx.lineWidth = 1.4;
    [-1, 1].forEach((d) => {
      ctx.beginPath();
      ctx.moveTo(d * 4, 2);
      ctx.quadraticCurveTo(d * 13, -3, d * 12, -11);
      ctx.quadraticCurveTo(d * 7, -6, d * 9, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }
  ctx.restore();
}

// Fluffy Smiling Kawaii Pastel Cloud (60fps pure vector!)
export function drawKawaiiCloud(ctx, x, y, scale = 1, smiling = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 244, 252, 0.9)';
  ctx.beginPath();
  ctx.arc(-18, 4, 13, 0, Math.PI * 2);
  ctx.arc(0, -2, 18, 0, Math.PI * 2);
  ctx.arc(19, 4, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(251, 207, 232, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (smiling) {
    drawCuteFace(ctx, 0, 1, { blink: false, mood: 'happy', scale: 0.52, eyeSpread: 6, cheekCol: 'rgba(255,140,190,0.65)' });
  }
  ctx.restore();
}

// Elastic pop-in floating score / combo callout!
export function drawFloatingScorePop(ctx, text, x, y, col = '#fff8dc', life = 1, size = 18) {
  if (life <= 0.03) return;
  const age = Math.max(0, 1 - life);
  // Snappy elastic overshoot during first 18% of lifetime
  const scale = age < 0.18 ? 0.55 + (age / 0.18) * 0.68 : 1.23 - Math.min(0.23, (age - 0.18) * 0.45);
  drawOutlinedCallout(ctx, text, x, y, col, size, scale, Math.min(1, life * 1.45));
}
