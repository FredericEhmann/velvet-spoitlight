// Velvet & Spotlight — 🎬🛋️ 3D CASTING STUDIO LOUNGE V4 (INTERACTIVE SFW 3D STAGE)
// Hardware-accelerated WebGL 3D studio room with ALL 11 AAA visual features:
//   • Sculpted hourglass feminine & athletic masculine 3D models with ethnic/regional features & personalities
//   • Realistic openable 3D mouth (upper/lower teeth + pink tongue) with REAL-TIME AUDIO LIP-SYNC!
//   • Real directional soft shadows + vertical gravity & lift/drop landing physics!
//   • Custom Director Right-Click Context Menu (blocks browser menu!) with Emotions, Exact Lines, Ratings & Actions
//   • Director Performance Rating & Coaching (1★–5★, Praise / Push / Scold) with personality-authentic reactions & effort!
//   • 16 Interactive 3D Touch & Pose Points (head, chin, neck, chest, waist, hips, shoulders, elbows, hands, knees, feet)
//   • Full-Roster 446+ Star Cast Picker with smooth scrolling, live search, region/gender/language filters & zero cap!

import { CHARACTERS } from '../data/characters.js';
import { audio } from '../engine/audio.js';
import { voice, detectSpokenTextLanguage } from '../engine/voice.js';
import { isFlirtAllowedForCharacter } from '../engine/partyManager.js';
import { gamepad } from '../engine/gamepad.js';
import {
  VelvetWebGL3D,
  createProceduralMaterialCanvas
} from '../engine/velvetWebGl3d.js';
import {
  STUDIO_ACCESSORIES,
  STUDIO_EMOTIONS,
  STUDIO_HAIR_COLORS,
  STUDIO_HAIRSTYLES,
  STUDIO_MAKEUP_STYLES,
  STUDIO_MALE_ACCESSORIES,
  STUDIO_MALE_GROOMING,
  STUDIO_MALE_HAIRSTYLES,
  STUDIO_MALE_OUTFITS,
  STUDIO_SFW_OUTFITS,
  createCharacter3dProfile,
  drawDetailedCharacter3D,
  ensureCharacter3dMeshes,
  updateCharacterHairColorTexture,
  updateCharacterMakeupTexture
} from '../engine/character3dBuilder.js';
import {
  bindMgQolToolbar,
  renderGameAudioToggleButtonsHtml,
  safeFrameDt
} from '../engine/minigameAssists.js';
import {
  filterCharactersBySpokenLanguages,
  getCharacterSpokenLanguages,
  getSpokenLanguagePrefs,
  resolveCharacterSpeechLanguage
} from '../engine/languagePreferences.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function normAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function makeEmptyMouthControl() {
  return { center: 0, left: 0, right: 0, width: 0, tongue: 0, gazeY: 0, gazeX: 0, eyeClose: 0, browFurrow: 0, blush: 0 };
}

function makeEmptyDragPose() {
  return {
    headYaw: 0,
    headPitch: 0,
    chinYaw: 0,
    chinPitch: 0,
    neckPitch: 0,
    neckRoll: 0,
    chestPitch: 0,
    chestYaw: 0,
    torsoPitch: 0,
    torsoYaw: 0,
    torsoRoll: 0,
    hipRoll: 0,
    hipPitch: 0,
    armLPitch: 0,
    armLRoll: 0,
    elbowL: 0,
    armRPitch: 0,
    armRRoll: 0,
    elbowR: 0,
    legLPitch: 0,
    legLRoll: 0,
    kneeL: 0,
    legRPitch: 0,
    legRRoll: 0,
    kneeR: 0
  };
}

function makeEmptyRagdoll() {
  return {
    vx: 0, vz: 0, yawV: 0,
    rootPitch: 0, rootPitchV: 0,
    rootRoll: 0, rootRollV: 0,
    torsoPitch: 0, torsoPitchV: 0,
    torsoYaw: 0, torsoYawV: 0,
    torsoRoll: 0, torsoRollV: 0,
    headPitch: 0, headPitchV: 0,
    headYaw: 0, headYawV: 0,
    headRoll: 0, headRollV: 0,
    armLPitch: 0, armLPitchV: 0,
    armLRoll: 0, armLRollV: 0,
    elbowL: 0, elbowLV: 0,
    armRPitch: 0, armRPitchV: 0,
    armRRoll: 0, armRRollV: 0,
    elbowR: 0, elbowRV: 0,
    legLPitch: 0, legLPitchV: 0,
    legRPitch: 0, legRPitchV: 0,
    kneeL: 0, kneeLV: 0,
    kneeR: 0, kneeRV: 0,
    hairBackPitch: 0, hairBackPitchV: 0,
    hairBackRoll: 0, hairBackRollV: 0,
    hairSideL: 0, hairSideLV: 0,
    hairSideR: 0, hairSideRV: 0,
    skirtPitch: 0, skirtPitchV: 0,
    skirtRoll: 0, skirtRollV: 0
  };
}

const STUDIO_WIND_MODES = [
  { id: 'gentle', icon: '🌬️', label: 'Wind: Gentle', strength: 0.28 },
  { id: 'breeze', icon: '💨', label: 'Wind: Breeze', strength: 0.48 },
  { id: 'runway', icon: '🌪️', label: 'Wind: Runway Fan', strength: 0.86 },
  { id: 'off', icon: '🍃', label: 'Wind: Off', strength: 0.0 }
];

const STUDIO_SPOTS = [
  { id: 'couch_l', icon: '🛋️', label: 'Couch Left', x: -1.12, z: -2.02, yaw: 0.08, pose: 'seated' },
  { id: 'couch_c', icon: '🛋️', label: 'Couch Center', x: 0.0, z: -2.02, yaw: 0.0, pose: 'couch_lounge' },
  { id: 'couch_r', icon: '🛋️', label: 'Couch Right', x: 1.12, z: -2.02, yaw: -0.08, pose: 'seated' },
  { id: 'spotlight', icon: '🌟', label: 'Spotlight', x: 0.0, z: 0.35, yaw: 0.0, pose: 'spotlight' },
  { id: 'cam_mark', icon: '📸', label: 'Camera Mark', x: -0.95, z: 1.35, yaw: 0.22, pose: 'confident' },
  { id: 'rehearse', icon: '📜', label: 'Script Mark', x: 1.35, z: 0.85, yaw: -0.32, pose: 'rehearse' },
  { id: 'lounge_l', icon: '☕', label: 'Lounge Left', x: -2.35, z: -0.35, yaw: 0.55, pose: 'standing' }
];

const STUDIO_POSES = [
  { id: 'standing', icon: '🧍', label: 'Stand' },
  { id: 'spotlight', icon: '🌟', label: 'Runway' },
  { id: 'runway_arch', icon: '💃', label: 'Runway Arch' },
  { id: 'glamour_arch', icon: '✨', label: 'Glamour Arch' },
  { id: 'over_shoulder', icon: '📸', label: 'Over Shoulder' },
  { id: 'kneel_hands_head', icon: '👑', label: 'Kneel Poise' },
  { id: 'silken_poise', icon: '🎀', label: 'Silk Arch' },
  { id: 'throne_kneel', icon: '🖤', label: 'Royal Kneel' },
  { id: 'goth_dramatic', icon: '🦇', label: 'Goth Drama' },
  { id: 'stool_pose', icon: '🪑', label: 'Stool Glam' },
  { id: 'diva_lounge', icon: '🛋️', label: 'Diva Lounge' },
  { id: 'bend_over', icon: '🍑', label: 'Bend Over' },
  { id: 'table_lean', icon: '🪞', label: 'Lean Over Table' },
  { id: 'table_side', icon: '💃', label: 'Table: Sideways' },
  { id: 'table_back', icon: '🛌', label: 'Table: On Back' },
  { id: 'table_front', icon: '🌺', label: 'Table: On Front' },
  { id: 'couch_recline', icon: '🛋️', label: 'Side Recline' },
  { id: 'kneel', icon: '🧎', label: 'Kneel' },
  { id: 'crawl', icon: '🐾', label: 'Crawl' },
  { id: 'seated', icon: '🪑', label: 'Sit' },
  { id: 'couch_lounge', icon: '🥂', label: 'Lounge' },
  { id: 'wave', icon: '👋', label: 'Wave' },
  { id: 'peace', icon: '✌️', label: 'Peace' },
  { id: 'confident', icon: '👑', label: 'Confident' },
  { id: 'ballet', icon: '🩰', label: 'Dance' },
  { id: 'hero', icon: '⚡', label: 'Action' },
  { id: 'rehearse', icon: '📜', label: 'Rehearse' },
  { id: 'shy_pose', icon: '🌸', label: 'Shy' },
  { id: 'bow', icon: '🎭', label: 'Curtsey' }
];

const TABLE_POSE_IDS = new Set(['table_lean', 'table_back', 'table_front', 'table_side']);

const CAMERA_PRESETS = {
  wide: { yaw: 0.0, pitch: 0.22, dist: 5.25, targetX: 0.0, targetY: 0.98, targetZ: -0.45 },
  couch: { yaw: 0.06, pitch: 0.14, dist: 3.35, targetX: 0.0, targetY: 1.04, targetZ: -1.95 },
  table: { yaw: 0.14, pitch: 0.24, dist: 2.55, targetX: 0.0, targetY: 0.72, targetZ: -0.82 },
  stool: { yaw: 0.78, pitch: 0.16, dist: 2.75, targetX: -1.26, targetY: 0.94, targetZ: 1.28 },
  closeup: { yaw: 0.06, pitch: 0.04, dist: 0.82, targetX: 0.0, targetY: 1.58, targetZ: 0.0, followActive: true },
  angle: { yaw: 0.56, pitch: 0.20, dist: 4.55, targetX: 0.0, targetY: 0.96, targetZ: -0.45 }
};

const STUDIO_LIGHTING_MODES = {
  soft_beauty: {
    id: 'soft_beauty',
    icon: '✨',
    label: 'Soft Beauty',
    sunDir: [0.24, 0.80, 0.68],
    sunColor: [1.14, 1.06, 1.00],
    skyColor: [0.74, 0.64, 0.72],
    groundColor: [0.38, 0.28, 0.30],
    fogColor: [0.14, 0.09, 0.15],
    clearRgb: [0.12, 0.08, 0.14],
    cycCol: [0.97, 0.91, 0.92, 1],
    sofaHi: [0.84, 0.38, 0.56, 1],
    sofaBase: [0.70, 0.28, 0.45, 1],
    ringCol: [1.0, 0.95, 0.90, 1]
  },
  pink_glam: {
    id: 'pink_glam',
    icon: '💖',
    label: 'Pink Glam',
    sunDir: [0.30, 0.84, 0.58],
    sunColor: [1.18, 1.02, 1.04],
    skyColor: [0.68, 0.48, 0.66],
    groundColor: [0.34, 0.22, 0.28],
    fogColor: [0.11, 0.06, 0.14],
    clearRgb: [0.10, 0.05, 0.13],
    cycCol: [0.96, 0.80, 0.88, 1],
    sofaHi: [0.76, 0.14, 0.42, 1],
    sofaBase: [0.62, 0.10, 0.34, 1],
    ringCol: [1.0, 0.88, 0.94, 1]
  },
  clean_white: {
    id: 'clean_white',
    icon: '📸',
    label: 'White Casting',
    sunDir: [0.22, 0.88, 0.64],
    sunColor: [1.24, 1.22, 1.20],
    skyColor: [0.84, 0.86, 0.92],
    groundColor: [0.58, 0.56, 0.58],
    fogColor: [0.82, 0.83, 0.88],
    clearRgb: [0.88, 0.89, 0.92],
    cycCol: [0.99, 0.99, 1.0, 1],
    sofaHi: [0.92, 0.34, 0.60, 1],
    sofaBase: [0.82, 0.24, 0.50, 1],
    ringCol: [1.0, 0.99, 0.98, 1]
  },
  golden_hour: {
    id: 'golden_hour',
    icon: '✨',
    label: 'Golden Hour',
    sunDir: [0.46, 0.72, 0.62],
    sunColor: [1.26, 1.04, 0.78],
    skyColor: [0.74, 0.54, 0.42],
    groundColor: [0.36, 0.24, 0.16],
    fogColor: [0.16, 0.10, 0.08],
    clearRgb: [0.14, 0.08, 0.06],
    cycCol: [0.98, 0.90, 0.80, 1],
    sofaHi: [0.58, 0.14, 0.24, 1],
    sofaBase: [0.46, 0.09, 0.18, 1],
    ringCol: [1.0, 0.92, 0.72, 1]
  },
  neon_couture: {
    id: 'neon_couture',
    icon: '🌙',
    label: 'Neon Couture',
    sunDir: [0.32, 0.82, 0.54],
    sunColor: [1.14, 0.94, 1.18],
    skyColor: [0.46, 0.36, 0.74],
    groundColor: [0.22, 0.14, 0.32],
    fogColor: [0.06, 0.04, 0.12],
    clearRgb: [0.05, 0.03, 0.10],
    cycCol: [0.26, 0.18, 0.38, 1],
    sofaHi: [0.48, 0.10, 0.36, 1],
    sofaBase: [0.34, 0.06, 0.26, 1],
    ringCol: [0.96, 0.62, 1.0, 1]
  }
};

// 18 Interactive 3D Ragdoll, Touch & Collar Leash Handles!
const HANDLE_LABELS = {
  collar: '⛓️ Collar / Pull Leash!',
  head: '👑 Crown / Head (Ragdoll)',
  chin: '✨ Chin / Gaze',
  neck: '💎 Neck / Tilt',
  chest: '💃 Upper Torso',
  waist: '🧍 Waist (Drag / Lift!)',
  hipL: '⏳ Left Hip',
  hipR: '⏳ Right Hip',
  shoulderL: '💪 L-Shoulder',
  shoulderR: '💪 R-Shoulder',
  elbowL: '🦾 L-Elbow',
  elbowR: '🦾 R-Elbow',
  handL: '🖐️ L-Hand (Pull Arm!)',
  handR: '🖐️ R-Hand (Pull Arm!)',
  kneeL: '🦵 L-Knee',
  kneeR: '🦵 R-Knee',
  footL: '👠 L-Foot / Leg',
  footR: '👠 R-Foot / Leg'
};

const HANDLE_KEYS = [
  'collar', 'head', 'chin', 'neck', 'chest', 'handL', 'handR', 'elbowL', 'elbowR',
  'shoulderL', 'shoulderR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'footL', 'footR', 'waist'
];

const PICKER_REGIONS = [
  { id: 'all', label: '🌍 All Regions' },
  { id: 'sea', label: '🇵🇭 SE Asia', re: /(philippines|filipino|iloilo|ilonggo|manila|graxdre|vietnam|thailand|indonesia|malaysia|singapore|cambodia|myanmar|laos)/i },
  { id: 'ea', label: '🇯🇵 East Asia', re: /(japan|korea|china|taiwan|mongolia|ulaanbaatar|hale|tokyo|seoul|shanghai|hong kong|asian)/i },
  { id: 'eu', label: '🇪🇺 Europe & DACH', re: /(germany|austria|switzerland|deutsch|wien|zürich|berlin|munich|france|italy|spain|uk|england|britain|ireland|russia|poland|sweden|norway|greece|ukraine|netherlands|europe)/i },
  { id: 'af', label: '🇳🇬 Africa', re: /(nigeria|kenya|ghana|ethiopia|eritrea|senegal|south africa|cameroon|uganda|jamaica|haiti|tanzania|african|wakanda|black|afro)/i },
  { id: 'am', label: '🇧🇷 Americas & Latina', re: /(usa|united states|american|canada|brazil|mexico|colombia|argentina|chile|peru|venezuela|cuba|latina|hispanic|puerto rico)/i },
  { id: 'sa', label: '🇮🇳 South Asia', re: /(india|pakistan|sri lanka|bangladesh|nepal|mumbai|delhi)/i },
  { id: 'me', label: '🇹🇷 Middle East', re: /(morocco|egypt|arab|lebanon|turkey|iran|persia|jordan|dubai|tunisia|istanbul|cairo)/i }
];

function createHardwoodStudioFloorCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#3b2416';
  g.fillRect(0, 0, 512, 512);
  const plankH = 32;
  for (let row = 0; row < 16; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col <= 2; col++) {
      const x = col * 256 + offset;
      const shade = ((row * 7 + col * 13) & 3) * 7;
      g.fillStyle = `rgb(${68 + shade}, ${42 + Math.floor(shade * 0.7)}, ${26 + Math.floor(shade * 0.45)})`;
      g.fillRect(x + 2, y + 2, 252, plankH - 3);
      g.strokeStyle = 'rgba(20, 10, 5, 0.22)';
      g.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.moveTo(x + 4, y + 5 + k * 7);
        g.bezierCurveTo(x + 85, y + 3 + k * 7, x + 170, y + 8 + k * 7, x + 250, y + 5 + k * 7);
        g.stroke();
      }
    }
  }
  return c;
}

function createStudioRugCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#2d1428';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#d4a64a';
  g.lineWidth = 14;
  g.strokeRect(22, 22, 468, 468);
  g.strokeStyle = 'rgba(240, 184, 91, 0.55)';
  g.lineWidth = 4;
  g.strokeRect(46, 46, 420, 420);
  g.strokeStyle = 'rgba(255, 220, 165, 0.10)';
  g.lineWidth = 2;
  for (let i = -512; i < 1024; i += 36) {
    g.beginPath(); g.moveTo(i, 48); g.lineTo(i + 416, 464); g.stroke();
    g.beginPath(); g.moveTo(i, 464); g.lineTo(i + 416, 48); g.stroke();
  }
  return c;
}

function createStudioWallPanelCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1f1629');
  grad.addColorStop(0.65, '#171120');
  grad.addColorStop(1, '#120d19');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 24) {
    g.fillStyle = 'rgba(255, 214, 150, 0.05)';
    g.fillRect(x, 0, 10, 512);
    g.fillStyle = 'rgba(0, 0, 0, 0.35)';
    g.fillRect(x + 12, 0, 4, 512);
  }
  g.fillStyle = 'rgba(214, 168, 84, 0.35)';
  g.fillRect(0, 392, 512, 8);
  return c;
}

function createStudioMarqueeCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  g.save();
  g.translate(0, 128);
  g.scale(1, -1);
  g.fillStyle = '#14081e';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#facc15';
  g.lineWidth = 6;
  g.strokeRect(8, 8, 496, 112);
  g.fillStyle = '#fef08a';
  g.font = 'bold 33px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('VELVET MODEL CASTING', 256, 50);
  g.fillStyle = '#f472b6';
  g.font = 'bold 17px system-ui, sans-serif';
  g.fillText('★  HIGH-FASHION 3D PHOTOSHOOT STUDIO  ★', 256, 92);
  g.restore();
  return c;
}

// =========================================================================
// RICH MULTILINGUAL, CULTURAL, SUBCULTURE & EMOTION DIALOGUE ENGINE
// Honors user's enabled Spoken Languages, rotates native & English lines,
// adapts to Goth/Emo/Cosplay/Country/Classy Bondage/Origin & NEVER repeats!
// =========================================================================
function resolveActorDynamicLang(actor, explicitLang = null) {
  const prefs = getSpokenLanguagePrefs();
  const selected = Array.isArray(prefs?.selected) && prefs.selected.length > 0 ? prefs.selected : ['en'];
  const charLangs = getCharacterSpokenLanguages(actor.charDef);
  // If an explicit language (e.g. user typed German, Tagalog, or Ilonggo in chat) is enabled (or hil when tl is enabled), honor it directly!
  if (explicitLang && explicitLang !== 'auto') {
    const allowedExplicit = selected.includes(explicitLang) || (explicitLang === 'hil' && (selected.includes('tl') || charLangs.includes('hil'))) || (charLangs.includes(explicitLang) && explicitLang === 'de');
    if (allowedExplicit) return explicitLang;
  }
  const overlap = charLangs.filter((l) => selected.includes(l));
  if (overlap.length === 0) {
    // STRICTLY honor the user's chosen Spoken Languages — NEVER leak an unselected language!
    const fallback = resolveCharacterSpeechLanguage(actor.charDef);
    if (selected.includes(fallback)) return fallback;
    return selected[0];
  }
  const nativeNonEnList = overlap.filter((l) => l !== 'en');
  if (nativeNonEnList.length > 0) {
    if (overlap.includes('en') && Math.random() >= 0.80) return 'en';
    // Rotate evenly across ALL enabled non-English languages this character speaks (e.g. GraxDRE rotating DE / TL / Ilonggo!)
    const nextIdx = ((actor._langRotateIdx || 0) % nativeNonEnList.length);
    actor._langRotateIdx = nextIdx + 1;
    return nativeNonEnList[nextIdx];
  }
  return overlap[0];
}

