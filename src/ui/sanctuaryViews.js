// Velvet & Spotlight — 🌸 Post-Shift Cozy Sanctuary, 🩺 Backstage Nurse Triage & 🇵🇭 Harana & Merienda UI

import { HARANA_MERIENDA_SCENES, NURSE_TRIAGE_SCENARIOS } from '../data/sanctuaryNurseContent.js';
import { GRACE_FILTER_MODES, getComfortProfile } from '../engine/comfortProfile.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderComfortQuickControls() {
  const prof = getComfortProfile();
  return `
    <div class="mini-card stack" style="gap:10px;border-color:rgba(240,184,91,0.52);background:linear-gradient(145deg, rgba(34,16,44,0.92), rgba(16,12,28,0.95));">
      <div class="between" style="gap:8px;flex-wrap:wrap;">
        <div>
          <strong style="color:var(--gold-soft);font-size:0.9rem;">📱 Petite One-Hand &amp; 🕊️ Per-Device Grace Comfort</strong>
          <div class="dim" style="font-size:0.74rem;">
            Saved strictly on <strong>THIS device</strong> — she can keep Grace Mode &amp; Petite Thumb Controls on her phone while her partner keeps their own view!
          </div>
        </div>
        <button class="btn ${prof.petiteOneHand ? 'btn-gold' : 'btn-ghost'} btn-sm" data-toggle-petite-mode>
          ${prof.petiteOneHand ? '📱 Petite One-Hand: ON ✓' : '📱 Enable Petite One-Hand Mode'}
        </button>
      </div>

      <div class="row" style="gap:6px;flex-wrap:wrap;">
        ${GRACE_FILTER_MODES.map(
          (m) => `
          <button
            class="btn ${prof.graceFilter === m.id ? 'btn-gold' : 'btn-ghost'} btn-xs"
            data-set-grace-filter="${esc(m.id)}"
            title="${esc(m.desc)}"
          >
            ${m.icon} ${esc(m.label)}${prof.graceFilter === m.id ? ' ✓' : ''}
          </button>`
        ).join('')}
      </div>
      <div class="dim" style="font-size:0.72rem;line-height:1.4;">
        ${
          prof.graceFilter === 'grace'
            ? '🕊️ <strong>Grace &amp; Wholesome Active:</strong> Explicit kink playgrounds are gently hidden on this device so Gospel Choir, OPM Karaoke, Nurse Triage, Harana &amp; Cozy Co-Op shine front and center!'
            : prof.graceFilter === 'romantic'
            ? '🌹 <strong>Romantic &amp; Tasteful Active:</strong> Explicit kink playgrounds are tucked away while warm romance, dates &amp; Everyday Micro-Dynamics remain open.'
            : '✨ <strong>Full Studio Active:</strong> All activities are visible on this device. Tap <strong>🕊️ Grace &amp; Wholesome</strong> anytime for a faith-friendly, tender view.'
        }
      </div>
    </div>
  `;
}

