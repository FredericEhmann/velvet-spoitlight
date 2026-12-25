// Velvet & Spotlight — 🎬🛋️ 3D CASTING STUDIO LOUNGE V3 (INTERACTIVE SFW 3D STAGE)
// Hardware-accelerated WebGL 3D studio room with ALL 11 AAA visual features:
//   • Sculpted hourglass feminine & athletic masculine 3D models with ethnic/regional features & personalities
//   • Realistic openable 3D mouth (upper/lower teeth + pink tongue) with REAL-TIME AUDIO LIP-SYNC!
//   • 8 live 3D facial emotions (animated 3D eyebrows, eyelids, eye gaze, cheek blush & mouth expressions)
//   • Articulated 5-fingered hands with manicured fingernails + 10 layered 3D hairstyles + 9 feminine SFW outfits
//   • Direct 3D Grab-and-Drag posing on Head, Shoulders, Hands/Arms, Legs/Feet & Torso!
//   • Director Talk & Order Bar (text + mic) so you can chat with characters & order them around with voiced replies!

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
  STUDIO_EMOTIONS,
  STUDIO_HAIRSTYLES,
  STUDIO_SFW_OUTFITS,
  createCharacter3dProfile,
  drawDetailedCharacter3D,
  ensureCharacter3dMeshes
} from '../engine/character3dBuilder.js';
import {
  bindMgQolToolbar,
  renderGameAudioToggleButtonsHtml,
  safeFrameDt
} from '../engine/minigameAssists.js';
import { filterCharactersBySpokenLanguages } from '../engine/languagePreferences.js';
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

function makeEmptyDragPose() {
  return {
    headYaw: 0,
    headPitch: 0,
    torsoPitch: 0,
    torsoYaw: 0,
    torsoRoll: 0,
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
  { id: 'seated', icon: '🛋️', label: 'Sit' },
  { id: 'couch_lounge', icon: '🥂', label: 'Lounge' },
  { id: 'spotlight', icon: '🌟', label: 'Runway' },
  { id: 'wave', icon: '👋', label: 'Wave' },
  { id: 'peace', icon: '✌️', label: 'Peace' },
  { id: 'confident', icon: '💃', label: 'Confident' },
  { id: 'ballet', icon: '🩰', label: 'Dance' },
  { id: 'hero', icon: '⚡', label: 'Action' },
  { id: 'rehearse', icon: '📜', label: 'Rehearse' },
  { id: 'shy_pose', icon: '🌸', label: 'Shy' },
  { id: 'bow', icon: '🎭', label: 'Curtsey' }
];

const CAMERA_PRESETS = {
  wide: { yaw: 0.0, pitch: 0.21, dist: 4.85, targetX: 0.0, targetY: 1.12, targetZ: -0.95 },
  couch: { yaw: 0.06, pitch: 0.14, dist: 3.35, targetX: 0.0, targetY: 1.04, targetZ: -1.95 },
  closeup: { yaw: 0.06, pitch: 0.05, dist: 1.28, targetX: 0.0, targetY: 1.50, targetZ: 0.0, followActive: true },
  angle: { yaw: 0.56, pitch: 0.20, dist: 4.65, targetX: 0.0, targetY: 1.12, targetZ: -1.05 }
};

const HANDLE_LABELS = {
  head: '🗣️ Head',
  torso: '🧍 Body / Move',
  shoulderL: '💪 L-Shoulder',
  shoulderR: '💪 R-Shoulder',
  handL: '🖐️ L-Hand',
  handR: '🖐️ R-Hand',
  footL: '👠 L-Leg',
  footR: '👠 R-Leg'
};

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
  g.font = 'bold 34px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('VELVET CASTING STUDIO', 256, 52);
  g.fillStyle = '#f472b6';
  g.font = 'bold 18px system-ui, sans-serif';
  g.fillText('★  LIVE 3D AUDITION LOUNGE  ★', 256, 92);
  g.restore();
  return c;
}

