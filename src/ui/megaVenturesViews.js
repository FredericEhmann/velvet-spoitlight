// Velvet & Spotlight — 🌟 Mega Ventures UI:
// 🦸 Superhero Crime-Fighting Squad & Ninja Gym
// 📺 TV Programs, Physical Game Shows, Movies & Playable Wer-Wird-Millionär Quiz Chair
// 🏢 Compassionate Nursing Homes, Computer Science Software Company & Global Landlord (Iloilo, Germany, London, Orlando, Santorini)
// 🚔 Precinct 99 Police Organization vs. 🕶️ Criminal / Scamming Syndicate

import { CHARACTERS } from '../data/characters.js';
import {
  CRIME_SCAM_OPS,
  GYM_WORKOUTS,
  HERO_MISSIONS,
  NURSING_HOME_TIERS,
  POLICE_99_OPS,
  REAL_ESTATE_PROPERTIES,
  SOFTWARE_PRODUCTS,
  SUPERPOWERS,
  TV_MOVIE_FORMATS
} from '../data/megaVentures.js';
import { getConscienceProfile } from '../engine/conscienceEngine.js';
import {
  computeWeeklyVenturesSummary,
  ensureMegaVentures,
  getHeroSquadPower
} from '../engine/megaVenturesSim.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderHeroesAndGymSubtab(state, ui) {
  const mv = ensureMegaVentures(state);
  const squadPower = getHeroSquadPower(state);
  const selectedCharId = ui.heroPowerCharId || mv.heroSquad[0] || 'marisol';
  const selectedChar = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];
  const curPowerId = mv.heroPowers[selectedChar.id] || '';
  const squadChars = mv.heroSquad.map((id) => CHARACTERS.find((c) => c.id === id)).filter(Boolean);

  return `
    <div class="stack" style="gap:14px;">
      <!-- Top Hero Squad & Gym Banner -->
      <div class="card between" style="gap:12px;flex-wrap:wrap;border-color:rgba(167,139,250,0.58);background:linear-gradient(140deg, rgba(28,16,52,0.92), rgba(44,14,42,0.9));">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-violet">🦸 3v3 CRIME-FIGHTING HERO SQUAD</span>
            <span class="tag tag-gold">⚡ Squad Power: <strong>${squadPower}</strong></span>
            <span class="tag tag-emerald">💪 Gym Level: <strong>${mv.gymPower}</strong></span>
            <span class="tag tag-crimson">🏆 Missions Won: <strong>${mv.heroMissionsWon || 0}</strong></span>
          </div>
          <h3 style="margin-top:6px;">Assemble Your Super-Powered Squad &amp; Train at the Ninja Gym!</h3>
          <p class="muted" style="font-size:0.8rem;margin:2px 0 0;">
            Awaken <strong>Superpowers</strong> (<em>What-If Chrono-Sorcerer, Triage Angel Nurse, Emerald Gravity Belt, 3v3 Hyper Hadouken, Ice Queen, Blue Alien Ohana, 619, Deadman Gong, Invisible Champ &amp; People's Eyebrow</em>) and save both the city and cinema after Infinity War!
          </p>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          ${squadChars
            .map((ch) => {
              const p = SUPERPOWERS.find((x) => x.id === mv.heroPowers[ch.id]);
              return `<span class="tag tag-gold" style="font-size:0.72rem;">${p?.icon || '⭐'} ${esc(ch.name.split(' ')[0])}</span>`;
            })
            .join('')}
        </div>
      </div>

      <div class="grid-2" style="gap:14px;">
        <!-- LEFT: 3v3 Squad & Superpower Lab -->
        <div class="card stack" style="gap:10px;border-color:rgba(240,184,91,0.48);">
          <div class="between">
            <h3 style="margin:0;">⚡ 1. Superpower Awakening &amp; 3v3 Tag-Team Roster</h3>
            <span class="tag tag-gold">${mv.heroSquad.length}/3 Active</span>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            ${CHARACTERS.slice(0, 12)
              .map((c) => {
                const inSquad = mv.heroSquad.includes(c.id);
                const activeEdit = c.id === selectedChar.id;
                return `
                  <button class="btn ${activeEdit ? 'btn-gold' : inSquad ? 'btn-primary' : 'btn-ghost'} btn-xs" data-mv-select-hero="${esc(c.id)}">
                    ${inSquad ? '🦸' : '·'} ${esc(c.name.split(' ')[0])}
                  </button>`;
              })
              .join('')}
          </div>
          <div class="mini-card between" style="gap:8px;flex-wrap:wrap;">
            <div class="row" style="gap:8px;align-items:center;">
              <img src="${esc(selectedChar.portrait)}" alt="${esc(selectedChar.name)}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:top;border:1.5px solid var(--gold);" />
              <div>
                <strong>${esc(selectedChar.name)}</strong>
                <div class="dim" style="font-size:0.72rem;">Current Power: ${esc(SUPERPOWERS.find((p) => p.id === curPowerId)?.name || 'None assigned yet')}</div>
              </div>
            </div>
            <button class="btn ${mv.heroSquad.includes(selectedChar.id) ? 'btn-gold' : 'btn-primary'} btn-xs" data-mv-toggle-squad="${esc(selectedChar.id)}">
              ${mv.heroSquad.includes(selectedChar.id) ? '✓ On 3v3 Squad' : '+ Add to 3v3 Squad'}
            </button>
          </div>
          <div class="grid-2" style="gap:6px;max-height:260px;overflow-y:auto;">
            ${SUPERPOWERS.map(
              (p) => `
              <button
                class="mini-card stack"
                data-mv-assign-power="${esc(selectedChar.id)}:${esc(p.id)}"
                style="text-align:left;cursor:pointer;gap:3px;padding:8px;border-color:${curPowerId === p.id ? 'var(--gold)' : 'var(--border-subtle)'};background:${curPowerId === p.id ? 'rgba(64,28,58,0.88)' : 'rgba(18,9,28,0.72)'};"
              >
                <div class="between" style="gap:4px;">
                  <strong style="font-size:0.76rem;">${p.icon} ${esc(p.name)}</strong>
                  <span class="tag tag-emerald" style="font-size:0.6rem;">+${p.powerBonus}</span>
                </div>
                <span class="dim" style="font-size:0.67rem;line-height:1.35;">${esc(p.desc)}</span>
              </button>`
            ).join('')}
          </div>
        </div>

        <!-- RIGHT: 💪 Gym & Physical Dojo -->
        <div class="card stack" style="gap:10px;border-color:rgba(56,211,153,0.48);">
          <div class="between">
            <h3 style="margin:0;">💪 2. Ninja Obstacle &amp; Recovery Gym</h3>
            <span class="tag tag-emerald">Workouts: ${mv.gymWorkoutsDone || 0}</span>
          </div>
          <p class="dim" style="font-size:0.78rem;margin:0;">
            Build Physical Power for <strong>Velvet Ninja Warrior</strong> &amp; <strong>Superhero Missions</strong>—or run a <strong>Post-Shift Nurse Back-Relief Stretch</strong> to melt Cast Fatigue &amp; restore Stamina!
          </p>
          <div class="stack" style="gap:8px;">
            ${GYM_WORKOUTS.map(
              (w) => `
              <div class="mini-card between" style="gap:10px;flex-wrap:wrap;">
                <div style="flex:1;min-width:190px;">
                  <strong style="font-size:0.86rem;">${w.icon} ${esc(w.title)}</strong>
                  <div class="dim" style="font-size:0.73rem;margin-top:2px;">${esc(w.desc)}</div>
                  <div class="row" style="gap:5px;margin-top:5px;flex-wrap:wrap;">
                    <span class="tag tag-gold" style="font-size:0.62rem;">💪 Power +${w.gymPowerGain}</span>
                    <span class="tag tag-emerald" style="font-size:0.62rem;">⚡ Stamina +${w.staminaGain}</span>
                    ${w.fatigueDelta < 0 ? `<span class="tag tag-crimson" style="font-size:0.62rem;">🌿 Cast Fatigue ${w.fatigueDelta}</span>` : ''}
                  </div>
                </div>
                <button class="btn btn-gold btn-sm" data-mv-gym="${esc(w.id)}">Train · $${w.cost}</button>
              </div>`
            ).join('')}
          </div>
        </div>
      </div>

      <!-- Crime-Fighting & Multiverse Missions -->
      <div class="card stack" style="gap:10px;border-color:rgba(255,126,182,0.5);">
        <h3 style="margin:0;">🚨 3. Deploy Crime-Fighting &amp; Multiverse Rescue Missions</h3>
        <div class="grid-2" style="gap:10px;">
          ${HERO_MISSIONS.map(
            (m) => `
            <div class="mini-card stack" style="gap:7px;border-color:rgba(167,139,250,0.42);">
              <div class="between" style="gap:6px;">
                <strong style="font-size:0.88rem;color:var(--gold-soft);">${m.icon} ${esc(m.title)}</strong>
                <span class="tag ${squadPower >= m.difficulty ? 'tag-emerald' : 'tag-gold'}" style="font-size:0.64rem;">Need ${m.difficulty} · You ${squadPower}</span>
              </div>
              <p class="dim" style="font-size:0.76rem;margin:0;line-height:1.42;">${esc(m.desc)}</p>
              <div class="between" style="margin-top:auto;gap:6px;flex-wrap:wrap;">
                <span class="dim" style="font-size:0.72rem;">Reward: <strong style="color:var(--gold-soft);">$${m.payout.toLocaleString()}</strong> · +${m.rep} Rep · +${m.conscience} Conscience</span>
                <button class="btn btn-primary btn-sm" data-mv-hero-mission="${esc(m.id)}">🦸 Deploy Squad!</button>
              </div>
            </div>`
          ).join('')}
        </div>
      </div>
    </div>
  `;
}