export function renderCozySanctuaryTab(state) {
  const nurseCasesSolved = Number(state.sanctuary?.nurseCasesSolved || 0);
  const haranaCount = Number(state.sanctuary?.haranaDatesCompleted || 0);
  const angelBuff = Boolean(state.sanctuary?.angelOfStageBuff);

  return `
    <div class="stack" style="gap:13px;">
      <!-- Warm Welcome Banner -->
      <div class="mini-card stack" style="gap:6px;border-color:rgba(56,211,153,0.58);background:linear-gradient(145deg, rgba(16,44,44,0.9), rgba(34,14,42,0.92));">
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <strong style="font-size:1.05rem;color:#b7ffea;">🌸 Cozy Night-In Sanctuary — Breathe, Sing, Heal &amp; Unwind Together</strong>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-emerald">🩺 Cases Healed: ${nurseCasesSolved}</span>
            <span class="tag tag-gold">🇵🇭 Harana Nights: ${haranaCount}</span>
            ${angelBuff ? '<span class="tag tag-gold">✨ Angel of the Stage Active!</span>' : ''}
          </div>
        </div>
        <p style="font-size:0.84rem;color:#eafaf5;margin:0;line-height:1.48;">
          Long shift on your feet? Skip the noisy menus—pick one of four warm, meaningful ways to relax together tonight, built around gospel joy, real nursing wisdom, Filipino warmth, and zero stress.
        </p>
      </div>

      <!-- Per-Device Comfort & Petite Mode Controls -->
      ${renderComfortQuickControls()}

      <!-- 4 Calm Clutter-Free Evening Cards -->
      <div class="grid-2" style="gap:11px;">
        <div class="sanctuary-card stack" style="gap:8px;">
          <div class="between" style="gap:6px;">
            <strong style="font-size:0.96rem;color:var(--gold-soft);">🙌 Gospel Choir &amp; Filipino OPM Karaoke</strong>
            <span class="tag tag-gold" style="font-size:0.65rem;">3 New Songs!</span>
          </div>
          <p class="dim" style="font-size:0.78rem;margin:0;line-height:1.45;">
            Sing <em>Amazing Grace (Gospel Choir)</em>, <em>Joyful Praise Anthem</em>, or <em>Even When Our Hair Turns Silver (OPM Power Ballad)</em>—solo or harmonizing as a duet!
          </p>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:auto;">
            <button class="btn btn-gold btn-sm" data-launch-gospel-karaoke>🎤 Sing Gospel &amp; OPM Now</button>
          </div>
        </div>

        <div class="sanctuary-card stack" style="gap:8px;border-color:rgba(56,211,153,0.62);">
          <div class="between" style="gap:6px;">
            <strong style="font-size:0.96rem;color:#9cf5d2;">🩺 Backstage Nurse Triage &amp; Wellness Care</strong>
            <span class="tag tag-emerald" style="font-size:0.65rem;">Real Clinical Wisdom</span>
          </div>
          <p class="dim" style="font-size:0.78rem;margin:0;line-height:1.45;">
            Put real nursing judgment to work—ABC calm triage, BP crisis red flags, vocal hydration, ankle CSM checks &amp; burnout care! Heals Cast Fatigue &amp; boosts Good Conscience.
          </p>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:auto;">
            <button class="btn btn-primary btn-sm" data-open-nurse-triage>🩺 Start Backstage Triage</button>
          </div>
        </div>

        <div class="sanctuary-card stack" style="gap:8px;border-color:rgba(255,126,182,0.58);">
          <div class="between" style="gap:6px;">
            <strong style="font-size:0.96rem;color:#ffb8d8;">🎶 Harana Serenade &amp; Merienda Date</strong>
            <span class="tag tag-crimson" style="font-size:0.65rem;">🇵🇭 Heartfelt Warmth</span>
          </div>
          <p class="dim" style="font-size:0.78rem;margin:0;line-height:1.45;">
            Candlelight acoustic <em>Harana</em> serenade, warm <em>pandesal</em>, calamansi-honey tea, <em>halo-halo</em>, and Sunday Gospel gratitude—restores Stamina &amp; Couple Synergy!
          </p>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:auto;">
            <button class="btn btn-gold btn-sm" data-open-harana-date>🎸 Begin Harana &amp; Merienda</button>
          </div>
        </div>

        <div class="sanctuary-card stack" style="gap:8px;border-color:rgba(167,139,250,0.58);">
          <div class="between" style="gap:6px;">
            <strong style="font-size:0.96rem;color:#d6bcff;">🏥 Charity Gala &amp; Cozy Co-Op Arcade</strong>
            <span class="tag tag-violet" style="font-size:0.65rem;">Zero-Stress Fun</span>
          </div>
          <p class="dim" style="font-size:0.78rem;margin:0;line-height:1.45;">
            Book the new <strong>Charity Hospital &amp; Nurses' Wellness Benefit Gala</strong>, produce a <strong>Gospel Soul Choir Musical</strong>, or play relaxed Co-Op Arcade together!
          </p>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:auto;">
            <button class="btn btn-gold btn-sm" data-play-arcade="arcade_jumprun:marisol" data-force-live-mg="1">🏃‍♂️ Jump 'n' Run!</button>
            <button class="btn btn-primary btn-sm" data-play-arcade="arcade_heartbeat_harmony:marisol" data-force-live-mg="1">🌌 Heartbeat Sync</button>
            <button class="btn btn-ghost btn-sm" data-play-arcade="arcade_merienda_kitchen:marisol" data-force-live-mg="1">🍲 Kitchen Dash</button>
            <button class="btn btn-ghost btn-sm" data-play-arcade="arcade_vase_smasher:marisol" data-force-live-mg="1">🏺 Vase Smasher</button>
            <button class="btn btn-ghost btn-sm" data-launch-charity-gala>🏥 Charity Gala</button>
            <button class="btn btn-ghost btn-sm" data-open-arcade-hub>💎 All Arcade</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderNurseTriageModal(state, { scenarioIdx = 0, resolved = null } = {}) {
  const safeIdx = ((scenarioIdx % NURSE_TRIAGE_SCENARIOS.length) + NURSE_TRIAGE_SCENARIOS.length) % NURSE_TRIAGE_SCENARIOS.length;
  const sc = NURSE_TRIAGE_SCENARIOS[safeIdx];

  return `
    <div class="modal-card" style="max-width:860px;border-color:rgba(56,211,153,0.68);background:linear-gradient(155deg, rgba(14,36,42,0.98), rgba(14,10,24,0.99));">
      <div class="between" style="margin-bottom:10px;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-emerald">🩺 BACKSTAGE NURSE TRIAGE &amp; WELLNESS CARE</span>
            <span class="tag tag-gold">Case ${safeIdx + 1} / ${NURSE_TRIAGE_SCENARIOS.length}</span>
          </div>
          <h2 style="margin-top:5px;">${sc.icon} ${esc(sc.title)}</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-ghost btn-xs" data-open-sanctuary>🌸 Sanctuary</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- Case Selector -->
      <div class="row" style="gap:6px;margin-bottom:12px;flex-wrap:wrap;">
        ${NURSE_TRIAGE_SCENARIOS.map(
          (item, i) => `
          <button class="btn ${i === safeIdx ? 'btn-gold' : 'btn-ghost'} btn-xs" data-nurse-triage-next="${i}">
            ${item.icon} Case #${i + 1}
          </button>`
        ).join('')}
      </div>

      <!-- Vitals & Clinical Assessment Card -->
      <div class="mini-card stack" style="gap:9px;border-color:rgba(56,211,153,0.52);background:rgba(12,30,36,0.9);margin-bottom:12px;">
        <div class="row" style="gap:8px;flex-wrap:wrap;">
          <span class="vitals-pill">📋 Vitals &amp; Presentation: ${esc(sc.vitals)}</span>
        </div>
        <p style="font-size:0.92rem;color:#f0fff9;margin:0;line-height:1.55;">${esc(sc.patient)}</p>
      </div>

      ${
        resolved
          ? `
            <div class="mini-card stack" style="gap:10px;border-color:${resolved.grade === 'gold' ? '#38d399' : resolved.grade === 'silver' ? 'var(--gold)' : '#ff6b81'};background:rgba(16,38,38,0.92);padding:16px;">
              <div class="between" style="gap:8px;flex-wrap:wrap;">
                <span class="tag ${resolved.grade === 'gold' ? 'tag-emerald' : resolved.grade === 'silver' ? 'tag-gold' : 'tag-crimson'}">${esc(resolved.tag)}</span>
                <span class="tag tag-gold">🩺 Angel of the Stage ${resolved.grade === 'gold' ? 'ACTIVATED!' : 'Updated'}</span>
              </div>
              <p style="font-size:0.92rem;color:#f2fffb;margin:0;line-height:1.52;">${esc(resolved.outcome)}</p>
              <div class="row" style="gap:7px;flex-wrap:wrap;">
                ${resolved.fatigueHeal ? `<span class="tag tag-emerald">🌿 Cast Fatigue -${resolved.fatigueHeal}</span>` : ''}
                ${resolved.moraleBoost ? `<span class="tag tag-gold">✨ Cast Morale ${resolved.moraleBoost > 0 ? '+' : ''}${resolved.moraleBoost}</span>` : ''}
                ${resolved.conscienceGain ? `<span class="tag tag-emerald">🕊️ Good Conscience ${resolved.conscienceGain > 0 ? '+' : ''}${resolved.conscienceGain}</span>` : ''}
                ${resolved.cashGrant ? `<span class="tag tag-gold">+$${resolved.cashGrant} Wellness Grant</span>` : ''}
                ${resolved.repGain ? `<span class="tag tag-violet">★ Rep ${resolved.repGain > 0 ? '+' : ''}${resolved.repGain}</span>` : ''}
              </div>
              <div class="insight-box" style="margin:2px 0 0;">🩺 ${esc(resolved.insight)}</div>
              <div class="row" style="justify-content:flex-end;gap:8px;margin-top:4px;flex-wrap:wrap;">
                <button class="btn btn-ghost btn-sm" data-open-sanctuary>🌸 Back to Sanctuary</button>
                <button class="btn btn-gold btn-sm" data-nurse-triage-next="${(safeIdx + 1) % NURSE_TRIAGE_SCENARIOS.length}">Next Clinical Case ⟶</button>
              </div>
            </div>
          `
          : `
            <div class="stack" style="gap:9px;">
              <strong style="font-size:0.84rem;color:#9cf5d2;">What is your clinical &amp; compassionate call?</strong>
              ${sc.choices
                .map(
                  (c, ci) => `
                  <button class="choice-btn" data-nurse-triage-pick="${safeIdx}:${ci}" style="text-align:left;padding:12px 14px;">
                    <span class="choice-style">🩺 Option ${ci + 1}</span>
                    <div style="font-size:0.86rem;line-height:1.45;">${esc(c.label)}</div>
                  </button>`
                )
                .join('')}
            </div>
          `
      }
    </div>
  `;
}

export function renderHaranaDateModal(state, { sceneIdx = 0, resolved = null } = {}) {
  const safeIdx = ((sceneIdx % HARANA_MERIENDA_SCENES.length) + HARANA_MERIENDA_SCENES.length) % HARANA_MERIENDA_SCENES.length;
  const sc = HARANA_MERIENDA_SCENES[safeIdx];

  return `
    <div class="modal-card" style="max-width:840px;border-color:rgba(255,148,194,0.68);background:linear-gradient(155deg, rgba(44,16,42,0.98), rgba(16,8,24,0.99));">
      <div class="between" style="margin-bottom:10px;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-crimson">🇵🇭 HARANA, MERIENDA &amp; GOSPEL WARMTH</span>
            <span class="tag tag-gold">Moment ${safeIdx + 1} / ${HARANA_MERIENDA_SCENES.length}</span>
          </div>
          <h2 style="margin-top:5px;">${sc.icon} ${esc(sc.title)}</h2>
          <p class="muted" style="font-size:0.8rem;margin:2px 0 0;">${esc(sc.subtitle)}</p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-ghost btn-xs" data-open-sanctuary>🌸 Sanctuary</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- Scene Picker -->
      <div class="row" style="gap:6px;margin-bottom:12px;flex-wrap:wrap;">
        ${HARANA_MERIENDA_SCENES.map(
          (item, i) => `
          <button class="btn ${i === safeIdx ? 'btn-gold' : 'btn-ghost'} btn-xs" data-harana-next="${i}">
            ${item.icon} ${esc(item.title.split('(')[0].trim())}
          </button>`
        ).join('')}
      </div>

      <div class="mini-card" style="border-color:rgba(240,184,91,0.52);background:rgba(46,18,46,0.85);margin-bottom:12px;">
        <p style="font-size:0.92rem;color:#fff4fa;margin:0;line-height:1.58;">${esc(sc.prompt)}</p>
      </div>

      ${
        resolved
          ? `
            <div class="mini-card stack" style="gap:10px;border-color:#38d399;background:rgba(18,44,40,0.9);padding:16px;">
              <span class="tag tag-gold" style="align-self:flex-start;">💖 Heartfelt Moment Shared!</span>
              <p style="font-size:0.92rem;color:#f0fff9;margin:0;line-height:1.54;">${esc(resolved.reply)}</p>
              <div class="row" style="gap:7px;flex-wrap:wrap;">
                <span class="tag tag-crimson">♥ Couple Synergy +${resolved.synergyGain}%</span>
                <span class="tag tag-emerald">⚡ Stamina +${resolved.staminaGain}</span>
                <span class="tag tag-gold">🕊️ Good Conscience +${resolved.conscienceGain}</span>
                <span class="tag tag-violet">★ Rep +${resolved.repGain}</span>
              </div>
              <div class="insight-box" style="margin:2px 0 0;">${esc(resolved.note)}</div>
              <div class="row" style="justify-content:flex-end;gap:8px;margin-top:4px;flex-wrap:wrap;">
                <button class="btn btn-ghost btn-sm" data-open-sanctuary>🌸 Back to Sanctuary</button>
                <button class="btn btn-gold btn-sm" data-harana-next="${(safeIdx + 1) % HARANA_MERIENDA_SCENES.length}">Next Cozy Moment ⟶</button>
              </div>
            </div>
          `
          : `
            <div class="stack" style="gap:9px;">
              ${sc.choices
                .map(
                  (c, ci) => `
                  <button class="choice-btn" data-harana-pick="${safeIdx}:${ci}" style="text-align:left;padding:12px 14px;">
                    <span class="choice-style">${ci === 0 ? '💛 Tender Warmth' : '🎶 Joyful Spirit'}</span>
                    <div style="font-size:0.86rem;line-height:1.45;">${esc(c.label)}</div>
                  </button>`
                )
                .join('')}
            </div>
          `
      }
    </div>
  `;
}
