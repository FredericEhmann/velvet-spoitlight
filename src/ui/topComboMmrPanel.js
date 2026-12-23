// Velvet & Spotlight — 🏆 Top-3 Personal + 🌍 Top-3 All Players MMR Combinations Right-Side Quick-Select Sidebar
// Shared across Hearthstone 2v2, Magic 2v2, Slay the Spire, Velvet Legends MOBA & SC2/WC3 RTS!

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const MEDALS = ['🥇', '🥈', '🥉'];

function renderComboCardHtml(item, idx, { activeComboKey, dataAttr, showPlayerName = false } = {}) {
  const isActive = Boolean(activeComboKey && item.comboKey === activeComboKey);
  const wr = item.matches > 0 ? Math.round(((item.wins || 0) / item.matches) * 100) : null;
  const medal = item.isRanked !== false ? (MEDALS[idx] || `#${idx + 1}`) : '✨';
  const tierIcon = item.rank?.icon || '🏅';
  const tierName = item.rank?.name || 'Ranked';
  return `
    <button type="button"
      class="top3-mmr-card ${isActive ? 'is-active' : ''} ${item.isRanked !== false ? `is-rank-${idx + 1}` : 'is-preset'} ${showPlayerName ? 'is-global-meta' : ''}"
      ${dataAttr}="${esc(item.comboKey)}"
      title="Click to copy & immediately select ${esc(item.comboLabel)} (${Math.round(item.mmr || 1000)} MMR)">
      <div class="top3-mmr-row">
        <span class="top3-mmr-medal">${medal} ${item.isRanked !== false ? `#${idx + 1}` : 'QUICK'}</span>
        <span class="top3-mmr-score">${Math.round(item.mmr || 1000)} <small>MMR</small></span>
      </div>
      ${showPlayerName && item.playerName ? `<div class="top3-mmr-player">${esc(item.playerName)}</div>` : ''}
      <div class="top3-mmr-label">${esc(item.comboLabel)}</div>
      <div class="top3-mmr-meta">
        <span>${esc(tierIcon)} ${esc(tierName)}</span>
        <span>${item.matches > 0 ? `${wr}% WR · ${item.matches}g` : 'Unranked · Tap to Try'}</span>
      </div>
      ${isActive ? '<span class="top3-mmr-active-badge">✓ SELECTED</span>' : ''}
    </button>
  `;
}

export function renderTopComboMmrSidebarHtml({
  combos = [],
  globalCombos = [],
  fallbackCombos = [],
  activeComboKey = '',
  dataAttr = 'data-top-mmr-combo',
  title = '🏆 Your Top 3 MMR Combos',
  subtitle = 'Click any combo to select instantly!'
} = {}) {
  const realList = Array.isArray(combos) ? combos.slice(0, 3) : [];
  const seen = new Set(realList.map((c) => String(c.comboKey || '')));
  const items = realList.map((c, idx) => ({ ...c, isRanked: true, rankIdx: idx }));

  if (items.length < 3 && Array.isArray(fallbackCombos)) {
    for (const fb of fallbackCombos) {
      if (items.length >= 3) break;
      if (!fb?.comboKey || seen.has(fb.comboKey)) continue;
      seen.add(fb.comboKey);
      items.push({
        comboKey: fb.comboKey,
        comboLabel: fb.comboLabel || fb.comboKey,
        mmr: Number(fb.mmr) || 1000,
        matches: 0,
        wins: 0,
        rank: { icon: '✨', name: 'Preset' },
        isRanked: false,
        rankIdx: items.length
      });
    }
  }

  const globalList = Array.isArray(globalCombos) ? globalCombos.slice(0, 3) : [];

  return `
    <aside class="top3-mmr-panel" aria-label="Top 3 Highest MMR Combinations">
      <div class="top3-mmr-head">
        <div class="top3-mmr-title">${esc(title)}</div>
        <div class="top3-mmr-sub">${esc(subtitle)}</div>
      </div>
      <div class="top3-mmr-list">
        ${items.length
          ? items.map((item, idx) => renderComboCardHtml(item, idx, { activeComboKey, dataAttr, showPlayerName: false })).join('')
          : `<div class="muted" style="font-size:0.72rem;padding:10px;text-align:center;">Play matches to rank your Top 3 MMR combos!</div>`}
      </div>
      ${realList.length === 0 ? `<div class="top3-mmr-foot">Finish ranked matches to populate your personal Top 3 MMR here!</div>` : ''}

      ${globalList.length ? `
        <div class="top3-mmr-divider"></div>
        <div class="top3-mmr-head">
          <div class="top3-mmr-title is-global">🌍 Top 3 All Players</div>
          <div class="top3-mmr-sub">Highest-MMR meta combos — click to copy!</div>
        </div>
        <div class="top3-mmr-list">
          ${globalList.map((item, idx) => renderComboCardHtml({ ...item, isRanked: true }, idx, { activeComboKey, dataAttr, showPlayerName: true })).join('')}
        </div>
      ` : ''}
    </aside>
  `;
}
