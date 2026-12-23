// Velvet & Spotlight — 5 Universal Cross-Device & 2-Player Co-Op Minigames
// Works seamlessly on Phone Touch (zero-latency pointerdown), Keyboard & Mouse,
// 1-2 Console Controllers (Xbox/PlayStation/Switch via Gamepad API), and 2 Phones on Wi-Fi!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { coopSync } from '../engine/coopSync.js';
import {
  bindMgQolToolbar,
  createCountdownState,
  drawCanvasOverlayMessage,
  drawCountdownOnCanvas,
  getAssistSpeedMult,
  getAssistWindowMult,
  getMinigameAssists,
  renderMgQolToolbarHtml,
  renderTimingMeterHtml,
  stepCountdown,
  updateTimingMeter
} from '../engine/minigameAssists.js';
import { burstGoldConfetti, screenPunch, spawnFloater } from './juice.js';
import {
  drawCuteHeart,
  drawCuteKaraokeNote,
  drawFairyLightGarland,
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

export function gradeFromScore(pct) {
  if (pct >= 88) return { rank: 'S', title: 'Starlight Perfection', cls: 'tag-gold' };
  if (pct >= 70) return { rank: 'A', title: 'Velvet Mastery', cls: 'tag-emerald' };
  if (pct >= 50) return { rank: 'B', title: 'Solid Spotlight', cls: 'tag-violet' };
  return { rank: 'C', title: 'Warm-Up Take', cls: 'tag-crimson' };
}

function formatMmrHudPill(coop, skillCalibration) {
  if (!skillCalibration) return '';
  const rankPrefix = skillCalibration.publicRankLabel ? `${skillCalibration.publicRankLabel} · ` : '';
  const txt = coop
    ? skillCalibration.p1Badge && skillCalibration.p2Badge
      ? `${rankPrefix}🏅 Task MMR: ${skillCalibration.p1Badge} · ${skillCalibration.p2Badge}`
      : ''
    : skillCalibration.badge
    ? `${rankPrefix}${skillCalibration.badge}`
    : '';
  if (!txt) return '';
  return `<div class="metric-pill" style="border-color:rgba(240,184,91,0.55);font-size:0.74rem;">${esc(txt)}</div>`;
}

let activeCleanup = null;
export function cleanupActiveMinigame() {
  gamepad.setMinigameHandler(null);
  coopSync.stopMinigameRelay();
  if (typeof activeCleanup === 'function') {
    try { activeCleanup(); } catch {}
    activeCleanup = null;
  }
}

// Instant zero-latency touch + mouse tap helper (avoids 300ms mobile delay)
function bindFastTap(el, fn) {
  if (!el) return () => {};
  let last = 0;
  const handler = (e) => {
    const now = performance.now();
    if (now - last < 90) return;
    last = now;
    if (e.cancelable) e.preventDefault();
    fn(e);
  };
  el.addEventListener('pointerdown', handler);
  return () => el.removeEventListener('pointerdown', handler);
}

// =====================================================================
// 1. KARAOKE MINIGAME — SPOTLIGHT SYNC (SOLO OR 2-PLAYER DUET CO-OP!)
// =====================================================================
export function mountKaraokeMinigame(container, opts) {
  const { song, guestName, coop = false, p1Name = 'P1', p2Name = 'P2', difficulty = null, skillCalibration = null, onComplete } = opts;
  cleanupActiveMinigame();
  const totalNotes = coop ? 10 : 8;
  const notes = song?.notes || [261.6, 329.6, 392, 440, 392, 329.6];
  const canvasH = coop ? 240 : 190;
  const laneWinMult = coop
    ? [skillCalibration?.p1WinMult || difficulty?.mgWindowMult || 1, skillCalibration?.p2WinMult || difficulty?.mgWindowMult || 1]
    : [skillCalibration?.winMult || difficulty?.mgWindowMult || 1, 1];
  const rankPrefix = skillCalibration?.publicRankLabel ? `${skillCalibration.publicRankLabel} · ` : '';
  const calLabel = coop
    ? skillCalibration?.p1Badge && skillCalibration?.p2Badge
      ? `${rankPrefix}🏅 Karaoke MMR Lanes: ${skillCalibration.p1Badge} · ${skillCalibration.p2Badge}`
      : ''
    : skillCalibration?.badge
    ? `${rankPrefix}🏅 ${skillCalibration.badge}`
    : '';

  container.innerHTML = `
    <div class="modal-card mg-card">
      <div class="between" style="margin-bottom:10px;">
        <div>
          <span class="tag ${coop ? 'tag-gold' : 'tag-crimson'}">${coop ? '👥 2-Player Co-Op Duet Sync (+20% Bonus)' : '🎤 Karaoke Rhythm Minigame'}</span>
          <h2 style="margin-top:6px;">Spotlight Sync — "${esc(song?.title || 'Midnight Velvet')}"</h2>
          <p class="muted" style="font-size:0.84rem;">
            ${
              coop
                ? `<strong>${esc(p1Name)}</strong> hits Gold Lane (<strong>SPACE / Pad 1 A / Left Tap</strong>) · <strong>${esc(p2Name)}</strong> hits Rose Lane (<strong>ENTER / Pad 2 A / Right Tap</strong>)!`
                : `Tap the big button, press <strong>SPACE</strong>, or hit <strong>Controller A</strong> right as each golden note enters the spotlight ring${guestName ? ` for ${esc(guestName)}` : ''}!`
            }
          </p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-gold btn-sm" data-sim-active-mg="karaoke" title="Skip minigame & auto-simulate with Executive Focus bonus">⚡ Sim [RB]</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud">
        <div class="metric-pill">Notes: <strong id="mg-k-count">0 / ${totalNotes}</strong></div>
        <div class="metric-pill">Streak: <strong id="mg-k-streak">0🔥</strong></div>
        <div class="metric-pill">Score: <strong id="mg-k-score">0%</strong></div>
        ${calLabel ? `<div class="metric-pill" style="border-color:rgba(56,211,153,0.45);font-size:0.74rem;">${esc(calLabel)}</div>` : ''}
      </div>

      <canvas id="mg-karaoke-canvas" class="mg-canvas" width="760" height="${canvasH}"></canvas>

      ${renderTimingMeterHtml('mg-k-timing-meter')}

      <div id="mg-k-feedback" class="mg-feedback" style="margin-top:8px;text-align:center;">Get ready… catch the velvet beat!</div>

      <div class="${coop ? 'mg-coop-pads' : 'row'}" style="margin-top:12px;justify-content:center;">
        <button id="mg-k-hit-p1" class="btn btn-gold mg-big-pad">
          🎤 ${coop ? `${esc(p1Name)} (GOLD) [SPACE / Pad 1]` : 'HIT SPOTLIGHT [SPACE / A]'}
        </button>
        ${
          coop
            ? `<button id="mg-k-hit-p2" class="btn btn-primary mg-big-pad">
                💋 ${esc(p2Name)} (ROSE) [ENTER / Pad 2]
              </button>`
            : ''
        }
      </div>
    </div>
  `;

  const canvas = document.getElementById('mg-karaoke-canvas');
  const ctx = canvas.getContext('2d');
  const btn1 = document.getElementById('mg-k-hit-p1');
  const btn2 = document.getElementById('mg-k-hit-p2');
  const feedbackEl = document.getElementById('mg-k-feedback');
  const countEl = document.getElementById('mg-k-count');
  const streakEl = document.getElementById('mg-k-streak');
  const scoreEl = document.getElementById('mg-k-score');

  const targetX = 145;
  const baseSpeed = Math.round(255 * (skillCalibration?.speedMult || difficulty?.mgSpeedMult || 1));
  const spacing = coop ? 245 : 285;
  const laneY = coop ? [72, 168] : [95];

  const queue = Array.from({ length: totalNotes }, (_, i) => ({
    id: i,
    lane: coop ? i % 2 : 0,
    x: 680 + i * spacing,
    freq: notes[i % notes.length] * (coop && i % 2 === 1 ? 1.25 : 1),
    hit: false,
    missed: false,
    ticked: false,
    label: ['♪', '♫', '✦', '♪'][i % 4]
  }));

  let points = 0;
  let resolved = 0;
  let streak = 0;
  let paused = false;
  const countdown = createCountdownState(1.95);
  let lastTs = performance.now();
  let kAnimT = 0;
  let kSparks = [];
  const flashAlpha = [0, 0];
  const flashColor = ['#f0b85b', '#ff7eb6'];
  let raf = null;
  let finishTimer = null;
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    cleanupActiveMinigame();
    const pct = Math.min(100, Math.round((points / (totalNotes * 100)) * 100));
    onComplete({ pct, grade: gradeFromScore(pct), streak, coopBonus: coop, practiceMode: getMinigameAssists().practiceMode });
  }

  function togglePause() {
    if (finished) return paused;
    paused = !paused;
    lastTs = performance.now();
    feedbackEl.textContent = paused ? '⏸ Paused — take a breath! Press [P] or Resume to continue.' : '▶ Back on the beat!';
    return paused;
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'karaoke',
    gameTitle: `Karaoke Duet — ${song?.title || 'Spotlight Sync'}`,
    onPauseToggle: togglePause,
    onRestart: () => mountKaraokeMinigame(container, opts),
    onTeamBoost: (pulse) => {
      if (finished) return;
      streak += 1;
      points += 55;
      feedbackEl.textContent = `🤝 ${pulse?.fromName || p2Name} sent a Co-Op Vocal Harmony Boost (+55 pts)!`;
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.36, 16);
      updateHud();
    }
  });

  function updateHud() {
    const pct = Math.round((points / (totalNotes * 100)) * 100);
    countEl.textContent = `${resolved} / ${totalNotes}`;
    streakEl.textContent = `${streak}🔥`;
    scoreEl.textContent = `${pct}%`;
  }

  function triggerHit(laneIdx = 0) {
    if (finished || paused || countdown.active) return;
    const lane = coop ? laneIdx : 0;
    const next = queue.find((n) => !n.hit && !n.missed && n.lane === lane);
    if (!next) return;
    const signedOffset = targetX - next.x;
    const dist = Math.abs(signedOffset);
    updateTimingMeter('mg-k-timing-meter', signedOffset / 92);
    const who = coop ? (lane === 0 ? p1Name : p2Name) : '';
    const activeWin = (laneWinMult[lane] || 1) * getAssistWindowMult();
    const bonusPts = coop ? (lane === 0 ? skillCalibration?.p1ScoreBonus || 0 : skillCalibration?.p2ScoreBonus || 0) : skillCalibration?.scoreBonusPct || 0;

    if (dist <= Math.round(30 * activeWin)) {
      next.hit = true;
      resolved += 1;
      streak += 1;
      points += Math.min(108, 100 + Math.round(bonusPts * 0.5));
      flashAlpha[lane] = 0.9;
      flashColor[lane] = '#ffd996';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        kSparks.push({ x: targetX, y: laneY[lane], vx: Math.cos(a) * (95 + Math.random() * 85), vy: Math.sin(a) * (95 + Math.random() * 85), col: i % 2 === 0 ? '#fef08a' : '#ff7eb6', size: 5 + Math.random() * 3, heart: i % 2 === 0, life: 1 });
      }
      feedbackEl.textContent = `✦ ${who ? `${who}: ` : ''}PERFECT HARMONY! Crowd erupts!`;
      feedbackEl.style.color = '#ffd996';
      audio.playTone(next.freq, 0.36, 'triangle', 0.25);
      audio.playTone(next.freq * 1.25, 0.32, 'sine', 0.14);
      screenPunch();
      const rect = canvas.getBoundingClientRect();
      burstGoldConfetti(rect.left + 120, rect.top + (lane === 0 ? 70 : 150), 12);
    } else if (dist <= Math.round(64 * activeWin)) {
      next.hit = true;
      resolved += 1;
      streak += 1;
      points += Math.min(92, 78 + Math.round(bonusPts * 0.6));
      flashAlpha[lane] = 0.65;
      flashColor[lane] = '#38d399';
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        kSparks.push({ x: targetX, y: laneY[lane], vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, col: '#6ee7b7', size: 5, heart: i % 2 === 0, life: 0.9 });
      }
      feedbackEl.textContent = `♪ ${who ? `${who}: ` : ''}GREAT CUE! Smooth groove!`;
      feedbackEl.style.color = '#9cf5d2';
      audio.playTone(next.freq, 0.28, 'triangle', 0.2);
    } else if (dist <= 112) {
      next.hit = true;
      resolved += 1;
      streak = 0;
      points += 42;
      flashAlpha[lane] = 0.45;
      flashColor[lane] = '#ff9c54';
      feedbackEl.textContent = `${who ? `${who}: ` : ''}Slightly off-beat — catch the next bar!`;
      feedbackEl.style.color = '#ffba82';
      audio.playTone(next.freq * 0.92, 0.2, 'sine', 0.14);
    } else {
      streak = 0;
      feedbackEl.textContent = `${who ? `${who}: ` : ''}Wait for the note to reach the ring!`;
      feedbackEl.style.color = '#ff8599';
      audio.playWarning();
      updateHud();
      return;
    }

    updateHud();
    if (resolved >= totalNotes && !finishTimer) finishTimer = setTimeout(finish, 420);
  }

  function onKey(e) {
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      mountKaraokeMinigame(container, opts);
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      triggerHit(0);
      if (coop) coopSync.sendMinigameTap('p1', 'hit');
    } else if (coop && (e.code === 'Enter' || e.key === 'j' || e.key === 'J')) {
      e.preventDefault();
      triggerHit(1);
      coopSync.sendMinigameTap('p2', 'hit');
    }
  }

  const unbind1 = bindFastTap(btn1, () => {
    triggerHit(0);
    if (coop) coopSync.sendMinigameTap('p1', 'hit');
  });
  const unbind2 = btn2
    ? bindFastTap(btn2, () => {
        triggerHit(1);
        if (coop) coopSync.sendMinigameTap('p2', 'hit');
      })
    : () => {};

  window.addEventListener('keydown', onKey);
  gamepad.setMinigameHandler((slot, btn) => {
    if (coop && gamepad.getCount() < 2) {
      // Single-controller fallback in Co-Op: A/X = Gold lane (P1), Y/B = Rose lane (P2)!
      if (btn === 'A' || btn === 'X') {
        triggerHit(0);
        coopSync.sendMinigameTap('p1', 'hit');
      } else if (btn === 'Y' || btn === 'B') {
        triggerHit(1);
        coopSync.sendMinigameTap('p2', 'hit');
      }
    } else if (btn === 'A' || btn === 'X') {
      const lane = coop ? slot : 0;
      triggerHit(lane);
      if (coop) coopSync.sendMinigameTap(lane === 1 ? 'p2' : 'p1', 'hit');
    }
  });
  if (coop) {
    coopSync.startMinigameRelay((ev) => {
      if (ev.action === 'hit') triggerHit(ev.player === 'p2' ? 1 : 0);
    });
  }

  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    kAnimT += dt;
    const assists = getMinigameAssists();
    const speed = Math.round(baseSpeed * getAssistSpeedMult());

    if (!paused && countdown.active) {
      stepCountdown(countdown, dt);
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bg.addColorStop(0, '#271038');
    bg.addColorStop(0.35, '#421740');
    bg.addColorStop(1, '#190a28');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawFairyLightGarland(ctx, 18, canvas.width - 18, 8, kAnimT, 14);
    drawSakuraPetals(ctx, canvas.width, canvas.height, kAnimT, 10, 0.36);

    // Draw lanes & spotlight hit rings (glows emerald when a note enters the Perfect sweet spot!)
    laneY.forEach((ly, li) => {
      const col = li === 0 ? '#f0b85b' : '#ff7eb6';
      const activeWin = (laneWinMult[li] || 1) * getAssistWindowMult();
      const inPerfectNow =
        assists.visualGuides &&
        queue.some((n) => !n.hit && !n.missed && n.lane === li && Math.abs(n.x - targetX) <= Math.round(30 * activeWin));

      ctx.strokeStyle = `${col}55`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(canvas.width, ly);
      ctx.stroke();
      ctx.setLineDash([]);

      if (coop) {
        ctx.fillStyle = `${col}ee`;
        ctx.font = '800 13px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(li === 0 ? `👑 ${p1Name.toUpperCase()}` : `🎀 ${p2Name.toUpperCase()}`, 14, ly + 4);
      }

      const ringScale = Math.max(0.84, Math.min(1.28, activeWin));
      ctx.save();
      ctx.beginPath();
      ctx.arc(targetX, ly, Math.round(36 * ringScale), 0, Math.PI * 2);
      ctx.fillStyle = inPerfectNow ? 'rgba(56, 211, 153, 0.34)' : li === 0 ? 'rgba(240, 184, 91, 0.16)' : 'rgba(255, 126, 182, 0.2)';
      ctx.fill();
      ctx.lineWidth = inPerfectNow ? 4 : 3;
      ctx.strokeStyle = inPerfectNow ? '#38d399' : col;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(targetX, ly, Math.round(19 * ringScale), 0, Math.PI * 2);
      ctx.strokeStyle = inPerfectNow ? '#9cf5d2' : '#fff3d6';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      if (inPerfectNow) {
        drawCuteHeart(ctx, targetX, ly, 11, '#34d399', '#ffffff', false);
      } else {
        drawSparkleStar(ctx, targetX, ly, 8, col, kAnimT * 2.5 + li);
      }
      ctx.restore();

      if (flashAlpha[li] > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(targetX, ly, 54 - flashAlpha[li] * 14, 0, Math.PI * 2);
        ctx.strokeStyle = flashColor[li];
        ctx.globalAlpha = flashAlpha[li];
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();
        flashAlpha[li] *= 0.88;
      }
    });

    for (const n of queue) {
      if (n.hit || n.missed) continue;
      if (!paused && !countdown.active) {
        n.x -= speed * dt;
        if (assists.metronome && !n.ticked && n.x <= targetX + 18) {
          n.ticked = true;
          audio.playTone(920, 0.04, 'sine', 0.09);
        }
      }
      if (!paused && !countdown.active && n.x < targetX - 70) {
        n.missed = true;
        resolved += 1;
        streak = 0;
        updateTimingMeter('mg-k-timing-meter', 1);
        feedbackEl.textContent = 'Missed note — stay on the beat!';
        feedbackEl.style.color = '#ff8599';
        updateHud();
        if (resolved >= totalNotes && !finishTimer) finishTimer = setTimeout(finish, 380);
        continue;
      }
      if (n.x > -40 && n.x < canvas.width + 40) {
        const ly = laneY[n.lane];
        drawCuteKaraokeNote(ctx, n.x, ly, n.lane, assists.colorblindSymbols ? (n.lane === 0 ? '★' : '◆') : n.label, kAnimT, n.id);
      }
    }

    // Bursting Hearts & Twinkle Stars on Note Hits!
    kSparks = kSparks.filter((sp) => sp.life > 0.04);
    kSparks.forEach((sp, idx) => {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt * 2.1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      if (sp.heart) drawCuteHeart(ctx, sp.x, sp.y, sp.size * 1.4, sp.col, '#ffffff', false);
      else drawSparkleStar(ctx, sp.x, sp.y, sp.size * 1.5, '#fef08a', kAnimT * 6 + idx);
      ctx.restore();
    });

    if (paused) {
      drawCanvasOverlayMessage(ctx, canvas.width, canvas.height, {
        title: '⏸ PAUSED',
        subtitle: 'Press [P] or click Resume to jump back in · [R] to Restart',
        accent: '#f0b85b'
      });
    } else if (countdown.active) {
      drawCountdownOnCanvas(ctx, canvas.width, canvas.height, countdown);
    }

    if (!finished) raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    if (finishTimer) clearTimeout(finishTimer);
    window.removeEventListener('keydown', onKey);
    unbindQol();
    unbind1();
    unbind2();
  };
}

