// Velvet & Spotlight — Live Shared World Online Lounge & Incoming Invite Views

import { getDifficultyProfile } from '../engine/difficulty.js';
import { getConductProfile } from '../engine/conduct.js';
import { getActivePlayerSkillProfile, getCrossWorldPartnerSynergy } from '../engine/playerSkillOptimizer.js';
import { getPlayerPublicRankSummary, renderMinigameLeaderboardsContent } from './leaderboardViews.js';
import { renderOnlinePartyPanelHtml } from './aiCompanionPicker.js';

export const PLAYER_DATE_VENUES = [
  'Candlelit Rooftop Champagne',
  'Midnight Karaoke VIP Booth',
  'Backstage Velvet Dressing Suite',
  'After-Hours Espresso & Vinyl',
  'Moonlit Theater Balcony'
];

export const PLAYER_DATE_TONES = [
  { id: 'charming', label: '✨ Charming & Attentive (+Velvet Grace)' },
  { id: 'playful', label: '🔥 Confident & Playful Tension (+Chemistry)' },
  { id: 'cozy', label: '🥂 Warm & Cozy Conversation (+Trust)' },
  { id: 'bold', label: '💋 Bold Velvet Flirt' }
];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const KIND_LABELS = {
  duet: '🎤 Duet / Minigame Invite',
  date: '💋 Velvet Lounge Date',
  collab: '🤝 Backstage Studio Collab',
  chat: '💬 Shared Story Moment'
};

export function renderIncomingInviteBanner(invite) {
  if (!invite) return '';
  const kLabel =
    invite.kind === 'venture'
      ? `🏢 Co-Manage "${esc(invite.ventureName || 'Shared Venture')}"`
      : KIND_LABELS[invite.kind] || '✦ Live Interaction';
  return `
    <div class="invite-banner" role="alert">
      <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
        <span class="tag tag-crimson">🌐 INCOMING LIVE INVITE</span>
        <strong>${esc(invite.fromName)}</strong>
        <span class="muted" style="font-size:0.82rem;">invited you: ${kLabel}${invite.message ? ` — "${esc(invite.message)}"` : ''}</span>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        <button class="btn btn-gold btn-xs" data-world-respond="${invite.id}:accept">${invite.kind === 'venture' ? '✅ Accept & Join' : '✅ Accept'}</button>
        <button class="btn btn-ghost btn-xs" data-world-respond="${invite.id}:reject">✕ Reject</button>
        <button class="btn btn-ghost btn-xs" style="color:#ff8ea8;" data-world-block="${invite.fromId}" data-world-block-name="${esc(invite.fromName)}">🚫 Block</button>
      </div>
    </div>
  `;
}

export function renderIncomingSessionInviteBanner(invite, deviceProfile = null) {
  if (!invite) return '';
  const isCoop = invite.mode === 'coop_2p_network';
  const myDev = deviceProfile?.shortLabel || '🖥️ PC';
  return `
    <div class="invite-banner" role="alert" style="border-color:#38d399;background:linear-gradient(135deg, rgba(16,52,58,0.96), rgba(26,14,48,0.96));">
      <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
        <span class="tag tag-emerald">${isCoop ? '🎮 2P NETWORK CO-OP INVITE' : '🌍 CROSS-WORLD SESSION INVITE'}</span>
        <strong>${esc(invite.fromName)}</strong>
        <span class="tag tag-violet" style="font-size:0.68rem;">${esc(invite.fromDeviceLabel || '🖥️ PC')}</span>
        <span class="muted" style="font-size:0.82rem;">
          invited you into <strong>${esc(invite.worldIcon || '🌍')} ${esc(invite.worldName)}</strong>${invite.worldIsPrivate ? ' (🔒 Auto-Unlocked!)' : ''}${invite.message ? ` — "${esc(invite.message)}"` : ''}
        </span>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        <button class="btn btn-gold btn-xs" data-session-respond="${esc(invite.id)}:accept">✅ Accept &amp; Sync (${esc(myDev)})</button>
        <button class="btn btn-primary btn-xs" data-open-player-dm="${esc(invite.fromId)}">💬 Chat</button>
        <button class="btn btn-ghost btn-xs" data-session-respond="${esc(invite.id)}:decline">✕ Decline</button>
        <button class="btn btn-ghost btn-xs" style="color:#ff8ea8;" data-session-respond="${esc(invite.id)}:block">🚫 Block</button>
      </div>
    </div>
  `;
}

export function renderIncomingDateBanner(dateItem) {
  if (!dateItem) return '';
  return `
    <div class="invite-banner" role="alert" style="border-color:var(--gold);background:linear-gradient(135deg, rgba(78,18,52,0.96), rgba(34,12,48,0.96));">
      <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
        <span class="tag tag-gold">💋 INCOMING PLAYER DATE</span>
        <strong>${esc(dateItem.fromName)}</strong>
        <span class="muted" style="font-size:0.82rem;">invited you to <strong>${esc(dateItem.venue)}</strong> (${esc(dateItem.toneLabel)})${dateItem.message ? ` — "${esc(dateItem.message)}"` : ''}</span>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        <button class="btn btn-gold btn-xs" data-open-world-dates>💋 View &amp; React</button>
        <button class="btn btn-primary btn-xs" data-pdate-quick-react="${dateItem.id}:accept_romantic">💋 Accept</button>
        <button class="btn btn-ghost btn-xs" data-pdate-quick-react="${dateItem.id}:accept_friendly">🥂 Friendly</button>
        <button class="btn btn-ghost btn-xs" data-pdate-quick-react="${dateItem.id}:decline_polite">🌙 Raincheck</button>
      </div>
    </div>
  `;
}

