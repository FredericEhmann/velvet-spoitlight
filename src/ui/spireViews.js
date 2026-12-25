// Velvet & Spotlight — 🃏 Velvet Spire (Slay-the-Spire-2-Inspired 1–8P Co-Op Deckbuilder UI)
// Features: 1–8 Party Builder (P1/P2/AI), Custom Deck Forge, 10-Floor Branching Map,
// Unified Shared Party HP & Shared Party Block Arena, Custom Inline SVG Card Art for EVERY card,
// Color-Coded Card Anatomy (Mana Orb, Type Pill, Live Effect Chips), and Persistent Non-Blocking
// Slow Card-Play & Ally Animations (Zero Input Lock — Play as Fast as You Want!).

import { CHARACTERS } from '../data/characters.js';
import { KAWAII_HERO_CLASSES, getKawaiiHeroClass, renderKawaiiHeroSvg } from '../data/kawaiiHeroClasses.js';
import {
  SPIRE_ACTS,
  SPIRE_CARDS,
  SPIRE_ENEMIES,
  STARTER_DECK_PRESETS,
  formatCardDesc,
  getEnchantmentDef,
  getSpireActMeta,
  getSpireCardDef,
  getSpirePotionDef,
  getSpireRelicDef
} from '../data/spireDeck.js';
import {
  ensureCombatHands,
  ensureSpireRunUpToDate,
  ensureSpireState,
  getReachableSpireNodeIds
} from '../engine/spireEngine.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { getGlobalTopComboMmrList, getTaskComboMmrList, getTaskMmrEntry } from '../engine/difficulty.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import { gamepad } from '../engine/gamepad.js';
import { getActiveTrialMode, getTrialConfig } from '../engine/mastery.js';
import { getActivePartyContext } from '../engine/partyManager.js';
import { renderVictoryVideoSlotHtml } from './victoryVideoStudio.js';
import { renderAiFlirtBannerCardHtml } from '../engine/allyHypeAnnouncer.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import {
  createSpireBalanceSnapshot,
  getSpireRelicPotencyMult,
  getSpireRelicRev
} from '../engine/autoBalanceTelemetry.js';
import { audio } from '../engine/audio.js';
import { voice } from '../engine/voice.js';
import { zimmerOrchestra } from '../engine/zimmerOrchestra.js';

let _spireSvgSeq = 1;
let _lastAnimRunId = null;
let _lastDispatchedAnimSeq = 0;
let _flightLaneCounter = 0;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// =========================================================================
// 🎨 UNMISTAKABLE TYPE COLOR-CODING FOR EVERY SPIRE CARD
// =========================================================================
export function getSpireCardStyle(type, def = null) {
  const t = String(type || def?.type || 'skill').toLowerCase();
  if (t === 'attack') {
    return {
      key: 'attack',
      typeCls: 'spire-type-attack',
      border: '#ef4444',
      glow: 'rgba(239, 68, 68, 0.45)',
      headerBg: 'linear-gradient(90deg, #991b1b, #dc2626)',
      bg: 'linear-gradient(168deg, #4b0c19 0%, #270712 58%, #15040b 100%)',
      tag: 'tag-crimson',
      label: '⚔️ ATTACK',
      shortLabel: 'ATTACK',
      palette: ['#fecaca', '#ef4444', '#7f1d1d', '#fb923c']
    };
  }
  if (t === 'defense') {
    return {
      key: 'defense',
      typeCls: 'spire-type-defense',
      border: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.46)',
      headerBg: 'linear-gradient(90deg, #1d4ed8, #0284c7)',
      bg: 'linear-gradient(168deg, #0f2b5c 0%, #0b1939 58%, #071024 100%)',
      tag: 'tag-violet',
      label: '🛡️ BLOCK',
      shortLabel: 'BLOCK',
      palette: ['#bae6fd', '#38bdf8', '#1e3a8a', '#60a5fa']
    };
  }
  if (t === 'power') {
    return {
      key: 'power',
      typeCls: 'spire-type-power',
      border: '#facc15',
      glow: 'rgba(250, 204, 21, 0.5)',
      headerBg: 'linear-gradient(90deg, #7e22ce, #ca8a04)',
      bg: 'linear-gradient(168deg, #4a1c78 0%, #2a0e47 58%, #170829 100%)',
      tag: 'tag-gold',
      label: '✨ POWER',
      shortLabel: 'POWER',
      palette: ['#fef08a', '#facc15', '#6b21a8', '#f59e0b']
    };
  }
  if (t === 'coop') {
    return {
      key: 'coop',
      typeCls: 'spire-type-coop',
      border: '#fbbf24',
      glow: 'rgba(251, 191, 36, 0.45)',
      headerBg: 'linear-gradient(90deg, #b45309, #db2777)',
      bg: 'linear-gradient(168deg, #4b2514 0%, #2b1121 58%, #170915 100%)',
      tag: 'tag-gold',
      label: '🤝 CO-OP',
      shortLabel: 'CO-OP',
      palette: ['#fde68a', '#f59e0b', '#9d174d', '#f472b6']
    };
  }
  if (t === 'virtue') {
    return {
      key: 'virtue',
      typeCls: 'spire-type-virtue',
      border: '#34d399',
      glow: 'rgba(52, 211, 153, 0.46)',
      headerBg: 'linear-gradient(90deg, #047857, #d97706)',
      bg: 'linear-gradient(168deg, #0b4636 0%, #082822 58%, #051715 100%)',
      tag: 'tag-emerald',
      label: '🕊️ VIRTUE',
      shortLabel: 'VIRTUE',
      palette: ['#fef9c3', '#34d399', '#065f46', '#fde047']
    };
  }
  if (t === 'shadow' || t === 'curse' || t === 'status') {
    return {
      key: 'shadow',
      typeCls: 'spire-type-shadow',
      border: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.5)',
      headerBg: 'linear-gradient(90deg, #581c87, #9f1239)',
      bg: 'linear-gradient(168deg, #3b0764 0%, #200638 58%, #11031e 100%)',
      tag: 'tag-crimson',
      label: t === 'curse' ? '☠️ CURSE' : '☠️ SHADOW',
      shortLabel: t === 'curse' ? 'CURSE' : 'SHADOW',
      palette: ['#e9d5ff', '#a855f7', '#3b0764', '#f43f5e']
    };
  }
  // Skill cards: Emerald tint for Heal/Energy, Toxic Lime for Poison, Sapphire Blue for Block/Tactical Skills!
  if (def && (def.heal || def.energy) && !def.dmg && !def.poison) {
    return {
      key: 'heal',
      typeCls: 'spire-type-heal',
      border: '#22c55e',
      glow: 'rgba(34, 197, 94, 0.45)',
      headerBg: 'linear-gradient(90deg, #15803d, #059669)',
      bg: 'linear-gradient(168deg, #0b3f2b 0%, #07261c 58%, #041511 100%)',
      tag: 'tag-emerald',
      label: def.heal ? '💚 HEAL' : '⚡ ENERGY',
      shortLabel: def.heal ? 'HEAL' : 'SKILL',
      palette: ['#bbf7d0', '#22c55e', '#065f46', '#fde047']
    };
  }
  if (def && def.poison) {
    return {
      key: 'poison',
      typeCls: 'spire-type-poison',
      border: '#4ade80',
      glow: 'rgba(74, 222, 128, 0.45)',
      headerBg: 'linear-gradient(90deg, #166534, #65a30d)',
      bg: 'linear-gradient(168deg, #113c1f 0%, #092414 58%, #05140c 100%)',
      tag: 'tag-emerald',
      label: '☠️ VENOM',
      shortLabel: 'VENOM',
      palette: ['#d9f99d', '#4ade80', '#14532d', '#a3e635']
    };
  }
  return {
    key: 'skill',
    typeCls: 'spire-type-skill',
    border: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.44)',
    headerBg: 'linear-gradient(90deg, #1e40af, #0284c7)',
    bg: 'linear-gradient(168deg, #112a5c 0%, #0c1838 58%, #070f24 100%)',
    tag: 'tag-violet',
    label: '💧 SKILL',
    shortLabel: 'SKILL',
    palette: ['#bae6fd', '#38bdf8', '#1e3a8a', '#c084fc']
  };
}

function cardStyleForType(type, def = null) {
  return getSpireCardStyle(type, def);
}

function controlBadge(ctrl) {
  if (ctrl === 'p1') return { txt: '🎮 P1', cls: 'tag-gold' };
  if (ctrl === 'p2') return { txt: '💎 P2 Co-Op', cls: 'tag-crimson' };
  return { txt: '🤖 AI Ally', cls: 'tag-emerald' };
}

// =========================================================================
// 🖼️ CUSTOM ILLUSTRATED INLINE SVG CARD ART FOR EVERY SINGLE SPIRE CARD!
// =========================================================================
function pickCardArtMotif(def) {
  const id = String(def?.id || '').toLowerCase();
  const name = String(def?.name || '').toLowerCase();
  const txt = `${id} ${name}`;

  if (def?.snapHalf || /titan_snap|titan_power|titan_space|gauntlet|infinity/.test(txt)) return 'gauntlet_cosmic';
  if (/foot_dive|foot|bifrost/.test(txt)) return 'boot_dive';
  if (/time|chrono|warudo|tempo/.test(txt)) return 'hourglass_chrono';
  if (/coder|loop|hotfix|sudo|missiles|energy_field/.test(txt)) return 'cyber_terminal';
  if (/necro|skelly|bone|corpse/.test(txt)) return 'skull_necro';
  if (/wolf|beast|howl|stampede|bear/.test(txt)) return 'wolf_beast';
  if (/bat|jeny|dread|carrion|vampir|siphon|harvest|blood_slash/.test(txt)) return 'bat_vampire';
  if (/poison|venom|spore|blight|bramble|catalyst/.test(txt)) return 'poison_vial';
  if (/frost|ice|chill/.test(txt)) return 'frost_crystal';
  if (/hammer|mjolnir|bash|wave|shove/.test(txt)) return 'hammer_thunder';
  if (/axe|chop|bladestorm|orc/.test(txt)) return 'axe_cleave';
  if (/claw|snikt|wolv|berserk/.test(txt)) return 'claws_feral';
  if (/dragon|wyrm|fireball|phoenix|infernal|finale|aria/.test(txt)) return 'fireball_dragon';
  if (/zap|lightning|encore_slash|thunder|gord_orb|gush|eyebeam|hyper/.test(txt)) return 'lightning_orb';
  if (/eye|hypnotic|flay|scream|sonar|sleep/.test(txt)) return 'arcane_eye';
  if (/shieldwall|castle|golem|guard|fortress|statue/.test(txt)) return 'castle_fortress';
  if (/bribe|tabloid|scandal|contract|pact|dice|tax/.test(txt)) return 'shadow_contract';
  if (/honesty|integrity|charity|smite|consec|hymn|sun/.test(txt)) return 'sun_virtue';
  if (/aftercare|grace|regrowth|chimi|regen|fairy|heal|pot_heal/.test(txt)) return 'healing_wings';
  if (/duet|barrage|tag_team|stardust|starmoon|ovation|implode/.test(txt)) return 'duet_stars';
  if (/rehearsal|cue|roar|pot_energy/.test(txt)) return 'spellbook_cue';
  if (/shiv|riposte|dagger|kunai/.test(txt)) return 'dagger_venom';
  if (/shield|poise|barrier|bubble|scales|ward|iron|pot_block/.test(txt)) return 'shield_aegis';
  if (/presence|valor|meta|warcry/.test(txt)) return 'power_flame';
  if (/strike|slash|katana|cleave|rush|vines|effort|pot_fire/.test(txt)) return 'sword_flame';
  if (def?.type === 'defense' || (def?.block && !def?.dmg)) return 'shield_aegis';
  if (def?.type === 'power') return 'power_flame';
  if (def?.type === 'virtue') return 'sun_virtue';
  if (def?.type === 'shadow') return 'shadow_contract';
  if (def?.heal) return 'healing_wings';
  if (def?.poison) return 'poison_vial';
  if (def?.orb) return 'lightning_orb';
  if (def?.summon) return 'wolf_beast';
  if (def?.dmg) return 'sword_flame';
  return 'spellbook_cue';
}

