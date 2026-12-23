// Velvet & Spotlight — 🌍 Guest World Sync, 🌱 Unsynchronized Join & 💾 Per-Character Save-Slots UI
// 1. renderGuestVisitBanner: Persistent live status bar whenever you are playing inside another player's world
// 2. renderWorldSyncTab: Join ANY world either 🔄 Synchronized (Passport + Character Save-Slot) OR 🌱 Unsynchronized (Fresh New Game)
// 3. renderSaveSlotsTab: Manage Per-Character Save-Slots at ALL times — with live Community Most-Popular ⭐ STANDARD badge!
// 4. renderReturnHomeReceiptModal: Clear Welcome Home summary for both Synchronized & Unsynchronized visits

import { CHARACTERS } from '../data/characters.js';
import { CHARACTER_STAT_VARIANTS } from '../data/characterVariants.js';
import { getPlayerGearDef } from '../data/inventoryItems.js';
import { SYNC_BOUNDARY_MATRIX, getActiveGuestVisit } from '../engine/guestWorldSync.js';
import { ensureMasteryState } from '../engine/mastery.js';
import { ensureCharOwnership, ensureOwnershipLedger } from '../engine/ownershipLedger.js';
import {
  getAllSaveSlots,
  getCharActiveSlotId,
  getCharSavedSlotIds,
  getSaveSlotDef,
  getStandardSlotId
} from '../engine/saveSlots.js';
import { getActivePlayerKey, getPlayerPersonaDef } from '../engine/state.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGuestVisitBanner(visit) {
  if (!visit?.active) return '';
  const isUnsynced = visit.syncMode === 'unsynced';
  return `
    <div class="mini-card between" style="margin:6px 14px 0;padding:8px 14px;gap:10px;flex-wrap:wrap;border-color:${isUnsynced ? '#c084fc' : '#38d399'};background:${isUnsynced ? 'linear-gradient(135deg, rgba(38,16,58,0.96), rgba(16,10,34,0.97))' : 'linear-gradient(135deg, rgba(14,48,46,0.95), rgba(24,14,44,0.96))'};box-shadow:0 4px 18px ${isUnsynced ? 'rgba(192,132,252,0.22)' : 'rgba(56,211,153,0.18)'};">
      <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;">
        <span class="tag ${isUnsynced ? 'tag-violet' : 'tag-emerald'}" style="font-size:0.7rem;">
          ${isUnsynced ? '🌱 UNSYNCED NEW-GAME GUEST' : '🔄 SYNCED GUEST ACTIVE'}
        </span>
        <strong style="font-size:0.84rem;color:#fff6fa;">
          Playing in "${esc(visit.hostWorldName)}" <span class="muted">(Host: ${esc(visit.hostName)} · Seat: ${visit.guestSeatKey.toUpperCase()})</span>
        </strong>
        <span class="tag tag-gold" style="font-size:0.68rem;">
          ${isUnsynced ? `🛡️ Fresh Run · Home "${esc(visit.homeWorldName)}" Untouched` : `🧳 Passport + Save-Slot Linked · Home: ${esc(visit.homeWorldName)}`}
        </span>
      </div>
      <div class="row" style="gap:6px;flex-wrap:wrap;">
        <button class="btn btn-ghost btn-xs" data-open-start-hub="saveslots">💾 Save-Slots</button>
        <button class="btn btn-ghost btn-xs" data-open-start-hub="worldsync">📋 Sync Rules</button>
        <button class="btn btn-gold btn-xs" data-return-home-world>
          ${isUnsynced ? '🏠 Return to My Home World (Leave Unsynced)' : '🏠 Return to My Home World & Sync Back'}
        </button>
      </div>
    </div>
  `;
}

