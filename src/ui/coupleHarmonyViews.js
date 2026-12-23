// Velvet & Spotlight — 💑 Couple's Compromise & Quality-Time Bridge UI
// Built specifically so partners have a joyful, relaxed time playing together
// EVEN WHEN they disagree, have different moods, or prefer different game styles!

import { COUPLE_DILEMMAS, COUPLE_MOOD_CATALOG } from '../data/coupleCompromise.js';
import { buildDateNightMatch, ensureCoupleHarmony, getPartnerNames } from '../engine/coupleHarmony.js';
import { renderComfortQuickControls, renderCozySanctuaryTab } from './sanctuaryViews.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCoupleHarmonyHubModal(
  state,
  { activeTab = 'bridge', dilemmaIdx = 0, p1Pick = null, p2Pick = null, secretPick = false, resolution = null } = {}
) {
  const h = ensureCoupleHarmony(state);
  const { p1, p2 } = getPartnerNames(state);
  const bond = state.coop?.coupleBond || 82;

  return `
    <div class="modal-card" style="max-width:980px;border-color:rgba(255,126,182,0.62);background:linear-gradient(155deg, rgba(42,14,42,0.98), rgba(14,7,24,0.99));">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-crimson">💑 COUPLE'S QUALITY-TIME &amp; COMPROMISE BRIDGE</span>
            <span class="tag tag-gold">♥ Couple Synergy: <strong>${bond}%</strong></span>
            <span class="tag tag-emerald">🤝 Blends: <strong>${h.goldenBlends}</strong> · 🎟️ Tokens: ${esc(p1)} ${h.tokens.p1} / ${esc(p2)} ${h.tokens.p2}</span>
          </div>
          <h2 style="margin-top:5px;">Play Together Joyfully — Even When You Disagree!</h2>
          <p class="muted" style="font-size:0.8rem;">
            Different opinions or totally different moods tonight? Turn disagreements into creative <strong>Golden Blends</strong>, fair <strong>Turn Tokens</strong>, and zero-argument <strong>Two-Part Date Plans</strong>!
          </p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-ghost btn-xs" data-open-coop-hub>👥 Co-Op Setup</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- 4 Warm Couple Tabs -->
      <div class="row" style="gap:7px;margin-bottom:14px;flex-wrap:wrap;">
        <button class="btn ${activeTab === 'sanctuary' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-couple-tab="sanctuary">🌸 Cozy Sanctuary (Gospel · Nurse · Harana)</button>
        <button class="btn ${activeTab === 'bridge' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-couple-tab="bridge">⚖️ Disagreement Bridge</button>
        <button class="btn ${activeTab === 'matcher' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-couple-tab="matcher">💫 Mood Matcher</button>
        <button class="btn ${activeTab === 'tokens' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-couple-tab="tokens">🎟️ Tokens &amp; Comfort</button>
      </div>

      ${
        activeTab === 'sanctuary'
          ? renderCozySanctuaryTab(state)
          : activeTab === 'bridge'
          ? renderBridgeTab(state, { p1, p2, dilemmaIdx, p1Pick, p2Pick, secretPick, resolution })
          : activeTab === 'matcher'
          ? renderMatcherTab(state, { p1, p2, h })
          : renderTokensComfortTab(state, { p1, p2, h })
      }
    </div>
  `;
}