// =====================================================================
// 2. ROMANCE MINIGAME — VELVET PULSE (TOUCH, CONTROLLER & CO-OP!)
// =====================================================================
export function mountRomanceMinigame(container, opts) {
  const { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', difficulty = null, skillCalibration = null, onComplete } = opts;
  cleanupActiveMinigame();
  const dynamicStr = (charDef.dynamics?.powerDynamic || '').toLowerCase();
  const isFast = dynamicStr.includes('switch') || dynamicStr.includes('brat') || dynamicStr.includes('primal');
  const speed = isFast ? 1.5 : 1.1;
  const totalBeats = coop ? 6 : 5;

  container.innerHTML = `
    <div class="modal-card mg-card">
      <div class="between" style="margin-bottom:10px;">
        <div class="row">
          <img src="${charDef.portrait}" alt="${esc(charDef.name)}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);" />
          <div>
            <span class="tag tag-crimson">${coop ? '👥 Co-Op Velvet Pulse (+20% Bonus)' : '💋 Chemistry & Attunement Minigame'}</span>
            <h2 style="margin-top:4px;">Velvet Pulse — ${esc(charDef.name)}</h2>
            <p class="muted" style="font-size:0.82rem;">
              ${
                coop
                  ? `Take turns or sync together! Tap inside the gold ring without crossing the red boundary (<strong>${esc(p1Name)}</strong>: SPACE / Pad 1 · <strong>${esc(p2Name)}</strong>: ENTER / Pad 2).`
                  : `Tap <strong>MATCH PULSE</strong>, press <strong>SPACE</strong>, or hit <strong>Controller A</strong> inside the gold sweet spot without crossing the red boundary!`
              }
            </p>
          </div>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-gold btn-sm" data-sim-active-mg="romance" data-sim-char="${charDef.id}" title="Skip minigame & auto-simulate with Executive Focus bonus">⚡ Sim [RB]</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud">
        <div class="metric-pill">Beats: <strong id="mg-r-count">0 / ${totalBeats}</strong></div>
        <div class="metric-pill">Rhythm: <strong>${isFast ? 'Electric / Playful' : 'Slow-Burn / Hypnotic'}</strong></div>
        <div class="metric-pill">Attunement: <strong id="mg-r-score">0%</strong></div>
        ${formatMmrHudPill(coop, skillCalibration)}
      </div>

      <canvas id="mg-romance-canvas" class="mg-canvas" width="760" height="240"></canvas>

      ${renderTimingMeterHtml('mg-r-timing-meter')}

      <div id="mg-r-feedback" class="mg-feedback" style="margin-top:8px;text-align:center;">Breathe together… feel the expanding velvet aura.</div>

      <div class="${coop ? 'mg-coop-pads' : 'row'}" style="margin-top:12px;justify-content:center;">
        <button id="mg-r-btn" class="btn btn-primary mg-big-pad">💋 ${coop ? `${esc(p1Name)} PULSE [SPACE / Pad 1]` : 'MATCH PULSE [SPACE / A]'}</button>
        ${coop ? `<button id="mg-r-btn2" class="btn btn-gold mg-big-pad">♥ ${esc(p2Name)} PULSE [ENTER / Pad 2]</button>` : ''}
      </div>
    </div>
  `;

  const canvas = document.getElementById('mg-romance-canvas');
  const ctx = canvas.getContext('2d');
  const btn = document.getElementById('mg-r-btn');
  const btn2 = document.getElementById('mg-r-btn2');
  const feedbackEl = document.getElementById('mg-r-feedback');
  const countEl = document.getElementById('mg-r-count');
  const scoreEl = document.getElementById('mg-r-score');

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const rPad = Math.round(((difficulty?.mgWindowMult || 1) - 1) * 20);
  const sweetMin = Math.max(40, 54 - rPad);
  const sweetMax = Math.min(93, 84 + rPad);
  const boundaryR = 98;

  let beat = 0;
  let points = 0;
  let phase = 0;
  let rAnimT = 0;
  let paused = false;
  const countdown = createCountdownState(1.95);
  let lastTs = performance.now();
  let raf = null;
  let finishTimer = null;
  let finished = false;
  let ripple = 0;

  function finish() {
    if (finished) return;
    finished = true;
    cleanupActiveMinigame();
    const pct = Math.min(100, Math.round((points / (totalBeats * 100)) * 100));
    onComplete({ pct, grade: gradeFromScore(pct), coopBonus: coop, practiceMode: getMinigameAssists().practiceMode });
  }

  const unbindQol = bindMgQolToolbar(container, {
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountRomanceMinigame(container, opts)
  });

  function currentRadius() {
    const s = (Math.sin(phase - Math.PI / 2) + 1) / 2;
    return 22 + s * 86;
  }

  function triggerPulse(who = '') {
    if (finished || paused || countdown.active) return;
    const r = currentRadius();
    const sweetMid = (sweetMin + sweetMax) / 2;
    updateTimingMeter('mg-r-timing-meter', (r - sweetMid) / 38);
    beat += 1;
    ripple = 1;

    if (r >= sweetMin && r <= sweetMax) {
      points += 100;
      feedbackEl.textContent = `✦ ${who ? `${who}: ` : ''}ELECTRIC ATTUNEMENT! ${charDef.name.split(' ')[0]}'s breath catches.`;
      feedbackEl.style.color = '#ffd996';
      audio.playSpark();
      const rect = canvas.getBoundingClientRect();
      burstGoldConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
      spawnFloater('✦ ELECTRIC!', { color: '#ffd996', x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 - 20 });
    } else if (r > boundaryR) {
      points += 20;
      feedbackEl.textContent = '⚠ Too fast — brushed past the boundary ring! Ease the pace.';
      feedbackEl.style.color = '#ff7b93';
      audio.playWarning();
    } else if (r >= sweetMin - 16 && r <= boundaryR) {
      points += 74;
      feedbackEl.textContent = `♥ ${who ? `${who}: ` : ''}Warm chemistry — close to the sweet spot!`;
      feedbackEl.style.color = '#9cf5d2';
      audio.playTone(440, 0.35, 'sine', 0.2);
    } else {
      points += 45;
      feedbackEl.textContent = 'A little early — let the tension build longer.';
      feedbackEl.style.color = '#ffba82';
      audio.playTone(329.6, 0.25, 'triangle', 0.16);
    }

    countEl.textContent = `${beat} / ${totalBeats}`;
    scoreEl.textContent = `${Math.round((points / (totalBeats * 100)) * 100)}%`;

    if (beat >= totalBeats) {
      if (!finishTimer) finishTimer = setTimeout(finish, 460);
    } else {
      phase = 0.25;
    }
  }

  function onKey(e) {
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      mountRomanceMinigame(container, opts);
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      triggerPulse(coop ? p1Name : '');
      if (coop) coopSync.sendMinigameTap('p1', 'pulse');
    } else if (coop && e.code === 'Enter') {
      e.preventDefault();
      triggerPulse(p2Name);
      coopSync.sendMinigameTap('p2', 'pulse');
    }
  }

  const unbind1 = bindFastTap(btn, () => {
    triggerPulse(coop ? p1Name : '');
    if (coop) coopSync.sendMinigameTap('p1', 'pulse');
  });
  const unbind2 = btn2
    ? bindFastTap(btn2, () => {
        triggerPulse(p2Name);
        if (coop) coopSync.sendMinigameTap('p2', 'pulse');
      })
    : () => {};

  window.addEventListener('keydown', onKey);
  gamepad.setMinigameHandler((slot, b) => {
    if (b === 'A' || b === 'X') {
      triggerPulse(coop ? (slot === 0 ? p1Name : p2Name) : '');
      if (coop) coopSync.sendMinigameTap(slot === 0 ? 'p1' : 'p2', 'pulse');
    }
  });
  if (coop) {
    coopSync.startMinigameRelay((ev) => {
      if (ev.action === 'pulse') triggerPulse(ev.player === 'p2' ? p2Name : p1Name);
    });
  }

  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    rAnimT += dt;
    if (!paused && countdown.active) {
      stepCountdown(countdown, dt);
    } else if (!paused) {
      phase += dt * speed * 2.1 * getAssistSpeedMult();
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 290);
    bg.addColorStop(0, '#4a1847');
    bg.addColorStop(0.6, '#260d2d');
    bg.addColorStop(1, '#100716');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawSakuraPetals(ctx, canvas.width, canvas.height, rAnimT, 12, 0.42);
    for (let k = 0; k < 6; k++) {
      const ang = rAnimT * 0.6 + (k / 6) * Math.PI * 2;
      drawSparkleStar(ctx, cx + Math.cos(ang) * (sweetMax + 2), cy + Math.sin(ang) * (sweetMax + 2), 5.5, '#fef08a', rAnimT * 2 + k);
    }

    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(cx, cy, boundaryR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 92, 122, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, (sweetMin + sweetMax) / 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(240, 184, 91, 0.28)';
    ctx.lineWidth = sweetMax - sweetMin;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, sweetMax, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 217, 150, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const r = currentRadius();
    const inSweet = r >= sweetMin && r <= sweetMax;
    const overEdge = r > boundaryR;
    const orbGrad = ctx.createRadialGradient(cx, cy, 6, cx, cy, r);
    orbGrad.addColorStop(0, inSweet ? 'rgba(255,230,175,0.9)' : overEdge ? 'rgba(255,80,110,0.8)' : 'rgba(224,66,101,0.75)');
    orbGrad.addColorStop(1, inSweet ? 'rgba(240,184,91,0.22)' : 'rgba(176,108,255,0.12)');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = orbGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = inSweet ? '#ffd996' : overEdge ? '#ff4769' : '#e04265';
    ctx.stroke();

    // Sculpted Breathing Kawaii Heart Inside the Pulse Aura!
    drawCuteHeart(ctx, cx, cy + 2, Math.max(14, r * 0.44), inSweet ? '#ff7eb6' : '#f43f5e', '#fff5fa', true);

    ctx.fillStyle = 'rgba(255,240,225,0.75)';
    ctx.font = '12px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOLD ZONE = SWEET SPOT   ·   RED DASHED = BOUNDARY LIMIT', cx, canvas.height - 12);

    if (ripple > 0.02) {
      ctx.beginPath();
      ctx.arc(cx, cy, r + (1 - ripple) * 35, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,217,150,${ripple})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ripple *= 0.88;
    }

    if (paused) {
      drawCanvasOverlayMessage(ctx, canvas.width, canvas.height, {
        title: '⏸ PAUSED',
        subtitle: 'Press [P] or Resume to continue · [R] to Restart',
        accent: '#f0b85b'
      });
    } else if (countdown.active) {
      drawCountdownOnCanvas(ctx, canvas.width, canvas.height, countdown);
    }

    if (!finished) raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  activeCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    if (finishTimer) clearTimeout(finishTimer);
    window.removeEventListener('keydown', onKey);
    unbindQol();
    unbind1();
    unbind2();
  };
}

