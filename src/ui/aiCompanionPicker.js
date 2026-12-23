// Velvet & Spotlight — Reusable In-Game AI Companion Picker & Multi-Device Party Drawer
// - Swapping your AI talking companion NEVER affects or splits your MMR!
// - Click any online player to Invite or Connect to their game (requires acceptance!).
// - Supports multi-device parties larger than 2 (3v3, 4v4, 5v5, 6v6+) with max 2 players per device!

import { audio } from '../engine/audio.js';
import { worldPresence } from '../engine/worldPresence.js';
import {
  AI_COMPANION_RANDOM_ID,
  ARCADE_ROMANCE_PREF_OPTIONS,
  getActiveAiCompanion,
  getActivePartyContext,
  getAllAiCompanions,
  getGlobalRomancePref,
  getLocalDevicePlayers,
  getRolledRandomAiAlly,
  isFlirtAllowedForCharacter,
  isRandomAiAllyMode,
  resolveCharacterGender,
  rollRandomAiAllyForGame,
  setActiveAiCompanionId,
  setGlobalRomancePref
} from '../engine/partyManager.js';
import { showAllyFlirtToast } from '../engine/allyHypeAnnouncer.js';
import { getSpokenLanguagesSummaryLabel } from '../engine/languagePreferences.js';
import { openSpokenLanguagesOverlay } from './spokenLanguageModal.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Compact inline pill shown inside Character Select / Hero Draft screens or game headers.
 * Clicking [data-open-ai-companion-picker] opens the full searchable cast overlay without leaving the game!
 */
export function renderAiCompanionAvatarHtml(comp, { cls = 'ai-comp-ava' } = {}) {
  const first = (comp?.name || 'Partner').split(' ')[0];
  if (comp?.portrait) {
    const evilFilter = comp?.isEvilTwin ? 'filter:contrast(1.16) saturate(1.35) hue-rotate(-14deg);border-color:#fb7185;' : '';
    return `<img class="${cls}" src="${esc(comp.portrait)}" alt="${esc(first)}" style="${evilFilter}" loading="lazy" onerror="this.style.opacity='0.25'" />`;
  }
  const bg = comp?.accent || '#f472b6';
  return `<span class="${cls} ai-comp-emblem" style="background:radial-gradient(circle at 30% 25%, ${esc(bg)}, #1e1033 88%);" aria-hidden="true">${esc(comp?.flag || '💋')}</span>`;
}

export function renderAiCompanionInlinePillHtml({ compact = false, label = 'AI Talking Ally', gameId = '' } = {}) {
  const isRand = isRandomAiAllyMode();
  const comp = getActiveAiCompanion('graxdre', { gameId });
  const canFlirt = isFlirtAllowedForCharacter(comp);
  const rolled = isRand ? getRolledRandomAiAlly() : null;
  const first = (comp?.name || 'GraxDRE').split(' ')[0];
  const mmrTag =
    isRand && rolled?.allyMmr
      ? ` · ${rolled.allyMmr} MMR (${rolled.allyMmrDelta >= 0 ? '+' : ''}${rolled.allyMmrDelta})`
      : '';
  const nameTxt = isRand
    ? compact
      ? `🎲 ${comp?.flag || ''} ${first}${rolled?.allyMmr ? ` (${rolled.allyMmr})` : ''}`
      : `🎲 Random → ${comp?.flag || ''} ${comp?.name || 'Partner'}${mmrTag}`
    : `${comp?.flag || (canFlirt ? '💋' : '🤝')} ${compact ? first : comp?.name || 'Partner'}`;
  return `
    <button
      type="button"
      class="ai-comp-pill ${compact ? 'is-compact' : ''}"
      data-open-ai-companion-picker
      title="${isRand ? '🎲 Random Ally Mode (Default): rolls a fresh ally each game from countries that play it most, with slightly varied MMR!' : canFlirt ? 'Pick Random Ally (Default) or ANY character to talk & flirt with you in-game!' : 'Pick Random Ally (Default) or ANY character to team up with you in-game (Friends Mode active)!'}"
    >
      ${renderAiCompanionAvatarHtml(comp, { cls: 'ai-comp-ava' })}
      <span class="ai-comp-meta">
        <span class="ai-comp-lbl">${esc(isRand ? `${label} · Random` : `${label}${canFlirt ? '' : ' · Friend'}`)}</span>
        <strong class="ai-comp-name">${esc(nameTxt)}</strong>
      </span>
      <span class="ai-comp-btn-tag">Change ▾</span>
    </button>
  `;
}

