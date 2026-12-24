// Velvet & Spotlight — 🚗⚽🚀 VELVET ROCKET LEAGUE 3D (WEBGL 3D SOCCAR ARENA!)
// Authentic 3D Rocket-Powered Car Soccer powered by our zero-dependency WebGL 3D PBR Engine (`velvetWebGl3d.js`)!
// Features:
//   • Real Rocket League Controls: Accelerate/Reverse, Speed-Sensitive Steering, Powerslide Handbrake Drift,
//     Rocket Boost (Ground & Full 3D Aerial Flight!), Jump + Double-Jump + 360° Directional Dodge Flips,
//     Aerial Pitch/Roll control, Supersonic Plasma Trails, Demolitions & Ball Cam / Car Cam Toggle!
//   • Full 3D Floodlit Stadium with curved corner walls, glowing Blue & Orange goal nets, 6 Full 100-Boost
//     Corner/Mid Orbs + 12 Small 12-Boost Pads with live respawn rings & ground ball drop-circle indicator!
//   • 4 Distinct Battle-Car Bodies (Octane Velvet, Dominus GT, Fennec Rally, Breakout Cyber + Random),
//     4 Boost Flame Styles, 3 Match Formats (2v2 Ranked, 3v3 Chaos, 1v1 Duel) & Smart Role-Based MMR AI!
//   • 3:00 Regulation + True Zero-Second Ball-Floor Overtime Sudden Death + 3D Goal Explosions!
//   • Full PC Keyboard+Mouse, Xbox/PS5 1P & 2P Splitscreen Controllers, and Landscape Phone Touch Controls!

import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { applyGameOrientation, releaseGameOrientation } from '../engine/screenOrientation.js';
import { bindMgQolToolbar, renderMgQolToolbarHtml, safeFrameDt } from '../engine/minigameAssists.js';
import {
  clearActiveMatchMmrBanner,
  getArenaAiProfile,
  recordMatchStreakOutcome,
  rollDynamicOpponentMmr,
  setActiveMatchMmrBanner
} from '../engine/teamArenaMmr.js';
import { getActiveMmrDeviceKey, getMmrDeviceMeta } from '../engine/difficulty.js';
import { createAllyHypeSession, renderAiFlirtBannerCardHtml } from '../engine/allyHypeAnnouncer.js';
import { getActiveAiCompanion, getActivePartyContext, isRandomAiAllyMode, rollRandomAiAllyForGame } from '../engine/partyManager.js';
import { renderAiCompanionInlinePillHtml } from './aiCompanionPicker.js';
import { renderTopComboMmrSidebarHtml } from './topComboMmrPanel.js';
import { burstGoldConfetti, screenAuraFlash } from './juice.js';
import { gradeFromScore } from './minigames.js';
import {
  VelvetWebGL3D,
  createRocketBallCanvasTexture,
  hexToRgb,
  mat4
} from '../engine/velvetWebGl3d.js';
import {
  applyWebGlSplitViewport,
  drawSplitscreenDividerOverlay,
  isXboxSplitscreenActive,
  readXboxSplitPad,
  resetWebGlFullViewport
} from '../engine/xboxSplitscreen.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

const RL_BODY_PREF_KEY = 'velvet_rl3d_body_v1';
const RL_MODE_PREF_KEY = 'velvet_rl3d_mode_v1';
const RL_BOOST_FX_KEY = 'velvet_rl3d_boostfx_v1';

const BATTLE_CARS = [
  {
    id: 'octane',
    name: 'Octane Velvet',
    icon: '🏎️',
    tag: 'Balanced All-Rounder',
    len: 3.9,
    wid: 2.35,
    hitH: 1.55,
    topSpeed: 36,
    boostAccel: 42,
    turnRate: 2.85,
    flipPower: 17.5,
    desc: 'Iconic high-nose all-rounder with crisp 50/50 challenges & effortless aerials.'
  },
  {
    id: 'dominus',
    name: 'Dominus GT',
    icon: '🚗',
    tag: 'Power Flick Cannon',
    len: 4.3,
    wid: 2.42,
    hitH: 1.32,
    topSpeed: 37,
    boostAccel: 43,
    turnRate: 2.75,
    flipPower: 19.0,
    desc: 'Long flat muscle chassis built for booming flicks, redirects & supersonic power-shots.'
  },
  {
    id: 'fennec',
    name: 'Fennec Rally',
    icon: '🚙',
    tag: 'Precision Touch',
    len: 3.85,
    wid: 2.40,
    hitH: 1.58,
    topSpeed: 36,
    boostAccel: 42.5,
    turnRate: 2.95,
    flipPower: 17.8,
    desc: 'Razor-clean rally hatchback hitbox for pin-point ground shots & midfield blocks.'
  },
  {
    id: 'breakout',
    name: 'Breakout Cyber',
    icon: '⚡',
    tag: 'Aerial Wedge',
    len: 4.35,
    wid: 2.32,
    hitH: 1.25,
    topSpeed: 37.5,
    boostAccel: 44,
    turnRate: 2.90,
    flipPower: 18.6,
    desc: 'Ultra-low neon wedge engineered for sky-high aerials & lightning counter-attacks.'
  }
];

const BOOST_TRAILS = [
  { id: 'alpha_gold', name: 'Alpha Gold Rush', hex: '#facc15', core: [1.0, 0.92, 0.45, 0.95], outer: [1.0, 0.56, 0.08, 0.88] },
  { id: 'plasma_cyan', name: 'Ion Hyper-Cyan', hex: '#38bdf8', core: [0.75, 0.96, 1.0, 0.95], outer: [0.10, 0.58, 1.0, 0.88] },
  { id: 'velvet_rose', name: 'Velvet Starlight', hex: '#f472b6', core: [1.0, 0.82, 0.96, 0.95], outer: [0.92, 0.22, 0.68, 0.88] },
  { id: 'emerald_nitro', name: 'Emerald Ion', hex: '#34d399', core: [0.78, 1.0, 0.88, 0.95], outer: [0.06, 0.78, 0.48, 0.88] }
];

const MATCH_FORMATS = [
  { id: '2v2', label: '2v2 Doubles (Ranked)', perTeam: 2, duration: 180 },
  { id: '3v3', label: '3v3 Standard', perTeam: 3, duration: 180 },
  { id: '1v1', label: '1v1 Duel', perTeam: 1, duration: 150 }
];

// Arena geometry constants (meters) — spacious pro stadium, smooth rounded corners & big goals!
const ARENA_HW = 64;        // X in [-64, +64] (128m wide!)
const ARENA_HL = 88;        // Z in [-88, +88] (176m long; Blue defends -Z, Orange defends +Z)
const ARENA_CEIL = 34;      // High 34m aerial ceiling
const CORNER_R = 26.0;      // Smooth 26m-radius circular stadium corners (authentic Rocket League bowl!)
const GOAL_HW = 24.0;       // Huge 48m wide goal mouth (X in [-24, +24])
const GOAL_H = 15.5;        // Tall 15.5m crossbar for epic aerial & power-shot goals!
const GOAL_DEPTH = 16.5;    // Deep 3D net pocket behind goal line
const BALL_R = 3.05;
const GRAVITY = 28.5;

function createRocketPitchCanvasTexture() {
  const W = 1024;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  // Dark stadium concrete apron outside the rounded arena walls
  g.fillStyle = '#0b1222';
  g.fillRect(0, 0, W, H);

  const planeW = ARENA_HW * 2 + 4;
  const planeL = ARENA_HL * 2 + 4;
  const padX = (2 / planeW) * W;
  const padY = (2 / planeL) * H;
  const innerW = W - padX * 2;
  const innerH = H - padY * 2;
  const rx = (CORNER_R / planeW) * W;
  const ry = (CORNER_R / planeL) * H;

  const traceStadiumPath = (insetX = 0, insetY = 0) => {
    const x0 = padX + insetX;
    const y0 = padY + insetY;
    const x1 = W - padX - insetX;
    const y1 = H - padY - insetY;
    const crx = Math.max(8, rx - insetX);
    const cry = Math.max(8, ry - insetY);
    g.beginPath();
    g.moveTo(x0 + crx, y0);
    g.lineTo(x1 - crx, y0);
    g.ellipse(x1 - crx, y0 + cry, crx, cry, 0, -Math.PI * 0.5, 0);
    g.lineTo(x1, y1 - cry);
    g.ellipse(x1 - crx, y1 - cry, crx, cry, 0, 0, Math.PI * 0.5);
    g.lineTo(x0 + crx, y1);
    g.ellipse(x0 + crx, y1 - cry, crx, cry, 0, Math.PI * 0.5, Math.PI);
    g.lineTo(x0, y0 + cry);
    g.ellipse(x0 + crx, y0 + cry, crx, cry, 0, Math.PI, Math.PI * 1.5);
    g.closePath();
  };

  // Lush mowed turf clipped cleanly inside the rounded Rocket League bowl!
  g.save();
  traceStadiumPath(0, 0);
  g.clip();
  const stripes = 18;
  const sh = innerH / stripes;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 === 0 ? '#1b5e34' : '#164d2b';
    g.fillRect(0, padY + i * sh, W, sh + 1);
  }
  // Subtle Blue (-Z top) and Orange (+Z bottom) stadium half ambient glow
  const blueWash = g.createLinearGradient(0, padY, 0, H * 0.5);
  blueWash.addColorStop(0, 'rgba(37, 99, 235, 0.24)');
  blueWash.addColorStop(1, 'rgba(37, 99, 235, 0.0)');
  g.fillStyle = blueWash;
  g.fillRect(0, padY, W, H * 0.5 - padY);

  const orangeWash = g.createLinearGradient(0, H - padY, 0, H * 0.5);
  orangeWash.addColorStop(0, 'rgba(249, 115, 22, 0.24)');
  orangeWash.addColorStop(1, 'rgba(249, 115, 22, 0.0)');
  g.fillStyle = orangeWash;
  g.fillRect(0, H * 0.5, W, H * 0.5 - padY);

  // Midfield line & Center kickoff circle
  g.strokeStyle = 'rgba(248, 250, 252, 0.86)';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(padX, H * 0.5);
  g.lineTo(W - padX, H * 0.5);
  g.stroke();

  g.beginPath();
  g.ellipse(W * 0.5, H * 0.5, W * 0.13, H * 0.095, 0, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#f8fafc';
  g.beginPath();
  g.arc(W * 0.5, H * 0.5, 9, 0, Math.PI * 2);
  g.fill();

  // Blue (-Z top) & Orange (+Z bottom) Wide Goal Boxes matching the enlarged GOAL_HW = 24m!
  const goalBoxW = ((GOAL_HW * 2 + 12) / planeW) * W;
  const goalBoxH = (22 / planeL) * H;
  g.strokeStyle = 'rgba(96, 165, 250, 0.92)';
  g.lineWidth = 6;
  g.strokeRect((W - goalBoxW) * 0.5, padY + 4, goalBoxW, goalBoxH);
  g.strokeStyle = 'rgba(251, 146, 60, 0.92)';
  g.strokeRect((W - goalBoxW) * 0.5, H - padY - 4 - goalBoxH, goalBoxW, goalBoxH);

  // Rounded inner touchline following the smooth circular corners
  g.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  g.lineWidth = 6;
  traceStadiumPath(16, 16);
  g.stroke();
  g.restore();

  return c;
}

function safeRoundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

const _rlCarMat = mat4.create();

function drawRocketBattleCar3D(engine, car, boostFx) {

  // Ground shadow projected directly down onto turf!
  const shadowScale = clamp(1.0 - car.y * 0.032, 0.35, 1.0);
  const shadowAlpha = clamp(0.52 - car.y * 0.02, 0.14, 0.52);
  engine.drawPart('box', car.x, 0.05, car.z, 0, car.yaw, 0, car.spec.wid * 1.15 * shadowScale, 0.02, car.spec.len * 1.1 * shadowScale, {
    color: [0.02, 0.04, 0.03, shadowAlpha],
    roughness: 1.0
  });

  // Compose car transform including flip visual pitch/roll!
  const effPitch = car.pitch + (car.flipPitchVis || 0);
  const effRoll = car.roll + (car.flipRollVis || 0);
  mat4.fromTRS(_rlCarMat, car.x, car.y + 0.62, car.z, effPitch, car.yaw, effRoll, 1, 1, 1);

  const isBlue = car.team === 'blue';
  const bodyRgb = car.isHuman
    ? (isBlue ? [0.10, 0.52, 0.98, 1] : [0.98, 0.44, 0.08, 1])
    : (isBlue ? [0.18, 0.72, 0.96, 1] : [0.96, 0.32, 0.14, 1]);
  const accentRgb = car.isHuman ? [0.98, 0.85, 0.22, 1] : isBlue ? [0.75, 0.94, 1.0, 1] : [1.0, 0.78, 0.28, 1];

  const paintMat = { color: bodyRgb, roughness: 0.18, metalness: 0.72 };
  const accentMat = { color: accentRgb, roughness: 0.20, metalness: 0.62, emissive: car.supersonic ? 0.45 : 0.08 };
  const darkMat = { color: [0.10, 0.11, 0.14, 1], roughness: 0.40, metalness: 0.48 };
  const glassMat = { color: [0.07, 0.14, 0.24, 0.92], roughness: 0.08, metalness: 0.88 };

  const bId = car.spec.id;
  const L = car.spec.len;
  const W = car.spec.wid;

  // Lower battle chassis & front bumper
  engine.drawChild('box', _rlCarMat, 0, 0.08, 0, 0, 0, 0, W * 0.84, 0.44, L * 0.92, paintMat);
  engine.drawChild('box', _rlCarMat, 0, -0.02, L * 0.48, 0, 0, 0, W * 0.88, 0.16, 0.36, darkMat);

  if (bId === 'octane') {
    // Iconic tapered high-nose buggy + elevated cabin + tall rear wing
    engine.drawChild('box', _rlCarMat, 0, 0.28, L * 0.26, 0.24, 0, 0, W * 0.52, 0.26, L * 0.42, paintMat);
    engine.drawChild('box', _rlCarMat, 0, 0.58, -0.18, -0.06, 0, 0, W * 0.58, 0.52, L * 0.44, glassMat);
    engine.drawChild('box', _rlCarMat, 0, 0.85, -0.22, 0, 0, 0, W * 0.54, 0.10, L * 0.34, accentMat);
    engine.drawChild('box', _rlCarMat, 0, 0.42, -L * 0.32, 0, 0, 0, W * 0.76, 0.34, L * 0.28, paintMat);
    // Tall iconic Octane spoiler
    engine.drawChild('box', _rlCarMat, -0.52, 0.78, -L * 0.44, 0, 0, 0, 0.09, 0.52, 0.22, darkMat);
    engine.drawChild('box', _rlCarMat, 0.52, 0.78, -L * 0.44, 0, 0, 0, 0.09, 0.52, 0.22, darkMat);
    engine.drawChild('box', _rlCarMat, 0, 1.04, -L * 0.48, -0.18, 0, 0, W * 0.86, 0.10, 0.44, accentMat);
  } else if (bId === 'dominus') {
    // Long low flat muscle hood + twin racing stripes + wide deck spoiler
    engine.drawChild('box', _rlCarMat, 0, 0.30, L * 0.16, 0.04, 0, 0, W * 0.84, 0.20, L * 0.56, paintMat);
    engine.drawChild('box', _rlCarMat, 0, 0.41, 0.08, 0, 0, 0, 0.42, 0.05, L * 0.86, accentMat);
    engine.drawChild('box', _rlCarMat, 0, 0.52, -0.36, 0, 0, 0, W * 0.66, 0.38, L * 0.38, glassMat);
    engine.drawChild('box', _rlCarMat, 0, 0.72, -0.40, 0, 0, 0, W * 0.62, 0.08, L * 0.30, paintMat);
    engine.drawChild('box', _rlCarMat, 0, 0.62, -L * 0.46, -0.14, 0, 0, W * 0.90, 0.09, 0.34, darkMat);
  } else if (bId === 'fennec') {
    // Boxy rally hot-hatch silhouette
    engine.drawChild('box', _rlCarMat, 0, 0.34, L * 0.22, 0.10, 0, 0, W * 0.82, 0.30, L * 0.40, paintMat);
    engine.drawChild('box', _rlCarMat, 0, 0.66, -0.24, 0, 0, 0, W * 0.76, 0.56, L * 0.52, glassMat);
    engine.drawChild('box', _rlCarMat, 0, 0.94, -0.26, 0, 0, 0, W * 0.74, 0.10, L * 0.46, accentMat);
    engine.drawChild('box', _rlCarMat, 0, 0.92, -L * 0.45, -0.20, 0, 0, W * 0.80, 0.09, 0.32, darkMat);
  } else {
    // Breakout ultra-low cyber wedge
    engine.drawChild('box', _rlCarMat, 0, 0.22, L * 0.20, 0.14, 0, 0, W * 0.82, 0.18, L * 0.54, paintMat);
    engine.drawChild('box', _rlCarMat, 0, 0.44, -0.22, -0.04, 0, 0, W * 0.64, 0.34, L * 0.42, glassMat);
    engine.drawChild('box', _rlCarMat, 0, 0.62, -0.26, 0, 0, 0, W * 0.58, 0.07, L * 0.34, accentMat);
    engine.drawChild('box', _rlCarMat, 0, 0.56, -L * 0.46, -0.12, 0, 0, W * 0.94, 0.08, 0.36, accentMat);
  }

  // Twin oversized rear rocket thrusters
  engine.drawChild('cyl', _rlCarMat, -0.44, 0.26, -L * 0.48, Math.PI * 0.5, 0, 0, 0.38, 0.44, 0.38, darkMat);
  engine.drawChild('cyl', _rlCarMat, 0.44, 0.26, -L * 0.48, Math.PI * 0.5, 0, 0, 0.38, 0.44, 0.38, darkMat);
  const nozGlow = car.boosting ? { color: boostFx.core, emissive: 2.0 } : { color: [0.22, 0.28, 0.36, 1], emissive: 0.25 };
  engine.drawChild('cyl', _rlCarMat, -0.44, 0.26, -L * 0.54, Math.PI * 0.5, 0, 0, 0.26, 0.10, 0.26, nozGlow);
  engine.drawChild('cyl', _rlCarMat, 0.44, 0.26, -L * 0.54, Math.PI * 0.5, 0, 0, 0.26, 0.10, 0.26, nozGlow);

  // Dynamic Rocket Boost Jet Flames!
  if (car.boosting) {
    const fLen = (car.supersonic ? 2.4 : 1.55) + Math.random() * 0.85;
    const fWid = car.supersonic ? 0.52 : 0.38;
    engine.drawChild('cone', _rlCarMat, -0.44, 0.26, -L * 0.56 - fLen * 0.42, -Math.PI * 0.5, 0, 0, fWid, fLen, fWid, {
      color: boostFx.outer,
      emissive: 2.0
    });
    engine.drawChild('cone', _rlCarMat, 0.44, 0.26, -L * 0.56 - fLen * 0.42, -Math.PI * 0.5, 0, 0, fWid, fLen, fWid, {
      color: boostFx.outer,
      emissive: 2.0
    });
    engine.drawChild('cone', _rlCarMat, -0.44, 0.26, -L * 0.56 - fLen * 0.25, -Math.PI * 0.5, 0, 0, fWid * 0.55, fLen * 0.65, fWid * 0.55, {
      color: boostFx.core,
      emissive: 2.2
    });
    engine.drawChild('cone', _rlCarMat, 0.44, 0.26, -L * 0.56 - fLen * 0.25, -Math.PI * 0.5, 0, 0, fWid * 0.55, fLen * 0.65, fWid * 0.55, {
      color: boostFx.core,
      emissive: 2.2
    });
  }

  // Headlights + LED Underglow trim
  const headMat = { color: [0.98, 0.99, 1.0, 1], emissive: 1.4, roughness: 0.1 };
  engine.drawChild('box', _rlCarMat, -W * 0.28, 0.16, L * 0.47, 0, 0, 0, 0.38, 0.14, 0.08, headMat);
  engine.drawChild('box', _rlCarMat, W * 0.28, 0.16, L * 0.47, 0, 0, 0, 0.38, 0.14, 0.08, headMat);

  // 4 Wide Battle-Car Wheels with glowing team-rim accents!
  const tireMat = { color: [0.09, 0.09, 0.11, 1], roughness: 0.86, metalness: 0.06 };
  const rimMat = { color: accentRgb, roughness: 0.22, metalness: 0.85, emissive: car.supersonic ? 0.65 : 0.18 };
  const wxOff = W * 0.48;
  const wfZ = L * 0.32;
  const wrZ = -L * 0.31;
  [
    [-wxOff, -0.14, wfZ, true, 0.88],
    [wxOff, -0.14, wfZ, true, 0.88],
    [-wxOff - 0.04, -0.10, wrZ, false, 0.98],
    [wxOff + 0.04, -0.10, wrZ, false, 0.98]
  ].forEach(([wx, wy, wz, isFront, diam]) => {
    const sy = isFront ? car.steerVis : 0;
    engine.drawChild('wheel', _rlCarMat, wx, wy, wz, car.wheelSpin, sy, Math.PI * 0.5, diam, 0.48, diam, tireMat);
    engine.drawChild('wheel', _rlCarMat, wx + (wx > 0 ? 0.04 : -0.04), wy, wz, car.wheelSpin, sy, Math.PI * 0.5, diam * 0.58, 0.46, diam * 0.58, rimMat);
  });
}

