// Velvet & Spotlight — ▶ Start a Game Hub, Seamless Solo <-> Playing Together Switcher,
// 🎒 Scoped Inventory (Player-Bound vs. Character-Bound) & 🏆 Scoped Highscores (Player · Character · Combo · Discipline)

import { CHARACTERS } from '../data/characters.js';
import {
  CHARACTER_GEAR_CATALOG,
  OWNERSHIP_ARCHITECTURE_RULES,
  PLAYER_GEAR_CATALOG,
  getSignatureItemForChar
} from '../data/inventoryItems.js';
import { TASK_MMR_CATALOG } from '../engine/difficulty.js';
import { MINIGAME_LB_IDS } from './leaderboardViews.js';
import {
  ensureCharOwnership,
  ensureComboOwnership,
  ensureOwnershipLedger,
  getComboAffinityTier,
  getOwnershipBonusSummary,
  getScopedHighscoreOverview
} from '../engine/ownershipLedger.js';
import { getActivePlayerKey, getPlayerPersonaDef, getVenue } from '../engine/state.js';
import { renderAutoTimeMiniWidget } from './autoTimeViews.js';
import { renderDeviceSyncTab } from './deviceSyncViews.js';
import { renderSaveSlotsTab, renderWorldSyncTab } from './guestSyncViews.js';
import { renderWorldGuardTab } from './worldModerationViews.js';
import { getComfortProfile } from '../engine/comfortProfile.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderStartGameHubModal(
  state,
  {
    tab = 'start',
    selectedDiscipline = 'karaoke',
    invPlayerKey = 'p1',
    invCharId = 'elena',
    slotCharId = 'elena',
    worlds = [],
    onlinePeers = [],
    currentWorldId = 'main',
    currentWorldName = 'Velvet Main Universe',
    guardWorldId = null,
    modSnapshot = null,
    deviceSyncPlayerKey = 'p1',
    deviceSyncSnapshot = null,
    networkInfo = null
  } = {}
) {
  const ow = ensureOwnershipLedger(state);
  const together = Boolean(state.coop?.enabled);
  const p1Name = state.coop?.players?.p1?.name || state.playerName || 'Player 1';
  const p2Name = state.coop?.players?.p2?.name || 'Partner';
  const p1Char = getPlayerPersonaDef(state, 'p1');
  const p2Char = getPlayerPersonaDef(state, 'p2');
  const activeKey = getActivePlayerKey(state);
  const activeChar = getPlayerPersonaDef(state, activeKey);
  const bonus = getOwnershipBonusSummary(state, { playerKey: activeKey, disciplineId: selectedDiscipline });

  return `
    <div class="modal-card" style="max-width:1020px;border-color:rgba(240,184,91,0.65);background:linear-gradient(158deg, rgba(28,10,38,0.98), rgba(10,6,18,0.99));">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-gold">▶ START A GAME &amp; PLAY MODE HUB</span>
            <span class="tag ${together ? 'tag-emerald' : 'tag-violet'}">${together ? '👥 Playing Together (Co-Op)' : '🎮 Playing Solo'}</span>
            <span class="tag tag-gold">✦ Active Gear &amp; Combo Bonus: +${bonus.bonusPct}%</span>
          </div>
          <h2 style="margin-top:4px;">Launch Any Activity · Switch Solo ↔ Together Anytime</h2>
          <p class="muted" style="font-size:0.8rem;">
            Switch freely between <strong>Solo</strong> and <strong>Playing Together</strong> with zero lost progress — Player gear &amp; MMR stay on YOU, Wardrobe stays on each Character, and Combo Highscores track every Player × Character pairing!
          </p>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn ${getComfortProfile().petiteOneHand ? 'btn-gold' : 'btn-ghost'} btn-sm" data-toggle-petite-mode title="Petite One-Hand Thumb Mode for smaller phones &amp; relaxed play">📱 ${getComfortProfile().petiteOneHand ? 'Petite ON' : 'Petite'}</button>
          <button class="btn btn-ghost btn-sm" data-toggle-fullscreen title="Go Fullscreen on any device (PC, Xbox TV, Phone &amp; Tablet)">⛶ Fullscreen</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      <!-- 7 Clean Top Tabs -->
      <div class="row" style="gap:7px;margin-bottom:14px;flex-wrap:wrap;">
        <button class="btn ${tab === 'start' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-start-hub-tab="start">▶ Start &amp; Solo↔Together</button>
        <button class="btn ${tab === 'worldsync' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-start-hub-tab="worldsync">🌍 Sync / Join World</button>
        <button class="btn ${tab === 'devicesync' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-start-hub-tab="devicesync">📱 Devices Sync</button>
        <button class="btn ${tab === 'saveslots' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-start-hub-tab="saveslots">💾 Save-Slots &amp; Variants</button>
        <button class="btn ${tab === 'worldguard' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-start-hub-tab="worldguard">🛡️ World Guard</button>
        <button class="btn ${tab === 'inventory' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-start-hub-tab="inventory">🎒 Scoped Inventory</button>
        <button class="btn ${tab === 'highscores' ? 'btn-gold' : 'btn-ghost'} btn-sm" data-start-hub-tab="highscores">🏆 Scoped Highscores</button>
      </div>

      ${
        tab === 'start'
          ? renderStartLaunchTab(state, { together, p1Name, p2Name, p1Char, p2Char, activeChar })
          : tab === 'worldsync'
          ? renderWorldSyncTab(state, { worlds, onlinePeers, currentWorldId, currentWorldName })
          : tab === 'devicesync'
          ? renderDeviceSyncTab(state, { selectedPlayerKey: deviceSyncPlayerKey, snapshot: deviceSyncSnapshot, networkInfo })
          : tab === 'saveslots'
          ? renderSaveSlotsTab(state, { selectedCharId: slotCharId })
          : tab === 'worldguard'
          ? renderWorldGuardTab(state, { worlds, onlinePeers, currentWorldId, guardWorldId, modSnapshot })
          : tab === 'inventory'
          ? renderScopedInventoryTab(state, { ow, together, p1Name, p2Name, invPlayerKey, invCharId })
          : renderScopedHighscoresTab(state, { selectedDiscipline })
      }
    </div>
  `;
}

