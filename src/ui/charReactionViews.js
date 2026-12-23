// Velvet & Spotlight — Manual Character Reaction Control Modal & Pending Reactions Banner
// When a character is set to "Manual React" (autoReact = false), EVERY interaction with them
// lets you (or your Co-Op partner / switched character!) decide exactly how they react!

import { CHARACTERS } from '../data/characters.js';
import { getActivePersonaDef, getActivePlayerKey } from '../engine/state.js';
import { formatRemainingUntil, predictAdaptiveAutoReaction } from '../engine/charAutoResolve.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const KIND_LABELS = {
  date: '🥂 Evening Date',
  hangout: '🤝 Friendship Hangout',
  story: '📖 Personal Story Chapter',
  karaoke: '🎤 Karaoke Booth Chat',
  court: '👑 Velvet Court Evening',
  triad: '💋 Velvet Triad Evening',
  group: '🥂 Studio Group Meeting'
};

export function buildManualReactionOptions(charDef, pending) {
  const first = (charDef?.name || 'Star').split(' ')[0];
  const actor = pending.actorName || 'Director';
  const baseChem = Number(pending.baseEffects?.chemistry || 0);
  const baseTrust = Number(pending.baseEffects?.trust || 0);
  const isRomanticKind = ['date', 'court', 'triad'].includes(pending.kind) || baseChem > 0;

  return [
    {
      id: 'authentic',
      style: '✨ Authentic Signature Reply',
      label: pending.canonicalReply
        ? `Respond in character: "${String(pending.canonicalReply).replace(/\*/g, '').slice(0, 125)}${String(pending.canonicalReply).length > 125 ? '…' : ''}"`
        : `Warm, authentic response matching ${first}'s signature charm.`,
      reply:
        pending.canonicalReply ||
        `*${first} meets ${actor}'s eyes with genuine warmth.* "You really know how to read a room—I'm glad it's you here with me."`,
      effects: {
        chemistry: isRomanticKind ? Math.max(10, baseChem || 12) : 0,
        trust: Math.max(10, baseTrust || 12),
        morale: 8,
        grace: 4
      }
    },
    {
      id: 'bold_spark',
      style: isRomanticKind ? '🔥 Flirty & Bold Counter-Spark' : '⚡ Playful High-Voltage Banter',
      label: isRomanticKind
        ? `Turn up the heat on ${actor} with a bold, teasing challenge.`
        : `Fire back with playful, high-energy backstage teasing to energize ${actor}.`,
      reply: isRomanticKind
        ? `*${first} leans closer with an electric, wicked smirk.* "Bold move, ${actor}—careful, because I never back down from a spark like that."`
        : `*${first} laughs brightly and clinks glasses with ${actor}.* "Now THAT'S the energy I came here for—let's own the whole week!"`,
      effects: {
        chemistry: isRomanticKind ? 16 : 4,
        trust: 10,
        morale: 10,
        grace: 3
      }
    },
    {
      id: 'warm_trust',
      style: '🤝 Heartfelt Warmth & Deep Trust',
      label: `Open up sincerely and tell ${actor} how much their respect means to you.`,
      reply: `*${first}'s expression softens with genuine gratitude.* "Thank you for actually listening, ${actor}. Moments like this mean more to me than any marquee."`,
      effects: {
        chemistry: isRomanticKind ? 9 : 0,
        trust: 16,
        morale: 12,
        grace: 6
      }
    },
    {
      id: 'boundary_pace',
      style: '🌙 Honest Boundary / Take It Slow',
      label: `Stay poised and honest: appreciate the moment, but set a slower, calmer pace tonight.`,
      reply: `*${first} smiles gently, holding steady eye contact.* "I appreciate you saying that, ${actor}—let's take tonight slow and keep our footing clear."`,
      effects: {
        chemistry: isRomanticKind ? -2 : 0,
        trust: 9,
        morale: 4,
        grace: 5
      }
    }
  ];
}

