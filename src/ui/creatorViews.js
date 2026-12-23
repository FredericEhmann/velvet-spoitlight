// Velvet & Spotlight — ✨ Creator Studio (Custom World Builder) & Express Week Digest Views

import { VENUE_TIERS } from '../data/industry.js';
import { CHARACTER_STAT_VARIANTS } from '../data/characterVariants.js';
import {
  BACKDROP_PRESETS,
  CUSTOM_STAT_BUDGET,
  CUSTOM_STAT_MAX,
  CUSTOM_STAT_MIN,
  DYNAMIC_PRESETS,
  SPECIALIZATION_PRESETS,
  VOICE_PRESETS,
  getSpecializationDef
} from '../engine/creator.js';
import { AUTO_FOCUS_PRESETS } from '../engine/expressWeek.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCreatorStudio(state, ui) {
  const sub = ui.creatorSubTab || 'characters';
  const cc = state.customContent || {
    characters: [],
    locations: [],
    shows: [],
    stageSets: [],
    roles: [],
    disciplines: []
  };

  const tabs = [
    { id: 'characters', icon: '👤', label: 'Characters / People', count: cc.characters.length },
    { id: 'locations', icon: '🏛️', label: 'Locations & Venues', count: cc.locations.length },
    { id: 'shows', icon: '🎬', label: 'Shows & Events', count: cc.shows.length },
    { id: 'stageSets', icon: '🎭', label: 'Stage Sets', count: cc.stageSets.length },
    { id: 'roles', icon: '💼', label: 'Roles & Casting', count: cc.roles.length },
    { id: 'disciplines', icon: '🏆', label: 'Sports / Esports & JSON', count: cc.disciplines.length }
  ];

  let body = '';
  if (sub === 'characters') body = renderCharBuilder(state, ui, cc);
  else if (sub === 'locations') body = renderLocationBuilder(state, ui, cc);
  else if (sub === 'shows') body = renderShowBuilder(cc);
  else if (sub === 'stageSets') body = renderStageSetBuilder(cc);
  else if (sub === 'roles') body = renderRoleBuilder(cc);
  else body = renderDisciplineAndJsonBuilder(cc);

  return `
    <div class="view-header">
      <div>
        <h2>✨ Creator Studio — Build Anything Into Your World</h2>
        <p class="muted">Create custom people, locations, shows, stage sets, roles, and sports/esports leagues — everything integrates live across Dates, Karaoke, Casting, Musicals, MyGM Wrestling &amp; Co-Op!</p>
      </div>
      <span class="tag tag-gold">Live World Sandbox</span>
    </div>

    <div class="empire-subnav">
      ${tabs
        .map(
          (t) => `
          <button class="btn ${sub === t.id ? 'btn-gold' : 'btn-ghost'} btn-sm" data-creator-subtab="${t.id}">
            ${t.icon} ${t.label} ${t.count > 0 ? `<span class="tag tag-emerald" style="margin-left:4px;">${t.count}</span>` : ''}
          </button>`
        )
        .join('')}
    </div>

    ${body}
  `;
}

