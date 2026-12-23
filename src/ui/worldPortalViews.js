// Velvet & Spotlight — 🌐 Multi-World Universe Portal UI
// Browse & dive into any open world, unlock password-protected worlds,
// configure per-world Player Blocking & Action Moderation, or create a new world with a Basic Character Variant basis!

import { CHARACTER_STAT_VARIANTS, DEFAULT_CHARACTER_VARIANT_ID } from '../data/characterVariants.js';
import { WORLD_POLICY_PRESETS } from '../engine/worldModeration.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderWorldPortalModal({
  worlds = [],
  activeWorldId = 'main',
  activeWorldMeta = null,
  networkInfo = null,
  lockedWorld = null
} = {}) {
  const cur = worlds.find((w) => w.id === activeWorldId) || activeWorldMeta || {
    id: activeWorldId,
    name: 'Velvet Main Universe',
    icon: '🌟',
    isPrivate: false,
    onlineCount: 1,
    week: 1
  };
  const baseLan = networkInfo?.lanUrl || window.location.origin;
  const shareUrl = `${baseLan}/?world=${encodeURIComponent(cur.id)}`;
  const xboxShareUrl = `${baseLan}/xbox?world=${encodeURIComponent(cur.id)}`;

  return `
    <div class="modal-card" style="max-width:920px;">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-gold">🌍 Multi-World Universe Portal · ${worlds.length} World${worlds.length === 1 ? '' : 's'} Available</span>
          <h2 style="margin-top:6px;">Choose Your World — or Create a Private World!</h2>
          <p class="muted" style="font-size:0.84rem;">
            Dive into any open world immediately, unlock password-protected private worlds for you &amp; your partner/friends, or launch your own separate universe with its own cast, ventures, dates &amp; story!
          </p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      ${
        lockedWorld
          ? `<div class="panel" style="margin-bottom:14px;border-color:var(--crimson-soft);background:rgba(62,14,42,0.82);">
              <div class="between" style="flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                <div>
                  <span class="tag tag-crimson">🔒 PASSWORD REQUIRED</span>
                  <h3 style="margin-top:5px;">Unlock "${esc(lockedWorld.name || lockedWorld.id)}"</h3>
                </div>
              </div>
              <div class="row" style="gap:8px;">
                <input class="input-field" id="wp-unlock-pw-${esc(lockedWorld.id)}" type="password" placeholder="Enter world password..." style="flex:1;" />
                <button class="btn btn-gold btn-sm" data-wp-join="${esc(lockedWorld.id)}" data-wp-pw-input="wp-unlock-pw-${esc(lockedWorld.id)}">🔓 Unlock &amp; Enter</button>
              </div>
            </div>`
          : ''
      }

      <!-- Active World Banner + Share Link -->
      <div class="mini-card stack" style="margin-bottom:14px;gap:8px;border-color:var(--gold);background:linear-gradient(135deg, rgba(44,18,46,0.85), rgba(20,10,30,0.88));">
        <div class="between" style="flex-wrap:wrap;gap:8px;">
          <div>
            <span class="tag tag-emerald">★ CURRENTLY INSIDE</span>
            <strong style="margin-left:6px;font-size:1rem;">${esc(cur.icon || '🌍')} ${esc(cur.name)}</strong>
            <span class="tag ${cur.isPrivate ? 'tag-crimson' : 'tag-violet'}" style="margin-left:5px;font-size:0.68rem;">
              ${cur.isPrivate ? '🔒 Password-Protected' : '🌐 Open World'}
            </span>
          </div>
          <div class="row" style="gap:6px;">
            <span class="dim" style="font-size:0.75rem;">🟢 ${cur.onlineCount || 1} Online · Wk ${cur.week || 1}</span>
            <button class="btn btn-ghost btn-xs" data-wp-refresh title="Refresh worlds list">↻ Refresh</button>
          </div>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <input class="input-field" id="wp-share-url" readonly value="${esc(shareUrl)}" style="flex:1;min-width:200px;font-size:0.76rem;padding:6px 10px;" />
          <button class="btn btn-gold btn-xs" data-copy-wp-url="wp-share-url">📋 Copy Invite Link</button>
          <button class="btn btn-ghost btn-xs" data-copy-text="${esc(xboxShareUrl)}">🎮 Copy Xbox Link</button>
        </div>
      </div>

      <!-- 1. BROWSE & ENTER ANY WORLD -->
      <div style="margin-bottom:16px;">
        <div class="between" style="margin-bottom:9px;flex-wrap:wrap;gap:6px;">
          <strong style="color:var(--gold-soft);font-size:0.95rem;">🌐 All Worlds — Click Any World to Dive In</strong>
          <button class="btn btn-ghost btn-xs" data-wp-forget-passwords title="Clear saved private world passwords on this device">🔒 Lock Saved Private Worlds</button>
        </div>
        <div class="grid-2" style="gap:10px;">
          ${worlds
            .map((w) => {
              const isActive = w.id === activeWorldId;
              const needsPw = w.isPrivate && !w.hasAccess;
              return `
                <div class="mini-card stack" style="gap:8px;border-color:${isActive ? 'var(--gold)' : w.isPrivate ? 'rgba(224,66,101,0.48)' : 'var(--border-subtle)'};">
                  <div class="between" style="gap:6px;flex-wrap:wrap;">
                    <div>
                      <strong>${esc(w.icon || '🌍')} ${esc(w.name)}</strong>
                      ${isActive ? '<span class="tag tag-gold" style="margin-left:5px;font-size:0.64rem;">Active</span>' : ''}
                    </div>
                    <span class="tag ${w.isPrivate ? 'tag-crimson' : 'tag-emerald'}" style="font-size:0.65rem;">
                      ${w.isPrivate ? (w.hasAccess ? '🔓 Private (Unlocked)' : '🔒 Password Needed') : '🌐 Open'}
                    </span>
                  </div>
                  <div class="muted" style="font-size:0.76rem;">${esc(w.tagline || 'Shared continuous Velvet & Spotlight universe.')}</div>
                  <div class="dim" style="font-size:0.72rem;">
                    🟢 ${w.onlineCount} Online · 👥 ${w.knownCount} Players · 🏢 ${w.venturesCount} Ventures · Wk ${w.week} · by ${esc(w.creatorName)}
                  </div>
                  <div class="row" style="gap:6px;flex-wrap:wrap;">
                    ${
                      isActive
                        ? `<button class="btn btn-ghost btn-xs" disabled style="flex:1;">✓ Current World</button>`
                        : needsPw
                        ? `<input class="input-field" id="wp-pw-${esc(w.id)}" type="password" placeholder="Password..." style="flex:1;padding:6px 9px;font-size:0.78rem;" />
                           <button class="btn btn-primary btn-xs" data-wp-join="${esc(w.id)}" data-wp-pw-input="wp-pw-${esc(w.id)}">🔓 Unlock</button>`
                        : `<button class="btn btn-gold btn-xs" style="flex:1;" data-wp-join="${esc(w.id)}">🚀 Enter "${esc(w.name)}"</button>`
                    }
                    <button class="btn btn-ghost btn-xs" data-open-world-guard="${esc(w.id)}" title="Manage blocked players &amp; action filters for ${esc(w.name)}">🛡️ Guard &amp; Blocks</button>
                  </div>
                </div>`;
            })
            .join('')}
        </div>
      </div>

      <!-- 2. CREATE A NEW PUBLIC OR PASSWORD-PROTECTED WORLD -->
      <div class="panel panel-gold" style="padding:16px;">
        <div class="between" style="margin-bottom:10px;flex-wrap:wrap;gap:6px;">
          <div>
            <strong style="color:var(--gold-soft);font-size:1rem;">✨ Create a Brand-New World (Public or Password-Protected!)</strong>
            <div class="dim" style="font-size:0.76rem;">Starts a fresh isolated universe with its own cast roster, weekly story, ventures &amp; online lounge — add a password to keep it strictly private!</div>
          </div>
        </div>

        <div class="grid-2" style="gap:10px;margin-bottom:10px;">
          <div>
            <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:4px;">World Name *</label>
            <input class="input-field" id="wp-new-name" placeholder="e.g. Date Night Private Lounge / Pro Wrestling Realm" />
          </div>
          <div>
            <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:4px;">Icon &amp; Vibe</label>
            <div class="row" style="gap:6px;flex-wrap:nowrap;">
              <select class="input-field" id="wp-new-icon" style="width:74px;padding:10px 6px;">
                <option value="🌍">🌍</option>
                <option value="🔒">🔒</option>
                <option value="💋">💋</option>
                <option value="🤼">🤼</option>
                <option value="🎭">🎭</option>
                <option value="🚀">🚀</option>
                <option value="👑">👑</option>
              </select>
              <input class="input-field" id="wp-new-tagline" placeholder="Short theme or rules for this world..." style="flex:1;" />
            </div>
          </div>
        </div>

        <div class="grid-2" style="gap:10px;margin-bottom:10px;">
          <div>
            <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:4px;">Access &amp; Privacy</label>
            <select class="input-field" id="wp-new-privacy">
              <option value="open">🌐 Open World — Anyone Can Enter</option>
              <option value="private">🔒 Password-Protected Private World</option>
            </select>
          </div>
          <div id="wp-new-pw-wrap">
            <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:4px;">World Password (set to make private!)</label>
            <input class="input-field" id="wp-new-password" type="password" placeholder="Optional for open; required for 🔒 Private" />
          </div>
        </div>

        <div class="grid-3" style="gap:10px;margin-bottom:12px;">
          <div>
            <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:4px;">🧬 Basic Character Stat Basis (Default)</label>
            <select class="input-field" id="wp-new-variant">
              ${CHARACTER_STAT_VARIANTS.map(
                (v) =>
                  `<option value="${esc(v.id)}" ${v.id === DEFAULT_CHARACTER_VARIANT_ID ? 'selected' : ''}>${v.icon} ${esc(v.label)}${v.isDefault ? ' (Recommended Default)' : ''}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:4px;">🛡️ Default World Guard Policy</label>
            <select class="input-field" id="wp-new-policy">
              ${WORLD_POLICY_PRESETS.map(
                (p) => `<option value="${esc(p.id)}" ${p.isDefault ? 'selected' : ''}>${p.icon} ${esc(p.label)}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:4px;">⛔ Pre-Block Players (Optional)</label>
            <input class="input-field" id="wp-new-blocked" type="text" placeholder="Comma-separated names to block…" />
          </div>
        </div>

        <button class="btn btn-primary" data-wp-create>✨ Create &amp; Dive Into New World!</button>
      </div>
    </div>
  `;
}
