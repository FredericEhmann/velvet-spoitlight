// Velvet & Spotlight — 🎯💣 COUNTER-STRIKE 1.6 `de_dust2` 2v2 WINGMAN 3D FPS!
// Features:
//   • Authentic 36×36 CS 1.6 `de_dust2` 3D DDA Raycaster (60fps, zero canvas blur overhead!)
//     with pre-baked 128×128 procedural Moroccan Sandstone Stucco, Stenciled Wooden Cargo Crates,
//     Blue/Teal Steel Tactical Crates (Quad, CT Boost, Blue), Weathered Double Doors w/ Solid Lintels,
//     A-Site & B-Site Spray-Painted Graffiti Walls, Vaulted B Tunnels, & CT Spawn Wooden Ceiling Beams!
//   • 100% Airtight Wall Occlusion: Circular 8-point collision (r = 0.34), tall grounded buildings,
//     solid doorway lintels, per-column tall-wall + crate-top Z-buffer clipping (zero sprite/C4/tracer/
//     nameplate bleed-through!), and honest line-of-sight/gunfire-only radar!
//   • Authentic 6-Round Wingman Match: 3 Rounds CT (M4A1-S + Defuse Kit) -> Halftime Side Switch ->
//     3 Rounds T (AK-47 + Playable 3.0s C4 Bomb Planting!) with Adaptive Smart Ally & Rival AI on BOTH sides!
//   • High-Detail CS Tactical Terrain Radar (180×180): Elevation-shaded sand & concrete decks,
//     stair treads, covered tunnel/overpass roofs, architectural wall rims, crates, doors, & red/green zones!
//   • All-Device Ready: PC Solo Full-Screen + Auto Smart AI Partner (Auto 2P Split on Pad 2 / P2 Keys),
//     Xbox 1P/2P Auto Split-Screen, & Bespoke Translucent Landscape Phone FPS Touch HUD!

import { audio } from '../engine/audio.js';
import { gamepad } from '../engine/gamepad.js';
import { getDeviceProfile } from '../engine/deviceProfile.js';
import { applyGameOrientation, mapClientToLocalZone, mapScreenDeltaToLocal, releaseGameOrientation } from '../engine/screenOrientation.js';
import {
  bindMgQolToolbar,
  drawCanvasOverlayMessage,
  getAssistSpeedMult,
  getMinigameAssists,
  renderMgQolToolbarHtml,
  safeFrameDt
} from '../engine/minigameAssists.js';
import { getEvilRivalDuo } from '../data/evilAlterEgos.js';
import { getArenaAiProfile } from '../engine/teamArenaMmr.js';
import { getXboxSplitscreenPref, isXboxSplitscreenActive } from '../engine/xboxSplitscreen.js';
import { getActiveP2SeatBadge, getSeat2LiveControl, onRemoteP2Button } from '../engine/arenaSeatInput.js';
import { burstGoldConfetti, screenAuraFlash, screenPunch } from './juice.js';
import { gradeFromScore } from './minigames.js';
import { createAllyHypeSession } from '../engine/allyHypeAnnouncer.js';
import { getActiveSeasonTheme } from '../engine/seasonThemes.js';
import { getActivePartyContext } from '../engine/partyManager.js';
import { drawCuteFace, drawCuteHeart, drawOutlinedCallout, drawShockwaveRing, drawSparkleStar } from './kawaiiArcadeArt.js';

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
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// =========================================================================
// 1. AUTHENTIC 36×36 CS 1.6 `de_dust2` MAP & LANDMARK DEFINITIONS
//    North = Row 0, South = Row 35, West = Col 0, East = Col 35
//    0 = Walkable Floor (Sand / Concrete Deck / Tunnel Stone)
//    1 = Moroccan Sandstone Stucco & Ashlar Building Wall (Full Height)
//    2 = Classic Wooden Cargo Crate (0.72 tactical cover height)
//    3 = Iconic Weathered Double Doors (1.48 door + solid sandstone lintel!)
//    4 = Bombsite A Red Spray-Painted Graffiti Sandstone Wall (Full Height)
//    5 = Bombsite B Red Spray-Painted Graffiti Sandstone Wall (Full Height)
//    6 = B Tunnels Cool Vaulted Limestone Arch Wall (Full Height)
//    7 = Blue/Teal Steel Tactical Crate (0.85 height: Quad, CT Boost, Blue!)
// =========================================================================
const MAP_W = 36;
const MAP_H = 36;
const MAP_SIZE = 36;
const DUST2_MAP = [
  '111111111111111111111111111111111111', // 00 North outer border
  '115555511111111111111111111444444111', // 01 B North graffiti(2..6) | Rock | A North graffiti(27..32)
  '150000111111111111111110000000020041', // 02 Back of B(2..5) | Rock | Ninja(23..24) & Goose + Crate(31,2)
  '150000000111111111111110200000000741', // 03 B Plat & B-Site(2..8) | Rock | Ninja Crate(24,3) | A-Site + Barrels(33,3)
  '150200000000000000100000000000000041', // 04 B Plat Box(3,4) | B Window N(10,4) | CT Mid | CT Arch N(18,4) | CT Spawn | A-Site
  '150000000000000000000000000702000041', // 05 B-Site <-> B Window S(10,5) <-> CT Mid <-> CT Spawn(17..22) <-> CT->A <-> Quad(27,5) & Default(29,5)
  '150020000010002000000000000000000041', // 06 B Box(4,6) | Pillar(10,6) | CT Mid Crate(14,6) | CT Spawn(17..22) | CT Ramp | A-Site
  '150000000030000000000000000000000041', // 07 B-Site | B Doors N(10,7) | CT Mid(11..16) | CT Spawn(17..22) | Elevator & A-Ramp
  '150000000000000000107100000000000041', // 08 B-Site | B Doors(10,8) | CT Mid | Arch S(18,8) | CT Boost(20,8) | Corner(21,8) | Short/Cross/A-Ramp
  '150000000000000000111100000000000041', // 09 B-Site | B Doors(10,9) | CT Mid(11..17) | CT-Short Bldg(18..21) | Short A(22..24) | Cross & A-Ramp
  '110000070030000000111100011110000011', // 10 B Car(7,10) | B Doors S(10,10) | CT Mid(11..17) | Bldg | Short A(22..24) | A-Long Bldg | Long A(29..33)
  '166000611111111300311100011110000011', // 11 Upper B Exit(3..5) | MID DOUBLE DOORS(15..18: 3003) | Short/Stairs(22..24) | Long A(29..33)
  '160000611111111000011100011110000211', // 12 Upper B Tunnels(2..5) | Mid(15..18) | Stairs(22..24) | Long A + Car(33,12)
  '160000611111111000011100011110000211', // 13 Upper B Tunnels(2..5) | Mid(15..18) | Stairs(22..24) | Long A + Car(33,13)
  '160000666666666000000000011110000011', // 14 Upper B | Lower B N Wall(6..14) | Mid -> CATWALK(19..24) | Long A(29..33)
  '160000000000000000000000011110000011', // 15 Upper B <-> LOWER B TUNNELS & STAIRS(6..14) <-> Mid <-> CATWALK(19..24) | Long A
  '160000000000000000211111111110000011', // 16 Upper B <-> LOWER B(6..14) <-> Mid + XBOX(18,16)! | Mid-Long Bldg | Long A
  '160000000000000000011111111110000011', // 17 Upper B <-> LOWER B(6..14) <-> Mid(15..18) | Mid-Long Bldg | Long A
  '160000666666666000011111111110000011', // 18 Upper B | Lower B S Wall(6..14) | Mid(15..18) | Long A(29..33)
  '160200611111111000011111100000000011', // 19 Upper B Crate(3,19) | Mid(15..18) | LONG CORNER(25..33)
  '160000611111111000011111070000000011', // 20 Upper B | Mid(15..18) | BLUE Crate(25,20) + Long Corner(24..33)
  '160000611111111000011111000000000011', // 21 Upper B | Mid(15..18) | Long A / Pit Approach(24..33)
  '160000611111111000011111000000000211', // 22 Upper B | Top Mid(15..18) | Long Doors Apron + Pit Rim Crate(33,22)
  '160000611111000000000111130031000011', // 23 Upper B | Top Mid Plaza(12..20) | LONG DOUBLE DOORS N(25..28: 3003) | Wall(29) | Pit N(30..33)
  '166000611110000000000111100001000011', // 24 Upper B South Exit(3..5) | Top Mid / Green / Palm(11..20) | Long House(25..28) | Pit(30..33)
  '110000000000000000000000300001000011', // 25 Outside Tunnels(2..11) <-> Top Mid <-> Outside Long | Long Door W N(24,25) | House | Pit
  '110000000000001100110000000001002011', // 26 Outside Tunnels | SUICIDE(16..17) | Outside Long <-> Long House | Pit Crate(32,26)
  '110000200000001100110000000001000011', // 27 Outside Tunnels Crate(6,27) | SUICIDE(16..17) | Outside Long <-> Long House | Pit
  '110000000000001100110000300001000011', // 28 Outside Tunnels | SUICIDE(16..17) | Outside Long | Long Door W S(24,28) | House | Pit S
  '110000000000001100110000111111111111', // 29 T Ramp(2..13) | SUICIDE(16..17) | Outside Long(20..23) | S Border
  '110020000000000000000000111111111111', // 30 T Ramp Crate(4,30) | T Upper Terrace(2..23)
  '110000000000000000000000111111111111', // 31 T Ramp(2..10) <-> T SPAWN(11..23)
  '111111111110000000000011111111111111', // 32 T SPAWN Plaza(11..21)
  '111111111112000000000211111111111111', // 33 T SPAWN Crates(11,33 & 21,33) + T Spawn(12..20)
  '111111111111100000001111111111111111', // 34 T SPAWN Back Alcove(13..19)
  '111111111111111111111111111111111111'  // 35 South outer border
];
const DUST2_MAP_ROWS = DUST2_MAP;

const DUST2_GRID = DUST2_MAP.map((row) => row.split('').map((ch) => Number(ch)));

const SITES = {
  A: { id: 'A', label: 'SITE A', x: 28.5, y: 4.5, r: 2.55 },
  B: { id: 'B', label: 'SITE B', x: 6.5, y: 5.5, r: 2.55 }
};
const SITE_A = SITES.A;
const SITE_B = SITES.B;

const CT_SPAWNS = [
  { x: 18.5, y: 6.5, angle: Math.PI * 0.5 },
  { x: 21.5, y: 6.5, angle: Math.PI * 0.5 },
  { x: 17.5, y: 5.5, angle: Math.PI * 0.5 },
  { x: 20.0, y: 5.5, angle: Math.PI * 0.5 },
  { x: 19.5, y: 7.4, angle: Math.PI * 0.5 },
  { x: 22.0, y: 5.5, angle: Math.PI * 0.5 }
];
const T_SPAWNS = [
  { x: 15.5, y: 32.5, angle: -Math.PI * 0.5 },
  { x: 18.5, y: 32.5, angle: -Math.PI * 0.5 },
  { x: 13.5, y: 32.5, angle: -Math.PI * 0.5 },
  { x: 20.5, y: 32.5, angle: -Math.PI * 0.5 },
  { x: 15.5, y: 31.3, angle: -Math.PI * 0.5 },
  { x: 18.5, y: 31.3, angle: -Math.PI * 0.5 }
];

const T_STRATS = [
  {
    name: 'Rush Long A',
    site: SITES.A,
    waypoints: [
      { x: 21.5, y: 30.5 },
      { x: 22.5, y: 26.5 },
      { x: 26.5, y: 26.5 },
      { x: 26.5, y: 22.0 },
      { x: 29.5, y: 20.5 },
      { x: 31.0, y: 15.5 },
      { x: 31.0, y: 10.5 },
      { x: 28.5, y: 6.5 },
      { x: 28.5, y: 4.5 }
    ]
  },
  {
    name: 'Mid → Catwalk A',
    site: SITES.A,
    waypoints: [
      { x: 16.5, y: 29.5 },
      { x: 16.5, y: 24.5 },
      { x: 16.5, y: 19.5 },
      { x: 17.5, y: 14.5 },
      { x: 21.5, y: 14.5 },
      { x: 23.5, y: 11.5 },
      { x: 23.5, y: 7.5 },
      { x: 26.5, y: 4.5 },
      { x: 28.5, y: 4.5 }
    ]
  },
  {
    name: 'Rush B Tunnels',
    site: SITES.B,
    waypoints: [
      { x: 12.5, y: 30.5 },
      { x: 8.5, y: 26.5 },
      { x: 4.5, y: 24.5 },
      { x: 4.5, y: 19.5 },
      { x: 4.5, y: 14.5 },
      { x: 4.5, y: 11.0 },
      { x: 6.5, y: 7.5 },
      { x: 6.5, y: 5.5 }
    ]
  },
  {
    name: 'Mid Split → B Doors',
    site: SITES.B,
    waypoints: [
      { x: 16.5, y: 29.5 },
      { x: 16.5, y: 23.5 },
      { x: 16.5, y: 16.5 },
      { x: 16.5, y: 11.5 },
      { x: 15.5, y: 8.5 },
      { x: 11.5, y: 8.5 },
      { x: 7.5, y: 7.5 },
      { x: 6.5, y: 5.5 }
    ]
  }
];

function getMapTile(gx, gy) {
  if (gx < 0 || gy < 0 || gx >= MAP_W || gy >= MAP_H) return 1;
  return DUST2_GRID[gy][gx];
}

function isCrateTile(t) {
  return t === 2 || t === 7;
}

function isWallAt(x, y) {
  return getMapTile(Math.floor(x), Math.floor(y)) > 0;
}

function getSiteAt(x, y, pad = 0.25) {
  if (Math.hypot(x - SITE_A.x, y - SITE_A.y) <= SITE_A.r + pad) return SITE_A;
  if (Math.hypot(x - SITE_B.x, y - SITE_B.y) <= SITE_B.r + pad) return SITE_B;
  return null;
}

// =========================================================================
// 1B. AUTHENTIC MULTI-ELEVATION CS 1.6 `de_dust2` TERRAIN, SURFACES & ROOFS
//     World elevation units [-0.46 .. +0.56]:
//       • T-Spawn Plateau (+0.56) -> Suicide / T-Ramp -> Mid (+0.04) & Long Doors (+0.22)
//       • Sunken Pit (-0.46) -> Smooth Ramp up to Long A (+0.10) -> A-Ramp -> A-Site (+0.46)
//       • Catwalk (+0.26) -> Stairs -> Short A (+0.44) overlooking CT-Spawn (-0.22)
//       • CT-Spawn (-0.22) -> CT->A Ramp (+0.46) & CT-Mid -> B-Site (+0.26) / B-Plat (+0.34)
//       • Upper B Tunnels (+0.22) -> Lower B Stairs -> Lower B (-0.08) -> Mid (+0.04)
// =========================================================================
function getElevationAt(x, y) {
  // A. South Wing: T-Spawn Plateau (+0.56), T-Ramp, Outside Tunnels, Suicide & Long Doors House
  if (y >= 22.8 && x <= 29.2) {
    const tPlateau = smoothstep(23.5, 29.8, y);
    if (x <= 23.8) {
      const rimZ = lerp(0.22, 0.04, smoothstep(5.5, 12.2, x));
      const plateauWeight = lerp(0.55, 1.0, smoothstep(5.0, 12.0, x));
      const baseSouth = lerp(rimZ, 0.56, tPlateau * plateauWeight);
      const longDoorBlend = smoothstep(21.2, 23.8, x) * (1 - smoothstep(28.0, 30.2, y));
      return lerp(baseSouth, 0.22, longDoorBlend);
    }
    // Long Doors House (23.8..29.2, y >= 22.8)
    const zDoors = lerp(0.22, 0.34, smoothstep(26.2, 28.8, y));
    const northExit = smoothstep(24.6, 22.8, y);
    return lerp(zDoors, 0.08, northExit);
  }

  // B. East Wing: Raised A-Site (+0.46), A-Ramp, Cross, Long A (+0.10), Long Corner & Sunken Pit (-0.46)
  if (x >= 25.0) {
    if (y <= 7.5) return 0.46;
    if (y <= 12.6) {
      const rampT = smoothstep(12.6, 7.5, y);
      const crossDip = (1 - smoothstep(25.0, 28.8, x)) * smoothstep(7.2, 9.2, y) * (1 - smoothstep(9.5, 11.2, y));
      return lerp(lerp(0.10, 0.46, rampT), 0.30, crossDip * 0.4);
    }
    if (y <= 20.0) return 0.10;
    // Pit ramp & deep sunken Pit (x >= 29.5, y >= 20.0), while Long Doors Apron (x < 29.5) stays near +0.08!
    const pitEast = smoothstep(28.2, 30.2, x);
    const pitDepth = lerp(0.10, -0.46, smoothstep(20.0, 25.2, y));
    return lerp(0.08, pitDepth, pitEast);
  }

  // C. Elevated Catwalk (+0.26) -> Stairs -> Short A (+0.44)
  if ((x >= 18.2 && y >= 13.4 && y <= 16.0) || (x >= 21.8 && y >= 7.8 && y <= 14.5)) {
    const tCat = smoothstep(18.2, 22.0, x);
    const zCat = lerp(0.04, 0.28, tCat);
    const tStairs = smoothstep(14.8, 10.4, y) * smoothstep(20.6, 22.4, x);
    const zShort = lerp(zCat, 0.44, tStairs);
    const zCtaBridge = lerp(-0.22, 0.46, smoothstep(19.0, 25.2, x));
    const bridgeBlend = (1 - smoothstep(7.6, 9.8, y)) * (1 - smoothstep(23.8, 25.0, x));
    const zJoined = lerp(zShort, Math.max(zCtaBridge, 0.22), bridgeBlend * 0.65);
    const tA = smoothstep(9.2, 7.8, y) * smoothstep(22.4, 25.0, x);
    return lerp(zJoined, 0.46, tA);
  }

  // D. North Wing: CT-Spawn (-0.22), CT->A Ramp, CT-Mid, B-Site (+0.26) & Raised B-Plat (+0.34)
  if (y <= 11.2) {
    if (x <= 9.8) {
      const bPlat = (1 - smoothstep(3.8, 5.2, x)) * (1 - smoothstep(7.2, 9.0, y));
      const bSouth = smoothstep(9.2, 11.2, y);
      return lerp(lerp(0.26, 0.35, bPlat), 0.22, bSouth);
    }
    if (x <= 13.6) {
      const tB = smoothstep(13.6, 9.8, x);
      const ctBase = lerp(-0.18, -0.04, smoothstep(6.2, 11.0, y));
      return lerp(ctBase, 0.26, tB);
    }
    if (x >= 19.0) {
      const tCta = smoothstep(19.0, 25.2, x);
      const zCta = lerp(-0.22, 0.46, tCta);
      const shortJoin = smoothstep(6.4, 8.2, y) * smoothstep(21.4, 23.8, x);
      return lerp(zCta, 0.40, shortJoin * 0.5);
    }
    return lerp(-0.22, -0.04, smoothstep(6.8, 11.2, y));
  }

  // E. B Tunnels: Upper B (+0.22) -> Lower B Stairs -> Lower B (-0.08) -> Mid (+0.04)
  if (x <= 15.0) {
    if (x <= 6.5) return 0.22;
    if (x <= 11.2) return lerp(0.22, -0.08, smoothstep(6.5, 10.8, x));
    return lerp(-0.08, 0.04, smoothstep(11.4, 15.0, x));
  }

  // F. Central Mid / X-Box (+0.04)
  return lerp(-0.04, 0.04, smoothstep(10.8, 12.8, y));
}

function getCeilingZone(x, y) {
  // 1 = CT Spawn iconic slatted wooden beam overpass!
  if (x >= 18.0 && x <= 22.2 && y >= 4.0 && y <= 8.6) return 1;
  // 2 = Upper & Lower B Tunnels dark vaulted stone ceiling!
  if (x <= 6.6 && y >= 10.8 && y <= 24.4) return 2;
  if (x > 6.6 && x <= 14.8 && y >= 14.4 && y <= 18.2) return 2;
  // 3 = Long Doors House shaded interior roof!
  if (x >= 24.2 && x <= 28.9 && y >= 23.2 && y <= 28.9) return 3;
  return 0;
}

function isTunnelZone(x, y) {
  return getCeilingZone(x, y) === 2;
}

function getSurfaceType(x, y) {
  // 4 = Painted red bombsite boundary ring on A-Site & B-Site floors!
  const dA = Math.hypot(x - SITE_A.x, y - SITE_A.y);
  const dB = Math.hypot(x - SITE_B.x, y - SITE_B.y);
  if ((dA > 1.92 && dA < 2.38 && y >= 2.2 && y <= 7.8) || (dB > 1.92 && dB < 2.38 && x >= 2.2 && x <= 9.6)) {
    return 4;
  }
  // 1 = Cool Tunnel Limestone Floor
  if (isTunnelZone(x, y)) return 1;
  // 3 = Stairways & Ramps (Catwalk Stairs, Lower B Stairs, A-Ramp, T-Ramp)
  if (
    (x >= 21.8 && x <= 24.8 && y >= 10.6 && y <= 14.4) ||
    (x >= 6.8 && x <= 10.6 && y >= 14.8 && y <= 17.8) ||
    (x >= 29.8 && x <= 33.8 && y >= 7.6 && y <= 11.4) ||
    (x >= 2.4 && x <= 9.8 && y >= 28.2 && y <= 31.2)
  ) {
    return 3;
  }
  // 2 = Iconic Grey Concrete/Stone Deck (A-Site Plat, Short/Catwalk, B-Plat)
  if (
    (x >= 25.0 && x <= 31.8 && y >= 2.6 && y <= 7.6) ||
    (x >= 19.0 && x <= 24.8 && y >= 7.4 && y <= 15.8) ||
    (x >= 2.0 && x <= 4.9 && y >= 2.2 && y <= 8.2)
  ) {
    return 2;
  }
  // 0 = Sun-baked Moroccan Desert Sand
  return 0;
}

// Pre-baked 144×144 sub-tile LUTs for O(1) 60fps raycaster terrain, surface & ceiling sampling!
const ELEV_SUB = 4;
const ELEV_LUT_W = MAP_W * ELEV_SUB;
const ELEV_LUT_H = MAP_H * ELEV_SUB;
const ELEV_LUT = new Float32Array(ELEV_LUT_W * ELEV_LUT_H);
const SURF_LUT = new Uint8Array(ELEV_LUT_W * ELEV_LUT_H);
const CEIL_LUT = new Uint8Array(ELEV_LUT_W * ELEV_LUT_H);
for (let ey = 0; ey < ELEV_LUT_H; ey++) {
  const wy = (ey + 0.5) / ELEV_SUB;
  for (let ex = 0; ex < ELEV_LUT_W; ex++) {
    const wx = (ex + 0.5) / ELEV_SUB;
    const idx = ey * ELEV_LUT_W + ex;
    ELEV_LUT[idx] = getElevationAt(wx, wy);
    SURF_LUT[idx] = getSurfaceType(wx, wy);
    CEIL_LUT[idx] = getCeilingZone(wx, wy);
  }
}

function sampleElev(x, y) {
  const ix = clamp((x * ELEV_SUB) | 0, 0, ELEV_LUT_W - 1);
  const iy = clamp((y * ELEV_SUB) | 0, 0, ELEV_LUT_H - 1);
  return ELEV_LUT[iy * ELEV_LUT_W + ix];
}

function sampleSurf(x, y) {
  const ix = clamp((x * ELEV_SUB) | 0, 0, ELEV_LUT_W - 1);
  const iy = clamp((y * ELEV_SUB) | 0, 0, ELEV_LUT_H - 1);
  return SURF_LUT[iy * ELEV_LUT_W + ix];
}

function sampleCeil(x, y) {
  const ix = clamp((x * ELEV_SUB) | 0, 0, ELEV_LUT_W - 1);
  const iy = clamp((y * ELEV_SUB) | 0, 0, ELEV_LUT_H - 1);
  return CEIL_LUT[iy * ELEV_LUT_W + ix];
}

// Pre-baked elevation & distance-haze color tables (zero per-frame string allocation!)
const FLOOR_ELEV_BINS = 13;
const FLOOR_DIST_BINS = 8;
const FLOOR_SAND_COLS = new Array(FLOOR_ELEV_BINS * FLOOR_DIST_BINS);
const FLOOR_TUN_COLS = new Array(FLOOR_ELEV_BINS * FLOOR_DIST_BINS);
const FLOOR_CONC_COLS = new Array(FLOOR_ELEV_BINS * FLOOR_DIST_BINS);
const FLOOR_SITE_RED_COLS = new Array(FLOOR_DIST_BINS);
const RISER_FACE_COLS = new Array(FLOOR_DIST_BINS);
const RISER_LIP_COLS = new Array(FLOOR_DIST_BINS);
const RISER_DARK_COLS = new Array(FLOOR_DIST_BINS);
const RAMP_TREAD_COLS = new Array(FLOOR_DIST_BINS);
const CEIL_WOOD_DARK = new Array(FLOOR_DIST_BINS);
const CEIL_WOOD_LITE = new Array(FLOOR_DIST_BINS);
const CEIL_TUN_DARK = new Array(FLOOR_DIST_BINS);
const CEIL_TUN_LITE = new Array(FLOOR_DIST_BINS);
const CEIL_HOUSE_COL = new Array(FLOOR_DIST_BINS);

(function buildTerrainPalettes() {
  const toHex = (r, g, b) =>
    `#${clamp(Math.round(r), 0, 255).toString(16).padStart(2, '0')}${clamp(Math.round(g), 0, 255)
      .toString(16)
      .padStart(2, '0')}${clamp(Math.round(b), 0, 255).toString(16).padStart(2, '0')}`;
  const hazeR = 228;
  const hazeG = 203;
  const hazeB = 160;
  for (let db = 0; db < FLOOR_DIST_BINS; db++) {
    const fog = clamp((db / (FLOOR_DIST_BINS - 1)) * 0.42, 0, 0.42);
    RISER_FACE_COLS[db] = toHex(lerp(144, hazeR, fog), lerp(108, hazeG, fog), lerp(66, hazeB, fog));
    RISER_LIP_COLS[db] = toHex(lerp(240, hazeR, fog * 0.65), lerp(218, hazeG, fog * 0.65), lerp(172, hazeB, fog * 0.65));
    RISER_DARK_COLS[db] = toHex(lerp(76, hazeR, fog), lerp(56, hazeG, fog), lerp(34, hazeB, fog));
    RAMP_TREAD_COLS[db] = toHex(lerp(168, hazeR, fog), lerp(136, hazeG, fog), lerp(94, hazeB, fog));
    FLOOR_SITE_RED_COLS[db] = toHex(lerp(186, hazeR, fog * 0.7), lerp(54, hazeG, fog * 0.7), lerp(44, hazeB, fog * 0.7));

    // CT Spawn wooden beams, vaulted tunnel ceiling & Long House ceiling
    CEIL_WOOD_DARK[db] = toHex(lerp(66, 128, fog * 0.6), lerp(44, 100, fog * 0.6), lerp(24, 70, fog * 0.6));
    CEIL_WOOD_LITE[db] = toHex(lerp(116, 168, fog * 0.6), lerp(82, 134, fog * 0.6), lerp(48, 96, fog * 0.6));
    CEIL_TUN_DARK[db] = toHex(lerp(34, 86, fog * 0.55), lerp(36, 84, fog * 0.55), lerp(42, 82, fog * 0.55));
    CEIL_TUN_LITE[db] = toHex(lerp(56, 108, fog * 0.55), lerp(58, 104, fog * 0.55), lerp(62, 98, fog * 0.55));
    CEIL_HOUSE_COL[db] = toHex(lerp(82, 148, fog * 0.6), lerp(64, 122, fog * 0.6), lerp(44, 92, fog * 0.6));

    for (let eb = 0; eb < FLOOR_ELEV_BINS; eb++) {
      const tElev = eb / (FLOOR_ELEV_BINS - 1);
      // Warm sunlit Moroccan sand
      let sr;
      let sg;
      let sb;
      if (tElev < 0.45) {
        const k = tElev / 0.45;
        sr = lerp(118, 198, k);
        sg = lerp(102, 166, k);
        sb = lerp(84, 118, k);
      } else {
        const k = (tElev - 0.45) / 0.55;
        sr = lerp(198, 232, k);
        sg = lerp(166, 200, k);
        sb = lerp(118, 148, k);
      }
      FLOOR_SAND_COLS[eb * FLOOR_DIST_BINS + db] = toHex(lerp(sr, hazeR, fog), lerp(sg, hazeG, fog), lerp(sb, hazeB, fog));

      // Cool shaded B-Tunnels limestone floor
      const tr = lerp(86, 138, tElev);
      const tg = lerp(88, 134, tElev);
      const tb = lerp(94, 126, tElev);
      FLOOR_TUN_COLS[eb * FLOOR_DIST_BINS + db] = toHex(
        lerp(tr, 142, fog * 0.6),
        lerp(tg, 136, fog * 0.6),
        lerp(tb, 124, fog * 0.6)
      );

      // Authentic A-Site / Catwalk / B-Plat weathered grey-sand concrete slabs!
      const cr = lerp(138, 198, tElev);
      const cg = lerp(132, 188, tElev);
      const cb = lerp(120, 166, tElev);
      FLOOR_CONC_COLS[eb * FLOOR_DIST_BINS + db] = toHex(
        lerp(cr, hazeR, fog * 0.85),
        lerp(cg, hazeG, fog * 0.85),
        lerp(cb, hazeB, fog * 0.85)
      );
    }
  }
})();

function pickFloorColor(z, dist, surfType) {
  const db = clamp(Math.floor(dist / 3.4), 0, FLOOR_DIST_BINS - 1);
  if (surfType === 4) return FLOOR_SITE_RED_COLS[db];
  const eb = clamp(Math.round(((z + 0.48) / 1.06) * (FLOOR_ELEV_BINS - 1)), 0, FLOOR_ELEV_BINS - 1);
  if (surfType === 1) return FLOOR_TUN_COLS[eb * FLOOR_DIST_BINS + db];
  if (surfType === 2) return FLOOR_CONC_COLS[eb * FLOOR_DIST_BINS + db];
  return FLOOR_SAND_COLS[eb * FLOOR_DIST_BINS + db];
}

function getMapCallout(x, y) {
  if (x >= 28.5 && y <= 3.8) return '📍 A-SITE / GOOSE';
  if (x >= 23.0 && x < 26.2 && y <= 4.2) return '📍 A-SITE / NINJA';
  if (x >= 24.8 && y <= 7.8) return '📍 A-SITE';
  if (x >= 24.8 && y > 7.8 && y <= 11.2) return '📍 CROSS / A-RAMP';
  if (x <= 4.9 && y <= 8.2) return '📍 B-PLAT';
  if (x <= 10.6 && y <= 11.0) return '📍 B-SITE';
  if (x >= 17.0 && x <= 22.8 && y <= 8.8) return '📍 CT SPAWN';
  if (x >= 14.5 && x <= 19.2 && y >= 10.2 && y <= 12.6) return '📍 MID DOORS';
  if (x > 10.5 && x < 17.5 && y < 10.6) return '📍 CT MID';
  if (x >= 21.8 && x <= 25.0 && y >= 10.5 && y <= 14.2) return '📍 SHORT STAIRS';
  if (x >= 18.5 && x < 25.0 && y >= 7.5 && y <= 16.0) return '📍 CATWALK / SHORT A';
  if (x >= 29.4 && y >= 22.6) return '📍 PIT';
  if (x >= 24.0 && x <= 29.2 && y >= 22.8 && y <= 29.2) return '📍 LONG DOORS';
  if (x >= 24.0 && x <= 29.2 && y >= 18.8 && y < 22.8) return '📍 LONG CORNER / BLUE';
  if (x >= 28.5 && y > 11.2 && y < 22.6) return '📍 LONG A';
  if (x >= 6.5 && x <= 14.8 && y >= 14.4 && y <= 18.2) return '📍 LOWER TUNNELS';
  if (x <= 6.6 && y > 10.8 && y <= 24.6) return '📍 UPPER B TUNNELS';
  if (x >= 10.8 && x <= 23.2 && y >= 30.8) return '📍 T SPAWN';
  if (x >= 15.0 && x <= 18.8 && y >= 25.5 && y < 30.8) return '📍 SUICIDE';
  if (x >= 19.2 && x <= 24.2 && y >= 25.0 && y < 30.8) return '📍 OUTSIDE LONG';
  if (x <= 13.8 && y > 24.5 && y < 28.5) return '📍 OUTSIDE TUNNELS';
  if (x <= 13.8 && y >= 28.5) return '📍 T RAMP';
  if (x >= 14.5 && x <= 19.5 && y > 12.4 && y < 19.5) return '📍 MID / XBOX';
  if (x >= 11.0 && x <= 21.5 && y >= 19.5 && y < 26.2) return '📍 TOP MID';
  return '📍 DE_DUST2';
}

// Fast 36×36 BFS pathfinder so AI operatives NEVER snag on crates or doors!
function computeBfsNextTarget(sx, sy, tx, ty) {
  const startX = clamp(Math.floor(sx), 1, MAP_W - 2);
  const startY = clamp(Math.floor(sy), 1, MAP_H - 2);
  let goalX = clamp(Math.floor(tx), 1, MAP_W - 2);
  let goalY = clamp(Math.floor(ty), 1, MAP_H - 2);

  if (DUST2_GRID[goalY][goalX] !== 0) {
    let bestGx = goalX;
    let bestGy = goalY;
    let bestDist = 999;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = clamp(goalX + dx, 1, MAP_W - 2);
        const ny = clamp(goalY + dy, 1, MAP_H - 2);
        if (DUST2_GRID[ny][nx] === 0) {
          const d = dx * dx + dy * dy;
          if (d < bestDist) {
            bestDist = d;
            bestGx = nx;
            bestGy = ny;
          }
        }
      }
    }
    goalX = bestGx;
    goalY = bestGy;
  }

  if (startX === goalX && startY === goalY) return { x: tx, y: ty };

  const total = MAP_W * MAP_H;
  const visited = new Uint8Array(total);
  const parent = new Int16Array(total);
  parent.fill(-1);
  const queue = new Int16Array(total);
  let head = 0;
  let tail = 0;

  const sIdx = startY * MAP_W + startX;
  const gIdx = goalY * MAP_W + goalX;
  visited[sIdx] = 1;
  queue[tail++] = sIdx;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  let found = false;
  while (head < tail) {
    const cur = queue[head++];
    if (cur === gIdx) {
      found = true;
      break;
    }
    const cx = cur % MAP_W;
    const cy = (cur / MAP_W) | 0;
    for (let d = 0; d < 4; d++) {
      const nx = cx + dirs[d][0];
      const ny = cy + dirs[d][1];
      if (nx <= 0 || ny <= 0 || nx >= MAP_W - 1 || ny >= MAP_H - 1) continue;
      if (DUST2_GRID[ny][nx] !== 0) continue;
      const nIdx = ny * MAP_W + nx;
      if (visited[nIdx]) continue;
      visited[nIdx] = 1;
      parent[nIdx] = cur;
      queue[tail++] = nIdx;
    }
  }

  if (!found) return { x: tx, y: ty };

  const chain = [];
  let node = gIdx;
  while (node !== -1 && node !== sIdx) {
    chain.push(node);
    node = parent[node];
  }
  if (chain.length === 0) return { x: tx, y: ty };
  let pickIdx = chain[chain.length - 1];
  if (chain.length >= 2) {
    const n1 = chain[chain.length - 1];
    const n2 = chain[chain.length - 2];
    const x1 = n1 % MAP_W;
    const y1 = (n1 / MAP_W) | 0;
    const x2 = n2 % MAP_W;
    const y2 = (n2 / MAP_W) | 0;
    const isStraight = x2 === startX || y2 === startY;
    const diagClear =
      !isStraight &&
      DUST2_GRID[startY][x2] === 0 &&
      DUST2_GRID[y2][startX] === 0 &&
      DUST2_GRID[y1][x2] === 0 &&
      DUST2_GRID[y2][x1] === 0;
    if (isStraight || diagClear) {
      pickIdx = n2;
    }
  }
  return {
    x: (pickIdx % MAP_W) + 0.5,
    y: ((pickIdx / MAP_W) | 0) + 0.5
  };
}

// =========================================================================
// 2. CLASSIC CS 1.6 WEAPON ARSENAL DEFINITIONS
// =========================================================================
const WEAPONS = [
  {
    id: 'm4a1',
    name: 'M4A1-S',
    short: 'M4A1',
    mag: 30,
    reserve: 90,
    fireRate: 0.105,
    reloadTime: 1.55,
    dmg: 30,
    headMult: 2.75,
    recoil: 0.048,
    spread: 0.007,
    moveSpread: 0.074,
    sprayClimb: 0.095,
    spraySway: 0.036,
    camKick: 0.0095,
    bloomStep: 0.028,
    auto: true,
    scopeZoom: 1.32,
    sniperScope: false,
    accent: '#38bdf8'
  },
  {
    id: 'ak47',
    name: 'AK-47',
    short: 'AK47',
    mag: 30,
    reserve: 90,
    fireRate: 0.125,
    reloadTime: 1.7,
    dmg: 38,
    headMult: 2.95,
    recoil: 0.078,
    spread: 0.009,
    moveSpread: 0.098,
    sprayClimb: 0.145,
    spraySway: 0.058,
    camKick: 0.0155,
    bloomStep: 0.042,
    auto: true,
    scopeZoom: 1.3,
    sniperScope: false,
    accent: '#f59e0b'
  },
  {
    id: 'awp',
    name: 'AWP SNIPER',
    short: 'AWP',
    mag: 10,
    reserve: 30,
    fireRate: 1.12,
    reloadTime: 2.05,
    dmg: 138,
    headMult: 2.1,
    recoil: 0.16,
    spread: 0.0025,
    moveSpread: 0.165,
    unscopedSpread: 0.135,
    sprayClimb: 0.045,
    spraySway: 0.012,
    camKick: 0.042,
    bloomStep: 0.095,
    auto: false,
    scopeZoom: 2.45,
    sniperScope: true,
    accent: '#4ade80'
  },
  {
    id: 'deagle',
    name: 'DESERT EAGLE',
    short: 'DEAG',
    mag: 7,
    reserve: 35,
    fireRate: 0.28,
    reloadTime: 1.4,
    dmg: 52,
    headMult: 2.75,
    recoil: 0.115,
    spread: 0.010,
    moveSpread: 0.092,
    sprayClimb: 0.115,
    spraySway: 0.044,
    camKick: 0.026,
    bloomStep: 0.068,
    auto: false,
    scopeZoom: 1.36,
    sniperScope: false,
    accent: '#fde047'
  }
];

