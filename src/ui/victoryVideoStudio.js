// Velvet & Spotlight — 🎬🏆 VICTORY CELEBRATION VIDEO STUDIO
// Automatically generates a joyful looping celebration video (.webm) of YOU and YOUR ALLY
// celebrating happily together on EVERY Victory Screen!
//   • Instant 0ms Live Preview -> 2.6s Looping 24fps Cinema Duo Video (real portraits + trophy + golden confetti + warm spotlights!)
//   • Automatic Non-Blocking AI Scene Upgrade via /api/dream-image -> Looping AI Celebration Video (with 1-click toggle & Download .webm!)

import { CHARACTERS } from '../data/characters.js';
import { gamepad } from '../engine/gamepad.js';
import { getActiveArenaMatch } from '../engine/arenaSeatInput.js';
import { getActiveAiCompanion, getActivePartyContext, isFlirtAllowedForCharacter, resolveCharacterGender } from '../engine/partyManager.js';
import { generateDreamMotionVideo, requestDreamAiPhoto } from './velvetDreamPhoto.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const CELEBRATION_CAPTIONS = [
  'Cheering, laughing & raising champagne together — unbeatable duo! 🥂🏆',
  'Pure victory joy — beaming smiles, golden confetti & warm hugs! ✨💖',
  'Champions of the stage! Celebrating every second side by side! 👑🎉',
  'Golden trophy in hand, glowing smiles & victory sparkle all night! 🥂✨'
];

const FRIEND_CELEBRATION_CAPTIONS = [
  'Fist bumps, high-fives & golden trophy — unbeatable esports duo! 🏆🤝',
  'Pure squad victory! Beaming smiles & championship confetti! ✨🎉',
  'Best gaming buddies on the ladder — dominating side by side! 👑🔥',
  'GGs all around! Raising the golden trophy together! 🏆⚡'
];

let activeVictoryVideoCancel = null;
const activeBlobUrls = new Set();

export function cleanupVictoryCelebrationVideo() {
  if (typeof activeVictoryVideoCancel === 'function') {
    try {
      activeVictoryVideoCancel();
    } catch {}
    activeVictoryVideoCancel = null;
  }
  activeBlobUrls.forEach((u) => {
    try {
      URL.revokeObjectURL(u);
    } catch {}
  });
  activeBlobUrls.clear();
}

function isSameOriginOrInline(src) {
  const s = String(src || '').trim();
  if (!s || s.startsWith('data:') || s.startsWith('blob:')) return true;
  if (!/^https?:\/\//i.test(s) && !s.startsWith('//')) return true;
  try {
    if (typeof window !== 'undefined' && window.location?.origin) {
      return new URL(s, window.location.href).origin === window.location.origin;
    }
  } catch {}
  return false;
}

function loadImgSafe(src, timeoutMs = 8000) {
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
    // Never set crossOrigin='anonymous' on same-origin assets (strips session cookie on public HTTPS tunnel!)
    if (!isSameOriginOrInline(src)) {
      im.crossOrigin = 'anonymous';
    }
    im.onload = () => done(im.naturalWidth > 0 ? im : null);
    im.onerror = () => done(null);
    im.src = src;
  });
}

function pickVideoMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const list = /android|mobile|iphone|ipad/i.test(ua)
    ? ['video/webm;codecs=vp8', 'video/mp4', 'video/webm', 'video/webm;codecs=vp9']
    : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
  for (const m of list) {
    try {
      if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(m)) return m;
    } catch {}
  }
  return '';
}

