// Velvet & Spotlight — 📸✨ VELVET DREAM SITUATIONAL PHOTO STUDIO
// Dual-Tier Hybrid Visual Engine:
//   Tier 1 (Instant, <40ms, 100% Reliable): High-Fashion Cinematic Glamour Scene Compositor
//           blending the character's REAL portrait with dynamic pose framing, volumetric candlelight/neon
//           color-grading, and situation-specific atmospheric effects (petals, steam, rain, fairy lights, ribbons!).
//   Tier 2 (Live AI Image Generation): Non-blocking Pollinations AI photorealistic glamour image upgrade
//           tailored to the exact character DNA, active outfit, pose & setting just described in chat!

import { getDreamScene } from '../data/velvetDreamEngine.js';

const imgCache = new Map();

function isSameOriginOrInlineUrl(src) {
  const s = String(src || '').trim();
  if (!s) return true;
  if (s.startsWith('data:') || s.startsWith('blob:')) return true;
  if (!/^https?:\/\//i.test(s) && !s.startsWith('//')) return true;
  try {
    if (typeof window !== 'undefined' && window.location?.origin) {
      return new URL(s, window.location.href).origin === window.location.origin;
    }
  } catch {}
  return false;
}

function loadImageCached(src, timeoutMs = 8000) {
  if (!src) return Promise.resolve(null);
  if (imgCache.has(src)) return imgCache.get(src);
  const p = new Promise((resolve) => {
    let doneFlag = false;
    const finish = (val) => {
      if (doneFlag) return;
      doneFlag = true;
      clearTimeout(timer);
      if (!val) imgCache.delete(src); // Never cache transient network failures!
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    const im = new Image();
    // CRITICAL for Public HTTPS Tunnel auth cookies: NEVER set crossOrigin='anonymous' on same-origin
    // URLs (it strips the velvet_access session cookie in Chrome and returns 302 login redirect!).
    if (!isSameOriginOrInlineUrl(src)) {
      im.crossOrigin = 'anonymous';
    }
    im.onload = () => finish(im.naturalWidth > 0 ? im : null);
    im.onerror = () => finish(null);
    im.src = src;
  });
  imgCache.set(src, p);
  return p;
}

// Seeded deterministic PRNG so each photo keeps consistent bokeh/petals until regenerated!
function mulberry32(seed) {
  let a = (Number(seed) || 1337) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawRosePetal(ctx, x, y, r, rot, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r * 0.9, -r * 0.7, r * 0.95, r * 0.65, 0, r);
  ctx.bezierCurveTo(-r * 0.85, r * 0.6, -r * 0.8, -r * 0.65, 0, -r);
  ctx.fill();
  ctx.restore();
}

function drawFourStar(ctx, x, y, r, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
  ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
  ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
  ctx.fill();
  ctx.restore();
}

export async function renderDreamScenePhoto(charDef, visual, { isEvil = false, lang = 'de', heat = 'sexy' } = {}) {
  const W = 540;
  const H = 675; // Lush 4:5 editorial glamour portrait ratio
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return charDef?.portrait || '';

  const scene = getDreamScene(visual?.sceneId || 'penthouse');
  const rng = mulberry32(visual?.seed || Date.now());
  const [portraitImg, backdropImg] = await Promise.all([
    loadImageCached(charDef?.portrait),
    loadImageCached(scene.backdrop)
  ]);

  // 1. Deep Atmospheric Velvet Gradient Base
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, isEvil ? '#240414' : scene.bgTop);
  bg.addColorStop(0.55, isEvil ? '#540822' : scene.bgMid);
  bg.addColorStop(1, scene.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Softly Blended Venue Backdrop (when available)
  if (backdropImg && backdropImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.36;
    const scale = Math.max(W / backdropImg.naturalWidth, H / backdropImg.naturalHeight);
    const dw = backdropImg.naturalWidth * scale;
    const dh = backdropImg.naturalHeight * scale;
    ctx.drawImage(backdropImg, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
    ctx.restore();
  }

  // 3. Backlit Volumetric Halo behind the Character
  const haloY = visual?.framing === 'closeup_whisper' ? H * 0.38 : H * 0.42;
  const halo = ctx.createRadialGradient(W * 0.5, haloY, 24, W * 0.5, haloY, W * 0.64);
  halo.addColorStop(0, isEvil ? 'rgba(244, 63, 94, 0.54)' : scene.glowCol);
  halo.addColorStop(0.55, scene.tintCol);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // 4. Background Soft Bokeh Orbs
  for (let i = 0; i < 18; i++) {
    const bx = rng() * W;
    const by = rng() * H * 0.85;
    const br = 12 + rng() * 38;
    const og = ctx.createRadialGradient(bx, by, 1, bx, by, br);
    og.addColorStop(0, i % 2 === 0 ? 'rgba(255, 232, 185, 0.24)' : scene.glowCol);
    og.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Character Portrait Composited with Dynamic Pose Framing & Feathered Glamour Mask!
  const isDomVisual = heat === 'domsub' || String(visual?.intent || '').startsWith('domsub_') || visual?.framing === 'kneel_devotion' || visual?.framing === 'restraint_silk';
  if (portraitImg && portraitImg.naturalWidth > 0) {
    const framing = visual?.framing || 'intimate_lean';
    let zoom = 1.08;
    let offX = 0;
    let offY = 0;
    let tilt = 0;
    if (framing === 'closeup_whisper') {
      zoom = 1.30;
      offX = (rng() < 0.5 ? -1 : 1) * 14;
      offY = -18;
      tilt = (rng() < 0.5 ? -1 : 1) * 0.032;
    } else if (framing === 'kneel_devotion') {
      zoom = 1.18;
      offX = 0;
      offY = 24;
      tilt = 0.018;
    } else if (framing === 'restraint_silk') {
      zoom = 1.22;
      offX = -10;
      offY = -4;
      tilt = -0.026;
    } else if (framing === 'over_shoulder') {
      zoom = 1.20;
      offX = 24;
      offY = -10;
      tilt = -0.025;
    } else if (framing === 'spotlight_gaze') {
      zoom = 1.16;
      offY = -6;
    } else if (framing === 'candle_profile') {
      zoom = 1.22;
      offX = -16;
      offY = -12;
      tilt = 0.022;
    } else if (framing === 'intimate_lean') {
      zoom = 1.16;
      offY = -8;
    }

    // Draw portrait onto an offscreen canvas with soft radial feathering so edges blend smoothly!
    const pCanvas = document.createElement('canvas');
    pCanvas.width = W;
    pCanvas.height = H;
    const pCtx = pCanvas.getContext('2d');
    if (pCtx) {
      pCtx.save();
      pCtx.translate(W * 0.5 + offX, H * 0.48 + offY);
      pCtx.rotate(tilt);
      const baseScale = Math.max(W / portraitImg.naturalWidth, H / portraitImg.naturalHeight) * zoom;
      const pw = portraitImg.naturalWidth * baseScale;
      const ph = portraitImg.naturalHeight * baseScale;
      pCtx.drawImage(portraitImg, -pw * 0.5, -ph * 0.47, pw, ph);
      pCtx.restore();

      // Soft sensual feathered vignette mask around portrait edges
      pCtx.globalCompositeOperation = 'destination-in';
      const mask = pCtx.createRadialGradient(W * 0.5, H * 0.43, W * 0.25, W * 0.5, H * 0.46, W * 0.72);
      mask.addColorStop(0, 'rgba(255, 255, 255, 1)');
      mask.addColorStop(0.76, 'rgba(255, 255, 255, 0.96)');
      mask.addColorStop(1, 'rgba(255, 255, 255, 0.24)');
      pCtx.fillStyle = mask;
      pCtx.fillRect(0, 0, W, H);

      ctx.drawImage(pCanvas, 0, 0);
    }
  }

  // 6. Volumetric Scene Color-Grade & Sensual Chiaroscuro Rim Light Wash
  ctx.save();
  const rimGrad = ctx.createLinearGradient(0, 0, W, H);
  rimGrad.addColorStop(0, isEvil || isDomVisual ? 'rgba(225, 29, 72, 0.30)' : scene.tintCol);
  rimGrad.addColorStop(0.48, 'rgba(255, 205, 160, 0.08)');
  rimGrad.addColorStop(1, 'rgba(8, 2, 14, 0.64)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, W, H);

  // Overhead velvet spotlight cone for kneeling / Dom-Sub moments!
  if (isDomVisual) {
    const spot = ctx.createRadialGradient(W * 0.5, H * 0.08, 12, W * 0.5, H * 0.42, W * 0.68);
    spot.addColorStop(0, 'rgba(255, 210, 150, 0.30)');
    spot.addColorStop(0.45, 'rgba(244, 63, 94, 0.16)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);
  }

  // Subtle Spotlight Rim Arc along one side
  const sideX = rng() < 0.5 ? W * 0.08 : W * 0.92;
  const sideGlow = ctx.createRadialGradient(sideX, H * 0.32, 10, sideX, H * 0.32, W * 0.58);
  sideGlow.addColorStop(0, isEvil || isDomVisual ? 'rgba(251, 113, 133, 0.38)' : scene.glowCol);
  sideGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sideGlow;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // 7. Situation-Matched Atmospheric Foreground Layer!
  const pKind = isDomVisual && (visual?.framing === 'restraint_silk' || visual?.framing === 'kneel_devotion') ? 'ribbons' : (scene.particles || 'candles');
  ctx.save();
  if (pKind === 'candles') {
    // Warm flickering foreground candle bokeh + glowing golden candlelight flames at bottom corners!
    [
      { x: 64, y: H - 108, h: 48 },
      { x: 102, y: H - 96, h: 36 },
      { x: W - 72, y: H - 104, h: 44 }
    ].forEach((cnd) => {
      const cg = ctx.createRadialGradient(cnd.x, cnd.y - cnd.h, 2, cnd.x, cnd.y - cnd.h, 88);
      cg.addColorStop(0, 'rgba(255, 240, 180, 0.72)');
      cg.addColorStop(0.4, 'rgba(251, 146, 60, 0.28)');
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(cnd.x, cnd.y - cnd.h, 88, 0, Math.PI * 2); ctx.fill();
      // Candle flame teardrop
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.ellipse(cnd.x, cnd.y - cnd.h, 5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (pKind === 'petals') {
    for (let i = 0; i < 20; i++) {
      const px = rng() * W;
      const py = rng() * H;
      const col = i % 3 === 0 ? 'rgba(244, 63, 94, 0.62)' : i % 3 === 1 ? 'rgba(251, 113, 133, 0.52)' : 'rgba(190, 18, 60, 0.68)';
      drawRosePetal(ctx, px, py, 8 + rng() * 14, rng() * Math.PI * 2, col);
    }
  } else if (pKind === 'steam') {
    for (let i = 0; i < 9; i++) {
      const sx = 40 + (i / 8) * (W - 80);
      const sy = H - 70 - rng() * 160;
      const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 95);
      sg.addColorStop(0, 'rgba(255, 244, 236, 0.22)');
      sg.addColorStop(1, 'rgba(255, 244, 236, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, 95, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 8; i++) {
      drawRosePetal(ctx, rng() * W, H - 40 - rng() * 110, 7 + rng() * 8, rng() * 6, 'rgba(251, 113, 133, 0.56)');
    }
  } else if (pKind === 'rain') {
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 38; i++) {
      const rx = rng() * W;
      const ry = rng() * H;
      const len = 26 + rng() * 55;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.24, ry + len);
      ctx.stroke();
    }
    // Neon window bokeh drops
    for (let i = 0; i < 12; i++) {
      const rx = rng() * W;
      const ry = rng() * H;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 114, 182, 0.34)' : 'rgba(56, 189, 248, 0.34)';
      ctx.beginPath(); ctx.arc(rx, ry, 4 + rng() * 8, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pKind === 'fairylights') {
    // Draped golden Iloilo sunset fairy-light garland across top!
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.36)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.quadraticCurveTo(W * 0.5, 96, W, 38);
    ctx.stroke();
    for (let i = 1; i <= 11; i++) {
      const t = i / 12;
      const fx = W * t;
      const fy = (1 - t) * (1 - t) * 34 + 2 * (1 - t) * t * 96 + t * t * 38;
      const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 26);
      fg.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
      fg.addColorStop(0.4, 'rgba(251, 191, 36, 0.42)');
      fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(fx, fy, 26, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pKind === 'ribbons') {
    // Sweeping satin crimson ribbons along corners!
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.58)';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, 110);
    ctx.bezierCurveTo(100, 30, 60, 210, 150, 140);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(254, 205, 211, 0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190, 18, 60, 0.62)';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(W + 20, H - 170);
    ctx.bezierCurveTo(W - 110, H - 230, W - 70, H - 90, W - 165, H - 140);
    ctx.stroke();
  } else if (pKind === 'spotlight') {
    // Hollywood Backstage Vanity Bulbs along left & right frame edges!
    for (let y = 55; y <= H - 130; y += 78) {
      [22, W - 22].forEach((bx) => {
        const bg2 = ctx.createRadialGradient(bx, y, 2, bx, y, 28);
        bg2.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
        bg2.addColorStop(0.4, 'rgba(253, 224, 71, 0.34)');
        bg2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bg2;
        ctx.beginPath(); ctx.arc(bx, y, 28, 0, Math.PI * 2); ctx.fill();
      });
    }
  } else if (pKind === 'bubbles') {
    for (let i = 0; i < 24; i++) {
      const bx = rng() * W;
      const by = rng() * H;
      const br = 3 + rng() * 10;
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Dreamy Sparkle Glints (every scene gets a subtle velvet shimmer!)
  for (let i = 0; i < 10; i++) {
    drawFourStar(ctx, 30 + rng() * (W - 60), 30 + rng() * (H - 140), 4 + rng() * 8, i % 2 === 0 ? 'rgba(254, 249, 195, 0.72)' : 'rgba(255, 190, 224, 0.65)');
  }
  ctx.restore();

  // 8. Cinema Dark Vignette + Luxury Bottom Editorial Caption Strip
  const vig = ctx.createLinearGradient(0, H * 0.56, 0, H);
  vig.addColorStop(0, 'rgba(10, 4, 16, 0)');
  vig.addColorStop(0.65, 'rgba(10, 4, 16, 0.68)');
  vig.addColorStop(1, 'rgba(8, 3, 14, 0.94)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, H * 0.56, W, H * 0.44);

  // Subtle gilded photo border
  ctx.strokeStyle = isEvil ? 'rgba(244, 63, 94, 0.68)' : 'rgba(240, 184, 91, 0.52)';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  // Top-left subtle Heat & Scene Tag Pill
  const heatBadge = heat === 'domsub' ? '⛓️ VELVET' : heat === 'flirty' ? '🌸 FLIRTY' : '🔥 SEXY';
  const sceneTag = `${scene.icon} ${lang === 'de' ? scene.labelDe : scene.labelEn}`;
  ctx.fillStyle = 'rgba(14, 6, 22, 0.72)';
  ctx.beginPath(); ctx.roundRect(20, 20, 228, 30, 15); ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(sceneTag.slice(0, 28), 32, 35.5);

  ctx.fillStyle = isEvil ? 'rgba(190, 18, 60, 0.85)' : 'rgba(217, 72, 98, 0.85)';
  ctx.beginPath(); ctx.roundRect(W - 114, 20, 94, 30, 15); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(heatBadge, W - 67, 35.5);

  // Bottom Editorial Name + Situation Caption
  const caption = lang === 'de' ? (visual?.captionDe || scene.labelDe) : (visual?.captionEn || scene.labelEn);
  ctx.fillStyle = '#fff5f8';
  ctx.font = '700 22px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(charDef?.name || 'Velvet Star', 24, H - 56);

  ctx.fillStyle = '#f8d99a';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(caption.slice(0, 56), 24, H - 30);

  try {
    return canvas.toDataURL('image/jpeg', 0.90);
  } catch {
    return charDef?.portrait || '';
  }
}

// =========================================================================
// 👥📸 MULTI-CHARACTER GROUP GLAMOUR PHOTO COMPOSITOR (2–4 STARS TOGETHER!)
// Blends ALL group members seamlessly into one luxury editorial scene photo!
// =========================================================================
export async function renderGroupDreamScenePhoto(charDefs = [], visual, { evilMap = {}, lang = 'de', heat = 'sexy' } = {}) {
  const members = (charDefs || []).filter(Boolean).slice(0, 4);
  if (members.length <= 1) {
    return renderDreamScenePhoto(members[0], visual, { isEvil: Boolean(evilMap[members[0]?.id]), lang, heat });
  }

  const W = 720;
  const H = 600; // Lush wide editorial group frame so 2–4 characters shine side-by-side!
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return members[0]?.portrait || '';

  const scene = getDreamScene(visual?.sceneId || 'penthouse');
  const rng = mulberry32(visual?.seed || Date.now());
  const anyEvil = members.some((m) => evilMap[m.id]);

  const [backdropImg, ...portraitImgs] = await Promise.all([
    loadImageCached(scene.backdrop),
    ...members.map((m) => loadImageCached(m.portrait))
  ]);

  // 1. Deep Atmospheric Velvet Base
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, anyEvil ? '#260415' : scene.bgTop);
  bg.addColorStop(0.55, anyEvil ? '#580a26' : scene.bgMid);
  bg.addColorStop(1, scene.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Soft Venue Backdrop
  if (backdropImg && backdropImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.36;
    const scale = Math.max(W / backdropImg.naturalWidth, H / backdropImg.naturalHeight);
    const dw = backdropImg.naturalWidth * scale;
    const dh = backdropImg.naturalHeight * scale;
    ctx.drawImage(backdropImg, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
    ctx.restore();
  }

  // 3. Wide Volumetric Halo Behind the Group
  const halo = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.44, W * 0.6);
  halo.addColorStop(0, anyEvil ? 'rgba(244, 63, 94, 0.50)' : scene.glowCol);
  halo.addColorStop(0.55, scene.tintCol);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // 4. Soft Background Bokeh Orbs
  for (let i = 0; i < 20; i++) {
    const bx = rng() * W;
    const by = rng() * H * 0.85;
    const br = 14 + rng() * 38;
    const og = ctx.createRadialGradient(bx, by, 1, bx, by, br);
    og.addColorStop(0, i % 2 === 0 ? 'rgba(255, 232, 185, 0.22)' : scene.glowCol);
    og.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = og;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
  }

  // 5. Tailored Exact-Cast Editorial Group Formations (2 = Intimate Duo, 3 = V-Trio, 4 = VIP Ensemble!)
  // Every face & signature feature (e.g. Hale's glasses, diverse portraits) stays razor-sharp & unobstructed!
  const isDomVisual =
    heat === 'domsub' ||
    String(visual?.intent || '').startsWith('domsub_') ||
    visual?.framing === 'kneel_devotion' ||
    visual?.framing === 'restraint_silk';
  const yShift = visual?.framing === 'kneel_devotion' ? 16 : 0;

  const layouts = {
    2: [
      { cx: W * 0.28, cy: H * 0.48 + yShift, slotW: W * 0.50, slotH: H * 0.84, tilt: 0.018, z: 1 },
      { cx: W * 0.72, cy: H * 0.48 + yShift, slotW: W * 0.50, slotH: H * 0.84, tilt: -0.018, z: 2 }
    ],
    3: [
      { cx: W * 0.20, cy: H * 0.50 + yShift, slotW: W * 0.40, slotH: H * 0.80, tilt: 0.022, z: 1 },
      { cx: W * 0.80, cy: H * 0.50 + yShift, slotW: W * 0.40, slotH: H * 0.80, tilt: -0.022, z: 1 },
      { cx: W * 0.50, cy: H * 0.46 + yShift, slotW: W * 0.44, slotH: H * 0.86, tilt: 0, z: 3 }
    ],
    4: [
      { cx: W * 0.15, cy: H * 0.51 + yShift, slotW: W * 0.34, slotH: H * 0.76, tilt: 0.025, z: 1 },
      { cx: W * 0.85, cy: H * 0.51 + yShift, slotW: W * 0.34, slotH: H * 0.76, tilt: -0.025, z: 1 },
      { cx: W * 0.38, cy: H * 0.47 + yShift, slotW: W * 0.36, slotH: H * 0.82, tilt: 0.010, z: 2 },
      { cx: W * 0.62, cy: H * 0.47 + yShift, slotW: W * 0.36, slotH: H * 0.82, tilt: -0.010, z: 3 }
    ]
  };
  const slots = layouts[members.length] || layouts[2];

  // Draw back-to-front by z-order so center star overlaps naturally without obscuring side faces!
  const drawOrder = members
    .map((m, idx) => ({ m, img: portraitImgs[idx], slot: slots[idx] || slots[0], idx }))
    .sort((a, b) => a.slot.z - b.slot.z);

  drawOrder.forEach(({ m, img, slot }) => {
    if (!img || img.naturalWidth <= 0) return;
    const sw = Math.round(slot.slotW);
    const sh = Math.round(slot.slotH);

    // Warm individual crimson/gold backlight halo behind each star!
    const aura = ctx.createRadialGradient(slot.cx, slot.cy - sh * 0.1, 14, slot.cx, slot.cy, sw * 0.62);
    aura.addColorStop(0, isDomVisual ? 'rgba(244, 63, 94, 0.36)' : 'rgba(254, 215, 130, 0.28)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(slot.cx - sw * 0.7, slot.cy - sh * 0.65, sw * 1.4, sh * 1.3);

    const pCanvas = document.createElement('canvas');
    pCanvas.width = sw;
    pCanvas.height = sh;
    const pCtx = pCanvas.getContext('2d');
    if (!pCtx) return;

    const sc = Math.max(sw / img.naturalWidth, sh / img.naturalHeight) * 1.05;
    const pw = img.naturalWidth * sc;
    const ph = img.naturalHeight * sc;
    pCtx.drawImage(img, (sw - pw) * 0.5, (sh - ph) * 0.12, pw, ph);

    // Wide crisp portrait feather mask (keeps faces & eyes 100% razor sharp while softening edges cleanly!)
    pCtx.globalCompositeOperation = 'destination-in';
    const mask = pCtx.createRadialGradient(
      sw * 0.5,
      sh * 0.38,
      Math.min(sw, sh) * 0.26,
      sw * 0.5,
      sh * 0.44,
      Math.max(sw, sh) * 0.56
    );
    mask.addColorStop(0, 'rgba(255, 255, 255, 1)');
    mask.addColorStop(0.76, 'rgba(255, 255, 255, 0.98)');
    mask.addColorStop(1, 'rgba(255, 255, 255, 0)');
    pCtx.fillStyle = mask;
    pCtx.fillRect(0, 0, sw, sh);

    ctx.save();
    ctx.translate(slot.cx, slot.cy);
    ctx.rotate(slot.tilt);
    ctx.drawImage(pCanvas, -sw * 0.5, -sh * 0.5);
    ctx.restore();
  });

  // 6. Unified Volumetric Scene Grading (binds ALL exact stars into ONE shared sensual atmosphere!)
  const rimGrad = ctx.createLinearGradient(0, 0, W, H);
  rimGrad.addColorStop(0, anyEvil || isDomVisual ? 'rgba(225, 29, 72, 0.28)' : scene.tintCol);
  rimGrad.addColorStop(0.48, 'rgba(255, 210, 165, 0.08)');
  rimGrad.addColorStop(1, 'rgba(8, 2, 14, 0.64)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, W, H);

  if (isDomVisual) {
    const spot = ctx.createRadialGradient(W * 0.5, H * 0.05, 18, W * 0.5, H * 0.42, W * 0.64);
    spot.addColorStop(0, 'rgba(255, 215, 155, 0.28)');
    spot.addColorStop(0.45, 'rgba(244, 63, 94, 0.16)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);
  }

  // 7. Shared Foreground Atmospheric Layer (Petals / Candles / Steam / Fairy Lights / Ribbons / Rain!)
  const pKind = isDomVisual && (visual?.framing === 'restraint_silk' || visual?.framing === 'kneel_devotion') ? 'ribbons' : (scene.particles || 'candles');
  ctx.save();
  if (pKind === 'candles') {
    [{ x: 64, y: H - 94 }, { x: W - 64, y: H - 94 }].forEach((cnd) => {
      const cg = ctx.createRadialGradient(cnd.x, cnd.y - 36, 2, cnd.x, cnd.y - 36, 95);
      cg.addColorStop(0, 'rgba(255, 240, 180, 0.72)');
      cg.addColorStop(0.45, 'rgba(251, 146, 60, 0.25)');
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(cnd.x, cnd.y - 36, 95, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath(); ctx.ellipse(cnd.x, cnd.y - 36, 5, 11, 0, 0, Math.PI * 2); ctx.fill();
    });
  } else if (pKind === 'petals') {
    for (let i = 0; i < 22; i++) {
      drawRosePetal(ctx, rng() * W, rng() * H, 8 + rng() * 13, rng() * 6.28, i % 2 === 0 ? 'rgba(244, 63, 94, 0.58)' : 'rgba(251, 113, 133, 0.48)');
    }
  } else if (pKind === 'steam') {
    for (let i = 0; i < 10; i++) {
      const sx = 45 + (i / 9) * (W - 90);
      const sy = H - 65 - rng() * 145;
      const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 100);
      sg.addColorStop(0, 'rgba(255, 244, 236, 0.22)');
      sg.addColorStop(1, 'rgba(255, 244, 236, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, 100, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pKind === 'fairylights') {
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.36)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, 32); ctx.quadraticCurveTo(W * 0.5, 92, W, 34); ctx.stroke();
    for (let i = 1; i <= 13; i++) {
      const t = i / 14;
      const fx = W * t;
      const fy = (1 - t) * (1 - t) * 32 + 2 * (1 - t) * t * 92 + t * t * 34;
      const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 26);
      fg.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
      fg.addColorStop(0.42, 'rgba(251, 191, 36, 0.42)');
      fg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(fx, fy, 26, 0, Math.PI * 2); ctx.fill();
    }
  } else if (pKind === 'rain') {
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 42; i++) {
      const rx = rng() * W; const ry = rng() * H; const len = 24 + rng() * 52;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - len * 0.22, ry + len); ctx.stroke();
    }
  } else if (pKind === 'ribbons') {
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.56)';
    ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 95); ctx.bezierCurveTo(110, 20, 70, 195, 165, 130); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W + 20, H - 150); ctx.bezierCurveTo(W - 110, H - 210, W - 75, H - 80, W - 170, H - 125); ctx.stroke();
  } else if (pKind === 'bubbles') {
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.42)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(rng() * W, rng() * H, 3 + rng() * 10, 0, Math.PI * 2); ctx.stroke();
    }
  }
  for (let i = 0; i < 12; i++) {
    drawFourStar(ctx, 28 + rng() * (W - 56), 28 + rng() * (H - 120), 4 + rng() * 8, i % 2 === 0 ? 'rgba(254, 249, 195, 0.72)' : 'rgba(255, 190, 224, 0.65)');
  }
  ctx.restore();

  // 8. Luxury Bottom Vignette + Gilded Editorial Group Caption
  const vig = ctx.createLinearGradient(0, H * 0.58, 0, H);
  vig.addColorStop(0, 'rgba(10, 4, 16, 0)');
  vig.addColorStop(0.62, 'rgba(10, 4, 16, 0.72)');
  vig.addColorStop(1, 'rgba(8, 3, 14, 0.95)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, H * 0.58, W, H * 0.42);

  ctx.strokeStyle = anyEvil ? 'rgba(244, 63, 94, 0.68)' : 'rgba(240, 184, 91, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  // Top tags: Scene + Group Count Badge
  const sceneTag = `${scene.icon} ${lang === 'de' ? scene.labelDe : scene.labelEn}`;
  ctx.fillStyle = 'rgba(14, 6, 22, 0.76)';
  ctx.beginPath(); ctx.roundRect(20, 18, 250, 30, 15); ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(sceneTag.slice(0, 30), 32, 33.5);

  const grpBadge = `👥 ${members.length} STARS · ${heat === 'domsub' ? '⛓️' : heat === 'flirty' ? '🌸' : '🔥'}`;
  ctx.fillStyle = 'rgba(217, 72, 98, 0.88)';
  ctx.beginPath(); ctx.roundRect(W - 144, 18, 124, 30, 15); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(grpBadge, W - 82, 33.5);

  // Bottom names of all members together + situation caption
  // Sleek translucent individual cast pills positioned cleanly beneath each star!
  drawOrder.forEach(({ m, slot }) => {
    const label = `${m.flag || '✨'} ${m.name.split(' ')[0]}`;
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    const tw = Math.min(130, ctx.measureText(label).width + 18);
    const px = Math.max(20, Math.min(W - tw - 20, slot.cx - tw * 0.5));
    const py = H - 96;
    ctx.fillStyle = 'rgba(14, 5, 22, 0.72)';
    ctx.beginPath();
    ctx.roundRect(px, py, tw, 22, 11);
    ctx.fill();
    ctx.strokeStyle = isDomVisual ? 'rgba(244, 63, 94, 0.62)' : 'rgba(240, 184, 91, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#fff5f8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + tw * 0.5, py + 11.5);
  });

  const namesLine = members.map((m) => m.name.split(' ')[0]).join(' · ');
  const caption = lang === 'de' ? (visual?.captionDe || scene.labelDe) : (visual?.captionEn || scene.labelEn);
  ctx.fillStyle = '#fff5f8';
  ctx.font = '700 22px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(namesLine, 24, H - 52);

  ctx.fillStyle = '#f8d99a';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(caption.slice(0, 68), 24, H - 26);

  try {
    return canvas.toDataURL('image/jpeg', 0.92);
  } catch {
    return members[0]?.portrait || '';
  }
}

// Build a clean, tasteful Live AI Glamour Image URL via Pollinations AI (legacy helper)
export function buildLiveAiPhotoUrl(visual) {
  const prompt = encodeURIComponent(visual?.aiPrompt || 'romantic candlelit luxury velvet glamour portrait photography');
  const seed = visual?.seed || Math.floor(10000 + Math.random() * 899999);
  const w = visual?.isGroup ? 768 : 640;
  const h = visual?.isGroup ? 640 : 800;
  return `https://image.pollinations.ai/prompt/${prompt}?width=${w}&height=${h}&seed=${seed}&nologo=true`;
}

// 1ms <canvas> Placeholder/Limit-Banner Guard:
// Catches Pollinations' "Free limit reached" bee card (solid cream top & bottom margins)
// so a rate-limit notice banner can NEVER replace a Velvet Dream glamour photo!
export function isPlaceholderLimitBanner(img) {
  try {
    if (!img || !img.naturalWidth || !img.naturalHeight) return true;
    const S = 64;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, S, S);
    const data = ctx.getImageData(0, 0, S, S).data;

    const inspectRow = (rowY) => {
      let creamCount = 0;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      const samples = [];
      for (let x = 2; x < S - 2; x += 2) {
        const i = (rowY * S + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        samples.push([r, g, b]);
        sumR += r;
        sumG += g;
        sumB += b;
        // Solid cream/off-white/white margin banner signature (#FCF8EE / #FAF4E4 / #FFFFFF)
        if (r >= 230 && g >= 220 && b >= 198) creamCount += 1;
      }
      const n = samples.length || 1;
      const mR = sumR / n;
      const mG = sumG / n;
      const mB = sumB / n;
      let variance = 0;
      for (const [r, g, b] of samples) {
        variance += Math.abs(r - mR) + Math.abs(g - mG) + Math.abs(b - mB);
      }
      const avgDev = variance / n;
      return creamCount / n >= 0.88 && avgDev < 18;
    };

    // Both top border strip AND bottom border strip are flat solid cream/white -> limit/error card!
    return inspectRow(2) && inspectRow(S - 3);
  } catch {
    return false;
  }
}

// Preload a local or CORS-safe image URL and return the HTMLImageElement if valid
export function preloadLiveAiPhoto(url, timeoutMs = 26000) {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    let settled = false;
    const done = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(val);
    };
    const timer = setTimeout(() => done(null), timeoutMs);
    const img = new Image();
    if (!isSameOriginOrInlineUrl(url)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (img.naturalWidth >= 180 && img.naturalHeight >= 180) done(img);
      else done(null);
    };
    img.onerror = () => done(null);
    img.src = url;
  });
}

// Optional direct browser bridge to user's own local ComfyUI server (http://127.0.0.1:8188 with --enable-cors-header)
async function requestLocalComfyUiPhoto(visual, comfyUrl) {
  const base = String(comfyUrl || 'http://127.0.0.1:8188').trim().replace(/\/+$/, '');
  try {
    const u = new URL(base);
    if (!['127.0.0.1', 'localhost', '::1'].includes(u.hostname)) return null;
  } catch {
    return null;
  }
  const w = visual?.isGroup ? 768 : 640;
  const h = visual?.isGroup ? 640 : 832;
  const seed = Number(visual?.seed || Math.floor(10000 + Math.random() * 899999));
  // Standard ComfyUI txt2img workflow graph (user can swap checkpoint on their local ComfyUI default)
  const infoResp = await fetch(`${base}/object_info/CheckpointLoaderSimple`).catch(() => null);
  let ckpt = 'v1-5-pruned-emaonly.safetensors';
  if (infoResp && infoResp.ok) {
    try {
      const info = await infoResp.json();
      const list = info?.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0];
      if (Array.isArray(list) && list.length > 0) ckpt = list[0];
    } catch {}
  }
  const promptGraph = {
    '3': { class_type: 'KSampler', inputs: { seed, steps: 22, cfg: 6.5, sampler_name: 'dpmpp_2m', scheduler: 'karras', denoise: 1, model: ['4', 0], positive: ['6', 0], negative: ['7', 0], latent_image: ['5', 0] } },
    '4': { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: ckpt } },
    '5': { class_type: 'EmptyLatentImage', inputs: { width: w, height: h, batch_size: 1 } },
    '6': { class_type: 'CLIPTextEncode', inputs: { text: String(visual?.aiPrompt || '').slice(0, 750), clip: ['4', 1] } },
    '7': { class_type: 'CLIPTextEncode', inputs: { text: String(visual?.negativePrompt || 'ugly, deformed, blurry, watermark, text, lowres, extra limbs, clone faces, plain background, white wall').slice(0, 420), clip: ['4', 1] } },
    '8': { class_type: 'VAEDecode', inputs: { samples: ['3', 0], vae: ['4', 2] } },
    '9': { class_type: 'SaveImage', inputs: { filename_prefix: 'velvet_dream', images: ['8', 0] } }
  };
  try {
    const qResp = await fetch(`${base}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: promptGraph })
    });
    if (!qResp.ok) return null;
    const qData = await qResp.json();
    const pid = qData?.prompt_id;
    if (!pid) return null;
    for (let poll = 0; poll < 30; poll++) {
      await new Promise((r) => setTimeout(r, 900));
      const hResp = await fetch(`${base}/history/${encodeURIComponent(pid)}`).catch(() => null);
      if (!hResp || !hResp.ok) continue;
      const hData = await hResp.json();
      const outputs = hData?.[pid]?.outputs || {};
      const imgs = outputs['9']?.images;
      if (Array.isArray(imgs) && imgs.length > 0) {
        const im = imgs[0];
        const url = `${base}/view?filename=${encodeURIComponent(im.filename)}&subfolder=${encodeURIComponent(im.subfolder || '')}&type=${encodeURIComponent(im.type || 'output')}`;
        return { url, provider: 'comfyui', providerLabel: 'ComfyUI (Lokal GPU)' };
      }
    }
  } catch {}
  return null;
}

// Multi-Provider AI Photo Generator backed by /api/dream-image (+ direct ComfyUI local GPU!):
//   1. Respects Pollinations' 48s anonymous cooldown automatically (no spam!)
//   2. Automatically routes to AI Horde (100% free, unlimited!) when Pollinations is cooling down
//   3. Supports user's own Pollinations Pro Key, HuggingFace FLUX Token, Local RTX SD Forge OR ComfyUI!
//   4. Runs 1ms <canvas> bee-banner check and seamlessly retries via AI Horde if a limit card is ever returned!
export async function requestDreamAiPhoto(visual, cfg = {}, { skipPollinations = false } = {}) {
  const provider = cfg.imgProvider || 'auto';
  if (provider === 'studio' || !visual?.aiPrompt) return null;
  if (provider === 'comfyui') {
    return requestLocalComfyUiPhoto(visual, cfg.comfyUrl);
  }

  try {
    const resp = await fetch('/api/dream-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: visual.aiPrompt,
        negativePrompt: visual.negativePrompt || '',
        artStyle: visual.artStyle || cfg.artStyle || 'anime',
        intent: visual.intent || '',
        isGroup: Boolean(visual.isGroup),
        seed: visual.seed || Math.floor(10000 + Math.random() * 899999),
        provider,
        pollinationsKey: cfg.pollinationsKey || '',
        hordeKey: cfg.hordeKey || '',
        hfKey: cfg.hfKey || '',
        sdUrl: cfg.sdUrl || 'http://127.0.0.1:7860',
        skipPollinations
      })
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data?.ok || !data.url) return null;

    const imgEl = await preloadLiveAiPhoto(data.url, 18000);
    if (!imgEl) return null;

    // Catch Pollinations' "Free limit reached" bee card BEFORE ever showing it!
    if (data.checkBanner && isPlaceholderLimitBanner(imgEl)) {
      fetch('/api/dream-image/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: data.url, provider: data.provider || 'pollinations' })
      }).catch(() => {});
      // Seamlessly fail over to AI Horde (free, unlimited, no 45s cap!)
      if (!skipPollinations && provider === 'auto') {
        return requestDreamAiPhoto(visual, cfg, { skipPollinations: true });
      }
      return null;
    }

    return {
      url: data.url,
      provider: data.provider || 'ai',
      providerLabel: data.providerLabel || 'Live AI Foto'
    };
  } catch {
    return null;
  }
}

// =========================================================================
// 🎬✨ AUTOMATIC IMAGE-TO-VIDEO ENGINE (Real Seamless-Loop .webm Generator!)
// Turns EVERY Velvet Dream image (Solo OR Group, Studio OR AI) into a real
// silky-smooth looping cinematic video with sensual camera push-in, breathing
// motion, sweeping volumetric candlelight/crimson rim sheen, and floating
// rose petals / golden embers — 100% local, zero limits, downloadable .webm!
// =========================================================================
let videoQueueTail = Promise.resolve();

function pickSupportedVideoMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isAndroidOrMobile = /android|mobile|iphone|ipad/i.test(ua);
  // On Android Chrome, VP8 & MP4 are hardware-accelerated and universally playable in <video>;
  // VP9 software encoding frequently stalls or produces unplayable blobs on mobile browsers!
  const candidates = isAndroidOrMobile
    ? ['video/webm;codecs=vp8', 'video/mp4', 'video/webm', 'video/webm;codecs=vp9']
    : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
  for (const m of candidates) {
    try {
      if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(m)) {
        return m;
      }
    } catch {}
  }
  return '';
}

function loadFreshImageForVideo(src, timeoutMs = 9000) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    let settled = false;
    const done = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(val);
    };
    const timer = setTimeout(() => done(null), timeoutMs);
    const im = new Image();
    if (!isSameOriginOrInlineUrl(src)) {
      im.crossOrigin = 'anonymous';
    }
    im.onload = () => {
      if (im.naturalWidth > 0 && im.naturalHeight > 0) done(im);
      else done(null);
    };
    im.onerror = () => done(null);
    im.src = src;
  });
}

// Analyze subject skin/luminance centroids on a downsampled buffer so living breathing,
// head sway, hair wave, eye-blink & specular skin highlights track the REAL subject in the photo!
function analyzeDreamSubjectRegions(srcCanvas, isGroup = false) {
  const sw = 48;
  const sh = 60;
  const probe = document.createElement('canvas');
  probe.width = sw;
  probe.height = sh;
  const pctx = probe.getContext('2d', { willReadFrequently: true });
  if (!pctx) {
    return {
      cx: 0.5,
      faceY: 0.25,
      chestY: 0.52,
      hipY: 0.78,
      skinRgb: [196, 146, 126],
      subjects: isGroup ? [0.28, 0.72] : [0.5]
    };
  }
  pctx.drawImage(srcCanvas, 0, 0, sw, sh);
  let data;
  try {
    data = pctx.getImageData(0, 0, sw, sh).data;
  } catch {
    return {
      cx: 0.5,
      faceY: 0.25,
      chestY: 0.52,
      hipY: 0.78,
      skinRgb: [196, 146, 126],
      subjects: isGroup ? [0.28, 0.72] : [0.5]
    };
  }

  let wSum = 0;
  let xSum = 0;
  let ySum = 0;
  let upperWSum = 0;
  let upperYSum = 0;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let skinCount = 0;
  const colMass = new Float32Array(sw);

  for (let y = 3; y < sh - 3; y++) {
    const ny = y / sh;
    for (let x = 3; x < sw - 3; x++) {
      const i = (y * sw + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
      // Broad inclusive skin/warm-highlight weight across all skin tones!
      const isWarmSubject = r >= g * 0.94 && r >= b * 0.98 && lum > 0.14 && lum < 0.94;
      const centerBias = 1 - Math.abs(x / sw - 0.5) * 0.75;
      const w = (isWarmSubject ? 2.4 : 0.35 + lum * 0.65) * centerBias;
      wSum += w;
      xSum += (x / sw) * w;
      ySum += ny * w;
      colMass[x] += w;
      if (ny >= 0.1 && ny <= 0.44 && isWarmSubject) {
        upperWSum += w;
        upperYSum += ny * w;
        rSum += r;
        gSum += g;
        bSum += b;
        skinCount += 1;
      }
    }
  }

  const cx = wSum > 0 ? Math.max(0.28, Math.min(0.72, xSum / wSum)) : 0.5;
  const faceY = upperWSum > 0 ? Math.max(0.16, Math.min(0.36, upperYSum / upperWSum)) : 0.25;
  const chestY = Math.max(0.42, Math.min(0.64, faceY + 0.26));
  const hipY = Math.min(0.86, chestY + 0.24);
  const skinRgb =
    skinCount > 8
      ? [Math.round(rSum / skinCount), Math.round(gSum / skinCount), Math.round(bSum / skinCount)]
      : [188, 138, 118];

  let subjects = [cx];
  if (isGroup) {
    // Detect left & right subject centers for independent living sway in group scenes
    let lSum = 0, lW = 0, rMSum = 0, rMW = 0;
    for (let x = 4; x < sw - 4; x++) {
      if (x < sw * 0.48) { lSum += (x / sw) * colMass[x]; lW += colMass[x]; }
      else { rMSum += (x / sw) * colMass[x]; rMW += colMass[x]; }
    }
    subjects = [
      lW > 0 ? Math.max(0.18, Math.min(0.42, lSum / lW)) : 0.30,
      rMW > 0 ? Math.max(0.58, Math.min(0.82, rMSum / rMW)) : 0.70
    ];
  }

  return { cx, faceY, chestY, hipY, skinRgb, subjects };
}

async function encodeDreamMotionVideoNow(imageSrc, visual, { heat = 'sexy', durationMs = 4200, trimBottomWatermark = false, isCancelled = null } = {}) {
  if (typeof isCancelled === 'function' && isCancelled()) return null;
  if (typeof document === 'undefined' || typeof MediaRecorder === 'undefined') return null;

  const mimeType = pickSupportedVideoMime();
  if (!mimeType) return null;

  const img = await loadFreshImageForVideo(imageSrc);
  if (!img || (typeof isCancelled === 'function' && isCancelled())) return null;

  const isGroup = Boolean(visual?.isGroup);
  const W = isGroup ? 576 : 464;
  const H = isGroup ? 480 : 580;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') return null;

  // Prepare an overscanned cover-fitted offscreen source plate so 2.5D parallax & mesh warps
  // NEVER reveal black edges!
  const padX = Math.round(W * 0.08);
  const padY = Math.round(H * 0.08);
  const plateW = W + padX * 2;
  const plateH = H + padY * 2;
  const plate = document.createElement('canvas');
  plate.width = plateW;
  plate.height = plateH;
  const pctx = plate.getContext('2d');
  if (!pctx) return null;

  const srcW = img.naturalWidth;
  const srcH = trimBottomWatermark ? Math.max(64, Math.round(img.naturalHeight * 0.94)) : img.naturalHeight;
  const fitScale = Math.max(plateW / srcW, plateH / srcH);
  const dw0 = srcW * fitScale;
  const dh0 = srcH * fitScale;
  pctx.drawImage(img, 0, 0, srcW, srcH, (plateW - dw0) * 0.5, (plateH - dh0) * 0.5, dw0, dh0);

  // Test clean canvas readability (prevents SecurityError on tainted cross-origin images)
  try {
    pctx.getImageData(0, 0, 1, 1);
  } catch {
    return null;
  }

  const regions = analyzeDreamSubjectRegions(plate, isGroup);
  const scene = getDreamScene(visual?.sceneId || 'penthouse');
  const intentStr = String(visual?.intent || '');
  const isDom = heat === 'domsub' || intentStr.startsWith('domsub_');
  const isKneel = intentStr.includes('kneel') || intentStr.includes('sub') || intentStr.includes('obey');
  const isDance = intentStr.includes('dance') || intentStr.includes('strip') || intentStr.includes('tease');
  const rng = mulberry32((visual?.seed || 1337) + 77);

  // Build layered depth bokeh + rose petals / golden embers / sparkles / steam!
  const particles = Array.from({ length: 20 }, (_, idx) => ({
    x0: rng() * W,
    y0: rng() * H,
    r: 4 + rng() * 10,
    depth: idx < 6 ? 1.55 : 0.75 + rng() * 0.55,
    phase: rng() * Math.PI * 2,
    sway: 14 + rng() * 26,
    cyclesY: 1,
    kind:
      idx < 5
        ? 'bokeh'
        : scene.particles === 'steam'
        ? idx % 3 === 0
          ? 'petal'
          : 'steam'
        : isDom || scene.particles === 'petals' || scene.particles === 'ribbons'
        ? idx % 2 === 0
          ? 'petal'
          : 'ember'
        : idx % 3 === 0
        ? 'petal'
        : 'spark',
    col:
      isDom
        ? idx % 2 === 0
          ? 'rgba(244, 63, 94, 0.58)'
          : 'rgba(254, 215, 130, 0.68)'
        : idx % 3 === 0
        ? 'rgba(251, 113, 133, 0.52)'
        : idx % 3 === 1
        ? 'rgba(254, 240, 138, 0.72)'
        : 'rgba(244, 114, 182, 0.54)'
  }));

  const STRIPS = 44; // High-density smooth living anatomical mesh ribbons!

  const drawFrame = (progress) => {
    // Seamless 2*PI periodic phase so the looping video NEVER jumps at the seam!
    const theta = progress * Math.PI * 2;
    const breath = 0.5 - 0.5 * Math.cos(theta * 2); // 2 full sensual breaths per 4.2s loop!
    const slowWave = Math.sin(theta);
    const fastWave = Math.sin(theta * 2);
    const bodyRhythm = Math.sin(theta * 2 + 0.55);

    // Camera handheld 2.5D living dolly + subtle micro-sway
    const camX = slowWave * (isGroup ? 7.5 : 6.2) + Math.sin(theta * 3) * 1.4;
    const camY = Math.cos(theta) * 3.4 - breath * 3.0;
    const camZoom = 1.02 + (0.5 - 0.5 * Math.cos(theta)) * 0.038;

    ctx.clearRect(0, 0, W, H);

    // 1. Soft 2.5D Parallax Background Plate (drifts opposite to subject for true camera depth!)
    ctx.save();
    ctx.drawImage(
      plate,
      padX - camX * 0.65,
      padY - camY * 0.65,
      W,
      H,
      0,
      0,
      W,
      H
    );
    ctx.restore();

    // 2. TRUE LIVING MULTI-ZONE ANATOMICAL MESH ANIMATION (44 Feathered Horizontal Ribbons!)
    //    - Hair/Crown: gentle silk breeze ripple + affectionate head nod/tilt
    //    - Face: subtle intimate gaze shift & lean-in
    //    - Chest/Shoulders: real rhythmic breathing rise + outward horizontal expansion
    //    - Waist/Hips: sensual living body sway & gentle bounce tailored to scene energy!
    const stripSrcH = H / STRIPS;
    const overlap = 1.85; // Prevents hairline seams between animated ribbons

    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(camZoom, camZoom);
    ctx.rotate(slowWave * (isDance ? 0.014 : 0.0085));
    ctx.translate(-W * 0.5, -H * 0.5);

    for (let s = 0; s < STRIPS; s++) {
      const v = (s + 0.5) / STRIPS; // 0 (top) -> 1 (bottom)

      // Gaussian zone weights anchored to the REAL detected face / chest / hip coordinates!
      const hairWeight = Math.exp(-Math.pow((v - Math.max(0.08, regions.faceY - 0.09)) / 0.14, 2));
      const headWeight = Math.exp(-Math.pow((v - regions.faceY) / 0.16, 2));
      const chestWeight = Math.exp(-Math.pow((v - regions.chestY) / 0.16, 2));
      const hipWeight = Math.exp(-Math.pow((v - regions.hipY) / 0.20, 2));

      // Per-zone living motion offsets
      const hairRippleX = hairWeight * Math.sin(theta * 2 + v * 16) * (isDom ? 4.8 : 3.8);
      const headSwayX = headWeight * (slowWave * (isKneel ? 5.5 : 7.2) + fastWave * 1.8);
      const headNodY = headWeight * (Math.sin(theta * 2 - 0.4) * (isKneel ? 4.2 : 2.8) - breath * 2.2);

      // Authentic breathing heave: chest rises slightly & expands horizontally on inhale!
      const chestBreathY = -chestWeight * breath * (isDom ? 7.8 : 6.4);
      const chestExpandX = 1 + chestWeight * breath * (isDom ? 0.044 : 0.036);
      const chestStretchY = 1 + chestWeight * breath * 0.065;

      // Sensual hip/torso sway & rhythmic bounce
      const hipSwayX = hipWeight * Math.sin(theta * (isDance ? 3 : 2) - v * 3.2) * (isDance ? 10.5 : isDom ? 7.5 : 5.8);
      const hipBounceY = hipWeight * bodyRhythm * (isKneel ? 4.4 : isDance ? 5.2 : 2.8);

      const dx = camX + hairRippleX + headSwayX + hipSwayX;
      const dy = camY + headNodY + chestBreathY + hipBounceY;

      const srcX = Math.max(0, Math.min(plateW - W, padX - dx));
      const srcY = Math.max(0, Math.min(plateH - stripSrcH - 2, padY + s * stripSrcH - dy));
      const dstW = W * chestExpandX;
      const dstX = (W - dstW) * (regions.cx); // Expand naturally outward around the real subject!
      const dstY = s * stripSrcH + dy * 0.35;
      const dstH = stripSrcH * chestStretchY + overlap;

      ctx.drawImage(plate, srcX, srcY, W, stripSrcH + 1.2, dstX, dstY, dstW, dstH);
    }

    // 3. Natural Periodic Eyelid Blink + Glistening Eye Catchlights + Subtle Warm Skin Flush!
    //    Two crisp natural blinks during the 4.2s cycle (at progress ~0.32 and ~0.78)
    const blink1 = Math.max(0, 1 - Math.abs(progress - 0.32) / 0.034);
    const blink2 = Math.max(0, 1 - Math.abs(progress - 0.78) / 0.032);
    const blinkAmt = Math.pow(Math.max(blink1, blink2), 1.6);
    const [sr, sg, sb] = regions.skinRgb;

    regions.subjects.forEach((subX, sIdx) => {
      const phaseOff = sIdx * 1.1;
      const fx = subX * W + camX * 0.5 + Math.sin(theta + phaseOff) * 5.2;
      const fy = regions.faceY * H + camY * 0.4 + Math.sin(theta * 2 - 0.4 + phaseOff) * 2.4;
      const eyeSpread = W * (isGroup ? 0.042 : 0.056);

      // Soft warm specular cheek/lip/collarbone breath sheen tracking the subject!
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const lipGlow = ctx.createRadialGradient(
        fx + Math.sin(theta) * 8,
        fy + H * 0.065,
        2,
        fx,
        fy + H * 0.075,
        W * (isGroup ? 0.11 : 0.15)
      );
      lipGlow.addColorStop(0, isDom ? `rgba(255, 195, 210, ${(0.11 + 0.09 * breath).toFixed(3)})` : `rgba(255, 232, 200, ${(0.10 + 0.08 * breath).toFixed(3)})`);
      lipGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lipGlow;
      ctx.beginPath();
      ctx.arc(fx, fy + H * 0.07, W * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Subtle living eye sparkle catchlight when eyes are open!
      const sparkleAlpha = (1 - blinkAmt) * (0.28 + 0.32 * (0.5 + 0.5 * Math.sin(theta * 3 + phaseOff)));
      if (sparkleAlpha > 0.08) {
        ctx.fillStyle = `rgba(255, 250, 240, ${sparkleAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(fx - eyeSpread + Math.sin(theta) * 1.5, fy - 2, 1.9, 0, Math.PI * 2);
        ctx.arc(fx + eyeSpread + Math.sin(theta) * 1.5, fy - 2, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Subtle skin-matched upper-eyelid shade sweep during blink
      if (blinkAmt > 0.15) {
        ctx.save();
        ctx.fillStyle = `rgba(${Math.max(20, sr - 38)}, ${Math.max(15, sg - 36)}, ${Math.max(15, sb - 32)}, ${(blinkAmt * 0.55).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(fx - eyeSpread, fy, eyeSpread * 0.55, 2.2 + blinkAmt * 4.2, 0, 0, Math.PI * 2);
        ctx.ellipse(fx + eyeSpread, fy, eyeSpread * 0.55, 2.2 + blinkAmt * 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });

    ctx.restore();

    // 4. Dynamic Volumetric Rim Lighting & Sweeping Diagonal Silk/Neon Light Beams!
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rayX = W * (0.15 + 0.72 * (0.5 + 0.5 * Math.sin(theta - 0.5)));
    const rayGrad = ctx.createLinearGradient(rayX - W * 0.24, 0, rayX + W * 0.28, H);
    rayGrad.addColorStop(0, 'rgba(0,0,0,0)');
    rayGrad.addColorStop(0.45, isDom ? `rgba(244, 63, 94, ${(0.18 + 0.10 * breath).toFixed(3)})` : `rgba(255, 224, 175, ${(0.17 + 0.09 * breath).toFixed(3)})`);
    rayGrad.addColorStop(0.55, isDom ? 'rgba(251, 146, 60, 0.11)' : 'rgba(244, 114, 182, 0.11)');
    rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rayGrad;
    ctx.fillRect(0, 0, W, H);

    // Living candlelight / neon rim flicker pulses
    const flicker = 0.62 + 0.38 * Math.sin(theta * 3 + 0.8);
    const c1 = ctx.createRadialGradient(W * 0.1, H * 0.88, 4, W * 0.1, H * 0.88, W * 0.38);
    c1.addColorStop(0, isDom ? `rgba(244, 63, 94, ${(0.28 * flicker).toFixed(3)})` : `rgba(255, 212, 130, ${(0.25 * flicker).toFixed(3)})`);
    c1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, W, H);

    const c2 = ctx.createRadialGradient(W * 0.9, H * 0.18, 4, W * 0.9, H * 0.18, W * 0.38);
    c2.addColorStop(0, `rgba(244, 114, 182, ${(0.22 * (1.2 - flicker * 0.38)).toFixed(3)})`);
    c2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 5. Foreground 3D Parallax Depth Bokeh + Petals / Embers / Sparkles / Steam!
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const parallaxX = camX * p.depth * 1.45;
      if (p.kind === 'bokeh') {
        const bx = ((p.x0 + parallaxX + Math.sin(theta + p.phase) * 24) % (W + 60) + (W + 60)) % (W + 60) - 30;
        const by = ((p.y0 - progress * H * 0.5) % (H + 60) + (H + 60)) % (H + 60) - 30;
        const br = p.r * 2.6;
        const bg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
        bg.addColorStop(0, isDom ? 'rgba(251, 113, 133, 0.22)' : 'rgba(254, 240, 138, 0.20)');
        bg.addColorStop(0.6, 'rgba(244, 114, 182, 0.08)');
        bg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'petal') {
        const py = (p.y0 + progress * H * p.cyclesY) % (H + 24) - 12;
        const px = p.x0 + parallaxX + Math.sin(theta + p.phase) * p.sway;
        const rot = p.phase + Math.sin(theta * 2 + p.phase) * 1.1;
        drawRosePetal(ctx, px, py, p.r * 0.85, rot, p.col);
      } else if (p.kind === 'steam') {
        const py = ((p.y0 - progress * H * 0.5) % H + H) % H;
        const px = p.x0 + parallaxX + Math.sin(theta + p.phase) * 18;
        const sg = ctx.createRadialGradient(px, py, 2, px, py, p.r * 5.2);
        sg.addColorStop(0, 'rgba(255, 244, 236, 0.14)');
        sg.addColorStop(1, 'rgba(255, 244, 236, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(px, py, p.r * 5.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'ember') {
        const py = ((p.y0 - progress * H) % (H + 20) + (H + 20)) % (H + 20) - 10;
        const px = p.x0 + parallaxX + Math.sin(theta * 2 + p.phase) * (p.sway * 0.7);
        const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(theta * 2 + p.phase));
        const eg = ctx.createRadialGradient(px, py, 0.5, px, py, p.r * 1.4);
        eg.addColorStop(0, `rgba(255, 240, 185, ${alpha.toFixed(2)})`);
        eg.addColorStop(0.45, `rgba(244, 63, 94, ${(alpha * 0.65).toFixed(2)})`);
        eg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(px, py, p.r * 1.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(theta * 2 + p.phase));
        const px = p.x0 + parallaxX + Math.sin(theta + p.phase) * 8;
        const py = p.y0 + Math.cos(theta + p.phase) * 8;
        ctx.globalAlpha = tw;
        drawFourStar(ctx, px, py, p.r * 0.75, p.col);
        ctx.globalAlpha = 1;
      }
    }

    // Subtle breathing gilded rim glow
    ctx.strokeStyle = isDom
      ? `rgba(244, 63, 94, ${(0.34 + 0.28 * breath).toFixed(2)})`
      : `rgba(240, 184, 91, ${(0.32 + 0.26 * breath).toFixed(2)})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.restore();
  };

  return new Promise((resolve) => {
    let stream = null;
    let recorder = null;
    let rafId = 0;
    let hardTimeout = null;
    let settled = false;

    const finish = (val) => {
      if (settled) return;
      settled = true;
      if (hardTimeout) clearTimeout(hardTimeout);
      if (rafId) cancelAnimationFrame(rafId);
      try {
        if (stream) stream.getTracks().forEach((t) => t.stop());
      } catch {}
      resolve(val);
    };

    // Never allow a stalled mobile MediaRecorder to block videoQueueTail forever!
    hardTimeout = setTimeout(() => {
      try { if (recorder && recorder.state !== 'inactive') recorder.stop(); } catch {}
      finish(null);
    }, Math.max(7500, durationMs + 4500));

    try {
      drawFrame(0);
      stream = canvas.captureStream(30);
      const chunks = [];
      try {
        recorder = new MediaRecorder(stream, {
          mimeType,
          videoBitsPerSecond: isGroup ? 2100000 : 1650000
        });
      } catch {
        recorder = new MediaRecorder(stream, { mimeType });
      }
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onerror = () => finish(null);
      recorder.onstop = () => {
        if (!chunks.length || (typeof isCancelled === 'function' && isCancelled())) {
          finish(null);
          return;
        }
        const blob = new Blob(chunks, { type: mimeType.split(';')[0] || 'video/webm' });
        if (blob.size < 1536) {
          finish(null);
          return;
        }
        const url = URL.createObjectURL(blob);
        finish({ url, mimeType: blob.type, durationMs });
      };
      recorder.start(250);
    } catch {
      finish(null);
      return;
    }

    const startTs = performance.now();
    const tick = (now) => {
      if (settled) return;
      if (typeof isCancelled === 'function' && isCancelled()) {
        try {
          if (recorder && recorder.state !== 'inactive') recorder.stop();
        } catch {}
        finish(null);
        return;
      }
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / durationMs);
      drawFrame(progress);
      if (elapsed >= durationMs) {
        try {
          if (recorder && recorder.state !== 'inactive') recorder.stop();
        } catch {
          finish(null);
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  });
}

// Serialized wrapper so multiple images never overload GPU/CPU on Phone or Xbox!
export function generateDreamMotionVideo(imageSrc, visual, opts = {}) {
  const run = () => encodeDreamMotionVideoNow(imageSrc, visual, opts);
  const job = videoQueueTail.then(run, run);
  videoQueueTail = job.then(() => undefined, () => undefined);
  return job;
}
