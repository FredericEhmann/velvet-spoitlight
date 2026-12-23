// Velvet & Spotlight — 🤝 Online Team Co-Op Minigame Engine (Zero 1v1!)
// Whenever you play online with other people in your world, EVERY minigame automatically runs
// as a Cooperative Team Game: shared team score, shared Synergy Goal, live teammate boosts,
// and 1-tap Jump-In Co-Op from anywhere in the world!

import { worldPortal } from './worldPortal.js';
import { offlineSync } from './offlineSync.js';
import { worldPresence } from './worldPresence.js';
import { getActivePartyContext } from './partyManager.js';
import { gamepad } from './gamepad.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Strict Consent-Based Co-Op Context:
// On PC, you play Solo + AI UNLESS you are in an ACCEPTED Online Party OR explicitly using 2 local players on this device!
export function getOnlineCoopContext(state, myNameOverride = '') {
  const pCtx = getActivePartyContext(state);
  const isOnlineCoop = pCtx.inOnlineParty;
  const localCoopOn = !isOnlineCoop && pCtx.localPlayers >= 2;
  const coopActive = isOnlineCoop || localCoopOn;
  const gpCount = gamepad?.getCount ? gamepad.getCount() : 0;
  const twoControllers = gpCount >= 2;
  const rawP1State = String(state?.coop?.players?.p1?.name || state?.playerName || 'Freder Seric').trim() || 'Freder Seric';
  const rawP2State = String(state?.coop?.players?.p2?.name || 'GraxDRE').trim() || 'GraxDRE';
  // With 2 Controllers connected, ALWAYS display Freder Seric playing together with GraxDRE!
  // In Local Couch 2P Co-Op, Controller 1 is ALWAYS P1 and Controller 2 is ALWAYS P2!
  let p1Name = twoControllers
    ? 'Freder Seric'
    : localCoopOn
    ? rawP1State
    : (myNameOverride || worldPresence.getDisplayName(rawP1State));
  let p2Name = twoControllers
    ? 'GraxDRE'
    : isOnlineCoop
    ? (pCtx.otherPartyMembers[0]?.name || 'Party Mate')
    : localCoopOn
    ? rawP2State
    : (pCtx.aiCompanion?.name || rawP2State);
  p1Name = String(p1Name || 'Player 1').trim() || 'Player 1';
  p2Name = String(p2Name || 'Partner').trim() || 'Partner';
  if (p1Name.toLowerCase() === p2Name.toLowerCase()) {
    if (rawP1State.toLowerCase() !== p2Name.toLowerCase()) {
      p1Name = rawP1State;
    } else if (rawP2State.toLowerCase() !== p1Name.toLowerCase()) {
      p2Name = rawP2State;
    } else {
      p1Name = `${p1Name} (P1)`;
      p2Name = `${p2Name} (P2)`;
    }
  }
  const totalTeamCount = pCtx.humanCount;
  const matchTeamSize = pCtx.teamSize;
  const teamBonusPct = totalTeamCount >= 3 ? 35 : totalTeamCount === 2 ? 25 : 0;

  return {
    coop: coopActive,
    isOnlineCoop,
    localCoopOn,
    isAiAllyMode: !coopActive,
    p1Name,
    p2Name,
    teammates: pCtx.otherPartyMembers,
    totalTeamCount,
    matchTeamSize,
    extraOpponents: pCtx.extraOpponents,
    formatLabel: pCtx.formatLabel,
    teamBonusPct,
    aiCompanion: pCtx.aiCompanion,
    teamNamesLabel: isOnlineCoop
      ? [p1Name, ...pCtx.otherPartyMembers.slice(0, 5).map((t) => t.name)].join(' + ')
      : localCoopOn
      ? `${p1Name} + ${p2Name}`
      : p1Name
  };
}

let activePollHandle = null;
let lastSeenPulseSeq = 0;
let currentSession = null;

export function getActiveOnlineCoopSession() {
  return currentSession;
}

export function stopOnlineCoopMgSession() {
  if (activePollHandle) {
    clearInterval(activePollHandle);
    activePollHandle = null;
  }
}