function mulberry32(seed) {
  let a = (Number(seed) || 2026) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function isFrederAndWifeTwoControllerMode(state = null) {
  const gpCount = gamepad?.getCount ? gamepad.getCount() : 0;
  if (gpCount >= 2) return true;
  if (getActiveArenaMatch?.()?.mode === 'xbox_2pad') return true;
  const pCtx = getActivePartyContext(state);
  if (pCtx?.hasHumanPartner && !pCtx?.inOnlineParty) return true;
  return false;
}

function resolveVictoryDuo({ state = null, charId = null, playerName = '' } = {}) {
  const frederDef = CHARACTERS.find((c) => c.id === 'freder') || CHARACTERS[0];
  const graxDef = CHARACTERS.find((c) => c.id === 'graxdre') || CHARACTERS[1] || CHARACTERS[0];
  const wifeLock = isFrederAndWifeTwoControllerMode(state);

  const p1Name = wifeLock
    ? 'Freder Seric'
    : String(state?.playerName || playerName || frederDef?.name || 'Freder Seric').trim();
  const playerObj = {
    id: 'freder',
    name: p1Name,
    short: p1Name.split(/\s+/)[0] || 'Freder',
    gender: 'male',
    flag: frederDef?.flag || '🇩🇪',
    portrait: frederDef?.portrait || 'assets/images/freder.jpg',
    accent: '#f0b85b',
    hasGlasses: false
  };

  let allySrc = null;
  if (wifeLock) {
    // STRICT 2-CONTROLLER WIFE LOCK: When Freder Seric plays with GraxDRE, NEVER show another girl!
    allySrc = graxDef;
  } else {
    const pCtx = getActivePartyContext(state);
    const comp = pCtx?.isAiAllyMode ? pCtx.aiCompanion || getActiveAiCompanion(charId) : null;
    const fallbackChar =
      (charId && CHARACTERS.find((c) => c.id === charId)) ||
      graxDef;
    allySrc = comp || fallbackChar;
  }
  const allyName = wifeLock ? 'GraxDRE' : String(allySrc?.name || state?.coop?.players?.p2?.name || 'GraxDRE').trim();
  const allyObj = {
    id: wifeLock ? 'graxdre' : (allySrc?.id || 'graxdre'),
    name: allyName,
    short: allyName.split(/\s+/)[0] || 'GraxDRE',
    gender: resolveCharacterGender(allySrc),
    flag: allySrc?.flag || '🇵🇭',
    origin: allySrc?.origin || allySrc?.country || '',
    role: allySrc?.role || '',
    bio: allySrc?.bio || '',
    tagline: allySrc?.tagline || '',
    portrait: allySrc?.portrait || 'assets/images/graxdre.jpg',
    accent: allySrc?.accent || '#f472b6',
    isEvilTwin: wifeLock ? false : Boolean(allySrc?.isEvilTwin),
    isWifeLock: wifeLock
  };
  return { playerObj, allyObj, wifeLock };
}

function drawHeart(ctx, x, y, size, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(size * 0.55, -size * 0.35, size * 1.15, size * 0.35, 0, size * 1.15);
  ctx.bezierCurveTo(-size * 1.15, size * 0.35, -size * 0.55, -size * 0.35, 0, size * 0.35);
  ctx.fill();
  ctx.restore();
}

function drawStar4(ctx, x, y, r, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  ctx.fill();
  ctx.restore();
}

function drawFeatheredPortrait(ctx, img, cx, cy, w, h, rot, borderCol, glowCol, animTheta = 0, phaseOff = 0) {
  const breath = 0.5 - 0.5 * Math.cos(animTheta * 2 + phaseOff);
  const nod = Math.sin(animTheta * 2 + phaseOff + 0.5);
  const sway = Math.sin(animTheta + phaseOff);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Soft radiant halo behind portrait pulsing with celebration energy
  const haloR = Math.max(w, h) * (0.68 + breath * 0.06);
  const halo = ctx.createRadialGradient(0, 0, w * 0.16, 0, 0, haloR);
  halo.addColorStop(0, glowCol);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Rounded luxury cinema card portrait clip
  const rx = -w * 0.5;
  const ry = -h * 0.5;
  const rad = 24;
  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, rad);
  ctx.save();
  ctx.clip();

  if (img && img.naturalWidth > 0) {
    // True 24-strip living portrait mesh: hair ripple, happy nod, chest breathing expansion & shoulder bounce!
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * 1.12;
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const baseDx = -dw * 0.5;
    const baseDy = -dh * 0.44;
    const STRIPS = 24;
    const srcStripH = img.naturalHeight / STRIPS;
    const dstStripH = dh / STRIPS;

    for (let s = 0; s < STRIPS; s++) {
      const v = (s + 0.5) / STRIPS;
      const hairW = Math.exp(-Math.pow((v - 0.12) / 0.14, 2));
      const headW = Math.exp(-Math.pow((v - 0.28) / 0.18, 2));
      const chestW = Math.exp(-Math.pow((v - 0.58) / 0.20, 2));

      const dx = hairW * Math.sin(animTheta * 2 + v * 12 + phaseOff) * 3.0 + headW * sway * 3.8;
      const dy = headW * nod * 3.2 - chestW * breath * 4.6;
      const stretchX = 1 + chestW * breath * 0.042;
      const sDw = dw * stretchX;
      const sDx = -sDw * 0.5 + dx;
      const sDy = baseDy + s * dstStripH + dy;

      ctx.drawImage(
        img,
        0,
        s * srcStripH,
        img.naturalWidth,
        srcStripH + 1.2,
        sDx,
        sDy,
        sDw,
        dstStripH * (1 + chestW * breath * 0.05) + 1.4
      );
    }

    // Natural joyful blink + sparkling eye catchlights
    const normP = (((animTheta / (Math.PI * 2)) + phaseOff * 0.17) % 1 + 1) % 1;
    const blink = Math.pow(Math.max(0, 1 - Math.abs(normP - 0.42) / 0.035), 1.6);
    const eyeY = ry + h * 0.34 + nod * 2.2;
    const eyeSpread = w * 0.135;
    if (blink < 0.7) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = `rgba(255, 252, 235, ${((1 - blink) * (0.35 + 0.3 * breath)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sway * 2.2 - eyeSpread, eyeY, 1.9, 0, Math.PI * 2);
      ctx.arc(sway * 2.2 + eyeSpread, eyeY, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = `rgba(38, 20, 28, ${(blink * 0.42).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(sway * 2.2 - eyeSpread, eyeY, eyeSpread * 0.52, 2.2 + blink * 2.4, 0, 0, Math.PI * 2);
      ctx.ellipse(sway * 2.2 + eyeSpread, eyeY, eyeSpread * 0.52, 2.2 + blink * 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Moving celebratory golden spotlight sweep across portrait
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const sx = rx + w * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(animTheta + phaseOff)));
    const spec = ctx.createRadialGradient(sx, ry + h * 0.35, 4, sx, ry + h * 0.35, w * 0.62);
    spec.addColorStop(0, `rgba(255, 240, 195, ${(0.18 + 0.08 * breath).toFixed(3)})`);
    spec.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(rx, ry, w, h);
    ctx.restore();
  } else {
    const fg = ctx.createLinearGradient(rx, ry, rx + w, ry + h);
    fg.addColorStop(0, '#4c1d95');
    fg.addColorStop(1, '#be123c');
    ctx.fillStyle = fg;
    ctx.fillRect(rx, ry, w, h);
  }

  // Warm happy golden cheek/rim highlight wash
  const warm = ctx.createLinearGradient(0, ry, 0, ry + h);
  warm.addColorStop(0, 'rgba(255, 240, 185, 0.16)');
  warm.addColorStop(0.65, 'rgba(255, 210, 160, 0.04)');
  warm.addColorStop(1, 'rgba(18, 6, 30, 0.42)');
  ctx.fillStyle = warm;
  ctx.fillRect(rx, ry, w, h);
  ctx.restore();

  // Gilded animated border
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, rad);
  ctx.stroke();
  ctx.restore();
}

