// Velvet & Spotlight — 3 Luxury Consent-First BDSM / D/s Dating Minigames
// Tasteful, emotionally rewarding, silky tactile artistry:
//   1. 🎀 Velvet Shibari (Silk Knot & Consent Calibration) — Hold/Release Tension Canvas + Aftercare
//   2. 🕯️ Candlelight & Feather (Sensory Flame & Tempo Attunement) — Breath-Wave Sensory Canvas
//   3. 👑 Velvet Command & Aftercare (D/s Power Dynamic & Psychological Attunement) — Dynamic-Matched Dance

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { coopSync } from '../engine/coopSync.js';
import {
  bindMgQolToolbar,
  createCountdownState,
  drawCanvasOverlayMessage,
  drawCountdownOnCanvas,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml,
  stepCountdown
} from '../engine/minigameAssists.js';
import { getCharBond, getDiscoveryLevel } from '../engine/state.js';
import { KINK_EXPERIENCES, getCharacterMatchedKinks, getKinkById } from '../data/kinkCatalog.js';
import { burstGoldConfetti, burstThemedParticles, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let activeBdsmCleanup = null;
export function cleanupBdsmMinigame() {
  gamepad.setMinigameHandler(null);
  coopSync.stopMinigameRelay();
  if (typeof activeBdsmCleanup === 'function') {
    try { activeBdsmCleanup(); } catch {}
    activeBdsmCleanup = null;
  }
}

function getDynamicArchetype(charDef) {
  const blob = [
    charDef?.dynamics?.powerDynamic || '',
    charDef?.dynamics?.intensityStyle || '',
    ...(charDef?.dynamics?.kinkTags || [])
  ]
    .join(' ')
    .toLowerCase();
  if (/dominant|sadist|strict|command|queen|alpha/.test(blob) && !/submissive/.test(blob)) return 'dominant';
  if (/submissive|masochist|surrender|praise|guided|obedien/.test(blob) && !/dominant/.test(blob)) return 'submissive';
  return 'switch';
}

function formatMmrBadge(coop, skillCalibration, fallbackTitle) {
  if (!skillCalibration) return '';
  const rankPrefix = skillCalibration.publicRankLabel ? `${skillCalibration.publicRankLabel} · ` : '';
  const txt = coop
    ? skillCalibration.p1Badge && skillCalibration.p2Badge
      ? `${rankPrefix}🏅 ${fallbackTitle} MMR: ${skillCalibration.p1Badge} · ${skillCalibration.p2Badge}`
      : ''
    : skillCalibration.badge
    ? `${rankPrefix}${skillCalibration.badge}`
    : '';
  return txt
    ? `<div class="metric-pill" style="border-color:rgba(240,184,91,0.55);font-size:0.74rem;">${esc(txt)}</div>`
    : '';
}

function playVelvetChord(rootFreq = 261.6, warm = true) {
  audio.playTone(rootFreq, 0.42, 'sine', 0.16);
  audio.playTone(rootFreq * (warm ? 1.25 : 1.2), 0.48, 'triangle', 0.12);
  setTimeout(() => audio.playTone(rootFreq * 1.5, 0.55, 'sine', 0.11), 65);
}

// =========================================================================
// 1. 🎀 VELVET SHIBARI — SILK KNOT & CONSENT CALIBRATION (HOLD & RELEASE)
// =========================================================================
export function mountShibariMinigame(
  container,
  { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', difficulty = null, skillCalibration = null, onComplete }
) {
  cleanupBdsmMinigame();
  const first = (charDef?.name || 'Partner').split(' ')[0];
  const arch = getDynamicArchetype(charDef);
  const totalKnots = coop ? 6 : 5;
  const winMult = skillCalibration?.winMult || difficulty?.mgWindowMult || 1.0;
  const speedMult = skillCalibration?.speedMult || difficulty?.mgSpeedMult || 1.0;

  // Sweet-spot band in 0..100 tension (wider for Supportive/Bronze MMR, crisp for Gold+!)
  const bandHalf = Math.min(18, Math.max(9, Math.round(12 * winMult)));
  const sweetCenter = 74;
  const sweetMin = sweetCenter - bandHalf;
  const sweetMax = Math.min(93, sweetCenter + bandHalf);

  let phase = 'consent'; // 'consent' | 'weave' | 'aftercare' | 'done'
  let intention = { label: 'Silk & Calm Surrender', color: '#f0b85b', bonus: 4 };
  let knotIdx = 0;
  let scorePts = 0;
  let holding = false;
  let tension = 0;
  let p2Anchored = false;
  let completedKnots = [];
  let raf = null;
  let lastTs = performance.now();
  let shimmerT = 0;
  let finished = false;

  const intentions = [
    {
      id: 'calm',
      label: '🎀 Silk & Calm Surrender',
      desc: 'Unhurried, steady warmth & reassuring presence.',
      quote:
        arch === 'dominant'
          ? `"Mmm—slow silk and steady hands? Show me your artistry, darling."`
          : `"Yes… set the pace calmly. I love feeling how attentive your hands are."`,
      color: '#f0b85b'
    },
    {
      id: 'tension',
      label: '🔥 Electric Tension & Praise',
      desc: 'Taut satin poise paired with whispered affirmation.',
      quote:
        arch === 'dominant'
          ? `"Bold intention. Keep that crisp focus and don't break eye contact."`
          : `"My pulse is already racing… tell me when I'm doing well."`,
      color: '#ff6b9d'
    },
    {
      id: 'switch',
      label: '⚖️ Velvet Switch — Shared Rhythm',
      desc: 'Playful push-and-pull where both partners guide the silk.',
      quote: `"Half yours, half mine—let's see how seamlessly our rhythm locks."`,
      color: '#c084fc'
    }
  ];

  function finish(aftercareBonus = 10) {
    if (finished) return;
    finished = true;
    cleanupBdsmMinigame();
    const rawPct = Math.round((scorePts / (totalKnots * 100)) * 90 + aftercareBonus);
    const pct = Math.max(45, Math.min(100, rawPct));
    onComplete({
      pct,
      grade: gradeFromScore(pct),
      coopBonus: coop,
      aftercareCompleted: true,
      intentionLabel: intention.label
    });
  }

  function renderConsentStage() {
    container.innerHTML = `
      <div class="modal-card mg-card" style="max-width:780px;border-color:rgba(240,184,91,0.55);background:linear-gradient(155deg, rgba(34,10,36,0.97), rgba(14,6,22,0.98));">
        <div class="between" style="margin-bottom:12px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-crimson">🎀 VELVET SHIBARI · ART OF SILK &amp; CONSENT</span>
            <h2 style="margin-top:6px;">Silk Knot Calibration with ${esc(charDef?.name || 'Partner')}</h2>
            <p class="muted" style="font-size:0.84rem;">
              Dynamic: <strong style="color:var(--gold-soft);">${esc(charDef?.dynamics?.powerDynamic || 'Sensual Switch')}</strong> · Every unforgettable D/s scene begins with a warm, explicit intention &amp; safeword check-in.
            </p>
          </div>
          <div class="row" style="gap:6px;">
            <button class="btn btn-gold btn-sm" data-sim-active-mg="bdsm_shibari" data-sim-char="${esc(charDef?.id || '')}">⚡ Sim [RB]</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud" style="margin-bottom:12px;">
          <div class="metric-pill">Step: <strong>1 / 3 · Consent &amp; Intention</strong></div>
          ${formatMmrBadge(coop, skillCalibration, 'Shibari')}
        </div>

        <div class="mini-card between" style="margin-bottom:14px;gap:14px;border-color:rgba(255,107,157,0.4);">
          <img src="${esc(charDef?.portrait || 'assets/images/elena.jpg')}" alt="${esc(first)}" style="width:74px;height:74px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);" />
          <div style="flex:1;">
            <div style="font-size:0.88rem;color:#ffe6f0;line-height:1.45;">
              <em>${esc(first)} lets a ribbon of crimson silk slide gently across their wrist, eyes warm and trusting.</em>
              "Before we tie the first knot—what mood are we setting tonight, and what's our green-light rhythm?"
            </div>
          </div>
        </div>

        <div class="stack" style="gap:9px;">
          ${intentions
            .map(
              (it, idx) => `
              <button class="choice-btn" id="shibari-int-${idx}" data-shibari-intent="${idx}">
                <span class="choice-style">${esc(it.label)} · [Key ${idx + 1}]</span>
                <div style="font-size:0.84rem;">${esc(it.desc)}</div>
              </button>`
            )
            .join('')}
        </div>
      </div>
    `;

    intentions.forEach((it, idx) => {
      document.getElementById(`shibari-int-${idx}`)?.addEventListener('click', () => {
        intention = it;
        playVelvetChord(293.66, true);
        screenAuraFlash('romance');
        phase = 'weave';
        renderWeaveStage();
      });
    });

    const onConsentKey = (e) => {
      if (phase !== 'consent') return;
      if (['1', '2', '3'].includes(e.key)) {
        document.getElementById(`shibari-int-${Number(e.key) - 1}`)?.click();
      }
    };
    window.addEventListener('keydown', onConsentKey);
    gamepad.setMinigameHandler((_, btn) => {
      if (phase !== 'consent') return;
      if (btn === 'A' || btn === 'X') document.getElementById('shibari-int-0')?.click();
      else if (btn === 'Y') document.getElementById('shibari-int-1')?.click();
      else if (btn === 'B') document.getElementById('shibari-int-2')?.click();
    });
    activeBdsmCleanup = () => {
      window.removeEventListener('keydown', onConsentKey);
      if (raf) cancelAnimationFrame(raf);
    };
  }

  function renderWeaveStage() {
    cleanupBdsmMinigame();
    container.innerHTML = `
      <div class="modal-card mg-card" style="max-width:820px;border-color:rgba(240,184,91,0.55);background:linear-gradient(155deg, rgba(34,10,36,0.97), rgba(14,6,22,0.98));">
        <div class="between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-gold">🎀 ${esc(intention.label)} · STEP 2 / 3</span>
            <h2 style="margin-top:6px;">Weave the Silk Lattice with ${esc(first)}</h2>
            <p class="muted" style="font-size:0.82rem;">
              <strong>HOLD</strong> the Silk Pad (or <strong>SPACE / Pad A</strong>) to draw tension into the <strong>Glowing Gold Zone (${sweetMin}%–${sweetMax}%)</strong>, then <strong>RELEASE</strong> smoothly to lock each knot without over-tightening!
              ${coop ? ` · <strong>${esc(p2Name)}</strong> taps Breath Praise (<strong>ENTER / Pad 2 A</strong>) for +20% Duet Bliss!` : ''}
            </p>
          </div>
          <div class="row" style="gap:6px;">
            <button class="btn btn-gold btn-sm" data-sim-active-mg="bdsm_shibari" data-sim-char="${esc(charDef?.id || '')}">⚡ Sim [RB]</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud">
          <div class="metric-pill">Silk Knots: <strong id="shib-count">0 / ${totalKnots}</strong></div>
          <div class="metric-pill">Tension: <strong id="shib-tens">0%</strong></div>
          <div class="metric-pill">Harmony: <strong id="shib-score">0%</strong></div>
          ${formatMmrBadge(coop, skillCalibration, 'Shibari')}
        </div>

        <canvas id="shibari-canvas" class="mg-canvas" width="760" height="235"></canvas>
        <div id="shib-feedback" class="mg-feedback" style="margin-top:10px;text-align:center;color:#ffd996;">
          ${esc(first)}: ${esc(intention.quote)}
        </div>

        <div class="${coop ? 'mg-coop-pads' : 'row'}" style="margin-top:12px;justify-content:center;gap:10px;">
          <button id="shib-hold-btn" class="btn btn-primary mg-big-pad" style="user-select:none;">
            🎀 HOLD TO DRAW SILK · RELEASE IN GOLD [SPACE / A]
          </button>
          ${
            coop
              ? `<button id="shib-p2-btn" class="btn btn-gold mg-big-pad" style="user-select:none;">
                  ✨ ${esc(p2Name)}: BREATH &amp; PRAISE ANCHOR [ENTER / Pad 2]
                </button>`
              : ''
          }
        </div>
      </div>
    `;

    const canvas = document.getElementById('shibari-canvas');
    const ctx = canvas.getContext('2d');
    const holdBtn = document.getElementById('shib-hold-btn');
    const p2Btn = document.getElementById('shib-p2-btn');
    const countEl = document.getElementById('shib-count');
    const tensEl = document.getElementById('shib-tens');
    const scoreEl = document.getElementById('shib-score');
    const fbEl = document.getElementById('shib-feedback');

    const knotNotes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const startHold = () => {
      if (phase !== 'weave' || holding) return;
      holding = true;
      audio.playKinkFoley('shibari', 'hit');
    };

    const releaseHold = () => {
      if (phase !== 'weave' || !holding) return;
      holding = false;
      const val = Math.round(tension);
      const inGold = val >= sweetMin && val <= sweetMax;
      const overTight = val > 93;
      const dist = Math.abs(val - sweetCenter);

      let pts = 0;
      let quality = 'good';
      if (inGold && dist <= Math.max(5, Math.round(bandHalf * 0.55))) {
        pts = 100;
        quality = 'perfect';
        audio.playKinkFoley('shibari', 'perfect');
        screenAuraFlash('gold');
        const rect = canvas.getBoundingClientRect();
        burstGoldConfetti(rect.left + rect.width * 0.5, rect.top + rect.height * 0.45, 16);
        fbEl.style.color = '#ffd996';
        fbEl.textContent = `✦ SILKEN PERFECTION (${val}%)! ${first} exhales softly: "Right there… your hands are pure velvet."`;
      } else if (inGold) {
        pts = 86;
        quality = 'great';
        audio.playKinkFoley('shibari', 'hit');
        playVelvetChord(knotNotes[knotIdx % knotNotes.length], true);
        fbEl.style.color = '#9cf5d2';
        fbEl.textContent = `🎀 ATTUNED KNOT (${val}%)! ${first} smiles warmly: "Mmm—smooth, poised, and completely secure."`;
      } else if (overTight) {
        pts = 48;
        quality = 'tight';
        audio.playWarning();
        fbEl.style.color = '#ff9eb5';
        fbEl.textContent = `🌙 Too taut (${val}%) — you immediately ease the silk & check in. ${first}: "Thank you for loosening right away—slower next knot."`;
      } else {
        pts = 64;
        quality = 'soft';
        audio.playTone(246.94, 0.22, 'sine', 0.12);
        fbEl.style.color = '#c4b5fd';
        fbEl.textContent = `🪶 Gentle loop (${val}%) — ${first} leans closer: "Draw it a touch firmer into the gold zone—I trust you."`;
      }

      if (coop && p2Anchored) {
        pts = Math.min(100, pts + 12);
        p2Anchored = false;
      }

      scorePts += pts;
      completedKnots.push({ idx: knotIdx, quality, val });
      knotIdx += 1;
      tension = 0;

      countEl.textContent = `${knotIdx} / ${totalKnots}`;
      scoreEl.textContent = `${Math.round((scorePts / (totalKnots * 100)) * 100)}%`;

      if (knotIdx >= totalKnots) {
        phase = 'aftercare';
        if (raf) cancelAnimationFrame(raf);
        setTimeout(() => renderAftercareStage(), 550);
      }
    };

    const triggerP2Anchor = () => {
      if (phase !== 'weave') return;
      p2Anchored = true;
      audio.playTone(523.25, 0.22, 'sine', 0.12);
      fbEl.style.color = '#ffd996';
      fbEl.textContent = `✨ ${p2Name} whispered warm praise — next silk knot gets +12% Velvet Co-Op Resonance!`;
    };

    holdBtn.addEventListener('pointerdown', (e) => {
      if (e.cancelable) e.preventDefault();
      startHold();
    });
    const onPointerUpGlobal = () => releaseHold();
    window.addEventListener('pointerup', onPointerUpGlobal);
    window.addEventListener('pointercancel', onPointerUpGlobal);
    if (p2Btn) {
      p2Btn.addEventListener('pointerdown', (e) => {
        if (e.cancelable) e.preventDefault();
        triggerP2Anchor();
        coopSync.sendMinigameTap('p2', 'praise');
      });
    }

    const onKeyDown = (e) => {
      if (phase !== 'weave') return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        startHold();
      } else if (e.code === 'Enter' && coop) {
        e.preventDefault();
        triggerP2Anchor();
        coopSync.sendMinigameTap('p2', 'praise');
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        releaseHold();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    gamepad.setMinigameHandler((slot, btn) => {
      if (phase !== 'weave') return;
      if (coop && slot === 1) {
        triggerP2Anchor();
        coopSync.sendMinigameTap('p2', 'praise');
        return;
      }
      if (btn === 'A' || btn === 'X') {
        if (!holding) startHold();
        else releaseHold();
      }
    });
    if (coop) {
      coopSync.startMinigameRelay((ev) => {
        if (ev.action === 'praise') triggerP2Anchor();
      });
    }

    function frame(ts) {
      if (phase !== 'weave') return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      shimmerT += dt;

      if (holding) {
        // Smooth velvet draw speed calibrated by Task MMR
        tension = Math.min(100, tension + dt * (56 * speedMult));
      } else if (tension > 0) {
        tension = Math.max(0, tension - dt * 120);
      }
      tensEl.textContent = `${Math.round(tension)}%`;

      // Draw lush dark burgundy satin backdrop
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      bg.addColorStop(0, '#1d081e');
      bg.addColorStop(0.5, '#330d2b');
      bg.addColorStop(1, '#15061a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw artistic diamond shibari silk lattice for locked knots
      const padX = 72;
      const spanW = canvas.width - padX * 2;
      const stepX = spanW / Math.max(1, totalKnots - 1);
      const midY = 98;

      for (let i = 0; i < totalKnots; i++) {
        const nx = padX + i * stepX;
        const done = completedKnots[i];
        const isCurrent = i === knotIdx;

        // Flowing silk ribbons connecting knots
        if (i < totalKnots - 1) {
          const nextX = padX + (i + 1) * stepX;
          const activeRibbon = i < knotIdx || (isCurrent && holding);
          ctx.save();
          ctx.strokeStyle = done
            ? done.quality === 'perfect'
              ? '#ffd996'
              : '#e04265'
            : activeRibbon
            ? intention.color
            : 'rgba(255,255,255,0.12)';
          ctx.lineWidth = done ? 4.5 : activeRibbon ? 3.5 : 2;
          const wave = Math.sin(shimmerT * 2.4 + i) * (done ? 5 : 14);
          ctx.beginPath();
          ctx.moveTo(nx, midY - 26);
          ctx.bezierCurveTo(nx + stepX * 0.5, midY + wave, nx + stepX * 0.5, midY - wave, nextX, midY + 26);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(nx, midY + 26);
          ctx.bezierCurveTo(nx + stepX * 0.5, midY - wave, nx + stepX * 0.5, midY + wave, nextX, midY - 26);
          ctx.stroke();
          ctx.restore();
        }

        // Diamond knot anchor node
        ctx.save();
        ctx.translate(nx, midY);
        ctx.rotate(Math.PI / 4);
        const sz = isCurrent ? 16 + Math.sin(shimmerT * 5) * 2.5 : done ? 14 : 11;
        ctx.fillStyle = done ? (done.quality === 'perfect' ? '#f0b85b' : '#e04265') : isCurrent ? 'rgba(240,184,91,0.35)' : 'rgba(255,255,255,0.08)';
        ctx.strokeStyle = done ? '#fff3d6' : isCurrent ? '#ffd996' : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = isCurrent ? 3 : 2;
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }

      // Draw Silk Tension Meter Bar at bottom with Glowing Gold Sweet Spot & Safety Redline
      const barX = 56;
      const barY = 178;
      const barW = canvas.width - 112;
      const barH = 26;

      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 13);
      ctx.fill();

      // Gold Sweet Zone highlight
      const gStart = barX + (sweetMin / 100) * barW;
      const gWidth = ((sweetMax - sweetMin) / 100) * barW;
      ctx.fillStyle = 'rgba(240, 184, 91, 0.34)';
      ctx.fillRect(gStart, barY, gWidth, barH);
      ctx.strokeStyle = '#ffd996';
      ctx.lineWidth = 2;
      ctx.strokeRect(gStart, barY, gWidth, barH);

      // Red over-tight boundary zone (>93%)
      const rStart = barX + 0.93 * barW;
      ctx.fillStyle = 'rgba(224, 66, 101, 0.45)';
      ctx.fillRect(rStart, barY, barX + barW - rStart, barH);

      // Live silk tension fill
      const fillW = Math.max(0, (tension / 100) * barW);
      const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      grad.addColorStop(0, '#9b2c5c');
      grad.addColorStop(0.74, '#f0b85b');
      grad.addColorStop(1, '#ff4d6d');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(barX, barY + 3, fillW, barH - 6, 10);
      ctx.fill();

      // Labels
      ctx.fillStyle = '#ffeec2';
      ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦ GOLD SWEET ZONE', gStart + gWidth / 2, barY - 8);
      ctx.fillStyle = '#ff9eb5';
      ctx.fillText('BOUNDARY', rStart + 18, barY - 8);

      raf = requestAnimationFrame(frame);
    }

    lastTs = performance.now();
    raf = requestAnimationFrame(frame);

    activeBdsmCleanup = () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointerup', onPointerUpGlobal);
      window.removeEventListener('pointercancel', onPointerUpGlobal);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }

  function renderAftercareStage() {
    cleanupBdsmMinigame();
    playVelvetChord(329.63, true);
    const aftercareChoices = [
      {
        label: `✨ Unwind the silk slowly, wrap ${first} in warm satin & whisper specific praise`,
        desc: 'Unhurried physical closeness + sincere affirmation (+10% Aftercare Bliss & +Velvet Grace!)'
      },
      {
        label: `🥂 Pour cool sparkling water, trace their shoulders gently & check in on their glow`,
        desc: 'Thoughtful hydration, steady breathing & grounded care (+10% Aftercare Bliss & +Velvet Grace!)'
      }
    ];

    container.innerHTML = `
      <div class="modal-card mg-card" style="max-width:760px;border-color:var(--gold);background:linear-gradient(155deg, rgba(46,16,44,0.98), rgba(18,8,26,0.98));">
        <span class="tag tag-emerald">🥂 STEP 3 / 3 · WARM VELVET AFTERCARE</span>
        <h2 style="margin-top:8px;">Seal the Moment with ${esc(charDef?.name || 'Partner')}</h2>
        <div class="mini-card between" style="margin:12px 0;gap:14px;border-color:var(--gold);">
          <img src="${esc(charDef?.portrait || 'assets/images/elena.jpg')}" alt="${esc(first)}" style="width:78px;height:78px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);" />
          <div style="font-size:0.9rem;color:#fff0f6;line-height:1.5;">
            <em>${esc(first)} glows with quiet serenity as the final silk knot rests smoothly in place.</em>
            "That felt extraordinary—unhurried, present, and completely safe. Stay right here with me for a minute?"
          </div>
        </div>
        <div class="stack" style="gap:9px;">
          ${aftercareChoices
            .map(
              (ac, i) => `
              <button class="choice-btn" id="shib-ac-${i}" style="border-color:rgba(240,184,91,0.55);">
                <span class="choice-style">💛 Warm Aftercare · [Key ${i + 1} / A]</span>
                <div style="font-size:0.88rem;">${esc(ac.label)}</div>
                <div class="dim" style="font-size:0.74rem;margin-top:3px;">${esc(ac.desc)}</div>
              </button>`
            )
            .join('')}
        </div>
      </div>
    `;

    const sealAftercare = () => {
      audio.playKinkFoley('shibari', 'aftercare');
      screenAuraFlash('gold');
      burstThemedParticles('romance', window.innerWidth * 0.5, window.innerHeight * 0.4, 24);
      finish(10);
    };
    aftercareChoices.forEach((_, i) => {
      document.getElementById(`shib-ac-${i}`)?.addEventListener('click', sealAftercare);
    });
    const onAcKey = (e) => {
      if (e.key === '1' || e.key === '2' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        sealAftercare();
      }
    };
    window.addEventListener('keydown', onAcKey);
    gamepad.setMinigameHandler((_, btn) => {
      if (btn === 'A' || btn === 'X' || btn === 'Y') sealAftercare();
    });
    activeBdsmCleanup = () => window.removeEventListener('keydown', onAcKey);
  }

  renderConsentStage();
}

// =========================================================================
// 2. 🕯️ CANDLELIGHT & FEATHER — SENSORY FLAME & TEMPO ATTUNEMENT
// =========================================================================
export function mountSensoryMinigame(
  container,
  { charDef, coop = false, p1Name = 'P1', p2Name = 'P2', difficulty = null, skillCalibration = null, onComplete }
) {
  cleanupBdsmMinigame();
  const first = (charDef?.name || 'Partner').split(' ')[0];
  const arch = getDynamicArchetype(charDef);
  const totalBeats = coop ? 8 : 6;
  const winMult = skillCalibration?.winMult || difficulty?.mgWindowMult || 1.0;
  const speedMult = skillCalibration?.speedMult || difficulty?.mgSpeedMult || 1.0;

  const sensations = [
    { id: 'flame', icon: '🕯️', label: 'Warm Flame', key: '1', pad: 'X', color: '#ff8a4c', freq: 293.66, whisper: '"Mmm… that slow, molten warmth sends shivers straight down my spine."' },
    { id: 'feather', icon: '🪶', label: 'Velvet Feather', key: '2', pad: 'A', color: '#c4b5fd', freq: 392.0, whisper: '"Ah—teasing light as air… you know exactly how to build anticipation."' },
    { id: 'praise', icon: '💬', label: 'Whispered Praise', key: '3', pad: 'Y', color: '#ffd996', freq: 329.63, whisper: '"Say that again in my ear… you make me feel completely seen."' },
    { id: 'still', icon: '✋', label: 'Breath & Hold', key: '4', pad: 'B', color: '#38d399', freq: 261.63, whisper: '"Holding right on the edge… that stillness is intoxicating."' }
  ];

  // Tailor craving sequence to the character's authentic intimate dynamic!
  const pool =
    arch === 'dominant'
      ? ['flame', 'still', 'feather', 'flame', 'praise', 'still', 'flame', 'praise']
      : arch === 'submissive'
      ? ['praise', 'feather', 'flame', 'praise', 'still', 'praise', 'feather', 'flame']
      : ['feather', 'flame', 'praise', 'still', 'flame', 'feather', 'praise', 'still'];

  let beatIdx = 0;
  let blissPts = 0;
  let streak = 0;
  let wavePhase = 0;
  let lastTs = performance.now();
  let raf = null;
  let finished = false;
  let pulseGlow = 0;

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:820px;border-color:rgba(255,138,76,0.52);background:linear-gradient(155deg, rgba(38,12,28,0.97), rgba(14,6,20,0.98));">
      <div class="between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-gold">🕯️ SENSORY FLAME &amp; FEATHER ATTUNEMENT</span>
          <h2 style="margin-top:6px;">Candlelight &amp; Breath with ${esc(charDef?.name || 'Partner')}</h2>
          <p class="muted" style="font-size:0.82rem;">
            Read <strong>${esc(first)}'s</strong> craving cue and tap the matching sensation right as the <strong>Golden Breath Crest</strong> peaks!
          </p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-gold btn-sm" data-sim-active-mg="bdsm_sensory" data-sim-char="${esc(charDef?.id || '')}">⚡ Sim [RB]</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <div class="mg-hud">
        <div class="metric-pill">Beats: <strong id="sens-count">0 / ${totalBeats}</strong></div>
        <div class="metric-pill">Attuned Bliss: <strong id="sens-score">0%</strong></div>
        <div class="metric-pill">Craving Now: <strong id="sens-crave" style="color:var(--gold-soft);">—</strong></div>
        ${formatMmrBadge(coop, skillCalibration, 'Sensory')}
      </div>

      <canvas id="sensory-canvas" class="mg-canvas" width="760" height="225"></canvas>
      <div id="sens-feedback" class="mg-feedback" style="margin-top:10px;text-align:center;color:#ffd996;">
        Watch ${esc(first)}'s breath rise toward the golden crest…
      </div>

      <div class="grid-4" style="margin-top:12px;gap:9px;">
        ${sensations
          .map(
            (s) => `
            <button id="sens-btn-${s.id}" class="btn btn-ghost mg-cue-pad" style="min-height:56px;border-color:${s.color}66;flex-direction:column;gap:2px;">
              <span style="font-size:1.15rem;">${s.icon} <strong>${esc(s.label)}</strong></span>
              <span class="dim" style="font-size:0.68rem;">[${s.key} / Pad ${s.pad}]</span>
            </button>`
          )
          .join('')}
      </div>
    </div>
  `;

  const canvas = document.getElementById('sensory-canvas');
  const ctx = canvas.getContext('2d');
  const countEl = document.getElementById('sens-count');
  const scoreEl = document.getElementById('sens-score');
  const craveEl = document.getElementById('sens-crave');
  const fbEl = document.getElementById('sens-feedback');

  function currentCraving() {
    const id = pool[beatIdx % pool.length];
    return sensations.find((s) => s.id === id) || sensations[0];
  }

  function updateCravingUi() {
    const c = currentCraving();
    craveEl.textContent = `${c.icon} ${c.label}`;
    sensations.forEach((s) => {
      const btn = document.getElementById(`sens-btn-${s.id}`);
      if (!btn) return;
      const isTarget = s.id === c.id;
      btn.style.boxShadow = isTarget ? `0 0 22px ${s.color}66` : 'none';
      btn.style.borderColor = isTarget ? s.color : `${s.color}44`;
      btn.style.background = isTarget ? 'rgba(64,20,48,0.85)' : '';
    });
  }

  function finish() {
    if (finished) return;
    finished = true;
    cleanupBdsmMinigame();
    const pct = Math.min(100, Math.round((blissPts / (totalBeats * 100)) * 100));
    onComplete({ pct, grade: gradeFromScore(pct), streak, coopBonus: coop });
  }

  function chooseSensation(sensId) {
    if (finished) return;
    const target = currentCraving();
    // Breath crest is sin(wavePhase) in -1..1; peak is >= 0.45 (scaled generously by winMult!)
    const crest = Math.sin(wavePhase);
    const perfectThresh = Math.max(0.25, 0.72 - (winMult - 1) * 0.35);
    const goodThresh = Math.max(-0.1, 0.28 - (winMult - 1) * 0.35);

    if (sensId === target.id) {
      if (crest >= perfectThresh) {
        blissPts += 100;
        streak += 1;
        pulseGlow = 1.0;
        audio.playKinkFoley('sensory', 'perfect');
        screenAuraFlash('romance');
        const rect = canvas.getBoundingClientRect();
        burstGoldConfetti(rect.left + rect.width * 0.5, rect.top + 80, 14);
        fbEl.style.color = '#ffd996';
        fbEl.textContent = `✦ PERFECT ATTUNEMENT! ${first}: ${target.whisper}`;
      } else if (crest >= goodThresh) {
        blissPts += 82;
        streak += 1;
        pulseGlow = 0.75;
        audio.playKinkFoley('sensory', 'hit');
        fbEl.style.color = '#9cf5d2';
        fbEl.textContent = `🕯️ SILKY TEMPO! ${first}: ${target.whisper}`;
      } else {
        blissPts += 66;
        pulseGlow = 0.45;
        audio.playTone(target.freq, 0.25, 'sine', 0.14);
        fbEl.style.color = '#c4b5fd';
        fbEl.textContent = `🪶 Right sensation—wait a heartbeat for the golden crest for peak euphoria!`;
      }
    } else {
      blissPts += 34;
      streak = 0;
      audio.playWarning();
      fbEl.style.color = '#ff9eb5';
      fbEl.textContent = `🌙 ${first} smiles softly: "Pause a second—I was craving ${target.icon} ${target.label} right there."`;
    }

    beatIdx += 1;
    countEl.textContent = `${beatIdx} / ${totalBeats}`;
    scoreEl.textContent = `${Math.round((blissPts / (totalBeats * 100)) * 100)}%`;

    if (beatIdx >= totalBeats) {
      setTimeout(finish, 460);
    } else {
      updateCravingUi();
    }
  }

  sensations.forEach((s) => {
    document.getElementById(`sens-btn-${s.id}`)?.addEventListener('pointerdown', (e) => {
      if (e.cancelable) e.preventDefault();
      chooseSensation(s.id);
    });
  });

  const onKey = (e) => {
    const found = sensations.find((s) => s.key === e.key);
    if (found) {
      e.preventDefault();
      chooseSensation(found.id);
    }
  };
  window.addEventListener('keydown', onKey);
  gamepad.setMinigameHandler((_, btn) => {
    const found = sensations.find((s) => s.pad === btn);
    if (found) chooseSensation(found.id);
  });

  function frame(ts) {
    if (finished) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    wavePhase += dt * (2.35 * speedMult);
    pulseGlow = Math.max(0, pulseGlow - dt * 1.4);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const bg = ctx.createRadialGradient(canvas.width * 0.5, 95, 18, canvas.width * 0.5, 115, 420);
    bg.addColorStop(0, `rgba(116, 28, 56, ${0.52 + pulseGlow * 0.3})`);
    bg.addColorStop(0.55, '#220920');
    bg.addColorStop(1, '#100516');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Golden Crest Zone band at top of wave
    const crestY = 62;
    ctx.fillStyle = 'rgba(240, 184, 91, 0.16)';
    ctx.fillRect(36, crestY - 22, canvas.width - 72, 44);
    ctx.strokeStyle = 'rgba(255, 217, 150, 0.55)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(36, crestY);
    ctx.lineTo(canvas.width - 36, crestY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Smooth velvet breathing sine wave
    const target = currentCraving();
    ctx.save();
    ctx.strokeStyle = target.color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let x = 40; x <= canvas.width - 40; x += 6) {
      const t = (x - 40) / 86;
      const y = 122 - Math.sin(wavePhase - (canvas.width * 0.5 - x) / 95) * 60;
      if (x === 40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Glowing Breath Orb at center X
    const orbX = canvas.width * 0.5;
    const orbY = 122 - Math.sin(wavePhase) * 60;
    const inCrest = Math.sin(wavePhase) >= 0.35;
    ctx.save();
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = inCrest ? '#ffd996' : target.color;
    ctx.beginPath();
    ctx.arc(orbX, orbY, inCrest ? 30 : 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(orbX, orbY, inCrest ? 22 : 16, 0, Math.PI * 2);
    ctx.fillStyle = inCrest ? '#ffd996' : target.color;
    ctx.fill();
    ctx.restore();
    ctx.font = '700 18px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(target.icon, orbX, orbY + 6);
    ctx.restore();

    ctx.fillStyle = '#ffeec2';
    ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('✦ GOLDEN BREATH CREST — TAP MATCHING SENSATION HERE', 46, 30);

    raf = requestAnimationFrame(frame);
  }

  updateCravingUi();
  raf = requestAnimationFrame(frame);

  activeBdsmCleanup = () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
  };
}

// =========================================================================
// 3. 👑 VELVET COMMAND, SURRENDER & AFTERCARE ARTISTRY (D/S PSYCHOLOGY DANCE)
// =========================================================================
export function mountCommandAftercareMinigame(
  container,
  { charDef, roleChoice = 'auto', coop = false, difficulty = null, skillCalibration = null, onComplete }
) {
  cleanupBdsmMinigame();
  const first = (charDef?.name || 'Partner').split(' ')[0];
  const naturalArch = getDynamicArchetype(charDef);
  // roleChoice is the PLAYER's chosen role: 'dominant' => player leads (partner yields); 'submissive' => partner leads; 'switch' => blended!
  const partnerLeads =
    roleChoice === 'submissive'
      ? true
      : roleChoice === 'dominant'
      ? false
      : naturalArch === 'dominant';
  const isSwitchBlend = roleChoice === 'switch';
  const showHint = Boolean(skillCalibration?.assistHint || difficulty?.quizLifeline);
  const roleTag =
    roleChoice === 'dominant'
      ? '👑 Your Role: Dominant Lead'
      : roleChoice === 'submissive'
      ? '🌹 Your Role: Devoted Surrender'
      : roleChoice === 'switch'
      ? '⚖️ Your Role: Fluid Switch'
      : `✨ Matched to ${charDef?.dynamics?.powerDynamic || 'Velvet Switch'}`;

  const partnerDomBeats = [
          {
            act: 'Act I · Consent & Poised Presence',
            prompt: `${first} tilts your chin up with effortless, velvet authority, studying your composure. "If I take the lead tonight, tell me—what makes you feel safest while you let go?"`,
            options: [
              { label: 'Meet their eyes calmly: "Clear boundaries, steady eye contact, and hearing your voice guide every step."', pts: 100, best: true, reply: `"God, I adore poise and clarity. You just earned my full attention."`, insight: 'Real-World D/s Craft: Great submission isn\'t weakness—it\'s clear self-awareness and explicit boundary communication.' },
              { label: 'Smile playfully: "Just keep me guessing—I trust your instincts tonight."', pts: 78, best: false, reply: `"Bold—I like the spark, though I still want to hear your exact green-light boundary."`, insight: 'Trust is sexy, and naming a clear preference makes play even smoother.' },
              { label: 'Shrug stiffly: "Whatever you want, I don\'t really care."', pts: 42, best: false, reply: `"No—I never lead someone who checks out. Be present with me."`, insight: 'Authentic Dominance relies on enthusiastic, active consent—not passivity.' }
            ]
          },
          {
            act: 'Act II · Answering the Command',
            prompt: `${first} traces a slow line along your collarbone, voice dropping to a low velvet murmur. "Breathe out slowly. Stay completely still for five heartbeats and hold my gaze."`,
            options: [
              { label: 'Exhale slowly, relax your shoulders, and hold their gaze with quiet, electric devotion.', pts: 100, best: true, reply: `"Perfect… look at that stillness. You have no idea how intoxicating your focus is."`, insight: 'Slow exhales activate the parasympathetic nervous system, deepening calm trust and heightened sensation.' },
              { label: 'Tease back with a wicked half-smile: "Five heartbeats? Make me."', pts: 86, best: false, reply: `"Oh, a little bratty fire? Careful—you know I love taming that smile."`, insight: 'Playful brat-taming creates thrilling spark when both partners enjoy the banter.' },
              { label: 'Look away nervously and check the clock.', pts: 40, best: false, reply: `"Hey—come back to me. No rush, let's breathe and reset."`, insight: 'Presence beats perfection; pausing to reconnect is always the classy move.' }
            ]
          },
          {
            act: 'Act III · Earned Praise & Intensity',
            prompt: `Warm amber light catches ${first}'s expression—fierce yet deeply protective. "You held that tension beautifully. Tell me how this feels right now."`,
            options: [
              { label: 'Whisper honestly: "Safe, electric, and completely in the moment—I love how you hold the room."', pts: 100, best: true, reply: `"Then let me reward that honesty… you're extraordinary."`, insight: 'Real-time check-ins during intense scenes amplify closeness instead of breaking the mood.' },
              { label: 'Lean into their warmth with a soft grateful sigh.', pts: 84, best: false, reply: `"That quiet sigh tells me everything I needed to hear."`, insight: 'Warm non-verbal feedback pairs wonderfully with clear words.' },
              { label: 'Stay silent and stiff.', pts: 46, best: false, reply: `"Talk to me, darling—even one word keeps us connected."`, insight: 'Even a simple "green" check-in gives your partner confidence.' }
            ]
          },
          {
            act: 'Act IV · Grounded Mutual Aftercare',
            prompt: `The scene gently winds down into candlelight quiet. ${first} wraps a warm throw around you both—even strong Dominants need care after holding all that emotional weight.`,
            options: [
              { label: 'Hold them close, thank them specifically for how safe and thrilling they made tonight, and share water.', pts: 100, best: true, reply: `"Thank you for taking care of me too… most people forget how much heart it takes to lead well."`, insight: 'Real-World BDSM Wisdom: Both Dominants and Submissives experience emotional drop—mutual praise & aftercare make both partners glow.' },
              { label: 'Rest your head softly against their chest in warm silence.', pts: 88, best: false, reply: `"Right here is my favorite part of the whole evening."`, insight: 'Quiet physical grounding seals deep emotional trust.' },
              { label: 'Jump up right away to check your phone.', pts: 38, best: false, reply: `"Whoa—give us five minutes to land softly first, okay?"`, insight: 'Skipping aftercare can leave an abrupt emotional chill; 5 gentle minutes make all the difference.' }
            ]
          }
        ];
  const playerDomBeats = [
          {
            act: 'Act I · Consent-First Grounding',
            prompt: `${first} looks up from beneath soft stage light, shoulders carrying a whole week of perfectionism. "Tonight I just want to stop thinking and trust you… how do we start?"`,
            options: [
              { label: 'Take their hands warmly: "First tell me your exact boundaries & green light—then you\'re off-duty, I\'ve got you."', pts: 100, best: true, reply: `"You asked my boundaries first, then took the wheel… my whole chest just relaxed."`, insight: 'Real-World D/s Craft: Explicit boundary check-ins unlock deeper surrender because psychological safety removes hesitation.' },
              { label: 'Smile reassuringly: "Close your eyes and let me pour us champagne while you unwind."', pts: 82, best: false, reply: `"Mmm, that already feels gentler—let's keep talking as we go."`, insight: 'Warm pacing is wonderful; pairing it with an explicit boundary check makes it effortless.' },
              { label: 'Bark arrogantly: "Don\'t ask questions, just do whatever I say."', pts: 35, best: false, reply: `"No—bluster isn't leadership. Earn my trust with calm composure."`, insight: 'Healthy dominance is calm, attentive, and consensual—never loud ego.' }
            ]
          },
          {
            act: 'Act II · Calm Direction & Focus',
            prompt: `The lounge hushes to a velvet hum. ${first}'s pulse quickens as they wait for your cue.`,
            options: [
              { label: 'Speak softly and clearly: "Chin up, slow breath in… look only at me. You\'re doing wonderfully."', pts: 100, best: true, reply: `"God, your voice like that… every racing thought just vanished."`, insight: 'Low, unhurried cadence combined with specific praise creates magnetic calm focus.' },
              { label: 'Place a gentle hand on their waist and guide them closer to the candlelight.', pts: 86, best: false, reply: `"I love how steady your touch is… keep guiding me."`, insight: 'Confident, unhurried physical guidance builds deep tactile trust.' },
              { label: 'Hesitate awkwardly and ask "Wait, is this okay? Or maybe not?"', pts: 52, best: false, reply: `"Sweetheart, breathe—I love that you care, just lead with a little steadier warmth."`, insight: 'Confident check-ins sound calm ("Tell me how that feels") rather than anxious.' }
            ]
          },
          {
            act: 'Act III · Specific, Earned Praise',
            prompt: `${first} holds poise right on the edge of anticipation, eyes shining with trust and heat.`,
            options: [
              { label: 'Whisper specific praise: "Look how beautifully you stayed present with me—your trust is breathtaking."', pts: 100, best: true, reply: `"Nobody has ever made me feel this cherished and this alive at the exact same time."`, insight: 'Specific praise ("how beautifully you stayed present") lands ten times deeper than generic compliments.' },
              { label: 'Smile warmly: "You\'re incredible—take a slow breath with me."', pts: 84, best: false, reply: `"Mmm… thank you. Staying right in rhythm with you."`, insight: 'Warmth and shared breathing anchor euphoric closeness.' },
              { label: 'Say nothing and keep pushing faster.', pts: 42, best: false, reply: `"Wait—slow down a breath for me, I want to actually savor this with you."`, insight: 'Pacing and feedback turn intensity into true artistry.' }
            ]
          },
          {
            act: 'Act IV · Lush Velvet Aftercare',
            prompt: `Soft jazz drifts in the background as ${first} exhales deeply, glowing and tender in the aftermath.`,
            options: [
              { label: 'Wrap them in a warm blanket, offer water, hold them close with zero pressure to perform, and affirm how wonderful they were.', pts: 100, best: true, reply: `"This right here… feeling safe, warm, and genuinely adored afterward—this is why I trust you completely."`, insight: 'Real-World BDSM Gold Standard: Unhurried aftercare locks in oxytocin, safety, and lasting devotion.' },
              { label: 'Kiss their forehead softly and ask what felt best tonight.', pts: 90, best: false, reply: `"Every attentive second of it… thank you for asking."`, insight: 'Gentle debriefing makes every future evening even more tailored and joyful.' },
              { label: 'Wrap up quickly and move on to studio business.', pts: 38, best: false, reply: `"Hold on… stay with me five more minutes before we talk schedules, please."`, insight: 'Never rush straight from intimacy back into logistics—aftercare protects emotional connection.' }
            ]
          }
        ];
  const beats = isSwitchBlend
    ? [playerDomBeats[0], partnerDomBeats[1], playerDomBeats[2], partnerDomBeats[3]]
    : partnerLeads
    ? partnerDomBeats
    : playerDomBeats;

  let idx = 0;
  let totalPts = 0;
  let lastOutcome = null;
  let finished = false;

  function renderBeat() {
    const b = beats[idx];
    const progressPct = Math.round((totalPts / (beats.length * 100)) * 100);
    container.innerHTML = `
      <div class="modal-card mg-card" style="max-width:820px;border-color:rgba(240,184,91,0.55);background:linear-gradient(155deg, rgba(36,12,38,0.98), rgba(14,6,22,0.98));">
        <div class="between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="tag tag-gold">👑 VELVET COMMAND &amp; AFTERCARE · ${esc(b.act)}</span>
            <h2 style="margin-top:6px;">Intimate D/s Attunement with ${esc(charDef?.name || 'Partner')}</h2>
            <p class="muted" style="font-size:0.8rem;">
              ${esc(roleTag)} · Beat ${idx + 1} of ${beats.length}
            </p>
          </div>
          <div class="row" style="gap:6px;">
            <button class="btn btn-gold btn-sm" data-sim-active-mg="bdsm_command" data-sim-char="${esc(charDef?.id || '')}">⚡ Sim [RB]</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud" style="margin-bottom:12px;">
          <div class="metric-pill">Act: <strong>${idx + 1} / ${beats.length}</strong></div>
          <div class="metric-pill">Resonance: <strong>${progressPct}%</strong></div>
          ${formatMmrBadge(coop, skillCalibration, 'Command')}
        </div>

        <div class="mini-card between" style="margin-bottom:14px;gap:14px;border-color:rgba(255,107,157,0.45);">
          <img src="${esc(charDef?.portrait || 'assets/images/elena.jpg')}" alt="${esc(first)}" style="width:82px;height:82px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);box-shadow:0 0 22px rgba(240,184,91,0.4);" />
          <div style="flex:1;font-size:0.92rem;line-height:1.5;color:#fff4f9;">
            ${esc(b.prompt)}
          </div>
        </div>

        ${
          !lastOutcome
            ? `<div class="stack" style="gap:9px;">
                ${b.options
                  .map(
                    (opt, oi) => `
                    <button class="choice-btn" id="cmd-opt-${oi}" ${showHint && opt.best ? 'style="border-color:rgba(56,211,153,0.7);"' : ''}>
                      <span class="choice-style">Choice ${oi + 1} · [Key ${oi + 1}]${showHint && opt.best ? ' · ✨ Attuned MMR Cue' : ''}</span>
                      <div style="font-size:0.88rem;">${esc(opt.label)}</div>
                    </button>`
                  )
                  .join('')}
              </div>`
            : `<div class="mini-card stack" style="gap:8px;margin-bottom:12px;border-color:${lastOutcome.pts >= 85 ? 'var(--gold)' : 'var(--crimson-soft)'};background:rgba(44,16,44,0.88);">
                <strong style="color:var(--gold-soft);">${esc(first)} responds:</strong>
                <div style="font-size:0.94rem;color:#fff4f9;">${esc(lastOutcome.reply)}</div>
                <div class="insight-box" style="margin:4px 0 0;">💡 ${esc(lastOutcome.insight)}</div>
              </div>
              <div class="row" style="justify-content:flex-end;">
                <button class="btn btn-gold" id="cmd-next-btn">
                  ${idx + 1 < beats.length ? 'Continue Scene ⟶ [SPACE / A]' : '✨ Complete Evening & Aftercare [SPACE / A]'}
                </button>
              </div>`
        }
      </div>
    `;

    if (!lastOutcome) {
      b.options.forEach((opt, oi) => {
        document.getElementById(`cmd-opt-${oi}`)?.addEventListener('click', () => pickOpt(oi));
      });
    } else {
      document.getElementById('cmd-next-btn')?.addEventListener('click', nextStep);
    }
  }

  function pickOpt(oi) {
    if (lastOutcome || finished) return;
    const opt = beats[idx]?.options?.[oi];
    if (!opt) return;
    totalPts += opt.pts;
    lastOutcome = opt;
    if (opt.pts >= 90) {
      audio.playKinkFoley('dominance_submission', idx === beats.length - 1 ? 'aftercare' : 'perfect');
      screenAuraFlash('romance');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.36, 14);
    } else if (opt.pts >= 75) {
      audio.playKinkFoley('dominance_submission', idx === beats.length - 1 ? 'aftercare' : 'hit');
    } else {
      audio.playWarning();
    }
    renderBeat();
  }

  function nextStep() {
    if (!lastOutcome || finished) return;
    lastOutcome = null;
    if (idx + 1 < beats.length) {
      idx += 1;
      renderBeat();
    } else {
      finished = true;
      cleanupBdsmMinigame();
      const pct = Math.min(100, Math.round((totalPts / (beats.length * 100)) * 100));
      onComplete({ pct, grade: gradeFromScore(pct), coopBonus: coop, aftercareCompleted: true });
    }
  }

  const onKey = (e) => {
    if (finished) return;
    if (!lastOutcome && ['1', '2', '3'].includes(e.key)) {
      e.preventDefault();
      pickOpt(Number(e.key) - 1);
    } else if (lastOutcome && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      nextStep();
    }
  };
  window.addEventListener('keydown', onKey);
  gamepad.setMinigameHandler((_, btn) => {
    if (finished) return;
    if (!lastOutcome) {
      if (btn === 'A' || btn === 'X') pickOpt(0);
      else if (btn === 'Y') pickOpt(1);
      else if (btn === 'B') pickOpt(2);
    } else if (btn === 'A' || btn === 'X') {
      nextStep();
    }
  });
  activeBdsmCleanup = () => window.removeEventListener('keydown', onKey);

  renderBeat();
}