export function renderSpireCardArtSvg(cardOrId, { upgraded = false, enchantment = null, mini = false } = {}) {
  const def = typeof cardOrId === 'string' ? getSpireCardDef(cardOrId) : (cardOrId?.cardId ? getSpireCardDef(cardOrId.cardId) : cardOrId || getSpireCardDef('spotlight_strike'));
  const st = getSpireCardStyle(def.type, def);
  const [cLight, cMid, cDark, cAcc] = st.palette;
  const motif = pickCardArtMotif(def);
  const g = `sca_${_spireSvgSeq++}`;
  const isAoe = Boolean(def.aoe);
  const ench = enchantment ? getEnchantmentDef(enchantment) : null;

  let artBody = '';
  switch (motif) {
    case 'sword_flame':
      artBody = `
        <path d="M18 58 Q60 12 104 30 Q68 38 28 62 Z" fill="${cAcc}" opacity="0.32" />
        <path d="M26 56 L84 14 L94 12 L88 23 L35 61 Z" fill="url(#${g}_m)" stroke="#fff7ed" stroke-width="1.6" stroke-linejoin="round" />
        <line x1="34" y1="54" x2="86" y2="17" stroke="#ffffff" stroke-width="1.5" opacity="0.7" />
        <path d="M24 44 L44 63 L39 67 L19 48 Z" fill="#facc15" stroke="#78350f" stroke-width="1.4" />
        <line x1="17" y1="64" x2="29" y2="54" stroke="#fde047" stroke-width="4" stroke-linecap="round" />
        <circle cx="15" cy="65" r="3.4" fill="#ef4444" stroke="#fef08a" stroke-width="1.2" />
        <path d="M74 14 Q84 4 98 10 Q90 22 86 30" fill="none" stroke="#fef08a" stroke-width="2" stroke-linecap="round" opacity="0.85" />
      `;
      break;
    case 'dagger_venom':
      artBody = `
        <path d="M26 52 L60 14 L64 23 L34 57 Z" fill="#e2e8f0" stroke="${cLight}" stroke-width="1.5" />
        <path d="M94 52 L60 14 L56 23 L86 57 Z" fill="${cMid}" stroke="#ffffff" stroke-width="1.5" />
        <path d="M24 47 L39 59 M96 47 L81 59" stroke="#facc15" stroke-width="3.2" stroke-linecap="round" />
        <circle cx="48" cy="24" r="3" fill="${cAcc}" /><circle cx="72" cy="26" r="2.6" fill="#fef08a" />
        <path d="M38 62 Q60 44 82 62" fill="none" stroke="${cLight}" stroke-width="2" stroke-dasharray="4 3" opacity="0.7" />
      `;
      break;
    case 'hammer_thunder':
      artBody = `
        <path d="M22 22 L42 36 L34 40 L52 56" fill="none" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
        <path d="M98 20 L80 35 L88 39 L72 54" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
        <rect x="57" y="34" width="6" height="31" rx="2" fill="#92400e" stroke="#fde047" stroke-width="1.2" />
        <rect x="37" y="13" width="46" height="24" rx="5" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2" />
        <path d="M52 17 L68 17 L63 25 L68 33 L52 33 L57 25 Z" fill="#fef08a" opacity="0.9" />
      `;
      break;
    case 'axe_cleave':
      artBody = `
        <path d="M16 40 A44 26 0 0 1 104 40" fill="none" stroke="${cAcc}" stroke-width="4" opacity="0.55" />
        <rect x="57" y="12" width="6" height="54" rx="2" fill="#78350f" stroke="#fde047" stroke-width="1.2" />
        <path d="M57 18 C34 10 24 24 28 42 C38 36 47 36 57 38 Z" fill="url(#${g}_m)" stroke="#fff" stroke-width="1.7" />
        <path d="M63 18 C86 10 96 24 92 42 C82 36 73 36 63 38 Z" fill="url(#${g}_m)" stroke="#fff" stroke-width="1.7" />
        <circle cx="60" cy="28" r="4" fill="#fde047" />
      `;
      break;
    case 'claws_feral':
      artBody = `
        <path d="M22 14 Q52 28 78 62" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" />
        <path d="M38 10 Q66 26 92 58" fill="none" stroke="#fef08a" stroke-width="5.2" stroke-linecap="round" />
        <path d="M54 12 Q80 28 102 54" fill="none" stroke="${cMid}" stroke-width="4.5" stroke-linecap="round" />
        <path d="M22 14 Q52 28 78 62" fill="none" stroke="${cAcc}" stroke-width="2" stroke-linecap="round" />
        <circle cx="88" cy="20" r="3" fill="#fde047" /><circle cx="30" cy="54" r="2.6" fill="#fda4af" />
      `;
      break;
    case 'shield_aegis':
      artBody = `
        <circle cx="60" cy="37" r="29" fill="none" stroke="${cLight}" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.65" />
        <path d="M60 9 L88 19 L84 44 C82 55 72 63 60 67 C48 63 38 55 36 44 L32 19 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M60 16 L80 23 L77 42 C75 50 68 56 60 59 C52 56 45 50 43 42 L40 23 Z" fill="none" stroke="#fef08a" stroke-width="1.4" opacity="0.9" />
        <path d="M60 22 L64 33 L75 35 L66 42 L68 52 L60 46 L52 52 L54 42 L45 35 L56 33 Z" fill="#fef08a" />
      `;
      break;
    case 'castle_fortress':
      artBody = `
        <rect x="28" y="34" width="64" height="32" rx="3" fill="url(#${g}_m)" stroke="#fff" stroke-width="1.8" />
        <path d="M24 34 L24 19 L34 19 L34 26 L44 26 L44 16 L54 16 L54 24 L66 24 L66 16 L76 16 L76 26 L86 26 L86 19 L96 19 L96 34 Z" fill="${cMid}" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M51 66 L51 47 A9 9 0 0 1 69 47 L69 66 Z" fill="#0f172a" stroke="#fde047" stroke-width="1.8" />
        <circle cx="38" cy="46" r="3" fill="#fef08a" /><circle cx="82" cy="46" r="3" fill="#fef08a" />
      `;
      break;
    case 'lightning_orb':
      artBody = `
        <circle cx="60" cy="36" r="24" fill="${cMid}" opacity="0.28" />
        <circle cx="60" cy="36" r="15" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2" />
        <path d="M63 10 L50 35 L61 35 L54 63 L74 33 L62 33 Z" fill="#fef08a" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" />
        <path d="M20 26 L36 32 L30 40 L42 42 M100 26 L84 32 L90 40 L78 42" fill="none" stroke="${cLight}" stroke-width="2" stroke-linecap="round" />
      `;
      break;
    case 'frost_crystal':
      artBody = `
        <circle cx="60" cy="36" r="24" fill="#38bdf8" opacity="0.22" />
        <g stroke="#e0f2fe" stroke-width="2.6" stroke-linecap="round">
          <line x1="60" y1="10" x2="60" y2="62" />
          <line x1="36" y1="23" x2="84" y2="49" />
          <line x1="84" y1="23" x2="36" y2="49" />
        </g>
        <polygon points="60,22 72,29 72,43 60,50 48,43 48,29" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="1.8" />
        <circle cx="60" cy="36" r="5" fill="#ffffff" />
      `;
      break;
    case 'fireball_dragon':
      artBody = `
        <path d="M18 52 C32 16 66 8 102 22 C82 32 82 54 58 62 C40 66 26 60 18 52 Z" fill="${cAcc}" opacity="0.45" />
        <path d="M36 55 C28 38 40 16 62 12 C58 24 72 22 78 14 C88 28 84 52 64 60 C50 64 40 61 36 55 Z" fill="url(#${g}_m)" stroke="#fef08a" stroke-width="1.8" />
        <circle cx="60" cy="40" r="10" fill="#fef08a" />
        <circle cx="60" cy="40" r="5.5" fill="#ffffff" />
        <circle cx="28" cy="24" r="3" fill="#fde047" /><circle cx="94" cy="46" r="3.4" fill="#fb923c" />
      `;
      break;
    case 'poison_vial':
      artBody = `
        <circle cx="42" cy="22" r="5" fill="#a3e635" opacity="0.65" />
        <circle cx="78" cy="18" r="4" fill="#4ade80" opacity="0.7" />
        <circle cx="60" cy="13" r="3" fill="#d9f99d" opacity="0.85" />
        <rect x="52" y="16" width="16" height="8" rx="2" fill="#fde68a" stroke="#713f12" stroke-width="1.4" />
        <path d="M52 24 L48 34 C38 40 38 62 60 64 C82 62 82 40 72 34 L68 24 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2" />
        <path d="M44 48 Q60 41 76 48 C76 58 68 62 60 62 C52 62 44 58 44 48 Z" fill="#a3e635" opacity="0.88" />
        <circle cx="55" cy="52" r="2.6" fill="#fff" /><circle cx="65" cy="54" r="2" fill="#fff" />
      `;
      break;
    case 'healing_wings':
      artBody = `
        <path d="M54 38 C36 16 14 22 18 40 C26 42 36 46 46 48 Z" fill="#fef9c3" stroke="#fde047" stroke-width="1.6" />
        <path d="M66 38 C84 16 106 22 102 40 C94 42 84 46 74 48 Z" fill="#fef9c3" stroke="#fde047" stroke-width="1.6" />
        <path d="M60 58 C42 46 40 27 52 24 C56 23 59 27 60 30 C61 27 64 23 68 24 C80 27 78 46 60 58 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2" />
        <path d="M57 34 L63 34 L63 39 L68 39 L68 44 L63 44 L63 49 L57 49 L57 44 L52 44 L52 39 L57 39 Z" fill="#ffffff" />
      `;
      break;
    case 'sun_virtue':
      artBody = `
        <g stroke="#fef08a" stroke-width="2.4" stroke-linecap="round">
          <line x1="60" y1="6" x2="60" y2="16" /><line x1="60" y1="56" x2="60" y2="66" />
          <line x1="28" y1="36" x2="38" y2="36" /><line x1="82" y1="36" x2="92" y2="36" />
          <line x1="37" y1="15" x2="44" y2="22" /><line x1="83" y1="15" x2="76" y2="22" />
          <line x1="37" y1="57" x2="44" y2="50" /><line x1="83" y1="57" x2="76" y2="50" />
        </g>
        <circle cx="60" cy="36" r="18" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2.2" />
        <circle cx="60" cy="36" r="9" fill="#fef9c3" />
      `;
      break;
    case 'skull_necro':
      artBody = `
        <path d="M36 52 C28 32 42 12 60 10 C78 12 92 32 84 52" fill="#4ade80" opacity="0.28" />
        <path d="M40 34 C40 18 80 18 80 34 C80 44 74 49 71 52 L71 60 L49 60 L49 52 C46 49 40 44 40 34 Z" fill="#f1f5f9" stroke="#4ade80" stroke-width="2" />
        <circle cx="51" cy="36" r="5.5" fill="#0f172a" /><circle cx="69" cy="36" r="5.5" fill="#0f172a" />
        <circle cx="51" cy="36" r="2.2" fill="#4ade80" /><circle cx="69" cy="36" r="2.2" fill="#4ade80" />
        <line x1="55" y1="53" x2="55" y2="60" stroke="#334155" stroke-width="2" />
        <line x1="60" y1="53" x2="60" y2="60" stroke="#334155" stroke-width="2" />
        <line x1="65" y1="53" x2="65" y2="60" stroke="#334155" stroke-width="2" />
      `;
      break;
    case 'wolf_beast':
      artBody = `
        <circle cx="84" cy="20" r="12" fill="#fef08a" opacity="0.85" />
        <circle cx="89" cy="18" r="10" fill="${cDark}" />
        <path d="M34 62 L38 30 L32 14 L48 24 L62 24 L74 14 L70 32 L80 46 L68 54 L60 62 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round" />
        <circle cx="48" cy="36" r="3" fill="#fef08a" /><circle cx="63" cy="36" r="3" fill="#fef08a" />
        <polygon points="55,44 60,48 50,48" fill="#18181b" />
      `;
      break;
    case 'bat_vampire':
      artBody = `
        <path d="M60 32 C42 12 20 14 10 34 C22 32 30 38 34 48 C42 40 50 42 60 54 C70 42 78 40 86 48 C90 38 98 32 110 34 C100 14 78 12 60 32 Z" fill="url(#${g}_m)" stroke="#f5d0fe" stroke-width="1.8" stroke-linejoin="round" />
        <circle cx="53" cy="32" r="2.6" fill="#fef08a" /><circle cx="67" cy="32" r="2.6" fill="#fef08a" />
        <path d="M60 53 L64 62 A4 4 0 1 1 56 62 Z" fill="#ef4444" stroke="#fecaca" stroke-width="1.2" />
      `;
      break;
    case 'arcane_eye':
      artBody = `
        <ellipse cx="60" cy="36" rx="42" ry="22" fill="none" stroke="${cLight}" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.7" />
        <path d="M18 36 Q60 6 102 36 Q60 66 18 36 Z" fill="#f5f3ff" stroke="${cMid}" stroke-width="2.4" />
        <circle cx="60" cy="36" r="13" fill="url(#${g}_m)" />
        <ellipse cx="60" cy="36" rx="4.5" ry="10" fill="#0f051a" />
        <circle cx="55" cy="31" r="3" fill="#ffffff" />
      `;
      break;
    case 'gauntlet_cosmic':
      artBody = `
        <circle cx="60" cy="36" r="28" fill="#facc15" opacity="0.2" />
        <path d="M44 64 L42 32 L46 14 L53 14 L54 28 L57 11 L64 11 L65 28 L68 13 L75 13 L75 30 L81 24 L85 30 L76 48 L74 64 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round" />
        <circle cx="49" cy="35" r="3.4" fill="#a855f7" stroke="#fff" stroke-width="1" />
        <circle cx="57" cy="33" r="3.4" fill="#3b82f6" stroke="#fff" stroke-width="1" />
        <circle cx="65" cy="33" r="3.4" fill="#ef4444" stroke="#fff" stroke-width="1" />
        <circle cx="72" cy="36" r="3.4" fill="#f97316" stroke="#fff" stroke-width="1" />
        <circle cx="60" cy="45" r="4.6" fill="#fef08a" stroke="#fff" stroke-width="1.2" />
        <circle cx="76" cy="44" r="3.2" fill="#22c55e" stroke="#fff" stroke-width="1" />
      `;
      break;
    case 'hourglass_chrono':
      artBody = `
        <circle cx="60" cy="36" r="27" fill="none" stroke="#fde047" stroke-width="1.8" stroke-dasharray="6 4" opacity="0.7" />
        <rect x="40" y="10" width="40" height="5" rx="2" fill="#facc15" />
        <rect x="40" y="57" width="40" height="5" rx="2" fill="#facc15" />
        <path d="M44 15 L76 15 L63 36 L76 57 L44 57 L57 36 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round" />
        <polygon points="50,55 70,55 60,42" fill="#fef08a" />
        <polygon points="51,18 69,18 60,30" fill="#38bdf8" />
      `;
      break;
    case 'cyber_terminal':
      artBody = `
        <rect x="22" y="14" width="76" height="46" rx="7" fill="#091124" stroke="#22d3ee" stroke-width="2.2" />
        <line x1="22" y1="24" x2="98" y2="24" stroke="#22d3ee" stroke-width="1.3" opacity="0.7" />
        <circle cx="30" cy="19" r="2" fill="#f43f5e" /><circle cx="37" cy="19" r="2" fill="#facc15" /><circle cx="44" cy="19" r="2" fill="#4ade80" />
        <path d="M36 34 L46 41 L36 48 M54 48 L72 48" fill="none" stroke="#4ade80" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M78 33 L86 41 L78 49" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" />
      `;
      break;
    case 'duet_stars':
      artBody = `
        <path d="M18 52 Q54 20 96 18" fill="none" stroke="#fde047" stroke-width="3" stroke-linecap="round" opacity="0.7" />
        <path d="M24 60 Q64 38 102 42" fill="none" stroke="#f472b6" stroke-width="3" stroke-linecap="round" opacity="0.7" />
        <path d="M46 14 L51 27 L64 29 L54 38 L57 51 L46 44 L35 51 L38 38 L28 29 L41 27 Z" fill="#fef08a" stroke="#b45309" stroke-width="1.5" />
        <path d="M78 24 L82 34 L92 36 L84 43 L86 53 L78 48 L70 53 L72 43 L64 36 L74 34 Z" fill="#f472b6" stroke="#ffffff" stroke-width="1.5" />
      `;
      break;
    case 'spellbook_cue':
      artBody = `
        <path d="M24 22 Q42 16 60 24 Q78 16 96 22 L92 56 Q76 50 60 58 Q44 50 28 56 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round" />
        <line x1="60" y1="24" x2="60" y2="58" stroke="#fef08a" stroke-width="2" />
        <line x1="34" y1="32" x2="52" y2="35" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
        <line x1="34" y1="41" x2="52" y2="44" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
        <line x1="68" y1="35" x2="86" y2="32" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="60" cy="14" r="4" fill="#fef08a" />
      `;
      break;
    case 'power_flame':
      artBody = `
        <circle cx="60" cy="36" r="26" fill="#facc15" opacity="0.22" />
        <path d="M32 54 L26 24 L45 36 L60 12 L75 36 L94 24 L88 54 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round" />
        <rect x="32" y="53" width="56" height="8" rx="3" fill="#ca8a04" stroke="#fef08a" stroke-width="1.5" />
        <circle cx="60" cy="38" r="5" fill="#fef9c3" /><circle cx="44" cy="43" r="3" fill="#e879f9" /><circle cx="76" cy="43" r="3" fill="#38bdf8" />
      `;
      break;
    case 'shadow_contract':
      artBody = `
        <rect x="30" y="13" width="60" height="48" rx="6" fill="#2e1065" stroke="#c084fc" stroke-width="2" />
        <line x1="40" y1="24" x2="80" y2="24" stroke="#e9d5ff" stroke-width="2" stroke-linecap="round" />
        <line x1="40" y1="33" x2="72" y2="33" stroke="#e9d5ff" stroke-width="2" stroke-linecap="round" opacity="0.75" />
        <circle cx="76" cy="47" r="10" fill="#e11d48" stroke="#fef08a" stroke-width="2" />
        <path d="M76 41 L78 46 L83 47 L78 49 L76 53 L74 49 L69 47 L74 46 Z" fill="#fef08a" />
        <circle cx="42" cy="49" r="6" fill="#facc15" stroke="#78350f" stroke-width="1.4" />
      `;
      break;
    case 'boot_dive':
      artBody = `
        <path d="M18 14 L58 34 M26 10 L66 30" stroke="#fef08a" stroke-width="3" stroke-linecap="round" opacity="0.75" />
        <path d="M44 20 L66 14 L72 34 L94 40 L90 54 L54 46 Z" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round" />
        <circle cx="94" cy="54" r="9" fill="#facc15" opacity="0.55" />
        <path d="M84 56 L104 46 M86 62 L106 58" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
      `;
      break;
    default:
      artBody = `
        <circle cx="60" cy="36" r="20" fill="url(#${g}_m)" stroke="#ffffff" stroke-width="2" />
        <path d="M60 18 L65 31 L78 36 L65 41 L60 54 L55 41 L42 36 L55 31 Z" fill="#fef08a" />
      `;
      break;
  }

  return `
    <svg class="spire-card-art-svg ${mini ? 'is-mini' : ''}" viewBox="0 0 120 72" width="120" height="72" aria-hidden="true">
      <defs>
        <radialGradient id="${g}_bg" cx="50%" cy="38%" r="72%">
          <stop offset="0%" stop-color="${cMid}" stop-opacity="0.62" />
          <stop offset="100%" stop-color="${cDark}" stop-opacity="0.98" />
        </radialGradient>
        <linearGradient id="${g}_m" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${cLight}" />
          <stop offset="55%" stop-color="${cMid}" />
          <stop offset="100%" stop-color="${cAcc}" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="120" height="72" rx="7" fill="url(#${g}_bg)" />
      <path d="M-10 72 L42 0 L68 0 L18 72 Z" fill="#ffffff" opacity="0.06" />
      <circle cx="16" cy="14" r="1.5" fill="#fff" opacity="0.55" />
      <circle cx="104" cy="18" r="1.8" fill="#fef08a" opacity="0.65" />
      <circle cx="102" cy="58" r="1.4" fill="#fff" opacity="0.45" />
      ${isAoe ? `<ellipse cx="60" cy="38" rx="48" ry="26" fill="none" stroke="${cLight}" stroke-width="1.3" stroke-dasharray="6 4" opacity="0.45" />` : ''}
      ${artBody}
      ${upgraded ? `<g><circle cx="108" cy="12" r="7" fill="#16a34a" stroke="#bbf7d0" stroke-width="1.3" /><text x="108" y="16" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="900">+</text></g>` : ''}
      ${ench ? `<rect x="4" y="54" width="24" height="14" rx="5" fill="rgba(15,10,30,0.88)" stroke="#facc15" stroke-width="1.2" /><text x="16" y="64" text-anchor="middle" fill="#fef08a" font-size="9" font-weight="900">${ench.icon}</text>` : ''}
    </svg>`;
}

// =========================================================================
// ⚡ BIG SCANNABLE LIVE EFFECT CHIPS FOR INSTANT 0.2s CARD READABILITY
// =========================================================================
function getSpireCardEffectChips(def, inst = {}, combat = null, run = null) {
  const upg = Boolean(inst?.upgraded);
  const ench = inst?.enchantment ? getEnchantmentDef(inst.enchantment) : null;
  const alliesCount = (run?.party?.length || 1) + (combat?.summons?.length || 0);
  const chips = [];

  if (def.snapHalf) {
    chips.push({ cls: 'dmg', text: '✨ -35% ALL' });
  }

  let baseDmg = upg && def.upgDmg ? def.upgDmg : def.dmg || 0;
  if (baseDmg > 0) {
    if (def.coopBonusDmg) baseDmg += def.coopBonusDmg * Math.max(0, alliesCount - 1);
    if (ench?.bonusDmg) baseDmg += ench.bonusDmg;
    let liveDmg = baseDmg;
    if (combat) {
      liveDmg += combat.str || 0;
      if (!combat.firstAttackUsed && (run?.relics || []).includes('shadow_mask')) liveDmg += 8;
      if (combat.weak > 0) liveDmg = Math.round(liveDmg * 0.75);
    }
    const hits = def.hitsPerAlly ? alliesCount : 1;
    const modCls = combat && liveDmg > baseDmg ? ' is-boosted' : combat && liveDmg < baseDmg ? ' is-weakened' : '';
    const suffix = def.aoe ? ' ALL' : hits > 1 ? `×${hits}` : ' DMG';
    chips.push({ cls: `dmg${modCls}`, text: `⚔️ ${liveDmg}${suffix}` });
  }

  let blockGain = upg && def.upgBlock ? def.upgBlock : def.block || 0;
  if (def.coopBonusBlock) blockGain += def.coopBonusBlock * Math.max(0, alliesCount - 1);
  if (ench?.bonusBlock) blockGain += ench.bonusBlock;
  if (ench?.bonusTeamBlock) blockGain += ench.bonusTeamBlock * Math.min(4, alliesCount);
  if (blockGain > 0) {
    chips.push({ cls: 'blk', text: `🛡️ +${blockGain} BLK` });
  }
  if (def.stealBlock) {
    chips.push({ cls: 'blk', text: '🌀 STEAL' });
  }

  let healGain = upg && def.upgHeal ? def.upgHeal : def.heal || 0;
  if (def.id === 'ensemble_shieldwall') healGain += 2;
  if (healGain > 0) {
    chips.push({ cls: 'heal', text: `💖 +${healGain} HP` });
  }

  const poisonAmt = upg && def.upgPoison ? def.upgPoison : def.poison || 0;
  if (poisonAmt > 0) {
    chips.push({ cls: 'psn', text: `☠️ ${poisonAmt} PSN` });
  }

  let strGain = upg && def.upgStrength ? def.upgStrength : def.strength || 0;
  if (ench?.bonusStr && baseDmg === 0) strGain += ench.bonusStr;
  if (strGain > 0) {
    chips.push({ cls: 'pwr', text: `🔥 +${strGain} STR` });
  }

  if (def.vuln) chips.push({ cls: 'deb', text: `💥 VULN ${def.vuln}` });
  if (def.weak) chips.push({ cls: 'deb', text: `🌀 WEAK ${def.weak}` });
  const doomChipAmt = upg && def.upgDoom ? def.upgDoom : def.doom || 0;
  if (doomChipAmt > 0) chips.push({ cls: 'doom', text: `💀 +${doomChipAmt} DOOM` });

  if (def.maxEnergy) chips.push({ cls: 'nrg', text: `🌱 +${def.maxEnergy} MAX` });
  const eGainChip = upg && def.upgEnergy ? def.upgEnergy : def.energy || 0;
  if (eGainChip) chips.push({ cls: 'nrg', text: `⚡ +${eGainChip} MANA` });
  const drawN = (upg && def.upgDraw ? def.upgDraw : def.draw || 0) + (ench?.bonusDraw || 0);
  if (drawN > 0) chips.push({ cls: 'util', text: `🃏 +${drawN} DRAW` });

  if (def.orb) chips.push({ cls: 'util', text: def.orb === 'frost' ? '❄️ FROST' : '⚡ LIGHTNING' });
  if (def.summon) chips.push({ cls: 'util', text: `+${def.summon}` });
  if (def.goldGain) chips.push({ cls: 'pwr', text: `💰 +$${def.goldGain}` });
  if (def.selfDmg) chips.push({ cls: 'warn', text: `🩸 -${def.selfDmg} HP` });

  return chips;
}

