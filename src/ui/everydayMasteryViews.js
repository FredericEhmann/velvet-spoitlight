// Velvet & Spotlight — ☕ Harmless Everyday Micro-Dynamics & 🥋 Skill Mastery Dojo UI
// 1. renderEverydayDynamicsHubModal: 8 relatable daily-life D/s, Care & Switch scenes + Role selector
// 2. mountEverydayDynamicsMinigame: Live 60fps Everyday Poise Wave Canvas + Nuanced Choices + Cozy Foley
// 3. renderMasteryDojoModal: Complete Skill Mastery Ladder (Initiate -> Velvet Legend) & Pro/GM Trials

import { EVERYDAY_DYNAMICS, getEverydayById } from '../data/everydayDynamics.js';
import {
  TRIAL_MODES,
  getActiveTrialMode,
  getAllMasterySummaries,
  getTrialConfig
} from '../engine/mastery.js';
import { getAllTaskMmrs } from '../engine/difficulty.js';
import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { burstGoldConfetti, screenAuraFlash } from './juice.js';
import { gradeFromScore } from './minigames.js';
import { cleanupBdsmMinigame } from './velvetBdsmMinigames.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let activeEverydayCleanup = null;
export function cleanupEverydayMinigame() {
  gamepad.setMinigameHandler(null);
  if (typeof activeEverydayCleanup === 'function') {
    try { activeEverydayCleanup(); } catch {}
    activeEverydayCleanup = null;
  }
}

