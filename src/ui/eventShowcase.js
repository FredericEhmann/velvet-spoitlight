// Velvet & Spotlight — Cinematic Choice-Driven & Cast-Driven Live Event Showcase Animator

let activeShowcaseCleanup = null;

export function cleanupEventShowcase() {
  if (typeof activeShowcaseCleanup === 'function') {
    try { activeShowcaseCleanup(); } catch {}
    activeShowcaseCleanup = null;
  }
}

export function mountEventShowcaseCanvas(canvas, config) {
  cleanupEventShowcase();
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const {
    themeStyle = 'cabaret', // 'cabaret' | 'gala' | 'masquerade'
    budgetTier = 1,         // 0 | 1 | 2
    outcomeType = 'triumph',// 'triumph' | 'glamour' | 'stumble'
    hasCoStar = false,
    accentA = '#e04265',
    accentB = '#f0b85b',
    energy = 0.85
  } = config;

  const w = canvas.width;
  const h = canvas.height;
  let t = 0;
  let raf = null;

  const particleCount = budgetTier === 2 ? 78 : budgetTier === 1 ? 52 : 30;
  const particles = Array.from({ length: particleCount }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: themeStyle === 'gala' ? 1.5 + Math.random() * 4.2 : 1.4 + Math.random() * 3.4,
    vy: themeStyle === 'gala' ? -(22 + Math.random() * 46) : -(10 + Math.random() * 26),
    vx: (Math.random() - 0.5) * 18,
    phase: Math.random() * Math.PI * 2,
    gold: i % 2 === 0
  }));

  const flashes = [];
  let lastTs = performance.now();

  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    t += dt;

    ctx.clearRect(0, 0, w, h);

    // Rich nocturnal stage atmosphere gradient
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.5, w * 0.68);
    if (themeStyle === 'masquerade') {
      bg.addColorStop(0, 'rgba(92, 22, 92, 0.42)');
      bg.addColorStop(0.55, 'rgba(32, 10, 44, 0.72)');
      bg.addColorStop(1, 'rgba(10, 4, 15, 0.92)');
    } else if (themeStyle === 'gala') {
      bg.addColorStop(0, 'rgba(120, 68, 22, 0.36)');
      bg.addColorStop(0.55, 'rgba(38, 14, 28, 0.72)');
      bg.addColorStop(1, 'rgba(10, 4, 14, 0.92)');
    } else {
      bg.addColorStop(0, 'rgba(130, 22, 52, 0.44)');
      bg.addColorStop(0.55, 'rgba(38, 10, 24, 0.75)');
      bg.addColorStop(1, 'rgba(10, 4, 14, 0.92)');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Flicker multiplier if crisis stumbled briefly early on
    const flicker =
      outcomeType === 'stumble' && t < 3.6
        ? 0.48 + 0.52 * Math.abs(Math.sin(t * 17) * Math.cos(t * 7))
        : 1.0;

    // Sweeping Volumetric Spotlights (count & richness scale with Budget Tier!)
    const beamCount = budgetTier === 2 ? 4 : budgetTier === 1 ? 3 : 2;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < beamCount; i++) {
      const originX = (w / (beamCount + 1)) * (i + 1);
      const sway = Math.sin(t * (0.9 + i * 0.31) + i * 1.7) * (w * 0.2);
      const targetX = originX + sway;
      const spread = 85 + budgetTier * 24;
      const col = i % 2 === 0 ? accentA : accentB;

      const grad = ctx.createLinearGradient(originX, 0, targetX, h);
      grad.addColorStop(0, `${col}${Math.round(135 * flicker).toString(16).padStart(2, '0')}`);
      grad.addColorStop(0.65, `${col}${Math.round(52 * flicker).toString(16).padStart(2, '0')}`);
      grad.addColorStop(1, `${col}00`);

      ctx.beginPath();
      ctx.moveTo(originX - 12, 0);
      ctx.lineTo(originX + 12, 0);
      ctx.lineTo(targetX + spread, h);
      ctx.lineTo(targetX - spread, h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Sensual flowing velvet silk ribbons across lower stage
    for (let r = 0; r < (budgetTier === 2 ? 3 : 2); r++) {
      ctx.beginPath();
      const baseY = h * (0.64 + r * 0.11);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= w; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.011 + t * (1.7 + r * 0.4) + r) * (14 + energy * 12) +
          Math.cos(x * 0.006 - t * 1.2) * 8;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = r % 2 === 0 ? `${accentA}77` : `${accentB}66`;
      ctx.lineWidth = 2.5 + r * 1.2;
      ctx.stroke();
    }

    // Electric Chemistry Pulse Arc between Headliner & Co-Star when 2 cast members perform!
    if (hasCoStar) {
      const lx = w * 0.33;
      const rx = w * 0.67;
      const cy = h * 0.48;
      const pulse = 0.55 + 0.45 * Math.sin(t * 3.6);

      ctx.beginPath();
      ctx.moveTo(lx, cy);
      ctx.quadraticCurveTo(w * 0.5, cy - 38 * pulse, rx, cy);
      ctx.strokeStyle = `rgba(255, 196, 130, ${0.42 + pulse * 0.42})`;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(lx, cy + 8);
      ctx.quadraticCurveTo(w * 0.5, cy + 44 * pulse, rx, cy + 8);
      ctx.strokeStyle = `${accentA}${Math.round((0.35 + pulse * 0.45) * 255).toString(16).padStart(2, '0')}`;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Red-carpet Press Camera Flashes for Gala theme
    if (themeStyle === 'gala' && Math.random() < (budgetTier === 2 ? 0.14 : 0.07)) {
      flashes.push({
        x: 60 + Math.random() * (w - 120),
        y: 30 + Math.random() * (h - 80),
        a: 0.95,
        r: 18 + Math.random() * 32
      });
    }
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      const fg = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, f.r);
      fg.addColorStop(0, `rgba(255,250,235,${f.a})`);
      fg.addColorStop(1, 'rgba(255,220,160,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      f.a *= 0.84;
      if (f.a < 0.03) flashes.splice(i, 1);
    }

    // Glowing Footlight Embers / Champagne Bubbles / Velvet Dust
    for (const p of particles) {
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(t * 2 + p.phase) * 14) * dt;
      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      if (themeStyle === 'gala' && p.gold) {
        ctx.strokeStyle = 'rgba(255, 224, 150, 0.72)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        ctx.fillStyle = p.gold ? 'rgba(255, 217, 150, 0.72)' : `${accentA}aa`;
        ctx.fill();
      }
    }

    // Warm golden stage floor footlight glow
    const floorGlow = ctx.createLinearGradient(0, h - 54, 0, h);
    floorGlow.addColorStop(0, 'rgba(240, 184, 91, 0)');
    floorGlow.addColorStop(1, `rgba(240, 184, 91, ${0.32 * flicker})`);
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, h - 54, w, 54);

    ctx.restore();
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeShowcaseCleanup = () => {
    if (raf) cancelAnimationFrame(raf);
  };
}