// =========================================================================
// 3. PRE-BAKED PROCEDURAL 128×128 CS 1.6 `de_dust2` TEXTURES & TERRAIN RADAR
// =========================================================================
const TEX_SIZE = 128;
let cachedTextures = null;
let cachedRadarBg = null;

function makeOffscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function buildDust2Textures() {
  if (cachedTextures) return cachedTextures;
  const tex = {};

  // Helper: authentic weathered Moroccan sandstone stucco & Ashlar stone blocks (128x128)
  function paintSandstoneBase(g, coolStone = false) {
    const grad = g.createLinearGradient(0, 0, 0, TEX_SIZE);
    if (coolStone) {
      grad.addColorStop(0, '#9c9689');
      grad.addColorStop(0.5, '#7e796e');
      grad.addColorStop(1, '#5d5950');
    } else {
      grad.addColorStop(0, '#e6cea1');
      grad.addColorStop(0.48, '#d4b37e');
      grad.addColorStop(0.84, '#b9935e');
      grad.addColorStop(1, '#987243');
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

    // Carved stone cornice molding at top & weathered desert plinth at bottom
    g.fillStyle = coolStone ? '#4d4a44' : '#8f6a3d';
    g.fillRect(0, 0, TEX_SIZE, 10);
    g.fillStyle = coolStone ? '#b8b2a4' : '#f1ddb4';
    g.fillRect(0, 10, TEX_SIZE, 3);
    g.fillStyle = coolStone ? '#44413c' : '#7b5831';
    g.fillRect(0, TEX_SIZE - 16, TEX_SIZE, 16);
    g.fillStyle = coolStone ? 'rgba(20,20,24,0.34)' : 'rgba(62,40,16,0.28)';
    g.fillRect(0, TEX_SIZE - 18, TEX_SIZE, 2);

    // Ashlar masonry courses + staggered vertical mortar joints
    const courseH = 16;
    for (let row = 0; row < 6; row++) {
      const ry = 14 + row * courseH;
      g.fillStyle = coolStone ? 'rgba(28,28,32,0.34)' : 'rgba(94,64,30,0.24)';
      g.fillRect(0, ry, TEX_SIZE, 1.5);
      const offset = (row % 2) * 22;
      for (let bx = offset - 44; bx < TEX_SIZE; bx += 44) {
        const shade = ((row * 7 + bx) % 5) - 2;
        g.fillStyle = shade > 0 ? 'rgba(255,246,224,0.09)' : 'rgba(64,42,16,0.08)';
        g.fillRect(bx + 1, ry + 1.5, 42, courseH - 2);
        g.fillStyle = coolStone ? 'rgba(28,28,32,0.34)' : 'rgba(94,64,30,0.26)';
        g.fillRect(bx, ry, 1.5, courseH);
      }
    }

    // Authentic peeled-plaster stucco patches (signature Dust2 texture feel!)
    const patches = [
      [16, 26, 42, 24],
      [72, 48, 44, 30],
      [12, 76, 52, 24],
      [66, 18, 36, 18]
    ];
    patches.forEach(([px, py, pw, ph], pi) => {
      g.fillStyle = coolStone
        ? pi % 2 === 0
          ? 'rgba(196,190,176,0.12)'
          : 'rgba(34,34,38,0.14)'
        : pi % 2 === 0
        ? 'rgba(248,232,196,0.18)'
        : 'rgba(128,88,44,0.13)';
      g.beginPath();
      g.roundRect(px, py, pw, ph, 6);
      g.fill();
    });

    // Fine deterministic sun-baked sand & plaster grain (zero flicker)
    for (let i = 0; i < 240; i++) {
      const px = (i * 53 + 17) % TEX_SIZE;
      const py = (i * 89 + 11) % TEX_SIZE;
      g.fillStyle = i % 3 === 0 ? 'rgba(255,248,228,0.13)' : 'rgba(58,38,16,0.13)';
      g.fillRect(px, py, (i % 2) + 1, 1);
    }
  }

  // Tile 1: Classic Weathered Moroccan Sandstone Wall
  {
    const c = makeOffscreen(TEX_SIZE, TEX_SIZE);
    const g = c.getContext('2d');
    paintSandstoneBase(g, false);
    // Subtle recessed Moroccan blind arch + sunlit highlight edge
    g.strokeStyle = 'rgba(104, 68, 28, 0.34)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(TEX_SIZE * 0.5, 50, 28, Math.PI, 0);
    g.lineTo(TEX_SIZE * 0.5 + 28, 96);
    g.moveTo(TEX_SIZE * 0.5 - 28, 50);
    g.lineTo(TEX_SIZE * 0.5 - 28, 96);
    g.stroke();
    g.strokeStyle = 'rgba(255, 244, 214, 0.22)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(TEX_SIZE * 0.5, 51, 26, Math.PI, 0);
    g.stroke();
    tex[1] = c;
  }

  // Tile 2: Iconic CS 1.6 Stenciled Wooden Military Cargo Crate
  {
    const c = makeOffscreen(TEX_SIZE, TEX_SIZE);
    const g = c.getContext('2d');
    g.fillStyle = '#a46c34';
    g.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

    // Horizontal weathered wood slats with fine wood grain
    for (let py = 0; py < TEX_SIZE; py += 16) {
      g.fillStyle = (py / 16) % 2 === 0 ? '#b67c40' : '#9b632c';
      g.fillRect(0, py, TEX_SIZE, 14);
      g.fillStyle = 'rgba(255, 232, 186, 0.1)';
      g.fillRect(0, py + 2, TEX_SIZE, 2);
      g.fillStyle = '#533010';
      g.fillRect(0, py + 14, TEX_SIZE, 2);
    }
    for (let i = 0; i < 90; i++) {
      const gx = (i * 41) % TEX_SIZE;
      const gy = (i * 29) % TEX_SIZE;
      g.fillStyle = i % 2 === 0 ? 'rgba(66,38,12,0.16)' : 'rgba(235,192,130,0.12)';
      g.fillRect(gx, gy, 14, 1);
    }

    // Heavy diagonal X-brace timber beams
    g.strokeStyle = '#6f4218';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(10, 10);
    g.lineTo(TEX_SIZE - 10, TEX_SIZE - 10);
    g.moveTo(TEX_SIZE - 10, 10);
    g.lineTo(10, TEX_SIZE - 10);
    g.stroke();
    g.strokeStyle = '#c58c4d';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(10, 10);
    g.lineTo(TEX_SIZE - 10, TEX_SIZE - 10);
    g.moveTo(TEX_SIZE - 10, 10);
    g.lineTo(10, TEX_SIZE - 10);
    g.stroke();

    // Heavy outer timber frame + steel corner brackets & rivets
    g.strokeStyle = '#5e3612';
    g.lineWidth = 14;
    g.strokeRect(7, 7, TEX_SIZE - 14, TEX_SIZE - 14);
    g.strokeStyle = '#d39c5e';
    g.lineWidth = 2;
    g.strokeRect(13, 13, TEX_SIZE - 26, TEX_SIZE - 26);

    // Subtle military stencil markings on upper plank
    g.fillStyle = 'rgba(32, 22, 12, 0.45)';
    g.font = '900 10px monospace';
    g.textAlign = 'center';
    g.fillText('D2-CRG-04', TEX_SIZE * 0.5, 25);

    const corners = [
      [4, 4],
      [TEX_SIZE - 18, 4],
      [4, TEX_SIZE - 18],
      [TEX_SIZE - 18, TEX_SIZE - 18]
    ];
    corners.forEach(([bx, by]) => {
      g.fillStyle = '#30343a';
      g.fillRect(bx, by, 14, 14);
      g.fillStyle = '#7b838e';
      g.fillRect(bx + 2, by + 2, 3, 3);
      g.fillRect(bx + 9, by + 9, 3, 3);
    });
    tex[2] = c;
  }

  // Tile 3: Iconic Dust2 Olive-Green/Brown Weathered Double Doors
  {
    const c = makeOffscreen(TEX_SIZE, TEX_SIZE);
    const g = c.getContext('2d');
    const dg = g.createLinearGradient(0, 0, 0, TEX_SIZE);
    dg.addColorStop(0, '#6c6648');
    dg.addColorStop(0.5, '#555038');
    dg.addColorStop(1, '#3e3a28');
    g.fillStyle = dg;
    g.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

    // Vertical wooden door planks
    for (let x = 0; x < TEX_SIZE; x += 14) {
      g.fillStyle = (x / 14) % 2 === 0 ? 'rgba(255,244,208,0.07)' : 'rgba(18,16,10,0.14)';
      g.fillRect(x, 0, 12, TEX_SIZE);
      g.fillStyle = '#252115';
      g.fillRect(x + 12, 0, 2, TEX_SIZE);
    }

    // Center double-door vertical seam + shadowed door frame
    g.fillStyle = '#15120b';
    g.fillRect(TEX_SIZE * 0.5 - 2, 0, 4, TEX_SIZE);
    g.strokeStyle = '#2b2618';
    g.lineWidth = 6;
    g.strokeRect(3, 3, TEX_SIZE - 6, TEX_SIZE - 6);

    // Three rusted iron horizontal strap-hinge bars + bolts
    [22, 62, 100].forEach((hy) => {
      g.fillStyle = '#2d3138';
      g.fillRect(0, hy, TEX_SIZE, 9);
      g.fillStyle = '#6c737d';
      g.fillRect(0, hy, TEX_SIZE, 2);
      g.fillStyle = 'rgba(146, 78, 34, 0.35)';
      g.fillRect(8, hy + 4, TEX_SIZE - 16, 4);
      for (let rx = 10; rx < TEX_SIZE; rx += 18) {
        g.fillStyle = '#111316';
        g.beginPath();
        g.arc(rx, hy + 4.5, 2.2, 0, Math.PI * 2);
        g.fill();
      }
    });

    // Iron door pulls
    g.fillStyle = '#94a3b8';
    g.fillRect(TEX_SIZE * 0.5 - 14, 56, 6, 18);
    g.fillRect(TEX_SIZE * 0.5 + 8, 56, 6, 18);
    tex[3] = c;
  }

  // Tile 4 & Tile 5: Bombsite A & B Spray-Painted Red Graffiti Sandstone Walls!
  [
    [4, 'A', 'SITE A →', 1],
    [5, 'B', '← SITE B', -1]
  ].forEach(([tileId, letter, subTxt, dir]) => {
    const c = makeOffscreen(TEX_SIZE, TEX_SIZE);
    const g = c.getContext('2d');
    paintSandstoneBase(g, false);

    // Aerosol red overspray haze
    const rg = g.createRadialGradient(64, 58, 8, 64, 58, 46);
    rg.addColorStop(0, 'rgba(220, 38, 38, 0.34)');
    rg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

    // Red spray-paint directional arrow
    g.strokeStyle = '#dc2626';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    if (dir > 0) {
      g.moveTo(22, 102);
      g.lineTo(104, 102);
      g.lineTo(86, 90);
      g.moveTo(104, 102);
      g.lineTo(86, 112);
    } else {
      g.moveTo(106, 102);
      g.lineTo(24, 102);
      g.lineTo(42, 90);
      g.moveTo(24, 102);
      g.lineTo(42, 112);
    }
    g.stroke();

    // Bold spray-painted letter A / B + subtle paint drips
    g.font = '900 66px "Plus Jakarta Sans", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 6;
    g.strokeStyle = 'rgba(69, 10, 10, 0.78)';
    g.strokeText(letter, 64, 58);
    g.fillStyle = '#e11d48';
    g.fillText(letter, 64, 58);

    // Spray-paint drips beneath letter
    g.fillStyle = '#be123c';
    g.fillRect(50, 82, 3, 12);
    g.fillRect(76, 80, 2.5, 16);

    g.fillStyle = '#7f1d1d';
    g.font = '900 13px "Plus Jakarta Sans", sans-serif';
    g.fillText(subTxt, 64, 22);
    tex[tileId] = c;
  });

  // Tile 6: B Tunnels Shaded Cool Limestone Arch Wall
  {
    const c = makeOffscreen(TEX_SIZE, TEX_SIZE);
    const g = c.getContext('2d');
    paintSandstoneBase(g, true);
    // Dark vaulted tunnel arch top shadow + stone pillar ribs
    const vg = g.createLinearGradient(0, 0, 0, 32);
    vg.addColorStop(0, 'rgba(12, 14, 20, 0.62)');
    vg.addColorStop(1, 'rgba(12, 14, 20, 0)');
    g.fillStyle = vg;
    g.fillRect(0, 0, TEX_SIZE, 32);
    g.fillStyle = 'rgba(20, 24, 32, 0.34)';
    g.fillRect(0, 0, 9, TEX_SIZE);
    g.fillRect(TEX_SIZE - 9, 0, 9, TEX_SIZE);
    g.fillStyle = 'rgba(200, 196, 184, 0.14)';
    g.fillRect(9, 0, 2, TEX_SIZE);
    g.fillRect(TEX_SIZE - 11, 0, 2, TEX_SIZE);
    tex[6] = c;
  }

  // Tile 7: Blue/Teal Steel Tactical Crate (Quad on A-Site, CT Boost, Long Blue!)
  {
    const c = makeOffscreen(TEX_SIZE, TEX_SIZE);
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, TEX_SIZE);
    bg.addColorStop(0, '#447ea0');
    bg.addColorStop(0.5, '#2f6180');
    bg.addColorStop(1, '#1e4259');
    g.fillStyle = bg;
    g.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

    // Corrugated steel vertical ribs
    for (let x = 14; x < TEX_SIZE - 14; x += 12) {
      g.fillStyle = 'rgba(224, 242, 254, 0.14)';
      g.fillRect(x, 14, 4, TEX_SIZE - 28);
      g.fillStyle = 'rgba(10, 24, 36, 0.28)';
      g.fillRect(x + 5, 14, 4, TEX_SIZE - 28);
    }

    // Steel structural frame + horizontal center band
    g.strokeStyle = '#163244';
    g.lineWidth = 12;
    g.strokeRect(6, 6, TEX_SIZE - 12, TEX_SIZE - 12);
    g.fillStyle = '#204963';
    g.fillRect(10, TEX_SIZE * 0.5 - 7, TEX_SIZE - 20, 14);
    g.strokeStyle = '#7dd3fc';
    g.globalAlpha = 0.35;
    g.lineWidth = 2;
    g.strokeRect(12, 12, TEX_SIZE - 24, TEX_SIZE - 24);
    g.globalAlpha = 1;

    // White industrial cargo stencil stripe + weathered steel latches
    g.fillStyle = 'rgba(241, 245, 249, 0.55)';
    g.fillRect(22, 22, 34, 4);
    g.fillRect(22, 29, 20, 3);
    g.fillStyle = '#0f172a';
    g.fillRect(26, TEX_SIZE * 0.5 - 10, 10, 20);
    g.fillRect(TEX_SIZE - 36, TEX_SIZE * 0.5 - 10, 10, 20);
    g.fillStyle = '#94a3b8';
    g.fillRect(28, TEX_SIZE * 0.5 - 6, 6, 12);
    g.fillRect(TEX_SIZE - 34, TEX_SIZE * 0.5 - 6, 6, 12);
    tex[7] = c;
  }

  cachedTextures = tex;
  return tex;
}

// =========================================================================
// 3B. HIGH-DETAIL CS DUST 2 TACTICAL TERRAIN RADAR (180×180, 5px/cell!)
//     Matches real CS Dust 2 terrain minimap: dark void outside buildings,
//     elevation-shaded sandstone/concrete floors, stair treads, covered
//     tunnel & overpass roofs, crisp light architectural wall rims, crates,
//     double doors, red A/B bombsite zones, green CT/T spawn zones & labels!
// =========================================================================
function buildRadarBackdrop() {
  if (cachedRadarBg) return cachedRadarBg;
  const S = 180; // Exact 5px per tile on 36×36 Dust2 grid!
  const c = makeOffscreen(S, S);
  const g = c.getContext('2d');
  const cell = S / MAP_W;

  // 1. Deep dark obsidian-umber radar background + subtle tactical grid
  g.fillStyle = '#110f0c';
  g.fillRect(0, 0, S, S);
  g.strokeStyle = 'rgba(214, 190, 148, 0.05)';
  g.lineWidth = 1;
  for (let i = 0; i <= S; i += 18) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, S);
    g.moveTo(0, i);
    g.lineTo(S, i);
    g.stroke();
  }

  // Helper: check if a solid wall cell borders any playable interior tile (0, 2, 7)
  const touchesPlayable = (gx, gy) => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx >= 0 && ny >= 0 && nx < MAP_W && ny < MAP_H) {
          const nt = DUST2_GRID[ny][nx];
          if (nt === 0 || nt === 2 || nt === 7) return true;
        }
      }
    }
    return false;
  };

  // 2. Solid architectural wall footprints (dark warm stone where adjacent to corridors)
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = DUST2_GRID[y][x];
      if (t !== 0 && !isCrateTile(t) && touchesPlayable(x, y)) {
        g.fillStyle = t === 6 ? '#24272e' : '#2b241b';
        g.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
      }
    }
  }

  // 3. Textured, elevation-shaded walkable Dust 2 terrain (Sandstone + Concrete Decks!)
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = DUST2_GRID[y][x];
      if (t !== 0 && !isCrateTile(t)) continue;
      const wx = x + 0.5;
      const wy = y + 0.5;
      const z = getElevationAt(wx, wy);
      const norm = clamp((z + 0.48) / 1.06, 0, 1);
      const surf = getSurfaceType(wx, wy);
      const ceil = getCeilingZone(wx, wy);

      let r;
      let gr;
      let b;
      if (surf === 2) {
        // Concrete/stone decks (A-Site, Short/Catwalk, B-Plat)
        r = Math.round(lerp(132, 188, norm));
        gr = Math.round(lerp(128, 182, norm));
        b = Math.round(lerp(120, 168, norm));
      } else if (ceil === 2) {
        // Cool shaded B Tunnels floor
        r = Math.round(lerp(66, 108, norm));
        gr = Math.round(lerp(70, 110, norm));
        b = Math.round(lerp(78, 114, norm));
      } else {
        // Sunlit Dust 2 sandstone terrain (golden highs, deeper ochre/slate lows like Pit & CT Spawn!)
        r = Math.round(lerp(98, 214, norm));
        gr = Math.round(lerp(90, 188, norm));
        b = Math.round(lerp(76, 142, norm));
      }
      g.fillStyle = `rgb(${r}, ${gr}, ${b})`;
      g.fillRect(x * cell, y * cell, cell + 0.4, cell + 0.4);

      // Subtle deterministic terrain texture grain
      if ((x * 7 + y * 13) % 3 === 0) {
        g.fillStyle = (x + y) % 2 === 0 ? 'rgba(255,248,225,0.1)' : 'rgba(20,16,10,0.12)';
        g.fillRect(x * cell + 1, y * cell + 1, 2, 2);
      }

      // Elevation slope shadow / sunlight contour
      if (x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1) {
        const zN = DUST2_GRID[y - 1][x] === 0 ? getElevationAt(wx, wy - 1) : z;
        const zW = DUST2_GRID[y][x - 1] === 0 ? getElevationAt(wx - 1, wy) : z;
        if (Math.abs(z - zN) > 0.08) {
          g.fillStyle = z > zN ? 'rgba(255,246,214,0.28)' : 'rgba(14,12,10,0.34)';
          g.fillRect(x * cell, y * cell, cell, 1);
        }
        if (Math.abs(z - zW) > 0.08) {
          g.fillStyle = z > zW ? 'rgba(255,246,214,0.28)' : 'rgba(14,12,10,0.34)';
          g.fillRect(x * cell, y * cell, 1, cell);
        }
      }

      // Architectural drop-shadow cast east/south by walls onto adjacent floor!
      if (y > 0 && DUST2_GRID[y - 1][x] > 0 && !isCrateTile(DUST2_GRID[y - 1][x])) {
        g.fillStyle = 'rgba(10, 8, 6, 0.36)';
        g.fillRect(x * cell, y * cell, cell, 1.8);
      }
      if (x > 0 && DUST2_GRID[y][x - 1] > 0 && !isCrateTile(DUST2_GRID[y][x - 1])) {
        g.fillStyle = 'rgba(10, 8, 6, 0.32)';
        g.fillRect(x * cell, y * cell, 1.8, cell);
      }
    }
  }

  // 4. Crisp Stair Step Stripes on Iconic Dust2 Stairs & Ramps!
  g.fillStyle = 'rgba(38, 30, 20, 0.45)';
  // Catwalk Stairs (vertical climb: horizontal stripes)
  for (let sy = 11.0; sy <= 13.8; sy += 0.45) {
    g.fillRect(22.1 * cell, sy * cell, 2.8 * cell, 1);
  }
  // Lower B Tunnels Stairs (horizontal climb: vertical stripes)
  for (let sx = 7.0; sx <= 10.2; sx += 0.48) {
    g.fillRect(sx * cell, 15.1 * cell, 1, 2.8 * cell);
  }
  // A-Ramp tread lines
  for (let sy = 7.8; sy <= 10.6; sy += 0.65) {
    g.fillRect(30.2 * cell, sy * cell, 3.6 * cell, 1);
  }
  // T-Ramp tread lines
  for (let sy = 28.4; sy <= 30.8; sy += 0.6) {
    g.fillRect(3.2 * cell, sy * cell, 6.4 * cell, 1);
  }

  // 5. Covered Roof / Tunnel Overlays (Upper/Lower B Tunnels, CT Spawn Overpass, Long House!)
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      if (DUST2_GRID[y][x] !== 0 && !isCrateTile(DUST2_GRID[y][x])) continue;
      const ceil = getCeilingZone(x + 0.5, y + 0.5);
      if (ceil === 2) {
        g.fillStyle = 'rgba(14, 18, 26, 0.42)';
        g.fillRect(x * cell, y * cell, cell, cell);
      } else if (ceil === 1) {
        // CT Spawn wooden beam overpass translucent shading + tiny rafter lines!
        g.fillStyle = 'rgba(56, 38, 22, 0.32)';
        g.fillRect(x * cell, y * cell, cell, cell);
        g.fillStyle = 'rgba(218, 176, 120, 0.22)';
        g.fillRect(x * cell, y * cell + 1.5, cell, 1);
      } else if (ceil === 3) {
        g.fillStyle = 'rgba(44, 34, 22, 0.32)';
        g.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }

  // 6. Crisp Light-Stone Architectural Wall Outline Rims (signature official CS radar look!)
  g.strokeStyle = 'rgba(196, 188, 174, 0.78)';
  g.lineWidth = 1.25;
  g.beginPath();
  for (let y = 1; y < MAP_H - 1; y++) {
    for (let x = 1; x < MAP_W - 1; x++) {
      const t = DUST2_GRID[y][x];
      if (t !== 0 && !isCrateTile(t)) continue;
      const px = x * cell;
      const py = y * cell;
      if (DUST2_GRID[y - 1][x] > 0 && !isCrateTile(DUST2_GRID[y - 1][x])) {
        g.moveTo(px, py);
        g.lineTo(px + cell, py);
      }
      if (DUST2_GRID[y + 1][x] > 0 && !isCrateTile(DUST2_GRID[y + 1][x])) {
        g.moveTo(px, py + cell);
        g.lineTo(px + cell, py + cell);
      }
      if (DUST2_GRID[y][x - 1] > 0 && !isCrateTile(DUST2_GRID[y][x - 1])) {
        g.moveTo(px, py);
        g.lineTo(px, py + cell);
      }
      if (DUST2_GRID[y][x + 1] > 0 && !isCrateTile(DUST2_GRID[y][x + 1])) {
        g.moveTo(px + cell, py);
        g.lineTo(px + cell, py + cell);
      }
    }
  }
  g.stroke();

  // 7. Tactical Crates (Brown Wooden + Blue Steel) & Iconic Double Doors!
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = DUST2_GRID[y][x];
      if (t === 2) {
        g.fillStyle = '#c28135';
        g.fillRect(x * cell + 0.5, y * cell + 0.5, cell - 1, cell - 1);
        g.strokeStyle = '#4a2b0d';
        g.lineWidth = 0.8;
        g.strokeRect(x * cell + 0.5, y * cell + 0.5, cell - 1, cell - 1);
      } else if (t === 7) {
        g.fillStyle = '#3898c8';
        g.fillRect(x * cell + 0.5, y * cell + 0.5, cell - 1, cell - 1);
        g.strokeStyle = '#0f2d40';
        g.lineWidth = 0.8;
        g.strokeRect(x * cell + 0.5, y * cell + 0.5, cell - 1, cell - 1);
      } else if (t === 3) {
        g.fillStyle = '#9c834c';
        g.fillRect(x * cell + 0.4, y * cell + 0.4, cell - 0.8, cell - 0.8);
        g.strokeStyle = '#2b2212';
        g.lineWidth = 0.9;
        g.strokeRect(x * cell + 0.4, y * cell + 0.4, cell - 0.8, cell - 0.8);
      }
    }
  }

  // 8. Green CT Spawn & T Spawn Tactical Zone Boxes (matching official Dust2 radar!)
  const drawZoneBox = (x0, y0, w, h, fill, stroke) => {
    g.fillStyle = fill;
    g.strokeStyle = stroke;
    g.lineWidth = 1.3;
    g.fillRect(x0 * cell, y0 * cell, w * cell, h * cell);
    g.strokeRect(x0 * cell, y0 * cell, w * cell, h * cell);
  };
  drawZoneBox(17.6, 4.4, 4.4, 3.8, 'rgba(34, 197, 94, 0.24)', 'rgba(134, 239, 172, 0.82)'); // CT Spawn
  drawZoneBox(11.4, 31.2, 10.2, 3.2, 'rgba(34, 197, 94, 0.24)', 'rgba(134, 239, 172, 0.82)'); // T Spawn

  // 9. Red Bombsite A & B Zone Squares!
  drawZoneBox(26.2, 2.8, 4.8, 4.2, 'rgba(220, 38, 38, 0.34)', 'rgba(252, 165, 165, 0.88)'); // Site A
  drawZoneBox(4.4, 3.4, 4.6, 4.4, 'rgba(220, 38, 38, 0.34)', 'rgba(252, 165, 165, 0.88)'); // Site B

  // 10. Crisp Micro-Callouts & Bold A / B Badges!
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const drawMiniLbl = (txt, gx, gy, col = '#f1f5f9', size = 6.5) => {
    g.font = `900 ${size}px "Plus Jakarta Sans", sans-serif`;
    g.lineWidth = 2.4;
    g.strokeStyle = 'rgba(10, 8, 6, 0.9)';
    g.strokeText(txt, gx * cell, gy * cell);
    g.fillStyle = col;
    g.fillText(txt, gx * cell, gy * cell);
  };

  drawMiniLbl('A', SITE_A.x, SITE_A.y, '#fef08a', 11.5);
  drawMiniLbl('B', SITE_B.x, SITE_B.y, '#fef08a', 11.5);
  drawMiniLbl('CT', 19.8, 6.2, '#bbf7d0', 7.5);
  drawMiniLbl('T', 16.5, 32.8, '#bbf7d0', 8);
  drawMiniLbl('MID', 16.8, 18.8, '#e2e8f0', 6.2);
  drawMiniLbl('CAT', 22.8, 13.8, '#e2e8f0', 6.0);
  drawMiniLbl('LONG', 31.4, 16.2, '#e2e8f0', 6.0);
  drawMiniLbl('PIT', 31.8, 25.8, '#cbd5e1', 6.0);
  drawMiniLbl('TUN', 4.3, 17.5, '#cbd5e1', 6.0);

  cachedRadarBg = c;
  return c;
}

// =========================================================================
// 4. MODULE CLEANUP TRACKER
// =========================================================================
let activeDust2Cleanup = null;

export function cleanupDust2Arena3d() {
  gamepad.setMinigameHandler(null);
  if (typeof activeDust2Cleanup === 'function') {
    try {
      activeDust2Cleanup();
    } catch {}
    activeDust2Cleanup = null;
  }
}

