// Velvet & Spotlight — 💞 Couple's Co-Op Arcade Collection (60fps Fluid Canvas + Xbox Native Dual-Controller!)
//   1. 🏃‍♂️💞 Heartstring Runners — 2P Co-Op Jump 'n' Run Platformer (Coyote Time, Double-Jump, Bubble Rescue & Heart Tether!)
//   2. 🍲💖 Midnight Merienda Kitchen — Cozy Overcooked-Style Co-Op Cooking Dash (La Paz Batchoy, Pandesal, Halo-Halo & Counter Toss!)
//   3. 🌌💞 Heartbeat Harmony — Starlit Couple Orbit Sync + Real-Life Warm Appreciation Prompts!

import { audio } from '../engine/audio.js';
import { getUniversalMmrDifficulty } from '../engine/teamArenaMmr.js';
import { gamepad } from '../engine/gamepad.js';
import { mapClientToCanvas } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml
} from '../engine/minigameAssists.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  drawCuteChibiChef,
  drawCuteChibiRunner,
  drawCuteDiscoCatDrone,
  drawCuteHeart,
  drawCuteMeriendaDish,
  drawCutePlatform,
  drawCuteStarSprite,
  drawDreamyRunnerSky,
  drawFairyLightGarland,
  drawOutlinedCallout,
  drawSakuraPetals,
  drawSparkleStar
} from './kawaiiArcadeArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let activeCoupleGameCleanup = null;
export function cleanupCoupleCoopGame() {
  gamepad.setMinigameHandler(null);
  if (typeof activeCoupleGameCleanup === 'function') {
    try { activeCoupleGameCleanup(); } catch {}
    activeCoupleGameCleanup = null;
  }
}