export function renderTvQuizMoviesSubtab(state) {
  const mv = ensureMegaVentures(state);
  return `
    <div class="stack" style="gap:14px;">
      <!-- Highlight Playable Wer-Wird-Millionär Quiz Chair -->
      <div class="card between" style="gap:12px;flex-wrap:wrap;border-color:rgba(96,165,250,0.68);background:linear-gradient(140deg, rgba(14,24,62,0.95), rgba(34,12,48,0.94));">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-gold">🧠 LIVE PLAYABLE QUIZ SHOW · WER WIRD MILLIONÄR STYLE!</span>
            <span class="tag tag-emerald">🏆 Best Chair Prize: <strong>$${(mv.quizBestPrize || 0).toLocaleString()}</strong></span>
          </div>
          <h3 style="margin-top:6px;">Take the Hot Seat — 50:50 Joker, Audience &amp; 📞 Phone Your Smart Nurse Wife!</h3>
          <p class="muted" style="font-size:0.8rem;margin:2px 0 0;">
            Test your wits on Iloilo &amp; Ilonggo culture, Nursing/Scrubs, Sitcoms (<em>Friends, B99, HIMYM, Modern Family</em>), Wicked/Frozen/Stitch/Marvel What-If, Wrestling 619, CS &amp; Travel—win up to <strong>$4,000</strong>!
          </p>
        </div>
        <button class="btn btn-gold btn-lg" data-mv-open-quiz>🧠 Sit in the Millionaire Chair!</button>
      </div>

      <!-- All 8 TV Programs, Physical Game Shows, Trash TV, Movies & Creator Brand -->
      <div class="grid-2" style="gap:11px;">
        ${TV_MOVIE_FORMATS.map(
          (f) => `
          <div class="card stack" ${f.explicit ? 'data-explicit-content="1"' : ''} style="gap:8px;border-color:${f.playableQuiz ? 'rgba(96,165,250,0.58)' : 'rgba(240,184,91,0.38)'};">
            <div class="between" style="gap:6px;">
              <strong style="font-size:0.94rem;color:var(--gold-soft);">${f.icon} ${esc(f.name)}</strong>
              <span class="tag tag-violet" style="font-size:0.64rem;">${esc(f.category)}</span>
            </div>
            <p class="dim" style="font-size:0.78rem;margin:0;line-height:1.45;">${esc(f.desc)}</p>
            <div class="between" style="margin-top:auto;gap:8px;flex-wrap:wrap;padding-top:4px;">
              <span class="dim" style="font-size:0.74rem;">
                Budget: <strong>$${f.cost.toLocaleString()}</strong> · Est. Box Office: <strong style="color:#9cf5d2;">~$${f.basePayout.toLocaleString()}</strong>
              </span>
              <div class="row" style="gap:6px;">
                ${f.playableQuiz ? `<button class="btn btn-gold btn-sm" data-mv-open-quiz>🧠 Play Live Chair</button>` : ''}
                <button class="btn btn-primary btn-sm" data-mv-produce-tv="${esc(f.id)}">🎬 Produce · $${f.cost}</button>
              </div>
            </div>
          </div>`
        ).join('')}
      </div>

      ${
        mv.tvShowsProduced.length
          ? `<div class="card stack" style="gap:8px;">
              <h3 style="margin:0;">📺 Recent Premieres &amp; Box-Office Ratings</h3>
              <div class="grid-3" style="gap:8px;">
                ${mv.tvShowsProduced
                  .slice(0, 6)
                  .map(
                    (r) => `
                    <div class="mini-card stack" style="gap:3px;padding:9px;">
                      <strong style="font-size:0.8rem;">${r.icon} ${esc(r.name)}</strong>
                      <div class="dim" style="font-size:0.72rem;">Week ${r.week} · Score <strong style="color:var(--gold-soft);">${r.quality}/100</strong> · Net <strong style="color:${r.net >= 0 ? '#9cf5d2' : '#ff8ca1'};">${r.net >= 0 ? '+' : ''}$${r.net.toLocaleString()}</strong></div>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
    </div>
  `;
}

export function renderCareTechLandlordSubtab(state) {
  const mv = ensureMegaVentures(state);
  const weekly = computeWeeklyVenturesSummary(state);
  const curNh = NURSING_HOME_TIERS.find((t) => t.level === mv.nursingHomeLevel) || null;
  const nextNh = NURSING_HOME_TIERS.find((t) => t.level === (mv.nursingHomeLevel || 0) + 1) || null;

  return `
    <div class="stack" style="gap:14px;">
      <!-- Weekly Passive Income Strip -->
      <div class="card between" style="gap:10px;flex-wrap:wrap;border-color:rgba(56,211,153,0.58);background:linear-gradient(140deg, rgba(16,44,42,0.92), rgba(26,12,40,0.92));">
        <div>
          <span class="tag tag-emerald">🏢 REAL-LIFE EMPIRE PASSIVE INCOME (AUTO-PAID EVERY WEEK!)</span>
          <h3 style="margin-top:5px;">Total Weekly Cashflow: <strong style="color:var(--gold-soft);">+$${weekly.totalWeeklyIncome.toLocaleString()}/wk</strong></h3>
        </div>
        <div class="row" style="gap:7px;flex-wrap:wrap;">
          <span class="tag tag-emerald">🏥 Nursing Homes: +$${weekly.nursingIncome}/wk</span>
          <span class="tag tag-violet">💻 CS Software SaaS: +$${weekly.saasIncome}/wk</span>
          <span class="tag tag-gold">🏠 Global Rent: +$${weekly.rentIncome}/wk</span>
        </div>
      </div>

      <div class="grid-2" style="gap:14px;">
        <!-- 🏥 Compassionate Nursing Homes -->
        <div class="card stack" style="gap:10px;border-color:rgba(56,211,153,0.52);">
          <div class="between">
            <h3 style="margin:0;">🏥 Compassionate Nursing Homes</h3>
            <span class="tag tag-emerald">Level ${mv.nursingHomeLevel || 0} / 3</span>
          </div>
          <p class="dim" style="font-size:0.78rem;margin:0;line-height:1.45;">
            Build nurse-designed senior &amp; rehab sanctuaries with warm Filipino hospitality, zero burnout, and joyful gospel community!
          </p>
          ${
            curNh
              ? `<div class="mini-card stack" style="gap:4px;border-color:#38d399;background:rgba(14,44,38,0.72);">
                  <strong style="color:#9cf5d2;">Active: ${esc(curNh.name)}</strong>
                  <div class="dim" style="font-size:0.74rem;">${esc(curNh.desc)}</div>
                  <div class="row" style="gap:6px;margin-top:3px;">
                    <span class="tag tag-gold">+$${curNh.weeklyIncome}/wk</span>
                    <span class="tag tag-emerald">🕊️ +${curNh.consciencePerWeek} Good Conscience/wk</span>
                  </div>
                </div>`
              : `<div class="mini-card dim" style="font-size:0.78rem;">No Nursing Home built yet — open Level 1 to combine compassionate care with reliable weekly income!</div>`
          }
          ${
            nextNh
              ? `<div class="mini-card stack" style="gap:7px;border-color:rgba(240,184,91,0.5);">
                  <strong style="color:var(--gold-soft);">Next Tier: ${esc(nextNh.name)}</strong>
                  <div class="dim" style="font-size:0.74rem;">${esc(nextNh.desc)}</div>
                  <div class="between" style="flex-wrap:wrap;gap:6px;">
                    <span class="dim" style="font-size:0.74rem;">Pays <strong>+$${nextNh.weeklyIncome}/wk</strong> &amp; +${nextNh.consciencePerWeek} Conscience/wk</span>
                    <button class="btn btn-gold btn-sm" data-mv-upgrade-nh>🏥 Build Lv.${nextNh.level} · $${nextNh.cost.toLocaleString()}</button>
                  </div>
                </div>`
              : `<span class="tag tag-gold">✨ Max Starlight Healing Sanctuary Reached!</span>`
          }
        </div>

        <!-- 💻 Computer Science & Software Company -->
        <div class="card stack" style="gap:10px;border-color:rgba(167,139,250,0.52);">
          <div class="between">
            <h3 style="margin:0;">💻 CS &amp; Software Company</h3>
            <span class="tag tag-violet">MRR: $${mv.softwareCompany.weeklySaas || 0}/wk</span>
          </div>
          <p class="dim" style="font-size:0.78rem;margin:0;">
            <strong>${esc(mv.softwareCompany.name)}</strong> — ship clean <code>O(log n)</code> apps, zero-burnout nursing software &amp; rollback fighting engines for launch profits + compounding weekly SaaS revenue!
          </p>
          <div class="stack" style="gap:7px;">
            ${SOFTWARE_PRODUCTS.map((p) => {
              const shipped = mv.softwareCompany.shippedIds.includes(p.id);
              return `
                <div class="mini-card between" style="gap:8px;flex-wrap:wrap;border-color:${shipped ? '#a78bfa' : 'var(--border-subtle)'};">
                  <div style="flex:1;min-width:180px;">
                    <strong style="font-size:0.82rem;">${p.icon} ${esc(p.name)} ${shipped ? '<span class="tag tag-emerald" style="font-size:0.58rem;">LIVE SaaS</span>' : ''}</strong>
                    <div class="dim" style="font-size:0.71rem;">${esc(p.desc)}</div>
                  </div>
                  <button class="btn ${shipped ? 'btn-ghost' : 'btn-primary'} btn-xs" data-mv-ship-soft="${esc(p.id)}">
                    ${shipped ? `🚀 Release v2 · $${p.cost}` : `💻 Ship · $${p.cost} (+$${p.weeklySaas}/wk)`}
                  </button>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- 🏠 Global Landlord & Travel Getaways (Iloilo, Germany, London, Orlando, Santorini) -->
      <div class="card stack" style="gap:10px;border-color:rgba(240,184,91,0.52);">
        <div class="between" style="flex-wrap:wrap;gap:6px;">
          <h3 style="margin:0;">🏠 Become a Global Landlord &amp; Unlock Romantic Getaways</h3>
          <span class="tag tag-gold">✈️ Getaways Taken: ${mv.tripsTaken || 0}</span>
        </div>
        <div class="grid-3" style="gap:10px;">
          ${REAL_ESTATE_PROPERTIES.map((prop) => {
            const rec = mv.properties[prop.id];
            const owned = Boolean(rec?.owned);
            const fair = rec?.fairRent !== false;
            return `
              <div class="mini-card stack" style="gap:7px;border-color:${owned ? '#38d399' : 'var(--border-subtle)'};background:${owned ? 'rgba(16,42,40,0.78)' : 'rgba(18,9,28,0.76)'};">
                <div class="between" style="gap:5px;">
                  <strong style="font-size:0.86rem;">${prop.flag} ${esc(prop.city)}</strong>
                  <span class="tag ${owned ? 'tag-emerald' : 'tag-gold'}" style="font-size:0.62rem;">${owned ? '✓ OWNED' : `$${prop.price.toLocaleString()}`}</span>
                </div>
                <div style="font-size:0.8rem;color:#fff3f8;"><strong>${esc(prop.name)}</strong></div>
                <div class="dim" style="font-size:0.71rem;line-height:1.4;">${esc(prop.perk)}</div>
                <div class="dim" style="font-size:0.71rem;">
                  Fair Rent: <strong>$${prop.fairRent}/wk</strong> (+Conscience) · Luxury: <strong>$${prop.luxuryRent}/wk</strong>
                </div>
                <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:auto;">
                  ${
                    owned
                      ? `
                        <button class="btn ${fair ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mv-toggle-rent="${esc(prop.id)}">
                          ${fair ? '💛 Fair Rent' : '💸 Luxury Rent'}
                        </button>
                        <button class="btn btn-primary btn-xs" data-mv-trip="${esc(prop.id)}">✈️ Date Trip!</button>
                      `
                      : `<button class="btn btn-gold btn-sm" data-mv-buy-prop="${esc(prop.id)}">🏠 Buy · $${prop.price.toLocaleString()}</button>`
                  }
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

export function renderPoliceVsCrimeSubtab(state) {
  const mv = ensureMegaVentures(state);
  const cp = getConscienceProfile(state);

  return `
    <div class="stack" style="gap:14px;">
      <div class="card between" style="gap:10px;flex-wrap:wrap;border-color:rgba(96,165,250,0.55);">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag ${cp.alignment.cls}">${cp.alignment.icon} Conscience: ${cp.conscience} (${esc(cp.alignment.label)})</span>
            <span class="tag ${cp.heatRisk.cls}">Heat: ${cp.heat}/100 · ${esc(cp.heatRisk.label)}</span>
          </div>
          <h3 style="margin-top:5px;">🚔 Precinct 99 Police Taskforce vs. 🕶️ Criminal &amp; Scamming Syndicate</h3>
          <p class="muted" style="font-size:0.8rem;margin:2px 0 0;">
            Walk the badge with hilarious <strong>Brooklyn-99-style</strong> detective ops to bust scammers and protect seniors—or risk dirty cash and heavy Legal Heat in the shadows!
          </p>
        </div>
      </div>

      <div class="grid-2" style="gap:14px;">
        <!-- 🚔 Precinct 99 Police Organization -->
        <div class="card stack" style="gap:9px;border-color:rgba(96,165,250,0.58);">
          <div class="between">
            <h3 style="margin:0;color:#93c5fd;">🚔 Precinct 99 Police Org ("NOICE! TOIT!")</h3>
            <span class="tag tag-emerald">Cases Closed: ${mv.police99OpsDone || 0}</span>
          </div>
          ${POLICE_99_OPS.map(
            (op) => `
            <div class="mini-card stack" style="gap:6px;border-color:rgba(96,165,250,0.4);">
              <strong style="font-size:0.86rem;">${op.icon} ${esc(op.name)}</strong>
              <div class="dim" style="font-size:0.74rem;line-height:1.42;">${esc(op.desc)}</div>
              <div class="between" style="flex-wrap:wrap;gap:6px;">
                <span class="dim" style="font-size:0.72rem;">+$${op.payout} · +${op.rep} Rep · 🕊️ +${op.conscience} Conscience · Heat ${op.heatDelta}</span>
                <button class="btn btn-gold btn-xs" data-mv-org-op="police:${esc(op.id)}">🚔 Run Precinct Op</button>
              </div>
            </div>`
          ).join('')}
        </div>

        <!-- 🕶️ Criminal & Scamming Syndicate (hidden in Grace Mode!) -->
        <div class="card stack" data-explicit-content="1" style="gap:9px;border-color:rgba(224,66,101,0.58);">
          <div class="between">
            <h3 style="margin:0;color:#ff8ca1;">🕶️ Criminal &amp; Scamming Syndicate (High Risk!)</h3>
            <span class="tag tag-crimson">Schemes Run: ${mv.crimeOpsDone || 0}</span>
          </div>
          <p class="dim" style="font-size:0.75rem;margin:0;">
            Fast shady money comes with heavy Legal Heat and guilty conscience penalties—use Precinct 99 ops afterward if you want to clean up!
          </p>
          ${CRIME_SCAM_OPS.map(
            (op) => `
            <div class="mini-card stack" style="gap:6px;border-color:rgba(224,66,101,0.42);">
              <strong style="font-size:0.86rem;">${op.icon} ${esc(op.name)}</strong>
              <div class="dim" style="font-size:0.74rem;line-height:1.42;">${esc(op.desc)}</div>
              <div class="between" style="flex-wrap:wrap;gap:6px;">
                <span class="dim" style="font-size:0.72rem;">+$${op.payout} · Conscience ${op.conscience} · Heat +${op.heatDelta}</span>
                <button class="btn btn-primary btn-xs" data-mv-org-op="crime:${esc(op.id)}">🕶️ Execute Scheme</button>
              </div>
            </div>`
          ).join('')}
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 🧠 PLAYABLE WER-WIRD-MILLIONÄR QUIZ CHAIR MODAL (50:50 · AUDIENCE · WIFE!)
// =========================================================================
export const MILLIONAIRE_LADDER = [250, 600, 1200, 2200, 4000];

export function renderMillionaireQuizModal(state, q) {
  const item = q.questions[q.step];
  const currentPrize = q.step > 0 ? MILLIONAIRE_LADDER[q.step - 1] : 0;
  const targetPrize = MILLIONAIRE_LADDER[q.step] || 4000;

  return `
    <div class="modal-card" style="max-width:860px;border-color:rgba(96,165,250,0.75);background:radial-gradient(circle at top, rgba(30,58,138,0.6), rgba(10,12,32,0.98) 60%);">
      <div class="between" style="margin-bottom:10px;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-gold">🧠 WHO WANTS TO BE A VELVET MILLIONAIRE?</span>
            <span class="tag tag-emerald">Question ${Math.min(q.step + 1, q.questions.length)} / ${q.questions.length}</span>
            <span class="tag tag-violet">Banked: $${currentPrize.toLocaleString()}</span>
          </div>
          <h2 style="margin-top:6px;">Playing For <strong style="color:var(--gold-soft);">$${targetPrize.toLocaleString()}</strong> · ${esc(item?.topic || 'Grand Finale')}</h2>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <!-- Prize Ladder -->
      <div class="row" style="gap:6px;margin-bottom:12px;flex-wrap:wrap;">
        ${MILLIONAIRE_LADDER.map(
          (amt, idx) => `
          <span class="tag ${idx < q.step ? 'tag-emerald' : idx === q.step && !q.finished ? 'tag-gold' : ''}" style="font-size:0.72rem;">
            Q${idx + 1}: $${amt.toLocaleString()}
          </span>`
        ).join('')}
      </div>

      ${
        q.finished
          ? `
            <div class="mini-card stack" style="gap:10px;padding:18px;border-color:${q.wonAmount > 0 ? '#38d399' : '#ff6b81'};background:rgba(14,28,54,0.9);">
              <h3 style="margin:0;color:var(--gold-soft);">${q.wonGrand ? '👑 MILLIONAIRE CHAIR CHAMPION!!' : q.wonAmount > 0 ? '🎉 Smart Walk-Away / Prize Won!' : '😅 So Close — Great Laughs!'}</h3>
              <p style="font-size:0.94rem;color:#eef6ff;margin:0;line-height:1.5;">${esc(q.finishNote)}</p>
              <div class="row" style="gap:8px;flex-wrap:wrap;">
                <span class="tag tag-gold">+$${q.wonAmount.toLocaleString()} Cash Won</span>
                <span class="tag tag-emerald">+${q.repGain} Rep</span>
              </div>
              <div class="row" style="justify-content:flex-end;gap:8px;margin-top:4px;">
                <button class="btn btn-gold btn-sm" data-mv-open-quiz>🔁 Play Fresh Round</button>
                <button class="btn btn-ghost btn-sm" data-close-modal>✓ Done</button>
              </div>
            </div>
          `
          : `
            <!-- 3 Classic Wer-Wird-Millionär Lifelines -->
            <div class="row" style="gap:7px;margin-bottom:12px;flex-wrap:wrap;">
              <button class="btn ${q.lifelines.fifty ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mv-quiz-life="fifty" ${q.lifelines.fifty ? '' : 'disabled'}>
                ✂️ 50:50 Joker ${q.lifelines.fifty ? '' : '(Used)'}
              </button>
              <button class="btn ${q.lifelines.audience ? 'btn-gold' : 'btn-ghost'} btn-xs" data-mv-quiz-life="audience" ${q.lifelines.audience ? '' : 'disabled'}>
                📊 Audience Poll ${q.lifelines.audience ? '' : '(Used)'}
              </button>
              <button class="btn ${q.lifelines.wife ? 'btn-primary' : 'btn-ghost'} btn-xs" data-mv-quiz-life="wife" ${q.lifelines.wife ? '' : 'disabled'}>
                📞 Phone Your Nurse Wife! ${q.lifelines.wife ? '' : '(Used)'}
              </button>
              ${
                currentPrize > 0
                  ? `<button class="btn btn-ghost btn-xs" data-mv-quiz-walk style="margin-left:auto;">💰 Walk Away w/ $${currentPrize.toLocaleString()}</button>`
                  : ''
              }
            </div>

            ${
              q.lifelineNote
                ? `<div class="insight-box" style="margin:0 0 12px;border-color:rgba(240,184,91,0.65);">${esc(q.lifelineNote)}</div>`
                : ''
            }

            <!-- Question Box -->
            <div class="mini-card" style="padding:16px;margin-bottom:12px;border-color:rgba(240,184,91,0.58);background:rgba(12,22,58,0.92);">
              <p style="font-size:1.02rem;color:#ffffff;margin:0;line-height:1.5;font-weight:600;">${esc(item.question)}</p>
            </div>

            <!-- 4 Diamond Answer Buttons -->
            <div class="grid-2" style="gap:9px;">
              ${item.options
                .map((opt, oi) => {
                  const eliminated = q.eliminated.includes(oi);
                  const letter = ['A', 'B', 'C', 'D'][oi];
                  return `
                    <button
                      class="choice-btn"
                      data-mv-quiz-ans="${oi}"
                      ${eliminated ? 'disabled style="opacity:0.25;text-decoration:line-through;"' : 'style="text-align:left;padding:12px 14px;"'}
                    >
                      <span class="choice-style">${letter}:</span>
                      <div style="font-size:0.88rem;">${esc(opt)}</div>
                    </button>`;
                })
                .join('')}
            </div>
          `
      }
    </div>
  `;
}