function renderStartLaunchTab(state, { together, p1Name, p2Name, p1Char, p2Char, activeChar }) {
  const defaultPartnerId = CHARACTERS.find((c) => c.id !== activeChar?.id)?.id || 'elena';
  return `
    <div class="stack" style="gap:14px;">
      <!-- Seamless 1-Click Playing Solo vs. Playing Together Switcher -->
      ${renderAutoTimeMiniWidget(state)}
      <div class="mini-card between" style="gap:10px;flex-wrap:wrap;padding:9px 12px;border-color:rgba(255,148,200,0.68);background:linear-gradient(135deg, rgba(52,16,46,0.92), rgba(24,14,42,0.94));">
        <div class="row" style="gap:9px;align-items:center;">
          <img src="assets/images/freder.jpg" alt="Freder Seric" style="width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);" />
          <img src="assets/images/graxdre.jpg" alt="GraxDRE" style="width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid #ff7eb6;margin-left:-14px;" />
          <div>
            <strong style="font-size:0.86rem;color:#fff7fb;">👑 Freder Seric &amp; 🎀 GraxDRE — Your Signature Couple Duo!</strong>
            <div class="dim" style="font-size:0.71rem;">Default P1 (Freder Seric) &amp; P2 (GraxDRE · 149cm Iloilo Gospel Nurse Queen) with custom portraits, Evil Twins &amp; keepsakes!</div>
          </div>
        </div>
        <button class="btn btn-gold btn-xs" data-activate-freder-graxdre>✨ Play as Freder &amp; GraxDRE!</button>
      </div>
      <div class="grid-2" style="gap:11px;">
        <div class="mini-card stack" style="gap:8px;border-color:${!together ? 'var(--gold)' : 'var(--border-subtle)'};background:${!together ? 'linear-gradient(140deg, rgba(58,22,52,0.92), rgba(20,10,34,0.95))' : 'rgba(18,9,28,0.78)'};">
          <div class="between" style="gap:6px;">
            <strong style="font-size:0.98rem;color:var(--gold-soft);">🎮 Playing Solo</strong>
            <span class="tag ${!together ? 'tag-gold' : ''}" style="font-size:0.66rem;">${!together ? '✓ ACTIVE MODE' : 'Available'}</span>
          </div>
          <p class="dim" style="font-size:0.76rem;margin:0;line-height:1.42;">
            Play at your own pace with Smart AI Companions in Velvet Spire &amp; Tennis. Switching to Solo keeps 100% of ${esc(p2Name)}'s personal bag, bonds, MMR &amp; highscores safely preserved!
          </p>
          <div class="row" style="gap:7px;align-items:center;">
            ${p1Char ? `<img src="${esc(p1Char.portrait)}" alt="${esc(p1Char.name)}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;object-position:top;border:1.5px solid var(--gold);" />` : '<span class="tag tag-gold">✦</span>'}
            <span style="font-size:0.78rem;"><strong>${esc(p1Name)}</strong> as <em>${esc(p1Char?.name || 'Studio Founder')}</em></span>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:auto;">
            <button class="btn ${!together ? 'btn-gold' : 'btn-primary'} btn-xs" data-set-play-together="0">
              ${!together ? '✓ Currently Playing Solo' : '🎮 Switch to Solo Now'}
            </button>
            <button class="btn btn-ghost btn-xs" data-open-persona-picker="p1">🎭 Switch P1 Character</button>
          </div>
        </div>

        <div class="mini-card stack" style="gap:8px;border-color:${together ? '#38d399' : 'var(--border-subtle)'};background:${together ? 'linear-gradient(140deg, rgba(16,46,44,0.92), rgba(20,10,36,0.95))' : 'rgba(18,9,28,0.78)'};">
          <div class="between" style="gap:6px;">
            <strong style="font-size:0.98rem;color:#9cf5d2;">👥 Playing Together (Co-Op)</strong>
            <span class="tag ${together ? 'tag-emerald' : ''}" style="font-size:0.66rem;">${together ? '✓ ACTIVE MODE' : 'Available'}</span>
          </div>
          <p class="dim" style="font-size:0.76rem;margin:0;line-height:1.42;">
            Play side-by-side on 2 Xbox Controllers, 2 Phones on Wi-Fi, or shared screen! Each player keeps their own Inventory, MMR, Action Slots, Romance Bonds &amp; Auto-Sim Comfort!
          </p>
          <div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;">
            <span style="font-size:0.76rem;">👑 <strong>${esc(p1Name)}</strong> (${esc(p1Char?.name.split(' ')[0] || 'Founder')})</span>
            <span style="font-size:0.76rem;">💎 <strong>${esc(p2Name)}</strong> (${esc(p2Char?.name.split(' ')[0] || 'Founder')})</span>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:auto;">
            <button class="btn ${together ? 'btn-gold' : 'btn-primary'} btn-xs" data-set-play-together="1">
              ${together ? '✓ Currently Playing Together' : '👥 Switch to Playing Together!'}
            </button>
            <button class="btn btn-ghost btn-xs" data-open-persona-picker="p2">🎭 Switch P2 Character</button>
            <button class="btn btn-gold btn-xs" data-find-open-2v2-pad>📱 Join Partner's 2v2 (Phone 2)</button>
            <button class="btn btn-ghost btn-xs" data-open-coop-hub>📱 Wi-Fi / Xbox Setup</button>
          </div>
        </div>
      </div>

      <!-- ONE Unified Arcade Launcher (Every Single Game Lives Here!) -->
      <div class="mini-card between" style="gap:12px;flex-wrap:wrap;padding:14px 16px;border-color:rgba(253,224,71,0.82);background:linear-gradient(135deg, rgba(46,16,58,0.96), rgba(14,34,46,0.96));">
        <div style="flex:1;min-width:220px;">
          <strong style="font-size:1.05rem;color:#fef08a;display:block;">🕹️ All Games Are Now Together in One Unified Arcade!</strong>
          <div class="dim" style="font-size:0.78rem;margin-top:3px;line-height:1.4;">
            Every game — <strong>Velvet Spire (Slay the Spire 2 Co-Op)</strong>, <strong>Mobile Velvet Legends</strong>, <strong>CS 1.6 Dust2</strong>, <strong>SwarmCraft 2 ZvZ</strong>, <strong>Mario Maker 2P</strong>, <strong>Tetris</strong>, <strong>Bejeweled</strong>, <strong>Vase Smasher</strong>, <strong>Bug Bomber</strong>, <strong>MvC2</strong>, <strong>Mario Kart</strong>, <strong>Tony Hawk 3D</strong>, <strong>Ilonggo Lingo</strong>, <strong>Millionaire Quiz</strong>, <strong>Dream Chat</strong>, <strong>Sanctuary</strong>, <strong>12-Kink Playground</strong> &amp; <strong>Family Home</strong> — is right inside the Arcade!
          </div>
        </div>
        <div class="row" style="gap:8px;flex-wrap:wrap;">
          <button class="btn btn-gold" data-open-arcade-hub style="font-weight:900;padding:10px 20px;font-size:0.94rem;">
            🕹️ Open All Games in Arcade ⟶
          </button>
          <button class="btn btn-ghost btn-sm" data-nav="karaoke" data-close-modal>🎤 Studio Career</button>
        </div>
      </div>
    </div>
  `;
}

