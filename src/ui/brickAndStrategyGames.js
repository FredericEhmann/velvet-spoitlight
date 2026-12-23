// Velvet & Spotlight — 🧱🔥🛡️👑 2P BRICK BREAKER + 2v2 ELEMENT TD + 2v2 LEGION TD + 2v2 CLASH ROYALE!
// Full Cross-Device (PC Mouse+KB, 1 or 2 Controllers [PS5/Xbox/Switch/HID], Phone Touch) + MMR Scaling + Voice Hype!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { bindMgQolToolbar, renderMgQolToolbarHtml, safeFrameDt } from '../engine/minigameAssists.js';
import { getUniversalMmrDifficulty, recordMatchStreakOutcome } from '../engine/teamArenaMmr.js';
import { createAllyHypeSession } from '../engine/allyHypeAnnouncer.js';
import { getActiveAiCompanion } from '../engine/partyManager.js';
import { readXboxSplitPad } from '../engine/xboxSplitscreen.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

let activeCleanup = null;
export function cleanupBrickAndStrategyGames() {
  if (typeof activeCleanup === 'function') {
    const fn = activeCleanup;
    activeCleanup = null;
    try { fn(); } catch {}
  }
}

function getFinishCb(opts) {
  return typeof opts?.onComplete === 'function' ? opts.onComplete : (typeof opts?.onFinish === 'function' ? opts.onFinish : () => {});
}

// =========================================================================
// 1. 🧱⚡ 2-PLAYER BRICK BREAKER (CO-OP DUAL-PADDLE NEON ARKANOID!)
// =========================================================================
export function mountBrickBreaker2p(container, opts = {}) {
  cleanupBrickAndStrategyGames();
  const finishCb = getFinishCb(opts);
  const p1Name = opts.p1Name || 'Player 1';
  const p2Name = opts.p2Name || getActiveAiCompanion()?.name?.split(' ')[0] || 'Partner';
  const mmr = Number(opts.teamMmr || opts.skillCalibration?.mmr || 1000);
  const diff = getUniversalMmrDifficulty(mmr);

  const W = 960;
  const H = 560;
  let rafId = 0;
  let paused = false;
  let finished = false;
  let stageNum = 1;
  const MAX_STAGES = 4;
  let lives = 5;
  let score = 0;
  let combo = 0;
  let laserTimer = 0;
  let laserCd = 0;
  let fireTimer = 0;
  let wideTimer = 0;

  const p1 = { x: W * 0.30, y: H - 30, w: 128, h: 15, col: '#38bdf8', label: p1Name };
  const p2 = { x: W * 0.70, y: H - 30, w: 128, h: 15, col: '#f472b6', label: p2Name };
  let balls = [];
  let bricks = [];
  let powerups = [];
  let lasers = [];
  let particles = [];

  const BRICK_COLS = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#c084fc'];
  function spawnBall(x, y, ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.55) {
    const spd = 345 * clamp(diff.enemySpeedMult, 0.88, 1.32) + stageNum * 18;
    balls.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 8.5, speed: spd });
  }

  function buildStage(num) {
    bricks = [];
    powerups = [];
    lasers = [];
    const cols = 12;
    const rows = 5 + Math.min(3, num);
    const pad = 6;
    const bw = (W - 60 - (cols - 1) * pad) / cols;
    const bh = 22;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Architectural patterns per stage (Pyramid, Diamond, Fortress, Boss Core!)
        if (num === 2 && (c === 5 || c === 6) && r < 2) continue;
        if (num === 3 && ((r + c) % 4 === 0 && r > 1)) continue;
        const isBoss = num >= 2 && r === 0 && (c === 5 || c === 6);
        const isTnt = (r === 2 && (c === 2 || c === 9));
        const hp = isBoss ? 4 : (r === 0 ? 2 : 1);
        bricks.push({
          x: 30 + c * (bw + pad),
          y: 52 + r * (bh + pad),
          w: bw,
          h: bh,
          hp,
          maxHp: hp,
          isTnt,
          isBoss,
          col: isBoss ? '#fde047' : isTnt ? '#ef4444' : BRICK_COLS[r % BRICK_COLS.length]
        });
      }
    }
    balls = [];
    spawnBall(p1.x, p1.y - 18, -Math.PI * 0.42);
    spawnBall(p2.x, p2.y - 18, -Math.PI * 0.58);
  }

  const ally = getActiveAiCompanion();
  const hype = createAllyHypeSession({
    allyName: ally?.name || p2Name,
    allyIcon: ally?.flag || '🧱',
    allyCharId: ally?.id || null,
    isAiAlly: true,
    gameId: 'arcade_brick_breaker',
    announceStart: true
  });

  container.innerHTML = `
    <div class="modal-card mg-cute-stage stack" style="max-width:1040px;gap:8px;padding:12px 14px;background:linear-gradient(155deg,#180c2e,#090614);border-color:#38bdf8;">
      ${renderMgQolToolbarHtml({
        gameId: 'arcade_brick_breaker',
        title: '🧱⚡ 2-Player Velvet Brick Breaker',
        showCoopBar: false
      })}
      <div class="between mg-hud" style="gap:8px;flex-wrap:wrap;font-size:0.8rem;">
        <div class="row" style="gap:8px;flex-wrap:wrap;">
          <span class="tag tag-gold" id="bb2-stage">Stage 1/${MAX_STAGES}</span>
          <span class="tag tag-emerald" id="bb2-score">Score: 0</span>
          <span class="tag tag-crimson" id="bb2-lives">❤️❤️❤️❤️❤️</span>
          <span class="tag tag-violet" id="bb2-buff">⚡ Multi-Ball · 🔫 Laser · 🔥 Fireball</span>
        </div>
        <span class="dim" style="font-size:0.7rem;">P1: A/D · Mouse/Touch · Pad 1 | P2: ←/→ · Pad 2 (or Smart AI Ally!)</span>
      </div>
      <div style="position:relative;width:100%;aspect-ratio:960/560;max-height:66vh;border-radius:12px;overflow:hidden;border:1.5px solid rgba(56,189,248,0.5);background:#070512;">
        <canvas id="bb2-canvas" class="mg-canvas" width="${W}" height="${H}" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>
      </div>
    </div>
  `;
  applyGameOrientation('landscape', 'arcade_brick_breaker');

  const canvas = container.querySelector('#bb2-canvas');
  const ctx = canvas.getContext('2d');
  const keys = {};
  let mouseX = null;

  const onKeyDown = (e) => { keys[e.code] = true; };
  const onKeyUp = (e) => { keys[e.code] = false; };
  const onPointerMove = (e) => {
    const r = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / Math.max(1, r.width)) * W;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerMove);

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_brick_breaker',
    gameTitle: '2-Player Brick Breaker',
    onPauseToggle: () => { paused = !paused; return paused; },
    onRestart: () => { stageNum = 1; lives = 5; score = 0; combo = 0; buildStage(1); }
  });

  gamepad.clearFocus?.();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') container.querySelector('[data-xbox-menu-open], [data-mg-qol-pause]')?.click();
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );

  const stop = () => {
    finished = true;
    gamepad.setMinigameHandler(null);
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerMove);
    try { unbindQol(); } catch {}
    try { hype.destroy(); } catch {}
    releaseGameOrientation();
  };
  activeCleanup = stop;

  function burstFx(x, y, col, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 170;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col, life: 0.45 + Math.random() * 0.25 });
    }
  }

  function damageBrick(b, dmg = 1) {
    if (b.hp <= 0) return;
    b.hp -= dmg;
    if (b.hp <= 0) {
      combo += 1;
      score += (b.isBoss ? 120 : 25) + Math.min(40, combo * 2);
      burstFx(b.x + b.w * 0.5, b.y + b.h * 0.5, b.col, b.isTnt ? 22 : 9);
      audio.playSpark();
      if (b.isTnt) {
        screenPunch(container, 5);
        bricks.forEach((o) => {
          if (o.hp > 0 && Math.hypot((o.x - b.x), (o.y - b.y)) < 110) damageBrick(o, 2);
        });
      }
      if (Math.random() < 0.22) {
        const kinds = ['multi', 'wide', 'laser', 'fire', 'life'];
        const k = kinds[Math.floor(Math.random() * kinds.length)];
        powerups.push({ x: b.x + b.w * 0.5, y: b.y + b.h * 0.5, vy: 155, kind: k });
      }
    } else {
      audio.playClick();
    }
  }

  function endMatch(won) {
    if (finished) return;
    finished = true;
    recordMatchStreakOutcome('arcade_brick_breaker', won);
    if (won) { burstGoldConfetti(); screenAuraFlash('gold'); }
    const pct = clamp(Math.round(won ? 76 + lives * 5 : 24 + stageNum * 12), 20, 100);
    setTimeout(() => {
      finishCb({
        won,
        score: pct,
        pct,
        grade: gradeFromScore(pct),
        streakRecorded: true,
        mmrTaskId: 'arcade_brick_breaker',
        outcomeSummary: won
          ? `🧱 Cleared all ${MAX_STAGES} Neon Brick Stages together! Score: ${score.toLocaleString()} (${lives} ❤️ left)`
          : `🧱 Reached Stage ${stageNum}/${MAX_STAGES} with ${score.toLocaleString()} pts!`
      });
    }, 650);
  }

  buildStage(1);
  let lastTs = performance.now();

  function tick(now) {
    if (finished) return;
    rafId = requestAnimationFrame(tick);
    const dt = safeFrameDt(now, lastTs);
    lastTs = now;

    if (!paused) {
      if (wideTimer > 0) wideTimer = Math.max(0, wideTimer - dt);
      if (fireTimer > 0) fireTimer = Math.max(0, fireTimer - dt);
      if (laserTimer > 0) {
        laserTimer = Math.max(0, laserTimer - dt);
        laserCd -= dt;
        if (laserCd <= 0) {
          laserCd = 0.28;
          lasers.push({ x: p1.x - p1.w * 0.35, y: p1.y - 12 }, { x: p1.x + p1.w * 0.35, y: p1.y - 12 });
          lasers.push({ x: p2.x - p2.w * 0.35, y: p2.y - 12 }, { x: p2.x + p2.w * 0.35, y: p2.y - 12 });
        }
      }
      const targetW = wideTimer > 0 ? 178 : 128;
      p1.w += (targetW - p1.w) * Math.min(1, dt * 8);
      p2.w += (targetW - p2.w) * Math.min(1, dt * 8);

      // P1 Controls (Pad 0 Stick + D-Pad + A/D + Mouse/Touch)
      const pad0 = readXboxSplitPad(0);
      let mv1 = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
      if (pad0.connected) {
        const p0x = Math.abs(pad0.lx) > 0.12 ? pad0.lx : ((pad0.dpadRight ? 1 : 0) - (pad0.dpadLeft ? 1 : 0));
        if (Math.abs(p0x) > 0.05) mv1 = p0x;
      }
      if (Math.abs(mv1) > 0.05) {
        mouseX = null;
        p1.x += mv1 * 560 * dt;
      } else if (mouseX !== null) {
        p1.x += (mouseX - p1.x) * Math.min(1, dt * 16);
      }
      p1.x = clamp(p1.x, p1.w * 0.5 + 8, W - p1.w * 0.5 - 8);

      // P2 Controls (Pad 1 Stick + D-Pad + Arrow/IJKL + Smart AI Partner!)
      const pad1 = readXboxSplitPad(1);
      let mv2 = (keys['ArrowRight'] || keys['KeyL'] ? 1 : 0) - (keys['ArrowLeft'] || keys['KeyJ'] ? 1 : 0);
      if (pad1.connected) {
        const p1x = Math.abs(pad1.lx) > 0.12 ? pad1.lx : ((pad1.dpadRight ? 1 : 0) - (pad1.dpadLeft ? 1 : 0));
        if (Math.abs(p1x) > 0.05) mv2 = p1x;
      }
      if (Math.abs(mv2) > 0.05 || pad1.connected) {
        p2.x += mv2 * 560 * dt;
      } else {
        // Smart AI Ally tracks the lowest incoming ball on the right/free side!
        const targetBall = balls
          .filter((b) => b.vy > 0)
          .sort((a, b) => (Math.abs(a.x - p2.x) - a.y * 0.5) - (Math.abs(b.x - p2.x) - b.y * 0.5))[0] || balls[0];
        const aimX = targetBall ? targetBall.x : W * 0.68;
        p2.x += clamp(aimX - p2.x, -420 * dt, 420 * dt);
      }
      p2.x = clamp(p2.x, p2.w * 0.5 + 8, W - p2.w * 0.5 - 8);

      // Update Balls
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); }

        // Bounce off BOTH P1 & P2 Paddles!
        for (const pad of [p1, p2]) {
          if (b.vy > 0 && b.y + b.r >= pad.y - pad.h * 0.5 && b.y - b.r <= pad.y + pad.h * 0.5 && Math.abs(b.x - pad.x) <= pad.w * 0.5 + b.r) {
            const rel = clamp((b.x - pad.x) / (pad.w * 0.5), -0.92, 0.92);
            const ang = -Math.PI * 0.5 + rel * 1.12;
            b.vx = Math.cos(ang) * b.speed;
            b.vy = Math.sin(ang) * b.speed;
            b.y = pad.y - pad.h * 0.5 - b.r - 1;
            combo = 0;
            audio.playClick();
          }
        }

        // Hit Bricks
        for (const br of bricks) {
          if (br.hp <= 0) continue;
          if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
            damageBrick(br, fireTimer > 0 ? 2 : 1);
            if (fireTimer <= 0) {
              const overlapX = Math.min(b.x + b.r - br.x, br.x + br.w - (b.x - b.r));
              const overlapY = Math.min(b.y + b.r - br.y, br.y + br.h - (b.y - b.r));
              if (overlapX < overlapY) b.vx = -b.vx;
              else b.vy = -b.vy;
              break;
            }
          }
        }

        if (b.y - b.r > H + 12) {
          balls.splice(i, 1);
        }
      }

      if (balls.length === 0) {
        lives -= 1;
        combo = 0;
        screenPunch(container, 6);
        if (lives <= 0) {
          endMatch(false);
          return;
        }
        spawnBall(p1.x, p1.y - 20);
      }

      // Lasers
      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        l.y -= 560 * dt;
        let hit = false;
        for (const br of bricks) {
          if (br.hp > 0 && l.x >= br.x && l.x <= br.x + br.w && l.y >= br.y && l.y <= br.y + br.h) {
            damageBrick(br, 1);
            hit = true;
            break;
          }
        }
        if (hit || l.y < 0) lasers.splice(i, 1);
      }

      // Powerups
      for (let i = powerups.length - 1; i >= 0; i--) {
        const pu = powerups[i];
        pu.y += pu.vy * dt;
        const caught = [p1, p2].some((pd) => Math.abs(pu.x - pd.x) <= pd.w * 0.5 + 14 && Math.abs(pu.y - pd.y) <= 20);
        if (caught) {
          audio.playSuccess();
          if (pu.kind === 'multi') {
            const ref = balls[0] || { x: p1.x, y: p1.y - 20 };
            spawnBall(ref.x, ref.y, -Math.PI * 0.35);
            spawnBall(ref.x, ref.y, -Math.PI * 0.65);
          } else if (pu.kind === 'wide') wideTimer = 11;
          else if (pu.kind === 'laser') laserTimer = 8;
          else if (pu.kind === 'fire') fireTimer = 7;
          else if (pu.kind === 'life') lives = Math.min(7, lives + 1);
          powerups.splice(i, 1);
        } else if (pu.y > H + 20) {
          powerups.splice(i, 1);
        }
      }

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      // Stage Clear?
      if (bricks.every((b) => b.hp <= 0)) {
        if (stageNum >= MAX_STAGES) {
          endMatch(true);
          return;
        }
        stageNum += 1;
        hype?.trigger('big_play', { amount: score });
        buildStage(stageNum);
      }
    }

    // Render
    ctx.fillStyle = '#080518';
    ctx.fillRect(0, 0, W, H);
    // Subtle neon grid
    ctx.strokeStyle = 'rgba(56,189,248,0.06)';
    for (let gx = 0; gx < W; gx += 48) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 0; gy < H; gy += 48) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    for (const br of bricks) {
      if (br.hp <= 0) continue;
      ctx.fillStyle = br.col;
      ctx.beginPath(); ctx.roundRect(br.x, br.y, br.w, br.h, 5); ctx.fill();
      ctx.strokeStyle = br.hp > 1 ? '#ffffff' : 'rgba(255,255,255,0.32)';
      ctx.lineWidth = br.hp > 1 ? 2 : 1;
      ctx.stroke();
      if (br.isTnt || br.isBoss) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(br.isBoss ? `👑${br.hp}` : '💥TNT', br.x + br.w * 0.5, br.y + 15);
      }
    }

    const puIcons = { multi: '⚡3X', wide: '📏WIDE', laser: '🔫LASER', fire: '🔥FIRE', life: '❤️+1' };
    for (const pu of powerups) {
      ctx.fillStyle = 'rgba(250,204,21,0.92)';
      ctx.beginPath(); ctx.roundRect(pu.x - 24, pu.y - 10, 48, 20, 8); ctx.fill();
      ctx.fillStyle = '#140822';
      ctx.font = '900 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(puIcons[pu.kind] || '⭐', pu.x, pu.y + 3.5);
    }

    ctx.fillStyle = '#fef08a';
    for (const l of lasers) ctx.fillRect(l.x - 2, l.y - 10, 4, 14);

    for (const pad of [p1, p2]) {
      ctx.fillStyle = pad.col;
      ctx.beginPath(); ctx.roundRect(pad.x - pad.w * 0.5, pad.y - pad.h * 0.5, pad.w, pad.h, 8); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#090614';
      ctx.font = '900 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pad.label.slice(0, 8), pad.x, pad.y + 3.5);
    }

    for (const b of balls) {
      ctx.fillStyle = fireTimer > 0 ? '#f97316' : '#fef08a';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    for (const pt of particles) {
      ctx.globalAlpha = clamp(pt.life * 2, 0, 1);
      ctx.fillStyle = pt.col;
      ctx.fillRect(pt.x - 2.5, pt.y - 2.5, 5, 5);
    }
    ctx.globalAlpha = 1;

    const stEl = container.querySelector('#bb2-stage');
    const scEl = container.querySelector('#bb2-score');
    const lvEl = container.querySelector('#bb2-lives');
    if (stEl) stEl.textContent = `Stage ${stageNum}/${MAX_STAGES}`;
    if (scEl) scEl.textContent = `Score: ${score.toLocaleString()}`;
    if (lvEl) lvEl.textContent = '❤️'.repeat(Math.max(0, lives));
  }
  rafId = requestAnimationFrame(tick);
}