export function renderWorldSyncTab(
  state,
  { worlds = [], onlinePeers = [], currentWorldId = 'main', currentWorldName = 'Velvet Main Universe' } = {}
) {
  const visit = getActiveGuestVisit();
  const ow = ensureOwnershipLedger(state);
  const mast = ensureMasteryState(state);
  const mySeat = visit?.active ? visit.guestSeatKey : getActivePlayerKey(state) || 'p1';
  const myBag = ow.players[mySeat] || { inventory: [], equipped: [] };
  const equippedLabels = (myBag.equipped || [])
    .map((id) => getPlayerGearDef(id))
    .filter(Boolean)
    .map((g) => `${g.icon} ${g.name}`);
  const totalMasteryXp = Object.values(mast.records || {}).reduce((s, r) => s + (r.xp || 0), 0);
  const activePersona = getPlayerPersonaDef(state, mySeat);
  const activeCharSlot = activePersona ? getSaveSlotDef(getCharActiveSlotId(activePersona.id)) : getSaveSlotDef(getStandardSlotId());

  const otherWorlds = (worlds || []).filter((w) => w.id !== currentWorldId);

  return `
    <div class="stack" style="gap:12px;">
      ${
        visit?.active
          ? `<div class="mini-card between" style="border-color:${visit.syncMode === 'unsynced' ? '#c084fc' : '#38d399'};background:${visit.syncMode === 'unsynced' ? 'rgba(38,16,58,0.88)' : 'rgba(14,48,44,0.88)'};gap:10px;flex-wrap:wrap;">
              <div>
                <span class="tag ${visit.syncMode === 'unsynced' ? 'tag-violet' : 'tag-emerald'}">
                  ${visit.syncMode === 'unsynced' ? '🌱 CURRENTLY IN UNSYNCHRONIZED FRESH NEW-GAME VISIT' : '🔄 CURRENTLY SYNCHRONIZED INSIDE ANOTHER WORLD'}
                </span>
                <h3 style="margin-top:5px;">Visiting "${esc(visit.hostWorldName)}" (Host: ${esc(visit.hostName)})</h3>
                <div class="dim" style="font-size:0.76rem;margin-top:2px;">
                  ${
                    visit.syncMode === 'unsynced'
                      ? `Running as a clean Fresh Guest seat — your Home World <strong>"${esc(visit.homeWorldName)}"</strong> &amp; Veteran Save-Slots remain 100% untouched!`
                      : `Actions helped: <strong>${visit.actionsHelped || 0}</strong> · Your Portable Passport &amp; Character Save-Slot sync cleanly back into <strong>"${esc(visit.homeWorldName)}"</strong> on return!`
                  }
                </div>
              </div>
              <button class="btn btn-gold" data-return-home-world>
                ${visit.syncMode === 'unsynced' ? '🏠 Return Home (Keep Untouched) ⟶' : '🏠 Return Home & Merge Back ⟶'}
              </button>
            </div>`
          : `<div class="mini-card between" style="border-color:rgba(240,184,91,0.52);background:rgba(44,16,44,0.82);gap:10px;flex-wrap:wrap;">
              <div>
                <span class="tag tag-gold">🧳 YOUR PORTABLE STATUS &amp; ACTIVE CHARACTER SAVE-SLOT</span>
                <div style="font-size:0.84rem;margin-top:5px;color:#fff4f9;">
                  Home World: <strong>${esc(currentWorldName)}</strong> · Mastery XP: <strong>${totalMasteryXp}</strong> · Char Slot:
                  <strong>${activeCharSlot.icon} ${esc(activeCharSlot.label)}${activeCharSlot.isStandard ? ' (⭐ Standard)' : ''}</strong>
                </div>
                <div class="dim" style="font-size:0.73rem;margin-top:3px;">
                  Personal Charms: <strong>${equippedLabels.length ? esc(equippedLabels.join(', ')) : 'None equipped yet'}</strong> · Choose <strong>🔄 Join Synchronized</strong> to carry your current status &amp; character Save-Slot, OR <strong>🌱 Join Unsynchronized</strong> for a fresh New-Game run!
                </div>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap;">
                <button class="btn btn-gold btn-xs" data-start-hub-tab="saveslots">💾 Manage Save-Slots</button>
                <button class="btn btn-ghost btn-xs" data-open-world-portal>🌐 Create / Manage Worlds</button>
              </div>
            </div>`
      }

      <!-- Worlds Available to Join (Synchronized OR Unsynchronized Fresh New Game!) -->
      <div class="mini-card stack" style="gap:8px;border-color:rgba(56,211,153,0.45);">
        <div class="between" style="flex-wrap:wrap;gap:6px;">
          <strong style="color:#9cf5d2;font-size:0.88rem;">🌍 Join Any World — Synchronized Status OR Fresh Unsynchronized New Game</strong>
          <span class="dim" style="font-size:0.72rem;">Pick how you enter each world — switch Save-Slots per character anytime!</span>
        </div>

        ${
          otherWorlds.length === 0
            ? `<div class="dim" style="font-size:0.78rem;">No other worlds found yet — click "🌐 Create / Manage Worlds" to spin up a friend's or sandbox world!</div>`
            : `<div class="grid-2" style="gap:9px;">
                ${otherWorlds
                  .map((w) => {
                    const peersHere = (onlinePeers || []).filter((p) => p.worldId === w.id && !p.isSelf);
                    const hostLabel = peersHere[0]?.name || w.creatorName || 'World Host';
                    const isPriv = Boolean(w.isPrivate);
                    const pwId = `gsync-pw-${w.id}`;
                    return `
                      <div class="mini-card stack" style="gap:7px;padding:10px;border-color:${peersHere.length ? '#38d399' : 'var(--border-subtle)'};background:rgba(18,9,30,0.86);">
                        <div class="between" style="gap:6px;">
                          <strong style="font-size:0.86rem;">${esc(w.icon || '🌍')} ${esc(w.name)}</strong>
                          <span class="tag ${isPriv ? 'tag-crimson' : 'tag-emerald'}" style="font-size:0.64rem;">
                            ${isPriv ? '🔒 Private' : '🌐 Open'}${peersHere.length ? ` · 🟢 ${peersHere.length} Online` : ''}
                          </span>
                        </div>
                        <div class="dim" style="font-size:0.72rem;">${esc(w.tagline || 'Shared multiplayer world')} · Host: <strong>${esc(hostLabel)}</strong></div>
                        ${
                          isPriv
                            ? `<input class="input-field" id="${esc(pwId)}" type="password" placeholder="World password…" style="padding:5px 8px;font-size:0.76rem;" />`
                            : ''
                        }
                        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:2px;">
                          <button class="btn btn-gold btn-xs" style="flex:1;" data-visit-host-world="${esc(w.id)}" data-visit-sync-mode="synced" data-visit-host-name="${esc(hostLabel)}" ${isPriv ? `data-visit-pw-input="${esc(pwId)}"` : ''}>
                            🔄 Join Synchronized
                          </button>
                          <button class="btn btn-primary btn-xs" style="flex:1;" data-visit-host-world="${esc(w.id)}" data-visit-sync-mode="unsynced" data-visit-host-name="${esc(hostLabel)}" ${isPriv ? `data-visit-pw-input="${esc(pwId)}"` : ''}>
                            🌱 Join Unsynchronized (New Game)
                          </button>
                        </div>
                      </div>`;
                  })
                  .join('')}
              </div>`
        }
      </div>

      <!-- Crystal-Clear 3-Column "What Saves Where & How It Interacts" Matrix -->
      <div class="grid-3" style="gap:9px;">
        ${SYNC_BOUNDARY_MATRIX.map(
          (col) => `
          <div class="mini-card stack" style="gap:6px;border-color:${col.color}66;padding:10px;">
            <div class="between" style="gap:4px;">
              <strong style="font-size:0.8rem;color:${col.color};">${col.icon} ${esc(col.title)}</strong>
            </div>
            <span class="tag" style="font-size:0.6rem;width:fit-content;border-color:${col.color}66;">${esc(col.badge)}</span>
            <ul style="margin:0;padding-left:15px;font-size:0.7rem;color:#e4d6e6;display:flex;flex-direction:column;gap:4px;line-height:1.38;">
              ${col.rules.map((r) => `<li>${esc(r)}</li>`).join('')}
            </ul>
          </div>`
        ).join('')}
      </div>
    </div>
  `;
}

// =========================================================================
// 💾 PER-CHARACTER SAVE-SLOTS MANAGER TAB
//   • Set ANY character to ANY Save-Slot at ALL times for yourself!
//   • Most Popular Save-Slot is automatically crowned ⭐ STANDARD!
//   • Switch / Load, Sync Current Status Into Slot, or Fresh New-Game Reset!
// =========================================================================
export function renderSaveSlotsTab(state, { selectedCharId = 'elena' } = {}) {
  const allSlots = getAllSaveSlots();
  const stdId = getStandardSlotId();
  const stdSlot = allSlots.find((s) => s.id === stdId) || allSlots[0];
  const charDef = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];
  const activeSlotId = getCharActiveSlotId(charDef.id);
  const activeSlotDef = getSaveSlotDef(activeSlotId);
  const savedSlotIds = new Set(getCharSavedSlotIds(charDef.id));
  const cs = state.roster?.[charDef.id] || {};
  const cOw = ensureCharOwnership(state, charDef.id);

  return `
    <div class="stack" style="gap:12px;">
      <!-- Live Community Standard Save-Slot Banner -->
      <div class="mini-card between" style="border-color:rgba(240,184,91,0.62);background:linear-gradient(135deg, rgba(54,24,48,0.92), rgba(22,12,38,0.96));gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="tag tag-gold">⭐ MOST POPULAR STANDARD SAVE-SLOT</span>
            <span class="tag tag-emerald">${stdSlot.uses || 0} Community Joins</span>
          </div>
          <h3 style="margin-top:5px;">${stdSlot.icon} ${esc(stdSlot.label)} <span class="muted" style="font-size:0.78rem;font-weight:400;">— Auto-Standard for Every Character Join</span></h3>
          <div class="dim" style="font-size:0.73rem;margin-top:2px;">
            You can assign <strong>ANY character</strong> to <strong>ANY Save-Slot</strong> at all times — your outgoing slot is automatically snapshotted so you never lose progress!
          </div>
        </div>
        <button class="btn btn-ghost btn-xs" data-start-hub-tab="worldsync">🌍 Sync Into Any World ⟶</button>
      </div>

      <!-- Pick Any Character on the Cast Roster -->
      <div class="mini-card stack" style="gap:7px;padding:10px;">
        <div class="between" style="gap:6px;flex-wrap:wrap;">
          <strong style="font-size:0.84rem;color:var(--gold-soft);">🎭 Select Any Character to Manage Their Save-Slots:</strong>
          <span class="dim" style="font-size:0.72rem;">Each character maintains independent snapshots per slot!</span>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;max-height:84px;overflow-y:auto;">
          ${CHARACTERS.map((c) => {
            const cSlot = getSaveSlotDef(getCharActiveSlotId(c.id));
            const isSel = c.id === charDef.id;
            return `
              <button class="btn ${isSel ? 'btn-gold' : 'btn-ghost'} btn-xs" data-slot-select-char="${esc(c.id)}" style="padding:4px 8px;font-size:0.72rem;display:inline-flex;align-items:center;gap:5px;">
                <img src="${esc(c.portrait)}" alt="${esc(c.name)}" style="width:18px;height:18px;border-radius:50%;object-fit:cover;object-position:top;" />
                <span>${esc(c.name.split(' ')[0])}</span>
                <span style="opacity:0.85;">${cSlot.icon}</span>
              </button>`;
          }).join('')}
        </div>
      </div>

      <!-- Selected Character Live Snapshot Preview -->
      <div class="mini-card between" style="gap:10px;flex-wrap:wrap;border-color:#ff7eb6;background:rgba(42,14,42,0.82);padding:10px 12px;">
        <div class="row" style="gap:10px;align-items:center;">
          <img src="${esc(charDef.portrait)}" alt="${esc(charDef.name)}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;object-position:top;border:1.5px solid #ff7eb6;" />
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
              <strong style="font-size:0.94rem;">${esc(charDef.name)}</strong>
              <span class="tag tag-gold" style="font-size:0.66rem;">Active Slot: ${activeSlotDef.icon} ${esc(activeSlotDef.label)}${activeSlotDef.isStandard ? ' (⭐ Standard)' : ''}</span>
            </div>
            <div class="dim" style="font-size:0.73rem;margin-top:3px;">
              Vocals <strong>${cs.stats?.vocals ?? 70}</strong> · Acting <strong>${cs.stats?.acting ?? 70}</strong> · Stage <strong>${cs.stats?.stagePresence ?? 70}</strong> · Fame <strong>${cs.fame ?? 20}</strong> · Wardrobe Owned: <strong>${(cOw.inventory || []).length}</strong> (${(cOw.equipped || []).length} worn)
            </div>
          </div>
        </div>
        <span class="tag ${cs.signed ? 'tag-emerald' : 'tag-violet'}" style="font-size:0.68rem;">${cs.signed ? '★ Signed Cast' : 'Guest / Unbound'}</span>
      </div>

      <!-- All Save-Slots Grid (Sorted: Standard First, Then Popularity) -->
      <div class="grid-2" style="gap:9px;">
        ${allSlots
          .slice()
          .sort((a, b) => (b.isStandard ? 1 : 0) - (a.isStandard ? 1 : 0) || (b.uses || 0) - (a.uses || 0))
          .map((slot) => {
            const isActive = slot.id === activeSlotId;
            const hasSnap = savedSlotIds.has(slot.id);
            return `
              <div class="mini-card stack" style="gap:7px;padding:11px;border-color:${isActive ? '#38d399' : slot.isStandard ? 'rgba(240,184,91,0.65)' : 'var(--border-subtle)'};background:${isActive ? 'linear-gradient(145deg, rgba(16,46,42,0.9), rgba(20,10,32,0.95))' : 'rgba(18,9,30,0.85)'};">
                <div class="between" style="gap:6px;flex-wrap:wrap;">
                  <strong style="font-size:0.88rem;color:${isActive ? '#9cf5d2' : '#fff4f9'};">${slot.icon} ${esc(slot.label)}</strong>
                  <div class="row" style="gap:4px;flex-wrap:wrap;">
                    ${slot.isStandard ? '<span class="tag tag-gold" style="font-size:0.6rem;">⭐ STANDARD (Most Popular)</span>' : ''}
                    ${isActive ? `<span class="tag tag-emerald" style="font-size:0.6rem;">✓ ACTIVE ON ${esc(charDef.name.split(' ')[0].toUpperCase())}</span>` : ''}
                    ${!isActive && hasSnap ? '<span class="tag tag-violet" style="font-size:0.6rem;">💾 Saved Snapshot</span>' : ''}
                  </div>
                </div>
                <div class="dim" style="font-size:0.71rem;">${esc(slot.desc || 'Personal character save-slot')} · <strong>${slot.uses || 0}</strong> community uses</div>
                <div class="row" style="gap:5px;flex-wrap:wrap;margin-top:auto;">
                  <button class="btn ${isActive ? 'btn-ghost' : 'btn-gold'} btn-xs" data-slot-assign="${esc(charDef.id)}:${esc(slot.id)}:load">
                    ${isActive ? '✓ Active Slot' : hasSnap ? '💾 Switch & Load' : '💾 Assign Slot'}
                  </button>
                  <button class="btn btn-ghost btn-xs" data-slot-assign="${esc(charDef.id)}:${esc(slot.id)}:sync_current" title="Copy ${esc(charDef.name)}'s live stats & wardrobe into this Save-Slot">
                    🔄 Sync Current Here
                  </button>
                  <button class="btn btn-ghost btn-xs" data-slot-assign="${esc(charDef.id)}:${esc(slot.id)}:fresh" title="Start a clean Fresh New-Game state for ${esc(charDef.name)} in this slot">
                    🌱 Fresh Reset
                  </button>
                </div>
              </div>`;
          })
          .join('')}
      </div>

      <!-- + Create Unlimited Custom Save-Slots -->
      <div class="mini-card between" style="gap:8px;flex-wrap:wrap;border-color:rgba(167,139,250,0.48);padding:10px 12px;">
        <strong style="font-size:0.82rem;color:#d6b8ff;">➕ Create Your Own Custom Save-Slot:</strong>
        <div class="row" style="gap:6px;flex-wrap:wrap;flex:1;justify-content:flex-end;">
          <select id="new-slot-icon" class="input-field" style="width:68px;padding:5px 6px;font-size:0.82rem;">
            <option value="💾">💾</option>
            <option value="🌟">🌟</option>
            <option value="🔥">🔥</option>
            <option value="💎">💎</option>
            <option value="❤️">❤️</option>
            <option value="🎭">🎭</option>
            <option value="🏆">🏆</option>
            <option value="🌙">🌙</option>
          </select>
          <input id="new-slot-name" class="input-field" type="text" maxlength="28" placeholder="Slot name (e.g. Couch Night, Hardcore)…" style="flex:1;min-width:190px;max-width:280px;padding:5px 9px;font-size:0.78rem;" />
          <button class="btn btn-gold btn-xs" data-slot-create>➕ Add Save-Slot</button>
        </div>
      </div>

      <!-- 🧬 Basic Character Stat Variants (Community Basis Templates for Save-Games & Save-Slots!) -->
      <div class="mini-card stack" style="gap:8px;border-color:rgba(56,211,153,0.48);padding:11px 12px;">
        <div class="between" style="flex-wrap:wrap;gap:6px;">
          <div>
            <strong style="font-size:0.86rem;color:#9cf5d2;">🧬 Basic Character Stat Variants (Save-Game &amp; Slot Basis for ${esc(charDef.name)})</strong>
            <div class="dim" style="font-size:0.71rem;">Loosely modeled starter stat spreads players want as a basis — apply cleanly to ${esc(charDef.name.split(' ')[0])}'s active slot OR seed a Fresh New-Game slot!</div>
          </div>
          <span class="tag tag-gold" style="font-size:0.64rem;">⭐ Default: Balanced All-Rounder</span>
        </div>
        <div class="grid-2" style="gap:8px;">
          ${CHARACTER_STAT_VARIANTS.map(
            (v) => `
            <div class="mini-card stack" style="gap:5px;padding:9px;border-color:${v.isDefault ? 'rgba(240,184,91,0.62)' : 'var(--border-subtle)'};background:rgba(16,9,28,0.84);">
              <div class="between" style="gap:5px;flex-wrap:wrap;">
                <strong style="font-size:0.82rem;">${v.icon} ${esc(v.label)}</strong>
                <span class="tag ${v.isDefault ? 'tag-gold' : v.isUnderdog ? 'tag-violet' : 'tag-emerald'}" style="font-size:0.6rem;">${esc(v.badge)}</span>
              </div>
              <div class="dim" style="font-size:0.68rem;line-height:1.34;">${esc(v.desc)}</div>
              <div style="font-size:0.68rem;color:#f5dff0;">
                Voc <strong>${v.stats.vocals}</strong> · Act <strong>${v.stats.acting}</strong> · Stg <strong>${v.stats.stagePresence}</strong> · Dnc <strong>${v.stats.dance}</strong> · Rel <strong>${v.stats.reliability}</strong> · Fame <strong>${v.fame}</strong>
              </div>
              <div class="row" style="gap:5px;flex-wrap:wrap;margin-top:2px;">
                <button class="btn ${v.isDefault ? 'btn-gold' : 'btn-ghost'} btn-xs" data-slot-apply-variant="${esc(charDef.id)}:${esc(activeSlotId)}:${esc(v.id)}">
                  🧬 Apply to ${esc(activeSlotDef.label)}
                </button>
                <button class="btn btn-ghost btn-xs" data-slot-fresh-variant="${esc(charDef.id)}:slot_fresh:${esc(v.id)}">
                  🌱 Seed Fresh Slot
                </button>
              </div>
            </div>`
          ).join('')}
        </div>
      </div>
    </div>
  `;
}

export function renderReturnHomeReceiptModal(receipt) {
  if (!receipt) return '';
  if (receipt.syncMode === 'unsynced') {
    return `
      <div class="modal-card" style="max-width:620px;border-color:#c084fc;background:linear-gradient(155deg, rgba(36,16,56,0.98), rgba(14,8,24,0.99));">
        <span class="tag tag-violet">🌱 RETURNED FROM UNSYNCHRONIZED NEW-GAME VISIT</span>
        <h2 style="margin-top:8px;">Welcome Back to "${esc(receipt.homeWorldName)}"</h2>
        <p class="muted" style="font-size:0.86rem;margin-top:4px;">
          You joined <strong>"${esc(receipt.hostWorldName)}"</strong> (Host: ${esc(receipt.hostName)}) completely <strong>Unsynchronized (Fresh New Game)</strong>. Your Home World, Veteran Portable Passport, Personal Charms &amp; Character Save-Slots stayed <strong>100% untouched</strong>!
        </p>
        <div class="row" style="justify-content:flex-end;gap:8px;margin-top:16px;">
          <button class="btn btn-ghost btn-sm" data-open-start-hub="saveslots">💾 View My Save-Slots</button>
          <button class="btn btn-gold" data-close-modal>✨ Continue in ${esc(receipt.homeWorldName)}</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="modal-card" style="max-width:680px;border-color:#38d399;background:linear-gradient(155deg, rgba(16,44,40,0.98), rgba(14,8,24,0.99));">
      <span class="tag tag-emerald">🏠 WELCOME BACK TO YOUR HOME WORLD · PASSPORT &amp; SAVE-SLOT SYNCED!</span>
      <h2 style="margin-top:8px;">Returned Cleanly to "${esc(receipt.homeWorldName)}"</h2>
      <p class="muted" style="font-size:0.86rem;margin-top:4px;">
        Your synchronized visit to <strong>"${esc(receipt.hostWorldName)}"</strong> (Host: ${esc(receipt.hostName)}) wrapped seamlessly — your Portable Passport &amp; Character Save-Slot merged back home while the Host's World kept its own studio state!
      </p>

      <div class="grid-2" style="gap:10px;margin:14px 0;">
        <div class="mini-card stack" style="gap:6px;border-color:#38d399;">
          <strong style="color:#9cf5d2;font-size:0.84rem;">🧳 Brought Home In Your Passport:</strong>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <span class="tag tag-gold">🎁 +$${receipt.souvenirCash} Guest Souvenir Stipend</span>
            <span class="tag tag-emerald">⭐ +${receipt.souvenirRep} Reputation</span>
            <span class="tag tag-emerald">🥋 +${receipt.masteryXpEarned} Mastery XP Merged</span>
            <span class="tag tag-gold">🏅 ${receipt.mmrsUpdated} Discipline MMR(s) Synced</span>
            <span class="tag tag-violet">🎒 ${receipt.equippedCount} Personal Charm(s) Equipped</span>
            ${receipt.syncedCharId ? `<span class="tag tag-emerald">💾 Character Save-Slot Updated</span>` : ''}
            ${receipt.newItemsBroughtHome > 0 ? `<span class="tag tag-gold">✨ +${receipt.newItemsBroughtHome} New Personal Item!</span>` : ''}
          </div>
        </div>

        <div class="mini-card stack" style="gap:6px;border-color:rgba(240,184,91,0.48);">
          <strong style="color:var(--gold-soft);font-size:0.84rem;">🌍 Safely Stayed In Host's World:</strong>
          <ul style="margin:0;padding-left:16px;font-size:0.74rem;color:#e5d6e4;display:flex;flex-direction:column;gap:4px;">
            <li>Host's Studio Cash, Musicals &amp; Empire Franchises</li>
            <li>Host's Cast Roster Wardrobe &amp; Stats</li>
            <li>Host's Conscience, Legal Heat &amp; Future Ripples</li>
            <li>Bonds formed inside "${esc(receipt.hostWorldName)}"</li>
          </ul>
        </div>
      </div>

      <div class="row" style="justify-content:flex-end;gap:8px;">
        <button class="btn btn-ghost btn-sm" data-open-start-hub="saveslots">💾 Manage Save-Slots</button>
        <button class="btn btn-ghost btn-sm" data-open-start-hub="highscores">🏆 View My Highscores</button>
        <button class="btn btn-gold" data-close-modal>✨ Continue in ${esc(receipt.homeWorldName)}</button>
      </div>
    </div>
  `;
}
