// Velvet & Spotlight — 🏆 Public Per-Minigame MMR Leaderboards & Co-Player Rankings UI
// Shows public rankings for EVERY minigame (plus Empire tasks & Overall Avg),
// live player MMRs, and every co-player's current leaderboard position!

import {
  TASK_MMR_CATALOG,
  getAllTaskMmrs,
  getMmrDeviceMeta,
  getPlayerMmrByDeviceSummary,
  getTaskComboMmrList
} from '../engine/difficulty.js';
import { getPlayerPersonaDef } from '../engine/state.js';

export const MINIGAME_LB_IDS = [
  'arcade_wow_3d',
  'arcade_fifa_3d',
  'arcade_gt_3d',
  'arcade_f1_3d',
  'velvet_spire',
  'arcade_magic_2v2',
  'arcade_hearthstone_2v2',
  'arcade_moba',
  'arcade_tetris',
  'arcade_jewels',
  'arcade_wordle',
  'arcade_dust2',
  'arcade_zerg_2v2',
  'arcade_mario_maker',
  'arcade_ilonggo_lingo',
  'arcade_vase_smasher',
  'arcade_bug_bomber',
  'arcade_mvc2',
  'arcade_contra',
  'arcade_paperio',
  'arcade_brick_breaker',
  'arcade_element_td',
  'arcade_legion_td',
  'arcade_clash_royale',
  'arcade_chess_2v2',
  'arcade_sudoku_2v2',
  'arcade_chore_2v2',
  'arcade_soulcalibur_3d',
  'arcade_petty_ungodliness',
  'arcade_creature_crush',
  'arcade_tennis',
  'karaoke',
  'casting',
  'event',
  'musical',
  'romance'
];
export const EMPIRE_LB_IDS = ['mygm', 'shows', 'gamemaker', 'esports', 'sports'];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rankMedal(rank) {
  if (rank === 1) return '🥇 #1';
  if (rank === 2) return '🥈 #2';
  if (rank === 3) return '🥉 #3';
  return `#${rank}`;
}

