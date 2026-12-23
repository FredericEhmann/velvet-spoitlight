// Velvet & Spotlight — 🏺 VASE SMASHER ENDLESS (Xbox 360 Plants-vs-Zombies Vasebreaker Endless Homage!)
// Full 60fps Canvas, 5×9 Garden Lawn, Exact Xbox Controller Reticle Controls (1P & 2P Couch/Online Co-Op!),
// Terracotta & Green Plant Vases, Plantern X-Ray Vision, Pea/Frost/Wall-Nut/Squash/Cherry Defenders & Endless Streaks!

import { audio } from '../engine/audio.js';
import { getUniversalMmrDifficulty } from '../engine/teamArenaMmr.js';
import { showOpponentReactionToast } from '../engine/allyHypeAnnouncer.js';
import { VOICE_PRIORITY } from '../engine/voice.js';
import { gamepad } from '../engine/gamepad.js';
import { getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { mapClientToCanvas } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml
} from '../engine/minigameAssists.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  drawCuteDefender,
  drawCuteReticle,
  drawCuteShambler,
  drawCuteSunOrb,
  drawCuteVase,
  drawGardenBackdrop
} from './vaseSmasherArt.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const DEFENDERS = {
  pea: { id: 'pea', icon: '🌻', name: 'Star-Pea', role: 'Shoot', hp: 90, color: '#4ade80', bg: 'linear-gradient(180deg,#166534,#052e16)', desc: 'Fires fast golden star-peas down the lane!' },
  threepeater: { id: 'threepeater', icon: '🌿', name: 'Threepeater', role: '3-Lane', hp: 95, color: '#22c55e', bg: 'linear-gradient(180deg,#15803d,#052e16)', desc: 'Triple-Shot Plant! Fires 3 peas at once across its lane AND the lanes above & below!' },
  splitpea: { id: 'splitpea', icon: '🫛', name: 'Split Pea', role: 'Fwd+Back', hp: 95, color: '#10b981', bg: 'linear-gradient(180deg,#065f46,#022c22)', desc: 'Backshooting Plant! Fires 1 pea FORWARD and 2 rapid peas BACKWARD to clear rear zombies!' },
  snow: { id: 'snow', icon: '❄️', name: 'Frost-Pea', role: 'Freeze', hp: 90, color: '#60a5fa', bg: 'linear-gradient(180deg,#1e3a8a,#0f172a)', desc: 'Chills & slows shamblers by 50% (and slows Jack-in-the-Box fuses)!' },
  nut: { id: 'nut', icon: '🥜', name: 'Velvet Nut', role: 'Shield', hp: 280, color: '#d97706', bg: 'linear-gradient(180deg,#78350f,#291509)', desc: 'Cute armored shield blocking rushers!' },
  squash: { id: 'squash', icon: '🥔', name: 'Hop-Squash', role: 'Crush', hp: 100, color: '#a3e635', bg: 'linear-gradient(180deg,#3f6212,#1a2e05)', desc: 'Leaps & flattens the nearest rusher (350 DMG)!' },
  cherry: { id: 'cherry', icon: '🍒', name: 'Cherry-Pop', role: '3×3 Boom', hp: 80, color: '#f43f5e', bg: 'linear-gradient(180deg,#881337,#2a0814)', desc: '3×3 confetti explosion (480 DMG)!' },
  lantern: { id: 'lantern', icon: '💡', name: 'X-Ray Lamp', role: 'Reveal', hp: 85, color: '#facc15', bg: 'linear-gradient(180deg,#713f12,#271706)', desc: 'Reveals what hides inside 3×3 mystery vases!' }
};