export function renderCharReactionControlModal(state, pending) {
  const c = CHARACTERS.find((x) => x.id === pending.charId) || CHARACTERS[0];
  const options = buildManualReactionOptions(c, pending);
  const prediction = predictAdaptiveAutoReaction(state, c, pending, options);
  const remaining = formatRemainingUntil(pending.dueAt);
  const kLabel = KIND_LABELS[pending.kind] || '✦ Studio Interaction';
  const activePersona = getActivePersonaDef(state);
  const alreadyPlayingAs = activePersona?.id === c.id;

  return `
    <div class="modal-card" style="max-width:940px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="vn-stage" style="background-image:url('${esc(pending.bg || 'assets/images/bg_rooftop.jpg')}');">
        <div class="vn-portrait-col" id="vn-portrait-col" data-char-id="${c.id}">
          <img src="${c.portrait}" alt="${esc(c.name)}" />
        </div>
        <div class="vn-dialogue-col">
          <div class="between" style="flex-wrap:wrap;gap:8px;">
            <div>
              <span class="tag tag-violet">🎭 MANUAL REACTION CONTROL · ${esc(kLabel)}</span>
              <h2 style="margin-top:6px;">How Does ${esc(c.name)} React?</h2>
              <div class="dim" style="font-size:0.78rem;">
                ${esc(c.name)} is set to <strong>Manual React</strong> — you control their reply!
                ${alreadyPlayingAs ? ' (You are currently playing as them!)' : ''}
              </div>
            </div>
            <button class="btn btn-ghost btn-sm" data-hold-char-reaction="${esc(pending.id)}" title="Keep on hold and return to studio">⏳ Hold &amp; Close</button>
          </div>

          <div class="mini-card" style="padding:9px 12px;border-color:rgba(240,184,91,0.45);background:rgba(36,18,46,0.72);">
            <div class="between" style="flex-wrap:wrap;gap:6px;">
              <span class="tag tag-gold" style="font-size:0.68rem;">⏱ Daily Auto-React Safety Net · ${esc(remaining)} (or Next Week)</span>
              <span class="tag tag-emerald" style="font-size:0.68rem;">🔮 Leaning: ${esc(prediction.leanShort)}</span>
            </div>
            <div class="dim" style="font-size:0.74rem;margin-top:5px;">
              If nobody confirms in time, <strong>${esc(c.name.split(' ')[0])}</strong> reacts automatically based on their personality &amp; this world's decisions: <em>${esc(prediction.reasonSummary)}</em>
            </div>
          </div>

          <div class="vn-quote" style="font-size:0.94rem;">
            <strong style="color:var(--gold-soft);display:block;margin-bottom:4px;">
              ${esc(pending.actorName)} chose (${esc(pending.chosenStyle || 'Action')}):
            </strong>
            "${esc(pending.chosenLabel || pending.promptTitle || 'Approached you warmly')}"
          </div>

          <!-- Optional Custom Line Spoken Aloud by Character's Neural TTS Dialect! -->
          <div class="mini-card" style="padding:10px 12px;border-color:rgba(176,108,255,0.45);">
            <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:5px;">
              ✍️ Optional Custom Reply Line as ${esc(c.name.split(' ')[0])} (spoken aloud in their accent!):
            </label>
            <input class="input-field" id="manual-react-custom-text" placeholder="Leave empty to use the button's dialogue, or write your own line..." style="font-size:0.84rem;padding:8px 10px;" />
          </div>

          <div class="stack" style="gap:8px;">
            ${options
              .map(
                (opt) => `
                <button class="choice-btn" data-resolve-char-reaction="${esc(pending.id)}:${opt.id}" ${opt.id === prediction.optionId ? 'style="border-color:rgba(240,184,91,0.65);"' : ''}>
                  <span class="choice-style">${esc(opt.style)}${opt.id === prediction.optionId ? ' · 🔮 Personality & World Fit' : ''}</span>
                  <div style="font-size:0.86rem;">${esc(opt.label)}</div>
                </button>`
              )
              .join('')}
          </div>

          <div class="between" style="flex-wrap:wrap;gap:8px;padding-top:6px;border-top:1px solid var(--border-subtle);">
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <button class="btn btn-ghost btn-xs" data-auto-react-once="${esc(pending.id)}">🔮 Let ${esc(c.name.split(' ')[0])} Decide Naturally Now</button>
              <button class="btn btn-ghost btn-xs" data-toggle-char-autoreact="${c.id}" data-reopen-none="1">🤖 Switch ${esc(c.name.split(' ')[0])} Back to Auto</button>
            </div>
            <button class="btn btn-gold btn-xs" data-hold-char-reaction="${esc(pending.id)}">
              ⏳ Put On Hold (Auto-Reacts End of Day if Unanswered)
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderPendingCharReactionsBanner(state) {
  const list = state.pendingCharReactions || [];
  if (!list.length) return '';
  const activePersona = getActivePersonaDef(state);
  const activeKey = getActivePlayerKey(state);
  // Prioritize a pending reaction belonging to the currently played character!
  const item = list.find((p) => p.charId === activePersona?.id) || list[0];
  const c = CHARACTERS.find((x) => x.id === item.charId);
  if (!c) return '';
  const isAlreadyTarget = activePersona?.id === c.id;
  const options = buildManualReactionOptions(c, item);
  const prediction = predictAdaptiveAutoReaction(state, c, item, options);
  const remaining = formatRemainingUntil(item.dueAt);

  return `
    <div class="invite-banner" role="region" aria-label="Pending Character Reaction" style="border-color:var(--violet);background:linear-gradient(135deg, rgba(42,16,66,0.95), rgba(22,10,38,0.95));">
      <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
        <img src="${c.portrait}" alt="${esc(c.name)}" class="couch-avatar-img" style="border-color:var(--violet);" />
        <span class="tag tag-violet">🎭 REACTION WAITING (${list.length})</span>
        <strong>${esc(c.name)}</strong>
        <span class="muted" style="font-size:0.82rem;">held ${esc(KIND_LABELS[item.kind] || 'interaction')} from <strong>${esc(item.actorName)}</strong> · <span style="color:var(--gold-soft);">⏱ ${esc(remaining)}</span> · 🔮 ${esc(prediction.leanShort)}</span>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        <button class="btn btn-gold btn-xs" data-open-pending-reaction="${esc(item.id)}">
          ${isAlreadyTarget ? `🎭 React Now as ${esc(c.name.split(' ')[0])}!` : `🎭 Answer as ${esc(c.name.split(' ')[0])}`}
        </button>
        ${
          !isAlreadyTarget
            ? `<button class="btn btn-primary btn-xs" data-switch-and-react="${activeKey}:${c.id}:${esc(item.id)}">⇄ Switch to ${esc(c.name.split(' ')[0])} &amp; React</button>`
            : ''
        }
        <button class="btn btn-ghost btn-xs" data-auto-react-once="${esc(item.id)}" title="Resolve this reaction now using personality &amp; world history">🔮 Auto-Resolve</button>
        <button class="btn btn-ghost btn-xs" data-auto-sweep-day title="Close today &amp; let all unconfirmed characters react automatically based on personality &amp; world decisions">🌙 End Day Auto-React (${list.length})</button>
      </div>
    </div>
  `;
}

export function renderDailyAutoReactionsDigestModal(resolvedList = [], triggerReason = 'End of Day') {
  return `
    <div class="modal-card" style="max-width:860px;">
      <div class="between" style="margin-bottom:14px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-gold">🌙 AUTONOMOUS DAILY CHARACTER REACTIONS · ${esc(triggerReason)}</span>
          <h2 style="margin-top:6px;">${resolvedList.length} Character${resolvedList.length === 1 ? '' : 's'} Reacted Automatically!</h2>
          <p class="muted" style="font-size:0.84rem;">
            Nobody confirmed these held interactions in time — so each character responded on their own, shaped by their real personality &amp; all prior decisions made in this world!
          </p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <div class="stack" style="gap:12px;padding-right:4px;">
        ${resolvedList
          .map((r) => {
            const c = CHARACTERS.find((x) => x.id === r.charId);
            return `
              <div class="mini-card stack" style="gap:9px;border-color:rgba(240,184,91,0.45);background:linear-gradient(135deg, rgba(40,16,52,0.88), rgba(20,10,30,0.9));">
                <div class="between" style="flex-wrap:wrap;gap:8px;">
                  <div class="row" style="gap:10px;align-items:center;">
                    ${c ? `<img src="${c.portrait}" alt="${esc(c.name)}" class="couch-avatar-img" style="width:44px;height:44px;" />` : ''}
                    <div>
                      <strong>${esc(r.charName)}</strong>
                      <span class="tag tag-violet" style="margin-left:6px;font-size:0.66rem;">${esc(KIND_LABELS[r.kind] || r.kind)}</span>
                      <span class="tag tag-gold" style="margin-left:4px;font-size:0.66rem;">${esc(r.leanShort)}</span>
                      <div class="dim" style="font-size:0.74rem;">Responding to ${esc(r.actorName)} (${esc(r.chosenStyle || 'Interaction')})</div>
                    </div>
                  </div>
                  <button class="btn btn-ghost btn-xs" data-replay-voice="${esc(r.charId)}" data-voice-text="${esc(r.reply)}">🔊 Hear Reply</button>
                </div>

                <div class="vn-quote" style="margin:0;font-size:0.9rem;padding:10px 12px;">
                  ${esc(r.reply)}
                </div>

                <div class="row" style="gap:6px;flex-wrap:wrap;">
                  ${(r.factors || []).map((f) => `<span class="tag tag-emerald" style="font-size:0.68rem;">🧠 ${esc(f)}</span>`).join('')}
                </div>

                <div class="row" style="gap:6px;flex-wrap:wrap;">
                  ${r.chemDelta !== 0 ? `<span class="tag tag-crimson">♥ Chem ${r.chemDelta >= 0 ? '+' : ''}${r.chemDelta}</span>` : ''}
                  ${r.trustDelta !== 0 ? `<span class="tag tag-emerald">🤝 Trust ${r.trustDelta >= 0 ? '+' : ''}${r.trustDelta}</span>` : ''}
                  ${r.moraleDelta !== 0 ? `<span class="tag tag-violet">Morale ${r.moraleDelta >= 0 ? '+' : ''}${r.moraleDelta}</span>` : ''}
                </div>
              </div>`;
          })
          .join('')}
      </div>

      <div class="row" style="justify-content:flex-end;margin-top:14px;">
        <button class="btn btn-gold" data-close-modal>Continue World Story ✦</button>
      </div>
    </div>
  `;
}