// =====================================================================
// 3. FRIENDSHIP MINIGAME — ESPRESSO POUR & BACKSTAGE BANTER (CO-OP!)
// =====================================================================
const BANTER_TRIVIA = [
  {
    q: 'A nervous first-timer freezes mid-chorus at karaoke night. Best pro-host move?',
    options: [
      { label: 'Warmly harmonize softly & drop monitor harshness so they find pitch', ok: true },
      { label: 'Crack a loud teasing joke over the PA system', ok: false },
      { label: 'Cut their track early and jump to a VIP regular', ok: false }
    ]
  },
  {
    q: 'Your lead singer hits 74% fatigue two days before Opening Night. Smartest call?',
    options: [
      { label: 'Schedule vocal rest & a low-fatigue chemistry talk instead of heavy drills', ok: true },
      { label: 'Run two extra marathon tech rehearsals to force perfection', ok: false },
      { label: 'Double their caffeine and hope their voice holds', ok: false }
    ]
  },
  {
    q: 'Two brilliant duet leads have backstage ego friction. What solves it best?',
    options: [
      { label: 'Give each clear spotlight ownership + run a shared rhythmic warm-up circle', ok: true },
      { label: 'Criticize one in front of the ensemble to establish dominance', ok: false },
      { label: 'Ignore it and let them fight onstage', ok: false }
    ]
  },
  {
    q: 'Your gala bar line stalls 10 minutes before the headliner goes on. Fastest real-world fix?',
    options: [
      { label: 'Switch to 2 pre-batched signature cocktails + open a fast-pour champagne lane', ok: true },
      { label: 'Keep muddling custom 8-ingredient drinks and delay the show', ok: false },
      { label: 'Close the bar completely until intermission', ok: false }
    ]
  }
];