// =========================================================================
// ✨ PERSISTENT NON-BLOCKING SLOW CARD-PLAY & ALLY ANIMATION ENGINE!
// Mounted on document.body (outside #modal-root) so fast card plays NEVER
// interrupt animations and animations NEVER block clicks or Xbox input!
// =========================================================================
function ensureSpireFxLayer() {
  if (typeof document === 'undefined' || !document.body) return null;
  let layer = document.getElementById('spire-play-fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'spire-play-fx-layer';
    layer.className = 'spire-play-fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  return layer;
}

function getArenaFlightGeometry(ev) {
  const isVirtualLandscape = typeof document !== 'undefined' && document.body?.classList.contains('velvet-virtual-landscape');
  let left = 0;
  let top = 0;
  let width = typeof window !== 'undefined' ? window.innerWidth : 1200;
  let height = typeof window !== 'undefined' ? window.innerHeight : 760;

  if (isVirtualLandscape) {
    width = typeof window !== 'undefined' ? window.innerHeight : 840;
    height = typeof window !== 'undefined' ? window.innerWidth : 400;
    left = width * 0.04;
    top = height * 0.1;
    width *= 0.92;
    height *= 0.8;
  } else if (typeof document !== 'undefined') {
    const arena = document.querySelector('#modal-root .sts2-arena') || document.querySelector('#modal-root .sts2-run-stage');
    if (arena) {
      const r = arena.getBoundingClientRect();
      if (r.width > 80 && r.height > 80) {
        left = r.left;
        top = r.top;
        width = r.width;
        height = r.height;
      }
    }
  }

  const lane = ((_flightLaneCounter++ % 4) - 1.5) * 18;
  let sx = left + width * 0.22;
  let sy = top + height * 0.88;
  let ex = left + width * 0.74;
  let ey = top + height * 0.44 + lane;

  if (ev.actorKind === 'p2') {
    sx = left + width * 0.36;
    sy = top + height * 0.9;
  } else if (ev.actorKind === 'ally') {
    sx = left + width * 0.30;
    sy = top + height * 0.56;
  } else if (ev.actorKind === 'enemy') {
    sx = left + width * 0.76;
    sy = top + height * 0.44 + lane;
    ex = left + width * 0.25;
    ey = top + height * 0.52 + lane * 0.4;
  }

  if (ev.targetKind === 'party' && ev.actorKind !== 'enemy') {
    ex = left + width * 0.26 + lane * 0.6;
    ey = top + height * 0.42 + lane * 0.5;
  } else if (!isVirtualLandscape && ev.actorKind !== 'enemy' && typeof document !== 'undefined') {
    const targetCard = document.querySelector(`#modal-root [data-spire-target="${ev.targetIdx ?? 0}"]`) || document.querySelector('#modal-root .sts2-enemy-card.is-targeted');
    if (targetCard) {
      const tr = targetCard.getBoundingClientRect();
      if (tr.width > 20 && tr.height > 20) {
        ex = tr.left + tr.width * 0.5 + lane * 0.4;
        ey = tr.top + tr.height * 0.46 + lane * 0.5;
      }
    }
  }

  const mx = (sx + ex) * 0.5 + (ev.targetKind === 'party' ? 38 : 0);
  const my = Math.min(sy, ey) - Math.max(46, height * 0.18) + lane * 0.4;
  return { sx, sy, mx, my, ex, ey };
}

function spawnSpireFxEvent(layer, ev) {
  if (!layer || !ev) return;
  // Cap active concurrent FX nodes so rapid spam stays silky 60fps
  while (layer.children.length > 22) {
    layer.firstChild?.remove();
  }

  const geom = getArenaFlightGeometry(ev);
  const isAlly = ev.actorKind === 'ally';
  const isEnemy = ev.actorKind === 'enemy';
  const delayMs = isEnemy
    ? Math.min(1300, (ev.staggerIdx || 0) * 360 + 220)
    : isAlly
    ? Math.min(1600, (ev.staggerIdx || 0) * 390)
    : 0;
  const durationMs = isEnemy ? 1150 : isAlly ? 1620 : 1480;

  const def = ev.cardId ? getSpireCardDef(ev.cardId) : null;
  const st = getSpireCardStyle(ev.cardType || def?.type || 'skill', def);
  const chipsHtml = (ev.chips || [])
    .map((ch) => `<span class="spire-fx-chip is-${esc(ch.kind || 'buff')}">${esc(ch.text)}</span>`)
    .join('');

  // 1. Floating slow-motion miniature illustrated card (or enemy strike banner!)
  const cardEl = document.createElement('div');
  cardEl.className = `spire-fx-flight ${isAlly ? 'is-ally' : isEnemy ? 'is-enemy' : ev.actorKind === 'p2' ? 'is-p2' : 'is-you'} ${st.typeCls}`;
  cardEl.style.setProperty('--sx', `${Math.round(geom.sx)}px`);
  cardEl.style.setProperty('--sy', `${Math.round(geom.sy)}px`);
  cardEl.style.setProperty('--mx', `${Math.round(geom.mx)}px`);
  cardEl.style.setProperty('--my', `${Math.round(geom.my)}px`);
  cardEl.style.setProperty('--ex', `${Math.round(geom.ex)}px`);
  cardEl.style.setProperty('--ey', `${Math.round(geom.ey)}px`);
  cardEl.style.setProperty('--fx-delay', `${delayMs}ms`);
  cardEl.style.setProperty('--fx-dur', `${durationMs}ms`);
  cardEl.style.setProperty('--card-bdr', st.border);
  cardEl.style.setProperty('--card-glow', st.glow);

  if (isEnemy) {
    cardEl.innerHTML = `
      <div class="spire-fx-actor-pill is-enemy">${esc(ev.actorBadge || '⚔️ ENEMY')}</div>
      <div class="spire-fx-enemy-badge">
        <span class="spire-fx-enemy-ico">${esc(ev.actorIcon || '⚔️')}</span>
        <strong>${esc(ev.cardName || 'Attack')}</strong>
        <div class="spire-fx-chips">${chipsHtml}</div>
      </div>`;
  } else {
    const artHtml = def ? renderSpireCardArtSvg(def, { upgraded: ev.upgraded, enchantment: ev.enchantment, mini: true }) : `<div style="font-size:1.5rem;">${esc(ev.cardIcon || '✨')}</div>`;
    cardEl.innerHTML = `
      <div class="spire-fx-actor-pill ${isAlly ? 'is-ally' : ev.actorKind === 'p2' ? 'is-p2' : 'is-you'}">${esc(ev.actorBadge || '⭐ PLAYED')}</div>
      <div class="spire-fx-mini-card" style="background:${st.bg};border-color:${st.border};">
        <span class="spire-fx-mini-cost">${ev.cost ?? 0}</span>
        <div class="spire-fx-mini-art">${artHtml}</div>
        <strong class="spire-fx-mini-name">${esc(ev.cardName || def?.name || 'Card')}</strong>
        <div class="spire-fx-chips">${chipsHtml}</div>
      </div>`;
  }
  layer.appendChild(cardEl);

  // 2. Impact visual burst & floating numbers at the target point!
  const impactKind =
    isEnemy
      ? (ev.hpLost > 0 ? 'dmg' : 'block')
      : ev.dmgDealt > 0
      ? 'dmg'
      : ev.blockGained > 0
      ? 'block'
      : ev.healGained > 0
      ? 'heal'
      : ev.poisonApplied > 0
      ? 'poison'
      : 'power';
  const impactDelay = delayMs + Math.round(durationMs * 0.56);
  const impactEl = document.createElement('div');
  impactEl.className = `spire-fx-impact is-${impactKind}`;
  impactEl.style.left = `${Math.round(geom.ex)}px`;
  impactEl.style.top = `${Math.round(geom.ey)}px`;
  impactEl.style.setProperty('--imp-delay', `${impactDelay}ms`);
  impactEl.innerHTML = `
    <span class="spire-fx-burst-ring"></span>
    <div class="spire-fx-pop-nums">${chipsHtml || `<span class="spire-fx-chip is-buff">${esc(ev.cardIcon || '✨')}</span>`}</div>
  `;
  layer.appendChild(impactEl);

  setTimeout(() => {
    cardEl.remove();
    impactEl.remove();
  }, delayMs + durationMs + 550);
}

function flushSpirePlayAnimations(run) {
  if (typeof document === 'undefined' || !run || !Array.isArray(run.recentAnimEvents)) return;
  const now = Date.now();
  if (_lastAnimRunId !== run.id) {
    _lastAnimRunId = run.id;
    // Ignore stale persisted events from older sessions (> 3s ago), only animate brand-new plays!
    const oldMax = run.recentAnimEvents
      .filter((e) => now - (e.ts || 0) > 3000)
      .reduce((m, e) => Math.max(m, e.seq || 0), 0);
    _lastDispatchedAnimSeq = oldMax;
  }

  const fresh = run.recentAnimEvents.filter((e) => (e.seq || 0) > _lastDispatchedAnimSeq && now - (e.ts || 0) < 6000);
  const highest = run.recentAnimEvents.reduce((m, e) => Math.max(m, e.seq || 0), _lastDispatchedAnimSeq);
  _lastDispatchedAnimSeq = highest;
  if (!fresh.length) return;

  const layer = ensureSpireFxLayer();
  if (!layer) return;

  // Launch on next animation frame so the freshly rendered .sts2-arena bounds are measured accurately!
  const runBatch = () => {
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && modalRoot.classList.contains('hidden')) return;
    fresh.forEach((ev) => spawnSpireFxEvent(layer, ev));
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(runBatch);
  else setTimeout(runBatch, 0);
}

// =========================================================================
// 🃏 UNIFIED CRYSTAL-CLEAR CARD COMPONENT (HAND · REWARD · SHOP · DECK FORGE)
// =========================================================================
function renderSpireCombatCardHtml(inst, { hi = 0, seatIdx = 0, isP1 = true, isDualHands = false, canAfford = true, lockedForXboxSolo = false, combat = null, run = null } = {}) {
  const snap = run?.balanceSnapshot || null;
  const def = getSpireCardDef(inst.cardId, snap);
  const st = getSpireCardStyle(def.type, def);
  const ench = inst.enchantment ? getEnchantmentDef(inst.enchantment) : null;
  const chips = getSpireCardEffectChips(def, inst, combat, run);
  const playable = canAfford && !lockedForXboxSolo;
  const costStateCls = !canAfford ? 'is-cant-afford' : def.cost === 0 ? 'is-free' : 'is-ready';
  const handLen = combat?.hands?.[seatIdx]?.hand?.length || 1;
  const mid = (handLen - 1) / 2;
  const tilt = Math.round((hi - mid) * 1.4);
  const balRev = inst.upgraded ? (def._balanceRevUpg || def._balanceRevBase || 0) : (def._balanceRevBase || 0);

  return `
    <button
      type="button"
      class="sts2-card spire-card ${st.typeCls} ${isDualHands ? 'is-compact' : ''} ${playable ? 'is-playable' : 'is-unplayable'}"
      data-spire-play-card="${esc(inst.uid)}"
      data-spire-hand-seat="${seatIdx}"
      data-spire-card-idx="${hi}"
      ${playable ? '' : 'disabled'}
      style="--card-bdr:${st.border};--card-glow:${st.glow};background:${st.bg};--card-tilt:${tilt}deg;"
      title="${esc(def.name)} (${def.cost} Mana) — ${esc(formatCardDesc(inst, snap))}"
    >
      <span class="sts2-card-cost spire-mana-orb ${costStateCls}" title="Mana Cost: ${def.cost}">
        <span class="spire-mana-val">${def.cost}</span>
        <span class="spire-mana-bolt">⚡</span>
      </span>
      <span class="sts2-card-key spire-hotkey-pill">${isP1 ? hi + 1 : `P2·${hi + 1}`}</span>
      <div class="spire-card-header" style="background:${st.headerBg};">
        <strong class="sts2-card-name spire-card-title">${esc(def.name)}${inst.upgraded ? '<span class="spire-upg-plus">+</span>' : ''}</strong>
      </div>
      <div class="spire-card-art-frame">
        ${renderSpireCardArtSvg(def, { upgraded: inst.upgraded, enchantment: inst.enchantment })}
      </div>
      <div class="spire-card-type-row">
        <span class="spire-type-pill ${st.typeCls}">${st.label}${ench ? ` · ${ench.icon}` : ''}${balRev > 0 ? ` · ⚖️v${balRev}` : ''}</span>
      </div>
      <div class="spire-effect-chips">
        ${chips.slice(0, 3).map((ch) => `<span class="spire-eff-chip is-${ch.cls}">${ch.text}</span>`).join('')}
      </div>
      <div class="sts2-card-desc spire-card-desc">${esc(formatCardDesc(inst, snap))}</div>
    </button>`;
}

// Adorable Hand-Crafted Inline SVG Kawaii Mascot Villains (9 Distinct Silhouettes Across All 4 Acts!)
function renderCuteSpireEnemySvg(foe, dead = false) {
  const name = String(foe?.name || '').toLowerCase();
  const isBoss = Boolean(foe?.isBoss) || /boss|baron|queen|king|empress|phantom|mogul|titan|lord|sovereign|heart|omega/.test(name);
  const style =
    foe?.artStyle ||
    (/heart|omega/.test(name) ? 'heart'
      : /dragon|hydra|leviathan|archfiend/.test(name) ? 'dragon'
      : /slime|gel/.test(name) ? 'slime'
      : /bot|mech|turret|core|inspector|quiz/.test(name) ? 'mech'
      : /vampire|noir|shadow|spear/.test(name) ? 'vampire'
      : /wraith|ghost|sorcerer|lunar|archon/.test(name) ? 'ghost'
      : /titan|colossus|sentinel|warden|heavy|snapos|vance/.test(name) ? 'titan'
      : /diva|siren|roulette|twin|paparazzi|critic|valkyrie|marionette/.test(name) ? 'diva'
      : 'imp');

  const lowHp = !dead && (foe?.hp || 0) / Math.max(1, foe?.maxHp || 1) < 0.48;
  const palettes = {
    heart: ['#ff85b3', '#be123c'],
    dragon: ['#fb923c', '#991b1b'],
    slime: ['#a3e635', '#15803d'],
    mech: ['#67e8f9', '#1d4ed8'],
    vampire: ['#f472b6', '#581c87'],
    ghost: ['#c4b5fd', '#4338ca'],
    titan: ['#fcd34d', '#b45309'],
    diva: ['#f9a8d4', '#db2777'],
    bouncer: ['#fda4af', '#9f1239'],
    imp: ['#d8b4fe', '#7e22ce']
  };
  const [rawA, rawB] = palettes[style] || palettes.imp;
  const colA = dead ? '#94a3b8' : isBoss && style !== 'heart' && style !== 'dragon' ? '#fda4af' : rawA;
  const colB = dead ? '#475569' : isBoss && style !== 'heart' && style !== 'dragon' ? '#be123c' : rawB;
  const uid = `sp_${Math.abs((foe?.name || 'e').split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7))}_${_spireSvgSeq++}`;

  // Distinct kawaii topper / body silhouette per monster archetype!
  let topper = '';
  let bodyShape = `<ellipse cx="38" cy="43" rx="24" ry="22" fill="url(#${uid})" stroke="#fff5fa" stroke-width="2.4" />`;

  if (style === 'heart') {
    topper = `<ellipse cx="38" cy="11" rx="14" ry="4" fill="none" stroke="#fde047" stroke-width="2.4" />
              <path d="M12 42 Q4 28 16 24 Q18 34 22 38 Z M64 42 Q72 28 60 24 Q58 34 54 38 Z" fill="#fef08a" stroke="#92400e" stroke-width="1.6" />`;
    bodyShape = `<path d="M38 64 C16 52 12 36 16 27 C20 18 32 19 38 28 C44 19 56 18 60 27 C64 36 60 52 38 64 Z" fill="url(#${uid})" stroke="#fff5fa" stroke-width="2.4" />`;
  } else if (style === 'dragon') {
    topper = `<path d="M16 40 Q4 24 14 18 L24 30 Z M60 40 Q72 24 62 18 L52 30 Z" fill="#fde047" stroke="#7c2d12" stroke-width="1.8" />
              <path d="M24 23 L19 10 L31 20 Z M52 23 L57 10 L45 20 Z" fill="#fef08a" stroke="#7c2d12" stroke-width="1.6" />`;
  } else if (style === 'slime') {
    topper = `<circle cx="24" cy="24" r="4" fill="rgba(255,255,255,0.6)" /><circle cx="52" cy="28" r="3" fill="rgba(255,255,255,0.5)" />`;
    bodyShape = `<path d="M13 54 Q11 24 38 21 Q65 24 63 54 Q61 65 38 65 Q15 65 13 54 Z" fill="url(#${uid})" stroke="#ecfccb" stroke-width="2.4" />`;
  } else if (style === 'mech') {
    topper = `<line x1="38" y1="20" x2="38" y2="10" stroke="#e2e8f0" stroke-width="2.6" /><circle cx="38" cy="9" r="4" fill="#fde047" stroke="#0f172a" stroke-width="1.4" />`;
    bodyShape = `<rect x="15" y="21" width="46" height="42" rx="12" fill="url(#${uid})" stroke="#e0f2fe" stroke-width="2.4" />`;
  } else if (style === 'ghost') {
    topper = `<circle cx="16" cy="22" r="2.5" fill="#fef08a" /><circle cx="60" cy="20" r="2" fill="#f0abfc" />`;
    bodyShape = `<path d="M16 58 L16 37 Q16 17 38 17 Q60 17 60 37 L60 58 Q53 65 47 58 Q42 65 38 58 Q33 65 28 58 Q22 65 16 58 Z" fill="url(#${uid})" stroke="#f5f3ff" stroke-width="2.4" />`;
  } else if (style === 'vampire') {
    topper = `<path d="M15 36 L10 12 L28 24 Z M61 36 L66 12 L48 24 Z" fill="#3b0764" stroke="#f9a8d4" stroke-width="1.8" />`;
  } else if (style === 'titan' || isBoss) {
    topper = `<path d="M22 23 L20 9 L31 17 L38 6 L45 17 L56 9 L54 23 Z" fill="#fde047" stroke="#92400e" stroke-width="2" stroke-linejoin="round" />`;
  } else {
    topper = `<path d="M18 32 L14 14 L30 22 Z" fill="url(#${uid})" stroke="#fff" stroke-width="2" stroke-linejoin="round" />
              <path d="M58 32 L62 14 L46 22 Z" fill="url(#${uid})" stroke="#fff" stroke-width="2" stroke-linejoin="round" />`;
  }

  return `
    <svg class="spire-kawaii-svg" viewBox="0 0 76 76" width="54" height="54" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="${colA}" />
          <stop offset="100%" stop-color="${colB}" />
        </radialGradient>
      </defs>
      <ellipse cx="38" cy="69" rx="19" ry="4.5" fill="rgba(0,0,0,0.38)" />
      ${topper}
      ${bodyShape}
      <ellipse cx="29" cy="30" rx="7.5" ry="3.8" transform="rotate(-18 29 30)" fill="rgba(255,255,255,0.38)" />
      <ellipse cx="22" cy="46" rx="4.4" ry="2.6" fill="rgba(255,140,185,0.72)" />
      <ellipse cx="54" cy="46" rx="4.4" ry="2.6" fill="rgba(255,140,185,0.72)" />
      ${
        dead
          ? `<path d="M25 38 L32 45 M32 38 L25 45 M44 38 L51 45 M51 38 L44 45" stroke="#1e0b24" stroke-width="2.6" stroke-linecap="round" />
             <path d="M33 52 Q38 48 43 52" fill="none" stroke="#1e0b24" stroke-width="2.2" stroke-linecap="round" />`
          : `<circle cx="29" cy="41" r="4.2" fill="#1c0820" />
             <circle cx="47" cy="41" r="4.2" fill="#1c0820" />
             <circle cx="27.6" cy="39.4" r="1.6" fill="#fff" />
             <circle cx="45.6" cy="39.4" r="1.6" fill="#fff" />
             <path d="M23 33 L33 36 M53 33 L43 36" stroke="#1c0820" stroke-width="2.2" stroke-linecap="round" />
             ${
               style === 'vampire'
                 ? `<path d="M32 49 Q38 53 44 49" fill="none" stroke="#1c0820" stroke-width="2" />
                    <path d="M34 50 L35.5 54 L37 50 M39 50 L40.5 54 L42 50" fill="#fff" />`
                 : `<path d="${lowHp ? 'M33 52 Q38 48 43 52' : 'M33 49 Q38 54 43 49'}" fill="none" stroke="#1c0820" stroke-width="2.2" stroke-linecap="round" />`
             }`
      }
      ${
        lowHp
          ? `<g transform="translate(50 28) rotate(28)"><rect x="-8" y="-3.5" width="16" height="7" rx="3" fill="#fde68a" stroke="#92400e" stroke-width="1.3" /></g>`
          : ''
      }
      ${style !== 'ghost' && style !== 'slime' ? `<path d="M31 60 L38 63 L45 60 L45 66 L38 63 L31 66 Z" fill="#fef08a" stroke="#92400e" stroke-width="1" />` : ''}
    </svg>`;
}

// =========================================================================
// 💬 SLAY THE SPIRE 2 INTERACTIVE STATUS / RELIC / INTENT TOOLTIP ENGINE
// Hover (Desktop) OR Click/Tap (Phone/Touch/Xbox) shows dark-slate StS2 card!
// =========================================================================
function renderStatusPipHtml({ cls = '', icon = '✨', label = '', title = '', desc = '', tone = 'gold' } = {}) {
  return `<span class="sts2-stat-pip ${cls} is-tip-trigger" tabindex="0" role="button" data-sts2-tip-title="${esc(title)}" data-sts2-tip-icon="${esc(icon)}" data-sts2-tip-desc="${esc(desc)}" data-sts2-tip-tone="${esc(tone)}">${icon}${label ? `<span>${esc(label)}</span>` : ''}</span>`;
}

function formatSts2TooltipDesc(raw = '') {
  return esc(raw).replace(/\[\[([^\]]+)\]\]/g, '<strong class="sts2-tip-num">$1</strong>');
}

function ensureSts2TooltipEl() {
  if (typeof document === 'undefined' || !document.body) return null;
  let el = document.getElementById('sts2-status-tooltip');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sts2-status-tooltip';
    el.className = 'sts2-status-tooltip hidden';
    el.setAttribute('role', 'tooltip');
    document.body.appendChild(el);
  }
  return el;
}

let _pinnedTipTrigger = null;

export function hideSpireStatusTooltip() {
  _pinnedTipTrigger = null;
  if (typeof document === 'undefined') return;
  const el = document.getElementById('sts2-status-tooltip');
  if (el) {
    el.classList.add('hidden');
    el.classList.remove('is-pinned');
  }
}

function showSpireStatusTooltipFor(triggerEl, { pinned = false } = {}) {
  if (!triggerEl) return;
  const tip = ensureSts2TooltipEl();
  if (!tip) return;
  const title = triggerEl.getAttribute('data-sts2-tip-title') || '';
  const icon = triggerEl.getAttribute('data-sts2-tip-icon') || '';
  const desc = triggerEl.getAttribute('data-sts2-tip-desc') || '';
  const tone = triggerEl.getAttribute('data-sts2-tip-tone') || 'gold';
  if (!title && !desc) return;
  tip.setAttribute('data-tone', tone);
  tip.innerHTML = `
    <div class="sts2-tip-head">
      <span class="sts2-tip-title">${esc(title)}</span>
      ${icon ? `<span class="sts2-tip-ico">${esc(icon)}</span>` : ''}
    </div>
    <div class="sts2-tip-body">${formatSts2TooltipDesc(desc)}</div>
  `;
  tip.classList.remove('hidden');
  tip.classList.toggle('is-pinned', Boolean(pinned));
  if (pinned) _pinnedTipTrigger = triggerEl;

  // Position smoothly beside trigger, clamped inside viewport!
  const tr = triggerEl.getBoundingClientRect();
  const tw = tip.offsetWidth || 240;
  const th = tip.offsetHeight || 74;
  const vw = window.innerWidth || 1200;
  const vh = window.innerHeight || 760;
  let left = tr.left - tw - 12;
  if (left < 10) {
    left = tr.right + 12;
    if (left + tw > vw - 10) {
      left = Math.max(10, Math.min(vw - tw - 10, tr.left + tr.width * 0.5 - tw * 0.5));
    }
  }
  let top = tr.top + tr.height * 0.5 - th * 0.5;
  if (top < 10) top = 10;
  if (top + th > vh - 10) top = Math.max(10, vh - th - 10);
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
}