// =========================================================================
// ROCKET LEAGUE 3D SYNTH ENGINE (Boost Jet Roar, Jump Whoosh, Ball Boom, Horn!)
// =========================================================================
function createRocketAudioSynth() {
  let ctx = null;
  let boostOsc = null;
  let boostNoise = null;
  let boostGain = null;
  let started = false;

  const ensure = () => {
    if (started) return Boolean(ctx);
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = audio?.ctx || new AC();
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      boostGain = ctx.createGain();
      boostGain.gain.value = 0.0001;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 1.4;

      boostOsc = ctx.createOscillator();
      boostOsc.type = 'sawtooth';
      boostOsc.frequency.value = 115;

      // White noise buffer for authentic jet-thruster whoosh!
      const bufSize = ctx.sampleRate;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      boostNoise = ctx.createBufferSource();
      boostNoise.buffer = noiseBuf;
      boostNoise.loop = true;

      boostOsc.connect(filter);
      boostNoise.connect(filter);
      filter.connect(boostGain);
      boostGain.connect(ctx.destination);
      boostOsc.start();
      boostNoise.start();
      started = true;
      return true;
    } catch {
      return false;
    }
  };

  return {
    updateBoost(isBoosting, speedRatio = 0.5) {
      if (isBoosting && !started) ensure();
      if (!started || !ctx || !boostGain || !boostOsc) return;
      const now = ctx.currentTime;
      const targetVol = isBoosting ? 0.075 : 0.0001;
      boostGain.gain.setTargetAtTime(targetVol, now, 0.045);
      boostOsc.frequency.setTargetAtTime(105 + speedRatio * 145, now, 0.05);
    },
    playJump(isFlip = false) {
      try {
        if (!ctx) ensure();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = isFlip ? 'triangle' : 'sine';
        const now = ctx.currentTime;
        osc.frequency.setValueAtTime(isFlip ? 220 : 160, now);
        osc.frequency.exponentialRampToValueAtTime(isFlip ? 640 : 390, now + 0.14);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
      } catch {}
    },
    playBallBoom(power = 0.7) {
      try {
        if (!ctx) ensure();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const now = ctx.currentTime;
        osc.frequency.setValueAtTime(125 + power * 70, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
        g.gain.setValueAtTime(clamp(0.08 + power * 0.12, 0.06, 0.22), now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      } catch {}
    },
    playGoalExplosion() {
      try {
        if (!ctx) ensure();
        if (!ctx) return;
        const now = ctx.currentTime;
        [92, 138, 184].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.85);
          g.gain.setValueAtTime(0.10, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.95);
        });
      } catch {}
    },
    stop() {
      try { if (boostGain && ctx) boostGain.gain.setValueAtTime(0.0001, ctx.currentTime); } catch {}
      try { boostOsc?.stop(); } catch {}
      try { boostNoise?.stop(); } catch {}
      boostOsc = null;
      boostNoise = null;
      boostGain = null;
      started = false;
    }
  };
}

// =========================================================================
// MAIN EXPORT: MOUNT VELVET ROCKET LEAGUE 3D
// =========================================================================
let _activeRlCleanup = null;
export function cleanupRocketLeague3d() {
  if (typeof _activeRlCleanup === 'function') {
    try { _activeRlCleanup(); } catch {}
    _activeRlCleanup = null;
  }
}