// =========================================================================
// 1. 🏃‍♂️💞 HEARTSTRING RUNNERS — 2-PLAYER CO-OP JUMP 'N' RUN!
// =========================================================================
export function mountCoopJumpRunGame(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', skillCalibration = null, onComplete } = opts;
  cleanupCoupleCoopGame();
  const jrMmrDiff = getUniversalMmrDifficulty(skillCalibration?.mmr || 1000);

  const first = (charDef?.name || 'Marisol').split(' ')[0];
  const W = 900;
  const H = 430;
  const GOAL_X = 3350;
  const GRAV = 1280;

  // Handcrafted joyful multi-zone platformer course (Velvet Rooftops -> Iloilo Lantern Bridge -> Starlight Clouds!)
  const platforms = [
    { x: 0, y: 345, w: 390, h: 95, style: 'roof' },
    { x: 455, y: 310, w: 210, h: 28, style: 'cloud' },
    { x: 730, y: 270, w: 200, h: 28, style: 'cloud' },
    { x: 990, y: 335, w: 340, h: 105, style: 'bridge' },
    { x: 1120, y: 225, w: 150, h: 24, style: 'gold' }, // Bonus upper heart shelf!
    { x: 1400, y: 300, w: 210, h: 28, style: 'bridge' },
    { x: 1680, y: 255, w: 190, h: 28, style: 'cloud' },
    { x: 1940, y: 335, w: 350, h: 105, style: 'roof' },
    { x: 2050, y: 220, w: 165, h: 24, style: 'gold' },
    { x: 2365, y: 295, w: 210, h: 28, style: 'cloud' },
    { x: 2645, y: 245, w: 215, h: 28, style: 'cloud' },
    { x: 2925, y: 325, w: 540, h: 115, style: 'finale' }
  ];

  const springs = [
    { x: 340, y: 331, bounceAnim: 0 },
    { x: 1030, y: 321, bounceAnim: 0 },
    { x: 1985, y: 321, bounceAnim: 0 },
    { x: 2820, y: 231, bounceAnim: 0 }
  ];

  // Collectibles: glowing 💖 Heart Stars along low & high paths!
  const hearts = [
    { x: 240, y: 295 }, { x: 310, y: 275 },
    { x: 520, y: 260 }, { x: 590, y: 255 },
    { x: 790, y: 220 }, { x: 865, y: 220 },
    { x: 1155, y: 175 }, { x: 1215, y: 175 }, { x: 1170, y: 290 },
    { x: 1485, y: 250 }, { x: 1555, y: 245 },
    { x: 1755, y: 205 }, { x: 1815, y: 205 },
    { x: 2100, y: 170 }, { x: 2165, y: 170 }, { x: 2130, y: 290 },
    { x: 2450, y: 245 }, { x: 2520, y: 240 },
    { x: 2720, y: 195 }, { x: 2790, y: 195 },
    { x: 3060, y: 270 }, { x: 3140, y: 255 }, { x: 3220, y: 270 }
  ].map((h, i) => ({ ...h, id: i, taken: false, bob: i * 0.6 }));

  // Gentle comical obstacles (floating Disco Drones scale patrol speed smoothly with live MMR!)
  const drones = [
    { x: 1160, base: 1160, range: 95, y: 310, dir: 1, speed: Math.round(75 * jrMmrDiff.enemySpeedMult), bonked: false },
    { x: 2120, base: 2120, range: 110, y: 310, dir: -1, speed: Math.round(82 * jrMmrDiff.enemySpeedMult), bonked: false },
    { x: 3080, base: 3080, range: 85, y: 300, dir: 1, speed: Math.round(78 * jrMmrDiff.enemySpeedMult), bonked: false }
  ];

  const makeRunner = (x, col, accent, name) => ({
    x,
    y: 280,
    vx: 0,
    vy: 0,
    w: 28,
    h: 34,
    onGround: false,
    coyote: 0,
    jumpBuf: 0,
    jumpsLeft: 2,
    squashX: 1,
    squashY: 1,
    facing: 1,
    bubble: false,
    boostCd: 0,
    col,
    accent,
    name,
    trail: []
  });

  const p1 = makeRunner(110, '#f59e0b', '#fef08a', p1Name);
  const p2 = makeRunner(72, '#ec4899', '#fbcfe8', coop ? p2Name : first);

  let camX = 0;
  let score = 0;
  let heartsCollected = 0;
  let teamHearts = 5;
  let teamEnergy = 100;
  let droneInvuln = 0;
  let togetherTime = 0;
  let paused = false;
  let finished = false;
  let animT = 0;
  let lastTs = performance.now();
  let raf = null;
  let particles = [];
  let callouts = [];
  const keys = {};

  function spawnSparkles(x, y, col, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 60, col, size: 3 + Math.random() * 4, life: 1 });
    }
  }

  function addCallout(text, x, y, col = '#fff5d6') {
    callouts.push({ text, x, y, col, life: 1.25 });
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(255,148,200,0.72);background:linear-gradient(155deg, rgba(28,12,48,0.99), rgba(12,8,24,0.99));">
      <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-crimson">🏃‍♂️💞 HEARTSTRING RUNNERS · CO-OP JUMP 'N' RUN!</span>
            <span class="tag tag-gold">${coop ? `🤝 ${esc(p1Name)} (Gold) + ${esc(p2Name)} (Rose) Tethered!` : `🤝 ${esc(p1Name)} + ${esc(first)} AI Partner`}</span>
          </div>
          <h2 style="margin-top:3px;">Starlight Rooftop Jump 'n' Run Together!</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button id="jr-finish-now" class="btn btn-ghost btn-xs">✓ Finish Run</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:6px;">
        <div class="metric-pill">💖 Shared HP: <strong id="jr-hp" style="color:#ff9ec4;">❤️❤️❤️❤️❤️</strong> · ⚡<strong id="jr-eng" style="color:var(--gold-soft);">100%</strong></div>
        <div class="metric-pill">🌟 Hearts: <strong id="jr-hearts" style="color:#ff9ec4;">0 / ${hearts.length}</strong></div>
        <div class="metric-pill">✨ Closeness: <strong id="jr-close" style="color:var(--gold-soft);">×1.0</strong></div>
        <div class="metric-pill">🏁 <strong id="jr-prog" style="color:#9cf5d2;">0%</strong> · ⭐<strong id="jr-score">0</strong></div>
      </div>

      <canvas id="jumprun-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(255,148,200,0.58);"></canvas>

      <!-- Mobile / Touch Quick Controls + Xbox Legend -->
      <div class="between" style="margin-top:8px;gap:10px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button type="button" id="jr-btn-left" class="btn btn-ghost btn-sm">◀ Left</button>
          <button type="button" id="jr-btn-right" class="btn btn-ghost btn-sm">Right ▶</button>
          <button type="button" id="jr-btn-jump" class="btn btn-gold btn-sm">⬆ Jump / Double-Jump [A]</button>
          <button type="button" id="jr-btn-boost" class="btn btn-primary btn-sm">💞 Heart-Boost [X]</button>
        </div>
        <div id="jr-banter" class="dim" style="font-size:0.78rem;flex:1;text-align:right;min-width:220px;">
          💞 Stay close to charge your Golden Heart-Tether! Fall? You float right back in a bubble to your partner!
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('jumprun-canvas');
  const ctx = canvas.getContext('2d');
  const hpEl = document.getElementById('jr-hp');
  const engEl = document.getElementById('jr-eng');
  const heartsEl = document.getElementById('jr-hearts');
  const closeEl = document.getElementById('jr-close');
  const progEl = document.getElementById('jr-prog');
  const scoreEl = document.getElementById('jr-score');
  const banterEl = document.getElementById('jr-banter');

  function triggerJump(r) {
    if (finished || paused) return;
    if (r.bubble) {
      r.bubble = false;
      r.vy = -490;
      r.jumpsLeft = 1;
      audio.playSpark();
      return;
    }
    r.jumpBuf = 0.14;
  }

  function executeBufferedJump(r) {
    if (r.jumpBuf <= 0) return;
    if (r.coyote > 0) {
      r.vy = -565;
      r.onGround = false;
      r.coyote = 0;
      r.jumpBuf = 0;
      r.jumpsLeft = 1;
      r.squashX = 0.78;
      r.squashY = 1.28;
      spawnSparkles(r.x, r.y + r.h / 2, r.accent, 7);
      audio.playTone(420, 0.08, 'triangle', 0.1);
    } else if (r.jumpsLeft > 0) {
      r.vy = -525;
      r.jumpsLeft -= 1;
      r.jumpBuf = 0;
      r.squashX = 0.74;
      r.squashY = 1.32;
      spawnSparkles(r.x, r.y + r.h / 2, '#ff9ec4', 10);
      audio.playTone(620, 0.09, 'triangle', 0.11);
    }
  }

  function triggerHeartBoost(actor, partner) {
    if (finished || paused || actor.boostCd > 0) return;
    if (teamEnergy < 26) return;
    teamEnergy = Math.max(0, teamEnergy - 26);
    actor.boostCd = 0.65;
    if (partner.bubble) {
      partner.bubble = false;
      partner.x = actor.x + 12;
      partner.y = actor.y - 24;
      partner.vy = -480;
      score += 80;
      addCallout('💖 CAUGHT YOU!', partner.x, partner.y - 24, '#ff9ec4');
      banterEl.textContent = `💖 ${actor.name} popped ${partner.name}'s bubble — Ohana means nobody gets left behind!`;
      audio.playSuccess();
      return;
    }
    actor.vy = -610;
    actor.vx += actor.facing * 170;
    actor.squashX = 0.7;
    actor.squashY = 1.38;
    spawnSparkles(actor.x, actor.y, '#ffd996', 14);
    addCallout('💞 HEART BOOST!', actor.x, actor.y - 26, '#ffd996');
    audio.playSpark();
  }

  function finish(reachedGoal = false) {
    if (finished) return;
    finished = true;
    cleanupCoupleCoopGame();
    const progPct = Math.min(1, Math.max(p1.x, p2.x) / GOAL_X);
    const won = reachedGoal || progPct >= 0.72;
    const pct = Math.min(100, Math.max(52, Math.round((reachedGoal ? 76 : 45) + progPct * 12 + (heartsCollected / hearts.length) * 20)));
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      streak: heartsCollected,
      coopBonus: true,
      won,
      outcomeSummary: `${reachedGoal ? 'Reached Starlight Goal Together!' : `Reached ${Math.round(progPct * 100)}% of Stage`} · ${heartsCollected}/${hearts.length} Hearts`,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_jumprun',
    gameTitle: 'Heartstring Runners (Co-Op Jump & Run)',
    charId: charDef?.id || '',
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountCoopJumpRunGame(container, opts),
    onTeamBoost: (pulse) => {
      if (finished) return;
      score += 180;
      p1.vy = -540;
      p2.vy = -540;
      addCallout('🌈 CO-OP SUPER LEAP!', p1.x, p1.y - 36, '#ffd996');
      banterEl.textContent = `🤝 ${pulse?.fromName || p2Name} sent a Rainbow Co-Op Leap Boost (+180 pts)!`;
      spawnSparkles(p1.x, p1.y, '#ffd996', 18);
    }
  });

  // Touch hold buttons for phone play
  const holdTouch = (id, keyName) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); keys[keyName] = true; });
    el.addEventListener('pointerup', () => { keys[keyName] = false; });
    el.addEventListener('pointerleave', () => { keys[keyName] = false; });
  };
  holdTouch('jr-btn-left', '_tLeft');
  holdTouch('jr-btn-right', '_tRight');
  document.getElementById('jr-btn-jump')?.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerJump(p1); });
  document.getElementById('jr-btn-boost')?.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerHeartBoost(p1, p2); });
  document.getElementById('jr-finish-now')?.addEventListener('click', () => finish(false));

  const onKeyDown = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'p') { e.preventDefault(); container.querySelector('[data-mg-qol-pause]')?.click(); return; }
    if (k === 'r') { e.preventDefault(); mountCoopJumpRunGame(container, opts); return; }
    keys[k] = true;
    keys[e.key] = true;
    if (k === 'w' || e.code === 'Space' || (!coop && e.key === 'ArrowUp')) {
      e.preventDefault();
      triggerJump(p1);
    } else if (e.key === 'Shift') {
      e.preventDefault();
      triggerHeartBoost(p1, p2);
    } else if (coop && (e.key === 'ArrowUp' || e.code === 'Enter')) {
      e.preventDefault();
      triggerJump(p2);
    }
  };
  const onKeyUp = (e) => {
    keys[e.key.toLowerCase()] = false;
    keys[e.key] = false;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Smooth 60fps Xbox dual-controller: Analog stick read in frame(), A = Jump/Double-Jump, X/B = Heart Boost!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      const actor = coop && slot === 1 ? p2 : p1;
      const partner = actor === p1 ? p2 : p1;
      if (btn === 'PAUSE') container.querySelector('[data-mg-qol-pause]')?.click();
      else if (btn === 'A' || btn === 'UP') triggerJump(actor);
      else if (btn === 'X' || btn === 'B') triggerHeartBoost(actor, partner);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: false }
  );

  function stepRunner(r, partner, moveDir, dt) {
    r.boostCd = Math.max(0, r.boostCd - dt);
    r.jumpBuf = Math.max(0, r.jumpBuf - dt);
    r.squashX += (1 - r.squashX) * Math.min(1, dt * 14);
    r.squashY += (1 - r.squashY) * Math.min(1, dt * 14);

    if (r.bubble) {
      // Float lovingly toward partner inside a protective pink bubble!
      const tx = partner.x - 28;
      const ty = partner.y - 36;
      r.x += (tx - r.x) * Math.min(1, dt * 4.5);
      r.y += (ty - r.y) * Math.min(1, dt * 4.5);
      if (Math.hypot(r.x - partner.x, r.y - partner.y) < 38) {
        r.bubble = false;
        r.vy = -340;
        r.jumpsLeft = 2;
        spawnSparkles(r.x, r.y, '#ff9ec4', 14);
        addCallout('💖 SAFE!', r.x, r.y - 24, '#ff9ec4');
        audio.playSpark();
      }
      return;
    }

    const maxSpd = 315;
    if (Math.abs(moveDir) > 0.05) {
      r.vx += (moveDir * maxSpd - r.vx) * Math.min(1, dt * 14);
      r.facing = moveDir > 0 ? 1 : -1;
    } else {
      r.vx *= Math.pow(0.0008, dt);
    }

    r.vy += GRAV * dt;
    r.vy = Math.min(720, r.vy);

    const prevBottom = r.y + r.h / 2;
    r.x = Math.max(24, r.x + r.vx * dt);
    r.y += r.vy * dt;

    r.onGround = false;
    for (const pl of platforms) {
      if (
        r.x + r.w * 0.42 > pl.x &&
        r.x - r.w * 0.42 < pl.x + pl.w &&
        r.vy >= 0 &&
        prevBottom <= pl.y + 14 &&
        r.y + r.h / 2 >= pl.y
      ) {
        if (!r.onGround && r.vy > 180) {
          r.squashX = 1.24;
          r.squashY = 0.78;
        }
        r.y = pl.y - r.h / 2;
        r.vy = 0;
        r.onGround = true;
        r.coyote = 0.12;
        r.jumpsLeft = 2;
      }
    }
    if (!r.onGround) r.coyote = Math.max(0, r.coyote - dt);

    executeBufferedJump(r);

    // Spring Trampolines!
    for (const sp of springs) {
      if (Math.abs(r.x - sp.x) < 26 && Math.abs(r.y + r.h / 2 - sp.y) < 20 && r.vy >= 0) {
        r.vy = -730;
        r.jumpsLeft = 2;
        r.squashX = 0.68;
        r.squashY = 1.42;
        sp.bounceAnim = 1;
        spawnSparkles(sp.x, sp.y, '#ffd996', 14);
        addCallout('BOING! ✨', sp.x, sp.y - 26, '#ffd996');
        audio.playTone(760, 0.12, 'triangle', 0.13);
      }
    }

    // Friendly Bubble Rescue if falling off bottom!
    if (r.y > H + 48) {
      r.bubble = true;
      r.vy = 0;
      r.vx = 0;
      r.y = H - 30;
      addCallout('🫧 Floating back to partner!', r.x, H - 55, '#fbcfe8');
      audio.playTone(340, 0.12, 'sine', 0.08);
    }

    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 9) r.trail.shift();
  }

  let lastJumpHudSig = '';
  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupCoupleCoopGame(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;

    if (!paused) {
      const pad0 = gamepad.getLivePad(0);
      const pad1 = gamepad.getLivePad(1);

      let dir1 = 0;
      if (Math.abs(pad0.lx) > 0.05) dir1 = pad0.lx;
      else if (pad0.left || keys['a'] || keys['_tLeft'] || (!coop && keys['ArrowLeft'])) dir1 = -1;
      else if (pad0.right || keys['d'] || keys['_tRight'] || (!coop && keys['ArrowRight'])) dir1 = 1;

      let dir2 = 0;
      const p2Human = (pad1.connected && (Math.abs(pad1.lx) > 0.05 || pad1.left || pad1.right)) || (coop && (keys['ArrowLeft'] || keys['ArrowRight']));
      if (pad1.connected && Math.abs(pad1.lx) > 0.05) dir2 = pad1.lx;
      else if (pad1.connected && pad1.left) dir2 = -1;
      else if (pad1.connected && pad1.right) dir2 = 1;
      else if (coop && keys['ArrowLeft']) dir2 = -1;
      else if (coop && keys['ArrowRight']) dir2 = 1;
      else if (!p2Human) {
        // Adorable Smart Partner Follower AI!
        const dx = p1.x - 42 - p2.x;
        if (Math.abs(dx) > 18) dir2 = Math.sign(dx) * Math.min(1, Math.abs(dx) / 95);
        if ((p1.y < p2.y - 45 || (p2.onGround && !platforms.some((pl) => p2.x + 36 > pl.x && p2.x + 36 < pl.x + pl.w))) && p2.onGround) {
          triggerJump(p2);
        }
      }

      stepRunner(p1, p2, dir1, dt);
      stepRunner(p2, p1, dir2, dt);

      // Partner Piggyback Head-Bounce!
      if (!p1.bubble && !p2.bubble && p1.vy > 120 && Math.abs(p1.x - p2.x) < 26 && Math.abs(p1.y + p1.h / 2 - (p2.y - p2.h / 2)) < 16) {
        p1.vy = -640;
        p1.jumpsLeft = 2;
        p2.squashX = 1.28;
        p2.squashY = 0.75;
        score += 60;
        addCallout('💞 TEAM BOUNCE!', p1.x, p1.y - 26, '#ffd996');
        audio.playSpark();
      }

      // Closeness Heart-Tether Multiplier + Shared Team Energy Regen!
      droneInvuln = Math.max(0, droneInvuln - dt);
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      if (dist < 175 && !p1.bubble && !p2.bubble) {
        togetherTime = Math.min(12, togetherTime + dt * 1.4);
        teamEnergy = Math.min(100, teamEnergy + dt * 36);
      } else {
        togetherTime = Math.max(0, togetherTime - dt * 0.4);
        teamEnergy = Math.min(100, teamEnergy + dt * 20);
      }
      const mult = togetherTime >= 8 ? 2.5 : togetherTime >= 4 ? 1.8 : 1.0;

      // Collect Hearts!
      hearts.forEach((h) => {
        if (h.taken) return;
        const hit1 = Math.hypot(p1.x - h.x, p1.y - h.y) < 30;
        const hit2 = Math.hypot(p2.x - h.x, p2.y - h.y) < 30;
        if (hit1 || hit2) {
          h.taken = true;
          heartsCollected += 1;
          teamEnergy = Math.min(100, teamEnergy + 18);
          const pts = Math.round(50 * mult);
          score += pts;
          spawnSparkles(h.x, h.y, '#ff7eb6', 14);
          addCallout(`+${pts} 💖`, h.x, h.y - 16, '#ffb3d9');
          audio.playArcadeFoley('tennis_hit', heartsCollected);
        }
      });

      // Comical Disco Drones (bounce on top to heal +1 Shared Heart; bump costs 1 Shared Heart — never solo death!)
      drones.forEach((d) => {
        if (d.bonked) return;
        d.x += d.dir * d.speed * dt;
        if (Math.abs(d.x - d.base) > d.range) d.dir *= -1;
        [p1, p2].forEach((r) => {
          if (r.bubble) return;
          if (Math.hypot(r.x - d.x, r.y - d.y) < 28) {
            if (r.vy > 0 && r.y < d.y) {
              d.bonked = true;
              r.vy = -540;
              score += 140;
              teamHearts = Math.min(5, teamHearts + 1);
              spawnSparkles(d.x, d.y, '#38d399', 18);
              addCallout('🌟 BONK +140 ❤️!', d.x, d.y - 20, '#9cf5d2');
              audio.playSuccess();
            } else if (droneInvuln <= 0) {
              droneInvuln = 1.25;
              teamHearts = Math.max(1, teamHearts - 1);
              r.vy = -340;
              r.vx = -r.facing * 200;
              addCallout('💖 SHARED HEART -1', r.x, r.y - 22, '#fda4af');
              audio.playWarning();
            }
          }
        });
      });

      springs.forEach((sp) => {
        sp.bounceAnim = Math.max(0, sp.bounceAnim - dt * 4);
      });

      // Smooth Camera Tracking Both Partners!
      const focusX = (p1.x + p2.x) * 0.5 - W * 0.36;
      camX += (Math.max(0, Math.min(GOAL_X - W + 220, focusX)) - camX) * Math.min(1, dt * 7);

      const progPct = Math.min(100, Math.round((Math.max(p1.x, p2.x) / GOAL_X) * 100));
      const engPct = Math.round(teamEnergy);
      const jumpSig = `${teamHearts}|${engPct}|${heartsCollected}|${mult.toFixed(1)}|${progPct}|${score}`;
      if (jumpSig !== lastJumpHudSig) {
        lastJumpHudSig = jumpSig;
        if (hpEl) hpEl.textContent = '❤️'.repeat(teamHearts);
        if (engEl) engEl.textContent = `${engPct}%`;
        if (heartsEl) heartsEl.textContent = `${heartsCollected} / ${hearts.length}`;
        if (closeEl) closeEl.textContent = `×${mult.toFixed(1)}`;
        if (progEl) progEl.textContent = `${progPct}%`;
        if (scoreEl) scoreEl.textContent = String(score);
      }

      if (Math.max(p1.x, p2.x) >= GOAL_X) {
        score += 350;
        addCallout('🎆 WE MADE IT TOGETHER!!', GOAL_X, 220, '#ffd996');
        finish(true);
        return;
      }
    }

    // Draw Storybook Twilight-to-Sunrise Sky with Smiling Crescent Moon, Stars & Fluffy Clouds!
    drawDreamyRunnerSky(ctx, W, H, camX, animT);

    ctx.save();
    ctx.translate(-camX, 0);

    // Draw Fluffy Cloud, Fairy-Lit Rooftop & Golden Ribbon Platforms!
    platforms.forEach((pl) => {
      if (pl.x + pl.w < camX - 40 || pl.x > camX + W + 40) return;
      drawCutePlatform(ctx, pl, animT);
    });

    // Adorable Bouncy Cushion Springs!
    springs.forEach((sp) => {
      ctx.save();
      const scY = 1 + Math.sin(sp.bounceAnim * Math.PI) * 0.65;
      ctx.translate(sp.x, sp.y + 8);
      ctx.scale(1 / Math.sqrt(scY), scY);
      // Accordion coil base
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, -4);
      ctx.lineTo(-10, -8);
      ctx.stroke();
      // Plush pink-gold bounce pad
      const sg = ctx.createLinearGradient(0, -18, 0, -4);
      sg.addColorStop(0, '#fef08a');
      sg.addColorStop(1, '#f43f5e');
      ctx.fillStyle = sg;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-22, -17, 44, 13, 7);
      ctx.fill();
      ctx.stroke();
      drawCuteHeart(ctx, 0, -10.5, 5.5, '#ffffff', null, false);
      ctx.restore();
    });

    // Flower-Garland Ribbon Finish Arch (60fps layered glow!)
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 126, 182, 0.32)';
    ctx.lineWidth = 15;
    ctx.beginPath(); ctx.arc(GOAL_X, 325, 70, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#ffd996';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(GOAL_X, 325, 70, Math.PI, 0);
    ctx.stroke();
    for (let k = 0; k <= 6; k++) {
      const ang = Math.PI + (k / 6) * Math.PI;
      drawCuteHeart(
        ctx,
        GOAL_X + Math.cos(ang) * 70,
        325 + Math.sin(ang) * 70,
        7.5,
        k % 2 === 0 ? '#ff7eb6' : '#fef08a',
        '#ffffff',
        false
      );
    }
    drawOutlinedCallout(ctx, '🎆 FINISH TOGETHER! 💖', GOAL_X, 232, '#fff8dc', 21, 1 + Math.sin(animT * 4) * 0.05, 1);
    ctx.restore();

    // Floating Glossy Sculpted Hearts (Zero Flat Emojis!)
    hearts.forEach((h) => {
      if (h.taken) return;
      const hy = h.y + Math.sin(animT * 4 + h.bob) * 6.5;
      const pulse = 1 + Math.sin(animT * 6 + h.bob) * 0.09;
      ctx.save();
      drawCuteHeart(ctx, h.x, hy, 13 * pulse, '#ff6ba8', '#fff5fa', true);
      if (Math.sin(animT * 3.5 + h.bob) > 0.4) {
        drawSparkleStar(ctx, h.x + 11, hy - 9, 4.5, '#fef08a', animT * 3 + h.bob);
      }
      ctx.restore();
    });

    // Cute Goofy Flying Disco-Cat Drones!
    drones.forEach((d) => {
      if (d.bonked) return;
      drawCuteDiscoCatDrone(ctx, d, animT);
    });

    // Glowing Golden Heart-Tether Between Both Partners (with traveling tiny hearts when close!)
    const tetherDist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    if (tetherDist < 360) {
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2 + 18;
      ctx.save();
      ctx.strokeStyle = tetherDist < 175 ? 'rgba(255,217,150,0.9)' : 'rgba(255,148,200,0.48)';
      ctx.lineWidth = tetherDist < 175 ? 4.2 : 2.2;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo(mx, my, p2.x, p2.y);
      ctx.stroke();
      if (tetherDist < 200) {
        const u = (animT * 0.9) % 1;
        const bx = (1 - u) * (1 - u) * p1.x + 2 * (1 - u) * u * mx + u * u * p2.x;
        const by = (1 - u) * (1 - u) * p1.y + 2 * (1 - u) * u * my + u * u * p2.y;
        drawCuteHeart(ctx, bx, by, 7, '#ff7eb6', '#ffffff', false);
      }
      ctx.restore();
    }

    // Draw Adorable Chibi Couple Runners (Crown + Pink Bow + Fluttering Scarves + Rainbow Bubbles!)
    drawCuteChibiRunner(ctx, p2, `🎀 ${p2.name.slice(0, 8)}`, true, animT);
    drawCuteChibiRunner(ctx, p1, `👑 ${p1.name.slice(0, 8)}`, false, animT);

    // Sparkle Stars, Mini Hearts & Crisp Outlined Callouts
    particles = particles.filter((pt) => pt.life > 0.04);
    particles.forEach((pt, idx) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 280 * dt;
      pt.life -= dt * 2.0;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life);
      if (idx % 2 === 0) {
        drawCuteHeart(ctx, pt.x, pt.y, pt.size * 1.4, pt.col, '#ffffff', false);
      } else {
        drawSparkleStar(ctx, pt.x, pt.y, pt.size * 1.6, '#fef08a', animT * 6 + idx);
      }
      ctx.restore();
    });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => {
      co.y -= dt * 36;
      co.life -= dt * 1.05;
      drawOutlinedCallout(ctx, co.text, co.x, co.y, co.col, 17, 1 + Math.sin(co.life * Math.PI) * 0.1, Math.min(1, co.life * 1.2));
    });
    ctx.restore();

    if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸ RUN PAUSED',
        subtitle: 'Press [P] / Start to Resume · [R] to Restart',
        accent: '#ff9ec4'
      });
    }

    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeCoupleGameCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    unbindQol();
  };
}

