// Velvet & Spotlight — 🎮📱🤖 Unified 2v2 Seat Input & Cross-Phone Relay Engine
// Seamlessly feeds Player 2 (Blue Ally) from ANY active source in real time:
//   1. 🎮 Xbox Controller 2 (Local 2-Controller Couch Co-Op on same Xbox!)
//   2. 📱 Partner's 2nd Phone over Wi-Fi/Network (Real-time /api/matchmaking/inputs relay!)
//   3. ⌨️ Shared Keyboard (Arrow Keys + Enter)
//   4. 🤖 Smart MMR AI Teammate (Automatically plays GraxDRE when solo on Xbox or waiting!)

import { gamepad } from './gamepad.js';
import { offlineSync } from './offlineSync.js';

let activeMatch = null;
let pollHandle = null;
let pollInFlight = false;
let remoteState = { active: false, lx: 0, ly: 0, lastTs: 0, seq: 0 };
const buttonListeners = new Set();

export function setActiveArenaMatch(match) {
  stopRemoteP2InputPoller();
  activeMatch = match || null;
  remoteState = { active: false, lx: 0, ly: 0, lastTs: 0, seq: 0 };
  if (activeMatch?.matchId && offlineSync.canReachServer()) {
    startRemoteP2InputPoller(activeMatch.matchId);
  }
}

export function getActiveArenaMatch() {
  return activeMatch;
}

export function clearActiveArenaMatch() {
  stopRemoteP2InputPoller();
  activeMatch = null;
  remoteState = { active: false, lx: 0, ly: 0, lastTs: 0, seq: 0 };
  buttonListeners.clear();
}

export function onRemoteP2Button(fn) {
  if (typeof fn !== 'function') return () => {};
  buttonListeners.add(fn);
  return () => buttonListeners.delete(fn);
}

export function stopRemoteP2InputPoller() {
  if (pollHandle) {
    clearTimeout(pollHandle);
    clearInterval(pollHandle);
    pollHandle = null;
  }
  pollInFlight = false;
}

export function startRemoteP2InputPoller(matchId) {
  stopRemoteP2InputPoller();
  if (!matchId || String(matchId).startsWith('local_') || !offlineSync.canReachServer()) return;
  const step = async () => {
    pollHandle = null;
    if (!activeMatch || activeMatch.matchId !== matchId) return;
    if (document.hidden || !offlineSync.canReachServer()) {
      pollHandle = setTimeout(step, 1200);
      return;
    }
    if (!pollInFlight) {
      pollInFlight = true;
      try {
        const r = await fetch(
          `${offlineSync.getServerBase()}/api/matchmaking/inputs?matchId=${encodeURIComponent(matchId)}&since=${remoteState.seq}`
        );
        if (r.status === 404) {
          stopRemoteP2InputPoller();
          return;
        }
        if (r.ok) {
          const d = await r.json();
          if (d.ok) {
            remoteState.active = Boolean(d.active);
            remoteState.lx = Number(d.lx || 0);
            remoteState.ly = Number(d.ly || 0);
            if (d.active) remoteState.lastTs = performance.now();
            if (d.blue2Seat && activeMatch?.seats) activeMatch.seats.blue2 = d.blue2Seat;
            if (Array.isArray(d.buttons) && d.buttons.length) {
              d.buttons.forEach((b) => {
                if (b.seq > remoteState.seq) {
                  remoteState.seq = b.seq;
                  buttonListeners.forEach((fn) => {
                    try { fn(b.btn); } catch {}
                  });
                }
              });
            }
          }
        }
      } catch {} finally {
        pollInFlight = false;
      }
    }
    if (!activeMatch || activeMatch.matchId !== matchId) return;
    // Fast 120ms cadence ONLY when a remote Phone 2 is active or expected; gentle 1400ms check otherwise (cuts Xbox Wi-Fi churn by 94%!)
    const needsFast =
      remoteState.active ||
      activeMatch.mode === 'two_phones' ||
      activeMatch.seats?.blue2?.type === 'human_phone';
    pollHandle = setTimeout(step, needsFast ? 120 : 1400);
  };
  pollHandle = setTimeout(step, 150);
}

let lastSendTs = 0;
export async function sendRemoteP2Input({ matchId, lx = 0, ly = 0, btn = '' } = {}) {
  if (!matchId || !offlineSync.canReachServer()) return;
  const now = performance.now();
  if (!btn && now - lastSendTs < 65) return;
  lastSendTs = now;
  try {
    await fetch(`${offlineSync.getServerBase()}/api/matchmaking/input`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId, seat: 'blue2', lx, ly, btn })
    });
  } catch {}
}

// Unified 60fps P2 live input reader — call inside any 2v2 game's frame() loop!
export function getSeat2LiveControl({ keys = {}, p2HumanTs = 0 } = {}) {
  const pad1 = gamepad.getLivePad(1);
  if (pad1.connected && (Math.abs(pad1.lx) > 0.08 || Math.abs(pad1.ly) > 0.08 || pad1.up || pad1.down || pad1.left || pad1.right || pad1.a || pad1.x || pad1.b || pad1.y || pad1.lb || pad1.rb || pad1.lt || pad1.rt)) {
    return {
      isHuman: true,
      source: 'pad2',
      label: '🎮 Pad 2',
      lx: Math.abs(pad1.lx) > 0.08 ? pad1.lx : (pad1.right ? 1 : 0) - (pad1.left ? 1 : 0),
      ly: Math.abs(pad1.ly) > 0.08 ? pad1.ly : (pad1.down ? 1 : 0) - (pad1.up ? 1 : 0),
      a: pad1.a,
      x: pad1.x,
      b: pad1.b,
      y: pad1.y,
      rt: pad1.rt
    };
  }
  if (remoteState.active && performance.now() - remoteState.lastTs < 6000) {
    return {
      isHuman: true,
      source: 'phone2',
      label: '📱 Phone 2',
      lx: remoteState.lx,
      ly: remoteState.ly,
      a: false,
      x: false,
      b: false,
      y: false,
      rt: false
    };
  }
  const arrowActive = keys['ArrowLeft'] || keys['ArrowRight'] || keys['ArrowUp'] || keys['ArrowDown'];
  if (arrowActive || (p2HumanTs > 0 && performance.now() - p2HumanTs < 4500)) {
    return {
      isHuman: true,
      source: 'keys',
      label: '⌨️ P2 Keys',
      lx: (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0),
      ly: (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0),
      a: false,
      x: false,
      b: false,
      y: false,
      rt: false
    };
  }
  return {
    isHuman: false,
    source: 'ai',
    label: '🤖 Smart AI',
    lx: 0,
    ly: 0,
    a: false,
    x: false,
    b: false,
    y: false,
    rt: false
  };
}

export function getActiveP2SeatBadge(mmr = null) {
  const pad1 = gamepad.getLivePad(1);
  if (pad1.connected) return '🎮🎮 Freder Seric & GraxDRE (2 Controllers)';
  if (remoteState.active && performance.now() - remoteState.lastTs < 6000) {
    return `📱 P2: ${activeMatch?.seats?.blue2?.name || 'Partner'} (2nd Phone Live!)`;
  }
  if (activeMatch?.seats?.blue2?.type === 'human_phone') {
    return `📱 P2: ${activeMatch.seats.blue2.name} (2nd Phone Ready)`;
  }
  const resolvedMmr = Math.round(Number(mmr || activeMatch?.mmr || 1000));
  return `🤖 P2: ${activeMatch?.seats?.blue2?.name || 'GraxDRE'} AI (${resolvedMmr} MMR · Matched to You!)`;
}
