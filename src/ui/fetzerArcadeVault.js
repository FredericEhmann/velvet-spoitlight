// Velvet & Spotlight — 🕹️ FETZER MEGA ARCADE VAULT (60fps Kawaii-Evil 2v2 Action Suite!)
//   1. 🏎️🌈 Fetzer Kart 3D Split-Screen 2v2 (re-exported from ./kartAndSkate3d.js)
//   2. 🛹🔥 THPS3 3D Split-Screen 2v2 Skatepark (re-exported from ./kartAndSkate3d.js)
//   3. 🦇✨ Vampire Velvet Survivors 2v2 (Individual Player HP, Auto-Revive Bubbles, Dual Garlic & Orbiting Hearts!)
//   4. 🚀⚡ Fetzer Infantry Ambush 2v2 (Kinetic Wall-Bounce Speed Boosts, Individual Floating HP Bars & Twin-Stick 360° Aim!)
//   5. ⚡🏒 Speedball 2 Velvet Arena 2v2 (Big Metallic Field, 2v2 Fighting/Tackling, Wall Stars, Bounce Domes & Automatic Goalies!)
//   6. 📱🚫 Avoiding Memes 2v2 (Illustrated Cartoon Meme Hazards vs Evil Influencer Duo + Individual Sanity Hearts!)

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { mapClientToCanvas } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getArenaAiProfile } from '../engine/teamArenaMmr.js';
import { getActiveP2SeatBadge, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  drawCuteFace,
  drawCuteHeart,
  drawKawaiiAccessory,
  drawKawaiiCloud,
  drawOutlinedCallout,
  drawSakuraPetals,
  drawShockwaveRing,
  drawSparkleStar
} from './kawaiiArcadeArt.js';
import { cleanupKartAndSkate3d, mountFetzerKart2v2, mountFetzerSkatepark } from './kartAndSkate3d.js';

export { mountFetzerKart2v2, mountFetzerSkatepark };

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let activeFetzerCleanup = null;
let activeFetzerUnsubP2 = null;
export function cleanupFetzerVault() {
  cleanupKartAndSkate3d();
  gamepad.setMinigameHandler(null);
  if (typeof activeFetzerUnsubP2 === 'function') {
    try { activeFetzerUnsubP2(); } catch {}
    activeFetzerUnsubP2 = null;
  }
  if (typeof activeFetzerCleanup === 'function') {
    try { activeFetzerCleanup(); } catch {}
    activeFetzerCleanup = null;
  }
}

function vaultNavRibbon(activeId, charId) {
  const tabs = [
    ['fetzer_kart', '🏎️ 3D Kart 2v2'],
    ['fetzer_skate', '🛹 3D THPS3 2v2'],
    ['fetzer_hangtime', '⚡ Speedball 2'],
    ['fetzer_ambush', '🚀 Ambush 2v2'],
    ['fetzer_memes', '📱 Memes 2v2'],
    ['fetzer_vampire', '🦇 Survivors 2v2'],
    ['fetzer_olymp_cards', '🏛️ Olymp Cards'],
    ['fetzer_tictacno', '❌ Tic-Tac-NO!'],
    ['fetzer_chess_br', '♟️ Chess BR'],
    ['fetzer_family_home', '🏠 Family Home']
  ];
  return `
    <div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:6px;">
      ${tabs
        .map(
          ([id, lbl]) =>
            `<button type="button" class="btn ${id === activeId ? 'btn-gold' : 'btn-ghost'} btn-xs" data-play-arcade="${id}:${esc(charId || 'graxdre')}" data-force-live-mg="1" style="padding:3px 8px;font-size:0.7rem;">${lbl}</button>`
        )
        .join('')}
    </div>`;
}

// Crisp glossy floating Individual HP Bar helper (used across Infantry Ambush, Speedball 2, Memes & Survivors!)
function drawGlossyHpBar(ctx, x, y, hp, maxHp, isBlue, label = '') {
  const w = 52;
  const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.fillStyle = 'rgba(8, 6, 18, 0.84)';
  ctx.strokeStyle = isBlue ? 'rgba(156, 245, 210, 0.72)' : 'rgba(253, 164, 175, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y, w, 8, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isBlue ? (pct > 0.35 ? '#34d399' : '#facc15') : '#fb7185';
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 1.5, y + 1.5, Math.max(2, (w - 3) * pct), 5, 2.5);
  ctx.fill();
  if (label) {
    drawOutlinedCallout(ctx, `${label} ${Math.round(hp)}`, x, y - 8, isBlue ? '#fef9c3' : '#fecdd3', 9.5, 1, 1);
  }
}

