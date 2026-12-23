// Velvet & Spotlight — 🌸 Hand-Illustrated Kawaii 60fps Canvas Art & Animations for Vase Smasher Endless
// Zero flat emojis on the lawn: glossy shaded ceramic vases, blinking kawaii defenders with recoil & bounce,
// comical shamblers with pop-off cones/buckets & chill snowflakes, spinning smiling suns, fireflies & lush twilight garden!

export function drawCuteFace(ctx, x, y, { blink = false, mood = 'happy', scale = 1, eyeSpread = 7, cheekCol = 'rgba(255,130,175,0.68)' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Rosy kawaii cheeks
  ctx.fillStyle = cheekCol;
  ctx.beginPath();
  ctx.ellipse(-eyeSpread - 3.5, 3, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.ellipse(eyeSpread + 3.5, 3, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (blinking or sparkling!)
  if (blink) {
    ctx.strokeStyle = '#1f0d1b';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-eyeSpread, 0, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeSpread, 0, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1c0b19';
    ctx.beginPath();
    ctx.arc(-eyeSpread, -0.5, 3.6, 0, Math.PI * 2);
    ctx.arc(eyeSpread, -0.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
    // Bright white kawaii star-glints!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSpread - 1.1, -1.8, 1.4, 0, Math.PI * 2);
    ctx.arc(eyeSpread - 1.1, -1.8, 1.4, 0, Math.PI * 2);
    ctx.arc(-eyeSpread + 1.2, 0.8, 0.7, 0, Math.PI * 2);
    ctx.arc(eyeSpread + 1.2, 0.8, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive brows / mouth
  ctx.strokeStyle = '#1f0d1b';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  if (mood === 'furious') {
    // Super-puffed intense anime anger brows + clenched grumpy squash scowl!
    ctx.strokeStyle = '#1f0d1b';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 5, -7.2);
    ctx.lineTo(-eyeSpread + 4.2, -2.5);
    ctx.moveTo(eyeSpread + 5, -7.2);
    ctx.lineTo(eyeSpread - 4.2, -2.5);
    ctx.stroke();
    // Gritting teeth / angry "GRRR!" mouth
    ctx.fillStyle = '#fff5f7';
    ctx.strokeStyle = '#1f0d1b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-6.5, 3.8, 13, 5.2, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 3.8);
    ctx.lineTo(-2, 9);
    ctx.moveTo(2, 3.8);
    ctx.lineTo(2, 9);
    ctx.stroke();
  } else if (mood === 'fierce') {
    ctx.beginPath();
    ctx.moveTo(-eyeSpread - 4, -6);
    ctx.lineTo(-eyeSpread + 3, -3.2);
    ctx.moveTo(eyeSpread + 4, -6);
    ctx.lineTo(eyeSpread - 3, -3.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 5.5);
    ctx.quadraticCurveTo(0, 3.2, 4, 5.5);
    ctx.stroke();
  } else if (mood === 'worried') {
    ctx.beginPath();
    ctx.arc(0, 6.5, 3.4, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (mood === 'grin') {
    ctx.fillStyle = '#ff6b8b';
    ctx.beginPath();
    ctx.arc(0, 3.2, 4.2, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 2.2, 3.6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

// Static Twilight Garden Offscreen Cache (eliminates 2,700 linear-gradient allocations/sec!)
let gardenStaticCanvas = null;
let gardenStaticKey = '';
function getGardenStaticBackdrop(W, H, MARGIN_L, MARGIN_T, CELL_W, CELL_H, ROWS, COLS) {
  const key = `${W}|${H}|${MARGIN_L}|${MARGIN_T}|${CELL_W}|${CELL_H}|${ROWS}|${COLS}`;
  if (gardenStaticCanvas && gardenStaticKey === key) return gardenStaticCanvas;
  if (typeof document === 'undefined') return null;

  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const c = off.getContext('2d');
  if (!c) return null;

  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#102421');
  sky.addColorStop(1, '#091514');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);

  const porchGrad = c.createLinearGradient(0, 0, MARGIN_L, 0);
  porchGrad.addColorStop(0, '#4c163a');
  porchGrad.addColorStop(0.75, '#2b0f2a');
  porchGrad.addColorStop(1, '#1c0c1f');
  c.fillStyle = porchGrad;
  c.fillRect(0, 0, MARGIN_L - 2, H);

  c.strokeStyle = 'rgba(255,215,170,0.12)';
  c.lineWidth = 1;
  for (let y = 26; y < H; y += 28) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(MARGIN_L - 4, y);
    c.stroke();
  }

  // White picket fence edge
  c.fillStyle = '#fff5ea';
  c.strokeStyle = '#d9b596';
  c.lineWidth = 1.2;
  for (let r = 0; r < ROWS; r++) {
    const py = MARGIN_T + r * CELL_H;
    for (let k = 0; k < 3; k++) {
      const fy = py + 6 + k * (CELL_H / 3);
      c.beginPath();
      c.roundRect(MARGIN_L - 13, fy, 10, 18, 3);
      c.fill();
      c.stroke();
    }
  }

  // 5×9 Shaded Clover-Emerald Lawn Tiles (cached once!)
  for (let r = 0; r < ROWS; r++) {
    for (let col = 0; col < COLS; col++) {
      const x = MARGIN_L + col * CELL_W;
      const y = MARGIN_T + r * CELL_H;
      const light = (r + col) % 2 === 0;
      const tileG = c.createLinearGradient(x, y, x, y + CELL_H);
      if (light) {
        tileG.addColorStop(0, '#2d7a47');
        tileG.addColorStop(1, '#236439');
      } else {
        tileG.addColorStop(0, '#24663a');
        tileG.addColorStop(1, '#1b502d');
      }
      c.fillStyle = tileG;
      c.beginPath();
      c.roundRect(x + 1, y + 1, CELL_W - 2, CELL_H - 2, 7);
      c.fill();

      c.fillStyle = 'rgba(255,255,255,0.05)';
      c.fillRect(x + 4, y + 3, CELL_W - 8, 5);
    }
  }

  gardenStaticCanvas = off;
  gardenStaticKey = key;
  return off;
}

export function drawGardenBackdrop(ctx, W, H, MARGIN_L, MARGIN_T, CELL_W, CELL_H, ROWS, COLS, animT) {
  const staticBg = getGardenStaticBackdrop(W, H, MARGIN_L, MARGIN_T, CELL_W, CELL_H, ROWS, COLS);
  if (staticBg) {
    ctx.drawImage(staticBg, 0, 0);
  } else {
    ctx.fillStyle = '#102421';
    ctx.fillRect(0, 0, W, H);
  }

  // Smiling Kawaii Twilight Crescent Moon + twinkling stars on the cozy porch header!
  ctx.save();
  ctx.translate(22, 34);
  const moonBob = Math.sin(animT * 1.8) * 1.6;
  ctx.translate(0, moonBob);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b1232';
  ctx.beginPath();
  ctx.arc(4.5, -2.5, 9, 0, Math.PI * 2);
  ctx.fill();
  // Cute tiny moon smile & pink cheek
  ctx.fillStyle = '#1f0d1b';
  ctx.beginPath();
  ctx.arc(-5.2, -1, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 130, 175, 0.72)';
  ctx.beginPath();
  ctx.arc(-6.5, 1.8, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Twinkling pastel stars along the top velvet sky edge
  for (let s = 0; s < 10; s++) {
    const sx = MARGIN_L + 34 + s * ((W - MARGIN_L - 60) / 9);
    const sy = 9 + (s % 2) * 4;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(animT * 3.1 + s * 1.7));
    ctx.fillStyle = s % 2 === 0 ? `rgba(254, 240, 138, ${tw})` : `rgba(255, 182, 217, ${tw})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8 + tw * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm pulsing porch lanterns per lane!
  for (let r = 0; r < ROWS; r++) {
    const ly = MARGIN_T + r * CELL_H + CELL_H * 0.5;
    const glow = 0.65 + Math.sin(animT * 3 + r * 1.3) * 0.25;
    ctx.fillStyle = `rgba(251, 191, 36, ${glow * 0.3})`;
    ctx.beginPath(); ctx.arc(MARGIN_L - 26, ly, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 224, 130, ${glow})`;
    ctx.beginPath(); ctx.arc(MARGIN_L - 26, ly, 5.5, 0, Math.PI * 2); ctx.fill();
  }

  // Animated swaying grass tufts & occasional blooming pastel daisies!
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = MARGIN_L + c * CELL_W;
      const y = MARGIN_T + r * CELL_H;
      const light = (r + c) % 2 === 0;
      const sway = Math.sin(animT * 2.2 + r * 0.9 + c * 0.7) * 2.5;
      ctx.strokeStyle = light ? 'rgba(134,239,172,0.36)' : 'rgba(74,222,128,0.28)';
      const gx = x + 16 + ((r * 19 + c * 31) % Math.max(10, Math.floor(CELL_W - 30)));
      const gy = y + CELL_H - 12;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx - 3 + sway, gy - 7, gx - 5 + sway, gy - 10);
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + 3 + sway, gy - 8, gx + 4 + sway, gy - 11);
      ctx.stroke();

      if ((r * 7 + c * 11) % 5 === 0) {
        const fx = x + CELL_W - 15;
        const fy = y + 15;
        const petalCol = (r + c) % 3 === 0 ? 'rgba(255,192,222,0.78)' : 'rgba(255,244,185,0.78)';
        ctx.fillStyle = petalCol;
        for (let p = 0; p < 5; p++) {
          const ang = (p * Math.PI * 2) / 5 + animT * 0.4;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(ang) * 2.5, fy + Math.sin(ang) * 2.5, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(fx, fy, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Fluttering kawaii pastel butterflies drifting gently over the twilight lawn!
  const bCols = ['#ffb3d9', '#fde68a', '#c4b5fd'];
  for (let b = 0; b < 3; b++) {
    const bx = MARGIN_L + 40 + ((animT * (22 + b * 7) + b * 270) % (W - MARGIN_L - 70));
    const by = MARGIN_T + 55 + b * 135 + Math.sin(animT * 2.6 + b * 2.1) * 26;
    const flap = Math.abs(Math.sin(animT * 11 + b * 1.9));
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = bCols[b];
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.ellipse(-3.5, -1, 4.5 * (0.35 + flap * 0.65), 3.4, -0.35, 0, Math.PI * 2);
    ctx.ellipse(3.5, -1, 4.5 * (0.35 + flap * 0.65), 3.4, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(-0.8, -3, 1.6, 5.5);
    ctx.restore();
  }
}

export function drawCuteDefender(ctx, p, x, y, animT, { alpha = 1, preview = false } = {}) {
  const sway = Math.sin(animT * 3.4 + (p.id || 0) * 1.2) * 0.06;
  const blink = !preview && Math.sin(animT * 1.15 + (p.id || 0) * 2.7) > 0.96;
  const bounce = p.bounce || 0;
  const scX = 1 - Math.sin(bounce * Math.PI) * 0.18;
  const scY = 1 + Math.sin(bounce * Math.PI) * 0.22;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);

  // Soft ground shadow
  if (!preview) {
    ctx.fillStyle = 'rgba(8, 22, 14, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 26, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lantern glowing magical aura underneath
  if (p.type === 'lantern') {
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 138);
    aura.addColorStop(0, `rgba(254, 240, 138, ${0.34 + Math.sin(animT * 4) * 0.08})`);
    aura.addColorStop(0.55, 'rgba(250, 204, 21, 0.14)');
    aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 138, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(sway);
  ctx.scale(scX, scY);

  if (p.type === 'pea' || p.type === 'snow') {
    const isSnow = p.type === 'snow';
    const mainA = isSnow ? '#93c5fd' : '#86efac';
    const mainB = isSnow ? '#2563eb' : '#16a34a';
    const leafCol = isSnow ? '#38bdf8' : '#22c55e';

    // Cute base leaves
    ctx.fillStyle = leafCol;
    ctx.strokeStyle = isSnow ? '#1e3a8a' : '#14532d';
    ctx.lineWidth = 1.8;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.ellipse(dir * 13, 21, 11, 5.5, dir * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    // Curvy stem
    ctx.strokeStyle = leafCol;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.quadraticCurveTo(-5, 8, 0, -4);
    ctx.stroke();

    // Cute crystal ice petals or leaf crown at back of head
    if (isSnow) {
      ctx.fillStyle = '#e0f2fe';
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.ellipse(-18, -8 + k * 7, 7, 3.5, k * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(-16, -15, 7, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Round glossy Pea Head
    const hg = ctx.createRadialGradient(-5, -14, 3, 0, -8, 19);
    hg.addColorStop(0, mainA);
    hg.addColorStop(1, mainB);
    ctx.fillStyle = hg;
    ctx.strokeStyle = isSnow ? '#1e3a8a' : '#14532d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -8, 16.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute shooter snout (puffs slightly on shot recoil!)
    const snoutStretch = 1 + bounce * 0.25;
    ctx.save();
    ctx.translate(14, -7);
    ctx.scale(snoutStretch, 1 / Math.sqrt(snoutStretch));
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.roundRect(-2, -7.5, 13, 15, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isSnow ? '#172554' : '#052e16';
    ctx.beginPath();
    ctx.ellipse(9.5, 0, 2.8, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Specular candy shine
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-6, -16, 6, 3.2, -0.4, 0, Math.PI * 2);
    ctx.fill();

    drawCuteFace(ctx, 1, -7, { blink, mood: 'happy', eyeSpread: 5.5, scale: 0.92 });
  } else if (p.type === 'threepeater') {
    // 🌿🌿🌿 THREEPEATER — 3 adorable bouncing emerald pea heads shooting 3 lanes at once!
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.8;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.ellipse(dir * 14, 22, 12, 5.5, dir * 0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    });
    const heads = [
      { ox: -11, oy: -20, rot: -0.22 },
      { ox: 4,   oy: -10, rot: 0 },
      { ox: -8,  oy: 4,   rot: 0.20 }
    ];
    heads.forEach((hd, idx) => {
      const bob = Math.sin(animT * 5 + idx * 1.8) * 1.8;
      // Stem
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.quadraticCurveTo(hd.ox * 0.7 - 4, hd.oy + 12, hd.ox, hd.oy + bob);
      ctx.stroke();

      ctx.save();
      ctx.translate(hd.ox, hd.oy + bob);
      ctx.rotate(hd.rot);
      const hg = ctx.createRadialGradient(-3, -4, 2, 0, 0, 13);
      hg.addColorStop(0, '#bbf7d0'); hg.addColorStop(0.55, '#22c55e'); hg.addColorStop(1, '#15803d');
      ctx.fillStyle = hg;
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Snout
      const sn = 1 + bounce * 0.24;
      ctx.save(); ctx.translate(9, 0); ctx.scale(sn, 1 / Math.sqrt(sn));
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.roundRect(-2, -4.8, 8.5, 9.6, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#052e16';
      ctx.beginPath(); ctx.ellipse(5.8, 0, 1.9, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawCuteFace(ctx, 0.5, 0.5, { blink, mood: 'happy', eyeSpread: 3.6, scale: 0.62 });
      ctx.restore();
    });
  } else if (p.type === 'splitpea') {
    // 🫛↔️ SPLIT PEA — Backshooting Dual-Headed Plant (1 Pea Forward + 2 Rapid Peas BACKWARD!)
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.8;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.ellipse(dir * 14, 21, 12, 5.5, dir * 0.28, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    });
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -4); ctx.stroke();

    const hg = ctx.createRadialGradient(0, -14, 3, 0, -8, 22);
    hg.addColorStop(0, '#a7f3d0'); hg.addColorStop(0.55, '#10b981'); hg.addColorStop(1, '#047857');

    // LEFT BACKSHOOTING HEAD (Repeater Twin-Shot Facing LEFT!)
    ctx.save();
    ctx.translate(-9, -8);
    ctx.fillStyle = hg; ctx.strokeStyle = '#064e3b'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const snB = 1 + bounce * 0.26;
    ctx.save(); ctx.translate(-11, 0); ctx.scale(snB, 1 / Math.sqrt(snB));
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.roundRect(-8, -6.2, 11, 12.4, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#022c22';
    ctx.beginPath(); ctx.ellipse(-6.5, 0, 2.3, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawCuteFace(ctx, -1, 0.5, { blink, mood: 'fierce', eyeSpread: 4.2, scale: 0.72 });
    ctx.restore();

    // RIGHT FORWARD HEAD (Facing RIGHT!)
    ctx.save();
    ctx.translate(9, -8);
    ctx.fillStyle = hg; ctx.strokeStyle = '#064e3b'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(11, 0); ctx.scale(snB, 1 / Math.sqrt(snB));
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.roundRect(-3, -6.2, 11, 12.4, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#022c22';
    ctx.beginPath(); ctx.ellipse(6.5, 0, 2.3, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawCuteFace(ctx, 1, 0.5, { blink, mood: 'happy', eyeSpread: 4.2, scale: 0.72 });
    ctx.restore();

    // Cute double-arrow crown indicator (↔)
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('◀▶', 0, -24);
  } else if (p.type === 'nut') {
    // Super cute chubby Velvet Wall-Nut!
    const hpRatio = (p.hp || 280) / (p.maxHp || 280);
    const ng = ctx.createRadialGradient(-7, -10, 4, 0, 2, 26);
    ng.addColorStop(0, '#fcd34d');
    ng.addColorStop(0.55, '#d97706');
    ng.addColorStop(1, '#78350f');
    ctx.fillStyle = ng;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glossy forehead highlight
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.ellipse(-7, -11, 7, 4, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Adorable band-aid when damaged!
    if (hpRatio < 0.65) {
      ctx.save();
      ctx.translate(9, -12);
      ctx.rotate(0.45);
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-8, -3.5, 16, 7, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawCuteFace(ctx, 0, 1, {
      blink,
      mood: hpRatio < 0.4 ? 'worried' : 'happy',
      eyeSpread: 7.2,
      scale: 1.05
    });
  } else if (p.type === 'squash') {
    // Fiercely cute grumpy-browed Hop-Squash — puffs up furiously with steam before leaping!
    const isAngry = (p.angryT || 0) > 0;
    const isHop = Boolean(p.hopping);
    ctx.save();
    if (isAngry) {
      const shakeX = Math.sin(animT * 62) * 2.8;
      ctx.translate(shakeX, 3);
      ctx.scale(1.22, 0.84);
    } else if (isHop) {
      ctx.scale(0.86, 1.24);
    }

    const sg = ctx.createRadialGradient(-6, -8, 4, 0, 4, 26);
    if (isAngry) {
      sg.addColorStop(0, '#fef08a');
      sg.addColorStop(0.5, '#84cc16');
      sg.addColorStop(1, '#dc2626');
    } else {
      sg.addColorStop(0, '#d9f99d');
      sg.addColorStop(0.6, '#65a30d');
      sg.addColorStop(1, '#365314');
    }
    ctx.fillStyle = sg;
    ctx.strokeStyle = isAngry ? '#7f1d1d' : '#1a2e05';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.bezierCurveTo(15, -20, 23, 0, 21, 16);
    ctx.bezierCurveTo(18, 25, -18, 25, -21, 16);
    ctx.bezierCurveTo(-23, 0, -15, -20, 0, -22);
    ctx.fill();
    ctx.stroke();

    // Cute glossy veggie sheen
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.ellipse(-8, -8, 4.5, 9, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Stem nub
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.quadraticCurveTo(4, -28, 7, -26);
    ctx.stroke();

    // Cute angry anime pop-vein & puffing white steam clouds during angry wind-up!
    if (isAngry) {
      ctx.strokeStyle = '#ff2e63';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(9, -15); ctx.quadraticCurveTo(12, -12, 9, -9);
      ctx.moveTo(15, -15); ctx.quadraticCurveTo(12, -12, 15, -9);
      ctx.stroke();
      const puff = (animT * 9) % 1;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.85 - puff * 0.7})`;
      ctx.beginPath();
      ctx.arc(-22 - puff * 10, -4 - puff * 12, 5 + puff * 4, 0, Math.PI * 2);
      ctx.arc(22 + puff * 10, -4 - puff * 12, 5 + puff * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawCuteFace(ctx, 0, 3, {
      blink: false,
      mood: isAngry || isHop ? 'furious' : 'fierce',
      eyeSpread: 7.5,
      scale: isAngry ? 1.12 : 1.04,
      cheekCol: isAngry ? 'rgba(244, 63, 94, 0.88)' : 'rgba(255, 130, 175, 0.68)'
    });
    ctx.restore();
  } else if (p.type === 'cherry') {
    // Twin grinning cartoon Cherry-Pop Bombs!
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.quadraticCurveTo(-4, -22, 2, -24);
    ctx.quadraticCurveTo(8, -18, 12, 4);
    ctx.stroke();
    // Cute green leaf on top
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(9, -22, 8, 4, -0.35, 0, Math.PI * 2);
    ctx.fill();

    const drawBerry = (bx, by) => {
      const bg = ctx.createRadialGradient(bx - 4, by - 5, 2, bx, by, 14);
      bg.addColorStop(0, '#fda4af');
      bg.addColorStop(0.45, '#e11d48');
      bg.addColorStop(1, '#881337');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(bx - 4.5, by - 5.5, 3, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, bx, by + 1, { blink: false, mood: 'grin', eyeSpread: 4.4, scale: 0.78 });
    };
    drawBerry(-11, 8);
    drawBerry(11, 10);
  } else if (p.type === 'lantern') {
    // Adorable smiling golden X-Ray Garden Lantern!
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.lineTo(0, 12);
    ctx.stroke();

    const lg = ctx.createRadialGradient(-4, -6, 3, 0, -2, 20);
    lg.addColorStop(0, '#fef9c3');
    lg.addColorStop(0.6, '#facc15');
    lg.addColorStop(1, '#ca8a04');
    ctx.fillStyle = lg;
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-16, -20, 32, 32, 12);
    ctx.fill();
    ctx.stroke();
    // Little pagoda cap
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.roundRect(-12, -25, 24, 6, 3);
    ctx.fill();
    drawCuteFace(ctx, 0, -4, { blink, mood: 'happy', eyeSpread: 6, scale: 0.9 });
  }

  ctx.restore();
}

export function drawCuteVase(ctx, v, x, y, animT) {
  const isGreen = v.kind === 'green';
  const isBoss = v.kind === 'boss';
  // Boss vase nervously thumps & shakes like a giant angry monster is trapped inside!
  const bossShake = isBoss ? Math.sin(animT * 24 + v.r) * 0.085 : 0;
  const wobble = isBoss ? bossShake : Math.sin(animT * 2.8 + v.r * 1.4 + v.c * 0.9) * 0.045;

  ctx.save();
  ctx.translate(x, y);
  if (isBoss) {
    const thump = 1.18 + Math.max(0, Math.sin(animT * 7.5)) * 0.08;
    ctx.scale(thump, thump);
  }

  // Soft ground shadow
  ctx.fillStyle = 'rgba(6, 18, 12, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 27, isBoss ? 25 : 22, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isBoss) {
    const pulse = 0.28 + Math.sin(animT * 7) * 0.14;
    ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
    ctx.beginPath(); ctx.arc(0, 2, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(251, 113, 133, ${0.55 + Math.sin(animT * 7) * 0.25})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  } else if (isGreen) {
    ctx.fillStyle = `rgba(74, 222, 128, ${0.22 + Math.sin(animT * 5) * 0.08})`;
    ctx.beginPath(); ctx.arc(0, 2, 31, 0, Math.PI * 2); ctx.fill();
  } else if (v.revealed) {
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath(); ctx.arc(0, 2, 31, 0, Math.PI * 2); ctx.fill();
  }

  ctx.rotate(wobble);
  ctx.globalAlpha = v.revealed ? 0.36 : 1;

  // Hand-painted curvy amphora ceramic body
  const vg = ctx.createRadialGradient(-8, -4, 4, 2, 6, 28);
  if (isBoss) {
    vg.addColorStop(0, '#f472b6');
    vg.addColorStop(0.45, '#be123c');
    vg.addColorStop(1, '#3b0764');
  } else if (isGreen) {
    vg.addColorStop(0, '#86efac');
    vg.addColorStop(0.5, '#16a34a');
    vg.addColorStop(1, '#14532d');
  } else {
    vg.addColorStop(0, '#fdba74');
    vg.addColorStop(0.52, '#c25e1e');
    vg.addColorStop(1, '#6c2a0c');
  }
  ctx.fillStyle = vg;
  ctx.strokeStyle = isBoss ? '#fde047' : isGreen ? '#dcfce7' : '#fed7aa';
  ctx.lineWidth = isBoss ? 2.6 : 2;

  ctx.beginPath();
  ctx.moveTo(-13, -18);
  ctx.bezierCurveTo(-26, -6, -27, 16, -14, 25);
  ctx.lineTo(14, 25);
  ctx.bezierCurveTo(27, 16, 26, -6, 13, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ceramic decorative band
  ctx.strokeStyle = isBoss ? 'rgba(254,240,138,0.65)' : isGreen ? 'rgba(236,253,245,0.45)' : 'rgba(255,237,213,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-21, 5);
  ctx.quadraticCurveTo(0, 11, 21, 5);
  ctx.stroke();

  // Vase lip/rim
  ctx.fillStyle = isBoss ? '#e11d48' : isGreen ? '#22c55e' : '#ea7a32';
  ctx.beginPath();
  ctx.roundRect(-16, -25, 32, 9, 4.5);
  ctx.fill();
  ctx.stroke();

  // Glossy specular crescent highlight
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  ctx.ellipse(-10, -4, 4.5, 11, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;

  if (v.revealed) {
    // Glowing Lantern X-Ray preview inside the translucent vase!
    ctx.save();
    const isGargPreview = v.contentId === 'garg';
    ctx.scale(isGargPreview ? 0.36 : 0.68, isGargPreview ? 0.36 : 0.68);
    if (v.contentType === 'plant') {
      drawCuteDefender(ctx, { type: v.contentId, hp: 100, maxHp: 100, id: v.r * 9 + v.c }, 0, 5, animT, { alpha: 0.95, preview: true });
    } else {
      drawCuteShambler(ctx, { type: v.contentId, hp: 200, maxHp: 200, chillT: 0, hitFlash: 0, wobble: animT * 2 }, 0, 5, animT);
    }
    ctx.restore();
  } else if (isBoss) {
    // Bold ominous Boss Skull & Warning Label!
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -1, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-5, 4, 10, 5);
    ctx.fillStyle = '#4c0519';
    ctx.beginPath();
    ctx.arc(-3.2, -1.5, 2.3, 0, Math.PI * 2);
    ctx.arc(3.2, -1.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = '900 8.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BOSS!', 0, 17);
  } else {
    // Painted sparkling crest or question mark
    ctx.fillStyle = isGreen ? '#f0fdf4' : '#fffbeb';
    ctx.font = '900 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isGreen ? '✿' : '?', 0, 5);
  }

  ctx.restore();
}

function drawGiantUglyGargantuar(ctx, z, x, y, animT) {
  const chilled = z.chillT > 0;
  const hit = z.hitFlash > 0.18;
  const step = Math.sin(z.wobble || animT * 3.8);
  const roaring = (z.roarT || 0) > 0;
  const smashing = (z.smashT || 0) > 0;
  const smashSwing = smashing ? Math.sin(Math.min(1, z.smashT * 2.5) * Math.PI) : 0;

  ctx.save();
  // Comically towering ~1.95x monster anchored cleanly to lane floor!
  ctx.translate(x, y - 16 + Math.abs(step) * -5);

  // Pulsing crimson Boss Danger Ring & massive ground shadow
  ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 42, 46, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.58)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = 'rgba(8, 12, 10, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, 42, 36, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(step * 0.065 + (roaring ? Math.sin(animT * 35) * 0.04 : 0));

  const skinTop = hit ? '#ffffff' : chilled ? '#93c5fd' : '#a3b848';
  const skinMid = hit ? '#fef08a' : chilled ? '#3b82f6' : '#5f7a24';
  const skinDark = hit ? '#fde047' : chilled ? '#1d4ed8' : '#334614';

  // Stubby thick stomping legs + torn dirty socks!
  ctx.fillStyle = skinDark;
  ctx.strokeStyle = '#182208';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-22, 20 + step * 5, 16, 22, 6);
  ctx.roundRect(7, 20 - step * 5, 16, 22, 6);
  ctx.fill();
  ctx.stroke();
  // Oversized ugly clownish stomping boots!
  ctx.fillStyle = '#3f2318';
  ctx.beginPath();
  ctx.ellipse(-16, 41 + step * 5, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.ellipse(14, 41 - step * 5, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Piggyback Mini-Imp riding on his giant hunched back until 50% HP!
  if (!z.impThrown) {
    ctx.save();
    ctx.translate(22, -26 + Math.sin(animT * 9) * 2.5);
    ctx.fillStyle = '#a3e635';
    ctx.strokeStyle = '#1a2e05';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -6, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-3, -7, 2.7, 0, Math.PI * 2);
    ctx.arc(2.8, -6.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-3.5, -7, 1.1, 0, Math.PI * 2);
    ctx.arc(2.5, -6.5, 1, 0, Math.PI * 2);
    ctx.fill();
    // Little waving Imp arms
    ctx.strokeStyle = '#84cc16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 1); ctx.lineTo(-12, -8 + Math.sin(animT * 14) * 4);
    ctx.moveTo(6, 1); ctx.lineTo(13, -7 - Math.sin(animT * 14) * 4);
    ctx.stroke();
    ctx.restore();
  }

  // Enormous hunched lumpy pear-shaped torso & giant beer-belly!
  const bodyG = ctx.createRadialGradient(-10, -8, 6, 0, 2, 42);
  bodyG.addColorStop(0, skinTop);
  bodyG.addColorStop(0.62, skinMid);
  bodyG.addColorStop(1, skinDark);
  ctx.fillStyle = bodyG;
  ctx.strokeStyle = '#1a250a';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-26, -24);
  ctx.bezierCurveTo(-40, -6, -38, 22, -22, 28);
  ctx.lineTo(24, 28);
  ctx.bezierCurveTo(40, 20, 38, -14, 20, -28);
  ctx.bezierCurveTo(6, -34, -14, -32, -26, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gross purple-brown warts & bruised belly blotches (comically ugly!)
  ctx.fillStyle = chilled ? 'rgba(147,197,253,0.45)' : 'rgba(112, 26, 117, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-18, -6, 6, 4.5, 0.3, 0, Math.PI * 2);
  ctx.ellipse(15, 2, 7.5, 5, -0.25, 0, Math.PI * 2);
  ctx.ellipse(-6, 7, 4.5, 3.2, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Comically tight ripped pink polka-dot suspender shorts!
  ctx.fillStyle = '#be185d';
  ctx.strokeStyle = '#500724';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-29, 10, 58, 19, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbcfe8';
  [[-18, 17], [-4, 22], [11, 16], [21, 22]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });
  // Strained suspenders + giant gold belly button
  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, 11); ctx.lineTo(-19, -20);
  ctx.moveTo(15, 11); ctx.lineTo(14, -22);
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-16, 12, 3.2, 0, Math.PI * 2);
  ctx.arc(15, 12, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Front hulking claw-arm reaching out menacingly!
  ctx.strokeStyle = skinMid;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -6);
  ctx.lineTo(-42, 4 + step * 5);
  ctx.stroke();
  ctx.strokeStyle = '#1a250a';
  ctx.lineWidth = 2;
  ctx.stroke();

  // GIANT BENT TELEPHONE POLE / RUSTED STOP SIGN WEAPON (swings on smash!)
  ctx.save();
  ctx.translate(22, -8);
  ctx.rotate(-0.55 - smashSwing * 1.45 + step * 0.1);
  // Thick splintered wooden pole
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#291509';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-6, -68, 13, 76, 4);
  ctx.fill();
  ctx.stroke();
  // Bent red octagon STOP sign bolted onto top of pole!
  ctx.translate(1, -64);
  ctx.rotate(0.22);
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const ang = (k * Math.PI) / 4 + Math.PI / 8;
    const rx = Math.cos(ang) * 16;
    const ry = Math.sin(ang) * 16;
    if (k === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 8px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BONK', 0, 0);
  ctx.restore();

  // HILARIOUSLY UGLY OVERSIZED LUMPY BOSS HEAD!
  ctx.save();
  ctx.translate(-8, -36);
  const headG = ctx.createRadialGradient(-6, -8, 4, 0, 0, 27);
  headG.addColorStop(0, skinTop);
  headG.addColorStop(0.65, skinMid);
  headG.addColorStop(1, skinDark);
  ctx.fillStyle = headG;
  ctx.strokeStyle = '#141e07';
  ctx.lineWidth = 2.8;
  // Asymmetric bumpy Frankenstein-ogre skull!
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.bezierCurveTo(-27, -20, -14, -29, 0, -25);
  ctx.bezierCurveTo(16, -31, 27, -18, 22, -2);
  ctx.bezierCurveTo(26, 12, 16, 22, 0, 21);
  ctx.bezierCurveTo(-18, 23, -27, 11, -22, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Giant ugly wart bumps & forehead stitches
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.arc(14, -14, 4.5, 0, Math.PI * 2);
  ctx.arc(-16, 8, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, -20); ctx.lineTo(16, -15);
  ctx.moveTo(7, -21); ctx.lineTo(6, -17);
  ctx.moveTo(12, -19); ctx.lineTo(11, -15);
  ctx.stroke();

  // Frizzy unruly hair tufts
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-12, -25); ctx.lineTo(-18, -34);
  ctx.moveTo(-8, -26); ctx.lineTo(-9, -35);
  ctx.moveTo(14, -24); ctx.lineTo(22, -31);
  ctx.stroke();

  // Tiny ridiculously small crooked Gold Boss Crown on his huge lumpy head!
  ctx.save();
  ctx.translate(2, -26);
  ctx.rotate(0.24);
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, 0); ctx.lineTo(-7, -9); ctx.lineTo(-2, -4);
  ctx.lineTo(0, -11); ctx.lineTo(3, -4); ctx.lineTo(8, -9); ctx.lineTo(8, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // MASSIVE MISMATCHED BLOODSHOT GOOGLY EYES!
  // Giant bulging left eye
  ctx.fillStyle = '#fef9c3';
  ctx.strokeStyle = '#1a250a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-10, -5, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Bloodshot squiggles
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-17, -7); ctx.lineTo(-13, -5);
  ctx.moveTo(-15, 0); ctx.lineTo(-12, -2);
  ctx.stroke();
  // Tiny frantic googly pupil
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(-11.5 + Math.sin(animT * 8) * 1.5, -5.5, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Tiny squinty crooked right eye
  ctx.fillStyle = '#fef9c3';
  ctx.strokeStyle = '#1a250a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(8, -6, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(6.5, -5.2, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Heavy angry crooked unibrow!
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-19, -14);
  ctx.quadraticCurveTo(-2, -9, 15, -15);
  ctx.stroke();

  // Gross bulbous warty purple-tinted nose!
  ctx.fillStyle = '#86198f';
  ctx.strokeStyle = '#1a250a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-2, 2, 6.5, 4.8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3b0764';
  ctx.beginPath();
  ctx.arc(-4.5, 3, 1.5, 0, Math.PI * 2);
  ctx.arc(0.5, 2.6, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Giant roaring crooked snaggletooth underbite mouth + hanging green drool!
  const mouthOpen = roaring || smashing ? 10 : 6.2 + Math.abs(Math.sin(animT * 5)) * 2.5;
  ctx.fillStyle = '#450a0a';
  ctx.strokeStyle = '#141e07';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-2, 12, 14, mouthOpen, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Goofy flopping pink tongue
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.ellipse(2, 14 + mouthOpen * 0.35, 6.5, 3.6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Crooked yellow snaggleteeth!
  ctx.fillStyle = '#fef08a';
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 1;
  [[-11, 13, -3], [-4, 15, 2], [6, 14, -4]].forEach(([tx, ty, tilt]) => {
    ctx.beginPath();
    ctx.moveTo(tx - 2.6, ty + 3);
    ctx.lineTo(tx + tilt * 0.4, ty - 5);
    ctx.lineTo(tx + 2.6, ty + 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  // Swinging glossy drool drop!
  const droolLen = 8 + Math.sin(animT * 6) * 3;
  ctx.fillStyle = 'rgba(163, 230, 53, 0.85)';
  ctx.beginPath();
  ctx.moveTo(-10, 16);
  ctx.quadraticCurveTo(-13, 16 + droolLen, -10, 19 + droolLen);
  ctx.quadraticCurveTo(-7, 16 + droolLen, -8, 16);
  ctx.fill();

  // Loud comic roar shockwave lines when roaring!
  if (roaring) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    for (let w = 0; w < 3; w++) {
      ctx.beginPath();
      ctx.arc(-18, 10, 16 + w * 9, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Chilled frost crystals around Boss
  if (chilled) {
    ctx.fillStyle = '#e0f2fe';
    for (let f = 0; f < 3; f++) {
      const ang = animT * 4.5 + (f * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 34, -10 + Math.sin(ang) * 20, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCuteShambler(ctx, z, x, y, animT) {
  if (z.type === 'garg') {
    drawGiantUglyGargantuar(ctx, z, x, y, animT);
    return;
  }
  const isImp = z.type === 'imp';
  const isJack = z.type === 'jackbox';
  const chilled = z.chillT > 0;
  const fuseUrgent = isJack && (z.fuseT ?? 9) <= 1.85;
  const step = Math.sin(z.wobble || animT * (isImp ? 11 : isJack ? 9 : 5));
  const scale = isImp ? 0.68 : 1.0;

  ctx.save();
  const jitterX = fuseUrgent ? Math.sin(animT * 52) * 3.5 : 0;
  ctx.translate(x + jitterX, y + (isImp ? 8 : 0) + Math.abs(step) * (isImp ? -5 : -3));
  ctx.scale(scale, scale);

  // Pulsing red 3x3 danger halo when Jack-in-the-Box is about to EXPLODE!!
  if (isJack) {
    const pulse = fuseUrgent ? 0.35 + Math.abs(Math.sin(animT * 18)) * 0.42 : 0.14;
    ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
    ctx.beginPath();
    ctx.arc(0, 4, fuseUrgent ? 34 : 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(8, 18, 12, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(step * (isImp ? 0.16 : isJack ? 0.12 : 0.08));

  // Cute velvet coat body (or Classic White Straitjacket with Buckle Straps for Jack-in-the-Box Zombie!)
  ctx.fillStyle = z.hitFlash > 0.2 ? '#ffffff' : chilled ? '#3b82f6' : isJack ? (fuseUrgent && Math.floor(animT * 14) % 2 === 0 ? '#fda4af' : '#f1f5f9') : isImp ? '#ec4899' : '#581c87';
  ctx.strokeStyle = '#1e1b4b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-12, 2, 24, 22, 8);
  ctx.fill();
  ctx.stroke();

  if (isJack) {
    // Straitjacket buckles & wild crimson Jack-in-the-Box crank!
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-11, 9); ctx.lineTo(11, 9); ctx.moveTo(-11, 16); ctx.lineTo(11, 16); ctx.stroke();
    // Glowing Jack-in-the-Box held in front!
    const bx = -19;
    const by = 4 + Math.sin(animT * 12) * 1.5;
    ctx.fillStyle = fuseUrgent ? '#ef4444' : '#dc2626';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx - 9, by - 9, 18, 18, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(fuseUrgent ? '💣' : '★', bx, by + 0.5);
    // Floating eerie music notes ("Pop goes the weasel!")
    ctx.fillStyle = fuseUrgent ? '#fde047' : '#fda4af';
    ctx.font = '900 11px sans-serif';
    ctx.fillText('♪', bx - 10, by - 14 - Math.abs(Math.sin(animT * 7)) * 7);
    ctx.fillText('♫', bx + 8, by - 17 - Math.abs(Math.cos(animT * 7)) * 7);
  } else {
    // Crooked crimson bowtie!
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(0, 9);
    ctx.lineTo(6, 6);
    ctx.lineTo(6, 12);
    ctx.lineTo(0, 9);
    ctx.lineTo(-6, 12);
    ctx.closePath();
    ctx.fill();
  }

  // Outstretched goofy shambling arm pointing left!
  ctx.strokeStyle = chilled ? '#93c5fd' : '#a3e635';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, 8);
  ctx.lineTo(-22, 6 + step * 3);
  ctx.stroke();

  // Expressive Cartoon Head
  const hg = ctx.createRadialGradient(-4, -14, 2, 0, -10, 16);
  if (z.hitFlash > 0.2) {
    hg.addColorStop(0, '#ffffff');
    hg.addColorStop(1, '#fef08a');
  } else if (chilled) {
    hg.addColorStop(0, '#dbeafe');
    hg.addColorStop(1, '#60a5fa');
  } else {
    hg.addColorStop(0, '#d9f99d');
    hg.addColorStop(1, '#65a30d');
  }
  ctx.fillStyle = hg;
  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -10, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Silly goofy mismatched eyes (classic PvZ charm!)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-5.5, -12, 4.5, 0, Math.PI * 2);
  ctx.arc(4.5, -11.5, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.arc(-6.3, -12, 1.8, 0, Math.PI * 2);
  ctx.arc(3.8, -11.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Silly goofy grin
  ctx.strokeStyle = '#1a2e05';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-1, -5, 4.5, 0.1 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Iconic Hats (visibly disappear when armor breaks at <50% HP!)
  const hpRatio = z.hp / Math.max(1, z.maxHp);
  if (z.type === 'cone' && hpRatio > 0.45) {
    ctx.save();
    ctx.translate(2, -23);
    ctx.rotate(0.18);
    ctx.fillStyle = '#fb923c';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(13, 4);
    ctx.lineTo(-13, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -5, 12, 3.5);
    ctx.restore();
  } else if (z.type === 'bucket' && hpRatio > 0.42) {
    ctx.save();
    ctx.translate(1, -24);
    ctx.rotate(-0.12);
    const bkg = ctx.createLinearGradient(-12, 0, 12, 0);
    bkg.addColorStop(0, '#94a3b8');
    bkg.addColorStop(0.45, '#f8fafc');
    bkg.addColorStop(1, '#475569');
    ctx.fillStyle = bkg;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-13, -8, 26, 17, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Orbiting frost sparkle when chilled!
  if (chilled) {
    ctx.fillStyle = '#e0f2fe';
    const fx = Math.cos(animT * 5) * 18;
    const fy = -8 + Math.sin(animT * 5) * 10;
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawCuteSunOrb(ctx, s, animT) {
  ctx.save();
  ctx.translate(s.x, s.y + Math.sin(animT * 4.5 + s.id) * 4);
  ctx.fillStyle = 'rgba(253, 224, 71, 0.24)';
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();

  // Spinning 10-ray golden sunburst!
  ctx.save();
  ctx.rotate(animT * 1.4 + s.id);
  ctx.fillStyle = '#facc15';
  for (let i = 0; i < 10; i++) {
    ctx.rotate((Math.PI * 2) / 10);
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(0, -23);
    ctx.lineTo(4, -14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Warm glowing sun core
  const sg = ctx.createRadialGradient(-4, -4, 3, 0, 0, 15);
  sg.addColorStop(0, '#fefce8');
  sg.addColorStop(0.55, '#fde047');
  sg.addColorStop(1, '#eab308');
  ctx.fillStyle = sg;
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawCuteFace(ctx, 0, 0.5, { blink: false, mood: 'happy', eyeSpread: 4.5, scale: 0.72 });
  ctx.restore();
}

export function drawCuteReticle(ctx, x, y, w, h, color, label, animT) {
  const pulse = Math.sin(animT * 7) * 2.2;
  const rx = x + 3 - pulse * 0.5;
  const ry = y + 3 - pulse * 0.5;
  const rw = w - 6 + pulse;
  const rh = h - 6 + pulse;
  const corner = 14;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';

  // Animated L-shaped tactical cute corner brackets!
  const corners = [
    [rx, ry, 1, 1],
    [rx + rw, ry, -1, 1],
    [rx, ry + rh, 1, -1],
    [rx + rw, ry + rh, -1, -1]
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * corner);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * corner, cy);
    ctx.stroke();
  });

  if (label) {
    ctx.fillStyle = color;
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, rx + 4, ry - 4);
  }
  ctx.restore();
}
