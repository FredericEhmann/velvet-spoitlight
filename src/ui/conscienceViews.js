// Velvet & Spotlight — ⚖️ Legal vs. Illegal Operations & Conscience / Future Consequences UI

import { CHARACTERS } from '../data/characters.js';
import { CONSCIENCE_OPERATIONS, FUTURE_RIPPLE_TEMPLATES } from '../data/conscienceOps.js';
import { getConscienceProfile, getDueFutureRipples } from '../engine/conscienceEngine.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderConscienceHubModal(state, selectedCrew = []) {
  const prof = getConscienceProfile(state);
  const dueRipples = getDueFutureRipples(state);
  const crewSet = new Set(selectedCrew);
  const legalOps = CONSCIENCE_OPERATIONS.filter((o) => o.legality === 'legal');
  const illegalOps = CONSCIENCE_OPERATIONS.filter((o) => o.legality === 'illegal');

  // Map Conscience (-100..+100) to 0..100% bar position
  const consciencePct = Math.round(((prof.conscience + 100) / 200) * 100);

  return `
    <div class="modal-card" style="max-width:1020px;border-color:rgba(240,184,91,0.6);background:linear-gradient(158deg, rgba(22,12,30,0.98), rgba(10,6,18,0.99));">
      <div class="between" style="margin-bottom:14px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag ${prof.alignment.cls}">⚖️ CONSCIENCE, LEGALITY &amp; FUTURE CONSEQUENCES</span>
          <h2 style="margin-top:4px;">Legal Integrity vs. Shadow Underworld Ops</h2>
          <p class="muted" style="font-size:0.8rem;">
            Assign <strong>1 to 8 cast stars</strong> to clean, good-for-conscience initiatives OR lucrative illegal shadow ops — every decision plants real <strong>Future Ripples</strong> that reshape upcoming weeks!
          </p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-ghost btn-xs" data-open-spire-hub>🃏 Velvet Spire</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${
        dueRipples.length > 0
          ? `<div class="mini-card between" style="margin-bottom:12px;border-color:#ff5c8a;background:rgba(70,14,34,0.88);gap:8px;flex-wrap:wrap;">
              <div>
                <strong style="color:#ffd996;">⚡ ${dueRipples.length} Future Consequence${dueRipples.length === 1 ? '' : 's'} Ready Right Now!</strong>
                <div class="dim" style="font-size:0.76rem;">Your past actions have caught up with Week ${state.week}: ${esc(dueRipples[0].title)}</div>
              </div>
              <button class="btn btn-gold btn-sm" data-open-due-ripple>⚡ Resolve Now!</button>
            </div>`
          : ''
      }

      <!-- Conscience, Legal Heat, Civic & Underworld Gauges -->
      <div class="grid-2" style="gap:10px;margin-bottom:12px;">
        <div class="mini-card stack" style="gap:6px;border-color:${prof.conscience >= 0 ? 'rgba(56,211,153,0.5)' : 'rgba(224,66,101,0.55)'};">
          <div class="between">
            <strong style="font-size:0.86rem;">${prof.alignment.icon} Conscience: ${prof.conscience >= 0 ? '+' : ''}${prof.conscience}</strong>
            <span class="tag ${prof.alignment.cls}" style="font-size:0.68rem;">${esc(prof.alignment.label)}</span>
          </div>
          <div class="bar-track" style="height:8px;background:linear-gradient(90deg, rgba(224,36,84,0.35), rgba(240,184,91,0.22), rgba(56,211,153,0.35));">
            <div class="bar-fill ${prof.conscience >= 0 ? 'emerald' : ''}" style="width:${consciencePct}%;"></div>
          </div>
          <div class="dim" style="font-size:0.72rem;">${esc(prof.alignment.desc)}</div>
        </div>

        <div class="mini-card stack" style="gap:6px;border-color:${prof.heat >= 40 ? 'rgba(224,66,101,0.65)' : 'var(--border-subtle)'};">
          <div class="between">
            <strong style="font-size:0.86rem;">🚨 Legal Heat: ${prof.heat} / 100</strong>
            <span class="tag ${prof.heatRisk.cls}" style="font-size:0.68rem;">${prof.heatRisk.label}</span>
          </div>
          <div class="bar-track" style="height:8px;">
            <div class="bar-fill" style="width:${prof.heat}%;background:linear-gradient(90deg,#f0b85b,#e02454);"></div>
          </div>
          <div class="between dim" style="font-size:0.72rem;">
            <span>🏛️ Civic Trust: <strong>${prof.civicRep}</strong></span>
            <span>🕶️ Underworld Clout: <strong>${prof.underworldRep}</strong></span>
            <span>Ops Left This Week: <strong>${Math.max(0, 2 - (prof.opsDoneThisWeek || 0))} / 2</strong></span>
          </div>
        </div>
      </div>

      <!-- 1 to 8 Cast Crew Picker for Operations -->
      <div class="mini-card stack" style="gap:7px;margin-bottom:12px;border-color:rgba(240,184,91,0.42);">
        <div class="between" style="flex-wrap:wrap;gap:6px;">
          <strong style="font-size:0.82rem;color:var(--gold-soft);">👥 Assign Crew (${selectedCrew.length} / 8 Selected — Bigger Crew = Larger Impact &amp; Payout!)</strong>
          <div class="row" style="gap:5px;">
            <button class="btn btn-ghost btn-xs" data-conscience-crew-preset="2">2 Stars</button>
            <button class="btn btn-ghost btn-xs" data-conscience-crew-preset="4">4 Stars</button>
            <button class="btn btn-gold btn-xs" data-conscience-crew-preset="8">🔥 All 8 Stars!</button>
          </div>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;max-height:92px;overflow-y:auto;">
          ${CHARACTERS.slice(0, 16)
            .map((c) => {
              const sel = crewSet.has(c.id);
              return `<button class="btn ${sel ? 'btn-gold' : 'btn-ghost'} btn-xs" data-conscience-toggle-crew="${esc(c.id)}" style="padding:4px 8px;font-size:0.72rem;">${sel ? '✓ ' : '+ '}${esc(c.name.split(' ')[0])}</button>`;
            })
            .join('')}
        </div>
      </div>

      <!-- Split Board: Legal Clean Ops vs. Illegal Shadow Ops -->
      <div class="grid-2" style="gap:12px;margin-bottom:12px;">
        <div class="stack" style="gap:8px;">
          <strong style="color:#9cf5d2;font-size:0.9rem;">🌿 Legal &amp; Good-for-Conscience Activities</strong>
          ${legalOps
            .map((op) => {
              const effCrew = Math.min(op.maxCrew, Math.max(1, selectedCrew.length));
              const estNet = Math.round(op.baseCash * (1 + (effCrew - 1) * 0.24)) - op.upfrontCost;
              return `
                <div class="mini-card stack" style="gap:6px;border-color:rgba(56,211,153,0.45);background:rgba(12,34,30,0.72);">
                  <div class="between" style="gap:6px;">
                    <strong style="font-size:0.86rem;">${op.icon} ${esc(op.name)}</strong>
                    <span class="tag tag-emerald" style="font-size:0.64rem;">Up to ${op.maxCrew} Crew</span>
                  </div>
                  <p style="font-size:0.74rem;color:#d6eee5;margin:0;line-height:1.38;">${esc(op.desc)}</p>
                  <div class="row" style="gap:5px;flex-wrap:wrap;">
                    <span class="tag tag-emerald" style="font-size:0.64rem;">🕊️ +${op.conscienceDelta} Conscience</span>
                    <span class="tag tag-emerald" style="font-size:0.64rem;">❄️ ${op.heatDelta} Heat</span>
                    <span class="tag tag-gold" style="font-size:0.64rem;">Est. ${estNet >= 0 ? `+$${estNet}` : `-$${Math.abs(estNet)}`}</span>
                    <span class="tag" style="font-size:0.63rem;">⏳ Future Blessing (Wk +${op.futureDelayWeeks})</span>
                  </div>
                  <button class="btn btn-gold btn-xs" data-run-conscience-op="${esc(op.id)}" ${prof.opsDoneThisWeek >= 2 ? 'disabled' : ''}>
                    ▶ Run Legal Op (${effCrew} Crew)
                  </button>
                </div>`;
            })
            .join('')}
        </div>

        <div class="stack" style="gap:8px;">
          <strong style="color:#ff9ec4;font-size:0.9rem;">🕶️ Illegal &amp; Bad-for-Conscience Ops (High Cash · Future Fallout!)</strong>
          ${illegalOps
            .map((op) => {
              const effCrew = Math.min(op.maxCrew, Math.max(1, selectedCrew.length));
              const estNet = Math.round(op.baseCash * (1 + (effCrew - 1) * 0.24)) - op.upfrontCost;
              return `
                <div class="mini-card stack" style="gap:6px;border-color:rgba(224,66,101,0.52);background:rgba(40,10,24,0.78);">
                  <div class="between" style="gap:6px;">
                    <strong style="font-size:0.86rem;">${op.icon} ${esc(op.name)}</strong>
                    <span class="tag tag-crimson" style="font-size:0.64rem;">Up to ${op.maxCrew} Crew</span>
                  </div>
                  <p style="font-size:0.74rem;color:#f4d6e4;margin:0;line-height:1.38;">${esc(op.desc)}</p>
                  <div class="row" style="gap:5px;flex-wrap:wrap;">
                    <span class="tag tag-gold" style="font-size:0.64rem;">💰 Est. +$${estNet}</span>
                    <span class="tag tag-crimson" style="font-size:0.64rem;">🖤 ${op.conscienceDelta} Conscience</span>
                    <span class="tag tag-crimson" style="font-size:0.64rem;">🚨 +${op.heatDelta} Heat</span>
                    <span class="tag" style="font-size:0.63rem;">⚠️ Future Fallout (Wk +${op.futureDelayWeeks})</span>
                  </div>
                  <button class="btn btn-primary btn-xs" data-run-conscience-op="${esc(op.id)}" ${prof.opsDoneThisWeek >= 2 ? 'disabled' : ''}>
                    🕶️ Execute Shady Op (${effCrew} Crew)
                  </button>
                </div>`;
            })
            .join('')}
        </div>
      </div>

      <!-- Redemption Cleanup & Pending Future Ripples Timeline -->
      <div class="grid-2" style="gap:10px;">
        <div class="mini-card stack" style="gap:7px;">
          <strong style="font-size:0.82rem;color:var(--gold-soft);">🕊️ Redemption &amp; Legal Heat Cleanup</strong>
          <div class="row" style="gap:7px;flex-wrap:wrap;">
            <button class="btn btn-ghost btn-xs" data-conscience-redeem="restitution">⚖️ Public Restitution (-$900 → -26 Heat, +16 Conscience)</button>
            <button class="btn btn-ghost btn-xs" data-conscience-redeem="amends">🕊️ Quiet Amends (-$300 → -12 Heat, +10 Conscience)</button>
          </div>
        </div>
        <div class="mini-card stack" style="gap:5px;">
          <strong style="font-size:0.82rem;color:var(--gold-soft);">⏳ Pending Future Ripples (${prof.delayedConsequences.length})</strong>
          ${
            prof.delayedConsequences.length === 0
              ? `<div class="dim" style="font-size:0.74rem;">No delayed future consequences pending right now.</div>`
              : prof.delayedConsequences
                  .slice(0, 4)
                  .map(
                    (r) => `<div class="between" style="font-size:0.74rem;">
                      <span>${r.icon} ${esc(r.sourceLabel)}</span>
                      <span class="tag ${r.polarity === 'good' ? 'tag-emerald' : 'tag-crimson'}" style="font-size:0.62rem;">Due Wk ${r.dueWeek}</span>
                    </div>`
                  )
                  .join('')
          }
        </div>
      </div>
    </div>
  `;
}