// 1. CHARACTER / PERSON BUILDER (FAIR 415-PT SPECIALIST SYSTEM + FOUNDER'S SIGNATURE PERK!)
function renderCharBuilder(state, ui, cc) {
  const customRoleOptions = (cc.roles || []).map((r) => r.name);
  const previewSrc = ui.creatorCharPortrait || '';
  const activeSpecId = ui.creatorCharSpec || SPECIALIZATION_PRESETS[0].id;
  const activeSpec = getSpecializationDef(activeSpecId);
  const curStats = ui.creatorCharStats || { ...activeSpec.stats };
  const totalPts =
    Number(curStats.vocals || 0) +
    Number(curStats.acting || 0) +
    Number(curStats.stagePresence || 0) +
    Number(curStats.dance || 0) +
    Number(curStats.reliability || 0);
  const remaining = CUSTOM_STAT_BUDGET - totalPts;
  const overBudget = remaining < 0;
  const peakStat = Math.max(curStats.vocals, curStats.acting, curStats.stagePresence, curStats.dance, curStats.reliability);
  const specialistTag = overBudget
    ? `⚠ Over by ${Math.abs(remaining)} pts — trim or Auto-Balance!`
    : peakStat >= 92
    ? `★ Sharp Specialist (${totalPts}/${CUSTOM_STAT_BUDGET} pts · Fair!)`
    : `⚖️ Balanced Pro (${totalPts}/${CUSTOM_STAT_BUDGET} pts · ${remaining} left)`;

  return `
    <div class="panel panel-gold" style="margin-bottom:18px;">
      <div class="between" style="flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <div>
          <h3>👤 Create a Specialized Studio Star (Fair Point-Buy + Big Strategic Perk!)</h3>
          <p class="muted" style="font-size:0.8rem;margin-top:3px;">
            <strong>Creator Advantage:</strong> Every custom star joins with <strong>$0 Signing Retainer</strong>, <strong>Lv.3 Craft Mastery</strong>, higher starting loyalty, and a permanent <strong>Signature Specialty Perk</strong> — balanced by a fair <strong>${CUSTOM_STAT_BUDGET}-point stat budget</strong> (45–96 per stat) so min-max specialization really pays off!
          </p>
        </div>
        <span class="tag ${overBudget ? 'tag-crimson' : 'tag-emerald'}" id="cr-budget-pill">${specialistTag}</span>
      </div>

      <!-- 1-Click Specialization Archetype Picker -->
      <div style="margin-bottom:14px;">
        <label class="muted" style="font-size:0.78rem;display:block;margin-bottom:7px;">1. Choose Specialization Archetype &amp; Permanent Studio Perk:</label>
        <div class="grid-3" style="gap:8px;">
          ${SPECIALIZATION_PRESETS.map(
            (sp) => `
            <button type="button" class="select-card ${activeSpecId === sp.id ? 'selected' : ''}" data-select-char-spec="${sp.id}" style="padding:10px 12px;">
              <div class="between" style="gap:6px;">
                <strong style="font-size:0.86rem;">${sp.icon} ${esc(sp.label)}</strong>
                ${activeSpecId === sp.id ? '<span class="tag tag-gold" style="font-size:0.64rem;">Active</span>' : ''}
              </div>
              <div style="font-size:0.74rem;color:#9cf5d2;margin-top:4px;font-weight:600;">✦ ${esc(sp.perkLabel)}</div>
              <div class="dim" style="font-size:0.71rem;margin-top:2px;">${esc(sp.perkDesc)}</div>
            </button>`
          ).join('')}
        </div>
      </div>

      <!-- Quick Basic Character Stat Variant Chips (Save-Game Basis Templates!) -->
      <div style="margin-bottom:12px;">
        <label class="muted" style="font-size:0.75rem;display:block;margin-bottom:6px;">🧬 Or Seed Sliders From a Basic Character Stat Variant:</label>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          ${CHARACTER_STAT_VARIANTS.map(
            (v) => `
            <button type="button" class="btn ${v.isDefault ? 'btn-gold' : 'btn-ghost'} btn-xs" data-creator-basic-variant="${esc(v.id)}" title="${esc(v.desc)}">
              ${v.icon} ${esc(v.label)} (${v.stats.vocals}/${v.stats.acting}/${v.stats.stagePresence})
            </button>`
          ).join('')}
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:12px;">
        <div class="stack" style="gap:9px;">
          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:0.76rem;">Full Name *</label>
              <input class="input-field" id="cr-char-name" placeholder="e.g. Valentina Nova" />
            </div>
            <div>
              <label class="muted" style="font-size:0.76rem;">Age</label>
              <input class="input-field" id="cr-char-age" type="number" min="18" max="75" value="26" />
            </div>
          </div>

          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:0.76rem;">Gender</label>
              <select class="input-field" id="cr-char-gender">
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="nonbinary">Non-Binary / Fluid</option>
              </select>
            </div>
            <div>
              <label class="muted" style="font-size:0.76rem;">Role / Profession</label>
              <input class="input-field" id="cr-char-role" list="cr-role-suggestions" value="${esc(activeSpec.roleHint)}" placeholder="e.g. Vocalist, Aerialist, Esports Ace" />
              <datalist id="cr-role-suggestions">
                <option value="Sultry Jazz Vocalist"></option>
                <option value="Pro-Wrestling Showstopper"></option>
                <option value="After-Dark Burlesque Star"></option>
                <option value="Esports Team Captain"></option>
                <option value="Broadway Choreographer"></option>
                ${customRoleOptions.map((rn) => `<option value="${esc(rn)}"></option>`).join('')}
              </datalist>
            </div>
          </div>

          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:0.76rem;">City &amp; Country</label>
              <input class="input-field" id="cr-char-origin" placeholder="e.g. Tokyo, Japan / Miami, USA" />
            </div>
            <div>
              <label class="muted" style="font-size:0.76rem;">Spoken Voice Accent (Neural TTS)</label>
              <select class="input-field" id="cr-char-voice">
                ${VOICE_PRESETS.map((v) => `<option value="${v.id}">${esc(v.label)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div>
            <label class="muted" style="font-size:0.76rem;">Personality &amp; Intimate Dynamic</label>
            <select class="input-field" id="cr-char-dynamic">
              ${DYNAMIC_PRESETS.map((d) => `<option value="${esc(d.id)}">${esc(d.id)}</option>`).join('')}
            </select>
          </div>

          <div>
            <label class="muted" style="font-size:0.76rem;">Personality Traits (comma-separated)</label>
            <input class="input-field" id="cr-char-traits" value="Magnetic, Witty, Fearless" />
          </div>
        </div>

        <div class="stack" style="gap:9px;">
          <div>
            <label class="muted" style="font-size:0.76rem;">Tagline / Bio</label>
            <input class="input-field" id="cr-char-tagline" placeholder="Commands every midnight room with effortless heat..." />
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Signature Opening Quote (Voiced aloud!)</label>
            <input class="input-field" id="cr-char-quote" placeholder="Pour two glasses—tonight is ours." />
          </div>

          <!-- Fair 415-Point Stat Allocator -->
          <div class="mini-card stack" style="gap:8px;border-color:${overBudget ? 'var(--crimson)' : 'rgba(240,184,91,0.42)'};">
            <div class="between" style="flex-wrap:wrap;gap:6px;">
              <strong style="font-size:0.8rem;color:var(--gold-soft);">⚖️ Talent Point Budget (${CUSTOM_STAT_MIN}–${CUSTOM_STAT_MAX} each)</strong>
              <div class="row" style="gap:6px;">
                <span id="cr-budget-count" class="tag ${overBudget ? 'tag-crimson' : 'tag-gold'}">${totalPts} / ${CUSTOM_STAT_BUDGET} pts</span>
                <button type="button" class="btn btn-ghost btn-xs" data-autobalance-char>⚖️ Auto-Balance</button>
              </div>
            </div>
            <div class="grid-3" style="gap:7px;">
              <div>
                <label class="muted" style="font-size:0.72rem;">Vocals</label>
                <input class="input-field" id="cr-char-vocals" data-cr-stat="vocals" type="number" min="${CUSTOM_STAT_MIN}" max="${CUSTOM_STAT_MAX}" value="${curStats.vocals}" />
              </div>
              <div>
                <label class="muted" style="font-size:0.72rem;">Acting</label>
                <input class="input-field" id="cr-char-acting" data-cr-stat="acting" type="number" min="${CUSTOM_STAT_MIN}" max="${CUSTOM_STAT_MAX}" value="${curStats.acting}" />
              </div>
              <div>
                <label class="muted" style="font-size:0.72rem;">Presence</label>
                <input class="input-field" id="cr-char-presence" data-cr-stat="stagePresence" type="number" min="${CUSTOM_STAT_MIN}" max="${CUSTOM_STAT_MAX}" value="${curStats.stagePresence}" />
              </div>
              <div>
                <label class="muted" style="font-size:0.72rem;">Dance / Ring</label>
                <input class="input-field" id="cr-char-dance" data-cr-stat="dance" type="number" min="${CUSTOM_STAT_MIN}" max="${CUSTOM_STAT_MAX}" value="${curStats.dance}" />
              </div>
              <div>
                <label class="muted" style="font-size:0.72rem;">Reliability</label>
                <input class="input-field" id="cr-char-reliability" data-cr-stat="reliability" type="number" min="${CUSTOM_STAT_MIN}" max="${CUSTOM_STAT_MAX}" value="${curStats.reliability}" />
              </div>
              <div style="display:flex;align-items:flex-end;">
                <div class="dim" style="font-size:0.68rem;line-height:1.3;">Trade off weak spots to hit 95–96 peak mastery!</div>
              </div>
            </div>
          </div>

          <div class="mini-card">
            <div class="between" style="gap:8px;">
              <div>
                <strong style="font-size:0.84rem;">📷 Portrait Image (Optional Upload)</strong>
                <div class="dim" style="font-size:0.74rem;">Upload any photo from phone/PC, or leave blank for a luxury Velvet Studio Portrait!</div>
              </div>
              ${previewSrc ? `<img src="${previewSrc}" alt="Preview" style="width:44px;height:56px;object-fit:cover;border-radius:8px;border:1px solid var(--gold);" />` : ''}
            </div>
            <input type="file" accept="image/*" id="cr-char-photo-file" style="margin-top:8px;font-size:0.78rem;width:100%;" />
          </div>

          <label class="row" style="gap:8px;font-size:0.82rem;cursor:pointer;">
            <input type="checkbox" id="cr-char-signed" checked />
            <span>Sign immediately for <strong>$0 Founder Retainer</strong> (ready for Casting, MyGM &amp; Musicals!)</span>
          </label>
        </div>
      </div>

      <button class="btn btn-gold" data-create-custom-char>✨ Add Specialized Star (${esc(activeSpec.icon)} ${esc(activeSpec.label)}) to Live Game!</button>
    </div>

    <div class="panel">
      <h3 style="margin-bottom:10px;">Your Custom Cast (${cc.characters.length})</h3>
      ${
        cc.characters.length === 0
          ? `<p class="muted" style="font-size:0.84rem;">No custom characters yet — create a specialized star above with a fair ${CUSTOM_STAT_BUDGET}-point build and permanent studio perk!</p>`
          : `<div class="grid-3">
              ${cc.characters
                .map((c) => {
                  const sp = getSpecializationDef(c.specialization);
                  return `
                  <div class="mini-card stack" style="gap:8px;">
                    <div class="between" style="gap:10px;">
                      <div class="row" style="gap:10px;">
                        <img src="${c.portrait}" alt="${esc(c.name)}" style="width:48px;height:60px;object-fit:cover;border-radius:8px;border:1px solid var(--gold);" />
                        <div>
                          <strong>${esc(c.name)}</strong>
                          <div class="dim" style="font-size:0.74rem;">${esc(c.role)} · ${esc(c.origin)}</div>
                          <span class="tag tag-emerald" style="font-size:0.65rem;margin-top:3px;">${sp.icon} ${esc(sp.perkLabel)}</span>
                        </div>
                      </div>
                      <div class="row" style="gap:5px;">
                        <button class="btn btn-ghost btn-xs" data-open-char="${c.id}">View</button>
                        <button class="btn btn-ghost btn-xs" data-delete-custom="characters:${c.id}">✕</button>
                      </div>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>`
      }
    </div>
  `;
}

// 2. LOCATION / VENUE BUILDER
function renderLocationBuilder(state, ui, cc) {
  const activeVenue = VENUE_TIERS[state.venueTierIndex] || VENUE_TIERS[0];
  return `
    <div class="panel panel-gold" style="margin-bottom:18px;">
      <h3 style="margin-bottom:12px;">🏛️ Create a New Location / Venue</h3>
      <div class="grid-2" style="margin-bottom:12px;">
        <div class="stack" style="gap:9px;">
          <div>
            <label class="muted" style="font-size:0.76rem;">Location / Venue Name *</label>
            <input class="input-field" id="cr-loc-name" placeholder="e.g. Tokyo Sky Penthouse / Ibiza Yacht Club" />
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Vibe / Subtitle</label>
            <input class="input-field" id="cr-loc-subtitle" placeholder="e.g. Glass-walled rooftop lounge overlooking neon skyline" />
          </div>
          <div class="grid-3">
            <div>
              <label class="muted" style="font-size:0.74rem;">Capacity</label>
              <input class="input-field" id="cr-loc-cap" type="number" min="40" max="5000" value="320" />
            </div>
            <div>
              <label class="muted" style="font-size:0.74rem;">Overhead $/wk</label>
              <input class="input-field" id="cr-loc-over" type="number" min="200" max="5000" value="800" />
            </div>
            <div>
              <label class="muted" style="font-size:0.74rem;">Ticket Mult</label>
              <input class="input-field" id="cr-loc-mult" type="number" step="0.1" min="1.0" max="3.5" value="1.8" />
            </div>
          </div>
        </div>
        <div class="stack" style="gap:9px;">
          <div>
            <label class="muted" style="font-size:0.76rem;">Venue Perk Description</label>
            <input class="input-field" id="cr-loc-perk" value="Custom VIP allure, panoramic acoustics & prestige bookings." />
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Backdrop Preset</label>
            <select class="input-field" id="cr-loc-bg-preset">
              ${BACKDROP_PRESETS.map((b) => `<option value="${b.id}">${esc(b.label)}</option>`).join('')}
            </select>
          </div>
          <div class="mini-card">
            <strong style="font-size:0.82rem;">📷 Or Upload Custom Location Backdrop</strong>
            <input type="file" accept="image/*" id="cr-loc-photo-file" style="margin-top:6px;font-size:0.78rem;width:100%;" />
          </div>
          <label class="row" style="gap:8px;font-size:0.82rem;cursor:pointer;">
            <input type="checkbox" id="cr-loc-activate" checked />
            <span>Switch my Studio to this Location right now!</span>
          </label>
        </div>
      </div>
      <button class="btn btn-gold" data-create-custom-loc>🏛️ Build Location &amp; Add to World!</button>
    </div>

    <div class="panel">
      <h3 style="margin-bottom:10px;">All World Locations &amp; Venues (Active: ${esc(activeVenue.name)})</h3>
      <div class="grid-3">
        ${VENUE_TIERS.map(
          (v) => `
          <div class="mini-card stack" style="gap:7px;border-color:${v.id === activeVenue.id ? 'var(--gold)' : 'var(--border-subtle)'};">
            <div class="between">
              <strong>${esc(v.name)}</strong>
              ${v.isCustom ? `<button class="btn btn-ghost btn-xs" data-delete-custom="locations:${v.id}">✕</button>` : '<span class="tag">Core</span>'}
            </div>
            <div class="dim" style="font-size:0.76rem;">${v.capacity} seats · $${v.weeklyOverhead}/wk · ${v.ticketMultiplier}x tickets</div>
            <button class="btn ${v.id === activeVenue.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-activate-venue="${v.id}">
              ${v.id === activeVenue.id ? '✓ Active Location' : '✦ Move Studio Here'}
            </button>
          </div>`
        ).join('')}
      </div>
    </div>
  `;
}

// 3. CUSTOM SHOW & FORMAT BUILDER
function renderShowBuilder(cc) {
  return `
    <div class="panel panel-gold" style="margin-bottom:18px;">
      <h3 style="margin-bottom:12px;">🎬 Create a Custom Show / TV Format</h3>
      <div class="grid-2" style="margin-bottom:12px;">
        <div class="stack" style="gap:9px;">
          <div>
            <label class="muted" style="font-size:0.76rem;">Show Title *</label>
            <input class="input-field" id="cr-show-name" placeholder="e.g. Midnight Velvet Talent War / Cyber Idol Live" />
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Category Badge</label>
            <input class="input-field" id="cr-show-badge" value="✨ Custom Original Show" />
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Crew Briefing Quiz Topic</label>
            <select class="input-field" id="cr-show-topic">
              <option value="casting_tv">🎬 Casting &amp; TV Showrunning</option>
              <option value="after_dark">💋 After-Dark Glamour &amp; Intimacy Craft</option>
              <option value="mygm">🤼 Pro-Wrestling Showbooking</option>
              <option value="rts">🚀 StarForge II / RTS Esports Broadcast</option>
              <option value="cards">🃏 TavernStone / Card Esports Broadcast</option>
              <option value="gamemaker">🎮 Gaming &amp; Tech Showcase</option>
              <option value="sports">⚽ Sports Talk &amp; Live Broadcast</option>
            </select>
          </div>
        </div>
        <div class="stack" style="gap:9px;">
          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:0.76rem;">Production Budget ($)</label>
              <input class="input-field" id="cr-show-cost" type="number" min="150" max="3000" value="500" />
            </div>
            <div>
              <label class="muted" style="font-size:0.76rem;">Base Payout ($)</label>
              <input class="input-field" id="cr-show-payout" type="number" min="500" max="6000" value="1650" />
            </div>
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Show Concept &amp; Hook</label>
            <input class="input-field" id="cr-show-desc" placeholder="Live auditions, backstage twists, and dramatic audience reveals..." />
          </div>
        </div>
      </div>
      <button class="btn btn-gold" data-create-custom-show>🎬 Add Show to Casting &amp; Live Events!</button>
    </div>

    <div class="panel">
      <h3 style="margin-bottom:10px;">Your Custom Shows (${cc.shows.length})</h3>
      ${
        cc.shows.length === 0
          ? `<p class="muted" style="font-size:0.84rem;">Custom shows immediately appear in <strong>GM &amp; Empire → Casting &amp; After-Dark</strong> AND <strong>Event Ops</strong>!</p>`
          : `<div class="grid-2">
              ${cc.shows
                .map(
                  (s) => `
                  <div class="mini-card between">
                    <div><strong>${esc(s.name)}</strong> <span class="tag tag-gold">${esc(s.badge)}</span><div class="dim" style="font-size:0.75rem;">Budget $${s.cost} · Base $${s.basePayout}</div></div>
                    <button class="btn btn-ghost btn-xs" data-delete-custom="shows:${s.id}">✕</button>
                  </div>`
                )
                .join('')}
            </div>`
      }
    </div>
  `;
}

// 4. CUSTOM STAGE SET BUILDER
function renderStageSetBuilder(cc) {
  return `
    <div class="panel panel-gold" style="margin-bottom:18px;">
      <h3 style="margin-bottom:12px;">🎭 Create a Custom Stage Set / Lighting Rig</h3>
      <div class="grid-2" style="margin-bottom:12px;">
        <div class="stack" style="gap:9px;">
          <div>
            <label class="muted" style="font-size:0.76rem;">Stage Set Name *</label>
            <input class="input-field" id="cr-stage-name" placeholder="e.g. Hologram Floating Runway / Gothic Candle Cathedral" />
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Aesthetic Description</label>
            <input class="input-field" id="cr-stage-desc" placeholder="Suspended crystal catwalks, rain-curtain lasers & velvet silhouettes." />
          </div>
        </div>
        <div class="grid-3">
          <div>
            <label class="muted" style="font-size:0.74rem;">Build Cost ($)</label>
            <input class="input-field" id="cr-stage-cost" type="number" min="200" max="4000" value="1200" />
          </div>
          <div>
            <label class="muted" style="font-size:0.74rem;">Visual Bonus</label>
            <input class="input-field" id="cr-stage-vis" type="number" min="5" max="40" value="24" />
          </div>
          <div>
            <label class="muted" style="font-size:0.74rem;">Chem Bonus</label>
            <input class="input-field" id="cr-stage-chem" type="number" min="2" max="25" value="12" />
          </div>
        </div>
      </div>
      <button class="btn btn-gold" data-create-custom-stage>🎭 Add Stage Set to Musicals!</button>
    </div>

    <div class="panel">
      <h3 style="margin-bottom:10px;">Your Custom Stage Sets (${cc.stageSets.length})</h3>
      ${
        cc.stageSets.length === 0
          ? `<p class="muted" style="font-size:0.84rem;">Custom stage sets appear immediately inside the <strong>Musicals</strong> designer!</p>`
          : `<div class="grid-2">
              ${cc.stageSets
                .map(
                  (st) => `
                  <div class="mini-card between">
                    <div><strong>${esc(st.name)}</strong><div class="dim" style="font-size:0.75rem;">$${st.cost} · +${st.visualBonus} Visuals · +${st.chemistryBonus} Chemistry</div></div>
                    <button class="btn btn-ghost btn-xs" data-delete-custom="stageSets:${st.id}">✕</button>
                  </div>`
                )
                .join('')}
            </div>`
      }
    </div>
  `;
}

// 5. CUSTOM ROLE & CASTING BRIEF BUILDER
function renderRoleBuilder(cc) {
  return `
    <div class="panel panel-gold" style="margin-bottom:18px;">
      <h3 style="margin-bottom:12px;">💼 Create a Custom Role / Profession (+ Live Casting Brief!)</h3>
      <div class="grid-2" style="margin-bottom:12px;">
        <div class="stack" style="gap:9px;">
          <div>
            <label class="muted" style="font-size:0.76rem;">Role / Profession Title *</label>
            <input class="input-field" id="cr-role-name" placeholder="e.g. Aerial Burlesque Performer / Esports Shoutcaster / Cyber-DJ" />
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Client / Production Company</label>
            <input class="input-field" id="cr-role-client" value="Velvet Originals Productions" />
          </div>
          <div>
            <label class="muted" style="font-size:0.76rem;">Brief Description</label>
            <input class="input-field" id="cr-role-desc" placeholder="What makes this role unforgettable on stage or camera?" />
          </div>
        </div>
        <div class="stack" style="gap:9px;">
          <div>
            <label class="muted" style="font-size:0.76rem;">Primary Talent Stat</label>
            <select class="input-field" id="cr-role-stat">
              <option value="stagePresence">Stage Presence &amp; Charisma</option>
              <option value="vocals">Vocals &amp; Voice</option>
              <option value="acting">Acting &amp; Drama</option>
              <option value="dance">Dance, Stunts &amp; Movement</option>
            </select>
          </div>
          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:0.76rem;">Casting Payout ($)</label>
              <input class="input-field" id="cr-role-payout" type="number" min="400" max="5000" value="1450" />
            </div>
            <div>
              <label class="muted" style="font-size:0.76rem;">Cast Needed</label>
              <select class="input-field" id="cr-role-count">
                <option value="1">1 Solo Lead</option>
                <option value="2">2-Person Chemistry Pair</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      <button class="btn btn-gold" data-create-custom-role>💼 Add Role &amp; Publish Casting Brief Now!</button>
    </div>

    <div class="panel">
      <h3 style="margin-bottom:10px;">Your Custom Roles (${cc.roles.length})</h3>
      ${
        cc.roles.length === 0
          ? `<p class="muted" style="font-size:0.84rem;">Creating a custom role immediately adds it to character creation AND posts a live playable casting audition inside <strong>Casting Agency</strong>!</p>`
          : `<div class="grid-2">
              ${cc.roles
                .map(
                  (r) => `
                  <div class="mini-card between">
                    <div><strong>${esc(r.name)}</strong><div class="dim" style="font-size:0.75rem;">Focus: ${esc(r.primaryStat)} · Payout $${r.payout} · ${r.rolesNeeded} role(s)</div></div>
                    <button class="btn btn-ghost btn-xs" data-delete-custom="roles:${r.id}">✕</button>
                  </div>`
                )
                .join('')}
            </div>`
      }
    </div>
  `;
}

// 6. CUSTOM SPORT / ESPORT LEAGUE & WORLD BLUEPRINT EXPORT/IMPORT
function renderDisciplineAndJsonBuilder(cc) {
  return `
    <div class="panel panel-gold" style="margin-bottom:18px;">
      <h3 style="margin-bottom:12px;">🏆 Create ANY Custom Sport or Esports League</h3>
      <div class="grid-2" style="margin-bottom:12px;">
        <div class="stack" style="gap:9px;">
          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:0.76rem;">League / Game Name *</label>
              <input class="input-field" id="cr-disc-name" placeholder="e.g. Turbo Rocket Car League / Chess Boxing" />
            </div>
            <div>
              <label class="muted" style="font-size:0.76rem;">Emoji Icon</label>
              <input class="input-field" id="cr-disc-icon" value="🏎️" maxlength="4" />
            </div>
          </div>
          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:0.76rem;">Category</label>
              <input class="input-field" id="cr-disc-cat" value="Custom Esports League" />
            </div>
            <div>
              <label class="muted" style="font-size:0.76rem;">Briefing Quiz Bank</label>
              <select class="input-field" id="cr-disc-topic">
                <option value="rts">RTS Strategy</option>
                <option value="cards">Card Strategy</option>
                <option value="moba_fps">Team Esports (MOBA/FPS)</option>
                <option value="sports">Pro Sports Tactics</option>
                <option value="mygm">Showmanship &amp; Booking</option>
              </select>
            </div>
          </div>
        </div>
        <div class="grid-2">
          <div>
            <label class="muted" style="font-size:0.74rem;">Skillset 1</label>
            <input class="input-field" id="cr-disc-s1" value="Aerial Mechanics" />
          </div>
          <div>
            <label class="muted" style="font-size:0.74rem;">Skillset 2</label>
            <input class="input-field" id="cr-disc-s2" value="Boost &amp; Rotation" />
          </div>
          <div>
            <label class="muted" style="font-size:0.74rem;">Skillset 3</label>
            <input class="input-field" id="cr-disc-s3" value="Passing Chemistry" />
          </div>
          <div>
            <label class="muted" style="font-size:0.74rem;">Skillset 4</label>
            <input class="input-field" id="cr-disc-s4" value="Overtime Clutch IQ" />
          </div>
        </div>
      </div>
      <button class="btn btn-gold" data-create-custom-disc>🏆 Add Custom League to Sports &amp; Esports!</button>
    </div>

    <div class="panel">
      <div class="between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px;">
        <h3>💾 Share / Backup Your Custom World Blueprint</h3>
        <button class="btn btn-gold btn-xs" data-export-world>📤 Copy World JSON</button>
      </div>
      <textarea class="input-field" id="cr-world-json" rows="4" placeholder="Paste an exported Velvet & Spotlight World Blueprint JSON here to import custom characters, venues, shows & leagues..."></textarea>
      <div class="row" style="margin-top:8px;">
        <button class="btn btn-primary btn-sm" data-import-world>📥 Import World Blueprint</button>
      </div>
    </div>
  `;
}

// EXPRESS AUTO-WEEK / FAST-FORWARD SEASON DIGEST MODAL
export function renderExpressDigestModal(digest) {
  const focusObj = AUTO_FOCUS_PRESETS.find((f) => f.id === digest.focus) || AUTO_FOCUS_PRESETS[0];
  return `
    <div class="modal-card" style="max-width:720px;">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-gold">⚡ ${digest.weeksSimulated > 1 ? `${digest.weeksSimulated}-WEEK SEASON FAST-FORWARD` : 'EXPRESS AUTO-WEEK COMPLETE'}</span>
          <h2 style="margin-top:6px;">Arrived at Week ${digest.endWeek} (${esc(digest.season)}, Year ${digest.year})</h2>
          <p class="muted" style="font-size:0.82rem;">Crew Autopilot Focus: ${focusObj.icon} ${esc(focusObj.label)}</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="mini-card between">
          <span class="muted">Net Cash Change</span>
          <strong style="color:${digest.cashDelta >= 0 ? 'var(--emerald)' : 'var(--crimson-soft)'};">${digest.cashDelta >= 0 ? '+' : '-'}$${Math.abs(digest.cashDelta).toLocaleString()}</strong>
        </div>
        <div class="mini-card between">
          <span class="muted">Reputation Change</span>
          <strong style="color:var(--gold-soft);">${digest.repDelta >= 0 ? '+' : ''}${digest.repDelta}</strong>
        </div>
      </div>

      <div class="insight-box" style="margin-bottom:16px;">
        <strong style="display:block;margin-bottom:6px;">Highlights Your Crew Pulled Off:</strong>
        <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px;font-size:0.84rem;">
          ${(digest.highlights || ['Steady studio operations!']).map((h) => `<li>${esc(h)}</li>`).join('')}
        </ul>
      </div>

      <div class="row" style="justify-content:flex-end;gap:8px;">
        <button class="btn btn-ghost" data-express-sim="1">⚡ Auto-Sim Another Week</button>
        <button class="btn btn-gold" data-close-modal>Take Back Direct Control ✦</button>
      </div>
    </div>
  `;
}
