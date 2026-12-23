// Velvet & Spotlight — Animated HTML5 Canvas Stage & Spotlight Visualizer

export class StageCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.raf = null;
    this.t = 0;
    this.mode = 'lounge'; // 'lounge' | 'karaoke' | 'premiere'
    this.palette = ['#d94862', '#f0b85b', '#1b0d1e'];
    this.energy = 0.65;
    this.paused = false;
    this.lastDrawTs = 0;
    this.cachedW = 0;
    this.cachedH = 0;
    this.cachedBgGrad = null;
    this._modalRoot = null;
    this.particles = Array.from({ length: 32 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.0005,
      vy: -0.0004 - Math.random() * 0.0008,
      alpha: 0.2 + Math.random() * 0.6
    }));
    this._onResize = () => this.syncSize();
    window.addEventListener('resize', this._onResize, { passive: true });
    this.syncSize();
  }

  syncSize() {
    if (!this.canvas) return;
    // Cap DPR at 1.5 on background canvas to keep Xbox/TV GPU memory lean
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round((this.canvas.clientWidth || window.innerWidth || 1280) * dpr));
    const h = Math.max(1, Math.round((this.canvas.clientHeight || window.innerHeight || 720) * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.cachedW = w;
      this.cachedH = h;
      const bgGrad = this.ctx.createRadialGradient(w * 0.5, h * 0.35, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
      bgGrad.addColorStop(0, 'rgba(18, 9, 22, 0.12)');
      bgGrad.addColorStop(1, 'rgba(10, 5, 14, 0.72)');
      this.cachedBgGrad = bgGrad;
    }
  }

  setConfig({ mode, palette, energy }) {
    if (mode) this.mode = mode;
    if (palette) this.palette = palette;
    if (typeof energy === 'number') this.energy = Math.max(0.2, Math.min(1, energy));
  }

  setPaused(flag) {
    this.paused = Boolean(flag);
  }

  start() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this._modalRoot = document.getElementById('modal-root');
    const loop = (ts = 0) => {
      this.raf = requestAnimationFrame(loop);
      // Zero background GPU/GC churn when tab is hidden OR any fullscreen modal/minigame is open!
      if (this.paused || document.hidden) return;
      if (this._modalRoot && !this._modalRoot.classList.contains('hidden')) return;
      // Smooth 30fps cap for slow ambient spotlights (cuts Xbox idle GPU/GC load in half!)
      if (ts - this.lastDrawTs < 32) return;
      this.lastDrawTs = ts;
      this.t += 0.032 * (0.7 + this.energy * 0.8);
      this.draw();
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
  }

  draw() {
    const { canvas, ctx } = this;
    if (!this.cachedW || !this.cachedH) this.syncSize();
    const w = this.cachedW || canvas.width;
    const h = this.cachedH || canvas.height;
    if (!w || !h) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const [c1, c2] = this.palette;

    ctx.clearRect(0, 0, w, h);

    // Cached atmospheric vignette overlay (zero per-frame radial gradient allocation!)
    if (this.cachedBgGrad) {
      ctx.fillStyle = this.cachedBgGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // Sweeping volumetric spotlights
    const beamCount = this.mode === 'premiere' ? 4 : 3;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < beamCount; i++) {
      const originX = (w / (beamCount + 1)) * (i + 1);
      const sway = Math.sin(this.t * (0.8 + i * 0.27) + i * 1.9) * (w * 0.22);
      const targetX = originX + sway;
      const spread = w * (0.11 + this.energy * 0.05);

      const grad = ctx.createLinearGradient(originX, 0, targetX, h);
      const col = i % 2 === 0 ? c1 : c2;
      grad.addColorStop(0, `${col}66`);
      grad.addColorStop(0.65, `${col}22`);
      grad.addColorStop(1, `${col}00`);

      ctx.beginPath();
      ctx.moveTo(originX - 10 * dpr, 0);
      ctx.lineTo(originX + 10 * dpr, 0);
      ctx.lineTo(targetX + spread, h);
      ctx.lineTo(targetX - spread, h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.restore();

    // Music equalizer & velvet ribbon waves at stage floor
    if (this.mode === 'karaoke' || this.mode === 'premiere') {
      const bars = this.mode === 'premiere' ? 36 : 24;
      const barW = (w * 0.72) / bars;
      const startX = w * 0.14;
      ctx.save();
      for (let i = 0; i < bars; i++) {
        const wave = Math.abs(Math.sin(this.t * 2.6 + i * 0.45) * Math.cos(this.t * 1.3 - i * 0.2));
        const barH = (12 + wave * 68 * this.energy) * dpr;
        const x = startX + i * barW;
        const y = h - barH - 14 * dpr;
        const g = ctx.createLinearGradient(x, y, x, h);
        g.addColorStop(0, c2);
        g.addColorStop(1, `${c1}44`);
        ctx.fillStyle = g;
        ctx.fillRect(x + 2 * dpr, y, Math.max(2 * dpr, barW - 4 * dpr), barH);
      }
      ctx.restore();
    }

    // Glowing footlights & velvet particles
    ctx.save();
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy * (0.8 + this.energy);
      if (p.y < -0.05) {
        p.y = 1.05;
        p.x = Math.random();
      }
      if (p.x < 0) p.x = 1;
      if (p.x > 1) p.x = 0;

      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r * dpr, 0, Math.PI * 2);
      ctx.fillStyle = p.r > 2.4 ? `${c2}${Math.round(p.alpha * 255).toString(16).padStart(2, '0')}` : `rgba(255,235,215,${p.alpha * 0.65})`;
      ctx.fill();
    }
    ctx.restore();
  }
}