// =========================================================================
// 5. MAIN EXPORT: MOUNT CS 1.6 `de_dust2` 2v2 WINGMAN 3D FPS
// =========================================================================
export function mountDust2Arena3d(container, opts = {}) {
  const {
    charDef,
    p1Name = 'Freder',
    p2Name = 'GraxDRE',
    skillCalibration = null,
    onComplete
  } = opts;

  cleanupDust2Arena3d();
  applyGameOrientation('landscape');

  const textures = buildDust2Textures();
  const radarBg = buildRadarBackdrop();

  const first = (charDef?.name || 'GraxDRE').split(' ')[0];
  const partnerLabel = p2Name && p2Name !== p1Name ? p2Name : first;
  const [evil1, evil2] =
    Array.isArray(opts?.arenaMatch?.rivals) && opts.arenaMatch.rivals.length >= 2
      ? opts.arenaMatch.rivals
      : getEvilRivalDuo('arcade_dust2', charDef?.id);
  const teamMmrVal = Math.round(Number(opts?.teamMmr || skillCalibration?.teamMmr || skillCalibration?.mmr || opts?.arenaMatch?.mmr || 1000));
  const enemyMmrVal = Math.round(Number(opts?.enemyMmr || skillCalibration?.enemyMmr || opts?.arenaMatch?.enemyMmr || teamMmrVal));
  const aiProf = getArenaAiProfile(enemyMmrVal);
  const d2Hype = createAllyHypeSession({
    allyName: partnerLabel,
    allyIcon: '🎯',
    allyCharId: charDef?.id || null,
    enemyName: evil1?.name || 'Elena Vance',
    enemyIcon: evil1?.flag || '⚔️',
    enemyCharId: evil1?.voiceCharId || evil1?.id || null,
    enemies: [evil1, evil2],
    isAiAlly: true,
    gameId: 'arcade_dust2_3d',
    rapidWindowMs: 9000
  });

  const devProf = getDeviceProfile();
  const isTouchDevice =
    devProf.id === 'phone' ||
    devProf.id === 'tablet' ||
    document.body.classList.contains('device-phone') ||
    document.body.classList.contains('device-tablet') ||
    new URLSearchParams(window.location.search).get('device') === 'phone';

  const W = 880;
  const H = 500;
  const SPLIT_DIV = 4;
  const SPLIT_H = Math.floor((H - SPLIT_DIV) / 2);
  const COL_W = 2;

  // Authentic 6-Round Wingman Match (3 Rounds CT + Halftime Switch + 3 Rounds T · First to 4 Wins Immediately!)
  const TOTAL_ROUNDS = 6;
  const HALF_ROUNDS = 3;
  const WIN_TARGET = Math.floor(TOTAL_ROUNDS / 2) + 1; // 4 wins clinches the match immediately (impossible to catch up!)
  const ROUND_DURATION = 65;
  const BOMB_FUSE_DURATION = 28;
  const PLANT_DURATION = 3.0;
  const DEFUSE_DURATION = 2.2;
  const OPERATIVE_MAX_HP = 100;
  const PLAYER_RADIUS = 0.34;
  const AI_RADIUS = 0.30;
  const P2_LOCAL_KEY_TIMEOUT_MS = 6500;
  const P2_PAD2_IDLE_TIMEOUT_MS = 20000;

  // Verified open-floor Dust2 CT tactical anchors (active forward angles on 36×36 map!)
  const CT_HOLD_ANCHORS = [
    { id: 'A_SITE', site: 'A', label: 'Holding A-Site', x: 28.5, y: 4.5, lookAng: Math.PI * 0.5 },
    { id: 'A_RAMP', site: 'A', label: 'Holding A-Ramp', x: 31.0, y: 9.5, lookAng: Math.PI * 0.5 },
    { id: 'CATWALK', site: 'A', label: 'Holding Short A', x: 23.5, y: 11.5, lookAng: Math.PI * 0.65 },
    { id: 'MID_DOORS', site: 'M', label: 'Holding Mid', x: 16.5, y: 9.5, lookAng: Math.PI * 0.5 },
    { id: 'MID_PUSH', site: 'M', label: 'Pushing Mid', x: 16.5, y: 14.5, lookAng: Math.PI * 0.5 },
    { id: 'B_DOORS', site: 'B', label: 'Holding B-Doors', x: 8.5, y: 8.5, lookAng: Math.PI * 0.65 },
    { id: 'B_SITE', site: 'B', label: 'Holding B-Site', x: 6.5, y: 5.5, lookAng: Math.PI * 0.55 },
    { id: 'LONG_A', site: 'A', label: 'Pushing Long A', x: 31.0, y: 16.5, lookAng: Math.PI * 0.5 }
  ];

  // Match State (blueScore = YOUR TEAM, redScore = EVIL TEAM — preserved across Halftime!)
  // Authentic CS Knife-Round / Coin-Flip: 50/50 random starting side (CT or T) -> Halftime Switch after Round 3!
  const firstHalfSide = Math.random() < 0.5 ? 'ct' : 't';
  const secondHalfSide = firstHalfSide === 'ct' ? 't' : 'ct';
  let blueScore = 0;
  let redScore = 0;
  let playerSide = firstHalfSide; // Random 'ct' or 't' (Rounds 1–3) -> switches to opposite side (Rounds 4–6)!
  let roundNum = 1;
  let roundTime = ROUND_DURATION;
  let roundPhase = 'intro'; // 'intro' | 'live' | 'round_end' | 'halftime' | 'match_end'
  let phaseTimer = 2.1;
  let bannerTitle = `ROUND 1/6 · HALF 1 (${firstHalfSide.toUpperCase()})`;
  let bannerSub = firstHalfSide === 'ct'
    ? 'Defend Bombsites A & B — Eliminate Evil Ts or Defuse C4!'
    : 'Attack Bombsites A & B — Eliminate Evil CTs or Plant C4 [E / X]!';
  let bannerCol = firstHalfSide === 'ct' ? '#38bdf8' : '#f59e0b';

  let totalKills = 0;
  let enemyTotalKills = 0;
  let totalHeadshots = 0;
  let totalDefuses = 0;
  let totalPlants = 0;
  let teamTotalDamage = 0;
  let enemyTotalDamage = 0;
  let killStreak = 0;
  let bestStreak = 0;

  let animT = 0;
  let paused = false;
  let finished = false;
  let manualSplitScreen = false;
  let p2LocalKeyTs = 0;
  let p2Pad2ActiveTs = 0;
  let p2RemoteTs = 0;
  let p2IsHumanActive = false;
  let useSplitScreenNow = false;
  let lastTs = performance.now();
  let raf = null;
  let pointerLocked = false;

  const keys = {};
  const mouseState = {
    down: false,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    lastX: 0,
    lastY: 0,
    movedDist: 0,
    rightDown: false
  };

  // Bespoke Phone Touch State (Multi-Touch PointerId Safe + 1-Tap Auto-Latch for Defuse & Plant!)
  const touchState = {
    stickPid: null,
    stickOriginX: 0,
    stickOriginY: 0,
    moveX: 0,
    moveY: 0,
    lookPid: null,
    lookLastX: 0,
    lookLastY: 0,
    firePid: null,
    fireLastX: 0,
    fireLastY: 0,
    fireHeld: false,
    actionPid: null,
    actionHeld: false,
    actionLatched: false,
    scopeToggled: false
  };

  // C4 Bomb State (Supports both T-Side Planting & CT-Side Defusing!)
  const bomb = {
    planted: false,
    defused: false,
    exploded: false,
    site: null, // 'A' | 'B'
    x: 0,
    y: 0,
    z: 0,
    fuse: BOMB_FUSE_DURATION,
    tickAccum: 0,
    defuseProgress: 0,
    defuserId: null,
    plantProgress: 0,
    planterId: null,
    plantSite: null,
    plantBeepAccum: 0
  };

  // Dynamic Visual FX Lists
  let killFeed = []; // { killer, weapon, hs, victim, side, life }
  let callouts = []; // { text, slot, col, life, size }
  let tracers = []; // { x0, y0, z0, x1, y1, z1, col, life }
  let grenades = []; // { x, y, z, vx, vy, vz, team, squad, ownerId, ownerName, fuse }
  let explosions = []; // { x, y, z, r, life, maxLife, col }
  let hitMarkers = [
    { life: 0, hs: false },
    { life: 0, hs: false }
  ];
  let hurtArcs = [
    { life: 0, relAngle: 0 },
    { life: 0, relAngle: 0 }
  ];
  let hurtFlash = [0, 0];

  function hasPadInputActivity(pad) {
    if (!pad || !pad.connected) return false;
    return Boolean(
      Math.abs(pad.lx) > 0.14 ||
        Math.abs(pad.ly) > 0.14 ||
        Math.abs(pad.rx) > 0.14 ||
        Math.abs(pad.ry) > 0.14 ||
        pad.up ||
        pad.down ||
        pad.left ||
        pad.right ||
        pad.a ||
        pad.b ||
        pad.x ||
        pad.y ||
        pad.lb ||
        pad.rb ||
        pad.lt ||
        pad.rt ||
        pad.ltVal > 0.25 ||
        pad.rtVal > 0.25
    );
  }

  function getP2ControlState(pad1) {
    const now = performance.now();
    const pad1Connected = Boolean(pad1 && pad1.connected);
    if (!pad1Connected) {
      p2Pad2ActiveTs = 0;
    } else if (hasPadInputActivity(pad1)) {
      p2Pad2ActiveTs = now;
    }
    const pad1Active = Boolean(pad1Connected && p2Pad2ActiveTs > 0 && now - p2Pad2ActiveTs < P2_PAD2_IDLE_TIMEOUT_MS);

    const recentlyUsedLocalKeys = p2LocalKeyTs > 0 && now - p2LocalKeyTs < P2_LOCAL_KEY_TIMEOUT_MS;
    const localKeyHeld = Boolean(
      !isTouchDevice &&
        (keys['ArrowUp'] ||
          keys['ArrowDown'] ||
          ((manualSplitScreen || recentlyUsedLocalKeys) &&
            (keys['ArrowLeft'] ||
              keys['ArrowRight'] ||
              keys['Enter'] ||
              keys['/'] ||
              keys['ShiftRight'] ||
              keys['.'] ||
              keys['Backspace'] ||
              keys['0'])))
    );
    if (localKeyHeld) p2LocalKeyTs = now;

    const xboxSplitOn = isXboxSplitscreenActive();
    const xboxSplitOff = getXboxSplitscreenPref() === 'off';
    const localKeyActive = Boolean(!isTouchDevice && (manualSplitScreen || xboxSplitOn || localKeyHeld || recentlyUsedLocalKeys));
    const seat2 = getSeat2LiveControl({
      keys: localKeyActive ? keys : {},
      p2HumanTs: localKeyActive ? p2LocalKeyTs : 0
    });
    const remotePhoneActive = Boolean(
      (seat2.isHuman && seat2.source === 'phone2') || (p2RemoteTs > 0 && now - p2RemoteTs < 6000)
    );
    const p2IsLocalHuman = Boolean(pad1Active || localKeyActive);
    const p2IsHuman = Boolean(p2IsLocalHuman || remotePhoneActive);
    const p2IsAi = !p2IsHuman;
    const useSplitScreen = Boolean(!xboxSplitOff && (xboxSplitOn || (!isTouchDevice && p2IsLocalHuman)));

    return {
      seat2,
      pad1Connected: pad1Active,
      pad1Present: pad1Connected,
      localKeyActive,
      remotePhoneActive,
      p2IsLocalHuman,
      p2IsHuman,
      p2IsAi,
      useSplitScreen
    };
  }

  function isP2AiControlled(ctrl) {
    return Boolean(ctrl ? ctrl.p2IsAi : !p2IsHumanActive);
  }

  function makeArsenal() {
    return WEAPONS.map((w) => ({
      ammo: w.mag,
      reserve: w.reserve
    }));
  }

  function syncOperativeSideIdentity(op, side, currentPlayerSide = playerSide) {
    const actualSide = side === 't' ? 't' : 'ct';
    const pSide = currentPlayerSide === 't' ? 't' : 'ct';
    const isAlly = actualSide === pSide && op.squad === 'you';
    op.team = actualSide;
    op.side = actualSide.toUpperCase(); // 'CT' | 'T'
    op.uniform = actualSide; // 'ct' | 't'
    op.isAlly = isAlly;
    op.isEnemy = !isAlly;
    op.isEvil = !isAlly;
    op.role = isAlly ? (op.id === 'p1' ? 'player' : 'ally') : 'enemy';
    if (actualSide === 'ct') {
      // Classic CS 1.6 CT SWAT/GIGN colors
      op.colA = '#f3d2b8';
      op.colB = '#1d4ed8';
    } else {
      // Classic CS 1.6 Terrorist Phoenix/Leet colors
      op.colA = '#f2c6a0';
      op.colB = '#c2a066';
    }
    return op;
  }

  function makeOperative({ id, name, squad, team, x, y, angle, accessory, colA, colB, maxHp = OPERATIVE_MAX_HP, isEvil = false }) {
    const op = {
      id,
      name,
      squad, // 'you' | 'evil' (fixed across all 6 rounds!)
      team,  // 'ct' | 't' (switches at Halftime after Round 3!)
      side: team === 't' ? 'T' : 'CT',
      uniform: team === 't' ? 't' : 'ct',
      role: squad === 'you' ? (id === 'p1' ? 'player' : 'ally') : 'enemy',
      isAlly: squad === 'you',
      isEnemy: squad !== 'you',
      isEvil,
      x,
      y,
      z: getElevationAt(x, y),
      angle,
      pitch: 0,
      jumpZ: 0,
      jumpVz: 0,
      alive: true,
      hp: maxHp,
      maxHp,
      weaponIdx: 0,
      arsenal: makeArsenal(),
      fireCd: 0,
      reloadT: 0,
      recoil: 0,
      bloom: 0,
      sprayCount: 0,
      muzzleT: 0,
      scoped: false,
      heCount: 2,
      bobPhase: 0,
      speedMag: 0,
      hurtT: 0,
      defusing: false,
      planting: false,
      accessory,
      colA,
      colB,
      hasC4: false,
      strat: null,
      wpIdx: 0,
      bfsTimer: 0,
      bfsTarget: { x, y },
      holdAnchorIdx: 0,
      holdRotateT: 4.0,
      strafeDir: Math.random() < 0.5 ? -1 : 1,
      strafeTimer: 0.75,
      fireBurstCd: 0.25,
      burstLeft: 0,
      lastSpottedT: -99,
      lastSpottedX: x,
      lastSpottedY: y,
      lastFiredT: -99,
      stuckTimer: 0,
      lastCheckX: x,
      lastCheckY: y,
      aiStatus: 'Moving Out',
      prevRt: false,
      kills: 0
    };
    return syncOperativeSideIdentity(op, team, playerSide);
  }

  const initYourSpawns = firstHalfSide === 'ct' ? CT_SPAWNS : T_SPAWNS;
  const initEvilSpawns = secondHalfSide === 'ct' ? CT_SPAWNS : T_SPAWNS;
  const p1 = makeOperative({
    id: 'p1',
    name: p1Name,
    squad: 'you',
    team: firstHalfSide,
    x: initYourSpawns[0].x,
    y: initYourSpawns[0].y,
    angle: initYourSpawns[0].angle,
    accessory: 'crown',
    colA: '#bae6fd',
    colB: '#2563eb',
    maxHp: OPERATIVE_MAX_HP,
    isEvil: false
  });

  const p2 = makeOperative({
    id: 'p2',
    name: partnerLabel,
    squad: 'you',
    team: firstHalfSide,
    x: initYourSpawns[1].x,
    y: initYourSpawns[1].y,
    angle: initYourSpawns[1].angle,
    accessory: 'bow',
    colA: '#fbcfe8',
    colB: '#0284c7',
    maxHp: OPERATIVE_MAX_HP,
    isEvil: false
  });

  const e1 = makeOperative({
    id: 'e1',
    name: evil1.short || 'Evil Shadow',
    squad: 'evil',
    team: secondHalfSide,
    x: initEvilSpawns[0].x,
    y: initEvilSpawns[0].y,
    angle: initEvilSpawns[0].angle,
    accessory: 'horns',
    colA: '#fecdd3',
    colB: '#dc2626',
    maxHp: OPERATIVE_MAX_HP,
    isEvil: true
  });

  const e2 = makeOperative({
    id: 'e2',
    name: evil2.short || 'Dark Viper',
    squad: 'evil',
    team: secondHalfSide,
    x: initEvilSpawns[1].x,
    y: initEvilSpawns[1].y,
    angle: initEvilSpawns[1].angle,
    accessory: 'horns',
    colA: '#e9d5ff',
    colB: '#be123c',
    maxHp: OPERATIVE_MAX_HP,
    isEvil: true
  });

  const operatives = [p1, p2, e1, e2];

  // Fair-Fight Multi-Device Party Scaling (3v3, 4v4, 5v5, 6v6 — adds matching allies & opponents!)
  const d2Party = getActivePartyContext();
  if (d2Party.extraOpponents > 0) {
    for (let i = 2; i < d2Party.teamSize; i++) {
      const ySp = initYourSpawns[i % initYourSpawns.length];
      const eSp = initEvilSpawns[i % initEvilSpawns.length];
      operatives.push(
        makeOperative({
          id: `p${i + 1}`,
          name: d2Party.allyNames?.[i - 2] || `Party Ally ${i + 1}`,
          squad: 'you',
          team: firstHalfSide,
          x: ySp.x,
          y: ySp.y,
          angle: ySp.angle,
          accessory: 'bow',
          colA: '#a7f3d0',
          colB: '#0284c7',
          maxHp: OPERATIVE_MAX_HP,
          isEvil: false
        }),
        makeOperative({
          id: `e${i + 1}`,
          name: d2Party.extraEnemyNames?.[i - 2] || `Shadow Rival ${i + 1}`,
          squad: 'evil',
          team: secondHalfSide,
          x: eSp.x,
          y: eSp.y,
          angle: eSp.angle,
          accessory: 'horns',
          colA: '#fde68a',
          colB: '#b91c1c',
          maxHp: OPERATIVE_MAX_HP,
          isEvil: true
        })
      );
    }
  }

  function getSquadOperatives(squad) {
    return operatives.filter((o) => o.squad === squad);
  }

  function getOpposingOperatives(op) {
    return operatives.filter((o) => o.squad !== op.squad);
  }

  // =========================================================================
  // 6. SOUND & CALLOUT HELPERS
  // =========================================================================
  function playWeaponSound(weaponId, isLocal = true) {
    try {
      // Dedicated Subwoofer Counter-Strike Gunshot Engine (heavy 20–160Hz chest-kick & barrel bass!)
      if (typeof audio.playHeavyCsGunshot === 'function') {
        audio.playHeavyCsGunshot(weaponId, { isLocal });
        return;
      }
      const subVol = isLocal ? 1.0 : 0.62;
      audio.playSweep({ f0: 155, f1: 28, duration: weaponId === 'awp' ? 0.62 : 0.24, type: 'sine', volume: 0.72 * subVol, cutoff: 360 });
      audio.playFilteredNoise({ duration: weaponId === 'awp' ? 0.36 : 0.14, freq: 480, q: 0.9, volume: 0.48 * subVol, filterType: 'lowpass' });
    } catch {}
  }

  function playKeypadBeep(step = 0) {
    try {
      if (typeof audio.playTone === 'function') {
        audio.playTone(1120 + (step % 5) * 110, 0.05, 'square', 0.12, 0, 2800);
      } else {
        audio.playClick();
      }
    } catch {}
  }

  function addCallout(text, slot = 0, col = '#fef08a', size = 18) {
    if (callouts.length >= 16) callouts.shift();
    callouts.push({ text, slot, col, life: 1.5, size });
  }

  function pushKillFeed(killer, weaponShort, hs, victim, squad) {
    killFeed.unshift({ killer, weapon: weaponShort, hs, victim, squad, life: 5.5 });
    if (killFeed.length > 4) killFeed.pop();
  }

  // =========================================================================
  // 7. 6-ROUND MATCH SETUP (3 ROUNDS CT + HALFTIME SWITCH + 3 ROUNDS T!)
  // =========================================================================
  function resetOperativeForRound(op, side, x, y, angle, hp, weaponIdx) {
    syncOperativeSideIdentity(op, side, playerSide);
    op.x = x;
    op.y = y;
    op.z = getElevationAt(x, y);
    op.angle = angle;
    op.pitch = 0;
    op.jumpZ = 0;
    op.jumpVz = 0;
    op.alive = true;
    op.hp = hp;
    op.maxHp = hp;
    op.weaponIdx = weaponIdx;
    op.arsenal = makeArsenal();
    op.fireCd = 0.2;
    op.reloadT = 0;
    op.recoil = 0;
    op.bloom = 0;
    op.sprayCount = 0;
    op.muzzleT = 0;
    op.scoped = false;
    op.heCount = 2;
    op.hurtT = 0;
    op.defusing = false;
    op.planting = false;
    op.hasC4 = false;
    op.wpIdx = 0;
    op.bfsTimer = 0;
    op.bfsTarget = { x, y };
    op.fireBurstCd = 0.2;
    op.burstLeft = 0;
    op.lastSpottedT = -99;
    op.lastSpottedX = x;
    op.lastSpottedY = y;
    op.lastFiredT = -99;
    op.stuckTimer = 0;
    op.lastCheckX = x;
    op.lastCheckY = y;
    op.aiStatus = 'Moving Out';
  }

  function startRound(num) {
    roundNum = num;
    const halfNum = num <= HALF_ROUNDS ? 1 : 2;
    playerSide = halfNum === 1 ? firstHalfSide : secondHalfSide;
    const enemySide = playerSide === 'ct' ? 't' : 'ct';

    roundTime = ROUND_DURATION;
    roundPhase = 'intro';
    phaseTimer = 2.05;

    bomb.planted = false;
    bomb.defused = false;
    bomb.exploded = false;
    bomb.site = null;
    bomb.z = 0;
    bomb.fuse = BOMB_FUSE_DURATION;
    bomb.tickAccum = 0;
    bomb.defuseProgress = 0;
    bomb.defuserId = null;
    bomb.plantProgress = 0;
    bomb.planterId = null;
    bomb.plantSite = null;
    bomb.plantBeepAccum = 0;

    grenades = [];
    explosions = [];
    tracers = [];
    touchState.scopeToggled = false;
    touchState.actionHeld = false;
    touchState.actionLatched = false;
    touchState.actionPid = null;

    // Default weapons: M4A1-S at start of CT half, AK-47 at start of T half, keep choice within half!
    const halfStartWep = playerSide === 'ct' ? 0 : 1;
    const isHalfStart = num === 1 || num === HALF_ROUNDS + 1;
    const p1Wep = isHalfStart ? halfStartWep : p1.weaponIdx;
    const p2Wep = isHalfStart ? halfStartWep : p2.weaponIdx;
    const e1Wep = enemySide === 't' ? 1 : 0; // AK-47 as T, M4A1-S as CT
    const e2Wep = num % 2 === 0 ? 2 : enemySide === 't' ? 1 : 0; // AWP on even rounds!

    const yourSpawns = playerSide === 'ct' ? CT_SPAWNS : T_SPAWNS;
    const evilSpawns = enemySide === 'ct' ? CT_SPAWNS : T_SPAWNS;
    const yourOps = getSquadOperatives('you');
    const evilOps = getSquadOperatives('evil');

    yourOps.forEach((op, idx) => {
      const sp = yourSpawns[idx % yourSpawns.length];
      const wep = idx === 0 ? p1Wep : idx === 1 ? p2Wep : (playerSide === 't' ? 1 : 0);
      resetOperativeForRound(op, playerSide, sp.x, sp.y, sp.angle, OPERATIVE_MAX_HP, wep);
    });
    evilOps.forEach((op, idx) => {
      const sp = evilSpawns[idx % evilSpawns.length];
      const wep = idx === 0 ? e1Wep : idx === 1 ? e2Wep : (idx % 2 === 1 && num % 2 === 0 ? 2 : enemySide === 't' ? 1 : 0);
      resetOperativeForRound(op, enemySide, sp.x, sp.y, sp.angle, OPERATIVE_MAX_HP, wep);
    });

    // Pick Dust2 strats & CT hold positions dynamically for whichever team is T / CT!
    const primaryStrat = T_STRATS[(num + Math.floor(Math.random() * T_STRATS.length)) % T_STRATS.length];
    const sameSiteStrats = T_STRATS.filter((s) => s.site.id === primaryStrat.site.id);
    const supportStrat = sameSiteStrats[Math.floor(Math.random() * sameSiteStrats.length)] || primaryStrat;

    if (playerSide === 'ct') {
      // CT Side: YOU = CT (Defend A/B), EVIL = T (Attack & Plant C4)
      evilOps.forEach((op, idx) => {
        op.strat = idx === 0 ? primaryStrat : idx % 2 === 1 ? supportStrat : T_STRATS[(num + idx) % T_STRATS.length];
        op.hasC4 = idx === 0;
      });

      yourOps.slice(1).forEach((op, idx) => {
        const coverPrimary = idx === 0 ? Math.random() < 0.72 : idx % 2 === 0;
        const holdSite = primaryStrat.site.id === 'A' ? (coverPrimary ? SITE_A : SITE_B) : coverPrimary ? SITE_B : SITE_A;
        op.strat = { site: holdSite };
        const preferredAnchors = holdSite.id === 'A' ? [1, 2, 3, 0] : [6, 5, 3, 4];
        op.holdAnchorIdx = preferredAnchors[(idx + Math.floor(Math.random() * preferredAnchors.length)) % preferredAnchors.length];
        op.holdRotateT = 3.8 + Math.random() * 2.0;
        op.aiStatus = CT_HOLD_ANCHORS[op.holdAnchorIdx].label;
      });

      bannerTitle = `ROUND ${num}/${TOTAL_ROUNDS} · HALF ${halfNum} (CT)`;
      bannerSub = `YOU ${blueScore} – ${redScore} EVIL · Blue SWAT (CT) vs Tan/Red Ts — Defend A & B!`;
      bannerCol = '#38bdf8';
    } else {
      // T Side: YOU = T (Attack & Plant C4!), EVIL = CT (Hold Sites & Retake/Defuse!)
      yourOps.forEach((op, idx) => {
        op.hasC4 = idx === 0;
        if (idx > 0) {
          op.strat = idx === 1 ? primaryStrat : supportStrat;
          op.aiStatus = `Pushing ${op.strat.site.label}`;
        }
      });

      // Split Evil CTs cleanly across Site A (Short/Ramp/Long) & Site B (Mid/B-Doors/B-Site)!
      const aAnchors = [0, 1, 2, 7];
      const bAnchors = [3, 5, 6, 4];
      evilOps.forEach((op, idx) => {
        op.strat = null;
        const pool = idx % 2 === 0 ? aAnchors : bAnchors;
        op.holdAnchorIdx = pool[(idx + Math.floor(Math.random() * pool.length)) % pool.length];
        op.holdRotateT = 4.2 + Math.random() * 2.5;
        op.aiStatus = CT_HOLD_ANCHORS[op.holdAnchorIdx].label;
      });

      bannerTitle = `ROUND ${num}/${TOTAL_ROUNDS} · HALF ${halfNum} (T)`;
      bannerSub = `YOU ${blueScore} – ${redScore} EVIL · Tan/Red (T) vs Blue SWAT CTs — Plant C4 [E / X]!`;
      bannerCol = '#f59e0b';
    }

    if (num === 1) {
      try {
        d2Hype.tactical(playerSide === 'ct' ? 'fps_start_ct' : 'fps_start_t', { cooldownMs: 8000 });
      } catch {}
    }

    audio.playClick();
  }

  function completeBombPlant(planterOp, site) {
    if (bomb.planted || bomb.exploded || bomb.defused) return;
    operatives.forEach((op) => { op.hasC4 = false; });
    planterOp.planting = false;

    bomb.planted = true;
    bomb.site = site.id;
    bomb.x = planterOp.x;
    bomb.y = planterOp.y;
    bomb.z = getElevationAt(planterOp.x, planterOp.y);
    bomb.fuse = BOMB_FUSE_DURATION;
    bomb.tickAccum = 0;
    bomb.defuseProgress = 0;
    bomb.defuserId = null;
    bomb.plantProgress = 0;
    bomb.planterId = null;
    bomb.plantSite = null;
    touchState.actionLatched = false;

    if (planterOp.squad === 'you') {
      totalPlants += 1;
      audio.playArcadeFoley('bomb_plant');
      screenAuraFlash('gold');
      addCallout(`💣 C4 PLANTED AT ${site.label}! DEFEND IT!`, 0, '#fde047', 21);
      addCallout(`💣 C4 PLANTED AT ${site.label}! DEFEND IT!`, 1, '#fde047', 21);
      d2Hype.tactical('fps_bomb_planted_us', { detail: site.label, cooldownMs: 6000 });
    } else {
      audio.playArcadeFoley('bomb_plant');
      screenAuraFlash('crimson');
      addCallout(`💣 BOMB PLANTED AT ${site.label}!!`, 0, '#fb7185', 22);
      addCallout(`💣 BOMB PLANTED AT ${site.label}!!`, 1, '#fb7185', 22);
      d2Hype.tactical('fps_bomb_planted_them', { detail: site.label, cooldownMs: 6000 });
    }
  }

  function endRound(winnerSide, reasonTitle, reasonSub) {
    if (roundPhase === 'round_end' || roundPhase === 'halftime' || roundPhase === 'match_end') return;
    const yourTeamWon = winnerSide === playerSide;

    if (yourTeamWon) {
      blueScore += 1;
      audio.playArcadeFoley('victory_fanfare');
      screenAuraFlash('gold');
      burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 24);
      bannerTitle = winnerSide === 'ct' ? '💙 COUNTER-TERRORISTS WIN!' : '🔥 TERRORISTS WIN!';
      bannerSub = `${reasonTitle} · YOU ${blueScore} – ${redScore} EVIL`;
      bannerCol = winnerSide === 'ct' ? '#38bdf8' : '#fbbf24';
    } else {
      redScore += 1;
      audio.playWarning();
      screenAuraFlash('crimson');
      bannerTitle = winnerSide === 'ct' ? '😈 EVIL CTs WIN THE ROUND!' : '😈 EVIL TERRORISTS WIN!';
      bannerSub = `${reasonTitle} · YOU ${blueScore} – ${redScore} EVIL`;
      bannerCol = '#fb7185';
    }

    const clinchedWin = blueScore >= WIN_TARGET;
    const clinchedLoss = redScore >= WIN_TARGET;
    if (clinchedWin || clinchedLoss || roundNum >= TOTAL_ROUNDS) {
      roundPhase = 'match_end';
      phaseTimer = 2.6;
      const tieWin = blueScore === redScore && (totalKills > enemyTotalKills || (totalKills === enemyTotalKills && teamTotalDamage >= enemyTotalDamage));
      const didWinMatch = clinchedWin || blueScore > redScore || (blueScore === redScore && tieWin);
      try {
        if (didWinMatch) d2Hype.onVictory();
        else d2Hype.onDefeat();
      } catch {}
      if (clinchedWin || blueScore > redScore) {
        bannerTitle = clinchedWin && roundNum < TOTAL_ROUNDS
          ? '🏆 MATCH CLINCHED! DE_DUST2 VICTORY!'
          : '🏆 YOUR TEAM CONQUERED DE_DUST2!';
        bannerSub = `${reasonSub || reasonTitle} · Final Score ${blueScore} – ${redScore} (First to ${WIN_TARGET})`;
        bannerCol = '#fde047';
      } else if (blueScore === redScore) {
        bannerTitle = tieWin ? '⚖️ 3–3 DRAW · TIEBREAK VICTORY!' : '⚖️ 3–3 DRAW · EVIL TIEBREAK!';
        bannerSub = `Kills: ${totalKills} vs ${enemyTotalKills} · Final Score 3 – 3`;
        bannerCol = tieWin ? '#fde047' : '#fb7185';
      } else {
        bannerTitle = clinchedLoss && roundNum < TOTAL_ROUNDS
          ? '😈 EVIL DUO CLINCHED DE_DUST2!'
          : '😈 EVIL RIVAL DUO TOOK DE_DUST2!';
        bannerSub = `${reasonSub || reasonTitle} · Final Score ${blueScore} – ${redScore}`;
        bannerCol = '#fb7185';
      }
    } else {
      roundPhase = 'round_end';
      phaseTimer = 2.2;
    }
  }

  // =========================================================================
  // 8. AIRTIGHT CIRCULAR COLLISION, RAYCASTING, LOS & COMBAT PHYSICS
  // =========================================================================
  function isCircleBlocked(cx, cy, r = PLAYER_RADIUS) {
    if (isWallAt(cx, cy)) return true;
    const diag = r * 0.7071;
    // Test 8 perimeter points around circle so camera/body can NEVER clip corners or peek into walls!
    return (
      isWallAt(cx + r, cy) ||
      isWallAt(cx - r, cy) ||
      isWallAt(cx, cy + r) ||
      isWallAt(cx, cy - r) ||
      isWallAt(cx + diag, cy + diag) ||
      isWallAt(cx - diag, cy + diag) ||
      isWallAt(cx + diag, cy - diag) ||
      isWallAt(cx - diag, cy - diag)
    );
  }

  function castRay(ox, oy, ang, maxDist = 42, stopAtCrates = true) {
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    let mapX = Math.floor(ox);
    let mapY = Math.floor(oy);
    const deltaDistX = Math.abs(dx) < 1e-6 ? 1e30 : Math.abs(1 / dx);
    const deltaDistY = Math.abs(dy) < 1e-6 ? 1e30 : Math.abs(1 / dy);

    let stepX = 0;
    let stepY = 0;
    let sideDistX = 0;
    let sideDistY = 0;

    if (dx < 0) {
      stepX = -1;
      sideDistX = (ox - mapX) * deltaDistX;
    } else {
      stepX = 1;
      sideDistX = (mapX + 1.0 - ox) * deltaDistX;
    }
    if (dy < 0) {
      stepY = -1;
      sideDistY = (oy - mapY) * deltaDistY;
    } else {
      stepY = 1;
      sideDistY = (mapY + 1.0 - oy) * deltaDistY;
    }

    let side = 0;
    let steps = 0;
    while (steps < 76) {
      steps += 1;
      if (sideDistX < sideDistY) {
        sideDistX += deltaDistX;
        mapX += stepX;
        side = 0;
      } else {
        sideDistY += deltaDistY;
        mapY += stepY;
        side = 1;
      }
      if (mapX < 0 || mapY < 0 || mapX >= MAP_W || mapY >= MAP_H) {
        return { dist: maxDist, tile: 1, side, hitX: ox + dx * maxDist, hitY: oy + dy * maxDist };
      }
      const tile = DUST2_GRID[mapY][mapX];
      if (tile > 0 && (stopAtCrates || !isCrateTile(tile))) {
        const dist = side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
        if (dist > maxDist) break;
        return {
          dist: Math.max(0.05, dist),
          tile,
          side,
          hitX: ox + dx * dist,
          hitY: oy + dy * dist
        };
      }
    }
    return { dist: maxDist, tile: 0, side: 0, hitX: ox + dx * maxDist, hitY: oy + dy * maxDist };
  }

  function hasLineOfSight(ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.25) return true;
    const hit = castRay(ax, ay, Math.atan2(dy, dx), dist, true);
    return hit.dist >= dist - 0.16;
  }

  function tryMoveOperative(op, vx, vy, dt) {
    const r = op.id === 'p1' || (op.id === 'p2' && p2IsHumanActive) ? PLAYER_RADIUS : AI_RADIUS;
    const nx = op.x + vx * dt;
    const ny = op.y + vy * dt;

    if (!isCircleBlocked(nx, op.y, r)) {
      op.x = nx;
    } else if (Math.abs(vx) > 0.25 && Math.abs(vy) < 0.35) {
      const tileCy = Math.floor(op.y) + 0.5;
      const slideY = op.y + Math.sign(tileCy - op.y) * Math.min(Math.abs(tileCy - op.y), Math.abs(vx) * dt * 0.65);
      if (!isCircleBlocked(op.x, slideY, r)) {
        op.y = slideY;
      }
    }

    if (!isCircleBlocked(op.x, ny, r)) {
      op.y = ny;
    } else if (Math.abs(vy) > 0.25 && Math.abs(vx) < 0.35) {
      const tileCx = Math.floor(op.x) + 0.5;
      const slideX = op.x + Math.sign(tileCx - op.x) * Math.min(Math.abs(tileCx - op.x), Math.abs(vy) * dt * 0.65);
      if (!isCircleBlocked(slideX, op.y, r)) {
        op.x = slideX;
      }
    }

    op.z = getElevationAt(op.x, op.y);
  }

  function startReload(op) {
    if (!op.alive || op.reloadT > 0) return;
    const wep = WEAPONS[op.weaponIdx];
    const st = op.arsenal[op.weaponIdx];
    if (st.ammo >= wep.mag || st.reserve <= 0) return;
    op.reloadT = wep.reloadTime;
    op.scoped = false;
    if (op.id === 'p1') touchState.scopeToggled = false;
    if (op.squad === 'you') audio.playClick();
  }

  function switchWeapon(op, nextIdx) {
    if (!op.alive) return;
    const idx = ((nextIdx % WEAPONS.length) + WEAPONS.length) % WEAPONS.length;
    if (idx === op.weaponIdx) return;
    op.weaponIdx = idx;
    op.reloadT = 0;
    op.fireCd = 0.22;
    op.scoped = false;
    if (op.id === 'p1') touchState.scopeToggled = false;
    if (op.squad === 'you') {
      audio.playClick();
      addCallout(`🔫 ${WEAPONS[idx].name}`, op.id === 'p2' ? 1 : 0, WEAPONS[idx].accent, 14);
    }
  }

  function throwGrenade(op) {
    if (!op.alive || op.heCount <= 0 || roundPhase !== 'live') return;
    op.heCount -= 1;
    const spd = 8.4;
    const startZ = (typeof op.z === 'number' ? op.z : getElevationAt(op.x, op.y)) + 0.55;
    grenades.push({
      x: op.x + Math.cos(op.angle) * 0.45,
      y: op.y + Math.sin(op.angle) * 0.45,
      z: startZ,
      vx: Math.cos(op.angle) * spd,
      vy: Math.sin(op.angle) * spd,
      vz: 3.1 + clamp(op.pitch * 3.8, -1.3, 1.8),
      team: op.team,
      squad: op.squad,
      ownerId: op.id,
      ownerName: op.name,
      fuse: 1.35
    });
    if (op.squad === 'you') {
      audio.playArcadeFoley('dash_whoosh');
      if (op.id === 'p2' && !useSplitScreenNow) {
        addCallout(`💣 ${op.name.toUpperCase()}: FIRE IN THE HOLE!`, 0, '#fbbf24', 15);
      } else {
        addCallout('💣 FIRE IN THE HOLE!!', op.id === 'p2' ? 1 : 0, '#fbbf24', 15);
      }
    }
  }

  function checkEliminationRoundEnd(eliminatedSide, killerName) {
    const ctOps = operatives.filter((o) => o.team === 'ct');
    const tOps = operatives.filter((o) => o.team === 't');
    const anyCtAlive = ctOps.some((o) => o.alive);
    const anyTAlive = tOps.some((o) => o.alive);

    if (!anyCtAlive) {
      endRound('t', 'All Counter-Terrorists Eliminated!', `${killerName} wiped out the CT squad!`);
      return;
    }
    if (!anyTAlive) {
      if (!bomb.planted) {
        endRound('ct', 'All Terrorists Eliminated!', `${killerName} locked down de_dust2!`);
      } else {
        const msg = playerSide === 'ct' ? '💣 BOTH Ts DOWN! DEFUSE THE C4!' : '💣 BOTH Ts DOWN! HOLDING C4 TIMER!';
        addCallout(msg, 0, playerSide === 'ct' ? '#38bdf8' : '#fbbf24', 19);
        addCallout(msg, 1, playerSide === 'ct' ? '#38bdf8' : '#fbbf24', 19);
      }
    }
  }

  function damageOperative(target, rawDmg, attacker, { weaponShort = 'M4A1', headshot = false } = {}) {
    if (!target.alive || roundPhase !== 'live') return;
    const dmg = Math.max(1, Math.round(rawDmg));
    target.hurtT = 0.24;
    target.hp = Math.max(0, target.hp - dmg);

    if (attacker?.squad === 'you') teamTotalDamage += dmg;
    else enemyTotalDamage += dmg;

    if (target.squad === 'you') {
      // Authentic CS 1.6 Individual 100 HP per operative!
      const slot = target.id === 'p2' ? 1 : 0;
      hurtFlash[slot] = Math.min(1, hurtFlash[slot] + 0.55);
      if (attacker) {
        const angToAttacker = Math.atan2(attacker.y - target.y, attacker.x - target.x);
        hurtArcs[slot] = { life: 0.85, relAngle: wrapAngle(angToAttacker - target.angle) };
        attacker.lastSpottedT = animT;
        attacker.lastSpottedX = attacker.x;
        attacker.lastSpottedY = attacker.y;
      }

      const isWatched = target.id === 'p1' || (target.id === 'p2' && (p2IsHumanActive || !p1.alive));
      if (isWatched) {
        audio.playWarning();
        gamepad.rumble('tap');
      }

      if (target.hp <= 0) {
        target.alive = false;
        target.defusing = false;
        target.planting = false;
        target.scoped = false;
        target.reloadT = 0;
        target.speedMag = 0;
        enemyTotalKills += 1;

        if (target.hasC4 && !bomb.planted) {
          target.hasC4 = false;
          const mate = target.id === 'p1' ? p2 : p1;
          if (mate.alive) mate.hasC4 = true;
        }
        if (target.id === 'p1') {
          killStreak = 0;
          touchState.scopeToggled = false;
          touchState.fireHeld = false;
          touchState.actionHeld = false;
          touchState.actionLatched = false;
          mouseState.down = false;
          mouseState.rightDown = false;
          d2Hype.coach('coach_fps_died_exposed', { cooldownMs: 24000 });
        }
        pushKillFeed(attacker?.name || 'Rival', weaponShort, headshot, target.name, 'evil');
        audio.playArcadeFoley('ko_boom');
        screenPunch();
        gamepad.rumble('big');
        d2Hype.onPlayerHurt({
          amount: dmg,
          myHp: 0,
          myMaxHp: OPERATIVE_MAX_HP,
          sourceName: attacker?.name || 'Rival'
        });

        const liveAllies = getSquadOperatives('you').filter((o) => o.alive);
        if (liveAllies.length > 0) {
          const survivor = liveAllies[0];
          const enemiesAlive = getSquadOperatives('evil').filter((e) => e.alive).length;
          if (target.id === 'p1') {
            addCallout(`💀 DOWN! SPECTATING ${survivor.name.toUpperCase()} (${liveAllies.length}v${enemiesAlive})`, 1, '#facc15', 17);
            addCallout(`⚡ CLUTCH TIME! ${liveAllies.length}v${enemiesAlive}`, 0, '#fb7185', 16);
          } else {
            addCallout(`💀 ${target.name.toUpperCase()} DOWN! ${liveAllies.length}v${enemiesAlive} CLUTCH!`, 0, '#facc15', 17);
          }
        }
        checkEliminationRoundEnd(target.team, attacker?.name || 'Rival');
      }
      return;
    }

    // Damage to Evil Rival Operative
    target.lastSpottedT = animT;
    target.lastSpottedX = target.x;
    target.lastSpottedY = target.y;
    const attackerSlot = attacker?.id === 'p2' ? 1 : 0;

    if (attacker?.squad === 'you') {
      hitMarkers[attackerSlot] = { life: 0.24, hs: headshot };
      const isWatchedShooter = attacker.id === 'p1' || (attacker.id === 'p2' && (p2IsHumanActive || !p1.alive));
      if (headshot) {
        if (isWatchedShooter) audio.playSpark();
        addCallout(`💥 HEADSHOT!! -${dmg}`, attackerSlot, '#fde047', 19);
      } else if (isWatchedShooter) {
        audio.playClick();
      }
    }

    if (target.hp <= 0) {
      target.alive = false;
      target.defusing = false;
      target.planting = false;
      audio.playArcadeFoley('ko_boom');
      screenPunch();
      gamepad.rumble('big');

      if (target.hasC4 && !bomb.planted) {
        target.hasC4 = false;
        const otherE = getSquadOperatives('evil').find((o) => o.id !== target.id && o.alive);
        if (otherE) otherE.hasC4 = true;
      }

      if (attacker?.squad === 'you') {
        attacker.kills += 1;
        totalKills += 1;
        if (headshot) totalHeadshots += 1;
        if (attacker.id === 'p1') {
          killStreak += 1;
          if (killStreak > bestStreak) bestStreak = killStreak;
        }
        pushKillFeed(attacker.name, weaponShort, headshot, target.name, 'you');
        const koTxt = headshot
          ? `💥 ${attacker.id === 'p2' && !useSplitScreenNow ? `${attacker.name.toUpperCase()} HS KO!` : `HEADSHOT KO! ${target.name.toUpperCase()}!`}`
          : `🎯 ${attacker.id === 'p2' && !useSplitScreenNow ? `${attacker.name.toUpperCase()} KO'd ${target.name.toUpperCase()}!` : `${target.name.toUpperCase()} ELIMINATED!`}`;
        addCallout(koTxt, attacker.id === 'p2' && !useSplitScreenNow ? 0 : attackerSlot, headshot ? '#fde047' : '#9cf5d2', 18);
        d2Hype.setAllyInfo({ isAi: !useSplitScreenNow && !p2IsHumanActive });
        d2Hype.onKill({
          count: 1,
          headshot,
          wipe: getSquadOperatives('evil').every((o) => !o.alive),
          victimName: target.name,
          killerName: attacker.name
        });
      } else {
        pushKillFeed('HE FRAG', 'HE', false, target.name, 'you');
        d2Hype.setAllyInfo({ isAi: !useSplitScreenNow && !p2IsHumanActive });
        d2Hype.onKill({
          count: 1,
          headshot: false,
          wipe: getSquadOperatives('evil').every((o) => !o.alive),
          victimName: target.name,
          killerName: 'HE FRAG'
        });
      }

      checkEliminationRoundEnd(target.team, attacker?.name || 'Your Squad');
    }
  }

  function computeOperativeInaccuracy(op, wep) {
    const scopedFactor = op.scoped ? (wep.sniperScope ? 0.22 : 0.62) : 1.0;
    // Authentic CS counter-strafing: standing still (<0.45 speed) is crisp; running adds major spread!
    const moveRatio = op.speedMag > 0.45 ? clamp((op.speedMag - 0.35) / 3.85, 0, 1.25) : 0;
    const movePenalty = (wep.moveSpread || 0.08) * moveRatio * moveRatio;
    const airPenalty = op.jumpZ > 0.03 ? 0.145 : 0;
    const unscopedPenalty = wep.sniperScope && !op.scoped ? (wep.unscopedSpread || 0.135) : 0;
    const bloomSpread = (op.bloom || 0) * 0.56;
    const base = wep.spread * scopedFactor;
    return {
      total: base + bloomSpread + movePenalty + airPenalty + unscopedPenalty,
      movePenalty,
      airPenalty,
      unscopedPenalty,
      bloomSpread,
      scopedFactor
    };
  }

  function fireWeapon(op, aimSpreadMult = 1.0) {
    if (!op.alive || roundPhase !== 'live' || op.fireCd > 0 || op.reloadT > 0) return false;
    const wep = WEAPONS[op.weaponIdx];
    const st = op.arsenal[op.weaponIdx];
    if (st.ammo <= 0) {
      startReload(op);
      return false;
    }

    const isHumanShooter = op.id === 'p1' || (op.id === 'p2' && p2IsHumanActive);
    const isLocalShooter = op.id === 'p1' || (op.id === 'p2' && (p2IsHumanActive || !p1.alive));
    const sprayIdx = op.sprayCount || 0;

    // Sample authentic CS inaccuracy BEFORE advancing recoil/bloom so Bullet #1 standing still is razor-crisp!
    const inacc = computeOperativeInaccuracy(op, wep);
    const totalSpread = isHumanShooter
      ? inacc.total * aimSpreadMult
      : (wep.spread * inacc.scopedFactor + (op.bloom || 0) * 0.34 + inacc.movePenalty * 0.32) * aimSpreadMult;

    // Authentic CS Spray Pattern: bullets 2+ climb vertically & pull horizontally in a T/7 sweep!
    const sprayProg = clamp(sprayIdx / 9, 0, 1);
    const sprayPitchOff = isHumanShooter && sprayIdx >= 1
      ? (wep.sprayClimb || 0.09) * Math.pow(sprayProg, 0.85) * (op.scoped ? 0.58 : 1.0)
      : 0;
    const sprayYawOff = isHumanShooter && sprayIdx >= 3
      ? Math.sin((sprayIdx - 2) * 0.58) * (wep.spraySway || 0.04) * sprayProg * (op.scoped ? 0.65 : 1.0)
      : 0;

    // Box-Muller-like peaked bell random distribution (average of 2 uniforms) so center shots feel natural, not flat uniform!
    const rndYaw = ((Math.random() + Math.random()) * 0.5 - 0.5) * 2;
    const rndPitch = ((Math.random() + Math.random()) * 0.5 - 0.5) * 2;
    const shotAng = op.angle + sprayYawOff + rndYaw * totalSpread;
    const shotPitch = clamp(op.pitch + sprayPitchOff + rndPitch * totalSpread * 0.82, -0.45, 0.48);

    st.ammo -= 1;
    op.fireCd = wep.fireRate;
    op.muzzleT = 0.08;
    op.recoil = Math.min(1, op.recoil + 0.52 + wep.recoil * 4.2);
    op.bloom = Math.min(0.24, (op.bloom || 0) + (wep.bloomStep || wep.recoil * 0.65));
    op.sprayCount = Math.min(25, sprayIdx + 1);
    op.lastSpottedT = animT;
    op.lastSpottedX = op.x;
    op.lastSpottedY = op.y;
    op.lastFiredT = animT;
    op.defusing = false;
    op.planting = false;

    // Real subtle camera recoil kick for human shooters (pull slightly down to tame long sprays!)
    if (isHumanShooter) {
      const kickMult = op.scoped ? 0.55 : 1.0;
      op.pitch = clamp(op.pitch + (wep.camKick || 0.012) * kickMult, -0.36, 0.36);
    }

    playWeaponSound(wep.id, isLocalShooter);
    if (isLocalShooter) {
      gamepad.rumble(wep.id === 'awp' ? 'big' : 'tap');
    }

    // Cast bullet ray against solid walls & crates first
    const wallHit = castRay(op.x, op.y, shotAng, 40, true);
    let bestDist = wallHit.dist;
    let bestTarget = null;
    let bestPerp = 99;
    let bestHitZone = 'body'; // 'head' | 'body' | 'legs'

    const dx = Math.cos(shotAng);
    const dy = Math.sin(shotAng);
    const shooterEyeBaseZ = (typeof op.z === 'number' ? op.z : getElevationAt(op.x, op.y)) + op.jumpZ * 0.52;
    const zoom = op.scoped ? wep.scopeZoom : 1.0;
    const wallScaleRatio = 0.59 / Math.tan((Math.PI / 6) / zoom);

    // Match hitboxes tightly to the actual rendered 3D operative silhouette (slightly softer on thumb/gamepad only!)
    const isTouchOrPadAim = isHumanShooter && (
      (op.id === 'p1' && (isTouchDevice || Boolean(gamepad.getLivePad(0)?.connected))) ||
      (op.id === 'p2' && Boolean(gamepad.getLivePad(1)?.connected))
    );
    const bodyRadius = isHumanShooter ? (isTouchOrPadAim ? 0.255 : 0.215) : 0.24;
    const headRadius = isHumanShooter ? (isTouchOrPadAim ? 0.145 : 0.12) : 0.13;

    for (let i = 0; i < operatives.length; i++) {
      const foe = operatives[i];
      if (!foe.alive || foe.squad === op.squad) continue;
      const rx = foe.x - op.x;
      const ry = foe.y - op.y;
      const along = rx * dx + ry * dy;
      if (along <= 0.15 || along >= bestDist) continue;
      const perp = Math.abs(rx * -dy + ry * dx);
      if (perp > bodyRadius) continue;

      // TRUE 3D VERTICAL HIT CHECK matching the exact raycaster projectY geometry!
      // bodyFrac: 0.00 = boots, 0.24..0.67 = torso/chest, 0.67..0.97 = head/helmet!
      const foeZ = (typeof foe.z === 'number' ? foe.z : getElevationAt(foe.x, foe.y)) + foe.jumpZ * 0.52;
      const bodyFrac = (0.5 - (foeZ - shooterEyeBaseZ) * 0.92 + (shotPitch * 0.65 * along) / wallScaleRatio) / 0.86;
      if (bodyFrac < 0.01 || bodyFrac > 0.99) continue;

      let zone = null;
      if (bodyFrac >= 0.67) {
        // Head region is strictly narrower than shoulders — shots beside the ear miss cleanly!
        if (perp <= headRadius) zone = 'head';
      } else if (bodyFrac >= 0.24) {
        zone = 'body';
      } else if (perp <= bodyRadius * 0.82) {
        zone = 'legs';
      }
      if (!zone) continue;

      bestDist = along;
      bestTarget = foe;
      bestPerp = perp;
      bestHitZone = zone;
    }

    const endX = op.x + dx * bestDist;
    const endY = op.y + dy * bestDist;
    const endZ = bestTarget
      ? (typeof bestTarget.z === 'number' ? bestTarget.z : getElevationAt(bestTarget.x, bestTarget.y)) +
        bestTarget.jumpZ * 0.52 +
        (bestHitZone === 'head' ? 0.72 : bestHitZone === 'legs' ? 0.18 : 0.46)
      : clamp(shooterEyeBaseZ + 0.48 + (shotPitch * 0.65 * bestDist) / wallScaleRatio, 0.06, 2.2);
    tracers.push({
      x0: op.x + dx * 0.35,
      y0: op.y + dy * 0.35,
      z0: shooterEyeBaseZ + 0.44,
      x1: endX,
      y1: endY,
      z1: endZ,
      col: op.id === 'p2' ? '#34d399' : op.squad === 'you' ? (wep.id === 'awp' ? '#4ade80' : '#fef08a') : '#fb7185',
      life: op.id === 'p2' ? 0.2 : 0.14
    });

    if (bestTarget) {
      const isHeadshot = isHumanShooter
        ? bestHitZone === 'head'
        : bestHitZone === 'head' && Math.random() < (0.35 + aiProf.skill * 0.45);
      const baseDmg = op.squad === 'you' ? wep.dmg : Math.round(wep.dmg * (0.34 + aiProf.skill * 0.24));
      const zoneMult = isHeadshot ? wep.headMult : bestHitZone === 'legs' ? 0.78 : 1.0;
      const finalDmg = Math.max(8, Math.round(baseDmg * zoneMult));
      damageOperative(bestTarget, finalDmg, op, { weaponShort: wep.short, headshot: isHeadshot });
    }

    if (st.ammo <= 0 && st.reserve > 0) {
      setTimeout(() => {
        if (!finished && op.alive && op.arsenal[op.weaponIdx].ammo === 0) {
          startReload(op);
          if (op === p1) {
            d2Hype.tactical('fps_low_ammo', { cooldownMs: 13000 });
            if (bestTarget) d2Hype.coach('coach_fps_dry_fire', { cooldownMs: 22000 });
          }
        }
      }, 160);
    }

    if (wep.id === 'awp' && op.scoped) {
      op.scoped = false;
      if (op.id === 'p1') touchState.scopeToggled = false;
    }
    return true;
  }

  // =========================================================================
  // 9. ADAPTIVE DUAL-SIDE SMART AI (BOTH CT & T SIDES FOR ALLY & RIVALS!)
  // =========================================================================
  function steerAiToward(op, tx, ty, speed, dt) {
    op.bfsTimer -= dt;
    if (op.bfsTimer <= 0 || Math.hypot(op.bfsTarget.x - op.x, op.bfsTarget.y - op.y) < 0.28) {
      op.bfsTimer = 0.3;
      op.bfsTarget = computeBfsNextTarget(op.x, op.y, tx, ty);
    }

    op.stuckTimer += dt;
    if (op.stuckTimer >= 0.36) {
      const moved = Math.hypot(op.x - op.lastCheckX, op.y - op.lastCheckY);
      op.lastCheckX = op.x;
      op.lastCheckY = op.y;
      op.stuckTimer = 0;
      if (moved < 0.16 && Math.hypot(tx - op.x, ty - op.y) > 0.85) {
        const cx = Math.floor(op.x) + 0.5;
        const cy = Math.floor(op.y) + 0.5;
        if (!isWallAt(cx, cy)) {
          op.bfsTarget = { x: cx, y: cy };
          op.bfsTimer = 0.18;
        } else {
          op.bfsTarget = computeBfsNextTarget(op.x, op.y, tx, ty);
          op.bfsTimer = 0.24;
        }
      }
    }

    const dx = op.bfsTarget.x - op.x;
    const dy = op.bfsTarget.y - op.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.1) {
      const ux = dx / dist;
      const uy = dy / dist;
      tryMoveOperative(op, ux * speed, uy * speed, dt);
      op.speedMag = speed;
      return Math.atan2(uy, ux);
    }
    op.speedMag = 0;
    return op.angle;
  }

  function computeTargetAimPitch(shooter, target, dist) {
    const sZ = (typeof shooter.z === 'number' ? shooter.z : getElevationAt(shooter.x, shooter.y)) + shooter.jumpZ * 0.52;
    const tZ = (typeof target.z === 'number' ? target.z : getElevationAt(target.x, target.y)) + target.jumpZ * 0.52;
    return clamp(((tZ + 0.52 - sZ) * 0.92 - 0.5) * (1.55 / Math.max(1.4, dist)), -0.32, 0.32);
  }

  function shortCalloutLabel(x, y) {
    return getMapCallout(x, y).replace(/^📍\s*/, '').replace(/\s*\/.*$/, '');
  }

  function runAiCombatDuel(op, visibleFoe, foeDist, enemies, moveSpd, isFriendly, isClutch, dt) {
    op.aiStatus = isFriendly ? `Engaging ${op.team === 'ct' ? 'T' : 'CT'}!` : 'Engaging!';
    const aimAng = Math.atan2(visibleFoe.y - op.y, visibleFoe.x - op.x);
    const turnGain = isFriendly ? (isClutch ? 15 : 13) : 9.2;
    op.angle = wrapAngle(op.angle + wrapAngle(aimAng - op.angle) * Math.min(1, dt * turnGain));
    const wantPitch = computeTargetAimPitch(op, visibleFoe, foeDist);
    op.pitch += (wantPitch - op.pitch) * Math.min(1, dt * (isFriendly ? 10 : 7));

    op.strafeTimer -= dt;
    if (op.strafeTimer <= 0) {
      op.strafeTimer = (isFriendly ? 0.48 : 0.44) + Math.random() * 0.56;
      op.strafeDir *= -1;
    }
    let strafeAng = aimAng + Math.PI * 0.5 * op.strafeDir;
    if (isCircleBlocked(op.x + Math.cos(strafeAng) * 0.75, op.y + Math.sin(strafeAng) * 0.75, AI_RADIUS)) {
      op.strafeDir *= -1;
      strafeAng = aimAng + Math.PI * 0.5 * op.strafeDir;
    }
    const approach = foeDist > 8.5 ? 0.42 : foeDist < 3.2 ? -0.32 : 0.06;
    const strafeScale = isFriendly ? 0.66 : 0.74;
    const vx = Math.cos(strafeAng) * moveSpd * strafeScale + Math.cos(aimAng) * moveSpd * approach;
    const vy = Math.sin(strafeAng) * moveSpd * strafeScale + Math.sin(aimAng) * moveSpd * approach;
    tryMoveOperative(op, vx, vy, dt);
    op.speedMag = Math.hypot(vx, vy);

    // Friendly AI throws tactical HE frags at clumped/mid-range enemies!
    if (isFriendly && op.heCount > 0 && foeDist > 3.8 && foeDist < 12.5 && Math.abs(wrapAngle(aimAng - op.angle)) < 0.22) {
      const clumpDist = enemies.length >= 2 ? Math.hypot(enemies[0].x - enemies[1].x, enemies[0].y - enemies[1].y) : 99;
      if (Math.random() < (clumpDist < 4.5 ? dt * 1.4 : dt * 0.48)) {
        throwGrenade(op);
      }
    }

    op.fireBurstCd -= dt;
    if (op.fireBurstCd <= 0 && Math.abs(wrapAngle(aimAng - op.angle)) < 0.28) {
      const spread = isFriendly
        ? Math.max(0.42, (isClutch ? 0.92 : 1.04) - aiProf.skill * 0.44)
        : Math.max(0.6, 2.4 - aiProf.accuracy * 1.85);
      const fired = fireWeapon(op, spread);
      if (fired) {
        if (isFriendly) {
          if (op.burstLeft > 0) {
            op.burstLeft -= 1;
            op.fireBurstCd = 0.13;
          } else {
            op.burstLeft = 2;
            op.fireBurstCd = Math.max(0.28, (isClutch ? 0.42 : 0.5) - aiProf.skill * 0.18);
          }
        } else {
          op.fireBurstCd = Math.max(0.28, 0.92 - aiProf.skill * 0.48 + Math.random() * 0.34);
        }
      }
    }
  }

  // CT-SIDE AI: Runs for Ally P2 (Rounds 1–3) AND Evil CTs e1/e2 (Rounds 4–6)!
  function updateCtSideAi(ctOp, dt) {
    if (!ctOp.alive || roundPhase !== 'live') return;
    ctOp.defusing = false;
    ctOp.planting = false;

    const isFriendly = ctOp.squad === 'you';
    const isClutch = isFriendly ? !p1.alive : !getSquadOperatives('evil').every((o) => o.alive);
    const moveSpd = isFriendly
      ? (isClutch ? 3.8 : 3.55) * (0.94 + aiProf.skill * 0.14)
      : 2.85 * (0.88 + aiProf.skill * 0.25);
    const enemies = getOpposingOperatives(ctOp).filter((e) => e.alive);

    // Swap to Deagle if rifle runs completely dry
    const curWep = WEAPONS[ctOp.weaponIdx];
    const curSt = ctOp.arsenal[ctOp.weaponIdx];
    if (curSt.ammo === 0 && curSt.reserve === 0 && ctOp.weaponIdx !== 3) {
      switchWeapon(ctOp, 3);
    }

    // 1. Scan for visible T enemies & broadcast intel to squad
    let visibleFoe = null;
    let bestD = 999;
    for (const foe of enemies) {
      const d = Math.hypot(foe.x - ctOp.x, foe.y - ctOp.y);
      if (d < 25.0 && hasLineOfSight(ctOp.x, ctOp.y, foe.x, foe.y)) {
        if (isFriendly) {
          foe.lastSpottedT = animT;
          foe.lastSpottedX = foe.x;
          foe.lastSpottedY = foe.y;
        }
        if (d < bestD) {
          bestD = d;
          visibleFoe = foe;
        }
      }
    }

    // 2. Defuse planted C4 when standing on site (and clear OR low-fuse ninja defuse!)
    if (bomb.planted && !bomb.defused && !bomb.exploded) {
      const distBomb = Math.hypot(bomb.x - ctOp.x, bomb.y - ctOp.y);
      if (distBomb < 2.15 && (enemies.length === 0 || !visibleFoe || bomb.fuse < 5.5)) {
        ctOp.defusing = true;
        ctOp.speedMag = 0;
        ctOp.angle = Math.atan2(bomb.y - ctOp.y, bomb.x - ctOp.x);
        ctOp.pitch += (-0.18 - ctOp.pitch) * Math.min(1, dt * 6);
        if (ctOp.aiStatus !== 'Defusing C4!') {
          ctOp.aiStatus = 'Defusing C4!';
          if (isFriendly && !useSplitScreenNow) {
            addCallout(`🔧 ${ctOp.name.toUpperCase()} DEFUSING C4!`, 0, '#38bdf8', 16);
          } else if (!isFriendly) {
            addCallout(`⚠️ ${ctOp.name.toUpperCase()} IS DEFUSING C4!!`, 0, '#fb7185', 17);
            addCallout(`⚠️ ${ctOp.name.toUpperCase()} IS DEFUSING C4!!`, 1, '#fb7185', 17);
          }
        }
        return;
      }
    }

    // 3. Active Gunfight
    if (visibleFoe) {
      runAiCombatDuel(ctOp, visibleFoe, bestD, enemies, moveSpd, isFriendly, isClutch, dt);
      return;
    }

    ctOp.pitch += (0 - ctOp.pitch) * Math.min(1, dt * 5);
    if (ctOp.reloadT <= 0 && curSt.ammo < Math.ceil(curWep.mag * 0.4) && curSt.reserve > 0) {
      startReload(ctOp);
    }

    // 4. Tactical CT Rotation, Retake & Hold Angles
    let goalX = CT_HOLD_ANCHORS[0].x;
    let goalY = CT_HOLD_ANCHORS[0].y;
    let holdLookAng = null;
    let statusTxt = 'Holding Site';

    const spottedEnemy = enemies
      .filter((e) => (isFriendly ? e.lastSpottedT > 0 && animT - e.lastSpottedT < 6.5 : e.lastFiredT > 0 && animT - e.lastFiredT < 5.5))
      .sort((a, b) => Math.hypot(a.x - ctOp.x, a.y - ctOp.y) - Math.hypot(b.x - ctOp.x, b.y - ctOp.y))[0];

    if (bomb.planted && !bomb.defused && !bomb.exploded) {
      goalX = bomb.x;
      goalY = bomb.y;
      statusTxt = `Retaking Site ${bomb.site || 'C4'}`;
    } else if (spottedEnemy) {
      goalX = isFriendly ? spottedEnemy.lastSpottedX || spottedEnemy.x : spottedEnemy.x;
      goalY = isFriendly ? spottedEnemy.lastSpottedY || spottedEnemy.y : spottedEnemy.y;
      statusTxt = `Rotating ${shortCalloutLabel(goalX, goalY)}`;
    } else if (isFriendly && isClutch && enemies.length > 0) {
      const clutchTarget =
        enemies.find((e) => e.hasC4) ||
        enemies.slice().sort((a, b) => Math.hypot(a.x - ctOp.x, a.y - ctOp.y) - Math.hypot(b.x - ctOp.x, b.y - ctOp.y))[0];
      goalX = clutchTarget.x;
      goalY = clutchTarget.y;
      statusTxt = 'Clutch Hunting!';
    } else if (isFriendly && p1.alive && p1.y > 13.5 && Math.hypot(p1.x - ctOp.x, p1.y - ctOp.y) > 4.5) {
      goalX = p1.x;
      goalY = p1.y;
      statusTxt = 'Supporting You';
    } else {
      ctOp.holdRotateT -= dt;
      if (ctOp.holdRotateT <= 0) {
        ctOp.holdRotateT = 3.8 + Math.random() * 2.4;
        let pool;
        if (isFriendly) {
          pool = p1.alive
            ? p1.x > 21.5
              ? [2, 3, 4, 5, 6]
              : p1.x < 12.5
              ? [0, 1, 2, 3, 7]
              : [1, 2, 4, 6, 7]
            : [1, 2, 4, 6, 7];
        } else {
          // Evil CTs split coverage cleanly: e1 covers A/Mid/Long, e2 covers B/Mid/Short!
          pool = ctOp.id === 'e1' ? [0, 1, 2, 7] : [6, 5, 3, 4];
        }
        const nextChoices = pool.filter((idx) => idx !== ctOp.holdAnchorIdx);
        ctOp.holdAnchorIdx = nextChoices[Math.floor(Math.random() * nextChoices.length)] ?? pool[0];
      }
      const anchor = CT_HOLD_ANCHORS[ctOp.holdAnchorIdx % CT_HOLD_ANCHORS.length];
      goalX = anchor.x;
      goalY = anchor.y;
      holdLookAng = anchor.lookAng;
      statusTxt = anchor.label;
    }

    ctOp.aiStatus = statusTxt;
    const dGoal = Math.hypot(goalX - ctOp.x, goalY - ctOp.y);
    if (dGoal > 1.15) {
      const moveAng = steerAiToward(ctOp, goalX, goalY, moveSpd, dt);
      ctOp.angle = wrapAngle(ctOp.angle + wrapAngle(moveAng - ctOp.angle) * Math.min(1, dt * 8.5));
    } else {
      const jiggle = Math.sin(animT * 2.4 + (ctOp.id === 'e2' ? 1.5 : 0)) * 0.8;
      const baseLook = holdLookAng ?? Math.PI * 0.5;
      const perpAng = baseLook + Math.PI * 0.5;
      const jx = Math.cos(perpAng) * jiggle;
      const jy = Math.sin(perpAng) * jiggle;
      if (!isCircleBlocked(ctOp.x + jx * 0.35, ctOp.y + jy * 0.35, AI_RADIUS)) {
        tryMoveOperative(ctOp, jx, jy, dt);
        ctOp.speedMag = Math.abs(jiggle);
      } else {
        ctOp.speedMag = 0;
      }
      const targetScan = baseLook + Math.sin(animT * 1.8 + (ctOp.id === 'e2' ? 2.0 : 0)) * 0.42;
      ctOp.angle = wrapAngle(ctOp.angle + wrapAngle(targetScan - ctOp.angle) * Math.min(1, dt * 5.0));
    }
  }

  // T-SIDE AI: Runs for Evil Ts e1/e2 (Rounds 1–3) AND Smart Ally P2 (Rounds 4–6)!
  function updateTSideAi(tOp, dt) {
    if (!tOp.alive || roundPhase !== 'live') return;
    tOp.defusing = false;
    tOp.planting = false;

    const isFriendly = tOp.squad === 'you';
    const isClutch = isFriendly && !p1.alive;
    const moveSpd = isFriendly
      ? (isClutch ? 3.85 : 3.6) * (0.94 + aiProf.skill * 0.14)
      : 2.75 * (0.85 + aiProf.skill * 0.28);
    const enemies = getOpposingOperatives(tOp).filter((e) => e.alive);

    // Swap to Deagle if rifle runs dry
    const curWep = WEAPONS[tOp.weaponIdx];
    const curSt = tOp.arsenal[tOp.weaponIdx];
    if (curSt.ammo === 0 && curSt.reserve === 0 && tOp.weaponIdx !== 3) {
      switchWeapon(tOp, 3);
    }

    // 1. Scan for visible CT defenders
    let visibleFoe = null;
    let closestDist = 999;
    for (const c of enemies) {
      const d = Math.hypot(c.x - tOp.x, c.y - tOp.y);
      if (d < 24.0 && hasLineOfSight(tOp.x, tOp.y, c.x, c.y)) {
        if (isFriendly) {
          c.lastSpottedT = animT;
          c.lastSpottedX = c.x;
          c.lastSpottedY = c.y;
        }
        if (d < closestDist) {
          closestDist = d;
          visibleFoe = c;
        }
      }
    }

    // 2. C4 Bomb Planting when standing on a bombsite!
    const currentSite = getSiteAt(tOp.x, tOp.y, 0.1);
    const canPlantNow =
      !bomb.planted &&
      !bomb.exploded &&
      !bomb.defused &&
      currentSite &&
      (isFriendly
        ? !visibleFoe && (!p1.alive || (!p1.planting && Math.hypot(p1.x - currentSite.x, p1.y - currentSite.y) > 4.2))
        : tOp.hasC4 && (!visibleFoe || closestDist > 4.5));

    if (canPlantNow) {
      tOp.planting = true;
      tOp.speedMag = 0;
      if (visibleFoe) {
        tOp.angle = Math.atan2(visibleFoe.y - tOp.y, visibleFoe.x - tOp.x);
      } else {
        tOp.pitch += (-0.18 - tOp.pitch) * Math.min(1, dt * 6);
      }
      if (tOp.aiStatus !== 'Planting C4!') {
        tOp.aiStatus = 'Planting C4!';
        if (isFriendly && !useSplitScreenNow) {
          addCallout(`💣 ${tOp.name.toUpperCase()} PLANTING C4 AT ${currentSite.label}!`, 0, '#fde047', 16);
        }
      }
      return;
    }

    // 3. Active Gunfight
    if (visibleFoe) {
      runAiCombatDuel(tOp, visibleFoe, closestDist, enemies, moveSpd, isFriendly, isClutch, dt);
      return;
    }

    tOp.pitch += (0 - tOp.pitch) * Math.min(1, dt * 5);
    if (tOp.reloadT <= 0 && curSt.ammo < Math.ceil(curWep.mag * 0.4) && curSt.reserve > 0) {
      startReload(tOp);
    }

    // 4. Post-Plant Bomb Defense (Guard C4 against defusing CTs!)
    if (bomb.planted && !bomb.defused && !bomb.exploded) {
      const offX = tOp.id === 'e1' || tOp.id === 'p2' ? -1.8 : 1.9;
      const offY = tOp.id === 'e1' || tOp.id === 'p2' ? 1.5 : -1.3;
      const guardX = bomb.x + offX;
      const guardY = bomb.y + offY;
      const gd = Math.hypot(guardX - tOp.x, guardY - tOp.y);
      tOp.aiStatus = `Guarding Site ${bomb.site || 'C4'}`;
      if (gd > 1.45) {
        const moveAng = steerAiToward(tOp, guardX, guardY, moveSpd, dt);
        tOp.angle = wrapAngle(tOp.angle + wrapAngle(moveAng - tOp.angle) * Math.min(1, dt * 7));
      } else {
        tOp.speedMag = 0;
        const lookToBomb = Math.atan2(bomb.y - tOp.y, bomb.x - tOp.x);
        const scan = lookToBomb + Math.sin(animT * 1.6 + (tOp.id === 'e1' ? 0 : 2)) * 0.65;
        tOp.angle = wrapAngle(tOp.angle + wrapAngle(scan - tOp.angle) * Math.min(1, dt * 5));
      }
      return;
    }

    // 5. Pre-Plant Offensive Push (Smart Ally P2 pushes WITH you or executes Dust2 Strat; Evil Ts execute Strat!)
    if (isFriendly) {
      const spottedCt = enemies
        .filter((e) => e.lastSpottedT > 0 && animT - e.lastSpottedT < 6.0)
        .sort((a, b) => Math.hypot(a.x - tOp.x, a.y - tOp.y) - Math.hypot(b.x - tOp.x, b.y - tOp.y))[0];

      if (spottedCt) {
        tOp.aiStatus = `Trading ${shortCalloutLabel(spottedCt.lastSpottedX, spottedCt.lastSpottedY)}`;
        const moveAng = steerAiToward(tOp, spottedCt.lastSpottedX, spottedCt.lastSpottedY, moveSpd, dt);
        tOp.angle = wrapAngle(tOp.angle + wrapAngle(moveAng - tOp.angle) * Math.min(1, dt * 8));
        return;
      }

      if (p1.alive && p1.y < 29.0 && Math.hypot(p1.x - tOp.x, p1.y - tOp.y) > 3.8) {
        // Push Long A / Catwalk / B Tunnels right alongside P1 to clear & trade!
        tOp.aiStatus = `Pushing w/ ${p1.name.slice(0, 7)}`;
        const moveAng = steerAiToward(tOp, p1.x, p1.y, moveSpd, dt);
        tOp.angle = wrapAngle(tOp.angle + wrapAngle(moveAng - tOp.angle) * Math.min(1, dt * 8));
        return;
      }
    }

    const wps = tOp.strat?.waypoints || T_STRATS[0].waypoints;
    const curWp = wps[Math.min(tOp.wpIdx, wps.length - 1)];
    if (Math.hypot(curWp.x - tOp.x, curWp.y - tOp.y) < 1.25 && tOp.wpIdx < wps.length - 1) {
      tOp.wpIdx += 1;
    }
    const nextWp = wps[Math.min(tOp.wpIdx, wps.length - 1)];
    tOp.aiStatus = `Executing ${tOp.strat?.name || 'Site Push'}`;
    const moveAng = steerAiToward(tOp, nextWp.x, nextWp.y, moveSpd, dt);
    tOp.angle = wrapAngle(tOp.angle + wrapAngle(moveAng - tOp.angle) * Math.min(1, dt * 7));
  }

  // =========================================================================
  // 10. BUILD HTML STAGE + BESPOKE MOBILE FPS TOUCH HUD
  // =========================================================================
  container.innerHTML = `
    <div class="modal-card mg-card" style="max-width:960px;">
      <div class="between" style="margin-bottom:6px;gap:8px;flex-wrap:wrap;">
        <div>
          <span class="tag tag-gold">🎯 CS 1.6 DE_DUST2 · 2v2 WINGMAN · 3 CT + 3 T</span>
          <span class="tag ${aiProf.tierCls}" style="margin-left:4px;">${esc(aiProf.badge)}</span>
          <span class="tag tag-emerald" id="d2-p2-seat" style="margin-left:4px;">${esc(getActiveP2SeatBadge(aiProf.mmr))}</span>
        </div>
        <div class="row" style="gap:5px;">
          <button type="button" id="d2-split-btn" class="btn btn-ghost btn-xs" title="Toggle 2P Local Split-Screen (Arrows + Enter / Pad 2)">👥 2P Split</button>
          <button type="button" id="d2-finish-now" class="btn btn-ghost btn-xs">✓ Finish</button>
          <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
        </div>
      </div>
      ${renderMgQolToolbarHtml()}
      <div class="mg-hud" style="margin-bottom:4px;">
        <div class="metric-pill"><strong id="d2-side-badge" style="color:${firstHalfSide === 'ct' ? '#38bdf8' : '#fbbf24'};">HALF 1 (${firstHalfSide.toUpperCase()})</strong> · R<strong id="d2-round">1</strong>/${TOTAL_ROUNDS} · YOU <strong id="d2-you-score" style="color:${firstHalfSide === 'ct' ? '#38bdf8' : '#fbbf24'};">0</strong>–<strong id="d2-evil-score" style="color:#fb7185;">0</strong> EVIL</div>
        <div class="metric-pill">❤️ HP: <strong id="d2-hp" style="color:#9cf5d2;">100</strong></div>
        <div class="metric-pill" id="d2-mate-pill"><span style="color:#34d399;">★ ALLY</span> ${esc(partnerLabel)} (${firstHalfSide.toUpperCase()}): <strong style="color:#34d399;">100 HP</strong></div>
        <div class="metric-pill">🔫 <strong id="d2-wep" style="color:#fef08a;">${firstHalfSide === 'ct' ? 'M4A1-S' : 'AK-47'}</strong> <span id="d2-ammo">30/90</span></div>
        <div class="metric-pill" id="d2-loc-pill">📍 ${firstHalfSide === 'ct' ? 'CT SPAWN' : 'T SPAWN'}</div>
        <div class="metric-pill">💥 K: <strong id="d2-kills" style="color:#fde047;">0</strong> · HS: <strong id="d2-hs" style="color:#f472b6;">0</strong></div>
      </div>
      <canvas id="dust2-canvas" class="mg-canvas" width="${W}" height="${H}" style="cursor:crosshair;border-color:rgba(245,158,11,0.68);touch-action:none;"></canvas>
      <div class="between" style="margin-top:5px;gap:6px;flex-wrap:wrap;">
        <div class="row" style="gap:4px;flex-wrap:wrap;">
          <button type="button" class="btn btn-gold btn-xs" data-d2-wep="0">1: M4A1-S</button>
          <button type="button" class="btn btn-ghost btn-xs" data-d2-wep="1">2: AK-47</button>
          <button type="button" class="btn btn-ghost btn-xs" data-d2-wep="2">3: AWP</button>
          <button type="button" class="btn btn-ghost btn-xs" data-d2-wep="3">4: Deagle</button>
          <button type="button" id="d2-he-btn" class="btn btn-ghost btn-xs">💣 HE [G]</button>
          <button type="button" id="d2-lock-btn" class="btn btn-primary btn-xs">🖱️ Mouse Aim Lock</button>
        </div>
        <div class="dim" style="font-size:0.7rem;">
          PC: Click Aim · WASD Move · LMB Fire · RMB Scope · R Reload · E Plant/Defuse · G HE · Space Hop | Xbox: L-Stick Move · R-Stick Aim · RT Fire · LT Scope · X Reload/Plant/Defuse · Y Swap · B HE
        </div>
      </div>
    </div>
  `;

  const mgCard = container.querySelector('.modal-card');
  const canvas = document.getElementById('dust2-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const sideBadgeEl = document.getElementById('d2-side-badge');
  const roundEl = document.getElementById('d2-round');
  const youScoreEl = document.getElementById('d2-you-score');
  const evilScoreEl = document.getElementById('d2-evil-score');
  const hpEl = document.getElementById('d2-hp');
  const matePillEl = document.getElementById('d2-mate-pill');
  const wepEl = document.getElementById('d2-wep');
  const ammoEl = document.getElementById('d2-ammo');
  const locEl = document.getElementById('d2-loc-pill');
  const killsEl = document.getElementById('d2-kills');
  const hsEl = document.getElementById('d2-hs');
  const seatEl = document.getElementById('d2-p2-seat');
  const splitBtn = document.getElementById('d2-split-btn');
  let lastHudSig = '';

  function finish() {
    if (finished) return;
    finished = true;
    cleanupDust2Arena3d();
    const tieWin = blueScore === redScore && (totalKills > enemyTotalKills || (totalKills === enemyTotalKills && teamTotalDamage >= enemyTotalDamage));
    const won = blueScore > redScore || tieWin;
    const pct = clamp(
      Math.round((won ? 62 : 34) + blueScore * 6 + totalKills * 2.5 + totalHeadshots * 3.5 + (totalDefuses + totalPlants) * 6),
      28,
      100
    );
    if (won) burstGoldConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 34);
    onComplete?.({
      pct,
      grade: gradeFromScore(pct),
      won,
      outcomeSummary: won
        ? `Your squad conquered de_dust2 (${blueScore}–${redScore} across CT & T)! ${totalKills} Kills (${totalHeadshots} HS, ${totalPlants} Plants, ${totalDefuses} Defuses)!`
        : `Evil Rivals took de_dust2 (${redScore}–${blueScore}) — ${totalKills} Kills (${totalHeadshots} HS). Run it back on Long A!`,
      streak: Math.max(1, bestStreak),
      teamMmr: teamMmrVal,
      opponentMmr: enemyMmrVal,
      coopBonus: true,
      practiceMode: getMinigameAssists().practiceMode
    });
  }

  const unbindQol = bindMgQolToolbar(container, {
    gameId: 'arcade_dust2',
    gameTitle: 'CS 1.6 de_dust2 2v2',
    charId: charDef?.id || '',
    onPauseToggle: () => {
      paused = !paused;
      lastTs = performance.now();
      if (paused && document.pointerLockElement === canvas) {
        try {
          document.exitPointerLock?.();
        } catch {}
      }
      return paused;
    },
    onRestart: () => mountDust2Arena3d(container, opts),
    onTeamBoost: () => {
      if (p1.alive) {
        p1.hp = Math.min(p1.maxHp, p1.hp + 45);
        p1.heCount = Math.min(3, p1.heCount + 1);
        p1.arsenal[p1.weaponIdx].ammo = WEAPONS[p1.weaponIdx].mag;
      }
      if (p2.alive) {
        p2.hp = Math.min(p2.maxHp, p2.hp + 45);
        p2.heCount = Math.min(3, p2.heCount + 1);
        p2.arsenal[p2.weaponIdx].ammo = WEAPONS[p2.weaponIdx].mag;
      }
      audio.playSuccess();
      addCallout('⚡ TACTICAL MEDKIT & AMMO RESUPPLY!', 0, '#9cf5d2', 17);
      addCallout('⚡ TACTICAL MEDKIT & AMMO RESUPPLY!', 1, '#9cf5d2', 17);
    }
  });

  if (mgCard) {
    mgCard.querySelectorAll('.mlbb-touch-hud').forEach((n) => n.remove());
  }

  let touchHudEl = null;
  const touchCleanupFns = [];

  if (mgCard && isTouchDevice) {
    touchHudEl = document.createElement('div');
    touchHudEl.id = 'dust2-touch-hud';
    touchHudEl.className = 'mlbb-touch-hud dust2-touch-hud';
    touchHudEl.innerHTML = `
      <!-- LEFT FLOATING ANALOG MOVE STICK (38% x 58%) -->
      <div class="mlbb-stick-zone" data-d2-stick-zone style="width:38%;height:58%;">
        <div class="mlbb-stick-base" data-d2-stick-base>
          <div class="mlbb-stick-ring"></div>
          <div class="mlbb-stick-dir mlbb-dir-n">▲</div>
          <div class="mlbb-stick-dir mlbb-dir-s">▼</div>
          <div class="mlbb-stick-dir mlbb-dir-w">◀</div>
          <div class="mlbb-stick-dir mlbb-dir-e">▶</div>
          <div class="mlbb-stick-knob" data-d2-stick-knob></div>
        </div>
      </div>

      <!-- RIGHT HALF TOUCH-DRAG 360° AIM ZONE -->
      <div data-d2-look-zone style="position:absolute;left:38%;top:0;right:0;bottom:0;pointer-events:auto;touch-action:none;"></div>

      <!-- CRISP ERGONOMIC MOBILE FPS ACTION BUTTONS (BOTTOM-RIGHT) -->
      <div style="position:absolute;right:12px;bottom:12px;width:196px;height:186px;pointer-events:none;z-index:26;">
        <!-- BIG RED FIRE BUTTON (Hold to Auto-Fire + Slide to Aim!) -->
        <button type="button" data-d2-btn="fire" style="position:absolute;right:4px;bottom:4px;width:76px;height:76px;border-radius:50%;border:2.5px solid #fde047;background:radial-gradient(circle at 35% 30%, rgba(248,113,113,0.92), rgba(185,28,28,0.86));color:#fff;font-weight:900;font-size:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;pointer-events:auto;touch-action:none;">
          <span style="font-size:21px;line-height:1;">🔥</span>
          <span>FIRE</span>
        </button>

        <!-- SCOPE / ADS TOGGLE -->
        <button type="button" data-d2-btn="scope" style="position:absolute;right:88px;bottom:14px;width:54px;height:54px;border-radius:50%;border:2px solid rgba(56,189,248,0.85);background:rgba(15,23,42,0.74);color:#e0f2fe;font-weight:800;font-size:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;">
          <span style="font-size:16px;line-height:1;">🎯</span>
          <span>SCOPE</span>
        </button>

        <!-- SWAP WEAPON -->
        <button type="button" data-d2-btn="swap" style="position:absolute;right:78px;bottom:76px;width:54px;height:54px;border-radius:50%;border:2px solid rgba(250,204,21,0.82);background:rgba(15,23,42,0.74);color:#fef08a;font-weight:800;font-size:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;">
          <span style="font-size:15px;line-height:1;">🔫</span>
          <span data-d2-swap-lbl>M4A1</span>
        </button>

        <!-- RELOAD -->
        <button type="button" data-d2-btn="reload" style="position:absolute;right:14px;bottom:88px;width:52px;height:52px;border-radius:50%;border:2px solid rgba(148,163,184,0.8);background:rgba(15,23,42,0.74);color:#f1f5f9;font-weight:800;font-size:9.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;">
          <span style="font-size:15px;line-height:1;">🔄</span>
          <span>RLD</span>
        </button>

        <!-- HE GRENADE -->
        <button type="button" data-d2-btn="he" style="position:absolute;right:142px;bottom:68px;width:50px;height:50px;border-radius:50%;border:2px solid rgba(251,146,60,0.86);background:rgba(30,18,12,0.78);color:#fed7aa;font-weight:800;font-size:9.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;">
          <span style="font-size:15px;line-height:1;">💣</span>
          <span data-d2-he-lbl>HE×2</span>
        </button>

        <!-- HOP PEEK -->
        <button type="button" data-d2-btn="hop" style="position:absolute;right:142px;bottom:10px;width:46px;height:46px;border-radius:50%;border:1.8px solid rgba(52,211,153,0.82);background:rgba(12,32,28,0.74);color:#a7f3d0;font-weight:800;font-size:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;">
          <span style="font-size:14px;line-height:1;">⬆️</span>
          <span>HOP</span>
        </button>

        <!-- CONTEXTUAL DEFUSE (CT) / PLANT C4 (T) BUTTON (1-Tap Auto-Latch, contextmenu blocked!) -->
        <button type="button" data-d2-btn="defuse" style="display:none;position:absolute;right:64px;bottom:136px;padding:8px 15px;border-radius:999px;border:2px solid #38bdf8;background:rgba(8,47,73,0.92);color:#e0f2fe;font-weight:900;font-size:11px;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;white-space:nowrap;">
          🔧 TAP DEFUSE
        </button>
      </div>
    `;
    mgCard.appendChild(touchHudEl);

    const stickZone = touchHudEl.querySelector('[data-d2-stick-zone]');
    const stickBase = touchHudEl.querySelector('[data-d2-stick-base]');
    const stickKnob = touchHudEl.querySelector('[data-d2-stick-knob]');
    const lookZone = touchHudEl.querySelector('[data-d2-look-zone]');
    const fireBtn = touchHudEl.querySelector('[data-d2-btn="fire"]');
    const scopeBtn = touchHudEl.querySelector('[data-d2-btn="scope"]');
    const swapBtn = touchHudEl.querySelector('[data-d2-btn="swap"]');
    const reloadBtn = touchHudEl.querySelector('[data-d2-btn="reload"]');
    const heBtn = touchHudEl.querySelector('[data-d2-btn="he"]');
    const hopBtn = touchHudEl.querySelector('[data-d2-btn="hop"]');
    const actionBtn = touchHudEl.querySelector('[data-d2-btn="defuse"]');

    const resetTouchStick = () => {
      touchState.stickPid = null;
      touchState.moveX = 0;
      touchState.moveY = 0;
      if (stickBase) {
        stickBase.classList.remove('is-active');
        stickBase.style.left = '';
        stickBase.style.top = '';
      }
      if (stickKnob) stickKnob.style.transform = 'translate(-50%, -50%)';
    };

    const onStickDown = (e) => {
      if (touchState.stickPid !== null) return;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      const rect = stickZone.getBoundingClientRect();
      const loc = mapClientToLocalZone(rect, e.clientX, e.clientY);
      touchState.stickPid = e.pointerId;
      touchState.stickOriginX = clamp(loc.x, 44, Math.max(48, loc.width - 44));
      touchState.stickOriginY = clamp(loc.y, 44, Math.max(48, loc.height - 44));
      if (stickBase) {
        stickBase.classList.add('is-active');
        stickBase.style.left = `${touchState.stickOriginX}px`;
        stickBase.style.top = `${touchState.stickOriginY}px`;
      }
      touchState.moveX = 0;
      touchState.moveY = 0;
    };

    const onLookDown = (e) => {
      if (touchState.lookPid !== null) return;
      if (e.cancelable) e.preventDefault();
      touchState.lookPid = e.pointerId;
      touchState.lookLastX = e.clientX;
      touchState.lookLastY = e.clientY;
    };

    const onFireDown = (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (!p1.alive) return;
      touchState.actionLatched = false;
      touchState.firePid = e.pointerId;
      touchState.fireLastX = e.clientX;
      touchState.fireLastY = e.clientY;
      touchState.fireHeld = true;
      fireWeapon(p1, 1.0);
    };

    const onActionDown = (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (!p1.alive) return;
      touchState.actionPid = e.pointerId;
      touchState.actionHeld = true;
      // 1-Tap Auto-Latch (tap once to start Defusing/Planting hands-free, tap again or fire to cancel!)
      touchState.actionLatched = !touchState.actionLatched;
      if (touchState.actionLatched) audio.playClick();
    };

    const onBlockContextMenu = (e) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };
    const onBlockTouchCallout = (e) => {
      if (e.cancelable) e.preventDefault();
    };

    const onGlobalTouchMove = (e) => {
      if (e.pointerId === touchState.stickPid && stickZone) {
        const rect = stickZone.getBoundingClientRect();
        const loc = mapClientToLocalZone(rect, e.clientX, e.clientY);
        const dx = loc.x - touchState.stickOriginX;
        const dy = loc.y - touchState.stickOriginY;
        const maxR = 46;
        const d = Math.hypot(dx, dy);
        const clampedD = Math.min(maxR, d);
        const nx = d > 0.01 ? (dx / d) * (clampedD / maxR) : 0;
        const ny = d > 0.01 ? (dy / d) * (clampedD / maxR) : 0;
        touchState.moveX = Math.abs(nx) < 0.1 ? 0 : nx;
        touchState.moveY = Math.abs(ny) < 0.1 ? 0 : ny;
        if (stickKnob) {
          stickKnob.style.transform = `translate(calc(-50% + ${(nx * 36).toFixed(1)}px), calc(-50% + ${(ny * 36).toFixed(1)}px))`;
        }
      } else if (e.pointerId === touchState.lookPid) {
        const rawDx = e.clientX - touchState.lookLastX;
        const rawDy = e.clientY - touchState.lookLastY;
        touchState.lookLastX = e.clientX;
        touchState.lookLastY = e.clientY;
        if (!p1.alive) return;
        const loc = mapScreenDeltaToLocal(rawDx, rawDy);
        const sens = p1.scoped ? 0.0036 : 0.0068;
        p1.angle = wrapAngle(p1.angle + loc.dx * sens);
        p1.pitch = clamp(p1.pitch - loc.dy * sens * 0.52, -0.36, 0.36);
      } else if (e.pointerId === touchState.firePid) {
        const rawDx = e.clientX - touchState.fireLastX;
        const rawDy = e.clientY - touchState.fireLastY;
        touchState.fireLastX = e.clientX;
        touchState.fireLastY = e.clientY;
        if (!p1.alive) return;
        const loc = mapScreenDeltaToLocal(rawDx, rawDy);
        const sens = p1.scoped ? 0.0028 : 0.0052;
        p1.angle = wrapAngle(p1.angle + loc.dx * sens);
        p1.pitch = clamp(p1.pitch - loc.dy * sens * 0.46, -0.36, 0.36);
      }
    };

    const onGlobalTouchEnd = (e) => {
      if (e.pointerId === touchState.stickPid) resetTouchStick();
      if (e.pointerId === touchState.lookPid) touchState.lookPid = null;
      if (e.pointerId === touchState.firePid) {
        touchState.firePid = null;
        touchState.fireHeld = false;
      }
      if (e.pointerId === touchState.actionPid) {
        touchState.actionPid = null;
        touchState.actionHeld = false;
      }
    };

    const onWindowBlur = () => {
      resetTouchStick();
      touchState.lookPid = null;
      touchState.firePid = null;
      touchState.fireHeld = false;
      touchState.actionPid = null;
      touchState.actionHeld = false;
      touchState.actionLatched = false;
    };

    const onScopeTap = (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (!p1.alive) return;
      touchState.scopeToggled = !touchState.scopeToggled;
      p1.scoped = touchState.scopeToggled;
      audio.playClick();
    };
    const onSwapTap = (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (!p1.alive) return;
      switchWeapon(p1, p1.weaponIdx + 1);
    };
    const onReloadTap = (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (!p1.alive) return;
      startReload(p1);
    };
    const onHeTap = (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (!p1.alive) return;
      throwGrenade(p1);
    };
    const onHopTap = (e) => {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      if (p1.alive && p1.jumpZ <= 0.01) {
        p1.jumpVz = 2.9;
        audio.playArcadeFoley('jump_boing');
      }
    };

    stickZone.addEventListener('pointerdown', onStickDown);
    lookZone.addEventListener('pointerdown', onLookDown);
    fireBtn.addEventListener('pointerdown', onFireDown);
    scopeBtn.addEventListener('pointerdown', onScopeTap);
    swapBtn.addEventListener('pointerdown', onSwapTap);
    reloadBtn.addEventListener('pointerdown', onReloadTap);
    heBtn.addEventListener('pointerdown', onHeTap);
    hopBtn.addEventListener('pointerdown', onHopTap);
    actionBtn.addEventListener('pointerdown', onActionDown);
    touchHudEl.addEventListener('contextmenu', onBlockContextMenu);
    touchHudEl.addEventListener('selectstart', onBlockContextMenu);
    touchHudEl.addEventListener('touchstart', onBlockTouchCallout, { passive: false });
    mgCard.addEventListener('contextmenu', onBlockContextMenu);
    window.addEventListener('pointermove', onGlobalTouchMove, { passive: true });
    window.addEventListener('pointerup', onGlobalTouchEnd, { passive: true });
    window.addEventListener('pointercancel', onGlobalTouchEnd, { passive: true });
    window.addEventListener('blur', onWindowBlur);

    touchCleanupFns.push(() => {
      stickZone.removeEventListener('pointerdown', onStickDown);
      lookZone.removeEventListener('pointerdown', onLookDown);
      fireBtn.removeEventListener('pointerdown', onFireDown);
      scopeBtn.removeEventListener('pointerdown', onScopeTap);
      swapBtn.removeEventListener('pointerdown', onSwapTap);
      reloadBtn.removeEventListener('pointerdown', onReloadTap);
      heBtn.removeEventListener('pointerdown', onHeTap);
      hopBtn.removeEventListener('pointerdown', onHopTap);
      actionBtn.removeEventListener('pointerdown', onActionDown);
      touchHudEl.removeEventListener('contextmenu', onBlockContextMenu);
      touchHudEl.removeEventListener('selectstart', onBlockContextMenu);
      touchHudEl.removeEventListener('touchstart', onBlockTouchCallout);
      mgCard.removeEventListener('contextmenu', onBlockContextMenu);
      window.removeEventListener('pointermove', onGlobalTouchMove);
      window.removeEventListener('pointerup', onGlobalTouchEnd);
      window.removeEventListener('pointercancel', onGlobalTouchEnd);
      window.removeEventListener('blur', onWindowBlur);
      touchHudEl?.remove();
    });
  }

  // =========================================================================
  // 11. PC MOUSE (POINTER LOCK + DRAG FALLBACK), KEYBOARD & XBOX INPUT BINDING
  // =========================================================================
  const onPointerLockChange = () => {
    pointerLocked = document.pointerLockElement === canvas;
    const lockBtn = document.getElementById('d2-lock-btn');
    if (lockBtn) {
      lockBtn.textContent = pointerLocked ? '🔒 Mouse Locked [ESC]' : '🖱️ Mouse Aim Lock';
      lockBtn.classList.toggle('btn-gold', pointerLocked);
    }
  };
  document.addEventListener('pointerlockchange', onPointerLockChange);

  const onCanvasMouseDown = (e) => {
    if (isTouchDevice || paused || finished) return;
    if (e.button === 2) {
      e.preventDefault();
      if (!p1.alive) return;
      mouseState.rightDown = true;
      p1.scoped = true;
      audio.playClick();
      return;
    }
    if (e.button !== 0) return;
    if (!pointerLocked && canvas.requestPointerLock) {
      try {
        canvas.requestPointerLock();
      } catch {}
    }
    if (!p1.alive) return;
    mouseState.down = true;
    mouseState.dragging = !pointerLocked;
    mouseState.dragStartX = e.clientX;
    mouseState.dragStartY = e.clientY;
    mouseState.lastX = e.clientX;
    mouseState.lastY = e.clientY;
    mouseState.movedDist = 0;

    fireWeapon(p1, 1.0);
  };

  const onWindowMouseMove = (e) => {
    if (isTouchDevice || paused || finished || !p1.alive) return;
    if (pointerLocked) {
      const sens = p1.scoped ? 0.0014 : 0.0028;
      p1.angle = wrapAngle(p1.angle + (e.movementX || 0) * sens);
      p1.pitch = clamp(p1.pitch - (e.movementY || 0) * sens * 0.52, -0.36, 0.36);
    } else if (mouseState.dragging) {
      const dx = e.clientX - mouseState.lastX;
      const dy = e.clientY - mouseState.lastY;
      mouseState.lastX = e.clientX;
      mouseState.lastY = e.clientY;
      mouseState.movedDist += Math.abs(dx) + Math.abs(dy);
      const sens = p1.scoped ? 0.0025 : 0.0052;
      p1.angle = wrapAngle(p1.angle + dx * sens);
      p1.pitch = clamp(p1.pitch - dy * sens * 0.52, -0.36, 0.36);
    }
  };

  const onWindowMouseUp = (e) => {
    if (e.button === 2) {
      mouseState.rightDown = false;
      p1.scoped = false;
    }
    if (e.button === 0) {
      mouseState.down = false;
      mouseState.dragging = false;
    }
  };

  const onCanvasContextMenu = (e) => e.preventDefault();

  canvas.addEventListener('mousedown', onCanvasMouseDown);
  canvas.addEventListener('contextmenu', onCanvasContextMenu);
  window.addEventListener('mousemove', onWindowMouseMove);
  window.addEventListener('mouseup', onWindowMouseUp);

  const onKeyDown = (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    keys[k] = true;
    keys[e.key] = true;
    keys[e.code] = true;

    if (k === 'p') {
      container.querySelector('[data-mg-qol-pause]')?.click();
      return;
    }
    if (paused || finished) return;

    if (k === '1') switchWeapon(p1, 0);
    else if (k === '2') switchWeapon(p1, 1);
    else if (k === '3') switchWeapon(p1, 2);
    else if (k === '4') switchWeapon(p1, 3);
    else if (k === 'r') startReload(p1);
    else if (k === 'g') throwGrenade(p1);
    else if (e.code === 'Space') {
      e.preventDefault();
      if (p1.alive && p1.jumpZ <= 0.01) {
        p1.jumpVz = 2.95;
        audio.playArcadeFoley('jump_boing');
      }
    } else if (k === 'f') {
      fireWeapon(p1, 1.0);
    } else if (
      !isTouchDevice &&
      !e.repeat &&
      (k === '/' ||
        (e.code === 'Enter' &&
          roundPhase === 'live' &&
          e.target?.tagName !== 'BUTTON' &&
          (manualSplitScreen || (p2LocalKeyTs > 0 && performance.now() - p2LocalKeyTs < P2_LOCAL_KEY_TIMEOUT_MS))))
    ) {
      p2LocalKeyTs = performance.now();
      fireWeapon(p2, 1.0);
    } else if (
      !isTouchDevice &&
      e.code === 'ShiftRight' &&
      (manualSplitScreen || (p2LocalKeyTs > 0 && performance.now() - p2LocalKeyTs < P2_LOCAL_KEY_TIMEOUT_MS))
    ) {
      p2LocalKeyTs = performance.now();
      switchWeapon(p2, p2.weaponIdx + 1);
    } else if (!isTouchDevice && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      p2LocalKeyTs = performance.now();
    } else if (
      !isTouchDevice &&
      e.key.startsWith('Arrow') &&
      (manualSplitScreen || (p2LocalKeyTs > 0 && performance.now() - p2LocalKeyTs < P2_LOCAL_KEY_TIMEOUT_MS))
    ) {
      e.preventDefault();
      p2LocalKeyTs = performance.now();
    }
  };

  const onKeyUp = (e) => {
    const k = e.key.toLowerCase();
    keys[k] = false;
    keys[e.key] = false;
    keys[e.code] = false;
  };

  const onPcWindowBlur = () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    mouseState.down = false;
    mouseState.dragging = false;
    mouseState.rightDown = false;
    p1.scoped = false;
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onPcWindowBlur);

  const onWepClick = (e) => {
    const idx = Number(e.currentTarget.getAttribute('data-d2-wep'));
    switchWeapon(p1, idx);
  };
  const wepBtns = [...container.querySelectorAll('[data-d2-wep]')];
  wepBtns.forEach((b) => b.addEventListener('click', onWepClick));

  const onHeBtn = () => throwGrenade(p1);
  const onLockBtn = () => {
    try {
      canvas.requestPointerLock?.();
    } catch {}
  };
  const onSplitToggle = () => {
    manualSplitScreen = !manualSplitScreen;
    p2LocalKeyTs = manualSplitScreen ? performance.now() : 0;
    audio.playClick();
  };
  const heBtnDom = document.getElementById('d2-he-btn');
  const lockBtnDom = document.getElementById('d2-lock-btn');
  const finishBtnDom = document.getElementById('d2-finish-now');
  heBtnDom?.addEventListener('click', onHeBtn);
  lockBtnDom?.addEventListener('click', onLockBtn);
  splitBtn?.addEventListener('click', onSplitToggle);
  finishBtnDom?.addEventListener('click', finish);

  // Xbox Controller Edge-Triggered Actions (Pad 0 = P1, Pad 1 = P2!)
  gamepad.setMinigameHandler(
    (slot, btn) => {
      if (btn === 'PAUSE') {
        container.querySelector('[data-mg-qol-pause]')?.click();
        return;
      }
      if (paused || finished) return;
      if (slot === 1) p2Pad2ActiveTs = performance.now();
      const op = slot === 1 ? p2 : p1;
      if (!op.alive) return;
      if (btn === 'Y' || btn === 'RB') switchWeapon(op, op.weaponIdx + 1);
      else if (btn === 'LB') switchWeapon(op, op.weaponIdx - 1);
      else if (btn === 'B') throwGrenade(op);
      else if (btn === 'A') {
        if (op.jumpZ <= 0.01) {
          op.jumpVz = 2.95;
          audio.playArcadeFoley('jump_boing');
        }
      } else if (btn === 'X') {
        const nearDefuse = op.team === 'ct' && bomb.planted && Math.hypot(bomb.x - op.x, bomb.y - op.y) < 2.25;
        const canPlant = op.team === 't' && !bomb.planted && Boolean(getSiteAt(op.x, op.y));
        if (!nearDefuse && !canPlant) startReload(op);
      }
    },
    { dasMs: 9999, arrMs: 9999, consumeRb: true, suppressRightStickScroll: true }
  );

  const unsubRemoteP2 = onRemoteP2Button((btn) => {
    p2RemoteTs = performance.now();
    if (paused || finished || !p2.alive) return;
    if (btn === 'A' || btn === 'RT') fireWeapon(p2, 1.0);
    else if (btn === 'Y' || btn === 'RB') switchWeapon(p2, p2.weaponIdx + 1);
    else if (btn === 'B') throwGrenade(p2);
    else if (btn === 'X') {
      const nearDefuse = p2.team === 'ct' && bomb.planted && Math.hypot(bomb.x - p2.x, bomb.y - p2.y) < 2.25;
      const canPlant = p2.team === 't' && !bomb.planted && Boolean(getSiteAt(p2.x, p2.y));
      if (nearDefuse) p2.defusing = true;
      else if (canPlant) p2.planting = true;
      else startReload(p2);
    }
  });

  // =========================================================================
  // 12. AIRTIGHT MULTI-ELEVATION 3D RAYCASTER VIEWPORT RENDERER
  //     • Tall grounded buildings + solid doorway lintels (IMPOSSIBLE to see over/under!)
  //     • Dual Z-buffers: tallZBuf[col] (full walls) + crateZBuf[col] & crateTopY[col] (head-glitch cover!)
  //     • Overhead ceilings: CT Spawn wooden beams, Vaulted B Tunnels, Long House!
  //     • 100% Strict Sprite, C4, Nameplate, Muzzle Flash & Bullet Tracer Wall Occlusion!
  // =========================================================================
  const MAX_RAY_SEGS = 72;
  const segD0 = new Float32Array(MAX_RAY_SEGS);
  const segD1 = new Float32Array(MAX_RAY_SEGS);
  const segZ0 = new Float32Array(MAX_RAY_SEGS);
  const segZ1 = new Float32Array(MAX_RAY_SEGS);
  const segSurf = new Uint8Array(MAX_RAY_SEGS);
  const segCeil = new Uint8Array(MAX_RAY_SEGS);
  const segMx = new Float32Array(MAX_RAY_SEGS);
  const segMy = new Float32Array(MAX_RAY_SEGS);

  function render3dViewport(camOp, vpY, vpH, slotIdx, isSplit, viewOpts = {}) {
    const { isSpectating = false, p2IsAi = false } = viewOpts;
    const fxSlot = camOp.id === 'p2' ? 1 : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, vpY, W, vpH);
    ctx.clip();

    const wep = WEAPONS[camOp.weaponIdx];
    const zoom = camOp.scoped ? wep.scopeZoom : 1.0;
    const baseFov = (Math.PI / 3) / zoom;
    const halfFov = baseFov * 0.5;
    const camGroundZ = typeof camOp.z === 'number' ? camOp.z : getElevationAt(camOp.x, camOp.y);
    const camZ = camGroundZ + camOp.jumpZ * 0.52;
    const camCeilZone = sampleCeil(camOp.x, camOp.y);
    const EYE_H = 0.5;
    const ELEV_SCALE = 0.92;
    const pitchPx = camOp.pitch * vpH * 0.65;
    const horizonY = vpY + Math.floor(vpH * 0.5 + pitchPx);

    // 1. SEASONAL `de_dust2` SKYBOX (Snowy Christmas Winter / Spring / Summer / Autumn!)
    const seasonDust = getActiveSeasonTheme()?.dust2;
    const skyGrad = ctx.createLinearGradient(0, vpY, 0, Math.max(vpY + 12, horizonY));
    skyGrad.addColorStop(0, seasonDust?.skyTop || '#4478ab');
    skyGrad.addColorStop(0.42, seasonDust?.skyMid || '#86aecb');
    skyGrad.addColorStop(0.78, seasonDust?.skyHor || '#dfcca8');
    skyGrad.addColorStop(1, seasonDust?.skyHor || '#e8cfa0');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, vpY, W, Math.max(0, horizonY - vpY + 2));

    // Arid Desert Sun with warm atmospheric golden bloom!
    const sunDelta = wrapAngle(0.78 - camOp.angle);
    if (Math.abs(sunDelta) < halfFov + 0.35) {
      const sunX = W * 0.5 + (sunDelta / baseFov) * W;
      const sunY = horizonY - vpH * 0.27;
      const sunRad = isSplit ? 68 : 112;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, sunRad);
      sunGlow.addColorStop(0, 'rgba(255, 253, 232, 0.92)');
      sunGlow.addColorStop(0.22, 'rgba(255, 240, 178, 0.45)');
      sunGlow.addColorStop(0.55, 'rgba(253, 186, 116, 0.16)');
      sunGlow.addColorStop(1, 'rgba(253, 186, 116, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunRad, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffef2';
      ctx.beginPath();
      ctx.arc(sunX, sunY, isSplit ? 13 : 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft high desert cirrus haze
    const yawWrap = (((-camOp.angle / (Math.PI * 2)) % 1) + 1) % 1;
    ctx.fillStyle = 'rgba(255, 248, 232, 0.32)';
    for (let ci = 0; ci < 6; ci++) {
      const cx = ((yawWrap * W * 2.2 + ci * 240) % (W + 180)) - 90;
      const cy = vpY + (isSplit ? 18 : 30) + (ci % 3) * (isSplit ? 14 : 20);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 48, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26, cy - 4, 30, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant Horizon Silhouettes (Snow-Capped Christmas Pine Trees with Golden Stars in Winter, Moroccan Domes otherwise!)
    const isWinterDust = getActiveSeasonTheme()?.id === 'winter';
    ctx.fillStyle = isWinterDust ? 'rgba(20, 83, 45, 0.65)' : 'rgba(164, 132, 92, 0.52)';
    const silBase = horizonY + 2;
    for (let si = 0; si < 10; si++) {
      const sx = ((yawWrap * W * 1.9 + si * 150) % (W + 160)) - 80;
      if (isWinterDust) {
        const th = 22 + (si % 3) * 10;
        ctx.fillStyle = 'rgba(20, 83, 45, 0.68)';
        ctx.beginPath();
        ctx.moveTo(sx + 8, silBase - th);
        ctx.lineTo(sx + 22, silBase);
        ctx.lineTo(sx - 6, silBase);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.beginPath();
        ctx.moveTo(sx + 8, silBase - th);
        ctx.lineTo(sx + 14, silBase - th + 10);
        ctx.lineTo(sx + 2, silBase - th + 10);
        ctx.closePath();
        ctx.fill();
        if (si % 2 === 0) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
          ctx.beginPath(); ctx.arc(sx + 8, silBase - th - 2, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (si % 3 === 0) {
        ctx.fillRect(sx, silBase - 36, 10, 36);
        ctx.beginPath();
        ctx.arc(sx + 5, silBase - 36, 6, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(sx + 12, silBase - 18, 30, 18);
        ctx.beginPath();
        ctx.arc(sx + 27, silBase - 18, 13, Math.PI, 0);
        ctx.fill();
      } else if (si % 3 === 1) {
        ctx.fillRect(sx - 18, silBase - 20, 42, 20);
        ctx.fillRect(sx - 6, silBase - 29, 20, 9);
      } else {
        ctx.fillRect(sx + 4, silBase - 24, 3, 24);
        ctx.beginPath();
        ctx.ellipse(sx + 5, silBase - 25, 13, 3.8, -0.2, 0, Math.PI * 2);
        ctx.ellipse(sx + 5, silBase - 25, 13, 3.8, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. SEASONAL FLOOR GRADIENT (Fresh Christmas Snow in Winter, Golden Desert Sand in Summer/Classic!)
    const floorTop = Math.max(vpY, horizonY);
    const floorGrad = ctx.createLinearGradient(0, floorTop, 0, vpY + vpH);
    floorGrad.addColorStop(0, seasonDust?.floor0 || '#c6a572');
    floorGrad.addColorStop(0.36, seasonDust?.floor1 || '#c29e69');
    floorGrad.addColorStop(0.74, seasonDust?.floor2 || '#a68250');
    floorGrad.addColorStop(1, seasonDust?.floor3 || '#7e6039');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorTop, W, Math.max(0, vpY + vpH - floorTop));

    // 3. AIRTIGHT 2-PASS DDA RAYCASTER WITH TALL WALLS, SOLID DOOR LINTELS, CEILINGS & CRATES!
    const numCols = Math.ceil(W / COL_W);
    const tallZBuf = new Float32Array(numCols);
    const crateZBuf = new Float32Array(numCols);
    const crateTopY = new Float32Array(numCols);
    const projPlane = (W * 0.5) / Math.tan(halfFov);
    const wallScale = (vpH / W) * projPlane * 1.18;
    const projectY = (worldZ, perpDist) =>
      horizonY + ((EYE_H - (worldZ - camZ) * ELEV_SCALE) * wallScale) / Math.max(0.08, perpDist);

    for (let col = 0; col < numCols; col++) {
      const camX = (2 * col) / numCols - 1;
      const rayAng = camOp.angle + Math.atan(camX * Math.tan(halfFov));
      const cosA = Math.cos(rayAng);
      const sinA = Math.sin(rayAng);
      const cosFix = Math.cos(rayAng - camOp.angle);

      let mapX = Math.floor(camOp.x);
      let mapY = Math.floor(camOp.y);
      const deltaDistX = Math.abs(cosA) < 1e-6 ? 1e30 : Math.abs(1 / cosA);
      const deltaDistY = Math.abs(sinA) < 1e-6 ? 1e30 : Math.abs(1 / sinA);
      let stepX = 0;
      let stepY = 0;
      let sideDistX = 0;
      let sideDistY = 0;

      if (cosA < 0) {
        stepX = -1;
        sideDistX = (camOp.x - mapX) * deltaDistX;
      } else {
        stepX = 1;
        sideDistX = (mapX + 1.0 - camOp.x) * deltaDistX;
      }
      if (sinA < 0) {
        stepY = -1;
        sideDistY = (camOp.y - mapY) * deltaDistY;
      } else {
        stepY = 1;
        sideDistY = (mapY + 1.0 - camOp.y) * deltaDistY;
      }

      const crateHits = []; // Supports multiple crates along a ray cleanly!
      let tallHit = null;
      let side = 0;
      let steps = 0;

      let segCount = 0;
      let prevRawDist = 0.14;
      let prevPerp = Math.max(0.12, prevRawDist * cosFix);
      let prevX = camOp.x + cosA * prevRawDist;
      let prevY = camOp.y + sinA * prevRawDist;
      let prevZ = camGroundZ;
      let prevBlockedCrate = false;

      const pushTerrainSpan = (d0, d1, z0, z1, mx, my, allowMerge) => {
        if (d1 <= d0 + 0.015 || segCount >= MAX_RAY_SEGS) return;
        const surf = sampleSurf(mx, my);
        const ceil = sampleCeil(mx, my);
        if (
          allowMerge &&
          segCount > 0 &&
          segSurf[segCount - 1] === surf &&
          segCeil[segCount - 1] === ceil &&
          ceil !== 1 && // Don't merge CT Spawn wooden ceiling rafters so beam stripes stay crisp!
          Math.abs(z1 - z0) < 0.022 &&
          Math.abs(z0 - segZ1[segCount - 1]) < 0.022 &&
          Math.abs(segZ1[segCount - 1] - segZ0[segCount - 1]) < 0.022 &&
          Math.floor(d1 / 3.4) === Math.floor(segD1[segCount - 1] / 3.4)
        ) {
          segD1[segCount - 1] = d1;
          segZ1[segCount - 1] = z1;
          return;
        }
        segD0[segCount] = d0;
        segD1[segCount] = d1;
        segZ0[segCount] = z0;
        segZ1[segCount] = z1;
        segSurf[segCount] = surf;
        segCeil[segCount] = ceil;
        segMx[segCount] = mx;
        segMy[segCount] = my;
        segCount += 1;
      };

      while (steps < 72) {
        steps += 1;
        if (sideDistX < sideDistY) {
          sideDistX += deltaDistX;
          mapX += stepX;
          side = 0;
        } else {
          sideDistY += deltaDistY;
          mapY += stepY;
          side = 1;
        }
        if (mapX < 0 || mapY < 0 || mapX >= MAP_W || mapY >= MAP_H) break;
        const rawDist = side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
        const perpDist = Math.max(0.08, rawDist * cosFix);
        const hitX = camOp.x + cosA * rawDist;
        const hitY = camOp.y + sinA * rawDist;
        const edgeZ = sampleElev(hitX, hitY);
        const tile = DUST2_GRID[mapY][mapX];

        if (!prevBlockedCrate && perpDist > prevPerp + 0.02) {
          const spanDz = Math.abs(edgeZ - prevZ);
          if (spanDz > 0.08 && segCount + 2 <= MAX_RAY_SEGS) {
            const midRaw = (prevRawDist + rawDist) * 0.5;
            const midPerp = Math.max(prevPerp + 0.01, midRaw * cosFix);
            const midX = camOp.x + cosA * midRaw;
            const midY = camOp.y + sinA * midRaw;
            const midZ = sampleElev(midX, midY);
            pushTerrainSpan(prevPerp, midPerp, prevZ, midZ, (prevX + midX) * 0.5, (prevY + midY) * 0.5, false);
            pushTerrainSpan(midPerp, perpDist, midZ, edgeZ, (midX + hitX) * 0.5, (midY + hitY) * 0.5, false);
          } else {
            pushTerrainSpan(prevPerp, perpDist, prevZ, edgeZ, (prevX + hitX) * 0.5, (prevY + hitY) * 0.5, tile === 0);
          }
        }

        prevRawDist = rawDist;
        prevPerp = perpDist;
        prevX = hitX;
        prevY = hitY;
        prevZ = edgeZ;

        if (tile === 0) {
          prevBlockedCrate = false;
          continue;
        }

        let wallX = side === 0 ? hitY : hitX;
        wallX -= Math.floor(wallX);

        if (isCrateTile(tile)) {
          if (crateHits.length < 3) {
            crateHits.push({ dist: perpDist, side, wallX, tile, baseZ: edgeZ, segIndex: segCount });
          }
          prevBlockedCrate = true;
          continue;
        }
        tallHit = { dist: perpDist, side, wallX, tile, baseZ: edgeZ };
        break;
      }

      const sx = col * COL_W;
      // Record strict separate Z-buffers: full-height walls vs tactical crates!
      tallZBuf[col] = tallHit ? tallHit.dist : 44;
      crateZBuf[col] = 44;
      crateTopY[col] = vpY + vpH;

      // A. Draw Far TALL WALL (Genuinely tall, grounded plinth, solid lintel above doors, ZERO near-plane gaps!)
      if (tallHit) {
        const texX = clamp(Math.floor(tallHit.wallX * TEX_SIZE), 0, TEX_SIZE - 1);
        const sideShade = tallHit.side === 1 ? 0.2 : 0;
        const distFog = clamp((tallHit.dist - 5.5) / 23.0, 0, 0.48);

        if (tallHit.dist < 0.16) {
          // Ultra-close safety clamp: fill entire viewport vertically so near-plane clipping can NEVER happen!
          const texImg = textures[tallHit.tile] || textures[1];
          ctx.drawImage(texImg, texX, 0, 1, TEX_SIZE, sx, vpY - 2, COL_W, vpH + 4);
          if (sideShade > 0) {
            ctx.fillStyle = `rgba(34, 20, 8, ${sideShade})`;
            ctx.fillRect(sx, vpY, COL_W, vpH);
          }
        } else {
          // Tall wall height: rises well above highest plateau (+0.56 + 1.92 = +2.48!) so NEVER peek over buildings!
          const wallTopWorldZ = Math.max(tallHit.baseZ, 0.56) + 1.92;
          const mainTopWorldZ = tallHit.baseZ + 1.48;
          const wallBotWorldZ = Math.min(tallHit.baseZ, camGroundZ) - 0.72;

          const yMainBot = projectY(tallHit.baseZ, tallHit.dist);
          const yMainTop = projectY(mainTopWorldZ, tallHit.dist);
          const yRoofTop = projectY(wallTopWorldZ, tallHit.dist);
          const yPlinthBot = Math.min(vpY + vpH + 2, projectY(wallBotWorldZ, tallHit.dist));

          // 1. Main architectural story (Sandstone / Graffiti / Tunnel Limestone / Double Doors!)
          const mainTex = textures[tallHit.tile] || textures[1];
          const mainH = Math.max(1, yMainBot - yMainTop);
          ctx.drawImage(mainTex, texX, 0, 1, TEX_SIZE, sx, yMainTop, COL_W, mainH + 1.5);

          // 2. Solid Upper Sandstone Parapet / Doorway Lintel above story height -> roof!
          if (yMainTop > yRoofTop + 0.5 && yMainTop > vpY) {
            const upperTex = tallHit.tile === 6 ? textures[6] : textures[1];
            const upperTop = Math.max(vpY - 2, yRoofTop);
            const upperH = Math.max(1, yMainTop - upperTop);
            ctx.drawImage(upperTex, texX, 0, 1, TEX_SIZE, sx, upperTop, COL_W, upperH + 1.5);
            // Crisp doorway lintel shadow beam right above Double Doors!
            if (tallHit.tile === 3 && yMainTop >= vpY && yMainTop <= vpY + vpH) {
              ctx.fillStyle = 'rgba(32, 22, 12, 0.72)';
              ctx.fillRect(sx, yMainTop - 2, COL_W, 4);
            }
          }

          // 3. Solid Grounded Foundation Plinth below baseZ so elevated walls NEVER float!
          if (yPlinthBot > yMainBot + 0.5 && yMainBot < vpY + vpH) {
            const db = clamp(Math.floor(tallHit.dist / 3.4), 0, FLOOR_DIST_BINS - 1);
            ctx.fillStyle = tallHit.tile === 6 ? CEIL_TUN_LITE[db] : RISER_FACE_COLS[db];
            ctx.fillRect(sx, yMainBot, COL_W, yPlinthBot - yMainBot + 1.5);
          }

          // Unified directional lighting + arid desert distance haze across full tall wall span
          const fullTop = Math.max(vpY - 2, yRoofTop);
          const fullBot = Math.min(vpY + vpH + 2, Math.max(yMainBot, yPlinthBot));
          const fullH = Math.max(0, fullBot - fullTop);
          if (fullH > 0) {
            if (sideShade > 0) {
              ctx.fillStyle = `rgba(38, 22, 8, ${sideShade})`;
              ctx.fillRect(sx, fullTop, COL_W, fullH);
            }
            if (distFog > 0.02) {
              ctx.fillStyle = `rgba(228, 202, 158, ${distFog.toFixed(2)})`;
              ctx.fillRect(sx, fullTop, COL_W, fullH);
            }
          }
        }
      }

      const drawCrateSlice = (ch) => {
        const isBlue = ch.tile === 7;
        const crateHeight = isBlue ? 0.85 : 0.72;
        const drawBot = projectY(ch.baseZ, ch.dist);
        const drawTop = projectY(ch.baseZ + crateHeight, ch.dist);
        const skirtBot = Math.min(vpY + vpH + 2, projectY(ch.baseZ - 0.28, ch.dist));
        const crateH = Math.max(1, drawBot - drawTop);
        const texX = clamp(Math.floor(ch.wallX * TEX_SIZE), 0, TEX_SIZE - 1);

        // Update closest crate occlusion buffer so enemies behind crates show ONLY above crateTopY!
        if (ch.dist < crateZBuf[col]) {
          crateZBuf[col] = ch.dist;
          crateTopY[col] = drawTop;
        }

        // Grounded crate base skirt so crates on slopes NEVER float
        if (skirtBot > drawBot + 0.5) {
          ctx.fillStyle = isBlue ? '#173446' : '#583412';
          ctx.fillRect(sx, drawBot, COL_W, skirtBot - drawBot + 1);
        }

        ctx.drawImage(textures[ch.tile] || textures[2], texX, 0, 1, TEX_SIZE, sx, drawTop, COL_W, crateH + 1);

        // Perspective sunlit crate top cap
        const fullH = wallScale / ch.dist;
        const highLookBonus = clamp((camZ - ch.baseZ) * 0.11, 0, 0.15);
        const capH = clamp(fullH * (0.055 + highLookBonus), 2, 16);
        ctx.fillStyle = isBlue ? '#5697bd' : '#d9a15d';
        ctx.fillRect(sx, drawTop - capH * 0.44, COL_W, capH * 0.56);

        if (ch.side === 1) {
          ctx.fillStyle = 'rgba(28, 18, 8, 0.24)';
          ctx.fillRect(sx, drawTop, COL_W, crateH + 1);
        }
        const fog = clamp((ch.dist - 6.0) / 21.0, 0, 0.44);
        if (fog > 0.02) {
          ctx.fillStyle = `rgba(228, 202, 158, ${fog.toFixed(2)})`;
          ctx.fillRect(sx, drawTop, COL_W, crateH + 1);
        }
      };

      // B. Paint Elevation Terraces, Ramps, Risers, OVERHEAD CEILINGS & Crates BACK-TO-FRONT!
      let nextCrateIdx = crateHits.length - 1;
      while (nextCrateIdx >= 0 && crateHits[nextCrateIdx].segIndex >= segCount) {
        drawCrateSlice(crateHits[nextCrateIdx]);
        nextCrateIdx -= 1;
      }

      for (let k = segCount - 1; k >= 0; k--) {
        const d0 = segD0[k];
        const d1 = segD1[k];
        const z0 = segZ0[k];
        const z1 = segZ1[k];
        const surf = segSurf[k];
        const ceil = segCeil[k];
        const midD = (d0 + d1) * 0.5;
        const db = clamp(Math.floor(midD / 3.4), 0, FLOOR_DIST_BINS - 1);

        const yFar = projectY(z1, d1);
        const yTopFlat = projectY(z0, d1);
        let yNear = projectY(z0, d0);
        if (k === 0 && yNear < vpY + vpH) yNear = vpY + vpH + 2;

        const dz = z1 - z0;

        // 1. Visible sandstone height-step riser / ramp face when climbing UP away from camera
        if (dz > 0.014 && yTopFlat > yFar + 0.35 && yTopFlat > vpY && yFar < vpY + vpH) {
          const riserTop = Math.max(vpY - 2, yFar);
          const riserBot = Math.min(vpY + vpH + 2, yTopFlat);
          if (riserBot > riserTop) {
            ctx.fillStyle = dz > 0.048 ? RISER_FACE_COLS[db] : RAMP_TREAD_COLS[db];
            ctx.fillRect(sx, riserTop, COL_W, riserBot - riserTop + 1);
            if (dz > 0.036 && riserTop >= vpY && riserTop < vpY + vpH) {
              ctx.fillStyle = RISER_LIP_COLS[db];
              ctx.fillRect(sx, riserTop, COL_W, Math.min(2.0, riserBot - riserTop + 0.6));
            }
            if (dz > 0.068 && riserBot - riserTop > 3 && riserBot <= vpY + vpH) {
              ctx.fillStyle = RISER_DARK_COLS[db];
              ctx.fillRect(sx, riserBot - 1.5, COL_W, 1.8);
            }
          }
        }

        // 2. Elevation & Surface-Shaded Floor Band (Sand, Concrete Deck, Tunnel Stone, Painted Red Site Ring!)
        if (yNear > yTopFlat + 0.25 && yNear > vpY && yTopFlat < vpY + vpH) {
          const fTop = Math.max(vpY - 1, yTopFlat);
          const fBot = Math.min(vpY + vpH + 2, yNear);
          if (fBot > fTop) {
            ctx.fillStyle = pickFloorColor((z0 + z1) * 0.5, midD, surf);
            ctx.fillRect(sx, fTop, COL_W, fBot - fTop + 1);

            if (dz < -0.04 && yTopFlat >= vpY && yTopFlat < vpY + vpH) {
              ctx.fillStyle = dz < -0.068 ? RISER_LIP_COLS[db] : RAMP_TREAD_COLS[db];
              ctx.fillRect(sx, fTop, COL_W, Math.min(2.0, fBot - fTop));
            } else if ((surf === 3 || Math.abs(dz) > 0.028) && fBot - fTop > 3.5 && fTop >= vpY) {
              ctx.fillStyle = surf === 3 ? RISER_DARK_COLS[db] : RAMP_TREAD_COLS[db];
              ctx.fillRect(sx, (fTop + fBot) * 0.5, COL_W, 1.3);
            }
          }
        }

        // 3. Authentic Overhead Ceilings (CT Spawn Slatted Wooden Beams, Vaulted B Tunnels, Long House!)
        if (ceil > 0) {
          const ceilWorldZ = (z0 + z1) * 0.5 + (ceil === 1 ? 1.44 : 1.52);
          const cFar = projectY(ceilWorldZ, d1);
          let cNear = projectY(ceilWorldZ, d0);
          if (k === 0 && camCeilZone > 0) cNear = vpY - 2;
          if (cFar > cNear + 0.25 && cFar > vpY && cNear < vpY + vpH) {
            const ct = Math.max(vpY - 2, cNear);
            const cb = Math.min(vpY + vpH + 2, cFar);
            if (cb > ct) {
              if (ceil === 1) {
                // CT Spawn slatted wooden ceiling beams & rafters (matches Reference #3 bottom-left!)
                const beamIdx = Math.floor((segMx[k] * 2.2 + segMy[k] * 0.45) * 1.6);
                ctx.fillStyle = beamIdx % 2 === 0 ? CEIL_WOOD_DARK[db] : CEIL_WOOD_LITE[db];
              } else if (ceil === 2) {
                // Vaulted B Tunnels cool stone ceiling + periodic stone ribs
                const ribIdx = Math.floor((segMx[k] + segMy[k]) * 1.15);
                ctx.fillStyle = ribIdx % 3 === 0 ? CEIL_TUN_DARK[db] : CEIL_TUN_LITE[db];
              } else {
                ctx.fillStyle = CEIL_HOUSE_COL[db];
              }
              ctx.fillRect(sx, ct, COL_W, cb - ct + 1);
            }
          }
          // Architectural overpass/portal fascia edge when viewing a covered zone from outside!
          const prevCeil = k > 0 ? segCeil[k - 1] : camCeilZone;
          if (prevCeil === 0 && cNear >= vpY && cNear < vpY + vpH) {
            const fasciaTop = Math.max(vpY - 2, projectY(ceilWorldZ + 0.36, d0));
            const fasciaBot = Math.min(vpY + vpH, cNear);
            if (fasciaBot > fasciaTop + 0.5) {
              ctx.fillStyle = ceil === 1 ? CEIL_WOOD_DARK[db] : RISER_FACE_COLS[db];
              ctx.fillRect(sx, fasciaTop, COL_W, fasciaBot - fasciaTop + 1);
            }
          }
        }

        while (nextCrateIdx >= 0 && crateHits[nextCrateIdx].segIndex === k) {
          drawCrateSlice(crateHits[nextCrateIdx]);
          nextCrateIdx -= 1;
        }
      }

      while (nextCrateIdx >= 0) {
        drawCrateSlice(crateHits[nextCrateIdx]);
        nextCrateIdx -= 1;
      }
    }

    // 4. COLLECT & DEPTH-SORT 3D BILLBOARD SPRITES
    const sprites = [];
    const camCos = Math.cos(camOp.angle);
    const camSin = Math.sin(camOp.angle);

    function projectWorldPoint(wx, wy) {
      const dx = wx - camOp.x;
      const dy = wy - camOp.y;
      const depth = dx * camCos + dy * camSin;
      const side = -dx * camSin + dy * camCos;
      if (depth <= 0.16) return null;
      const sx = W * 0.5 + (side / (depth * Math.tan(halfFov))) * (W * 0.5);
      return { depth, sx, side };
    }

    operatives.forEach((op) => {
      if (!op.alive || op.id === camOp.id) return;
      const p = projectWorldPoint(op.x, op.y);
      if (p) sprites.push({ kind: 'op', op, depth: p.depth, sx: p.sx });
    });

    [SITE_A, SITE_B].forEach((site) => {
      const p = projectWorldPoint(site.x, site.y);
      if (p && p.depth < 22) sprites.push({ kind: 'site', site, depth: p.depth, sx: p.sx });
    });

    if (bomb.planted && !bomb.exploded) {
      const p = projectWorldPoint(bomb.x, bomb.y);
      if (p) sprites.push({ kind: 'c4', depth: p.depth, sx: p.sx });
    }

    grenades.forEach((gr) => {
      const p = projectWorldPoint(gr.x, gr.y);
      if (p) sprites.push({ kind: 'grenade', gr, depth: p.depth, sx: p.sx });
    });

    explosions.forEach((ex) => {
      const p = projectWorldPoint(ex.x, ex.y);
      if (p) sprites.push({ kind: 'boom', ex, depth: p.depth, sx: p.sx });
    });

    sprites.sort((a, b) => b.depth - a.depth);

    // 100% STRICT PER-COLUMN WALL + CRATE Z-BUFFER CLIPPER!
    //   • Strictly rejects ANY column where depth >= tallZBuf[c] - 0.06 (ZERO wall bleed-through!)
    //   • For columns behind a waist-high crate (depth >= crateZBuf[c] - 0.04), clips bottom at crateTopY[c]
    //     so enemies behind crates ONLY show their head/shoulders peeking over the crate!
    function withZBufferClip(sx, halfWidth, depth, drawFn, maxBotY = vpY + vpH) {
      const startCol = clamp(Math.floor((sx - halfWidth) / COL_W), 0, numCols - 1);
      const endCol = clamp(Math.ceil((sx + halfWidth) / COL_W), 0, numCols - 1);
      if (startCol > endCol) return false;

      const baseBot = Math.min(vpY + vpH, maxBotY);
      if (baseBot <= vpY + 1) return false;

      let anyVisible = false;
      ctx.save();
      ctx.beginPath();

      let spanStart = -1;
      let spanBot = -1;
      const flushSpan = (endC) => {
        if (spanStart >= 0 && spanBot > vpY + 1) {
          ctx.rect(spanStart * COL_W, vpY, (endC - spanStart) * COL_W, spanBot - vpY);
        }
        spanStart = -1;
        spanBot = -1;
      };

      for (let c = startCol; c <= endCol; c++) {
        if (depth >= tallZBuf[c] - 0.06) {
          flushSpan(c);
          continue;
        }
        let colBot = baseBot;
        if (depth >= crateZBuf[c] - 0.04) {
          colBot = Math.min(colBot, crateTopY[c]);
        }
        const quantBot = Math.floor(colBot);
        if (quantBot <= vpY + 1) {
          flushSpan(c);
          continue;
        }
        anyVisible = true;
        if (spanStart < 0) {
          spanStart = c;
          spanBot = quantBot;
        } else if (Math.abs(quantBot - spanBot) > 1) {
          flushSpan(c);
          spanStart = c;
          spanBot = quantBot;
        }
      }
      flushSpan(endCol + 1);

      if (!anyVisible) {
        ctx.restore();
        return false;
      }
      ctx.clip();
      drawFn();
      ctx.restore();
      return true;
    }

    function getTerrainRidgeClipY(wx, wy, depth) {
      let minY = vpY + vpH;
      const samples = [0.24, 0.46, 0.68, 0.86];
      for (let i = 0; i < samples.length; i++) {
        const t = samples[i];
        const sxw = camOp.x + (wx - camOp.x) * t;
        const syw = camOp.y + (wy - camOp.y) * t;
        const ry = projectY(sampleElev(sxw, syw), depth * t);
        if (ry < minY) minY = ry;
      }
      return minY + 3;
    }

    // Render each 100% Wall-Occluded 3D Sprite!
    sprites.forEach((sp) => {
      const unitH = wallScale / sp.depth;

      if (sp.kind === 'site') {
        const siteZ = getElevationAt(sp.site.x, sp.site.y);
        const floorY = projectY(siteZ, sp.depth);
        const sc = clamp(unitH / 160, 0.25, 1.4);
        withZBufferClip(sp.sx, 38 * sc, sp.depth, () => {
          const pulse = 0.72 + Math.sin(animT * 5) * 0.25;
          ctx.fillStyle = bomb.planted && bomb.site === sp.site.id ? `rgba(239,68,68,${0.32 * pulse})` : 'rgba(239,68,68,0.18)';
          ctx.beginPath();
          ctx.ellipse(sp.sx, floorY - 3 * sc, 36 * sc, 9 * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = bomb.planted && bomb.site === sp.site.id ? '#fb7185' : '#ef4444';
          ctx.lineWidth = Math.max(1.2, 2.2 * sc);
          ctx.stroke();
        });
        return;
      }

      if (sp.kind === 'c4') {
        const c4Z = typeof bomb.z === 'number' ? bomb.z : getElevationAt(bomb.x, bomb.y);
        const floorY = projectY(c4Z, sp.depth);
        const sc = clamp(unitH / 150, 0.25, 1.8);
        const blink = Math.sin(animT * (bomb.fuse < 8 ? 22 : 10)) > 0;
        // BOTH the physical C4 AND its floating timer are strictly INSIDE withZBufferClip (ZERO wallhack!)
        withZBufferClip(sp.sx, Math.max(36 * sc, 52), sp.depth, () => {
          const cy = floorY - 12 * sc;
          drawShockwaveRing(ctx, sp.sx, cy, (14 + ((animT * 28) % 24)) * sc, '#ef4444', 0.85, 2.6 * sc);
          ctx.fillStyle = '#4d5d42';
          ctx.strokeStyle = '#1f291c';
          ctx.lineWidth = Math.max(1, 2 * sc);
          ctx.beginPath();
          ctx.roundRect(sp.sx - 13 * sc, cy - 8 * sc, 26 * sc, 16 * sc, 3 * sc);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(sp.sx - 6 * sc, cy - 5 * sc, 12 * sc, 9 * sc);
          ctx.fillStyle = blink ? '#ff2a55' : '#7f1d1d';
          ctx.beginPath();
          ctx.arc(sp.sx, cy - 2 * sc, 3.6 * sc, 0, Math.PI * 2);
          ctx.fill();

          if (sp.depth < 24) {
            drawOutlinedCallout(
              ctx,
              `💣 C4 ${bomb.fuse.toFixed(1)}s`,
              sp.sx,
              floorY - 36 * clamp(unitH / 140, 0.45, 1.3),
              blink ? '#fef08a' : '#fb7185',
              isSplit ? 11 : 13,
              1,
              0.96
            );
          }
        });
        return;
      }

      if (sp.kind === 'grenade') {
        const sc = clamp(unitH / 135, 0.25, 1.6);
        const gy = projectY(sp.gr.z, sp.depth);
        withZBufferClip(sp.sx, 16 * sc, sp.depth, () => {
          ctx.fillStyle = '#3f6212';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = Math.max(1.2, 2 * sc);
          ctx.beginPath();
          ctx.arc(sp.sx, gy, 7.5 * sc, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          drawSparkleStar(ctx, sp.sx, gy - 7 * sc, 5 * sc, '#fde047', animT * 14);
        });
        return;
      }

      if (sp.kind === 'boom') {
        const exZ = typeof sp.ex.z === 'number' ? sp.ex.z : getElevationAt(sp.ex.x, sp.ex.y);
        const floorY = projectY(exZ, sp.depth);
        const p = 1 - sp.ex.life / sp.ex.maxLife;
        const rad = (24 + p * 86) * clamp(unitH / 150, 0.35, 2.2);
        withZBufferClip(sp.sx, rad * 1.2, sp.depth, () => {
          const cy = floorY - unitH * 0.26;
          drawShockwaveRing(ctx, sp.sx, cy, rad, sp.ex.col, 1 - p, 5);
          ctx.save();
          ctx.globalAlpha = Math.max(0, (1 - p) * 0.72);
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.arc(sp.sx, cy, rad * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(sp.sx, cy, rad * 0.32, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        return;
      }

      // CLASSIC CS 1.6 3D OPERATIVE SPRITE (100% Wall-Occluded + Crate Head-Glitch Clipped!)
      //   • Actual Side Uniform: CT = Deep Navy/Cobalt SWAT + Blue-Slate Helmet + Cyan Goggles
      //                          T  = Warm Desert Tan/Olive Fatigues + Crimson Rig + Balaclava & Red/Black Headband
      //   • Relative Friend/Foe: Ally = Emerald/Cyan Rim + ★ ALLY Chevron & Friendly HP Bar
      //                          Enemy = Crimson/Red Silhouette Highlight + Red Target Marker & Crimson HP Bar
      if (sp.kind === 'op') {
        const op = sp.op;
        const h = unitH * 0.86;
        const w = h * 0.56;
        const sc = h / 118;
        const bob = Math.sin(op.bobPhase * 8) * Math.min(1, op.speedMag * 0.35) * 4 * sc;
        const opWorldZ = (typeof op.z === 'number' ? op.z : getElevationAt(op.x, op.y)) + op.jumpZ * 0.52;
        const footY = projectY(opWorldZ, sp.depth);
        const ridgeClipY = Math.max(footY - h * 0.56, getTerrainRidgeClipY(op.x, op.y, sp.depth));

        // Verify center column is genuinely in front of tall walls before drawing enemy nameplate/HP!
        const centerCol = clamp(Math.floor(sp.sx / COL_W), 0, numCols - 1);
        const headVisible =
          sp.depth < tallZBuf[centerCol] - 0.06 &&
          (sp.depth < crateZBuf[centerCol] - 0.04 || footY - 96 * sc < crateTopY[centerCol]);

        const isCtUniform = op.team === 'ct';
        const isAlly = op.team === playerSide;
        const isEnemy = !isAlly;
        const hurtWhite = op.hurtT > 0.1;
        const rimStroke = isAlly ? '#34d399' : '#ff2a55';
        const rimGlow = isAlly ? 'rgba(52, 211, 153, 0.34)' : 'rgba(255, 42, 85, 0.44)';

        const bodyVisible = withZBufferClip(
          sp.sx,
          w * 0.94,
          sp.depth,
          () => {
            ctx.save();
            ctx.translate(sp.sx, footY + bob);

            // Ground shadow + unmistakable Friend (Emerald) vs Enemy (Crimson) ground ring
            ctx.fillStyle = 'rgba(24, 14, 6, 0.36)';
            ctx.beginPath();
            ctx.ellipse(0, -2 * sc, 24 * sc, 6.5 * sc, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = isAlly ? 'rgba(16, 185, 129, 0.24)' : 'rgba(239, 68, 68, 0.28)';
            ctx.strokeStyle = rimStroke;
            ctx.lineWidth = Math.max(1.4, (isEnemy ? 2.6 : 2.2) * sc);
            ctx.beginPath();
            ctx.ellipse(0, -2.5 * sc, 26 * sc, 7.6 * sc, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Outer Friend/Foe silhouette highlight glow pass (zero canvas shadowBlur overhead!)
            ctx.strokeStyle = rimGlow;
            ctx.lineWidth = Math.max(isEnemy ? 4.4 : 3.2, (isEnemy ? 7.4 : 5.4) * sc);
            ctx.beginPath();
            ctx.roundRect(-21 * sc, -60 * sc, 42 * sc, 46 * sc, 12 * sc);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, isCtUniform ? -80 * sc : -77 * sc, (isCtUniform ? 23.5 : 20.5) * sc, 0, Math.PI * 2);
            ctx.stroke();

            const stride = Math.sin(op.bobPhase * 8) * Math.min(1, op.speedMag * 0.35) * 5 * sc;

            if (isCtUniform) {
              // ===============================================================
              // COUNTER-TERRORIST (CT): CLASSIC CS 1.6 SWAT / GIGN UNIFORM
              // Deep navy/cobalt blue tactical suit & Kevlar, dark charcoal belt/boots,
              // rounded blue-slate SWAT helmet + glowing cyan/sky-blue goggles/visor!
              // ===============================================================
              // Dark charcoal SWAT combat boots & knee guards
              ctx.fillStyle = '#141923';
              ctx.strokeStyle = '#090d16';
              ctx.lineWidth = Math.max(1, 1.4 * sc);
              ctx.beginPath();
              ctx.roundRect(-14 * sc, -16 * sc + stride * 0.5, 11 * sc, 15 * sc, 3.5 * sc);
              ctx.roundRect(3 * sc, -16 * sc - stride * 0.5, 11 * sc, 15 * sc, 3.5 * sc);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#334155';
              ctx.fillRect(-13 * sc, -14 * sc + stride * 0.5, 9 * sc, 3.5 * sc);
              ctx.fillRect(4 * sc, -14 * sc - stride * 0.5, 9 * sc, 3.5 * sc);

              // Deep navy / cobalt blue SWAT tactical suit + armored shoulder pads
              ctx.fillStyle = hurtWhite ? '#ffffff' : '#1d4ed8';
              ctx.strokeStyle = rimStroke;
              ctx.lineWidth = Math.max(1.5, 2.4 * sc);
              ctx.beginPath();
              ctx.roundRect(-20 * sc, -59 * sc, 40 * sc, 45 * sc, 11 * sc);
              ctx.fill();
              ctx.stroke();

              // Cobalt shoulder pads
              if (!hurtWhite) {
                ctx.fillStyle = '#2563eb';
                ctx.beginPath();
                ctx.roundRect(-22 * sc, -57 * sc, 10 * sc, 14 * sc, 4 * sc);
                ctx.roundRect(12 * sc, -57 * sc, 10 * sc, 14 * sc, 4 * sc);
                ctx.fill();
              }

              // Heavy deep navy-slate Kevlar chest armor plate + MOLLE ribs
              ctx.fillStyle = hurtWhite ? '#e2e8f0' : '#0f2447';
              ctx.beginPath();
              ctx.roundRect(-14.5 * sc, -53 * sc, 29 * sc, 28 * sc, 6 * sc);
              ctx.fill();
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = Math.max(1, 1.4 * sc);
              ctx.strokeRect(-12 * sc, -51 * sc, 24 * sc, 24 * sc);
              ctx.fillStyle = 'rgba(125, 211, 252, 0.24)';
              ctx.fillRect(-11 * sc, -48 * sc, 22 * sc, 2.2 * sc);
              ctx.fillRect(-11 * sc, -32 * sc, 22 * sc, 2.2 * sc);

              // Dark charcoal tactical belt + steel buckle & pouches
              ctx.fillStyle = '#181c24';
              ctx.fillRect(-20 * sc, -24 * sc, 40 * sc, 6.5 * sc);
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(-4.5 * sc, -23.5 * sc, 9 * sc, 5.2 * sc);
              ctx.fillStyle = '#0b1120';
              ctx.fillRect(-17 * sc, -23 * sc, 7 * sc, 5 * sc);
              ctx.fillRect(10 * sc, -23 * sc, 7 * sc, 5 * sc);

              // Crisp bright cyan CT chest stencil
              ctx.font = `900 ${Math.max(8, Math.round(10.5 * sc))}px "Plus Jakarta Sans", sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = '#7dd3fc';
              ctx.fillText('CT', 0, -39.5 * sc);

              // CT Tactical Rifle (M4A1-S dark carbine) + Wall-Clipped Muzzle Flash
              ctx.fillStyle = '#111827';
              ctx.fillRect(10 * sc, -44 * sc, 22 * sc, 5.8 * sc);
              ctx.fillStyle = '#475569';
              ctx.fillRect(14 * sc, -43 * sc, 11 * sc, 3.6 * sc);
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(16 * sc, -45.5 * sc, 4.5 * sc, 2 * sc);
              if (op.muzzleT > 0) {
                drawSparkleStar(ctx, 34 * sc, -41 * sc, 16 * sc, '#fef08a', animT * 30);
                ctx.fillStyle = '#7dd3fc';
                ctx.beginPath();
                ctx.arc(34 * sc, -41 * sc, 6.5 * sc, 0, Math.PI * 2);
                ctx.fill();
              }

              // Under-helmet SWAT balaclava/chinstrap head + expressive face cutout
              ctx.fillStyle = hurtWhite ? '#ffffff' : '#1e293b';
              ctx.strokeStyle = rimStroke;
              ctx.lineWidth = Math.max(1.4, 2.2 * sc);
              ctx.beginPath();
              ctx.arc(0, -77 * sc, 20 * sc, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              // Clean face cutout under helmet visor
              ctx.fillStyle = hurtWhite ? '#ffffff' : op.colA;
              ctx.beginPath();
              ctx.roundRect(-13.5 * sc, -81 * sc, 27 * sc, 14 * sc, 6 * sc);
              ctx.fill();

              if (sc > 0.22) {
                const mood = isEnemy ? (op.muzzleT > 0 ? 'furious' : 'fierce') : op.hurtT > 0 ? 'worried' : 'happy';
                drawCuteFace(ctx, 0, -73.5 * sc, {
                  blink: Math.sin(animT * 1.9 + (isEnemy ? 2 : 0)) > 0.96,
                  mood,
                  scale: sc * 0.88,
                  eyeSpread: 7.2,
                  cheekCol: isEnemy ? 'rgba(56,189,248,0.28)' : 'rgba(52,211,153,0.4)'
                });
              }

              // Dark navy SWAT chinstrap
              ctx.strokeStyle = '#0f172a';
              ctx.lineWidth = Math.max(1.4, 2.4 * sc);
              ctx.beginPath();
              ctx.arc(0, -74 * sc, 15.5 * sc, 0.22 * Math.PI, 0.78 * Math.PI);
              ctx.stroke();

              // Rounded Blue-Slate Tactical SWAT Helmet Dome + Ear-Guard Brim
              ctx.fillStyle = hurtWhite ? '#ffffff' : '#1e40af';
              ctx.strokeStyle = rimStroke;
              ctx.lineWidth = Math.max(1.4, 2.2 * sc);
              ctx.beginPath();
              ctx.arc(0, -83 * sc, 23 * sc, Math.PI * 0.96, Math.PI * 0.04);
              ctx.lineTo(23.5 * sc, -80 * sc);
              ctx.quadraticCurveTo(0, -77.5 * sc, -23.5 * sc, -80 * sc);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              // Helmet blue-slate highlight crest
              if (!hurtWhite) {
                ctx.fillStyle = '#3b82f6';
                ctx.beginPath();
                ctx.ellipse(-4 * sc, -97 * sc, 11 * sc, 4.5 * sc, -0.18, 0, Math.PI * 2);
                ctx.fill();
              }

              // Glowing Cyan / Sky-Blue Tactical Goggles / Visor on Helmet Brow!
              ctx.fillStyle = '#0f172a';
              ctx.fillRect(-22.5 * sc, -91 * sc, 45 * sc, 5.5 * sc);
              ctx.beginPath();
              ctx.roundRect(-18 * sc, -95 * sc, 36 * sc, 11.5 * sc, 4.5 * sc);
              ctx.fill();

              // Dual glowing cyan/sky-blue goggle lenses + crisp white-cyan specular glare
              ctx.fillStyle = '#0ea5e9';
              ctx.beginPath();
              ctx.roundRect(-15.5 * sc, -93 * sc, 14 * sc, 7.6 * sc, 3 * sc);
              ctx.roundRect(1.5 * sc, -93 * sc, 14 * sc, 7.6 * sc, 3 * sc);
              ctx.fill();
              ctx.fillStyle = '#38bdf8';
              ctx.beginPath();
              ctx.roundRect(-14.2 * sc, -92 * sc, 11.5 * sc, 5.4 * sc, 2.2 * sc);
              ctx.roundRect(2.7 * sc, -92 * sc, 11.5 * sc, 5.4 * sc, 2.2 * sc);
              ctx.fill();
              ctx.fillStyle = '#e0f2fe';
              ctx.fillRect(-13 * sc, -91.2 * sc, 5.5 * sc, 2.2 * sc);
              ctx.fillRect(4 * sc, -91.2 * sc, 5.5 * sc, 2.2 * sc);
            } else {
              // ===============================================================
              // TERRORIST (T): CLASSIC CS 1.6 PHOENIX / LEET UNIFORM
              // Warm desert tan & olive cargo fatigues + crimson/rust chest rig,
              // dark desert balaclava + bold red/black headband w/ tails (NO SWAT helmet!)
              // ===============================================================
              // Olive cargo lower legs + rugged desert boots
              ctx.fillStyle = '#5c6338';
              ctx.beginPath();
              ctx.roundRect(-14.5 * sc, -21 * sc + stride * 0.4, 11.5 * sc, 12 * sc, 3 * sc);
              ctx.roundRect(3 * sc, -21 * sc - stride * 0.4, 11.5 * sc, 12 * sc, 3 * sc);
              ctx.fill();
              ctx.fillStyle = '#292524';
              ctx.strokeStyle = '#1c1917';
              ctx.lineWidth = Math.max(1, 1.4 * sc);
              ctx.beginPath();
              ctx.roundRect(-14.5 * sc, -11.5 * sc + stride * 0.5, 11.5 * sc, 10.5 * sc, 3.5 * sc);
              ctx.roundRect(3 * sc, -11.5 * sc - stride * 0.5, 11.5 * sc, 10.5 * sc, 3.5 * sc);
              ctx.fill();
              ctx.stroke();

              // Warm desert tan / olive cargo fatigues torso
              ctx.fillStyle = hurtWhite ? '#ffffff' : '#c2a066';
              ctx.strokeStyle = rimStroke;
              ctx.lineWidth = Math.max(1.5, 2.4 * sc);
              ctx.beginPath();
              ctx.roundRect(-20 * sc, -59 * sc, 40 * sc, 44 * sc, 11 * sc);
              ctx.fill();
              ctx.stroke();

              // Olive cargo lower fatigues & side utility pockets
              if (!hurtWhite) {
                ctx.fillStyle = '#6b7440';
                ctx.beginPath();
                ctx.roundRect(-19 * sc, -34 * sc, 38 * sc, 18 * sc, 6 * sc);
                ctx.fill();
                ctx.fillStyle = '#555d32';
                ctx.fillRect(-18 * sc, -30 * sc, 8 * sc, 9 * sc);
                ctx.fillRect(10 * sc, -30 * sc, 8 * sc, 9 * sc);
              }

              // Iconic crimson / rust tactical chest rig + bandolier straps & pouches
              ctx.fillStyle = hurtWhite ? '#fecaca' : '#9a3412';
              ctx.fillRect(-13 * sc, -58 * sc, 5 * sc, 12 * sc);
              ctx.fillRect(8 * sc, -58 * sc, 5 * sc, 12 * sc);

              ctx.fillStyle = hurtWhite ? '#fecaca' : '#b91c1c';
              ctx.beginPath();
              ctx.roundRect(-15 * sc, -51 * sc, 30 * sc, 25 * sc, 5.5 * sc);
              ctx.fill();
              ctx.strokeStyle = '#7f1d1d';
              ctx.lineWidth = Math.max(1, 1.5 * sc);
              ctx.stroke();
              // Ammo rig pouch dividers + brass snaps
              ctx.fillStyle = '#7f1d1d';
              ctx.fillRect(-13 * sc, -34 * sc, 7 * sc, 7 * sc);
              ctx.fillRect(6 * sc, -34 * sc, 7 * sc, 7 * sc);
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(-10.5 * sc, -33 * sc, 2.2 * sc, 2.2 * sc);
              ctx.fillRect(8.5 * sc, -33 * sc, 2.2 * sc, 2.2 * sc);

              // Leather desert belt
              ctx.fillStyle = '#3b2818';
              ctx.fillRect(-19.5 * sc, -25 * sc, 39 * sc, 5.5 * sc);
              ctx.fillStyle = '#d97706';
              ctx.fillRect(-4 * sc, -24.5 * sc, 8 * sc, 4.5 * sc);

              // Bold T / C4 chest stencil
              ctx.font = `900 ${Math.max(8, Math.round(10.5 * sc))}px "Plus Jakarta Sans", sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              if (op.hasC4) {
                ctx.fillStyle = '#fde047';
                ctx.fillText('C4', 0, -40.5 * sc);
              } else {
                ctx.fillStyle = '#fef3c7';
                ctx.fillText('T', 0, -40.5 * sc);
              }

              // Iconic Wood-and-Steel AK-47 Rifle + Wall-Clipped Muzzle Flash
              ctx.fillStyle = '#1f2937';
              ctx.fillRect(10 * sc, -44 * sc, 21 * sc, 5.6 * sc);
              ctx.fillStyle = '#b45309';
              ctx.fillRect(13 * sc, -43.2 * sc, 11 * sc, 4 * sc);
              ctx.fillStyle = '#78350f';
              ctx.fillRect(16 * sc, -39 * sc, 3.8 * sc, 7 * sc);
              if (op.muzzleT > 0) {
                drawSparkleStar(ctx, 33 * sc, -41 * sc, 16 * sc, '#fef08a', animT * 30);
                ctx.fillStyle = '#fb923c';
                ctx.beginPath();
                ctx.arc(33 * sc, -41 * sc, 7 * sc, 0, Math.PI * 2);
                ctx.fill();
              }

              // Sleek Head with Dark Desert Balaclava (ZERO SWAT Helmet!)
              ctx.fillStyle = hurtWhite ? '#ffffff' : '#262320';
              ctx.strokeStyle = rimStroke;
              ctx.lineWidth = Math.max(1.4, 2.2 * sc);
              ctx.beginPath();
              ctx.arc(0, -77 * sc, 19.5 * sc, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              // Balaclava eye cutout showing desert skin tone + expressive eyes
              ctx.fillStyle = hurtWhite ? '#ffffff' : op.colA;
              ctx.beginPath();
              ctx.roundRect(-14 * sc, -81 * sc, 28 * sc, 11.5 * sc, 5 * sc);
              ctx.fill();

              if (sc > 0.22) {
                const mood = isEnemy ? (op.muzzleT > 0 ? 'furious' : 'fierce') : op.hurtT > 0 ? 'worried' : 'happy';
                drawCuteFace(ctx, 0, -74.5 * sc, {
                  blink: Math.sin(animT * 1.9 + (isEnemy ? 2 : 0)) > 0.96,
                  mood,
                  scale: sc * 0.88,
                  eyeSpread: 7.2,
                  cheekCol: isEnemy ? 'rgba(244,63,94,0.42)' : 'rgba(52,211,153,0.42)'
                });
              }

              // Lower dark desert balaclava mask covering mouth/chin
              if (!hurtWhite) {
                ctx.fillStyle = '#2d2823';
                ctx.beginPath();
                ctx.arc(0, -77 * sc, 18.8 * sc, 0.16 * Math.PI, 0.84 * Math.PI);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#1c1917';
                ctx.fillRect(-7 * sc, -66.5 * sc, 14 * sc, 2 * sc);
                ctx.fillRect(-5 * sc, -63 * sc, 10 * sc, 1.8 * sc);
              }

              // Bold Red & Black Tactical Headband / Bandana + Fluttering Side Tails!
              const wave = Math.sin(animT * 7.5 + (op.id === 'e2' ? 1.8 : 0)) * 2.5 * sc;
              // Fluttering bandana knot & twin tails on right side (unmistakable non-helmet silhouette!)
              ctx.fillStyle = '#dc2626';
              ctx.strokeStyle = '#111827';
              ctx.lineWidth = Math.max(1, 1.4 * sc);
              ctx.beginPath();
              ctx.moveTo(16 * sc, -87 * sc);
              ctx.lineTo(29 * sc, -91 * sc + wave);
              ctx.lineTo(27 * sc, -84 * sc + wave);
              ctx.lineTo(16 * sc, -83 * sc);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(16 * sc, -84 * sc);
              ctx.lineTo(27 * sc, -78 * sc - wave * 0.7);
              ctx.lineTo(23 * sc, -74 * sc - wave * 0.7);
              ctx.lineTo(15 * sc, -81 * sc);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              // Main crimson-red headband wrapped around forehead + black tactical stripe
              ctx.fillStyle = '#dc2626';
              ctx.beginPath();
              ctx.roundRect(-19.5 * sc, -91.5 * sc, 39 * sc, 10 * sc, 3.5 * sc);
              ctx.fill();
              ctx.fillStyle = '#111827';
              ctx.fillRect(-19.2 * sc, -85.5 * sc, 38.4 * sc, 3.2 * sc);
              ctx.fillStyle = '#f87171';
              ctx.fillRect(-17 * sc, -90.4 * sc, 34 * sc, 1.8 * sc);
            }

            ctx.restore();
          },
          ridgeClipY
        );

        // OVERHEAD FRIEND vs. FOE MARKERS, CHEVRONS & HP BARS (100% Wall-Occluded!)
        //   • Enemies ONLY render overhead markers when headVisible (ZERO wallhack!)
        //   • Allies render glowing emerald-green/cyan ★ ALLY chevron + friendly HP bar!
        if (sc > 0.08 && (isAlly ? headVisible || bodyVisible : headVisible)) {
          const tagHalfW = Math.max(w * 0.96, 68);
          withZBufferClip(
            sp.sx,
            tagHalfW,
            sp.depth,
            () => {
              ctx.save();
              ctx.translate(sp.sx, footY + bob);

              const topHeadY = -(isCtUniform ? 106 : 98) * sc;
              const bw = clamp(48 * sc, 34, 62);
              const bh = clamp(5.5 * sc, 4, 6.5);
              const ratio = clamp(op.hp / Math.max(1, op.maxHp), 0, 1);

              if (isAlly) {
                // GLOWING EMERALD-GREEN / CYAN ★ ALLY CHEVRON + FRIENDLY HP BAR!
                const chevBob = Math.sin(animT * 5.2) * Math.max(1.2, 2.4 * sc);
                const chevY = topHeadY - Math.max(5, 7 * sc) + chevBob;
                const chevR = clamp(8 * sc, 5, 10);

                // Outer glow triangle + crisp emerald/cyan chevron
                ctx.fillStyle = 'rgba(52, 211, 153, 0.38)';
                ctx.beginPath();
                ctx.moveTo(0, chevY + 3.5);
                ctx.lineTo(-chevR - 3, chevY - chevR - 1.5);
                ctx.lineTo(chevR + 3, chevY - chevR - 1.5);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = '#34d399';
                ctx.strokeStyle = '#022c22';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(0, chevY);
                ctx.lineTo(-chevR, chevY - chevR);
                ctx.lineTo(0, chevY - chevR * 0.55);
                ctx.lineTo(chevR, chevY - chevR);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Friendly emerald-green / cyan HP bar
                const barY = chevY - chevR - bh - 5;
                ctx.fillStyle = 'rgba(2, 28, 22, 0.9)';
                ctx.fillRect(-bw / 2 - 1.5, barY - 1.5, bw + 3, bh + 3);
                ctx.strokeStyle = '#34d399';
                ctx.lineWidth = 1.1;
                ctx.strokeRect(-bw / 2 - 1.5, barY - 1.5, bw + 3, bh + 3);
                ctx.fillStyle = '#10b981';
                ctx.fillRect(-bw / 2, barY, bw * ratio, bh);
                ctx.fillStyle = '#67e8f9';
                ctx.fillRect(-bw / 2, barY, bw * ratio, Math.max(1.2, bh * 0.34));

                // Glowing ★ ALLY pill badge
                const fontSize = clamp(Math.round(11 * sc), 9.5, 12.5);
                ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
                const allyLbl =
                  sc >= 0.34
                    ? `${op.hasC4 ? '💣 ' : ''}★ ALLY · ${op.name.slice(0, 7)}`
                    : `${op.hasC4 ? '💣 ' : ''}★ ALLY`;
                const pillW = Math.max(46, ctx.measureText(allyLbl).width + 12);
                const pillH = fontSize + 6;
                const pillY = barY - pillH - 3.5;

                ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
                ctx.strokeStyle = '#22d3ee';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(-pillW / 2, pillY, pillW, pillH, 5);
                ctx.fill();
                ctx.stroke();

                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#ecfdf5';
                ctx.fillText(allyLbl, 0, pillY + pillH * 0.5 + 0.5);
              } else {
                // UNMISTAKABLE CRIMSON-RED ENEMY TARGET MARKER + CRIMSON HP BAR!
                const markY = topHeadY - Math.max(5, 7 * sc);
                const markR = clamp(8.5 * sc, 5.5, 10.5);

                // Side red target bracket ticks + sharp downward crimson target chevron
                ctx.strokeStyle = '#ff2a55';
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(-markR - 5, markY - markR * 0.5);
                ctx.lineTo(-markR - 1.5, markY - markR * 0.5);
                ctx.moveTo(markR + 1.5, markY - markR * 0.5);
                ctx.lineTo(markR + 5, markY - markR * 0.5);
                ctx.stroke();

                ctx.fillStyle = '#ff2a55';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(0, markY);
                ctx.lineTo(-markR, markY - markR);
                ctx.lineTo(markR, markY - markR);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Crimson-red enemy HP bar (NEVER yellow so zero confusion!)
                const barY = markY - markR - bh - 5;
                ctx.fillStyle = 'rgba(36, 6, 12, 0.92)';
                ctx.fillRect(-bw / 2 - 1.5, barY - 1.5, bw + 3, bh + 3);
                ctx.strokeStyle = '#ff2a55';
                ctx.lineWidth = 1.1;
                ctx.strokeRect(-bw / 2 - 1.5, barY - 1.5, bw + 3, bh + 3);
                ctx.fillStyle = ratio > 0.3 ? '#ef4444' : '#f97316';
                ctx.fillRect(-bw / 2, barY, bw * ratio, bh);

                // Crimson Enemy side + name badge
                const fontSize = clamp(Math.round(10.5 * sc), 9, 12);
                ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
                const sideCode = isCtUniform ? 'CT' : 'T';
                const foeLbl =
                  sc >= 0.3
                    ? `${op.hasC4 ? '💣 ' : ''}${sideCode} · ${op.name.slice(0, 9)}`
                    : `${op.hasC4 ? '💣 ' : ''}ENEMY ${sideCode}`;
                const pillW = Math.max(46, ctx.measureText(foeLbl).width + 12);
                const pillH = fontSize + 5.5;
                const pillY = barY - pillH - 3.5;

                ctx.fillStyle = 'rgba(69, 10, 10, 0.9)';
                ctx.strokeStyle = '#ff2a55';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.roundRect(-pillW / 2, pillY, pillW, pillH, 5);
                ctx.fill();
                ctx.stroke();

                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#fecdd3';
                ctx.fillText(foeLbl, 0, pillY + pillH * 0.5 + 0.5);
              }

              ctx.restore();
            },
            vpY + vpH
          );
        }
      }
    });

    // 5. 100% WALL-OCCLUDED 3D BULLET TRACERS (Tested per sub-segment against tallZBuf!)
    tracers.forEach((tr) => {
      const steps = 6;
      const z0 = typeof tr.z0 === 'number' ? tr.z0 : camGroundZ + 0.44;
      const z1 = typeof tr.z1 === 'number' ? tr.z1 : camGroundZ + 0.44;
      ctx.save();
      ctx.globalAlpha = clamp(tr.life * 6.5, 0, 0.94);
      ctx.strokeStyle = tr.col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let drawing = false;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const wx = lerp(tr.x0, tr.x1, t);
        const wy = lerp(tr.y0, tr.y1, t);
        const wz = lerp(z0, z1, t);
        const p = projectWorldPoint(wx, wy);
        if (!p) {
          drawing = false;
          continue;
        }
        const col = clamp(Math.floor(p.sx / COL_W), 0, numCols - 1);
        if (p.depth >= tallZBuf[col] - 0.05) {
          drawing = false;
          continue;
        }
        const sy = projectY(wz, p.depth);
        if (!drawing) {
          ctx.moveTo(p.sx, sy);
          drawing = true;
        } else {
          ctx.lineTo(p.sx, sy);
        }
      }
      ctx.stroke();
      ctx.restore();
    });

    // 6. FIRST-PERSON WEAPON VIEWMODEL OR FULL CS 1.6 BLACK AWP SNIPER SCOPE OVERLAY!
    if (camOp.scoped && wep.sniperScope) {
      drawAwpSniperScopeOverlay(ctx, W, vpY, vpH, animT, camOp);
    } else {
      drawFirstPersonViewmodel(ctx, W, vpY, vpH, camOp, isSplit);
    }

    // 7. DAMAGE VIGNETTE & DIRECTIONAL HIT ARCS
    if (hurtFlash[fxSlot] > 0.02) {
      ctx.save();
      ctx.globalAlpha = hurtFlash[fxSlot] * 0.34;
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, vpY, W, vpH);
      ctx.restore();
    }

    const cx = W * 0.5;
    const cy = vpY + vpH * 0.5;

    if (hurtArcs[fxSlot].life > 0.02) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(hurtArcs[fxSlot].relAngle - Math.PI * 0.5);
      ctx.globalAlpha = clamp(hurtArcs[fxSlot].life * 1.2, 0, 0.92);
      ctx.strokeStyle = '#ff2a55';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, isSplit ? 42 : 66, -0.45, 0.45);
      ctx.stroke();
      ctx.restore();
    }

    // 8. CLASSIC CS 1.6 DYNAMIC GREEN CROSSHAIR + REAL SPREAD FEEDBACK + HITMARKER
    if (!(camOp.scoped && wep.sniperScope)) {
      const liveInacc = computeOperativeInaccuracy(camOp, wep);
      // Reflect exact live bullet spread (counter-strafed = razor tight; running/jumping/spraying/AWP hipfire = wide bloom!)
      const gap = clamp(
        (isSplit ? 3 : 4.5) + liveInacc.total * (isSplit ? 170 : 250),
        isSplit ? 3 : 4.5,
        isSplit ? 36 : 56
      );
      const len = isSplit ? 7 : 10;
      const isWildSpread = liveInacc.total > 0.075;
      ctx.save();
      ctx.globalAlpha = wep.sniperScope && !camOp.scoped ? 0.46 : 0.94;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.78)';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(cx - gap - len, cy);
      ctx.lineTo(cx - gap, cy);
      ctx.moveTo(cx + gap, cy);
      ctx.lineTo(cx + gap + len, cy);
      ctx.moveTo(cx, cy - gap - len);
      ctx.lineTo(cx, cy - gap);
      ctx.moveTo(cx, cy + gap);
      ctx.lineTo(cx, cy + gap + len);
      ctx.stroke();

      ctx.strokeStyle = camOp.scoped ? '#fef08a' : isWildSpread ? '#fbbf24' : '#4ade80';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (camOp.scoped) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(cx, cy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (hitMarkers[fxSlot].life > 0.01) {
      const hm = hitMarkers[fxSlot];
      const a = clamp(hm.life * 4.5, 0, 1);
      const r0 = 5;
      const r1 = hm.hs ? 17 : 12;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = hm.hs ? '#fde047' : '#ffffff';
      ctx.lineWidth = hm.hs ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - r1, cy - r1);
      ctx.lineTo(cx - r0, cy - r0);
      ctx.moveTo(cx + r1, cy - r1);
      ctx.lineTo(cx + r0, cy - r0);
      ctx.moveTo(cx - r1, cy + r1);
      ctx.lineTo(cx - r0, cy + r0);
      ctx.moveTo(cx + r1, cy + r1);
      ctx.lineTo(cx + r0, cy + r0);
      ctx.stroke();
      if (hm.hs) {
        drawShockwaveRing(ctx, cx, cy, 24 * (1.2 - a * 0.4), '#fde047', a, 2.5);
      }
      ctx.restore();
    }

    // 9. CLASSIC CS 1.6 ON-CANVAS HUD (TERRAIN RADAR, SCOREBOARD, KILLFEED, HP/AMMO, PLANT/DEFUSE!)
    drawViewportHud(ctx, W, vpY, vpH, camOp, slotIdx, isSplit, { isSpectating, p2IsAi });

    // 10. VIEWPORT FLOATING CALLOUTS
    callouts.forEach((co) => {
      if (co.slot === fxSlot) {
        const yOff = (1.5 - co.life) * 28;
        drawOutlinedCallout(
          ctx,
          co.text,
          W * 0.5,
          vpY + (isSplit ? 68 : 114) - yOff,
          co.col,
          isSplit ? Math.max(12, co.size - 4) : co.size,
          1,
          clamp(co.life * 1.4, 0, 1)
        );
      }
    });

    ctx.restore();
  }

  // =========================================================================
  // 13. FULL CS 1.6 AWP SNIPER SCOPE OVERLAY
  // =========================================================================
  function drawAwpSniperScopeOverlay(c, width, vpY, vpH, t, camOp) {
    const cx = width * 0.5;
    const cy = vpY + vpH * 0.5;
    const radius = Math.min(width, vpH) * 0.44;
    const swayX = Math.sin(t * 2.1) * (camOp.speedMag > 0.2 ? 6 : 1.5);
    const swayY = Math.cos(t * 1.7) * (camOp.speedMag > 0.2 ? 5 : 1.5);

    c.save();
    c.fillStyle = 'rgba(20, 48, 32, 0.14)';
    c.fillRect(0, vpY, width, vpH);

    c.fillStyle = '#050608';
    c.beginPath();
    c.rect(0, vpY, width, vpH);
    c.arc(cx + swayX, cy + swayY, radius, 0, Math.PI * 2, true);
    c.fill('evenodd');

    c.strokeStyle = '#1f2937';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(cx + swayX, cy + swayY, radius, 0, Math.PI * 2);
    c.stroke();

    c.strokeStyle = '#0a0a0c';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(cx + swayX - radius, cy + swayY);
    c.lineTo(cx + swayX + radius, cy + swayY);
    c.moveTo(cx + swayX, cy + swayY - radius);
    c.lineTo(cx + swayX, cy + swayY + radius);
    c.stroke();

    c.lineWidth = 4.2;
    c.beginPath();
    c.moveTo(cx + swayX - radius, cy + swayY);
    c.lineTo(cx + swayX - radius * 0.42, cy + swayY);
    c.moveTo(cx + swayX + radius * 0.42, cy + swayY);
    c.lineTo(cx + swayX + radius, cy + swayY);
    c.moveTo(cx + swayX, cy + swayY + radius * 0.42);
    c.lineTo(cx + swayX, cy + swayY + radius);
    c.stroke();

    c.fillStyle = '#0a0a0c';
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const off = i * (radius * 0.11);
      c.fillRect(cx + swayX + off - 1, cy + swayY - 4, 2, 8);
      c.fillRect(cx + swayX - 4, cy + swayY + off - 1, 8, 2);
    }

    c.fillStyle = '#ff2244';
    c.beginPath();
    c.arc(cx + swayX, cy + swayY, 2.8, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // =========================================================================
  // 14. AUTHENTIC 3D PERSPECTIVE CS 1.6 / CS2 FIRST-PERSON WEAPON VIEWMODELS!
  //     True foreshortened 3D FPS geometry pointing forward toward crosshair:
  //     • M4A1-S: Matte suppressor, quad-rail handguard, cyan laser, holo optic
  //     • AK-47:  Slanted muzzle brake, hooded sight, walnut furniture, bakelite mag
  //     • AWP:    Fluted barrel, tank brake, olive chassis, emerald sniper scope, bolt
  //     • Deagle: Brushed titanium chrome slide, gold rib, green tritium sights
  // =========================================================================
  function drawFirstPersonViewmodel(c, width, vpY, vpH, camOp, isSplit) {
    if (camOp.scoped) return;
    const wep = WEAPONS[camOp.weaponIdx];
    const firing = camOp.muzzleT > 0;
    const isT = camOp.team === 't';
    const reloadProg = camOp.reloadT > 0 ? clamp(1 - camOp.reloadT / (wep.reloadTime || 1.6), 0, 1) : 0;

    // Smooth FPS walk sway, breathing idle, recoil kickback & reload dip in 3D view space!
    const bobScale = Math.min(1, camOp.speedMag * 0.38);
    const swayX = Math.cos(camOp.bobPhase * 6.2) * 0.015 * bobScale;
    const swayY = Math.abs(Math.sin(camOp.bobPhase * 6.2)) * 0.013 * bobScale + Math.sin(animT * 2.1) * 0.004;
    const recoilZ = -camOp.recoil * 0.085;
    const recoilPitch = camOp.recoil * 0.14 - (reloadProg > 0 ? Math.sin(reloadProg * Math.PI) * 0.36 : 0);
    const reloadDrop = reloadProg > 0 ? Math.sin(reloadProg * Math.PI) * 0.14 : 0;

    // 3D FPS viewmodel camera transform: gun sits in right hand & aims cleanly forward toward center crosshair!
    const fovF = vpH * (isSplit ? 1.15 : 1.24);
    const midX = width * 0.5;
    const midY = vpY + vpH * 0.50;
    const yawAim = -0.115; // Points barrel naturally inward toward center crosshair!
    const pitchAim = 0.035 + recoilPitch;
    const cosY = Math.cos(yawAim), sinY = Math.sin(yawAim);
    const cosP = Math.cos(pitchAim), sinP = Math.sin(pitchAim);
    const anchorX = 0.255 + swayX;
    const anchorY = -0.225 - swayY - reloadDrop;
    const anchorZ = 0.58 + recoilZ;

    // Project gun-local 3D coords (lx=right, ly=up, lz=forward along barrel) -> viewport 2D!
    function proj(lx, ly, lz) {
      const py1 = ly * cosP - lz * sinP;
      const pz1 = ly * sinP + lz * cosP;
      const wx = anchorX + lx * cosY + pz1 * sinY;
      const wy = anchorY + py1;
      const wz = Math.max(0.12, anchorZ - lx * sinY + pz1 * cosY);
      return {
        x: midX + (wx / wz) * fovF,
        y: midY - (wy / wz) * fovF,
        z: wz
      };
    }

    function drawQuad(pts, fill, stroke = 'rgba(6, 10, 20, 0.85)', lw = 1.4) {
      c.beginPath();
      c.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      if (stroke && lw > 0) {
        c.strokeStyle = stroke;
        c.lineWidth = lw;
        c.lineJoin = 'round';
        c.stroke();
      }
    }

    // Painter-sorted 3D Viewmodel Box Primitive (draws visible Left, Top, Rear, Right faces cleanly!)
    function drawBox3D(x0, y0, z0, x1, y1, z1, { top, left, front, back, right, stroke = '#070b14', lw = 1.4 } = {}) {
      const p000 = proj(x0, y0, z0);
      const p100 = proj(x1, y0, z0);
      const p110 = proj(x1, y1, z0);
      const p010 = proj(x0, y1, z0);
      const p001 = proj(x0, y0, z1);
      const p101 = proj(x1, y0, z1);
      const p111 = proj(x1, y1, z1);
      const p011 = proj(x0, y1, z1);

      if (front) drawQuad([p001, p101, p111, p011], front, stroke, lw * 0.8);
      if (right && x1 < -0.18) drawQuad([p100, p101, p111, p110], right, stroke, lw);
      if (left) drawQuad([p000, p001, p011, p010], left, stroke, lw);
      if (top) drawQuad([p010, p011, p111, p110], top, stroke, lw);
      if (back) drawQuad([p000, p100, p110, p010], back, stroke, lw);
    }

    // Tapered 3D prism (ideal for angled forearms, pistol grips, curved mags & sloped stocks!)
    function drawPrism3D(r0, r1, { top, left, back, stroke = '#070b14', lw = 1.4 } = {}) {
      const a0 = proj(r0.x0, r0.y0, r0.z);
      const a1 = proj(r0.x1, r0.y0, r0.z);
      const a2 = proj(r0.x1, r0.y1, r0.z);
      const a3 = proj(r0.x0, r0.y1, r0.z);
      const b0 = proj(r1.x0, r1.y0, r1.z);
      const b1 = proj(r1.x1, r1.y0, r1.z);
      const b2 = proj(r1.x1, r1.y1, r1.z);
      const b3 = proj(r1.x0, r1.y1, r1.z);
      if (left) drawQuad([a0, b0, b3, a3], left, stroke, lw);
      if (top) drawQuad([a3, b3, b2, a2], top, stroke, lw);
      if (back) drawQuad([a0, a1, a2, a3], back, stroke, lw);
    }

    c.save();
    c.beginPath();
    c.rect(0, vpY, width, vpH);
    c.clip();

    // Color palettes react dynamically to muzzle flash light!
    const gmTop = firing ? '#cbd5e1' : '#64748b';
    const gmSide = firing ? '#64748b' : '#334155';
    const gmDark = '#151e2e';
    const woodTop = firing ? '#f59e0b' : '#c97834';
    const woodSide = firing ? '#b45309' : '#854014';
    const woodBack = '#4a2108';
    const sleeveTop = isT ? '#9c8260' : (camOp.id === 'p2' ? '#2563eb' : '#264873');
    const sleeveSide = isT ? '#6d583e' : (camOp.id === 'p2' ? '#1e3a8a' : '#162c4a');
    const gloveTop = isT ? '#6b5340' : '#334155';
    const gloveSide = isT ? '#453326' : '#1e293b';
    const skinCol = '#e2ae86';

    // 1. MULTI-LAYERED MUZZLE FLASH (drawn RIGHT at the 3D barrel tip pointing into the world!)
    if (firing) {
      const tipZ = wep.id === 'awp' ? 1.04 : wep.id === 'm4a1' ? 0.96 : wep.id === 'ak47' ? 0.88 : 0.62;
      const tipY = wep.id === 'deagle' ? 0.085 : 0.075;
      const mp = proj(0.0, tipY, tipZ);
      const flashR = (wep.id === 'awp' ? 76 : wep.id === 'm4a1' ? 28 : 56) * (isSplit ? 0.72 : 1);
      const fg = c.createRadialGradient(mp.x, mp.y, 2, mp.x, mp.y, flashR);
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(0.28, wep.id === 'm4a1' ? 'rgba(186,230,253,0.90)' : 'rgba(254,240,138,0.95)');
      fg.addColorStop(0.60, wep.id === 'm4a1' ? 'rgba(56,189,248,0.34)' : 'rgba(249,115,22,0.55)');
      fg.addColorStop(1, 'rgba(249,115,22,0)');
      c.fillStyle = fg;
      c.beginPath(); c.arc(mp.x, mp.y, flashR, 0, Math.PI * 2); c.fill();
      drawSparkleStar(c, mp.x, mp.y, flashR * 0.72, '#fffbeb', animT * 52);

      // Spinning ejected brass shell casing flying right out of the ejection port!
      const ejT = 1 - clamp(camOp.muzzleT / 0.08, 0, 1);
      const ejP = proj(0.06 + ejT * 0.16, 0.09 + Math.sin(ejT * Math.PI) * 0.08, 0.22 - ejT * 0.08);
      c.save();
      c.translate(ejP.x, ejP.y);
      c.rotate(ejT * 8.5);
      c.fillStyle = '#facc15';
      c.strokeStyle = '#92400e';
      c.lineWidth = 1;
      c.fillRect(-5, -2.2, 10, 4.4);
      c.strokeRect(-5, -2.2, 10, 4.4);
      c.restore();
    }

    // 2. LEFT SUPPORT ARM (enters naturally from lower-center-left up to cradle the handguard!)
    if (wep.id !== 'deagle') {
      drawPrism3D(
        { x0: -0.26, x1: -0.14, y0: -0.34, y1: -0.22, z: -0.18 },
        { x0: -0.075, x1: 0.015, y0: -0.07, y1: 0.01, z: 0.44 },
        { top: sleeveTop, left: sleeveSide, back: sleeveSide }
      );
      drawBox3D(-0.068, -0.055, 0.42, 0.038, 0.025, 0.56, {
        top: gloveTop,
        left: gloveSide,
        back: gloveSide
      });
      if (isT) {
        drawBox3D(-0.072, 0.004, 0.44, -0.050, 0.036, 0.54, { top: skinCol, left: '#c48d66', back: '#a16e4b' });
      }
    }

    // 3. TRUE 3D FORESHORTENED COUNTER-STRIKE WEAPON GEOMETRY (Drawn Far-to-Near!)
    if (wep.id === 'm4a1') {
      // ── M4A1-S SILENCED TACTICAL CARBINE ──
      drawBox3D(-0.022, 0.048, 0.68, 0.022, 0.092, 0.96, { top: '#64748b', left: '#273449', back: '#0f172a', front: '#090d16' });
      drawBox3D(-0.012, 0.090, 0.61, 0.012, 0.148, 0.65, { top: '#475569', left: '#1e293b', back: '#0f172a' });
      drawBox3D(-0.036, 0.024, 0.36, 0.036, 0.104, 0.66, { top: gmTop, left: gmSide, back: gmDark });
      drawBox3D(-0.039, 0.068, 0.42, -0.032, 0.080, 0.60, { top: '#7dd3fc', left: '#38bdf8', back: '#0284c7', stroke: '#0c4a6e', lw: 0.8 });
      drawPrism3D(
        { x0: -0.024, x1: 0.024, y0: -0.17, y1: -0.02, z: 0.32 },
        { x0: -0.024, x1: 0.024, y0: -0.12, y1: 0.02, z: 0.40 },
        { top: '#475569', left: '#1e293b', back: '#0f172a' }
      );
      drawBox3D(-0.042, 0.008, 0.06, 0.042, 0.112, 0.37, { top: gmTop, left: gmSide, back: gmDark });
      drawBox3D(-0.030, 0.112, 0.14, 0.030, 0.168, 0.28, { top: '#334155', left: '#111827', back: '#050914' });
      const opticP = proj(0.0, 0.142, 0.138);
      c.fillStyle = 'rgba(56, 189, 248, 0.32)';
      c.beginPath(); c.arc(opticP.x, opticP.y, 8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.arc(opticP.x, opticP.y, 2.4, 0, Math.PI * 2); c.fill();
      drawPrism3D(
        { x0: -0.034, x1: 0.034, y0: -0.04, y1: 0.085, z: -0.24 },
        { x0: -0.036, x1: 0.036, y0: 0.015, y1: 0.102, z: 0.07 },
        { top: '#475569', left: '#1e293b', back: '#090d16' }
      );
    } else if (wep.id === 'ak47') {
      // ── ICONIC RUSSIAN WALNUT & STEEL AK-47 ──
      drawBox3D(-0.016, 0.056, 0.62, 0.016, 0.084, 0.88, { top: '#64748b', left: '#334155', back: '#0f172a', front: '#090d16' });
      drawBox3D(-0.010, 0.082, 0.80, 0.010, 0.138, 0.84, { top: '#64748b', left: '#1e293b', back: '#0f172a' });
      drawBox3D(-0.018, 0.082, 0.56, 0.018, 0.106, 0.72, { top: '#475569', left: '#1e293b', back: '#0f172a' });
      drawBox3D(-0.038, 0.024, 0.36, 0.038, 0.108, 0.63, { top: woodTop, left: woodSide, back: woodBack });
      drawPrism3D(
        { x0: -0.026, x1: 0.026, y0: -0.20, y1: -0.04, z: 0.36 },
        { x0: -0.026, x1: 0.026, y0: -0.10, y1: 0.03, z: 0.44 },
        { top: '#b45309', left: '#7c2d12', back: '#451a03' }
      );
      drawBox3D(-0.042, 0.008, 0.05, 0.042, 0.114, 0.37, { top: '#6b7280', left: '#374151', back: '#111827' });
      drawBox3D(-0.022, 0.114, 0.31, 0.022, 0.132, 0.36, { top: '#94a3b8', left: '#1e293b', back: '#090d16' });
      drawBox3D(0.036, 0.058, 0.14 - (firing ? 0.06 : 0), 0.054, 0.084, 0.25 - (firing ? 0.06 : 0), { top: '#e2e8f0', left: '#94a3b8', back: '#64748b' });
      drawPrism3D(
        { x0: -0.038, x1: 0.038, y0: -0.08, y1: 0.06, z: -0.26 },
        { x0: -0.040, x1: 0.040, y0: 0.01, y1: 0.105, z: 0.06 },
        { top: woodTop, left: woodSide, back: woodBack }
      );
    } else if (wep.id === 'awp') {
      // ── LEGENDARY AWP ARTIC WARFARE MAGNUM SNIPER RIFLE ──
      drawBox3D(-0.024, 0.052, 0.96, 0.024, 0.094, 1.05, { top: '#334155', left: '#18181b', back: '#090d16', front: '#05080f' });
      drawBox3D(-0.017, 0.058, 0.56, 0.017, 0.088, 0.96, { top: '#94a3b8', left: '#334155', back: '#0f172a' });
      const odTop = firing ? '#a3e635' : '#65a30d';
      const odSide = firing ? '#65a30d' : '#3f6212';
      const odBack = '#1a2e05';
      drawBox3D(-0.042, 0.008, 0.06, 0.042, 0.098, 0.60, { top: odTop, left: odSide, back: odBack });
      drawBox3D(-0.024, -0.072, 0.24, 0.024, 0.012, 0.36, { top: '#334155', left: '#18181b', back: '#090d16' });
      drawPrism3D(
        { x0: -0.040, x1: 0.040, y0: -0.06, y1: 0.075, z: -0.24 },
        { x0: -0.040, x1: 0.040, y0: 0.01, y1: 0.095, z: 0.07 },
        { top: odTop, left: odSide, back: odBack }
      );
      drawBox3D(-0.032, 0.088, -0.10, 0.032, 0.118, 0.04, { top: '#334155', left: '#18181b', back: '#090d16' });
      drawBox3D(-0.034, 0.092, 0.10, 0.034, 0.126, 0.42, { top: '#64748b', left: '#1e293b', back: '#090d16' });
      drawBox3D(0.034, 0.084, 0.14, 0.074, 0.108, 0.18, { top: '#f8fafc', left: '#cbd5e1', back: '#94a3b8' });
      drawBox3D(-0.016, 0.122, 0.16, 0.016, 0.152, 0.20, { top: '#1e293b', left: '#0f172a', back: '#05080f' });
      drawBox3D(-0.016, 0.122, 0.34, 0.016, 0.152, 0.38, { top: '#1e293b', left: '#0f172a', back: '#05080f' });
      drawBox3D(-0.038, 0.140, 0.40, 0.038, 0.212, 0.54, { top: '#64748b', left: '#1e293b', back: '#0f172a' });
      drawBox3D(-0.028, 0.148, 0.12, 0.028, 0.202, 0.42, { top: '#64748b', left: '#1e293b', back: '#0f172a' });
      drawBox3D(-0.035, 0.144, 0.04, 0.035, 0.208, 0.13, { top: '#475569', left: '#111827', back: '#090d16' });
      const ep = proj(0.0, 0.176, 0.038);
      const lg = c.createRadialGradient(ep.x - 2, ep.y - 2, 1, ep.x, ep.y, 13);
      lg.addColorStop(0, '#bbf7d0'); lg.addColorStop(0.55, '#10b981'); lg.addColorStop(1, '#022c22');
      c.fillStyle = lg;
      c.strokeStyle = '#334155'; c.lineWidth = 2;
      c.beginPath(); c.arc(ep.x, ep.y, isSplit ? 8.5 : 12.5, 0, Math.PI * 2); c.fill(); c.stroke();
    } else {
      // ── DESERT EAGLE .50 AE (BRUSHED TITANIUM CHROME + GOLD VENT RIB + TRITIUM SIGHTS!) ──
      const slideBack = firing ? -0.075 : 0;
      const chrTop = '#f8fafc';
      const chrSide = '#94a3b8';
      const chrBack = '#334155';
      drawBox3D(-0.032, 0.046, 0.34, 0.032, 0.118, 0.62, { top: chrTop, left: chrSide, back: chrBack, front: '#1e293b' });
      drawBox3D(-0.016, 0.118, 0.35, 0.016, 0.129, 0.60, { top: '#fef08a', left: '#eab308', back: '#a16207' });
      drawBox3D(-0.034, 0.042, 0.12 + slideBack, 0.034, 0.120, 0.36 + slideBack, { top: chrTop, left: chrSide, back: chrBack });
      const sL = proj(-0.018, 0.128, 0.13 + slideBack);
      const sR = proj(0.018, 0.128, 0.13 + slideBack);
      const sF = proj(0.0, 0.132, 0.58);
      c.fillStyle = '#4ade80';
      c.beginPath(); c.arc(sL.x, sL.y, 2.5, 0, Math.PI * 2); c.arc(sR.x, sR.y, 2.5, 0, Math.PI * 2); c.arc(sF.x, sF.y, 2.3, 0, Math.PI * 2); c.fill();
      drawPrism3D(
        { x0: -0.028, x1: 0.028, y0: -0.14, y1: -0.02, z: 0.10 },
        { x0: -0.030, x1: 0.030, y0: 0.01, y1: 0.055, z: 0.24 },
        { top: '#27272a', left: '#18181b', back: '#09090b' }
      );
      drawPrism3D(
        { x0: -0.24, x1: -0.12, y0: -0.34, y1: -0.22, z: -0.16 },
        { x0: -0.06, x1: 0.01, y0: -0.10, y1: -0.01, z: 0.18 },
        { top: sleeveTop, left: sleeveSide, back: sleeveSide }
      );
      drawBox3D(-0.052, -0.09, 0.14, 0.036, 0.015, 0.25, { top: gloveTop, left: gloveSide, back: gloveSide });
    }

    // 4. RIGHT TRIGGER HAND & TACTICAL FOREARM (enters seamlessly from bottom-right corner into grip!)
    drawBox3D(-0.044, -0.075, 0.08, 0.054, 0.035, 0.22, { top: gloveTop, left: gloveSide, back: gloveSide });
    drawPrism3D(
      { x0: 0.04, x1: 0.20, y0: -0.34, y1: -0.18, z: -0.26 },
      { x0: -0.036, x1: 0.056, y0: -0.08, y1: 0.02, z: 0.12 },
      { top: sleeveTop, left: sleeveSide, back: sleeveSide }
    );

    c.restore();
  }

  // =========================================================================
  // 15. CLASSIC CS 1.6 ON-CANVAS HUD (REAL TERRAIN RADAR, SCOREBOARD, PLANT/DEFUSE!)
  // =========================================================================
  function drawViewportHud(c, width, vpY, vpH, camOp, slotIdx, isSplit, viewOpts = {}) {
    const { isSpectating = false, p2IsAi = false } = viewOpts;
    const pad = isSplit ? 8 : 12;
    const wep = WEAPONS[camOp.weaponIdx];
    const st = camOp.arsenal[camOp.weaponIdx];

    // A. TOP-LEFT REAL TERRAIN DUST 2 RADAR (NO WALLHACK — ONLY SPOTTED/FIRING ENEMIES!)
    const radS = isSplit ? 88 : 142;
    const rx = pad;
    const ry = vpY + pad;
    c.save();
    c.beginPath();
    c.roundRect(rx, ry, radS, radS, 10);
    c.clip();
    c.drawImage(radarBg, rx, ry, radS, radS);

    const scaleX = radS / MAP_W;
    const scaleY = radS / MAP_H;

    // Player FOV View Cone
    const px = rx + camOp.x * scaleX;
    const py = ry + camOp.y * scaleY;
    c.fillStyle = camOp.team === 'ct' ? 'rgba(56, 189, 248, 0.28)' : 'rgba(251, 191, 36, 0.28)';
    c.beginPath();
    c.moveTo(px, py);
    c.arc(px, py, radS * 0.26, camOp.angle - 0.52, camOp.angle + 0.52);
    c.closePath();
    c.fill();

    // Draw operatives on radar — STRICT honest spotting (NO proximity wallhack!)
    // Friend vs Foe is ALWAYS relative to playerSide:
    //   • Self = Bright Yellow Arrow | Ally = Emerald-Green / Cyan Dot + Pointer | Opponents = Crimson-Red Dots
    operatives.forEach((op) => {
      if (!op.alive) return;
      const isAlly = op.team === playerSide;
      const spottedByTeam =
        isAlly ||
        (op.lastFiredT > 0 && animT - op.lastFiredT < 1.4) ||
        getSquadOperatives('you').some((al) => al.alive && hasLineOfSight(al.x, al.y, op.x, op.y));
      if (!spottedByTeam) return;

      const ox = rx + op.x * scaleX;
      const oy = ry + op.y * scaleY;
      if (op.id === camOp.id) {
        // Sharp directional player arrow!
        c.save();
        c.translate(ox, oy);
        c.rotate(op.angle);
        c.fillStyle = '#fef08a';
        c.strokeStyle = '#0f172a';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(5.2, 0);
        c.lineTo(-3.4, -3.4);
        c.lineTo(-1.8, 0);
        c.lineTo(-3.4, 3.4);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      } else if (isAlly) {
        // Friendly Teammate: Unmistakable Glowing Emerald-Green / Cyan Dot + Direction Pointer on BOTH CT & T!
        c.save();
        c.translate(ox, oy);
        c.fillStyle = 'rgba(52, 211, 153, 0.36)';
        c.beginPath();
        c.arc(0, 0, 5.4, 0, Math.PI * 2);
        c.fill();
        c.rotate(op.angle);
        c.fillStyle = '#22d3ee';
        c.strokeStyle = '#022c22';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(5.6, 0);
        c.lineTo(1.2, -2.6);
        c.lineTo(1.2, 2.6);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = '#34d399';
        c.strokeStyle = '#ecfdf5';
        c.lineWidth = 1.1;
        c.beginPath();
        c.arc(0, 0, 3.0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.restore();
      } else {
        // Spotted / Firing Opponent: Unmistakable Crimson-Red Dot + Outer Threat Halo + Crisp White Ring!
        c.fillStyle = 'rgba(255, 42, 85, 0.38)';
        c.beginPath();
        c.arc(ox, oy, 5.2, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ff2a55';
        c.strokeStyle = '#ffffff';
        c.lineWidth = 1.1;
        c.beginPath();
        c.arc(ox, oy, 3.1, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
    });

    // Blinking Red-Gold C4 Icon on Radar when planted!
    if (bomb.planted && !bomb.exploded && Math.sin(animT * 14) > -0.25) {
      const bx = rx + bomb.x * scaleX;
      const by = ry + bomb.y * scaleY;
      c.strokeStyle = '#ff2a55';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(bx, by, 6, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = '#fde047';
      c.beginPath();
      c.arc(bx, by, 2.6, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    c.strokeStyle = bomb.planted ? '#fb7185' : playerSide === 'ct' ? 'rgba(56, 189, 248, 0.72)' : 'rgba(251, 191, 36, 0.76)';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(rx, ry, radS, radS, 10);
    c.stroke();

    // B. TOP-CENTER 6-ROUND SCOREBOARD + HALF/SIDE PILL + LIVE CALLOUT!
    const sbW = isSplit ? 242 : 292;
    const sbH = isSplit ? 28 : 34;
    const sbX = (width - sbW) * 0.5;
    const sbY = vpY + pad;

    c.fillStyle = 'rgba(10, 14, 24, 0.84)';
    c.strokeStyle = bomb.planted ? '#fb7185' : playerSide === 'ct' ? 'rgba(56, 189, 248, 0.72)' : 'rgba(245, 158, 11, 0.78)';
    c.lineWidth = 1.8;
    c.beginPath();
    c.roundRect(sbX, sbY, sbW, sbH, 9);
    c.fill();
    c.stroke();

    const yourSideLbl = playerSide === 'ct' ? 'CT' : 'T';
    const evilSideLbl = playerSide === 'ct' ? 'T' : 'CT';

    c.textBaseline = 'middle';
    c.font = `900 ${isSplit ? 11.5 : 13.5}px "Plus Jakarta Sans", sans-serif`;
    c.textAlign = 'left';
    c.fillStyle = playerSide === 'ct' ? '#38bdf8' : '#fbbf24';
    c.fillText(`YOU(${yourSideLbl}) ${blueScore}`, sbX + 10, sbY + sbH * 0.5);

    c.textAlign = 'right';
    c.fillStyle = '#fb7185';
    c.fillText(`${redScore} EVIL(${evilSideLbl})`, sbX + sbW - 10, sbY + sbH * 0.5);

    const timeVal = bomb.planted ? bomb.fuse : roundTime;
    const mins = Math.floor(Math.max(0, timeVal) / 60);
    const secs = Math.floor(Math.max(0, timeVal) % 60);
    const timeStr = bomb.planted ? `💣 ${timeVal.toFixed(1)}s` : `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    c.textAlign = 'center';
    c.fillStyle = bomb.planted ? (Math.sin(animT * 14) > 0 ? '#fef08a' : '#ff2a55') : '#fef08a';
    c.fillText(timeStr, width * 0.5, sbY + sbH * 0.5);

    // Half + Round + Live Callout Pill directly beneath Scoreboard!
    const halfTag = `HALF ${roundNum <= HALF_ROUNDS ? 1 : 2} (${playerSide === 'ct' ? 'CT' : 'T'})`;
    const mpTag = (blueScore === WIN_TARGET - 1 || redScore === WIN_TARGET - 1) ? ' · 🔥 MATCH POINT' : '';
    const calloutTxt = getMapCallout(camOp.x, camOp.y);
    const fullCallout = `${halfTag} · R${roundNum}/${TOTAL_ROUNDS}${mpTag} · ${isSplit || isSpectating ? `${camOp.name.slice(0, 7)} · ` : ''}${calloutTxt}`;
    const locY = sbY + sbH + (isSplit ? 11 : 14);
    c.font = `800 ${isSplit ? 9.5 : 11}px "Plus Jakarta Sans", sans-serif`;
    c.fillStyle = 'rgba(10, 14, 24, 0.76)';
    const pillW = Math.max(isSplit ? 186 : 230, c.measureText(fullCallout).width + 20);
    c.beginPath();
    c.roundRect((width - pillW) * 0.5, locY - 9, pillW, 18, 9);
    c.fill();
    c.fillStyle = playerSide === 'ct' ? '#bae6fd' : '#fde68a';
    c.fillText(fullCallout, width * 0.5, locY);

    // CS 1.6 SPECTATING BANNER
    if (isSpectating && roundPhase === 'live') {
      const specName = camOp.name.slice(0, 10).toUpperCase();
      const specHp = Math.max(0, Math.round(camOp.hp));
      const specTag = camOp.squad === 'evil' ? ' · 💣 C4 CAM' : camOp.id === 'p2' && p2IsAi ? ' · 🤖 AI CLUTCH' : ' · LIVE POV';
      const specTxt = `👁️ SPECTATING ${specName} (${specHp} HP${specTag})`;
      const specY = locY + (isSplit ? 20 : 24);
      c.font = `900 ${isSplit ? 10.5 : 12.5}px "Plus Jakarta Sans", sans-serif`;
      const specW = Math.max(isSplit ? 210 : 280, c.measureText(specTxt).width + 28);
      c.fillStyle = 'rgba(12, 24, 44, 0.88)';
      c.strokeStyle = Math.sin(animT * 6) > 0 ? '#38bdf8' : '#facc15';
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect((width - specW) * 0.5, specY - 11, specW, 22, 11);
      c.fill();
      c.stroke();
      c.fillStyle = '#e0f2fe';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(specTxt, width * 0.5, specY);
    }

    // C. TOP-RIGHT KILL FEED
    if (!isSplit || slotIdx === 0) {
      c.textAlign = 'right';
      c.font = `800 ${isSplit ? 10 : 11.5}px "Plus Jakarta Sans", sans-serif`;
      killFeed.forEach((kf, idx) => {
        const ky = vpY + pad + 12 + idx * (isSplit ? 16 : 21);
        const txt = `${kf.killer} [${kf.weapon}${kf.hs ? ' 💥' : ''}] ${kf.victim}`;
        const tw = Math.min(248, c.measureText(txt).width + 16);
        c.save();
        c.globalAlpha = clamp(kf.life, 0, 0.92);
        c.fillStyle = 'rgba(10, 12, 22, 0.78)';
        c.beginPath();
        c.roundRect(width - pad - tw, ky - 9, tw, 18, 6);
        c.fill();
        c.fillStyle = kf.squad === 'you' ? '#6ee7b7' : '#fda4af';
        c.fillText(txt, width - pad - 8, ky);
        c.restore();
      });
    }

    // D. BOTTOM-LEFT INDIVIDUAL HP BAR (100 MAX) + COMPACT TEAMMATE STATUS PILL!
    const ownHp = Math.max(0, Math.round(camOp.hp));
    const ownMax = Math.max(1, camOp.maxHp);
    const ownRatio = clamp(ownHp / ownMax, 0, 1);
    const mate = camOp.id === 'p1' ? p2 : p1;

    const hpW = isSplit ? 176 : 226;
    const hpH = isSplit ? 34 : 44;
    const hpX = pad;
    const hpY = vpY + vpH - hpH - pad;

    const matePillH = isSplit ? 18 : 22;
    const matePillY = hpY - matePillH - 5;
    const mateAction =
      mate.id === 'p2' && mate.alive
        ? p2IsAi
          ? ` · ${mate.aiStatus || 'Patrolling'}`
          : ' · Live P2'
        : mate.alive
        ? ` · ${shortCalloutLabel(mate.x, mate.y)}`
        : '';
    const mateTxt = mate.alive
      ? `★ ALLY ${mate.name.slice(0, 7)} (${mate.side}): ${Math.max(0, Math.round(mate.hp))} HP${mateAction}`
      : `💀 ALLY ${mate.name.slice(0, 8)}: Down`;
    c.font = `800 ${isSplit ? 9.5 : 11}px "Plus Jakarta Sans", sans-serif`;
    const matePillW = Math.min(isSplit ? 275 : 340, Math.max(hpW, c.measureText(mateTxt).width + 18));
    const mateEngaging = mate.alive && mate.id === 'p2' && /Engaging|Defusing|Planting|Clutch/i.test(mate.aiStatus || '');
    c.fillStyle = !mate.alive
      ? 'rgba(34, 12, 20, 0.84)'
      : mateEngaging
      ? 'rgba(6, 52, 42, 0.9)'
      : 'rgba(6, 36, 32, 0.84)';
    c.strokeStyle = !mate.alive
      ? 'rgba(251, 113, 133, 0.78)'
      : mateEngaging
      ? '#22d3ee'
      : 'rgba(52, 211, 153, 0.78)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.roundRect(hpX, matePillY, matePillW, matePillH, 7);
    c.fill();
    c.stroke();
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = !mate.alive ? '#fda4af' : mateEngaging ? '#a5f3fc' : '#a7f3d0';
    c.fillText(mateTxt, hpX + 9, matePillY + matePillH * 0.5);

    c.fillStyle = 'rgba(10, 14, 24, 0.82)';
    c.strokeStyle = ownHp > 50 ? (playerSide === 'ct' ? 'rgba(56, 189, 248, 0.68)' : 'rgba(245, 158, 11, 0.72)') : ownHp > 25 ? '#facc15' : '#fb7185';
    c.lineWidth = 1.6;
    c.beginPath();
    c.roundRect(hpX, hpY, hpW, hpH, 9);
    c.fill();
    c.stroke();

    drawCuteHeart(c, hpX + 18, hpY + hpH * 0.5, isSplit ? 10 : 12, ownHp > 40 ? (playerSide === 'ct' ? '#38bdf8' : '#fbbf24') : '#fb7185', '#ffffff', true);
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = ownHp > 40 ? '#e0f2fe' : '#fecdd3';
    c.font = `900 ${isSplit ? 13 : 16}px "Plus Jakarta Sans", sans-serif`;
    c.fillText(`${ownHp}`, hpX + 34, hpY + (isSplit ? 12 : 15));

    c.font = `700 ${isSplit ? 9 : 10.5}px "Plus Jakarta Sans", sans-serif`;
    c.fillStyle = '#94a3b8';
    c.fillText(isSpectating ? `HP · ${camOp.name.slice(0, 8)}` : `HP / ${ownMax}`, hpX + 74, hpY + (isSplit ? 12 : 15));

    const barX = hpX + 34;
    const barY = hpY + (isSplit ? 23 : 29);
    const barW = hpW - 44;
    c.fillStyle = 'rgba(255,255,255,0.14)';
    c.beginPath();
    c.roundRect(barX, barY, barW, 6, 3);
    c.fill();
    c.fillStyle = ownHp > 55 ? '#34d399' : ownHp > 25 ? '#facc15' : '#fb7185';
    c.beginPath();
    c.roundRect(barX, barY, barW * ownRatio, 6, 3);
    c.fill();

    // E. BOTTOM-RIGHT WEAPON, AMMO, HE & C4/KIT BADGE!
    const amW = isSplit ? 174 : 218;
    const amH = isSplit ? 34 : 44;
    const amX = width - amW - pad;
    const amY = vpY + vpH - amH - pad;
    c.fillStyle = 'rgba(10, 14, 24, 0.8)';
    c.strokeStyle = wep.accent;
    c.lineWidth = 1.6;
    c.beginPath();
    c.roundRect(amX, amY, amW, amH, 9);
    c.fill();
    c.stroke();

    c.textAlign = 'left';
    c.font = `900 ${isSplit ? 11 : 13}px "Plus Jakarta Sans", sans-serif`;
    c.fillStyle = wep.accent;
    c.fillText(wep.name, amX + 10, amY + (isSplit ? 11 : 14));

    c.textAlign = 'right';
    c.font = `900 ${isSplit ? 13 : 16}px "Plus Jakarta Sans", sans-serif`;
    c.fillStyle = st.ammo <= Math.ceil(wep.mag * 0.25) ? '#fb7185' : '#fef08a';
    c.fillText(camOp.reloadT > 0 ? 'RELOAD…' : `${st.ammo} | ${st.reserve}`, amX + amW - 10, amY + (isSplit ? 12 : 15));

    const gearBadge = camOp.team === 't' ? (bomb.planted ? '🔥 C4 ARMED' : '💣 C4 READY') : '🔧 KIT';
    c.textAlign = 'left';
    c.font = `700 ${isSplit ? 9 : 10}px "Plus Jakarta Sans", sans-serif`;
    c.fillStyle = '#cbd5e1';
    c.fillText(`💣 HE ×${camOp.heCount} · ${gearBadge}`, amX + 10, amY + (isSplit ? 25 : 32));

    if (camOp.reloadT > 0) {
      const rp = clamp(1 - camOp.reloadT / wep.reloadTime, 0, 1);
      c.fillStyle = 'rgba(10, 14, 24, 0.85)';
      c.beginPath();
      c.roundRect(width * 0.5 - 64, vpY + vpH * 0.5 + 24, 128, 12, 6);
      c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath();
      c.roundRect(width * 0.5 - 62, vpY + vpH * 0.5 + 26, 124 * rp, 8, 4);
      c.fill();
    }

    // F. CONTEXTUAL C4 DEFUSE (CT SIDE) OR C4 PLANT (T SIDE) PROMPT & PROGRESS BAR!
    if (bomb.planted && !bomb.defused && !bomb.exploded) {
      const distBomb = Math.hypot(bomb.x - camOp.x, bomb.y - camOp.y);
      if (bomb.defuseProgress > 0.02 && (camOp.team === 'ct' || bomb.defuserId)) {
        const dp = clamp(bomb.defuseProgress / DEFUSE_DURATION, 0, 1);
        const bw = isSplit ? 200 : 260;
        const bx = (width - bw) * 0.5;
        const by = vpY + vpH - (isSplit ? 62 : 90);
        const enemyDefusing = playerSide === 't';
        c.fillStyle = enemyDefusing ? 'rgba(56, 12, 20, 0.92)' : 'rgba(8, 28, 48, 0.9)';
        c.strokeStyle = enemyDefusing ? '#fb7185' : '#38bdf8';
        c.lineWidth = 2;
        c.beginPath();
        c.roundRect(bx, by, bw, 26, 8);
        c.fill();
        c.stroke();
        c.fillStyle = enemyDefusing ? '#ef4444' : '#38bdf8';
        c.beginPath();
        c.roundRect(bx + 3, by + 3, (bw - 6) * dp, 20, 6);
        c.fill();
        c.textAlign = 'center';
        c.fillStyle = '#ffffff';
        c.font = '900 12px "Plus Jakarta Sans", sans-serif';
        c.fillText(enemyDefusing ? `⚠️ CT DEFUSING C4… ${Math.round(dp * 100)}%` : `🔧 DEFUSING C4… ${Math.round(dp * 100)}%`, width * 0.5, by + 13);
      } else if (camOp.team === 'ct' && distBomb < 2.35 && !isSpectating) {
        drawOutlinedCallout(
          c,
          '🔧 HOLD [E / X / DEFUSE] TO DEFUSE C4!',
          width * 0.5,
          vpY + vpH - (isSplit ? 54 : 84),
          '#38bdf8',
          isSplit ? 12 : 14,
          1,
          0.95
        );
      }
    } else if (!bomb.planted && !bomb.exploded && !bomb.defused && camOp.team === 't') {
      const inSite = getSiteAt(camOp.x, camOp.y);
      if (bomb.plantProgress > 0.02 && (bomb.planterId === camOp.id || camOp.squad === 'you')) {
        const pp = clamp(bomb.plantProgress / PLANT_DURATION, 0, 1);
        const bw = isSplit ? 210 : 270;
        const bx = (width - bw) * 0.5;
        const by = vpY + vpH - (isSplit ? 62 : 90);
        c.fillStyle = 'rgba(44, 20, 6, 0.92)';
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 2;
        c.beginPath();
        c.roundRect(bx, by, bw, 26, 8);
        c.fill();
        c.stroke();
        c.fillStyle = '#f59e0b';
        c.beginPath();
        c.roundRect(bx + 3, by + 3, (bw - 6) * pp, 20, 6);
        c.fill();
        c.textAlign = 'center';
        c.fillStyle = '#ffffff';
        c.font = '900 12px "Plus Jakarta Sans", sans-serif';
        c.fillText(`💣 PLANTING C4 (${bomb.plantSite || inSite?.id || 'SITE'})… ${Math.round(pp * 100)}%`, width * 0.5, by + 13);
      } else if (inSite && !isSpectating) {
        drawOutlinedCallout(
          c,
          `💣 [E / X] PLANT C4 (3.0s) AT ${inSite.label}!`,
          width * 0.5,
          vpY + vpH - (isSplit ? 54 : 84),
          '#fde047',
          isSplit ? 12 : 14.5,
          1,
          0.98
        );
      }
    }
  }

  // =========================================================================
  // 16. PLAYER INPUT APPLICATION (PC + XBOX + PHONE TOUCH — CT DEFUSE & T PLANT!)
  // =========================================================================
  function updateHumanOperative(op, slotIdx, dt, pad, useKeysP1, useKeysP2, useTouch) {
    if (!op.alive || roundPhase !== 'live') return;

    const wep = WEAPONS[op.weaponIdx];
    const moveSpd = (op.scoped ? 2.2 : 4.25) * (wep.id === 'awp' ? 0.92 : 1.0);
    const inPlantSite = op.team === 't' && !bomb.planted && !bomb.exploded && !bomb.defused ? getSiteAt(op.x, op.y) : null;
    const nearDefuseBomb =
      op.team === 'ct' && bomb.planted && !bomb.defused && !bomb.exploded && Math.hypot(bomb.x - op.x, bomb.y - op.y) < 2.3;

    let forward = 0;
    let strafe = 0;
    let turnRate = 0;
    let pitchRate = 0;
    let wantsFire = false;
    let wantsScope = false;
    let wantsObjective = false;

    if (useKeysP1) {
      if (keys['w']) forward += 1;
      if (keys['s']) forward -= 1;
      if (keys['d']) strafe += 1;
      if (keys['a']) strafe -= 1;
      if (keys['q'] || (!useSplitScreenNow && keys['ArrowLeft'])) turnRate -= 2.45;
      if (keys['e'] && !nearDefuseBomb && !inPlantSite) turnRate += 2.45;
      if (!useSplitScreenNow && keys['ArrowRight']) turnRate += 2.45;
      if (keys['e']) wantsObjective = true;
      if ((mouseState.down || keys['f']) && wep.auto) wantsFire = true;
      if (mouseState.rightDown || keys['ShiftLeft']) wantsScope = true;
    }

    if (useKeysP2) {
      if (keys['ArrowUp']) forward += 1;
      if (keys['ArrowDown']) forward -= 1;
      if (keys['ArrowLeft']) turnRate -= 2.55;
      if (keys['ArrowRight']) turnRate += 2.55;
      if (keys['Enter'] || keys['/']) wantsFire = true;
      if (keys['.']) wantsScope = true;
      if (keys['Backspace'] || keys['0']) wantsObjective = true;
    }

    if (useTouch) {
      forward -= touchState.moveY;
      strafe += touchState.moveX;
      if (touchState.fireHeld && wep.auto) wantsFire = true;
      if (touchState.scopeToggled) wantsScope = true;
      if (touchState.actionHeld || touchState.actionLatched) wantsObjective = true;
    }

    if (pad && pad.connected) {
      if (Math.abs(pad.ly) > 0.08) forward -= pad.ly;
      if (Math.abs(pad.lx) > 0.08) strafe += pad.lx;
      const aimSens = op.scoped ? 1.45 : 2.85;
      if (Math.abs(pad.rx) > 0.08) turnRate += pad.rx * aimSens;
      if (Math.abs(pad.ry) > 0.08) pitchRate -= pad.ry * aimSens * 0.42;

      const rtDown = Boolean(pad.rt || pad.rtVal > 0.3);
      if (rtDown) {
        if (wep.auto || !op.prevRt) wantsFire = true;
      }
      op.prevRt = rtDown;
      if (pad.lt || pad.ltVal > 0.32) wantsScope = true;
      if (pad.x) wantsObjective = true;
    } else {
      op.prevRt = false;
    }

    if (useTouch) {
      op.scoped = Boolean(touchState.scopeToggled || (pad && (pad.lt || pad.ltVal > 0.32)));
    } else {
      op.scoped = Boolean(wantsScope);
    }

    op.angle = wrapAngle(op.angle + turnRate * dt);
    op.pitch = clamp(op.pitch + pitchRate * dt, -0.36, 0.36);

    // Objective states: Defuse on CT side, Plant C4 on T side!
    op.defusing = Boolean(wantsObjective && nearDefuseBomb);
    op.planting = Boolean(wantsObjective && inPlantSite && !wantsFire);

    const mag = Math.hypot(forward, strafe);
    if (mag > 0.05 && !op.planting) {
      const nf = mag > 1 ? forward / mag : forward;
      const ns = mag > 1 ? strafe / mag : strafe;
      const cosA = Math.cos(op.angle);
      const sinA = Math.sin(op.angle);
      const vx = (cosA * nf - sinA * ns) * moveSpd;
      const vy = (sinA * nf + cosA * ns) * moveSpd;
      tryMoveOperative(op, vx, vy, dt);
      op.speedMag = Math.hypot(vx, vy);
    } else {
      op.speedMag = 0;
    }

    if (wantsFire && !op.defusing && !op.planting) {
      fireWeapon(op, 1.0);
    }
  }

  // =========================================================================
  // 17. MAIN 60FPS GAME LOOP (ERROR-GUARDED + 6-ROUND CT->HALFTIME->T FLOW!)
  // =========================================================================
  startRound(1);

  function frame(ts) {
    if (finished) return;
    try {
      const dt = safeFrameDt(ts, lastTs, 0.04) * getAssistSpeedMult();
      lastTs = ts;

      const pad0 = gamepad.getLivePad(0);
      const pad1 = gamepad.getLivePad(1);
      const ctrl = getP2ControlState(pad1);
      const p2IsAi = isP2AiControlled(ctrl);
      const isSplitScreen = ctrl.useSplitScreen;
      p2IsHumanActive = ctrl.p2IsHuman;
      useSplitScreenNow = isSplitScreen;

      if (!paused) {
        animT += dt;

        if (roundPhase === 'intro') {
          phaseTimer -= dt;
          if (phaseTimer <= 0) {
            roundPhase = 'live';
          }
        } else if (roundPhase === 'round_end') {
          phaseTimer -= dt;
          if (phaseTimer <= 0) {
            if (roundNum === HALF_ROUNDS) {
              // Iconic CS Halftime Side Switch after Round 3!
              roundPhase = 'halftime';
              phaseTimer = 3.2;
              bannerTitle = '🔄 HALFTIME — SWITCHING SIDES!';
              bannerSub = secondHalfSide === 't'
                ? `ROUNDS 4–6: YOU ARE TERRORISTS (Tan/Red)! PLANT C4 & SHOOT BLUE CT SWAT! · ${blueScore}–${redScore}`
                : `ROUNDS 4–6: YOU ARE COUNTER-TERRORISTS (Blue SWAT)! DEFEND A & B FROM TERRORISTS! · ${blueScore}–${redScore}`;
              bannerCol = secondHalfSide === 't' ? '#f59e0b' : '#38bdf8';
              audio.playArcadeFoley('victory_fanfare');
              screenAuraFlash('gold');
              d2Hype.tactical('fps_halftime', { detail: secondHalfSide === 't' ? 'T-Side — push A or B and plant C4!' : 'CT-Side — hold A and B sites!', cooldownMs: 10000 });
            } else {
              startRound(roundNum + 1);
              if (blueScore === WIN_TARGET - 1 || redScore === WIN_TARGET - 1) {
                d2Hype.tactical('fps_match_point', { cooldownMs: 15000 });
              }
            }
          }
        } else if (roundPhase === 'halftime') {
          phaseTimer -= dt;
          if (phaseTimer <= 0) {
            startRound(HALF_ROUNDS + 1);
          }
        } else if (roundPhase === 'match_end') {
          phaseTimer -= dt;
          if (phaseTimer <= 0) {
            finish();
            return;
          }
        } else if (roundPhase === 'live') {
          // 1. Update P1 Human Controls & Shared Team Sighting
          updateHumanOperative(p1, 0, dt, pad0, !isTouchDevice, false, isTouchDevice);
          if (p1.alive) {
            getSquadOperatives('evil').forEach((foe) => {
              if (!foe.alive) return;
              const d = Math.hypot(foe.x - p1.x, foe.y - p1.y);
              if (d < 25.0 && hasLineOfSight(p1.x, p1.y, foe.x, foe.y)) {
                foe.lastSpottedT = animT;
                foe.lastSpottedX = foe.x;
                foe.lastSpottedY = foe.y;
              }
            });
          }

          // 2. Update P2 (Local Split-Screen Human, Remote Phone 2, OR Adaptive Dual-Side Smart AI!)
          if (ctrl.p2IsLocalHuman) {
            p2.aiStatus = 'Human P2';
            updateHumanOperative(p2, 1, dt, pad1, false, true, false);
          } else if (ctrl.remotePhoneActive) {
            p2.aiStatus = 'Phone 2';
            if (p2.alive) {
              const p2Spd = 3.6;
              const fwd = -ctrl.seat2.ly;
              const rot = ctrl.seat2.lx * 2.4;
              p2.angle = wrapAngle(p2.angle + rot * dt);
              tryMoveOperative(p2, Math.cos(p2.angle) * fwd * p2Spd, Math.sin(p2.angle) * fwd * p2Spd, dt);
              p2.speedMag = Math.abs(fwd) * p2Spd;
              p2.defusing = Boolean(
                p2.team === 'ct' &&
                  bomb.planted &&
                  !bomb.defused &&
                  !bomb.exploded &&
                  Math.abs(fwd) < 0.15 &&
                  Math.hypot(bomb.x - p2.x, bomb.y - p2.y) < 2.25
              );
              p2.planting = Boolean(
                p2.team === 't' && !bomb.planted && !bomb.exploded && Math.abs(fwd) < 0.15 && Boolean(getSiteAt(p2.x, p2.y))
              );
            }
          } else if (p2IsAi) {
            if (p2.team === 'ct') updateCtSideAi(p2, dt);
            else updateTSideAi(p2, dt);
          }

          // 2b. Update any Extra Party Allies (3v3..6v6)
          getSquadOperatives('you').slice(2).forEach((allyOp) => {
            if (allyOp.team === 'ct') updateCtSideAi(allyOp, dt);
            else updateTSideAi(allyOp, dt);
          });

          // 3. Update Rival AI Operatives (T Attackers in Rounds 1–3, CT Defenders/Retakers in Rounds 4–6!)
          getSquadOperatives('evil').forEach((foeOp) => {
            if (foeOp.team === 't') updateTSideAi(foeOp, dt);
            else updateCtSideAi(foeOp, dt);
          });

          // 4. Per-Operative Terrain Elevation, Cooldowns, Reloads, Recoil & Jump Physics
          operatives.forEach((op) => {
            op.z = getElevationAt(op.x, op.y);
            if (op.fireCd > 0) op.fireCd = Math.max(0, op.fireCd - dt);
            if (op.muzzleT > 0) op.muzzleT = Math.max(0, op.muzzleT - dt);
            if (op.hurtT > 0) op.hurtT = Math.max(0, op.hurtT - dt);
            op.recoil = Math.max(0, op.recoil - dt * 5.2);
            op.bloom = Math.max(0, op.bloom - dt * 0.24);
            if (animT - op.lastFiredT > 0.21 && op.sprayCount > 0) {
              op.sprayCount = Math.max(0, op.sprayCount - dt * 16);
            }
            if (op.speedMag > 0.15) op.bobPhase += dt * (1 + op.speedMag * 0.2);

            if (op.jumpZ > 0 || op.jumpVz > 0) {
              op.jumpZ += op.jumpVz * dt;
              op.jumpVz -= 10.5 * dt;
              if (op.jumpZ <= 0) {
                op.jumpZ = 0;
                op.jumpVz = 0;
              }
            }

            if (op.reloadT > 0) {
              op.reloadT -= dt;
              if (op.reloadT <= 0) {
                op.reloadT = 0;
                const wep = WEAPONS[op.weaponIdx];
                const st = op.arsenal[op.weaponIdx];
                const need = wep.mag - st.ammo;
                const take = Math.min(need, st.reserve);
                st.ammo += take;
                st.reserve -= take;
              }
            }
          });

          // 5. Update Flying 3D HE Frag Grenades & Explosions
          for (let gi = grenades.length - 1; gi >= 0; gi--) {
            const gr = grenades[gi];
            gr.fuse -= dt;
            const nx = gr.x + gr.vx * dt;
            const ny = gr.y + gr.vy * dt;
            if (isWallAt(nx, gr.y)) gr.vx *= -0.55;
            else gr.x = nx;
            if (isWallAt(gr.x, ny)) gr.vy *= -0.55;
            else gr.y = ny;

            gr.z += gr.vz * dt;
            gr.vz -= 9.5 * dt;
            const grFloorZ = getElevationAt(gr.x, gr.y) + 0.12;
            if (gr.z < grFloorZ) {
              gr.z = grFloorZ;
              gr.vz = Math.abs(gr.vz) * 0.42;
              gr.vx *= 0.72;
              gr.vy *= 0.72;
            }

            const nearFoe = operatives.some(
              (op) => op.alive && op.squad !== gr.squad && Math.hypot(op.x - gr.x, op.y - gr.y) < 1.05 && gr.fuse < 1.15
            );
            if (gr.fuse <= 0 || nearFoe) {
              explosions.push({ x: gr.x, y: gr.y, z: getElevationAt(gr.x, gr.y), r: 2.8, life: 0.55, maxLife: 0.55, col: '#fb923c' });
              audio.playArcadeFoley('bomb_boom');
              screenPunch();
              const ownerOp = operatives.find((o) => o.id === gr.ownerId) || p1;
              operatives.forEach((op) => {
                if (!op.alive || op.squad === gr.squad) return;
                const d = Math.hypot(op.x - gr.x, op.y - gr.y);
                if (d < 3.0) {
                  const splash = Math.round(108 * (1 - d / 3.3));
                  damageOperative(op, splash, ownerOp, { weaponShort: 'HE', headshot: false });
                }
              });
              grenades.splice(gi, 1);
            }
          }

          // 6. C4 Bomb Planting (T Side: 3.0s w/ Keypad Beeps!) & Fuse/Defuse (CT Side!)
          if (bomb.planted && !bomb.defused && !bomb.exploded) {
            bomb.fuse -= dt;
            const tickInterval = bomb.fuse < 5 ? 0.22 : bomb.fuse < 12 ? 0.45 : 0.85;
            bomb.tickAccum += dt;
            if (bomb.tickAccum >= tickInterval) {
              bomb.tickAccum = 0;
              try {
                if (typeof audio.playTone === 'function') {
                  audio.playTone(1520, 0.065, 'square', 0.13, 0, 3200);
                } else {
                  audio.playClick();
                }
              } catch {}
            }

            const activeDefuser = operatives.find((c) => c.alive && c.team === 'ct' && c.defusing);
            if (activeDefuser) {
              bomb.defuserId = activeDefuser.id;
              bomb.defuseProgress += dt;
              if (bomb.defuseProgress >= DEFUSE_DURATION) {
                bomb.defused = true;
                if (activeDefuser.squad === 'you') {
                  totalDefuses += 1;
                  try { d2Hype.tactical('fps_defuse_win', { detail: activeDefuser.name, cooldownMs: 6000 }); } catch {}
                }
                endRound('ct', 'Bomb Has Been Defused!', `${activeDefuser.name} clutched the C4 defusal!`);
              }
            } else {
              bomb.defuserId = null;
              bomb.defuseProgress = Math.max(0, bomb.defuseProgress - dt * 1.4);
            }

            if (bomb.fuse <= 0 && !bomb.defused) {
              bomb.exploded = true;
              explosions.push({ x: bomb.x, y: bomb.y, z: bomb.z, r: 5.0, life: 0.9, maxLife: 0.9, col: '#ef4444' });
              audio.playArcadeFoley('bomb_boom');
              screenPunch();
              endRound('t', `C4 Detonated at Site ${bomb.site}!`, 'The bombsite went up in smoke!');
            }
          } else {
            // Check active T-side Bomb Planting!
            const activePlanter = operatives.find((tOp) => tOp.alive && tOp.team === 't' && tOp.planting && getSiteAt(tOp.x, tOp.y));
            if (activePlanter) {
              const site = getSiteAt(activePlanter.x, activePlanter.y);
              if (bomb.planterId !== activePlanter.id) {
                bomb.planterId = activePlanter.id;
                bomb.plantProgress = 0;
                bomb.plantBeepAccum = 0;
              }
              bomb.plantSite = site.id;
              const reqDur = activePlanter.squad === 'you' ? PLANT_DURATION : 2.1;
              bomb.plantProgress += dt;
              bomb.plantBeepAccum += dt;
              if (bomb.plantBeepAccum >= 0.42) {
                bomb.plantBeepAccum = 0;
                playKeypadBeep(Math.floor(bomb.plantProgress * 3));
              }
              if (bomb.plantProgress >= reqDur) {
                completeBombPlant(activePlanter, site);
              }
            } else {
              bomb.planterId = null;
              bomb.plantSite = null;
              bomb.plantProgress = Math.max(0, bomb.plantProgress - dt * 2.4);
            }

            // Standard Round Timer (if time expires without C4 plant -> CTs win!)
            roundTime -= dt;
            if (roundTime <= 0) {
              roundTime = 0;
              endRound('ct', 'Round Time Expired!', 'CTs successfully defended both sites!');
            }
          }
        }

        // Decay FX timers
        killFeed = killFeed.filter((kf) => {
          kf.life -= dt;
          return kf.life > 0;
        });
        callouts = callouts.filter((co) => {
          co.life -= dt;
          return co.life > 0.02;
        });
        tracers = tracers.filter((tr) => {
          tr.life -= dt;
          return tr.life > 0;
        });
        explosions = explosions.filter((ex) => {
          ex.life -= dt;
          return ex.life > 0;
        });
        for (let s = 0; s < 2; s++) {
          if (hitMarkers[s].life > 0) hitMarkers[s].life = Math.max(0, hitMarkers[s].life - dt);
          if (hurtArcs[s].life > 0) hurtArcs[s].life = Math.max(0, hurtArcs[s].life - dt);
          if (hurtFlash[s] > 0) hurtFlash[s] = Math.max(0, hurtFlash[s] - dt * 2.2);
        }
      }

      // =====================================================================
      // RENDER 3D SCENE (FULLSCREEN SOLO OR AUTO 2P SPLIT-SCREEN + SPECTATOR!)
      // =====================================================================
      const fallbackLiveOp =
        getSquadOperatives('you').find((o) => o.id !== 'p1' && o.alive) ||
        getSquadOperatives('evil').find((o) => o.alive) ||
        p1;
      const p1Spectating = Boolean(!p1.alive && fallbackLiveOp.id !== 'p1');
      const p2FallbackOp =
        getSquadOperatives('you').find((o) => o.id !== 'p2' && o.alive) ||
        getSquadOperatives('evil').find((o) => o.alive) ||
        p2;
      const p2Spectating = Boolean(!p2.alive && p2FallbackOp.id !== 'p2');
      const activeCamOp = p1Spectating ? fallbackLiveOp : p1;
      const activeCamP2 = p2Spectating ? p2FallbackOp : p2;

      if (isSplitScreen) {
        render3dViewport(activeCamOp, 0, SPLIT_H, 0, true, { isSpectating: p1Spectating, p2IsAi });
        ctx.fillStyle = '#facc15';
        ctx.fillRect(0, SPLIT_H, W, SPLIT_DIV);
        render3dViewport(activeCamP2, SPLIT_H + SPLIT_DIV, SPLIT_H, 1, true, { isSpectating: p2Spectating, p2IsAi });
      } else {
        render3dViewport(activeCamOp, 0, H, 0, false, { isSpectating: p1Spectating, p2IsAi });
      }

      // Center Round Intro / Halftime Side Switch / Win / Match End Banner
      if (roundPhase !== 'live') {
        ctx.save();
        const bw = roundPhase === 'halftime' ? 620 : 580;
        const bh = roundPhase === 'halftime' ? 108 : 96;
        const bx = (W - bw) * 0.5;
        const by = (H - bh) * 0.5;
        ctx.fillStyle = 'rgba(8, 12, 24, 0.9)';
        ctx.strokeStyle = bannerCol;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 16);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${roundPhase === 'halftime' ? 24 : 25}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = bannerCol;
        ctx.fillText(bannerTitle, W * 0.5, by + (roundPhase === 'halftime' ? 38 : 35));
        ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(bannerSub, W * 0.5, by + (roundPhase === 'halftime' ? 74 : 68));
        ctx.restore();
      }

      if (paused) {
        drawCanvasOverlayMessage(ctx, W, H, {
          title: '⏸ DE_DUST2 PAUSED',
          subtitle: '[P / Start / Esc] Resume · Click Canvas for Mouse Lock',
          accent: '#facc15'
        });
      }

      // Sync lightweight DOM HUD pills & Mobile Touch Button labels ONLY when changed!
      const camWep = WEAPONS[activeCamOp.weaponIdx];
      const camSt = activeCamOp.arsenal[activeCamOp.weaponIdx];
      const p1HpInt = p1.alive ? Math.max(0, Math.round(p1.hp)) : 0;
      const p2HpInt = p2.alive ? Math.max(0, Math.round(p2.hp)) : 0;
      const locNow = `${p1Spectating ? '👁️ ' : ''}${getMapCallout(activeCamOp.x, activeCamOp.y)}`;
      const p2StatusNow = p2.alive ? (p2IsAi ? p2.aiStatus || 'Patrolling' : ctrl.remotePhoneActive ? 'Phone 2' : 'Human P2') : 'Down';
      const seatTxt =
        ctrl.localKeyActive && !ctrl.pad1Connected
          ? `⌨️ P2: ${partnerLabel} (Local 2P Split)`
          : p2IsAi
          ? `🤖 P2: ${partnerLabel} AI (${Math.round(aiProf.mmr)} MMR · Active!)`
          : getActiveP2SeatBadge(aiProf.mmr);

      const showMobDefuse = Boolean(
        p1.alive && p1.team === 'ct' && bomb.planted && !bomb.defused && !bomb.exploded && Math.hypot(bomb.x - p1.x, bomb.y - p1.y) < 2.6
      );
      const mobPlantSite = p1.alive && p1.team === 't' && !bomb.planted && !bomb.exploded && !bomb.defused ? getSiteAt(p1.x, p1.y) : null;
      const showMobPlant = Boolean(mobPlantSite);
      const showMobAction = showMobDefuse || showMobPlant;
      if (!showMobAction && touchState.actionLatched) touchState.actionLatched = false;
      const isActionActiveUi = Boolean(showMobAction && (touchState.actionHeld || touchState.actionLatched));
      const sideBadgeTxt = `HALF ${roundNum <= HALF_ROUNDS ? 1 : 2} (${playerSide === 'ct' ? 'CT' : 'T'})`;

      const hudSig = `${sideBadgeTxt}|${p2.side}|${roundNum}|${blueScore}|${redScore}|${p1.alive}|${p1HpInt}|${p2.alive}|${p2HpInt}|${p2StatusNow}|${activeCamOp.id}|${activeCamOp.weaponIdx}|${camSt.ammo}|${camSt.reserve}|${p1.heCount}|${p1.scoped}|${locNow}|${totalKills}|${totalHeadshots}|${isSplitScreen}|${showMobDefuse}|${showMobPlant}|${isActionActiveUi}|${seatTxt}`;

      if (hudSig !== lastHudSig) {
        lastHudSig = hudSig;
        if (sideBadgeEl) {
          sideBadgeEl.textContent = sideBadgeTxt;
          sideBadgeEl.style.color = playerSide === 'ct' ? '#38bdf8' : '#fbbf24';
        }
        if (roundEl) roundEl.textContent = String(roundNum);
        if (youScoreEl) {
          youScoreEl.textContent = String(blueScore);
          youScoreEl.style.color = playerSide === 'ct' ? '#38bdf8' : '#fbbf24';
        }
        if (evilScoreEl) evilScoreEl.textContent = String(redScore);
        if (hpEl) {
          hpEl.textContent = p1.alive ? String(p1HpInt) : '💀 Down';
          hpEl.style.color = !p1.alive ? '#fb7185' : p1HpInt > 55 ? '#9cf5d2' : p1HpInt > 25 ? '#facc15' : '#fb7185';
        }
        if (matePillEl) {
          if (p2.alive) {
            const p2Col = p2HpInt > 55 ? '#34d399' : p2HpInt > 25 ? '#22d3ee' : '#fb7185';
            const stCol = /Engaging|Defusing|Planting|Clutch/i.test(p2StatusNow) ? '#67e8f9' : '#cbd5e1';
            matePillEl.innerHTML = `<span style="color:#34d399;">★ ALLY</span> ${esc(partnerLabel)} (${esc(p2.side)}): <strong style="color:${p2Col};">${p2HpInt} HP</strong> · <span style="color:${stCol};">${esc(p2StatusNow)}</span>`;
          } else {
            matePillEl.innerHTML = `💀 ${esc(partnerLabel)} (${esc(p2.side)}): <strong style="color:#fb7185;">Down</strong>`;
          }
        }
        if (wepEl) wepEl.textContent = camWep.name;
        if (ammoEl) ammoEl.textContent = `${camSt.ammo}/${camSt.reserve}`;
        if (locEl) locEl.textContent = locNow;
        if (killsEl) killsEl.textContent = String(totalKills);
        if (hsEl) hsEl.textContent = String(totalHeadshots);
        if (seatEl) seatEl.textContent = seatTxt;
        if (splitBtn) splitBtn.classList.toggle('btn-gold', isSplitScreen);
        wepBtns.forEach((b, idx) => {
          b.classList.toggle('btn-gold', idx === p1.weaponIdx);
          b.classList.toggle('btn-ghost', idx !== p1.weaponIdx);
        });
        if (touchHudEl) {
          const p1Wep = WEAPONS[p1.weaponIdx];
          const swapLbl = touchHudEl.querySelector('[data-d2-swap-lbl]');
          const heLbl = touchHudEl.querySelector('[data-d2-he-lbl]');
          const scBtn = touchHudEl.querySelector('[data-d2-btn="scope"]');
          const actBtn = touchHudEl.querySelector('[data-d2-btn="defuse"]');
          if (swapLbl) swapLbl.textContent = p1Wep.short;
          if (heLbl) heLbl.textContent = `HE×${p1.heCount}`;
          if (scBtn) scBtn.style.borderColor = p1.scoped ? '#fde047' : 'rgba(56,189,248,0.85)';
          if (actBtn) {
            actBtn.style.display = showMobAction ? 'block' : 'none';
            if (showMobPlant) {
              actBtn.textContent = isActionActiveUi ? '💣 PLANTING…' : '💣 PLANT C4';
              actBtn.style.borderColor = isActionActiveUi ? '#fde047' : '#f59e0b';
              actBtn.style.background = isActionActiveUi ? 'rgba(146, 64, 14, 0.94)' : 'rgba(69, 26, 3, 0.92)';
              actBtn.style.color = '#fef3c7';
            } else {
              actBtn.textContent = isActionActiveUi ? '🔧 DEFUSING…' : '🔧 TAP DEFUSE';
              actBtn.style.borderColor = isActionActiveUi ? '#4ade80' : '#38bdf8';
              actBtn.style.background = isActionActiveUi ? 'rgba(20, 83, 45, 0.94)' : 'rgba(8, 47, 73, 0.92)';
              actBtn.style.color = '#e0f2fe';
            }
          }
        }
      }
    } catch (err) {
      console.error('[Dust2 3D]', err);
    }

    if (!finished) {
      raf = requestAnimationFrame(frame);
    }
  }

  raf = requestAnimationFrame(frame);

  activeDust2Cleanup = () => {
    finished = true;
    try { d2Hype.destroy(); } catch {}
    if (raf) {
      cancelAnimationFrame(raf);
      raf = null;
    }
    if (document.pointerLockElement === canvas) {
      try {
        document.exitPointerLock?.();
      } catch {}
    }
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    canvas.removeEventListener('mousedown', onCanvasMouseDown);
    canvas.removeEventListener('contextmenu', onCanvasContextMenu);
    window.removeEventListener('mousemove', onWindowMouseMove);
    window.removeEventListener('mouseup', onWindowMouseUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onPcWindowBlur);
    wepBtns.forEach((b) => b.removeEventListener('click', onWepClick));
    heBtnDom?.removeEventListener('click', onHeBtn);
    lockBtnDom?.removeEventListener('click', onLockBtn);
    splitBtn?.removeEventListener('click', onSplitToggle);
    finishBtnDom?.removeEventListener('click', finish);
    touchCleanupFns.forEach((fn) => {
      try {
        fn();
      } catch {}
    });
    unsubRemoteP2();
    unbindQol();
    releaseGameOrientation();
    gamepad.setMinigameHandler(null);
  };
}
