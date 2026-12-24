// Velvet & Spotlight — AAA Multi-Kill Announcer, Personality-Driven AI Ally & Live Opponent Reaction System
// - Every AI Ally speaks in their OWN personality, accent, fetishes/dynamics & real-time mood/emotion!
// - AI Ally voice ALWAYS autoplays (never silently throttled/dropped!) with 10-emotion neural vocal prosody!
// - Opponents also react live to your plays (shocked, rattled, salty, panicking, gloating) on the opposite HUD rail!
// - Strictly pointer-events: none so fast gameplay is NEVER blocked on PC, Phone, or Xbox!

import { audio } from './audio.js';
import { gamepad } from './gamepad.js';
import { getActiveArenaMatch } from './arenaSeatInput.js';
import { VOICE_PAN, VOICE_PAN_RANGE, VOICE_PRIORITY, voice } from './voice.js';
import {
  getActiveAiCompanion,
  getActivePartyContext,
  getAllAiCompanions,
  isFlirtAllowedForCharacter,
  onAiCompanionChange,
  onRomancePrefChange
} from './partyManager.js';
import { generateCharacterAllyReaction, generateCoachTip, generateOpponentReaction, generateTacticalCallout } from './characterReactionVoice.js';
import { getGameBannerStyle } from './gameVoiceProfiles.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { evaluateMatchupStance, getActiveMatchMmrBanner } from './teamArenaMmr.js';
import { zimmerOrchestra } from './zimmerOrchestra.js';

function getLiveMatchupCtx(matchup = null) {
  return evaluateMatchupStance(matchup || getActiveMatchMmrBanner());
}

function resolveOpponentMmrStance(matchup = null) {
  return getLiveMatchupCtx(matchup).stance;
}

const URGENT_TACTICAL_CALLOUTS = new Set([
  'sc2_base_attack',
  'sc2_supply_blocked',
  'card_lethal',
  'card_low_hp',
  'fps_bomb_planted_us',
  'fps_bomb_planted_them',
  'fps_defuse_win',
  'fps_start_ct',
  'fps_start_t',
  'fps_match_point',
  'match_point',
  'moba_turret_attack',
  'moba_low_hp',
  'spire_need_block',
  'spire_boss_alert',
  'tetris_danger_high',
  'wordle_low_tries',
  'kart_final_lap',
  'match_low_time',
  'skate_overtime',
  'fifa_final_minute',
  'f1_final_lap',
  'soulcalibur_ringout',
  'wow_boss_enrage',
  'petty_awakening',
  'crush_flip_chain',
  'chess_check',
  'td_leak_alert',
  'clash_overtime',
  'brick_multiball'
]);

function getTacticalPriority(callout = '') {
  if (callout === 'sc2_base_attack') return 93;
  if (callout === 'sc2_supply_blocked' || callout === 'card_lethal') return 90;
  if (URGENT_TACTICAL_CALLOUTS.has(callout)) return VOICE_PRIORITY.URGENT;
  return VOICE_PRIORITY.HIGH;
}

function getAllyEventPriority(category = 'good_move') {
  if (category === 'victory' || category === 'defeat') return VOICE_PRIORITY.OUTCOME;
  if (category.startsWith('card_suggest') || category.startsWith('heropower_suggest')) return VOICE_PRIORITY.COMMAND_REPLY;
  if (category === 'desperate') return VOICE_PRIORITY.URGENT - 4;
  if (category === 'comeback' || category === 'multi_kill' || category === 'headshot') return VOICE_PRIORITY.HIGH;
  if (category === 'match_start' || category === 'lobby_enter' || category === 'searching_match') return VOICE_PRIORITY.HIGH - 4;
  if (category === 'big_damage') return VOICE_PRIORITY.MEDIUM + 6;
  if (category === 'hero_pick') return VOICE_PRIORITY.MEDIUM + 3;
  if (category === 'hurt') return VOICE_PRIORITY.MEDIUM + 1;
  if (category === 'big_play') return VOICE_PRIORITY.MEDIUM - 3;
  if (category === 'ramp') return VOICE_PRIORITY.MEDIUM - 5;
  if (category === 'block') return VOICE_PRIORITY.MEDIUM - 7;
  if (category === 'kill') return VOICE_PRIORITY.LOW + 4;
  return VOICE_PRIORITY.LOW;
}

function getOpponentEventPriority(event = 'took_big_dmg') {
  if (event === 'player_won' || event === 'player_lost') return VOICE_PRIORITY.OUTCOME - 4;
  if (event === 'match_start') return VOICE_PRIORITY.HIGH - 8;
  if (event === 'multi_kill') return VOICE_PRIORITY.MEDIUM + 7;
  if (event === 'took_big_dmg') return VOICE_PRIORITY.MEDIUM - 1;
  if (event === 'hurt_player') return VOICE_PRIORITY.MEDIUM - 5;
  if (event === 'big_play' || event === 'ramp' || event === 'blocked') return VOICE_PRIORITY.LOW + 12;
  return VOICE_PRIORITY.LOW + 6;
}

function resolveAllySfxCue({ priority = VOICE_PRIORITY.MEDIUM, queueTag = '', emotion = '' } = {}) {
  const tag = String(queueTag || '').toLowerCase();
  if (tag.startsWith('coach:')) return 'ally_coach';
  if (tag.startsWith('tac:')) return priority >= VOICE_PRIORITY.URGENT ? 'ally_urgent' : 'ally_command';
  if (priority === VOICE_PRIORITY.COMMAND_REPLY) return 'ally_command';
  if (priority >= VOICE_PRIORITY.OUTCOME) return emotion === 'sad_melancholic' ? 'ally_defeat' : 'ally_victory';
  if (priority >= VOICE_PRIORITY.URGENT - 4) return 'ally_urgent';
  return 'ally_flirt';
}