// =========================================================================
// 4. ✨ VELVET KINK PLAYGROUND MODAL — EXPRESS EVERY KINK & ROLE FREELY!
// =========================================================================
export function renderKinkPlaygroundModal(state, charDef, activeRole = 'auto') {
  const first = (charDef?.name || 'Partner').split(' ')[0];
  const bond = getCharBond(state, charDef?.id);
  const disc = getDiscoveryLevel(bond);
  const matched = getCharacterMatchedKinks(charDef);
  const matchMap = new Map(matched.map((m) => [m.exp.id, m.tag]));

  // Sort partner's natural matching kinks first, then show ALL 12 freely!
  const ordered = [
    ...KINK_EXPERIENCES.filter((k) => matchMap.has(k.id)),
    ...KINK_EXPERIENCES.filter((k) => !matchMap.has(k.id))
  ];

  const roles = [
    { id: 'auto', icon: '✨', label: 'Natural Match', desc: `Follow ${first}'s authentic vibe` },
    { id: 'dominant', icon: '👑', label: 'Lead / Dominant', desc: 'You guide, command & hold space' },
    { id: 'submissive', icon: '🌹', label: 'Yield / Submissive', desc: 'You surrender & savor guidance' },
    { id: 'switch', icon: '⚖️', label: 'Switch / Fluid', desc: 'Trade control seamlessly back & forth' }
  ];

  return `
    <div class="modal-card" style="max-width:960px;border-color:rgba(240,184,91,0.62);background:linear-gradient(160deg, rgba(32,10,36,0.98), rgba(12,5,20,0.99));">
      <div class="between" style="margin-bottom:14px;gap:10px;flex-wrap:wrap;">
        <div class="row" style="gap:12px;">
          <img src="${esc(charDef?.portrait || 'assets/images/elena.jpg')}" alt="${esc(first)}" style="width:62px;height:62px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);box-shadow:0 0 18px rgba(240,184,91,0.38);" />
          <div>
            <span class="tag tag-crimson">✨ VELVET KINK PLAYGROUND · ALL 12 KINK MINIGAMES</span>
            <h2 style="margin-top:4px;">Express Yourself Freely with ${esc(charDef?.name || 'Partner')}</h2>
            <p class="muted" style="font-size:0.8rem;">
              Every kink has its own bespoke <strong>60fps Canvas Animation</strong>, <strong>custom Web Audio Soundscape</strong>, Consent Pacing &amp; Aftercare · Dynamic:
              <strong style="color:var(--gold-soft);">${esc(disc >= 1 ? charDef?.dynamics?.powerDynamic || 'Velvet Switch' : 'Open to Discover')}</strong>
            </p>
          </div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-xs" data-open-everyday-hub="${esc(charDef?.id || '')}">☕ Everyday D/s</button>
          <button class="btn btn-ghost btn-xs" data-open-mastery-dojo>🥋 Mastery Dojo</button>
          <button class="btn btn-ghost btn-sm" data-open-char="${esc(charDef?.id || '')}">← Dossier</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- Role Expression Bar -->
      <div class="mini-card" style="margin-bottom:14px;border-color:rgba(240,184,91,0.45);background:rgba(46,14,44,0.68);">
        <div class="between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <strong style="color:var(--gold-soft);font-size:0.84rem;">🎭 Choose How You Want to Express Yourself Tonight</strong>
          <span class="dim" style="font-size:0.72rem;">Switch roles freely at any time — every consenting dynamic is celebrated!</span>
        </div>
        <div class="grid-4" style="gap:7px;">
          ${roles
            .map(
              (r) => `
              <button class="btn ${activeRole === r.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-set-kink-role="${r.id}" data-kink-char="${esc(charDef?.id || '')}" style="flex-direction:column;align-items:flex-start;padding:8px 10px;text-align:left;height:auto;">
                <span style="font-size:0.8rem;font-weight:700;">${r.icon} ${esc(r.label)}</span>
                <span style="font-size:0.66rem;opacity:0.82;font-weight:400;">${esc(r.desc)}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>

      <!-- All 12 Kink Experiences Grid -->
      <div class="grid-2" style="gap:11px;">
        ${ordered
          .map((k) => {
            const matchedTag = matchMap.get(k.id);
            const [bgA, bgB, accent, gold] = k.palette || ['#200a24', '#38123c', '#e04265', '#ffd996'];
            return `
              <div class="mini-card stack" style="gap:8px;border-color:${matchedTag ? gold : `${accent}66`};background:linear-gradient(140deg, ${bgA}ee, ${bgB}cc);position:relative;">
                <div class="between" style="gap:6px;align-items:flex-start;">
                  <div>
                    <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                      <span style="font-size:1.15rem;">${k.icon}</span>
                      <strong style="color:#fff4f9;font-size:0.9rem;">${esc(k.name)}</strong>
                    </div>
                    ${
                      matchedTag
                        ? `<span class="tag tag-gold" style="font-size:0.65rem;">★ Matches ${esc(first)}: ${esc(matchedTag)}</span>`
                        : `<span class="tag" style="font-size:0.64rem;border-color:${accent}66;">✦ Open Exploration · All Styles Welcome</span>`
                    }
                  </div>
                </div>
                <p style="font-size:0.78rem;color:#f3dbe8;line-height:1.42;margin:0;">${esc(k.tagline)}</p>
                <div style="font-size:0.71rem;color:#d6b8cc;display:flex;flex-direction:column;gap:2px;">
                  <div><strong style="color:${gold};">🎬 Visual:</strong> ${esc(k.animDesc)}</div>
                  <div><strong style="color:${accent};">🔊 Sound:</strong> ${esc(k.soundDesc)}</div>
                </div>
                <div class="row" style="gap:7px;margin-top:2px;flex-wrap:wrap;">
                  <button class="btn btn-primary btn-xs" style="flex:1;background:linear-gradient(135deg, ${accent}, #9b1d4c);border-color:${gold}88;" data-play-kink="${esc(k.id)}:${esc(charDef?.id || '')}">
                    ▶ Play ${esc(k.short)}
                  </button>
                  <button class="btn btn-ghost btn-xs" data-test-kink-sound="${esc(k.id)}" title="Preview custom Web Audio foley sound">
                    🔊 Sound
                  </button>
                </div>
              </div>`;
          })
          .join('')}
      </div>
    </div>
  `;
}

// =========================================================================
// 5. 🎬 UNIVERSAL 12-KINK ANIMATED MINIGAME ENGINE (9 BESPOKE CANVAS WORLDS!)
// =========================================================================
export function mountUniversalKinkMinigame(container, opts) {
  const {
    kinkDef,
    charDef,
    roleChoice = 'auto',
    coop = false,
    p1Name = 'P1',
    p2Name = 'P2',
    difficulty = null,
    skillCalibration = null,
    onComplete
  } = opts;
  const def = typeof kinkDef === 'string' ? getKinkById(kinkDef) : kinkDef || KINK_EXPERIENCES[0];

  // Delegate the 3 dedicated bespoke engines seamlessly (preserving roleChoice & kinkDef metadata!)
  if (def.engine === 'shibari') {
    mountShibariMinigame(container, {
      charDef,
      coop,
      p1Name,
      p2Name,
      difficulty,
      skillCalibration,
      onComplete: (res) => onComplete({ ...res, kinkDef: def, roleChoice })
    });
    return;
  }
  if (def.engine === 'sensory') {
    mountSensoryMinigame(container, {
      charDef,
      coop,
      p1Name,
      p2Name,
      difficulty,
      skillCalibration,
      onComplete: (res) => onComplete({ ...res, kinkDef: def, roleChoice })
    });
    return;
  }
  if (def.engine === 'command') {
    mountCommandAftercareMinigame(container, {
      charDef,
      roleChoice,
      coop,
      difficulty,
      skillCalibration,
      onComplete: (res) => onComplete({ ...res, kinkDef: def, roleChoice })
    });
    return;
  }

  // Bespoke 60fps Animated Canvas Engine covering all 9 additional kink styles!
  cleanupBdsmMinigame();
  const first = (charDef?.name || 'Partner').split(' ')[0];
  const [palBg1, palBg2, palAccent, palGold] = def.palette || ['#1b071e', '#380e34', '#e04265', '#ffd996'];
  const cues = (def.cues || []).slice(0, 4).map((c, idx) => ({
    ...c,
    key: String(idx + 1),
    pad: ['X', 'A', 'Y', 'B'][idx] || 'A'
  }));

  const totalBeats = coop ? 8 : 6;
  const winMult = skillCalibration?.winMult || difficulty?.mgWindowMult || 1.0;
  const speedMult = skillCalibration?.speedMult || difficulty?.mgSpeedMult || 1.0;

  const roleDescriptor =
    roleChoice === 'dominant'
      ? `👑 You Lead · ${first} Yields`
      : roleChoice === 'submissive'
      ? `🌹 ${first} Leads · You Surrender`
      : roleChoice === 'switch'
      ? `⚖️ Velvet Switch · Shared Rhythm`
      : `✨ Natural Dynamic · ${charDef?.dynamics?.powerDynamic || 'Velvet Switch'}`;

  const roleActionHint =
    roleChoice === 'dominant'
      ? `Guide ${first}'s pulse with steady command — tap the glowing cue right inside the Golden Alignment Peak!`
      : roleChoice === 'submissive'
      ? `Breathe into ${first}'s rhythm and answer their glowing cue right inside the Golden Alignment Peak!`
      : `Match ${first}'s glowing craving cue right as the animation hits its Golden Peak (or press SPACE for instant cue lock)!`;

  // Beat sequence crafted to flow naturally from warm-up -> crescendo -> tender release
  const beatOrder = [0, 1, 2, 1, 2, 3, 0, 3];

  let beatIdx = 0;
  let scorePts = 0;
  let streak = 0;
  let p2Boosted = false;
  let animT = 0;
  let pulseEnergy = 0;
  let paused = false;
  const countdown = createCountdownState(1.95);
  let lastTs = performance.now();
  let raf = null;
  let finished = false;
  let particles = [];
  let shockwaves = [];

  // Static twinkling stars for sonar_trust / masquerade ambiance
  const stars = Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 197) % 720) + 20,
    y: ((i * 131) % 210) + 20,
    r: 1 + (i % 3) * 0.65,
    tw: i * 0.7
  }));

  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:850px;border-color:${palGold}88;background:linear-gradient(155deg, ${palBg2}fa, ${palBg1}fc);">
      <div class="between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-gold">${def.icon} ${esc(def.name.toUpperCase())}</span>
            <span class="tag tag-crimson">${esc(roleDescriptor)}</span>
          </div>
          <h2 style="margin-top:6px;">${def.icon} ${esc(def.short)} with ${esc(charDef?.name || 'Partner')}</h2>
          <p class="muted" style="font-size:0.8rem;">${esc(roleActionHint)}</p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-gold btn-sm" data-sim-active-mg="${esc(def.mmrTaskId)}" data-sim-char="${esc(charDef?.id || '')}" data-sim-kink="${esc(def.id)}">⚡ Sim [RB]</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:8px;">
        <div class="metric-pill">Beat: <strong id="kink-count">0 / ${totalBeats}</strong></div>
        <div class="metric-pill">Bliss: <strong id="kink-score">0%</strong></div>
        <div class="metric-pill">Craving Now: <strong id="kink-crave" style="color:${palGold};">—</strong></div>
        ${formatMmrBadge(coop, skillCalibration, def.short)}
      </div>

      <canvas id="kink-canvas" class="mg-canvas" width="760" height="245" style="border-color:${palAccent}66;"></canvas>
      <div id="kink-feedback" class="mg-feedback" style="margin-top:9px;text-align:center;color:${palGold};min-height:26px;">
        ${def.icon} ${esc(first)} meets your gaze: "Ready when you are—follow the golden peak with me…"
      </div>

      <div class="grid-4" style="margin-top:11px;gap:8px;">
        ${cues
          .map(
            (c) => `
            <button id="kink-cue-${c.id}" class="btn btn-ghost mg-cue-pad" style="min-height:58px;border-color:${palAccent}66;flex-direction:column;gap:2px;">
              <span style="font-size:1.05rem;">${c.icon} <strong>${esc(c.label)}</strong></span>
              <span class="dim" style="font-size:0.68rem;">[Key ${c.key} / Pad ${c.pad}]</span>
            </button>`
          )
          .join('')}
      </div>

      ${
        coop
          ? `<div class="row" style="margin-top:10px;justify-content:center;">
              <button id="kink-p2-boost" class="btn btn-gold btn-sm">
                ✨ ${esc(p2Name)}: Co-Op Resonance Whisper (+12% Next Beat) [ENTER / Pad 2]
              </button>
            </div>`
          : `<div class="dim" style="text-align:center;font-size:0.72rem;margin-top:8px;">
              💡 Tip: Tap the glowing cue button (Keys 1–4 / Xbox X·A·Y·B), or press <strong>SPACE</strong> right in the Golden Peak!
            </div>`
      }
    </div>
  `;

  const canvas = document.getElementById('kink-canvas');
  const ctx = canvas.getContext('2d');
  const countEl = document.getElementById('kink-count');
  const scoreEl = document.getElementById('kink-score');
  const craveEl = document.getElementById('kink-crave');
  const fbEl = document.getElementById('kink-feedback');

  function getTargetCue() {
    const idx = beatOrder[beatIdx % beatOrder.length] % cues.length;
    return cues[idx] || cues[0];
  }

  // Computes current 0..1 timing alignment unique to each kink's animation cycle!
  function getAlignment() {
    const m = def.mode;
    if (m === 'impact_rhythm') {
      // Repeating inward shockwave ring: peaks sharply when cycle hits ~0.82
      const cyc = (animT * 0.56 * speedMult) % 1;
      return Math.max(0, 1 - Math.abs(cyc - 0.82) / 0.28);
    }
    if (m === 'brat_spark') {
      // Playful Lissajous darting spark passing through center halo
      const px = Math.sin(animT * 1.95 * speedMult);
      const py = Math.sin(animT * 3.9 * speedMult);
      const dist = Math.hypot(px, py * 0.7);
      return Math.max(0, 1 - dist / 0.82);
    }
    if (m === 'primal_orbit') {
      // Twin comets colliding into blazing eclipse twice per orbit
      const a = animT * 1.65 * speedMult;
      const sep = Math.abs(Math.sin(a));
      return Math.max(0, 1 - sep / 0.52);
    }
    if (m === 'spotlight_pose') {
      // Two sweeping theater spotlights intersecting at center mirror
      const s = Math.abs(Math.sin(animT * 1.45 * speedMult));
      return Math.max(0, 1 - s / 0.5);
    }
    if (m === 'edge_horizon') {
      // Liquid-rose wave rising smoothly and hovering near 88% golden horizon!
      const wave = 0.5 + 0.5 * Math.sin(animT * 1.6 * speedMult - Math.PI / 2);
      return Math.max(0, 1 - Math.abs(wave - 0.88) / 0.34);
    }
    if (m === 'sonar_trust') {
      // Expanding acoustic touch sonar meeting the golden trust halo
      const ring = (animT * 0.48 * speedMult) % 1;
      return Math.max(0, 1 - Math.abs(ring - 0.74) / 0.28);
    }
    if (m === 'aftercare_glow') {
      // Extra-gentle 4-4-4 serene breathing rhythm (very soothing & generous!)
      const b = 0.5 + 0.5 * Math.sin(animT * 1.15 * speedMult);
      return Math.min(1, 0.35 + b * 0.72);
    }
    // praise_bloom & masquerade_curtain: smooth radiant swell
    const swell = 0.5 + 0.5 * Math.sin(animT * 1.55 * speedMult);
    return swell;
  }

  function spawnCanvasBurst(x, y, count = 20, color = palGold) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 60 + Math.random() * 170;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        r: 2.2 + Math.random() * 3.8,
        life: 1.0,
        color: i % 2 === 0 ? color : palAccent
      });
    }
    shockwaves.push({ x, y, r: 16, maxR: 165, life: 1.0, color });
  }

  function updateCueUi() {
    const target = getTargetCue();
    craveEl.textContent = `${target.icon} ${target.label}`;
    cues.forEach((c) => {
      const btn = document.getElementById(`kink-cue-${c.id}`);
      if (!btn) return;
      const active = c.id === target.id;
      btn.style.borderColor = active ? palGold : `${palAccent}44`;
      btn.style.boxShadow = active ? `0 0 22px ${palAccent}88` : 'none';
      btn.style.background = active ? `linear-gradient(135deg, ${palAccent}44, ${palBg2}ee)` : '';
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountUniversalKinkMinigame(container, opts)
  });

  function finish() {
    if (finished) return;
    finished = true;
    cleanupBdsmMinigame();
    audio.playKinkFoley(def.id, 'aftercare');
    const pct = Math.max(48, Math.min(100, Math.round((scorePts / (totalBeats * 100)) * 100)));
    onComplete({
      pct,
      grade: gradeFromScore(pct),
      streak,
      coopBonus: coop,
      aftercareCompleted: true,
      kinkDef: def,
      roleChoice,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  function triggerCue(cueId) {
    if (finished || paused || countdown.active) return;
    const target = getTargetCue();
    const align = getAlignment();
    const perfectThresh = Math.max(0.45, 0.72 - (winMult - 1) * 0.26);
    const goodThresh = Math.max(0.22, 0.42 - (winMult - 1) * 0.22);
    const isFinalBeat = beatIdx + 1 >= totalBeats;
    let pts = 0;

    if (cueId === target.id) {
      if (align >= perfectThresh) {
        pts = 100;
        streak += 1;
        pulseEnergy = 1.0;
        audio.playKinkFoley(def.id, isFinalBeat ? 'climax' : 'perfect');
        spawnCanvasBurst(canvas.width * 0.5, canvas.height * 0.5, 26, palGold);
        if (def.mode === 'impact_rhythm' || def.mode === 'primal_orbit') screenPunch();
        screenAuraFlash('romance');
        const rect = canvas.getBoundingClientRect();
        burstGoldConfetti(rect.left + rect.width * 0.5, rect.top + rect.height * 0.42, 14);
        fbEl.style.color = palGold;
        fbEl.textContent = `✦ PERFECT ${def.short.toUpperCase()}! ${first}: ${target.whisper}`;
      } else if (align >= goodThresh) {
        pts = 84;
        streak += 1;
        pulseEnergy = 0.75;
        audio.playKinkFoley(def.id, 'hit');
        spawnCanvasBurst(canvas.width * 0.5, canvas.height * 0.5, 16, palAccent);
        fbEl.style.color = '#9cf5d2';
        fbEl.textContent = `${target.icon} SILKY SYNC! ${first}: ${target.whisper}`;
      } else {
        pts = 68;
        pulseEnergy = 0.45;
        audio.playKinkFoley(def.id, 'hit');
        spawnCanvasBurst(canvas.width * 0.5, canvas.height * 0.5, 10, palAccent);
        fbEl.style.color = '#d8b4fe';
        fbEl.textContent = `${target.icon} Warm connection—wait a split-second for the golden peak for peak sparks!`;
      }
    } else {
      pts = 38;
      streak = 0;
      audio.playWarning();
      fbEl.style.color = '#ff9eb5';
      fbEl.textContent = `🌙 ${first} smiles gently: "Pause a heartbeat—I was craving ${target.icon} ${target.label} right there."`;
    }

    if (coop && p2Boosted) {
      pts = Math.min(100, pts + 12);
      p2Boosted = false;
    }

    scorePts += pts;
    beatIdx += 1;
    countEl.textContent = `${beatIdx} / ${totalBeats}`;
    scoreEl.textContent = `${Math.round((scorePts / (totalBeats * 100)) * 100)}%`;

    if (beatIdx >= totalBeats) {
      fbEl.style.color = palGold;
      fbEl.textContent = `🥂 ${def.icon} Crescendo complete—easing into warm Velvet Aftercare with ${first}…`;
      setTimeout(finish, 620);
    } else {
      updateCueUi();
    }
  }

  const triggerP2Boost = () => {
    if (finished || !coop) return;
    p2Boosted = true;
    audio.playTone(587.33, 0.22, 'sine', 0.14);
    spawnCanvasBurst(canvas.width * 0.5, 50, 12, palGold);
    fbEl.style.color = palGold;
    fbEl.textContent = `✨ ${p2Name} added warm Co-Op Resonance — +12% bliss on next beat!`;
  };

  cues.forEach((c) => {
    document.getElementById(`kink-cue-${c.id}`)?.addEventListener('pointerdown', (e) => {
      if (e.cancelable) e.preventDefault();
      triggerCue(c.id);
    });
  });

  const p2Btn = document.getElementById('kink-p2-boost');
  if (p2Btn) {
    p2Btn.addEventListener('pointerdown', (e) => {
      if (e.cancelable) e.preventDefault();
      triggerP2Boost();
      coopSync.sendMinigameTap('p2', 'kink_boost');
    });
  }

  const onKey = (e) => {
    if (finished) return;
    if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      mountUniversalKinkMinigame(container, opts);
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      triggerCue(getTargetCue().id);
      return;
    }
    if (e.code === 'Enter' && coop) {
      e.preventDefault();
      triggerP2Boost();
      coopSync.sendMinigameTap('p2', 'kink_boost');
      return;
    }
    const match = cues.find((c) => c.key === e.key);
    if (match) {
      e.preventDefault();
      triggerCue(match.id);
    }
  };
  window.addEventListener('keydown', onKey);
  gamepad.setMinigameHandler((slot, btn) => {
    if (finished) return;
    if (coop && slot === 1) {
      triggerP2Boost();
      coopSync.sendMinigameTap('p2', 'kink_boost');
      return;
    }
    const match = cues.find((c) => c.pad === btn);
    if (match) triggerCue(match.id);
  });
  if (coop) {
    coopSync.startMinigameRelay((ev) => {
      if (ev.action === 'kink_boost') triggerP2Boost();
    });
  }

  // Bespoke 9-Mode Visual Animation Renderer!
  function renderModeVisuals(w, h, align, target) {
    const cx = w * 0.5;
    const cy = h * 0.52;
    const inPeak = align >= 0.7;
    const m = def.mode;

    // 1. 🖤 IMPACT & EDGE: Inward crimson shockwave rings onto golden strike crest
    if (m === 'impact_rhythm') {
      const cyc = (animT * 0.56 * speedMult) % 1;
      const ringR = 128 * (1 - cyc) + 18;
      // Target strike crest ring (at cyc ~ 0.82 => r ~ 41)
      ctx.save();
      ctx.strokeStyle = inPeak ? palGold : 'rgba(255,217,150,0.45)';
      ctx.lineWidth = inPeak ? 5 : 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 41, 0, Math.PI * 2);
      ctx.stroke();

      // Approaching crimson shockwave ring (60fps layered glow)
      ctx.save();
      ctx.globalAlpha = 0.26;
      ctx.strokeStyle = palAccent;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = inPeak ? '#fff1c9' : palAccent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Heat radial lines around crest
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12 + animT * 0.4;
        ctx.strokeStyle = `rgba(224,36,84,${0.25 + pulseEnergy * 0.55})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
        ctx.lineTo(cx + Math.cos(a) * (70 + pulseEnergy * 28), cy + Math.sin(a) * (70 + pulseEnergy * 28));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // 2. ⚡ BRAT TAMING: Darting electric spark orb + jagged lightning arcs into center halo
    if (m === 'brat_spark') {
      const sx = cx + Math.sin(animT * 1.95 * speedMult) * 235;
      const sy = cy + Math.sin(animT * 3.9 * speedMult) * 58;
      ctx.save();
      // Center tame ring
      ctx.strokeStyle = inPeak ? palGold : 'rgba(176,108,255,0.5)';
      ctx.lineWidth = inPeak ? 4.5 : 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.stroke();

      // Jagged electric arc connecting center to darting spark!
      ctx.strokeStyle = inPeak ? '#fff2b2' : '#ff7eb6';
      ctx.lineWidth = inPeak ? 3.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 1; s <= 5; s++) {
        const frac = s / 6;
        const jx = cx + (sx - cx) * frac + Math.sin(animT * 28 + s * 3) * 14;
        const jy = cy + (sy - cy) * frac + Math.cos(animT * 24 + s * 2) * 14;
        ctx.lineTo(jx, jy);
      }
      ctx.lineTo(sx, sy);
      ctx.stroke();

      // Cheeky spark orb (60fps layered glow)
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = palAccent;
      ctx.beginPath();
      ctx.arc(sx, sy, inPeak ? 26 : 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = inPeak ? palGold : palAccent;
      ctx.beginPath();
      ctx.arc(sx, sy, inPeak ? 18 : 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      return;
    }

    // 3. ✨ PRAISE & WORSHIP: Blooming rose-gold lotus petals & radiating sunbeams
    if (m === 'praise_bloom') {
      const bloom = 0.45 + align * 0.65;
      ctx.save();
      ctx.translate(cx, cy);
      // Champagne sunbeams
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + animT * 0.22;
        ctx.strokeStyle = `rgba(240,184,91,${0.12 + align * 0.34})`;
        ctx.lineWidth = inPeak ? 3.5 : 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * (95 + bloom * 75), Math.sin(ang) * (95 + bloom * 75));
        ctx.stroke();
      }
      // 10 layered blooming petals
      for (let p = 0; p < 10; p++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * p) / 10 + animT * 0.35);
        ctx.fillStyle = p % 2 === 0 ? 'rgba(255,158,196,0.34)' : 'rgba(240,184,91,0.38)';
        ctx.strokeStyle = inPeak ? '#fff3cc' : palGold;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(36 * bloom, 0, 38 * bloom, 14 * bloom, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // 4. 🔥 PRIMAL TANGO: Twin fiery crimson & gold comets colliding into eclipse lock
    if (m === 'primal_orbit') {
      const a = animT * 1.65 * speedMult;
      const dx = Math.sin(a) * 190;
      const dy = Math.sin(a * 2) * 42;
      const c1x = cx - dx;
      const c1y = cy - dy;
      const c2x = cx + dx;
      const c2y = cy + dy;

      ctx.save();
      // Orbit trail guide
      ctx.strokeStyle = 'rgba(255,184,77,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 2; t += 0.12) {
        const tx = cx + Math.sin(t) * 190;
        const ty = cy + Math.sin(t * 2) * 42;
        if (t === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();

      // Center eclipse lock ring
      ctx.strokeStyle = inPeak ? palGold : 'rgba(255,77,109,0.45)';
      ctx.lineWidth = inPeak ? 5 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, inPeak ? 48 : 34, 0, Math.PI * 2);
      ctx.stroke();

      // Comet 1 (Crimson) & Comet 2 (Gold)
      [
        { x: c1x, y: c1y, col: '#ff4d6d' },
        { x: c2x, y: c2y, col: '#ffb84d' }
      ].forEach((cm) => {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = cm.col;
        ctx.beginPath();
        ctx.arc(cm.x, cm.y, inPeak ? 25 : 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = cm.col;
        ctx.beginPath();
        ctx.arc(cm.x, cm.y, inPeak ? 18 : 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
      return;
    }

    // 5. 🪞 GLAMOUR MIRROR & VOYEUR: Sweeping intersecting golden Broadway spotlights
    if (m === 'spotlight_pose') {
      const sweep = Math.sin(animT * 1.45 * speedMult) * 165;
      ctx.save();
      // Ornate golden mirror frame at center
      ctx.strokeStyle = inPeak ? '#fff2c2' : 'rgba(240,184,91,0.55)';
      ctx.lineWidth = inPeak ? 4 : 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 88, 66, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Left & Right sweeping spotlight cones
      [
        { ox: 60, tx: cx + sweep, col: 'rgba(240,184,91,0.22)' },
        { ox: w - 60, tx: cx - sweep, col: 'rgba(255,133,179,0.22)' }
      ].forEach((beam) => {
        ctx.fillStyle = inPeak ? 'rgba(255,232,165,0.28)' : beam.col;
        ctx.beginPath();
        ctx.moveTo(beam.ox, 0);
        ctx.lineTo(beam.tx - 46, h);
        ctx.lineTo(beam.tx + 46, h);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();
      return;
    }

    // 6. ⏳ SLOW-BURN TEASE & EDGE: Liquid-rose anticipation wave hovering near golden horizon
    if (m === 'edge_horizon') {
      const level = 0.5 + 0.5 * Math.sin(animT * 1.6 * speedMult - Math.PI / 2);
      const horizonY = 58;
      const surfaceY = h - 22 - level * (h - 70);
      ctx.save();
      // Golden Horizon Line
      ctx.fillStyle = inPeak ? 'rgba(255,217,150,0.26)' : 'rgba(255,217,150,0.12)';
      ctx.fillRect(28, horizonY - 16, w - 56, 32);
      ctx.strokeStyle = palGold;
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, horizonY);
      ctx.lineTo(w - 28, horizonY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Shimmering liquid-rose wave body
      const wg = ctx.createLinearGradient(0, surfaceY, 0, h);
      wg.addColorStop(0, inPeak ? 'rgba(255,217,150,0.62)' : 'rgba(255,92,138,0.52)');
      wg.addColorStop(1, 'rgba(57,14,51,0.88)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 10) {
        const wy = surfaceY + Math.sin(x * 0.025 + animT * 4.2) * 9;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    // 7. 🕶️ BLINDFOLD TRUST: Night starfield + expanding amethyst-gold touch sonar rings
    if (m === 'sonar_trust') {
      const ring = (animT * 0.48 * speedMult) % 1;
      ctx.save();
      // Twinkling velvet night stars
      stars.forEach((st) => {
        const a = 0.25 + 0.55 * Math.abs(Math.sin(animT * 1.8 + st.tw));
        ctx.fillStyle = `rgba(216,180,254,${a})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      });
      // Target Trust Halo (at ring ~ 0.74 => r ~ 86)
      ctx.strokeStyle = inPeak ? palGold : 'rgba(255,217,150,0.45)';
      ctx.lineWidth = inPeak ? 4.5 : 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(cx, cy, 86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Expanding touch sonar ripples
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const rr = ((ring + rIdx * 0.5) % 1) * 116;
        ctx.strokeStyle = rIdx === 0 && inPeak ? palGold : palAccent;
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = Math.max(0.15, 1 - rr / 120);
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // 8. 🎭 ROLEPLAY & MASQUERADE RITUAL: Parting crimson velvet stage curtains & golden footlights
    if (m === 'masquerade_curtain') {
      const openFrac = 0.22 + align * 0.72;
      const curtainW = (w * 0.44) * (1 - openFrac * 0.75);
      ctx.save();
      // Warm amber stage footlights along bottom
      for (let i = 0; i < 9; i++) {
        const fx = 65 + i * ((w - 130) / 8);
        const fg = ctx.createRadialGradient(fx, h - 10, 4, fx, h - 10, 48);
        fg.addColorStop(0, inPeak ? 'rgba(255,232,160,0.55)' : 'rgba(240,184,91,0.32)');
        fg.addColorStop(1, 'rgba(240,184,91,0)');
        ctx.fillStyle = fg;
        ctx.fillRect(fx - 48, h - 58, 96, 58);
      }
      // Left & Right pleated velvet curtains
      const drawCurtain = (side) => {
        const grad = ctx.createLinearGradient(side === 'L' ? 0 : w - curtainW, 0, side === 'L' ? curtainW : w, 0);
        grad.addColorStop(0, '#5a0c24');
        grad.addColorStop(0.5, '#9b1c40');
        grad.addColorStop(1, '#3a0616');
        ctx.fillStyle = grad;
        ctx.beginPath();
        if (side === 'L') {
          ctx.moveTo(0, 0);
          ctx.lineTo(curtainW, 0);
          ctx.quadraticCurveTo(curtainW * 0.82, h * 0.52, curtainW * 0.56, h);
          ctx.lineTo(0, h);
        } else {
          ctx.moveTo(w, 0);
          ctx.lineTo(w - curtainW, 0);
          ctx.quadraticCurveTo(w - curtainW * 0.82, h * 0.52, w - curtainW * 0.56, h);
          ctx.lineTo(w, h);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = palGold;
        ctx.lineWidth = 2;
        ctx.stroke();
      };
      drawCurtain('L');
      drawCurtain('R');
      ctx.restore();
      return;
    }

    // 9. 🥂 AFTERCARE SANCTUARY: Floating champagne fireflies & calm rose-emerald breathing aura
    const breathR = 44 + align * 48;
    ctx.save();
    const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, breathR + 40);
    aura.addColorStop(0, 'rgba(255,217,150,0.52)');
    aura.addColorStop(0.55, 'rgba(56,211,153,0.22)');
    aura.addColorStop(1, 'rgba(29,12,28,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, breathR + 40, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = inPeak ? '#fff2c2' : '#38d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, breathR, 0, Math.PI * 2);
    ctx.stroke();

    // Floating warm fireflies
    stars.slice(0, 24).forEach((st, i) => {
      const fx = ((st.x + animT * (14 + (i % 4) * 6)) % (w - 40)) + 20;
      const fy = st.y + Math.sin(animT * 1.4 + st.tw) * 14;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,222,150,0.75)' : 'rgba(56,211,153,0.65)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function frame(ts) {
    if (finished) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!paused && countdown.active) {
      stepCountdown(countdown, dt);
    } else if (!paused) {
      animT += dt * getAssistSpeedMult();
      pulseEnergy = Math.max(0, pulseEnergy - dt * 1.5);
    }

    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const target = getTargetCue();
    const align = getAlignment();
    const inPeak = align >= 0.7;

    // Lush kink-themed gradient background
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(cx, cy, 16, cx, cy, 440);
    bg.addColorStop(0, palBg2);
    bg.addColorStop(1, palBg1);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Draw bespoke visual animation for this exact kink!
    renderModeVisuals(w, h, align, target);

    // Draw expanding hit shockwaves
    shockwaves = shockwaves.filter((sw) => sw.life > 0.02);
    shockwaves.forEach((sw) => {
      sw.r += dt * 260;
      sw.life -= dt * 1.9;
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = Math.max(0, sw.life * 0.8);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Draw glowing particles
    particles = particles.filter((p) => p.life > 0.02);
    particles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 90 * dt;
      p.life -= dt * 1.35;
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Central Glowing Target Cue Emblem
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, inPeak ? 27 : 22, 0, Math.PI * 2);
    ctx.fillStyle = inPeak ? palGold : 'rgba(24,8,28,0.82)';
    ctx.strokeStyle = inPeak ? '#ffffff' : palAccent;
    ctx.lineWidth = inPeak ? 3.5 : 2.2;
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 22px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(target.icon, cx, cy + 8);
    ctx.restore();

    // Top Alignment Bar & Golden Peak Status
    const barW = 220;
    const barX = w - barW - 22;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.roundRect(barX, 14, barW, 14, 7);
    ctx.fill();
    ctx.fillStyle = inPeak ? palGold : palAccent;
    ctx.beginPath();
    ctx.roundRect(barX, 14, Math.max(8, barW * align), 14, 7);
    ctx.fill();

    ctx.fillStyle = inPeak ? '#fff2b2' : '#f0d6e4';
    ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      inPeak ? `✦ GOLDEN PEAK NOW! TAP ${target.icon} ${target.label.toUpperCase()} [SPACE]` : `Timing Wave · Watch for Golden Peak…`,
      22,
      25
    );

    if (paused) {
      drawCanvasOverlayMessage(ctx, w, h, {
        title: '⏸ PAUSED',
        subtitle: 'Press [P] to Resume · [R] to Restart',
        accent: palGold
      });
    } else if (countdown.active) {
      drawCountdownOnCanvas(ctx, w, h, countdown);
    }

    raf = requestAnimationFrame(frame);
  }

  updateCueUi();
  audio.playKinkFoley(def.id, 'hit');
  raf = requestAnimationFrame(frame);

  activeBdsmCleanup = () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    unbindQol();
  };
}