// =========================================================================
// 2. 🦇✨ VAMPIRE VELVET SURVIVORS 2v2 — INDIVIDUAL HP & AUTO-REVIVE BUBBLES!
// =========================================================================
export function mountVampireVelvet2v2(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', onComplete } = opts;
  cleanupFetzerVault();
  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const W = 860;
  const H = 420;

  const MAX_VAMP_HP = 140;
  const p1 = { x: W * 0.44, y: H * 0.5, hp: MAX_VAMP_HP, maxHp: MAX_VAMP_HP, energy: 100, downed: false, reviveT: 0, invulnT: 0, col: '#f59e0b', name: p1Name };
  const p2 = { x: W * 0.56, y: H * 0.5, hp: MAX_VAMP_HP, maxHp: MAX_VAMP_HP, energy: 100, downed: false, reviveT: 0, invulnT: 0, col: '#ec4899', name: coop ? p2Name : first };
  let foes = [];
  let gems = [];
  let shots = [];
  let novaRings = [];
  let lvl = 1;
  let xp = 0;
  let xpNeed = 6;
  let orbCount = 2;
  let garlicR = 54;
  let kills = 0;
  let timeLeft = 55;
  let fireCd = 0;
  let spawnCd = 0.5;
  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  let lastHudSig = '';
  const keys = {};

  function triggerVampNova(caster = p1) {
    if (finished || paused || !caster || caster.downed || caster.energy < 35) return;
    caster.energy = Math.max(0, caster.energy - 35);
    caster.hp = Math.min(MAX_VAMP_HP, caster.hp + 18);
    novaRings.push({ x: caster.x, y: caster.y, r: 16, maxR: 155, life: 1 });
    foes.forEach((f) => {
      if (Math.hypot(f.x - caster.x, f.y - caster.y) < 155) f.hp -= 55;
    });
    audio.playArcadeFoley('hyper_beam');
    screenPunch();
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(192,132,252,0.75);background:linear-gradient(155deg, rgba(28,10,44,0.99), rgba(10,6,20,0.99));">
      <div class="between" style="margin-bottom:5px;gap:8px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-violet">🦇✨ VAMPIRE VELVET SURVIVORS 2v2 · DUAL SURVIVOR CO-OP!</span>
          <h2 style="margin-top:3px;">Survive the Cute-Evil Shadow Swarm Together!</h2>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>
      ${vaultNavRibbon('fetzer_vampire', charDef?.id)}
      ${renderMgQolToolbarHtml()}
      <div class="mg-hud" style="margin-bottom:6px;">
        <div class="metric-pill">💖 P1 HP: <strong id="vs-p1hp" style="color:#9cf5d2;">140</strong> · ⚡<strong id="vs-eng" style="color:var(--gold-soft);">100%</strong></div>
        <div class="metric-pill">🎀 P2 HP: <strong id="vs-p2hp" style="color:#fbcfe8;">140</strong></div>
        <div class="metric-pill">⭐ Lv.<strong id="vs-lvl" style="color:var(--gold-soft);">1</strong> (Orbitals: <strong id="vs-orb">2</strong>)</div>
        <div class="metric-pill">🦇 Defeated: <strong id="vs-k">0</strong></div>
        <div class="metric-pill">⏱ Survive: <strong id="vs-t">55s</strong></div>
      </div>
      <canvas id="vamp-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:pointer;border-color:rgba(192,132,252,0.62);"></canvas>
      <div class="between" style="margin-top:6px;gap:6px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;">
          <button id="vs-nova" class="btn btn-gold btn-xs">🌟 Starlight Nova [A / Space · 35⚡]</button>
          <span class="dim" style="font-size:0.72rem;">Individual HP! Stand near a downed partner's bubble to fast-revive — only defeated if BOTH fall!</span>
        </div>
        <button id="vs-wrap" class="btn btn-ghost btn-xs">✓ Extract</button>
      </div>
    </div>
  `;

  const canvas = document.getElementById('vamp-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const p1hpEl = document.getElementById('vs-p1hp');
  const p2hpEl = document.getElementById('vs-p2hp');
  const engEl = document.getElementById('vs-eng');
  const lvlEl = document.getElementById('vs-lvl');
  const orbEl = document.getElementById('vs-orb');
  const kEl = document.getElementById('vs-k');
  const tEl = document.getElementById('vs-t');

  function finish() {
    if (finished) return;
    finished = true;
    cleanupFetzerVault();
    const won = !p1.downed || !p2.downed;
    const pct = Math.min(100, Math.max(44, Math.round((won ? 62 : 44) + kills * 1.3 + lvl * 4)));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 24);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Survived the Shadow Swarm together at Lv.${lvl} with ${kills} bats defeated!`
        : `Both survivors fell after ${kills} defeats — pop Starlight Nova [A] to heal & clear bats!`,
      streak: kills,
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'fetzer_vampire', gameTitle: 'Vampire Velvet Survivors 2v2', charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountVampireVelvet2v2(container, opts),
    onTeamBoost: () => {
      [p1, p2].forEach((pl) => {
        pl.downed = false;
        pl.reviveT = 0;
        pl.hp = MAX_VAMP_HP;
        pl.energy = 100;
        pl.invulnT = 1.2;
        triggerVampNova(pl);
      });
    }
  });
  document.getElementById('vs-nova')?.addEventListener('click', () => triggerVampNova(p1));
  document.getElementById('vs-wrap')?.addEventListener('click', finish);

  let dragPos = null;
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons === 0 && e.pointerType === 'touch') return;
    dragPos = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
  });
  const onKeyDown = (e) => {
    keys[e.key.toLowerCase()] = true; keys[e.key] = true; dragPos = null;
    if (e.code === 'Space') { e.preventDefault(); triggerVampNova(p1); }
    if (e.key.startsWith('Arrow')) p2HumanTs = performance.now();
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  gamepad.setMinigameHandler((slot, btn) => {
    if (slot === 1) p2HumanTs = performance.now();
    if (btn === 'PAUSE') container.querySelector('[data-mg-qol-pause]')?.click();
    else if (btn === 'A' || btn === 'X' || btn === 'Y') triggerVampNova(slot === 1 ? p2 : p1);
  });
  activeFetzerUnsubP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    if (btn === 'A' || btn === 'X' || btn === 'Y') triggerVampNova(p2);
  });

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupFetzerVault(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;

    if (!paused) {
      timeLeft -= dt;
      if (timeLeft <= 0) { finish(); return; }

      // Individual energy regen & downed bubble auto-revive (2.6× faster when alive partner stands nearby!)
      [p1, p2].forEach((pl, i) => {
        pl.invulnT = Math.max(0, pl.invulnT - dt);
        const partner = i === 0 ? p2 : p1;
        if (pl.downed) {
          const nearPartner = !partner.downed && Math.hypot(partner.x - pl.x, partner.y - pl.y) < 76;
          pl.reviveT -= dt * (nearPartner ? 2.6 : 1.0);
          if (pl.reviveT <= 0) {
            pl.downed = false;
            pl.reviveT = 0;
            pl.hp = Math.round(MAX_VAMP_HP * 0.72);
            pl.energy = Math.max(pl.energy, 45);
            pl.invulnT = 1.8;
            novaRings.push({ x: pl.x, y: pl.y, r: 12, maxR: 110, life: 1 });
            audio.playSpark();
          }
        } else {
          pl.energy = Math.min(100, pl.energy + dt * 16);
        }
      });

      if (p1.downed && p2.downed) { finish(); return; }

      const pad0 = gamepad.getLivePad(0);
      const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
      if (p2Ctrl.isHuman) p2HumanTs = performance.now();

      if (!p1.downed) {
        let ix = pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
        let iy = pad0.ly || ((keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0));
        if (ix === 0 && iy === 0 && dragPos) {
          const dx = dragPos.x - p1.x; const dy = dragPos.y - p1.y; const d = Math.hypot(dx, dy);
          if (d > 10) { ix = dx / d; iy = dy / d; }
        }
        p1.x = Math.max(24, Math.min(W - 24, p1.x + ix * 215 * dt));
        p1.y = Math.max(24, Math.min(H - 24, p1.y + iy * 215 * dt));
      }

      if (!p2.downed) {
        if (p2Ctrl.isHuman && (Math.abs(p2Ctrl.lx) > 0.08 || Math.abs(p2Ctrl.ly) > 0.08)) {
          p2.x = Math.max(24, Math.min(W - 24, p2.x + p2Ctrl.lx * 215 * dt));
          p2.y = Math.max(24, Math.min(H - 24, p2.y + p2Ctrl.ly * 215 * dt));
        } else if (p1.downed) {
          // Helpful Partner AI rushes near downed P1 bubble to fast-revive while dodging nearby bats!
          let rx = p1.x - p2.x;
          let ry = p1.y - p2.y;
          const rd = Math.hypot(rx, ry) || 1;
          rx = rd > 32 ? (rx / rd) * 185 : 0;
          ry = rd > 32 ? (ry / rd) * 185 : 0;
          foes.forEach((f) => {
            const dx = p2.x - f.x; const dy = p2.y - f.y; const d = Math.hypot(dx, dy) || 1;
            if (d < 52) { rx += (dx / d) * 145; ry += (dy / d) * 145; }
          });
          p2.x = Math.max(24, Math.min(W - 24, p2.x + rx * dt));
          p2.y = Math.max(24, Math.min(H - 24, p2.y + ry * dt));
        } else {
          p2.x += (p1.x + 54 - p2.x) * Math.min(1, dt * 3.5);
          p2.y += (p1.y - p2.y) * Math.min(1, dt * 3.5);
        }
      }

      spawnCd -= dt;
      if (spawnCd <= 0 && foes.length < 34) {
        spawnCd = Math.max(0.28, 0.9 - (55 - timeLeft) * 0.01);
        const side = Math.floor(Math.random() * 4);
        const sx = side === 0 ? -15 : side === 1 ? W + 15 : Math.random() * W;
        const sy = side === 2 ? -15 : side === 3 ? H + 15 : Math.random() * H;
        foes.push({ x: sx, y: sy, hp: 22 + lvl * 4, spd: 58 + Math.random() * 28 });
      }

      fireCd -= dt;
      if (fireCd <= 0 && foes.length > 0) {
        fireCd = Math.max(0.22, 0.52 - lvl * 0.04);
        [p1, p2].forEach((pl) => {
          if (pl.downed) return;
          const tgt = foes[0];
          const ang = Math.atan2(tgt.y - pl.y, tgt.x - pl.x);
          shots.push({ x: pl.x, y: pl.y, vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 420, dmg: 18 + lvl * 4 });
        });
      }

      const alivePlayers = [p1, p2].filter((pl) => !pl.downed);
      const orbitals = [];
      if (alivePlayers.length > 0) {
        for (let k = 0; k < orbCount; k++) {
          const a = animT * 3.8 + (k / orbCount) * Math.PI * 2;
          const host = alivePlayers[k % alivePlayers.length];
          orbitals.push({ x: host.x + Math.cos(a) * 58, y: host.y + Math.sin(a) * 58 });
        }
      }

      for (let i = foes.length - 1; i >= 0; i--) {
        const f = foes[i];
        const d1 = p1.downed ? Infinity : Math.hypot(p1.x - f.x, p1.y - f.y);
        const d2 = p2.downed ? Infinity : Math.hypot(p2.x - f.x, p2.y - f.y);
        const tgt = d1 <= d2 ? p1 : p2;
        if (!tgt.downed) {
          const dx = tgt.x - f.x; const dy = tgt.y - f.y; const d = Math.hypot(dx, dy) || 1;
          f.x += (dx / d) * f.spd * dt; f.y += (dy / d) * f.spd * dt;
        }
        if (d1 < garlicR || d2 < garlicR) f.hp -= 24 * dt;
        if (!p1.downed && p1.invulnT <= 0 && d1 < 22) {
          p1.hp = Math.max(0, p1.hp - 18 * dt);
          if (p1.hp <= 0) { p1.downed = true; p1.reviveT = 5.0; audio.playWarning(); screenPunch(); }
        }
        if (!p2.downed && p2.invulnT <= 0 && d2 < 22) {
          p2.hp = Math.max(0, p2.hp - 18 * dt);
          if (p2.hp <= 0) { p2.downed = true; p2.reviveT = 5.0; audio.playWarning(); screenPunch(); }
        }
        orbitals.forEach((ob) => { if (Math.hypot(ob.x - f.x, ob.y - f.y) < 24) f.hp -= 95 * dt; });
        if (f.hp <= 0) {
          gems.push({ x: f.x, y: f.y });
          kills += 1;
          foes.splice(i, 1);
        }
      }
      if (p1.downed && p2.downed) { finish(); return; }

      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i];
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.x < 0 || s.x > W || s.y < 0 || s.y > H) { shots.splice(i, 1); continue; }
        const hi = foes.findIndex((f) => Math.hypot(f.x - s.x, f.y - s.y) < 18);
        if (hi >= 0) { foes[hi].hp -= s.dmg; shots.splice(i, 1); }
      }

      for (let i = gems.length - 1; i >= 0; i--) {
        const g = gems[i];
        const d1 = p1.downed ? Infinity : Math.hypot(p1.x - g.x, p1.y - g.y);
        const d2 = p2.downed ? Infinity : Math.hypot(p2.x - g.x, p2.y - g.y);
        const collector = d1 <= d2 ? p1 : p2;
        const d = Math.min(d1, d2);
        if (d < 135 && !collector.downed) { g.x += (collector.x - g.x) * dt * 8; g.y += (collector.y - g.y) * dt * 8; }
        if (d < 24) {
          gems.splice(i, 1);
          xp += 1;
          if (xp >= xpNeed) {
            xp = 0; lvl += 1; xpNeed += 4;
            orbCount = Math.min(8, orbCount + 1);
            garlicR = Math.min(105, garlicR + 8);
            [p1, p2].forEach((pl) => {
              if (!pl.downed) pl.hp = Math.min(MAX_VAMP_HP, pl.hp + 28);
              else pl.reviveT = Math.max(0.1, pl.reviveT - 1.5);
            });
            audio.playSuccess();
            screenAuraFlash('gold');
          }
        }
      }

      const p1Txt = p1.downed ? `🫧 ${p1.reviveT.toFixed(1)}s` : String(Math.round(p1.hp));
      const p2Txt = p2.downed ? `🫧 ${p2.reviveT.toFixed(1)}s` : String(Math.round(p2.hp));
      const engR = Math.round(!p1.downed ? p1.energy : p2.energy);
      const sec = Math.ceil(timeLeft);
      const sig = `${p1Txt}|${p2Txt}|${engR}|${lvl}|${orbCount}|${kills}|${sec}`;
      if (sig !== lastHudSig) {
        lastHudSig = sig;
        if (p1hpEl) p1hpEl.textContent = p1Txt;
        if (p2hpEl) p2hpEl.textContent = p2Txt;
        if (engEl) engEl.textContent = `${engR}%`;
        if (lvlEl) lvlEl.textContent = String(lvl);
        if (orbEl) orbEl.textContent = String(orbCount);
        if (kEl) kEl.textContent = String(kills);
        if (tEl) tEl.textContent = `${sec}s`;
      }
    }

    // Cozy Kawaii Twilight Ballroom Carpet + Twinkling Stars & Sakura Petals (60fps!)
    ctx.fillStyle = '#23103b'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2c154a';
    for (let x = 0; x < W; x += 64) {
      for (let y = 0; y < H; y += 64) {
        if (((x + y) / 64) % 2 === 0) ctx.fillRect(x, y, 64, 64);
      }
    }
    drawSakuraPetals(ctx, W, H, animT, 8, 0.24);
    [p1, p2].forEach((pl) => {
      if (pl.downed) return;
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.34)'; ctx.fillStyle = 'rgba(74, 222, 128, 0.08)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(pl.x, pl.y, garlicR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let g = 0; g < 6; g++) {
        const ga = animT * 1.4 + (g / 6) * Math.PI * 2;
        drawSparkleStar(ctx, pl.x + Math.cos(ga) * garlicR, pl.y + Math.sin(ga) * garlicR, 4.5, '#bbf7d0', animT * 3 + g);
      }
    });
    // Optional rescue beam ONLY when one partner is actively fast-reviving a downed teammate!
    if ((p1.downed !== p2.downed) && Math.hypot(p1.x - p2.x, p1.y - p2.y) < 76) {
      ctx.save();
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.78)'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }

    novaRings = novaRings.filter((rg) => rg.life > 0.04);
    novaRings.forEach((rg) => {
      rg.life -= dt * 2.4; rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 9);
      drawShockwaveRing(ctx, rg.x, rg.y, rg.r, '#fef08a', rg.life, 4);
    });
    gems.forEach((g) => drawSparkleStar(ctx, g.x, g.y, 7, '#67e8f9', animT * 3));
    // Adorable Grumpy Chibi Plushie Bats with Flapping Wings!
    foes.forEach((f, idx) => {
      const flap = Math.sin(animT * 14 + idx) * 5;
      ctx.fillStyle = '#9f1239';
      ctx.beginPath();
      ctx.ellipse(f.x - 14, f.y - 2 + flap * 0.5, 9, 4.5, -0.35, 0, Math.PI * 2);
      ctx.ellipse(f.x + 14, f.y - 2 + flap * 0.5, 9, 4.5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e11d48'; ctx.strokeStyle = '#fecdd3'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(f.x, f.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawKawaiiAccessory(ctx, f.x, f.y - 11, 'horns', 0.62);
      drawCuteFace(ctx, f.x, f.y + 1, { blink: false, mood: 'fierce', scale: 0.55, eyeSpread: 5 });
    });
    const renderAlivePlayers = [p1, p2].filter((pl) => !pl.downed);
    if (renderAlivePlayers.length > 0) {
      for (let k = 0; k < orbCount; k++) {
        const a = animT * 3.8 + (k / orbCount) * Math.PI * 2;
        const host = renderAlivePlayers[k % renderAlivePlayers.length];
        drawCuteHeart(ctx, host.x + Math.cos(a) * 58, host.y + Math.sin(a) * 58, 10.5, '#ff7eb6', '#ffffff', true);
      }
    }
    shots.forEach((s) => drawSparkleStar(ctx, s.x, s.y, 7.5, '#fef08a', animT * 10));
    [p2, p1].forEach((pl) => {
      const isP2 = pl === p2;
      const partner = isP2 ? p1 : p2;
      if (pl.downed) {
        const pct = Math.max(0, Math.min(1, 1 - pl.reviveT / 5.0));
        const fastBoost = !partner.downed && Math.hypot(partner.x - pl.x, partner.y - pl.y) < 76;
        ctx.save();
        ctx.fillStyle = fastBoost ? 'rgba(74, 222, 128, 0.24)' : 'rgba(244, 114, 182, 0.22)';
        ctx.beginPath(); ctx.arc(pl.x, pl.y, 26, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(pl.x, pl.y, 25, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = fastBoost ? '#4ade80' : '#f472b6'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(pl.x, pl.y, 25, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = pl.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pl.x, pl.y, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawCuteFace(ctx, pl.x, pl.y + 1, { blink: true, mood: 'worried', scale: 0.68, eyeSpread: 5 });
        ctx.restore();
        drawOutlinedCallout(ctx, fastBoost ? `✨ FAST REVIVE ${pl.reviveT.toFixed(1)}s` : `🫧 REVIVE ${pl.reviveT.toFixed(1)}s`, pl.x, pl.y - 34, fastBoost ? '#86efac' : '#fbcfe8', 10.5, 1, 1);
        return;
      }
      ctx.save();
      if (pl.invulnT > 0 && Math.floor(animT * 18) % 2 === 0) ctx.globalAlpha = 0.6;
      ctx.fillStyle = pl.col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(pl.x, pl.y, 16.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.36)';
      ctx.beginPath(); ctx.ellipse(pl.x - 5, pl.y - 7, 5, 2.5, -0.35, 0, Math.PI * 2); ctx.fill();
      drawKawaiiAccessory(ctx, pl.x, pl.y - 16, isP2 ? 'bow' : 'crown', 0.85);
      drawCuteFace(ctx, pl.x, pl.y + 1, { blink: Math.sin(animT * 1.3 + (isP2 ? 2 : 0)) > 0.96, mood: 'happy', scale: 0.72, eyeSpread: 5.5 });
      ctx.restore();
      drawGlossyHpBar(ctx, pl.x, pl.y - 34, pl.hp, pl.maxHp, true, pl.name.slice(0, 6));
    });

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ SURVIVORS PAUSED', subtitle: '[Start / P] Menu', accent: '#c084fc' });
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeFetzerCleanup = () => { finished = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); unbindQol(); };
}

// =========================================================================
// 3. 🚀⚡ FETZER INFANTRY AMBUSH 2v2 — KINETIC WALL-BOUNCE SPEED BOOST + INDIVIDUAL HP!
//    Slam into glowing Neon Walls or Arena Bumpers to ricochet at MACH SPEED!
//    Crisp Glossy Floating Individual HP Bars Above ALL 4 Fighters + Twin-Stick 360° Aim!
// =========================================================================
export function mountInfantryAmbush(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'Freder', p2Name = 'GraxDRE', skillCalibration = null, onComplete } = opts;
  cleanupFetzerVault();
  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('fetzer_ambush', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000);

  const W = 880;
  const PLAY_H = 404;
  const BAR_H = 24;
  const H = PLAY_H + BAR_H;

  const MAX_IA_HP = 120;

  // Center Neon Pinball Wall-Bounce Bumpers for crazy high-speed slingshots!
  const bumpers = [
    { x: W * 0.5, y: PLAY_H * 0.28, r: 22, flash: 0 },
    { x: W * 0.5, y: PLAY_H * 0.72, r: 22, flash: 0 }
  ];

  const makeUnit = (id, team, x, y, col, name) => ({
    id, team, x, y, vx: 0, vy: 0, jetZ: 0, jetVz: 0,
    hp: MAX_IA_HP, maxHp: MAX_IA_HP, energy: 100,
    aimX: team === 'blue' ? 1 : -1, aimY: 0,
    speedMult: 1.0, bounceChain: 0, boostT: 0,
    plasmaCd: 0, rocketCd: 0, aiCd: 0.75,
    trail: [], col, name
  });

  const p1 = makeUnit('p1', 'blue', 130, PLAY_H * 0.34, '#f59e0b', p1Name);
  const p2 = makeUnit('p2', 'blue', 130, PLAY_H * 0.66, '#ec4899', partnerLabel);
  const foe = makeUnit('e1', 'red', W - 130, PLAY_H * 0.34, '#e11d48', evil1.short);
  const foe2 = makeUnit('e2', 'red', W - 130, PLAY_H * 0.66, '#9333ea', evil2.short);

  let balls = []; // Wall-Bouncing Neon Plasma Orbs!
  let rockets = [];
  let rings = [];
  let callouts = [];
  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  let lastHudSig = '';
  const keys = {};

  const firePlasma = (src, team, dx, dy) => {
    if (src.hp <= 0 || src.plasmaCd > 0) return;
    src.plasmaCd = 0.24;
    const l = Math.hypot(dx, dy) || 1;
    const bonusSpd = Math.min(220, Math.hypot(src.vx, src.vy) * 0.35);
    balls.push({
      x: src.x, y: src.y,
      vx: (dx / l) * (410 + bonusSpd), vy: (dy / l) * (410 + bonusSpd),
      team, bounces: 4, dmg: 14 + (src.bounceChain >= 2 ? 6 : 0),
      col: team === 'blue' ? '#38bdf8' : '#fb7185'
    });
    audio.playSweep({ f0: 162, f1: 40, duration: 0.14, type: 'sine', volume: team === 'blue' ? 0.38 : 0.22, cutoff: 460 });
    audio.playFilteredNoise({ duration: 0.055, freq: 720, q: 0.9, volume: team === 'blue' ? 0.2 : 0.11, filterType: 'lowpass' });
    audio.playTone(team === 'blue' ? 620 : 310, 0.05, 'triangle', 0.08);
  };

  const fireRocket = (src, team, dx, dy) => {
    if (src.hp <= 0 || src.rocketCd > 0) return;
    if (team === 'blue') {
      if (src.energy < 24) return;
      src.energy = Math.max(0, src.energy - 24);
    }
    src.rocketCd = 1.5;
    const l = Math.hypot(dx, dy) || 1;
    rockets.push({ x: src.x, y: src.y, vx: (dx / l) * 310, vy: (dy / l) * 310, team, life: 3.4 });
    audio.playSweep({ f0: 145, f1: 32, duration: 0.28, type: 'sine', volume: 0.46, cutoff: 420 });
    audio.playArcadeFoley('tennis_smash');
  };

  const trigJetOrSlam = (pl) => {
    if (finished || paused || pl.hp <= 0) return;
    if (pl.team === 'blue' && pl.energy < 14) return;
    if (pl.team === 'blue') pl.energy = Math.max(0, pl.energy - 14);
    if (pl.jetZ <= 2) { pl.jetVz = 385; }
    // Impulse thrust in aim/move direction so you can slam walls at high speed!
    const dirLen = Math.hypot(pl.aimX, pl.aimY) || 1;
    pl.vx += (pl.aimX / dirLen) * 320;
    pl.vy += (pl.aimY / dirLen) * 320;
    rings.push({ x: pl.x, y: pl.y, r: 8, maxR: 52, col: '#fef08a', life: 0.8 });
    audio.playArcadeFoley('dash_whoosh');
  };

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(56,189,248,0.78);background:linear-gradient(155deg, rgba(12,24,44,0.99), rgba(14,8,24,0.99));">
      <div class="between" style="margin-bottom:4px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-violet">🚀⚡ INFANTRY AMBUSH 2v2 · WALL-BOUNCE MACH BOOST ARENA!</span>
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
          <span class="tag tag-emerald" id="ia-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
        </div>
        <div class="row" style="gap:6px;">
          <button id="ia-wrap" class="btn btn-ghost btn-xs">✓ Wrap Match</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>
      ${vaultNavRibbon('fetzer_ambush', charDef?.id)}
      ${renderMgQolToolbarHtml()}
      <div class="mg-hud" style="margin-bottom:4px;">
        <div class="metric-pill">💖 P1 HP: <strong id="ia-p1" style="color:#9cf5d2;">120</strong> · 🎀 P2 HP: <strong id="ia-p2" style="color:#fbcfe8;">120</strong></div>
        <div class="metric-pill">⚡ Energy: <strong id="ia-eng" style="color:var(--gold-soft);">100%</strong> · 💨<strong id="ia-spd" style="color:#38bdf8;">1.0×</strong></div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">😈 Evil HP: <strong id="ia-e1" style="color:#ff85a2;">120</strong> / <strong id="ia-e2" style="color:#d8b4fe;">120</strong></div>
      </div>
      <canvas id="ambush-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:crosshair;border-color:rgba(56,189,248,0.62);"></canvas>
      <div class="between" style="margin-top:5px;">
        <div class="row" style="gap:6px;">
          <button id="ia-jet" class="btn btn-gold btn-xs">🚀 Jetpack Wall-Boost [A / Space]</button>
          <button id="ia-pl" class="btn btn-primary btn-xs">🔮 Plasma [X / R-Stick]</button>
          <button id="ia-rk" class="btn btn-gold btn-xs">🚀 Rocket [Y / E]</button>
        </div>
        <div class="dim" style="font-size:0.7rem;">Bounce off neon walls &amp; bumpers to stack high-speed Mach chains! KO both rivals to win!</div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('ambush-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const p1El = document.getElementById('ia-p1');
  const p2El = document.getElementById('ia-p2');
  const engEl = document.getElementById('ia-eng');
  const spdEl = document.getElementById('ia-spd');
  const e1El = document.getElementById('ia-e1');
  const e2El = document.getElementById('ia-e2');
  const seatEl = document.getElementById('ia-p2-seat');

  function finish() {
    if (finished) return;
    finished = true;
    cleanupFetzerVault();
    const blueTotal = Math.max(0, p1.hp) + Math.max(0, p2.hp);
    const redTotal = Math.max(0, foe.hp) + Math.max(0, foe2.hp);
    const won = redTotal <= 0 || blueTotal >= redTotal;
    const pct = Math.min(100, Math.max(44, Math.round((won ? 78 : 44) + (blueTotal / (MAX_IA_HP * 2)) * 22)));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 26);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Blue Duo won Infantry Ambush 2v2 (${Math.round(p1.hp)} & ${Math.round(p2.hp)} HP left)!`
        : `Evil Duo took the ambush (${Math.round(redTotal)} HP left) — bounce off walls for hyper-speed flanks!`,
      streak: won ? 3 : 1,
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'fetzer_ambush', gameTitle: 'Infantry Ambush 2v2', charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountInfantryAmbush(container, opts),
    onTeamBoost: () => {
      [p1, p2].forEach((pl) => { pl.hp = MAX_IA_HP; pl.energy = 100; });
    }
  });

  document.getElementById('ia-jet')?.addEventListener('click', () => trigJetOrSlam(p1));
  document.getElementById('ia-pl')?.addEventListener('click', () => firePlasma(p1, 'blue', p1.aimX, p1.aimY));
  document.getElementById('ia-rk')?.addEventListener('click', () => fireRocket(p1, 'blue', p1.aimX, p1.aimY));
  document.getElementById('ia-wrap')?.addEventListener('click', finish);
  canvas.addEventListener('pointerdown', (e) => {
    if (p1.hp <= 0) return;
    const { x: mx, y: my } = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    p1.aimX = mx - p1.x; p1.aimY = my - p1.y;
    firePlasma(p1, 'blue', p1.aimX, p1.aimY);
  });
  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true; keys[e.key] = true;
    if (e.code === 'Space') { e.preventDefault(); trigJetOrSlam(p1); }
    else if (k === 'e') fireRocket(p1, 'blue', p1.aimX, p1.aimY);
    else if (k === 'j') firePlasma(p1, 'blue', p1.aimX, p1.aimY);
    else if (e.key.startsWith('Arrow')) p2HumanTs = performance.now();
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      const actor = slot === 1 ? p2 : p1;
      if (slot === 1) p2HumanTs = performance.now();
      if (btn === 'A' || btn === 'RB') trigJetOrSlam(actor);
      else if (btn === 'X' || btn === 'RT') firePlasma(actor, 'blue', actor.aimX, actor.aimY);
      else if (btn === 'Y') fireRocket(actor, 'blue', actor.aimX, actor.aimY);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: true, suppressRightStickScroll: true }
  );
  activeFetzerUnsubP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    const tgt = [foe, foe2].find((ef) => ef.hp > 0) || foe;
    if (btn === 'A' || btn === 'RB') trigJetOrSlam(p2);
    else if (btn === 'X' || btn === 'RT') firePlasma(p2, 'blue', tgt.x - p2.x, tgt.y - p2.y);
    else if (btn === 'Y') fireRocket(p2, 'blue', tgt.x - p2.x, tgt.y - p2.y);
  });

  function stepBouncePhysics(u, ix, iy, dt) {
    u.plasmaCd = Math.max(0, u.plasmaCd - dt);
    u.rocketCd = Math.max(0, u.rocketCd - dt);
    u.boostT = Math.max(0, u.boostT - dt);
    if (u.boostT <= 0) {
      u.speedMult = Math.max(1.0, u.speedMult - dt * 0.55);
      if (u.speedMult <= 1.05) u.bounceChain = 0;
    }

    // Momentum acceleration (allows super-fast wall-bounce gliding!)
    const accel = 760 * u.speedMult;
    u.vx += ix * accel * dt;
    u.vy += iy * accel * dt;
    const drag = u.boostT > 0 ? 0.992 : 0.945;
    u.vx *= Math.pow(drag, dt * 60);
    u.vy *= Math.pow(drag, dt * 60);

    const maxSpd = 265 * u.speedMult;
    const curSpd = Math.hypot(u.vx, u.vy);
    if (curSpd > maxSpd) {
      u.vx = (u.vx / curSpd) * maxSpd;
      u.vy = (u.vy / curSpd) * maxSpd;
    }

    u.x += u.vx * dt;
    u.y += u.vy * dt;

    // KINETIC WALL-BOUNCE SPEED AMPLIFIER!!
    let bounced = false;
    if (u.x < 26) { u.x = 26; u.vx = Math.abs(u.vx) * 1.42 + 120; bounced = true; }
    else if (u.x > W - 26) { u.x = W - 26; u.vx = -(Math.abs(u.vx) * 1.42 + 120); bounced = true; }
    if (u.y < 26) { u.y = 26; u.vy = Math.abs(u.vy) * 1.42 + 120; bounced = true; }
    else if (u.y > PLAY_H - 26) { u.y = PLAY_H - 26; u.vy = -(Math.abs(u.vy) * 1.42 + 120); bounced = true; }

    // Center Neon Bumpers also launch you at high speed!
    bumpers.forEach((bm) => {
      const dx = u.x - bm.x; const dy = u.y - bm.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < bm.r + 18) {
        u.x = bm.x + (dx / d) * (bm.r + 19);
        u.y = bm.y + (dy / d) * (bm.r + 19);
        const kick = Math.max(380, curSpd * 1.45);
        u.vx = (dx / d) * kick;
        u.vy = (dy / d) * kick;
        bm.flash = 1;
        bounced = true;
      }
    });

    if (bounced && curSpd > 140) {
      u.bounceChain = Math.min(5, u.bounceChain + 1);
      u.speedMult = Math.min(2.6, 1.35 + u.bounceChain * 0.28);
      u.boostT = 2.0;
      rings.push({ x: u.x, y: u.y, r: 8, maxR: 68, col: '#38bdf8', life: 0.9 });
      if (u.team === 'blue') {
        audio.playArcadeFoley('wall_bounce');
        callouts.push({ text: `⚡ WALL-BOOST ${u.speedMult.toFixed(1)}×!`, x: u.x, y: u.y - 32, col: '#38bdf8', life: 1.0 });
      }
    }

    u.jetVz -= 840 * dt;
    u.jetZ = Math.max(0, u.jetZ + u.jetVz * dt);
    if (u.jetZ === 0) u.jetVz = 0;

    if (u.speedMult > 1.2) {
      u.trail.push({ x: u.x, y: u.y - u.jetZ * 0.45 });
      if (u.trail.length > 7) u.trail.shift();
    } else if (u.trail.length > 0) {
      u.trail.shift();
    }
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupFetzerVault(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;
    if (!paused) {
      [p1, p2, foe, foe2].forEach((u) => {
        if (u.hp > 0) u.energy = Math.min(100, u.energy + dt * 24);
      });
      bumpers.forEach((bm) => { bm.flash = Math.max(0, bm.flash - dt * 4); });
      const pad0 = gamepad.getLivePad(0);
      const pad1 = gamepad.getLivePad(1);
      const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
      if (p2Ctrl.isHuman) p2HumanTs = performance.now();

      if (p1.hp > 0) {
        const ix1 = pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
        const iy1 = pad0.ly || ((keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0));
        if (Math.hypot(pad0.rx, pad0.ry) > 0.22) {
          p1.aimX = pad0.rx; p1.aimY = pad0.ry;
          firePlasma(p1, 'blue', p1.aimX, p1.aimY);
        } else if (Math.hypot(ix1, iy1) > 0.12) {
          p1.aimX = ix1; p1.aimY = iy1;
        }
        stepBouncePhysics(p1, ix1, iy1, dt);
      }

      if (p2.hp > 0) {
        if (p2Ctrl.isHuman) {
          if (pad1.connected && Math.hypot(pad1.rx, pad1.ry) > 0.22) {
            p2.aimX = pad1.rx; p2.aimY = pad1.ry;
            firePlasma(p2, 'blue', p2.aimX, p2.aimY);
          } else if (Math.hypot(p2Ctrl.lx, p2Ctrl.ly) > 0.12) {
            p2.aimX = p2Ctrl.lx; p2.aimY = p2Ctrl.ly;
          }
          stepBouncePhysics(p2, p2Ctrl.lx, p2Ctrl.ly, dt);
        } else {
          // Smart Partner AI bounces off walls & suppresses surviving Evil Fighters!
          const aix = Math.cos(animT * 1.4) * 0.6;
          const aiy = Math.sin(animT * 2.1) * 0.85;
          stepBouncePhysics(p2, aix, aiy, dt);
          p2.aiCd -= dt;
          if (p2.aiCd <= 0) {
            p2.aiCd = Math.max(0.6, 1.3 - aiProf.skill * 0.5);
            const liveEnemy = [foe2, foe].find((ef) => ef.hp > 0);
            if (liveEnemy) firePlasma(p2, 'blue', liveEnemy.x - p2.x, liveEnemy.y - p2.y);
          }
        }
      }

      // Evil Duo bounces off walls & fights back (surviving rival can clutch 1v2)!
      const aliveBlues = [p1, p2].filter((pl) => pl.hp > 0);
      [foe, foe2].forEach((ef, eIdx) => {
        if (ef.hp <= 0) return;
        const eix = Math.sin(animT * (1.2 + eIdx * 0.4)) * 0.72;
        const eiy = Math.cos(animT * (1.7 + eIdx * 0.5)) * 0.85;
        stepBouncePhysics(ef, eix, eiy, dt);
        ef.aiCd -= dt;
        if (ef.aiCd <= 0 && aliveBlues.length > 0) {
          ef.aiCd = Math.max(0.68, 1.75 - aiProf.skill * 0.65);
          const tgt = aliveBlues[eIdx % aliveBlues.length];
          if (Math.random() < 0.75) firePlasma(ef, 'red', tgt.x - ef.x, tgt.y - ef.y + (Math.random() - 0.5) * 70);
          else fireRocket(ef, 'red', tgt.x - ef.x, tgt.y - ef.y);
        }
      });

      const handleUnitHit = (target, dmg, attackerTeam) => {
        target.hp = Math.max(0, target.hp - dmg);
        if (target.hp <= 0) {
          rings.push({ x: target.x, y: target.y, r: 10, maxR: 84, col: attackerTeam === 'blue' ? '#fef08a' : '#fb7185', life: 1.0 });
          callouts.push({
            text: attackerTeam === 'blue' ? `💥 ${target.name.slice(0, 7).toUpperCase()} KO!` : `💫 ${target.name.slice(0, 7).toUpperCase()} DOWN!`,
            x: target.x,
            y: target.y - 34,
            col: attackerTeam === 'blue' ? '#fef08a' : '#fda4af',
            life: 1.4
          });
          audio.playArcadeFoley(attackerTeam === 'blue' ? 'ko_boom' : 'bomb_boom');
          screenPunch();
        }
      };

      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 12 || b.x > W - 12) { b.vx *= -1; b.bounces -= 1; audio.playClick(); }
        if (b.y < 12 || b.y > PLAY_H - 12) { b.vy *= -1; b.bounces -= 1; audio.playClick(); }
        if (b.bounces < 0) { balls.splice(i, 1); continue; }
        if (b.team === 'blue') {
          const hitRed = [foe, foe2].find((ef) => ef.hp > 0 && Math.hypot(b.x - ef.x, b.y - ef.y) < 22);
          if (hitRed) { handleUnitHit(hitRed, b.dmg, 'blue'); balls.splice(i, 1); }
        } else if (b.team === 'red') {
          const hitBlue = [p1, p2].find((pl) => pl.hp > 0 && pl.jetZ < 24 && Math.hypot(b.x - pl.x, b.y - pl.y) < 22);
          if (hitBlue) { handleUnitHit(hitBlue, 12, 'red'); balls.splice(i, 1); }
        }
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.life -= dt;
        const pool = r.team === 'blue' ? [foe, foe2].filter((u) => u.hp > 0) : [p1, p2].filter((u) => u.hp > 0);
        const tgt = pool.sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y))[0];
        if (tgt) {
          const ang = Math.atan2(tgt.y - r.y, tgt.x - r.x);
          r.vx += Math.cos(ang) * 270 * dt; r.vy += Math.sin(ang) * 270 * dt;
        }
        const spd = Math.hypot(r.vx, r.vy) || 1;
        r.vx = (r.vx / spd) * 320; r.vy = (r.vy / spd) * 320;
        r.x += r.vx * dt; r.y += r.vy * dt;
        if (r.life <= 0) { rockets.splice(i, 1); continue; }
        if (r.team === 'blue') {
          const hitRed = [foe, foe2].find((ef) => ef.hp > 0 && Math.hypot(r.x - ef.x, r.y - ef.y) < 24);
          if (hitRed) { handleUnitHit(hitRed, 26, 'blue'); screenPunch(); rockets.splice(i, 1); }
        } else if (r.team === 'red') {
          const hitBlue = [p1, p2].find((pl) => pl.hp > 0 && pl.jetZ < 28 && Math.hypot(r.x - pl.x, r.y - pl.y) < 24);
          if (hitBlue) { handleUnitHit(hitBlue, 20, 'red'); screenPunch(); rockets.splice(i, 1); }
        }
      }

      const p1Txt = p1.hp > 0 ? String(Math.round(p1.hp)) : 'KO';
      const p2Txt = p2.hp > 0 ? String(Math.round(p2.hp)) : 'KO';
      const e1Txt = foe.hp > 0 ? String(Math.round(foe.hp)) : 'KO';
      const e2Txt = foe2.hp > 0 ? String(Math.round(foe2.hp)) : 'KO';
      const activeBlue = p1.hp > 0 ? p1 : p2;
      const eR = Math.round(activeBlue.energy);
      const spTxt = `${activeBlue.speedMult.toFixed(1)}×`;
      const seatTxt = getActiveP2SeatBadge(aiProf.mmr);
      const sig = `${p1Txt}|${p2Txt}|${e1Txt}|${e2Txt}|${eR}|${spTxt}|${seatTxt}`;
      if (sig !== lastHudSig) {
        lastHudSig = sig;
        if (p1El) p1El.textContent = p1Txt;
        if (p2El) p2El.textContent = p2Txt;
        if (engEl) engEl.textContent = `${eR}%`;
        if (spdEl) spdEl.textContent = spTxt;
        if (e1El) e1El.textContent = e1Txt;
        if (e2El) e2El.textContent = e2Txt;
        if (seatEl) seatEl.textContent = seatTxt;
      }
      const blueAliveCnt = (p1.hp > 0 ? 1 : 0) + (p2.hp > 0 ? 1 : 0);
      const redAliveCnt = (foe.hp > 0 ? 1 : 0) + (foe2.hp > 0 ? 1 : 0);
      if (blueAliveCnt === 0 || redAliveCnt === 0) { setTimeout(finish, 380); return; }
    }

    // --- RENDER KAWAII PASTEL STARLIGHT PINBALL-AMBUSH ARENA (60FPS!) ---
    ctx.fillStyle = '#1b1138'; ctx.fillRect(0, 0, W, PLAY_H);
    ctx.strokeStyle = 'rgba(251, 207, 232, 0.09)'; ctx.lineWidth = 1;
    for (let x = 44; x < W; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, PLAY_H); ctx.stroke(); }
    for (let y = 44; y < PLAY_H; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    drawSakuraPetals(ctx, W, PLAY_H, animT, 7, 0.22);
    // Cotton-Candy & Mint Kinetic Bounce-Accelerator Perimeter Cushion Walls!
    ctx.strokeStyle = '#ff7eb6'; ctx.lineWidth = 7; ctx.strokeRect(7, 7, W - 14, PLAY_H - 14);
    ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.5; ctx.strokeRect(11, 11, W - 22, PLAY_H - 22);

    // Center Squishy Kawaii Star-Candy Speed Bumpers!
    bumpers.forEach((bm) => {
      const br = bm.r + bm.flash * 5;
      ctx.fillStyle = bm.flash > 0.1 ? 'rgba(254, 240, 138, 0.32)' : 'rgba(255, 126, 182, 0.22)';
      ctx.beginPath(); ctx.arc(bm.x, bm.y, br + 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = bm.flash > 0.1 ? '#fef08a' : '#7e22ce';
      ctx.strokeStyle = '#fbcfe8'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(bm.x, bm.y, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawSparkleStar(ctx, bm.x, bm.y, 11, '#fef08a', animT * 4);
    });

    balls.forEach((b) => {
      ctx.fillStyle = b.col;
      ctx.globalAlpha = 0.28;
      ctx.beginPath(); ctx.arc(b.x, b.y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, 3.8, 0, Math.PI * 2); ctx.fill();
    });
    rockets.forEach((r) => drawOutlinedCallout(ctx, '🚀', r.x, r.y, '#fef08a', 18, 1, 1));

    // Draw All Surviving Cute Blushing Jetpack Chibis with Crown/Bow/Horns & Individual Glossy HP Bars!
    [p1, p2, foe, foe2].forEach((u) => {
      const isBlue = u.team === 'blue';
      if (u.hp <= 0) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = isBlue ? '#9cf5d2' : '#fda4af'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(u.x, u.y, 16, 0, Math.PI * 2); ctx.stroke();
        drawOutlinedCallout(ctx, `${u.name.slice(0, 6)} KO`, u.x, u.y, isBlue ? '#fef08a' : '#fda4af', 9.5, 1, 0.7);
        ctx.restore();
        return;
      }
      // Supersonic wall-bounce pastel afterimages!
      u.trail.forEach((pt, idx) => {
        ctx.fillStyle = isBlue ? `rgba(255,158,196,${((idx + 1) / u.trail.length) * 0.42})` : `rgba(251,113,133,${((idx + 1) / u.trail.length) * 0.35})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2); ctx.fill();
      });
      const drawY = u.y - u.jetZ * 0.45;
      const sc = 1 + u.jetZ / 160;
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.beginPath(); ctx.ellipse(u.x, u.y + 14, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
      if (u.jetZ > 4 || u.speedMult > 1.25) {
        drawCuteHeart(ctx, u.x, drawY + 18, 6.5, '#fef08a', '#ff7eb6', false);
      }
      ctx.save(); ctx.translate(u.x, drawY); ctx.scale(sc, sc);
      ctx.fillStyle = u.col; ctx.strokeStyle = isBlue ? '#ffffff' : '#fda4af'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath(); ctx.ellipse(-5, -7, 5, 2.6, -0.35, 0, Math.PI * 2); ctx.fill();
      drawKawaiiAccessory(ctx, 0, -17, !isBlue ? 'horns' : u === p2 ? 'bow' : 'crown', 0.85);
      drawCuteFace(ctx, 0, 1, { blink: false, mood: !isBlue ? 'fierce' : u.speedMult > 1.3 ? 'grin' : 'happy', scale: 0.76, eyeSpread: 5.5 });
      ctx.restore();
      // Crisp Glossy Floating Individual HP Bar Above Every Fighter!
      drawGlossyHpBar(ctx, u.x, drawY - 35, u.hp, u.maxHp, isBlue, u.name.slice(0, 7));
    });

    rings = rings.filter((rg) => rg.life > 0.04);
    rings.forEach((rg) => { rg.life -= dt * 2.5; rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 10); drawShockwaveRing(ctx, rg.x, rg.y, rg.r, rg.col, rg.life, 3.8); });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => { co.y -= dt * 34; co.life -= dt * 1.1; drawOutlinedCallout(ctx, co.text, co.x, co.y, co.col, 14, 1, Math.min(1, co.life)); });

    ctx.fillStyle = '#0a0e1a'; ctx.fillRect(0, PLAY_H, W, BAR_H);
    ctx.fillStyle = '#bae6fd'; ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('[L-Stick] Move & Slam Walls for Mach Boost! · [R-Stick / X] Plasma · [A/RB] Jetpack Thrust · [Y] Homing Rocket', W / 2, PLAY_H + BAR_H / 2);

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ AMBUSH PAUSED', subtitle: '[Start / P] Menu', accent: '#38bdf8' });
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  activeFetzerCleanup = () => { finished = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); unbindQol(); };
}

