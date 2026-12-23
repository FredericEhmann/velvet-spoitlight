// Velvet & Spotlight — ⏱️ Auto-Time & Idle Stamina Regeneration UI
// Gives players full, effortless control over how fast time flows and how fast
// Personal Stamina, Cast Stamina & Action Slots regenerate while idling!

import { AUTO_TIME_PRESETS, getAutoTimeDisplaySummary } from '../engine/autoTime.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderAutoTimeMiniWidget(state) {
  const s = getAutoTimeDisplaySummary(state);
  const statusTag = !s.enabled
    ? '<span class="tag tag-violet" style="font-size:0.64rem;">⏸️ Manual Only</span>'
    : s.paused
    ? '<span class="tag tag-gold" style="font-size:0.64rem;">⏸️ Paused</span>'
    : s.realTimeMode
    ? `<span class="tag tag-emerald" style="font-size:0.64rem;">🌍 1:1 Real Time · ${esc(s.clockLabel)}</span>`
    : `<span class="tag tag-emerald" style="font-size:0.64rem;">⏱️ Flowing · ${s.secondsPerDay}s/day</span>`;

  return `
    <div class="mini-card between" style="gap:10px;flex-wrap:wrap;border-color:rgba(56,211,153,0.48);background:linear-gradient(135deg, rgba(16,44,42,0.82), rgba(24,12,38,0.88));padding:10px 12px;">
      <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;">
        <strong style="font-size:0.86rem;color:#9cf5d2;">${s.tod.icon} Auto-Time: ${s.presetIcon} ${esc(s.presetLabel)}</strong>
        ${statusTag}
        <span style="font-size:0.78rem;color:#fff4f9;">${s.dayName} ${s.tod.label} · 💚 Stamina <strong>${s.activeStamina}%</strong>${s.isActivelyRegening ? ' ↗' : ''} · 🎭 Cast <strong>${s.castStamina}%</strong></span>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        <button class="btn btn-ghost btn-xs" data-at-toggle-pause>${!s.enabled ? '▶ Turn On' : s.paused ? '▶ Resume' : '⏸ Pause'}</button>
        <button class="btn btn-gold btn-xs" data-open-autotime-modal>⏱️ Configure Auto-Time</button>
      </div>
    </div>
  `;
}