let _spireTipBoundRoot = null;
let _spireTipCleanup = null;

export function bindSpireStatusTooltips(container) {
  if (!container || typeof document === 'undefined') return;
  if (_spireTipBoundRoot === container && _spireTipCleanup) return;
  if (_spireTipCleanup) {
    _spireTipCleanup();
    _spireTipCleanup = null;
  }
  const onOver = (e) => {
    const trig = e.target?.closest?.('[data-sts2-tip-title]');
    if (!trig || !container.contains(trig)) return;
    if (_pinnedTipTrigger && _pinnedTipTrigger !== trig) return;
    showSpireStatusTooltipFor(trig, { pinned: false });
  };
  const onOut = (e) => {
    const trig = e.target?.closest?.('[data-sts2-tip-title]');
    if (!trig) return;
    if (_pinnedTipTrigger) return;
    const rel = e.relatedTarget?.closest?.('[data-sts2-tip-title]');
    if (rel && container.contains(rel)) return;
    hideSpireStatusTooltip();
  };
  const onClick = (e) => {
    const trig = e.target?.closest?.('[data-sts2-tip-title]');
    if (trig && container.contains(trig)) {
      // Allow actual actionable buttons (like Potions) to still click normally; status pips & relics toggle tooltip without triggering parent target clicks!
      if (!trig.hasAttribute('data-spire-use-potion')) {
        e.preventDefault();
        e.stopPropagation();
      }
      if (_pinnedTipTrigger === trig) {
        hideSpireStatusTooltip();
      } else {
        showSpireStatusTooltipFor(trig, { pinned: true });
      }
      return;
    }
    if (_pinnedTipTrigger) hideSpireStatusTooltip();
  };
  const onDocPointer = (e) => {
    if (!_pinnedTipTrigger) return;
    if (e.target?.closest?.('[data-sts2-tip-title]') || e.target?.closest?.('#sts2-status-tooltip')) return;
    hideSpireStatusTooltip();
  };
  container.addEventListener('mouseover', onOver);
  container.addEventListener('mouseout', onOut);
  container.addEventListener('focusin', onOver);
  container.addEventListener('focusout', onOut);
  container.addEventListener('click', onClick, true);
  document.addEventListener('pointerdown', onDocPointer);
  _spireTipBoundRoot = container;
  _spireTipCleanup = () => {
    container.removeEventListener('mouseover', onOver);
    container.removeEventListener('mouseout', onOut);
    container.removeEventListener('focusin', onOver);
    container.removeEventListener('focusout', onOut);
    container.removeEventListener('click', onClick, true);
    document.removeEventListener('pointerdown', onDocPointer);
    _spireTipBoundRoot = null;
    hideSpireStatusTooltip();
  };
}

function renderRunTopHud(run) {
  const partyHp = run.partyHp ?? run.hp ?? 0;
  const partyMaxHp = run.partyMaxHp ?? run.maxHp ?? 1;
  const partyBlock = run.combat ? (run.combat.partyBlock ?? run.combat.block ?? 0) : 0;
  const hpPct = Math.max(0, Math.min(100, Math.round((partyHp / Math.max(1, partyMaxHp)) * 100)));
  const relicCounts = [];
  const relicCountMap = new Map();
  (run.relics || []).forEach((rid) => {
    if (relicCountMap.has(rid)) {
      relicCountMap.get(rid).count += 1;
    } else {
      const entry = { rid, count: 1 };
      relicCountMap.set(rid, entry);
      relicCounts.push(entry);
    }
  });
  const relicsHtml = relicCounts
    .map(({ rid, count }) => {
      const r = getSpireRelicDef(rid);
      const stackTag = count > 1 ? ` ×${count}` : '';
      const rRev = getSpireRelicRev(rid, run.balanceSnapshot);
      const rMult = getSpireRelicPotencyMult(rid, run.balanceSnapshot);
      const balHint = rRev > 0 ? ` [⚖️ v${rRev}: ${Math.round(rMult * 100)}% potency]` : '';
      return `<span class="sts2-relic-pip is-tip-trigger" tabindex="0" role="button" data-sts2-tip-title="${esc(r.name + stackTag)}" data-sts2-tip-icon="${esc(r.icon)}" data-sts2-tip-desc="${esc(r.desc + balHint)}" data-sts2-tip-tone="gold">${r.icon}${count > 1 ? `<sup style="font-size:0.62rem;font-weight:900;color:#fde047;margin-left:1px;">×${count}</sup>` : ''}</span>`;
    })
    .join('');

  const potions = Array.isArray(run.potions) ? run.potions : [];
  const inCombat = run.status === 'combat';
  const potionsHtml = potions.length
    ? potions
        .map((pid, i) => {
          const p = getSpirePotionDef(pid);
          return `<button type="button" class="sts2-potion-slot is-full is-tip-trigger" ${inCombat ? `data-spire-use-potion="${i}"` : 'disabled'} data-sts2-tip-title="${esc(p.name)}" data-sts2-tip-icon="${esc(p.icon)}" data-sts2-tip-desc="${esc(p.desc)}" data-sts2-tip-tone="emerald">${p.icon}</button>`;
        })
        .join('')
    : `<span class="sts2-potion-slot is-empty" title="Unlimited Potion Belt — Earn or Buy Potions!">◌</span>`;

  const activeFloorIdx = Math.min(Math.max(0, (run.floor || 0)), Math.max(0, (run.map?.length || 1) - 1));
  const curActNum = run.combat?.act || run.map?.[activeFloorIdx]?.act || Math.min(4, Math.floor((run.floor || 0) / 5) + 1);
  const actMeta = getSpireActMeta(curActNum);
  const voicesOn = Boolean(voice.enabled);
  const musicOn = Boolean(zimmerOrchestra.enabled || audio.ambienceOn);

  return `
    <div class="sts2-hud-stack">
      <div class="sts2-top-bar">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-gold" style="font-size:0.7rem;" title="${esc(actMeta.name)}">🗼 Act ${actMeta.roman} · F${run.floor}/${run.maxFloors}</span>
          <span class="tag ${hpPct <= 30 ? 'tag-crimson' : 'tag-emerald'}" style="font-size:0.7rem;" title="Unified Shared Party HP">❤️ <strong>${partyHp}/${partyMaxHp}</strong></span>
          ${inCombat ? `<span class="tag spire-hud-block-tag ${partyBlock > 0 ? 'has-block' : ''}" style="font-size:0.7rem;" title="Unified Shared Party Block">🛡️ <strong>${partyBlock}</strong></span>` : ''}
          <span class="tag tag-gold" style="font-size:0.7rem;">💰 <strong>${run.gold}</strong></span>
          ${inCombat ? '' : `<div class="sts2-potion-belt" title="Unlimited Potion Belt (${potions.length} carried)">${potionsHtml}<span class="sts2-inf-chip">∞</span></div>`}
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;padding-right:108px;">
          <button type="button" class="btn ${voicesOn ? 'btn-gold' : 'btn-ghost'} btn-xs" data-spire-toggle-voices title="Toggle Character Voices">${voicesOn ? '🔊 Voices' : '🔇 Voices'}</button>
          <button type="button" class="btn ${musicOn ? 'btn-gold' : 'btn-ghost'} btn-xs" data-spire-toggle-music title="Toggle Music & Soundtrack">${musicOn ? '🎻 Music' : '🎵 Off'}</button>
          <button type="button" class="btn btn-ghost btn-xs" data-open-balance-lab="spire" title="Open Versioned Stats & Auto-Balance Lab (Locked to Patch v${run.balanceSnapshot?.patchVersion || 0} for this run!)">📊 v${run.balanceSnapshot?.patchVersion || 0}</button>
          <button class="btn btn-ghost btn-xs" data-close-modal style="display:none;" aria-hidden="true">✕</button>
        </div>
      </div>
      ${
        relicCounts.length
          ? `<div class="sts2-relic-strip">
              <div class="sts2-relic-tray">${relicsHtml}</div>
              <span class="sts2-relic-count-pill" title="Unlimited Relics — stack as many relics as you collect!">✦ ${run.relics.length} Relics ∞</span>
            </div>`
          : ''
      }
    </div>
  `;
}

// =========================================================================
// MAIN SPIRE MODAL ROUTER (2P CO-OP 29-HERO LOBBY vs SLAY THE SPIRE 2 STAGE!)
// =========================================================================
export function renderSpireModal(state, { lobbyTab = 'party', pickingSeat = 0, leaderboards = null } = {}) {
  const sm = ensureSpireState(state);
  const run = state.spireRun;
  if (run) {
    ensureSpireRunUpToDate(run);
    flushSpirePlayAnimations(run);
  }
  const trial = getTrialConfig(getActiveTrialMode(state));
  const dev = getDeviceProfile();

  // If no active run -> render Slay the Spire 2 Standard 2-Player Co-Op Hero Select Lobby!
  if (!run) {
    const deckCounts = {};
    sm.customDeck.forEach((cid) => {
      deckCounts[cid] = (deckCounts[cid] || 0) + 1;
    });
    const seatIdx = Math.max(0, Math.min(sm.partyConfig.length - 1, Number(pickingSeat) || 0));
    const spireLobbyComboKey = (sm.partyConfig || []).map((m) => m.heroClassId || 'knight').join('+');
    const spireLobbyComboLabel = (sm.partyConfig || [])
      .map((m) => {
        if (m.heroClassId === 'random') return '🎲 Random Hero';
        const hc = getKawaiiHeroClass(m.heroClassId || 'knight');
        return `${hc.icon} ${hc.name}`;
      })
      .join(' + ');
    const spireComboMmr = getTaskMmrEntry(state, 'velvet_spire', null, null, {
      comboKey: spireLobbyComboKey,
      comboLabel: spireLobbyComboLabel
    });

    const spirePartyCtx = getActivePartyContext(state);
    const spirePartnerPill = spirePartyCtx.hasHumanPartner
      ? `<span class="tag tag-emerald" style="font-size:0.68rem;">🌐 Online Party ${esc(spirePartyCtx.formatLabel)}</span>`
      : renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally' });

    return `
      <div class="modal-card mg-cute-stage sts2-lobby-modal" style="max-width:1120px;border-color:rgba(240,184,91,0.72);background:linear-gradient(158deg, rgba(20,16,32,0.99), rgba(10,8,18,0.99));">
        <div class="between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap;padding-right:112px;">
          <div>
            <div class="row" style="gap:6px;flex-wrap:wrap;">
              <span class="tag tag-gold">🃏 SLAY THE SPIRE 2 · 4 ACTS (20 FLOORS)</span>
              <span class="tag tag-emerald">💖 Shared Party HP &amp; 🛡️ Block</span>
              <span class="tag tag-violet" title="Independent MMR for this exact Class Combination on ${esc(spireComboMmr.deviceLabel)}">${esc(spireComboMmr.deviceIcon)} ${esc(spireLobbyComboLabel)}: <strong>${spireComboMmr.mmr} MMR</strong> (${spireComboMmr.rank.icon} ${esc(spireComboMmr.rank.label)})</span>
              <span class="tag ${trial.cls}">${trial.icon} ${esc(trial.label)}</span>
            </div>
            <h2 style="margin-top:4px;font-size:clamp(1rem,2.4vw,1.35rem);">Choose Your Co-Op Kawaii Heroes (${KAWAII_HERO_CLASSES.length} Classes!)</h2>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${spirePartnerPill}
            <button type="button" class="btn btn-ghost btn-xs" data-open-balance-lab="spire" title="Inspect versioned card, relic, enemy & hero stats and ultra-slow auto-rebalance log!">📊 Balance Lab</button>
            <button class="btn btn-ghost btn-xs" data-open-leaderboard="velvet_spire">🏆 Ranks</button>
            <button class="btn btn-ghost btn-sm" data-close-modal style="display:none;" aria-hidden="true">✕</button>
          </div>
        </div>

        <!-- Big Launch & Mode Bar -->
        <div class="mini-card between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap;border-color:var(--gold);background:rgba(44,24,38,0.75);padding:8px 12px;">
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <button class="btn ${sm.partyConfig.length === 2 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-spire-fill-squad="2">👥 2P Co-Op (Standard)</button>
            <button class="btn ${sm.partyConfig.length === 1 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-spire-fill-squad="1">1P Solo</button>
            <button class="btn ${sm.partyConfig.length === 4 ? 'btn-gold' : 'btn-ghost'} btn-xs" data-spire-fill-squad="4">4P Raid</button>
            <span class="tag" style="font-size:0.68rem;">Wins: <strong>${sm.victories}</strong> · Best: <strong>F${sm.bestFloor}/20</strong></span>
          </div>
          <button class="btn btn-gold" data-spire-start-run style="font-weight:900;padding:8px 18px;">
            ⚔️ START ${sm.partyConfig.length}P CO-OP SPIRE RUN ⟶
          </button>
        </div>

        ${spirePartyCtx.isAiAllyMode ? `<div style="margin-bottom:10px;">${renderAiFlirtBannerCardHtml({ mode: 'select', compact: true })}</div>` : ''}

        <!-- Lobby Sub-Tabs -->
        <div class="row" style="gap:6px;margin-bottom:10px;flex-wrap:wrap;">
          <button class="btn ${lobbyTab === 'party' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-spire-lobby-tab="party">✨ ${KAWAII_HERO_CLASSES.length} Kawaii Heroes (${sm.partyConfig.length}P)</button>
          <button class="btn ${lobbyTab === 'deck' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-spire-lobby-tab="deck">🃏 Bonus Deck (${sm.customDeck.length})</button>
          <button class="btn ${lobbyTab === 'history' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-spire-lobby-tab="history">📜 Runs (${sm.runHistory.length})</button>
        </div>

        ${
          lobbyTab === 'party'
            ? renderPartyBuilderTab(sm, seatIdx, state, spireLobbyComboKey, leaderboards)
            : lobbyTab === 'deck'
            ? renderDeckForgeTab(sm, deckCounts)
            : renderRunHistoryTab(sm)
        }
      </div>
    `;
  }

  // Active Run Screen — Authentic Slay the Spire 2 Co-Op Full-Stage Frame!
  return `
    <div class="modal-card mg-cute-stage sts2-run-stage" data-sts2-active-run="1">
      ${renderRunTopHud(run)}

      ${
        run.status === 'map'
          ? renderSpireMapView(run)
          : run.status === 'combat'
          ? renderSpireCombatView(run, dev)
          : run.status === 'reward'
          ? renderSpireRewardView(run)
          : run.status === 'campfire'
          ? renderSpireCampfireView(run)
          : run.status === 'shop'
          ? renderSpireShopView(run)
          : run.status === 'event'
          ? renderSpireEventView(run)
          : renderSpireEndScreen(run)
      }
    </div>
  `;
}

function renderPartyBuilderTab(sm, pickingSeat = 0, state = null, activeComboKey = '', leaderboards = null) {
  const activeSeatHeroId = sm.partyConfig[pickingSeat]?.heroClassId || 'tigreon';
  const activeCls =
    activeSeatHeroId === 'random'
      ? { id: 'random', icon: '🎲', name: 'Random Hero', role: 'Mystery Champion', badgeCol: '#fde047' }
      : getKawaiiHeroClass(activeSeatHeroId);
  const topSpireCombos = state ? getTaskComboMmrList(state, 'velvet_spire', null, null).slice(0, 3) : [];
  const globalSpireCombos = getGlobalTopComboMmrList(state, 'velvet_spire', leaderboards, { limit: 3 });
  const isRandP1 = sm.partyConfig[0]?.heroClassId === 'random';
  const isRandP2 = sm.partyConfig[1]?.heroClassId === 'random';
  const isRandCur = activeSeatHeroId === 'random';
  return `
    <div class="stack" style="gap:10px;">
      <!-- P1 & P2 Co-Op Active Hero Showcase Cards -->
      <div class="sts2-coop-seats-grid">
        ${sm.partyConfig
          .map((seat, idx) => {
            const isRandSeat = seat.heroClassId === 'random';
            const cls = isRandSeat
              ? { id: 'random', icon: '🎲', name: 'Random Hero', role: 'Fresh Random Each Run & Requeue!', maxHp: '?', badgeCol: '#fde047', relic: { icon: '🎲', name: 'Mystery Relic', desc: 'Rolls a brand-new hero, starting cards & relic on every Spire run and Requeue!' }, spireCards: [] }
              : getKawaiiHeroClass(seat.heroClassId);
            const b = controlBadge(seat.control);
            const isPicking = idx === pickingSeat;
            return `
              <div class="sts2-seat-card ${isPicking ? 'is-picking' : ''}" data-spire-select-seat="${idx}" style="--hero-col:${cls.badgeCol};">
                <div class="row" style="gap:10px;align-items:center;">
                  <div style="flex-shrink:0;">${isRandSeat ? '<div style="width:64px;height:64px;border-radius:14px;display:grid;place-items:center;font-size:2rem;background:radial-gradient(circle at 30% 25%, #facc15, #581c87 86%);border:2px solid #fde047;">🎲</div>' : renderKawaiiHeroSvg(cls.id, { size: 64, active: isPicking })}</div>
                  <div style="min-width:0;flex:1;">
                    <div class="between" style="gap:4px;">
                      <span class="tag ${idx === 0 ? 'tag-gold' : 'tag-crimson'}" style="font-size:0.62rem;">${idx === 0 ? '🎮 PLAYER 1' : idx === 1 ? '💎 PLAYER 2 CO-OP' : `🤝 ALLY ${idx + 1}`}</span>
                      <div class="row" style="gap:4px;">
                        <button type="button" class="btn ${isRandSeat ? 'btn-gold' : 'btn-ghost'} btn-xs" data-spire-pick-hero="random" data-spire-seat="${idx}" style="font-size:0.62rem;padding:2px 6px;" title="Roll a fresh Random hero for this seat every run &amp; requeue!">${isRandSeat ? '🎲 Random ✓' : '🎲 Random'}</button>
                        <button type="button" class="btn btn-ghost btn-xs" data-spire-cycle-seat="${idx}" style="font-size:0.62rem;padding:2px 6px;">${b.txt} ↻</button>
                      </div>
                    </div>
                    <strong style="font-size:0.96rem;color:#fff7fb;display:block;margin-top:2px;">${cls.icon} ${esc(cls.name)} <span style="font-size:0.7rem;color:${cls.badgeCol};">(${esc(cls.role)}${isRandSeat ? '' : ` · ❤️${cls.maxHp}`})</span></strong>
                    <div style="font-size:0.68rem;color:#cbd5e1;margin-top:2px;">
                      ${cls.relic.icon} <strong>${esc(cls.relic.name)}:</strong> ${esc(cls.relic.desc)}
                    </div>
                  </div>
                </div>
                <div class="row" style="gap:4px;flex-wrap:wrap;margin-top:6px;">
                  ${(cls.spireCards || []).map((c) => {
                    const cst = getSpireCardStyle(c.type, c);
                    return `<span class="tag" style="font-size:0.6rem;padding:2px 6px;border-color:${cst.border}99;background:${cst.border}22;">⚡${c.cost} ${c.icon} ${esc(c.name)}</span>`;
                  }).join('')}
                </div>
              </div>`;
          })
          .join('')}
      </div>

      <!-- All 29 Adorable Kawaii Hero Classes Picker -->
      <div class="mini-card stack" style="gap:6px;padding:9px 10px;background:rgba(14,10,24,0.86);">
        <div class="between" style="flex-wrap:wrap;gap:6px;">
          <strong style="font-size:0.8rem;color:#fef08a;">
            🌸 Pick Hero for <span style="color:#9cf5d2;">${pickingSeat === 0 ? '🎮 PLAYER 1' : `💎 PLAYER ${pickingSeat + 1}`}</span> (Currently: ${activeCls.icon} ${esc(activeCls.name)})
          </strong>
          <span class="dim" style="font-size:0.68rem;">Both heroes unite into ONE Shared Party HP &amp; Block pool!</span>
        </div>
        <div class="lobby-select-with-top3">
          <div class="sts2-hero-picker-grid">
            <button type="button" class="sts2-hero-tile ${isRandCur ? 'is-selected' : ''}" data-spire-pick-hero="random" data-spire-seat="${pickingSeat}" style="--hero-col:#fde047;border-color:rgba(250,204,21,0.65);background:linear-gradient(135deg, rgba(88,28,135,0.55), rgba(30,58,138,0.45));">
              <div style="width:42px;height:42px;border-radius:10px;display:grid;place-items:center;font-size:1.4rem;background:radial-gradient(circle at 30% 25%, #facc15, #581c87 86%);flex-shrink:0;">🎲</div>
              <div style="min-width:0;text-align:left;flex:1;">
                <div style="font-weight:900;font-size:0.74rem;color:#fef08a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🎲 Random Hero</div>
                <div style="font-size:0.58rem;color:#bae6fd;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">New each run &amp; requeue!</div>
              </div>
              ${isRandP1 ? '<span class="sts2-seat-dot p1">P1</span>' : ''}${isRandP2 ? '<span class="sts2-seat-dot p2">P2</span>' : ''}
            </button>
            ${KAWAII_HERO_CLASSES.map((h) => {
              const isP1 = sm.partyConfig[0]?.heroClassId === h.id;
              const isP2 = sm.partyConfig[1]?.heroClassId === h.id;
              const isCur = sm.partyConfig[pickingSeat]?.heroClassId === h.id;
              return `
                <button type="button" class="sts2-hero-tile ${isCur ? 'is-selected' : ''}" data-spire-pick-hero="${esc(h.id)}" data-spire-seat="${pickingSeat}" style="--hero-col:${h.badgeCol};">
                  ${renderKawaiiHeroSvg(h.id, { size: 42, active: isCur })}
                  <div style="min-width:0;text-align:left;flex:1;">
                    <div style="font-weight:900;font-size:0.74rem;color:#fff7fb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(h.name)}</div>
                    <div style="font-size:0.58rem;color:${h.badgeCol};font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(h.role)}</div>
                  </div>
                  ${isP1 ? '<span class="sts2-seat-dot p1">P1</span>' : ''}${isP2 ? '<span class="sts2-seat-dot p2">P2</span>' : ''}
                </button>`;
            }).join('')}
          </div>
          ${renderTopComboMmrSidebarHtml({
            combos: topSpireCombos,
            globalCombos: globalSpireCombos,
            activeComboKey,
            dataAttr: 'data-spire-top-combo',
            fallbackCombos: [
              { comboKey: 'knight+priest', comboLabel: '⚔️ Knight + ✨ Priest', mmr: 1000 },
              { comboKey: 'freder_seric+druid', comboLabel: '👑🌲 Freder Seric + 🌿 Druid', mmr: 1000 },
              { comboKey: 'defect+ninja', comboLabel: '⚡ Defect + 🥷 Ninja', mmr: 1000 }
            ]
          })}
        </div>
      </div>
    </div>
  `;
}

