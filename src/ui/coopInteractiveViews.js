// Velvet & Spotlight — Interactive Same-Screen Couch Co-Op Dock,
// Play-As-Any-Character Picker & Split-Screen Simultaneous 2-Player Scene Modal!

import { CHARACTERS } from '../data/characters.js';
import { getCoopTeamSkillOptimization } from '../engine/playerSkillOptimizer.js';
import {
  getActivePlayerKey,
  getActiveActionsLeft,
  getPersonaPassive,
  getPlayerPersonaDef,
  isCharAutoReact
} from '../engine/state.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 1. LIVE INTERACTIVE COUCH CO-OP BAR (ALWAYS VISIBLE WHEN CO-OP IS ON!)
export function renderCouchCoopBar(state, padCount = 0, { deviceProfile = null, deviceRole = 'both', p1RankTag = '', p2RankTag = '' } = {}) {
  if (!state.coop?.enabled) return '';
  const activeKey = getActivePlayerKey(state);
  const p1 = state.coop.players.p1;
  const p2 = state.coop.players.p2;
  const p1Def = getPlayerPersonaDef(state, 'p1');
  const p2Def = getPlayerPersonaDef(state, 'p2');
  const p1Slots = state.actionsLeft;
  const p1Max = state.maxActions || 3;
  const p2Slots = p2.actionsLeft;
  const p2Max = p2.maxActions || 3;
  const p1Passive = getPersonaPassive(state, 'p1');
  const p2Passive = getPersonaPassive(state, 'p2');
  const devLabel = deviceProfile?.shortLabel || '🖥️ PC';
  const seatTag = deviceRole === 'p1' ? '👑 Seat: P1' : deviceRole === 'p2' ? '💎 Seat: P2' : '👥 Local P1+P2';
  const teamOpt = getCoopTeamSkillOptimization(state);

  return `
    <div class="couch-coop-bar" role="region" aria-label="Local Couch Co-Op Bar">
      <div class="couch-player-slot p1 ${activeKey === 'p1' ? 'is-turn' : ''}">
        <button class="couch-avatar-btn" data-switch-player="p1" title="Switch turn to Player 1">
          ${
            p1Def
              ? `<img src="${p1Def.portrait}" alt="${esc(p1.name)}" class="couch-avatar-img" />`
              : `<span class="couch-avatar-gem p1">👑</span>`
          }
          <div style="text-align:left;min-width:0;">
            <div class="couch-p-name">
              <span>P1 · ${esc(p1.name)}</span>
              ${activeKey === 'p1' ? '<span class="tag tag-gold" style="font-size:0.62rem;padding:1px 6px;">YOUR TURN</span>' : ''}
            </div>
            <div class="dim" style="font-size:0.7rem;">⚡ ${p1Slots}/${p1Max} · ${esc(teamOpt.p1Role.icon)} ${esc(teamOpt.p1Role.short)} Lv${teamOpt.p1Role.level}${p1RankTag ? ` · ${esc(p1RankTag)}` : p1Passive ? ` · ${esc(p1Passive.short)}` : ''}</div>
          </div>
        </button>
        <button class="btn btn-ghost btn-xs" data-open-persona-picker="p1" title="Play as any character for P1!">🎭</button>
      </div>

      <div class="couch-center-actions">
        <div class="row" style="gap:5px;flex-wrap:wrap;justify-content:center;">
          <button class="btn btn-primary btn-xs" data-start-coop-scene title="Play an interactive 2-player simultaneous decision scene on this screen or over the network!">
            💑 Live 2P Scene
          </button>
          <button class="btn btn-gold btn-xs" data-open-couple-bridge title="Disagreeing or in different moods? Golden Blend Compromises, Turn Tokens &amp; Date-Night Matcher!">
            🤝 Couple Bridge
          </button>
        </div>
        <span class="tag tag-gold" style="font-size:0.66rem;">♥ ${state.coop.coupleBond || 82}% · 🤝 +${teamOpt.synergyBonusPct}% Skills · ${esc(devLabel)} · ${esc(seatTag)}${padCount >= 2 ? ' · 🎮🎮' : ''}</span>
        <div class="row" style="gap:4px;">
          <button class="btn btn-ghost btn-xs" data-switch-player="toggle" title="Hand off turn between P1 & P2">⇄ Turn</button>
          <button class="btn btn-ghost btn-xs" data-open-player-chat title="Chat with players &amp; invite to 2P Network Co-Op">💬 Chat</button>
        </div>
      </div>

      <div class="couch-player-slot p2 ${activeKey === 'p2' ? 'is-turn' : ''}">
        <button class="btn btn-ghost btn-xs" data-open-persona-picker="p2" title="Play as any character for P2!">🎭</button>
        <button class="couch-avatar-btn" data-switch-player="p2" title="Switch turn to Player 2">
          ${
            p2Def
              ? `<img src="${p2Def.portrait}" alt="${esc(p2.name)}" class="couch-avatar-img" />`
              : `<span class="couch-avatar-gem p2">💎</span>`
          }
          <div style="text-align:left;min-width:0;">
            <div class="couch-p-name">
              <span>P2 · ${esc(p2.name)}</span>
              ${activeKey === 'p2' ? '<span class="tag tag-crimson" style="font-size:0.62rem;padding:1px 6px;">YOUR TURN</span>' : ''}
            </div>
            <div class="dim" style="font-size:0.7rem;">⚡ ${p2Slots}/${p2Max} · ${esc(teamOpt.p2Role.icon)} ${esc(teamOpt.p2Role.short)} Lv${teamOpt.p2Role.level}${p2RankTag ? ` · ${esc(p2RankTag)}` : p2Passive ? ` · ${esc(p2Passive.short)}` : ''}</div>
          </div>
        </button>
      </div>
    </div>
  `;
}