// Strictly separate per-subject physical appearance traits so AI image generation NEVER bleeds
// glasses, hair color, clothing, or facial features from one person onto the other!
function buildAiVictoryPromptAndNeg(playerObj, allyObj, gameTitle, allowFlirt = true) {
  const allyText = `${allyObj.name || ''} ${allyObj.role || ''} ${allyObj.bio || ''} ${allyObj.tagline || ''}`;
  const allyHasGlasses = /\b(glasses|eyeglasses|spectacles|frames|goggles|hale)\b/i.test(allyText) && allyObj.id !== 'graxdre';
  const playerHasGlasses = Boolean(playerObj?.hasGlasses);
  const isMaleAlly = resolveCharacterGender(allyObj) === 'male';
  const isGrax = allyObj.id === 'graxdre' || Boolean(allyObj.isWifeLock);

  // LEFT PERSON (Freder Seric — portrait-faithful, strictly isolated!)
  const leftPersonDesc = [
    'ON THE LEFT SIDE OF THE FRAME: a taller 32-year-old European man (Freder) with short wavy dark-brown hair, light neat stubble, warm brown eyes,',
    playerHasGlasses ? 'wearing sleek dark rectangular glasses,' : 'with completely bare clear eyes and NO glasses and NO eyewear,',
    'wearing a tailored deep-navy velvet blazer over an unbuttoned charcoal-black collared shirt with a small gold lapel pin.'
  ].join(' ');

  // RIGHT PERSON (GraxDRE or selected AI Ally — strictly isolated with explicit non-bleeding traits!)
  let rightPersonDesc = '';
  if (isGrax) {
    rightPersonDesc = [
      'ON THE RIGHT SIDE OF THE FRAME: a visibly petite 28-year-old Filipina woman (his wife GraxDRE) with warm golden-tan skin, long glossy dark-espresso wavy hair pinned with a tiny pearl hairclip, bright sparkling dark brown eyes,',
      'with completely bare clear eyes and NO glasses and NO eyewear,',
      'wearing a delicate gold heart pendant necklace and a sleeveless dusty-rose velvet dress, clean feminine face with NO blazer and NO facial hair.'
    ].join(' ');
  } else {
    const cleanOrigin = allyObj.origin ? `from ${allyObj.origin}` : '';
    const cleanRole = String(allyObj.role || '').replace(/[^a-zA-Z0-9,\s-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 64);
    const allyGlassesClause = allyHasGlasses
      ? 'wearing stylish thin gold-rimmed eyeglasses (ONLY the right person wears glasses; the left man does NOT wear glasses),'
      : 'with completely bare clear eyes and NO glasses and NO eyewear,';
    const rightOutfit = isMaleAlly
      ? 'wearing a crisp crimson-and-gold casual streetwear bomber jacket and clean-shaven face,'
      : 'wearing an elegant rose-crimson evening dress with delicate jewelry, completely distinct face, distinct hairstyle, and NO suit blazer,';
    rightPersonDesc = [
      `ON THE RIGHT SIDE OF THE FRAME: a distinctly different ${isMaleAlly ? 'stylish young man' : 'radiant gorgeous woman'} (${allyObj.name}${cleanOrigin ? `, ${cleanOrigin}` : ''}${cleanRole ? `, ${cleanRole}` : ''}),`,
      allyGlassesClause,
      rightOutfit
    ].join(' ');
  }

  const moodClause = !allowFlirt && !isGrax
    ? 'Two completely distinct best-friend teammates high-fiving with huge triumphant smiles holding a gleaming golden championship trophy together, platonic esports celebration.'
    : isGrax
    ? 'A deeply happy loving husband and wife celebrating their victory side by side, smiling warmly while holding a gleaming golden championship trophy and sparkling champagne flutes.'
    : 'Two completely distinct happy partners celebrating winning together side by side, beaming with joyful smiles while holding a gleaming golden championship trophy and sparkling champagne flutes.';

  const aiPrompt = [
    'Cinematic two-person victory celebration photograph with strict visual separation between two completely different individuals standing side by side.',
    leftPersonDesc,
    rightPersonDesc,
    moodClause,
    `Golden confetti raining down under warm rose-gold and champagne championship spotlights (${gameTitle || 'Championship Victory'}).`,
    'Keep each person strictly faithful to their own left/right description: never mix hair, never swap clothing, never duplicate glasses or accessories across both people. Crisp facial details, shallow depth of field, vibrant colors, no text, no watermark.'
  ].join(' ');

  const negParts = [
    'sad, crying, angry, ugly, deformed, blurry, watermark, text, extra limbs, dark gloomy',
    'cloned faces, identical faces, twin faces, face swap, swapped features, attribute bleeding, matching outfits, same clothes, duplicate accessories'
  ];
  if (!playerHasGlasses && !allyHasGlasses) {
    negParts.push('glasses, eyeglasses, spectacles, sunglasses, eyewear');
  } else if (allyHasGlasses && !playerHasGlasses) {
    negParts.push('both people wearing glasses, two people with glasses, man wearing glasses, guy with glasses, left person wearing glasses');
  } else if (playerHasGlasses && !allyHasGlasses) {
    negParts.push('both people wearing glasses, two people with glasses, woman wearing glasses, right person wearing glasses');
  }

  return { aiPrompt, negativePrompt: negParts.join(', ') };
}

export function renderVictoryVideoSlotHtml({ state = null, charId = null, playerName = '', gameTitle = 'Arena Victory' } = {}) {
  const { playerObj, allyObj } = resolveVictoryDuo({ state, charId, playerName });
  return `
    <div id="victory-celebration-video-card" class="vcv-card" data-vcv-game="${esc(gameTitle)}" data-vcv-char="${esc(charId || allyObj.id || '')}">
      <div class="vcv-head">
        <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
          <span class="tag tag-gold" style="font-size:0.66rem;">🎬 VICTORY VIDEO</span>
          <strong class="vcv-title">${esc(playerObj.flag)} ${esc(playerObj.short)} &amp; ${esc(allyObj.flag)} ${esc(allyObj.short)} Celebrating!</strong>
        </div>
        <div class="row" style="gap:5px;align-items:center;flex-wrap:wrap;">
          <span class="vcv-status" id="vcv-status-pill">🎥 Rendering Video…</span>
          <button type="button" class="btn btn-ghost btn-xs" id="vcv-toggle-mode-btn" style="display:none;" title="Switch between AI Celebration Video & Cast Duo Video">✨ AI Scene</button>
          <button type="button" class="btn btn-ghost btn-xs" id="vcv-regen-btn" title="Generate a fresh celebration take!">🔄 New Take</button>
          <a class="btn btn-gold btn-xs" id="vcv-download-btn" style="display:none;text-decoration:none;" download="velvet-victory-${esc(allyObj.id)}.webm">⬇️ Save .webm</a>
        </div>
      </div>
      <div class="vcv-stage" id="vcv-stage">
        <canvas id="vcv-preview-canvas" class="vcv-media" width="640" height="360"></canvas>
      </div>
    </div>
  `;
}

export async function mountVictoryCelebrationVideo(
  rootContainer,
  { state = null, charId = null, playerName = '', gameTitle = 'Arena Victory', scorePct = 90, outcomeSummary = '' } = {}
) {
  cleanupVictoryCelebrationVideo();
  const card = (rootContainer || document).querySelector?.('#victory-celebration-video-card');
  if (!card) return;

  let cancelled = false;
  let previewRaf = 0;
  let activeRecorder = null;
  let activeStream = null;
  let duoVideoUrl = '';
  let aiVideoUrl = '';
  let showingMode = 'duo'; // 'duo' | 'ai'
  let seed = Math.floor(1000 + Math.random() * 900000);

  activeVictoryVideoCancel = () => {
    cancelled = true;
    if (previewRaf) cancelAnimationFrame(previewRaf);
    try {
      if (activeRecorder && activeRecorder.state !== 'inactive') activeRecorder.stop();
    } catch {}
    try {
      if (activeStream) activeStream.getTracks().forEach((t) => t.stop());
    } catch {}
  };

  const { playerObj, allyObj } = resolveVictoryDuo({ state, charId, playerName });
  const stageEl = card.querySelector('#vcv-stage');
  const statusEl = card.querySelector('#vcv-status-pill');
  const toggleBtn = card.querySelector('#vcv-toggle-mode-btn');
  const regenBtn = card.querySelector('#vcv-regen-btn');
  const dlBtn = card.querySelector('#vcv-download-btn');

  const setStatus = (txt) => {
    if (!cancelled && statusEl) statusEl.textContent = txt;
  };

  const showVideoUrl = (url, modeLabel) => {
    if (cancelled || !stageEl || !url) return;
    showingMode = modeLabel;
    stageEl.innerHTML = `
      <video class="vcv-media" src="${url}" autoplay loop muted playsinline controls></video>
      <div class="vcv-overlay-badge">${modeLabel === 'ai' ? '✨ AI Victory Celebration Video' : `🎬 ${esc(playerObj.short)} &amp; ${esc(allyObj.short)} Victory Loop`}</div>
    `;
    const vid = stageEl.querySelector('video');
    if (vid) {
      vid.onerror = () => {
        if (cancelled) return;
        // Graceful fallback if Android browser fails to decode recorded WebM codec -> switch to alternate or live animated canvas!
        if (modeLabel === 'ai' && duoVideoUrl) {
          showVideoUrl(duoVideoUrl, 'duo');
        } else {
          setStatus('✨ Live Animated Victory Stage');
          stageEl.innerHTML = `<canvas id="vcv-preview-canvas" class="vcv-media" width="640" height="360"></canvas>`;
        }
      };
      vid.play().catch(() => {});
    }
    if (dlBtn) {
      dlBtn.href = url;
      dlBtn.style.display = 'inline-flex';
    }
    if (toggleBtn && duoVideoUrl && aiVideoUrl) {
      toggleBtn.style.display = 'inline-flex';
      toggleBtn.textContent = modeLabel === 'ai' ? '📸 Cast Duo Video' : '✨ AI Victory Video';
    }
  };

  if (toggleBtn) {
    toggleBtn.onclick = () => {
      if (showingMode === 'ai' && duoVideoUrl) showVideoUrl(duoVideoUrl, 'duo');
      else if (aiVideoUrl) showVideoUrl(aiVideoUrl, 'ai');
    };
  }

  const runGeneration = async (freshSeed) => {
    seed = freshSeed;
    duoVideoUrl = '';
    aiVideoUrl = '';
    if (toggleBtn) toggleBtn.style.display = 'none';
    if (dlBtn) dlBtn.style.display = 'none';
    setStatus('🎥 Creating Celebration Video…');

    const W = 640;
    const H = 360;
    let canvas = stageEl?.querySelector('#vcv-preview-canvas');
    if (!canvas && stageEl) {
      stageEl.innerHTML = `<canvas id="vcv-preview-canvas" class="vcv-media" width="${W}" height="${H}"></canvas>`;
      canvas = stageEl.querySelector('#vcv-preview-canvas');
    }
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const [pImg, aImg] = await Promise.all([loadImgSafe(playerObj.portrait), loadImgSafe(allyObj.portrait)]);
    if (cancelled) return;

    const rng = mulberry32(seed);
    const allowFlirt = isFlirtAllowedForCharacter(allyObj, state);
    const captionPool = allowFlirt ? CELEBRATION_CAPTIONS : FRIEND_CELEBRATION_CAPTIONS;
    const captionText = captionPool[seed % captionPool.length];

    // Periodic celebratory confetti + sparkles + floating hearts!
    const confetti = Array.from({ length: 34 }, (_, i) => ({
      x0: rng() * W,
      y0: rng() * H,
      w: 5 + rng() * 7,
      h: 8 + rng() * 10,
      phase: rng() * Math.PI * 2,
      sway: 14 + rng() * 26,
      spin: (i % 2 === 0 ? 1 : -1) * (1 + (i % 3)),
      col: ['#fde047', '#f472b6', '#38bdf8', '#fb7185', '#4ade80', '#f59e0b'][i % 6]
    }));
    const hearts = Array.from({ length: 12 }, (_, i) => ({
      x0: W * 0.24 + rng() * (W * 0.52),
      y0: rng() * H,
      size: 6 + rng() * 7,
      phase: rng() * Math.PI * 2,
      col: i % 2 === 0 ? 'rgba(251, 113, 133, 0.78)' : 'rgba(253, 224, 71, 0.78)'
    }));

    const drawCelebrationFrame = (progress) => {
      const theta = progress * Math.PI * 2; // Seamless 2*PI periodic loop!
      const bounce = Math.abs(Math.sin(theta * 2));
      const sway = Math.sin(theta);

      // 1. Rich Velvet-Gold Championship Stage Backdrop
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#1e0b36');
      bg.addColorStop(0.5, '#3b1048');
      bg.addColorStop(1, '#120821');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // 2. Rotating Golden Victory Sunbeams
      ctx.save();
      ctx.translate(W * 0.5, H * 0.44);
      ctx.rotate(theta * 0.25);
      for (let i = 0; i < 12; i++) {
        ctx.rotate((Math.PI * 2) / 12);
        const ray = ctx.createLinearGradient(0, 0, 0, -W * 0.65);
        ray.addColorStop(0, i % 2 === 0 ? 'rgba(253, 224, 71, 0.22)' : 'rgba(244, 114, 182, 0.14)');
        ray.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-42, -W * 0.65);
        ctx.lineTo(42, -W * 0.65);
        ctx.lineTo(8, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Central Celebration Glow Halo behind You & Your Ally
      const centerGlow = ctx.createRadialGradient(W * 0.5, H * 0.42, 16, W * 0.5, H * 0.42, W * 0.46);
      centerGlow.addColorStop(0, `rgba(253, 224, 71, ${(0.34 + bounce * 0.14).toFixed(2)})`);
      centerGlow.addColorStop(0.55, 'rgba(244, 114, 182, 0.18)');
      centerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, W, H);

      // 4. YOU (Left) & YOUR ALLY (Right) leaning joyfully closer together in celebration!
      const zoom = 1 + (0.5 - 0.5 * Math.cos(theta)) * 0.045;
      const leanClose = 4 + bounce * 6;
      const pBob = -bounce * 7;
      const aBob = -Math.abs(Math.sin(theta * 2 + 0.45)) * 9;

      drawFeatheredPortrait(
        ctx,
        pImg,
        W * 0.34 + leanClose,
        H * 0.44 + pBob,
        178 * zoom,
        214 * zoom,
        -0.055 + sway * 0.025,
        'rgba(250, 204, 21, 0.88)',
        'rgba(250, 204, 21, 0.45)',
        theta,
        0
      );
      drawFeatheredPortrait(
        ctx,
        aImg,
        W * 0.66 - leanClose,
        H * 0.44 + aBob,
        178 * zoom,
        214 * zoom,
        0.055 - sway * 0.025,
        allyObj.accent || 'rgba(244, 114, 182, 0.92)',
        'rgba(244, 114, 182, 0.50)',
        theta,
        0.85
      );

      // 5. Center Gleaming Trophy + Champagne Clink Emblem between both of you!
      ctx.save();
      const trophyY = H * 0.56 - bounce * 6;
      const tHalo = ctx.createRadialGradient(W * 0.5, trophyY, 4, W * 0.5, trophyY, 54);
      tHalo.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      tHalo.addColorStop(0.5, 'rgba(245, 158, 11, 0.25)');
      tHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tHalo;
      ctx.beginPath();
      ctx.arc(W * 0.5, trophyY, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 44px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏆', W * 0.5, trophyY);
      ctx.font = '700 22px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      ctx.fillText(allowFlirt ? '🥂' : '🤝', W * 0.5 - 30, trophyY - 24 - bounce * 3);
      ctx.fillText(allowFlirt ? '💖' : '⭐', W * 0.5 + 30, trophyY - 24 - bounce * 3);
      ctx.restore();

      // 6. Floating Celebratory Hearts (if flirting) or Golden Stars (if Friends Mode) rising upward
      hearts.forEach((h, idx) => {
        const hy = ((h.y0 - progress * H) % (H + 24) + (H + 24)) % (H + 24) - 12;
        const hx = h.x0 + Math.sin(theta * 2 + h.phase) * 14;
        if (allowFlirt && idx % 2 === 0) drawHeart(ctx, hx, hy, h.size, h.col);
        else drawStar4(ctx, hx, hy, h.size, h.col);
      });

      // 7. Falling 3D Golden & Pink Victory Confetti Ribbons!
      confetti.forEach((c) => {
        const cy = ((c.y0 + progress * H) % (H + 20)) - 10;
        const cx = c.x0 + Math.sin(theta + c.phase) * c.sway;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c.phase + theta * c.spin);
        ctx.scale(Math.cos(theta * 2 + c.phase), 1);
        ctx.fillStyle = c.col;
        ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
        ctx.restore();
      });

      // 8. Luxury Cinema Bottom Vignette & Victory Banner Caption
      const vig = ctx.createLinearGradient(0, H * 0.66, 0, H);
      vig.addColorStop(0, 'rgba(12, 5, 24, 0)');
      vig.addColorStop(0.55, 'rgba(12, 5, 24, 0.78)');
      vig.addColorStop(1, 'rgba(8, 3, 18, 0.96)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, H * 0.66, W, H * 0.34);

      // Top victory ribbon pill
      ctx.fillStyle = 'rgba(16, 7, 30, 0.8)';
      ctx.beginPath();
      ctx.roundRect(14, 12, 232, 26, 13);
      ctx.fill();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`👑 VICTORY · ${String(gameTitle || 'ARENA').slice(0, 22).toUpperCase()}`, 24, 25);

      // Bottom Duo Names & Happy Celebration Subtitle
      ctx.fillStyle = '#fff7fb';
      ctx.font = '800 19px "Playfair Display", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${playerObj.short} & ${allyObj.short} — Champions Together!`, W * 0.5, H - 40);
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(captionText, W * 0.5, H - 17);

      // Breathing gilded frame
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.45 + bounce * 0.35).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, W - 8, H - 8);
    };

    // Encode seamless 2.6-second 24fps looping .webm video while displaying live motion at 0ms!
    const mimeType = pickVideoMime();
    const durationMs = 2600;
    if (mimeType && typeof canvas.captureStream === 'function') {
      const encodedUrl = await new Promise((resolve) => {
        let settled = false;
        const done = (u) => {
          if (settled) return;
          settled = true;
          if (previewRaf) cancelAnimationFrame(previewRaf);
          try {
            if (activeStream) activeStream.getTracks().forEach((t) => t.stop());
          } catch {}
          activeStream = null;
          activeRecorder = null;
          resolve(u);
        };
        try {
          drawCelebrationFrame(0);
          activeStream = canvas.captureStream(24);
          const chunks = [];
          activeRecorder = new MediaRecorder(activeStream, { mimeType, videoBitsPerSecond: 1900000 });
          activeRecorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) chunks.push(ev.data);
          };
          activeRecorder.onerror = () => done('');
          activeRecorder.onstop = () => {
            if (cancelled || !chunks.length) return done('');
            const blob = new Blob(chunks, { type: mimeType.split(';')[0] || 'video/webm' });
            if (blob.size < 1024) return done('');
            const url = URL.createObjectURL(blob);
            activeBlobUrls.add(url);
            done(url);
          };
          activeRecorder.start(250);
        } catch {
          return done('');
        }
        const t0 = performance.now();
        const tick = (now) => {
          if (cancelled || settled) return;
          const elapsed = now - t0;
          const progress = Math.min(1, elapsed / durationMs);
          drawCelebrationFrame(progress);
          if (elapsed >= durationMs) {
            try {
              if (activeRecorder && activeRecorder.state !== 'inactive') activeRecorder.stop();
            } catch {
              done('');
            }
            return;
          }
          previewRaf = requestAnimationFrame(tick);
        };
        previewRaf = requestAnimationFrame(tick);
      });

      if (!cancelled && encodedUrl) {
        duoVideoUrl = encodedUrl;
        showVideoUrl(duoVideoUrl, 'duo');
        setStatus('🎬 Victory Video Ready · Upgrading AI…');
      }
    } else {
      // Fallback for browsers without MediaRecorder: keep smooth live canvas loop running!
      const t0 = performance.now();
      const loopCanvas = (now) => {
        if (cancelled) return;
        drawCelebrationFrame(((now - t0) % durationMs) / durationMs);
        previewRaf = requestAnimationFrame(loopCanvas);
      };
      previewRaf = requestAnimationFrame(loopCanvas);
      setStatus('🎬 Live Celebration Loop');
    }

    // Background Non-Blocking AI Scene Celebration Video Upgrade!
    try {
      const { aiPrompt, negativePrompt } = buildAiVictoryPromptAndNeg(playerObj, allyObj, gameTitle, allowFlirt);
      const aiVisual = {
        aiPrompt,
        negativePrompt,
        sceneId: 'champagne',
        artStyle: 'anime',
        isGroup: true,
        seed: seed + 17
      };
      const aiPhoto = await requestDreamAiPhoto(aiVisual, { imgProvider: 'auto', artStyle: 'anime' });
      if (cancelled || !aiPhoto?.url) {
        if (!cancelled && duoVideoUrl) setStatus('🎬 Victory Video Ready');
        return;
      }
      setStatus('✨ Animating AI Victory Video…');
      const aiVid = await generateDreamMotionVideo(aiPhoto.url, aiVisual, {
        heat: allowFlirt ? 'flirty' : 'warm',
        durationMs: 3000,
        trimBottomWatermark: aiPhoto.provider === 'pollinations',
        isCancelled: () => cancelled
      });
      if (!cancelled && aiVid?.url) {
        activeBlobUrls.add(aiVid.url);
        aiVideoUrl = aiVid.url;
        showVideoUrl(aiVideoUrl, 'ai');
        setStatus(`✨ AI Victory Video (${aiPhoto.providerLabel || 'AI'})`);
      } else if (!cancelled && duoVideoUrl) {
        setStatus('🎬 Victory Video Ready');
      }
    } catch {
      if (!cancelled && duoVideoUrl) setStatus('🎬 Victory Video Ready');
    }
  };

  if (regenBtn) {
    regenBtn.onclick = () => {
      if (previewRaf) cancelAnimationFrame(previewRaf);
      runGeneration(Math.floor(1000 + Math.random() * 900000));
    };
  }

  runGeneration(seed);
}