// =========================================================================
// 4. ⚡🏒 SPEEDBALL 2 VELVET ARENA 2v2 — BIG METALLIC FIELD, 2v2 FIGHTING,
//    GOALS, AUTOMATIC GOALIES, BOUNCE DOMES, WALL STARS & INDIVIDUAL STAMINA!
// =========================================================================
export function mountCrazyHangtime2v2(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'Freder', p2Name = 'GraxDRE', skillCalibration = null, onComplete } = opts;
  cleanupFetzerVault();
  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('fetzer_hangtime', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000);

  // Huge Bitmap-Brothers-Inspired Metallic Future-Sports Arena!
  const W = 960;
  const PLAY_H = 456;
  const BAR_H = 24;
  const H = PLAY_H + BAR_H;
  const GOAL_TOP = PLAY_H * 0.28;
  const GOAL_BOT = PLAY_H * 0.72;

  const MAX_SB_HP = 120;
  const sbTeam = {
    blue: { pts: 0, mult: 1 },
    red: { pts: 0, mult: 1 }
  };

  // Classic Speedball 2 Metallic Arena Bounce Domes + Wall Multiplier Stars!
  const domes = [
    { x: W * 0.32, y: PLAY_H * 0.25, r: 22, flash: 0 },
    { x: W * 0.32, y: PLAY_H * 0.75, r: 22, flash: 0 },
    { x: W * 0.68, y: PLAY_H * 0.25, r: 22, flash: 0 },
    { x: W * 0.68, y: PLAY_H * 0.75, r: 22, flash: 0 }
  ];
  const wallStars = [
    { x: W * 0.42, y: 18, lit: null },
    { x: W * 0.5, y: 18, lit: null },
    { x: W * 0.58, y: 18, lit: null },
    { x: W * 0.42, y: PLAY_H - 18, lit: null },
    { x: W * 0.5, y: PLAY_H - 18, lit: null },
    { x: W * 0.58, y: PLAY_H - 18, lit: null }
  ];

  const makePlayer = (id, team, x, y, col, name) => ({
    id, team, x, y, vx: 0, vy: 0, facingX: team === 'blue' ? 1 : -1, facingY: 0,
    hp: MAX_SB_HP, maxHp: MAX_SB_HP, energy: 100,
    stunT: 0, tackleT: 0, punchCd: 0, dashCd: 0, col, name
  });

  const players = [
    makePlayer('p1', 'blue', W * 0.28, PLAY_H * 0.38, '#f59e0b', p1Name),
    makePlayer('p2', 'blue', W * 0.28, PLAY_H * 0.62, '#ec4899', partnerLabel),
    makePlayer('e1', 'red', W * 0.72, PLAY_H * 0.38, '#e11d48', evil1.short),
    makePlayer('e2', 'red', W * 0.72, PLAY_H * 0.62, '#9333ea', evil2.short)
  ];

  // 2 Automatic Goalies patrolling Left (Blue) & Right (Evil) Goals!
  const goalies = {
    blue: { x: 46, y: PLAY_H / 2, saveCd: 0, col: '#38bdf8' },
    red: { x: W - 46, y: PLAY_H / 2, saveCd: 0, col: '#fb7185' }
  };

  const ball = { x: W / 2, y: PLAY_H / 2, vx: 0, vy: 0, owner: null, hot: false, pickupCd: 0 };
  let rings = [];
  let callouts = [];
  let timeLeft = 50;
  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  let lastHudSig = '';
  const keys = {};

  function resetFaceOff() {
    ball.x = W / 2; ball.y = PLAY_H / 2; ball.vx = 0; ball.vy = (Math.random() - 0.5) * 90;
    ball.owner = null; ball.hot = false; ball.pickupCd = 0.25;
    players[0].x = W * 0.34; players[0].y = PLAY_H * 0.38;
    players[1].x = W * 0.34; players[1].y = PLAY_H * 0.62;
    players[2].x = W * 0.66; players[2].y = PLAY_H * 0.38;
    players[3].x = W * 0.66; players[3].y = PLAY_H * 0.62;
  }

  function shootBall(u, powerShot = false) {
    if (finished || paused || ball.owner !== u) return;
    if (powerShot && u.energy < 28) powerShot = false;
    if (powerShot) u.energy = Math.max(0, u.energy - 28);
    // Aim toward goal or current stick direction!
    const goalX = u.team === 'blue' ? W - 18 : 18;
    const goalY = PLAY_H * 0.5 + (Math.random() - 0.5) * 70;
    const ax = Math.abs(u.facingX) > 0.2 || Math.abs(u.facingY) > 0.2 ? u.facingX : goalX - u.x;
    const ay = Math.abs(u.facingX) > 0.2 || Math.abs(u.facingY) > 0.2 ? u.facingY : goalY - u.y;
    const l = Math.hypot(ax, ay) || 1;
    const spd = powerShot ? 690 : 510;
    ball.owner = null;
    ball.pickupCd = 0.22;
    ball.hot = powerShot;
    ball.vx = (ax / l) * spd;
    ball.vy = (ay / l) * spd;
    rings.push({ x: u.x, y: u.y, r: 8, maxR: powerShot ? 76 : 44, col: powerShot ? '#fef08a' : '#38bdf8', life: 0.9 });
    audio.playArcadeFoley(powerShot ? 'tennis_smash' : 'tennis_hit', powerShot ? 4 : 2);
    if (powerShot && u.team === 'blue') callouts.push({ text: '🔥 POWER SHOT!!', x: u.x, y: u.y - 28, col: '#fef08a', life: 1.0 });
  }

  // Brutal-Cute Speedball 2 Body-Check / Fighting Tackle!
  function bodyCheck(u) {
    if (finished || paused || u.stunT > 0 || u.punchCd > 0) return;
    u.punchCd = 0.42;
    u.tackleT = 0.24;
    const l = Math.hypot(u.facingX, u.facingY) || 1;
    u.vx += (u.facingX / l) * 320;
    u.vy += (u.facingY / l) * 320;
    let hitAny = false;
    players.forEach((foe) => {
      if (foe.team !== u.team && Math.hypot(foe.x - u.x, foe.y - u.y) < 54) {
        hitAny = true;
        foe.stunT = 0.95;
        foe.vx = (u.facingX / l) * 360;
        foe.vy = (u.facingY / l) * 360;
        if (ball.owner === foe) {
          ball.owner = u;
          callouts.push({ text: '⚡ STEAL!!', x: u.x, y: u.y - 30, col: '#9cf5d2', life: 1.0 });
        }
        foe.hp = Math.max(0, foe.hp - 34);
        rings.push({ x: foe.x, y: foe.y, r: 8, maxR: 62, col: '#fb923c', life: 0.9 });
        audio.playArcadeFoley('melee_hit', 3);
        screenPunch();
        if (foe.hp <= 0) {
          // Individual Knockout Bonus (+10 pts × mult, knocked-out player recovers after brief stun!)
          const pts = 10 * sbTeam[u.team].mult;
          sbTeam[u.team].pts += pts;
          foe.stunT = 2.4;
          foe.hp = MAX_SB_HP;
          callouts.push({ text: `💥 ${foe.name.slice(0, 7).toUpperCase()} KO +${pts}!!`, x: foe.x, y: foe.y - 42, col: '#fef08a', life: 1.4 });
          audio.playArcadeFoley('ko_boom');
        }
      }
    });
    if (!hitAny) audio.playArcadeFoley('dash_whoosh');
  }

  function turboDash(u) {
    if (finished || paused || u.stunT > 0 || u.dashCd > 0) return;
    if (u.energy < 18) return;
    u.energy = Math.max(0, u.energy - 18);
    u.dashCd = 0.6;
    const l = Math.hypot(u.facingX, u.facingY) || 1;
    u.vx = (u.facingX / l) * 480;
    u.vy = (u.facingY / l) * 480;
    audio.playArcadeFoley('dash_whoosh');
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(251,146,60,0.78);background:linear-gradient(155deg, rgba(24,26,38,0.99), rgba(10,12,22,0.99));">
      <div class="between" style="margin-bottom:4px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-gold">⚡🏒 SPEEDBALL 2 VELVET ARENA 2v2 · BIG FIELD, FIGHTING &amp; AUTO-GOALIES!</span>
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
          <span class="tag tag-emerald" id="sb-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
        </div>
        <div class="row" style="gap:6px;">
          <button id="ht-wrap" class="btn btn-ghost btn-xs">✓ Final Whistle</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>
      ${vaultNavRibbon('fetzer_hangtime', charDef?.id)}
      ${renderMgQolToolbarHtml()}
      <div class="mg-hud" style="margin-bottom:4px;">
        <div class="metric-pill">💎 Blue Score: <strong id="ht-b" style="color:var(--gold-soft);">0</strong> (<strong id="sb-bm" style="color:#9cf5d2;">×1</strong>)</div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">😈 Evil Score: <strong id="ht-r" style="color:#ff85a2;">0</strong></div>
        <div class="metric-pill">💖 P1 HP: <strong id="sb-p1hp" style="color:#9cf5d2;">120</strong> · 🎀 P2 HP: <strong id="sb-p2hp" style="color:#fbcfe8;">120</strong> · ⚡<strong id="sb-eng" style="color:#fef08a;">100%</strong></div>
        <div class="metric-pill">⏱ <strong id="ht-t">50s</strong></div>
      </div>
      <canvas id="hang-canvas" class="mg-canvas" width="${W}" height="${H}" style="border-color:rgba(251,146,60,0.65);"></canvas>
      <div class="between" style="margin-top:5px;">
        <div class="row" style="gap:5px;">
          <button id="ht-dunk" class="btn btn-gold btn-xs">🏒 Shoot / Pass [A / Space]</button>
          <button id="sb-hit" class="btn btn-primary btn-xs">🥊 Tackle / Fight [X / J]</button>
          <button id="sb-pwr" class="btn btn-gold btn-xs">🔥 Power Shot [Y / K]</button>
          <button id="sb-dash" class="btn btn-ghost btn-xs">💨 Turbo Dash [B / Shift]</button>
        </div>
        <div class="dim" style="font-size:0.7rem;">Score in the Right Goal (+10), Knock Out Rivals (+10) &amp; hit Wall Stars for ×2!</div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('hang-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const bEl = document.getElementById('ht-b');
  const bmEl = document.getElementById('sb-bm');
  const rEl = document.getElementById('ht-r');
  const p1hpEl = document.getElementById('sb-p1hp');
  const p2hpEl = document.getElementById('sb-p2hp');
  const engEl = document.getElementById('sb-eng');
  const tEl = document.getElementById('ht-t');
  const seatEl = document.getElementById('sb-p2-seat');

  function finish() {
    if (finished) return;
    finished = true;
    cleanupFetzerVault();
    const won = sbTeam.blue.pts >= sbTeam.red.pts;
    const pct = Math.min(100, Math.max(44, Math.round((won ? 74 : 44) + Math.min(26, sbTeam.blue.pts * 0.45))));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 30);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `ICE CREAM!! Blue Brutal Deluxe won Speedball 2 ${sbTeam.blue.pts}–${sbTeam.red.pts}!`
        : `Evil Brutal Squad took Speedball 2 ${sbTeam.red.pts}–${sbTeam.blue.pts} — body-check 'em & fire Power Shots!`,
      streak: Math.round(sbTeam.blue.pts / 10),
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'fetzer_hangtime', gameTitle: 'Speedball 2 Velvet Arena 2v2', charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountCrazyHangtime2v2(container, opts),
    onTeamBoost: () => {
      [players[0], players[1]].forEach((pl) => { pl.hp = MAX_SB_HP; pl.energy = 100; pl.stunT = 0; });
      sbTeam.blue.mult = 2;
    }
  });
  document.getElementById('ht-dunk')?.addEventListener('click', () => (ball.owner === players[0] ? shootBall(players[0], false) : bodyCheck(players[0])));
  document.getElementById('sb-hit')?.addEventListener('click', () => bodyCheck(players[0]));
  document.getElementById('sb-pwr')?.addEventListener('click', () => shootBall(players[0], true));
  document.getElementById('sb-dash')?.addEventListener('click', () => turboDash(players[0]));
  document.getElementById('ht-wrap')?.addEventListener('click', finish);

  const onKeyDown = (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true; keys[e.key] = true;
    if (e.code === 'Space') { e.preventDefault(); ball.owner === players[0] ? shootBall(players[0], false) : bodyCheck(players[0]); }
    else if (k === 'j') bodyCheck(players[0]);
    else if (k === 'k') shootBall(players[0], true);
    else if (e.key === 'Shift') turboDash(players[0]);
    else if (e.key.startsWith('Arrow')) p2HumanTs = performance.now();
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') { container.querySelector('[data-mg-qol-pause]')?.click(); return; }
      const u = slot === 1 ? players[1] : players[0];
      if (slot === 1) p2HumanTs = performance.now();
      if (btn === 'A') { ball.owner === u ? shootBall(u, false) : bodyCheck(u); }
      else if (btn === 'X') bodyCheck(u);
      else if (btn === 'Y' || btn === 'RT') shootBall(u, true);
      else if (btn === 'B' || btn === 'RB') turboDash(u);
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: true, suppressRightStickScroll: true }
  );
  activeFetzerUnsubP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    const u = players[1];
    if (btn === 'A') { ball.owner === u ? shootBall(u, false) : bodyCheck(u); }
    else if (btn === 'X') bodyCheck(u);
    else if (btn === 'Y' || btn === 'RT') shootBall(u, true);
    else if (btn === 'B' || btn === 'RB') turboDash(u);
  });

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupFetzerVault(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts; animT += dt;
    if (!paused) {
      timeLeft -= dt;
      if (timeLeft <= 0) { finish(); return; }
      players.forEach((u) => {
        u.energy = Math.min(100, u.energy + dt * (u.team === 'blue' ? 20 : 16));
        if (u.stunT <= 0) u.hp = Math.min(u.maxHp, u.hp + dt * 2.5);
      });
      ball.pickupCd = Math.max(0, ball.pickupCd - dt);
      domes.forEach((d) => { d.flash = Math.max(0, d.flash - dt * 4); });

      const pad0 = gamepad.getLivePad(0);
      const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
      if (p2Ctrl.isHuman) p2HumanTs = performance.now();

      // Update 4 Speedball 2 Arena Players
      players.forEach((u, idx) => {
        u.stunT = Math.max(0, u.stunT - dt);
        u.tackleT = Math.max(0, u.tackleT - dt);
        u.punchCd = Math.max(0, u.punchCd - dt);
        u.dashCd = Math.max(0, u.dashCd - dt);
        let ix = 0; let iy = 0;
        if (u.stunT <= 0) {
          if (idx === 0) {
            ix = pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
            iy = pad0.ly || ((keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0));
          } else if (idx === 1 && p2Ctrl.isHuman) {
            ix = p2Ctrl.lx; iy = p2Ctrl.ly;
          } else {
            // Smart 2v2 Speedball AI: chases loose ball, drives to goal & shoots, or tackles ball carrier!
            const targetGoalX = u.team === 'blue' ? W - 85 : 85;
            if (ball.owner === u) {
              const dx = targetGoalX - u.x; const dy = PLAY_H * 0.5 - u.y;
              const d = Math.hypot(dx, dy) || 1;
              ix = (dx / d) * (u.team === 'red' ? 0.72 + aiProf.skill * 0.25 : 0.88);
              iy = (dy / d) * 0.82;
              u.facingX = dx; u.facingY = dy;
              if (d < 290 && Math.random() < dt * (1.8 + aiProf.skill)) shootBall(u, Math.random() < 0.45);
            } else {
              const tx = ball.owner ? ball.owner.x : ball.x;
              const ty = ball.owner ? ball.owner.y : ball.y;
              const dx = tx - u.x; const dy = ty - u.y;
              const d = Math.hypot(dx, dy) || 1;
              ix = (dx / d) * (u.team === 'red' ? 0.7 + aiProf.skill * 0.25 : 0.88);
              iy = (dy / d) * 0.85;
              if (ball.owner && ball.owner.team !== u.team && d < 54 && Math.random() < dt * (2.5 + aiProf.skill * 2)) {
                u.facingX = dx; u.facingY = dy;
                bodyCheck(u);
              }
            }
          }
          if (Math.hypot(ix, iy) > 0.12) { u.facingX = ix; u.facingY = iy; }
          const spd = ball.owner === u ? 260 : 292;
          u.vx += (ix * spd - u.vx) * Math.min(1, dt * 11);
          u.vy += (iy * spd - u.vy) * Math.min(1, dt * 11);
        } else {
          u.vx *= Math.pow(0.08, dt); u.vy *= Math.pow(0.08, dt);
        }
        u.x = Math.max(58, Math.min(W - 58, u.x + u.vx * dt));
        u.y = Math.max(28, Math.min(PLAY_H - 28, u.y + u.vy * dt));

        // Pick up loose steel ball!
        if (!ball.owner && ball.pickupCd <= 0 && u.stunT <= 0 && Math.hypot(u.x - ball.x, u.y - ball.y) < 28) {
          ball.owner = u; ball.hot = false;
          audio.playClick();
        }
      });

      // Update Automatic Goalies (smooth smart tracking inside Goal Crease!)
      ['blue', 'red'].forEach((side) => {
        const g = goalies[side];
        g.saveCd = Math.max(0, g.saveCd - dt);
        const desiredY = Math.max(GOAL_TOP + 15, Math.min(GOAL_BOT - 15, ball.y));
        const gSpd = side === 'blue' ? 182 : 148 + aiProf.skill * 62;
        g.y += Math.sign(desiredY - g.y) * Math.min(Math.abs(desiredY - g.y), gSpd * dt);
        if (!ball.owner && g.saveCd <= 0 && Math.hypot(ball.x - g.x, ball.y - g.y) < 20) {
          g.saveCd = 0.45;
          ball.vx = (side === 'blue' ? 1 : -1) * (ball.hot ? 360 : 440);
          ball.vy = (Math.random() - 0.5) * 260;
          ball.hot = false;
          rings.push({ x: g.x, y: g.y, r: 8, maxR: 54, col: g.col, life: 0.9 });
          callouts.push({ text: '🧤 GOALIE SAVE!!', x: g.x + (side === 'blue' ? 45 : -45), y: g.y - 24, col: '#bae6fd', life: 1.0 });
          audio.playArcadeFoley('parry_clang');
        }
      });

      // Update Steel Speedball!
      if (ball.owner) {
        const l = Math.hypot(ball.owner.facingX, ball.owner.facingY) || 1;
        ball.x = ball.owner.x + (ball.owner.facingX / l) * 22;
        ball.y = ball.owner.y + (ball.owner.facingY / l) * 22;
      } else {
        ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        ball.vx *= Math.pow(0.76, dt); ball.vy *= Math.pow(0.76, dt);
        if (ball.y < 16) { ball.y = 16; ball.vy = Math.abs(ball.vy); audio.playClick(); }
        if (ball.y > PLAY_H - 16) { ball.y = PLAY_H - 16; ball.vy = -Math.abs(ball.vy); audio.playClick(); }

        // Bounce Domes (+2 pts + ricochet!)
        domes.forEach((dm) => {
          const dx = ball.x - dm.x; const dy = ball.y - dm.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < dm.r + 12) {
            ball.x = dm.x + (dx / d) * (dm.r + 13);
            ball.y = dm.y + (dy / d) * (dm.r + 13);
            const spd = Math.max(320, Math.hypot(ball.vx, ball.vy) * 1.15);
            ball.vx = (dx / d) * spd; ball.vy = (dy / d) * spd;
            dm.flash = 1;
            audio.playArcadeFoley('wall_bounce');
          }
        });

        // Wall Multiplier Stars!
        wallStars.forEach((st) => {
          if (Math.hypot(ball.x - st.x, ball.y - st.y) < 24) {
            const team = ball.vx >= 0 ? 'blue' : 'red';
            if (st.lit !== team) {
              st.lit = team;
              sbTeam[team].pts += 2;
              audio.playSpark();
              if (wallStars.filter((s) => s.lit === team).length >= 3) sbTeam[team].mult = 2;
            }
          }
        });

        // GOAL DETECTION (Left = Evil Scores, Right = Blue Scores!)
        if (ball.x > W - 18) {
          if (ball.y > GOAL_TOP && ball.y < GOAL_BOT) {
            const pts = 10 * sbTeam.blue.mult;
            sbTeam.blue.pts += pts;
            rings.push({ x: W - 26, y: ball.y, r: 14, maxR: 160, col: '#fef08a', life: 1.1 });
            callouts.push({ text: `🚨 BLUE GOAL!! +${pts} PTS!`, x: W / 2, y: PLAY_H * 0.38, col: '#fef08a', life: 1.5 });
            audio.playArcadeFoley('speedball_goal');
            screenAuraFlash('gold'); screenPunch();
            resetFaceOff();
          } else { ball.x = W - 18; ball.vx = -Math.abs(ball.vx); }
        } else if (ball.x < 18) {
          if (ball.y > GOAL_TOP && ball.y < GOAL_BOT) {
            const pts = 10 * sbTeam.red.mult;
            sbTeam.red.pts += pts;
            rings.push({ x: 26, y: ball.y, r: 14, maxR: 160, col: '#fb7185', life: 1.1 });
            callouts.push({ text: `😈 EVIL GOAL -${pts}!`, x: W / 2, y: PLAY_H * 0.38, col: '#fda4af', life: 1.4 });
            audio.playWarning(); screenPunch();
            resetFaceOff();
          } else { ball.x = 18; ball.vx = Math.abs(ball.vx); }
        }
      }

      const sec = Math.ceil(Math.max(0, timeLeft));
      const p1HpR = Math.round(players[0].hp);
      const p2HpR = Math.round(players[1].hp);
      const engR = Math.round(players[0].energy);
      const seatTxt = getActiveP2SeatBadge(aiProf.mmr);
      const sig = `${sbTeam.blue.pts}|${sbTeam.blue.mult}|${sbTeam.red.pts}|${p1HpR}|${p2HpR}|${engR}|${sec}|${seatTxt}`;
      if (sig !== lastHudSig) {
        lastHudSig = sig;
        if (bEl) bEl.textContent = String(sbTeam.blue.pts);
        if (bmEl) bmEl.textContent = `×${sbTeam.blue.mult}`;
        if (rEl) rEl.textContent = String(sbTeam.red.pts);
        if (p1hpEl) p1hpEl.textContent = String(p1HpR);
        if (p2hpEl) p2hpEl.textContent = String(p2HpR);
        if (engEl) engEl.textContent = `${engR}%`;
        if (tEl) tEl.textContent = `${sec}s`;
        if (seatEl) seatEl.textContent = seatTxt;
      }
    }

    // --- RENDER BIG KAWAII STARLIGHT-CHROME SPEEDBALL 2 ARENA (60FPS!) ---
    ctx.fillStyle = '#24183f'; ctx.fillRect(0, 0, W, PLAY_H);
    // Glossy Starlight-Plum Arena Floor Tiles
    ctx.fillStyle = '#2f1f52';
    for (let x = 24; x < W - 24; x += 64) {
      for (let y = 24; y < PLAY_H - 24; y += 64) {
        if (((x + y) / 64) % 2 === 0) ctx.fillRect(x, y, 64, 64);
      }
    }
    // Pastel-Chrome Perimeter Wall & Center Starlight Pitch Markings!
    ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, W - 28, PLAY_H - 28);
    ctx.strokeStyle = 'rgba(255,217,150,0.52)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(W / 2, 16); ctx.lineTo(W / 2, PLAY_H - 16); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, PLAY_H / 2, 64, 0, Math.PI * 2); ctx.stroke();
    drawSparkleStar(ctx, W / 2, PLAY_H / 2, 14, 'rgba(254,240,138,0.28)', animT * 0.7);

    // Recessed Blue (Left) & Evil (Right) Goals + Goal Creases!
    ctx.fillStyle = 'rgba(56, 211, 153, 0.22)'; ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 4;
    ctx.fillRect(2, GOAL_TOP, 22, GOAL_BOT - GOAL_TOP); ctx.strokeRect(2, GOAL_TOP, 22, GOAL_BOT - GOAL_TOP);
    ctx.beginPath(); ctx.arc(24, PLAY_H / 2, 96, -Math.PI / 2, Math.PI / 2); ctx.stroke();

    ctx.fillStyle = 'rgba(244, 63, 94, 0.22)'; ctx.strokeStyle = '#ff7eb6'; ctx.lineWidth = 4;
    ctx.fillRect(W - 24, GOAL_TOP, 22, GOAL_BOT - GOAL_TOP); ctx.strokeRect(W - 24, GOAL_TOP, 22, GOAL_BOT - GOAL_TOP);
    ctx.beginPath(); ctx.arc(W - 24, PLAY_H / 2, 96, Math.PI / 2, Math.PI * 1.5); ctx.stroke();

    // Kawaii Candy-Chrome Bounce Domes & Wall Multiplier Stars!
    domes.forEach((dm) => {
      ctx.fillStyle = dm.flash > 0.1 ? '#fef08a' : '#6d28d9';
      ctx.strokeStyle = dm.flash > 0.1 ? '#ffffff' : '#fbcfe8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(dm.x, dm.y, dm.r + dm.flash * 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawSparkleStar(ctx, dm.x, dm.y, 8, dm.flash > 0.1 ? '#f43f5e' : '#fef08a', animT * 3);
    });
    wallStars.forEach((st) => {
      drawSparkleStar(ctx, st.x, st.y, 10, st.lit === 'blue' ? '#67e8f9' : st.lit === 'red' ? '#ff7eb6' : '#94a3b8', animT * 2.4);
    });

    // Adorable Compact Automatic Chibi Cat-Ear Armored Goalies!
    Object.entries(goalies).forEach(([side, g]) => {
      ctx.fillStyle = g.col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(g.x - 10, g.y - 17, 20, 34, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.beginPath(); ctx.roundRect(g.x - 6, g.y - 13, 5.5, 11, 3); ctx.fill();
      drawKawaiiAccessory(ctx, g.x, g.y - 17, side === 'red' ? 'horns' : 'cat', 0.66);
      drawCuteFace(ctx, g.x, g.y, { blink: false, mood: side === 'red' ? 'fierce' : 'grin', scale: 0.54, eyeSpread: 4.4 });
      drawOutlinedCallout(ctx, 'GK', g.x, g.y - 27, '#fef9c3', 8.5, 1, 1);
    });

    // 4 Cute Armored Chibi Speedball 2 Players + Crown/Bow/Horns + Individual Stamina/HP Bars!
    players.forEach((u, idx) => {
      const isBlue = u.team === 'blue';
      ctx.save(); ctx.translate(u.x, u.y);
      if (u.tackleT > 0) {
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
        drawSparkleStar(ctx, 22, 0, 8, '#ff7eb6', animT * 12);
      }
      ctx.fillStyle = u.stunT > 0 ? '#94a3b8' : u.col;
      ctx.strokeStyle = ball.owner === u ? '#fef08a' : '#ffffff'; ctx.lineWidth = ball.owner === u ? 3.2 : 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.36)';
      ctx.beginPath(); ctx.ellipse(-5, -8, 5, 2.5, -0.35, 0, Math.PI * 2); ctx.fill();
      drawKawaiiAccessory(ctx, 0, -18, !isBlue ? 'horns' : idx === 1 ? 'bow' : 'crown', 0.85);
      drawCuteFace(ctx, 0, 1, { blink: u.stunT > 0, mood: u.stunT > 0 ? 'worried' : !isBlue ? 'fierce' : 'grin', scale: 0.78, eyeSpread: 5.5 });
      ctx.restore();
      drawGlossyHpBar(ctx, u.x, u.y - 36, u.hp, u.maxHp, isBlue, u.name.slice(0, 7));
    });

    // Glossy Star-Chrome Speedball (rainbow-gold comet glow when Power Shot!)
    if (ball.hot) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.beginPath(); ctx.arc(ball.x, ball.y, 19, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = ball.hot ? '#fb923c' : '#f1f5f9';
    ctx.strokeStyle = ball.hot ? '#fef08a' : '#a855f7'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(ball.x, ball.y, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawSparkleStar(ctx, ball.x, ball.y, 6, ball.hot ? '#ffffff' : '#ff7eb6', animT * 8);

    rings = rings.filter((rg) => rg.life > 0.04);
    rings.forEach((rg) => { rg.life -= dt * 2.5; rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 10); drawShockwaveRing(ctx, rg.x, rg.y, rg.r, rg.col, rg.life, 4); });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => { co.y -= dt * 32; co.life -= dt * 1.1; drawOutlinedCallout(ctx, co.text, co.x, co.y, co.col, 16, 1, Math.min(1, co.life)); });

    ctx.fillStyle = '#0c101b'; ctx.fillRect(0, PLAY_H, W, BAR_H);
    ctx.fillStyle = '#fef08a'; ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('[L-Stick] Skate · [A] Shoot / Steal · [X] 🥊 Body-Check Fight! · [Y/RT] 🔥 Power Shot! · [B/RB] 💨 Turbo Dash · Automatic Goalies Active!', W / 2, PLAY_H + BAR_H / 2);

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ SPEEDBALL 2 PAUSED', subtitle: '[Start / P] Menu', accent: '#fb923c' });
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  activeFetzerCleanup = () => { finished = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); unbindQol(); };
}