/**
 * Floating searchable In-Game AI Companion Picker Modal (sits above any running game cleanly!).
 */
export function openAiCompanionPickerOverlay({ onPicked = null } = {}) {
  if (typeof document === 'undefined' || !document.body) return;
  document.getElementById('velvet-ai-comp-modal')?.remove();

  let searchQ = '';
  let filterCat = 'all';
  const active = getActiveAiCompanion();
  const allRoster = getAllAiCompanions();

  const overlay = document.createElement('div');
  overlay.id = 'velvet-ai-comp-modal';
  overlay.className = 'ai-comp-modal-backdrop';
  overlay.setAttribute('data-open', '1');

  const matchesCat = (c) => {
    if (filterCat === 'all') return true;
    if (filterCat === 'evil') return Boolean(c.isEvilTwin || c.aiCategory === 'evil_twin');
    if (filterCat === 'german') return !c.isEvilTwin && Boolean(c.speaksGerman || /^(de|at|ch)_/.test(String(c.id || '')) || ['DE', 'AT', 'CH'].includes(String(c.countryCode || '').toUpperCase()) || c.id === 'freder');
    if (filterCat === 'multiverse') return !c.isEvilTwin && Boolean(c.isMultiverse || String(c.id || '').startsWith('mv_'));
    if (filterCat === 'subculture') {
      if (c.isEvilTwin) return false;
      const b2 = `${c.role || ''} ${c.archetype || ''} ${(c.traits || []).join(' ')} ${(c.kinkTags || []).join(' ')}`.toLowerCase();
      return Boolean(c.isSubculture || String(c.id || '').startsWith('de_sub_') || String(c.id || '').startsWith('at_sub_') || String(c.id || '').startsWith('ch_sub_') || /goth|metalhead|nerd|cosplay|punk|skater|raver|dark academia|cyberpunk|biker|rockabilly/.test(b2));
    }
    if (filterCat === 'world') return !c.isEvilTwin && Boolean(c.isWorldNationSub || String(c.id || '').startsWith('wn_'));
    if (filterCat === 'comics') return !c.isEvilTwin && Boolean(c.gameUniverse === 'comics' || String(c.id || '').startsWith('dc_') || String(c.id || '').startsWith('mv_'));
    if (filterCat === 'moba') return Boolean(c.gameUniverse === 'moba' || String(c.id || '').startsWith('moba_') || String(c.id || '').startsWith('mlbb_'));
    if (filterCat === 'rts') return Boolean(c.gameUniverse === 'rts' || String(c.id || '').startsWith('rts_'));
    if (filterCat === 'cards') return Boolean(c.gameUniverse === 'mtg' || c.gameUniverse === 'hearthstone' || String(c.id || '').startsWith('mtg_') || String(c.id || '').startsWith('hs_'));
    if (filterCat === 'male') return !c.isEvilTwin && resolveCharacterGender(c) === 'male';
    if (filterCat === 'classes') return Boolean(c.aiCategory === 'hero_class' || c.isClassHero || c.isGameArchetype || String(c.id || '').startsWith('cls_'));
    if (filterCat === 'core') return !c.isEvilTwin && !c.isClassHero && !c.isGameArchetype && !String(c.id || '').startsWith('cls_') && (c.aiCategory === 'custom' || ['freder', 'graxdre', 'elena', 'julian', 'sora', 'damien', 'nadia', 'leo', 'camille', 'marcus', 'amara', 'rafael'].includes(c.id));
    if (c.isEvilTwin) return false;
    const blob = `${c.name || ''} ${c.role || ''} ${c.archetype || ''} ${c.origin || ''} ${c.continent || ''} ${c.dynamics?.powerDynamic || ''} ${(c.dynamics?.kinkTags || []).join(' ')}`.toLowerCase();
    if (filterCat === 'sub') return /submissive|devoted|obedient|pleas|soft|shy/.test(blob);
    if (filterCat === 'cosplay') return /cosplay|harley|yandere|psycho|wild|chaos|goth|anime/.test(blob);
    if (filterCat === 'russia') return /russia|moscow|petersburg|novosibirsk|sochi|kazan|yekaterinburg|vladivostok/.test(blob);
    if (filterCat === 'korea') return /korea|seoul|busan|incheon|daegu|jeju|suwon|gangnam|hongdae/.test(blob);
    if (filterCat === 'sea') return /philipp|iloilo|manila|cebu|davao|bacolod|makati|baguio|palawan|indones|jakarta|bandung|bali|malaysia|penang|kuala lumpur|vietnam|saigon|hanoi|thailand|bangkok|chiang mai|myanmar|yangon|singapore|cambodia|siem reap|phnom penh|laos|southeast asia/.test(blob);
    if (filterCat === 'africa') return (c.continent || '').toLowerCase() === 'africa';
    if (filterCat === 'asia') return (c.continent || '').toLowerCase().includes('asia');
    return true;
  };

  const renderInner = () => {
    const allRoster = getAllAiCompanions();
    const isRand = isRandomAiAllyMode();
    const cur = getActiveAiCompanion();
    const curPref = getGlobalRomancePref();
    const rolled = isRand ? getRolledRandomAiAlly() : null;
    const q = searchQ.trim().toLowerCase();
    const filtered = allRoster.filter((c) => {
      if (!matchesCat(c)) return false;
      if (!q) return true;
      const hay = `${c.name || ''} ${c.origin || ''} ${c.role || ''} ${c.archetype || ''} ${c.continent || ''}`.toLowerCase();
      return hay.includes(q);
    });
    const showRandomFirstTile = !q || 'random ally default match country mmr'.includes(q);

    overlay.innerHTML = `
      <div class="ai-comp-modal-card">
        <div class="between" style="gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <div>
            <strong style="font-size:1.02rem;color:#fef08a;">💋 Choose Your In-Game AI Ally (🎲 Random Default + ${allRoster.length} Characters!)</strong>
            <div class="dim" style="font-size:0.74rem;margin-top:2px;">
              Pick <strong style="color:#fde047;">🎲 Random Ally (Default)</strong> to roll a fresh game-weighted regional teammate (🇷🇺 CS · 🇰🇷 SC2 · 🇵🇭🇮🇩 MLBB) with slightly varied MMR every match — or lock ANY fixed character!
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-aicomp-close>✕</button>
        </div>

        <div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:8px;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,158,196,0.28);align-items:center;">
          <span class="dim" style="font-size:0.7rem;font-weight:700;">💖 Flirt / Friend Mode:</span>
          ${ARCADE_ROMANCE_PREF_OPTIONS.map(
            (opt) => `<button type="button" class="btn ${curPref === opt.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-aicomp-pref="${opt.id}" data-set-romance-pref="${opt.id}" style="padding:2px 8px;font-size:0.68rem;">${opt.label}</button>`
          ).join('')}
          <button type="button" class="btn btn-ghost btn-xs" data-aicomp-open-langs style="margin-left:auto;padding:2px 9px;font-size:0.68rem;border-color:rgba(56,189,248,0.55);color:#bae6fd;" title="Configure Spoken Languages (hides characters who speak none of your selected languages!)">
            🌐 ${esc(getSpokenLanguagesSummaryLabel())}
          </button>
        </div>

        <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px;align-items:center;">
          <input
            type="text"
            id="aicomp-search-inp"
            class="input-field"
            value="${esc(searchQ)}"
            placeholder="🔍 Search ALL ${allRoster.length} characters (Deutsch, DC & Marvel, Harley, MOBA, SC2/WC3, MTG, HS, Russia, Korea, PH)..."
            style="flex:1;min-width:200px;padding:6px 10px;font-size:0.8rem;"
          />
          <div class="row" style="gap:4px;flex-wrap:wrap;">
            ${[
              { id: 'all', label: `✨ All (${allRoster.length})` },
              { id: 'german', label: '🇩🇪🇦🇹🇨🇭 Deutsch' },
              { id: 'multiverse', label: '🌌 Multiverse' },
              { id: 'subculture', label: '🎸 Goth/Metal/Nerd' },
              { id: 'world', label: '🌍 197 Nations' },
              { id: 'comics', label: '🦸 DC & Marvel' },
              { id: 'moba', label: '⚔️ MOBA' },
              { id: 'rts', label: '🌌 SC2 & WC3' },
              { id: 'cards', label: '🃏 MTG & HS' },
              { id: 'classes', label: '🛡️ Classes' },
              { id: 'male', label: '♂ Male' },
              { id: 'russia', label: '🇷🇺 Russia' },
              { id: 'korea', label: '🇰🇷 Korea' },
              { id: 'sea', label: '🇵🇭🌏 PH & SEA' },
              { id: 'sub', label: '💕 Submissive' },
              { id: 'cosplay', label: '🎭 Cosplay' },
              { id: 'evil', label: '😈 Evil' },
              { id: 'africa', label: '🌍 Africa' },
              { id: 'asia', label: '🌏 Asia' }
            ]
              .map(
                (t) => `<button type="button" class="btn ${filterCat === t.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-aicomp-cat="${t.id}">${t.label}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="ai-comp-grid">
          ${
            showRandomFirstTile
              ? `
                <button
                  type="button"
                  class="ai-comp-tile ${isRand ? 'is-active' : ''}"
                  data-aicomp-pick="${AI_COMPANION_RANDOM_ID}"
                  style="grid-column:1/-1;border-color:${isRand ? '#fde047' : 'rgba(250,204,21,0.55)'};background:linear-gradient(135deg, rgba(88,28,135,0.55), rgba(30,58,138,0.45));"
                >
                  <span class="ai-comp-tile-img ai-comp-emblem" style="background:radial-gradient(circle at 30% 25%, #facc15, #581c87 88%);font-size:1.35rem;display:grid;place-items:center;" aria-hidden="true">🎲</span>
                  <div class="ai-comp-tile-info" style="text-align:left;">
                    <div class="ai-comp-tile-name" style="color:#fef08a;">🎲 Random Ally (Recommended · Default Each Game!)</div>
                    <div class="ai-comp-tile-role" style="color:#e0f2fe;">
                      Rolls a new teammate every match weighted by each game's top countries (🇷🇺 CS2 · 🇰🇷 SC2/WC3 · 🇵🇭🇮🇩 MLBB) with slightly different MMR!
                      ${isRand && rolled?.companion ? `<br/><strong style="color:#86efac;">Currently Rolled: ${esc(rolled.companion.flag || '')} ${esc(rolled.companion.name)} (${esc(rolled.companion.origin || '')}) · ${rolled.allyMmr} MMR (${rolled.allyMmrDelta >= 0 ? '+' : ''}${rolled.allyMmrDelta})</strong>` : ''}
                    </div>
                  </div>
                  ${isRand ? '<span class="ai-comp-active-dot" style="background:#fde047;color:#1e1033;">✓ DEFAULT ON (Click to Reroll)</span>' : '<span class="tag tag-gold" style="font-size:0.62rem;">1ST OPTION</span>'}
                </button>
              `
              : ''
          }
          ${
            filtered.length === 0
              ? '<div class="dim" style="padding:20px;grid-column:1/-1;text-align:center;">No characters matched that search.</div>'
              : filtered
                  .map((c) => {
                    const isCur = !isRand && c.id === cur.id;
                    const cFlirt = isFlirtAllowedForCharacter(c);
                    const gSym = resolveCharacterGender(c) === 'male' ? '♂' : '♀';
                    return `
                      <button type="button" class="ai-comp-tile ${isCur ? 'is-active' : ''} ${c.isEvilTwin ? 'is-evil-tile' : ''}" data-aicomp-pick="${esc(c.id)}">
                        ${renderAiCompanionAvatarHtml(c, { cls: 'ai-comp-tile-img' })}
                        <div class="ai-comp-tile-info">
                          <div class="ai-comp-tile-name">${esc(c.flag || '')} ${esc(c.name)} <span style="opacity:0.7;font-size:0.68rem;">${gSym} ${cFlirt ? '♥' : '🤝'}</span></div>
                          <div class="ai-comp-tile-role">${esc(c.origin ? `${c.origin} · ` : '')}${esc(c.role || c.archetype || '')}</div>
                        </div>
                        ${isCur ? '<span class="ai-comp-active-dot">✓ ACTIVE</span>' : ''}
                      </button>
                    `;
                  })
                  .join('')
          }
        </div>
      </div>
    `;

    const inp = overlay.querySelector('#aicomp-search-inp');
    if (inp) {
      inp.addEventListener('input', () => {
        searchQ = inp.value;
        const pos = inp.selectionStart || searchQ.length;
        renderInner();
        const nextInp = overlay.querySelector('#aicomp-search-inp');
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch {}
        }
      });
    }
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('[data-aicomp-close]')) {
      audio.playClick();
      overlay.remove();
      return;
    }
    if (e.target.closest('[data-aicomp-open-langs]')) {
      audio.playClick();
      openSpokenLanguagesOverlay({ onChanged: () => renderInner() });
      return;
    }
    const prefBtn = e.target.closest('[data-aicomp-pref]');
    if (prefBtn) {
      const nextPref = prefBtn.getAttribute('data-aicomp-pref');
      setGlobalRomancePref(nextPref);
      audio.playClick();
      renderInner();
      return;
    }
    const catBtn = e.target.closest('[data-aicomp-cat]');
    if (catBtn) {
      filterCat = catBtn.getAttribute('data-aicomp-cat') || 'all';
      audio.playClick();
      renderInner();
      return;
    }
    const pickBtn = e.target.closest('[data-aicomp-pick]');
    if (pickBtn) {
      const cid = pickBtn.getAttribute('data-aicomp-pick');
      const picked = setActiveAiCompanionId(cid);
      const isRandPick = cid === AI_COMPANION_RANDOM_ID;
      const rolled = isRandPick ? getRolledRandomAiAlly() : null;
      const canFlirt = isFlirtAllowedForCharacter(picked);
      audio.playSpark();
      if (typeof onPicked === 'function') {
        try { onPicked(picked); } catch {}
      }
      showAllyFlirtToast({
        allyName: picked.name,
        allyIcon: picked.flag || (canFlirt ? '💋' : '🤝'),
        allyCharId: picked.id,
        text: isRandPick
          ? `🎲 Random Ally rolled ${picked.flag || ''} ${picked.name} (${rolled?.allyMmr || 1000} MMR) — ready to crush this lobby with you!`
          : canFlirt
          ? `I'm right beside you now, babe — let's crush them together! 💋✨`
          : `Ready to squad up, partner — let's crush this lobby together! 🤝🔥`,
        badge: isRandPick ? '🎲 RANDOM ALLY' : canFlirt ? 'NEW AI ALLY' : '🤝 TEAMMATE LOCKED',
        speak: true,
        forceVoice: true
      });
      overlay.remove();
    }
  });

  renderInner();
  document.body.appendChild(overlay);
  overlay.scrollTop = 0;
}

