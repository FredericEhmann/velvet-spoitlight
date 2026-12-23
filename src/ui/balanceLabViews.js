// Velvet & Spotlight — 📊⚖️ LIVE BALANCE & TELEMETRY LAB OVERLAY
// Standalone non-disruptive modal overlay for inspecting version-differentiated statistics
// across Slay the Spire & Hearthstone 2v2 (Cards, Relics, Hero Powers, Enemies, Potions, Heroes, Tokens)
// and monitoring the Ultra-Slow Automatic Rebalancing Engine (which NEVER mutates mid-run/mid-match!).

import {
  BALANCE_PACE_PRESETS,
  getBalanceAnalyticsSummary,
  resetAutoBalanceOverrides,
  updateAutoBalanceSettings
} from '../engine/autoBalanceTelemetry.js';

const OVERLAY_ID = 'velvet-balance-lab-overlay';

let labState = {
  gameId: 'spire',
  category: 'card',
  versionFilter: 'all', // 'all' | 'current' | 'patched'
  sortBy: 'drift',      // 'drift' | 'wr_desc' | 'wr_asc' | 'used_desc' | 'used_asc'
  search: '',
  activeRunSnapshot: null
};

let escHandler = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtPct(v) {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return `${Math.round(v * 1000) / 10}%`;
}

function fmtTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function getCategoryTabs(gameId) {
  if (gameId === 'hearthstone') {
    return [
      { id: 'card', label: '🃏 Cards' },
      { id: 'hero_power', label: '⚡ Hero Powers' },
      { id: 'hero', label: '🦸 Heroes' },
      { id: 'enemy', label: '😈 Enemies (MMR)' },
      { id: 'token', label: '🐾 Tokens' },
      { id: 'patch_log', label: '📜 Auto-Patch Log' }
    ];
  }
  return [
    { id: 'card', label: '🃏 Cards (Base / +)' },
    { id: 'relic', label: '💎 Relics' },
    { id: 'enemy', label: '👹 Enemies (Act/Tier)' },
    { id: 'potion', label: '🧪 Potions' },
    { id: 'hero', label: '✨ Heroes' },
    { id: 'patch_log', label: '📜 Auto-Patch Log' }
  ];
}

function renderDriftBar(drift, status) {
  if (status === 'archived') {
    return `<span style="font-size:0.68rem;color:#94a3b8;">Archived version</span>`;
  }
  const clamped = Math.max(-1, Math.min(1, Number(drift) || 0));
  const pct = Math.round(Math.abs(clamped) * 50);
  const left = clamped < 0 ? `${50 - pct}%` : '50%';
  const col = clamped < -0.05 ? '#fb7185' : clamped > 0.05 ? '#4ade80' : '#94a3b8';
  const lbl = clamped < -0.02
    ? `Nerf ${Math.round(Math.abs(clamped) * 100)}%`
    : clamped > 0.02
    ? `Buff +${Math.round(clamped * 100)}%`
    : '0% (Steady)';
  return `
    <div style="display:flex;flex-direction:column;gap:2px;min-width:98px;" title="Slow drift meter: reaches ±100% after many consistent games before applying a tiny ±1 micro-adjustment on the NEXT new run/match.">
      <div style="position:relative;height:7px;border-radius:999px;background:rgba(255,255,255,0.1);overflow:hidden;">
        <div style="position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(255,255,255,0.35);"></div>
        <div style="position:absolute;left:${left};top:0;bottom:0;width:${pct}%;background:${col};border-radius:999px;"></div>
      </div>
      <span style="font-size:0.64rem;color:${col};font-weight:700;text-align:center;">${lbl}</span>
    </div>
  `;
}

function renderStatusBadge(row) {
  const styles = {
    balanced: 'background:rgba(34,197,94,0.16);color:#86efac;border:1px solid rgba(34,197,94,0.4);',
    overpowered: 'background:rgba(244,63,94,0.2);color:#fda4af;border:1px solid rgba(244,63,94,0.45);',
    underpowered: 'background:rgba(56,189,248,0.18);color:#7dd3fc;border:1px solid rgba(56,189,248,0.45);',
    cooldown: 'background:rgba(168,85,247,0.2);color:#d8b4fe;border:1px solid rgba(168,85,247,0.45);',
    archived: 'background:rgba(148,163,184,0.14);color:#cbd5e1;border:1px solid rgba(148,163,184,0.3);',
    gathering: 'background:rgba(250,204,21,0.14);color:#fde68a;border:1px solid rgba(250,204,21,0.35);'
  };
  return `<span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:0.65rem;font-weight:800;white-space:nowrap;${styles[row.status] || styles.gathering}">${esc(row.statusLabel)}</span>`;
}

