// Velvet & Spotlight — 📱 Flexible Per-Device & Per-Player Sync / Unsync Control Center UI
// Standard Default: EVERYTHING syncs 2-way right now across connected devices!
// Customize ANY way you want per device & per player:
//   • 🔄 2-Way Auto (Standard) · ⬆️ Push Only · ⬇️ Pull Only · 🔓 Unsynced
//   • 1-Click Presets (Standard Sync All, Master Push, Mirror Pull, Cozy Bed, Unsync All)
//   • Direct Per-Category ⬆️ Send / ⬇️ Get overrides + Cross-Player Vault Pull!

import {
  DEVICE_SYNC_BUCKETS,
  DEVICE_SYNC_PRESETS,
  SYNC_MODE_META,
  getLocalDeviceId,
  getLocalDeviceLabel,
  getSyncModeMeta,
  normalizeSyncMode
} from '../engine/deviceSync.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtShortTime(ts) {
  if (!ts) return 'Not pushed yet';
  try {
    return new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Synced';
  }
}

export function renderDeviceSyncTab(
  state,
  { selectedPlayerKey = 'p1', snapshot = null, networkInfo = null } = {}
) {
  const pk = selectedPlayerKey === 'p2' ? 'p2' : 'p1';
  const otherPk = pk === 'p2' ? 'p1' : 'p2';
  const p1Name = state.coop?.players?.p1?.name || state.playerName || 'Player 1';
  const p2Name = state.coop?.players?.p2?.name || 'Partner';
  const activePlayerName = pk === 'p2' ? p2Name : p1Name;
  const otherPlayerName = pk === 'p2' ? p1Name : p2Name;
  const myDevId = getLocalDeviceId();
  const devices = snapshot?.devices || [];
  const selfDev = devices.find((d) => d.deviceId === myDevId);
  const myLabel = selfDev?.label || getLocalDeviceLabel();
  const vaultMeta = snapshot?.vaultMeta || {};
  const onlineCount = devices.filter((d) => d.online).length;

  return `
    <div class="stack" style="gap:12px;">
      <!-- Top Header & Standard Everything-Syncs Banner -->
      <div class="mini-card between" style="border-color:rgba(56,211,153,0.58);background:linear-gradient(135deg, rgba(14,48,46,0.94), rgba(24,12,40,0.96));gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-emerald">⭐ STANDARD: EVERYTHING SYNCS 2-WAY LIVE</span>
            <span class="tag tag-gold">🟢 ${onlineCount} Connected · ${devices.length} Total Device${devices.length === 1 ? '' : 's'}</span>
          </div>
          <h3 style="margin-top:5px;">Sync Any Way You Want — Viewing ${pk === 'p2' ? '💎' : '👑'} ${esc(activePlayerName)}</h3>
          <div class="dim" style="font-size:0.73rem;margin-top:2px;">
            By default, <strong>all 6 categories sync automatically right now (🔄 2-Way)</strong> across connected devices. Customize any category on any device to <strong>🔄 2-Way</strong>, <strong>⬆️ Push Only</strong>, <strong>⬇️ Pull Only</strong>, or <strong>🔓 Unsynced</strong>!
          </div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button class="btn ${pk === 'p1' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-ds-select-player="p1">👑 ${esc(p1Name)}</button>
          <button class="btn ${pk === 'p2' ? 'btn-primary' : 'btn-ghost'} btn-sm" data-ds-select-player="p2">💎 ${esc(p2Name)}</button>
        </div>
      </div>

      <!-- This Device Identity + Instant Sync Actions (Push, Pull, or Pull From Partner!) -->
      <div class="mini-card between" style="gap:10px;flex-wrap:wrap;border-color:rgba(240,184,91,0.48);padding:10px 12px;">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <strong style="font-size:0.82rem;color:var(--gold-soft);">This Device:</strong>
          <input id="ds-rename-input" class="input-field" type="text" maxlength="36" value="${esc(myLabel)}" style="width:180px;padding:5px 8px;font-size:0.76rem;" />
          <button class="btn btn-ghost btn-xs" data-ds-rename-self>💾 Rename</button>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button class="btn btn-gold btn-xs" data-ds-push-all="${esc(pk)}" title="Push every category set to 🔄 2-Way or ⬆️ Push Only for ${esc(activePlayerName)}">
            ⬆️ Push Allowed Now
          </button>
          <button class="btn btn-primary btn-xs" data-ds-pull-all="${esc(pk)}" title="Pull every category set to 🔄 2-Way or ⬇️ Pull Only for ${esc(activePlayerName)}">
            ⬇️ Pull Allowed Now
          </button>
          <button class="btn btn-ghost btn-xs" data-ds-pull-other="${esc(pk)}::${esc(otherPk)}" title="Copy ${esc(otherPlayerName)}'s synced vault setup onto this device for ${esc(activePlayerName)}">
            🤝 Copy From ${esc(otherPlayerName)}
          </button>
        </div>
      </div>

      <!-- Connected Devices Matrix (Each with 1-Click Presets + 4-Mode Per-Category Controls!) -->
      ${
        devices.length === 0
          ? `<div class="mini-card dim" style="font-size:0.78rem;">Connecting to device registry…</div>`
          : `<div class="stack" style="gap:10px;">
              ${devices
                .map((dev) => {
                  const isSelf = dev.deviceId === myDevId;
                  const pol = dev.syncPolicies?.[pk] || {};
                  const activeCount = DEVICE_SYNC_BUCKETS.filter((b) => normalizeSyncMode(pol[b.id]) !== 'off').length;
                  const twoWayCount = DEVICE_SYNC_BUCKETS.filter((b) => normalizeSyncMode(pol[b.id]) === 'both').length;
                  const otherDev = devices.find((d) => d.deviceId !== dev.deviceId);
                  return `
                    <div class="mini-card stack" style="gap:9px;padding:12px;border-color:${isSelf ? '#38d399' : dev.online ? 'rgba(240,184,91,0.52)' : 'var(--border-subtle)'};background:${isSelf ? 'linear-gradient(145deg, rgba(16,44,44,0.88), rgba(20,10,34,0.95))' : 'rgba(18,9,30,0.86)'};">
                      <div class="between" style="gap:8px;flex-wrap:wrap;">
                        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
                          <strong style="font-size:0.9rem;">${esc(dev.label || `${dev.icon || '🖥️'} Device`)}</strong>
                          ${isSelf ? '<span class="tag tag-emerald" style="font-size:0.62rem;">★ THIS DEVICE</span>' : ''}
                          <span class="tag ${dev.online ? 'tag-emerald' : 'tag-violet'}" style="font-size:0.62rem;">
                            ${dev.online ? '🟢 Online Now' : '⚪ Recently Connected'}
                          </span>
                          <span class="tag tag-gold" style="font-size:0.62rem;">
                            ${twoWayCount === 6 ? '⭐ 6/6 Full 2-Way Standard' : `${activeCount}/6 Active · ${twoWayCount} 2-Way`} for ${esc(activePlayerName)}
                          </span>
                        </div>
                        <div class="row" style="gap:4px;flex-wrap:wrap;">
                          ${
                            otherDev
                              ? `<button class="btn btn-ghost btn-xs" data-ds-copy-policy="${esc(dev.deviceId)}::${esc(otherDev.deviceId)}::${esc(pk)}" title="Match sync rules from ${esc(otherDev.label)}">📋 Match ${esc(String(otherDev.label || 'Other').slice(0, 14))}</button>`
                              : ''
                          }
                          ${!isSelf && !dev.online ? `<button class="btn btn-ghost btn-xs" data-ds-remove="${esc(dev.deviceId)}" title="Remove offline device">✕</button>` : ''}
                        </div>
                      </div>

                      <!-- 1-Click Sync Style Presets for This Device & Player -->
                      <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
                        <span class="dim" style="font-size:0.68rem;">Quick Style:</span>
                        ${DEVICE_SYNC_PRESETS.map(
                          (pr) => `
                          <button type="button" class="btn ${pr.isDefault && twoWayCount === 6 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-ds-preset="${esc(dev.deviceId)}::${esc(pk)}::${esc(pr.id)}" title="${esc(pr.desc)}" style="font-size:0.67rem;padding:3px 7px;">
                            ${pr.icon} ${esc(pr.label)}
                          </button>`
                        ).join('')}
                      </div>

                      <!-- 6 Granular Category Cards (Pick Exact Mode: 🔄 2-Way | ⬆️ Push | ⬇️ Pull | 🔓 Off + Direct Send/Get!) -->
                      <div class="grid-3" style="gap:7px;">
                        ${DEVICE_SYNC_BUCKETS.map((b) => {
                          const modeId = normalizeSyncMode(pol[b.id]);
                          const m = getSyncModeMeta(modeId);
                          const vm = vaultMeta[b.id];
                          return `
                            <div class="mini-card stack" style="gap:5px;padding:8px 9px;border-color:${m.border};background:${m.bg};">
                              <div class="between" style="gap:4px;flex-wrap:wrap;">
                                <strong style="font-size:0.78rem;color:#f6eef8;">${b.icon} ${esc(b.short)}</strong>
                                <button type="button" class="tag ${m.cls}" data-ds-toggle="${esc(dev.deviceId)}::${esc(pk)}::${esc(b.id)}" style="font-size:0.58rem;cursor:pointer;border:1px solid currentColor;" title="Click to cycle: 🔄 2-Way → ⬆️ Push Only → ⬇️ Pull Only → 🔓 Unsynced">
                                  ${m.short}
                                </button>
                              </div>
                              <div class="dim" style="font-size:0.64rem;line-height:1.3;">${esc(b.desc)}</div>

                              <!-- Direct 4-Mode Selector Chips -->
                              <div class="row" style="gap:3px;flex-wrap:wrap;">
                                ${['both', 'push', 'pull', 'off']
                                  .map((mid) => {
                                    const mm = SYNC_MODE_META[mid];
                                    const active = modeId === mid;
                                    return `<button type="button" class="btn ${active ? 'btn-gold' : 'btn-ghost'} btn-xs" data-ds-mode="${esc(dev.deviceId)}::${esc(pk)}::${esc(b.id)}::${mid}" style="padding:1px 6px;font-size:0.62rem;min-height:unset;" title="${esc(mm.label)}">${mm.icon}</button>`;
                                  })
                                  .join('')}
                                ${
                                  isSelf
                                    ? `<span style="margin-left:auto;display:inline-flex;gap:3px;">
                                         <button type="button" class="btn btn-ghost btn-xs" data-ds-send-one="${esc(pk)}::${esc(b.id)}" style="padding:1px 6px;font-size:0.62rem;min-height:unset;" title="Send ONLY ${esc(b.short)} to vault right now (even if unsynced)">⬆️ Send</button>
                                         <button type="button" class="btn btn-ghost btn-xs" data-ds-get-one="${esc(pk)}::${esc(b.id)}" style="padding:1px 6px;font-size:0.62rem;min-height:unset;" title="Pull ONLY ${esc(b.short)} from vault right now">⬇️ Get</button>
                                       </span>`
                                    : ''
                                }
                              </div>

                              <span style="font-size:0.61rem;color:${vm ? '#ffd996' : '#9c8aa6'};">
                                ${vm ? `Vault: ${esc(fmtShortTime(vm.updatedAt))} (${esc(vm.updatedByLabel || 'Device')})` : 'Vault: Ready to auto-sync'}
                              </span>
                            </div>`;
                        }).join('')}
                      </div>
                    </div>`;
                })
                .join('')}
            </div>`
      }

      <!-- Connect Xbox / Phone / Tablet Quick Links -->
      ${
        networkInfo?.lanUrl
          ? `<div class="mini-card between" style="gap:8px;flex-wrap:wrap;border-color:rgba(167,139,250,0.42);padding:9px 12px;">
              <span class="dim" style="font-size:0.73rem;">➕ Open on Xbox or Phone — connects automatically with ⭐ Standard All-Synced defaults:</span>
              <div class="row" style="gap:5px;flex-wrap:wrap;">
                <button class="btn btn-ghost btn-xs" data-copy-text="${esc(networkInfo.xboxUrl || `${networkInfo.lanUrl}/xbox`)}">📺 Copy Xbox Link</button>
                <button class="btn btn-ghost btn-xs" data-copy-text="${esc(networkInfo.lanUrl)}">📱 Copy Phone P1 Link</button>
                <button class="btn btn-ghost btn-xs" data-copy-text="${esc(networkInfo.joinP2Url || `${networkInfo.lanUrl}/p2`)}">💎 Copy Partner P2 Link</button>
              </div>
            </div>`
          : ''
      }
    </div>
  `;
}