export function renderPlayerDateComposerModal({ targetPlayer, myName }) {
  const onlineBadge = targetPlayer.isOnline
    ? '<span class="tag tag-emerald">🟢 Online Right Now — Live Reaction!</span>'
    : '<span class="tag tag-violet">🌙 Currently Offline — Stays ⏳ On Hold Until They Log In!</span>';
  return `
    <div class="modal-card" style="max-width:600px;">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          ${onlineBadge}
          <h2 style="margin-top:6px;">💋 Invite ${esc(targetPlayer.name)} on a Date</h2>
          <p class="muted" style="font-size:0.84rem;">
            ${
              targetPlayer.isOnline
                ? `${esc(targetPlayer.name)} is online right now and can react immediately — and you can keep playing without waiting!`
                : `${esc(targetPlayer.name)} is offline right now. Your date will stay safely <strong>⏳ On Hold</strong> so you can keep playing freely — the outcome arrives as soon as they log in and react!`
            }
          </p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      ${
        targetPlayer.bond
          ? `<div class="mini-card between" style="margin-bottom:12px;border-color:rgba(255,126,182,0.45);">
              <span>Current Bond with <strong>${esc(targetPlayer.name)}</strong>: <strong style="color:var(--gold-soft);">${esc(targetPlayer.bond.statusLabel)}</strong></span>
              <span class="tag tag-crimson">♥ ${targetPlayer.bond.chemistry} Chem · 🤝 ${targetPlayer.bond.trust} Trust</span>
            </div>`
          : ''
      }

      <div class="stack" style="gap:11px;">
        <div>
          <label class="muted" style="font-size:0.78rem;display:block;margin-bottom:5px;">Date Setting / Venue</label>
          <select class="input-field" id="pdate-venue">
            ${PLAYER_DATE_VENUES.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="muted" style="font-size:0.78rem;display:block;margin-bottom:5px;">Your Approach &amp; Vibe</label>
          <select class="input-field" id="pdate-tone">
            ${PLAYER_DATE_TONES.map((t) => `<option value="${t.id}">${esc(t.label)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="muted" style="font-size:0.78rem;display:block;margin-bottom:5px;">Personal Note from ${esc(myName)} (Optional)</label>
          <input class="input-field" id="pdate-msg" placeholder="e.g. Save a dance for me next time you're under the spotlight..." />
        </div>
        <div class="row" style="justify-content:flex-end;gap:8px;margin-top:6px;">
          <button class="btn btn-ghost" data-close-modal>Cancel</button>
          <button class="btn btn-primary" data-submit-player-date="${esc(targetPlayer.id)}">💋 Send Date Invite${targetPlayer.isOnline ? ' Live!' : ' (Put On Hold)'}</button>
        </div>
      </div>
    </div>
  `;
}

export function renderPlayerDateResultModal(res) {
  const bond = res.bond;
  const isRomantic = res.decision === 'accept_romantic';
  const isFriendly = res.decision === 'accept_friendly';
  return `
    <div class="modal-card" style="max-width:600px;">
      <div class="between" style="margin-bottom:12px;">
        <div>
          <span class="tag ${isRomantic ? 'tag-crimson' : isFriendly ? 'tag-emerald' : 'tag-violet'}">${esc(res.reaction || 'Player Date Resolved')}</span>
          <h2 style="margin-top:6px;">${esc(res.outcomeTitle || 'Player Date Update')}</h2>
          <p class="dim" style="font-size:0.8rem;">Venue: ${esc(res.venue || 'Velvet Lounge')}</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      ${
        res.replyText
          ? `<div class="vn-quote" style="margin-bottom:14px;">
              <strong style="color:var(--gold-soft);display:block;margin-bottom:5px;">${esc(res.toName)} replied:</strong>
              "${esc(res.replyText)}"
            </div>`
          : ''
      }

      <div class="row" style="gap:7px;flex-wrap:wrap;margin-bottom:14px;">
        ${bond ? `<span class="tag tag-gold">Bond: ${esc(bond.statusLabel)}</span>` : ''}
        ${bond ? `<span class="tag tag-crimson">♥ Chemistry ${bond.chemistry}</span>` : ''}
        ${bond ? `<span class="tag tag-emerald">🤝 Trust ${bond.trust}</span>` : ''}
        ${res.graceDelta ? `<span class="tag tag-gold">✨ Velvet Grace +${res.graceDelta}</span>` : ''}
        ${res.cashReward ? `<span class="tag tag-emerald">+$${res.cashReward} Date Spotlight Bonus</span>` : ''}
      </div>

      <div class="row" style="justify-content:flex-end;">
        <button class="btn btn-gold" data-close-modal>Continue Playing ✦</button>
      </div>
    </div>
  `;
}

export function renderWorldLobbyModal(
  snapshot,
  state,
  { tab = 'online', myPlayerId = '', myDisplayName = '', dmPeerId = '', deviceProfile = null, activeWorldMeta = null, leaderboardGame = 'karaoke', autoAcceptIncoming = true } = {}
) {
  const online = snapshot?.online || [];
  const knownPlayers = snapshot?.knownPlayers || online.map((o) => ({ ...o, isOnline: true }));
  const globalKnown = snapshot?.globalKnown || knownPlayers;
  const globalOnlineCount = snapshot?.globalOnlineCount || online.length || 1;
  const dmByPeer = snapshot?.dmByPeer || {};
  const dmUnreadTotal = snapshot?.dmUnreadTotal || 0;
  const incomingSessions = snapshot?.incomingSessions || [];
  const outgoingSessions = snapshot?.outgoingSessions || [];
  const incoming = snapshot?.incoming || [];
  const incomingDates = snapshot?.incomingDates || [];
  const outgoingDates = snapshot?.outgoingDates || [];
  const recentDates = snapshot?.recentDates || [];
  const blocked = snapshot?.blocked || [];
  const ventures = snapshot?.ventures || [];
  const chronicle = snapshot?.chronicle || [];
  const soloDiff = getDifficultyProfile(state, { coopTogether: false });
  const coopDiff = getDifficultyProfile(state, { coopTogether: true });
  const myConduct = getConductProfile(state);
  const otherOnline = online.filter((p) => !p.isSelf);
  const dateablePlayers = knownPlayers.filter((p) => !p.isSelf);
  const chatPeers = globalKnown.filter((p) => !p.isSelf);
  const activePeer = chatPeers.find((p) => p.id === dmPeerId) || chatPeers[0] || null;
  const activeMessages = activePeer ? dmByPeer[activePeer.id] || [] : [];
  const devProf = deviceProfile || { id: 'desktop', override: 'auto', shortLabel: '🖥️ PC', label: 'Desktop PC', tip: '' };
  const mySkillProf = getActivePlayerSkillProfile(state);
  const myWorldLabel = `${activeWorldMeta?.icon || '🌍'} ${activeWorldMeta?.name || 'Velvet Main Universe'}`;

  const myVentures = ventures.filter((v) => (v.members || []).some((m) => m.id === myPlayerId));
  const otherVentures = ventures.filter((v) => !(v.members || []).some((m) => m.id === myPlayerId));

  const renderVentureCard = (v, isMember) => {
    const memberIds = new Set((v.members || []).map((m) => m.id));
    const inviteableOnline = otherOnline.filter((o) => !memberIds.has(o.id));
    const memberNames = (v.members || []).map((m) => m.name).join(', ');
    return `
      <div class="mini-card stack" style="gap:8px;border-color:${isMember ? 'var(--gold)' : 'var(--border-subtle)'};">
        <div class="between" style="flex-wrap:wrap;gap:6px;">
          <div>
            <strong>${esc(v.icon)} ${esc(v.name)}</strong>
            <span class="tag ${isMember ? 'tag-gold' : 'tag-violet'}" style="margin-left:5px;font-size:0.68rem;">${esc(v.typeLabel)}</span>
            <span class="tag ${v.policy === 'open' ? 'tag-emerald' : ''}" style="margin-left:4px;font-size:0.66rem;">${v.policy === 'open' ? 'Open' : 'Invite-Only'}</span>
          </div>
          <span class="dim" style="font-size:0.74rem;">${v.fans.toLocaleString()} fans · $${v.vault.toLocaleString()} vault · ${v.showsRun} shows</span>
        </div>
        <div class="muted" style="font-size:0.78rem;"><strong>Co-Managers (${v.members.length}):</strong> ${esc(memberNames)}</div>
        <div class="dim" style="font-size:0.75rem;">Latest: ${esc(v.latestNote)}</div>
        ${
          isMember
            ? `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
                <button class="btn btn-gold btn-xs" data-venture-run="${v.id}">🎬 Run Collab Show / Event</button>
                ${
                  inviteableOnline.length > 0
                    ? `<select class="input-field" id="ven-inv-${v.id}" style="width:auto;padding:4px 8px;font-size:0.74rem;">
                        ${inviteableOnline.map((o) => `<option value="${o.id}">${esc(o.name)} (${esc(o.currentTab)})</option>`).join('')}
                      </select>
                      <button class="btn btn-primary btn-xs" data-venture-invite="${v.id}">📨 Invite</button>`
                    : `<span class="dim" style="font-size:0.72rem;">${otherOnline.length > 0 ? 'All online friends are already co-managers!' : 'Wait for friends online to invite!'}</span>`
                }
                <button class="btn btn-ghost btn-xs" data-venture-leave="${v.id}">Leave</button>
              </div>`
            : `<div class="row" style="gap:6px;">
                ${
                  v.policy === 'open'
                    ? `<button class="btn btn-primary btn-xs" data-venture-join="${v.id}">🤝 Join This Venture</button>`
                    : `<span class="dim" style="font-size:0.74rem;">🔒 Invite-Only — running independently without you!</span>`
                }
              </div>`
        }
      </div>
    `;
  };

  return `
    <div class="modal-card" style="max-width:880px;">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-emerald">🟢 Continuous Shared World · ${online.length} Online · ${ventures.length} Active Ventures</span>
          <h2 style="margin-top:6px;">🌐 Live World Lounge &amp; Shared Ventures</h2>
          <p class="muted" style="font-size:0.84rem;">Run a Wrestling League with one friend, Event Management with another, or watch other players run their own ventures live without you involved!</p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-gold btn-sm" data-open-world-portal>🌍 Switch / Create World</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- Per-Device Online Identity, Device Optimizer & Velvet Grace Bar -->
      <div class="mini-card stack" style="margin-bottom:12px;gap:8px;border-color:rgba(56,211,153,0.42);">
        <div class="between" style="flex-wrap:wrap;gap:8px;">
          <div class="row" style="gap:8px;align-items:center;flex:1;min-width:220px;">
            <strong style="font-size:0.8rem;color:#9cf5d2;white-space:nowrap;">🪪 Your Online Name:</strong>
            <input class="input-field" id="world-my-name" value="${esc(myDisplayName)}" placeholder="Your name on this device..." style="max-width:220px;padding:6px 10px;font-size:0.82rem;" />
            <button class="btn btn-gold btn-xs" data-world-save-name>💾 Save Name</button>
          </div>
          <span class="tag ${myConduct.cls}" title="${esc(myConduct.desc)}">${esc(myConduct.shortLabel)} · ${esc(myConduct.label)}</span>
        </div>
        <div class="between" style="flex-wrap:wrap;gap:6px;padding-top:6px;border-top:1px solid var(--border-subtle);">
          <span class="dim" style="font-size:0.74rem;">
            ⚡ Incoming Requests (Collabs, Dates &amp; Session Invites):
            <strong style="color:${autoAcceptIncoming ? '#9cf5d2' : 'var(--gold-soft)'};">
              ${autoAcceptIncoming ? 'Auto-Accept ALL ON (Default)' : 'Manual Review Mode'}
            </strong>
          </span>
          <button
            class="btn btn-xs ${autoAcceptIncoming ? 'btn-gold' : 'btn-ghost'}"
            data-toggle-auto-accept-incoming
            title="Auto-accept all incoming collabs, player dates &amp; cross-world session invites by default (blocked players are always ignored)"
          >
            ${autoAcceptIncoming ? '✅ Auto-Accept Incoming: ON' : '🛑 Manual Accept Mode'}
          </button>
        </div>
        <div class="between" style="flex-wrap:wrap;gap:6px;padding-top:6px;border-top:1px solid var(--border-subtle);">
          <span class="dim" style="font-size:0.74rem;">🎛️ This Device Optimization: <strong style="color:var(--gold-soft);">${esc(devProf.shortLabel)}</strong> (${devProf.override === 'auto' ? 'Auto-Detected' : 'Custom'})</span>
          <div class="row" style="gap:4px;flex-wrap:wrap;">
            ${[
              { id: 'auto', label: '✨ Auto' },
              { id: 'phone', label: '📱 Phone' },
              { id: 'tablet', label: '📲 Tablet' },
              { id: 'desktop', label: '🖥️ PC' },
              { id: 'xbox', label: '📺 Xbox TV' }
            ]
              .map(
                (opt) =>
                  `<button class="btn btn-xs ${devProf.override === opt.id ? 'btn-gold' : 'btn-ghost'}" data-set-device-profile="${opt.id}">${opt.label}</button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <!-- Live Multi-Device Party Bar (Click any online player to Invite or Join — supports 3v3/4v4+!) -->
      <div style="margin-bottom:12px;">
        ${renderOnlinePartyPanelHtml(state)}
      </div>

      <!-- Tab Switcher -->
      <div class="empire-subnav" style="margin-bottom:12px;">
        <button class="btn btn-sm ${tab === 'chat' ? 'btn-gold' : 'btn-ghost'}" data-world-tab="chat">
          💬 Player Chat &amp; Sessions (${globalOnlineCount} across worlds${dmUnreadTotal ? ` · 🔔${dmUnreadTotal}` : ''}${incomingSessions.length ? ` · 🎮${incomingSessions.length}` : ''})
        </button>
        <button class="btn btn-sm ${tab === 'rankings' ? 'btn-gold' : 'btn-ghost'}" data-world-tab="rankings">
          🏆 Minigame Rankings (${snapshot?.leaderboards?.totalPlayers || 1})
        </button>
        <button class="btn btn-sm ${tab === 'online' ? 'btn-gold' : 'btn-ghost'}" data-world-tab="online">
          🟢 World Room &amp; Story (${online.length})
        </button>
        <button class="btn btn-sm ${tab === 'dates' ? 'btn-gold' : 'btn-ghost'}" data-world-tab="dates">
          💋 Player Dates (${dateablePlayers.length}${incomingDates.length ? ` · 🔔${incomingDates.length}` : ''}${outgoingDates.length ? ` · ⏳${outgoingDates.length}` : ''})
        </button>
        <button class="btn btn-sm ${tab === 'ventures' ? 'btn-gold' : 'btn-ghost'}" data-world-tab="ventures">
          🏢 Shared Ventures &amp; Leagues (${ventures.length})
        </button>
      </div>

      <!-- Adaptive Co-Op Flow AI Status Bar -->
      <div class="mini-card" style="margin-bottom:14px;border-color:rgba(240,184,91,0.42);">
        <div class="between" style="flex-wrap:wrap;gap:8px;font-size:0.8rem;">
          <span><strong>🎯 Adaptive Flow AI:</strong> Active Solo (${esc(soloDiff.scopeLabel)}): <strong style="color:var(--gold-soft);">${soloDiff.icon} ${esc(soloDiff.label)} (${soloDiff.rating})</strong></span>
          ${
            state.coop?.enabled
              ? `<span>Combined Co-Op (${esc(coopDiff.scopeLabel)}): <strong style="color:#9cf5d2;">${coopDiff.icon} ${esc(coopDiff.label)} (${coopDiff.rating})</strong></span>`
              : `<span class="dim">Enable 2-Player Co-Op to blend both partners' Flow ratings together!</span>`
          }
        </div>
      </div>

      ${
        incoming.length > 0
          ? `<div class="panel" style="margin-bottom:14px;border-color:var(--crimson-soft);background:rgba(56,14,34,0.68);">
              <h3 style="margin-bottom:10px;">🔔 Pending Incoming Requests (${incoming.length})</h3>
              <div class="stack" style="gap:8px;">
                ${incoming
                  .map(
                    (it) => `
                    <div class="mini-card between" style="flex-wrap:wrap;gap:8px;">
                      <div>
                        <strong>${esc(it.fromName)}</strong>
                        <span class="tag tag-crimson">${it.kind === 'venture' ? `🏢 Co-Manage "${esc(it.ventureName)}"` : KIND_LABELS[it.kind] || it.kind}</span>
                        ${it.message ? `<div class="muted" style="font-size:0.8rem;margin-top:3px;">"${esc(it.message)}"</div>` : ''}
                      </div>
                      <div class="row" style="gap:6px;">
                        <button class="btn btn-gold btn-xs" data-world-respond="${it.id}:accept">${it.kind === 'venture' ? '✅ Accept & Join' : '✅ Accept'}</button>
                        <button class="btn btn-ghost btn-xs" data-world-respond="${it.id}:reject">✕ Reject</button>
                        <button class="btn btn-ghost btn-xs" style="color:#ff8ea8;" data-world-block="${it.fromId}" data-world-block-name="${esc(it.fromName)}">🚫 Block</button>
                      </div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }

      ${
        tab === 'chat'
          ? `
            ${
              incomingSessions.length > 0
                ? `<div class="panel" style="margin-bottom:14px;border-color:#38d399;background:linear-gradient(135deg, rgba(16,52,58,0.86), rgba(26,14,48,0.9));">
                    <h3 style="margin-bottom:8px;">🎮 Incoming Cross-World Session Invites (${incomingSessions.length})</h3>
                    <div class="stack" style="gap:8px;">
                      ${incomingSessions
                        .map(
                          (inv) => `
                          <div class="mini-card between" style="flex-wrap:wrap;gap:8px;border-color:rgba(56,211,153,0.45);">
                            <div>
                              <strong>${esc(inv.fromName)}</strong>
                              <span class="tag tag-violet" style="margin-left:5px;font-size:0.66rem;">${esc(inv.fromDeviceLabel || '🖥️ PC')}</span>
                              <span class="tag tag-emerald" style="margin-left:4px;font-size:0.66rem;">${inv.mode === 'coop_2p_network' ? '🎮 2P Network Co-Op' : '🌍 World Session'}</span>
                              <div class="muted" style="font-size:0.78rem;margin-top:3px;">
                                Join <strong>${esc(inv.worldIcon || '🌍')} ${esc(inv.worldName)}</strong>${inv.worldIsPrivate ? ' (🔒 Auto-Unlocked on Accept!)' : ''}${inv.message ? ` — "${esc(inv.message)}"` : ''}
                              </div>
                            </div>
                            <div class="row" style="gap:6px;flex-wrap:wrap;">
                              <button class="btn btn-gold btn-xs" data-session-respond="${esc(inv.id)}:accept">✅ Accept &amp; Sync World</button>
                              <button class="btn btn-ghost btn-xs" data-session-respond="${esc(inv.id)}:decline">✕ Decline</button>
                            </div>
                          </div>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }

            <div class="dm-layout">
              <!-- Left: Players Across ALL Worlds -->
              <div class="mini-card stack" style="gap:8px;padding:12px;">
                <div class="between">
                  <strong style="color:var(--gold-soft);font-size:0.88rem;">🌐 Players Across All Worlds (${chatPeers.length})</strong>
                </div>
                <div class="dim" style="font-size:0.72rem;">Chat directly with real players (OOC) — separate from talking with in-game characters!</div>
                <div class="dm-peer-list">
                  ${
                    chatPeers.length === 0
                      ? `<p class="muted" style="font-size:0.78rem;">No other players online or recorded on this server yet. Open the LAN link on a friend's phone, PC, or Xbox to chat &amp; co-op live!</p>`
                      : chatPeers
                          .map((p) => {
                            const selected = activePeer && activePeer.id === p.id;
                            const pubRank = getPlayerPublicRankSummary(snapshot?.leaderboards, p.id);
                            return `
                              <button class="dm-peer-btn ${selected ? 'active' : ''}" data-select-dm-peer="${esc(p.id)}">
                                <div class="between" style="width:100%;gap:6px;">
                                  <strong>${p.isOnline ? '🟢' : '🌙'} ${esc(p.name)}</strong>
                                  ${p.unreadCount > 0 ? `<span class="tag tag-crimson" style="font-size:0.64rem;padding:1px 6px;">${p.unreadCount}</span>` : pubRank ? `<span class="tag tag-gold" style="font-size:0.62rem;padding:1px 6px;">#${pubRank.rank} · ${pubRank.mmr}</span>` : `<span class="dim" style="font-size:0.66rem;">${esc(p.deviceLabel || '🖥️ PC')}</span>`}
                                </div>
                                <div class="dim" style="font-size:0.7rem;text-align:left;">
                                  ${esc(p.worldIcon || '🌍')} ${esc(p.worldName || p.worldId || 'Velvet Main')}${p.topSkillLabel ? ` · ${esc(p.topSkillLabel)}` : ''}${pubRank ? ` · 🏆 #${pubRank.rank}/${pubRank.total}` : ''}
                                </div>
                              </button>`;
                          })
                          .join('')
                  }
                </div>
              </div>

              <!-- Right: Active Player-to-Player Direct Chat & Session Invite Console -->
              <div class="mini-card stack" style="gap:10px;padding:12px;border-color:rgba(240,184,91,0.38);">
                ${
                  !activePeer
                    ? `<div class="stack" style="padding:28px 12px;text-align:center;gap:8px;">
                        <strong style="color:var(--gold-soft);">💬 Player-to-Player Direct Chat &amp; Cross-World Co-Op</strong>
                        <p class="muted" style="font-size:0.82rem;">Select any player on the left to message them directly across worlds, invite them to sync into your active world (${esc(myWorldLabel)}), or open a live 2-Player Network Co-Op session (optimized for each player's Phone, Tablet, PC, or Xbox)!</p>
                      </div>`
                    : `
                      <div class="between" style="flex-wrap:wrap;gap:8px;padding-bottom:8px;border-bottom:1px solid var(--border-subtle);">
                        <div>
                          <strong style="font-size:0.96rem;">💬 ${esc(activePeer.name)}</strong>
                          <span class="tag ${activePeer.isOnline ? 'tag-emerald' : 'tag-violet'}" style="margin-left:5px;font-size:0.66rem;">${activePeer.isOnline ? '🟢 Online' : '🌙 Offline'}</span>
                          <span class="tag tag-violet" style="margin-left:4px;font-size:0.66rem;">${esc(activePeer.deviceLabel || '🖥️ PC')}</span>
                          ${(() => {
                            const pr = getPlayerPublicRankSummary(snapshot?.leaderboards, activePeer.id);
                            return pr ? `<span class="tag tag-gold" style="margin-left:4px;font-size:0.66rem;">${esc(pr.label)}</span>` : '';
                          })()}
                          ${activePeer.topSkillLabel ? `<span class="tag tag-emerald" style="margin-left:4px;font-size:0.66rem;">${esc(activePeer.topSkillLabel)}</span>` : ''}
                          <div class="dim" style="font-size:0.72rem;margin-top:2px;">
                            Currently in: <strong>${esc(activePeer.worldIcon || '🌍')} ${esc(activePeer.worldName || activePeer.worldId || 'Main')}</strong> · ${esc(getCrossWorldPartnerSynergy(mySkillProf, activePeer.topSkillLabel))}
                          </div>
                        </div>
                        <button class="btn btn-ghost btn-xs" style="color:#ff8ea8;" data-world-block="${esc(activePeer.id)}" data-world-block-name="${esc(activePeer.name)}">🚫 Block</button>
                      </div>

                      <!-- Multi-Device Party & Cross-World Session Invite Bar -->
                      <div class="row" style="gap:6px;flex-wrap:wrap;background:rgba(255,255,255,0.03);padding:8px;border-radius:10px;border:1px solid var(--border-subtle);">
                        <button class="btn btn-gold btn-xs" data-party-invite="${esc(activePeer.id)}:invite:${esc(activePeer.name)}" title="Invite ${esc(activePeer.name)} to join your Party — once they accept, all games play together!">
                          📨 Invite to Party
                        </button>
                        <button class="btn btn-primary btn-xs" data-party-invite="${esc(activePeer.id)}:join_request:${esc(activePeer.name)}" title="Connect to ${esc(activePeer.name)}'s active game/party (waits for their acceptance!)">
                          🤝 Connect / Join Game
                        </button>
                        <button class="btn btn-ghost btn-xs" data-session-invite="${esc(activePeer.id)}:world_session" title="Sync into the same Story World">
                          🌍 Sync World
                        </button>
                        <button class="btn btn-ghost btn-xs" data-open-pdate-composer="${esc(activePeer.id)}">💋 Player Date</button>
                      </div>

                      <!-- Direct Messages Thread -->
                      <div class="dm-thread" id="dm-thread-box">
                        ${
                          activeMessages.length === 0
                            ? `<div class="dim" style="font-size:0.78rem;text-align:center;padding:24px 8px;">No messages with ${esc(activePeer.name)} yet — say hello as a player or invite them to join your world!</div>`
                            : activeMessages
                                .map((m) => {
                                  const isMe = m.fromId === myPlayerId;
                                  const tStr = new Date((m.ts || 0) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                  if (m.system) {
                                    return `<div class="dm-bubble dm-bubble-sys">✨ <strong>${esc(m.fromName)}</strong>: ${esc(m.text)} <span class="dim">(${esc(tStr)})</span></div>`;
                                  }
                                  return `
                                    <div class="dm-bubble ${isMe ? 'dm-bubble-me' : 'dm-bubble-them'}">
                                      <div class="between" style="gap:8px;margin-bottom:3px;font-size:0.68rem;">
                                        <strong>${esc(m.fromName)} ${m.deviceLabel ? `· ${esc(m.deviceLabel)}` : ''}</strong>
                                        <span class="dim">${esc(m.fromWorldName || '')} · ${esc(tStr)}</span>
                                      </div>
                                      <div style="font-size:0.84rem;line-height:1.4;">${esc(m.text)}</div>
                                    </div>`;
                                })
                                .join('')
                        }
                      </div>

                      <!-- Message Input -->
                      <div class="row" style="gap:6px;">
                        <input class="input-field" id="player-dm-input" data-dm-enter-target="${esc(activePeer.id)}" placeholder="Write directly to player ${esc(activePeer.name)} (Enter to send)..." style="flex:1;font-size:0.84rem;padding:8px 11px;" />
                        <button class="btn btn-gold btn-sm" data-send-player-dm="${esc(activePeer.id)}">📨 Send</button>
                      </div>
                    `
                }
              </div>
            </div>

            ${
              outgoingSessions.length > 0
                ? `<div class="dim" style="font-size:0.74rem;margin-top:10px;">
                    Recent invites sent: ${outgoingSessions.map((o) => `<strong>${esc(o.toName)}</strong> (${o.mode === 'coop_2p_network' ? '🎮 2P Co-Op' : '🌍 World'} — ${esc(o.status)})`).join(' · ')}
                  </div>`
                : ''
            }
          `
          : tab === 'rankings'
          ? renderMinigameLeaderboardsContent({
              leaderboards: snapshot?.leaderboards,
              state,
              selectedGame: leaderboardGame,
              myPlayerId,
              myDisplayName
            })
          : tab === 'dates'
          ? `
            <!-- 1. INCOMING PLAYER DATES WAITING FOR YOUR REACTION -->
            ${
              incomingDates.length > 0
                ? `<div class="panel" style="margin-bottom:14px;border-color:var(--gold);background:linear-gradient(135deg, rgba(64,16,44,0.88), rgba(26,11,38,0.9));">
                    <h3 style="margin-bottom:10px;">💋 Incoming Player Dates Waiting For Your Reaction (${incomingDates.length})</h3>
                    <div class="stack" style="gap:10px;">
                      ${incomingDates
                        .map(
                          (d) => `
                          <div class="mini-card stack" style="gap:8px;border-color:var(--crimson-soft);">
                            <div class="between" style="flex-wrap:wrap;gap:6px;">
                              <div>
                                <strong>💋 ${esc(d.fromName)}</strong> invited you to <strong>${esc(d.venue)}</strong>
                                <span class="tag tag-gold" style="margin-left:5px;font-size:0.68rem;">${esc(d.toneLabel)}</span>
                              </div>
                              <span class="tag tag-crimson">⏳ Awaiting Your Reaction</span>
                            </div>
                            ${d.message ? `<div class="vn-quote" style="padding:10px 12px;font-size:0.86rem;">"${esc(d.message)}"</div>` : ''}
                            <input class="input-field" id="pdate-reply-${esc(d.id)}" placeholder="Write an optional reply line back to ${esc(d.fromName)}..." style="font-size:0.8rem;padding:7px 10px;" />
                            <div class="row" style="gap:6px;flex-wrap:wrap;">
                              <button class="btn btn-primary btn-xs" data-pdate-react="${esc(d.id)}:accept_romantic">💋 Accept Romantic Date (+Grace &amp; $300)</button>
                              <button class="btn btn-gold btn-xs" data-pdate-react="${esc(d.id)}:accept_friendly">🥂 Keep It Friendly (+Grace &amp; $220)</button>
                              <button class="btn btn-ghost btn-xs" data-pdate-react="${esc(d.id)}:decline_polite">🌙 Politely Decline (+3 Grace)</button>
                              <button class="btn btn-ghost btn-xs" style="color:#ff8ea8;" data-pdate-react="${esc(d.id)}:block">🚫 Block</button>
                            </div>
                          </div>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }

            <!-- 2. YOUR OUTGOING DATES ON HOLD (NON-BLOCKING!) -->
            ${
              outgoingDates.length > 0
                ? `<div class="panel" style="margin-bottom:14px;border-color:rgba(176,108,255,0.45);">
                    <div class="between" style="flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                      <strong>⏳ Your Dates On Hold (${outgoingDates.length})</strong>
                      <span class="dim" style="font-size:0.74rem;">Keep playing freely — results pop automatically when they log in &amp; react!</span>
                    </div>
                    <div class="stack" style="gap:7px;">
                      ${outgoingDates
                        .map(
                          (d) => `
                          <div class="mini-card between" style="flex-wrap:wrap;gap:8px;">
                            <div>
                              <strong>💋 ${esc(d.toName)}</strong> · <span class="muted">${esc(d.venue)}</span>
                              <span class="tag tag-violet" style="margin-left:5px;font-size:0.66rem;">${esc(d.toneLabel)}</span>
                              ${d.message ? `<div class="dim" style="font-size:0.74rem;margin-top:2px;">"${esc(d.message)}"</div>` : ''}
                            </div>
                            <span class="tag tag-gold">⏳ On Hold</span>
                          </div>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }

            <!-- 3. ALL PLAYERS IN THIS WORLD (ONLINE & OFFLINE — DATE ANYONE!) -->
            <div class="panel panel-gold" style="margin-bottom:14px;">
              <div class="between" style="flex-wrap:wrap;gap:6px;margin-bottom:10px;">
                <div>
                  <strong>🌐 All World Players — Online &amp; Offline (${dateablePlayers.length})</strong>
                  <div class="dim" style="font-size:0.75rem;">You can invite ANY player on a date! Online players can react live; offline players receive it the moment they log in while your game keeps rolling.</div>
                </div>
              </div>
              ${
                dateablePlayers.length === 0
                  ? `<p class="muted" style="font-size:0.82rem;">No other players have joined this world yet — once your wife or friends connect once (even if they log off later!), they stay in your World Directory so you can invite them on dates anytime!</p>`
                  : `<div class="grid-2" style="gap:10px;">
                      ${dateablePlayers
                        .map(
                          (p) => `
                          <div class="mini-card stack" style="gap:8px;border-color:${p.isOnline ? 'rgba(56,211,153,0.45)' : 'var(--border-subtle)'};">
                            <div class="between" style="gap:6px;">
                              <div>
                                <strong>${esc(p.badge || '✦')} ${esc(p.name)}</strong>
                                <span class="tag ${p.isOnline ? 'tag-emerald' : 'tag-violet'}" style="margin-left:5px;font-size:0.65rem;">${p.isOnline ? '🟢 Online' : '🌙 Offline'}</span>
                              </div>
                              <span class="tag tag-gold" style="font-size:0.65rem;">${esc(p.conductLabel || '✨ Grace')}</span>
                            </div>
                            <div class="dim" style="font-size:0.74rem;">
                              ${
                                p.bond
                                  ? `Bond: <strong style="color:var(--gold-soft);">${esc(p.bond.statusLabel)}</strong> · ♥ ${p.bond.chemistry} Chem · 🤝 ${p.bond.trust} Trust (${p.bond.datesCount} date${p.bond.datesCount === 1 ? '' : 's'})`
                                  : `Not dated yet · ${p.isOnline ? `Currently in ${esc(p.currentTab || 'Studio Hub')}` : 'Will react next time they log in!'}`
                              }
                            </div>
                            <div class="row" style="gap:6px;flex-wrap:wrap;">
                              ${
                                p.hasOnHoldDate
                                  ? `<span class="tag tag-violet">⏳ Date Already On Hold</span>`
                                  : `<button class="btn btn-primary btn-xs" data-open-pdate-composer="${esc(p.id)}">💋 Invite ${esc(p.name)} on Date${p.isOnline ? '' : ' (On Hold)'}</button>`
                              }
                              <button class="btn btn-ghost btn-xs" style="color:#ff8ea8;" data-world-block="${esc(p.id)}" data-world-block-name="${esc(p.name)}">🚫 Block</button>
                            </div>
                          </div>`
                        )
                        .join('')}
                    </div>`
              }
            </div>

            ${
              recentDates.length > 0
                ? `<details class="velvet-details">
                    <summary>📜 Recent Player Date Outcomes (${recentDates.length})</summary>
                    <div class="stack" style="gap:7px;margin-top:8px;">
                      ${recentDates
                        .map(
                          (d) => `
                          <div class="mini-card" style="font-size:0.78rem;">
                            <strong>${esc(d.fromName)} ↔ ${esc(d.toName)}</strong> (${esc(d.venue)}): <span style="color:var(--gold-soft);">${esc(d.reaction || d.status)}</span>
                            ${d.replyText ? `<div class="muted" style="margin-top:2px;">"${esc(d.replyText)}"</div>` : ''}
                          </div>`
                        )
                        .join('')}
                    </div>
                  </details>`
                : ''
            }
          `
          : tab === 'ventures'
          ? `
            <!-- Create New Shared OR Independent Venture -->
            <div class="panel panel-gold" style="margin-bottom:14px;padding:14px;">
              <strong style="display:block;margin-bottom:8px;color:var(--gold-soft);">✨ Launch a New Shared or Independent Venture</strong>
              <div class="grid-3" style="gap:8px;margin-bottom:8px;">
                <input class="input-field" id="ven-new-name" placeholder="e.g. Midnight Slam Wrestling / Velvet Events" />
                <select class="input-field" id="ven-new-type">
                  <option value="wrestling">🤼 Pro-Wrestling League</option>
                  <option value="events">🥂 Event Management Co.</option>
                  <option value="musicals">🎭 Musical Production</option>
                  <option value="band">🎸 Live Band / Label</option>
                  <option value="esports">🚀 Esports &amp; Sports Club</option>
                  <option value="shows">🎬 Casting &amp; After-Dark Studio</option>
                  <option value="gamemaker">🎮 Indie Game Studio</option>
                  <option value="custom">✨ Custom Venture</option>
                </select>
                <select class="input-field" id="ven-new-policy">
                  <option value="open">🟢 Open — Anyone Online Can Join</option>
                  <option value="invite">🔒 Invite-Only — Invite Specific Friends</option>
                </select>
              </div>
              <button class="btn btn-gold btn-sm" data-create-venture>🏢 Launch Venture in Live Shared World!</button>
            </div>

            <div class="grid-2">
              <div class="stack" style="gap:8px;">
                <strong style="color:var(--gold-soft);">★ Your Active Ventures (${myVentures.length})</strong>
                ${
                  myVentures.length === 0
                    ? `<p class="muted" style="font-size:0.8rem;">You haven't joined or started a venture yet — create one above or join an open venture on the right!</p>`
                    : myVentures.map((v) => renderVentureCard(v, true)).join('')
                }
              </div>
              <div class="stack" style="gap:8px;">
                <strong style="color:#c4b5fd;">🌐 Other Players' Ventures (${otherVentures.length})</strong>
                <p class="dim" style="font-size:0.74rem;margin-top:-4px;">Independent ventures thriving in the world without you involved (join open ones anytime!):</p>
                ${
                  otherVentures.length === 0
                    ? `<p class="muted" style="font-size:0.8rem;">When other online players start their own Wrestling Leagues, Event Companies, or Clubs, they appear live right here!</p>`
                    : otherVentures.map((v) => renderVentureCard(v, false)).join('')
                }
              </div>
            </div>
          `
          : `
            <div class="grid-2" style="margin-bottom:14px;">
              <!-- Online Players Right Now -->
              <div class="mini-card stack" style="gap:10px;">
                <div class="between">
                  <strong style="color:var(--gold-soft);">🟢 Online Right Now (${online.length})</strong>
                  <span class="dim" style="font-size:0.74rem;">Live presence</span>
                </div>
                <div>
                  <input class="input-field" id="world-invite-msg" placeholder="Optional custom message with your invite..." style="font-size:0.8rem;" />
                </div>
                <div class="stack" style="gap:8px;max-height:260px;overflow-y:auto;">
                  ${online
                    .map(
                      (p) => {
                        const pr = getPlayerPublicRankSummary(snapshot?.leaderboards, p.id);
                        return `
                      <div class="mini-card" style="padding:9px 11px;border-color:${p.isSelf ? 'rgba(56,211,153,0.5)' : 'var(--border-subtle)'};">
                        <div class="between" style="gap:6px;">
                          <div>
                            <strong>${esc(p.badge)} ${esc(p.name)} ${p.isSelf ? '<span class="tag tag-emerald" style="font-size:0.65rem;">You</span>' : ''} ${pr ? `<span class="tag tag-gold" style="font-size:0.64rem;">${esc(pr.label)}</span>` : ''}</strong>
                            <div class="dim" style="font-size:0.72rem;">In ${esc(p.currentTab)} · ${esc(p.conductLabel || p.flowLabel)}</div>
                          </div>
                          ${
                            !p.isSelf
                              ? `<button class="btn btn-ghost btn-xs" style="color:#ff8ea8;" data-world-block="${p.id}" data-world-block-name="${esc(p.name)}" title="Block player">🚫</button>`
                              : ''
                          }
                        </div>
                        ${
                          !p.isSelf
                            ? `<div class="row" style="gap:5px;margin-top:8px;flex-wrap:wrap;">
                                <button class="btn btn-gold btn-xs" data-party-invite="${esc(p.id)}:invite:${esc(p.name)}">📨 Party Invite</button>
                                <button class="btn btn-primary btn-xs" data-party-invite="${esc(p.id)}:join_request:${esc(p.name)}">🤝 Join Game</button>
                                <button class="btn btn-ghost btn-xs" data-open-player-dm="${p.id}">💬 Chat</button>
                                <button class="btn btn-ghost btn-xs" data-open-pdate-composer="${p.id}">💋 Date</button>
                              </div>`
                            : ''
                        }
                      </div>`;
                      }
                    )
                    .join('')}
                </div>
              </div>

              <!-- Continuous Shared World Chronicle -->
              <div class="mini-card stack" style="gap:10px;">
                <strong style="color:var(--gold-soft);">📜 Continuous Shared World Story</strong>
                <div class="row" style="gap:6px;">
                  <input class="input-field" id="world-story-input" placeholder="Add a live moment to the shared world story..." style="flex:1;font-size:0.8rem;" />
                  <button class="btn btn-gold btn-xs" data-world-post-story>Post</button>
                </div>
                <div class="stack" style="gap:7px;max-height:250px;overflow-y:auto;">
                  ${chronicle
                    .map(
                      (entry) => `
                      <div style="padding:7px 9px;border-radius:9px;background:rgba(255,255,255,0.04);border-left:2px solid var(--gold);font-size:0.78rem;">
                        <strong style="color:var(--gold-soft);">${esc(entry.author)}:</strong> ${esc(entry.text)}
                      </div>`
                    )
                    .join('')}
                </div>
              </div>
            </div>

            <!-- Blocked List Management -->
            <details class="velvet-details">
              <summary>🚫 Blocked Users (${blocked.length}) — Manage Safety &amp; Unblock</summary>
              <div class="stack" style="gap:7px;margin-top:10px;">
                ${
                  blocked.length === 0
                    ? `<p class="dim" style="font-size:0.8rem;">No one blocked. Blocking hides a player from your lounge and blocks all their invites server-side.</p>`
                    : blocked
                        .map(
                          (b) => `
                          <div class="mini-card between">
                            <span>🚫 <strong>${esc(b.name)}</strong> <span class="dim">(${esc(b.id)})</span></span>
                            <button class="btn btn-ghost btn-xs" data-world-unblock="${b.id}" data-world-block-name="${esc(b.name)}">Unblock</button>
                          </div>`
                        )
                        .join('')
                }
              </div>
            </details>
          `
      }
    </div>
  `;
}