function renderPatchLog(summary) {
  const log = summary.patchLog || [];
  if (!log.length) {
    return `
      <div class="mini-card" style="text-align:center;padding:28px;color:#cbd5e1;">
        <div style="font-size:1.8rem;margin-bottom:6px;">🐢⚖️</div>
        <strong>No Auto-Balance Micro-Patches Applied Yet</strong>
        <p class="muted" style="font-size:0.78rem;margin:6px auto 0;max-width:520px;">
          The ultra-slow rebalancer gathers high-confidence versioned data across many completed runs/matches before making a gentle ±1 or ±3% tweak — and changes <strong>only</strong> apply to brand-new runs/matches, never mid-game!
        </p>
      </div>`;
  }
  return `
    <div class="stack" style="gap:7px;padding-right:4px;">
      ${log
        .map((p) => {
          const isBuff = p.direction === 'buff';
          const isReset = p.direction === 'reset';
          const bdr = isReset ? 'rgba(148,163,184,0.45)' : isBuff ? 'rgba(74,222,128,0.5)' : 'rgba(251,113,133,0.5)';
          const tagCls = isReset ? 'tag-violet' : isBuff ? 'tag-emerald' : 'tag-crimson';
          const dirLbl = isReset ? '↩️ RESET' : isBuff ? '▲ MICRO-BUFF' : '▼ MICRO-NERF';
          return `
            <div class="mini-card" style="padding:9px 12px;border-color:${bdr};background:rgba(16,12,28,0.85);">
              <div class="between" style="gap:8px;flex-wrap:wrap;align-items:center;">
                <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
                  <span class="tag tag-gold" style="font-size:0.64rem;">Patch v${p.patchVersion}</span>
                  <span class="tag ${tagCls}" style="font-size:0.64rem;">${dirLbl}</span>
                  <strong style="color:#fff5fa;font-size:0.84rem;">${esc(p.name)}</strong>
                  ${p.variant && p.variant !== 'all' ? `<span class="tag" style="font-size:0.62rem;">${esc(p.variant)}</span>` : ''}
                  ${!isReset ? `<span class="tag tag-violet" style="font-size:0.62rem;">v${p.fromRev} → v${p.toRev}</span>` : ''}
                </div>
                <span class="dim" style="font-size:0.68rem;">${esc(fmtTime(p.at))}</span>
              </div>
              <div style="margin-top:5px;font-size:0.78rem;color:#fef08a;font-weight:700;">${esc(p.diffText)}</div>
              <div class="dim" style="margin-top:2px;font-size:0.71rem;">${esc(p.reason)} · <em>Applies to newly started runs/matches only</em></div>
            </div>`;
        })
        .join('')}
    </div>`;
}