export function mountFriendshipMinigame(container, { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', difficulty = null, onComplete }) {
  cleanupActiveMinigame();
  const pickedQuestions = [...BANTER_TRIVIA].sort(() => Math.random() - 0.5).slice(0, 2);
  let pourScore = 0;
  let triviaScore = 0;
  let step = 'pour';
  let fill = 0;
  let dir = 1;
  let raf = null;
  let nextTimer = null;
  let cancelled = false;

  function renderPour() {
    container.innerHTML = `
      <div class="modal-card mg-card">
        <div class="between" style="margin-bottom:12px;">
          <div class="row">
            <img src="${charDef.portrait}" alt="${esc(charDef.name)}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--emerald);" />
            <div>
              <span class="tag tag-emerald">${coop ? `👥 Co-Op Hangout (${esc(p1Name)} pours, ${esc(p2Name)} answers!)` : '🤝 Friendship Hangout Minigame'}</span>
              <h2 style="margin-top:4px;">Espresso &amp; Banter with ${esc(charDef.name.split(' ')[0])}</h2>
              <p class="muted" style="font-size:0.84rem;">Step 1 of 3: Stop the velvet espresso pour right inside the golden crema zone (68%–86%)!</p>
            </div>
          </div>
          <div class="row" style="gap:6px;">
            <button class="btn btn-gold btn-sm" data-sim-active-mg="friendship" data-sim-char="${charDef.id}" title="Skip minigame & auto-simulate with Executive Focus bonus">⚡ Sim [RB]</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-pour-wrap">
          <div class="mg-pour-bar">
            <div class="mg-pour-target"></div>
            <div id="mg-pour-fill" class="mg-pour-fill" style="width:0%;"></div>
          </div>
          <div class="between muted" style="font-size:0.78rem;margin-top:6px;">
            <span>Too Short</span>
            <span style="color:var(--gold-soft);font-weight:700;">★ Perfect Golden Crema (68%–86%)</span>
            <span>Overflow!</span>
          </div>
        </div>

        <div id="mg-f-feedback" class="mg-feedback" style="margin-top:12px;text-align:center;">Watch the espresso meter rise…</div>
        <div class="row" style="margin-top:12px;justify-content:center;">
          <button id="mg-pour-btn" class="btn btn-gold mg-big-pad">☕ STOP POUR [SPACE / A]</button>
        </div>
      </div>
    `;

    const fillEl = document.getElementById('mg-pour-fill');
    const pourBtn = document.getElementById('mg-pour-btn');
    const fb = document.getElementById('mg-f-feedback');
    let last = performance.now();

    function stopPour() {
      if (step !== 'pour') return;
      step = 'q0';
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      gamepad.setMinigameHandler(null);
      if (fill >= 68 && fill <= 86) {
        pourScore = 100;
        fb.textContent = `✦ PERFECT POUR (${Math.round(fill)}%)! ${charDef.name.split(' ')[0]} is seriously impressed!`;
        fb.style.color = '#ffd996';
        audio.playSuccess();
      } else if (fill >= 54 && fill <= 93) {
        pourScore = 70;
        fb.textContent = `☕ Smooth cup (${Math.round(fill)}%) — solid barista instincts!`;
        fb.style.color = '#9cf5d2';
        audio.playClick();
      } else {
        pourScore = 35;
        fb.textContent = `Oops (${Math.round(fill)}%) — we'll laugh it off with extra napkins!`;
        fb.style.color = '#ff9c54';
        audio.playWarning();
      }
      nextTimer = setTimeout(() => {
        if (!cancelled) renderTrivia(0);
      }, 600);
    }

    function onKey(e) {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        stopPour();
      }
    }

    const unbind = bindFastTap(pourBtn, stopPour);
    window.addEventListener('keydown', onKey);
    gamepad.setMinigameHandler((_, b) => {
      if (b === 'A' || b === 'X') stopPour();
    });

    function loop(ts) {
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      fill += dir * dt * 84 * (difficulty?.mgSpeedMult || 1);
      if (fill >= 100) { fill = 100; dir = -1; }
      if (fill <= 0) { fill = 0; dir = 1; }
      fillEl.style.width = `${fill}%`;
      if (step === 'pour') raf = requestAnimationFrame(loop);
    }

    raf = requestAnimationFrame(loop);
    activeCleanup = () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      if (nextTimer) clearTimeout(nextTimer);
      window.removeEventListener('keydown', onKey);
      unbind();
    };
  }

  function renderTrivia(idx) {
    const item = pickedQuestions[idx];
    const shuffledOpts = [...item.options].sort(() => Math.random() - 0.5);
    const turnLabel = coop ? (idx === 0 ? `${p2Name}'s Call!` : `${p1Name} & ${p2Name} Team Call!`) : 'Your Pro Opinion:';
    container.innerHTML = `
      <div class="modal-card mg-card">
        <div class="between" style="margin-bottom:14px;">
          <div>
            <span class="tag tag-emerald">🤝 Backstage Shop Talk · Step ${idx + 2} of 3</span>
            <h2 style="margin-top:6px;">${esc(charDef.name.split(' ')[0])} asks (${esc(turnLabel)})</h2>
          </div>
          <div class="row" style="gap:6px;">
            <button class="btn btn-gold btn-sm" data-sim-active-mg="friendship" data-sim-char="${charDef.id}" title="Skip minigame & auto-simulate with Executive Focus bonus">⚡ Sim [RB]</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>
        <div class="vn-quote" style="margin-bottom:14px;">"${esc(item.q)}"</div>
        <div class="stack" style="gap:9px;">
          ${shuffledOpts
            .map(
              (o, i) => `
              <button class="choice-btn" data-mg-trivia="${o.ok ? '1' : '0'}" data-idx="${i}">
                <span class="choice-style">Option ${i + 1} · [${['1 / A', '2 / X', '3 / Y'][i]}]</span>
                <div>${esc(o.label)}</div>
              </button>`
            )
            .join('')}
        </div>
      </div>
    `;

    const pickOption = (optIdx) => {
      const btn = container.querySelector(`[data-idx="${optIdx}"]`);
      if (!btn) return;
      const ok = btn.getAttribute('data-mg-trivia') === '1';
      if (ok) {
        triviaScore += 100;
        audio.playSuccess();
      } else {
        triviaScore += 30;
        audio.playWarning();
      }
      gamepad.setMinigameHandler(null);
      window.removeEventListener('keydown', onTriviaKey);
      if (idx + 1 < pickedQuestions.length) {
        renderTrivia(idx + 1);
      } else {
        cleanupActiveMinigame();
        const pct = Math.round((pourScore + triviaScore) / 3);
        onComplete({ pct, grade: gradeFromScore(pct), coopBonus: coop });
      }
    };

    const onTriviaKey = (e) => {
      if (['1', '2', '3'].includes(e.key)) pickOption(Number(e.key) - 1);
    };
    window.addEventListener('keydown', onTriviaKey);

    gamepad.setMinigameHandler((_, b) => {
      if (b === 'A') pickOption(0);
      else if (b === 'X') pickOption(1);
      else if (b === 'Y') pickOption(2);
    });

    container.querySelectorAll('[data-mg-trivia]').forEach((b) => {
      b.addEventListener('click', () => pickOption(Number(b.getAttribute('data-idx'))));
    });

    activeCleanup = () => {
      window.removeEventListener('keydown', onTriviaKey);
    };
  }

  renderPour();
}