// Local offline fallback builder if server hasn't responded yet or player is offline
export function buildFallbackLeaderboards(state, { myPlayerId = 'local_p1', myDisplayName = '' } = {}) {
  const p1Name = myDisplayName || state?.playerName || 'Player 1';
  const p1All = getAllTaskMmrs(state, 'p1');
  const p2All = state?.coop?.enabled ? getAllTaskMmrs(state, 'p2') : null;
  const p2Name = `${state?.coop?.players?.p2?.name || 'Partner'} (Co-Op P2)`;
  const p1Char = getPlayerPersonaDef(state, 'p1');
  const p2Char = getPlayerPersonaDef(state, 'p2');

  const byGame = {};
  const rankByPlayer = {};
  p1All.forEach((t, idx) => {
    const rows = [
      {
        id: myPlayerId,
        name: p1Name,
        badge: '👑',
        charId: p1Char?.id || '',
        charName: p1Char?.name || 'Studio Founder',
        charPortrait: p1Char?.portrait || '',
        charRole: p1Char?.role || 'Agency Boss',
        deviceLabel: `${t.deviceIcon || '🖥️'} ${t.deviceLabel || 'PC'}`,
        worldName: state?.studioName || 'Local Studio',
        worldIcon: '🌟',
        isOnline: true,
        isSelf: true,
        mmr: t.mmr,
        matches: t.matches,
        wins: t.wins,
        peak: t.peak,
        bestPct: t.bestPct || 0,
        lastDelta: t.lastDelta || 0,
        rankIcon: t.rank.icon,
        rankLabel: t.rank.label,
        rankCls: t.rank.cls
      }
    ];
    if (p2All && p2All[idx]) {
      const t2 = p2All[idx];
      rows.push({
        id: `${myPlayerId}:p2`,
        name: p2Name,
        badge: '💎',
        charId: p2Char?.id || '',
        charName: p2Char?.name || 'Studio Founder',
        charPortrait: p2Char?.portrait || '',
        charRole: p2Char?.role || 'Co-Founder',
        deviceLabel: 'Co-Op P2',
        worldName: state?.studioName || 'Local Studio',
        worldIcon: '🌟',
        isOnline: true,
        isSelf: false,
        mmr: t2.mmr,
        matches: t2.matches,
        wins: t2.wins,
        peak: t2.peak,
        bestPct: t2.bestPct || 0,
        lastDelta: t2.lastDelta || 0,
        rankIcon: t2.rank.icon,
        rankLabel: t2.rank.label,
        rankCls: t2.rank.cls
      });
    }
    rows.sort((a, b) => b.mmr - a.mmr || b.bestPct - a.bestPct || a.name.localeCompare(b.name));
    rows.forEach((r, i) => {
      r.rank = i + 1;
      r.totalPlayers = rows.length;
      if (!rankByPlayer[r.id]) rankByPlayer[r.id] = { byGame: {} };
      rankByPlayer[r.id].byGame[t.taskId] = {
        rank: i + 1,
        total: rows.length,
        mmr: r.mmr,
        rankIcon: r.rankIcon,
        rankLabel: r.rankLabel
      };
    });
    byGame[t.taskId] = rows;
  });

  const makeOverall = (id, name, badge, all, isSelf, charDef) => {
    const mgs = all.filter((x) => MINIGAME_LB_IDS.includes(x.taskId));
    const avg = Math.round(mgs.reduce((a, b) => a + b.mmr, 0) / Math.max(1, mgs.length));
    const best = [...mgs].sort((a, b) => b.mmr - a.mmr)[0];
    return {
      id,
      name,
      badge,
      charId: charDef?.id || '',
      charName: charDef?.name || 'Studio Founder',
      charPortrait: charDef?.portrait || '',
      charRole: charDef?.role || (isSelf ? 'Agency Boss' : 'Co-Founder'),
      deviceLabel: isSelf ? 'Local' : 'Co-Op P2',
      worldName: state?.studioName || 'Local Studio',
      worldIcon: '🌟',
      isOnline: true,
      isSelf,
      mmr: avg,
      matches: mgs.reduce((a, b) => a + b.matches, 0),
      wins: mgs.reduce((a, b) => a + b.wins, 0),
      bestGame: best?.taskId || 'karaoke',
      bestGameMmr: best?.mmr || 1000,
      rankIcon: best?.rank?.icon || '🥈',
      rankLabel: best?.rank?.label || 'Silver',
      rankCls: best?.rank?.cls || 'tag-gold'
    };
  };

  const overall = [makeOverall(myPlayerId, p1Name, '👑', p1All, true, p1Char)];
  if (p2All) overall.push(makeOverall(`${myPlayerId}:p2`, p2Name, '💎', p2All, false, p2Char));
  overall.sort((a, b) => b.mmr - a.mmr);
  overall.forEach((r, i) => {
    r.rank = i + 1;
    r.totalPlayers = overall.length;
    if (!rankByPlayer[r.id]) rankByPlayer[r.id] = { byGame: {} };
    rankByPlayer[r.id].overallRank = i + 1;
    rankByPlayer[r.id].overallTotal = overall.length;
    rankByPlayer[r.id].overallMmr = r.mmr;
    rankByPlayer[r.id].overallRankIcon = r.rankIcon;
    rankByPlayer[r.id].overallRankLabel = r.rankLabel;
  });

  return { byGame, overall, rankByPlayer, totalPlayers: overall.length };
}

export function getPlayerPublicRankSummary(leaderboards, playerId, gameId = null) {
  const rp = leaderboards?.rankByPlayer?.[playerId];
  if (!rp) return null;
  if (gameId && rp.byGame?.[gameId]) {
    const g = rp.byGame[gameId];
    return {
      rank: g.rank,
      total: g.total,
      mmr: g.mmr,
      rankIcon: g.rankIcon,
      rankLabel: g.rankLabel,
      label: `🏆 #${g.rank}/${g.total} · ${g.mmr} MMR`
    };
  }
  if (rp.overallRank) {
    return {
      rank: rp.overallRank,
      total: rp.overallTotal || 1,
      mmr: rp.overallMmr || 1000,
      rankIcon: rp.overallRankIcon || '🥈',
      rankLabel: rp.overallRankLabel || 'Silver',
      label: `🏆 #${rp.overallRank}/${rp.overallTotal || 1} · ${rp.overallMmr || 1000} MMR`
    };
  }
  return null;
}