function renderDataTable(summary) {
  const cat = labState.category;
  const q = (labState.search || '').trim().toLowerCase();
  let rows = (summary.buckets || []).filter((b) => b.category === cat);
  if (labState.versionFilter === 'current') rows = rows.filter((b) => b.isCurrentRev);
  else if (labState.versionFilter === 'patched') rows = rows.filter((b) => b.rev > 0 || b.currentRev > 0);
  if (q) {
    rows = rows.filter(
      (b) =>
        String(b.name || '').toLowerCase().includes(q) ||
        String(b.entityId || '').toLowerCase().includes(q) ||
        String(b.variantLabel || '').toLowerCase().includes(q) ||
        String(b.statFingerprint || '').toLowerCase().includes(q)
    );
  }

  const sortBy = labState.sortBy;
  rows.sort((a, b) => {
    if (sortBy === 'drift') return Math.abs(b.drift || 0) - Math.abs(a.drift || 0) || (b.games - a.games);
    if (sortBy === 'wr_desc') return (b.smoothWR ?? -1) - (a.smoothWR ?? -1) || (b.games - a.games);
    if (sortBy === 'wr_asc') return (a.smoothWR ?? 9) - (b.smoothWR ?? 9) || (b.games - a.games);
    if (sortBy === 'used_desc') return (b.played + b.picked + b.encounters) - (a.played + a.picked + a.encounters);
    if (sortBy === 'used_asc') return (a.played + a.picked + a.encounters) - (b.played + b.picked + b.encounters);
    return 0;
  });

  if (!rows.length) {
    return `
      <div class="mini-card" style="text-align:center;padding:28px;color:#cbd5e1;">
        <div style="font-size:1.7rem;margin-bottom:6px;">📊</div>
        <strong>No Versioned Telemetry Recorded For This Category Yet</strong>
        <p class="muted" style="font-size:0.78rem;margin:6px auto 0;max-width:520px;">
          Finish a ${summary.gameId === 'spire' ? 'Slay the Spire run' : 'Hearthstone 2v2 match'} and every card, ${summary.gameId === 'spire' ? 'relic, potion, enemy, and hero' : 'hero power, hero, enemy MMR tier, and token'} version will appear here automatically!
        </p>
      </div>`;
  }

  const isEnemy = cat === 'enemy';
  const isSpire = summary.gameId === 'spire';

  return `
    <div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.1);border-radius:10px;background:rgba(10,8,20,0.72);">
      <table style="width:100%;border-collapse:collapse;font-size:0.74rem;text-align:left;">
        <thead>
          <tr style="background:#1b132b;color:#fde68a;border-bottom:1px solid rgba(250,204,21,0.3);">
            <th style="padding:8px 10px;">Entity &amp; Version</th>
            <th style="padding:8px 8px;">Stats Snapshot</th>
            <th style="padding:8px 8px;">${isEnemy ? 'Fights / Turns' : 'Usage (Pick / Play)'}</th>
            <th style="padding:8px 8px;">${isEnemy ? 'Player WR vs Foe' : 'Winrate (Raw / Adj)'}</th>
            <th style="padding:8px 8px;">${isEnemy ? 'Avg HP Drained' : 'Avg Impact'}</th>
            <th style="padding:8px 8px;">Status</th>
            <th style="padding:8px 10px;text-align:center;">Slow Drift</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .slice(0, 140)
            .map((r) => {
              const wrCol = r.smoothWR === null ? '#cbd5e1' : r.smoothWR >= 0.56 ? '#86efac' : r.smoothWR <= 0.44 ? '#fda4af' : '#fef08a';
              const usageCell = isEnemy
                ? `<strong>${r.encounters}</strong> fights · ~${r.encounters ? Math.round((r.totalTurns / r.encounters) * 10) / 10 : 0}t`
                : [
                    r.offered > 0 ? `Pick <strong>${r.picked}/${r.offered}</strong> (${fmtPct(r.pickRate)})` : r.picked > 0 ? `Picked <strong>${r.picked}×</strong>` : '',
                    r.drawn > 0 ? `Play <strong>${r.played}/${r.drawn}</strong> (${fmtPct(r.playRate)})` : r.played > 0 ? `Used <strong>${r.played}×</strong>` : '',
                    r.unplayedDraws > 0 ? `<span style="color:#fda4af;">Unplayed ${r.unplayedDraws}</span>` : '',
                    !r.offered && !r.drawn && !r.played ? `${r.gamesInDeck} games` : ''
                  ].filter(Boolean).join('<br/>');

              let impactCell = '—';
              if (isEnemy) {
                const avgDrain = r.encounters > 0 ? Math.round((r.totalPartyHpLost / r.encounters) * 10) / 10 : 0;
                impactCell = `<strong style="color:#fda4af;">-${avgDrain} HP</strong>/fight`;
              } else if (cat === 'card') {
                const denom = Math.max(1, r.played || r.gamesInDeck);
                const bits = [];
                if (r.totalDmg > 0) bits.push(`⚔️${Math.round(r.totalDmg / denom)}`);
                if (r.totalBlock > 0) bits.push(`🛡️${Math.round(r.totalBlock / denom)}`);
                if (r.totalHeal > 0) bits.push(`💚${Math.round(r.totalHeal / denom)}`);
                if (isSpire && r.gamesInDeck > 0) bits.push(`F${Math.round((r.totalFloors / r.gamesInDeck) * 10) / 10}`);
                impactCell = bits.join(' · ') || `${r.gamesInDeck} runs`;
              } else if (isSpire && r.gamesInDeck > 0) {
                impactCell = `Avg Floor <strong>${Math.round((r.totalFloors / r.gamesInDeck) * 10) / 10}</strong>`;
              } else if (r.totalDmg > 0 && r.gamesInDeck > 0) {
                impactCell = `⚔️${Math.round(r.totalDmg / r.gamesInDeck)} dmg/g`;
              }

              return `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);background:${r.isCurrentRev ? 'transparent' : 'rgba(15,23,42,0.45)'};">
                  <td style="padding:7px 10px;">
                    <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
                      <span style="font-size:0.95rem;">${esc(r.icon || '✨')}</span>
                      <strong style="color:#fff5fa;">${esc(r.name)}</strong>
                      <span style="padding:1px 6px;border-radius:6px;font-size:0.62rem;font-weight:800;background:rgba(139,92,246,0.22);color:#e9d5ff;border:1px solid rgba(168,85,247,0.35);">${esc(r.variantLabel || r.variant)}</span>
                      <span style="padding:1px 6px;border-radius:6px;font-size:0.62rem;font-weight:800;background:${r.rev > 0 ? 'rgba(250,204,21,0.2)' : 'rgba(148,163,184,0.16)'};color:${r.rev > 0 ? '#fde047' : '#cbd5e1'};">v${r.rev}${r.isCurrentRev ? '' : ' (old)'}</span>
                    </div>
                  </td>
                  <td style="padding:7px 8px;color:#cbd5e1;font-size:0.7rem;">${esc(r.statFingerprint || '—')}</td>
                  <td style="padding:7px 8px;color:#e2e8f0;font-size:0.7rem;line-height:1.35;">${usageCell}</td>
                  <td style="padding:7px 8px;white-space:nowrap;">
                    <strong style="color:${wrCol};">${fmtPct(r.rawWR)}</strong>
                    <div style="font-size:0.64rem;color:#94a3b8;">Adj ${fmtPct(r.smoothWR)} · ${r.wins}W-${r.losses}L</div>
                  </td>
                  <td style="padding:7px 8px;color:#e2e8f0;font-size:0.71rem;">${impactCell}</td>
                  <td style="padding:7px 8px;">${renderStatusBadge(r)}</td>
                  <td style="padding:7px 10px;">${renderDriftBar(r.drift, r.status)}</td>
                </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    </div>`;
}

function renderBalanceLabDom() {
  const overlay = document.getElementById(OVERLAY_ID);
  if (!overlay) return;
  const summary = getBalanceAnalyticsSummary(labState.gameId);
  const tabs = getCategoryTabs(labState.gameId);
  if (!tabs.some((t) => t.id === labState.category)) {
    labState.category = tabs[0].id;
  }

  const snap = labState.activeRunSnapshot;
  const showLockBanner = Boolean(snap && snap.gameId === labState.gameId);

  overlay.innerHTML = `
    <div style="width:min(1120px,96vw);margin:auto 0;border-radius:16px;border:1.5px solid rgba(250,204,21,0.62);background:linear-gradient(160deg, rgba(22,15,38,0.99), rgba(10,8,20,0.99));box-shadow:0 24px 70px rgba(0,0,0,0.82);padding:16px 18px;color:#f8fafc;">
      <!-- Top Header -->
      <div class="between" style="gap:10px;flex-wrap:wrap;margin-bottom:10px;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-gold">📊 LIVE TELEMETRY &amp; AUTO-BALANCE LAB</span>
            <span class="tag tag-violet">Live Patch v${summary.patchVersion}</span>
            <span class="tag ${summary.settings.enabled ? 'tag-emerald' : 'tag-crimson'}">${summary.settings.enabled ? '⚖️ Auto-Rebalance ON' : '⏸️ Auto-Rebalance PAUSED'}</span>
          </div>
          <h2 style="margin:5px 0 2px;font-size:1.18rem;color:#fff5fa;">Versioned Card, Relic &amp; Enemy Analytics + Ultra-Slow Rebalancer</h2>
          <p class="muted" style="margin:0;font-size:0.74rem;">Every card variant (Base / + / Enchanted / Side), relic stack, enemy Act &amp; MMR tier, and balance revision (v0, v1…) is tracked separately. Changes are ultra-slow and <strong>never</strong> alter a run or match in progress.</p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="blab-close-btn">✕ Close [Esc]</button>
      </div>

      ${
        showLockBanner
          ? `<div class="mini-card" style="padding:7px 12px;margin-bottom:10px;border-color:rgba(74,222,128,0.55);background:rgba(16,42,32,0.75);font-size:0.75rem;color:#bbf7d0;">
              🔒 <strong>Mid-Game Protection Active:</strong> Your current ${labState.gameId === 'spire' ? 'Spire Run' : 'Hearthstone Match'} is frozen at <strong>Patch v${snap.patchVersion || 0}</strong>. Any auto-rebalance tweaks or setting changes will apply <strong>only when you start a brand-new ${labState.gameId === 'spire' ? 'run' : 'match'}</strong>.
            </div>`
          : ''
      }

      <!-- Game Switcher & Ultra-Slow Controls -->
      <div class="mini-card between" style="padding:8px 12px;margin-bottom:10px;gap:10px;flex-wrap:wrap;background:rgba(30,20,48,0.72);">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn ${labState.gameId === 'spire' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-blab-game="spire">🏰 Slay the Spire</button>
          <button type="button" class="btn ${labState.gameId === 'hearthstone' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-blab-game="hearthstone">🃏 Hearthstone 2v2</button>
        </div>
        <div class="row" style="gap:7px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn ${summary.settings.enabled ? 'btn-primary' : 'btn-ghost'} btn-xs" id="blab-toggle-enabled">
            ${summary.settings.enabled ? '✅ Auto-Rebalance: ON' : '⏸️ Auto-Rebalance: OFF'}
          </button>
          <select id="blab-pace-select" style="background:#161028;color:#fef08a;border:1px solid rgba(250,204,21,0.45);border-radius:8px;padding:4px 8px;font-size:0.73rem;font-weight:700;">
            ${Object.values(BALANCE_PACE_PRESETS)
              .map((p) => `<option value="${esc(p.id)}" ${summary.settings.pace === p.id ? 'selected' : ''}>${esc(p.label)}</option>`)
              .join('')}
          </select>
          <button type="button" class="btn btn-ghost btn-xs" id="blab-reset-overrides" title="Reset balance deltas back to vanilla for future runs/matches (keeps statistics)">↩️ Reset Overrides</button>
        </div>
      </div>

      <!-- KPI Overview Row -->
      <div class="grid-4" style="gap:8px;margin-bottom:10px;">
        <div class="mini-card" style="padding:8px 10px;">
          <div class="dim" style="font-size:0.66rem;">Completed ${labState.gameId === 'spire' ? 'Runs' : 'Matches'}</div>
          <div style="font-size:1.05rem;font-weight:900;color:#fef08a;">${summary.completedGames} <small style="font-size:0.7rem;color:#94a3b8;">(${summary.wins}W-${summary.losses}L)</small></div>
        </div>
        <div class="mini-card" style="padding:8px 10px;">
          <div class="dim" style="font-size:0.66rem;">Rolling Baseline WR</div>
          <div style="font-size:1.05rem;font-weight:900;color:#86efac;">${fmtPct(summary.baselineWR)}</div>
        </div>
        <div class="mini-card" style="padding:8px 10px;">
          <div class="dim" style="font-size:0.66rem;">Tracked Version Buckets</div>
          <div style="font-size:1.05rem;font-weight:900;color:#c4b5fd;">${summary.totalVersionedBuckets}</div>
        </div>
        <div class="mini-card" style="padding:8px 10px;">
          <div class="dim" style="font-size:0.66rem;">Auto-Balanced Entities</div>
          <div style="font-size:1.05rem;font-weight:900;color:#fda4af;">${summary.activeOverridesCount} <small style="font-size:0.7rem;color:#94a3b8;">(Patch v${summary.patchVersion})</small></div>
        </div>
      </div>

      <!-- Category Tabs -->
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:9px;">
        ${tabs
          .map((t) => `<button type="button" class="btn ${labState.category === t.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-blab-cat="${esc(t.id)}">${t.label}</button>`)
          .join('')}
      </div>

      ${
        labState.category !== 'patch_log'
          ? `
            <div class="row" style="gap:7px;flex-wrap:wrap;margin-bottom:9px;align-items:center;">
              <input id="blab-search-input" type="text" value="${esc(labState.search)}" placeholder="🔍 Search card, relic, enemy, Act, or variant..." style="flex:1;min-width:200px;background:#120d22;color:#f8fafc;border:1px solid rgba(255,255,255,0.2);border-radius:8px;padding:5px 10px;font-size:0.75rem;" />
              <select id="blab-ver-filter" style="background:#120d22;color:#e2e8f0;border:1px solid rgba(255,255,255,0.2);border-radius:8px;padding:5px 8px;font-size:0.73rem;">
                <option value="all" ${labState.versionFilter === 'all' ? 'selected' : ''}>All Versions (Differentiated)</option>
                <option value="current" ${labState.versionFilter === 'current' ? 'selected' : ''}>Current Version Only</option>
                <option value="patched" ${labState.versionFilter === 'patched' ? 'selected' : ''}>Auto-Patched Only</option>
              </select>
              <select id="blab-sort-select" style="background:#120d22;color:#e2e8f0;border:1px solid rgba(255,255,255,0.2);border-radius:8px;padding:5px 8px;font-size:0.73rem;">
                <option value="drift" ${labState.sortBy === 'drift' ? 'selected' : ''}>Sort: Closest to Rebalance</option>
                <option value="wr_desc" ${labState.sortBy === 'wr_desc' ? 'selected' : ''}>Sort: Winrate High → Low</option>
                <option value="wr_asc" ${labState.sortBy === 'wr_asc' ? 'selected' : ''}>Sort: Winrate Low → High</option>
                <option value="used_desc" ${labState.sortBy === 'used_desc' ? 'selected' : ''}>Sort: Most Used</option>
                <option value="used_asc" ${labState.sortBy === 'used_asc' ? 'selected' : ''}>Sort: Least Used</option>
              </select>
            </div>
            ${renderDataTable(summary)}
          `
          : renderPatchLog(summary)
      }
    </div>
  `;

  overlay.querySelector('#blab-close-btn')?.addEventListener('click', closeBalanceLabOverlay);
  overlay.querySelectorAll('[data-blab-game]').forEach((b) => {
    b.addEventListener('click', () => {
      labState.gameId = b.getAttribute('data-blab-game') || 'spire';
      labState.category = 'card';
      renderBalanceLabDom();
    });
  });
  overlay.querySelectorAll('[data-blab-cat]').forEach((b) => {
    b.addEventListener('click', () => {
      labState.category = b.getAttribute('data-blab-cat') || 'card';
      renderBalanceLabDom();
    });
  });
  overlay.querySelector('#blab-toggle-enabled')?.addEventListener('click', () => {
    updateAutoBalanceSettings({ enabled: !summary.settings.enabled });
    renderBalanceLabDom();
  });
  overlay.querySelector('#blab-pace-select')?.addEventListener('change', (ev) => {
    updateAutoBalanceSettings({ pace: ev.target.value });
    renderBalanceLabDom();
  });
  overlay.querySelector('#blab-reset-overrides')?.addEventListener('click', () => {
    if (typeof window !== 'undefined' && !window.confirm(`Reset ${labState.gameId === 'spire' ? 'Slay the Spire' : 'Hearthstone 2v2'} auto-balance overrides to vanilla for future runs/matches? (Your collected statistics stay intact, and any current active game is unaffected.)`)) {
      return;
    }
    resetAutoBalanceOverrides(labState.gameId, { clearStats: false });
    renderBalanceLabDom();
  });
  overlay.querySelector('#blab-search-input')?.addEventListener('input', (ev) => {
    labState.search = ev.target.value || '';
    const pos = ev.target.selectionStart || labState.search.length;
    renderBalanceLabDom();
    const inp = document.getElementById('blab-search-input');
    if (inp) {
      inp.focus();
      try { inp.setSelectionRange(pos, pos); } catch {}
    }
  });
  overlay.querySelector('#blab-ver-filter')?.addEventListener('change', (ev) => {
    labState.versionFilter = ev.target.value || 'all';
    renderBalanceLabDom();
  });
  overlay.querySelector('#blab-sort-select')?.addEventListener('change', (ev) => {
    labState.sortBy = ev.target.value || 'drift';
    renderBalanceLabDom();
  });
}

export function openBalanceLabOverlay({ gameId = 'spire', activeRunSnapshot = null, category = null } = {}) {
  if (typeof document === 'undefined' || !document.body) return;
  labState.gameId = gameId === 'hearthstone' ? 'hearthstone' : 'spire';
  labState.activeRunSnapshot = activeRunSnapshot || null;
  if (category) labState.category = category;

  let overlay = document.getElementById(OVERLAY_ID);
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(6,4,14,0.82);backdrop-filter:blur(6px);display:flex;align-items:flex-start;justify-content:center;padding:12px 12px 32px;overflow-y:auto;-webkit-overflow-scrolling:touch;';
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) closeBalanceLabOverlay();
    });
    document.body.appendChild(overlay);
  }
  if (!escHandler) {
    escHandler = (ev) => {
      if (ev.key === 'Escape' && document.getElementById(OVERLAY_ID)) {
        ev.stopPropagation();
        closeBalanceLabOverlay();
      }
    };
    window.addEventListener('keydown', escHandler, true);
  }
  renderBalanceLabDom();
}

export function closeBalanceLabOverlay() {
  const overlay = document.getElementById(OVERLAY_ID);
  if (overlay) overlay.remove();
  if (escHandler) {
    window.removeEventListener('keydown', escHandler, true);
    escHandler = null;
  }
}