// =====================================================================
// 4. CASTING MINIGAME — AUDITION DIRECTOR CUE RADAR (CO-OP SPLIT CONSOLE!)
// =====================================================================
export function mountCastingMinigame(container, opts) {
  const { coop = false, p1Name = 'P1', p2Name = 'P2', difficulty = null, skillCalibration = null, onComplete } = opts;
  cleanupActiveMinigame();
  const cues = [
    { id: 0, icon: '🎤', label: 'Vocal Belt', key: '1', padHint: coop ? `${p1Name}: 1 / Pad 1 X` : '1 / X', owner: 0, freq: 392 },
    { id: 1, icon: '🎭', label: 'Silent Beat', key: '2', padHint: coop ? `${p1Name}: 2 / Pad 1 A` : '2 / A', owner: 0, freq: 329.6 },
    { id: 2, icon: '👁', label: 'Eye Chemistry', key: '3', padHint: coop ? `${p2Name}: 3 / Pad 2 X` : '3 / Y', owner: 1, freq: 440 },
    { id: 3, icon: '✨', label: 'Spotlight Hit', key: '4', padHint: coop ? `${p2Name}: 4 / Pad 2 A` : '4 / B', owner: 1, freq: 523.3 }
  ];
  const totalRounds = coop ? 8 : 6;
  let round = 0;
  let activeCue = 0;
  let points = 0;
  let roundTimer = null;
  let roundStart = 0;
  let finished = false;

  container.innerHTML = `
    <div class="modal-card mg-card">
      <div class="between" style="margin-bottom:12px;">
        <div>
          <span class="tag tag-gold">${coop ? '👥 Co-Op Split Casting Console (+20% Bonus)' : '🎬 Casting Audition Minigame'}</span>
          <h2 style="margin-top:6px;">Director's Chemistry Cue Radar</h2>
          <p class="muted" style="font-size:0.84rem;">
            ${
              coop
                ? `<strong>${esc(p1Name)}</strong> owns Top Row (1–2 / Pad 1) · <strong>${esc(p2Name)}</strong> owns Bottom Row (3–4 / Pad 2) — tap the glowing spotlight cue fast!`
                : `Tap the glowing audition pad (or press <strong>1–4</strong> / Controller <strong>X, A, Y, B</strong>) to direct a showstopping read!`
            }
          </p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-gold btn-sm" data-sim-active-mg="casting" title="Skip minigame & auto-simulate with Executive Focus bonus">⚡ Sim [RB]</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml({ extraHtml: '<button type="button" class="btn btn-ghost btn-xs" id="mg-c-hint">💡 Cue Hint [H]</button>' })}

      <div class="mg-hud">
        <div class="metric-pill">Cue: <strong id="mg-c-round">1 / ${totalRounds}</strong></div>
        <div class="metric-pill">Audition Heat: <strong id="mg-c-score">0%</strong></div>
        ${formatMmrHudPill(coop, skillCalibration)}
      </div>

      <div class="grid-2" style="gap:12px;margin-top:14px;">
        ${cues
          .map(
            (c) => `
            <button class="mg-cue-pad ${coop && c.owner === 1 ? 'p2-pad' : ''}" data-mg-cue="${c.id}">
              <span class="mg-cue-key">[${esc(c.padHint)}]</span>
              <div style="font-size:1.85rem;">${c.icon}</div>
              <strong>${c.label}</strong>
            </button>`
          )
          .join('')}
      </div>

      <div id="mg-c-feedback" class="mg-feedback" style="margin-top:14px;text-align:center;">Watch for the golden spotlight pad…</div>
    </div>
  `;

  const pads = [...container.querySelectorAll('[data-mg-cue]')];
  const roundEl = document.getElementById('mg-c-round');
  const scoreEl = document.getElementById('mg-c-score');
  const fb = document.getElementById('mg-c-feedback');

  let paused = false;

  function finish() {
    if (finished) return;
    finished = true;
    cleanupActiveMinigame();
    const pct = Math.min(100, Math.round((points / (totalRounds * 100)) * 100));
    onComplete({ pct, grade: gradeFromScore(pct), coopBonus: coop, practiceMode: getMinigameAssists().practiceMode });
  }

  function showCueHint() {
    if (finished) return;
    const c = cues[activeCue];
    if (!c) return;
    fb.textContent = `💡 Cue Hint: Hit [${c.key}] ${c.icon} ${c.label}!`;
    fb.style.color = '#9cf5d2';
    audio.playSpark();
  }
  document.getElementById('mg-c-hint')?.addEventListener('click', showCueHint);

  const unbindQol = bindMgQolToolbar(container, {
    onPauseToggle: () => {
      paused = !paused;
      if (paused && roundTimer) {
        clearTimeout(roundTimer);
        roundTimer = null;
        fb.textContent = '⏸ Paused — timer frozen! Press [P] or Resume to continue.';
      } else if (!paused) {
        fb.textContent = '▶ Resumed — hit the glowing cue!';
        nextRound();
      }
      return paused;
    },
    onRestart: () => mountCastingMinigame(container, opts)
  });

  function nextRound() {
    if (finished || paused) return;
    if (round >= totalRounds) {
      finish();
      return;
    }
    if (roundTimer) clearTimeout(roundTimer);
    activeCue = Math.floor(Math.random() * cues.length);
    roundStart = performance.now();
    roundEl.textContent = `${round + 1} / ${totalRounds}`;
    pads.forEach((p, i) => p.classList.toggle('lit', i === activeCue));

    roundTimer = setTimeout(() => {
      if (paused || finished) return;
      round += 1;
      fb.textContent = 'Too slow — missed the audition cue!';
      fb.style.color = '#ff8599';
      audio.playWarning();
      scoreEl.textContent = `${Math.round((points / (totalRounds * 100)) * 100)}%`;
      nextRound();
    }, Math.round(2400 / ((difficulty?.mgSpeedMult || 1) * getAssistSpeedMult())));
  }

  function hitPad(idx) {
    if (finished || paused) return;
    if (roundTimer) clearTimeout(roundTimer);
    const elapsed = performance.now() - roundStart;
    round += 1;
    if (idx === activeCue) {
      const gain = elapsed < 750 ? 100 : elapsed < 1350 ? 85 : 68;
      points += gain;
      fb.textContent = gain === 100 ? '✦ RAZOR SHARP READ! Casting director leans forward!' : '✓ Clean cue call!';
      fb.style.color = gain === 100 ? '#ffd996' : '#9cf5d2';
      audio.playTone(cues[idx].freq, 0.25, 'triangle', 0.22);
    } else {
      points += 15;
      fb.textContent = 'Wrong cue called — actors lost a half-beat!';
      fb.style.color = '#ff8599';
      audio.playWarning();
    }
    scoreEl.textContent = `${Math.round((points / (totalRounds * 100)) * 100)}%`;
    nextRound();
  }

  const unbinds = pads.map((p) =>
    bindFastTap(p, () => {
      const idx = Number(p.getAttribute('data-mg-cue'));
      hitPad(idx);
      if (coop) coopSync.sendMinigameTap(idx < 2 ? 'p1' : 'p2', `cue:${idx}`);
    })
  );

  function onKey(e) {
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      mountCastingMinigame(container, opts);
      return;
    }
    if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      showCueHint();
      return;
    }
    if (['1', '2', '3', '4'].includes(e.key)) {
      e.preventDefault();
      const idx = Number(e.key) - 1;
      hitPad(idx);
      if (coop) coopSync.sendMinigameTap(idx < 2 ? 'p1' : 'p2', `cue:${idx}`);
    }
  }
  window.addEventListener('keydown', onKey);

  gamepad.setMinigameHandler((slot, b) => {
    let idx = -1;
    if (coop && gamepad.getCount() >= 2) {
      if (slot === 0 && b === 'X') idx = 0;
      else if (slot === 0 && b === 'A') idx = 1;
      else if (slot === 1 && b === 'X') idx = 2;
      else if (slot === 1 && b === 'A') idx = 3;
    } else {
      // Solo OR single-controller Co-Op: all 4 face buttons hit all 4 cues!
      if (b === 'X') idx = 0;
      else if (b === 'A') idx = 1;
      else if (b === 'Y') idx = 2;
      else if (b === 'B') idx = 3;
    }
    if (idx >= 0) {
      hitPad(idx);
      if (coop) coopSync.sendMinigameTap(idx < 2 ? 'p1' : 'p2', `cue:${idx}`);
    }
  });

  if (coop) {
    coopSync.startMinigameRelay((ev) => {
      if (ev.action?.startsWith('cue:')) hitPad(Number(ev.action.split(':')[1]));
    });
  }

  nextRound();
  activeCleanup = () => {
    finished = true;
    if (roundTimer) clearTimeout(roundTimer);
    window.removeEventListener('keydown', onKey);
    unbindQol();
    unbinds.forEach((u) => u());
  };
}