function renderBridgeTab(state, { p1, p2, dilemmaIdx, p1Pick, p2Pick, secretPick, resolution }) {
  const safeIdx = ((dilemmaIdx % COUPLE_DILEMMAS.length) + COUPLE_DILEMMAS.length) % COUPLE_DILEMMAS.length;
  const d = COUPLE_DILEMMAS[safeIdx];
  const bothPicked = p1Pick !== null && p2Pick !== null;
  const disagreed = bothPicked && p1Pick !== p2Pick;

  return `
    <div class="stack" style="gap:12px;">
      <!-- Scenario Selector & Secret Pick Toggle -->
      <div class="between" style="gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          ${COUPLE_DILEMMAS.map(
            (item, i) => `
            <button class="btn ${i === safeIdx ? 'btn-primary' : 'btn-ghost'} btn-xs" data-couple-dilemma="${i}" title="${esc(item.title)}">
              ${item.icon} #${i + 1}
            </button>`
          ).join('')}
        </div>
        <button class="btn ${secretPick ? 'btn-gold' : 'btn-ghost'} btn-xs" data-couple-toggle-secret>
          ${secretPick ? '🙈 Secret Pick ON (Reveals Once Both Pick!)' : '👀 Open Pick (Click for Secret Mode)'}
        </button>
      </div>

      <!-- Scenario Card -->
      <div class="mini-card" style="border-color:rgba(240,184,91,0.52);background:rgba(48,16,44,0.82);">
        <strong style="font-size:1.05rem;color:var(--gold-soft);">${d.icon} ${esc(d.title)}</strong>
        <p style="font-size:0.88rem;color:#fff0f6;margin-top:5px;line-height:1.45;">${esc(d.prompt)}</p>
      </div>

      ${
        resolution
          ? `<div class="mini-card stack" style="gap:10px;border-color:#38d399;background:rgba(16,42,38,0.88);padding:16px;">
              <div class="between" style="flex-wrap:wrap;gap:6px;">
                <span class="tag tag-gold">${resolution.agreed ? '✨ TWIN MINDS SYNERGY!' : '🤝 LOVING COMPROMISE VICTORY!'}</span>
                <span class="tag tag-emerald">♥ Couple Synergy: ${resolution.coupleBond}% (+${resolution.coupleBondGain})</span>
              </div>
              <h3 style="color:#fff4f9;">${esc(resolution.title)}</h3>
              <p style="font-size:0.9rem;color:#e6fff6;line-height:1.5;">${esc(resolution.desc)}</p>
              <div class="row" style="gap:7px;flex-wrap:wrap;">
                <span class="tag tag-gold">+$${resolution.cash} Studio Cash</span>
                <span class="tag tag-emerald">+${resolution.rep} Rep</span>
                <span class="tag tag-gold">✨ Velvet Grace +${resolution.graceDelta}</span>
                ${resolution.tokenNote ? `<span class="tag tag-crimson">${esc(resolution.tokenNote)}</span>` : ''}
              </div>
              <div class="insight-box" style="margin:4px 0 0;">💡 ${esc(resolution.insight)}</div>
              <div class="row" style="justify-content:flex-end;gap:8px;margin-top:4px;">
                <button class="btn btn-gold btn-sm" data-couple-dilemma="${(safeIdx + 1) % COUPLE_DILEMMAS.length}">Next Couple Scenario ⟶</button>
              </div>
            </div>`
          : `
            <!-- Independent Side-by-Side Picks for P1 & P2 -->
            <div class="grid-2" style="gap:12px;">
              <div class="mini-card stack" style="gap:8px;border-color:rgba(240,184,91,0.55);">
                <div class="between">
                  <strong style="color:var(--gold-soft);">👑 ${esc(p1)}'s Honest Opinion</strong>
                  <span class="tag ${p1Pick !== null ? 'tag-emerald' : ''}" style="font-size:0.66rem;">${p1Pick !== null ? '✓ Picked' : 'Choose 1'}</span>
                </div>
                ${d.options
                  .map((o, oi) => {
                    const isMine = p1Pick === oi;
                    const hideStyle = secretPick && !bothPicked && isMine;
                    return `
                      <button class="choice-btn" data-couple-pick="p1:${oi}" style="${isMine && !hideStyle ? 'border-color:var(--gold);background:rgba(240,184,91,0.18);' : ''}">
                        <span class="choice-style">${o.icon} ${esc(o.short)}</span>
                        <div style="font-size:0.82rem;">${esc(o.label)}</div>
                      </button>`;
                  })
                  .join('')}
              </div>

              <div class="mini-card stack" style="gap:8px;border-color:rgba(255,126,182,0.55);">
                <div class="between">
                  <strong style="color:#ffb3d9;">💎 ${esc(p2)}'s Honest Opinion</strong>
                  <span class="tag ${p2Pick !== null ? 'tag-emerald' : ''}" style="font-size:0.66rem;">${p2Pick !== null ? '✓ Picked' : 'Choose 1'}</span>
                </div>
                ${d.options
                  .map((o, oi) => {
                    const isMine = p2Pick === oi;
                    const hideStyle = secretPick && !bothPicked && isMine;
                    return `
                      <button class="choice-btn" data-couple-pick="p2:${oi}" style="${isMine && !hideStyle ? 'border-color:#ff7eb6;background:rgba(255,126,182,0.18);' : ''}">
                        <span class="choice-style">${o.icon} ${esc(o.short)}</span>
                        <div style="font-size:0.82rem;">${esc(o.label)}</div>
                      </button>`;
                  })
                  .join('')}
              </div>
            </div>

            ${
              bothPicked
                ? disagreed
                  ? `<div class="mini-card stack" style="gap:9px;border-color:var(--gold);background:linear-gradient(135deg, rgba(64,22,52,0.92), rgba(24,10,36,0.95));">
                      <div class="between" style="flex-wrap:wrap;gap:6px;">
                        <strong style="color:var(--gold-soft);font-size:0.95rem;">
                          💫 You Have Different Opinions — Awesome! (${esc(p1)}: ${d.options[p1Pick].icon} ${esc(d.options[p1Pick].short)} vs. ${esc(p2)}: ${d.options[p2Pick].icon} ${esc(d.options[p2Pick].short)})
                        </strong>
                        <span class="tag tag-emerald">Zero Penalty · Pick How to Bridge It!</span>
                      </div>
                      <div class="grid-2" style="gap:8px;">
                        <button class="btn btn-gold btn-sm" data-couple-resolve="blend" style="height:auto;padding:10px 12px;text-align:left;flex-direction:column;align-items:flex-start;">
                          <strong>🤝 Golden Blend (Creative Third Way!)</strong>
                          <span style="font-size:0.7rem;opacity:0.9;font-weight:400;">Combine BOTH ideas (${esc(d.goldenBlend.title)}) · Highest Couple Synergy!</span>
                        </button>
                        <button class="btn btn-primary btn-sm" data-couple-resolve="playful_flip" style="height:auto;padding:10px 12px;text-align:left;flex-direction:column;align-items:flex-start;">
                          <strong>🎲 Playful Golden Dice Tie-Breaker!</strong>
                          <span style="font-size:0.7rem;opacity:0.9;font-weight:400;">50/50 fun flip — whoever doesn't win earns +1 🎟️ Golden Turn Token!</span>
                        </button>
                        <button class="btn btn-ghost btn-sm" data-couple-resolve="yield_p1" style="height:auto;padding:9px 12px;text-align:left;flex-direction:column;align-items:flex-start;">
                          <strong>💛 ${esc(p1)} Backs ${esc(p2)}'s Pick Tonight</strong>
                          <span style="font-size:0.7rem;opacity:0.85;font-weight:400;">${esc(p1)} earns +1 🎟️ Golden Turn Token &amp; +10 Couple Synergy!</span>
                        </button>
                        <button class="btn btn-ghost btn-sm" data-couple-resolve="yield_p2" style="height:auto;padding:9px 12px;text-align:left;flex-direction:column;align-items:flex-start;">
                          <strong>💛 ${esc(p2)} Backs ${esc(p1)}'s Pick Tonight</strong>
                          <span style="font-size:0.7rem;opacity:0.85;font-weight:400;">${esc(p2)} earns +1 🎟️ Golden Turn Token &amp; +10 Couple Synergy!</span>
                        </button>
                      </div>
                    </div>`
                  : `<div class="mini-card between" style="border-color:#38d399;background:rgba(16,46,38,0.88);gap:10px;flex-wrap:wrap;">
                      <div>
                        <strong style="color:#9cf5d2;">✨ Twin Minds! You BOTH picked ${d.options[p1Pick].icon} "${esc(d.options[p1Pick].label)}"!</strong>
                      </div>
                      <button class="btn btn-gold btn-sm" data-couple-resolve="same">✨ Celebrate &amp; Claim Synergy!</button>
                    </div>`
                : `<div class="dim" style="text-align:center;font-size:0.78rem;">
                    Both ${esc(p1)} &amp; ${esc(p2)} pick their honest preference above — agreeing AND disagreeing both unlock great outcomes!
                  </div>`
            }`
      }
    </div>
  `;
}