// =========================================================================
// 2. 🔥💧🌿 2v2 ELEMENT TD (6 ELEMENTS + DUAL-ELEMENT COMBO TOWERS!)
// =========================================================================
export function mountElementTd2v2(container, opts = {}) {
  cleanupBrickAndStrategyGames();
  const finishCb = getFinishCb(opts);
  const mmr = Number(opts.teamMmr || opts.skillCalibration?.mmr || 1000);
  const diff = getUniversalMmrDifficulty(mmr);

  const W = 960;
  const H = 540;
  const ELEMENTS = [
    { id: 'fire',     name: 'Fire',     icon: '🔥', col: '#ef4444', dmg: 26, range: 135, cd: 0.72, splash: 42 },
    { id: 'water',    name: 'Water',    icon: '💧', col: '#38bdf8', dmg: 18, range: 145, cd: 0.65, slow: 0.55 },
    { id: 'nature',   name: 'Nature',   icon: '🌿', col: '#22c55e', dmg: 22, range: 150, cd: 0.60, poison: 14 },
    { id: 'earth',    name: 'Earth',    icon: '🪨', col: '#d97706', dmg: 44, range: 120, cd: 1.15, splash: 54 },
    { id: 'light',    name: 'Light',    icon: '✨', col: '#facc15', dmg: 30, range: 180, cd: 0.80, chain: 2 },
    { id: 'darkness', name: 'Darkness', icon: '🌑', col: '#a855f7', dmg: 36, range: 155, cd: 0.78, crit: 0.35 }
  ];
  const DUAL_COMBOS = [
    { id: 'wildfire',  req: ['fire', 'nature'],     name: 'Wildfire Nova',  icon: '🌋', col: '#f97316', cost: 130, dmg: 64, range: 165, cd: 0.70, splash: 68, poison: 18 },
    { id: 'frostbite', req: ['water', 'darkness'],  name: 'Frostbite Spire',icon: '❄️', col: '#7dd3fc', cost: 130, dmg: 52, range: 170, cd: 0.62, slow: 0.42, crit: 0.35 },
    { id: 'solar',     req: ['light', 'fire'],      name: 'Solar Beam',     icon: '☀️', col: '#fde047', cost: 140, dmg: 76, range: 210, cd: 0.72, chain: 3 },
    { id: 'quake',     req: ['earth', 'nature'],    name: 'Venom Quake',    icon: '🦖', col: '#84cc16', cost: 135, dmg: 70, range: 155, cd: 0.90, splash: 74, poison: 24 },
    { id: 'prism',     req: ['water', 'light'],     name: 'Ice Prism',      icon: '💎', col: '#67e8f9', cost: 135, dmg: 56, range: 190, cd: 0.58, slow: 0.5, chain: 3 },
    { id: 'oblivion',  req: ['darkness', 'earth'],  name: 'Oblivion Cannon',icon: '☄️', col: '#c084fc', cost: 150, dmg: 112, range: 175, cd: 0.95, splash: 60, crit: 0.45 }
  ];

  const PATH = [
    [40, 90], [420, 90], [420, 220], [110, 220], [110, 360], [560, 360], [560, 140], [860, 140], [860, 455], [40, 455]
  ];
  // Build pads placed cleanly around the serpentine maze!
  const PADS = [];
  for (let gx = 90; gx <= 880; gx += 72) {
    for (let gy = 55; gy <= 485; gy += 68) {
      let tooClose = false;
      for (let i = 0; i < PATH.length - 1; i++) {
        const [x1, y1] = PATH[i]; const [x2, y2] = PATH[i + 1];
        const l2 = Math.max(1, (x2 - x1) ** 2 + (y2 - y1) ** 2);
        const t = clamp(((gx - x1) * (x2 - x1) + (gy - y1) * (y2 - y1)) / l2, 0, 1);
        if (Math.hypot(gx - (x1 + t * (x2 - x1)), gy - (y1 + t * (y2 - y1))) < 36) { tooClose = true; break; }
      }
      if (!tooClose) PADS.push({ x: gx, y: gy, tower: null });
    }
  }

  let gold = 240;
  let essence = 2;
  let teamLives = 30;
  let enemyLives = 30;
  let wave = 0;
  const MAX_WAVES = 10;
  let waveTimer = 6;
  let unlockedEls = new Set(['fire', 'water']);
  let selectedBuildId = 'fire';
  let creeps = [];
  let shots = [];
  let paused = false;
  let finished = false;
  let rafId = 0;
  let cursorIdx = 0;
  let padPrev = {};

  function getBuildCatalog() {
    const out = [];
    ELEMENTS.forEach((e) => {
      if (unlockedEls.has(e.id)) out.push({ ...e, cost: 65 });
    });
    DUAL_COMBOS.forEach((c) => {
      if (c.req.every((r) => unlockedEls.has(r))) out.push(c);
    });
    return out;
  }

  function spawnWave() {
    wave += 1;
    if (wave > MAX_WAVES) return;
    if (wave % 2 === 1 && wave > 1) essence += 1;
    // Interest Gold (+10%!)
    gold += Math.round(gold * 0.10) + 45;
    const isBoss = wave % 5 === 0;
    const count = isBoss ? 3 : 10 + wave * 2;
    const elWeak = ELEMENTS[(wave - 1) % ELEMENTS.length];
    const baseHp = Math.round((85 + wave * 68 + wave * wave * 11) * diff.enemyHpMult * (isBoss ? 4.2 : 1));
    for (let i = 0; i < count; i++) {
      creeps.push({
        x: PATH[0][0] - i * 32,
        y: PATH[0][1],
        wp: 1,
        hp: baseHp,
        maxHp: baseHp,
        speed: (72 + wave * 3.5) * (isBoss ? 0.78 : 1),
        bounty: isBoss ? 55 : 11 + wave,
        slowT: 0,
        poisonT: 0,
        poisonDps: 0,
        isBoss,
        elWeak: elWeak.id,
        col: elWeak.col
      });
    }
    // AI Ally auto-places a helpful support tower every 2 waves!
    const freePad = PADS.find((p) => !p.tower);
    if (freePad && wave % 2 === 0) {
      const cat = getBuildCatalog();
      const pick = cat[cat.length - 1] || cat[0];
      if (pick) freePad.tower = { ...pick, lvl: 1, cdLeft: 0, owner: 'ally' };
    }
    audio.playSpark();
  }

  container.innerHTML = `
    <div class="modal-card mg-cute-stage stack" style="max-width:1080px;gap:8px;padding:12px 14px;background:linear-gradient(155deg,#121c2c,#070914);border-color:#22c55e;">
      ${renderMgQolToolbarHtml({ gameId: 'arcade_element_td', title: '🔥💧🌿 2v2 Element TD (6 Elements & Dual Combos)', showCoopBar: false })}
      <div class="between mg-hud" style="gap:6px;flex-wrap:wrap;font-size:0.78rem;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-gold" id="etd-gold">🪙 240g</span>
          <span class="tag tag-violet" id="etd-ess">💎 2 Essence</span>
          <span class="tag tag-emerald" id="etd-wave">Wave 0/${MAX_WAVES}</span>
          <span class="tag tag-emerald" id="etd-lives">💙 Team: 30 ❤️</span>
          <span class="tag tag-crimson" id="etd-elives">😈 Rival 2v2: 30 ❤️</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button type="button" class="btn btn-gold btn-xs" id="etd-next-wave">⚡ Send Next Wave</button>
          <button type="button" class="btn btn-primary btn-xs" id="etd-send-leak">👹 Send Boss Leak (-90g)</button>
        </div>
      </div>
      <div class="row mg-keep-bar" id="etd-el-bar" style="gap:5px;flex-wrap:wrap;align-items:center;"></div>
      <div class="row mg-keep-bar" id="etd-tower-bar" style="gap:5px;flex-wrap:wrap;align-items:center;"></div>
      <div style="position:relative;width:100%;aspect-ratio:960/540;max-height:58vh;border-radius:12px;overflow:hidden;border:1.5px solid rgba(34,197,94,0.45);background:#0a1520;">
        <canvas id="etd-canvas" class="mg-canvas" width="${W}" height="${H}" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>
      </div>
      <div class="dim mg-keep-bar" style="font-size:0.68rem;text-align:center;">
        🎮 <strong>Xbox/PS5 Controls:</strong> D-Pad/Stick Move Pad · <strong>[A]</strong> Build/Upgrade Tower · <strong>[LB/RB/X]</strong> Switch Tower · <strong>[Y]</strong> Unlock Element · <strong>[RT]</strong> Next Wave · <strong>[LT]</strong> Boss Leak (-90g)!
      </div>
    </div>
  `;
  applyGameOrientation('landscape', 'arcade_element_td');

  const canvas = container.querySelector('#etd-canvas');
  const ctx = canvas.getContext('2d');

  function renderToolbars() {
    const elBar = container.querySelector('#etd-el-bar');
    if (elBar) {
      elBar.innerHTML = `<span class="dim" style="font-size:0.68rem;">Unlock Elements (1💎):</span>` + ELEMENTS.map((e) => {
        const has = unlockedEls.has(e.id);
        return `<button type="button" class="btn ${has ? 'btn-emerald' : essence > 0 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-etd-el="${e.id}" style="padding:3px 7px;font-size:0.68rem;border-color:${e.col};">${e.icon} ${e.name}${has ? ' ✓' : ' (+1💎)'}</button>`;
      }).join('');
    }
    const twBar = container.querySelector('#etd-tower-bar');
    if (twBar) {
      const cat = getBuildCatalog();
      if (!cat.some((c) => c.id === selectedBuildId) && cat[0]) selectedBuildId = cat[0].id;
      twBar.innerHTML = `<span class="dim" style="font-size:0.68rem;">Tap Pad to Build/Upgrade:</span>` + cat.map((t) =>
        `<button type="button" class="btn ${selectedBuildId === t.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-etd-tw="${t.id}" style="padding:3px 8px;font-size:0.69rem;border-color:${t.col};">${t.icon} ${t.name} (${t.cost}g)</button>`
      ).join('');
    }
  }

  function buildOrUpgradePad(pad) {
    if (!pad) return;
    if (pad.tower) {
      const upgCost = Math.round(pad.tower.cost * (0.75 + pad.tower.lvl * 0.45));
      if (gold >= upgCost && pad.tower.lvl < 5) {
        gold -= upgCost;
        pad.tower.lvl += 1;
        pad.tower.dmg = Math.round(pad.tower.dmg * 1.48);
        pad.tower.range = Math.round(pad.tower.range + 10);
        audio.playSuccess();
      }
    } else {
      const spec = getBuildCatalog().find((t) => t.id === selectedBuildId);
      if (spec && gold >= spec.cost) {
        gold -= spec.cost;
        pad.tower = { ...spec, lvl: 1, cdLeft: 0, owner: 'p1' };
        audio.playSpark();
      }
    }
  }

  const onEtdContainerClick = (e) => {
    const eb = e.target.closest('[data-etd-el]');
    if (eb) {
      const id = eb.getAttribute('data-etd-el');
      if (!unlockedEls.has(id) && essence > 0) {
        essence -= 1;
        unlockedEls.add(id);
        audio.playSuccess();
        renderToolbars();
      }
      return;
    }
    const tb = e.target.closest('[data-etd-tw]');
    if (tb) {
      selectedBuildId = tb.getAttribute('data-etd-tw');
      audio.playClick();
      renderToolbars();
    }
  };
  container.addEventListener('click', onEtdContainerClick);
  container.querySelector('#etd-next-wave')?.addEventListener('click', () => {
    if (wave < MAX_WAVES) { waveTimer = 0.05; gold += 20; audio.playSpark(); }
  });
  container.querySelector('#etd-send-leak')?.addEventListener('click', () => {
    if (gold >= 90) {
      gold -= 90;
      enemyLives = Math.max(0, enemyLives - 4);
      audio.playSpark();
      if (enemyLives <= 0) finishElementTd(true);
    }
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (paused || finished) return;
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / Math.max(1, r.width)) * W;
    const my = ((e.clientY - r.top) / Math.max(1, r.height)) * H;
    const nearest = PADS.reduce((best, p) => (Math.hypot(p.x - mx, p.y - my) < Math.hypot(best.x - mx, best.y - my) ? p : best), PADS[0]);
    if (nearest && Math.hypot(nearest.x - mx, nearest.y - my) < 38) {
      cursorIdx = PADS.indexOf(nearest);
      buildOrUpgradePad(nearest);
    }
  });

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_element_td',
    gameTitle: '2v2 Element TD',
    onPauseToggle: () => { paused = !paused; return paused; },
    onRestart: () => mountElementTd2v2(container, opts)
  });

  function moveElementPadCursor(dir) {
    const cur = PADS[cursorIdx];
    if (!cur) return;
    let bestIdx = -1;
    let bestScore = Infinity;
    for (let i = 0; i < PADS.length; i++) {
      if (i === cursorIdx) continue;
      const dx = PADS[i].x - cur.x;
      const dy = PADS[i].y - cur.y;
      if (dir === 'RIGHT' && dx <= 10) continue;
      if (dir === 'LEFT' && dx >= -10) continue;
      if (dir === 'DOWN' && dy <= 10) continue;
      if (dir === 'UP' && dy >= -10) continue;
      const prim = dir === 'LEFT' || dir === 'RIGHT' ? Math.abs(dx) : Math.abs(dy);
      const cross = dir === 'LEFT' || dir === 'RIGHT' ? Math.abs(dy) : Math.abs(dx);
      const sc = prim + cross * 2.2;
      if (sc < bestScore) { bestScore = sc; bestIdx = i; }
    }
    if (bestIdx >= 0) cursorIdx = bestIdx;
    else if (dir === 'RIGHT' || dir === 'DOWN') cursorIdx = (cursorIdx + 1) % PADS.length;
    else cursorIdx = (cursorIdx - 1 + PADS.length) % PADS.length;
    audio.playClick();
  }

  gamepad.clearFocus?.();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      if (btn === 'PAUSE') {
        const menuBtn = container.querySelector('[data-xbox-menu-open]');
        if (menuBtn) { menuBtn.click(); return; }
        paused = !paused;
        audio.playClick();
        return;
      }
      if (paused) return;
      if (btn === 'UP' || btn === 'DOWN' || btn === 'LEFT' || btn === 'RIGHT') {
        moveElementPadCursor(btn);
      } else if (btn === 'A') {
        buildOrUpgradePad(PADS[cursorIdx]);
      } else if (btn === 'X' || btn === 'RB' || btn === 'LB') {
        const cat = getBuildCatalog();
        const ci = cat.findIndex((c) => c.id === selectedBuildId);
        if (cat.length) {
          const step = btn === 'LB' ? -1 : 1;
          selectedBuildId = cat[(ci + step + cat.length) % cat.length].id;
          renderToolbars();
          audio.playClick();
        }
      } else if (btn === 'Y' && essence > 0) {
        const locked = ELEMENTS.find((el) => !unlockedEls.has(el.id));
        if (locked) { essence -= 1; unlockedEls.add(locked.id); renderToolbars(); audio.playSuccess(); }
      } else if (btn === 'RT') {
        if (wave < MAX_WAVES) { waveTimer = 0.05; gold += 20; audio.playSpark(); }
      } else if (btn === 'LT' && gold >= 90) {
        gold -= 90;
        enemyLives = Math.max(0, enemyLives - 4);
        audio.playSpark();
        if (enemyLives <= 0) finishElementTd(true);
      }
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );

  const stop = () => {
    finished = true;
    gamepad.setMinigameHandler(null);
    if (rafId) cancelAnimationFrame(rafId);
    container.removeEventListener('click', onEtdContainerClick);
    try { unbindQol(); } catch {}
    releaseGameOrientation();
  };
  activeCleanup = stop;

  function finishElementTd(won) {
    if (finished) return;
    finished = true;
    gamepad.setMinigameHandler(null);
    recordMatchStreakOutcome('arcade_element_td', won);
    if (won) { burstGoldConfetti(); screenAuraFlash('gold'); }
    const pct = clamp(won ? 76 + Math.round(teamLives * 0.8) : 25 + wave * 5, 22, 100);
    setTimeout(() => {
      finishCb({
        won, score: pct, pct, playerScore: teamLives, opponentScore: enemyLives, grade: gradeFromScore(pct), streakRecorded: true,
        mmrTaskId: 'arcade_element_td',
        outcomeSummary: won
          ? `🔥💧🌿 Won 2v2 Element TD (${unlockedEls.size} Elements · ${teamLives} ❤️ left vs Rival ${enemyLives} ❤️)!`
          : `🔥💧🌿 Reached Wave ${wave}/${MAX_WAVES} in 2v2 Element TD!`
      });
    }, 650);
  }

  renderToolbars();
  let lastTs = performance.now();
  let rivalTick = 4;

  function tick(now) {
    if (finished) return;
    rafId = requestAnimationFrame(tick);
    const dt = safeFrameDt(now, lastTs);
    lastTs = now;

    if (!paused) {
      if (wave < MAX_WAVES) {
        waveTimer -= dt;
        if (waveTimer <= 0) {
          spawnWave();
          waveTimer = 17;
        }
      }

      // Rival 2v2 team pressure simulation
      rivalTick -= dt;
      if (rivalTick <= 0 && wave > 0) {
        rivalTick = 5.5;
        if (Math.random() < 0.36) enemyLives = Math.max(0, enemyLives - 1);
      }

      // Update Creeps
      for (let i = creeps.length - 1; i >= 0; i--) {
        const cr = creeps[i];
        if (cr.slowT > 0) cr.slowT -= dt;
        if (cr.poisonT > 0) { cr.poisonT -= dt; cr.hp -= cr.poisonDps * dt; }
        if (cr.hp <= 0) {
          gold += cr.bounty;
          creeps.splice(i, 1);
          continue;
        }
        const wp = PATH[cr.wp];
        if (!wp) {
          teamLives = Math.max(0, teamLives - (cr.isBoss ? 5 : 1));
          creeps.splice(i, 1);
          if (teamLives <= 0) { finishElementTd(false); return; }
          continue;
        }
        const dx = wp[0] - cr.x; const dy = wp[1] - cr.y;
        const d = Math.hypot(dx, dy);
        const spd = cr.speed * (cr.slowT > 0 ? 0.52 : 1);
        if (d <= spd * dt + 2) cr.wp += 1;
        else { cr.x += (dx / d) * spd * dt; cr.y += (dy / d) * spd * dt; }
      }

      // Towers fire!
      for (const pad of PADS) {
        const tw = pad.tower;
        if (!tw) continue;
        tw.cdLeft -= dt;
        if (tw.cdLeft > 0) continue;
        const tgt = creeps.find((c) => Math.hypot(c.x - pad.x, c.y - pad.y) <= tw.range);
        if (!tgt) continue;
        tw.cdLeft = tw.cd;
        const mult = (tgt.elWeak === tw.id ? 1.45 : 1.0) * (tw.crit && Math.random() < tw.crit ? 1.85 : 1.0);
        const dmg = Math.round(tw.dmg * mult);
        shots.push({ x0: pad.x, y0: pad.y, x1: tgt.x, y1: tgt.y, col: tw.col, life: 0.16 });
        if (tw.splash) {
          creeps.forEach((c) => {
            if (Math.hypot(c.x - tgt.x, c.y - tgt.y) <= tw.splash) c.hp -= dmg;
          });
        } else {
          tgt.hp -= dmg;
        }
        if (tw.slow) tgt.slowT = Math.max(tgt.slowT, 2.2);
        if (tw.poison) { tgt.poisonT = 3.5; tgt.poisonDps = Math.max(tgt.poisonDps, tw.poison); }
        if (tw.chain) {
          const extras = creeps.filter((c) => c !== tgt && Math.hypot(c.x - tgt.x, c.y - tgt.y) < 115).slice(0, tw.chain);
          extras.forEach((ex) => {
            ex.hp -= Math.round(dmg * 0.65);
            shots.push({ x0: tgt.x, y0: tgt.y, x1: ex.x, y1: ex.y, col: tw.col, life: 0.14 });
          });
        }
      }

      for (let i = shots.length - 1; i >= 0; i--) {
        shots[i].life -= dt;
        if (shots[i].life <= 0) shots.splice(i, 1);
      }

      if (enemyLives <= 0 || (wave >= MAX_WAVES && creeps.length === 0)) {
        finishElementTd(true);
        return;
      }
    }

    // Draw Element TD Arena
    ctx.fillStyle = '#0d1a26';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    PATH.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
    ctx.stroke();
    ctx.strokeStyle = 'rgba(250,204,21,0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.stroke();
    ctx.setLineDash([]);

    const selBuildSpec = getBuildCatalog().find((t) => t.id === selectedBuildId) || getBuildCatalog()[0];
    const selPad = PADS[cursorIdx];
    if (selPad) {
      const rng = selPad.tower ? selPad.tower.range : (selBuildSpec?.range || 135);
      ctx.fillStyle = 'rgba(250,204,21,0.07)';
      ctx.strokeStyle = 'rgba(250,204,21,0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(selPad.x, selPad.y, rng, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    PADS.forEach((pad, idx) => {
      const sel = idx === cursorIdx;
      ctx.fillStyle = sel ? 'rgba(250,204,21,0.20)' : pad.tower ? 'rgba(15,23,42,0.92)' : 'rgba(30,41,59,0.52)';
      ctx.strokeStyle = sel ? '#fde047' : pad.tower ? pad.tower.col : 'rgba(148,163,184,0.32)';
      ctx.lineWidth = sel ? 3.0 : 1.4;
      ctx.beginPath(); ctx.roundRect(pad.x - 20, pad.y - 20, 40, 40, 8); ctx.fill(); ctx.stroke();
      if (pad.tower) {
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pad.tower.icon, pad.x, pad.y - 2);
        ctx.font = '900 9px sans-serif'; ctx.fillStyle = '#fde047';
        ctx.fillText(sel && pad.tower.lvl < 5 ? '[A] UPG' : `L${pad.tower.lvl}`, pad.x, pad.y + 13);
      } else if (sel) {
        ctx.globalAlpha = 0.62;
        ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(selBuildSpec?.icon || '➕', pad.x, pad.y - 3);
        ctx.globalAlpha = 1;
        ctx.font = '900 8px sans-serif'; ctx.fillStyle = '#fef08a';
        ctx.fillText('[A] BUILD', pad.x, pad.y + 13);
      }
    });

    for (const cr of creeps) {
      const r = cr.isBoss ? 16 : 10;
      ctx.fillStyle = cr.col;
      ctx.beginPath(); ctx.arc(cr.x, cr.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = cr.slowT > 0 ? '#7dd3fc' : '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
      const hpP = clamp(cr.hp / Math.max(1, cr.maxHp), 0, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(cr.x - 14, cr.y - r - 8, 28, 4);
      ctx.fillStyle = '#4ade80'; ctx.fillRect(cr.x - 14, cr.y - r - 8, 28 * hpP, 4);
    }

    for (const sh of shots) {
      ctx.strokeStyle = sh.col; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sh.x0, sh.y0); ctx.lineTo(sh.x1, sh.y1); ctx.stroke();
    }

    const gEl = container.querySelector('#etd-gold');
    const eEl = container.querySelector('#etd-ess');
    const wEl = container.querySelector('#etd-wave');
    const lEl = container.querySelector('#etd-lives');
    const rlEl = container.querySelector('#etd-elives');
    if (gEl) gEl.textContent = `🪙 ${Math.floor(gold)}g`;
    if (eEl) eEl.textContent = `💎 ${essence} Essence`;
    if (wEl) wEl.textContent = `Wave ${wave}/${MAX_WAVES}${wave < MAX_WAVES ? ` (${Math.ceil(waveTimer)}s)` : ''}`;
    if (lEl) lEl.textContent = `💙 Team: ${teamLives} ❤️`;
    if (rlEl) rlEl.textContent = `😈 Rival 2v2: ${enemyLives} ❤️`;
  }
  rafId = requestAnimationFrame(tick);
}