export async function startOrJoinOnlineCoopMg({
  gameId,
  gameTitle,
  charId = '',
  playerName = 'Player',
  onUpdate = null,
  onIncomingBoost = null
} = {}) {
  stopOnlineCoopMgSession();
  lastSeenPulseSeq = 0;
  currentSession = null;

  if (!offlineSync.canReachServer()) return null;
  const wid = worldPortal.getActiveWorldId();
  try {
    const resp = await fetch(`${offlineSync.getServerBase()}/api/world/coop_mg/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...worldPortal.getAuthHeaders() },
      body: JSON.stringify({
        worldId: wid,
        worldToken: worldPortal.getToken(),
        playerId: worldPresence.playerId,
        playerName,
        gameId,
        gameTitle,
        charId,
        joinExisting: true
      })
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data.ok || !data.session) return null;
    currentSession = data.session;
    lastSeenPulseSeq = currentSession.seq || 0;
    if (typeof onUpdate === 'function') onUpdate(currentSession);

    let pollInFlight = false;
    activePollHandle = setInterval(async () => {
      if (pollInFlight || !offlineSync.canReachServer()) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      pollInFlight = true;
      try {
        const r = await fetch(
          `${offlineSync.getServerBase()}/api/world/coop_mg/state?world=${encodeURIComponent(wid)}&playerId=${encodeURIComponent(worldPresence.playerId)}`,
          { headers: worldPortal.getAuthHeaders() }
        );
        if (!r.ok) return;
        const d = await r.json();
        if (!d.ok || !d.session) return;
        currentSession = d.session;
        const newPulses = (d.session.pulses || []).filter(
          (p) => p.seq > lastSeenPulseSeq && p.fromId !== worldPresence.playerId
        );
        if (d.session.seq > lastSeenPulseSeq) lastSeenPulseSeq = d.session.seq;
        if (typeof onUpdate === 'function') onUpdate(d.session);
        if (newPulses.length && typeof onIncomingBoost === 'function') {
          newPulses.forEach((p) => onIncomingBoost(p, d.session));
        }
      } catch {} finally {
        pollInFlight = false;
      }
    }, 1200);

    return currentSession;
  } catch {
    return null;
  }
}

export async function sendOnlineCoopPulse({
  playerName = 'Teammate',
  kind = 'boost',
  points = 14,
  label = ''
} = {}) {
  if (!currentSession || !offlineSync.canReachServer()) return null;
  const wid = worldPortal.getActiveWorldId();
  try {
    const resp = await fetch(`${offlineSync.getServerBase()}/api/world/coop_mg/pulse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...worldPortal.getAuthHeaders() },
      body: JSON.stringify({
        worldId: wid,
        worldToken: worldPortal.getToken(),
        playerId: worldPresence.playerId,
        playerName,
        kind,
        points,
        label: label || `⚡ ${playerName} sent a Co-Op Team Synergy Boost (+${points})!`
      })
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (data.ok && data.session) {
      currentSession = data.session;
      return data.session;
    }
    return null;
  } catch {
    return null;
  }
}

// In-minigame cooperative team bar (rendered automatically in EVERY minigame!)
export function renderOnlineCoopTeamBarHtml(ctx = null) {
  const c = ctx || getOnlineCoopContext(null);
  if (!c.coop) return '';
  const pct = Math.min(100, Math.round(((currentSession?.teamScore || 0) / (currentSession?.teamGoal || 100)) * 100));
  return `
    <div class="mg-online-coop-bar" data-online-coop-bar>
      <div class="row" style="gap:7px;align-items:center;flex-wrap:wrap;flex:1;min-width:0;">
        <span class="tag tag-emerald" style="font-size:0.66rem;white-space:nowrap;">
          ${c.isOnlineCoop ? `🌐 ONLINE TEAM CO-OP (${c.totalTeamCount}P · ZERO 1v1!)` : '🤝 TEAM CO-OP (+25% SYNERGY!)'}
        </span>
        <span style="font-size:0.76rem;color:#e6fff6;">
          Same Team: <strong data-online-coop-names>${esc(c.teamNamesLabel)}</strong> · Bonus <strong>+${c.teamBonusPct}%</strong>
        </span>
      </div>
      <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="dim" style="font-size:0.68rem;">Team Goal:</span>
          <div style="width:94px;height:8px;border-radius:99px;background:rgba(255,255,255,0.12);overflow:hidden;border:1px solid rgba(56,211,153,0.45);">
            <div data-online-coop-fill style="width:${pct}%;height:100%;background:linear-gradient(90deg, #38d399, #f0b85b);transition:width 0.25s ease;"></div>
          </div>
          <strong data-online-coop-score style="font-size:0.74rem;color:#9cf5d2;">${currentSession?.teamScore || 0}/${currentSession?.teamGoal || 100}</strong>
        </div>
        <button type="button" class="btn btn-gold btn-xs" data-online-coop-boost title="Send a live Co-Op Team Assist Boost to all teammates [T]">
          ⚡ Team Boost [T]
        </button>
      </div>
    </div>
  `;
}

// Floating top-of-screen banner shown to OTHER online players in the same world when someone launches a minigame!
export function renderActiveOnlineCoopBannerHtml(session, myPlayerId) {
  if (!session || session.status !== 'active') return '';
  if (session.hostId === myPlayerId) return '';
  const memberNames = (session.members || []).map((m) => m.name).join(', ') || session.hostName;
  return `
    <div class="incoming-invite-banner" style="border-color:rgba(56,211,153,0.75);background:linear-gradient(135deg, rgba(14,52,48,0.96), rgba(26,12,44,0.96));">
      <div style="flex:1;min-width:210px;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <span class="tag tag-emerald">🤝 LIVE ONLINE CO-OP MINIGAME (SAME TEAM · NO 1v1!)</span>
          <span class="tag tag-gold">Team Score: ${session.teamScore}/${session.teamGoal}</span>
        </div>
        <div style="font-size:0.86rem;color:#f0fff9;margin-top:4px;">
          <strong>${esc(session.hostName)}</strong> is playing <strong>${esc(session.gameTitle)}</strong> cooperatively! Team: ${esc(memberNames)}
        </div>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        <button class="btn btn-gold btn-sm" data-quick-coop-boost="${esc(session.sessionId)}">⚡ Send Live Boost (+16)</button>
        <button class="btn btn-primary btn-sm" data-join-coop-mg="${esc(session.gameId)}:${esc(session.charId || '')}">🎮 Join Same Team!</button>
      </div>
    </div>
  `;
}