export function renderAutoTimeModal(state) {
  const s = getAutoTimeDisplaySummary(state);
  const coopOn = Boolean(state.coop?.enabled);
  const statusLabel = !s.enabled
    ? '⏸️ OFF (Manual)'
    : s.paused
    ? '⏸️ PAUSED'
    : s.realTimeMode
    ? `🌍 1:1 REAL TIME · ${esc(s.clockLabel)} (24h/day)`
    : `▶ LIVE · ${s.secondsPerDay}s / In-Game Day`;

  return `
    <div class="modal-card" id="autotime-modal-card" style="max-width:860px;border-color:rgba(56,211,153,0.62);background:linear-gradient(158deg, rgba(14,38,40,0.98), rgba(14,8,24,0.99));">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-emerald">⏱️ DECIDABLE AUTO-TIME &amp; IDLE STAMINA</span>
            <span class="tag ${s.enabled && !s.paused ? 'tag-gold' : 'tag-violet'}" id="at-modal-status-tag">${statusLabel}</span>
          </div>
          <h2 style="margin-top:5px;">Living Lounge Clock &amp; Passive Stamina Recovery</h2>
          <p class="muted" style="font-size:0.8rem;margin-top:2px;">
            Even when you do <strong>absolutely nothing</strong>, time flows at your chosen pace — regenerating your <strong>Personal Stamina</strong>, cooling down <strong>Cast Fatigue</strong>, recharging spent <strong>Action Slots</strong>, and collecting ambient lounge tips!
          </p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <!-- LIVE REAL-TIME CLOCK & STAMINA METERS -->
      <div class="grid-3" style="gap:10px;margin-bottom:14px;">
        <div class="mini-card stack" style="gap:6px;border-color:rgba(240,184,91,0.52);padding:10px;">
          <div class="between">
            <span class="dim" style="font-size:0.7rem;">IN-GAME CLOCK</span>
            <strong id="at-live-clock-text" style="font-size:0.84rem;color:var(--gold-soft);">${s.tod.icon} Wk ${state.week} · ${s.dayName} ${s.realTimeMode ? esc(s.clockLabel) : s.tod.label}</strong>
          </div>
          <div style="height:8px;border-radius:99px;background:rgba(255,255,255,0.1);overflow:hidden;">
            <div id="at-live-day-bar" style="height:100%;width:${s.dayPct}%;background:linear-gradient(90deg, #f0b85b, #ff7eb6);transition:width 0.35s linear;"></div>
          </div>
          <div class="dim" style="font-size:0.69rem;">
            Pace: <strong>${esc(s.paceLabel)}</strong> · Ambient Tips: <strong id="at-live-tips">$${s.totalAmbientTips.toLocaleString()}</strong>
          </div>
        </div>

        <div class="mini-card stack" style="gap:6px;border-color:rgba(56,211,153,0.58);padding:10px;">
          <div class="between">
            <span class="dim" style="font-size:0.7rem;">PERSONAL STAMINA</span>
            <strong id="at-live-stamina-text" style="font-size:0.86rem;color:#9cf5d2;">💚 ${s.activeStamina}% ${s.enabled && !s.paused && s.activeStamina < 100 ? `↗ +${s.staminaRegenPerSec}/s` : ''}</strong>
          </div>
          <div style="height:8px;border-radius:99px;background:rgba(255,255,255,0.1);overflow:hidden;">
            <div id="at-live-stamina-bar" style="height:100%;width:${s.activeStamina}%;background:linear-gradient(90deg, #38d399, #9cf5d2);transition:width 0.35s linear;"></div>
          </div>
          <div class="dim" style="font-size:0.69rem;">
            ${coopOn ? `P1: ${s.p1Stamina}% · P2: ${s.p2Stamina}%` : `Total Idle Regened: +${s.totalStaminaRegened}`}
          </div>
        </div>

        <div class="mini-card stack" style="gap:6px;border-color:rgba(192,132,252,0.52);padding:10px;">
          <div class="between">
            <span class="dim" style="font-size:0.7rem;">CAST STAMINA &amp; ACTIONS</span>
            <strong id="at-live-cast-text" style="font-size:0.84rem;color:#e0c3fc;">🎭 ${s.castStamina}% · ⚡ Unlimited</strong>
          </div>
          <div style="height:8px;border-radius:99px;background:rgba(255,255,255,0.1);overflow:hidden;">
            <div id="at-live-refill-bar" style="height:100%;width:${s.castStamina}%;background:linear-gradient(90deg, #a78bfa, #38d399);transition:width 0.35s linear;"></div>
          </div>
          <div class="dim" style="font-size:0.69rem;">
            Cast Fatigue cools -${s.castRecoveryPerSec}/s while idling · Unlimited daily/weekly actions!
          </div>
        </div>
      </div>

      <!-- QUICK CONTROLS STRIP -->
      <div class="row" style="gap:7px;margin-bottom:14px;flex-wrap:wrap;">
        <button class="btn ${s.enabled && !s.paused ? 'btn-ghost' : 'btn-gold'} btn-sm" data-at-toggle-pause>
          ${!s.enabled ? '🌍 Enable 1:1 Real Time (Default)' : s.paused ? '▶ Resume Clock' : '⏸ Pause Clock'}
        </button>
        <button class="btn btn-primary btn-sm" data-at-quick-jam title="Play a quick acoustic warm-up — drains 30 Stamina for +$45 tips so you can watch passive Stamina regeneration kick in!">
          🎤 Quick Lounge Jam (-30 Stamina · +$45 Tips)
        </button>
        <button class="btn btn-ghost btn-sm" data-at-preset="realtime">🌍 Reset to 1:1 Real Time</button>
        <button class="btn btn-gold btn-sm" data-at-rewind-calendar title="Rewind ONLY the calendar back to Year 1, Week 1 while keeping 100% of your cash, roster, bonds, empire & MMR!">
          ⏮️ Rewind Calendar to Yr 1 Wk 1 (Keep All Progress)
        </button>
      </div>

      <!-- 5 DECIDABLE AUTO-TIME PRESETS -->
      <div style="margin-bottom:14px;">
        <strong style="font-size:0.86rem;color:var(--gold-soft);display:block;margin-bottom:7px;">1. Pick Your Auto-Time Pace Preset:</strong>
        <div class="grid-3" style="gap:8px;">
          ${AUTO_TIME_PRESETS.map((p) => {
            const isSel = s.presetId === p.id;
            return `
              <button type="button" class="mini-card stack" data-at-preset="${esc(p.id)}" style="text-align:left;cursor:pointer;gap:4px;padding:10px;border-color:${isSel ? '#38d399' : p.isDefault ? 'rgba(240,184,91,0.58)' : 'var(--border-subtle)'};background:${isSel ? 'rgba(14,50,44,0.88)' : 'rgba(18,9,30,0.82)'};">
                <div class="between" style="gap:4px;flex-wrap:wrap;">
                  <strong style="font-size:0.84rem;">${p.icon} ${esc(p.label)}</strong>
                  <span class="tag ${isSel ? 'tag-emerald' : p.isDefault ? 'tag-gold' : 'tag-violet'}" style="font-size:0.58rem;">
                    ${isSel ? '✓ ACTIVE' : esc(p.badge)}
                  </span>
                </div>
                <div class="dim" style="font-size:0.69rem;line-height:1.35;">${esc(p.desc)}</div>
                <div style="font-size:0.68rem;color:#cfece2;margin-top:2px;">
                  ${p.isRealTime ? `🌍 1:1 Real Clock (24h/day) · 💚 +${p.staminaRegenPerSec}/s · 🎭 -${p.castRecoveryPerSec} fat/s` : p.enabled ? `⏱️ ${p.secondsPerDay}s/day · 💚 +${p.staminaRegenPerSec}/s · 🎭 -${p.castRecoveryPerSec} fat/s` : 'Manual Next Week only'}
                </div>
              </button>`;
          }).join('')}
        </div>
      </div>

      <!-- 2. CUSTOM FINE-TUNING PANEL -->
      <div class="mini-card stack" style="gap:10px;border-color:rgba(167,139,250,0.48);padding:12px;">
        <div class="between" style="gap:6px;flex-wrap:wrap;">
          <strong style="font-size:0.86rem;color:#d8b4fe;">2. Custom Auto-Time Tuning (Decide Your Exact Speed &amp; Regen!)</strong>
          ${s.presetId === 'custom' ? '<span class="tag tag-violet" style="font-size:0.64rem;">🎛️ Custom Active</span>' : ''}
        </div>

        <div class="grid-3" style="gap:10px;">
          <div>
            <label class="muted" style="font-size:0.74rem;display:block;margin-bottom:4px;">Seconds per In-Game Day: <strong id="at-lbl-spd">${s.secondsPerDay}s</strong></label>
            <input type="range" id="at-seconds-per-day" min="15" max="600" step="15" value="${s.secondsPerDay}" style="width:100%;" oninput="document.getElementById('at-lbl-spd').textContent=this.value+'s'" />
          </div>
          <div>
            <label class="muted" style="font-size:0.74rem;display:block;margin-bottom:4px;">Idle Stamina Regen: <strong id="at-lbl-sreg">+${s.staminaRegenPerSec}/s</strong></label>
            <input type="range" id="at-stamina-regen" min="0.5" max="12" step="0.5" value="${s.staminaRegenPerSec}" style="width:100%;" oninput="document.getElementById('at-lbl-sreg').textContent='+'+this.value+'/s'" />
          </div>
          <div>
            <label class="muted" style="font-size:0.74rem;display:block;margin-bottom:4px;">Cast Fatigue Recovery: <strong id="at-lbl-creg">-${s.castRecoveryPerSec}/s</strong></label>
            <input type="range" id="at-cast-recovery" min="0.2" max="6" step="0.2" value="${s.castRecoveryPerSec}" style="width:100%;" oninput="document.getElementById('at-lbl-creg').textContent='-'+this.value+'/s'" />
          </div>
        </div>

        <div class="row" style="gap:14px;flex-wrap:wrap;font-size:0.76rem;">
          <label class="row" style="gap:6px;cursor:pointer;">
            <input type="checkbox" id="at-auto-weeks" ${s.autoAdvanceWeeks ? 'checked' : ''} />
            <span>Auto-Advance Week after Sunday Night</span>
          </label>
          <label class="row" style="gap:6px;cursor:pointer;">
            <input type="checkbox" id="at-pause-modals" ${s.pauseDuringModals ? 'checked' : ''} />
            <span>Auto-Pause during Minigames &amp; Modals</span>
          </label>
          <label class="row" style="gap:6px;cursor:pointer;">
            <input type="checkbox" id="at-away-catchup" ${s.awayCatchUp ? 'checked' : ''} />
            <span>Away / Idle Catch-Up Stamina Regen</span>
          </label>
        </div>

        <div class="row" style="justify-content:flex-end;gap:8px;">
          <button class="btn btn-gold btn-sm" data-at-save-custom>💾 Apply Custom Auto-Time</button>
        </div>
      </div>
    </div>
  `;
}