// =========================================================================
// 3. 🛡️👹 2v2 LEGION TD (SQUAD AUTO-BATTLER + MYTHIUM MERCENARIES + KING!)
// =========================================================================
export function mountLegionTd2v2(container, opts = {}) {
  cleanupBrickAndStrategyGames();
  const finishCb = getFinishCb(opts);
  const mmr = Number(opts.teamMmr || opts.skillCalibration?.mmr || 1000);
  const diff = getUniversalMmrDifficulty(mmr);

  const W = 960;
  const H = 540;
  const FIGHTERS = [
    { id: 'paladin',  name: 'Paladin',  icon: '🛡️', cost: 65,  hp: 340, dmg: 20, range: 30, cd: 0.9,  col: '#facc15' },
    { id: 'ranger',   name: 'Ranger',   icon: '🏹', cost: 70,  hp: 160, dmg: 26, range: 155, cd: 0.65, col: '#4ade80' },
    { id: 'mage',     name: 'Archmage', icon: '🔮', cost: 95,  hp: 155, dmg: 34, range: 145, cd: 0.85, splash: 52, col: '#38bdf8' },
    { id: 'healer',   name: 'Priestess',icon: '💚', cost: 85,  hp: 190, dmg: 14, range: 135, cd: 0.9,  heal: 34, col: '#86efac' },
    { id: 'assassin', name: 'Assassin', icon: '🗡️', cost: 90,  hp: 210, dmg: 44, range: 34, cd: 0.55, col: '#c084fc' },
    { id: 'dragon',   name: 'Dragon Kt',icon: '🐉', cost: 160, hp: 540, dmg: 52, range: 60, cd: 0.82, splash: 55, col: '#f97316' }
  ];
  const MERCS = [
    { id: 'snail',  name: 'Snail',   icon: '🐌', myth: 20, inc: 6,  dmgKing: 45 },
    { id: 'brute',  name: 'Brute',   icon: '👹', myth: 60, inc: 18, dmgKing: 140 },
    { id: 'turtle', name: 'Dragon',  icon: '🐢', myth: 100,inc: 32, dmgKing: 260 }
  ];

  // Build grid on bottom half of arena (Left = P1 Lane, Right = Ally/P2 Lane!)
  const SLOTS = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      SLOTS.push({ x: 95 + col * 72, y: 295 + row * 62, unit: null, lane: 'p1' });
      SLOTS.push({ x: 565 + col * 72, y: 295 + row * 62, unit: null, lane: 'ally' });
    }
  }

  let gold = 230;
  let income = 40;
  let workers = 3;
  let mythium = 30;
  let teamKingHp = 1200;
  let teamKingMax = 1200;
  let enemyKingHp = Math.round(1200 * diff.enemyHpMult);
  let enemyKingMax = enemyKingHp;
  let wave = 0;
  let phase = 'build'; // 'build' | 'battle'
  let phaseTimer = 11;
  let selFighterId = 'paladin';
  let cursorRow = 0;
  let cursorCol = 2;
  let liveFighters = [];
  let liveCreeps = [];
  let fxLines = [];
  let paused = false;
  let finished = false;
  let rafId = 0;
  const p1Slots = SLOTS.filter((s) => s.lane === 'p1');

  function getSelectedSlot() {
    return p1Slots[cursorRow * 5 + cursorCol] || p1Slots[0];
  }

  function deployOrUpgradeSlot(slot) {
    if (!slot || paused || finished || phase !== 'build') return false;
    if (slot.unit) {
      const upgCost = Math.round(slot.unit.cost * 0.9);
      if (gold >= upgCost && slot.unit.lvl < 3) {
        gold -= upgCost;
        slot.unit.lvl += 1;
        audio.playSuccess();
        return true;
      }
      audio.playWarning();
      return false;
    }
    const spec = FIGHTERS.find((f) => f.id === selFighterId);
    if (spec && gold >= spec.cost) {
      gold -= spec.cost;
      slot.unit = { ...spec, lvl: 1 };
      audio.playSpark();
      return true;
    }
    audio.playWarning();
    return false;
  }

  function sendBestAffordableMerc() {
    const affordable = [...MERCS].reverse().find((m) => mythium >= m.myth);
    if (!affordable) { audio.playWarning(); return false; }
    mythium -= affordable.myth;
    income += affordable.inc;
    enemyKingHp = Math.max(0, enemyKingHp - affordable.dmgKing);
    audio.playSuccess();
    if (enemyKingHp <= 0) finishLegion(true);
    return true;
  }

  // Give Ally a starter squad on right lane!
  SLOTS.filter((s) => s.lane === 'ally')[1].unit = { ...FIGHTERS[0], lvl: 1 };
  SLOTS.filter((s) => s.lane === 'ally')[6].unit = { ...FIGHTERS[1], lvl: 1 };

  function startBattleWave() {
    wave += 1;
    phase = 'battle';
    gold += income + 35;
    // Ally auto-builds a unit every wave!
    const allyFree = SLOTS.find((s) => s.lane === 'ally' && !s.unit);
    if (allyFree) {
      const f = FIGHTERS[Math.min(FIGHTERS.length - 1, Math.floor(Math.random() * Math.min(FIGHTERS.length, 2 + wave)))];
      allyFree.unit = { ...f, lvl: 1 };
    }
    // Spawn all placed Fighters as LIVE moving auto-battlers!
    liveFighters = SLOTS.filter((s) => s.unit).map((s) => ({
      ...s.unit,
      x: s.x,
      y: s.y,
      curHp: s.unit.hp * (1 + (s.unit.lvl - 1) * 0.45),
      maxHp: s.unit.hp * (1 + (s.unit.lvl - 1) * 0.45),
      curDmg: Math.round(s.unit.dmg * (1 + (s.unit.lvl - 1) * 0.42)),
      cdLeft: 0
    }));
    // Spawn incoming Legion Creeps on BOTH lanes!
    liveCreeps = [];
    const perLane = 4 + wave * 2;
    const cHp = Math.round((95 + wave * 58) * diff.enemyHpMult);
    const cDmg = Math.round((12 + wave * 4.5) * diff.enemyDmgMult);
    for (let i = 0; i < perLane; i++) {
      liveCreeps.push({ x: 110 + (i % 5) * 65, y: 55 + Math.floor(i / 5) * 30, hp: cHp, maxHp: cHp, dmg: cDmg, cdLeft: 0, col: '#f43f5e' });
      liveCreeps.push({ x: 580 + (i % 5) * 65, y: 55 + Math.floor(i / 5) * 30, hp: cHp, maxHp: cHp, dmg: cDmg, cdLeft: 0, col: '#fb7185' });
    }
    audio.playSpark();
  }

  container.innerHTML = `
    <div class="modal-card mg-cute-stage stack" style="max-width:1080px;gap:8px;padding:12px 14px;background:linear-gradient(155deg,#1d142e,#080614);border-color:#facc15;">
      ${renderMgQolToolbarHtml({ gameId: 'arcade_legion_td', title: '🛡️👹 2v2 Legion TD — Auto-Battle Squads & King War', showCoopBar: false })}
      <div class="between mg-hud" style="gap:6px;flex-wrap:wrap;font-size:0.78rem;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-gold" id="ltd-gold">🪙 230g (+40/w)</span>
          <span class="tag tag-violet" id="ltd-myth">🔮 30 Mythium (${workers} Workers)</span>
          <span class="tag tag-emerald" id="ltd-king">👑 Team King: 1200</span>
          <span class="tag tag-crimson" id="ltd-eking">😈 Enemy King: ${enemyKingHp}</span>
          <span class="tag tag-gold" id="ltd-phase">🛠️ Build Phase (11s)</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-xs" id="ltd-worker-btn">⛏️ +Worker (50g)</button>
          <button type="button" class="btn btn-gold btn-xs" id="ltd-king-upg">👑 Upgrade King (60🔮)</button>
          <button type="button" class="btn btn-emerald btn-xs" id="ltd-ready-btn">⚔️ Start Wave Now!</button>
        </div>
      </div>
      <div class="between mg-keep-bar" style="gap:6px;flex-wrap:wrap;">
        <div class="row" id="ltd-fighter-bar" style="gap:5px;flex-wrap:wrap;"></div>
        <div class="row" id="ltd-merc-bar" style="gap:5px;flex-wrap:wrap;">
          ${MERCS.map((m) => `<button type="button" class="btn btn-primary btn-xs" data-ltd-merc="${m.id}" style="font-size:0.68rem;">${m.icon} Send ${m.name} (${m.myth}🔮 → +${m.inc}g/w)</button>`).join('')}
        </div>
      </div>
      <div style="position:relative;width:100%;aspect-ratio:960/540;max-height:56vh;border-radius:12px;overflow:hidden;border:1.5px solid rgba(250,204,21,0.45);background:#0c0a1c;">
        <canvas id="ltd-canvas" class="mg-canvas" width="${W}" height="${H}" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>
      </div>
      <div class="dim mg-keep-bar" style="font-size:0.68rem;text-align:center;">
        🎮 <strong>Xbox/PS5 Controls:</strong> D-Pad/Stick Move Grid · <strong>[A]</strong> Deploy/Upgrade Fighter · <strong>[LB/RB]</strong> Switch Fighter · <strong>[X]</strong> +Worker (50g) · <strong>[Y]</strong> Send Merc · <strong>[LT]</strong> Upgrade King · <strong>[RT]</strong> Start Wave!
      </div>
    </div>
  `;
  applyGameOrientation('landscape', 'arcade_legion_td');
  const canvas = container.querySelector('#ltd-canvas');
  const ctx = canvas.getContext('2d');

  function renderFighterBar() {
    const bar = container.querySelector('#ltd-fighter-bar');
    if (!bar) return;
    bar.innerHTML = FIGHTERS.map((f) =>
      `<button type="button" class="btn ${selFighterId === f.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-ltd-f="${f.id}" style="font-size:0.69rem;border-color:${f.col};">${f.icon} ${f.name} (${f.cost}g)</button>`
    ).join('');
  }

  const onLtdContainerClick = (e) => {
    const fb = e.target.closest('[data-ltd-f]');
    if (fb) { selFighterId = fb.getAttribute('data-ltd-f'); audio.playClick(); renderFighterBar(); return; }
    const mb = e.target.closest('[data-ltd-merc]');
    if (mb) {
      const m = MERCS.find((x) => x.id === mb.getAttribute('data-ltd-merc'));
      if (m && mythium >= m.myth) {
        mythium -= m.myth;
        income += m.inc;
        enemyKingHp = Math.max(0, enemyKingHp - m.dmgKing);
        audio.playSuccess();
        if (enemyKingHp <= 0) finishLegion(true);
      }
    }
  };
  container.addEventListener('click', onLtdContainerClick);
  container.querySelector('#ltd-worker-btn')?.addEventListener('click', () => {
    if (gold >= 50) { gold -= 50; workers += 1; audio.playSpark(); }
  });
  container.querySelector('#ltd-king-upg')?.addEventListener('click', () => {
    if (mythium >= 60) { mythium -= 60; teamKingMax += 240; teamKingHp = Math.min(teamKingMax, teamKingHp + 240); audio.playSuccess(); }
  });
  container.querySelector('#ltd-ready-btn')?.addEventListener('click', () => {
    if (phase === 'build') { phaseTimer = 0.05; audio.playSpark(); }
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (paused || finished || phase !== 'build') return;
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / Math.max(1, r.width)) * W;
    const my = ((e.clientY - r.top) / Math.max(1, r.height)) * H;
    const near = p1Slots.reduce((b, s) => (Math.hypot(s.x - mx, s.y - my) < Math.hypot(b.x - mx, b.y - my) ? s : b), p1Slots[0]);
    if (near && Math.hypot(near.x - mx, near.y - my) < 34) {
      const si = p1Slots.indexOf(near);
      if (si >= 0) { cursorRow = Math.floor(si / 5); cursorCol = si % 5; }
      deployOrUpgradeSlot(near);
    }
  });

  gamepad.clearFocus?.();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      if (btn === 'PAUSE') {
        const menuBtn = container.querySelector('[data-xbox-menu-open]');
        if (menuBtn) { menuBtn.click(); return; }
        paused = !paused;
        audio.playClick();
        return;
      }
      if (paused) return;
      if (btn === 'LEFT') { cursorCol = (cursorCol + 4) % 5; audio.playClick(); }
      else if (btn === 'RIGHT') { cursorCol = (cursorCol + 1) % 5; audio.playClick(); }
      else if (btn === 'UP') { cursorRow = (cursorRow + 2) % 3; audio.playClick(); }
      else if (btn === 'DOWN') { cursorRow = (cursorRow + 1) % 3; audio.playClick(); }
      else if (btn === 'A') { deployOrUpgradeSlot(getSelectedSlot()); }
      else if (btn === 'LB' || btn === 'RB') {
        const fi = FIGHTERS.findIndex((f) => f.id === selFighterId);
        const step = btn === 'LB' ? -1 : 1;
        selFighterId = FIGHTERS[(fi + step + FIGHTERS.length) % FIGHTERS.length].id;
        renderFighterBar();
        audio.playClick();
      } else if (btn === 'X') {
        if (gold >= 50) { gold -= 50; workers += 1; audio.playSpark(); }
        else audio.playWarning();
      } else if (btn === 'Y') {
        sendBestAffordableMerc();
      } else if (btn === 'LT') {
        if (mythium >= 60) { mythium -= 60; teamKingMax += 240; teamKingHp = Math.min(teamKingMax, teamKingHp + 240); audio.playSuccess(); }
        else audio.playWarning();
      } else if (btn === 'RT') {
        if (phase === 'build') { phaseTimer = 0.05; audio.playSpark(); }
      }
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_legion_td',
    gameTitle: '2v2 Legion TD',
    onPauseToggle: () => { paused = !paused; return paused; },
    onRestart: () => mountLegionTd2v2(container, opts)
  });

  const stop = () => {
    finished = true;
    gamepad.setMinigameHandler(null);
    if (rafId) cancelAnimationFrame(rafId);
    container.removeEventListener('click', onLtdContainerClick);
    try { unbindQol(); } catch {}
    releaseGameOrientation();
  };
  activeCleanup = stop;

  function finishLegion(won) {
    if (finished) return;
    finished = true;
    gamepad.setMinigameHandler(null);
    recordMatchStreakOutcome('arcade_legion_td', won);
    if (won) { burstGoldConfetti(); screenAuraFlash('gold'); }
    const pct = clamp(won ? 78 + Math.round((teamKingHp / teamKingMax) * 20) : 26 + wave * 6, 22, 100);
    setTimeout(() => {
      finishCb({
        won, score: pct, pct, playerScore: Math.ceil(teamKingHp), opponentScore: Math.ceil(enemyKingHp), grade: gradeFromScore(pct), streakRecorded: true,
        mmrTaskId: 'arcade_legion_td',
        outcomeSummary: won
          ? `🛡️👑 Smashed the Enemy King in 2v2 Legion TD on Wave ${wave} (${workers} Workers · +${income}g/w)!`
          : `🛡️ Team King fell on Wave ${wave} in 2v2 Legion TD!`
      });
    }, 650);
  }

  renderFighterBar();
  let lastTs = performance.now();

  function tick(now) {
    if (finished) return;
    rafId = requestAnimationFrame(tick);
    const dt = safeFrameDt(now, lastTs);
    lastTs = now;

    if (!paused) {
      mythium += workers * 1.45 * dt;
      if (phase === 'build') {
        phaseTimer -= dt;
        if (phaseTimer <= 0) startBattleWave();
      } else {
        // Live Auto-Battle Simulation!
        for (const f of liveFighters) {
          if (f.curHp <= 0) continue;
          f.cdLeft -= dt;
          if (f.heal) {
            const injured = liveFighters.filter((a) => a.curHp > 0 && a.curHp < a.maxHp).sort((a, b) => a.curHp - b.curHp)[0];
            if (injured && f.cdLeft <= 0) {
              f.cdLeft = f.cd;
              injured.curHp = Math.min(injured.maxHp, injured.curHp + f.heal);
              fxLines.push({ x0: f.x, y0: f.y, x1: injured.x, y1: injured.y, col: '#4ade80', life: 0.16 });
              continue;
            }
          }
          const tgt = liveCreeps.filter((c) => c.hp > 0).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0];
          if (!tgt) continue;
          const d = Math.hypot(tgt.x - f.x, tgt.y - f.y);
          if (d > f.range) {
            f.x += ((tgt.x - f.x) / d) * 86 * dt;
            f.y += ((tgt.y - f.y) / d) * 86 * dt;
          } else if (f.cdLeft <= 0) {
            f.cdLeft = f.cd;
            if (f.splash) liveCreeps.forEach((c) => { if (c.hp > 0 && Math.hypot(c.x - tgt.x, c.y - tgt.y) <= f.splash) c.hp -= f.curDmg; });
            else tgt.hp -= f.curDmg;
            fxLines.push({ x0: f.x, y0: f.y, x1: tgt.x, y1: tgt.y, col: f.col, life: 0.14 });
          }
        }
        for (const c of liveCreeps) {
          if (c.hp <= 0) continue;
          c.cdLeft -= dt;
          const tgt = liveFighters.filter((f) => f.curHp > 0).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
          if (tgt) {
            const d = Math.hypot(tgt.x - c.x, tgt.y - c.y);
            if (d > 30) { c.x += ((tgt.x - c.x) / d) * 76 * dt; c.y += ((tgt.y - c.y) / d) * 76 * dt; }
            else if (c.cdLeft <= 0) { c.cdLeft = 0.85; tgt.curHp -= c.dmg; }
          } else {
            // Leaked to Team King!
            const d = Math.hypot(W * 0.5 - c.x, (H - 36) - c.y);
            if (d > 36) { c.x += ((W * 0.5 - c.x) / d) * 90 * dt; c.y += (((H - 36) - c.y) / d) * 90 * dt; }
            else if (c.cdLeft <= 0) {
              c.cdLeft = 0.8;
              teamKingHp = Math.max(0, teamKingHp - c.dmg);
              c.hp -= 28; // King retaliates!
              if (teamKingHp <= 0) { finishLegion(false); return; }
            }
          }
        }
        for (let i = fxLines.length - 1; i >= 0; i--) { fxLines[i].life -= dt; if (fxLines[i].life <= 0) fxLines.splice(i, 1); }

        if (liveCreeps.every((c) => c.hp <= 0)) {
          // Wave Cleared! Surviving fighters chip Enemy King slightly + bonus gold!
          const surv = liveFighters.filter((f) => f.curHp > 0).length;
          enemyKingHp = Math.max(0, enemyKingHp - (55 + surv * 18));
          gold += 45;
          if (enemyKingHp <= 0 || wave >= 10) { finishLegion(true); return; }
          phase = 'build';
          phaseTimer = 11;
          audio.playSuccess();
        }
      }
    }

    // Draw Legion TD Twin Lanes
    ctx.fillStyle = '#0d0c1d';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(250,204,21,0.22)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H - 64); ctx.stroke();

    // Team King Sanctuary at Bottom Center
    ctx.fillStyle = 'rgba(56,189,248,0.22)';
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W * 0.5 - 75, H - 56, 150, 44, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`👑 TEAM KING (${Math.ceil(teamKingHp)})`, W * 0.5, H - 30);

    // Draw Build Grid Slots (with glowing Xbox/PS5 Controller Cursor on selected P1 cell!)
    const selSlot = getSelectedSlot();
    SLOTS.forEach((s) => {
      const isCur = s === selSlot;
      ctx.fillStyle = isCur ? 'rgba(250,204,21,0.22)' : s.lane === 'p1' ? 'rgba(56,189,248,0.10)' : 'rgba(244,114,182,0.08)';
      ctx.strokeStyle = isCur ? '#fde047' : s.lane === 'p1' ? 'rgba(56,189,248,0.35)' : 'rgba(244,114,182,0.28)';
      ctx.lineWidth = isCur ? 3 : 1.2;
      ctx.beginPath(); ctx.roundRect(s.x - 24, s.y - 22, 48, 44, 7); ctx.fill(); ctx.stroke();
      if (phase === 'build' && s.unit) {
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(s.unit.icon, s.x, s.y - 3);
        ctx.font = '900 9px sans-serif'; ctx.fillStyle = '#fde047';
        ctx.fillText(`T${s.unit.lvl}`, s.x, s.y + 14);
      } else if (isCur && phase === 'build' && !s.unit) {
        const spec = FIGHTERS.find((f) => f.id === selFighterId);
        ctx.globalAlpha = 0.55;
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(spec?.icon || '➕', s.x, s.y - 2);
        ctx.globalAlpha = 1;
        ctx.font = '800 8.5px sans-serif'; ctx.fillStyle = '#fef08a';
        ctx.fillText('[A] BUILD', s.x, s.y + 15);
      }
    });

    if (phase === 'battle') {
      for (const f of liveFighters) {
        if (f.curHp <= 0) continue;
        ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, 13, 0, Math.PI * 2); ctx.fill();
        ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(f.icon, f.x, f.y);
        ctx.fillStyle = '#4ade80'; ctx.fillRect(f.x - 14, f.y - 20, 28 * clamp(f.curHp / f.maxHp, 0, 1), 4);
      }
      for (const c of liveCreeps) {
        if (c.hp <= 0) continue;
        ctx.fillStyle = c.col; ctx.beginPath(); ctx.arc(c.x, c.y, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.fillRect(c.x - 12, c.y - 17, 24 * clamp(c.hp / c.maxHp, 0, 1), 3.5);
      }
      for (const l of fxLines) {
        ctx.strokeStyle = l.col; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(l.x0, l.y0); ctx.lineTo(l.x1, l.y1); ctx.stroke();
      }
    }

    const gEl = container.querySelector('#ltd-gold');
    const mEl = container.querySelector('#ltd-myth');
    const kEl = container.querySelector('#ltd-king');
    const ekEl = container.querySelector('#ltd-eking');
    const pEl = container.querySelector('#ltd-phase');
    if (gEl) gEl.textContent = `🪙 ${Math.floor(gold)}g (+${income}/w)`;
    if (mEl) mEl.textContent = `🔮 ${Math.floor(mythium)} Myth (${workers}W)`;
    if (kEl) kEl.textContent = `👑 Team King: ${Math.ceil(teamKingHp)}`;
    if (ekEl) ekEl.textContent = `😈 Enemy King: ${Math.ceil(enemyKingHp)}`;
    if (pEl) pEl.textContent = phase === 'build' ? `🛠️ Build (${Math.ceil(phaseTimer)}s)` : `⚔️ Wave ${wave} Battle!`;
  }
  rafId = requestAnimationFrame(tick);
}

