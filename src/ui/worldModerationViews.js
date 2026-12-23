// Velvet & Spotlight — 🛡️ World Guard, Per-World Player Blocking & Action-Level Moderation UI
// Lets every player configure sensible world defaults AND:
//   • Pick WHICH players to block from EACH world individually
//   • Block / Restore ANY specific individual action a person did (neutralizing its world impact!)
//   • Ignore ALL past & future actions of a specific type by a person for your world!

import {
  WORLD_ACTION_TYPES,
  WORLD_POLICY_PRESETS,
  getActionTypeMeta,
  getPolicyPresetDef,
  normActorKey
} from '../engine/worldModeration.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDeltaChips(delta = {}) {
  if (!delta || typeof delta !== 'object') return '';
  const chips = [];
  if (typeof delta.cashDelta === 'number' && delta.cashDelta !== 0) {
    chips.push(`<span class="tag ${delta.cashDelta < 0 ? 'tag-crimson' : 'tag-gold'}" style="font-size:0.62rem;">💵 ${delta.cashDelta > 0 ? '+' : ''}$${delta.cashDelta}</span>`);
  }
  if (typeof delta.repDelta === 'number' && delta.repDelta !== 0) {
    chips.push(`<span class="tag tag-emerald" style="font-size:0.62rem;">⭐ ${delta.repDelta > 0 ? '+' : ''}${delta.repDelta} Rep</span>`);
  }
  if (typeof delta.heatDelta === 'number' && delta.heatDelta !== 0) {
    chips.push(`<span class="tag tag-crimson" style="font-size:0.62rem;">🚨 ${delta.heatDelta > 0 ? '+' : ''}${delta.heatDelta} Heat</span>`);
  }
  if (typeof delta.conscienceDelta === 'number' && delta.conscienceDelta !== 0) {
    chips.push(`<span class="tag tag-violet" style="font-size:0.62rem;">⚖️ ${delta.conscienceDelta > 0 ? '+' : ''}${delta.conscienceDelta} Conscience</span>`);
  }
  return chips.join(' ');
}

function fmtIgnoreBadge(reason) {
  if (reason === 'blocked_specific') return '<span class="tag tag-crimson" style="font-size:0.62rem;">🚫 BLOCKED SPECIFIC ACTION</span>';
  if (reason === 'ignored_by_type') return '<span class="tag tag-violet" style="font-size:0.62rem;">🔕 IGNORED BY PERSON + TYPE</span>';
  if (reason === 'ignored_by_player') return '<span class="tag tag-crimson" style="font-size:0.62rem;">⛔ PLAYER BLOCKED IN WORLD</span>';
  if (reason === 'ignored_by_guest_policy') return '<span class="tag tag-gold" style="font-size:0.62rem;">🔒 IGNORED BY GUEST SHIELD</span>';
  return '<span class="tag tag-emerald" style="font-size:0.62rem;">✓ ACTIVE IN WORLD</span>';
}