function renderMatcherTab(state, { p1, p2, h }) {
  const m1 = new Set(h.moods.p1 || []);
  const m2 = new Set(h.moods.p2 || []);
  const plan = buildDateNightMatch(state);

  return `
    <div class="stack" style="gap:12px;">
      <div class="grid-2" style="gap:12px;">
        <div class="mini-card stack" style="gap:7px;border-color:rgba(240,184,91,0.5);">
          <strong style="color:var(--gold-soft);font-size:0.84rem;">👑 What is ${esc(p1)} in the mood for? (Pick 1–3)</strong>
          <div class="stack" style="gap:5px;">
            ${COUPLE_MOOD_CATALOG.map(
              (m) => `
              <button class="btn ${m1.has(m.id) ? 'btn-gold' : 'btn-ghost'} btn-xs" data-couple-mood="p1:${esc(m.id)}" style="justify-content:flex-start;text-align:left;padding:7px 9px;">
                <span>${m.icon} <strong>${esc(m.label)}</strong></span>
              </button>`
            ).join('')}
          </div>
        </div>

        <div class="mini-card stack" style="gap:7px;border-color:rgba(255,126,182,0.5);">
          <strong style="color:#ffb3d9;font-size:0.84rem;">💎 What is ${esc(p2)} in the mood for? (Pick 1–3)</strong>
          <div class="stack" style="gap:5px;">
            ${COUPLE_MOOD_CATALOG.map(
              (m) => `
              <button class="btn ${m2.has(m.id) ? 'btn-primary' : 'btn-ghost'} btn-xs" data-couple-mood="p2:${esc(m.id)}" style="justify-content:flex-start;text-align:left;padding:7px 9px;">
                <span>${m.icon} <strong>${esc(m.label)}</strong></span>
              </button>`
            ).join('')}
          </div>
        </div>
      </div>

      <!-- Smart Zero-Argument Recommendation Card -->
      <div class="mini-card stack" style="gap:9px;border-color:${plan.mode === 'overlap' ? '#38d399' : 'var(--gold)'};background:rgba(44,16,44,0.88);padding:14px;">
        <strong style="font-size:0.98rem;color:var(--gold-soft);">${esc(plan.headline)}</strong>
        <p style="font-size:0.84rem;color:#fff0f6;margin:0;line-height:1.45;">${esc(plan.desc)}</p>

        ${
          plan.mode === 'overlap'
            ? `<div class="row" style="gap:8px;flex-wrap:wrap;">
                ${plan.shared
                  .map((s) => `<button class="btn btn-gold btn-sm" ${s.launchAttr}>${esc(s.launchLabel)} ⟶</button>`)
                  .join('')}
              </div>`
            : `<div class="grid-3" style="gap:8px;margin-top:4px;">
                <div class="mini-card stack" style="gap:6px;border-color:var(--gold);">
                  <span class="tag tag-gold" style="font-size:0.64rem;">PART 1 · ${esc(plan.part1.owner)}'S FAVORITE</span>
                  <strong style="font-size:0.82rem;">${plan.part1.mood.icon} ${esc(plan.part1.mood.label)}</strong>
                  <button class="btn btn-gold btn-xs" ${plan.part1.mood.launchAttr}>▶ Start Part 1</button>
                </div>
                <div class="mini-card stack" style="gap:6px;border-color:#ff7eb6;">
                  <span class="tag tag-crimson" style="font-size:0.64rem;">PART 2 · ${esc(plan.part2.owner)}'S FAVORITE</span>
                  <strong style="font-size:0.82rem;">${plan.part2.mood.icon} ${esc(plan.part2.mood.label)}</strong>
                  <button class="btn btn-primary btn-xs" ${plan.part2.mood.launchAttr}>▶ Start Part 2</button>
                </div>
                <div class="mini-card stack" style="gap:6px;border-color:#38d399;">
                  <span class="tag tag-emerald" style="font-size:0.64rem;">WILDCARD · PLAY SIDE-BY-SIDE</span>
                  <strong style="font-size:0.82rem;">${plan.wildCard.icon} ${esc(plan.wildCard.label)}</strong>
                  <button class="btn btn-ghost btn-xs" ${plan.wildCard.launchAttr}>▶ Play Together</button>
                </div>
              </div>`
        }
      </div>
    </div>
  `;
}