// =====================================================================
// 5. SHOWTIME TECH DESK (3 CHANNELS SOLO · 4 CHANNELS 2-PLAYER CO-OP!)
// =====================================================================
export function mountShowtimeMinigame(container, opts) {
  const { contextLabel, coop = false, p1Name = 'P1', p2Name = 'P2', difficulty = null, skillCalibration = null, onComplete } = opts;
  cleanupActiveMinigame();
  const duration = 12;
  const dMult = difficulty?.mgSpeedMult || 1;
  const channels = coop
    ? [
        { name: `${p1Name}: Spotlights`, key: '1 / P1 X', level: 80, drain: Math.round(15 * dMult), color: '#f0b85b', owner: 0 },
        { name: `${p1Name}: Vocal Mix`, key: '2 / P1 A', level: 82, drain: Math.round(17 * dMult), color: '#e04265', owner: 0 },
        { name: `${p2Name}: Stage FX`, key: '3 / P2 X', level: 78, drain: Math.round(15 * dMult), color: '#b06cff', owner: 1 },
        { name: `${p2Name}: Crowd Hype`, key: '4 / P2 A', level: 80, drain: Math.round(16 * dMult), color: '#38d399', owner: 1 }
      ]
    : [
        { name: 'Spotlights Rig', key: '1 / X', level: 78, drain: Math.round(15 * dMult), color: '#f0b85b', owner: 0 },
        { name: 'Vocal Mix Console', key: '2 / A', level: 82, drain: Math.round(18 * dMult), color: '#e04265', owner: 0 },
        { name: 'Stage FX & Curtain', key: '3 / Y', level: 74, drain: Math.round(14 * dMult), color: '#b06cff', owner: 0 }
      ];

  container.innerHTML = `
    <div class="modal-card mg-card">
      <div class="between" style="margin-bottom:12px;">
        <div>
          <span class="tag tag-violet">${coop ? '👥 Co-Op 4-Channel Mixing Desk (+20% Bonus)' : '🎛 Live Showtime Tech Desk'}</span>
          <h2 style="margin-top:6px;">${esc(contextLabel || 'Stage Tech & Cue Balance')}</h2>
          <p class="muted" style="font-size:0.84rem;">
            Keep every live channel inside the glowing green/gold zone for 12 seconds! Tap <strong>Boost</strong>, press <strong>1–${channels.length}</strong>, or use your controller!
          </p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-gold btn-sm" data-sim-active-mg="showtime" title="Skip minigame & auto-simulate with Executive Focus bonus">⚡ Sim [RB]</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml({ extraHtml: '<button type="button" class="btn btn-gold btn-xs" id="mg-s-balance" title="Instant assist: boost whichever channel is lowest right now [B]">⚡ Boost Lowest [B]</button>' })}

      <div class="mg-hud">
        <div class="metric-pill">Time Left: <strong id="mg-s-time">${duration}.0s</strong></div>
        <div class="metric-pill">Live Tech Sync: <strong id="mg-s-score">100%</strong></div>
        ${formatMmrHudPill(coop, skillCalibration)}
      </div>

      <div class="${coop ? 'grid-4' : 'grid-3'}" style="margin-top:16px;gap:12px;">
        ${channels
          .map(
            (ch, i) => `
            <div class="mini-card stack" style="align-items:center;text-align:center;">
              <strong style="font-size:0.84rem;">${esc(ch.name)}</strong>
              <div class="mg-fader-track">
                <div class="mg-fader-safe"></div>
                <div id="mg-fader-${i}" class="mg-fader-fill" style="height:${ch.level}%;background:${ch.color};"></div>
              </div>
              <button class="btn ${ch.owner === 1 ? 'btn-primary' : 'btn-gold'} btn-sm" style="width:100%;min-height:44px;" data-mg-boost="${i}">⚡ [${ch.key}]</button>
            </div>`
          )
          .join('')}
      </div>
    </div>
  `;

  const timeEl = document.getElementById('mg-s-time');
  const scoreEl = document.getElementById('mg-s-score');
  const faders = channels.map((_, i) => document.getElementById(`mg-fader-${i}`));
  let elapsed = 0;
  let goodTicks = 0;
  let totalTicks = 0;
  let paused = false;
  let last = performance.now();
  let raf = null;
  let finished = false;

  function boostLowest() {
    if (finished || paused) return;
    let minIdx = 0;
    channels.forEach((ch, idx) => {
      if (ch.level < channels[minIdx].level) minIdx = idx;
    });
    boost(minIdx);
  }
  document.getElementById('mg-s-balance')?.addEventListener('click', boostLowest);

  const unbindQol = bindMgQolToolbar(container, {
    onPauseToggle: () => {
      paused = !paused;
      last = performance.now();
      return paused;
    },
    onRestart: () => mountShowtimeMinigame(container, opts)
  });

  function boost(idx) {
    if (finished || paused || !channels[idx]) return;
    channels[idx].level = Math.min(96, channels[idx].level + 22);
    audio.playTone(300 + idx * 85, 0.14, 'triangle', 0.16);
  }

  const unbinds = [...container.querySelectorAll('[data-mg-boost]')].map((b) =>
    bindFastTap(b, () => {
      const idx = Number(b.getAttribute('data-mg-boost'));
      boost(idx);
      if (coop) coopSync.sendMinigameTap(idx < 2 ? 'p1' : 'p2', `boost:${idx}`);
    })
  );

  function onKey(e) {
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      mountShowtimeMinigame(container, opts);
      return;
    }
    if (e.key === 'b' || e.key === 'B') {
      e.preventDefault();
      boostLowest();
      return;
    }
    const n = Number(e.key);
    if (n >= 1 && n <= channels.length) {
      e.preventDefault();
      const idx = n - 1;
      boost(idx);
      if (coop) coopSync.sendMinigameTap(idx < 2 ? 'p1' : 'p2', `boost:${idx}`);
    }
  }
  window.addEventListener('keydown', onKey);

  gamepad.setMinigameHandler((slot, b) => {
    let idx = -1;
    if (coop && gamepad.getCount() >= 2) {
      if (slot === 0 && b === 'X') idx = 0;
      else if (slot === 0 && b === 'A') idx = 1;
      else if (slot === 1 && b === 'X') idx = 2;
      else if (slot === 1 && b === 'A') idx = 3;
    } else {
      if (b === 'X') idx = 0;
      else if (b === 'A') idx = 1;
      else if (b === 'Y') idx = 2;
      else if (b === 'B' && channels.length >= 4) idx = 3;
    }
    if (idx >= 0) {
      boost(idx);
      if (coop) coopSync.sendMinigameTap(idx < 2 ? 'p1' : 'p2', `boost:${idx}`);
    }
  });

  if (coop) {
    coopSync.startMinigameRelay((ev) => {
      if (ev.action?.startsWith('boost:')) boost(Number(ev.action.split(':')[1]));
    });
  }

  function loop(ts) {
    if (finished) return;
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    if (paused) {
      raf = requestAnimationFrame(loop);
      return;
    }
    const speedFactor = getAssistSpeedMult();
    elapsed += dt;
    totalTicks += 1;

    let allGood = 0;
    channels.forEach((ch, i) => {
      const jitter = (Math.sin(elapsed * (3.2 + i)) + 1) * 4.5;
      ch.level = Math.max(8, ch.level - (ch.drain + jitter) * speedFactor * dt);
      faders[i].style.height = `${ch.level}%`;
      if (ch.level >= 48) allGood += 1;
    });
    goodTicks += allGood / channels.length;

    const remaining = Math.max(0, duration - elapsed);
    const pct = Math.min(100, Math.round((goodTicks / Math.max(1, totalTicks)) * 100));
    timeEl.textContent = `${remaining.toFixed(1)}s`;
    scoreEl.textContent = `${pct}%`;

    if (elapsed >= duration) {
      finished = true;
      cleanupActiveMinigame();
      audio.playSuccess();
      onComplete({ pct, grade: gradeFromScore(pct), coopBonus: coop, practiceMode: getMinigameAssists().practiceMode });
      return;
    }
    raf = requestAnimationFrame(loop);
  }

  raf = requestAnimationFrame(loop);
  activeCleanup = () => {
    finished = true;
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    unbindQol();
    unbinds.forEach((u) => u());
  };
}