// =========================================================================
// 5. 📱🚫 FETZER AVOIDING MEMES 2v2 — ILLUSTRATED CARTOON HAZARDS & EVIL DUO!
//    Zero plain text boxes! Hand-drawn Doomscroll Phones, Vibrating Alert Bells,
//    Spinning Troll Clowns, Algorithm Eye Drones, Pop-Up Ads & Steaming Barako Coffee!
// =========================================================================
function drawCartoonMemeHazard(ctx, m, animT) {
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(Math.sin(animT * 6 + m.seed) * 0.14);

  if (m.kind === 'phone') {
    // Cracked Glowing Doomscroll Smartphone!
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(-16, -24, 32, 48, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#be123c';
    ctx.beginPath(); ctx.roundRect(-12, -18, 24, 34, 3); ctx.fill();
    // Scrolling red feed bars + grumpy screen face!
    ctx.fillStyle = '#fda4af';
    const scrollOff = (animT * 30) % 10;
    ctx.fillRect(-9, -14 + scrollOff, 18, 4);
    ctx.fillRect(-9, -4 + scrollOff, 12, 4);
    drawCuteFace(ctx, 0, 5, { blink: false, mood: 'fierce', scale: 0.55, eyeSpread: 5 });
  } else if (m.kind === 'bell') {
    // Vibrating Crimson Notification Bell with 99+ Badge!
    const vib = Math.sin(animT * 36 + m.seed) * 0.22;
    ctx.rotate(vib);
    ctx.fillStyle = '#e11d48'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -4, 14, Math.PI, 0);
    ctx.lineTo(18, 12); ctx.lineTo(-18, 12); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, 15, 5, 0, Math.PI * 2); ctx.fill();
    // 99+ Red Pill
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(4, -20, 22, 13, 6); ctx.fill();
    ctx.fillStyle = '#be123c'; ctx.font = '900 8.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('99+', 15, -13);
  } else if (m.kind === 'clown') {
    // Spinning Rainbow-Hair Troll Clown!
    ctx.rotate(animT * 3.5);
    ['#f43f5e', '#facc15', '#38bdf8', '#c084fc'].forEach((c, i) => {
      const a = (i / 4) * Math.PI * 2;
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(Math.cos(a) * 14, Math.sin(a) * 14, 8, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#fff5f7'; ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.arc(0, 2, 4.5, 0, Math.PI * 2); ctx.fill();
    drawCuteFace(ctx, 0, -2, { blink: false, mood: 'fierce', scale: 0.56, eyeSpread: 5 });
  } else if (m.kind === 'algo_eye') {
    // Sweeping Algorithm Laser-Eye Drone!
    ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sign(m.vx) * 48, -18); ctx.lineTo(Math.sign(m.vx) * 48, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4c1d95'; ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.arc(Math.sign(m.vx) * 3, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(Math.sign(m.vx) * 4, 0, 2.4, 0, Math.PI * 2); ctx.fill();
  } else {
    // Garish Chomping Pop-Up Ad Window with Fake [X]!
    ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(-24, -17, 48, 34, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e11d48'; ctx.fillRect(-24, -17, 48, 10);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 8px sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText('✕', 20, -12);
    ctx.fillStyle = '#be123c'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('AD!!', 0, 4);
  }
  ctx.restore();
}

function drawSteamingCoffeeMug(ctx, x, y, animT) {
  const bob = Math.sin(animT * 5) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  // Warm golden aura
  ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
  // Rising heart-steam!
  drawCuteHeart(ctx, Math.sin(animT * 4) * 5, -20 - ((animT * 12) % 10), 5.5, '#ff9ec4', '#ffffff', false);
  // Ceramic handle
  ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(13, 2, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  // Mug body
  ctx.fillStyle = '#fff7ed'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.roundRect(-13, -10, 26, 24, 6); ctx.fill(); ctx.stroke();
  // Rich Barako Coffee top
  ctx.fillStyle = '#78350f';
  ctx.beginPath(); ctx.ellipse(0, -10, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  drawCuteFace(ctx, 0, 3, { blink: false, mood: 'happy', scale: 0.55, eyeSpread: 5 });
  ctx.restore();
}

export function mountAvoidingMemes(container, opts = {}) {
  const { charDef, coop = false, p1Name = 'Freder', p2Name = 'GraxDRE', skillCalibration = null, onComplete } = opts;
  cleanupFetzerVault();
  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('fetzer_ambush', charDef?.id);
  const aiProf = getArenaAiProfile(opts?.enemyMmr || skillCalibration?.enemyMmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000);

  const W = 880;
  const PLAY_H = 404;
  const BAR_H = 24;
  const H = PLAY_H + BAR_H;
  const MAX_SANITY = 4;
  const HAZARD_KINDS = ['phone', 'bell', 'clown', 'algo_eye', 'popup'];

  let blueScore = 0;
  let redScore = 0;

  const makeDetoxer = (x, y, col, name, team) => ({
    x, y, inv: 0, sanity: MAX_SANITY, maxSanity: MAX_SANITY, energy: 100, reviveT: 0, col, name, team
  });
  const p = makeDetoxer(W * 0.3, PLAY_H * 0.4, '#34d399', p1Name, 'blue');
  const p2 = makeDetoxer(W * 0.3, PLAY_H * 0.62, '#ec4899', partnerLabel, 'blue');
  const e1 = makeDetoxer(W * 0.7, PLAY_H * 0.4, '#e11d48', evil1.short, 'red');
  const e2 = makeDetoxer(W * 0.7, PLAY_H * 0.62, '#9333ea', evil2.short, 'red');

  let memes = [];
  let coffee = { x: W * 0.5, y: PLAY_H * 0.5 };
  let rings = [];
  let callouts = [];
  let timeLeft = 50;
  let spawnCd = 0.4;
  let animT = 0;
  let paused = false;
  let finished = false;
  let p2HumanTs = 0;
  let lastTs = performance.now();
  let raf = null;
  let lastHudSig = '';
  const keys = {};

  function triggerDetoxShield(caster = p) {
    if (finished || paused || !caster || caster.sanity <= 0 || caster.energy < 30) return;
    caster.energy = Math.max(0, caster.energy - 30);
    caster.inv = 1.4;
    rings.push({ x: caster.x, y: caster.y, r: 12, maxR: 165, col: caster === p ? '#9cf5d2' : '#ff9ec4', life: 1 });
    memes = memes.filter((m) => Math.hypot(m.x - caster.x, m.y - caster.y) > 165);
    callouts.push({ text: '🧘 DETOX PULSE!', x: caster.x, y: caster.y - 26, col: '#9cf5d2', life: 1.1 });
    audio.playSpark();
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:1280px;border-color:rgba(244,114,182,0.78);background:linear-gradient(155deg, rgba(40,12,48,0.99), rgba(14,8,24,0.99));">
      <div class="between" style="margin-bottom:4px;gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-crimson">📱🚫 AVOIDING MEMES 2v2 · ILLUSTRATED CARTOON DETOX SHOWDOWN!</span>
          <span class="tag ${aiProf.tierCls}">${esc(aiProf.badge)}</span>
          <span class="tag tag-emerald" id="am-p2-seat">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
        </div>
        <div class="row" style="gap:6px;">
          <button id="am-wrap" class="btn btn-ghost btn-xs">✓ Log Off</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>
      ${vaultNavRibbon('fetzer_memes', charDef?.id)}
      ${renderMgQolToolbarHtml()}
      <div class="mg-hud" style="margin-bottom:4px;">
        <div class="metric-pill">💖 P1: <strong id="am-p1hp" style="color:#ff9ec4;">❤️❤️❤️❤️</strong> · ⚡<strong id="am-eng" style="color:var(--gold-soft);">100%</strong></div>
        <div class="metric-pill">🎀 P2: <strong id="am-p2hp" style="color:#fbcfe8;">❤️❤️❤️❤️</strong></div>
        <div class="metric-pill">☕ Blue Peace: <strong id="am-sc" style="color:#9cf5d2;">0</strong></div>
        <div class="metric-pill" style="border-color:rgba(225,29,72,0.58);">😈 Evil: <strong id="am-esc" style="color:#ff85a2;">0</strong> (<strong id="am-ehp">4❤️/4❤️</strong>)</div>
        <div class="metric-pill">⏱ <strong id="am-t">50s</strong></div>
      </div>
      <canvas id="memes-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:pointer;border-color:rgba(244,114,182,0.62);"></canvas>
      <div class="between" style="margin-top:5px;gap:6px;flex-wrap:wrap;">
        <button id="am-shield" class="btn btn-gold btn-xs">🧘 Detox Pulse [A / Space · 30⚡]</button>
        <span class="dim" style="font-size:0.7rem;">Individual Sanity Hearts! Grab ☕ Barako Coffee for +150 &amp; +1 Heart (or wake a dizzy partner)!</span>
      </div>
    </div>
  `;

  const canvas = document.getElementById('memes-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const p1hpEl = document.getElementById('am-p1hp');
  const p2hpEl = document.getElementById('am-p2hp');
  const engEl = document.getElementById('am-eng');
  const scEl = document.getElementById('am-sc');
  const escEl = document.getElementById('am-esc');
  const ehpEl = document.getElementById('am-ehp');
  const tEl = document.getElementById('am-t');
  const seatEl = document.getElementById('am-p2-seat');

  function finish() {
    if (finished) return;
    finished = true;
    cleanupFetzerVault();
    const blueHearts = p.sanity + p2.sanity;
    const redHearts = e1.sanity + e2.sanity;
    const won = blueHearts > 0 && (redHearts <= 0 || blueScore >= redScore);
    const pct = Math.min(100, Math.max(44, Math.round((won ? 72 : 44) + Math.min(18, blueScore / 85) + Math.min(10, blueHearts * 1.5))));
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 26);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Digital Detox Victory! Blue Team beat Evil Influencers ${Math.round(blueScore)}–${Math.round(redScore)}!`
        : `Doomscrolled! Evil Influencers edged ahead ${Math.round(redScore)}–${Math.round(blueScore)}!`,
      streak: blueHearts,
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'fetzer_memes', gameTitle: 'Avoiding Memes 2v2', charId: charDef?.id || '',
    onPauseToggle: () => { paused = !paused; lastTs = performance.now(); return paused; },
    onRestart: () => mountAvoidingMemes(container, opts),
    onTeamBoost: () => {
      [p, p2].forEach((pl) => {
        pl.sanity = MAX_SANITY;
        pl.energy = 100;
        pl.reviveT = 0;
        triggerDetoxShield(pl);
      });
    }
  });
  document.getElementById('am-shield')?.addEventListener('click', () => triggerDetoxShield(p));
  document.getElementById('am-wrap')?.addEventListener('click', finish);
  let dragPos = null;
  canvas.addEventListener('pointermove', (e) => {
    dragPos = mapClientToCanvas(canvas, e.clientX, e.clientY, W, PLAY_H);
  });
  const onKeyDown = (e) => {
    keys[e.key.toLowerCase()] = true; keys[e.key] = true; dragPos = null;
    if (e.code === 'Space') { e.preventDefault(); triggerDetoxShield(p); }
    if (e.key.startsWith('Arrow')) p2HumanTs = performance.now();
  };
  const onKeyUp = (e) => { keys[e.key.toLowerCase()] = false; keys[e.key] = false; };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  gamepad.setMinigameHandler((slot, btn) => {
    if (slot === 1) p2HumanTs = performance.now();
    if (btn === 'PAUSE') container.querySelector('[data-mg-qol-pause]')?.click();
    else if (btn === 'A' || btn === 'B' || btn === 'X') triggerDetoxShield(slot === 1 ? p2 : p);
  });
  activeFetzerUnsubP2 = onRemoteP2Button((btn) => {
    p2HumanTs = performance.now();
    if (btn === 'A' || btn === 'B' || btn === 'X') triggerDetoxShield(p2);
  });

  function stepAiDodge(u, spd, dt) {
    let fx = (coffee.x - u.x) * 0.5;
    let fy = (coffee.y - u.y) * 0.5;
    // Repel away from nearby cartoon meme hazards!
    memes.forEach((m) => {
      const dx = u.x - m.x; const dy = u.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 125) {
        fx += (dx / d) * (160 - d) * 2.4;
        fy += (dy / d) * (160 - d) * 2.4;
      }
    });
    const l = Math.hypot(fx, fy) || 1;
    u.x = Math.max(26, Math.min(W - 26, u.x + (fx / l) * spd * dt));
    u.y = Math.max(26, Math.min(PLAY_H - 26, u.y + (fy / l) * spd * dt));
  }

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupFetzerVault(); return; }
    const _raw = (ts - lastTs) / 1000;
    const dt = (!Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.04, _raw)) * getAssistSpeedMult();
    lastTs = ts;
    animT += dt;
    if (!paused) {
      timeLeft -= dt;
      blueScore += dt * 16;
      redScore += dt * (11 + aiProf.skill * 6);
      [p, p2, e1, e2].forEach((u) => {
        u.inv = Math.max(0, u.inv - dt);
        if (u.sanity > 0) {
          u.energy = Math.min(100, u.energy + dt * 19);
        } else if (u.reviveT > 0) {
          const mate = u === p ? p2 : u === p2 ? p : u === e1 ? e2 : e1;
          if (mate.sanity > 0) {
            u.reviveT = Math.max(0, u.reviveT - dt);
            if (u.reviveT <= 0) {
              u.sanity = 2;
              u.inv = 1.6;
              rings.push({ x: u.x, y: u.y, r: 10, maxR: 64, col: '#9cf5d2', life: 0.9 });
              callouts.push({ text: `✨ ${u.name.slice(0, 7)} REFRESHED!`, x: u.x, y: u.y - 24, col: '#9cf5d2', life: 1.1 });
            }
          }
        }
      });

      const blueAlive = p.sanity > 0 || p2.sanity > 0;
      const redAlive = e1.sanity > 0 || e2.sanity > 0;
      if (timeLeft <= 0 || !blueAlive || !redAlive) { finish(); return; }

      const pad0 = gamepad.getLivePad(0);
      const p2Ctrl = getSeat2LiveControl({ keys, p2HumanTs });
      if (p2Ctrl.isHuman) p2HumanTs = performance.now();

      if (p.sanity > 0) {
        let ix = pad0.lx || ((keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0));
        let iy = pad0.ly || ((keys['s'] ? 1 : 0) - (keys['w'] ? 1 : 0));
        if (ix === 0 && iy === 0 && dragPos) {
          const dx = dragPos.x - p.x; const dy = dragPos.y - p.y; const d = Math.hypot(dx, dy);
          if (d > 8) { ix = dx / d; iy = dy / d; }
        }
        p.x = Math.max(26, Math.min(W - 26, p.x + ix * 295 * dt));
        p.y = Math.max(26, Math.min(PLAY_H - 26, p.y + iy * 295 * dt));
      }

      if (p2.sanity > 0) {
        if (p2Ctrl.isHuman && (Math.abs(p2Ctrl.lx) > 0.08 || Math.abs(p2Ctrl.ly) > 0.08)) {
          p2.x = Math.max(26, Math.min(W - 26, p2.x + p2Ctrl.lx * 295 * dt));
          p2.y = Math.max(26, Math.min(PLAY_H - 26, p2.y + p2Ctrl.ly * 295 * dt));
        } else {
          stepAiDodge(p2, 225, dt);
        }
      }
      // Evil Influencer Duo also dodges & competes for Coffee!
      if (e1.sanity > 0) stepAiDodge(e1, 175 + aiProf.skill * 60, dt);
      if (e2.sanity > 0) stepAiDodge(e2, 165 + aiProf.skill * 55, dt);

      const blueCoffee = [p, p2].find((pl) => pl.sanity > 0 && Math.hypot(pl.x - coffee.x, pl.y - coffee.y) < 32);
      const redCoffee = !blueCoffee ? [e1, e2].find((el) => el.sanity > 0 && Math.hypot(el.x - coffee.x, el.y - coffee.y) < 30) : null;
      if (blueCoffee) {
        blueScore += 150;
        blueCoffee.sanity = Math.min(MAX_SANITY, blueCoffee.sanity + 1);
        const mate = blueCoffee === p ? p2 : p;
        if (mate.sanity <= 0) {
          mate.sanity = 2; mate.reviveT = 0; mate.inv = 1.6;
          callouts.push({ text: '☕ COFFEE REVIVE +150!', x: coffee.x, y: coffee.y - 20, col: '#fef08a', life: 1.25 });
        } else {
          callouts.push({ text: '☕ BARAKO +150 ❤️!', x: coffee.x, y: coffee.y - 20, col: '#fef08a', life: 1.1 });
        }
        coffee = { x: 80 + Math.random() * (W - 160), y: 60 + Math.random() * (PLAY_H - 120) };
        audio.playSpark();
      } else if (redCoffee) {
        redScore += 120;
        redCoffee.sanity = Math.min(MAX_SANITY, redCoffee.sanity + 1);
        const mate = redCoffee === e1 ? e2 : e1;
        if (mate.sanity <= 0) { mate.sanity = 2; mate.reviveT = 0; mate.inv = 1.4; }
        coffee = { x: 80 + Math.random() * (W - 160), y: 60 + Math.random() * (PLAY_H - 120) };
      }

      spawnCd -= dt;
      if (spawnCd <= 0 && memes.length < 18) {
        spawnCd = 0.52;
        const fromL = Math.random() < 0.5;
        memes.push({
          x: fromL ? -36 : W + 36,
          y: 36 + Math.random() * (PLAY_H - 72),
          vx: (fromL ? 1 : -1) * (155 + Math.random() * 145),
          vy: (Math.random() - 0.5) * 95,
          kind: HAZARD_KINDS[Math.floor(Math.random() * HAZARD_KINDS.length)],
          seed: Math.random() * 10
        });
      }
      for (let i = memes.length - 1; i >= 0; i--) {
        const m = memes[i];
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.x < -80 || m.x > W + 80 || m.y < -40 || m.y > PLAY_H + 40) { memes.splice(i, 1); continue; }
        const hitBlue = [p, p2].find((pl) => pl.sanity > 0 && pl.inv <= 0 && Math.hypot(pl.x - m.x, pl.y - m.y) < 34);
        if (hitBlue) {
          hitBlue.sanity = Math.max(0, hitBlue.sanity - 1);
          hitBlue.inv = 1.25;
          if (hitBlue.sanity <= 0) {
            hitBlue.reviveT = 5.0;
            callouts.push({ text: `😵 ${hitBlue.name.slice(0, 7)} DIZZY!`, x: hitBlue.x, y: hitBlue.y - 26, col: '#fda4af', life: 1.25 });
          }
          rings.push({ x: hitBlue.x, y: hitBlue.y, r: 8, maxR: 58, col: '#fb7185', life: 0.9 });
          screenPunch(); audio.playWarning(); memes.splice(i, 1);
          continue;
        }
        const hitRed = [e1, e2].find((el) => el.sanity > 0 && el.inv <= 0 && Math.hypot(el.x - m.x, el.y - m.y) < 30);
        if (hitRed) {
          hitRed.sanity = Math.max(0, hitRed.sanity - 1);
          hitRed.inv = 1.25;
          if (hitRed.sanity <= 0) hitRed.reviveT = 5.5;
          rings.push({ x: hitRed.x, y: hitRed.y, r: 8, maxR: 52, col: '#fef08a', life: 0.85 });
          memes.splice(i, 1);
        }
      }

      const p1Txt = p.sanity > 0 ? '❤️'.repeat(p.sanity) : `😵 ${p.reviveT.toFixed(1)}s`;
      const p2Txt = p2.sanity > 0 ? '❤️'.repeat(p2.sanity) : `😵 ${p2.reviveT.toFixed(1)}s`;
      const eTxt = `${e1.sanity > 0 ? `${e1.sanity}❤️` : '😵'}/${e2.sanity > 0 ? `${e2.sanity}❤️` : '😵'}`;
      const bSc = Math.round(blueScore);
      const rSc = Math.round(redScore);
      const eR = Math.round(p.sanity > 0 ? p.energy : p2.energy);
      const sec = Math.ceil(Math.max(0, timeLeft));
      const seatTxt = getActiveP2SeatBadge(aiProf.mmr);
      const sig = `${p1Txt}|${p2Txt}|${eTxt}|${eR}|${bSc}|${rSc}|${sec}|${seatTxt}`;
      if (sig !== lastHudSig) {
        lastHudSig = sig;
        if (p1hpEl) p1hpEl.textContent = p1Txt;
        if (p2hpEl) p2hpEl.textContent = p2Txt;
        if (engEl) engEl.textContent = `${eR}%`;
        if (scEl) scEl.textContent = String(bSc);
        if (escEl) escEl.textContent = String(rSc);
        if (ehpEl) ehpEl.textContent = eTxt;
        if (tEl) tEl.textContent = `${sec}s`;
        if (seatEl) seatEl.textContent = seatTxt;
      }
    }

    // --- RENDER KAWAII CLOUD-SANCTUARY MEME DETOX ARENA (60FPS!) ---
    const bg = ctx.createLinearGradient(0, 0, 0, PLAY_H);
    bg.addColorStop(0, '#2a1252'); bg.addColorStop(0.55, '#581f6e'); bg.addColorStop(1, '#8c3178');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, PLAY_H);
    drawKawaiiCloud(ctx, 130 + Math.sin(animT * 0.4) * 18, 72, 0.82, true);
    drawKawaiiCloud(ctx, W - 140 + Math.cos(animT * 0.35) * 18, 66, 0.76, true);
    drawKawaiiCloud(ctx, W * 0.5 + Math.sin(animT * 0.3 + 2) * 24, PLAY_H - 52, 0.7, false);
    drawSakuraPetals(ctx, W, PLAY_H, animT, 10, 0.32);

    drawSteamingCoffeeMug(ctx, coffee.x, coffee.y, animT);
    memes.forEach((m) => drawCartoonMemeHazard(ctx, m, animT));

    [e2, e1, p2, p].forEach((pl) => {
      const isBlue = pl.team === 'blue';
      if (pl.sanity <= 0) {
        ctx.save(); ctx.translate(pl.x, pl.y);
        ctx.fillStyle = 'rgba(244, 114, 182, 0.2)'; ctx.strokeStyle = isBlue ? '#fbcfe8' : '#fda4af'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = pl.col;
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        drawCuteFace(ctx, 0, 1, { blink: true, mood: 'worried', scale: 0.72, eyeSpread: 5 });
        ctx.restore();
        drawOutlinedCallout(ctx, `😵 ${pl.reviveT.toFixed(1)}s`, pl.x, pl.y - 32, '#fbcfe8', 10.5, 1, 1);
        return;
      }
      ctx.save(); ctx.translate(pl.x, pl.y);
      if (pl.inv > 0 && Math.floor(animT * 16) % 2 === 0) ctx.globalAlpha = 0.62;
      if (pl.inv > 0) {
        ctx.fillStyle = 'rgba(156, 245, 210, 0.18)'; ctx.strokeStyle = '#9cf5d2'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = pl.col; ctx.strokeStyle = isBlue ? '#ffffff' : '#fda4af'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath(); ctx.ellipse(-5, -7, 5, 2.5, -0.35, 0, Math.PI * 2); ctx.fill();
      drawKawaiiAccessory(ctx, 0, -17, !isBlue ? 'horns' : pl === p2 ? 'bow' : 'crown', 0.85);
      drawCuteFace(ctx, 0, 1, { blink: false, mood: pl.inv > 0 ? 'worried' : !isBlue ? 'fierce' : 'happy', scale: 0.78, eyeSpread: 5.5 });
      ctx.restore();
      drawGlossyHpBar(ctx, pl.x, pl.y - 35, pl.sanity, pl.maxSanity, isBlue, pl.name.slice(0, 7));
    });

    rings = rings.filter((rg) => rg.life > 0.04);
    rings.forEach((rg) => { rg.life -= dt * 2.4; rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 9); drawShockwaveRing(ctx, rg.x, rg.y, rg.r, rg.col, rg.life, 4); });
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => { co.y -= dt * 32; co.life -= dt * 1.1; drawOutlinedCallout(ctx, co.text, co.x, co.y, co.col, 14, 1, Math.min(1, co.life)); });

    ctx.fillStyle = '#120822'; ctx.fillRect(0, PLAY_H, W, BAR_H);
    ctx.fillStyle = '#fbcfe8'; ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('[L-Stick / Drag] Dodge Cartoon Phones, Bells, Clowns & Algo-Eyes! · [A / Space] 🧘 Detox Pulse · Grab ☕ Coffee!', W / 2, PLAY_H + BAR_H / 2);

    if (paused) drawCanvasOverlayMessage(ctx, W, H, { title: '⏸ DETOX PAUSED', subtitle: '[Start / P] Menu', accent: '#ff7eb6' });
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  activeFetzerCleanup = () => { finished = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); unbindQol(); };
}
