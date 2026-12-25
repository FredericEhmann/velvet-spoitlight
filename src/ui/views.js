// Velvet & Spotlight — Rich Interactive UI Views

import { CHARACTERS } from '../data/characters.js';
import { filterCharactersBySpokenLanguages, getSpokenLanguagesSummaryLabel } from '../engine/languagePreferences.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { renderAiFlirtBannerCardHtml } from '../engine/allyHypeAnnouncer.js';
import { isFrederAndWifeTwoControllerMode, renderVictoryVideoSlotHtml } from './victoryVideoStudio.js';
import { ensureEvilMirrorState, getEvilAlterEgo, isCharInEvilMode } from '../data/evilAlterEgos.js';
import { HANGOUT_SCENARIOS } from '../data/hangouts.js';
import { COURT_INVITE_LINES, COURT_EVENING_SCENARIOS, getCourtInviteInfo } from '../data/harem.js';
import { KARAOKE_ENCOUNTERS } from '../data/karaokeEncounters.js';
import {
  VENUE_TIERS,
  KARAOKE_SONGS,
  KARAOKE_SITUATIONS,
  CASTING_BRIEFS,
  EVENT_TEMPLATES,
  MUSICAL_GENRES,
  STAGING_DIRECTIONS,
  PLAYBOOK_LESSONS
} from '../data/industry.js';
import {
  getActiveActionsLeft,
  getActivePersonaDef,
  getActivePlayerKey,
  getActivePlayerObj,
  getActiveRelStyle,
  getActiveRomancePref,
  getBondDisplay,
  getCharBond,
  getCourtHarmony,
  getCourtMembers,
  getDiscoveryLevel,
  getPendingReactionsForChar,
  getPersonaPassive,
  getPlayerPersonaDef,
  getVenue,
  isCharAutoReact
} from '../engine/state.js';
import { AUTO_FOCUS_PRESETS } from '../engine/expressWeek.js';
import { getCharacterStrengthProfile } from '../data/experiences.js';
import { getCharacterMatchedKinks, matchKinkTagToExperience } from '../data/kinkCatalog.js';
import { EMPIRE_TROPHIES, WEEKLY_GOALS } from '../data/milestones.js';
import { getAllTaskMmrs, getDifficultyProfile } from '../engine/difficulty.js';
import { getConductProfile } from '../engine/conduct.js';
import { CHARACTER_STAT_VARIANTS, DEFAULT_CHARACTER_VARIANT_ID } from '../data/characterVariants.js';
import { AUTO_TIME_PRESETS } from '../engine/autoTime.js';
import { WORLD_POLICY_PRESETS } from '../engine/worldModeration.js';
import { getCharActiveSlotId, getSaveSlotDef, getStandardSlotId } from '../engine/saveSlots.js';
import { getActivePlayerSkillProfile, getCoopTeamSkillOptimization } from '../engine/playerSkillOptimizer.js';
import { getUniversalRoleFit } from '../data/socialAndBands.js';
import { evaluateChemistryBetween, getCharDef, getKaraokeGuestsTonight } from '../engine/simulation.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDialogueHtml(str) {
  return esc(str)
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/&quot;([^&]*?)&quot;/g, '<span class="spoken-quote">&ldquo;$1&rdquo;</span>');
}

function statBar(label, val, cls = '') {
  return `
    <div class="bar-row">
      <div class="bar-label"><span>${label}</span><strong>${val}</strong></div>
      <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, Math.max(0, val))}%"></div></div>
    </div>
  `;
}

