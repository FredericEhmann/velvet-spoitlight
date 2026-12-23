// Velvet & Spotlight — 📶 Offline Play & Automatic Server Sync Hub UI

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtTime(ts) {
  if (!ts) return 'Not yet synced';
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return 'Recently';
  }
}

export function renderOfflineSyncModal({ status, activeWorldMeta = null, networkInfo = null, state = null, outbox = [] } = {}) {
  const s = status || {};
  const isOnline = Boolean(s.online);
  const unsynced = Number(s.totalUnsynced || 0);
  const wName = activeWorldMeta?.name || s.worldId || 'Velvet Main Universe';
  const swLabel =
    s.swStatus === 'ready'
      ? `✅ Offline App Cache Active${s.swCachedCount ? ` (${s.swCachedCount} files)` : ''}`
      : s.swStatus === 'checking'
      ? '⏳ Registering Offline Cache…'
      : '📱 Local Save Offline Ready (Keep tab open / bookmark on LAN)';

  return `
    <div class="modal-card" style="max-width:800px;">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag ${isOnline ? 'tag-emerald' : 'tag-crimson'}">
            ${s.syncing ? '🔄 SYNCING WITH SERVER…' : isOnline ? '🟢 CONNECTED TO VELVET SERVER' : '✈️ OFFLINE MODE — PLAYING LOCALLY'}
          </span>
          <h2 style="margin-top:6px;">📶 Offline Play &amp; Auto Server Sync</h2>
          <p class="muted" style="font-size:0.84rem;">
            Keep playing anywhere completely offline — every week, date, show, custom character &amp; world decision saves safely on your device and <strong>automatically merges &amp; syncs</strong> as soon as you're back on your server's network!
          </p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <!-- Live Sync Telemetry Card -->
      <div class="mini-card stack" style="margin-bottom:14px;gap:10px;border-color:${isOnline ? 'rgba(56,211,153,0.5)' : 'var(--crimson-soft)'};background:linear-gradient(135deg, rgba(28,14,42,0.9), rgba(16,10,28,0.92));">
        <div class="between" style="flex-wrap:wrap;gap:8px;">
          <div>
            <strong>${esc(activeWorldMeta?.icon || '🌍')} ${esc(wName)}</strong>
            <div class="dim" style="font-size:0.76rem;margin-top:2px;">
              Week ${state?.week || 1} · $${Number(state?.cash || 0).toLocaleString()} · Rep ${state?.reputation || 0} · Server Rev #${s.knownRevision || 0}
            </div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag ${unsynced > 0 ? 'tag-gold' : 'tag-emerald'}">
              ${unsynced > 0 ? `📦 ${unsynced} Unsynced Change${unsynced === 1 ? '' : 's'}` : '✓ All Local Progress Synced'}
            </span>
            <span class="tag tag-violet">🕒 ${esc(fmtTime(s.lastSyncedAt))}</span>
          </div>
        </div>

        <div class="between" style="flex-wrap:wrap;gap:8px;padding-top:6px;border-top:1px solid var(--border-subtle);">
          <span class="muted" style="font-size:0.76rem;">${esc(swLabel)}</span>
          ${s.lastSyncSummary ? `<span style="font-size:0.76rem;color:var(--gold-soft);">${esc(s.lastSyncSummary)}</span>` : ''}
        </div>

        <div class="row" style="gap:8px;flex-wrap:wrap;">
          <button class="btn btn-gold btn-sm" data-sync-now ${s.syncing ? 'disabled' : ''}>🔄 Sync Now</button>
          <button class="btn btn-primary btn-sm" data-open-start-hub="devicesync">📱 Per-Device Sync / Unsync</button>
          <button class="btn ${s.manualOfflineMode ? 'btn-primary' : 'btn-ghost'} btn-sm" data-toggle-offline-mode>
            ${s.manualOfflineMode ? '📶 Reconnect & Auto-Sync!' : '✈️ Play Offline Locally (Sync Later)'}
          </button>
          <button class="btn btn-ghost btn-sm" data-sw-precache>💾 Cache Assets for Offline</button>
        </div>
      </div>

      ${
        outbox.length > 0
          ? `<div class="mini-card stack" style="margin-bottom:14px;gap:6px;border-color:var(--gold);">
              <strong style="color:var(--gold-soft);font-size:0.86rem;">📨 Queued Offline World Actions (${outbox.length}) — Auto-Sends on Reconnect</strong>
              ${outbox
                .slice(0, 5)
                .map((item) => `<div class="dim" style="font-size:0.76rem;">• ${esc(item.label)} <span class="muted">(${esc(fmtTime(item.createdAt))})</span></div>`)
                .join('')}
            </div>`
          : ''
      }

      <div class="grid-2" style="gap:12px;margin-bottom:14px;">
        <!-- Server Network & Manual Direction Controls -->
        <div class="mini-card stack" style="gap:8px;">
          <strong style="color:var(--gold-soft);font-size:0.9rem;">🌐 Home Server Network &amp; Sync Direction</strong>
          <p class="dim" style="font-size:0.74rem;">
            Leave blank to sync with this page's server${networkInfo?.lanUrl ? ` (LAN: <strong>${esc(networkInfo.lanUrl)}</strong>)` : ''}, or enter your home Velvet server URL:
          </p>
          <div class="row" style="gap:6px;">
            <input class="input-field" id="sync-server-url" value="${esc(s.customServerUrl || '')}" placeholder="${esc(networkInfo?.lanUrl || 'http://192.168.178.69:8088')}" style="flex:1;font-size:0.78rem;padding:7px 9px;" />
            <button class="btn btn-ghost btn-xs" data-save-sync-url>💾 Save</button>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px;">
            <button class="btn btn-ghost btn-xs" data-sync-push title="Upload this device's local save to the server">⬆️ Push Local → Server</button>
            <button class="btn btn-ghost btn-xs" data-sync-pull title="Download the latest world save from the server">⬇️ Pull Server → Device</button>
          </div>
        </div>

        <!-- Portable Save Backup Fallback -->
        <div class="mini-card stack" style="gap:8px;">
          <strong style="color:#9cf5d2;font-size:0.9rem;">📦 Offline File Backup &amp; Smart Merge</strong>
          <p class="dim" style="font-size:0.74rem;">
            When you reconnect after playing offline, <strong>Smart Merge</strong> preserves your highest week, cash, bonds, custom cast &amp; world decisions without overwriting your partner's work!
          </p>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px;">
            <button class="btn btn-gold btn-xs" data-export-save-json>📦 Export Local Save (.json)</button>
            <label class="btn btn-ghost btn-xs" style="cursor:pointer;">
              📥 Import Save (.json)
              <input type="file" id="import-save-file" accept=".json,application/json" style="display:none;" />
            </label>
          </div>
        </div>
      </div>

      <div class="dim" style="font-size:0.74rem;">
        💡 <strong>Offline Tip:</strong> While offline, all gameplay, portraits, Web Audio synth SFX, local Web Speech voices, Creator Studio &amp; daily auto-reactions keep working seamlessly. The moment your device rejoins your home server's Wi-Fi, everything syncs automatically!
      </div>
    </div>
  `;
}