/**
 * Incoming Party Invite / Connect Request Banner (always shown prominently at top of screen until Accepted/Declined!).
 */
export function renderIncomingPartyInviteBanner(inv) {
  if (!inv) return '';
  const isJoinReq = inv.kind === 'join_request';
  return `
    <div class="invite-banner" role="alert" style="border-color:#fde047;background:linear-gradient(135deg, rgba(64,18,74,0.97), rgba(18,48,64,0.96));box-shadow:0 12px 34px rgba(0,0,0,0.65), 0 0 24px rgba(250,204,21,0.35);">
      <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
        <span class="tag tag-gold">${isJoinReq ? '🤝 JOIN GAME REQUEST' : '🎮 PARTY INVITE'}</span>
        <strong style="color:#fff7fb;">${esc(inv.fromName)}</strong>
        <span class="tag tag-violet" style="font-size:0.68rem;">${esc(inv.fromDeviceLabel || '🖥️ PC')}${inv.fromLocalPlayers === 2 ? ' · 2P Local' : ''}</span>
        <span style="font-size:0.82rem;color:#e0f2fe;">
          ${isJoinReq ? 'wants to connect to your game & play all games together!' : 'invited you to their Party — accept to play all games together!'}
        </span>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        <button type="button" class="btn btn-gold btn-xs" data-party-respond="${esc(inv.id)}:accept">✅ Accept &amp; Play Together</button>
        <button type="button" class="btn btn-ghost btn-xs" data-party-respond="${esc(inv.id)}:decline">✕ Decline</button>
      </div>
    </div>
  `;
}