// =========================================================================
// 2. 🍲💖 MIDNIGHT MERIENDA KITCHEN — CO-OP OVERCOOKED-STYLE COOKING DASH!
// =========================================================================
const DISHES = [
  { id: 'batchoy', icon: '🍜', name: 'La Paz Batchoy', col: '#fb923c' },
  { id: 'pandesal', icon: '🥐', name: 'Warm Pandesal', col: '#fbbf24' },
  { id: 'halohalo', icon: '🍧', name: 'Halo-Halo', col: '#f472b6' },
  { id: 'calamansi', icon: '🍋', name: 'Calamansi-Honey Tea', col: '#4ade80' }
];

export function mountMeriendaKitchenGame(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', skillCalibration = null, onComplete } = opts;
  cleanupCoupleCoopGame();
  const mkMmrDiff = getUniversalMmrDifficulty(skillCalibration?.mmr || 1000);
  const mkGoalDishes = Math.max(2, Math.round(3 * mkMmrDiff.spawnRateMult));

  const first = (charDef?.name || 'Marisol').split(' ')[0];
  const W = 860;
  const H = 420;

  // Cozy Kitchen Stations (Left: Ingredients, Center: Prep/Cook Stove, Right: Serving Window!)
  const stations = [
    { id: 'batchoy', x: 105, y: 110, icon: '🍜', label: 'Batchoy Pot', kind: 'source', dish: 'batchoy', col: '#fb923c' },
    { id: 'pandesal', x: 105, y: 205, icon: '🥐', label: 'Pandesal Oven', kind: 'source', dish: 'pandesal', col: '#fbbf24' },
    { id: 'halohalo', x: 105, y: 300, icon: '🍧', label: 'Halo-Halo Bar', kind: 'source', dish: 'halohalo', col: '#f472b6' },
    { id: 'calamansi', x: 255, y: 345, icon: '🍋', label: 'Calamansi Tea', kind: 'source', dish: 'calamansi', col: '#4ade80' },
    { id: 'prep', x: 435, y: 210, icon: '🔥', label: 'Plating Counter (Garnish!)', kind: 'prep', col: '#f59e0b' },
    { id: 'serve', x: 755, y: 210, icon: '🔔', label: 'Serve Window!', kind: 'serve', col: '#38d399' }
  ];

  const makeChef = (x, y, col, name) => ({ x, y, vx: 0, vy: 0, holding: null, plated: false, col, name, bob: 0 });
  const c1 = makeChef(320, 175, '#f59e0b', p1Name);
  const c2 = makeChef(560, 250, '#ec4899', coop ? p2Name : first);

  let orders = [DISHES[0], DISHES[1], DISHES[2]];
  let servedCount = 0;
  let score = 0;
  let timeLeft = Math.max(42, Math.round(65 * mkMmrDiff.timerPressureMult));
  let paused = false;
  let finished = false;
  let animT = 0;
  let lastTs = performance.now();
  let raf = null;
  let tossedItems = []; // { x, y, tx, ty, t, dish, plated, toChef }
  let puffs = [];
  let callouts = [];
  const keys = {};

  function addPuff(x, y, col, n = 10) {
    for (let i = 0; i < n; i++) {
      puffs.push({ x, y, vx: (Math.random() - 0.5) * 140, vy: -35 - Math.random() * 100, col, r: 4 + Math.random() * 4, life: 1 });
    }
  }

  function addCallout(text, x, y, col = '#fff5d6') {
    callouts.push({ text, x, y, col, life: 1.2 });
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(251,191,36,0.72);background:linear-gradient(155deg, rgba(44,20,16,0.99), rgba(18,9,20,0.99));">
      <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-gold">🍲💖 MIDNIGHT MERIENDA KITCHEN · CO-OP COOKING DASH!</span>
            <span class="tag tag-emerald">${coop ? `👨‍🍳 ${esc(p1Name)} + 👩‍🍳 ${esc(p2Name)} Together!` : `👨‍🍳 ${esc(p1Name)} + 👩‍🍳 ${esc(first)} AI Sous-Chef!`}</span>
          </div>
          <h2 style="margin-top:3px;">Cook La Paz Batchoy, Pandesal, Halo-Halo &amp; Tea Together!</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button id="mk-finish-now" class="btn btn-ghost btn-xs">✓ Close Kitchen</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:6px;">
        <div class="metric-pill">🍽️ Served: <strong id="mk-served" style="color:#9cf5d2;">0</strong></div>
        <div class="metric-pill">⭐ Tips: <strong id="mk-score" style="color:var(--gold-soft);">0</strong></div>
        <div class="metric-pill">⏱ Time: <strong id="mk-time">65s</strong></div>
        <div class="metric-pill" id="mk-orders">Orders: 🍜 🥐 🍧</div>
      </div>

      <canvas id="merienda-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:pointer;border-color:rgba(251,191,36,0.58);"></canvas>

      <div class="between" style="margin-top:8px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;">
          <button type="button" id="mk-act-btn" class="btn btn-gold btn-sm">🍳 Grab / Plate / Serve [A / SPACE]</button>
          <button type="button" id="mk-toss-btn" class="btn btn-primary btn-sm">🤝 Toss Dish to Partner! [X]</button>
        </div>
        <div id="mk-banter" class="dim" style="font-size:0.78rem;flex:1;text-align:right;min-width:220px;">
          🍲 Grab an order on the left → Garnish at 🔥 Center → Toss [X] to your partner or ring 🔔 Serve Window!
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('merienda-canvas');
  const ctx = canvas.getContext('2d');
  const servedEl = document.getElementById('mk-served');
  const scoreEl = document.getElementById('mk-score');
  const timeEl = document.getElementById('mk-time');
  const ordersEl = document.getElementById('mk-orders');
  const banterEl = document.getElementById('mk-banter');

  function updateHud() {
    if (servedEl) servedEl.textContent = String(servedCount);
    if (scoreEl) scoreEl.textContent = String(score);
    if (timeEl) timeEl.textContent = `${Math.ceil(Math.max(0, timeLeft))}s`;
    if (ordersEl) ordersEl.innerHTML = `Orders: ${orders.map((o) => `<strong>${o.icon} ${esc(o.name)}</strong>`).join(' · ')}`;
  }

  function finish() {
    if (finished) return;
    finished = true;
    cleanupCoupleCoopGame();
    const won = servedCount >= mkGoalDishes;
    const pct = Math.min(100, Math.max(54, Math.round(52 + servedCount * 8 + Math.min(16, score / 90))));
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      streak: servedCount,
      coopBonus: true,
      won,
      outcomeSummary: `Served ${servedCount} Fresh Merienda Dishes Together · ${score} Tips`,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  function interactChef(chef) {
    if (finished || paused) return;
    const near = stations.reduce((best, st) => {
      const d = Math.hypot(chef.x - st.x, chef.y - st.y);
      return d < 92 && (!best || d < best.d) ? { st, d } : best;
    }, null)?.st;
    if (!near) return;

    if (near.kind === 'source') {
      chef.holding = near.dish;
      chef.plated = false;
      const d = DISHES.find((x) => x.id === near.dish);
      addPuff(near.x, near.y, d.col, 10);
      addCallout(`${d.icon} Grabbed!`, chef.x, chef.y - 26, '#fff5d6');
      audio.playClick();
    } else if (near.kind === 'prep' && chef.holding && !chef.plated) {
      chef.plated = true;
      score += 35;
      addPuff(near.x, near.y, '#ffd996', 14);
      addCallout('✨ GARNISHED!', near.x, near.y - 28, '#ffd996');
      banterEl.textContent = `🔥 ${chef.name} garnished it with love! Press [X] to toss to your partner or bring to 🔔 Serve!`;
      audio.playSpark();
      updateHud();
    } else if (near.kind === 'serve' && chef.holding) {
      const idx = orders.findIndex((o) => o.id === chef.holding);
      const d = DISHES.find((x) => x.id === chef.holding);
      const pts = (idx >= 0 ? 150 : 75) + (chef.plated ? 70 : 0);
      score += pts;
      servedCount += 1;
      if (idx >= 0) {
        orders.splice(idx, 1);
        orders.push(DISHES[Math.floor(Math.random() * DISHES.length)]);
      }
      chef.holding = null;
      chef.plated = false;
      addPuff(near.x, near.y, '#38d399', 20);
      addCallout(`🔔 +${pts} NAMIT GID!`, near.x - 30, near.y - 30, '#9cf5d2');
      banterEl.textContent = `💖 ${chef.name} served fresh ${d.icon} ${d.name} (+${pts} Tips)!`;
      audio.playSuccess();
      screenAuraFlash('gold');
      updateHud();
    }
  }

  function tossToPartner(fromChef, toChef) {
    if (finished || paused || !fromChef.holding) return;
    tossedItems.push({
      x: fromChef.x,
      y: fromChef.y,
      sx: fromChef.x,
      sy: fromChef.y,
      t: 0,
      dish: fromChef.holding,
      plated: fromChef.plated,
      toChef
    });
    fromChef.holding = null;
    fromChef.plated = false;
    score += 45;
    addCallout('🤝 CO-OP PASS +45!', (fromChef.x + toChef.x) / 2, (fromChef.y + toChef.y) / 2 - 30, '#ff9ec4');
    banterEl.textContent = `🤝 ${fromChef.name} tossed the dish cleanly across the counter to ${toChef.name}!`;
    audio.playSpark();
    updateHud();
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_merienda_kitchen',
    gameTitle: 'Midnight Merienda Kitchen (Co-Op Cooking)',
    charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountMeriendaKitchenGame(container, opts),
    onTeamBoost: (pulse) => {
      if (finished) return;
      servedCount += 1;
      score += 200;
      addCallout('🍲 CO-OP FEAST +200!', W / 2, H / 2, '#ffd996');
      banterEl.textContent = `🤝 ${pulse?.fromName || p2Name} served a VIP Merienda Platter (+200 Tips)!`;
      updateHud();
    }
  });

  document.getElementById('mk-act-btn')?.addEventListener('click', () => interactChef(c1));
  document.getElementById('mk-toss-btn')?.addEventListener('click', () => tossToPartner(c1, c2));
  document.getElementById('mk-finish-now')?.addEventListener('click', () => finish());

  // Click/Tap directly on a station to walk smoothly & interact!
  let clickTarget = null;
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    clickTarget = {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  });

  const onKeyDown = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'p') { e.preventDefault(); container.querySelector('[data-mg-qol-pause]')?.click(); return; }
    if (k === 'r') { e.preventDefault(); mountMeriendaKitchenGame(container, opts); return; }
    keys[k] = true;
    keys[e.key] = true;
    clickTarget = null;
    if (e.code === 'Space') { e.preventDefault(); interactChef(c1); }
    else if (k === 'e' || k === 'x') { e.preventDefault(); tossToPartner(c1, c2); }
    else if (coop && e.code === 'Enter') { e.preventDefault(); interactChef(c2); }
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      const actor = coop && slot === 1 ? c2 : c1;
      const partner = actor === c1 ? c2 : c1;
      if (btn === 'PAUSE') container.querySelector('[data-mg-qol-pause]')?.click();
      else if (btn === 'A') interactChef(actor);
      else if (btn === 'X' || btn === 'B') tossToPartner(actor, partner);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: false }
  );

  function moveChef(ch, ix, iy, dt) {
    const spd = 310;
    ch.vx += (ix * spd - ch.vx) * Math.min(1, dt * 16);
    ch.vy += (iy * spd - ch.vy) * Math.min(1, dt * 16);
    ch.x = Math.max(45, Math.min(W - 45, ch.x + ch.vx * dt));
    ch.y = Math.max(52, Math.min(H - 45, ch.y + ch.vy * dt));
    if (Math.hypot(ch.vx, ch.vy) > 25) ch.bob += dt * 14;
  }

  let lastKitchenSec = -1;
  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupCoupleCoopGame(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;

    if (!paused) {
      timeLeft -= dt;
      if (timeLeft <= 0) { finish(); return; }
      const secNow = Math.ceil(timeLeft);
      if (timeEl && secNow !== lastKitchenSec) {
        lastKitchenSec = secNow;
        timeEl.textContent = `${secNow}s`;
      }

      const pad0 = gamepad.getLivePad(0);
      const pad1 = gamepad.getLivePad(1);

      let ix1 = pad0.lx || ((keys['d'] || (!coop && keys['ArrowRight']) ? 1 : 0) - (keys['a'] || (!coop && keys['ArrowLeft']) ? 1 : 0));
      let iy1 = pad0.ly || ((keys['s'] || (!coop && keys['ArrowDown']) ? 1 : 0) - (keys['w'] || (!coop && keys['ArrowUp']) ? 1 : 0));
      if (ix1 === 0 && iy1 === 0 && clickTarget) {
        const dx = clickTarget.x - c1.x;
        const dy = clickTarget.y - c1.y;
        const d = Math.hypot(dx, dy);
        if (d > 14) { ix1 = dx / d; iy1 = dy / d; }
        else { clickTarget = null; interactChef(c1); }
      }
      moveChef(c1, ix1, iy1, dt);

      const p2Active = (pad1.connected && (Math.abs(pad1.lx) > 0.05 || Math.abs(pad1.ly) > 0.05)) || (coop && (keys['ArrowLeft'] || keys['ArrowRight'] || keys['ArrowUp'] || keys['ArrowDown']));
      let ix2 = 0;
      let iy2 = 0;
      if (pad1.connected && (Math.abs(pad1.lx) > 0.05 || Math.abs(pad1.ly) > 0.05)) {
        ix2 = pad1.lx;
        iy2 = pad1.ly;
      } else if (coop && p2Active) {
        ix2 = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
        iy2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
      } else {
        // Helpful AI Sous-Chef: plates & serves anything passed to them, or fetches order #2!
        const targetSt = c2.holding
          ? c2.plated
            ? stations.find((s) => s.id === 'serve')
            : stations.find((s) => s.id === 'prep')
          : stations.find((s) => s.dish === orders[1]?.id) || stations[0];
        const dx = targetSt.x - c2.x;
        const dy = targetSt.y - c2.y;
        const d = Math.hypot(dx, dy);
        if (d > 28) { ix2 = (dx / d) * 0.72; iy2 = (dy / d) * 0.72; }
        else interactChef(c2);
      }
      moveChef(c2, ix2, iy2, dt);

      // Update Tossed Dishes Arc!
      for (let i = tossedItems.length - 1; i >= 0; i--) {
        const ti = tossedItems[i];
        ti.t += dt * 2.8;
        ti.x = ti.sx + (ti.toChef.x - ti.sx) * ti.t;
        ti.y = ti.sy + (ti.toChef.y - ti.sy) * ti.t - Math.sin(ti.t * Math.PI) * 55;
        if (ti.t >= 1) {
          ti.toChef.holding = ti.dish;
          ti.toChef.plated = ti.plated;
          addPuff(ti.toChef.x, ti.toChef.y, '#ff9ec4', 10);
          tossedItems.splice(i, 1);
        }
      }
    }

    // Draw Cozy Warm Pastel Iloilo Café Kitchen Floor + Hanging Fairy Lights!
    const kBg = ctx.createLinearGradient(0, 0, 0, H);
    kBg.addColorStop(0, '#3a1d24');
    kBg.addColorStop(1, '#231018');
    ctx.fillStyle = kBg;
    ctx.fillRect(0, 0, W, H);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 18; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,226,188,0.08)' : 'rgba(255,172,200,0.045)';
        ctx.beginPath();
        ctx.roundRect(c * 48 + 2, r * 48 + 2, 44, 44, 6);
        ctx.fill();
      }
    }
    // Cozy wood counter mat under the kitchen
    ctx.strokeStyle = 'rgba(254, 215, 170, 0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(14, 18, W - 28, H - 32, 18);
    ctx.stroke();
    drawFairyLightGarland(ctx, 26, W - 26, 8, animT, 14);
    drawSakuraPetals(ctx, W, H, animT, 6, 0.22);

    // Draw Hand-Illustrated Merienda Cafe Stations!
    stations.forEach((st) => {
      const isNeeded = st.kind === 'source' && orders.some((o) => o.id === st.dish);
      const pulse = isNeeded ? 1 + Math.sin(animT * 5) * 0.04 : 1;
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.scale(pulse, pulse);

      const sg = ctx.createLinearGradient(0, -38, 0, 38);
      sg.addColorStop(0, '#4f2732');
      sg.addColorStop(1, '#2b131d');
      if (isNeeded) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
        ctx.beginPath(); ctx.roundRect(-57, -41, 114, 82, 20); ctx.fill();
      }
      ctx.fillStyle = sg;
      ctx.strokeStyle = isNeeded ? '#fef08a' : st.col;
      ctx.lineWidth = isNeeded ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.roundRect(-52, -36, 104, 72, 16);
      ctx.fill();
      ctx.stroke();

      // Cozy cream tabletop coaster inside each station
      ctx.fillStyle = 'rgba(255, 245, 232, 0.1)';
      ctx.beginPath();
      ctx.roundRect(-44, -28, 88, 42, 10);
      ctx.fill();

      if (st.kind === 'source') {
        drawCuteMeriendaDish(ctx, st.dish, 0, -7, 0.92, animT, false);
      } else if (st.kind === 'prep') {
        // Cozy wooden plating board with dancing golden sparkles!
        ctx.fillStyle = '#b45309';
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-24, -18, 48, 24, 7);
        ctx.fill();
        ctx.stroke();
        drawSparkleStar(ctx, -10, -8, 6.5, '#fef08a', animT * 3);
        drawSparkleStar(ctx, 10, -4, 5.5, '#fbcfe8', -animT * 3.5);
        drawCuteHeart(ctx, 0, -16, 6.5, '#fb7185', '#fff', false);
      } else {
        // Glossy Brass Serving Bell!
        const bg = ctx.createRadialGradient(-5, -12, 2, 0, -4, 20);
        bg.addColorStop(0, '#fefce8');
        bg.addColorStop(0.55, '#facc15');
        bg.addColorStop(1, '#b45309');
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, -1, 16, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.roundRect(-20, -1, 40, 6, 3);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, -19, 3.8, 0, Math.PI * 2);
        ctx.fill();
        if (c1.holding || c2.holding) {
          drawSparkleStar(ctx, 20, -18, 7, '#34d399', animT * 5);
        }
      }

      drawOutlinedCallout(ctx, st.label, 0, 26, '#fff8ed', 10, 1, 1);
      ctx.restore();
    });

    // Draw Adorable Blushing Chibi Chefs with Fluffy White Chef Toques!
    drawCuteChibiChef(ctx, c2, true, animT);
    drawCuteChibiChef(ctx, c1, false, animT);

    // Tossed Illustrated Dishes Arcing Across the Counter!
    tossedItems.forEach((ti) => {
      drawSparkleStar(ctx, ti.x - 14, ti.y + 8, 5.5, '#fef08a', animT * 8);
      drawCuteMeriendaDish(ctx, ti.dish, ti.x, ti.y, 0.95, animT, ti.plated);
    });

    puffs = puffs.filter((p) => p.life > 0.04);
    puffs.forEach((p, idx) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 2.0;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      if (idx % 2 === 0) {
        drawCuteHeart(ctx, p.x, p.y, p.r * 1.4, p.col, '#ffffff', false);
      } else {
        drawSparkleStar(ctx, p.x, p.y, p.r * 1.5, '#fef08a', animT * 5 + idx);
      }
      ctx.restore();
    });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => {
      co.y -= dt * 34;
      co.life -= dt * 1.05;
      drawOutlinedCallout(ctx, co.text, co.x, co.y, co.col, 16, 1 + Math.sin(co.life * Math.PI) * 0.1, Math.min(1, co.life * 1.2));
    });

    if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ KITCHEN PAUSED', subtitle: 'Press [P] to Resume · [R] to Restart', accent: '#fbbf24' });
    }
    raf = requestAnimationFrame(frame);
  }

  updateHud();
  raf = requestAnimationFrame(frame);
  activeCoupleGameCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    unbindQol();
  };
}