export function mountRocketLeague3dGame(container, opts = {}) {
  cleanupRocketLeague3d();
  const twoPadsInit = (gamepad?.getCount ? gamepad.getCount() : 0) >= 2;
  const {
    charDef,
    coop: rawCoop = false,
    p1Name: rawP1Name = 'Freder Seric',
    p2Name: rawP2Name = 'GraxDRE',
    arenaMatch = null,
    skillCalibration = null,
    getComboMmr = null,
    getTopComboMmrs = null,
    getGlobalTopComboMmrs = null,
    onComplete = null
  } = opts;
  const coop = Boolean(rawCoop || twoPadsInit);
  const p1Name = twoPadsInit ? 'Freder Seric' : rawP1Name;
  const p2Name = twoPadsInit ? 'GraxDRE' : rawP2Name;

  applyGameOrientation('arcade_rocket_league_3d');

  let destroyed = false;
  let rafId = 0;
  let glEngine = null;
  let hype = null;
  let unbindToolbar = null;
  let unbindMatchInputs = null;
  let rlSynth = null;

  const partyCtx0 = getActivePartyContext();
  const activeAlly0 = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_rocket_league_3d' });
  let activeAlly = activeAlly0;
  let rivalDuo =
    Array.isArray(arenaMatch?.rivals) && arenaMatch.rivals.length >= 2
      ? arenaMatch.rivals
      : getEvilRivalDuo('arcade_rocket_league_3d', activeAlly?.id || charDef?.id || 'graxdre');

  const devMeta = getMmrDeviceMeta(getActiveMmrDeviceKey());
  const baseMmr = Number(arenaMatch?.mmr || skillCalibration?.mmr || 1000);

  let bodyPref = 'octane';
  let modePref = '2v2';
  let boostFxId = 'alpha_gold';
  try {
    const sb = localStorage.getItem(RL_BODY_PREF_KEY);
    if (sb === 'random' || BATTLE_CARS.some((c) => c.id === sb)) bodyPref = sb;
    const sm = localStorage.getItem(RL_MODE_PREF_KEY);
    if (MATCH_FORMATS.some((m) => m.id === sm)) modePref = sm;
    const sf = localStorage.getItem(RL_BOOST_FX_KEY);
    if (BOOST_TRAILS.some((b) => b.id === sf)) boostFxId = sf;
  } catch {}

  let activeBodyId = bodyPref === 'random' ? BATTLE_CARS[0].id : bodyPref;
  let mmrMatchup = opts.mmrMatchup || null;

  function savePrefs() {
    try {
      localStorage.setItem(RL_BODY_PREF_KEY, bodyPref);
      localStorage.setItem(RL_MODE_PREF_KEY, modePref);
      localStorage.setItem(RL_BOOST_FX_KEY, boostFxId);
    } catch {}
  }

  function resolveBody() {
    if (bodyPref === 'random') {
      const pool = BATTLE_CARS.filter((c) => c.id !== activeBodyId);
      const pick = pool[Math.floor(Math.random() * pool.length)] || BATTLE_CARS[0];
      activeBodyId = pick.id;
    } else {
      activeBodyId = bodyPref;
    }
    return BATTLE_CARS.find((c) => c.id === activeBodyId) || BATTLE_CARS[0];
  }

  function getComboInfo(bId = null, mId = null) {
    const body = BATTLE_CARS.find((c) => c.id === (bId || (bodyPref === 'random' ? activeBodyId : bodyPref))) || BATTLE_CARS[0];
    const fmt = MATCH_FORMATS.find((m) => m.id === (mId || modePref)) || MATCH_FORMATS[0];
    const key = `${body.id}+${fmt.id}`;
    const label = `${body.icon} ${body.name} · ${fmt.id.toUpperCase()}`;
    const entry = typeof getComboMmr === 'function' ? getComboMmr(key, label) : null;
    const mmr = Number(entry?.mmr || baseMmr || 1000);
    const wins = Math.max(0, Number(entry?.wins) || 0);
    const matches = Math.max(wins, Number(entry?.matches) || 0);
    return { key, label, mmr, wins, matches, body, fmt };
  }

  function cleanupMatchResources() {
    gamepad.setMinigameHandler(null);
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (unbindMatchInputs) { try { unbindMatchInputs(); } catch {} unbindMatchInputs = null; }
    if (rlSynth) { try { rlSynth.stop(); } catch {} rlSynth = null; }
    if (glEngine) { try { glEngine.dispose(); } catch {} glEngine = null; }
  }

  function fullExit(result = { cancelled: true }) {
    if (destroyed) return;
    destroyed = true;
    _activeRlCleanup = null;
    cleanupMatchResources();
    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    clearActiveMatchMmrBanner();
    releaseGameOrientation();
    onComplete?.({ kind: 'arcade_rocket_league_3d', ...result });
  }

  _activeRlCleanup = () => {
    destroyed = true;
    cleanupMatchResources();
    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    if (hype) { try { hype.destroy(); } catch {} hype = null; }
    clearActiveMatchMmrBanner();
    releaseGameOrientation();
  };

  // =========================================================================
  // GARAGE LOBBY SCREEN (Scrollable on Phone & Desktop + Top 3 MMR Sidebar!)
  // =========================================================================
  function renderLobby() {
    cleanupMatchResources();
    const combo = getComboInfo();
    const sig = `${combo.key}:${combo.mmr}:${combo.wins}:${combo.matches}`;
    if (!mmrMatchup || mmrMatchup._sig !== sig) {
      mmrMatchup = rollDynamicOpponentMmr({
        teamMmr: combo.mmr,
        gameId: 'arcade_rocket_league_3d',
        teamWins: combo.wins,
        teamMatches: combo.matches
      });
      mmrMatchup._sig = sig;
    }
    setActiveMatchMmrBanner(mmrMatchup);
    const oppDiff = (mmrMatchup.enemyMmr || combo.mmr) - combo.mmr;
    const boostObj = BOOST_TRAILS.find((b) => b.id === boostFxId) || BOOST_TRAILS[0];

    container.innerHTML = `
      <div class="modal-card stack" style="max-width:1180px;gap:10px;border-color:rgba(56,189,248,0.68);background:linear-gradient(155deg, rgba(10,16,38,0.99), rgba(18,8,34,0.99));">
        ${renderMgQolToolbarHtml({ showCoopBar: false })}
        <div class="between" style="gap:8px;flex-wrap:wrap;">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:1.12rem;color:#fef08a;">🚗⚽🚀 VELVET ROCKET LEAGUE 3D</strong>
            <span class="tag tag-gold">${esc(devMeta.icon)} ${esc(devMeta.label)} · <strong>${combo.mmr} MMR</strong></span>
            <span class="tag tag-crimson">😈 vs <strong>${mmrMatchup.enemyMmr} MMR</strong> (${oppDiff >= 0 ? '+' : ''}${oppDiff})</span>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            ${renderAiCompanionInlinePillHtml({ compact: true, label: 'AI Ally' })}
            <button type="button" class="btn btn-ghost btn-xs" id="rl-exit-btn">✕ Exit</button>
          </div>
        </div>

        <div class="lobby-select-with-top3">
          <div class="stack" style="gap:9px;min-width:0;">
            <!-- Match Format -->
            <div class="mini-card between" style="padding:8px 11px;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:0.8rem;color:#93c5fd;">🏟️ Arena Mode:</strong>
              <div class="row" style="gap:5px;flex-wrap:wrap;">
                ${MATCH_FORMATS.map((f) => `
                  <button type="button" class="btn btn-xs ${modePref === f.id ? 'btn-gold' : 'btn-ghost'}" data-rl-mode="${f.id}">${esc(f.label)}</button>
                `).join('')}
              </div>
            </div>

            <!-- Battle-Car Chassis Selector -->
            <div class="mini-card stack" style="gap:7px;padding:10px 12px;">
              <strong style="font-size:0.82rem;color:#fde68a;">🏎️ Choose Your Rocket Battle-Car Chassis:</strong>
              <div class="grid-2" style="gap:7px;">
                <button type="button" class="mini-card stack" data-rl-body="random" style="gap:3px;padding:9px 11px;text-align:left;cursor:pointer;border-color:${bodyPref === 'random' ? '#facc15' : 'rgba(250,204,21,0.4)'};background:${bodyPref === 'random' ? 'rgba(250,204,21,0.18)' : 'linear-gradient(135deg, rgba(88,28,135,0.45), rgba(30,58,138,0.4))'};">
                  <div class="between"><strong style="font-size:0.84rem;color:#fef08a;">🎲 Random Battle-Car</strong>${bodyPref === 'random' ? '<span class="tag tag-gold" style="font-size:0.6rem;">PICKED</span>' : ''}</div>
                  <span class="dim" style="font-size:0.68rem;">Rolls a fresh Battle-Car chassis every match &amp; Requeue!</span>
                </button>
                ${BATTLE_CARS.map((c) => `
                  <button type="button" class="mini-card stack" data-rl-body="${c.id}" style="gap:3px;padding:9px 11px;text-align:left;cursor:pointer;border-color:${bodyPref === c.id ? '#38bdf8' : 'rgba(255,255,255,0.16)'};background:${bodyPref === c.id ? 'rgba(56,189,248,0.18)' : 'rgba(15,23,42,0.74)'};">
                    <div class="between">
                      <strong style="font-size:0.84rem;color:#fff7fb;">${c.icon} ${esc(c.name)}</strong>
                      <span class="tag ${bodyPref === c.id ? 'tag-gold' : 'tag-violet'}" style="font-size:0.6rem;">${esc(c.tag)}</span>
                    </div>
                    <span class="dim" style="font-size:0.67rem;">${esc(c.desc)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Boost Trail Style + Launch -->
            <div class="mini-card between" style="padding:8px 11px;gap:8px;flex-wrap:wrap;">
              <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center;">
                <strong style="font-size:0.78rem;color:#93c5fd;">🔥 Rocket Boost Trail:</strong>
                ${BOOST_TRAILS.map((bt) => `
                  <button type="button" class="btn btn-xs ${boostFxId === bt.id ? 'btn-gold' : 'btn-ghost'}" data-rl-boost="${bt.id}">
                    <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${bt.hex};margin-right:4px;"></span>${esc(bt.name)}
                  </button>
                `).join('')}
              </div>
              <button type="button" class="btn btn-gold" id="rl-start-btn" style="font-weight:900;padding:10px 22px;font-size:0.95rem;background:linear-gradient(90deg,#2563eb,#06b6d4,#facc15);color:#090d1a;">
                🚀 KICKOFF 3D SOCCAR! ⟶
              </button>
            </div>

            ${renderAiFlirtBannerCardHtml({ mode: 'select', compact: true })}

            <div class="mini-card" style="padding:8px 11px;font-size:0.71rem;color:#cbd5e1;line-height:1.45;">
              <strong style="color:#fef08a;">🎮 REAL ROCKET LEAGUE CONTROLS:</strong><br/>
              <strong>Keyboard:</strong> <code>W/S</code> Drive/Reverse (Air Pitch) · <code>A/D</code> Steer · <code>J / LMB / R-Shift</code> <strong>Rocket Boost</strong> · <code>Space / RMB</code> <strong>Jump &amp; Directional Dodge Flip!</strong> · <code>Shift</code> <strong>Powerslide Drift</strong> · <code>Tab / C</code> <strong>Ball Cam</strong><br/>
              <strong>Xbox / PS5 (1P &amp; 2P Splitscreen):</strong> <code>RT/LT</code> Drive/Reverse · <code>L-Stick</code> Steer &amp; Air Pitch · <code>B / ○ / RB</code> <strong>Boost</strong> · <code>A / ×</code> <strong>Jump &amp; Flip</strong> · <code>X / □</code> <strong>Powerslide</strong> · <code>Y / △</code> <strong>Ball Cam</strong>
            </div>
          </div>

          ${renderTopComboMmrSidebarHtml({
            combos: typeof getTopComboMmrs === 'function' ? getTopComboMmrs(3) : [],
            globalCombos: typeof getGlobalTopComboMmrs === 'function' ? getGlobalTopComboMmrs(3) : [],
            activeComboKey: combo.key,
            dataAttr: 'data-rl-top-combo',
            fallbackCombos: [
              { comboKey: 'octane+2v2', comboLabel: '🏎️ Octane Velvet · 2V2', mmr: 1000 },
              { comboKey: 'dominus+2v2', comboLabel: '🚗 Dominus GT · 2V2', mmr: 1000 },
              { comboKey: 'fennec+3v3', comboLabel: '🚙 Fennec Rally · 3V3', mmr: 1000 }
            ]
          })}
        </div>
      </div>
    `;

    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    unbindToolbar = bindMgQolToolbar(container, { gameId: 'arcade_rocket_league_3d', gameTitle: 'Velvet Rocket League 3D' });

    container.querySelector('#rl-exit-btn')?.addEventListener('click', () => fullExit({ cancelled: true }));
    container.querySelectorAll('[data-rl-mode]').forEach((b) => b.addEventListener('click', () => {
      modePref = b.getAttribute('data-rl-mode') || '2v2';
      savePrefs();
      audio.playClick();
      renderLobby();
    }));
    container.querySelectorAll('[data-rl-body]').forEach((b) => b.addEventListener('click', () => {
      bodyPref = b.getAttribute('data-rl-body') || 'octane';
      if (bodyPref !== 'random') activeBodyId = bodyPref;
      savePrefs();
      audio.playClick();
      renderLobby();
    }));
    container.querySelectorAll('[data-rl-boost]').forEach((b) => b.addEventListener('click', () => {
      boostFxId = b.getAttribute('data-rl-boost') || 'alpha_gold';
      savePrefs();
      audio.playClick();
      renderLobby();
    }));
    container.querySelectorAll('[data-rl-top-combo]').forEach((b) => b.addEventListener('click', () => {
      const [cid, mid] = (b.getAttribute('data-rl-top-combo') || '').split('+');
      if (BATTLE_CARS.some((c) => c.id === cid)) { bodyPref = cid; activeBodyId = cid; }
      if (MATCH_FORMATS.some((m) => m.id === mid)) modePref = mid;
      savePrefs();
      audio.playSpark();
      renderLobby();
    }));
    container.querySelector('#rl-start-btn')?.addEventListener('click', () => {
      audio.playSpark();
      startArenaMatch({ fromRematch: false });
    });
  }

  // =========================================================================
  // LIVE 3D ROCKET LEAGUE ARENA MATCH!
  // =========================================================================
  function startArenaMatch({ fromRematch = false, alreadyRolledAlly = false } = {}) {
    cleanupMatchResources();
    const carSpec = resolveBody();
    const fmt = MATCH_FORMATS.find((m) => m.id === modePref) || MATCH_FORMATS[0];
    const boostFx = BOOST_TRAILS.find((b) => b.id === boostFxId) || BOOST_TRAILS[0];
    const combo = getComboInfo(carSpec.id, fmt.id);

    if (fromRematch && !alreadyRolledAlly && isRandomAiAllyMode()) {
      const rolled = rollRandomAiAllyForGame({ gameId: 'arcade_rocket_league_3d', playerMmr: combo.mmr });
      if (rolled?.companion) activeAlly = rolled.companion;
    } else {
      activeAlly = getActiveAiCompanion(charDef?.id || 'graxdre', { gameId: 'arcade_rocket_league_3d' }) || activeAlly;
    }
    if (fromRematch) {
      rivalDuo = getEvilRivalDuo('arcade_rocket_league_3d', activeAlly?.id || charDef?.id || 'graxdre');
    }

    mmrMatchup = rollDynamicOpponentMmr({
      teamMmr: combo.mmr,
      gameId: 'arcade_rocket_league_3d',
      teamWins: combo.wins,
      teamMatches: combo.matches
    });
    setActiveMatchMmrBanner(mmrMatchup);
    const aiProf = getArenaAiProfile(mmrMatchup.enemyMmr || combo.mmr);
    const enemySkill = clamp(Number(aiProf?.skill ?? 0.56), 0.25, 0.96);
    const allySkill = clamp(enemySkill + 0.06, 0.42, 0.94);

    if (hype) { try { hype.destroy(); } catch {} }
    hype = createAllyHypeSession({
      allyName: activeAlly?.name || p2Name,
      allyIcon: '🚀',
      allyCharId: activeAlly?.id || charDef?.id || null,
      enemyName: rivalDuo?.[0]?.name || 'Rival',
      enemyCharId: rivalDuo?.[0]?.voiceCharId || rivalDuo?.[0]?.id || null,
      enemies: rivalDuo,
      isAiAlly: !isXboxSplitscreenActive({ coopHint: coop }),
      gameId: 'arcade_rocket_league_3d',
      announceStart: true
    });

    const isTouchDev = getDeviceProfile({ gamepadCount: gamepad.getCount ? gamepad.getCount() : 0 }).isTouch;

    container.innerHTML = `
      <div class="modal-card stack" style="max-width:1280px;gap:6px;padding:8px;border-color:rgba(56,189,248,0.72);background:linear-gradient(160deg,#060b1c,#110824);">
        ${renderMgQolToolbarHtml({ showCoopBar: false })}
        <div class="between" style="gap:6px;flex-wrap:wrap;">
          <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap;">
            <strong style="color:#fef08a;font-size:0.92rem;">🚗⚽🚀 Rocket League 3D · ${esc(fmt.id.toUpperCase())}</strong>
            <span class="tag tag-gold" style="font-size:0.65rem;">${carSpec.icon} ${esc(carSpec.name)} · ${combo.mmr} MMR</span>
            <span class="tag tag-violet" id="rl-cam-tag" style="font-size:0.65rem;">⚽ BALL CAM [Tab/Y]</span>
          </div>
          <div class="row" style="gap:5px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ghost btn-xs" id="rl-ballcam-btn">⚽ Ball Cam</button>
            <button type="button" class="btn btn-ghost btn-xs" id="rl-lobby-btn">🔧 Garage</button>
            <button type="button" class="btn btn-ghost btn-xs" id="rl-quit-btn">✕ Exit</button>
          </div>
        </div>

        <div id="rl-stage-wrap" style="position:relative;width:100%;aspect-ratio:16/9;max-height:74vh;border-radius:12px;overflow:hidden;border:1px solid rgba(56,189,248,0.45);background:#050816;touch-action:none;">
          <canvas id="rl-gl-canvas" style="width:100%;height:100%;display:block;"></canvas>
          <canvas id="rl-hud-canvas" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"></canvas>

          <!-- Phone Touch Controls (only shown on touch devices / narrow screens!) -->
          <div id="rl-touch-controls" style="display:${isTouchDev ? 'flex' : 'none'};position:absolute;inset:0;pointer-events:none;justify-content:space-between;align-items:flex-end;padding:12px 14px;">
            <div id="rl-touch-stick" style="pointer-events:auto;width:128px;height:128px;border-radius:50%;background:rgba(15,23,42,0.52);border:2px solid rgba(56,189,248,0.72);position:relative;touch-action:none;">
              <div id="rl-touch-knob" style="width:52px;height:52px;border-radius:50%;background:radial-gradient(circle,#38bdf8,#1d4ed8);border:2px solid #fff;position:absolute;left:36px;top:36px;box-shadow:0 0 12px rgba(56,189,248,0.7);"></div>
            </div>
            <div style="pointer-events:auto;display:grid;grid-template-columns:repeat(2,74px);gap:8px;">
              <button type="button" id="rl-t-cam" style="height:50px;border-radius:14px;background:rgba(15,23,42,0.76);border:2px solid #a855f7;color:#f3e8ff;font-weight:900;font-size:0.72rem;touch-action:none;">⚽ CAM</button>
              <button type="button" id="rl-t-drift" style="height:50px;border-radius:14px;background:rgba(15,23,42,0.76);border:2px solid #fbbf24;color:#fef08a;font-weight:900;font-size:0.72rem;touch-action:none;">💨 DRIFT</button>
              <button type="button" id="rl-t-jump" style="height:68px;border-radius:16px;background:linear-gradient(145deg,rgba(34,197,94,0.88),rgba(21,128,61,0.9));border:2px solid #bbf7d0;color:#fff;font-weight:900;font-size:0.84rem;touch-action:none;">⬆️ JUMP</button>
              <button type="button" id="rl-t-boost" style="height:68px;border-radius:16px;background:linear-gradient(145deg,rgba(249,115,22,0.92),rgba(234,179,8,0.92));border:2px solid #fef08a;color:#0f172a;font-weight:900;font-size:0.84rem;touch-action:none;">🔥 BOOST</button>
            </div>
          </div>

          <div id="rl-post-overlay" style="display:none;position:absolute;inset:0;background:rgba(6,10,24,0.86);backdrop-filter:blur(6px);place-items:center;padding:16px;z-index:10;"></div>
        </div>
      </div>
    `;

    const glCanvas = container.querySelector('#rl-gl-canvas');
    const hudCanvas = container.querySelector('#rl-hud-canvas');
    const stageWrap = container.querySelector('#rl-stage-wrap');
    const hudCtx = hudCanvas.getContext('2d');
    const postOverlay = container.querySelector('#rl-post-overlay');
    const camTagEl = container.querySelector('#rl-cam-tag');

    function syncCanvasSizes() {
      const rect = stageWrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const cw = Math.max(480, Math.round(rect.width * dpr));
      const ch = Math.max(270, Math.round(rect.height * dpr));
      if (glCanvas.width !== cw || glCanvas.height !== ch) {
        glCanvas.width = cw;
        glCanvas.height = ch;
        hudCanvas.width = cw;
        hudCanvas.height = ch;
      }
    }
    syncCanvasSizes();

    let glContextLost = false;
    const onContextLost = (e) => {
      try { e.preventDefault(); } catch {}
      glContextLost = true;
    };
    const onContextRestored = () => {
      glContextLost = false;
    };
    glCanvas.addEventListener('webglcontextlost', onContextLost, false);
    glCanvas.addEventListener('webglcontextrestored', onContextRestored, false);

    try {
      glEngine = new VelvetWebGL3D(glCanvas);
      glEngine.uploadCanvasTexture('rl_pitch', createRocketPitchCanvasTexture(), { repeat: false });
      glEngine.uploadCanvasTexture('rl_ball', createRocketBallCanvasTexture(), { repeat: true });
      glEngine.setEnvironment({
        sunDir: [0.32, 0.90, 0.28],
        sunColor: [1.14, 1.08, 1.02],
        skyColor: [0.16, 0.26, 0.52],
        groundColor: [0.08, 0.22, 0.12],
        fogColor: [0.05, 0.08, 0.18],
        fogStart: 195,
        fogEnd: 540
      });
    } catch (err) {
      container.innerHTML = `<div class="modal-card stack"><p>WebGL 3D unavailable: ${esc(err?.message || err)}</p><button class="btn btn-primary" id="rl-err-close">Back</button></div>`;
      container.querySelector('#rl-err-close')?.addEventListener('click', () => fullExit({ cancelled: true }));
      return;
    }

    rlSynth = createRocketAudioSynth();

    // Boost Pads: 6 Big (100 boost, 10s respawn) + 12 Small (12 boost, 4s respawn) fitted cleanly inside the rounded bowl!
    const boostPads = [
      // 4 Rounded-Corner + 2 Midfield Sideline Full 100-Boost Canisters!
      { x: -ARENA_HW + 12.5, z: -ARENA_HL + 14.5, big: true, cd: 0 },
      { x: ARENA_HW - 12.5, z: -ARENA_HL + 14.5, big: true, cd: 0 },
      { x: -ARENA_HW + 12.5, z: ARENA_HL - 14.5, big: true, cd: 0 },
      { x: ARENA_HW - 12.5, z: ARENA_HL - 14.5, big: true, cd: 0 },
      { x: -ARENA_HW + 6.0, z: 0, big: true, cd: 0 },
      { x: ARENA_HW - 6.0, z: 0, big: true, cd: 0 },
      // 12 Small Midfield / Goal-Box Pads (12 Boost each!)
      { x: 0, z: -58, big: false, cd: 0 },
      { x: -24, z: -48, big: false, cd: 0 },
      { x: 24, z: -48, big: false, cd: 0 },
      { x: 0, z: -28, big: false, cd: 0 },
      { x: -28, z: -18, big: false, cd: 0 },
      { x: 28, z: -18, big: false, cd: 0 },
      { x: -28, z: 18, big: false, cd: 0 },
      { x: 28, z: 18, big: false, cd: 0 },
      { x: 0, z: 28, big: false, cd: 0 },
      { x: -24, z: 48, big: false, cd: 0 },
      { x: 24, z: 48, big: false, cd: 0 },
      { x: 0, z: 58, big: false, cd: 0 }
    ];

    const MAX_RL_PARTICLES = 72;
    const particles = [];
    function spawnBurst(x, y, z, count, colRgb, speed = 18, life = 0.75, size = 0.55) {
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;
      const room = Math.max(0, MAX_RL_PARTICLES - particles.length);
      const n = Math.min(count, Math.max(4, room));
      if (particles.length + n > MAX_RL_PARTICLES) {
        particles.splice(0, particles.length + n - MAX_RL_PARTICLES);
      }
      for (let i = 0; i < n; i++) {
        const th = Math.random() * Math.PI * 2;
        const ph = (Math.random() - 0.25) * Math.PI;
        const spd = speed * (0.4 + Math.random() * 0.9);
        particles.push({
          x, y, z,
          vx: Math.cos(th) * Math.cos(ph) * spd,
          vy: Math.abs(Math.sin(ph)) * spd + 3,
          vz: Math.sin(th) * Math.cos(ph) * spd,
          col: colRgb,
          life,
          maxLife: life,
          size: size * (0.65 + Math.random() * 0.75)
        });
      }
    }

    // Create Cars
    const splitActive = isXboxSplitscreenActive({ coopHint: coop });
    const cars = [];
    const makeCar = ({ id, name, team, isHuman, slotIdx, spec, role }) => ({
      id, name, team, isHuman, slotIdx, spec, role,
      x: 0, y: 0, z: 0,
      vx: 0, vy: 0, vz: 0,
      yaw: 0, pitch: 0, roll: 0,
      steerVis: 0,
      wheelSpin: 0,
      onGround: true,
      boost: 33,
      boosting: false,
      supersonic: false,
      drifting: false,
      jumpCount: 0,
      jumpWindow: 0,
      prevJumpPressed: false,
      flipTimer: 0,
      flipPitchRate: 0,
      flipRollRate: 0,
      flipPitchVis: 0,
      flipRollVis: 0,
      demoTimer: 0,
      ballCam: true,
      prevCamPressed: false,
      goals: 0,
      saves: 0,
      demos: 0,
      touches: 0,
      camEye: [0, 7, -45],
      camTgt: [0, 3, 0]
    });

    // Blue Squad
    cars.push(makeCar({ id: 'blue_0', name: p1Name, team: 'blue', isHuman: true, slotIdx: 0, spec: carSpec, role: 'striker' }));
    if (fmt.perTeam >= 2) {
      const p2Spec = BATTLE_CARS[(BATTLE_CARS.indexOf(carSpec) + 1) % BATTLE_CARS.length];
      cars.push(makeCar({
        id: 'blue_1',
        name: splitActive ? p2Name : (activeAlly?.name || p2Name),
        team: 'blue',
        isHuman: splitActive,
        slotIdx: 1,
        spec: p2Spec,
        role: 'defender'
      }));
    }
    if (fmt.perTeam >= 3) {
      cars.push(makeCar({
        id: 'blue_2',
        name: 'Nova Wing',
        team: 'blue',
        isHuman: false,
        slotIdx: -1,
        spec: BATTLE_CARS[2],
        role: 'mid'
      }));
    }
    // Orange Rival Squad
    const oppNames = [rivalDuo?.[0]?.name || 'Eclipse Striker', rivalDuo?.[1]?.name || 'Shadow Keeper', 'Crimson Blitz'];
    for (let i = 0; i < fmt.perTeam; i++) {
      cars.push(makeCar({
        id: `orange_${i}`,
        name: oppNames[i] || `Rival ${i + 1}`,
        team: 'orange',
        isHuman: false,
        slotIdx: -1,
        spec: BATTLE_CARS[(i + 1) % BATTLE_CARS.length],
        role: i === 0 ? 'striker' : i === 1 ? 'defender' : 'mid'
      }));
    }

    const ball = {
      x: 0, y: BALL_R + 0.1, z: 0,
      vx: 0, vy: 0, vz: 0,
      rx: 0, rz: 0,
      lastTouchCar: null,
      lastTouchTeam: null,
      lastTouchByTeam: { blue: null, orange: null },
      lastTouchTimeByTeam: { blue: 0, orange: 0 }
    };

    const match = {
      blueScore: 0,
      orangeScore: 0,
      timeLeft: fmt.duration,
      overtime: false,
      overtimeElapsed: 0,
      phase: 'kickoff', // 'kickoff' | 'play' | 'goal' | 'finished'
      phaseTimer: 3.0,
      goalLock: false,
      paused: false,
      goalBanner: null,
      quickChat: null,
      goalWave: null,
      camShake: 0
    };

    // Real Curved Rocket League Stadium Perimeter Ramp Solver (sidelines, 26m rounded corners & flanking end-walls!)
    const RAMP_W = 9.0;  // Smooth 9m wide quarter-pipe curve leading up to walls
    const RAMP_H = 6.0;  // Rises seamlessly from y = 0m on turf to y = 6.0m at the wall!
    function getPerimeterRamp(x, z) {
      const innerX = ARENA_HW - CORNER_R;
      const innerZ = ARENA_HL - CORNER_R;
      let distToWall = 999;
      let nx = 0;
      let nz = 0;
      let inGoalZone = false;

      if (Math.abs(x) > innerX && Math.abs(z) > innerZ) {
        const sx = x >= 0 ? 1 : -1;
        const sz = z >= 0 ? 1 : -1;
        const dx = x - sx * innerX;
        const dz = z - sz * innerZ;
        const d = Math.hypot(dx, dz) || 0.001;
        distToWall = Math.max(0, CORNER_R - d);
        nx = dx / d;
        nz = dz / d;
      } else {
        const distSide = Math.max(0, ARENA_HW - Math.abs(x));
        const distEnd = Math.max(0, ARENA_HL - Math.abs(z));
        // Keep floor flat directly in front of and inside the open goal mouth so shots & saves never snag!
        if (Math.abs(x) < GOAL_HW + 2.2 && distEnd < RAMP_W + 3.0) {
          inGoalZone = true;
          distToWall = distSide;
          nx = x >= 0 ? 1 : -1;
          nz = 0;
        } else if (distSide <= distEnd) {
          distToWall = distSide;
          nx = x >= 0 ? 1 : -1;
          nz = 0;
        } else {
          distToWall = distEnd;
          nx = 0;
          nz = z >= 0 ? 1 : -1;
        }
      }

      if (!inGoalZone && distToWall < RAMP_W) {
        const u = clamp(1 - distToWall / RAMP_W, 0, 1);
        const rampY = RAMP_H * u * u;
        const slope = (2 * RAMP_H * u) / RAMP_W;
        const slopeAng = Math.atan(slope);
        const sinS = Math.sin(slopeAng);
        const cosS = Math.cos(slopeAng);
        return {
          onRamp: true,
          u,
          distToWall,
          rampY,
          slope,
          slopeAng,
          nx,
          nz,
          snx: -nx * sinS,
          sny: cosS,
          snz: -nz * sinS
        };
      }
      return {
        onRamp: false,
        u: 0,
        distToWall,
        rampY: 0,
        slope: 0,
        slopeAng: 0,
        nx,
        nz,
        snx: 0,
        sny: 1,
        snz: 0
      };
    }

    function placeKickoffPositions() {
      match.goalLock = false;
      ball.x = 0; ball.y = BALL_R + 0.1; ball.z = 0;
      ball.vx = 0; ball.vy = 0; ball.vz = 0;
      ball.rx = 0; ball.rz = 0;
      ball.lastTouchCar = null;
      ball.lastTouchTeam = null;
      ball.lastTouchByTeam = { blue: null, orange: null };
      ball.lastTouchTimeByTeam = { blue: 0, orange: 0 };

      const blueSpawns = [
        { x: -16, z: -40, yaw: 0.36 },
        { x: 16, z: -52, yaw: -0.26 },
        { x: 0, z: -66, yaw: 0 }
      ];
      const orangeSpawns = [
        { x: 16, z: 40, yaw: Math.PI + 0.36 },
        { x: -16, z: 52, yaw: Math.PI - 0.26 },
        { x: 0, z: 66, yaw: Math.PI }
      ];
      let bi = 0, oi = 0;
      cars.forEach((c) => {
        const sp = c.team === 'blue' ? blueSpawns[bi++ % blueSpawns.length] : orangeSpawns[oi++ % orangeSpawns.length];
        c.x = sp.x; c.y = 0; c.z = sp.z;
        c.vx = 0; c.vy = 0; c.vz = 0;
        c.yaw = sp.yaw; c.pitch = 0; c.roll = 0;
        c.onGround = true;
        c.boost = 33;
        c.boosting = false;
        c.supersonic = false;
        c.drifting = false;
        c.jumpCount = 0;
        c.jumpWindow = 0;
        c.flipTimer = 0;
        c.flipPitchVis = 0;
        c.flipRollVis = 0;
        c.demoTimer = 0;
        c.camEye = [c.x - Math.sin(c.yaw) * 16.5, 5.8, c.z - Math.cos(c.yaw) * 16.5];
        c.camTgt = [c.x + Math.sin(c.yaw) * 14, 2.2, c.z + Math.cos(c.yaw) * 14];
      });
      boostPads.forEach((p) => { p.cd = 0; });
    }
    placeKickoffPositions();

    function showQuickChat(sender, text, color = '#38bdf8') {
      match.quickChat = { sender, text, color, t: 2.6 };
    }

    // =========================================================================
    // INPUT HANDLING (Keyboard + Mouse + Gamepad 1/2 + Phone Touch!)
    // =========================================================================
    const keys = {};
    const mouseBtn = { left: false, right: false };
    const touchState = { lx: 0, ly: 0, boost: false, jump: false, drift: false };

    const onKeyDown = (e) => {
      if (destroyed) return;
      const code = e.code;
      keys[code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
        e.preventDefault();
      }
      if (code === 'Tab' || code === 'KeyC') {
        const p1 = cars[0];
        if (p1) {
          p1.ballCam = !p1.ballCam;
          if (camTagEl) camTagEl.textContent = p1.ballCam ? '⚽ BALL CAM [Tab/Y]' : '🚗 CAR CAM [Tab/Y]';
          audio.playClick();
        }
      } else if (code === 'Digit1') showQuickChat(p1Name, 'Nice shot!', '#4ade80');
      else if (code === 'Digit2') showQuickChat(p1Name, 'What a save!', '#38bdf8');
      else if (code === 'Digit3') showQuickChat(p1Name, 'Great pass!', '#facc15');
      else if (code === 'Digit4') showQuickChat(p1Name, 'Need boost!', '#fb923c');
    };
    const onKeyUp = (e) => { keys[e.code] = false; };
    const onMouseDown = (e) => {
      if (e.target !== glCanvas) return;
      if (e.button === 0) mouseBtn.left = true;
      if (e.button === 2) { mouseBtn.right = true; e.preventDefault(); }
    };
    const onMouseUp = (e) => {
      if (e.button === 0) mouseBtn.left = false;
      if (e.button === 2) mouseBtn.right = false;
    };
    const onCtxMenu = (e) => { if (e.target === glCanvas) e.preventDefault(); };
    const onResize = () => syncCanvasSizes();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    glCanvas.addEventListener('contextmenu', onCtxMenu);
    window.addEventListener('resize', onResize);

    // Touch Virtual Stick & Buttons
    const stickEl = container.querySelector('#rl-touch-stick');
    const knobEl = container.querySelector('#rl-touch-knob');
    let stickPid = null;
    const updateStick = (clientX, clientY) => {
      const r = stickEl.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const maxR = r.width * 0.42;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      touchState.lx = clamp(dx / maxR, -1, 1);
      touchState.ly = clamp(dy / maxR, -1, 1);
      if (knobEl) {
        knobEl.style.left = `${36 + dx * 0.72}px`;
        knobEl.style.top = `${36 + dy * 0.72}px`;
      }
    };
    if (stickEl) {
      stickEl.addEventListener('pointerdown', (e) => {
        stickPid = e.pointerId;
        stickEl.setPointerCapture?.(e.pointerId);
        updateStick(e.clientX, e.clientY);
      });
      stickEl.addEventListener('pointermove', (e) => {
        if (stickPid === e.pointerId) updateStick(e.clientX, e.clientY);
      });
      const endStick = (e) => {
        if (stickPid === e.pointerId) {
          stickPid = null;
          touchState.lx = 0; touchState.ly = 0;
          if (knobEl) { knobEl.style.left = '36px'; knobEl.style.top = '36px'; }
        }
      };
      stickEl.addEventListener('pointerup', endStick);
      stickEl.addEventListener('pointercancel', endStick);
    }
    const bindHoldBtn = (sel, keyName) => {
      const el = container.querySelector(sel);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); touchState[keyName] = true; });
      const off = () => { touchState[keyName] = false; };
      el.addEventListener('pointerup', off);
      el.addEventListener('pointercancel', off);
      el.addEventListener('pointerleave', off);
    };
    bindHoldBtn('#rl-t-boost', 'boost');
    bindHoldBtn('#rl-t-jump', 'jump');
    bindHoldBtn('#rl-t-drift', 'drift');
    container.querySelector('#rl-t-cam')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (cars[0]) {
        cars[0].ballCam = !cars[0].ballCam;
        if (camTagEl) camTagEl.textContent = cars[0].ballCam ? '⚽ BALL CAM' : '🚗 CAR CAM';
        audio.playClick();
      }
    });

    container.querySelector('#rl-ballcam-btn')?.addEventListener('click', () => {
      if (cars[0]) {
        cars[0].ballCam = !cars[0].ballCam;
        if (camTagEl) camTagEl.textContent = cars[0].ballCam ? '⚽ BALL CAM [Tab/Y]' : '🚗 CAR CAM [Tab/Y]';
        audio.playClick();
      }
    });
    container.querySelector('#rl-lobby-btn')?.addEventListener('click', () => { audio.playClick(); renderLobby(); });
    container.querySelector('#rl-quit-btn')?.addEventListener('click', () => fullExit({ cancelled: true }));

    if (unbindToolbar) { try { unbindToolbar(); } catch {} unbindToolbar = null; }
    unbindToolbar = bindMgQolToolbar(container, {
      gameId: 'arcade_rocket_league_3d',
      gameTitle: 'Velvet Rocket League 3D',
      onPauseToggle: () => { match.paused = !match.paused; return match.paused; },
      onRestart: () => startArenaMatch({ fromRematch: true, alreadyRolledAlly: true })
    });

    // Lock ALL controller stick, D-Pad & face buttons exclusively to Rocket League gameplay!
    // Prevents Left Stick / A / B / RB from ever moving up to the menu bar unless Start is pressed!
    gamepad.clearFocus?.();
    try { document.activeElement?.blur?.(); } catch {}
    gamepad.setMinigameHandler(
      (slot, btn) => {
        if (btn === 'PAUSE') {
          container.querySelector('[data-xbox-menu-open]')?.click();
        }
      },
      { consumeRb: true, suppressRightStickScroll: true }
    );

    unbindMatchInputs = () => {
      gamepad.setMinigameHandler(null);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      glCanvas.removeEventListener('contextmenu', onCtxMenu);
      glCanvas.removeEventListener('webglcontextlost', onContextLost, false);
      glCanvas.removeEventListener('webglcontextrestored', onContextRestored, false);
      window.removeEventListener('resize', onResize);
    };

    function readHumanInput(car) {
      if (container.querySelector('.xbox-start-menu-overlay[data-open="1"]')) {
        return { throttle: 0, steer: 0, pitchIn: 0, boost: false, jump: false, drift: false };
      }
      const pad = readXboxSplitPad(car.slotIdx);
      let throttle = 0;
      let steer = 0;
      let pitchIn = 0;
      let boost = false;
      let jump = false;
      let drift = false;
      let toggleCam = false;

      const padSteer = Math.abs(pad.lx) > 0.02 ? pad.lx : ((pad.dpadRight ? 1 : 0) - (pad.dpadLeft ? 1 : 0));
      const padPitch = Math.abs(pad.ly) > 0.02 ? -pad.ly : ((pad.dpadUp ? 1 : 0) - (pad.dpadDown ? 1 : 0));
      const padGas = pad.rtVal > 0.05 ? pad.rtVal : (pad.rt ? 1 : 0);
      const padRev = pad.ltVal > 0.05 ? pad.ltVal : (pad.lt ? 1 : 0);

      if (car.slotIdx === 0) {
        const kbFwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
        const kbSteer = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        const touchGas = Math.abs(touchState.ly) > 0.12 ? -touchState.ly : (Math.abs(touchState.lx) > 0.12 ? 0.85 : 0);
        throttle = clamp(kbFwd + padGas - padRev + (Math.abs(touchGas) > 0.05 ? touchGas : 0), -1, 1);
        steer = clamp(kbSteer + padSteer + touchState.lx, -1, 1);
        pitchIn = clamp(kbFwd + padPitch - touchState.ly, -1, 1);
        boost = Boolean(keys.KeyJ || keys.ShiftRight || mouseBtn.left || pad.b || pad.rb || touchState.boost);
        jump = Boolean(keys.Space || keys.KeyK || mouseBtn.right || pad.a || touchState.jump);
        drift = Boolean(keys.ShiftLeft || keys.KeyE || pad.x || pad.lb || touchState.drift);
        toggleCam = Boolean(pad.y);
      } else {
        const kbFwd2 = (keys.KeyI ? 1 : 0) - (keys.KeyK ? 1 : 0);
        const kbSteer2 = (keys.KeyL ? 1 : 0) - (keys.KeyJ ? 1 : 0);
        throttle = clamp(kbFwd2 + padGas - padRev, -1, 1);
        steer = clamp(kbSteer2 + padSteer, -1, 1);
        pitchIn = clamp(kbFwd2 + padPitch, -1, 1);
        boost = Boolean(keys.KeyO || pad.b || pad.rb);
        jump = Boolean(keys.KeyU || keys.Enter || pad.a);
        drift = Boolean(pad.x || pad.lb);
        toggleCam = Boolean(pad.y);
      }

      if (toggleCam && !car.prevCamPressed) {
        car.ballCam = !car.ballCam;
        if (car.slotIdx === 0 && camTagEl) camTagEl.textContent = car.ballCam ? '⚽ BALL CAM [Tab/Y]' : '🚗 CAR CAM [Tab/Y]';
        audio.playClick();
      }
      car.prevCamPressed = toggleCam;
      return { throttle, steer, pitchIn, boost, jump, drift };
    }

    function computeAiInput(car) {
      const skill = car.team === 'blue' ? allySkill : enemySkill;
      const attackDir = car.team === 'blue' ? 1 : -1; // Blue shoots toward +Z, Orange shoots toward -Z
      const ownGoalZ = -attackDir * (ARENA_HL - 5);
      const enemyGoalZ = attackDir * ARENA_HL;

      // Predict ball position slightly ahead
      const lookT = 0.25 + skill * 0.28;
      const predBx = clamp(ball.x + ball.vx * lookT, -ARENA_HW + 4, ARENA_HW - 4);
      const predBz = clamp(ball.z + ball.vz * lookT, -ARENA_HL + 4, ARENA_HL - 4);

      let tx = predBx;
      let tz = predBz - attackDir * 3.8; // Approach slightly behind ball to shoot toward enemy goal!

      // Role rotation: defender stays goal-side unless ball is close or in our half!
      if (car.role === 'defender' && predBz * attackDir > 16) {
        tx = clamp(predBx * 0.52, -26, 26);
        tz = ownGoalZ + attackDir * 26;
      } else if (car.boost < 22 && Math.hypot(car.x - predBx, car.z - predBz) > 32) {
        // Grab nearest available full boost canister!
        let bestPad = null;
        let bestD = 999;
        for (let i = 0; i < boostPads.length; i++) {
          const p = boostPads[i];
          if (!p.big || p.cd > 0) continue;
          const d = Math.hypot(p.x - car.x, p.z - car.z);
          if (d < bestD) { bestD = d; bestPad = p; }
        }
        if (bestPad) { tx = bestPad.x; tz = bestPad.z; }
      }

      // If car is on wrong side of ball (between ball and enemy goal), swing wide to NEVER own-goal!
      const wrongSide = (car.z - predBz) * attackDir > 1.5 && Math.abs(car.x - predBx) < 13;
      if (wrongSide) {
        tx = predBx + (car.x >= predBx ? 15 : -15);
        tz = predBz - attackDir * 14;
      }

      const dx = tx - car.x;
      const dz = tz - car.z;
      const dist = Math.hypot(dx, dz);
      const wantYaw = Math.atan2(dx, dz);
      const diffYaw = wrapAngle(wantYaw - car.yaw);

      // In WebGL Y-up coordinates, steer > 0 turns RIGHT (decreases yaw), so AI steers -diffYaw!
      const steer = clamp(-diffYaw * (2.1 + skill * 0.9), -1, 1);
      const drift = Math.abs(diffYaw) > 1.05 && Math.hypot(car.vx, car.vz) > 16;
      const throttle = Math.abs(diffYaw) > 2.35 && dist < 14 ? -0.75 : 1.0;

      const distBall = Math.hypot(ball.x - car.x, ball.z - car.z);
      const alignedBall = Math.abs(wrapAngle(Math.atan2(ball.x - car.x, ball.z - car.z) - car.yaw)) < 0.34;
      const boost = car.boost > 8 && Math.abs(diffYaw) < 0.38 && (dist > 16 || (distBall < 18 && alignedBall));

      // Jump / Dodge-flip into ball when close & lined up!
      let jump = false;
      if (car.onGround && distBall < 8.5 && alignedBall && ball.y < 6.5 && skill > 0.38) {
        if (ball.y > 2.8 || (distBall < 5.6 && Math.random() < 0.16 * skill)) jump = true;
      } else if (!car.onGround && car.jumpCount === 1 && car.jumpWindow > 0.1 && distBall < 5.2 && alignedBall) {
        jump = true; // Flip strike!
      }
      const pitchIn = !car.onGround && ball.y > car.y + 1.5 ? -0.8 : 0.7;

      // Aim toward enemy goal mouth on close strike
      void enemyGoalZ;
      return { throttle, steer, pitchIn, boost, jump, drift };
    }

    function updateCar(car, inp, dt) {
      car.demoTimer = 0;

      const fwdX = Math.sin(car.yaw) * Math.cos(car.pitch);
      const fwdY = -Math.sin(car.pitch);
      const fwdZ = Math.cos(car.yaw) * Math.cos(car.pitch);
      // True WebGL screen-right vector: cross(forward, up) = (-cos(yaw), 0, sin(yaw))
      const rightX = -Math.cos(car.yaw);
      const rightZ = Math.sin(car.yaw);

      const horizSpeed = Math.hypot(car.vx, car.vz);
      const fwdDot = car.vx * Math.sin(car.yaw) + car.vz * Math.cos(car.yaw);
      const latDot = car.vx * rightX + car.vz * rightZ;

      car.steerVis += (-inp.steer * 0.42 - car.steerVis) * Math.min(1, dt * 14);
      car.wheelSpin += fwdDot * dt * 1.1;

      const canAct = match.phase === 'play' || match.phase === 'goal';
      const activeInp = canAct ? inp : { throttle: 0, steer: 0, pitchIn: 0, boost: false, jump: false, drift: false };

      if (car.onGround) {
        car.pitch *= Math.max(0, 1 - dt * 12);
        car.roll *= Math.max(0, 1 - dt * 12);
        car.flipPitchVis = 0;
        car.flipRollVis = 0;
        car.jumpCount = 0;
        car.jumpWindow = 0;

        car.drifting = Boolean(activeInp.drift && horizSpeed > 5);
        const speedTurnFactor = clamp(horizSpeed / 9.5, 0.18, 1.0) * (1.0 - clamp(horizSpeed / 90, 0, 0.34));
        const turnMult = car.drifting ? 1.72 : 1.0;
        const dirSign = fwdDot >= -1.2 ? 1 : -1;
        // Steer RIGHT (steer > 0) decreases yaw (turns nose toward screen-right -X when facing +Z)!
        car.yaw = wrapAngle(car.yaw - activeInp.steer * car.spec.turnRate * turnMult * speedTurnFactor * dirSign * dt);

        // Drive acceleration & braking
        const accel = activeInp.throttle >= 0 ? 36.0 : (fwdDot > 2.5 ? 58.0 : 25.0);
        const curFwdX = Math.sin(car.yaw);
        const curFwdZ = Math.cos(car.yaw);
        car.vx += curFwdX * activeInp.throttle * accel * dt;
        car.vz += curFwdZ * activeInp.throttle * accel * dt;

        // Lateral tire grip (tight grip normally, smooth slide during Powerslide Drift!)
        const grip = car.drifting ? 2.4 : 11.5;
        const newRightX = -Math.cos(car.yaw);
        const newRightZ = Math.sin(car.yaw);
        const newLat = car.vx * newRightX + car.vz * newRightZ;
        const dampLat = newLat * Math.min(1, grip * dt);
        car.vx -= newRightX * dampLat;
        car.vz -= newRightZ * dampLat;

        // Rolling drag
        const drag = Math.abs(activeInp.throttle) < 0.05 ? 1.55 : 0.42;
        car.vx *= Math.max(0, 1 - drag * dt);
        car.vz *= Math.max(0, 1 - drag * dt);

        // Drift sparks
        if (car.drifting && Math.abs(latDot) > 5 && Math.random() < 0.45) {
          spawnBurst(car.x - curFwdX * 1.4, 0.2, car.z - curFwdZ * 1.4, 1, [0.95, 0.92, 0.72, 0.85], 4, 0.25, 0.22);
        }
      } else {
        // TRUE 3D AERIAL CONTROL!
        car.drifting = false;
        if (car.jumpWindow > 0) car.jumpWindow = Math.max(0, car.jumpWindow - dt);
        if (car.flipTimer > 0) {
          car.flipTimer = Math.max(0, car.flipTimer - dt);
          car.flipPitchVis += car.flipPitchRate * dt;
          car.flipRollVis += car.flipRollRate * dt;
        } else {
          car.flipPitchVis *= Math.max(0, 1 - dt * 10);
          car.flipRollVis *= Math.max(0, 1 - dt * 10);
          // Pitch up (pull back S / stick down -> negative pitch = nose UP!) & air-yaw / air-roll!
          car.pitch = clamp(car.pitch + activeInp.pitchIn * 3.1 * dt, -1.25, 1.15);
          if (activeInp.drift) {
            car.roll = clamp(car.roll + activeInp.steer * 4.4 * dt, -Math.PI, Math.PI);
          } else {
            car.yaw = wrapAngle(car.yaw - activeInp.steer * 2.55 * dt);
            car.roll *= Math.max(0, 1 - dt * 4);
          }
        }
        car.vy -= GRAVITY * dt;
        car.vx *= Math.max(0, 1 - 0.08 * dt);
        car.vz *= Math.max(0, 1 - 0.08 * dt);
      }

      // JUMP, DOUBLE-JUMP & 360° DIRECTIONAL DODGE FLIP (supports Rocket League ramp-jumps off tilted curves!)
      const jumpEdge = activeInp.jump && !car.prevJumpPressed;
      car.prevJumpPressed = activeInp.jump;
      if (jumpEdge) {
        if (car.onGround) {
          const jRamp = getPerimeterRamp(car.x, car.z);
          car.onGround = false;
          car.vy = Math.max(10.5, 14.2 * jRamp.sny);
          if (jRamp.onRamp && jRamp.u > 0.08) {
            car.vx += jRamp.snx * 11.5;
            car.vz += jRamp.snz * 11.5;
          }
          car.jumpCount = 1;
          car.jumpWindow = 1.45;
          if (car.isHuman) rlSynth?.playJump(false);
        } else if (car.jumpCount === 1 && car.jumpWindow > 0) {
          car.jumpCount = 2;
          car.jumpWindow = 0;
          const mag = Math.hypot(activeInp.steer, activeInp.pitchIn);
          if (mag > 0.25) {
            // Directional Dodge Flip!
            const fDir = activeInp.pitchIn; // +1 forward flip, -1 backflip
            const sDir = activeInp.steer;   // +1 right flip, -1 left flip
            const norm = Math.hypot(fDir, sDir) || 1;
            const nf = fDir / norm;
            const ns = sDir / norm;
            const sinY = Math.sin(car.yaw);
            const cosY = Math.cos(car.yaw);
            const imp = car.spec.flipPower;
            // Forward = (sinY, cosY), Screen-Right = (-cosY, sinY)
            car.vx += (sinY * nf - cosY * ns) * imp;
            car.vz += (cosY * nf + sinY * ns) * imp;
            car.vy = Math.max(car.vy * 0.25, 3.2);
            car.flipTimer = 0.42;
            car.flipPitchRate = nf * (Math.PI * 2 / 0.42);
            car.flipRollRate = ns * (Math.PI * 2 / 0.42);
            if (car.isHuman) rlSynth?.playJump(true);
            spawnBurst(car.x, car.y + 0.5, car.z, 8, boostFx.core, 10, 0.32, 0.35);
          } else {
            // Neutral Double-Jump (vertical lift for fast aerials!)
            car.vy += 12.6;
            if (car.isHuman) rlSynth?.playJump(false);
          }
        }
      }

      // ROCKET BOOST (works on ground AND full 3D aerial flight along nose vector!)
      car.boosting = Boolean(activeInp.boost && car.boost > 0.4 && canAct);
      if (car.boosting) {
        car.boost = Math.max(0, car.boost - 33.3 * dt);
        const bAcc = car.spec.boostAccel;
        if (car.onGround) {
          car.vx += Math.sin(car.yaw) * bAcc * dt;
          car.vz += Math.cos(car.yaw) * bAcc * dt;
        } else {
          car.vx += fwdX * bAcc * 1.08 * dt;
          car.vy += (fwdY * bAcc * 1.08 + 7.5) * dt; // Slight hover assist makes aerials super rewarding!
          car.vz += fwdZ * bAcc * 1.08 * dt;
        }
        if (Math.random() < 0.72) {
          spawnBurst(car.x - fwdX * 2.1, car.y + 0.55 - fwdY * 1.4, car.z - fwdZ * 2.1, 1, boostFx.outer, 5, 0.22, 0.36);
        }
      }

      // Speed cap (normal max vs Supersonic boost max!)
      const maxSpd = car.boosting || car.supersonic ? 54.0 : car.spec.topSpeed;
      const curHSpd = Math.hypot(car.vx, car.vz);
      if (curHSpd > maxSpd) {
        const sc = maxSpd / curHSpd;
        car.vx *= sc;
        car.vz *= sc;
      }
      car.supersonic = curHSpd >= 46.5;

      // Integrate position
      car.x += car.vx * dt;
      car.y += car.vy * dt;
      car.z += car.vz * dt;

      // REAL WORKING CURVED STADIUM RAMPS (ride smoothly up curves, bank chassis & launch skyward off walls!)
      const carRamp = getPerimeterRamp(car.x, car.z);
      const floorY = carRamp.rampY;
      if (car.y <= floorY + (car.onGround ? 0.55 : 0.12) && car.vy <= 8.5) {
        car.y = floorY;
        car.onGround = true;
        if (carRamp.onRamp && carRamp.u > 0.04) {
          const outSpd = car.vx * carRamp.nx + car.vz * carRamp.nz;
          const fwdWallDot = Math.sin(car.yaw) * carRamp.nx + Math.cos(car.yaw) * carRamp.nz;
          const rightWallDot = -Math.cos(car.yaw) * carRamp.nx + Math.sin(car.yaw) * carRamp.nz;
          const tgtPitch = -fwdWallDot * carRamp.slopeAng * 0.92;
          const tgtRoll = rightWallDot * carRamp.slopeAng * 0.85;
          car.pitch += (tgtPitch - car.pitch) * Math.min(1, dt * 15);
          car.roll += (tgtRoll - car.roll) * Math.min(1, dt * 15);

          if (outSpd > 13.5 && carRamp.u >= 0.80) {
            // Fast drive or boost up the curved ramp -> LAUNCH cleanly up the stadium curve into an aerial!!
            car.onGround = false;
            car.vy = Math.max(car.vy, clamp(outSpd * 0.78, 12.0, 29.0));
            car.vx -= carRamp.nx * outSpd * 0.86;
            car.vz -= carRamp.nz * outSpd * 0.86;
            car.jumpCount = 1;
            car.jumpWindow = 1.45;
            if (car.isHuman) rlSynth?.playJump(false);
            spawnBurst(car.x, car.y + 0.4, car.z, 5, boostFx.core, 9, 0.28, 0.30);
          } else if (outSpd > 2.5) {
            car.vy = Math.max(0, outSpd * carRamp.slope * 0.65);
          } else if (car.vy < 0) {
            car.vy = 0;
          }
        } else if (car.vy < 0) {
          car.vy = 0;
        }
      }
      if (car.y > ARENA_CEIL - 1.5) {
        car.y = ARENA_CEIL - 1.5;
        if (car.vy > 0) car.vy *= -0.35;
      }

      // Arena walls + Smooth Rounded Goal-Post & Goal-Pocket containment for cars
      const inGoalMouth = Math.abs(car.x) < GOAL_HW - 1.5 && car.y < GOAL_H - 1.4;
      const maxZ = inGoalMouth ? ARENA_HL + GOAL_DEPTH - 2.2 : ARENA_HL - 1.9;
      if (car.x < -ARENA_HW + 1.9) { car.x = -ARENA_HW + 1.9; if (car.vx < 0) car.vx *= -0.25; }
      if (car.x > ARENA_HW - 1.9) { car.x = ARENA_HW - 1.9; if (car.vx > 0) car.vx *= -0.25; }
      if (Math.abs(car.z) > ARENA_HL - 1.0 && inGoalMouth) {
        // Keep cars inside recessed goal net side walls cleanly
        const netLimX = GOAL_HW - 1.7;
        if (car.x < -netLimX) { car.x = -netLimX; if (car.vx < 0) car.vx *= -0.25; }
        if (car.x > netLimX) { car.x = netLimX; if (car.vx > 0) car.vx *= -0.25; }
        if (car.y > GOAL_H - 1.5) { car.y = GOAL_H - 1.5; if (car.vy > 0) car.vy *= -0.25; }
      }
      if (car.z < -maxZ) { car.z = -maxZ; if (car.vz < 0) car.vz *= -0.25; }
      if (car.z > maxZ) { car.z = maxZ; if (car.vz > 0) car.vz *= -0.25; }

      // Smooth Circular-Arc Rounded Stadium Corners (radius CORNER_R = 26m — zero sharp edges!)
      const innerX = ARENA_HW - CORNER_R;
      const innerZ = ARENA_HL - CORNER_R;
      if (Math.abs(car.x) > innerX && Math.abs(car.z) > innerZ) {
        const sx = car.x >= 0 ? 1 : -1;
        const sz = car.z >= 0 ? 1 : -1;
        const cx = sx * innerX;
        const cz = sz * innerZ;
        const dx = car.x - cx;
        const dz = car.z - cz;
        const dist = Math.hypot(dx, dz);
        const maxR = CORNER_R - 2.0;
        if (dist > maxR && dist > 0.001) {
          const nx = dx / dist;
          const nz = dz / dist;
          car.x = cx + nx * maxR;
          car.z = cz + nz * maxR;
          const vn = car.vx * nx + car.vz * nz;
          if (vn > 0) {
            // Smooth curve glide along rounded corner wall!
            car.vx -= nx * vn * 1.08;
            car.vz -= nz * vn * 1.08;
          }
        }
      }

      // Boost Pad Pickups!
      if (car.y < 3.0 && car.boost < 99.5) {
        for (let i = 0; i < boostPads.length; i++) {
          const pad = boostPads[i];
          if (pad.cd > 0) continue;
          const rPick = pad.big ? 3.5 : 2.55;
          if (Math.hypot(car.x - pad.x, car.z - pad.z) < rPick) {
            car.boost = Math.min(100, car.boost + (pad.big ? 100 : 12));
            pad.cd = pad.big ? 10.0 : 4.0;
            if (car.isHuman) audio.playSpark();
            spawnBurst(pad.x, 1.0, pad.z, pad.big ? 12 : 5, [1.0, 0.85, 0.2, 0.95], 10, 0.4, 0.36);
          }
        }
      }
    }

    function updateBallAndCollisions(dt) {
      // Ball gravity & air drag
      if (match.phase === 'play') {
        ball.vy -= GRAVITY * 0.76 * dt;
        ball.vx *= Math.max(0, 1 - 0.14 * dt);
        ball.vz *= Math.max(0, 1 - 0.14 * dt);
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.z += ball.vz * dt;
        ball.rx += (ball.vz / BALL_R) * dt;
        ball.rz -= (ball.vx / BALL_R) * dt;

        // Floor & Real Curved Perimeter Ramp bounce/roll!
        const bRamp = getPerimeterRamp(ball.x, ball.z);
        const ballFloorY = bRamp.rampY + BALL_R;
        if (ball.y < ballFloorY) {
          ball.y = ballFloorY;
          if (bRamp.onRamp && bRamp.u > 0.05) {
            // Smooth 3D reflection off the curved quarter-pipe ramp (sends corner passes arcing up & across!)
            const vn = ball.vx * bRamp.snx + ball.vy * bRamp.sny + ball.vz * bRamp.snz;
            if (vn < -1.4) {
              ball.vx -= bRamp.snx * vn * 1.56;
              ball.vy -= bRamp.sny * vn * 1.56;
              ball.vz -= bRamp.snz * vn * 1.56;
              rlSynth?.playBallBoom(clamp(Math.abs(vn) / 36, 0.12, 0.42));
            } else {
              // Rolling smoothly along the ramp curve
              const outSpd = ball.vx * bRamp.nx + ball.vz * bRamp.nz;
              if (outSpd > 2) ball.vy = Math.max(ball.vy, outSpd * bRamp.slope * 0.72);
            }
          } else {
            if (ball.vy < -2.2) {
              ball.vy = -ball.vy * 0.74;
              rlSynth?.playBallBoom(clamp(Math.abs(ball.vy) / 35, 0.1, 0.45));
            } else {
              ball.vy = 0;
            }
            ball.vx *= Math.max(0, 1 - 0.35 * dt);
            ball.vz *= Math.max(0, 1 - 0.35 * dt);

            // Regulation 0:00 ends ONLY when ball hits the flat turf (authentic Rocket League zero-second rule!)
            if (match.timeLeft <= 0 && !match.overtime) {
              if (match.blueScore === match.orangeScore) {
                match.overtime = true;
                match.goalBanner = { title: '⚡ OVERTIME!!', sub: 'Next Goal Wins Sudden Death!', color: '#facc15', t: 2.4 };
                audio.playSpark();
                hype?.tactical('rocket_overtime', { cooldownMs: 5000 });
              } else {
                endRocketMatch();
                return;
              }
            }
          }
        }

        // Ceiling bounce
        if (ball.y > ARENA_CEIL - BALL_R) {
          ball.y = ARENA_CEIL - BALL_R;
          if (ball.vy > 0) ball.vy = -ball.vy * 0.76;
        }

        // Side walls (with authentic Rocket League curved floor-to-wall cove lift!)
        if (ball.x < -ARENA_HW + BALL_R) {
          ball.x = -ARENA_HW + BALL_R;
          if (ball.vx < 0) {
            const impact = -ball.vx;
            ball.vx = impact * 0.78;
            if (ball.y < BALL_R + 4.5 && impact > 9) ball.vy = Math.max(ball.vy, Math.min(12.5, impact * 0.26));
            rlSynth?.playBallBoom(0.28);
          }
        }
        if (ball.x > ARENA_HW - BALL_R) {
          ball.x = ARENA_HW - BALL_R;
          if (ball.vx > 0) {
            const impact = ball.vx;
            ball.vx = -impact * 0.78;
            if (ball.y < BALL_R + 4.5 && impact > 9) ball.vy = Math.max(ball.vy, Math.min(12.5, impact * 0.26));
            rlSynth?.playBallBoom(0.28);
          }
        }

        // Smooth Circular-Arc Rounded Corners (authentic Rocket League corner-roll centers around the bowl!)
        const bInnerX = ARENA_HW - CORNER_R;
        const bInnerZ = ARENA_HL - CORNER_R;
        if (Math.abs(ball.x) > bInnerX && Math.abs(ball.z) > bInnerZ) {
          const sx = ball.x >= 0 ? 1 : -1;
          const sz = ball.z >= 0 ? 1 : -1;
          const cx = sx * bInnerX;
          const cz = sz * bInnerZ;
          const dx = ball.x - cx;
          const dz = ball.z - cz;
          const dist = Math.hypot(dx, dz);
          const maxR = CORNER_R - BALL_R;
          if (dist > maxR && dist > 0.001) {
            const nx = dx / dist;
            const nz = dz / dist;
            ball.x = cx + nx * maxR;
            ball.z = cz + nz * maxR;
            const vn = ball.vx * nx + ball.vz * nz;
            if (vn > 0) {
              ball.vx -= nx * vn * 1.48;
              ball.vz -= nz * vn * 1.48;
              if (ball.y < BALL_R + 5.0 && vn > 8) {
                ball.vy = Math.max(ball.vy, Math.min(13.0, vn * 0.28));
              }
              rlSynth?.playBallBoom(0.30);
            }
          }
        }

        // Smooth Rounded Cylindrical Goal Posts & Crossbar Physics (ZERO sharp goal-edge snags — inside-post shots curl cleanly IN!)
        const POST_R = 1.65;
        [-1, 1].forEach((endSign) => {
          const zEnd = endSign * ARENA_HL;
          // Left & Right rounded vertical posts
          if (ball.y <= GOAL_H + BALL_R * 0.65) {
            [-GOAL_HW, GOAL_HW].forEach((postX) => {
              const pdx = ball.x - postX;
              const pdz = ball.z - zEnd;
              const pd = Math.hypot(pdx, pdz);
              const minD = BALL_R + POST_R;
              if (pd < minD && pd > 0.001) {
                const pnx = pdx / pd;
                const pnz = pdz / pd;
                ball.x = postX + pnx * minD;
                ball.z = zEnd + pnz * minD;
                const vn = ball.vx * pnx + ball.vz * pnz;
                if (vn < 0) {
                  ball.vx -= pnx * vn * 1.80;
                  ball.vz -= pnz * vn * 1.80;
                  rlSynth?.playBallBoom(0.45);
                }
              }
            });
          }
          // Rounded horizontal top crossbar (bar-down goals bounce cleanly into the net!)
          if (Math.abs(ball.x) <= GOAL_HW + BALL_R * 0.5) {
            const cdy = ball.y - GOAL_H;
            const cdz = ball.z - zEnd;
            const cd = Math.hypot(cdy, cdz);
            const minD = BALL_R + POST_R;
            if (cd < minD && cd > 0.001) {
              const cny = cdy / cd;
              const cnz = cdz / cd;
              ball.y = GOAL_H + cny * minD;
              ball.z = zEnd + cnz * minD;
              const vn = ball.vy * cny + ball.vz * cnz;
              if (vn < 0) {
                ball.vy -= cny * vn * 1.80;
                ball.vz -= cnz * vn * 1.80;
                rlSynth?.playBallBoom(0.45);
              }
            }
          }
        });

        // End walls & GOAL DETECTION!
        const inMouth = Math.abs(ball.x) < GOAL_HW - BALL_R * 0.22 && ball.y < GOAL_H - BALL_R * 0.22;
        if (ball.z > ARENA_HL - BALL_R) {
          if (inMouth) {
            if (ball.z > ARENA_HL + BALL_R * 0.55) {
              triggerGoal('blue'); // Ball entered Orange's net (+Z) -> Blue Scores ONLY!
              return;
            }
          } else {
            ball.z = ARENA_HL - BALL_R;
            if (ball.vz > 0) {
              const impact = ball.vz;
              ball.vz = -impact * 0.78;
              if (ball.y < BALL_R + 5.5 && impact > 9) ball.vy = Math.max(ball.vy, Math.min(12.0, impact * 0.26));
              rlSynth?.playBallBoom(0.35);
            }
          }
        }
        if (ball.z < -ARENA_HL + BALL_R) {
          if (inMouth) {
            if (ball.z < -ARENA_HL - BALL_R * 0.55) {
              triggerGoal('orange'); // Ball entered Blue's net (-Z) -> Orange Scores ONLY!
              return;
            }
          } else {
            ball.z = -ARENA_HL + BALL_R;
            if (ball.vz < 0) {
              const impact = -ball.vz;
              ball.vz = impact * 0.78;
              if (ball.y < BALL_R + 5.5 && impact > 9) ball.vy = Math.max(ball.vy, Math.min(12.0, impact * 0.26));
              rlSynth?.playBallBoom(0.35);
            }
          }
        }
      }

      // Car vs Ball Collisions (with Smart Anti-Own-Goal Defensive Clearance Assist!)
      if (match.phase === 'play') {
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          const dx = ball.x - c.x;
          const dy = ball.y - (c.y + 0.9);
          const dz = ball.z - c.z;
          const dist = Math.hypot(dx, dy, dz);
          const hitR = BALL_R + c.spec.wid * 0.72;
          if (dist < hitR && dist > 0.001) {
            const nx = dx / dist;
            const ny = dy / dist;
            const nz = dz / dist;
            ball.x = c.x + nx * (hitR + 0.08);
            ball.y = Math.max(BALL_R, c.y + 0.9 + ny * (hitR + 0.08));
            ball.z = c.z + nz * (hitR + 0.08);

            const carSpd = Math.hypot(c.vx, c.vy, c.vz);
            const flipBonus = c.flipTimer > 0 ? 15.5 : 0;
            const hitPower = clamp(carSpd * 1.18 + 10.5 + flipBonus, 12, 68);

            const ownGoalDir = c.team === 'blue' ? -1 : 1; // Blue defends -Z, Orange defends +Z
            const ownGoalZ = ownGoalDir * ARENA_HL;
            const saveZoneZ = ARENA_HL - 36;
            const wasHeadingToOwnGoal =
              (c.team === 'blue' && ball.vz < -9 && ball.z < -saveZoneZ) ||
              (c.team === 'orange' && ball.vz > 9 && ball.z > saveZoneZ);

            let nvx = c.vx * 0.72 + nx * hitPower;
            let nvz = c.vz * 0.72 + nz * hitPower;
            let nvy = clamp(c.vy * 0.6 + Math.max(0.22, ny + 0.28) * hitPower * 0.56, 3.5, 32);

            // Smart Anti-Own-Goal Clearance Assist:
            // When scrambling back to defend your own net, automatically angle accidental backward pinches
            // out toward the nearest corner/sideline instead of beaming the ball into your own goal!
            if (ball.z * ownGoalDir > ARENA_HL - 54 && nvz * ownGoalDir > 4.5) {
              const tToOwn = (ownGoalZ - ball.z) / nvz;
              const projX = ball.x + nvx * tToOwn;
              if (tToOwn > 0 && tToOwn < 2.6 && Math.abs(projX) < GOAL_HW + 5.5) {
                const blatantOwnTap =
                  Math.abs(ball.z - ownGoalZ) < 5.0 &&
                  Math.abs(ball.x) < GOAL_HW * 0.42 &&
                  Math.cos(c.yaw) * ownGoalDir > 0.88;
                if (!blatantOwnTap) {
                  const clearSide = ball.x >= 0 ? 1 : -1;
                  const spd2d = Math.max(18, Math.hypot(nvx, nvz));
                  nvx = clearSide * Math.max(Math.abs(nvx), spd2d * 0.82);
                  nvz = -ownGoalDir * Math.max(10, spd2d * 0.46);
                  nvy = Math.max(nvy, 8.5);
                }
              }
            }

            ball.vx = nvx;
            ball.vz = nvz;
            ball.vy = nvy;

            // Award EPIC SAVE ONLY when the touch genuinely cleared a shot AWAY from your own goal!
            const clearedAway =
              ball.vz * ownGoalDir <= 2.5 ||
              Math.abs(ball.x + ball.vx * Math.max(0, (ownGoalZ - ball.z) / Math.max(0.001, Math.abs(ball.vz)) * Math.sign(ball.vz))) > GOAL_HW + 4.5;
            if (wasHeadingToOwnGoal && Math.abs(ball.x) < GOAL_HW + 6 && clearedAway) {
              c.saves += 1;
              if (c.team === 'blue') {
                showQuickChat(c.name, '🧤 WHAT A SAVE!!', '#38bdf8');
                try {
                  hype?.onGoodMove({ kind: 'block', bannerTitle: '🧤 EPIC SAVE!!', bannerSub: `${c.name} denied the goal!`, bannerTone: 'emerald', forceFlirt: true });
                } catch {}
              }
            }

            ball.lastTouchCar = c;
            ball.lastTouchTeam = c.team;
            ball.lastTouchByTeam[c.team] = c;
            ball.lastTouchTimeByTeam[c.team] = performance.now();
            c.touches += 1;

            rlSynth?.playBallBoom(clamp(hitPower / 52, 0.25, 1.0));
            spawnBurst(ball.x - nx * BALL_R, ball.y - ny * BALL_R, ball.z - nz * BALL_R, 10, c.team === 'blue' ? [0.25, 0.75, 1.0, 0.95] : [1.0, 0.55, 0.12, 0.95], 16, 0.42, 0.4);
            if (c.isHuman && hitPower > 38) match.camShake = Math.max(match.camShake, 0.28);
          }
        }
      }

      // Car vs Car Collisions — Pure Physical Bumps Only (Impossible to kill or demolish any car!)
      for (let i = 0; i < cars.length; i++) {
        for (let j = i + 1; j < cars.length; j++) {
          const a = cars[i], b = cars[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dz = b.z - a.z;
          const d = Math.hypot(dx, dy, dz);
          if (d < 3.05 && d > 0.001) {
            const nx = dx / d, nz = dz / d;
            const push = (3.05 - d) * 0.55;
            a.x -= nx * push; a.z -= nz * push;
            b.x += nx * push; b.z += nz * push;
            const tmpVx = a.vx; const tmpVz = a.vz;
            const bumpForce = (a.supersonic || b.supersonic) ? 10.5 : 6.0;
            a.vx = a.vx * 0.4 + b.vx * 0.6 - nx * bumpForce;
            a.vz = a.vz * 0.4 + b.vz * 0.6 - nz * bumpForce;
            b.vx = b.vx * 0.4 + tmpVx * 0.6 + nx * bumpForce;
            b.vz = b.vz * 0.4 + tmpVz * 0.6 + nz * bumpForce;
            if (a.supersonic && !b.supersonic && b.onGround) { b.vy = Math.max(b.vy, 5.5); b.onGround = false; }
            if (b.supersonic && !a.supersonic && a.onGround) { a.vy = Math.max(a.vy, 5.5); a.onGround = false; }
            spawnBurst((a.x + b.x) * 0.5, Math.max(a.y, b.y) + 0.9, (a.z + b.z) * 0.5, 6, [1.0, 0.85, 0.35, 0.92], 12, 0.28, 0.32);
            try { audio.playHit(); } catch {}
          }
        }
      }
    }

    function triggerGoal(scoringTeam) {
      if (match.phase !== 'play' || match.goalLock) return;
      match.goalLock = true;
      match.phase = 'goal';
      match.phaseTimer = 2.75;
      match.camShake = 0.62;
      const gx = Number.isFinite(ball.x) ? ball.x : 0;
      const gy = Number.isFinite(ball.y) ? ball.y : BALL_R;
      const gz = Number.isFinite(ball.z) ? ball.z : (scoringTeam === 'blue' ? ARENA_HL : -ARENA_HL);
      const rawSpd = Math.hypot(ball.vx || 0, ball.vy || 0, ball.vz || 0);
      const kmh = Number.isFinite(rawSpd) ? Math.max(12, Math.round(rawSpd * 2.45)) : 64;
      // Immediately clear ball out of both goal mouths so a second goal can NEVER trigger!
      ball.x = 0; ball.y = -40; ball.z = 0;
      ball.vx = 0; ball.vy = 0; ball.vz = 0;

      const isOwnGoal = Boolean(ball.lastTouchCar && ball.lastTouchCar.team !== scoringTeam);
      const recentOppTouch =
        ball.lastTouchByTeam?.[scoringTeam] &&
        performance.now() - (ball.lastTouchTimeByTeam?.[scoringTeam] || 0) < 6500
          ? ball.lastTouchByTeam[scoringTeam]
          : null;
      const scorer = isOwnGoal ? recentOppTouch : (ball.lastTouchCar && ball.lastTouchCar.team === scoringTeam ? ball.lastTouchCar : recentOppTouch);

      // STRICT SINGLE-TEAM SCORING: ONLY the scoring team receives +1! Own-goaling player NEVER gets a goal point!
      if (scorer && scorer.team === scoringTeam) scorer.goals += 1;
      if (scoringTeam === 'blue') match.blueScore += 1;
      else match.orangeScore += 1;

      const col = scoringTeam === 'blue' ? [0.22, 0.72, 1.0, 0.96] : [1.0, 0.46, 0.12, 0.96];
      spawnBurst(gx, gy, gz, 26, col, 34, 1.2, 0.8);
      spawnBurst(gx, gy, gz, 14, [1.0, 0.92, 0.35, 0.96], 22, 0.95, 0.62);
      match.goalWave = { x: gx, y: gy, z: gz, r: 2.0, col, t: 0.95 };

      // Blast all cars away from goal explosion just like real Rocket League!
      cars.forEach((c) => {
        const dx = c.x - gx;
        const dy = c.y + 1.5 - gy;
        const dz = c.z - gz;
        const d = Math.max(5, Math.hypot(dx, dy, dz));
        const blast = clamp(520 / d, 14, 44);
        c.onGround = false;
        c.vx += (dx / d) * blast;
        c.vy += Math.max(10, (dy / d) * blast + 11);
        c.vz += (dz / d) * blast;
      });

      try { rlSynth?.playGoalExplosion(); } catch {}
      try { screenAuraFlash(scoringTeam === 'blue' ? 'emerald' : 'romance'); } catch {}
      if (scoringTeam === 'blue') {
        try { burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 20); } catch {}
      }

      const ownLabel = isOwnGoal
        ? (scoringTeam === 'orange' ? `Own Goal (${ball.lastTouchCar?.name || 'Blue'}) — Orange +1 · ${kmh} KM/H` : `Rival Own Goal — Blue +1! · ${kmh} KM/H`)
        : `Scored by ${scorer?.name || (scoringTeam === 'blue' ? p1Name : 'Orange')} · ${kmh} KM/H!`;
      match.goalBanner = {
        title: isOwnGoal
          ? (scoringTeam === 'blue' ? '😅 RIVAL OWN GOAL — BLUE +1!' : '😅 OWN GOAL — ORANGE +1!')
          : (scoringTeam === 'blue' ? '🚀 BLUE SQUAD GOAL!!' : '🔥 ORANGE RIVAL GOAL!'),
        sub: ownLabel,
        color: scoringTeam === 'blue' ? '#38bdf8' : '#fb923c',
        t: 2.7
      };
      try {
        hype?.setMatchState({ myScore: match.blueScore, enemyScore: match.orangeScore });
        if (scoringTeam === 'blue') {
          hype?.onGoodMove({ kind: 'big_play', bannerTitle: `🚀 GOAL! ${kmh} KM/H!`, bannerSub: ownLabel, bannerTone: 'gold', forceFlirt: true });
        } else {
          hype?.onPlayerHurt({ amount: 12, myHp: 20, myMaxHp: 40, sourceName: scorer?.name || 'Orange Team' });
        }
      } catch (err) {
        console.warn('[RocketLeague3D] goal hype announcement skipped:', err);
      }
    }

    function endRocketMatch() {
      if (match.phase === 'finished') return;
      match.phase = 'finished';
      gamepad.setMinigameHandler(null);
      try { rlSynth?.stop(); } catch {}
      const won = match.blueScore > match.orangeScore;
      try { recordMatchStreakOutcome('arcade_rocket_league_3d', won); } catch {}
      try {
        if (won) {
          audio.playFanfare();
          burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 32);
          hype?.onVictory();
        } else {
          audio.playWarning();
          hype?.onDefeat();
        }
      } catch {}
      const p1 = cars[0];
      const pct = won
        ? clamp(74 + (match.blueScore - match.orangeScore) * 7 + (p1?.goals || 0) * 3, 74, 100)
        : clamp(32 + match.blueScore * 9 + (p1?.saves || 0) * 5, 24, 68);
      const summary = `${won ? '🏆 VICTORY' : '💔 DEFEAT'} — Blue ${match.blueScore} : ${match.orangeScore} Orange${match.overtime ? ' (OT)' : ''} · ${p1?.goals || 0}G ${p1?.saves || 0}S ${p1?.touches || 0} Touches`;

      const payload = {
        won,
        pct,
        score: pct,
        playerScore: match.blueScore,
        opponentScore: match.orangeScore,
        grade: gradeFromScore(pct),
        coopBonus: splitActive,
        mmrComboKey: combo.key,
        mmrComboLabel: combo.label,
        teamMmr: combo.mmr,
        opponentMmr: mmrMatchup.enemyMmr || combo.mmr,
        alreadyVoicedOutcome: true,
        outcomeSummary: summary,
        summary
      };

      postOverlay.style.display = 'grid';
      postOverlay.innerHTML = `
        <div class="modal-card stack" style="max-width:520px;gap:10px;text-align:center;border-color:${won ? '#4ade80' : '#fb7185'};">
          <h2 style="margin:0;color:${won ? '#86efac' : '#fda4af'};">${won ? '🏆 ROCKET LEAGUE VICTORY!!' : '💔 FULL TIME DEFEAT'}</h2>
          <div style="font-size:1.8rem;font-weight:900;color:#fef08a;">💙 ${match.blueScore}  —  ${match.orangeScore} 🧡 ${match.overtime ? '<span class="tag tag-gold">OT</span>' : ''}</div>
          <div class="dim" style="font-size:0.8rem;">${esc(carSpec.icon)} ${esc(carSpec.name)} · Goals: <strong>${p1?.goals || 0}</strong> · Saves: <strong>${p1?.saves || 0}</strong> · Ball Touches: <strong>${p1?.touches || 0}</strong></div>
          ${renderAiFlirtBannerCardHtml({ mode: won ? 'victory' : 'defeat', compact: true })}
          <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-gold btn-sm" id="rl-requeue-btn">🔁 Requeue Match</button>
            <button type="button" class="btn btn-primary btn-sm" id="rl-finish-btn">🏆 Claim MMR &amp; Continue</button>
          </div>
        </div>
      `;
      postOverlay.querySelector('#rl-requeue-btn')?.addEventListener('click', () => {
        audio.playSpark();
        startArenaMatch({ fromRematch: true });
      });
      postOverlay.querySelector('#rl-finish-btn')?.addEventListener('click', () => fullExit(payload));
    }

    function updateMatch(dt) {
      if (match.paused || match.phase === 'finished') return;

      // Boost pad respawn timers
      for (let i = 0; i < boostPads.length; i++) {
        if (boostPads[i].cd > 0) boostPads[i].cd = Math.max(0, boostPads[i].cd - dt);
      }
      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life -= dt;
        if (pt.life <= 0) { particles.splice(i, 1); continue; }
        pt.vy -= 14 * dt;
        pt.x += pt.vx * dt; pt.y = Math.max(0.1, pt.y + pt.vy * dt); pt.z += pt.vz * dt;
      }
      if (match.camShake > 0) {
        match.camShake = Math.max(0, match.camShake - dt * 1.9);
      }
      if (match.goalWave) {
        match.goalWave.t -= dt;
        match.goalWave.r = Math.min(24, match.goalWave.r + dt * 24);
        if (match.goalWave.t <= 0) match.goalWave = null;
      }
      if (match.goalBanner) {
        match.goalBanner.t -= dt;
        if (match.goalBanner.t <= 0) match.goalBanner = null;
      }
      if (match.quickChat) {
        match.quickChat.t -= dt;
        if (match.quickChat.t <= 0) match.quickChat = null;
      }

      if (match.phase === 'kickoff') {
        const prevSec = Math.ceil(match.phaseTimer);
        match.phaseTimer -= dt;
        const curSec = Math.ceil(match.phaseTimer);
        if (curSec !== prevSec && curSec >= 1) audio.playClick();
        if (match.phaseTimer <= 0) {
          match.phase = 'play';
          audio.playSpark();
        }
      } else if (match.phase === 'play') {
        if (!match.overtime) {
          match.timeLeft = Math.max(0, match.timeLeft - dt);
        } else {
          match.overtimeElapsed += dt;
        }
      } else if (match.phase === 'goal') {
        match.phaseTimer -= dt;
        if (match.phaseTimer <= 0) {
          if (match.overtime) {
            endRocketMatch();
            return;
          }
          placeKickoffPositions();
          match.phase = 'kickoff';
          match.phaseTimer = 3.0;
        }
      }

      // Update Cars
      const simDt = match.phase === 'goal' ? dt * 0.42 : dt;
      cars.forEach((c) => {
        const inp = c.isHuman ? readHumanInput(c) : computeAiInput(c);
        updateCar(c, inp, simDt);
      });
      updateBallAndCollisions(simDt);

      // Update Rocket Audio for P1
      const p1 = cars[0];
      if (p1) {
        rlSynth?.updateBoost(p1.boosting && match.phase === 'play', Math.hypot(p1.vx, p1.vz) / 54);
      }

      // Smooth 3D Chase / Ball Cam — ALWAYS keeps your Battle-Car clearly framed in the lower-center third!
      cars.forEach((c) => {
        if (!c.isHuman) return;
        const carFwdX = Math.sin(c.yaw);
        const carFwdZ = Math.cos(c.yaw);
        const dxBall = ball.x - c.x;
        const dzBall = ball.z - c.z;
        const dBall = Math.hypot(dxBall, dzBall);

        let aimX = carFwdX;
        let aimZ = carFwdZ;
        if (c.ballCam) {
          // Smoothly blend toward car heading when ball is directly overhead/close so camera NEVER snaps or loses your car!
          const ballBlend = clamp((dBall - 3.0) / 9.0, 0, 1);
          const bx = dBall > 0.01 ? (dxBall / dBall) : carFwdX;
          const bz = dBall > 0.01 ? (dzBall / dBall) : carFwdZ;
          const rx = bx * ballBlend + carFwdX * (1 - ballBlend);
          const rz = bz * ballBlend + carFwdZ * (1 - ballBlend);
          const rLen = Math.hypot(rx, rz) || 1;
          aimX = rx / rLen;
          aimZ = rz / rLen;
        }

        const distBack = c.supersonic ? 18.8 : 16.8;
        // Allow camera to glide smoothly behind the transparent stadium glass walls — NEVER shoved onto/in front of your car!
        const wantEyeX = clamp(c.x - aimX * distBack, -(ARENA_HW + 16), ARENA_HW + 16);
        const wantEyeZ = clamp(c.z - aimZ * distBack, -(ARENA_HL + 16), ARENA_HL + 16);
        const outsideX = Math.max(0, Math.abs(wantEyeX) - (ARENA_HW - 2));
        const outsideZ = Math.max(0, Math.abs(wantEyeZ) - (ARENA_HL - 2));
        const outsideLift = Math.min(2.2, Math.hypot(outsideX, outsideZ) * 0.14);
        const wantEyeY = clamp(
          c.y + 5.6 + (c.ballCam ? Math.min(2.0, Math.max(0, ball.y - c.y) * 0.08) : 0) + outsideLift,
          4.2,
          ARENA_CEIL - 1.5
        );

        let wantTgtX, wantTgtY, wantTgtZ;
        if (c.ballCam) {
          // Bounded look-ahead & pitch ceiling guarantees your car ALWAYS stays well inside the viewport even on high aerial balls!
          const lookAhead = Math.min(18.0, dBall * 0.42 + 4.5);
          wantTgtX = c.x + aimX * lookAhead;
          wantTgtZ = c.z + aimZ * lookAhead;
          const elevRatio = clamp((ball.y - c.y) / Math.max(12, dBall), -0.18, 0.52);
          wantTgtY = clamp(c.y + 1.85 + elevRatio * 9.2, c.y + 1.25, c.y + 7.0);
        } else {
          wantTgtX = c.x + aimX * 15.0;
          wantTgtY = c.y + 2.2;
          wantTgtZ = c.z + aimZ * 15.0;
        }

        const k = Math.min(1, dt * 9.0);
        c.camEye[0] += (wantEyeX - c.camEye[0]) * k;
        c.camEye[1] += (wantEyeY - c.camEye[1]) * k;
        c.camEye[2] += (wantEyeZ - c.camEye[2]) * k;
        c.camTgt[0] += (wantTgtX - c.camTgt[0]) * k;
        c.camTgt[1] += (wantTgtY - c.camTgt[1]) * k;
        c.camTgt[2] += (wantTgtZ - c.camTgt[2]) * k;
      });
    }

    function drawStadium3D(tSec) {
      // Mowed Rounded Rocket League Stadium Grass Pitch (Planar Reflection + Fractal Turf!)
      glEngine.drawPart('plane', 0, 0, 0, 0, 0, 0, ARENA_HW * 2 + 4, 1, ARENA_HL * 2 + 4, {
        color: [1, 1, 1, 1],
        texKey: 'rl_pitch',
        roughness: 0.62,
        procTex: 1.0,
        planarRefl: 0.44
      });

      // Glowing Neon Perimeter Wall Trims + Alpha-Masked Hex Dome Glass + Smooth Floor-to-Wall Cove Ramps!
      // NOTE: All opaque stadium elements, ball, and cars render FIRST; translucent glass walls & nets
      // render LAST with depthMask(false) so your car is ALWAYS 100% visible even when the camera glides behind glass!
      const blueTrim = { color: [0.16, 0.58, 1.0, 0.96], emissive: 0.85, flow: 0.65, procTex: 4.0 };
      const orangeTrim = { color: [1.0, 0.46, 0.10, 0.96], emissive: 0.85, flow: 0.65, procTex: 4.0 };
      const glassWall = { color: [0.22, 0.44, 0.72, 0.22], roughness: 0.10, metalness: 0.55, alphaMask: 2.0, flow: 0.45 };
      const coveMat = { color: [0.14, 0.24, 0.36, 0.92], roughness: 0.38, metalness: 0.35 };
      const innerX = ARENA_HW - CORNER_R; // 38m
      const innerZ = ARENA_HL - CORNER_R; // 62m
      const straightSideLen = innerZ * 2; // 124m straight midfield sidelines
      const CORNER_SEGS = 10;
      const cornerSpecs = [
        { sx: 1, sz: 1, a0: 0, a1: Math.PI * 0.5, trim: orangeTrim },
        { sx: -1, sz: 1, a0: Math.PI * 0.5, a1: Math.PI, trim: orangeTrim },
        { sx: -1, sz: -1, a0: Math.PI, a1: Math.PI * 1.5, trim: blueTrim },
        { sx: 1, sz: -1, a0: Math.PI * 1.5, a1: Math.PI * 2.0, trim: blueTrim }
      ];
      const sideEndW = Math.max(0.5, innerX - GOAL_HW); // 38 - 24 = 14m straight wall each side of goal

      // 1) OPAQUE STADIUM ARCHITECTURE (2-Tier Curved Ramps matching RAMP_W=9m/RAMP_H=6m, Neon Bands, Rounded Cylindrical Goal Frames!)
      const coveLowerMat = { color: [0.12, 0.36, 0.24, 0.94], roughness: 0.45, metalness: 0.18 };
      [-1, 1].forEach((sideSign) => {
        const ryOut = sideSign > 0 ? 0 : Math.PI;
        // 2-tier smooth curved ramp matching the physical y = 6*u^2 quarter-pipe!
        glEngine.drawPart('box', sideSign * (ARENA_HW - 6.6), 0.78, 0, 0, ryOut, 0.32, 5.2, 0.36, straightSideLen, coveLowerMat);
        glEngine.drawPart('box', sideSign * (ARENA_HW - 2.15), 3.75, 0, 0, ryOut, 0.88, 6.2, 0.42, straightSideLen, coveMat);
        glEngine.drawPart('box', sideSign * (ARENA_HW - 1.35), ARENA_CEIL - 1.35, 0, 0, ryOut, -Math.PI * 0.25, 4.2, 0.42, straightSideLen, coveMat);
        // Glowing Blue (-Z) & Orange (+Z) lower + upper neon bands along straight sidelines
        glEngine.drawPart('box', sideSign * (ARENA_HW - 0.15), 6.2, -innerZ * 0.5, 0, 0, 0, 0.38, 0.48, innerZ, blueTrim);
        glEngine.drawPart('box', sideSign * (ARENA_HW - 0.15), 6.2, innerZ * 0.5, 0, 0, 0, 0.38, 0.48, innerZ, orangeTrim);
        glEngine.drawPart('box', sideSign * (ARENA_HW - 0.15), ARENA_CEIL - 2.6, -innerZ * 0.5, 0, 0, 0, 0.35, 0.42, innerZ, blueTrim);
        glEngine.drawPart('box', sideSign * (ARENA_HW - 0.15), ARENA_CEIL - 2.6, innerZ * 0.5, 0, 0, 0, 0.35, 0.42, innerZ, orangeTrim);
      });

      // Rounded Circular Corner 2-Tier Curved Ramps & Curved Neon Trim Bands (10 segments per corner = 40 smooth chords!)
      cornerSpecs.forEach(({ sx, sz, a0, a1, trim }) => {
        const cx = sx * innerX;
        const cz = sz * innerZ;
        const step = (a1 - a0) / CORNER_SEGS;
        const chordLen = 2 * CORNER_R * Math.sin(step * 0.5) + 0.65;
        const innerChordLen = 2 * (CORNER_R - 6.6) * Math.sin(step * 0.5) + 0.65;
        for (let i = 0; i < CORNER_SEGS; i++) {
          const midA = a0 + (i + 0.5) * step;
          const nx = Math.cos(midA);
          const nz = Math.sin(midA);
          const ry = Math.atan2(-nz, nx);
          glEngine.drawPart('box', cx + nx * (CORNER_R - 6.6), 0.78, cz + nz * (CORNER_R - 6.6), 0, ry, 0.32, 5.2, 0.36, innerChordLen, coveLowerMat);
          glEngine.drawPart('box', cx + nx * (CORNER_R - 2.15), 3.75, cz + nz * (CORNER_R - 2.15), 0, ry, 0.88, 6.2, 0.42, chordLen, coveMat);
          glEngine.drawPart('box', cx + nx * (CORNER_R - 1.35), ARENA_CEIL - 1.35, cz + nz * (CORNER_R - 1.35), 0, ry, -Math.PI * 0.25, 4.2, 0.42, chordLen, coveMat);
          const txB = cx + nx * (CORNER_R - 0.12);
          const tzB = cz + nz * (CORNER_R - 0.12);
          glEngine.drawPart('box', txB, 6.2, tzB, 0, ry, 0, 0.38, 0.48, chordLen, trim);
          glEngine.drawPart('box', txB, ARENA_CEIL - 2.6, tzB, 0, ry, 0, 0.35, 0.42, chordLen, trim);
        }
      });

      // End-Wall Curved Ramps, SMOOTH ROUNDED CYLINDRICAL GOAL FRAMES (48m wide x 15.5m tall!) & Goal Box Floors
      [-1, 1].forEach((endSign) => {
        const zEnd = endSign * ARENA_HL;
        const ryEnd = endSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
        const trimMat = endSign < 0 ? blueTrim : orangeTrim;
        const flankW = Math.max(0.5, sideEndW - 1.4);
        const flankX = GOAL_HW + 1.4 + flankW * 0.5;
        glEngine.drawPart('box', -flankX, 0.78, zEnd - endSign * 6.6, 0, ryEnd, 0.32, 5.2, 0.36, flankW, coveLowerMat);
        glEngine.drawPart('box', flankX, 0.78, zEnd - endSign * 6.6, 0, ryEnd, 0.32, 5.2, 0.36, flankW, coveLowerMat);
        glEngine.drawPart('box', -flankX, 3.75, zEnd - endSign * 2.15, 0, ryEnd, 0.88, 6.2, 0.42, flankW, coveMat);
        glEngine.drawPart('box', flankX, 3.75, zEnd - endSign * 2.15, 0, ryEnd, 0.88, 6.2, 0.42, flankW, coveMat);
        glEngine.drawPart('box', -flankX, 6.2, zEnd - endSign * 0.15, 0, 0, 0, flankW, 0.48, 0.38, trimMat);
        glEngine.drawPart('box', flankX, 6.2, zEnd - endSign * 0.15, 0, 0, 0, flankW, 0.48, 0.38, trimMat);
        glEngine.drawPart('box', 0, ARENA_CEIL - 1.35, zEnd - endSign * 1.35, 0, ryEnd, -Math.PI * 0.25, 4.2, 0.42, innerX * 2, coveMat);
        glEngine.drawPart('box', 0, ARENA_CEIL - 2.6, zEnd - endSign * 0.15, 0, 0, 0, innerX * 2, 0.42, 0.35, trimMat);

        // Smooth Rounded Cylindrical Goal Posts, Rounded Crossbar & Rounded Elbow Corner Spheres (ZERO sharp goal edges!)
        glEngine.drawPart('cyl', -GOAL_HW, GOAL_H * 0.5, zEnd, 0, 0, 0, 2.2, GOAL_H, 2.2, trimMat);
        glEngine.drawPart('cyl', GOAL_HW, GOAL_H * 0.5, zEnd, 0, 0, 0, 2.2, GOAL_H, 2.2, trimMat);
        glEngine.drawPart('cyl', 0, GOAL_H, zEnd, 0, 0, Math.PI * 0.5, 2.2, GOAL_HW * 2, 2.2, trimMat);
        glEngine.drawPart('sphere', -GOAL_HW, GOAL_H, zEnd, 0, 0, 0, 2.55, 2.55, 2.55, trimMat);
        glEngine.drawPart('sphere', GOAL_HW, GOAL_H, zEnd, 0, 0, 0, 2.55, 2.55, 2.55, trimMat);
        // Smooth flared inner-goal bevel trims connecting the rounded posts smoothly into the net
        glEngine.drawPart('cyl', -GOAL_HW - 0.6, GOAL_H * 0.5, zEnd - endSign * 0.6, 0, 0, 0, 1.4, GOAL_H, 1.4, coveMat);
        glEngine.drawPart('cyl', GOAL_HW + 0.6, GOAL_H * 0.5, zEnd - endSign * 0.6, 0, 0, 0, 1.4, GOAL_H, 1.4, coveMat);

        // Goal Box Floor
        const zMid = zEnd + endSign * (GOAL_DEPTH * 0.5);
        glEngine.drawPart('box', 0, 0.06, zMid, 0, 0, 0, GOAL_HW * 2, 0.10, GOAL_DEPTH, { color: [0.10, 0.14, 0.24, 1], roughness: 0.7 });
      });

      // Stadium Floodlight Towers & Overhead Dome Arch Ribs along the straight midfield section
      for (let z = -54; z <= 54; z += 36) {
        glEngine.drawPart('box', -ARENA_HW - 5.2, 20, z, 0, 0, 0, 2.2, 40, 2.2, { color: [0.14, 0.18, 0.28, 1], metalness: 0.6 });
        glEngine.drawPart('box', ARENA_HW + 5.2, 20, z, 0, 0, 0, 2.2, 40, 2.2, { color: [0.14, 0.18, 0.28, 1], metalness: 0.6 });
        glEngine.drawPart('box', -ARENA_HW - 3.6, 36.5, z, 0, 0, 0, 3.2, 1.8, 6.2, { color: [0.95, 0.98, 1.0, 1], emissive: 1.9 });
        glEngine.drawPart('box', ARENA_HW + 3.6, 36.5, z, 0, 0, 0, 3.2, 1.8, 6.2, { color: [0.95, 0.98, 1.0, 1], emissive: 1.9 });
        glEngine.drawPart('box', 0, ARENA_CEIL + 0.5, z, 0, 0, 0, ARENA_HW * 2 - 4, 0.65, 1.1, { color: [0.22, 0.34, 0.56, 0.85], emissive: 0.35 });
      }

      // 2) BOOST PADS, BALL & ALL 3D BATTLE-CARS (Rendered BEFORE transparent glass so your car is NEVER occluded!)
      boostPads.forEach((pad) => {
        const baseR = pad.big ? 2.6 : 1.7;
        glEngine.drawPart('cyl', pad.x, 0.08, pad.z, 0, 0, 0, baseR, 0.12, baseR, {
          color: pad.cd > 0 ? [0.18, 0.20, 0.28, 1] : [0.95, 0.68, 0.12, 1],
          emissive: pad.cd > 0 ? 0.05 : 0.75
        });
        if (pad.cd <= 0) {
          const bob = pad.big ? 1.65 + Math.sin(tSec * 4.2 + pad.x) * 0.28 : 0.56;
          const orbS = pad.big ? 1.65 : 0.78;
          glEngine.drawPart('sphere', pad.x, bob, pad.z, 0, tSec * 2.4, 0, orbS, orbS, orbS, {
            color: [1.0, 0.84, 0.16, 0.96],
            emissive: 1.75,
            roughness: 0.15,
            displacement: 0.10,
            flow: 0.95,
            procTex: 4.0
          });
        }
      });

      // Ball Ground Projection Target Ring (essential for reading aerial height!)
      if (match.phase !== 'goal') {
        const dropRingR = clamp(BALL_R * 1.15 - ball.y * 0.04, 1.2, BALL_R * 1.3);
        glEngine.drawPart('cyl', ball.x, 0.07, ball.z, 0, 0, 0, dropRingR * 2, 0.04, dropRingR * 2, {
          color: ball.lastTouchTeam === 'blue' ? [0.22, 0.74, 1.0, 0.65] : ball.lastTouchTeam === 'orange' ? [1.0, 0.52, 0.12, 0.65] : [1.0, 1.0, 1.0, 0.58],
          emissive: 1.15
        });

        // Smooth High-Poly 3D Metallic Armored Rocket League Soccar Ball!
        glEngine.drawPart('sphereHi', ball.x, ball.y, ball.z, ball.rx, 0, ball.rz, BALL_R * 2, BALL_R * 2, BALL_R * 2, {
          color: [1, 1, 1, 1],
          texKey: 'rl_ball',
          roughness: 0.26,
          metalness: 0.48,
          emissive: 0.08
        });
      }

      // All 3D Rocket Battle-Cars + Glowing Floor Locator Halo under Human Cars!
      cars.forEach((c) => {
        if (c.isHuman) {
          glEngine.drawPart('cyl', c.x, 0.06, c.z, 0, 0, 0, 5.2, 0.04, 5.2, {
            color: c.slotIdx === 0 ? [0.22, 0.82, 1.0, 0.55] : [0.96, 0.45, 0.72, 0.55],
            emissive: 1.1
          });
        }
        drawRocketBattleCar3D(glEngine, c, boostFx);
      });

      // 3) TRANSLUCENT PASS (depthMask(false): Glass Stadium Walls, Curved Corners, Recessed Goal Nets, Particles & Shockwaves)
      const gl = glEngine.gl;
      gl.depthMask(false);
      try {
        // Straight Sideline Glass
        [-1, 1].forEach((sideSign) => {
          glEngine.drawPart('box', sideSign * (ARENA_HW + 0.35), ARENA_CEIL * 0.5, 0, 0, 0, 0, 0.7, ARENA_CEIL, straightSideLen, glassWall);
        });
        // 4 Smooth Sweeping Rounded Circular Corner Glass Panels (ZERO sharp corners!)
        cornerSpecs.forEach(({ sx, sz, a0, a1 }) => {
          const cx = sx * innerX;
          const cz = sz * innerZ;
          const step = (a1 - a0) / CORNER_SEGS;
          const chordLen = 2 * CORNER_R * Math.sin(step * 0.5) + 0.55;
          for (let i = 0; i < CORNER_SEGS; i++) {
            const midA = a0 + (i + 0.5) * step;
            const nx = Math.cos(midA);
            const nz = Math.sin(midA);
            const ry = Math.atan2(-nz, nx);
            glEngine.drawPart('box', cx + nx * (CORNER_R + 0.25), ARENA_CEIL * 0.5, cz + nz * (CORNER_R + 0.25), 0, ry, 0, 0.7, ARENA_CEIL, chordLen, glassWall);
          }
        });
        // End-Wall Glass & Recessed 3D Goal Nets
        [-1, 1].forEach((endSign) => {
          const zEnd = endSign * ARENA_HL;
          const flankX = GOAL_HW + sideEndW * 0.5;
          const netMat = { color: endSign < 0 ? [0.12, 0.44, 0.98, 0.34] : [0.98, 0.44, 0.10, 0.34], emissive: 0.45, roughness: 0.3 };
          glEngine.drawPart('box', -flankX, ARENA_CEIL * 0.5, zEnd, 0, 0, 0, sideEndW, ARENA_CEIL, 0.75, glassWall);
          glEngine.drawPart('box', flankX, ARENA_CEIL * 0.5, zEnd, 0, 0, 0, sideEndW, ARENA_CEIL, 0.75, glassWall);
          glEngine.drawPart('box', 0, GOAL_H + (ARENA_CEIL - GOAL_H) * 0.5, zEnd, 0, 0, 0, GOAL_HW * 2, ARENA_CEIL - GOAL_H, 0.75, glassWall);

          const zBack = zEnd + endSign * GOAL_DEPTH;
          const zMid = zEnd + endSign * (GOAL_DEPTH * 0.5);
          glEngine.drawPart('box', 0, GOAL_H * 0.5, zBack, 0, 0, 0, GOAL_HW * 2, GOAL_H, 0.5, netMat);
          glEngine.drawPart('box', -GOAL_HW, GOAL_H * 0.5, zMid, 0, 0, 0, 0.45, GOAL_H, GOAL_DEPTH, netMat);
          glEngine.drawPart('box', GOAL_HW, GOAL_H * 0.5, zMid, 0, 0, 0, 0.45, GOAL_H, GOAL_DEPTH, netMat);
          glEngine.drawPart('box', 0, GOAL_H, zMid, 0, 0, 0, GOAL_HW * 2, 0.45, GOAL_DEPTH, netMat);
        });

        // Goal Explosion Expanding Shockwave!
        if (match.goalWave) {
          const gw = match.goalWave;
          glEngine.drawPart('sphere', gw.x, gw.y, gw.z, 0, 0, 0, gw.r, gw.r, gw.r, {
            color: [gw.col[0], gw.col[1], gw.col[2], clamp(gw.t * 0.55, 0.05, 0.55)],
            emissive: 1.8
          });
        }

        // 3D Boost / Explosion / Drift Sparks!
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          const a = clamp(pt.life / pt.maxLife, 0, 1);
          const s = pt.size * (0.45 + a * 0.75);
          glEngine.drawPart('sphere', pt.x, pt.y, pt.z, 0, 0, 0, s, s, s, {
            color: [pt.col[0], pt.col[1], pt.col[2], a * 0.92],
            emissive: 1.85
          });
        }
      } finally {
        gl.depthMask(true);
      }
    }

    function renderFrame(tMs) {
      if (!glEngine || glContextLost || glEngine.gl?.isContextLost?.()) return;
      const tSec = tMs * 0.001;
      const W = hudCanvas.width;
      const H = hudCanvas.height;
      const splitNow = isXboxSplitscreenActive({ coopHint: coop }) && cars.length >= 2 && cars[1].isHuman;

      const shakeAmt = match.camShake > 0.01 ? match.camShake * 0.9 : 0;
      const sx = shakeAmt ? Math.sin(tSec * 58) * shakeAmt : 0;
      const sy = shakeAmt ? Math.cos(tSec * 71) * shakeAmt * 0.65 : 0;
      const safeEye = (c) => [
        (Number.isFinite(c.camEye[0]) ? c.camEye[0] : 0) + sx,
        Math.max(1.5, (Number.isFinite(c.camEye[1]) ? c.camEye[1] : 7) + sy),
        Number.isFinite(c.camEye[2]) ? c.camEye[2] : -50
      ];
      const safeTgt = (c) => [
        Number.isFinite(c.camTgt[0]) ? c.camTgt[0] : 0,
        Number.isFinite(c.camTgt[1]) ? c.camTgt[1] : 3,
        Number.isFinite(c.camTgt[2]) ? c.camTgt[2] : 0
      ];

      if (splitNow) {
        [0, 1].forEach((pIdx) => {
          const vp = applyWebGlSplitViewport(glEngine.gl, glCanvas, pIdx, 'side');
          const c = cars[pIdx];
          glEngine.beginFrame(safeEye(c), safeTgt(c), { fovDeg: c.supersonic ? 72 : 64, far: 860, splitViewport: vp });
          drawStadium3D(tSec);
        });
        resetWebGlFullViewport(glEngine.gl, glCanvas);
        glEngine.endFrame();
      } else {
        const c = cars[0];
        glEngine.beginFrame(safeEye(c), safeTgt(c), { fovDeg: c.supersonic ? 70 : 63, far: 860 });
        drawStadium3D(tSec);
        glEngine.endFrame();
      }

      // 2D Rocket League Broadcast HUD Overlay!
      hudCtx.clearRect(0, 0, W, H);
      if (splitNow) {
        drawSplitscreenDividerOverlay(hudCtx, W, H, { mode: 'side', p1Label: p1Name, p2Label: p2Name });
      }

      // Top Center Scoreboard (Blue | Clock | Orange)
      const sbW = 290, sbH = 44;
      const sbX = (W - sbW) * 0.5, sbY = 10;
      hudCtx.fillStyle = 'rgba(8, 12, 28, 0.86)';
      hudCtx.beginPath();
      safeRoundRect(hudCtx, sbX, sbY, sbW, sbH, 10);
      hudCtx.fill();
      hudCtx.strokeStyle = match.overtime ? '#facc15' : 'rgba(148,163,184,0.45)';
      hudCtx.lineWidth = 2;
      hudCtx.stroke();

      // Blue score box
      hudCtx.fillStyle = '#2563eb';
      hudCtx.beginPath();
      safeRoundRect(hudCtx, sbX + 4, sbY + 4, 84, sbH - 8, 7);
      hudCtx.fill();
      // Orange score box
      hudCtx.fillStyle = '#ea580c';
      hudCtx.beginPath();
      safeRoundRect(hudCtx, sbX + sbW - 88, sbY + 4, 84, sbH - 8, 7);
      hudCtx.fill();

      hudCtx.textAlign = 'center';
      hudCtx.textBaseline = 'middle';
      hudCtx.fillStyle = 'rgba(255,255,255,0.75)';
      hudCtx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText('BLUE', sbX + 46, sbY + 12);
      hudCtx.fillText('ORANGE', sbX + sbW - 46, sbY + 12);
      hudCtx.fillStyle = '#ffffff';
      hudCtx.font = '900 20px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(`${match.blueScore}`, sbX + 46, sbY + sbH * 0.64);
      hudCtx.fillText(`${match.orangeScore}`, sbX + sbW - 46, sbY + sbH * 0.64);

      const clk = match.overtime
        ? `+${Math.floor(match.overtimeElapsed / 60)}:${String(Math.floor(match.overtimeElapsed % 60)).padStart(2, '0')}`
        : `${Math.floor(match.timeLeft / 60)}:${String(Math.floor(match.timeLeft % 60)).padStart(2, '0')}`;
      hudCtx.fillStyle = match.overtime ? '#fef08a' : match.timeLeft <= 15 ? '#fda4af' : '#f8fafc';
      hudCtx.font = '900 18px "Plus Jakarta Sans", sans-serif';
      hudCtx.fillText(match.overtime ? `OT ${clk}` : clk, W * 0.5, sbY + sbH * 0.52);

      // Rocket League Circular Boost Gauge (Bottom-Right!)
      const p1 = cars[0];
      if (p1 && !isTouchDev) {
        const br = 44;
        const bx = W - 64;
        const by = H - 64;
        hudCtx.fillStyle = 'rgba(8,12,26,0.82)';
        hudCtx.beginPath();
        hudCtx.arc(bx, by, br + 6, 0, Math.PI * 2);
        hudCtx.fill();

        const startA = Math.PI * 0.72;
        const sweep = Math.PI * 1.56;
        hudCtx.strokeStyle = 'rgba(255,255,255,0.16)';
        hudCtx.lineWidth = 10;
        hudCtx.beginPath();
        hudCtx.arc(bx, by, br - 4, startA, startA + sweep);
        hudCtx.stroke();

        hudCtx.strokeStyle = p1.supersonic ? '#38bdf8' : p1.boost > 25 ? boostFx.hex : '#ef4444';
        hudCtx.lineWidth = 10;
        hudCtx.beginPath();
        hudCtx.arc(bx, by, br - 4, startA, startA + sweep * (p1.boost / 100));
        hudCtx.stroke();

        hudCtx.fillStyle = '#fef08a';
        hudCtx.font = '900 24px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`${Math.round(p1.boost)}`, bx, by - 2);
        hudCtx.fillStyle = '#94a3b8';
        hudCtx.font = '800 10px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(p1.supersonic ? 'SUPERSONIC!' : 'BOOST', bx, by + 18);
      } else if (p1 && isTouchDev) {
        // Compact top-right boost bar on phone so it never collides with touch buttons!
        hudCtx.fillStyle = 'rgba(8,12,26,0.82)';
        hudCtx.fillRect(W - 148, 12, 136, 30);
        hudCtx.fillStyle = p1.supersonic ? '#38bdf8' : boostFx.hex;
        hudCtx.fillRect(W - 144, 16, 128 * (p1.boost / 100), 22);
        hudCtx.fillStyle = '#0f172a';
        hudCtx.font = '900 13px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`🔥 ${Math.round(p1.boost)}`, W - 80, 27);
      }

      // Ball Cam / Car Cam Indicator (Bottom-Left)
      if (p1 && !isTouchDev) {
        hudCtx.textAlign = 'left';
        hudCtx.fillStyle = 'rgba(8,12,26,0.78)';
        hudCtx.beginPath();
        safeRoundRect(hudCtx, 14, H - 46, 168, 32, 8);
        hudCtx.fill();
        hudCtx.fillStyle = p1.ballCam ? '#38bdf8' : '#fde047';
        hudCtx.font = '900 12px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(p1.ballCam ? '⚽ BALL CAM [Tab/Y]' : '🚗 CAR CAM [Tab/Y]', 26, H - 30);
      }

      // Kickoff Countdown
      if (match.phase === 'kickoff') {
        const n = Math.max(1, Math.ceil(match.phaseTimer));
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = '#fef08a';
        hudCtx.font = '900 66px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`${n}`, W * 0.5, H * 0.36);
      }

      // Goal / Overtime Banner
      if (match.goalBanner) {
        hudCtx.textAlign = 'center';
        hudCtx.fillStyle = 'rgba(8,12,28,0.88)';
        hudCtx.beginPath();
        safeRoundRect(hudCtx, W * 0.5 - 220, H * 0.22, 440, 74, 14);
        hudCtx.fill();
        hudCtx.strokeStyle = match.goalBanner.color;
        hudCtx.lineWidth = 2.5;
        hudCtx.stroke();
        hudCtx.fillStyle = match.goalBanner.color;
        hudCtx.font = '900 26px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(match.goalBanner.title, W * 0.5, H * 0.22 + 28);
        hudCtx.fillStyle = '#f8fafc';
        hudCtx.font = '800 14px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(match.goalBanner.sub, W * 0.5, H * 0.22 + 54);
      }

      // Quick Chat Toast (Top-Left)
      if (match.quickChat) {
        hudCtx.textAlign = 'left';
        hudCtx.fillStyle = 'rgba(8,12,28,0.86)';
        hudCtx.beginPath();
        safeRoundRect(hudCtx, 14, 14, 270, 34, 8);
        hudCtx.fill();
        hudCtx.fillStyle = match.quickChat.color;
        hudCtx.font = '900 12px "Plus Jakarta Sans", sans-serif';
        hudCtx.fillText(`${match.quickChat.sender}: ${match.quickChat.text}`, 24, 31);
      }
      hudCtx.textAlign = 'left';
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (destroyed) return;
      try {
        const dt = safeFrameDt ? safeFrameDt(now, lastTs) : Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        updateMatch(dt);
        renderFrame(now);
      } catch (err) {
        console.warn('[RocketLeague3D] frame recovered safely:', err);
      } finally {
        if (!destroyed) rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  if (opts.requeue) {
    startArenaMatch({ fromRematch: true, alreadyRolledAlly: true });
  } else {
    renderLobby();
  }
}
