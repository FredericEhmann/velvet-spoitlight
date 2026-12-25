// Velvet & Spotlight — 🎬🛋️ 3D CASTING STUDIO LOUNGE (SFW INTERACTIVE 3-CHARACTER 3D STAGE)
// Hardware-accelerated WebGL 3D studio room with ALL 11 AAA visual features:
//   • Sculpted anatomical 3D human figures for EVERY character in the cast
//   • 3D sculpted heads with portrait-matched UV-mapped face textures
//   • 9 true 3D hairstyles + 5 swappable fully clothed SFW studio outfits
//   • Interactive 3D studio lounge: move 3 characters anywhere on the floor or onto the velvet couch,
//     direct poses, audition voice lines, swap cast members, orbit/zoom 360° camera!

import { CHARACTERS } from '../data/characters.js';
import { audio } from '../engine/audio.js';
import { voice } from '../engine/voice.js';
import { gamepad } from '../engine/gamepad.js';
import {
  VelvetWebGL3D,
  createProceduralMaterialCanvas,
  hexToRgb
} from '../engine/velvetWebGl3d.js';
import {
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

const STUDIO_SPOTS = [
  { id: 'couch_l', icon: '🛋️', label: 'Couch Left', x: -1.12, z: -2.02, yaw: 0.08, pose: 'seated' },
  { id: 'couch_c', icon: '🛋️', label: 'Couch Center', x: 0.0, z: -2.02, yaw: 0.0, pose: 'seated' },
  { id: 'couch_r', icon: '🛋️', label: 'Couch Right', x: 1.12, z: -2.02, yaw: -0.08, pose: 'seated' },
  { id: 'spotlight', icon: '🌟', label: 'Spotlight', x: 0.0, z: 0.35, yaw: 0.0, pose: 'spotlight' },
  { id: 'cam_mark', icon: '📸', label: 'Camera Mark', x: -0.95, z: 1.35, yaw: 0.22, pose: 'confident' },
  { id: 'rehearse', icon: '📜', label: 'Script Mark', x: 1.35, z: 0.85, yaw: -0.32, pose: 'rehearse' },
  { id: 'lounge_l', icon: '☕', label: 'Lounge Left', x: -2.35, z: -0.35, yaw: 0.55, pose: 'standing' }
];

const STUDIO_POSES = [
  { id: 'standing', icon: '🧍', label: 'Stand' },
  { id: 'seated', icon: '🛋️', label: 'Sit' },
  { id: 'spotlight', icon: '🌟', label: 'Spotlight' },
  { id: 'wave', icon: '👋', label: 'Wave' },
  { id: 'confident', icon: '💃', label: 'Confident' },
  { id: 'rehearse', icon: '📜', label: 'Rehearse' }
];

const CAMERA_PRESETS = {
  wide: { yaw: 0.0, pitch: 0.21, dist: 4.85, targetX: 0.0, targetY: 1.12, targetZ: -0.95 },
  couch: { yaw: 0.06, pitch: 0.14, dist: 3.35, targetX: 0.0, targetY: 1.04, targetZ: -1.95 },
  closeup: { yaw: 0.06, pitch: 0.05, dist: 1.42, targetX: 0.0, targetY: 1.48, targetZ: 0.0, followActive: true },
  angle: { yaw: 0.56, pitch: 0.20, dist: 4.65, targetX: 0.0, targetY: 1.12, targetZ: -1.05 }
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
      // Warm wood grain lines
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
  // Gold art-deco border frames
  g.strokeStyle = '#d4a64a';
  g.lineWidth = 14;
  g.strokeRect(22, 22, 468, 468);
  g.strokeStyle = 'rgba(240, 184, 91, 0.55)';
  g.lineWidth = 4;
  g.strokeRect(46, 46, 420, 420);
  // Subtle diamond lounge weave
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
  // Acoustic slatted wood-and-velvet panels
  for (let x = 0; x < 512; x += 24) {
    g.fillStyle = 'rgba(255, 214, 150, 0.05)';
    g.fillRect(x, 0, 10, 512);
    g.fillStyle = 'rgba(0, 0, 0, 0.35)';
    g.fillRect(x + 12, 0, 4, 512);
  }
  // Subtle warm brass wainscoting rail
  g.fillStyle = 'rgba(214, 168, 84, 0.35)';
  g.fillRect(0, 392, 512, 8);
  return c;
}

function createStudioMarqueeCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  // Flip Y so WebGL box front-face UV (v=0 at bottom) reads crisp & right-side up!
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

function buildAuditionLine(charDef, spotLabel = 'Studio Lounge') {
  const first = String(charDef?.name || 'Star').split(' ')[0];
  const role = charDef?.role || 'Lead Performer';
  const lines = [
    `Hi Director! ${first} here—ready for the ${spotLabel} camera check whenever you call action.`,
    `Love the lighting in here! Let me hit my mark for the ${role} read.`,
    `Watch this take—give me a cue and I will nail the scene in one shot!`,
    `Testing mic check one, two! How does this outfit and pose read on the main lens?`,
    `I practiced the whole script backstage—want to run lines together right here?`
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

// Compute ray from screen NDC through inverse camera basis & intersect horizontal plane y = planeY!
function screenToFloorPoint(canvas, clientX, clientY, eye, target, fovDeg, planeY = 0) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
  const ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
  const aspect = rect.width / rect.height;
  const tanHalf = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);

  // Camera forward, right, up vectors
  let fx = target[0] - eye[0];
  let fy = target[1] - eye[1];
  let fz = target[2] - eye[2];
  const fLen = Math.hypot(fx, fy, fz) || 1;
  fx /= fLen; fy /= fLen; fz /= fLen;

  // right = normalize(cross(forward, worldUp(0,1,0)))
  let rx = -fz;
  let ry = 0;
  let rz = fx;
  const rLen = Math.hypot(rx, ry, rz) || 1;
  rx /= rLen; rz /= rLen;

  // up = cross(right, forward)
  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;

  const dx = fx + rx * (ndcX * aspect * tanHalf) + ux * (ndcY * tanHalf);
  const dy = fy + ry * (ndcX * aspect * tanHalf) + uy * (ndcY * tanHalf);
  const dz = fz + rz * (ndcX * aspect * tanHalf) + uz * (ndcY * tanHalf);

  if (Math.abs(dy) < 1e-4) return null;
  const t = (planeY - eye[1]) / dy;
  if (t <= 0.1 || t > 30) return null;
  return { x: eye[0] + dx * t, z: eye[2] + dz * t };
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

  // Filter cast respecting spoken languages (falling back to full CHARACTERS if filter empty)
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

  // State for the 3 live 3D cast members inside the studio lounge!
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
      outfitId: 'signature',
      hairOverride: 'auto',
      walkPhase: idx * 1.9,
      speedRatio: 0,
      speakingUntil: 0,
      lastLine: ''
    };
  });

  let selectedSlot = 1; // Center spotlight star active by default!
  let pickerOpenForSlot = null;
  let pickerQuery = '';
  let paused = false;
  let autoOrbit = false;
  let floorRing = null; // { x, z, life }
  let subtitleText = '🎬 Click any star to select, click anywhere on the studio floor to move them, or drag to orbit 360°!';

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

  root.innerHTML = `
    <div class="modal-card stack" data-casting-studio-3d style="max-width:1320px;width:98vw;padding:10px 12px;gap:8px;background:radial-gradient(circle at top,#221230 0%,#0f0918 65%,#07050c 100%);border:2px solid rgba(240,184,91,0.62);">
      <!-- Top Studio Bar -->
      <div class="between" style="gap:6px;flex-wrap:wrap;padding-right:108px;">
        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-gold">🎬🛋️ 3D CASTING STUDIO LOUNGE</span>
          <span class="tag tag-emerald">🧍 3 Live 3D Cast Models · All ${CHARACTERS.length} Stars</span>
          <span class="tag tag-violet" id="cs3d-cam-pill">🎥 Wide Studio · 360° Orbit</span>
        </div>
        <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
          ${renderGameAudioToggleButtonsHtml({ size: 'xs' })}
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-exit-btn" data-close-modal>✕ Exit</button>
        </div>
      </div>

      <!-- Main 3D WebGL Viewport + Floating Overlay HUD -->
      <div id="cs3d-stage-wrap" style="position:relative;width:100%;aspect-ratio:${isPhone ? '16/10' : '16/9'};max-height:${isPhone ? '54vh' : '64vh'};border-radius:14px;overflow:hidden;background:#090612;border:1.5px solid rgba(240,184,91,0.45);box-shadow:0 12px 32px rgba(0,0,0,0.6);">
        <canvas id="cs3d-gl-canvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;"></canvas>
        <canvas id="cs3d-hud-canvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>

        <!-- Quick Floating Camera Presets (Top-Left of Viewport) -->
        <div style="position:absolute;top:8px;left:8px;display:flex;gap:5px;flex-wrap:wrap;z-index:4;">
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="wide" style="background:rgba(12,8,24,0.78);">🎥 Wide</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="couch" style="background:rgba(12,8,24,0.78);">🛋️ Couch</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="closeup" style="background:rgba(12,8,24,0.78);">✨ Face Close-Up</button>
          <button type="button" class="btn btn-ghost btn-xs" data-cs3d-cam="angle" style="background:rgba(12,8,24,0.78);">🎬 Angle</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-orbit-btn" style="background:rgba(12,8,24,0.78);">🔄 Auto-Orbit</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-zoom-in" style="background:rgba(12,8,24,0.78);">➕</button>
          <button type="button" class="btn btn-ghost btn-xs" id="cs3d-zoom-out" style="background:rgba(12,8,24,0.78);">➖</button>
        </div>

        <!-- Live Studio Subtitle / Direction Strip (Bottom of Viewport) -->
        <div id="cs3d-subtitle" style="position:absolute;left:10px;right:10px;bottom:8px;z-index:4;pointer-events:none;text-align:center;">
          <span style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(10,6,20,0.82);border:1px solid rgba(250,204,21,0.42);color:#fef3c7;font-size:0.74rem;max-width:100%;">${esc(subtitleText)}</span>
        </div>

        <!-- Cast Picker Modal Overlay inside Viewport (hidden until swapping a character) -->
        <div id="cs3d-picker-overlay" style="display:none;position:absolute;inset:0;z-index:8;background:rgba(10,6,20,0.92);padding:12px;overflow-y:auto;"></div>
      </div>

      <!-- Director Control Deck (3 Character Slots, Room Spots, Poses, Clothed SFW Outfits & Hair!) -->
      <div id="cs3d-controls-deck" class="stack" style="gap:7px;"></div>
    </div>
  `;

  const glCanvas = root.querySelector('#cs3d-gl-canvas');
  const hudCanvas = root.querySelector('#cs3d-hud-canvas');
  const hudCtx = hudCanvas.getContext('2d');
  const controlsDeck = root.querySelector('#cs3d-controls-deck');
  const pickerOverlay = root.querySelector('#cs3d-picker-overlay');
  const subtitleEl = root.querySelector('#cs3d-subtitle');
  const camPillEl = root.querySelector('#cs3d-cam-pill');

  let engine;
  try {
    engine = new VelvetWebGL3D(glCanvas);
  } catch (err) {
    root.innerHTML = `<div class="modal-card stack"><p>WebGL 3D unavailable: ${esc(err?.message || err)}</p><button class="btn btn-gold" data-close-modal>Close</button></div>`;
    return;
  }

  // Upload rich procedural studio room textures + anatomical meshes!
  ensureCharacter3dMeshes(engine);
  engine.uploadCanvasTexture('cs_floor', createHardwoodStudioFloorCanvas(), { repeat: true });
  engine.uploadCanvasTexture('cs_rug', createStudioRugCanvas(), { repeat: false });
  engine.uploadCanvasTexture('cs_wall', createStudioWallPanelCanvas(), { repeat: true });
  engine.uploadCanvasTexture('cs_marquee', createStudioMarqueeCanvas(), { repeat: false });
  engine.uploadCanvasTexture('cs_foliage', createProceduralMaterialCanvas('foliage', 128), { repeat: false });
  engine.uploadCanvasTexture('cs_marble', createProceduralMaterialCanvas('marble', 256), { repeat: true });

  // Warm Hollywood 3-point portrait studio lighting environment (indoor room: keep hardwood warm & snow-free!)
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

  // Build portrait-matched 3D profiles for the initial 3 stars
  actors.forEach((a) => {
    a.profile = createCharacter3dProfile(engine, a.charDef);
  });

  function setSubtitle(msg) {
    subtitleText = msg;
    if (subtitleEl) {
      subtitleEl.innerHTML = `<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(10,6,20,0.84);border:1px solid rgba(250,204,21,0.45);color:#fef3c7;font-size:0.74rem;">${esc(msg)}</span>`;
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
        cam.goalTY = act.pose === 'seated' ? 1.14 : 1.48;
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

  function speakAuditionLine(actor) {
    if (!actor) return;
    const spotMatch = STUDIO_SPOTS.find((s) => Math.hypot(s.x - actor.x, s.z - actor.z) < 0.7);
    const line = buildAuditionLine(actor.charDef, spotMatch?.label || 'Velvet Studio');
    actor.lastLine = line;
    actor.speakingUntil = performance.now() + 4200;
    setSubtitle(`🎙️ ${actor.charDef.name}: "${line}"`);
    if (voice.enabled) {
      try {
        voice.speak(line, actor.charDef.voiceCharId || actor.charDef.id, { interrupt: true });
      } catch {}
    }
  }

  function swapActorCharacter(slotIdx, newChar) {
    const act = actors[slotIdx];
    if (!act || !newChar) return;
    act.charDef = newChar;
    act.profile = createCharacter3dProfile(engine, newChar);
    act.hairOverride = 'auto';
    act.outfitId = 'signature';
    pickerOpenForSlot = null;
    if (pickerOverlay) pickerOverlay.style.display = 'none';
    audio.playSpark();
    setSubtitle(`✨ Loaded 3D model for ${newChar.name} (portrait-matched UV face, 3D hair & stage outfit)!`);
    renderControlsDeck();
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
        <strong style="color:#fde047;font-size:0.9rem;">🎭 Choose 3D Cast Star for Slot ${pickerOpenForSlot + 1} (${CHARACTERS.length} Total Characters)</strong>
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
                <div class="dim" style="font-size:0.62rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.role || c.archetype || '')}</div>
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
      <!-- Row 1: 3 Active Cast Member Cards + Swap Character & Random 3 -->
      <div class="row" style="gap:7px;flex-wrap:wrap;align-items:stretch;">
        ${actors
          .map((a, i) => {
            const isSel = i === selectedSlot;
            return `
              <div class="mini-card row" data-cs3d-select-slot="${i}" style="flex:1;min-width:195px;gap:8px;align-items:center;padding:6px 9px;cursor:pointer;border-color:${isSel ? '#facc15' : 'rgba(255,255,255,0.16)'};background:${isSel ? 'rgba(66,32,68,0.88)' : 'rgba(20,12,32,0.78)'};box-shadow:${isSel ? '0 0 14px rgba(250,204,21,0.32)' : 'none'};">
                <img src="${esc(a.charDef.portrait || '')}" alt="${esc(a.charDef.name)}" style="width:40px;height:40px;border-radius:9px;object-fit:cover;border:1.5px solid ${isSel ? '#fde047' : 'rgba(255,255,255,0.2)'};" onerror="this.style.visibility='hidden'" />
                <div style="flex:1;min-width:0;">
                  <div style="font-size:0.78rem;font-weight:900;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isSel ? '⭐ ' : ''}${esc(a.charDef.flag || '')} ${esc(a.charDef.name)}</div>
                  <div class="dim" style="font-size:0.64rem;">Pose: ${esc(a.pose)} · Outfit: ${esc(STUDIO_SFW_OUTFITS.find((o) => o.id === a.outfitId)?.label || a.outfitId)}</div>
                </div>
                <button type="button" class="btn btn-ghost btn-xs" data-cs3d-swap-slot="${i}" title="Swap Character Model">🔄 Cast</button>
              </div>`;
          })
          .join('')}
        <button type="button" class="btn btn-primary btn-xs" id="cs3d-rand-trio" style="min-width:105px;">🎲 Random 3</button>
      </div>

      <!-- Row 2: Move Selected Star to Room Spots + Turn + Audition Voice -->
      <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;padding:6px 9px;border-radius:10px;background:rgba(18,12,32,0.78);border:1px solid rgba(255,255,255,0.12);">
        <span class="dim" style="font-size:0.68rem;font-weight:800;">🚶 MOVE ${esc(act.charDef.name.split(' ')[0].toUpperCase())}:</span>
        ${STUDIO_SPOTS.map(
          (sp) => `<button type="button" class="btn btn-ghost btn-xs" data-cs3d-spot="${sp.id}">${sp.icon} ${esc(sp.label)}</button>`
        ).join('')}
        <span style="opacity:0.35;">|</span>
        <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="-0.6">↺ Turn L</button>
        <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="face">👀 Face Cam</button>
        <button type="button" class="btn btn-ghost btn-xs" data-cs3d-turn="0.6">↻ Turn R</button>
        <button type="button" class="btn btn-gold btn-xs" id="cs3d-audition-line">🎙️ Audition Line [A]</button>
      </div>

      <!-- Row 3: Poses + 5 Clothed SFW Outfits + 3D Hairstyle Selector -->
      <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;padding:6px 9px;border-radius:10px;background:rgba(18,12,32,0.78);border:1px solid rgba(255,255,255,0.12);">
        <span class="dim" style="font-size:0.68rem;font-weight:800;">🎭 POSE:</span>
        ${STUDIO_POSES.map(
          (p) => `<button type="button" class="btn ${act.pose === p.id ? 'btn-gold' : 'btn-ghost'} btn-xs" data-cs3d-pose="${p.id}">${p.icon} ${esc(p.label)}</button>`
        ).join('')}
        <span style="opacity:0.35;">|</span>
        <span class="dim" style="font-size:0.68rem;font-weight:800;">👗 OUTFIT:</span>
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
  // INTERACTIVE 3D VIEWPORT POINTER CONTROLS (ORBIT DRAG + CLICK FLOOR TO MOVE + CLICK STAR TO SELECT)
  // =========================================================================
  let pointerState = null;

  const onCanvasDown = (e) => {
    if (pickerOpenForSlot !== null) return;
    e.preventDefault();
    glCanvas.style.cursor = 'grabbing';
    pointerState = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false
    };
    try { glCanvas.setPointerCapture(e.pointerId); } catch {}
  };

  const onCanvasMove = (e) => {
    if (!pointerState || e.pointerId !== pointerState.id) return;
    const dx = e.clientX - pointerState.lastX;
    const dy = e.clientY - pointerState.lastY;
    if (Math.hypot(e.clientX - pointerState.startX, e.clientY - pointerState.startY) > 6) {
      pointerState.moved = true;
      autoOrbit = false;
    }
    if (pointerState.moved) {
      cam.goalYaw -= dx * 0.0085;
      cam.goalPitch = clamp(cam.goalPitch + dy * 0.006, 0.04, 0.85);
    }
    pointerState.lastX = e.clientX;
    pointerState.lastY = e.clientY;
  };

  const onCanvasUp = (e) => {
    if (!pointerState || e.pointerId !== pointerState.id) return;
    const wasTap = !pointerState.moved;
    pointerState = null;
    glCanvas.style.cursor = 'grab';
    if (!wasTap || paused) return;

    // 1. Check if the player clicked directly on one of the 3 3D characters!
    const rect = glCanvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * glCanvas.width;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * glCanvas.height;
    let pickedActor = -1;
    let bestD = 58;
    actors.forEach((a, i) => {
      const pTop = engine.project(a.x, a.pose === 'seated' ? 1.15 : 1.55, a.z);
      const pMid = engine.project(a.x, a.pose === 'seated' ? 0.72 : 0.95, a.z);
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
      setSubtitle(`⭐ Selected ${actors[selectedSlot].charDef.name} — click anywhere on the floor or a couch spot to move!`);
      renderControlsDeck();
      return;
    }

    // 2. Otherwise intersect ray with studio floor y=0 and walk the selected character there!
    const eye = getCameraEye();
    const hit = screenToFloorPoint(glCanvas, e.clientX, e.clientY, eye, [cam.targetX, cam.targetY, cam.targetZ], 48, 0);
    if (hit) {
      const clampedX = clamp(hit.x, -3.5, 3.5);
      const clampedZ = clamp(hit.z, -2.2, 2.3);
      const act = actors[selectedSlot];
      if (act) {
        // Snap smoothly onto couch seat if clicked right on the sofa zone!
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
    cam.goalDist = clamp(cam.goalDist + Math.sign(e.deltaY) * 0.45, 1.75, 8.8);
  };

  glCanvas.addEventListener('pointerdown', onCanvasDown);
  glCanvas.addEventListener('pointermove', onCanvasMove);
  glCanvas.addEventListener('pointerup', onCanvasUp);
  glCanvas.addEventListener('pointercancel', onCanvasUp);
  glCanvas.addEventListener('wheel', onWheel, { passive: false });

  // Delegated UI clicks inside Studio card
  const onRootClick = (e) => {
    const t = e.target;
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
    if (t.closest('#cs3d-zoom-in')) {
      cam.goalDist = clamp(cam.goalDist - 0.65, 1.75, 8.8);
      return;
    }
    if (t.closest('#cs3d-zoom-out')) {
      cam.goalDist = clamp(cam.goalDist + 0.65, 1.75, 8.8);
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
          actors[idx].hairOverride = 'auto';
          actors[idx].outfitId = 'signature';
        }
      });
      audio.playSpark();
      setSubtitle(`🎲 Cast refreshed: ${actors.map((a) => a.charDef.name.split(' ')[0]).join(', ')}!`);
      renderControlsDeck();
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
        } else {
          act.targetYaw = normAngle(act.targetYaw + Number(val));
        }
        audio.playClick();
      }
      return;
    }
    if (t.closest('#cs3d-audition-line')) {
      speakAuditionLine(actors[selectedSlot]);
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

  // Universal `≡ Menu [Start]` with Voices & Music toggles!
  const unbindQol = bindMgQolToolbar(root, {
    gameId: 'arcade_casting_studio_3d',
    gameTitle: '🎬🛋️ 3D Casting Studio Lounge',
    onPauseToggle: () => {
      paused = !paused;
      return paused;
    },
    onRestart: () => mountCastingStudio3dGame(root, opts)
  });

  // Xbox / PS5 Controller support inside 3D Studio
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
      speakAuditionLine(actors[selectedSlot]);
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

    // 1. Polished Hardwood Studio Floor with Planar Reflections!
    engine.drawPart('planeHi', 0, 0, 0, 0, 0, 0, 12.5, 1, 10.5, {
      color: [0.96, 0.92, 0.88, 1],
      texKey: 'cs_floor',
      uvScale: [5, 4],
      roughness: 0.28,
      metalness: 0.14,
      planarRefl: 0.42
    });

    // 2. Plush Woven Studio Rug with subtle Fractal Displacement Relief
    engine.drawPart('planeHi', 0, 0.012, -0.45, 0, 0, 0, 5.4, 1, 3.8, {
      color: [1, 1, 1, 1],
      texKey: 'cs_rug',
      uvScale: [1, 1],
      roughness: 0.88,
      displacement: 0.008
    });

    // 3. Back & Side Slatted Acoustic Studio Walls + Ceiling Trim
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

    // 4. Backstage Draped Velvet Curtains with subtle Flow Map shimmer
    [-3.85, 3.85].forEach((cx) => {
      engine.drawPart('box', cx, 2.25, -3.32, 0, 0, 0, 2.35, 4.45, 0.22, {
        color: [0.36, 0.07, 0.18, 1],
        roughness: 0.74,
        flow: 0.35,
        displacement: 0.025
      });
    });

    // 5. Glowing Neon Studio Wall Marquee Sign (Emissive + Bloom!)
    engine.drawPart('box', 0, 2.92, -3.36, 0, 0, 0, 3.6, 0.86, 0.12, {
      color: [1, 1, 1, 1],
      texKey: 'cs_marquee',
      emissive: 1.15,
      roughness: 0.2
    });

    // 6. Iconic 3-Seater Tufted Velvet Studio Sofa (Center Back at z = -2.25)
    const velvetCol = [0.46, 0.08, 0.20, 1];
    const velvetHi = [0.54, 0.11, 0.24, 1];
    const woodDark = [0.18, 0.10, 0.06, 1];
    const brassCol = [0.88, 0.72, 0.34, 1];

    // Sofa frame plinth & tapered legs
    engine.drawPart('box', 0, 0.22, -2.25, 0, 0, 0, 3.65, 0.18, 1.05, { color: woodDark, roughness: 0.45 });
    [[-1.68, -2.65], [1.68, -2.65], [-1.68, -1.85], [1.68, -1.85]].forEach(([lx, lz]) => {
      engine.drawPart('cyl', lx, 0.08, lz, 0, 0, 0, 0.08, 0.16, 0.08, { color: brassCol, roughness: 0.28, metalness: 0.75 });
    });

    // 3 Sculpted Tufted Seat Cushions + 3 Sculpted Backrest Cushions!
    [-1.12, 0.0, 1.12].forEach((sx) => {
      engine.drawPart(M.cushion, sx, 0.42, -2.18, 0, 0, 0, 1.08, 0.86, 1.06, { color: velvetHi, roughness: 0.72 });
      engine.drawPart(M.cushion, sx, 0.88, -2.62, -0.18, 0, 0, 1.08, 1.65, 0.44, { color: velvetCol, roughness: 0.76 });
    });
    // Rolled Sofa Armrests + Accent Gold Throw Pillows
    [-1.78, 1.78].forEach((ax) => {
      engine.drawPart(M.cushion, ax, 0.62, -2.25, 0, 0, 0, 0.34, 1.45, 1.15, { color: velvetCol, roughness: 0.74 });
      engine.drawPart(M.cushion, ax * 0.82, 0.72, -2.35, 0.15, ax > 0 ? -0.35 : 0.35, 0, 0.42, 0.82, 0.24, { color: [0.88, 0.68, 0.28, 1], roughness: 0.62 });
    });

    // 7. Modern Walnut & Marble Coffee Table + Script Stack
    engine.drawPart('box', 0, 0.44, -0.82, 0, 0, 0, 1.85, 0.07, 0.82, {
      color: [0.95, 0.93, 0.92, 1],
      texKey: 'cs_marble',
      roughness: 0.22,
      metalness: 0.12
    });
    [[-0.78, -1.12], [0.78, -1.12], [-0.78, -0.52], [0.78, -0.52]].forEach(([tx, tz]) => {
      engine.drawPart('cyl', tx, 0.22, tz, 0, 0, 0, 0.045, 0.44, 0.045, { color: brassCol, roughness: 0.25, metalness: 0.8 });
    });
    // Casting scripts & clapperboard on table
    engine.drawPart('box', -0.34, 0.49, -0.80, 0, 0.18, 0, 0.32, 0.03, 0.42, { color: [0.96, 0.94, 0.90, 1], roughness: 0.85 });
    engine.drawPart('box', 0.36, 0.50, -0.86, 0, -0.22, 0, 0.28, 0.04, 0.22, { color: [0.10, 0.10, 0.14, 1], roughness: 0.4 });
    engine.drawPart('box', 0.36, 0.53, -0.94, 0, -0.22, 0, 0.28, 0.03, 0.04, { color: [0.96, 0.96, 0.98, 1], roughness: 0.3 });

    // 8. Twin Hollywood Softbox Spotlights on Tripods + Emissive Lamps!
    const metalDark = [0.14, 0.15, 0.19, 1];
    [[-3.6, -1.15, 0.72], [3.6, -1.15, -0.72]].forEach(([sx, sz, sYaw]) => {
      // Tripod stand pole & 3 legs
      engine.drawPart('cyl', sx, 1.35, sz, 0, 0, 0, 0.05, 2.55, 0.05, { color: metalDark, roughness: 0.32, metalness: 0.78 });
      [0, 2.1, 4.2].forEach((a) => {
        engine.drawPart('cyl', sx + Math.cos(a) * 0.24, 0.38, sz + Math.sin(a) * 0.24, Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42, 0.035, 0.85, 0.035, { color: metalDark, roughness: 0.35, metalness: 0.75 });
      });
      // Softbox housing + bright glowing diffuser!
      engine.drawPart('box', sx, 2.58, sz, 0.28, sYaw, 0, 0.76, 0.62, 0.26, { color: metalDark, roughness: 0.45, metalness: 0.5 });
      engine.drawPart('box', sx + Math.sin(sYaw) * 0.14, 2.55, sz + Math.cos(sYaw) * 0.14, 0.28, sYaw, 0, 0.68, 0.54, 0.04, {
        color: [1.0, 0.95, 0.82, 1],
        emissive: 1.85,
        roughness: 0.1
      });
    });

    // 9. Cinema Camera on Tripod (Front-Right facing Couch) + Glowing REC LED
    const camX = 2.65, camZ = 1.85;
    engine.drawPart('cyl', camX, 0.72, camZ, 0, 0, 0, 0.05, 1.44, 0.05, { color: metalDark, roughness: 0.35, metalness: 0.75 });
    engine.drawPart('box', camX, 1.48, camZ, 0, -0.78, 0, 0.34, 0.26, 0.46, { color: [0.12, 0.13, 0.16, 1], roughness: 0.32, metalness: 0.62 });
    engine.drawPart('cyl', camX - 0.22, 1.48, camZ - 0.22, Math.PI * 0.5, -0.78, 0, 0.16, 0.24, 0.16, { color: [0.06, 0.08, 0.12, 1], roughness: 0.12, metalness: 0.9 });
    engine.drawPart('sphere', camX + 0.08, 1.62, camZ, 0, 0, 0, 0.055, 0.055, 0.055, {
      color: [1.0, 0.12, 0.18, 1],
      emissive: Math.sin(t * 5) > 0 ? 2.1 : 0.4
    });

    // 10. Alpha-Masked Potted Monstera Studio Plant (Back Left Corner)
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

    // 11. Animated Floor Destination Marker Ring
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
  // MAIN 60FPS STUDIO LOOP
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

    if (!paused) {
      // Smooth Xbox Left-Stick movement for active character + Right-Stick orbit!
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
          cam.goalPitch = clamp(cam.goalPitch + ry * 1.2 * dt, 0.04, 0.85);
        }
      }

      if (autoOrbit) {
        cam.goalYaw += dt * 0.34;
      }

      // Update all 3 characters (smooth walking + turning + arrival pose!)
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
      });

      if (cam.followActive) {
        const act = actors[selectedSlot];
        if (act) {
          cam.goalTX = act.x;
          cam.goalTZ = act.z;
          cam.goalTY = act.pose === 'seated' ? 1.14 : 1.48;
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

      // Gentle ambient golden spotlight dust motes!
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
      near: 0.18,
      far: 60,
      clearRgb: [0.08, 0.05, 0.12]
    });

    drawStudioRoom(t);

    // Draw all 3 articulated 3D cast models!
    const nowMs = performance.now();
    const headMarkers = [];
    actors.forEach((a, idx) => {
      if (!a.profile) return;
      const metrics = drawDetailedCharacter3D(engine, a.profile, {
        x: a.x,
        y: 0,
        z: a.z,
        yaw: a.yaw,
        time: t,
        walkPhase: a.walkPhase,
        speedRatio: a.speedRatio,
        pose: a.pose,
        outfitId: a.outfitId,
        hairOverride: a.hairOverride,
        speaking: nowMs < a.speakingUntil,
        selected: idx === selectedSlot
      });
      headMarkers.push({ actor: a, idx, y: metrics.headWorldY + 0.18 });
    });

    engine.endFrame();

    // Crisp 2D projected nameplates above each 3D character (vertically staggered slightly to prevent overlap on sofa!)
    hudCtx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
    const scaleTxt = Math.max(1, hudCanvas.width / 1000);
    headMarkers.forEach(({ actor, idx, y }) => {
      const p = engine.project(actor.x, y + (idx === 1 ? 0.18 : 0.02), actor.z);
      if (!p) return;
      const isSel = idx === selectedSlot;
      const isSpk = nowMs < actor.speakingUntil;
      const label = `${isSel ? '⭐ ' : ''}${actor.charDef.name.split(' ')[0]}${isSpk ? ' 🎙️' : ''}`;
      hudCtx.font = `800 ${Math.round(12 * scaleTxt)}px system-ui, sans-serif`;
      const tw = hudCtx.measureText(label).width;
      const padX = 8 * scaleTxt;
      const boxH = 20 * scaleTxt;
      const bx = p.x - tw * 0.5 - padX;
      const by = p.y - boxH;
      hudCtx.fillStyle = isSel ? 'rgba(62, 26, 58, 0.88)' : 'rgba(14, 10, 26, 0.72)';
      hudCtx.strokeStyle = isSel ? '#facc15' : 'rgba(255,255,255,0.28)';
      hudCtx.lineWidth = 1.5 * scaleTxt;
      hudCtx.beginPath();
      hudCtx.roundRect(bx, by, tw + padX * 2, boxH, 999);
      hudCtx.fill();
      hudCtx.stroke();
      hudCtx.fillStyle = isSel ? '#fef08a' : '#f1f5f9';
      hudCtx.textAlign = 'center';
      hudCtx.textBaseline = 'middle';
      hudCtx.fillText(label, p.x, by + boxH * 0.5 + 0.5);
    });
  }

  rafId = requestAnimationFrame(frame);

  activeCleanup = () => {
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    gamepad.setMinigameHandler(null);
    if (typeof unbindQol === 'function') unbindQol();
    glCanvas.removeEventListener('pointerdown', onCanvasDown);
    glCanvas.removeEventListener('pointermove', onCanvasMove);
    glCanvas.removeEventListener('pointerup', onCanvasUp);
    glCanvas.removeEventListener('pointercancel', onCanvasUp);
    glCanvas.removeEventListener('wheel', onWheel);
    root.removeEventListener('click', onRootClick);
    try { engine.dispose(); } catch {}
    releaseGameOrientation({ immediate: true });
  };

  root.querySelector('#cs3d-exit-btn')?.addEventListener('click', () => {
    cleanupCastingStudio3d();
    onFinish({ completed: true });
  });
}