// =========================================================================
// PERSONALITY-DRIVEN DIALOGUE & BILINGUAL DIRECTOR ORDER GENERATOR
// =========================================================================
function buildPersonalityLine(actor, kind = 'audition', extra = '', lang = 'en') {
  const first = String(actor.charDef?.name || 'Star').split(' ')[0];
  const origin = actor.charDef?.origin || actor.profile?.heritageLabel || 'around the world';
  const role = actor.charDef?.role || 'Lead Performer';
  const pid = actor.profile?.personalityId || 'warm_charming';
  const canFlirt = isFlirtAllowedForCharacter(actor.charDef);
  const de = lang === 'de';

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  if (kind === 'drag') {
    const partLabel = extra || 'pose';
    if (de) {
      if (pid === 'shy_sweet') return `Oh! So hältst du mein ${partLabel}... gefällt dir dieser Winkel, Regisseur?`;
      if (pid === 'playful_tease' && canFlirt) return `Haha, sehr direkt! Du stellst mein ${partLabel} genau ins beste Licht, oder?`;
      if (pid === 'confident_diva') return `Perfekte Korrektur! Genau so kommt mein ${partLabel} vor der Hauptkamera richtig zur Geltung!`;
      return `Verstanden! Ich halte mein ${partLabel} genau so für die Kamera!`;
    }
    if (pid === 'shy_sweet') return `Oh! Adjusting my ${partLabel} like that... I hope this angle looks great for you, Director!`;
    if (pid === 'playful_tease' && canFlirt) return `Ooh, hands-on direction! You really know how to angle my ${partLabel} for the spotlight, don't you?`;
    if (pid === 'confident_diva') return `Mmm, sharp eye, Director! Positioning my ${partLabel} right here gives us a magazine cover shot!`;
    if (pid === 'energetic_bubbly') return `Whoa, nice! Holding my ${partLabel} right there feels super dynamic—roll camera!`;
    if (pid === 'cool_mysterious') return `Interesting choice... holding my ${partLabel} here actually frames the shadow really nicely.`;
    return `Got it! Holding my ${partLabel} right where you posed me, Director!`;
  }

  if (kind === 'order_ack') {
    if (de) {
      if (pid === 'shy_sweet') return `Sehr gerne, Regisseur! ${extra} — ist es so gut?`;
      if (pid === 'confident_diva') return `Überlass das mir! ${extra} — die Kamera wird es lieben!`;
      if (pid === 'playful_tease') return `Dein Wunsch ist mir Befehl! ${extra} — schau genau hin!`;
      return `Alles klar! ${extra} — bereit für deinen nächsten Einsatz!`;
    }
    if (pid === 'shy_sweet') return `Of course, Director! ${extra}—tell me if you want me to adjust anything else!`;
    if (pid === 'confident_diva') return `Consider it done! ${extra}—now watch how I own this frame!`;
    if (pid === 'playful_tease') return `Ooh, I love when you take charge! ${extra}—how does that look from your chair?`;
    if (pid === 'energetic_bubbly') return `Yes!! ${extra}—this audition is already so much fun!`;
    if (pid === 'cool_mysterious') return `Smooth call. ${extra}—ready whenever you call action.`;
    if (pid === 'bold_leader') return `On it! ${extra}—give me the next cue and I'll nail it!`;
    return `You got it, Director! ${extra}—ready for my close-up!`;
  }

  if (kind === 'intro') {
    if (de) {
      return `Hi, ich bin ${first} aus ${origin}! Als ${role} liebe ich echte Emotionen vor der Kamera. Sag mir einfach, welche Pose oder Stimmung du möchtest!`;
    }
    return `Hi Director! I'm ${first}, originally from ${origin}. As a ${role}, my style is ${actor.profile?.personality?.label?.toLowerCase() || 'expressive'}—just talk to me or drag my pose into place anytime!`;
  }

  if (kind === 'compliment') {
    if (de) {
      return canFlirt
        ? `Aw, danke! Jetzt werde ich richtig rot vor der Kamera... du weißt genau, wie man mein bestes Lächeln hervorlockt!`
        : `Vielen Dank, Regisseur! Dein Lob gibt mir sofort richtig Energie für die nächste Szene!`;
    }
    if (pid === 'shy_sweet') return `Aww, thank you so much! You're making me blush under the studio lights—I'll give you my very best performance!`;
    if (pid === 'playful_tease' && canFlirt) return `Keep complimenting me like that and I might steal the whole show, Director!`;
    if (pid === 'confident_diva') return `Well, thank you—great casting starts with recognizing star power when you see it!`;
    return `Thank you! Hearing that from the director makes me shine even brighter on set!`;
  }

  if (kind === 'emotion') {
    const emo = extra || actor.emotion;
    const map = {
      happy: de ? 'Schau mal—mein strahlendstes Lächeln für dich!' : 'Here comes my brightest, warmest smile just for the main lens!',
      flirty: canFlirt
        ? (de ? 'Na, gefällt dir dieser Blick, Regisseur?' : 'Ooh, giving the camera a little playful charm—how is this look?')
        : (de ? 'Ein charmantes Zwinkern für die Kamera!' : 'Giving the lens a fun, charismatic wink!'),
      confident: de ? 'Volle Star-Präsenz! Niemand nimmt mir dieses Rampenlicht!' : 'Full star presence—shoulders back, eyes locked on the lens!',
      surprised: de ? 'Oh! Wahnsinn—was für eine unerwartete Wendung im Drehbuch!' : 'Whoa!! Did you just see that plot twist?! Total genuine shock!',
      shy: de ? 'Ähm... ich hoffe, ich mache das gut vor so vielen Scheinwerfern...' : 'Um... I get a little shy in close-ups, but I trust your direction!',
      angry: de ? 'Genug geredet! Jetzt zeige ich dir echtes Drama und Feuer!' : 'Enough games! You want intense fire and fierce emotion? Watch this!',
      sad: de ? 'Manchmal schmerzt eine echte Szene ganz tief im Herzen...' : 'Sometimes the quietest heartbreak hits the hardest on camera...',
      neutral: de ? 'Ganz ruhig, fokussiert und bereit für deine nächste Regieanweisung.' : 'Centered, calm, and focused—ready for your next cue, Director.'
    };
    return map[emo] || map.happy;
  }

  // Default audition / free chat reply tailored to personality & heritage
  if (de) {
    return pick([
      `Hi Regisseur, hier ist ${first}! Sag mir einfach, wohin ich gehen, was ich anziehen oder welche Emotion ich spielen soll!`,
      `Das Licht hier im Velvet Studio ist fantastisch! Soll ich eine dramatische Szene spielen oder auf der Couch entspannen?`,
      `Ich höre dir genau zu—zieh mich einfach an den Händen oder gib mir eine Anweisung im Chat!`
    ]);
  }
  const byPers = {
    shy_sweet: [
      `Hi Director, ${first} here! Tell me softly what pose or emotion you'd like and I'll do my very best.`,
      `I love rehearsing with you in this lounge—just guide my hands or tell me where to stand!`
    ],
    playful_tease: [
      `Hey Director! ${first} is all yours on set—want a runway pose, a new dress, or some witty banter?`,
      `I'm already warmed up! Order me onto the couch or into the spotlight and watch me work the camera!`
    ],
    confident_diva: [
      `Lights up on ${first}! Give me a bold cue, a red-carpet look, or a dramatic line and let's make cinema!`,
      `Every angle in this room is my good side—tell me the scene and I'll deliver it in one take!`
    ],
    energetic_bubbly: [
      `Hey hey!! ${first} reporting for duty! Let's try a dance pose, a peace sign, or a big happy reaction!`,
      `This 3D studio is SO cool! Drag my arms, switch my outfit, or chat with me anytime!`
    ],
    cool_mysterious: [
      `${first} here. The softbox lighting sets a great mood—tell me what emotion you want me to project.`,
      `I read the script twice backstage. Give me a subtle cue and watch how it plays on close-up.`
    ],
    nerdy_quirky: [
      `Mic check one-two! ${first} online and ready! Want an action hero stance, a funny line, or a quick chat?`,
      `Fun fact—I totally practiced my lip-sync and dramatic eyebrow raises just for this casting call!`
    ]
  };
  return pick(
    byPers[pid] || [
      `Hi Director! ${first} here from ${origin}—ready for your next cue, pose, or conversation!`,
      `Love the lighting in here! Talk to me anytime or drag my head, shoulders, or hands to pose me!`
    ]
  );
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
      z: startSpot.z,
      targetX: startSpot.x,
      targetZ: startSpot.z,
      yaw: startSpot.yaw,
      targetYaw: startSpot.yaw,
      pose: startSpot.pose,
      arrivedPose: startSpot.pose,
      emotion: 'happy',
      outfitId: idx === 1 ? 'signature' : idx === 0 ? 'sundress' : 'chic_blazer',
      hairOverride: 'auto',
      dragPose: makeEmptyDragPose(),
      lastHandles: null,
      walkPhase: idx * 1.9,
      speedRatio: 0,
      speakingUntil: 0,
      voiceLive: false,
      smoothLip: 0,
      lastLine: ''
    };
  });

  let selectedSlot = 1;
  let pickerOpenForSlot = null;
  let pickerQuery = '';
  let paused = false;
  let autoOrbit = false;
  let showHandles = true;
  let hoveredHandle = null; // { actorIdx, part }
  let floorRing = null;
  let chatLog = [];
  let subtitleText = '🎬 Talk to any star below, click emotions/poses, or grab & drag their head, shoulders, hands, legs or body directly in 3D!';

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
    <div class="modal-card stack" data-casting-studio-3d style="max-width:1320px;width:98vw;padding:10px 12px;gap:7px;background:radial-gradient(circle at top,#221230 0%,#0f0918 65%,#07050c 100%);border:2px solid rgba(240,184,91,0.62);">
      <!-- Top Studio Bar -->
      <div class="between" style="gap:6px;flex-wrap:wrap;padding-right:108px;">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-gold">🎬🛋️ 3D CASTING STUDIO LOUNGE</span>
          <span class="tag tag-emerald">🧍 All ${CHARACTERS.length} Stars · Lip-Sync · Grab Limbs</span>
          <span class="tag tag-violet" id="cs3d-cam-pill">🎥 Wide Studio · 360° Orbit</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          ${renderGameAudioToggleButtonsHtml({ size: 'xs' })}
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-exit-btn" data-close-modal>✕ Exit</button>
        </div>
      </div>

      <!-- Main 3D WebGL Viewport + Floating Overlay HUD -->
      <div id="cs3d-stage-wrap" style="position:relative;width:100%;aspect-ratio:${isPhone ? '16/10' : '16/9'};max-height:${isPhone ? '50vh' : '58vh'};border-radius:14px;overflow:hidden;background:#090612;border:1.5px solid rgba(240,184,91,0.45);box-shadow:0 12px 32px rgba(0,0,0,0.6);">
        <canvas id="cs3d-gl-canvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;"></canvas>
        <canvas id="cs3d-hud-canvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>

        <!-- Quick Floating Camera & Grab Handles Bar (Top-Left of Viewport) -->
        <div style="position:absolute;top:8px;left:8px;display:flex;gap:5px;flex-wrap:wrap;z-index:4;">
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="wide" style="background:rgba(12,8,24,0.78);">🎥 Wide</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="couch" style="background:rgba(12,8,24,0.78);">🛋️ Couch</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="closeup" style="background:rgba(12,8,24,0.78);">✨ Face Close-Up</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="angle" style="background:rgba(12,8,24,0.78);">🎬 Angle</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-orbit-btn" style="background:rgba(12,8,24,0.78);">🔄 Orbit</button>
          <button type="button" class="btn btn-gold btn-xs" id="cs3d-handles-btn" title="Show/hide golden grab points on head, shoulders, hands, legs & torso">✋ Grab Limbs: ON</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-reset-limbs" style="background:rgba(12,8,24,0.78);" title="Reset custom limb drag offsets">♻️ Reset Limbs</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-zoom-in" style="background:rgba(12,8,24,0.78);">➕</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-zoom-out" style="background:rgba(12,8,24,0.78);">➖</button>
        </div>

        <!-- Live Studio Subtitle / Direction Strip (Bottom of Viewport) -->
        <div id="cs3d-subtitle" style="position:absolute;left:10px;right:10px;bottom:8px;z-index:4;pointer-events:none;text-align:center;">
          <span style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(10,6,20,0.84);border:1px solid rgba(250,204,21,0.45);color:#fef3c7;font-size:0.74rem;max-width:100%;">${esc(subtitleText)}</span>
        </div>

        <!-- Cast Picker Modal Overlay inside Viewport -->
        <div id="cs3d-picker-overlay" style="display:none;position:absolute;inset:0;z-index:8;background:rgba(10,6,20,0.92);padding:12px;overflow-y:auto;"></div>
      </div>

      <!-- Director Talk & Order Chat Bar (Voice Lip-Sync + Orders!) -->
      <div class="stack" style="gap:5px;padding:7px 9px;border-radius:10px;background:rgba(24,13,38,0.88);border:1px solid rgba(250,204,21,0.34);">
        <form id="cs3d-chat-form" class="row" style="gap:6px;align-items:center;flex-wrap:nowrap;">
          <input type="text" id="cs3d-chat-input" autocomplete="off" placeholder="Talk or give an order (e.g. 'Smile and wave!', 'Sit on the couch', 'Act surprised', 'Try Floral Sundress', 'Tell me about yourself')..." style="flex:1;min-width:140px;padding:6px 10px;border-radius:8px;border:1px solid rgba(250,204,21,0.45);background:#10081c;color:#fff;font-size:0.78rem;" />
          ${hasSpeechRec ? `<button type="button" class="btn btn-ghost btn-xs" id="cs3d-mic-btn" title="Speak Director Order via Microphone">🎤 Mic</button>` : ''}
          <button type="submit" class="btn btn-gold btn-xs" id="cs3d-chat-send">🗣️ Talk / Order</button>
        </form>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          <span class="dim" style="font-size:0.65rem;font-weight:800;">⚡ QUICK ORDERS:</span>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="Smile brightly and wave at the camera!">👋 Smile & Wave</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="Act super surprised and gasp!">😮 Act Surprised</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="Strike a graceful ballet dance pose!">🩰 Dance Pose</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="Go sit and lounge on the couch!">🛋️ Couch Lounge</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="Put on the Floral Sundress!">🌸 Sundress</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="Tell me about yourself and where you're from!">💬 Introduce</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="You look amazing today!">💖 Compliment</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-quick="Everyone wave and smile!">🌟 Order All 3</button>
        </div>
        <div id="cs3d-chat-log" style="display:none;max-height:54px;overflow-y:auto;font-size:0.70rem;line-height:1.35;color:#e9d5ff;padding-top:2px;border-top:1px solid rgba(255,255,255,0.08);"></div>
      </div>

      <!-- Director Control Deck (3 Star Cards w/ Personality & Heritage, Emotions, Spots, 12 Poses, 9 Feminine Outfits & 10 Hairstyles!) -->
      <div id="cs3d-controls-deck" class="stack" style="gap:6px;"></div>
    </div>
  `;

  const glCanvas = root.querySelector('#cs3d-gl-canvas');
  const hudCanvas = root.querySelector('#cs3d-hud-canvas');
  const hudCtx = hudCanvas.getContext('2d');
  const controlsDeck = root.querySelector('#cs3d-controls-deck');
  const pickerOverlay = root.querySelector('#cs3d-picker-overlay');
  const subtitleEl = root.querySelector('#cs3d-subtitle');
  const camPillEl = root.querySelector('#cs3d-cam-pill');
  const chatForm = root.querySelector('#cs3d-chat-form');
  const chatInput = root.querySelector('#cs3d-chat-input');
  const chatLogEl = root.querySelector('#cs3d-chat-log');
  const handlesBtn = root.querySelector('#cs3d-handles-btn');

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

  engine.setEnvironment({
    sunDir: [0.34, 0.84, 0.54],
    sunColor: [1.14, 1.04, 0.94],
    skyColor: [0.54, 0.46, 0.64],
    groundColor: [0.28, 0.20, 0.18],
    fogColor: [0.09, 0.06, 0.13],
    fogStart: 16,
    fogEnd: 46,
    noSeasonSnow: true
  });

  // Build portrait-matched heritage & personality 3D profiles for the initial 3 stars
  actors.forEach((a) => {
    a.profile = createCharacter3dProfile(engine, a.charDef);
    a.emotion = a.profile?.personality?.defaultEmotion || 'happy';
  });

  function setSubtitle(msg) {
    subtitleText = msg;
    if (subtitleEl) {
      subtitleEl.innerHTML = `<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(10,6,20,0.86);border:1px solid rgba(250,204,21,0.48);color:#fef3c7;font-size:0.74rem;">${esc(msg)}</span>`;
    }
  }

  function appendChatLog(speaker, text) {
    chatLog.push({ speaker, text });
    if (chatLog.length > 6) chatLog.shift();
    if (chatLogEl) {
      chatLogEl.style.display = 'block';
      chatLogEl.innerHTML = chatLog
        .map((m) => `<div><strong style="color:#fde047;">${esc(m.speaker)}:</strong> ${esc(m.text)}</div>`)
        .join('');
      chatLogEl.scrollTop = chatLogEl.scrollHeight;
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
        cam.goalTY = (act.pose === 'seated' || act.pose === 'couch_lounge') ? 1.14 : 1.50;
        cam.goalYaw = act.yaw;
      }
    }
    if (camPillEl) {
      const lbls = { wide: '🎥 Wide Studio', couch: '🛋️ Couch Shot', closeup: '✨ Face Close-Up', angle: '🎬 Studio Angle' };
      camPillEl.textContent = `${lbls[name] || '🎥 Custom'} · 360° Orbit`;
    }
  }

  function sendActorToSpot(actor, spot) {
    if (!actor || !spot) return;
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

  // Real Neural Voice + Live Waveform 3D Mouth/Teeth/Tongue Lip-Sync!
  function speakActorLine(actor, customLine = null, emotionId = null) {
    if (!actor) return;
    const emo = emotionId || actor.emotion || 'happy';
    const line = customLine || buildPersonalityLine(actor, 'audition');
    const emoDef = STUDIO_EMOTIONS.find((e) => e.id === emo);
    const estMs = Math.max(2600, Math.min(8200, line.length * 64));
    actor.lastLine = line;
    actor.speakingUntil = performance.now() + estMs;
    setSubtitle(`🎙️ ${actor.charDef.name}: "${line}"`);
    appendChatLog(actor.charDef.name.split(' ')[0], line);

    if (voice.enabled) {
      const vCharId = actor.charDef.voiceCharId || actor.charDef.id;
      try {
        voice.speak(vCharId, line, {
          force: true,
          emotionOverride: emoDef?.voiceEmo || actor.profile?.personality?.voiceEmo || 'joyful_excited',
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

  // Natural Language Bilingual (EN + DE) Director Order & Chat Parser!
  function executeDirectorCommand(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    appendChatLog('🎬 You', text);
    const low = text.toLowerCase();
    const lang = detectSpokenTextLanguage(text, 'en');

    // Determine target actor(s): specific star by first name, "all/everyone", or currently selected star!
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

    const actions = [];
    let orderedEmotion = null;

    targets.forEach((act) => {
      // 1. Emotions (support full English & German word stems like surprised/smiling/blushing/flirting!)
      if (/\b(happy|smil\w*|grin\w*|laugh\w*|joy\w*|cheerful|lächel\w*|lächle|lach\w*|fröhlich|glücklich)\b/i.test(low)) {
        act.emotion = 'happy'; orderedEmotion = 'happy'; actions.push('smiling brightly');
      } else if (/\b(flirt\w*|wink\w*|sexy|teas\w*|charm\w*|seduc\w*|zwinker\w*)\b/i.test(low)) {
        act.emotion = 'flirty'; orderedEmotion = 'flirty'; actions.push('giving a flirty wink');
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

      // 3. Poses
      if (/\b(wave|hi|hello|winke|winken)\b/i.test(low)) { act.pose = 'wave'; act.arrivedPose = 'wave'; actions.push('waving hello'); }
      else if (/\b(peace|victory|v sign)\b/i.test(low)) { act.pose = 'peace'; act.arrivedPose = 'peace'; actions.push('flashing a peace sign'); }
      else if (/\b(ballet|dance|tanz|grace)\b/i.test(low)) { act.pose = 'ballet'; act.arrivedPose = 'ballet'; actions.push('striking a dance pose'); }
      else if (/\b(hero|fight|action|combat|power)\b/i.test(low) && !/\bcouture|outfit|wear\b/i.test(low)) { act.pose = 'hero'; act.arrivedPose = 'hero'; actions.push('striking an action stance'); }
      else if (/\b(bow|curtsey|verbeug)\b/i.test(low)) { act.pose = 'bow'; act.arrivedPose = 'bow'; actions.push('giving a graceful curtsey'); }
      else if (/\b(runway|model|spotlight pose|hip)\b/i.test(low)) { act.pose = 'spotlight'; act.arrivedPose = 'spotlight'; actions.push('hitting a runway pose'); }
      else if (/\b(stand|aufsteh)\b/i.test(low)) { act.pose = 'standing'; act.arrivedPose = 'standing'; actions.push('standing tall'); }
      else if (/\b(rehearse|read lines|proben)\b/i.test(low)) { act.pose = 'rehearse'; act.arrivedPose = 'rehearse'; actions.push('rehearsing lines'); }

      // 4. Direct Limb Commands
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

      // 5. Outfits (always SFW clothed!)
      if (/\b(sundress|floral|summer dress|sommerkleid)\b/i.test(low)) { act.outfitId = 'sundress'; actions.push('wearing the Floral Sundress'); }
      else if (/\b(blazer|chic|skirt|office|business)\b/i.test(low)) { act.outfitId = 'chic_blazer'; actions.push('wearing Chic Blazer & Skirt'); }
      else if (/\b(gala|red carpet|evening|gown|abendkleid)\b/i.test(low)) { act.outfitId = 'gala'; actions.push('slipping into the Red Carpet Gala gown'); }
      else if (/\b(plaid|jeans|denim|flannel|casual)\b/i.test(low)) { act.outfitId = 'street'; actions.push('switching to Plaid & Denim'); }
      else if (/\b(action couture|tactical|boots|adventure)\b/i.test(low)) { act.outfitId = 'action'; actions.push('suiting up in Action Couture'); }
      else if (/\b(royal|princess|queen|crown|königlich)\b/i.test(low)) { act.outfitId = 'royal'; actions.push('putting on Royal Couture'); }
      else if (/\b(athleisure|sport|gym|workout)\b/i.test(low)) { act.outfitId = 'athleisure'; actions.push('switching to Athleisure'); }
      else if (/\b(sweater|knit|cozy|lounge|pullover)\b/i.test(low)) { act.outfitId = 'lounge'; actions.push('getting cozy in Cable-Knit'); }
      else if (/\b(signature|stage dress)\b/i.test(low)) { act.outfitId = 'signature'; actions.push('wearing the Signature Dress'); }

      // 6. Hairstyles
      if (/\b(ponytail|pferdeschwanz)\b/i.test(low)) { act.hairOverride = 'ponytail'; actions.push('styling a ponytail'); }
      else if (/\b(braid|zöpf)\b/i.test(low)) { act.hairOverride = 'twin_braids'; actions.push('braiding hair'); }
      else if (/\b(bun|dutt)\b/i.test(low)) { act.hairOverride = 'high_bun'; actions.push('tying a chic high bun'); }
      else if (/\b(bob)\b/i.test(low)) { act.hairOverride = 'sleek_bob'; actions.push('rocking a sleek bob'); }
      else if (/\b(long hair|waves|lang.*haar)\b/i.test(low)) { act.hairOverride = 'long_wavy'; actions.push('letting long silky waves down'); }
      else if (/\b(curl|afro|locken)\b/i.test(low)) { act.hairOverride = 'curly_voluminous'; actions.push('showing natural voluminous curls'); }
      else if (/\b(puffs)\b/i.test(low)) { act.hairOverride = 'afro_puffs'; actions.push('styling twin curly puffs'); }
    });

    const lead = targets[0];
    let reply = '';
    if (/\b(who are you|introduce|about yourself|where.*from|stell dich vor|erzähl)\b/i.test(low)) {
      lead.emotion = 'happy';
      reply = buildPersonalityLine(lead, 'intro', '', lang);
    } else if (actions.length > 0) {
      const uniq = Array.from(new Set(actions)).slice(0, 3).join(' & ');
      reply = orderedEmotion && actions.length === 1
        ? buildPersonalityLine(lead, 'emotion', orderedEmotion, lang)
        : buildPersonalityLine(lead, 'order_ack', uniq.charAt(0).toUpperCase() + uniq.slice(1), lang);
    } else if (/\b(beautiful|gorgeous|pretty|amazing|cute|hot|love you|awesome|great job|hübsch|schön|wunderschön|toll gemacht)\b/i.test(low)) {
      lead.emotion = lead.profile?.personalityId === 'shy_sweet' ? 'shy' : 'happy';
      reply = buildPersonalityLine(lead, 'compliment', '', lang);
    } else {
      reply = buildPersonalityLine(lead, 'audition', '', lang);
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
    act.emotion = act.profile?.personality?.defaultEmotion || 'happy';
    act.hairOverride = 'auto';
    act.outfitId = 'signature';
    act.dragPose = makeEmptyDragPose();
    pickerOpenForSlot = null;
    if (pickerOverlay) pickerOverlay.style.display = 'none';
    audio.playSpark();
    renderControlsDeck();
    speakActorLine(act, buildPersonalityLine(act, 'intro'), act.emotion);
  }

  function renderCastPicker() {
    if (!pickerOverlay || pickerOpenForSlot === null) return;
    const q = pickerQuery.trim().toLowerCase();
    const list = CHARACTERS.filter((c) => {
      if (!q) return true;
      return `${c.name} ${c.origin || ''} ${c.role || ''} ${c.archetype || ''}`.toLowerCase().includes(q);
    }).slice(0, 60);

    pickerOverlay.style.display = 'block';
    pickerOverlay.innerHTML = `
      <div class="between" style="margin-bottom:8px;gap:8px;flex-wrap:wrap;">
        <strong style="color:#fde047;font-size:0.9rem;">🎭 Choose 3D Cast Star for Slot ${pickerOpenForSlot + 1} (${CHARACTERS.length} Total Stars)</strong>
        <div class="row" style="gap:6px;">
          <input type="text" id="cs3d-picker-search" value="${esc(pickerQuery)}" placeholder="Search name, country, style..." style="padding:4px 9px;border-radius:8px;border:1px solid rgba(250,204,21,0.5);background:#120a20;color:#fff;font-size:0.78rem;width:210px;" />
          <button type="button" class="btn btn-gold btn-xs" id="cs3d-picker-rand">🎲 Random</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-picker-close">✕ Close</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:7px;">
        ${list
          .map(
            (c) => `
            <button type="button" class="mini-card row" data-cs3d-pick-char="${esc(c.id)}" style="gap:8px;align-items:center;padding:6px 8px;cursor:pointer;text-align:left;border-color:rgba(240,184,91,0.35);">
              <img src="${esc(c.portrait || '')}" alt="${esc(c.name)}" style="width:38px;height:38px;border-radius:8px;object-fit:cover;flex-shrink:0;background:#1e132d;" onerror="this.style.visibility='hidden'" />
              <div style="min-width:0;flex:1;">
                <div style="font-size:0.74rem;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.flag || '')} ${esc(c.name)}</div>
                <div class="dim" style="font-size:0.62rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.origin || c.role || '')}</div>
              </div>
            </button>`
          )
          .join('')}
      </div>
    `;
    const inp = pickerOverlay.querySelector('#cs3d-picker-search');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
      inp.addEventListener('input', (ev) => {
        pickerQuery = ev.target.value || '';
        renderCastPicker();
      });
    }
  }

  function renderControlsDeck() {
    if (!controlsDeck) return;
    const act = actors[selectedSlot] || actors[0];
    const curHair = act.hairOverride === 'auto' ? `Auto (${act.profile?.hairstyle || 'styled'})` : act.hairOverride;

    controlsDeck.innerHTML = `
      <!-- Row 1: 3 Active Cast Member Cards (with Personality, Heritage & Emotion!) -->
      <div class="row" style="gap:7px;flex-wrap:wrap;align-items:stretch;">
        ${actors
          .map((a, i) => {
            const isSel = i === selectedSlot;
            const pers = a.profile?.personality;
            const emoObj = STUDIO_EMOTIONS.find((e) => e.id === a.emotion);
            return `
              <div class="mini-card row" data-cs3d-select-slot="${i}" style="flex:1;min-width:205px;gap:8px;align-items:center;padding:6px 9px;cursor:pointer;border-color:${isSel ? '#facc15' : 'rgba(255,255,255,0.16)'};background:${isSel ? 'rgba(66,32,68,0.88)' : 'rgba(20,12,32,0.78)'};box-shadow:${isSel ? '0 0 14px rgba(250,204,21,0.32)' : 'none'};">
                <img src="${esc(a.charDef.portrait || '')}" alt="${esc(a.charDef.name)}" style="width:42px;height:42px;border-radius:9px;object-fit:cover;border:1.5px solid ${isSel ? '#fde047' : 'rgba(255,255,255,0.2)'};" onerror="this.style.visibility='hidden'" />
                <div style="flex:1;min-width:0;">
                  <div style="font-size:0.78rem;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isSel ? '⭐ ' : ''}${esc(a.charDef.flag || '')} ${esc(a.charDef.name)}</div>
                  <div style="font-size:0.63rem;color:#fde68a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${pers?.icon || '💫'} ${esc(pers?.label || 'Expressive')} · ${esc(a.profile?.heritageLabel || 'Star')}</div>
                  <div class="dim" style="font-size:0.61rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${emoObj?.icon || '😊'} ${esc(emoObj?.label || a.emotion)} · ${esc(a.pose)} · ${esc(STUDIO_SFW_OUTFITS.find((o) => o.id === a.outfitId)?.label || a.outfitId)}</div>
                </div>
                <button type="button" class="btn btn-ghost btn-xs" data-cs3d-swap-slot="${i}" title="Swap Character Model">🔄 Cast</button>
              </div>`;
          })
          .join('')}
        <button type="button" class="btn btn-primary btn-xs" id="cs3d-rand-trio" style="min-width:102px;">🎲 Random 3</button>
      </div>

      <!-- Row 2: 8 Live Facial Emotions + Audition Voice Lip-Sync + Room Spots -->
      <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;padding:6px 9px;border-radius:10px;background:rgba(18,12,32,0.80);border:1px solid rgba(255,255,255,0.12);">
        <span class="dim" style="font-size:0.67rem;font-weight:800;">🎭 EMOTION:</span>
        ${STUDIO_EMOTIONS.map(
          (e) => `<button type="button" class="btn ${act.emotion === e.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-emotion="${e.id}">${e.icon} ${esc(e.label)}</button>`
        ).join('')}
        <span style="opacity:0.35;">|</span>
        <button type="button" class="btn btn-primary btn-xs" id="cs3d-audition-line">🎙️ Speak + Lip-Sync [A]</button>
      </div>

      <!-- Row 3: Move Spots + 12 Studio Poses -->
      <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;padding:6px 9px;border-radius:10px;background:rgba(18,12,32,0.78);border:1px solid rgba(255,255,255,0.12);">
        <span class="dim" style="font-size:0.67rem;font-weight:800;">🚶 SPOT:</span>
        ${STUDIO_SPOTS.map(
          (sp) => `<button type="button" class="btn btn-ghost btn-xs" data-cs3d-spot="${sp.id}">${sp.icon} ${esc(sp.label)}</button>`
        ).join('')}
        <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="-0.6">↺</button>
        <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="face">👀 Face Cam</button>
        <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="0.6">↻</button>
        <span style="opacity:0.35;">|</span>
        <span class="dim" style="font-size:0.67rem;font-weight:800;">💃 POSE (12):</span>
        ${STUDIO_POSES.map(
          (p) => `<button type="button" class="btn ${act.pose === p.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-pose="${p.id}">${p.icon} ${esc(p.label)}</button>`
        ).join('')}
      </div>

      <!-- Row 4: 9 Feminine Clothed SFW Outfits + 10 3D Hairstyles -->
      <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;padding:6px 9px;border-radius:10px;background:rgba(18,12,32,0.78);border:1px solid rgba(255,255,255,0.12);">
        <span class="dim" style="font-size:0.67rem;font-weight:800;">👗 OUTFIT (9):</span>
        ${STUDIO_SFW_OUTFITS.map(
          (o) => `<button type="button" class="btn ${act.outfitId === o.id ? 'btn-primary' : 'btn-ghost'} btn-xs" data-cs3d-outfit="${o.id}" title="${esc(o.desc)}">${o.icon} ${esc(o.label)}</button>`
        ).join('')}
        <span style="opacity:0.35;">|</span>
        <button type="button" class="btn btn-ghost btn-xs" id="cs3d-cycle-hair" title="Cycle 3D Hair Geometry">💇 Hair: ${esc(curHair)}</button>
      </div>
    `;
  }

  renderControlsDeck();

  // =========================================================================
  // DIRECT 3D BODY-PART GRAB-AND-DRAG + 360° ORBIT + FLOOR WALK CONTROLS!
  // =========================================================================
  let pointerState = null;

  function findHitBodyHandle(clientX, clientY) {
    const rect = glCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const px = ((clientX - rect.left) / rect.width) * glCanvas.width;
    const py = ((clientY - rect.top) / rect.height) * glCanvas.height;
    const hitR = Math.max(24, (glCanvas.width / 1000) * 30);

    // Check selected actor first so fine-posing their limbs/head/shoulders takes priority!
    const order = [selectedSlot, ...actors.map((_, i) => i).filter((i) => i !== selectedSlot)];
    let best = null;
    let bestD = hitR;
    const partKeys = ['head', 'handL', 'handR', 'shoulderL', 'shoulderR', 'footL', 'footR', 'torso'];

    for (const idx of order) {
      const a = actors[idx];
      if (!a?.lastHandles) continue;
      for (const pk of partKeys) {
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

  const onCanvasDown = (e) => {
    if (pickerOpenForSlot !== null) return;
    e.preventDefault();
    const hitHandle = showHandles ? findHitBodyHandle(e.clientX, e.clientY) : null;
    if (hitHandle) {
      selectedSlot = hitHandle.actorIdx;
      autoOrbit = false;
      glCanvas.style.cursor = 'grabbing';
      pointerState = {
        id: e.pointerId,
        mode: 'drag_part',
        actorIdx: hitHandle.actorIdx,
        part: hitHandle.part,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: false
      };
      setSubtitle(`✋ Grabbed ${actors[hitHandle.actorIdx].charDef.name.split(' ')[0]}'s ${HANDLE_LABELS[hitHandle.part] || hitHandle.part} — drag to pose or move!`);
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
        moved: false
      };
    }
    try { glCanvas.setPointerCapture(e.pointerId); } catch {}
  };

  const onCanvasMove = (e) => {
    if (!pointerState) {
      if (showHandles && pickerOpenForSlot === null) {
        hoveredHandle = findHitBodyHandle(e.clientX, e.clientY);
        glCanvas.style.cursor = hoveredHandle ? 'pointer' : 'grab';
      }
      return;
    }
    if (e.pointerId !== pointerState.id) return;
    const dx = e.clientX - pointerState.lastX;
    const dy = e.clientY - pointerState.lastY;
    if (Math.hypot(e.clientX - pointerState.startX, e.clientY - pointerState.startY) > 5) {
      pointerState.moved = true;
      autoOrbit = false;
    }

    if (pointerState.mode === 'drag_part' && pointerState.moved) {
      const act = actors[pointerState.actorIdx];
      const dp = act?.dragPose;
      const part = pointerState.part;
      if (act && dp) {
        if (part === 'torso') {
          // Drag whole character smoothly across the studio floor or right onto the velvet couch!
          const eye = getCameraEye();
          const hit = screenToFloorPoint(glCanvas, e.clientX, e.clientY, eye, [cam.targetX, cam.targetY, cam.targetZ], 48, 0);
          if (hit) {
            const nx = clamp(hit.x, -3.5, 3.5);
            const nz = clamp(hit.z, -2.15, 2.35);
            act.x = nx;
            act.z = nz;
            act.targetX = nx;
            act.targetZ = nz;
            if (nz < -1.55 && Math.abs(nx) < 1.85) {
              act.pose = 'seated';
              act.arrivedPose = 'seated';
            } else if (act.pose === 'seated' || act.pose === 'couch_lounge') {
              act.pose = 'standing';
              act.arrivedPose = 'standing';
            }
          }
        } else if (part === 'head') {
          dp.headYaw = clamp(dp.headYaw + dx * 0.011, -1.15, 1.15);
          dp.headPitch = clamp(dp.headPitch + dy * 0.009, -0.65, 0.72);
        } else if (part === 'shoulderL' || part === 'shoulderR') {
          dp.torsoYaw = clamp(dp.torsoYaw + dx * 0.009, -0.85, 0.85);
          dp.torsoRoll = clamp(dp.torsoRoll + dx * 0.005, -0.45, 0.45);
          dp.torsoPitch = clamp(dp.torsoPitch + dy * 0.008, -0.45, 0.65);
        } else if (part === 'handL') {
          dp.armLPitch = clamp(dp.armLPitch + dy * 0.014, -2.85, 1.35);
          dp.armLRoll = clamp(dp.armLRoll + dx * 0.012, -1.65, 0.75);
          dp.elbowL = clamp(dp.elbowL - dy * 0.007, -2.1, 0.3);
        } else if (part === 'handR') {
          dp.armRPitch = clamp(dp.armRPitch + dy * 0.014, -2.85, 1.35);
          dp.armRRoll = clamp(dp.armRRoll + dx * 0.012, -0.75, 1.65);
          dp.elbowR = clamp(dp.elbowR - dy * 0.007, -2.1, 0.3);
        } else if (part === 'footL') {
          dp.legLPitch = clamp(dp.legLPitch + dy * 0.012, -1.65, 1.05);
          dp.legLRoll = clamp(dp.legLRoll + dx * 0.010, -0.85, 0.45);
          dp.kneeL = clamp(dp.kneeL - dy * 0.006, 0, 1.85);
        } else if (part === 'footR') {
          dp.legRPitch = clamp(dp.legRPitch + dy * 0.012, -1.65, 1.05);
          dp.legRRoll = clamp(dp.legRRoll + dx * 0.010, -0.45, 0.85);
          dp.kneeR = clamp(dp.kneeR - dy * 0.006, 0, 1.85);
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

    if (prev.mode === 'drag_part' && prev.moved) {
      const act = actors[prev.actorIdx];
      if (act) {
        const cleanPart = (HANDLE_LABELS[prev.part] || prev.part).replace(/^[^\w]+/, '').trim().toLowerCase();
        speakActorLine(act, buildPersonalityLine(act, 'drag', cleanPart), act.emotion);
        renderControlsDeck();
      }
      return;
    }

    if (prev.moved) return;

    // Tap on a character selects them!
    const rect = glCanvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * glCanvas.width;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * glCanvas.height;
    let pickedActor = -1;
    let bestD = 58;
    actors.forEach((a, i) => {
      const pTop = engine.project(a.x, (a.pose === 'seated' || a.pose === 'couch_lounge') ? 1.15 : 1.55, a.z);
      const pMid = engine.project(a.x, (a.pose === 'seated' || a.pose === 'couch_lounge') ? 0.72 : 0.95, a.z);
      [pTop, pMid].forEach((pt) => {
        if (!pt) return;
        const d = Math.hypot(pt.x - px, pt.y - py);
        if (d < bestD) {
          bestD = d;
          pickedActor = i;
        }
      });
    });
    if (pickedActor >= 0) {
      selectedSlot = pickedActor;
      audio.playClick();
      if (cam.followActive) applyCameraPreset('closeup');
      setSubtitle(`⭐ Selected ${actors[selectedSlot].charDef.name} — grab any golden limb point to pose, or talk to them below!`);
      renderControlsDeck();
      return;
    }

    // Tap empty floor to walk selected character there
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

  // Director Chat Form + Optional Microphone Speech Recognition
  const onChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput) return;
    const val = chatInput.value.trim();
    if (!val) return;
    chatInput.value = '';
    executeDirectorCommand(val);
  };
  chatForm?.addEventListener('submit', onChatSubmit);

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

  // Delegated UI clicks inside Studio card
  const onRootClick = (e) => {
    const t = e.target;
    if (t.closest('#cs3d-mic-btn')) {
      startMicOrder();
      return;
    }
    const quickBtn = t.closest('[data-cs3d-quick]');
    if (quickBtn) {
      executeDirectorCommand(quickBtn.getAttribute('data-cs3d-quick'));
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
        handlesBtn.textContent = showHandles ? '✋ Grab Limbs: ON' : '✋ Grab Limbs: OFF';
        handlesBtn.className = `btn ${showHandles ? 'btn-gold' : 'btn-ghost'} btn-xs`;
      }
      setSubtitle(showHandles ? '✋ Grab any glowing limb/head/shoulder/torso point in 3D to pose or drag!' : '🎥 3D Pose Handles hidden — drag anywhere to orbit camera.');
      return;
    }
    if (t.closest('#cs3d-reset-limbs')) {
      const act = actors[selectedSlot];
      if (act) {
        act.dragPose = makeEmptyDragPose();
        audio.playClick();
        setSubtitle(`♻️ Reset custom limb offsets for ${act.charDef.name}!`);
      }
      return;
    }
    if (t.closest('#cs3d-zoom-in')) {
      cam.goalDist = clamp(cam.goalDist - 0.55, 1.05, 8.8);
      return;
    }
    if (t.closest('#cs3d-zoom-out')) {
      cam.goalDist = clamp(cam.goalDist + 0.55, 1.05, 8.8);
      return;
    }
    const swapBtn = t.closest('[data-cs3d-swap-slot]');
    if (swapBtn) {
      e.stopPropagation();
      pickerOpenForSlot = Number(swapBtn.getAttribute('data-cs3d-swap-slot'));
      pickerQuery = '';
      audio.playClick();
      renderCastPicker();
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
      const rnd = castPool[Math.floor(Math.random() * castPool.length)] || CHARACTERS[0];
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
      renderControlsDeck();
      return;
    }
    if (t.closest('#cs3d-rand-trio')) {
      const shuffled = [...castPool].sort(() => Math.random() - 0.5).slice(0, 3);
      shuffled.forEach((c, idx) => {
        if (actors[idx]) {
          actors[idx].charDef = c;
          actors[idx].profile = createCharacter3dProfile(engine, c);
          actors[idx].emotion = actors[idx].profile?.personality?.defaultEmotion || 'happy';
          actors[idx].hairOverride = 'auto';
          actors[idx].outfitId = idx === 1 ? 'signature' : idx === 0 ? 'sundress' : 'chic_blazer';
          actors[idx].dragPose = makeEmptyDragPose();
        }
      });
      audio.playSpark();
      setSubtitle(`🎲 Cast refreshed: ${actors.map((a) => a.charDef.name.split(' ')[0]).join(', ')}!`);
      renderControlsDeck();
      return;
    }
    const emoBtn = t.closest('[data-cs3d-emotion]');
    if (emoBtn) {
      const act = actors[selectedSlot];
      const eid = emoBtn.getAttribute('data-cs3d-emotion');
      if (act && eid) {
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
        if (val === 'face') {
          act.targetYaw = cam.yaw;
          act.dragPose.headYaw = 0;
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
        act.pose = pid;
        act.arrivedPose = pid;
        audio.playClick();
        renderControlsDeck();
      }
      return;
    }
    const outfitBtn = t.closest('[data-cs3d-outfit]');
    if (outfitBtn) {
      const act = actors[selectedSlot];
      const oid = outfitBtn.getAttribute('data-cs3d-outfit');
      if (act && oid) {
        act.outfitId = oid;
        audio.playSpark();
        const oDef = STUDIO_SFW_OUTFITS.find((o) => o.id === oid);
        setSubtitle(`👗 ${act.charDef.name} changed into ${oDef?.icon || ''} ${oDef?.label || oid}!`);
        renderControlsDeck();
      }
      return;
    }
    if (t.closest('#cs3d-cycle-hair')) {
      const act = actors[selectedSlot];
      if (act) {
        const idx = STUDIO_HAIRSTYLES.findIndex((h) => h.id === act.hairOverride);
        const nxt = STUDIO_HAIRSTYLES[(idx + 1) % STUDIO_HAIRSTYLES.length];
        act.hairOverride = nxt.id;
        audio.playClick();
        setSubtitle(`💇 ${act.charDef.name} 3D Hairstyle: ${nxt.label}`);
        renderControlsDeck();
      }
      return;
    }
  };
  root.addEventListener('click', onRootClick);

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
      const idx = STUDIO_SFW_OUTFITS.findIndex((o) => o.id === act.outfitId);
      act.outfitId = STUDIO_SFW_OUTFITS[(idx + 1) % STUDIO_SFW_OUTFITS.length].id;
      audio.playSpark();
      renderControlsDeck();
    } else if (btn === 'Y') {
      const act = actors[selectedSlot];
      const idx = STUDIO_POSES.findIndex((p) => p.id === act.pose);
      act.pose = STUDIO_POSES[(idx + 1) % STUDIO_POSES.length].id;
      act.arrivedPose = act.pose;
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
  // RENDER 3D REALISTIC CASTING STUDIO LOUNGE ARCHITECTURE & PROPS
  // =========================================================================
  function drawStudioRoom(t) {
    const M = ensureCharacter3dMeshes(engine);

    engine.drawPart('planeHi', 0, 0, 0, 0, 0, 0, 12.5, 1, 10.5, {
      color: [0.96, 0.92, 0.88, 1],
      texKey: 'cs_floor',
      uvScale: [5, 4],
      roughness: 0.28,
      metalness: 0.14,
      planarRefl: 0.42
    });

    engine.drawPart('planeHi', 0, 0.012, -0.45, 0, 0, 0, 5.4, 1, 3.8, {
      color: [1, 1, 1, 1],
      texKey: 'cs_rug',
      uvScale: [1, 1],
      roughness: 0.88,
      displacement: 0.008
    });

    engine.drawPart('box', 0, 2.4, -3.55, 0, 0, 0, 11.8, 4.8, 0.25, {
      color: [0.92, 0.88, 0.96, 1],
      texKey: 'cs_wall',
      uvScale: [3, 1],
      roughness: 0.72
    });
    engine.drawPart('box', -5.8, 2.4, 0.2, 0, 0, 0, 0.25, 4.8, 8.2, {
      color: [0.85, 0.80, 0.92, 1],
      texKey: 'cs_wall',
      uvScale: [2, 1],
      roughness: 0.76
    });
    engine.drawPart('box', 5.8, 2.4, 0.2, 0, 0, 0, 0.25, 4.8, 8.2, {
      color: [0.85, 0.80, 0.92, 1],
      texKey: 'cs_wall',
      uvScale: [2, 1],
      roughness: 0.76
    });

    [-3.85, 3.85].forEach((cx) => {
      engine.drawPart('box', cx, 2.25, -3.32, 0, 0, 0, 2.35, 4.45, 0.22, {
        color: [0.36, 0.07, 0.18, 1],
        roughness: 0.74,
        flow: 0.35,
        displacement: 0.025
      });
    });

    engine.drawPart('box', 0, 2.92, -3.36, 0, 0, 0, 3.6, 0.86, 0.12, {
      color: [1, 1, 1, 1],
      texKey: 'cs_marquee',
      emissive: 1.15,
      roughness: 0.2
    });

    const velvetCol = [0.46, 0.08, 0.20, 1];
    const velvetHi = [0.54, 0.11, 0.24, 1];
    const woodDark = [0.18, 0.10, 0.06, 1];
    const brassCol = [0.88, 0.72, 0.34, 1];

    engine.drawPart('box', 0, 0.22, -2.25, 0, 0, 0, 3.65, 0.18, 1.05, { color: woodDark, roughness: 0.45 });
    [[-1.68, -2.65], [1.68, -2.65], [-1.68, -1.85], [1.68, -1.85]].forEach(([lx, lz]) => {
      engine.drawPart('cyl', lx, 0.08, lz, 0, 0, 0, 0.08, 0.16, 0.08, { color: brassCol, roughness: 0.28, metalness: 0.75 });
    });

    [-1.12, 0.0, 1.12].forEach((sx) => {
      engine.drawPart(M.cushion, sx, 0.42, -2.18, 0, 0, 0, 1.08, 0.86, 1.06, { color: velvetHi, roughness: 0.72 });
      engine.drawPart(M.cushion, sx, 0.88, -2.62, -0.18, 0, 0, 1.08, 1.65, 0.44, { color: velvetCol, roughness: 0.76 });
    });
    [-1.78, 1.78].forEach((ax) => {
      engine.drawPart(M.cushion, ax, 0.62, -2.25, 0, 0, 0, 0.34, 1.45, 1.15, { color: velvetCol, roughness: 0.74 });
      engine.drawPart(M.cushion, ax * 0.82, 0.72, -2.35, 0.15, ax > 0 ? -0.35 : 0.35, 0, 0.42, 0.82, 0.24, { color: [0.88, 0.68, 0.28, 1], roughness: 0.62 });
    });

    engine.drawPart('box', 0, 0.44, -0.82, 0, 0, 0, 1.85, 0.07, 0.82, {
      color: [0.95, 0.93, 0.92, 1],
      texKey: 'cs_marble',
      roughness: 0.22,
      metalness: 0.12
    });
    [[-0.78, -1.12], [0.78, -1.12], [-0.78, -0.52], [0.78, -0.52]].forEach(([tx, tz]) => {
      engine.drawPart('cyl', tx, 0.22, tz, 0, 0, 0, 0.045, 0.44, 0.045, { color: brassCol, roughness: 0.25, metalness: 0.8 });
    });
    engine.drawPart('box', -0.34, 0.49, -0.80, 0, 0.18, 0, 0.32, 0.03, 0.42, { color: [0.96, 0.94, 0.90, 1], roughness: 0.85 });
    engine.drawPart('box', 0.36, 0.50, -0.86, 0, -0.22, 0, 0.28, 0.04, 0.22, { color: [0.10, 0.10, 0.14, 1], roughness: 0.4 });
    engine.drawPart('box', 0.36, 0.53, -0.94, 0, -0.22, 0, 0.28, 0.03, 0.04, { color: [0.96, 0.96, 0.98, 1], roughness: 0.3 });

    const metalDark = [0.14, 0.15, 0.19, 1];
    [[-3.6, -1.15, 0.72], [3.6, -1.15, -0.72]].forEach(([sx, sz, sYaw]) => {
      engine.drawPart('cyl', sx, 1.35, sz, 0, 0, 0, 0.05, 2.55, 0.05, { color: metalDark, roughness: 0.32, metalness: 0.78 });
      [0, 2.1, 4.2].forEach((a) => {
        engine.drawPart('cyl', sx + Math.cos(a) * 0.24, 0.38, sz + Math.sin(a) * 0.24, Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42, 0.035, 0.85, 0.035, { color: metalDark, roughness: 0.35, metalness: 0.75 });
      });
      engine.drawPart('box', sx, 2.58, sz, 0.28, sYaw, 0, 0.76, 0.62, 0.26, { color: metalDark, roughness: 0.45, metalness: 0.5 });
      engine.drawPart('box', sx + Math.sin(sYaw) * 0.14, 2.55, sz + Math.cos(sYaw) * 0.14, 0.28, sYaw, 0, 0.68, 0.54, 0.04, {
        color: [1.0, 0.95, 0.82, 1],
        emissive: 1.85,
        roughness: 0.1
      });
    });

    const camX = 2.65, camZ = 1.85;
    engine.drawPart('cyl', camX, 0.72, camZ, 0, 0, 0, 0.05, 1.44, 0.05, { color: metalDark, roughness: 0.35, metalness: 0.75 });
    engine.drawPart('box', camX, 1.48, camZ, 0, -0.78, 0, 0.34, 0.26, 0.46, { color: [0.12, 0.13, 0.16, 1], roughness: 0.32, metalness: 0.62 });
    engine.drawPart('cyl', camX - 0.22, 1.48, camZ - 0.22, Math.PI * 0.5, -0.78, 0, 0.16, 0.24, 0.16, { color: [0.06, 0.08, 0.12, 1], roughness: 0.12, metalness: 0.9 });
    engine.drawPart('sphere', camX + 0.08, 1.62, camZ, 0, 0, 0, 0.055, 0.055, 0.055, {
      color: [1.0, 0.12, 0.18, 1],
      emissive: Math.sin(t * 5) > 0 ? 2.1 : 0.4
    });

    const px = -3.15, pz = -2.45;
    engine.drawPart('cyl', px, 0.26, pz, 0, 0, 0, 0.42, 0.52, 0.34, { color: [0.76, 0.66, 0.54, 1], roughness: 0.62 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.2;
      engine.drawPart('plane', px + Math.cos(a) * 0.26, 0.85 + (i % 2) * 0.22, pz + Math.sin(a) * 0.26, 0.55, a, 0.15, 0.65, 1, 0.65, {
        color: [0.22, 0.62, 0.30, 1],
        texKey: 'cs_foliage',
        alphaMask: 3.0,
        alphaCutout: 0.35,
        roughness: 0.6
      });
    }

    if (floorRing && floorRing.life > 0) {
      const sc = 0.55 + (1 - floorRing.life) * 0.65;
      engine.drawPart('plane', floorRing.x, 0.032, floorRing.z, 0, t * 2.5, 0, sc, 1, sc, {
        color: [0.98, 0.84, 0.36, floorRing.life * 0.9],
        emissive: 1.5,
        alphaMask: 2.0
      });
    }
  }

  // =========================================================================
  // MAIN 60FPS STUDIO LOOP WITH REAL-TIME LIP-SYNC & 3D POSE HANDLES!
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
        const dx = a.targetX - a.x;
        const dz = a.targetZ - a.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.04) {
          const speed = Math.min(2.3, Math.max(0.95, dist * 2.2));
          const step = Math.min(dist, speed * dt);
          a.x += (dx / dist) * step;
          a.z += (dz / dist) * step;
          const moveYaw = Math.atan2(dx, dz);
          a.yaw = normAngle(a.yaw + normAngle(moveYaw - a.yaw) * Math.min(1, dt * 10));
          a.walkPhase += dt * 9.5;
          a.speedRatio = Math.min(1, a.speedRatio + dt * 6);
        } else {
          a.x = a.targetX;
          a.z = a.targetZ;
          a.speedRatio = Math.max(0, a.speedRatio - dt * 8);
          a.yaw = normAngle(a.yaw + normAngle(a.targetYaw - a.yaw) * Math.min(1, dt * 7));
          if (a.pose !== a.arrivedPose) {
            a.pose = a.arrivedPose;
            renderControlsDeck();
          }
        }

        // Real-time WebAudio voice waveform + smooth syllable lip-sync!
        const vCharId = a.charDef.voiceCharId || a.charDef.id;
        const audioLip = voice.getLipSyncLevel ? voice.getLipSyncLevel(vCharId) : 0;
        const isSpk = a.voiceLive || nowMs < a.speakingUntil || audioLip > 0.02;
        const targetLip = audioLip > 0.02
          ? audioLip
          : isSpk
            ? Math.max(0.08, Math.min(0.95, 0.42 + 0.34 * Math.sin(t * 16.5 + a.slotIdx) + 0.22 * Math.sin(t * 27.0)))
            : 0;
        a.smoothLip += (targetLip - a.smoothLip) * Math.min(1, dt * 20);
      });

      if (cam.followActive) {
        const act = actors[selectedSlot];
        if (act) {
          cam.goalTX = act.x;
          cam.goalTZ = act.z;
          cam.goalTY = (act.pose === 'seated' || act.pose === 'couch_lounge') ? 1.14 : 1.50;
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

      if (Math.random() < 0.16 && engine.emitParticle) {
        engine.emitParticle({
          x: (Math.random() - 0.5) * 6.5,
          y: 0.6 + Math.random() * 2.6,
          z: -2.4 + Math.random() * 3.8,
          vx: (Math.random() - 0.5) * 0.12,
          vy: 0.08 + Math.random() * 0.14,
          vz: (Math.random() - 0.5) * 0.12,
          color: [1.0, 0.90, 0.62, 0.45],
          size: 1.6,
          life: 2.4,
          ambient: false
        });
      }
    }

    const eye = getCameraEye();
    engine.beginFrame(eye, [cam.targetX, cam.targetY, cam.targetZ], {
      fovDeg: 48,
      near: 0.16,
      far: 60,
      clearRgb: [0.08, 0.05, 0.12]
    });

    drawStudioRoom(t);

    const headMarkers = [];
    actors.forEach((a, idx) => {
      if (!a.profile) return;
      const isSpk = a.voiceLive || nowMs < a.speakingUntil || a.smoothLip > 0.06;
      const metrics = drawDetailedCharacter3D(engine, a.profile, {
        x: a.x,
        y: 0,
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
        speaking: isSpk,
        selected: idx === selectedSlot,
        dragPose: a.dragPose
      });
      a.lastHandles = metrics.handles;
      headMarkers.push({ actor: a, idx, y: metrics.headWorldY + 0.18, isSpk });
    });

    engine.endFrame();

    // 2D Projected Nameplates + Interactive 3D Body Grab Handles!
    hudCtx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    const scaleTxt = Math.max(1, hudCanvas.width / 1000);

    // Draw sleek golden grab rings on selected character's head, shoulders, hands, torso & feet!
    if (showHandles) {
      const selAct = actors[selectedSlot];
      if (selAct?.lastHandles) {
        const activePart = pointerState?.mode === 'drag_part' && pointerState.actorIdx === selectedSlot
          ? pointerState.part
          : hoveredHandle?.actorIdx === selectedSlot
            ? hoveredHandle.part
            : null;
        Object.entries(selAct.lastHandles).forEach(([pk, pos]) => {
          // Place the Head grab handle gracefully at the top crown so it never covers eyes/nose/mouth on Face Close-Up!
          const hy = pk === 'head' ? pos[1] + 0.115 : pos[1];
          const p = engine.project(pos[0], hy, pos[2]);
          if (!p) return;
          const isHot = activePart === pk;
          const rad = (isHot ? 11 : 6.5) * scaleTxt;
          hudCtx.beginPath();
          hudCtx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          hudCtx.fillStyle = isHot ? 'rgba(250, 204, 21, 0.52)' : 'rgba(250, 204, 21, 0.16)';
          hudCtx.fill();
          hudCtx.lineWidth = (isHot ? 2.4 : 1.4) * scaleTxt;
          hudCtx.strokeStyle = isHot ? '#fef08a' : 'rgba(250, 204, 21, 0.58)';
          hudCtx.stroke();
          if (isHot) {
            const lbl = HANDLE_LABELS[pk] || pk;
            hudCtx.font = `800 ${Math.round(11 * scaleTxt)}px system-ui, sans-serif`;
            const tw = hudCtx.measureText(lbl).width + 12 * scaleTxt;
            const th = 19 * scaleTxt;
            hudCtx.fillStyle = 'rgba(15, 8, 28, 0.88)';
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

    headMarkers.forEach(({ actor, idx, y, isSpk }) => {
      // During Face Close-Up, hide background stars' nameplates so they never overlap the close-up star's face!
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
    glCanvas.removeEventListener('pointerdown', onCanvasDown);
    glCanvas.removeEventListener('pointermove', onCanvasMove);
    glCanvas.removeEventListener('pointerup', onCanvasUp);
    glCanvas.removeEventListener('pointercancel', onCanvasUp);
    glCanvas.removeEventListener('wheel', onWheel);
    chatForm?.removeEventListener('submit', onChatSubmit);
    root.removeEventListener('click', onRootClick);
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