// 2. PLAY-AS-ANY-CHARACTER PICKER MODAL (P1 OR P2!)
export function renderCharacterPickerModal(state, playerKey = 'p1') {
  const key = playerKey === 'p2' && state.coop?.enabled ? 'p2' : 'p1';
  const otherKey = key === 'p2' ? 'p1' : 'p2';
  const currentPersonaId = state.coop?.players?.[key]?.personaCharId || null;
  const otherPersonaId = state.coop?.enabled ? state.coop?.players?.[otherKey]?.personaCharId || null : null;
  const founderName = state.coop?.players?.[key]?.founderName || (key === 'p1' ? state.playerName : state.coop?.players?.p2?.name) || (key === 'p1' ? 'Alex' : 'Partner');
  const manualCount = CHARACTERS.filter((c) => !isCharAutoReact(state, c.id)).length;
  const autoCount = CHARACTERS.length - manualCount;

  return `
    <div class="modal-card" style="max-width:940px;">
      <div class="between" style="margin-bottom:12px;gap:10px;flex-wrap:wrap;">
        <div>
          <span class="tag ${key === 'p2' ? 'tag-crimson' : 'tag-gold'}">🎭 Switch Character &amp; Reaction Control · ${key === 'p2' ? '💎 Player 2' : '👑 Player 1'}</span>
          <h2 style="margin-top:6px;">Choose Who ${key === 'p2' ? 'Player 2' : 'Player 1'} Plays As — &amp; Who Auto-Reacts!</h2>
          <p class="muted" style="font-size:0.84rem;">
            Play as ANY character AND toggle individually whether each character <strong>🤖 Auto-Reacts</strong> to interactions OR switches to <strong>🎭 Manual Control</strong> so you (or your Co-Op partner!) choose their exact reaction!
          </p>
        </div>
        <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
      </div>

      <div class="mini-card between" style="margin-bottom:12px;flex-wrap:wrap;gap:8px;border-color:rgba(176,108,255,0.42);">
        <span style="font-size:0.8rem;">
          <strong>Reaction Settings:</strong> <span class="tag tag-emerald">🤖 ${autoCount} Auto-React</span> <span class="tag tag-violet">🎭 ${manualCount} Manual Control</span>
        </span>
        <div class="row" style="gap:6px;">
          <button class="btn btn-ghost btn-xs" data-set-all-autoreact="1" data-picker-key="${key}">🤖 Set All Auto</button>
          <button class="btn btn-ghost btn-xs" data-set-all-autoreact="0" data-picker-key="${key}">🎭 Set All Manual</button>
        </div>
      </div>

      ${
        state.coop?.enabled
          ? `<div class="empire-subnav" style="margin-bottom:12px;">
              <button class="btn btn-xs ${key === 'p1' ? 'btn-gold' : 'btn-ghost'}" data-open-persona-picker="p1">👑 Pick for Player 1 (${esc(state.coop.players.p1.name)})</button>
              <button class="btn btn-xs ${key === 'p2' ? 'btn-primary' : 'btn-ghost'}" data-open-persona-picker="p2">💎 Pick for Player 2 (${esc(state.coop.players.p2.name)})</button>
            </div>`
          : ''
      }

      <!-- Original Custom Founder Option -->
      <div class="mini-card between" style="margin-bottom:14px;flex-wrap:wrap;gap:10px;border-color:${!currentPersonaId ? 'var(--gold)' : 'var(--border-subtle)'};">
        <div class="row" style="gap:10px;">
          <span class="couch-avatar-gem ${key}" style="width:44px;height:44px;font-size:1.3rem;">${key === 'p2' ? '💎' : '👑'}</span>
          <div>
            <strong>${esc(founderName)} — Original Studio Founder</strong>
            <div class="dim" style="font-size:0.76rem;">Play as your own original persona (can date every single cast member!).</div>
          </div>
        </div>
        <button class="btn ${!currentPersonaId ? 'btn-gold' : 'btn-ghost'} btn-sm" data-pick-persona="${key}:founder">
          ${!currentPersonaId ? '✓ Playing Now' : 'Play as Founder'}
        </button>
      </div>

      <div class="grid-4" style="gap:10px;">
        ${CHARACTERS.map((c) => {
          const isMe = currentPersonaId === c.id;
          const isOther = otherPersonaId === c.id;
          const autoOn = isCharAutoReact(state, c.id);
          const topPerk = c.specialtyPerk
            ? `${c.specialtyPerk.icon} ${c.specialtyPerk.perkLabel}`
            : c.stats.vocals >= 86
            ? '🎤 +6% Karaoke & Musical Bonus'
            : c.stats.acting >= 85
            ? '🎬 +5 Casting Brief Bonus'
            : c.stats.stagePresence >= 88
            ? '🌟 +6% Event & MyGM Hype'
            : '💫 +10% Cast Harmony & EQ';
          return `
            <div class="mini-card stack" style="padding:9px;gap:7px;border-color:${isMe ? 'var(--gold)' : !autoOn ? 'var(--violet)' : isOther ? 'var(--crimson-soft)' : 'var(--border-subtle)'};">
              <div style="position:relative;aspect-ratio:3/3.2;border-radius:10px;overflow:hidden;">
                <img src="${c.portrait}" alt="${esc(c.name)}" style="width:100%;height:100%;object-fit:cover;object-position:top;" />
                ${isMe ? `<span class="tag tag-gold" style="position:absolute;top:6px;left:6px;font-size:0.64rem;">★ Active ${key.toUpperCase()}</span>` : ''}
                ${isOther ? `<span class="tag tag-crimson" style="position:absolute;top:6px;left:6px;font-size:0.64rem;">Playing as ${otherKey.toUpperCase()}</span>` : ''}
                ${!autoOn ? `<span class="tag tag-violet" style="position:absolute;bottom:6px;right:6px;font-size:0.62rem;">🎭 Manual</span>` : ''}
              </div>
              <div>
                <strong style="font-size:0.86rem;">${esc(c.name)}</strong>
                <div class="dim" style="font-size:0.7rem;">${c.flag || '🌍'} ${esc(c.role)}</div>
                <div style="font-size:0.68rem;color:#9cf5d2;margin-top:3px;">${esc(topPerk)}</div>
              </div>
              <div class="stack" style="gap:5px;margin-top:auto;">
                <button class="btn ${isMe ? 'btn-gold' : 'btn-primary'} btn-xs" style="width:100%;" data-pick-persona="${key}:${c.id}">
                  ${isMe ? '✓ Active Persona' : isOther ? `⇄ Swap With ${otherKey.toUpperCase()}` : `🎭 Play As ${esc(c.name.split(' ')[0])}`}
                </button>
                <button
                  class="btn ${autoOn ? 'btn-ghost' : 'btn-gold'} btn-xs"
                  style="width:100%;font-size:0.7rem;"
                  data-toggle-char-autoreact="${c.id}"
                  data-picker-key="${key}"
                  title="Toggle whether ${esc(c.name)} replies automatically or lets you control their reaction to every interaction!"
                >
                  ${autoOn ? '🤖 Auto-React: ON' : '🎭 Manual React: ON'}
                </button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

// 3. INTERACTIVE SAME-SCREEN 2-PLAYER COUCH CO-OP SCENE MODAL!
export function renderSameScreenCoopSceneModal(state, session) {
  const { scene, p1Pick, p2Pick, resolution } = session;
  const p1 = state.coop.players.p1;
  const p2 = state.coop.players.p2;
  const p1Def = getPlayerPersonaDef(state, 'p1');
  const p2Def = getPlayerPersonaDef(state, 'p2');

  return `
    <div class="modal-card" style="max-width:960px;padding:0;overflow-y:auto;overflow-x:hidden;">
      <div class="coop-split-stage" style="background-image:url('${scene.bg}');">
        <div class="coop-split-inner">
          <div class="between" style="flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <span class="tag tag-gold">${esc(scene.badge)}</span>
              <h2 style="margin-top:6px;">${esc(scene.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>

          <div class="vn-quote" style="margin-bottom:14px;font-size:0.96rem;">
            ${esc(scene.setup)}
          </div>

          ${
            !resolution
              ? `
                <div class="grid-2" style="gap:14px;">
                  <!-- LEFT: PLAYER 1 -->
                  <div class="coop-side-card p1 ${p1Pick !== null ? 'locked' : ''}">
                    <div class="between" style="margin-bottom:10px;gap:8px;">
                      <div class="row" style="gap:9px;">
                        ${
                          p1Def
                            ? `<img src="${p1Def.portrait}" alt="${esc(p1.name)}" class="couch-avatar-img lg" />`
                            : `<span class="couch-avatar-gem p1" style="width:48px;height:48px;font-size:1.3rem;">👑</span>`
                        }
                        <div>
                          <strong style="color:var(--gold-soft);">👑 P1 · ${esc(p1.name)}</strong>
                          <div class="dim" style="font-size:0.72rem;">Keys 1 / 2 / 3 · Pad 1 X / A / Y</div>
                        </div>
                      </div>
                      <span class="tag ${p1Pick !== null ? 'tag-emerald' : 'tag-gold'}">${p1Pick !== null ? '✅ Locked In!' : '⏳ Pick Move'}</span>
                    </div>
                    <p class="muted" style="font-size:0.8rem;margin-bottom:9px;">${esc(scene.p1Prompt)}</p>
                    <div class="stack" style="gap:8px;">
                      ${scene.p1Choices
                        .map(
                          (ch, i) => `
                          <button class="choice-btn ${p1Pick === i ? 'selected' : ''}" data-coop-pick="p1:${i}" style="${p1Pick === i ? 'border-color:var(--gold);background:rgba(240,184,91,0.22);' : ''}">
                            <span class="choice-style">[${i + 1} / Pad1 ${['X', 'A', 'Y'][i]}] · ${esc(ch.style)}</span>
                            <div style="font-size:0.86rem;">${esc(ch.label)}</div>
                          </button>`
                        )
                        .join('')}
                    </div>
                  </div>

                  <!-- RIGHT: PLAYER 2 -->
                  <div class="coop-side-card p2 ${p2Pick !== null ? 'locked' : ''}">
                    <div class="between" style="margin-bottom:10px;gap:8px;">
                      <div class="row" style="gap:9px;">
                        ${
                          p2Def
                            ? `<img src="${p2Def.portrait}" alt="${esc(p2.name)}" class="couch-avatar-img lg" />`
                            : `<span class="couch-avatar-gem p2" style="width:48px;height:48px;font-size:1.3rem;">💎</span>`
                        }
                        <div>
                          <strong style="color:#ffb3d9;">💎 P2 · ${esc(p2.name)}</strong>
                          <div class="dim" style="font-size:0.72rem;">Keys J / K / L (or 7/8/9) · Pad 2 X / A / Y</div>
                        </div>
                      </div>
                      <span class="tag ${p2Pick !== null ? 'tag-emerald' : 'tag-crimson'}">${p2Pick !== null ? '✅ Locked In!' : '⏳ Pick Move'}</span>
                    </div>
                    <p class="muted" style="font-size:0.8rem;margin-bottom:9px;">${esc(scene.p2Prompt)}</p>
                    <div class="stack" style="gap:8px;">
                      ${scene.p2Choices
                        .map(
                          (ch, i) => `
                          <button class="choice-btn ${p2Pick === i ? 'selected' : ''}" data-coop-pick="p2:${i}" style="${p2Pick === i ? 'border-color:#ff7eb6;background:rgba(224,66,101,0.28);' : ''}">
                            <span class="choice-style">[${['J', 'K', 'L'][i]} / Pad2 ${['X', 'A', 'Y'][i]}] · ${esc(ch.style)}</span>
                            <div style="font-size:0.86rem;">${esc(ch.label)}</div>
                          </button>`
                        )
                        .join('')}
                    </div>
                  </div>
                </div>
              `
              : `
                <div class="panel panel-gold stack" style="gap:12px;">
                  <div class="between" style="flex-wrap:wrap;gap:10px;">
                    <div class="row" style="gap:10px;">
                      ${p1Def ? `<img src="${p1Def.portrait}" alt="${esc(p1.name)}" class="couch-avatar-img lg" />` : `<span class="couch-avatar-gem p1" style="width:48px;height:48px;">👑</span>`}
                      <span style="font-size:1.4rem;color:var(--gold-soft);">♥</span>
                      ${p2Def ? `<img src="${p2Def.portrait}" alt="${esc(p2.name)}" class="couch-avatar-img lg" />` : `<span class="couch-avatar-gem p2" style="width:48px;height:48px;">💎</span>`}
                      <div>
                        <span class="tag tag-gold">CO-OP SYNERGY COMBO!</span>
                        <h3 style="margin-top:4px;font-size:1.4rem;color:var(--gold-soft);">${esc(resolution.comboTitle)}</h3>
                      </div>
                    </div>
                  </div>

                  <p style="font-size:0.98rem;line-height:1.6;">${esc(resolution.narrative)}</p>

                  <div class="row" style="gap:7px;flex-wrap:wrap;">
                    <span class="tag tag-emerald">+$${resolution.cash} Studio Cash</span>
                    <span class="tag tag-gold">+${resolution.rep} Rep</span>
                    <span class="tag tag-crimson">♥ Couple Synergy ${state.coop.coupleBond}% (+${resolution.coupleBond})</span>
                    <span class="tag tag-emerald">✨ Velvet Grace +${resolution.grace}</span>
                    <span class="tag tag-violet">+${resolution.morale} Cast Morale</span>
                  </div>

                  <div class="insight-box">${esc(resolution.insight)}</div>

                  <div class="row" style="justify-content:flex-end;gap:8px;">
                    <button class="btn btn-gold" data-start-coop-scene>🎲 Play Another 2P Scene!</button>
                    <button class="btn btn-primary" data-close-modal>Back to Studio ✦</button>
                  </div>
                </div>
              `
          }
        </div>
      </div>
    </div>
  `;
}