// =========================================================================
// 3. 🌌💞 HEARTBEAT HARMONY — STARLIT ORBIT SYNC + REAL COUPLE PROMPTS!
// =========================================================================
const COUPLE_CLOSENESS_PROMPTS = [
  '💖 Tell your wife one small thing she did this week that made you secretly proud of her!',
  '💋 Quick Pause Reward: Give each other a warm 3-second forehead or cheek kiss before the next star!',
  '🇵🇭 Dream Date Pick: Would you rather walk the Iloilo Esplanade at sunset, watch fireworks in Orlando, or watch sunset domes in Santorini?',
  '🩺 Nurse Appreciation: Tell her one reason her caring heart amazes you every single day!',
  '😂 Inside Joke Check: Name a moment from your life together that still makes you both laugh out loud!',
  '🎶 Duet Dare: Hum or sing 4 seconds of your favorite gospel or OPM love song together right now!',
  '🤝 Hold hands for the next star constellation—see if you can still nail the sync together!',
  '🌟 Share one little thing your partner can do tomorrow to make your day feel lighter and happier!',
  '🍜 Midnight Craving Vote: Hot La Paz Batchoy, crispy Pandesal & coffee, or Halo-Halo right now?',
  '💌 Say "Palangga ta gid ka" (or "I love you so much") while looking straight into her eyes!'
];