export function renderWorldGuardTab(
  state,
  {
    worlds = [],
    onlinePeers = [],
    currentWorldId = 'main',
    guardWorldId = null,
    modSnapshot = null
  } = {}
) {
  const targetWid = guardWorldId || currentWorldId || 'main';
  const targetWorld = (worlds || []).find((w) => w.id === targetWid) || {
    id: targetWid,
    name: modSnapshot?.worldName || targetWid,
    icon: '🌍'
  };
  const mod = modSnapshot?.moderation || {
    policy: 'balanced_coop',
    blockedPlayers: {},
    ignoredActorTypes: {},
    blockedActionIds: [],
    disallowedGuestTypes: []
  };
  const actionLog = modSnapshot?.actionLog || [];
  const blockedEntries = Object.values(mod.blockedPlayers || {});
  const blockedKeySet = new Set(Object.keys(mod.blockedPlayers || {}));
  const ignoredActorEntries = Object.entries(mod.ignoredActorTypes || {}).flatMap(([aKey, rec]) => {
    const aName = typeof rec === 'object' ? rec.actorName || aKey : aKey;
    const types = Array.isArray(rec?.types) ? rec.types : Array.isArray(rec) ? rec : [];
    return types.map((t) => ({ actorKey: aKey, actorName: aName, actionType: t }));
  });
  const disallowedGuestSet = new Set(mod.disallowedGuestTypes || []);
  const activePolicyDef = getPolicyPresetDef(mod.policy);

  // Gather candidate players seen across knownPlayers + onlinePeers + actionLog
  const candidateMap = new Map();
  (modSnapshot?.knownPlayers || []).forEach((p) => {
    if (!p?.name) return;
    const k = normActorKey(p.id, p.name);
    candidateMap.set(k, { key: k, id: p.id || k, name: p.name, online: false });
  });
  (onlinePeers || []).forEach((p) => {
    if (!p?.name || p.isSelf) return;
    const k = normActorKey(p.id, p.name);
    candidateMap.set(k, { key: k, id: p.id || k, name: p.name, online: true });
  });
  actionLog.forEach((a) => {
    if (!a?.actorName) return;
    const k = a.actorKey || normActorKey(a.actorId, a.actorName);
    if (!candidateMap.has(k)) candidateMap.set(k, { key: k, id: a.actorId || k, name: a.actorName, online: false });
  });
  const candidatePlayers = [...candidateMap.values()];

  return `
    <div class="stack" style="gap:12px;">
      <!-- Per-World Selector Bar (Configure Blocks & Action Filters FOR EACH WORLD Individually!) -->
      <div class="mini-card between" style="border-color:rgba(240,184,91,0.58);background:linear-gradient(135deg, rgba(44,16,52,0.92), rgba(16,10,32,0.96));gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-gold">🛡️ WORLD GUARD &amp; ACTION FILTER</span>
            <span class="tag tag-emerald">${activePolicyDef.icon} ${esc(activePolicyDef.label)}</span>
            ${targetWid === currentWorldId ? '<span class="tag tag-violet">★ Current Active World</span>' : ''}
          </div>
          <h3 style="margin-top:5px;">Managing Rules for: ${esc(targetWorld.icon || '🌍')} ${esc(targetWorld.name)}</h3>
          <div class="dim" style="font-size:0.73rem;margin-top:2px;">
            Each world keeps its own independent Player Blocklist, Guest Action Shield, Per-Person Action-Type Ignores &amp; Specific-Action Blocks!
          </div>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          ${(worlds || [])
            .map(
              (w) => `
              <button class="btn ${w.id === targetWid ? 'btn-gold' : 'btn-ghost'} btn-xs" data-wg-select-world="${esc(w.id)}">
                ${esc(w.icon || '🌍')} ${esc(w.name)}
              </button>`
            )
            .join('')}
        </div>
      </div>

      <!-- 1. Default World Policy & Guest Action-Type Toggles -->
      <div class="mini-card stack" style="gap:8px;border-color:rgba(56,211,153,0.45);">
        <strong style="font-size:0.86rem;color:#9cf5d2;">1. World Protection Preset &amp; Guest Action-Type Defaults</strong>
        <div class="grid-3" style="gap:8px;">
          ${WORLD_POLICY_PRESETS.map((pol) => {
            const isSel = mod.policy === pol.id;
            return `
              <button type="button" class="mini-card stack" data-wg-set-policy="${esc(targetWid)}:${esc(pol.id)}" style="text-align:left;cursor:pointer;gap:4px;padding:9px;border-color:${isSel ? '#38d399' : 'var(--border-subtle)'};background:${isSel ? 'rgba(14,48,44,0.85)' : 'rgba(18,9,30,0.76)'};">
                <div class="between" style="gap:4px;">
                  <strong style="font-size:0.8rem;">${pol.icon} ${esc(pol.label)}</strong>
                  ${isSel ? '<span class="tag tag-emerald" style="font-size:0.58rem;">✓ Active</span>' : pol.isDefault ? '<span class="tag tag-gold" style="font-size:0.58rem;">Default</span>' : ''}
                </div>
                <span class="dim" style="font-size:0.68rem;line-height:1.35;">${esc(pol.desc)}</span>
              </button>`;
          }).join('')}
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;margin-top:2px;">
          <span class="dim" style="font-size:0.71rem;">Guest Action-Types in this world (click to allow / ignore for guests):</span>
          ${WORLD_ACTION_TYPES.map((t) => {
            const isBlockedGuest = disallowedGuestSet.has(t.id);
            return `
              <button class="btn ${isBlockedGuest ? 'btn-primary' : 'btn-ghost'} btn-xs" data-wg-toggle-guest-type="${esc(targetWid)}:${esc(t.id)}" style="font-size:0.69rem;padding:3px 8px;">
                ${isBlockedGuest ? '🚫 Ignored:' : '✓ Allowed:'} ${t.icon} ${esc(t.short)}
              </button>`;
          }).join('')}
        </div>
      </div>

      <!-- 2. Per-World Player Blocklist + Per-Person Action-Type Ignore Rules -->
      <div class="grid-2" style="gap:10px;">
        <!-- LEFT: Per-World Blocked Players -->
        <div class="mini-card stack" style="gap:8px;border-color:rgba(224,66,101,0.5);">
          <strong style="font-size:0.86rem;color:#ff9ec4;">2. Players Blocked From "${esc(targetWorld.name)}" (${blockedEntries.length})</strong>
          <div class="row" style="gap:6px;">
            <input id="wg-block-player-input" class="input-field" type="text" maxlength="40" placeholder="Enter player name to block from this world…" style="flex:1;padding:6px 9px;font-size:0.76rem;" />
            <button class="btn btn-primary btn-xs" data-wg-block-custom="${esc(targetWid)}">⛔ Block Player</button>
          </div>
          ${
            blockedEntries.length === 0
              ? `<div class="dim" style="font-size:0.72rem;">No players blocked from this world yet — your default policy keeps it open &amp; ready!</div>`
              : `<div class="stack" style="gap:5px;">
                  ${blockedEntries
                    .map(
                      (b) => `
                      <div class="mini-card between" style="padding:7px 9px;border-color:rgba(224,66,101,0.55);background:rgba(52,14,32,0.72);">
                        <div>
                          <strong style="font-size:0.78rem;">⛔ ${esc(b.name)}</strong>
                          <div class="dim" style="font-size:0.66rem;">${esc(b.reason || 'Blocked from this world')}</div>
                        </div>
                        <button class="btn btn-ghost btn-xs" data-wg-unblock-player="${esc(targetWid)}:${esc(b.key)}:${esc(b.name)}">✓ Unblock</button>
                      </div>`
                    )
                    .join('')}
                </div>`
          }
          ${
            candidatePlayers.filter((c) => !blockedKeySet.has(c.key)).length > 0
              ? `<div style="margin-top:2px;">
                  <div class="dim" style="font-size:0.68rem;margin-bottom:4px;">Known / Recent Players (1-click block for this world):</div>
                  <div class="row" style="gap:5px;flex-wrap:wrap;">
                    ${candidatePlayers
                      .filter((c) => !blockedKeySet.has(c.key))
                      .slice(0, 8)
                      .map(
                        (c) => `
                        <button class="btn btn-ghost btn-xs" data-wg-block-player="${esc(targetWid)}::${esc(c.key)}::${esc(c.name)}" style="font-size:0.68rem;">
                          ${c.online ? '🟢' : '👤'} ${esc(c.name)} · ⛔ Block
                        </button>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </div>

        <!-- RIGHT: Ignore ALL Actions of a Type by a Specific Person -->
        <div class="mini-card stack" style="gap:8px;border-color:rgba(192,132,252,0.5);">
          <strong style="font-size:0.86rem;color:#d8b4fe;">3. Ignore All Actions of a Type by a Person (${ignoredActorEntries.length})</strong>
          <div class="dim" style="font-size:0.7rem;">
            Mute an entire category of actions from one specific person in your world (e.g. ignore all Illegal Ops or Cash Spends by a guest while keeping their Shows &amp; Dates active!).
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <input id="wg-rule-actor" class="input-field" type="text" maxlength="36" placeholder="Person name (e.g. RivalGuest)…" style="flex:1;min-width:120px;padding:6px 8px;font-size:0.74rem;" />
            <select id="wg-rule-type" class="input-field" style="flex:1;min-width:140px;padding:6px 8px;font-size:0.74rem;">
              ${WORLD_ACTION_TYPES.map((t) => `<option value="${esc(t.id)}">${t.icon} ${esc(t.label)}</option>`).join('')}
            </select>
            <button class="btn btn-gold btn-xs" data-wg-add-actor-type="${esc(targetWid)}">🔕 Ignore Type</button>
          </div>
          ${
            ignoredActorEntries.length === 0
              ? `<div class="dim" style="font-size:0.72rem;">No per-person action-type ignores active yet — click "🔕 Ignore All [Type]" on any action below or add one above!</div>`
              : `<div class="stack" style="gap:5px;max-height:150px;overflow-y:auto;">
                  ${ignoredActorEntries
                    .map((r) => {
                      const meta = getActionTypeMeta(r.actionType);
                      return `
                        <div class="mini-card between" style="padding:7px 9px;border-color:rgba(192,132,252,0.52);background:rgba(36,16,56,0.75);">
                          <span style="font-size:0.74rem;">🔕 Ignore ALL <strong>${meta.icon} ${esc(meta.short)}</strong> by <strong>${esc(r.actorName)}</strong></span>
                          <button class="btn btn-ghost btn-xs" data-wg-toggle-actor-type="${esc(targetWid)}::${esc(r.actorKey)}::${esc(r.actorName)}::${esc(r.actionType)}::allow">✓ Re-Allow</button>
                        </div>`;
                    })
                    .join('')}
                </div>`
          }
        </div>
      </div>

      <!-- 4. Live Action Audit Feed — Block ANY Specific Action or Ignore ALL of Its Type by That Person! -->
      <div class="mini-card stack" style="gap:8px;border-color:rgba(240,184,91,0.48);">
        <div class="between" style="flex-wrap:wrap;gap:6px;">
          <div>
            <strong style="font-size:0.88rem;color:var(--gold-soft);">4. World Action Ledger — Block Any Specific Action or Mute Its Type (${actionLog.length})</strong>
            <div class="dim" style="font-size:0.7rem;">Blocking a specific action or muting its type neutralizes its cash/reputation/heat effect on your active world immediately (and can be restored anytime!).</div>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <button class="btn btn-ghost btn-xs" data-wg-demo-action="${esc(targetWid)}:finance" title="Simulate a guest spending studio cash to test live blocking & refund">🧪 Sim Guest Spend (-$500)</button>
            <button class="btn btn-ghost btn-xs" data-wg-demo-action="${esc(targetWid)}:conscience" title="Simulate a guest triggering a risky Shadow Op to test live blocking & heat rollback">🧪 Sim Guest Shadow Op (+10 Heat)</button>
          </div>
        </div>

        ${
          actionLog.length === 0
            ? `<div class="dim" style="font-size:0.76rem;padding:8px 0;">No actions logged in "${esc(targetWorld.name)}" yet. Play normally (spend cash, run shows, switch Save-Slots) or click a "🧪 Sim Guest..." button above to test live action blocking &amp; rollback!</div>`
            : `<div class="stack" style="gap:7px;max-height:290px;overflow-y:auto;">
                ${actionLog
                  .slice(0, 25)
                  .map((act) => {
                    const meta = getActionTypeMeta(act.actionType);
                    const isSpecBlocked = (mod.blockedActionIds || []).includes(act.id);
                    const aRec = (mod.ignoredActorTypes || {})[act.actorKey];
                    const aTypes = Array.isArray(aRec?.types) ? aRec.types : [];
                    const isTypeIgnored = aTypes.includes(act.actionType);
                    const isPlayerBlocked = blockedKeySet.has(act.actorKey);
                    return `
                      <div class="mini-card stack" style="gap:6px;padding:9px 11px;opacity:${act.ignored ? '0.78' : '1'};border-color:${act.ignored ? 'rgba(224,66,101,0.52)' : 'var(--border-subtle)'};background:${act.ignored ? 'rgba(42,14,32,0.68)' : 'rgba(18,9,30,0.82)'};">
                        <div class="between" style="gap:6px;flex-wrap:wrap;">
                          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
                            <span class="tag tag-violet" style="font-size:0.64rem;">${meta.icon} ${esc(meta.short)}</span>
                            <strong style="font-size:0.8rem;">${esc(act.actorName)}</strong>
                            <span style="font-size:0.76rem;color:#eedef0;${act.ignored ? 'text-decoration:line-through;' : ''}">${esc(act.summary)}</span>
                          </div>
                          <div class="row" style="gap:4px;flex-wrap:wrap;">
                            ${fmtDeltaChips(act.delta)}
                            ${fmtIgnoreBadge(act.ignoreReason)}
                          </div>
                        </div>
                        <div class="row" style="gap:5px;flex-wrap:wrap;">
                          <button class="btn ${isSpecBlocked ? 'btn-gold' : 'btn-primary'} btn-xs" data-wg-toggle-action="${esc(targetWid)}::${esc(act.id)}::${isSpecBlocked ? 'restore' : 'block'}">
                            ${isSpecBlocked ? '↩ Restore This Action' : '🚫 Block This Action'}
                          </button>
                          <button class="btn ${isTypeIgnored ? 'btn-gold' : 'btn-ghost'} btn-xs" data-wg-toggle-actor-type="${esc(targetWid)}::${esc(act.actorKey)}::${esc(act.actorName)}::${esc(act.actionType)}::${isTypeIgnored ? 'allow' : 'ignore'}">
                            ${isTypeIgnored ? `✓ Re-Allow ${esc(meta.short)} by ${esc(act.actorName)}` : `🔕 Ignore ALL ${esc(meta.short)} by ${esc(act.actorName)}`}
                          </button>
                          ${
                            isPlayerBlocked
                              ? `<button class="btn btn-ghost btn-xs" data-wg-unblock-player="${esc(targetWid)}:${esc(act.actorKey)}:${esc(act.actorName)}">✓ Unblock ${esc(act.actorName)}</button>`
                              : `<button class="btn btn-ghost btn-xs" data-wg-block-player="${esc(targetWid)}::${esc(act.actorKey)}::${esc(act.actorName)}">⛔ Block ${esc(act.actorName)} From World</button>`
                          }
                        </div>
                      </div>`;
                  })
                  .join('')}
              </div>`
        }
      </div>
    </div>
  `;
}