function renderSeedPacketSvg(type) {
  if (type === 'pea') {
    return `<svg viewBox="0 0 64 44" width="54" height="36" aria-hidden="true">
      <ellipse cx="30" cy="39" rx="14" ry="4" fill="#15803d"/>
      <path d="M29 38 Q30 28 28 22" stroke="#22c55e" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="28" cy="18" r="11" fill="#4ade80" stroke="#dcfce7" stroke-width="1.8"/>
      <ellipse cx="42" cy="18" rx="6.5" ry="5.5" fill="#22c55e" stroke="#dcfce7" stroke-width="1.5"/>
      <circle cx="44" cy="18" r="2.8" fill="#052e16"/>
      <circle cx="25" cy="16" r="2.1" fill="#141016"/><circle cx="31" cy="16" r="2.1" fill="#141016"/>
      <circle cx="24.4" cy="15.3" r="0.8" fill="#fff"/><circle cx="30.4" cy="15.3" r="0.8" fill="#fff"/>
      <ellipse cx="22" cy="20" rx="2.4" ry="1.3" fill="#ff7eb6" opacity="0.8"/>
      <path d="M26 21 Q28 23.5 30 21" stroke="#141016" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  if (type === 'threepeater') {
    return `<svg viewBox="0 0 64 44" width="54" height="36" aria-hidden="true">
      <ellipse cx="30" cy="40" rx="15" ry="3.5" fill="#15803d"/>
      <path d="M29 38 Q22 25 18 14 M30 38 Q33 25 35 18 M30 38 Q26 30 22 28" stroke="#22c55e" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <circle cx="19" cy="12" r="7.5" fill="#4ade80" stroke="#dcfce7" stroke-width="1.4"/>
      <circle cx="37" cy="18" r="8" fill="#4ade80" stroke="#dcfce7" stroke-width="1.4"/>
      <circle cx="23" cy="28" r="7.5" fill="#22c55e" stroke="#dcfce7" stroke-width="1.4"/>
      <ellipse cx="28" cy="12" rx="4" ry="3.2" fill="#16a34a"/><ellipse cx="47" cy="18" rx="4.5" ry="3.6" fill="#16a34a"/><ellipse cx="32" cy="28" rx="4" ry="3.2" fill="#16a34a"/>
      <circle cx="18" cy="11" r="1.4" fill="#141016"/><circle cx="36" cy="17" r="1.5" fill="#141016"/><circle cx="22" cy="27" r="1.4" fill="#141016"/>
    </svg>`;
  }
  if (type === 'splitpea') {
    return `<svg viewBox="0 0 64 44" width="54" height="36" aria-hidden="true">
      <ellipse cx="32" cy="39" rx="15" ry="4" fill="#065f46"/>
      <path d="M32 38 L32 22" stroke="#10b981" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="23" cy="19" r="9.5" fill="#10b981" stroke="#a7f3d0" stroke-width="1.6"/>
      <ellipse cx="11" cy="19" rx="5.5" ry="4.8" fill="#059669" stroke="#a7f3d0" stroke-width="1.3"/>
      <circle cx="41" cy="19" r="9.5" fill="#34d399" stroke="#d1fae5" stroke-width="1.6"/>
      <ellipse cx="53" cy="19" rx="5.5" ry="4.8" fill="#10b981" stroke="#d1fae5" stroke-width="1.3"/>
      <circle cx="22" cy="17.5" r="1.7" fill="#022c22"/><circle cx="42" cy="17.5" r="1.7" fill="#022c22"/>
      <text x="32" y="10" text-anchor="middle" font-size="9" font-weight="900" fill="#fef08a">◀▶</text>
    </svg>`;
  }
  if (type === 'snow') {
    return `<svg viewBox="0 0 64 44" width="54" height="36" aria-hidden="true">
      <ellipse cx="30" cy="39" rx="14" ry="4" fill="#1d4ed8"/>
      <path d="M29 38 Q30 28 28 22" stroke="#38bdf8" stroke-width="5" stroke-linecap="round" fill="none"/>
      <polygon points="18,12 12,8 17,18 11,22 20,21" fill="#bae6fd"/>
      <circle cx="29" cy="18" r="11" fill="#60a5fa" stroke="#e0f2fe" stroke-width="1.8"/>
      <ellipse cx="43" cy="18" rx="6.5" ry="5.5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
      <circle cx="45" cy="18" r="2.8" fill="#0c4a6e"/>
      <circle cx="26" cy="16" r="2.1" fill="#0f172a"/><circle cx="32" cy="16" r="2.1" fill="#0f172a"/>
      <circle cx="25.4" cy="15.3" r="0.8" fill="#fff"/><circle cx="31.4" cy="15.3" r="0.8" fill="#fff"/>
      <path d="M27 21 Q29 23.5 31 21" stroke="#0f172a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  if (type === 'nut') {
    return `<svg viewBox="0 0 64 44" width="54" height="36" aria-hidden="true">
      <ellipse cx="32" cy="39" rx="16" ry="4" fill="#451a03"/>
      <path d="M20 14 Q32 4 44 14 Q48 26 42 36 Q32 40 22 36 Q16 26 20 14 Z" fill="#d97706" stroke="#fef3c7" stroke-width="2"/>
      <circle cx="26" cy="20" r="2.4" fill="#1c1917"/><circle cx="38" cy="20" r="2.4" fill="#1c1917"/>
      <circle cx="25.3" cy="19.2" r="0.9" fill="#fff"/><circle cx="37.3" cy="19.2" r="0.9" fill="#fff"/>
      <ellipse cx="22" cy="24" rx="2.6" ry="1.4" fill="#fb7185" opacity="0.75"/>
      <ellipse cx="42" cy="24" rx="2.6" ry="1.4" fill="#fb7185" opacity="0.75"/>
      <path d="M27 27 Q32 31 37 27" stroke="#1c1917" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  if (type === 'squash') {
    return `<svg viewBox="0 0 64 44" width="54" height="36" aria-hidden="true">
      <path d="M32 6 L35 12 L29 12 Z" fill="#65a30d"/>
      <path d="M24 12 Q32 7 40 12 Q47 26 43 37 Q32 41 21 37 Q17 26 24 12 Z" fill="#a3e635" stroke="#ecfccb" stroke-width="2"/>
      <line x1="22" y1="18" x2="29" y2="21" stroke="#1a2e05" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="42" y1="18" x2="35" y2="21" stroke="#1a2e05" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="26" cy="23" r="2.2" fill="#1a2e05"/><circle cx="38" cy="23" r="2.2" fill="#1a2e05"/>
      <path d="M27 30 Q32 27 37 30" stroke="#1a2e05" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  if (type === 'cherry') {
    return `<svg viewBox="0 0 64 44" width="54" height="36" aria-hidden="true">
      <path d="M22 24 Q28 10 34 8 Q38 14 42 24" stroke="#4ade80" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <circle cx="34" cy="7" r="3" fill="#fef08a"/>
      <circle cx="22" cy="28" r="10.5" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.8"/>
      <circle cx="42" cy="28" r="10.5" fill="#e11d48" stroke="#ffe4e6" stroke-width="1.8"/>
      <circle cx="19" cy="27" r="1.7" fill="#1f0a12"/><circle cx="25" cy="27" r="1.7" fill="#1f0a12"/>
      <circle cx="39" cy="27" r="1.7" fill="#1f0a12"/><circle cx="45" cy="27" r="1.7" fill="#1f0a12"/>
      <path d="M19 32 Q22 35 25 32" stroke="#1f0a12" stroke-width="1.5" fill="none"/>
      <path d="M39 32 Q42 35 45 32" stroke="#1f0a12" stroke-width="1.5" fill="none"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 64 44" width="54" height="36" aria-hidden="true">
    <circle cx="32" cy="22" r="17" fill="#facc15" opacity="0.28"/>
    <rect x="24" y="9" width="16" height="4" rx="2" fill="#b45309"/>
    <rect x="22" y="13" width="20" height="21" rx="7" fill="#fef08a" stroke="#f59e0b" stroke-width="2"/>
    <rect x="24" y="34" width="16" height="4" rx="2" fill="#b45309"/>
    <circle cx="28" cy="22" r="2" fill="#451a03"/><circle cx="36" cy="22" r="2" fill="#451a03"/>
    <path d="M29 27 Q32 30 35 27" stroke="#451a03" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </svg>`;
}

const ZOMBIE_TYPES = {
  basic: { id: 'basic', icon: '🧟', name: 'Stage-Crasher', hp: 105, speed: 22, dmg: 18, color: '#84cc16' },
  cone: { id: 'cone', icon: '🚧', name: 'Cone-Hat Diva', hp: 210, speed: 20, dmg: 20, color: '#fb923c' },
  bucket: { id: 'bucket', icon: '🪣', name: 'Bucket Bouncer', hp: 360, speed: 18, dmg: 24, color: '#94a3b8' },
  jackbox: { id: 'jackbox', icon: '💣🤡', name: 'Jack-in-the-Box Zombie', hp: 235, speed: 34, dmg: 22, color: '#f43f5e', explodes: true },
  imp: { id: 'imp', icon: '👶', name: 'Goblin Imp', hp: 75, speed: 44, dmg: 14, color: '#a3e635' },
  garg: { id: 'garg', icon: '👹', name: 'GARGANTUAR BOSS', hp: 540, speed: 12, dmg: 110, color: '#e11d48', isBoss: true }
};

// 👹🔊 Distinct Deep Pitched-Down Undead Zombie Personas (Gargantuars, Jack-in-the-Box, Shamblers & Imp!)
const PVZ_BOSS_PERSONAS = [
  { id: 'pvz_garg_boss', voiceCharId: 'pvz_garg_boss', name: 'Gargantuar Crushzilla', flag: '👹', portrait: '' },
  { id: 'pvz_garg_crusher', voiceCharId: 'pvz_garg_crusher', name: 'Mega-Gargantuar Vase-Crusher', flag: '🗿', portrait: '' },
  { id: 'pvz_garg_overlord', voiceCharId: 'pvz_garg_overlord', name: 'Dread Gargantuar Lord Stomp', flag: '👑👹', portrait: '' }
];
const PVZ_JACKBOX_PERSONA = {
  id: 'pvz_jackbox_zombie',
  voiceCharId: 'pvz_jackbox_zombie',
  name: 'Jack-in-the-Box Zombie',
  flag: '💣',
  portrait: ''
};
const PVZ_SHAMBLER_PERSONA = {
  id: 'pvz_zombie_shambler',
  voiceCharId: 'pvz_zombie_shambler',
  name: 'Undead Shambler',
  flag: '🧟',
  portrait: ''
};
const PVZ_GOBLIN_IMP_PERSONA = {
  id: 'pvz_goblin_imp',
  voiceCharId: 'pvz_goblin_imp',
  name: 'Goblin Imp Gremlin',
  flag: '👶',
  portrait: ''
};

const VASE_BEST_KEY = 'velvet_vase_best_streak_v1';

// Pure deterministic-safe Endless Wave planner (works cleanly for Level 1 -> Level 40 -> Level 999+!)
export function buildEndlessVaseWaveSpec(waveNum = 1, ROWS = 5, COLS = 9) {
  const lvl = Math.max(1, Math.floor(Number(waveNum) || 1));

  // Progressive PvZ Vasebreaker Endless board expansion (creeping closer to the house at high streaks!)
  let minCol = 4;
  let targetVases = 16;
  if (lvl === 1) {
    minCol = 4; targetVases = 16;
  } else if (lvl === 2) {
    minCol = 4; targetVases = 18;
  } else if (lvl <= 5) {
    minCol = 3; targetVases = 18 + (lvl - 2) * 2; // L3:20, L4:22, L5:24
  } else if (lvl <= 9) {
    minCol = 2; targetVases = 24 + (lvl - 5) * 2; // L6:26, L7:28, L8:30, L9:32
  } else if (lvl <= 19) {
    minCol = 2; targetVases = Math.min(35, 33 + Math.floor((lvl - 10) / 3)); // 33..35
  } else if (lvl <= 29) {
    minCol = 1; targetVases = Math.min(38, 36 + Math.floor((lvl - 20) / 4)); // 36..38
  } else {
    minCol = 1; targetVases = Math.min(40, 38 + Math.floor((lvl - 30) / 5)); // 38..40 (col 0 always open!)
  }

  const maxSpots = ROWS * (COLS - minCol);
  const totalVases = Math.min(maxSpots, targetVases);

  // 👹 More Giant Ugly Gargantuar Bosses every 10 levels!
  // L1-9: 1 Boss · L10-19: 2 Bosses · L20-29: 3 Bosses · L30-39: 4 Bosses · L40-49: 5 Bosses · L50+: 6+ Bosses!
  const desiredBosses = 1 + Math.floor(lvl / 10);

  // Plant share tightens smoothly as levels climb (56% on L1 -> 40% on L40+), while guaranteeing solvability!
  const plantRatio = Math.max(0.4, 0.56 - (lvl - 1) * 0.0042);
  let plantCount = Math.max(8, Math.round(totalVases * plantRatio));
  let zombieCount = Math.max(desiredBosses, totalVases - plantCount);
  if (plantCount + zombieCount > totalVases) {
    plantCount = Math.max(6, totalVases - zombieCount);
    zombieCount = totalVases - plantCount;
  }
  const bossCount = Math.min(desiredBosses, Math.max(1, zombieCount));

  // Safe Green Plant Vases taper naturally like high-streak PvZ Vasebreaker Endless!
  const greenCount = Math.min(plantCount, lvl <= 4 ? 5 : lvl <= 14 ? 4 : lvl <= 29 ? 3 : 2);

  // Guarantee tactical anti-boss tools + classic Vasebreaker Threepeater (3-lane) & Split Pea (backshooter)!
  const guaranteedPlants = [];
  const squashNeed = Math.min(Math.max(2, bossCount + 1), Math.max(2, Math.floor(plantCount * 0.32)));
  const cherryNeed = Math.min(Math.max(1, Math.ceil(bossCount * 0.55)), Math.max(1, Math.floor(plantCount * 0.18)));
  const lanternNeed = lvl >= 10 ? 2 : 1;
  for (let i = 0; i < squashNeed; i++) guaranteedPlants.push('squash');
  for (let i = 0; i < cherryNeed; i++) guaranteedPlants.push('cherry');
  for (let i = 0; i < lanternNeed; i++) guaranteedPlants.push('lantern');
  guaranteedPlants.push('threepeater', 'splitpea');
  if (lvl >= 3) guaranteedPlants.push('threepeater', 'splitpea');

  const fillerCycle = ['pea', 'threepeater', 'splitpea', 'snow', 'nut', 'threepeater', 'splitpea', 'squash'];
  const plantIds = [];
  for (let i = 0; i < plantCount; i++) {
    plantIds.push(i < guaranteedPlants.length ? guaranteedPlants[i] : fillerCycle[(i - guaranteedPlants.length) % fillerCycle.length]);
  }

  // Zombie roster escalates steadily: Exploding Jack-in-the-Box Zombies, Buckets, Imps, Cones & Multi-Gargantuars!
  const zombieIds = [];
  for (let i = 0; i < bossCount; i++) zombieIds.push('garg');
  const remZombies = zombieCount - bossCount;
  const jackboxCount = Math.min(Math.max(1, Math.floor((lvl + 1) / 3)), Math.max(1, Math.floor(remZombies * 0.28)));
  const remAfterJack = Math.max(0, remZombies - jackboxCount);
  const bucketFrac = lvl === 1 ? 0 : lvl <= 4 ? 0.24 : lvl <= 9 ? 0.36 : lvl <= 19 ? 0.48 : lvl <= 29 ? 0.58 : 0.66;
  const impFrac = lvl < 5 ? 0 : lvl < 15 ? 0.14 : 0.18;
  const coneFrac = lvl < 10 ? 0.42 : 0.26;
  const bucketCount = Math.round(remAfterJack * bucketFrac);
  const impCount = Math.round(remAfterJack * impFrac);
  const coneCount = Math.min(Math.max(0, remAfterJack - bucketCount - impCount), Math.round(remAfterJack * coneFrac));
  for (let i = 0; i < jackboxCount && zombieIds.length < zombieCount; i++) zombieIds.push('jackbox');
  for (let i = 0; i < bucketCount && zombieIds.length < zombieCount; i++) zombieIds.push('bucket');
  for (let i = 0; i < impCount && zombieIds.length < zombieCount; i++) zombieIds.push('imp');
  for (let i = 0; i < coneCount && zombieIds.length < zombieCount; i++) zombieIds.push('cone');
  while (zombieIds.length < zombieCount) zombieIds.push('basic');

  // Escalating HP & walk speed (challenging at Level 40+, always fair & crisp!)
  const zombieHpMult = Number((1 + Math.min(1.6, Math.max(0, lvl - 4) * 0.035)).toFixed(3));
  const zombieSpeedMult = Number((1 + Math.min(0.62, (lvl - 1) * 0.015)).toFixed(3));
  const bossHp = Math.round(540 + Math.min(680, (lvl - 1) * 18));

  return {
    lvl,
    minCol,
    totalVases,
    plantCount,
    zombieCount,
    bossCount,
    greenCount,
    plantIds,
    zombieIds,
    zombieHpMult,
    zombieSpeedMult,
    bossHp,
    isBossMilestone: lvl % 10 === 0
  };
}

let activeVaseCleanup = null;
export function cleanupVaseSmasher() {
  gamepad.setMinigameHandler(null);
  if (typeof activeVaseCleanup === 'function') {
    try { activeVaseCleanup(); } catch {}
    activeVaseCleanup = null;
  }
}

export function mountVaseSmasherGame(container, opts = {}) {
  const { charDef, coop: rawCoop = false, p1Name: rawP1Prop = 'Freder Seric', p2Name: rawP2Prop = 'GraxDRE', skillCalibration = null, onComplete } = opts;
  cleanupVaseSmasher();
  gamepad.clearFocus?.();

  const twoPadsConnected = () => (gamepad?.getCount ? gamepad.getCount() : 0) >= 2;
  const coop = Boolean(rawCoop || twoPadsConnected());

  // With 2 Controllers connected, ALWAYS show Freder Seric playing with GraxDRE!
  // Also guarantee distinct P1 vs P2 display names in all modes!
  const rawP1 = twoPadsConnected() ? 'Freder Seric' : (String(rawP1Prop || 'Freder Seric').trim() || 'Freder Seric');
  const rawP2 = twoPadsConnected() ? 'GraxDRE' : (String(rawP2Prop || 'GraxDRE').trim() || 'GraxDRE');
  let p1Name = rawP1;
  let p2Name = rawP2;
  if (p1Name.toLowerCase() === p2Name.toLowerCase()) {
    const altCharName = String(charDef?.name || '').trim();
    if (altCharName && altCharName.toLowerCase() !== p1Name.toLowerCase()) {
      p2Name = altCharName;
    } else {
      p1Name = `${rawP1} (P1)`;
      p2Name = `${rawP2} (P2)`;
    }
  }
  const p1Short = p1Name.split(/\s+/)[0].slice(0, 8);
  const p2Short = p2Name.split(/\s+/)[0].slice(0, 8);

  const vaseMmr = Math.round(Number(skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000));
  const vaseMmrDiff = getUniversalMmrDifficulty(vaseMmr);
  const first = (charDef?.name || 'Marisol').split(' ')[0];
  const ROWS = 5;
  const COLS = 9;
  const W = 864;
  const H = 440;
  const MARGIN_L = 54;
  const MARGIN_T = 20;
  const CELL_W = (W - MARGIN_L - 18) / COLS;
  const CELL_H = (H - MARGIN_T - 18) / ROWS;

  let streak = 1;
  let bestStreak = 1;
  try {
    bestStreak = Math.max(1, Number(localStorage.getItem(VASE_BEST_KEY)) || 1);
  } catch {}
  let score = 0;
  let sunBank = vaseMmr < 920 ? 75 : vaseMmr >= 1400 ? 25 : 50;
  let vasesSmashedTotal = 0;
  let zombiesDefeatedTotal = 0;
  let paused = false;
  let finished = false;
  let animT = 0;
  let lastTs = performance.now();
  let raf = null;
  let waveTransitionT = 0;
  let waveTransitionTitle = '';
  let waveTransitionSub = '';
  let pendingBonusSeeds = 0;
  let currentWaveSpec = buildEndlessVaseWaveSpec(1, ROWS, COLS);

  let vases = []; // { r, c, kind: 'green'|'brown', contentType: 'plant'|'zombie', contentId, revealed, popT, popDelay }
  let plants = []; // { id, r, c, type, hp, maxHp, cd, bounce, hopping, hopT, targetX }
  let zombies = []; // { id, r, x, type, hp, maxHp, speed, chillT, hitFlash, wobble, popT, hatPopped }
  let peas = []; // { x, y, r, vx, frost, trail }
  let sunOrbs = []; // { id, x, y, vy, targetY, magnet, val, life, trail }
  let shards = []; // { x, y, vx, vy, rot, vrot, col, size, shape, life }
  let rings = []; // { x, y, r, maxR, col, width, life }
  let callouts = []; // { text, x, y, col, life, maxLife }
  let seedTray = []; // [{ uid, type }]
  // Independent per-player selected Seed Packet UIDs (P1 & P2 NEVER interfere with each other's LB/RB/B/Plant selection!)
  let p1SelUid = null;
  let p2SelUid = null;
  let nextUid = 1;

  function getPlayerSelUid(slot = 0) {
    return slot === 1 ? p2SelUid : p1SelUid;
  }
  function setPlayerSelUid(slot = 0, uid = null) {
    if (slot === 1) p2SelUid = uid;
    else p1SelUid = uid;
  }
  function getPlayerSelIdx(slot = 0) {
    const uid = getPlayerSelUid(slot);
    if (uid == null) return -1;
    return seedTray.findIndex((s) => s.uid === uid);
  }
  function getPlayerSelSeed(slot = 0) {
    const idx = getPlayerSelIdx(slot);
    return idx >= 0 ? seedTray[idx] : null;
  }
  function stepPlayerSeed(slot = 0, delta = 1) {
    if (seedTray.length === 0) return;
    const otherSlot = slot === 1 ? 0 : 1;
    const otherUid = getPlayerSelUid(otherSlot);
    const curIdx = getPlayerSelIdx(slot);
    let nextIdx;
    if (curIdx < 0) {
      // When picking from empty hand, prefer a packet NOT currently held by your partner so you never collide!
      const startIdx = delta < 0 ? seedTray.length - 1 : 0;
      const freeIdx = seedTray.findIndex((s) => s.uid !== otherUid);
      nextIdx = seedTray[startIdx]?.uid !== otherUid ? startIdx : (freeIdx >= 0 ? freeIdx : startIdx);
    } else {
      nextIdx = (curIdx + delta + seedTray.length) % seedTray.length;
    }
    // Strictly update ONLY this player's selection — NEVER touch the partner's selection!
    setPlayerSelUid(slot, seedTray[nextIdx]?.uid ?? null);
    audio.playClick();
    renderTray();
  }
  function consumeSeedAtIndex(idx, actorSlot = 0) {
    if (idx < 0 || idx >= seedTray.length) return null;
    const picked = seedTray[idx];
    if (!picked) return null;
    // If your partner is currently highlighting this exact packet UID, check if there is another copy of the
    // exact same plant type in the tray and consume THAT copy instead so your partner's highlight NEVER even moves!
    let removeIdx = idx;
    const partnerSlot = actorSlot === 1 ? 0 : actorSlot === 0 ? 1 : -1;
    const partnerUid = partnerSlot >= 0 ? getPlayerSelUid(partnerSlot) : null;
    if (partnerUid != null && picked.uid === partnerUid) {
      const altIdx = seedTray.findIndex((s, i) => i !== idx && s.type === picked.type);
      if (altIdx >= 0) removeIdx = altIdx;
    }
    const removed = seedTray.splice(removeIdx, 1)[0];
    if (!removed) return null;
    // Reconcile ONLY if a player pointed to the removed UID:
    // • A partner holding a different packet UID is 100% UNTOUCHED!
    // • If this player just planted their held seed, try another copy of the SAME plant type (preferring one the partner isn't holding), else clear to null.
    // • Never jump either player onto a different plant type!
    const findSameTypeFor = (slot) => {
      const otherUid = getPlayerSelUid(slot === 1 ? 0 : 1);
      return seedTray.find((s) => s.type === removed.type && s.uid !== otherUid)
        || seedTray.find((s) => s.type === removed.type)
        || null;
    };
    if (p1SelUid === removed.uid) {
      const rep = findSameTypeFor(0);
      p1SelUid = rep ? rep.uid : null;
    }
    if (p2SelUid === removed.uid) {
      const rep = findSameTypeFor(1);
      p2SelUid = rep ? rep.uid : null;
    }
    // If actor consumed an alternate copy (so partner's UID was preserved untouched), also clear/refresh actor's own hand!
    if (removeIdx !== idx && (actorSlot === 0 || actorSlot === 1) && getPlayerSelUid(actorSlot) === picked.uid) {
      const rep = findSameTypeFor(actorSlot);
      setPlayerSelUid(actorSlot, rep ? rep.uid : null);
    }
    return removed;
  }
  let sunCombo = 0;
  let lastSunCollectAt = 0;
  let lastSplatSfxAt = 0;
  let lastChompSfxAt = 0;
  let bossSpawnSeq = 0;
  const bossSpeechCooldowns = new Map();
  const bossLastPicked = new Map();
  const bossTimers = new Set();

  function scheduleBossTimer(fn, ms) {
    const tid = setTimeout(() => {
      bossTimers.delete(tid);
      if (!finished) fn();
    }, ms);
    bossTimers.add(tid);
    return tid;
  }

  function getBossPersona(idx = 0) {
    return PVZ_BOSS_PERSONAS[Math.abs(Math.floor(idx)) % PVZ_BOSS_PERSONAS.length];
  }

  function pickFreshBossLine(key, lines) {
    if (!Array.isArray(lines) || lines.length === 0) return '';
    if (lines.length === 1) return lines[0];
    const prev = bossLastPicked.get(key);
    const pool = lines.filter((l) => l !== prev);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || lines[0];
    bossLastPicked.set(key, chosen);
    return chosen;
  }

  function speakPvzBoss(event, { zombie = null, persona = null, row = null, waveNum = streak, bossCount = 1, force = false } = {}) {
    if (finished && event !== 'boss_breach') return;
    const now = performance.now();
    const cooldownMsByEvent = {
      wave_taunt: 2600,
      lantern_reveal: 3800,
      boss_emerge: 1400,
      boss_plant_smash: 4200,
      boss_squashed: 2400,
      boss_cherry_hit: 2400,
      boss_chilled: 5200,
      boss_imp_yeet: 1500,
      imp_fly_chirp: 1500,
      boss_near_house: 4500,
      boss_defeated: 1200,
      boss_breach: 0
    };
    const cd = cooldownMsByEvent[event] ?? 3000;
    const speaker =
      persona ||
      (event === 'imp_fly_chirp'
        ? PVZ_GOBLIN_IMP_PERSONA
        : zombie?.bossPersona || getBossPersona(zombie?.bossIdx ?? (waveNum - 1)));
    const cdKey = `${speaker.id}:${event}`;
    if (!force && cd > 0 && now - (bossSpeechCooldowns.get(cdKey) || 0) < cd) return;
    bossSpeechCooldowns.set(cdKey, now);

    const rowLabel = row !== null && row !== undefined ? `Row ${row + 1}` : 'your lawn';
    const highStreak = bestStreak >= 10 || waveNum >= 8;
    const table = {
      wave_taunt: {
        badge: waveNum % 10 === 0 ? `👹 MILESTONE LVL ${waveNum}!` : `🏺 HIDDEN BOSS · LVL ${waveNum}`,
        emotion: highStreak ? 'surprised_gasp' : 'playful_tease',
        sfxCue: highStreak ? 'enemy_panic' : 'enemy_taunt',
        priority: VOICE_PRIORITY.HIGH,
        lines:
          bossCount >= 2
            ? [
                `HO HO HO! Level ${waveNum} has ${bossCount} Giant Gargantuars hiding in these vases — good luck surviving ALL of us, tiny gardener!`,
                `Good luck, have fun! There are ${bossCount} of us crammed into these pots on Level ${waveNum} — smash the wrong one and get flattened!`,
                `Hehehe, ${bossCount} Gargantuar Bosses on one lawn?! Your cute little peas won't even scratch our armor!`
              ]
            : highStreak
            ? [
                `Whoa, Streak ${waveNum} with a best of ${bestStreak}?! Good luck, have fun — I'm hiding extra deep in my mystery vase so you don't squash me!`,
                `Uh-oh, it's the Level ${bestStreak} Vasebreaker legend! Fine, good luck — try NOT to drop an angry potato on my head this time!`,
                `Gulp... you've smashed through so many waves already! Still, bet you can't guess which brown vase I'm hiding in!`
              ]
            : [
                `Hehehe! Good luck, have fun, tiny gardener! I'm hiding right inside one of these mystery vases — smash the wrong one and meet my stop sign!`,
                `Welcome to MY garden, tiny human! Pick a brown vase and pray it's not me bursting out!`,
                `HO HO HO! Little peas and cute little nuts against a Giant Gargantuar?! Smash away — I dare you!`
              ]
      },
      lantern_reveal: {
        badge: '💡 SPOTTED IN VASE!',
        emotion: 'surprised_gasp',
        sfxCue: 'enemy_panic',
        priority: VOICE_PRIORITY.MEDIUM,
        lines: [
          `HEY!! Turn off that X-Ray lamp! Quit peeking inside my vase — that's cheating!!`,
          `Ack!! That glowing lantern just exposed my hiding spot in ${rowLabel}! Come smash it if you're brave enough!`,
          `No fair!! How did you see my giant stop sign through a terracotta pot?!`,
          `Whoa, spotlight's on me!! Fine — stock up your Squashes, you're gonna need 'em!`
        ]
      },
      boss_emerge: {
        badge: `👹 ${speaker.name.toUpperCase()}!`,
        emotion: 'angry_fierce',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.HIGH + 4,
        lines: [
          `GRAAAH!! Surprise, tiny gardener!! You picked the WRONG vase in ${rowLabel} — meet my stop sign!!`,
          `BOOM!! Free at last!! Cramped in that tiny vase for an hour — now I'm flattening ${rowLabel}!!`,
          `HO HO HO!! Look who popped out in ${rowLabel}!! Say goodbye to your adorable little plants!!`,
          `RRROAR!! Stop sign is swinging!! Better pray you've got a Squash ready for ${rowLabel}!!`,
          `SMASH TIME!! You broke my favorite vase, now I'm breaking your whole lawn!!`
        ]
      },
      boss_plant_smash: {
        badge: '💥 POLE SMASH!',
        emotion: 'joyful_excited',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.MEDIUM,
        lines: [
          `SMASH!! One cute little plant turned into instant salad!!`,
          `CRUNCH!! Did you really think a tiny garden plant could stop my giant stop sign?!`,
          `BONK!! Out of my way, veggie!! Nobody blocks the Gargantuar Express!!`,
          `HAHAHA!! Flat as a pancake!! Plant another one so I can smash it too!!`
        ]
      },
      boss_squashed: {
        badge: '🥔 OW!! SQUASHED!',
        emotion: 'surprised_gasp',
        sfxCue: 'enemy_panic',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `OWWW!! WHO DROPPED AN ANGRY POTATO ON MY HEAD?! That actually hurt!!`,
          `GAAAH!! Stop throwing furious squashes at my tiny crown!!`,
          `UGH!! Why is a grumpy vegetable hitting harder than a wrecking ball?!`,
          `MY BACK!! Okay, okay, that angry squash had way too much attitude!!`
        ]
      },
      boss_cherry_hit: {
        badge: '🍒 CHERRY BLAST!',
        emotion: 'surprised_gasp',
        sfxCue: 'enemy_panic',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `GAAAH!! CHERRY BOMB?! You just singed my eyebrows right off!!`,
          `WHOA!! Explosive fruit is totally against lawn regulations!!`,
          `BOOM?! Ouch!! Who gave cute little cherries that much gunpowder?!`,
          `HEY!! My giant stop sign is smoking from that cherry blast!!`
        ]
      },
      boss_chilled: {
        badge: '❄️ BRAIN FREEZE!',
        emotion: 'surprised_gasp',
        sfxCue: 'enemy_panic',
        priority: VOICE_PRIORITY.MEDIUM - 5,
        lines: [
          `Brrr!! Brain freeze!! Stop pelting me with frozen peas!!`,
          `Hey!! Cold, cold, COLD!! Fighting in slow motion is NOT fair!!`,
          `Achoo!! Who put snow cones in a peashooter?! I'm freezing out here!!`
        ]
      },
      boss_imp_yeet: {
        badge: '👶 IMP YEET!!',
        emotion: 'angry_fierce',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.HIGH + 2,
        lines: [
          `ENOUGH!! Go chew their porch, little buddy — YEET!!`,
          `Half health?! Time for Plan B — FLY, GOBLIN IMP, FLY!!`,
          `You want chaos?! Catch my little gremlin down ${rowLabel} — SPECIAL DELIVERY!!`,
          `I'm mad now!! Over their defenses you go, Imp — eat their plants!!`
        ]
      },
      imp_fly_chirp: {
        badge: '👶 GOBLIN IMP!',
        emotion: 'joyful_excited',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `WHEEEE!! Coming in hot down ${rowLabel} — watch your ankles, gardener!!`,
          `HEHEHE!! Airborne delivery!! Nibbling straight through your backline!!`,
          `YIPPEE!! Thanks for the lift, big guy — I'm going straight for the Velvet Curtain!!`,
          `WOOHOO!! Too fast for your peas — catch me if you can!!`
        ]
      },
      boss_near_house: {
        badge: '🚨 AT YOUR CURTAIN!',
        emotion: 'angry_fierce',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.URGENT,
        lines: [
          `HAHAHA!! Right at your Velvet Curtain!! Out of Squashes already, tiny gardener?!`,
          `Two more stomps and this whole studio garden belongs to ME!!`,
          `Knock knock!! Gargantuar delivery right at your front door!!`
        ]
      },
      boss_defeated: {
        badge: '💀 BOSS FLATTENED!',
        emotion: 'sad_melancholic',
        sfxCue: 'enemy_panic',
        priority: VOICE_PRIORITY.HIGH + 3,
        lines: [
          `NOOO!! Flattened by adorable garden plants!! Take my three shiny suns and leave me alone!!`,
          `Impossible... my mighty stop sign... bested by peas and grumpy potatoes...`,
          `TIMBERRR!! Tell the other Gargantuars in the next wave to wear helmets!!`,
          `OOF!! Okay, you win this round, gardener — my tiny crown is completely crooked!!`,
          `UNBELIEVABLE!! Beaten by cute smiling flowers... I need a nap!!`
        ]
      },
      boss_breach: {
        badge: '👹 LAWN BREACHED!',
        emotion: 'joyful_excited',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.OUTCOME,
        lines: [
          `BRAAAINSSS!! WE MADE IT PAST THE VELVET CURTAIN!! The garden is ours!!`,
          `GRAAAH!! VICTORY FOR THE ZOMBIES!! That Streak ${waveNum} ends right here!!`,
          `UUURGH!! BRAAAINSSS!! Stomped straight through the curtain!!`
        ]
      },
      jackbox_emerge: {
        badge: '💣 JACK-IN-THE-BOX!!',
        emotion: 'angry_fierce',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.HIGH,
        lines: [
          `Hehehehe... pop goes the weasel in ${rowLabel}!! Boom incoming!!`,
          `Grrraah... winding up my surprise box!! Say goodbye to your plants!!`,
          `Braaainsss and BOOM!! Kill me fast before my box pops!!`
        ]
      },
      jackbox_explode: {
        badge: '💥 KABOOM!!',
        emotion: 'angry_fierce',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.HIGH + 2,
        lines: [
          `POP GOES THE WEASEL!! KABOOOOM!!`,
          `HAHAHA!! BOOOOOM!! Your whole 3 by 3 garden is toast!!`
        ]
      },
      zombie_groan: {
        badge: '🧟 BRAAAINSSS...',
        emotion: 'angry_fierce',
        sfxCue: 'enemy_taunt',
        priority: VOICE_PRIORITY.MEDIUM,
        lines: [
          `Braaaaiiiinnnsss... coming down ${rowLabel}...`,
          `Uuuurggghhh... tasty plants... braaaaiiiinnnsss...`,
          `Grrraaaahhh... open more vases for us... braaainsss...`
        ]
      }
    };
    const cfg = table[event];
    if (!cfg) return;
    const line = pickFreshBossLine(cdKey, cfg.lines);
    if (!line) return;

    if (zombie) {
      zombie.speechText = line.length > 64 ? `${line.slice(0, 61).trim()}…` : line;
      zombie.speechT = 3.4;
    }

    try {
      showOpponentReactionToast({
        enemyObj: speaker,
        enemyCharId: speaker.id,
        enemyName: speaker.name,
        enemyIcon: speaker.flag,
        text: line,
        badge: cfg.badge,
        emotion: cfg.emotion,
        speak: true,
        priority: cfg.priority,
        sfxCue: cfg.sfxCue,
        event: event === 'boss_breach' ? 'player_lost' : event === 'boss_defeated' ? 'player_won' : 'took_big_dmg',
        queueTag: event === 'boss_plant_smash' || event === 'boss_chilled' ? `pvz:${speaker.id}:${event}` : '',
        durationMs: 4200
      });
    } catch (err) {
      console.warn('[VaseSmasher] boss speech skipped safely:', err);
    }
  }

  // Ambient twinkling twilight garden fireflies!
  const fireflies = Array.from({ length: 16 }, (_, idx) => ({
    x: MARGIN_L + 16 + Math.random() * (W - MARGIN_L - 36),
    y: MARGIN_T + 14 + Math.random() * (H - MARGIN_T - 28),
    phase: idx * 0.9 + Math.random() * 4,
    vx: (Math.random() - 0.5) * 14,
    vy: (Math.random() - 0.5) * 10
  }));

  // Crisp Xbox Controller Reticles (P1 Gold & P2 Rose!) + Very Slow, Genuinely Smart Co-Op AI Helper!
  let p1Cur = { r: 2, c: 5 };
  let p2Cur = { r: 1, c: 6 };
  let p1Vis = { x: MARGIN_L + p1Cur.c * CELL_W, y: MARGIN_T + p1Cur.r * CELL_H };
  let p2Vis = { x: MARGIN_L + p2Cur.c * CELL_W, y: MARGIN_T + p2Cur.r * CELL_H };
  let p2HumanTs = coop ? performance.now() : 0;
  let phone2StepCd = 0;
  // In 2-Controller / 2P Couch Co-Op, default Ally AI OFF so it NEVER wakes up and steals either player's selected plant!
  let allyAiEnabled = !coop;
  let lastAiUiMode = '';
  const P2_HUMAN_HOLD_MS = 18000;
  const aiHelperName = coop ? p2Name : `${first} AI`;
  const aiPartner = {
    state: 'idle', // 'idle' | 'gliding' | 'thinking'
    cooldown: 2.6,
    thinkT: 0,
    thinkMax: 0.65,
    x: MARGIN_L + 6 * CELL_W + CELL_W / 2,
    y: MARGIN_T + 1 * CELL_H + CELL_H / 2,
    targetX: MARGIN_L + 6 * CELL_W + CELL_W / 2,
    targetY: MARGIN_T + 1 * CELL_H + CELL_H / 2,
    plan: null,
    thought: ''
  };
  const nextAiCooldown = () => 3.4 + Math.random() * 1.0;
  function resetAiPartner(waitSec = 2.4) {
    aiPartner.state = 'idle';
    aiPartner.cooldown = waitSec;
    aiPartner.thinkT = 0;
    aiPartner.plan = null;
    aiPartner.thought = '';
  }
  function isP2HumanActive() {
    if (twoPadsConnected()) return true;
    const p2Ctrl = getSeat2LiveControl({ p2HumanTs });
    if (p2Ctrl.isHuman) {
      p2HumanTs = performance.now();
      return true;
    }
    return p2HumanTs > 0 && performance.now() - p2HumanTs < P2_HUMAN_HOLD_MS;
  }

  function tileCenter(r, c) {
    return {
      x: MARGIN_L + c * CELL_W + CELL_W / 2,
      y: MARGIN_T + r * CELL_H + CELL_H / 2
    };
  }

  function spawnShards(x, y, col, count = 14, shape = 'shard') {
    const room = Math.max(0, 96 - shards.length);
    const n = Math.min(count, room);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 205;
      shards.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 78,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 13,
        col,
        size: 3.5 + Math.random() * 5,
        shape: shape === 'mixed' ? (i % 2 === 0 ? 'star' : 'shard') : shape,
        life: 1
      });
    }
  }

  function spawnRing(x, y, col, maxR = 64, width = 4) {
    if (rings.length >= 28) rings.shift();
    rings.push({ x, y, r: 8, maxR, col, width, life: 1 });
  }

  function addCallout(text, x, y, col = '#fff5d6') {
    if (callouts.length >= 16) callouts.shift();
    callouts.push({ text, x, y, col, life: 1.35, maxLife: 1.35 });
  }

  function updateRevealFromLanterns() {
    vases.forEach((v) => {
      v.revealed = Boolean(v.revealedByBlast);
    });
    let newlyExposedBossVase = null;
    plants
      .filter((p) => p.type === 'lantern')
      .forEach((lp) => {
        vases.forEach((v) => {
          if (Math.abs(v.r - lp.r) <= 1 && Math.abs(v.c - lp.c) <= 1) {
            v.revealed = true;
            if (v.contentId === 'garg' && !v.bossSpottedVoiced) {
              v.bossSpottedVoiced = true;
              newlyExposedBossVase = v;
            }
          }
        });
      });
    if (newlyExposedBossVase) {
      speakPvzBoss('lantern_reveal', {
        persona: getBossPersona(newlyExposedBossVase.r + streak),
        row: newlyExposedBossVase.r
      });
    }
  }

  function spawnSunOrb(x, y, val = 25) {
    sunOrbs.push({
      id: nextUid++,
      x: Math.max(MARGIN_L + 20, Math.min(W - 30, x + (Math.random() - 0.5) * 32)),
      y: Math.max(30, y - 16),
      targetY: Math.min(H - 36, y + 14),
      magnet: false,
      val,
      life: 16,
      trail: []
    });
  }

  function collectAllSunOnScreen() {
    if (finished || paused) return;
    let grabbed = 0;
    sunOrbs.forEach((s) => {
      if (!s.magnet) {
        s.magnet = true;
        grabbed += 1;
      }
    });
    if (grabbed > 0) {
      sunCombo = performance.now() - lastSunCollectAt < 1800 ? Math.min(8, sunCombo + 1) : 1;
      lastSunCollectAt = performance.now();
      audio.playArcadeFoley('sun_collect', sunCombo);
      banterEl.textContent = `☀️ Sweeping ${grabbed} Sun orb${grabbed === 1 ? '' : 's'} into your bank! (Every 100 ☀️ drops a free bonus Defender!)`;
    }
  }

  function addSun(val, x, y) {
    sunBank += val;
    score += val;
    addCallout(`+${val} ☀️`, x, y, '#fef08a');
    if (sunBank >= 100) {
      sunBank -= 100;
      const bonusTypes = ['cherry', 'threepeater', 'splitpea', 'lantern', 'squash', 'snow', 'pea'];
      const bType = bonusTypes[Math.floor(Math.random() * bonusTypes.length)];
      const newBonusSeed = { uid: nextUid++, type: bType };
      seedTray.push(newBonusSeed);
      // NEVER overwrite P1's or P2's currently selected plant! (Only auto-equip in 1P solo if hand was completely empty)
      if (!coop && !isP2HumanActive() && getPlayerSelIdx(0) < 0) {
        p1SelUid = newBonusSeed.uid;
      }
      const d = DEFENDERS[bType];
      addCallout(`☀️ BONUS ${d.icon} ${d.name}!`, W / 2, 70, '#ffd996');
      if (banterEl) banterEl.textContent = `☀️ 100 Sun Bonus! Earned a FREE ${d.icon} ${d.name} in your Seed Tray!`;
      audio.playSuccess();
    }
    updateHud();
  }

  function cancelOrDigUp(r, c, actorName = p1Name, slot = 0) {
    if (finished || paused) return;
    if (getPlayerSelIdx(slot) >= 0 && seedTray.length > 0) {
      setPlayerSelUid(slot, null);
      audio.playClick();
      if (banterEl) banterEl.textContent = `✕ ${actorName} cancelled plant selection — press [LB/RB] to pick a seed again, or press [B] on a plant to dig it up!`;
      renderTray();
      return;
    }
    const pIdx = plants.findIndex((p) => p.r === r && p.c === c);
    if (pIdx >= 0) {
      const removed = plants.splice(pIdx, 1)[0];
      const ctr = tileCenter(r, c);
      spawnShards(ctr.x, ctr.y, '#d97706', 14, 'mixed');
      spawnRing(ctr.x, ctr.y, '#fde68a', 52, 3.5);
      audio.playArcadeFoley('plant_dig');
      addCallout(`🪏 Dug Up (+25 ☀️)`, ctr.x, ctr.y - 12, '#fde68a');
      if (banterEl) banterEl.textContent = `🪏 ${actorName} dug up ${DEFENDERS[removed.type]?.name || 'defender'} cleanly (+25 ☀️ refunded)!`;
      if (removed.type === 'lantern') updateRevealFromLanterns();
      addSun(25, ctr.x, ctr.y);
      updateHud();
    }
  }

  function generateStreakWave(waveNum) {
    vases = [];
    plants = [];
    zombies = [];
    peas = [];
    sunOrbs = [];
    seedTray = [];
    p1SelUid = null;
    p2SelUid = null;

    const baseSpec = buildEndlessVaseWaveSpec(waveNum, ROWS, COLS);
    // Scale PvZ Vasebreakers difficulty smoothly with your live Vase Smasher MMR!
    const spec = {
      ...baseSpec,
      greenCount: Math.max(1, Math.min(baseSpec.plantCount, baseSpec.greenCount + (vaseMmr < 900 ? 1 : vaseMmr >= 1450 ? -1 : 0))),
      zombieHpMult: Number((baseSpec.zombieHpMult * vaseMmrDiff.enemyHpMult).toFixed(3)),
      zombieSpeedMult: Number((baseSpec.zombieSpeedMult * vaseMmrDiff.enemySpeedMult).toFixed(3)),
      bossHp: Math.round(baseSpec.bossHp * vaseMmrDiff.enemyHpMult)
    };
    currentWaveSpec = spec;

    const spots = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = spec.minCol; c < COLS; c++) {
        spots.push({ r, c });
      }
    }
    // Shuffle candidate tile spots
    for (let i = spots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [spots[i], spots[j]] = [spots[j], spots[i]];
    }
    const chosen = spots.slice(0, spec.totalVases);

    // Shuffle plants so Green safe vases contain an exciting varied mix (always keeping Squashes/Peas/Frost early!)
    const shuffledPlants = [...spec.plantIds];
    for (let i = shuffledPlants.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledPlants[i], shuffledPlants[j]] = [shuffledPlants[j], shuffledPlants[i]];
    }

    const bossItems = [];
    const regularContents = [];
    shuffledPlants.forEach((pType, i) => {
      regularContents.push({
        kind: i < spec.greenCount ? 'green' : 'brown',
        contentType: 'plant',
        contentId: pType
      });
    });
    spec.zombieIds.forEach((zType) => {
      if (zType === 'garg') {
        bossItems.push({ kind: 'brown', contentType: 'zombie', contentId: 'garg' });
      } else {
        regularContents.push({ kind: 'brown', contentType: 'zombie', contentId: zType });
      }
    });

    // Shuffle all non-boss contents
    for (let i = regularContents.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [regularContents[i], regularContents[j]] = [regularContents[j], regularContents[i]];
    }

    // Place ALL bossCount Gargantuar Boss Vases in back columns spread across distinct rows first!
    const bossTileIndices = new Set();
    const usedBossRows = new Set();
    const backColPriority = [COLS - 1, COLS - 2, COLS - 3, COLS - 4];
    for (let b = 0; b < bossItems.length; b++) {
      let pickedIdx = -1;
      for (const minC of backColPriority) {
        pickedIdx = chosen.findIndex(
          (sp, idx) => !bossTileIndices.has(idx) && sp.c >= minC && !usedBossRows.has(sp.r)
        );
        if (pickedIdx >= 0) break;
      }
      if (pickedIdx < 0) {
        for (const minC of backColPriority) {
          pickedIdx = chosen.findIndex((sp, idx) => !bossTileIndices.has(idx) && sp.c >= minC);
          if (pickedIdx >= 0) break;
        }
      }
      if (pickedIdx < 0) {
        pickedIdx = chosen.findIndex((_, idx) => !bossTileIndices.has(idx));
      }
      if (pickedIdx >= 0) {
        bossTileIndices.add(pickedIdx);
        usedBossRows.add(chosen[pickedIdx].r);
      }
    }

    let bPtr = 0;
    let rPtr = 0;
    chosen.forEach((sp, idx) => {
      let ct = null;
      if (bossTileIndices.has(idx) && bPtr < bossItems.length) {
        ct = bossItems[bPtr++];
      } else if (rPtr < regularContents.length) {
        ct = regularContents[rPtr++];
      } else if (bPtr < bossItems.length) {
        ct = bossItems[bPtr++];
      } else {
        ct = { kind: 'green', contentType: 'plant', contentId: 'pea' };
      }
      vases.push({
        r: sp.r,
        c: sp.c,
        kind: ct.kind,
        contentType: ct.contentType,
        contentId: ct.contentId,
        revealed: false,
        popT: 0,
        popDelay: Math.max(0, (sp.c - spec.minCol) * 0.045 + sp.r * 0.02)
      });
    });

    // Starter tactical Lantern on Streak 2+, plus bonus Squash on every 10-level Boss Milestone!
    if (waveNum >= 2) {
      seedTray.push({ uid: nextUid++, type: 'lantern' });
    }
    if (spec.isBossMilestone) {
      const sqSeed = { uid: nextUid++, type: 'squash' };
      seedTray.push(sqSeed);
      if (!coop && !isP2HumanActive()) p1SelUid = sqSeed.uid;
    }
    if (pendingBonusSeeds > 0) {
      const bonusTypes = ['cherry', 'squash', 'snow', 'lantern', 'pea'];
      for (let i = 0; i < Math.min(4, pendingBonusSeeds); i++) {
        seedTray.push({ uid: nextUid++, type: bonusTypes[i % bonusTypes.length] });
      }
      pendingBonusSeeds = 0;
    }
  }

  container.innerHTML = `
    <div class="modal-card mg-card" style="width:100%;max-width:min(1260px, 100%);box-sizing:border-box;overflow-x:hidden;border-color:rgba(74,222,128,0.68);background:linear-gradient(155deg, rgba(16,36,24,0.99), rgba(10,16,22,0.99));">
      <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="row" style="gap:6px;flex-wrap:wrap;">
            <span class="tag tag-emerald">🏺 VASE SMASHER ENDLESS · CLASSIC XBOX GARDEN STRATEGY!</span>
            <span class="tag tag-gold" id="vase-coop-tag">${coop ? `🤝 2P CO-OP LAWN: ${esc(p1Name)} + ${esc(p2Name)}` : `🎀 Smart AI Helper Ready · Xbox Stick/D-Pad + [A] Smash & Plant!`}</span>
          </div>
          <h2 style="margin-top:3px;">Velvet Garden Vase Smasher — Endless Streak with ${esc(first)}</h2>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <button type="button" id="vase-ai-toggle" class="btn btn-xs" style="border-color:rgba(249,168,212,0.78);background:rgba(157,23,77,0.42);color:#fce7f3;" title="Toggle calm Smart AI Co-Op Partner (yields immediately if a 2nd human joins!)">🤖 Ally AI: ON</button>
          <button id="vase-cashout-btn" class="btn btn-gold btn-xs">🏆 Cash Out Streak [Y]</button>
          <button class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>

      ${renderMgQolToolbarHtml()}

      <div class="mg-hud" style="margin-bottom:6px;">
        <div class="metric-pill">🔥 Level: <strong id="vase-streak" style="color:var(--gold-soft);">1</strong> <span class="dim" style="font-size:0.72em;">(Best <span id="vase-best">${bestStreak}</span>)</span></div>
        <div class="metric-pill">👹 Bosses: <strong id="vase-bosses" style="color:#fda4af;">1</strong></div>
        <div class="metric-pill">☀️ Sun: <strong id="vase-sun" style="color:#fef08a;">50 / 100</strong></div>
        <div class="metric-pill">🏺 Vases: <strong id="vase-left">0</strong></div>
        <div class="metric-pill">🧟 Shamblers: <strong id="vase-zoms" style="color:#ff9ec4;">0</strong></div>
        <div class="metric-pill">⭐ Score: <strong id="vase-score" style="color:#9cf5d2;">0</strong></div>
        <button type="button" id="vase-sun-btn" class="btn btn-gold btn-xs" title="Collect All Sun on Screen [LT / RT]">☀️ Sun [LT/RT]</button>
      </div>

      <!-- Seed Packet Tray (Click or cycle LB/RB on Xbox!) -->
      <div id="vase-seed-tray" class="row" style="gap:6px;margin-bottom:7px;flex-wrap:wrap;min-height:42px;align-items:center;padding:5px 10px;border-radius:11px;background:rgba(12,24,18,0.85);border:1px solid rgba(74,222,128,0.4);">
        <span class="dim" style="font-size:0.74rem;">🌱 Smash 💚 Green Vases first to grab Defender Seed Packets!</span>
      </div>

      <canvas id="vase-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:pointer;border-color:rgba(74,222,128,0.58);"></canvas>

      <div class="mini-card between" style="margin-top:8px;gap:10px;border-color:rgba(240,184,91,0.45);padding:8px 12px;">
        <img src="${esc(charDef?.portrait || 'assets/images/elena.jpg')}" alt="${esc(first)}" style="width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--gold);" />
        <div id="vase-banter" style="flex:1;font-size:0.82rem;color:#ecfff4;">
          ${twoPadsConnected()
            ? '🏺 <strong>2P Co-Op Vasebreaker</strong> — Freder Seric &amp; GraxDRE defending the lawn together!'
            : '🏺 Tip: Smash glowing <strong>💚 Green Vases</strong> first for cute Defenders &amp; 😠 Angry Squashes — the <strong>👹 Gargantuar Boss</strong> hides inside a normal mystery <strong>? Brown Vase</strong> (use 🏮 Lantern to peek)!'}
        </div>
        <div class="dim" style="font-size:0.71rem;text-align:right;line-height:1.4;">
          <strong>🎮 Xbox Vasebreaker Controls:</strong> Stick/D-Pad Move · <strong>[A]</strong> Smash/Plant · <strong>[B]</strong> Cancel/Dig Up · <strong>[LB/RB]</strong> Prev/Next Plant · <strong>[LT/RT]</strong> Collect All Sun · <strong>[Start]</strong> Pause
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('vase-canvas');
  const ctx = canvas.getContext('2d');
  const streakEl = document.getElementById('vase-streak');
  const bestEl = document.getElementById('vase-best');
  const bossesEl = document.getElementById('vase-bosses');
  const sunEl = document.getElementById('vase-sun');
  const leftEl = document.getElementById('vase-left');
  const zomsEl = document.getElementById('vase-zoms');
  const scoreEl = document.getElementById('vase-score');
  const trayEl = document.getElementById('vase-seed-tray');
  const banterEl = document.getElementById('vase-banter');
  const aiToggleBtn = document.getElementById('vase-ai-toggle');
  const coopTagEl = document.getElementById('vase-coop-tag');

  function syncAiToggleUi(humanP2 = false) {
    if (aiToggleBtn) {
      aiToggleBtn.textContent = allyAiEnabled ? '🤖 Ally AI: ON' : '🤖 Ally AI: OFF';
      aiToggleBtn.style.borderColor = allyAiEnabled ? 'rgba(249,168,212,0.78)' : 'rgba(148,163,184,0.45)';
      aiToggleBtn.style.background = allyAiEnabled ? 'rgba(157,23,77,0.42)' : 'rgba(30,41,59,0.55)';
      aiToggleBtn.style.color = allyAiEnabled ? '#fce7f3' : '#cbd5e1';
    }
    if (coopTagEl) {
      if (humanP2) {
        coopTagEl.textContent = `🤝 2P HUMAN CO-OP LIVE: ${p1Name} + ${p2Name}`;
      } else if (allyAiEnabled) {
        coopTagEl.textContent = `🎀 Smart AI Helper Active (${aiHelperName}) · Calm Co-Op!`;
      } else {
        coopTagEl.textContent = coop
          ? `🤝 2P CO-OP LAWN: ${p1Name} + ${p2Name} (Ally AI Off)`
          : `🎮 Solo Endless · Xbox Stick/D-Pad + [A] Smash & Plant!`;
      }
    }
  }

  function renderTray() {
    if (!trayEl) return;
    if (seedTray.length === 0) {
      p1SelUid = null;
      p2SelUid = null;
      trayEl.innerHTML = `
        <div class="row" style="gap:10px;align-items:center;width:100%;">
          <span class="tag tag-emerald" style="font-size:0.68rem;">🌱 SEED PACKETS</span>
          <span class="dim" style="font-size:0.78rem;">None held yet — smash a glowing <strong>💚 Green Vase</strong> with <strong>[A]</strong> / Click to reveal cute Defender Seed Packets!</span>
        </div>`;
      return;
    }
    const p1Idx = getPlayerSelIdx(0);
    const p2Idx = getPlayerSelIdx(1);
    if (p1Idx < 0) p1SelUid = null;
    if (p2Idx < 0) p2SelUid = null;
    const showDualBadges = coop || isP2HumanActive() || p2Idx >= 0;
    trayEl.innerHTML = `
      <div class="row" style="gap:7px;align-items:center;flex-wrap:wrap;width:100%;">
        <span class="tag tag-gold" style="font-size:0.64rem;padding:4px 7px;" title="Each controller cycles its own independent plant with LB / RB!">◀ LB</span>
        ${seedTray
          .map((s, i) => {
            const def = DEFENDERS[s.type] || DEFENDERS.pea;
            const isP1 = i === p1Idx;
            const isP2 = i === p2Idx;
            const selCls = isP1 && isP2 ? 'is-selected-both' : isP1 ? 'is-selected-p1' : isP2 ? 'is-selected-p2' : '';
            const badgesHtml = showDualBadges
              ? `${isP1 ? `<span class="vase-seed-badge is-p1" title="${esc(p1Name)}'s selected plant">👑 ${esc(p1Short)}</span>` : ''}${isP2 ? `<span class="vase-seed-badge is-p2" title="${esc(p2Name)}'s selected plant">💎 ${esc(p2Short)}</span>` : ''}${!isP1 && !isP2 ? `<span class="vase-seed-badge" style="background:#334155;">${i + 1}</span>` : ''}`
              : isP1
              ? '<span class="vase-seed-badge is-p1">✓</span>'
              : `<span class="vase-seed-badge" style="background:#334155;">${i + 1}</span>`;
            return `
              <button type="button" class="vase-seed-packet ${selCls}" data-vase-pick-seed="${s.uid}" title="${esc(def.desc)}">
                ${badgesHtml}
                <div class="vase-seed-art" style="background:${def.bg};">${renderSeedPacketSvg(s.type)}</div>
                <span class="vase-seed-name">${esc(def.name)}</span>
                <span style="font-size:0.56rem;font-weight:800;opacity:0.75;text-transform:uppercase;">${esc(def.role)}</span>
              </button>`;
          })
          .join('')}
        <span class="tag tag-gold" style="font-size:0.64rem;padding:4px 7px;">RB ▶</span>
        ${
          p1Idx >= 0
            ? `<button type="button" class="btn btn-ghost btn-xs" data-vase-cancel-seed style="margin-left:auto;padding:5px 9px;">✕ Cancel [B]</button>`
            : `<span class="tag tag-violet" style="margin-left:auto;font-size:0.64rem;">🪏 [B] Dig Up · Independent P1/P2 LB/RB!</span>`
        }
      </div>`;
  }

  function updateHud() {
    if (streakEl) streakEl.textContent = String(streak);
    if (bestEl) bestEl.textContent = String(bestStreak);
    if (bossesEl) {
      const bossesLeft =
        vases.filter((v) => v.kind === 'boss' || v.contentId === 'garg').length +
        zombies.filter((z) => z.type === 'garg').length;
      bossesEl.textContent = String(bossesLeft);
    }
    if (sunEl) sunEl.textContent = `${sunBank} / 100`;
    if (leftEl) leftEl.textContent = String(vases.length);
    if (zomsEl) zomsEl.textContent = String(zombies.length);
    if (scoreEl) scoreEl.textContent = String(score);
    renderTray();
  }

  function finish(reason = 'cashout') {
    if (finished) return;
    finished = true;
    cleanupVaseSmasher();
    const won = reason !== 'breached';
    const pct = Math.min(100, Math.max(46, Math.round((won ? 64 : 46) + (streak - 1) * 14 + Math.min(22, score / 90))));
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Cashed out on Endless Streak ${streak} with ${score} pts & ${zombiesDefeatedTotal} shamblers stopped!`
        : `A Stage-Crasher slipped past the Velvet Curtain on Streak ${streak}!`,
      streak,
      coopBonus: coop,
      reason,
      vasesSmashed: vasesSmashedTotal,
      zombiesDefeated: zombiesDefeatedTotal,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  function detonateCherry(r, c) {
    const ctr = tileCenter(r, c);
    spawnShards(ctr.x, ctr.y, '#fb7185', 30, 'mixed');
    spawnShards(ctr.x, ctr.y, '#fef08a', 22, 'star');
    spawnRing(ctr.x, ctr.y, '#fb7185', 145, 6);
    spawnRing(ctr.x, ctr.y, '#fef08a', 105, 4.5);
    spawnRing(ctr.x, ctr.y, '#ffffff', 70, 3);
    audio.playArcadeFoley('cherry_boom');
    screenPunch();
    screenAuraFlash('crimson');
    addCallout('🍒 CHERRY BOOM!!', ctr.x, ctr.y - 12, '#ffd996');
    let bossHitByCherry = null;
    zombies.forEach((z) => {
      const zCol = (z.x - MARGIN_L) / CELL_W;
      if (Math.abs(z.r - r) <= 1 && Math.abs(zCol - c) <= 1.6) {
        z.hp -= 480;
        z.hitFlash = 1;
        if (z.type === 'garg' && z.hp > 0 && !bossHitByCherry) {
          bossHitByCherry = z;
        }
      }
    });
    if (bossHitByCherry) {
      speakPvzBoss('boss_cherry_hit', { zombie: bossHitByCherry, row: bossHitByCherry.r });
    }
  }

  function actOnTile(r, c, actorName = p1Name, actOpts = {}) {
    if (finished || paused || waveTransitionT > 0) return;
    const actorSlot = actOpts.slot !== undefined ? actOpts.slot : 0;
    const vaseIdx = vases.findIndex((v) => v.r === r && v.c === c);
    if (vaseIdx >= 0) {
      const v = vases.splice(vaseIdx, 1)[0];
      vasesSmashedTotal += 1;
      score += 35;
      const ctr = tileCenter(r, c);
      const isBossVase = v.contentId === 'garg';
      spawnShards(ctr.x, ctr.y, isBossVase ? '#f43f5e' : v.kind === 'green' ? '#4ade80' : '#ea7a32', isBossVase ? 34 : 20, 'shard');
      spawnShards(ctr.x, ctr.y, isBossVase ? '#fde047' : v.kind === 'green' ? '#dcfce7' : '#fde68a', isBossVase ? 16 : 8, 'star');
      spawnRing(ctr.x, ctr.y, isBossVase ? '#fb7185' : v.kind === 'green' ? '#86efac' : '#fdba74', isBossVase ? 128 : 72, isBossVase ? 6 : 4.5);
      if (Math.random() < 0.55) spawnSunOrb(ctr.x, ctr.y, 25);
      audio.playArcadeFoley('vase_smash');
      gamepad.rumble(isBossVase ? 'big' : 'tap');

      if (v.contentType === 'plant') {
        const newSeed = { uid: nextUid++, type: v.contentId };
        seedTray.push(newSeed);
        // Only auto-select the newly revealed plant for the acting player IF their own hand was empty
        // (NEVER hijacks their own chosen plant, and NEVER touches their partner's selection!)
        if (!actOpts.preserveSel && (actorSlot === 0 || actorSlot === 1) && getPlayerSelIdx(actorSlot) < 0) {
          setPlayerSelUid(actorSlot, newSeed.uid);
        }
        const d = DEFENDERS[v.contentId] || DEFENDERS.pea;
        audio.playArcadeFoley('vase_plant_reveal');
        addCallout(`${d.icon} ${d.name}!`, ctr.x, ctr.y - 10, '#9cf5d2');
        if (banterEl) banterEl.textContent = `🌱 ${actorName} smashed a vase and found ${d.icon} ${d.name}! Move to an open lawn tile & press [A] to plant!`;
      } else {
        const zt = ZOMBIE_TYPES[v.contentId] || ZOMBIE_TYPES.basic;
        const isBoss = zt.id === 'garg';
        const scaledHp = isBoss
          ? currentWaveSpec.bossHp
          : Math.round(zt.hp * currentWaveSpec.zombieHpMult);
        const scaledSpeed = zt.speed * currentWaveSpec.zombieSpeedMult;
        const bossIdx = isBoss ? bossSpawnSeq++ : -1;
        const bossPersona = isBoss ? getBossPersona(bossIdx) : null;
        const spawnedZ = {
          id: nextUid++,
          r,
          x: ctr.x + 8,
          type: zt.id,
          hp: scaledHp,
          maxHp: scaledHp,
          speed: scaledSpeed,
          chillT: 0,
          hitFlash: 0,
          wobble: Math.random() * 6,
          popT: 0,
          hatPopped: false,
          roarT: isBoss ? 1.35 : 0,
          stompCd: 0.9,
          smashCd: 0.4,
          smashT: 0,
          impThrown: false,
          airT: 0,
          airFromX: 0,
          airToX: 0,
          fuseT: zt.id === 'jackbox' ? 4.8 + Math.random() * 2.4 : 0,
          fuseMax: 6.0,
          bossIdx,
          bossPersona,
          chillVoiced: false,
          nearHouseVoiced: false,
          speechText: '',
          speechT: 0
        };
        zombies.push(spawnedZ);
        if (isBoss) {
          audio.playArcadeFoley('boss_gargantuar_roar');
          screenPunch();
          screenAuraFlash('crimson');
          spawnRing(ctr.x, ctr.y, '#fde047', 165, 5);
          addCallout(`👹 ${bossPersona.name.toUpperCase()}!!`, ctr.x, ctr.y - 36, '#fde047');
          banterEl.textContent = `🚨 OH NO!! ${bossPersona.name} burst out in Row ${r + 1}!! Smash him with 🥔 Angry Squashes, 🍒 Cherry Bombs & ❄️ Frost-Peas!`;
          speakPvzBoss('boss_emerge', { zombie: spawnedZ, persona: bossPersona, row: r, force: true });
        } else if (zt.id === 'jackbox') {
          audio.playArcadeFoley('vase_zombie_pop');
          screenPunch(3);
          spawnRing(ctr.x, ctr.y, '#f43f5e', 110, 4.5);
          addCallout(`💣 JACK-IN-THE-BOX!!`, ctr.x, ctr.y - 16, '#fda4af');
          banterEl.textContent = `💣 DANGER!! An Exploding Jack-in-the-Box Zombie popped out in Row ${r + 1}! Squash, freeze, or blast him BEFORE he blows up a 3×3 zone!`;
          speakPvzBoss('jackbox_emerge', { zombie: spawnedZ, persona: PVZ_JACKBOX_PERSONA, row: r, force: true });
        } else {
          audio.playArcadeFoley('vase_zombie_pop');
          addCallout(`${zt.icon} ${zt.name}!`, ctr.x, ctr.y - 10, '#ff9ec4');
          banterEl.textContent = `⚠️ ${zt.icon} ${zt.name} popped out in Row ${r + 1}! Plant a defender in front of them!`;
          if (Math.random() < 0.45) {
            speakPvzBoss('zombie_groan', { zombie: spawnedZ, persona: PVZ_SHAMBLER_PERSONA, row: r });
          }
        }
      }
      updateHud();
      // CRITICAL: Check wave clear right after smashing a vase (prevents softlock if the last vase held a plant!)
      checkWaveCleared();
      return;
    }

    // Otherwise, plant THIS player's own selected defender seed on empty lawn tile!
    const mySeedIdx = actorSlot === 0 || actorSlot === 1 ? getPlayerSelIdx(actorSlot) : -1;
    if (seedTray.length === 0 || mySeedIdx < 0 || !seedTray[mySeedIdx]) {
      audio.playWarning();
      if (banterEl) {
        banterEl.textContent =
          seedTray.length > 0
            ? `🌱 ${actorName}: Press [LB / RB] to pick your own plant, or move to a vase & press [A] to smash!`
            : `🏺 No seed packet held — move to a glowing vase and press [A] to smash it!`;
      }
      return;
    }
    const existingPlant = plants.find((p) => p.r === r && p.c === c);
    const picked = seedTray[mySeedIdx];
    const def = DEFENDERS[picked.type] || DEFENDERS.pea;

    // Cherry-Pop can detonate right on any tile!
    if (picked.type === 'cherry') {
      consumeSeedAtIndex(mySeedIdx, actorSlot);
      detonateCherry(r, c);
      updateHud();
      return;
    }

    if (existingPlant) {
      audio.playWarning();
      if (banterEl) banterEl.textContent = `🌱 That tile already has a defender — pick an open green square!`;
      return;
    }

    consumeSeedAtIndex(mySeedIdx, actorSlot);
    const ctr = tileCenter(r, c);
    plants.push({
      id: nextUid++,
      r,
      c,
      type: picked.type,
      hp: def.hp,
      maxHp: def.hp,
      cd: 0.4,
      bounce: 1,
      angryT: 0,
      hopping: false,
      hopT: 0,
      targetX: ctr.x
    });
    spawnShards(ctr.x, ctr.y, def.color, 12, 'star');
    spawnRing(ctr.x, ctr.y, def.color, 54, 3.5);
    audio.playArcadeFoley(picked.type === 'lantern' ? 'lantern_reveal' : 'plant_place');
    addCallout(`${def.icon} Planted!`, ctr.x, ctr.y - 14, '#b7ffea');
    if (picked.type === 'lantern') {
      updateRevealFromLanterns();
      banterEl.textContent = `💡 X-Ray Lantern glowing! Nearby brown vases now show silhouettes of what's inside!`;
    } else {
      banterEl.textContent = `✨ ${actorName} planted ${def.icon} ${def.name} in Row ${r + 1}!`;
    }
    updateHud();
  }

  // Non-disruptive specific-seed planting for the Smart AI Partner (preserves P1's selected seed card!)
  function plantSeedByUid(seedUid, r, c, actorName = aiHelperName) {
    if (finished || paused || waveTransitionT > 0) return false;
    const idx = seedTray.findIndex((s) => s.uid === seedUid);
    if (idx < 0) return false;
    if (vases.some((v) => v.r === r && v.c === c)) return false;
    const picked = seedTray[idx];
    const def = DEFENDERS[picked.type];
    if (!def) return false;
    if (picked.type !== 'cherry' && plants.some((p) => p.r === r && p.c === c)) return false;

    consumeSeedAtIndex(idx, 'ai');

    if (picked.type === 'cherry') {
      detonateCherry(r, c);
      banterEl.textContent = `🎀 ${actorName} dropped a tactical 🍒 Cherry-Pop Boom in Row ${r + 1}!`;
      updateHud();
      return true;
    }

    const ctr = tileCenter(r, c);
    plants.push({
      id: nextUid++,
      r,
      c,
      type: picked.type,
      hp: def.hp,
      maxHp: def.hp,
      cd: 0.4,
      bounce: 1,
      angryT: 0,
      hopping: false,
      hopT: 0,
      targetX: ctr.x
    });
    spawnShards(ctr.x, ctr.y, def.color, 12, 'star');
    spawnRing(ctr.x, ctr.y, def.color, 54, 3.5);
    audio.playArcadeFoley(picked.type === 'lantern' ? 'lantern_reveal' : 'plant_place');
    addCallout(`🎀 ${def.icon} ${def.name}!`, ctr.x, ctr.y - 14, '#fbcfe8');
    if (picked.type === 'lantern') {
      updateRevealFromLanterns();
      banterEl.textContent = `🎀 ${actorName} lit an 💡 X-Ray Lamp to peek inside nearby mystery vases!`;
    } else {
      banterEl.textContent = `🎀 ${actorName} calmly planted ${def.icon} ${def.name} in Row ${r + 1}!`;
    }
    updateHud();
    return true;
  }

  // 🧠 GENUINELY SMART, VERY SLOW PvZ VASEBREAKER AI PLANNER!
  // Priority: (0) Emergency house save -> (1) Loose floating Suns -> (2) Smart Defensive Planting -> (3) Safe Vase Smashing!
  function pickSmartAiPlan() {
    if (finished || paused || waveTransitionT > 0) return null;
    const zColOf = (z) => (z.x - MARGIN_L) / CELL_W;
    const isFree = (r, c, allowPlant = false) =>
      r >= 0 && r < ROWS && c >= 0 && c < COLS &&
      !vases.some((v) => v.r === r && v.c === c) &&
      (allowPlant || !plants.some((p) => p.r === r && p.c === c));
    const liveZombies = zombies.filter((z) => z.hp > 0);

    const findBestDefensivePlant = (emergencyOnly = false) => {
      if (seedTray.length === 0) return null;

      // 2A) CHERRY BOMB: Target Boss Gargantuar, Buckethead, 2+ zombie cluster, or urgent leftmost threat!
      const cherryCard = seedTray.find((s) => s.type === 'cherry');
      if (cherryCard && liveZombies.length > 0) {
        let bestCherry = null;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (!isFree(r, c, true)) continue;
            let sc = 0;
            let hits = 0;
            liveZombies.forEach((z) => {
              const zc = zColOf(z);
              if (Math.abs(z.r - r) <= 1 && Math.abs(zc - c) <= 1.55) {
                hits += 1;
                if (z.type === 'garg') sc += 520;
                else if (z.type === 'bucket') sc += 220;
                else if (z.type === 'cone') sc += 125;
                else if (z.type === 'imp') sc += 105;
                else sc += 85;
                if (zc < 3.2) sc += 230;
              }
            });
            if (hits > 0 && !plants.some((p) => p.r === r && p.c === c)) sc += 14;
            if (sc >= (emergencyOnly ? 300 : 210) && (!bestCherry || sc > bestCherry.sc)) {
              bestCherry = { r, c, sc };
            }
          }
        }
        if (bestCherry) {
          return { kind: 'plant', plantType: 'cherry', seedUid: cherryCard.uid, r: bestCherry.r, c: bestCherry.c, thought: '💥' };
        }
      }

      // 2B) HOP-SQUASH: Target Boss Gargantuar first, or Buckethead / closest threat near the house!
      const squashCard = seedTray.find((s) => s.type === 'squash');
      if (squashCard && liveZombies.length > 0) {
        const grounded = liveZombies.filter((z) => z.airT <= 0);
        let bestSquash = null;
        grounded.forEach((z) => {
          const zc = zColOf(z);
          // Skip if a Squash is already waiting right beside this zombie!
          const alreadySquashed = plants.some(
            (p) => p.type === 'squash' && p.r === z.r && Math.abs(tileCenter(p.r, p.c).x - z.x) < CELL_W * 1.55
          );
          if (alreadySquashed) return;
          const rowShooters = plants.filter((p) => p.r === z.r && (p.type === 'pea' || p.type === 'snow') && tileCenter(p.r, p.c).x < z.x).length;
          let prio = 0;
          if (z.type === 'garg') prio = 1000 - zc * 28;
          else if (z.type === 'bucket') prio = 540 - zc * 35;
          else if (zc < 3.3) prio = 480 - zc * 60;
          else if (!emergencyOnly && z.type === 'cone' && (rowShooters === 0 || zc < 5.0)) prio = 260 - zc * 24;
          else return;

          const baseCol = Math.max(0, Math.min(COLS - 1, Math.floor(zc)));
          const candCols = [baseCol, baseCol - 1, baseCol + 1].filter((cc, idx, arr) => cc >= 0 && cc < COLS && arr.indexOf(cc) === idx);
          for (const cc of candCols) {
            if (!isFree(z.r, cc, false)) continue;
            if (Math.abs(tileCenter(z.r, cc).x - z.x) < CELL_W * 1.38) {
              if (!bestSquash || prio > bestSquash.prio) {
                bestSquash = { r: z.r, c: cc, prio, zId: z.id };
              }
              break;
            }
          }
        });
        if (bestSquash) {
          return { kind: 'plant', plantType: 'squash', seedUid: squashCard.uid, r: bestSquash.r, c: bestSquash.c, thought: '💥' };
        }
      }

      // 2C) WALL-NUT (Velvet Nut): Place safely in front of an approaching zombie (NEVER on an empty lane!)
      const nutCard = seedTray.find((s) => s.type === 'nut');
      if (nutCard && liveZombies.length > 0) {
        let bestNut = null;
        for (let r = 0; r < ROWS; r++) {
          const rowZ = liveZombies.filter((z) => z.r === r && z.airT <= 0);
          if (rowZ.length === 0) continue;
          const leftZ = rowZ.reduce((a, b) => (a.x < b.x ? a : b));
          const zc = zColOf(leftZ);
          if (emergencyOnly && zc > 3.2) continue;
          // Skip if this lane already has a healthy Velvet Nut blocking ahead of leftZ
          const hasShieldAhead = plants.some(
            (p) => p.r === r && p.type === 'nut' && tileCenter(p.r, p.c).x < leftZ.x - 10 && p.hp > p.maxHp * 0.35
          );
          if (hasShieldAhead) continue;

          const startC = Math.min(COLS - 1, Math.floor(zc));
          const minC = zc < 1.6 ? 0 : 1; // Keep col 0 open for shooters unless zombie is right at the porch!
          let pickC = -1;
          for (let cc = startC; cc >= minC; cc--) {
            if (isFree(r, cc, false) && tileCenter(r, cc).x < leftZ.x - 20) {
              pickC = cc;
              break;
            }
          }
          if (pickC >= 0) {
            const hasShooter = plants.some((p) => p.r === r && (p.type === 'pea' || p.type === 'snow'));
            const prio = (leftZ.type === 'garg' ? 400 : leftZ.type === 'bucket' ? 280 : 160) + (COLS - zc) * 35 + (hasShooter ? 65 : 0);
            if (!bestNut || prio > bestNut.prio) bestNut = { r, c: pickC, prio };
          }
        }
        if (bestNut) {
          return { kind: 'plant', plantType: 'nut', seedUid: nutCard.uid, r: bestNut.r, c: bestNut.c, thought: '🌱' };
        }
      }

      if (emergencyOnly) return null;

      // 2D) FROST-PEA / STAR-PEA: Place on safest leftmost open tile (col 0-2) of a lane with active zombies or unsmashed brown vases!
      const shooterCard =
        seedTray.find((s) => s.type === 'threepeater') ||
        seedTray.find((s) => s.type === 'splitpea') ||
        seedTray.find((s) => s.type === 'snow') ||
        seedTray.find((s) => s.type === 'pea');
      if (shooterCard) {
        let bestLane = null;
        for (let r = 0; r < ROWS; r++) {
          const rowZ = liveZombies.filter((z) => z.r === r);
          const rowBrownVases = vases.filter((v) => v.r === r && v.kind !== 'green');
          if (rowZ.length === 0 && rowBrownVases.length === 0) continue;

          const minZx = rowZ.length > 0 ? Math.min(...rowZ.map((z) => z.x)) : Infinity;
          let openC = -1;
          for (const cc of [0, 1, 2, 3]) {
            if (isFree(r, cc, false) && tileCenter(r, cc).x < minZx - 26) {
              openC = cc;
              break;
            }
          }
          if (openC < 0) continue;

          const rowShooters = plants.filter((p) => p.r === r && (p.type === 'pea' || p.type === 'snow')).length;
          const rowHasSnow = plants.some((p) => p.r === r && p.type === 'snow');
          let sc = 0;
          rowZ.forEach((z) => {
            sc += z.type === 'garg' ? 420 : z.type === 'bucket' ? 260 : z.type === 'cone' ? 175 : 130;
            sc += (COLS - zColOf(z)) * 22;
          });
          sc += rowBrownVases.length * 24;
          if (rowBrownVases.some((v) => v.revealed && v.contentType === 'zombie')) sc += 55;
          sc -= rowShooters * 80;
          if (shooterCard.type === 'snow' && rowHasSnow) sc -= 140;
          if (openC <= 2) sc += 30;
          if (!bestLane || sc > bestLane.sc) bestLane = { r, c: openC, sc };
        }
        if (bestLane) {
          return { kind: 'plant', plantType: shooterCard.type, seedUid: shooterCard.uid, r: bestLane.r, c: bestLane.c, thought: '🌱' };
        }
      }

      // 2E) X-RAY LANTERN: Reveal the biggest cluster of mystery brown vases safely!
      const lanternCard = seedTray.find((s) => s.type === 'lantern');
      if (lanternCard) {
        let bestL = null;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (!isFree(r, c, false)) continue;
            const ctrX = tileCenter(r, c).x;
            const zombieRightNext = liveZombies.some((z) => z.r === r && z.x > ctrX - 18 && z.x < ctrX + CELL_W * 1.4);
            if (zombieRightNext) continue;
            const reveals = vases.filter(
              (v) => v.kind !== 'green' && !v.revealed && Math.abs(v.r - r) <= 1 && Math.abs(v.c - c) <= 1
            ).length;
            if (reveals >= 2 || (reveals >= 1 && vases.filter((v) => v.kind !== 'green' && !v.revealed).length <= 2)) {
              if (!bestL || reveals > bestL.reveals) bestL = { r, c, reveals };
            }
          }
        }
        if (bestL) {
          return { kind: 'plant', plantType: 'lantern', seedUid: lanternCard.uid, r: bestL.r, c: bestL.c, thought: '💡' };
        }
      }

      return null;
    };

    // 0) Emergency house defense takes priority if a zombie is dangerously close to the porch!
    const criticalThreat = liveZombies.some((z) => zColOf(z) < 2.5);
    if (criticalThreat) {
      const savePlan = findBestDefensivePlant(true);
      if (savePlan) return savePlan;
    }

    // 1) PRIORITY 1: Calmly collect loose floating Suns sitting on the lawn!
    const looseSuns = sunOrbs.filter((s) => !s.magnet && s.life < 14.9);
    if (looseSuns.length > 0 && (seedTray.length > 0 || sunBank >= 50 || looseSuns.some((s) => s.life < 13.8))) {
      const pickSun = looseSuns.reduce((a, b) => (a.life < b.life ? a : b));
      return { kind: 'sun', sunId: pickSun.id, x: pickSun.x, y: pickSun.y, thought: '☀️' };
    }

    // 2) PRIORITY 2: Smart Defensive Planting!
    const plantPlan = findBestDefensivePlant(false);
    if (plantPlan) return plantPlan;

    // 3) PRIORITY 3: Smart Vase Smashing (ONLY when no lane is in urgent danger & seed tray isn't full!)
    if (vases.length === 0 || seedTray.length >= 5) return null;
    const anyUrgentDanger = liveZombies.some((z) => zColOf(z) < 3.4);
    if (anyUrgentDanger) return null;

    // 3A) Always prefer guaranteed safe Green Plant Vases first!
    const greenVases = vases.filter((v) => v.kind === 'green' && v.popDelay <= 0);
    if (greenVases.length > 0) {
      const pickG = greenVases.reduce((a, b) => (a.c < b.c ? a : b));
      return { kind: 'smash', r: pickG.r, c: pickG.c, thought: '🏺' };
    }

    // 3B) Revealed guaranteed Plant Vases are equally safe!
    const revealedPlants = vases.filter((v) => v.revealed && v.contentType === 'plant' && v.popDelay <= 0);
    if (revealedPlants.length > 0) {
      const pickP = revealedPlants[0];
      return { kind: 'smash', r: pickP.r, c: pickP.c, thought: '🏺' };
    }

    // 3C) Mystery Brown Vases: WAIT patiently if 2+ zombies are already marching or a Boss is active!
    const bossActive = liveZombies.some((z) => z.type === 'garg');
    if (liveZombies.length >= 2 || bossActive) return null;

    const hasAntiBoss = seedTray.some((s) => s.type === 'squash' || s.type === 'cherry');
    let candVases = vases.filter((v) => v.popDelay <= 0 && !(v.revealed && v.contentId === 'garg' && !hasAntiBoss));
    if (candVases.length === 0) candVases = vases.filter((v) => v.popDelay <= 0);
    if (candVases.length === 0) return null;

    // Pick rightmost safe column (col 8/7 -> col 3), one lane at a time, preferring lanes with shooters!
    let bestVase = null;
    candVases.forEach((v) => {
      const rowHasZ = liveZombies.some((z) => z.r === v.r);
      const rowShooters = plants.filter((p) => p.r === v.r && (p.type === 'pea' || p.type === 'snow')).length;
      const rowVases = vases.filter((ov) => ov.r === v.r).length;
      let sc = v.c * 100;
      if (!rowHasZ) sc += 85;
      if (rowShooters > 0) sc += 55 + Math.min(2, rowShooters) * 15;
      if (v.c < 3) sc -= 95;
      sc -= rowVases * 4;
      if (!bestVase || sc > bestVase.sc) bestVase = { v, sc };
    });
    if (bestVase) {
      return { kind: 'smash', r: bestVase.v.r, c: bestVase.v.c, thought: '🏺' };
    }
    return null;
  }

  function executeAiPlan(plan) {
    if (!plan) return false;
    if (plan.kind === 'sun') {
      const s = sunOrbs.find((o) => o.id === plan.sunId && !o.magnet);
      if (s) {
        s.magnet = true;
        spawnRing(s.x, s.y, '#fef08a', 44, 3);
        sunCombo = performance.now() - lastSunCollectAt < 1800 ? Math.min(8, sunCombo + 1) : 1;
        lastSunCollectAt = performance.now();
        audio.playArcadeFoley('sun_collect', sunCombo);
        return true;
      }
      return false;
    }
    if (plan.kind === 'plant') {
      let targetC = plan.c;
      // For Squash, verify zombie is still within leap range (adjust 1 col left if it walked forward during pause!)
      if (plan.plantType === 'squash') {
        const ctrX = tileCenter(plan.r, targetC).x;
        let hasTarget = zombies.some((z) => z.r === plan.r && z.airT <= 0 && Math.abs(z.x - ctrX) < CELL_W * 1.44);
        if (!hasTarget && targetC > 0) {
          const leftCtrX = tileCenter(plan.r, targetC - 1).x;
          const freeLeft = !vases.some((v) => v.r === plan.r && v.c === targetC - 1) && !plants.some((p) => p.r === plan.r && p.c === targetC - 1);
          if (freeLeft && zombies.some((z) => z.r === plan.r && z.airT <= 0 && Math.abs(z.x - leftCtrX) < CELL_W * 1.44)) {
            targetC -= 1;
            hasTarget = true;
          }
        }
        if (!hasTarget) return false;
      }
      return plantSeedByUid(plan.seedUid, plan.r, targetC, aiHelperName);
    }
    if (plan.kind === 'smash') {
      const stillThere = vases.some((v) => v.r === plan.r && v.c === plan.c);
      if (!stillThere) return false;
      actOnTile(plan.r, plan.c, aiHelperName, { preserveSel: true, slot: 'ai' });
      return true;
    }
    return false;
  }

  function checkWaveCleared() {
    if (vases.length === 0 && zombies.length === 0 && !finished && waveTransitionT <= 0) {
      // Auto-bank any uncollected smiling Sun orbs before switching waves so players never lose sun!
      if (sunOrbs.length > 0) {
        const leftoverSun = sunOrbs.reduce((sum, s) => sum + (s.val || 25), 0);
        sunOrbs = [];
        sunBank += leftoverSun;
        score += leftoverSun;
        while (sunBank >= 100) {
          sunBank -= 100;
          pendingBonusSeeds += 1;
        }
      }
      const clearedLvl = streak;
      streak += 1;
      if (streak > bestStreak) {
        bestStreak = streak;
        try { localStorage.setItem(VASE_BEST_KEY, String(bestStreak)); } catch {}
      }
      const nextSpec = buildEndlessVaseWaveSpec(streak, ROWS, COLS);
      score += 250 + clearedLvl * 35;

      waveTransitionT = 1.15;
      waveTransitionTitle = nextSpec.isBossMilestone
        ? `👹 MILESTONE LEVEL ${streak}!!`
        : `🔥 LEVEL ${streak} INCOMING!`;
      waveTransitionSub = nextSpec.isBossMilestone
        ? `${nextSpec.bossCount} GIANT UGLY BOSSES UNLEASHED! (+Bonus Lantern & Squash!)`
        : `Level ${clearedLvl} Cleared! · ${nextSpec.totalVases} Vases · ${nextSpec.bossCount} Gargantuar Boss${nextSpec.bossCount === 1 ? '' : 'es'}`;

      audio.playArcadeFoley(nextSpec.isBossMilestone ? 'victory_fanfare' : 'vase_plant_reveal');
      audio.playSuccess();
      screenAuraFlash(nextSpec.isBossMilestone ? 'crimson' : 'gold');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, nextSpec.isBossMilestone ? 34 : 22);
      addCallout(
        nextSpec.isBossMilestone ? `👹 LEVEL ${streak}: ${nextSpec.bossCount} BOSSES!!` : `🔥 LEVEL ${streak} UNLOCKED!!`,
        W / 2,
        H / 2 - 20,
        '#ffd996'
      );
      banterEl.textContent = nextSpec.isBossMilestone
        ? `🚨 BOSS MILESTONE LEVEL ${streak}!! ${nextSpec.bossCount} Giant Ugly Gargantuar Bosses are hiding in purple vases — you got a bonus 💡 Lantern & 🥔 Squash!`
        : `🎉 LEVEL ${clearedLvl} CLEARED!! ${first}: "Namit gid! Level ${streak} (${nextSpec.totalVases} vases, ${nextSpec.bossCount} Boss${nextSpec.bossCount === 1 ? '' : 'es'}) coming right up!"`;
      // Let the incoming wave's Gargantuar Boss(es) taunt you aloud from their vases!
      scheduleBossTimer(() => {
        speakPvzBoss('wave_taunt', {
          persona: getBossPersona(streak - 1),
          waveNum: streak,
          bossCount: nextSpec.bossCount,
          force: nextSpec.isBossMilestone
        });
        if (nextSpec.bossCount >= 2) {
          scheduleBossTimer(() => {
            speakPvzBoss('wave_taunt', {
              persona: getBossPersona(streak),
              waveNum: streak,
              bossCount: nextSpec.bossCount,
              force: true
            });
          }, 900);
        }
      }, 1250);
      updateHud();
    }
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_vase_smasher',
    gameTitle: 'Velvet Garden Vase Smasher Endless',
    charId: charDef?.id || '',
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      return paused;
    },
    onRestart: () => mountVaseSmasherGame(container, opts),
    onTeamBoost: (pulse) => {
      if (finished) return;
      const boostSeed = { uid: nextUid++, type: 'cherry' };
      seedTray.push(boostSeed);
      if (!coop && !isP2HumanActive() && p1SelUid == null) p1SelUid = boostSeed.uid;
      score += 150;
      addCallout('🍒 CO-OP CHERRY DROP!', W / 2, H * 0.32, '#ffd996');
      if (banterEl) banterEl.textContent = `🤝 ${pulse?.fromName || p2Name} dropped a FREE 🍒 Cherry-Pop Bomb into your Seed Tray (+150 pts)!`;
      updateHud();
    }
  });

  trayEl?.addEventListener('click', (e) => {
    const cancelBtn = e.target.closest('[data-vase-cancel-seed]');
    if (cancelBtn) {
      cancelBtn.blur?.();
      p1SelUid = null;
      audio.playClick();
      renderTray();
      return;
    }
    const b = e.target.closest('[data-vase-pick-seed]');
    if (b) {
      b.blur?.();
      const uid = Number(b.getAttribute('data-vase-pick-seed'));
      if (seedTray.some((s) => s.uid === uid)) {
        p1SelUid = uid;
        audio.playClick();
        renderTray();
      }
    }
  });

  document.getElementById('vase-sun-btn')?.addEventListener('click', collectAllSunOnScreen);
  document.getElementById('vase-cashout-btn')?.addEventListener('click', () => finish('cashout'));
  aiToggleBtn?.addEventListener('click', () => {
    allyAiEnabled = !allyAiEnabled;
    if (!allyAiEnabled) resetAiPartner(2.5);
    else resetAiPartner(1.8);
    audio.playClick();
    syncAiToggleUi(isP2HumanActive());
    if (banterEl) {
      banterEl.textContent = allyAiEnabled
        ? `🎀 Smart AI Helper (${aiHelperName}) is ON! She'll calmly collect loose suns, defend lanes & smash safe vases every few seconds.`
        : `🤖 Ally AI turned OFF — enjoy full manual control (turn it back ON anytime with 1 click!).`;
    }
  });

  function hoverCollectSunNear(px, py, radius = 44) {
    let grabbed = 0;
    sunOrbs.forEach((s) => {
      if (!s.magnet && Math.hypot(s.x - px, s.y - py) < radius) {
        s.magnet = true;
        grabbed += 1;
        spawnRing(s.x, s.y, '#fef08a', 42, 3);
      }
    });
    if (grabbed > 0) {
      sunCombo = performance.now() - lastSunCollectAt < 1800 ? Math.min(8, sunCombo + 1) : 1;
      lastSunCollectAt = performance.now();
      audio.playArcadeFoley('sun_collect', sunCombo);
    }
  }

  canvas.addEventListener('pointermove', (e) => {
    if (finished || paused) return;
    const { x: px, y: py } = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    // Hovering over ANY floating Sun Orb immediately collects it!
    hoverCollectSunNear(px, py, 46);
    if (e.pointerType === 'touch') return;
    const c = Math.floor((px - MARGIN_L) / CELL_W);
    const r = Math.floor((py - MARGIN_T) / CELL_H);
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      p1Cur.r = r;
      p1Cur.c = c;
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (finished) return;
    const { x: px, y: py } = mapClientToCanvas(canvas, e.clientX, e.clientY, W, H);
    // Direct tap/click on a smiling floating Sun Orb sweeps it straight to the bank!
    const hitSun = sunOrbs.find((s) => !s.magnet && Math.hypot(s.x - px, s.y - py) < 28);
    if (hitSun) {
      hitSun.magnet = true;
      sunCombo = performance.now() - lastSunCollectAt < 1800 ? Math.min(8, sunCombo + 1) : 1;
      lastSunCollectAt = performance.now();
      audio.playArcadeFoley('sun_collect', sunCombo);
      spawnRing(hitSun.x, hitSun.y, '#fef08a', 40, 3);
      return;
    }
    const c = Math.floor((px - MARGIN_L) / CELL_W);
    const r = Math.floor((py - MARGIN_T) / CELL_H);
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      p1Cur = { r, c };
      actOnTile(r, c, p1Name, { slot: 0 });
    }
  });

  const onKey = (e) => {
    if (finished) return;
    const k = e.key.toLowerCase();
    if (k === 'p') { e.preventDefault(); container.querySelector('[data-mg-qol-pause]')?.click(); return; }
    if (k === 'r') { e.preventDefault(); mountVaseSmasherGame(container, opts); return; }
    if (k === 'q' && seedTray.length > 0) { stepPlayerSeed(0, -1); return; }
    if (k === 'e' && seedTray.length > 0) { stepPlayerSeed(0, 1); return; }
    if (coop && e.key === '[' && seedTray.length > 0) { p2HumanTs = performance.now(); stepPlayerSeed(1, -1); return; }
    if (coop && e.key === ']' && seedTray.length > 0) { p2HumanTs = performance.now(); stepPlayerSeed(1, 1); return; }
    if (k === 'w' || (!coop && e.key === 'ArrowUp')) { e.preventDefault(); p1Cur.r = Math.max(0, p1Cur.r - 1); }
    else if (k === 's' || (!coop && e.key === 'ArrowDown')) { e.preventDefault(); p1Cur.r = Math.min(ROWS - 1, p1Cur.r + 1); }
    else if (k === 'a' || (!coop && e.key === 'ArrowLeft')) { e.preventDefault(); p1Cur.c = Math.max(0, p1Cur.c - 1); }
    else if (k === 'd' || (!coop && e.key === 'ArrowRight')) { e.preventDefault(); p1Cur.c = Math.min(COLS - 1, p1Cur.c + 1); }
    else if (e.code === 'Space') { e.preventDefault(); actOnTile(p1Cur.r, p1Cur.c, p1Name, { slot: 0 }); }
    else if (coop && e.key === 'ArrowUp') { e.preventDefault(); p2HumanTs = performance.now(); p2Cur.r = Math.max(0, p2Cur.r - 1); }
    else if (coop && e.key === 'ArrowDown') { e.preventDefault(); p2HumanTs = performance.now(); p2Cur.r = Math.min(ROWS - 1, p2Cur.r + 1); }
    else if (coop && e.key === 'ArrowLeft') { e.preventDefault(); p2HumanTs = performance.now(); p2Cur.c = Math.max(0, p2Cur.c - 1); }
    else if (coop && e.key === 'ArrowRight') { e.preventDefault(); p2HumanTs = performance.now(); p2Cur.c = Math.min(COLS - 1, p2Cur.c + 1); }
    else if (coop && e.code === 'Enter') { e.preventDefault(); p2HumanTs = performance.now(); actOnTile(p2Cur.r, p2Cur.c, p2Name, { slot: 1 }); }
  };
  window.addEventListener('keydown', onKey);

  // 🎮 EXACT XBOX VASEBREAKER CONTROLS (1P & 2P CO-OP — 100% INDEPENDENT P1 & P2 PLANT SELECTION!):
  // Stick/D-Pad Move · [A] Smash Vase / Place Own Plant · [B] Cancel Own Selection / Dig Up Plant
  // [LB] Own Previous Plant · [RB] Own Next Plant · [LT / RT] Collect All Sun on Screen · [Start/Menu] Pause!
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (finished) return;
      const isP2 = slot === 1;
      const slotNum = isP2 ? 1 : 0;
      if (isP2) p2HumanTs = performance.now();
      const cur = isP2 ? p2Cur : p1Cur;
      const actor = isP2 ? p2Name : p1Name;
      if (btn === 'PAUSE') { container.querySelector('[data-xbox-menu-open], [data-mg-qol-pause]')?.click(); return; }
      if (paused) return;
      if (btn === 'UP') { cur.r = Math.max(0, cur.r - 1); audio.playArcadeFoley('move'); }
      else if (btn === 'DOWN') { cur.r = Math.min(ROWS - 1, cur.r + 1); audio.playArcadeFoley('move'); }
      else if (btn === 'LEFT') { cur.c = Math.max(0, cur.c - 1); audio.playArcadeFoley('move'); }
      else if (btn === 'RIGHT') { cur.c = Math.min(COLS - 1, cur.c + 1); audio.playArcadeFoley('move'); }
      else if (btn === 'A') actOnTile(cur.r, cur.c, actor, { slot: slotNum });
      else if (btn === 'B') cancelOrDigUp(cur.r, cur.c, actor, slotNum);
      else if (btn === 'LB') stepPlayerSeed(slotNum, -1);
      else if (btn === 'RB') stepPlayerSeed(slotNum, 1);
      else if (btn === 'LT' || btn === 'RT') {
        collectAllSunOnScreen();
      } else if (btn === 'Y') {
        finish('cashout');
      }
    },
    { dasMs: 145, arrMs: 62, consumeRb: true }
  );

  // Remote Phone 2 immediate human takeover (100% independent P2 plant selection!)
  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    if (finished || paused) return;
    p2HumanTs = performance.now();
    if (btn === 'A') actOnTile(p2Cur.r, p2Cur.c, p2Name, { slot: 1 });
    else if (btn === 'B') cancelOrDigUp(p2Cur.r, p2Cur.c, p2Name, 1);
    else if (btn === 'LB') stepPlayerSeed(1, -1);
    else if (btn === 'RB') stepPlayerSeed(1, 1);
    else if (btn === 'LT' || btn === 'RT') {
      collectAllSunOnScreen();
    }
  });

  function frame(ts) {
    if (finished) return;
    if (!canvas || !canvas.isConnected) { cleanupVaseSmasher(); return; }
   try {
    const _raw = (ts - lastTs) / 1000;
    const dt = !Number.isFinite(_raw) || _raw <= 0 || _raw > 0.25 ? 0.016 : Math.min(0.045, _raw);
    lastTs = ts;
    animT += dt;
    const aSpeed = getAssistSpeedMult();

    if (!paused) {
      // Update Defenders (Pea/Frost shooting + Squash leaping!)
      for (let i = plants.length - 1; i >= 0; i--) {
        const p = plants[i];
        p.bounce = Math.max(0, p.bounce - dt * 4);
        const pCtr = tileCenter(p.r, p.c);
        if (p.type === 'pea' || p.type === 'snow') {
          p.cd -= dt;
          const hasThreat = zombies.some((z) => z.r === p.r && z.x >= pCtr.x - 10);
          if (hasThreat && p.cd <= 0) {
            p.cd = 1.15;
            p.bounce = 0.72;
            peas.push({ x: pCtr.x + 20, y: pCtr.y - 7, r: p.r, vx: 350, frost: p.type === 'snow', trail: [] });
            spawnRing(pCtr.x + 22, pCtr.y - 7, p.type === 'snow' ? '#bae6fd' : '#bbf7d0', 20, 2.2);
            audio.playArcadeFoley(p.type === 'snow' ? 'frost_pop' : 'pea_pop');
          }
        } else if (p.type === 'threepeater') {
          // 🌿 THREEPEATER — Triple-Shot across own lane AND lanes directly above & below!
          p.cd -= dt;
          const targetRows = [p.r - 1, p.r, p.r + 1].filter((rr) => rr >= 0 && rr < ROWS);
          const hasThreat3 = zombies.some((z) => targetRows.includes(z.r) && z.x >= pCtr.x - 12);
          if (hasThreat3 && p.cd <= 0) {
            p.cd = 1.22;
            p.bounce = 0.78;
            targetRows.forEach((rr) => {
              const rowY = MARGIN_T + rr * CELL_H + CELL_H / 2 - 7;
              peas.push({ x: pCtr.x + 18, y: rowY, r: rr, vx: 355, frost: false, trail: [] });
            });
            spawnRing(pCtr.x + 20, pCtr.y - 6, '#86efac', 28, 2.5);
            audio.playArcadeFoley('pea_pop');
          }
        } else if (p.type === 'splitpea') {
          // 🫛 SPLIT PEA — Fires 1 pea FORWARD + 2 rapid peas BACKWARD!
          p.cd -= dt;
          if (p.backBurstT > 0) {
            p.backBurstT -= dt;
            if (p.backBurstT <= 0) {
              p.bounce = 0.58;
              peas.push({ x: pCtr.x - 20, y: pCtr.y - 7, r: p.r, vx: -360, frost: false, trail: [] });
              spawnRing(pCtr.x - 22, pCtr.y - 7, '#a7f3d0', 18, 2.0);
              audio.playArcadeFoley('pea_pop');
            }
          }
          const hasFwd = zombies.some((z) => z.r === p.r && z.x >= pCtr.x - 8);
          const hasBack = zombies.some((z) => z.r === p.r && z.x < pCtr.x + 8);
          if ((hasFwd || hasBack) && p.cd <= 0) {
            p.cd = 1.18;
            p.bounce = 0.76;
            if (hasFwd) {
              peas.push({ x: pCtr.x + 20, y: pCtr.y - 7, r: p.r, vx: 355, frost: false, trail: [] });
              spawnRing(pCtr.x + 22, pCtr.y - 7, '#86efac', 20, 2.2);
            }
            if (hasBack) {
              peas.push({ x: pCtr.x - 20, y: pCtr.y - 7, r: p.r, vx: -360, frost: false, trail: [] });
              spawnRing(pCtr.x - 22, pCtr.y - 7, '#6ee7b7', 22, 2.2);
              p.backBurstT = 0.16; // Second rapid backward pea!
            }
            audio.playArcadeFoley('pea_pop');
          }
        } else if (p.type === 'squash') {
          const targetZ = zombies.find((z) => z.r === p.r && z.airT <= 0 && Math.abs(z.x - pCtr.x) < CELL_W * 1.45);
          if (targetZ && !p.hopping && !(p.angryT > 0)) {
            // Iconic angry Squash wind-up: puffs up, steams, and yells "HMMM?! GRRR!!" before leaping!
            p.angryT = 0.42;
            p.targetX = targetZ.x;
            audio.playArcadeFoley('squash_angry');
            spawnShards(pCtr.x, pCtr.y - 12, '#ffffff', 8, 'star');
            spawnRing(pCtr.x, pCtr.y, '#fb7185', 48, 3);
            addCallout('😠 HMMM?! GRRR!!', pCtr.x, pCtr.y - 26, '#fde047');
          }
          if (p.angryT > 0) {
            p.angryT -= dt;
            if (targetZ) p.targetX = targetZ.x;
            if (p.angryT <= 0) {
              p.angryT = 0;
              p.hopping = true;
              p.hopT = 0;
              audio.playArcadeFoley('squash_hop');
            }
          } else if (p.hopping) {
            p.hopT += dt * 3.2;
            if (p.hopT >= 1) {
              let squashedBoss = null;
              zombies.forEach((z) => {
                if (z.r === p.r && z.airT <= 0 && Math.abs(z.x - p.targetX) < CELL_W * 0.98) {
                  z.hp -= 350;
                  z.hitFlash = 1;
                  if (z.type === 'garg' && z.hp > 0 && !squashedBoss) squashedBoss = z;
                }
              });
              if (squashedBoss) {
                speakPvzBoss('boss_squashed', { zombie: squashedBoss, row: squashedBoss.r });
              }
              spawnShards(p.targetX, pCtr.y, '#a3e635', 26, 'mixed');
              spawnShards(p.targetX, pCtr.y, '#fde047', 10, 'star');
              spawnRing(p.targetX, pCtr.y, '#bef264', 102, 5.5);
              audio.playArcadeFoley('squash_slam');
              gamepad.rumble('big');
              screenPunch();
              addCallout('🥔 SQUASHED!!', p.targetX, pCtr.y - 22, '#d9f99d');
              plants.splice(i, 1);
            }
          }
        }
      }

      // Update Peas + glowing comet trails
      for (let i = peas.length - 1; i >= 0; i--) {
        const b = peas[i];
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 7) b.trail.shift();
        b.x += b.vx * dt;
        if (b.x > W + 16 || b.x < MARGIN_L - 16) {
          peas.splice(i, 1);
          continue;
        }
        const hitZ = zombies.find((z) => z.r === b.r && z.airT <= 0 && Math.abs(z.x - b.x) < (z.type === 'garg' ? 34 : 22));
        if (hitZ) {
          hitZ.hp -= 26;
          hitZ.hitFlash = 1;
          if (b.frost) {
            hitZ.chillT = 4.5;
            if (hitZ.type === 'garg' && !hitZ.chillVoiced && hitZ.hp > 0) {
              hitZ.chillVoiced = true;
              speakPvzBoss('boss_chilled', { zombie: hitZ, row: hitZ.r });
            }
          }
          const nowMs = performance.now();
          if (nowMs - lastSplatSfxAt > 95) {
            lastSplatSfxAt = nowMs;
            audio.playArcadeFoley(b.frost ? 'frost_splat' : 'pea_splat');
          }
          spawnShards(b.x, b.y, b.frost ? '#93c5fd' : '#bbf7d0', 7, 'star');
          spawnRing(b.x, b.y, b.frost ? '#bae6fd' : '#86efac', 26, 2.5);
          peas.splice(i, 1);
        }
      }

      // Update Vase wave pop-in springs
      vases.forEach((v) => {
        if (v.popDelay > 0) {
          v.popDelay = Math.max(0, v.popDelay - dt);
        } else if (v.popT < 1) {
          v.popT = Math.min(1, v.popT + dt * 4.2);
        }
      });

      // Update Zombies
      let hudDirty = false;
      for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];
        z.wobble += dt * (z.type === 'imp' ? 11 : z.type === 'garg' ? 3.8 : 5);
        z.hitFlash = Math.max(0, z.hitFlash - dt * 5);
        z.chillT = Math.max(0, z.chillT - dt);
        if (z.roarT > 0) z.roarT = Math.max(0, z.roarT - dt);
        if (z.smashT > 0) z.smashT = Math.max(0, z.smashT - dt);
        if (z.speechT > 0) z.speechT = Math.max(0, z.speechT - dt);
        if (z.popT < 1) z.popT = Math.min(1, z.popT + dt * 5.2);

        // Airborne hurled Mini-Imp parabolic flight arc!
        if (z.airT > 0) {
          z.airT = Math.max(0, z.airT - dt);
          const prog = 1 - z.airT / 0.72;
          z.x = z.airFromX + (z.airToX - z.airFromX) * prog;
          if (!Number.isFinite(z.x)) z.x = W - 40;
          if (z.airT === 0) {
            const landY = MARGIN_T + z.r * CELL_H + CELL_H / 2;
            spawnRing(z.x, landY, '#a3e635', 38, 3);
            audio.playArcadeFoley('jump_boing');
          }
          continue;
        }
        if (!Number.isFinite(z.x)) z.x = W - 40;

        // Iconic PvZ Hat-Pop Feedback + Custom Sound when Cone or Bucket breaks!
        const hpRatio = z.hp / Math.max(1, z.maxHp);
        if (!z.hatPopped && ((z.type === 'cone' && hpRatio <= 0.45) || (z.type === 'bucket' && hpRatio <= 0.42))) {
          z.hatPopped = true;
          const zCtrY = MARGIN_T + z.r * CELL_H + CELL_H / 2 - 22;
          spawnShards(z.x, zCtrY, z.type === 'cone' ? '#fb923c' : '#cbd5e1', 14, 'shard');
          spawnRing(z.x, zCtrY, z.type === 'cone' ? '#fdba74' : '#e2e8f0', 42, 3);
          audio.playArcadeFoley(z.type === 'cone' ? 'cone_pop' : 'bucket_clank');
          addCallout(z.type === 'cone' ? '🚧 Cone Popped!' : '🪣 Bucket Off!', z.x, zCtrY - 8, '#fef08a');
        }

        // 👹 BIG GARGANTUAR BOSS 50%-HP MINI-IMP YEET!
        if (z.type === 'garg' && !z.impThrown && z.hp > 0 && hpRatio <= 0.5) {
          z.impThrown = true;
          z.roarT = 0.85;
          const impDef = ZOMBIE_TYPES.imp;
          const landingX = Math.max(MARGIN_L + CELL_W * 1.6, z.x - CELL_W * 2.2);
          const impHp = Math.round(impDef.hp * currentWaveSpec.zombieHpMult);
          const spawnedImp = {
            id: nextUid++,
            r: z.r,
            x: z.x,
            type: 'imp',
            hp: impHp,
            maxHp: impHp,
            speed: impDef.speed * currentWaveSpec.zombieSpeedMult,
            chillT: 0,
            hitFlash: 0,
            wobble: 0,
            popT: 1,
            hatPopped: false,
            roarT: 0,
            stompCd: 0,
            smashCd: 0,
            smashT: 0,
            impThrown: true,
            airT: 0.72,
            airFromX: z.x,
            airToX: landingX,
            speechText: '',
            speechT: 0
          };
          zombies.push(spawnedImp);
          audio.playArcadeFoley('boss_imp_yeet');
          screenPunch();
          addCallout('👶 IMP YEETED!!', z.x - 16, MARGIN_T + z.r * CELL_H - 12, '#bef264');
          banterEl.textContent = `👶 WHOA!! ${z.bossPersona?.name || 'The Gargantuar Boss'} got mad at 50% HP and YEETED a speedy Goblin Imp down Row ${z.r + 1}!`;
          speakPvzBoss('boss_imp_yeet', { zombie: z, row: z.r, force: true });
          scheduleBossTimer(() => {
            speakPvzBoss('imp_fly_chirp', { zombie: spawnedImp, persona: PVZ_GOBLIN_IMP_PERSONA, row: z.r, force: true });
          }, 380);
          hudDirty = true;
        }

        // 💣 JACK-IN-THE-BOX EXPLODING ZOMBIE COUNTDOWN & 3×3 DETONATION!!
        if (z.type === 'jackbox' && z.hp > 0 && z.airT <= 0) {
          z.fuseT = (z.fuseT ?? 5.5) - dt * (z.chillT > 0 ? 0.35 : 1) * aSpeed;
          if (z.fuseT <= 0) {
            const zCtrY = MARGIN_T + z.r * CELL_H + CELL_H / 2;
            const zCol = (z.x - MARGIN_L) / CELL_W;
            // Massive 3×3 Jack-in-the-Box explosion destroys surrounding plants AND reveals adjacent vases!
            for (let pi = plants.length - 1; pi >= 0; pi--) {
              const pl = plants[pi];
              if (Math.abs(pl.r - z.r) <= 1 && Math.abs(pl.c - zCol) <= 1.55) {
                const pCtr = tileCenter(pl.r, pl.c);
                spawnShards(pCtr.x, pCtr.y, '#f43f5e', 12, 'mixed');
                plants.splice(pi, 1);
              }
            }
            vases.forEach((v) => {
              if (Math.abs(v.r - z.r) <= 1 && Math.abs(v.c - zCol) <= 1.55) {
                v.revealedByBlast = true;
                v.revealed = true;
              }
            });
            updateRevealFromLanterns();
            spawnShards(z.x, zCtrY, '#f43f5e', 34, 'mixed');
            spawnShards(z.x, zCtrY, '#fde047', 24, 'star');
            spawnRing(z.x, zCtrY, '#fb7185', 155, 6.5);
            spawnRing(z.x, zCtrY, '#fef08a', 110, 4.5);
            audio.playArcadeFoley('cherry_boom');
            screenPunch(6);
            screenAuraFlash('crimson');
            gamepad.rumble('big');
            addCallout('💥 JACK-IN-THE-BOX BOOM!!', z.x, zCtrY - 24, '#fda4af');
            if (banterEl) banterEl.textContent = `💥 KABOOM!! The Jack-in-the-Box Zombie exploded in a 3×3 blast in Row ${z.r + 1}!`;
            speakPvzBoss('jackbox_explode', { zombie: z, persona: PVZ_JACKBOX_PERSONA, row: z.r, force: true });
            zombiesDefeatedTotal += 1;
            zombies.splice(i, 1);
            hudDirty = true;
            continue;
          }
        }

        if (z.hp <= 0) {
          const zCtrY = MARGIN_T + z.r * CELL_H + CELL_H / 2;
          if (z.type === 'garg') {
            spawnShards(z.x, zCtrY, '#fde047', 34, 'star');
            spawnShards(z.x, zCtrY, '#f43f5e', 24, 'shard');
            spawnRing(z.x, zCtrY, '#fde047', 148, 6);
            spawnSunOrb(z.x - 24, zCtrY, 25);
            spawnSunOrb(z.x, zCtrY - 12, 25);
            spawnSunOrb(z.x + 24, zCtrY, 25);
            audio.playArcadeFoley('boss_defeat');
            screenPunch();
            screenAuraFlash('gold');
            burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.42, 24);
            addCallout('🏆 BOSS FLATTENED!! +300', z.x, zCtrY - 34, '#fde047');
            banterEl.textContent = `🎉 BOOM!! You flattened ${z.bossPersona?.name || 'the GIANT UGLY GARGANTUAR BOSS'}! Grab his 3 golden Sun Orbs!`;
            speakPvzBoss('boss_defeated', { zombie: z, row: z.r, force: true });
            score += 300;
          } else {
            spawnShards(z.x, zCtrY, '#ffd996', 18, 'star');
            spawnRing(z.x, zCtrY, '#fef08a', 68, 4);
            spawnSunOrb(z.x, zCtrY, 25);
            score += z.type === 'bucket' ? 100 : z.type === 'imp' ? 85 : 60;
          }
          zombiesDefeatedTotal += 1;
          zombies.splice(i, 1);
          hudDirty = true;
          continue;
        }

        // Check if blocked by a plant directly ahead
        const blocker = plants.find((p) => {
          if (p.r !== z.r || p.type === 'squash') return false;
          const px = tileCenter(p.r, p.c).x;
          return z.x - px > 4 && z.x - px < (z.type === 'garg' ? 54 : 38);
        });

        if (blocker) {
          const zDef = ZOMBIE_TYPES[z.type] || ZOMBIE_TYPES.basic;
          if (z.type === 'garg') {
            // Giant Gargantuar Boss winds up & SMASHES plants with his huge bent STOP-sign pole!
            z.smashCd -= dt * (z.chillT > 0 ? 0.55 : 1) * aSpeed;
            if (z.smashCd <= 0) {
              z.smashCd = 1.45;
              z.smashT = 0.45;
              blocker.hp -= 160;
              const pCtr = tileCenter(blocker.r, blocker.c);
              audio.playArcadeFoley('boss_smash');
              screenPunch();
              gamepad.rumble('big');
              spawnShards(pCtr.x, pCtr.y, '#fb7185', 16, 'mixed');
              spawnRing(pCtr.x, pCtr.y, '#fde047', 74, 5);
              addCallout('💥 POLE SMASH!!', pCtr.x, pCtr.y - 24, '#fca5a5');
              speakPvzBoss('boss_plant_smash', { zombie: z, row: z.r });
            }
          } else {
            blocker.hp -= zDef.dmg * (z.chillT > 0 ? 0.55 : 1) * aSpeed * dt;
            const nowMs = performance.now();
            if (nowMs - lastChompSfxAt > 620) {
              lastChompSfxAt = nowMs;
              audio.playArcadeFoley('zombie_chomp');
            }
          }
          if (blocker.hp <= 0) {
            const pIdx = plants.indexOf(blocker);
            if (pIdx >= 0) plants.splice(pIdx, 1);
            if (blocker.type === 'lantern') updateRevealFromLanterns();
          }
        } else {
          const moveSpd = z.speed * (z.chillT > 0 ? 0.48 : 1) * aSpeed;
          z.x -= moveSpd * dt;
          if (z.type === 'garg') {
            z.stompCd -= dt * (z.chillT > 0 ? 0.55 : 1);
            if (z.stompCd <= 0) {
              z.stompCd = 1.15;
              const zCtrY = MARGIN_T + z.r * CELL_H + CELL_H / 2;
              audio.playArcadeFoley('boss_stomp');
              spawnRing(z.x, zCtrY + 24, 'rgba(253, 224, 71, 0.55)', 36, 2.5);
            }
            if (!z.nearHouseVoiced && z.x < MARGIN_L + CELL_W * 2.4) {
              z.nearHouseVoiced = true;
              speakPvzBoss('boss_near_house', { zombie: z, row: z.r, force: true });
            }
          }
        }

        // Breached left velvet curtain!
        if (z.x < MARGIN_L - 12) {
          audio.playWarning();
          screenPunch();
          speakPvzBoss('boss_breach', {
            zombie: z,
            persona: z.type === 'imp' ? PVZ_GOBLIN_IMP_PERSONA : z.bossPersona || getBossPersona(streak - 1),
            waveNum: streak,
            force: true
          });
          banterEl.textContent = `🚨 A Stage-Crasher reached the Velvet House Curtain on Streak ${streak}! Wrapping Endless score!`;
          finish('breached');
          return;
        }
      }
      if (hudDirty) {
        updateHud();
        checkWaveCleared();
      }
      // Ironclad frame-level wave transition & softlock immunity (impossible to stall at 0 vases / 0 zombies!)
      if (waveTransitionT > 0) {
        waveTransitionT = Math.max(0, waveTransitionT - dt);
        resetAiPartner(2.5);
        if (waveTransitionT === 0) {
          generateStreakWave(streak);
          updateHud();
        }
      } else if (vases.length === 0 && zombies.length === 0) {
        checkWaveCleared();
      }

      // Detect live Human P2 (2 Controllers / Xbox Pad 2 / Arrow keys in Co-Op / Phone 2) — Human P2 ALWAYS takes immediate precedence!
      const p2Ctrl = getSeat2LiveControl({ p2HumanTs });
      if (p2Ctrl.isHuman || twoPadsConnected()) p2HumanTs = performance.now();
      const humanP2Active = twoPadsConnected() || p2Ctrl.isHuman || (p2HumanTs > 0 && performance.now() - p2HumanTs < P2_HUMAN_HOLD_MS);
      if (p2Ctrl.source === 'phone2') {
        phone2StepCd = Math.max(0, phone2StepCd - dt);
        if (phone2StepCd <= 0 && (Math.abs(p2Ctrl.lx) > 0.35 || Math.abs(p2Ctrl.ly) > 0.35)) {
          if (Math.abs(p2Ctrl.lx) >= Math.abs(p2Ctrl.ly)) {
            p2Cur.c = Math.max(0, Math.min(COLS - 1, p2Cur.c + (p2Ctrl.lx > 0 ? 1 : -1)));
          } else {
            p2Cur.r = Math.max(0, Math.min(ROWS - 1, p2Cur.r + (p2Ctrl.ly > 0 ? 1 : -1)));
          }
          phone2StepCd = 0.18;
          audio.playArcadeFoley('move');
        }
      }
      const uiModeKey = `${allyAiEnabled ? 1 : 0}|${humanP2Active ? 1 : 0}`;
      if (uiModeKey !== lastAiUiMode) {
        lastAiUiMode = uiModeKey;
        syncAiToggleUi(humanP2Active);
      }

      // 🎀 VERY SLOW, CALM & GENUINELY SMART CO-OP AI HELPER (yields immediately when Human P2 joins!)
      const allyAiActive = allyAiEnabled && !humanP2Active && waveTransitionT <= 0;
      if (!allyAiActive) {
        if (aiPartner.state !== 'idle') resetAiPartner(2.2);
      } else {
        if (aiPartner.state === 'idle') {
          aiPartner.cooldown -= dt;
          if (aiPartner.cooldown <= 0) {
            const plan = pickSmartAiPlan();
            if (plan) {
              aiPartner.plan = plan;
              aiPartner.thought = plan.thought || '🌱';
              if (plan.kind === 'sun') {
                aiPartner.targetX = plan.x;
                aiPartner.targetY = plan.y;
              } else {
                const ctr = tileCenter(plan.r, plan.c);
                aiPartner.targetX = ctr.x;
                aiPartner.targetY = ctr.y;
              }
              aiPartner.state = 'gliding';
            } else {
              // Nothing safe/useful to do right now — wait calmly & re-check!
              aiPartner.cooldown = 1.15;
            }
          }
        } else if (aiPartner.state === 'gliding') {
          if (aiPartner.plan?.kind === 'sun') {
            const liveSun = sunOrbs.find((s) => s.id === aiPartner.plan.sunId && !s.magnet);
            if (!liveSun) {
              resetAiPartner(1.5);
            } else {
              aiPartner.targetX = liveSun.x;
              aiPartner.targetY = liveSun.y;
            }
          }
          if (aiPartner.state === 'gliding') {
            const dx = aiPartner.targetX - aiPartner.x;
            const dy = aiPartner.targetY - aiPartner.y;
            const dist = Math.hypot(dx, dy);
            const glideSpd = 235; // Calm, smooth, unhurried glide across the garden!
            if (dist <= glideSpd * dt + 3) {
              aiPartner.x = aiPartner.targetX;
              aiPartner.y = aiPartner.targetY;
              aiPartner.state = 'thinking';
              aiPartner.thinkMax = aiPartner.plan?.kind === 'sun' ? 0.42 : 0.68;
              aiPartner.thinkT = aiPartner.thinkMax;
            } else {
              aiPartner.x += (dx / dist) * glideSpd * dt;
              aiPartner.y += (dy / dist) * glideSpd * dt;
            }
            // Gently collect any stray loose sun the AI helper glides across (leaving targeted sun for its calm pause!)
            if (aiPartner.plan?.kind !== 'sun') {
              hoverCollectSunNear(aiPartner.x, aiPartner.y, 26);
            }
          }
        } else if (aiPartner.state === 'thinking') {
          aiPartner.thinkT -= dt;
          if (aiPartner.thinkT <= 0) {
            const acted = executeAiPlan(aiPartner.plan);
            resetAiPartner(acted ? nextAiCooldown() : 1.5);
          }
        }
      }

      // Xbox / Keyboard Reticle Hover-to-Collect Suns!
      const c1Ctr = tileCenter(p1Cur.r, p1Cur.c);
      hoverCollectSunNear(c1Ctr.x, c1Ctr.y, 52);
      if (coop || humanP2Active) {
        const c2Ctr = tileCenter(p2Cur.r, p2Cur.c);
        hoverCollectSunNear(c2Ctr.x, c2Ctr.y, 52);
      }

      // Update Floating Sun Orbs (Hover / LT / RT magnet swoop + sparkling fairy trail!)
      for (let i = sunOrbs.length - 1; i >= 0; i--) {
        const s = sunOrbs[i];
        s.life -= dt;
        if (s.magnet) {
          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > 9) s.trail.shift();
          s.x += (95 - s.x) * Math.min(1, dt * 11.5);
          s.y += (26 - s.y) * Math.min(1, dt * 11.5);
          if (Math.hypot(s.x - 95, s.y - 26) < 26) {
            const val = s.val;
            sunOrbs.splice(i, 1);
            spawnShards(105, 36, '#fef08a', 8, 'star');
            addSun(val, 110, 44);
          }
        } else {
          if (s.y < s.targetY) s.y += 45 * dt;
          if (s.life <= 0) sunOrbs.splice(i, 1);
        }
      }
    }

    // Drift twilight fireflies gently across the garden
    fireflies.forEach((f) => {
      f.x += (f.vx + Math.sin(animT * 1.4 + f.phase) * 7) * dt;
      f.y += (f.vy + Math.cos(animT * 1.8 + f.phase) * 6) * dt;
      if (f.x < MARGIN_L + 8) f.x = W - 18;
      if (f.x > W - 12) f.x = MARGIN_L + 14;
      if (f.y < MARGIN_T + 8) f.y = H - 18;
      if (f.y > H - 12) f.y = MARGIN_T + 14;
    });

    // Smooth 60fps Reticle Glide
    p1Vis.x += (MARGIN_L + p1Cur.c * CELL_W - p1Vis.x) * Math.min(1, dt * 24);
    p1Vis.y += (MARGIN_T + p1Cur.r * CELL_H - p1Vis.y) * Math.min(1, dt * 24);
    p2Vis.x += (MARGIN_L + p2Cur.c * CELL_W - p2Vis.x) * Math.min(1, dt * 24);
    p2Vis.y += (MARGIN_T + p2Cur.r * CELL_H - p2Vis.y) * Math.min(1, dt * 24);

    // 1) Draw Lush Hand-Illustrated Twilight Garden Lawn, Porch, Picket Fence & Swaying Daisies!
    drawGardenBackdrop(ctx, W, H, MARGIN_L, MARGIN_T, CELL_W, CELL_H, ROWS, COLS, animT);

    // 2) Live Translucent Ghost-Plant Placement Preview + 3×3 Blast/X-Ray Range Highlight (100% Independent Per Player!)
    const drawHumanP2 = twoPadsConnected() || (p2HumanTs > 0 && performance.now() - p2HumanTs < P2_HUMAN_HOLD_MS);
    const p1HeldSeed = getPlayerSelSeed(0);
    const p2HeldSeed = getPlayerSelSeed(1);
    if (!paused) {
      const previewPairs = [{ cur: p1Cur, seed: p1HeldSeed }];
      if ((coop || drawHumanP2) && (drawHumanP2 || !allyAiEnabled)) {
        previewPairs.push({ cur: p2Cur, seed: p2HeldSeed });
      }
      previewPairs.forEach(({ cur, seed }) => {
        if (!seed) return;
        const hasVaseHere = vases.some((v) => v.r === cur.r && v.c === cur.c);
        const hasPlantHere = plants.some((p) => p.r === cur.r && p.c === cur.c);
        if (hasVaseHere) return;
        if (seed.type !== 'cherry' && hasPlantHere) return;

        // Soft 3×3 tactical zone tint for Cherry-Pop or X-Ray Lantern!
        if (seed.type === 'cherry' || seed.type === 'lantern') {
          const isCherry = seed.type === 'cherry';
          ctx.save();
          ctx.fillStyle = isCherry
            ? `rgba(251, 113, 133, ${0.18 + Math.sin(animT * 6) * 0.06})`
            : `rgba(250, 204, 21, ${0.18 + Math.sin(animT * 5) * 0.06})`;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = cur.r + dr;
              const nc = cur.c + dc;
              if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                ctx.beginPath();
                ctx.roundRect(MARGIN_L + nc * CELL_W + 3, MARGIN_T + nr * CELL_H + 3, CELL_W - 6, CELL_H - 6, 8);
                ctx.fill();
              }
            }
          }
          ctx.restore();
        }

        const ctr = tileCenter(cur.r, cur.c);
        drawCuteDefender(ctx, { type: seed.type, hp: 100, maxHp: 100, id: 999 }, ctr.x, ctr.y, animT, {
          alpha: 0.52 + Math.sin(animT * 5) * 0.08,
          preview: true
        });
      });
    }

    // 3) Draw Kawaii Animated Defenders!
    plants.forEach((p) => {
      const ctr = tileCenter(p.r, p.c);
      const drawX = p.hopping ? ctr.x + (p.targetX - ctr.x) * p.hopT : ctr.x;
      const drawY = p.hopping ? ctr.y - Math.sin(p.hopT * Math.PI) * 64 : ctr.y;
      drawCuteDefender(ctx, p, drawX, drawY, animT);

      // Cute rounded HP pill when chewed!
      if (p.hp < p.maxHp) {
        const pct = Math.max(0, p.hp / p.maxHp);
        ctx.save();
        ctx.fillStyle = 'rgba(10,18,14,0.72)';
        ctx.beginPath();
        ctx.roundRect(ctr.x - 23, ctr.y + 24, 46, 7, 3.5);
        ctx.fill();
        ctx.fillStyle = pct > 0.4 ? '#4ade80' : '#fb923c';
        ctx.beginPath();
        ctx.roundRect(ctr.x - 22, ctr.y + 25, Math.max(4, 44 * pct), 5, 2.5);
        ctx.fill();
        ctx.restore();
      }
    });

    // 4) Draw Glossy Hand-Painted Terracotta & Emerald Mystery Vases (with Springy Wave Pop-In & X-Ray!)
    vases.forEach((v) => {
      if (v.popDelay > 0) return;
      const ctr = tileCenter(v.r, v.c);
      const pop = v.popT < 1 ? 0.35 + 0.65 * Math.sin(v.popT * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) : 1;
      ctx.save();
      ctx.translate(ctr.x, ctr.y);
      ctx.scale(pop, pop);
      drawCuteVase(ctx, v, 0, 0, animT);
      ctx.restore();
    });

    // 5) Draw Goofy Animated Cartoon Shamblers & COMICALLY HUGE UGLY GARGANTUAR BOSS!
    // Sort by row then draw Boss on top so his towering body overlaps cleanly!
    const drawZombies = [...zombies].sort((a, b) => (a.r - b.r) || ((a.type === 'garg' ? 1 : 0) - (b.type === 'garg' ? 1 : 0)));
    drawZombies.forEach((z) => {
      const airArc = z.airT > 0 ? Math.sin((1 - z.airT / 0.72) * Math.PI) * 86 : 0;
      const y = MARGIN_T + z.r * CELL_H + CELL_H / 2 - airArc;
      const pop = z.popT < 1 ? 0.4 + 0.6 * Math.sin(z.popT * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) : 1;
      ctx.save();
      ctx.translate(z.x, y);
      ctx.scale(pop, pop);
      drawCuteShambler(ctx, z, 0, 0, animT);
      ctx.restore();

      const pct = Math.max(0, z.hp / z.maxHp);
      ctx.save();
      if (z.type === 'garg') {
        // Bold golden-crimson Boss HP Bar hovering cleanly ABOVE the giant ugly head & tiny crown!
        const barY = Math.max(12, y - 104);
        ctx.fillStyle = 'rgba(20, 6, 16, 0.88)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(z.x - 46, barY, 92, 11, 5.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = z.chillT > 0 ? '#60a5fa' : '#f43f5e';
        ctx.beginPath();
        ctx.roundRect(z.x - 44, barY + 2, Math.max(6, 88 * pct), 7, 3.5);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`👹 ${(z.bossPersona?.name || 'BOSS').split(' ').slice(-1)[0].toUpperCase()}`, z.x, barY - 4);
      } else {
        ctx.fillStyle = 'rgba(15,10,20,0.75)';
        ctx.beginPath();
        ctx.roundRect(z.x - 24, y - 34, 48, 7, 3.5);
        ctx.fill();
        ctx.fillStyle = z.chillT > 0 ? '#60a5fa' : pct > 0.45 ? '#fb7185' : '#f43f5e';
        ctx.beginPath();
        ctx.roundRect(z.x - 23, y - 33, Math.max(4, 46 * pct), 5, 2.5);
        ctx.fill();
      }
      // Crisp floating comic speech bubble when a Gargantuar Boss or Goblin Imp talks!
      if (z.speechT > 0 && z.speechText) {
        const bubbleAlpha = Math.min(1, z.speechT * 1.6);
        const textStr = z.speechText.length > 42 ? `${z.speechText.slice(0, 39).trim()}…` : z.speechText;
        ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
        const tw = Math.min(240, Math.max(76, ctx.measureText(textStr).width + 18));
        const th = 22;
        const bx = Math.max(MARGIN_L + tw / 2 + 4, Math.min(W - tw / 2 - 6, z.x));
        const by = Math.max(16, (z.type === 'garg' ? y - 134 : y - 62));
        ctx.globalAlpha = bubbleAlpha;
        ctx.fillStyle = z.type === 'garg' ? 'rgba(254, 243, 199, 0.96)' : 'rgba(236, 252, 203, 0.96)';
        ctx.strokeStyle = z.type === 'garg' ? '#e11d48' : '#65a30d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx - tw / 2, by - th / 2, tw, th, 9);
        ctx.fill();
        ctx.stroke();
        // Little pointer tail toward speaker
        const tailX = Math.max(bx - tw / 2 + 12, Math.min(bx + tw / 2 - 12, z.x));
        ctx.beginPath();
        ctx.moveTo(tailX - 5, by + th / 2 - 1);
        ctx.lineTo(tailX + 5, by + th / 2 - 1);
        ctx.lineTo(tailX, by + th / 2 + 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1c1024';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(textStr, bx, by + 0.5, tw - 12);
      }
      ctx.restore();
    });

    // 6) Draw Glowing Star-Peas & Frost-Peas with Sparkling Comet Trails!
    peas.forEach((b) => {
      ctx.save();
      // Comet tail
      b.trail.forEach((pt, idx) => {
        const frac = (idx + 1) / b.trail.length;
        ctx.globalAlpha = frac * 0.45;
        ctx.fillStyle = b.frost ? '#93c5fd' : '#86efac';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.5 + frac * 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      const pg = ctx.createRadialGradient(b.x - 2.5, b.y - 2.5, 1.5, b.x, b.y, 9);
      if (b.frost) {
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.5, '#93c5fd');
        pg.addColorStop(1, '#2563eb');
      } else {
        pg.addColorStop(0, '#fef9c3');
        pg.addColorStop(0.5, '#a3e635');
        pg.addColorStop(1, '#16a34a');
      }
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = b.frost ? 'rgba(186,230,253,0.75)' : 'rgba(254,249,195,0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });

    // 7) Draw Smiling 10-Ray Spinning Golden Sun Orbs + Magnet Swoop Comet Trails!
    sunOrbs.forEach((s) => {
      if (s.magnet && s.trail.length > 1) {
        ctx.save();
        s.trail.forEach((pt, idx) => {
          const frac = (idx + 1) / s.trail.length;
          ctx.globalAlpha = frac * 0.55;
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3 + frac * 7, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }
      drawCuteSunOrb(ctx, s, animT);
    });

    // 8) Expanding Shockwave Impact Rings (Smash / Squash / Cherry Boom / Pea Splash!)
    rings = rings.filter((rg) => rg.life > 0.04);
    rings.forEach((rg) => {
      rg.life -= dt * 2.5;
      rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 11);
      ctx.save();
      ctx.globalAlpha = Math.max(0, rg.life);
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = Math.max(1, rg.width * rg.life);
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 9) Animated Pulsing Kawaii L-Bracket Xbox Reticles (P1 Gold + P2 Rose with distinct names & own held-plant icons!)
    const showAiCursor = allyAiEnabled && !drawHumanP2 && waveTransitionT <= 0;
    const p1Icon = p1HeldSeed ? ` ${DEFENDERS[p1HeldSeed.type]?.icon || ''}` : '';
    const p2Icon = p2HeldSeed ? ` ${DEFENDERS[p2HeldSeed.type]?.icon || ''}` : '';
    drawCuteReticle(ctx, p1Vis.x, p1Vis.y, CELL_W, CELL_H, '#ffd996', coop || showAiCursor || drawHumanP2 ? `${p1Short}${p1Icon}` : p1Icon.trim(), animT);
    if (drawHumanP2 || (coop && !allyAiEnabled)) {
      drawCuteReticle(ctx, p2Vis.x + 2, p2Vis.y + 2, CELL_W - 4, CELL_H - 4, '#ff7eb6', `${p2Short}${p2Icon}`, animT + 0.8);
    } else if (showAiCursor) {
      // Soft dotted rose-gold glide path while smoothly moving toward target
      if (aiPartner.state === 'gliding') {
        ctx.save();
        ctx.strokeStyle = 'rgba(249, 168, 212, 0.52)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(aiPartner.x, aiPartner.y);
        ctx.lineTo(aiPartner.targetX, aiPartner.targetY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(253, 186, 116, 0.75)';
        ctx.beginPath();
        ctx.arc(aiPartner.targetX, aiPartner.targetY, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Glowing rose-gold AI Helper cursor box + label
      const ax = aiPartner.x - CELL_W / 2;
      const ay = aiPartner.y - CELL_H / 2;
      ctx.save();
      ctx.fillStyle = `rgba(249, 168, 212, ${0.12 + Math.sin(animT * 3.5) * 0.04})`;
      ctx.beginPath();
      ctx.roundRect(ax + 4, ay + 4, CELL_W - 8, CELL_H - 8, 10);
      ctx.fill();
      ctx.restore();
      drawCuteReticle(ctx, ax + 2, ay + 2, CELL_W - 4, CELL_H - 4, '#f9a8d4', '🎀 AI', animT + 1.1);

      // Cute pulsing thought bubble (☀️, 🌱, 💥, 🏺, 💡) while pausing calmly before acting!
      if ((aiPartner.state === 'thinking' || aiPartner.state === 'gliding') && aiPartner.thought) {
        const bx = Math.max(MARGIN_L + 22, Math.min(W - 26, aiPartner.x));
        const by = Math.max(24, ay - 16 + Math.sin(animT * 5) * 2.5);
        const prog = aiPartner.state === 'thinking' ? Math.max(0, 1 - aiPartner.thinkT / Math.max(0.1, aiPartner.thinkMax)) : 0;
        ctx.save();
        // Little trailing thought dots
        ctx.fillStyle = '#fce7f3';
        ctx.beginPath(); ctx.arc(bx - 4, by + 16, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(bx - 1, by + 12, 3.1, 0, Math.PI * 2); ctx.fill();
        // Main pearl-rose thought bubble
        ctx.fillStyle = 'rgba(38, 14, 34, 0.92)';
        ctx.strokeStyle = '#f9a8d4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Calm warm golden progress arc while pausing before acting
        if (prog > 0) {
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(bx, by, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
          ctx.stroke();
        }
        ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(aiPartner.thought, bx, by + 0.5);
        ctx.restore();
      }
    }

    // 10) Spinning Ceramic Shards & 4-Point Sparkle Stars!
    shards = shards.filter((s) => s.life > 0.04);
    shards.forEach((s) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 340 * dt;
      s.rot += s.vrot * dt;
      s.life -= dt * 2.0;
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.col;
      if (s.shape === 'star') {
        const r = s.size * 1.15;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(-s.size, -s.size * 0.5);
        ctx.lineTo(s.size, -s.size * 0.25);
        ctx.lineTo(s.size * 0.3, s.size);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    });

    // 11) Ambient Twinkling Golden Twilight Fireflies
    fireflies.forEach((f) => {
      const glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(animT * 3.2 + f.phase));
      ctx.save();
      ctx.globalAlpha = glow * 0.35;
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(f.x, f.y, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(f.x, f.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 12) Crisp Outlined Pop-Up Callouts!
    callouts = callouts.filter((co) => co.life > 0.04);
    callouts.forEach((co) => {
      co.y -= dt * 38;
      co.life -= dt * 1.05;
      const age = (co.maxLife || 1.35) - co.life;
      const popScale = age < 0.14 ? 0.75 + (age / 0.14) * 0.35 : 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, co.life * 1.2);
      ctx.translate(co.x, co.y);
      ctx.scale(popScale, popScale);
      ctx.font = '900 17px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(10, 14, 18, 0.88)';
      ctx.strokeText(co.text, 0, 0);
      ctx.fillStyle = co.col;
      ctx.fillText(co.text, 0, 0);
      ctx.restore();
    });

    if (waveTransitionT > 0 && !paused) {
      ctx.save();
      ctx.fillStyle = 'rgba(12, 6, 22, 0.72)';
      ctx.beginPath();
      ctx.roundRect(W / 2 - 270, H / 2 - 52, 540, 104, 18);
      ctx.fill();
      ctx.strokeStyle = streak % 10 === 0 ? '#fb7185' : '#fde047';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = streak % 10 === 0 ? '#fda4af' : '#fef08a';
      ctx.fillText(waveTransitionTitle, W / 2, H / 2 - 14);
      ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(waveTransitionSub, W / 2, H / 2 + 22);
      ctx.restore();
    }

    if (paused) {
      drawCanvasOverlayMessage(ctx, W, H, {
        title: '⏸ GARDEN PAUSED',
        subtitle: 'Press [P] / Start to Resume · [R] to Restart',
        accent: '#4ade80'
      });
    }
   } catch (err) {
    console.warn('[VaseSmasher] frame recovered safely:', err);
   }
    if (!finished) raf = requestAnimationFrame(frame);
  }

  generateStreakWave(1);
  syncAiToggleUi(false);
  updateHud();
  // Level 1 opening taunt from the Gargantuar Boss hiding inside his mystery vase!
  scheduleBossTimer(() => {
    speakPvzBoss('wave_taunt', {
      persona: getBossPersona(0),
      waveNum: 1,
      bossCount: currentWaveSpec.bossCount || 1,
      force: true
    });
  }, 850);
  raf = requestAnimationFrame(frame);
  activeVaseCleanup = () => {
    finished = true;
    bossTimers.forEach((tid) => clearTimeout(tid));
    bossTimers.clear();
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    unsubRemoteP2();
    unbindQol();
  };
}