// =========================================================================
// 1. ☕ HARMLESS EVERYDAY MICRO-DYNAMICS HUB MODAL
// =========================================================================
export function renderEverydayDynamicsHubModal(state, charDef, activeRole = 'dominant') {
  const first = (charDef?.name || 'Partner').split(' ')[0];
  const trial = getTrialConfig(getActiveTrialMode(state));
  const roles = [
    { id: 'dominant', icon: '👑', label: 'Calm Lead (Dominant)', desc: `You take effortless charge & spoil ${first}` },
    { id: 'submissive', icon: '🌹', label: 'Relaxed Surrender (Sub)', desc: `Switch off & let ${first} guide your day` },
    { id: 'switch', icon: '⚖️', label: 'Playful Switch', desc: 'Trade lighthearted control back & forth' }
  ];

  return `
    <div class="modal-card" style="max-width:960px;border-color:rgba(240,184,91,0.58);background:linear-gradient(155deg, rgba(34,20,24,0.98), rgba(14,9,20,0.99));">
      <div class="between" style="margin-bottom:14px;gap:10px;flex-wrap:wrap;">
        <div class="row" style="gap:12px;">
          <img src="${esc(charDef?.portrait || 'assets/images/elena.jpg')}" alt="${esc(first)}" style="width:62px;height:62px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);" />
          <div>
            <span class="tag tag-emerald">☕ EVERYDAY MICRO-DYNAMICS · HARMLESS DAILY-LIFE D/S &amp; CARE</span>
            <h2 style="margin-top:4px;">Everyday Moments with ${esc(charDef?.name || 'Partner')}</h2>
            <p class="muted" style="font-size:0.8rem;">
              Subtle, completely harmless everyday dominance, decision-relief, attentive care &amp; playful micro-rules — with live Poise Timing, cozy sounds &amp; real-life EQ insights!
            </p>
          </div>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-ghost btn-xs" data-open-mastery-dojo>🥋 Dojo (${trial.icon} ${esc(trial.short)})</button>
          <button class="btn btn-ghost btn-sm" data-open-char="${esc(charDef?.id || '')}">← Dossier</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- Everyday Role Selector -->
      <div class="mini-card" style="margin-bottom:14px;border-color:rgba(240,184,91,0.42);background:rgba(48,26,30,0.68);">
        <div class="between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <strong style="color:var(--gold-soft);font-size:0.84rem;">🎭 Pick Your Everyday Role</strong>
          <span class="dim" style="font-size:0.72rem;">Enjoy harmless leadership, relaxed decision-relief, or playful switching anytime!</span>
        </div>
        <div class="grid-3" style="gap:8px;">
          ${roles
            .map(
              (r) => `
              <button class="btn ${activeRole === r.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-set-everyday-role="${r.id}" data-everyday-char="${esc(charDef?.id || '')}" style="flex-direction:column;align-items:flex-start;padding:8px 10px;text-align:left;height:auto;">
                <span style="font-size:0.82rem;font-weight:700;">${r.icon} ${esc(r.label)}</span>
                <span style="font-size:0.68rem;opacity:0.84;font-weight:400;">${esc(r.desc)}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>

      <!-- All 8 Harmless Everyday Scenarios -->
      <div class="grid-2" style="gap:11px;">
        ${EVERYDAY_DYNAMICS.map((s) => {
          const [bgA, bgB, accent, gold] = s.palette;
          return `
            <div class="mini-card stack" style="gap:8px;border-color:${accent}66;background:linear-gradient(145deg, ${bgA}ee, ${bgB}cc);">
              <div class="between" style="gap:6px;align-items:flex-start;">
                <div>
                  <div class="row" style="gap:6px;margin-bottom:3px;">
                    <span style="font-size:1.15rem;">${s.icon}</span>
                    <strong style="color:#fff6ee;font-size:0.9rem;">${esc(s.name)}</strong>
                  </div>
                  <span class="tag tag-gold" style="font-size:0.64rem;">🕒 ${esc(s.setting)}</span>
                  <span class="tag" style="font-size:0.63rem;margin-left:4px;">${esc(s.vibeTag)}</span>
                </div>
              </div>
              <p style="font-size:0.78rem;color:#f4e6dc;line-height:1.42;margin:0;">${esc(s.tagline)}</p>
              <div style="font-size:0.7rem;color:#d8c4b8;display:flex;flex-direction:column;gap:2px;">
                <div><strong style="color:${gold};">🎬 Visual:</strong> ${esc(s.animDesc)}</div>
                <div><strong style="color:${accent};">🔊 Sound:</strong> ${esc(s.soundDesc)}</div>
              </div>
              <div class="row" style="gap:7px;margin-top:2px;">
                <button class="btn btn-gold btn-xs" style="flex:1;" data-play-everyday="${esc(s.id)}:${esc(charDef?.id || '')}">
                  ▶ Play ${esc(s.short)}
                </button>
                <button class="btn btn-ghost btn-xs" data-test-everyday-sound="${esc(s.id)}" title="Preview cozy soundscape">
                  🔊 Sound
                </button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

// =========================================================================
// 2. ☕ INTERACTIVE EVERYDAY POISE & MICRO-DYNAMICS MINIGAME (LIVE 60FPS CANVAS!)
// =========================================================================
export function mountEverydayDynamicsMinigame(
  container,
  {
    sceneDef,
    charDef,
    roleChoice = 'dominant',
    coop = false,
    trialMode = 'standard',
    difficulty = null,
    skillCalibration = null,
    onComplete
  }
) {
  cleanupBdsmMinigame();
  cleanupEverydayMinigame();

  const def = typeof sceneDef === 'string' ? getEverydayById(sceneDef) : sceneDef || EVERYDAY_DYNAMICS[0];
  const first = (charDef?.name || 'Partner').split(' ')[0];
  const trial = getTrialConfig(trialMode);
  const [palBg1, palBg2, palAccent, palGold] = def.palette || ['#22140d', '#3e2315', '#e8a85c', '#ffe4b5'];
  const beats = def.buildBeats(first, roleChoice);

  const speedMult = (skillCalibration?.speedMult || difficulty?.mgSpeedMult || 1.0) * trial.speedMult;
  const winMult = (skillCalibration?.winMult || difficulty?.mgWindowMult || 1.0) * trial.winMult;
  const showHint = trialMode === 'standard' && Boolean(skillCalibration?.assistHint || difficulty?.quizLifeline);
  const goldHalf = Math.min(0.24, Math.max(0.085, 0.16 * winMult));

  const roleBadge =
    roleChoice === 'submissive'
      ? `🌹 Relaxed Surrender · ${first} Leads`
      : roleChoice === 'switch'
      ? `⚖️ Playful Switch · Shared Rhythm`
      : `👑 Calm Everyday Lead · You Guide`;

  let idx = 0;
  let totalPts = 0;
  let perfectTimingHits = 0;
  let lastOutcome = null;
  let finished = false;
  let animT = 0;
  let lastTs = performance.now();
  let raf = null;
  let sparkles = [];

  const embers = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 173) % 720) + 20,
    y: ((i * 97) % 120) + 15,
    r: 1.5 + (i % 3) * 0.9,
    spd: 14 + (i % 5) * 6,
    ph: i * 0.8
  }));

  function getPoisePos() {
    // Smooth cursor oscillating 0..1 across the warm poise bar; sweet spot is centered at 0.5
    return 0.5 + 0.44 * Math.sin(animT * 2.15 * speedMult);
  }

  function isInGoldPoise() {
    return Math.abs(getPoisePos() - 0.5) <= goldHalf;
  }

  function spawnSparkles(x, y, col = palGold) {
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      const spd = 45 + Math.random() * 110;
      sparkles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 15, r: 2 + Math.random() * 2.8, life: 1, col });
    }
  }

  function renderBeat() {
    if (raf) cancelAnimationFrame(raf);
    const b = beats[idx];
    const progressPct = Math.round((totalPts / (beats.length * 100)) * 100);
    const mmrText = skillCalibration?.badge
      ? `${skillCalibration.publicRankLabel ? `${skillCalibration.publicRankLabel} · ` : ''}${skillCalibration.badge}`
      : '';

    container.innerHTML = `
      <div class="modal-card mg-card" style="max-width:850px;border-color:${palGold}88;background:linear-gradient(155deg, ${palBg2}fa, ${palBg1}fc);">
        <div class="between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-gold">${def.icon} ${esc(def.short.toUpperCase())} · ${esc(b.act)}</span>
              <span class="tag tag-emerald">${esc(roleBadge)}</span>
              ${trial.id !== 'standard' ? `<span class="tag ${trial.cls}">${trial.icon} ${esc(trial.short)}</span>` : ''}
            </div>
            <h2 style="margin-top:6px;">${esc(def.name)} with ${esc(charDef?.name || 'Partner')}</h2>
            <p class="muted" style="font-size:0.78rem;">
              🕒 ${esc(def.setting)} · Pick the most attuned everyday choice — tap right inside the <strong>Golden Poise Zone</strong> on the live wave for <strong>+10% Master Timing Precision!</strong>
            </p>
          </div>
          <div class="row" style="gap:6px;">
            <button class="btn btn-gold btn-sm" data-sim-active-mg="everyday_dynamics" data-sim-char="${esc(charDef?.id || '')}">⚡ Sim [RB]</button>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
        </div>

        <div class="mg-hud" style="margin-bottom:8px;">
          <div class="metric-pill">Moment: <strong>${idx + 1} / ${beats.length}</strong></div>
          <div class="metric-pill">Harmony: <strong>${progressPct}%</strong></div>
          <div class="metric-pill">Poise Streak: <strong>${perfectTimingHits}</strong></div>
          ${mmrText ? `<div class="metric-pill" style="border-color:rgba(240,184,91,0.55);font-size:0.74rem;">${esc(mmrText)}</div>` : ''}
        </div>

        <!-- Live 60fps Cozy Ambience & Golden Poise Timing Canvas -->
        <canvas id="everyday-canvas" class="mg-canvas" width="760" height="135" style="border-color:${palAccent}66;margin-bottom:10px;"></canvas>

        <div class="mini-card between" style="margin-bottom:12px;gap:14px;border-color:${palAccent}55;">
          <img src="${esc(charDef?.portrait || 'assets/images/elena.jpg')}" alt="${esc(first)}" style="width:74px;height:74px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);" />
          <div style="flex:1;font-size:0.9rem;line-height:1.48;color:#fff6ee;">
            ${esc(b.prompt)}
          </div>
        </div>

        ${
          !lastOutcome
            ? `<div class="stack" style="gap:8px;">
                ${b.options
                  .map(
                    (opt, oi) => `
                    <button class="choice-btn" id="evd-opt-${oi}" ${showHint && opt.best ? 'style="border-color:rgba(56,211,153,0.72);"' : ''}>
                      <span class="choice-style">Response ${oi + 1} · [Key ${oi + 1} / Pad ${['X', 'A', 'Y'][oi]}]${showHint && opt.best ? ' · ✨ Attuned Cue' : ''}</span>
                      <div style="font-size:0.86rem;">${esc(opt.label)}</div>
                    </button>`
                  )
                  .join('')}
              </div>`
            : `<div class="mini-card stack" style="gap:8px;margin-bottom:12px;border-color:${lastOutcome.finalPts >= 90 ? palGold : palAccent};background:rgba(38,20,30,0.88);">
                <div class="between" style="flex-wrap:wrap;gap:6px;">
                  <strong style="color:${palGold};">${esc(first)} responds:</strong>
                  <span class="tag ${lastOutcome.timedGold ? 'tag-gold' : 'tag-emerald'}" style="font-size:0.68rem;">
                    ${lastOutcome.timedGold ? '✦ GOLDEN POISE TIMING (+10% Precision!)' : `Tone Score: ${lastOutcome.finalPts}%`}
                  </span>
                </div>
                <div style="font-size:0.93rem;color:#fff6ee;">${esc(lastOutcome.reply)}</div>
                <div class="insight-box" style="margin:4px 0 0;">💡 ${esc(lastOutcome.tip)}</div>
              </div>
              <div class="row" style="justify-content:flex-end;">
                <button class="btn btn-gold" id="evd-next-btn">
                  ${idx + 1 < beats.length ? 'Next Moment ⟶ [SPACE / A]' : '✨ Finish Everyday Scene [SPACE / A]'}
                </button>
              </div>`
        }
      </div>
    `;

    if (!lastOutcome) {
      b.options.forEach((_, oi) => {
        document.getElementById(`evd-opt-${oi}`)?.addEventListener('click', () => pickOpt(oi));
      });
    } else {
      document.getElementById('evd-next-btn')?.addEventListener('click', nextStep);
    }

    const canvas = document.getElementById('everyday-canvas');
    if (canvas) startCanvasLoop(canvas);
  }

  function startCanvasLoop(canvas) {
    const ctx = canvas.getContext('2d');
    lastTs = performance.now();
    function frame(ts) {
      if (finished || !document.body.contains(canvas)) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      animT += dt;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Cozy warm gradient backdrop
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, palBg1);
      bg.addColorStop(0.5, palBg2);
      bg.addColorStop(1, palBg1);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Floating warm ambient embers / steam / lanterns
      embers.forEach((em) => {
        const y = ((em.y - animT * em.spd) % h + h) % h;
        const x = em.x + Math.sin(animT * 1.4 + em.ph) * 16;
        ctx.fillStyle = em.r > 2.2 ? 'rgba(255,228,181,0.34)' : `${palAccent}44`;
        ctx.beginPath();
        ctx.arc(x, y, em.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Flowing Poise Wave
      ctx.save();
      ctx.strokeStyle = `${palGold}55`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 24; x <= w - 24; x += 8) {
        const y = 44 + Math.sin(x * 0.022 + animT * 2.4) * 14;
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // Golden Poise Timing Bar
      const barX = 48;
      const barY = 86;
      const barW = w - 96;
      const barH = 22;
      const pos = getPoisePos();
      const inGold = isInGoldPoise();

      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 11);
      ctx.fill();

      // Center Golden Poise Sweet Zone
      const gStart = barX + (0.5 - goldHalf) * barW;
      const gWidth = goldHalf * 2 * barW;
      ctx.fillStyle = inGold ? 'rgba(255,217,150,0.46)' : 'rgba(255,217,150,0.22)';
      ctx.fillRect(gStart, barY, gWidth, barH);
      ctx.strokeStyle = palGold;
      ctx.lineWidth = 2;
      ctx.strokeRect(gStart, barY, gWidth, barH);

      // Moving Warm Poise Orb (60fps layered glow — zero shadowBlur!)
      const orbX = barX + pos * barW;
      const orbY = barY + barH * 0.5;
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = inGold ? palGold : palAccent;
      ctx.beginPath();
      ctx.arc(orbX, orbY, inGold ? 21 : 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(orbX, orbY, inGold ? 13 : 10, 0, Math.PI * 2);
      ctx.fillStyle = inGold ? '#fff3cc' : palAccent;
      ctx.fill();
      ctx.restore();

      // Sparkles
      sparkles = sparkles.filter((p) => p.life > 0.03);
      sparkles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 1.6;
        ctx.save();
        ctx.fillStyle = p.col;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Header text
      ctx.fillStyle = inGold ? '#fff3cc' : '#e8d4c6';
      ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        lastOutcome
          ? `✦ ${def.icon} Warm everyday poise locked — enjoy ${first}'s reaction!`
          : inGold
          ? `✦ GOLDEN POISE ZONE! CLICK YOUR CHOICE NOW FOR +10% PRECISION!`
          : `${def.icon} Calm Poise Wave · Choose in the center Gold Zone for Master Timing…`,
        48,
        74
      );

      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  function pickOpt(oi) {
    if (lastOutcome || finished) return;
    const opt = beats[idx]?.options?.[oi];
    if (!opt) return;
    const timedGold = isInGoldPoise();
    // Base choice quality accounts for 90% of a perfect 100; hitting the Golden Poise Zone adds +10% to unlock 100% Master Precision!
    const baseScaled = Math.round(opt.pts * 0.9);
    const finalPts = Math.min(100, baseScaled + (timedGold ? 10 : 4));
    if (timedGold) perfectTimingHits += 1;

    totalPts += finalPts;
    lastOutcome = { ...opt, timedGold, finalPts };

    if (finalPts >= 88) {
      audio.playEverydayFoley(def.id, 'perfect');
      spawnSparkles(380, 96, palGold);
      screenAuraFlash('gold');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.34, 12);
    } else if (finalPts >= 70) {
      audio.playEverydayFoley(def.id, 'hit');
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
      cleanupEverydayMinigame();
      const pct = Math.min(100, Math.round((totalPts / (beats.length * 100)) * 100));
      onComplete({
        pct,
        grade: gradeFromScore(pct),
        streak: perfectTimingHits,
        coopBonus: coop,
        everydayDef: def,
        roleChoice
      });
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
      if (btn === 'X') pickOpt(0);
      else if (btn === 'A') pickOpt(1);
      else if (btn === 'Y') pickOpt(2);
    } else if (btn === 'A' || btn === 'X') {
      nextStep();
    }
  });
  activeEverydayCleanup = () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
  };

  audio.playEverydayFoley(def.id, 'hit');
  renderBeat();
}