function resolveOpponentSfxCue({ event = '', emotion = '', mmrStance = 'even' } = {}) {
  if (event === 'match_start') {
    return mmrStance === 'intimidated' ? 'enemy_panic' : 'enemy_taunt';
  }
  if (
    event === 'multi_kill' ||
    event === 'took_big_dmg' ||
    event === 'player_won' ||
    event === 'big_play' ||
    event === 'ramp' ||
    event === 'blocked' ||
    emotion === 'surprised_gasp'
  ) {
    return 'enemy_panic';
  }
  return 'enemy_taunt';
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanTextForSpeech(raw = '') {
  return String(raw || '')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/\*/g, '')
    .replace(/[—–…]/g, ', ')
    .replace(/\.{2,}/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveCharacterObj({ charId = null, name = '' } = {}) {
  const allRoster = getAllAiCompanions();
  if (charId) {
    const exact = allRoster.find((c) => c.id === charId);
    if (exact) return exact;
  }
  if (name) {
    const lower = String(name).trim().toLowerCase();
    const byName =
      allRoster.find((c) => String(c.name || '').toLowerCase() === lower) ||
      allRoster.find((c) => {
        const first = String(c.name || '').toLowerCase().split(/\s+/)[0];
        return first && first.length >= 3 && lower.includes(first);
      });
    if (byName) return byName;
  }
  return getActiveAiCompanion();
}

function resolveAllyProfile({ allyName = 'Partner', allyIcon = '💖', allyCharId = null } = {}) {
  const match = resolveCharacterObj({ charId: allyCharId, name: allyName });
  const resolvedName = String(allyName || match?.name || 'Partner').trim();
  const shortName = resolvedName.split(/\s+/)[0] || resolvedName;
  return {
    charObj: match,
    charId: match?.voiceCharId || match?.id || allyCharId || 'graxdre',
    companionId: match?.id || allyCharId || 'graxdre',
    name: resolvedName,
    shortName,
    portrait: match?.portrait || '',
    icon: allyIcon || match?.flag || '💖',
    accent: match?.accent || '#f472b6',
    flag: match?.flag || '',
    isEvilTwin: Boolean(match?.isEvilTwin)
  };
}

let bannerTimer = null;
let flirtTimer = null;
let opponentTimer = null;
let delayedAllySpeakTimer = null;
let lastAnnouncerSpeechTs = 0;
let lastSpokenAllySig = '';
let lastSpokenAllyTs = 0;
let allySpeechBusyUntil = 0;
let activeDedicatedHypeCount = 0;
let activeUniversalSession = null;
let lastActiveGameId = '';

function ensureOverlayRoot() {
  if (typeof document === 'undefined' || !document.body) return null;
  let root = document.getElementById('velvet-hype-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'velvet-hype-root';
    root.className = 'velvet-hype-root';
    root.setAttribute('aria-live', 'polite');
    root.innerHTML = `
      <div id="velvet-kill-banner-slot" class="velvet-kill-banner-slot"></div>
      <div id="velvet-opponent-react-slot" class="velvet-opponent-react-slot"></div>
      <div id="velvet-ally-flirt-slot" class="velvet-ally-flirt-slot"></div>
    `;
    document.body.appendChild(root);
  } else if (!root.querySelector('#velvet-opponent-react-slot')) {
    const opp = document.createElement('div');
    opp.id = 'velvet-opponent-react-slot';
    opp.className = 'velvet-opponent-react-slot';
    root.insertBefore(opp, root.querySelector('#velvet-ally-flirt-slot') || null);
  }
  return root;
}

function speakAnnouncerCallout(phrase) {
  if (!phrase || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (audio?.muted) return;
  // Never stomp on or interrupt an AI Ally / character voice currently playing or queued!
  if (Date.now() < allySpeechBusyUntil || voice?.speakingCharId || (voice?.getQueueLength?.() || 0) > 0) return;
  const now = Date.now();
  if (now - lastAnnouncerSpeechTs < 1400) return;
  lastAnnouncerSpeechTs = now;
  try {
    const synth = window.speechSynthesis;
    if (!synth || synth.speaking) return;
    const u = new SpeechSynthesisUtterance(phrase);
    u.lang = 'en-US';
    u.rate = 1.50;
    u.pitch = 0.88;
    u.volume = 0.7;
    synth.speak(u);
  } catch {}
}

/**
 * ALWAYS autoplays what the AI Ally is saying in her own consistent dialect voice!
 * Queues cleanly (`queueIfBusy: true`) unless `interrupt: true` (manual replay button),
 * so EVERY line plays out completely and automatically speeds up to catch up when busy!
 */
function speakAllyLine(
  prof,
  text,
  {
    emotionOverride = null,
    delayMs = 0,
    interrupt = false,
    queueTag = '',
    priority = VOICE_PRIORITY.MEDIUM,
    pan = VOICE_PAN_RANGE.ALLY,
    sfxCue = '',
    allowAutoVary = true
  } = {}
) {
  if (!text || audio?.muted) return false;
  const spoken = cleanTextForSpeech(text);
  if (!spoken) return false;

  const now = Date.now();
  const sig = `${prof.charId}|${spoken}`;
  if (sig === lastSpokenAllySig && now - lastSpokenAllyTs < 900) return true;
  lastSpokenAllySig = sig;
  lastSpokenAllyTs = now;

  const estDurationMs = Math.max(700, Math.min(2200, spoken.length * 22));
  allySpeechBusyUntil = Math.max(allySpeechBusyUntil, now + delayMs) + estDurationMs;
  const resolvedCue = sfxCue || resolveAllySfxCue({ priority, queueTag, emotion: emotionOverride || '' });

  const runSpeak = () => {
    if (audio?.muted) return;
    try {
      if (voice && typeof voice.speak === 'function') {
        // Play immediately in parallel panned LEFT with warm Ally SFX & acoustic texture!
        voice
          .speak(prof.charId || 'graxdre', `"${spoken}"`, {
            force: true,
            quotesOnly: true,
            fast: true,
            queueIfBusy: true,
            allowAutoVary,
            queueTag: queueTag || '',
            priority,
            pan,
            sfxCue: resolvedCue,
            emotionOverride: emotionOverride || null
          })
          .catch(() => {});
        return;
      }
    } catch {}
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(spoken);
        u.lang = 'en-US';
        u.rate = 1.58;
        u.pitch = 1.06;
        u.volume = 0.8;
        window.speechSynthesis.speak(u);
      }
    } catch {}
  };

  if (delayMs > 0) {
    setTimeout(() => {
      runSpeak();
    }, delayMs);
  } else {
    runSpeak();
  }
  return true;
}

/**
 * ALWAYS speaks an opponent character's reaction in THEIR OWN authentic character voice!
 * Uses VoiceEngine's zero-gap 1-slot parallel-prefetched queue (`queueIfBusy: true`) so if the AI Ally
 * is mid-sentence, the opponent's audio pre-fetches immediately and fires right after with zero pause!
 */
function speakOpponentLine(
  enemyCharId,
  text,
  emotionOverride = 'angry_fierce',
  { priority = VOICE_PRIORITY.MEDIUM - 5, queueTag = '', pan = VOICE_PAN_RANGE.ENEMY, sfxCue = '', event = '', mmrStance = 'even' } = {}
) {
  if (!text || audio?.muted) return false;
  const spoken = cleanTextForSpeech(text);
  if (!spoken) return false;
  try {
    if (voice && typeof voice.speak === 'function') {
      const targetVoiceId = enemyCharId || 'elena';
      const resolvedCue = sfxCue || resolveOpponentSfxCue({ event, emotion: emotionOverride || '', mmrStance });
      voice
        .speak(targetVoiceId, `"${spoken}"`, {
          force: true,
          quotesOnly: true,
          fast: true,
          queueIfBusy: true,
          allowAutoVary: true,
          queueTag: queueTag || '',
          priority,
          pan,
          sfxCue: resolvedCue,
          emotionOverride
        })
        .catch(() => {});
      return true;
    }
  } catch {}
  return false;
}

function playKillStinger(tier = 1) {
  try {
    if (tier >= 4) {
      audio.playArcadeFoley?.('ko_boom');
      audio.playFanfare?.();
    } else if (tier === 3) {
      audio.playArcadeFoley?.('ko_boom');
      audio.playSuccess?.();
    } else if (tier === 2) {
      audio.playArcadeFoley?.('ko_boom');
      audio.playSpark?.();
    } else {
      audio.playSpark?.();
    }
  } catch {}
}

export function showKillBanner({
  title = '⚡ DOUBLE KILL!!',
  subtitle = '',
  tone = 'gold',
  tier = 2,
  voiceText = '',
  durationMs = 2400
} = {}) {
  const root = ensureOverlayRoot();
  if (!root) return;
  const slot = root.querySelector('#velvet-kill-banner-slot');
  if (!slot) return;

  if (bannerTimer) {
    clearTimeout(bannerTimer);
    bannerTimer = null;
  }

  slot.innerHTML = `
    <div class="velvet-kill-banner tone-${esc(tone)} tier-${Math.min(5, Math.max(1, Number(tier) || 1))}">
      <div class="vkb-glow"></div>
      <div class="vkb-title">${esc(title)}</div>
      ${subtitle ? `<div class="vkb-sub">${esc(subtitle)}</div>` : ''}
    </div>
  `;

  playKillStinger(tier);
  if (voiceText) speakAnnouncerCallout(voiceText);

  bannerTimer = setTimeout(() => {
    bannerTimer = null;
    const el = slot.querySelector('.velvet-kill-banner');
    if (el) {
      el.classList.add('is-leaving');
      setTimeout(() => {
        if (slot.contains(el)) el.remove();
      }, 280);
    }
  }, durationMs);
}

export function showAllyFlirtToast({
  allyName = 'Partner',
  allyIcon = '💖',
  allyCharId = null,
  text = '',
  badge = 'AI ALLY',
  emotion = null,
  speak = true,
  queueTag = '',
  priority = VOICE_PRIORITY.MEDIUM,
  allowAutoVary = true,
  durationMs = 4500
} = {}) {
  if (!text) return;
  const root = ensureOverlayRoot();
  if (!root) return;
  const slot = root.querySelector('#velvet-ally-flirt-slot');
  if (!slot) return;

  const prof = resolveAllyProfile({ allyName, allyIcon, allyCharId });
  const willSpeak = speak !== false && !audio?.muted;
  if (willSpeak) {
    speakAllyLine(prof, text, { emotionOverride: emotion, queueTag, priority, allowAutoVary });
  }

  if (flirtTimer) {
    clearTimeout(flirtTimer);
    flirtTimer = null;
  }

  const evilFilter = prof.isEvilTwin ? 'filter:contrast(1.16) saturate(1.35) hue-rotate(-14deg);' : '';
  const avatarHtml = prof.portrait
    ? `<img class="vaft-ava" src="${esc(prof.portrait)}" alt="${esc(prof.shortName)}" style="${evilFilter}" onerror="this.style.display='none'" />`
    : `<div class="vaft-ava vaft-ava-icon">${esc(prof.icon)}</div>`;

  slot.innerHTML = `
    <div class="velvet-ally-flirt-toast ${willSpeak ? 'is-talking' : ''}" style="--ally-accent:${esc(prof.accent)};">
      ${avatarHtml}
      <div class="vaft-body">
        <div class="vaft-head">
          <span class="vaft-name">${esc(prof.flag || prof.icon)} ${esc(prof.name)}</span>
          <span class="vaft-badge">${willSpeak ? '🔊 ' : ''}${esc(badge)}</span>
        </div>
        <div class="vaft-text">“${esc(text)}”</div>
      </div>
    </div>
  `;

  flirtTimer = setTimeout(() => {
    flirtTimer = null;
    const el = slot.querySelector('.velvet-ally-flirt-toast');
    if (el) {
      el.classList.add('is-leaving');
      setTimeout(() => {
        if (slot.contains(el)) el.remove();
      }, 280);
    }
  }, durationMs);
}

export function showOpponentReactionToast({
  enemyName = 'Elena Vance',
  enemyIcon = '⚔️',
  enemyCharId = null,
  enemyObj = null,
  text = '',
  badge = 'RIVAL REACTS ⚔️',
  emotion = 'angry_fierce',
  speak = true,
  speakIfFree = true,
  priority = VOICE_PRIORITY.MEDIUM - 5,
  queueTag = '',
  sfxCue = '',
  event = '',
  mmrStance = 'even',
  durationMs = 3800
} = {}) {
  if (!text) return;
  const root = ensureOverlayRoot();
  if (!root) return;
  const slot = root.querySelector('#velvet-opponent-react-slot');
  if (!slot) return;

  const allRoster = getAllAiCompanions();
  const baseChar =
    enemyObj ||
    (enemyCharId
      ? allRoster.find((c) => c.id === enemyCharId || c.voiceCharId === enemyCharId || c.id === String(enemyCharId).replace(/^evil_/, ''))
      : null) ||
    resolveCharacterObj({ name: enemyName });
  const portrait = baseChar?.portrait || '';
  const displayName = baseChar?.name || enemyName || 'Rival';
  const flag = baseChar?.flag || enemyIcon || '⚔️';
  const voiceId = baseChar?.voiceCharId || baseChar?.baseId || baseChar?.id || enemyCharId || 'elena';
  const shouldSpeak = speak !== false && speakIfFree !== false && !audio?.muted;
  const spoke = shouldSpeak ? speakOpponentLine(voiceId, text, emotion, { priority, queueTag, sfxCue, event, mmrStance }) : false;

  if (opponentTimer) {
    clearTimeout(opponentTimer);
    opponentTimer = null;
  }

  const evilFilter = baseChar?.isEvilTwin ? 'filter:contrast(1.16) saturate(1.35) hue-rotate(-14deg);' : 'filter:none;';
  const avatarHtml = portrait
    ? `<img class="vort-ava" src="${esc(portrait)}" alt="${esc(displayName)}" style="${evilFilter}" onerror="this.style.display='none'" />`
    : `<div class="vort-ava vort-ava-ico">${esc(flag)}</div>`;

  slot.innerHTML = `
    <div class="velvet-opponent-toast ${spoke ? 'is-talking' : ''}">
      ${avatarHtml}
      <div class="vort-body">
        <div class="vort-head">
          <span class="vort-name">${esc(flag)} ${esc(displayName)}</span>
          <span class="vort-badge">${spoke ? '🔊 ' : ''}${esc(badge)}</span>
        </div>
        <div class="vort-text">“${esc(text)}”</div>
      </div>
    </div>
  `;

  opponentTimer = setTimeout(() => {
    opponentTimer = null;
    const el = slot.querySelector('.velvet-opponent-toast');
    if (el) {
      el.classList.add('is-leaving');
      setTimeout(() => {
        if (slot.contains(el)) el.remove();
      }, 280);
    }
  }, durationMs);
}

export function clearAllyHypeUi() {
  if (bannerTimer) { clearTimeout(bannerTimer); bannerTimer = null; }
  if (flirtTimer) { clearTimeout(flirtTimer); flirtTimer = null; }
  if (opponentTimer) { clearTimeout(opponentTimer); opponentTimer = null; }
  if (delayedAllySpeakTimer) { clearTimeout(delayedAllySpeakTimer); delayedAllySpeakTimer = null; }
  if (typeof document === 'undefined') return;
  const bSlot = document.getElementById('velvet-kill-banner-slot');
  const fSlot = document.getElementById('velvet-ally-flirt-slot');
  const oSlot = document.getElementById('velvet-opponent-react-slot');
  if (bSlot) bSlot.innerHTML = '';
  if (fSlot) fSlot.innerHTML = '';
  if (oSlot) oSlot.innerHTML = '';
}

let lastLifecycleFlirtTs = 0;
let lastRenderedBannerLine = { mode: '', compId: '', allowFlirt: true, text: '', emotion: null };
let lastSpokenOutcome = { mode: '', compId: '', allowFlirt: true, text: '', emotion: null, badge: '', ts: 0 };
let prewarmedVictory = null; // { compId, gKey, allowFlirt, voiceCharId, text, emotion, badge, ts }

onRomancePrefChange(() => {
  prewarmedVictory = null;
  lastRenderedBannerLine = { mode: '', compId: '', allowFlirt: true, text: '', emotion: null };
  lastSpokenOutcome.ts = 0;
});

export function prewarmVictoryVoice(charObj = null, gameId = '') {
  try {
    const pCtx = getActivePartyContext();
    if (!pCtx?.isAiAllyMode) return false;
    const comp = charObj || pCtx.aiCompanion || getActiveAiCompanion();
    if (!comp || !voice?.prefetch) return false;
    const gKey = /dust2|cs_|counter/i.test(String(gameId || '')) ? 'cs' : 'default';
    const allowFlirt = isFlirtAllowedForCharacter(comp);
    if (
      prewarmedVictory &&
      prewarmedVictory.compId === comp.id &&
      prewarmedVictory.gKey === gKey &&
      prewarmedVictory.allowFlirt === allowFlirt &&
      Date.now() - prewarmedVictory.ts < 300000
    ) {
      return true;
    }
    const react = generateCharacterAllyReaction(comp, {
      event: 'victory',
      mood: 'dominating',
      matchupCtx: getLiveMatchupCtx(),
      gameId,
      allowFlirt
    });
    const spoken = cleanTextForSpeech(react.text);
    if (!spoken) return false;
    const voiceCharId = comp.voiceCharId || comp.id || 'graxdre';
    voice.prefetch(voiceCharId, `"${spoken}"`, {
      quotesOnly: true,
      fast: true,
      emotionOverride: react.emotion || null
    });
    prewarmedVictory = {
      compId: comp.id,
      gKey,
      allowFlirt,
      voiceCharId,
      text: react.text,
      emotion: react.emotion,
      badge: react.badge,
      ts: Date.now()
    };
    return true;
  } catch {
    return false;
  }
}

function consumePrewarmedVictory(comp, gameId = '') {
  const gKey = /dust2|cs_|counter/i.test(String(gameId || '')) ? 'cs' : 'default';
  const allowFlirt = isFlirtAllowedForCharacter(comp);
  if (
    prewarmedVictory &&
    comp &&
    prewarmedVictory.compId === comp.id &&
    (prewarmedVictory.gKey || 'default') === gKey &&
    prewarmedVictory.allowFlirt === allowFlirt
  ) {
    const hit = prewarmedVictory;
    prewarmedVictory = null;
    return hit;
  }
  return null;
}

export function hasRecentlyVoicedOutcome(mode = 'victory', maxAgeMs = 12000) {
  return Boolean(
    lastSpokenOutcome.text &&
      (!mode || lastSpokenOutcome.mode === mode) &&
      Date.now() - lastSpokenOutcome.ts < maxAgeMs
  );
}

export function speakAiFlirtTextNow(text, allyCharId = null, emotionOverride = null) {
  if (!text) return;
  const comp = resolveCharacterObj({ charId: allyCharId });
  const profile = resolveAllyProfile({
    allyName: comp?.name || 'Partner',
    allyIcon: comp?.flag || '💋',
    allyCharId: comp?.id || allyCharId
  });
  speakAllyLine(profile, text, { emotionOverride, interrupt: true, priority: VOICE_PRIORITY.USER_DIRECT });
}

export function announceAiLobbyFlirt({ gameTitle = '', force = false } = {}) {
  const pCtx = getActivePartyContext();
  if (!pCtx.isAiAllyMode) return null;
  const now = Date.now();
  if (!force && now - lastLifecycleFlirtTs < 1800) return null;
  lastLifecycleFlirtTs = now;
  const comp = pCtx.aiCompanion || getActiveAiCompanion();
  const reuse =
    lastRenderedBannerLine.mode === 'select' && lastRenderedBannerLine.compId === comp.id
      ? lastRenderedBannerLine
      : null;
  const react = reuse || generateCharacterAllyReaction(comp, { event: 'lobby_enter', matchupCtx: getLiveMatchupCtx() });
  showAllyFlirtToast({
    allyName: comp.name,
    allyIcon: comp.flag || '💋',
    allyCharId: comp.id,
    text: react.text,
    badge: gameTitle ? `${gameTitle.toUpperCase()} SELECT` : react.badge || 'CHARACTER SELECT',
    emotion: react.emotion,
    speak: true,
    priority: getAllyEventPriority('lobby_enter'),
    queueTag: 'ally:lobby_enter',
    durationMs: 4600
  });
  setTimeout(() => prewarmVictoryVoice(comp), 800);
  return react.text;
}

export function announceAiHeroPickFlirt({ heroName = '' } = {}) {
  const pCtx = getActivePartyContext();
  if (!pCtx.isAiAllyMode || !heroName) return null;
  const now = Date.now();
  if (now - lastLifecycleFlirtTs < 2400) return null;
  lastLifecycleFlirtTs = now;
  const comp = pCtx.aiCompanion || getActiveAiCompanion();
  const react = generateCharacterAllyReaction(comp, { event: 'hero_pick', heroName, matchupCtx: getLiveMatchupCtx() });
  showAllyFlirtToast({
    allyName: comp.name,
    allyIcon: comp.flag || '💋',
    allyCharId: comp.id,
    text: react.text,
    badge: react.badge || 'LOVE THAT PICK!',
    emotion: react.emotion,
    speak: true,
    priority: getAllyEventPriority('hero_pick'),
    queueTag: 'ally:hero_pick',
    durationMs: 4000
  });
  return react.text;
}

export function announceAiMatchStartFlirt({ gameTitle = '', gameId = '', force = false } = {}) {
  const pCtx = getActivePartyContext();
  const twoPads = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 || getActiveArenaMatch?.()?.mode === 'xbox_2pad';
  if (twoPads || pCtx.hasHumanPartner || !pCtx.isAiAllyMode) return null;
  lastSpokenOutcome.ts = 0;
  const now = Date.now();
  if (!force && now - lastLifecycleFlirtTs < 1500) return null;
  lastLifecycleFlirtTs = now;
  const comp = pCtx.aiCompanion || getActiveAiCompanion();
  const gCtx = gameId || gameTitle;
  const react = generateCharacterAllyReaction(comp, { event: 'match_start', matchupCtx: getLiveMatchupCtx(), gameId: gCtx });
  showAllyFlirtToast({
    allyName: comp.name,
    allyIcon: comp.flag || '🔥',
    allyCharId: comp.id,
    text: react.text,
    badge: react.badge || (gameTitle ? `GAME ON · ${gameTitle.slice(0, 16).toUpperCase()}` : 'GAME ON!'),
    emotion: react.emotion,
    speak: true,
    priority: getAllyEventPriority('match_start'),
    queueTag: 'ally:match_start',
    durationMs: 4400
  });
  setTimeout(() => prewarmVictoryVoice(comp, gCtx), 800);
  return react.text;
}

export function announceAiSearchingFlirt({ gameTitle = '', force = false } = {}) {
  const pCtx = getActivePartyContext();
  const twoPads = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 || getActiveArenaMatch?.()?.mode === 'xbox_2pad';
  if (twoPads || pCtx.hasHumanPartner || !pCtx.isAiAllyMode) return null;
  lastSpokenOutcome.ts = 0;
  const now = Date.now();
  if (!force && now - lastLifecycleFlirtTs < 1500) return null;
  lastLifecycleFlirtTs = now;
  const comp = pCtx.aiCompanion || getActiveAiCompanion();
  const reuse =
    lastRenderedBannerLine.mode === 'searching' && lastRenderedBannerLine.compId === comp.id
      ? lastRenderedBannerLine
      : null;
  const react = reuse || generateCharacterAllyReaction(comp, { event: 'searching_match', matchupCtx: getLiveMatchupCtx() });
  showAllyFlirtToast({
    allyName: comp.name,
    allyIcon: comp.flag || '💋',
    allyCharId: comp.id,
    text: react.text,
    badge: react.badge || 'SEARCHING NEXT MATCH',
    emotion: react.emotion,
    speak: true,
    priority: getAllyEventPriority('searching_match'),
    queueTag: 'ally:searching_match',
    durationMs: 4500
  });
  return react.text;
}

export function announceAiVictorySuperFlirt({ gameTitle = '', gameId = '', customText = '', force = false } = {}) {
  const pCtx = getActivePartyContext();
  // On 2 Controllers (Freder Seric & GraxDRE), NEVER show or voice another girl's AI flirt toast on the winning screen!
  const twoPads = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 || getActiveArenaMatch?.()?.mode === 'xbox_2pad';
  if (twoPads || pCtx.hasHumanPartner || !pCtx.isAiAllyMode) return null;
  const comp = pCtx.aiCompanion || getActiveAiCompanion();
  const allowFlirt = isFlirtAllowedForCharacter(comp);
  if (
    !force &&
    !customText &&
    hasRecentlyVoicedOutcome('victory', 10000) &&
    lastSpokenOutcome.compId === comp.id &&
    lastSpokenOutcome.allowFlirt === allowFlirt
  ) {
    return lastSpokenOutcome.text;
  }
  lastLifecycleFlirtTs = Date.now();
  const gCtx = gameId || gameTitle || lastActiveGameId;
  const prewarm = !customText ? consumePrewarmedVictory(comp, gCtx) : null;
  const reuse =
    !customText &&
    !prewarm &&
    lastRenderedBannerLine.mode === 'victory' &&
    lastRenderedBannerLine.compId === comp.id &&
    lastRenderedBannerLine.allowFlirt === allowFlirt
      ? lastRenderedBannerLine
      : null;
  const defaultBadge = allowFlirt ? '🏆 VICTORY SUPER-FLIRT' : '🏆🤝 BEST DUO WIN!';
  const react =
    customText && allowFlirt
      ? { text: customText, emotion: 'whisper_passionate', badge: defaultBadge }
      : prewarm || reuse || generateCharacterAllyReaction(comp, { event: 'victory', mood: 'dominating', matchupCtx: getLiveMatchupCtx(), gameId: gCtx, allowFlirt });
  lastSpokenOutcome = {
    mode: 'victory',
    compId: comp.id,
    allowFlirt,
    text: react.text,
    emotion: react.emotion,
    badge: react.badge || defaultBadge,
    ts: Date.now()
  };
  lastRenderedBannerLine = { mode: 'victory', compId: comp.id, allowFlirt, text: react.text, emotion: react.emotion };
  showAllyFlirtToast({
    allyName: comp.name,
    allyIcon: comp.flag || (allowFlirt ? '💋' : '🤝'),
    allyCharId: comp.id,
    text: react.text,
    badge: react.badge || defaultBadge,
    emotion: react.emotion,
    speak: true,
    priority: VOICE_PRIORITY.OUTCOME,
    allowAutoVary: false,
    durationMs: 5800
  });
  return react.text;
}

export function announceAiDefeatReaction({ gameTitle = '', gameId = '', force = false } = {}) {
  const pCtx = getActivePartyContext();
  const twoPads = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 || getActiveArenaMatch?.()?.mode === 'xbox_2pad';
  if (twoPads || pCtx.hasHumanPartner || !pCtx.isAiAllyMode) return null;
  const comp = pCtx.aiCompanion || getActiveAiCompanion();
  if (!force && hasRecentlyVoicedOutcome('defeat', 10000) && lastSpokenOutcome.compId === comp.id) {
    return lastSpokenOutcome.text;
  }
  lastLifecycleFlirtTs = Date.now();
  const reuse =
    lastRenderedBannerLine.mode === 'defeat' && lastRenderedBannerLine.compId === comp.id
      ? lastRenderedBannerLine
      : null;
  const gCtx = gameId || gameTitle || lastActiveGameId;
  const react = reuse || generateCharacterAllyReaction(comp, { event: 'defeat', mood: 'losing', matchupCtx: getLiveMatchupCtx(), gameId: gCtx });
  lastSpokenOutcome = {
    mode: 'defeat',
    compId: comp.id,
    text: react.text,
    emotion: react.emotion,
    badge: react.badge || 'REMATCH?!',
    ts: Date.now()
  };
  lastRenderedBannerLine = { mode: 'defeat', compId: comp.id, text: react.text, emotion: react.emotion };
  showAllyFlirtToast({
    allyName: comp.name,
    allyIcon: comp.flag || '💔',
    allyCharId: comp.id,
    text: react.text,
    badge: react.badge || 'REMATCH?!',
    emotion: react.emotion,
    speak: true,
    priority: VOICE_PRIORITY.OUTCOME,
    allowAutoVary: false,
    durationMs: 5200
  });
  return react.text;
}

let lastStandaloneOppTs = 0;
const tacticalCooldownByKey = new Map();
const coachCooldownByKey = new Map();

/**
 * Real-time AI Ally Coaching — points out actual gameplay mistakes across EVERY game
 * in your active AI Ally's own consistent character voice & personality, with smart cooldowns!
 */
const SUGGESTIVE_TACTICAL_CALLOUTS = new Set([
  'sc2_supply_blocked',
  'sc2_need_minerals',
  'sc2_need_gas',
  'sc2_need_creep',
  'sc2_inject_ready',
  'fps_low_ammo',
  'bomber_energy_high',
  'mvc_hyper_ready',
  'moba_ult_ready',
  'spire_need_block',
  'card_lethal',
  'wordle_low_tries'
]);

/**
 * Suppresses unsolicited coaching tips and "what to do better" gameplay suggestions
 * whenever playing local 2-controller co-op (Freder Seric & GraxDRE).
 */
export function isTwoControllerCoachingSuppressed() {
  try {
    if ((gamepad?.getCount ? gamepad.getCount() : 0) >= 2) return true;
    return getActiveArenaMatch?.()?.mode === 'xbox_2pad';
  } catch {
    return false;
  }
}

export function announceCoachTip(
  mistake = 'generic',
  { detail = '', cooldownMs = 15000, force = false, charId = null } = {}
) {
  if (!mistake || isTwoControllerCoachingSuppressed()) return null;
  const now = Date.now();
  const prevTs = coachCooldownByKey.get(mistake) || 0;
  if (!force && now - prevTs < cooldownMs) return null;
  coachCooldownByKey.set(mistake, now);

  const pCtx = getActivePartyContext();
  const comp = pCtx?.aiCompanion || getActiveAiCompanion(charId || 'graxdre');
  if (!comp) return null;
  const r = generateCoachTip(comp, { mistake, detail });
  showAllyFlirtToast({
    allyName: comp.name,
    allyIcon: comp.flag || '🎓',
    allyCharId: comp.id,
    text: r.text,
    badge: r.badge || '🎓 COACH TIP',
    emotion: r.emotion,
    speak: true,
    queueTag: `coach:${mistake}`,
    priority: VOICE_PRIORITY.COACH,
    durationMs: 4400
  });
  return r.text;
}

/**
 * Speaks a useful in-game tactical callout (Supply Blocked, Low Minerals, Base Under Attack,
 * Bomb Planted, Lethal On Board, Final Lap, 10s Left, Turret Under Attack, etc.)
 * in your active AI Ally's OWN consistent character voice & personality — with per-callout cooldown!
 */
export function announceTacticalCallout(
  callout = 'match_low_time',
  { detail = '', cooldownMs = 9500, force = false, charId = null } = {}
) {
  if (!callout) return null;
  if (isTwoControllerCoachingSuppressed() && SUGGESTIVE_TACTICAL_CALLOUTS.has(callout)) return null;
  const now = Date.now();
  const prevTs = tacticalCooldownByKey.get(callout) || 0;
  if (!force && now - prevTs < cooldownMs) return null;
  tacticalCooldownByKey.set(callout, now);

  const pCtx = getActivePartyContext();
  const comp = pCtx?.aiCompanion || getActiveAiCompanion(charId || 'graxdre');
  if (!comp) return null;
  const r = generateTacticalCallout(comp, { callout, detail });
  showAllyFlirtToast({
    allyName: comp.name,
    allyIcon: comp.flag || '📡',
    allyCharId: comp.id,
    text: r.text,
    badge: r.badge || 'TACTICAL ALERT',
    emotion: r.emotion,
    speak: true,
    queueTag: `tac:${callout}`,
    priority: getTacticalPriority(callout),
    durationMs: 3600
  });
  return r.text;
}
export function announceOpponentReaction({
  enemyObj = null,
  excludeCharId = '',
  event = 'match_start',
  amount = 0,
  sourceName = '',
  gameId = 'arcade',
  force = false
} = {}) {
  const now = Date.now();
  if (!force && now - lastStandaloneOppTs < 2200) return null;
  lastStandaloneOppTs = now;
  const activeComp = getActiveAiCompanion();
  const chosen =
    enemyObj ||
    getEvilRivalDuo(gameId, excludeCharId || activeComp?.id || 'graxdre')[0];
  if (!chosen) return null;
  const matchupCtx = getLiveMatchupCtx();
  const mmrStance = matchupCtx.stance;
  const r = generateOpponentReaction(chosen, { event, sourceName, amount, mmrStance, matchupCtx, gameId });
  showOpponentReactionToast({
    enemyName: chosen.name,
    enemyIcon: chosen.flag || '⚔️',
    enemyCharId: chosen.voiceCharId || chosen.baseId || chosen.id,
    enemyObj: chosen,
    text: r.text,
    badge: r.badge,
    emotion: r.emotion,
    speak: true,
    priority: getOpponentEventPriority(event),
    event,
    mmrStance,
    queueTag: event === 'lost_unit' || event === 'took_big_dmg' ? `opp:${event}` : ''
  });
  return r.text;
}

/**
 * Reusable glowing inline AI Ally Reaction Card shown inside Win Screens, Defeat Screens,
 * Character Selection lobbies, and Searching / Matchmaking screens!
 * Uses each character's OWN personality, accent, fetishes, and emotion — and caches the line
 * so the spoken autoplay voice matches the exact quote shown on screen!
 */
export function renderAiFlirtBannerCardHtml({
  mode = 'victory', // 'victory' | 'defeat' | 'select' | 'searching'
  heroName = '',
  gameId = '',
  customLine = '',
  compact = false
} = {}) {
  const pCtx = getActivePartyContext();
  // On 2 Controllers (Freder Seric playing with GraxDRE), NEVER show another girl's AI flirt card on lobbies or winning screens!
  const twoPadsActive = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2 || getActiveArenaMatch?.()?.mode === 'xbox_2pad';
  if (twoPadsActive || pCtx.hasHumanPartner || !pCtx.isAiAllyMode) return '';
  const comp = pCtx.aiCompanion || getActiveAiCompanion();
  const allowFlirt = isFlirtAllowedForCharacter(comp);
  const evName =
    mode === 'victory'
      ? 'victory'
      : mode === 'defeat'
      ? 'defeat'
      : mode === 'searching'
      ? 'searching_match'
      : 'lobby_enter';
  const recentSpoken =
    !customLine &&
    (mode === 'victory' || mode === 'defeat') &&
    lastSpokenOutcome.mode === mode &&
    lastSpokenOutcome.compId === comp.id &&
    lastSpokenOutcome.allowFlirt === allowFlirt &&
    Date.now() - lastSpokenOutcome.ts < 14000
      ? lastSpokenOutcome
      : null;
  const react =
    customLine && allowFlirt
      ? { text: customLine, emotion: mode === 'defeat' ? 'sad_melancholic' : 'whisper_passionate', badge: '' }
      : recentSpoken || generateCharacterAllyReaction(comp, { event: evName, heroName, gameId: gameId || lastActiveGameId, matchupCtx: getLiveMatchupCtx(), allowFlirt });

  lastRenderedBannerLine = { mode, compId: comp.id, allowFlirt, text: react.text, emotion: react.emotion };

  const badge =
    react.badge ||
    (allowFlirt
      ? mode === 'victory'
        ? '🏆💋 AI ALLY VICTORY'
        : mode === 'defeat'
        ? '💔 AI ALLY REACTION'
        : mode === 'searching'
        ? '⚡💋 QUEUING TOGETHER'
        : '💋 AI ALLY WARMING UP'
      : mode === 'victory'
      ? '🏆🤝 BEST DUO WIN'
      : mode === 'defeat'
      ? '🤝 TEAMMATE GG'
      : mode === 'searching'
      ? '⚡🤝 QUEUING AS DUO'
      : '🤝 TEAMMATE READY');
  const evilFilter = comp?.isEvilTwin ? 'filter:contrast(1.16) saturate(1.35) hue-rotate(-14deg);' : '';
  const fallbackIcon = allowFlirt ? '💋' : '🤝';
  const avaHtml = comp?.portrait
    ? `<img class="aifb-ava" src="${esc(comp.portrait)}" alt="${esc(comp.name)}" style="${evilFilter}" onerror="this.style.display='none'" />`
    : `<span class="aifb-ava aifb-ava-ico" style="background:radial-gradient(circle at 30% 25%, ${esc(comp?.accent || '#f472b6')}, #1e1033 88%);">${esc(comp?.flag || fallbackIcon)}</span>`;

  return `
    <div class="ai-flirt-banner-card is-${esc(mode)} ${compact ? 'is-compact' : ''}" style="--aifb-accent:${esc(comp?.accent || '#f472b6')};">
      ${avaHtml}
      <div class="aifb-body">
        <div class="aifb-top">
          <strong class="aifb-name">${esc(comp?.flag || fallbackIcon)} ${esc(comp?.name || 'Partner')}</strong>
          <span class="aifb-badge">${esc(badge)}</span>
        </div>
        <div class="aifb-quote">“${esc(react.text)}”</div>
      </div>
      <div class="aifb-actions">
        <button type="button" class="btn btn-ghost btn-xs" data-ai-flirt-speak="${esc(react.text)}" data-ai-flirt-char="${esc(comp?.id || '')}" data-ai-flirt-emo="${esc(react.emotion || '')}" title="Hear ${esc(comp?.name || 'Ally')} say it out loud!">🔊</button>
        <button type="button" class="btn btn-ghost btn-xs" data-open-ai-companion-picker title="Switch your talking AI Ally (never splits MMR!)">${fallbackIcon} Switch ▾</button>
      </div>
    </div>
  `;
}

/**
 * Per-match Hype Announcer + Personality-Driven AI Ally + Live Opponent Reaction Controller.
 */
export function createAllyHypeSession({
  allyName = 'Partner',
  allyIcon = '💖',
  allyCharId = null,
  enemyName = '',
  enemyIcon = '⚔️',
  enemyCharId = null,
  enemies = null,
  strictEnemies = false,
  isAiAlly = true,
  hasOpponents = true,
  gameId = 'arcade',
  rapidWindowMs = 6500,
  announceStart = true,
  _isUniversal = false
} = {}) {
  let destroyed = false;
  if (gameId && gameId !== 'arcade') lastActiveGameId = gameId;
  if (!_isUniversal) {
    activeDedicatedHypeCount += 1;
    lastSpokenOutcome.ts = 0;
  }
  let firstBloodDone = false;
  let totalKills = 0;
  let rapidCount = 0;
  let lastKillTs = 0;
  let lastFlirtTs = 0;
  let lastOpponentReactTs = 0;
  let lastHurtReactTs = 0;
  let dmgBurstTotal = 0;
  let dmgBurstTs = 0;
  let startTimer = null;
  let oppStartTimer = null;
  let oppStartTimer2 = null;
  let prewarmTimer = null;
  let oppTurnIdx = 0;

  // Live Match Emotional Mood Tracker ('dominating' | 'winning' | 'even' | 'nervous' | 'losing' | 'desperate' | 'comeback')
  let curMood = 'even';
  let wasBehind = false;

  const initialComp = getActiveAiCompanion(allyCharId || 'graxdre');
  let activeIsAi = Boolean(isAiAlly);
  let curAllyObj = activeIsAi ? initialComp : resolveCharacterObj({ charId: allyCharId, name: allyName });
  let curAllyName = activeIsAi ? (initialComp?.name || allyName) : allyName;
  let curAllyIcon = activeIsAi ? (initialComp?.flag || allyIcon) : allyIcon;
  let curAllyCharId = activeIsAi ? (initialComp?.id || allyCharId) : allyCharId;

  // Always guarantee REAL cast characters as voiced opponents (full duo!)
  // When strictEnemies is true (e.g. Slay the Spire), ONLY use the exact enemies provided — NEVER invent random rivals!
  const normalizeEnemyRoster = (list) => {
    const valid = Array.isArray(list) ? list.filter((e) => e && (e.id || e.name)) : [];
    if (valid.length >= 1) {
      return valid.map((e) => {
        const matched = resolveCharacterObj({ charId: e.voiceCharId || e.baseId || e.id, name: e.name });
        return {
          ...(matched || {}),
          ...e,
          id: e.baseId || e.voiceCharId || e.id || matched?.id || 'elena',
          voiceCharId: e.voiceCharId || e.baseId || matched?.voiceCharId || matched?.id || e.id || 'elena',
          name: e.name || matched?.name || 'Elena Vance',
          portrait: e.portrait || matched?.portrait || '',
          flag: e.flag || matched?.flag || '⚔️'
        };
      });
    }
    if (strictEnemies) return [];
    if (enemyCharId) {
      const m1 = resolveCharacterObj({ charId: enemyCharId, name: enemyName });
      const duo = getEvilRivalDuo(gameId, curAllyCharId || 'graxdre');
      const second = duo.find((d) => d.id !== m1?.id) || duo[0];
      return [m1, second].filter(Boolean);
    }
    return getEvilRivalDuo(gameId, curAllyCharId || 'graxdre');
  };

  let curEnemies = normalizeEnemyRoster(enemies);
  let curEnemyName = curEnemies[0]?.name || enemyName || 'Elena Vance';
  let curEnemyIcon = curEnemies[0]?.flag || enemyIcon || '⚔️';
  let curEnemyCharId = curEnemies[0]?.voiceCharId || curEnemies[0]?.id || enemyCharId || 'elena';

  // Automatically hot-swap talking AI ally personality, voice & portrait whenever user picks a new AI companion mid-game!
  const unsubCompanion = onAiCompanionChange((picked) => {
    if (destroyed || !picked || !activeIsAi) return;
    curAllyObj = picked;
    curAllyName = picked.name;
    curAllyIcon = picked.flag || curAllyIcon;
    curAllyCharId = picked.id;
    prewarmVictoryVoice(picked, gameId);
  });

  // Pre-warm a fresh Victory Super-Flirt MP3 into RAM early in the match so Victory plays at 0ms latency!
  if (activeIsAi) {
    prewarmTimer = setTimeout(() => {
      if (!destroyed && activeIsAi) prewarmVictoryVoice(curAllyObj, gameId);
    }, 450);
  }

  if (announceStart) {
    if (activeIsAi) {
      startTimer = setTimeout(() => {
        if (destroyed || !activeIsAi) return;
        flirt('match_start', { force: true });
      }, 30);
    }
    // BOTH Opponents wish Good Luck, Have Fun (MMR-aware: intimidated vs cocky vs even!) right at match start,
    // preloading in parallel and dovetailing 0.3s cleanly behind Ally & each other on the RIGHT!
    if (hasOpponents) {
      oppStartTimer = setTimeout(() => {
        if (destroyed) return;
        opponentReact('match_start', { force: true, speakerIdx: 0, priority: VOICE_PRIORITY.HIGH - 6 });
      }, activeIsAi ? 110 : 35);
      if (curEnemies.length >= 2) {
        oppStartTimer2 = setTimeout(() => {
          if (destroyed) return;
          opponentReact('match_start', { force: true, speakerIdx: 1, isSecondRival: true, priority: VOICE_PRIORITY.HIGH - 7 });
        }, activeIsAi ? 210 : 120);
      }
    }
  }

  function setAllyInfo({ name, icon, charId, isAi, enemyName: eName, enemyIcon: eIcon, enemyCharId: eCharId, enemies: nextEnemies } = {}) {
    if (name) curAllyName = name;
    if (icon) curAllyIcon = icon;
    if (charId !== undefined) {
      curAllyCharId = charId;
      curAllyObj = resolveCharacterObj({ charId, name: curAllyName });
    }
    if (typeof isAi === 'boolean') activeIsAi = isAi;
    if (Array.isArray(nextEnemies)) {
      if (nextEnemies.length || strictEnemies) {
        curEnemies = normalizeEnemyRoster(nextEnemies);
        curEnemyName = curEnemies[0]?.name || (strictEnemies ? '' : curEnemyName);
        curEnemyIcon = curEnemies[0]?.flag || (strictEnemies ? '' : curEnemyIcon);
        curEnemyCharId = curEnemies[0]?.voiceCharId || curEnemies[0]?.id || (strictEnemies ? '' : curEnemyCharId);
      }
    } else {
      if (eName) curEnemyName = eName;
      if (eIcon) curEnemyIcon = eIcon;
      if (eCharId !== undefined) curEnemyCharId = eCharId;
    }
  }

  function setMatchState({ myHp = null, myMaxHp = null, enemyHp = null, enemyMaxHp = null, myScore = null, enemyScore = null } = {}) {
    let myRatio = null;
    let enRatio = null;
    if (myHp !== null && myMaxHp > 0) myRatio = Math.max(0, Math.min(1, myHp / myMaxHp));
    if (enemyHp !== null && enemyMaxHp > 0) enRatio = Math.max(0, Math.min(1, enemyHp / enemyMaxHp));

    if (myRatio !== null && enRatio !== null) {
      const diff = myRatio - enRatio;
      if (myRatio <= 0.28) {
        curMood = 'desperate';
        wasBehind = true;
      } else if (diff <= -0.22) {
        curMood = 'losing';
        wasBehind = true;
      } else if (diff <= -0.08) {
        curMood = 'nervous';
      } else if (diff >= 0.28 || enRatio <= 0.28) {
        curMood = wasBehind ? 'comeback' : 'dominating';
      } else if (diff >= 0.1) {
        curMood = wasBehind ? 'comeback' : 'winning';
      } else {
        curMood = 'even';
      }
    } else if (myScore !== null && enemyScore !== null) {
      const d = myScore - enemyScore;
      if (d <= -2) { curMood = 'losing'; wasBehind = true; }
      else if (d >= 2) { curMood = wasBehind ? 'comeback' : 'dominating'; }
      else if (d > 0) curMood = 'winning';
      else if (d < 0) curMood = 'nervous';
      else curMood = 'even';
    }
  }

  function opponentReact(
    event = 'took_big_dmg',
    { sourceName = '', amount = 0, force = false, minGapMs = 2600, speakerIdx = null, isSecondRival = false, priority = null } = {}
  ) {
    if (destroyed || !hasOpponents) return false;
    if (strictEnemies && curEnemies.length === 0) return false;
    const now = Date.now();
    const isOutcomeOrStart = event === 'player_won' || event === 'player_lost' || event === 'match_start';
    const gap = isOutcomeOrStart ? 0 : force ? 650 : minGapMs;
    if (!isOutcomeOrStart && now - lastOpponentReactTs < gap) return false;
    lastOpponentReactTs = now;
    const activeEnemy =
      curEnemies.length > 0
        ? curEnemies[(speakerIdx !== null ? speakerIdx : oppTurnIdx++) % curEnemies.length]
        : { id: curEnemyCharId, voiceCharId: curEnemyCharId, name: curEnemyName, flag: curEnemyIcon };
    const matchupCtx = getLiveMatchupCtx();
    const mmrStance = matchupCtx.stance;
    const r = generateOpponentReaction(activeEnemy, { event, sourceName, amount, mmrStance, matchupCtx, isSecondRival, gameId });
    showOpponentReactionToast({
      enemyName: activeEnemy.name || curEnemyName,
      enemyIcon: activeEnemy.flag || curEnemyIcon,
      enemyCharId: activeEnemy.voiceCharId || activeEnemy.id || curEnemyCharId,
      enemyObj: activeEnemy,
      text: r.text,
      badge: r.badge,
      emotion: r.emotion,
      speak: true,
      priority: priority !== null ? priority : getOpponentEventPriority(event),
      event,
      mmrStance,
      queueTag: event === 'lost_unit' || event === 'took_big_dmg' ? `opp:${event}` : ''
    });
    return true;
  }

  function flirt(
    category = 'good_move',
    { customText = '', badge = '', force = false, minGapMs = 2600, speak = true, heroName = '', cardName = '', amount = 0, priority = null } = {}
  ) {
    if (destroyed || !activeIsAi) return false;
    const now = Date.now();
    const isOutcome = category === 'victory' || category === 'defeat';
    const gap = isOutcome ? 0 : force ? Math.min(500, minGapMs) : minGapMs;
    if (!isOutcome && now - lastFlirtTs < gap) return false;
    lastFlirtTs = now;
    const prewarm = category === 'victory' && !customText ? consumePrewarmedVictory(curAllyObj, gameId) : null;
    const react = customText
      ? { text: customText, emotion: null, badge: badge || 'AI ALLY' }
      : prewarm ||
        generateCharacterAllyReaction(curAllyObj, {
          event: category,
          mood: curMood,
          heroName,
          cardName,
          amount,
          matchupCtx: getLiveMatchupCtx(),
          gameId
        });
    if (isOutcome && speak !== false) {
      const compId = curAllyObj?.id || curAllyCharId || 'graxdre';
      lastSpokenOutcome = {
        mode: category,
        compId,
        text: react.text,
        emotion: react.emotion,
        badge: badge || react.badge || (category === 'victory' ? '🏆 VICTORY SUPER-FLIRT' : 'REMATCH?!'),
        ts: now
      };
      lastRenderedBannerLine = { mode: category, compId, text: react.text, emotion: react.emotion };
    }
    showAllyFlirtToast({
      allyName: curAllyName,
      allyIcon: curAllyIcon,
      allyCharId: curAllyCharId,
      text: react.text,
      badge: badge || react.badge || 'AI ALLY',
      emotion: react.emotion,
      speak,
      priority: priority !== null ? priority : getAllyEventPriority(category),
      allowAutoVary: !(isOutcome || prewarm),
      queueTag: category === 'good_move' || category === 'kill' ? `ally:${category}` : ''
    });
    return true;
  }

  function onPlayerHurt({ amount = 0, myHp = null, myMaxHp = null, sourceName = '' } = {}) {
    if (destroyed) return;
    if (myHp !== null && myMaxHp > 0) {
      setMatchState({ myHp, myMaxHp, enemyHp: null, enemyMaxHp: null });
      if (myHp / myMaxHp <= 0.28) curMood = 'desperate';
    }
    const now = Date.now();
    if (now - lastHurtReactTs < 5200) return;
    lastHurtReactTs = now;

    // Opponent gloats over hurting you!
    opponentReact('hurt_player', { sourceName, amount, minGapMs: 4500 });

    // AI Ally reacts emotionally (scared/pleading if submissive, furious if Harley/Dom, fired-up if switch!)
    if (activeIsAi) {
      const ev = curMood === 'desperate' ? 'desperate' : 'hurt';
      flirt(ev, { amount, force: curMood === 'desperate', minGapMs: 3600 });
    }
  }

  function onDamage({
    amount = 0,
    isFace = true,
    sourceName = '',
    singleThreshold = 6,
    burstThreshold = 9,
    massiveThreshold = 13
  } = {}) {
    if (destroyed) return;
    const dmg = Math.max(0, Number(amount) || 0);
    if (dmg <= 0) return;

    const now = Date.now();
    if (now - dmgBurstTs <= 2800) {
      dmgBurstTotal += dmg;
    } else {
      dmgBurstTotal = dmg;
    }
    dmgBurstTs = now;

    const isMassive = dmg >= massiveThreshold || dmgBurstTotal >= massiveThreshold + 2;
    const isBig = (isFace && dmg >= singleThreshold) || dmgBurstTotal >= burstThreshold;
    if (!isBig && !isMassive) return;

    const showTotal = Math.round(Math.max(dmg, dmgBurstTotal));
    dmgBurstTotal = 0;

    if (isMassive && isFace) {
      const gStyle = getGameBannerStyle(gameId);
      showKillBanner({
        title: gStyle ? gStyle.bigTitle : `💥 MASSIVE HIT! -${showTotal} HP!!`,
        subtitle: gStyle ? gStyle.bigSub : (sourceName ? `${sourceName} just shattered their squad!` : 'Devastating damage blowout!'),
        tone: gStyle?.tone || 'fire',
        tier: 3,
        durationMs: 2250
      });
    }

    // Opponent reacts visibly rattled/shocked by your big hit!
    opponentReact('took_big_dmg', { sourceName, amount: showTotal, force: isMassive });

    if (activeIsAi) {
      flirt(curMood === 'comeback' ? 'comeback' : 'big_damage', {
        amount: showTotal,
        badge: isMassive ? `HUGE -${showTotal} DMG!!` : `BIG HIT -${showTotal}!`,
        force: true
      });
    }
  }

  function onKill({
    count = 1,
    headshot = false,
    wipe = false,
    victimName = '',
    killerName = '',
    allowSingleFlirt = true
  } = {}) {
    if (destroyed) return;
    const add = Math.max(1, Number(count) || 1);
    const now = Date.now();
    if (now - lastKillTs <= rapidWindowMs) {
      rapidCount += add;
    } else {
      rapidCount = add;
    }
    lastKillTs = now;
    const wasFirstBlood = !firstBloodDone;
    firstBloodDone = true;
    totalKills += add;

    let title = '';
    let subtitle = '';
    let tone = 'gold';
    let tier = 1;
    let voiceText = '';

    const gStyle = getGameBannerStyle(gameId);
    if (gStyle) {
      if (rapidCount >= 2 || wipe) {
        title = gStyle.multiTitle;
        subtitle = gStyle.multiSub;
        tone = gStyle.tone || 'gold';
        tier = 3;
      } else {
        title = gStyle.killTitle;
        subtitle = victimName ? `${victimName} — ${gStyle.killSub}` : gStyle.killSub;
        tone = gStyle.tone || 'gold';
        tier = 2;
      }
    } else if (rapidCount >= 5) {
      title = '👑 PENTA KILL!!';
      subtitle = wipe ? 'TOTAL BOARD WIPE · ABSOLUTE LEGEND!!' : `${rapidCount} ELIMINATIONS IN A ROW!!`;
      tone = 'legendary'; tier = 5; voiceText = 'Penta Kill!';
    } else if (rapidCount === 4) {
      title = '💥 QUADRA KILL!!';
      subtitle = wipe ? 'SQUAD WIPED CLEAN!!' : 'FOUR DOWN IN A FLASH!';
      tone = 'crimson'; tier = 4; voiceText = 'Quadra Kill!';
    } else if (rapidCount === 3) {
      title = '🔥 TRIPLE KILL!!';
      subtitle = wipe ? 'COMPLETE WIPEOUT!!' : 'THREE TARGETS ELIMINATED!';
      tone = 'fire'; tier = 3; voiceText = 'Triple Kill!';
    } else if (rapidCount === 2) {
      title = wipe ? '⚡ DOUBLE KILL — ACE!!' : '⚡ DOUBLE KILL!!';
      subtitle = headshot ? '🎯 LETHAL HEADSHOT FINISH!' : victimName ? `${victimName} & squad crushed!` : 'TWO DOWN BACK-TO-BACK!';
      tone = 'gold'; tier = 2; voiceText = wipe ? 'Double Kill! Ace!' : 'Double Kill!';
    } else if (wipe && totalKills >= 2) {
      title = '💣 ACE — SQUAD WIPED!!';
      subtitle = headshot ? `🎯 Headshot finish on ${victimName || 'last rival'}!` : 'Enemy team completely eliminated!';
      tone = 'legendary'; tier = 3; voiceText = 'Ace!';
    } else if (headshot) {
      title = wasFirstBlood ? '🩸 FIRST BLOOD · HEADSHOT!!' : '🎯 HEADSHOT!!';
      subtitle = victimName ? `${killerName || 'Squad'} one-tapped ${victimName}!` : 'Pinpoint lethal precision!';
      tone = 'crimson'; tier = 2; voiceText = wasFirstBlood ? 'First Blood! Headshot!' : 'Headshot!';
    } else if (wasFirstBlood) {
      title = '🩸 FIRST BLOOD!!';
      subtitle = victimName ? `${victimName} eliminated first!` : 'First takedown of the match!';
      tone = 'crimson'; tier = 2; voiceText = 'First Blood!';
    } else if (totalKills === 3) {
      title = '🌟 KILLING SPREE!!'; subtitle = `${totalKills} eliminations and counting!`; tone = 'gold'; tier = 2; voiceText = 'Killing Spree!';
    } else if (totalKills === 5) {
      title = '👑 DOMINATING!!'; subtitle = `${totalKills} eliminations — unstoppable rhythm!`; tone = 'fire'; tier = 3; voiceText = 'Dominating!';
    } else if (totalKills === 7) {
      title = '🔥 UNSTOPPABLE!!'; subtitle = `${totalKills} eliminations — absolute arena takeover!`; tone = 'crimson'; tier = 4; voiceText = 'Unstoppable!';
    } else if (totalKills >= 9 && totalKills % 2 === 1) {
      title = '⚡ GODLIKE!!'; subtitle = `${totalKills} eliminations — hall-of-fame run!`; tone = 'legendary'; tier = 5; voiceText = 'Godlike!';
    }

    if (title) {
      showKillBanner({
        title,
        subtitle,
        tone,
        tier,
        // Don't let browser announcer voice talk over the AI Ally's neural voice!
        voiceText: activeIsAi ? '' : voiceText,
        durationMs: tier >= 3 ? 2800 : 2250
      });
    }

    // Opponent panics or rages over losing units/heroes!
    opponentReact(rapidCount >= 2 || wipe ? 'multi_kill' : 'lost_unit', {
      sourceName: victimName,
      force: rapidCount >= 2 || wipe
    });

    if (activeIsAi) {
      if (rapidCount >= 2 || wipe) {
        flirt('multi_kill', { force: true });
      } else if (headshot) {
        flirt('headshot', { force: true });
      } else if (allowSingleFlirt) {
        flirt('kill');
      }
    }
  }

  function onGoodMove({ kind = 'good_move', bannerTitle = '', bannerSub = '', bannerTone = 'emerald', forceFlirt = false } = {}) {
    if (destroyed) return;
    if (bannerTitle) {
      showKillBanner({
        title: bannerTitle,
        subtitle: bannerSub,
        tone: bannerTone,
        tier: 2,
        durationMs: 2100
      });
    }
    if (kind === 'big_play' || kind === 'ramp' || kind === 'block') {
      opponentReact(kind === 'block' ? 'blocked' : kind, { force: forceFlirt });
    }
    if (activeIsAi) {
      flirt(kind, { force: forceFlirt });
    }
  }

  function onCardSuggested({ cardName = 'that card', cardIcon = '🃏', accepted = true, reason = 'mana', kind = 'card' } = {}) {
    if (destroyed || !activeIsAi) return false;
    const isHp = kind === 'heropower';
    const ev = accepted
      ? (isHp ? 'heropower_suggest_yes' : 'card_suggest_yes')
      : reason === 'heropower_used'
      ? 'heropower_suggest_used'
      : reason === 'phase'
      ? 'card_suggest_phase'
      : reason === 'target'
      ? 'card_suggest_target'
      : reason === 'auto_ritual'
      ? 'card_suggest_ritual'
      : reason === 'land_used'
      ? 'card_suggest_land'
      : 'card_suggest_mana';
    const react = generateCharacterAllyReaction(curAllyObj, { event: ev, mood: curMood, cardName });
    lastFlirtTs = Date.now();
    showAllyFlirtToast({
      allyName: curAllyName,
      allyIcon: cardIcon || curAllyIcon,
      allyCharId: curAllyCharId,
      text: react.text,
      badge: react.badge || (accepted ? (isHp ? 'HERO POWER! ⚡' : 'ON IT!!') : 'ALLY REPLY'),
      emotion: react.emotion,
      speak: true,
      priority: VOICE_PRIORITY.COMMAND_REPLY,
      durationMs: 4300
    });
    return true;
  }

  function onHeroPowerSuggested({ powerName = 'Hero Power', powerIcon = '⚡', accepted = true, reason = 'mana' } = {}) {
    return onCardSuggested({ cardName: powerName, cardIcon: powerIcon, accepted, reason, kind: 'heropower' });
  }

  function onMatchStart() {
    if (destroyed || !activeIsAi) return;
    flirt('match_start', { force: true });
  }

  function onVictory() {
    if (destroyed) return false;
    curMood = 'dominating';
    const spoke = flirt('victory', { force: true });
    opponentReact('player_won', { force: true });
    return spoke;
  }

  function onDefeat() {
    if (destroyed) return false;
    curMood = 'losing';
    const spoke = flirt('defeat', { force: true });
    opponentReact('player_lost', { force: true });
    return spoke;
  }

  function resetMatch() {
    firstBloodDone = false;
    totalKills = 0;
    rapidCount = 0;
    lastKillTs = 0;
    dmgBurstTotal = 0;
    dmgBurstTs = 0;
    curMood = 'even';
    wasBehind = false;
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (!_isUniversal) activeDedicatedHypeCount = Math.max(0, activeDedicatedHypeCount - 1);
    if (startTimer) { clearTimeout(startTimer); startTimer = null; }
    if (oppStartTimer) { clearTimeout(oppStartTimer); oppStartTimer = null; }
    if (oppStartTimer2) { clearTimeout(oppStartTimer2); oppStartTimer2 = null; }
    if (prewarmTimer) { clearTimeout(prewarmTimer); prewarmTimer = null; }
    try { unsubCompanion(); } catch {}
    if (activeDedicatedHypeCount === 0 && !activeUniversalSession) {
      clearAllyHypeUi();
    }
  }

  function tactical(callout, { detail = '', cooldownMs = 9500, force = false } = {}) {
    if (destroyed) return false;
    return Boolean(announceTacticalCallout(callout, { detail, cooldownMs, force, charId: curAllyCharId }));
  }

  function coach(mistake, { detail = '', cooldownMs = 15000, force = false } = {}) {
    if (destroyed) return false;
    return Boolean(announceCoachTip(mistake, { detail, cooldownMs, force, charId: curAllyCharId }));
  }

  return {
    gameId,
    setAllyInfo,
    setMatchState,
    opponentReact,
    onPlayerHurt,
    onDamage,
    onKill,
    onGoodMove,
    onCardSuggested,
    onHeroPowerSuggested,
    onMatchStart,
    onVictory,
    onDefeat,
    flirt,
    tactical,
    coach,
    resetMatch,
    destroy
  };
}

/**
 * Universal Live Game-Event AI Ally & Voiced Opponent Bridge!
 * Ensures EVERY SINGLE GAME across the entire 63+ game arcade, party suite, and studio minigames
 * has live AI Ally flirting/cheering/reacting AND Voiced Opponent trash-talk/panic —
 * automatically stepping aside whenever a game runs its own dedicated `createAllyHypeSession`!
 */
export function stopUniversalGameHypeSession() {
  if (!activeUniversalSession) return;
  try {
    activeUniversalSession.destroy();
  } catch {}
  activeUniversalSession = null;
}

export function startUniversalGameHypeSession({
  gameId = 'arcade',
  gameTitle = '',
  charId = null,
  isAiAlly = true,
  hasOpponents = true,
  announceStart = true
} = {}) {
  stopUniversalGameHypeSession();
  // Immediately cue the bespoke Hans Zimmer orchestral score for this exact gameId!
  if (gameId && gameId !== 'arcade') {
    try { zimmerOrchestra.startForGame(gameId, gameTitle); } catch {}
  }
  // Never talk over Ilonggo language pronunciation lessons, and step aside when a game runs its own dedicated hype session!
  if (gameId === 'arcade_ilonggo_lingo' || activeDedicatedHypeCount > 0) return null;

  const pCtx = getActivePartyContext();
  const comp = pCtx?.aiCompanion || getActiveAiCompanion(charId || 'graxdre');
  const useAiAlly = Boolean(isAiAlly && pCtx.isAiAllyMode);
  const rivals = hasOpponents ? getEvilRivalDuo(gameId, comp?.id || charId || 'graxdre') : [];

  const session = createAllyHypeSession({
    allyName: comp?.name || 'Partner',
    allyIcon: comp?.flag || '💋',
    allyCharId: comp?.id || charId || null,
    enemies: rivals,
    isAiAlly: useAiAlly,
    hasOpponents,
    gameId,
    rapidWindowMs: 6500,
    announceStart: announceStart && activeDedicatedHypeCount === 0,
    _isUniversal: true
  });

  let destroyed = false;
  let lastTriggerTs = Date.now();
  let successStreak = 0;
  let mistakeStreak = 0;

  const POSITIVE_FOLEY = /(clear|garbage|ko_boom|goal|trick|crush|match|bomb_boom|boss_hit|dunk|stomp|score|boost|win|perfect|capture|combo|powerup|star|checkpoint)/i;
  const HURT_FOLEY = /(hurt|damage|bail|miss|enemy_goal|bomb_hurt|lose|fail|trap|bonk_player)/i;

  const unsubSound = audio.onGameSound((ev) => {
    if (destroyed || activeDedicatedHypeCount > 0) return;
    const now = Date.now();
    if (now - lastTriggerTs < 3600) return;

    if (ev.kind === 'arcade') {
      const fk = String(ev.foley || '');
      if (fk === 'victory_fanfare' || fk === 'defeat_sting') return;
      if (HURT_FOLEY.test(fk)) {
        lastTriggerTs = now;
        successStreak = 0;
        mistakeStreak += 1;
        if (mistakeStreak >= 2 && !isTwoControllerCoachingSuppressed()) {
          mistakeStreak = 0;
          session.coach('coach_universal_mistake', { detail: gameId, cooldownMs: 18000 });
        } else {
          if (mistakeStreak >= 2) mistakeStreak = 0;
          session.onPlayerHurt({ amount: 6 });
        }
        return;
      }
      if (POSITIVE_FOLEY.test(fk)) {
        lastTriggerTs = now;
        successStreak += 1;
        mistakeStreak = 0;
        const c = Number(ev.combo) || 1;
        if (fk === 'ko_boom' || fk === 'goal_horn' || c >= 3) {
          session.onKill({ count: 1, allowSingleFlirt: true });
        } else if (c >= 2 || successStreak >= 2) {
          session.onDamage({ amount: 8 + c * 2, isFace: true, sourceName: gameTitle || 'that combo' });
        } else {
          session.onGoodMove({ kind: 'good_move' });
        }
        return;
      }
      return;
    }

    if (ev.kind === 'combo' || ev.kind === 'streak') {
      const val = Number(ev.combo || ev.streak || 1);
      if (val >= 2) {
        lastTriggerTs = now;
        successStreak += 1;
        if (val >= 4) session.onDamage({ amount: val * 3, isFace: true, sourceName: `${val}x Combo` });
        else session.onGoodMove({ kind: val >= 3 ? 'big_play' : 'good_move' });
      }
      return;
    }

    if (ev.kind === 'warning') {
      if (now - lastTriggerTs < 5200) return;
      lastTriggerTs = now;
      successStreak = 0;
      mistakeStreak += 1;
      if (mistakeStreak >= 2 && !isTwoControllerCoachingSuppressed()) {
        mistakeStreak = 0;
        session.coach('coach_universal_mistake', { detail: gameId, cooldownMs: 18000 });
      } else {
        if (mistakeStreak >= 2) mistakeStreak = 0;
        session.onPlayerHurt({ amount: 6 });
      }
      return;
    }

    if (ev.kind === 'hit' && Number(ev.power || 0) >= 1.15) {
      lastTriggerTs = now;
      session.onDamage({ amount: Math.round((Number(ev.power) || 1) * 7), isFace: true });
      return;
    }

    if (ev.kind === 'kink' || ev.kind === 'everyday') {
      if (ev.phase === 'miss') {
        lastTriggerTs = now;
        session.onPlayerHurt({ amount: 4 });
      } else if (ev.phase === 'hit' || ev.phase === 'perfect') {
        lastTriggerTs = now;
        session.flirt(ev.phase === 'perfect' ? 'big_damage' : 'good_move', { minGapMs: 4200 });
      }
      return;
    }

    if (ev.kind === 'success' || ev.kind === 'romance') {
      if (now - lastTriggerTs < 4800) return;
      lastTriggerTs = now;
      successStreak += 1;
      if (successStreak >= 2) {
        session.onGoodMove({ kind: 'big_play' });
      } else {
        session.flirt('good_move', { minGapMs: 4400 });
      }
    }
  });

  // Gentle live banter pulse every 13s if the game hasn't emitted a loud SFX recently (keeps quizzes/chess/board games lively!)
  let pulseTurn = 0;
  const pulseTimer = setInterval(() => {
    if (destroyed || activeDedicatedHypeCount > 0) return;
    const now = Date.now();
    if (now - lastTriggerTs < 11500) return;
    lastTriggerTs = now;
    pulseTurn += 1;
    if (hasOpponents && pulseTurn % 2 === 0) {
      session.opponentReact('big_play', { minGapMs: 5000, priority: VOICE_PRIORITY.AMBIENT });
    } else if (useAiAlly) {
      session.flirt('good_move', { minGapMs: 5000, priority: VOICE_PRIORITY.AMBIENT });
    }
  }, 4500);

  const wrapper = {
    session,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      clearInterval(pulseTimer);
      try { unsubSound(); } catch {}
      session.destroy();
      if (activeUniversalSession === wrapper) activeUniversalSession = null;
    }
  };
  activeUniversalSession = wrapper;
  return wrapper;
}