/**
 * Clean Online Party & Connect Drawer (used inside Arcade Hub & World Lounge!).
 * Click any online player to Invite or Connect/Join their game — supports 2..8+ multi-device parties (max 2 per device)!
 */
export function renderOnlinePartyPanelHtml(state) {
  const pCtx = getActivePartyContext(state);
  const globalOnline = (worldPresence.snapshot?.globalOnline || []).filter((p) => !p.isSelf);
  const localP = getLocalDevicePlayers();

  return `
    <div class="mini-card stack" style="gap:8px;padding:10px 12px;border-color:rgba(56,211,153,0.55);background:rgba(12,24,36,0.92);">
      <div class="between" style="gap:8px;flex-wrap:wrap;">
        <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
          <strong style="font-size:0.84rem;color:#9cf5d2;">
            ${pCtx.inOnlineParty ? `🌐 Active Multi-Device Party (${pCtx.totalPlayers || pCtx.humanCount}P · ${esc(pCtx.formatLabel)} Fair Fight!)` : `🤖 Solo + AI Mode (${esc(pCtx.aiCompanion.name)})`}
          </strong>
          ${
            pCtx.extraOpponents > 0
              ? `<span class="tag tag-gold" style="font-size:0.64rem;">⚔️ +${pCtx.extraOpponents} Extra Enemy Rival${pCtx.extraOpponents > 1 ? 's' : ''} Added!</span>`
              : ''
          }
        </div>
        <div class="row" style="gap:5px;align-items:center;flex-wrap:wrap;">
          <span class="dim" style="font-size:0.68rem;">This Device (Max 2):</span>
          <button type="button" class="btn ${localP === 1 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-party-set-local="1">1P</button>
          <button type="button" class="btn ${localP === 2 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-party-set-local="2">2P Couch</button>
          ${pCtx.inOnlineParty ? '<button type="button" class="btn btn-ghost btn-xs" style="color:#fda4af;" data-party-leave>🚪 Leave Party</button>' : ''}
        </div>
      </div>

      ${
        pCtx.inOnlineParty
          ? `<div class="row" style="gap:6px;flex-wrap:wrap;padding:6px 8px;border-radius:10px;background:rgba(16,185,129,0.12);border:1px solid rgba(52,211,153,0.38);">
              <span style="font-size:0.72rem;color:#a7f3d0;font-weight:800;">In Party Together (${pCtx.partyMembers.length} devices · ${pCtx.humanCount} players):</span>
              ${pCtx.partyMembers
                .map(
                  (m) => `<span class="tag ${m.isHost ? 'tag-gold' : 'tag-emerald'}" style="font-size:0.67rem;">${m.online ? '🟢' : '🌙'} ${esc(m.name)} (${esc(m.deviceLabel)}${m.localPlayers === 2 ? ' · 2P' : ''})</span>`
                )
                .join('')}
              <span class="dim" style="font-size:0.68rem;width:100%;">✨ All games launched by any member play together automatically! Parties &gt; 2 scale into fair ${esc(pCtx.formatLabel)} battles.</span>
            </div>`
          : `<div class="dim" style="font-size:0.72rem;">On PC every game defaults to playing with your AI partner unless you connect to an online player below (they accept first, then all games play together — supports 3v3, 4v4+ across devices, max 2 per device!).</div>`
      }

      ${
        pCtx.incomingInvites.length > 0
          ? `<div class="stack" style="gap:6px;">
              ${pCtx.incomingInvites
                .map(
                  (inv) => `
                  <div class="mini-card between" style="padding:7px 10px;border-color:#fde047;background:rgba(76,29,88,0.65);gap:8px;flex-wrap:wrap;">
                    <span style="font-size:0.78rem;">
                      <strong>${esc(inv.fromName)}</strong> (${esc(inv.fromDeviceLabel || '🖥️ PC')}) ${inv.kind === 'join_request' ? 'wants to connect to your game!' : 'invited you to their Party!'}
                    </span>
                    <div class="row" style="gap:5px;">
                      <button type="button" class="btn btn-gold btn-xs" data-party-respond="${esc(inv.id)}:accept">✅ Accept</button>
                      <button type="button" class="btn btn-ghost btn-xs" data-party-respond="${esc(inv.id)}:decline">✕ Decline</button>
                    </div>
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }

      <div class="stack" style="gap:6px;">
        <div class="between" style="gap:6px;">
          <strong style="font-size:0.74rem;color:#fef08a;">🟢 Online Players Right Now (${globalOnline.length}) — Click to Invite or Join:</strong>
          <button type="button" class="btn btn-ghost btn-xs" data-open-world-lobby>🌐 Full Online Lounge</button>
        </div>
        ${
          globalOnline.length === 0
            ? `<div class="dim" style="font-size:0.72rem;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,0.03);">No other online devices connected right now. Open <strong>http://192.168.178.69:8088</strong> on a friend's phone, PC, or Xbox and click them here to party up!</div>`
            : `<div class="row" style="gap:6px;flex-wrap:wrap;">
                ${globalOnline
                  .map((p) => {
                    const already = Boolean(p.inMyParty);
                    const pendingOut = pCtx.outgoingInvites.some((o) => o.toId === p.id && o.status === 'pending');
                    return `
                      <div class="mini-card row" style="padding:6px 9px;gap:7px;align-items:center;border-color:${already ? '#34d399' : 'rgba(255,255,255,0.16)'};">
                        <div style="line-height:1.2;">
                          <div style="font-size:0.78rem;font-weight:800;">🟢 ${esc(p.name)} <span class="dim" style="font-weight:600;font-size:0.66rem;">${esc(p.deviceLabel || '🖥️ PC')}</span></div>
                          <div class="dim" style="font-size:0.64rem;">${p.partyGameTitle ? `Playing ${esc(p.partyGameTitle)}` : esc(p.currentTab || 'Online')}${p.partySize > 1 ? ` · Party ${p.partySize}P` : ''}</div>
                        </div>
                        ${
                          already
                            ? '<span class="tag tag-emerald" style="font-size:0.62rem;">✓ In Party</span>'
                            : pendingOut
                            ? '<span class="tag tag-gold" style="font-size:0.62rem;">⏳ Waiting Accept…</span>'
                            : `<button type="button" class="btn btn-gold btn-xs" data-party-invite="${esc(p.id)}:invite:${esc(p.name)}" title="Invite ${esc(p.name)} into your Party!">📨 Invite</button>
                               <button type="button" class="btn btn-primary btn-xs" data-party-invite="${esc(p.id)}:join_request:${esc(p.name)}" title="Request to connect to ${esc(p.name)}'s game!">🤝 Join</button>`
                        }
                      </div>`;
                  })
                  .join('')}
              </div>`
        }
      </div>
    </div>
  `;
}