function buildPersonalityLine(actor, kind = 'audition', extra = '', langArg = 'auto') {
  const first = String(actor.charDef?.name || 'Star').split(' ')[0];
  const origin = actor.charDef?.origin || actor.profile?.heritageLabel || 'around the world';
  const role = actor.charDef?.role || 'Lead Performer';
  const pid = actor.profile?.personalityId || 'warm_charming';
  const emo = (kind === 'emotion' && extra) ? extra : (actor.emotion || 'happy');
  const canFlirt = isFlirtAllowedForCharacter(actor.charDef);
  const lang = resolveActorDynamicLang(actor, langArg);
  const outfitId = actor.outfitId || '';
  const accId = actor.accessoryOverride || 'auto';
  const isGoth = outfitId === 'goth_velvet_harness' || outfitId === 'emo_punk_plaid' || outfitId === 'fishnet_studs' || accId === 'goth_emo_pack' || pid === 'cool_mysterious';
  const isBondage = outfitId === 'shibari_couture' || accId === 'classy_bondage' || actor.leashActive;
  const isCosplay = outfitId === 'cosplay_magical' || accId === 'cosplay_neko' || pid === 'nerdy_quirky';
  const isCountry = outfitId === 'country_glam' || accId === 'country_hat';
  const isMale = actor.profile ? !actor.profile.isFemale : String(actor.charDef?.gender || '').toLowerCase() === 'male';
  const isHale = String(actor.charDef?.id || '').toLowerCase() === 'hale';
  const isGrax = String(actor.charDef?.id || '').toLowerCase() === 'graxdre';
  const isGentSuit = isMale && (outfitId === 'male_bespoke_navy' || outfitId === 'male_charcoal_ceo' || outfitId === 'male_tuxedo' || outfitId === 'male_ivory_gentleman' || outfitId === 'male_smart_business' || outfitId === 'male_turtleneck_exec' || outfitId === 'male_portrait');

  if (!Array.isArray(actor._recentLines)) actor._recentLines = [];
  const pickFresh = (pool) => {
    const clean = (pool || []).filter(Boolean);
    if (!clean.length) return lang === 'de' ? `Bereit für die nächste Szene, Regisseur...` : `Ready for my next scene, Director!`;
    const fresh = clean.filter((line) => !actor._recentLines.includes(line));
    const chosen = (fresh.length ? fresh : clean)[Math.floor(Math.random() * (fresh.length ? fresh.length : clean.length))];
    actor._recentLines.push(chosen);
    if (actor._recentLines.length > 12) actor._recentLines.shift();
    return chosen;
  };

  // Bespoke Mysterious, Softly Submissive & Sultry Asian-German Persona for Hale Batbayar!
  if (isHale && lang === 'de') {
    const haleDePools = {
      intro: [
        `Mmm… hallo, mein Regisseur… ich bin Hale aus den stillen Nächten von Ulaanbaatar… sag mir ganz leise, wie ich dir heute gefallen darf…`,
        `Ich rücke meine runde Goldbrille kurz zurecht und schaue zu dir auf… führe mich einfach, ich höre auf jedes einzelne Flüstern…`
      ],
      audition: [
        `Mmm… das weiche Licht streichelt meine Haut… hinter meiner runden Brille beobachte ich nur dich, mein Regisseur… was befiehlst du als Nächstes?`,
        `So still im Studio… ich senke den Blick, atme langsam aus und warte ganz hingebungsvoll auf dein nächstes Kommando…`,
        `Aus der Ferne der Steppe direkt in dein warmes Scheinwerferlicht… sag mir einfach, wie ich mich für dich bewegen oder knien soll…`,
        `Wenn du ganz nahe kommst, schlägt mein Herz so leise und warm… ich gehorche dir nur zu gerne…`
      ],
      alluring: [
        `Mmm… schau mir ruhig über den Rand meiner runden Brille direkt in die Augen… jede Bewegung gehört heute nur dir…`,
        `Ganz langsam… halb geschlossene Augen, leiser Atem… spürst du das Geheimnis zwischen uns, mein Regisseur?`
      ],
      submissive: [
        `Ja, mein Regisseur… ich gehorche dir ganz still und ohne Zögern… forme mich genau so, wie es dir gefällt…`,
        `Ganz brav und vollkommen dir ergeben… ein leises Wort von dir genügt, und ich folge dir sofort…`
      ],
      bliss_closed: [
        `Mmm… meine Augen bleiben ganz sanft geschlossen… ich lasse alles los und spüre nur deine ruhige Gegenwart…`,
        `Ganz still, rote Wangen, leiser Atem… ich halte diesen Ausdruck nur für dich, mein Regisseur…`
      ],
      upward_awe: [
        `Oh…! Mein Blick geht ganz weit nach oben zu dir… mein Herz schlägt bis zum Hals, mein Regisseur…`,
        `Mmm… ich schaue ganz hingegeben zu dir auf… jedes deiner Worte lässt mich erröten…`
      ],
      pleading: [
        `Bitte, mein Regisseur… schau mir genau in die Augen… sag mir, was ich tun darf, um dich stolz zu machen…`,
        `Meine Augen lassen dich keinen Moment los… bitte sei sanft mit mir…`
      ],
      playful_tongue: [
        `Hihi… schau mal, mein Regisseur… ein kleiner frecher Moment hinter meiner großen runden Brille…`
      ],
      shy: [
        `Oh… wenn du mich so intensiv anschaust, erröte ich hinter meinen runden Gläsern… bitte führe mich sanft…`,
        `Ähm… mein Herz klopft so leise… ich gebe mir ganz viel Mühe, dir zu gefallen…`
      ],
      flirty: [
        `Mmm… ein kleines, geheimnisvolles Lächeln nur für dich… magst du es, wenn ich so brav zu dir aufschaue?`,
        `Verstecktes Feuer hinter sanfter Seide… komm näher mit der Kamera, mein Regisseur…`
      ],
      happy: [
        `Dein Lächeln macht mich ganz warm und ruhig… ich spiele jede Note und jede Pose nur für dich…`
      ],
      confident: [
        `Still wie Mitternachtsseide und doch ganz nah… meine Augen lassen dich nicht mehr los…`
      ],
      surprised: [
        `Oh…! Das kam so unerwartet… mein Atem stockt kurz, aber ich folge dir natürlich sofort…`
      ],
      angry: [
        `Mmm… selbst mein dunkles Feuer bleibt ganz nah bei dir… fordere mich ruhig heraus, Regisseur…`
      ],
      sad: [
        `So eine zarte, traurige Stille… ich halte deinen Blick, bis das Licht wieder weich wird…`
      ],
      neutral: [
        `Ruhiger Atem, gesenkter Blick… ich warte ganz geduldig auf dein nächstes Zeichen…`
      ],
      order_ack: [
        `Ja, mein Regisseur… ganz wie du es wünschst… schau ruhig genau hin, ob es dir so gefällt…`,
        `Sofort… ich folge deiner Stimme ganz leise und hingebungsvoll…`,
        `Mmm… es ist erledigt… sag mir einfach, wenn ich noch etwas tiefer oder langsamer gehen soll…`
      ],
      drag: [
        `Mmm… deine Hände führen mich so sicher… ich bleibe genau in dieser Haltung für dich…`,
        `Ja… richte mich ruhig ganz nach deinem Wunsch aus… ich bewege mich keinen Millimeter, bis du es sagst…`
      ],
      leash: [
        `Mmm… die sanfte Kette an meinem Halsband… führe mich einfach durch das halbdunkle Studio, ich folge dir ganz brav…`,
        `Ja, mein Regisseur… ein leichtes Ziehen an der Leine genügt, und ich bin sofort an deiner Seite…`
      ],
      land: [
        `Ganz lautlos und weich gelandet… wie Seide auf dem Parkett…`
      ],
      ragdoll: [
        `Oh…! Ganz schwerelos und sanft in deinen Händen…`
      ],
      compliment: [
        `Mmm… dein Lob lässt mich unter meiner Brille ganz warm erröten… für dich werde ich noch hingebungsvoller…`
      ]
    };
    if (kind === 'emotion' && haleDePools[emo]?.length) return pickFresh(haleDePools[emo]);
    if (haleDePools[kind]?.length) return pickFresh(haleDePools[kind]);
    return pickFresh(haleDePools.audition);
  }

  // Bespoke 4-Language Iloilo Songbird Persona for GraxDRE (German, Ilonggo / Hiligaynon, Tagalog & English!)
  if (isGrax && (lang === 'de' || lang === 'hil' || lang === 'tl')) {
    const graxPools = {
      de: {
        intro: [
          `Hallo mein Schatz! Ich bin deine GraxDRE aus Iloilo—ich spreche Deutsch, Tagalog, Ilonggo und Englisch nur für dich!`,
          `Hey mein Liebling! GraxDRE ist bereit im Studio—sag mir einfach auf Deutsch, Tagalog, Ilonggo oder Englisch, welche Pose du möchtest!`
        ],
        audition: [
          `Oh, das warme Licht im Studio ist so süß! Wie gefällt dir dein kleines Iloilo-Herzblatt heute vor der Kamera?`,
          `Gospel-Stimme, warmes Herz und 149 Zentimeter pure Energie—sag mir deine nächste Szene, mein Schatz!`,
          `Hihi, ich liebe es, wenn du Regie führst! Sollen wir romantisch, verspielt oder richtig glamourös drehen?`
        ],
        alluring: [`Schau mir ganz tief in die Augen, mein Schatz… dieses warme Lächeln gehört heute nur dir allein.`],
        happy: [`Aww, ich bin so glücklich hier mit dir im Studio! Hier kommt mein strahlendstes Lächeln für dich!`],
        flirty: [`Hihi, schaust du eigentlich auf die Kamera oder nur auf deine GraxDRE, mein Liebling?`],
        submissive: [`Ja, mein Schatz… ich höre ganz lieb auf jedes Wort von dir—sag mir einfach, wie ich posieren soll.`],
        bliss_closed: [`Mmm… Augen sanft geschlossen und warme rote Wangen—halt genau diesen süßen Moment fest, mein Schatz!`],
        upward_awe: [`Oh…! Ich schaue ganz staunend zu dir auf—mein Herz klopft so warm für dich!`],
        pleading: [`Bitte, mein Liebling… schau mir direkt in die Augen—ich gebe mein ganzes Herz in diese Szene.`],
        playful_tongue: [`Hihi, Zunge raus! Na, ist das nicht total süß, mein Schatz?!`],
        confident: [`Unterschätze niemals 149 Zentimeter Iloilo-Power—diese Bühne gehört heute uns beiden!`],
        surprised: [`Huch!! Echt jetzt, mein Schatz?! Das ist ja total süß und überraschend!`],
        shy: [`Aww… wenn du so nah ranzoomst, werden meine Wangen ganz rosa… gefällt es dir?`],
        angry: [`Na warte—jetzt zeige ich dir mein echtes Feuer vor der Kamera, mein Schatz!`],
        sad: [`Oh… diese gefühlvolle Szene geht mir richtig tief ins Herz… halte meine Hand.`],
        neutral: [`Tief durchatmen, warmes Herz—bereit für deinen nächsten Einsatz, mein Liebling!`],
        order_ack: [`Sehr gerne, mein Schatz! Sofort gemacht—schau mal, wie süß dieser Winkel aussieht!`, `Klar doch, Liebling! Deine GraxDRE setzt alles sofort um!`],
        drag: [`Hihi, so vorsichtig richtest du meine Pose aus—genau so halte ich sie für dich, Schatz!`],
        leash: [`Oh! Ganz stilvoll an der Kette—führ deine GraxDRE ruhig direkt ins warme Scheinwerferlicht, mein Schatz!`],
        land: [`Zack! Perfekte kleine Landung in meinen High Heels—alles sitzt!`],
        ragdoll: [`Huiii!! Zum Glück ist der Teppich hier so flauschig weich!`],
        compliment: [`Aww, danke mein Schatz! Wenn du mich so lobst, schmilzt mein ganzes Herz dahin!`]
      },
      hil: {
        intro: [
          `Maayong adlaw, palangga! Ari na si GraxDRE halin sa Iloilo—hambala lang kon ano nga eksena ang gusto mo!`,
          `Kamusta, langga ko! Handa na ang imo Iloilo songbird sa kamera—namit gid ini nga photoshoot!`
        ],
        audition: [
          `Aba, katahum gid sang suga diri sa studio, palangga! Gusto mo malambing, masadya, o pang-glamour nga pose?`,
          `Palangga ko, tan-awa bala ining anggulo ko—bagay gid sa spotlight, indi bala?`,
          `Sige lang, langga! Hambala lang ang emosyon nga gusto mo kag panamion ko gid ini para sa imo!`
        ],
        alluring: [`Tulok lang sa akon mga mata, palangga… para lang gid sa imo ining mainit nga eksena.`],
        happy: [`Aba, kasadya gid sa akon diri upod sa imo! Ari ang pinakamatam-is ko nga yuhom, palangga!`],
        flirty: [`Ay sus, langga—ngaa amo gid sina ang imo tulok sa akon? Kinikilig gid ko ya!`],
        submissive: [`Huo, palangga ko… masunod gid ko sa imo. Hambala lang kon paano ko mag-pose para sa imo.`],
        bliss_closed: [`Mmm… piyong ang mata kag mapula ang guya—kuhaa gid ining malambing nga momento, palangga!`],
        upward_awe: [`Ay…! Nagatangla gid ko sa imo nga may katingala—manami gid ini nga close-up, langga!`],
        pleading: [`Palihog, palangga… tulok lang sa akon mga mata—halin gid ini sa akon tagipusuon.`],
        playful_tongue: [`Hihi, guwa dila! Di bala katahum kag ka-cute sini, langga?!`],
        confident: [`Indi gid pag-pakadiutayon ang 149cm nga Iloilo queen—aton gid ining bilog nga entablado!`],
        surprised: [`Ay sus!! Matuod gid ina, palangga?! Nakibot gid ko sina!`],
        shy: [`Aba, nahuya ko gamay kay tuman ka lapit ang kamera… pero para sa imo, langga ko!`],
        angry: [`Sige, gusto mo sang matuod nga kalayo kag drama? Tan-awa ining kusog ni GraxDRE!`],
        sad: [`Kasubo gid sini nga eksena… ramdam ko gid sa akon tagipusuon, palangga.`],
        neutral: [`Ginhawa sing madalom, kalmado lang—handa na sa masunod nga kuha, langga.`],
        order_ack: [`Sige gid, palangga! Ginhimo ko na dayon—manami bala ining pose ko sa kamera?`, `Huo, langga ko! Ari na, todo-bigay si GraxDRE para sa imo!`],
        drag: [`Ay, ka-halong mo gid mag-ayos sang akon pose, palangga—amo gid ni ang gusto mo nga anggulo?`],
        leash: [`Huo, palangga ko—sundan ta ka bisan diin sa studio, dahan-dahan lang sa kadena!`],
        land: [`Aba, swabe gid ang akon landing bisan naka-heels! Ayos gid!`],
        ragdoll: [`Ay sus!! Kaswerte kay mahumok gid ang alpombra diri sa studio!`],
        compliment: [`Salamat gid, palangga ko! Kon dayawon mo ako, mas nagasanag gid ang akon tagipusuon! Palangga ta gid ka!`]
      },
      tl: {
        intro: [
          `Kumusta, mahal! Ako si GraxDRE mula sa Iloilo—marunong akong mag-Tagalog, Ilonggo, English, at German para sa'yo!`,
          `Hello mahal ko! Handa na si GraxDRE sa harap ng kamera—sabihin mo lang ang eksena!`
        ],
        audition: [
          `Ang ganda at ang cute ng ilaw dito sa studio, mahal! Gusto mo ba ng malambing, masaya, o pang-supermodel na pose?`,
          `Nandito na ang 149cm Iloilo songbird mo—ibibigay ko ang buong puso ko sa bawat kuha!`
        ],
        bliss_closed: [`Mmm… nakapikit ang mga mata at namumula ang pisngi—kunan mo 'tong malambing na close-up, mahal!`],
        upward_awe: [`Oh…! Nakatingala ako sa'yo nang buong paghanga—ang ganda ng anggulong 'to!`],
        pleading: [`Pakiusap, mahal… tumingin ka lang sa mga mata ko—mula sa puso ang eksenang 'to.`],
        playful_tongue: [`Hihi, labas dila! Ang cute naman ng pose na 'to, mahal!`],
        order_ack: [`Masusunod, mahal ko! Ginawa ko na agad—bagay ba sa kamera?`],
        compliment: [`Maraming salamat, mahal! Kinikilig at mas ginaganahan si GraxDRE kapag pinupuri mo ako!`]
      }
    };
    const gp = graxPools[lang];
    if (gp) {
      if (kind === 'emotion' && gp[emo]?.length) return pickFresh(gp[emo]);
      if (gp[kind]?.length) return pickFresh(gp[kind]);
    }
  }

  // Native-language pools for ALL supported languages (only spoken when enabled in user's Spoken Languages!)
  const NATIVE_POOLS = {
    de: {
      intro: [
        `Hallo Regisseur! Ich bin ${first} aus ${origin}—als ${role} liebe ich tiefe Emotionen vor der Kamera!`,
        `Servus aus ${origin}! ${first} meldet sich am Set—sag mir einfach deine Vision für diese Szene!`,
        `Endlich im Scheinwerferlicht! Ich bin ${first}, bereit für große Gefühle, wilde Posen und echte Leidenschaft!`
      ],
      order_ack: [
        `Sehr gerne, Regisseur! Sofort umgesetzt—wie wirkt dieser Winkel vor deiner Kamera?`,
        `Verstanden! Ich setze deine Anweisung direkt um—schau genau hin!`,
        `Klar doch, Regisseur! Schon erledigt—sag mir einfach, was wir als Nächstes drehen!`,
        `Mit Vergnügen! Volle ${origin}-Ausstrahlung genau nach deinem Kommando!`
      ],
      audition: isMale ? [
        `Maßgeschneiderter Anzug, starker Auftritt—${first} aus ${origin} ist bereit für eine erstklassige Executive-Szene, Regisseur!`,
        `Das Licht hier im Studio betont die Schultern perfekt—willst du heute Gentleman-Eleganz, Business-Power oder lässigen Casual-Look?`,
        `Klare Haltung, ruhiger Blick, fester Stand auf dem Parkett—gib mir dein nächstes Kommando, Regisseur!`,
        `Ob Smoking, Nadelstreifen oder Lederjacke—${first} liefert vor der Kamera genau die Präsenz, die du brauchst!`
      ] : [
        `Das Licht hier im Velvet Studio ist magisch, Regisseur—willst du heute sanfte Romantik, düsteren Goth-Glamour oder pures Feuer?`,
        `Meine Absätze klicken schon ungeduldig auf dem Parkett—gib mir eine neue Anweisung oder eine Stimmung!`,
        `Schau genau in meine Augen, Regisseur... ich kann unschuldig, frech, verführerisch oder absolut dramatisch spielen!`,
        `Der Studio-Wind fühlt sich herrlich an—bereit für die nächste Großaufnahme von ${first}!`,
        `Sag mir ehrlich, wie gefällt dir dieser Look aus ${origin}? Ein Wort von dir und ich wechsle sofort die Stimmung!`
      ],
      alluring: [
        `Na, gefällt dir dieser sanfte, geheimnisvolle Blick direkt in deine Kamera, Regisseur?`,
        `Leicht geöffnete Lippen, voller Fokus auf dich... fang genau diesen Moment ein!`,
        `Lass das Licht ganz weich über meine Schultern fallen—dieser Blick gehört nur dir.`
      ],
      happy: [
        `Schau mal—mein strahlendstes Lächeln nur für dich und die Hauptkamera!`,
        `Ich liebe dieses Shooting! Jede Sekunde hier im Studio macht mich einfach glücklich!`,
        `Lächeln, drehen, glänzen—${first} ist heute in absoluter Bestform!`
      ],
      flirty: [
        canFlirt ? `Na, bringst du mich etwa absichtlich zum Erröten, Regisseur? Weiter so!` : `Ein freches Zwinkern direkt ins Objektiv—wie wirkt das?`,
        canFlirt ? `Wenn du mich so anschaust, stehle ich gleich allen anderen die Show!` : `Voller Charme und Spielwitz—die Kamera liebt diesen Moment!`,
        canFlirt ? `Verrätst du mir dein Geheimnis für diesen perfekten Kamerawinkel, Regisseur?` : `Ein kleiner verspielter Blick über die Schulter—klick!`
      ],
      submissive: [
        canFlirt ? `Ja, Regisseur... ich folge ganz sanft jeder deiner Anweisungen. Schau mich ruhig ganz genau an.` : `Sehr gerne, Regisseur—ich richte mich ganz nach deiner Führung!`,
        canFlirt ? `Ganz brav und aufmerksam für dich... sag mir einfach, wie ich mich als Nächstes für dich positionieren soll.` : `Ich vertraue deiner Regie voll und ganz—was kommt als Nächstes?`,
        `Deine Stimme gibt den Takt vor, Regisseur—ich höre auf jedes einzelne Wort.`
      ],
      bliss_closed: [
        `Mmm… Augen sanft geschlossen, warme Wangen—fang genau diesen intensiven Ausdruck ein, Regisseur!`,
        `Ganz vertieft in den Moment… geschlossene Augen und pures Gefühl für die Nahaufnahme!`
      ],
      upward_awe: [
        `Oh…! Blick ganz weit nach oben, Mund staunend geöffnet—was für ein dramatischer Anime-Moment, Regisseur!`,
        `Warte… schau diesen Blick nach oben in der Großaufnahme—volles Gefühl!`
      ],
      pleading: [
        `Bitte, Regisseur… schau mir direkt in die Augen—diese verletzliche Szene kommt direkt aus dem Herzen.`,
        `Ganz ernst, flehender Blick und volle Hingabe für die Hauptkamera…`
      ],
      playful_tongue: [
        `Hihi, Zunge raus! Ein richtig frecher, verspielter Ausdruck direkt in dein Objektiv, Regisseur!`
      ],
      confident: [
        `Volle Star-Präsenz! Niemand nimmt ${first} heute dieses Rampenlicht weg!`,
        `Kopf hoch, Schultern zurück, Absätze fest am Boden—das ist echtes Cover-Niveau!`,
        `Die Hauptkamera gehört mir—schau dir diese Ausstrahlung an!`
      ],
      surprised: [
        `Oh!! Wahnsinn—was für eine unerwartete Wendung im Drehbuch!`,
        `Warte mal—meinst du das wirklich ernst?! Mein Herz schlägt bis zum Hals!`,
        `Huch!! Damit habe ich überhaupt nicht gerechnet—was für ein Moment!`
      ],
      shy: [
        `Ähm... bei so nahen Großaufnahmen werde ich immer ein kleines bisschen nervös...`,
        `Bitte schau nicht ganz so streng, Regisseur—ich gebe mir wirklich größte Mühe!`,
        `Hihi, ich glaube meine Wangen glühen schon... gefällt es dir trotzdem?`
      ],
      angry: [
        `Genug geredet! Du willst echtes Feuer und kompromissloses Drama? Schau mir in die Augen!`,
        `Unterschätze ${first} niemals—jetzt zeige ich dir meine dunkelste, intensivste Seite!`,
        `Spürst du diese Spannung im Raum? Kein Zurückweichen mehr!`
      ],
      sad: [
        `Manchmal brennt eine einzige stille Träne tiefer als tausend laute Worte...`,
        `Es tut weh, wenn das Licht ausgeht und niemand mehr hinsieht...`,
        `Lass mich kurz durchatmen—diese melancholische Szene geht mir echt nahe.`
      ],
      neutral: [
        `Ganz ruhig, fokussiert und tief durchatmen—bereit für deinen nächsten Einsatz.`,
        `Klare Linien, ruhiger Blick—ich bin bereit für das nächste Foto.`
      ],
      drag: [
        `Oh! So richtest du mein ${extra || 'Posen-Detail'} aus... gefällt dir dieser Winkel, Regisseur?`,
        `Sehr präzise Handführung! Ich halte mein ${extra || 'Haltung'} genau so im Licht!`,
        `Spannend—durch diesen Griff wirkt mein ${extra || 'Ausdruck'} sofort noch ausdrucksstärker!`
      ],
      leash: [
        `Oh! An der stilvollen Halsband-Leine durchs Studio... führ mich ruhig vor die Hauptkamera!`,
        `Was für eine edle Alt-Couture-Inszenierung—zieh sanft an der Kette, ich folge dir!`,
        `Verstanden, Regisseur—ich gehe Schritt für Schritt genau wohin du mich leitest.`
      ],
      land: isMale ? [
        `Saubere Landung auf den Ledersohlen—steht wie ein Fels in der Brandung!`,
        `Zack—perfekte Balance und kein einziger Knitter im Sakko!`
      ] : [
        `Huch! Was für eine elegante Landung in diesen High Heels!`,
        `Zack—perfektes Gleichgewicht trotz voller Schwerkraft!`,
        `Sanft gelandet—kein einziges Haar verrutscht!`
      ],
      ragdoll: [
        `Whoa!! Volle Ragdoll-Physik—zum Glück ist der Studio-Teppich so samtweich!`,
        `Huiii!! Was für ein wilder Flug über die Bühne!`
      ],
      compliment: [
        `Aww, danke Regisseur! Dein Lob lässt mich sofort doppelt so hell strahlen!`,
        `Ernsthaft?! Jetzt bin ich erst recht motiviert für die beste Szene des Abends!`,
        `Solche Komplimente machen süchtig—warte ab, was ich dir gleich noch zeige!`
      ]
    },
    tl: {
      intro: [
        `Kumusta, Direk! Ako si ${first} mula sa ${origin}—handa na akong magpasiklab sa harap ng kamera!`,
        `Maayong adlaw, Direk! ${first} here from ${origin}—sabihin mo lang ang eksena at ibibigay ko ang lahat!`,
        `Hello Direk! Si ${first} ito—ready na ang ngiti, heels, at puso ko para sa audition na 'to!`
      ],
      audition: [
        `Ang ganda ng ilaw dito sa studio, Direk! Gusto mo ba ng malambing, matapang, o pang-cover ng magazine?`,
        `Rinig mo ba ang tunog ng heels ko? Handang-handa na si ${first} para sa susunod na eksena!`,
        `Direk, tingnan mo 'tong anggulo ko—bagay na bagay sa spotlight, 'di ba?`,
        `Sige lang, Direk! Sabihin mo kung anong emosyon ang gusto mo at gagalingan ko pa lalo!`
      ],
      alluring: [
        `Tumingin ka lang sa mga mata ko, Direk... damang-dama ang init ng eksena.`,
        `Dahan-dahan lang... hayaan mong mahuli ng kamera ang bawat titig ko.`
      ],
      happy: [
        `Naku, ang saya-saya ko dito sa set! Heto ang pinakamatamis kong ngiti para sa'yo, Direk!`,
        `Grabe, ang gaan ng pakiramdam ko—tara, kunan na natin ang best shot!`
      ],
      flirty: [
        canFlirt ? `Uy Direk, bakit ganyan ka makatingin? Kinikilig tuloy si ${first}!` : `Isang pilyang kindat para sa kamera—kuha mo ba, Direk?`,
        canFlirt ? `Sige nga, Direk, aling pose ang pinakapaborito mo sa akin?` : `Laro-laro lang sa ilaw, pero siguradong panalo sa lente!`
      ],
      submissive: [
        `Opo, Direk... susunod po ako sa bawat utos mo. Sabihin mo lang kung ano ang gusto mo.`,
        `Nandito lang ako para sundin ang direksyon mo, Direk—ayos lang ba 'tong pose ko?`
      ],
      bliss_closed: [`Mmm… nakapikit ang mga mata at namumula ang pisngi—kunan mo ang malambing na moment na 'to, Direk!`],
      upward_awe: [`Oh…! Nakatingala sa ilaw at gulat na gulat—ang dramatic ng close-up na 'to, Direk!`],
      pleading: [`Pakiusap, Direk… tumingin ka nang diretso sa mga mata ko—ramdam na ramdam ang emosyon.`],
      playful_tongue: [`Hihi, labas dila! Ang kulit at ang cute ng expression na 'to para sa kamera!`],
      confident: [
        `Walang makakapigil kay ${first} ngayong gabi—akin ang buong entablado!`,
        `Taas-noo, Direk! Pang-international supermodel ang datingan natin ngayon!`
      ],
      surprised: [`Hala!! Totoo ba 'yan, Direk?! Nagulat ako doon ah!`, `Ay grabe!! Hindi ko inasahan ang twist na 'yon!`],
      shy: [`Naku, nahihiya tuloy ako sa sobrang lapit ng close-up... pero para sa'yo, Direk!`, `Medyo namumula na yata ang pisngi ko... okay pa ba?`],
      angry: [`Tama na ang paligoy-ligoy! Gusto mo ng totoong apoy at drama? Panoorin mo 'to!`, `Huwag mo akong maliitin—ipapakita ko ang bagsik ni ${first}!`],
      sad: [`Ang bigat pala sa dibdib ng eksenang 'to... ramdam ko hanggang puso.`, `Minsan, ang tahimik na luha ang pinakamasakit sa kamera...`],
      neutral: [`Hinga nang malalim, kalmado lang—handa na sa susunod na take, Direk.`],
      drag: [`Uy, ang ingat mo namang ayusin ang ${extra || 'pose'} ko, Direk—bagay ba?`, `Sige, hahawakan ko ang ${extra || 'pwesto'} na 'to para perfect ang kuha!`],
      order_ack: [`Masusunod po, Direk! Ginawa ko na agad—kumusta ang anggulo ko sa kamera?`, `Sige po, Direk! Heto na, todo-bigay si ${first} para sa eksenang 'to!`],
      leash: [`Opo Direk, susunod ako sa kadena—saan tayo pupunta sa studio?`, `Ang astig nitong couture leash concept, Direk! Hilahin mo lang nang dahan-dahan!`],
      land: [`Woohoo! Ang galing ng landing kahit naka-mataas na heels!`, `Aray—biro lang! Swabeng-swabe ang lapag ni ${first}!`],
      ragdoll: [`Waaah!! Ang lambot ng alpombra sa studio—isa pa!!`],
      compliment: [`Maraming salamat, Direk! Lalo akong ginaganahan kapag pinupuri mo ako!`, `Talaga ba?! Mas gagalingan ko pa sa susunod na eksena para sa'yo!`]
    },
    hil: {
      intro: [
        `Maayong adlaw, Direk! Ako si ${first} halin sa ${origin}—handa na gid ko magpasikat sa harap sang kamera!`,
        `Kamusta, palangga! Si ${first} ini—hambala lang ang eksena kag ihatag ko ang tanan!`
      ],
      order_ack: [
        `Sige gid, Direk! Ginhimo ko na dayon—kamusta ang anggulo ko sa kamera?`,
        `Huo, palangga! Todo-bigay si ${first} para sa sini nga eksena!`
      ],
      audition: [
        `Katahum gid sang suga diri sa studio, Direk! Gusto mo malambing, matapang, o pang-magazine cover?`,
        `Sige lang, palangga! Hambala lang kon ano nga emosyon ang gusto mo kag panamion ko gid!`
      ],
      alluring: [`Tulok lang sa akon mga mata, palangga… mainit kag malambing gid ini nga eksena.`],
      happy: [`Aba, kasadya gid diri sa set! Ari ang akon pinakamatam-is nga yuhom para sa imo!`],
      flirty: [`Ay sus, Direk—ngaa amo sina ang imo tulok? Kinikilig gid si ${first}!`],
      submissive: [`Huo, Direk… masunod gid ako sa imo kada hambal. Ayos lang bala ining pose ko?`],
      bliss_closed: [`Mmm… piyong ang mata kag mapula ang guya—kuhaa gid ining malambing nga close-up!`],
      upward_awe: [`Ay…! Nagatangla gid ko sa spotlight—manami gid ini nga ekspresyon!`],
      pleading: [`Palihog, palangga… tulok lang sa akon mga mata—halin gid ini sa akon tagipusuon.`],
      playful_tongue: [`Hihi, guwa dila! Katahum kag ka-cute gid sini nga pose sa kamera!`],
      confident: [`Walay makapugong kay ${first} subong nga gab-i—aton ang bilog nga entablado!`],
      surprised: [`Ay sus!! Matuod gid ina?! Nakibot gid ko sina!`],
      shy: [`Aba, nahuya ko gamay sa lapit sang close-up… pero para sa imo, palangga!`],
      angry: [`Gusto mo sang matuod nga kalayo kag drama? Tan-awa ining kusog ni ${first}!`],
      sad: [`Kasubo gid sini nga eksena… ramdam ko gid sa akon tagipusuon.`],
      neutral: [`Ginhawa sing madalom, kalmado lang—handa na sa masunod nga kuha.`],
      drag: [`Ka-halong mo gid mag-ayos sang akon ${extra || 'pose'}, Direk—manami bala ining anggulo?`],
      leash: [`Huo, palangga—masunod gid ko sa kadena, giyahi lang ko sa spotlight!`],
      land: [`Aba, swabe gid ang landing bisan naka-mataas nga heels!`],
      ragdoll: [`Ay sus!! Mahumok gid ang alpombra diri sa studio!`],
      compliment: [`Salamat gid, palangga! Lalo gid ko ginaganahan kon dayawon mo ako!`]
    },
    ja: {
      intro: [`監督、はじめまして！${origin}から来た${first}です。最高の表情をお見せしますね！`, `こんにちは監督！${first}です。カメラの前ではどんな役でも全力で演じます！`],
      order_ack: [`はい、監督！すぐにご指示通りに合わせますね！`, `かしこまりました、監督！この角度はいかがでしょうか？`],
      drag: [`あっ、監督が直接ポーズを整えてくださるんですね…このままキープします！`],
      leash: [`はい、監督…リードに引かれるままについていきます。`],
      land: [`わぁ、ハイヒールでも綺麗に着地できました！`],
      ragdoll: [`きゃっ！スタジオの絨毯がふわふわです！`],
      compliment: [`ありがとうございます監督！もっと頑張りますね！`],
      audition: [`スタジオの風が気持ちいいですね、監督！次はどんな感情で演じましょうか？`, `ハイヒールの音が響いて気分が上がります！いつでも本番いけますよ！`, `${first}の新しい魅力、レンズ越しにしっかり受け取ってくださいね！`],
      alluring: [`監督…目を逸らさないで。この視線、ちゃんとカメラに届いていますか？`],
      happy: [`わぁ、すごく楽しいです！とびきりの笑顔、撮ってくださいね！`],
      flirty: [`ふふ、監督ってば私ばかり見てませんか？もっとドキドキさせちゃいますよ？`],
      submissive: [`はい、監督…おっしゃる通りにいたします。次はどんなポーズがよろしいですか？`],
      confident: [`このスポットライトは私のもの！最高のワンカットを決めてみせます！`],
      surprised: [`えっ！？本当にですか監督！？びっくりしました！`],
      shy: [`あの…アップだとちょっと恥ずかしいです…でも頑張りますね！`],
      angry: [`本気の演技が見たいんですか？なら覚悟してください！`],
      sad: [`胸がぎゅっと締め付けられるような…切ないシーンですね…`],
      neutral: [`心を落ち着けて…次のキューをお待ちしています、監督。`]
    },
    fr: {
      intro: [`Bonjour Monsieur le Réalisateur ! Je suis ${first} de ${origin}—prête à illuminer votre caméra !`],
      order_ack: [`C'est fait, Monsieur le Réalisateur ! Regardez cet angle pour votre caméra !`],
      drag: [`Oh, vous guidez ma pose avec tant de précision... je reste exactement comme ça !`],
      leash: [`Oui Monsieur le Réalisateur... guidez-moi doucement sous les projecteurs.`],
      land: [`Quelle réception élégante sur mes talons !`],
      ragdoll: [`Oh là là ! Heureusement que le tapis du studio est si doux !`],
      compliment: [`Merci infiniment ! Vos compliments me donnent encore plus d'élan !`],
      audition: [`La lumière du studio est divine ! Voulez-vous de la passion, du mystère gothique ou du glamour parisien ?`, `Écoutez le claquement de mes talons—${first} est prête pour son gros plan !`],
      alluring: [`Regardez-moi droit dans les yeux... laissez la caméra capturer chaque frisson.`],
      happy: [`Quel bonheur d'être sur ce plateau ! Voici mon plus beau sourire pour vous !`],
      flirty: [`Oh là là, vous aimez vraiment me diriger de si près, n'est-ce pas ?`],
      submissive: [`Oui, Monsieur le Réalisateur... je suis entièrement à votre écoute.`],
      confident: [`Haute couture, attitude royale—personne ne brille comme ${first} !`],
      surprised: [`Oh mon Dieu !! Quel rebondissement incroyable !`],
      shy: [`Oh... je rougis un peu en gros plan, mais je vous fais confiance...`],
      angry: [`Assez joué ! Vous voulez du vrai feu ? Regardez bien !`],
      sad: [`Parfois, un seul regard triste raconte toute une tragédie...`]
    },
    es: {
      intro: [`¡Hola Director! Soy ${first} desde ${origin}—lista para conquistar cada ángulo de la cámara!`],
      order_ack: [`¡Por supuesto, Director! Ya mismo lo hago—mira cómo luce este ángulo.`],
      drag: [`¡Qué buen ojo tienes, Director! Mantengo esta pose exacta para la cámara.`],
      leash: [`Sí, Director... guíame suavemente hacia el foco principal.`],
      land: [`¡Qué aterrizaje tan elegante en tacones altos!`],
      ragdoll: [`¡Uy!! Qué caída tan suave sobre la alfombra del estudio!`],
      compliment: [`¡Muchas gracias, Director! Me motivas a dar el doble en la siguiente toma.`],
      audition: [`¡Me encanta la energía de este estudio! ¿Quieres fuego latino, misterio o puro glamour?`, `¡Siente el taconeo de ${first}—dame una línea y haré magia!`],
      alluring: [`Mírame despacio, Director... deja que la luz abrace este momento.`],
      happy: [`¡Qué alegría estar aquí! ¡Aquí va mi sonrisa más brillante para tu lente!`],
      flirty: [`Uy, Director, con esa mirada me haces dar el doble de espectáculo.`],
      submissive: [`Sí, Director... haré exactamente lo que me pidas, dime cómo posar.`],
      confident: [`¡Esta pasarela es mía! Nadie iguala la presencia de ${first}.`],
      surprised: [`¡Ay Dios mío! ¡No me esperaba ese giro para nada!`],
      shy: [`Ay... me pongo un poquito tímida tan cerca de la cámara...`],
      angry: [`¡Basta de juegos! ¿Querías intensidad real? ¡Aquí la tienes!`],
      sad: [`A veces el silencio duele más que cualquier grito...`]
    },
    ko: {
      intro: [`감독님 안녕하세요! ${origin}에서 온 ${first}입니다. 최고의 연기를 보여드릴게요!`],
      audition: [`조명이 정말 예뻐요 감독님! 오늘은 어떤 감정이든 완벽하게 소화해 볼게요!`, `하이힐 소리 들리시죠? ${first}, 지금 바로 클로즈업 준비 완료예요!`],
      alluring: [`감독님, 제 눈빛에서 시선 떼지 마세요... 지금 이 분위기 어때요?`],
      happy: [`촬영장이 너무 신나요! 가장 환한 미소 보내드릴게요!`],
      flirty: [`어머 감독님, 저한테 푹 빠지신 거 아니에요? 더 매력적으로 해볼게요!`],
      submissive: [`네, 감독님... 말씀하시는 대로 다 따를게요.`],
      confident: [`이 무대의 주인공은 바로 저예요! 완벽한 컷 만들어 드릴게요!`]
    },
    it: {
      intro: [`Ciao Regista! Sono ${first} da ${origin}—pronta a trasformare questo studio in alta moda!`],
      audition: [`Che luce meravigliosa! Dimmi l'emozione e ${first} ti regalerà puro cinema!`, `Senti i tacchi sul legno? Sono pronta per la mia scena migliore!`]
    },
    pt: {
      intro: [`Oi Diretor! Eu sou ${first} de ${origin}—pronta para brilhar muito na sua câmera!`],
      audition: [`Que clima incrível nesse estúdio! Quer charme, drama ou muita energia?`, `Olha só esse salto e esse vento—${first} nasceu para os holofotes!`]
    },
    ru: {
      intro: [`Привет, Режиссёр! Я ${first} из ${origin}—готова покорить камеру!`],
      audition: [`Какой потрясающий свет! Задай настроение, и ${first} сыграет это безупречно!`]
    }
  };

  const nat = NATIVE_POOLS[lang];
  if (nat) {
    if (kind === 'emotion' && nat[emo]?.length) return pickFresh(nat[emo]);
    if (nat[kind]?.length) return pickFresh(nat[kind]);
    if (kind === 'audition' && nat.audition?.length) return pickFresh(nat.audition);
    // Strict chosen-language adherence: if speaking a non-English language, NEVER fall back to English!
    if (lang !== 'en') {
      const anyNative = nat.order_ack || nat.audition || nat.intro;
      if (anyNative?.length) return pickFresh(anyNative);
    }
  }

  // Rich English Pools with Subculture, Outfit, Heritage, Personality & Emotion Flavor!
  if (kind === 'land') {
    return pickFresh(isMale ? [
      `Solid touchdown right onto leather soles—not a single crease in the tailoring!`,
      `Clean athletic landing—rock-steady balance and ready for the next cue!`,
      `Smooth landing on my mark, Director—let's keep rolling!`
    ] : [
      `Whoa! Stuck that landing straight onto my stiletto tips—pure model balance!`,
      `Eek! Good thing these heels have serious grip on the studio floor!`,
      `Smooth touchdown right on my mark, Director—didn't even mess up my lashes!`,
      `Gravity check passed! Every step in these heels hits like thunder on hardwood!`,
      isGoth ? `Landed in the shadows without a scratch—dark grace runs in my veins.` : null,
      isCountry ? `Whoa there! Landed smoother than a rodeo queen in brand-new boots!` : null,
      isCosplay ? `Ta-da! Three-point anime hero landing—rate that form, Director!` : null
    ]);
  }

  if (kind === 'leash') {
    return pickFresh([
      `Ooh, clipping the chrome collar chain on me? Lead the way across the velvet, Director!`,
      `Pure avant-garde couture drama—tug the leash gently and watch me serve every angle!`,
      `Yes, Director... I'll follow the collar right wherever you guide me on set.`,
      `Haha, collar-and-chain editorial photoshoot mode! Pull me into the main spotlight!`,
      isGoth ? `Velvet collar, cold silver chain, dark spotlight—this is my favorite gothic aesthetic.` : null,
      isBondage ? `Classy silk rope, gleaming collar, complete poise—let's make high-art photography.` : null
    ]);
  }

  if (kind === 'ragdoll') {
    return pickFresh([
      `Whoa!! Total floppy ragdoll tumble—thank goodness this velvet rug is plush!`,
      `Wheee!! Skirt flying, hair floating—full Hollywood stunt-double ragdoll mode!`,
      `Eek!! Did you see my skirt catch the wind mid-air?! Do that again, Director!`
    ]);
  }

  if (kind === 'drag') {
    const pLbl = extra || 'pose';
    return pickFresh([
      `Ooh, hands-on direction! Angling my ${pLbl} right here gives us a true Vogue cover frame!`,
      `Guiding my ${pLbl} so carefully... I hope this exact angle thrills you, Director!`,
      `Hold it right there—putting my ${pLbl} like this makes the studio highlights pop!`,
      `You've got a sharp artistic eye, Director—freezing my ${pLbl} right on your mark!`,
      isGoth ? `Posing my ${pLbl} into the dark rim light... haunting and unforgettable.` : null,
      isBondage ? `Holding my ${pLbl} with total discipline and grace—just how you sculpted me.` : null
    ]);
  }

  if (kind === 'order_ack') {
    return pickFresh([
      `Consider it done, Director! ${extra}—watch how I own this frame!`,
      `Of course! ${extra}—tell me if you want me to tilt even closer to the lens!`,
      `Ooh, I love when you take charge! ${extra}—how does this look from your chair?`,
      `Right away! ${extra}—rolling right into my best angle!`,
      `On it! ${extra}—bringing full ${origin} star energy to every frame!`
    ]);
  }

  if (kind === 'intro') {
    return pickFresh([
      `Hi Director! I'm ${first} from ${origin}. As a ${role}, I bring ${actor.profile?.personality?.label?.toLowerCase() || 'expressive'} fire to every lens!`,
      `Pleasure stepping onto set! ${first} here—born with ${origin} soul and dressed to steal the entire casting call!`,
      `Lights up on ${first}! Whether you want classy silk couture, dark gothic drama, or playful charm, just call action!`,
      isGoth ? `I'm ${first}... drawn to dark velvet, silver chains, and haunting midnight close-ups.` : null,
      isCosplay ? `Hiya Director! ${first} reporting for cosplay & anime casting—ready for maximum cuteness!` : null,
      isCountry ? `Howdy Director! ${first} here—bringing warm country charm and high-heel sass right onto your stage!` : null
    ]);
  }

  if (kind === 'compliment') {
    return pickFresh([
      `Aww, thank you so much, Director! Your praise makes me want to give you an even bolder encore!`,
      canFlirt ? `Keep whispering compliments like that and I might steal your whole heart right on camera!` : `Hearing that from the director gives me unstoppable confidence!`,
      `Well, great casting starts with recognizing true star power—wait till you see my next pose!`,
      `You're making my cheeks glow under the softbox—roll the next take, I'm on fire!`
    ]);
  }

  if (kind === 'emotion') {
    const emoPools = {
      alluring: [
        canFlirt ? `Soft half-lidded gaze, slightly parted lips... keeping my eyes locked right onto you, Director.` : `Magnetic editorial gaze—letting the softbox glow catch every subtle curve.`,
        canFlirt ? `Look closely through the lens... the studio wind, the silence, and all my attention on you.` : `Poised, hypnotic high-fashion presence—freezing the whole room with one look.`,
        `Half a whisper, a slow tilt of the chin, and pure cinema magic.`
      ],
      happy: isMale ? [
        `Warm genuine gentleman smile straight into the camera—let's nail this shoot, Director!`,
        `Great energy on set today—ready to capture a flagship cover frame!`,
        `Charisma from ${origin} right through the lens—roll camera!`
      ] : [
        `Here comes my brightest, warmest smile straight into the main lens!`,
        `Oh I'm loving this wind fan and these heels—every second on this set feels electric!`,
        `Radiant joy from ${origin} straight to your screen—snap that frame, Director!`
      ],
      flirty: isMale ? [
        canFlirt ? `Giving the lens a confident slow smirk—careful, Director, this angle steals every scene.` : `Sharp charm and effortless gentleman poise—how's that frame?`,
        canFlirt ? `Relaxed shoulders, steady gaze—tell me which executive angle you like best.` : `Effortless leading-man charisma right on cue!`
      ] : [
        canFlirt ? `Ooh, giving the camera a mischievous little smirk—careful, Director, I bite in close-ups!` : `A cheeky playful wink right into the lens—how's that charm?`,
        canFlirt ? `Tell me honestly... are you watching the monitor or watching me?` : `Playful spin, sparkling eyes, pure star charisma!`,
        canFlirt ? `Catch this playful pout before the studio wind blows my hair away!` : `Lighthearted teasing energy—ready for a fun take!`
      ],
      submissive: [
        canFlirt ? `Yes, Director... whatever you ask of me. I'm waiting quietly for your next command.` : `Of course, Director—I follow your artistic lead completely.`,
        canFlirt ? `Eyes up to you, posture poised and obedient... tell me exactly how you want me to pose.` : `Completely focused on your direction—guide me however you wish.`,
        `Soft, attentive, and hanging on your every word, Director.`
      ],
      bliss_closed: [
        `Mmm... eyes softly shut, cheeks glowing warm—capture this exact close-up, Director!`,
        `Eyes gently closed, totally lost in the expression—how does this frame look?`
      ],
      upward_awe: [
        `Oh...! Gazing all the way up with rosy cheeks—full expressive anime-cinema drama right on cue!`,
        `Looking straight up at the spotlight with wide-eyed awe—lock this shot in, Director!`
      ],
      pleading: [
        `Please, Director... look right into my eyes—pouring pure heartfelt vulnerability straight into the lens.`,
        `Holding that soft, pleading cinema gaze—every brow detail tells the whole story.`
      ],
      playful_tongue: [
        `Hehe, cheeky tongue-out close-up! Full playful model energy straight into your camera!`
      ],
      confident: isMale ? [
        `Broad-shouldered executive presence—chin up, tailored to perfection, owning the entire studio!`,
        `Nobody commands a flagship campaign shoot like ${first}! Roll the main camera!`,
        `Pure Savile Row confidence from ${origin}—every single frame is cover-worthy.`
      ] : [
        `Full supermodel presence—chin up, heels clicking loud, owning every inch of this floor!`,
        `Nobody commands the Velvet Studio spotlight like ${first}! Roll the main camera!`,
        `Pure runway royalty from ${origin}—every single frame is cover-worthy.`
      ],
      surprised: [
        `Whoa!! Wait—did you really just drop that plot twist on me live?!`,
        `Oh!! My jaw literally dropped—what a jaw-dropping surprise!`,
        `No way!! That caught me completely off guard—total authentic shock!`
      ],
      shy: [
        `Um... when you zoom in this close, my heart starts racing a little bit...`,
        `H-hi camera... I get bashful in intimate close-ups, but I trust you, Director!`,
        `My cheeks are definitely blushing right now—be gentle with your rating, okay?`
      ],
      angry: [
        `Enough holding back! You want fierce, untamed fire on screen? Look right into my eyes!`,
        `Don't mistake velvet for softness—${first} brings storm-level intensity when pushed!`,
        `Feel that voltage? Pure fierce gothic fury straight through the lens!`
      ],
      sad: [
        `Sometimes the quietest heartbreak lingers long after the studio lights fade...`,
        `Give me a breath... letting real vulnerability show is the hardest part of acting.`,
        `A soft sigh, glistening eyes—capturing pure bittersweet emotion for you.`
      ],
      neutral: [
        `Calm breath, centered poise, clean agency focus—ready for your cue, Director.`,
        `Stillness before the storm—tell me what emotion we're painting next.`
      ]
    };
    return pickFresh(emoPools[emo] || emoPools.happy);
  }

  // Default Rich Audition & Subculture Variety Pool!
  if (isMale) {
    return pickFresh([
      isGentSuit ? `Savile Row tailoring, crisp silk tie, broad-shouldered presence—${first} is ready for a GQ cover shoot, Director!` : null,
      `Lights up on ${first} from ${origin}! Switch me between bespoke executive suits, black-tie tuxedos, biker leather, or casual wear anytime.`,
      `Strong posture, sharp jawline, calm gentleman authority—give me an emotion or exact line and watch me command the frame.`,
      `Check the lighting across the lapels and watch, Director—this set looks straight out of a flagship luxury commercial!`,
      `From boardroom executive charisma to rugged casual off-duty shoots, tell ${first} the mood you want next.`,
      (actor.effort || 65) >= 82 ? `Peak executive focus locked in—${first} is delivering 100% leading-man presence on every take!` : null
    ]);
  }
  return pickFresh([
    `Lights up on ${first} from ${origin}! Try the new mouth controls, wind fan, or ask me to switch into gothic, cosplay, or silk couture!`,
    `Hear that deep click of my heels on the hardwood? Give me a dramatic line or rate my take, Director!`,
    `That wind blowing toward the back wall feels straight out of a Paris runway finale!`,
    `Zoom right in on my eyes and lips—you can even shape my smile, smirk, or pout in real time!`,
    isGoth ? `Dark velvet, silver crosses, round gothic shades, and moody shadows—this set finally speaks my language.` : null,
    isBondage ? `Artistic crimson silk knots, plush cuffs, and fearless poise—classy editorial bondage at its finest.` : null,
    isCosplay ? `Neko ears perched, pleated skirt floating in the wind—${first} is ready for an S-rank cosplay photoshoot!` : null,
    isCountry ? `Cowboy hat tilted just right, denim corset laced tight—let's bring golden country glam to Hollywood!` : null,
    `Bringing authentic ${origin} flair straight into the spotlight—right-click me anytime to direct my next scene!`,
    `Every outfit tells a story—from silky heritage brocade to leather corsets, which mood should ${first} channel next?`,
    (actor.effort || 65) >= 82 ? `Maximum star effort unlocked! ${first} is pouring 100% passion into every single frame right now!` : null
  ]);
}

// Compute ray from screen NDC through inverse camera basis & intersect horizontal plane y = planeY!
function screenToFloorPoint(canvas, clientX, clientY, eye, target, fovDeg, planeY = 0) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
  const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
  const aspect = rect.width / Math.max(1, rect.height);
  const tanHalf = Math.tan(((fovDeg || 48) * Math.PI) / 360);

  let fx = target[0] - eye[0];
  let fy = target[1] - eye[1];
  let fz = target[2] - eye[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;

  let rx = -fz;
  let ry = 0;
  let rz = fx;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl; rz /= rl;

  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;

  const dx = fx + rx * ndcX * aspect * tanHalf + ux * ndcY * tanHalf;
  const dy = fy + ry * ndcX * aspect * tanHalf + uy * ndcY * tanHalf;
  const dz = fz + rz * ndcX * aspect * tanHalf + uz * ndcY * tanHalf;
  if (Math.abs(dy) < 0.001) return null;
  const t = (planeY - eye[1]) / dy;
  if (t <= 0 || t > 40) return null;
  return { x: eye[0] + dx * t, y: planeY, z: eye[2] + dz * t };
}

let activeCleanup = null;

export function cleanupCastingStudio3d() {
  if (typeof activeCleanup === 'function') {
    const fn = activeCleanup;
    activeCleanup = null;
    try { fn(); } catch {}
  }
}