function renderTokensComfortTab(state, { p1, p2, h }) {
  return `
    <div class="stack" style="gap:12px;">
      <!-- Golden Turn Token Vault -->
      <div class="grid-2" style="gap:12px;">
        <div class="mini-card stack" style="gap:8px;border-color:rgba(240,184,91,0.55);">
          <div class="between">
            <strong style="color:var(--gold-soft);">👑 ${esc(p1)}'s Golden Turn Tokens</strong>
            <span class="tag tag-gold" style="font-size:0.9rem;">🎟️ ${h.tokens.p1}</span>
          </div>
          <p class="dim" style="font-size:0.75rem;margin:0;">
            Disagree on the next show, kink, or activity? Spend 1 Token to claim your pick fairly (your partner automatically gets +1 Token!), OR yield lovingly to earn +1 Token &amp; +6 Synergy!
          </p>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button class="btn btn-gold btn-xs" data-couple-token="p1:yield">💛 Yield to ${esc(p2)} (+1 Token)</button>
            <button class="btn btn-ghost btn-xs" data-couple-token="p1:claim" ${h.tokens.p1 <= 0 ? 'disabled' : ''}>👑 Spend 1 Token (My Pick!)</button>
          </div>
        </div>

        <div class="mini-card stack" style="gap:8px;border-color:rgba(255,126,182,0.55);">
          <div class="between">
            <strong style="color:#ffb3d9;">💎 ${esc(p2)}'s Golden Turn Tokens</strong>
            <span class="tag tag-crimson" style="font-size:0.9rem;">🎟️ ${h.tokens.p2}</span>
          </div>
          <p class="dim" style="font-size:0.75rem;margin:0;">
            Zero resentment, 100% fair turn-taking! Every loving compromise builds your Couple Synergy meter and keeps turns completely balanced.
          </p>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-xs" data-couple-token="p2:yield">💛 Yield to ${esc(p1)} (+1 Token)</button>
            <button class="btn btn-ghost btn-xs" data-couple-token="p2:claim" ${h.tokens.p2 <= 0 ? 'disabled' : ''}>💎 Spend 1 Token (My Pick!)</button>
          </div>
        </div>
      </div>

      <!-- Individual Partner Comfort Settings (Live vs Auto-Sim per Partner!) -->
      <div class="mini-card stack" style="gap:9px;border-color:rgba(56,211,153,0.48);">
        <strong style="color:#9cf5d2;font-size:0.88rem;">🌿 Separate Comfort Modes — Enjoy Opposite Playstyles Side-by-Side!</strong>
        <p class="dim" style="font-size:0.76rem;margin:0;">
          Want to play minigames live while your wife relaxes with Auto-Sim (or vice versa)? Toggle each partner's comfort mode independently — plus remember you ALREADY have separate Dating Preferences, separate Cast Bonds, and separate Weekly Action Slots!
        </p>
        <div class="grid-2" style="gap:10px;">
          <div class="mini-card between" style="padding:9px 11px;">
            <div>
              <strong style="font-size:0.8rem;">👑 ${esc(p1)} Minigame Style</strong>
              <div class="dim" style="font-size:0.7rem;">${h.comfort.p1AutoSim ? '⚡ Relaxed Auto-Sim on P1 turns' : '🎮 Play Minigames Live on P1 turns'}</div>
            </div>
            <button class="btn ${h.comfort.p1AutoSim ? 'btn-gold' : 'btn-ghost'} btn-xs" data-couple-autosim="p1">
              ${h.comfort.p1AutoSim ? '⚡ Auto-Sim' : '🎮 Live Play'}
            </button>
          </div>

          <div class="mini-card between" style="padding:9px 11px;">
            <div>
              <strong style="font-size:0.8rem;">💎 ${esc(p2)} Minigame Style</strong>
              <div class="dim" style="font-size:0.7rem;">${h.comfort.p2AutoSim ? '⚡ Relaxed Auto-Sim on P2 turns' : '🎮 Play Minigames Live on P2 turns'}</div>
            </div>
            <button class="btn ${h.comfort.p2AutoSim ? 'btn-gold' : 'btn-ghost'} btn-xs" data-couple-autosim="p2">
              ${h.comfort.p2AutoSim ? '⚡ Auto-Sim' : '🎮 Live Play'}
            </button>
          </div>
        </div>
      </div>

      ${renderComfortQuickControls()}
    </div>
  `;
}