// 1. STUDIO HUB / DASHBOARD (OVERVIEW-FIRST + EXPANDABLE DETAILS!)
export function renderDashboard(state) {
  const venue = getVenue(state);
  const nextVenue = VENUE_TIERS[state.venueTierIndex + 1];
  const allowedChars = filterCharactersBySpokenLanguages(CHARACTERS);
  const signedChars = allowedChars.filter((c) => state.roster[c.id].signed);
  const avgMorale = Math.round(signedChars.reduce((acc, c) => acc + state.roster[c.id].morale, 0) / Math.max(1, signedChars.length));
  const actor = getActivePlayerObj(state);
  const slots = getActiveActionsLeft(state);
  const availTonight = allowedChars.filter((c) => !getCharBond(state, c.id)?.datedThisWeek).length;
  const courtCount = getCourtMembers(state).length;
  const gmFans = state.empire?.mygm?.fans || 0;
  const clubCount = Object.keys(state.empire?.clubs || {}).length;
  const bandCount = Object.keys(state.bands?.owned || {}).length;
  const recentHistory = state.history.slice(0, 4);
  const olderHistory = state.history.slice(4);
  const diffProf = getDifficultyProfile(state);
  const conductProf = getConductProfile(state);
  const activePersona = getActivePersonaDef(state);
  const personaPassive = getPersonaPassive(state);

  const nextHint = `${actor.name} has unlimited actions — book Karaoke, MyGM, a Band Gig, hang out with ${availTonight} stars, or press Next Week ⟶ anytime!`;

  return `
    <div class="view-header">
      <div>
        <h2>${esc(state.studioName)} — Week ${state.week}</h2>
        <p>${state.season}, Year ${state.year} · ${esc(venue.name)} (${venue.capacity} seats) · Reputation ${state.reputation}/100</p>
      </div>
      <div class="row">
        <button class="btn btn-gold" data-open-persona-picker="${actor.key}">🎭 ${activePersona ? `Playing: ${esc(activePersona.name.split(' ')[0])}` : 'Play As Any Character'}</button>
        ${state.coop?.enabled ? `<button class="btn btn-primary" data-start-coop-scene>💑 Live 2P Scene</button>` : ''}
        <button class="btn btn-primary" data-nav="karaoke">🎤 Host Karaoke</button>
        <button class="btn btn-ghost" data-nav="musicals">🎭 ${state.activeMusical ? 'Continue Musical' : 'Create Musical'}</button>
        <button class="btn btn-ghost" data-nav="creator">✨ Creator Studio</button>
      </div>
    </div>

    <!-- At-a-Glance Executive Overview (Most Important Info Always Visible!) -->
    <div class="overview-strip" style="margin-bottom:16px;">
      <div class="overview-tile">
        <span class="dim" style="font-size:0.72rem;">⚡ ACTIVE TURN &amp; PERSONA</span>
        <strong>${actor.key === 'p2' ? '💎' : '👑'} ${esc(actor.name)} · ${slots}/${actor.maxActions || 3} Slots</strong>
        <span class="muted" style="font-size:0.74rem;">${personaPassive ? `${esc(personaPassive.short)} · ` : ''}$${state.cash.toLocaleString()} Cash · Rep ${state.reputation}</span>
      </div>
      <div class="overview-tile">
        <span class="dim" style="font-size:0.72rem;">💫 CAST &amp; HEART</span>
        <strong>${availTonight} Available Tonight</strong>
        <span class="muted" style="font-size:0.74rem;">Morale ${avgMorale}% · ${courtCount} Velvet Court</span>
      </div>
      <div class="overview-tile">
        <span class="dim" style="font-size:0.72rem;">🏆 EMPIRE PULSE</span>
        <strong>${gmFans.toLocaleString()} Ring Fans</strong>
        <span class="muted" style="font-size:0.74rem;">${clubCount} Club(s) · ${bandCount} Band(s) · ${state.empire?.gamemaker?.games?.length || 0} Game(s)</span>
      </div>
      <div class="overview-tile" style="border-color:rgba(240,184,91,0.45);" title="${esc(conductProf.desc)}">
        <span class="dim" style="font-size:0.72rem;">✨ VELVET GRACE (CONDUCT)</span>
        <strong style="color:var(--gold-soft);">${conductProf.icon} ${esc(conductProf.label)} (${conductProf.score})</strong>
        <span class="muted" style="font-size:0.72rem;">${conductProf.bondMult > 1 ? `+${Math.round((conductProf.bondMult - 1) * 100)}% Bonds · -${Math.round(conductProf.feeDiscount * 100)}% Fees · +${Math.round((conductProf.sponsorBonus - 1) * 100)}% $` : 'Kindness & consent unlock big perks!'}</span>
      </div>
    </div>

    <div class="mini-card between" style="margin-bottom:14px;border-color:rgba(56,211,153,0.42);padding:9px 14px;flex-wrap:wrap;gap:8px;">
      <span style="font-size:0.8rem;color:#9cf5d2;"><strong>🎯 Next Suggested Move:</strong> ${esc(nextHint)}</span>
      <span class="tag ${conductProf.cls}" style="font-size:0.7rem;" title="${esc(conductProf.desc)}">${conductProf.shortLabel}</span>
    </div>

    <!-- Weekly Goals & Career Trophy Cabinet (Instant Dopamine Checkmarks & Bonus Payouts!) -->
    <div class="panel" style="margin-bottom:16px;border-color:rgba(56,211,153,0.38);">
      <div class="between" style="flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div class="row" style="gap:8px;align-items:center;">
          <span class="tag tag-emerald">🏆 Weekly Goals</span>
          <strong>Complete Any Task Style to Pop Instant Bonuses &amp; Momentum Streaks!</strong>
        </div>
        <div class="row" style="gap:6px;">
          ${(state.satisfaction?.streak || 0) >= 2 ? `<span class="tag tag-crimson">🔥 ${state.satisfaction.streak}x Momentum Streak</span>` : ''}
          <span class="tag tag-gold">🏆 ${(state.satisfaction?.unlockedTrophies || []).length}/${EMPIRE_TROPHIES.length} Trophies</span>
        </div>
      </div>
      <div class="grid-3" style="gap:8px;margin-bottom:8px;">
        ${WEEKLY_GOALS.map((g) => {
          const done = (state.satisfaction?.weeklyGoalsClaimed || []).includes(g.id);
          return `
            <div class="goal-pill ${done ? 'completed' : ''}">
              <span>${done ? '✅' : g.icon} <strong>${esc(g.label)}</strong></span>
              <span class="tag ${done ? 'tag-emerald' : 'tag-gold'}" style="font-size:0.68rem;">${done ? 'Claimed!' : `+$${g.rewardCash} · +${g.rewardRep} Rep`}</span>
            </div>`;
        }).join('')}
      </div>
      <details class="velvet-details">
        <summary>🏆 View Empire Trophy Cabinet (${(state.satisfaction?.unlockedTrophies || []).length}/${EMPIRE_TROPHIES.length} Unlocked)</summary>
        <div class="grid-3" style="gap:8px;margin-top:10px;">
          ${EMPIRE_TROPHIES.map((t) => {
            const has = (state.satisfaction?.unlockedTrophies || []).includes(t.id);
            return `
              <div class="mini-card" style="opacity:${has ? '1' : '0.58'};border-color:${has ? 'var(--gold)' : 'var(--border-subtle)'};">
                <div class="between">
                  <strong>${has ? t.icon : '🔒'} ${esc(t.title)}</strong>
                  <span class="tag ${has ? 'tag-gold' : ''}" style="font-size:0.66rem;">${has ? 'Unlocked' : `+$${t.rewardCash}`}</span>
                </div>
                <div class="dim" style="font-size:0.74rem;margin-top:4px;">${esc(t.desc)}</div>
              </div>`;
          }).join('')}
        </div>
      </details>
    </div>

    <!-- Active-Player Skill & Co-Op Synergy Optimizer -->
    ${(() => {
      const activeSkillProf = getActivePlayerSkillProfile(state);
      const coopOpt = state.coop?.enabled ? getCoopTeamSkillOptimization(state) : null;
      return `
        <div class="panel" style="margin-bottom:18px;border-color:rgba(56,211,153,0.48);background:linear-gradient(135deg, rgba(16,42,46,0.88), rgba(24,12,40,0.9));">
          <div class="between" style="flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <span class="tag tag-emerald">🎯 SKILL-OPTIMIZED FOR ACTIVE PLAYER${coopOpt ? 'S' : ''}</span>
              <strong style="margin-left:8px;font-size:1rem;">
                ${coopOpt ? esc(coopOpt.teamHeadline) : `${esc(activeSkillProf.playerName)}: ${esc(activeSkillProf.tierLabel)} (${esc(activeSkillProf.topSkillBadge)})`}
              </strong>
            </div>
            <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
              <span class="tag tag-gold" style="font-size:0.72rem;">
                ${coopOpt ? `🤝 +${coopOpt.synergyBonusPct}% Team Skill Synergy` : `🌱 Growth Focus (+25% XP): ${activeSkillProf.growthSkill.icon} ${esc(activeSkillProf.growthSkill.short)}`}
              </span>
              <button class="btn btn-gold btn-xs" data-open-leaderboard="karaoke">🏆 Public Minigame Leaderboards</button>
            </div>
          </div>
          ${
            coopOpt
              ? `<div class="grid-2" style="gap:10px;margin-bottom:10px;">
                  <div class="mini-card between" style="flex-wrap:wrap;gap:6px;border-color:rgba(240,184,91,0.45);">
                    <div>
                      <strong style="color:var(--gold-soft);">👑 ${esc(coopOpt.p1.playerName)} · ${esc(coopOpt.p1.tierLabel)}</strong>
                      <div class="dim" style="font-size:0.74rem;">Best Dept: <strong>${coopOpt.p1Role.icon} ${esc(coopOpt.p1Role.tabLabel)} (Lv ${coopOpt.p1Role.level})</strong> · Minigame Window: <strong>${coopOpt.asymmetricMinigame.p1WinMult}x</strong></div>
                    </div>
                    <button class="btn btn-gold btn-xs" data-nav="${coopOpt.p1Role.tab}">${coopOpt.p1Role.icon} Open ${esc(coopOpt.p1Role.short)}</button>
                  </div>
                  <div class="mini-card between" style="flex-wrap:wrap;gap:6px;border-color:rgba(255,126,182,0.45);">
                    <div>
                      <strong style="color:#ffb3d9;">💎 ${esc(coopOpt.p2.playerName)} · ${esc(coopOpt.p2.tierLabel)}</strong>
                      <div class="dim" style="font-size:0.74rem;">Best Dept: <strong>${coopOpt.p2Role.icon} ${esc(coopOpt.p2Role.tabLabel)} (Lv ${coopOpt.p2Role.level})</strong> · Minigame Window: <strong>${coopOpt.asymmetricMinigame.p2WinMult}x</strong></div>
                    </div>
                    <button class="btn btn-primary btn-xs" data-nav="${coopOpt.p2Role.tab}">${coopOpt.p2Role.icon} Open ${esc(coopOpt.p2Role.short)}</button>
                  </div>
                </div>`
              : `<div class="between" style="flex-wrap:wrap;gap:8px;">
                  <span class="muted" style="font-size:0.8rem;">${esc(activeSkillProf.calibrationNote)}</span>
                  <div class="row" style="gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-gold btn-xs" data-nav="${activeSkillProf.topSkill.tab}">🚀 Best Fit: ${activeSkillProf.topSkill.icon} ${esc(activeSkillProf.topSkill.tabLabel)}</button>
                    <button class="btn btn-ghost btn-xs" data-nav="${activeSkillProf.growthSkill.tab}">🌱 Train ${activeSkillProf.growthSkill.icon} ${esc(activeSkillProf.growthSkill.short)} (+25% XP)</button>
                  </div>
                </div>`
          }
          ${(() => {
            const p1Mmrs = getAllTaskMmrs(state, 'p1');
            const p2Mmrs = coopOpt ? getAllTaskMmrs(state, 'p2') : null;
            const topActive = [...p1Mmrs].sort((a, b) => b.matches - a.matches || b.mmr - a.mmr).slice(0, 4);
            return `
              <details class="velvet-details" style="margin-top:8px;">
                <summary>🏅 Live Per-Task MMR Ratings (${topActive.map((t) => `${t.icon} ${t.short} ${t.mmr}`).join(' · ')})</summary>
                <div class="grid-3" style="gap:8px;margin-top:10px;">
                  ${p1Mmrs
                    .map((t, idx) => {
                      const t2 = p2Mmrs ? p2Mmrs[idx] : null;
                      return `
                        <div class="mini-card" style="padding:8px 10px;">
                          <div class="between" style="gap:6px;">
                            <strong style="font-size:0.8rem;">${t.icon} ${esc(t.short)}</strong>
                            <span class="tag ${t.rank.cls}" style="font-size:0.66rem;">${t.rank.icon} ${t.mmr} MMR</span>
                          </div>
                          <div class="dim" style="font-size:0.7rem;margin-top:3px;">
                            ${coopOpt ? `👑 ${esc(coopOpt.p1.playerName)}: ${t.mmr} (${t.rank.label}) · 💎 ${esc(coopOpt.p2.playerName)}: ${t2.mmr} (${t2.rank.label})` : `${t.rank.label}${t.isPlacement ? ' · Placement' : ` · ${t.wins}W/${t.matches}`}${t.lastDelta ? ` (${t.lastDelta > 0 ? '+' : ''}${t.lastDelta})` : ''}`}
                          </div>
                        </div>`;
                    })
                    .join('')}
                </div>
              </details>`;
          })()}
        </div>`;
    })()}

    <!-- Play Your Way: Hands-On Detail OR Express Auto-Week / Fast-Forward -->
    <div class="panel" style="margin-bottom:18px;border-color:rgba(240,184,91,0.42);background:linear-gradient(135deg, rgba(32,14,44,0.88), rgba(20,10,30,0.85));">
      <div class="between" style="flex-wrap:wrap;gap:12px;">
        <div>
          <div class="row" style="gap:8px;align-items:center;">
            <span class="tag tag-gold">⚡ Play Your Way</span>
            <strong style="font-size:1rem;">Detail Every Move — OR Let Your Crew Auto-Run the Week!</strong>
          </div>
          <p class="muted" style="font-size:0.8rem;margin-top:4px;">Want deep hands-on control? Pick any tab &amp; plan every slot. Just vibing or fast-forwarding your empire? Choose a weekly focus and sim effortlessly!</p>
        </div>
        <div class="row" style="gap:8px;flex-wrap:wrap;">
          <button class="btn btn-xs ${diffProf.mode === 'auto' ? 'btn-primary' : 'btn-ghost'}" data-cycle-difficulty title="${esc(diffProf.desc)} (Click to cycle Auto Flow AI vs Locked Difficulty)">
            ${diffProf.mode === 'auto' ? `🎯 Flow (${esc(diffProf.scopeLabel)}):` : '🔒'} ${diffProf.icon} ${esc(diffProf.label)} ${diffProf.payoutMult > 1 ? `(+${Math.round((diffProf.payoutMult - 1) * 100)}% $)` : ''}
          </button>
          <button class="btn btn-xs ${state.playPrefs?.minigameMode === 'sim' ? 'btn-gold' : 'btn-ghost'}" data-toggle-mg-mode title="Turn minigames off to auto-simulate them with Executive Focus XP & +1 Bonus Weekly Action Slot!">
            ${state.playPrefs?.minigameMode === 'sim' ? '⚡ Minigames: Auto-Sim (Fast Focus ON)' : '🎮 Minigames: Play Live'}
          </button>
          <button class="btn btn-xs ${state.playPrefs?.detailMode === 'express' ? 'btn-gold' : 'btn-ghost'}" data-toggle-detail-mode>
            ${state.playPrefs?.detailMode === 'express' ? '⚡ Quizzes: Auto-Sim' : '🎙️ Quizzes: Live ON'}
          </button>
          <button class="btn btn-xs btn-ghost" data-sim-all-mg title="Instantly simulate all remaining weekly minigame prep boosts (+1 Bonus Action Slot!)">
            ⚡ Sim All Weekly Prep
          </button>
          <select class="input-field" id="hub-auto-focus" style="width:auto;padding:6px 10px;font-size:0.8rem;">
            ${AUTO_FOCUS_PRESETS.map(
              (f) => `<option value="${f.id}" ${(state.playPrefs?.autoFocus || 'balanced') === f.id ? 'selected' : ''}>${f.icon} ${esc(f.label)}</option>`
            ).join('')}
          </select>
          <button class="btn btn-primary btn-sm" data-express-sim="1">⚡ Auto-Play This Week</button>
          <button class="btn btn-gold btn-sm" data-express-sim="4">⏩ Sim Season (4 Wks)</button>
        </div>
      </div>
    </div>

    <div class="grid-3" style="margin-bottom:20px;">
      <div class="panel panel-gold">
        <div class="between">
          <span class="tag tag-gold">Current Venue</span>
          <span class="muted" style="font-size:0.8rem;">Overhead $${venue.weeklyOverhead}/wk</span>
        </div>
        <h3 style="margin-top:10px;font-size:1.3rem;">${esc(venue.name)}</h3>
        <p class="muted" style="font-size:0.86rem;margin-top:4px;">${esc(venue.subtitle)}</p>
        <p style="font-size:0.84rem;margin-top:10px;color:var(--gold-soft);">✦ ${esc(venue.perk)}</p>
        ${
          nextVenue
            ? `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border-subtle);">
                <div class="between" style="font-size:0.82rem;">
                  <span>Next: <strong>${esc(nextVenue.name)}</strong></span>
                  <span>$${nextVenue.unlockCost.toLocaleString()} · ${nextVenue.reputationReq} Rep</span>
                </div>
                <button class="btn btn-gold btn-sm" style="width:100%;margin-top:8px;" data-action="upgrade-venue"
                  ${state.cash < nextVenue.unlockCost || state.reputation < nextVenue.reputationReq ? 'disabled' : ''}>
                  Upgrade Venue (${nextVenue.capacity} seats)
                </button>
              </div>`
            : `<div style="margin-top:14px;"><span class="tag tag-emerald">★ Flagship Broadway Theater Unlocked</span></div>`
        }
      </div>

      <div class="panel">
        <div class="between">
          <span class="tag tag-crimson">Your Cast Pulse</span>
          <span class="muted" style="font-size:0.8rem;">${signedChars.length}/${CHARACTERS.length} Signed</span>
        </div>
        <h3 style="margin-top:10px;font-size:1.3rem;">Avg Morale ${avgMorale}%</h3>
        <div class="cast-avatar-strip" style="margin-top:12px;">
          ${signedChars
            .map((c) => {
              const cs = state.roster[c.id];
              const bond = getBondDisplay(state, c);
              return `
                <button class="avatar-chip" data-open-char="${c.id}" style="cursor:pointer;color:inherit;">
                  <img src="${c.portrait}" alt="${esc(c.name)}" />
                  <div style="text-align:left;">
                    <div style="font-size:0.82rem;font-weight:600;">${esc(c.name.split(' ')[0])}</div>
                    <div style="font-size:0.7rem;color:${cs.fatigue > 65 ? '#ff7b7b' : 'var(--gold-soft)'};">
                      ${cs.fatigue > 65 ? 'Fatigued' : esc(bond.label)}
                    </div>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <div class="panel">
        <div class="between">
          <span class="tag tag-violet">Manager Skills</span>
          <span class="muted" style="font-size:0.8rem;">${state.awardsWon} Awards</span>
        </div>
        <div class="stack" style="gap:9px;margin-top:12px;">
          ${Object.values(state.skills)
            .map((s) => statBar(`${s.label} (Lv.${s.level})`, Math.round((s.xp / (s.level * 60)) * 100), 'violet'))
            .join('')}
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="panel">
        <h3 style="margin-bottom:12px;">This Week's Career Rhythm</h3>
        <div class="grid-2" style="gap:10px;">
          <button class="select-card" data-nav="karaoke">
            <strong>🎤 Karaoke Lounge</strong>
            <p class="muted" style="font-size:0.8rem;margin-top:4px;">Work the room, test vocal pairings, earn quick cash &amp; spot unsigned gems.</p>
          </button>
          <button class="select-card" data-nav="casting">
            <strong>🎬 Casting Agency</strong>
            <p class="muted" style="font-size:0.8rem;margin-top:4px;">Submit talent to ${state.weeklyBriefs.length - state.completedBriefIds.length} open briefs or sign new stars.</p>
          </button>
          <button class="select-card" data-nav="events">
            <strong>🥂 Live Event Ops</strong>
            <p class="muted" style="font-size:0.8rem;margin-top:4px;">Budget, headline, and save live galas from backstage crises.</p>
          </button>
          <button class="select-card" data-nav="dating">
            <strong>💋 Cast &amp; Dating</strong>
            <p class="muted" style="font-size:0.8rem;margin-top:4px;">Build real trust, uncover intimate dynamics &amp; go on late-night dates.</p>
          </button>
        </div>
      </div>

      <div class="panel">
        <div class="between" style="margin-bottom:12px;">
          <h3>Studio Chronicle (Latest Highlights)</h3>
          <span class="tag tag-emerald">${state.unlockedLessons.length} Playbook Insights</span>
        </div>
        <div class="history-list">
          ${recentHistory
            .map(
              (h) => `
              <div class="history-item ${h.type}">
                <span class="dim" style="font-size:0.74rem;margin-right:6px;">Wk ${h.week}</span>
                ${esc(h.text)}
              </div>`
            )
            .join('')}
        </div>
        ${
          olderHistory.length > 0
            ? `<details class="velvet-details" style="margin-top:10px;">
                <summary>📜 Read Full Chronicle Archive (${olderHistory.length} earlier entries)</summary>
                <div class="history-list" style="margin-top:8px;">
                  ${olderHistory
                    .map(
                      (h) => `
                      <div class="history-item ${h.type}">
                        <span class="dim" style="font-size:0.74rem;margin-right:6px;">Wk ${h.week}</span>
                        ${esc(h.text)}
                      </div>`
                    )
                    .join('')}
                </div>
              </details>`
            : ''
        }
      </div>
    </div>
  `;
}

// 2. KARAOKE HOSTING VIEW (MEET GUESTS, DUET & HOST!)
export function renderKaraoke(state, ui) {
  const guestsTonight = getKaraokeGuestsTonight(state);
  const situation = KARAOKE_SITUATIONS.find((s) => s.id === state.currentKaraokeCrisis) || KARAOKE_SITUATIONS[0];
  const selSong = ui.karaokeSong || KARAOKE_SONGS[0].id;
  const selGuest =
    ui.karaokeArtist !== undefined && (ui.karaokeArtist === '' || guestsTonight.some((g) => g.id === ui.karaokeArtist))
      ? ui.karaokeArtist
      : guestsTonight[0]?.id || '';

  return `
    <div class="view-header">
      <div>
        <h2>Midnight Karaoke Host Booth</h2>
        <p>Work the room, meet both unsigned visitors &amp; signed regulars at the mic, spark friendships or attraction, and run the night!</p>
      </div>
      <div class="row">
        ${state.minigameBoosts?.karaoke ? `<span class="tag tag-emerald">⚡ +${state.minigameBoosts.karaoke}% Heat Ready</span>` : ''}
        <button class="btn btn-gold btn-sm" data-play-mg="karaoke">🎮 Spotlight Sync Minigame</button>
        <span class="tag tag-gold">Host Skill Lv.${state.skills.crowdHost.level}</span>
      </div>
    </div>

    <div class="panel" style="margin-bottom:18px;">
      <div class="between" style="margin-bottom:12px;">
        <div>
          <h3>1. Guests in the Lounge Tonight — Pick Who to Spotlight &amp; Meet</h3>
          <p class="muted" style="font-size:0.82rem;">Spotlighting a guest triggers a voiced post-song chat at your booth to build Trust, Friendship, Romance, or Scout Discounts!</p>
        </div>
        <button class="btn btn-xs ${selGuest === '' ? 'btn-gold' : 'btn-ghost'}" data-select-karaoke-guest="">Host Solo Tonight</button>
      </div>
      <div class="grid-4">
        ${guestsTonight
          .map((c) => {
            const cs = state.roster[c.id];
            const enc = KARAOKE_ENCOUNTERS[c.id];
            const bond = getBondDisplay(state, c);
            const favSong = KARAOKE_SONGS.find((s) => s.id === enc?.favSongId);
            const isSelected = selGuest === c.id;
            return `
              <button class="select-card ${isSelected ? 'selected' : ''}" data-select-karaoke-guest="${c.id}" style="display:flex;flex-direction:column;gap:8px;padding:12px;">
                <div class="row" style="gap:10px;align-items:center;">
                  <img src="${c.portrait}" alt="${esc(c.name)}" style="width:52px;height:52px;border-radius:12px;object-fit:cover;object-position:top;border:1px solid var(--border-strong);" />
                  <div style="min-width:0;">
                    <strong style="display:block;font-size:0.92rem;">${esc(c.name)}</strong>
                    <span class="tag ${cs.signed ? 'tag-emerald' : 'tag-gold'}" style="margin-top:3px;">${cs.signed ? 'Regular' : '✨ New Visitor'}</span>
                  </div>
                </div>
                <p class="muted" style="font-size:0.76rem;line-height:1.4;">${esc(enc?.barVibe || c.tagline)}</p>
                <div class="between" style="font-size:0.73rem;margin-top:auto;padding-top:4px;border-top:1px solid rgba(255,255,255,0.08);">
                  <span style="color:var(--gold-soft);">♪ ${esc(favSong?.genre || 'Any')}</span>
                  <span class="muted">${esc(bond.label)}</span>
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>

    <div class="grid-2">
      <div class="panel stack">
        <div>
          <h3>2. Queue the Signature Track</h3>
          <p class="muted" style="font-size:0.84rem;margin-top:3px;">Click a song to preview its chords. Matching your guest's favorite vibe earns bonus Crowd Heat &amp; Trust!</p>
        </div>
        <div class="stack" style="gap:9px;">
          ${KARAOKE_SONGS.map((s) => {
            const matchesGuest = selGuest && KARAOKE_ENCOUNTERS[selGuest]?.favSongId === s.id;
            return `
              <button class="select-card ${selSong === s.id ? 'selected' : ''}" data-select-karaoke-song="${s.id}">
                <div class="between">
                  <strong>♪ ${esc(s.title)}</strong>
                  <div class="row" style="gap:6px;">
                    ${matchesGuest ? '<span class="tag tag-gold">★ Guest Favorite!</span>' : ''}
                    <span class="tag tag-crimson">${esc(s.genre)}</span>
                  </div>
                </div>
                <div class="between muted" style="font-size:0.78rem;margin-top:5px;">
                  <span>Energy ${s.energy}% · Difficulty ${s.difficulty}</span>
                  <span>Mood: ${esc(s.crowdMood)}</span>
                </div>
              </button>`;
          }).join('')}
        </div>
      </div>

      <div class="panel panel-gold stack">
        <div>
          <span class="tag tag-crimson">3. Live Crowd Situation Tonight</span>
          <h3 style="margin-top:10px;font-size:1.35rem;">${esc(situation.title)}</h3>
          <p class="muted" style="margin-top:8px;">${esc(situation.desc)}</p>
        </div>

        <div class="stack" style="gap:10px;">
          ${situation.choices
            .map(
              (ch, idx) => `
              <button class="choice-btn" data-run-karaoke="${idx}" ${getActiveActionsLeft(state) <= 0 ? 'disabled' : ''}>
                <span class="choice-style">Host Call #${idx + 1} · Costs 1 Action Slot</span>
                <div>${esc(ch.label)}</div>
              </button>`
            )
            .join('')}
        </div>

        ${
          ui.lastKaraokeResult
            ? `<div class="insight-box">
                <strong>Last Night's Result: ${ui.lastKaraokeResult.crowdEnergy}% Crowd Heat · +$${ui.lastKaraokeResult.cashEarned}</strong>
                <p style="margin-top:6px;">${esc(ui.lastKaraokeResult.choice.result)}</p>
                ${ui.lastKaraokeResult.scoutHint ? `<p style="margin-top:6px;color:var(--gold-soft);">★ ${esc(ui.lastKaraokeResult.scoutHint)}</p>` : ''}
              </div>`
            : `<div class="mini-card"><p class="muted" style="font-size:0.84rem;">Tip: Pick an unsigned ✨ New Visitor above, queue their favorite track, and chat with them after their set to build Trust, Friendship, or Spark!</p></div>`
        }
      </div>
    </div>
  `;
}

// 3. CASTING AGENCY VIEW (UNIVERSAL OPEN CASTING — ANYONE CAN TRY ANY ROLE!)
export function renderCasting(state, ui) {
  const allowedChars = filterCharactersBySpokenLanguages(CHARACTERS);
  const signed = allowedChars.filter((c) => state.roster[c.id].signed);
  const allCastOrdered = [...allowedChars].sort((a, b) => Number(state.roster[b.id].signed) - Number(state.roster[a.id].signed));
  const unsigned = allowedChars.filter((c) => !state.roster[c.id].signed);
  const activeBriefs = CASTING_BRIEFS.filter((b) => state.weeklyBriefs.includes(b.id));
  const selectedBriefId = ui.castingBrief || activeBriefs[0]?.id;
  const brief = activeBriefs.find((b) => b.id === selectedBriefId) || activeBriefs[0];
  const selectedTalent = ui.castingSelected || [];

  let chemPreview = '';
  if (brief && brief.rolesNeeded === 2 && selectedTalent.length === 2) {
    const ch = evaluateChemistryBetween(selectedTalent[0], selectedTalent[1], state);
    chemPreview = `<div class="mini-card" style="border-color:var(--gold);"><strong style="color:var(--gold-soft);">Chemistry Read Forecast:</strong> <span class="muted" style="font-size:0.84rem;">${esc(ch.note)}</span></div>`;
  }

  return `
    <div class="view-header">
      <div>
        <h2>Casting Agency &amp; Talent Scouting</h2>
        <p>Match your roster to real industry briefs—balance vocal/acting fit, onstage chemistry, and burnout.</p>
      </div>
      <div class="row">
        ${state.minigameBoosts?.casting ? `<span class="tag tag-emerald">⚡ +${state.minigameBoosts.casting} Audition Boost Ready</span>` : ''}
        <button class="btn btn-gold btn-sm" data-play-mg="casting">🎮 Audition Cue Radar</button>
        <span class="tag tag-gold">Eye for Talent Lv.${state.skills.talentEye.level}</span>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:24px;">
      <div class="panel stack">
        <h3>Open Casting Briefs (Week ${state.week})</h3>
        ${activeBriefs
          .map((b) => {
            const done = state.completedBriefIds.includes(b.id);
            const weightStr = Object.entries(b.weights)
              .map(([k, v]) => `${k.replace('stagePresence', 'Presence')} ${Math.round(v * 100)}%`)
              .join(' · ');
            return `
              <button class="select-card ${brief?.id === b.id ? 'selected' : ''}" data-select-brief="${b.id}">
                <div class="between">
                  <strong>${esc(b.title)}</strong>
                  <span class="tag ${done ? 'tag-emerald' : 'tag-gold'}">${done ? '✓ Submitted' : `$${b.payout}`}</span>
                </div>
                <div class="muted" style="font-size:0.8rem;margin-top:4px;">${esc(b.client)} · ${esc(b.type)} · Needs ${b.rolesNeeded} ${b.rolesNeeded > 1 ? 'Artists' : 'Artist'}</div>
                <p style="font-size:0.82rem;margin-top:6px;">${esc(b.desc)}</p>
                <div class="dim" style="font-size:0.74rem;margin-top:6px;">Weights: ${weightStr} · Target Score ${b.minScore}+</div>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="panel panel-gold stack">
        ${
          brief
            ? `
            <div class="between">
              <div>
                <span class="tag tag-crimson">Audition Room</span>
                <h3 style="margin-top:6px;">${esc(brief.title)}</h3>
              </div>
              <span class="muted" style="font-size:0.84rem;">Select ${brief.rolesNeeded} talent(s)</span>
            </div>

            <div class="stack" style="gap:8px;max-height:460px;overflow-y:auto;">
              ${allCastOrdered
                .map((c) => {
                  const cs = state.roster[c.id];
                  const isSel = selectedTalent.includes(c.id);
                  const wSum = Object.entries(brief.weights || {}).reduce((acc, [k, w]) => acc + (cs.stats[k] || 70) * w, 0);
                  const fitTag = wSum >= 80 ? '★ Natural Fit' : wSum >= 70 ? '✦ Solid' : '😬 Wildcard!';
                  return `
                    <button class="select-card ${isSel ? 'selected' : ''}" data-toggle-cast-talent="${c.id}">
                      <div class="between">
                        <div class="row" style="gap:10px;">
                          <img src="${c.portrait}" alt="${esc(c.name)}" style="width:42px;height:42px;border-radius:50%;object-fit:cover;object-position:top;" />
                          <div>
                            <strong>${esc(c.name)} ${cs.signed ? '' : '<span class="dim" style="font-size:0.72rem;">(Guest)</span>'}</strong>
                            <div class="muted" style="font-size:0.74rem;">${fitTag} · Voc ${cs.stats.vocals} · Act ${cs.stats.acting} · Pres ${cs.stats.stagePresence} · Dance ${cs.stats.dance}</div>
                          </div>
                        </div>
                        <span class="tag ${cs.fatigue > 65 ? 'tag-crimson' : 'tag-emerald'}">Fatigue ${cs.fatigue}%</span>
                      </div>
                    </button>
                  `;
                })
                .join('')}
            </div>

            ${chemPreview}

            <button class="btn btn-primary" data-submit-casting="${brief.id}"
              ${getActiveActionsLeft(state) <= 0 || state.completedBriefIds.includes(brief.id) || selectedTalent.length !== brief.rolesNeeded ? 'disabled' : ''}>
              ${state.completedBriefIds.includes(brief.id) ? 'Already Submitted This Week' : 'Submit to Audition Room (1 Action Slot)'}
            </button>
          `
            : '<p class="muted">No open briefs.</p>'
        }
      </div>
    </div>

    <div class="panel">
      <div class="between" style="margin-bottom:14px;">
        <div>
          <h3>Unsigned Industry Stars — Scout &amp; Sign</h3>
          <p class="muted" style="font-size:0.84rem;">Build Trust through dates or karaoke buzz to get a 20% signing retainer discount!</p>
        </div>
        <span class="tag tag-violet">${unsigned.length} Available</span>
      </div>
      ${
        unsigned.length === 0
          ? `<p class="muted">All ${CHARACTERS.length} international artists are signed to your roster! Check Cast &amp; Bonds to deepen every bond.</p>`
          : `<div class="grid-4">
              ${unsigned
                .map((c) => {
                  const cs = state.roster[c.id];
                  const bond = getCharBond(state, c.id);
                  const fee = Math.round(c.fee * ((bond?.trust ?? cs.trust) >= 25 ? 0.8 : 1.0));
                  return `
                    <div class="char-card" style="cursor:default;">
                      <div class="char-portrait-wrap" data-open-char="${c.id}" tabindex="0" role="button" style="cursor:pointer;">
                        <img src="${c.portrait}" alt="${esc(c.name)}" />
                        <div class="char-portrait-overlay">
                          <div class="char-name">${esc(c.name)}</div>
                          <div class="char-role">${esc(c.role)}</div>
                        </div>
                      </div>
                      <div class="char-body">
                        <p class="muted" style="font-size:0.78rem;">${esc(c.tagline)}</p>
                        <div class="between" style="font-size:0.76rem;">
                          <span>Voc ${cs.stats.vocals} · Act ${cs.stats.acting}</span>
                          <span>Pres ${cs.stats.stagePresence}</span>
                        </div>
                        <button class="btn btn-gold btn-sm" data-sign-artist="${c.id}" ${state.cash < fee ? 'disabled' : ''}>
                          Sign Retainer ($${fee})
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
      }
    </div>
  `;
}

// 4. EVENT MANAGEMENT VIEW (UNIVERSAL OPEN CASTING + CO-STAR CHEMISTRY!)
export function renderEvents(state, ui) {
  const venue = getVenue(state);
  const template = EVENT_TEMPLATES[state.currentEventIndex % EVENT_TEMPLATES.length];
  const signed = [...filterCharactersBySpokenLanguages(CHARACTERS)].sort((a, b) => Number(state.roster[b.id].signed) - Number(state.roster[a.id].signed));
  const budgetIdx = ui.eventBudgetIdx ?? 1;
  const headlinerId = ui.eventHeadliner && signed.some((s) => s.id === ui.eventHeadliner) ? ui.eventHeadliner : signed[0]?.id ?? '';
  const coStarId = ui.eventCoStar && ui.eventCoStar !== headlinerId && signed.some((s) => s.id === ui.eventCoStar) ? ui.eventCoStar : '';

  let duetPreview = '';
  if (headlinerId && coStarId) {
    const ch = evaluateChemistryBetween(headlinerId, coStarId, state);
    const courtSizzle = getCharBond(state, headlinerId)?.inCourt && getCharBond(state, coStarId)?.inCourt;
    duetPreview = `<div class="mini-card" style="border-color:var(--gold);background:rgba(48,18,46,0.72);">
      <strong style="color:var(--gold-soft);font-size:0.82rem;">${courtSizzle ? '👑 Velvet Court Duet Chemistry (+6 Extra!)' : '🔥 Onstage Duet Chemistry Preview'}</strong>
      <p class="muted" style="font-size:0.78rem;margin-top:4px;">${esc(ch.note)}</p>
    </div>`;
  }

  return `
    <div class="view-header">
      <div>
        <h2>Event Management Command</h2>
        <p>Plan ticketed galas, pair Headliner + optional Co-Star, solve live crises, and watch your custom velvet show unfold!</p>
      </div>
      <div class="row">
        ${state.minigameBoosts?.event ? `<span class="tag tag-emerald">⚡ +${state.minigameBoosts.event}% Tech Boost Ready</span>` : ''}
        <button class="btn btn-gold btn-sm" data-play-mg="event">🎮 Live Tech Desk Minigame</button>
        <span class="tag tag-gold">Event Ops Lv.${state.skills.eventOps.level}</span>
      </div>
    </div>

    <div class="grid-2">
      <div class="panel stack">
        <div>
          <span class="tag tag-gold">Featured Event Booking</span>
          <h3 style="margin-top:8px;font-size:1.4rem;">${esc(template.name)}</h3>
          <p class="muted" style="font-size:0.86rem;margin-top:4px;">Venue: ${esc(venue.name)} · Base Ticket ~$${Math.round(template.baseTicket * venue.ticketMultiplier)}</p>
        </div>

        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:8px;">1. Production &amp; Hospitality Tier (Changes Stage Visuals!)</label>
          <div class="stack" style="gap:8px;">
            ${template.budgetOptions
              .map(
                (b, i) => `
                <button class="select-card ${budgetIdx === i ? 'selected' : ''}" data-select-event-budget="${i}">
                  <div class="between">
                    <strong>${esc(b.label)}</strong>
                    <span class="tag tag-emerald">+${b.qualityBonus} Quality</span>
                  </div>
                </button>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">2. Featured Headliner</label>
          <select class="input-field" id="event-headliner-select">
            ${signed
              .map((c) => {
                const cs = state.roster[c.id];
                return `<option value="${c.id}" ${headlinerId === c.id ? 'selected' : ''}>${esc(c.name)} (${c.flag || '🌍'}) — Presence ${cs.stats.stagePresence} · Fame ${cs.fame} · Fatigue ${cs.fatigue}%</option>`;
              })
              .join('')}
          </select>
        </div>

        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">3. Optional Co-Star / Duet Partner (Adds Sizzling Stage Chemistry!)</label>
          <select class="input-field" id="event-costar-select">
            <option value="">Solo Headliner Spotlight</option>
            ${signed
              .filter((c) => c.id !== headlinerId)
              .map((c) => {
                const cs = state.roster[c.id];
                const b = getCharBond(state, c.id);
                return `<option value="${c.id}" ${coStarId === c.id ? 'selected' : ''}>${esc(c.name)} (${c.flag || '🌍'}) — Presence ${cs.stats.stagePresence} · Fatigue ${cs.fatigue}%${b?.inCourt ? ' 👑' : ''}</option>`;
              })
              .join('')}
          </select>
        </div>

        ${duetPreview}
      </div>

      <div class="panel panel-gold stack">
        <div>
          <span class="tag tag-crimson">15 Minutes Before Doors — Live Crisis!</span>
          <h3 style="margin-top:10px;font-size:1.32rem;">${esc(template.crisis.title)}</h3>
          <p class="muted" style="font-size:0.86rem;margin-top:6px;">Your decision right now transforms the live show animation, lighting, guest reaction, and profit!</p>
        </div>

        <div class="stack" style="gap:10px;">
          ${template.crisis.choices
            .map(
              (ch, i) => `
              <button class="choice-btn" data-run-event="${i}" ${getActiveActionsLeft(state) <= 0 ? 'disabled' : ''}>
                <span class="choice-style">Event Decision · Extra Cost $${ch.cost} · 1 Action Slot</span>
                <div>${esc(ch.label)}</div>
              </button>`
            )
            .join('')}
        </div>

        ${
          ui.lastEventResult
            ? `<div class="insight-box">
                <div class="between" style="margin-bottom:4px;">
                  <strong>${esc(ui.lastEventResult.template.name)} — ${ui.lastEventResult.quality}% Rating</strong>
                  <button class="btn btn-gold btn-xs" data-replay-event-showcase>🎬 Replay Stage Show</button>
                </div>
                <p style="margin-top:4px;">${ui.lastEventResult.attendance}/${ui.lastEventResult.venue.capacity} guests · Net <strong>${ui.lastEventResult.netProfit >= 0 ? '+' : '-'}$${Math.abs(ui.lastEventResult.netProfit).toLocaleString()}</strong></p>
                <p style="margin-top:6px;">${esc(ui.lastEventResult.crisisChoice.outcome)}</p>
              </div>`
            : ''
        }
      </div>
    </div>
  `;
}

// 5. MUSICAL PRODUCTION STUDIO & ARCHIVE
export function renderMusicals(state, ui) {
  const allowedMusChars = filterCharactersBySpokenLanguages(CHARACTERS);
  const signed = allowedMusChars.filter((c) => state.roster[c.id].signed);
  const m = state.activeMusical;

  if (m) {
    const genre = MUSICAL_GENRES.find((g) => g.id === m.genreId) || MUSICAL_GENRES[0];
    const staging = STAGING_DIRECTIONS.find((s) => s.id === m.stagingId) || STAGING_DIRECTIONS[0];
    const lead = getCharDef(m.cast.lead);
    const coLead = getCharDef(m.cast.coLead);
    const antag = getCharDef(m.cast.antagonist);

    return `
      <div class="view-header">
        <div>
          <h2>Musical Production — "${esc(m.title)}"</h2>
          <p>${esc(genre.name)} · ${esc(staging.name)} · Rehearse smart, manage cast fatigue, then raise the curtain!</p>
        </div>
        <span class="tag tag-violet">Direction Lv.${state.skills.musicalDir.level}</span>
      </div>

      <div class="stage-showcase" style="background-image:url('assets/images/bg_theater.jpg');margin-bottom:20px;">
        <div class="between" style="flex-wrap:wrap;gap:14px;">
          <div>
            <span class="tag tag-gold">In Rehearsal · Invested $${m.costInvested}</span>
            <h3 style="font-size:2rem;margin-top:8px;">${esc(m.title)}</h3>
            <p class="muted" style="margin-top:4px;">${esc(genre.mood)}</p>
          </div>
          <div class="row">
            <button class="btn btn-ghost btn-sm" data-preview-genre="${genre.id}">♫ Preview Musical Motif</button>
            <button class="btn btn-ghost btn-sm" data-play-mg="musical">🎮 Tech Cue Minigame (0 Fatigue)</button>
            <button class="btn btn-gold" data-premiere-musical ${getActiveActionsLeft(state) <= 0 ? 'disabled' : ''}>
              🌟 Premiere Opening Night! (1 Action)
            </button>
          </div>
        </div>

        <div class="grid-2" style="margin-top:18px;">
          ${statBar('Rehearsal Readiness (Sweet Spot: 75–95%)', m.rehearsal, 'emerald')}
          ${statBar('Opening Night Press Buzz', m.buzz, 'violet')}
        </div>

        <div class="grid-3" style="margin-top:18px;">
          ${[
            { role: 'Lead', def: lead },
            { role: 'Co-Lead', def: coLead },
            { role: 'Antagonist', def: antag }
          ]
            .map(({ role, def }) => {
              const cs = state.roster[def.id];
              return `
                <div class="mini-card" style="background:rgba(16,8,24,0.86);">
                  <div class="row">
                    <img src="${def.portrait}" alt="${esc(def.name)}" style="width:52px;height:52px;border-radius:10px;object-fit:cover;object-position:top;" />
                    <div>
                      <span class="tag tag-gold">${role}</span>
                      <div style="font-weight:700;margin-top:3px;">${esc(def.name)}</div>
                      <div style="font-size:0.74rem;color:${cs.fatigue > 65 ? '#ff8585' : 'var(--text-muted)'};">Fatigue ${cs.fatigue}% · Morale ${cs.morale}%</div>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <div class="panel">
        <h3 style="margin-bottom:12px;">Rehearsal &amp; Marketing Sessions (1 Action Slot Each)</h3>
        <div class="grid-3">
          <button class="select-card" data-rehearse="polish" ${getActiveActionsLeft(state) <= 0 ? 'disabled' : ''}>
            <strong>🎼 Vocal &amp; Blocking Polish</strong>
            <p class="muted" style="font-size:0.8rem;margin-top:5px;">Big Readiness jump (+24%+) &amp; raises cast Vocal/Acting stats. Costs higher fatigue (+18%).</p>
          </button>
          <button class="select-card" data-rehearse="chemistry" ${getActiveActionsLeft(state) <= 0 ? 'disabled' : ''}>
            <strong>🔥 Chemistry &amp; Choreography Lab</strong>
            <p class="muted" style="font-size:0.8rem;margin-top:5px;">Lifts Readiness (+16%), Buzz (+12%), Cast Morale, Chemistry &amp; Trust with gentler fatigue (+10%).</p>
          </button>
          <button class="select-card" data-rehearse="buzz" ${getActiveActionsLeft(state) <= 0 ? 'disabled' : ''}>
            <strong>📸 Press Preview &amp; Cabaret Teaser</strong>
            <p class="muted" style="font-size:0.8rem;margin-top:5px;">Surges Press Buzz (+26%) &amp; cast Fame for huge box-office turnout!</p>
          </button>
        </div>
      </div>
    `;
  }

  // Greenlight New Musical Form (Universal Open Casting — anyone can audition for any role!)
  const allMusCast = [...allowedMusChars].sort((a, b) => Number(state.roster[b.id].signed) - Number(state.roster[a.id].signed));
  const selGenre = ui.musGenre || MUSICAL_GENRES[0].id;
  const genreObj = MUSICAL_GENRES.find((g) => g.id === selGenre) || MUSICAL_GENRES[0];
  const selStaging = ui.musStaging || STAGING_DIRECTIONS[0].id;
  const leadId = ui.musLead || allMusCast[0]?.id || '';
  const coLeadId = ui.musCoLead || allMusCast[1]?.id || '';
  const antagId = ui.musAntag || allMusCast[2]?.id || '';

  const chemNote =
    leadId && coLeadId && leadId !== coLeadId
      ? evaluateChemistryBetween(leadId, coLeadId, state).note
      : 'Pick three different signed artists for your principal trio.';

  return `
    <div class="view-header">
      <div>
        <h2>Musical Production Studio</h2>
        <p>Write, cast, stage, rehearse, and premiere original musicals—watch Opening Night unfold and learn from every run.</p>
      </div>
      <span class="tag tag-violet">Direction Lv.${state.skills.musicalDir.level}</span>
    </div>

    <div class="grid-2" style="margin-bottom:22px;">
      <div class="panel stack">
        <h3>1. Concept, Genre &amp; Staging</h3>
        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Musical Title</label>
          <input class="input-field" id="mus-title-input" value="${esc(ui.musTitle || genreObj.suggestedTitles[0])}" placeholder="Enter original musical title..." />
        </div>

        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Genre &amp; Musical Score (click to hear motif)</label>
          <div class="stack" style="gap:8px;">
            ${MUSICAL_GENRES.map(
              (g) => `
              <button class="select-card ${selGenre === g.id ? 'selected' : ''}" data-select-mus-genre="${g.id}">
                <div class="between">
                  <strong>♪ ${esc(g.name)}</strong>
                  <span class="dim" style="font-size:0.74rem;">${Object.entries(g.weights).map(([k, v]) => `${k.slice(0, 3).toUpperCase()} ${Math.round(v * 100)}%`).join(' · ')}</span>
                </div>
                <p class="muted" style="font-size:0.78rem;margin-top:4px;">${esc(g.mood)}</p>
              </button>`
            ).join('')}
          </div>
        </div>

        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Staging &amp; Lighting Direction</label>
          <div class="stack" style="gap:8px;">
            ${STAGING_DIRECTIONS.map(
              (st) => `
              <button class="select-card ${selStaging === st.id ? 'selected' : ''}" data-select-mus-staging="${st.id}">
                <div class="between">
                  <strong>${esc(st.name)}</strong>
                  <span class="tag tag-gold">$${st.cost}</span>
                </div>
                <p class="muted" style="font-size:0.78rem;margin-top:4px;">${esc(st.desc)}</p>
              </button>`
            ).join('')}
          </div>
        </div>
      </div>

      <div class="panel panel-gold stack">
        <h3>2. Cast Your Principal Trio</h3>
        <p class="muted" style="font-size:0.84rem;">Look for genre fit (★) and natural chemistry between Lead &amp; Co-Lead!</p>

        ${['Lead', 'Co-Lead', 'Antagonist']
          .map((role, idx) => {
            const current = idx === 0 ? leadId : idx === 1 ? coLeadId : antagId;
            const fieldId = idx === 0 ? 'mus-lead-select' : idx === 1 ? 'mus-colead-select' : 'mus-antag-select';
            return `
              <div>
                <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">${role}</label>
                <select class="input-field" id="${fieldId}">
                  ${allMusCast
                    .map((c) => {
                      const cs = state.roster[c.id];
                      const fit = (c.idealGenres || []).includes(selGenre)
                        ? ' ★ Genre Fit'
                        : getUniversalRoleFit(c, cs, idx === 0 ? 'vocalist' : idx === 1 ? 'actor' : 'host').tag === '😬 Wildcard / Might Suck!'
                        ? ' 😬 Wildcard!'
                        : '';
                      return `<option value="${c.id}" ${current === c.id ? 'selected' : ''}>${esc(c.name)}${cs.signed ? '' : ' [Guest]'} (Voc ${cs.stats.vocals} · Act ${cs.stats.acting} · Dance ${cs.stats.dance} · Pres ${cs.stats.stagePresence})${fit}</option>`;
                    })
                    .join('')}
                </select>
              </div>
            `;
          })
          .join('')}

        <div class="mini-card" style="border-color:var(--border-strong);">
          <strong style="color:var(--gold-soft);font-size:0.84rem;">Lead + Co-Lead Chemistry Forecast</strong>
          <p class="muted" style="font-size:0.82rem;margin-top:4px;">${esc(chemNote)}</p>
        </div>

        <button class="btn btn-primary" data-greenlight-musical ${signed.length < 3 ? 'disabled' : ''}>
          🎭 Greenlight Musical Production
        </button>

        <div style="margin-top:8px;padding-top:14px;border-top:1px solid var(--border-subtle);">
          <h4 style="margin-bottom:10px;">Past Premieres Archive (${state.pastMusicals.length})</h4>
          ${
            state.pastMusicals.length === 0
              ? '<p class="dim" style="font-size:0.84rem;">Your premiered musicals, critic star ratings, and box-office hits will appear here.</p>'
              : `<div class="stack" style="gap:8px;max-height:220px;overflow-y:auto;">
                  ${state.pastMusicals
                    .map(
                      (pm) => `
                      <div class="mini-card">
                        <div class="between">
                          <strong>${esc(pm.title)} ${pm.awardWon ? '🏆' : ''}</strong>
                          <span class="tag tag-gold">${pm.stars}★ · ${pm.overallScore}/100</span>
                        </div>
                        <div class="muted" style="font-size:0.78rem;margin-top:4px;">${esc(pm.genreName)} · ${pm.runNights}-night run · Box Office $${pm.boxOffice.toLocaleString()}</div>
                      </div>`
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>
    </div>
  `;
}

// 6. CAST, FRIENDSHIPS & DATING VIEW (SEPARATE PER-PARTNER BONDS IN CO-OP!)
export function renderDating(state, ui = {}) {
  const actor = getActivePlayerObj(state);
  const pref = getActiveRomancePref(state);
  const style = getActiveRelStyle(state);
  const courtDone =
    getActivePlayerKey(state) === 'p2' && state.coop?.enabled
      ? Boolean(state.coop.players.p2.courtEveningDoneThisWeek)
      : Boolean(state.courtEveningDoneThisWeek);
  const continentFilter = ui.continentFilter || 'All';
  const courtMembers = getCourtMembers(state);
  const harmony = getCourtHarmony(state);
  const allowedChars = filterCharactersBySpokenLanguages(CHARACTERS);
  const continents = ['All', ...new Set(allowedChars.map((c) => c.continent).filter(Boolean))];
  const filteredChars =
    continentFilter === 'All' ? allowedChars : allowedChars.filter((c) => c.continent === continentFilter);
  // Show characters active player hasn't interacted with this week FIRST, and already-interacted ones after
  const visibleChars = [...filteredChars].sort((a, b) => {
    const aDone = getCharBond(state, a.id)?.datedThisWeek ? 1 : 0;
    const bDone = getCharBond(state, b.id)?.datedThisWeek ? 1 : 0;
    return aDone - bDone;
  });
  const prefOptions = [
    { id: 'women', label: '♀ Date Women (Men = Friends)' },
    { id: 'men', label: '♂ Date Men (Women = Friends)' },
    { id: 'everyone', label: '✦ Open to Everyone' },
    { id: 'platonic', label: '🤝 Friends Only' }
  ];

  return `
    <div class="view-header">
      <div>
        <h2>${state.coop?.enabled ? `${esc(actor.name)}'s ` : ''}Global Cast, Friendships &amp; Dating (${allowedChars.length} Artists)</h2>
        <p>${
          state.coop?.enabled
            ? `Viewing ${esc(actor.name)}'s personal bonds, dating preferences & Velvet Court—switch partner in the top bar anytime!`
            : 'Artists from Africa, South America, South & East Asia, Oceania, the Middle East, Europe & North America. Hangouts & dates never cost work slots.'
        }</p>
      </div>
      <span class="tag tag-crimson">EQ Lv.${state.skills.eq.level}</span>
    </div>

    <div class="panel" style="margin-bottom:16px;padding:14px 18px;">
      <div class="stack" style="gap:12px;">
        <div class="between" style="flex-wrap:wrap;gap:10px;">
          <div>
            <strong style="font-size:0.9rem;">Dating Preference</strong>
            <p class="muted" style="font-size:0.78rem;">Choose who gets romantic dates vs. platonic friendship hangouts.</p>
          </div>
          <div class="row" style="gap:7px;">
            ${prefOptions
              .map(
                (o) => `
                <button class="btn btn-xs ${pref === o.id ? 'btn-gold' : 'btn-ghost'}" data-set-romance-pref="${o.id}">
                  ${o.label}
                </button>`
              )
              .join('')}
          </div>
        </div>

        ${
          pref !== 'platonic'
            ? `<div class="between" style="flex-wrap:wrap;gap:10px;padding-top:10px;border-top:1px solid var(--border-subtle);">
                <div>
                  <strong style="font-size:0.9rem;">Relationship Style</strong>
                  <p class="muted" style="font-size:0.78rem;">Commit to one official partner, or build a consensual multi-partner Velvet Court (harem) with group evenings.</p>
                </div>
                <div class="row" style="gap:7px;">
                  <button class="btn btn-xs ${style === 'velvet-court' ? 'btn-primary' : 'btn-ghost'}" data-set-rel-style="velvet-court">
                    👑 Velvet Court (Harem / Poly)
                  </button>
                  <button class="btn btn-xs ${style === 'monogamous' ? 'btn-gold' : 'btn-ghost'}" data-set-rel-style="monogamous">
                    💍 Monogamous (One Partner)
                  </button>
                </div>
              </div>`
            : ''
        }

        <div class="between" style="flex-wrap:wrap;gap:10px;padding-top:10px;border-top:1px solid var(--border-subtle);">
          <strong style="font-size:0.86rem;">🌍 Filter by Region</strong>
          <div class="row" style="gap:6px;">
            ${continents
              .map(
                (cont) => `
                <button class="btn btn-xs ${continentFilter === cont ? 'btn-gold' : 'btn-ghost'}" data-filter-continent="${esc(cont)}">
                  ${cont === 'All' ? `All (${allowedChars.length})` : esc(cont)}
                </button>`
              )
              .join('')}
            <button class="btn btn-xs btn-ghost" data-open-spoken-languages style="border-color:rgba(56,189,248,0.6);color:#bae6fd;" title="Choose which spoken languages to show">
              🌐 ${esc(getSpokenLanguagesSummaryLabel())}
            </button>
            <button class="btn btn-xs ${ensureEvilMirrorState(state).globalMirrorView ? 'btn-primary' : 'btn-ghost'}" data-toggle-evil-global style="border-color:rgba(244,63,94,0.7);">
              😈 Evil Mirror Cast: ${ensureEvilMirrorState(state).globalMirrorView ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Velvet Gatherings: Threesome / Triad Dates (with Co-Op Partner or Cast!), Group Meetings & Band Coaching -->
    <div class="panel" style="margin-bottom:18px;border-color:rgba(224,66,101,0.48);background:linear-gradient(135deg, rgba(44,14,38,0.84), rgba(22,10,34,0.86));">
      <div class="between" style="flex-wrap:wrap;gap:10px;">
        <div>
          <span class="tag tag-crimson">💋 Velvet Social &amp; Group Experiences</span>
          <h3 style="margin-top:5px;font-size:1.15rem;">Threesome Dates, Co-Op Shared Nights &amp; Studio Group Meetings</h3>
          <p class="muted" style="font-size:0.8rem;">${state.coop?.enabled ? `Invite any star to join 👑 ${esc(state.playerName)} & 💎 ${esc(state.coop.players.p2.name)} for a triad evening, or gather 2–5 cast members for a group summit!` : 'Host consensual Triad / Threesome dates with any two stars, run Velvet Court salons, or gather your cast for group meetings!'}</p>
        </div>
        <div class="row" style="gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" data-open-velvet-dream="" style="box-shadow:0 0 18px rgba(244,63,94,0.45);">💋 Velvet Dream Chat (Bilder &amp; Stimme)</button>
          <button class="btn btn-gold btn-sm" data-open-velvet-dream="group:grp_paris_ny" style="box-shadow:0 0 16px rgba(240,184,91,0.35);">👥 Gruppen-Dream-Chat (2–4 Stars)</button>
          <button class="btn btn-primary btn-sm" data-open-threesome>💋 Plan Threesome / Triad Date</button>
          <button class="btn btn-gold btn-sm" data-open-group-meeting>🥂 Host Cast Group Meeting</button>
          <button class="btn btn-ghost btn-sm" data-jump-bands>🎸 Meet &amp; Coach a Band</button>
        </div>
      </div>
    </div>

    ${
      pref !== 'platonic' && style === 'velvet-court'
        ? `<div class="panel panel-gold" style="margin-bottom:18px;">
            <div class="between" style="flex-wrap:wrap;gap:12px;">
              <div>
                <span class="tag tag-crimson">👑 Consensual Harem / Poly Inner Circle</span>
                <h3 style="margin-top:6px;font-size:1.35rem;">Your Velvet Court (${courtMembers.length} Partner${courtMembers.length === 1 ? '' : 's'})</h3>
                <p class="muted" style="font-size:0.84rem;margin-top:3px;">
                  ${
                    courtMembers.length < 2
                      ? 'Reach 32+ Trust & 32+ Chemistry with romantic partners and invite them from their profile dossier. At 2+ partners, unlock Private Velvet Court Group Evenings!'
                      : 'Your partners knowingly share you in an open, honest Velvet Court—host weekly group evenings to boost everyone\'s chemistry, morale & harmony!'
                  }
                </p>
              </div>
              <div class="row">
                ${
                  courtMembers.length >= 2
                    ? `<button class="btn btn-primary" data-start-court-evening ${courtDone ? 'disabled' : ''}>
                        ${courtDone ? '✓ Court Evening Hosted This Week' : '🥂 Host Velvet Court Private Evening'}
                      </button>`
                    : ''
                }
              </div>
            </div>
            ${
              courtMembers.length > 0
                ? `<div style="margin-top:14px;">
                    ${statBar('Velvet Court Harmony', harmony, 'emerald')}
                    <div class="cast-avatar-strip" style="margin-top:12px;">
                      ${courtMembers
                        .map((m) => {
                          const info = COURT_INVITE_LINES[m.id];
                          return `
                            <button class="avatar-chip" data-open-char="${m.id}" style="cursor:pointer;color:inherit;border-color:var(--border-strong);">
                              <img src="${m.portrait}" alt="${esc(m.name)}" />
                              <div style="text-align:left;">
                                <div style="font-size:0.82rem;font-weight:700;">${esc(m.name.split(' ')[0])}</div>
                                <div style="font-size:0.7rem;color:var(--gold-soft);">${esc(info?.roleTitle || 'Velvet Court')}</div>
                              </div>
                            </button>`;
                        })
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
          </div>`
        : ''
    }

    <div class="grid-4">
      ${visibleChars.map((c) => {
        const rosterObj = state.roster[c.id];
        const cs = getCharBond(state, c.id);
        const disc = getDiscoveryLevel(cs);
        const bond = getBondDisplay(state, c);
        const strProf = getCharacterStrengthProfile(c, rosterObj, cs);
        const isPlayingSelf = getActivePersonaDef(state)?.id === c.id;
        const p1PersonaId = state.coop?.players?.p1?.personaCharId;
        const p2PersonaId = state.coop?.enabled ? state.coop?.players?.p2?.personaCharId : null;
        const statusCls = cs.datedThisWeek
          ? 'char-interacted'
          : `char-available${bond.inCourt ? ' in-court' : ''}`;
        const evilOn = isCharInEvilMode(state, c.id);
        const evilDef = evilOn ? getEvilAlterEgo(c) : null;
        return `
          <div class="char-card ${statusCls} ${evilOn ? 'evil-mirror-card' : ''}" data-open-char="${c.id}" tabindex="0" role="button" style="${isPlayingSelf ? 'border-color:var(--gold);box-shadow:0 0 24px rgba(240,184,91,0.34);' : ''}">
            <div class="char-portrait-wrap">
              <img src="${c.portrait}" alt="${esc(evilDef ? evilDef.name : c.name)}" class="${evilOn ? 'evil-portrait-img' : ''}" />
              <div class="char-badge-top">
                ${evilOn ? `<span class="tag tag-crimson">${evilDef.badge} EVIL MIRROR</span>` : `<span class="tag ${strProf.powerTier.cls}">⚡ ${esc(strProf.powerTier.label)}</span>`}
                ${
                  p1PersonaId === c.id
                    ? `<span class="tag tag-gold">👑 P1 Playing</span>`
                    : p2PersonaId === c.id
                    ? `<span class="tag tag-crimson">💎 P2 Playing</span>`
                    : bond.inCourt
                    ? `<span class="tag tag-gold">${style === 'monogamous' ? '💍 Partner' : '👑 In Court'}</span>`
                    : bond.romantic
                    ? `<span class="tag tag-crimson">♥ ${cs.chemistry}</span>`
                    : `<span class="tag tag-emerald">🤝 Friend</span>`
                }
              </div>
              <div class="char-portrait-overlay">
                <div class="char-name">${esc(evilDef ? evilDef.name : c.name)}, ${c.age}</div>
                <div class="char-role">${evilDef ? `😈 ${esc(evilDef.evilTitle)}` : `${c.flag || '🌍'} ${esc(c.origin || '')} · ${esc(c.role)}`}</div>
              </div>
            </div>
            <div class="char-body">
              <div class="between" style="font-size:0.76rem;">
                <span style="color:${evilOn ? '#fb7185' : bond.romantic ? 'var(--gold-soft)' : '#9cf5d2'};font-weight:600;">${esc(evilOn ? 'Evil Mirror Persona' : bond.label)}</span>
                <div class="row" style="gap:4px;">
                  <button type="button" class="btn btn-primary btn-xs" data-open-velvet-dream="${esc(c.id)}" style="padding:1px 7px;font-size:0.65rem;" title="Sexy Dream Chat mit Bildern &amp; Stimme">💋 Chat</button>
                  <button type="button" class="btn btn-ghost btn-xs" data-toggle-evil-char="${esc(c.id)}" style="padding:1px 6px;font-size:0.65rem;" title="Flip Evil Mirror Version">${evilOn ? '😇 Restore' : '😈 Evil'}</button>
                </div>
              </div>
              <div class="row" style="gap:5px;flex-wrap:wrap;">
                ${!isCharAutoReact(state, c.id) ? '<span class="tag tag-violet" style="font-size:0.66rem;">🎭 Manual React</span>' : ''}
                ${getPendingReactionsForChar(state, c.id).length > 0 ? '<span class="tag tag-gold" style="font-size:0.66rem;">🔔 Reaction Waiting!</span>' : ''}
                ${strProf.topCrafts
                  .map((cr) => `<span class="tag ${cr.cls}" style="font-size:0.68rem;">${cr.icon} ${cr.short} Lv.${cr.level}</span>`)
                  .join('')}
              </div>
              <p class="muted" style="font-size:0.76rem;">${esc(evilDef ? evilDef.tagline : c.tagline)}</p>
              <div class="between" style="margin-top:auto;padding-top:6px;">
                <span style="font-size:0.74rem;color:${cs.datedThisWeek ? 'var(--text-dim)' : '#6ee7b7'};font-weight:${cs.datedThisWeek ? '500' : '600'};">
                  ${cs.datedThisWeek ? '✓ Interacted this week' : '● Available tonight'}
                </span>
                <span style="color:var(--gold-soft);font-size:0.78rem;font-weight:600;">${bond.romantic ? 'Date / Hang Out →' : 'Hang Out →'}</span>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// 7. REAL-WORLD PLAYBOOK & GROWTH VIEW
export function renderPlaybook(state) {
  const allKeys = Object.keys(PLAYBOOK_LESSONS);
  const categories = [...new Set(allKeys.map((k) => PLAYBOOK_LESSONS[k].category))];

  return `
    <div class="view-header">
      <div>
        <h2>Career Growth &amp; Real-World Playbook</h2>
        <p>Every night at the mic, audition room, gala crisis, musical run, and honest date unlocks practical real-life mastery.</p>
      </div>
      <span class="tag tag-emerald">${state.unlockedLessons.length} / ${allKeys.length} Lessons Unlocked</span>
    </div>

    <div class="panel" style="margin-bottom:20px;">
      <h3 style="margin-bottom:14px;">Your Professional &amp; Personal Mastery</h3>
      <div class="grid-3">
        ${Object.values(state.skills)
          .map(
            (s) => `
            <div class="mini-card">
              <div class="between">
                <strong>${esc(s.label)}</strong>
                <span class="tag tag-gold">Lv.${s.level}</span>
              </div>
              <div style="margin-top:8px;">${statBar(`XP ${s.xp}/${s.level * 60}`, Math.round((s.xp / (s.level * 60)) * 100), 'emerald')}</div>
            </div>`
          )
          .join('')}
      </div>
    </div>

    <div class="stack">
      ${categories
        .map((cat) => {
          const items = allKeys.filter((k) => PLAYBOOK_LESSONS[k].category === cat);
          return `
            <div class="panel">
              <h3 style="margin-bottom:12px;color:var(--gold-soft);">${esc(cat)}</h3>
              <div class="grid-2">
                ${items
                  .map((k) => {
                    const lesson = PLAYBOOK_LESSONS[k];
                    const unlocked = state.unlockedLessons.includes(k);
                    return `
                      <div class="mini-card" style="${unlocked ? 'border-color:rgba(56,211,153,0.4);' : 'opacity:0.55;'}">
                        <div class="between">
                          <strong>${unlocked ? '✦ ' + esc(lesson.title) : '🔒 Undiscovered Insight'}</strong>
                          <span class="tag ${unlocked ? 'tag-emerald' : ''}">${unlocked ? 'Mastered' : 'Play to unlock'}</span>
                        </div>
                        <p class="muted" style="font-size:0.83rem;margin-top:7px;">
                          ${unlocked ? esc(lesson.summary) : 'Experience more live scenarios in this discipline to unlock this real-world takeaway.'}
                        </p>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

// CHARACTER DOSSIER MODAL (OVERVIEW-FIRST + EXPANDABLE DETAILS + EXPERIENCES & STRENGTH LEVELS!)
export function renderCharDossierModal(state, charId) {
  const c = getCharDef(charId);
  const rosterObj = state.roster[charId];
  const cs = getCharBond(state, charId);
  const style = getActiveRelStyle(state);
  const disc = getDiscoveryLevel(cs);
  const bond = getBondDisplay(state, c);
  const strProf = getCharacterStrengthProfile(c, rosterObj, cs);
  const nextScenarioIdx = Math.min(cs.dateStage, c.dateScenarios.length - 1);
  const hangouts = HANGOUT_SCENARIOS[charId] || [];
  const nextHangoutIdx = Math.min(cs.hangoutStage || 0, Math.max(0, hangouts.length - 1));
  const nextHangout = hangouts[nextHangoutIdx];
  const canSpendTime = !cs.datedThisWeek;
  const charSlotId = getCharActiveSlotId(charId);
  const charSlotDef = getSaveSlotDef(charSlotId);
  const stdSlotId = getStandardSlotId();

  return `
    <div class="modal-card" style="max-width:920px;">
      <!-- Always-Visible Top Overview Header -->
      <div class="between" style="margin-bottom:14px;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag ${strProf.powerTier.cls}">⚡ ${esc(strProf.powerTier.label)} · Strength ${strProf.overall}</span>
            <span class="tag tag-gold">${esc(c.archetype)}</span>
            <span class="tag tag-violet">${c.flag || '🌍'} ${esc(c.origin || '')}</span>
            <span class="tag ${bond.romantic ? 'tag-crimson' : 'tag-emerald'}">${bond.romantic ? 'Romantic Option' : 'Platonic Friendship'}</span>
          </div>
          <h2 style="margin-top:6px;">${esc(c.name)}, ${c.age}</h2>
          <p class="muted" style="font-size:0.86rem;">${esc(c.role)} · ${rosterObj.signed ? '★ Signed Roster' : 'Guest Star'}</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕ Close</button>
      </div>

      <!-- At-a-Glance Quick Vital Strip -->
      <div class="overview-strip" style="margin-bottom:16px;">
        <div class="overview-tile">
          <span class="dim" style="font-size:0.7rem;">BOND STATUS</span>
          <strong style="color:${bond.romantic ? 'var(--gold-soft)' : '#9cf5d2'};">${esc(bond.label)}</strong>
          <span class="muted" style="font-size:0.74rem;">${bond.romantic ? `♥ Chem ${cs.chemistry} · ` : ''}Trust ${cs.trust}%</span>
        </div>
        <div class="overview-tile">
          <span class="dim" style="font-size:0.7rem;">CONDITION</span>
          <strong>Morale ${rosterObj.morale}%</strong>
          <span class="muted" style="font-size:0.74rem;">Fatigue ${rosterObj.fatigue}% · Fame ${rosterObj.fame || 20}</span>
        </div>
        <div class="overview-tile">
          <span class="dim" style="font-size:0.7rem;">PERSONAL STORY</span>
          <strong>Chapter ${(cs.storyChapter || 0) + 1} Ready</strong>
          <span class="muted" style="font-size:0.74rem;">Insight Tier ${disc}/3</span>
        </div>
        <div class="overview-tile">
          <span class="dim" style="font-size:0.7rem;">STRONGEST CRAFT</span>
          <strong>${strProf.topCrafts[0].icon} ${strProf.topCrafts[0].short} Lv.${strProf.topCrafts[0].level}</strong>
          <span class="muted" style="font-size:0.74rem;">${strProf.topCrafts[0].title} (${strProf.topCrafts[0].xp} XP)</span>
        </div>
      </div>

      <!-- 💾 Per-Character Save-Slot Bar (Switch Any Character to Any Save-Slot Anytime!) -->
      <div class="mini-card between" style="margin-bottom:14px;padding:8px 12px;gap:8px;flex-wrap:wrap;border-color:rgba(240,184,91,0.45);background:rgba(36,14,42,0.78);">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-gold" style="font-size:0.66rem;">💾 CHARACTER SAVE-SLOT</span>
          <strong style="font-size:0.82rem;">${charSlotDef.icon} ${esc(charSlotDef.label)}</strong>
          ${charSlotDef.isStandard ? '<span class="tag tag-emerald" style="font-size:0.62rem;">⭐ Standard (Most Popular)</span>' : ''}
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;">
          ${
            charSlotId !== stdSlotId
              ? `<button class="btn btn-gold btn-xs" data-slot-assign="${esc(c.id)}:${esc(stdSlotId)}:load" data-reopen-dossier="${esc(c.id)}">⭐ Switch to Standard</button>`
              : ''
          }
          <button class="btn btn-ghost btn-xs" data-slot-assign="${esc(c.id)}:slot_fresh:fresh" data-reopen-dossier="${esc(c.id)}">🌱 Fresh Slot</button>
          <button class="btn btn-ghost btn-xs" data-open-char-slots="${esc(c.id)}">💾 Manage All Slots</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:14px;">
        <div class="stack" style="gap:10px;">
          <img src="${c.portrait}" alt="${esc(c.name)}" style="width:100%;max-height:320px;object-fit:cover;object-position:top;border-radius:14px;border:1px solid var(--border-strong);" />
          <div class="stack" style="gap:8px;">
            <button class="btn btn-primary" data-open-velvet-dream="${c.id}" style="box-shadow:0 0 18px rgba(244,63,94,0.42);">
              💋 Sexy Dream Chat mit ${esc(c.name.split(' ')[0])} (Frei tippen · Bilder &amp; Stimme!)
            </button>
            ${
              getActivePersonaDef(state)?.id === c.id
                ? `
                  <div class="mini-card" style="border-color:var(--gold);background:rgba(48,24,42,0.82);">
                    <strong style="color:var(--gold-soft);">🎭 You Are Currently Playing As ${esc(c.name)}!</strong>
                    <p class="muted" style="font-size:0.78rem;margin-top:4px;">Your Persona Passive is active across all shows &amp; nights, and you can date or befriend every other star in the cast.</p>
                  </div>
                  <button class="btn btn-gold" data-self-practice="${c.id}" ${cs.datedThisWeek ? 'disabled' : ''}>
                    ${cs.datedThisWeek ? '✓ Solo Craft Training Done This Week' : '🌟 Personal Craft Training (+2 Top Stat · -16 Fatigue)'}
                  </button>
                  <button class="btn btn-ghost btn-sm" data-open-persona-picker="${getActivePlayerKey(state)}">🎭 Switch Character / Return to Founder</button>
                `
                : `
                  ${
                    canSpendTime
                      ? `
                        ${
                          bond.romantic
                            ? `<button class="btn btn-primary" data-start-date="${c.id}">
                                🥂 Evening Date: "${esc(c.dateScenarios[nextScenarioIdx].title)}"
                              </button>`
                            : ''
                        }
                        ${
                          nextHangout
                            ? `<button class="btn ${bond.romantic ? 'btn-ghost' : 'btn-gold'}" data-start-hangout="${c.id}">
                                🤝 Hang Out: "${esc(nextHangout.title)}"
                              </button>`
                            : ''
                        }
                      `
                      : `<button class="btn btn-ghost" disabled>✓ Already Spent Time Together This Week</button>`
                  }
                  <button class="btn btn-gold" data-start-story="${c.id}">
                    📖 Continue ${esc(c.name.split(' ')[0])}'s Personal Story (Chapter ${(cs.storyChapter || 0) + 1})
                  </button>
                  <div class="row" style="gap:6px;">
                    <button class="btn btn-ghost btn-sm" style="flex:1;" data-pick-persona="${getActivePlayerKey(state)}:${c.id}">
                      🎭 ${state.coop?.enabled ? `${getActivePlayerKey(state).toUpperCase()}: ` : ''}Play As ${esc(c.name.split(' ')[0])}
                    </button>
                    ${
                      state.coop?.enabled
                        ? `<button class="btn btn-ghost btn-sm" style="flex:1;" data-pick-persona="${getActivePlayerKey(state) === 'p1' ? 'p2' : 'p1'}:${c.id}">
                            🎭 ${getActivePlayerKey(state) === 'p1' ? 'P2' : 'P1'}: Play As ${esc(c.name.split(' ')[0])}
                          </button>`
                        : ''
                    }
                  </div>
                `
            }
            ${
              bond.romantic && !cs.inCourt
                ? `<button class="btn btn-gold" data-invite-court="${c.id}" ${cs.trust >= 32 && cs.chemistry >= 32 ? '' : 'disabled'}>
                    ${
                      cs.trust >= 32 && cs.chemistry >= 32
                        ? style === 'monogamous'
                          ? '💍 Commit as Official Partner'
                          : '👑 Invite into Your Velvet Court (Harem)'
                        : `🔒 ${style === 'monogamous' ? 'Commit' : 'Invite to Velvet Court'} (Need 32 Trust & 32 Chemistry)`
                    }
                  </button>`
                : bond.romantic && cs.inCourt
                ? `<div class="mini-card" style="border-color:var(--gold);background:rgba(48,22,42,0.72);">
                    <div class="between">
                      <strong style="color:var(--gold-soft);font-size:0.84rem;">${style === 'monogamous' ? '💍 Official Partner' : `👑 Velvet Court · ${esc(getCourtInviteInfo(c).roleTitle)}`}</strong>
                      <button class="btn btn-ghost btn-xs" data-leave-court="${c.id}">Step Back</button>
                    </div>
                  </div>`
                : ''
            }
            ${
              getPendingReactionsForChar(state, c.id).length > 0
                ? `<button class="btn btn-gold btn-sm" data-open-pending-reaction="${esc(getPendingReactionsForChar(state, c.id)[0].id)}">
                    🔔 Answer Pending Manual Reaction for ${esc(c.name.split(' ')[0])}!
                  </button>`
                : ''
            }
            <div class="mini-card between" style="padding:9px 11px;gap:8px;flex-wrap:wrap;border-color:${isCharAutoReact(state, c.id) ? 'var(--border-subtle)' : 'var(--violet)'};">
              <div>
                <strong style="font-size:0.78rem;color:${isCharAutoReact(state, c.id) ? 'var(--text-main)' : '#e2c6ff'};">
                  ${isCharAutoReact(state, c.id) ? '🤖 Auto-React: ON' : '🎭 Manual Reaction Control: ON'}
                </strong>
                <div class="dim" style="font-size:0.7rem;">
                  ${
                    isCharAutoReact(state, c.id)
                      ? `${esc(c.name.split(' ')[0])} replies automatically to interactions.`
                      : `You (or Co-Op partner) choose ${esc(c.name.split(' ')[0])}'s exact reaction to every interaction!`
                  }
                </div>
              </div>
              <button class="btn ${isCharAutoReact(state, c.id) ? 'btn-ghost' : 'btn-gold'} btn-xs" data-toggle-char-autoreact="${c.id}" data-reopen-dossier="${c.id}">
                ${isCharAutoReact(state, c.id) ? 'Switch to 🎭 Manual' : 'Switch to 🤖 Auto'}
              </button>
            </div>
            ${
              c.specialtyPerk
                ? `<div class="mini-card" style="border-color:var(--gold);background:rgba(48,22,42,0.72);padding:9px 11px;">
                    <strong style="font-size:0.8rem;color:var(--gold-soft);">${c.specialtyPerk.icon} Custom Specialist Perk · ${esc(c.specialtyPerk.label)}</strong>
                    <div style="font-size:0.76rem;color:#9cf5d2;margin-top:3px;">✦ ${esc(c.specialtyPerk.perkLabel)}</div>
                  </div>`
                : ''
            }
            ${
              !rosterObj.signed
                ? `<button class="btn btn-gold btn-sm" data-sign-artist="${c.id}">✦ Sign to Studio Roster ($${Math.round(c.fee * (cs.trust >= 25 ? 0.8 : 1.0) * Math.max(0.75, 1 - (getConductProfile(state).feeDiscount || 0)))})</button>`
                : ''
            }
          </div>
        </div>

        <div class="stack" style="gap:10px;">
          ${
            getActivePersonaDef(state)?.id !== c.id
              ? `<div class="mini-card stack" style="gap:7px;border-color:rgba(56,211,153,0.45);background:linear-gradient(135deg, rgba(24,30,36,0.88), rgba(20,14,28,0.92));">
                  <div class="between" style="flex-wrap:wrap;gap:6px;">
                    <strong style="color:#9cf5d2;font-size:0.86rem;">☕ Harmless Everyday Micro-Dynamics (Alltag-Dominanz, Care &amp; Switch)</strong>
                    <span class="tag ${cs.everydayDoneThisWeek ? 'tag-emerald' : 'tag-gold'}" style="font-size:0.65rem;">
                      ${cs.everydayDoneThisWeek ? '✓ Weekly Bonus Claimed (Mastery Open!)' : '✨ +Trust, +Morale & -Fatigue!'}
                    </span>
                  </div>
                  <div class="dim" style="font-size:0.73rem;">
                    Subtle, wholesome daily-life moments (Morning Coffee Lead, Dinner Menu Command, Protective City Stroll, Off-Duty Sanctuary) — play as Lead, Yield, or Switch!
                  </div>
                  <div class="row" style="gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-gold btn-xs" data-open-everyday-hub="${c.id}">☕ All 9 Everyday Scenes</button>
                    <button class="btn btn-ghost btn-xs" style="border-color:rgba(232,168,92,0.55);" data-play-everyday="morning_coffee:${c.id}">☕ Coffee Lead ▶</button>
                    <button class="btn btn-ghost btn-xs" style="border-color:rgba(240,184,91,0.55);" data-play-everyday="restaurant_lead:${c.id}">🍽️ Dinner Lead ▶</button>
                    <button class="btn btn-ghost btn-xs" style="border-color:rgba(255,158,109,0.55);" data-play-everyday="offduty_couch:${c.id}">🛋️ Off-Duty Cozy ▶</button>
                  </div>
                  <div style="padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);">
                    <div class="dim" style="font-size:0.68rem;margin-bottom:5px;">🕹️ Story Co-Op Arcade with ${esc(c.name.split(' ')[0])} (Backstage Rush, Rooftop Doubles &amp; Gala Vault!):</div>
                    <div class="row" style="gap:6px;flex-wrap:wrap;">
                      <button class="btn btn-ghost btn-xs" style="border-color:rgba(240,184,91,0.55);" data-play-arcade="arcade_tetris:${c.id}" data-force-live-mg="1">🧱 Co-Op Tetris ▶</button>
                      <button class="btn btn-ghost btn-xs" style="border-color:rgba(56,211,153,0.55);" data-play-arcade="arcade_tennis:${c.id}" data-force-live-mg="1">🎾 Sunset Tennis ▶</button>
                      <button class="btn btn-ghost btn-xs" style="border-color:rgba(255,126,182,0.55);" data-play-arcade="arcade_jewels:${c.id}" data-force-live-mg="1">💎 Velvet Jewels ▶</button>
                    </div>
                  </div>
                </div>`
              : ''
          }
          ${
            bond.romantic && getActivePersonaDef(state)?.id !== c.id
              ? `<div class="mini-card stack" style="gap:8px;border-color:rgba(240,184,91,0.52);background:linear-gradient(135deg, rgba(52,14,44,0.88), rgba(22,8,30,0.92));">
                  <div class="between" style="flex-wrap:wrap;gap:6px;">
                    <strong style="color:var(--gold-soft);font-size:0.88rem;">🎀 Velvet D/s &amp; Intimate Artistry Suite (Consent-First Minigames)</strong>
                    <span class="tag ${cs.bdsmMinigameDoneThisWeek ? 'tag-emerald' : 'tag-crimson'}" style="font-size:0.66rem;">
                      ${cs.bdsmMinigameDoneThisWeek ? '✓ Weekly Glow Claimed (Practice Open)' : '✨ +Chem, +Trust & +Velvet Grace!'}
                    </span>
                  </div>
                  <div class="dim" style="font-size:0.74rem;">
                    Tasteful, feel-good sensual minigames tailored to <strong>${esc(c.name.split(' ')[0])}'s</strong> real dynamic (${esc(disc >= 1 ? c.dynamics.powerDynamic : 'Discover through attentive play!')}) — each with its own live MMR &amp; Public Leaderboard!
                  </div>
                  <div class="row" style="gap:7px;flex-wrap:wrap;">
                    <button class="btn btn-gold btn-xs" data-open-kink-playground="${c.id}">✨ All 12 Kinks Playground</button>
                    <button class="btn btn-primary btn-xs" data-play-mg="bdsm_shibari" data-mg-char="${c.id}">🎀 Silk Shibari</button>
                    <button class="btn btn-ghost btn-xs" style="border-color:rgba(255,138,76,0.55);" data-play-mg="bdsm_sensory" data-mg-char="${c.id}">🕯️ Sensory Flame</button>
                    <button class="btn btn-ghost btn-xs" style="border-color:rgba(240,184,91,0.55);" data-play-mg="bdsm_command" data-mg-char="${c.id}">👑 Command &amp; Aftercare</button>
                    <button class="btn btn-ghost btn-xs" data-play-mg="romance" data-mg-char="${c.id}">💋 Velvet Pulse</button>
                  </div>
                  ${(() => {
                    const matchedKinks = getCharacterMatchedKinks(c);
                    if (!matchedKinks.length) return '';
                    return `
                      <div style="padding-top:6px;border-top:1px solid rgba(255,255,255,0.1);">
                        <div class="dim" style="font-size:0.68rem;margin-bottom:5px;">✦ ${esc(c.name.split(' ')[0])}'s Signature Kinks (Click any to play its animated minigame &amp; sound!):</div>
                        <div class="row" style="gap:6px;flex-wrap:wrap;">
                          ${matchedKinks
                            .map(
                              (m) => `<button class="btn btn-ghost btn-xs" style="border-color:rgba(255,126,182,0.55);font-size:0.72rem;" data-play-kink="${esc(m.exp.id)}:${c.id}">${m.exp.icon} ${esc(m.exp.short)} ▶</button>`
                            )
                            .join('')}
                        </div>
                      </div>`;
                  })()}
                </div>`
              : ''
          }

          <!-- Always-Visible 6 Lived Experiences Panel -->
          <div class="mini-card">
            <div class="between" style="margin-bottom:8px;">
              <strong style="color:var(--gold-soft);">🌟 Lived Experiences &amp; Mastery</strong>
              <span class="dim" style="font-size:0.74rem;">Grows as they perform &amp; date!</span>
            </div>
            <div class="grid-2" style="gap:8px;">
              ${strProf.allCrafts
                .map(
                  (cr) => `
                  <div style="padding:7px 9px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid var(--border-subtle);">
                    <div class="between" style="font-size:0.76rem;margin-bottom:4px;">
                      <span>${cr.icon} <strong>${cr.short}</strong></span>
                      <span class="tag ${cr.cls}" style="font-size:0.65rem;">Lv.${cr.level} ${cr.title}</span>
                    </div>
                    <div class="bar-track" style="height:6px;"><div class="bar-fill ${cr.level >= 4 ? 'emerald' : ''}" style="width:${cr.xp}%"></div></div>
                  </div>`
                )
                .join('')}
            </div>
          </div>

          <!-- Expandable Detail Drawer 1: Strength Levels & Full Artistic Stats -->
          <details class="velvet-details">
            <summary>💪 Strength Levels &amp; Full Artistic Stats (Overall ${strProf.overall})</summary>
            <div class="stack" style="gap:8px;margin-top:10px;">
              ${strProf.strengths.map((st) => statBar(`${st.icon} ${st.label}`, st.value, st.value >= 80 ? 'emerald' : 'violet')).join('')}
              <div style="padding-top:8px;border-top:1px solid var(--border-subtle);" class="stack">
                ${statBar('Vocals', rosterObj.stats.vocals)}
                ${statBar('Acting', rosterObj.stats.acting)}
                ${statBar('Stage Presence', rosterObj.stats.stagePresence)}
                ${statBar('Dance / Movement', rosterObj.stats.dance)}
                ${statBar('Reliability', rosterObj.stats.reliability, 'emerald')}
              </div>
            </div>
          </details>

          <!-- Expandable Detail Drawer 2: Personality, Intimate Dynamics & Boundaries -->
          <details class="velvet-details">
            <summary>🧠 Personality, Intimate Dynamics &amp; Boundaries (Insight ${disc}/3)</summary>
            <div style="font-size:0.82rem;display:flex;flex-direction:column;gap:7px;margin-top:10px;">
              <div><span class="muted">Traits:</span> ${c.personality.traits.map((t) => `<span class="tag">${esc(t)}</span>`).join(' ')}</div>
              <div><span class="muted">Attachment:</span> <strong>${esc(c.personality.attachment)}</strong></div>
              <div><span class="muted">Work Style:</span> <strong>${esc(c.personality.workStyle)}</strong></div>
              <div><span class="muted">Stress Trigger:</span> ${esc(c.personality.stressTrigger)}</div>
              ${
                disc >= 1
                  ? `<div style="margin-top:4px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);">
                      <div><span class="muted">Personal Dynamic:</span> <strong style="color:var(--gold-soft);">${esc(c.dynamics.powerDynamic)}</strong></div>
                    </div>`
                  : `<p class="dim" style="margin-top:4px;">🔒 Raise Trust to 20+ via dates or hangouts to learn their deeper personality dynamic.</p>`
              }
              ${
                disc >= 2
                  ? `<div><span class="muted">Intensity &amp; Style:</span> <strong>${esc(c.dynamics.intensityStyle)}</strong></div>
                     <div class="row" style="gap:5px;margin-top:2px;flex-wrap:wrap;">${c.dynamics.kinkTags
                       .map((k) => {
                         if (bond.romantic && getActivePersonaDef(state)?.id !== c.id) {
                           const kExp = matchKinkTagToExperience(k);
                           return `<button class="btn btn-ghost btn-xs" style="border-color:rgba(224,66,101,0.65);padding:3px 9px;font-size:0.72rem;" data-play-kink="${esc(kExp.id)}:${c.id}" title="Play ${esc(kExp.name)} minigame!">${kExp.icon} ${esc(k)} ▶</button>`;
                         }
                         return `<span class="tag tag-crimson">${esc(k)}</span>`;
                       })
                       .join('')}</div>`
                  : ''
              }
              ${
                disc >= 3
                  ? `<div style="margin-top:4px;padding:10px;border-radius:8px;background:rgba(12,6,20,0.65);">
                      <p style="color:#ffeaf2;"><strong>What Makes Them Tick:</strong> ${esc(c.dynamics.deeperDesire)}</p>
                      <p style="margin-top:6px;color:#c7f7e4;"><strong>What Grounds Them:</strong> ${esc(c.dynamics.aftercareNeed)}</p>
                      <p style="margin-top:6px;color:var(--gold-soft);"><strong>Boundaries:</strong> ${esc(c.dynamics.boundaries)}</p>
                    </div>`
                  : `<p class="dim">🔒 Build closer trust through dates, stories, or hangouts to unlock their full psychology &amp; boundaries.</p>`
              }
            </div>
          </details>

          <!-- Expandable Detail Drawer 3: Full Bio, Voice Preview & Minigames -->
          <details class="velvet-details">
            <summary>📖 Biography, Voice Preview, Minigames &amp; Bond Toggle</summary>
            <div class="stack" style="gap:10px;margin-top:10px;">
              <p style="font-size:0.85rem;color:var(--text-main);">${esc(c.bio)}</p>
              <div class="row" style="gap:7px;flex-wrap:wrap;">
                ${bond.romantic ? `<button class="btn btn-primary btn-sm" data-play-mg="romance" data-mg-char="${c.id}">💋 Velvet Pulse</button>` : ''}
                <button class="btn btn-ghost btn-sm" data-play-mg="friendship" data-mg-char="${c.id}">☕ Espresso &amp; Banter</button>
                <button class="btn btn-ghost btn-sm" data-preview-voice="${c.id}">🎙 Hear Voice</button>
                <button class="btn btn-ghost btn-sm" data-toggle-bond-mode="${c.id}">
                  ${bond.romantic ? '🤝 Switch to Friends Only' : '♥ Open to Romance'}
                </button>
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  `;
}

// INTERACTIVE VISUAL-NOVEL DATE MODAL
export function renderDateModal(state, charId, resolution = null, voiceState = {}) {
  const c = getCharDef(charId);
  const cs = getCharBond(state, charId);
  const scenarioIdx = resolution ? resolution.scenario.stage : Math.min(cs.dateStage, c.dateScenarios.length - 1);
  const scenario = c.dateScenarios[scenarioIdx];
  const spokenText = resolution ? resolution.choice.reply : scenario.prompt;
  const isSpeaking = voiceState.speakingCharId === c.id;
  const modeLabel = voiceState.mode === 'quotes' ? '💬 Dialect Lines Only' : '🎬 Full Scene (Narrator + Dialect)';

  return `
    <div class="modal-card" style="max-width:920px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="vn-stage" style="background-image:url('assets/images/bg_rooftop.jpg');">
        <div class="vn-portrait-col ${isSpeaking ? 'is-speaking' : ''}" id="vn-portrait-col" data-char-id="${c.id}">
          <img src="${c.portrait}" alt="${esc(c.name)}" />
        </div>
        <div class="vn-dialogue-col">
          <div class="between">
            <div>
              <span class="tag tag-crimson">${esc(scenario.location)}</span>
              <h2 style="margin-top:6px;">${esc(scenario.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>

          <div class="voice-bar">
            <div class="voice-status ${isSpeaking ? 'speaking' : ''}" id="vn-voice-status" data-char-name="${esc(c.name.split(' ')[0])}">
              <span class="voice-wave"><span></span><span></span><span></span><span></span></span>
              <span id="vn-voice-label">${isSpeaking ? `${esc(c.name.split(' ')[0])} is speaking…` : `${esc(c.name.split(' ')[0])}'s voice ready`}</span>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-ghost btn-xs" data-replay-voice="${c.id}" data-voice-text="${esc(spokenText)}">🔊 Replay</button>
              <button class="btn btn-ghost btn-xs" data-stop-voice>⏹ Stop</button>
              <button class="btn btn-ghost btn-xs" data-toggle-voice-mode data-replay-char="${c.id}" data-voice-text="${esc(spokenText)}">${modeLabel}</button>
            </div>
          </div>

          ${
            !resolution
              ? `
                <div class="vn-quote">${formatDialogueHtml(scenario.prompt)}</div>
                <div class="stack" style="gap:9px;">
                  ${scenario.choices
                    .map(
                      (ch, i) => `
                      <button class="choice-btn" data-date-choice="${c.id}:${scenarioIdx}:${i}">
                        <span class="choice-style">${esc(ch.style)}</span>
                        <div>${esc(ch.label)}</div>
                      </button>`
                    )
                    .join('')}
                </div>
              `
              : `
                <div class="vn-quote">
                  <strong style="color:var(--gold-soft);display:block;margin-bottom:6px;">${esc(c.name)} responds:</strong>
                  ${formatDialogueHtml(resolution.choice.reply)}
                </div>
                <div class="row">
                  <span class="tag tag-crimson">Chemistry ${resolution.choice.effects.chemistry >= 0 ? '+' : ''}${resolution.choice.effects.chemistry} (${cs.chemistry})</span>
                  <span class="tag tag-emerald">Trust ${resolution.choice.effects.trust >= 0 ? '+' : ''}${resolution.choice.effects.trust} (${cs.trust})</span>
                  <span class="tag tag-gold">Status: ${esc(cs.partnerStatus)}</span>
                  ${resolution.conductResult ? `<span class="tag ${resolution.conductResult.delta >= 0 ? 'tag-emerald' : 'tag-crimson'}">${resolution.conductResult.profile.icon} Velvet Grace ${resolution.conductResult.delta >= 0 ? '+' : ''}${resolution.conductResult.delta} (${resolution.conductResult.score})</span>` : ''}
                  ${resolution.conductResult?.karmaTriggered ? `<span class="tag tag-gold">✨ 3x Kindness Karma +$${resolution.conductResult.bonusCash}!</span>` : ''}
                  ${resolution.choice.effects.revealDynamic ? '<span class="tag tag-violet">✦ Full Intimate Dynamic Unlocked!</span>' : ''}
                </div>
                <div class="insight-box">
                  ${esc(resolution.choice.insight)}
                </div>
                <div class="row" style="justify-content:flex-end;">
                  <button class="btn btn-gold" data-open-char="${c.id}">View Updated Dossier</button>
                  <button class="btn btn-primary" data-close-modal>Return to Lounge</button>
                </div>
              `
          }
        </div>
      </div>
    </div>
  `;
}

// LIVE OPENING NIGHT MUSICAL PREMIERE MODAL
export function renderPremiereModal(result) {
  const { record, genre, staging, acts, postMortem, repDelta } = result;
  return `
    <div class="modal-card" style="max-width:860px;">
      <div class="stage-showcase" style="background-image:url('assets/images/bg_theater.jpg');margin-bottom:18px;">
        <div class="between">
          <span class="tag tag-gold">Opening Night Premiere · ${esc(genre.name)}</span>
          ${record.awardWon ? '<span class="tag tag-emerald">🏆 STARLIGHT AWARD WINNER!</span>' : ''}
        </div>
        <h2 style="font-size:2.1rem;margin-top:8px;">"${esc(record.title)}"</h2>
        <p class="muted" style="margin-top:4px;">Starring ${esc(record.castNames.join(', '))} · ${esc(staging.name)}</p>

        <div class="row" style="margin-top:16px;">
          <div class="metric-pill">Critic Score: <strong>${record.overallScore}/100 (${record.stars}★)</strong></div>
          <div class="metric-pill">Run: <strong>${record.runNights} Nights</strong></div>
          <div class="metric-pill">Box Office: <strong>$${record.boxOffice.toLocaleString()}</strong></div>
          <div class="metric-pill">Reputation: <strong>${repDelta >= 0 ? '+' : ''}${repDelta}</strong></div>
        </div>
      </div>

      <h3 style="margin-bottom:10px;">Live Performance Breakdown</h3>
      <div class="stack" style="gap:10px;margin-bottom:18px;">
        ${acts
          .map(
            (a, idx) => `
            <div class="mini-card">
              <div class="between">
                <strong style="color:var(--gold-soft);">${esc(a.act)}</strong>
                <button class="btn btn-ghost btn-xs" data-play-act-music="${genre.id}:${idx}">♫ Hear Act Motif</button>
              </div>
              <p style="font-size:0.88rem;margin-top:6px;">${esc(a.headline)}</p>
              <div style="margin-top:8px;">${statBar('Audience Electricity', a.energy)}</div>
            </div>`
          )
          .join('')}
      </div>

      <div class="insight-box" style="margin-bottom:18px;">
        <strong style="display:block;margin-bottom:6px;">Director's Post-Mortem — What You Learned:</strong>
        <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px;">
          ${postMortem.map((line) => `<li>${esc(line)}</li>`).join('')}
        </ul>
      </div>

      <div class="row" style="justify-content:flex-end;">
        <button class="btn btn-gold" data-close-modal>Take a Bow &amp; Continue</button>
      </div>
    </div>
  `;
}

// INTERACTIVE PLATONIC HANGOUT / FRIENDSHIP MODAL
export function renderHangoutModal(state, charId, resolution = null, voiceState = {}) {
  const c = getCharDef(charId);
  const cs = getCharBond(state, charId);
  const list = HANGOUT_SCENARIOS[charId] || [];
  const scenarioIdx = resolution ? resolution.scenario.stage : Math.min(cs.hangoutStage || 0, Math.max(0, list.length - 1));
  const scenario = list[scenarioIdx] || list[0];
  const spokenText = resolution ? resolution.choice.reply : scenario.prompt;
  const isSpeaking = voiceState.speakingCharId === c.id;
  const modeLabel = voiceState.mode === 'quotes' ? '💬 Dialect Lines Only' : '🎬 Full Scene (Narrator + Dialect)';

  return `
    <div class="modal-card" style="max-width:920px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="vn-stage" style="background-image:url('assets/images/bg_casting.jpg');">
        <div class="vn-portrait-col ${isSpeaking ? 'is-speaking' : ''}" id="vn-portrait-col" data-char-id="${c.id}">
          <img src="${c.portrait}" alt="${esc(c.name)}" />
        </div>
        <div class="vn-dialogue-col">
          <div class="between">
            <div>
              <span class="tag tag-emerald">🤝 Friendship Hangout · ${esc(scenario.location)}</span>
              <h2 style="margin-top:6px;">${esc(scenario.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>

          <div class="voice-bar">
            <div class="voice-status ${isSpeaking ? 'speaking' : ''}" id="vn-voice-status" data-char-name="${esc(c.name.split(' ')[0])}">
              <span class="voice-wave"><span></span><span></span><span></span><span></span></span>
              <span id="vn-voice-label">${isSpeaking ? `${esc(c.name.split(' ')[0])} is speaking…` : `${esc(c.name.split(' ')[0])}'s voice ready`}</span>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-ghost btn-xs" data-replay-voice="${c.id}" data-voice-text="${esc(spokenText)}">🔊 Replay</button>
              <button class="btn btn-ghost btn-xs" data-stop-voice>⏹ Stop</button>
              <button class="btn btn-ghost btn-xs" data-toggle-voice-mode data-replay-char="${c.id}" data-voice-text="${esc(spokenText)}">${modeLabel}</button>
            </div>
          </div>

          ${
            !resolution
              ? `
                <div class="vn-quote">${formatDialogueHtml(scenario.prompt)}</div>
                <div class="stack" style="gap:9px;">
                  ${scenario.choices
                    .map(
                      (ch, i) => `
                      <button class="choice-btn" data-hangout-choice="${c.id}:${scenarioIdx}:${i}">
                        <span class="choice-style">${esc(ch.style)}</span>
                        <div>${esc(ch.label)}</div>
                      </button>`
                    )
                    .join('')}
                </div>
              `
              : `
                <div class="vn-quote">
                  <strong style="color:#9cf5d2;display:block;margin-bottom:6px;">${esc(c.name)} says:</strong>
                  ${formatDialogueHtml(resolution.choice.reply)}
                </div>
                <div class="row">
                  <span class="tag tag-emerald">Trust ${resolution.choice.effects.trust >= 0 ? '+' : ''}${resolution.choice.effects.trust} (${cs.trust})</span>
                  <span class="tag tag-violet">Morale ${resolution.choice.effects.morale >= 0 ? '+' : ''}${resolution.choice.effects.morale}</span>
                  ${
                    resolution.choice.effects.statBoost
                      ? `<span class="tag tag-gold">+2 ${esc(
                          {
                            vocals: 'Vocals',
                            acting: 'Acting',
                            stagePresence: 'Stage Presence',
                            dance: 'Dance',
                            reliability: 'Reliability'
                          }[resolution.choice.effects.statBoost] || resolution.choice.effects.statBoost
                        )}</span>`
                      : ''
                  }
                  <span class="tag tag-emerald">Bond: ${esc(resolution.friendshipTier)}</span>
                  ${resolution.conductResult ? `<span class="tag ${resolution.conductResult.delta >= 0 ? 'tag-gold' : 'tag-crimson'}">${resolution.conductResult.profile.icon} Velvet Grace ${resolution.conductResult.delta >= 0 ? '+' : ''}${resolution.conductResult.delta} (${resolution.conductResult.score})</span>` : ''}
                  ${resolution.conductResult?.karmaTriggered ? `<span class="tag tag-gold">✨ Kindness Karma +$${resolution.conductResult.bonusCash}!</span>` : ''}
                </div>
                <div class="insight-box">
                  ${esc(resolution.choice.insight)}
                </div>
                <div class="row" style="justify-content:flex-end;">
                  <button class="btn btn-gold" data-open-char="${c.id}">View Updated Dossier</button>
                  <button class="btn btn-primary" data-close-modal>Back to Studio</button>
                </div>
              `
          }
        </div>
      </div>
    </div>
  `;
}

// VELVET COURT INVITE ACCEPTANCE MODAL
export function renderCourtInviteModal(state, result, voiceState = {}) {
  const { def, membersCount, harmony } = result;
  const info = result?.info || getCourtInviteInfo(def);
  const isSpeaking = voiceState.speakingCharId === def.id;
  const isMono = getActiveRelStyle(state) === 'monogamous';

  return `
    <div class="modal-card" style="max-width:860px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="vn-stage" style="background-image:url('assets/images/bg_rooftop.jpg');">
        <div class="vn-portrait-col ${isSpeaking ? 'is-speaking' : ''}" id="vn-portrait-col" data-char-id="${def.id}">
          <img src="${def.portrait}" alt="${esc(def.name)}" />
        </div>
        <div class="vn-dialogue-col">
          <div class="between">
            <div>
              <span class="tag tag-gold">${isMono ? '💍 Official Commitment' : `👑 Welcomed to Your Velvet Court · ${esc(info.roleTitle)}`}</span>
              <h2 style="margin-top:6px;">${esc(def.name)} Said Yes!</h2>
            </div>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>

          <div class="voice-bar">
            <div class="voice-status ${isSpeaking ? 'speaking' : ''}" id="vn-voice-status" data-char-name="${esc(def.name.split(' ')[0])}">
              <span class="voice-wave"><span></span><span></span><span></span><span></span></span>
              <span id="vn-voice-label">${isSpeaking ? `${esc(def.name.split(' ')[0])} is speaking…` : `${esc(def.name.split(' ')[0])}'s voice ready`}</span>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-ghost btn-xs" data-replay-voice="${def.id}" data-voice-text="${esc(info.acceptReply)}">🔊 Replay</button>
              <button class="btn btn-ghost btn-xs" data-stop-voice>⏹ Stop</button>
            </div>
          </div>

          <div class="vn-quote">${formatDialogueHtml(info.acceptReply)}</div>

          <div class="insight-box">
            <strong>Court Dynamic Note:</strong> ${esc(info.harmonyNote)}
            ${!isMono && membersCount >= 2 ? `<p style="margin-top:6px;color:var(--gold-soft);">✦ You now have ${membersCount} partners in your Velvet Court (Harmony ${harmony}%) — Private Group Evenings are unlocked in Cast &amp; Bonds!</p>` : ''}
          </div>

          <div class="row" style="justify-content:flex-end;">
            <button class="btn btn-gold" data-close-modal>Return to Cast &amp; Bonds</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// VOICED VELVET COURT GROUP EVENING MODAL (MULTI-PARTNER HAREM NIGHT)
export function renderCourtEveningModal(state, resolution = null, voiceState = {}) {
  const members = resolution ? resolution.members : getCourtMembers(state);
  const scenarioIdx = resolution ? 0 : state.courtScenarioIndex % COURT_EVENING_SCENARIOS.length;
  const scenario = resolution ? resolution.scenario : COURT_EVENING_SCENARIOS[scenarioIdx];
  const lead = resolution ? resolution.lead : members[state.week % members.length];
  const names = members.map((m) => m.name.split(' ')[0]).join(', ');
  const promptText = scenario.buildPrompt(names, lead.name.split(' ')[0]);
  const spokenText = resolution ? resolution.replyText : promptText;
  const isSpeaking = voiceState.speakingCharId === lead.id;
  const modeLabel = voiceState.mode === 'quotes' ? '💬 Dialect Lines Only' : '🎬 Full Scene (Narrator + Dialect)';

  return `
    <div class="modal-card" style="max-width:940px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="vn-stage" style="background-image:url('assets/images/bg_rooftop.jpg');">
        <div class="vn-portrait-col ${isSpeaking ? 'is-speaking' : ''}" id="vn-portrait-col" data-char-id="${lead.id}" style="flex-direction:column;justify-content:flex-end;gap:10px;padding-bottom:14px;">
          <img src="${lead.portrait}" alt="${esc(lead.name)}" style="max-height:340px;border-radius:14px;border-bottom:1px solid var(--border-strong);" />
          <div class="row" style="justify-content:center;gap:6px;">
            ${members
              .map(
                (m) =>
                  `<img src="${m.portrait}" title="${esc(m.name)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid ${m.id === lead.id ? 'var(--gold)' : 'rgba(255,255,255,0.35)'};" />`
              )
              .join('')}
          </div>
        </div>
        <div class="vn-dialogue-col">
          <div class="between">
            <div>
              <span class="tag tag-gold">👑 Velvet Court Evening · ${esc(scenario.location)}</span>
              <h2 style="margin-top:6px;">${esc(scenario.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>

          <div class="voice-bar">
            <div class="voice-status ${isSpeaking ? 'speaking' : ''}" id="vn-voice-status" data-char-name="${esc(lead.name.split(' ')[0])}">
              <span class="voice-wave"><span></span><span></span><span></span><span></span></span>
              <span id="vn-voice-label">${isSpeaking ? `${esc(lead.name.split(' ')[0])} is speaking…` : `${esc(lead.name.split(' ')[0])} leading tonight's toast`}</span>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-ghost btn-xs" data-replay-voice="${lead.id}" data-voice-text="${esc(spokenText)}">🔊 Replay</button>
              <button class="btn btn-ghost btn-xs" data-stop-voice>⏹ Stop</button>
              <button class="btn btn-ghost btn-xs" data-toggle-voice-mode data-replay-char="${lead.id}" data-voice-text="${esc(spokenText)}">${modeLabel}</button>
            </div>
          </div>

          ${
            !resolution
              ? `
                <div class="vn-quote">${formatDialogueHtml(promptText)}</div>
                <div class="stack" style="gap:9px;">
                  ${scenario.choices
                    .map(
                      (ch, i) => `
                      <button class="choice-btn" data-court-choice="${scenarioIdx}:${i}">
                        <span class="choice-style">${esc(ch.style)}</span>
                        <div>${esc(ch.label)}</div>
                      </button>`
                    )
                    .join('')}
                </div>
              `
              : `
                <div class="vn-quote">${formatDialogueHtml(resolution.replyText)}</div>
                <div class="row">
                  <span class="tag tag-crimson">All Partners Chemistry +${resolution.choice.effects.chemistry}</span>
                  <span class="tag tag-emerald">All Partners Trust +${resolution.choice.effects.trust}</span>
                  <span class="tag tag-violet">Morale +${resolution.choice.effects.morale}</span>
                  <span class="tag tag-gold">👑 Court Harmony ${resolution.harmony}%</span>
                </div>
                <div class="insight-box">
                  ${esc(resolution.choice.insight)}
                </div>
                <div class="row" style="justify-content:flex-end;">
                  <button class="btn btn-gold" data-close-modal>End Evening &amp; Return</button>
                </div>
              `
          }
        </div>
      </div>
    </div>
  `;
}

// VOICED KARAOKE POST-SET BOOTH ENCOUNTER MODAL (GET TO KNOW PEOPLE VIA KARAOKE!)
export function renderKaraokeEncounterModal(state, nightResult, socialResolution = null, voiceState = {}) {
  const c = nightResult.charDef;
  const cs = state.roster[c.id];
  const bondObj = getCharBond(state, c.id);
  const enc = nightResult.encounter;
  const bond = getBondDisplay(state, c);
  const spokenText = socialResolution ? socialResolution.choice.reply : enc.introQuote;
  const isSpeaking = voiceState.speakingCharId === c.id;
  const modeLabel = voiceState.mode === 'quotes' ? '💬 Dialect Lines Only' : '🎬 Full Scene (Narrator + Dialect)';
  const signFee = Math.round(c.fee * ((bondObj?.trust ?? cs.trust) >= 25 ? 0.8 : 1.0));

  return `
    <div class="modal-card" style="max-width:940px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="vn-stage" style="background-image:url('assets/images/bg_karaoke.jpg');">
        <div class="vn-portrait-col ${isSpeaking ? 'is-speaking' : ''}" id="vn-portrait-col" data-char-id="${c.id}">
          <img src="${c.portrait}" alt="${esc(c.name)}" />
        </div>
        <div class="vn-dialogue-col">
          <div class="between">
            <div>
              <span class="tag tag-gold">🎤 Karaoke Booth Chat · ${nightResult.crowdEnergy}% Crowd Heat · +$${nightResult.cashEarned}</span>
              ${nightResult.favSongMatch ? '<span class="tag tag-crimson" style="margin-left:6px;">★ Perfect Song Match!</span>' : ''}
              <h2 style="margin-top:6px;">${esc(c.name)} Approaches Your Booth</h2>
            </div>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>

          <div class="voice-bar">
            <div class="voice-status ${isSpeaking ? 'speaking' : ''}" id="vn-voice-status" data-char-name="${esc(c.name.split(' ')[0])}">
              <span class="voice-wave"><span></span><span></span><span></span><span></span></span>
              <span id="vn-voice-label">${isSpeaking ? `${esc(c.name.split(' ')[0])} is speaking…` : `${esc(c.name.split(' ')[0])}'s voice ready`}</span>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-ghost btn-xs" data-replay-voice="${c.id}" data-voice-text="${esc(spokenText)}">🔊 Replay</button>
              <button class="btn btn-ghost btn-xs" data-stop-voice>⏹ Stop</button>
              <button class="btn btn-ghost btn-xs" data-toggle-voice-mode data-replay-char="${c.id}" data-voice-text="${esc(spokenText)}">${modeLabel}</button>
            </div>
          </div>

          ${
            !socialResolution
              ? `
                <div class="vn-quote">${formatDialogueHtml(enc.introQuote)}</div>
                <div class="stack" style="gap:9px;">
                  <button class="choice-btn" data-karaoke-social="${c.id}:craft">
                    <span class="choice-style">Craft &amp; Scouting</span>
                    <div>${esc(enc.choices.craft.label)}</div>
                  </button>
                  ${
                    bond.romantic
                      ? `<button class="choice-btn" data-karaoke-social="${c.id}:flirt">
                          <span class="choice-style">Romantic Spark</span>
                          <div>${esc(enc.choices.flirt.label)}</div>
                        </button>`
                      : ''
                  }
                  <button class="choice-btn" data-karaoke-social="${c.id}:friend">
                    <span class="choice-style">Friendly Connection</span>
                    <div>${esc(enc.choices.friend.label)}</div>
                  </button>
                </div>
              `
              : `
                <div class="vn-quote">
                  <strong style="color:var(--gold-soft);display:block;margin-bottom:6px;">${esc(c.name)} responds:</strong>
                  ${formatDialogueHtml(socialResolution.choice.reply)}
                </div>
                <div class="row">
                  <span class="tag tag-emerald">Trust +${socialResolution.choice.effects.trust} (${bondObj?.trust ?? cs.trust})</span>
                  ${
                    bond.romantic && socialResolution.choice.effects.chemistry
                      ? `<span class="tag tag-crimson">Chemistry +${socialResolution.choice.effects.chemistry} (${bondObj?.chemistry ?? cs.chemistry})</span>`
                      : ''
                  }
                  <span class="tag tag-gold">Bond: ${esc(getBondDisplay(state, c).label)}</span>
                </div>
                <div class="insight-box">
                  <strong>Lounge Night Recap:</strong> ${esc(nightResult.choice.result)}
                  ${nightResult.scoutHint ? `<p style="margin-top:6px;color:var(--gold-soft);">★ ${esc(nightResult.scoutHint)}</p>` : ''}
                </div>
                <div class="row" style="justify-content:flex-end;">
                  ${!cs.signed ? `<button class="btn btn-gold" data-sign-artist="${c.id}" ${state.cash < signFee ? 'disabled' : ''}>Sign ${esc(c.name.split(' ')[0])} ($${signFee})</button>` : ''}
                  <button class="btn btn-ghost" data-open-char="${c.id}">Open Profile</button>
                  <button class="btn btn-primary" data-close-modal>Back to Booth</button>
                </div>
              `
          }
        </div>
      </div>
    </div>
  `;
}

// SEXY ANIMATED CHOICE-DRIVEN & CAST-DRIVEN LIVE EVENT SHOWCASE MODAL
export function renderEventShowcaseModal(result, voiceState = {}) {
  const { template, headlinerDef, coStarDef, venue, quality, attendance, grossRevenue, totalCost, netProfit, repDelta, showcase } = result;
  const stageBg =
    showcase.themeStyle === 'gala'
      ? 'assets/images/bg_rooftop.jpg'
      : showcase.themeStyle === 'masquerade'
      ? 'assets/images/bg_karaoke.jpg'
      : 'assets/images/bg_theater.jpg';
  const leadId = headlinerDef?.id || 'elena';
  const leadFirst = headlinerDef ? headlinerDef.name.split(' ')[0] : 'Headliner';
  const isSpeaking = voiceState.speakingCharId === leadId;
  const modeLabel = voiceState.mode === 'quotes' ? '💬 Dialect Lines Only' : '🎬 Full Scene (Narrator + Dialect)';

  return `
    <div class="modal-card" style="max-width:940px;">
      <div class="between" style="margin-bottom:14px;">
        <div>
          <span class="tag tag-gold">🥂 LIVE EVENT SHOWCASE · ${esc(venue.name)}</span>
          <h2 style="margin-top:6px;">${esc(template.name)}</h2>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕ Close</button>
      </div>

      <!-- Animated Velvet Curtain & Spotlight Canvas Stage -->
      <div class="ev-stage-wrap" style="background-image:url('${stageBg}');margin-bottom:16px;">
        <div class="ev-curtain left"></div>
        <div class="ev-curtain right"></div>
        <canvas id="ev-showcase-canvas" class="ev-stage-canvas" width="880" height="360"></canvas>

        <div class="ev-stage-top-badge">
          <span class="tag ${showcase.outcomeType === 'triumph' ? 'tag-gold' : showcase.outcomeType === 'glamour' ? 'tag-emerald' : 'tag-crimson'}">
            ${showcase.outcomeType === 'triumph' ? '👑 STANDING OVATION' : showcase.outcomeType === 'glamour' ? '🥂 VIP GLAMOUR NIGHT' : '⚡ HIGH-TENSION SAVE'}
          </span>
          <span class="tag tag-crimson">★ ${quality}% Show Heat · ${attendance}/${venue.capacity} Guests</span>
        </div>

        <div class="ev-cast-floor">
          ${
            headlinerDef
              ? `<div class="ev-star-frame" id="vn-portrait-col" data-char-id="${headlinerDef.id}">
                  <img src="${headlinerDef.portrait}" alt="${esc(headlinerDef.name)}" />
                  <div class="ev-star-label">
                    <span class="tag tag-gold" style="margin-bottom:4px;">HEADLINER</span>
                    <div class="char-name" style="font-size:1.02rem;">${esc(headlinerDef.name)}</div>
                  </div>
                </div>`
              : ''
          }
          ${coStarDef ? '<div class="ev-chem-heart">♥</div>' : ''}
          ${
            coStarDef
              ? `<div class="ev-star-frame costar">
                  <img src="${coStarDef.portrait}" alt="${esc(coStarDef.name)}" />
                  <div class="ev-star-label">
                    <span class="tag tag-crimson" style="margin-bottom:4px;">CO-STAR DUET</span>
                    <div class="char-name" style="font-size:0.96rem;">${esc(coStarDef.name)}</div>
                  </div>
                </div>`
              : ''
          }
        </div>
      </div>

      <!-- Live Voice Drama Bar -->
      <div class="voice-bar" style="margin-bottom:14px;">
        <div class="voice-status ${isSpeaking ? 'speaking' : ''}" id="vn-voice-status" data-char-name="${esc(leadFirst)}">
          <span class="voice-wave"><span></span><span></span><span></span><span></span></span>
          <span id="vn-voice-label">${isSpeaking ? `${esc(leadFirst)} live onstage…` : `Live Stage Voice Ready`}</span>
        </div>
        <div class="row" style="gap:6px;">
          <button class="btn btn-ghost btn-xs" data-replay-voice="${leadId}" data-voice-text="${esc(showcase.voicedMoment)}">🔊 Replay Stage Moment</button>
          <button class="btn btn-ghost btn-xs" data-stop-voice>⏹ Stop</button>
          <button class="btn btn-ghost btn-xs" data-toggle-voice-mode data-replay-char="${leadId}" data-voice-text="${esc(showcase.voicedMoment)}">${modeLabel}</button>
        </div>
      </div>

      <!-- 3-Beat Choice-Reactive & Cast-Reactive Animated Storyboard -->
      <div class="grid-3" style="gap:12px;margin-bottom:14px;">
        ${showcase.beats
          .map(
            (b, i) => `
            <div class="ev-beat-card ${i === 0 ? 'active' : ''}" data-ev-beat="${i}">
              <span class="tag tag-gold" style="margin-bottom:6px;">${esc(b.badge)}</span>
              <h4 style="font-size:1rem;color:var(--gold-soft);margin-bottom:5px;">${esc(b.title)}</h4>
              <p style="font-size:0.82rem;color:var(--text-main);line-height:1.5;">${esc(b.text)}</p>
            </div>`
          )
          .join('')}
      </div>

      <div class="vn-quote" style="margin-bottom:14px;font-size:0.98rem;">
        <strong style="color:var(--gold-soft);margin-right:8px;">${esc(leadFirst)} live on the mic:</strong>
        ${formatDialogueHtml(showcase.headlinerQuote)}
        ${showcase.duetNote ? `<div style="margin-top:6px;font-size:0.84rem;color:#ffb3c6;">✦ ${esc(showcase.duetNote)}</div>` : ''}
      </div>

      <div class="between" style="flex-wrap:wrap;gap:10px;">
        <div class="row">
          <div class="metric-pill">Gross: <strong>$${grossRevenue.toLocaleString()}</strong></div>
          <div class="metric-pill">Cost: <strong>-$${totalCost.toLocaleString()}</strong></div>
          <div class="metric-pill">Net: <strong style="color:${netProfit >= 0 ? '#9cf5d2' : '#ff8599'};">${netProfit >= 0 ? '+' : '-'}$${Math.abs(netProfit).toLocaleString()}</strong></div>
          <div class="metric-pill">Rep: <strong>${repDelta >= 0 ? '+' : ''}${repDelta}</strong></div>
        </div>
        <div class="row">
          <button class="btn btn-ghost btn-sm" data-replay-event-showcase>↻ Replay Curtain</button>
          <button class="btn btn-gold" data-close-modal>Take a Bow ✦</button>
        </div>
      </div>
    </div>
  `;
}

// MINIGAME RESULT MODAL
export function renderMinigameResultModal({
  kind,
  charId,
  pct,
  grade,
  rewardResult,
  simulated = false,
  won = null,
  outcomeSummary = '',
  publicRank = null,
  kinkDef = null,
  everydayDef = null
}) {
  const activeKink = kinkDef || rewardResult?.kinkDef || null;
  const activeEveryday = everydayDef || rewardResult?.everydayDef || null;
  const mu = rewardResult?.masteryUpdate || null;
  const sr = rewardResult?.scopedRecord || null;
  const titles = {
    karaoke: '🎤 Spotlight Sync Complete',
    romance: '💋 Velvet Pulse Complete',
    friendship: '☕ Espresso & Banter Complete',
    everyday_dynamics: '☕ Everyday Micro-Dynamics Complete',
    arcade_tetris: '🧱 2v2 Co-Op Tetris',
    arcade_tennis: '🎾 Penthouse Sunset Doubles',
    arcade_jewels: '💎 2v2 Co-Op Bejeweled',
    arcade_wordle: '🔤💖 2v2 Velvet Wordle Rush',
    arcade_hearthstone_2v2: '🃏🔥 Velvet Hearthstone 2v2',
    arcade_magic_2v2: '🧙‍♂️🌲 Velvet Gathering 2v2 (Magic)',
    arcade_fifa_3d: '⚽🏟️ Velvet FIFA 3D (11v11 + Trainer)',
    arcade_wow_3d: '⚔️🏰 Velvet Azeroth 3D (5P WoW Dungeons)',
    arcade_wow_dungeon_01: '🔥 WoW 3D · Molten Core Sanctum',
    arcade_wow_dungeon_02: '💀 WoW 3D · Stratholme Undead Citadel',
    arcade_wow_dungeon_03: '🏰 WoW 3D · Scarlet Monastery Cathedral',
    arcade_wow_dungeon_04: '❄️ WoW 3D · Icecrown Citadel Spire',
    arcade_wow_dungeon_05: '🐉 WoW 3D · Blackwing Lair Dragonspire',
    arcade_gt_3d: '🏎️🌟 Velvet Gran Turismo 3D (3-Race GT3 GP)',
    arcade_f1_3d: '🏎️💨 Velvet Formula 1 3D (3-Race F1 GP)',
    arcade_dust2: '🔫🏜️ CS 1.6 de_dust2 2v2 3D',
    arcade_zerg_2v2: '🪳🧬 SwarmCraft 2 · Zerg vs Zerg 2v2 RTS',
    arcade_mario_maker: '🍄🛠️ Velvet Maker 2P (Mario Maker)',
    arcade_ilonggo_lingo: '🦉🌺 Velvet Lingo · Ilonggo / Hiligaynon',
    arcade_bug_bomber: '🐞💣 Bug Bomber 2v2',
    arcade_mvc2: '⚡🥊 Velvet vs. Shadow 2v2',
    arcade_contra: '🔫🔥 Contra Velvet 2v2',
    arcade_baby_puzzle: '👶🧩 Baby Puzzle Fighter 2v2',
    arcade_moba:
      getDeviceProfile({ tvMode: typeof document !== 'undefined' && Boolean(document.body?.classList?.contains('tv-mode')) }).id === 'phone'
        ? '📱⚔️ Mobile Velvet Legends'
        : '⚔️🏰 Velvet Legends',
    arcade_paperio: '🎨📐 Velvet Territory 2v2',
    arcade_brick_breaker: '🧱⚡ 2-Player Brick Breaker',
    arcade_element_td: '🔥💧 2v2 Element TD',
    arcade_legion_td: '🛡️👹 2v2 Legion TD',
    arcade_clash_royale: '👑⚡ 2v2 Clash Royale',
    arcade_chess_2v2: '♟️👑 2v2 Bughouse Team Chess',
    arcade_sudoku_2v2: '🔢⚡ 2v2 Speed Sudoku Race',
    arcade_chore_2v2: '🧹✨ 2v2 Chore Rush Co-Op',
    arcade_soulcalibur_3d: '⚔️🔥 Velvet Calibur 3D (Dreamcast 1v1 & 2v2)',
    arcade_casting_studio_3d: '🎬🛋️ 3D Casting Studio Lounge',
    arcade_petty_ungodliness: '🏛️✨ Petty Ungodliness (1v1 & 2v2)',
    arcade_creature_crush: '🎲💀 Creature Crush DCG (1v1 & 2v2)',
    arcade_vase_smasher: '🏺🌿 Vase Smasher Endless',
    arcade_jumprun: '🏃✨ Heartstring Runners Co-Op',
    fetzer_kart: '🏎️ 3D Split-Screen Kart 2v2',
    fetzer_vampire: '🦇 Vampire Velvet Survivors 2v2',
    fetzer_ambush: '🚀 Infantry Ambush 2v2',
    fetzer_memes: '📱 Avoiding Memes 2v2',
    fetzer_hangtime: '⚡🏒 Speedball 2 Velvet Arena 2v2',
    fetzer_skate: '🛹 THPS3 3D Split-Screen Skate 2v2',
    bdsm_shibari: '🎀 Velvet Shibari & Aftercare Complete',
    bdsm_sensory: '🕯️ Candlelight & Feather Attunement Complete',
    bdsm_command: '👑 Velvet Command & Aftercare Complete',
    casting: '🎬 Audition Cue Radar Complete',
    event: '🎛 Live Event Tech Desk Complete',
    musical: '🎭 Stage Tech Balance Complete'
  };
  const modalTitle = activeEveryday
    ? `${activeEveryday.icon} ${activeEveryday.name} Complete`
    : activeKink
    ? `${activeKink.icon} ${activeKink.name} Complete`
    : titles[kind] || 'Match Complete';

  const isArcadeKind = String(kind || '').startsWith('arcade_') || String(kind || '').startsWith('fetzer_');
  const resolvedWon = typeof won === 'boolean' ? won : isArcadeKind ? pct >= 65 : null;
  const rematchAttrs = activeEveryday
    ? `data-play-everyday="${esc(activeEveryday.id)}:${esc(charId || '')}" data-force-live-mg="1"`
    : activeKink
    ? `data-play-kink="${esc(activeKink.id)}:${esc(charId || '')}" data-force-live-mg="1"`
    : isArcadeKind
    ? `data-play-arcade="${esc(kind)}:${esc(charId || 'graxdre')}" data-force-live-mg="1"`
    : `data-play-mg="${esc(kind)}" data-force-live-mg="1" ${charId ? `data-mg-char="${esc(charId)}"` : ''}`;
  const instantNextAttrs = isArcadeKind ? `${rematchAttrs} data-skip-mm="1" data-requeue="1"` : `${rematchAttrs} data-requeue="1"`;

  const outcomeBanner =
    resolvedWon === true
      ? `
        <div class="result-outcome-banner is-victory">
          <div class="result-outcome-icon">🏆</div>
          <div style="flex:1;">
            <div class="result-outcome-title">VICTORY!! YOU WON!</div>
            <div class="result-outcome-sub">${esc(outcomeSummary || 'Blue Team dominated the stage together — champagne & gold confetti!')}</div>
          </div>
          <span class="tag tag-gold" style="font-size:0.86rem;font-weight:900;">👑 WIN</span>
        </div>`
      : resolvedWon === false
      ? `
        <div class="result-outcome-banner is-defeat">
          <div class="result-outcome-icon">💔</div>
          <div style="flex:1;">
            <div class="result-outcome-title">DEFEAT — EVIL TEAM WON!</div>
            <div class="result-outcome-sub">${esc(outcomeSummary || 'Tough round! Shake it off together & hit Rematch to take the crown back!')}</div>
          </div>
          <span class="tag tag-crimson" style="font-size:0.86rem;font-weight:900;">😈 LOSS</span>
        </div>`
      : '';

  return `
    <div class="modal-card ${resolvedWon === true ? 'result-card-victory' : resolvedWon === false ? 'result-card-defeat' : ''}" style="max-width:680px;">
      ${outcomeBanner}
      ${resolvedWon === true || resolvedWon === false ? `<div style="margin-bottom:12px;">${renderAiFlirtBannerCardHtml({ mode: resolvedWon ? 'victory' : 'defeat' })}</div>` : ''}
      ${resolvedWon === true ? renderVictoryVideoSlotHtml({ charId: isFrederAndWifeTwoControllerMode() ? 'graxdre' : charId, gameTitle: modalTitle }) : ''}
      <div class="between" style="margin-bottom:14px;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag ${grade.cls}">RANK ${grade.rank} · ${esc(grade.title)}</span>
            ${mu?.trial && mu.trial.id !== 'standard' ? `<span class="tag ${mu.trial.cls}">${mu.trial.icon} ${esc(mu.trial.short)}</span>` : ''}
            ${mu?.newRecord ? `<span class="tag tag-gold">🏆 NEW PERSONAL BEST!</span>` : ''}
            ${mu?.newGrandmasterMedal ? `<span class="tag tag-crimson">👑 GRANDMASTER MEDAL!</span>` : ''}
          </div>
          <h2 style="margin-top:8px;">${esc(modalTitle)}</h2>
        </div>
        <div class="metric-pill" style="font-size:1.15rem;">Score: <strong>${pct}%</strong></div>
      </div>

      ${
        mu
          ? `<div class="mini-card stack" style="gap:6px;margin-bottom:12px;border-color:${mu.leveledUp ? 'var(--gold)' : 'rgba(56,211,153,0.48)'};background:rgba(24,14,36,0.88);">
              <div class="between" style="flex-wrap:wrap;gap:6px;">
                <div class="row" style="gap:6px;flex-wrap:wrap;">
                  <span class="tag ${mu.tier.cls}" style="font-size:0.7rem;">🥋 ${mu.tier.icon} Lv.${mu.tier.level} ${esc(mu.tier.label)}</span>
                  <span class="tag tag-emerald" style="font-size:0.7rem;">+${mu.xpGained} Mastery XP</span>
                  ${mu.leveledUp ? `<span class="tag tag-gold" style="font-size:0.7rem;">🎉 MASTERY RANK UP!</span>` : ''}
                </div>
                <span class="dim" style="font-size:0.72rem;">PB: <strong style="color:var(--gold-soft);">${mu.bestScore}%</strong> · S-Ranks: <strong>${mu.sRanks}</strong> · Runs: <strong>${mu.plays}</strong></span>
              </div>
              <div class="bar-track" style="height:7px;">
                <div class="bar-fill ${mu.tier.level >= 4 ? 'emerald' : ''}" style="width:${mu.tier.progressPct}%;"></div>
              </div>
              <div class="between dim" style="font-size:0.7rem;">
                <span style="color:#9cf5d2;">✦ Active Perk: ${esc(mu.tier.perk)}</span>
                <span>${mu.tier.nextTier ? `${mu.tier.xp} / ${mu.tier.nextTier.minXp} XP to ${mu.tier.nextTier.icon} ${esc(mu.tier.nextTier.label)}` : '✦ MAX VELVET LEGEND'}</span>
              </div>
              ${
                sr
                  ? `<div class="between" style="padding-top:5px;border-top:1px solid rgba(255,255,255,0.08);font-size:0.7rem;flex-wrap:wrap;gap:5px;">
                      <span>🤝 <strong>${esc(isFrederAndWifeTwoControllerMode() ? 'Freder Seric' : sr.playerName)} × 🎭 ${esc(isFrederAndWifeTwoControllerMode() ? 'GraxDRE' : sr.effectiveCharName)}</strong> Combo PB: <strong style="color:var(--gold-soft);">${sr.comboBest}%</strong> (${sr.comboAffinity.icon} Lv.${sr.comboAffinity.level})</span>
                      <span class="dim">${sr.playingTogether ? '👥 Together' : '🎮 Solo'} PB: <strong>${sr.playingTogether ? sr.playerCoopBest : sr.playerSoloBest}%</strong>${sr.newComboPb ? ' · ✦ NEW COMBO RECORD!' : ''}</span>
                    </div>`
                  : ''
              }
            </div>`
          : ''
      }

      ${
        rewardResult?.mmrUpdate
          ? (() => {
              const m = rewardResult.mmrUpdate;
              const entries = Object.values(m.byPlayer || { p1: m });
              return `
                <div class="mini-card between" style="margin-bottom:14px;flex-wrap:wrap;gap:8px;border-color:rgba(240,184,91,0.55);background:rgba(36,16,48,0.85);">
                  <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
                    <span class="tag tag-gold" style="font-size:0.68rem;">🏅 ${esc(m.deviceIcon || '🖥️')} ${esc(m.deviceLabel || 'PC')} · ${esc(m.taskIcon)} ${esc(m.taskShort).toUpperCase()} MMR</span>
                    ${m.comboLabel ? `<span class="tag tag-violet" style="font-size:0.68rem;">✨ ${esc(m.comboLabel)}${m.matches === 1 ? ' · First Match' : ''}</span>` : ''}
                    ${m.comboLabel && Number.isFinite(Number(m.overallTaskMmr)) ? `<span class="tag tag-emerald" style="font-size:0.66rem;" title="Your overall ${esc(m.taskShort)} MMR across all combos">Overall ${esc(m.taskShort)}: <strong>${m.overallTaskMmr}</strong></span>` : ''}
                    ${m.opponentMmr ? `<span class="tag tag-crimson" style="font-size:0.66rem;">😈 vs ${m.opponentMmr} Opp MMR (${m.opponentMmr - m.prevMmr >= 0 ? '+' : ''}${m.opponentMmr - m.prevMmr})</span>` : ''}
                    ${m.wrBoostLabel ? `<span class="tag tag-gold" style="font-size:0.66rem;background:linear-gradient(90deg,rgba(245,158,11,0.3),rgba(236,72,153,0.3));">${esc(m.wrBoostLabel)}</span>` : ''}
                    ${m.marginLabel ? `<span class="tag tag-violet" style="font-size:0.66rem;">${esc(m.marginLabel)}</span>` : ''}
                    ${m.rankChanged && m.delta > 0 ? `<span class="tag tag-emerald" style="font-size:0.66rem;">🎉 RANK UP!</span>` : ''}
                  </div>
                  <div class="row" style="gap:6px;flex-wrap:wrap;">
                    ${publicRank ? `<span class="tag tag-gold" style="font-size:0.74rem;">🏆 Public Rank: <strong>#${publicRank.rank}/${publicRank.total}</strong></span>` : ''}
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

      ${
        rewardResult.practiceOnly
          ? `<div class="mini-card" style="margin-bottom:14px;border-color:rgba(240,184,91,0.4);">
              <strong style="color:var(--gold-soft);">🥋 Ranked Mastery Drill Complete!</strong>
              <p class="muted" style="font-size:0.82rem;margin-top:4px;">Weekly economy bonus was already claimed — your <strong>Mastery XP</strong>, <strong>Personal Best</strong> &amp; <strong>Ranked Leaderboard MMR</strong> still progressed! Hit Rematch anytime or switch to 🔥 Pro / 👑 Grandmaster Trials in the Dojo!</p>
            </div>`
          : `<div class="row" style="margin-bottom:14px;gap:8px;flex-wrap:wrap;">
              ${rewardResult.rewards.map((r) => `<span class="tag tag-emerald">✦ ${esc(r)}</span>`).join('')}
            </div>`
      }

      <div class="insight-box" style="margin-bottom:18px;">
        ${esc(rewardResult.lessonNote)}
      </div>

      <div class="between" style="gap:10px;flex-wrap:wrap;align-items:center;">
        <button class="btn btn-gold" ${instantNextAttrs} title="Requeue immediately with your same combination — next track, new enemies, and a new random AI ally (unless a partner is locked)!" style="font-size:0.95rem;font-weight:900;padding:10px 20px;box-shadow:0 0 24px rgba(240,184,91,0.45);">
          ${simulated ? '🎮 Play Live Now!' : '🔁 Requeue (Same Combo)'}
        </button>
        <div class="row" style="justify-content:flex-end;gap:7px;flex-wrap:wrap;">
          ${isArcadeKind ? `<button class="btn btn-primary btn-sm" ${rematchAttrs}>⚡ Change Combo / Lobby</button>` : ''}
          <button class="btn btn-ghost btn-sm" data-open-leaderboard="${esc(kind)}">🏆 Ranks</button>
          <button class="btn btn-ghost btn-sm" data-open-mastery-dojo>🥋 Dojo</button>
          ${charId ? `<button class="btn btn-ghost btn-sm" data-open-char="${charId}">Profile</button>` : ''}
          <button class="btn btn-ghost btn-sm" data-close-modal>🚪 Back to Hub</button>
        </div>
      </div>
    </div>
  `;
}

// CO-OP & MULTI-DEVICE HUB MODAL (2 CONTROLLERS ON TV OR 2 PHONES IN BED!)
export function renderCoopHubModal(state, { networkInfo, deviceRole, activeDevices = [], gamepadCount = 0, tvOn = false }) {
  const coop = state.coop;
  const p1 = coop.players.p1;
  const p2 = coop.players.p2;
  const joinP2Url = networkInfo?.joinP2Url || `${window.location.origin}/p2`;
  const xboxUrl = networkInfo?.xboxUrl || `${window.location.origin}/xbox`;
  const p1Max = state.maxActions || 3;
  const p2Max = p2.maxActions || 3;

  return `
    <div class="modal-card" style="max-width:780px;">
      <div class="between" style="margin-bottom:14px;">
        <div>
          <span class="tag tag-gold">👥 Co-Op Multiplayer · TV Controllers &amp; 2 Phones on Wi-Fi</span>
          <h2 style="margin-top:6px;">Partner Co-Op Studio Hub</h2>
          <p class="muted" style="font-size:0.86rem;">Play together on 2 controllers facing your TV, OR on 2 phones in bed! Each partner gets their own weekly actions, dating preferences, personal bonds, and +20% Co-Op Minigame bonuses.</p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <div class="panel panel-gold" style="margin-bottom:16px;padding:14px 16px;">
        <div class="between" style="flex-wrap:wrap;gap:10px;">
          <div>
            <strong>2-Player Co-Founder Mode</strong>
            <p class="muted" style="font-size:0.8rem;">${coop.enabled ? `ACTIVE · ${esc(state.playerName)} (${state.actionsLeft}/${p1Max} slots) + ${esc(p2.name)} (${p2.actionsLeft}/${p2Max} slots) = ${p1Max + p2Max} weekly actions!` : 'Enable to add your partner / wife as a second separate playable co-founder!'}</p>
          </div>
          <button class="btn ${coop.enabled ? 'btn-primary' : 'btn-gold'}" data-toggle-coop-mode>
            ${coop.enabled ? '✓ Co-Op Enabled (Click to Switch Solo)' : '✦ Enable 2-Player Co-Op!'}
          </button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:16px;">
        <div class="mini-card stack" style="gap:10px;">
          <strong style="color:var(--gold-soft);">👑 Player 1 (Co-Founder)</strong>
          <input class="input-field" id="coop-p1-name" value="${esc(state.playerName)}" placeholder="Player 1 Name" />
          <label class="muted" style="font-size:0.76rem;">Player 1 Dating Preference</label>
          <select class="input-field" id="coop-p1-pref">
            <option value="women" ${state.romancePref === 'women' ? 'selected' : ''}>Date Women (Men = Friends)</option>
            <option value="men" ${state.romancePref === 'men' ? 'selected' : ''}>Date Men (Women = Friends)</option>
            <option value="everyone" ${state.romancePref === 'everyone' ? 'selected' : ''}>Open to Everyone</option>
            <option value="platonic" ${state.romancePref === 'platonic' ? 'selected' : ''}>Friends Only</option>
          </select>
        </div>

        <div class="mini-card stack" style="gap:10px;border-color:rgba(255,126,182,0.45);">
          <strong style="color:#ffb3d9;">💎 Player 2 (Wife / Partner)</strong>
          <input class="input-field" id="coop-p2-name" value="${esc(p2.name)}" placeholder="Partner / Wife Name" />
          <label class="muted" style="font-size:0.76rem;">Player 2 Dating Preference</label>
          <select class="input-field" id="coop-p2-pref">
            <option value="women" ${p2.romancePref === 'women' ? 'selected' : ''}>Date Women (Men = Friends)</option>
            <option value="men" ${p2.romancePref === 'men' ? 'selected' : ''}>Date Men (Women = Friends)</option>
            <option value="everyone" ${p2.romancePref === 'everyone' ? 'selected' : ''}>Open to Everyone</option>
            <option value="platonic" ${p2.romancePref === 'platonic' ? 'selected' : ''}>Friends Only</option>
          </select>
        </div>
      </div>

      <div class="row" style="justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:8px;">
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button class="btn btn-gold btn-sm" data-save-coop-profiles>💾 Save Partner Names &amp; Prefs</button>
          <button class="btn btn-ghost btn-sm" data-open-persona-picker="p1">🎭 P1 Character (${esc(getPlayerPersonaDef(state, 'p1')?.name.split(' ')[0] || 'Founder')})</button>
          ${coop.enabled ? `<button class="btn btn-ghost btn-sm" data-open-persona-picker="p2">🎭 P2 Character (${esc(getPlayerPersonaDef(state, 'p2')?.name.split(' ')[0] || 'Founder')})</button>` : ''}
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button class="btn btn-gold btn-sm" data-open-arcade-hub>🕹️ All Games (Arcade!)</button>
          <button class="btn btn-ghost btn-sm" data-open-couple-bridge>🤝 Couple Bridge</button>
          ${coop.enabled ? `<button class="btn btn-ghost btn-sm" data-start-coop-scene>💑 Live 2P Scene</button>` : ''}
          ${
            coop.enabled
              ? `<button class="btn btn-primary btn-sm" data-couple-night ${coop.coupleDateDoneThisWeek ? 'disabled' : ''}>
                  ${coop.coupleDateDoneThisWeek ? `💑 Couple's Night Done (${coop.coupleBond}% Synergy)` : `💑 Couple's Night (${coop.coupleBond}% Synergy)`}
                </button>`
              : ''
          }
        </div>
      </div>

      <div class="grid-2">
        <div class="mini-card stack" style="gap:8px;">
          <div class="between">
            <strong>📱 2 Phones on Wi-Fi (In Bed!)</strong>
            <span class="tag ${activeDevices.length >= 2 ? 'tag-emerald' : 'tag-gold'}">${activeDevices.length >= 2 ? '🟢 2 Devices Synced!' : 'Wi-Fi Ready'}</span>
          </div>
          <p class="muted" style="font-size:0.78rem;">Open this link on your wife's / partner's phone on the same Wi-Fi — it automatically syncs the studio &amp; locks her phone to Player 2:</p>
          <input class="input-field" id="coop-join-url" readonly value="${esc(joinP2Url)}" style="font-size:0.8rem;" />
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button class="btn btn-gold btn-xs" data-copy-join-url>📋 Copy Partner Link</button>
            <button class="btn btn-primary btn-xs" data-open-player-chat>💬 Invite Online Player (Cross-World!)</button>
            <button class="btn btn-xs ${deviceRole === 'both' ? 'btn-primary' : 'btn-ghost'}" data-set-device-role="both">Shared Screen</button>
            <button class="btn btn-xs ${deviceRole === 'p1' ? 'btn-primary' : 'btn-ghost'}" data-set-device-role="p1">This Device = P1</button>
            <button class="btn btn-xs ${deviceRole === 'p2' ? 'btn-primary' : 'btn-ghost'}" data-set-device-role="p2">This Device = P2</button>
          </div>
        </div>

        <div class="mini-card stack" style="gap:8px;border-color:rgba(56,211,153,0.45);">
          <div class="between">
            <strong>🎮 Xbox Series S Tonight (2 Controllers on TV!)</strong>
            <span class="tag ${gamepadCount > 0 ? 'tag-emerald' : 'tag-gold'}">${gamepadCount} Pad${gamepadCount === 1 ? '' : 's'} Live</span>
          </div>
          <p class="muted" style="font-size:0.76rem;">1. Open <strong>Microsoft Edge</strong> on your Xbox Series S.<br/>2. Type this short link &amp; bookmark it:<br/>3. Press Xbox <strong>Menu (≡) → "Use game controls"</strong> for full 2-controller Co-Op!</p>
          <input class="input-field" id="coop-xbox-url" readonly value="${esc(xboxUrl)}" style="font-size:0.8rem;" />
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button class="btn btn-gold btn-xs" data-copy-xbox-url>📋 Copy Xbox URL</button>
            <button class="btn btn-xs ${tvOn ? 'btn-primary' : 'btn-ghost'}" data-toggle-tv-mode>
              ${tvOn ? '📺 TV Couch Mode ON' : '📺 Preview Xbox TV Mode'}
            </button>
          </div>
          <div class="dim" style="font-size:0.72rem;">A Confirm · B Back · LB/RB Tabs (or Sim MG) · R-Stick Scroll · View P1↔P2 · Menu Next Week</div>
        </div>
      </div>
    </div>
  `;
}

// ONBOARDING MODAL
export function renderOnboardingModal(state) {
  const pref = state.romancePref || 'everyone';
  const style = state.relationshipStyle || 'velvet-court';
  return `
    <div class="modal-card" style="max-width:660px;">
      <span class="tag tag-gold">Welcome to Velvet &amp; Spotlight</span>
      <h2 style="font-size:2rem;margin-top:8px;">Build a Stage Empire. Live an Unforgettable Life.</h2>
      <p class="muted" style="margin-top:10px;">
        Rise from an intimate karaoke lounge host into a premier casting agent, live event producer, and Broadway musical director. Build real friendships, a monogamous romance, or a consensual Velvet Court (harem) with ${CHARACTERS.length} international artists—while learning practical real-world craft.
      </p>

      <div class="stack" style="margin-top:18px;">
        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Your Name</label>
          <input class="input-field" id="onboard-player" value="${esc(state.playerName)}" />
        </div>
        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Your Agency / Lounge Name</label>
          <input class="input-field" id="onboard-studio" value="${esc(state.studioName)}" />
        </div>
        <div class="grid-2">
          <div>
            <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Dating Preference</label>
            <select class="input-field" id="onboard-romance-pref">
              <option value="women" ${pref === 'women' ? 'selected' : ''}>Women Only (Men = Friends)</option>
              <option value="men" ${pref === 'men' ? 'selected' : ''}>Men Only (Women = Friends)</option>
              <option value="everyone" ${pref === 'everyone' ? 'selected' : ''}>Everyone (Open)</option>
              <option value="platonic" ${pref === 'platonic' ? 'selected' : ''}>Friends &amp; Career Only</option>
            </select>
          </div>
          <div>
            <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Relationship Style</label>
            <select class="input-field" id="onboard-rel-style">
              <option value="velvet-court" ${style === 'velvet-court' ? 'selected' : ''}>👑 Velvet Court (Consensual Harem / Poly)</option>
              <option value="monogamous" ${style === 'monogamous' ? 'selected' : ''}>💍 Monogamous (One Official Partner)</option>
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div>
            <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Play Mode (Switchable Anytime!)</label>
            <select class="input-field" id="onboard-play-mode">
              <option value="solo" ${!state.coop?.enabled ? 'selected' : ''}>🎮 Playing Solo (with Smart AI Allies)</option>
              <option value="together" ${state.coop?.enabled ? 'selected' : ''}>👥 Playing Together (2-Player Co-Op!)</option>
            </select>
          </div>
          <div>
            <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">Partner / Wife Name (for Co-Op)</label>
            <input class="input-field" id="onboard-p2-name" value="${esc(state.coop?.players?.p2?.name || 'Partner')}" />
          </div>
        </div>
        <div class="grid-2">
          <div>
            <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">🧬 Starting Character Stat Basis</label>
            <select class="input-field" id="onboard-char-variant">
              ${CHARACTER_STAT_VARIANTS.map(
                (v) =>
                  `<option value="${esc(v.id)}" ${(state.starterVariantId || DEFAULT_CHARACTER_VARIANT_ID) === v.id ? 'selected' : ''}>${v.icon} ${esc(v.label)}${v.isDefault ? ' (Default)' : ''}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">🛡️ Default World Guard &amp; Blocking Policy</label>
            <select class="input-field" id="onboard-world-policy">
              ${WORLD_POLICY_PRESETS.map(
                (p) => `<option value="${esc(p.id)}" ${p.isDefault ? 'selected' : ''}>${p.icon} ${esc(p.label)}</option>`
              ).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="muted" style="font-size:0.82rem;display:block;margin-bottom:6px;">⏱️ Auto-Time Pace &amp; Idle Stamina Regen (Changeable Anytime!)</label>
          <select class="input-field" id="onboard-autotime-preset">
            ${AUTO_TIME_PRESETS.map(
              (p) =>
                `<option value="${esc(p.id)}" ${p.isDefault ? 'selected' : ''}>${p.icon} ${esc(p.label)} — ${p.enabled ? `${p.secondsPerDay}s/day · +${p.staminaRegenPerSec} Stamina/s` : 'Manual Only'}${p.isDefault ? ' (Recommended Standard)' : ''}</option>`
            ).join('')}
          </select>
        </div>
        <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap;">
          <button class="btn btn-gold" id="btn-start-game" style="flex:1;">▶ Start Game &amp; Hit the Lights</button>
          <button class="btn btn-ghost" data-open-world-portal>🌍 Choose or Create World</button>
        </div>
      </div>
    </div>
  `;
}
