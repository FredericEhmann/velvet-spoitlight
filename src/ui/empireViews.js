// Velvet & Spotlight — Empire Hub, MyGM Booker, Shows, Game Maker, Esports & Live Quiz Show Views

import { CHARACTERS } from '../data/characters.js';
import {
  CLUB_DISCIPLINES,
  GAME_GENRES,
  GAME_PLATFORMS,
  SHOW_FORMATS,
  WRESTLING_BRAND_STYLES,
  WRESTLING_PROMOS,
  WRESTLING_STIPULATIONS,
  WRESTLING_STYLES,
  WRESTLING_TITLES,
  WRESTLING_UPGRADES,
  getCastWrestlingStyle
} from '../data/empire.js';
import { getActiveActionsLeft, getActivePlayerObj } from '../engine/state.js';
import { getDifficultyProfile, getTaskMmrEntry } from '../engine/difficulty.js';
import { getActivePlayerSkillProfile } from '../engine/playerSkillOptimizer.js';
import {
  getRecommendedMyGMMatchups,
  getWrestlerPopularity,
  getWrestlerStamina,
  scoreWrestlingMatch
} from '../engine/empireSim.js';
import { getUniversalRoleFit } from '../data/socialAndBands.js';
import { renderBandsTab } from './socialBandViews.js';
import {
  renderCareTechLandlordSubtab,
  renderHeroesAndGymSubtab,
  renderPoliceVsCrimeSubtab,
  renderTvQuizMoviesSubtab
} from './megaVenturesViews.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function statBar(label, value, color = '') {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return `
    <div class="stat-bar">
      <div class="stat-bar-head"><span>${esc(label)}</span><strong>${pct}</strong></div>
      <div class="stat-bar-track"><div class="stat-bar-fill ${color}" style="width:${pct}%"></div></div>
    </div>
  `;
}

function getSignedOrAllCast(state) {
  // Universal Open Casting: EVERY person in the world can play ANY role (Signed first, then Guest Stars)!
  return [...CHARACTERS].sort((a, b) => Number(state.roster[b.id]?.signed) - Number(state.roster[a.id]?.signed));
}

// =========================================================================
// MAIN EMPIRE HUB SHELL (4 PILLARS)
// =========================================================================
export function renderEmpireHub(state, ui) {
  const sub = ui.empireSubTab || 'mygm';
  const slots = getActiveActionsLeft(state);
  const actor = getActivePlayerObj(state);
  const cred = state.empire?.credibility || {};

  const subTabs = [
    { id: 'mygm', icon: '🤼', label: 'MyGM League', credKey: 'mygm' },
    { id: 'heroes', icon: '🦸', label: 'Heroes & Gym', credKey: 'mygm' },
    { id: 'tvmovies', icon: '📺', label: 'TV · Quiz · Movies', credKey: 'after_dark' },
    { id: 'ventures', icon: '🏢', label: 'Care · CS Tech · Landlord', credKey: 'gamemaker' },
    { id: 'orgs', icon: '🚔', label: 'Police 99 · Crime', credKey: 'mygm' },
    { id: 'shows', icon: '🎬', label: 'Casting & After-Dark', credKey: 'after_dark' },
    { id: 'gamemaker', icon: '🎮', label: 'Game Maker', credKey: 'gamemaker' },
    { id: 'clubs', icon: '🏆', label: 'Sports & Esports', credKey: 'rts' },
    { id: 'bands', icon: '🎸', label: 'Bands & Coaching', credKey: 'mygm' }
  ];

  let bodyHtml = '';
  if (sub === 'mygm') bodyHtml = renderMyGMTab(state, ui);
  else if (sub === 'heroes') bodyHtml = renderHeroesAndGymSubtab(state, ui);
  else if (sub === 'tvmovies') bodyHtml = renderTvQuizMoviesSubtab(state, ui);
  else if (sub === 'ventures') bodyHtml = renderCareTechLandlordSubtab(state, ui);
  else if (sub === 'orgs') bodyHtml = renderPoliceVsCrimeSubtab(state, ui);
  else if (sub === 'shows') bodyHtml = renderShowsTab(state, ui);
  else if (sub === 'gamemaker') bodyHtml = renderGameMakerTab(state, ui);
  else if (sub === 'bands') bodyHtml = renderBandsTab(state, ui);
  else bodyHtml = renderClubsTab(state, ui);

  return `
    <div class="view-header">
      <div>
        <h2>🏆 GM Booker &amp; Entertainment Empire</h2>
        <p class="muted">Run a MyGM pro-wrestling league, direct casting &amp; after-dark shows, ship hit games, and coach StarForge II, TavernStone &amp; sports clubs — your real topic knowledge decides crew respect &amp; outcomes!</p>
      </div>
      <div class="row" style="gap:8px;flex-wrap:wrap;">
        <button class="btn btn-xs ${state.playPrefs?.detailMode === 'express' ? 'btn-gold' : 'btn-ghost'}" data-toggle-detail-mode title="Toggle between interactive 3-question Crew Quizzes and fast Express Auto-Prep">
          ${state.playPrefs?.detailMode === 'express' ? '⚡ Express Auto-Prep ON' : '🎙️ Live Crew Quiz ON'}
        </button>
        <span class="tag ${slots > 0 ? 'tag-emerald' : 'tag-crimson'}">${esc(actor.name)}: ${slots} Work Slots Left</span>
      </div>
    </div>

    <div class="empire-subnav" role="tablist">
      ${subTabs
        .map(
          (t) => `
          <button class="btn ${sub === t.id ? 'btn-gold' : 'btn-ghost'} btn-sm" data-empire-subtab="${t.id}">
            ${t.icon} ${t.label}
            <span class="tag" style="margin-left:4px;font-size:0.68rem;">IQ ${cred[t.credKey] ?? 50}%</span>
          </button>`
        )
        .join('')}
    </div>

    ${bodyHtml}
  `;
}

// =========================================================================
// PILLAR 1: MYGM PRO-WRESTLING SHOWBOOKER
// =========================================================================
function renderMyGMTab(state, ui) {
  const gm = state.empire.mygm;
  const cast = getSignedOrAllCast(state);
  const totalFans = Math.max(1, gm.fans + gm.rivalFans);
  const sharePct = Math.round((gm.fans / totalFans) * 100);
  const slots = getActiveActionsLeft(state);

  const oA = ui.gmOpenerA && state.roster[ui.gmOpenerA] ? ui.gmOpenerA : cast[0].id;
  const oB = ui.gmOpenerB && state.roster[ui.gmOpenerB] && ui.gmOpenerB !== oA ? ui.gmOpenerB : cast[1].id;
  const mA = ui.gmMainA && state.roster[ui.gmMainA] ? ui.gmMainA : cast[2]?.id || cast[0].id;
  const mB = ui.gmMainB && state.roster[ui.gmMainB] && ui.gmMainB !== mA ? ui.gmMainB : cast[3]?.id || cast[1].id;
  const oStip = ui.gmOpenerStip || 'singles';
  const mStip = ui.gmMainStip || 'singles';
  const pType = ui.gmPromoType || 'callout';
  const pSpeaker = ui.gmPromoSpeaker && state.roster[ui.gmPromoSpeaker] ? ui.gmPromoSpeaker : mA;
  const pTarget = ui.gmPromoTarget && state.roster[ui.gmPromoTarget] ? ui.gmPromoTarget : mB;
  const ownedTitleIds = Object.keys(gm.ownedTitles || {});
  const chosenTitle = ui.gmTitleId && gm.ownedTitles[ui.gmTitleId] ? ui.gmTitleId : '';

  const openerPrev = scoreWrestlingMatch(state, { idA: oA, idB: oB, stipId: oStip });
  const mainPrev = scoreWrestlingMatch(state, { idA: mA, idB: mB, stipId: mStip, titleId: chosenTitle || null });
  const stipCost =
    (WRESTLING_STIPULATIONS.find((s) => s.id === oStip)?.cost || 0) +
    (WRESTLING_STIPULATIONS.find((s) => s.id === mStip)?.cost || 0);

  const castOpt = (selectedId) =>
    cast
      .map((c) => {
        const st = WRESTLING_STYLES[getCastWrestlingStyle(c)];
        const align = gm.alignments[c.id] === 'heel' ? '😈 Heel' : '🌟 Face';
        const pop = getWrestlerPopularity(state, c.id);
        const stam = getWrestlerStamina(state, c.id);
        const stamIcon = stam < 35 ? '🩸' : stam < 55 ? '🟡' : '🔋';
        return `<option value="${c.id}" ${c.id === selectedId ? 'selected' : ''}>${esc(c.name)}${state.roster[c.id]?.signed ? '' : ' [Guest]'} · ${st.icon} ${st.label} · ${align} · ⭐${pop} Pop · ${stamIcon}${stam}% Stam</option>`;
      })
      .join('');

  const topRecs = getRecommendedMyGMMatchups(state, 4);
  const renderBreakdownHtml = (bd = []) =>
    bd
      .map((row) => {
        const col = row.tone === 'emerald' ? '#86efac' : row.tone === 'gold' ? '#fde047' : row.tone === 'crimson' ? '#fda4af' : '#c4b5fd';
        return `<div style="font-size:0.72rem;line-height:1.3;padding:4px 6px;border-radius:7px;background:rgba(15,10,28,0.68);border-left:3px solid ${col};">
          <strong style="color:${col};">${esc(row.label)} (${row.delta >= 0 ? '+' : ''}${row.delta.toFixed(2)}★)</strong>
          <div class="dim" style="font-size:0.67rem;">${esc(row.why)}</div>
        </div>`;
      })
      .join('');

  return `
    <!-- Ratings War Banner -->
    <div class="panel panel-gold" style="margin-bottom:18px;">
      <div class="between" style="flex-wrap:wrap;gap:12px;">
        <div>
          <span class="tag tag-gold">🤼 Weekly Ratings War · Shows Aired: ${gm.showsRun}</span>
          <h3 style="margin-top:6px;font-size:1.35rem;">${esc(gm.leagueName)} vs. ${esc(gm.rivalName)}</h3>
        </div>
        <div class="row" style="gap:10px;">
          <div class="metric-pill">Your Fans: <strong>${gm.fans.toLocaleString()}</strong></div>
          <div class="metric-pill">Rival Fans: <strong>${gm.rivalFans.toLocaleString()}</strong></div>
          <div class="metric-pill">Share: <strong style="color:${sharePct >= 50 ? 'var(--emerald)' : 'var(--crimson-soft)'};">${sharePct}%</strong></div>
        </div>
      </div>
      <div class="stat-bar-track" style="height:12px;margin-top:12px;background:rgba(224,66,101,0.35);">
        <div class="stat-bar-fill emerald" style="width:${sharePct}%;"></div>
      </div>
      <div class="grid-2" style="margin-top:14px;">
        <div class="row" style="gap:8px;">
          <input class="input-field" id="gm-league-name" value="${esc(gm.leagueName)}" placeholder="Your Promotion Name" style="flex:1;" />
          <select class="input-field" id="gm-brand-style" style="flex:1;">
            ${WRESTLING_BRAND_STYLES.map((b) => `<option value="${b.id}" ${gm.brandStyle === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
          </select>
          <button class="btn btn-ghost btn-sm" data-save-gm-brand>💾 Save Brand</button>
        </div>
        <div class="muted" style="font-size:0.8rem;display:flex;align-items:center;">
          ✦ Brand Perk: ${esc(WRESTLING_BRAND_STYLES.find((b) => b.id === gm.brandStyle)?.desc || '')}
        </div>
      </div>
    </div>

    <!-- 📘 WWE 2K26 MyGM Class Chemistry, Heel vs Face, Popularity & Stamina Guide + Top Dream Matchups! -->
    <div class="panel" style="margin-bottom:16px;border-color:rgba(56,189,248,0.5);background:linear-gradient(145deg,rgba(20,16,44,0.92),rgba(10,12,26,0.96));">
      <div class="between" style="flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <span class="tag tag-emerald">📘 WWE 2K26 MYGM MATCHUP FORMULA</span>
          <h3 style="margin-top:4px;font-size:1.08rem;">What Matchups Work Best &amp; Why</h3>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;font-size:0.72rem;">
          <span class="tag tag-emerald">🏔️ Giant ⚔️ ⚡ Cruiser (+1.15★)</span>
          <span class="tag tag-emerald">🥊 Fighter ⚔️ 💥 Bruiser (+1.15★)</span>
          <span class="tag tag-gold">🌟 Specialist ⚔️ ANYTHING (+0.95★)</span>
          <span class="tag tag-crimson">😈 Heel ⚔️ 🌟 Face ALWAYS (+0.85★)</span>
        </div>
      </div>
      <div class="grid-2" style="gap:8px;">
        ${topRecs.map((rec) => {
          const stA = WRESTLING_STYLES[getCastWrestlingStyle(rec.a)];
          const stB = WRESTLING_STYLES[getCastWrestlingStyle(rec.b)];
          const alA = gm.alignments[rec.a.id] === 'heel' ? '😈 Heel' : '🌟 Face';
          const alB = gm.alignments[rec.b.id] === 'heel' ? '😈 Heel' : '🌟 Face';
          return `
            <div class="mini-card stack" style="gap:5px;padding:9px 11px;border-color:rgba(250,204,21,0.4);">
              <div class="between" style="gap:6px;">
                <strong style="font-size:0.84rem;color:#fff7fb;">${stA.icon} ${esc(rec.a.name.split(' ')[0])} (${alA}) vs ${stB.icon} ${esc(rec.b.name.split(' ')[0])} (${alB})</strong>
                <span class="tag tag-gold">🔥 ~${rec.score.stars}★</span>
              </div>
              <div style="font-size:0.71rem;color:#86efac;">${esc(rec.score.syn.label)}</div>
              <div class="dim" style="font-size:0.68rem;">${esc(rec.score.syn.reason)} · ⭐ Avg Pop ${rec.score.avgPop} · 🔋 Min Stam ${rec.score.minStam}%</div>
              <div class="row" style="gap:6px;margin-top:2px;">
                <button type="button" class="btn btn-primary btn-xs" data-gm-book-rec="opener:${rec.a.id}:${rec.b.id}">⚡ Book as Opener</button>
                <button type="button" class="btn btn-gold btn-xs" data-gm-book-rec="main:${rec.a.id}:${rec.b.id}">🏆 Book as Main Event</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Weekly Show Card Booker -->
    <div class="panel" style="margin-bottom:18px;">
      <div class="between" style="margin-bottom:12px;flex-wrap:wrap;gap:8px;">
        <div>
          <h3>📋 Book This Week's Live Broadcast Card</h3>
          <p class="muted" style="font-size:0.82rem;">Book <strong>Giant vs Cruiser</strong>, <strong>Fighter vs Bruiser</strong>, or <strong>Specialist vs Anyone</strong> — ALWAYS pair <strong>😈 Heel vs 🌟 Face</strong>, watch <strong>⭐ Popularity</strong> &amp; rest low <strong>🔋 Stamina</strong> stars!</p>
        </div>
        <span class="tag tag-gold">Stipulation Budget: $${stipCost}</span>
      </div>

      <div class="grid-3" style="margin-bottom:14px;">
        <!-- Opener -->
        <div class="mini-card stack" style="gap:8px;">
          <div class="between">
            <strong style="color:var(--gold-soft);">1. Opening Match</strong>
            <span class="tag ${openerPrev.stars >= 4 ? 'tag-emerald' : openerPrev.stars >= 3 ? 'tag-gold' : 'tag-crimson'}">Forecast ~${openerPrev.stars}★</span>
          </div>
          <select class="input-field" id="gm-opener-a">${castOpt(oA)}</select>
          <select class="input-field" id="gm-opener-b">${castOpt(oB)}</select>
          <select class="input-field" id="gm-opener-stip">
            ${WRESTLING_STIPULATIONS.map((s) => `<option value="${s.id}" ${s.id === oStip ? 'selected' : ''}>${esc(s.name)} ($${s.cost} · -${s.fatigue + 5} Stam)</option>`).join('')}
          </select>
          <div class="stack" style="gap:4px;">${renderBreakdownHtml(openerPrev.breakdown)}</div>
        </div>

        <!-- Promo Segment -->
        <div class="mini-card stack" style="gap:8px;border-color:rgba(176,108,255,0.45);">
          <div class="between">
            <strong style="color:#e5c8ff;">2. Live Mic Promo</strong>
            <span class="tag tag-violet">+5⭐ Pop · 0 Stamina!</span>
          </div>
          <select class="input-field" id="gm-promo-type">
            ${WRESTLING_PROMOS.map((p) => `<option value="${p.id}" ${p.id === pType ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
          </select>
          <label class="dim" style="font-size:0.72rem;">On the Mic (Speaker)</label>
          <select class="input-field" id="gm-promo-speaker">${castOpt(pSpeaker)}</select>
          <label class="dim" style="font-size:0.72rem;">Target / Rival</label>
          <select class="input-field" id="gm-promo-target">${castOpt(pTarget)}</select>
          <div class="dim" style="font-size:0.75rem;">${esc(WRESTLING_PROMOS.find((p) => p.id === pType)?.desc || '')}</div>
        </div>

        <!-- Main Event -->
        <div class="mini-card stack" style="gap:8px;border-color:rgba(240,184,91,0.5);">
          <div class="between">
            <strong style="color:var(--gold-soft);">3. Main Event</strong>
            <span class="tag ${mainPrev.stars >= 4 ? 'tag-emerald' : mainPrev.stars >= 3 ? 'tag-gold' : 'tag-crimson'}">Forecast ~${mainPrev.stars}★</span>
          </div>
          <select class="input-field" id="gm-main-a">${castOpt(mA)}</select>
          <select class="input-field" id="gm-main-b">${castOpt(mB)}</select>
          <select class="input-field" id="gm-main-stip">
            ${WRESTLING_STIPULATIONS.map((s) => `<option value="${s.id}" ${s.id === mStip ? 'selected' : ''}>${esc(s.name)} ($${s.cost} · -${s.fatigue + 6} Stam)</option>`).join('')}
          </select>
          <select class="input-field" id="gm-main-title">
            <option value="">Non-Title Main Event</option>
            ${ownedTitleIds
              .map((tid) => {
                const td = WRESTLING_TITLES.find((t) => t.id === tid);
                const holder = CHARACTERS.find((c) => c.id === gm.ownedTitles[tid].holderId)?.name || 'Vacant';
                return `<option value="${tid}" ${chosenTitle === tid ? 'selected' : ''}>🏆 ${esc(td?.name)} (Champ: ${esc(holder.split(' ')[0])})</option>`;
              })
              .join('')}
          </select>
          <div class="stack" style="gap:4px;">${renderBreakdownHtml(mainPrev.breakdown)}</div>
        </div>
      </div>

      <div class="between" style="flex-wrap:wrap;gap:10px;">
        <div class="row" style="gap:6px;">
          ${(gm.rivalries || [])
            .slice(0, 3)
            .map((r) => {
              const a = CHARACTERS.find((c) => c.id === r.aId)?.name.split(' ')[0];
              const b = CHARACTERS.find((c) => c.id === r.bId)?.name.split(' ')[0];
              return `<span class="tag tag-crimson">🔥 Feud Lv ${r.heat}: ${esc(a)} vs ${esc(b)}</span>`;
            })
            .join('')}
        </div>
        <button class="btn btn-gold" data-launch-empire-quiz="mygm" ${slots <= 0 ? 'disabled' : ''}>
          🎬 Prep Booking Quiz &amp; Air Live Show! (1 Slot · $${stipCost})
        </button>
      </div>
    </div>

    <!-- Titles & Upgrades Grid -->
    <div class="grid-2" style="margin-bottom:18px;">
      <div class="panel stack">
        <h3>🏆 Championship Titles Vault</h3>
        <p class="muted" style="font-size:0.8rem;">Commission belts for your promotion and defend them in Main Events to explode ratings &amp; gate revenue!</p>
        ${WRESTLING_TITLES.map((t) => {
          const owned = gm.ownedTitles[t.id];
          const holderName = owned ? CHARACTERS.find((c) => c.id === owned.holderId)?.name : null;
          return `
            <div class="mini-card">
              <div class="between" style="gap:8px;">
                <div>
                  <strong style="color:var(--gold-soft);">${esc(t.name)}</strong>
                  <div class="dim" style="font-size:0.75rem;">+${t.ratingBonus}★ rating · +$${t.revBonus} gate · ${esc(t.tier)}</div>
                </div>
                ${
                  owned
                    ? `<span class="tag tag-emerald">Owned · Prestige ${owned.prestige}</span>`
                    : `<button class="btn btn-gold btn-xs" data-buy-gm-title="${t.id}" ${state.cash < t.cost ? 'disabled' : ''}>Buy $${t.cost}</button>`
                }
              </div>
              ${
                owned
                  ? `<div class="between" style="margin-top:8px;font-size:0.78rem;">
                      <span>Current Champ: <strong style="color:#fff;">${esc(holderName)}</strong> (${owned.defenses} defenses)</span>
                    </div>`
                  : `<p class="muted" style="font-size:0.76rem;margin-top:5px;">${esc(t.desc)}</p>`
              }
            </div>`;
        }).join('')}
      </div>

      <div class="panel stack">
        <h3>🏟️ Production Stuff &amp; Arena Upgrades</h3>
        <p class="muted" style="font-size:0.8rem;">Invest profits into Titantrons, Pyro, Broadcast Trucks, Sports Med-Bay, and PPV Merch!</p>
        ${WRESTLING_UPGRADES.map((u) => {
          const lv = gm.upgrades[u.id] || 0;
          const cost = Math.round(u.baseCost * (1 + lv * 0.65));
          return `
            <div class="mini-card between" style="gap:10px;">
              <div>
                <strong>${u.icon} ${esc(u.name)}</strong> <span class="tag tag-gold">Lv ${lv}/${u.maxLevel}</span>
                <div class="dim" style="font-size:0.75rem;margin-top:3px;">${esc(u.effect)}</div>
              </div>
              ${
                lv >= u.maxLevel
                  ? `<span class="tag tag-emerald">MAXED</span>`
                  : `<button class="btn btn-primary btn-xs" data-upgrade-gm="${u.id}" ${state.cash < cost ? 'disabled' : ''}>Upgrade $${cost}</button>`
              }
            </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Roster Power Board: WWE 2K26 Class, Heel/Face Flip, Popularity & Stamina Recovery! -->
    <div class="panel">
      <div class="between" style="margin-bottom:10px;flex-wrap:wrap;gap:6px;">
        <h3>🎭 Roster Board — Classes, Heel/Face, ⭐ Popularity &amp; 🔋 Stamina</h3>
        <span class="dim" style="font-size:0.75rem;">Unbooked stars auto-recover +26 Stamina every show · Click Alignment to flip Heel↔Face or Spa to recover!</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;max-height:420px;overflow-y:auto;padding-right:4px;">
        ${cast
          .slice(0, 36)
          .map((c) => {
            const isHeel = gm.alignments[c.id] === 'heel';
            const st = WRESTLING_STYLES[getCastWrestlingStyle(c)];
            const pop = getWrestlerPopularity(state, c.id);
            const stam = getWrestlerStamina(state, c.id);
            const stamCol = stam < 35 ? '#f43f5e' : stam < 60 ? '#facc15' : '#22c55e';
            return `
              <div class="mini-card stack" style="gap:5px;padding:8px 10px;">
                <div class="between" style="gap:4px;">
                  <strong style="font-size:0.79rem;color:#fff7fb;">${st.icon} ${esc(c.name.split(' ')[0])} <span class="dim" style="font-size:0.68rem;">${st.label}</span></strong>
                  <button type="button" class="btn btn-xs ${isHeel ? 'btn-primary' : 'btn-ghost'}" data-toggle-gm-align="${c.id}" style="padding:2px 7px;font-size:0.66rem;">
                    ${isHeel ? '😈 Heel' : '🌟 Face'}
                  </button>
                </div>
                <div style="font-size:0.66rem;display:flex;justify-content:space-between;">
                  <span style="color:#fde047;">⭐ Pop: <strong>${pop}</strong></span>
                  <span style="color:${stamCol};">${stam < 35 ? '🩸 LOW' : '🔋'} Stam: <strong>${stam}%</strong></span>
                </div>
                <div class="stat-bar-track" style="height:5px;"><div class="stat-bar-fill" style="width:${pop}%;background:#facc15;"></div></div>
                <div class="stat-bar-track" style="height:5px;"><div class="stat-bar-fill" style="width:${stam}%;background:${stamCol};"></div></div>
                ${stam < 85 ? `<button type="button" class="btn btn-ghost btn-xs" data-gm-rest-star="${c.id}" style="font-size:0.64rem;padding:2px 6px;">🩺 Recovery Spa (+32 Stam · $120)</button>` : ''}
              </div>`;
          })
          .join('')}
      </div>
    </div>
  `;
}

// =========================================================================
// PILLAR 2: CASTING SHOWS & TASTEFUL AFTER-DARK GLAMOUR SHOWS
// =========================================================================
function renderShowsTab(state, ui) {
  const cast = getSignedOrAllCast(state);
  const selectedFmt = SHOW_FORMATS.find((f) => f.id === (ui.showFormatId || SHOW_FORMATS[0].id)) || SHOW_FORMATS[0];
  const slots = getActiveActionsLeft(state);
  const hostId = ui.showHostId || cast[0].id;
  const starAId = ui.showStarAId || cast[1].id;
  const starBId = ui.showStarBId || cast[2]?.id || cast[0].id;

  const opt = (sel) =>
    cast.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)} (${esc(c.role)})</option>`).join('');

  return `
    <div class="grid-2" style="margin-bottom:18px;">
      ${SHOW_FORMATS.map(
        (f) => `
        <button class="mini-card" data-select-show-format="${f.id}" style="text-align:left;cursor:pointer;border-color:${selectedFmt.id === f.id ? 'var(--gold)' : 'var(--border-subtle)'};background:${selectedFmt.id === f.id ? 'rgba(240,184,91,0.14)' : 'rgba(18,9,26,0.75)'};">
          <div class="between">
            <span class="tag ${f.quizTopic === 'after_dark' ? 'tag-crimson' : 'tag-gold'}">${esc(f.badge)}</span>
            <span class="tag">Budget $${f.cost} · Base $${f.basePayout}</span>
          </div>
          <h3 style="margin-top:8px;font-size:1.08rem;">${esc(f.name)}</h3>
          <p class="muted" style="font-size:0.8rem;margin-top:5px;">${esc(f.desc)}</p>
        </button>`
      ).join('')}
    </div>

    <div class="panel panel-gold" style="margin-bottom:18px;">
      <div class="between" style="margin-bottom:12px;flex-wrap:wrap;gap:8px;">
        <div>
          <span class="tag tag-crimson">${esc(selectedFmt.badge)}</span>
          <h3 style="margin-top:6px;">Direct &amp; Film: ${esc(selectedFmt.name)}</h3>
        </div>
        <span class="tag tag-emerald">Set Compliance &amp; Trust: ${state.empire.shows.complianceScore}%</span>
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="stack" style="gap:8px;">
          <label class="muted" style="font-size:0.8rem;">Episode / Showcase Title</label>
          <input class="input-field" id="emp-show-title" value="${esc(ui.showTitle || '')}" placeholder="e.g. Velvet Nights: Episode ${state.empire.shows.showsProduced + 1}" />
          <label class="muted" style="font-size:0.8rem;">Lead Host / Casting Judge</label>
          <select class="input-field" id="emp-show-host">${opt(hostId)}</select>
        </div>
        <div class="stack" style="gap:8px;">
          <label class="muted" style="font-size:0.8rem;">Featured Lead Star A</label>
          <select class="input-field" id="emp-show-stara">${opt(starAId)}</select>
          <label class="muted" style="font-size:0.8rem;">Featured Co-Star / Scene Partner B</label>
          <select class="input-field" id="emp-show-starb">${opt(starBId)}</select>
        </div>
      </div>

      <div class="between" style="flex-wrap:wrap;gap:10px;">
        <p class="muted" style="font-size:0.8rem;">
          ✦ Your ${selectedFmt.quizTopic === 'after_dark' ? 'Intimacy Coordinator & DP' : 'Executive Showrunner'} will quiz you on 3 real production decisions before filming!
        </p>
        <button class="btn btn-gold" data-launch-empire-quiz="shows" ${slots <= 0 || state.cash < selectedFmt.cost ? 'disabled' : ''}>
          🎬 Crew Briefing Quiz &amp; Roll Cameras! (1 Slot · $${selectedFmt.cost})
        </button>
      </div>
    </div>

    ${
      state.empire.shows.history.length
        ? `<div class="panel">
            <h3 style="margin-bottom:10px;">📺 Recent Studio Broadcasts &amp; Showcases</h3>
            <div class="stack" style="gap:8px;">
              ${state.empire.shows.history
                .slice(0, 5)
                .map(
                  (h) => `
                  <div class="mini-card between">
                    <div><strong>${esc(h.title)}</strong> <span class="dim">· Wk ${h.week} · ${esc(h.formatName)}</span></div>
                    <div class="row"><span class="tag tag-gold">${h.quality}/100</span><span class="tag ${h.netProfit >= 0 ? 'tag-emerald' : 'tag-crimson'}">${h.netProfit >= 0 ? '+' : '-'}$${Math.abs(h.netProfit)}</span></div>
                  </div>`
                )
                .join('')}
            </div>
          </div>`
        : ''
    }
  `;
}

// =========================================================================
// PILLAR 3: INDIE GAME MAKER STUDIO
// =========================================================================
function renderGameMakerTab(state, ui) {
  const gm = state.empire.gamemaker;
  const cast = getSignedOrAllCast(state);
  const slots = getActiveActionsLeft(state);
  const genre = GAME_GENRES.find((g) => g.id === (ui.gameGenreId || GAME_GENRES[0].id)) || GAME_GENRES[0];
  const plat = GAME_PLATFORMS.find((p) => p.id === (ui.gamePlatformId || GAME_PLATFORMS[0].id)) || GAME_PLATFORMS[0];
  const engineCost = gm.engineLevel * 850;
  const sliders = ui.gameSliders || { gameplay: 35, story: 25, graphics: 22, audio: 18 };
  const sSum = Math.max(1, sliders.gameplay + sliders.story + sliders.graphics + sliders.audio);
  const pct = (v) => Math.round((v / sSum) * 100);

  const vA = ui.gameVoiceA || cast[0].id;
  const vB = ui.gameVoiceB || cast[1].id;
  const opt = (sel) => cast.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)} (Act ${state.roster[c.id]?.stats.acting || 70})</option>`).join('');

  return `
    <div class="panel panel-gold" style="margin-bottom:18px;">
      <div class="between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <div>
          <span class="tag tag-gold">🎮 ${esc(gm.studioName)} · Velvet Engine v${gm.engineLevel}.0</span>
          <h3 style="margin-top:6px;">Design, Voice-Cast &amp; Ship Your Own Game</h3>
          <p class="muted" style="font-size:0.82rem;">Tune the 4 dev sliders to fit your chosen genre, cast your studio stars as voice actors, and pass your Lead Engineer's Design Quiz!</p>
        </div>
        ${
          gm.engineLevel < 5
            ? `<button class="btn btn-primary btn-sm" data-upgrade-game-engine ${state.cash < engineCost ? 'disabled' : ''}>⚡ Upgrade Engine v${gm.engineLevel + 1}.0 ($${engineCost})</button>`
            : `<span class="tag tag-emerald">Engine Maxed v5.0</span>`
        }
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="stack" style="gap:10px;">
          <div>
            <label class="muted" style="font-size:0.78rem;">Game Title</label>
            <input class="input-field" id="gm-game-title" value="${esc(ui.gameTitle || '')}" placeholder="e.g. StarForge Chronicles / Velvet Ring 2K" />
          </div>
          <div>
            <label class="muted" style="font-size:0.78rem;">Genre</label>
            <select class="input-field" id="gm-game-genre">
              ${GAME_GENRES.map((g) => `<option value="${g.id}" ${g.id === genre.id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}
            </select>
            <div class="dim" style="font-size:0.74rem;margin-top:4px;">💡 Hint: ${esc(genre.hint)}</div>
          </div>
          <div>
            <label class="muted" style="font-size:0.78rem;">Target Platform</label>
            <select class="input-field" id="gm-game-platform">
              ${GAME_PLATFORMS.map((p) => `<option value="${p.id}" ${p.id === plat.id ? 'selected' : ''}>${esc(p.name)} (Dev $${p.cost} · ${p.mult}x Market)</option>`).join('')}
            </select>
          </div>
          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:0.76rem;">Lead Voice Actor</label>
              <select class="input-field" id="gm-game-voicea">${opt(vA)}</select>
            </div>
            <div>
              <label class="muted" style="font-size:0.76rem;">Co-Star Voice</label>
              <select class="input-field" id="gm-game-voiceb">${opt(vB)}</select>
            </div>
          </div>
        </div>

        <div class="mini-card stack" style="gap:10px;">
          <strong style="color:var(--gold-soft);">🎛️ Development Focus Sliders (Game Maker Allocation)</strong>
          ${[
            { key: 'gameplay', label: '🕹️ Gameplay & Mechanics' },
            { key: 'story', label: '📖 Story & Characters' },
            { key: 'graphics', label: '🎨 Graphics & Portraits' },
            { key: 'audio', label: '🎵 Audio, Voices & Juice' }
          ]
            .map(
              (s) => `
              <div>
                <div class="between" style="font-size:0.8rem;">
                  <span>${s.label}</span>
                  <strong data-slider-readout="${s.key}">${pct(sliders[s.key])}%</strong>
                </div>
                <input type="range" min="5" max="60" value="${sliders[s.key]}" data-game-slider="${s.key}" style="width:100%;accent-color:var(--gold);" />
              </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="between" style="flex-wrap:wrap;gap:10px;">
        <span class="muted" style="font-size:0.8rem;">Dev Budget: <strong>$${plat.cost}</strong> · High-scoring games (70+) earn passive weekly royalties!</span>
        <button class="btn btn-gold" data-launch-empire-quiz="gamemaker" ${slots <= 0 || state.cash < plat.cost ? 'disabled' : ''}>
          🚀 Engineer Quiz &amp; Ship Game! (1 Slot · $${plat.cost})
        </button>
      </div>
    </div>

    ${
      gm.games.length
        ? `<div class="panel">
            <h3 style="margin-bottom:10px;">💿 Shipped Games Catalog</h3>
            <div class="grid-2">
              ${gm.games
                .slice(0, 6)
                .map(
                  (g) => `
                  <div class="mini-card">
                    <div class="between">
                      <strong>${esc(g.title)}</strong>
                      <span class="tag ${g.criticScore >= 82 ? 'tag-emerald' : g.criticScore >= 65 ? 'tag-gold' : 'tag-crimson'}">${g.criticScore}/100</span>
                    </div>
                    <div class="dim" style="font-size:0.76rem;margin-top:4px;">${esc(g.genreName)} · ${esc(g.platformName)} · ${g.unitsSold.toLocaleString()} sold</div>
                  </div>`
                )
                .join('')}
            </div>
          </div>`
        : ''
    }
  `;
}

// =========================================================================
// PILLAR 4: SPORTS & ESPORTS CLUB MANAGER (STARFORGE II, TAVERNSTONE, ETC.)
// =========================================================================
function renderClubsTab(state, ui) {
  const clubs = state.empire.clubs || {};
  const slots = getActiveActionsLeft(state);
  const selectedId = ui.clubDisciplineId || CLUB_DISCIPLINES[0].id;
  const def = CLUB_DISCIPLINES.find((d) => d.id === selectedId) || CLUB_DISCIPLINES[0];
  const owned = clubs[def.id];
  const rivalIdx = Number(ui.clubRivalIdx || 0);

  return `
    <!-- Discipline Picker Grid -->
    <div class="grid-3" style="margin-bottom:18px;">
      ${CLUB_DISCIPLINES.map((d) => {
        const c = clubs[d.id];
        const active = d.id === def.id;
        return `
          <button class="mini-card" data-select-club="${d.id}" style="text-align:left;cursor:pointer;border-color:${active ? 'var(--gold)' : c ? 'rgba(56,211,153,0.45)' : 'var(--border-subtle)'};background:${active ? 'rgba(240,184,91,0.14)' : 'rgba(18,9,26,0.78)'};">
            <div class="between">
              <span style="font-size:1.25rem;">${d.icon}</span>
              <span class="tag ${c ? 'tag-emerald' : ''}">${c ? `${c.wins}W-${c.losses}L · ${c.trophies}🏆` : `Found $${d.foundCost}`}</span>
            </div>
            <strong style="display:block;margin-top:6px;font-size:0.94rem;">${esc(d.name.split('—')[0].trim())}</strong>
            <div class="dim" style="font-size:0.74rem;margin-top:2px;">${esc(d.category)}</div>
          </button>`;
      }).join('')}
    </div>

    ${
      !owned
        ? `
          <div class="panel panel-gold">
            <span class="tag tag-gold">${def.icon} ${esc(def.referenceTag)}</span>
            <h3 style="margin-top:8px;font-size:1.4rem;">Found Your ${esc(def.name)}</h3>
            <p class="muted" style="margin-top:6px;">Build a specialized roster across 4 realistic competitive skillsets, hire analysts, and prove you actually understand the game in live pre-match Coach Briefings!</p>
            <div class="grid-2" style="margin:14px 0;">
              ${def.skills
                .map(
                  (sk) => `
                  <div class="mini-card">
                    <strong style="color:var(--gold-soft);">${esc(sk.label)}</strong>
                    <div class="dim" style="font-size:0.78rem;margin-top:3px;">${esc(sk.desc)}</div>
                  </div>`
                )
                .join('')}
            </div>
            <div class="row" style="gap:10px;flex-wrap:wrap;">
              <input class="input-field" id="emp-club-name" placeholder="Team Name (e.g. Velvet ${esc(def.name.split('—')[0].trim())})" style="max-width:320px;" />
              <button class="btn btn-gold" data-found-club="${def.id}" ${state.cash < def.foundCost ? 'disabled' : ''}>
                ${def.icon} Found Franchise ($${def.foundCost})
              </button>
            </div>
          </div>
        `
        : `
          <div class="panel panel-gold" style="margin-bottom:18px;">
            <div class="between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;">
              <div>
                <span class="tag tag-emerald">${def.icon} ${esc(def.referenceTag)}</span>
                <h3 style="margin-top:6px;font-size:1.45rem;">${esc(owned.teamName)}</h3>
                <div class="dim" style="font-size:0.8rem;">Record: ${owned.wins}W - ${owned.losses}L · Trophies: ${owned.trophies} 🏆 · Fans: ${owned.fans.toLocaleString()} · Topic IQ: ${state.empire.credibility[def.quizTopic] ?? 50}%</div>
              </div>
              <div class="row" style="gap:8px;">
                ${
                  owned.coachLevel < 5
                    ? `<button class="btn btn-primary btn-sm" data-upgrade-club-coach="${def.id}" ${state.cash < owned.coachLevel * 650 ? 'disabled' : ''}>📋 Analysts Lv ${owned.coachLevel + 1} ($${owned.coachLevel * 650})</button>`
                    : `<span class="tag tag-gold">Analysts Max Lv 5</span>`
                }
              </div>
            </div>

            <!-- 4 Distinct Competitive Skillsets! -->
            <div class="grid-2" style="margin-bottom:16px;">
              ${def.skills
                .map((sk) => {
                  const val = owned.skills[sk.id] || 45;
                  return `
                    <div class="mini-card">
                      <div class="between" style="margin-bottom:6px;gap:8px;">
                        <strong style="font-size:0.88rem;color:var(--gold-soft);">${esc(sk.label)}</strong>
                        <button class="btn btn-ghost btn-xs" data-train-club="${def.id}:${sk.id}" ${state.cash < 190 ? 'disabled' : ''}>+Train ($190)</button>
                      </div>
                      ${statBar(sk.desc, val, val >= 75 ? 'emerald' : '')}
                    </div>`;
                })
                .join('')}
            </div>

            <!-- Tournament Selector + Launch Quiz -->
            <div class="between" style="flex-wrap:wrap;gap:10px;padding-top:12px;border-top:1px solid var(--border-subtle);">
              <div class="row" style="gap:8px;flex-wrap:wrap;">
                <label class="muted" style="font-size:0.82rem;">Opponent Tier:</label>
                <select class="input-field" id="emp-club-rival" style="width:auto;">
                  ${def.rivals
                    .map(
                      (rv, idx) =>
                        `<option value="${idx}" ${idx === rivalIdx ? 'selected' : ''}>Tier ${idx + 1}: ${esc(rv)} (Prize ~$${Math.round(def.prizeBase * (1 + idx * 0.3))})</option>`
                    )
                    .join('')}
                </select>
              </div>
              <button class="btn btn-gold" data-launch-empire-quiz="clubs" ${slots <= 0 || state.cash < def.entryFee ? 'disabled' : ''}>
                🏆 Pre-Match Strategy Quiz &amp; Compete! (1 Slot · Entry $${def.entryFee})
              </button>
            </div>
          </div>

          ${
            owned.history.length
              ? `<div class="panel">
                  <h3 style="margin-bottom:10px;">📜 Match History — ${esc(owned.teamName)}</h3>
                  <div class="stack" style="gap:7px;">
                    ${owned.history
                      .slice(0, 5)
                      .map(
                        (h) => `
                        <div class="mini-card between">
                          <span>Wk ${h.week}: vs <strong>${esc(h.rivalName)}</strong></span>
                          <div class="row">
                            <span class="tag ${h.won ? 'tag-emerald' : 'tag-crimson'}">${h.score} ${h.won ? 'WIN' : 'LOSS'}</span>
                            <span class="tag">${h.netProfit >= 0 ? '+' : '-'}$${Math.abs(h.netProfit)}</span>
                          </div>
                        </div>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        `
    }
  `;
}

// =========================================================================
// LIVE CREW BRIEFING KNOWLEDGE QUIZ SHOW MODAL
// =========================================================================
export function renderPrepQuizModal(session, state) {
  const q = session.questions[session.index];
  const answered = session.lastAnswer;
  const coopOn = Boolean(state.coop?.enabled);
  const p1 = state.playerName || 'P1';
  const p2 = state.coop?.players?.p2?.name || 'Partner';
  const turnBanner = coopOn
    ? session.index % 2 === 0
      ? `👑 ${p1}'s Call (Discuss with ${p2} for +10% Co-Op Braintrust Bonus!)`
      : `💎 ${p2}'s Call (Discuss with ${p1} for +10% Co-Op Braintrust Bonus!)`
    : 'Your crew is watching closely — bluffing has real consequences!';

  const keys = ['1 / A', '2 / X', '3 / Y', '4 / B'];
  const activeQuizPlayerKey = coopOn ? (session.index % 2 === 0 ? 'p1' : 'p2') : 'p1';
  const taskMmr = getTaskMmrEntry(state, session.topic, activeQuizPlayerKey);
  const diffProf = getDifficultyProfile(state, { coopTogether: Boolean(state.coop?.enabled), playerKey: activeQuizPlayerKey, taskId: session.topic });
  const skillProf = getActivePlayerSkillProfile(state, activeQuizPlayerKey);
  const topicCred = state.empire?.credibility?.[session.topic] ?? 50;
  // Skill-Adaptive Crew Hint: activates when the active player's MMR in THIS exact task is Rookie/Bronze (<1000) or topic credibility < 45!
  const skillAssistOn = Boolean(diffProf.quizLifeline || taskMmr.mmr < 1000 || topicCred < 45);
  const eliminatedIdx = skillAssistOn ? q.options.findIndex((o) => !o.ok) : -1;

  return `
    <div class="modal-card" style="max-width:740px;">
      <div class="between" style="margin-bottom:10px;gap:10px;">
        <div>
          <span class="tag tag-gold">🎙️ LIVE CREW BRIEFING · QUESTION ${session.index + 1} OF ${session.questions.length}</span>
          <span class="tag ${taskMmr.rank.cls}" style="margin-left:6px;">🏅 ${esc(taskMmr.short)} MMR: ${taskMmr.mmr} (${taskMmr.rank.icon} ${esc(taskMmr.rank.label)}${taskMmr.isPlacement ? ' · Placement' : ''})</span>
          ${skillAssistOn ? `<span class="tag tag-emerald" style="margin-left:6px;">🎯 MMR Crew Hint Active</span>` : ''}
          <h2 style="margin-top:6px;">${esc(session.title)}</h2>
          <p class="muted" style="font-size:0.82rem;">${esc(turnBanner)}</p>
        </div>
        <div class="metric-pill">Score: <strong style="color:var(--gold-soft);">${session.correct}/${session.index + (answered ? 1 : 0)}</strong></div>
      </div>

      <div class="mini-card" style="margin-bottom:14px;border-color:rgba(240,184,91,0.45);background:rgba(30,14,44,0.85);">
        <div class="tag tag-violet" style="margin-bottom:8px;">🗣️ ${esc(q.speaker)} asks you:</div>
        <p style="font-size:1.05rem;line-height:1.5;color:#fff7fb;">"${esc(q.q)}"</p>
      </div>

      ${
        !answered
          ? `
            <div class="stack" style="gap:9px;">
              ${q.options
                .map(
                  (opt, idx) => `
                  <button class="choice-btn" data-quiz-answer="${idx}" style="${idx === eliminatedIdx ? 'opacity:0.42;text-decoration:line-through;' : ''}">
                    <span class="choice-style">Option ${idx + 1} · [${keys[idx]}]${idx === eliminatedIdx ? ' · 💡 Crew ruled this out!' : ''}</span>
                    <div>${esc(opt.label)}</div>
                  </button>`
                )
                .join('')}
            </div>
          `
          : `
            <div class="mini-card" style="margin-bottom:14px;border-color:${answered.ok ? 'var(--emerald)' : 'var(--crimson-soft)'};background:${answered.ok ? 'rgba(18,54,42,0.55)' : 'rgba(66,16,30,0.6)'};">
              <strong style="font-size:1rem;color:${answered.ok ? '#8ef5cb' : '#ff99ad'};">
                ${answered.ok ? '✦ NAILED IT! Your crew nods with genuine respect!' : '😬 YIKES! Your team immediately knows you guessed wrong...'}
              </strong>
              ${
                !answered.ok
                  ? `<p style="margin-top:6px;font-size:0.86rem;color:#ffe6ec;"><strong>Right Call:</strong> ${esc(q.options.find((o) => o.ok)?.label || '')}</p>`
                  : ''
              }
              <p style="margin-top:8px;font-size:0.84rem;color:var(--gold-soft);"><strong>💡 Real-World Craft:</strong> ${esc(q.lesson)}</p>
            </div>
            <div class="row" style="justify-content:flex-end;">
              <button class="btn btn-gold" data-quiz-next>
                ${session.index + 1 < session.questions.length ? 'Next Crew Question ⟶' : '🎬 Go Live & Reveal Outcome!'}
              </button>
            </div>
          `
      }
    </div>
  `;
}

// =========================================================================
// DRAMATIC EMPIRE OUTCOME MODAL (STAR RATINGS / REVIEWS / PLAY-BY-PLAY)
// =========================================================================
export function renderEmpireResultModal(res) {
  const q = res.quizEval;
  const isGreat = q.correct >= 2;
  return `
    <div class="modal-card" style="max-width:760px;">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag ${isGreat ? 'tag-gold' : 'tag-crimson'}">${esc(q.badge)}</span>
          <h2 style="margin-top:6px;">${esc(res.title)}</h2>
        </div>
        <div class="metric-pill" style="font-size:1.1rem;border-color:var(--gold);"><strong>${esc(res.scoreBadge)}</strong></div>
      </div>

      <div class="mini-card" style="margin-bottom:14px;border-color:${isGreat ? 'rgba(56,211,153,0.55)' : 'rgba(224,66,101,0.6)'};background:${isGreat ? 'rgba(16,44,36,0.55)' : 'rgba(58,14,28,0.65)'};">
        <strong style="display:block;margin-bottom:5px;color:${isGreat ? '#9cf5d2' : '#ff99ad'};">${esc(res.headline)}</strong>
        <p style="font-size:0.86rem;line-height:1.45;">${esc(q.verdict)}</p>
      </div>

      ${
        res.mmrUpdate
          ? (() => {
              const m = res.mmrUpdate;
              const entries = Object.values(m.byPlayer || { p1: m });
              return `
                <div class="mini-card between" style="margin-bottom:14px;flex-wrap:wrap;gap:8px;border-color:rgba(240,184,91,0.55);background:rgba(34,16,48,0.86);">
                  <div>
                    <span class="tag tag-gold" style="font-size:0.68rem;">🏅 ${esc(m.taskIcon)} ${esc(m.taskLabel).toUpperCase()} MMR UPDATE</span>
                    ${m.rankChanged && m.delta > 0 ? `<span class="tag tag-emerald" style="margin-left:6px;font-size:0.68rem;">🎉 RANK UP → ${m.newRank.icon} ${esc(m.newRank.label)}!</span>` : ''}
                  </div>
                  <div class="row" style="gap:8px;flex-wrap:wrap;">
                    ${entries
                      .map(
                        (e) => `
                        <span class="tag ${e.delta >= 0 ? 'tag-emerald' : 'tag-crimson'}" style="font-size:0.74rem;">
                          ${entries.length > 1 ? `${esc(e.playerName)}: ` : ''}${e.prevMmr} → <strong>${e.newMmr}</strong> (${e.delta >= 0 ? '+' : ''}${e.delta} MMR · ${e.newRank.icon} ${esc(e.newRank.label)})
                        </span>`
                      )
                      .join('')}
                  </div>
                </div>`;
            })()
          : ''
      }

      <div class="grid-2" style="margin-bottom:14px;">
        ${(res.metrics || [])
          .map(
            (m) => `
            <div class="mini-card between">
              <span class="muted" style="font-size:0.8rem;">${esc(m.label)}</span>
              <strong>${esc(m.value)}</strong>
            </div>`
          )
          .join('')}
      </div>

      <div class="insight-box" style="margin-bottom:16px;">
        <strong style="display:block;margin-bottom:6px;">Breakdown &amp; Play-by-Play:</strong>
        <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px;font-size:0.84rem;">
          ${(res.highlights || []).map((line) => `<li>${esc(line)}</li>`).join('')}
        </ul>
      </div>

      <div class="row" style="justify-content:flex-end;">
        <button class="btn btn-gold" data-close-modal>Back to Empire Hub</button>
      </div>
    </div>
  `;
}