export function renderMinigameLeaderboardsContent({
  leaderboards,
  state,
  selectedGame = 'karaoke',
  myPlayerId = '',
  myDisplayName = ''
} = {}) {
  const lb =
    leaderboards && leaderboards.overall && leaderboards.overall.length > 0
      ? leaderboards
      : buildFallbackLeaderboards(state, { myPlayerId, myDisplayName });

  const isOverall = selectedGame === 'overall';
  const rows = isOverall ? lb.overall || [] : lb.byGame?.[selectedGame] || [];
  const selectedMeta = isOverall
    ? { icon: '🌟', label: `Overall Minigame Average MMR (All ${MINIGAME_LB_IDS.length} Minigames)`, short: 'Overall Avg' }
    : TASK_MMR_CATALOG[selectedGame] || TASK_MMR_CATALOG.karaoke;

  const activeDev = getMmrDeviceMeta();
  const perDeviceForSelected = !isOverall ? getPlayerMmrByDeviceSummary(state, selectedGame, 'p1') : [];
  const comboMmrsForSelected = !isOverall ? getTaskComboMmrList(state, selectedGame, 'p1', activeDev.key) : [];

  return `
    <!-- 0. Separate Per-Device MMR Breakdown (PC vs Xbox vs Phone vs Tablet!) -->
    <div class="mini-card between" style="margin-bottom:${comboMmrsForSelected.length ? '8px' : '12px'};gap:8px;flex-wrap:wrap;border-color:rgba(56,189,248,0.55);background:rgba(12,24,42,0.88);padding:9px 12px;">
      <div style="font-size:0.78rem;color:#bae6fd;">
        <strong>📡 Separate Per-Device MMR</strong> — Active: <span class="tag tag-gold" style="font-size:0.68rem;">${activeDev.icon} ${activeDev.label}</span>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        ${(perDeviceForSelected.length ? perDeviceForSelected : getPlayerMmrByDeviceSummary(state, 'arcade_moba', 'p1'))
          .map((d) => {
            const isCur = d.deviceKey === activeDev.key;
            return `<span class="tag ${isCur ? 'tag-gold' : ''}" style="font-size:0.68rem;">${d.deviceIcon} ${d.deviceLabel}: <strong>${d.mmr}</strong> ${d.rank.icon}</span>`;
          })
          .join('')}
      </div>
    </div>
    ${
      comboMmrsForSelected.length
        ? `<div class="mini-card stack" style="margin-bottom:12px;gap:6px;border-color:rgba(192,132,252,0.55);background:rgba(28,12,48,0.88);padding:9px 12px;">
            <div style="font-size:0.76rem;color:#e9d5ff;">
              <strong>🎭 Separate Class / Hero / Race Combo MMR (${activeDev.icon} ${activeDev.label} · ${esc(selectedMeta.short)})</strong>
            </div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              ${comboMmrsForSelected
                .slice(0, 12)
                .map(
                  (cm) =>
                    `<span class="tag ${cm.rank.cls}" style="font-size:0.68rem;">${esc(cm.comboLabel)}: <strong>${cm.mmr}</strong> ${cm.rank.icon} <span class="dim">(${cm.wins}W/${cm.matches}G)</span></span>`
                )
                .join('')}
            </div>
          </div>`
        : ''
    }

    <!-- 1. All Minigames Quick Overview Strip (See Every Minigame's #1 Leader + Character + Your Live Place!) -->
    <div style="margin-bottom:14px;">
      <div class="between" style="margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <strong style="color:var(--gold-soft);font-size:0.9rem;">🎮 Public Minigame Leaderboards — All ${MINIGAME_LB_IDS.length} Minigames (${lb.totalPlayers || rows.length} Ranked Player${(lb.totalPlayers || rows.length) === 1 ? '' : 's'})</strong>
        <button class="btn btn-xs ${isOverall ? 'btn-gold' : 'btn-ghost'}" data-lb-game="overall">🌟 Overall Minigame Avg</button>
      </div>
      <div class="grid-3" style="gap:8px;">
        ${MINIGAME_LB_IDS.map((gid) => {
          const meta = TASK_MMR_CATALOG[gid];
          const gRows = lb.byGame?.[gid] || [];
          const leader = gRows[0];
          const me = gRows.find((r) => r.id === myPlayerId || r.isSelf);
          const active = selectedGame === gid;
          const leaderCharShort = leader?.charName ? leader.charName.split(' ')[0] : '';
          return `
            <button class="mini-card" data-lb-game="${gid}" style="text-align:left;cursor:pointer;padding:9px 11px;border-color:${active ? 'var(--gold)' : 'var(--border-subtle)'};background:${active ? 'linear-gradient(135deg, rgba(64,20,56,0.9), rgba(24,10,38,0.9))' : 'rgba(18,9,28,0.82)'};">
              <div class="between" style="gap:6px;">
                <strong style="font-size:0.84rem;">${meta.icon} ${esc(meta.short)}</strong>
                ${me ? `<span class="tag ${me.rank === 1 ? 'tag-gold' : 'tag-emerald'}" style="font-size:0.65rem;">You ${rankMedal(me.rank)}</span>` : ''}
              </div>
              <div class="dim" style="font-size:0.71rem;margin-top:4px;">
                ${leader ? `🥇 ${esc(leader.name)}${leaderCharShort ? ` <span style="color:#ffd996;">(🎭 ${esc(leaderCharShort)})</span>` : ''} · <strong>${leader.mmr}</strong>` : 'No matches yet'}
              </div>
              ${me ? `<div class="muted" style="font-size:0.69rem;margin-top:2px;">Your MMR: <strong>${me.mmr}</strong> (${me.rankIcon} ${esc(me.rankLabel)})</div>` : ''}
            </button>`;
        }).join('')}
      </div>
    </div>

    <!-- Optional Empire / Studio Task MMR Filter Pills -->
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px;align-items:center;">
      <span class="dim" style="font-size:0.72rem;">Empire &amp; Studio Rankings:</span>
      ${EMPIRE_LB_IDS.map((eid) => {
        const meta = TASK_MMR_CATALOG[eid];
        return `<button class="btn btn-xs ${selectedGame === eid ? 'btn-gold' : 'btn-ghost'}" data-lb-game="${eid}">${meta.icon} ${esc(meta.short)}</button>`;
      }).join('')}
    </div>

    <!-- 2. Full Ranked Table for the Selected Minigame / Task -->
    <div class="panel panel-gold" style="padding:14px;">
      <div class="between" style="flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <span class="tag tag-gold">🏆 PUBLIC STANDINGS</span>
          <h3 style="margin-top:5px;">${selectedMeta.icon} ${esc(selectedMeta.label)}</h3>
        </div>
        <span class="dim" style="font-size:0.76rem;">Sorted by live Elo MMR · Updates in real time across all worlds</span>
      </div>

      <div class="stack" style="gap:7px;">
        ${
          rows.length === 0
            ? `<p class="muted" style="font-size:0.84rem;">No players ranked in this minigame yet — play a round to claim 🥇 #1!</p>`
            : rows
                .map((r) => {
                  const isMe = r.id === myPlayerId || r.isSelf;
                  const deltaStr =
                    r.lastDelta && r.lastDelta !== 0
                      ? `<span class="tag ${r.lastDelta > 0 ? 'tag-emerald' : 'tag-crimson'}" style="font-size:0.64rem;">${r.lastDelta > 0 ? '+' : ''}${r.lastDelta}</span>`
                      : '';
                  const charAvatarHtml = r.charPortrait
                    ? `<img src="${esc(r.charPortrait)}" alt="${esc(r.charName || 'Character')}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;object-position:top;border:1.5px solid var(--gold);flex-shrink:0;" />`
                    : `<span style="width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(240,184,91,0.16);border:1.5px solid rgba(240,184,91,0.55);font-size:0.95rem;flex-shrink:0;">✦</span>`;
                  const charDisplay = r.charName || 'Studio Founder';
                  return `
                    <div class="mini-card between" style="flex-wrap:wrap;gap:8px;padding:10px 12px;border-color:${isMe ? 'var(--gold)' : r.rank === 1 ? 'rgba(240,184,91,0.55)' : 'var(--border-subtle)'};background:${isMe ? 'linear-gradient(135deg, rgba(64,20,54,0.88), rgba(24,10,38,0.9))' : 'rgba(20,10,32,0.84)'};">
                      <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
                        <span class="tag ${r.rank === 1 ? 'tag-gold' : r.rank === 2 ? 'tag-violet' : r.rank === 3 ? 'tag-emerald' : ''}" style="min-width:58px;justify-content:center;font-weight:800;">
                          ${rankMedal(r.rank)}
                        </span>
                        ${charAvatarHtml}
                        <div>
                          <div class="row" style="gap:5px;align-items:center;flex-wrap:wrap;">
                            <strong>${r.isOnline ? '🟢' : '🌙'} ${esc(r.badge)} ${esc(r.name)}</strong>
                            ${isMe ? '<span class="tag tag-emerald" style="font-size:0.64rem;">You</span>' : ''}
                            <span class="tag tag-violet" style="font-size:0.66rem;">🎭 ${esc(charDisplay)}${r.charRole ? ` · ${esc(r.charRole)}` : ''}</span>
                            <span class="dim" style="font-size:0.7rem;">${esc(r.deviceLabel)} · ${esc(r.worldIcon)} ${esc(r.worldName)}</span>
                          </div>
                          <div class="dim" style="font-size:0.72rem;margin-top:2px;">
                            ${
                              isOverall
                                ? `Best Minigame: ${TASK_MMR_CATALOG[r.bestGame]?.icon || '🎤'} ${esc(TASK_MMR_CATALOG[r.bestGame]?.short || r.bestGame)} (${r.bestGameMmr} MMR) · ${r.wins}W / ${r.matches} Played`
                                : `Best Score: <strong>${r.bestPct || 0}%</strong> · ${r.wins}W / ${r.matches} Played · Peak ${r.peak || r.mmr} MMR`
                            }
                          </div>
                        </div>
                      </div>
                      <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
                        ${deltaStr}
                        <span class="tag ${r.rankCls || 'tag-gold'}" style="font-size:0.76rem;">
                          ${r.rankIcon} <strong>${r.mmr} MMR</strong> · ${esc(r.rankLabel)}
                        </span>
                      </div>
                    </div>`;
                })
                .join('')
        }
      </div>
    </div>
  `;
}

export function renderMinigameLeaderboardsModal({
  leaderboards,
  state,
  selectedGame = 'karaoke',
  myPlayerId = '',
  myDisplayName = ''
} = {}) {
  return `
    <div class="modal-card" style="max-width:920px;">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-gold">🏆 PUBLIC MINIGAME MMR LEADERBOARDS</span>
          <h2 style="margin-top:6px;">Live Player Rankings &amp; Per-Minigame MMR</h2>
          <p class="muted" style="font-size:0.84rem;">
            Public standings across every minigame &amp; discipline — showing every player's live MMR, Division, Best Score &amp; current rank place!
          </p>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm" data-open-start-hub="highscores">🎒 Scoped Records</button>
          <button class="btn btn-gold btn-sm" data-open-mastery-dojo>🥋 Mastery Dojo</button>
          <button class="btn btn-ghost btn-sm" data-open-player-chat>💬 Chat With Players</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>
      ${renderMinigameLeaderboardsContent({ leaderboards, state, selectedGame, myPlayerId, myDisplayName })}
    </div>
  `;
}