export function mountHeartbeatHarmonyGame(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', skillCalibration = null, onComplete } = opts;
  cleanupCoupleCoopGame();
  const hhMmrDiff = getUniversalMmrDifficulty(skillCalibration?.mmr || 1000);
  const hhRingRadius = Math.max(36, Math.round(54 / Math.sqrt(hhMmrDiff.enemySpeedMult)));

  const first = (charDef?.name || 'Marisol').split(' ')[0];
  const W = 860;
  const H = 410;

  const orb1 = { x: W * 0.34, y: H * 0.5, trail: [] };
  const orb2 = { x: W * 0.66, y: H * 0.5, trail: [] };
  let target = { x: W * 0.5, y: H * 0.5, r: hhRingRadius, pulse: 0 };
  let syncs = 0;
  const GOAL_SYNCS = Math.max(5, Math.min(12, Math.round(7 * (0.82 + hhMmrDiff.skill * 0.48))));
  let score = 0;
  let animT = 0;
  let paused = false;
  let finished = false;
  let lastTs = performance.now();
  let raf = null;
  let sparks = [];
  let promptIdx = Math.floor(Math.random() * COUPLE_CLOSENESS_PROMPTS.length);
  const keys = {};

  function nextConstellation() {
    target = {
      x: 150 + Math.random() * (W - 300),
      y: 95 + Math.random() * (H - 190),
      r: hhRingRadius,
      pulse: 1
    };
  }

  function spawnHeartBurst(x, y) {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      // Parametric heart shape burst!
      const hx = 16 * Math.pow(Math.sin(a), 3);
      const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      sparks.push({ x, y, vx: hx * 11, vy: hy * 11, col: i % 2 === 0 ? '#ffd996' : '#ff7eb6', size: 4.5, life: 1.25 });
    }
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(255,126,182,0.75);background:radial-gradient(circle at top, rgba(64,18,58,0.98), rgba(10,6,22,0.99));">
      <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-crimson">🌌💞 HEARTBEAT HARMONY · COUPLE CLOSENESS CO-OP!</span>
            <span class="tag tag-gold">Bring Your Two Orbs Together Inside Each Star Ring &amp; Press [A]!</span>
          </div>
          <h2 style="margin-top:3px;">Weave a Starlight Constellation Together</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button id="hh-finish-now" class="btn btn-ghost btn-xs">✓ Finish</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:6px;">
        <div class="metric-pill">💞 Heart Syncs: <strong id="hh-syncs" style="color:#ff9ec4;">0 / ${GOAL_SYNCS}</strong></div>
        <div class="metric-pill">✨ Bond Glow: <strong id="hh-score" style="color:var(--gold-soft);">0</strong></div>
      </div>

      <canvas id="harmony-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:pointer;border-color:rgba(255,148,200,0.62);"></canvas>

      <div class="mini-card between" style="margin-top:8px;gap:12px;border-color:rgba(255,148,200,0.62);background:rgba(48,14,46,0.92);padding:10px 14px;">
        <div id="hh-prompt" style="flex:1;font-size:0.9rem;color:#fff4fa;font-weight:600;line-height:1.45;">
          ✨ Guide both glowing orbs into the golden star ring and press <strong>[A] / Click / SPACE</strong> to unlock your first Couple Moment!
        </div>
        <button id="hh-sync-btn" class="btn btn-gold btn-sm">💖 Pulse Heart Sync [A]</button>
      </div>
    </div>
  `;

  const canvas = document.getElementById('harmony-canvas');
  const ctx = canvas.getContext('2d');
  const syncsEl = document.getElementById('hh-syncs');
  const scoreEl = document.getElementById('hh-score');
  const promptEl = document.getElementById('hh-prompt');

  function finish() {
    if (finished) return;
    finished = true;
    cleanupCoupleCoopGame();
    const won = syncs >= 3;
    const pct = Math.min(100, Math.max(60, Math.round(58 + (syncs / GOAL_SYNCS) * 42)));
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      streak: syncs,
      coopBonus: true,
      won,
      outcomeSummary: `Completed ${syncs}/${GOAL_SYNCS} Starlight Heart Syncs · ${score} Bond Glow`,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  function triggerHeartSync() {
    if (finished || paused) return;
    const d1 = Math.hypot(orb1.x - target.x, orb1.y - target.y);
    const d2 = Math.hypot(orb2.x - target.x, orb2.y - target.y);
    if (d1 < target.r + 36 && d2 < target.r + 36) {
      syncs += 1;
      score += 180;
      spawnHeartBurst(target.x, target.y);
      audio.playSuccess();
      gamepad.rumble('romance');
      screenAuraFlash('romance');
      const prompt = COUPLE_CLOSENESS_PROMPTS[promptIdx % COUPLE_CLOSENESS_PROMPTS.length];
      promptIdx += 1;
      if (promptEl) promptEl.textContent = prompt;
      if (syncsEl) syncsEl.textContent = `${syncs} / ${GOAL_SYNCS}`;
      if (scoreEl) scoreEl.textContent = String(score);
      if (syncs >= GOAL_SYNCS) {
        burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 32);
        setTimeout(finish, 900);
        return;
      }
      nextConstellation();
    } else {
      audio.playTone(300, 0.08, 'sine', 0.08);
      if (promptEl) promptEl.textContent = '✨ Glide a little closer to the golden star ring so both orbs meet together!';
    }
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_heartbeat_harmony',
    gameTitle: 'Heartbeat Harmony (Couple Closeness Co-Op)',
    charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountHeartbeatHarmonyGame(container, opts),
    onTeamBoost: () => {
      orb1.x = target.x - 10;
      orb1.y = target.y;
      orb2.x = target.x + 10;
      orb2.y = target.y;
      triggerHeartSync();
    }
  });

  document.getElementById('hh-sync-btn')?.addEventListener('click', triggerHeartSync);
  document.getElementById('hh-finish-now')?.addEventListener('click', finish);

  canvas.addEventListener('pointermove', (e) => {
    const pt = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    orb1.x = pt.x;
    orb1.y = pt.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const pt = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    orb1.x = pt.x;
    orb1.y = pt.y;
    triggerHeartSync();
  });

  const onKeyDown = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    keys[k] = true;
    keys[e.key] = true;
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); triggerHeartSync(); }
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'A' || btn === 'X') triggerHeartSync();
      else if (btn === 'PAUSE') container.querySelector('[data-mg-qol-pause]')?.click();
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: false }
  );

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupCoupleCoopGame(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = !Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw);
    lastTs = ts;
    animT += dt;

    if (!paused) {
      const pad0 = gamepad.getLivePad(0);
      const pad1 = gamepad.getLivePad(1);
      const spd = 340;
      const ix1 = pad0.lx || ((keys['d'] || (!coop && keys['ArrowRight']) ? 1 : 0) - (keys['a'] || (!coop && keys['ArrowLeft']) ? 1 : 0));
      const iy1 = pad0.ly || ((keys['s'] || (!coop && keys['ArrowDown']) ? 1 : 0) - (keys['w'] || (!coop && keys['ArrowUp']) ? 1 : 0));
      orb1.x = Math.max(24, Math.min(W - 24, orb1.x + ix1 * spd * dt));
      orb1.y = Math.max(24, Math.min(H - 24, orb1.y + iy1 * spd * dt));

      const p2Human = (pad1.connected && (Math.abs(pad1.lx) > 0.05 || Math.abs(pad1.ly) > 0.05)) || (coop && (keys['ArrowLeft'] || keys['ArrowRight'] || keys['ArrowUp'] || keys['ArrowDown']));
      if (pad1.connected && (Math.abs(pad1.lx) > 0.05 || Math.abs(pad1.ly) > 0.05)) {
        orb2.x = Math.max(24, Math.min(W - 24, orb2.x + pad1.lx * spd * dt));
        orb2.y = Math.max(24, Math.min(H - 24, orb2.y + pad1.ly * spd * dt));
      } else if (coop && p2Human) {
        const ix2 = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
        const iy2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        orb2.x = Math.max(24, Math.min(W - 24, orb2.x + ix2 * spd * dt));
        orb2.y = Math.max(24, Math.min(H - 24, orb2.y + iy2 * spd * dt));
      } else {
        // Gentle Romantic AI Partner glides lovingly toward the star ring to meet you!
        orb2.x += (target.x - orb2.x) * Math.min(1, dt * 2.4);
        orb2.y += (target.y - orb2.y) * Math.min(1, dt * 2.4);
      }

      orb1.trail.push({ x: orb1.x, y: orb1.y });
      if (orb1.trail.length > 18) orb1.trail.shift();
      orb2.trail.push({ x: orb2.x, y: orb2.y });
      if (orb2.trail.length > 18) orb2.trail.shift();
    }

    // Dreamy Aurora Starlight Nebula Canvas with Twinkling 4-Point Stars & Petals!
    const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.68);
    bg.addColorStop(0, '#3e165c');
    bg.addColorStop(0.55, '#1e0b36');
    bg.addColorStop(1, '#0b0518');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Swaying pastel aurora ribbon waves!
    ctx.save();
    ctx.globalAlpha = 0.22;
    const aur = ctx.createLinearGradient(0, 40, W, H - 60);
    aur.addColorStop(0, '#ff7eb6');
    aur.addColorStop(0.5, '#fde047');
    aur.addColorStop(1, '#c084fc');
    ctx.strokeStyle = aur;
    ctx.lineWidth = 42;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 40) {
      const y = H * 0.45 + Math.sin(x * 0.008 + animT * 1.1) * 52;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < 36; i++) {
      const sx = (i * 97 + 23) % W;
      const sy = (i * 61 + 17) % H;
      const sz = 2.4 + Math.sin(animT * 2.6 + i) * 1.6;
      drawSparkleStar(ctx, sx, sy, Math.max(1, sz), i % 2 === 0 ? '#fef9c3' : '#fbcfe8', animT * 0.5 + i);
    }
    drawSakuraPetals(ctx, W, H, animT, 8, 0.28);

    // Glowing Love Thread connecting both Starlight Sprites!
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 217, 150, 0.38)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(orb1.x, orb1.y);
    ctx.lineTo(orb2.x, orb2.y);
    ctx.stroke();
    ctx.setLineDash([]);
    drawCuteHeart(ctx, (orb1.x + orb2.x) / 2, (orb1.y + orb2.y) / 2, 7.5 + Math.sin(animT * 6) * 1.2, '#ff7eb6', '#ffffff', false);
    ctx.restore();

    // Blooming Constellation Heart-Lotus Mandala Ring!
    const bothIn = Math.hypot(orb1.x - target.x, orb1.y - target.y) < target.r + 36 && Math.hypot(orb2.x - target.x, orb2.y - target.y) < target.r + 36;
    const ringR = target.r + Math.sin(animT * 5) * 4;
    ctx.save();
    ctx.translate(target.x, target.y);
    ctx.rotate(animT * (bothIn ? 0.9 : 0.35));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.fillStyle = bothIn ? 'rgba(110, 231, 183, 0.25)' : 'rgba(255, 200, 228, 0.16)';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * ringR * 0.88, Math.sin(a) * ringR * 0.88, 13, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = bothIn ? 'rgba(52, 211, 153, 0.28)' : 'rgba(255, 217, 150, 0.24)';
    ctx.lineWidth = bothIn ? 12 : 8;
    ctx.beginPath(); ctx.arc(target.x, target.y, ringR, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = bothIn ? '#34d399' : '#ffd996';
    ctx.lineWidth = bothIn ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(target.x, target.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    if (bothIn) {
      drawCuteHeart(ctx, target.x, target.y, 18 + Math.sin(animT * 8) * 2.5, '#ff6ba8', '#ffffff', true);
      drawOutlinedCallout(ctx, 'PRESS [A] 💖', target.x, target.y + ringR + 18, '#9cf5d2', 12, 1, 1);
    } else {
      drawSparkleStar(ctx, target.x, target.y, 16 + Math.sin(animT * 5) * 2, '#fef08a', animT);
    }
    ctx.restore();

    // Twin Adorable Winged Chibi Starlight Sprites!
    drawCuteStarSprite(ctx, orb1, '#fde047', '#d97706', p1Name.slice(0, 8), false, animT);
    drawCuteStarSprite(ctx, orb2, '#ff85c0', '#be185d', (coop ? p2Name : first).slice(0, 8), true, animT);

    // Sculpted Heart & Starlight Burst!
    sparks = sparks.filter((s) => s.life > 0.04);
    sparks.forEach((s, idx) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 1.15;
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      if (idx % 2 === 0) {
        drawCuteHeart(ctx, s.x, s.y, s.size * 1.8, s.col, '#ffffff', false);
      } else {
        drawSparkleStar(ctx, s.x, s.y, s.size * 2, '#fef08a', animT * 5 + idx);
      }
      ctx.restore();
    });

    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeCoupleGameCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    unbindQol();
  };
}