// =========================================================================
// 3. 🥋 SKILL MASTERY DOJO & PRO / GRANDMASTER TRIALS MODAL
// =========================================================================
export function renderMasteryDojoModal(state, { filter = 'all', defaultCharId = 'elena' } = {}) {
  const activeTrialId = getActiveTrialMode(state);
  const { rows, stats } = getAllMasterySummaries(state, filter);
  const taskMmrs = new Map(getAllTaskMmrs(state, 'p1').map((t) => [t.id, t]));

  const filters = [
    { id: 'all', label: '✦ All Disciplines (23)' },
    { id: 'studio', label: '🎬 Studio & Spire (5)' },
    { id: 'arcade', label: '🕹️ Co-Op Arcade (3)' },
    { id: 'everyday', label: '☕ Everyday D/s (1)' },
    { id: 'social', label: '💫 Social (2)' },
    { id: 'kink', label: '✨ All 12 Kinks (12)' }
  ];

  return `
    <div class="modal-card" style="max-width:980px;border-color:rgba(240,184,91,0.65);background:linear-gradient(155deg, rgba(24,10,34,0.98), rgba(10,6,18,0.99));">
      <div class="between" style="margin-bottom:14px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-gold">🥋 SKILL MASTERY DOJO · HIGH-SKILL PROGRESSION &amp; PERSONAL BESTS</span>
          <h2 style="margin-top:5px;">Master Every Minigame, Everyday Dynamic &amp; Velvet Kink</h2>
          <p class="muted" style="font-size:0.8rem;">
            Want to become a true <strong>Grandmaster</strong>? Repeat drills &amp; rematches <strong>ALWAYS</strong> award Mastery XP, Personal Best records, Permanent Perks (up to +20%), and live Ranked MMR!
          </p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-ghost btn-sm" data-open-leaderboard="karaoke">🏆 Public Ranks</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- Global Mastery Trophy Strip -->
      <div class="grid-4" style="gap:9px;margin-bottom:14px;">
        <div class="mini-card" style="text-align:center;">
          <div class="dim" style="font-size:0.7rem;">DISCIPLINES TRAINED</div>
          <div style="font-size:1.3rem;font-weight:700;color:var(--gold-soft);">${stats.practicedCount} / ${stats.totalDisciplines}</div>
        </div>
        <div class="mini-card" style="text-align:center;">
          <div class="dim" style="font-size:0.7rem;">S-RANK CLEARS</div>
          <div style="font-size:1.3rem;font-weight:700;color:#9cf5d2;">✦ ${stats.totalSRanks}</div>
        </div>
        <div class="mini-card" style="text-align:center;">
          <div class="dim" style="font-size:0.7rem;">GRANDMASTER MEDALS</div>
          <div style="font-size:1.3rem;font-weight:700;color:#ff9ec4;">👑 ${stats.totalGmMedals}</div>
        </div>
        <div class="mini-card" style="text-align:center;">
          <div class="dim" style="font-size:0.7rem;">AVG PERSONAL BEST</div>
          <div style="font-size:1.3rem;font-weight:700;color:#fff4f9;">${stats.avgBest}%</div>
        </div>
      </div>

      <!-- Pro & Grandmaster Trial Mode Selector -->
      <div class="mini-card" style="margin-bottom:14px;border-color:rgba(240,184,91,0.52);background:rgba(44,14,42,0.72);">
        <div class="between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px;">
          <strong style="color:var(--gold-soft);font-size:0.86rem;">⚡ Skill Intensity &amp; High-Skill Trial Mode (Applies to ALL Live Minigames!)</strong>
          <span class="dim" style="font-size:0.72rem;">Push higher speed &amp; tighter gold windows for massive Mastery XP &amp; MMR gains!</span>
        </div>
        <div class="grid-3" style="gap:8px;">
          ${Object.values(TRIAL_MODES)
            .map(
              (tm) => `
              <button class="btn ${activeTrialId === tm.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-set-trial-mode="${tm.id}" style="flex-direction:column;align-items:flex-start;padding:9px 11px;text-align:left;height:auto;">
                <span style="font-size:0.83rem;font-weight:700;">${tm.icon} ${esc(tm.label)}</span>
                <span style="font-size:0.68rem;opacity:0.84;font-weight:400;margin-top:2px;">${esc(tm.desc)}</span>
              </button>`
            )
            .join('')}
        </div>
      </div>

      <!-- Category Filter Tabs -->
      <div class="row" style="gap:6px;margin-bottom:12px;flex-wrap:wrap;">
        ${filters
          .map(
            (f) => `<button class="btn ${filter === f.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-dojo-filter="${f.id}">${esc(f.label)}</button>`
          )
          .join('')}
      </div>

      <!-- All Masterable Games & Kinks Grid -->
      <div class="grid-2" style="gap:10px;">
        ${rows
          .map((r) => {
            const mmrObj = taskMmrs.get(r.item.mmrTaskId);
            const launchAttr =
              r.item.launchType === 'kink'
                ? `data-play-kink="${esc(r.item.launchId)}:${esc(defaultCharId)}" data-force-live-mg="1"`
                : r.item.launchType === 'everyday'
                ? `data-open-everyday-hub="${esc(defaultCharId)}"`
                : r.item.launchType === 'spire'
                ? `data-open-spire-hub`
                : r.item.launchType === 'arcade'
                ? `data-play-arcade="${esc(r.item.launchId)}:${esc(defaultCharId)}" data-force-live-mg="1"`
                : `data-play-mg="${esc(r.item.launchId)}" ${r.item.needsChar ? `data-mg-char="${esc(defaultCharId)}"` : ''} data-force-live-mg="1"`;
            return `
              <div class="mini-card stack" style="gap:7px;border-color:${r.tier.level >= 3 ? 'rgba(240,184,91,0.58)' : 'var(--border-subtle)'};">
                <div class="between" style="gap:6px;align-items:flex-start;">
                  <div>
                    <div class="row" style="gap:6px;">
                      <span style="font-size:1.1rem;">${r.item.icon}</span>
                      <strong style="font-size:0.88rem;color:#fff4f9;">${esc(r.item.name)}</strong>
                    </div>
                    <div class="row" style="gap:5px;margin-top:4px;flex-wrap:wrap;">
                      <span class="tag ${r.tier.cls}" style="font-size:0.64rem;">${r.tier.icon} Lv.${r.tier.level} ${esc(r.tier.label)}</span>
                      ${mmrObj ? `<span class="tag" style="font-size:0.64rem;">${mmrObj.rank.icon} ${mmrObj.mmr} MMR</span>` : ''}
                      ${r.grandmasterClears > 0 ? `<span class="tag tag-crimson" style="font-size:0.64rem;">👑 ${r.grandmasterClears} GM</span>` : ''}
                    </div>
                  </div>
                  <button class="btn btn-gold btn-xs" ${launchAttr}>▶ Train</button>
                </div>

                <div class="bar-track" style="height:6px;">
                  <div class="bar-fill ${r.tier.level >= 4 ? 'emerald' : ''}" style="width:${r.tier.progressPct}%;"></div>
                </div>
                <div class="between dim" style="font-size:0.7rem;">
                  <span>PB: <strong style="color:var(--gold-soft);">${r.bestScore}%</strong> · S-Ranks: <strong>${r.sRanks}</strong> · Runs: <strong>${r.plays}</strong></span>
                  <span>${r.tier.nextTier ? `${r.xp}/${r.tier.nextTier.minXp} XP` : '✦ MAX LEGEND'}</span>
                </div>
                <div style="font-size:0.7rem;color:#9cf5d2;">✦ Active Perk: ${esc(r.tier.perk)}</div>
              </div>`;
          })
          .join('')}
      </div>
    </div>
  `;
}
