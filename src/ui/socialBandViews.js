// Velvet & Spotlight — Personal Story Chapters, Threesome/Triad Dates, Group Meetings & Band Coaching UI

import { CHARACTERS } from '../data/characters.js';
import {
  BAND_COACHING_DRILLS,
  BAND_ROSTER,
  GROUP_MEETING_SCENARIOS,
  THREESOME_SCENARIOS,
  buildPersonalStoryChapter,
  getUniversalRoleFit
} from '../data/socialAndBands.js';
import {
  getActiveActionsLeft,
  getActivePlayerObj,
  getCharBond
} from '../engine/state.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDialogueHtml(str) {
  return esc(str)
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/&quot;([^&]*?)&quot;/g, '<span class="spoken-quote">&ldquo;$1&rdquo;</span>');
}

function statBar(label, val, cls = '') {
  const p = Math.max(0, Math.min(100, Math.round(val)));
  return `
    <div class="stat-bar">
      <div class="stat-bar-head"><span>${esc(label)}</span><strong>${p}</strong></div>
      <div class="stat-bar-track"><div class="stat-bar-fill ${cls}" style="width:${p}%"></div></div>
    </div>
  `;
}

// =========================================================================
// 1. ONGOING PERSONAL STORY CHAPTER MODAL (FOR ANY CHARACTER!)
// =========================================================================
export function renderPersonalStoryModal(state, charId, resolution = null, voiceState = {}) {
  const c = CHARACTERS.find((x) => x.id === charId);
  const rosterObj = state.roster[charId];
  const bond = getCharBond(state, charId);
  const actor = getActivePlayerObj(state);
  const chapter = resolution ? resolution.chapter : buildPersonalStoryChapter(c, bond, rosterObj, actor.name);
  const spokenText = resolution ? resolution.choice.reply : chapter.prompt;
  const isSpeaking = voiceState.speakingCharId === c.id;
  const modeLabel = voiceState.mode === 'quotes' ? '💬 Dialect Lines Only' : '🎬 Full Scene (Narrator + Dialect)';

  return `
    <div class="modal-card" style="max-width:920px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="vn-stage" style="background-image:url('assets/images/bg_rooftop.jpg');">
        <div class="vn-portrait-col ${isSpeaking ? 'is-speaking' : ''}" id="vn-portrait-col" data-char-id="${c.id}">
          <img src="${c.portrait}" alt="${esc(c.name)}" />
        </div>
        <div class="vn-dialogue-col">
          <div class="between">
            <div>
              <span class="tag tag-gold">📖 Personal Story · Chapter ${chapter.chapterNumber} · ${esc(actor.name)}</span>
              <h2 style="margin-top:6px;">${esc(chapter.title)}</h2>
              <div class="dim" style="font-size:0.78rem;">${esc(chapter.location)}</div>
            </div>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>

          <div class="voice-bar">
            <div class="voice-status ${isSpeaking ? 'speaking' : ''}" id="vn-voice-status" data-char-name="${esc(c.name.split(' ')[0])}">
              <span class="voice-wave"><span></span><span></span><span></span><span></span></span>
              <span id="vn-voice-label">${isSpeaking ? `${esc(c.name.split(' ')[0])} is speaking…` : `${esc(c.name.split(' ')[0])}'s voice ready`}</span>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-ghost btn-xs" data-replay-voice="${c.id}" data-voice-text="${esc(spokenText)}">🔊 Replay</button>
              <button class="btn btn-ghost btn-xs" data-stop-voice>⏹ Stop</button>
              <button class="btn btn-ghost btn-xs" data-toggle-voice-mode data-replay-char="${c.id}" data-voice-text="${esc(spokenText)}">${modeLabel}</button>
            </div>
          </div>

          ${
            !resolution
              ? `
                <div class="vn-quote">${formatDialogueHtml(chapter.prompt)}</div>
                <div class="stack" style="gap:9px;">
                  ${chapter.choices
                    .map(
                      (ch, i) => `
                      <button class="choice-btn" data-story-choice="${c.id}:${i}">
                        <span class="choice-style">${esc(ch.style)}</span>
                        <div>${esc(ch.label)}</div>
                      </button>`
                    )
                    .join('')}
                </div>
              `
              : `
                <div class="vn-quote">
                  <strong style="color:var(--gold-soft);display:block;margin-bottom:6px;">${esc(c.name)} responds:</strong>
                  ${formatDialogueHtml(resolution.choice.reply)}
                </div>
                <div class="row" style="gap:7px;flex-wrap:wrap;">
                  <span class="tag tag-gold">📖 Chapter ${bond.storyChapter} Complete!</span>
                  <span class="tag tag-crimson">Chemistry ${bond.chemistry}</span>
                  <span class="tag tag-emerald">Trust ${bond.trust}</span>
                  ${resolution.statNotes.map((s) => `<span class="tag tag-violet">✦ ${esc(s)}</span>`).join('')}
                </div>
                <div class="row" style="justify-content:flex-end;margin-top:8px;">
                  <button class="btn btn-gold" data-start-story="${c.id}">📖 Continue to Chapter ${bond.storyChapter + 1} ⟶</button>
                  <button class="btn btn-ghost" data-open-char="${c.id}">View Dossier</button>
                  <button class="btn btn-primary" data-close-modal>Done</button>
                </div>
              `
          }
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 2. THREESOME / TRIAD DATE SETUP & INTERACTIVE SCENE MODAL
// =========================================================================
export function renderThreesomeSetupModal(state) {
  const coopOn = Boolean(state.coop?.enabled);
  const actor = getActivePlayerObj(state);
  const p1Name = state.playerName || 'Player 1';
  const p2Name = state.coop?.players?.p2?.name || 'Partner';

  const opt = (selIdx) =>
    CHARACTERS.map((c, idx) => {
      const b = getCharBond(state, c.id);
      return `<option value="${c.id}" ${idx === selIdx ? 'selected' : ''}>${esc(c.name)} (${c.flag || '🌍'} · Chem ${b.chemistry} · Trust ${b.trust}${b.inCourt ? ' 👑' : ''})</option>`;
    }).join('');

  return `
    <div class="modal-card" style="max-width:680px;">
      <div class="between" style="margin-bottom:12px;">
        <div>
          <span class="tag tag-crimson">💋 Consensual Velvet Triad / Threesome Date</span>
          <h2 style="margin-top:6px;">Plan a Sizzling Triad Evening</h2>
          <p class="muted" style="font-size:0.84rem;">
            ${
              coopOn
                ? `Invite any star to join <strong>👑 ${esc(p1Name)} &amp; 💎 ${esc(p2Name)}</strong> together — OR let <strong>${esc(actor.name)}</strong> host a private triad with any 2 cast members!`
                : `Invite any 2 cast members to an unforgettable, consent-first Velvet Penthouse or Rooftop Spa triad date!`
            }
          </p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <div class="stack" style="gap:12px;">
        ${
          coopOn
            ? `
              <div>
                <label class="muted" style="font-size:0.8rem;">Triad Pairing Mode</label>
                <select class="input-field" id="triad-mode">
                  <option value="coop_triad">💑 Co-Op Couple Triad: 👑 ${esc(p1Name)} + 💎 ${esc(p2Name)} + 1 Cast Star!</option>
                  <option value="solo_triad">💋 Solo/Personal Triad: ${esc(actor.name)} + 2 Cast Stars!</option>
                </select>
              </div>
            `
            : `<input type="hidden" id="triad-mode" value="solo_triad" />`
        }

        <div>
          <label class="muted" style="font-size:0.8rem;">Guest Star #1</label>
          <select class="input-field" id="triad-guest-a">${opt(0)}</select>
        </div>

        <div id="triad-guest-b-wrap" style="${coopOn ? 'display:none;' : ''}">
          <label class="muted" style="font-size:0.8rem;">Guest Star #2 (for Personal Triad)</label>
          <select class="input-field" id="triad-guest-b">${opt(2)}</select>
        </div>

        <div>
          <label class="muted" style="font-size:0.8rem;">Evening Setting</label>
          <select class="input-field" id="triad-scenario">
            ${THREESOME_SCENARIOS.map((s, idx) => `<option value="${idx}">${esc(s.title)} (${esc(s.location)})</option>`).join('')}
          </select>
        </div>

        <div class="row" style="justify-content:flex-end;margin-top:6px;">
          <button class="btn btn-ghost" data-close-modal>Cancel</button>
          <button class="btn btn-primary" data-launch-threesome>💋 Start Triad Evening!</button>
        </div>
      </div>
    </div>
  `;
}

export function renderThreesomeSceneModal(state, ctx, resolution = null, voiceState = {}) {
  const scenario = THREESOME_SCENARIOS[(ctx.scenarioIdx || 0) % THREESOME_SCENARIOS.length];
  const coopTriad = ctx.mode === 'coop_triad' && Boolean(state.coop?.enabled);
  const defA = CHARACTERS.find((c) => c.id === ctx.guestAId) || CHARACTERS[0];
  const defB = !coopTriad ? CHARACTERS.find((c) => c.id === ctx.guestBId) || CHARACTERS[1] : null;
  const partnerLabel = coopTriad ? `${state.playerName} & ${state.coop.players.p2.name}` : getActivePlayerObj(state).name;
  const secondLabel = coopTriad ? state.coop.players.p2.name : defB.name;
  const promptText = scenario.buildPrompt(defA.name, partnerLabel, secondLabel);
  const spokenText = resolution ? resolution.replyText : promptText;
  const isSpeaking = voiceState.speakingCharId === defA.id;

  return `
    <div class="modal-card" style="max-width:940px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="vn-stage" style="background-image:url('assets/images/bg_rooftop.jpg');">
        <div class="vn-portrait-col ${isSpeaking ? 'is-speaking' : ''}" id="vn-portrait-col" data-char-id="${defA.id}" style="gap:8px;padding:12px;">
          <img src="${defA.portrait}" alt="${esc(defA.name)}" style="max-height:${defB ? '210px' : '380px'};border-radius:12px;" />
          ${defB ? `<img src="${defB.portrait}" alt="${esc(defB.name)}" style="max-height:210px;border-radius:12px;border:1px solid var(--gold);" />` : `<div class="tag tag-gold">💑 Shared with ${esc(state.playerName)} &amp; ${esc(state.coop.players.p2.name)}</div>`}
        </div>
        <div class="vn-dialogue-col">
          <div class="between">
            <div>
              <span class="tag tag-crimson">💋 ${coopTriad ? 'Co-Op Couple Triad Evening' : 'Velvet Triad Evening'} · ${esc(scenario.location)}</span>
              <h2 style="margin-top:6px;">${esc(scenario.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>

          <div class="voice-bar">
            <div class="voice-status ${isSpeaking ? 'speaking' : ''}" id="vn-voice-status" data-char-name="${esc(defA.name.split(' ')[0])}">
              <span class="voice-wave"><span></span><span></span><span></span><span></span></span>
              <span id="vn-voice-label">${isSpeaking ? `${esc(defA.name.split(' ')[0])} is speaking…` : `${esc(defA.name.split(' ')[0])}'s voice ready`}</span>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-ghost btn-xs" data-replay-voice="${defA.id}" data-voice-text="${esc(spokenText)}">🔊 Replay</button>
              <button class="btn btn-ghost btn-xs" data-stop-voice>⏹ Stop</button>
            </div>
          </div>

          ${
            !resolution
              ? `
                <div class="vn-quote">${formatDialogueHtml(promptText)}</div>
                <div class="stack" style="gap:9px;">
                  ${scenario.choices
                    .map(
                      (ch, i) => `
                      <button class="choice-btn" data-threesome-choice="${i}">
                        <span class="choice-style">${esc(ch.style)}</span>
                        <div>${esc(ch.label)}</div>
                      </button>`
                    )
                    .join('')}
                </div>
              `
              : `
                <div class="vn-quote">${formatDialogueHtml(resolution.replyText)}</div>
                <div class="row" style="gap:8px;flex-wrap:wrap;">
                  <span class="tag tag-crimson">♥ Chemistry +${resolution.choice.effects.chemistry}</span>
                  <span class="tag tag-emerald">Trust +${resolution.choice.effects.trust}</span>
                  ${coopTriad ? `<span class="tag tag-gold">💑 Couple Synergy ${state.coop.coupleBond}%</span>` : ''}
                  <span class="tag tag-violet">✦ Intimate Dynamics Unlocked!</span>
                </div>
                <div class="row" style="justify-content:flex-end;margin-top:8px;">
                  <button class="btn btn-gold" data-close-modal>Return Glowing ✦</button>
                </div>
              `
          }
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 3. STUDIO CAST GROUP MEETING MODAL
// =========================================================================
export function renderGroupMeetingModal(state, resolution = null) {
  const scenario = GROUP_MEETING_SCENARIOS[0];
  const signedFirst = [...CHARACTERS].sort((a, b) => Number(state.roster[b.id]?.signed) - Number(state.roster[a.id]?.signed));

  if (resolution) {
    return `
      <div class="modal-card" style="max-width:720px;">
        <div class="between" style="margin-bottom:12px;">
          <div>
            <span class="tag tag-gold">🥂 Group Meeting Complete</span>
            <h2 style="margin-top:6px;">${esc(resolution.scenario.title)}</h2>
          </div>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
        <div class="vn-quote" style="margin-bottom:14px;">${formatDialogueHtml(resolution.replyText)}</div>
        <div class="row" style="gap:8px;margin-bottom:14px;flex-wrap:wrap;">
          <span class="tag tag-emerald">Attendees: ${esc(resolution.namesList)}</span>
          <span class="tag tag-gold">Trust +${resolution.choice.effects.trust} · Morale +${resolution.choice.effects.morale}</span>
          ${resolution.choice.effects.allStatBump ? `<span class="tag tag-violet">✦ +${resolution.choice.effects.allStatBump} All Stats (Cross-Role Workshop!)</span>` : ''}
          ${resolution.choice.effects.cash ? `<span class="tag tag-emerald">+$${resolution.choice.effects.cash} Viral Buzz!</span>` : ''}
        </div>
        <div class="row" style="justify-content:flex-end;">
          <button class="btn btn-gold" data-close-modal>Back to Cast &amp; Bonds</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="modal-card" style="max-width:760px;">
      <div class="between" style="margin-bottom:12px;">
        <div>
          <span class="tag tag-gold">🥂 Studio Group Meeting &amp; Cross-Role Mixer</span>
          <h2 style="margin-top:6px;">${esc(scenario.title)}</h2>
          <p class="muted" style="font-size:0.84rem;">Select 2 to 5 people (including Co-Op partner vibes!) to gather around the velvet table for a creative summit, drama reset, or viral crossover jam!</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <div class="mini-card" style="margin-bottom:14px;">
        <strong style="font-size:0.84rem;display:block;margin-bottom:8px;">Pick Attendees (2–5 Cast Members):</strong>
        <div class="row" style="gap:8px;flex-wrap:wrap;max-height:165px;overflow-y:auto;">
          ${signedFirst
            .map(
              (c, idx) => `
              <label class="row" style="gap:6px;padding:5px 9px;border-radius:999px;border:1px solid var(--border-subtle);background:rgba(255,255,255,0.04);font-size:0.78rem;cursor:pointer;">
                <input type="checkbox" class="grp-meet-check" value="${c.id}" ${idx < 4 ? 'checked' : ''} />
                <span>${esc(c.name.split(' ')[0])} ${state.roster[c.id]?.signed ? '★' : ''}</span>
              </label>`
            )
            .join('')}
        </div>
      </div>

      <div class="stack" style="gap:9px;">
        ${scenario.choices
          .map(
            (ch, idx) => `
            <button class="choice-btn" data-group-meeting-choice="${idx}">
              <span class="choice-style">${esc(ch.style)}</span>
              <div>${esc(ch.label)}</div>
            </button>`
          )
          .join('')}
      </div>
    </div>
  `;
}

// =========================================================================
// 4. BANDS & ENSEMBLE COACHING TAB (INSIDE GM & EMPIRE!)
// =========================================================================
export function renderBandsTab(state, ui) {
  const bData = state.bands || { owned: {}, supergroupLineup: ['elena', 'leo', 'damien', 'sora'], gigHistory: [] };
  const selectedId = ui.selectedBandId || BAND_ROSTER[0].id;
  const def = BAND_ROSTER.find((b) => b.id === selectedId) || BAND_ROSTER[0];
  const owned = bData.owned[def.id];
  const slots = getActiveActionsLeft(state);

  const superRoles = [
    { idx: 0, label: '🎤 Lead Vocals', type: 'vocalist' },
    { idx: 1, label: '🎸 Guitar / Keys', type: 'actor' },
    { idx: 2, label: '🎸 Bass & Groove', type: 'dancer' },
    { idx: 3, label: '🥁 Drums & Crowd Hype', type: 'host' }
  ];
  const lineup = bData.supergroupLineup || ['elena', 'leo', 'damien', 'sora'];

  return `
    <div class="grid-3" style="margin-bottom:18px;">
      ${BAND_ROSTER.map((b) => {
        const st = bData.owned[b.id];
        const active = b.id === def.id;
        return `
          <button class="mini-card" data-select-band="${b.id}" style="text-align:left;cursor:pointer;border-color:${active ? 'var(--gold)' : st ? 'rgba(56,211,153,0.45)' : 'var(--border-subtle)'};background:${active ? 'rgba(240,184,91,0.14)' : 'rgba(18,9,26,0.78)'};">
            <div class="between">
              <span style="font-size:1.25rem;">${b.icon}</span>
              <span class="tag ${st ? 'tag-emerald' : 'tag-gold'}">${st ? `${st.gigsPlayed} Gigs · ${st.fans} fans` : `Meet $${b.hireCost}`}</span>
            </div>
            <strong style="display:block;margin-top:6px;font-size:0.94rem;">${esc(b.name)}</strong>
            <div class="dim" style="font-size:0.74rem;margin-top:2px;">${esc(b.genre)}</div>
          </button>`;
      }).join('')}
    </div>

    ${
      !owned
        ? `
          <div class="panel panel-gold">
            <span class="tag tag-gold">${def.icon} ${esc(def.genre)}</span>
            <h3 style="margin-top:8px;font-size:1.35rem;">Meet Up With ${esc(def.name)}</h3>
            <p class="muted" style="margin-top:6px;">${esc(def.vibe)}</p>
            <p class="dim" style="font-size:0.8rem;margin-top:6px;">Lineup: ${esc(def.membersLabel)}</p>
            <button class="btn btn-gold" style="margin-top:14px;" data-meet-band="${def.id}" ${state.cash < def.hireCost ? 'disabled' : ''}>
              ${def.icon} Meet Band &amp; Bring Into Rehearsal Loft ($${def.hireCost})
            </button>
          </div>
        `
        : `
          <div class="panel panel-gold" style="margin-bottom:18px;">
            <div class="between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;">
              <div>
                <span class="tag tag-emerald">${def.icon} ${esc(def.genre)}</span>
                <h3 style="margin-top:6px;font-size:1.4rem;">${esc(def.name)} — Band Coaching Loft</h3>
                <p class="muted" style="font-size:0.8rem;">${esc(def.vibe)}</p>
              </div>
              <div class="metric-pill">Fans: <strong>${owned.fans.toLocaleString()}</strong> · Gigs: <strong>${owned.gigsPlayed}</strong></div>
            </div>

            ${
              def.isSupergroup
                ? `<div class="mini-card" style="margin-bottom:14px;border-color:rgba(240,184,91,0.45);">
                    <div class="between" style="margin-bottom:8px;">
                      <strong style="color:var(--gold-soft);">🌟 Open-Role Cast Supergroup (Put ANYONE on ANY Instrument — even hilarious Wildcards!)</strong>
                      <button class="btn btn-gold btn-xs" data-save-supergroup>💾 Save Lineup</button>
                    </div>
                    <div class="grid-2" style="gap:8px;">
                      ${superRoles
                        .map(
                          (sr) => `
                          <div>
                            <label class="dim" style="font-size:0.74rem;">${sr.label}</label>
                            <select class="input-field" id="sg-slot-${sr.idx}">
                              ${CHARACTERS.map((c) => {
                                const fit = getUniversalRoleFit(c, state.roster[c.id], sr.type);
                                return `<option value="${c.id}" ${lineup[sr.idx] === c.id ? 'selected' : ''}>${esc(c.name)} · ${fit.tag} (${fit.statHint})</option>`;
                              }).join('')}
                            </select>
                          </div>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }

            <div class="grid-2" style="margin-bottom:14px;">
              ${BAND_COACHING_DRILLS.map((d) => {
                const val = owned.skills[d.id] || 60;
                return `
                  <div class="mini-card">
                    <div class="between" style="margin-bottom:6px;gap:8px;">
                      <strong style="font-size:0.86rem;color:var(--gold-soft);">${esc(d.label)}</strong>
                      <button class="btn btn-ghost btn-xs" data-coach-band="${def.id}:${d.id}" ${state.cash < d.cost ? 'disabled' : ''}>Coach $${d.cost}</button>
                    </div>
                    ${statBar(d.desc, val, val >= 78 ? 'emerald' : '')}
                  </div>`;
              }).join('')}
            </div>

            <div class="between" style="flex-wrap:wrap;gap:10px;padding-top:12px;border-top:1px solid var(--border-subtle);">
              <span class="muted" style="font-size:0.8rem;">Coach up to 3 drills/week, then headline a live gig for cash, fans &amp; cross-training growth!</span>
              <button class="btn btn-gold" data-run-band-gig="${def.id}" ${slots <= 0 ? 'disabled' : ''}>
                🎸 Book &amp; Headline Live Band Showcase! (1 Slot · Base $${def.gigPayout})
              </button>
            </div>
          </div>
        `
    }
  `;
}