// =========================================================================
// 4. 👑⚡ 2v2 CLASH ROYALE (TWIN-BRIDGE ELIXIR REAL-TIME CARD ARENA!)
// =========================================================================
export function mountClashRoyale2v2(container, opts = {}) {
  cleanupBrickAndStrategyGames();
  const finishCb = getFinishCb(opts);
  const mmr = Number(opts.teamMmr || opts.skillCalibration?.mmr || 1000);
  const diff = getUniversalMmrDifficulty(mmr);

  const W = 900;
  const H = 560;
  const CARDS = [
    { id: 'giant',     name: 'Giant',      icon: '🏋️', cost: 5, hp: 740, dmg: 44, speed: 44, range: 28, cd: 1.2,  towerOnly: true,  col: '#f59e0b' },
    { id: 'valkyrie',  name: 'Valkyrie',   icon: '🪓', cost: 4, hp: 410, dmg: 38, speed: 62, range: 32, cd: 0.95, splash: 55,       col: '#f97316' },
    { id: 'musketeer', name: 'Musketeer',  icon: '🔫', cost: 4, hp: 220, dmg: 42, speed: 62, range: 155,cd: 0.85, col: '#c084fc' },
    { id: 'hog',       name: 'Hog Rider',  icon: '🐗', cost: 4, hp: 360, dmg: 52, speed: 102,range: 28, cd: 0.95, towerOnly: true,  col: '#fb923c' },
    { id: 'pekka',     name: 'Mini PEKKA', icon: '🤖', cost: 4, hp: 310, dmg: 96, speed: 78, range: 28, cd: 1.15, col: '#38bdf8' },
    { id: 'skarmy',    name: 'Skel Army',  icon: '💀', cost: 3, hp: 46,  dmg: 16, speed: 84, range: 22, cd: 0.75, count: 6,         col: '#e2e8f0' },
    { id: 'dragon',    name: 'Baby Dragon',icon: '🐉', cost: 4, hp: 330, dmg: 32, speed: 74, range: 105,cd: 1.0,  splash: 48, flying: true, col: '#4ade80' },
    { id: 'wizard',    name: 'Wizard',     icon: '🧙', cost: 5, hp: 215, dmg: 48, speed: 62, range: 145,cd: 1.0,  splash: 54,       col: '#60a5fa' },
    { id: 'prince',    name: 'Prince',     icon: '🐎', cost: 5, hp: 460, dmg: 76, speed: 94, range: 30, cd: 1.05, col: '#facc15' },
    { id: 'fireball',  name: 'Fireball',   icon: '🔥', cost: 4, spell: 'aoe',   dmg: 195, radius: 92, col: '#ef4444' },
    { id: 'zap',       name: 'Zap',        icon: '⚡', cost: 2, spell: 'aoe',   dmg: 85,  radius: 78, stun: 1.2, col: '#38bdf8' },
    { id: 'freeze',    name: 'Freeze',     icon: '❄️', cost: 4, spell: 'freeze',dmg: 40,  radius: 105,stun: 3.4, col: '#7dd3fc' }
  ];

  // Horizontal Twin-Lane Royale Arena (Left = Blue 2v2 Team, Right = Red Evil 2v2 Team — perfect for Widescreen TV & Landscape Phone!)
  const towers = [
    { id: 'b_king', team: 'blue', isKing: true,  x: 68,    y: H * 0.5,  hp: 1600, maxHp: 1600, range: 175, dmg: 34, cd: 0 },
    { id: 'b_top',  team: 'blue', isKing: false, x: 175,   y: 138,      hp: 950,  maxHp: 950,  range: 175, dmg: 28, cd: 0 },
    { id: 'b_bot',  team: 'blue', isKing: false, x: 175,   y: H - 138,  hp: 950,  maxHp: 950,  range: 175, dmg: 28, cd: 0 },
    { id: 'r_king', team: 'red',  isKing: true,  x: W - 68,y: H * 0.5,  hp: Math.round(1600 * diff.enemyHpMult), maxHp: Math.round(1600 * diff.enemyHpMult), range: 175, dmg: 34, cd: 0 },
    { id: 'r_top',  team: 'red',  isKing: false, x: W - 175,y: 138,     hp: Math.round(950 * diff.enemyHpMult),  maxHp: Math.round(950 * diff.enemyHpMult),  range: 175, dmg: 28, cd: 0 },
    { id: 'r_bot',  team: 'red',  isKing: false, x: W - 175,y: H - 138, hp: Math.round(950 * diff.enemyHpMult),  maxHp: Math.round(950 * diff.enemyHpMult),  range: 175, dmg: 28, cd: 0 }
  ];

  let elixir = 5.5;
  let allyElixir = 5.0;
  let enemyElixir = 5.0;
  let clockLeft = 150; // 2:30 match, Double Elixir in last 60s!
  const deck = [...CARDS].sort(() => Math.random() - 0.5);
  let hand = deck.slice(0, 4);
  let queue = deck.slice(4);
  let selectedSlot = 0;
  let aimX = W * 0.36;
  let aimY = 148;
  let units = [];
  let blasts = [];
  let paused = false;
  let finished = false;
  let rafId = 0;

  function deployCard(card, team, x, y) {
    if (card.spell) {
      blasts.push({ x, y, r: card.radius, col: card.col, life: 0.55 });
      const foes = [...units, ...towers].filter((e) => e.team !== team && e.hp > 0 && Math.hypot(e.x - x, e.y - y) <= card.radius);
      foes.forEach((f) => {
        f.hp -= f.isKing !== undefined ? Math.round(card.dmg * 0.45) : card.dmg;
        if (card.stun) f.stunT = Math.max(f.stunT || 0, card.stun);
      });
      audio.playSpark();
      return;
    }
    const cnt = card.count || 1;
    for (let i = 0; i < cnt; i++) {
      units.push({
        ...card,
        team,
        x: x + (Math.random() - 0.5) * (cnt > 1 ? 36 : 8),
        y: y + (Math.random() - 0.5) * (cnt > 1 ? 36 : 8),
        hp: team === 'red' ? Math.round(card.hp * diff.enemyHpMult) : card.hp,
        maxHp: team === 'red' ? Math.round(card.hp * diff.enemyHpMult) : card.hp,
        cdLeft: 0,
        stunT: 0
      });
    }
    audio.playClick();
  }

  function playHandSlot(slotIdx, x, y) {
    const card = hand[slotIdx];
    if (!card || elixir < card.cost) return false;
    const dx = card.spell ? x : clamp(x, 60, W * 0.48);
    const dy = clamp(y, 44, H - 44);
    elixir -= card.cost;
    deployCard(card, 'blue', dx, dy);
    queue.push(card);
    hand[slotIdx] = queue.shift();
    renderHandBar();
    return true;
  }

  container.innerHTML = `
    <div class="modal-card mg-cute-stage stack" style="max-width:1040px;gap:8px;padding:12px 14px;background:linear-gradient(155deg,#181038,#080818);border-color:#c084fc;">
      ${renderMgQolToolbarHtml({ gameId: 'arcade_clash_royale', title: '👑⚡ 2v2 Velvet Clash Royale — Twin-Bridge Elixir Arena', showCoopBar: false })}
      <div class="between mg-hud" style="gap:6px;flex-wrap:wrap;font-size:0.8rem;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-emerald" id="cr-crowns-b">💙 Blue Crowns: 0</span>
          <span class="tag tag-gold" id="cr-clock">⏱️ 2:30</span>
          <span class="tag tag-crimson" id="cr-crowns-r">😈 Red Crowns: 0</span>
        </div>
        <span class="tag tag-violet" id="cr-elixir">💧 Elixir: 5 / 10</span>
      </div>
      <div style="position:relative;width:100%;aspect-ratio:900/560;max-height:56vh;border-radius:12px;overflow:hidden;border:1.5px solid rgba(192,132,252,0.5);background:#1b4d2e;">
        <canvas id="cr-canvas" class="mg-canvas" width="${W}" height="${H}" style="width:100%;height:100%;display:block;touch-action:none;"></canvas>
      </div>
      <div class="between mg-keep-bar" style="gap:8px;flex-wrap:wrap;align-items:center;">
        <div class="row" id="cr-hand" style="gap:6px;flex-wrap:wrap;flex:1;"></div>
        <span class="dim" style="font-size:0.68rem;">Tap Arena or Press [1-4] · Controller: [X/Y/B/A] Deploy Top/Bot Lane · [LB/RB] Cycle Card</span>
      </div>
    </div>
  `;
  applyGameOrientation('landscape', 'arcade_clash_royale');
  const canvas = container.querySelector('#cr-canvas');
  const ctx = canvas.getContext('2d');

  function renderHandBar() {
    const hEl = container.querySelector('#cr-hand');
    if (!hEl) return;
    hEl.innerHTML = hand.map((c, idx) => `
      <button type="button" class="btn ${selectedSlot === idx ? 'btn-gold' : elixir >= c.cost ? 'btn-primary' : 'btn-ghost'} btn-sm" data-cr-slot="${idx}" style="min-width:128px;border-color:${c.col};opacity:${elixir >= c.cost ? 1 : 0.6};">
        [${idx + 1}] ${c.icon} ${esc(c.name)} <strong style="color:#f0abfc;margin-left:3px;">${c.cost}💧</strong>
      </button>
    `).join('');
  }

  const onCrContainerClick = (e) => {
    const b = e.target.closest('[data-cr-slot]');
    if (b) { selectedSlot = Number(b.getAttribute('data-cr-slot')) || 0; renderHandBar(); }
  };
  container.addEventListener('click', onCrContainerClick);
  canvas.addEventListener('pointerdown', (e) => {
    if (paused || finished) return;
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / Math.max(1, r.width)) * W;
    const my = ((e.clientY - r.top) / Math.max(1, r.height)) * H;
    playHandSlot(selectedSlot, mx, my);
  });
  const onKeyDown = (e) => {
    if (paused || finished) return;
    if (e.code === 'Digit1') { selectedSlot = 0; renderHandBar(); }
    else if (e.code === 'Digit2') { selectedSlot = 1; renderHandBar(); }
    else if (e.code === 'Digit3') { selectedSlot = 2; renderHandBar(); }
    else if (e.code === 'Digit4') { selectedSlot = 3; renderHandBar(); }
  };
  window.addEventListener('keydown', onKeyDown);

  gamepad.clearFocus?.();
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      if (btn === 'PAUSE') {
        const menuBtn = container.querySelector('[data-xbox-menu-open]');
        if (menuBtn) { menuBtn.click(); return; }
        paused = !paused;
        audio.playClick();
        return;
      }
      if (paused) return;
      if (btn === 'RB') { selectedSlot = (selectedSlot + 1) % 4; renderHandBar(); audio.playClick(); }
      else if (btn === 'LB') { selectedSlot = (selectedSlot + 3) % 4; renderHandBar(); audio.playClick(); }
      else if (btn === 'A') { playHandSlot(selectedSlot, aimX, aimY); }
      else if (btn === 'X') { playHandSlot(selectedSlot, hand[selectedSlot]?.spell ? W * 0.72 : W * 0.40, 138); }
      else if (btn === 'B') { playHandSlot(selectedSlot, hand[selectedSlot]?.spell ? W * 0.72 : W * 0.40, H - 138); }
      else if (btn === 'Y') {
        const foe = units.find((u) => u.team === 'red' && u.hp > 0);
        playHandSlot(selectedSlot, foe ? foe.x : W * 0.42, foe ? foe.y : H * 0.5);
      }
    },
    { consumeRb: true, suppressRightStickScroll: true }
  );

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_clash_royale',
    gameTitle: '2v2 Clash Royale',
    onPauseToggle: () => { paused = !paused; return paused; },
    onRestart: () => mountClashRoyale2v2(container, opts)
  });
  const stop = () => {
    finished = true;
    gamepad.setMinigameHandler(null);
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('click', onCrContainerClick);
    try { unbindQol(); } catch {}
    releaseGameOrientation();
  };
  activeCleanup = stop;

  function countCrowns(team) {
    const enemy = team === 'blue' ? 'red' : 'blue';
    const kingDown = towers.find((t) => t.team === enemy && t.isKing && t.hp <= 0);
    if (kingDown) return 3;
    return towers.filter((t) => t.team === enemy && !t.isKing && t.hp <= 0).length;
  }

  function finishRoyale(won) {
    if (finished) return;
    finished = true;
    gamepad.setMinigameHandler(null);
    recordMatchStreakOutcome('arcade_clash_royale', won);
    if (won) { burstGoldConfetti(); screenAuraFlash('gold'); }
    const bc = countCrowns('blue'); const rc = countCrowns('red');
    const pct = clamp(won ? 76 + bc * 8 : 30 + bc * 12, 24, 100);
    setTimeout(() => {
      finishCb({
        won, score: pct, pct, playerScore: bc, opponentScore: rc, grade: gradeFromScore(pct), streakRecorded: true,
        mmrTaskId: 'arcade_clash_royale',
        outcomeSummary: won
          ? `👑⚡ 2v2 Clash Royale VICTORY! ${bc}–${rc} Crowns!`
          : `👑 2v2 Clash Royale Final: ${bc}–${rc} Crowns`
      });
    }, 650);
  }

  renderHandBar();
  let lastTs = performance.now();

  function tick(now) {
    if (finished) return;
    rafId = requestAnimationFrame(tick);
    const dt = safeFrameDt(now, lastTs);
    lastTs = now;

    if (!paused) {
      clockLeft = Math.max(0, clockLeft - dt);
      const isDouble = clockLeft <= 60;
      const elixRate = (isDouble ? 1.45 : 0.76) * dt;
      elixir = Math.min(10, elixir + elixRate);
      allyElixir = Math.min(10, allyElixir + elixRate * 0.92);
      enemyElixir = Math.min(10, enemyElixir + elixRate * (1.28 + diff.enemySpeedMult * 0.25));

      // Controller smooth deploy reticle movement (Stick + D-Pad!)
      const p0 = readXboxSplitPad(0);
      if (p0.connected) {
        const ax = Math.abs(p0.lx) > 0.14 ? p0.lx : ((p0.dpadRight ? 1 : 0) - (p0.dpadLeft ? 1 : 0));
        const ay = Math.abs(p0.ly) > 0.14 ? p0.ly : ((p0.dpadDown ? 1 : 0) - (p0.dpadUp ? 1 : 0));
        const maxX = hand[selectedSlot]?.spell ? W - 60 : W * 0.48;
        aimX = clamp(aimX + ax * 420 * dt, 70, maxX);
        aimY = clamp(aimY + ay * 420 * dt, 50, H - 50);
      }

      // Smart AI Ally plays troops from its own 2v2 Elixir bar!
      if (allyElixir >= 5.5) {
        const pick = CARDS[Math.floor(Math.random() * 9)];
        if (allyElixir >= pick.cost) {
          allyElixir -= pick.cost;
          const threat = units.find((u) => u.team === 'red' && u.x < W * 0.48);
          deployCard(pick, 'blue', threat ? clamp(threat.x - 40, 120, W * 0.44) : 330, threat ? threat.y : (Math.random() < 0.5 ? 138 : H - 138));
        }
      }
      // Evil 2v2 Red Team plays troops & spells!
      if (enemyElixir >= 5.2) {
        const pick = CARDS[Math.floor(Math.random() * CARDS.length)];
        if (enemyElixir >= pick.cost) {
          enemyElixir -= pick.cost;
          const laneY = Math.random() < 0.5 ? 138 : H - 138;
          deployCard(pick, 'red', pick.spell ? 240 : W - 320, laneY);
        }
      }

      // Update Towers firing
      for (const tw of towers) {
        if (tw.hp <= 0) continue;
        if (tw.stunT > 0) { tw.stunT -= dt; continue; }
        tw.cd -= dt;
        if (tw.cd > 0) continue;
        const foe = units.find((u) => u.team !== tw.team && u.hp > 0 && Math.hypot(u.x - tw.x, u.y - tw.y) <= tw.range);
        if (foe) {
          tw.cd = 0.85;
          foe.hp -= tw.dmg;
          blasts.push({ x: foe.x, y: foe.y, r: 14, col: tw.team === 'blue' ? '#38bdf8' : '#f43f5e', life: 0.14 });
        }
      }

      // Update Troops marching across bridges & battling!
      for (let i = units.length - 1; i >= 0; i--) {
        const u = units[i];
        if (u.hp <= 0) { units.splice(i, 1); continue; }
        if (u.stunT > 0) { u.stunT -= dt; continue; }
        u.cdLeft -= dt;
        const enemyTowers = towers.filter((t) => t.team !== u.team && t.hp > 0);
        const enemyUnits = u.towerOnly ? [] : units.filter((e) => e.team !== u.team && e.hp > 0 && Math.hypot(e.x - u.x, e.y - u.y) < 160);
        const pool = enemyUnits.length ? enemyUnits : enemyTowers;
        const tgt = pool.sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
        if (!tgt) continue;
        const d = Math.hypot(tgt.x - u.x, tgt.y - u.y);
        if (d > u.range) {
          u.x += ((tgt.x - u.x) / d) * u.speed * dt;
          u.y += ((tgt.y - u.y) / d) * u.speed * dt;
        } else if (u.cdLeft <= 0) {
          u.cdLeft = u.cd;
          if (u.splash) {
            [...units, ...towers].forEach((e) => {
              if (e.team !== u.team && e.hp > 0 && Math.hypot(e.x - tgt.x, e.y - tgt.y) <= u.splash) e.hp -= u.dmg;
            });
          } else {
            tgt.hp -= u.dmg;
          }
          blasts.push({ x: tgt.x, y: tgt.y, r: u.splash ? u.splash * 0.5 : 12, col: u.col, life: 0.16 });
        }
      }
      for (let i = blasts.length - 1; i >= 0; i--) { blasts[i].life -= dt; if (blasts[i].life <= 0) blasts.splice(i, 1); }

      // Win / Loss Check
      if (towers.find((t) => t.id === 'r_king').hp <= 0) { finishRoyale(true); return; }
      if (towers.find((t) => t.id === 'b_king').hp <= 0) { finishRoyale(false); return; }
      if (clockLeft <= 0) {
        const bc = countCrowns('blue'); const rc = countCrowns('red');
        finishRoyale(bc >= rc);
        return;
      }
    }

    // Render Twin-Bridge Clash Royale Battlefield!
    ctx.fillStyle = '#1f5c35';
    ctx.fillRect(0, 0, W, H);
    // Checkerboard grass stripes
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let gx = 0; gx < W; gx += 60) ctx.fillRect(gx, 0, 30, H);
    // Center River & Twin Wooden Bridges!
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(W * 0.5 - 18, 0, 36, H);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(W * 0.5 - 26, 108, 52, 60);
    ctx.fillRect(W * 0.5 - 26, H - 168, 52, 60);

    // Towers
    for (const tw of towers) {
      if (tw.hp <= 0) continue;
      const sz = tw.isKing ? 44 : 34;
      ctx.fillStyle = tw.team === 'blue' ? '#2563eb' : '#dc2626';
      ctx.strokeStyle = tw.stunT > 0 ? '#7dd3fc' : '#fde047'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(tw.x - sz * 0.5, tw.y - sz * 0.5, sz, sz, 8); ctx.fill(); ctx.stroke();
      ctx.font = tw.isKing ? '22px sans-serif' : '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tw.isKing ? '👑' : '🏰', tw.x, tw.y);
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(tw.x - 24, tw.y - sz * 0.5 - 10, 48, 6);
      ctx.fillStyle = tw.team === 'blue' ? '#38bdf8' : '#fb7185';
      ctx.fillRect(tw.x - 24, tw.y - sz * 0.5 - 10, 48 * clamp(tw.hp / tw.maxHp, 0, 1), 6);
    }

    // Troops
    for (const u of units) {
      ctx.fillStyle = u.team === 'blue' ? 'rgba(37,99,235,0.92)' : 'rgba(220,38,38,0.92)';
      ctx.strokeStyle = u.stunT > 0 ? '#7dd3fc' : '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(u.x, u.y, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(u.icon, u.x, u.y);
      ctx.fillStyle = '#4ade80'; ctx.fillRect(u.x - 14, u.y - 20, 28 * clamp(u.hp / u.maxHp, 0, 1), 3.5);
    }

    // Spell Blasts
    for (const bl of blasts) {
      ctx.globalAlpha = clamp(bl.life * 2, 0, 0.72);
      ctx.fillStyle = bl.col;
      ctx.beginPath(); ctx.arc(bl.x, bl.y, bl.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Controller Deploy Aim Reticle (shown whenever a gamepad is connected!)
    if (gamepad.getCount && gamepad.getCount() > 0) {
      const selCard = hand[selectedSlot];
      const canPay = selCard && elixir >= selCard.cost;
      ctx.strokeStyle = canPay ? '#fde047' : 'rgba(248,250,252,0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(aimX, aimY, selCard?.spell ? 34 : 20, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(selCard?.icon || '🎯', aimX, aimY);
    }

    const cb = container.querySelector('#cr-crowns-b');
    const cr = container.querySelector('#cr-crowns-r');
    const cl = container.querySelector('#cr-clock');
    const el = container.querySelector('#cr-elixir');
    if (cb) cb.textContent = `💙 Blue Crowns: ${countCrowns('blue')}`;
    if (cr) cr.textContent = `😈 Red Crowns: ${countCrowns('red')}`;
    const mm = Math.floor(clockLeft / 60);
    const ss = String(Math.floor(clockLeft % 60)).padStart(2, '0');
    if (cl) cl.textContent = clockLeft <= 60 ? `⚡ 2× ELIXIR · ${mm}:${ss}` : `⏱️ ${mm}:${ss}`;
    if (el) el.textContent = `💧 Elixir: ${Math.floor(elixir)} / 10`;
    if (Math.floor(elixir) !== Math.floor(elixir - 0.03)) renderHandBar();
  }
  rafId = requestAnimationFrame(tick);
}