function renderDeckForgeTab(sm, deckCounts) {
  const liveSnap = createSpireBalanceSnapshot();
  return `
    <div class="stack" style="gap:12px;">
      <!-- 4 Archetype Presets -->
      <div class="grid-4" style="gap:8px;">
        ${STARTER_DECK_PRESETS.map(
          (p) => `
          <button class="btn ${sm.presetId === p.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-spire-preset="${esc(p.id)}" style="flex-direction:column;align-items:flex-start;text-align:left;padding:8px 10px;height:auto;">
            <span style="font-size:0.8rem;font-weight:700;">${p.icon} ${esc(p.name)}</span>
            <span style="font-size:0.66rem;opacity:0.84;font-weight:400;margin-top:2px;">${esc(p.desc)}</span>
          </button>`
        ).join('')}
      </div>

      <!-- Current Deck Chips -->
      <div class="mini-card stack" style="gap:6px;border-color:rgba(240,184,91,0.45);">
        <div class="between">
          <strong style="color:var(--gold-soft);font-size:0.84rem;">🃏 Your Starter Deck (${sm.customDeck.length} / 16 Cards · Min 8)</strong>
          <span class="dim" style="font-size:0.72rem;">Click any card below to remove 1 copy</span>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          ${Object.entries(deckCounts)
            .map(([cid, cnt]) => {
              const def = getSpireCardDef(cid);
              return `<button class="btn btn-ghost btn-xs" data-spire-deck-remove="${esc(cid)}" style="border-color:${cardStyleForType(def.type, def).border}88;">${def.icon} ${esc(def.name)} ×${cnt} ✕</button>`;
            })
            .join('')}
        </div>
      </div>

      <!-- Full Illustrated Card Library to Add -->
      <div class="grid-3" style="gap:8px;padding-right:4px;">
        ${SPIRE_CARDS.map((rawC) => {
          const c = getSpireCardDef(rawC.id, liveSnap);
          const st = getSpireCardStyle(c.type, c);
          const owned = deckCounts[c.id] || 0;
          const chips = getSpireCardEffectChips(c, {});
          return `
            <div class="mini-card spire-library-card ${st.typeCls} stack" style="gap:5px;padding:8px;border-color:${st.border};background:${st.bg};">
              <div class="between" style="gap:4px;align-items:center;">
                <span class="spire-mana-pill ${c.cost === 0 ? 'is-free' : ''}">⚡${c.cost}</span>
                <strong style="font-size:0.78rem;color:#fff6f9;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.name)}</strong>
                <span class="spire-type-pill ${st.typeCls}">${st.shortLabel}${c._balanceRevBase > 0 ? ` ⚖️v${c._balanceRevBase}` : ''}</span>
              </div>
              <div class="spire-card-art-frame is-wide">
                ${renderSpireCardArtSvg(c)}
              </div>
              <div class="spire-effect-chips">
                ${chips.slice(0, 3).map((ch) => `<span class="spire-eff-chip is-${ch.cls}">${ch.text}</span>`).join('')}
              </div>
              <div style="font-size:0.69rem;color:#e9d6e4;line-height:1.3;">${esc(formatCardDesc(c, liveSnap))}</div>
              <div class="between" style="margin-top:auto;padding-top:4px;">
                <span class="dim" style="font-size:0.68rem;">In Deck: <strong>${owned}</strong></span>
                <button class="btn btn-gold btn-xs" data-spire-deck-add="${esc(c.id)}">+ Add</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

function renderRunHistoryTab(sm) {
  if (!sm.runHistory.length) {
    return `<div class="mini-card" style="text-align:center;padding:24px;">No completed Spire runs yet — build your deck &amp; squad and climb Floor 1!</div>`;
  }
  return `
    <div class="stack" style="gap:8px;">
      ${sm.runHistory
        .map(
          (h) => `
          <div class="mini-card between" style="border-color:${h.won ? 'var(--gold)' : 'rgba(224,66,101,0.45)'};">
            <div class="row" style="gap:8px;">
              <span class="tag ${h.won ? 'tag-gold' : 'tag-crimson'}">${h.won ? '👑 VICTORY' : '💀 DEFEAT'}</span>
              <strong>Floor ${h.floor} / ${h.maxFloors || 20}</strong>
              <span class="dim" style="font-size:0.78rem;">Week ${h.week} · ${h.partySize}P Squad · Score ${h.pct}%</span>
            </div>
            <div class="row" style="gap:6px;">
              <span class="tag tag-emerald">+$${h.cashPayout} Cash</span>
              ${h.conscienceNet ? `<span class="tag ${h.conscienceNet > 0 ? 'tag-emerald' : 'tag-crimson'}">⚖️ ${h.conscienceNet > 0 ? '+' : ''}${h.conscienceNet}</span>` : ''}
            </div>
          </div>`
        )
        .join('')}
    </div>
  `;
}

function renderSpireMapView(run) {
  const floors = Array.isArray(run.map) ? run.map : [];
  const totalFloors = floors.length || 20;
  const visitedSet = new Set(Array.isArray(run.visitedNodeIds) ? run.visitedNodeIds : []);
  const reachableIds = new Set(getReachableSpireNodeIds(run));
  const activeFloorIdx = Math.min(run.floor, Math.max(0, totalFloors - 1));
  const curAct = floors[activeFloorIdx]?.act || Math.min(4, Math.floor(run.floor / 5) + 1);
  const curActMeta = getSpireActMeta(curAct);

  // Show ONLY THIS ACT'S floors so the map is crisp, focused & shows the exact Act Boss prominently!
  const actEntries = floors
    .map((fl, fIdx) => ({ fl, fIdx }))
    .filter((entry) => (entry.fl.act || 1) === curAct);
  const displayEntries = actEntries.length ? actEntries : floors.map((fl, fIdx) => ({ fl, fIdx }));
  const actFloorCount = displayEntries.length;

  // Identify THIS Act's exact rolled Boss from the Act peak node!
  const actBossNode = displayEntries[displayEntries.length - 1]?.fl?.choices?.find((c) => c.type === 'boss') || null;
  const actBossPool = SPIRE_ENEMIES[`boss${curAct}`] || SPIRE_ENEMIES.boss1 || [];
  const actBossDef =
    (actBossNode?.bossId && actBossPool.find((b) => b.id === actBossNode.bossId)) ||
    actBossPool[0] ||
    null;
  const actBossHp = actBossDef
    ? (Array.isArray(actBossDef.pack)
      ? actBossDef.pack.reduce((sum, e) => sum + (e.hp || 0), 0)
      : actBossDef.hp || 350)
    : 350;
  const actBossIntents = actBossDef
    ? (Array.isArray(actBossDef.pack)
      ? actBossDef.pack.flatMap((e) => (e.intents || []).slice(0, 2).map((it) => it.label))
      : (actBossDef.intents || []).slice(0, 3).map((it) => it.label))
    : [];
  const actBossName = actBossDef?.shortLabel || actBossDef?.name || actBossNode?.label || 'Act Boss';
  const actBossIcon = actBossDef?.icon || actBossNode?.icon || '👑';
  const actBossIsDuo = Array.isArray(actBossDef?.pack) && actBossDef.pack.length > 1;
  const actBossSummary =
    actBossDef?.bossMechanic ||
    (actBossIntents.length ? `Watch for: ${actBossIntents.join(' · ')}` : 'Prepare your deck for the Act Summit showdown!');

  const MAP_W = 600;
  const ROW_H = 88;
  const TOP_PAD = 112;
  const BOT_PAD = 60;
  const MAP_H = TOP_PAD + Math.max(1, actFloorCount - 1) * ROW_H + BOT_PAD;
  const posById = new Map();

  displayEntries.forEach(({ fl, fIdx }, localIdx) => {
    const y = MAP_H - BOT_PAD - localIdx * ROW_H;
    const count = fl.choices.length;
    fl.choices.forEach((ch, ci) => {
      const defaultXPct = count === 1 ? 50 : count === 2 ? (ci === 0 ? 32 : 68) : (ci === 0 ? 22 : ci === 1 ? 50 : 78);
      const xPct = typeof ch.xPct === 'number' ? ch.xPct : defaultXPct;
      const jitterY = ch.type === 'boss' ? -8 : ((fIdx * 17 + ci * 29) % 11) - 5;
      posById.set(ch.id, {
        x: (xPct / 100) * MAP_W,
        y: y + jitterY,
        xPct,
        yPct: ((y + jitterY) / MAP_H) * 100,
        floorIdx: fIdx,
        localIdx,
        node: ch
      });
    });
  });

  const pathSvgParts = [];
  displayEntries.forEach(({ fl, fIdx }, localIdx) => {
    const nextEntry = displayEntries[localIdx + 1];
    if (!nextEntry) return;
    const nextFl = nextEntry.fl;
    fl.choices.forEach((ch) => {
      const from = posById.get(ch.id);
      if (!from) return;
      const targets = Array.isArray(ch.next) && ch.next.length ? ch.next : nextFl.choices.map((n) => n.id);
      targets.forEach((tid) => {
        const to = posById.get(tid);
        if (!to) return;
        const midY = (from.y + to.y) * 0.5;
        const bend = ((from.x - to.x) * 0.14) + ((localIdx % 2 === 0 ? 1 : -1) * 10);
        const cx = (from.x + to.x) * 0.5 + bend;
        const isTaken = visitedSet.has(ch.id) && visitedSet.has(tid);
        const isActiveNext =
          (run.currentNodeId === ch.id && reachableIds.has(tid)) ||
          (fIdx === run.floor && reachableIds.has(ch.id));
        const isPastDead = fIdx < run.floor && !isTaken && !isActiveNext;

        const stroke = isTaken
          ? '#8b1e2d'
          : isActiveNext
          ? '#d97706'
          : isPastDead
          ? 'rgba(72, 52, 34, 0.22)'
          : 'rgba(66, 46, 28, 0.68)';
        const width = isTaken ? 4.6 : isActiveNext ? 4.4 : 2.9;
        const dash = isTaken ? '' : 'stroke-dasharray="7 6"';
        const cls = isActiveNext ? 'sts2-path-active' : '';
        pathSvgParts.push(
          `<path d="M ${from.x.toFixed(1)} ${from.y.toFixed(1)} Q ${cx.toFixed(1)} ${midY.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${dash} class="${cls}" />`
        );
      });
    });
  });

  const nextFloorChoices = floors[run.floor]?.choices?.filter((c) => reachableIds.has(c.id)) || [];
  const actStartFloor = displayEntries[0]?.fl?.floor || (curAct - 1) * 5 + 1;
  const actEndFloor = displayEntries[displayEntries.length - 1]?.fl?.floor || curAct * 5;

  return `
    <div class="sts2-parchment-layout">
      <div class="sts2-parchment-scroll" data-sts2-map-scroll>
        <div class="sts2-scroll-rod top"></div>

        <!-- UNMISTAKABLE ACT BOSS BANNER (3 DISTINCT BOSSES PER ACT!) -->
        <div class="sts2-act-boss-showcase">
          <div class="sts2-boss-emblem">${actBossIcon}</div>
          <div style="flex:1;min-width:0;text-align:left;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-size:0.62rem;font-weight:900;letter-spacing:0.08em;color:#fde047;background:rgba(245,158,11,0.22);padding:2px 7px;border-radius:999px;border:1px solid rgba(250,204,21,0.5);">👑 ACT ${curActMeta.roman} BOSS (1 OF ${actBossPool.length})</span>
              <span style="font-size:0.66rem;font-weight:900;color:#fda4af;">❤️ ${actBossHp} Base HP</span>
              ${actBossIsDuo ? '<span style="font-size:0.62rem;font-weight:900;color:#e9d5ff;background:rgba(168,85,247,0.3);padding:1px 6px;border-radius:999px;">👥 DUO BOSS</span>' : ''}
            </div>
            <div style="font-size:0.96rem;font-weight:900;color:#ffffff;margin-top:2px;">${esc(actBossName)}</div>
            <div style="font-size:0.67rem;color:#fed7aa;line-height:1.3;margin-top:1px;">${esc(actBossSummary)}</div>
          </div>
        </div>

        <div class="sts2-parchment-paper" style="height:${MAP_H}px;">
          <div class="sts2-map-banner-top">
            <span>🗼 ACT ${curActMeta.roman} OF IV · FLOORS ${actStartFloor}–${actEndFloor}</span>
            <small>${esc(curActMeta.icon + ' ' + curActMeta.name)} — ${esc(curActMeta.subtitle)}</small>
          </div>

          <svg class="sts2-map-paths" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="none" aria-hidden="true">
            <g opacity="0.11" stroke="#4a331d" fill="none">
              <circle cx="510" cy="${MAP_H - 120}" r="44" stroke-width="2" />
              <circle cx="510" cy="${MAP_H - 120}" r="32" stroke-width="1" stroke-dasharray="4 4" />
              <path d="M 510 ${MAP_H - 172} L 520 ${MAP_H - 120} L 510 ${MAP_H - 68} L 500 ${MAP_H - 120} Z" fill="#4a331d" />
              <path d="M 458 ${MAP_H - 120} L 510 ${MAP_H - 130} L 562 ${MAP_H - 120} L 510 ${MAP_H - 110} Z" fill="#4a331d" />
            </g>
            ${pathSvgParts.join('')}
          </svg>

          ${displayEntries
            .map(({ fl, fIdx }, localIdx) => {
              const yPct = ((MAP_H - BOT_PAD - localIdx * ROW_H) / MAP_H) * 100;
              return `<span class="sts2-floor-tick ${fIdx === run.floor ? 'is-now' : ''}" style="top:${yPct.toFixed(2)}%;">F${fl.floor}</span>`;
            })
            .join('')}

          ${displayEntries
            .map(({ fl, fIdx }) =>
              fl.choices
                .map((ch) => {
                  const pt = posById.get(ch.id);
                  const isVisited = visitedSet.has(ch.id);
                  const isCurrentHere = run.currentNodeId === ch.id;
                  const isReachable = fIdx === run.floor && reachableIds.has(ch.id);
                  const isPastSkipped = fIdx < run.floor && !isVisited;
                  const isBoss = ch.type === 'boss';
                  const typeCls = `type-${ch.type}`;
                  const bossCaption = isBoss ? `👑 ${actBossName} (❤️${actBossHp})` : ch.label;
                  return `
                    <button
                      type="button"
                      class="sts2-map-node ${typeCls} ${isBoss ? 'is-boss' : ''} ${isReachable ? 'is-reachable' : ''} ${isVisited ? 'is-visited' : ''} ${isCurrentHere ? 'is-here' : ''} ${isPastSkipped ? 'is-skipped' : ''}"
                      style="left:${pt.xPct}%;top:${pt.yPct.toFixed(2)}%;"
                      ${isReachable ? `data-spire-enter-node="${esc(ch.id)}"` : 'disabled'}
                      title="${esc(bossCaption)} — ${esc(ch.desc)}"
                    >
                      <span class="sts2-node-ring">
                        <span class="sts2-node-icon">${isBoss ? actBossIcon : ch.icon}</span>
                        ${isVisited ? '<span class="sts2-node-ink-circle" aria-hidden="true"></span>' : ''}
                      </span>
                      <span class="sts2-node-caption">${esc(bossCaption)}</span>
                      ${isReachable ? '<span class="sts2-node-enter-pill">ENTER</span>' : ''}
                    </button>`;
                })
                .join('')
            )
            .join('')}
        </div>
        <div class="sts2-scroll-rod bottom"></div>
      </div>

      <aside class="sts2-map-legend">
        <div class="sts2-legend-header">
          <strong>📜 ACT ${curActMeta.roman} MAP · ${esc(curActMeta.name)}</strong>
          <small>Floor ${run.floor + 1} of ${totalFloors} · Act Floors ${actStartFloor}–${actEndFloor} ↑</small>
        </div>

        <div style="padding:8px 10px;border-radius:10px;margin-bottom:8px;background:linear-gradient(135deg,rgba(127,29,29,0.25),rgba(180,83,9,0.18));border:1.5px solid #d97706;">
          <div style="font-size:0.65rem;font-weight:900;color:#9a3412;letter-spacing:0.05em;">👑 THIS ACT'S BOSS (${actBossPool.length} POSSIBLE)</div>
          <div style="font-size:0.86rem;font-weight:900;color:#451a03;margin-top:2px;">${actBossIcon} ${esc(actBossName)} · ❤️ ${actBossHp}</div>
          <div style="font-size:0.66rem;color:#78350f;margin-top:2px;line-height:1.3;">${esc(actBossSummary)}</div>
        </div>

        <div class="sts2-legend-list">
          <div class="sts2-legend-row"><span>⚔️</span><strong>Monster</strong><small>Solo, Duo &amp; Trio Fights</small></div>
          <div class="sts2-legend-row"><span>👹</span><strong>Elite</strong><small>Relic + Rare Card</small></div>
          <div class="sts2-legend-row"><span>🔥</span><strong>Rest Site</strong><small>Heal +35%, Smith+ or Enchant</small></div>
          <div class="sts2-legend-row"><span>💰</span><strong>Merchant</strong><small>Spend Gold ($${run.gold})</small></div>
          <div class="sts2-legend-row"><span>❓</span><strong>Unknown</strong><small>Moral Spire Event</small></div>
          <div class="sts2-legend-row"><span>🎁</span><strong>Treasure</strong><small>Free Relic &amp; Gold!</small></div>
          <div class="sts2-legend-row"><span>${actBossIcon}</span><strong>Act Boss</strong><small>${esc(actBossName)}</small></div>
        </div>

        <div class="sts2-legend-next">
          <div style="font-size:0.7rem;font-weight:900;color:#451a03;margin-bottom:5px;">▶ NEXT REACHABLE ROOMS (FLOOR ${run.floor + 1}):</div>
          <div class="stack" style="gap:5px;">
            ${nextFloorChoices
              .map(
                (ch) => `
                  <button type="button" class="sts2-legend-go-btn" data-spire-enter-node="${esc(ch.id)}">
                    <span>${ch.type === 'boss' ? actBossIcon : ch.icon} <strong>${esc(ch.type === 'boss' ? `ACT ${curActMeta.roman} BOSS: ${actBossName}` : ch.label)}</strong></span>
                    <small>${esc(ch.desc)}</small>
                  </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="sts2-legend-tip">
          🎮 <strong>Xbox:</strong> Stick/D-Pad pick glowing room · <strong>[A]</strong> Enter · <strong>[Start]</strong> Menu / Restart Run!
        </div>
      </aside>
    </div>
  `;
}

function renderSpireCombatView(run, dev = { id: 'desktop' }) {
  const c = run.combat;
  const hands = ensureCombatHands(run);
  const isDualHands = hands.length >= 2;
  const gpCount = gamepad.getCount ? gamepad.getCount() : 0;
  const isXbox = dev.id === 'xbox' || gpCount > 0;
  const seat2 = run.party[1];
  const p2IsHumanPad = isDualHands && seat2?.control === 'p2' && gpCount >= 2;
  const partyHp = run.partyHp ?? run.hp ?? 0;
  const partyMaxHp = run.partyMaxHp ?? run.maxHp ?? 1;
  const partyBlock = c.partyBlock ?? c.block ?? 0;
  const sharedEnergy = c.partyEnergy ?? c.energy ?? hands[0]?.energy ?? 0;
  const sharedMaxEnergy = c.partyMaxEnergy ?? c.maxEnergy ?? hands[0]?.maxEnergy ?? 6;
  const partyHpPct = Math.max(0, Math.min(100, Math.round((partyHp / Math.max(1, partyMaxHp)) * 100)));
  const blockOverlayPct = Math.min(100, Math.round((partyBlock / Math.max(1, partyMaxHp)) * 100));
  const lastLog = c.log?.[0] || 'Play fast! Cards animate smoothly without locking input — build Shared Party Block & burst down 3× HP foes!';
  const allyActions = Array.isArray(c.allyRecentActions) ? c.allyRecentActions : [];

  // Calculate EXACT total incoming enemy damage vs Shared Party Block (+ guaranteed End-of-Turn Frost/Treant block!)
  // so players immediately see in the MIDDLE of the fight how much Block is missing to block all!
  let totalIncomingDmg = 0;
  let attackingFoeCount = 0;
  (c.enemies || []).forEach((foe) => {
    if (!foe || foe.hp <= 0) return;
    const it = foe.intents[foe.intentIdx % foe.intents.length];
    if (!it) return;
    const rawAtk = it.val || it.dmg || 0;
    if (rawAtk > 0) {
      const hits = Math.max(1, it.hits || 1);
      const strNow = (foe.str || 0) + (it.str || 0);
      const perHit = Math.round((rawAtk + strNow) * (foe.weak > 0 ? 0.75 : 1));
      totalIncomingDmg += Math.max(0, perHit) * hits;
      attackingFoeCount += 1;
    }
  });
  const frostOrbBlock = (c.orbs || []).filter((o) => o === 'frost').length * 6;
  const treantEotBlock = (c.summons || []).filter((s) => /Ancient Treant/i.test(s)).length * 4;
  const passiveEotBlock = frostOrbBlock + treantEotBlock;
  const effectiveTotalBlock = partyBlock + passiveEotBlock;
  const missingBlockToFull = Math.max(0, totalIncomingDmg - effectiveTotalBlock);
  const surplusBlock = Math.max(0, effectiveTotalBlock - totalIncomingDmg);
  const isIncomingLethal = totalIncomingDmg > 0 && missingBlockToFull >= partyHp;
  const blockMeterState =
    totalIncomingDmg === 0
      ? 'is-safe'
      : missingBlockToFull === 0
      ? 'is-blocked'
      : isIncomingLethal
      ? 'is-lethal'
      : 'is-missing';

  const controlTip = isXbox
    ? gpCount >= 2
      ? '🎮🎮 Xbox 2-Controller Co-Op: Pad 1 = P1 Hand · Pad 2 = P2 Hand · LB/RB Select · [A] Play Fast · [X] Target · [Y] End Turn · [LT] Potion'
      : '🎮 Xbox: Pad 1 plays P1 Hand fast · Ally auto-plays P2 Hand on [Y] End Turn with slow visual replay · [Start] Menu!'
    : dev.id === 'phone' || dev.id === 'tablet'
    ? '📱 Touch: Tap Cards as Fast as You Want · Tap Enemy to Target · Shared Party HP & Block · Tap End Turn!'
    : '🖥️ PC: Click Cards or [1–7] Fast · [Tab] Target · [E] End Turn · Slow Card & Ally FX Never Block Fast Play!';

  const renderSeatHandPanel = (sh, seatIdx) => {
    const isP1 = seatIdx === 0;
    const member = run.party[seatIdx] || run.party[0];
    const cls = getKawaiiHeroClass(member?.heroClassId);
    const isAiPartner = !isP1 && (member?.control === 'ai' || (isXbox && gpCount < 2));
    const readyFlag = Boolean(sh.endedTurn);
    const padTag = isP1
      ? (isXbox ? '🎮 PAD 1 ONLY' : '🎮 P1 HAND')
      : isAiPartner
      ? '🤝 ALLY AI'
      : (isXbox ? '💎 PAD 2 ONLY' : '💎 P2 HAND');
    const endLabel = readyFlag
      ? '✓ READY'
      : p2IsHumanPad
      ? (isP1 ? 'P1 DONE' : 'P2 DONE')
      : '⏭ END TURN';

    return `
      <div class="sts2-hand-panel ${isP1 ? 'is-p1' : 'is-p2'} ${readyFlag ? 'is-ready' : ''}" data-sts2-hand-seat="${seatIdx}">
        <div class="sts2-hand-header">
          <div class="row" style="gap:6px;align-items:center;min-width:0;">
            <div class="sts2-energy-orb spire-mana-dock-orb is-mini ${isP1 ? '' : 'is-p2'}" title="Unified Shared Party Mana (${sharedEnergy}/${sharedMaxEnergy})">
              <span class="sts2-energy-num">${sharedEnergy}/${sharedMaxEnergy}</span>
              <span class="sts2-energy-lbl">⚡SHARED</span>
            </div>
            <div style="min-width:0;">
              <div class="row" style="gap:4px;align-items:center;flex-wrap:wrap;">
                <span class="tag ${isP1 ? 'tag-gold' : isAiPartner ? 'tag-emerald' : 'tag-crimson'}" style="font-size:0.58rem;padding:1px 6px;">${padTag}</span>
                <strong style="font-size:0.78rem;color:#fff7fb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${cls.icon} ${esc(cls.name)}</strong>
              </div>
              <div class="row" style="gap:5px;margin-top:2px;">
                <span class="sts2-pile-badge" title="Draw Pile">🃏 ${sh.drawPile.length}</span>
                <span class="sts2-pile-badge" title="Discard Pile">♻️ ${sh.discardPile.length}</span>
              </div>
            </div>
          </div>
          ${
            !isAiPartner || !isDualHands
              ? `<button type="button" class="sts2-end-turn-btn is-mini ${readyFlag ? 'is-ready' : !isP1 ? 'is-pass-p2' : ''}" data-spire-end-turn="${seatIdx}">
                  <span>${endLabel}</span>
                  <small>${isXbox ? '[Y]' : isP1 ? '[E]' : 'CLICK'}</small>
                </button>`
              : `<span class="tag tag-emerald" style="font-size:0.6rem;padding:4px 7px;">💡 Click any card to suggest!</span>`
          }
        </div>

        <div class="sts2-card-fan spire-card-fan ${isDualHands ? 'is-dual' : ''}" data-sts2-hand="${seatIdx}">
          ${
            sh.hand.length === 0
              ? `<div class="mini-card" style="width:100%;text-align:center;color:#fef08a;padding:10px;font-size:0.74rem;">${isAiPartner ? '🤝 Ally played all cards this turn!' : 'Hand empty — press <strong>End Turn [E / Y]</strong>!'}</div>`
              : sh.hand
                  .map((inst, hi) =>
                    renderSpireCombatCardHtml(inst, {
                      hi,
                      seatIdx,
                      isP1,
                      isDualHands,
                      canAfford: sharedEnergy >= getSpireCardDef(inst.cardId, run.balanceSnapshot).cost,
                      lockedForXboxSolo: isXbox && gpCount < 2 && !isP1,
                      combat: c,
                      run
                    })
                  )
                  .join('')
          }
        </div>
      </div>`;
  };

  return `
    <div class="sts2-combat-layout">
      <!-- ⚔️ AUTHENTIC SLAY THE SPIRE 2 CO-OP GOTHIC BATTLE ARENA -->
      <div class="sts2-arena spire-arena">
        <div class="sts2-turn-banner is-p1">
          <span>⚔️ ${isDualHands ? '2P CO-OP SIMULTANEOUS TURN' : 'SOLO SPIRE'} · Turn ${c.turn}</span>
          <span>⚡ SHARED PARTY MANA: <strong>${sharedEnergy} / ${sharedMaxEnergy}</strong>${isDualHands ? ` · P1: ${hands[0].endedTurn ? '✅' : `${hands[0].hand.length}🃏`} · P2: ${hands[1].endedTurn ? '✅' : `${hands[1].hand.length}🃏`}` : ''}</span>
        </div>

        <!-- LEFT: UNIFIED PARTY GUARD FRAME + SHARED PARTY HP & SHARED PARTY BLOCK -->
        <div class="sts2-heroes-side spire-party-side">
          ${
            allyActions.length > 0
              ? `<div class="spire-ally-ribbon" title="What your Ally just played">
                  <span class="spire-ally-ribbon-tag">🤝 ALLY PLAYED</span>
                  ${allyActions
                    .slice(-3)
                    .map((a) => `<span class="spire-ally-pill">${esc(a.cardIcon || a.actorIcon || '✨')} <strong>${esc(a.cardName)}</strong></span>`)
                    .join('')}
                </div>`
              : ''
          }

          <div class="spire-party-guard-frame ${partyBlock > 0 ? 'has-party-shield' : ''}">
            <div class="sts2-hero-row">
              ${run.party
                .slice(0, 4)
                .map((m, idx) => {
                  const sh = hands[idx];
                  const isAct = sh ? !sh.endedTurn : false;
                  const cls = getKawaiiHeroClass(m.heroClassId);
                  return `
                    <div class="sts2-hero-avatar ${isAct ? 'is-active-turn' : ''}">
                      <div class="sts2-hero-badge ${idx === 0 ? 'p1' : 'p2'}">${idx === 0 ? 'P1' : m.control === 'p2' ? 'P2' : '🤝 AI'}</div>
                      ${renderKawaiiHeroSvg(cls.id, { size: 70, active: isAct, block: partyBlock })}
                      <strong class="sts2-hero-name">${esc(cls.name)}</strong>
                    </div>`;
                })
                .join('')}
            </div>

            <!-- PROMINENT UNIFIED SHARED PARTY HP + SHARED PARTY BLOCK POOL -->
            <div class="spire-shared-pool-card ${partyBlock > 0 ? 'is-shielded' : ''} ${partyHpPct <= 30 ? 'is-low-hp' : ''}">
              <div class="spire-shared-pool-top">
                <div class="spire-shared-hp-readout">
                  <span class="spire-shared-pool-lbl">💖 SHARED PARTY HP</span>
                  <strong class="spire-shared-hp-nums">${partyHp} <span>/ ${partyMaxHp}</span></strong>
                </div>
                <div class="spire-shared-block-badge ${partyBlock > 0 ? 'is-active' : ''}" title="Combined Shared Party Block protects both Heroes together!">
                  <span class="spire-shield-ico">🛡️</span>
                  <div class="spire-shield-meta">
                    <strong>${partyBlock}</strong>
                    <small>PARTY BLK</small>
                  </div>
                </div>
              </div>

              <div class="spire-shared-hp-track">
                <div class="spire-shared-hp-fill ${partyHpPct <= 30 ? 'is-danger' : ''}" style="width:${partyHpPct}%;"></div>
                ${partyBlock > 0 ? `<div class="spire-shared-blk-bar" style="width:${blockOverlayPct}%;"></div>` : ''}
              </div>

              ${
                c.str > 0 || c.weak > 0 || (c.orbs?.length || 0) > 0 || (c.summons?.length || 0) > 0
                  ? `<div class="spire-party-buffs-row">
                      ${c.str > 0 ? renderStatusPipHtml({ cls: 'str', icon: '⚔️', label: `+${c.str}`, title: 'Party Strength', desc: `Increases all party attack damage by [[${c.str}]] per hit.`, tone: 'crimson' }) : ''}
                      ${c.weak > 0 ? renderStatusPipHtml({ cls: 'deb', icon: '🌀', label: `W${c.weak}`, title: 'Weakened', desc: `Party attacks deal [[25%]] less damage for [[${c.weak}]] turn(s).`, tone: 'violet' }) : ''}
                      ${(c.orbs || []).map((o) => renderStatusPipHtml({
                        cls: 'blk',
                        icon: o === 'frost' ? '❄️' : '⚡',
                        label: o === 'frost' ? 'Frost' : 'Lightning',
                        title: o === 'frost' ? 'Frost Orb' : 'Lightning',
                        desc: o === 'frost' ? 'Grants [[+6]] Shared Party Block automatically at end of turn.' : 'Strikes a living enemy for [[7]] damage automatically at end of turn.',
                        tone: 'sky'
                      })).join('')}
                      ${(c.summons || []).map((s) => renderStatusPipHtml({
                        cls: 'psn',
                        icon: '🐾',
                        label: s,
                        title: s,
                        desc: `Allied summon! Automatically strikes enemies at end of turn${/Ancient Treant/i.test(s) ? ' for [[12]] dmg & [[+4]] Block' : /Blight Titan/i.test(s) ? ' for [[12]] dmg & [[+4]] Poison' : ''}.`,
                        tone: 'emerald'
                      })).join('')}
                    </div>`
                  : ''
              }
            </div>
          </div>
        </div>

        <!-- CENTER: LIVE INCOMING DAMAGE VS MISSING BLOCK TO BLOCK ALL! -->
        <div class="sts2-center-block-meter ${blockMeterState}" title="Exact incoming enemy attack damage vs. your Shared Party Block${passiveEotBlock ? ` (+${passiveEotBlock} passive End-of-Turn block)` : ''}">
          ${
            totalIncomingDmg === 0
              ? `
                <div class="sts2-cbm-top">✨ ENEMY TURN</div>
                <div class="sts2-cbm-main">0 DMG</div>
                <div class="sts2-cbm-sub">SAFE TO ATTACK!</div>`
              : missingBlockToFull === 0
              ? `
                <div class="sts2-cbm-top">⚔️ ${totalIncomingDmg} INCOMING</div>
                <div class="sts2-cbm-main">🛡️ FULL BLOCK!</div>
                <div class="sts2-cbm-sub">0 MISSING${surplusBlock > 0 ? ` (+${surplusBlock} EXTRA)` : ''}</div>`
              : `
                <div class="sts2-cbm-top">⚔️ ${totalIncomingDmg} INCOMING${attackingFoeCount > 1 ? ` (${attackingFoeCount})` : ''}</div>
                <div class="sts2-cbm-main">🛡️ NEED +${missingBlockToFull}</div>
                <div class="sts2-cbm-sub">${isIncomingLethal ? '☠️ LETHAL UNBLOCKED!' : `BLOCK MISSING · HAVE ${partyBlock}${passiveEotBlock ? ` (+${passiveEotBlock} EOT)` : ''}`}</div>`
          }
        </div>

        <!-- RIGHT: SPIRE 2 MONSTERS (4-ACT VARIED PACKS) WITH LIVE INTENT TELEGRAPHS -->
        <div class="sts2-enemies-side ${c.enemies.length >= 2 ? 'is-pack' : ''}">
          ${c.enemies
            .map((foe, idx) => {
              const dead = foe.hp <= 0;
              const targeted = idx === c.targetIdx && !dead;
              const it = foe.intents[foe.intentIdx % foe.intents.length];
              const rawAtk = it.val || it.dmg || 0;
              const hits = Math.max(1, it.hits || 1);
              const perHit = rawAtk > 0 ? Math.round((rawAtk + foe.str) * (foe.weak > 0 ? 0.75 : 1)) : 0;
              const hpPct = Math.max(0, Math.min(100, (foe.hp / Math.max(1, foe.maxHp)) * 100));
              const hasBlock = (foe.block || 0) > 0;
              const poisonVal = Math.max(0, foe.poison || 0);
              const doomVal = Math.max(0, foe.doom || 0);
              const poisonDmg = Math.min(foe.hp, poisonVal);
              const safeAfterPoisonPct = Math.max(0, ((foe.hp - poisonDmg) / Math.max(1, foe.maxHp)) * 100);
              const poisonSlicePct = Math.max(0, hpPct - safeAfterPoisonPct);
              const doomBarPct = Math.min(100, (doomVal / Math.max(1, foe.maxHp)) * 100);
              const isPoisonLethal = !dead && poisonVal > 0 && poisonVal >= foe.hp;
              const isDoomLethal = !dead && doomVal > 0 && doomVal >= Math.max(0, foe.hp - poisonDmg);

              let intentHead = '✨ BUFF';
              let intentTipDesc = `${foe.name} prepares ${it.label}.`;
              if (perHit > 0) {
                const ico = it.lifesteal ? '🩸' : '⚔️';
                intentHead = hits > 1 ? `${ico} ${perHit}×${hits}` : `${ico} ${perHit}`;
                intentTipDesc = `Intends to attack for [[${perHit}]] damage${hits > 1 ? ` [[${hits}]] times ([[${perHit * hits}]] total)` : ''}${it.lifesteal ? ' and lifesteal HP dealt' : ''}.`;
              } else if (it.heal) {
                intentHead = `💚 +${it.heal}${it.healAllies ? ' ALL' : ''}`;
                intentTipDesc = `Intends to heal ${it.healAllies ? 'all enemies' : 'itself'} for [[${it.heal}]] HP.`;
              } else if (it.thorns) {
                intentHead = `🌵 +${it.thorns} THORNS`;
                intentTipDesc = `Intends to gain [[${it.thorns}]] Thorns (reflects damage when attacked).`;
              } else if (it.block) {
                intentHead = `🛡️ +${it.block}${it.buffAllies ? ' ALL' : ''}`;
                intentTipDesc = `Intends to gain [[${it.block}]] Block${it.buffAllies ? ' for all enemies' : ''}.`;
              }
              return `
                <button type="button" class="sts2-enemy-card ${targeted ? 'is-targeted' : ''} ${dead ? 'is-dead' : ''} ${hasBlock ? 'has-enemy-block' : ''} ${isDoomLethal ? 'is-doom-lethal' : ''} ${c.enemies.length >= 3 ? 'is-compact' : ''}" data-spire-target="${idx}">
                  ${
                    dead
                      ? `<span class="sts2-intent-float is-dead">✓ KO</span>`
                      : `<span class="sts2-intent-float is-tip-trigger ${perHit > 0 ? 'is-atk' : 'is-buff'}" data-sts2-tip-title="${esc(it.label || 'Enemy Intent')}" data-sts2-tip-icon="${perHit > 0 ? '⚔️' : '✨'}" data-sts2-tip-desc="${esc(intentTipDesc)}" data-sts2-tip-tone="${perHit > 0 ? 'crimson' : 'sky'}">${intentHead} <small>${esc(it.label)}</small></span>`
                  }
                  <div class="row" style="gap:8px;align-items:center;width:100%;">
                    ${
                      foe.rivalPortrait
                        ? `<div class="spire-rival-ava-wrap">
                            <img class="spire-rival-ava ${dead ? 'is-dead' : ''}" src="${esc(foe.rivalPortrait)}" alt="${esc(foe.rivalName || foe.name)}" onerror="this.style.display='none'" />
                            <span class="spire-rival-flag">${esc(foe.rivalFlag || '⚔️')}</span>
                          </div>`
                        : renderCuteSpireEnemySvg(foe, dead)
                    }
                    <div style="flex:1;min-width:0;text-align:left;">
                      <strong style="font-size:0.84rem;color:#fff7fb;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px;">${esc(foe.rivalFlag ? `${foe.rivalFlag} ` : '')}${esc(foe.name)} ${targeted ? '🎯' : ''}</strong>

                      <!-- SLAY THE SPIRE 2 HEALTH BAR (BLUE WHEN BLOCKED · LIME POISON · VIOLET DOOM INSIDE BAR!) -->
                      <div class="sts2-enemy-hp-row ${hasBlock ? 'has-block' : ''} ${isDoomLethal ? 'is-doom-lethal' : ''}">
                        ${
                          hasBlock
                            ? `<span class="sts2-hp-block-shield is-tip-trigger" tabindex="0" role="button" data-sts2-tip-title="Block" data-sts2-tip-icon="🛡️" data-sts2-tip-desc="Absorbs the next [[${foe.block}]] incoming damage until enemy's next turn. Enemy HP bar glows blue while Block is active." data-sts2-tip-tone="sky"><span>${foe.block}</span></span>`
                            : ''
                        }
                        <div class="sts2-enemy-hp-bar ${hasBlock ? 'has-block' : ''} ${isPoisonLethal ? 'is-poison-lethal' : ''} ${isDoomLethal ? 'is-doom-lethal' : ''}">
                          <div class="sts2-ehp-fill ${hasBlock ? 'is-blocked' : ''}" style="width:${hpPct.toFixed(2)}%;"></div>
                          ${
                            poisonSlicePct > 0
                              ? `<div class="sts2-ehp-poison" style="left:${safeAfterPoisonPct.toFixed(2)}%;width:${poisonSlicePct.toFixed(2)}%;" title="Poison will deal ${poisonVal} HP at end of turn"></div>`
                              : ''
                          }
                          ${
                            doomVal > 0
                              ? `<div class="sts2-ehp-doom ${isDoomLethal ? 'is-lethal' : ''}" style="width:${doomBarPct.toFixed(2)}%;" title="Doom threshold: executes if Doom (${doomVal}) ≥ HP (${foe.hp})"></div>`
                              : ''
                          }
                          <div class="sts2-ehp-overlay">
                            <span class="sts2-ehp-nums">${foe.hp}/${foe.maxHp}</span>
                            ${poisonVal > 0 ? `<span class="sts2-ehp-tag is-psn">☠️${poisonVal}</span>` : ''}
                            ${doomVal > 0 ? `<span class="sts2-ehp-tag is-doom">${isDoomLethal ? '💀LETHAL' : `💀${doomVal}`}</span>` : ''}
                          </div>
                        </div>
                      </div>

                      <!-- INTERACTIVE STATUS ICONS DIRECTLY BELOW HP BAR (HOVER OR CLICK FOR STS2 TOOLTIP!) -->
                      <div class="sts2-status-strip">
                        ${hasBlock ? renderStatusPipHtml({ cls: 'blk', icon: '🛡️', label: `${foe.block}`, title: 'Block', desc: `Absorbs [[${foe.block}]] incoming damage until next turn.`, tone: 'sky' }) : ''}
                        ${poisonVal > 0 ? renderStatusPipHtml({ cls: 'psn', icon: '☠️', label: `${poisonVal}`, title: 'Poison', desc: `Loses [[${poisonVal}]] HP at end of turn (shown in green inside the HP bar), then decreases by [[1]].${isPoisonLethal ? ' Lethal this turn!' : ''}`, tone: 'emerald' }) : ''}
                        ${doomVal > 0 ? renderStatusPipHtml({ cls: 'doom', icon: '💀', label: `${doomVal}`, title: 'Doom', desc: `Instantly executes enemy at end of turn once Doom ([[${doomVal}]]) ≥ remaining HP ([[${foe.hp}]]). Shown in purple inside the HP bar.${isDoomLethal ? ' LETHAL EXECUTE THIS TURN!' : ''}`, tone: 'violet' }) : ''}
                        ${foe.str > 0 ? renderStatusPipHtml({ cls: 'str', icon: '⚔️', label: `${foe.str}`, title: 'Strength', desc: `Increases attack damage by [[${foe.str}]] per hit.`, tone: 'crimson' }) : ''}
                        ${foe.vuln > 0 ? renderStatusPipHtml({ cls: 'vln', icon: '💥', label: `${foe.vuln}`, title: 'Vulnerable', desc: `Takes [[50%]] more damage from attacks for [[${foe.vuln}]] turn(s).`, tone: 'gold' }) : ''}
                        ${foe.weak > 0 ? renderStatusPipHtml({ cls: 'deb', icon: '🌀', label: `${foe.weak}`, title: 'Weak', desc: `Deals [[25%]] less attack damage for [[${foe.weak}]] turn(s).`, tone: 'violet' }) : ''}
                        ${foe.thorns > 0 ? renderStatusPipHtml({ cls: 'thn', icon: '🌵', label: `${foe.thorns}`, title: 'Thorns', desc: `Deals [[${foe.thorns}]] damage back to your party whenever hit by an attack.`, tone: 'emerald' }) : ''}
                        ${foe.balanceRev > 0 ? renderStatusPipHtml({ cls: 'blk', icon: '⚖️', label: `v${foe.balanceRev}`, title: 'Auto-Balance Patch', desc: `Enemy tuned in Patch [[v${foe.balanceRev}]]: ${foe.balanceNote || 'Micro-tuned stats.'}`, tone: 'sky' }) : ''}
                      </div>
                    </div>
                  </div>
                </button>`;
            })
            .join('')}
        </div>
      </div>

      <!-- Compact Live Action Feed -->
      <div class="sts2-feed-strip">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">✨ ${esc(lastLog)}</span>
        <div class="row" style="gap:5px;flex-shrink:0;">
          <button type="button" class="btn btn-ghost btn-xs" data-spire-ai-hand title="Let AI play optimal hand">🤖 AI Hand</button>
          <button type="button" class="btn btn-ghost btn-xs" data-spire-sim-combat title="Fast-simulate battle">⚡ Sim</button>
        </div>
      </div>

      <!-- 🃏 SIMULTANEOUS DUAL-HAND CO-OP DOCK (BOTH HANDS VISIBLE SIDE-BY-SIDE!) -->
      <div class="sts2-dual-hands-dock ${isDualHands ? 'is-two-hands' : 'is-one-hand'}">
        ${hands.map((sh, seatIdx) => renderSeatHandPanel(sh, seatIdx)).join('')}
      </div>

      <!-- 🧪 UNLIMITED CENTERED POTION BELT DIRECTLY UNDER PLAYABLE CARDS! -->
      <div class="sts2-center-potion-dock" style="display:flex;justify-content:center;align-items:center;gap:7px;flex-wrap:wrap;margin:6px auto 2px;padding:6px 14px;border-radius:18px;background:rgba(16,22,36,0.92);border:1.5px solid rgba(114,148,176,0.55);width:fit-content;max-width:100%;">
        <span style="font-size:0.7rem;font-weight:900;color:#fde68a;letter-spacing:0.04em;text-transform:uppercase;">🧪 Potions (${(run.potions || []).length} · ∞):</span>
        ${
          (run.potions || []).length === 0
            ? `<span class="sts2-potion-slot is-empty" style="padding:4px 12px;border-radius:999px;font-size:0.7rem;opacity:0.55;border:1px dashed rgba(255,255,255,0.25);width:auto;height:auto;" title="Unlimited Potion Belt — win fights or visit Merchant for more!">◌ Empty (Unlimited ∞)</span>`
            : (run.potions || [])
                .map((pid, pi) => {
                  const p = getSpirePotionDef(pid);
                  return `<button type="button" class="btn btn-gold btn-xs sts2-potion-slot is-full is-tip-trigger" data-spire-use-potion="${pi}" data-sts2-tip-title="${esc(p.name)}" data-sts2-tip-icon="${esc(p.icon)}" data-sts2-tip-desc="${esc(p.desc)}" data-sts2-tip-tone="emerald" style="display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:999px;font-size:0.72rem;font-weight:800;width:auto;height:auto;">
                    <span>${p.icon}</span>
                    <span>${esc(p.name)}</span>
                  </button>`;
                })
                .join('')
        }
      </div>

      <div class="sts2-control-hint">${controlTip}</div>
    </div>
  `;
}

function renderSpireRewardView(run) {
  const rw = run.reward;
  const relic = rw.relicId ? getSpireRelicDef(rw.relicId) : null;
  const heroDrafts = Array.isArray(rw.heroDrafts) && rw.heroDrafts.length ? rw.heroDrafts : null;
  const anyUnclaimed = heroDrafts ? heroDrafts.some((d) => !d.claimed) : true;

  const renderCardChoiceBtn = (ch, seatIdx = null) => {
    const def = getSpireCardDef(ch.cardId, run.balanceSnapshot);
    const st = getSpireCardStyle(def.type, def);
    const chips = getSpireCardEffectChips(def, ch, null, run);
    const seatAttr = seatIdx !== null && seatIdx !== undefined ? `data-spire-claim-seat="${seatIdx}"` : '';
    const rarityBadge = def.rarity === 'rare' ? `<span class="tag tag-gold" style="font-size:0.62rem;padding:1px 6px;">★ RARE</span>` : '';
    const balRev = ch.upgraded ? (def._balanceRevUpg || def._balanceRevBase || 0) : (def._balanceRevBase || 0);
    return `
      <button class="mini-card spire-draft-card ${st.typeCls} stack" data-spire-claim-card="${esc(ch.cardId)}" data-spire-claim-upg="${ch.upgraded ? '1' : '0'}" ${seatAttr} style="text-align:left;gap:7px;padding:10px;cursor:pointer;border-color:${st.border};background:${st.bg};">
        <div class="between" style="width:100%;align-items:center;gap:6px;">
          <span class="spire-mana-pill ${def.cost === 0 ? 'is-free' : ''}">⚡${def.cost}</span>
          <strong style="color:#fff4f9;flex:1;">${esc(def.name)}${ch.upgraded ? '<span class="spire-upg-plus">+</span>' : ''}</strong>
          ${balRev > 0 ? `<span class="tag tag-violet" style="font-size:0.58rem;padding:1px 5px;">⚖️v${balRev}</span>` : ''}
          ${rarityBadge}
          <span class="spire-type-pill ${st.typeCls}">${st.shortLabel}</span>
        </div>
        <div class="spire-card-art-frame is-wide">
          ${renderSpireCardArtSvg(def, { upgraded: ch.upgraded })}
        </div>
        <div class="spire-effect-chips">
          ${chips.slice(0, 3).map((cp) => `<span class="spire-eff-chip is-${cp.cls}">${cp.text}</span>`).join('')}
        </div>
        <div style="font-size:0.74rem;color:#f3dce8;line-height:1.35;">${esc(formatCardDesc(ch, run.balanceSnapshot))}</div>
        <span class="tag tag-emerald" style="margin-top:auto;">+ Draft Into ${seatIdx !== null && seatIdx !== undefined ? `P${seatIdx + 1} ` : ''}Deck</span>
      </button>`;
  };

  return `
    <div class="stack" style="gap:12px;">
      <div class="mini-card between" style="border-color:var(--gold);background:rgba(48,18,42,0.85);flex-wrap:wrap;gap:8px;">
        <div class="row" style="gap:8px;flex-wrap:wrap;">
          <span class="tag tag-gold">💰 +$${rw.goldWon} Run Gold</span>
          ${relic ? `<span class="tag tag-emerald">✦ New Relic: ${relic.icon} ${esc(relic.name)} (${esc(relic.desc)})</span>` : ''}
        </div>
        <button class="btn ${anyUnclaimed ? 'btn-ghost' : 'btn-gold'} btn-xs" data-spire-claim-card="">${anyUnclaimed ? 'Skip Remaining → Map' : 'Continue → Map'}</button>
      </div>

      ${
        heroDrafts
          ? heroDrafts
              .map((shelf) => {
                const pickedDef = shelf.claimedCardId ? getSpireCardDef(shelf.claimedCardId) : null;
                return `
                  <div class="mini-card stack" style="gap:8px;border-color:${esc(shelf.accent || '#fde047')};background:rgba(20,12,32,0.72);">
                    <div class="between" style="flex-wrap:wrap;gap:6px;">
                      <strong style="color:${esc(shelf.accent || '#fde047')};font-size:0.9rem;">
                        ${shelf.heroIcon || '⚔️'} P${shelf.seatIdx + 1} · ${esc(shelf.heroName)} Class Reward (${esc(shelf.role || 'Hero')})
                      </strong>
                      ${
                        shelf.claimed
                          ? `<span class="tag tag-emerald">✓ Drafted ${esc(pickedDef?.name || 'Card')}!</span>`
                          : `<span class="tag tag-gold">Pick 1 Overpowered ${esc(shelf.heroName)} Card</span>`
                      }
                    </div>
                    ${
                      shelf.claimed
                        ? ''
                        : `<div class="grid-3" style="gap:10px;">
                            ${shelf.choices.map((ch) => renderCardChoiceBtn(ch, shelf.seatIdx)).join('')}
                           </div>`
                    }
                  </div>`;
              })
              .join('')
          : `<strong style="color:var(--gold-soft);">🃏 Draft 1 New Illustrated Card Into Your Run Deck:</strong>
             <div class="grid-3" style="gap:10px;">
               ${(rw.cardChoices || []).map((ch) => renderCardChoiceBtn(ch, null)).join('')}
             </div>`
      }
    </div>
  `;
}

function renderSpireCampfireView(run) {
  const partyHp = run.partyHp ?? run.hp ?? 0;
  const partyMaxHp = run.partyMaxHp ?? run.maxHp ?? 1;
  const healAmt = Math.round(partyMaxHp * 0.35);
  const upgradable = run.deck.filter((c) => !c.upgraded).slice(0, 8);
  const enchantable = run.deck.filter((c) => !c.enchantment).slice(0, 8);
  return `
    <div class="stack" style="gap:12px;">
      <div class="grid-3" style="gap:10px;">
        <button class="mini-card stack" data-spire-camp="rest" style="text-align:left;cursor:pointer;border-color:#38d399;gap:6px;padding:14px;">
          <strong style="font-size:1rem;color:#9cf5d2;">🔥 Warm Velvet Rest</strong>
          <p class="muted" style="font-size:0.8rem;">Restore <strong>+${healAmt} Shared Party HP</strong> (${partyHp} → ${Math.min(partyMaxHp, partyHp + healAmt)}).</p>
        </button>
        <button class="mini-card stack" data-spire-camp="upgrade" ${upgradable.length ? '' : 'disabled'} style="text-align:left;cursor:pointer;border-color:var(--gold);gap:6px;padding:14px;">
          <strong style="font-size:1rem;color:var(--gold-soft);">⚒️ Forge Upgrade (+)</strong>
          <p class="muted" style="font-size:0.8rem;">Permanently upgrade a card in your deck for stronger Damage, Block, or Heal!</p>
        </button>
        <button class="mini-card stack" data-spire-camp="enchant" ${enchantable.length ? '' : 'disabled'} style="text-align:left;cursor:pointer;border-color:#c084fc;gap:6px;padding:14px;">
          <strong style="font-size:1rem;color:#e2c6ff;">✦ StS2 Card Enchantment</strong>
          <p class="muted" style="font-size:0.8rem;">Infuse a card with Gilded, Blazing, Swift, or Co-Op Sync magic!</p>
        </button>
      </div>

      ${
        upgradable.length
          ? `<div class="mini-card stack" style="gap:6px;">
              <div class="dim" style="font-size:0.74rem;">Or pick a specific card to Upgrade (+):</div>
              <div class="row" style="gap:6px;flex-wrap:wrap;">
                ${upgradable
                  .map((c) => {
                    const def = getSpireCardDef(c.cardId);
                    return `<button class="btn btn-ghost btn-xs" data-spire-camp="upgrade" data-spire-camp-card="${esc(c.uid)}">⚒️ ${def.icon} ${esc(def.name)}+</button>`;
                  })
                  .join('')}
              </div>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderSpireShopView(run) {
  const shop = run.shopStock;
  const relic = shop.relic ? getSpireRelicDef(shop.relic.relicId) : null;
  const shopHealAmt = Math.max(28, Math.round((run.partyMaxHp ?? run.maxHp ?? 100) * 0.28));

  // Group shop cards into per-hero class shelves + Universal Spire shelf!
  const shelves = [];
  const shelfByKey = new Map();
  (shop.cards || []).forEach((slot, idx) => {
    const key = typeof slot.ownerSeat === 'number' ? `seat_${slot.ownerSeat}` : 'universal';
    if (!shelfByKey.has(key)) {
      const shelf = {
        key,
        ownerSeat: typeof slot.ownerSeat === 'number' ? slot.ownerSeat : null,
        title:
          typeof slot.ownerSeat === 'number'
            ? `${slot.heroIcon || '⚔️'} P${slot.ownerSeat + 1} · ${slot.heroName || 'Hero'} Class Boutique`
            : `✨ Universal Spire Vault`,
        accent: slot.heroAccent || '#f0b85b',
        items: []
      };
      shelfByKey.set(key, shelf);
      shelves.push(shelf);
    }
    shelfByKey.get(key).items.push({ slot, idx });
  });

  const renderShopCardTile = ({ slot, idx }) => {
    const def = getSpireCardDef(slot.cardId, run.balanceSnapshot);
    const st = getSpireCardStyle(def.type, def);
    const chips = getSpireCardEffectChips(def, {}, null, run);
    const canBuy = !slot.bought && run.gold >= slot.price;
    return `
      <div class="mini-card spire-library-card ${st.typeCls} stack" style="gap:5px;padding:8px;border-color:${st.border};background:${st.bg};opacity:${slot.bought ? '0.4' : '1'};">
        <div class="between" style="gap:4px;align-items:center;">
          <span class="spire-mana-pill ${def.cost === 0 ? 'is-free' : ''}">⚡${def.cost}</span>
          <strong style="font-size:0.76rem;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(def.name)}</strong>
          ${def._balanceRevBase > 0 ? `<span class="tag tag-violet" style="font-size:0.56rem;padding:1px 4px;">⚖️v${def._balanceRevBase}</span>` : ''}
          ${def.rarity === 'rare' ? `<span class="tag tag-gold" style="font-size:0.58rem;padding:1px 5px;">★</span>` : ''}
        </div>
        <div class="spire-card-art-frame is-wide">${renderSpireCardArtSvg(def)}</div>
        <div class="spire-effect-chips">
          ${chips.slice(0, 2).map((cp) => `<span class="spire-eff-chip is-${cp.cls}">${cp.text}</span>`).join('')}
        </div>
        <div style="font-size:0.68rem;color:#ecd9e7;">${esc(formatCardDesc(def, run.balanceSnapshot))}</div>
        <button class="btn btn-gold btn-xs" data-spire-shop-buy="card:${idx}" ${canBuy ? '' : 'disabled'} style="margin-top:auto;">
          ${slot.bought ? '✓ Bought' : `Buy · $${slot.price}`}
        </button>
      </div>`;
  };

  return `
    <div class="stack" style="gap:12px;">
      <div class="between">
        <strong style="color:var(--gold-soft);">🛒 Spend Run Gold ($${run.gold}) — Class-Specific Boutique (Zero Starter Cards!):</strong>
        <button class="btn btn-gold btn-sm" data-spire-leave-shop>Leave Shop → Map</button>
      </div>

      ${shelves
        .map(
          (sh) => `
          <div class="mini-card stack" style="gap:7px;border-color:${esc(sh.accent)};background:rgba(18,12,30,0.72);">
            <strong style="font-size:0.84rem;color:${esc(sh.accent)};">${esc(sh.title)}</strong>
            <div class="${sh.items.length >= 3 ? 'grid-3' : 'grid-2'}" style="gap:8px;">
              ${sh.items.map(renderShopCardTile).join('')}
            </div>
          </div>`
        )
        .join('')}

      ${
        Array.isArray(shop.potions) && shop.potions.length
          ? `<div class="mini-card stack" style="gap:7px;border-color:#38bdf8;background:rgba(14,22,38,0.78);">
              <strong style="font-size:0.84rem;color:#7dd3fc;">🧪 Unlimited Potion Apothecary (Carried: ${(run.potions || []).length} · ∞ Capacity!)</strong>
              <div class="grid-3" style="gap:8px;">
                ${shop.potions
                  .map((ps, pi) => {
                    const p = getSpirePotionDef(ps.potId);
                    const canBuyP = !ps.bought && run.gold >= ps.price;
                    return `
                      <div class="mini-card stack" style="gap:5px;padding:8px;border-color:rgba(56,189,248,0.45);opacity:${ps.bought ? '0.45' : '1'};">
                        <strong style="font-size:0.78rem;color:#e0f2fe;">${p.icon} ${esc(p.name)}</strong>
                        <div class="dim" style="font-size:0.68rem;">${esc(p.desc)}</div>
                        <button class="btn btn-gold btn-xs" data-spire-shop-buy="potion:${pi}" ${canBuyP ? '' : 'disabled'} style="margin-top:auto;">
                          ${ps.bought ? '✓ Bought' : `Buy · $${ps.price}`}
                        </button>
                      </div>`;
                  })
                  .join('')}
              </div>
            </div>`
          : ''
      }

      <div class="grid-3" style="gap:9px;">
        ${
          relic
            ? `<div class="mini-card stack" style="gap:6px;border-color:var(--gold);">
                <strong>${relic.icon} Relic: ${esc(relic.name)}</strong>
                <div class="dim" style="font-size:0.74rem;">${esc(relic.desc)}</div>
                <button class="btn btn-gold btn-xs" data-spire-shop-buy="relic:0" ${!shop.relic.bought && run.gold >= shop.relic.price ? '' : 'disabled'}>
                  ${shop.relic.bought ? '✓ Owned' : `Buy Relic · $${shop.relic.price}`}
                </button>
              </div>`
            : ''
        }
        <div class="mini-card stack" style="gap:6px;border-color:#c084fc;">
          <strong>✦ Enchant a Deck Card</strong>
          <div class="dim" style="font-size:0.74rem;">Add a random StS2 Enchantment (Gilded, Blazing, Swift, Co-Op Sync).</div>
          <button class="btn btn-gold btn-xs" data-spire-shop-buy="enchant:0" ${!shop.enchantUsed && run.gold >= shop.enchantPrice ? '' : 'disabled'}>
            ${shop.enchantUsed ? '✓ Used' : `Enchant · $${shop.enchantPrice}`}
          </button>
        </div>
        <div class="mini-card stack" style="gap:6px;border-color:#38d399;">
          <strong>🥂 Champagne Recovery (+${shopHealAmt} Party HP)</strong>
          <div class="dim" style="font-size:0.74rem;">Heal your unified Shared Party HP before the next showdown.</div>
          <button class="btn btn-gold btn-xs" data-spire-shop-buy="heal:0" ${!shop.healUsed && run.gold >= shop.healPrice ? '' : 'disabled'}>
            ${shop.healUsed ? '✓ Healed' : `Heal · $${shop.healPrice}`}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderSpireEventChoiceArtSvg(artKey = 'golden_enchant', { large = false } = {}) {
  const w = large ? 176 : 92;
  const h = large ? 124 : 74;
  const themes = {
    angel_return: {
      bg1: '#0c2a3a', bg2: '#1e3a5f', glow: '#38bdf8',
      body: `<circle cx="46" cy="36" r="24" fill="#38bdf8" opacity="0.22" class="sts2-ev-pulse"/>
        <path d="M22 44 Q34 22 46 34 Q58 22 70 44 Q58 40 46 46 Q34 40 22 44 Z" fill="#f8fafc" stroke="#bae6fd" stroke-width="1.6"/>
        <rect x="36" y="42" width="20" height="14" rx="3" fill="#f59e0b" stroke="#fef08a" stroke-width="1.4"/>
        <circle cx="46" cy="22" r="5" fill="#fde047" class="sts2-ev-float"/>`
    },
    shadow_cash: {
      bg1: '#1b0b28', bg2: '#3b0764', glow: '#c084fc',
      body: `<rect x="20" y="28" width="52" height="32" rx="6" fill="#27133a" stroke="#c084fc" stroke-width="1.8"/>
        <rect x="35" y="21" width="22" height="8" rx="3" fill="none" stroke="#e9d5ff" stroke-width="2"/>
        <rect x="29" y="36" width="34" height="14" rx="2" fill="#22c55e" stroke="#bbf7d0" stroke-width="1.2"/>
        <text x="46" y="47" text-anchor="middle" font-size="11" font-weight="900" fill="#052e16">$$$</text>
        <circle cx="24" cy="22" r="2.5" fill="#f472b6" class="sts2-ev-spark"/><circle cx="72" cy="20" r="2.5" fill="#fde047" class="sts2-ev-spark"/>`
    },
    balanced_relic: {
      bg1: '#2a1c0c', bg2: '#5c3610', glow: '#f59e0b',
      body: `<line x1="46" y1="16" x2="46" y2="58" stroke="#fde047" stroke-width="2.5"/>
        <line x1="22" y1="26" x2="70" y2="26" stroke="#fbbf24" stroke-width="2.5"/>
        <path d="M18 42 Q26 52 34 42 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/>
        <path d="M58 42 Q66 52 74 42 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/>
        <polygon points="46,10 51,19 46,24 41,19" fill="#fef08a" class="sts2-ev-float"/>`
    },
    refuse_sabotage: {
      bg1: '#0a2e26', bg2: '#115e59', glow: '#34d399',
      body: `<polygon points="46,12 72,26 72,48 46,62 20,48 20,26" fill="#0f766e" stroke="#5eead4" stroke-width="2"/>
        <path d="M35 37 L43 46 L59 27" fill="none" stroke="#fef08a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="46" cy="37" r="22" fill="none" stroke="#a7f3d0" stroke-width="1.2" stroke-dasharray="4 4" class="sts2-ev-spin"/>`
    },
    sabotage_relic: {
      bg1: '#350817', bg2: '#6b0f26', glow: '#fb7185',
      body: `<rect x="18" y="34" width="56" height="24" rx="4" fill="#1e1b2e" stroke="#fb7185" stroke-width="1.8"/>
        <circle cx="30" cy="46" r="4" fill="#f43f5e"/><circle cx="46" cy="46" r="4" fill="#fbbf24"/><circle cx="62" cy="46" r="4" fill="#f43f5e"/>
        <path d="M44 12 L34 32 L46 32 L38 50 L60 26 L48 26 Z" fill="#fde047" stroke="#f97316" stroke-width="1.4" class="sts2-ev-pulse"/>`
    },
    rehearse_vitality: {
      bg1: '#092c20', bg2: '#14532d', glow: '#4ade80',
      body: `<path d="M46 58 C24 44 20 26 32 19 C39 15 44 21 46 25 C48 21 53 15 60 19 C72 26 68 44 46 58 Z" fill="#22c55e" stroke="#bbf7d0" stroke-width="2" class="sts2-ev-pulse"/>
        <path d="M46 27 L46 47 M36 37 L56 37" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`
    },
    golden_enchant: {
      bg1: '#231246', bg2: '#4c1d95', glow: '#e879f9',
      body: `<rect x="30" y="16" width="32" height="44" rx="5" fill="#1e1b4b" stroke="#fde047" stroke-width="2.2"/>
        <polygon points="46,24 51,35 62,38 51,41 46,52 41,41 30,38 41,35" fill="#fde047" class="sts2-ev-pulse"/>
        <circle cx="22" cy="22" r="3" fill="#e879f9" class="sts2-ev-spark"/><circle cx="71" cy="26" r="3" fill="#38bdf8" class="sts2-ev-spark"/>`
    },
    blood_pact: {
      bg1: '#2d0611', bg2: '#5f0921', glow: '#f43f5e',
      body: `<rect x="26" y="14" width="40" height="48" rx="4" fill="#fef2f2" stroke="#b91c1c" stroke-width="2"/>
        <line x1="33" y1="26" x2="59" y2="26" stroke="#991b1b" stroke-width="2"/><line x1="33" y1="35" x2="56" y2="35" stroke="#991b1b" stroke-width="2"/>
        <path d="M46 39 C46 39 55 48 55 53 C55 58 51 61 46 61 C41 61 37 58 37 53 C37 48 46 39 46 39 Z" fill="#e11d48" stroke="#fda4af" stroke-width="1.3" class="sts2-ev-pulse"/>`
    },
    warm_huddle: {
      bg1: '#2e160d', bg2: '#6b2714', glow: '#fb923c',
      body: `<circle cx="33" cy="36" r="10" fill="#fde68a" stroke="#f59e0b" stroke-width="1.6"/>
        <circle cx="59" cy="36" r="10" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.6"/>
        <path d="M46 28 C41 21 34 25 38 33 L46 42 L54 33 C58 25 51 21 46 28 Z" fill="#f43f5e" class="sts2-ev-float"/>
        <ellipse cx="46" cy="56" rx="28" ry="8" fill="#f97316" opacity="0.35"/>`
    },
    mystery_crate: {
      bg1: '#2b1b09', bg2: '#63390e', glow: '#facc15',
      body: `<rect x="21" y="28" width="50" height="32" rx="5" fill="#92400e" stroke="#fde047" stroke-width="2"/>
        <path d="M19 30 L46 16 L73 30 Z" fill="#b45309" stroke="#fef08a" stroke-width="1.8"/>
        <rect x="41" y="34" width="10" height="14" rx="2" fill="#fde047"/>
        <circle cx="46" cy="14" r="5" fill="#fef08a" opacity="0.85" class="sts2-ev-pulse"/>`
    },
    nurse_clinic: {
      bg1: '#0a2a30', bg2: '#134e4a', glow: '#2dd4bf',
      body: `<rect x="22" y="20" width="48" height="38" rx="9" fill="#f8fafc" stroke="#2dd4bf" stroke-width="2.2"/>
        <path d="M46 28 L46 50 M35 39 L57 39" stroke="#e11d48" stroke-width="6" stroke-linecap="round"/>
        <circle cx="72" cy="18" r="4" fill="#5eead4" class="sts2-ev-float"/>`
    },
    rigged_bet: {
      bg1: '#23160a', bg2: '#4d2b0c', glow: '#f59e0b',
      body: `<rect x="20" y="22" width="26" height="26" rx="5" fill="#fef3c7" stroke="#b45309" stroke-width="2" transform="rotate(-10 33 35)"/>
        <rect x="46" y="26" width="26" height="26" rx="5" fill="#fde68a" stroke="#92400e" stroke-width="2" transform="rotate(12 59 39)"/>
        <circle cx="33" cy="35" r="2.6" fill="#991b1b"/><circle cx="59" cy="39" r="2.6" fill="#991b1b"/>
        <circle cx="53" cy="33" r="2.2" fill="#991b1b"/><circle cx="65" cy="45" r="2.2" fill="#991b1b"/>`
    },
    astral_forge: {
      bg1: '#121036', bg2: '#312e81', glow: '#818cf8',
      body: `<path d="M22 52 L70 52 L62 40 L30 40 Z" fill="#475569" stroke="#c7d2fe" stroke-width="1.6"/>
        <polygon points="46,12 52,27 68,29 55,38 59,52 46,43 33,52 37,38 24,29 40,27" fill="#fde047" opacity="0.92" class="sts2-ev-pulse"/>`
    },
    heart_bond: {
      bg1: '#2e0f2d', bg2: '#6b1a52', glow: '#f472b6',
      body: `<path d="M36 52 C20 41 18 27 28 22 C33 19 37 24 38 27 C39 24 43 19 48 22 C58 27 56 41 36 52 Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="1.6"/>
        <path d="M56 54 C40 43 38 29 48 24 C53 21 57 26 58 29 C59 26 63 21 68 24 C78 29 76 43 56 54 Z" fill="#fbbf24" opacity="0.88" stroke="#fef08a" stroke-width="1.6" class="sts2-ev-float"/>`
    },
    gilded_mirror: {
      bg1: '#1a1a3a', bg2: '#3b3670', glow: '#facc15',
      body: `<ellipse cx="46" cy="37" rx="22" ry="27" fill="#38bdf8" stroke="#facc15" stroke-width="3.5"/>
        <ellipse cx="46" cy="37" rx="15" ry="20" fill="#bae6fd" opacity="0.5"/>
        <line x1="36" y1="22" x2="54" y2="50" stroke="#ffffff" stroke-width="3" opacity="0.65" class="sts2-ev-pulse"/>`
    },
    batchoy_feast: {
      bg1: '#2d1409', bg2: '#5c260f', glow: '#fb923c',
      body: `<path d="M20 38 C20 56 32 60 46 60 C60 60 72 56 72 38 Z" fill="#dc2626" stroke="#fde047" stroke-width="2"/>
        <ellipse cx="46" cy="38" rx="26" ry="7" fill="#fef08a" stroke="#f59e0b" stroke-width="1.5"/>
        <path d="M34 26 Q38 18 34 12 M46 24 Q50 16 46 10 M58 26 Q62 18 58 12" fill="none" stroke="#fff7ed" stroke-width="2.2" stroke-linecap="round" class="sts2-ev-float"/>`
    },
    halo_sugar: {
      bg1: '#25103d', bg2: '#5b21b6', glow: '#d8b4fe',
      body: `<path d="M30 34 L36 60 L56 60 L62 34 Z" fill="#e9d5ff" stroke="#f472b6" stroke-width="1.8"/>
        <circle cx="46" cy="28" r="14" fill="#a855f7" stroke="#f5d0fe" stroke-width="1.6"/>
        <circle cx="40" cy="22" r="5" fill="#fde047"/><circle cx="53" cy="24" r="4" fill="#fb7185"/>
        <circle cx="24" cy="18" r="2.5" fill="#fde047" class="sts2-ev-spark"/><circle cx="68" cy="20" r="2.5" fill="#5eead4" class="sts2-ev-spark"/>`
    },
    lucky_charm: {
      bg1: '#291224', bg2: '#5c1846', glow: '#f472b6',
      body: `<circle cx="46" cy="25" r="10" fill="#fb7185"/><circle cx="57" cy="34" r="10" fill="#f472b6"/>
        <circle cx="52" cy="48" r="10" fill="#fb7185"/><circle cx="40" cy="48" r="10" fill="#f472b6"/>
        <circle cx="35" cy="34" r="10" fill="#fb7185"/>
        <circle cx="46" cy="37" r="7" fill="#fde047" class="sts2-ev-pulse"/>`
    }
  };
  const t = themes[artKey] || themes.golden_enchant;
  const gId = `evg_${_spireSvgSeq++}`;
  return `
    <svg class="sts2-ev-art-svg ${large ? 'is-large' : ''}" viewBox="0 0 92 74" width="${w}" height="${h}" aria-hidden="true">
      <defs>
        <linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${t.bg1}"/>
          <stop offset="100%" stop-color="${t.bg2}"/>
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="90" height="72" rx="11" fill="url(#${gId})" stroke="${t.glow}" stroke-opacity="0.7" stroke-width="1.6"/>
      ${t.body}
    </svg>`;
}

function renderSpireEventView(run) {
  const ev = run.activeEvent;
  if (ev?.resolvedChoice) {
    const rc = ev.resolvedChoice;
    const animCls = `is-anim-${esc(rc.anim || 'radiant')}`;
    const chips = Array.isArray(rc.parts) && rc.parts.length ? rc.parts : [rc.summary || 'Resolved!'];
    return `
      <div class="sts2-event-outcome-stage ${animCls}">
        <div class="sts2-event-outcome-burst" aria-hidden="true"></div>
        <div class="sts2-event-outcome-art">
          ${renderSpireEventChoiceArtSvg(rc.art || 'golden_enchant', { large: true })}
        </div>
        <div class="sts2-event-outcome-badge">✨ STORY CHOICE RESOLVED</div>
        <h3 class="sts2-event-outcome-title">${esc(rc.label || ev.title)}</h3>
        <div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap;margin:6px 0 12px;">
          ${chips.map((p) => `<span class="tag tag-gold" style="font-size:0.78rem;font-weight:800;">${esc(p)}</span>`).join('')}
        </div>
        <button type="button" class="btn btn-gold" data-spire-finish-event style="min-width:220px;font-size:0.92rem;font-weight:900;">
          📜 Continue to Act Map →
        </button>
      </div>
    `;
  }
  return `
    <div class="stack" style="gap:12px;">
      <div class="mini-card sts2-event-hero-banner">
        <div style="font-size:1.15rem;font-weight:800;color:var(--gold-soft);margin-bottom:6px;">${ev.icon} ${esc(ev.title)}</div>
        <p style="font-size:0.9rem;color:#fff0f6;line-height:1.5;margin:0;">${esc(ev.desc)}</p>
      </div>
      <div class="stack" style="gap:10px;">
        ${ev.choices
          .map(
            (ch, idx) => `
            <button type="button" class="choice-btn sts2-event-choice-card is-anim-${esc(ch.anim || 'radiant')}" data-spire-event-choice="${idx}">
              <div class="sts2-event-choice-art">
                ${renderSpireEventChoiceArtSvg(ch.art || 'golden_enchant')}
              </div>
              <div class="sts2-event-choice-copy">
                <span class="choice-style">${esc(ch.tag)}</span>
                <div style="font-size:0.92rem;font-weight:700;color:#fff7fb;margin-top:3px;">${esc(ch.label)}</div>
              </div>
            </button>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderSpireEndScreen(run) {
  const s = run.lastSummary || {};
  const won = run.status === 'victory';
  return `
    <div class="mini-card stack" style="gap:12px;text-align:center;padding:22px;border-color:${won ? 'var(--gold)' : '#e04265'};background:${won ? 'rgba(46,24,42,0.92)' : 'rgba(42,10,20,0.92)'};">
      <div style="font-size:2.4rem;">${won ? '👑🏆✨' : '💀🕯️'}</div>
      <h2>${won ? 'GRAND VELVET SPIRE CONQUERED!' : 'PERMADEATH — RUN ENDED'}</h2>
      <p class="muted" style="font-size:0.92rem;">${esc(s.reason || '')}</p>
      <div style="max-width:620px;margin:4px auto 0;width:100%;text-align:left;">${renderAiFlirtBannerCardHtml({ mode: won ? 'victory' : 'defeat' })}</div>
      ${won ? `<div style="max-width:620px;margin:6px auto 0;width:100%;text-align:left;">${renderVictoryVideoSlotHtml({ gameTitle: 'Velvet Spire' })}</div>` : ''}

      <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap;">
        <span class="tag tag-gold">🗼 Floors Cleared: <strong>${s.floorsCleared || run.floor} / ${run.maxFloors}</strong></span>
        <span class="tag tag-emerald">💰 Studio Cash: <strong>+$${s.cashPayout || 0}</strong></span>
        ${s.repGain ? `<span class="tag tag-gold">⭐ Rep +${s.repGain}</span>` : ''}
        ${s.masteryUpdate ? `<span class="tag tag-emerald">🥋 +${s.masteryUpdate.xpGained} Spire Mastery XP</span>` : ''}
        ${s.mmrUpdate ? `<span class="tag tag-gold">🏅 ${esc(s.mmrUpdate.deviceIcon || '🖥️')} Spire${s.mmrUpdate.comboLabel ? ` · ${esc(s.mmrUpdate.comboLabel)}` : ''} MMR: ${s.mmrUpdate.prevMmr} → ${s.mmrUpdate.newMmr} (${s.mmrUpdate.delta >= 0 ? '+' : ''}${s.mmrUpdate.delta})</span>` : ''}
      </div>
      <div class="dim" style="font-size:0.78rem;">Squad: ${esc(s.squadNames || '')} · Cards Played: ${run.cardsPlayed} · Relics: ${run.relics.length}</div>
      ${
        s.balanceReport?.patches?.length
          ? `<div class="mini-card" style="max-width:620px;margin:4px auto 0;width:100%;padding:8px 12px;border-color:rgba(168,85,247,0.55);background:rgba(32,16,52,0.85);text-align:left;font-size:0.76rem;">
              <strong style="color:#e9d5ff;">⚖️ Ultra-Slow Auto-Balance Queued for Next Run (Patch v${s.balanceReport.patchVersion}):</strong>
              <div style="margin-top:4px;color:#fef08a;">
                ${s.balanceReport.patches.map((p) => `<div>${p.direction === 'buff' ? '▲' : '▼'} <strong>${esc(p.name)}</strong>: ${esc(p.diffText)}</div>`).join('')}
              </div>
            </div>`
          : ''
      }

      <div class="row" style="justify-content:center;gap:8px;margin-top:8px;flex-wrap:wrap;">
        <button class="btn btn-gold" data-spire-requeue title="Instant Requeue with your same hero squad — fresh Spire map, new enemies, and a new random AI ally (unless a partner is locked)!">🔁 Requeue (Same Heroes)</button>
        <button class="btn btn-primary" data-spire-new-lobby>🃏 Change Heroes / New Lobby</button>
        <button class="btn btn-ghost" data-open-balance-lab="spire">📊 Balance &amp; Stats Lab</button>
        <button class="btn btn-ghost" data-open-leaderboard="velvet_spire">🏆 View Spire Leaderboard</button>
        <button class="btn btn-ghost" data-close-modal>Return to Studio</button>
      </div>
    </div>
  `;
}