function renderScopedInventoryTab(state, { ow, p1Name, p2Name, invPlayerKey, invCharId }) {
  const pKey = invPlayerKey === 'p2' ? 'p2' : 'p1';
  const pBucket = ow.players[pKey] || { inventory: [], equipped: [] };
  const cDef = CHARACTERS.find((c) => c.id === invCharId) || CHARACTERS[0];
  const cBucket = ensureCharOwnership(state, cDef.id);
  const sigItem = getSignatureItemForChar(cDef);
  const venue = getVenue(state);

  return `
    <div class="stack" style="gap:12px;">
      <!-- Shared Studio Cash Strip -->
      <div class="mini-card between" style="flex-wrap:wrap;gap:8px;border-color:rgba(167,139,250,0.48);">
        <span style="font-size:0.8rem;">🏢 <strong>Shared Studio Vault:</strong> Cash <strong style="color:var(--gold-soft);">$${state.cash.toLocaleString()}</strong> · Venue: <strong>${esc(venue.name)}</strong> · Rep: <strong>${state.reputation}</strong></span>
        <span class="dim" style="font-size:0.72rem;">Shared Studio Cash stays intact across Solo ↔ Playing Together!</span>
      </div>

      <div class="grid-2" style="gap:12px;">
        <!-- LEFT: 👤 PLAYER-BOUND PERSONAL BAG -->
        <div class="mini-card stack" style="gap:9px;border-color:rgba(240,184,91,0.55);">
          <div class="between" style="flex-wrap:wrap;gap:6px;">
            <strong style="color:var(--gold-soft);font-size:0.9rem;">👤 Player-Bound Personal Bag</strong>
            <div class="row" style="gap:4px;">
              <button class="btn ${pKey === 'p1' ? 'btn-gold' : 'btn-ghost'} btn-xs" data-inv-player="p1">👑 ${esc(p1Name)}</button>
              <button class="btn ${pKey === 'p2' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-inv-player="p2">💎 ${esc(p2Name)}</button>
            </div>
          </div>
          <div class="dim" style="font-size:0.72rem;">
            <strong>Follows ${esc(pKey === 'p2' ? p2Name : p1Name)} ALWAYS</strong> — even if you switch characters or toggle Solo ↔ Together! (Equip up to 2 charms · Equipped: ${pBucket.equipped.length}/2)
          </div>

          <div class="stack" style="gap:7px;">
            ${PLAYER_GEAR_CATALOG.map((item) => {
              const owned = pBucket.inventory.includes(item.id);
              const equipped = pBucket.equipped.includes(item.id);
              return `
                <div class="mini-card stack" style="gap:5px;padding:9px;border-color:${equipped ? 'var(--gold)' : 'var(--border-subtle)'};background:${equipped ? 'rgba(56,28,44,0.85)' : 'rgba(18,8,26,0.72)'};">
                  <div class="between" style="gap:6px;">
                    <strong style="font-size:0.82rem;">${item.icon} ${esc(item.name)}</strong>
                    ${
                      owned
                        ? `<button class="btn ${equipped ? 'btn-gold' : 'btn-ghost'} btn-xs" data-equip-scoped="player:${pKey}:${esc(item.id)}">${equipped ? '✓ Equipped' : 'Equip'}</button>`
                        : `<button class="btn btn-gold btn-xs" data-buy-scoped="player:${pKey}:${esc(item.id)}">Buy · $${item.price}</button>`
                    }
                  </div>
                  <div class="dim" style="font-size:0.7rem;">${esc(item.desc)}</div>
                </div>`;
            }).join('')}
          </div>
        </div>

        <!-- RIGHT: 🎭 CHARACTER-BOUND WARDROBE & PROPS -->
        <div class="mini-card stack" style="gap:9px;border-color:rgba(255,126,182,0.55);">
          <div class="between" style="flex-wrap:wrap;gap:6px;">
            <strong style="color:#ffb3d9;font-size:0.9rem;">🎭 Character-Bound Wardrobe &amp; Gear</strong>
            <span class="tag tag-crimson" style="font-size:0.65rem;">Equipped: ${cBucket.equipped.length}/2 + Signature</span>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;max-height:150px;overflow-y:auto;">
            ${CHARACTERS
              .map(
                (c) => `<button class="btn ${c.id === cDef.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-inv-char="${esc(c.id)}" style="padding:3px 7px;font-size:0.7rem;">${esc(c.name.split(' ')[0])}</button>`
              )
              .join('')}
          </div>
          <div class="dim" style="font-size:0.72rem;">
            <strong>Stays permanently on ${esc(cDef.name)}</strong> — even if you switch away or another player plays as ${esc(cDef.name.split(' ')[0])}!
          </div>

          <!-- Signature Keepsake -->
          <div class="mini-card between" style="padding:8px 10px;border-color:#38d399;background:rgba(14,40,36,0.75);">
            <div>
              <strong style="font-size:0.8rem;color:#9cf5d2;">${sigItem.icon} ${esc(sigItem.name)} (+${sigItem.bonusPct}%)</strong>
              <div class="dim" style="font-size:0.68rem;">${esc(sigItem.desc)}</div>
            </div>
            <span class="tag tag-emerald" style="font-size:0.62rem;">Innate</span>
          </div>

          <div class="stack" style="gap:7px;">
            ${CHARACTER_GEAR_CATALOG.map((item) => {
              const owned = cBucket.inventory.includes(item.id);
              const equipped = cBucket.equipped.includes(item.id);
              return `
                <div class="mini-card stack" style="gap:5px;padding:9px;border-color:${equipped ? '#ff7eb6' : 'var(--border-subtle)'};background:${equipped ? 'rgba(54,18,46,0.85)' : 'rgba(18,8,26,0.72)'};">
                  <div class="between" style="gap:6px;">
                    <strong style="font-size:0.82rem;">${item.icon} ${esc(item.name)}</strong>
                    ${
                      owned
                        ? `<button class="btn ${equipped ? 'btn-primary' : 'btn-ghost'} btn-xs" data-equip-scoped="character:${esc(cDef.id)}:${esc(item.id)}">${equipped ? '✓ Worn' : 'Equip'}</button>`
                        : `<button class="btn btn-gold btn-xs" data-buy-scoped="character:${esc(cDef.id)}:${esc(item.id)}">Gift · $${item.price}</button>`
                    }
                  </div>
                  <div class="dim" style="font-size:0.7rem;">${esc(item.desc)}</div>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderScopedHighscoresTab(state, { selectedDiscipline }) {
  const ov = getScopedHighscoreOverview(state, selectedDiscipline);
  const meta = TASK_MMR_CATALOG[selectedDiscipline] || TASK_MMR_CATALOG.karaoke;

  return `
    <div class="stack" style="gap:12px;">
      <!-- Discipline Selector across ALL 14 Disciplines -->
      <div class="row" style="gap:5px;flex-wrap:wrap;">
        ${MINIGAME_LB_IDS.map((gid) => {
          const m = TASK_MMR_CATALOG[gid];
          return `<button class="btn ${gid === selectedDiscipline ? 'btn-gold' : 'btn-ghost'} btn-xs" data-hs-discipline="${esc(gid)}">${m.icon} ${esc(m.short)}</button>`;
        }).join('')}
      </div>

      <!-- 3-Scope Highscore Breakdown for the Selected Discipline -->
      <div class="grid-3" style="gap:10px;">
        <!-- 1. 👤 PLAYER-BOUND HIGHSCORES (SOLO vs TOGETHER SPLIT!) -->
        <div class="mini-card stack" style="gap:7px;border-color:rgba(240,184,91,0.55);">
          <strong style="color:var(--gold-soft);font-size:0.85rem;">👤 Player Highscores (${meta.icon} ${esc(meta.short)})</strong>
          <div class="mini-card stack" style="gap:3px;padding:8px;">
            <strong style="font-size:0.8rem;">👑 ${esc(ov.p1Name)}</strong>
            ${
              ov.p1Rec
                ? `<div style="font-size:0.76rem;color:#fff4f9;">Overall PB: <strong style="color:var(--gold-soft);">${ov.p1Rec.bestPct}%</strong> (via 🎭 ${esc(ov.p1Rec.bestCharName)})</div>
                   <div class="dim" style="font-size:0.7rem;">🎮 Solo PB: <strong>${ov.p1Rec.bestSoloPct || 0}%</strong> · 👥 Together PB: <strong>${ov.p1Rec.bestCoopPct || 0}%</strong> · Runs: ${ov.p1Rec.plays}</div>`
                : `<div class="dim" style="font-size:0.72rem;">No runs recorded yet in ${esc(meta.short)}.</div>`
            }
          </div>
          <div class="mini-card stack" style="gap:3px;padding:8px;">
            <strong style="font-size:0.8rem;">💎 ${esc(ov.p2Name)}</strong>
            ${
              ov.p2Rec
                ? `<div style="font-size:0.76rem;color:#fff4f9;">Overall PB: <strong style="color:#ff9ec4;">${ov.p2Rec.bestPct}%</strong> (via 🎭 ${esc(ov.p2Rec.bestCharName)})</div>
                   <div class="dim" style="font-size:0.7rem;">🎮 Solo PB: <strong>${ov.p2Rec.bestSoloPct || 0}%</strong> · 👥 Together PB: <strong>${ov.p2Rec.bestCoopPct || 0}%</strong> · Runs: ${ov.p2Rec.plays}</div>`
                : `<div class="dim" style="font-size:0.72rem;">No runs recorded yet for ${esc(ov.p2Name)}.</div>`
            }
          </div>
        </div>

        <!-- 2. 🎭 CHARACTER-BOUND HIGHSCORES -->
        <div class="mini-card stack" style="gap:7px;border-color:rgba(255,126,182,0.55);">
          <strong style="color:#ffb3d9;font-size:0.85rem;">🎭 Character Records (${meta.icon} ${esc(meta.short)})</strong>
          ${
            ov.charRows.length === 0
              ? `<div class="dim" style="font-size:0.74rem;">Play ${esc(meta.short)} to log each character's personal discipline highscore!</div>`
              : ov.charRows
                  .slice(0, 5)
                  .map(
                    (c, i) => `
                    <div class="mini-card between" style="padding:7px 9px;gap:6px;">
                      <div class="row" style="gap:6px;">
                        ${c.portrait ? `<img src="${esc(c.portrait)}" style="width:24px;height:24px;border-radius:50%;object-fit:cover;object-position:top;" />` : '<span>✦</span>'}
                        <div>
                          <strong style="font-size:0.78rem;">#${i + 1} ${esc(c.charName)}</strong>
                          <div class="dim" style="font-size:0.66rem;">Set by ${esc(c.bestByPlayerName)} · ${c.plays} runs</div>
                        </div>
                      </div>
                      <span class="tag tag-gold" style="font-size:0.72rem;">${c.bestPct}%</span>
                    </div>`
                  )
                  .join('')
          }
        </div>

        <!-- 3. 🤝 PLAYER × CHARACTER COMBO HIGHSCORES & AFFINITY -->
        <div class="mini-card stack" style="gap:7px;border-color:rgba(56,211,153,0.55);">
          <strong style="color:#9cf5d2;font-size:0.85rem;">🤝 Player × Character Combos</strong>
          ${
            ov.comboRows.length === 0
              ? `<div class="dim" style="font-size:0.74rem;">Every Player × Character pairing earns its own Combo PB &amp; Role Affinity Lv.1–5!</div>`
              : ov.comboRows
                  .slice(0, 5)
                  .map(
                    (cb) => `
                    <div class="mini-card stack" style="padding:7px 9px;gap:3px;">
                      <div class="between">
                        <strong style="font-size:0.76rem;">${cb.playerKey === 'p2' ? '💎' : '👑'} ${esc(cb.playerName)} × 🎭 ${esc(cb.charName.split(' ')[0])}</strong>
                        <span class="tag tag-emerald" style="font-size:0.7rem;">${cb.bestPct}%</span>
                      </div>
                      <div class="dim" style="font-size:0.66rem;">
                        ${cb.affinity.icon} Lv.${cb.affinity.level} ${esc(cb.affinity.label)} (+${cb.affinity.bonusPct}%) · Solo ${cb.bestSoloPct || 0}% / Co-Op ${cb.bestCoopPct || 0}%
                      </div>
                    </div>`
                  )
                  .join('')
          }
        </div>
      </div>

      <!-- Clear Ownership Design Blueprint -->
      <div class="grid-4" style="gap:8px;">
        ${OWNERSHIP_ARCHITECTURE_RULES.map(
          (r) => `
          <div class="mini-card stack" style="gap:5px;border-color:${r.color}55;padding:9px;">
            <strong style="font-size:0.78rem;color:${r.color};">${r.icon} ${esc(r.title)}</strong>
            <ul style="margin:0;padding-left:14px;font-size:0.67rem;color:#dfcfe0;display:flex;flex-direction:column;gap:3px;">
              ${r.items.map((line) => `<li>${esc(line)}</li>`).join('')}
            </ul>
          </div>`
        ).join('')}
      </div>
    </div>
  `;
}