export function renderFutureRippleModal(state, rippleEntry) {
  const tpl = FUTURE_RIPPLE_TEMPLATES[rippleEntry?.rippleId];
  if (!tpl) return '';
  const isGood = tpl.polarity === 'good';

  return `
    <div class="modal-card" style="max-width:720px;border-color:${isGood ? '#38d399' : '#e04265'};background:linear-gradient(155deg, ${isGood ? 'rgba(14,42,36,0.98)' : 'rgba(54,12,26,0.98)'}, rgba(12,6,20,0.99));">
      <div class="between" style="margin-bottom:10px;">
        <span class="tag ${isGood ? 'tag-emerald' : 'tag-crimson'}">
          ${isGood ? '✨ FUTURE CONSEQUENCE · CLEAN KARMA PAYOFF' : '🚨 FUTURE CONSEQUENCE · PAST CHOICES CATCH UP'}
        </span>
        <span class="dim" style="font-size:0.74rem;">Triggered by: ${esc(rippleEntry.sourceLabel)}</span>
      </div>
      <h2 style="margin-bottom:8px;">${tpl.icon} ${esc(tpl.title)}</h2>
      <p style="font-size:0.92rem;color:#fff2f8;line-height:1.5;margin-bottom:14px;">${esc(tpl.desc)}</p>

      <div class="stack" style="gap:9px;">
        ${tpl.choices
          .map(
            (ch, idx) => `
            <button class="choice-btn" data-resolve-ripple="${esc(rippleEntry.uid)}:${idx}">
              <span class="choice-style">Decision ${idx + 1}</span>
              <div style="font-size:0.88rem;font-weight:600;">${esc(ch.label)}</div>
            </button>`
          )
          .join('')}
      </div>
    </div>
  `;
}