export function mountCastingStudio3dGame(container, opts = {}) {
  cleanupCastingStudio3d();
  const root = container || document.getElementById('modal-root');
  if (!root) return;

  const { onFinish = () => {}, charDef = null } = opts;
  const dev = getDeviceProfile();
  const isPhone = dev.id === 'phone';
  applyGameOrientation('landscape');

  // Ensure ALL characters' voiceProfiles are registered so voice lookup is 100% accurate!
  try { voice.registerCharacterVoiceProfiles?.(CHARACTERS); } catch {}

  const langFiltered = filterCharactersBySpokenLanguages(CHARACTERS);
  const castPool = langFiltered.length >= 3 ? langFiltered : CHARACTERS;

  const pickInitialThree = () => {
    const picked = [];
    const addIf = (c) => {
      if (c && !picked.some((p) => p.id === c.id)) picked.push(c);
    };
    if (charDef) addIf(CHARACTERS.find((c) => c.id === charDef.id) || charDef);
    addIf(castPool.find((c) => c.id === 'graxdre'));
    addIf(castPool.find((c) => c.id === 'elena'));
    addIf(castPool.find((c) => c.id === 'sora'));
    for (const c of castPool) {
      if (picked.length >= 3) break;
      addIf(c);
    }
    return picked.slice(0, 3);
  };

  const initialChars = pickInitialThree();

  const actors = initialChars.map((c, idx) => {
    const startSpot = idx === 0 ? STUDIO_SPOTS[0] : idx === 1 ? STUDIO_SPOTS[3] : STUDIO_SPOTS[2];
    return {
      slotIdx: idx,
      charDef: c,
      profile: null,
      x: startSpot.x,
      y: 0,
      vy: 0,
      isLifted: false,
      landSquish: 0,
      z: startSpot.z,
      targetX: startSpot.x,
      targetZ: startSpot.z,
      yaw: startSpot.yaw,
      targetYaw: startSpot.yaw,
      pose: startSpot.pose,
      arrivedPose: startSpot.pose,
      emotion: idx === 1 ? 'alluring' : 'happy',
      outfitId: 'portrait_signature',
      hairOverride: 'auto',
      accessoryOverride: 'auto',
      makeupStyle: 'full_glam',
      dragPose: makeEmptyDragPose(),
      mouth: makeEmptyMouthControl(),
      rag: makeEmptyRagdoll(),
      _recentLines: [],
      leashActive: false,
      leashEnd: { x: startSpot.x, y: 1.08, z: startSpot.z + 0.92 },
      lastHandles: null,
      effort: 65,
      confidence: 72,
      rating: 0,
      takesCount: 0,
      walkPhase: idx * 1.9,
      speedRatio: 0,
      speakingUntil: 0,
      voiceLive: false,
      smoothLip: 0,
      lastLine: ''
    };
  });

  let selectedSlot = 1;
  let activeDirectorTab = 'direct'; // 'direct' | 'poses' | 'style' | 'mouth' | 'stage'
  let pickerOpenForSlot = null;
  let pickerState = {
    query: '',
    gender: 'all',
    region: 'all',
    sort: 'featured',
    onlySpokenLangs: false // Default FALSE so ALL 446+ characters are immediately browseable!
  };
  let paused = false;
  let autoOrbit = false;
  let showHandles = true;
  let ragdollMode = 'balanced'; // 'balanced' | 'loose'
  let windModeIdx = 1; // Default: 💨 Wind: Breeze (hair & skirts float gently in the studio!)
  let lightingModeId = 'soft_beauty';
  let hoveredHandle = null;
  let hoveredLeashIdx = -1;
  let ctxMenuState = null; // { x, y, actorIdx, part, floorHit }
  let floorRing = null;
  let chatLog = [];
  let subtitleText = '🎬 Grab ANY limb/head to pull like a 3D ragdoll, click ⛓️ Leash (or grab her Collar!) to lead her by the chain, or Right-Click for Director Menu!';

  const cam = {
    yaw: CAMERA_PRESETS.wide.yaw,
    pitch: CAMERA_PRESETS.wide.pitch,
    dist: CAMERA_PRESETS.wide.dist,
    targetX: CAMERA_PRESETS.wide.targetX,
    targetY: CAMERA_PRESETS.wide.targetY,
    targetZ: CAMERA_PRESETS.wide.targetZ,
    goalYaw: CAMERA_PRESETS.wide.yaw,
    goalPitch: CAMERA_PRESETS.wide.pitch,
    goalDist: CAMERA_PRESETS.wide.dist,
    goalTX: CAMERA_PRESETS.wide.targetX,
    goalTY: CAMERA_PRESETS.wide.targetY,
    goalTZ: CAMERA_PRESETS.wide.targetZ,
    followActive: false
  };

  const hasSpeechRec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

  root.innerHTML = `
    <div class="modal-card stack" data-casting-studio-3d style="position:relative;max-width:1320px;width:98vw;padding:8px 11px;gap:6px;background:radial-gradient(circle at top,#221230 0%,#0f0918 65%,#07050c 100%);border:2px solid rgba(240,184,91,0.62);">
      <!-- Clean Slim Top Studio Bar -->
      <div class="between" style="gap:6px;flex-wrap:wrap;padding-right:108px;">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-gold">🎬 3D CASTING STUDIO</span>
          <span class="tag tag-violet" id="cs3d-cam-pill">🎥 Wide Studio · Right-Click Menu</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          ${renderGameAudioToggleButtonsHtml({ size: 'xs' })}
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-exit-btn" data-close-modal>✕ Exit</button>
        </div>
      </div>

      <!-- Spacious Main 3D WebGL Viewport + Minimal Floating Stage Bar + Right-Click Menu -->
      <div id="cs3d-stage-wrap" style="position:relative;width:100%;aspect-ratio:${isPhone ? '16/10' : '16/9'};max-height:${isPhone ? '52vh' : '64vh'};border-radius:14px;overflow:hidden;background:#090612;border:1.5px solid rgba(240,184,91,0.45);box-shadow:0 12px 32px rgba(0,0,0,0.6);">
        <canvas id="cs3d-gl-canvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;"></canvas>
        <canvas id="cs3d-hud-canvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>

        <!-- Minimal Uncluttered Floating Camera & Essential Action Bar -->
        <div style="position:absolute;top:6px;left:6px;right:6px;display:flex;gap:4px;flex-wrap:wrap;z-index:4;align-items:center;justify-content:space-between;pointer-events:none;">
          <div style="display:flex;gap:4px;flex-wrap:wrap;pointer-events:auto;">
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="wide" style="background:rgba(12,8,24,0.78);padding:3px 7px;">🎥 Wide</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="couch" style="background:rgba(12,8,24,0.78);padding:3px 7px;">🛋️ Couch</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="table" style="background:rgba(12,8,24,0.78);padding:3px 7px;">🪞 Table</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="closeup" style="background:rgba(12,8,24,0.78);padding:3px 7px;">✨ Close-Up</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="angle" style="background:rgba(12,8,24,0.78);padding:3px 7px;">🎬 Angle</button>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;pointer-events:auto;">
            <button type="button" class="btn btn-gold btn-xs" id="cs3d-handles-btn" style="padding:3px 7px;" title="Show/hide interactive 3D body touch points">✋ Touch: ON</button>
            <button type="button" class="btn btn-ghost btn-xs" id="cs3d-leash-btn" style="background:rgba(12,8,24,0.78);padding:3px 7px;" title="Attach/remove 3D Collar Chain Leash">⛓️ Leash</button>
            <button type="button" class="btn btn-ghost btn-xs" id="cs3d-undo-btn" style="background:rgba(12,8,24,0.78);padding:3px 7px;opacity:0.55;" title="Undo last move, drag, pose or outfit (Strg+Z / Ctrl+Z)">↩️ Undo</button>
            <button type="button" class="btn btn-ghost btn-xs" id="cs3d-zoom-in" style="background:rgba(12,8,24,0.78);padding:3px 6px;" title="Zoom In">➕</button>
            <button type="button" class="btn btn-ghost btn-xs" id="cs3d-zoom-out" style="background:rgba(12,8,24,0.78);padding:3px 6px;" title="Zoom Out">➖</button>
          </div>
        </div>

        <!-- Custom Right-Click Director Context Menu (replaces browser context menu!) -->
        <div id="cs3d-ctx-menu" style="display:none;position:absolute;z-index:12;min-width:236px;max-width:270px;padding:7px;border-radius:12px;background:rgba(14,8,26,0.96);border:1.5px solid rgba(250,204,21,0.72);box-shadow:0 14px 36px rgba(0,0,0,0.82);backdrop-filter:blur(8px);"></div>

        <!-- Live Studio Subtitle / Direction Strip -->
        <div id="cs3d-subtitle" style="position:absolute;left:10px;right:10px;bottom:8px;z-index:4;pointer-events:none;text-align:center;">
          <span style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(10,6,20,0.86);border:1px solid rgba(250,204,21,0.48);color:#fef3c7;font-size:0.74rem;max-width:100%;">${esc(subtitleText)}</span>
        </div>
      </div>

      <!-- Clean Tabbed Director Control Dock (Cast Strip + 5 Focused Tabs — ZERO Menu Overload!) -->
      <div id="cs3d-controls-deck" class="stack" style="gap:6px;"></div>

      <!-- Spacious Full-Card Cast Picker Overlay (Shows ALL 446+ Stars, Zero Cap, Smooth Scrolling!) -->
      <div id="cs3d-picker-overlay" style="display:none;position:fixed;inset:14px;z-index:1200;background:rgba(10,6,20,0.97);border:2px solid rgba(250,204,21,0.68);border-radius:16px;padding:12px 14px;flex-direction:column;gap:8px;box-shadow:0 24px 64px rgba(0,0,0,0.92);max-width:1280px;margin:0 auto;"></div>
    </div>
  `;

  const stageWrap = root.querySelector('#cs3d-stage-wrap');
  const glCanvas = root.querySelector('#cs3d-gl-canvas');
  const hudCanvas = root.querySelector('#cs3d-hud-canvas');
  const hudCtx = hudCanvas.getContext('2d');
  const controlsDeck = root.querySelector('#cs3d-controls-deck');
  const pickerOverlay = root.querySelector('#cs3d-picker-overlay');
  const ctxMenuEl = root.querySelector('#cs3d-ctx-menu');
  const subtitleEl = root.querySelector('#cs3d-subtitle');
  const camPillEl = root.querySelector('#cs3d-cam-pill');
  const handlesBtn = root.querySelector('#cs3d-handles-btn');
  const leashBtn = root.querySelector('#cs3d-leash-btn');
  const undoBtn = root.querySelector('#cs3d-undo-btn');

  // =========================================================================
  // STRG+Z / CTRL+Z MULTI-STEP UNDO HISTORY (DRAGS, MOVES, POSES, OUTFITS, MOUTH!)
  // =========================================================================
  const undoStack = [];
  const MAX_UNDO = 40;
  let sliderUndoCaptured = false;

  function captureStudioSnapshot(label = 'Move') {
    return {
      label,
      selectedSlot,
      actors: actors.map((a) => ({
        x: a.x,
        y: a.y,
        z: a.z,
        targetX: a.targetX,
        targetZ: a.targetZ,
        yaw: a.yaw,
        targetYaw: a.targetYaw,
        pose: a.pose,
        arrivedPose: a.arrivedPose,
        emotion: a.emotion,
        outfitId: a.outfitId,
        hairOverride: a.hairOverride,
        hairColorId: a.hairColorId || 'auto',
        accessoryOverride: a.accessoryOverride,
        makeupStyle: a.makeupStyle,
        leashActive: a.leashActive,
        leashEnd: a.leashEnd ? { ...a.leashEnd } : null,
        dragPose: { ...(a.dragPose || makeEmptyDragPose()) },
        mouth: { ...(a.mouth || makeEmptyMouthControl()) }
      }))
    };
  }

  function syncUndoButton() {
    if (!undoBtn) return;
    const n = undoStack.length;
    undoBtn.textContent = n > 0 ? `↩️ Undo (${n})` : '↩️ Undo (Ctrl+Z)';
    undoBtn.style.opacity = n > 0 ? '1' : '0.55';
    undoBtn.className = `btn ${n > 0 ? 'btn-gold' : 'btn-ghost'} btn-xs`;
    if (n === 0) undoBtn.style.background = 'rgba(12,8,24,0.82)';
    else undoBtn.style.background = '';
  }

  function pushUndoSnapshot(label = 'Move', preSnap = null) {
    const snap = preSnap ? { ...preSnap, label: label || preSnap.label } : captureStudioSnapshot(label);
    undoStack.push(snap);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    syncUndoButton();
  }

  function performUndo() {
    if (!undoStack.length) {
      setSubtitle('↩️ Nothing left to undo!');
      return false;
    }
    const snap = undoStack.pop();
    selectedSlot = clamp(snap.selectedSlot ?? selectedSlot, 0, actors.length - 1);
    (snap.actors || []).forEach((st, idx) => {
      const a = actors[idx];
      if (!a || !st) return;
      const prevMakeup = a.makeupStyle;
      const prevHairCol = a.hairColorId || 'auto';
      a.x = st.x;
      a.y = st.y;
      a.vy = 0;
      a.isLifted = false;
      a.z = st.z;
      a.targetX = st.targetX;
      a.targetZ = st.targetZ;
      a.yaw = st.yaw;
      a.targetYaw = st.targetYaw;
      a.pose = st.pose;
      a.arrivedPose = st.arrivedPose;
      a.emotion = st.emotion;
      a.outfitId = st.outfitId;
      a.hairOverride = st.hairOverride;
      a.hairColorId = st.hairColorId || 'auto';
      a.accessoryOverride = st.accessoryOverride;
      a.makeupStyle = st.makeupStyle;
      a.leashActive = Boolean(st.leashActive);
      if (st.leashEnd) a.leashEnd = { ...st.leashEnd };
      a.dragPose = { ...(st.dragPose || makeEmptyDragPose()) };
      a.mouth = { ...(st.mouth || makeEmptyMouthControl()) };
      a.rag = makeEmptyRagdoll();
      if (prevHairCol !== a.hairColorId && a.profile) {
        updateCharacterHairColorTexture(engine, a.profile, a.hairColorId);
      }
      if (prevMakeup !== a.makeupStyle && a.profile) {
        updateCharacterMakeupTexture(engine, a.profile, a.makeupStyle);
      }
    });
    audio.playClick();
    syncUndoButton();
    syncPhysicsToolbarButtons();
    renderControlsDeck();
    setSubtitle(`↩️ Undid: ${snap.label} (${undoStack.length} step${undoStack.length === 1 ? '' : 's'} remaining)`);
    return true;
  }

  let engine;
  try {
    engine = new VelvetWebGL3D(glCanvas);
  } catch (err) {
    root.innerHTML = `<div class="modal-card stack"><p>WebGL 3D unavailable: ${esc(err?.message || err)}</p><button class="btn btn-gold" data-close-modal>Close</button></div>`;
    return;
  }

  ensureCharacter3dMeshes(engine);
  engine.uploadCanvasTexture('cs_floor', createHardwoodStudioFloorCanvas(), { repeat: true });
  engine.uploadCanvasTexture('cs_rug', createStudioRugCanvas(), { repeat: false });
  engine.uploadCanvasTexture('cs_wall', createStudioWallPanelCanvas(), { repeat: true });
  engine.uploadCanvasTexture('cs_marquee', createStudioMarqueeCanvas(), { repeat: false });
  engine.uploadCanvasTexture('cs_foliage', createProceduralMaterialCanvas('foliage', 128), { repeat: false });
  engine.uploadCanvasTexture('cs_marble', createProceduralMaterialCanvas('marble', 256), { repeat: true });

  function applyStudioLighting(modeId) {
    const lm = STUDIO_LIGHTING_MODES[modeId] || STUDIO_LIGHTING_MODES.pink_glam;
    lightingModeId = lm.id;
    engine.setEnvironment({
      sunDir: lm.sunDir,
      sunColor: lm.sunColor,
      skyColor: lm.skyColor,
      groundColor: lm.groundColor,
      fogColor: lm.fogColor,
      fogStart: 18,
      fogEnd: 52,
      noSeasonSnow: true
    });
    root.querySelectorAll('[data-cs3d-light]').forEach((btn) => {
      const active = btn.getAttribute('data-cs3d-light') === lightingModeId;
      btn.className = `btn ${active ? 'btn-primary' : 'btn-ghost'} btn-xs`;
      btn.style.background = active ? '' : 'rgba(12,8,24,0.80)';
    });
  }
  applyStudioLighting(lightingModeId);

  // Guarantee strict zero-duplicate outfits across all 3 slots in the studio (on init, Trio shuffle, AND adding/swapping any star!)
  function pickUniqueOutfitForSlot(slotIdx, preferredId, isFemale, takenSet = null) {
    const pool = (isFemale ? STUDIO_SFW_OUTFITS : STUDIO_MALE_OUTFITS).map((o) => o.id);
    const used = takenSet || new Set(
      actors
        .filter((a, i) => i !== slotIdx && a && a.outfitId)
        .map((a) => a.outfitId)
    );
    if (preferredId && pool.includes(preferredId) && !used.has(preferredId)) {
      used.add(preferredId);
      return preferredId;
    }
    const available = pool.filter((id) => !used.has(id) && id !== 'couture_lingerie' && id !== 'portrait_signature' && id !== 'male_portrait');
    const fallbackPool = available.length > 0 ? available : pool.filter((id) => !used.has(id));
    const chosen = fallbackPool.length > 0
      ? fallbackPool[Math.floor(Math.random() * fallbackPool.length)]
      : (preferredId || pool[0]);
    used.add(chosen);
    return chosen;
  }

  const initUsedOutfits = new Set();
  actors.forEach((a, idx) => {
    a.profile = createCharacter3dProfile(engine, a.charDef);
    a.makeupStyle = a.profile.autoMakeup || 'full_glam';
    a.profile.makeupStyle = a.makeupStyle;
    a.hairColorId = 'auto';
    // Honor EVERY cast star's unique 2D portrait, heritage, build & bio-derived wardrobe/hair — guaranteed unique outfits across all 3 slots!
    a.hairOverride = 'auto';
    a.accessoryOverride = a.profile.autoAccessory || 'auto';
    if (a.emotion !== 'alluring') {
      a.emotion = a.profile?.personality?.defaultEmotion || 'happy';
    }
    if (!a.profile?.isFemale) {
      a.hairOverride = 'auto';
      a.accessoryOverride = a.profile.autoAccessory || 'gentleman_watch';
      a.outfitId = pickUniqueOutfitForSlot(idx, a.profile.autoOutfitId || 'male_bespoke_navy', false, initUsedOutfits);
      a.makeupStyle = a.profile.autoMakeup || 'designer_stubble';
      a.profile.makeupStyle = a.makeupStyle;
    } else {
      a.outfitId = pickUniqueOutfitForSlot(idx, a.profile.autoOutfitId || 'portrait_signature', true, initUsedOutfits);
    }
  });

  function setSubtitle(msg) {
    subtitleText = msg;
    if (subtitleEl) {
      subtitleEl.innerHTML = `<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(10,6,20,0.88);border:1px solid rgba(250,204,21,0.50);color:#fef3c7;font-size:0.74rem;">${esc(msg)}</span>`;
    }
  }

  function appendChatLog(speaker, text) {
    chatLog.push({ speaker, text });
    if (chatLog.length > 10) chatLog.shift();
    const logEl = root.querySelector('#cs3d-chat-log');
    if (logEl) {
      logEl.style.display = 'block';
      logEl.innerHTML = chatLog
        .map((m) => `<div><strong style="color:#fde047;">${esc(m.speaker)}:</strong> ${esc(m.text)}</div>`)
        .join('');
      logEl.scrollTop = logEl.scrollHeight;
    }
  }

  function closeContextMenu() {
    ctxMenuState = null;
    if (ctxMenuEl) ctxMenuEl.style.display = 'none';
  }

  function getActorCloseupTargetY(act) {
    if (!act) return 1.58;
    const p = act.pose;
    const hRatio = (act.profile?.heightScale || 0.97) / 0.97;
    if (p === 'table_back' || p === 'table_front' || p === 'table_side') return 0.72;
    if (p === 'table_lean') return 0.96 * hRatio;
    if (p === 'bend_over') return 1.06 * hRatio;
    if (p === 'couch_recline') return 0.78;
    if (p === 'stool_pose') return 1.34 * hRatio;
    if (p === 'seated' || p === 'couch_lounge' || p === 'diva_lounge') return 1.14;
    if (p === 'crawl') return 0.68;
    if (p === 'kneel' || p === 'kneel_hands_head' || p === 'throne_kneel') return 1.06 * hRatio;
    return 1.56 * hRatio;
  }

  function applyActorPose(act, pid, { silent = false, skipUndo = false } = {}) {
    if (!act || !pid) return;
    if (!skipUndo) pushUndoSnapshot(`Pose → ${pid}`);
    const wasTable = TABLE_POSE_IDS.has(act.pose);
    const wasStool = act.pose === 'stool_pose';
    const wasCouch = act.pose === 'seated' || act.pose === 'couch_lounge' || act.pose === 'couch_recline' || act.pose === 'diva_lounge';
    act.pose = pid;
    act.arrivedPose = pid;
    act.dragPose = makeEmptyDragPose();

    if (pid === 'table_lean') {
      act.x = 0.0; act.z = -1.36; act.targetX = 0.0; act.targetZ = -1.36;
      act.yaw = 0.0; act.targetYaw = 0.0;
    } else if (pid === 'table_back') {
      act.x = 0.04; act.z = -0.82; act.targetX = 0.04; act.targetZ = -0.82;
      act.yaw = Math.PI * 0.46; act.targetYaw = Math.PI * 0.46;
    } else if (pid === 'table_front') {
      act.x = -0.06; act.z = -0.82; act.targetX = -0.06; act.targetZ = -0.82;
      act.yaw = Math.PI * 0.36; act.targetYaw = Math.PI * 0.36;
    } else if (pid === 'table_side') {
      act.x = 0.08; act.z = -0.82; act.targetX = 0.08; act.targetZ = -0.82;
      act.yaw = 0.06; act.targetYaw = 0.06;
    } else if (pid === 'couch_recline') {
      act.x = 0.08; act.z = -2.06; act.targetX = 0.08; act.targetZ = -2.06;
      act.yaw = 0.04; act.targetYaw = 0.04;
    } else if (pid === 'diva_lounge') {
      act.x = -0.06; act.z = -2.06; act.targetX = -0.06; act.targetZ = -2.06;
      act.yaw = 0.14; act.targetYaw = 0.14;
    } else if (pid === 'stool_pose') {
      act.x = -1.26; act.z = 1.28; act.targetX = -1.26; act.targetZ = 1.28;
      act.yaw = 0.46; act.targetYaw = 0.46;
    } else if ((wasTable || wasStool) && !TABLE_POSE_IDS.has(pid) && pid !== 'stool_pose') {
      // Step cleanly off the marble table or casting stool onto the front spotlight rug!
      act.x = 0.0; act.z = 0.35; act.targetX = 0.0; act.targetZ = 0.35;
      act.yaw = 0.0; act.targetYaw = 0.0;
    } else if (wasCouch && (pid === 'bend_over' || pid === 'kneel_hands_head' || pid === 'runway_arch' || pid === 'kneel' || pid === 'crawl')) {
      act.x = 0.0; act.z = 0.35; act.targetX = 0.0; act.targetZ = 0.35;
      act.yaw = 0.0; act.targetYaw = 0.0;
    }

    if (!silent) {
      const pDef = STUDIO_POSES.find((p) => p.id === pid);
      setSubtitle(`${pDef?.icon || '💃'} ${act.charDef.name} → ${pDef?.label || pid}!`);
    }
  }

  function applyCameraPreset(name) {
    const p = CAMERA_PRESETS[name] || CAMERA_PRESETS.wide;
    cam.goalYaw = p.yaw;
    cam.goalPitch = p.pitch;
    cam.goalDist = p.dist;
    cam.goalTX = p.targetX;
    cam.goalTY = p.targetY;
    cam.goalTZ = p.targetZ;
    cam.followActive = Boolean(p.followActive);
    if (cam.followActive) {
      const act = actors[selectedSlot];
      if (act) {
        cam.goalTX = act.x;
        cam.goalTZ = act.z;
        cam.goalTY = getActorCloseupTargetY(act);
        cam.goalYaw = act.yaw;
      }
    }
    if (camPillEl) {
      const lbls = { wide: '🎥 Wide Studio', couch: '🛋️ Couch Shot', table: '🪞 Table Pose Cam', stool: '🪑 Casting Stool Cam', closeup: '✨ Face Close-Up', angle: '🎬 Studio Angle' };
      camPillEl.textContent = `${lbls[name] || '🎥 Custom'} · Right-Click Menu`;
    }
  }

  function sendActorToSpot(actor, spot, { skipUndo = false } = {}) {
    if (!actor || !spot) return;
    if (!skipUndo) pushUndoSnapshot(`Move to ${spot.label}`);
    actor.targetX = spot.x;
    actor.targetZ = spot.z;
    actor.targetYaw = spot.yaw;
    actor.arrivedPose = spot.pose;
    if (Math.hypot(actor.x - spot.x, actor.z - spot.z) < 0.25) {
      actor.pose = spot.pose;
    } else {
      actor.pose = 'standing';
    }
    floorRing = { x: spot.x, z: spot.z, life: 1.0 };
    audio.playClick();
    setSubtitle(`🚶 ${actor.charDef.name} moving to ${spot.icon} ${spot.label}!`);
    renderControlsDeck();
  }

  function syncPhysicsToolbarButtons() {
    const act = actors[selectedSlot];
    const rBtn = root.querySelector('#cs3d-ragdoll-mode');
    if (rBtn) {
      rBtn.textContent = ragdollMode === 'loose' ? '🤸 Ragdoll: LOOSE' : '🤸 Ragdoll: Balanced';
      rBtn.className = `btn ${ragdollMode === 'loose' ? 'btn-primary' : 'btn-ghost'} btn-xs`;
    }
    const wBtn = root.querySelector('#cs3d-wind-btn');
    if (wBtn) {
      const wm = STUDIO_WIND_MODES[windModeIdx] || STUDIO_WIND_MODES[1];
      wBtn.textContent = `${wm.icon} ${wm.label}`;
      wBtn.className = `btn ${wm.strength > 0 ? 'btn-primary' : 'btn-ghost'} btn-xs`;
    }
    if (leashBtn) {
      const on = Boolean(act?.leashActive);
      leashBtn.textContent = on ? '⛓️ Leash: ON' : '⛓️ Leash';
      leashBtn.className = `btn ${on ? 'btn-gold' : 'btn-ghost'} btn-xs`;
      leashBtn.style.background = on ? '' : 'rgba(12,8,24,0.78)';
    }
    const stageLeashBtn = root.querySelector('#cs3d-leash-btn-stage');
    if (stageLeashBtn) {
      const on = Boolean(act?.leashActive);
      stageLeashBtn.textContent = on ? '⛓️ Leash: ON' : '⛓️ Collar Leash: OFF';
      stageLeashBtn.className = `btn ${on ? 'btn-gold' : 'btn-ghost'} btn-xs`;
    }
  }

  function setActorLeash(actor, active, { announce = true, crouch = false, skipUndo = false } = {}) {
    if (!actor) return;
    if (!skipUndo) pushUndoSnapshot(active ? 'Attach Leash' : 'Remove Leash');
    actor.leashActive = Boolean(active);
    if (actor.leashActive) {
      // Auto-equip an O-ring leather collar if she doesn't already wear one!
      if (!actor.accessoryOverride || actor.accessoryOverride === 'auto' || actor.accessoryOverride === 'minimal') {
        actor.accessoryOverride = actor.outfitId === 'fishnet_studs' || actor.outfitId === 'leather_corset'
          ? 'studded_choker'
          : 'heart_choker';
      }
      if (crouch) {
        actor.pose = 'crawl';
        actor.arrivedPose = 'crawl';
      } else if (actor.pose === 'seated' || actor.pose === 'couch_lounge') {
        actor.pose = 'standing';
        actor.arrivedPose = 'standing';
      }
      const fwdX = Math.sin(actor.yaw);
      const fwdZ = Math.cos(actor.yaw);
      const rightX = Math.cos(actor.yaw);
      const rightZ = -Math.sin(actor.yaw);
      const handleY = actor.pose === 'crawl' ? 0.64 : actor.pose === 'kneel' ? 0.98 : 1.28;
      // Offset stylishly to the front-right 3/4 side so the gleaming 3D chain leash is showcased clearly across the rug!
      actor.leashEnd = {
        x: clamp(actor.x + rightX * 0.78 + fwdX * 0.42, -3.4, 3.4),
        y: handleY,
        z: clamp(actor.z + rightZ * 0.78 + fwdZ * 0.42, -2.0, 2.25)
      };
      audio.playSpark();
      if (announce) {
        setSubtitle(`⛓️ Collar Leash clipped onto ${actor.charDef.name}! Drag the glowing 3D leash handle (or Shift+Drag height) to pull her around!`);
        speakActorLine(actor, buildPersonalityLine(actor, 'leash'), actor.emotion);
      }
    } else {
      audio.playClick();
      if (announce) setSubtitle(`🔓 Unclipped Collar Leash from ${actor.charDef.name}.`);
    }
    syncPhysicsToolbarButtons();
    renderControlsDeck();
  }

  function triggerRagdollFlop(actor) {
    if (!actor) return;
    pushUndoSnapshot('Ragdoll Flop');
    const r = actor.rag || (actor.rag = makeEmptyRagdoll());
    if (actor.pose === 'seated' || actor.pose === 'couch_lounge') {
      actor.pose = 'standing';
      actor.arrivedPose = 'standing';
    }
    const dir = (Math.random() < 0.5 ? -1 : 1);
    actor.y = Math.max(actor.y, 0.25);
    actor.vy = 4.6;
    actor.isLifted = false;
    r.vx += dir * (2.6 + Math.random() * 1.4);
    r.vz += (Math.random() - 0.35) * 2.2;
    r.rootPitchV += (Math.random() - 0.3) * 6.5;
    r.rootRollV += dir * 6.0;
    r.torsoPitchV += 5.5;
    r.torsoYawV += dir * 8.0;
    r.torsoRollV += dir * 5.2;
    r.headPitchV -= 7.0;
    r.headRollV -= dir * 6.5;
    r.armLPitchV -= 11.5;
    r.armRPitchV -= 10.5;
    r.armLRollV -= 7.5;
    r.armRRollV += 7.5;
    r.legLPitchV += 6.5;
    r.legRPitchV -= 5.5;
    r.kneeLV += 7.0;
    r.kneeRV += 7.0;
    // Dramatic ragdoll whip impulse into hair cascades & flowing skirt cloth!
    r.hairBackPitchV -= 9.5;
    r.hairBackRollV += dir * 9.0;
    r.hairSideLV -= dir * 8.2;
    r.hairSideRV += dir * 8.2;
    r.skirtPitchV += 8.4;
    r.skirtRollV += dir * 8.0;
    audio.playSpark();
    setSubtitle(`💥 ${actor.charDef.name} launched into a full 3D Ragdoll Flop! Grab any limb to yank or catch her!`);
    speakActorLine(actor, buildPersonalityLine(actor, 'ragdoll'), 'surprised');
  }

  function triggerGravityHop(actor) {
    if (!actor) return;
    pushUndoSnapshot('Gravity Hop');
    if (actor.pose === 'seated' || actor.pose === 'couch_lounge') {
      actor.pose = 'standing';
      actor.arrivedPose = 'standing';
    }
    actor.y = Math.max(actor.y, 0.05);
    actor.vy = 5.4;
    actor.isLifted = false;
    audio.playSpark();
    setSubtitle(`⬆️ ${actor.charDef.name} hopped into the air—gravity pulling her smoothly back down!`);
  }

  // ACCURATE CHARACTER VOICE + LIVE WAVEFORM 3D MOUTH/TEETH/TONGUE LIP-SYNC!
  function speakActorLine(actor, customLine = null, emotionId = null) {
    if (!actor) return;
    const emo = emotionId || actor.emotion || 'happy';
    const line = String(customLine || buildPersonalityLine(actor, 'audition')).trim();
    if (!line) return;
    const emoDef = STUDIO_EMOTIONS.find((e) => e.id === emo);
    const estMs = Math.max(2600, Math.min(9200, line.length * 68));
    actor.lastLine = line;
    actor.speakingUntil = performance.now() + estMs;
    setSubtitle(`🎙️ ${actor.charDef.name}: "${line}"`);
    appendChatLog(actor.charDef.name.split(' ')[0], line);

    if (voice.enabled) {
      const vCharId = actor.charDef.voiceCharId || actor.charDef.id;
      const isHaleAct = String(actor.charDef?.id || '').toLowerCase() === 'hale';
      const resolvedVoiceEmo = isHaleAct && (emo === 'alluring' || emo === 'submissive' || emo === 'bliss_closed' || emo === 'upward_awe' || emo === 'pleading' || emo === 'shy' || emo === 'flirty' || emo === 'neutral' || emo === 'happy')
        ? (emo === 'submissive' || emo === 'shy' || emo === 'bliss_closed' || emo === 'upward_awe' || emo === 'pleading' ? 'whisper_passionate' : 'mysterious_sultry')
        : (emoDef?.voiceEmo || actor.profile?.personality?.voiceEmo || 'joyful_excited');
      try {
        voice.speak(vCharId, line, {
          charDef: actor.charDef,
          force: true,
          emotionOverride: resolvedVoiceEmo,
          onStatus: (active) => {
            actor.voiceLive = Boolean(active);
            if (active) actor.speakingUntil = Math.max(actor.speakingUntil, performance.now() + estMs);
          },
          onDone: () => {
            actor.voiceLive = false;
            actor.speakingUntil = 0;
          }
        });
      } catch {}
    }
  }

  // =========================================================================
  // MULTILINGUAL DIRECTOR PERFORMANCE RATING & PERSONALITY-AUTHENTIC COACHING!
  // Strictly respects the user's selected Spoken Languages across Praise, Push & Scold!
  // =========================================================================
  function rateActorPerformance(actor, mode = 'praise', stars = null, explicitLang = null) {
    if (!actor) return;
    const pid = actor.profile?.personalityId || 'warm_charming';
    const first = String(actor.charDef?.name || 'Star').split(' ')[0];
    const isHale = String(actor.charDef?.id || '').toLowerCase() === 'hale';
    const isGrax = String(actor.charDef?.id || '').toLowerCase() === 'graxdre';
    const canFlirt = isFlirtAllowedForCharacter(actor.charDef);
    const lang = resolveActorDynamicLang(actor, explicitLang);
    const effectiveMode = stars !== null
      ? (stars >= 4 ? 'praise' : stars === 3 ? 'push' : 'scold')
      : mode;
    const starVal = stars !== null
      ? stars
      : (effectiveMode === 'praise' ? 5 : effectiveMode === 'push' ? 3 : 1);

    actor.rating = starVal;
    actor.takesCount += 1;

    // 1. Update actor stats, emotion & physical pose response per personality
    if (effectiveMode === 'praise') {
      actor.confidence = clamp(actor.confidence + 18, 10, 100);
      if (isHale) {
        actor.effort = clamp(actor.effort + 22, 15, 100);
        actor.emotion = 'submissive';
        actor.pose = 'shy_pose';
        actor.arrivedPose = 'shy_pose';
      } else if (pid === 'shy_sweet') {
        actor.effort = clamp(actor.effort + 22, 15, 100);
        actor.emotion = 'shy';
        actor.pose = 'wave';
        actor.arrivedPose = 'wave';
      } else if (pid === 'confident_diva') {
        actor.effort = clamp(actor.effort + 12, 15, 100);
        actor.emotion = 'confident';
        actor.pose = 'spotlight';
        actor.arrivedPose = 'spotlight';
      } else if (pid === 'playful_tease') {
        actor.effort = clamp(actor.effort + 16, 15, 100);
        actor.emotion = 'flirty';
        actor.pose = 'peace';
        actor.arrivedPose = 'peace';
      } else if (pid === 'energetic_bubbly') {
        actor.effort = clamp(actor.effort + 24, 15, 100);
        actor.emotion = 'happy';
        actor.pose = 'ballet';
        actor.arrivedPose = 'ballet';
        triggerGravityHop(actor);
      } else if (pid === 'cool_mysterious') {
        actor.effort = clamp(actor.effort + 14, 15, 100);
        actor.emotion = 'confident';
      } else {
        actor.effort = clamp(actor.effort + 18, 15, 100);
        actor.emotion = 'happy';
        actor.pose = 'wave';
        actor.arrivedPose = 'wave';
      }
      audio.playSpark();
    } else if (effectiveMode === 'push') {
      actor.effort = clamp(actor.effort + 20, 15, 100);
      actor.confidence = clamp(actor.confidence + 4, 10, 100);
      if (isHale) {
        actor.emotion = 'submissive';
        actor.pose = 'kneel';
        actor.arrivedPose = 'kneel';
      } else if (pid === 'shy_sweet') {
        actor.emotion = 'surprised';
        actor.pose = 'rehearse';
        actor.arrivedPose = 'rehearse';
      } else if (pid === 'bold_leader' || pid === 'confident_diva') {
        actor.emotion = 'confident';
        actor.pose = 'hero';
        actor.arrivedPose = 'hero';
      } else {
        actor.emotion = 'happy';
        actor.pose = 'confident';
        actor.arrivedPose = 'confident';
      }
      audio.playClick();
    } else {
      // SCOLD / TOUGH COACHING
      if (isHale) {
        actor.confidence = clamp(actor.confidence - 14, 10, 100);
        actor.effort = clamp(actor.effort + 24, 15, 100);
        actor.emotion = 'submissive';
        actor.pose = 'kneel';
        actor.arrivedPose = 'kneel';
      } else if (pid === 'shy_sweet') {
        actor.confidence = clamp(actor.confidence - 16, 10, 100);
        actor.effort = clamp(actor.effort + 18, 15, 100);
        actor.emotion = 'sad';
        actor.pose = 'shy_pose';
        actor.arrivedPose = 'shy_pose';
      } else if (pid === 'confident_diva') {
        actor.confidence = clamp(actor.confidence - 4, 10, 100);
        actor.effort = clamp(actor.effort + 28, 15, 100);
        actor.emotion = 'angry';
        actor.pose = 'confident';
        actor.arrivedPose = 'confident';
      } else if (pid === 'bold_leader') {
        actor.confidence = clamp(actor.confidence + 6, 10, 100);
        actor.effort = clamp(actor.effort + 32, 15, 100);
        actor.emotion = 'angry';
        actor.pose = 'hero';
        actor.arrivedPose = 'hero';
      } else if (pid === 'playful_tease') {
        actor.confidence = clamp(actor.confidence - 5, 10, 100);
        actor.effort = clamp(actor.effort + 22, 15, 100);
        actor.emotion = 'flirty';
        actor.pose = 'spotlight';
        actor.arrivedPose = 'spotlight';
      } else if (pid === 'energetic_bubbly') {
        actor.confidence = clamp(actor.confidence - 8, 10, 100);
        actor.effort = clamp(actor.effort + 26, 15, 100);
        actor.emotion = 'surprised';
        actor.pose = 'rehearse';
        actor.arrivedPose = 'rehearse';
      } else if (pid === 'cool_mysterious') {
        actor.confidence = clamp(actor.confidence - 6, 10, 100);
        actor.effort = clamp(actor.effort + 22, 15, 100);
        actor.emotion = 'angry';
      } else {
        actor.confidence = clamp(actor.confidence - 10, 10, 100);
        actor.effort = clamp(actor.effort + 24, 15, 100);
        actor.emotion = 'sad';
        actor.pose = 'rehearse';
        actor.arrivedPose = 'rehearse';
      }
      audio.playClick();
    }

    // 2. Build Authentic Reply strictly in the actor's resolved chosen language!
    const deStars = starVal === 1 ? '1 Stern' : `${starVal} Sterne`;
    const enStars = starVal === 1 ? '1 star' : `${starVal} stars`;
    const buildLocalizedRatingReply = () => {
      if (isHale && lang === 'de') {
        if (effectiveMode === 'praise') {
          return `Mmm… ${deStars} von dir, mein Regisseur… ich erröte ganz leise hinter meiner runden Brille… dein warmes Lob macht mich so gehorsam und glücklich…`;
        }
        if (effectiveMode === 'push') {
          return `Ja, mein Regisseur… du wünschst noch mehr Tiefe und Hingabe… ich atme ganz leise aus und gebe mich ganz deiner Regie hin…`;
        }
        return `Oh… bitte verzeih mir, mein Regisseur… nur ${deStars}… ich knie mich ganz still hin, schaue zu dir auf und verspreche dir, beim nächsten Mal noch viel braver und hingebungsvoller zu sein…`;
      }
      if (isGrax && lang === 'de') {
        if (effectiveMode === 'praise') return `Aww, ${deStars} von dir, mein Schatz?! Danke mein Liebling—dein Lob macht mein Herz so leicht und glücklich!`;
        if (effectiveMode === 'push') return `Alles klar, mein Schatz! Ich drehe meine Iloilo-Energie noch weiter auf—schau dir die nächste Szene an!`;
        return `Oh, nur ${deStars}, mein Liebling… es tut mir leid, Schatz! Ich strenge mich beim nächsten Take doppelt so sehr für dich an!`;
      }
      if (isGrax && lang === 'hil') {
        if (effectiveMode === 'praise') return `Aba, ${starVal} stars, palangga?! Salamat gid, langga ko—mas ginapabaskog mo gid ang akon tagipusuon! Palangga ta gid ka!`;
        if (effectiveMode === 'push') return `Sige gid, palangga! Dugangan ko pa ang akon kusog kag kasadya sa masunod nga kuha!`;
        return `Ay, pasensya gid, palangga… ${starVal} stars lang? Hatagi pa ko isa ka tsansa—doble gid ang akon paninguha para sa imo!`;
      }

      const RATING_I18N = {
        de: {
          praise: {
            shy_sweet: `Oh, ${deStars}?! Vielen Dank, Regisseur! Deine warmen Worte machen mir so viel Mut—für dich strenge ich mich gleich doppelt so sehr an!`,
            confident_diva: `${deStars}—natürlich! Endlich ein Regisseur, der echtes Spitzen-Niveau sofort erkennt!`,
            playful_tease: canFlirt
              ? `Ooh, ${deStars}? Mach mir weiter solche Komplimente, Regisseur, und ich schenke dir eine Zugabe, die du nie vergisst!`
              : `Haha, ${deStars}! Hab ich doch gesagt—natürliche Star-Ausstrahlung! Weiter so!`,
            energetic_bubbly: `JAAA!! ${deStars}!! Bester Regisseur aller Zeiten! Ich habe gerade so viel Energie, ich könnte die ganze Nacht tanzen!`,
            cool_mysterious: `${deStars}… ich schätze einen Regisseur, der die feinen Nuancen bemerkt. Bereit für die nächste Aufnahme.`,
            default: `Danke für die ${deStars}, Regisseur! Das motiviert mich riesig für die nächste Szene!`
          },
          push: {
            shy_sweet: `Oh, du möchtest noch mehr Ausdruck? Okay—tief durchatmen, ${first}! Schau zu, wie ich mich jetzt steigere!`,
            bold_leader: `Du willst mehr Power? Sag kein Wort mehr—ich drehe meine Intensität für diese Aufnahme voll auf!`,
            confident_diva: `Mehr Feuer? Gerne doch—jetzt zeige ich dir, was echte Präsenz bedeutet!`,
            default: `Verstanden, Regisseur! Einsatz hoch auf ${actor.effort} Prozent—schau dir diese verbesserte Szene an!`
          },
          scold: {
            shy_sweet: `E-es tut mir so leid, Regisseur… ich weiß, ich kann viel besser sein als ${deStars}. Bitte gib mir noch eine Chance—ich gebe mir doppelt so viel Mühe!`,
            confident_diva: `Wie bitte?! ${deStars} für MICH?! Pass ganz genau auf, Regisseur—jetzt sprenge ich dieses Studio und beweise dir das Gegenteil!`,
            bold_leader: `Fair genug—harte Kritik angenommen! Einsatz auf ${actor.effort} Prozent hochgefahren! Kamera läuft, jetzt sitze ich jeden Moment perfekt!`,
            playful_tease: `Autsch, strenger Kritiker! Na gut, Regisseur—Schluss mit Zurückhaltung, jetzt drehe ich Charme und Können voll auf!`,
            energetic_bubbly: `Whoa, okay okay! Standpauke angekommen—voller Konzentrations-Modus aktiviert! Schau dir mein Comeback an!`,
            cool_mysterious: `Harte Kritik… gut. Herausforderung angenommen. Noch einmal—diesmal findest du keinen einzigen Makel.`,
            default: `Autsch, klar und deutlich verstanden, Regisseur. Ich konzentriere mich voll und gebe beim nächsten Take alles!`
          }
        },
        tl: {
          praise: {
            shy_sweet: `Ay, ${starVal} stars?! Maraming salamat, Direk! Lalo akong nagkakaroon ng lakas ng loob—mas gagalingan ko pa para sa'yo!`,
            confident_diva: `${starVal} stars—siyempre naman! Ganyan talaga kapag tunay na bida ang nasa harap ng kamera!`,
            playful_tease: `Uy, ${starVal} stars? Sige lang Direk, purihin mo pa ako at bibigyan kita ng mas matinding encore!`,
            energetic_bubbly: `YEY!! ${starVal} stars!! The best ka talaga, Direk! Ganadong-ganado na ako sa susunod na eksena!`,
            cool_mysterious: `${starVal} stars… gusto ko ang direktor na nakikita ang bawat detalye. Handa na ako sa next take.`,
            default: `Salamat sa ${starVal} stars, Direk! Lalo akong ginaganahan ibuhos ang lahat sa susunod na eksena!`
          },
          push: {
            shy_sweet: `Ay, gusto mo pa ng mas mataas na energy? Sige Direk—hinga nang malalim, gagalingan ko pa ngayon!`,
            bold_leader: `Gusto mo ng mas matindi? Walang problema—todo-bigay na si ${first} sa susunod na take!`,
            confident_diva: `Mas mataas na intensity? Watch closely, Direk—papataasin ko pa ang level!`,
            default: `Kuha ko, Direk! Itataas ko pa ang effort ko sa ${actor.effort} percent—panoorin mo 'to!`
          },
          scold: {
            shy_sweet: `P-pasensya na po, Direk… alam kong kaya ko pang higitan ang ${starVal} stars. Bigyan mo pa ako ng isang pagkakataon—doble ang sipag ko ngayon!`,
            confident_diva: `Ano?! ${starVal} stars lang para sa akin?! Tingnan mo lang, Direk—papahangain kita nang sobra sa susunod na take!`,
            bold_leader: `Sige, tanggap ko ang matinding coaching! ${actor.effort} percent focus na—roll camera, papatunayan ko!`,
            playful_tease: `Aray, ang higpit mo pala, Direk! Sige na nga, wala nang bitin—ibibigay ko na ang buong galing ko!`,
            energetic_bubbly: `Whoa, okay okay! Tanggap ang pangaral—full turbo focus mode na si ${first}!`,
            cool_mysterious: `Matinding puna… sige, tinatanggap ko ang hamon. Ulitin natin—walang sablay ngayon.`,
            default: `Aray, malinaw po, Direk. Magpopokus ako nang husto at ibibigay ang puso ko sa next take!`
          }
        },
        hil: {
          praise: {
            shy_sweet: `Ay, ${starVal} stars?! Salamat gid, palangga! Lalo gid ko nagakusog—panamion ko pa gid ang masunod para sa imo!`,
            confident_diva: `${starVal} stars—siyempre gid! Amo gid ina kon matuod nga bida ang ara sa kamera!`,
            playful_tease: `Ay sus, ${starVal} stars? Sige lang Direk, dayawa pa ko kag hatagan ta ka sang mas namit nga encore!`,
            default: `Salamat gid sa ${starVal} stars, palangga! Ganado gid ko sa masunod nga eksena!`
          },
          push: {
            default: `Sige gid, Direk! Pasakaon ko pa ang akon kusog kag emosyon sa ${actor.effort} percent!`
          },
          scold: {
            shy_sweet: `Pasensya gid, palangga… kabalo ko nga mas maayo pa ko sa ${starVal} stars. Hatagi pa ko isa ka tsansa—doble gid ang akon paninguha!`,
            default: `Aba, klaro gid, Direk. Magapokus gid ko kag ihatag ko ang akon bug-os nga tagipusuon sa masunod nga kuha!`
          }
        },
        ja: {
          praise: {
            default: `${starVal}つ星ですか！？監督、本当にありがとうございます！次のカットはもっと輝いてみせますね！`,
            shy_sweet: `えっ、${starVal}つ星…！？嬉しいです監督…もっともっと頑張りますね！`,
            confident_diva: `${starVal}つ星、当然ね！最高の演技がわかる監督で嬉しいわ。`
          },
          push: {
            default: `わかりました監督！もっと感情を込めて、全力でいきます！`
          },
          scold: {
            shy_sweet: `ご、ごめんなさい監督…${starVal}つ星なんて悔しいです…もう一度チャンスをください、倍以上頑張ります！`,
            confident_diva: `なんですって！？${starVal}つ星！？見ていてください監督、次で完璧に黙らせてみせます！`,
            default: `厳しいご指導ありがとうございます、監督。気持ちを切り替えて、次こそ完璧に決めます！`
          }
        },
        fr: {
          praise: {
            default: `${starVal} étoiles ! Merci infiniment, Monsieur le Réalisateur ! Vous me donnez envie de briller encore plus !`,
            shy_sweet: `Oh, ${starVal} étoiles ?! Merci tellement… je vais donner encore plus de cœur à la prochaine prise !`,
            confident_diva: `${starVal} étoiles—évidemment ! Enfin un réalisateur qui reconnaît le vrai talent !`
          },
          push: {
            default: `Bien reçu, Monsieur le Réalisateur ! Je pousse l'intensité au maximum pour la prochaine prise !`
          },
          scold: {
            shy_sweet: `J-je suis désolée, Monsieur le Réalisateur… donnez-moi une autre chance, je vais redoubler d'efforts !`,
            confident_diva: `Pardon ?! ${starVal} étoiles pour MOI ?! Regardez bien la prochaine prise, vous allez être stupéfait !`,
            default: `Message reçu cinq sur cinq. Je me concentre à fond et je vous livre une prise inoubliable !`
          }
        },
        es: {
          praise: {
            default: `¡${starVal} estrellas! ¡Muchas gracias, Director! Eso me motiva muchísimo para la próxima escena.`,
            shy_sweet: `¡Ay, ${starVal} estrellas! Gracias, Director… tu amabilidad me da valor para esforzarme el doble.`,
            confident_diva: `¡${starVal} estrellas, por supuesto! Por fin un director que sabe reconocer a una estrella.`
          },
          push: {
            default: `¡Entendido, Director! Subo mi intensidad al máximo—mira esta próxima toma.`
          },
          scold: {
            shy_sweet: `P-perdón, Director… sé que puedo hacerlo mejor que ${starVal} estrellas. ¡Dame otra oportunidad y me esforzaré el doble!`,
            confident_diva: `¿Cómo?! ¿${starVal} estrellas para mí?! ¡Mira bien, Director, voy a dejarte sin palabras en la siguiente toma!`,
            default: `Mensaje recibido alto y claro, Director. ¡Me concentro al cien por ciento ahora mismo!`
          }
        },
        ko: {
          praise: {
            default: `${starVal}점이라니 정말 감사해요, 감독님! 다음 컷은 더 완벽하게 보여드릴게요!`
          },
          push: {
            default: `알겠습니다 감독님! 에너지를 훨씬 더 끌어올려 볼게요!`
          },
          scold: {
            default: `죄송해요 감독님… 더 집중해서 다음 테이크에서는 꼭 만족시켜 드릴게요!`
          }
        },
        it: {
          praise: { default: `${starVal} stelle! Grazie mille, Regista! Mi dai una carica incredibile per la prossima scena!` },
          push: { default: `Ricevuto, Regista! Alzo subito l'intensità al massimo!` },
          scold: { default: `Ricevuto forte e chiaro, Regista. Mi concentro al massimo e nella prossima ripresa ti stupirò!` }
        },
        pt: {
          praise: { default: `${starVal} estrelas! Muito obrigada, Diretor! Isso me dá ainda mais energia para a próxima cena!` },
          push: { default: `Pode deixar, Diretor! Vou aumentar minha intensidade ao máximo agora!` },
          scold: { default: `Entendido, Diretor! Vou focar o dobro e arrasar na próxima tomada!` }
        },
        ru: {
          praise: { default: `${starVal} звёзд! Спасибо, Режиссёр! Вы вдохновляете меня выложиться ещё ярче!` },
          push: { default: `Поняла, Режиссёр! Поднимаю накал эмоций на максимум!` },
          scold: { default: `Я вас услышала, Режиссёр. Дайте ещё один дубль—в этот раз сыграю безупречно!` }
        }
      };

      const poolByLang = RATING_I18N[lang];
      if (poolByLang && poolByLang[effectiveMode]) {
        const modeMap = poolByLang[effectiveMode];
        return modeMap[pid] || modeMap.default;
      }

      // English fallback (when English is selected)
      if (effectiveMode === 'praise') {
        if (pid === 'shy_sweet') return `Aww, ${starVal} stars?! Thank you so much, Director! Your kindness gives me so much courage—watch me try even harder for you!`;
        if (pid === 'confident_diva') return `${starVal} stars—naturally! Finally, a director who recognizes true leading-lady perfection!`;
        if (pid === 'playful_tease') {
          return canFlirt
            ? `Ooh, ${starVal} stars? Keep showering me with compliments like that and I'll give you an encore you'll never forget!`
            : `Haha, ${starVal} stars! Told you I've got natural star charisma—let's keep this energy rolling!`;
        }
        if (pid === 'energetic_bubbly') return `YAY!! ${starVal} stars!! Best director EVER! I'm so hyped I could dance all night!`;
        if (pid === 'cool_mysterious') return `${starVal} stars... I appreciate a director who notices the subtle details. Ready for the next take.`;
        return `Thank you for the ${starVal}-star rating, Director! That really motivates me to pour everything into the next scene!`;
      }
      if (effectiveMode === 'push') {
        if (pid === 'shy_sweet') return `Oh, you want even more energy? Okay—deep breath, ${first}! Watch me step it up right now!`;
        if (pid === 'bold_leader' || pid === 'confident_diva') return `You want more power? Say no more—I'm turning my intensity all the way up for this next take!`;
        return `Got your note, Director! Pushing my effort to ${actor.effort}%—watch this upgraded take!`;
      }
      if (pid === 'shy_sweet') return `I-I'm so sorry, Director... I know I can do better than ${starVal} stars. Please give me one more chance—I'll try twice as hard!`;
      if (pid === 'confident_diva') return `Excuse me?! ${starVal} stars for ME?! Watch closely, Director—I'm about to blow the roof off this studio and prove you wrong!`;
      if (pid === 'bold_leader') return `Fair enough—hit me with the tough coaching! Effort locked at ${actor.effort}%! Roll camera again and watch me nail it!`;
      if (pid === 'playful_tease') return `Oof, tough critic! Alright Director, no more holding back—watch me dial up the charm and skill to eleven!`;
      if (pid === 'energetic_bubbly') return `Whoa, okay okay! Scolding received—activating full turbo concentration mode! Watch my comeback take!`;
      if (pid === 'cool_mysterious') return `Harsh note... fine. Challenge accepted. Let's run it again—you won't find a single flaw this time.`;
      return `Ouch, I hear you loud and clear, Director. I'm focusing up and giving you way more heart on this next take!`;
    };

    const reply = buildLocalizedRatingReply();
    appendChatLog('⭐ Director Rating', `${'★'.repeat(starVal)}${'☆'.repeat(5 - starVal)} (${effectiveMode.toUpperCase()}) → ${first} [Effort ${actor.effort}% · Conf ${actor.confidence}%]`);
    renderControlsDeck();
    speakActorLine(actor, reply, actor.emotion);
  }

  // Natural Language Bilingual (EN + DE) Director Order & Chat Parser!
  function executeDirectorCommand(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    appendChatLog('🎬 You', text);
    const low = text.toLowerCase();
    const lang = detectSpokenTextLanguage(text, 'en');

    // Direct "say: ..." command -> speak exact verbatim text immediately!
    const sayMatch = text.match(/^(?:say|speak|read|sag|sprich)\s*:\s*(.+)$/i);
    if (sayMatch && sayMatch[1].trim()) {
      const act = actors[selectedSlot] || actors[0];
      speakActorLine(act, sayMatch[1].trim(), act.emotion);
      return;
    }
    if (/\b(undo|rückgängig|zurück)\b/i.test(low)) {
      performUndo();
      return;
    }
    pushUndoSnapshot(`Order: ${text.slice(0, 26)}`);

    let targets = [actors[selectedSlot] || actors[0]];
    if (/\b(all|everyone|everybody|alle|zusammen|all 3|all three)\b/i.test(low)) {
      targets = [...actors];
    } else {
      const named = actors.find((a) => {
        const first = String(a.charDef?.name || '').split(' ')[0].toLowerCase();
        return first.length >= 3 && low.includes(first);
      });
      if (named) {
        selectedSlot = named.slotIdx;
        targets = [named];
      }
    }

    // Scold / Praise detection inside natural chat too (respects chosen Spoken Languages!)
    const chatLangArg = (lang === 'de' || lang === 'tl' || lang === 'hil') ? lang : 'auto';
    if (/\b(terrible|awful|bad take|try harder|do better|not good enough|scold|schlecht|streng dich an|besser machen|kulang pa|mas galingan|panamion pa)\b/i.test(low)) {
      rateActorPerformance(targets[0], 'scold', 1, chatLangArg);
      return;
    }
    if (/\b(jump|hop|bounce|gravity|spring)\b/i.test(low)) {
      targets.forEach((a) => triggerGravityHop(a));
    }

    const actions = [];
    let orderedEmotion = null;

    targets.forEach((act) => {
      // 1. Emotions (full English & German stems!)
      if (/\b(bliss|eyes\s*closed|close.*eyes|augen\s*zu|augen\s*geschlossen)\b/i.test(low)) {
        act.emotion = 'bliss_closed'; orderedEmotion = 'bliss_closed'; actions.push('closing eyes with a rosy blush');
      } else if (/\b(upward|look\s*up|eyes\s*up|gasp|nach\s*oben\s*schau|augen\s*nach\s*oben)\b/i.test(low)) {
        act.emotion = 'upward_awe'; orderedEmotion = 'upward_awe'; actions.push('gazing upward dramatically');
      } else if (/\b(plead\w*|vulnerab\w*|beg\w*|fleh\w*|verletzlich)\b/i.test(low)) {
        act.emotion = 'pleading'; orderedEmotion = 'pleading'; actions.push('giving a soulful pleading gaze');
      } else if (/\b(tongue\s*out|silly|ahegao|zunge\s*raus)\b/i.test(low)) {
        act.emotion = 'playful_tongue'; orderedEmotion = 'playful_tongue'; actions.push('sticking out tongue playfully');
      } else if (/\b(allur\w*|seduc\w*|sultry|half[- ]?lidd\w*|parted lips|verführerisch|sinnlich)\b/i.test(low)) {
        act.emotion = 'alluring'; orderedEmotion = 'alluring'; actions.push('giving an alluring half-lidded gaze');
      } else if (/\b(happy|smil\w*|grin\w*|laugh\w*|joy\w*|cheerful|lächel\w*|lächle|lach\w*|fröhlich|glücklich|ngiti|masaya|yuhom|kasadya)\b/i.test(low)) {
        act.emotion = 'happy'; orderedEmotion = 'happy'; actions.push('smiling brightly');
      } else if (/\b(flirt\w*|wink\w*|sexy|teas\w*|charm\w*|zwinker\w*)\b/i.test(low)) {
        act.emotion = 'flirty'; orderedEmotion = 'flirty'; actions.push('giving a flirty wink');
      } else if (/\b(submissive|obedient|devot\w*|unterwürfig|brav|hörig|good girl|yes sir|yes director|meek)\b/i.test(low)) {
        act.emotion = 'submissive'; orderedEmotion = 'submissive'; actions.push('looking up submissively');
      } else if (/\b(surpris\w*|shock\w*|gasp\w*|wow|amaz\w*|überrasch\w*|erschreck\w*)\b/i.test(low)) {
        act.emotion = 'surprised'; orderedEmotion = 'surprised'; actions.push('acting surprised');
      } else if (/\b(angr\w*|mad|fierce\w*|glar\w*|furious|drama\w*|wütend|böse|zornig)\b/i.test(low)) {
        act.emotion = 'angry'; orderedEmotion = 'angry'; actions.push('channeling fierce intensity');
      } else if (/\b(shy\w*|blush\w*|cute|bashful|schüchtern|rot)\b/i.test(low)) {
        act.emotion = 'shy'; orderedEmotion = 'shy'; actions.push('blushing shyly');
      } else if (/\b(sad\w*|cry\w*|heartbreak\w*|melanchol\w*|traurig|wein\w*)\b/i.test(low)) {
        act.emotion = 'sad'; orderedEmotion = 'sad'; actions.push('getting emotional');
      } else if (/\b(confident|boss|proud|cool|diva|selbstbewusst|stolz)\b/i.test(low)) {
        act.emotion = 'confident'; orderedEmotion = 'confident'; actions.push('locking in confident star energy');
      } else if (/\b(calm\w*|neutral|relax\w*|ruhig|entspann\w*)\b/i.test(low)) {
        act.emotion = 'neutral'; orderedEmotion = 'neutral'; actions.push('staying calm and poised');
      }

      // 2. Locations & Movement
      if (/\b(couch|sofa|sit|setz)\b/i.test(low)) {
        const seat = /\bleft|links\b/i.test(low) ? STUDIO_SPOTS[0] : /\bright|rechts\b/i.test(low) ? STUDIO_SPOTS[2] : STUDIO_SPOTS[1];
        sendActorToSpot(act, seat);
        if (/\blounge|relax|lean\b/i.test(low)) { act.arrivedPose = 'couch_lounge'; act.pose = 'couch_lounge'; }
        actions.push(`heading to ${seat.label}`);
      } else if (/\b(spotlight|center|middle|front|come here|komm her|mitte|rampe)\b/i.test(low)) {
        sendActorToSpot(act, STUDIO_SPOTS[3]);
        actions.push('stepping into the Spotlight');
      } else if (/\b(camera|mark|photo|kamera)\b/i.test(low) && !/\bface\b/i.test(low)) {
        sendActorToSpot(act, STUDIO_SPOTS[4]);
        actions.push('hitting the Camera Mark');
      } else if (/\b(script|rehearse mark|drehbuch)\b/i.test(low)) {
        sendActorToSpot(act, STUDIO_SPOTS[5]);
        actions.push('moving to the Script Mark');
      }

      if (/\b(turn around|spin|dreh dich um)\b/i.test(low)) {
        act.targetYaw = normAngle(act.targetYaw + Math.PI);
        actions.push('turning around');
      } else if (/\b(turn left|links dreh)\b/i.test(low)) {
        act.targetYaw = normAngle(act.targetYaw - 0.85);
        actions.push('turning left');
      } else if (/\b(turn right|rechts dreh)\b/i.test(low)) {
        act.targetYaw = normAngle(act.targetYaw + 0.85);
        actions.push('turning right');
      } else if (/\b(face me|look at me|face cam|schau mich an)\b/i.test(low)) {
        act.targetYaw = cam.yaw;
        act.dragPose.headYaw = 0;
        act.dragPose.headPitch = 0;
        actions.push('facing the camera');
      }

      // 3. Poses (Model Glamour + Studio Table Poses!)
      if (/\b(lean.*table|over.*table|tisch.*lehn\w*|über.*tisch)\b/i.test(low)) { applyActorPose(act, 'table_lean', { silent: true }); actions.push('leaning gracefully over the studio table'); }
      else if (/\b(table.*back|back.*table|on.*table.*back|rücken.*tisch|tisch.*rücken)\b/i.test(low)) { applyActorPose(act, 'table_back', { silent: true }); actions.push('lying back across the marble table'); }
      else if (/\b(table.*front|front.*table|stomach.*table|bauch.*tisch|tisch.*bauch)\b/i.test(low)) { applyActorPose(act, 'table_front', { silent: true }); actions.push('lying on her front across the table'); }
      else if (/\b(table.*side\w*|side\w*.*table|lie.*table|lay.*table|auf.*tisch|tisch.*seit\w*)\b/i.test(low)) { applyActorPose(act, 'table_side', { silent: true }); actions.push('reclining sideways along the studio table'); }
      else if (/\b(bend\w*\s*over|bent\s*over|bück\w*|vorbeug\w*)\b/i.test(low)) { applyActorPose(act, 'bend_over', { silent: true }); actions.push('striking a bend-over glamour pose'); }
      else if (/\b(over.*shoulder|schulterblick)\b/i.test(low)) { applyActorPose(act, 'over_shoulder', { silent: true }); actions.push('glancing alluringly over her shoulder'); }
      else if (/\b(kneel.*head|hands.*behind.*head|kneel\s*poise|hände.*kopf)\b/i.test(low)) { applyActorPose(act, 'kneel_hands_head', { silent: true }); actions.push('kneeling gracefully with hands behind her head'); }
      else if (/\b(stool|hocker|chair\s*pose|sit\s*stool)\b/i.test(low)) { applyActorPose(act, 'stool_pose', { silent: true }); actions.push('perching on the studio casting stool'); }
      else if (/\b(diva\s*lounge|starlet|couch\s*diva)\b/i.test(low)) { applyActorPose(act, 'diva_lounge', { silent: true }); actions.push('lounging like a Hollywood starlet on the sofa'); }
      else if (/\b(runway\s*arch|fashion\s*arch)\b/i.test(low)) { applyActorPose(act, 'runway_arch', { silent: true }); actions.push('striking a high-fashion runway arch'); }
      else if (/\b(glamour\s*arch|arch\s*pose|s[- ]?curve|magazine\s*pose)\b/i.test(low)) { applyActorPose(act, 'glamour_arch', { silent: true }); actions.push('holding a glamour arch model pose'); }
      else if (/\b(recline|couch\s*side|hinleg\w*)\b/i.test(low)) { applyActorPose(act, 'couch_recline', { silent: true }); actions.push('reclining sideways on the velvet couch'); }
      else if (/\b(crawl\w*|all fours|on all fours|like a dog|puppy|krabbel\w*|auf allen vieren)\b/i.test(low)) { applyActorPose(act, 'crawl', { silent: true }); actions.push('getting down on all fours'); }
      else if (/\b(kneel\w*|on your knees|get down|knien|knie\w*|luhod|lumuhod)\b/i.test(low)) { applyActorPose(act, 'kneel', { silent: true }); actions.push('kneeling gracefully on the floor'); }
      else if (/\b(wave|hi|hello|winke|winken)\b/i.test(low)) { applyActorPose(act, 'wave', { silent: true }); actions.push('waving hello'); }
      else if (/\b(peace|victory|v sign)\b/i.test(low)) { applyActorPose(act, 'peace', { silent: true }); actions.push('flashing a peace sign'); }
      else if (/\b(ballet|dance|tanz|grace)\b/i.test(low)) { applyActorPose(act, 'ballet', { silent: true }); actions.push('striking a dance pose'); }
      else if (/\b(hero|fight|action|combat|power)\b/i.test(low) && !/\bcouture|outfit|wear\b/i.test(low)) { applyActorPose(act, 'hero', { silent: true }); actions.push('striking an action stance'); }
      else if (/\b(bow|curtsey|verbeug)\b/i.test(low)) { applyActorPose(act, 'bow', { silent: true }); actions.push('giving a graceful curtsey'); }
      else if (/\b(runway|model|spotlight pose|hip)\b/i.test(low)) { applyActorPose(act, 'spotlight', { silent: true }); actions.push('hitting a runway pose'); }
      else if (/\b(stand|aufsteh)\b/i.test(low)) { applyActorPose(act, 'standing', { silent: true }); actions.push('standing tall'); }
      else if (/\b(rehearse|read lines|proben)\b/i.test(low)) { applyActorPose(act, 'rehearse', { silent: true }); actions.push('rehearsing lines'); }

      // 4. Direct Limb, Ragdoll & Collar Leash Commands!
      if (/\b(leash|pull collar|collar pull|lead her|walk her|leine|halsband.*zieh)\b/i.test(low)) {
        const off = /\b(off|remove|unclip|abnehmen|lösen)\b/i.test(low);
        const wantCrawl = /\b(dog|crawl|fours|puppy|krabbel)\b/i.test(low);
        setActorLeash(act, !off, { announce: false, crouch: wantCrawl });
        actions.push(off ? 'unclipping the collar leash' : wantCrawl ? 'clipping on the collar leash on all fours' : 'clipping on the collar chain leash');
      }
      if (/\b(ragdoll|flop|tumble|loose physics|schlaff)\b/i.test(low)) {
        ragdollMode = 'loose';
        syncPhysicsToolbarButtons();
        triggerRagdollFlop(act);
        actions.push('activating loose ragdoll physics');
      }
      if (/\b(hands up|arms up|raise.*hand|raise.*arm|hände hoch)\b/i.test(low)) {
        act.dragPose.armLPitch = -2.2;
        act.dragPose.armRPitch = -2.2;
        act.dragPose.armLRoll = -0.35;
        act.dragPose.armRRoll = 0.35;
        actions.push('raising both hands');
      } else if (/\b(reset pose|reset limb|relax arms)\b/i.test(low)) {
        act.dragPose = makeEmptyDragPose();
        actions.push('resetting limbs');
      }

      // 5. High-Fashion Model, Portrait Signature, Goth/Emo, Classy Silk Bondage, Cosplay, Country & Cultural Outfits (always SFW!)
      if (/\b(goth.*harness|velvet.*harness|gothic.*corset)\b/i.test(low)) { act.outfitId = 'goth_velvet_harness'; actions.push('slipping into the Gothic Harness Corset'); }
      else if (/\b(shibari|silk\s*rope|bondage|rope\s*couture)\b/i.test(low)) { act.outfitId = 'shibari_couture'; act.accessoryOverride = 'classy_bondage'; actions.push('styling Classy Silk Rope Couture'); }
      else if (/\b(emo|plaid|tartan)\b/i.test(low)) { act.outfitId = 'emo_punk_plaid'; actions.push('wearing the Emo Alt Plaid Mini'); }
      else if (/\b(cosplay|magical|anime\s*outfit|sailor)\b/i.test(low)) { act.outfitId = 'cosplay_magical'; actions.push('wearing the Cosplay Star Uniform'); }
      else if (/\b(country|western|cowgirl|cowboy)\b/i.test(low)) { act.outfitId = 'country_glam'; actions.push('styling Country Western Glam'); }
      else if (/\b(cultural|heritage|traditional|brocade|kimono|sari)\b/i.test(low)) { act.outfitId = 'cultural_silk'; actions.push('wearing Heritage Silk Couture'); }
      else if (/\b(portrait\s*look|portrait\s*signature|signature\s*outfit|own\s*outfit|original\s*outfit)\b/i.test(low)) { act.outfitId = 'portrait_signature'; actions.push('wearing her signature 2D portrait outfit'); }
      else if (/\b(lingerie|underwear|bra|briefs|dessous|unterwäsche)\b/i.test(low)) { act.outfitId = 'couture_lingerie'; actions.push('modeling the sculpted French Chantilly couture lingerie set'); }
      else if (/\b(pink velvet|velvet|paris|y2k|hot pink|bimbo|barbie)\b/i.test(low)) { act.outfitId = 'pink_velvet'; actions.push('slipping into Y2K Pink Velvet'); }
      // 5. Outfits (Gender-aware: Gentleman/Business & Casual Menswear for Men + Couture for Women!)
      if (!act.profile?.isFemale) {
        if (/\b(tuxedo|smoking|black\s*tie|bow\s*tie)\b/i.test(low)) { act.outfitId = 'male_tuxedo'; actions.push('putting on the Black-Tie Tuxedo'); }
        else if (/\b(ivory|white\s*suit|monaco|dinner\s*jacket)\b/i.test(low)) { act.outfitId = 'male_ivory_gentleman'; actions.push('wearing the Monaco Ivory Dinner Suit'); }
        else if (/\b(charcoal|pinstripe|ceo|executive|nadelstreifen)\b/i.test(low)) { act.outfitId = 'male_charcoal_ceo'; actions.push('wearing the Charcoal CEO Pinstripe Suit'); }
        else if (/\b(navy|savile|gentleman|anzug|suit|business)\b/i.test(low)) { act.outfitId = 'male_bespoke_navy'; actions.push('wearing the Savile Row Navy Suit'); }
        else if (/\b(smart\s*casual|sport\s*coat|camel|blazer|sakko)\b/i.test(low)) { act.outfitId = 'male_smart_business'; actions.push('styling Business Smart-Casual'); }
        else if (/\b(turtleneck|rollkragen|architect|overcoat|coat)\b/i.test(low)) { act.outfitId = 'male_turtleneck_exec'; actions.push('wearing the Architect Turtleneck Coat'); }
        else if (/\b(biker|leather|moto|lederjacke)\b/i.test(low)) { act.outfitId = 'male_leather_biker'; actions.push('putting on the Black Leather Biker Jacket'); }
        else if (/\b(henley|chinos|olive)\b/i.test(low)) { act.outfitId = 'male_henley_chinos'; actions.push('wearing the Fitted Henley & Chinos'); }
        else if (/\b(bomber|street|hoodie|urban)\b/i.test(low)) { act.outfitId = 'male_street_hoodie'; actions.push('wearing the Urban Bomber & Denim'); }
        else if (/\b(gym|tank|athletic|muscle|workout|sport)\b/i.test(low)) { act.outfitId = 'male_gym_athletic'; actions.push('wearing Athletic Tank & Joggers'); }
        else if (/\b(casual|tee|t-shirt|jeans|denim)\b/i.test(low)) { act.outfitId = 'male_casual_denim'; actions.push('wearing Muscle Tee & Denim'); }
        if (/\b(beard|bart|executive\s*beard)\b/i.test(low)) { act.makeupStyle = 'trimmed_beard'; updateCharacterMakeupTexture(engine, act.profile, 'trimmed_beard'); actions.push('grooming a sharp Executive Beard'); }
        else if (/\b(stubble|dreitagebart)\b/i.test(low)) { act.makeupStyle = 'designer_stubble'; updateCharacterMakeupTexture(engine, act.profile, 'designer_stubble'); actions.push('rocking Designer Stubble'); }
        else if (/\b(clean\s*shave|shave|rasiert)\b/i.test(low)) { act.makeupStyle = 'clean_shave'; updateCharacterMakeupTexture(engine, act.profile, 'clean_shave'); actions.push('going Clean-Shaven'); }
        if (/\b(fedora|hat|hut)\b/i.test(low)) { act.accessoryOverride = 'fedora_gent'; actions.push('tipping a Classic Gentleman Fedora'); }
        else if (/\b(watch|uhr|tie\s*clip|tie\s*bar)\b/i.test(low)) { act.accessoryOverride = 'gentleman_watch'; actions.push('fastening a Luxury Steel Watch'); }
        else if (/\b(aviator|shades|sunglasses|sonnenbrille)\b/i.test(low)) { act.accessoryOverride = 'exec_shades'; actions.push('putting on Executive Aviators'); }
      }
      else if (/\b(fishnet|studs|studded|punk outfit|goth outfit|netz)\b/i.test(low)) { act.outfitId = 'fishnet_studs'; actions.push('wearing Fishnet & Studs alt couture'); }
      else if (/\b(leather|corset.*black|black corset|glasses|office|pencil)\b/i.test(low)) { act.outfitId = 'leather_corset'; actions.push('wearing the Black Leather Corset'); }
      else if (/\b(sequin|sparkl|ruby|red dress|glitter)\b/i.test(low)) { act.outfitId = 'sequin_mini'; actions.push('shining in the Ruby Sequin Mini'); }
      else if (/\b(white fur|fur|white glam|icy white|fluffy)\b/i.test(low)) { act.outfitId = 'white_glam'; actions.push('rocking White Fur & Glam'); }
      else if (/\b(vinyl|latex|patent|shiny black|couture)\b/i.test(low)) { act.outfitId = 'vinyl_glam'; actions.push('wearing mirror-shine Vinyl Couture'); }
      else if (/\b(casting black|casting call|agency|bodysuit|leggings)\b/i.test(low)) { act.outfitId = 'casting_black'; actions.push('wearing Casting Call Black'); }
      else if (/\b(denim|jeans|bronze|aviator|sunglasses)\b/i.test(low)) { act.outfitId = 'corset_denim'; actions.push('styling Corset & Denim'); }
      else if (/\b(satin blazer|blazer|ivory|suit|white blazer)\b/i.test(low)) { act.outfitId = 'satin_blazer'; actions.push('wearing the Ivory Satin Model Blazer'); }
      else if (/\b(sundress|pastel|ruffle|pink mini)\b/i.test(low)) { act.outfitId = 'sundress'; actions.push('wearing the Pastel Casting Mini'); }
      else if (/\b(gala|red carpet|evening|gown|abendkleid)\b/i.test(low)) { act.outfitId = 'gala'; actions.push('slipping into the Red Carpet Gala gown'); }
      else if (/\b(sweater|knit|cozy|lounge|pullover|off-duty)\b/i.test(low)) { act.outfitId = 'lounge'; actions.push('getting cozy in Model Off-Duty'); }

      // 6. Hairstyles & Glam Makeup!
      if (/\b(hime|anime\s*hair|japanese\s*cut)\b/i.test(low)) { act.hairOverride = 'hime_cut'; actions.push('styling a sleek Hime layered cut'); }
      else if (/\b(wolf\s*cut|wolf\s*shag|shag)\b/i.test(low)) { act.hairOverride = 'wolf_shag'; actions.push('rocking a feathered Wolf Shag cut'); }
      else if (/\b(french\s*twist|updo|chignon)\b/i.test(low)) { act.hairOverride = 'french_twist'; actions.push('pinning up a Parisian French Twist'); }
      else if (/\b(tiara|high pony|paris hair|y2k hair)\b/i.test(low)) { act.hairOverride = 'y2k_tiara_pony'; actions.push('styling a Y2K Tiara Ponytail'); }
      else if (/\b(punk hair|spikes hair|spiky hair|mohawk|punk spikes)\b/i.test(low)) { act.hairOverride = 'punk_spikes'; actions.push('rocking Punk Alt Spikes'); }
      else if (/\b(blowout|big hair|volume|glam hair)\b/i.test(low)) { act.hairOverride = 'glam_blowout'; actions.push('rocking a Big Glam Blowout'); }
      else if (/\b(ponytail|pferdeschwanz)\b/i.test(low)) { act.hairOverride = 'ponytail'; actions.push('styling a ponytail'); }
      else if (/\b(braid|zöpf)\b/i.test(low)) { act.hairOverride = 'twin_braids'; actions.push('braiding hair'); }
      else if (/\b(bun|dutt)\b/i.test(low)) { act.hairOverride = 'high_bun'; actions.push('tying a chic high bun'); }
      else if (/\b(bob)\b/i.test(low)) { act.hairOverride = 'sleek_bob'; actions.push('rocking a sleek bob'); }
      else if (/\b(long hair|waves|lang.*haar)\b/i.test(low)) { act.hairOverride = 'long_wavy'; actions.push('letting long silky waves down'); }
      else if (/\b(curl|afro|locken)\b/i.test(low)) { act.hairOverride = 'curly_voluminous'; actions.push('showing natural voluminous curls'); }
      else if (/\b(puffs)\b/i.test(low)) { act.hairOverride = 'afro_puffs'; actions.push('styling twin curly puffs'); }

      // 6B. Neck Chokers, Ear-Seated Round Glasses, Classy Bondage, Goth, Cosplay, Country & Cultural Accessories!
      if (/\b(round\s*glass|circle\s*glass|wire\s*glass|harry\s*potter)\b/i.test(low)) { act.accessoryOverride = 'round_glasses'; actions.push('putting on Round Circle Glasses'); }
      else if (/\b(classy\s*bondage|rope\s*harness|silk\s*harness|cuffs)\b/i.test(low)) { act.accessoryOverride = 'classy_bondage'; actions.push('styling the Classy Silk Rope Harness & Cuffs'); }
      else if (/\b(goth\s*cross|round\s*shades|goth\s*pack|emo\s*pack)\b/i.test(low)) { act.accessoryOverride = 'goth_emo_pack'; actions.push('wearing the Goth Cross & Round Shades'); }
      else if (/\b(cat\s*ears|neko|bell\s*collar)\b/i.test(low)) { act.accessoryOverride = 'cosplay_neko'; actions.push('putting on Cosplay Cat Ears & Bell'); }
      else if (/\b(cowboy\s*hat|western\s*hat|turquoise)\b/i.test(low)) { act.accessoryOverride = 'country_hat'; actions.push('putting on the Glam Cowboy Hat'); }
      else if (/\b(cultural\s*crown|heritage\s*crown|kanzashi|maang\s*tikka|floral\s*crown)\b/i.test(low)) { act.accessoryOverride = 'heritage_crown'; actions.push('wearing Cultural Heritage Jewels'); }
      else if (/\b(pearl|gold choker|pearl headband|pearl tiara|perlen)\b/i.test(low)) { act.accessoryOverride = 'pearl_gold_glam'; actions.push('putting on the Pearl Headband & 18K Gold Choker'); }
      else if (/\b(face chain|cheek chain|chains.*collar|veil chain)\b/i.test(low)) { act.accessoryOverride = 'chain_collar'; actions.push('wearing Chains & Face Veil'); }
      else if (/\b(heart choker|o-ring|o ring|collar)\b/i.test(low)) { act.accessoryOverride = 'heart_choker'; actions.push('putting on the Heart O-Ring Choker'); }
      else if (/\b(spik\w*|stud\w*|punk|goth choker|alt choker)\b/i.test(low)) { act.accessoryOverride = 'studded_choker'; actions.push('wearing the Spiked Alt Choker'); }
      else if (/\b(diamond collar|rhinestone choker|tennis choker)\b/i.test(low)) { act.accessoryOverride = 'diamond_collar'; actions.push('wearing the Diamond Collar & Tiara'); }
      else if (/\b(lace choker|velvet choker|cameo|glasses)\b/i.test(low)) { act.accessoryOverride = 'lace_choker'; actions.push('styling Velvet Cameo & Glasses'); }
      else if (/\b(gold chain|body chain|gold goddess)\b/i.test(low)) { act.accessoryOverride = 'gold_goddess'; actions.push('wearing Gold Body Chains'); }
      else if (/\b(pink bow|bunny|pink shades|heart shades)\b/i.test(low)) { act.accessoryOverride = 'y2k_bunny'; actions.push('putting on the Y2K Pink Bow & Shades'); }
      else if (/\b(no jewelry|minimal|bare neck)\b/i.test(low)) { act.accessoryOverride = 'minimal'; actions.push('switching to minimal accessories'); }

      // 6C. Multi-Zone Mouth Shaping Voice/Chat Orders!
      if (!act.mouth) act.mouth = makeEmptyMouthControl();
      if (/\b(open.*wide|open.*mouth|mund\s*auf|say\s*ah)\b/i.test(low)) {
        act.mouth = { center: 0.85, left: 0.25, right: 0.25, width: -0.1, tongue: 0.25 };
        actions.push('opening her mouth wide');
      } else if (/\b(open.*left|left\s*smirk|links.*mund)\b/i.test(low)) {
        act.mouth = { center: 0.25, left: 0.85, right: 0.0, width: 0.25, tongue: 0.1 };
        actions.push('opening the left side of her mouth');
      } else if (/\b(open.*right|right\s*smirk|rechts.*mund)\b/i.test(low)) {
        act.mouth = { center: 0.25, left: 0.0, right: 0.85, width: 0.25, tongue: 0.1 };
        actions.push('opening the right side of her mouth');
      } else if (/\b(tongue|zunge|dila)\b/i.test(low)) {
        act.mouth = { center: 0.65, left: 0.15, right: 0.15, width: -0.1, tongue: 0.95 };
        actions.push('playfully sticking out her tongue');
      } else if (/\b(kiss|pout|kussmund)\b/i.test(low)) {
        act.mouth = { center: 0.12, left: -0.2, right: -0.2, width: -0.82, tongue: 0 };
        actions.push('making a glossy kiss pout');
      } else if (/\b(close.*mouth|mund\s*zu)\b/i.test(low)) {
        act.mouth = makeEmptyMouthControl();
        actions.push('closing her mouth softly');
      }

      if (/\b(smokey|smoky|noir eyes)\b/i.test(low)) {
        act.makeupStyle = 'smokey_noir';
        updateCharacterMakeupTexture(engine, act.profile, 'smokey_noir');
        actions.push('applying Heavy Smokey Eyes makeup');
      } else if (/\b(goth makeup|vamp makeup|black lips)\b/i.test(low)) {
        act.makeupStyle = 'goth_vamp';
        updateCharacterMakeupTexture(engine, act.profile, 'goth_vamp');
        actions.push('applying Extreme Goth Vamp makeup');
      } else if (/\b(cyber makeup|neon liner|graphic liner)\b/i.test(low)) {
        act.makeupStyle = 'cyber_neon';
        updateCharacterMakeupTexture(engine, act.profile, 'cyber_neon');
        actions.push('applying Cyber Neon Graphic Liner');
      } else if (/\b(e-girl|egirl|heavy blush|heart blush)\b/i.test(low)) {
        act.makeupStyle = 'e_girl_blush';
        updateCharacterMakeupTexture(engine, act.profile, 'e_girl_blush');
        actions.push('applying Heavy E-Girl Blush & Hearts');
      } else if (/\b(cut crease|drag makeup|extreme glam)\b/i.test(low)) {
        act.makeupStyle = 'drag_cut_crease';
        updateCharacterMakeupTexture(engine, act.profile, 'drag_cut_crease');
        actions.push('applying Extreme Cut-Crease glam');
      } else if (/\b(euphoria|rhinestone|glitter makeup)\b/i.test(low)) {
        act.makeupStyle = 'glitter_euphoria';
        updateCharacterMakeupTexture(engine, act.profile, 'glitter_euphoria');
        actions.push('applying Euphoria Rhinestone & Glitter makeup');
      } else if (/\b(kabuki|geisha|crimson editorial)\b/i.test(low)) {
        act.makeupStyle = 'geisha_kabuki';
        updateCharacterMakeupTexture(engine, act.profile, 'geisha_kabuki');
        actions.push('applying Crimson Editorial makeup');
      } else if (/\b(grunge|rockstar|kohl|punk makeup)\b/i.test(low)) {
        act.makeupStyle = 'rockstar_smudge';
        updateCharacterMakeupTexture(engine, act.profile, 'rockstar_smudge');
        actions.push('applying Punk Smudged Kohl makeup');
      } else if (/\b(sunset|prism|rainbow makeup)\b/i.test(low)) {
        act.makeupStyle = 'sunset_prism';
        updateCharacterMakeupTexture(engine, act.profile, 'sunset_prism');
        actions.push('applying Neon Sunset Prism makeup');
      } else if (/\b(full glam|glam makeup|doll makeup|cat eye|winged)\b/i.test(low)) {
        act.makeupStyle = 'full_glam';
        updateCharacterMakeupTexture(engine, act.profile, 'full_glam');
        actions.push('applying Full Glam Doll makeup');
      } else if (/\b(editorial|runway makeup|bronze makeup)\b/i.test(low)) {
        act.makeupStyle = 'editorial';
        updateCharacterMakeupTexture(engine, act.profile, 'editorial');
        actions.push('switching to Runway Editorial makeup');
      } else if (/\b(natural makeup|clean casting|no makeup)\b/i.test(low)) {
        act.makeupStyle = 'natural_model';
        updateCharacterMakeupTexture(engine, act.profile, 'natural_model');
        actions.push('switching to Clean Casting makeup');
      }
    });

    if (/\b(soft beauty|beauty light|beauty dish|rim light|photoreal)\b/i.test(low)) {
      applyStudioLighting('soft_beauty');
      actions.push('switching to Soft Beauty rim lighting');
    } else if (/\b(white studio|white backdrop|clean white|casting white)\b/i.test(low)) {
      applyStudioLighting('clean_white');
      actions.push('switching to Clean White Casting lighting');
    } else if (/\b(pink studio|pink glam|pink light)\b/i.test(low)) {
      applyStudioLighting('pink_glam');
      actions.push('switching to Pink Glam lighting');
    }
    if (/\b(wind off|no wind|stop fan|turn off fan)\b/i.test(low)) {
      windModeIdx = 3;
      syncPhysicsToolbarButtons();
      actions.push('turning off the studio wind fan');
    } else if (/\b(strong wind|runway fan|full wind|max wind|hair fan)\b/i.test(low)) {
      windModeIdx = 2;
      syncPhysicsToolbarButtons();
      actions.push('cranking up the Runway Wind Fan');
    } else if (/\b(wind|breeze|fan)\b/i.test(low)) {
      windModeIdx = 1;
      syncPhysicsToolbarButtons();
      actions.push('turning on the Studio Breeze Fan');
    } else if (/\b(golden hour|sunset|warm light)\b/i.test(low)) {
      applyStudioLighting('golden_hour');
      actions.push('switching to Golden Hour lighting');
    } else if (/\b(neon|club|purple light)\b/i.test(low)) {
      applyStudioLighting('neon_couture');
      actions.push('switching to Neon Couture lighting');
    }

    const lead = targets[0];
    let cmdLang = chatLangArg;
    if (/\b(ilonggo|hiligaynon)\b/i.test(low)) cmdLang = 'hil';
    else if (/\b(tagalog|filipino)\b/i.test(low)) cmdLang = 'tl';
    else if (/\b(deutsch|german)\b/i.test(low)) cmdLang = 'de';
    else if (/\b(english|englisch)\b/i.test(low)) cmdLang = 'en';
    let reply = '';
    if (/\b(who are you|introduce|about yourself|where.*from|stell dich vor|erzähl|sino ka|sin-o ka)\b/i.test(low)) {
      lead.emotion = 'happy';
      reply = buildPersonalityLine(lead, 'intro', '', cmdLang);
    } else if (actions.length > 0) {
      const uniq = Array.from(new Set(actions)).slice(0, 3).join(' & ');
      reply = orderedEmotion && actions.length === 1
        ? buildPersonalityLine(lead, 'emotion', orderedEmotion, cmdLang)
        : buildPersonalityLine(lead, 'order_ack', uniq.charAt(0).toUpperCase() + uniq.slice(1), cmdLang);
    } else if (/\b(beautiful|gorgeous|pretty|amazing|cute|hot|love you|awesome|great job|hübsch|schön|wunderschön|toll gemacht|ang ganda|katahum|namit gid|palangga ta ka|mahal kita)\b/i.test(low)) {
      rateActorPerformance(lead, 'praise', 5, cmdLang);
      return;
    } else {
      reply = buildPersonalityLine(lead, 'audition', '', cmdLang);
    }

    audio.playSpark();
    renderControlsDeck();
    speakActorLine(lead, reply, lead.emotion);
  }

  function swapActorCharacter(slotIdx, newChar) {
    const act = actors[slotIdx];
    if (!act || !newChar) return;
    act.charDef = newChar;
    act.profile = createCharacter3dProfile(engine, newChar);
    act.makeupStyle = act.profile.autoMakeup || 'full_glam';
    act.profile.makeupStyle = act.makeupStyle;
    act.emotion = act.profile?.personality?.defaultEmotion || 'happy';
    // Honor EVERY star's authentic 2D portrait, hairstyle, accessories & trait-matched wardrobe — NEVER duplicating clothes already worn on stage!
    act.hairOverride = 'auto';
    act.hairColorId = 'auto';
    act.accessoryOverride = act.profile.autoAccessory || 'auto';
    act.outfitId = pickUniqueOutfitForSlot(
      slotIdx,
      act.profile.autoOutfitId || (act.profile.isFemale ? 'portrait_signature' : 'male_bespoke_navy'),
      Boolean(act.profile.isFemale)
    );
    act.dragPose = makeEmptyDragPose();
    act.mouth = makeEmptyMouthControl();
    act.rag = makeEmptyRagdoll();
    act._recentLines = [];
    act.leashActive = false;
    act.effort = 65;
    act.confidence = 72;
    act.rating = 0;
    pickerOpenForSlot = null;
    if (pickerOverlay) pickerOverlay.style.display = 'none';
    audio.playSpark();
    renderControlsDeck();
    speakActorLine(act, buildPersonalityLine(act, 'intro'), act.emotion);
  }

  // =========================================================================
  // OVERHAULED FULL-ROSTER CAST PICKER (ALL 446+ STARS, FILTERS & SMOOTH SCROLL!)
  // =========================================================================
  function getFilteredPickerCharacters() {
    const basePool = pickerState.onlySpokenLangs ? castPool : CHARACTERS;
    const q = pickerState.query.trim().toLowerCase();
    const regDef = PICKER_REGIONS.find((r) => r.id === pickerState.region);

    let list = basePool.filter((c) => {
      if (pickerState.gender !== 'all') {
        const g = String(c.gender || 'female').toLowerCase();
        if (pickerState.gender === 'female' && g === 'male') return false;
        if (pickerState.gender === 'male' && g !== 'male') return false;
      }
      const hay = `${c.name || ''} ${c.origin || ''} ${c.city || ''} ${c.countryCode || ''} ${c.continent || ''} ${c.role || ''} ${c.archetype || ''} ${c.tagline || ''}`.toLowerCase();
      if (regDef && regDef.re && !regDef.re.test(hay)) return false;
      if (q && !hay.includes(q)) return false;
      return true;
    });

    if (pickerState.sort === 'az') {
      list = [...list].sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    } else if (pickerState.sort === 'region') {
      list = [...list].sort((a, b) => `${a.origin || ''}${a.name || ''}`.localeCompare(`${b.origin || ''}${b.name || ''}`));
    }
    return list;
  }

  function updateCastPickerGridOnly() {
    if (!pickerOverlay || pickerOpenForSlot === null) return;
    const gridEl = pickerOverlay.querySelector('#cs3d-picker-grid');
    const countEl = pickerOverlay.querySelector('#cs3d-picker-count');
    if (!gridEl) return;
    const list = getFilteredPickerCharacters();
    if (countEl) {
      countEl.textContent = `Showing ${list.length} of ${CHARACTERS.length} Total Stars`;
    }
    if (list.length === 0) {
      gridEl.innerHTML = `<div class="dim" style="grid-column:1/-1;text-align:center;padding:32px;font-size:0.9rem;">No stars matched your current filters. Try switching Region or clearing the search box!</div>`;
      return;
    }
    gridEl.innerHTML = list
      .map((c) => {
        const gIcon = String(c.gender || 'female').toLowerCase() === 'male' ? '♂' : '♀';
        return `
          <button type="button" class="mini-card row" data-cs3d-pick-char="${esc(c.id)}" style="gap:8px;align-items:center;padding:6px 8px;cursor:pointer;text-align:left;border-color:rgba(240,184,91,0.32);background:rgba(24,14,38,0.86);">
            <img src="${esc(c.portrait || '')}" alt="${esc(c.name)}" loading="lazy" decoding="async" style="width:42px;height:42px;border-radius:8px;object-fit:cover;flex-shrink:0;background:#1e132d;" onerror="this.style.visibility='hidden'" />
            <div style="min-width:0;flex:1;">
              <div style="font-size:0.75rem;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.flag || '')} ${esc(c.name)} <span style="opacity:0.65;font-size:0.66rem;">${gIcon}</span></div>
              <div style="font-size:0.63rem;color:#fde68a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.origin || c.continent || 'International')}</div>
              <div class="dim" style="font-size:0.60rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.role || c.archetype || '')}</div>
            </div>
          </button>`;
      })
      .join('');
  }

  function openCastPicker(slotIdx) {
    pickerOpenForSlot = slotIdx;
    closeContextMenu();
    if (!pickerOverlay) return;
    pickerOverlay.style.display = 'flex';
    pickerOverlay.innerHTML = `
      <!-- Sticky Non-Re-Rendering Header & Multi-Filters -->
      <div class="between" style="gap:8px;flex-wrap:wrap;flex-shrink:0;">
        <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
          <strong style="color:#fde047;font-size:0.96rem;">🎭 Cast Selection — Slot ${slotIdx + 1}</strong>
          <span class="tag tag-emerald" id="cs3d-picker-count">Showing ${CHARACTERS.length} of ${CHARACTERS.length} Total Stars</span>
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap;">
          <input type="text" id="cs3d-picker-search" value="${esc(pickerState.query)}" placeholder="Search name, country, city, role..." style="padding:6px 10px;border-radius:8px;border:1px solid rgba(250,204,21,0.55);background:#120a20;color:#fff;font-size:0.80rem;width:240px;" />
          <select id="cs3d-picker-sort" style="padding:5px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.25);background:#120a20;color:#fff;font-size:0.74rem;">
            <option value="featured" ${pickerState.sort === 'featured' ? 'selected' : ''}>Sort: Featured</option>
            <option value="az" ${pickerState.sort === 'az' ? 'selected' : ''}>Sort: A → Z</option>
            <option value="region" ${pickerState.sort === 'region' ? 'selected' : ''}>Sort: Country / Origin</option>
          </select>
          <button type="button" class="btn btn-gold btn-xs" id="cs3d-picker-rand">🎲 Random</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-picker-close">✕ Close</button>
        </div>
      </div>

      <!-- Gender + Scope + Region Filter Chips -->
      <div class="row" style="gap:5px;flex-wrap:wrap;flex-shrink:0;align-items:center;padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.12);">
        <button type="button" class="btn ${!pickerState.onlySpokenLangs ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-p-scope="all">🌍 Full Roster (${CHARACTERS.length})</button>
        <button type="button" class="btn ${pickerState.onlySpokenLangs ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-p-scope="lang">🌐 Spoken Languages (${castPool.length})</button>
        <span style="opacity:0.35;">|</span>
        <button type="button" class="btn ${pickerState.gender === 'all' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cs3d-p-gender="all">All Genders</button>
        <button type="button" class="btn ${pickerState.gender === 'female' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cs3d-p-gender="female">♀ Female</button>
        <button type="button" class="btn ${pickerState.gender === 'male' ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cs3d-p-gender="male">♂ Male</button>
        <span style="opacity:0.35;">|</span>
        ${PICKER_REGIONS.map(
          (r) => `<button type="button" class="btn ${pickerState.region === r.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-p-region="${r.id}">${r.label}</button>`
        ).join('')}
      </div>

      <!-- Smooth Independently Scrollable Full Grid (ZERO 60-item cap!) -->
      <div id="cs3d-picker-grid" style="flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));gap:8px;align-content:start;padding-right:4px;"></div>
    `;

    updateCastPickerGridOnly();

    const inp = pickerOverlay.querySelector('#cs3d-picker-search');
    if (inp) {
      inp.focus();
      inp.addEventListener('input', (ev) => {
        pickerState.query = ev.target.value || '';
        updateCastPickerGridOnly();
      });
    }
    const sortSel = pickerOverlay.querySelector('#cs3d-picker-sort');
    if (sortSel) {
      sortSel.addEventListener('change', (ev) => {
        pickerState.sort = ev.target.value || 'featured';
        updateCastPickerGridOnly();
      });
    }
  }

  // =========================================================================
  // CUSTOM DIRECTOR RIGHT-CLICK CONTEXT MENU (BLOCKS BROWSER MENU!)
  // =========================================================================
  function openContextMenu(clientX, clientY, { actorIdx = null, part = null, floorHit = null } = {}) {
    if (!ctxMenuEl || !stageWrap) return;
    if (actorIdx !== null && actorIdx >= 0) {
      selectedSlot = actorIdx;
      renderControlsDeck();
    }
    const act = actors[selectedSlot] || actors[0];
    const rect = stageWrap.getBoundingClientRect();
    let mx = clientX - rect.left;
    let my = clientY - rect.top;
    mx = clamp(mx, 8, Math.max(10, rect.width - 278));
    my = clamp(my, 8, Math.max(10, rect.height - 355));

    ctxMenuState = { x: mx, y: my, actorIdx: selectedSlot, part, floorHit };
    const first = act.charDef.name.split(' ')[0];
    const partNote = part ? ` · ${HANDLE_LABELS[part] || part}` : '';

    ctxMenuEl.style.left = `${Math.round(mx)}px`;
    ctxMenuEl.style.top = `${Math.round(my)}px`;
    ctxMenuEl.style.display = 'block';
    ctxMenuEl.innerHTML = `
      <div class="between" style="padding:2px 4px 6px;border-bottom:1px solid rgba(250,204,21,0.28);margin-bottom:6px;">
        <strong style="font-size:0.74rem;color:#fde047;">🎬 ${esc(first)}${esc(partNote)}</strong>
        <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="close" style="padding:1px 6px;">✕</button>
      </div>
      <div class="stack" style="gap:4px;">
        <button type="button" class="btn btn-primary btn-xs" data-cs3d-ctx="give_line" style="justify-content:flex-start;">🗣️ Give Exact Line to Say...</button>
        <button type="button" class="btn btn-gold btn-xs" data-cs3d-ctx="audition" style="justify-content:flex-start;">🎙️ Speak Audition Line (Lip-Sync)</button>
        <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="undo" style="justify-content:flex-start;${undoStack.length ? '' : 'opacity:0.5;'}">↩️ Undo Last Move (Ctrl+Z)</button>

        <div style="font-size:0.62rem;color:#cbd5e1;font-weight:800;margin-top:3px;">🎭 SET EMOTION:</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">
          ${STUDIO_EMOTIONS.map(
            (e) => `<button type="button" class="btn ${act.emotion === e.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-ctx-emo="${e.id}" title="${esc(e.label)}" style="padding:3px 4px;justify-content:center;">${e.icon} ${esc(e.label)}</button>`
          ).join('')}
        </div>

        <div style="font-size:0.62rem;color:#cbd5e1;font-weight:800;margin-top:3px;">⭐ DIRECTOR COACHING:</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">
          <button type="button" class="btn btn-emerald btn-xs" data-cs3d-ctx="praise" style="justify-content:center;">🌟 Praise</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="push" style="justify-content:center;">🔥 Push</button>
          <button type="button" class="btn btn-danger btn-xs" data-cs3d-ctx="scold" style="justify-content:center;">😤 Scold</button>
        </div>

        <div style="font-size:0.62rem;color:#cbd5e1;font-weight:800;margin-top:3px;">🎬 STAGE, TABLE POSES & LEASH:</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          ${floorHit ? `<button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="walk_here" style="justify-content:flex-start;">🚶 Walk Here</button>` : ''}
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="kneel_hands_head" style="justify-content:flex-start;">👑 Kneel Poise</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="stool_pose" style="justify-content:flex-start;">🪑 Stool Glam</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="runway_arch" style="justify-content:flex-start;">💃 Runway Arch</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="diva_lounge" style="justify-content:flex-start;">🛋️ Diva Lounge</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="bend_over" style="justify-content:flex-start;">🍑 Bend Over</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="table_lean" style="justify-content:flex-start;">🪞 Lean Table</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="table_side" style="justify-content:flex-start;">💃 Table: Side</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="table_back" style="justify-content:flex-start;">🛌 Table: Back</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="table_front" style="justify-content:flex-start;">🌺 Table: Front</button>
          <button type="button" class="btn ${act.leashActive ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-ctx="toggle_leash" style="justify-content:flex-start;">⛓️ ${act.leashActive ? 'Unclip Leash' : 'Collar Leash'}</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="crawl" style="justify-content:flex-start;">🐾 Crawl (4s)</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="kneel" style="justify-content:flex-start;">🧎 Kneel</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="ragdoll_flop" style="justify-content:flex-start;">💥 Ragdoll Flop</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="couch" style="justify-content:flex-start;">🛋️ Sit Couch</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="closeup" style="justify-content:flex-start;">✨ Close-Up</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="reset_limbs" style="justify-content:flex-start;">♻️ Reset Pose</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-ctx="swap_cast" style="justify-content:flex-start;">🔄 Swap Star</button>
        </div>
      </div>
    `;
  }

  function renderControlsDeck() {
    if (!controlsDeck) return;
    const act = actors[selectedSlot] || actors[0];
    const curHair = act.hairOverride === 'auto' ? `Auto (${act.profile?.hairstyle || 'styled'})` : act.hairOverride;
    const isMaleAct = act.profile && !act.profile.isFemale;
    const groomList = isMaleAct ? STUDIO_MALE_GROOMING : STUDIO_MAKEUP_STYLES;
    const outfitList = isMaleAct ? STUDIO_MALE_OUTFITS : STUDIO_SFW_OUTFITS;
    const accList = isMaleAct ? STUDIO_MALE_ACCESSORIES : STUDIO_ACCESSORIES;
    const curGroom = act.makeupStyle || (isMaleAct ? 'designer_stubble' : 'full_glam');
    const wm = STUDIO_WIND_MODES[windModeIdx] || STUDIO_WIND_MODES[1];
    const tabs = [
      { id: 'direct', label: '🎭 Direct & Rate' },
      { id: 'poses', label: '💃 Poses & Spots' },
      { id: 'style', label: isMaleAct ? '👔 Menswear & Style' : '👗 Wardrobe & Style' },
      { id: 'mouth', label: '💋 Face & Mouth' },
      { id: 'stage', label: '🎥 Lighting & FX' }
    ];

    let tabBody = '';
    if (activeDirectorTab === 'direct') {
      tabBody = `
        <div class="stack" style="gap:6px;padding:8px 10px;border-radius:10px;background:rgba(20,12,34,0.88);border:1px solid rgba(250,204,21,0.28);">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <form id="cs3d-chat-form" class="row" style="flex:1.1;min-width:220px;gap:5px;align-items:center;flex-wrap:nowrap;">
              <input type="text" id="cs3d-chat-input" autocomplete="off" placeholder="Order or talk (DE/EN, e.g. 'Kneel', 'Sit on couch', 'Stell dich vor')..." style="flex:1;min-width:110px;padding:5px 9px;border-radius:8px;border:1px solid rgba(250,204,21,0.45);background:#10081c;color:#fff;font-size:0.74rem;" />
              ${hasSpeechRec ? `<button type="button" class="btn btn-ghost btn-xs" id="cs3d-mic-btn" title="Speak Order via Mic">🎤</button>` : ''}
              <button type="submit" class="btn btn-gold btn-xs" id="cs3d-chat-send">🗣️ Order</button>
            </form>
            <form id="cs3d-say-form" class="row" style="flex:1.1;min-width:220px;gap:5px;align-items:center;flex-wrap:nowrap;">
              <input type="text" id="cs3d-say-input" autocomplete="off" placeholder="Exact line to speak aloud with lip-sync..." style="flex:1;min-width:110px;padding:5px 9px;border-radius:8px;border:1px solid rgba(244,114,182,0.52);background:#160924;color:#fff;font-size:0.74rem;" />
              <select id="cs3d-say-emo" aria-label="Line Emotion" style="padding:5px 6px;border-radius:8px;border:1px solid rgba(244,114,182,0.45);background:#160924;color:#fef08a;font-size:0.72rem;">
                ${STUDIO_EMOTIONS.map((e) => `<option value="${e.id}" ${act.emotion === e.id ? 'selected' : ''}>${e.icon} ${esc(e.label)}</option>`).join('')}
              </select>
              <button type="submit" class="btn btn-primary btn-xs" id="cs3d-say-btn">🎭 Say</button>
            </form>
          </div>

          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-primary btn-xs" id="cs3d-audition-line">🎙️ Audition [A]</button>
            <span style="opacity:0.30;">|</span>
            <span class="dim" style="font-size:0.64rem;font-weight:800;">⭐ RATE:</span>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-rate="1">1★</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-rate="2">2★</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-rate="3">3★</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-rate="4">4★</button>
            <button type="button" class="btn btn-gold btn-xs" data-cs3d-rate="5">5★</button>
            <span style="opacity:0.30;">|</span>
            <button type="button" class="btn btn-emerald btn-xs" data-cs3d-coach="praise">🌟 Praise</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-coach="push">🔥 Push</button>
            <button type="button" class="btn btn-danger btn-xs" data-cs3d-coach="scold">😤 Scold</button>
          </div>

          <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.64rem;font-weight:800;">🎭 EMOTION:</span>
            ${STUDIO_EMOTIONS.map(
              (e) => `<button type="button" class="btn ${act.emotion === e.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-emotion="${e.id}">${e.icon} ${esc(e.label)}</button>`
            ).join('')}
          </div>

          <div id="cs3d-chat-log" style="display:${chatLog.length ? 'block' : 'none'};max-height:48px;overflow-y:auto;font-size:0.69rem;line-height:1.35;color:#e9d5ff;padding-top:3px;border-top:1px solid rgba(255,255,255,0.08);">
            ${chatLog.map((m) => `<div><strong style="color:#fde047;">${esc(m.speaker)}:</strong> ${esc(m.text)}</div>`).join('')}
          </div>
        </div>`;
    } else if (activeDirectorTab === 'poses') {
      tabBody = `
        <div class="stack" style="gap:6px;padding:8px 10px;border-radius:10px;background:rgba(18,12,32,0.88);border:1px solid rgba(255,255,255,0.14);">
          <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.64rem;font-weight:800;">🚶 STAGE SPOT:</span>
            ${STUDIO_SPOTS.map((sp) => `<button type="button" class="btn btn-ghost btn-xs" data-cs3d-spot="${sp.id}">${sp.icon} ${esc(sp.label)}</button>`).join('')}
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="-0.6">↺</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="face">👀 Face Cam</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="0.6">↻</button>
          </div>
          <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.64rem;font-weight:800;">💃 POSE (${STUDIO_POSES.length}):</span>
            ${STUDIO_POSES.map(
              (p) => `<button type="button" class="btn ${act.pose === p.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-pose="${p.id}">${p.icon} ${esc(p.label)}</button>`
            ).join('')}
          </div>
        </div>`;
    } else if (activeDirectorTab === 'style') {
      const hairList = isMaleAct ? STUDIO_MALE_HAIRSTYLES : STUDIO_HAIRSTYLES;
      const curHairColor = act.hairColorId || 'auto';
      tabBody = `
        <div class="stack" style="gap:5px;padding:7px 9px;border-radius:10px;background:rgba(18,12,32,0.88);border:1px solid ${isMaleAct ? 'rgba(96,165,250,0.32)' : 'rgba(244,114,182,0.26)'};">
          <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.63rem;font-weight:800;">${isMaleAct ? '🪒 GROOMING:' : `💄 MAKEUP (${groomList.length}):`}</span>
            ${groomList.map(
              (mk) => `<button type="button" class="btn ${curGroom === mk.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-makeup="${mk.id}">${mk.icon} ${esc(mk.label)}</button>`
            ).join('')}
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.63rem;font-weight:800;">${isMaleAct ? '💈 HAIR:' : `💇 HAIR (${hairList.length - 1}):`}</span>
            <select id="cs3d-hair-select" aria-label="Select 3D Hairstyle" style="padding:3px 7px;border-radius:7px;border:1px solid rgba(244,114,182,0.48);background:#150a24;color:#fef08a;font-size:0.70rem;max-width:225px;">
              ${hairList.map(
                (h) => `<option value="${esc(h.id)}" ${(act.hairOverride || 'auto') === h.id ? 'selected' : ''}>${esc(h.id === 'auto' ? `Auto (${act.profile?.hairstyle || 'styled'})` : h.label)}</option>`
              ).join('')}
            </select>
            <button type="button" class="btn btn-primary btn-xs" id="cs3d-cycle-hair" title="Cycle to next 3D hairstyle">⏭️ Next Hair</button>
            <span style="opacity:0.28;">|</span>
            <span class="dim" style="font-size:0.63rem;font-weight:800;">🎨 COLOR (${STUDIO_HAIR_COLORS.length}):</span>
            ${STUDIO_HAIR_COLORS.map(
              (hc) => `<button type="button" data-cs3d-hair-color="${hc.id}" title="${esc(hc.label)}" aria-label="Hair Color: ${esc(hc.label)}" style="width:18px;height:18px;border-radius:999px;padding:0;cursor:pointer;background:${hc.swatch};border:${curHairColor === hc.id ? '2.5px solid #facc15' : '1.5px solid rgba(255,255,255,0.42)'};box-shadow:${curHairColor === hc.id ? '0 0 8px #facc15' : 'none'};flex-shrink:0;"></button>`
            ).join('')}
          </div>
          <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center;max-height:76px;overflow-y:auto;padding-right:3px;">
            <span class="dim" style="font-size:0.63rem;font-weight:800;">${isMaleAct ? `👔 OUTFITS (${outfitList.length}):` : `👗 COUTURE (${outfitList.length}):`}</span>
            ${outfitList.map(
              (o) => `<button type="button" class="btn ${act.outfitId === o.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cs3d-outfit="${o.id}" title="${esc(o.desc)}">${o.icon} ${esc(o.label)}</button>`
            ).join('')}
          </div>
          <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center;max-height:54px;overflow-y:auto;padding-right:3px;">
            <span class="dim" style="font-size:0.63rem;font-weight:800;">${isMaleAct ? `⌚ ACCESSORIES (${accList.length}):` : `⛓️ ACCESSORIES (${accList.length}):`}</span>
            ${accList.map(
              (ac) => `<button type="button" class="btn ${(act.accessoryOverride || 'auto') === ac.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-acc="${ac.id}" title="${esc(ac.desc)}">${ac.icon} ${esc(ac.label)}</button>`
            ).join('')}
          </div>
        </div>`;
    } else if (activeDirectorTab === 'mouth') {
      tabBody = `
        <div class="stack" style="gap:6px;padding:8px 10px;border-radius:10px;background:rgba(30,12,34,0.88);border:1px solid rgba(244,114,182,0.32);">
          <div class="row" style="gap:4px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.64rem;font-weight:800;">✨ EXPRESSION & MOUTH PRESETS:</span>
            <button type="button" class="btn btn-primary btn-xs" data-cs3d-mouth-preset="bliss_tongue">😌 Closed + Tongue</button>
            <button type="button" class="btn btn-primary btn-xs" data-cs3d-mouth-preset="upward_gasp">🥺 Upward Gasp</button>
            <button type="button" class="btn btn-primary btn-xs" data-cs3d-mouth-preset="pleading_gaze">🥹 Pleading Gaze</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-mouth-preset="tongue">😛 Full Tongue</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-mouth-preset="wide">😮 Wide Open</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-mouth-preset="left">😏 Left Open</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-mouth-preset="right">😉 Right Open</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-mouth-preset="pout">💋 Kiss Pout</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-mouth-preset="closed">♻️ Reset</button>
          </div>
          <div class="row" style="gap:9px;flex-wrap:wrap;align-items:center;">
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fbcfe8;">Open
              <input type="range" min="0" max="100" value="${Math.round((act.mouth?.center || 0) * 100)}" data-cs3d-mouth-slider="center" style="width:68px;accent-color:#f472b6;" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fbcfe8;">Left
              <input type="range" min="-50" max="100" value="${Math.round((act.mouth?.left || 0) * 100)}" data-cs3d-mouth-slider="left" style="width:62px;accent-color:#f472b6;" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fbcfe8;">Right
              <input type="range" min="-50" max="100" value="${Math.round((act.mouth?.right || 0) * 100)}" data-cs3d-mouth-slider="right" style="width:62px;accent-color:#f472b6;" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fbcfe8;">Pout↔Wide
              <input type="range" min="-85" max="100" value="${Math.round((act.mouth?.width || 0) * 100)}" data-cs3d-mouth-slider="width" style="width:66px;accent-color:#facc15;" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fbcfe8;">Tongue
              <input type="range" min="0" max="100" value="${Math.round((act.mouth?.tongue || 0) * 100)}" data-cs3d-mouth-slider="tongue" style="width:68px;accent-color:#fb7185;" />
            </label>
          </div>
          <div class="row" style="gap:9px;flex-wrap:wrap;align-items:center;padding-top:3px;border-top:1px solid rgba(255,255,255,0.08);">
            <span class="dim" style="font-size:0.63rem;font-weight:800;">👁️ EYES & BLUSH:</span>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fde68a;">Gaze ↓↑
              <input type="range" min="-100" max="100" value="${Math.round((act.mouth?.gazeY || 0) * 100)}" data-cs3d-mouth-slider="gazeY" style="width:70px;accent-color:#facc15;" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fde68a;">Gaze ←→
              <input type="range" min="-100" max="100" value="${Math.round((act.mouth?.gazeX || 0) * 100)}" data-cs3d-mouth-slider="gazeX" style="width:64px;accent-color:#facc15;" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fde68a;">Eye Close
              <input type="range" min="0" max="100" value="${Math.round((act.mouth?.eyeClose || 0) * 100)}" data-cs3d-mouth-slider="eyeClose" style="width:68px;accent-color:#c084fc;" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fde68a;">Brow Furrow
              <input type="range" min="-100" max="100" value="${Math.round((act.mouth?.browFurrow || 0) * 100)}" data-cs3d-mouth-slider="browFurrow" style="width:68px;accent-color:#c084fc;" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.65rem;color:#fbcfe8;">Cheek Blush
              <input type="range" min="0" max="100" value="${Math.round((act.mouth?.blush || 0) * 100)}" data-cs3d-mouth-slider="blush" style="width:68px;accent-color:#fb7185;" />
            </label>
          </div>
        </div>`;
    } else {
      tabBody = `
        <div class="stack" style="gap:6px;padding:8px 10px;border-radius:10px;background:rgba(18,12,32,0.88);border:1px solid rgba(167,139,250,0.32);">
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.64rem;font-weight:800;">💡 LIGHTING:</span>
            ${Object.values(STUDIO_LIGHTING_MODES).map(
              (lm) => `<button type="button" class="btn ${lm.id === lightingModeId ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cs3d-light="${lm.id}">${lm.icon} ${esc(lm.label)}</button>`
            ).join('')}
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
            <span class="dim" style="font-size:0.64rem;font-weight:800;">🌪️ PHYSICS & STUDIO:</span>
            <button type="button" class="btn ${wm.strength > 0 ? 'btn-primary' : 'btn-ghost'} btn-xs" id="cs3d-wind-btn">${wm.icon} ${esc(wm.label)}</button>
            <button type="button" class="btn ${ragdollMode === 'loose' ? 'btn-primary' : 'btn-ghost'} btn-xs" id="cs3d-ragdoll-mode">${ragdollMode === 'loose' ? '🤸 Ragdoll: LOOSE' : '🤸 Ragdoll: Balanced'}</button>
            <button type="button" class="btn btn-ghost btn-xs" id="cs3d-ragdoll-flop">💥 Ragdoll Flop</button>
            <button type="button" class="btn btn-ghost btn-xs" id="cs3d-gravity-hop">⬆️ Gravity Hop</button>
            <button type="button" class="btn ${act.leashActive ? 'btn-gold' : 'btn-ghost'} btn-xs" id="cs3d-leash-btn-stage">${act.leashActive ? '⛓️ Leash: ON' : '⛓️ Collar Leash: OFF'}</button>
            <button type="button" class="btn ${autoOrbit ? 'btn-gold' : 'btn-ghost'} btn-xs" id="cs3d-orbit-btn">🔄 Auto-Orbit</button>
            <button type="button" class="btn btn-ghost btn-xs" id="cs3d-reset-limbs">♻️ Reset Limbs/Mouth</button>
            <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="Everyone wave and smile!">🌟 Order All 3</button>
          </div>
        </div>`;
    }

    controlsDeck.innerHTML = `
      <!-- Compact 3-Star Cast Strip -->
      <div class="row" style="gap:6px;flex-wrap:wrap;align-items:stretch;">
        ${actors
          .map((a, i) => {
            const isSel = i === selectedSlot;
            const emoObj = STUDIO_EMOTIONS.find((e) => e.id === a.emotion);
            const starStr = a.rating > 0 ? '★'.repeat(a.rating) : '—';
            return `
              <div class="mini-card row" data-cs3d-select-slot="${i}" style="flex:1;min-width:195px;gap:7px;align-items:center;padding:5px 8px;cursor:pointer;border-color:${isSel ? '#facc15' : 'rgba(255,255,255,0.14)'};background:${isSel ? 'rgba(66,32,68,0.88)' : 'rgba(20,12,32,0.74)'};box-shadow:${isSel ? '0 0 12px rgba(250,204,21,0.28)' : 'none'};">
                <img src="${esc(a.charDef.portrait || '')}" alt="${esc(a.charDef.name)}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;border:1.5px solid ${isSel ? '#fde047' : 'rgba(255,255,255,0.18)'};" onerror="this.style.visibility='hidden'" />
                <div style="flex:1;min-width:0;">
                  <div style="font-size:0.75rem;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isSel ? '⭐ ' : ''}${esc(a.charDef.flag || '')} ${esc(a.charDef.name)}</div>
                  <div class="dim" style="font-size:0.60rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${emoObj?.icon || '😊'} ${esc(emoObj?.label || a.emotion)} · 🔥 ${a.effort}% · <span style="color:#facc15;">${starStr}</span></div>
                </div>
                <button type="button" class="btn btn-ghost btn-xs" data-cs3d-swap-slot="${i}" title="Swap Cast (${CHARACTERS.length} Stars)">🔄</button>
              </div>`;
          })
          .join('')}
        <button type="button" class="btn btn-primary btn-xs" id="cs3d-rand-trio" style="min-width:74px;" title="Shuffle 3 Random Stars">🎲 Trio</button>
      </div>

      <!-- Clean 5-Tab Navigation Bar -->
      <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
        ${tabs.map(
          (tb) => `<button type="button" class="btn ${activeDirectorTab === tb.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-tab="${tb.id}" style="font-weight:800;padding:5px 10px;">${tb.label}</button>`
        ).join('')}
      </div>

      <!-- Focused Active Tab Panel -->
      ${tabBody}
    `;
  }

  renderControlsDeck();
  syncPhysicsToolbarButtons();

  // =========================================================================
  // DIRECT 3D 18-POINT COUPLED RAGDOLL GRAB-AND-PULL + 3D COLLAR LEASH DRAG!
  // =========================================================================
  let pointerState = null;

  function findHitLeashHandle(clientX, clientY) {
    const rect = glCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    const px = ((clientX - rect.left) / rect.width) * glCanvas.width;
    const py = ((clientY - rect.top) / rect.height) * glCanvas.height;
    const hitR = Math.max(26, (glCanvas.width / 1000) * 32);
    let bestIdx = -1;
    let bestD = hitR;
    actors.forEach((a, idx) => {
      if (!a.leashActive || !a.leashEnd) return;
      const proj = engine.project(a.leashEnd.x, a.leashEnd.y, a.leashEnd.z);
      if (!proj) return;
      const d = Math.hypot(proj.x - px, proj.y - py);
      if (d < bestD) {
        bestD = d;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }

  function findHitBodyHandle(clientX, clientY) {
    const rect = glCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const px = ((clientX - rect.left) / rect.width) * glCanvas.width;
    const py = ((clientY - rect.top) / rect.height) * glCanvas.height;
    const hitR = Math.max(20, (glCanvas.width / 1000) * 24);

    const order = [selectedSlot, ...actors.map((_, i) => i).filter((i) => i !== selectedSlot)];
    let best = null;
    let bestD = hitR;

    for (const idx of order) {
      const a = actors[idx];
      if (!a?.lastHandles) continue;
      for (const pk of HANDLE_KEYS) {
        const w = a.lastHandles[pk];
        if (!w) continue;
        const proj = engine.project(w[0], pk === 'head' ? w[1] + 0.115 : w[1], w[2]);
        if (!proj) continue;
        const d = Math.hypot(proj.x - px, proj.y - py);
        if (d < bestD) {
          bestD = d;
          best = { actorIdx: idx, part: pk };
        }
      }
      if (best && idx === selectedSlot) break;
    }
    return best;
  }

  function findHitActor(clientX, clientY) {
    const rect = glCanvas.getBoundingClientRect();
    const px = ((clientX - rect.left) / Math.max(1, rect.width)) * glCanvas.width;
    const py = ((clientY - rect.top) / Math.max(1, rect.height)) * glCanvas.height;
    let picked = -1;
    let bestD = 64;
    actors.forEach((a, i) => {
      const pTop = engine.project(a.x, a.y + ((a.pose === 'seated' || a.pose === 'couch_lounge') ? 1.15 : a.pose === 'kneel' ? 1.08 : 1.55), a.z);
      const pMid = engine.project(a.x, a.y + ((a.pose === 'seated' || a.pose === 'couch_lounge') ? 0.72 : a.pose === 'kneel' ? 0.64 : 0.95), a.z);
      [pTop, pMid].forEach((pt) => {
        if (!pt) return;
        const d = Math.hypot(pt.x - px, pt.y - py);
        if (d < bestD) {
          bestD = d;
          picked = i;
        }
      });
    });
    return picked;
  }

  // BLOCK DEFAULT BROWSER RIGHT-CLICK CONTEXT MENU -> OPEN CUSTOM DIRECTOR MENU!
  const onStageContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (pickerOpenForSlot !== null) return;
    const hitHandle = findHitBodyHandle(e.clientX, e.clientY);
    const hitActor = hitHandle ? hitHandle.actorIdx : findHitActor(e.clientX, e.clientY);
    const eye = getCameraEye();
    const floorHit = screenToFloorPoint(glCanvas, e.clientX, e.clientY, eye, [cam.targetX, cam.targetY, cam.targetZ], 48, 0);
    audio.playClick();
    openContextMenu(e.clientX, e.clientY, {
      actorIdx: hitActor >= 0 ? hitActor : null,
      part: hitHandle?.part || null,
      floorHit
    });
  };
  stageWrap.addEventListener('contextmenu', onStageContextMenu);

  const onCanvasDown = (e) => {
    if (pickerOpenForSlot !== null) return;
    if (e.button === 2) return; // Handled by custom right-click context menu!
    closeContextMenu();
    e.preventDefault();
    const hitLeash = findHitLeashHandle(e.clientX, e.clientY);
    if (hitLeash >= 0) {
      const preDragSnap = captureStudioSnapshot(`Leash Pull (${actors[hitLeash].charDef.name.split(' ')[0]})`);
      selectedSlot = hitLeash;
      autoOrbit = false;
      glCanvas.style.cursor = 'grabbing';
      pointerState = {
        id: e.pointerId,
        mode: 'drag_leash',
        actorIdx: hitLeash,
        preDragSnap,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        velX: 0,
        velY: 0,
        moved: false
      };
      setSubtitle(`⛓️ Pulling ${actors[hitLeash].charDef.name.split(' ')[0]} by the Collar Leash! Drag across floor or hold Shift to raise/lower!`);
      syncPhysicsToolbarButtons();
      renderControlsDeck();
      try { glCanvas.setPointerCapture(e.pointerId); } catch {}
      return;
    }

    const hitHandle = showHandles ? findHitBodyHandle(e.clientX, e.clientY) : null;
    if (hitHandle) {
      const preDragSnap = captureStudioSnapshot(`Drag ${HANDLE_LABELS[hitHandle.part] || hitHandle.part}`);
      selectedSlot = hitHandle.actorIdx;
      autoOrbit = false;
      glCanvas.style.cursor = 'grabbing';
      // Grabbing the Collar O-Ring directly clips & grabs the 3D Collar Leash instantly!
      if (hitHandle.part === 'collar') {
        const act = actors[hitHandle.actorIdx];
        if (!act.leashActive) setActorLeash(act, true, { announce: false, skipUndo: true });
        pointerState = {
          id: e.pointerId,
          mode: 'drag_leash',
          actorIdx: hitHandle.actorIdx,
          preDragSnap,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          velX: 0,
          velY: 0,
          moved: false
        };
        setSubtitle(`⛓️ Grabbed ${act.charDef.name.split(' ')[0]}'s Collar — pull anywhere to lead with the 3D leash!`);
      } else {
        pointerState = {
          id: e.pointerId,
          mode: 'drag_part',
          actorIdx: hitHandle.actorIdx,
          part: hitHandle.part,
          preDragSnap,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          velX: 0,
          velY: 0,
          moved: false
        };
        setSubtitle(`🤸 Ragdoll-grabbed ${actors[hitHandle.actorIdx].charDef.name.split(' ')[0]}'s ${HANDLE_LABELS[hitHandle.part] || hitHandle.part} — pull, swing or lift!`);
      }
      syncPhysicsToolbarButtons();
      renderControlsDeck();
    } else {
      glCanvas.style.cursor = 'grabbing';
      pointerState = {
        id: e.pointerId,
        mode: 'orbit',
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        velX: 0,
        velY: 0,
        moved: false
      };
    }
    try { glCanvas.setPointerCapture(e.pointerId); } catch {}
  };

  const onCanvasMove = (e) => {
    if (!pointerState) {
      if (pickerOpenForSlot === null) {
        hoveredLeashIdx = findHitLeashHandle(e.clientX, e.clientY);
        hoveredHandle = hoveredLeashIdx >= 0 ? null : (showHandles ? findHitBodyHandle(e.clientX, e.clientY) : null);
        glCanvas.style.cursor = (hoveredLeashIdx >= 0 || hoveredHandle) ? 'pointer' : 'grab';
      }
      return;
    }
    if (e.pointerId !== pointerState.id) return;
    const dx = e.clientX - pointerState.lastX;
    const dy = e.clientY - pointerState.lastY;
    pointerState.velX = (pointerState.velX || 0) * 0.55 + dx * 0.45;
    pointerState.velY = (pointerState.velY || 0) * 0.55 + dy * 0.45;
    if (Math.hypot(e.clientX - pointerState.startX, e.clientY - pointerState.startY) > 4) {
      pointerState.moved = true;
      autoOrbit = false;
    }

    if (pointerState.mode === 'drag_leash' && pointerState.moved) {
      const act = actors[pointerState.actorIdx];
      if (act && act.leashEnd) {
        if (e.shiftKey) {
          act.leashEnd.y = clamp(act.leashEnd.y - dy * 0.011, 0.22, 2.10);
        } else {
          const eye = getCameraEye();
          const hit = screenToFloorPoint(glCanvas, e.clientX, e.clientY, eye, [cam.targetX, cam.targetY, cam.targetZ], 48, act.leashEnd.y);
          if (hit) {
            act.leashEnd.x = clamp(hit.x, -3.7, 3.7);
            act.leashEnd.z = clamp(hit.z, -2.2, 2.75);
          } else {
            const cosC = Math.cos(cam.yaw), sinC = Math.sin(cam.yaw);
            act.leashEnd.x = clamp(act.leashEnd.x + (cosC * dx + sinC * dy) * 0.009, -3.7, 3.7);
            act.leashEnd.z = clamp(act.leashEnd.z + (-sinC * dx + cosC * dy) * 0.009, -2.2, 2.75);
          }
        }
      }
    } else if (pointerState.mode === 'drag_part' && pointerState.moved) {
      const act = actors[pointerState.actorIdx];
      const dp = act?.dragPose;
      const rg = act?.rag || (act.rag = makeEmptyRagdoll());
      const part = pointerState.part;
      if (act && dp) {
        // Compute camera-aligned 3D world pull vector & project into actor's local right/forward frame!
        const cosC = Math.cos(cam.yaw), sinC = Math.sin(cam.yaw);
        const wdx = (cosC * dx) * 0.0082;
        const wdz = (-sinC * dx) * 0.0082;
        const wdy = -dy * 0.0082;
        const cosA = Math.cos(act.yaw), sinA = Math.sin(act.yaw);
        const localRight = wdx * cosA - wdz * sinA;
        const localFwd = wdx * sinA + wdz * cosA;
        const looseMult = ragdollMode === 'loose' ? 1.55 : 1.0;

        // Coupled whole-body ragdoll pull momentum! Any sustained limb pull leans & slides her smoothly across the stage!
        const applyWholeBodyPull = (floorPull = 0.72, torsoFactor = 1.0, liftThreshold = 72) => {
          if (e.shiftKey || (pointerState.startY - e.clientY > liftThreshold && dy < 0)) {
            act.isLifted = true;
            act.vy = 0;
            act.y = clamp(act.y - dy * 0.012, 0, 1.85);
            if (act.y > 0.08 && (act.pose === 'seated' || act.pose === 'couch_lounge')) {
              act.pose = 'standing';
              act.arrivedPose = 'standing';
            }
          }
          if (floorPull > 0) {
            const pullScale = floorPull * looseMult;
            act.x = clamp(act.x + wdx * pullScale, -3.5, 3.5);
            act.z = clamp(act.z + wdz * pullScale, -2.15, 2.35);
            act.targetX = act.x;
            act.targetZ = act.z;
            rg.vx = clamp(rg.vx + wdx * 16 * pullScale, -4.5, 4.5);
            rg.vz = clamp(rg.vz + wdz * 16 * pullScale, -4.5, 4.5);
          }
          rg.torsoRollV = clamp(rg.torsoRollV - localRight * 18 * torsoFactor * looseMult, -14, 14);
          rg.torsoPitchV = clamp(rg.torsoPitchV + (localFwd * 15 - wdy * 12) * torsoFactor * looseMult, -14, 14);
          rg.rootRollV = clamp(rg.rootRollV - localRight * 8 * torsoFactor * looseMult, -10, 10);
          rg.headRollV = clamp(rg.headRollV + localRight * 10 * looseMult, -12, 12);
        };

        if (part === 'waist') {
          if (e.shiftKey || (pointerState.startY - e.clientY > 44 && Math.abs(pointerState.startX - e.clientX) < 48)) {
            act.isLifted = true;
            act.vy = 0;
            act.y = clamp(act.y - dy * 0.012, 0, 1.85);
            if (act.y > 0.08 && (act.pose === 'seated' || act.pose === 'couch_lounge')) {
              act.pose = 'standing';
              act.arrivedPose = 'standing';
            }
            rg.armLPitchV += wdy * 22;
            rg.armRPitchV += wdy * 22;
            rg.legLPitchV -= wdy * 14;
            rg.legRPitchV -= wdy * 14;
          } else {
            const eye = getCameraEye();
            const hit = screenToFloorPoint(glCanvas, e.clientX, e.clientY, eye, [cam.targetX, cam.targetY, cam.targetZ], 48, 0);
            if (hit) {
              const nx = clamp(hit.x, -3.5, 3.5);
              const nz = clamp(hit.z, -2.15, 2.35);
              const mx = nx - act.x, mz = nz - act.z;
              act.x = nx;
              act.z = nz;
              act.targetX = nx;
              act.targetZ = nz;
              rg.torsoRollV = clamp(rg.torsoRollV - (mx * cosA - mz * sinA) * 28, -12, 12);
              rg.torsoPitchV = clamp(rg.torsoPitchV - (mx * sinA + mz * cosA) * 22, -12, 12);
              rg.armLRollV -= (mx * cosA - mz * sinA) * 18;
              rg.armRRollV -= (mx * cosA - mz * sinA) * 18;
              if (nz < -1.55 && Math.abs(nx) < 1.85) {
                act.pose = 'seated';
                act.arrivedPose = 'seated';
              } else if (act.pose === 'seated' || act.pose === 'couch_lounge') {
                act.pose = 'standing';
                act.arrivedPose = 'standing';
              }
            }
          }
        } else if (part === 'head' || part === 'chin' || part === 'neck') {
          if (part === 'head') {
            dp.headYaw = clamp(dp.headYaw + dx * 0.011, -1.15, 1.15);
            dp.headPitch = clamp(dp.headPitch + dy * 0.009, -0.68, 0.78);
          } else if (part === 'chin') {
            dp.chinYaw = clamp(dp.chinYaw + dx * 0.010, -0.85, 0.85);
            dp.chinPitch = clamp(dp.chinPitch + dy * 0.010, -0.58, 0.58);
          } else {
            dp.neckRoll = clamp(dp.neckRoll + dx * 0.009, -0.52, 0.52);
            dp.neckPitch = clamp(dp.neckPitch + dy * 0.008, -0.42, 0.52);
          }
          // Pulling the head/neck leans her upper body, trails arms back & slides her along the floor!
          rg.headYawV = clamp(rg.headYawV + dx * 0.22 * looseMult, -12, 12);
          rg.headPitchV = clamp(rg.headPitchV + dy * 0.20 * looseMult, -12, 12);
          rg.armLPitchV += wdy * 12;
          rg.armRPitchV += wdy * 12;
          applyWholeBodyPull(0.62, 1.25, 68);
        } else if (part === 'chest' || part === 'hipL' || part === 'hipR' || part === 'shoulderL' || part === 'shoulderR') {
          if (part === 'chest') {
            dp.chestYaw = clamp(dp.chestYaw + dx * 0.009, -0.78, 0.78);
            dp.chestPitch = clamp(dp.chestPitch + dy * 0.008, -0.50, 0.62);
          } else if (part === 'hipL' || part === 'hipR') {
            dp.hipRoll = clamp(dp.hipRoll + dx * 0.008, -0.45, 0.45);
            dp.hipPitch = clamp(dp.hipPitch + dy * 0.008, -0.42, 0.52);
          } else {
            dp.torsoYaw = clamp(dp.torsoYaw + dx * 0.009, -0.92, 0.92);
            dp.torsoRoll = clamp(dp.torsoRoll + dx * 0.006, -0.52, 0.52);
            dp.torsoPitch = clamp(dp.torsoPitch + dy * 0.008, -0.50, 0.72);
          }
          applyWholeBodyPull(0.82, 1.35, 58);
        } else if (part === 'handL' || part === 'elbowL') {
          dp.armLPitch = clamp(dp.armLPitch + dy * 0.015, -2.95, 1.45);
          dp.armLRoll = clamp(dp.armLRoll + dx * 0.013, -1.75, 0.85);
          dp.elbowL = clamp(dp.elbowL - dy * 0.007, -2.2, 0.35);
          // Coupled ragdoll chain: pulling left arm twists torso left, leans shoulder, tilts head & pulls her body across floor!
          rg.armLPitchV = clamp(rg.armLPitchV + dy * 0.28 * looseMult, -16, 16);
          rg.armLRollV = clamp(rg.armLRollV + dx * 0.24 * looseMult, -16, 16);
          rg.torsoYawV = clamp(rg.torsoYawV + localRight * 16 * looseMult, -12, 12);
          rg.armRPitchV = clamp(rg.armRPitchV - dy * 0.08 * looseMult, -10, 10);
          applyWholeBodyPull(0.76, 1.15, 64);
        } else if (part === 'handR' || part === 'elbowR') {
          dp.armRPitch = clamp(dp.armRPitch + dy * 0.015, -2.95, 1.45);
          dp.armRRoll = clamp(dp.armRRoll + dx * 0.013, -0.85, 1.75);
          dp.elbowR = clamp(dp.elbowR - dy * 0.007, -2.2, 0.35);
          rg.armRPitchV = clamp(rg.armRPitchV + dy * 0.28 * looseMult, -16, 16);
          rg.armRRollV = clamp(rg.armRRollV + dx * 0.24 * looseMult, -16, 16);
          rg.torsoYawV = clamp(rg.torsoYawV + localRight * 16 * looseMult, -12, 12);
          rg.armLPitchV = clamp(rg.armLPitchV - dy * 0.08 * looseMult, -10, 10);
          applyWholeBodyPull(0.76, 1.15, 64);
        } else if (part === 'kneeL' || part === 'footL') {
          dp.legLPitch = clamp(dp.legLPitch + dy * 0.013, -1.75, 1.15);
          dp.legLRoll = clamp(dp.legLRoll + dx * 0.011, -0.90, 0.50);
          dp.kneeL = clamp(dp.kneeL + (part === 'kneeL' ? dy * 0.014 : -dy * 0.006), 0, 2.05);
          rg.legLPitchV = clamp(rg.legLPitchV + dy * 0.26 * looseMult, -15, 15);
          rg.torsoRollV = clamp(rg.torsoRollV + localRight * 14 * looseMult, -12, 12);
          applyWholeBodyPull(0.58, 0.95, 78);
        } else if (part === 'kneeR' || part === 'footR') {
          dp.legRPitch = clamp(dp.legRPitch + dy * 0.013, -1.75, 1.15);
          dp.legRRoll = clamp(dp.legRRoll + dx * 0.011, -0.50, 0.90);
          dp.kneeR = clamp(dp.kneeR + (part === 'kneeR' ? dy * 0.014 : -dy * 0.006), 0, 2.05);
          rg.legRPitchV = clamp(rg.legRPitchV + dy * 0.26 * looseMult, -15, 15);
          rg.torsoRollV = clamp(rg.torsoRollV + localRight * 14 * looseMult, -12, 12);
          applyWholeBodyPull(0.58, 0.95, 78);
        }
      }
    } else if (pointerState.mode === 'orbit' && pointerState.moved) {
      cam.goalYaw -= dx * 0.0085;
      cam.goalPitch = clamp(cam.goalPitch + dy * 0.006, 0.03, 0.85);
    }

    pointerState.lastX = e.clientX;
    pointerState.lastY = e.clientY;
  };

  const onCanvasUp = (e) => {
    if (!pointerState || e.pointerId !== pointerState.id) return;
    const prev = pointerState;
    pointerState = null;
    glCanvas.style.cursor = 'grab';
    if (paused) return;

    if (prev.mode === 'drag_leash') {
      const act = actors[prev.actorIdx];
      if (act && prev.moved) {
        if (prev.preDragSnap) pushUndoSnapshot(prev.preDragSnap.label, prev.preDragSnap);
        renderControlsDeck();
      }
      return;
    }

    if (prev.mode === 'drag_part') {
      const act = actors[prev.actorIdx];
      if (act) {
        if (prev.moved && prev.preDragSnap) {
          pushUndoSnapshot(prev.preDragSnap.label, prev.preDragSnap);
        }
        const wasLifted = act.isLifted;
        act.isLifted = false;
        // Impart real ragdoll release toss momentum from flick velocity!
        const rg = act.rag || (act.rag = makeEmptyRagdoll());
        const speedPx = Math.hypot(prev.velX || 0, prev.velY || 0);
        if (speedPx > 5.5) {
          const cosC = Math.cos(cam.yaw), sinC = Math.sin(cam.yaw);
          const tossScale = ragdollMode === 'loose' ? 0.16 : 0.095;
          rg.vx = clamp(rg.vx + (cosC * prev.velX) * tossScale, -5.5, 5.5);
          rg.vz = clamp(rg.vz + (-sinC * prev.velX) * tossScale, -5.5, 5.5);
          if ((prev.velY || 0) < -7 && act.y < 0.25) {
            act.vy = clamp(-(prev.velY) * 0.24, 1.8, 5.8);
            act.y = Math.max(act.y, 0.05);
          }
          rg.torsoPitchV = clamp(rg.torsoPitchV + (prev.velY || 0) * 0.18, -12, 12);
          rg.headPitchV = clamp(rg.headPitchV + (prev.velY || 0) * 0.22, -12, 12);
        }
        if (!wasLifted && speedPx <= 14) {
          const cleanPart = (HANDLE_LABELS[prev.part] || prev.part).replace(/^[^\w]+/, '').split('(')[0].trim().toLowerCase();
          speakActorLine(act, buildPersonalityLine(act, 'drag', cleanPart), act.emotion);
        }
        renderControlsDeck();
      }
      return;
    }

    if (prev.moved) return;

    const pickedActor = findHitActor(e.clientX, e.clientY);
    if (pickedActor >= 0) {
      selectedSlot = pickedActor;
      audio.playClick();
      if (cam.followActive) applyCameraPreset('closeup');
      setSubtitle(`⭐ Selected ${actors[selectedSlot].charDef.name} — drag any of 16 touch points or right-click for Director Menu!`);
      renderControlsDeck();
      return;
    }

    const eye = getCameraEye();
    const hit = screenToFloorPoint(glCanvas, e.clientX, e.clientY, eye, [cam.targetX, cam.targetY, cam.targetZ], 48, 0);
    if (hit) {
      const clampedX = clamp(hit.x, -3.5, 3.5);
      const clampedZ = clamp(hit.z, -2.2, 2.3);
      const act = actors[selectedSlot];
      if (act) {
        if (clampedZ < -1.55 && Math.abs(clampedX) < 1.85) {
          const seatSpot = clampedX < -0.5 ? STUDIO_SPOTS[0] : clampedX > 0.5 ? STUDIO_SPOTS[2] : STUDIO_SPOTS[1];
          sendActorToSpot(act, seatSpot);
        } else {
          pushUndoSnapshot(`Walk ${act.charDef.name.split(' ')[0]}`);
          act.targetX = clampedX;
          act.targetZ = clampedZ;
          act.targetYaw = Math.atan2(cam.targetX - clampedX, 3.2 - clampedZ) * 0.4;
          act.arrivedPose = 'standing';
          act.pose = 'standing';
          floorRing = { x: clampedX, z: clampedZ, life: 1.0 };
          audio.playClick();
          setSubtitle(`🚶 Walking ${act.charDef.name} to (${clampedX.toFixed(1)}, ${clampedZ.toFixed(1)})!`);
          renderControlsDeck();
        }
      }
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    cam.goalDist = clamp(cam.goalDist + Math.sign(e.deltaY) * 0.45, 1.05, 8.8);
  };

  glCanvas.addEventListener('pointerdown', onCanvasDown);
  glCanvas.addEventListener('pointermove', onCanvasMove);
  glCanvas.addEventListener('pointerup', onCanvasUp);
  glCanvas.addEventListener('pointercancel', onCanvasUp);
  glCanvas.addEventListener('wheel', onWheel, { passive: false });

  // Delegated Submit Handler for Tabbed Director Chat & Exact Script Line Forms!
  const onRootSubmit = (e) => {
    const form = e.target;
    if (!form) return;
    if (form.id === 'cs3d-chat-form') {
      e.preventDefault();
      const inp = form.querySelector('#cs3d-chat-input');
      const val = inp?.value?.trim();
      if (!val) return;
      inp.value = '';
      executeDirectorCommand(val);
    } else if (form.id === 'cs3d-say-form') {
      e.preventDefault();
      const inp = form.querySelector('#cs3d-say-input');
      const sel = form.querySelector('#cs3d-say-emo');
      const exactLine = inp?.value?.trim();
      if (!exactLine) return;
      const emo = sel?.value || actors[selectedSlot]?.emotion || 'happy';
      const act = actors[selectedSlot] || actors[0];
      act.emotion = emo;
      inp.value = '';
      renderControlsDeck();
      speakActorLine(act, exactLine, emo);
    }
  };
  root.addEventListener('submit', onRootSubmit);

  let activeRec = null;
  const startMicOrder = () => {
    if (!hasSpeechRec) return;
    try {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (activeRec) { try { activeRec.stop(); } catch {} activeRec = null; return; }
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      activeRec = rec;
      setSubtitle('🎤 Listening for your voice direction...');
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        if (spoken) executeDirectorCommand(spoken);
      };
      rec.onerror = () => { activeRec = null; };
      rec.onend = () => { activeRec = null; };
      rec.start();
    } catch {}
  };

  const onKeyDown = (e) => {
    // Strg+Z / Ctrl+Z / Cmd+Z — Undo last studio move, drag, pose, mouth or outfit change!
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && String(e.key || '').toLowerCase() === 'z') {
      const tag = String(document.activeElement?.tagName || '').toUpperCase();
      const inpType = String(document.activeElement?.type || '').toLowerCase();
      const typingText = (tag === 'TEXTAREA') || (tag === 'INPUT' && inpType !== 'range' && inpType !== 'button' && inpType !== 'checkbox');
      if (!typingText && pickerOpenForSlot === null) {
        e.preventDefault();
        e.stopPropagation();
        performUndo();
        return;
      }
    }
    if (e.key === 'Escape') {
      if (ctxMenuState) { closeContextMenu(); return; }
      if (pickerOpenForSlot !== null) {
        pickerOpenForSlot = null;
        if (pickerOverlay) pickerOverlay.style.display = 'none';
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Delegated UI clicks inside Studio card
  const onRootClick = (e) => {
    const t = e.target;

    // 1. Custom Right-Click Context Menu Actions
    const ctxEmo = t.closest('[data-cs3d-ctx-emo]');
    if (ctxEmo) {
      const eid = ctxEmo.getAttribute('data-cs3d-ctx-emo');
      const act = actors[selectedSlot];
      closeContextMenu();
      if (act && eid) {
        pushUndoSnapshot(`Emotion → ${eid}`);
        act.emotion = eid;
        renderControlsDeck();
        speakActorLine(act, buildPersonalityLine(act, 'emotion', eid), eid);
      }
      return;
    }
    const ctxAct = t.closest('[data-cs3d-ctx]');
    if (ctxAct) {
      const actName = ctxAct.getAttribute('data-cs3d-ctx');
      const act = actors[selectedSlot];
      const savedFloor = ctxMenuState?.floorHit;
      closeContextMenu();
      if (actName === 'close' || !act) return;
      if (actName === 'give_line') {
        activeDirectorTab = 'direct';
        renderControlsDeck();
        const sSel = root.querySelector('#cs3d-say-emo');
        const sInp = root.querySelector('#cs3d-say-input');
        if (sSel) sSel.value = act.emotion || 'happy';
        sInp?.focus();
        setSubtitle(`🗣️ Type ANY exact line in the Script Box for ${act.charDef.name} to speak with lip-sync!`);
      } else if (actName === 'audition') {
        speakActorLine(act);
      } else if (actName === 'undo') {
        performUndo();
      } else if (actName === 'praise') {
        rateActorPerformance(act, 'praise', 5);
      } else if (actName === 'push') {
        rateActorPerformance(act, 'push', 3);
      } else if (actName === 'scold') {
        rateActorPerformance(act, 'scold', 1);
      } else if (actName === 'toggle_leash') {
        setActorLeash(act, !act.leashActive, { announce: true });
      } else if (actName === 'bend_over' || actName === 'kneel_hands_head' || actName === 'stool_pose' || actName === 'runway_arch' || actName === 'diva_lounge' || actName === 'table_lean' || actName === 'table_side' || actName === 'table_back' || actName === 'table_front') {
        applyActorPose(act, actName);
        audio.playClick();
        if (TABLE_POSE_IDS.has(actName)) applyCameraPreset('table');
        else if (actName === 'stool_pose') applyCameraPreset('stool');
        else if (actName === 'diva_lounge') applyCameraPreset('couch');
        renderControlsDeck();
      } else if (actName === 'crawl') {
        applyActorPose(act, 'crawl');
        audio.playClick();
        renderControlsDeck();
      } else if (actName === 'ragdoll_flop') {
        triggerRagdollFlop(act);
      } else if (actName === 'kneel') {
        applyActorPose(act, 'kneel');
        audio.playClick();
        renderControlsDeck();
      } else if (actName === 'hop') {
        triggerGravityHop(act);
      } else if (actName === 'couch') {
        sendActorToSpot(act, STUDIO_SPOTS[1]);
      } else if (actName === 'closeup') {
        applyCameraPreset('closeup');
      } else if (actName === 'face_cam') {
        act.targetYaw = cam.yaw;
        act.dragPose.headYaw = 0;
        act.dragPose.chinYaw = 0;
      } else if (actName === 'reset_limbs') {
        pushUndoSnapshot('Reset Pose');
        act.dragPose = makeEmptyDragPose();
        act.rag = makeEmptyRagdoll();
        setSubtitle(`♻️ Reset custom limb & ragdoll offsets for ${act.charDef.name}!`);
      } else if (actName === 'swap_cast') {
        openCastPicker(selectedSlot);
      } else if (actName === 'walk_here' && savedFloor) {
        pushUndoSnapshot(`Walk ${act.charDef.name.split(' ')[0]}`);
        act.targetX = clamp(savedFloor.x, -3.5, 3.5);
        act.targetZ = clamp(savedFloor.z, -2.2, 2.3);
        act.pose = 'standing';
        act.arrivedPose = 'standing';
        floorRing = { x: act.targetX, z: act.targetZ, life: 1.0 };
      }
      return;
    }
    if (ctxMenuState && !t.closest('#cs3d-ctx-menu')) {
      closeContextMenu();
    }

    // 2. Cast Picker Filter Chips & Actions
    const pScope = t.closest('[data-cs3d-p-scope]');
    if (pScope) {
      pickerState.onlySpokenLangs = pScope.getAttribute('data-cs3d-p-scope') === 'lang';
      openCastPicker(pickerOpenForSlot);
      return;
    }
    const pGender = t.closest('[data-cs3d-p-gender]');
    if (pGender) {
      pickerState.gender = pGender.getAttribute('data-cs3d-p-gender') || 'all';
      openCastPicker(pickerOpenForSlot);
      return;
    }
    const pRegion = t.closest('[data-cs3d-p-region]');
    if (pRegion) {
      pickerState.region = pRegion.getAttribute('data-cs3d-p-region') || 'all';
      openCastPicker(pickerOpenForSlot);
      return;
    }

    // 2B. Clean Tabbed Director Dock Switcher
    const tabBtn = t.closest('[data-cs3d-tab]');
    if (tabBtn) {
      activeDirectorTab = tabBtn.getAttribute('data-cs3d-tab') || 'direct';
      audio.playClick();
      renderControlsDeck();
      syncPhysicsToolbarButtons();
      return;
    }

    // 3. Rating & Coaching Strip
    const rateBtn = t.closest('[data-cs3d-rate]');
    if (rateBtn) {
      const stars = Number(rateBtn.getAttribute('data-cs3d-rate'));
      rateActorPerformance(actors[selectedSlot], null, stars);
      return;
    }
    const coachBtn = t.closest('[data-cs3d-coach]');
    if (coachBtn) {
      const mode = coachBtn.getAttribute('data-cs3d-coach');
      rateActorPerformance(actors[selectedSlot], mode, null);
      return;
    }

    if (t.closest('#cs3d-mic-btn')) { startMicOrder(); return; }
    const quickBtn = t.closest('[data-cs3d-quick]');
    if (quickBtn) { executeDirectorCommand(quickBtn.getAttribute('data-cs3d-quick')); return; }

    const lightBtn = t.closest('[data-cs3d-light]');
    if (lightBtn) {
      const lid = lightBtn.getAttribute('data-cs3d-light');
      applyStudioLighting(lid);
      audio.playSpark();
      const lm = STUDIO_LIGHTING_MODES[lid];
      setSubtitle(`${lm?.icon || '✨'} Studio Lighting & Backdrop: ${lm?.label || lid}!`);
      return;
    }
    const camBtn = t.closest('[data-cs3d-cam]');
    if (camBtn) {
      audio.playClick();
      autoOrbit = false;
      applyCameraPreset(camBtn.getAttribute('data-cs3d-cam'));
      return;
    }
    if (t.closest('#cs3d-orbit-btn')) {
      autoOrbit = !autoOrbit;
      audio.playClick();
      setSubtitle(autoOrbit ? '🔄 Smooth 360° Studio Auto-Orbit ON!' : '🎥 Studio Auto-Orbit paused.');
      return;
    }
    if (t.closest('#cs3d-handles-btn')) {
      showHandles = !showHandles;
      audio.playClick();
      if (handlesBtn) {
        handlesBtn.textContent = showHandles ? '✋ Touch: ON' : '✋ Touch: OFF';
        handlesBtn.className = `btn ${showHandles ? 'btn-gold' : 'btn-ghost'} btn-xs`;
      }
      setSubtitle(showHandles ? '✋ 16 interactive 3D body touch points enabled! Drag Waist up (or Shift+Drag) to test gravity!' : '🎥 Touch points hidden — drag anywhere to orbit camera.');
      return;
    }
    if (t.closest('#cs3d-ragdoll-mode')) {
      ragdollMode = ragdollMode === 'loose' ? 'balanced' : 'loose';
      audio.playClick();
      syncPhysicsToolbarButtons();
      setSubtitle(ragdollMode === 'loose'
        ? '🤸 LOOSE RAGDOLL MODE ON! Grab any hand, head, foot or collar to pull, fling & dangle loosely!'
        : '🤸 Balanced Ragdoll Mode ON — springy whole-body physics with smooth posed recovery.');
      return;
    }
    if (t.closest('#cs3d-ragdoll-flop')) {
      triggerRagdollFlop(actors[selectedSlot]);
      return;
    }
    if (t.closest('#cs3d-wind-btn')) {
      windModeIdx = (windModeIdx + 1) % STUDIO_WIND_MODES.length;
      const wm = STUDIO_WIND_MODES[windModeIdx];
      audio.playClick();
      syncPhysicsToolbarButtons();
      setSubtitle(`${wm.icon} Studio Fan: ${wm.label} — watch hair & dresses float and bend over studio surfaces!`);
      return;
    }
    if (t.closest('#cs3d-leash-btn') || t.closest('#cs3d-leash-btn-stage')) {
      const act = actors[selectedSlot];
      if (act) setActorLeash(act, !act.leashActive, { announce: true });
      return;
    }
    if (t.closest('#cs3d-gravity-hop')) {
      triggerGravityHop(actors[selectedSlot]);
      return;
    }
    if (t.closest('#cs3d-undo-btn')) {
      performUndo();
      return;
    }
    if (t.closest('#cs3d-reset-limbs')) {
      const act = actors[selectedSlot];
      if (act) {
        pushUndoSnapshot('Reset Limbs & Mouth');
        act.dragPose = makeEmptyDragPose();
        act.mouth = makeEmptyMouthControl();
        act.rag = makeEmptyRagdoll();
        audio.playClick();
        renderControlsDeck();
        setSubtitle(`♻️ Reset custom limb, mouth & ragdoll offsets for ${act.charDef.name}!`);
      }
      return;
    }
    const mouthPresetBtn = t.closest('[data-cs3d-mouth-preset]');
    if (mouthPresetBtn) {
      const act = actors[selectedSlot];
      const mp = mouthPresetBtn.getAttribute('data-cs3d-mouth-preset');
      if (act) {
        pushUndoSnapshot(`Expression → ${mp}`);
        const base = makeEmptyMouthControl();
        const presets = {
          closed: { ...base },
          parted: { ...base, center: 0.28, left: 0.08, right: 0.08, width: -0.10, tongue: 0.08 },
          wide:   { ...base, center: 0.88, left: 0.30, right: 0.30, width: -0.15, tongue: 0.28 },
          left:   { ...base, center: 0.22, left: 0.90, right: -0.10, width: 0.28, tongue: 0.14 },
          right:  { ...base, center: 0.22, left: -0.10, right: 0.90, width: 0.28, tongue: 0.14 },
          pout:   { ...base, center: 0.14, left: -0.22, right: -0.22, width: -0.82, tongue: 0.0 },
          tongue: { ...base, center: 0.72, left: 0.20, right: 0.20, width: -0.12, tongue: 1.0, blush: 0.65 },
          bliss_tongue: { ...base, center: 0.64, width: -0.16, tongue: 0.98, eyeClose: 1.0, browFurrow: 0.65, blush: 0.92 },
          upward_gasp:  { ...base, center: 0.92, width: -0.34, tongue: 0.84, gazeY: 0.95, eyeClose: 0.0, browFurrow: 0.88, blush: 0.85 },
          pleading_gaze:{ ...base, center: 0.05, width: -0.24, tongue: 0.0, gazeY: 0.15, eyeClose: 0.05, browFurrow: 0.95, blush: 0.38 }
        };
        act.mouth = { ...(presets[mp] || base) };
        if (mp === 'bliss_tongue') act.emotion = 'bliss_closed';
        else if (mp === 'upward_gasp') act.emotion = 'upward_awe';
        else if (mp === 'pleading_gaze') act.emotion = 'pleading';
        else if (mp === 'closed') act.emotion = 'neutral';
        audio.playClick();
        renderControlsDeck();
        setSubtitle(`💋 ${act.charDef.name} facial expression → ${mp.replace(/_/g, ' ').toUpperCase()}!`);
      }
      return;
    }
    if (t.closest('#cs3d-zoom-in')) { cam.goalDist = clamp(cam.goalDist - 0.36, 0.56, 8.8); return; }
    if (t.closest('#cs3d-zoom-out')) { cam.goalDist = clamp(cam.goalDist + 0.42, 0.56, 8.8); return; }

    const swapBtn = t.closest('[data-cs3d-swap-slot]');
    if (swapBtn) {
      e.stopPropagation();
      audio.playClick();
      openCastPicker(Number(swapBtn.getAttribute('data-cs3d-swap-slot')));
      return;
    }
    const pickCharBtn = t.closest('[data-cs3d-pick-char]');
    if (pickCharBtn && pickerOpenForSlot !== null) {
      const cid = pickCharBtn.getAttribute('data-cs3d-pick-char');
      const found = CHARACTERS.find((c) => c.id === cid);
      if (found) swapActorCharacter(pickerOpenForSlot, found);
      return;
    }
    if (t.closest('#cs3d-picker-rand') && pickerOpenForSlot !== null) {
      const pool = getFilteredPickerCharacters();
      const rnd = pool[Math.floor(Math.random() * pool.length)] || CHARACTERS[0];
      swapActorCharacter(pickerOpenForSlot, rnd);
      return;
    }
    if (t.closest('#cs3d-picker-close')) {
      pickerOpenForSlot = null;
      if (pickerOverlay) pickerOverlay.style.display = 'none';
      return;
    }
    const selSlotEl = t.closest('[data-cs3d-select-slot]');
    if (selSlotEl) {
      selectedSlot = Number(selSlotEl.getAttribute('data-cs3d-select-slot'));
      audio.playClick();
      if (cam.followActive) applyCameraPreset('closeup');
      syncPhysicsToolbarButtons();
      renderControlsDeck();
      return;
    }
    if (t.closest('#cs3d-rand-trio')) {
      const shuffled = [...CHARACTERS].sort(() => Math.random() - 0.5).slice(0, 3);
      const trioUsedOutfits = new Set();
      const trioUsedHairs = new Set();
      shuffled.forEach((c, idx) => {
        if (actors[idx]) {
          actors[idx].charDef = c;
          actors[idx].profile = createCharacter3dProfile(engine, c);
          actors[idx].makeupStyle = actors[idx].profile.autoMakeup || 'full_glam';
          actors[idx].profile.makeupStyle = actors[idx].makeupStyle;
          actors[idx].emotion = actors[idx].profile?.personality?.defaultEmotion || 'happy';
          actors[idx].hairColorId = 'auto';
          const baseHair = actors[idx].profile.hairstyle || 'long_wavy';
          if (trioUsedHairs.has(baseHair)) {
            const hPool = (actors[idx].profile.isFemale ? STUDIO_HAIRSTYLES : STUDIO_MALE_HAIRSTYLES).filter((h) => h.id !== 'auto' && !trioUsedHairs.has(h.id));
            const altHair = hPool.length ? hPool[Math.floor(Math.random() * hPool.length)].id : 'auto';
            actors[idx].hairOverride = altHair;
            trioUsedHairs.add(altHair);
          } else {
            actors[idx].hairOverride = 'auto';
            trioUsedHairs.add(baseHair);
          }
          actors[idx].accessoryOverride = actors[idx].profile.autoAccessory || 'auto';
          // Strict zero-duplicate clothes guarantee across all 3 Trio cast members!
          actors[idx].outfitId = pickUniqueOutfitForSlot(
            idx,
            actors[idx].profile.autoOutfitId || (actors[idx].profile.isFemale ? 'portrait_signature' : 'male_bespoke_navy'),
            Boolean(actors[idx].profile.isFemale),
            trioUsedOutfits
          );
          actors[idx].dragPose = makeEmptyDragPose();
          actors[idx].mouth = makeEmptyMouthControl();
          actors[idx].rag = makeEmptyRagdoll();
          actors[idx]._recentLines = [];
          actors[idx].leashActive = false;
          actors[idx].effort = 65;
          actors[idx].confidence = 72;
          actors[idx].rating = 0;
        }
      });
      audio.playSpark();
      setSubtitle(`🎲 Trio cast refreshed with 3 unique outfits: ${actors.map((a) => a.charDef.name.split(' ')[0]).join(', ')}!`);
      renderControlsDeck();
      return;
    }
    const emoBtn = t.closest('[data-cs3d-emotion]');
    if (emoBtn) {
      const act = actors[selectedSlot];
      const eid = emoBtn.getAttribute('data-cs3d-emotion');
      if (act && eid) {
        pushUndoSnapshot(`Emotion → ${eid}`);
        act.emotion = eid;
        audio.playClick();
        renderControlsDeck();
        speakActorLine(act, buildPersonalityLine(act, 'emotion', eid), eid);
      }
      return;
    }
    const spotBtn = t.closest('[data-cs3d-spot]');
    if (spotBtn) {
      const sp = STUDIO_SPOTS.find((s) => s.id === spotBtn.getAttribute('data-cs3d-spot'));
      if (sp) sendActorToSpot(actors[selectedSlot], sp);
      return;
    }
    const turnBtn = t.closest('[data-cs3d-turn]');
    if (turnBtn) {
      const act = actors[selectedSlot];
      const val = turnBtn.getAttribute('data-cs3d-turn');
      if (act) {
        pushUndoSnapshot('Turn Character');
        if (val === 'face') {
          act.targetYaw = cam.yaw;
          act.dragPose.headYaw = 0;
          act.dragPose.chinYaw = 0;
        } else {
          act.targetYaw = normAngle(act.targetYaw + Number(val));
        }
        audio.playClick();
      }
      return;
    }
    if (t.closest('#cs3d-audition-line')) {
      speakActorLine(actors[selectedSlot]);
      return;
    }
    const poseBtn = t.closest('[data-cs3d-pose]');
    if (poseBtn) {
      const act = actors[selectedSlot];
      const pid = poseBtn.getAttribute('data-cs3d-pose');
      if (act && pid) {
        applyActorPose(act, pid);
        if (TABLE_POSE_IDS.has(pid)) applyCameraPreset('table');
        else if (pid === 'stool_pose') applyCameraPreset('stool');
        else if (pid === 'diva_lounge' || pid === 'couch_recline') applyCameraPreset('couch');
        audio.playClick();
        renderControlsDeck();
      }
      return;
    }
    const makeupBtn = t.closest('[data-cs3d-makeup]');
    if (makeupBtn) {
      const act = actors[selectedSlot];
      const mid = makeupBtn.getAttribute('data-cs3d-makeup');
      if (act && mid) {
        const isMaleAct = act.profile && !act.profile.isFemale;
        pushUndoSnapshot(isMaleAct ? `Grooming → ${mid}` : `Makeup → ${mid}`);
        act.makeupStyle = mid;
        updateCharacterMakeupTexture(engine, act.profile, mid);
        audio.playSpark();
        const mList = isMaleAct ? STUDIO_MALE_GROOMING : STUDIO_MAKEUP_STYLES;
        const mDef = mList.find((m) => m.id === mid);
        setSubtitle(`${isMaleAct ? '🪒' : '💄'} ${act.charDef.name} ${isMaleAct ? 'Grooming' : 'Glam Makeup'}: ${mDef?.icon || ''} ${mDef?.label || mid}!`);
        renderControlsDeck();
      }
      return;
    }
    const accBtn = t.closest('[data-cs3d-acc]');
    if (accBtn) {
      const act = actors[selectedSlot];
      const acid = accBtn.getAttribute('data-cs3d-acc');
      if (act && acid) {
        const isMaleAct = act.profile && !act.profile.isFemale;
        pushUndoSnapshot(`Accessories → ${acid}`);
        act.accessoryOverride = acid;
        audio.playSpark();
        const aList = isMaleAct ? STUDIO_MALE_ACCESSORIES : STUDIO_ACCESSORIES;
        const aDef = aList.find((x) => x.id === acid);
        setSubtitle(`${isMaleAct ? '⌚' : '⛓️'} ${act.charDef.name} Accessories: ${aDef?.icon || ''} ${aDef?.label || acid}!`);
        renderControlsDeck();
      }
      return;
    }
    const outfitBtn = t.closest('[data-cs3d-outfit]');
    if (outfitBtn) {
      const act = actors[selectedSlot];
      const oid = outfitBtn.getAttribute('data-cs3d-outfit');
      if (act && oid) {
        const isMaleAct = act.profile && !act.profile.isFemale;
        pushUndoSnapshot(`Outfit → ${oid}`);
        act.outfitId = oid;
        audio.playSpark();
        const oList = isMaleAct ? STUDIO_MALE_OUTFITS : STUDIO_SFW_OUTFITS;
        const oDef = oList.find((o) => o.id === oid);
        setSubtitle(`${isMaleAct ? '👔' : '👗'} ${act.charDef.name} changed into ${oDef?.icon || ''} ${oDef?.label || oid}!`);
        renderControlsDeck();
      }
      return;
    }
    const hairColorBtn = t.closest('[data-cs3d-hair-color]');
    if (hairColorBtn) {
      const act = actors[selectedSlot];
      const cid = hairColorBtn.getAttribute('data-cs3d-hair-color');
      if (act && cid && act.profile) {
        pushUndoSnapshot(`Hair Color → ${cid}`);
        act.hairColorId = cid;
        updateCharacterHairColorTexture(engine, act.profile, cid);
        audio.playSpark();
        const hcDef = STUDIO_HAIR_COLORS.find((x) => x.id === cid);
        setSubtitle(`🎨 ${act.charDef.name} Hair Color → ${hcDef?.label || cid}!`);
        renderControlsDeck();
      }
      return;
    }
    if (t.closest('#cs3d-cycle-hair')) {
      const act = actors[selectedSlot];
      if (act) {
        const isMaleAct = act.profile && !act.profile.isFemale;
        const hList = isMaleAct ? STUDIO_MALE_HAIRSTYLES : STUDIO_HAIRSTYLES;
        pushUndoSnapshot('Change Hairstyle');
        const idx = hList.findIndex((h) => h.id === act.hairOverride);
        const nxt = hList[(idx + 1) % hList.length];
        act.hairOverride = nxt.id;
        audio.playClick();
        setSubtitle(`${isMaleAct ? '💈' : '💇'} ${act.charDef.name} 3D Hairstyle: ${nxt.label}`);
        renderControlsDeck();
      }
      return;
    }
  };
  root.addEventListener('click', onRootClick);

  const onRootInput = (e) => {
    const sl = e.target?.closest?.('[data-cs3d-mouth-slider]');
    if (!sl) return;
    const act = actors[selectedSlot];
    if (!act) return;
    if (!sliderUndoCaptured) {
      pushUndoSnapshot('Mouth Slider');
      sliderUndoCaptured = true;
    }
    if (!act.mouth) act.mouth = makeEmptyMouthControl();
    const key = sl.getAttribute('data-cs3d-mouth-slider');
    const val = Number(sl.value) / 100;
    if (key && key in act.mouth && Number.isFinite(val)) {
      act.mouth[key] = val;
    }
  };
  const onRootChange = (e) => {
    if (e.target?.closest?.('[data-cs3d-mouth-slider]')) {
      sliderUndoCaptured = false;
      return;
    }
    const hairSel = e.target?.closest?.('#cs3d-hair-select');
    if (hairSel) {
      const act = actors[selectedSlot];
      if (act) {
        const hid = hairSel.value || 'auto';
        const isMaleAct = act.profile && !act.profile.isFemale;
        const hList = isMaleAct ? STUDIO_MALE_HAIRSTYLES : STUDIO_HAIRSTYLES;
        const hDef = hList.find((h) => h.id === hid);
        pushUndoSnapshot(`Hairstyle → ${hid}`);
        act.hairOverride = hid;
        audio.playClick();
        setSubtitle(`${isMaleAct ? '💈' : '💇'} ${act.charDef.name} 3D Hairstyle: ${hDef?.label || hid}`);
        renderControlsDeck();
      }
    }
  };
  root.addEventListener('input', onRootInput);
  root.addEventListener('change', onRootChange);

  const unbindQol = bindMgQolToolbar(root, {
    gameId: 'arcade_casting_studio_3d',
    gameTitle: '🎬🛋️ 3D Casting Studio Lounge',
    onPauseToggle: () => {
      paused = !paused;
      return paused;
    },
    onRestart: () => mountCastingStudio3dGame(root, opts)
  });

  gamepad.setMinigameHandler((btn) => {
    if (paused) return;
    if (btn === 'LB') {
      selectedSlot = (selectedSlot + actors.length - 1) % actors.length;
      audio.playClick();
      renderControlsDeck();
    } else if (btn === 'RB') {
      selectedSlot = (selectedSlot + 1) % actors.length;
      audio.playClick();
      renderControlsDeck();
    } else if (btn === 'A') {
      speakActorLine(actors[selectedSlot]);
    } else if (btn === 'X') {
      const act = actors[selectedSlot];
      const oList = (act.profile && !act.profile.isFemale) ? STUDIO_MALE_OUTFITS : STUDIO_SFW_OUTFITS;
      pushUndoSnapshot('Cycle Outfit');
      const idx = oList.findIndex((o) => o.id === act.outfitId);
      act.outfitId = oList[(idx + 1) % oList.length].id;
      audio.playSpark();
      renderControlsDeck();
    } else if (btn === 'Y') {
      const act = actors[selectedSlot];
      const idx = STUDIO_POSES.findIndex((p) => p.id === act.pose);
      const nextPid = STUDIO_POSES[(idx + 1) % STUDIO_POSES.length].id;
      applyActorPose(act, nextPid);
      audio.playClick();
      renderControlsDeck();
    }
  });

  function getCameraEye() {
    const cx = cam.targetX + Math.sin(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
    const cy = cam.targetY + Math.sin(cam.pitch) * cam.dist;
    const cz = cam.targetZ + Math.cos(cam.yaw) * Math.cos(cam.pitch) * cam.dist;
    return [cx, Math.max(0.45, cy), cz];
  }

  // =========================================================================
  // RENDER AUTHENTIC HIGH-FASHION MODEL CASTING PHOTOSHOOT STUDIO!
  // Includes Cyclorama Photo Backdrop, Black Octagonal Umbrella Softbox,
  // Glowing Ring-Light Tripod, Hollywood Vanity Mirror, Wardrobe Rack,
  // Wooden Casting Posing Stool, Pink Model Suitcase & Velvet Casting Couch!
  // =========================================================================
  function drawStudioRoom(t) {
    const M = ensureCharacter3dMeshes(engine);
    const lm = STUDIO_LIGHTING_MODES[lightingModeId] || STUDIO_LIGHTING_MODES.pink_glam;
    const isWhiteStudio = lightingModeId === 'clean_white';

    // 1. Studio Floor (Glossy White Seamless Studio Floor in White Casting mode, Rich Hardwood in Glam/Editorial!)
    if (isWhiteStudio) {
      engine.drawPart('planeHi', 0, 0, 0, 0, 0, 0, 13.5, 1, 11.5, {
        color: [0.97, 0.97, 0.99, 1],
        roughness: 0.24,
        metalness: 0.04,
        planarRefl: 0.32
      });
    } else {
      engine.drawPart('planeHi', 0, 0, 0, 0, 0, 0, 12.5, 1, 10.5, {
        color: [0.96, 0.92, 0.90, 1],
        texKey: 'cs_floor',
        uvScale: [5, 4],
        roughness: 0.26,
        metalness: 0.14,
        planarRefl: 0.44
      });
      engine.drawPart('planeHi', 0, 0.012, -0.45, 0, 0, 0, 5.4, 1, 3.8, {
        color: [1, 1, 1, 1],
        texKey: 'cs_rug',
        uvScale: [1, 1],
        roughness: 0.88,
        displacement: 0.008
      });
    }

    // Soft Grounded Furniture Shadows (Couch, Stool, Umbrella, Ring-Light, Wardrobe Rack, Suitcase!)
    engine.drawPart('plane', -0.18, 0.016, -2.42, 0, 0, 0, 4.45, 1, 1.85, { color: [0.012, 0.008, 0.022, isWhiteStudio ? 0.24 : 0.56], roughness: 1.0, alphaMask: 1.0 });
    engine.drawPart('plane', -0.14, 0.017, -0.96, 0, 0, 0, 2.30, 1, 1.24, { color: [0.012, 0.008, 0.022, isWhiteStudio ? 0.20 : 0.46], roughness: 1.0, alphaMask: 1.0 });
    engine.drawPart('plane', -1.22, 0.017, 1.26, 0, 0, 0, 0.72, 1, 0.72, { color: [0.012, 0.008, 0.022, isWhiteStudio ? 0.24 : 0.42], roughness: 1.0, alphaMask: 1.0 });
    engine.drawPart('plane', 2.45, 0.017, 0.65, 0, 0, 0, 1.10, 1, 1.10, { color: [0.012, 0.008, 0.022, isWhiteStudio ? 0.20 : 0.42], roughness: 1.0, alphaMask: 1.0 });
    engine.drawPart('plane', -2.08, 0.017, 1.58, 0, 0, 0, 0.90, 1, 0.90, { color: [0.012, 0.008, 0.022, isWhiteStudio ? 0.18 : 0.38], roughness: 1.0, alphaMask: 1.0 });
    engine.drawPart('plane', 3.92, 0.017, -2.18, 0, 0, 0, 1.65, 1, 0.92, { color: [0.012, 0.008, 0.022, isWhiteStudio ? 0.18 : 0.44], roughness: 1.0, alphaMask: 1.0 });

    // 2. Studio Walls & Authentic Seamless Curved Photo Cyclorama Backdrop (Photos 2 & 10!)
    const wallTint = isWhiteStudio ? [0.96, 0.96, 0.98, 1] : [0.92, 0.88, 0.96, 1];
    engine.drawPart('box', 0, 2.4, -3.55, 0, 0, 0, 11.8, 4.8, 0.25, {
      color: wallTint,
      texKey: isWhiteStudio ? null : 'cs_wall',
      uvScale: [3, 1],
      roughness: 0.72
    });
    engine.drawPart('box', -5.8, 2.4, 0.2, 0, 0, 0, 0.25, 4.8, 8.2, {
      color: wallTint,
      texKey: isWhiteStudio ? null : 'cs_wall',
      uvScale: [2, 1],
      roughness: 0.76
    });
    engine.drawPart('box', 5.8, 2.4, 0.2, 0, 0, 0, 0.25, 4.8, 8.2, {
      color: wallTint,
      texKey: isWhiteStudio ? null : 'cs_wall',
      uvScale: [2, 1],
      roughness: 0.76
    });

    // Seamless Paper Photo Cyclorama Backdrop + Aluminum Studio Backdrop Stand Crossbar!
    const metalDark = [0.14, 0.15, 0.19, 1];
    const chromeCol = [0.88, 0.90, 0.95, 1];
    const brassCol = [0.92, 0.76, 0.36, 1];
    engine.drawPart('box', 0, 2.05, -3.26, 0, 0, 0, 5.2, 4.05, 0.06, {
      color: lm.cycCol,
      roughness: 0.62,
      emissive: isWhiteStudio ? 0.24 : 0.08
    });
    // Seamless curved floor sweep at base of cyclorama
    engine.drawPart('plane', 0, 0.015, -2.18, 0, 0, 0, 5.18, 1, 2.15, {
      color: lm.cycCol,
      roughness: 0.52,
      emissive: isWhiteStudio ? 0.14 : 0.04
    });
    // Photo Backdrop Top Roll & Twin Aluminum C-Stands!
    engine.drawPart('cyl', 0, 4.06, -3.20, 0, 0, Math.PI * 0.5, 0.10, 5.45, 0.10, { color: lm.cycCol, roughness: 0.55 });
    [-2.75, 2.75].forEach((bx) => {
      engine.drawPart('cyl', bx, 2.05, -3.20, 0, 0, 0, 0.055, 4.15, 0.055, { color: metalDark, roughness: 0.30, metalness: 0.80 });
    });

    if (!isWhiteStudio) {
      [-4.15, 4.15].forEach((cx) => {
        engine.drawPart('box', cx, 2.25, -3.32, 0, 0, 0, 1.95, 4.45, 0.22, {
          color: lightingModeId === 'pink_glam' ? [0.58, 0.10, 0.34, 1] : [0.36, 0.07, 0.18, 1],
          roughness: 0.72,
          flow: 0.35,
          displacement: 0.025
        });
      });
    }

    // Glowing Marquee Sign Overhead
    engine.drawPart('box', 0, 3.24, -3.14, 0, 0, 0, 3.6, 0.78, 0.12, {
      color: [1, 1, 1, 1],
      texKey: 'cs_marquee',
      emissive: 1.15,
      roughness: 0.2
    });

    // 3. Plush Glam Tufted Velvet Casting Couch
    const woodDark = [0.18, 0.10, 0.06, 1];
    engine.drawPart('box', 0, 0.22, -2.25, 0, 0, 0, 3.65, 0.18, 1.05, { color: woodDark, roughness: 0.45 });
    [[-1.68, -2.65], [1.68, -2.65], [-1.68, -1.85], [1.68, -1.85]].forEach(([lx, lz]) => {
      engine.drawPart('cyl', lx, 0.08, lz, 0, 0, 0, 0.08, 0.16, 0.08, { color: brassCol, roughness: 0.24, metalness: 0.82 });
    });
    [-1.12, 0.0, 1.12].forEach((sx) => {
      engine.drawPart(M.cushion, sx, 0.42, -2.18, 0, 0, 0, 1.08, 0.86, 1.06, { color: lm.sofaHi, roughness: 0.56, procTex: 6.0 });
      engine.drawPart(M.cushion, sx, 0.88, -2.62, -0.18, 0, 0, 1.08, 1.65, 0.44, { color: lm.sofaBase, roughness: 0.60, procTex: 6.0 });
    });
    [-1.78, 1.78].forEach((ax) => {
      engine.drawPart(M.cushion, ax, 0.62, -2.25, 0, 0, 0, 0.34, 1.45, 1.15, { color: lm.sofaBase, roughness: 0.60, procTex: 6.0 });
      engine.drawPart(M.cushion, ax * 0.82, 0.72, -2.35, 0.15, ax > 0 ? -0.35 : 0.35, 0, 0.42, 0.82, 0.24, { color: [0.98, 0.84, 0.52, 1], roughness: 0.46, procTex: 6.0 });
    });

    // Spacious Luxury Marble Casting & Posing Table (Top surface at exact y = 0.50m for clean Back/Front/Side/Lean poses!)
    engine.drawPart('box', 0, 0.465, -0.82, 0, 0, 0, 2.18, 0.07, 0.94, {
      color: [0.98, 0.96, 0.95, 1],
      texKey: 'cs_marble',
      roughness: 0.18,
      metalness: 0.14
    });
    [[-0.94, -1.16], [0.94, -1.16], [-0.94, -0.48], [0.94, -0.48]].forEach(([tx, tz]) => {
      engine.drawPart('cyl', tx, 0.232, tz, 0, 0, 0, 0.048, 0.465, 0.048, { color: brassCol, roughness: 0.22, metalness: 0.84 });
    });
    // Script & Slate Clapperboard neatly tucked at far-left corner so entire marble posing table is open!
    engine.drawPart('box', -0.90, 0.514, -1.12, 0, 0.18, 0, 0.24, 0.025, 0.30, { color: [0.98, 0.96, 0.94, 1], roughness: 0.85 });
    engine.drawPart('box', 0.92, 0.518, -1.14, 0, -0.22, 0, 0.22, 0.032, 0.18, { color: [0.10, 0.10, 0.14, 1], roughness: 0.4 });
    engine.drawPart('box', 0.92, 0.542, -1.21, 0, -0.22, 0, 0.22, 0.024, 0.032, { color: [0.96, 0.96, 0.98, 1], roughness: 0.3 });

    // 4. Photo 10: Authentic Wooden Model Casting Posing Stool near Camera Mark!
    const stoolX = -1.26, stoolZ = 1.28;
    const warmWood = [0.76, 0.56, 0.34, 1];
    engine.drawPart('cyl', stoolX, 0.66, stoolZ, 0, 0, 0, 0.36, 0.055, 0.36, { color: warmWood, roughness: 0.42 });
    [0.5, 2.07, 3.64, 5.21].forEach((a) => {
      engine.drawPart('cyl', stoolX + Math.cos(a) * 0.13, 0.33, stoolZ + Math.sin(a) * 0.13, Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12, 0.036, 0.66, 0.036, { color: warmWood, roughness: 0.48 });
    });
    engine.drawPart('cyl', stoolX, 0.22, stoolZ, 0, 0, 0, 0.30, 0.028, 0.30, { color: warmWood, roughness: 0.48 });

    // 5. Photo 10: Black Octagonal Studio Photoshoot Umbrella Diffuser Softbox (Angled cleanly at Right Stage!)
    const umbX = 2.95, umbZ = -0.25, umbYaw = -0.96;
    engine.drawPart('cyl', umbX, 1.05, umbZ, 0, 0, 0, 0.048, 2.10, 0.048, { color: metalDark, roughness: 0.32, metalness: 0.78 });
    [0, 2.1, 4.2].forEach((a) => {
      engine.drawPart('cyl', umbX + Math.cos(a) * 0.26, 0.34, umbZ + Math.sin(a) * 0.26, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45, 0.034, 0.80, 0.034, { color: metalDark, roughness: 0.35, metalness: 0.75 });
    });
    // Deep black octagonal diffuser dome + soft radiant white studio bounce face (emissive < 1.35 so zero spark flare!)
    engine.drawPart('cyl', umbX, 1.98, umbZ, 0.16, umbYaw, Math.PI * 0.5, 1.04, 0.28, 1.04, { color: [0.08, 0.08, 0.11, 1], roughness: 0.52, metalness: 0.20 });
    engine.drawPart('cyl', umbX - 0.14, 1.96, umbZ - 0.09, 0.16, umbYaw, Math.PI * 0.5, 0.96, 0.04, 0.96, {
      color: [1.0, 0.99, 0.96, 1],
      emissive: 1.12,
      roughness: 0.14
    });

    // 6. Sleek Continuous 3D Torus Hollywood Ring-Light on Tripod (Front-Left — ZERO disjoint dots or spark blobs!)
    const rlX = -2.35, rlZ = 1.15, rlYaw = 0.62;
    engine.drawPart('cyl', rlX, 0.74, rlZ, 0, 0, 0, 0.040, 1.48, 0.040, { color: metalDark, roughness: 0.32, metalness: 0.78 });
    [0, 2.1, 4.2].forEach((a) => {
      engine.drawPart('cyl', rlX + Math.cos(a) * 0.22, 0.30, rlZ + Math.sin(a) * 0.22, Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45, 0.030, 0.72, 0.030, { color: metalDark, roughness: 0.35, metalness: 0.75 });
    });
    engine.drawPart(M.ringLight, rlX, 1.72, rlZ, 0, rlYaw, 0, 1.0, 1.0, 1.0, {
      color: lm.ringCol,
      emissive: 1.18,
      roughness: 0.10
    });
    // Smartphone / casting lens holder right in the middle of the Ring-Light!
    engine.drawPart('box', rlX, 1.72, rlZ, 0, rlYaw, 0, 0.09, 0.15, 0.025, { color: [0.10, 0.10, 0.14, 1], roughness: 0.25, metalness: 0.70 });

    // 6B. Sleek 3D Hollywood Runway Studio Wind Fan on Tripod Stand (Front-Left Stage angled directly TOWARD THE BACK OF THE ROOM!)
    const fanX = -2.28, fanZ = 1.92, fanYaw = 2.68;
    const activeWind = STUDIO_WIND_MODES[windModeIdx] || STUDIO_WIND_MODES[1];
    const fanSpin = activeWind.strength > 0 ? t * (5.5 + activeWind.strength * 18.0) : 0.4;
    engine.drawPart('cyl', fanX, 0.56, fanZ, 0, 0, 0, 0.042, 1.12, 0.042, { color: metalDark, roughness: 0.30, metalness: 0.80 });
    [0, 2.1, 4.2].forEach((a) => {
      engine.drawPart('cyl', fanX + Math.cos(a) * 0.22, 0.24, fanZ + Math.sin(a) * 0.22, Math.sin(a) * 0.48, 0, -Math.cos(a) * 0.48, 0.030, 0.62, 0.030, { color: metalDark, roughness: 0.34, metalness: 0.78 });
    });
    // Matte-black turbine housing shroud + chrome rim
    engine.drawPart('cyl', fanX, 1.24, fanZ, 0, fanYaw, Math.PI * 0.5, 0.44, 0.22, 0.44, { color: [0.09, 0.10, 0.13, 1], roughness: 0.26, metalness: 0.72 });
    engine.drawPart('sphere', fanX, 1.24, fanZ, 0, fanYaw, 0, 0.09, 0.09, 0.14, { color: chromeCol, roughness: 0.16, metalness: 0.92 });
    for (let fb = 0; fb < 4; fb++) {
      const ba = fanSpin + (fb * Math.PI * 0.5);
      engine.drawPart('box', fanX + Math.sin(fanYaw) * 0.04, 1.24 + Math.cos(ba) * 0.11, fanZ + Math.cos(fanYaw) * 0.04 + Math.sin(ba) * 0.05, ba, fanYaw, 0.26, 0.025, 0.34, 0.085, {
        color: activeWind.strength > 0 ? [0.84, 0.88, 0.96, 1] : [0.46, 0.48, 0.54, 1],
        roughness: 0.22,
        metalness: 0.85
      });
    }
    // Subtle glowing fan power LED indicator
    engine.drawPart('sphere', fanX, 1.48, fanZ, 0, 0, 0, 0.032, 0.032, 0.032, {
      color: activeWind.strength > 0 ? [0.22, 0.92, 1.0, 1] : [0.35, 0.35, 0.40, 1],
      emissive: activeWind.strength > 0 ? 1.15 : 0.1
    });

    // 7. Full-Length Illuminated Hollywood Vanity Mirror (Left Side Wall — clean glowing bulbs!)
    const mirX = -4.25, mirZ = -1.65, mirYaw = 0.54;
    engine.drawPart('box', mirX, 1.48, mirZ, 0, mirYaw, 0, 1.18, 2.38, 0.10, { color: [0.96, 0.94, 0.96, 1], roughness: 0.25, metalness: 0.25 });
    engine.drawPart('box', mirX + 0.05, 1.48, mirZ + 0.04, 0, mirYaw, 0, 0.96, 2.14, 0.04, { color: [0.80, 0.88, 0.96, 1], roughness: 0.04, metalness: 0.92 });
    for (let bi = 0; bi < 6; bi++) {
      const by = 0.56 + bi * 0.37;
      [-0.50, 0.50].forEach((bxOff) => {
        const bx = mirX + bxOff * Math.cos(mirYaw) + 0.06;
        const bz = mirZ - bxOff * Math.sin(mirYaw) + 0.05;
        engine.drawPart('sphere', bx, by, bz, 0, 0, 0, 0.062, 0.062, 0.062, {
          color: [1.0, 0.94, 0.80, 1],
          emissive: 1.15,
          roughness: 0.10
        });
      });
    }

    // 8. High-Fashion Couture Wardrobe Clothing Rack + Photo 2 Pink Rolling Model Suitcase (Right Side)!
    const rackX = 3.85, rackZ = -2.15, rackYaw = -0.36;
    engine.drawPart('cyl', rackX, 1.88, rackZ, 0, rackYaw, Math.PI * 0.5, 0.042, 1.56, 0.042, { color: brassCol, roughness: 0.18, metalness: 0.90 });
    [-0.72, 0.72].forEach((ox) => {
      const px = rackX + ox * Math.cos(rackYaw);
      const pz = rackZ - ox * Math.sin(rackYaw);
      engine.drawPart('cyl', px, 0.94, pz, 0, 0, 0, 0.042, 1.88, 0.042, { color: brassCol, roughness: 0.20, metalness: 0.88 });
    });
    const rackColors = [
      [0.98, 0.34, 0.66, 1], // hot pink velvet
      [0.86, 0.08, 0.22, 1], // ruby sequin
      [0.98, 0.98, 1.00, 1], // icy white fur glam
      [0.09, 0.09, 0.12, 1], // black vinyl couture
      [0.96, 0.92, 0.86, 1], // ivory satin blazer
      [0.94, 0.78, 0.34, 1]  // red-carpet gold gala
    ];
    rackColors.forEach((col, ri) => {
      const ox = -0.52 + ri * 0.21;
      const dx = rackX + ox * Math.cos(rackYaw);
      const dz = rackZ - ox * Math.sin(rackYaw);
      engine.drawPart('box', dx, 1.24, dz, 0, rackYaw, 0, 0.14, 1.05, 0.36, { color: col, roughness: 0.28, metalness: 0.14, procTex: 6.0 });
    });
    // Cute Photo 2 Glossy Hot-Pink Rolling Model Casting Suitcase!
    const bagX = 3.15, bagZ = -1.65;
    engine.drawPart('box', bagX, 0.36, bagZ, 0, -0.45, 0, 0.44, 0.58, 0.24, { color: [0.98, 0.36, 0.68, 1], roughness: 0.22, metalness: 0.18, procTex: 6.0 });
    engine.drawPart('cyl', bagX, 0.80, bagZ, 0, -0.45, 0, 0.025, 0.42, 0.025, { color: chromeCol, roughness: 0.15, metalness: 0.92 });
    engine.drawPart('box', bagX, 1.02, bagZ, 0, -0.45, 0, 0.22, 0.04, 0.04, { color: [0.96, 0.30, 0.62, 1], roughness: 0.24, procTex: 6.0 });

    // Overhead Softboxes + Cinema Camera on Tripod (clean studio glow, zero fire sparks!)
    [[-3.6, -1.15, 0.72], [3.6, -1.15, -0.72]].forEach(([sx, sz, sYaw]) => {
      engine.drawPart('cyl', sx, 1.35, sz, 0, 0, 0, 0.05, 2.55, 0.05, { color: metalDark, roughness: 0.32, metalness: 0.78 });
      [0, 2.1, 4.2].forEach((a) => {
        engine.drawPart('cyl', sx + Math.cos(a) * 0.24, 0.38, sz + Math.sin(a) * 0.24, Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42, 0.035, 0.85, 0.035, { color: metalDark, roughness: 0.35, metalness: 0.75 });
      });
      engine.drawPart('box', sx, 2.58, sz, 0.28, sYaw, 0, 0.76, 0.62, 0.26, { color: metalDark, roughness: 0.45, metalness: 0.5 });
      engine.drawPart('box', sx + Math.sin(sYaw) * 0.14, 2.55, sz + Math.cos(sYaw) * 0.14, 0.28, sYaw, 0, 0.68, 0.54, 0.04, {
        color: [1.0, 0.97, 0.90, 1],
        emissive: 1.15,
        roughness: 0.12
      });
    });

    const camX = 2.65, camZ = 1.85;
    engine.drawPart('cyl', camX, 0.72, camZ, 0, 0, 0, 0.05, 1.44, 0.05, { color: metalDark, roughness: 0.35, metalness: 0.75 });
    engine.drawPart('box', camX, 1.48, camZ, 0, -0.78, 0, 0.34, 0.26, 0.46, { color: [0.12, 0.13, 0.16, 1], roughness: 0.32, metalness: 0.62 });
    engine.drawPart('cyl', camX - 0.22, 1.48, camZ - 0.22, Math.PI * 0.5, -0.78, 0, 0.16, 0.24, 0.16, { color: [0.06, 0.08, 0.12, 1], roughness: 0.12, metalness: 0.9 });
    engine.drawPart('sphere', camX + 0.08, 1.62, camZ, 0, 0, 0, 0.055, 0.055, 0.055, {
      color: [1.0, 0.12, 0.18, 1],
      emissive: Math.sin(t * 5) > 0 ? 1.22 : 0.35
    });

    if (floorRing && floorRing.life > 0) {
      const sc = 0.55 + (1 - floorRing.life) * 0.65;
      engine.drawPart(M.spotRing, floorRing.x, 0.030, floorRing.z, 0, t * 2.5, 0, sc, 1, sc, {
        color: [0.98, 0.84, 0.36, floorRing.life * 0.92],
        emissive: 1.10,
        roughness: 0.15
      });
    }
  }

  // =========================================================================
  // MAIN 60FPS STUDIO LOOP WITH GRAVITY, SOFT SHADOWS, LIP-SYNC & 16 HANDLES!
  // =========================================================================
  let rafId = 0;
  let lastTs = performance.now();
  let disposed = false;

  function resizeCanvases() {
    const rect = glCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, isPhone ? 1.5 : 2);
    const w = Math.max(320, Math.round(rect.width * dpr));
    const h = Math.max(200, Math.round(rect.height * dpr));
    if (glCanvas.width !== w || glCanvas.height !== h) {
      glCanvas.width = w;
      glCanvas.height = h;
      hudCanvas.width = w;
      hudCanvas.height = h;
    }
  }

  function frame(ts) {
    if (disposed) return;
    rafId = requestAnimationFrame(frame);
    const dt = safeFrameDt(ts, lastTs);
    lastTs = ts;
    resizeCanvases();

    const t = ts * 0.001;
    const nowMs = performance.now();

    if (!paused) {
      const gp = gamepad.getState ? gamepad.getState(0) : null;
      if (gp) {
        const lx = Math.abs(gp.lx || 0) > 0.18 ? gp.lx : 0;
        const ly = Math.abs(gp.ly || 0) > 0.18 ? gp.ly : 0;
        if (lx || ly) {
          const act = actors[selectedSlot];
          if (act) {
            const mv = 2.4 * dt;
            const sinY = Math.sin(cam.yaw), cosY = Math.cos(cam.yaw);
            act.targetX = clamp(act.x + (cosY * lx + sinY * ly) * mv * 4, -3.5, 3.5);
            act.targetZ = clamp(act.z + (-sinY * lx + cosY * ly) * mv * 4, -2.1, 2.3);
            act.pose = 'standing';
            act.arrivedPose = 'standing';
          }
        }
        const rx = Math.abs(gp.rx || 0) > 0.18 ? gp.rx : 0;
        const ry = Math.abs(gp.ry || 0) > 0.18 ? gp.ry : 0;
        if (rx || ry) {
          autoOrbit = false;
          cam.goalYaw -= rx * 1.9 * dt;
          cam.goalPitch = clamp(cam.goalPitch + ry * 1.2 * dt, 0.03, 0.85);
        }
      }

      if (autoOrbit) cam.goalYaw += dt * 0.34;

      actors.forEach((a) => {
        // Real 3D Vertical Gravity Physics (g = -14.5 m/s²) + Soft Landing Bounce & Compression!
        const r = a.rag || (a.rag = makeEmptyRagdoll());
        if (!a.isLifted && (a.y > 0 || a.vy !== 0)) {
          a.vy -= 14.5 * dt;
          a.y += a.vy * dt;
          if (a.y <= 0) {
            const impact = Math.abs(a.vy);
            a.y = 0;
            a.vy = 0;
            a.landSquish = clamp(impact * 0.16, 0.25, 1.0);
            r.torsoPitchV += impact * 1.15;
            r.headPitchV += impact * 1.35;
            r.armLPitchV += impact * 1.4;
            r.armRPitchV += impact * 1.4;
            r.hairBackPitchV += impact * 2.2;
            r.hairSideLV -= impact * 1.2;
            r.hairSideRV += impact * 1.2;
            r.skirtPitchV -= impact * 1.8;
            if (impact > 1.4) {
              const onHardwoodLand = !(Math.abs(a.x) < 2.25 && a.z > -1.35 && a.z < 1.95);
              if (audio.playHeelClick) {
                audio.playHeelClick({
                  hardwood: onHardwoodLand,
                  pitch: (a.profile?.isFemale ? 1.02 : 0.74),
                  volume: clamp(0.16 + impact * 0.04, 0.16, 0.34)
                });
              } else {
                audio.playClick();
              }
            }
            if (impact > 2.2) {
              if (a.z < -1.55 && Math.abs(a.x) < 1.85) {
                a.pose = 'seated';
                a.arrivedPose = 'seated';
              }
              speakActorLine(a, buildPersonalityLine(a, 'land'), a.emotion);
            }
          }
        }
        if (a.landSquish > 0) {
          a.landSquish = Math.max(0, a.landSquish - dt * 5.2);
        }

        // Spring-Damper 3D Ragdoll Joint Integration (Balanced springy recovery OR Loose floppy ragdoll!)
        const isLoose = ragdollMode === 'loose';
        const kSpring = isLoose ? 1.8 : 11.5;
        const cDamp = isLoose ? 2.4 : 5.4;
        const stepJoint = (key, vKey, lim, gravTarget = 0) => {
          const val = r[key] || 0;
          const vel = r[vKey] || 0;
          const acc = -kSpring * (val - gravTarget) - cDamp * vel;
          const nv = vel + acc * dt;
          let nx = val + nv * dt;
          if (nx > lim) { nx = lim; r[vKey] = -Math.abs(nv) * 0.35; }
          else if (nx < -lim) { nx = -lim; r[vKey] = Math.abs(nv) * 0.35; }
          else r[vKey] = nv;
          r[key] = Math.abs(nx) < 0.0005 && Math.abs(r[vKey]) < 0.002 ? 0 : nx;
        };
        const liftedDroop = a.isLifted ? 0.55 : (isLoose ? 0.14 : 0);
        stepJoint('rootPitch', 'rootPitchV', 0.65, a.isLifted ? 0.12 : 0);
        stepJoint('rootRoll', 'rootRollV', 0.55, 0);
        stepJoint('torsoPitch', 'torsoPitchV', 0.82, liftedDroop * 0.28);
        stepJoint('torsoYaw', 'torsoYawV', 1.05, 0);
        stepJoint('torsoRoll', 'torsoRollV', 0.68, 0);
        stepJoint('headPitch', 'headPitchV', 0.85, liftedDroop * 0.35);
        stepJoint('headYaw', 'headYawV', 1.10, 0);
        stepJoint('headRoll', 'headRollV', 0.65, 0);
        stepJoint('armLPitch', 'armLPitchV', 1.75, a.isLifted ? -0.45 : liftedDroop * 0.4);
        stepJoint('armLRoll', 'armLRollV', 1.25, a.isLifted ? -0.25 : 0);
        stepJoint('elbowL', 'elbowLV', 1.45, 0);
        stepJoint('armRPitch', 'armRPitchV', 1.75, a.isLifted ? -0.45 : liftedDroop * 0.4);
        stepJoint('armRRoll', 'armRRollV', 1.25, a.isLifted ? 0.25 : 0);
        stepJoint('elbowR', 'elbowRV', 1.45, 0);
        stepJoint('legLPitch', 'legLPitchV', 1.15, a.isLifted ? 0.32 : 0);
        stepJoint('legRPitch', 'legRPitchV', 1.15, a.isLifted ? -0.22 : 0);
        stepJoint('kneeL', 'kneeLV', 1.35, a.isLifted ? 0.55 : 0);
        stepJoint('kneeR', 'kneeRV', 1.35, a.isLifted ? 0.38 : 0);

        // Coupled Hair & Stretchy Skirt Cloth Ragdoll Pendulum Physics (Wind blows strongly TOWARD THE BACK OF THE ROOM -Z!)
        const wmNow = STUDIO_WIND_MODES[windModeIdx] || STUDIO_WIND_MODES[1];
        const wGust = 0.74 + 0.26 * Math.sin(t * 1.75 + a.slotIdx * 1.3) + 0.18 * Math.cos(t * 3.3 + a.x);
        const wCurX = wmNow.strength * 0.12 * Math.sin(t * 1.45 + a.slotIdx);
        const wCurZ = -wmNow.strength * 0.82 * wGust;
        const cosYaw = Math.cos(a.yaw), sinYaw = Math.sin(a.yaw);
        const wLocR = wCurX * cosYaw - wCurZ * sinYaw;
        const wLocF = wCurX * sinYaw + wCurZ * cosYaw;

        // Couple head/torso angular velocity & body linear velocity directly into hair & bouncy stretchy skirt inertia!
        r.hairBackPitchV += (-(r.headPitchV || 0) * 0.44 - (r.torsoPitchV || 0) * 0.30 + a.speedRatio * 2.0) * dt * 3.8;
        r.hairBackRollV += (-(r.headRollV || 0) * 0.50 - (r.torsoYawV || 0) * 0.36) * dt * 3.9;
        r.hairSideLV += (-(r.headRollV || 0) * 0.44 + (r.headYawV || 0) * 0.28) * dt * 3.9;
        r.hairSideRV += (-(r.headRollV || 0) * 0.44 - (r.headYawV || 0) * 0.28) * dt * 3.9;
        r.skirtPitchV += (-(r.torsoPitchV || 0) * 0.62 - (r.rootPitchV || 0) * 0.72 + a.speedRatio * 2.4) * dt * 4.4;
        r.skirtRollV += (-(r.rootRollV || 0) * 0.76 - (r.torsoYawV || 0) * 0.56) * dt * 4.4;

        const stepSoft = (key, vKey, lim, kS, cD, target) => {
          const val = r[key] || 0;
          const vel = r[vKey] || 0;
          const nv = vel + (-kS * (val - target) - cD * vel) * dt;
          let nx = val + nv * dt;
          if (nx > lim) { nx = lim; r[vKey] = -Math.abs(nv) * 0.34; }
          else if (nx < -lim) { nx = -lim; r[vKey] = Math.abs(nv) * 0.34; }
          else r[vKey] = nv;
          r[key] = nx;
        };
        const softK = isLoose ? 3.8 : 7.8;
        const softD = isLoose ? 1.6 : 2.8;
        stepSoft('hairBackPitch', 'hairBackPitchV', 0.95, softK, softD, -wLocF * 0.58 + (a.isLifted ? 0.32 : 0));
        stepSoft('hairBackRoll', 'hairBackRollV', 0.85, softK, softD, wLocR * 0.72);
        stepSoft('hairSideL', 'hairSideLV', 0.75, softK * 1.1, softD, wLocR * 0.65 - 0.04 * wmNow.strength);
        stepSoft('hairSideR', 'hairSideRV', 0.75, softK * 1.1, softD, wLocR * 0.65 + 0.04 * wmNow.strength);
        stepSoft('skirtPitch', 'skirtPitchV', 0.96, softK * 0.95, softD * 0.92, -wLocF * 0.74);
        stepSoft('skirtRoll', 'skirtRollV', 0.88, softK * 0.95, softD * 0.92, wLocR * 0.76);

        // Ragdoll horizontal momentum across the studio carpet!
        if (Math.hypot(r.vx, r.vz) > 0.02) {
          a.x = clamp(a.x + r.vx * dt, -3.5, 3.5);
          a.z = clamp(a.z + r.vz * dt, -2.15, 2.35);
          a.targetX = a.x;
          a.targetZ = a.z;
          const fric = Math.exp(-dt * (a.y > 0.05 ? 1.2 : 5.2));
          r.vx *= fric;
          r.vz *= fric;
        } else {
          r.vx = 0; r.vz = 0;
        }

        // Real 3D Collar Leash Physics — pulls neck/head/torso & walks OR crawls smoothly behind the taut chain!
        let leashPulling = false;
        if (a.leashActive && a.leashEnd) {
          const cPos = a.lastHandles?.collar || [a.x, a.y + (a.pose === 'crawl' ? 0.54 : a.pose === 'kneel' ? 0.96 : 1.44), a.z];
          const ldx = a.leashEnd.x - cPos[0];
          const ldy = a.leashEnd.y - cPos[1];
          const ldz = a.leashEnd.z - cPos[2];
          const lDist = Math.hypot(ldx, ldy, ldz);
          const lHoriz = Math.hypot(ldx, ldz);
          const restLen = 0.62;

          if (lDist > restLen) {
            leashPulling = true;
            const tension = clamp((lDist - restLen) / 0.52, 0, 2.2);
            if (lHoriz > 0.06) {
              const leashYaw = Math.atan2(ldx, ldz);
              a.targetYaw = leashYaw;
              a.yaw = normAngle(a.yaw + normAngle(leashYaw - a.yaw) * Math.min(1, dt * (7.5 + tension * 4)));
            }
            // Pull head, neck & torso realistically toward the taut collar leash!
            const cosA = Math.cos(a.yaw), sinA = Math.sin(a.yaw);
            const locRight = (ldx * cosA - ldz * sinA) / Math.max(0.1, lDist);
            const locUp = ldy / Math.max(0.1, lDist);
            r.headYawV += clamp(locRight * 12 * tension, -12, 12) * dt * 8;
            r.headPitchV += clamp(-locUp * 11 * tension, -12, 12) * dt * 8;
            r.torsoPitchV += clamp((0.36 - locUp * 0.45) * 9 * tension, -10, 10) * dt * 6;
            r.torsoRollV += clamp(-locRight * 6 * tension, -8, 8) * dt * 6;

            // Transition kneeling -> crawling smoothly when pulled, or lower to crawl if leash held near floor!
            if (a.pose === 'kneel' && tension > 0.25) {
              a.pose = 'crawl';
              a.arrivedPose = 'crawl';
            } else if ((a.pose === 'seated' || a.pose === 'couch_lounge') && tension > 0.45) {
              a.pose = 'standing';
              a.arrivedPose = 'standing';
            } else if (a.pose !== 'crawl' && a.leashEnd.y < 0.56 && tension > 0.72) {
              a.pose = 'crawl';
              a.arrivedPose = 'crawl';
            }

            // Pull her body smoothly along the studio floor behind the leash!
            if (lHoriz > 0.18) {
              const pullSpd = Math.min(2.8, (a.pose === 'crawl' ? 0.95 : 1.25) + tension * 1.25);
              const step = Math.min(lHoriz - 0.16, pullSpd * dt);
              a.x = clamp(a.x + (ldx / lHoriz) * step, -3.5, 3.5);
              a.z = clamp(a.z + (ldz / lHoriz) * step, -2.15, 2.35);
              a.targetX = a.x;
              a.targetZ = a.z;
              const prevStepL = Math.floor((a.walkPhase || 0) / Math.PI);
              a.walkPhase += dt * (a.pose === 'crawl' ? 7.6 : 9.8);
              a.speedRatio = Math.min(1, a.speedRatio + dt * 6.5);
              const nextStepL = Math.floor(a.walkPhase / Math.PI);
              if (nextStepL !== prevStepL && a.pose !== 'crawl' && a.pose !== 'kneel' && a.y < 0.06 && audio.playHeelClick) {
                const onHardwood = !(Math.abs(a.x) < 2.25 && a.z > -1.35 && a.z < 1.95);
                audio.playHeelClick({
                  hardwood: onHardwood,
                  pitch: (a.profile?.isFemale ? 1.02 : 0.72),
                  volume: clamp(0.16 + a.speedRatio * 0.12, 0.14, 0.28)
                });
              }
            }
          }
        }

        const dx = a.targetX - a.x;
        const dz = a.targetZ - a.z;
        const dist = Math.hypot(dx, dz);
        if (!leashPulling && dist > 0.04) {
          const speed = Math.min(2.3, Math.max(0.95, dist * 2.2));
          const step = Math.min(dist, speed * dt);
          a.x += (dx / dist) * step;
          a.z += (dz / dist) * step;
          const moveYaw = Math.atan2(dx, dz);
          a.yaw = normAngle(a.yaw + normAngle(moveYaw - a.yaw) * Math.min(1, dt * 10));
          const prevStepW = Math.floor((a.walkPhase || 0) / Math.PI);
          a.walkPhase += dt * (a.pose === 'crawl' ? 7.5 : 9.5);
          a.speedRatio = Math.min(1, a.speedRatio + dt * 6);
          const nextStepW = Math.floor(a.walkPhase / Math.PI);
          if (nextStepW !== prevStepW && a.pose !== 'crawl' && a.pose !== 'kneel' && a.y < 0.06 && audio.playHeelClick) {
            const onHardwood = !(Math.abs(a.x) < 2.25 && a.z > -1.35 && a.z < 1.95);
            audio.playHeelClick({
              hardwood: onHardwood,
              pitch: (a.profile?.isFemale ? 1.02 : 0.72),
              volume: clamp(0.16 + a.speedRatio * 0.12, 0.14, 0.28)
            });
          }
        } else if (!leashPulling) {
          a.x = a.targetX;
          a.z = a.targetZ;
          a.speedRatio = Math.max(0, a.speedRatio - dt * 8);
          a.yaw = normAngle(a.yaw + normAngle(a.targetYaw - a.yaw) * Math.min(1, dt * 7));
          if (a.pose !== a.arrivedPose) {
            a.pose = a.arrivedPose;
            renderControlsDeck();
          }
        }

        // Real-time WebAudio/HTML5 voice waveform + smooth syllable lip-sync!
        const vCharId = a.charDef.voiceCharId || a.charDef.id;
        const audioLip = voice.getLipSyncLevel ? voice.getLipSyncLevel(vCharId) : 0;
        const isSpk = a.voiceLive || nowMs < a.speakingUntil || audioLip > 0.02;
        const targetLip = audioLip > 0.02
          ? audioLip
          : isSpk
            ? Math.max(0.10, Math.min(0.95, 0.44 + 0.34 * Math.sin(t * 16.5 + a.slotIdx) + 0.22 * Math.sin(t * 27.0)))
            : 0;
        a.smoothLip += (targetLip - a.smoothLip) * Math.min(1, dt * 22);
      });

      if (cam.followActive) {
        const act = actors[selectedSlot];
        if (act) {
          cam.goalTX = act.x;
          cam.goalTZ = act.z;
          cam.goalTY = act.y + getActorCloseupTargetY(act);
        }
      }

      const smooth = Math.min(1, dt * 6.5);
      cam.yaw += normAngle(cam.goalYaw - cam.yaw) * smooth;
      cam.pitch += (cam.goalPitch - cam.pitch) * smooth;
      cam.dist += (cam.goalDist - cam.dist) * smooth;
      cam.targetX += (cam.goalTX - cam.targetX) * smooth;
      cam.targetY += (cam.goalTY - cam.targetY) * smooth;
      cam.targetZ += (cam.goalTZ - cam.targetZ) * smooth;

      if (floorRing) {
        floorRing.life -= dt * 1.15;
        if (floorRing.life <= 0) floorRing = null;
      }

      const activeWindObj = STUDIO_WIND_MODES[windModeIdx] || STUDIO_WIND_MODES[1];
      if (Math.random() < (0.07 + activeWindObj.strength * 0.18) && engine.emitParticle) {
        const isWindMote = activeWindObj.strength > 0.05 && Math.random() < 0.78;
        engine.emitParticle({
          x: isWindMote ? (Math.random() - 0.5) * 3.8 : (Math.random() - 0.5) * 6.5,
          y: isWindMote ? 0.55 + Math.random() * 1.55 : 0.8 + Math.random() * 2.4,
          z: isWindMote ? 1.6 + Math.random() * 0.9 : -2.4 + Math.random() * 3.4,
          vx: isWindMote ? ((Math.random() - 0.5) * 0.45) : (Math.random() - 0.5) * 0.08,
          vy: isWindMote ? (0.08 + Math.random() * 0.16) : 0.04 + Math.random() * 0.08,
          vz: isWindMote ? -(1.25 + activeWindObj.strength * 2.8) : (Math.random() - 0.5) * 0.08,
          color: isWindMote ? [0.92, 0.96, 1.0, 0.26] : [1.0, 0.92, 0.78, 0.22],
          size: isWindMote ? 0.34 : 0.45,
          life: isWindMote ? 1.7 : 2.2,
          ambient: false
        });
      }
    }

    const eye = getCameraEye();
    const activeLightMode = STUDIO_LIGHTING_MODES[lightingModeId] || STUDIO_LIGHTING_MODES.pink_glam;
    engine.beginFrame(eye, [cam.targetX, cam.targetY, cam.targetZ], {
      fovDeg: 48,
      near: 0.16,
      far: 60,
      clearRgb: activeLightMode.clearRgb
    });

    drawStudioRoom(t);

    // Wind blows strongly TOWARD THE BACK OF THE ROOM (-Z) with organic runway lift & cross-swirl!
    const wmRender = STUDIO_WIND_MODES[windModeIdx] || STUDIO_WIND_MODES[1];
    const gustRender = 0.74 + 0.26 * Math.sin(t * 1.75) + 0.18 * Math.cos(t * 3.3);
    const studioWindVec = {
      x: wmRender.strength * 0.12 * Math.sin(t * 1.45),
      y: wmRender.strength * 0.13 * (0.55 + 0.45 * Math.sin(t * 2.4)),
      z: -wmRender.strength * 0.78 * gustRender,
      strength: wmRender.strength
    };
    const studioSurfBounds = [0.025, 0.505, 0.568, 1.0];

    const headMarkers = [];
    actors.forEach((a, idx) => {
      if (!a.profile) return;
      const isSpk = a.voiceLive || nowMs < a.speakingUntil || a.smoothLip > 0.06;
      const metrics = drawDetailedCharacter3D(engine, a.profile, {
        x: a.x,
        y: a.y,
        z: a.z,
        yaw: a.yaw,
        time: t,
        walkPhase: a.walkPhase,
        speedRatio: a.speedRatio,
        pose: a.pose,
        emotion: a.emotion,
        lipSync: a.smoothLip,
        outfitId: a.outfitId,
        hairOverride: a.hairOverride,
        accessoryOverride: a.accessoryOverride || 'auto',
        speaking: isSpk,
        selected: idx === selectedSlot,
        dragPose: a.dragPose,
        rag: a.rag,
        landSquish: a.landSquish,
        effortLevel: (a.effort || 65) / 100,
        wind: studioWindVec,
        studioSurf: studioSurfBounds,
        mouthControl: a.mouth
      });
      a.lastHandles = metrics.handles;
      headMarkers.push({ actor: a, idx, y: metrics.headWorldY + 0.18, isSpk });

      // REAL 3D CATENARY METALLIC CHAIN / LEATHER COLLAR LEASH (connects Collar O-Ring -> Draggable 3D Handle!)
      if (a.leashActive && a.leashEnd && metrics.handles?.collar) {
        const cPos = metrics.handles.collar;
        const p0x = cPos[0], p0y = cPos[1], p0z = cPos[2];
        const p1x = a.leashEnd.x, p1y = a.leashEnd.y, p1z = a.leashEnd.z;
        const distL = Math.hypot(p1x - p0x, p1y - p0y, p1z - p0z);
        const restLen = 0.96;
        const slackSag = distL < restLen ? Math.sqrt(Math.max(0, restLen * restLen - distL * distL)) * 0.42 : 0.015;
        const isPink = a.accessoryOverride === 'y2k_bunny' || (a.accessoryOverride === 'heart_choker' && a.outfitId === 'pink_velvet');
        const chainMat = isPink
          ? { color: [0.98, 0.44, 0.72, 1], roughness: 0.14, metalness: 0.82, emissive: 0.14, procTex: 6.0 }
          : { color: [0.90, 0.94, 0.99, 1], roughness: 0.10, metalness: 0.96, emissive: 0.14, procTex: 6.0 };
        const claspMat = { color: [0.98, 0.84, 0.38, 1], roughness: 0.12, metalness: 0.95, emissive: 0.15, procTex: 6.0 };
        const handleLoopMat = { color: [0.08, 0.07, 0.10, 1], roughness: 0.18, metalness: 0.34, procTex: 6.0 };

        // Bold gleaming trigger clasp directly hooked onto the front collar O-ring!
        engine.drawPart('sphere', p0x, p0y, p0z, 0, 0, 0, 0.030, 0.030, 0.030, claspMat);

        const segs = 18;
        let prevX = p0x, prevY = p0y, prevZ = p0z;
        for (let si = 1; si <= segs; si++) {
          const u = si / segs;
          const sag = 4 * u * (1 - u) * slackSag;
          const nx = p0x + (p1x - p0x) * u;
          const ny = Math.max(0.036, p0y + (p1y - p0y) * u - sag);
          const nz = p0z + (p1z - p0z) * u;
          const segDx = nx - prevX, segDy = ny - prevY, segDz = nz - prevZ;
          const segLen = Math.hypot(segDx, segDy, segDz) || 0.001;
          const midX = (prevX + nx) * 0.5, midY = (prevY + ny) * 0.5, midZ = (prevZ + nz) * 0.5;
          const ry = Math.atan2(segDx, segDz);
          const rx = Math.atan2(Math.hypot(segDx, segDz), segDy);
          // Bold interlocking metallic silver chain links clearly visible from Wide & Close-Up angles!
          const linkW = si % 2 === 0 ? 0.028 : 0.016;
          const linkD = si % 2 === 0 ? 0.016 : 0.028;
          engine.drawPart('cyl', midX, midY, midZ, rx, ry, 0, linkW, segLen * 1.22, linkD, chainMat);
          if (si % 2 === 0) {
            engine.drawPart('sphere', midX, midY, midZ, 0, 0, 0, 0.022, 0.022, 0.022, chainMat);
          }
          prevX = nx; prevY = ny; prevZ = nz;
        }
        // Stylish 3D Black Leather Loop Handle + Chrome Grip Ring at the draggable leash endpoint!
        const hYaw = Math.atan2(p1x - p0x, p1z - p0z);
        engine.drawPart('sphere', p1x, p1y, p1z, 0, 0, 0, 0.044, 0.044, 0.044, claspMat);
        engine.drawPart('cyl', p1x, p1y + 0.095, p1z, 0.18, hYaw, 0, 0.032, 0.18, 0.022, handleLoopMat);
        engine.drawPart('box', p1x, p1y + 0.185, p1z, 0, hYaw, 0, 0.135, 0.030, 0.030, handleLoopMat);
      }
    });

    engine.endFrame();

    // 2D Projected Nameplates + 16 Interactive 3D Touch & Pose Handles!
    hudCtx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    const scaleTxt = Math.max(1, hudCanvas.width / 1000);

    if (showHandles) {
      const selAct = actors[selectedSlot];
      if (selAct?.lastHandles) {
        const activePart = pointerState?.mode === 'drag_part' && pointerState.actorIdx === selectedSlot
          ? pointerState.part
          : hoveredHandle?.actorIdx === selectedSlot
            ? hoveredHandle.part
            : null;
        Object.entries(selAct.lastHandles).forEach(([pk, pos]) => {
          const hy = pk === 'head' ? pos[1] + 0.115 : pos[1];
          const p = engine.project(pos[0], hy, pos[2]);
          if (!p) return;
          const isHot = activePart === pk;
          const isCollar = pk === 'collar';
          const isCore = pk === 'waist' || pk === 'head' || pk === 'handL' || pk === 'handR' || isCollar;
          const rad = (isHot ? 10.5 : isCollar ? 6.8 : isCore ? 6.0 : 4.4) * scaleTxt;
          hudCtx.beginPath();
          hudCtx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          hudCtx.fillStyle = isHot
            ? 'rgba(250, 204, 21, 0.56)'
            : isCollar
              ? 'rgba(244, 114, 182, 0.34)'
              : pk === 'waist'
                ? 'rgba(56, 189, 248, 0.24)'
                : 'rgba(250, 204, 21, 0.16)';
          hudCtx.fill();
          hudCtx.lineWidth = (isHot ? 2.4 : isCollar ? 1.8 : 1.3) * scaleTxt;
          hudCtx.strokeStyle = isHot
            ? '#fef08a'
            : isCollar
              ? '#f472b6'
              : pk === 'waist'
                ? 'rgba(56, 189, 248, 0.72)'
                : 'rgba(250, 204, 21, 0.55)';
          hudCtx.stroke();
          if (isHot) {
            const lbl = HANDLE_LABELS[pk] || pk;
            hudCtx.font = `800 ${Math.round(11 * scaleTxt)}px system-ui, sans-serif`;
            const tw = hudCtx.measureText(lbl).width + 12 * scaleTxt;
            const th = 19 * scaleTxt;
            hudCtx.fillStyle = 'rgba(15, 8, 28, 0.90)';
            hudCtx.beginPath();
            hudCtx.roundRect(p.x - tw * 0.5, p.y - rad - th - 4 * scaleTxt, tw, th, 8 * scaleTxt);
            hudCtx.fill();
            hudCtx.fillStyle = '#fde047';
            hudCtx.textAlign = 'center';
            hudCtx.textBaseline = 'middle';
            hudCtx.fillText(lbl, p.x, p.y - rad - th * 0.5 - 4 * scaleTxt);
          }
        });
      }
    }

    // Draggable 3D Collar Leash Handle Indicator on HUD!
    actors.forEach((a, idx) => {
      if (!a.leashActive || !a.leashEnd) return;
      const lp = engine.project(a.leashEnd.x, a.leashEnd.y + 0.06, a.leashEnd.z);
      if (!lp) return;
      const isHotL = hoveredLeashIdx === idx || (pointerState?.mode === 'drag_leash' && pointerState.actorIdx === idx);
      const rad = (isHotL ? 15 : 11.5) * scaleTxt;
      hudCtx.beginPath();
      hudCtx.arc(lp.x, lp.y, rad, 0, Math.PI * 2);
      hudCtx.fillStyle = isHotL ? 'rgba(244, 114, 182, 0.62)' : 'rgba(244, 114, 182, 0.28)';
      hudCtx.fill();
      hudCtx.lineWidth = (isHotL ? 2.8 : 2.0) * scaleTxt;
      hudCtx.strokeStyle = isHotL ? '#fef08a' : '#f472b6';
      hudCtx.stroke();
      const lbl = `⛓️ Pull ${a.charDef.name.split(' ')[0]}'s Leash`;
      hudCtx.font = `800 ${Math.round(10.5 * scaleTxt)}px system-ui, sans-serif`;
      const tw = hudCtx.measureText(lbl).width + 12 * scaleTxt;
      const th = 19 * scaleTxt;
      hudCtx.fillStyle = 'rgba(18, 8, 30, 0.88)';
      hudCtx.beginPath();
      hudCtx.roundRect(lp.x - tw * 0.5, lp.y - rad - th - 4 * scaleTxt, tw, th, 8 * scaleTxt);
      hudCtx.fill();
      hudCtx.fillStyle = '#fbcfe8';
      hudCtx.textAlign = 'center';
      hudCtx.textBaseline = 'middle';
      hudCtx.fillText(lbl, lp.x, lp.y - rad - th * 0.5 - 4 * scaleTxt);
    });

    headMarkers.forEach(({ actor, idx, y, isSpk }) => {
      if (cam.followActive && idx !== selectedSlot) return;
      const p = engine.project(actor.x, y + (idx === 1 ? 0.18 : 0.02), actor.z);
      if (!p) return;
      const isSel = idx === selectedSlot;
      const emoObj = STUDIO_EMOTIONS.find((e) => e.id === actor.emotion);
      const label = `${isSel ? '⭐ ' : ''}${actor.charDef.name.split(' ')[0]} ${emoObj?.icon || ''}${isSpk ? ' 🎙️' : ''}`;
      hudCtx.font = `800 ${Math.round(12 * scaleTxt)}px system-ui, sans-serif`;
      const tw = hudCtx.measureText(label).width + 16 * scaleTxt;
      const th = 22 * scaleTxt;
      const bx = p.x - tw * 0.5;
      const by = p.y - th * 0.5;
      hudCtx.fillStyle = isSel ? 'rgba(42, 18, 56, 0.88)' : 'rgba(12, 8, 22, 0.72)';
      hudCtx.strokeStyle = isSel ? '#facc15' : 'rgba(255, 255, 255, 0.25)';
      hudCtx.lineWidth = 1.5 * scaleTxt;
      hudCtx.beginPath();
      hudCtx.roundRect(bx, by, tw, th, 10 * scaleTxt);
      hudCtx.fill();
      hudCtx.stroke();
      hudCtx.fillStyle = isSel ? '#fef08a' : '#f8fafc';
      hudCtx.textAlign = 'center';
      hudCtx.textBaseline = 'middle';
      hudCtx.fillText(label, p.x, p.y);
    });
  }

  rafId = requestAnimationFrame(frame);

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(rafId);
    try { activeRec?.stop?.(); } catch {}
    stageWrap.removeEventListener('contextmenu', onStageContextMenu);
    glCanvas.removeEventListener('pointerdown', onCanvasDown);
    glCanvas.removeEventListener('pointermove', onCanvasMove);
    glCanvas.removeEventListener('pointerup', onCanvasUp);
    glCanvas.removeEventListener('pointercancel', onCanvasUp);
    glCanvas.removeEventListener('wheel', onWheel);
    root.removeEventListener('submit', onRootSubmit);
    window.removeEventListener('keydown', onKeyDown);
    root.removeEventListener('click', onRootClick);
    root.removeEventListener('input', onRootInput);
    root.removeEventListener('change', onRootChange);
    try { unbindQol?.(); } catch {}
    gamepad.setMinigameHandler(null);
    try { engine?.dispose?.(); } catch {}
    releaseGameOrientation();
    onFinish({ completed: true });
  };

  activeCleanup = cleanup;
  const exitBtn = root.querySelector('#cs3d-exit-btn');
  if (exitBtn) exitBtn.addEventListener('click', cleanup, { once: true });
  return cleanup;
}
